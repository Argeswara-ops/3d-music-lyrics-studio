"""
Boyz II Men - A Song For Mama - 60s 60fps Dreamy 3D Edit
Run: python render_song_for_mama.py [9x16 | 16x9 | all]
"""
import sys
import math
import time
import subprocess
import numpy as np
import cv2
import render_core as core

AUDIO_START = 44.90
DURATION = 60.00
TOTAL_FRAMES = int(core.FPS * DURATION)

QUOTES_MAMA = [
    (0.4, 4.6, "A Song For Mama", "For every step you guided with grace", True),
    (5.2, 10.6, "Mama, you were our first home\nand our safest place in the world.", "", False),
    (11.2, 16.6, "You held our little hands,\nand never stopped holding our hearts.", "", False),
    (17.2, 22.6, "Through every storm and season,\nyour love never once faded.", "", False),
    (23.2, 28.6, "A mother's love is the quiet miracle\nbehind every good thing in us.", "", False),
    (29.2, 34.6, "Thank you for loving us endlessly,\neven on our hardest days.", "", False),
    (35.2, 40.6, "Everything we are, and hope to be,\nwe owe to your strength and warmth.", "", False),
    (41.2, 46.6, "May your days always shine as warmly\nas the love you give so freely.", "", False),
    (47.2, 53.0, "You are the queen of our hearts,\ncherished beyond words.", "", False),
    (53.6, 59.6, "Happy Mother's Day", "Always loved, forever grateful", True),
]

def get_card_pose(slot_idx, t, t_start, t_end, half_trans, w, h, is_portrait, beat_pulse):
    cy_off = -h * (0.055 if is_portrait else 0.092)
    focal = 1220.0 if not is_portrait else 1100.0
    sep_x, sep_y = w * (0.98 if is_portrait else 0.88), h * (0.48 if is_portrait else 0.52)
    in_style, out_style = slot_idx % 4, (slot_idx + 1) % 4
    t_hero0, t_hero1 = t_start + half_trans, t_end - half_trans
    hero_dur = max(0.1, t_hero1 - t_hero0)

    in_presets = [(-13.0, 4.0, 44.0, 12.0), (-12.0, -7.0, 38.0, 22.0), (13.0, -4.0, -44.0, -12.0), (12.0, 7.0, -38.0, -22.0)]
    out_presets = [(13.0, -4.0, -44.0, -12.0), (12.0, 7.0, -38.0, -22.0), (-13.0, 4.0, 44.0, 12.0), (-12.0, -7.0, 38.0, 22.0)]
    ry0, rx0, tx0, ty0 = in_presets[in_style]
    ry1, rx1, tx1, ty1 = out_presets[out_style]

    beat_z = -28.0 * beat_pulse
    float_y = 12.0 * math.sin(t * 1.55 + slot_idx * 1.3)
    float_rz = 2.0 * math.sin(t * 0.95 + slot_idx * 0.8)

    if t < t_hero0:
        p = core.clamp((t - (t_start - half_trans)) / (2.0 * half_trans))
        u = core.ease_in_out_quart(p)
        inv = 1.0 - u
        if in_style == 0:
            tx, ty, tz, ry, rx, rz = tx0 + sep_x * inv, cy_off + ty0 + float_y * u + 32.0 * inv, 100.0 + 280.0 * (inv ** 1.3) + beat_z * u, ry0 - 46.0 * inv, rx0 + 10.0 * inv, float_rz * u + 6.0 * inv
        elif in_style == 1:
            tx, ty, tz, ry, rx, rz = tx0 + sep_x * 0.90 * inv, cy_off + ty0 + sep_y * 0.45 * inv + float_y * u, 100.0 + 320.0 * (inv ** 1.3) + beat_z * u, ry0 - 42.0 * inv, rx0 - 24.0 * inv, float_rz * u + 5.0 * inv
        elif in_style == 2:
            tx, ty, tz, ry, rx, rz = tx0 - sep_x * inv, cy_off + ty0 + float_y * u - 28.0 * inv, 100.0 + 280.0 * (inv ** 1.3) + beat_z * u, ry0 + 46.0 * inv, rx0 - 10.0 * inv, float_rz * u - 6.0 * inv
        else:
            tx, ty, tz, ry, rx, rz = tx0 - sep_x * 0.90 * inv, cy_off + ty0 - sep_y * 0.48 * inv + float_y * u, 100.0 + 320.0 * (inv ** 1.3) + beat_z * u, ry0 + 42.0 * inv, rx0 + 24.0 * inv, float_rz * u - 5.0 * inv
        return tx, ty, tz, rx, ry, rz, core.smoothstep(core.clamp((p - 0.08) / 0.55)), 16.0 * (math.sin(math.pi * p) ** 1.5), (1.0, 0.0) if in_style in (0, 2) else (0.85, 0.52), 1.0, focal
    elif t <= t_hero1:
        u = core.clamp((t - t_hero0) / hero_dur)
        s = core.ease_in_out_sine(u)
        return tx0 + (tx1 - tx0) * s, cy_off + ty0 + (ty1 - ty0) * s + float_y, 100.0 - 210.0 * s + beat_z, rx0 + (rx1 - rx0) * s, ry0 + (ry1 - ry0) * s, float_rz, 1.0, 0.0, (1.0, 0.0), 1.0 + 0.13 * u, focal
    else:
        p = core.clamp((t - t_hero1) / (2.0 * half_trans))
        u = core.ease_in_out_quart(p)
        if out_style == 0:
            tx, ty, tz, ry, rx, rz = tx1 - sep_x * u, cy_off + ty1 + float_y * (1.0 - u) - 32.0 * u, -110.0 + 280.0 * (u ** 1.3), ry1 + 46.0 * u, rx1 - 10.0 * u, float_rz * (1.0 - u) - 6.0 * u
        elif out_style == 1:
            tx, ty, tz, ry, rx, rz = tx1 - sep_x * 0.90 * u, cy_off + ty1 - sep_y * 0.45 * u + float_y * (1.0 - u), -110.0 + 320.0 * (u ** 1.3), ry1 + 42.0 * u, rx1 + 24.0 * u, float_rz * (1.0 - u) - 5.0 * u
        elif out_style == 2:
            tx, ty, tz, ry, rx, rz = tx1 + sep_x * u, cy_off + ty1 + float_y * (1.0 - u) + 28.0 * u, -110.0 + 280.0 * (u ** 1.3), ry1 - 46.0 * u, rx1 + 10.0 * u, float_rz * (1.0 - u) + 6.0 * u
        else:
            tx, ty, tz, ry, rx, rz = tx1 + sep_x * 0.90 * u, cy_off + ty1 + sep_y * 0.40 * u + float_y * (1.0 - u), -110.0 + 320.0 * (u ** 1.3), ry1 - 42.0 * u, rx1 - 24.0 * u, float_rz * (1.0 - u) + 5.0 * u
        return tx, ty, tz, rx, ry, rz, 1.0 - core.smoothstep(core.clamp((p - 0.38) / 0.55)), 16.0 * (math.sin(math.pi * p) ** 1.5), (1.0, 0.0) if out_style in (0, 2) else (0.85, 0.52), 1.13, focal

def render(width, height, out_path):
    is_portrait = height > width
    audio_path = core.WORKSPACE / core.AUDIO_MAMA
    t_start = time.time()
    print(f"\n>>> Rendering A Song For Mama 3D ({width}x{height}) -> {out_path}", flush=True)

    cards, dom_colors = [], []
    for fn in core.PHOTOS_MAMA:
        bgra, dom_bgr = core.make_framed_card_rgba(core.WORKSPACE / fn, int(width * (0.82 if is_portrait else 0.52)), int(height * (0.55 if is_portrait else 0.58)), border_rgb=(250, 238, 228))
        cards.append(bgra)
        dom_colors.append(dom_bgr)

    env = core.extract_rms_envelope(audio_path, AUDIO_START, DURATION)
    beat_pulse_arr = np.convolve(np.clip(np.maximum(0.0, np.diff(env, prepend=env[0])) * 6.0 + env * 0.45, 0.0, 1.0), np.array([0.15, 0.35, 0.35, 0.15], dtype=np.float32), mode="same")
    quote_bands = [(t0, t1, core.prerender_quote_bands(width, height, txt, sub, is_t, "A SONG FOR MAMA  •  MOTHER'S DAY", is_portrait)) for t0, t1, txt, sub, is_t in QUOTES_MAMA]
    base_grad_u8 = np.clip(core.make_base_gradient(width, height, (40, 22, 36), (26, 20, 32)) * 0.78, 0, 255).astype(np.uint8)
    particles = core.FastParticles(width, height, count=42 if is_portrait else 52, seed=202)

    lw, lh = 160, int(160 * height / width)
    yy_l, xx_l = np.mgrid[0:lh, 0:lw].astype(np.float32)
    scrim_top = int(height * (0.68 if is_portrait else 0.72))
    scrim_grad = np.linspace(0.0, 0.56, height - scrim_top, dtype=np.float32)[:, None, None]
    scrim_inv, scrim_add = 1.0 - scrim_grad, np.array([22, 12, 24], dtype=np.float32)[None, None, :] * scrim_grad

    n_photos, half_trans = len(cards), 0.38
    step = (DURATION - 0.6) / n_photos
    slots = [(0.3 + i * step, 0.3 + (i + 1) * step) for i in range(n_photos)]

    cmd = [
        "ffmpeg", "-y", "-v", "warning", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(core.FPS), "-i", "pipe:0",
        "-ss", f"{AUDIO_START:.2f}", "-t", f"{DURATION:.2f}", "-i", str(audio_path),
        "-af", f"afade=t=in:st=0:d=1.2,afade=t=out:st={DURATION-2.2:.2f}:d=2.2,loudnorm=I=-14:TP=-1.5:LRA=11",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_path)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for fidx in range(TOTAL_FRAMES):
            t = fidx / float(core.FPS)
            beat = float(env[min(fidx, len(env) - 1)])
            bpulse = float(beat_pulse_arr[min(fidx, len(beat_pulse_arr) - 1)])
            active_idx = min(n_photos - 1, max(0, int((t - 0.3) / step)))
            next_idx = min(n_photos - 1, active_idx + 1)
            frac = core.clamp(((t - 0.3) - active_idx * step) / step)
            dom_bgr = np.array(dom_colors[active_idx], dtype=np.float32) * (1.0 - frac) + np.array(dom_colors[next_idx], dtype=np.float32) * frac

            f1 = np.exp(-(((xx_l - lw * (0.25 + 0.24 * math.sin(t * 0.35))) ** 2 + (yy_l - lh * (0.22 + 0.16 * math.cos(t * 0.41))) ** 2) / (lw * 0.42) ** 2))[:, :, None] * np.array([110, 165, 245], dtype=np.float32) * (0.30 + 0.20 * beat)
            f2 = np.exp(-(((xx_l - lw * (0.78 + 0.20 * math.cos(t * 0.30))) ** 2 + (yy_l - lh * (0.75 + 0.17 * math.sin(t * 0.37))) ** 2) / (lw * 0.45) ** 2))[:, :, None] * np.array([165, 130, 235], dtype=np.float32) * (0.26 + 0.18 * beat)
            canvas = cv2.add(base_grad_u8, cv2.resize(np.clip(f1 + f2 + dom_bgr[None, None, :] * 0.28, 0, 255).astype(np.uint8), (width, height)))

            render_list = sorted([(p[2], i, *p) for i, (ts, te) in enumerate(slots) if (ts - half_trans) <= t <= (te + half_trans) for p in [get_card_pose(i, t, ts, te, half_trans, width, height, is_portrait, bpulse)]], key=lambda x: -x[0])
            for _, i, tx, ty, tz, rx, ry, rz, op, bmag, bdir, zm, foc in render_list:
                core.composite_fluid_card(canvas, cards[i], tx, ty, tz, rx, ry, rz, opacity=op, motion_blur=bmag, blur_dir=bdir, inner_zoom=zm, focal=foc)

            bloom_up = cv2.resize(cv2.GaussianBlur(cv2.resize(canvas, (width // 4, height // 4)), (19, 19), 0), (width, height))
            b_str = 0.16 * (0.85 + 0.30 * beat)
            canvas = cv2.addWeighted(canvas, 1.0 - b_str * 0.35, bloom_up, b_str, 0)
            particles.draw(canvas, t, beat)

            canvas[scrim_top:height, :] = np.clip(canvas[scrim_top:height, :].astype(np.float32) * scrim_inv + scrim_add, 0, 255).astype(np.uint8)
            for qt0, qt1, bands in quote_bands:
                if qt0 <= t <= qt1:
                    u = core.ease_out_quart((t - qt0) / 0.60) if t < qt0 + 0.60 else (core.ease_out_quart((qt1 - t) / 0.60) if t > qt1 - 0.60 else 1.0)
                    dy_q = int((1.0 - u) * 24) if t < qt0 + 0.60 else (int((1.0 - u) * -14) if t > qt1 - 0.60 else 0)
                    if u > 0.01:
                        for b_idx, (x0, y0, x1, y1, rgb_f, a_f) in enumerate(bands):
                            dy = dy_q if (len(bands) == 1 or b_idx > 0) else 0
                            yd0, yd1 = max(0, y0 + dy), min(height, y1 + dy)
                            if yd1 > yd0:
                                ys0 = yd0 - (y0 + dy)
                                a_eff = a_f[ys0:ys0 + (yd1 - yd0)] * u
                                canvas[yd0:yd1, x0:x1] = np.clip(rgb_f[ys0:ys0 + (yd1 - yd0)] * a_eff + canvas[yd0:yd1, x0:x1].astype(np.float32) * (1.0 - a_eff), 0, 255).astype(np.uint8)

            if t < 0.7:
                cv2.convertScaleAbs(canvas, alpha=core.smoothstep(t / 0.7), beta=0, dst=canvas)
            elif t > DURATION - 1.3:
                cv2.convertScaleAbs(canvas, alpha=core.smoothstep((DURATION - t) / 1.3), beta=0, dst=canvas)
            proc.stdin.write(canvas.tobytes())
        proc.stdin.close()
        if proc.wait() != 0:
            raise RuntimeError("FFmpeg render failed")
    finally:
        if proc.poll() is None:
            proc.kill()
    print(f"<<< Finished {out_path} in {time.time() - t_start:.1f}s", flush=True)

if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "all"
    if arg in ("9x16", "all"):
        render(1080, 1920, core.OUTPUT_DIR / "A Song For Mama - Mothers Day 3D (9x16).mp4")
    if arg in ("16x9", "all"):
        render(1920, 1080, core.OUTPUT_DIR / "A Song For Mama - Mothers Day 3D (16x9).mp4")
