import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import puppeteer from "puppeteer-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(__dirname, "..");
const SCRATCH = path.join("C:\\Users\\Argeswara\\.gemini\\antigravity\\brain\\94c788fd-a001-4eed-8c36-33bb90e2c6cc\\scratch");
const AUDIO_PATH = path.join(WORKSPACE, "Wham! - Last Christmas (Lyrics) - 7clouds.mp3");
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 3457;
const FPS = 60;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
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
  const t0 = Date.now();
  console.log(`\n>>> [THREEJS 3D] Rendering ${duration}s (${width}x${height}) -> ${outPath}`);

  await page.setViewport({ width: Math.max(width, 400), height: Math.max(height, 400), deviceScaleFactor: 1 });
  await page.evaluate((aStart, dur, w, h) => {
    document.getElementById("controls").style.display = "none";
    window.christmasAPI.configure(aStart, dur, w, h);
  }, audioStart, duration, width, height);

  const ff = spawn("ffmpeg", [
    "-y", "-v", "warning",
    "-f", "rawvideo", "-vcodec", "rawvideo",
    "-pix_fmt", "rgba", "-s", `${width}x${height}`, "-r", String(FPS),
    "-i", "pipe:0",
    "-ss", audioStart.toFixed(2), "-t", duration.toFixed(2),
    "-i", AUDIO_PATH,
    "-af", `afade=t=in:st=0:d=0.6,afade=t=out:st=${(duration - 1.8).toFixed(2)}:d=1.8,loudnorm=I=-14:TP=-1.5:LRA=11`,
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-c:a", "aac", "-b:a", "192k", "-shortest",
    outPath,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  // Connect a WebSocket inside the page for zero-overhead raw RGBA binary streaming
  let frameWaiter = null;
  let receivedCount = 0;
  wss.once("connection", (ws) => {
    ws.on("message", (buf) => {
      receivedCount++;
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
      window.christmasAPI.renderFrame(ts);
      const c = document.getElementById("stage-canvas");
      const ctx = c.getContext("2d");
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      window.__ws.send(imgData.data.buffer);
    }, t);
    await waitP;
    if ((f + 1) % 600 === 0 || f === totalFrames - 1) {
      const sec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  [THREEJS ${duration}s ${width}x${height}] ${f + 1}/${totalFrames} (${Math.round(100 * (f + 1) / totalFrames)}%) - ${sec}s`);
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
    await page.evaluate((ww, hh) => window.christmasAPI.configure(0.0, 60.0, ww, hh), w, h);
    for (const ts of [5.0, 21.3, 33.5, 55.5]) {
      await page.evaluate((t) => window.christmasAPI.renderFrame(t), ts);
      const outJpg = path.join(SCRATCH, `three_xmas_${label}_${ts.toFixed(1)}s.jpg`);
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
    await page.goto(`http://127.0.0.1:${PORT}/christmas-3d-studio/index.html`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => window.christmasAPI.ready());

    if (mode === "preview") {
      await renderPreviews(page);
    } else if (mode === "60s") {
      await renderVideo(page, wss, 0.0, 60.0, 1080, 1920, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 60s (9x16).mp4"));
      await renderVideo(page, wss, 0.0, 60.0, 1920, 1080, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 60s (16x9).mp4"));
    } else if (mode === "28s") {
      await renderVideo(page, wss, 16.2, 28.0, 1080, 1920, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 28s Shorts-Reels (9x16).mp4"));
      await renderVideo(page, wss, 16.2, 28.0, 1920, 1080, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 28s Shorts-Reels (16x9).mp4"));
    } else if (mode === "all") {
      await renderVideo(page, wss, 0.0, 60.0, 1080, 1920, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 60s (9x16).mp4"));
      await renderVideo(page, wss, 0.0, 60.0, 1920, 1080, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 60s (16x9).mp4"));
      await renderVideo(page, wss, 16.2, 28.0, 1080, 1920, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 28s Shorts-Reels (9x16).mp4"));
      await renderVideo(page, wss, 16.2, 28.0, 1920, 1080, path.join(WORKSPACE, "Last Christmas - 3D Lyrics 28s Shorts-Reels (16x9).mp4"));
    }
  } finally {
    await browser.close();
    server.close();
  }
})();
