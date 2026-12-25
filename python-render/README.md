# Python 3D Video Renderer

Kumpulan script Python (`OpenCV` + `Pillow` + `NumPy` + `FFmpeg`) untuk merender ulang video Hari Ibu 60 fps langsung ke `.mp4`.

## Cara Menjalankan
Buka terminal di folder `python-render`:

```powershell
# Render Hannah Montana (60s Dreamy Filter + ornamen 3D mulai dari "And it's been so long")
python render_hannah_montana_dreamy.py all     # atau 9x16 / 16x9

# Render A Song For Mama (60s Dreamy 3D)
python render_song_for_mama.py all            # atau 9x16 / 16x9

# Render Last Christmas (3D Lyrics Edit 60s & 28s Shorts/Reels)
python render_last_christmas_3d.py all         # atau 60s / 28s / preview
```

## File yang Bisa Kamu Edit
- `render_core.py` — daftar foto, fungsi kamera 3D, gradasi warna, dan font/kutipan.
- `render_hannah_montana_am.py` — ubah `CUT_TIMES`, `QUOTES_AM`, `AUDIO_START`, atau jumlah ornamen 3D (`Ornament3DField`).
- `render_song_for_mama.py` — ubah `QUOTES_MAMA`, `AUDIO_START`, dan durasi transisi.
