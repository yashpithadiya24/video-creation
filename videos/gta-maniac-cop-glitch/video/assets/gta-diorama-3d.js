// Full 11-Shot Dual-FPS Three.js Neon Detective Diorama Engine
// for `gta-maniac-cop-glitch` (isolated style/style-neon-diorama.md).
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
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1117);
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

  // 3-Point Chiaroscuro Lighting
  const keyLight = new THREE.SpotLight(0xfff1d0, 2.2, 56, Math.PI * 0.44, 0.35, 0.25);
  keyLight.position.set(1.5, 13.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);
  scene.add(keyLight.target);

  const hemiFill = new THREE.HemisphereLight(0xfff1d0, 0x1e3a5f, 0.88);
  scene.add(hemiFill);

  const rimLight = new THREE.DirectionalLight(0x00e5ff, 0.72);
  rimLight.position.set(-7, 8, -9);
  scene.add(rimLight);

  const snapPoint = new THREE.PointLight(0xff2e5b, 4.2, 24);
  snapPoint.position.set(0, 4.2, 1.5);
  scene.add(snapPoint);

  // ===== PERSISTENT OBSIDIAN BLUEPRINT TABLE =====
  const tableMesh = createBlueprintTable();
  scene.add(tableMesh);

  // ===== ISLAND A: CRASH BLOCK + BRICK WALL (s01, s02) =====
  const crashIsland = new THREE.Group();
  scene.add(crashIsland);
  const asphalt = createInkedBox([7.8, 0.16, 7.8], 0x1e293b, 1.01);
  asphalt.group.position.y = 0.08;
  crashIsland.add(asphalt.group);
  const brickWall = buildBrickWallExplosion();
  brickWall.group.position.set(0, 0.16, 0.2);
  crashIsland.add(brickWall.group);
  const copCar = createVinylCopCar();
  const sportsCar = createVinylSportsCar();
  crashIsland.add(copCar.root, sportsCar.root);
  const crashHalo = makeGlowSprite("rgba(255,46,91,0.55)", "rgba(0,229,255,0.28)", 5.8);
  crashHalo.position.set(0, 1.8, -0.5);
  crashIsland.add(crashHalo);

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
  const donutSlab = createInkedBox([8.8, 0.16, 8.8], 0x1e293b, 1.01);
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
  const viceFloor = createInkedBox([10.5, 0.22, 10.5], 0x16112d, 1.01);
  viceFloor.group.position.y = 0.11;
  viceIsland.add(viceFloor.group);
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
    devRig.root.visible = false;
    devRig.root.rotation.set(0, 0, 0);
    devRig.torsoPivot.rotation.set(0, 0, 0);
    devRig.headPivot.rotation.set(0, 0, 0);
    devRig.leftArmPivot.rotation.set(0, 0, 0);
    devRig.rightArmPivot.rotation.set(0, 0, 0);
    devRig.setExpression("deadpan", { mouthOpen: 0, wrench: false });

    pinA.visible = false;
    pinB.visible = false;
    pinC.visible = false;
    stringAB.mesh.visible = false;
    stringBC.mesh.visible = false;
    crownStar.visible = false;
    likeHeart1.visible = false;
    likeHeart2.visible = false;
    stampHammer.visible = false;
    ovalCop.root.visible = true;
    ovalSports.root.visible = true;
    palmTree.visible = false;
    stuckCop.root.visible = false;
    heroSports.root.visible = false;
    ramp.visible = false;
    coinStacks.root.visible = false;
    for (const s of wantedStars) s.group.visible = false;
    neonCity.visible = true;

    keyLight.color.setHex(0xfff1d0);
    keyLight.intensity = 2.2;
    keyLight.position.set(1.5, 13.5, 5.5);
    hemiFill.intensity = 0.88;
    snapPoint.color.setHex(0xff2e5b);
    snapPoint.intensity = 4.2;
    rimLight.color.setHex(0x00e5ff);
    scene.background.setHex(0x0d1117);
  }

  function applyShake(pos, shakeT, amp = 0.34) {
    if (shakeT <= 0 || shakeT >= 0.35) return;
    const decay = 1 - shakeT / 0.35;
    pos.x += Math.sin(shakeT * 96) * amp * decay;
    pos.y += Math.cos(shakeT * 112) * amp * 0.72 * decay;
  }

  function renderFrame(rawT) {
    // Dual-FPS Signature: smooth 30fps camera/strings + stepped 12fps Spider-Verse subjects!
    const tSmooth = clamp(rawT, 0, Number(timing.totalDuration || 33.072));
    const tStepped = Math.floor(tSmooth * 12) / 12;

    resetSharedState();
    const camPos = new THREE.Vector3(0, 4.2, 10.2);
    const lookAt = new THREE.Vector3(0, 1.4, 0);

    // ===== SHOT 1: Stranger Picture Frame 0 (Cop Car Smashing Brick Wall) =====
    if (tSmooth < s01.end) {
      crashIsland.visible = true;
      const u = clamp(tSmooth / Math.max(0.01, s01.end), 0, 1);

      brickWall.update(tStepped + 0.18);
      copCar.root.position.set(lerp(-0.35, 0.05, clamp(tStepped / 0.65, 0, 1)), 0.16, lerp(-0.55, 0.45, clamp(tStepped / 1.1, 0, 1)));
      copCar.root.rotation.set(Math.sin(tStepped * 9) * 0.08, 0.12, -0.06);
      copCar.setSirens(tStepped * 4.5);
      copCar.spinWheels(tStepped * 18);

      sportsCar.root.position.set(1.18 + clamp(tStepped - 0.12, 0, 1.5) * 0.34, 0.16, 1.32 + clamp(tStepped - 0.12, 0, 1.5) * 0.22);
      sportsCar.root.rotation.set(0, -1.18 + clamp(tStepped - 0.12, 0, 1.2) * 0.38, 0);
      sportsCar.spinWheels(tStepped * 12);

      keyLight.position.set(1.2 + Math.sin(tSmooth * 1.4) * 0.5, 11.5, 4.5);
      keyLight.target.position.set(0.35, 0.8, 0.6);
      snapPoint.color.setHex(Math.floor(tStepped * 9) % 2 === 0 ? 0xff2e5b : 0x00e5ff);
      snapPoint.position.set(0, 3.8, 1.2);
      snapPoint.intensity = 6.0;

      const whipU = easeOutCubic(clamp((tSmooth - tWhipHook) / 0.35, 0, 1));
      const driftU = easeInOutCubic(u);
      camPos.set(lerp(-3.2, -1.9, whipU) + driftU * 0.6, lerp(3.2, 2.9, whipU) + driftU * 0.25, lerp(9.2, 8.2, whipU) - driftU * 0.4);
      lookAt.set(lerp(0.35, 0.58, whipU), lerp(1.0, 0.95, whipU), 0.78);
      applyShake(camPos, tSmooth - tWhipHook, 0.32);
    }
    // ===== SHOT 2: Crane Pull-Out + Whipping Red Conspiracy String =====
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
      sportsCar.root.position.set(1.85, 0.16, 1.85);
      sportsCar.root.rotation.set(0, -0.82, 0);

      stringAB.setProgress(easeOutCubic(clamp((tSmooth - (s02.start + 0.35)) / 1.4, 0, 1)));
      const crownPop = easeOutBack(clamp((tSmooth - (tPinCrown - 0.35)) / 0.38, 0, 1));
      crownStar.scale.setScalar(0.35 + 0.85 * clamp(crownPop, 0, 1.15));
      crownStar.rotation.y = tStepped * 1.4;
      crownStar.position.y = 0.25 + Math.sin(tStepped * 3) * 0.12;

      keyLight.target.position.set(0.6, 0.5, -2.0);
      snapPoint.color.setHex(0xff2e5b);
      snapPoint.position.set(1.4, 4.0, -3.0);
      snapPoint.intensity = 5.5;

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
      stringBC.setProgress(clamp((tSmooth - s03.start) / 0.8, 0, 1));

      const u = clamp((tSmooth - s03.start) / Math.max(0.01, s03.end - s03.start), 0, 1);
      const a1 = tStepped * 0.95;
      const a2 = a1 + 2.3;
      ovalCop.root.position.set(Math.cos(a1) * 2.55, 0.24, Math.sin(a1) * 3.35);
      ovalCop.root.rotation.y = -a1;
      ovalCop.setSirens(0.2);
      ovalCop.spinWheels(tStepped * 6);
      ovalSports.root.position.set(Math.cos(a2) * 2.55, 0.24, Math.sin(a2) * 3.35);
      ovalSports.root.rotation.y = -a2;
      ovalSports.spinWheels(tStepped * 6);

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
      keyLight.intensity = 1.65;
      keyLight.target.position.set(8.2, 0.2, -2.8);
      snapPoint.color.setHex(0x64748b);
      snapPoint.position.set(8.2, 4.5, -1.5);
      snapPoint.intensity = 3.5;

      const glideU = easeInOutCubic(u);
      camPos.set(lerp(5.2, 8.8, glideU), lerp(8.8, 7.6, glideU), lerp(7.8, 8.6, glideU));
      lookAt.set(8.2, 0.85, -2.8);
    }
    // ===== SHOT 4: Red X Rubber-Stamp Hammer Slams 3x while Vinyl Dev Shields Track =====
    else if (tSmooth < s04.end) {
      ovalIsland.visible = true;
      stampHammer.visible = true;
      devRig.root.visible = true;

      const u = clamp((tSmooth - s04.start) / Math.max(0.01, s04.end - s04.start), 0, 1);
      // 3 rhythmic slam pulses synced to w45, w48, w51
      const d1 = tSmooth - tSlam1;
      const d2 = tSmooth - tSlam2;
      const d3 = tSmooth - tSlam3;
      const activeSlam = Math.min(
        d1 >= 0 ? d1 : 9,
        d2 >= 0 ? d2 : 9,
        d3 >= 0 ? d3 : 9
      );
      const latestT = d3 >= 0 ? d3 : d2 >= 0 ? d2 : Math.max(0, d1);
      const slamCurve = latestT < 0.16 ? lerp(4.2, 1.15, easeOutCubic(latestT / 0.16)) : lerp(1.15, 3.8, clamp((latestT - 0.16) / 0.35, 0, 1));
      stampHammer.position.set(1.05, slamCurve, -0.35);
      stampHammer.rotation.z = Math.sin(tStepped * 4) * 0.08;

      devRig.root.position.set(7.0, 0.24, 0.95);
      devRig.root.scale.setScalar(1.04);
      devRig.leftArmPivot.rotation.set(-0.65, 0, -1.18);
      devRig.rightArmPivot.rotation.set(-0.65, 0, 1.18);
      devRig.setExpression("shocked_sweat", { sweatPhase: (tStepped * 2.2) % 1 });

      const flicker = Math.abs(Math.sin(tSmooth * 28)) * 0.5;
      keyLight.position.set(8.2, 12, 3.5);
      keyLight.target.position.set(8.2, 1.4, -1.5);
      keyLight.intensity = 1.9 + flicker;
      snapPoint.color.setHex(0xff2e5b);
      snapPoint.position.set(8.2, 4.2, -1.0);
      snapPoint.intensity = 5.0;

      camPos.set(lerp(8.0, 8.9, u), lerp(3.1, 3.5, u), lerp(9.8, 8.9, u));
      lookAt.set(8.25, 2.05, -1.4);
      applyShake(camPos, activeSlam < 0.35 ? activeSlam : -1, 0.34);
    }
    // ===== SHOT 5: Macro Circuit Wire Snap (BGM HARD MUTE + Gold -> Siren Red!) =====
    else if (tSmooth < s05.end) {
      circuitGroup.visible = true;
      const u = clamp((tSmooth - s05.start) / Math.max(0.01, s05.end - s05.start), 0, 1);
      const snapElapsed = tSmooth - tSnap;
      const snapped = snapElapsed >= 0;

      if (snapped) {
        const kick = easeOutBack(clamp(snapElapsed / 0.22, 0, 1));
        circuit.wireLPivot.rotation.z = kick * 0.62;
        circuit.wireRPivot.rotation.z = -kick * 0.62;
        circuit.bolt.visible = snapElapsed < 0.38;
        circuit.bolt.rotation.z = Math.sin(tStepped * 40) * 0.22;
        for (const sp of circuit.sparks) {
          sp.group.visible = true;
          sp.group.position.set(sp.vx * snapElapsed, 0.9 + sp.vy * snapElapsed - 5.2 * snapElapsed * snapElapsed, sp.vz * snapElapsed);
          sp.group.rotation.set(snapElapsed * 12, snapElapsed * 10, 0);
        }
      } else {
        circuit.wireLPivot.rotation.z = 0;
        circuit.wireRPivot.rotation.z = 0;
        circuit.bolt.visible = false;
        for (const sp of circuit.sparks) sp.group.visible = false;
      }

      keyLight.position.set(0, 10, -10);
      keyLight.target.position.set(0, 0.7, -14);
      keyLight.color.setHex(snapped ? 0xff2e5b : 0xf5c428);
      keyLight.intensity = snapped ? 2.6 : 1.9;
      snapPoint.color.setHex(snapped ? 0xff2e5b : 0xf5c428);
      snapPoint.position.set(0, 3.4, -12.5);
      snapPoint.intensity = snapped ? 7.5 : 4.5;

      const crashU = snapped ? easeOutCubic(clamp(snapElapsed / 0.33, 0, 1)) : 0;
      camPos.set(0, lerp(5.4, 4.0, u), lerp(-2.2, -3.8, u) - crashU * 1.1);
      lookAt.set(0, 0.8, -14);
      applyShake(camPos, snapElapsed, 0.40);
    }
    // ===== SHOT 6: 5 Psycho Cop Cars Sprout Red Eyebrows & Charge V-Swarm =====
    else if (tSmooth < s06.end) {
      chaseGroup.visible = true;
      const u = clamp((tSmooth - s06.start) / Math.max(0.01, s06.end - s06.start), 0, 1);
      const browsOn = tSmooth >= tAICops;

      // Sports car fleeing forward along +Z
      const zSport = lerp(-1.5, 4.8, easeInOutCubic(u));
      chaseSports.root.position.set(Math.sin(tStepped * 7) * 0.45, 0.16, zSport);
      chaseSports.root.rotation.y = Math.sin(tStepped * 7) * 0.16;
      chaseSports.spinWheels(tStepped * 28);

      // 5 angry cops in V-formation charging straight at sports car!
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
      });

      const strobeRed = Math.floor(tStepped * 10) % 2 === 0;
      keyLight.position.set(-22, 12, -4);
      keyLight.target.position.set(-22, 1.0, -14 + zSport);
      snapPoint.color.setHex(strobeRed ? 0xff2e5b : 0x00e5ff);
      snapPoint.position.set(-22, 4.2, -14 + zSport + 1.5);
      snapPoint.intensity = 7.2;

      camPos.set(-22 + Math.sin(tSmooth * 2.5) * 0.5, 4.1, -14 + zSport + 11.4);
      lookAt.set(-22, 1.0, -14 + zSport - 2.0);
    }
    // ===== SHOT 7: Mission Waypoint Ignored While Sports Car Donuts Around Cops =====
    else if (tSmooth < s07.end) {
      donutGroup.visible = true;
      const u = clamp((tSmooth - s07.start) / Math.max(0.01, s07.end - s07.start), 0, 1);

      waypoint.marker.group.rotation.y = tSmooth * 3.2;
      waypoint.marker.group.position.y = 3.6 + Math.sin(tSmooth * 5) * 0.25;

      // Screaming pink donut drifts around center
      const dAng = tStepped * 5.2;
      donutSports.root.position.set(0.35 + Math.cos(dAng) * 1.72, 0.16, 0.4 + Math.sin(dAng) * 1.72);
      donutSports.root.rotation.y = -dAng + 0.52;
      donutSports.spinWheels(tStepped * 30);

      // 3 psycho cops tossed/bouncing awkwardly around donut ring
      donutCops.forEach((c, idx) => {
        const a = dAng * 0.65 + (idx * Math.PI * 2) / 3;
        const hop = Math.abs(Math.sin(tStepped * 5.5 + idx * 1.8)) * 1.35;
        c.root.position.set(0.35 + Math.cos(a) * 3.1, 0.22 + hop, 0.4 + Math.sin(a) * 3.1);
        c.root.rotation.set(Math.sin(tStepped * 8 + idx) * 0.35, -a + 1.2, hop * 0.4);
        c.setSirens(tStepped * 5 + idx);
        c.spinWheels(tStepped * 26);
      });

      keyLight.position.set(22, 13, -8);
      keyLight.target.position.set(22, 1.0, -14);
      snapPoint.color.setHex(0xff2e93);
      snapPoint.position.set(22, 4.8, -12.5);
      snapPoint.intensity = 6.2;

      const orbitA = lerp(-0.5, 1.25, easeInOutCubic(u));
      const dist = 12.2;
      camPos.set(22 + Math.sin(orbitA) * dist, 5.4, -14 + Math.cos(orbitA) * dist);
      lookAt.set(21.4, 1.3, -14.2);
    }
    // ===== SHOT 8: Vinyl Dev Lowers Wrench + 15° Dutch Angle Quoted Line ONLY =====
    else if (tSmooth < s08.end) {
      devRig.root.visible = true;
      devRig.root.position.set(0, 0.0, 0);
      devRig.root.scale.setScalar(1.38);

      const u = clamp((tSmooth - s08.start) / Math.max(0.01, s08.end - s08.start), 0, 1);
      const lowered = tSmooth >= tDevs;
      // Mouth animates STRICTLY on "Hey, this is actually pretty cool" (w90-w95)
      const speaking = tSmooth >= tQuoteStart && tSmooth <= tQuoteEnd;
      const mouthOpen = speaking ? 0.24 + 0.72 * Math.abs(Math.sin((tSmooth - tQuoteStart) * 18.0)) : 0;

      devRig.rightArmPivot.rotation.set(lowered ? -0.25 : -1.18, 0, lowered ? 0.42 : 0.25);
      devRig.leftArmPivot.rotation.set(-0.2, 0, -0.32);
      devRig.headPivot.rotation.y = lerp(-0.1, 0.08, u);
      devRig.setExpression(lowered ? "cheeky_grin" : "focused_squint", {
        mouthOpen,
        wrench: !lowered || tSmooth < tQuoteStart + 0.35,
      });

      keyLight.position.set(1.5, 10, 4.5);
      keyLight.target.position.set(0, 2.5, 0);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 2.0;
      rimLight.color.setHex(0xff2e93);
      snapPoint.color.setHex(0xf5c428);
      snapPoint.position.set(-1.5, 3.6, -2.5);
      snapPoint.intensity = 5.5;

      const dutch = 0.24;
      camera.up.set(Math.sin(dutch), Math.cos(dutch), 0);
      camPos.set(lerp(0.4, -0.2, u), 2.75, lerp(6.8, 5.9, u));
      lookAt.set(0, 2.55, 0);
    }
    // ===== SHOT 9: Signature 180° 3D Table-Flip Reveal (Grey -> Neon Vice City!) =====
    else if (tSmooth < s09.end) {
      flipGroup.visible = true;
      tableMesh.visible = false;
      const u = clamp((tSmooth - s09.start) / Math.max(0.01, s09.end - s09.start), 0, 1);
      const flipProg = easeInOutCubic(clamp((tSmooth - (s09.start + 0.2)) / 0.95, 0, 1));
      flipTile.rotation.x = flipProg * Math.PI;
      flipTile.position.y = Math.sin(flipProg * Math.PI) * 1.1;

      const neonMode = flipProg > 0.45;
      scene.background.setHex(neonMode ? 0x160a2c : 0x0d1117);
      keyLight.position.set(0, 12, -16);
      keyLight.target.position.set(0, 3.4, -28);
      keyLight.color.setHex(neonMode ? 0xff2e93 : 0xcbd5e1);
      snapPoint.color.setHex(neonMode ? 0x00e5ff : 0x64748b);
      snapPoint.position.set(0, 6.2, -23.5);
      snapPoint.intensity = neonMode ? 8.0 : 3.5;

      camPos.set(lerp(-1.2, 0.8, u), lerp(6.8, 5.8, u), lerp(-11.4, -12.6, u));
      lookAt.set(0, 3.6, -28);
    }
    // ===== SHOT 10: Billion-Dollar Empire Payoff =====
    else if (tSmooth < s11.start) {
      viceIsland.visible = true;
      coinStacks.root.visible = true;
      ramp.visible = true;
      heroSports.root.visible = true;

      const u = clamp((tSmooth - s10.start) / Math.max(0.01, s10.end - s10.start), 0, 1);
      const riseProg = easeOutBack(clamp((tSmooth - tEmpire) / 0.65, 0, 1));
      for (const st of coinStacks.stacks) {
        st.col.position.y = lerp(-st.height, 0.2, clamp(riseProg, 0, 1.08));
      }
      for (const s of wantedStars) {
        const p = easeOutBack(clamp((tSmooth - s10.start - s.idx * 0.08) / 0.3, 0, 1));
        s.group.visible = true;
        s.group.scale.setScalar(0.95 * p);
        s.group.position.y = s.baseY + Math.sin(tStepped * 4 + s.idx) * 0.14;
        s.group.rotation.y = Math.sin(tStepped * 3 + s.idx) * 0.35;
      }
      heroSports.root.position.set(0, 2.35 + Math.sin(tStepped * 1.8) * 0.14, 2.25);
      heroSports.root.rotation.set(-0.24, 0.62, -0.10);
      heroSports.spinWheels(tStepped * 22);

      scene.background.setHex(0x160a2c);
      keyLight.color.setHex(0xfde047);
      keyLight.intensity = 2.0;
      keyLight.target.position.set(-12, 2.5, -2.5);
      rimLight.color.setHex(0xff2e93);
      snapPoint.color.setHex(0xff2e93);
      snapPoint.position.set(-12, 5.5, 0.5);
      snapPoint.intensity = 7.0;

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

      const u = clamp((tSmooth - s11.start) / Math.max(0.01, s11.end - s11.start), 0, 1);
      stuckCop.root.position.set(0.10, 4.92, 1.25);
      stuckCop.root.rotation.set(Math.PI, 0.38, 0.16);
      stuckCop.spinWheels(tStepped * 38);
      stuckCop.setSirens(tStepped * 6);
      stuckCop.roofSweat.visible = true;
      stuckCop.roofSweat.position.set(1.02, 0.35 + (tStepped % 0.6) * 0.55, -0.62);

      scene.background.setHex(0x160a2c);
      keyLight.color.setHex(0xfff1d0);
      keyLight.intensity = 2.0;
      keyLight.target.position.set(-11.9, 4.2, -1.25);
      snapPoint.color.setHex(0x00e5ff);
      snapPoint.position.set(-11.6, 5.5, 1.4);
      snapPoint.intensity = 6.5;

      const zU = easeOutCubic(u);
      camPos.set(lerp(-10.8, -11.5, zU), lerp(4.8, 5.05, zU), lerp(7.8, 6.2, zU));
      lookAt.set(-11.9, 4.55, -1.25);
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
