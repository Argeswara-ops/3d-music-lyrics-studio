import * as THREE from "three";
import { FontLoader } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

// ============================================================================
// Exact Word-Level Lyric Timeline (Wham! - Last Christmas)
// ============================================================================

const LYRICS_MASTER = [
  {
    ts: 18.2, te: 22.0,
    words: [
      { text: "Last", wt: 18.42, style: "snow" },
      { text: "Christmas,", wt: 18.55, style: "gold" },
      { text: "I", wt: 19.65, style: "snow" },
      { text: "gave", wt: 20.30, style: "snow" },
      { text: "you", wt: 20.60, style: "snow" },
      { text: "my", wt: 20.90, style: "snow" },
      { text: "heart", wt: 21.18, style: "crimson" },
    ],
  },
  {
    ts: 21.85, te: 26.75,
    words: [
      { text: "But", wt: 21.86, style: "snow" },
      { text: "the", wt: 22.28, style: "snow" },
      { text: "very", wt: 22.60, style: "snow" },
      { text: "next", wt: 23.06, style: "gold" },
      { text: "day,", wt: 23.54, style: "gold" },
      { text: "you", wt: 24.22, style: "snow" },
      { text: "gave", wt: 24.82, style: "snow" },
      { text: "it", wt: 25.12, style: "snow" },
      { text: "away", wt: 25.58, style: "crimson" },
    ],
  },
  {
    ts: 26.55, te: 30.9,
    words: [
      { text: "This", wt: 26.64, style: "snow" },
      { text: "year,", wt: 27.60, style: "gold" },
      { text: "to", wt: 28.64, style: "snow" },
      { text: "save", wt: 29.22, style: "snow" },
      { text: "me", wt: 29.54, style: "snow" },
      { text: "from", wt: 29.86, style: "snow" },
      { text: "tears", wt: 30.12, style: "crimson" },
    ],
  },
  {
    ts: 30.75, te: 34.85,
    words: [
      { text: "I'll", wt: 30.80, style: "snow" },
      { text: "give", wt: 31.64, style: "snow" },
      { text: "it", wt: 31.84, style: "snow" },
      { text: "to", wt: 32.12, style: "snow" },
      { text: "someone", wt: 32.32, style: "gold" },
      { text: "special", wt: 33.14, style: "crimson" },
    ],
  },
  {
    ts: 35.35, te: 39.85,
    words: [
      { text: "Last", wt: 35.55, style: "snow" },
      { text: "Christmas,", wt: 36.52, style: "gold" },
      { text: "I", wt: 37.54, style: "snow" },
      { text: "gave", wt: 38.20, style: "snow" },
      { text: "you", wt: 38.50, style: "snow" },
      { text: "my", wt: 38.80, style: "snow" },
      { text: "heart", wt: 39.08, style: "crimson" },
    ],
  },
  {
    ts: 39.65, te: 44.3,
    words: [
      { text: "But", wt: 39.70, style: "snow" },
      { text: "the", wt: 40.18, style: "snow" },
      { text: "very", wt: 40.48, style: "snow" },
      { text: "next", wt: 41.00, style: "gold" },
      { text: "day,", wt: 41.42, style: "gold" },
      { text: "you", wt: 42.24, style: "snow" },
      { text: "gave", wt: 42.70, style: "snow" },
      { text: "it", wt: 43.02, style: "snow" },
      { text: "away", wt: 43.50, style: "crimson" },
    ],
  },
  {
    ts: 44.45, te: 49.1,
    words: [
      { text: "This", wt: 44.62, style: "snow" },
      { text: "year,", wt: 45.34, style: "gold" },
      { text: "to", wt: 46.60, style: "snow" },
      { text: "save", wt: 47.14, style: "snow" },
      { text: "me", wt: 47.44, style: "snow" },
      { text: "from", wt: 47.80, style: "snow" },
      { text: "tears", wt: 48.06, style: "crimson" },
    ],
  },
  {
    ts: 48.95, te: 53.8,
    words: [
      { text: "I'll", wt: 49.00, style: "snow" },
      { text: "give", wt: 49.56, style: "snow" },
      { text: "it", wt: 49.78, style: "snow" },
      { text: "to", wt: 50.14, style: "snow" },
      { text: "someone", wt: 50.32, style: "gold" },
      { text: "special...", wt: 51.04, style: "crimson" },
      { text: "special", wt: 51.94, style: "gold" },
    ],
  },
];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smoothstep = (t) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOutSine = (t) => 0.5 * (1 - Math.cos(Math.PI * clamp(t)));

// ============================================================================
// Procedural Realistic PBR Textures (Wood, Brick, Pine Needles, Snow)
// ============================================================================

function makeWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#5a3520";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    ctx.fillStyle = `rgba(30, 14, 6, 0.38)`;
    ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = `rgba(130, 82, 48, 0.16)`;
    ctx.fillRect(0, y + 4, 256, 8);
  }
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,210,160,0.06)" : "rgba(20,10,4,0.08)";
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 28 + Math.random() * 40, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePineTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0f3d28";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const ang = (Math.random() - 0.5) * 1.2 + Math.PI / 2;
    ctx.strokeStyle = Math.random() > 0.4 ? "rgba(38, 115, 72, 0.45)" : "rgba(8, 32, 20, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * 10, y + Math.sin(ang) * 10);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSnowTextureNoise() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#cfdce8";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(155,180,210,0.16)";
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStoneTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#48424a";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const off = (y / 32) % 2 === 0 ? 0 : 28;
    for (let x = -32; x < 256; x += 56) {
      const shade = 65 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${shade + 6}, ${shade}, ${shade - 4})`;
      ctx.fillRect(x + off + 3, y + 3, 50, 26);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================================
// Renderer + Cinematic Film Filter Post-Processing
// ============================================================================

const stageCanvas = document.getElementById("stage-canvas");
const stageCtx = stageCanvas.getContext("2d", { willReadFrequently: true });

const glCanvas = document.createElement("canvas");
const renderer = new THREE.WebGLRenderer({
  canvas: glCanvas,
  antialias: true,
  powerPreference: "high-performance",
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060d18);
scene.fog = new THREE.FogExp2(0x0b1626, 0.020);

const camera = new THREE.PerspectiveCamera(45, 9 / 16, 0.1, 160);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(new THREE.Vector2(1080, 1920), 0.48, 0.65, 0.66);
composer.addPass(bloomPass);

// Cinematic Warm Dreamy Christmas Film Filter Shader (Color Grading + Matte Lift + Halation + Vignette + Film Grain)
const FilmFilterShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    varying vec2 vUv;
    float rand(vec2 co) {
      return fract(sin(dot(co.xy ,vec2(12.9898,78.233))) * 43758.5453);
    }
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 c = tex.rgb;
      // 1. Filmic soft matte lift (no harsh crushed blacks)
      c = c * 0.92 + vec3(0.032, 0.026, 0.038);
      // 2. Split-tone Christmas cinema look: cool emerald-teal shadows, warm golden-amber highlights
      float luma = dot(c, vec3(0.299, 0.587, 0.114));
      float sh = clamp(1.0 - luma * 2.0, 0.0, 1.0);
      float hi = clamp((luma - 0.35) * 1.5, 0.0, 1.0);
      c += sh * vec3(-0.01, 0.018, 0.032);
      c += hi * vec3(0.075, 0.035, -0.025);
      // 3. Soft dreamy warm corner glow + radial cinema vignette
      vec2 d = vUv - vec2(0.5);
      float vig = clamp(1.0 - dot(d, d) * 0.95, 0.42, 1.0);
      c *= vig;
      // 4. Subtle organic 35mm film grain
      float grain = (rand(vUv + fract(uTime)) - 0.5) * 0.024;
      c = clamp(c + grain, 0.0, 1.0);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};
const filmPass = new ShaderPass(FilmFilterShader);
composer.addPass(filmPass);

// ============================================================================
// Lighting, Starry Aurora Sky & Moon
// ============================================================================

scene.add(new THREE.HemisphereLight(0x6b93c9, 0x261a14, 0.65));

const moonLight = new THREE.DirectionalLight(0xaac8f0, 0.95);
moonLight.position.set(-14, 22, 14);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.near = 1;
moonLight.shadow.camera.far = 75;
moonLight.shadow.camera.left = -22;
moonLight.shadow.camera.right = 22;
moonLight.shadow.camera.top = 22;
moonLight.shadow.camera.bottom = -22;
scene.add(moonLight);

// Soft sky fill specifically illuminating 3D upper lyrics gently
const lyricLight = new THREE.DirectionalLight(0xffe8cc, 0.95);
lyricLight.position.set(2, 10, 10);
scene.add(lyricLight);

const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(3.4, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff1d4 })
);
moonMesh.position.set(-10, 17, -56);
scene.add(moonMesh);

// Sky Dome with subtle northern winter aurora glow
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: {
    uTime: { value: 0 },
  },
  vertexShader: `
    varying vec3 vPos;
    void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: `
    uniform float uTime;
    varying vec3 vPos;
    void main() {
      vec3 p = normalize(vPos);
      float h = p.y;
      vec3 top = vec3(0.03, 0.06, 0.13);
      vec3 mid = vec3(0.11, 0.08, 0.16);
      vec3 bot = vec3(0.08, 0.11, 0.10);
      vec3 c = h > 0.0 ? mix(mid, top, pow(h, 0.7)) : mix(mid, bot, clamp(-h * 2.5, 0.0, 1.0));
      // Soft aurora shimmer in high sky
      float aurora = sin(p.x * 5.0 + uTime * 0.25) * cos(p.z * 3.0 - uTime * 0.18);
      c += max(0.0, aurora) * smoothstep(0.1, 0.6, h) * vec3(0.04, 0.12, 0.10);
      gl_FragColor = vec4(c, 1.0);
    }
  `,
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(95, 32, 24), skyMat));

// ============================================================================
// Textured Snowy Backyard Ground
// ============================================================================

const snowTex = makeSnowTextureNoise();
const groundGeo = new THREE.PlaneGeometry(110, 110, 56, 56);
groundGeo.rotateX(-Math.PI / 2);
const gPos = groundGeo.attributes.position;
for (let i = 0; i < gPos.count; i++) {
  const x = gPos.getX(i);
  const z = gPos.getZ(i);
  const distCenter = Math.hypot(x, z + 6);
  // Keep backyard patio relatively flat & gentle outer rolling snow hills
  const hills = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.75 * smoothstep((distCenter - 8) / 14);
  gPos.setY(i, hills);
}
groundGeo.computeVertexNormals();
const groundMesh = new THREE.Mesh(
  groundGeo,
  new THREE.MeshStandardMaterial({ map: snowTex, color: 0xd9e5f0, roughness: 0.88, metalness: 0.02 })
);
groundMesh.receiveShadow = true;
scene.add(groundMesh);

// ============================================================================
// Cozy 3D Christmas House (Wood Cabin + Glowing Windows + Chimney Smoke + String Lights)
// ============================================================================

const woodTex = makeWoodTexture();
const stoneTex = makeStoneTexture();
const pineTex = makePineTexture();

const houseGroup = new THREE.Group();
const cabinMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xc88d65, roughness: 0.78 });
const roofMat = new THREE.MeshStandardMaterial({ map: snowTex, color: 0xe6eff8, roughness: 0.85 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x3b2214, roughness: 0.75 });
const glowWindowMat = new THREE.MeshStandardMaterial({
  color: 0xffd888,
  emissive: 0xffaa38,
  emissiveIntensity: 1.85,
  roughness: 0.25,
});

// Main cabin body
const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.4, 6.2), cabinMat);
cabinBody.position.set(0, 2.2, 0);
cabinBody.castShadow = true;
cabinBody.receiveShadow = true;
houseGroup.add(cabinBody);

// Pitched snowy roof (two angled slabs)
for (const side of [-1, 1]) {
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.28, 7.2), roofMat);
  roof.position.set(side * 2.25, 5.2, 0);
  roof.rotation.z = -side * 0.48;
  roof.castShadow = true;
  houseGroup.add(roof);
}
// Front gable triangle fill
const gableShape = new THREE.Shape();
gableShape.moveTo(-4.2, 0);
gableShape.lineTo(4.2, 0);
gableShape.lineTo(0, 2.2);
gableShape.closePath();
const gableMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: 6.1, bevelEnabled: false }), cabinMat);
gableMesh.position.set(0, 4.35, -3.05);
houseGroup.add(gableMesh);

// Stone chimney + warm fireplace glow inside
const chimney = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 3.2, 1.1),
  new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 })
);
chimney.position.set(-2.4, 6.1, -1.0);
chimney.castShadow = true;
houseGroup.add(chimney);

// Cozy wooden porch deck + posts
const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 2.4), trimMat);
porchDeck.position.set(0, 0.12, 4.2);
porchDeck.receiveShadow = true;
houseGroup.add(porchDeck);
for (const px of [-3.9, -1.4, 1.4, 3.9]) {
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 8), trimMat);
  post.position.set(px, 1.9, 5.15);
  houseGroup.add(post);
}
const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.20, 2.7), roofMat);
porchRoof.position.set(0, 3.7, 4.25);
porchRoof.rotation.x = 0.18;
houseGroup.add(porchRoof);

// Warm glowing mullioned windows (front + side)
for (const wx of [-2.4, 2.4]) {
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.45, 0.16), trimMat);
  frame.position.set(wx, 2.25, 3.12);
  houseGroup.add(frame);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.22), glowWindowMat);
  glass.position.set(wx, 2.25, 3.21);
  houseGroup.add(glass);
  // Window crossbars
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.05), trimMat);
  barV.position.set(wx, 2.25, 3.22);
  const barH = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.05), trimMat);
  barH.position.set(wx, 2.25, 3.22);
  houseGroup.add(barV, barH);
}
// Front wooden door + Christmas wreath!
const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.45, 0.14), trimMat);
door.position.set(0, 1.45, 3.1);
houseGroup.add(door);
const wreath = new THREE.Mesh(
  new THREE.TorusGeometry(0.34, 0.10, 10, 22),
  new THREE.MeshStandardMaterial({ map: pineTex, color: 0x165e3b, roughness: 0.75 })
);
wreath.position.set(0, 1.95, 3.21);
houseGroup.add(wreath);
const wreathBow = new THREE.Mesh(
  new THREE.SphereGeometry(0.09, 10, 10),
  new THREE.MeshStandardMaterial({ color: 0xd9223a, roughness: 0.35 })
);
wreathBow.position.set(0, 1.62, 3.26);
houseGroup.add(wreathBow);

// Warm light spilling out of the house onto the snowy yard + porch ceiling light!
const houseGlowLight = new THREE.PointLight(0xffb862, 5.2, 24, 1.4);
houseGlowLight.position.set(0, 2.8, 5.4);
houseGroup.add(houseGlowLight);
const porchAmbient = new THREE.PointLight(0xffd296, 2.6, 14, 1.3);
porchAmbient.position.set(0, 3.3, 4.0);
houseGroup.add(porchAmbient);

// Draped Christmas fairy lights along the porch roof edge
const houseFairyBulbs = [];
const bulbPalette = [0xffdc73, 0xff4764, 0x62d9ff, 0x7bff9e];
for (let i = 0; i <= 22; i++) {
  const u = i / 22;
  const lx = -4.2 + u * 8.4;
  const ly = 3.42 - Math.sin((u * 4 % 1) * Math.PI) * 0.18;
  const col = bulbPalette[i % bulbPalette.length];
  const mat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.5 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mat);
  bulb.position.set(lx, ly, 5.56);
  houseGroup.add(bulb);
  houseFairyBulbs.push({ mat, ph: i * 0.45 });
}

houseGroup.position.set(-1.5, 0, -13.2);
houseGroup.rotation.y = 0.24;
scene.add(houseGroup);

// ============================================================================
// Backyard BBQ Grill / Firepit + People Gathering ("Orang-orang Bakar-bakar")
// ============================================================================

const bbqGroup = new THREE.Group();
// Stone firepit / Charcoal BBQ grill stand
const grillStand = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.28, 0.85, 12),
  new THREE.MeshStandardMaterial({ color: 0x26282e, metalness: 0.7, roughness: 0.4 })
);
grillStand.position.y = 0.42;
bbqGroup.add(grillStand);
const grillBowl = new THREE.Mesh(
  new THREE.CylinderGeometry(0.68, 0.45, 0.36, 20),
  new THREE.MeshStandardMaterial({ color: 0x1e2026, metalness: 0.75, roughness: 0.35 })
);
grillBowl.position.y = 0.92;
grillBowl.castShadow = true;
bbqGroup.add(grillBowl);

// Glowing hot charcoal embers bed
const emberMat = new THREE.MeshStandardMaterial({
  color: 0xff5a1f,
  emissive: 0xff4500,
  emissiveIntensity: 2.2,
  roughness: 0.5,
});
const embers = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.06, 18), emberMat);
embers.position.y = 1.07;
bbqGroup.add(embers);

// Grill grate bars + food skewers roasting on top!
for (let gx = -0.45; gx <= 0.45; gx += 0.15) {
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.05, 6), grillStand.material);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(gx, 1.13, 0);
  bbqGroup.add(bar);
}
// Flickering warm orange BBQ fire light illuminating faces of people around it!
const bbqLight = new THREE.PointLight(0xff7d29, 3.8, 12, 1.6);
bbqLight.position.set(0, 1.6, 0);
bbqGroup.add(bbqLight);

bbqGroup.position.set(2.3, 0, -5.8);
scene.add(bbqGroup);

// Rising BBQ Embers/Sparks & Chimney Smoke Puffs
const smokePuffs = [];
const smokeMat = new THREE.MeshStandardMaterial({ color: 0xc8d2de, transparent: true, opacity: 0.24, roughness: 1.0 });
for (let i = 0; i < 16; i++) {
  const puff = new THREE.Mesh(new THREE.SphereGeometry(0.22 + (i % 3) * 0.08, 10, 10), smokeMat.clone());
  scene.add(puff);
  smokePuffs.push({ mesh: puff, phase: i / 16, kind: i < 8 ? "chimney" : "bbq" });
}

// Stylized 3D People in Cozy Winter Jackets/Beanies Gathered Around BBQ & Yard!
function buildCozyPerson(coatHex, hatHex, hasMug = false, tendingGrill = false) {
  const p = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x222733, roughness: 0.8 });
  const beanieMat = new THREE.MeshStandardMaterial({ color: hatHex, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xeebca0, roughness: 0.65 });

  // Legs
  for (const lx of [-0.14, 0.14]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.09, 0.78, 10), pantsMat);
    leg.position.set(lx, 0.39, 0);
    leg.castShadow = true;
    p.add(leg);
  }
  // Puffer winter jacket torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.52, 8, 14), coatMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  p.add(torso);

  // Cozy scarf
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.075, 8, 18), beanieMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.44;
  p.add(scarf);

  // Head + knit winter beanie
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 16), skinMat);
  head.position.y = 1.66;
  head.castShadow = true;
  p.add(head);
  const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), beanieMat);
  beanie.position.y = 1.70;
  p.add(beanie);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf4f7ff, roughness: 0.85 }));
  pom.position.y = 1.94;
  p.add(pom);

  // Arms
  const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 6, 10), coatMat);
  lArm.position.set(-0.33, 1.15, 0.10);
  lArm.rotation.set(-0.4, 0, 0.25);
  p.add(lArm);

  const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 6, 10), coatMat);
  if (tendingGrill) {
    rArm.position.set(0.28, 1.10, 0.28);
    rArm.rotation.set(-1.1, 0, -0.2);
    // BBQ skewer/tongs in hand!
    const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8 }));
    skewer.rotation.x = Math.PI / 2;
    skewer.position.set(0, -0.28, 0.28);
    rArm.add(skewer);
  } else if (hasMug) {
    rArm.position.set(0.28, 1.15, 0.22);
    rArm.rotation.set(-0.95, 0, -0.25);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 10), new THREE.MeshStandardMaterial({ color: 0xd9384a }));
    mug.position.set(0, -0.24, 0.10);
    rArm.add(mug);
  } else {
    rArm.position.set(0.33, 1.15, 0.10);
    rArm.rotation.set(-0.3, 0, -0.25);
  }
  p.add(rArm);

  return { group: p, rArm, torso };
}

const people = [];
const peopleSpecs = [
  [1.35, -5.8, 1.45, 0xb82438, 0xf2f4f8, false, true],   // Person tending the BBQ grill!
  [3.25, -5.1, -2.2, 0x1d6846, 0xd83248, true, false],   // Friend holding hot cocoa mug
  [2.95, -6.7, -0.75, 0xc87d2e, 0x1e5c40, true, false],  // Friend warming up by grill
  [0.65, -7.2, 0.45, 0x2c4b75, 0xd83248, false, false],  // Family member chatting near porch
];
for (const [px, pz, prot, cHex, hHex, mug, grill] of peopleSpecs) {
  const person = buildCozyPerson(cHex, hHex, mug, grill);
  person.group.position.set(px, 0, pz);
  person.group.rotation.y = prot;
  scene.add(person.group);
  people.push({ ...person, baseRot: prot, tendingGrill: grill, ph: px * 1.3 });
}

// ============================================================================
// Realistic Textured 3D Christmas Trees & Gift Boxes
// ============================================================================

const treeLightsAnimated = [];
const rotatingStars = [];
const pineMat1 = new THREE.MeshStandardMaterial({ map: pineTex, color: 0x154d34, roughness: 0.78 });
const pineMat2 = new THREE.MeshStandardMaterial({ map: pineTex, color: 0x1b6040, roughness: 0.74 });
const snowRimMat = new THREE.MeshStandardMaterial({ map: snowTex, color: 0xe6f0fa, roughness: 0.8 });
const starMat = new THREE.MeshStandardMaterial({ color: 0xffe07d, emissive: 0xffb830, emissiveIntensity: 1.5, metalness: 0.7, roughness: 0.2 });

function createStarShape(outerR = 0.28, innerR = 0.12) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}
const starGeo = new THREE.ExtrudeGeometry(createStarShape(), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 });
starGeo.center();

function buildRealisticTree(scale = 1.0, seed = 1, isHero = false) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.30, 1.0, 10),
    new THREE.MeshStandardMaterial({ map: woodTex, color: 0x4f2e1c, roughness: 0.9 })
  );
  trunk.position.y = 0.5;
  trunk.castShadow = true;
  g.add(trunk);

  const tiers = [
    { y: 1.35, r: 1.65, h: 1.45, m: pineMat1 },
    { y: 2.05, r: 1.38, h: 1.35, m: pineMat2 },
    { y: 2.75, r: 1.12, h: 1.25, m: pineMat1 },
    { y: 3.38, r: 0.86, h: 1.12, m: pineMat2 },
    { y: 3.95, r: 0.62, h: 0.95, m: pineMat1 },
    { y: 4.42, r: 0.38, h: 0.78, m: pineMat2 },
  ];
  tiers.forEach((tr, ti) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tr.r, tr.h, 16), tr.m);
    cone.position.y = tr.y;
    cone.rotation.y = ti * 0.45;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);

    const snow = new THREE.Mesh(new THREE.TorusGeometry(tr.r * 0.91, 0.045, 7, 22), snowRimMat);
    snow.rotation.x = Math.PI / 2;
    snow.position.y = tr.y - tr.h * 0.45;
    g.add(snow);
  });

  if (isHero) {
    const baubleMats = [
      new THREE.MeshStandardMaterial({ color: 0xd42238, metalness: 0.88, roughness: 0.14 }),
      new THREE.MeshStandardMaterial({ color: 0xf2bf4e, metalness: 0.9, roughness: 0.14 }),
    ];
    for (let i = 0; i < 24; i++) {
      const u = i / 23;
      const y = 0.95 + u * 3.5;
      const rad = (1.56 * (1 - u) + 0.15) * 0.97;
      const ang = u * Math.PI * 7.2 + seed;
      const col = bulbPalette[(i + seed) % bulbPalette.length];
      const bMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.35 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), bMat);
      bulb.position.set(Math.cos(ang) * rad, y, Math.sin(ang) * rad);
      g.add(bulb);
      treeLightsAnimated.push({ mat: bMat, phase: i * 0.5 + seed });

      if (i % 2 === 0 && i < 20) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.10, 12, 12), baubleMats[(i + seed) % 2]);
        b.position.set(Math.cos(ang + 0.65) * (rad + 0.04), y - 0.1, Math.sin(ang + 0.65) * (rad + 0.04));
        g.add(b);
      }
    }
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.y = 4.96;
    g.add(star);
    rotatingStars.push(star);

    const tLight = new THREE.PointLight(0xffcf6e, 1.8, 10, 1.6);
    tLight.position.set(0, 3.2, 0.8);
    g.add(tLight);
  }
  g.scale.setScalar(scale);
  return g;
}

// Hero decorated Christmas tree cleanly to the left of the house & porch (ZERO clipping, visible in 9:16 & 16:9!)
const heroTree = buildRealisticTree(1.00, 1, true);
heroTree.position.set(-6.5, 0, -8.2);
scene.add(heroTree);

// Second decorated tree cleanly to the right of the backyard
const sideTree = buildRealisticTree(0.98, 3, true);
sideTree.position.set(5.8, 0, -9.6);
scene.add(sideTree);

// Surrounding winter pine forest framing the distant backdrop (zero house overlap!)
for (const [x, z, sc] of [
  [-13.5, -16, 1.3], [-10.5, -23, 1.2], [11.5, -16, 1.3], [9.5, -23, 1.15],
  [-15.5, -8, 1.25], [14.5, -6, 1.2], [-4.5, -27, 1.1], [3.5, -27, 1.15],
]) {
  const tr = buildRealisticTree(sc, Math.abs(Math.round(x + z)), false);
  tr.position.set(x, 0, z);
  scene.add(tr);
}

// Gift boxes nestled neatly under the left hero Christmas tree
for (const [gx, gz, rot, col] of [[-5.9, -7.0, 0.3, 0xd4223a], [-7.0, -7.2, -0.4, 0x1d7d48], [-6.4, -6.5, 0.8, 0xc89a28]]) {
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.52, 0.62),
    new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 })
  );
  box.position.set(gx, 0.26, gz);
  box.rotation.y = rot;
  box.castShadow = true;
  const rib = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.54, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xf8cf6a, metalness: 0.75, roughness: 0.2 })
  );
  box.add(rib);
  scene.add(box);
}

// ============================================================================
// REAL FLYING 3D SANTA CLAUS IN SLEIGH + REINDEER ("Santa Terbang")
// ============================================================================

function buildFlyingSantaSleigh() {
  const g = new THREE.Group();
  const sleighRed = new THREE.MeshStandardMaterial({ color: 0xc4182e, roughness: 0.35, metalness: 0.2 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd268, emissive: 0xd99b26, emissiveIntensity: 0.5, metalness: 0.85, roughness: 0.2 });
  const deerMat = new THREE.MeshStandardMaterial({ color: 0x7a4b2a, roughness: 0.75 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xff2b3d, emissive: 0xff1e30, emissiveIntensity: 2.2 });

  // Sleigh runners & body
  for (const rz of [-0.42, 0.42]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), goldMat);
    runner.position.set(-1.5, -0.35, rz);
    g.add(runner);
  }
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.95), sleighRed);
  sleighBody.position.set(-1.5, 0.12, 0);
  g.add(sleighBody);

  // Santa sitting inside sleigh with white beard & red hat!
  const santaBody = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), sleighRed);
  santaBody.position.set(-1.6, 0.65, 0);
  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 14), new THREE.MeshStandardMaterial({ color: 0xffcfb4 }));
  santaHead.position.set(-1.55, 1.15, 0);
  const santaBeard = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), snowRimMat);
  santaBeard.position.set(-1.42, 1.03, 0);
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.52, 12), sleighRed);
  hatCone.position.set(-1.62, 1.48, 0);
  hatCone.rotation.z = 0.35;
  const giftBag = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), new THREE.MeshStandardMaterial({ color: 0x8d5228, roughness: 0.85 }));
  giftBag.position.set(-2.05, 0.62, 0);
  g.add(santaBody, santaHead, santaBeard, hatCone, giftBag);

  // 3 Reindeer pulling in front (+X direction)
  const deerList = [];
  for (let d = 0; d < 3; d++) {
    const dg = new THREE.Group();
    const dx = 0.55 + d * 1.45;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.58, 6, 10), deerMat);
    body.rotation.z = Math.PI / 2;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.48, 8), deerMat);
    neck.position.set(0.32, 0.28, 0);
    neck.rotation.z = -0.35;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), deerMat);
    head.position.set(0.48, 0.50, 0);
    dg.add(body, neck, head);

    // Antlers
    for (const az of [-0.10, 0.10]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.36, 6), goldMat);
      ant.position.set(0.40, 0.72, az);
      ant.rotation.z = 0.3;
      dg.add(ant);
    }
    // Rudolph red glowing nose on lead reindeer!
    if (d === 2) {
      const rNose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), noseMat);
      rNose.position.set(0.64, 0.50, 0);
      dg.add(rNose);
    }
    dg.position.set(dx, 0.08, (d === 1 ? 0.22 : d === 0 ? -0.18 : 0));
    g.add(dg);
    deerList.push({ dg, baseY: dg.position.y, ph: d * 0.9 });
  }

  // Golden magic reins & glow light
  const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.6, 6), goldMat);
  rein.rotation.z = Math.PI / 2;
  rein.position.set(0.8, 0.38, 0);
  g.add(rein);

  const magicLight = new THREE.PointLight(0xffd778, 3.0, 16, 1.5);
  magicLight.position.set(0, 0.5, 0);
  g.add(magicLight);

  g.scale.setScalar(0.85);
  return { group: g, deerList };
}

const flyingSanta = buildFlyingSantaSleigh();
scene.add(flyingSanta.group);

// ============================================================================
// Falling 3D Snow
// ============================================================================

function makeSnowSprite() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(225,240,255,0.6)");
  g.addColorStop(1, "rgba(225,240,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const snowCount = 550;
const snowBase = [];
const snowPos = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i++) {
  const x = (Math.random() - 0.5) * 34;
  const y = Math.random() * 18;
  const z = (Math.random() - 0.5) * 36 - 6;
  snowBase.push({ x, y, z, vy: 0.9 + Math.random() * 1.1, ph: Math.random() * Math.PI * 2 });
  snowPos[i * 3] = x;
  snowPos[i * 3 + 1] = y;
  snowPos[i * 3 + 2] = z;
}
const snowGeo = new THREE.BufferGeometry();
snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
scene.add(new THREE.Points(
  snowGeo,
  new THREE.PointsMaterial({ size: 0.20, map: makeSnowSprite(), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
));

// ============================================================================
// Unobstructed 3D Beveled Lyrics Placed Cleanly in Upper Sky Zone!
// ============================================================================

let loadedFont = null;
const lyricGroups = [];

function easeOutBack(t, s = 1.35) {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

function create3DWordMesh(text, size, styleKind) {
  const geo = new TextGeometry(text, {
    font: loadedFont,
    size,
    depth: size * 0.22,
    curveSegments: 8,
    bevelEnabled: true,
    bevelThickness: size * 0.04,
    bevelSize: size * 0.024,
    bevelSegments: 3,
  });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const width = bb.max.x - bb.min.x;
  const height = bb.max.y - bb.min.y;
  // Center geometry vertically & horizontally around its own pivot for clean 3D flips!
  geo.translate(-width * 0.5, -height * 0.5, -(size * 0.11));

  let color = 0xf4f8ff, emissive = 0x769cd4, emInt = 0.46, metalness = 0.15, roughness = 0.22;
  if (styleKind === "gold") {
    color = 0xffe082; emissive = 0xe8961e; emInt = 0.72; metalness = 0.75; roughness = 0.16;
  } else if (styleKind === "crimson") {
    color = 0xff6e88; emissive = 0xe61c42; emInt = 0.80; metalness = 0.35; roughness = 0.20;
  }
  // IMPORTANT: transparent = false so 3D beveled letters are ALWAYS 100% solid & glowy (never see-through!)
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: emInt,
    metalness,
    roughness,
    transparent: false,
  });
  return { mesh: new THREE.Mesh(geo, mat), width, baseEmInt: emInt };
}

function build3DLyricPhrase(words, size = 0.42, maxLineW = 3.8) {
  const group = new THREE.Group();
  const measured = words.map((w) => {
    const s = w.style !== "snow" ? size * 1.08 : size;
    return { ...w, ...create3DWordMesh(w.text, s, w.style), size: s };
  });

  const spaceW = size * 0.40;
  const lines = [[]];
  let curW = 0;
  for (const item of measured) {
    if (curW > 0 && curW + spaceW + item.width > maxLineW) {
      lines.push([]);
      curW = 0;
    }
    lines[lines.length - 1].push(item);
    curW += (curW > 0 ? spaceW : 0) + item.width;
  }

  const lineHeight = size * 1.56;
  const wordAnimList = [];
  lines.forEach((ln, li) => {
    const totalW = ln.reduce((acc, it) => acc + it.width, 0) + spaceW * Math.max(0, ln.length - 1);
    let x = -totalW / 2;
    const y = (lines.length - 1) * 0.5 * lineHeight - li * lineHeight;
    for (const it of ln) {
      const cx = x + it.width * 0.5;
      it.mesh.position.set(cx, y, 0);
      group.add(it.mesh);
      wordAnimList.push({ ...it, baseX: cx, baseY: y });
      x += it.width + spaceW;
    }
  });
  return { group, wordAnimList };
}

async function initFontsAndLyrics() {
  const loader = new FontLoader();
  loadedFont = await new Promise((res, rej) => {
    loader.load("./fonts/gentilis_bold.typeface.json", res, undefined, rej);
  });

  // Build separate 9:16 (compact 3-line) and 16:9 (wide 2-line) lyric groups so 16:9 never touches top edge or roof!
  LYRICS_MASTER.forEach((seg, idx) => {
    const builtP = build3DLyricPhrase(seg.words, 0.40, 4.3);
    const builtL = build3DLyricPhrase(seg.words, 0.43, 6.8);
    builtP.group.visible = false;
    builtL.group.visible = false;
    scene.add(builtP.group);
    scene.add(builtL.group);
    lyricGroups.push({ ...seg, portrait: builtP, landscape: builtL, idx });
  });
}

// ============================================================================
// Silky Continuous Camera Orbit (Zero Cuts, Zero JJ, Zero Blocked Lyrics!)
// ============================================================================

let activeDuration = 60.0;
let activeAudioStart = 0.0;

function setViewportSize(W, H) {
  stageCanvas.width = W;
  stageCanvas.height = H;
  renderer.setSize(W, H, false);
  composer.setSize(W, H);
  bloomPass.resolution.set(W, H);
  camera.aspect = W / H;
  camera.fov = H > W ? 52 : 42;
  camera.updateProjectionMatrix();
}

function renderFrameAt(t) {
  if (!loadedFont) return;
  const songT = activeAudioStart + t;
  const W = stageCanvas.width;
  const H = stageCanvas.height;
  const isPortrait = H > W;

  skyMat.uniforms.uTime.value = t;
  filmPass.uniforms.uTime.value = t;

  // 1. One continuous, silky-smooth cinematic camera arc around the cozy house & BBQ backyard!
  const uProg = clamp(t / Math.max(1, activeDuration));
  const arcAng = -0.32 + uProg * 0.64; // smooth sweeping orbit from left-front to right-front
  const camRadius = isPortrait ? 15.2 : 12.2;
  const camX = Math.sin(arcAng) * camRadius * 0.50;
  const camZ = -4.2 + Math.cos(arcAng) * camRadius;
  const camY = (isPortrait ? 3.2 : 2.7) + 0.35 * Math.sin(uProg * Math.PI);

  camera.position.set(camX, camY, camZ);
  // Look slightly upward so house/BBQ/people sit cleanly in lower half & starry sky stays open on top!
  camera.lookAt(-0.2, isPortrait ? 4.2 : 3.8, -8.5);

  // 2. Gentle warm firelight & house fairy light shimmer (smooth, no strobing)
  bbqLight.intensity = 3.4 + 0.7 * Math.sin(t * 7.5) + 0.4 * Math.cos(t * 11.3);
  emberMat.emissiveIntensity = 1.9 + 0.5 * Math.sin(t * 6.0);
  for (const hb of houseFairyBulbs) {
    hb.mat.emissiveIntensity = 1.15 + 0.55 * Math.sin(t * 1.8 + hb.ph);
  }
  for (const tl of treeLightsAnimated) {
    tl.mat.emissiveIntensity = 1.0 + 0.55 * Math.sin(t * 1.9 + tl.phase);
  }
  for (const st of rotatingStars) st.rotation.y = t * 0.7;

  // 3. Animate Cozy People around BBQ (tending grill, sipping hot cocoa, chatting!)
  for (const p of people) {
    p.torso.rotation.x = 0.04 * Math.sin(t * 1.4 + p.ph);
    p.group.rotation.y = p.baseRot + 0.09 * Math.sin(t * 0.7 + p.ph);
    if (p.tendingGrill) {
      p.rArm.rotation.x = -1.1 + 0.14 * Math.sin(t * 2.2);
    } else {
      p.rArm.rotation.x = -0.85 + 0.08 * Math.sin(t * 1.3 + p.ph);
    }
  }

  // 4. Animate Chimney & BBQ Smoke Puffs
  for (const sm of smokePuffs) {
    const prog = (t * (sm.kind === "bbq" ? 0.28 : 0.16) + sm.phase) % 1.0;
    if (sm.kind === "chimney") {
      // Chimney world position approx (-4.6, 7.6, -12.6)
      sm.mesh.position.set(-4.6 + prog * 1.4 + 0.2 * Math.sin(t + sm.phase * 6), 7.6 + prog * 4.2, -12.6 - prog * 0.8);
    } else {
      sm.mesh.position.set(2.3 + 0.2 * Math.sin(t * 1.5 + sm.phase * 6), 1.25 + prog * 2.6, -5.8 + 0.15 * Math.cos(t + sm.phase * 5));
    }
    const sc = 0.5 + prog * 1.8;
    sm.mesh.scale.setScalar(sc);
    sm.mesh.material.opacity = (1 - prog) * 0.24;
  }

  // 5. FLYING 3D SANTA SLEIGH + REINDEER gliding high across the starry moonlit sky above lyrics!
  const sleighLoop = ((t * 0.045 + 0.14) % 1.0);
  const slX = -16.5 + sleighLoop * 33.0;
  const slY = (isPortrait ? 12.2 : 10.6) + Math.sin(sleighLoop * Math.PI) * 1.2;
  const slZ = -23.0 + Math.sin(sleighLoop * Math.PI) * 2.0;
  flyingSanta.group.position.set(slX, slY, slZ);
  flyingSanta.group.rotation.z = 0.14 * Math.cos(sleighLoop * Math.PI);
  flyingSanta.group.rotation.y = -0.18;
  for (const dl of flyingSanta.deerList) {
    dl.dg.position.y = dl.baseY + 0.12 * Math.sin(t * 4.8 + dl.ph);
    dl.dg.rotation.z = 0.10 * Math.cos(t * 4.8 + dl.ph);
  }

  // 6. Falling 3D Snow
  const sArr = snowGeo.attributes.position.array;
  for (let i = 0; i < snowCount; i++) {
    const sb = snowBase[i];
    sArr[i * 3] = sb.x + 0.5 * Math.sin(t * 0.7 + sb.ph);
    sArr[i * 3 + 1] = (((sb.y - sb.vy * t) % 18) + 18) % 18;
    sArr[i * 3 + 2] = sb.z;
  }
  snowGeo.attributes.position.needsUpdate = true;

  // 7. Position Active 3D Lyric Phrase Cleanly in Unobstructed Upper Sky in front of Camera!
  // Compute camera forward/right/up vectors so lyrics sit cleanly in the upper starry sky!
  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);
  const camRight = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0, 1, 0)).normalize();
  const camUp = new THREE.Vector3().crossVectors(camRight, camDir).normalize();
  const distToCam = isPortrait ? 9.4 : 7.8;
  const upOffset = isPortrait ? 1.75 : 1.25;

  for (const st of lyricGroups) {
    const activeSet = isPortrait ? st.portrait : st.landscape;
    const otherSet = isPortrait ? st.landscape : st.portrait;
    otherSet.group.visible = false;

    // Solid non-fading 3D AE Transition Window:
    // Enters cleanly at st.ts - 0.15, exits via smooth 3D whip/sweep-up + scale-down over [st.te - 0.20 .. st.te + 0.35]
    const exitStart = st.te - 0.22;
    const exitEnd = st.te + 0.34;
    const inWin = songT >= st.ts - 0.20 && songT <= exitEnd;
    activeSet.group.visible = inWin;
    if (!inWin) continue;

    const uLine = clamp((songT - st.ts) / Math.max(0.2, st.te - st.ts));
    const dirSign = st.idx % 2 === 0 ? 1 : -1;

    // Smooth AE 3D glide + exit sweep (NO ghostly semi-transparent alpha fade!)
    let exitP = 0;
    if (songT > exitStart) {
      exitP = easeInOutSine((songT - exitStart) / (exitEnd - exitStart));
    }
    const exitFlyX = -dirSign * 4.5 * Math.pow(exitP, 1.8);
    const exitFlyY = 1.6 * Math.pow(exitP, 1.8);
    const exitScale = Math.max(0.001, 1.0 - Math.pow(exitP, 2.2));

    const sideDrift = dirSign * (0.30 - 0.60 * easeInOutSine(uLine)) + exitFlyX;
    const zPush = -0.50 * uLine - 1.4 * Math.pow(exitP, 1.8);

    const targetPos = camera.position.clone()
      .addScaledVector(camDir, distToCam + zPush)
      .addScaledVector(camUp, upOffset + 0.05 * Math.sin(t * 1.2) + exitFlyY)
      .addScaledVector(camRight, sideDrift);

    activeSet.group.position.copy(targetPos);
    activeSet.group.scale.setScalar(exitScale);
    activeSet.group.quaternion.copy(camera.quaternion);
    activeSet.group.rotateY(dirSign * (0.12 * (0.5 - uLine) + 0.85 * exitP));
    activeSet.group.rotateX(0.04 * Math.sin(uLine * Math.PI) - 0.45 * exitP);

    for (const w of activeSet.wordAnimList) {
      const dt = songT - w.wt;
      if (dt < -0.10) {
        w.mesh.visible = false;
      } else {
        w.mesh.visible = true;
        // Solid 3D Flip-Up + Spring Scale-In (zero transparency ghosting!)
        const u = clamp((dt + 0.10) / 0.32);
        const pop = easeOutBack(u, 1.25);
        const sc = Math.max(0.001, pop);
        w.mesh.scale.setScalar(sc);
        w.mesh.rotation.x = (1 - easeOutCubic(u)) * 1.35; // 77 deg 3D flip up into place!
        w.mesh.position.set(w.baseX, w.baseY - 0.12 * (1 - easeOutCubic(u)), 0.18 * (1 - easeOutCubic(u)));
        // Crisp glowing pulse right as each word lands (glowy without blowing out!)
        const glowBoost = dt >= -0.04 && dt <= 0.75 ? Math.sin(clamp((dt + 0.04) / 0.79) * Math.PI) * 0.55 : 0;
        w.mesh.material.emissiveIntensity = w.baseEmInt + glowBoost;
      }
    }
  }

  // 8. Render WebGL + Bloom + Cinematic Film Filter
  composer.render();
  stageCtx.drawImage(glCanvas, 0, 0);

  // 9. Clean TikTok Watermark "@gustavogaming2" (no title cards!)
  const scaleUI = isPortrait ? W / 1080 : H / 1080;
  stageCtx.save();
  const badgeTxt = "TikTok  •  @gustavogaming2";
  stageCtx.font = `600 ${Math.round(24 * scaleUI)}px "Segoe UI", sans-serif`;
  const tw = stageCtx.measureText(badgeTxt).width;
  const bx = W / 2;
  const by = H - Math.round((isPortrait ? 84 : 46) * scaleUI);
  const bw = tw + Math.round(44 * scaleUI);
  const bh = Math.round(46 * scaleUI);

  stageCtx.fillStyle = "rgba(10, 16, 22, 0.52)";
  stageCtx.strokeStyle = "rgba(255, 222, 155, 0.40)";
  stageCtx.lineWidth = 1.5;
  stageCtx.beginPath();
  stageCtx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, bh / 2);
  stageCtx.fill();
  stageCtx.stroke();
  stageCtx.textAlign = "center";
  stageCtx.textBaseline = "middle";
  stageCtx.fillStyle = "rgba(255, 242, 218, 0.94)";
  stageCtx.fillText(badgeTxt, bx, by + 1);
  stageCtx.restore();

  let masterBlack = 0;
  if (t < 0.7) masterBlack = 1 - smoothstep(t / 0.7);
  else if (t > activeDuration - 1.3) masterBlack = 1 - smoothstep((activeDuration - t) / 1.3);
  if (masterBlack > 0.005) {
    stageCtx.fillStyle = `rgba(0, 0, 0, ${masterBlack})`;
    stageCtx.fillRect(0, 0, W, H);
  }
}

// ============================================================================
// Headless Hook + Browser Controls
// ============================================================================

let readyResolve;
const readyPromise = new Promise((r) => (readyResolve = r));

window.christmasAPI = {
  ready: () => readyPromise,
  configure: (audioStart, duration, width, height) => {
    activeAudioStart = audioStart;
    activeDuration = duration;
    setViewportSize(width, height);
  },
  renderFrame: (t) => renderFrameAt(t),
};

let audio = null;
function getAudio() {
  if (!audio) audio = new Audio("../Wham! - Last Christmas (Lyrics) - 7clouds.mp3");
  return audio;
}
let playing = false;
let localT = 0;
let lastNow = performance.now();

function raf(now) {
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (playing) {
    localT += dt;
    if (localT >= activeDuration) {
      localT = 0;
      getAudio().currentTime = activeAudioStart;
    }
    renderFrameAt(localT);
  }
  requestAnimationFrame(raf);
}

initFontsAndLyrics().then(() => {
  setViewportSize(1080, 1920);
  renderFrameAt(20.5);
  readyResolve(true);
  requestAnimationFrame(raf);
});

const btnPlay = document.getElementById("btn-play");
btnPlay.onclick = () => {
  const au = getAudio();
  if (playing) {
    playing = false;
    au.pause();
    btnPlay.textContent = "Play Preview";
  } else {
    au.currentTime = activeAudioStart + localT;
    au.play();
    playing = true;
    btnPlay.textContent = "Pause";
  }
};
document.getElementById("btn-60").onclick = () => {
  activeAudioStart = 0.0; activeDuration = 60.0; localT = 0;
  document.getElementById("btn-60").classList.add("active");
  document.getElementById("btn-28").classList.remove("active");
  renderFrameAt(0);
};
document.getElementById("btn-28").onclick = () => {
  activeAudioStart = 16.2; activeDuration = 28.0; localT = 0;
  document.getElementById("btn-28").classList.add("active");
  document.getElementById("btn-60").classList.remove("active");
  renderFrameAt(0);
};
document.getElementById("btn-916").onclick = () => {
  setViewportSize(1080, 1920);
  document.getElementById("btn-916").classList.add("active");
  document.getElementById("btn-169").classList.remove("active");
  renderFrameAt(localT);
};
document.getElementById("btn-169").onclick = () => {
  setViewportSize(1920, 1080);
  document.getElementById("btn-169").classList.add("active");
  document.getElementById("btn-916").classList.remove("active");
  renderFrameAt(localT);
};
