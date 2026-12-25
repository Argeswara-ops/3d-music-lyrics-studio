"""
Hannah Montana (Rex Orange County) - 24s Alight Motion 3D Edit + Ornate 3D Layering
Run: python render_hannah_montana_am.py [9x16 | 16x9 | all]
"""
import sys
import math
import time
import subprocess
import numpy as np
import cv2
import render_core as core

AUDIO_START = 79.20   # "Oh, how I miss you..."
DURATION = 24.00
TOTAL_FRAMES = int(core.FPS * DURATION)
CUT_TIMES = [0.0] + [round(3.60 + i * 1.20, 2) for i in range(18)]

QUOTES_AM = [
    (0.20, 3.55, "Happy Mother's Day", "For every moment we hold close to heart", True),
    (3.75, 8.40, "Your love is the brightest light\nin every memory we cherish.", "", False),
    (8.65, 13.40, "Thank you for every warm embrace\nand every quiet prayer for us.", "", False),
    (13.65, 18.40, "Every smile in these photographs\nbegins with your endless grace.", "", False),
    (18.65, 23.80, "We Love You, Mom", "Always cherished, forever grateful", True),
]

def make_heart_sprite(size=112, color_rgb=(248, 175, 195)):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    x = (xx - size * 0.5) / (size * 0.36)
    y = -(yy - size * 0.54) / (size * 0.36)
    val = (x * x + y * y - 1.0) ** 3 - (x * x) * (y ** 3)
    mask = np.clip(0.5 - val * 3.5, 0.0, 1.0)
    spec = np.exp(-((x + 0.38) ** 2 + (y - 0.38) ** 2) / 0.18) * 0.65
    rim = np.clip(1.0 - np.abs(val) * 3.0, 0.0, 1.0) * 0.35
    bgra = np.zeros((size, size, 4), dtype=np.uint8)
    for c_idx, ch in enumerate([color_rgb[2], color_rgb[1], color_rgb[0]]):
        bgra[:, :, c_idx] = np.clip(ch + (255 - ch) * (spec + rim), 0, 255).astype(np.uint8)
    bgra[:, :, 3] = np.clip(mask * 235, 0, 255).astype(np.uint8)
    return bgra

def make_petal_sprite(size=92, color_rgb=(254, 210, 222)):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    x = (xx - size * 0.5) / (size * 0.34)
    y = (yy - size * 0.5) / (size * 0.42)
    dist = (x / (0.85 - 0.35 * y)) ** 2 + (y ** 2)
    cleft = np.exp(-(x ** 2 + (y + 0.85) ** 2) / 0.08) * 0.45
    mask = np.clip((1.05 - dist - cleft) * 3.0, 0.0, 1.0)
    grad = np.clip(0.75 + 0.25 * (-y), 0.5, 1.0)
    bgra = np.zeros((size, size, 4), dtype=np.uint8)
    for c_idx, ch in enumerate([color_rgb[2], color_rgb[1], color_rgb[0]]):
        bgra[:, :, c_idx] = np.clip(ch * grad, 0, 255).astype(np.uint8)
    bgra[:, :, 3] = np.clip(mask * 215, 0, 255).astype(np.uint8)
    return bgra

def make_sparkle_sprite(size=88, color_rgb=(255, 242, 205)):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    x = (xx - size * 0.5) / (size * 0.48)
    y = (yy - size * 0.5) / (size * 0.48)
    star = np.exp(-np.abs(x) * 10.0) * np.exp(-np.abs(y) * 2.2) + np.exp(-np.abs(y) * 10.0) * np.exp(-np.abs(x) * 2.2)
    alpha = np.clip(star * 0.85 + np.exp(-(x * x + y * y) * 18.0) * 0.95, 0.0, 1.0)
    bgra = np.zeros((size, size, 4), dtype=np.uint8)
    bgra[:, :, 0], bgra[:, :, 1], bgra[:, :, 2] = color_rgb[2], color_rgb[1], color_rgb[0]
    bgra[:, :, 3] = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    return bgra

def make_halo_ring_sprite(size=1100, color_rgb=(250, 214, 172)):
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    r = np.sqrt((xx - size * 0.5) ** 2 + (yy - size * 0.5) ** 2) / (size * 0.43)
    alpha = np.clip(np.exp(-((r - 1.0) ** 2) / 0.0012) + np.exp(-((r - 0.90) ** 2) / 0.0005) * 0.55 + np.exp(-((r - 0.96) ** 2) / 0.015) * 0.25, 0.0, 1.0)
    bgra = np.zeros((size, size, 4), dtype=np.uint8)
    bgra[:, :, 0], bgra[:, :, 1], bgra[:, :, 2] = color_rgb[2], color_rgb[1], color_rgb[0]
    bgra[:, :, 3] = np.clip(alpha * 190, 0, 255).astype(np.uint8)
    return bgra

def composite_ornament_3d(canvas_bgr, sprite_bgra, tx, ty, tz, rx, ry, rz, opacity=0.8, additive=False, focal=1150.0):
    if opacity <= 0.02:
        return
    cw, ch = canvas_bgr.shape[1], canvas_bgr.shape[0]
    proj = core.project_card_3d(sprite_bgra, cw, ch, tx, ty, tz, rx, ry, rz, focal=focal)
    if proj is None:
        return
    M, dst_pts = proj
    xs, ys = dst_pts[:, 0], dst_pts[:, 1]
    x1, y1 = max(0, int(math.floor(np.min(xs))) - 2), max(0, int(math.floor(np.min(ys))) - 2)
    x2, y2 = min(cw, int(math.ceil(np.max(xs))) + 2), min(ch, int(math.ceil(np.max(ys))) + 2)
    if x2 <= x1 + 2 or y2 <= y1 + 2:
        return
    T_roi = np.array([[1.0, 0.0, -x1], [0.0, 1.0, -y1], [0.0, 0.0, 1.0]], dtype=np.float64)
    warped = cv2.warpPerspective(sprite_bgra, T_roi @ M, (x2 - x1, y2 - y1), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    roi = canvas_bgr[y1:y2, x1:x2]
    a = (warped[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    fg = warped[:, :, :3].astype(np.float32)
    if additive:
        roi[:] = np.clip(roi.astype(np.float32) + fg * a, 0, 255).astype(np.uint8)
    else:
        roi[:] = np.clip(fg * a + roi.astype(np.float32) * (1.0 - a), 0, 255).astype(np.uint8)

class Ornament3DField:
    def __init__(self, width, height, is_portrait, seed=999):
        rng = np.random.default_rng(seed)
        self.w, self.h = width, height
        self.hearts = [make_heart_sprite(112, (248, 175, 195)), make_heart_sprite(112, (246, 208, 162))]
        self.petals = [make_petal_sprite(92, (254, 210, 222)), make_petal_sprite(92, (250, 224, 200))]
        self.sparkle = make_sparkle_sprite(88, (255, 242, 205))
        self.halo = make_halo_ring_sprite(1140 if is_portrait else 960, (250, 214, 172))
        self.items = []
        for i in range(38 if is_portrait else 44):
            kind = "heart" if i % 3 == 0 else ("petal" if i % 3 == 1 else "sparkle")
            layer = "fg" if i % 4 == 0 else "bg"
            side = -1.0 if i % 2 == 0 else 1.0
            self.items.append({
                "kind": kind, "var": int(rng.integers(0, 2)), "layer": layer,
                "bx": float(side * rng.uniform(0.24, 0.48) * width),
                "by": float(rng.uniform(-0.44, 0.36) * height),
                "bz": float(rng.uniform(-220, -60) if layer == "fg" else rng.uniform(140, 420)),
                "scale": float(rng.uniform(0.45, 0.90) if kind != "sparkle" else rng.uniform(0.42, 0.85)),
                "vx": float(rng.uniform(-18, 18)),
                "vy": float(rng.uniform(-55, -22) if kind != "petal" else rng.uniform(22, 48)),
                "phase": float(rng.uniform(0, math.tau)),
                "rot_spd": float(rng.uniform(25, 65)) * (1 if i % 2 == 0 else -1),
            })

    def draw_halo_behind(self, canvas_bgr, t, is_portrait, chorus_active):
        cy_off = -self.h * (0.055 if is_portrait else 0.092)
        op = 0.55 if chorus_active else 0.38
        composite_ornament_3d(canvas_bgr, self.halo, 0.0, cy_off, 240.0, 58.0 + 10.0 * math.sin(t * 0.7), 22.0 * math.cos(t * 0.55), t * (28.0 if chorus_active else 14.0), opacity=op, additive=True)
        composite_ornament_3d(canvas_bgr, self.halo, 0.0, cy_off, 260.0, -52.0 + 12.0 * math.cos(t * 0.65), -28.0 * math.sin(t * 0.5), -t * (22.0 if chorus_active else 10.0) + 45.0, opacity=op * 0.85, additive=True)

    def draw_layer(self, canvas_bgr, t, layer_name, chorus_active):
        tt = t * (1.45 if chorus_active else 1.0)
        span_y = self.h * 1.15
        for it in self.items:
            if it["layer"] != layer_name:
                continue
            tx = it["bx"] + 26.0 * math.sin(tt * 0.9 + it["phase"]) + it["vx"] * (tt % 8.0) * 0.3
            ty = ((it["by"] + self.h * 0.5 + it["vy"] * tt) % span_y) - self.h * 0.57
            tz = it["bz"] + 45.0 * math.sin(tt * 0.7 + it["phase"])
            if it["kind"] == "heart":
                sp, add = self.hearts[it["var"]], False
                rx, ry, rz = 18.0 * math.sin(tt * 1.1 + it["phase"]), (tt * it["rot_spd"]) % 360.0, 14.0 * math.cos(tt * 0.8 + it["phase"])
                op = 0.72 if layer_name == "fg" else 0.58
            elif it["kind"] == "petal":
                sp, add = self.petals[it["var"]], False
                rx, ry, rz = (tt * it["rot_spd"] * 0.8) % 360.0, 35.0 * math.sin(tt * 1.3 + it["phase"]), (tt * it["rot_spd"] * 0.6) % 360.0
                op = 0.78 if layer_name == "fg" else 0.62
            else:
                sp, add = self.sparkle, True
                rx, ry, rz = 0.0, 0.0, (tt * 40.0 + it["phase"] * 30.0) % 360.0
                op = (0.35 + 0.65 * (0.5 + 0.5 * math.sin(tt * 4.5 + it["phase"])) ** 2) * (0.95 if chorus_active else 0.70)
            sz = max(24, int(sp.shape[0] * it["scale"]))
            composite_ornament_3d(canvas_bgr, cv2.resize(sp, (sz, sz)), tx, ty, tz, rx, ry, rz, opacity=op, additive=add)

def get_am_card_pose(slot_idx, t, ts, te, w, h, is_portrait):
    cy_off = -h * (0.055 if is_portrait else 0.092)
    focal = 1150.0 if is_portrait else 1250.0
    sep_x = w * (0.98 if is_portrait else 0.88)

    if slot_idx == 0:
        u = core.clamp(t / te, 0.0, 1.0)
        s = core.ease_in_out_sine(u)
        tx, ty, tz = 0.0, cy_off + 8.0 * math.sin(t * 1.4), 120.0 - 200.0 * s
        rx, ry, rz = 4.0 - 7.0 * s, -10.0 + 20.0 * s, 1.8 * math.sin(t * 1.1)
        if t > te - 0.22:
            p = (t - (te - 0.22)) / 0.22
            eu = core.ease_in_expo(p)
            return tx - sep_x * eu, ty, tz - 180.0 * eu, rx, ry + 48.0 * eu, rz, 1.0 - core.smoothstep(p), 22.0 * eu, (1.0, 0.0), 1.12, focal
        return tx, ty, tz, rx, ry, rz, 1.0, 0.0, (1.0, 0.0), 1.0 + 0.12 * u, focal

    preset, in_dur, out_dur = slot_idx % 4, 0.28, 0.22
    u_slot = core.clamp((t - ts) / max(0.1, te - ts), 0.0, 1.0)
    sign = 1.0 if slot_idx % 2 == 0 else -1.0

    if t < ts + in_dur:
        p = core.clamp((t - (ts - 0.08)) / (in_dur + 0.08), 0.0, 1.0)
        inv = 1.0 - core.ease_out_expo(p)
        if preset == 0:
            tx, ty, tz = 0.0, cy_off, -360.0 * inv - 40.0 * u_slot
            rx, ry, rz, bdir = 16.0 * sign * inv, -26.0 * sign * inv + 12.0 * sign * u_slot, 8.0 * sign * inv, (1.0, 0.0)
        elif preset == 1:
            tx, ty, tz = sep_x * 0.72 * inv, cy_off + 20.0 * inv, 180.0 * inv - 60.0 * u_slot
            rx, ry, rz, bdir = -10.0 * inv, -52.0 * inv + 14.0 * u_slot, -6.0 * inv, (1.0, 0.0)
        elif preset == 2:
            tx, ty, tz = -sep_x * 0.72 * inv, cy_off - 20.0 * inv, 180.0 * inv - 60.0 * u_slot
            rx, ry, rz, bdir = 10.0 * inv, 52.0 * inv - 14.0 * u_slot, 6.0 * inv, (1.0, 0.0)
        else:
            tx, ty, tz = 40.0 * sign * inv, cy_off - 140.0 * inv, 420.0 * inv - 70.0 * u_slot
            rx, ry, rz, bdir = 34.0 * inv, -18.0 * sign * inv + 10.0 * sign * u_slot, 5.0 * sign * inv, (0.5, 0.86)
        return tx, ty, tz, rx, ry, rz, core.clamp(p / 0.22, 0.0, 1.0), 20.0 * (inv ** 1.1), bdir, 1.0 + 0.10 * u_slot, focal
    elif t <= te - out_dur or slot_idx == 17:
        return 18.0 * sign * math.sin(u_slot * math.pi), cy_off + 8.0 * math.sin(t * 2.4 + slot_idx), -90.0 * u_slot, -4.0 * sign * u_slot, 14.0 * sign * (u_slot - 0.5) * 2.0, 2.2 * sign * math.sin(u_slot * math.pi), 1.0, 0.0, (1.0, 0.0), 1.0 + 0.11 * u_slot, focal
    else:
        p = core.clamp((t - (te - out_dur)) / out_dur, 0.0, 1.0)
        eu = core.ease_in_expo(p)
        tx = (-sep_x * 0.72 * eu) if preset == 1 else ((sep_x * 0.72 * eu) if preset == 2 else (-sep_x * 0.55 * sign * eu))
        ry = (14.0 + 48.0 * eu) if preset == 1 else ((-14.0 - 48.0 * eu) if preset == 2 else (14.0 * sign + 40.0 * sign * eu))
        return tx, cy_off - 20.0 * eu, -90.0 + 220.0 * eu, -12.0 * sign * eu, ry, -7.0 * sign * eu, 1.0 - core.smoothstep(p), 20.0 * eu, (1.0, 0.0), 1.11, focal

def render(width, height, out_path):
    is_portrait = height > width
    audio_path = core.WORKSPACE / core.AUDIO_HANNAH
    t_start = time.time()
    print(f"\n>>> Rendering Hannah Montana AM 3D ({width}x{height}) -> {out_path}", flush=True)

    cards, dom_colors = [], []
    for fn in core.PHOTOS_HANNAH:
        bgra, dom_bgr = core.make_framed_card_rgba(core.WORKSPACE / fn, int(width * (0.80 if is_portrait else 0.50)), int(height * (0.53 if is_portrait else 0.56)), ornate=True)
        cards.append(bgra)
        dom_colors.append(dom_bgr)

    env = core.extract_rms_envelope(audio_path, AUDIO_START, DURATION)
    quote_bands = [(t0, t1, core.prerender_quote_bands(width, height, txt, sub, is_t, "HANNAH MONTANA  •  MOTHER'S DAY", is_portrait)) for t0, t1, txt, sub, is_t in QUOTES_AM]
    base_grad_u8 = np.clip(core.make_base_gradient(width, height, (48, 30, 52), (34, 24, 38)) * 0.78, 0, 255).astype(np.uint8)
    particles = core.FastParticles(width, height, count=52 if is_portrait else 64, seed=555)
    ornaments = Ornament3DField(width, height, is_portrait, seed=999)

    lw, lh = 160, int(160 * height / width)
    yy_l, xx_l = np.mgrid[0:lh, 0:lw].astype(np.float32)
    scrim_top = int(height * (0.68 if is_portrait else 0.72))
    scrim_grad = np.linspace(0.0, 0.56, height - scrim_top, dtype=np.float32)[:, None, None]
    scrim_inv, scrim_add = 1.0 - scrim_grad, np.array([22, 12, 24], dtype=np.float32)[None, None, :] * scrim_grad

    cmd = [
        "ffmpeg", "-y", "-v", "warning", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(core.FPS), "-i", "pipe:0",
        "-ss", f"{AUDIO_START:.2f}", "-t", f"{DURATION:.2f}", "-i", str(audio_path),
        "-af", f"afade=t=in:st=0:d=0.4,afade=t=out:st={DURATION-1.6:.2f}:d=1.6,loudnorm=I=-14:TP=-1.5:LRA=11",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_path)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for fidx in range(TOTAL_FRAMES):
            t = fidx / float(core.FPS)
            beat = float(env[min(fidx, len(env) - 1)])
            chorus_active = t >= 3.55
            cur_s = next((si for si in range(18) if CUT_TIMES[si] <= t <= CUT_TIMES[si + 1]), 17)
            ts, te = CUT_TIMES[cur_s], CUT_TIMES[cur_s + 1]
            frac = core.clamp((t - ts) / max(0.05, te - ts))
            dom_bgr = np.array(dom_colors[cur_s], dtype=np.float32) * (1.0 - frac) + np.array(dom_colors[min(17, cur_s + 1)], dtype=np.float32) * frac

            flash_val = max([((1.0 + (t - ct) / 0.03) * 0.5 if t < ct else math.exp(-(t - ct) * 14.0)) for ct in CUT_TIMES[1:-1] if -0.03 <= (t - ct) <= 0.24] + [0.0])
            spd = 0.60 if chorus_active else 0.35
            f1 = np.exp(-(((xx_l - lw * (0.25 + 0.24 * math.sin(t * spd))) ** 2 + (yy_l - lh * (0.22 + 0.16 * math.cos(t * spd * 1.15))) ** 2) / (lw * 0.42) ** 2))[:, :, None] * np.array([120, 175, 250], dtype=np.float32) * (0.32 + 0.18 * beat)
            f2 = np.exp(-(((xx_l - lw * (0.78 + 0.20 * math.cos(t * spd * 0.85))) ** 2 + (yy_l - lh * (0.75 + 0.17 * math.sin(t * spd * 1.05))) ** 2) / (lw * 0.45) ** 2))[:, :, None] * np.array([175, 136, 240], dtype=np.float32) * (0.28 + 0.16 * beat)
            canvas = cv2.add(base_grad_u8, cv2.resize(np.clip(f1 + f2 + dom_bgr[None, None, :] * 0.28, 0, 255).astype(np.uint8), (width, height)))

            ornaments.draw_halo_behind(canvas, t, is_portrait, chorus_active)
            ornaments.draw_layer(canvas, t, "bg", chorus_active)

            render_list = sorted([(p[2], si, *p) for si in range(18) if (CUT_TIMES[si] - 0.09) <= t <= (CUT_TIMES[si + 1] + 0.04) for p in [get_am_card_pose(si, t, CUT_TIMES[si], CUT_TIMES[si + 1], width, height, is_portrait)]], key=lambda x: -x[0])
            for _, si, tx, ty, tz, rx, ry, rz, op, bmag, bdir, zm, foc in render_list:
                core.composite_fluid_card(canvas, cards[si], tx, ty, tz, rx, ry, rz, opacity=op, motion_blur=bmag, blur_dir=bdir, inner_zoom=zm, focal=foc)

            ornaments.draw_layer(canvas, t, "fg", chorus_active)
            particles.draw(canvas, t * (1.45 if chorus_active else 1.0), beat)

            bloom_up = cv2.resize(cv2.GaussianBlur(cv2.resize(canvas, (width // 4, height // 4)), (19, 19), 0), (width, height))
            b_str = 0.15 * (0.90 + 0.25 * beat)
            canvas = cv2.addWeighted(canvas, 1.0 - b_str * 0.30, bloom_up, b_str, 0)
            if flash_val > 0.02:
                cv2.convertScaleAbs(canvas, alpha=1.0 + 0.14 * flash_val, beta=24.0 * flash_val, dst=canvas)

            canvas[scrim_top:height, :] = np.clip(canvas[scrim_top:height, :].astype(np.float32) * scrim_inv + scrim_add, 0, 255).astype(np.uint8)
            for qt0, qt1, bands in quote_bands:
                if qt0 <= t <= qt1:
                    u = core.ease_out_quart((t - qt0) / 0.45) if t < qt0 + 0.45 else (core.ease_out_quart((qt1 - t) / 0.45) if t > qt1 - 0.45 else 1.0)
                    dy_q = int((1.0 - u) * 20) if t < qt0 + 0.45 else (int((1.0 - u) * -12) if t > qt1 - 0.45 else 0)
                    if u > 0.01:
                        for b_idx, (x0, y0, x1, y1, rgb_f, a_f) in enumerate(bands):
                            dy = dy_q if (len(bands) == 1 or b_idx > 0) else 0
                            yd0, yd1 = max(0, y0 + dy), min(height, y1 + dy)
                            if yd1 > yd0:
                                ys0 = yd0 - (y0 + dy)
                                a_eff = a_f[ys0:ys0 + (yd1 - yd0)] * u
                                canvas[yd0:yd1, x0:x1] = np.clip(rgb_f[ys0:ys0 + (yd1 - yd0)] * a_eff + canvas[yd0:yd1, x0:x1].astype(np.float32) * (1.0 - a_eff), 0, 255).astype(np.uint8)

            if t < 0.5:
                cv2.convertScaleAbs(canvas, alpha=core.smoothstep(t / 0.5), beta=0, dst=canvas)
            elif t > DURATION - 1.1:
                cv2.convertScaleAbs(canvas, alpha=core.smoothstep((DURATION - t) / 1.1), beta=0, dst=canvas)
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
        render(1080, 1920, core.OUTPUT_DIR / "Hannah Montana - Mothers Day 3D (9x16).mp4")
    if arg in ("16x9", "all"):
        render(1920, 1080, core.OUTPUT_DIR / "Hannah Montana - Mothers Day 3D (16x9).mp4")
