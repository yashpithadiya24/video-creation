// Full 11-Shot Deterministic Three.js Cel-Shaded Roblox Toy-Town Engine
// for `in-this-town-roblox-parody`.
// Strict hf-seek contract: zero requestAnimationFrame, zero THREE.Clock, zero Date.now(), zero Math.random().

import * as THREE from "three";
import {
  createNoobHustlerRig,
  createBaconPartierRig,
  createTownCrowdRig,
  createBannedSilhouetteCue,
  createInkedToyBox,
  createRobloxToonMat,
} from "./rigs/RobloxRigFactory.js";
import {
  makeGlowTexture,
  makeSkyGradientTexture,
  buildStuddedBaseplate,
  buildToyHouse,
  buildDiscoBall,
  buildViewCounterPillar,
  buildUpArrowProp,
  buildBoxingGloveProp,
  buildMusicNoteProp,
  buildHeartIcon,
  buildSoundWaveRing,
  buildBasketballProp,
  buildSparkBurst,
  buildBurgerProp,
  buildPlayTriangleButton,
  buildPlasticShatterShards,
  buildTownGateArch,
  buildSpotlightCone,
  buildBedroomSet,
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

// 6-beat rhythmic pulse helper matching real viral `huss_huss.mp3` (3 beats + short gap + 3 beats)
function hussBeatPulse(localT, dur) {
  const p = clamp(localT / Math.max(0.1, dur), 0, 1);
  const centers = [0.08, 0.22, 0.36, 0.62, 0.76, 0.90];
  let best = 0;
  for (let i = 0; i < centers.length; i++) {
    const d = Math.abs(p - centers[i]);
    const v = clamp(1 - d / 0.068, 0, 1);
    if (v > best) best = v;
  }
  return best;
}

function blinkAt(t, period = 3.2, offset = 0) {
  const ph = ((t + offset) % period) / period;
  return ph > 0.95 ? 1 : 0;
}

export function initRobloxParodyEngine({ canvas, timing, words }) {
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
  const camera = new THREE.PerspectiveCamera(42, 1080 / 1920, 0.1, 100);

  const slots = Array.isArray(timing.sfxSlots) ? timing.sfxSlots : [];
  const wStart = (idx, fallback) => (words[idx] ? Number(words[idx].start) : fallback);
  const wEnd = (idx, fallback) => (words[idx] ? Number(words[idx].end) : fallback);

  // 3-Point Cel Lighting
  const keyLight = new THREE.DirectionalLight(0xfff1d0, 1.45);
  keyLight.position.set(4.5, 9.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 32;
  keyLight.shadow.camera.left = -8;
  keyLight.shadow.camera.right = 8;
  keyLight.shadow.camera.top = 9;
  keyLight.shadow.camera.bottom = -7;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xffd6ec, 0x4a6fa5, 0.85);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xff5ea8, 2.0, 22);
  rimLight.position.set(-2.6, 3.6, -2.4);
  scene.add(rimLight);

  const roomLampLight = new THREE.PointLight(0xfff1d0, 2.4, 14);
  roomLampLight.position.set(0, 4.4, 0.5);
  scene.add(roomLampLight);

  const partySkyTex = makeSkyGradientTexture("#FF85C0", "#A855F7", "#38BDF8");
  const sunsetSkyTex = makeSkyGradientTexture("#FB7185", "#FBBF24", "#38BDF8");
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 34),
    new THREE.MeshBasicMaterial({ map: partySkyTex, depthWrite: false })
  );
  skyPlane.position.set(0, 8.5, -14.0);
  scene.add(skyPlane);

  // ===== 1. EXTERIOR STUDDED PLASTIC TOY-TOWN =====
  const townGroup = new THREE.Group();
  scene.add(townGroup);

  const townFloor = buildStuddedBaseplate({
    cols: 16,
    rows: 16,
    tileSize: 1.0,
    startX: -8,
    startZ: -10,
    yTop: 0,
    colors: [0x60a5fa, 0x38bdf8, 0x7dd3fc, 0x93c5fd],
    seed: 77,
    withStuds: true,
  });
  townGroup.add(townFloor);

  const houseL = buildToyHouse({
    wallHex: 0xffb3d9,
    roofHex: 0xff5ea8,
    winHex: 0xfef08a,
    width: 3.1,
    height: 3.0,
    depth: 2.8,
  });
  houseL.position.set(-4.6, 0, -5.2);
  houseL.rotation.y = 0.25;

  const houseR = buildToyHouse({
    wallHex: 0xa7f3d0,
    roofHex: 0x10b981,
    winHex: 0xff5ea8,
    width: 3.0,
    height: 3.2,
    depth: 2.8,
  });
  houseR.position.set(4.5, 0, -5.0);
  houseR.rotation.y = -0.25;

  const clubCenter = buildToyHouse({
    wallHex: 0x4c1d95,
    roofHex: 0x22d3ee,
    winHex: 0xff5ea8,
    width: 4.2,
    height: 3.8,
    depth: 2.8,
  });
  clubCenter.position.set(0, 0, -7.2);

  // Lonely dark outlier house + spotlight cone (Shot 5 "one exception")
  const lonelyHouse = buildToyHouse({
    wallHex: 0x1e293b,
    roofHex: 0x0f172a,
    trimHex: 0x64748b,
    winHex: 0xfff1d0,
    width: 2.5,
    height: 2.3,
    depth: 2.3,
  });
  lonelyHouse.position.set(2.55, 0, -2.0);
  lonelyHouse.rotation.y = -0.35;
  lonelyHouse.visible = false;
  const lonelySpot = buildSpotlightCone(0xfff1d0);
  lonelySpot.position.set(2.55, 3.6, -2.0);
  lonelySpot.visible = false;

  townGroup.add(houseL, houseR, clubCenter, lonelyHouse, lonelySpot);

  const disco = buildDiscoBall();
  disco.group.position.set(0, 4.9, -1.6);
  townGroup.add(disco.group);

  const viewPillar = buildViewCounterPillar();
  viewPillar.group.position.set(1.25, 0, -1.65);
  viewPillar.group.visible = false;
  townGroup.add(viewPillar.group);

  const townGate = buildTownGateArch();
  townGate.group.position.set(1.35, 0, -2.5);
  townGate.group.visible = false;
  townGroup.add(townGate.group);

  // ===== 2. LONELY MOODY BEDROOM (Shots 1B, 3, 4, 6B, 7, 8) =====
  const bedroom = buildBedroomSet();
  bedroom.group.visible = false;
  scene.add(bedroom.group);

  const heart1 = buildHeartIcon(0.95);
  const heart2 = buildHeartIcon(0.82);
  heart1.visible = false;
  heart2.visible = false;
  bedroom.group.add(heart1, heart2);

  const waveRing1 = buildSoundWaveRing(0x22d3ee);
  const waveRing2 = buildSoundWaveRing(0xff5ea8);
  waveRing1.visible = false;
  waveRing2.visible = false;
  bedroom.group.add(waveRing1, waveRing2);

  // Shot 4: Play triangle + shattering plastic stud shards
  const playBtn = buildPlayTriangleButton();
  playBtn.visible = false;
  const shatter = buildPlasticShatterShards(18);
  shatter.group.visible = false;
  bedroom.group.add(playBtn, shatter.group);

  // Shot 7: Glowing orange basketball + bounce sparks + prep counter + burger mountain
  const basketball = buildBasketballProp();
  basketball.visible = false;
  const dribbleSparks = buildSparkBurst(12, 0xfacc15);
  dribbleSparks.group.visible = false;
  bedroom.group.add(basketball, dribbleSparks.group);

  const burgerStation = new THREE.Group();
  const counterTop = createInkedToyBox([2.5, 0.95, 1.35], 0x94a3b8, 1.03);
  counterTop.group.position.set(0.85, 0.475, 0.15);
  burgerStation.add(counterTop.group);
  const mountainBurgers = [];
  const burgerCoords = [
    [0.2, 0.96, 0.1, false],
    [0.85, 0.96, 0.25, true],
    [1.45, 0.96, 0.05, false],
    [0.52, 1.40, 0.16, true],
    [1.18, 1.40, 0.15, false],
    [0.85, 1.84, 0.12, true],
    [0.85, 2.28, 0.12, false],
    [1.35, 1.40, 0.35, true],
  ];
  burgerCoords.forEach(([bx, by, bz, wrap], idx) => {
    const b = buildBurgerProp(wrap);
    b.position.set(bx, by, bz);
    b.rotation.y = idx * 0.55;
    burgerStation.add(b);
    mountainBurgers.push(b);
  });
  burgerStation.visible = false;
  bedroom.group.add(burgerStation);

  // ===== 3. NEON ALGORITHM COLLAGE STAGE (Shot 9 — staggered 2x2 depth cluster) =====
  const algoGroup = new THREE.Group();
  algoGroup.visible = false;
  scene.add(algoGroup);

  const algoGlove = buildBoxingGloveProp(0.95);
  const algoNote = buildMusicNoteProp(1.0);
  const algoArrow = buildUpArrowProp(1.18);
  const algoRing = buildSoundWaveRing(0xfacc15);
  const algoHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,94,168,0.85)", "rgba(56,189,248,0.28)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  algoHalo.position.set(0, 2.2, -2.8);
  algoHalo.scale.set(8.0, 8.0, 1);
  algoGroup.add(algoHalo, algoRing, algoGlove, algoNote, algoArrow);

  // ===== 4. CRACKED STUDDED FLOOR -> DEEPSLATE MINECRAFT TEASE (Shot 11) =====
  const teaseGroup = new THREE.Group();
  teaseGroup.visible = false;
  scene.add(teaseGroup);

  const deepFloor = buildStuddedBaseplate({
    cols: 12,
    rows: 12,
    tileSize: 1.0,
    startX: -6,
    startZ: -7,
    yTop: -0.05,
    colors: [0x1e293b, 0x0f172a, 0x334155, 0x1e293b],
    seed: 911,
    withStuds: false,
  });
  const crackLeft = buildStuddedBaseplate({
    cols: 6,
    rows: 10,
    tileSize: 1.0,
    startX: -6,
    startZ: -6,
    yTop: 0.25,
    colors: [0x60a5fa, 0x38bdf8, 0x7dd3fc],
    seed: 31,
    withStuds: true,
  });
  const crackRight = buildStuddedBaseplate({
    cols: 6,
    rows: 10,
    tileSize: 1.0,
    startX: 0,
    startZ: -6,
    yTop: 0.25,
    colors: [0x60a5fa, 0x38bdf8, 0x7dd3fc],
    seed: 32,
    withStuds: true,
  });
  const bannedMob = createBannedSilhouetteCue();
  bannedMob.root.position.set(0, 0, -2.2);
  const teaseHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(34,211,238,0.68)", "rgba(15,23,42,0.08)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  teaseHalo.position.set(0, 2.4, -3.2);
  teaseHalo.scale.set(5.8, 5.8, 1);
  teaseGroup.add(deepFloor, bannedMob.root, teaseHalo, crackLeft, crackRight);

  // ===== 5. ACTORS =====
  const noob = createNoobHustlerRig();
  scene.add(noob.root);

  const bacon = createBaconPartierRig();
  scene.add(bacon.root);

  const crowd = [];
  const crowdSlots = [
    [-2.4, -2.2],
    [-1.1, -3.0],
    [1.3, -2.8],
    [2.5, -2.0],
    [-3.1, -0.8],
    [3.0, -0.9],
  ];
  for (let i = 0; i < crowdSlots.length; i++) {
    const c = createTownCrowdRig(i);
    scene.add(c.root);
    crowd.push(c);
  }

  function resetAll() {
    townGroup.visible = false;
    bedroom.group.visible = false;
    algoGroup.visible = false;
    teaseGroup.visible = false;
    skyPlane.visible = true;
    skyPlane.material.map = partySkyTex;
    skyPlane.material.needsUpdate = true;
    viewPillar.group.visible = false;
    viewPillar.group.position.set(1.25, 0, -1.65);
    viewPillar.group.scale.set(1, 1, 1);
    lonelyHouse.visible = false;
    lonelySpot.visible = false;
    townGate.group.visible = false;
    disco.group.visible = true;
    bedroom.blinds.scale.y = 0.22;
    heart1.visible = false;
    heart2.visible = false;
    waveRing1.visible = false;
    waveRing2.visible = false;
    playBtn.visible = false;
    shatter.group.visible = false;
    basketball.visible = false;
    dribbleSparks.group.visible = false;
    burgerStation.visible = false;
    algoRing.visible = false;
    crackLeft.position.set(0, 0, 0);
    crackRight.position.set(0, 0, 0);
    crackLeft.rotation.set(0, 0, 0);
    crackRight.rotation.set(0, 0, 0);
    bannedMob.root.position.set(0, 0, -2.2);

    noob.reset();
    noob.root.visible = false;
    bacon.reset();
    bacon.root.visible = false;
    crowd.forEach((c) => {
      c.reset();
      c.root.visible = false;
    });

    scene.background = new THREE.Color(0x2d1b4e);
    keyLight.color.setHex(0xfff1d0);
    keyLight.intensity = 1.45;
    keyLight.position.set(4.5, 9.5, 6.5);
    fillLight.color.setHex(0xffd6ec);
    fillLight.groundColor.setHex(0x4a6fa5);
    fillLight.intensity = 0.88;
    rimLight.color.setHex(0xff5ea8);
    rimLight.intensity = 1.9;
    rimLight.position.set(-2.6, 3.6, -2.4);
    roomLampLight.intensity = 0.0;
    camera.fov = 42;
    camera.updateProjectionMatrix();
  }

  function setBedroomMood(isRage = false) {
    bedroom.group.visible = true;
    skyPlane.visible = false;
    scene.background = new THREE.Color(isRage ? 0x1c0b2e : 0x141731);
    keyLight.color.setHex(isRage ? 0xe879f9 : 0xfff1d0);
    keyLight.intensity = isRage ? 1.55 : 0.92;
    keyLight.position.set(0.8, 6.8, 4.2);
    fillLight.color.setHex(isRage ? 0x6d2b8c : 0x4a6fa5);
    fillLight.groundColor.setHex(0x111827);
    fillLight.intensity = 0.62;
    rimLight.color.setHex(isRage ? 0xff2d88 : 0x38bdf8);
    rimLight.intensity = isRage ? 3.2 : 1.7;
    rimLight.position.set(0, 3.2, -2.2);
    roomLampLight.intensity = isRage ? 1.8 : 2.6;
  }

  function activeSceneAt(t) {
    const list = timing.scenes || [];
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (t >= Number(s.start) && t < Number(s.end)) return s;
    }
    return list[list.length - 1] || { id: "s01_town_disco_hook", start: 0, end: 4 };
  }

  function animateDiscoAndCrowd(t, bounceBoost = 1.0, upsideDownIndices = []) {
    disco.ball.rotation.y = t * 1.1;
    disco.beams.rotation.y = t * 0.9;
    crowd.forEach((c, idx) => {
      c.root.visible = true;
      const [sx, sz] = crowdSlots[idx];
      const phase = t * 5.2 + idx * 1.1;
      const hop = Math.abs(Math.sin(phase)) * 0.24 * bounceBoost;
      if (upsideDownIndices.includes(idx)) {
        // Absurd town rule gag: floating upside-down cleanly separated!
        const ux = idx === 0 ? -2.3 : -0.65;
        const uz = idx === 0 ? -1.8 : -3.8;
        c.root.position.set(ux, 3.55 + Math.sin(t * 2.8 + idx) * 0.22, uz);
        c.root.rotation.set(0, Math.sin(t * 1.5 + idx) * 0.4, Math.PI);
      } else {
        c.root.position.set(sx, hop, sz);
        c.root.rotation.set(0, Math.sin(t * 2.0 + idx) * 0.25, 0);
      }
      // Three.js right-handed sign: leftArm (-X) swings outward-up with -Z, rightArm (+X) with +Z
      c.leftArmPivot.rotation.z = -2.35 - Math.sin(phase * 2) * 0.35;
      c.rightArmPivot.rotation.z = 2.35 + Math.sin(phase * 2) * 0.35;
      c.leftLegPivot.rotation.x = Math.sin(phase) * 0.35;
      c.rightLegPivot.rotation.x = -Math.sin(phase) * 0.35;
      c.setExpression("party_hype", 0, blinkAt(t, 3.4, idx * 0.7), 0, t);
    });
  }

  function renderFrame(rawT) {
    const t = clamp(rawT, 0, Number(timing.totalDuration || 41.5));
    resetAll();
    const sc = activeSceneAt(t);
    const sid = sc.id;
    const sStart = Number(sc.start);
    const sEnd = Number(sc.end);
    const sDur = Math.max(0.1, sEnd - sStart);
    const localT = t - sStart;
    const prog = clamp(localT / sDur, 0, 1);

    // ===== SHOT 1: Neon Disco Square -> 0.35s Whip-Zoom -> Bedroom Shadowbox HUSS =====
    if (sid === "s01_town_disco_hook") {
      const slot1 = slots[0] || { start: 2.88, end: 4.5, duration: 1.62 };
      const whipStart = Math.max(1.2, wStart(9, 2.29) - 0.12);
      const whipDur = 0.35;

      if (t < whipStart + whipDur * 0.52) {
        townGroup.visible = true;
        animateDiscoAndCrowd(t, 1.15);

        bacon.root.visible = true;
        const bPhase = t * 6.0;
        bacon.root.position.set(0, Math.abs(Math.sin(bPhase)) * 0.28, -0.55);
        bacon.root.rotation.y = Math.sin(t * 2.5) * 0.32;
        bacon.torsoPivot.rotation.z = Math.sin(bPhase * 0.5) * 0.12;
        bacon.leftArmPivot.rotation.z = -2.45 - Math.sin(bPhase) * 0.32;
        bacon.rightArmPivot.rotation.z = 2.45 + Math.cos(bPhase) * 0.32;
        bacon.leftLegPivot.rotation.x = Math.sin(bPhase) * 0.35;
        bacon.rightLegPivot.rotation.x = -Math.sin(bPhase) * 0.35;
        bacon.setExpression("party_hype", 0, 0, 0, t);

        const whipP = t > whipStart ? easeInOutCubic((t - whipStart) / (whipDur * 0.52)) : 0;
        const camZ = lerp(8.3, 7.2, clamp(t / whipStart, 0, 1)) - whipP * 4.4;
        camera.position.set(Math.sin(t * 1.1) * 0.32, lerp(2.5, 2.25, whipP), camZ);
        camera.fov = 42 + whipP * 14;
        camera.updateProjectionMatrix();
        camera.lookAt(0, 1.9, -1.4);
      } else {
        setBedroomMood(false);
        noob.root.visible = true;
        noob.setGlovesVisible(true);
        noob.root.position.set(0, 0, -0.2);

        const punchPhase = t * 18.0;
        const inHuss = t >= Number(slot1.start) && t <= Number(slot1.end);
        const hPulse = inHuss ? hussBeatPulse(t - Number(slot1.start), Number(slot1.duration)) : 0;
        const isQuoteTown = t >= wStart(9, 2.29) && t <= wEnd(11, 2.83);
        const quoteMouth = isQuoteTown ? 0.35 + 0.45 * Math.abs(Math.sin(t * 22.0)) : 0;

        noob.torsoPivot.rotation.y = Math.sin(punchPhase) * 0.30;
        noob.torsoPivot.rotation.x = 0.14;
        noob.leftArmPivot.rotation.x = -1.35 - Math.max(0, Math.sin(punchPhase)) * 0.65;
        noob.rightArmPivot.rotation.x = -1.35 - Math.max(0, -Math.sin(punchPhase)) * 0.65;
        noob.leftArmPivot.rotation.z = -0.26;
        noob.rightArmPivot.rotation.z = 0.26;
        noob.root.position.y = Math.abs(Math.sin(punchPhase * 0.5)) * 0.14;
        noob.headPivot.rotation.y = -Math.sin(punchPhase) * 0.14;
        noob.setExpression("sweat_grind", inHuss ? hPulse : quoteMouth, 0, (t * 1.4) % 1, t);

        const whipOut = easeOutCubic(clamp((t - (whipStart + whipDur * 0.52)) / 0.22, 0, 1));
        const shake = inHuss ? hPulse * 0.09 : 0;
        camera.position.set(
          Math.sin(t * 62.0) * shake,
          2.08 + Math.cos(t * 54.0) * shake,
          lerp(7.6, 5.9, whipOut) - clamp((t - Number(slot1.start)) * 0.18, 0, 0.3)
        );
        camera.fov = lerp(52, 42, whipOut);
        camera.updateProjectionMatrix();
        camera.lookAt(0, 1.85, -0.2);
      }
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 2: Towering 36M View-Counter Pillar Knocks Bacon's Shades Off =====
    if (sid === "s02_view_counter_pillar") {
      townGroup.visible = true;
      disco.group.visible = false;
      skyPlane.material.map = sunsetSkyTex;
      skyPlane.material.needsUpdate = true;

      // Rise solidly upward from underground (never pancake-squashed!)
      const riseT = clamp((t - (sStart + 0.15)) / 1.55, 0, 1);
      viewPillar.group.visible = true;
      viewPillar.group.position.set(1.05, lerp(-9.8, 0.0, easeOutCubic(riseT)), -1.55);

      bacon.root.visible = true;
      bacon.root.position.set(-1.15, 0, -0.75);
      bacon.root.rotation.y = 0.28;

      const hitT = clamp((t - (sStart + 0.45)) / 1.25, 0, 1);
      if (hitT > 0) {
        bacon.setExpression("shocked_sweat", 0.35, 0, (t * 1.5) % 1, t);
        bacon.torsoPivot.rotation.z = 0.16 * Math.sin(Math.min(1, hitT * 2.5) * Math.PI * 0.5);
        bacon.headPivot.rotation.x = -0.28 * Math.min(1, hitT * 2.0);
        bacon.leftArmPivot.rotation.z = -2.1 - Math.sin(t * 14) * 0.15;
        bacon.rightArmPivot.rotation.z = 2.1 + Math.sin(t * 14) * 0.15;
        bacon.shadesGroup.position.set(-hitT * 2.2, 0.04 + hitT * 3.4 - hitT * hitT * 1.4, 0.49 + hitT * 1.6);
        bacon.shadesGroup.rotation.set(hitT * 8.5, hitT * 6.0, hitT * 5.2);
      } else {
        bacon.setExpression("party_hype", 0, 0, 0, t);
      }

      const shakeAmt = hitT > 0 && hitT < 0.25 ? (1 - hitT / 0.25) * 0.14 : 0;
      camera.position.set(
        Math.sin(t * 68) * shakeAmt,
        lerp(2.5, 5.2, easeInOutCubic(prog)) + Math.cos(t * 59) * shakeAmt,
        lerp(10.0, 12.6, easeOutCubic(prog))
      );
      camera.lookAt(0.0, lerp(2.2, 4.9, easeInOutCubic(prog)), -1.1);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 3: Double-Tap Sound Stuck In Your Head (2 Hearts + Wave Rings) =====
    if (sid === "s03_double_tap_infected") {
      setBedroomMood(false);
      noob.root.visible = true;
      noob.root.position.set(0, 0, -0.1);
      noob.setExpression("headache_infected", 0, 0, (t * 1.1) % 1, t);

      noob.torsoPivot.rotation.z = Math.sin(t * 16) * 0.04;
      noob.headPivot.rotation.z = Math.sin(t * 12) * 0.07;
      // Outward-upward hands clutching sides of head (zero back clipping)
      noob.leftArmPivot.rotation.set(0, 0, -2.18);
      noob.rightArmPivot.rotation.set(0, 0, 2.18);

      waveRing1.visible = true;
      waveRing2.visible = true;
      waveRing1.position.set(0, 2.46, -0.45);
      waveRing1.rotation.set(Math.PI * 0.46, t * 2.2, 0.25);
      waveRing1.scale.setScalar(0.68 + ((t * 1.6) % 1) * 0.45);
      waveRing2.position.set(0, 2.46, -0.45);
      waveRing2.rotation.set(-Math.PI * 0.42, -t * 1.9, -0.25);
      waveRing2.scale.setScalar(0.68 + ((t * 1.6 + 0.5) % 1) * 0.45);

      const tapT = wStart(24, sStart + 0.14);
      const h1p = clamp((t - tapT) / 0.28, 0, 1);
      const h2p = clamp((t - (tapT + 0.20)) / 0.28, 0, 1);
      if (h1p > 0) {
        heart1.visible = true;
        heart1.position.set(-0.72, 3.45 + Math.sin(t * 5) * 0.07, 0.15);
        heart1.scale.setScalar(0.72 * easeOutBack(h1p));
        heart1.rotation.y = Math.sin(t * 3.0) * 0.24;
      }
      if (h2p > 0) {
        heart2.visible = true;
        heart2.position.set(0.72, 3.55 + Math.cos(t * 5.2) * 0.07, 0.2);
        heart2.scale.setScalar(0.64 * easeOutBack(h2p));
        heart2.rotation.y = -Math.sin(t * 3.2) * 0.24;
      }

      // Framed cleanly for 9:16 horizontal FOV so both hearts stay inside frame!
      camera.position.set(Math.sin(t * 0.9) * 0.10, 2.55, lerp(6.9, 6.2, prog));
      camera.lookAt(0, 2.42, 0);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 4: Green PLAY Icon Drops & Shatters Into Plastic Studs =====
    if (sid === "s04_play_button_shatter") {
      setBedroomMood(false);
      const hitAt = wStart(38, sStart + 1.15);
      const dt = t - hitAt;
      noob.root.visible = true;
      noob.root.position.set(-0.88, 0, -0.25);
      noob.root.rotation.y = 0.28;

      if (dt < 0) {
        const drop = easeOutBack(clamp(localT / 0.45, 0, 1));
        playBtn.visible = true;
        playBtn.position.set(0.82, lerp(4.6, 1.55, drop), 0.2);
        playBtn.rotation.y = Math.sin(t * 2.1) * 0.22;
        noob.rightArmPivot.rotation.set(-0.65 * clamp((localT - 0.4) / 0.4, 0, 1), 0, 0.85 * clamp((localT - 0.4) / 0.4, 0, 1));
        noob.setExpression("deadpan", 0, blinkAt(t), 0, t);
      } else {
        shatter.group.visible = true;
        shatter.group.position.set(0.82, 1.55, 0.2);
        shatter.shards.forEach((sh) => {
          const yRaw = sh.vy * dt - 6.8 * dt * dt;
          const y = Math.max(-1.42, yRaw);
          sh.mesh.position.set(sh.vx * dt, y, sh.vz * dt);
          sh.mesh.rotation.set(sh.rx * dt, sh.ry * dt, sh.rz * dt);
        });
        noob.leftArmPivot.rotation.z = -2.1;
        noob.rightArmPivot.rotation.z = 2.1;
        noob.torsoPivot.rotation.x = -0.14;
        noob.setExpression("shocked_sweat", 0, 0, (t * 1.4) % 1, t);
      }

      const shAmp = dt >= 0 && dt < 0.28 ? (1 - dt / 0.28) * 0.14 : 0;
      camera.position.set(Math.sin(t * 64) * shAmp, lerp(2.35, 2.05, prog) + Math.cos(t * 58) * shAmp, lerp(9.2, 8.2, prog));
      camera.lookAt(0.0, 1.75, 0);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 5: Overhead Diorama Pan (Upside-down rule + 1 dark spotlight house) =====
    if (sid === "s05_diorama_town_pan") {
      townGroup.visible = true;
      lonelyHouse.visible = true;
      lonelySpot.visible = true;
      animateDiscoAndCrowd(t, 1.0, [0, 3]);
      bacon.root.visible = true;
      bacon.root.position.set(-0.9, Math.abs(Math.sin(t * 5.2)) * 0.22, -0.4);
      bacon.leftArmPivot.rotation.z = -2.35;
      bacon.rightArmPivot.rotation.z = 2.35;
      bacon.setExpression("party_hype", 0, 0, 0, t);

      const focusLonely = easeInOutCubic(clamp((prog - 0.56) / 0.35, 0, 1));
      camera.position.set(lerp(-3.2, 2.1, prog), lerp(7.4, 5.8, focusLonely), lerp(11.6, 9.8, focusLonely));
      camera.lookAt(lerp(-0.4, 1.5, focusLonely), 1.45, lerp(-2.6, -2.0, focusLonely));
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 6: Raving Crowd -> Hard Cut on "partying except me" (w71) Behind Blinds =====
    if (sid === "s06_party_vs_blinds") {
      const splitT = wStart(71, sEnd - 0.95);
      if (t < splitT) {
        townGroup.visible = true;
        animateDiscoAndCrowd(t, 1.25);
        bacon.root.visible = true;
        bacon.root.position.set(0, Math.abs(Math.sin(t * 6.5)) * 0.28, -0.45);
        bacon.leftArmPivot.rotation.z = -2.45 - Math.sin(t * 9) * 0.3;
        bacon.rightArmPivot.rotation.z = 2.45 + Math.sin(t * 9) * 0.3;
        bacon.setExpression("party_hype", 0, 0, 0, t);
        camera.position.set(Math.sin(t * 1.4) * 0.55, 2.55, lerp(8.5, 7.8, clamp(localT / 1.8, 0, 1)));
        camera.lookAt(0, 1.85, -1.8);
      } else {
        setBedroomMood(false);
        bedroom.blinds.scale.y = 0.88;
        noob.root.visible = true;
        noob.root.position.set(0, 0, -0.35);
        noob.leftArmPivot.rotation.z = -0.14;
        noob.rightArmPivot.rotation.z = 0.14;
        const isExceptMe = t >= wStart(72, splitT + 0.3);
        const quoteMouth = isExceptMe ? 0.35 + 0.45 * Math.abs(Math.sin(t * 20)) : 0;
        noob.setExpression(isExceptMe ? "deadpan" : "sweat_grind", quoteMouth, 0, (t * 1.2) % 1, t);
        noob.headPivot.rotation.z = -0.05;
        camera.position.set(0, 2.38, lerp(5.8, 5.2, clamp((t - splitT) / 0.8, 0, 1)));
        camera.lookAt(0, 2.32, -0.35);
      }
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 7: Speed-Dribble Sparks Montage -> Snap Cut Burger-Mountain Wrapping =====
    if (sid === "s07_dribble_burger_montage") {
      setBedroomMood(false);
      noob.root.visible = true;
      const burgerT = wStart(87, sStart + sDur * 0.80);

      if (t < burgerT) {
        noob.root.position.set(-0.78, 0, -0.2);
        noob.torsoPivot.rotation.x = 0.22;
        noob.torsoPivot.rotation.z = Math.sin(t * 18) * 0.05;
        noob.setExpression("sweat_grind", 0, 0, (t * 2.2) % 1, t);

        const cycle = (t * 6.5) % 1;
        const height = Math.abs(Math.sin(cycle * Math.PI));
        basketball.visible = true;
        basketball.position.set(0.75, 0.42 + height * 1.25, 0.2);
        const sq = height < 0.12 ? 1.25 : 1.0;
        basketball.scale.set(sq, 1 / sq, sq);
        basketball.rotation.x = t * 18;
        noob.rightArmPivot.rotation.x = -1.05 + height * 0.55;
        noob.rightArmPivot.rotation.z = 0.28;

        dribbleSparks.group.visible = true;
        dribbleSparks.group.position.set(0.75, 0.12, 0.2);
        const burst = (cycle + 0.04) % 1;
        dribbleSparks.items.forEach((it) => {
          const r = burst * it.speed * 0.9;
          it.mesh.position.set(Math.cos(it.angle) * r, burst * it.up * 0.7 - burst * burst * 0.9, Math.sin(it.angle) * r);
          it.mesh.scale.setScalar(Math.max(0.01, 1 - burst * 1.4));
        });

        camera.position.set(lerp(-0.15, 0.2, clamp(localT / 2.8, 0, 1)), 2.05, lerp(8.3, 7.4, clamp(localT / 2.8, 0, 1)));
        camera.lookAt(0.05, 1.55, 0.05);
      } else {
        noob.root.position.set(-0.78, 0, -0.35);
        noob.torsoPivot.rotation.x = 0.16;
        noob.leftArmPivot.rotation.x = -1.3 + Math.sin(t * 28) * 0.32;
        noob.rightArmPivot.rotation.x = -1.3 - Math.sin(t * 28) * 0.32;
        noob.leftArmPivot.rotation.z = -0.25;
        noob.rightArmPivot.rotation.z = 0.25;
        noob.setExpression("sweat_grind", 0, 0, (t * 2.5) % 1, t);

        burgerStation.visible = true;
        const bt = clamp((t - burgerT) / 0.85, 0, 1);
        mountainBurgers.forEach((b, idx) => {
          const appear = clamp((bt * mountainBurgers.length - idx * 0.65) * 1.4, 0, 1);
          b.visible = appear > 0.01;
          b.scale.setScalar(easeOutBack(appear));
        });

        camera.position.set(0.2, 2.35, lerp(8.1, 7.3, bt));
        camera.lookAt(0.15, 1.75, 0.0);
      }
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 8 CLIMAX: Rage-Purple Crash-Zoom + Ear Steam + 0.35s Heavy Shake =====
    if (sid === "s08_huss_rage_peak") {
      setBedroomMood(true);
      const slot2 = slots[1] || { start: sStart + 0.59, end: sEnd, duration: 1.62 };
      const inHuss = t >= Number(slot2.start) && t <= Number(slot2.end);
      const hPulse = inHuss ? hussBeatPulse(t - Number(slot2.start), Number(slot2.duration)) : 0;

      noob.root.visible = true;
      noob.setGlovesVisible(true);
      noob.root.position.set(0, 0, -0.1);
      noob.setExpression("rage_purple_steam", inHuss ? hPulse : 0.25, 0, (t * 2.4) % 1, t);

      noob.torsoPivot.rotation.x = 0.14;
      noob.torsoPivot.rotation.z = Math.sin(t * 36) * 0.05;
      // Wide angry shaking outward gloves (zero chin clipping!)
      noob.leftArmPivot.rotation.set(-0.65 + hPulse * 0.25, 0, -1.35 - hPulse * 0.22);
      noob.rightArmPivot.rotation.set(-0.65 + hPulse * 0.25, 0, 1.35 + hPulse * 0.22);
      noob.earSteam.visible = true;
      const steamScale = 0.85 + Math.sin(t * 24) * 0.18 + hPulse * 0.25;
      noob.earSteam.scale.set(steamScale, steamScale, steamScale);

      const crashP = easeOutCubic(clamp(localT / 0.33, 0, 1));
      const shakeT = t >= Number(slot2.start) ? t - Number(slot2.start) : -1;
      const shakeDecay = shakeT >= 0 && shakeT < 0.35 ? 1 - shakeT / 0.35 : 0;
      const amp = shakeDecay * 0.18 + (inHuss ? 0.045 * hPulse : 0);

      camera.position.set(
        Math.sin(t * 78) * amp,
        lerp(2.35, 2.42, crashP) + Math.cos(t * 67) * amp,
        lerp(7.1, 5.75, crashP) - prog * 0.2
      );
      camera.fov = lerp(42, 38, crashP);
      camera.updateProjectionMatrix();
      camera.lookAt(0, 2.28, 0);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 9: Slam-Together 3D Algorithm Collage (Staggered Depth, Clean Above Captions) =====
    if (sid === "s09_algorithm_collage") {
      skyPlane.material.map = partySkyTex;
      algoGroup.visible = true;
      scene.background = new THREE.Color(0x1f1147);

      const slamT = wStart(100, sStart + 2.2);
      const launchT = wStart(105, sStart + 3.6);
      const slamP = easeInOutCubic(clamp((t - (slamT - 0.5)) / 0.6, 0, 1));
      const launchP = easeOutCubic(clamp((t - launchT) / 1.1, 0, 1));

      algoGlove.position.set(lerp(-1.65, -0.72, slamP), 2.85 + Math.sin(t * 3.5) * 0.12, -1.0);
      algoGlove.rotation.set(0.15, lerp(0.55, 0.25, slamP), Math.sin(t * 4) * 0.12);

      algoNote.position.set(lerp(1.65, 0.78, slamP), 2.9 + Math.cos(t * 3.5) * 0.12, -1.45);
      algoNote.rotation.set(0, lerp(-0.4, -0.15, slamP), Math.sin(t * 2.5) * 0.1);

      algoRing.visible = slamP > 0.72;
      if (algoRing.visible) {
        const rp = clamp((t - slamT) / 0.85, 0, 1);
        algoRing.position.set(0, 2.85, -1.9);
        algoRing.scale.setScalar(0.55 + rp * 1.9);
      }

      algoArrow.position.set(0, lerp(1.75, 5.4, launchP) + (launchP === 0 ? Math.sin(t * 4) * 0.08 : 0), -2.25);
      algoArrow.scale.setScalar(0.68 + clamp(slamP, 0, 1) * 0.45);

      const shakeA = t >= launchT && t < launchT + 0.30 ? (1 - (t - launchT) / 0.30) * 0.12 : 0;
      camera.position.set(Math.sin(prog * 1.1) * 1.0 + Math.sin(t * 65) * shakeA, lerp(2.6, 3.3, launchP), lerp(9.4, 8.1, prog));
      camera.lookAt(0, lerp(2.6, 3.1, launchP), -1.6);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 10: Sunlit Pastel Town Gate CTA (Warm Grin + Blank Arch, Full Framing) =====
    if (sid === "s10_blank_gate_cta") {
      townGroup.visible = true;
      disco.group.visible = false;
      townGate.group.visible = true;
      townGate.group.position.set(0.95, 0, -2.5);
      townGate.sL.rotation.y = t * 2.4;
      townGate.sR.rotation.y = -t * 2.4;
      townGate.sL.position.y = 4.7 + Math.sin(t * 3.8) * 0.14;
      townGate.sR.position.y = 4.7 + Math.cos(t * 3.8) * 0.14;

      noob.root.visible = true;
      noob.root.position.set(-1.15, 0, -0.35);
      noob.root.rotation.y = 0.22;
      const wipe = localT < 0.7;
      if (wipe) {
        noob.rightArmPivot.rotation.set(-1.6, 0, 0.45 + Math.sin(t * 14) * 0.18);
      } else {
        // Points cleanly OUTWARD (+Z rotation) toward the glowing blank town-gate arch!
        noob.rightArmPivot.rotation.set(-0.15, 0, 1.38);
      }
      noob.leftArmPivot.rotation.z = -0.22;
      noob.setExpression("warm_grin", 0, blinkAt(t), 0, t);

      camera.position.set(lerp(-0.55, 0.55, prog), 2.55, lerp(11.6, 10.6, prog));
      camera.lookAt(0.0, 2.25, -1.2);
      renderer.render(scene, camera);
      return;
    }

    // ===== SHOT 11: Cracking Toy-Town Floor -> Deepslate Banned Mob Eyes Zoom =====
    skyPlane.visible = false;
    teaseGroup.visible = true;
    scene.background = new THREE.Color(0x040710);
    keyLight.intensity = 0.22;
    fillLight.intensity = 0.18;
    rimLight.color.setHex(0x22d3ee);
    rimLight.intensity = 2.6;

    const crackP = easeInOutCubic(clamp((localT - 0.18) / 0.8, 0, 1));
    crackLeft.position.set(-crackP * 5.2, -crackP * 0.35, 0);
    crackLeft.rotation.z = crackP * 0.28;
    crackRight.position.set(crackP * 5.2, -crackP * 0.35, 0);
    crackRight.rotation.z = -crackP * 0.28;

    bannedMob.root.position.set(0, lerp(-1.8, 0.0, easeOutCubic(clamp(localT / 0.9, 0, 1))), -2.2);
    // Flicker emissive eyes & rim ONLY (never root.visible = false!)
    const flicker = Math.sin(t * 28) > -0.25 ? 1.0 : 0.28;
    bannedMob.eyeMat.color.setRGB(0.13 * flicker, 0.83 * flicker, 0.93 * flicker);
    bannedMob.rimMat.color.setRGB(0.08 * flicker, 0.65 * flicker, 0.82 * flicker);

    const eyeZoom = easeInOutCubic(clamp((localT - 1.35) / 1.9, 0, 1));
    camera.position.set(0, lerp(2.35, 2.55, eyeZoom), lerp(7.0, 2.05, eyeZoom));
    camera.lookAt(0, 2.52, -2.2);
    renderer.render(scene, camera);
  }

  return { renderFrame, scene, camera, renderer };
}
