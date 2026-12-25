import * as THREE from "three";

// ============================================================================
// Configuration & Assets (Served from parent "musik edit" directory)
// ============================================================================

const PHOTOS_HANNAH = [
  "WhatsApp Image 2026-12-22 at 18.23.52 (1).jpeg",
  "WhatsApp Image 2026-12-23 at 09.50.57.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.55.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.58.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.51.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.01.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.52.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.00.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.09.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.07.jpeg",
];

const PHOTOS_MAMA = [
  "WhatsApp Image 2026-12-22 at 18.23.55.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.58.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.52 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.01.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.08 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.51.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53 (1).jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.00.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.04.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.09.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.52.jpeg",
  "WhatsApp Image 2026-12-22 at 18.24.07.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.56.jpeg",
  "WhatsApp Image 2026-12-22 at 18.23.53.jpeg",
  "WhatsApp Image 2026-12-23 at 09.50.57.jpeg",
];

const PRESETS = {
  hannah: {
    name: "Hannah Montana",
    tag: "HANNAH MONTANA  •  MOTHER'S DAY",
    audio: "../Rex Orange County - Hannah Montana (Official Video) - Rex Orange County.mp3",
    audioStart: 140.8,
    duration: 60.0,
    photos: PHOTOS_HANNAH,
    cuts: [
      0.0, 3.66, 7.32, 10.98, 14.64, 18.3, 21.98,
      ...Array.from({ length: 11 }, (_, i) => +(21.98 + (i + 1) * (38.02 / 12)).toFixed(2)),
      60.0,
    ],
    amFlash: false,
    quotes: [
      { t0: 0.4, t1: 4.8, text: "Happy Mother's Day", sub: "To the heart and soul of our home", isTitle: true },
      { t0: 5.3, t1: 10.7, text: "Home isn't just a place —\nit is wherever you are, Mom.", sub: "", isTitle: false },
      { t0: 11.3, t1: 16.7, text: "In every memory we cherish,\nyour love is the warmest light.", sub: "", isTitle: false },
      { t0: 17.3, t1: 22.7, text: "Thank you for every quiet sacrifice\nand every gentle smile.", sub: "", isTitle: false },
      { t0: 23.3, t1: 28.7, text: "You taught us how to love deeply,\nstay kind, and stand strong.", sub: "", isTitle: false },
      { t0: 29.3, t1: 34.7, text: "No matter how grown we get,\nwe will always need our Mama.", sub: "", isTitle: false },
      { t0: 35.3, t1: 40.7, text: "Your prayers carried us through\ndays you never knew were heavy.", sub: "", isTitle: false },
      { t0: 41.3, t1: 46.7, text: "Every laugh in these photographs\nbegins with your endless care.", sub: "", isTitle: false },
      { t0: 47.3, t1: 53.0, text: "Forever proud and eternally grateful\nto call you our Mother.", sub: "", isTitle: false },
      { t0: 53.6, t1: 59.6, text: "We Love You, Mom", sub: "Today, tomorrow, and always", isTitle: true },
    ],
  },
  mama: {
    name: "A Song For Mama",
    tag: "A SONG FOR MAMA  •  MOTHER'S DAY",
    audio: "../Boyz II Men - A Song For Mama - The Urban Journey.mp3",
    audioStart: 44.9,
    duration: 60.0,
    photos: PHOTOS_MAMA,
    cuts: Array.from({ length: 19 }, (_, i) => +(0.3 + i * (59.4 / 18)).toFixed(2)),
    amFlash: false,
    quotes: [
      { t0: 0.4, t1: 4.6, text: "A Song For Mama", sub: "For every step you guided with grace", isTitle: true },
      { t0: 5.2, t1: 10.6, text: "Mama, you were our first home\nand our safest place in the world.", sub: "", isTitle: false },
      { t0: 11.2, t1: 16.6, text: "You held our little hands,\nand never stopped holding our hearts.", sub: "", isTitle: false },
      { t0: 17.2, t1: 22.6, text: "Through every storm and season,\nyour love never once faded.", sub: "", isTitle: false },
      { t0: 23.2, t1: 28.6, text: "A mother's love is the quiet miracle\nbehind every good thing in us.", sub: "", isTitle: false },
      { t0: 29.2, t1: 34.6, text: "Thank you for loving us endlessly,\neven on our hardest days.", sub: "", isTitle: false },
      { t0: 35.2, t1: 40.6, text: "Everything we are, and hope to be,\nwe owe to your strength and warmth.", sub: "", isTitle: false },
      { t0: 41.2, t1: 46.6, text: "May your days always shine as warmly\nas the love you give so freely.", sub: "", isTitle: false },
      { t0: 47.2, t1: 53.0, text: "You are the queen of our hearts,\ncherished beyond words.", sub: "", isTitle: false },
      { t0: 53.6, t1: 59.6, text: "Happy Mother's Day", sub: "Always loved, forever grateful", isTitle: true },
    ],
  },
};

// ============================================================================
// Easing Helpers
// ============================================================================

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smoothstep = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp(t)));
const easeInExpo = (t) => (t <= 0 ? 0 : Math.pow(2, 9 * (clamp(t) - 1)));
const easeInOutQuart = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;
};
const easeInOutSine = (t) => 0.5 * (1 - Math.cos(Math.PI * clamp(t)));

// ============================================================================
// State & DOM
// ============================================================================

const outCanvas = document.getElementById("gl-canvas");
const outCtx = outCanvas.getContext("2d");
const stageFrame = document.getElementById("stage-frame");
const scrubber = document.getElementById("scrubber");
const timeLabel = document.getElementById("time-label");
const btnPlay = document.getElementById("btn-play");
const btnReset = document.getElementById("btn-reset");
const btnExport = document.getElementById("btn-export");
const exportStatus = document.getElementById("export-status");

const sliderOrn = document.getElementById("slider-orn");
const sliderFlash = document.getElementById("slider-flash");
const sliderMotion = document.getElementById("slider-motion");

let currentPresetKey = "hannah";
let currentRatio = "916";
let isPlaying = false;
let isExporting = false;
let currentTime = 0;
let lastRafTs = performance.now();

// Offscreen Three.js WebGL renderer
const glCanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 9 / 16, 0.1, 100);
camera.position.set(0, 0, 8.2);

// Lighting for 3D hearts & ornaments
const ambLight = new THREE.AmbientLight(0xffe9df, 1.35);
scene.add(ambLight);
const dirLight = new THREE.DirectionalLight(0xffdcb8, 1.6);
dirLight.position.set(3, 5, 6);
scene.add(dirLight);
const rimLight = new THREE.PointLight(0xf3a6bd, 2.2, 18);
rimLight.position.set(-4, -2, 3);
scene.add(rimLight);

// ============================================================================
// Texture & Ornate Polaroid Frame Builder
// ============================================================================

const cardCache = new Map();

function buildOrnatePhotoTexture(img) {
  const maxDim = 960;
  const scale = Math.min(maxDim / img.width, maxDim / img.height);
  const pw = Math.round(img.width * scale);
  const ph = Math.round(img.height * scale);
  const padSide = 22;
  const padBot = 32;
  const cw = pw + padSide * 2;
  const ch = ph + padSide + padBot;

  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const ctx = c.getContext("2d");

  // Rounded outer frame
  const drawRoundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  drawRoundRect(0, 0, cw, ch, 30);
  ctx.fillStyle = "#fef6f0";
  ctx.fill();

  ctx.save();
  drawRoundRect(padSide, padSide, pw, ph, 18);
  ctx.clip();
  // Pastel rose-gold dreamy film filter + Orten glow directly on each photo
  ctx.filter = "brightness(1.04) contrast(0.90) saturate(0.88) sepia(0.10)";
  ctx.drawImage(img, padSide, padSide, pw, ph);
  ctx.filter = "blur(10px) brightness(1.12)";
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.24;
  ctx.drawImage(img, padSide, padSide, pw, ph);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  const leakGrad = ctx.createRadialGradient(padSide, padSide, 10, padSide, padSide, pw * 0.85);
  leakGrad.addColorStop(0, "rgba(255, 206, 178, 0.24)");
  leakGrad.addColorStop(1, "rgba(240, 178, 205, 0.06)");
  ctx.fillStyle = leakGrad;
  ctx.fillRect(padSide, padSide, pw, ph);
  ctx.restore();

  // Champagne-gold inner hairline & filigree corners
  drawRoundRect(padSide, padSide, pw, ph, 18);
  ctx.strokeStyle = "rgba(225, 190, 152, 0.78)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.strokeStyle = "rgba(228, 186, 132, 0.92)";
  ctx.lineWidth = 4;
  const m = 11;
  const ln = 30;
  const corners = [
    [[m, m + ln], [m, m], [m + ln, m]],
    [[cw - m - ln, m], [cw - m, m], [cw - m, m + ln]],
    [[m, ch - m - ln], [m, ch - m], [m + ln, ch - m]],
    [[cw - m - ln, ch - m], [cw - m, ch - m], [cw - m, ch - m - ln]],
  ];
  for (const pts of corners) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.stroke();
  }

  // Tiny gold heart on bottom polaroid chin
  ctx.fillStyle = "rgba(235, 188, 148, 0.92)";
  ctx.font = "16px serif";
  ctx.textAlign = "center";
  ctx.fillText("♥", cw / 2, ch - 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, aspect: cw / ch };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function ensurePhotosLoaded(photoList) {
  for (const fn of photoList) {
    if (!cardCache.has(fn)) {
      const img = await loadImage(`../${encodeURIComponent(fn)}`);
      cardCache.set(fn, buildOrnatePhotoTexture(img));
    }
  }
}

// ============================================================================
// 3D Scene Objects: Photo Cards + Halo Rings + 3D Hearts + Petals + Bokeh
// ============================================================================

const cardGroup = new THREE.Group();
scene.add(cardGroup);

const cardSlots = [];
for (let i = 0; i < 18; i++) {
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.visible = false;
  cardGroup.add(mesh);
  cardSlots.push(mesh);
}

// 3D Glowing Halo Rings behind photo
const haloGroup = new THREE.Group();
scene.add(haloGroup);
const haloMat1 = new THREE.MeshBasicMaterial({ color: 0xfad7b2, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending });
const haloRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.025, 16, 120), haloMat1);
const haloMat2 = new THREE.MeshBasicMaterial({ color: 0xf4b6c8, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending });
const haloRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.018, 16, 120), haloMat2);
haloGroup.add(haloRing1, haloRing2);
haloGroup.position.set(0, 0.35, -1.6);

// 3D Extruded Hearts & Petals
const ornamentGroup = new THREE.Group();
scene.add(ornamentGroup);

function createHeartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(0, 0.25, -0.25, 0.25, -0.25, 0.05);
  shape.bezierCurveTo(-0.25, -0.15, 0, -0.25, 0, -0.38);
  shape.bezierCurveTo(0, -0.25, 0.25, -0.15, 0.25, 0.05);
  shape.bezierCurveTo(0.25, 0.25, 0, 0.25, 0, 0.12);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 });
  geo.center();
  return geo;
}

function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.18);
  shape.bezierCurveTo(0.14, -0.05, 0.13, 0.14, 0.03, 0.19);
  shape.lineTo(0, 0.14);
  shape.lineTo(-0.03, 0.19);
  shape.bezierCurveTo(-0.13, 0.14, -0.14, -0.05, 0, -0.18);
  return new THREE.ShapeGeometry(shape);
}

function createSparkleTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, "rgba(255, 245, 225, 1)");
  g.addColorStop(0.25, "rgba(250, 215, 175, 0.7)");
  g.addColorStop(1, "rgba(250, 215, 175, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  // 4-point cross flare
  ctx.fillStyle = "rgba(255,250,235,0.9)";
  ctx.fillRect(30, 6, 4, 52);
  ctx.fillRect(6, 30, 52, 4);
  return new THREE.CanvasTexture(c);
}

const heartGeo = createHeartGeometry();
const petalGeo = createPetalGeometry();
const sparkleTex = createSparkleTexture();

const ornamentItems = [];
for (let i = 0; i < 40; i++) {
  const kind = i % 3 === 0 ? "heart" : i % 3 === 1 ? "petal" : "sparkle";
  const side = i % 2 === 0 ? -1 : 1;
  const bx = side * (1.2 + Math.random() * 2.4);
  const by = (Math.random() - 0.5) * 6.5;
  const bz = i % 4 === 0 ? 1.1 + Math.random() * 1.4 : -2.6 + Math.random() * 1.6;
  let mesh;
  if (kind === "heart") {
    const mat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0xf6a9bf : 0xf2c89b,
      roughness: 0.35,
      metalness: 0.25,
      transparent: true,
      opacity: 0.85,
    });
    mesh = new THREE.Mesh(heartGeo, mat);
    mesh.scale.setScalar(0.38 + Math.random() * 0.35);
  } else if (kind === "petal") {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffd1df,
      side: THREE.DoubleSide,
      roughness: 0.5,
      transparent: true,
      opacity: 0.78,
    });
    mesh = new THREE.Mesh(petalGeo, mat);
    mesh.scale.setScalar(0.65 + Math.random() * 0.55);
  } else {
    const mat = new THREE.SpriteMaterial({
      map: sparkleTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    mesh = new THREE.Sprite(mat);
    mesh.scale.setScalar(0.36 + Math.random() * 0.38);
  }
  ornamentGroup.add(mesh);
  ornamentItems.push({
    kind,
    mesh,
    bx,
    by,
    bz,
    vy: kind === "petal" ? -(0.32 + Math.random() * 0.35) : 0.28 + Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2,
    rotSpd: (0.6 + Math.random() * 1.1) * (i % 2 === 0 ? 1 : -1),
  });
}

// Floating Bokeh Points
const bokehCount = 90;
const bokehPos = new Float32Array(bokehCount * 3);
for (let i = 0; i < bokehCount; i++) {
  bokehPos[i * 3] = (Math.random() - 0.5) * 9.0;
  bokehPos[i * 3 + 1] = (Math.random() - 0.5) * 9.0;
  bokehPos[i * 3 + 2] = (Math.random() - 0.5) * 5.0 - 1.0;
}
const bokehGeo = new THREE.BufferGeometry();
bokehGeo.setAttribute("position", new THREE.BufferAttribute(bokehPos, 3));
const bokehMat = new THREE.PointsMaterial({
  size: 0.28,
  map: sparkleTex,
  transparent: true,
  opacity: 0.55,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
scene.add(bokehPoints);

// ============================================================================
// Web Audio Playback + Analyser + Export Stream
// ============================================================================

const audioEl = new Audio();
audioEl.crossOrigin = "anonymous";
let audioCtx = null;
let analyser = null;
let freqData = null;
let mediaDest = null;

function setupAudioGraph() {
  if (audioCtx) return;
  audioCtx = new AudioContext();
  const src = audioCtx.createMediaElementSource(audioEl);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  freqData = new Uint8Array(analyser.frequencyBinCount);
  mediaDest = audioCtx.createMediaStreamDestination();
  src.connect(analyser);
  analyser.connect(audioCtx.destination);
  analyser.connect(mediaDest);
}

function getBeatEnergy() {
  if (!analyser || !isPlaying) return 0.25;
  analyser.getByteFrequencyData(freqData);
  let sum = 0;
  for (let i = 0; i < 24; i++) sum += freqData[i];
  return clamp(sum / (24 * 255) * 1.4, 0, 1.2);
}

function loadPreset(key) {
  currentPresetKey = key;
  const preset = PRESETS[key];
  isPlaying = false;
  btnPlay.textContent = "Play + Audio";
  currentTime = 0;
  scrubber.max = preset.duration;
  scrubber.value = 0;
  audioEl.pause();
  audioEl.src = preset.audio;
  audioEl.currentTime = preset.audioStart;
  ensurePhotosLoaded(preset.photos).then(() => renderFrameAt(0));
}

function setRatio(ratio) {
  currentRatio = ratio;
  stageFrame.className = `stage-frame ratio-${ratio}`;
  const W = ratio === "916" ? 720 : 1280;
  const H = ratio === "916" ? 1280 : 720;
  outCanvas.width = W;
  outCanvas.height = H;
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.position.z = ratio === "916" ? 8.4 : 6.4;
  camera.updateProjectionMatrix();
  renderFrameAt(currentTime);
}

// ============================================================================
// 3D Animation Frame Evaluator
// ============================================================================

function renderFrameAt(t) {
  const preset = PRESETS[currentPresetKey];
  const W = outCanvas.width;
  const H = outCanvas.height;
  const isPortrait = H > W;
  const ornMult = parseFloat(sliderOrn.value) / 100.0;
  const flashMult = parseFloat(sliderFlash.value) / 100.0;
  const motionMult = parseFloat(sliderMotion.value) / 100.0;
  const beat = getBeatEnergy();

  timeLabel.textContent = `${t.toFixed(2)}s / ${preset.duration.toFixed(2)}s`;
  scrubber.value = t.toFixed(2);

  // 1. Background gradient + moving dreamy light leaks
  const grad = outCtx.createLinearGradient(0, 0, 0, H);
  if (currentPresetKey === "hannah") {
    grad.addColorStop(0, "#3b233e");
    grad.addColorStop(0.55, "#2b192d");
    grad.addColorStop(1, "#1d121f");
  } else {
    grad.addColorStop(0, "#2f192b");
    grad.addColorStop(0.55, "#241425");
    grad.addColorStop(1, "#160e1a");
  }
  outCtx.fillStyle = grad;
  outCtx.fillRect(0, 0, W, H);

  const lx1 = W * (0.3 + 0.22 * Math.sin(t * 0.55));
  const ly1 = H * (0.26 + 0.14 * Math.cos(t * 0.65));
  const g1 = outCtx.createRadialGradient(lx1, ly1, 10, lx1, ly1, W * 0.65);
  g1.addColorStop(0, `rgba(250, 178, 130, ${0.28 + 0.14 * beat})`);
  g1.addColorStop(1, "rgba(250, 178, 130, 0)");
  outCtx.fillStyle = g1;
  outCtx.fillRect(0, 0, W, H);

  const lx2 = W * (0.74 + 0.18 * Math.cos(t * 0.45));
  const ly2 = H * (0.68 + 0.14 * Math.sin(t * 0.5));
  const g2 = outCtx.createRadialGradient(lx2, ly2, 10, lx2, ly2, W * 0.62);
  g2.addColorStop(0, `rgba(235, 136, 175, ${0.24 + 0.12 * beat})`);
  g2.addColorStop(1, "rgba(235, 136, 175, 0)");
  outCtx.fillStyle = g2;
  outCtx.fillRect(0, 0, W, H);

  // 2. Update 3D Ornaments & Halo Rings
  const chorusOn = currentPresetKey === "hannah" ? t >= 3.55 : true;
  haloGroup.visible = ornMult > 0.02;
  haloGroup.position.y = isPortrait ? 0.35 : 0.32;
  haloRing1.rotation.set(1.0 + 0.2 * Math.sin(t * 0.7), 0.38 * Math.cos(t * 0.55), t * 0.45 * motionMult);
  haloRing2.rotation.set(-0.9 + 0.2 * Math.cos(t * 0.65), -0.45 * Math.sin(t * 0.5), -t * 0.36 * motionMult);
  haloMat1.opacity = (chorusOn ? 0.48 : 0.3) * Math.min(1.3, ornMult);
  haloMat2.opacity = (chorusOn ? 0.38 : 0.24) * Math.min(1.3, ornMult);

  const activeOrnCount = Math.round(ornamentItems.length * clamp(ornMult / 1.0, 0, 1.4));
  ornamentItems.forEach((it, idx) => {
    it.mesh.visible = idx < activeOrnCount;
    if (!it.mesh.visible) return;
    const spd = chorusOn ? 1.35 : 1.0;
    const tt = t * spd;
    it.mesh.position.x = it.bx + 0.32 * Math.sin(tt * 0.9 + it.phase);
    it.mesh.position.y = ((((it.by + 3.4 + it.vy * tt) % 6.8) + 6.8) % 6.8) - 3.4;
    it.mesh.position.z = it.bz + 0.3 * Math.sin(tt * 0.7 + it.phase);
    if (it.kind !== "sparkle") {
      it.mesh.rotation.set(Math.sin(tt + it.phase) * 0.4, tt * it.rotSpd, Math.cos(tt * 0.8 + it.phase) * 0.3);
    } else {
      it.mesh.material.opacity = (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(tt * 4.5 + it.phase), 2)) * clamp(ornMult, 0.2, 1.2);
    }
  });
  bokehPoints.rotation.y = t * 0.06 * motionMult;
  bokehMat.opacity = 0.55 * clamp(ornMult, 0.1, 1.2);

  // 3. Update 3D Photo Cards
  const cuts = preset.cuts;
  const nSlots = cuts.length - 1;
  const cyOff = isPortrait ? 0.36 : 0.32;
  const baseScale = isPortrait ? 3.55 : 2.95;

  for (let i = 0; i < cardSlots.length; i++) {
    const mesh = cardSlots[i];
    const fn = preset.photos[i % preset.photos.length];
    const cached = cardCache.get(fn);
    if (!cached || i >= nSlots) {
      mesh.visible = false;
      continue;
    }
    if (mesh.material.map !== cached.tex) {
      mesh.material.map = cached.tex;
      mesh.material.needsUpdate = true;
    }

    const ts = cuts[i];
    const te = cuts[i + 1];
    const winPad = preset.amFlash ? 0.08 : 0.38;
    if (t < ts - winPad || t > te + winPad) {
      mesh.visible = false;
      continue;
    }

    mesh.visible = true;
    const aspect = cached.aspect;
    const w3d = aspect >= 1 ? baseScale : baseScale * aspect;
    const h3d = aspect >= 1 ? baseScale / aspect : baseScale;
    mesh.scale.set(w3d, h3d, 1);

    const sign = i % 2 === 0 ? 1 : -1;
    const u = clamp((t - ts) / Math.max(0.1, te - ts));

    if (preset.amFlash) {
      if (i === 0) {
        const s = easeInOutSine(u);
        mesh.position.set(0, cyOff + 0.05 * Math.sin(t * 1.4), -0.5 + 1.1 * s * motionMult);
        mesh.rotation.set(0.06 - 0.1 * s, (-0.18 + 0.36 * s) * motionMult, 0.03 * Math.sin(t));
        mesh.material.opacity = t > te - 0.2 ? 1 - smoothstep((t - (te - 0.2)) / 0.2) : 1;
      } else {
        const inDur = 0.28;
        const outDur = 0.22;
        const presetIdx = i % 4;
        if (t < ts + inDur) {
          const p = clamp((t - (ts - 0.08)) / (inDur + 0.08));
          const inv = 1 - easeOutExpo(p);
          const xOff = presetIdx === 1 ? 3.2 * inv : presetIdx === 2 ? -3.2 * inv : 0.3 * sign * inv;
          const zOff = presetIdx === 0 ? 2.2 * inv : -1.4 * inv;
          mesh.position.set(xOff, cyOff + (presetIdx === 3 ? 1.1 * inv : 0), zOff * motionMult);
          mesh.rotation.set(0.2 * sign * inv, (-0.85 * sign * inv + 0.22 * sign * u) * motionMult, 0.12 * sign * inv);
          mesh.material.opacity = clamp(p / 0.22);
        } else if (t <= te - outDur || i === nSlots - 1) {
          mesh.position.set(0.12 * sign * Math.sin(u * Math.PI) * motionMult, cyOff + 0.06 * Math.sin(t * 2.4 + i), 0.55 * u * motionMult);
          mesh.rotation.set(-0.06 * sign * u * motionMult, 0.24 * sign * (u - 0.5) * 2 * motionMult, 0.04 * sign * Math.sin(u * Math.PI));
          mesh.material.opacity = 1;
        } else {
          const p = clamp((t - (te - outDur)) / outDur);
          const eu = easeInExpo(p);
          mesh.position.set(-2.9 * sign * eu, cyOff, 0.55 - 1.5 * eu);
          mesh.rotation.set(-0.18 * sign * eu, 0.85 * sign * eu, -0.1 * sign * eu);
          mesh.material.opacity = 1 - smoothstep(p);
        }
      }
    } else {
      // Smooth 60s A Song For Mama 3D Carousel Glide
      const ht = 0.38;
      const th0 = ts + ht;
      const th1 = te - ht;
      const sepX = isPortrait ? 4.4 : 5.4;
      if (t < th0) {
        const inv = 1 - easeInOutQuart((t - (ts - ht)) / (2 * ht));
        mesh.position.set(sepX * sign * inv, cyOff, -1.8 * inv);
        mesh.rotation.set(0.12 * inv, -0.75 * sign * inv * motionMult, 0.08 * sign * inv);
        mesh.material.opacity = smoothstep(clamp(((t - (ts - ht)) / (2 * ht) - 0.08) / 0.55));
      } else if (t <= th1) {
        const s = easeInOutSine((t - th0) / Math.max(0.1, th1 - th0));
        mesh.position.set(0.2 * sign * (0.5 - s) * motionMult, cyOff + 0.06 * Math.sin(t * 1.5 + i), (-0.4 + 1.0 * s) * motionMult + 0.14 * beat);
        mesh.rotation.set(0.05 * Math.sin(t + i), 0.22 * sign * (s - 0.5) * 2 * motionMult, 0.03 * Math.sin(t * 0.9 + i));
        mesh.material.opacity = 1;
      } else {
        const uOut = easeInOutQuart((t - th1) / (2 * ht));
        mesh.position.set(-sepX * sign * uOut, cyOff, 0.6 - 1.8 * uOut);
        mesh.rotation.set(-0.12 * uOut, 0.75 * sign * uOut * motionMult, -0.08 * sign * uOut);
        mesh.material.opacity = 1 - smoothstep(clamp(((t - th1) / (2 * ht) - 0.38) / 0.55));
      }
    }
  }

  // Render WebGL 3D scene over our dreamy background canvas
  renderer.render(scene, camera);
  outCtx.drawImage(glCanvas, 0, 0);

  // 4. Crisp AM Flash Overlay on cut timestamps
  if (preset.amFlash && flashMult > 0.01) {
    let flashVal = 0;
    for (let k = 1; k < cuts.length - 1; k++) {
      const dt = t - cuts[k];
      if (dt >= -0.03 && dt <= 0.24) {
        const v = dt < 0 ? (1 + dt / 0.03) * 0.5 : Math.exp(-dt * 14);
        if (v > flashVal) flashVal = v;
      }
    }
    if (flashVal > 0.02) {
      outCtx.fillStyle = `rgba(255, 242, 228, ${Math.min(0.45, flashVal * 0.34 * flashMult)})`;
      outCtx.fillRect(0, 0, W, H);
    }
  }

  // 5. Soft Bottom Scrim + English Mother's Day Quotes + Header Tag
  const scrimTop = Math.round(H * (isPortrait ? 0.7 : 0.72));
  const scrimGrad = outCtx.createLinearGradient(0, scrimTop, 0, H);
  scrimGrad.addColorStop(0, "rgba(22, 12, 24, 0)");
  scrimGrad.addColorStop(1, "rgba(22, 12, 24, 0.62)");
  outCtx.fillStyle = scrimGrad;
  outCtx.fillRect(0, scrimTop, W, H - scrimTop);

  const scale = isPortrait ? W / 1080 : H / 1080;
  outCtx.save();
  outCtx.textAlign = "center";
  outCtx.font = `500 ${Math.round(20 * scale)}px "Segoe UI", sans-serif`;
  outCtx.fillStyle = "rgba(246, 222, 198, 0.78)";
  outCtx.fillText(preset.tag, W / 2, Math.round((isPortrait ? 84 : 44) * scale));

  for (const q of preset.quotes) {
    if (t >= q.t0 && t <= q.t1) {
      const fd = 0.45;
      let alpha = 1;
      let dy = 0;
      if (t < q.t0 + fd) {
        const u = 1 - Math.pow(1 - (t - q.t0) / fd, 4);
        alpha = u;
        dy = (1 - u) * 18;
      } else if (t > q.t1 - fd) {
        const u = 1 - Math.pow(1 - (q.t1 - t) / fd, 4);
        alpha = u;
        dy = (1 - u) * -10;
      }
      outCtx.globalAlpha = clamp(alpha);
      const qy = H * (isPortrait ? 0.84 : 0.885) + dy;

      // Gold divider line
      outCtx.strokeStyle = "rgba(238, 198, 155, 0.75)";
      outCtx.lineWidth = 2;
      const lw = 110 * scale;
      const ly = qy - (q.isTitle ? 74 : 58) * scale;
      outCtx.beginPath();
      outCtx.moveTo(W / 2 - lw, ly);
      outCtx.lineTo(W / 2 - 14, ly);
      outCtx.moveTo(W / 2 + 14, ly);
      outCtx.lineTo(W / 2 + lw, ly);
      outCtx.stroke();

      outCtx.shadowColor = "rgba(18, 8, 16, 0.75)";
      outCtx.shadowBlur = 10;
      outCtx.fillStyle = q.isTitle ? "#fff2e0" : "#fff8f2";
      outCtx.font = q.isTitle
        ? `italic 600 ${Math.round((isPortrait ? 64 : 56) * scale)}px Georgia, serif`
        : `italic ${Math.round((isPortrait ? 38 : 32) * scale)}px Georgia, serif`;

      const lines = q.text.split("\n");
      lines.forEach((ln, idx) => {
        outCtx.fillText(ln, W / 2, qy + idx * Math.round(46 * scale));
      });
      if (q.sub) {
        outCtx.font = `italic ${Math.round(25 * scale)}px Georgia, serif`;
        outCtx.fillStyle = "rgba(244, 212, 182, 0.92)";
        outCtx.fillText(q.sub, W / 2, qy + lines.length * Math.round(44 * scale) + 6);
      }
    }
  }
  outCtx.restore();
}

// ============================================================================
// Main Loop & Controls
// ============================================================================

function loop(now) {
  const dt = Math.min(0.05, (now - lastRafTs) / 1000);
  lastRafTs = now;
  if (isPlaying) {
    const preset = PRESETS[currentPresetKey];
    currentTime += dt;
    if (currentTime >= preset.duration) {
      if (isExporting) {
        finishExport();
      } else {
        currentTime = 0;
        audioEl.currentTime = preset.audioStart;
      }
    }
    renderFrameAt(currentTime);
  }
  requestAnimationFrame(loop);
}

// Export video (.webm) directly via MediaRecorder
let recorder = null;
let recordedChunks = [];

function startExport() {
  setupAudioGraph();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const preset = PRESETS[currentPresetKey];
  currentTime = 0;
  audioEl.currentTime = preset.audioStart;

  const videoStream = outCanvas.captureStream(60);
  const combined = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...mediaDest.stream.getAudioTracks(),
  ]);
  recordedChunks = [];
  recorder = new MediaRecorder(combined, { mimeType: "video/webm;codecs=vp9,opus", videoBitsPerSecond: 10_000_000 });
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) recordedChunks.push(e.data);
  };
  recorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${preset.name} - Web3D (${currentRatio}).webm`;
    a.click();
    exportStatus.textContent = "Video selesai direkam & diunduh (.webm)!";
    btnExport.disabled = false;
    isExporting = false;
    isPlaying = false;
    audioEl.pause();
    btnPlay.textContent = "Play + Audio";
  };

  isExporting = true;
  isPlaying = true;
  btnExport.disabled = true;
  btnPlay.textContent = "Pause";
  exportStatus.textContent = `Merekam ${preset.duration}s real-time 60fps... jangan tutup tab.`;
  recorder.start();
  audioEl.play();
}

function finishExport() {
  isPlaying = false;
  audioEl.pause();
  if (recorder && recorder.state === "recording") recorder.stop();
}

// UI Events
document.getElementById("btn-hannah").onclick = () => {
  document.getElementById("btn-hannah").classList.add("active");
  document.getElementById("btn-mama").classList.remove("active");
  loadPreset("hannah");
};
document.getElementById("btn-mama").onclick = () => {
  document.getElementById("btn-mama").classList.add("active");
  document.getElementById("btn-hannah").classList.remove("active");
  loadPreset("mama");
};
document.getElementById("btn-916").onclick = () => {
  document.getElementById("btn-916").classList.add("active");
  document.getElementById("btn-169").classList.remove("active");
  setRatio("916");
};
document.getElementById("btn-169").onclick = () => {
  document.getElementById("btn-169").classList.add("active");
  document.getElementById("btn-916").classList.remove("active");
  setRatio("169");
};

btnPlay.onclick = () => {
  setupAudioGraph();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const preset = PRESETS[currentPresetKey];
  if (isPlaying) {
    isPlaying = false;
    audioEl.pause();
    btnPlay.textContent = "Play + Audio";
  } else {
    audioEl.currentTime = preset.audioStart + currentTime;
    audioEl.play();
    isPlaying = true;
    btnPlay.textContent = "Pause";
  }
};

btnReset.onclick = () => {
  const preset = PRESETS[currentPresetKey];
  currentTime = 0;
  audioEl.currentTime = preset.audioStart;
  renderFrameAt(0);
};

scrubber.oninput = () => {
  currentTime = parseFloat(scrubber.value);
  audioEl.currentTime = PRESETS[currentPresetKey].audioStart + currentTime;
  renderFrameAt(currentTime);
};

for (const [el, lbl] of [
  [sliderOrn, "val-orn"],
  [sliderFlash, "val-flash"],
  [sliderMotion, "val-motion"],
]) {
  el.oninput = () => {
    document.getElementById(lbl).textContent = `${el.value}%`;
    if (!isPlaying) renderFrameAt(currentTime);
  };
}

btnExport.onclick = startExport;

// Boot
setRatio("916");
loadPreset("hannah");
requestAnimationFrame(loop);
