#!/usr/bin/env bash
set -euo pipefail

# Build compact 3D GLB props using prebuilt wrong-nebula/sculta
# LOW-RAM SAFE: Never runs `cargo build` or compiles Rust from source.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
SCULTA_DIR="${ROOT_DIR}/videos/minecraft-creeper-accident/tools/sculta"
OUT_DIR="${ROOT_DIR}/videos/minecraft-creeper-accident/video/assets/models"
BIN_DIR="${ROOT_DIR}/.tools/bin"
mkdir -p "$SCULTA_DIR" "$OUT_DIR" "$BIN_DIR"

SCULTA_BIN=""
if command -v sculta >/dev/null 2>&1; then
  SCULTA_BIN="$(command -v sculta)"
else
  FOUND_BIN="$(find "$BIN_DIR" -maxdepth 3 -type f -name sculta 2>/dev/null | head -n 1 || true)"
  if [ -n "$FOUND_BIN" ] && [ -x "$FOUND_BIN" ]; then
    SCULTA_BIN="$FOUND_BIN"
  else
    echo "Downloading prebuilt sculta-linux-x86_64-musl binary (no cargo build)..."
    SCULTA_URL="https://github.com/wrong-nebula/sculta/releases/latest/download/sculta-linux-x86_64-musl.tar.gz"
    if curl -fsSL "$SCULTA_URL" | tar -xz -C "$BIN_DIR" 2>/dev/null; then
      FOUND_BIN="$(find "$BIN_DIR" -maxdepth 3 -type f -name sculta 2>/dev/null | head -n 1 || true)"
      if [ -n "$FOUND_BIN" ]; then
        chmod +x "$FOUND_BIN" || true
        SCULTA_BIN="$FOUND_BIN"
      fi
    fi
  fi
fi

# 1. Horizontal blocky pig
cat > "${SCULTA_DIR}/pig-horizontal.sculta" <<'EOF'
units("m")
part = union([
  box(0.62, 0.50, 1.00, at=(0, 0.55, 0)),
  box(0.50, 0.50, 0.50, at=(0, 0.72, -0.68)),
  box(0.24, 0.18, 0.10, at=(0, 0.64, -0.96)),
  box(0.22, 0.35, 0.22, at=(-0.18, 0.18, -0.34)),
  box(0.22, 0.35, 0.22, at=(0.18, 0.18, -0.34)),
  box(0.22, 0.35, 0.22, at=(-0.18, 0.18, 0.34)),
  box(0.22, 0.35, 0.22, at=(0.18, 0.18, 0.34))
])
EOF

# 2. Tall vertical glitched Pig-Creeper
cat > "${SCULTA_DIR}/pig-creeper-tall.sculta" <<'EOF'
units("m")
part = union([
  box(0.50, 0.96, 0.36, at=(0, 0.88, 0)),
  box(0.54, 0.54, 0.54, at=(0, 1.63, 0)),
  box(0.24, 0.40, 0.24, at=(-0.16, 0.20, -0.22)),
  box(0.24, 0.40, 0.24, at=(0.16, 0.20, -0.22)),
  box(0.24, 0.40, 0.24, at=(-0.16, 0.20, 0.22)),
  box(0.24, 0.40, 0.24, at=(0.16, 0.20, 0.22))
])
EOF

# 3. Chunky voxel desktop PC + monitor
cat > "${SCULTA_DIR}/voxel-desktop.sculta" <<'EOF'
units("m")
part = union([
  box(1.50, 0.12, 0.85, at=(0, 0.72, 0)),
  box(0.86, 0.62, 0.18, at=(0, 1.18, -0.18)),
  box(0.22, 0.16, 0.18, at=(0, 0.86, -0.18)),
  box(0.68, 0.06, 0.26, at=(0, 0.81, 0.18)),
  box(0.28, 0.56, 0.56, at=(0.55, 1.06, -0.12))
])
EOF

# 4. Sizzling TNT block
cat > "${SCULTA_DIR}/tnt-block.sculta" <<'EOF'
units("m")
part = union([
  box(0.80, 0.80, 0.80, at=(0, 0.40, 0)),
  cyl(0.04, 0.22, at=(0, 0.90, 0))
])
EOF

# 5. Cozy oak house shell (with doorway cut)
cat > "${SCULTA_DIR}/oak-house.sculta" <<'EOF'
units("m")
part = box(2.60, 2.10, 2.40, at=(0, 1.05, 0)) | cut(box(1.90, 1.60, 1.80, at=(0, 1.00, 0))) | cut(box(0.85, 1.45, 0.60, at=(0, 0.75, -1.10)))
EOF

run_sculta() {
  local script_file="$1"
  local out_glb="$2"
  if [ -n "$SCULTA_BIN" ] && [ -x "$SCULTA_BIN" ]; then
    "$SCULTA_BIN" eval "$script_file" --strict --out "$out_glb"
  else
    echo "Using npx -y sculta-3d@0.4.7 for $(basename "$out_glb")"
    npx -y sculta-3d@0.4.7 eval "$script_file" --strict --out "$out_glb"
  fi
}

echo "=== Building compact 3D voxel props with sculta ==="
run_sculta "${SCULTA_DIR}/pig-horizontal.sculta" "${OUT_DIR}/pig-horizontal.glb"
run_sculta "${SCULTA_DIR}/pig-creeper-tall.sculta" "${OUT_DIR}/pig-creeper-tall.glb"
run_sculta "${SCULTA_DIR}/voxel-desktop.sculta" "${OUT_DIR}/voxel-desktop.glb"
run_sculta "${SCULTA_DIR}/tnt-block.sculta" "${OUT_DIR}/tnt-block.glb"
run_sculta "${SCULTA_DIR}/oak-house.sculta" "${OUT_DIR}/oak-house.glb"

echo "Done. Compact GLBs saved to ${OUT_DIR}"
