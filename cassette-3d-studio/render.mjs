import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire("c:\\Users\\Argeswara\\Downloads\\musik edit\\christmas-3d-studio\\package.json");
const { WebSocketServer } = require("ws");
const puppeteer = require("puppeteer-core");

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(__dirname, "..");
const SCRATCH = "C:\\Users\\Argeswara\\.gemini\\antigravity\\brain\\94c788fd-a001-4eed-8c36-33bb90e2c6cc\\scratch";
const AUDIO_PATH = path.join(WORKSPACE, "Harvey (Her's) x Stress Relief (late night drive home) (MASHUP) - yann.mp3");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 3459;
const FPS = 60;
const TAPE_SPEED = 1.025; // +2.5% subtle vintage Walkman speed/pitch shift for Content-ID safety + authentic analog feel

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".ttf": "font/ttf",
  ".mp3": "audio/mpeg",
};

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    let rel = urlPath.replace(/^\/+/, "");
    if (rel.endsWith("/")) rel += "index.html";
    const filePath = path.resolve(WORKSPACE, rel);
    if (!filePath.startsWith(WORKSPACE) || !fs.existsSync(filePath)) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
  const wss = new WebSocketServer({ server });
  return new Promise((resolve) => {
    server.listen(PORT, "127.0.0.1", () => resolve({ server, wss }));
  });
}

async function renderVideo(page, wss, audioStart, duration, width, height, outPath) {
  const totalFrames = Math.round(duration * FPS);
  const srcDuration = duration * TAPE_SPEED;
  const t0 = Date.now();
  console.log(`\n>>> [CASSETTE 3D] Rendering ${duration}s (${width}x${height}) src=${audioStart}s+${srcDuration.toFixed(2)}s -> ${outPath}`);

  await page.setViewport({ width: Math.max(width, 400), height: Math.max(height, 400), deviceScaleFactor: 1 });
  await page.evaluate((aStart, dur, w, h, spd) => {
    document.getElementById("controls").style.display = "none";
    window.cassetteAPI.configure(aStart, dur, w, h, spd);
  }, audioStart, duration, width, height, TAPE_SPEED);

  const audioFilter = [
    `asetrate=48000*${TAPE_SPEED}`,
    "aresample=48000",
    "highpass=f=55",
    "lowpass=f=15200",
    "equalizer=f=320:width_type=o:w=1.5:g=1.4",
    "afade=t=in:st=0:d=0.6",
    `afade=t=out:st=${(duration - 1.8).toFixed(2)}:d=1.8`,
    "loudnorm=I=-14:TP=-1.5:LRA=11",
  ].join(",");

  const ff = spawn("ffmpeg", [
    "-y", "-v", "warning",
    "-f", "rawvideo", "-vcodec", "rawvideo",
    "-pix_fmt", "rgba", "-s", `${width}x${height}`, "-r", String(FPS),
    "-i", "pipe:0",
    "-ss", audioStart.toFixed(2), "-t", srcDuration.toFixed(2),
    "-i", AUDIO_PATH,
    "-af", audioFilter,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "192k", "-shortest",
    outPath,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  let frameWaiter = null;
  wss.once("connection", (ws) => {
    ws.on("message", (buf) => {
      const ok = ff.stdin.write(buf);
      if (ok) {
        if (frameWaiter) { const r = frameWaiter; frameWaiter = null; r(); }
      } else {
        ff.stdin.once("drain", () => {
          if (frameWaiter) { const r = frameWaiter; frameWaiter = null; r(); }
        });
      }
    });
  });

  await page.evaluate((port) => {
    window.__ws = new WebSocket(`ws://127.0.0.1:${port}`);
    window.__wsReady = new Promise((res) => (window.__ws.onopen = res));
  }, PORT);
  await page.evaluate(() => window.__wsReady);

  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    const waitP = new Promise((res) => (frameWaiter = res));
    await page.evaluate((ts) => {
      window.cassetteAPI.renderFrame(ts);
      const c = document.getElementById("stage-canvas");
      const ctx = c.getContext("2d");
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      window.__ws.send(imgData.data.buffer);
    }, t);
    await waitP;
    if ((f + 1) % 600 === 0 || f === totalFrames - 1) {
      const sec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  [CASSETTE ${duration}s ${width}x${height}] ${f + 1}/${totalFrames} (${Math.round(100 * (f + 1) / totalFrames)}%) - ${sec}s`);
    }
  }

  await page.evaluate(() => window.__ws.close());
  ff.stdin.end();
  const code = await new Promise((res) => ff.on("close", res));
  if (code !== 0) throw new Error(`FFmpeg exited ${code}`);
  console.log(`<<< Finished ${outPath} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

async function renderPreviews(page) {
  await page.evaluate(() => {
    document.getElementById("controls").style.display = "none";
  });
  for (const [w, h, label] of [[1080, 1920, "9x16"], [1920, 1080, "16x9"]]) {
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.evaluate((ww, hh, spd) => window.cassetteAPI.configure(57.7, 26.2, ww, hh, spd), w, h, TAPE_SPEED);
    for (const ts of [6.5, 9.5, 13.5, 22.0]) {
      await page.evaluate((t) => window.cassetteAPI.renderFrame(t), ts);
      const outJpg = path.join(SCRATCH, `duet_${label}_${ts.toFixed(1)}s.jpg`);
      await page.screenshot({ path: outJpg, type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: w, height: h } });
      console.log(`  Saved preview: ${outJpg}`);
    }
  }
}

(async () => {
  const mode = process.argv[2] || "preview";
  const { server, wss } = await startServer();
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error("PAGEERROR:", e));
    await page.goto(`http://127.0.0.1:${PORT}/cassette-3d-studio/index.html`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.cassetteAPI.ready());

    if (mode === "preview") {
      await renderPreviews(page);
    } else if (mode === "27s") {
      await renderVideo(page, wss, 57.7, 26.2, 1080, 1920, path.join(WORKSPACE, "Harvey x Stress Relief - Cassette 3D Lyrics 27s Shorts-Reels (9x16).mp4"));
      await renderVideo(page, wss, 57.7, 26.2, 1920, 1080, path.join(WORKSPACE, "Harvey x Stress Relief - Cassette 3D Lyrics 27s Shorts-Reels (16x9).mp4"));
    } else if (mode === "58s" || mode === "56s") {
      await renderVideo(page, wss, 29.8, 53.5, 1080, 1920, path.join(WORKSPACE, "Harvey x Stress Relief - Cassette 3D Lyrics 58s (9x16).mp4"));
      await renderVideo(page, wss, 29.8, 53.5, 1920, 1080, path.join(WORKSPACE, "Harvey x Stress Relief - Cassette 3D Lyrics 58s (16x9).mp4"));
    }
  } finally {
    await browser.close();
    server.close();
  }
})();
