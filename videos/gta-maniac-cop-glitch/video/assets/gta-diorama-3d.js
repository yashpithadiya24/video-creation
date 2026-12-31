// Full 11-Shot Dual-FPS Three.js Neon Detective Diorama Engine (Visual Enrichment Pass)
// for `gta-maniac-cop-glitch` (isolated style/style-neon-diorama.md + style/visual-keywords.md).
// Dual-Frame-Rate Signature: tSmooth (30fps camera/strings) + tStepped (12fps subjects).
// Strict hf-seek determinism: zero requestAnimationFrame, THREE.Clock, Date.now, Math.random.

import * as THREE from "three";
import {
  createVinylCopCar,
  createVinylSportsCar,
  createVinylDevRig,
  createBlueprintTable,
  createThumbtackPin,
  createConspiracyString,
  makeGlowSprite,
  createInkedBox,
} from "./rigs/DioramaRigFactory.js";
import {
  createProceduralHDRI,
  createVolumetricCone,
  createDecalPlane,
  createDeterministicParticles,
  createParallaxForegroundFrame,
  getSurfaceTextures,
} from "./rigs/VisualEnrichment.js";
import {
  buildBrickWallExplosion,
  buildGoldCrownStar,
  buildOvalRacetrack,
  buildNeonHeart,
  buildWantedStar,
  buildNeonCityCluster,
  buildCoinStacks,
  buildLaunchRamp,
  buildNeonPalmTree,
  buildStampHammer,
  buildCircuitWireSnap,
  buildChaseRoad,
  buildWaypointAndSkids,
  buildTableFlipTile,
} from "./diorama-props.js";

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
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

// Deterministic Hit Stop freeze window [impactT, impactT + hold] before releasing motion + shake
function hitStopTime(t, impactT, hold = 0.08) {
  if (t < impactT) return t;
  if (t < impactT + hold) return impactT;
  return t - hold;
}

export function initGtaDioramaEngine({ canvas, timing, words }) {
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
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1117);
  scene.fog = new THREE.FogExp2(0x0d1117, 0.011);
  scene.environment = createProceduralHDRI(renderer);

  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 140);

  const sceneMap = {};
  for (const s of timing.scenes || []) sceneMap[s.id] = s;
  const wStart = (idx, fb) => (words[idx] ? Number(words[idx].start) : fb);
  const wEnd = (idx, fb) => (words[idx] ? Number(words[idx].end) : fb);

  const s01 = sceneMap.s01 || { start: 0.0, end: 3.6179 };
  const s02 = sceneMap.s02 || { start: 3.6179, end: 8.0383 };
  const s03 = sceneMap.s03 || { start: 8.0383, end: 13.1518 };
  const s04 = sceneMap.s04 || { start: 13.1518, end: 15.1405 };
  const s05 = sceneMap.s05 || { start: 15.1405, end: 16.7086 };
  const s06 = sceneMap.s06 || { start: 16.7086, end: 20.8839 };
  const s07 = sceneMap.s07 || { start: 20.8839, end: 23.9526 };
  const s08 = sceneMap.s08 || { start: 23.9526, end: 27.6183 };
  const s09 = sceneMap.s09 || { start: 27.6183, end: 29.4466 };
  const s10 = sceneMap.s10 || { start: 29.4466, end: 31.199 };
  const s11 = sceneMap.s11 || { start: 31.199, end: 33.072 };

  const tWhipHook = 0.65;
  const HIT_STOP = 0.08;
  const tPinCrown = wStart(24, 7.1065);
  const tDoubleTap = wStart(39, 11.7769);
  const tSlam1 = wStart(45, 13.2086);
  const tSlam2 = wStart(48, 14.0609);
  const tSlam3 = wStart(51, 14.7768);
  const tSnap = wStart(56, 16.2654);
  const tAICops = wStart(62, 18.3725);
  const tDevs = wStart(88, 25.265);
  const tQuoteStart = wStart(90, 25.9);     // "Hey"
  const tQuoteEnd = wEnd(95, 27.554);       // "cool"
  const tEmpire = wStart(103, 29.6082);

  // 3-Point Chiaroscuro Lighting + Colored GI Bounce Light (calibrated for PBR + ACESFilmic)
  const keyLight = new THREE.SpotLight(0xfff1d0, 4.1, 62, Math.PI * 0.44, 0.38, 0.25);
  keyLight.position.set(1.5, 13.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.camera.near = 2.0;
  keyLight.shadow.camera.far = 36.0;
  keyLight.shadow.radius = 2.5;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const hemiFill = new THREE.HemisphereLight(0xfff1d0, 0x1e3a5f, 1.12);
  scene.add(hemiFill);

  const rimLight = new THREE.DirectionalLight(0x00e5ff, 1.35);
  rimLight.position.set(-7, 8, -9);
  scene.add(rimLight);

  const snapPoint = new THREE.PointLight(0xff2e5b, 7.2, 26, 0.52);
  snapPoint.position.set(0, 4.2, 1.5);
  scene.add(snapPoint);

  // Subtle colored Global Illumination / Bounce Light reflecting off bright props
  const bounceLight = new THREE.PointLight(0xff2e93, 2.2, 20, 0.55);
  bounceLight.position.set(1.5, 1.4, 2.2);
  scene.add(bounceLight);

  // Lightweight additive Volumetric Fog / God Ray Cones
  const godRaySpot = createVolumetricCone(0.85, 4.8, 12.2, 0xfff1d0, 0.085);
  scene.add(godRaySpot);

  // Parallax Foreground Framing (outer corners only, outside safe zones)
  const parallaxFrame = createParallaxForegroundFrame();
  scene.add(parallaxFrame.group);

  // ===== PERSISTENT OBSIDIAN BLUEPRINT TABLE (Noise + Normal + Roughness Map) =====
  const tableMesh = createBlueprintTable();
  scene.add(tableMesh);

  // Global floating tungsten dust motes (deterministic THREE.Points)
  const dustParticles = createDeterministicParticles({
    count: 85,
    seed: 901,
    mode: "dust",
    colorA: 0xfff1d0,
    colorB: 0x00e5ff,
    spread: 11.0,
    height: 6.5,
    size: 0.14,
    opacity: 0.55,
  });
  scene.add(dustParticles.points);

  // Boot-scuff decal for s08 dev standing directly on blueprint table
  const devBoots = createDecalPlane("boot", 1.55, 1.35, 808, 0.56);
  devBoots.position.set(0, 0.015, 0.05);
  devBoots.visible = false;
  scene.add(devBoots);

  // ===== ISLAND A: CRASH BLOCK + BRICK WALL (s01, s02) =====
  const crashIsland = new THREE.Group();
  scene.add(crashIsland);
  const asphaltTex = getSurfaceTextures("asphalt", 0x1e293b, 101, 2, 2);
  const asphalt = createInkedBox([7.8, 0.16, 7.8], 0xffffff, 1.01, {
    roughness: 0.86,
    metalness: 0.05,
    bevel: 0.02,
    map: asphaltTex.map,
    normalMap: asphaltTex.normalMap,
  });
  asphalt.group.position.y = 0.08;
  crashIsland.add(asphalt.group);

  const crashSkids = createDecalPlane("skid", 1.5, 3.8, 111, 0.65);
  crashSkids.position.set(-0.22, 0.175, -1.2);
  crashSkids.rotation.y = 0.12;
  const crashScorch = createDecalPlane("scorch", 3.6, 2.8, 113, 0.72);
  crashScorch.position.set(0.05, 0.176, 0.25);
  crashIsland.add(crashSkids, crashScorch);

  const brickWall = buildBrickWallExplosion();
  brickWall.group.position.set(0, 0.16, 0.2);
  crashIsland.add(brickWall.group);

  const copCar = createVinylCopCar();
  const sportsCar = createVinylSportsCar();
  crashIsland.add(copCar.root, sportsCar.root);

  const crashHalo = makeGlowSprite("rgba(255,46,91,0.58)", "rgba(0,229,255,0.28)", 6.0);
  crashHalo.position.set(0, 1.8, -0.5);
  crashIsland.add(crashHalo);

  const crashSparks = createDeterministicParticles({
    count: 68,
    seed: 137,
    mode: "sparks",
    colorA: 0xfde047,
    colorB: 0xff2e5b,
    size: 0.22,
    opacity: 0.92,
  });
  crashSparks.points.position.set(0.1, 0.85, 0.35);
  crashIsland.add(crashSparks.points);

  // Conspiracy String Pins & Whip-Animated Tubes
  const pinA = createThumbtackPin(-1.8, -1.6, 0xff2e5b);
  const pinB = createThumbtackPin(2.15, -4.4, 0xff2e5b);
  const pinC = createThumbtackPin(7.8, -2.8, 0xff2e5b);
  const stringAB = createConspiracyString([[-1.8, 0.42, -1.6], [0.2, 1.15, -2.8], [2.15, 0.42, -4.4]], 0xff2e5b);
  const stringBC = createConspiracyString([[2.15, 0.42, -4.4], [5.0, 1.1, -3.5], [7.8, 0.42, -2.8]], 0xff2e5b);
  const crownStar = buildGoldCrownStar();
  crownStar.position.set(2.15, 0.15, -4.4);
  scene.add(pinA, pinB, pinC, stringAB.mesh, stringBC.mesh, crownStar);

  // ===== ISLAND B: OVAL RACETRACK + STAMP HAMMER (s03, s04) =====
  const ovalIsland = new THREE.Group();
  ovalIsland.position.set(8.2, 0, -2.8);
  scene.add(ovalIsland);
  const ovalTrack = buildOvalRacetrack();
  ovalIsland.add(ovalTrack);
  const ovalCop = createVinylCopCar();
  const ovalSports = createVinylSportsCar();
  ovalIsland.add(ovalCop.root, ovalSports.root);
  const likeHeart1 = buildNeonHeart(0xff2e93, 1.05);
  const likeHeart2 = buildNeonHeart(0xff7eb6, 0.80);
  likeHeart1.visible = false;
  likeHeart2.visible = false;
  ovalIsland.add(likeHeart1, likeHeart2);

  const stampHammer = buildStampHammer();
  stampHammer.visible = false;
  ovalIsland.add(stampHammer);

  const slamSparks = createDeterministicParticles({
    count: 42,
    seed: 404,
    mode: "sparks",
    colorA: 0xffffff,
    colorB: 0xff2e5b,
    size: 0.20,
    opacity: 0.88,
  });
  slamSparks.points.position.set(1.05, 0.6, -0.35);
  ovalIsland.add(slamSparks.points);

  // ===== SHARED VINYL DEV FIGURINE (s04, s08) =====
  const devRig = createVinylDevRig("deadpan");
  devRig.root.visible = false;
  scene.add(devRig.root);

  // ===== ISLAND D: MACRO CIRCUIT WIRE SNAP (s05) =====
  const circuitGroup = new THREE.Group();
  circuitGroup.position.set(0, 0, -14);
  scene.add(circuitGroup);
  const circuit = buildCircuitWireSnap();
  circuitGroup.add(circuit.g);

  const wireSparksPts = createDeterministicParticles({
    count: 72,
    seed: 557,
    mode: "sparks",
    colorA: 0x00e5ff,
    colorB: 0xfde047,
    size: 0.24,
    opacity: 0.96,
  });
  wireSparksPts.points.position.set(0, 0.9, 0);
  circuitGroup.add(wireSparksPts.points);

  // ===== ISLAND E: PSYCHO COP SWARM CHASE ROAD (s06) =====
  const chaseGroup = new THREE.Group();
  chaseGroup.position.set(-22, 0, -14);
  scene.add(chaseGroup);
  const chaseRoad = buildChaseRoad();
  chaseGroup.add(chaseRoad);
  const chaseSports = createVinylSportsCar();
  chaseGroup.add(chaseSports.root);
  const copSwarm = [];
  for (let i = 0; i < 5; i++) {
    const c = createVinylCopCar();
    chaseGroup.add(c.root);
    copSwarm.push(c);
  }

  // ===== ISLAND F: DONUT ARENA + MISSION WAYPOINT (s07) =====
  const donutGroup = new THREE.Group();
  donutGroup.position.set(22, 0, -14);
  scene.add(donutGroup);
  const donutTex = getSurfaceTextures("asphalt", 0x1e293b, 777, 2, 2);
  const donutSlab = createInkedBox([8.8, 0.16, 8.8], 0xffffff, 1.01, {
    roughness: 0.84,
    metalness: 0.05,
    bevel: 0.02,
    map: donutTex.map,
    normalMap: donutTex.normalMap,
  });
  donutSlab.group.position.y = 0.08;
  donutGroup.add(donutSlab.group);
  const waypoint = buildWaypointAndSkids();
  donutGroup.add(waypoint.g);
  const donutSports = createVinylSportsCar();
  donutGroup.add(donutSports.root);
  const donutCops = [];
  for (let i = 0; i < 3; i++) {
    const c = createVinylCopCar();
    c.angryBrows.visible = true;
    donutGroup.add(c.root);
    donutCops.push(c);
  }

  // ===== ISLAND G: 180° TABLE-FLIP TILE (s09) =====
  const flipGroup = new THREE.Group();
  flipGroup.position.set(0, 3.6, -28);
  scene.add(flipGroup);
  const flipTile = buildTableFlipTile();
  flipGroup.add(flipTile);

  // ===== ISLAND C: NEON VICE CITY CLIMAX + PALM TREE (s10, s11) =====
  const viceIsland = new THREE.Group();
  viceIsland.position.set(-12.0, 0, -2.5);
  scene.add(viceIsland);
  const viceTex = getSurfaceTextures("asphalt", 0x181230, 888, 2, 2);
  const viceFloor = createInkedBox([10.5, 0.22, 10.5], 0xffffff, 1.01, {
    roughness: 0.62,
    metalness: 0.16,
    bevel: 0.03,
    map: viceTex.map,
    normalMap: viceTex.normalMap,
  });
  viceFloor.group.position.y = 0.11;
  viceIsland.add(viceFloor.group);

  const rampSkid = createDecalPlane("skid", 1.35, 3.4, 889, 0.62);
  rampSkid.position.set(0, 0.23, 3.1);
  viceIsland.add(rampSkid);

  // Lightweight volumetric neon god rays behind skyline
  const viceRayL = createVolumetricCone(0.6, 3.2, 11.5, 0xff2e93, 0.09);
  viceRayL.position.set(-2.2, 6.2, -3.2);
  viceRayL.rotation.z = -0.22;
  const viceRayR = createVolumetricCone(0.6, 3.2, 11.5, 0x00e5ff, 0.09);
  viceRayR.position.set(2.2, 6.2, -3.2);
  viceRayR.rotation.z = 0.22;
  viceIsland.add(viceRayL, viceRayR);

  const viceEmbers = createDeterministicParticles({
    count: 68,
    seed: 1010,
    mode: "embers",
    colorA: 0xff2e93,
    colorB: 0xfde047,
    spread: 8.6,
    height: 8.2,
    size: 0.16,
    opacity: 0.72,
  });
  viceEmbers.points.position.set(0, 0.4, -0.5);
  viceIsland.add(viceEmbers.points);

  const neonCity = buildNeonCityCluster();
  viceIsland.add(neonCity);
  const coinStacks = buildCoinStacks();
  viceIsland.add(coinStacks.root);
  const wantedStars = [];
  for (let i = 0; i < 5; i++) {
    const st = buildWantedStar(0.76);
    const sx = (i - 2) * 0.94;
    const sy = 5.45 + Math.cos((i - 2) * 0.5) * 0.42;
    st.position.set(sx, sy, 1.2);
    viceIsland.add(st);
    wantedStars.push({ group: st, baseX: sx, baseY: sy, idx: i });
  }
  const ramp = buildLaunchRamp();
  ramp.position.set(0, 0.2, 1.6);
  viceIsland.add(ramp);
  const heroSports = createVinylSportsCar();
  viceIsland.add(heroSports.root);
  const palmTree = buildNeonPalmTree();
  palmTree.position.set(0.55, 0.2, 1.25);
  viceIsland.add(palmTree);
  const stuckCop = createVinylCopCar();
  viceIsland.add(stuckCop.root);

  function resetSharedState() {
    camera.up.set(0, 1, 0);
    tableMesh.visible = true;
    crashIsland.visible = false;
    ovalIsland.visible = false;
    circuitGroup.visible = false;
    chaseGroup.visible = false;
    donutGroup.visible = false;
    flipGroup.visible = false;
    viceIsland.visible = false;
    devBoots.visible = false;
    devRig.root.visible = false;
    devRig.root.position.set(0, 0, 0);
    devRig.root.rotation.set(0, 0, 0);
    devRig.root.scale.setScalar(1);
    devRig.torsoPivot.scale.set(1, 1, 1);
    devRig.torsoPivot.rotation.set(0, 0, 0);
    devRig.headPivot.rotation.set(0, 0, 0);
    devRig.leftArmPivot.rotation.set(0, 0, 0);
    devRig.rightArmPivot.rotation.set(0, 0, 0);
    devRig.setExpression("deadpan", { mouthOpen: 0, wrench: false, blink: 0 });

    pinA.visible = false;
    pinB.visible = false;
    pinC.visible = false;
    stringAB.mesh.visible = false;
    stringBC.mesh.visible = false;
    crownStar.visible = false;
    likeHeart1.visible = false;
    likeHeart2.visible = false;
    stampHammer.visible = false;
    stampHammer.scale.setScalar(1);
    ovalCop.root.visible = true;
    ovalSports.root.visible = true;
    palmTree.visible = false;
    stuckCop.root.visible = false;
    heroSports.root.visible = false;
    ramp.visible = false;
    coinStacks.root.visible = false;
    coinStacks.setRise(0);
    for (const s of wantedStars) s.group.visible = false;
    neonCity.visible = true;
    circuit.scorchDecal.visible = false;

    copCar.applySuspension(0, 0, 0, 1);
    copCar.antennaPivot.rotation.set(0, 0, 0);
    sportsCar.applySuspension(0, 0, 0, 1);
    sportsCar.wingPivot.rotation.set(0, 0, 0);
    ovalCop.applySuspension(0, 0, 0, 1);
    ovalSports.applySuspension(0, 0, 0, 1);
    heroSports.applySuspension(0, 0, 0, 1);
    stuckCop.applySuspension(0, 0, 0, 1);
    heroSports.contactShadow.visible = false;
    stuckCop.contactShadow.visible = false;

    godRaySpot.visible = false;
    viceRayL.visible = false;
    viceRayR.visible = false;
    crashSparks.points.visible = false;
    slamSparks.points.visible = false;
    wireSparksPts.points.visible = false;
    viceEmbers.points.visible = false;

    keyLight.color.setHex(0xfff1d0);
    keyLight.intensity = 4.1;
    keyLight.position.set(1.5, 13.5, 5.5);
    hemiFill.intensity = 1.12;
    snapPoint.color.setHex(0xff2e5b);
    snapPoint.intensity = 7.2;
    bounceLight.color.setHex(0xff2e93);
    bounceLight.intensity = 2.2;
    rimLight.color.setHex(0x00e5ff);
    rimLight.intensity = 1.35;
    scene.background.setHex(0x0d1117);
    scene.fog.color.setHex(0x0d1117);
    scene.fog.density = 0.011;
  }

  function applyShake(pos, shakeT, amp = 0.34) {
    if (shakeT <= 0 || shakeT >= 0.35) return;
    const decay = 1 - shakeT / 0.35;
    pos.x += Math.sin(shakeT * 96) * amp * decay;
    pos.y += Math.cos(shakeT * 112) * amp * 0.72 * decay;
  }

  function placeGodRay(targetX, targetZ, colorHex = 0xfff1d0, opacity = 0.085) {
    godRaySpot.visible = true;
    godRaySpot.position.set(targetX, 6.2, targetZ + 0.6);
    godRaySpot.material.color.setHex(colorHex);
    godRaySpot.material.opacity = opacity;
  }

  function renderFrame(rawT) {
    // Dual-FPS Signature: smooth 30fps camera/strings + stepped 12fps Spider-Verse subjects!
    const tSmooth = clamp(rawT, 0, Number(timing.totalDuration || 33.072));
    const tStepped = Math.floor(tSmooth * 12) / 12;

    resetSharedState();
    const camPos = new THREE.Vector3(0, 4.2, 10.2);
    const lookAt = new THREE.Vector3(0, 1.4, 0);
    let dustCenter = [0, 0, 0];

    // ===== SHOT 1: Stranger Picture Frame 0 (Brick Wall Smash + 0.08s Hit Stop + Squash/Stretch) =====
    if (tSmooth < s01.end) {
      crashIsland.visible = true;
      const u = clamp(tSmooth / Math.max(0.01, s01.end), 0, 1);

      // 0.08s Hit Stop right at peak smash (0.65s..0.73s) before shake & sparks unleash!
      const tHit = hitStopTime(tSmooth, tWhipHook, HIT_STOP);
      const tStepHit = Math.floor(tHit * 12) / 12;
      const inHitStop = tSmooth >= tWhipHook && tSmooth < tWhipHook + HIT_STOP;
      const postHit = tSmooth - (tWhipHook + HIT_STOP);

      brickWall.update(tStepHit + 0.18);
      copCar.root.position.set(lerp(-0.35, 0.05, clamp(tStepHit / 0.65, 0, 1)), 0.16, lerp(-0.55, 0.45, clamp(tStepHit / 1.1, 0, 1)));
      copCar.root.rotation.set(Math.sin(tStepHit * 9) * 0.08, 0.12, -0.06);
      copCar.setSirens(tStepped * 4.5);
      copCar.spinWheels(tStepHit * 18);

      // Squash & stretch on impact + t-0.08s secondary antenna/suspension lag!
      const sqY = inHitStop
        ? 0.78
        : postHit > 0 && postHit < 0.24
          ? lerp(0.78, 1.0, easeOutBack(postHit / 0.24))
          : 1.0 + Math.sin(tSmooth * 24) * 0.012;
      const tLag = Math.max(0, tStepHit - 0.08);
      copCar.applySuspension(Math.sin(tLag * 9) * 0.09, Math.cos(tLag * 10) * 0.04, Math.sin(tSmooth * 26) * 0.012, sqY);
      copCar.antennaPivot.rotation.x = -0.35 - Math.sin(tLag * 14) * 0.24;
      copCar.antennaPivot.rotation.z = Math.cos(tLag * 11) * 0.16;

      sportsCar.root.position.set(1.18 + clamp(tStepHit - 0.12, 0, 1.5) * 0.34, 0.16, 1.32 + clamp(tStepHit - 0.12, 0, 1.5) * 0.22);
      sportsCar.root.rotation.set(0, -1.18 + clamp(tStepHit - 0.12, 0, 1.2) * 0.38, 0);
      sportsCar.spinWheels(tStepHit * 12);
      sportsCar.applySuspension(Math.sin(tLag * 8) * 0.06, -0.05, Math.sin(tSmooth * 22) * 0.01, inHitStop ? 0.88 : 1.0);
      sportsCar.wingPivot.rotation.x = Math.sin(tLag * 15) * 0.08;

      if (postHit > 0) crashSparks.update(postHit);

      keyLight.position.set(1.2 + Math.sin(tSmooth * 1.4) * 0.5, 11.5, 4.5);
      keyLight.target.position.set(0.35, 0.8, 0.6);
      snapPoint.color.setHex(Math.floor(tStepped * 9) % 2 === 0 ? 0xff2e5b : 0x00e5ff);
      snapPoint.position.set(0, 3.8, 1.2);
      snapPoint.intensity = 9.0;
      bounceLight.color.setHex(0xff2e93);
      bounceLight.position.set(1.2, 1.2, 2.0);
      placeGodRay(0.2, 0.3, 0xfff1d0, 0.09);

      const whipU = easeOutCubic(clamp((tSmooth - tWhipHook) / 0.35, 0, 1));
      const driftU = smoothstep(u);
      camPos.set(lerp(-3.2, -1.9, whipU) + driftU * 0.6, lerp(3.2, 2.9, whipU) + driftU * 0.25, lerp(9.2, 8.2, whipU) - driftU * 0.4);
      lookAt.set(lerp(0.35, 0.58, whipU), lerp(1.0, 0.95, whipU), 0.78);
      applyShake(camPos, postHit, 0.34);
    }
    // ===== SHOT 2: Crane Pull-Out + Whipping Red Conspiracy String + Crown Anticipation =====
    else if (tSmooth < s02.end) {
      crashIsland.visible = true;
      pinA.visible = true;
      pinB.visible = true;
      stringAB.mesh.visible = true;
      crownStar.visible = true;

      const u = clamp((tSmooth - s02.start) / Math.max(0.01, s02.end - s02.start), 0, 1);
      brickWall.update(1.4);
      copCar.root.position.set(0.05, 0.16, 0.45);
      copCar.root.rotation.set(0, 0.12, 0);
      copCar.setSirens(tStepped * 3.5);
      // Idle engine micro-vibration + antenna settle
      copCar.applySuspension(0, 0, Math.sin(tSmooth * 32) * 0.009, 1.0);
      copCar.antennaPivot.rotation.x = Math.sin((tSmooth - 0.08) * 6) * 0.08;

      sportsCar.root.position.set(1.85, 0.16, 1.85);
      sportsCar.root.rotation.set(0, -0.82, 0);
      sportsCar.applySuspension(0, 0, Math.cos(tSmooth * 28) * 0.008, 1.0);

      stringAB.setProgress(easeOutCubic(clamp((tSmooth - (s02.start + 0.35)) / 1.4, 0, 1)));
      const crownDt = tSmooth - (tPinCrown - 0.43);
      // 0.08s anticipation dip before easeOutBack overshoot pop!
      let cScale = 0.35;
      if (crownDt >= 0 && crownDt < 0.08) {
        cScale = lerp(0.35, 0.24, crownDt / 0.08);
      } else if (crownDt >= 0.08) {
        cScale = 0.24 + 0.96 * clamp(easeOutBack((crownDt - 0.08) / 0.38), 0, 1.16);
      }
      crownStar.scale.setScalar(cScale);
      crownStar.rotation.y = tStepped * 1.4;
      crownStar.position.y = 0.25 + Math.sin(tStepped * 3) * 0.12;

      keyLight.target.position.set(0.6, 0.5, -2.0);
      snapPoint.color.setHex(0xff2e5b);
      snapPoint.position.set(1.4, 4.0, -3.0);
      snapPoint.intensity = 7.8;
      bounceLight.color.setHex(0xfde047);
      bounceLight.position.set(2.1, 1.2, -3.8);
      placeGodRay(0.8, -1.5, 0xfff1d0, 0.075);

      const pullU = easeInOutCubic(u);
      camPos.set(lerp(-1.2, 2.2, pullU), lerp(4.2, 9.2, pullU), lerp(8.4, 11.2, pullU));
      lookAt.set(lerp(0.2, 0.85, pullU), 0.7, lerp(0.2, -2.6, pullU));
    }
    // ===== SHOT 3: Boring Grey Oval Racetrack + Double Like Hearts =====
    else if (tSmooth < s03.end) {
      ovalIsland.visible = true;
      pinB.visible = true;
      pinC.visible = true;
      stringBC.mesh.visible = true;
      stringBC.setProgress(easeOutCubic(clamp((tSmooth - s03.start) / 0.8, 0, 1)));
      dustCenter = [8.2, 0, -2.8];

      const u = clamp((tSmooth - s03.start) / Math.max(0.01, s03.end - s03.start), 0, 1);
      const a1 = tStepped * 0.95;
      const a2 = a1 + 2.3;
      ovalCop.root.position.set(Math.cos(a1) * 2.55, 0.24, Math.sin(a1) * 3.35);
      ovalCop.root.rotation.y = -a1;
      ovalCop.setSirens(0.2);
      ovalCop.spinWheels(tStepped * 6);
      ovalCop.applySuspension(0, 0.04, Math.sin(tSmooth * 22) * 0.008, 1.0);
      ovalCop.antennaPivot.rotation.z = -0.14 - Math.sin((tSmooth - 0.08) * 6) * 0.06;

      ovalSports.root.position.set(Math.cos(a2) * 2.55, 0.24, Math.sin(a2) * 3.35);
      ovalSports.root.rotation.y = -a2;
      ovalSports.spinWheels(tStepped * 6);
      ovalSports.applySuspension(0, 0.03, Math.cos(tSmooth * 20) * 0.008, 1.0);

      const dt = tSmooth - tDoubleTap;
      if (dt >= 0) {
        const p1 = easeOutBack(clamp(dt / 0.24, 0, 1));
        const p2 = easeOutBack(clamp((dt - 0.14) / 0.24, 0, 1));
        const beat = 1 + Math.sin(tStepped * 12) * 0.08;
        likeHeart1.visible = true;
        likeHeart1.position.set(-0.65, 2.35 + clamp(p1, 0, 1) * 0.4, 0);
        likeHeart1.scale.setScalar(1.05 * p1 * beat);
        if (dt >= 0.14) {
          likeHeart2.visible = true;
          likeHeart2.position.set(0.68, 3.05 + clamp(p2, 0, 1) * 0.4, 0.2);
          likeHeart2.scale.setScalar(0.84 * p2 * beat);
        }
      }

      keyLight.color.setHex(0xcbd5e1);
      keyLight.intensity = 2.95;
      keyLight.target.position.set(8.2, 0.2, -2.8);
      snapPoint.color.setHex(0x64748b);
      snapPoint.position.set(8.2, 4.5, -1.5);
      snapPoint.intensity = 5.4;
      bounceLight.color.setHex(0xff2e93);
      bounceLight.intensity = dt >= 0 ? 2.6 : 1.0;
      bounceLight.position.set(8.2, 2.2, -2.4);
      placeGodRay(8.2, -2.8, 0xcbd5e1, 0.065);

      const glideU = easeInOutCubic(u);
      camPos.set(lerp(5.2, 8.8, glideU), lerp(8.8, 7.6, glideU), lerp(7.8, 8.6, glideU));
      lookAt.set(8.2, 0.85, -2.8);
    }
    // ===== SHOT 4: Red X Rubber-Stamp Hammer (Anticipation + Contact Squash + Hit Hold) =====
    else if (tSmooth < s04.end) {
      ovalIsland.visible = true;
      stampHammer.visible = true;
      devRig.root.visible = true;
      dustCenter = [8.2, 0, -1.8];

      const u = clamp((tSmooth - s04.start) / Math.max(0.01, s04.end - s04.start), 0, 1);
      const d1 = tSmooth - tSlam1;
      const d2 = tSmooth - tSlam2;
      const d3 = tSmooth - tSlam3;
      const activeSlam = Math.min(d1 >= 0 ? d1 : 9, d2 >= 0 ? d2 : 9, d3 >= 0 ? d3 : 9);
      const latestT = d3 >= 0 ? d3 : d2 >= 0 ? d2 : Math.max(0, d1);

      // 0.06s anticipation rise -> snappy drop -> 0.06s squash contact hold -> spring lift
      let slamY = 3.8;
      let hammerSqY = 1.0;
      if (latestT < 0.06) {
        slamY = lerp(3.9, 4.35, latestT / 0.06);
        hammerSqY = lerp(1.0, 1.08, latestT / 0.06);
      } else if (latestT < 0.16) {
        slamY = lerp(4.35, 1.15, easeOutCubic((latestT - 0.06) / 0.10));
        hammerSqY = 1.06;
      } else if (latestT < 0.23) {
        slamY = 1.10;
        hammerSqY = 0.80;
      } else {
        slamY = lerp(1.10, 3.8, easeOutCubic((latestT - 0.23) / 0.34));
        hammerSqY = lerp(0.84, 1.0, clamp((latestT - 0.23) / 0.18, 0, 1));
      }
      const invS = 1.0 / Math.sqrt(hammerSqY);
      stampHammer.position.set(1.05, slamY, -0.35);
      stampHammer.rotation.z = Math.sin(tStepped * 4) * 0.08;
      stampHammer.scale.set(invS, hammerSqY, invS);

      if (latestT >= 0.16 && latestT < 1.2) {
        slamSparks.update(latestT - 0.16);
      }

      // Dev micro-breathing + squash flinch on slam + t-0.08s arm lag
      const flinch = latestT >= 0.16 && latestT < 0.36 ? 0.90 + 0.10 * ((latestT - 0.16) / 0.20) : 1.0;
      const breath = 1.0 + Math.sin(tSmooth * 3.1) * 0.016;
      devRig.root.position.set(7.0, 0.24, 0.95);
      devRig.root.scale.set(1.04 / Math.sqrt(flinch), 1.04 * flinch, 1.04 / Math.sqrt(flinch));
      devRig.torsoPivot.scale.y = breath;
      devRig.headPivot.rotation.z = Math.sin((tSmooth - 0.08) * 14) * 0.04;
      devRig.leftArmPivot.rotation.set(-0.65, 0, -1.18 + Math.sin((tSmooth - 0.08) * 12) * 0.05);
      devRig.rightArmPivot.rotation.set(-0.65, 0, 1.18 - Math.sin((tSmooth - 0.08) * 12) * 0.05);
      devRig.setExpression("shocked_sweat", { sweatPhase: (tStepped * 2.2) % 1 });

      const flicker = Math.abs(Math.sin(tSmooth * 28)) * 0.65;
      keyLight.position.set(8.2, 12, 3.5);
      keyLight.target.position.set(8.2, 1.4, -1.5);
      keyLight.intensity = 3.5 + flicker;
      snapPoint.color.setHex(0xff2e5b);
      snapPoint.position.set(8.2, 4.2, -1.0);
      snapPoint.intensity = 7.6;
      bounceLight.color.setHex(0xff2e5b);
      bounceLight.position.set(8.8, 1.4, -0.5);
      placeGodRay(8.2, -1.6, 0xfff1d0, 0.08);

      camPos.set(lerp(8.0, 8.9, smoothstep(u)), lerp(3.1, 3.5, smoothstep(u)), lerp(9.8, 8.9, smoothstep(u)));
      lookAt.set(8.25, 2.05, -1.4);
      applyShake(camPos, activeSlam >= 0.16 && activeSlam < 0.51 ? activeSlam - 0.16 : -1, 0.34);
    }
    // ===== SHOT 5: Macro Circuit Wire Snap (BGM HARD MUTE + 0.08s Hit Stop + Scorch Decal!) =====
    else if (tSmooth < s05.end) {
      circuitGroup.visible = true;
      dustCenter = [0, 0, -14];
      const u = clamp((tSmooth - s05.start) / Math.max(0.01, s05.end - s05.start), 0, 1);
      const snapElapsed = tSmooth - tSnap;
      const snapped = snapElapsed >= 0;
      const postHit = snapElapsed - HIT_STOP;

      if (snapped) {
        circuit.scorchDecal.visible = true;
        // 0.08s Hit Stop freezes wires right as cyan lightning bolt ignites!
        const kick = postHit > 0 ? easeOutBack(clamp(postHit / 0.22, 0, 1)) : 0.08;
        circuit.wireLPivot.rotation.z = kick * 0.62;
        circuit.wireRPivot.rotation.z = -kick * 0.62;
        circuit.bolt.visible = snapElapsed < 0.42;
        circuit.bolt.rotation.z = Math.sin(tStepped * 40) * 0.22;
        const sparkT = Math.max(0.01, postHit > 0 ? postHit : 0.01);
        for (const sp of circuit.sparks) {
          sp.group.visible = postHit >= -HIT_STOP;
          sp.group.position.set(sp.vx * sparkT, 0.9 + sp.vy * sparkT - 5.2 * sparkT * sparkT, sp.vz * sparkT);
          sp.group.rotation.set(sparkT * 12, sparkT * 10, 0);
        }
        if (postHit > 0) wireSparksPts.update(postHit);
      } else {
        circuit.wireLPivot.rotation.z = 0;
        circuit.wireRPivot.rotation.z = 0;
        circuit.bolt.visible = false;
        circuit.scorchDecal.visible = false;
        for (const sp of circuit.sparks) sp.group.visible = false;
      }

      keyLight.position.set(0, 10, -10);
      keyLight.target.position.set(0, 0.7, -14);
      keyLight.color.setHex(snapped ? 0xff2e5b : 0xf5c428);
      keyLight.intensity = snapped ? 4.4 : 3.4;
      snapPoint.color.setHex(snapped ? 0xff2e5b : 0xf5c428);
      snapPoint.position.set(0, 3.4, -12.5);
      snapPoint.intensity = snapped ? 10.2 : 6.8;
      bounceLight.color.setHex(snapped ? 0x00e5ff : 0xf5c428);
      bounceLight.position.set(0, 1.2, -13.5);
      placeGodRay(0, -14, snapped ? 0x00e5ff : 0xf5c428, 0.095);

      const crashU = postHit > 0 ? easeOutCubic(clamp(postHit / 0.33, 0, 1)) : 0;
      camPos.set(0, lerp(5.4, 4.0, smoothstep(u)), lerp(-2.2, -3.8, smoothstep(u)) - crashU * 1.1);
      lookAt.set(0, 0.8, -14);
      applyShake(camPos, postHit, 0.42);
    }
    // ===== SHOT 6: 5 Psycho Cop Cars Sprout Red Eyebrows & Charge V-Swarm =====
    else if (tSmooth < s06.end) {
      chaseGroup.visible = true;
      const u = clamp((tSmooth - s06.start) / Math.max(0.01, s06.end - s06.start), 0, 1);
      const browsOn = tSmooth >= tAICops;

      const zSport = lerp(-1.5, 4.8, easeInOutCubic(u));
      dustCenter = [-22, 0, -14 + zSport];
      chaseSports.root.position.set(Math.sin(tStepped * 7) * 0.45, 0.16, zSport);
      chaseSports.root.rotation.y = Math.sin(tStepped * 7) * 0.16;
      chaseSports.spinWheels(tStepped * 28);
      chaseSports.applySuspension(Math.sin((tSmooth - 0.08) * 18) * 0.04, Math.sin(tStepped * 7) * -0.09, 0, 1.0);
      chaseSports.wingPivot.rotation.x = Math.sin((tSmooth - 0.08) * 20) * 0.07;

      const vOffsets = [
        [0, -2.5], [-1.7, -4.4], [1.7, -4.4], [-3.0, -6.5], [3.0, -6.5],
      ];
      copSwarm.forEach((c, idx) => {
        const [ox, oz] = vOffsets[idx];
        const surge = browsOn ? lerp(0, 2.6, clamp((tSmooth - tAICops) / 1.4, 0, 1)) : 0;
        c.root.position.set(ox * lerp(1.0, 0.72, u), 0.16, zSport + oz + surge * 0.42);
        c.root.rotation.y = ox * -0.05;
        c.angryBrows.visible = browsOn;
        c.setSirens(tStepped * 6 + idx);
        c.spinWheels(tStepped * 32);
        const tLag = tSmooth - 0.08;
        c.applySuspension(-0.04 + Math.sin(tLag * 14 + idx) * 0.03, Math.cos(tLag * 11 + idx) * 0.05, 0, 1.0);
        c.antennaPivot.rotation.x = -0.32 - Math.sin(tLag * 16 + idx) * 0.18;
      });

      const strobeRed = Math.floor(tStepped * 10) % 2 === 0;
      keyLight.position.set(-22, 12, -4);
      keyLight.target.position.set(-22, 1.0, -14 + zSport);
      snapPoint.color.setHex(strobeRed ? 0xff2e5b : 0x00e5ff);
      snapPoint.position.set(-22, 4.2, -14 + zSport + 1.5);
      snapPoint.intensity = 9.5;
      bounceLight.color.setHex(strobeRed ? 0x00e5ff : 0xff2e5b);
      bounceLight.position.set(-22, 1.4, -14 + zSport);

      camPos.set(-22 + Math.sin(tSmooth * 2.5) * 0.5, 4.1, -14 + zSport + 11.4);
      lookAt.set(-22, 1.0, -14 + zSport - 2.0);
    }
    // ===== SHOT 7: Mission Waypoint Ignored While Sports Car Donuts Around Cops =====
    else if (tSmooth < s07.end) {
      donutGroup.visible = true;
      dustCenter = [22, 0, -14];
      const u = clamp((tSmooth - s07.start) / Math.max(0.01, s07.end - s07.start), 0, 1);

      waypoint.marker.group.rotation.y = tSmooth * 3.2;
      waypoint.marker.group.position.y = 3.6 + Math.sin(tSmooth * 5) * 0.25;

      const dAng = tStepped * 5.2;
      donutSports.root.position.set(0.35 + Math.cos(dAng) * 1.72, 0.16, 0.4 + Math.sin(dAng) * 1.72);
      donutSports.root.rotation.y = -dAng + 0.52;
      donutSports.spinWheels(tStepped * 30);
      donutSports.applySuspension(0.04, -0.14, 0, 1.0);

      donutCops.forEach((c, idx) => {
        const a = dAng * 0.65 + (idx * Math.PI * 2) / 3;
        const hop = Math.abs(Math.sin(tStepped * 5.5 + idx * 1.8)) * 1.35;
        c.root.position.set(0.35 + Math.cos(a) * 3.1, 0.22 + hop, 0.4 + Math.sin(a) * 3.1);
        c.root.rotation.set(Math.sin(tStepped * 8 + idx) * 0.35, -a + 1.2, hop * 0.4);
        c.setSirens(tStepped * 5 + idx);
        c.spinWheels(tStepped * 26);
        // Squash on bounce landing, stretch at apex; hide floating contact shadow while airborne!
        const sqY = hop < 0.16 ? 0.82 : hop > 1.02 ? 1.13 : 1.0;
        c.contactShadow.visible = hop < 0.28;
        c.contactShadow.material.opacity = 0.58 * Math.max(0, 1 - hop / 0.28);
        c.applySuspension(0, 0, 0, sqY);
        c.antennaPivot.rotation.z = Math.sin((tSmooth - 0.08) * 12 + idx) * 0.28;
      });

      keyLight.position.set(22, 13, -8);
      keyLight.target.position.set(22, 1.0, -14);
      snapPoint.color.setHex(0xff2e93);
      snapPoint.position.set(22, 4.8, -12.5);
      snapPoint.intensity = 8.4;
      bounceLight.color.setHex(0x22c55e);
      bounceLight.position.set(19.7, 1.5, -15.6);
      placeGodRay(22, -14, 0xff2e93, 0.07);

      const orbitA = lerp(-0.5, 1.25, easeInOutCubic(u));
      const dist = 12.2;
      camPos.set(22 + Math.sin(orbitA) * dist, 5.4, -14 + Math.cos(orbitA) * dist);
      lookAt.set(21.4, 1.3, -14.2);
    }
    // ===== SHOT 8: Vinyl Dev Lowers Wrench + Breathing + Blink + 15° Dutch Angle Quoted Line =====
    else if (tSmooth < s08.end) {
      devRig.root.visible = true;
      devBoots.visible = true;
      devRig.root.position.set(0, 0.0, 0);
      devRig.root.scale.setScalar(1.38);

      const u = clamp((tSmooth - s08.start) / Math.max(0.01, s08.end - s08.start), 0, 1);
      const lowered = tSmooth >= tDevs;
      const speaking = tSmooth >= tQuoteStart && tSmooth <= tQuoteEnd;
      const mouthOpen = speaking ? 0.24 + 0.72 * Math.abs(Math.sin((tSmooth - tQuoteStart) * 18.0)) : 0;
      // Subtle periodic blink (~0.12s every 2.8s)
      const blink = (tSmooth % 2.8) > 2.68 && !speaking ? 1 : 0;

      // Micro-Motion idle breathing + Secondary Motion lag on head/arms
      const breath = 1.0 + Math.sin(tSmooth * 2.8) * 0.016;
      const tLag = tSmooth - 0.08;
      devRig.torsoPivot.scale.y = breath;
      devRig.torsoPivot.rotation.z = Math.sin(tSmooth * 1.9) * 0.02;
      devRig.rightArmPivot.rotation.set(lowered ? -0.25 : -1.18 + Math.sin(tLag * 3.0) * 0.04, 0, lowered ? 0.42 : 0.25);
      devRig.leftArmPivot.rotation.set(-0.2 + Math.cos(tLag * 2.6) * 0.03, 0, -0.32);
      devRig.headPivot.rotation.y = lerp(-0.1, 0.08, smoothstep(u)) + Math.sin(tLag * 2.4) * 0.025;
      devRig.setExpression(lowered ? "cheeky_grin" : "focused_squint", {
        mouthOpen,
        blink,
        wrench: !lowered || tSmooth < tQuoteStart + 0.35,
      });

      keyLight.position.set(1.5, 10, 4.5);
      keyLight.target.position.set(0, 2.5, 0);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 3.85;
      rimLight.color.setHex(0xff2e93);
      rimLight.intensity = 1.65;
      snapPoint.color.setHex(0xf5c428);
      snapPoint.position.set(-1.5, 3.6, -2.5);
      snapPoint.intensity = 7.4;
      bounceLight.color.setHex(0x00e5ff);
      bounceLight.position.set(1.8, 1.8, 1.8);
      placeGodRay(0, 0, 0xfff1d0, 0.085);

      const dutch = 0.24;
      camera.up.set(Math.sin(dutch), Math.cos(dutch), 0);
      camPos.set(lerp(0.4, -0.2, smoothstep(u)), 2.75, lerp(6.8, 5.9, smoothstep(u)));
      lookAt.set(0, 2.55, 0);
    }
    // ===== SHOT 9: Signature 180° 3D Table-Flip Reveal (Grey -> Neon Vice City!) =====
    else if (tSmooth < s09.end) {
      flipGroup.visible = true;
      tableMesh.visible = false;
      dustCenter = [0, 3.2, -28];
      const u = clamp((tSmooth - s09.start) / Math.max(0.01, s09.end - s09.start), 0, 1);
      const flipProg = easeInOutCubic(clamp((tSmooth - (s09.start + 0.2)) / 0.95, 0, 1));
      flipTile.rotation.x = flipProg * Math.PI;
      flipTile.position.y = Math.sin(flipProg * Math.PI) * 1.1;

      const neonMode = flipProg > 0.45;
      scene.background.setHex(neonMode ? 0x160a2c : 0x0d1117);
      scene.fog.color.setHex(neonMode ? 0x160a2c : 0x0d1117);
      keyLight.position.set(0, 12, -16);
      keyLight.target.position.set(0, 3.4, -28);
      keyLight.color.setHex(neonMode ? 0xff2e93 : 0xcbd5e1);
      keyLight.intensity = neonMode ? 4.4 : 3.2;
      snapPoint.color.setHex(neonMode ? 0x00e5ff : 0x64748b);
      snapPoint.position.set(0, 6.2, -23.5);
      snapPoint.intensity = neonMode ? 10.5 : 5.2;
      bounceLight.color.setHex(neonMode ? 0xfde047 : 0x64748b);
      bounceLight.position.set(0, 2.6, -24.5);

      camPos.set(lerp(-1.2, 0.8, smoothstep(u)), lerp(6.8, 5.8, smoothstep(u)), lerp(-11.4, -12.6, smoothstep(u)));
      lookAt.set(0, 3.6, -28);
    }
    // ===== SHOT 10: Billion-Dollar Empire Payoff (Instanced Gold Coins + Embers + God Rays) =====
    else if (tSmooth < s11.start) {
      viceIsland.visible = true;
      coinStacks.root.visible = true;
      ramp.visible = true;
      heroSports.root.visible = true;
      viceRayL.visible = true;
      viceRayR.visible = true;
      viceEmbers.update(tSmooth);
      dustCenter = [-12.0, 1.5, -2.5];

      const u = clamp((tSmooth - s10.start) / Math.max(0.01, s10.end - s10.start), 0, 1);
      // Staggered anticipation dip -> easeOutBack overshoot rise on all 4 coin towers!
      const riseOffsets = coinStacks.stacks.map((st, idx) => {
        const dt = tSmooth - (tEmpire + idx * 0.04);
        if (dt < 0) return -st.height;
        if (dt < 0.06) return -st.height - 0.25;
        return lerp(-st.height - 0.25, 0.2, clamp(easeOutBack((dt - 0.06) / 0.62), 0, 1.1));
      });
      coinStacks.setRise(riseOffsets);

      for (const s of wantedStars) {
        const p = easeOutBack(clamp((tSmooth - s10.start - s.idx * 0.08) / 0.3, 0, 1));
        s.group.visible = true;
        s.group.scale.setScalar(0.95 * p);
        s.group.position.y = s.baseY + Math.sin(tStepped * 4 + s.idx) * 0.14;
        s.group.rotation.y = Math.sin(tStepped * 3 + s.idx) * 0.35;
      }

      heroSports.root.position.set(0, 2.35 + Math.sin(tStepped * 1.8) * 0.14, 2.25);
      heroSports.root.rotation.set(-0.24, 0.62, -0.10);
      heroSports.contactShadow.visible = false;
      heroSports.spinWheels(tStepped * 22);
      heroSports.applySuspension(Math.sin((tSmooth - 0.08) * 5) * 0.04, 0, 0, 1.0 + Math.sin(tStepped * 3.5) * 0.04);

      scene.background.setHex(0x160a2c);
      scene.fog.color.setHex(0x160a2c);
      scene.fog.density = 0.014;
      keyLight.color.setHex(0xfde047);
      keyLight.intensity = 3.9;
      keyLight.target.position.set(-12, 2.5, -2.5);
      rimLight.color.setHex(0xff2e93);
      rimLight.intensity = 1.65;
      snapPoint.color.setHex(0xff2e93);
      snapPoint.position.set(-12, 5.5, 0.5);
      snapPoint.intensity = 9.5;
      bounceLight.color.setHex(0xfde047);
      bounceLight.position.set(-12, 1.8, 1.2);

      const pushU = easeInOutCubic(u);
      camPos.set(lerp(-12.6, -11.4, pushU), lerp(2.6, 3.5, pushU), lerp(12.8, 11.4, pushU));
      lookAt.set(-12.0, lerp(2.7, 3.25, pushU), -2.2);
    }
    // ===== SHOT 11: Upside-Down Cop Car Spinning on Glowing Palm Tree =====
    else {
      viceIsland.visible = true;
      palmTree.visible = true;
      stuckCop.root.visible = true;
      neonCity.visible = true;
      viceRayL.visible = true;
      viceRayR.visible = true;
      viceEmbers.update(tSmooth);
      dustCenter = [-11.9, 3.0, -1.25];

      const u = clamp((tSmooth - s11.start) / Math.max(0.01, s11.end - s11.start), 0, 1);
      stuckCop.root.position.set(0.10, 4.92, 1.25);
      stuckCop.root.rotation.set(Math.PI, 0.38, 0.16);
      stuckCop.contactShadow.visible = false;
      stuckCop.spinWheels(tStepped * 38);
      stuckCop.setSirens(tStepped * 6);
      stuckCop.applySuspension(0, Math.sin((tSmooth - 0.08) * 10) * 0.04, Math.sin(tSmooth * 24) * 0.012, 1.0);
      stuckCop.antennaPivot.rotation.z = Math.sin((tSmooth - 0.08) * 14) * 0.25;
      stuckCop.roofSweat.visible = true;
      stuckCop.roofSweat.position.set(1.02, 0.35 + (tStepped % 0.6) * 0.55, -0.62);

      scene.background.setHex(0x160a2c);
      scene.fog.color.setHex(0x160a2c);
      scene.fog.density = 0.014;
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 3.9;
      keyLight.target.position.set(-11.9, 4.2, -1.25);
      snapPoint.color.setHex(0x00e5ff);
      snapPoint.position.set(-11.6, 5.5, 1.4);
      snapPoint.intensity = 9.0;
      bounceLight.color.setHex(0xff2e93);
      bounceLight.position.set(-11.6, 3.2, -0.8);

      const zU = easeOutCubic(u);
      camPos.set(lerp(-10.8, -11.5, zU), lerp(4.8, 5.05, zU), lerp(7.8, 6.2, zU));
      lookAt.set(-11.9, 4.55, -1.25);
    }

    dustParticles.points.position.set(dustCenter[0], dustCenter[1], dustCenter[2]);
    dustParticles.update(tSmooth);

    camera.position.copy(camPos);
    camera.lookAt(lookAt);
    parallaxFrame.update(camera, tSmooth);
    renderer.render(scene, camera);
  }

  window.addEventListener("hf-seek", (e) => {
    renderFrame(e && e.detail ? Number(e.detail.time) : 0);
  });

  renderFrame(0);
}
