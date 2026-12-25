"""
Hannah Montana (Rex Orange County) - 60s 60fps Dreamy Mother's Day 3D Edit
Starts at "And it's been so long..." (140.80s), unhurried 18 unique photos (~3.3s each)
with rich 3D ornaments and lush pastel rose-gold dreamy photo filter (no frantic JJ cuts).
Run: python render_hannah_montana_dreamy.py [9x16 | 16x9 | all]
"""
import sys
import math
import time
import subprocess
import numpy as np
import cv2
import render_core as core
from render_hannah_montana_am import Ornament3DField

AUDIO_START = 140.80   # "And it's been so long, but I still recall..."
DURATION = 60.00
TOTAL_FRAMES = int(core.FPS * DURATION)

QUOTES_HANNAH = [
    (0.4, 4.8, "Happy Mother's Day", "To the heart and soul of our home", True),
    (5.3, 10.7, "Home isn't just a place —\nit is wherever you are, Mom.", "", False),
    (11.3, 16.7, "In every memory we cherish,\nyour love is the warmest light.", "", False),
    (17.3, 22.7, "Thank you for every quiet sacrifice\nand every gentle smile.", "", False),
    (23.3, 28.7, "You taught us how to love deeply,\nstay kind, and stand strong.", "", False),
    (29.3, 34.7, "No matter how grown we get,\nwe will always need our Mama.", "", False),
    (35.3, 40.7, "Your prayers carried us through\ndays you never knew were heavy.", "", False),
    (41.3, 46.7, "Every laugh in these photographs\nbegins with your endless care.", "", False),
    (47.3, 53.0, "Forever proud and eternally grateful\nto call you our Mother.", "", False),
    (53.6, 59.6, "We Love You, Mom", "Today, tomorrow, and always", True),
]

# 18 unique photos across 60s (~3.33s each), aligned smoothly to musical bars:
# 6 photos in Phase 1 (0..21.98s "And it's been so long...") -> ~3.66s each
# 12 photos in Phase 2 (21.98..60.0s "Oh, how I miss you, Hannah Montana...") -> ~3.17s each
CUT_TIMES = (
    [0.0, 3.66, 7.32, 10.98, 14.64, 18.30, 21.98]
    + [round(21.98 + (i + 1) * (38.02 / 12.0), 3) for i in range(11)]
    + [60.0]
)

def get_dreamy_pose(slot_idx, t, ts, te, ht_in, ht_out, w, h, is_portrait, is_chorus):
    cy_off = -h * (0.055 if is_portrait else 0.092)
    focal = 1220.0 if not is_portrait else 1100.0
    sep_x, sep_y = w * (1.00 if is_portrait else 0.90), h * (0.46 if is_portrait else 0.50)
    in_style, out_style = slot_idx % 4, (slot_idx + 1) % 4
    t_hero0, t_hero1 = ts + ht_in, te - ht_out
    hero_dur = max(0.1, t_hero1 - t_hero0)

    sweep = 1.22 if is_chorus else 0.95
    in_p = [(-12.0 * sweep, 3.5, 36.0, 10.0), (-10.5 * sweep, -6.0, 30.0, 16.0), (12.0 * sweep, -3.5, -36.0, -10.0), (10.5 * sweep, 6.0, -30.0, -16.0)]
    out_p = [(12.0 * sweep, -3.5, -36.0, -10.0), (10.5 * sweep, 6.0, -30.0, -16.0), (-12.0 * sweep, 3.5, 36.0, 10.0), (-10.5 * sweep, -6.0, 30.0, 16.0)]
    ry0, rx0, tx0, ty0 = in_p[in_style]
    ry1, rx1, tx1, ty1 = out_p[out_style]

    float_y = (11.0 if is_chorus else 8.5) * math.sin(t * (1.30 if is_chorus else 0.95) + slot_idx * 1.2)
    float_rz = (1.8 if is_chorus else 1.3) * math.sin(t * (0.85 if is_chorus else 0.65) + slot_idx * 0.8)

    if slot_idx == 0 and t < t_hero0:
        t = t_hero0

    if t < t_hero0 and ht_in > 0.01:
        p = core.clamp((t - (ts - ht_in)) / (2.0 * ht_in))
        inv = 1.0 - core.ease_in_out_quart(p)
        if in_style == 0:
            tx, ty, tz, ry, rx, rz = tx0 + sep_x * inv, cy_off + ty0 + float_y * (1 - inv) + 28.0 * inv, 100.0 + 270.0 * (inv ** 1.3), ry0 - 44.0 * inv, rx0 + 10.0 * inv, float_rz * (1 - inv) + 6.0 * inv
        elif in_style == 1:
            tx, ty, tz, ry, rx, rz = tx0 + sep_x * 0.90 * inv, cy_off + ty0 + sep_y * 0.44 * inv + float_y * (1 - inv), 100.0 + 300.0 * (inv ** 1.3), ry0 - 40.0 * inv, rx0 - 22.0 * inv, float_rz * (1 - inv) + 5.0 * inv
        elif in_style == 2:
            tx, ty, tz, ry, rx, rz = tx0 - sep_x * inv, cy_off + ty0 + float_y * (1 - inv) - 26.0 * inv, 100.0 + 270.0 * (inv ** 1.3), ry0 + 44.0 * inv, rx0 - 10.0 * inv, float_rz * (1 - inv) - 6.0 * inv
        else:
            tx, ty, tz, ry, rx, rz = tx0 - sep_x * 0.90 * inv, cy_off + ty0 - sep_y * 0.46 * inv + float_y * (1 - inv), 100.0 + 300.0 * (inv ** 1.3), ry0 + 40.0 * inv, rx0 + 22.0 * inv, float_rz * (1 - inv) - 5.0 * inv
        return tx, ty, tz, rx, ry, rz, core.smoothstep(core.clamp((p - 0.06) / 0.52)), 12.0 * (math.sin(math.pi * p) ** 1.5), (1.0, 0.0) if in_style in (0, 2) else (0.85, 0.52), 1.0, focal
    elif t <= t_hero1 or ht_out <= 0.01:
        u = core.clamp((t - t_hero0) / hero_dur)
        s = core.ease_in_out_sine(u)
        return tx0 + (tx1 - tx0) * s, cy_off + ty0 + (ty1 - ty0) * s + float_y, 100.0 - (210.0 if is_chorus else 160.0) * s, rx0 + (rx1 - rx0) * s, ry0 + (ry1 - ry0) * s, float_rz, 1.0, 0.0, (1.0, 0.0), 1.0 + (0.11 if is_chorus else 0.08) * u, focal
    else:
        p = core.clamp((t - t_hero1) / (2.0 * ht_out))
        u = core.ease_in_out_quart(p)
        z_end = -110.0 if is_chorus else -60.0
        if out_style == 0:
            tx, ty, tz, ry, rx, rz = tx1 - sep_x * u, cy_off + ty1 + float_y * (1.0 - u) - 28.0 * u, z_end + 270.0 * (u ** 1.3), ry1 + 44.0 * u, rx1 - 10.0 * u, float_rz * (1.0 - u) - 6.0 * u
        elif out_style == 1:
            tx, ty, tz, ry, rx, rz = tx1 - sep_x * 0.90 * u, cy_off + ty1 - sep_y * 0.44 * u + float_y * (1.0 - u), z_end + 300.0 * (u ** 1.3), ry1 + 40.0 * u, rx1 + 22.0 * u, float_rz * (1.0 - u) - 5.0 * u
        elif out_style == 2:
            tx, ty, tz, ry, rx, rz = tx1 + sep_x * u, cy_off + ty1 + float_y * (1.0 - u) + 26.0 * u, z_end + 270.0 * (u ** 1.3), ry1 - 44.0 * u, rx1 + 10.0 * u, float_rz * (1.0 - u) + 6.0 * u
        else:
            tx, ty, tz, ry, rx, rz = tx1 + sep_x * 0.90 * u, cy_off + ty1 + sep_y * 0.42 * u + float_y * (1.0 - u), z_end + 300.0 * (u ** 1.3), ry1 - 40.0 * u, rx1 - 22.0 * u, float_rz * (1.0 - u) + 5.0 * u
        return tx, ty, tz, rx, ry, rz, 1.0 - core.smoothstep(core.clamp((p - 0.38) / 0.56)), 12.0 * (math.sin(math.pi * p) ** 1.5), (1.0, 0.0) if out_style in (0, 2) else (0.85, 0.52), 1.11 if is_chorus else 1.08, focal

def render(width, height, out_path):
    is_portrait = height > width
    audio_path = core.WORKSPACE / core.AUDIO_HANNAH
    t_start = time.time()
    print(f"\n>>> Rendering Hannah Montana Dreamy 3D ({width}x{height}) -> {out_path}", flush=True)

    cards, dom_colors = [], []
    for fn in core.PHOTOS_HANNAH:
        bgra, dom_bgr = core.make_framed_card_rgba(core.WORKSPACE / fn, int(width * (0.82 if is_portrait else 0.52)), int(height * (0.55 if is_portrait else 0.58)), ornate=True)
        cards.append(bgra)
        dom_colors.append(dom_bgr)

    env = core.extract_rms_envelope(audio_path, AUDIO_START, DURATION)
    quote_bands = [(t0, t1, core.prerender_quote_bands(width, height, txt, sub, is_t, "HANNAH MONTANA  •  MOTHER'S DAY", is_portrait)) for t0, t1, txt, sub, is_t in QUOTES_HANNAH]
    base_grad_u8 = np.clip(core.make_base_gradient(width, height, (54, 34, 58), (38, 26, 42)) * 0.78, 0, 255).astype(np.uint8)
    particles = core.FastParticles(width, height, count=46 if is_portrait else 56, seed=777)
    ornaments = Ornament3DField(width, height, is_portrait, seed=999)

    lw, lh = 160, int(160 * height / width)
    yy_l, xx_l = np.mgrid[0:lh, 0:lw].astype(np.float32)
    scrim_top = int(height * (0.68 if is_portrait else 0.72))
    scrim_grad = np.linspace(0.0, 0.56, height - scrim_top, dtype=np.float32)[:, None, None]
    scrim_inv, scrim_add = 1.0 - scrim_grad, np.array([22, 12, 24], dtype=np.float32)[None, None, :] * scrim_grad

    n_slots = len(CUT_TIMES) - 1  # 18 unique photos!
    ht = 0.38

    cmd = [
        "ffmpeg", "-y", "-v", "warning", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(core.FPS), "-i", "pipe:0",
        "-ss", f"{AUDIO_START:.2f}", "-t", f"{DURATION:.2f}", "-i", str(audio_path),
        "-af", f"afade=t=in:st=0:d=0.6,afade=t=out:st={DURATION-2.0:.2f}:d=2.0,loudnorm=I=-14:TP=-1.5:LRA=11",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_path)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for fidx in range(TOTAL_FRAMES):
            t = fidx / float(core.FPS)
            beat = float(env[min(fidx, len(env) - 1)])
            chorus_mix = core.smoothstep(core.clamp((t - 21.5) / 1.4))
            chorus_active = t >= 21.9

            cur_s = next((si for si in range(n_slots) if CUT_TIMES[si] <= t <= CUT_TIMES[si + 1]), n_slots - 1)
            ts, te = CUT_TIMES[cur_s], CUT_TIMES[cur_s + 1]
            frac = core.clamp((t - ts) / max(0.05, te - ts))
            dom_bgr = np.array(dom_colors[cur_s], dtype=np.float32) * (1.0 - frac) + np.array(dom_colors[min(n_slots - 1, cur_s + 1)], dtype=np.float32) * frac

            spd = 0.34 + 0.14 * chorus_mix
            warm_boost = 1.0 + 0.25 * chorus_mix
            f1 = np.exp(-(((xx_l - lw * (0.25 + 0.24 * math.sin(t * spd))) ** 2 + (yy_l - lh * (0.22 + 0.16 * math.cos(t * spd * 1.15))) ** 2) / (lw * 0.44) ** 2))[:, :, None] * np.array([120, 175, 250], dtype=np.float32) * (0.28 + 0.14 * beat) * warm_boost
            f2 = np.exp(-(((xx_l - lw * (0.78 + 0.20 * math.cos(t * spd * 0.85))) ** 2 + (yy_l - lh * (0.75 + 0.17 * math.sin(t * spd * 1.05))) ** 2) / (lw * 0.46) ** 2))[:, :, None] * np.array([175, 136, 240], dtype=np.float32) * (0.24 + 0.12 * beat) * warm_boost
            canvas = cv2.add(base_grad_u8, cv2.resize(np.clip(f1 + f2 + dom_bgr[None, None, :] * 0.28, 0, 255).astype(np.uint8), (width, height)))

            ornaments.draw_halo_behind(canvas, t, is_portrait, chorus_active)
            ornaments.draw_layer(canvas, t, "bg", chorus_active)

            render_list = sorted([(p[2], si, *p) for si in range(n_slots) if (CUT_TIMES[si] - ht) <= t <= (CUT_TIMES[si + 1] + ht) for p in [get_dreamy_pose(si, t, CUT_TIMES[si], CUT_TIMES[si + 1], 0.0 if si == 0 else ht, 0.0 if si == n_slots - 1 else ht, width, height, is_portrait, si >= 6)]], key=lambda x: -x[0])
            for _, si, tx, ty, tz, rx, ry, rz, op, bmag, bdir, zm, foc in render_list:
                core.composite_fluid_card(canvas, cards[si], tx, ty, tz, rx, ry, rz, opacity=op, motion_blur=bmag, blur_dir=bdir, inner_zoom=zm, focal=foc)

            ornaments.draw_layer(canvas, t, "fg", chorus_active)
            particles.draw(canvas, t * (1.20 if chorus_active else 1.0), beat)

            bloom_up = cv2.resize(cv2.GaussianBlur(cv2.resize(canvas, (width // 4, height // 4)), (21, 21), 0), (width, height))
            b_str = 0.17 * (0.90 + 0.20 * beat + 0.20 * chorus_mix)
            canvas = cv2.addWeighted(canvas, 1.0 - b_str * 0.30, bloom_up, b_str, 0)

            canvas[scrim_top:height, :] = np.clip(canvas[scrim_top:height, :].astype(np.float32) * scrim_inv + scrim_add, 0, 255).astype(np.uint8)
            for qt0, qt1, bands in quote_bands:
                if qt0 <= t <= qt1:
                    u = core.ease_out_quart((t - qt0) / 0.65) if t < qt0 + 0.65 else (core.ease_out_quart((qt1 - t) / 0.65) if t > qt1 - 0.65 else 1.0)
                    dy_q = int((1.0 - u) * 24) if t < qt0 + 0.65 else (int((1.0 - u) * -14) if t > qt1 - 0.65 else 0)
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
            if (fidx + 1) % 600 == 0 or fidx == TOTAL_FRAMES - 1:
                print(f"  [DREAMY {width}x{height}] {fidx+1}/{TOTAL_FRAMES} ({100*(fidx+1)/TOTAL_FRAMES:.0f}%) - {time.time()-t_start:.1f}s", flush=True)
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
        render(1080, 1920, core.OUTPUT_DIR / "Hannah Montana - Mothers Day 3D (9x16).mp4")
    if arg in ("16x9", "all"):
        render(1920, 1080, core.OUTPUT_DIR / "Hannah Montana - Mothers Day 3D (16x9).mp4")
