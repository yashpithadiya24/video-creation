// Deterministic Three.js Cel-Shaded Roblox Toy-Town Engine
// Prototype focuses on Clip 1 (s01-s03) + Climax (s08) with clean non-blank staging on remaining beats.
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
  buildHeartIcon,
  buildSoundWaveRing,
  buildBasketballProp,
  buildBurgerProp,
  buildPlayTriangleButton,
  buildTownGateArch,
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

// 6-beat rhythmic pulse helper matching [SFX:HUSS] (3 beats + short pause + 3 beats)
function hussBeatPulse(localT, dur) {
  const p = clamp(localT / Math.max(0.1, dur), 0, 1);
  const centers = [0.08, 0.23, 0.38, 0.62, 0.77, 0.92];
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

  // Build scene & word lookup tables (100% data-driven from timing.json / words.json)
  const scMap = {};
  (timing.scenes || []).forEach((s) => {
    scMap[s.id] = s;
  });
  const slots = Array.isArray(timing.sfxSlots) ? timing.sfxSlots : [];
  const wStart = (idx, fallback) => (words[idx] ? Number(words[idx].start) : fallback);
  const wEnd = (idx, fallback) => (words[idx] ? Number(words[idx].end) : fallback);

  // 3-Point Cel Lighting (warm key + cool sky fill + colored rim)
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

  // Sky backdrops (CPU-safe textured planes instead of heavy sky shaders)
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

  // Pastel toy-town plaza houses flanking the neon disco square (zero text!)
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

  townGroup.add(houseL, houseR, clubCenter);

  // Disco ball hanging high over square
  const disco = buildDiscoBall();
  disco.group.position.set(0, 4.9, -1.6);
  townGroup.add(disco.group);

  // Towering 3D toy-block view-counter pillar (Shot 2)
  const viewPillar = buildViewCounterPillar();
  viewPillar.group.position.set(1.25, 0, -1.65);
  viewPillar.group.visible = false;
  townGroup.add(viewPillar.group);

  // Blank town-gate arch (Shot 10 CTA)
  const townGate = buildTownGateArch();
  townGate.position.set(1.35, 0, -2.5);
  townGate.visible = false;
  townGroup.add(townGate);

  // ===== 2. LONELY MOODY BEDROOM (Shots 1B, 3, 4, 6B, 7, 8) =====
  const bedroom = buildBedroomSet();
  bedroom.group.visible = false;
  scene.add(bedroom.group);

  // Shot 3: 2 floating red hearts + orbiting sound wave rings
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

  // Shot 4/7 props inside bedroom
  const playBtn = buildPlayTriangleButton();
  playBtn.visible = false;
  bedroom.group.add(playBtn);

  const basketball = buildBasketballProp();
  basketball.visible = false;
  bedroom.group.add(basketball);

  const burgerStack = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const b = buildBurgerProp();
    b.position.set((i % 2) * 0.14 - 0.07, i * 0.44, 0);
    burgerStack.add(b);
  }
  burgerStack.visible = false;
  bedroom.group.add(burgerStack);

  // ===== 3. NEON ALGORITHM COLLAGE STAGE (Shot 9) =====
  const algoGroup = new THREE.Group();
  algoGroup.visible = false;
  scene.add(algoGroup);

  const algoGlove = createInkedToyBox([1.1, 1.0, 1.0], 0xef4444, 1.07);
  algoGlove.group.position.set(-1.3, 2.2, -1.0);
  const algoNoteRing = buildSoundWaveRing(0x38bdf8);
  algoNoteRing.position.set(1.2, 2.2, -1.2);
  algoNoteRing.scale.setScalar(0.85);
  const algoArrow = createInkedToyBox([0.65, 2.4, 0.45], 0xfacc15, 1.06, {
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
  });
  algoArrow.group.position.set(0, 1.8, -1.8);
  const algoHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(255,94,168,0.8)", "rgba(56,189,248,0.28)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  algoHalo.position.set(0, 2.2, -2.6);
  algoHalo.scale.set(7.5, 7.5, 1);
  algoGroup.add(algoGlove.group, algoNoteRing, algoArrow.group, algoHalo);

  // ===== 4. DEEPSLATE MINECRAFT TEASE STAGE (Shot 11) =====
  const teaseGroup = new THREE.Group();
  teaseGroup.visible = false;
  scene.add(teaseGroup);

  const deepFloor = buildStuddedBaseplate({
    cols: 12,
    rows: 12,
    tileSize: 1.0,
    startX: -6,
    startZ: -7,
    yTop: 0,
    colors: [0x1e293b, 0x0f172a, 0x334155, 0x1e293b],
    seed: 911,
    withStuds: false,
  });
  const bannedMob = createBannedSilhouetteCue();
  bannedMob.root.position.set(0, 0, -2.2);
  const teaseHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(34,211,238,0.65)", "rgba(15,23,42,0.1)"),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  );
  teaseHalo.position.set(0, 2.4, -3.2);
  teaseHalo.scale.set(5.5, 5.5, 1);
  teaseGroup.add(deepFloor, bannedMob.root, teaseHalo);

  // ===== 5. ACTORS (Isolated Roblox R6 Toy Rigs) =====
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
    viewPillar.group.scale.set(1, 1, 1);
    townGate.visible = false;
    disco.group.visible = true;
    bedroom.blinds.scale.y = 0.22;
    heart1.visible = false;
    heart2.visible = false;
    waveRing1.visible = false;
    waveRing2.visible = false;
    playBtn.visible = false;
    basketball.visible = false;
    burgerStack.visible = false;

    noob.reset();
    noob.root.visible = false;
    bacon.reset();
    bacon.root.visible = false;
    crowd.forEach((c) => {
      c.reset();
      c.root.visible = false;
    });

    // Default warm-party lighting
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

  function animateDiscoAndCrowd(t, bounceBoost = 1.0) {
    disco.ball.rotation.y = t * 1.1;
    disco.beams.rotation.y = t * 0.9;
    crowd.forEach((c, idx) => {
      c.root.visible = true;
      const [sx, sz] = crowdSlots[idx];
      const phase = t * 5.2 + idx * 1.1;
      const hop = Math.abs(Math.sin(phase)) * 0.24 * bounceBoost;
      c.root.position.set(sx, hop, sz);
      c.root.rotation.y = Math.sin(t * 2.0 + idx) * 0.25;
      c.leftArmPivot.rotation.z = 2.5 + Math.sin(phase * 2) * 0.45;
      c.rightArmPivot.rotation.z = -2.5 - Math.sin(phase * 2) * 0.45;
      c.leftLegPivot.rotation.x = Math.sin(phase) * 0.35;
      c.rightLegPivot.rotation.x = -Math.sin(phase) * 0.35;
      c.setExpression("party_hype", 0, blinkAt(t, 3.4, idx * 0.7), 0, t);
    });
  }

  function renderFrame(rawT) {
    const t = clamp(rawT, 0, Number(timing.totalDuration || 41.088));
    resetAll();
    const sc = activeSceneAt(t);
    const sid = sc.id;
    const sStart = Number(sc.start);
    const sEnd = Number(sc.end);
    const sDur = Math.max(0.1, sEnd - sStart);
    const localT = t - sStart;
    const prog = clamp(localT / sDur, 0, 1);

    // ===== CLIP 1, SHOT 1: Neon Disco Square -> 0.35s Whip-Zoom -> Bedroom Shadowbox HUSS =====
    if (sid === "s01_town_disco_hook") {
      const slot1 = slots[0] || { start: 2.88, end: 4.272, duration: 1.392 };
      const whipStart = Math.max(1.2, wStart(9, 2.29) - 0.12);
      const whipDur = 0.35;

      if (t < whipStart + whipDur * 0.52) {
        // Exterior vibrant neon toy-town party (Frame 0 full brightness, mid-action!)
        townGroup.visible = true;
        animateDiscoAndCrowd(t, 1.15);

        bacon.root.visible = true;
        const bPhase = t * 6.0;
        bacon.root.position.set(0, Math.abs(Math.sin(bPhase)) * 0.28, -0.55);
        bacon.root.rotation.y = Math.sin(t * 2.5) * 0.32;
        bacon.torsoPivot.rotation.z = Math.sin(bPhase * 0.5) * 0.12;
        bacon.leftArmPivot.rotation.z = 2.6 + Math.sin(bPhase) * 0.4;
        bacon.rightArmPivot.rotation.z = -2.4 + Math.cos(bPhase) * 0.4;
        bacon.leftLegPivot.rotation.x = Math.sin(bPhase) * 0.35;
        bacon.rightLegPivot.rotation.x = -Math.sin(bPhase) * 0.35;
        bacon.setExpression("party_hype", 0, 0, 0, t);

        // Continuous push + fast whip-zoom dive into club window
        const whipP = t > whipStart ? easeInOutCubic((t - whipStart) / (whipDur * 0.52)) : 0;
        const camZ = lerp(7.3, 6.45, clamp(t / whipStart, 0, 1)) - whipP * 4.4;
        const camY = lerp(2.45, 2.25, whipP);
        camera.position.set(Math.sin(t * 1.1) * 0.35, camY, camZ);
        camera.fov = 42 + whipP * 14;
        camera.updateProjectionMatrix();
        camera.lookAt(0, 1.9, -1.6);
      } else {
        // Bedroom moody spotlight: Noob Hustler furiously shadowboxing on "In this town," [SFX:HUSS]
        setBedroomMood(false);
        noob.root.visible = true;
        noob.setGlovesVisible(true);
        noob.root.position.set(0, 0, -0.2);

        const punchPhase = t * 18.0;
        const inHuss = t >= Number(slot1.start) && t <= Number(slot1.end);
        const hPulse = inHuss ? hussBeatPulse(t - Number(slot1.start), Number(slot1.duration)) : 0;
        const isQuoteTown = t >= wStart(9, 2.29) && t <= wEnd(11, 2.83);
        const quoteMouth = isQuoteTown ? 0.35 + 0.45 * Math.abs(Math.sin(t * 22.0)) : 0;
        const mouthOpen = inHuss ? hPulse : quoteMouth;

        noob.torsoPivot.rotation.y = Math.sin(punchPhase) * 0.32;
        noob.torsoPivot.rotation.x = 0.14;
        noob.leftArmPivot.rotation.x = -1.45 - Math.max(0, Math.sin(punchPhase)) * 0.75;
        noob.rightArmPivot.rotation.x = -1.45 - Math.max(0, -Math.sin(punchPhase)) * 0.75;
        noob.leftArmPivot.rotation.z = 0.18;
        noob.rightArmPivot.rotation.z = -0.18;
        noob.root.position.y = Math.abs(Math.sin(punchPhase * 0.5)) * 0.14;
        noob.headPivot.rotation.y = -Math.sin(punchPhase) * 0.16;
        noob.setExpression("sweat_grind", mouthOpen, 0, (t * 1.4) % 1, t);

        const whipOut = easeOutCubic(clamp((t - (whipStart + whipDur * 0.52)) / 0.22, 0, 1));
        const shake = inHuss ? hPulse * 0.10 : 0;
        const sx = Math.sin(t * 62.0) * shake;
        const sy = Math.cos(t * 54.0) * shake;
        const pushZ = lerp(6.8, 4.95, whipOut) - clamp((t - Number(slot1.start)) * 0.18, 0, 0.3);
        camera.position.set(sx, 2.05 + sy, pushZ);
        camera.fov = lerp(54, 42, whipOut);
        camera.updateProjectionMatrix();
        camera.lookAt(0, 1.85, -0.2);
      }
      renderer.render(scene, camera);
      return;
    }

    // ===== CLIP 1, SHOT 2: Towering 36M View-Counter Pillar Knocks Bacon's Shades Off =====
    if (sid === "s02_view_counter_pillar") {
      townGroup.visible = true;
      disco.group.visible = false;
      skyPlane.material.map = sunsetSkyTex;
      skyPlane.material.needsUpdate = true;

      // Towering pillar shoots up starting around "pulled"
      const riseT = clamp((t - (sStart + 0.35)) / 1.45, 0, 1);
      const riseScale = Math.max(0.06, easeOutBack(riseT));
      viewPillar.group.visible = true;
      viewPillar.group.scale.set(1, riseScale, 1);

      bacon.root.visible = true;
      bacon.root.position.set(-1.35, 0, -0.75);
      bacon.root.rotation.y = 0.28;

      const hitT = clamp((t - (sStart + 0.65)) / 1.15, 0, 1);
      if (hitT > 0) {
        bacon.setExpression("shocked_sweat", 0.35, 0, (t * 1.5) % 1, t);
        bacon.torsoPivot.rotation.z = 0.22 * Math.sin(Math.min(1, hitT * 2.5) * Math.PI * 0.5);
        bacon.headPivot.rotation.x = -0.35 * Math.min(1, hitT * 2.0);
        bacon.leftArmPivot.rotation.z = 1.9 + Math.sin(t * 14) * 0.15;
        bacon.rightArmPivot.rotation.z = -1.9 - Math.sin(t * 14) * 0.15;
        // Shades fly off spinning upward!
        bacon.shadesGroup.position.set(-hitT * 2.4, 0.04 + hitT * 3.8 - hitT * hitT * 1.6, 0.49 + hitT * 1.8);
        bacon.shadesGroup.rotation.set(hitT * 8.5, hitT * 6.0, hitT * 5.2);
      } else {
        bacon.setExpression("party_hype", 0, 0, 0, t);
      }

      // Micro-shake on pillar launch + fast upward tilt following the rising bar
      const shakeAmt = hitT > 0 && hitT < 0.25 ? (1 - hitT / 0.25) * 0.14 : 0;
      const sx = Math.sin(t * 68) * shakeAmt;
      const sy = Math.cos(t * 59) * shakeAmt;
      const camLift = lerp(2.1, 6.2, easeInOutCubic(prog));
      const lookY = lerp(2.0, 5.8, easeInOutCubic(prog));
      camera.position.set(-0.2 + sx, camLift + sy, lerp(7.8, 9.8, easeOutCubic(prog)));
      camera.lookAt(0.15, lookY, -1.2);
      renderer.render(scene, camera);
      return;
    }

    // ===== CLIP 1, SHOT 3: Double-Tap Sound Stuck In Your Head (2 Hearts + Wave Rings) =====
    if (sid === "s03_double_tap_infected") {
      setBedroomMood(false);
      noob.root.visible = true;
      noob.root.position.set(0, 0, -0.1);
      noob.setExpression("headache_infected", 0, 0, (t * 1.1) % 1, t);

      // Hands clutching both sides of head + trembling bob
      noob.torsoPivot.rotation.z = Math.sin(t * 16) * 0.045;
      noob.headPivot.rotation.z = Math.sin(t * 12) * 0.08;
      noob.leftArmPivot.rotation.set(-0.6, 0, 2.35);
      noob.rightArmPivot.rotation.set(-0.6, 0, -2.35);

      // Glowing musical sound wave rings pulsing & orbiting head
      waveRing1.visible = true;
      waveRing2.visible = true;
      const r1 = 0.72 + ((t * 1.6) % 1) * 0.65;
      const r2 = 0.72 + ((t * 1.6 + 0.5) % 1) * 0.65;
      waveRing1.position.set(0, 2.42, -0.1);
      waveRing1.rotation.set(Math.PI * 0.42, t * 2.2, 0.35);
      waveRing1.scale.setScalar(r1);
      waveRing2.position.set(0, 2.42, -0.1);
      waveRing2.rotation.set(-Math.PI * 0.38, -t * 1.9, -0.4);
      waveRing2.scale.setScalar(r2);

      // 2 chunky cartoon red hearts pop cleanly above head right on "double-tap"
      const tapT = wStart(24, sStart + 0.14);
      const h1p = clamp((t - tapT) / 0.28, 0, 1);
      const h2p = clamp((t - (tapT + 0.20)) / 0.28, 0, 1);
      if (h1p > 0) {
        heart1.visible = true;
        heart1.position.set(-0.82, 3.35 + Math.sin(t * 5) * 0.08, 0.2);
        heart1.scale.setScalar(0.92 * easeOutBack(h1p));
        heart1.rotation.y = Math.sin(t * 3.0) * 0.28;
      }
      if (h2p > 0) {
        heart2.visible = true;
        heart2.position.set(0.84, 3.55 + Math.cos(t * 5.2) * 0.08, 0.3);
        heart2.scale.setScalar(0.82 * easeOutBack(h2p));
        heart2.rotation.y = -Math.sin(t * 3.2) * 0.28;
      }

      // Smooth 1.00 -> 1.06 close-up push
      camera.position.set(Math.sin(t * 0.9) * 0.12, 2.55, lerp(5.1, 4.45, prog));
      camera.lookAt(0, 2.38, 0);
      renderer.render(scene, camera);
      return;
    }

    // ===== CLIMAX SHOT 8: Rage-Purple Crash-Zoom + Ear Steam + Heavy 0.35s Shake =====
    if (sid === "s08_huss_rage_peak") {
      setBedroomMood(true);
      const slot2 = slots[1] || { start: sStart + 0.59, end: sEnd, duration: 1.392 };
      const inHuss = t >= Number(slot2.start) && t <= Number(slot2.end);
      const hPulse = inHuss ? hussBeatPulse(t - Number(slot2.start), Number(slot2.duration)) : 0;

      noob.root.visible = true;
      noob.setGlovesVisible(true);
      noob.root.position.set(0, 0, -0.1);
      noob.setExpression("rage_purple_steam", inHuss ? hPulse : 0.25, 0, (t * 2.4) % 1, t);

      // Violent rage shaking posture + ear steam clouds pulsing outward
      noob.torsoPivot.rotation.x = 0.16;
      noob.torsoPivot.rotation.z = Math.sin(t * 36) * 0.06;
      noob.leftArmPivot.rotation.set(-1.35 + hPulse * 0.4, 0, 0.55 + hPulse * 0.35);
      noob.rightArmPivot.rotation.set(-1.35 + hPulse * 0.4, 0, -0.55 - hPulse * 0.35);
      noob.earSteam.visible = true;
      const steamScale = 0.85 + Math.sin(t * 24) * 0.22 + hPulse * 0.35;
      noob.earSteam.scale.set(steamScale, steamScale, steamScale);

      // 0.33s crash-zoom straight onto face + 0.35s heavy damped impact shake
      const crashP = easeOutCubic(clamp(localT / 0.33, 0, 1));
      const shakeDur = 0.35;
      const shakeT = t >= Number(slot2.start) ? t - Number(slot2.start) : -1;
      const shakeDecay = shakeT >= 0 && shakeT < shakeDur ? 1 - shakeT / shakeDur : 0;
      const microShake = inHuss ? 0.055 * hPulse : 0;
      const amp = shakeDecay * 0.22 + microShake;
      const sx = Math.sin(t * 78) * amp;
      const sy = Math.cos(t * 67) * amp;

      camera.position.set(sx, lerp(2.35, 2.42, crashP) + sy, lerp(5.4, 3.15, crashP) - prog * 0.2);
      camera.fov = lerp(42, 36, crashP);
      camera.updateProjectionMatrix();
      camera.lookAt(0, 2.34, 0);
      renderer.render(scene, camera);
      return;
    }

    // ===== CLEAN NON-BLANK STAGING FOR REMAINING SHOTS (Full choreography after "Go") =====
    if (sid === "s04_play_button_shatter") {
      setBedroomMood(false);
      noob.root.visible = true;
      noob.root.position.set(-0.9, 0, -0.2);
      noob.root.rotation.y = 0.24;
      noob.setExpression("deadpan", 0, blinkAt(t), 0, t);
      playBtn.visible = true;
      const drop = easeOutBack(clamp(localT / 0.55, 0, 1));
      playBtn.position.set(0.95, lerp(4.2, 1.55, drop) + Math.sin(t * 3) * 0.08, 0.2);
      playBtn.rotation.y = Math.sin(t * 1.4) * 0.25;
      camera.position.set(0, 2.25, lerp(6.8, 6.2, prog));
      camera.lookAt(0, 1.85, 0);
    } else if (sid === "s05_diorama_town_pan") {
      townGroup.visible = true;
      animateDiscoAndCrowd(t, 0.9);
      camera.position.set(lerp(-3.8, 3.8, prog), 6.2, 9.2);
      camera.lookAt(0, 1.2, -3.2);
    } else if (sid === "s06_party_vs_blinds") {
      const splitT = wStart(70, sStart + 1.1);
      if (t < splitT) {
        townGroup.visible = true;
        animateDiscoAndCrowd(t, 1.2);
        camera.position.set(Math.sin(t * 1.4) * 0.6, 2.6, 7.6);
        camera.lookAt(0, 1.8, -2.0);
      } else {
        setBedroomMood(false);
        bedroom.blinds.scale.y = 1.0;
        noob.root.visible = true;
        noob.root.position.set(0, 0, -0.4);
        const quoteMouth = 0.35 + 0.45 * Math.abs(Math.sin(t * 18));
        noob.setExpression("deadpan", quoteMouth, 0, 0, t);
        camera.position.set(0, 2.35, lerp(5.4, 4.9, clamp((t - splitT) / 1.5, 0, 1)));
        camera.lookAt(0, 2.25, -0.4);
      }
    } else if (sid === "s07_dribble_burger_montage") {
      setBedroomMood(false);
      noob.root.visible = true;
      noob.root.position.set(-0.6, 0, -0.2);
      const burgerT = wStart(88, sStart + 3.2);
      noob.setExpression("sweat_grind", 0, 0, (t * 1.5) % 1, t);
      if (t < burgerT) {
        basketball.visible = true;
        const b = Math.abs(Math.sin(t * 14));
        basketball.position.set(0.95, 0.42 + b * 1.15, 0.15);
        basketball.rotation.x = t * 12;
        noob.rightArmPivot.rotation.x = -0.9 + b * 0.4;
      } else {
        burgerStack.visible = true;
        burgerStack.position.set(1.0, 0.0, 0.1);
        noob.leftArmPivot.rotation.x = -1.2;
        noob.rightArmPivot.rotation.x = -1.2;
      }
      camera.position.set(0.2, 2.2, lerp(6.6, 5.7, prog));
      camera.lookAt(0.1, 1.75, 0);
    } else if (sid === "s09_algorithm_collage") {
      skyPlane.material.map = partySkyTex;
      algoGroup.visible = true;
      algoGlove.group.rotation.y = t * 1.6;
      algoNoteRing.rotation.x = t * 1.4;
      algoNoteRing.rotation.y = t * 2.1;
      algoArrow.group.position.y = 1.6 + prog * 1.2;
      scene.background = new THREE.Color(0x1f1147);
      camera.position.set(Math.sin(prog * 1.2) * 1.4, 2.35, lerp(7.8, 6.4, prog));
      camera.lookAt(0, 2.1, -1.5);
    } else if (sid === "s10_blank_gate_cta") {
      townGroup.visible = true;
      disco.group.visible = false;
      townGate.visible = true;
      noob.root.visible = true;
      noob.root.position.set(-0.95, 0, -0.45);
      noob.root.rotation.y = 0.25;
      noob.rightArmPivot.rotation.z = -1.4;
      noob.setExpression("warm_grin", 0, blinkAt(t), 0, t);
      camera.position.set(lerp(-0.8, 0.8, prog), 2.35, 7.6);
      camera.lookAt(0.25, 2.0, -1.2);
    } else {
      // s11_minecraft_deepslate_tease (flicker emissive eyes/rim ONLY, never root.visible = false!)
      skyPlane.visible = false;
      teaseGroup.visible = true;
      scene.background = new THREE.Color(0x040710);
      keyLight.intensity = 0.18;
      fillLight.intensity = 0.16;
      rimLight.color.setHex(0x22d3ee);
      rimLight.intensity = 2.4;
      const flicker = Math.sin(t * 28) > -0.25 ? 1.0 : 0.28;
      bannedMob.eyeMat.color.setRGB(0.13 * flicker, 0.83 * flicker, 0.93 * flicker);
      const eyeZoom = easeInOutCubic(clamp((localT - 1.2) / 1.8, 0, 1));
      camera.position.set(0, lerp(2.3, 2.55, eyeZoom), lerp(6.8, 2.1, eyeZoom));
      camera.lookAt(0, 2.52, -2.2);
    }

    renderer.render(scene, camera);
  }

  return { renderFrame, scene, camera, renderer };
}
