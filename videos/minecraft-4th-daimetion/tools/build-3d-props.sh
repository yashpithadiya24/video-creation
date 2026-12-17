#!/usr/bin/env bash
set -euo pipefail

# Build optional compact 3D GLB hero props using prebuilt wrong-nebula/sculta
# LOW-RAM SAFE: Never runs `cargo build` or compiles Rust from source.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
OUT_DIR="${ROOT_DIR}/videos/minecraft-4th-daimetion/video/assets/models"
BIN_DIR="${ROOT_DIR}/.tools/bin"
mkdir -p "$OUT_DIR" "$BIN_DIR"

SCULTA_BIN=""
if command -v sculta >/dev/null 2>&1; then
  SCULTA_BIN="$(command -v sculta)"
elif [ -x "${BIN_DIR}/sculta" ]; then
  SCULTA_BIN="${BIN_DIR}/sculta"
else
  echo "Downloading prebuilt sculta-linux-x86_64-musl binary (no cargo build)..."
  SCULTA_URL="https://github.com/wrong-nebula/sculta/releases/latest/download/sculta-linux-x86_64-musl.tar.gz"
  if curl -fsSL "$SCULTA_URL" | tar -xz -C "$BIN_DIR" 2>/dev/null; then
    SCULTA_BIN="${BIN_DIR}/sculta"
    chmod +x "$SCULTA_BIN" || true
  fi
fi

run_sculta() {
  local expr="$1"
  local out_glb="$2"
  if [ -n "$SCULTA_BIN" ] && [ -x "$SCULTA_BIN" ]; then
    "$SCULTA_BIN" eval --strict "$expr" --out "$out_glb"
  else
    echo "Falling back to npx -y sculta-3d@0.4.7 for ${out_glb}"
    npx -y sculta-3d@0.4.7 eval --strict "$expr" --out "$out_glb"
  fi
}

echo "=== Building compact 3D voxel/architecture props with sculta ==="
run_sculta "box(1.0, 0.25, 1.0) | chamfer(0.03)" "${OUT_DIR}/sift-platform.glb"
run_sculta "box(0.22, 1.25, 0.22) + box(0.76, 0.36, 0.76) @ [0, 0.72, 0]" "${OUT_DIR}/sift-white-tree.glb"
run_sculta "(box(1.2, 1.6, 0.28) - box(0.76, 1.16, 0.40)) | chamfer(0.02)" "${OUT_DIR}/ancient-portal-frame.glb"
run_sculta "torus(0.42, 0.10) + sphere(0.24)" "${OUT_DIR}/rift-core.glb"
run_sculta "box(0.55, 0.12, 0.14) + box(0.14, 0.46, 0.14) @ [-0.22, -0.18, 0]" "${OUT_DIR}/carapace-rib.glb"

echo "Done. Compact GLBs saved to ${OUT_DIR}"
