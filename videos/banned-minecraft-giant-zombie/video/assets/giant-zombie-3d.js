// Full 10-Shot Deterministic Three.js Cel-Shaded Voxel Engine
// for `banned-minecraft-giant-zombie`.
// Strict hf-seek determinism: zero requestAnimationFrame, THREE.Clock, Date.now, Math.random.

import * as THREE from "three";
import { createCharacterRig, createInkedBox } from "./three/VoxelRigFactory.js";
import {
  mulberry32,
  makeGlowTexture,
  buildInstancedGrid,
  buildVoxelHeart,
  buildVoxelSun,
  buildVoxelCloud,
  buildVillageHouse,
  buildVoxelTree,
  buildStickProp,
  buildIconBannedCage,
  buildShockwaveRing,
  buildDevStudio,
  buildSplitLightStage,
  buildDungeonSpawnerStage,
  buildBrainAndClaw,
  buildLightningBolt,
  buildVoxelBird,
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

export function initGiantZombieEngine({ canvas, timing, words }) {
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
  scene.background = new THREE.Color(0x64b5f6);
  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 140);

  // Scene & word timing lookup strictly from data/timing.json + data/words.json
  const sceneMap = {};
  for (const s of timing.scenes || []) {
    sceneMap[s.id] = s;
  }
  const wStart = (idx, fallback) => (words[idx] ? Number(words[idx].start) : fallback);
  const wEnd = (idx, fallback) => (words[idx] ? Number(words[idx].end) : fallback);

  const s01 = sceneMap.s01 || { start: 0.0, end: 4.0276 };
  const s02 = sceneMap.s02 || { start: 4.0276, end: 7.253 };
  const s03 = sceneMap.s03 || { start: 7.253, end: 11.6847 };
  const s04 = sceneMap.s04 || { start: 11.6847, end: 15.5709 };
  const s05 = sceneMap.s05 || { start: 15.5709, end: 18.3094 };
  const s06 = sceneMap.s06 || { start: 18.3094, end: 19.8661 };
  const s07 = sceneMap.s07 || { start: 19.8661, end: 22.3174 };
  const s08 = sceneMap.s08 || { start: 22.3174, end: 25.8457 };
  const s09 = sceneMap.s09 || { start: 25.8457, end: 28.4371 };
  const s10 = sceneMap.s10 || { start: 28.4371, end: 30.912 };

  const tWhipHook = wStart(3, 0.5406);        // "twelve-block-tall"
  const tBannedSlam = wStart(21, 6.2417);     // "banned"
  const tHeartsStart = wStart(29, 8.4525);    // "Giant"
  const tHeartsFull = wStart(32, 9.2252);     // "hearts"
  const tDoubleTap = wStart(34, 9.912);       // "double-tap"
  const tOverpowered = wStart(46, 12.9233);   // "overpowered"
  const tCoded = wStart(49, 13.8777);         // "coded"
  const tEleven = wStart(58, 16.389);         // "eleven"
  const tEight = wStart(61, 17.3322);         // "eight"
  const tSameTime = wStart(64, 17.639);       // "same"
  const tSpawnFail = wStart(70, 18.923);      // "spawn"
  const tLidOpen = wStart(74, 20.6577);       // "Mojang"
  const tErased = wStart(75, 21.0668);        // "erased"
  const tBrainDrop = wStart(78, 21.9759);     // "brain"
  const tSummon = wStart(79, 22.3862);        // "Summon"
  const tFreezes = wStart(87, 24.0957);       // "freezes"
  const tSouth = wStart(89, 24.8116);         // "south"
  const tCalling = wStart(97, 26.8229);       // "calling"
  const tQuoteStart = wStart(99, 27.3002);    // "too"
  const tQuoteEnd = wEnd(102, 28.3683);       // "remove"
  const tBossIgnite = wStart(104, 29.0855);   // "BOSS"
  const tStomp = wStart(108, 30.3923);        // "wake"

  // 3-Point Cel Lighting (warm key + cool fill + rim)
  const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.55);
  keyLight.position.set(10, 18, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 52;
  keyLight.shadow.camera.left = -13;
  keyLight.shadow.camera.right = 13;
  keyLight.shadow.camera.top = 13;
  keyLight.shadow.camera.bottom = -11;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xbde0ff, 0x4a6fa5, 0.92);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf5c428, 0.55);
  rimLight.position.set(-8, 10, -14);
  scene.add(rimLight);

  const eyeRedLight = new THREE.PointLight(0xff1a1a, 0, 14);
  eyeRedLight.position.set(0, 6.2, -1.8);
  scene.add(eyeRedLight);

  // Warm rim accent for Markus in s09
  const goldRimPoint = new THREE.PointLight(0xf5c428, 0, 12);
  goldRimPoint.position.set(-1.5, 4.2, -3.5);
  scene.add(goldRimPoint);

  // ===== 1. OVERWORLD VILLAGE WORLD (s01, s02, s03, s07, s08, s10) =====
  const villageWorld = new THREE.Group();
  scene.add(villageWorld);

  const grassFloor = buildInstancedGrid(
    28,
    34,
    -20,
    -24,
    -0.5,
    [0x4c9a2a, 0x56a832, 0x448f24, 0x5cb834],
    404,
    1.5
  );
  villageWorld.add(grassFloor);

  const dirtPath = buildInstancedGrid(
    4,
    24,
    -2.25,
    -14,
    -0.46,
    [0x8c6239, 0x9b6b43, 0x7d5530],
    405,
    1.5
  );
  villageWorld.add(dirtPath);

  const houseL = buildVillageHouse(1.05);
  houseL.position.set(-6.4, 0, -9.8);
  houseL.rotation.y = 0.28;
  const houseR = buildVillageHouse(1.0);
  houseR.position.set(6.8, 0, -10.8);
  houseR.rotation.y = -0.32;
  const houseFar = buildVillageHouse(0.88);
  houseFar.position.set(-9.5, 0, -15.5);
  houseFar.rotation.y = 0.14;
  villageWorld.add(houseL, houseR, houseFar);

  for (const [tx, tz, sc] of [
    [-5.2, -5.8, 1.0],
    [5.8, -6.2, 1.1],
    [-8.6, -12.0, 1.25],
    [9.2, -13.5, 1.15],
    [4.6, -15.0, 0.95],
  ]) {
    const tr = buildVoxelTree(sc);
    tr.position.set(tx, 0, tz);
    villageWorld.add(tr);
  }

  const sunGroup = buildVoxelSun();
  sunGroup.position.set(4.8, 11.4, -22.0);
  villageWorld.add(sunGroup);

  const clouds = [];
  for (const [cx, cy, cz, sc] of [
    [-6.2, 10.6, -19.0, 0.95],
    [1.8, 12.2, -23.0, 0.85],
    [7.4, 9.8, -21.0, 0.78],
  ]) {
    const cl = buildVoxelCloud(sc);
    cl.position.set(cx, cy, cz);
    villageWorld.add(cl);
    clouds.push({ group: cl, baseX: cx });
  }

  const sunsetGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(58, 18),
    new THREE.MeshBasicMaterial({
      color: 0xff6b35,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  sunsetGlow.position.set(0, 6.5, -24.5);
  sunsetGlow.visible = false;
  villageWorld.add(sunsetGlow);

  const dustRng = mulberry32(777);
  const dustMotes = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xfff3a1, transparent: true, opacity: 0.65 })
    );
    const side = i % 2 === 0 ? -1 : 1;
    const data = {
      mesh: m,
      x: side * (2.6 + dustRng() * 3.2),
      y: 1.2 + dustRng() * 7.8,
      z: -6.5 + dustRng() * 5.0,
      speed: 0.4 + dustRng() * 0.6,
      phase: dustRng() * Math.PI * 2,
    };
    villageWorld.add(m);
    dustMotes.push(data);
  }

  // ===== SHARED VILLAGE ACTORS (6:1 height ratio: Giant = 7.49, Steve = 1.25) =====
  const GIANT_SCALE = 2.6;
  const STEVE_SCALE = 0.433;

  const giant = createCharacterRig("giant_zombie", "blank_stare");
  giant.root.scale.setScalar(GIANT_SCALE);
  villageWorld.add(giant.root);

  const eyeGlowTex = makeGlowTexture("rgba(255,60,60,1)", "rgba(255,0,0,0.45)");
  const redFlareL = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: eyeGlowTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  const redFlareR = redFlareL.clone();
  redFlareL.position.set(-0.20, 0.54, 0.62);
  redFlareR.position.set(0.20, 0.54, 0.62);
  redFlareL.visible = false;
  redFlareR.visible = false;
  giant.headPivot.add(redFlareL, redFlareR);

  const steve = createCharacterRig("steve", "confused_blink");
  steve.root.scale.setScalar(STEVE_SCALE);
  villageWorld.add(steve.root);

  const pokeStick = buildStickProp();
  pokeStick.rotation.x = Math.PI / 2;
  steve.rightHandSocket.add(pokeStick);

  // s02 Cage & Icon-only Stamp
  const bannedCage = buildIconBannedCage();
  bannedCage.root.position.set(0, 0, -3.8);
  bannedCage.root.visible = false;
  villageWorld.add(bannedCage.root);

  // s03 50-Heart Tower & Steve Double-Tap Like Cue
  const heartTower = new THREE.Group();
  heartTower.position.set(1.95, 0.38, -3.35);
  heartTower.visible = false;
  const heartItems = [];
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 5; col++) {
      const h = buildVoxelHeart(row % 2 === 0 ? 0xe10600 : 0xff2e2e, 0.52);
      const bx = (col - 2) * 0.44;
      const by = row * 0.62;
      h.position.set(bx, by, 0);
      heartTower.add(h);
      heartItems.push({ group: h, row, col, baseX: bx, baseY: by });
    }
  }
  villageWorld.add(heartTower);

  const likeHeart1 = buildVoxelHeart(0xff2e54, 0.92);
  const likeHeart2 = buildVoxelHeart(0xff6b8b, 0.72);
  likeHeart1.visible = false;
  likeHeart2.visible = false;
  villageWorld.add(likeHeart1, likeHeart2);

  // s07 Brain Removal Props
  const brainProps = buildBrainAndClaw();
  brainProps.brain.visible = false;
  brainProps.claw.visible = false;
  brainProps.trashGroup.visible = false;
  brainProps.trashGroup.position.set(2.35, 5.1, -3.4);
  villageWorld.add(brainProps.brain, brainProps.claw, brainProps.trashGroup);

  // s08 Lightning Bolt & Perched Bird
  const lightningBolt = buildLightningBolt();
  lightningBolt.position.set(0, 0, -3.6);
  lightningBolt.visible = false;
  villageWorld.add(lightningBolt);

  const voxelBird = buildVoxelBird();
  voxelBird.bird.visible = false;
  villageWorld.add(voxelBird.bird);

  // s10 Climax Shockwave & Debris
  const stompWave = buildShockwaveRing();
  stompWave.mesh.position.set(0.4, 0.08, -3.4);
  stompWave.mesh.visible = false;
  villageWorld.add(stompWave.mesh);

  const stompDebris = [];
  const debRng = mulberry32(1010);
  for (let i = 0; i < 12; i++) {
    const db = createInkedBox([0.34, 0.34, 0.34], i % 2 === 0 ? 0x8c6239 : 0x4c9a2a, 1.07);
    const ang = (i / 12) * Math.PI * 2 + (debRng() - 0.5) * 0.2;
    const spd = 2.6 + debRng() * 2.2;
    db.group.visible = false;
    villageWorld.add(db.group);
    stompDebris.push({
      group: db.group,
      vx: Math.cos(ang) * spd,
      vy: 2.8 + debRng() * 2.4,
      vz: Math.sin(ang) * spd,
    });
  }

  // ===== 2. DEV STUDIO STAGE (s04, s09) =====
  const studio = buildDevStudio();
  studio.group.visible = false;
  scene.add(studio.group);

  const markus = createCharacterRig("markus", "focused_squint");
  markus.root.position.set(0, 0.02, -1.55);
  studio.group.add(markus.root);

  const glintSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,255,255,0.95)", "rgba(103,232,249,0.55)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  glintSprite.position.set(0.28, 0.58, 0.65);
  glintSprite.scale.set(0.95, 0.95, 1);
  glintSprite.visible = false;
  markus.headPivot.add(glintSprite);

  // ===== 3. SPLIT-LIGHT PARADOX STAGE (s05) =====
  const splitStage = buildSplitLightStage();
  splitStage.group.visible = false;
  scene.add(splitStage.group);

  // ===== 4. DUNGEON MONSTER SPAWNER STAGE (s06) =====
  const dungeon = buildDungeonSpawnerStage();
  dungeon.group.visible = false;
  scene.add(dungeon.group);

  function resetSharedRigTransforms() {
    camera.up.set(0, 1, 0);
    villageWorld.visible = false;
    studio.group.visible = false;
    splitStage.group.visible = false;
    dungeon.group.visible = false;
    eyeRedLight.intensity = 0;
    goldRimPoint.intensity = 0;

    giant.root.visible = true;
    giant.root.position.set(0, 0, -3.8);
    giant.root.rotation.set(0, 0, 0);
    giant.root.scale.setScalar(GIANT_SCALE);
    giant.torsoPivot.rotation.set(0, 0, 0);
    giant.headPivot.rotation.set(0, 0, 0);
    giant.leftArmPivot.rotation.set(0, 0, 0);
    giant.rightArmPivot.rotation.set(0, 0, 0);
    giant.leftLegPivot.rotation.set(0, 0, 0);
    giant.rightLegPivot.rotation.set(0, 0, 0);
    giant.setExpression("blank_stare", { redEyes: 0, lidOpen: 0 });
    redFlareL.visible = false;
    redFlareR.visible = false;

    steve.root.visible = true;
    steve.root.position.set(-1.7, 0, -2.5);
    steve.root.rotation.set(0, 0, 0);
    steve.root.scale.setScalar(STEVE_SCALE);
    steve.torsoPivot.rotation.set(0, 0, 0);
    steve.headPivot.rotation.set(0, 0, 0);
    steve.leftArmPivot.rotation.set(0, 0, 0);
    steve.rightArmPivot.rotation.set(0, 0, 0);
    steve.leftLegPivot.rotation.set(0, 0, 0);
    steve.rightLegPivot.rotation.set(0, 0, 0);
    steve.setExpression("deadpan", {});
    pokeStick.visible = false;

    markus.root.visible = true;
    markus.root.position.set(-0.2, 0.02, -1.55);
    markus.root.rotation.set(0, 0, 0);
    markus.torsoPivot.rotation.set(0, 0, 0);
    markus.headPivot.rotation.set(0, 0, 0);
    markus.leftArmPivot.rotation.set(0, 0, 0);
    markus.rightArmPivot.rotation.set(0, 0, 0);
    markus.leftLegPivot.rotation.set(0, 0, 0);
    markus.rightLegPivot.rotation.set(0, 0, 0);
    markus.setExpression("focused_squint", { mouthOpen: 0, sunglasses: false });
    glintSprite.visible = false;

    bannedCage.root.visible = false;
    bannedCage.stamp.visible = false;
    heartTower.visible = false;
    likeHeart1.visible = false;
    likeHeart2.visible = false;
    brainProps.brain.visible = false;
    brainProps.claw.visible = false;
    brainProps.trashGroup.visible = false;
    lightningBolt.visible = false;
    voxelBird.bird.visible = false;
    stompWave.mesh.visible = false;
    for (const d of stompDebris) d.group.visible = false;
    sunsetGlow.visible = false;
    sunGroup.visible = true;
  }

  function applyShake(basePos, shakeT, amp = 0.34) {
    if (shakeT <= 0 || shakeT >= 0.35) return;
    const decay = 1 - shakeT / 0.35;
    basePos.x += Math.sin(shakeT * 92) * amp * decay;
    basePos.y += Math.cos(shakeT * 108) * amp * 0.72 * decay;
  }

  function updateVillageSky(t, isSunset) {
    for (const cl of clouds) {
      cl.group.position.x = cl.baseX + Math.sin(t * 0.14 + cl.baseX) * 0.5;
    }
    for (const dm of dustMotes) {
      dm.mesh.position.set(
        dm.x + Math.sin(t * dm.speed + dm.phase) * 0.35,
        dm.y + Math.sin(t * 0.8 + dm.phase) * 0.25,
        dm.z
      );
      dm.mesh.rotation.y = t * 0.9 + dm.phase;
      dm.mesh.visible = !isSunset;
    }
    if (isSunset) {
      scene.background.setHex(0x2b1848);
      keyLight.color.setHex(0xffb26b);
      keyLight.intensity = 1.4;
      fillLight.color.setHex(0x7c3aed);
      fillLight.groundColor.setHex(0x1f1135);
      fillLight.intensity = 0.82;
      rimLight.color.setHex(0xff6b35);
      rimLight.intensity = 1.25;
      sunsetGlow.visible = true;
      sunGroup.visible = false;
    } else {
      scene.background.setHex(0x64b5f6);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 1.55;
      fillLight.color.setHex(0xbde0ff);
      fillLight.groundColor.setHex(0x4a6fa5);
      fillLight.intensity = 0.92;
      rimLight.color.setHex(0xf5c428);
      rimLight.intensity = 0.55;
      sunsetGlow.visible = false;
      sunGroup.visible = true;
    }
  }

  function renderFrame(rawT) {
    const t = clamp(rawT, 0, Number(timing.totalDuration || 30.912));
    resetSharedRigTransforms();

    const camPos = new THREE.Vector3(0, 3.5, 14.8);
    const lookTarget = new THREE.Vector3(0, 3.05, -3.8);

    // ===== SHOT 1: Frame 0 Stranger Picture Hook =====
    if (t < s01.end) {
      villageWorld.visible = true;
      updateVillageSky(t, false);
      const u = clamp(t / Math.max(0.01, s01.end), 0, 1);

      giant.root.position.set(0, 0, -3.8);
      giant.leftArmPivot.rotation.x = -0.06;
      giant.rightArmPivot.rotation.x = -0.06;

      steve.root.position.set(-1.68, 0, -2.55);
      steve.root.rotation.y = 2.46;
      steve.headPivot.rotation.x = -0.68;
      steve.setExpression("confused_blink", { blink: Math.sin(t * 2.8) > 0.94 ? 1 : 0 });
      pokeStick.visible = true;
      const pokeCycle = Math.sin(t * 8.5);
      steve.rightArmPivot.rotation.set(-1.22 + pokeCycle * 0.24, 0, 0.14);
      steve.leftArmPivot.rotation.set(0.1, 0, -0.35);

      const whipU = easeOutCubic(clamp((t - tWhipHook) / 0.35, 0, 1));
      const driftU = easeInOutCubic(u);
      camPos.set(
        lerp(1.0, 0.2, whipU) - driftU * 0.35,
        lerp(2.2, 3.35, whipU) + driftU * 0.35,
        lerp(7.9, 15.6, whipU) - driftU * 0.65
      );
      lookTarget.set(
        lerp(-0.18, 0.0, whipU),
        lerp(2.7, 3.25, whipU) + driftU * 0.15,
        -3.8
      );
    }
    // ===== SHOT 2: Floating Red Cage + Icon-Only X/Padlock Stamp =====
    else if (t < s02.end) {
      villageWorld.visible = true;
      updateVillageSky(t, false);
      const u = clamp((t - s02.start) / Math.max(0.01, s02.end - s02.start), 0, 1);
      steve.root.visible = false;

      bannedCage.root.visible = true;
      bannedCage.root.position.set(0, 0, -3.8);
      bannedCage.barMat.opacity = 0.72 + Math.sin(t * 10) * 0.1;
      const dropU = easeOutBack(clamp((t - s02.start) / 0.32, 0, 1));
      bannedCage.root.position.y = lerp(6.5, 0, clamp(dropU, 0, 1.05));

      const slamElapsed = t - tBannedSlam;
      if (slamElapsed >= 0) {
        bannedCage.stamp.visible = true;
        const slamU = easeOutBack(clamp(slamElapsed / 0.22, 0, 1));
        bannedCage.stamp.scale.setScalar(lerp(2.6, 1.0, clamp(slamU, 0, 1.1)));
        bannedCage.stamp.position.z = lerp(4.8, 1.95, clamp(slamU, 0, 1.0));
      }

      const crashU = slamElapsed >= 0 ? easeOutCubic(clamp(slamElapsed / 0.33, 0, 1)) : 0;
      camPos.set(lerp(-0.4, 0.3, u), lerp(3.8, 4.15, u), lerp(15.6, 14.4, u) - crashU * 1.4);
      lookTarget.set(0, 3.6, -3.8);
      applyShake(camPos, slamElapsed, 0.38);
    }
    // ===== SHOT 3: 50 Voxel Hearts Stack + Double-Tap Like Cue =====
    else if (t < s03.end) {
      villageWorld.visible = true;
      updateVillageSky(t, false);
      const u = clamp((t - s03.start) / Math.max(0.01, s03.end - s03.start), 0, 1);

      giant.root.position.set(-1.15, 0, -3.8);
      steve.root.position.set(-2.58, 0, -2.1);
      steve.root.rotation.y = 0.28;

      heartTower.position.set(2.05, 0.38, -3.35);
      heartTower.visible = true;
      const fillProg = clamp((t - tHeartsStart) / Math.max(0.15, tHeartsFull - tHeartsStart), 0, 1);
      for (const item of heartItems) {
        const rowThresh = item.row / 10;
        const localP = clamp((fillProg - rowThresh * 0.85) / 0.22, 0, 1);
        const pop = easeOutBack(localP);
        item.group.visible = localP > 0.01;
        item.group.position.set(
          item.baseX,
          item.baseY - (1 - clamp(pop, 0, 1)) * 1.8 + Math.sin(t * 4.5 + item.row + item.col) * 0.06,
          0
        );
        item.group.scale.setScalar(0.52 * (0.25 + 0.75 * clamp(pop, 0, 1.15)));
      }

      const dtElapsed = t - tDoubleTap;
      if (dtElapsed >= 0) {
        const p1 = easeOutBack(clamp(dtElapsed / 0.24, 0, 1));
        const p2 = easeOutBack(clamp((dtElapsed - 0.14) / 0.24, 0, 1));
        const beat = 1 + Math.sin(dtElapsed * 14) * 0.1;
        likeHeart1.visible = true;
        likeHeart1.position.set(-2.68, 2.05 + clamp(p1, 0, 1) * 0.35, -1.65);
        likeHeart1.scale.setScalar(0.88 * p1 * beat);
        if (dtElapsed >= 0.14) {
          likeHeart2.visible = true;
          likeHeart2.position.set(-2.15, 2.85 + clamp(p2, 0, 1) * 0.35, -1.5);
          likeHeart2.scale.setScalar(0.68 * p2 * beat);
        }
        steve.root.position.y = Math.max(0, Math.sin(clamp(dtElapsed / 0.36, 0, 1) * Math.PI)) * 0.55;
        steve.leftArmPivot.rotation.z = -1.15 * clamp(p1, 0, 1);
      }

      const panU = easeInOutCubic(u);
      camPos.set(lerp(0.15, -0.35, panU), lerp(2.9, 3.85, panU), lerp(16.2, 15.2, panU));
      lookTarget.set(lerp(0.15, 0.0, panU), lerp(3.0, 3.45, panU), -3.5);
    }
    // ===== SHOT 4: Cozy Dev Studio — Markus Watches Swipe & Smashes Keyboard =====
    else if (t < s04.end) {
      studio.group.visible = true;
      scene.background.setHex(0x1e293b);
      keyLight.color.setHex(0xffdfa0);
      keyLight.intensity = 1.45;
      fillLight.color.setHex(0x94a3b8);
      fillLight.groundColor.setHex(0x3b2f2f);
      fillLight.intensity = 0.85;
      rimLight.color.setHex(0x38bdf8);
      rimLight.intensity = 0.55;

      const u = clamp((t - s04.start) / Math.max(0.01, s04.end - s04.start), 0, 1);
      const sweat = t >= tOverpowered;
      markus.root.position.set(-0.25, 0.02, -1.55);
      markus.root.rotation.y = sweat ? 0.08 : 0.42;
      markus.setExpression(sweat ? "shocked_sweat" : "focused_squint", {
        sweatPhase: sweat ? ((t - tOverpowered) * 1.8) % 1 : 0,
        mouthOpen: 0,
        sunglasses: false,
      });

      // Monitor animation (zero text): mini Giant arm swipes mini Steve into orbit
      const swipeU = clamp((t - (tOverpowered - 0.3)) / 0.55, 0, 1);
      studio.miniGiantArm.rotation.z = lerp(-0.2, 0.95, easeOutCubic(swipeU));
      studio.miniSteve.position.set(
        lerp(0.26, 0.62, swipeU),
        lerp(-0.18, 0.55, easeOutCubic(swipeU)),
        0.135
      );
      studio.miniSteve.rotation.z = swipeU * 6.0;
      studio.alertBar.visible = Math.floor(t * 6) % 2 === 0 || swipeU > 0.2;

      // Outward arm-cheek clearance before keyboard smash on w49 "coded"
      const smashElapsed = t - tCoded;
      if (smashElapsed >= 0) {
        const pound = Math.sin(smashElapsed * 19.0);
        markus.leftArmPivot.rotation.set(-0.95 - pound * 0.42, 0, -0.58);
        markus.rightArmPivot.rotation.set(-0.95 + pound * 0.42, 0, 0.58);
        markus.torsoPivot.rotation.x = 0.14 + Math.abs(pound) * 0.08;
        studio.keycaps.forEach((k, idx) => {
          const hop = Math.max(0, Math.sin(smashElapsed * 16 + idx * 1.2)) * 0.45;
          k.group.position.set(k.baseX + (idx % 2 ? 0.04 : -0.04) * hop, k.baseY + hop, k.baseZ);
        });
      } else {
        markus.leftArmPivot.rotation.set(-0.55, 0, -0.35);
        markus.rightArmPivot.rotation.set(-0.55, 0, 0.35);
        studio.keycaps.forEach((k) => k.group.position.set(k.baseX, k.baseY, k.baseZ));
      }

      // Whip-pan from monitor + desk wide shot to Markus wide-eyed reaction (keep monitor in view)
      const wpU = easeOutCubic(clamp((t - tOverpowered) / 0.33, 0, 1));
      camPos.set(
        lerp(1.45, 0.2, wpU),
        lerp(2.75, 2.6, wpU),
        lerp(9.9, 8.2, wpU) - u * 0.35
      );
      lookTarget.set(lerp(0.42, 0.15, wpU), lerp(1.98, 2.15, wpU), -1.1);
    }
    // ===== SHOT 5: Split-Light Paradox (Torch >11 vs Moon <8) =====
    else if (t < s05.end) {
      splitStage.group.visible = true;
      scene.background.setHex(0x111827);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 1.3;
      fillLight.color.setHex(0xf5c428);
      fillLight.groundColor.setHex(0x1e3a8a);
      fillLight.intensity = 0.85;
      rimLight.color.setHex(0x64b5f6);
      rimLight.intensity = 0.8;

      const u = clamp((t - s05.start) / Math.max(0.01, s05.end - s05.start), 0, 1);
      const tProg = easeOutBack(clamp((t - (tEleven - 0.35)) / 0.55, 0, 1));
      const mProg = easeOutBack(clamp((t - (tEight - 0.35)) / 0.55, 0, 1));
      const clashElapsed = t - tSameTime;
      const smash = clashElapsed >= 0 ? easeOutCubic(clamp(clashElapsed / 0.14, 0, 1)) : 0;

      splitStage.torch.position.set(lerp(-1.95, -1.25, tProg) + smash * 0.72, 0.2, -1.6);
      splitStage.torch.rotation.z = -0.14 * tProg - smash * 0.22;
      splitStage.flameOuter.group.scale.setScalar(0.92 + Math.sin(t * 22) * 0.14);

      splitStage.moon.position.set(lerp(1.95, 1.25, mProg) - smash * 0.72, 1.95, -1.6);
      splitStage.moon.rotation.z = 0.12 * mProg + smash * 0.22;

      splitStage.qMark.position.y = 4.25 + Math.sin(t * 5) * 0.14;
      splitStage.qMark.rotation.y = Math.sin(t * 2.5) * 0.28;
      splitStage.qMark.scale.setScalar(1.0 + smash * 0.24);

      for (const sp of splitStage.sparks) {
        if (clashElapsed >= 0) {
          sp.group.visible = true;
          sp.group.position.set(
            sp.vx * clashElapsed,
            2.1 + sp.vy * clashElapsed - 3.0 * clashElapsed * clashElapsed,
            -1.4 + sp.vz * clashElapsed
          );
          sp.group.rotation.set(clashElapsed * 12, clashElapsed * 9, 0);
        } else {
          sp.group.visible = false;
        }
      }

      const zU = clashElapsed >= 0 ? easeOutCubic(clamp(clashElapsed / 0.33, 0, 1)) : 0;
      camPos.set(lerp(-0.15, 0.15, u), 2.75, lerp(15.2, 13.8, u) - zU * 1.1);
      lookTarget.set(0, 2.55, -1.6);
      applyShake(camPos, clashElapsed, 0.36);
    }
    // ===== SHOT 6: Tight Macro Dungeon Monster Spawner Fail =====
    else if (t < s06.end) {
      dungeon.group.visible = true;
      scene.background.setHex(0x161f2e);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 1.25;
      fillLight.color.setHex(0x38bdf8);
      fillLight.groundColor.setHex(0x1e293b);
      fillLight.intensity = 0.88;
      rimLight.color.setHex(0x4ade80);
      rimLight.intensity = 0.7;

      const u = clamp((t - s06.start) / Math.max(0.01, s06.end - s06.start), 0, 1);
      const failElapsed = t - tSpawnFail;

      if (failElapsed < 0) {
        const rattle = Math.sin(t * 48) * 0.08;
        dungeon.cage.position.set(rattle, 2.18 + Math.abs(rattle) * 0.8, -1.6);
        dungeon.cage.rotation.set(rattle * 0.4, 0, rattle * 1.0);
        dungeon.mini.rotation.y = t * 14.0;
        dungeon.smokePuffs.forEach((p) => (p.group.visible = false));
      } else {
        // Lift cage cleanly above plinth when tilting so corner never clips through cobblestone
        const droop = easeOutCubic(clamp(failElapsed / 0.3, 0, 1));
        dungeon.cage.position.set(0, 2.18 + droop * 0.24, -1.6);
        dungeon.cage.rotation.set(0.06 * droop, 0, -0.2 * droop);
        dungeon.mini.rotation.y = tSpawnFail * 14.0 + droop * 1.2;
        dungeon.smokePuffs.forEach((p) => {
          p.group.visible = true;
          p.group.position.set(
            p.vx * failElapsed,
            3.35 + p.vy * failElapsed,
            -1.4 + p.vz * failElapsed
          );
          const sc = 0.58 + failElapsed * 1.15;
          p.group.scale.setScalar(sc);
        });
      }

      camPos.set(lerp(-0.2, 0.2, u), lerp(3.0, 2.85, u), lerp(9.6, 8.4, u));
      lookTarget.set(0, 2.45, -1.6);
    }
    // ===== SHOT 7: Brain Erased Reveal (BGM HARD MUTE!) =====
    else if (t < s07.end) {
      villageWorld.visible = true;
      updateVillageSky(t, false);
      steve.root.visible = false;

      const lidProg = easeOutBack(clamp((t - tLidOpen) / 0.36, 0, 1));
      giant.root.position.set(-0.55, 0, -3.8);
      giant.setExpression("blank_stare", { lidOpen: clamp(lidProg, 0, 1) });

      brainProps.trashGroup.visible = true;
      brainProps.trashGroup.position.set(2.15, 5.1, -3.4);

      const grabProg = easeInOutCubic(clamp((t - tErased) / 0.55, 0, 1));
      const dropElapsed = t - tBrainDrop;

      if (t >= tLidOpen - 0.15) {
        brainProps.claw.visible = true;
        brainProps.brain.visible = true;

        const clawX = lerp(-0.55, 2.15, grabProg);
        const dropDip = t < tErased ? lerp(11.4, 8.1, easeOutCubic(clamp((t - tLidOpen) / 0.35, 0, 1))) : lerp(8.1, 9.2, Math.sin(grabProg * Math.PI));
        brainProps.claw.position.set(clawX, dropDip, -3.6);

        const pincerOpen = dropElapsed >= 0 ? 0.55 : 0.08;
        brainProps.prongL.group.rotation.z = -0.25 - pincerOpen;
        brainProps.prongR.group.rotation.z = 0.25 + pincerOpen;

        if (dropElapsed >= 0) {
          const fallY = Math.max(6.2, 8.95 - dropElapsed * 9.5);
          brainProps.brain.position.set(2.15, fallY, -3.4);
          brainProps.brain.rotation.z = dropElapsed * 5.0;
        } else {
          brainProps.brain.position.set(clawX, dropDip - 0.45, -3.6);
          brainProps.brain.rotation.y = t * 2.5;
        }
      }

      const u = clamp((t - s07.start) / Math.max(0.01, s07.end - s07.start), 0, 1);
      camPos.set(lerp(0.85, 0.4, u), lerp(10.8, 9.8, u), lerp(12.8, 11.6, u));
      lookTarget.set(0.65, 6.25, -3.6);
    }
    // ===== SHOT 8: Lightning Summon + Frozen South Statue + Bird =====
    else if (t < s08.end) {
      villageWorld.visible = true;
      updateVillageSky(t, false);
      const u = clamp((t - s08.start) / Math.max(0.01, s08.end - s08.start), 0, 1);

      // Giant summoned by lightning and completely frozen facing south (+Z)
      const sumElapsed = t - tSummon;
      lightningBolt.visible = sumElapsed >= 0 && sumElapsed < 0.36;
      giant.root.visible = sumElapsed >= 0.05;
      giant.root.position.set(0, 0, -3.8);
      giant.root.rotation.y = 0;

      // Giant top-of-lid exact world Y = (0.85+0.95+0.02+1.08+0.16) * 2.6 = 7.956
      const GIANT_TOP_Y = 7.96;
      steve.root.visible = true;
      if (t < tFreezes) {
        const hop = Math.abs(Math.sin(t * 9.0)) * 0.65;
        steve.root.position.set(-2.0, hop, -2.2);
        steve.root.rotation.y = 0.5;
        steve.leftArmPivot.rotation.z = -1.35 + Math.sin(t * 18) * 0.25;
        steve.rightArmPivot.rotation.z = 1.35 - Math.sin(t * 18) * 0.25;
      } else {
        const tap = Math.sin(t * 14) * 0.35;
        steve.root.position.set(0.45, GIANT_TOP_Y, -3.55); // full body grounded right on top of Giant's lid
        steve.root.rotation.y = 0.15;
        steve.rightArmPivot.rotation.set(-0.9 + tap, 0, 0.2);
        steve.leftArmPivot.rotation.set(0.1, 0, -0.4);
      }
      steve.setExpression("confused_blink", {});

      // Cute voxel bird swoops in and perches visibly beside Steve on Giant's head
      const bElapsed = t - tSouth;
      if (bElapsed >= -0.3) {
        const bProg = easeOutCubic(clamp((bElapsed + 0.3) / 0.45, 0, 1));
        voxelBird.bird.visible = true;
        voxelBird.bird.position.set(
          lerp(4.8, -0.78, bProg),
          lerp(10.6, GIANT_TOP_Y + 0.22, bProg) + (bProg < 1 ? Math.sin(bProg * Math.PI) * 0.65 : 0),
          -3.45
        );
        voxelBird.bird.rotation.y = bProg < 1 ? -1.4 : 0.35;
        const flap = bProg < 1 ? Math.sin(t * 32) * 0.6 : 0.05;
        voxelBird.wingL.group.rotation.z = flap;
        voxelBird.wingR.group.rotation.z = -flap;
      }

      // Wide comedic orbit around frozen Giant with generous top headroom for Steve + bird
      const ang = lerp(-0.36, 0.34, easeInOutCubic(u));
      const dist = 19.8;
      camPos.set(Math.sin(ang) * dist, 4.1 + u * 0.45, -3.8 + Math.cos(ang) * dist);
      lookTarget.set(0, 4.1, -3.8);
    }
    // ===== SHOT 9: Markus Dutch Angle Sunglasses + Quoted Line ONLY Mouth Anim =====
    else if (t < s09.end) {
      studio.group.visible = true;
      scene.background.setHex(0x1f2937);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 1.35;
      fillLight.color.setHex(0x94a3b8);
      fillLight.groundColor.setHex(0x1e293b);
      fillLight.intensity = 0.78;
      rimLight.color.setHex(0xf5c428);
      rimLight.intensity = 1.25;
      goldRimPoint.intensity = 5.5;

      const u = clamp((t - s09.start) / Math.max(0.01, s09.end - s09.start), 0, 1);
      const shadesOn = t >= tCalling;
      // Mouth animates STRICTLY on quoted line "too cool to remove."
      const speakingQuote = t >= tQuoteStart && t <= tQuoteEnd;
      const mouthOpen = speakingQuote ? 0.22 + 0.72 * Math.abs(Math.sin((t - tQuoteStart) * 18.0)) : 0;

      markus.root.position.set(0, 0.02, -1.55);
      markus.torsoPivot.rotation.x = -0.18; // proud lean back in chair
      markus.headPivot.rotation.y = lerp(-0.08, 0.08, u);
      markus.leftArmPivot.rotation.set(-0.25, 0, -0.45);
      markus.rightArmPivot.rotation.set(-0.25, 0, 0.45);
      markus.setExpression("mischievous_smirk", {
        mouthOpen,
        sunglasses: shadesOn,
      });

      const glintElapsed = t - tCalling;
      if (glintElapsed >= 0 && glintElapsed < 0.42) {
        glintSprite.visible = true;
        const gs = Math.sin((glintElapsed / 0.42) * Math.PI) * 1.15;
        glintSprite.scale.set(gs, gs, 1);
      }

      // 15° Dutch angle + generous fedora headroom
      const dutch = 0.24;
      camera.up.set(Math.sin(dutch), Math.cos(dutch), 0);
      camPos.set(lerp(0.35, -0.25, u), 2.52, lerp(6.6, 5.7, u));
      lookTarget.set(0, 2.38, -1.55);
    }
    // ===== SHOT 10: Climax Red-Eye Wake-Up + Massive Stomp + Hard Cut =====
    else {
      villageWorld.visible = true;
      updateVillageSky(t, true);
      const u = clamp((t - s10.start) / Math.max(0.01, s10.end - s10.start), 0, 1);

      const ignite = t >= tBossIgnite;
      const stompElapsed = t - tStomp;

      giant.root.position.set(0, 0, -3.8);
      if (ignite) {
        const pulse = (t - tBossIgnite) * 3.5;
        giant.setExpression("red_eyes_awake", { redEyes: 1, redEyePulse: pulse });
        redFlareL.visible = true;
        redFlareR.visible = true;
        const fScale = 0.85 + Math.sin(pulse * Math.PI * 2) * 0.16;
        redFlareL.scale.set(fScale, fScale * 0.68, 1);
        redFlareR.scale.set(fScale, fScale * 0.68, 1);
        eyeRedLight.intensity = 6.5 + Math.sin(pulse * Math.PI * 2) * 1.8;
        giant.torsoPivot.rotation.x = 0.12;
        giant.leftArmPivot.rotation.set(-0.45, 0, -0.35);
        giant.rightArmPivot.rotation.set(-0.45, 0, 0.35);
      }

      const windup = clamp((t - (tStomp - 0.32)) / 0.28, 0, 1);
      if (stompElapsed < 0 && windup > 0) {
        giant.rightLegPivot.rotation.x = -0.82 * easeOutCubic(windup);
        giant.root.position.y = 0.25 * windup;
      } else if (stompElapsed >= 0) {
        giant.rightLegPivot.rotation.x = 0;
        giant.root.position.y = 0;
        const waveU = clamp(stompElapsed / 0.45, 0, 1);
        stompWave.mesh.visible = true;
        stompWave.mesh.scale.setScalar(1.0 + waveU * 6.8);
        stompWave.mat.opacity = 0.92 * (1 - waveU);

        for (const d of stompDebris) {
          d.group.visible = true;
          d.group.position.set(
            0.4 + d.vx * stompElapsed,
            Math.max(0.18, d.vy * stompElapsed - 6.8 * stompElapsed * stompElapsed),
            -3.2 + d.vz * stompElapsed
          );
          d.group.rotation.set(stompElapsed * 7, stompElapsed * 9, 0);
        }
      }

      steve.root.position.set(-1.75, 0, -2.0);
      steve.setExpression("shocked_sweat", { sweatPhase: (t * 2.5) % 1 });
      if (stompElapsed >= 0) {
        const flyU = stompElapsed;
        steve.root.position.set(
          -1.75 - flyU * 2.8,
          0.3 + flyU * 6.8 - 2.2 * flyU * flyU,
          -2.0 + flyU * 3.8
        );
        steve.root.rotation.set(-flyU * 3.8, flyU * 2.1, flyU * 3.4);
        steve.leftArmPivot.rotation.z = -1.55;
        steve.rightArmPivot.rotation.z = 1.55;
      } else {
        steve.leftArmPivot.rotation.z = -0.9 * (ignite ? 1 : 0.2);
        steve.rightArmPivot.rotation.z = 0.9 * (ignite ? 1 : 0.2);
      }

      const pushU = easeInOutCubic(u);
      camPos.set(lerp(-0.4, 0.2, pushU), lerp(2.2, 2.55, pushU), lerp(14.8, 12.6, pushU));
      lookTarget.set(0, lerp(3.45, 3.85, pushU), -3.8);
      applyShake(camPos, stompElapsed, 0.52);
    }

    camera.position.copy(camPos);
    camera.lookAt(lookTarget);
    renderer.render(scene, camera);
  }

  window.addEventListener("hf-seek", (e) => {
    const t = e && e.detail ? Number(e.detail.time) : 0;
    renderFrame(t);
  });

  renderFrame(0);
}
