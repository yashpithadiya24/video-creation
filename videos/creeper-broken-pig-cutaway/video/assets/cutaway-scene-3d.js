// Style 02: Tactile Macro Cutaway Engine — FULL 12-SHOT PRODUCTION BUILD
// Driven strictly by hf-seek + data/timing.json. Zero requestAnimationFrame/Clock/Math.random.

import * as THREE from "three";
import {
  STYLE02_PALETTE,
  clamp,
  lerp,
  smoothstep,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  hitStopTime,
  createStudioHDRI,
} from "./three/CutawayHelpers.js";
import {
  createClayCreeperCutaway,
  createClayPigMorph,
  createWireframeBboxAndKey,
  createMiniBaseExplosionDiorama,
  createPigAssemblySkeleton,
  createLeafDominoWave,
  createIntactStarterDiorama,
  createStudioCyclorama,
} from "./cutaway-models.js";

export function initCutawayEngine({ canvas, timing, words }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1080, 1920, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(STYLE02_PALETTE.studioBg);
  scene.fog = new THREE.FogExp2(STYLE02_PALETTE.studioBg, 0.012);
  scene.environment = createStudioHDRI(renderer);

  // 85mm Macro Lens Feel (Style 02 tokens.json fov_deg = 30)
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 100);

  // Warm 3200K soft top-left key light + dual 5600K cool rim lights
  const keyLight = new THREE.DirectionalLight(0xffe4c4, 1.85);
  keyLight.position.set(-4.5, 9.2, 5.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -4.5;
  keyLight.shadow.camera.right = 4.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -4.0;
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 24.0;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 2.6;
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(0xfff5ec, 0xcac4c0, 0.92);
  scene.add(hemiLight);

  const rimLeft = new THREE.DirectionalLight(0xd8eeff, 1.25);
  rimLeft.position.set(-6.0, 5.0, -5.5);
  scene.add(rimLeft);

  const rimRight = new THREE.DirectionalLight(0xd8eeff, 1.45);
  rimRight.position.set(6.5, 4.5, -3.5);
  scene.add(rimRight);

  // Build all episode-local tactile miniature actors & studio sets
  scene.add(createStudioCyclorama());

  const creeper = createClayCreeperCutaway();
  scene.add(creeper.root);

  const pig = createClayPigMorph();
  scene.add(pig.root);

  const bboxRig = createWireframeBboxAndKey();
  scene.add(bboxRig.root);

  const pigAssembly = createPigAssemblySkeleton();
  scene.add(pigAssembly.root);

  const leafWave = createLeafDominoWave();
  scene.add(leafWave.mesh);

  const intactDiorama = createIntactStarterDiorama();
  scene.add(intactDiorama.root);

  const blastDiorama = createMiniBaseExplosionDiorama();
  scene.add(blastDiorama.root);

  // Timing strictly from data/timing.json & data/words.json
  const sceneMap = {};
  for (const s of timing.scenes || []) sceneMap[s.id] = s;
  const wStart = (idx, fb) => (words[idx] ? Number(words[idx].start) : fb);

  const s01 = sceneMap.s01 || { start: 0.0, end: 3.5957 };
  const s02 = sceneMap.s02 || { start: 3.5957, end: 5.2707 };
  const s03 = sceneMap.s03 || { start: 5.2707, end: 9.6582 };
  const s04 = sceneMap.s04 || { start: 9.6582, end: 13.2458 };
  const s05 = sceneMap.s05 || { start: 13.2458, end: 16.9333 };
  const s06 = sceneMap.s06 || { start: 16.9333, end: 22.1583 };
  const s07 = sceneMap.s07 || { start: 22.1583, end: 26.5333 };
  const s08 = sceneMap.s08 || { start: 26.5333, end: 28.727 };
  const s09 = sceneMap.s09 || { start: 28.727, end: 30.727 };
  const s10 = sceneMap.s10 || { start: 30.727, end: 33.6833 };
  const s11 = sceneMap.s11 || { start: 33.6833, end: 37.4207 };
  const s12 = sceneMap.s12 || { start: 37.4207, end: 40.296 };

  // Key word anchors
  const tKey1 = wStart(25, 7.64);     // "had"
  const tKey2 = wStart(27, 7.99);     // "three-D"
  const tKey3 = wStart(29, 8.90);     // "software"
  const tSwapped = wStart(46, 15.36); // "swapped"
  const tSpawned = wStart(59, 19.18); // "spawned"
  const tCreepy = wStart(80, 25.50);  // "creepy" (carve frown!)
  const tPacked = wStart(88, 28.86);  // "packed" (TNT drop)
  const tFuse = wStart(94, 30.15);    // "fuse" (ignition)

  const camPos = new THREE.Vector3();
  const lookAt = new THREE.Vector3();

  function resetAll() {
    creeper.root.visible = false;
    creeper.root.position.set(0, 0, 0);
    creeper.root.rotation.set(0, 0, 0);
    creeper.root.scale.setScalar(1);
    creeper.contactShadow.visible = true;

    pig.root.visible = false;
    pig.root.position.set(0, 0, 0);
    pig.root.rotation.set(0, 0, 0);
    pig.root.scale.setScalar(1);
    pig.frown.visible = false;
    pig.setMorph(0);

    bboxRig.root.visible = false;
    bboxRig.keyCap.position.y = 0.26;
    pigAssembly.root.visible = false;
    leafWave.mesh.visible = false;
    intactDiorama.root.visible = false;
    blastDiorama.root.visible = false;

    scene.background.setHex(STYLE02_PALETTE.studioBg);
    keyLight.intensity = 1.85;
    keyLight.position.set(-4.5, 9.2, 5.8);
    hemiLight.intensity = 0.92;
  }

  function renderFrame(rawTime) {
    const t = Math.max(0, Number(rawTime) || 0);
    resetAll();

    // ===== SHOT 1: 35-deg Cutaway Creeper Mid-Slice Hook (Frame 0 live!) =====
    if (t < s02.start) {
      creeper.root.visible = true;
      const u = clamp((t - s01.start) / Math.max(0.01, s01.end - s01.start), 0, 1);
      const sliceP = lerp(0.38, 1.0, easeOutCubic(clamp(t / 0.82, 0, 1)));
      creeper.setCutawayProgress(sliceP, true);
      creeper.updateInternals(t, 1.05, 1.0, 0.0, 1.0);
      creeper.root.scale.setScalar(1.0 + Math.sin(t * 2.2) * 0.008);

      const pU = easeInOutCubic(u);
      const orbitAngle = lerp(-0.34, -0.13, pU);
      const dist = lerp(13.6, 12.1, pU);
      camPos.set(Math.sin(orbitAngle) * dist, lerp(2.25, 2.55, pU), Math.cos(orbitAngle) * dist);
      lookAt.set(0.06, lerp(1.05, 1.24, pU), 0);
    }
    // ===== SHOT 2: Broken Pink Clay-Resin Pig Side Profile =====
    else if (t < s03.start) {
      pig.root.visible = true;
      pig.setMorph(0);
      const u = clamp((t - s02.start) / Math.max(0.01, s02.end - s02.start), 0, 1);
      const pop = easeOutBack(clamp((t - s02.start) / 0.22, 0, 1));
      pig.root.scale.set(
        lerp(1.12, 1.0, clamp(pop, 0, 1.06)),
        lerp(0.84, 1.0, clamp(pop, 0, 1.06)) + Math.sin(t * 3.1) * 0.012,
        lerp(1.12, 1.0, clamp(pop, 0, 1.06))
      );
      pig.root.rotation.y = Math.PI * 0.42;

      const d = lerp(7.8, 7.25, smoothstep(u));
      camPos.set(0.35, lerp(1.28, 1.38, smoothstep(u)), d);
      lookAt.set(0.05, 0.56, 0.06);
    }
    // ===== SHOT 3: Wireframe Bounding Cube (X/Y/Z) + Foreground Brushed-Iron Keycap =====
    else if (t < s04.start) {
      pig.root.visible = true;
      pig.setMorph(0);
      bboxRig.root.visible = true;
      const u = clamp((t - s03.start) / Math.max(0.01, s03.end - s03.start), 0, 1);
      pig.root.rotation.y = 0.35;
      bboxRig.root.rotation.y = 0.35;

      let keyDrop = 0;
      for (const tk of [tKey1, tKey2, tKey3]) {
        const dt = t - tk;
        if (dt >= 0 && dt < 0.24) {
          keyDrop = Math.max(keyDrop, Math.sin((dt / 0.24) * Math.PI) * 0.11);
        }
      }
      bboxRig.keyCap.position.y = 0.26 - keyDrop;
      bboxRig.keyGroup.position.y = 0.42 + Math.sin(t * 2.4) * 0.03;

      const oU = easeInOutCubic(u);
      const angle = lerp(-0.22, 0.26, oU);
      const dist = lerp(9.2, 11.4, oU);
      camPos.set(Math.sin(angle) * dist, lerp(1.85, 2.75, oU), Math.cos(angle) * dist);
      lookAt.set(-0.08, 0.56, 0.15);
    }
    // ===== SHOT 4: Magnetic Clay-Resin Tile Assembly onto Brass Internal Skeleton =====
    else if (t < s05.start) {
      pigAssembly.root.visible = true;
      const u = clamp((t - s04.start) / Math.max(0.01, s04.end - s04.start), 0, 1);
      pigAssembly.updateAssembly(clamp(u * 1.18, 0, 1), t);
      pigAssembly.root.rotation.y = lerp(0.55, 0.22, smoothstep(u));

      const tU = easeInOutCubic(u);
      camPos.set(lerp(-2.2, 1.4, tU), lerp(0.92, 1.95, tU), lerp(8.4, 9.2, tU));
      lookAt.set(0.0, lerp(0.45, 0.85, tU), 0.18);
    }
    // ===== SHOT 5: Height / Length Swap Typo (Locked Macro + Gear Lock Shake!) =====
    else if (t < s06.start) {
      pig.root.visible = true;
      const u = clamp((t - s05.start) / Math.max(0.01, s05.end - s05.start), 0, 1);
      const swapShakeAge = t - tSwapped;
      const hitSh = swapShakeAge >= 0 && swapShakeAge < 0.24 ? (1 - swapShakeAge / 0.24) * 0.11 : 0;
      // Hint a tiny twitch at the swap syllable!
      const twitch = swapShakeAge >= 0 && swapShakeAge < 0.28 ? Math.sin(swapShakeAge * 42) * 0.04 : 0;
      pig.setMorph(Math.max(0, twitch));
      pig.root.rotation.y = Math.PI * 0.44;
      pig.root.position.set(Math.sin(t * 70) * hitSh * 0.5, 0, 0);

      // Subtle locked-off macro drift clearing HEIGHT/LENGTH swap badges at top!
      const d = lerp(8.8, 8.45, smoothstep(u));
      camPos.set(0.22 + Math.sin(t * 68) * hitSh, 1.42 + Math.cos(t * 54) * hitSh * 0.6, d);
      lookAt.set(0.0, 0.68, 0.08);
    }
    // ===== SHOT 6: Two-Beat Ratchet Stretch Morph -> Tall Creepy Tower on 4 Tiny Feet =====
    else if (t < s07.start) {
      pig.root.visible = true;
      const morphRaw = clamp((t - (tSpawned - 0.15)) / 1.95, 0, 1);
      // Ratchet click steps (8 tactile clay-ratchet increments!)
      const stepped = Math.floor(morphRaw * 8) / 8;
      const frac = (morphRaw * 8) - Math.floor(morphRaw * 8);
      const ratchet = stepped + easeOutBack(clamp(frac * 2.2, 0, 1)) * (1 / 8);
      const m = t < tSpawned - 0.15 ? 0 : clamp(ratchet, 0, 1.0);
      pig.setMorph(m);

      // Awkward tiny-feet pattering bounce once tall!
      if (m > 0.65) {
        const pat = t * 18.0;
        pig.legs[0].position.y = 0.24 + Math.max(0, Math.sin(pat)) * 0.06;
        pig.legs[3].position.y = 0.24 + Math.max(0, Math.sin(pat)) * 0.06;
        pig.legs[1].position.y = 0.24 + Math.max(0, Math.sin(pat + Math.PI)) * 0.06;
        pig.legs[2].position.y = 0.24 + Math.max(0, Math.sin(pat + Math.PI)) * 0.06;
      }

      // Lengthening dramatic studio shadow as the pig shoots skyward
      keyLight.position.set(-4.5 - m * 2.2, 9.2 - m * 1.4, 5.8);
      pig.root.rotation.y = lerp(0.58, 0.16, smoothstep(m));

      // Beat A (short pig close-up) -> Beat B (fast vertical tilt-up following tower!)
      const tiltU = easeInOutCubic(m);
      const dist = lerp(8.6, 13.8, tiltU);
      camPos.set(lerp(1.4, -1.6, tiltU), lerp(1.15, 2.35, tiltU), dist);
      lookAt.set(0.0, lerp(0.55, 1.24, tiltU), 0.08);
    }
    // ===== SHOT 7: IRC Chat Decision + Carved Frown Reveal =====
    else if (t < s08.start) {
      pig.root.visible = true;
      pig.setMorph(1.0);
      // Carve frown on "creepy"
      pig.frown.visible = t >= tCreepy;
      if (t >= tCreepy) {
        const cU = clamp((t - tCreepy) / 0.18, 0, 1);
        pig.frown.scale.setScalar(easeOutBack(cU));
      }
      pig.root.rotation.y = 0.28 + Math.sin(t * 1.5) * 0.025;
      // Shift tall pink proto-Creeper slightly right so IRC card on left never overlaps face!
      pig.root.position.set(0.42, 0, 0);

      const u = clamp((t - s07.start) / Math.max(0.01, s07.end - s07.start), 0, 1);
      const d = lerp(13.6, 12.2, smoothstep(u));
      camPos.set(lerp(-0.4, 0.3, smoothstep(u)), 2.15, d);
      lookAt.set(0.10, 1.28, 0);
    }
    // ===== SHOT 8: Dry-Leaf Green Cascading Domino Tile Wave (180-deg Orbit!) =====
    else if (t < s09.start) {
      const u = clamp((t - s08.start) / Math.max(0.01, s08.end - s08.start), 0, 1);
      // Cross-over from tall pink proto-Creeper into solid green Creeper shell as wave sweeps down
      pig.root.visible = u < 0.72;
      pig.setMorph(1.0);
      pig.frown.visible = true;
      creeper.root.visible = u >= 0.42;
      creeper.setCutawayProgress(0.0, false); // closed solid green exterior!
      creeper.updateInternals(t, 0.4, 0.5, 0.0, 0.6);

      leafWave.mesh.visible = true;
      leafWave.updateWave(clamp(u * 1.12, 0, 1));

      const angle = lerp(-0.45, Math.PI * 0.92, easeInOutCubic(u));
      const dist = 13.4;
      camPos.set(Math.sin(angle) * dist, 2.35 + Math.sin(u * Math.PI) * 0.45, Math.cos(angle) * dist);
      lookAt.set(0, 1.22, 0);
    }
    // ===== SHOT 9: Macro Chest Dive — TNT Drop + 350% Redstone Ignition =====
    else if (t < s10.start) {
      creeper.root.visible = true;
      const u = clamp((t - s09.start) / Math.max(0.01, s09.end - s09.start), 0, 1);
      creeper.setCutawayProgress(1.0, false);

      // TNT drops into ribcage cleanly over "packed its chest"
      const dropU = clamp((t - tPacked) / 0.45, 0, 1);
      const tntDropOffset = (1 - easeOutBack(dropU)) * 0.92;
      const power = t >= tFuse - 0.12 ? 1.55 : lerp(0.55, 1.25, smoothstep(u));
      creeper.updateInternals(t, t >= tFuse - 0.12 ? 1.6 : 1.0, 1.35, tntDropOffset, power);

      // Dim studio slightly so molten #FF5900 glow & brass gears shine dramatically!
      keyLight.intensity = lerp(1.65, 1.25, smoothstep(u));
      hemiLight.intensity = lerp(0.75, 0.55, smoothstep(u));

      const dU = easeInOutCubic(u);
      camPos.set(lerp(-0.9, -0.35, dU), lerp(1.95, 1.68, dU), lerp(10.8, 7.6, dU));
      lookAt.set(0.08, lerp(1.32, 1.48, dU), 0.05);
    }
    // ===== SHOT 10: Wide 3/4 Intact Diorama — Glowing Creeper Behind Starter Base =====
    else if (t < s11.start) {
      intactDiorama.root.visible = true;
      creeper.root.visible = true;
      const u = clamp((t - s10.start) / Math.max(0.01, s10.end - s10.start), 0, 1);

      // Creeper stands menacingly right behind the starter base and swells before detonation!
      const swell = 1.0 + Math.pow(u, 1.6) * 0.11;
      const jitter = u > 0.72 ? Math.sin(t * 72) * 0.025 * (u - 0.72) : 0;
      creeper.root.position.set(-0.22 + jitter, 0.56, 0.95);
      creeper.root.rotation.y = 0.28;
      creeper.root.scale.setScalar(0.66 * swell);
      creeper.contactShadow.visible = false; // sits on grass plinth
      creeper.setCutawayProgress(1.0, false);
      creeper.updateInternals(t, 1.6 + u * 1.1, 1.8, 0.0, 1.35 + u * 0.45);

      const pU = easeInOutCubic(u);
      const dist = lerp(15.2, 13.8, pU);
      camPos.set(lerp(-5.2, -3.8, pU), lerp(4.8, 4.1, pU), dist);
      lookAt.set(0.0, 1.02, 0.05);
    }
    // ===== SHOT 11 (CLIMAX): Bullet-Time Detonation Freeze + 45-deg Orbit! =====
    else if (t < s12.start) {
      blastDiorama.root.visible = true;
      const u = clamp((t - s11.start) / Math.max(0.01, s11.end - s11.start), 0, 1);

      const tHit = hitStopTime(t, s11.start + 0.04, 0.08);
      const localSlow = (tHit - s11.start) * 0.055;
      blastDiorama.updateExplosion(0.68 + localSlow);

      const shakeAge = t - s11.start;
      const shakeAmp = shakeAge < 0.35 ? (1 - shakeAge / 0.35) * 0.16 : 0;
      const sx = Math.sin(t * 68) * shakeAmp;
      const sy = Math.cos(t * 59) * shakeAmp * 0.7;

      keyLight.intensity = 1.65 + (shakeAge < 0.16 ? (1 - shakeAge / 0.16) * 0.9 : 0);

      const orb = lerp(-0.42, 0.36, easeInOutCubic(u));
      const dist = lerp(14.8, 13.6, smoothstep(u));
      camPos.set(Math.sin(orb) * dist + sx, lerp(4.4, 3.85, u) + sy, Math.cos(orb) * dist);
      lookAt.set(0.0, 0.95, 0.05);
    }
    // ===== SHOT 12: Debris Clatters Down + Smoking Untouched Crafting Table -> Hard Cut =====
    else {
      blastDiorama.root.visible = true;
      const u = clamp((t - s12.start) / Math.max(0.01, s12.end - s12.start), 0, 1);
      blastDiorama.updateDebrisFall(t - s12.start);

      const pU = easeOutCubic(u);
      camPos.set(lerp(2.6, 4.2, pU), lerp(3.4, 4.6, pU), lerp(13.2, 16.0, pU));
      lookAt.set(0.24, 0.72, 0.18);
    }

    camera.position.copy(camPos);
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  }

  window.addEventListener("hf-seek", (e) => {
    renderFrame(e && e.detail ? Number(e.detail.time) : 0);
  });

  renderFrame(0);
}
