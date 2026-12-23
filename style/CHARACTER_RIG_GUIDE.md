# Character Rig Guide — Replacing Inaccurate 2D SVGs with Pinpoint 3D Cel-Shaded Voxel Rigs

## Why We Switched Away from Hand-Coded 2D SVGs
Hand-coding 2D cartoon characters in raw inline SVG per scene causes inconsistent proportions, awkward limb bends, flat "pasted-on" lighting, and face drift between shots.

To **match or surpass Rick's Clips** inside our **Minecraft universe**, every character is built once as a **reusable parametric Three.js Cel-Shaded Voxel Rig** with a **dynamic 2D expressive face texture**.

---

## Architecture: The 4 Layers of a Pinpoint Character Rig

### 1. Articulated Voxel Bone Hierarchy (`shared/three/VoxelRigFactory.js`)
Every character is a `THREE.Group` with deterministic pivot joints (all animated purely from `t` in `hf-seek`):
- `root` (position, squash-and-stretch `scale.y` / `scale.x`, bounce)
  - `torso` (lean forward/back, breathing bob)
    - `headPivot` (slightly oversized `1.25x–1.35x` Rick's Clips cartoon proportion; nod, tilt, turn)
      - `headMesh` + `facePlane` (front face with 2D `CanvasTexture`) + `accessoryGroup` (fedora, headphones, hair cap, ears)
    - `leftArmPivot` / `rightArmPivot` (point, wave, type, hold block/prop)
  - `leftLegPivot` / `rightLegPivot` (walk/sprint cycle)

### 2. Cel-Shading + Bold Rick's Clips Ink Outline (Zero Flat Plastic Look)
- **Material:** `THREE.MeshToonMaterial` with a crisp **3-band nearest-filtered gradient map** (highlight, midtone, rich cool shadow) so blocks look like a high-budget cartoon instead of raw WebGL cubes.
- **Inverted-Hull Ink Outline:** Every body box gets a cloned child mesh using `THREE.MeshBasicMaterial({ color: 0x1A1A1A, side: THREE.BackSide })` scaled outward by `1.05–1.08` (or extruded by fixed world thickness). Result: a razor-sharp, uniform dark ink outline from EVERY camera angle!

### 3. Dynamic 2D Expressive Face (`shared/three/FaceCanvas.js`)
- Drawn cleanly onto a `512×512` offscreen HTML `<canvas>` and mapped onto the front face of `headMesh` as a `THREE.CanvasTexture` (`SRGBColorSpace`).
- **Why this nails Rick's Clips:**
  - Crisp vector-sharp **dot/line eyes**, **thick expressive eyebrows** (angle + height driven by expression state), **minimal deadpan mouth** (animates open/closed ONLY on quoted lines!).
  - Instant expression swaps driven by `t`: `deadpan`, `shocked_sweat` (animated sliding cyan sweat drop), `smirk`, `rage_purple` (face fill shifts to `#6D2B8C` + red veins/angry brows), `soot_covered`.
  - Zero face drift across shots because every shot calls the exact same `drawFace(ctx, charId, expression, mouthOpen)` function!

### 4. Grounding & Cartoon VFX
- **Real Shadows:** Enable `castShadow = true` on all rig meshes and `receiveShadow = true` on Minecraft terrain blocks so characters feel physically grounded in the 3D world.
- **2D Screen-Space Accents (HTML/GSAP layer above `<canvas>`):** Radial speed lines, ear-steam puffs, impact flash frames, and `0.35s` camera shakes layer cleanly on top of the 3D canvas for maximum punch.

---

## Optional Fallback: Pre-Approved 2D PNG Billboard Sprites
If a future episode requires a complex non-voxel 2D mascot that shouldn't be blocky:
1. Generate **one** approved transparent PNG expression sheet (`neutral`, `shocked`, `smirk`, `rage`) once and save it under `shared/characters/<id>/`.
2. Mount it on a `THREE.PlaneGeometry` with `alphaTest: 0.5` facing the camera inside the 3D voxel world so it still receives depth fog, camera zooms, and shadows.
3. **Never** fall back to hand-coding full character illustrations in raw inline SVG per scene.
