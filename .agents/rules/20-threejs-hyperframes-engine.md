---
trigger: always_on
description: Deterministic HyperFrames + Local Three.js WebGL contract for 3D Minecraft worlds and cel-shaded rigs.
---

# HyperFrames + Three.js Deterministic Engine Contract

1. **Local Three.js Only (NEVER CDN):** Bundle `three` locally via `node_modules` and an HTML `<script type="importmap">`. Loading Three.js from an external CDN causes silent blank canvases during headless renders.
2. **Strict `hf-seek` Determinism:**
   - Register a single `window.addEventListener("hf-seek", (e) => { ... })` handler that reads `const t = e.detail.time;` and renders the exact state for `t`, then calls `renderer.render(scene, camera)`.
   - Call `draw(0)` once on startup so preview frame 0 is never blank.
   - **FORBIDDEN:** `requestAnimationFrame`, `THREE.Clock`, `Date.now()`, `performance.now()`, `Math.random()`, or stateful step-by-step physics (HyperFrames workers may render frames out of order). Use a seeded PRNG (`rng(seed)`) and pure functions of `t` (e.g., `phase = ((t - start) % period) / period`).
3. **Async Readiness (`waitUntil`):** If loading fonts, textures, or `.glb` assets, attach their `Promise` to `e.detail.waitUntil(readyPromise)` so HyperFrames never captures an uninitialized frame.
4. **Dual-Layer Compositing:**
   - **Layer 1 (Bottom):** Full-frame `1080×1920` Three.js `<canvas>` (`preserveDrawingBuffer: true`, `antialias: true`) rendering the 3D voxel world + cel-shaded inked character rigs + shadows.
   - **Layer 2 (Top):** Transparent HTML/CSS overlay driven by a paused GSAP timeline (`tl.seek(t)`) for crisp captions, radial speed lines, and 2D comic impact flashes.
5. **Codespaces CPU Performance (`--no-browser-gpu` / SwiftShader):**
   - Use `THREE.InstancedMesh` for repetitive Minecraft terrain blocks so draw calls stay `< 50`.
   - Keep `renderer.setPixelRatio(1)` at `1080×1920` native canvas size.
   - Avoid heavy multi-pass WebGL bloom shaders on CPU SwiftShader; simulate crisp glow using additive soft-glow sprites or lightweight CSS radial overlays.
   - Prevent z-fighting on coplanar face planes by offsetting `facePlane.position.z` by `+0.004` above the head box front face.
