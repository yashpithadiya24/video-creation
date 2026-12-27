import * as THREE from "three";
import {
  createCharacterRig,
  createPinkSheepRig,
  createBlueAxolotlRig,
  createUltimateJockeyRig,
  createBannedMobSilhouette,
  createInkedBox,
} from "./three/VoxelRigFactory.js";
import {
  makeGlowTexture,
  buildInstancedGrid,
  buildVoxelHeart,
  buildVoxelRedX,
  buildZeroRing,
  buildWaterBucket,
  buildDevDeskPC,
  buildSlotToken,
  buildSpyglass,
  buildSkeletonHorseProp,
} from "./props.js";

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function easeOutCubic(t) {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp(t, 0, 1) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

export function initRarestMobEngine({ canvas, timing, words }) {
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
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0f172a);
  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 100);

  // 3-Point Cel Lighting (style/tokens.json)
  const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.45);
  keyLight.position.set(4.5, 9.0, 6.0);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -7;
  keyLight.shadow.camera.right = 7;
  keyLight.shadow.camera.top = 7;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xfff1d0, 0x4a6fa5, 0.88);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xa855f7, 2.2, 18);
  rimLight.position.set(-2.2, 3.0, -3.5);
  scene.add(rimLight);

  // ===== 1. ANCIENT SPOTLIGHT / ARENA STAGE (Shots 1, 5, 6, 7, 8A, 10, 12) =====
  const ancientGroup = new THREE.Group();
  scene.add(ancientGroup);

  const ancientFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x1e293b, 0x334155, 0x0f172a, 0x283548],
    101
  );
  ancientGroup.add(ancientFloor);

  const pedestal = createInkedBox([2.1, 0.65, 2.1], 0x334155, 1.03);
  pedestal.group.position.set(0, 0.325, -0.8);
  const pedestalTrim = createInkedBox([2.25, 0.14, 2.25], 0x0d9488, 1.04);
  pedestalTrim.group.position.set(0, 0.60, -0.8);
  ancientGroup.add(pedestal.group, pedestalTrim.group);

  const spotHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(168,85,247,0.75)", "rgba(56,189,248,0.32)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  spotHalo.position.set(0, 2.1, -1.9);
  spotHalo.scale.set(6.5, 6.5, 1);
  ancientGroup.add(spotHalo);

  const enchantParticles = [];
  for (let i = 0; i < 14; i++) {
    const p = createInkedBox([0.14, 0.14, 0.14], i % 2 === 0 ? 0xa855f7 : 0x38bdf8, 1.08);
    ancientGroup.add(p.group);
    enchantParticles.push(p.group);
  }

  const jockey = createUltimateJockeyRig();
  ancientGroup.add(jockey.root);

  const zeroRings = [];
  for (let i = 0; i < 16; i++) {
    const zr = buildZeroRing();
    zr.position.set(Math.sin(i * 0.68) * 1.45, 1.42 + i * 0.36, -2.5 - i * 0.55);
    zr.scale.setScalar(0.55 + (i % 3) * 0.08);
    zr.visible = false;
    ancientGroup.add(zr);
    zeroRings.push(zr);
  }

  const bannedRig = createBannedMobSilhouette();
  bannedRig.root.position.set(0, 0, -1.6);
  bannedRig.root.visible = false;
  ancientGroup.add(bannedRig.root);

  // ===== 2. OVERWORLD MEADOW STAGE (Shots 2, 3, 11) =====
  const owGroup = new THREE.Group();
  owGroup.visible = false;
  scene.add(owGroup);

  const owFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x4c9a2a, 0x3e8522, 0x5ab034, 0x459125],
    202
  );
  owGroup.add(owFloor);

  const owTrunk = createInkedBox([0.55, 2.3, 0.55], 0x7c5329, 1.05);
  owTrunk.group.position.set(-2.6, 1.15, -3.6);
  const owLeaves = createInkedBox([2.2, 1.6, 2.2], 0x3d8a22, 1.04);
  owLeaves.group.position.set(-2.6, 2.85, -3.6);
  owGroup.add(owTrunk.group, owLeaves.group);

  const pinkSheep = createPinkSheepRig();
  owGroup.add(pinkSheep.root);

  const steveOw = createCharacterRig("steve", "proud_builder");
  const steveSpyglass = buildSpyglass();
  steveSpyglass.position.set(0, 0.02, 0.08);
  steveSpyglass.visible = false;
  steveOw.rightHandSocket.add(steveSpyglass);
  owGroup.add(steveOw.root);

  const redXStamp = buildVoxelRedX();
  redXStamp.visible = false;
  owGroup.add(redXStamp);

  const heart1 = buildVoxelHeart();
  const heart2 = buildVoxelHeart();
  heart1.visible = false;
  heart2.visible = false;
  owGroup.add(heart1, heart2);

  // Shot 11 orbiting rarest-mob cameo cast in Overworld clearing
  const axolotlOw = createBlueAxolotlRig();
  axolotlOw.root.visible = false;
  const skelHorseOw = buildSkeletonHorseProp();
  skelHorseOw.visible = false;
  owGroup.add(axolotlOw.root, skelHorseOw);

  // ===== 3. LUSH CAVE STAGE (Shot 4) =====
  const lushGroup = new THREE.Group();
  lushGroup.visible = false;
  scene.add(lushGroup);

  const lushFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x2f5233, 0x3f6e40, 0x334155, 0x264638],
    303
  );
  lushGroup.add(lushFloor);

  const cavePool = createInkedBox([4.8, 0.16, 4.2], 0x0d9488, 1.02);
  cavePool.group.position.set(0, -0.02, -1.2);
  lushGroup.add(cavePool.group);

  for (const [vx, vy, vz, h] of [
    [-2.0, 2.9, -2.8, 1.8],
    [-1.1, 3.2, -3.2, 1.4],
    [1.8, 2.8, -2.6, 2.0],
    [1.0, 3.3, -3.4, 1.3],
  ]) {
    const vine = createInkedBox([0.14, h, 0.14], 0x4c9a2a, 1.06);
    vine.group.position.set(vx, vy, vz);
    const berry = createInkedBox([0.24, 0.24, 0.24], 0xfacc15, 1.07);
    berry.group.position.set(vx, vy - h * 0.52, vz);
    lushGroup.add(vine.group, berry.group);
  }

  const waterBucket = buildWaterBucket();
  waterBucket.position.set(0, 0.06, -0.75);
  lushGroup.add(waterBucket);

  const axolotlCave = createBlueAxolotlRig();
  lushGroup.add(axolotlCave.root);

  const splashDrops = [];
  for (let i = 0; i < 8; i++) {
    const d = createInkedBox([0.14, 0.14, 0.14], 0x38bdf8, 1.08);
    d.group.visible = false;
    lushGroup.add(d.group);
    splashDrops.push(d.group);
  }

  const caveHeart1 = buildVoxelHeart(0xf43f5e);
  const caveHeart2 = buildVoxelHeart(0xf43f5e);
  caveHeart1.visible = false;
  caveHeart2.visible = false;
  lushGroup.add(caveHeart1, caveHeart2);

  const curtainSlab = createInkedBox([9.0, 9.0, 0.4], 0x090b14, 1.01);
  curtainSlab.group.visible = false;
  lushGroup.add(curtainSlab.group);

  // ===== 4. DEV PC STUDIO STAGE (Shot 8B) =====
  const studioGroup = new THREE.Group();
  studioGroup.visible = false;
  scene.add(studioGroup);

  const studioFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x1e293b, 0x263143, 0x172030],
    404
  );
  studioGroup.add(studioFloor);

  const devDesk = buildDevDeskPC();
  devDesk.group.position.set(0.15, 0, -0.05);
  studioGroup.add(devDesk.group);

  const markusRig = createCharacterRig("markus", "rage_purple_steam");
  markusRig.root.position.set(-0.22, 0.10, -0.78);
  studioGroup.add(markusRig.root);

  // ===== 5. SLOT MULTIPLIER CASCADE STAGE (Shot 9) =====
  const slotGroup = new THREE.Group();
  slotGroup.visible = false;
  scene.add(slotGroup);

  const slotFloor = buildInstancedGrid(
    14,
    14,
    -6.5,
    -9.5,
    -0.5,
    [0x0f172a, 0x1e1b4b, 0x1e293b],
    505
  );
  slotGroup.add(slotFloor);

  const slotDefs = [
    { kind: "zombie", x: -0.58, y: 2.18, z: -1.35, lockOffset: 0.25 },
    { kind: "chicken", x: 0.58, y: 2.12, z: -1.65, lockOffset: 0.78 },
    { kind: "diamond", x: -0.55, y: 1.08, z: -1.95, lockOffset: 1.32 },
    { kind: "sword", x: 0.55, y: 1.02, z: -2.25, lockOffset: 1.85 },
  ];
  const slotTokens = slotDefs.map((def) => {
    const built = buildSlotToken(def.kind);
    built.token.position.set(def.x, def.y, def.z);
    slotGroup.add(built.token);
    return { ...built, def };
  });

  // ===== TIMING LOOKUPS =====
  const sceneMap = {};
  for (const sc of timing.scenes || []) sceneMap[sc.id] = sc;

  const s01 = sceneMap.s01_silhouette_hook || { start: 0, end: 5.247 };
  const s02 = sceneMap.s02_pink_sheep_bonk || { start: 5.247, end: 7.1937 };
  const s03 = sceneMap.s03_pink_sheep_odds || { start: 7.1937, end: 11.5678 };
  const s04 = sceneMap.s04_blue_axolotl || { start: 11.5678, end: 16.4459 };
  const s05 = sceneMap.s05_baby_zombie_villager || { start: 16.4459, end: 19.6247 };
  const s06 = sceneMap.s06_chicken_stack || { start: 19.6247, end: 23.527 };
  const s07 = sceneMap.s07_diamond_armor || { start: 23.527, end: 29.5149 };
  const s08 = sceneMap.s08_markus_impossible || { start: 29.5149, end: 35.1842 };
  const s09 = sceneMap.s09_slot_cascade || { start: 35.1842, end: 37.9121 };
  const s10 = sceneMap.s10_thirty_two_zeros || { start: 37.9121, end: 40.327 };
  const s11 = sceneMap.s11_spyglass_cta || { start: 40.327, end: 45.6501 };
  const s12 = sceneMap.s12_banned_mob_tease || { start: 45.6501, end: 49.2 };

  const wNotBonk = (words[21] && words[21].start) || 6.2542;
  const wDoubleTap = (words[33] && words[33].start) || 9.124;
  const wFound = (words[37] && words[37].start) || 10.386;
  const wAxolotl = (words[43] && words[43].start) || 12.0491;
  const wBreed = (words[55] && words[55].start) || 15.8952;
  const wTiny = (words[62] && words[62].start) || 17.8998;
  const wBoom = (words[72] && words[72].start) || 21.268;
  const wEnchantSword = (words[101] && words[101].start) || 30.7867;
  const wScreams = (words[108] && words[108].start) || 33.1081;
  const wNopeRage = words[109] || { start: 33.748, end: 34.1605 };
  const wImpossible = words[110] || { start: 34.448, end: 35.0605 };
  const wZeros = (words[120] && words[120].start) || 38.0286;
  const wBanned = (words[148] && words[148].start) || 47.9465;

  function applyShake(hitTime, t, dur = 0.35, amp = 0.22) {
    const dt = t - hitTime;
    if (dt < 0 || dt > dur) return { x: 0, y: 0 };
    const decay = 1 - dt / dur;
    const mag = amp * decay * decay;
    return {
      x: Math.sin(dt * 88) * mag,
      y: Math.cos(dt * 72) * mag * 0.7,
    };
  }

  function hideAllStages() {
    ancientGroup.visible = false;
    owGroup.visible = false;
    lushGroup.visible = false;
    studioGroup.visible = false;
    slotGroup.visible = false;
  }

  function resetSharedRigTransforms() {
    spotHalo.position.set(0, 2.1, -1.9);
    jockey.root.scale.set(1, 1, 1);
    jockey.rider.root.position.set(0, 0, 0);
    jockey.rider.headPivot.rotation.set(0, 0, 0);
    jockey.rider.torsoPivot.rotation.set(0, 0, 0);
    jockey.rider.leftArmPivot.rotation.set(0, 0, 0);
    jockey.rider.rightArmPivot.rotation.set(0, 0, 0);
    jockey.chicken.headPivot.rotation.set(0, 0, 0);
    jockey.chicken.leftWingPivot.rotation.set(0, 0, 0);
    jockey.chicken.rightWingPivot.rotation.set(0, 0, 0);
    pinkSheep.headPivot.rotation.set(0, 0, 0);
    steveOw.torsoPivot.rotation.set(0, 0, 0);
    steveOw.headPivot.rotation.set(0, 0, 0);
    steveSpyglass.visible = false;
  }

  function renderFrame(t) {
    camera.up.set(0, 1, 0);
    hideAllStages();
    resetSharedRigTransforms();

    // ===== SHOT 1: SHADOWED RAREST MOB PEDESTAL HOOK =====
    if (t < s01.end) {
      ancientGroup.visible = true;
      pedestal.group.visible = true;
      pedestalTrim.group.visible = true;
      spotHalo.visible = true;
      bannedRig.root.visible = false;
      for (const zr of zeroRings) zr.visible = false;

      scene.background.setHex(0x0f172a);
      keyLight.intensity = 1.45;
      fillLight.intensity = 0.88;
      rimLight.color.setHex(0xa855f7);
      rimLight.intensity = 2.6;

      jockey.root.visible = true;
      jockey.root.position.set(0, 0.67, -0.8);
      jockey.root.rotation.set(0, -0.35 + Math.sin(t * 1.6) * 0.18, 0);
      jockey.root.scale.setScalar(0.95);
      jockey.chicken.leftWingPivot.rotation.z = Math.sin(t * 8) * 0.22;
      jockey.chicken.rightWingPivot.rotation.z = -Math.sin(t * 8) * 0.22;
      jockey.rider.leftArmPivot.rotation.set(-0.35, 0, 0.15);
      jockey.rider.rightArmPivot.rotation.set(-0.35, 0, -0.15);
      jockey.setConfig({
        chickenVisible: true,
        boots: true,
        leggings: true,
        chest: true,
        helmet: true,
        sword: true,
        silhouette: true,
      });

      for (let i = 0; i < enchantParticles.length; i++) {
        enchantParticles[i].visible = true;
        const ang = (i / enchantParticles.length) * Math.PI * 2 + t * 1.4;
        const rad = 1.35 + (i % 3) * 0.25;
        enchantParticles[i].position.set(
          Math.cos(ang) * rad,
          1.15 + ((t * 0.8 + i * 0.22) % 1.9),
          -0.8 + Math.sin(ang) * rad
        );
        enchantParticles[i].rotation.set(t * 2 + i, t * 3, 0);
      }

      const whip = easeInOutCubic(clamp((t - 0.65) / 0.35, 0, 1));
      const drift = clamp(t / s01.end, 0, 1);
      camera.fov = lerp(45, 39, whip) - drift * 1.4;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.4, 0.15, whip), lerp(2.15, 2.05, whip), lerp(5.8, 4.65, whip) - drift * 0.2);
      camera.lookAt(0, lerp(1.55, 1.72, whip), -0.8);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 2: NOT THE PINK SHEEP BONK =====
    if (t < s02.end) {
      owGroup.visible = true;
      steveOw.root.visible = false;
      axolotlOw.root.visible = false;
      skelHorseOw.visible = false;
      heart1.visible = false;
      heart2.visible = false;

      scene.background.setHex(0x64b5f6);
      keyLight.intensity = 1.55;
      fillLight.intensity = 0.92;
      rimLight.color.setHex(0xf5c428);

      const localT = t - s02.start;
      const p = clamp(localT / (s02.end - s02.start), 0, 1);
      const bonked = t >= wNotBonk;

      pinkSheep.root.visible = true;
      if (!bonked) {
        redXStamp.visible = false;
        const hop = Math.abs(Math.sin(localT * 9)) * 0.18;
        pinkSheep.root.position.set(lerp(-1.2, 0.0, easeOutCubic(clamp(localT / 0.55, 0, 1))), hop, -0.8);
        pinkSheep.root.rotation.set(0, 0.35, 0);
        pinkSheep.headPivot.rotation.set(Math.sin(localT * 11) * 0.14, 0, 0);
        pinkSheep.setExpression("happy_chewing");
      } else {
        const dt = t - wNotBonk;
        const flyP = easeOutCubic(clamp(dt / 0.48, 0, 1));
        pinkSheep.root.position.set(lerp(0, 3.8, flyP), Math.sin(flyP * Math.PI) * 0.9, -0.8);
        pinkSheep.root.rotation.set(flyP * 0.8, 0.35 + flyP * 1.4, -flyP * 2.1);
        pinkSheep.setExpression("shocked_sweat", { sweatPhase: 0.4 });

        redXStamp.visible = true;
        const slamP = easeOutBack(clamp(dt / 0.22, 0, 1));
        redXStamp.position.set(0, 1.35, -0.45);
        redXStamp.scale.setScalar(slamP);
        redXStamp.rotation.z = Math.sin(dt * 18) * 0.06;
      }

      const shake = applyShake(wNotBonk, t, 0.25, 0.18);
      camera.fov = 43 - p * 2.0;
      camera.updateProjectionMatrix();
      camera.position.set(shake.x, 1.75 + shake.y, 4.95 - p * 0.25);
      camera.lookAt(0, 1.05, -0.8);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 3: PINK SHEEP ODDS + DOUBLE-TAP HEARTS =====
    if (t < s03.end) {
      owGroup.visible = true;
      redXStamp.visible = false;
      axolotlOw.root.visible = false;
      skelHorseOw.visible = false;
      steveSpyglass.visible = false;
      scene.background.setHex(0x88c9f9);
      rimLight.color.setHex(0xf5c428);

      const localT = t - s03.start;
      const p = clamp(localT / (s03.end - s03.start), 0, 1);

      pinkSheep.root.visible = true;
      pinkSheep.root.position.set(0.82, Math.abs(Math.sin(localT * 4.5)) * 0.08, -0.85);
      pinkSheep.root.rotation.set(0, -0.35, 0);
      pinkSheep.headPivot.rotation.set(Math.sin(localT * 7) * 0.1, 0, 0);
      pinkSheep.setExpression("happy_chewing");

      steveOw.root.visible = true;
      steveOw.root.position.set(-0.82, 0, -0.55);
      steveOw.root.rotation.set(0, 0.45, 0);
      steveOw.torsoPivot.rotation.set(0.18, 0, 0);
      steveOw.headPivot.rotation.set(0, 0, 0);
      steveOw.rightArmPivot.rotation.set(-1.15, 0, -0.35);
      steveOw.leftArmPivot.rotation.set(0.2, 0, 0.2);
      steveOw.setExpression("wild_grin", { mouthOpen: 0 });

      heart1.visible = t >= wDoubleTap;
      if (heart1.visible) {
        const hp = easeOutBack(clamp((t - wDoubleTap) / 0.28, 0, 1));
        heart1.position.set(-0.35, 3.05 + (t - wDoubleTap) * 0.16, -0.55);
        heart1.scale.setScalar(0.82 * hp);
        heart1.rotation.y = Math.sin(localT * 3) * 0.25;
      }

      heart2.visible = t >= wFound;
      if (heart2.visible) {
        const hp2 = easeOutBack(clamp((t - wFound) / 0.28, 0, 1));
        heart2.position.set(0.65, 2.70 + (t - wFound) * 0.16, -0.55);
        heart2.scale.setScalar(0.90 * hp2);
        heart2.rotation.y = -Math.sin(localT * 3) * 0.25;
      }

      const ang = lerp(-0.32, 0.32, p);
      camera.fov = lerp(46, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(Math.sin(ang) * 1.4, 2.05, 5.95 - p * 0.25);
      camera.lookAt(0, 1.50, -0.75);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 4: BLUE AXOLOTL IN LUSH CAVE BUCKET =====
    if (t < s04.end) {
      lushGroup.visible = true;
      scene.background.setHex(0x0c343d);
      keyLight.intensity = 1.40;
      fillLight.intensity = 0.85;
      rimLight.color.setHex(0x22d3ee);
      rimLight.intensity = 2.4;

      const localT = t - s04.start;
      const p = clamp(localT / (s04.end - s04.start), 0, 1);
      const popP = easeOutBack(clamp((t - wAxolotl) / 0.45, 0, 1));

      waterBucket.rotation.z = t < wAxolotl ? Math.sin(localT * 26) * 0.08 : Math.sin(localT * 6) * 0.02;
      axolotlCave.root.position.set(0, lerp(0.58, 0.96, popP), -0.74);
      axolotlCave.root.rotation.set(lerp(0.12, -0.08, popP), 0.22 + Math.sin(localT * 2.2) * 0.14, 0);
      axolotlCave.root.scale.setScalar(lerp(0.72, 1.02, popP));
      axolotlCave.headPivot.rotation.z = Math.sin(localT * 4.5) * 0.14;
      axolotlCave.tailPivot.rotation.y = Math.sin(localT * 10) * 0.35;
      axolotlCave.setExpression("curious_tilt", { mouthOpen: 0 });

      const splashT = t - wAxolotl;
      for (let i = 0; i < splashDrops.length; i++) {
        const active = splashT >= 0 && splashT < 0.75;
        splashDrops[i].visible = active;
        if (active) {
          const sp = splashT / 0.75;
          const a = (i / splashDrops.length) * Math.PI * 2;
          splashDrops[i].position.set(
            Math.cos(a) * (0.45 + sp * 1.15),
            0.85 + Math.sin(sp * Math.PI) * 1.1,
            -0.75 + Math.sin(a) * (0.45 + sp * 1.15)
          );
        }
      }

      const breedActive = t >= wBreed - 0.65;
      caveHeart1.visible = breedActive;
      caveHeart2.visible = breedActive;
      if (breedActive) {
        const hp = easeOutBack(clamp((t - (wBreed - 0.65)) / 0.32, 0, 1));
        caveHeart1.position.set(-0.62, 1.78 + Math.sin(localT * 5) * 0.08, -0.65);
        caveHeart2.position.set(0.62, 1.92 + Math.cos(localT * 5) * 0.08, -0.65);
        caveHeart1.scale.setScalar(0.75 * hp);
        caveHeart2.scale.setScalar(0.68 * hp);
      }

      // Dramatic dark curtain drop across final 0.35s leading to dark arena
      const curtainP = clamp((t - (s04.end - 0.35)) / 0.35, 0, 1);
      curtainSlab.group.visible = curtainP > 0;
      curtainSlab.group.position.set(0, lerp(6.2, 1.4, easeInOutCubic(curtainP)), 0.8);

      const whipPan = easeOutCubic(clamp(localT / 0.38, 0, 1));
      camera.fov = lerp(47, 41, whipPan) - p * 1.8;
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.9, 0.22, p), lerp(3.1, 1.85, whipPan), lerp(5.4, 4.5, p));
      camera.lookAt(0, lerp(1.9, 1.12, whipPan), -0.75);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 5: TINY BABY ZOMBIE VILLAGER UNDER ARENA SPOTLIGHT =====
    if (t < s05.end) {
      ancientGroup.visible = true;
      pedestal.group.visible = false;
      pedestalTrim.group.visible = false;
      spotHalo.visible = true;
      spotHalo.position.set(0, 2.2, -1.7);
      bannedRig.root.visible = false;
      for (const zr of zeroRings) zr.visible = false;
      for (const ep of enchantParticles) ep.visible = false;

      scene.background.setHex(0x0b0f1c);
      keyLight.intensity = 1.45;
      fillLight.intensity = 0.72;
      rimLight.color.setHex(0x65a30d);
      rimLight.intensity = 2.4;

      const localT = t - s05.start;
      const p = clamp(localT / (s05.end - s05.start), 0, 1);
      const tinyRaise = easeOutCubic(clamp((t - wTiny) / 0.38, 0, 1));

      jockey.root.visible = true;
      jockey.root.position.set(0, 0, -0.75);
      jockey.root.rotation.set(0, lerp(-0.18, 0.14, p), 0);
      jockey.root.scale.setScalar(0.95);
      jockey.rider.headPivot.rotation.set(0, 0, Math.sin(tinyRaise * Math.PI) * -0.18);
      jockey.rider.leftArmPivot.rotation.set(lerp(-1.25, -1.65, tinyRaise), 0, 0.18);
      jockey.rider.rightArmPivot.rotation.set(lerp(-1.25, -1.65, tinyRaise), 0, -0.18);
      jockey.setConfig({
        chickenVisible: false,
        boots: false,
        leggings: false,
        chest: false,
        helmet: false,
        sword: false,
        silhouette: false,
        riderExpression: "deadpan",
      });

      camera.fov = lerp(45, 37, p);
      camera.updateProjectionMatrix();
      camera.position.set(0, lerp(1.55, 1.32, p), lerp(5.0, 3.75, p));
      camera.lookAt(0, 0.85, -0.75);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 6: CHICKEN SLIDES UNDERNEATH + SQUASH BOUNCE =====
    if (t < s06.end) {
      ancientGroup.visible = true;
      pedestal.group.visible = false;
      pedestalTrim.group.visible = false;
      spotHalo.visible = true;
      bannedRig.root.visible = false;
      for (const zr of zeroRings) zr.visible = false;
      for (const ep of enchantParticles) ep.visible = false;

      scene.background.setHex(0x111827);
      keyLight.intensity = 1.55;
      fillLight.intensity = 0.85;
      rimLight.color.setHex(0xf59e0b);
      rimLight.intensity = 2.2;

      const localT = t - s06.start;
      const p = clamp(localT / (s06.end - s06.start), 0, 1);
      const slideP = easeOutCubic(clamp(localT / 1.15, 0, 1));
      const landed = t >= wBoom;

      jockey.root.visible = true;
      jockey.root.rotation.set(0, -0.24 + p * 0.32, 0);
      jockey.rider.leftArmPivot.rotation.set(-1.15, 0, 0.14);
      jockey.rider.rightArmPivot.rotation.set(-1.15, 0, -0.14);

      if (!landed) {
        const jumpHeight = Math.sin(clamp(localT / 1.55, 0, 1) * Math.PI) * 0.55;
        jockey.root.position.set(lerp(-1.15, 0, slideP), 0, -0.8);
        jockey.rider.root.position.set(0, jumpHeight, 0);
        jockey.root.scale.set(1, 1, 1);
        jockey.chicken.leftWingPivot.rotation.z = Math.sin(localT * 18) * 0.45;
        jockey.chicken.rightWingPivot.rotation.z = -Math.sin(localT * 18) * 0.45;
        jockey.setConfig({
          chickenVisible: true,
          riderExpression: "deadpan",
          chickenExpression: "deadpan",
        });
      } else {
        const dt = t - wBoom;
        const bounceP = clamp(dt / 0.30, 0, 1);
        const sq = Math.sin(bounceP * Math.PI) * (1 - bounceP) * 0.28;
        jockey.root.position.set(0, 0, -0.8);
        jockey.rider.root.position.set(0, 0, 0);
        jockey.root.scale.set(1 + sq, 1 - sq * 0.85, 1 + sq);
        jockey.chicken.leftWingPivot.rotation.z = Math.sin(dt * 12) * 0.26;
        jockey.chicken.rightWingPivot.rotation.z = -Math.sin(dt * 12) * 0.26;
        jockey.setConfig({
          chickenVisible: true,
          riderExpression: "deadpan",
          chickenExpression: "chicken_shocked_sweat",
          sweatPhase: (dt * 1.4) % 1,
        });
      }

      const shake = applyShake(wBoom, t, 0.30, 0.20);
      camera.fov = lerp(46, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(shake.x, lerp(1.55, 1.15, easeOutCubic(clamp(localT / 0.35, 0, 1))) + shake.y, 5.45 - p * 0.3);
      camera.lookAt(0, 1.25, -0.8);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 7: 4-PIECE ENCHANTED DIAMOND ARMOR SLAM + 360 HERO ORBIT =====
    if (t < s07.end) {
      ancientGroup.visible = true;
      pedestal.group.visible = true;
      pedestalTrim.group.visible = true;
      spotHalo.visible = true;
      bannedRig.root.visible = false;
      for (const zr of zeroRings) zr.visible = false;

      scene.background.setHex(0x0f172a);
      keyLight.intensity = 1.60;
      fillLight.intensity = 0.90;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 2.8;

      const localT = t - s07.start;
      const p = clamp(localT / (s07.end - s07.start), 0, 1);
      // Matches exact hits of armor_clanks.wav starting at 25.70s (+0.02, +0.42, +0.82, +1.22)
      const hasBoots = t >= 25.72;
      const hasLeggings = t >= 26.12;
      const hasChest = t >= 26.52;
      const hasHelmet = t >= 26.92;

      jockey.root.visible = true;
      jockey.root.position.set(0, 0.67, -0.8);
      jockey.root.rotation.set(0, lerp(0, Math.PI * 2, p), 0);
      jockey.root.scale.setScalar(hasHelmet ? 1.02 : 0.96);
      jockey.rider.root.position.set(0, 0, 0);
      jockey.rider.leftArmPivot.rotation.set(-0.55, 0, 0.25);
      jockey.rider.rightArmPivot.rotation.set(-0.55, 0, -0.25);
      jockey.chicken.leftWingPivot.rotation.z = Math.sin(localT * 10) * 0.22;
      jockey.chicken.rightWingPivot.rotation.z = -Math.sin(localT * 10) * 0.22;
      jockey.setConfig({
        chickenVisible: true,
        boots: hasBoots,
        leggings: hasLeggings,
        chest: hasChest,
        helmet: hasHelmet,
        sword: false,
        silhouette: false,
        riderExpression: hasHelmet ? "wild_grin" : "deadpan",
        chickenExpression: "chicken_shocked_sweat",
        sweatPhase: (localT * 1.4) % 1,
      });

      for (let i = 0; i < enchantParticles.length; i++) {
        enchantParticles[i].visible = true;
        const ang = (i / enchantParticles.length) * Math.PI * 2 + localT * 2.4;
        const rad = 1.25 + (i % 3) * 0.25;
        enchantParticles[i].position.set(
          Math.cos(ang) * rad,
          1.1 + ((localT * 1.2 + i * 0.24) % 2.1),
          -0.8 + Math.sin(ang) * rad
        );
      }

      const shake = applyShake(26.92, t, 0.28, 0.16);
      camera.fov = lerp(45, 38, p);
      camera.updateProjectionMatrix();
      camera.position.set(shake.x, 1.92 + shake.y, lerp(5.1, 4.05, p));
      camera.lookAt(0, 1.68, -0.8);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 8: LEFT-HANDED ENCHANTED SWORD -> MARKUS RAGE STUDIO =====
    if (t < s08.end) {
      const studioCutTime = 31.78;
      if (t < studioCutTime) {
        // Sub-beat 8A: Left-handed enchanted sword swing on Ultimate Jockey
        ancientGroup.visible = true;
        pedestal.group.visible = true;
        pedestalTrim.group.visible = true;
        spotHalo.visible = true;
        bannedRig.root.visible = false;
        for (const zr of zeroRings) zr.visible = false;

        scene.background.setHex(0x130d26);
        keyLight.intensity = 1.65;
        fillLight.intensity = 0.88;
        rimLight.color.setHex(0xa855f7);
        rimLight.intensity = 3.0;

        const sw = easeOutBack(clamp((t - wEnchantSword) / 0.32, 0, 1));
        jockey.root.visible = true;
        jockey.root.position.set(0, 0.67, -0.8);
        jockey.root.rotation.set(0, lerp(0.18, -0.45, sw), 0);
        jockey.root.scale.setScalar(1.0);
        jockey.rider.leftArmPivot.rotation.set(lerp(-0.4, -1.55, sw), 0, 0.32);
        jockey.rider.rightArmPivot.rotation.set(-0.35, 0, -0.2);
        jockey.setConfig({
          chickenVisible: true,
          boots: true,
          leggings: true,
          chest: true,
          helmet: true,
          sword: t >= wEnchantSword - 0.15,
          silhouette: false,
          riderExpression: "wild_grin",
          chickenExpression: "chicken_shocked_sweat",
          sweatPhase: 0.4,
        });

        for (let i = 0; i < enchantParticles.length; i++) {
          enchantParticles[i].visible = true;
          const ang = (i / enchantParticles.length) * Math.PI * 2 + t * 2.5;
          enchantParticles[i].position.set(Math.cos(ang) * 1.4, 1.3 + ((t + i * 0.2) % 1.9), -0.8 + Math.sin(ang) * 1.4);
        }

        camera.fov = lerp(42, 36, sw);
        camera.updateProjectionMatrix();
        camera.position.set(lerp(-0.3, -0.65, sw), 2.0, lerp(4.6, 3.85, sw));
        camera.lookAt(-0.15, 1.80, -0.8);
        renderer.render(scene, camera);
        return;
      }

      // Sub-beat 8B: 15-degree Dutch-angle crash-zoom onto Markus slamming smoking PC
      studioGroup.visible = true;
      scene.background.setHex(0x1e132d);
      keyLight.intensity = 1.45;
      fillLight.intensity = 0.85;
      rimLight.color.setHex(0xa855f7);
      rimLight.intensity = 2.6;

      const localT = t - studioCutTime;
      const zoomP = easeOutCubic(clamp(localT / 0.45, 0, 1));
      const rageBurst = t >= wScreams ? 1 : 0.6;
      const slam = Math.abs(Math.sin(localT * 14)) * 0.35;

      // Mouth animates STRICTLY on Markus's quoted line: "Nope, impossible." (w109..w110)
      const inQuote =
        (t >= wNopeRage.start && t <= wNopeRage.end) ||
        (t >= wImpossible.start && t <= wImpossible.end);
      const mouthOpen = inQuote ? 0.35 + 0.60 * Math.abs(Math.sin((t - wNopeRage.start) * 20)) : 0;

      markusRig.root.position.set(-0.25, 0.10, -0.78);
      markusRig.root.rotation.set(0, 0.16, 0);
      markusRig.torsoPivot.rotation.set(0.18 * rageBurst, 0, 0);
      markusRig.leftArmPivot.rotation.set(-1.35 + slam, 0, 0.15);
      markusRig.rightArmPivot.rotation.set(-1.35 + slam, 0, -0.15);
      markusRig.setExpression("rage_purple_steam", {
        mouthOpen,
        earSteam: true,
        steamPulse: (localT * 2.2) % 1,
      });

      devDesk.monitor.rotation.z = Math.sin(localT * 32) * 0.05;
      for (let i = 0; i < devDesk.smokePuffs.length; i++) {
        const sp = (localT * 0.9 + i * 0.18) % 1;
        devDesk.smokePuffs[i].position.set(
          1.05 + Math.sin(sp * 8 + i) * 0.22,
          1.62 + sp * 1.45,
          -0.08 + Math.cos(sp * 6 + i) * 0.15
        );
        devDesk.smokePuffs[i].scale.setScalar(0.55 + sp * 0.85);
      }

      const roll = 0.26; // ~15 deg Dutch angle
      camera.up.set(Math.sin(roll), Math.cos(roll), 0);
      const shake1 = applyShake(wNopeRage.start, t, 0.25, 0.16);
      const shake2 = applyShake(wImpossible.start, t, 0.30, 0.20);
      camera.fov = lerp(46, 41, zoomP);
      camera.updateProjectionMatrix();
      camera.position.set(
        lerp(-0.25, -0.05, zoomP) + shake1.x + shake2.x,
        lerp(2.15, 1.95, zoomP) + shake1.y + shake2.y,
        lerp(6.35, 5.10, zoomP)
      );
      camera.lookAt(0.05, 1.72, -0.45);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 9: MACRO 3D SLOT CASCADE OF 4 MULTIPLIER TOKENS =====
    if (t < s09.end) {
      slotGroup.visible = true;
      scene.background.setHex(0x0c0a20);
      keyLight.intensity = 1.60;
      fillLight.intensity = 0.90;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 2.8;

      const localT = t - s09.start;
      const p = clamp(localT / (s09.end - s09.start), 0, 1);

      for (const item of slotTokens) {
        const locked = localT >= item.def.lockOffset;
        if (!locked) {
          item.token.rotation.set(0, localT * 14.0, 0);
          item.token.scale.setScalar(0.95);
          item.backingMat.color.setHex(0x1e293b);
        } else {
          const dt = localT - item.def.lockOffset;
          const snap = easeOutBack(clamp(dt / 0.18, 0, 1));
          item.token.rotation.set(0, Math.sin(dt * 4) * 0.08, 0);
          item.token.scale.setScalar(lerp(1.22, 1.04, clamp(dt / 0.25, 0, 1)) * snap);
          item.backingMat.color.setHex(0x0284c7);
        }
      }

      camera.fov = lerp(45, 39, p);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(-0.18, 0.14, p), lerp(1.62, 1.54, p), lerp(5.45, 4.10, p));
      camera.lookAt(0, 1.56, -1.85);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 10 CLIMAX: THIRTY-TWO ZEROS GOD-SHOT =====
    if (t < s10.end) {
      ancientGroup.visible = true;
      pedestal.group.visible = true;
      pedestalTrim.group.visible = true;
      spotHalo.visible = true;
      bannedRig.root.visible = false;
      scene.background.setHex(0x130b2e);
      keyLight.intensity = 1.65;
      fillLight.intensity = 0.92;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 2.8;

      const localT = t - s10.start;
      const p = clamp(localT / (s10.end - s10.start), 0, 1);

      jockey.root.visible = true;
      jockey.root.position.set(0, 0.67, -0.8);
      jockey.root.rotation.set(0, lerp(-0.28, 0.28, p), 0);
      jockey.root.scale.setScalar(1.02);
      jockey.rider.leftArmPivot.rotation.set(-0.95, 0, 0.25);
      jockey.rider.rightArmPivot.rotation.set(-0.45, 0, -0.2);
      jockey.chicken.leftWingPivot.rotation.z = Math.sin(t * 9) * 0.26;
      jockey.chicken.rightWingPivot.rotation.z = -Math.sin(t * 9) * 0.26;
      jockey.setConfig({
        chickenVisible: true,
        boots: true,
        leggings: true,
        chest: true,
        helmet: true,
        sword: true,
        silhouette: false,
        riderExpression: "wild_grin",
        chickenExpression: "chicken_shocked_sweat",
        sweatPhase: (localT * 1.5) % 1,
      });

      for (let i = 0; i < enchantParticles.length; i++) {
        enchantParticles[i].visible = true;
        const ang = (i / enchantParticles.length) * Math.PI * 2 + t * 2.2;
        const rad = 1.45 + (i % 3) * 0.28;
        enchantParticles[i].position.set(
          Math.cos(ang) * rad,
          1.2 + ((t * 1.1 + i * 0.25) % 2.2),
          -0.8 + Math.sin(ang) * rad
        );
      }

      for (let i = 0; i < zeroRings.length; i++) {
        zeroRings[i].visible = true;
        zeroRings[i].rotation.y = t * 1.8 + i * 0.3;
      }

      const shake = applyShake(wZeros, t, 0.35, 0.20);
      camera.fov = lerp(46, 40, p);
      camera.updateProjectionMatrix();
      camera.position.set(shake.x, lerp(1.35, 2.25, p) + shake.y, lerp(5.4, 4.5, p));
      camera.lookAt(0, lerp(1.65, 2.05, p), -0.8);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 11: STEVE WITH SPYGLASS + ORBITING RAREST MOBS CTA =====
    if (t < s11.end) {
      owGroup.visible = true;
      redXStamp.visible = false;
      heart1.visible = false;
      heart2.visible = false;
      scene.background.setHex(0x7dd3fc);
      keyLight.intensity = 1.65;
      fillLight.intensity = 0.94;
      rimLight.color.setHex(0xf5c428);
      rimLight.intensity = 2.0;

      const localT = t - s11.start;
      const p = clamp(localT / (s11.end - s11.start), 0, 1);
      const liftP = clamp(localT / 1.9, 0, 1);
      const raiseSpyglass = liftP < 0.72;

      steveOw.root.visible = true;
      steveOw.root.position.set(0, 0, -0.6);
      steveOw.root.rotation.set(0, Math.sin(localT * 1.2) * 0.16, 0);
      steveOw.torsoPivot.rotation.set(0.06, 0, 0);
      steveSpyglass.visible = true;
      if (raiseSpyglass) {
        steveOw.rightArmPivot.rotation.set(-1.55, -0.25, -0.15);
        steveOw.leftArmPivot.rotation.set(0.15, 0, 0.25);
        steveOw.headPivot.rotation.set(-0.08, Math.sin(localT * 2.5) * 0.25, 0);
        steveOw.setExpression("smirk", { mouthOpen: 0 });
      } else {
        steveOw.rightArmPivot.rotation.set(-0.55, 0, -0.62);
        steveOw.leftArmPivot.rotation.set(-0.55, 0, 0.62);
        steveOw.headPivot.rotation.set(0, 0, Math.sin(localT * 3) * 0.08);
        steveOw.setExpression("confused_blink", { mouthOpen: 0 });
      }

      // Orbit Pink Sheep, Blue Axolotl, Skeleton Horse cleanly behind Steve inside frame
      const orbitA = localT * 0.95;
      pinkSheep.root.visible = true;
      pinkSheep.root.position.set(Math.cos(orbitA) * 1.55, Math.abs(Math.sin(localT * 4)) * 0.08, -2.35 + Math.sin(orbitA) * 0.72);
      pinkSheep.root.rotation.set(0, -orbitA + Math.PI / 2, 0);
      pinkSheep.setExpression("happy_chewing");

      axolotlOw.root.visible = true;
      const a2 = orbitA + (Math.PI * 2) / 3;
      axolotlOw.root.position.set(Math.cos(a2) * 1.50, 0.25 + Math.sin(localT * 5) * 0.12, -2.35 + Math.sin(a2) * 0.72);
      axolotlOw.root.rotation.set(0, -a2 + Math.PI / 2, 0);
      axolotlOw.tailPivot.rotation.y = Math.sin(localT * 9) * 0.3;

      skelHorseOw.visible = true;
      const a3 = orbitA + (Math.PI * 4) / 3;
      skelHorseOw.position.set(Math.cos(a3) * 1.62, 0, -2.35 + Math.sin(a3) * 0.72);
      skelHorseOw.rotation.set(0, -a3 + Math.PI / 2, 0);

      const camAng = lerp(-0.35, 0.35, p);
      camera.fov = lerp(45, 42, p);
      camera.updateProjectionMatrix();
      camera.position.set(Math.sin(camAng) * 1.3, 1.98, 5.45 - p * 0.3);
      camera.lookAt(0, 1.35, -0.6);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 12 CLIMAX TEASE: BANNED MOB SILHOUETTE + CRASH ZOOM =====
    ancientGroup.visible = true;
    pedestal.group.visible = false;
    pedestalTrim.group.visible = false;
    spotHalo.visible = false;
    jockey.root.visible = false;
    for (const zr of zeroRings) zr.visible = false;
    for (const ep of enchantParticles) ep.visible = false;

    const localT = t - s12.start;
    const redPhase = localT > 1.8;
    const flickerHigh = Math.sin(localT * 24) > 0;
    scene.background.setHex(redPhase ? 0x090512 : 0x070a14);
    keyLight.intensity = 0.52;
    fillLight.intensity = 0.34;
    rimLight.color.setHex(redPhase ? 0xef4444 : 0x38bdf8);
    rimLight.intensity = flickerHigh ? 2.4 : 1.3;

    bannedRig.root.visible = true;
    bannedRig.eyeMat.color.setHex(redPhase ? (flickerHigh ? 0xff453a : 0xdc2626) : (flickerHigh ? 0x7dd3fc : 0x38bdf8));
    const bannedScale = 1.0 + clamp(localT / 3.2, 0, 0.12);
    bannedRig.root.position.set(0, 0, -1.5);
    bannedRig.root.scale.setScalar(bannedScale);

    const eyeY = 2.96 * bannedScale;
    const zoomP = easeInOutCubic(clamp((t - wBanned) / 0.33, 0, 1));
    camera.fov = lerp(44, 28, zoomP);
    camera.updateProjectionMatrix();
    camera.position.set(0, lerp(2.35, eyeY, zoomP), lerp(5.9, 3.05, zoomP));
    camera.lookAt(0, lerp(2.25, eyeY, zoomP), -1.5);
    renderer.render(scene, camera);
  }

  window.addEventListener("hf-seek", (e) => {
    const t = e && e.detail ? Number(e.detail.time || 0) : 0;
    renderFrame(t);
  });

  renderFrame(0);
  return { renderFrame };
}
