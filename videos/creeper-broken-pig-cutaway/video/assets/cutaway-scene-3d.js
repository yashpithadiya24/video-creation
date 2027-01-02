// Style 02: Tactile Macro Cutaway Engine — FULL 12-SHOT PRODUCTION BUILD (QA Pass 2)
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
  scene.fog = new THREE.FogExp2(STYLE02_PALETTE.studioBg, 0.011);
  scene.environment = createStudioHDRI(renderer);

  // 85mm Macro Lens Feel (Style 02 tokens.json fov_deg = 30)
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 100);

  // Warm 3200K soft top-left key light + dual 5600K cool rim lights
  const keyLight = new THREE.DirectionalLight(0xffe4c4, 1.9);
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

  const hemiLight = new THREE.HemisphereLight(0xfff5ec, 0xcac4c0, 0.98);
  scene.add(hemiLight);

  const rimLeft = new THREE.DirectionalLight(0xd8eeff, 1.25);
  rimLeft.position.set(-6.0, 5.0, -5.5);
  scene.add(rimLeft);

  const rimRight = new THREE.DirectionalLight(0xd8eeff, 1.45);
  rimRight.position.set(6.5, 4.5, -3.5);
  scene.add(rimRight);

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

  const tKey1 = wStart(25, 7.64);     // "had"
  const tKey2 = wStart(27, 7.99);     // "three-D"
  const tKey3 = wStart(29, 8.90);     // "software"
  const tSwapped = wStart(46, 15.36); // "swapped"
  const tSpawned = wStart(59, 19.18); // "spawned"
  const tKeep = wStart(76, 25.00);    // "keep" (carve frown!)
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
    keyLight.intensity = 1.9;
    keyLight.position.set(-4.5, 9.2, 5.8);
    hemiLight.intensity = 0.98;
  }

  function renderFrame(rawTime) {
    const t = Math.max(0, Number(rawTime) || 0);
    resetAll();

    // ===== SHOT 1: 35-deg Cutaway Creeper Mid-Slice Hook (Feet clear above #cap-band!) =====
    if (t < s02.start) {
      creeper.root.visible = true;
      const u = clamp((t - s01.start) / Math.max(0.01, s01.end - s01.start), 0, 1);
      const sliceP = lerp(0.46, 1.0, easeOutCubic(clamp(t / 0.80, 0, 1)));
      creeper.setCutawayProgress(sliceP, true);
      creeper.updateInternals(t, 1.05, 1.0, 0.0, 1.0);
      creeper.root.scale.setScalar(1.0 + Math.sin(t * 2.2) * 0.008);

      const pU = easeInOutCubic(u);
      const orbitAngle = lerp(-0.30, -0.10, pU);
      const dist = lerp(16.6, 15.2, pU);
      camPos.set(Math.sin(orbitAngle) * dist, lerp(2.05, 2.25, pU), Math.cos(orbitAngle) * dist);
      lookAt.set(0.04, lerp(0.54, 0.58, pU), 0);
    }
    // ===== SHOT 2: Broken Pink Clay-Resin Pig Side Profile (Tail-to-snout fully inside frame!) =====
    else if (t < s03.start) {
      pig.root.visible = true;
      pig.setMorph(0);
      const u = clamp((t - s02.start) / Math.max(0.01, s02.end - s02.start), 0, 1);
      const pop = easeOutBack(clamp((t - s02.start) / 0.22, 0, 1));
      pig.root.scale.set(
        lerp(1.10, 1.0, clamp(pop, 0, 1.05)),
        lerp(0.86, 1.0, clamp(pop, 0, 1.05)) + Math.sin(t * 3.1) * 0.012,
        lerp(1.10, 1.0, clamp(pop, 0, 1.05))
      );
      pig.root.rotation.y = Math.PI * 0.42;

      const d = lerp(10.0, 9.4, smoothstep(u));
      camPos.set(0.45, lerp(1.22, 1.30, smoothstep(u)), d);
      lookAt.set(0.18, 0.34, 0.08);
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
      bboxRig.keyGroup.position.y = 0.22 + Math.sin(t * 2.4) * 0.025;

      const oU = easeInOutCubic(u);
      const angle = lerp(-0.18, 0.26, oU);
      const dist = lerp(11.4, 13.0, oU);
      camPos.set(Math.sin(angle) * dist, lerp(1.75, 2.55, oU), Math.cos(angle) * dist);
      lookAt.set(-0.08, 0.38, 0.14);
    }
    // ===== SHOT 4: Magnetic Clay-Resin Tile Assembly onto Brass Internal Skeleton =====
    else if (t < s05.start) {
      pigAssembly.root.visible = true;
      const u = clamp((t - s04.start) / Math.max(0.01, s04.end - s04.start), 0, 1);
      pigAssembly.updateAssembly(clamp(u * 1.18, 0, 1), t);
      pigAssembly.root.rotation.y = lerp(0.55, 0.22, smoothstep(u));

      const tU = easeInOutCubic(u);
      camPos.set(lerp(-2.2, 1.4, tU), lerp(1.05, 1.85, tU), lerp(9.8, 10.6, tU));
      lookAt.set(0.0, lerp(0.32, 0.58, tU), 0.18);
    }
    // ===== SHOT 5: Height / Length Swap Typo (Locked Macro + Gear Lock Shake!) =====
    else if (t < s06.start) {
      pig.root.visible = true;
      const u = clamp((t - s05.start) / Math.max(0.01, s05.end - s05.start), 0, 1);
      const swapShakeAge = t - tSwapped;
      const hitSh = swapShakeAge >= 0 && swapShakeAge < 0.24 ? (1 - swapShakeAge / 0.24) * 0.11 : 0;
      const twitch = swapShakeAge >= 0 && swapShakeAge < 0.28 ? Math.sin(swapShakeAge * 42) * 0.04 : 0;
      pig.setMorph(Math.max(0, twitch));
      pig.root.rotation.y = Math.PI * 0.44;
      pig.root.position.set(Math.sin(t * 70) * hitSh * 0.5, 0, 0);

      const d = lerp(10.6, 10.1, smoothstep(u));
      camPos.set(0.25 + Math.sin(t * 68) * hitSh, 1.32 + Math.cos(t * 54) * hitSh * 0.6, d);
      lookAt.set(0.10, 0.36, 0.08);
    }
    // ===== SHOT 6: Two-Beat Ratchet Stretch Morph -> Tall Creepy Tower on 4 Tiny Feet =====
    else if (t < s07.start) {
      pig.root.visible = true;
      const morphRaw = clamp((t - (tSpawned - 0.15)) / 1.95, 0, 1);
      const stepped = Math.floor(morphRaw * 8) / 8;
      const frac = (morphRaw * 8) - Math.floor(morphRaw * 8);
      const ratchet = stepped + easeOutBack(clamp(frac * 2.2, 0, 1)) * (1 / 8);
      const m = t < tSpawned - 0.15 ? 0 : clamp(ratchet, 0, 1.0);
      pig.setMorph(m);

      if (m > 0.65) {
        const pat = t * 18.0;
        pig.legs[0].position.y = 0.24 + Math.max(0, Math.sin(pat)) * 0.06;
        pig.legs[3].position.y = 0.24 + Math.max(0, Math.sin(pat)) * 0.06;
        pig.legs[1].position.y = 0.24 + Math.max(0, Math.sin(pat + Math.PI)) * 0.06;
        pig.legs[2].position.y = 0.24 + Math.max(0, Math.sin(pat + Math.PI)) * 0.06;
      }

      keyLight.position.set(-4.5 - m * 2.2, 9.2 - m * 1.4, 5.8);
      pig.root.rotation.y = lerp(0.58, 0.16, smoothstep(m));

      const tiltU = easeInOutCubic(m);
      const dist = lerp(10.0, 16.2, tiltU);
      camPos.set(lerp(1.4, -1.5, tiltU), lerp(1.00, 2.08, tiltU), dist);
      lookAt.set(0.0, lerp(0.32, 0.54, tiltU), 0.06);
    }
    // ===== SHOT 7: IRC Chat Decision + Carved Frown Reveal (Pig clear of IRC card & caption!) =====
    else if (t < s08.start) {
      pig.root.visible = true;
      pig.setMorph(1.0);
      pig.frown.visible = t >= tKeep;
      if (t >= tKeep) {
        const cU = clamp((t - tKeep) / 0.18, 0, 1);
        pig.frown.scale.setScalar(easeOutBack(cU));
      }
      pig.root.rotation.y = 0.18 + Math.sin(t * 1.5) * 0.025;
      pig.root.position.set(0.72, 0, 0);

      const u = clamp((t - s07.start) / Math.max(0.01, s07.end - s07.start), 0, 1);
      const d = lerp(16.4, 15.4, smoothstep(u));
      camPos.set(lerp(-0.2, 0.35, smoothstep(u)), 1.95, d);
      lookAt.set(0.22, 0.54, 0);
    }
    // ===== SHOT 8: Dry-Leaf Green Cascading Domino Tile Wave (Orbit ends on Creeper FRONT face!) =====
    else if (t < s09.start) {
      const u = clamp((t - s08.start) / Math.max(0.01, s08.end - s08.start), 0, 1);
      pig.root.visible = u < 0.72;
      pig.setMorph(1.0);
      pig.frown.visible = true;
      creeper.root.visible = u >= 0.42;
      creeper.setCutawayProgress(0.0, false);
      creeper.updateInternals(t, 0.4, 0.5, 0.0, 0.6);

      leafWave.mesh.visible = true;
      leafWave.updateWave(clamp(u * 1.12, 0, 1));

      const angle = lerp(-2.55, 0.22, easeInOutCubic(u));
      const dist = 16.0;
      camPos.set(Math.sin(angle) * dist, 2.15 + Math.sin(u * Math.PI) * 0.35, Math.cos(angle) * dist);
      lookAt.set(0, 0.56, 0);
    }
    // ===== SHOT 9: Macro Chest Dive — TNT Drop + Rich Molten Redstone Ignition =====
    else if (t < s10.start) {
      creeper.root.visible = true;
      const u = clamp((t - s09.start) / Math.max(0.01, s09.end - s09.start), 0, 1);
      creeper.setCutawayProgress(1.0, false);

      const dropU = clamp((t - tPacked) / 0.45, 0, 1);
      const tntDropOffset = (1 - easeOutBack(dropU)) * 0.92;
      const power = t >= tFuse - 0.12 ? 1.38 : lerp(0.65, 1.15, smoothstep(u));
      creeper.updateInternals(t, t >= tFuse - 0.12 ? 1.45 : 1.0, 1.35, tntDropOffset, power);

      keyLight.intensity = lerp(1.75, 1.38, smoothstep(u));
      hemiLight.intensity = lerp(0.84, 0.68, smoothstep(u));

      const dU = easeInOutCubic(u);
      camPos.set(lerp(-0.9, -0.35, dU), lerp(1.90, 1.65, dU), lerp(12.2, 9.4, dU));
      lookAt.set(0.08, lerp(1.08, 1.24, dU), 0.05);
    }
    // ===== SHOT 10: Wide 3/4 Intact Diorama — Glowing Creeper Beside Starter House =====
    else if (t < s11.start) {
      intactDiorama.root.visible = true;
      creeper.root.visible = true;
      const u = clamp((t - s10.start) / Math.max(0.01, s10.end - s10.start), 0, 1);

      const swell = 1.0 + Math.pow(u, 1.6) * 0.11;
      const jitter = u > 0.72 ? Math.sin(t * 72) * 0.025 * (u - 0.72) : 0;
      creeper.root.position.set(0.92 + jitter, 0.60, 0.68);
      creeper.root.rotation.y = -0.34;
      creeper.root.scale.setScalar(0.58 * swell);
      creeper.contactShadow.visible = false;
      creeper.setCutawayProgress(1.0, false);
      creeper.updateInternals(t, 1.4 + u * 0.9, 1.8, 0.0, 1.15 + u * 0.35);

      const pU = easeInOutCubic(u);
      const dist = lerp(18.0, 16.4, pU);
      camPos.set(lerp(-4.8, -3.6, pU), lerp(4.7, 4.1, pU), dist);
      lookAt.set(0.0, 0.44, 0.05);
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

      keyLight.intensity = 1.7 + (shakeAge < 0.16 ? (1 - shakeAge / 0.16) * 0.85 : 0);

      const orb = lerp(-0.42, 0.36, easeInOutCubic(u));
      const dist = lerp(17.6, 16.2, smoothstep(u));
      camPos.set(Math.sin(orb) * dist + sx, lerp(4.4, 3.85, u) + sy, Math.cos(orb) * dist);
      lookAt.set(0.0, 0.44, 0.05);
    }
    // ===== SHOT 12: Debris Clatters Down + Smoking Untouched Crafting Table -> Hard Cut =====
    else {
      blastDiorama.root.visible = true;
      const u = clamp((t - s12.start) / Math.max(0.01, s12.end - s12.start), 0, 1);
      blastDiorama.updateDebrisFall(t - s12.start);

      const pU = easeOutCubic(u);
      camPos.set(lerp(2.6, 4.2, pU), lerp(3.4, 4.6, pU), lerp(15.0, 17.8, pU));
      lookAt.set(0.16, 0.50, 0.16);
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
