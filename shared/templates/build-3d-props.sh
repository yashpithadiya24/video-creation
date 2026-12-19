#!/usr/bin/env bash
set -euo pipefail

# Build optional compact 3D GLB hero props using prebuilt wrong-nebula/sculta
# LOW-RAM SAFE: Never runs `cargo build` or compiles Rust from source.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
SCULTA_DIR="${ROOT_DIR}/videos/minecraft-4th-daimetion/tools/sculta"
OUT_DIR="${ROOT_DIR}/videos/minecraft-4th-daimetion/video/assets/models"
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

# Write verified .sculta scripts (sculta eval expects a script file path)
cat > "${SCULTA_DIR}/sift-platform.sculta" <<'EOF'
units("m")
part = box(1.0, 0.25, 1.0)
EOF

cat > "${SCULTA_DIR}/sift-white-tree.sculta" <<'EOF'
units("m")
part = union([
  box(0.22, 1.25, 0.22),
  box(0.76, 0.36, 0.76, at=(0, 0.72, 0))
])
EOF

cat > "${SCULTA_DIR}/ancient-portal-frame.sculta" <<'EOF'
units("m")
part = box(1.2, 1.6, 0.28) | cut(box(0.76, 1.16, 0.40))
EOF

cat > "${SCULTA_DIR}/rift-core.sculta" <<'EOF'
units("m")
part = box(0.72, 0.96, 0.14) | cut(cyl(0.26, 0.22))
EOF

cat > "${SCULTA_DIR}/carapace-rib.sculta" <<'EOF'
units("m")
part = union([
  box(0.55, 0.12, 0.14),
  box(0.14, 0.46, 0.14, at=(-0.22, -0.18, 0)),
  box(0.14, 0.46, 0.14, at=(0.22, -0.18, 0))
])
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

echo "=== Building compact 3D voxel/architecture props with sculta ==="
run_sculta "${SCULTA_DIR}/sift-platform.sculta" "${OUT_DIR}/sift-platform.glb"
run_sculta "${SCULTA_DIR}/sift-white-tree.sculta" "${OUT_DIR}/sift-white-tree.glb"
run_sculta "${SCULTA_DIR}/ancient-portal-frame.sculta" "${OUT_DIR}/ancient-portal-frame.glb"
run_sculta "${SCULTA_DIR}/rift-core.sculta" "${OUT_DIR}/rift-core.glb"
run_sculta "${SCULTA_DIR}/carapace-rib.sculta" "${OUT_DIR}/carapace-rib.glb"

echo "Done. Compact GLBs saved to ${OUT_DIR}"
