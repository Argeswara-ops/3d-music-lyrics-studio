import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// ===================== WET-GLASS RAINDROP + VHS/TV JADUL SHADER (NO BLACK VIGNETTE!) =====================
const WetVhsShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1080, 1920) },
    uSideMix: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform float uSideMix;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec2 hash22(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.xx + p3.yz) * p3.zy);
    }

    vec3 rainLayer(vec2 uv, float scale, float speed, float time) {
      vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
      vec2 st = uv * aspect * scale;
      st.y += time * speed;

      vec2 id = floor(st);
      vec2 gv = fract(st) - 0.5;
      vec2 rnd = hash22(id);

      float dropY = sin(time * (0.7 + rnd.x * 0.5) + rnd.y * 6.283) * 0.26;
      float dropX = (rnd.x - 0.5) * 0.45 + sin(gv.y * 3.0 + time * 1.4 + rnd.x * 6.0) * 0.05;
      vec2 dropPos = gv - vec2(dropX, dropY);

      float d = length(dropPos * vec2(1.0, 0.78));
      float r = mix(0.08, 0.18, rnd.y);
      float mask = 1.0 - smoothstep(r * 0.35, r, d);
      float keepDrop = step(0.58, hash12(id + 13.7));
      mask *= keepDrop;

      float trailMask = (1.0 - smoothstep(0.005, 0.055, abs(gv.x - dropX)))
                      * smoothstep(0.0, 0.38, gv.y - dropY)
                      * (1.0 - smoothstep(0.15, 0.52, gv.y - dropY))
                      * keepDrop * step(0.76, rnd.x) * 0.55;

      vec2 normal = -dropPos * mask * 2.2;
      float spec = (1.0 - smoothstep(r * 0.2, r * 0.85, length(dropPos - vec2(-r * 0.25, r * 0.28)))) * mask;
      return vec3(normal, max(spec * 0.45, trailMask * 0.18));
    }

    void main() {
      vec3 rain1 = rainLayer(vUv, 11.5, 0.22, uTime);
      vec2 dropOff = rain1.xy * 0.011;
      float wetSpec = rain1.z;

      vec2 uv = vUv + dropOff;

      float rollBand = fract(uTime * 0.13);
      float inBand = exp(-pow((uv.y - rollBand) * 28.0, 2.0));
      float jitter = (hash12(vec2(floor(uv.y * 280.0), floor(uTime * 22.0))) - 0.5) * 0.0030 * inBand;
      uv.x += jitter;

      float chroma = 0.0015 + 0.0009 * inBand + length(dropOff) * 0.16;
      float r = texture2D(tDiffuse, uv + vec2(chroma, 0.0)).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - vec2(chroma, 0.0004)).b;
      vec3 col = vec3(r, g, b);

      float scan = sin(uv.y * uResolution.y * 1.15) * 0.5 + 0.5;
      col *= 1.0 - (0.062 * scan);

      vec3 wetTint = mix(vec3(0.75, 1.0, 0.92), vec3(1.0, 0.78, 0.82), uSideMix);
      col += wetTint * wetSpec * 0.22;

      float n = hash12(uv * uResolution + floor(uTime * 26.0) * 71.0) - 0.5;
      col += n * (0.020 + 0.032 * inBand);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

// ===================== EXACT DUAL-SONG SIMULTANEOUS LYRIC TRACKS =====================
// Matched cleanly to Whisper timestamps (task-960) + Download.mp4 reference frames (0 delay, no duplicate ending!)
const HARVEY_TRACK = [
  // Verse 1 (for 53.5s full version)
  { s: 30.95, e: 34.45, lines: ["Some people think", "I'm acting worse for wear"], accent: ["acting", "worse"] },
  { s: 34.70, e: 37.90, lines: ["Suffice to say,", "this is a quaint affair"], accent: ["quaint", "affair"] },
  { s: 38.15, e: 41.15, lines: ["But no one really", "knows me like Harvey"], accent: ["Harvey"] },
  { s: 41.35, e: 44.50, lines: ["And once you've met him,", "I'm sure you'll agree"], accent: ["sure", "agree"] },

  // Chorus 1 (seen in BOTH 26.2s Shorts & 53.5s Full — instant lock on beat!)
  { s: 55.40, e: 57.85, lines: ["Harvey..."], accent: ["Harvey..."] },
  { s: 57.90, e: 62.00, lines: ["Nobody knows", "what I see"], accent: ["Nobody", "see"] },
  { s: 62.05, e: 65.30, lines: ["Nobody knows", "I'm waiting"], accent: ["waiting"] },
  { s: 65.35, e: 69.10, lines: ["Waiting for you", "to call"], accent: ["call"] },
  { s: 69.65, e: 72.10, lines: ["Harvey..."], accent: ["Harvey..."] },
  { s: 72.15, e: 75.55, lines: ["Harvey, nobody", "knows what I see"], accent: ["see"] },
  { s: 75.60, e: 78.45, lines: ["Everyone thinks", "I'm crazy"], accent: ["crazy"] },
  { s: 78.50, e: 83.35, lines: ["Crazy for you,", "oh boy"], accent: ["Crazy"] },
];

const STRESS_TRACK = [
  // Verse 1 (for 53.5s full version)
  { s: 44.70, e: 47.95, lines: ["I had you in my head,", "baby, every day"], accent: ["head,", "every", "day"] },
  { s: 48.20, e: 51.30, lines: ["But towards the end,", "I couldn't hear your name"], accent: ["hear", "your", "name"] },
  { s: 51.55, e: 55.20, lines: ["It's stress relief", "from everything"], accent: ["stress", "relief"] },

  // Chorus 1 Overlap (concurrent alongside Harvey — strictly matched, "let me be myself" ONLY ONCE!)
  { s: 63.40, e: 66.05, lines: ["it's stress relief"], accent: ["relief"] },
  { s: 66.10, e: 69.85, lines: ["from everything..."], accent: ["everything..."] },
  { s: 70.55, e: 73.05, lines: ["Tell me, tell me"], accent: ["Tell", "me"] },
  { s: 73.10, e: 75.70, lines: ["you love me"], accent: ["love"] },
  { s: 75.75, e: 78.30, lines: ["Come back, come back", "to haunt me"], accent: ["Come", "back,"] },
  { s: 78.35, e: 83.35, lines: ["Won't you, won't you", "let me be myself"], accent: ["myself"] },
];

// Side B flip intervals in source audio seconds
const SIDE_B_RANGES = [
  [44.60, 55.35],
  [70.45, 111.95],
];

// ===================== GLOBAL STATE =====================
const stageCanvas = document.getElementById("stage-canvas");
const stageCtx = stageCanvas.getContext("2d");
const webglCanvas = document.createElement("canvas");

const state = {
  width: 1080,
  height: 1920,
  audioStart: 57.7,
  duration: 26.2,
  speed: 1.025,
  playing: false,
  playStartWall: 0,
  assetsLoaded: false,
};

let renderer, scene, camera, composer, bloomPass, wetVhsPass;
let bgBreezeMat;
let cassetteGroup, spoolLeftGroup, spoolRightGroup;
let tapeRollLeft, tapeRollRight;
let keyLight, rimLightA, rimLightB;
let dualLyricPlane, dualLyricCanvas, dualLyricCtx, dualLyricTex;
let imgHarvey = null, imgStress = null;

// Cache rasterized phrase textures per track so zero expensive Canvas shadowBlur runs per frame
const trackCache = {
  A: { key: "", canvas: null, ctx: null, minX: 0, maxX: 1600, buf: null, bufCtx: null },
  B: { key: "", canvas: null, ctx: null, minX: 0, maxX: 1600, buf: null, bufCtx: null },
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
function easeOutCubic(x) {
  const t = clamp(x, 0, 1);
  return 1 - Math.pow(1 - t, 3);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function getSideMix(srcTime) {
  let target = 0;
  for (const [s, e] of SIDE_B_RANGES) {
    const enter = smoothstep(s - 0.50, s + 0.35, srcTime);
    const leave = 1 - smoothstep(e - 0.45, e + 0.40, srcTime);
    target = Math.max(target, enter * leave);
  }
  return target;
}

// ===================== BUILD REFINED CASSETTE LABEL TEXTURES =====================
function createCassetteLabelTexture(side, albumImg) {
  const W = 2048, H = 1280;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");

  const isA = side === "A";
  const pad = 74;
  const rx = pad, ry = 88, rw = W - pad * 2, rh = H - 176;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rx, ry, rw, rh, 42);
  ctx.clip();

  ctx.fillStyle = isA ? "#091f1a" : "#22080d";
  ctx.fillRect(rx, ry, rw, rh);

  const iw = albumImg.naturalWidth || albumImg.width;
  const ih = albumImg.naturalHeight || albumImg.height;
  const scale = Math.max(rw / iw, rh / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = rx + (rw - dw) * 0.5;
  const dy = ry + (rh - dh) * (isA ? 0.36 : 0.48);
  ctx.drawImage(albumImg, dx, dy, dw, dh);

  const bandH = 264;
  ctx.fillStyle = "rgba(247, 239, 224, 0.95)";
  ctx.fillRect(rx, ry, rw, bandH);

  const stripeColors = isA
    ? ["#e85f8c", "#f0b958", "#227a5d"]
    : ["#d43542", "#e87858", "#1f1924"];
  stripeColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(rx, ry + bandH - 36 + i * 11, rw, 7);
  });

  ctx.fillStyle = isA ? "#1e4b3e" : "#5e1822";
  ctx.font = 'bold 26px "CleanSans", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(isA ? "INVITATION TO HER'S" : "AM I SINKING OR SWIMMING?", rx + 56, ry + 48);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(40, 32, 30, 0.72)";
  ctx.fillText(isA ? "HI-FI  •  CHROME  70µs" : "HI-FI  •  ANALOG  BIAS", rx + rw - 56, ry + 48);

  ctx.strokeStyle = "rgba(35, 28, 26, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 54, ry + 78);
  ctx.lineTo(rx + rw - 54, ry + 78);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = isA ? "#112b24" : "#2b0c12";
  ctx.font = '700 108px "HandCaveat", cursive';
  ctx.fillText(isA ? "Harvey" : "Stress Relief", W * 0.5, ry + 138);

  ctx.font = '600 28px "ClassicSerif", serif';
  ctx.fillStyle = isA ? "#8a294d" : "#a1242f";
  ctx.fillText(
    isA ? "—   Her's   —" : "—   late night drive home   —",
    W * 0.5,
    ry + 206
  );

  ctx.fillStyle = "rgba(255, 248, 232, 0.85)";
  ctx.font = 'bold 22px "CleanSans", sans-serif';
  ctx.fillText("100        50        0", W * 0.5, H * 0.5 + 214);

  ctx.restore();

  const winW = Math.round((1.64 / 3.20) * W);
  const winH = Math.round((0.56 / 2.02) * H);
  const winX = Math.round((W - winW) * 0.5);
  const winY = Math.round((H - winH) * 0.52);
  ctx.clearRect(winX, winY, winW, winH);

  ctx.strokeStyle = isA ? "rgba(255, 232, 198, 0.88)" : "rgba(255, 212, 195, 0.88)";
  ctx.lineWidth = 10;
  ctx.strokeRect(winX - 5, winY - 5, winW + 10, winH + 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ===================== BUILD 3D CASSETTE HARDWARE =====================
function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createSpoolMesh() {
  const group = new THREE.Group();
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xf6ecdc, roughness: 0.34, metalness: 0.12 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.28, metalness: 0.16 });

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 36), hubMat);
  rim.rotation.x = Math.PI / 2;
  group.add(rim);

  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.175, 24),
    new THREE.MeshStandardMaterial({ color: 0x101014, roughness: 0.7 })
  );
  core.rotation.x = Math.PI / 2;
  group.add(core);

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI * 2) / 6;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.165, 0.172), toothMat);
    spoke.position.set(Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0);
    spoke.rotation.z = a + Math.PI / 2;
    group.add(spoke);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.018, 12, 36),
    new THREE.MeshStandardMaterial({ color: 0xdecbb0, roughness: 0.4, metalness: 0.28 })
  );
  group.add(ring);
  return group;
}

function buildCassette(texA, texB) {
  const root = new THREE.Group();
  const W = 3.20, H = 2.02, D = 0.28;

  const shellShape = createRoundedRectShape(W, H, 0.12);
  const winW = 1.64, winH = 0.56;
  const winHole = new THREE.Path();
  const wx = -winW / 2, wy = -0.04 - winH / 2;
  winHole.moveTo(wx, wy);
  winHole.lineTo(wx + winW, wy);
  winHole.lineTo(wx + winW, wy + winH);
  winHole.lineTo(wx, wy + winH);
  winHole.closePath();
  shellShape.holes.push(winHole);

  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: D,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.028,
    bevelThickness: 0.028,
  });
  shellGeo.translate(0, 0, -D / 2);

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x3b404d,
    roughness: 0.24,
    metalness: 0.52,
  });
  root.add(new THREE.Mesh(shellGeo, shellMat));

  const tapeMat = new THREE.MeshStandardMaterial({ color: 0x221612, roughness: 0.55, metalness: 0.2 });
  const spoolY = -0.04, spoolX = 0.56;

  spoolLeftGroup = createSpoolMesh();
  spoolLeftGroup.position.set(-spoolX, spoolY, 0);
  root.add(spoolLeftGroup);

  spoolRightGroup = createSpoolMesh();
  spoolRightGroup.position.set(spoolX, spoolY, 0);
  root.add(spoolRightGroup);

  tapeRollLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 40), tapeMat);
  tapeRollLeft.rotation.x = Math.PI / 2;
  tapeRollLeft.position.set(-spoolX, spoolY, 0);
  root.add(tapeRollLeft);

  tapeRollRight = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 40), tapeMat);
  tapeRollRight.rotation.x = Math.PI / 2;
  tapeRollRight.position.set(spoolX, spoolY, 0);
  root.add(tapeRollRight);

  const bezelEdgeMat = new THREE.MeshStandardMaterial({ color: 0x2d3038, roughness: 0.3, metalness: 0.5 });
  const barH = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, 0.025, D + 0.056), bezelEdgeMat);
  barH.position.set(0, spoolY + winH / 2 + 0.01, 0);
  root.add(barH);
  const barB = barH.clone();
  barB.position.set(0, spoolY - winH / 2 - 0.01, 0);
  root.add(barB);

  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-1.08, -H / 2 + 0.01);
  bridgeShape.lineTo(1.08, -H / 2 + 0.01);
  bridgeShape.lineTo(0.96, -H / 2 + 0.25);
  bridgeShape.lineTo(-0.96, -H / 2 + 0.25);
  bridgeShape.closePath();
  const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, {
    depth: D + 0.075,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.014,
    bevelThickness: 0.014,
  });
  bridgeGeo.translate(0, 0, -(D + 0.075) / 2);
  root.add(
    new THREE.Mesh(bridgeGeo, new THREE.MeshStandardMaterial({ color: 0x252832, roughness: 0.32, metalness: 0.45 }))
  );

  const pinMat = new THREE.MeshStandardMaterial({ color: 0xd8dfe8, roughness: 0.2, metalness: 0.88 });
  for (const px of [-0.72, -0.32, 0.32, 0.72]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, D + 0.02, 16), pinMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(px, -H / 2 + 0.13, 0);
    root.add(pin);
  }

  const screwMat = new THREE.MeshStandardMaterial({ color: 0xdde3eb, roughness: 0.24, metalness: 0.9 });
  const screwPts = [
    [-W / 2 + 0.14, H / 2 - 0.14],
    [W / 2 - 0.14, H / 2 - 0.14],
    [-W / 2 + 0.14, -H / 2 + 0.14],
    [W / 2 - 0.14, -H / 2 + 0.14],
    [0, -H / 2 + 0.20],
  ];
  for (const [sx, sy] of screwPts) {
    for (const sz of [D / 2 + 0.028, -D / 2 - 0.028]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16), screwMat);
      scr.rotation.x = Math.PI / 2;
      scr.position.set(sx, sy, sz);
      root.add(scr);
    }
  }

  const labelGeo = new THREE.PlaneGeometry(W - 0.06, H - 0.06);
  const labelMatA = new THREE.MeshStandardMaterial({
    map: texA,
    alphaTest: 0.45,
    transparent: false,
    roughness: 0.72,
    metalness: 0.02,
    emissive: 0xffffff,
    emissiveMap: texA,
    emissiveIntensity: 0.34,
  });
  const labelA = new THREE.Mesh(labelGeo, labelMatA);
  labelA.position.z = D / 2 + 0.032;
  root.add(labelA);

  const labelMatB = new THREE.MeshStandardMaterial({
    map: texB,
    alphaTest: 0.45,
    transparent: false,
    roughness: 0.72,
    metalness: 0.02,
    emissive: 0xffffff,
    emissiveMap: texB,
    emissiveIntensity: 0.32,
  });
  const labelB = new THREE.Mesh(labelGeo, labelMatB);
  labelB.position.z = -D / 2 - 0.032;
  labelB.rotation.y = Math.PI;
  root.add(labelB);

  return root;
}

// ===================== RETRO TV + GENTLE BREEZE MIST ("ANGIN SEPOY") BACKDROP =====================
function buildBreezeTvBackdrop() {
  bgBreezeMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {
      uSideMix: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uSideMix;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec3 baseA = mix(vec3(0.07, 0.16, 0.14), vec3(0.11, 0.22, 0.19), vUv.y);
        vec3 baseB = mix(vec3(0.16, 0.05, 0.08), vec3(0.24, 0.08, 0.11), vUv.y);
        vec3 baseCol = mix(baseA, baseB, uSideMix);

        float w1 = sin(vUv.x * 3.8 - uTime * 0.85 + sin(vUv.y * 2.4 + uTime * 0.35)) * 0.5 + 0.5;
        float w2 = cos(vUv.x * 6.2 - uTime * 1.25 - cos(vUv.y * 3.6 - uTime * 0.45)) * 0.5 + 0.5;
        float mist = smoothstep(0.35, 0.95, w1 * 0.6 + w2 * 0.4);
        float ribbon = exp(-pow((vUv.y - 0.55 - sin(vUv.x * 3.0 - uTime * 0.9) * 0.12) * 5.2, 2.0));

        vec3 mistTintA = vec3(0.26, 0.58, 0.48);
        vec3 mistTintB = vec3(0.62, 0.22, 0.28);
        vec3 mistTint = mix(mistTintA, mistTintB, uSideMix);

        vec3 col = baseCol + mistTint * (mist * 0.18 + ribbon * 0.11);

        float line = sin(vUv.y * 440.0) * 0.012;
        col -= line;

        gl_FragColor = vec4(max(col, 0.0), 1.0);
      }
    `,
  });
  const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgBreezeMat);
  bgQuad.frustumCulled = false;
  scene.add(bgQuad);
}

// ===================== DUAL-TRACK CONCURRENT HANDWRITING LYRICS PLANE =====================
function initDualLyricPlane() {
  dualLyricCanvas = document.createElement("canvas");
  dualLyricCanvas.width = 1600;
  dualLyricCanvas.height = 900;
  dualLyricCtx = dualLyricCanvas.getContext("2d");

  for (const side of ["A", "B"]) {
    const c1 = document.createElement("canvas");
    c1.width = 1600; c1.height = 420;
    const c2 = document.createElement("canvas");
    c2.width = 1600; c2.height = 420;
    trackCache[side].canvas = c1;
    trackCache[side].ctx = c1.getContext("2d");
    trackCache[side].buf = c2;
    trackCache[side].bufCtx = c2.getContext("2d");
  }

  dualLyricTex = new THREE.CanvasTexture(dualLyricCanvas);
  dualLyricTex.colorSpace = THREE.SRGBColorSpace;
  dualLyricTex.minFilter = THREE.LinearFilter;
  dualLyricTex.magFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: dualLyricTex,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.475), mat);
}

function getActiveItem(list, srcTime) {
  for (const item of list) {
    if (srcTime >= item.s - 0.05 && srcTime <= item.e + 0.10) {
      return item;
    }
  }
  return null;
}

function renderTrackSlot(side, item, srcTime, yCenter, tagLabel) {
  if (!item) return;
  const cache = trackCache[side];
  const W = 1600, H = 420;
  const key = `${side}_${item.s}`;
  const isB = side === "B";
  const accentColor = isB ? "#ff7e8e" : "#80f0c6";
  const glowColor = isB ? "rgba(255, 84, 106, 0.72)" : "rgba(96, 232, 180, 0.68)";
  const accentFill = isB ? "#ffe0e4" : "#e2fff4";

  // Rasterize phrase once per cue
  if (cache.key !== key) {
    cache.key = key;
    const rctx = cache.ctx;
    rctx.clearRect(0, 0, W, H);

    const lines = item.lines;
    const fontSize = lines.length === 1 ? 116 : 94;
    const lineGap = 100;
    const startY = H / 2 - ((lines.length - 1) * lineGap) / 2 + 16;

    // Small subtle clean song tag right above the lyric line so concurrent duet is crystal clear!
    rctx.save();
    rctx.font = 'bold 24px "CleanSans", sans-serif';
    rctx.textAlign = "center";
    rctx.textBaseline = "middle";
    const tagY = startY - fontSize * 0.68;
    rctx.fillStyle = accentColor;
    rctx.shadowColor = "rgba(0,0,0,0.85)";
    rctx.shadowBlur = 6;
    rctx.fillText(tagLabel, W * 0.5, tagY);
    rctx.restore();

    rctx.font = `700 ${fontSize}px "HandCaveat", cursive`;
    rctx.textBaseline = "middle";
    rctx.textAlign = "left";

    let minX = W, maxX = 0;
    for (let li = 0; li < lines.length; li++) {
      const lineStr = lines[li];
      const words = lineStr.split(" ");
      const fullW = rctx.measureText(lineStr).width;
      let curX = (W - fullW) * 0.5;
      const curY = startY + li * lineGap;
      minX = Math.min(minX, curX - 24);
      maxX = Math.max(maxX, curX + fullW + 24);

      for (let wi = 0; wi < words.length; wi++) {
        const word = words[wi];
        const wWidth = rctx.measureText(word).width;
        const spaceW = rctx.measureText(" ").width;
        const isAccent = item.accent && item.accent.includes(word);

        rctx.save();
        rctx.lineWidth = 9;
        rctx.lineJoin = "round";
        rctx.strokeStyle = "rgba(6, 8, 12, 0.90)";
        rctx.strokeText(word, curX, curY);

        rctx.shadowColor = isAccent ? glowColor : "rgba(255, 246, 232, 0.45)";
        rctx.shadowBlur = isAccent ? 18 : 10;
        rctx.fillStyle = isAccent ? accentFill : "#fffaf3";
        rctx.fillText(word, curX, curY);

        if (isAccent) {
          rctx.shadowBlur = 8;
          rctx.strokeStyle = accentColor;
          rctx.lineWidth = 4.5;
          rctx.lineCap = "round";
          rctx.beginPath();
          const uy = curY + fontSize * 0.44;
          rctx.moveTo(curX - 2, uy);
          rctx.quadraticCurveTo(curX + wWidth * 0.5, uy + 6, curX + wWidth + 2, uy - 2);
          rctx.stroke();
        }
        rctx.restore();
        curX += wWidth + spaceW;
      }
    }
    cache.minX = minX;
    cache.maxX = maxX;
  }

  // Fast silky wipe (finishes within 0.38s max so right-side words have ZERO delay!)
  const elapsed = srcTime - item.s;
  const dur = Math.max(0.4, item.e - item.s);
  const revealWindow = Math.min(0.42, dur * 0.32);
  const inP = easeOutCubic(clamp((elapsed + 0.04) / 0.18, 0, 1));
  const outP = smoothstep(item.e - 0.14, item.e + 0.10, srcTime);
  const alphaEnv = clamp((elapsed + 0.05) / 0.14, 0, 1) * (1 - outP);
  if (alphaEnv <= 0.01) return;

  const yShift = (1 - inP) * 18 - outP * 20;
  const wipeProg = easeOutCubic(clamp((elapsed + 0.08) / revealWindow, 0, 1));

  const bctx = cache.bufCtx;
  bctx.clearRect(0, 0, W, H);
  bctx.drawImage(cache.canvas, 0, 0);

  if (wipeProg < 0.995) {
    const span = Math.max(180, cache.maxX - cache.minX);
    const feather = 160;
    const headX = cache.minX - feather * 0.3 + wipeProg * (span + feather * 1.2);
    bctx.save();
    bctx.globalCompositeOperation = "destination-in";
    const maskGrad = bctx.createLinearGradient(headX - feather, 0, headX, 0);
    maskGrad.addColorStop(0, "rgba(0,0,0,1)");
    maskGrad.addColorStop(1, "rgba(0,0,0,0)");
    bctx.fillStyle = maskGrad;
    bctx.fillRect(0, 0, W, H);
    bctx.restore();
  }

  dualLyricCtx.save();
  dualLyricCtx.globalAlpha = alphaEnv;
  dualLyricCtx.translate(W / 2, yCenter + yShift);
  dualLyricCtx.rotate(isB ? -0.010 : 0.010);
  dualLyricCtx.drawImage(cache.buf, -W / 2, -H / 2);
  dualLyricCtx.restore();
}

function drawConcurrentLyrics(srcTime, isPortrait) {
  dualLyricCtx.clearRect(0, 0, dualLyricCanvas.width, dualLyricCanvas.height);

  const itemA = getActiveItem(HARVEY_TRACK, srcTime);
  const itemB = getActiveItem(STRESS_TRACK, srcTime);

  if (itemA && itemB) {
    // BOTH singing simultaneously -> cleanly stacked! Stress Relief on top, Harvey right below (matches Download.mp4!)
    renderTrackSlot("B", itemB, srcTime, 240, "Stress Relief");
    renderTrackSlot("A", itemA, srcTime, 650, "Harvey");
  } else if (itemA) {
    renderTrackSlot("A", itemA, srcTime, 450, "Harvey  •  Her's");
  } else if (itemB) {
    renderTrackSlot("B", itemB, srcTime, 450, "Stress Relief  •  late night drive home");
  }

  dualLyricTex.needsUpdate = true;
}

// ===================== SCENE INITIALIZATION =====================
async function initScene() {
  [imgHarvey, imgStress] = await Promise.all([
    loadImage("./assets/cover_harvey.jpg"),
    loadImage("./assets/cover_stress_relief.jpg"),
  ]);
  await document.fonts.ready;

  renderer = new THREE.WebGLRenderer({ canvas: webglCanvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(36, 9 / 16, 0.1, 100);
  camera.position.set(0, 0.2, 8.9);

  buildBreezeTvBackdrop();

  scene.add(new THREE.AmbientLight(0xe4e0f0, 0.95));
  keyLight = new THREE.DirectionalLight(0xfff4e2, 1.68);
  keyLight.position.set(3.5, 4.5, 5.5);
  scene.add(keyLight);

  rimLightA = new THREE.PointLight(0xff72aa, 4.5, 16);
  rimLightA.position.set(-3.8, 2.2, 2.6);
  scene.add(rimLightA);

  rimLightB = new THREE.PointLight(0x46e0a8, 4.2, 16);
  rimLightB.position.set(3.8, -1.8, 2.4);
  scene.add(rimLightB);

  const texA = createCassetteLabelTexture("A", imgHarvey);
  const texB = createCassetteLabelTexture("B", imgStress);
  cassetteGroup = buildCassette(texA, texB);
  scene.add(cassetteGroup);

  dualLyricPlane = initDualLyricPlane();
  scene.add(dualLyricPlane);

  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  bloomPass = new UnrealBloomPass(new THREE.Vector2(1080, 1920), 0.28, 0.48, 0.74);
  composer.addPass(bloomPass);
  wetVhsPass = new ShaderPass(WetVhsShader);
  composer.addPass(wetVhsPass);

  state.assetsLoaded = true;
}

function configure(audioStart, duration, width, height, speed = 1.025) {
  state.audioStart = audioStart;
  state.duration = duration;
  state.width = width;
  state.height = height;
  state.speed = speed;

  stageCanvas.width = width;
  stageCanvas.height = height;
  renderer.setSize(width, height, false);
  composer.setSize(width, height);
  bloomPass.setSize(width, height);
  wetVhsPass.uniforms.uResolution.value.set(width, height);

  const aspect = width / height;
  camera.aspect = aspect;
  camera.fov = aspect < 1 ? 37 : 32;
  camera.updateProjectionMatrix();
}

// ===================== PER-FRAME RENDER =====================
function renderFrame(t) {
  if (!state.assetsLoaded) return;
  const srcTime = state.audioStart + t * state.speed;
  const sideMix = getSideMix(srcTime);
  const isPortrait = state.width < state.height;

  bgBreezeMat.uniforms.uSideMix.value = sideMix;
  bgBreezeMat.uniforms.uTime.value = t;
  wetVhsPass.uniforms.uTime.value = t;
  wetVhsPass.uniforms.uSideMix.value = sideMix;

  rimLightA.color.setHex(0xff72aa).lerp(new THREE.Color(0xff3848), sideMix);
  rimLightB.color.setHex(0x46e0a8).lerp(new THREE.Color(0xff9e7a), sideMix);

  const spinRate = 2.9 + Math.sin(t * 1.8) * 0.25;
  spoolLeftGroup.rotation.z = -t * spinRate;
  spoolRightGroup.rotation.z = -t * (spinRate * 1.12);

  const tapeProg = clamp(t / Math.max(1, state.duration), 0, 1);
  const rLeft = 1.04 - tapeProg * 0.18;
  const rRight = 0.86 + tapeProg * 0.18;
  tapeRollLeft.scale.set(rLeft, 1, rLeft);
  tapeRollRight.scale.set(rRight, 1, rRight);

  const loopPhase = t * 1.05;
  const swayY = Math.sin(loopPhase * 0.85) * 0.40 + Math.sin(loopPhase * 0.38) * 0.12;
  const swayX = Math.sin(loopPhase * 0.65) * 0.16 + Math.cos(loopPhase * 0.42) * 0.08;
  const swayZ = Math.sin(loopPhase * 0.52) * 0.08;
  const floatX = Math.sin(loopPhase * 0.55) * 0.12;
  const floatY = Math.sin(loopPhase * 1.1) * 0.08 + Math.cos(loopPhase * 0.55) * 0.04;
  const floatZ = Math.cos(loopPhase * 0.8) * 0.20;

  const flipProgress = sideMix;
  const flipSin = Math.sin(flipProgress * Math.PI);

  if (isPortrait) {
    camera.position.set(Math.sin(t * 0.4) * 0.14, 0.16 + Math.cos(t * 0.35) * 0.07, 8.9);
    camera.lookAt(0, 0.12, 0);

    cassetteGroup.scale.setScalar(0.84 + 0.025 * Math.sin(loopPhase * 1.4));
    cassetteGroup.position.set(floatX, -0.78 + floatY, floatZ + flipSin * 0.60);

    dualLyricPlane.scale.setScalar(0.95);
    dualLyricPlane.position.set(0, 1.38 + Math.sin(t * 0.9) * 0.025, 0.45);
    dualLyricPlane.rotation.set(0.03, Math.sin(t * 0.65) * 0.06, 0);
  } else {
    camera.position.set(Math.sin(t * 0.4) * 0.16, 0.08 + Math.cos(t * 0.35) * 0.06, 7.8);
    camera.lookAt(0, 0.05, 0);

    cassetteGroup.scale.setScalar(0.98 + 0.03 * Math.sin(loopPhase * 1.4));
    cassetteGroup.position.set(-1.55 + floatX * 0.8, 0.02 + floatY, floatZ + flipSin * 0.60);

    dualLyricPlane.scale.setScalar(0.92);
    dualLyricPlane.position.set(1.68, 0.06 + Math.sin(t * 0.9) * 0.025, 0.40);
    dualLyricPlane.rotation.set(0.02, -0.14 + Math.sin(t * 0.65) * 0.05, 0);
  }

  cassetteGroup.rotation.set(
    0.12 + swayX + flipSin * 0.28,
    flipProgress * Math.PI + swayY,
    swayZ - flipSin * 0.15
  );

  drawConcurrentLyrics(srcTime, isPortrait);

  composer.render();
  stageCtx.drawImage(webglCanvas, 0, 0, state.width, state.height);
}

// ===================== EXPOSE HEADLESS API & PREVIEW UI =====================
const initPromise = initScene();

window.cassetteAPI = {
  ready: () => initPromise,
  configure,
  renderFrame,
};

const btnPlay = document.getElementById("btn-play");
const btn58 = document.getElementById("btn-58");
const btn27 = document.getElementById("btn-27");
const btn916 = document.getElementById("btn-916");
const btn169 = document.getElementById("btn-169");

function syncButtons() {
  btn58.classList.toggle("active", state.duration > 40);
  btn27.classList.toggle("active", state.duration <= 40);
  btn916.classList.toggle("active", state.width < state.height);
  btn169.classList.toggle("active", state.width > state.height);
}

initPromise.then(() => {
  configure(57.7, 26.2, 1080, 1920, 1.025);
  renderFrame(18.5);

  btn58.onclick = () => { configure(29.8, 53.5, state.width, state.height, 1.025); syncButtons(); renderFrame(18.5); };
  btn27.onclick = () => { configure(57.7, 26.2, state.width, state.height, 1.025); syncButtons(); renderFrame(18.5); };
  btn916.onclick = () => { configure(state.audioStart, state.duration, 1080, 1920, 1.025); syncButtons(); renderFrame(18.5); };
  btn169.onclick = () => { configure(state.audioStart, state.duration, 1920, 1080, 1.025); syncButtons(); renderFrame(18.5); };
  btnPlay.onclick = () => {
    state.playing = !state.playing;
    btnPlay.textContent = state.playing ? "Pause" : "Play Preview";
    if (state.playing) {
      state.playStartWall = performance.now();
      const tick = (now) => {
        if (!state.playing) return;
        const t = ((now - state.playStartWall) / 1000) % state.duration;
        renderFrame(t);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  };
});
