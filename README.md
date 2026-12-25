# 🎬 3D Music & Lyrics Video Studio

Kumpulan studio rendering video lirik 3D (*Three.js WebGL*, *GLSL Post-Processing Shaders*, *Puppeteer + FFmpeg*, *Python*, & *Remotion*) untuk membuat video musik bertema sinematik 60 fps (`9:16` TikTok/Reels/Shorts & `16:9` YouTube) lengkap dengan thumbnail dan aset visual.

<p align="center">
  <img src="Last%20Christmas%20-%20Thumbnail%20YouTube%20(16x9).jpg" alt="Last Christmas 3D Lyrics Preview" width="48%" />
  <img src="Harvey%20x%20Stress%20Relief%20-%20Thumbnail%20YouTube%20(16x9).jpg" alt="Harvey x Stress Relief 3D Cassette Preview" width="48%" />
</p>

---

## ✨ Studio & Modul di Dalam Project Ini

### 1. `cassette-3d-studio/` — *Harvey × Stress Relief (Mashup)*
Studio WebGL 3D **kaset retro berputar dua sisi** dengan animasi lirik tulisan tangan (*handwritten reveal*):
- **3D Two-Sided Cassette (`scene.js`)**: Side A (*Her's — Invitation to Her's*) & Side B (*late night drive home — Am I sinking or Am I swimming?*) dengan jendela transparan, spool pita bergigi yang terus berputar, serta *flip* 180° mengikuti vokal lagu.
- **Dual-Track Concurrent Lyrics**: Menampilkan lirik **Stress Relief** dan **Harvey** bersamaan secara sinkron memakai font tulisan tangan `Caveat`.
- **Retro TV + Wet-Glass VHS Shader (`WetVhsShader`)**: Latar kabut angin sepoy-sepoy (*breeze mist*), *scanline* TV jadul, kilau tetes air di layar kaca, serta *analog tape speed mastering* (`1.025x`) untuk keamanan copyright.
- **Render CLI (`render.mjs`)**: Mendukung `preview`, `27s` (`26.2s` Shorts/Reels), dan `58s` (`53.5s` versi lengkap) pada resolusi `1080×1920` dan `1920×1080` @ 60 fps.

### 2. `christmas-3d-studio/` — *Last Christmas (Wham!) 3D Scene*
Dunia musim dingin Natal 3D sinematik berbasis Three.js:
- Kabin kayu bercahaya hangat, lampu peri teras, pohon Natal 3D & kotak kado, empat karakter 3D berkumpul di sekitar panggangan BBQ hangat, asap cerobong, salju turun, serta Santa Claus & rusa terbang melintasi langit malam.
- Teks lirik 3D beveled solid dengan *3D flip-up* & *sweep-up* serta `UnrealBloomPass` + `FilmFilterShader`.
- Mendukung `preview`, `60s`, dan `28s` Shorts/Reels (`9:16` & `16:9` @ 60 fps).

### 3. `web-3d-studio/`, `python-render/`, & `remotion-3d/`
- **`web-3d-studio/`**: Studio Web 3D interaktif berbasis Three.js (`app.js`, `server.mjs`).
- **`python-render/`**: Pipeline render video berbasis Python/OpenCV/Pillow (`render_core.py`, `render_hannah_montana_am.py`, `render_hannah_montana_dreamy.py`, `render_song_for_mama.py`, `render_last_christmas_3d.py`).
- **`remotion-3d/`**: Eksperimen komposisi video React/Remotion (`MothersDay3D.tsx`, `Root.tsx`).

---

## 🛠️ Tech Stack
- **3D & Shaders**: Three.js, GLSL Fragment/Vertex Shaders (`UnrealBloomPass`, custom `WetVhsShader` / `FilmFilterShader`)
- **Headless Frame Capture & Encoding**: Node.js, Puppeteer-Core, WebSocket raw RGBA streaming, FFmpeg (`libx264`, `aac`, `loudnorm`)
- **Scripting & Compositing**: Python (Pillow, OpenCV, NumPy, Faster-Whisper untuk sinkronisasi lirik)

---

## 🚀 Cara Menjalankan Render Lokal

### Prasyarat
- **Node.js** (v18+) & **Google Chrome**
- **FFmpeg** tersedia di `PATH`
- Letakkan file audio `.mp3` sumber di root folder sebelum merender (file `.mp3` & `.mp4` diabaikan oleh `.gitignore` untuk menjaga ukuran repo dan hak cipta).

### Render Studio Kaset 3D (`cassette-3d-studio`)
```powershell
cd christmas-3d-studio
npm install

cd ..\cassette-3d-studio
node render.mjs preview   # Cek preview frame ke folder scratch
node render.mjs 27s       # Render Shorts/Reels 9:16 & 16:9 (60 fps)
node render.mjs 58s       # Render versi penuh 9:16 & 16:9 (60 fps)
```

### Render Studio Natal 3D (`christmas-3d-studio`)
```powershell
cd christmas-3d-studio
npm install
node render.mjs preview
node render.mjs 28s
node render.mjs 60s
```

---

<p align="center">
  <img src="gustavogaming2%20-%20Profile%20Picture.png" alt="gustavogaming2 Avatar" width="120" />
  <br />
  <sub>Created by <b>Argeswara-ops</b> • Creator Assets for <b>gustavogaming2</b></sub>
</p>
