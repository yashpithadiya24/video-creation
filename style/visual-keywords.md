# Visual Enrichment Keywords Bible (Mandatory for Every Video)

> **ANTIGRAVITY RULE:** Read and apply this keyword vocabulary on **EVERY** video (Minecraft, Roblox Parody, Neon Detective Diorama, and any future style) to enrich 3D worlds, entities, characters, props, lighting, and animation. **Strictly visual:** Use these keywords ONLY to guide 3D rendering, shading, camera, and animation—never as YouTube SEO tags or on-screen text. **Source Baseline:** All 25 visual keywords from Stefan 3D AI (*"Stop Telling AI to Make Your Game Look Better - Say This"*, `https://youtu.be/YKhldkWFodg`) adapted for **HyperFrames 0.9.104 + Local Three.js (Codespaces CPU-safe)**, plus 6 essential animation/cinematography keywords added for short-form video polish.

---

## 1. Lighting & Shadows (Instant Mood & Depth)

| Keyword | What It Enriches | HyperFrames + Three.js (Codespaces CPU-Safe) Implementation |
| :--- | :--- | :--- |
| **HDRI Lighting** | 360° mood lighting & realistic surface reflections | Generate a lightweight procedural `PMREMGenerator` environment map (sky/studio gradient) so glossy vinyl, metal, and glass never reflect flat black. |
| **Soft Shadows** | Grounds every character, car, and prop onto floors | Enable `renderer.shadowMap.type = THREE.PCFSoftShadowMap` on key directional/spot light (`1024×1024` shadow map, tight shadow camera frustum). |
| **Ambient Occlusion (AO)** | Deepens creases, corners, and under-object crevices | Bake subtle dark gradients into procedural `CanvasTexture` edges and place soft dark AO contact planes under props/feet (zero heavy SSAO post-pass needed on CPU). |
| **Global Illumination (GI) / Bounce Light** | Colored light bouncing off bright walls/props onto neighbors | Place 1–2 low-intensity (`0.25–0.45`) colored `PointLight` or `HemisphereLight` fills near bright neon cars, lava, red walls, or monitors to fake warm bounce light cleanly. |
| **Fresnel Rim Light** | Crisp bright silhouette edge separating hero from dark bg | Add a subtle rim `DirectionalLight` behind the subject OR a lightweight Fresnel rim shader on characters/vehicles so silhouettes pop cleanly in dark scenes. |
| **Volumetric Fog / God Rays** | Dramatic spotlight cones, cave mist, headlight beams | Use low-poly translucent additive cone meshes (`THREE.AdditiveBlending`, `depthWrite: false`) + `THREE.FogExp2` instead of heavy raymarched shaders. |

---

## 2. Materials, Surfaces & Entities (No Flat Plastic)

| Keyword | What It Enriches | HyperFrames + Three.js Implementation |
| :--- | :--- | :--- |
| **PBR Materials** | Separates matte wood/cloth from glossy vinyl and shiny metal | Use distinct `roughness` & `metalness` values per part (e.g., matte asphalt `0.9`, glossy vinyl toy `0.25`, chrome bumper `metalness: 0.85, roughness: 0.2`)—even on stylized toon/diorama props. |
| **Normal Map** | Light-reactive surface bumpiness on brick, stone, sand, asphalt | Generate lightweight procedural `CanvasTexture` bump/normal maps for ground tiles, bricks, and wood so moving lights reveal tactile grain. |
| **Procedural Noise** | Breaks up flat solid-color surfaces into rich tonal variation | Layer subtle Perlin/value noise onto every large floor, grass, wall, or desk `CanvasTexture` so no surface looks like a single flat hex fill. |
| **Subsurface Scattering (SSS)** | Soft inner glow on leaves, ice, torches, ears, translucent blocks | Fake cleanly on CPU using slight warm `emissive` tint (`0.12–0.22`) or backlit rim-color blend on foliage, ice, and glowing mobs. |
| **Decals** | Interactive story marks (skid marks, cracks, footprints, scorch marks) | Mount lightweight transparent `PlaneGeometry` textures offset `+0.004` above floors/walls (zero z-fighting, instant storytelling detail). |

---

## 3. World Density, Nature & Atmosphere

| Keyword | What It Enriches | HyperFrames + Three.js Implementation |
| :--- | :--- | :--- |
| **GPU Instancing** | Dense grass blades, bricks, coins, studs, trees without lag | Always use `THREE.InstancedMesh` for repeated 3D elements (`< 50` total draw calls on Codespaces CPU). |
| **Vertex Animation** | Organic wind sway on grass, trees, flags, and banners | Displace top vertices deterministically using `Math.sin(t * speed + worldX)` inside `hf-seek` (zero `requestAnimationFrame`). |
| **Gerstner Waves + Foam** | Realistic animated water ripples with shoreline foam | Animate water plane vertices with 2–3 layered sine/Gerstner wave offsets from `t` + white foam strip along shore edges. |
| **Caustics** | Shimmering underwater light patterns on pond/pool bottoms | Scroll an additive procedural caustic `CanvasTexture` across underwater surfaces driven strictly by `t`. |
| **Planar Reflections** | Mirror sheen on wet asphalt, water, or obsidian blueprint desks | Use a lightweight darkened/faded mirrored floor reflection pass or low-roughness `envMap` sheen on glossy dark tables and puddles. |
| **GPU Particles** | Floating dust motes, fireflies, embers, sparkles, brick dust | Use `THREE.Points` or `InstancedMesh` with seeded PRNG trajectories computed purely from `t` (deterministic across out-of-order workers). |

---

## 4. Color, Glow & Final Polish

| Keyword | What It Enriches | HyperFrames + Three.js Implementation |
| :--- | :--- | :--- |
| **Tone Mapping** | Prevents blown-out whites and oversaturated neon | Set `renderer.toneMapping = THREE.ACESFilmicToneMapping` and `renderer.toneMappingExposure = 1.05` on every Three.js scene. |
| **Color Grading** | Unifies all lights and assets into a cohesive cinematic look | Apply subtle CSS/canvas shadow-tint & contrast balance matching the active episode palette in `style/tokens.json`. |
| **Emissive Bloom** | Radiant glow around sirens, eyes, portals, monitors, torches | Keep CPU-fast: pair high-`emissive` materials with lightweight additive radial glow sprites (`THREE.Sprite`) or CSS radial glow overlays. |

---

## 5. Camera & Animation Feel (Makes 3D Feel Alive)

| Keyword | What It Enriches | HyperFrames + Three.js Implementation |
| :--- | :--- | :--- |
| **Depth of Field (DOF)** | Locks viewer eye onto hero subject; adds miniature/cinematic scale | Blur distant background layers or apply a subtle distance-based CSS/canvas blur vignette during close-ups and hero reveals. |
| **Camera Damping** | Smooth, weighty camera tracking instead of robotic linear motion | Use smoothstep / cubic ease-out curves computed deterministically from `t` (never stateful per-frame lerp!). |
| **Squash and Stretch** | Cartoon energy on jumps, impacts, slams, and pop-ins | Compress `scale.y` (`0.78`) and expand `scale.x/z` (`1.18`) on contact frames, then snap back cleanly. |
| **Hit Stop** | Makes crashes, slaps, and stamp slams feel 10× heavier | Freeze subject motion for **`0.06s–0.12s`** (`2–4` frames) right at peak impact before unleashing debris + `0.35s` camera shake! |
| **Secondary Motion** | Follow-through physics on hats, fedoras, ears, headphones, car shocks | Offset accessory rotation/position by `t - 0.08s` (delayed phase) so hats, ears, and antennas lag naturally behind body movement. |

*(Note: "Coyote Time" from the source video is a playable platformer jump mechanic and is intentionally excluded from video rendering.)*

---

## 6. Bonus Missing Keywords Essential for 3D Video Polish

| Keyword | What It Enriches | HyperFrames + Three.js Implementation |
| :--- | :--- | :--- |
| **Beveled Edges / Chamfers** | Catches crisp specular highlights so boxes look like expensive toys/blocks | Slightly chamfer/bevel hero props, cars, and pedestals (or draw subtle edge highlights in textures) instead of razor-sharp raw cubes. |
| **Contact Shadows** | Eliminates the "floating 3D object" look on every surface | Place a soft radial dark disc (`opacity: 0.45`) directly beneath every character's feet, car tires, and tabletop prop. |
| **Micro-Motion / Idle Breathing** | Prevents mannequins—every living entity feels alive even when standing still | Add subtle `1.5%` sinusoidal chest breath, occasional eye blinks (`0.12s` every `~2.8s`), or idling engine vibration strictly from `t`. |
| **Parallax Foreground Framing** | Instant 3D depth by passing blurred objects close to the lens | Place 1–2 dark, softly blurred foreground silhouettes (lamp edge, thumbtack, foliage, cable) near the camera edges drifting faster than the background. |
| **Anticipation & Overshoot** | Turns stiff mechanical slides into pro Pixar/Rick's Clips motion | Add a `0.08s` tiny pull-back before major lunges/pops and an `easeOutBack` (`~1.06` overshoot) settle at the end of pop-ins. |
| **Chromatic Aberration & Vignette** | Focuses eyes dead center and amplifies glitch/impact beats | Keep a permanent subtle vignette (`opacity 0.35–0.45`) and trigger a `0.15s` RGB split flash on crashes, wire snaps, and plot twists. |

---

## Mandatory Per-Video Enrichment Checklist

Before finalizing **every** video, Antigravity must confirm that at least these core layers are active:

* \[ \] **Lighting:** `HDRI Lighting` + `Soft Shadows` + `Contact Shadows` + `Fresnel Rim Light` + `Tone Mapping (ACESFilmic)`
* \[ \] **Surfaces:** `Procedural Noise` + `PBR Materials` (roughness contrast) + `Beveled Edges` + `Decals` (where story-relevant)
* \[ \] **Atmosphere:** `GPU Instancing` (for repeated elements) + `GPU Particles` + `Emissive Bloom` (CPU-safe sprites/overlays) + `Volumetric Fog / God Rays`
* \[ \] **Animation Feel:** `Squash and Stretch` + `Hit Stop` (on main impact) + `Secondary Motion` (hats/ears/suspension) + `Micro-Motion` + `Anticipation & Overshoot` + `Camera Damping`