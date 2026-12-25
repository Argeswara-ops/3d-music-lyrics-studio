"""
Shared 3D Mother's Day Video Rendering Core
Works standalone from c:\\Users\\Argeswara\\Downloads\\musik edit\\python-render\\
"""
import math
import subprocess
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageOps, ImageDraw, ImageFont

# Root workspace = parent folder ("musik edit")
WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE
FONTS_DIR = Path(r"C:\Windows\Fonts")

FPS = 60

PHOTOS_HANNAH = [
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
]

PHOTOS_MAMA = [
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
]

AUDIO_HANNAH = "Rex Orange County - Hannah Montana (Official Video) - Rex Orange County.mp3"
AUDIO_MAMA = "Boyz II Men - A Song For Mama - The Urban Journey.mp3"

def clamp(x, lo=0.0, hi=1.0):
    return lo if x < lo else (hi if x > hi else x)

def smoothstep(t):
    t = clamp(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)

def ease_in_out_sine(t):
    t = clamp(t, 0.0, 1.0)
    return 0.5 * (1.0 - math.cos(math.pi * t))

def ease_in_out_quart(t):
    t = clamp(t, 0.0, 1.0)
    return 8.0 * (t ** 4) if t < 0.5 else 1.0 - pow(-2.0 * t + 2.0, 4.0) / 2.0

def ease_out_quart(t):
    t = clamp(t, 0.0, 1.0)
    return 1.0 - pow(1.0 - t, 4.0)

def ease_out_expo(t):
    t = clamp(t, 0.0, 1.0)
    return 1.0 if t >= 1.0 else 1.0 - pow(2.0, -9.0 * t)

def ease_in_expo(t):
    t = clamp(t, 0.0, 1.0)
    return 0.0 if t <= 0.0 else pow(2.0, 9.0 * (t - 1.0))

def load_font(name, size):
    p = FONTS_DIR / name
    return ImageFont.truetype(str(p), size) if p.exists() else ImageFont.load_default()

def extract_rms_envelope(audio_path, start_sec, duration, fps=FPS):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "quiet",
        "-ss", f"{start_sec:.2f}", "-t", f"{duration:.2f}",
        "-i", str(audio_path), "-ac", "1", "-ar", "12000", "-f", "f32le", "pipe:1"
    ])
    sig = np.frombuffer(raw, dtype=np.float32)
    sr = 12000
    spf = sr / fps
    n_frames = int(duration * fps)
    env = np.zeros(n_frames, dtype=np.float32)
    for i in range(n_frames):
        a, b = int(i * spf), min(len(sig), int((i + 1) * spf))
        if b > a:
            env[i] = np.sqrt(np.mean(sig[a:b] ** 2))
    env = np.convolve(env, np.array([0.1, 0.2, 0.4, 0.2, 0.1], dtype=np.float32), mode="same")
    return np.clip(env / (np.percentile(env, 96) + 1e-6), 0.0, 1.2)

def warm_dreamy_grade(pil_img):
    """Apply soft pastel rose-gold Orten dreamy film filter directly to each photo."""
    rgb = np.asarray(pil_img, dtype=np.float32) / 255.0
    # 1. Soft filmic matte lift
    rgb = rgb * 0.87 + 0.045
    # 2. Split-tone Mother's Day pastel warmth (dusty rose shadows + peach-gold highlights)
    luma = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2])[:, :, None]
    shadow_w = np.clip(1.0 - luma * 1.6, 0.0, 1.0)
    high_w = np.clip((luma - 0.35) * 1.5, 0.0, 1.0)
    rgb[:, :, 0] += shadow_w[:, :, 0] * 0.058 + high_w[:, :, 0] * 0.055
    rgb[:, :, 1] += shadow_w[:, :, 0] * 0.008 + high_w[:, :, 0] * 0.030
    rgb[:, :, 2] += shadow_w[:, :, 0] * 0.050 - high_w[:, :, 0] * 0.028
    rgb = np.clip(rgb, 0.0, 1.0)

    # 3. Soft dreamy pastel saturation balance
    gray = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2])[:, :, None]
    rgb = np.clip(gray + (rgb - gray) * 0.89, 0.0, 1.0)

    # 4. Lush Orten / Halation glow via screen blend
    u8 = (rgb * 255.0).astype(np.uint8)
    bright = np.clip((rgb - 0.35) / 0.65, 0.0, 1.0)
    glow1 = cv2.GaussianBlur((bright * rgb * 255.0).astype(np.uint8), (0, 0), sigmaX=18)
    glow2 = cv2.GaussianBlur(u8, (0, 0), sigmaX=26)
    b = (glow1.astype(np.float32) / 255.0) * 0.46 + (glow2.astype(np.float32) / 255.0) * 0.16
    screened = 1.0 - (1.0 - rgb) * (1.0 - b)

    # 5. Warm corner light-leak kiss + gentle dreamy vignette
    h, w = screened.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = xx / w, yy / h
    leak = np.exp(-((nx - 0.12) ** 2 + (ny - 0.10) ** 2) / 0.18)[:, :, None] * np.array([1.0, 0.78, 0.65], dtype=np.float32) * 0.16
    vig = np.clip(1.0 - 0.18 * (((nx - 0.5) * 1.4) ** 2 + ((ny - 0.5) * 1.4) ** 2)[:, :, None], 0.76, 1.0)
    final = np.clip(screened * vig + leak, 0.0, 1.0)
    return Image.fromarray((final * 255.0).astype(np.uint8))

def make_framed_card_rgba(img_path, max_w, max_h, border_rgb=(254, 246, 240), ornate=False):
    with Image.open(img_path) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        im = warm_dreamy_grade(im)
        small = im.resize((24, 24), Image.BILINEAR)
        dom_rgb = np.mean(np.asarray(small, dtype=np.float32), axis=(0, 1))
        dom_bgr = (float(dom_rgb[2]), float(dom_rgb[1]), float(dom_rgb[0]))

        pad_side, pad_bot = 16, 22
        scale = min((max_w - 2 * pad_side) / im.width, (max_h - pad_side - pad_bot) / im.height)
        pw = max(64, int(round(im.width * scale)))
        ph = max(64, int(round(im.height * scale)))
        im_resized = im.resize((pw, ph), Image.LANCZOS)

    cw, ch = pw + 2 * pad_side, ph + pad_side + pad_bot
    card = Image.new("RGBA", (cw, ch), (*border_rgb, 255))
    inner_mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(inner_mask).rounded_rectangle([0, 0, pw - 1, ph - 1], radius=16, fill=255)
    card.paste(im_resized, (pad_side, pad_side), inner_mask)

    draw = ImageDraw.Draw(card)
    draw.rounded_rectangle([pad_side - 1, pad_side - 1, pad_side + pw, pad_side + ph], radius=17, outline=(225, 195, 162, 180), width=2)
    draw.rounded_rectangle([1, 1, cw - 2, ch - 2], radius=25, outline=(255, 250, 246, 220), width=2)

    if ornate:
        gold = (228, 186, 132, 235)
        gold_soft = (245, 218, 180, 210)
        m, ln = 8, 24
        draw.line([(m, m + ln), (m, m), (m + ln, m)], fill=gold, width=3)
        draw.line([(cw - m - ln, m), (cw - m, m), (cw - m, m + ln)], fill=gold, width=3)
        draw.line([(m, ch - m - ln), (m, ch - m), (m + ln, ch - m)], fill=gold, width=3)
        draw.line([(cw - m - ln, ch - m), (cw - m, ch - m), (cw - m, ch - m - ln)], fill=gold, width=3)
        hx, hy, r = cw // 2, ch - 11, 4
        draw.ellipse([hx - r - 2, hy - r, hx, hy + r - 1], fill=gold_soft)
        draw.ellipse([hx, hy - r, hx + r + 2, hy + r - 1], fill=gold_soft)
        draw.polygon([(hx - r - 2, hy + 1), (hx + r + 2, hy + 1), (hx, hy + r + 3)], fill=gold_soft)

    outer_mask = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(outer_mask).rounded_rectangle([0, 0, cw - 1, ch - 1], radius=26, fill=255)
    card.putalpha(outer_mask)
    return cv2.cvtColor(np.asarray(card, dtype=np.uint8), cv2.COLOR_RGBA2BGRA), dom_bgr

def project_card_3d(card_bgra, canvas_w, canvas_h, tx, ty, tz, rx_deg, ry_deg, rz_deg, focal=1200.0):
    h, w = card_bgra.shape[:2]
    rx, ry, rz = math.radians(rx_deg), math.radians(ry_deg), math.radians(rz_deg)
    cx, sx = math.cos(rx), math.sin(rx)
    cy, sy = math.cos(ry), math.sin(ry)
    cz, sz = math.cos(rz), math.sin(rz)
    Rx = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]], dtype=np.float64)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]], dtype=np.float64)
    Rz = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]], dtype=np.float64)
    R = Rz @ Ry @ Rx

    hw, hh = w / 2.0, h / 2.0
    pts_3d = np.array([[-hw, -hh, 0.0], [hw, -hh, 0.0], [hw, hh, 0.0], [-hw, hh, 0.0]], dtype=np.float64)
    pts_cam = (R @ pts_3d.T).T
    pts_cam[:, 0] += tx
    pts_cam[:, 1] += ty
    pts_cam[:, 2] += focal + tz
    if np.any(pts_cam[:, 2] < 80.0):
        return None

    dst_2d = np.zeros((4, 2), dtype=np.float32)
    dst_2d[:, 0] = (pts_cam[:, 0] * focal / pts_cam[:, 2]) + (canvas_w / 2.0)
    dst_2d[:, 1] = (pts_cam[:, 1] * focal / pts_cam[:, 2]) + (canvas_h / 2.0)
    src_2d = np.array([[0, 0], [w, 0], [w, h], [0, h]], dtype=np.float32)
    return cv2.getPerspectiveTransform(src_2d, dst_2d), dst_2d

def composite_fluid_card(canvas_bgr, card_bgra, tx, ty, tz, rx, ry, rz,
                         opacity=1.0, motion_blur=0.0, blur_dir=(1.0, 0.0),
                         inner_zoom=1.0, focal=1200.0):
    if opacity <= 0.01:
        return canvas_bgr
    cw, ch = canvas_bgr.shape[1], canvas_bgr.shape[0]
    src_card = card_bgra

    if inner_zoom > 1.002:
        kh, kw = card_bgra.shape[:2]
        pad = 18
        if kw > 2 * pad + 20 and kh > 2 * pad + 20:
            src_card = card_bgra.copy()
            inner = card_bgra[pad:kh - 22, pad:kw - pad]
            ih, iw = inner.shape[:2]
            cw_in, ch_in = max(10, int(iw / inner_zoom)), max(10, int(ih / inner_zoom))
            ix0, iy0 = (iw - cw_in) // 2, int((ih - ch_in) * 0.38)
            zoomed = cv2.resize(inner[iy0:iy0 + ch_in, ix0:ix0 + cw_in], (iw, ih), interpolation=cv2.INTER_LINEAR)
            zoomed[:, :, 3] = inner[:, :, 3]
            src_card[pad:kh - 22, pad:kw - pad] = zoomed

    if motion_blur >= 3.0:
        k = min(21, int(round(motion_blur)) | 1)
        kernel = np.zeros((k, k), dtype=np.float32)
        if abs(blur_dir[0]) >= abs(blur_dir[1]):
            kernel[k // 2, :] = 1.0 / k
        else:
            kernel[:, k // 2] = 1.0 / k
        src_card = cv2.filter2D(src_card, -1, kernel)

    proj = project_card_3d(src_card, cw, ch, tx, ty, tz, rx, ry, rz, focal=focal)
    if proj is None:
        return canvas_bgr
    M, dst_pts = proj
    xs, ys = dst_pts[:, 0], dst_pts[:, 1]
    x1 = max(0, int(math.floor(np.min(xs))) - 44)
    y1 = max(0, int(math.floor(np.min(ys))) - 44)
    x2 = min(cw, int(math.ceil(np.max(xs))) + 44)
    y2 = min(ch, int(math.ceil(np.max(ys))) + 44)
    if x2 <= x1 + 4 or y2 <= y1 + 4:
        return canvas_bgr

    T_roi = np.array([[1.0, 0.0, -x1], [0.0, 1.0, -y1], [0.0, 0.0, 1.0]], dtype=np.float64)
    rw, rh = x2 - x1, y2 - y1
    warped = cv2.warpPerspective(src_card, T_roi @ M, (rw, rh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    roi_bg = canvas_bgr[y1:y2, x1:x2]

    if opacity > 0.25:
        alpha_sh = warped[:, :, 3].astype(np.float32) / 255.0
        M_sh = np.float32([[1, 0, int(10 + ry * 0.35)], [0, 1, int(16 - rx * 0.35)]])
        sh = cv2.warpAffine(alpha_sh, M_sh, (rw, rh))
        sh_sm = cv2.GaussianBlur(cv2.resize(sh, (max(8, rw // 5), max(8, rh // 5))), (13, 13), 0)
        sh_str = (cv2.resize(sh_sm, (rw, rh), interpolation=cv2.INTER_LINEAR) * 0.38 * opacity)[:, :, None]
        roi_bg[:] = np.clip(roi_bg.astype(np.float32) * (1.0 - sh_str), 0, 255).astype(np.uint8)

    a = (warped[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    roi_bg[:] = np.clip(warped[:, :, :3].astype(np.float32) * a + roi_bg.astype(np.float32) * (1.0 - a), 0, 255).astype(np.uint8)
    return canvas_bgr

def make_base_gradient(w, h, top_bgr, bot_bgr):
    y = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None, None]
    grad = np.array(top_bgr, dtype=np.float32)[None, None, :] * (1.0 - y) + np.array(bot_bgr, dtype=np.float32)[None, None, :] * y
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r2 = ((xx - w * 0.5) / (w * 0.65)) ** 2 + ((yy - h * 0.42) / (h * 0.55)) ** 2
    grad = grad + np.array([75, 58, 95], dtype=np.float32)[None, None, :] * np.exp(-r2 * 0.7)[:, :, None] * 0.65
    return np.clip(grad, 0, 255).astype(np.float32)

class FastParticles:
    def __init__(self, width, height, count=42, seed=42):
        rng = np.random.default_rng(seed)
        self.w, self.h = width, height
        self.x = rng.uniform(0, width, count)
        self.y = rng.uniform(0, height, count)
        self.z = rng.uniform(0.3, 1.0, count)
        self.r = rng.uniform(8, 38, count) * (width / 1080.0 * 0.65 + 0.35)
        self.vy = -rng.uniform(22, 52, count)
        self.vx = rng.uniform(-16, 16, count)
        self.phase = rng.uniform(0, math.tau, count)
        self.kind = rng.integers(0, 3, count)

        colors = [(185, 225, 255), (205, 185, 250), (235, 245, 255)]
        sz = 64
        yy, xx = np.mgrid[0:sz, 0:sz]
        dist = np.sqrt((xx - sz / 2.0) ** 2 + (yy - sz / 2.0) ** 2) / (sz / 2.0)
        base_sprites = {}
        for k, col in enumerate(colors):
            alpha = np.clip(np.exp(-(dist ** 2) * 3.2) * 0.72 * 0.6 + (np.clip(1.0 - dist, 0, 1) ** 2.2) * 0.4, 0, 1) if k < 2 else (np.clip(1.0 - dist, 0, 1) ** 3.6)
            sp = np.zeros((sz, sz, 3), dtype=np.uint8)
            for c in range(3):
                sp[:, :, c] = np.clip(col[c] * alpha, 0, 255).astype(np.uint8)
            base_sprites[k] = sp

        self.pre_sprites = [(max(4, int(round(self.r[i]))), max(4, int(round(self.r[i]))) * 2,
                             cv2.resize(base_sprites[int(self.kind[i])], (max(4, int(round(self.r[i]))) * 2, max(4, int(round(self.r[i]))) * 2)))
                            for i in range(count)]

    def draw(self, canvas_bgr, t, beat_energy=0.5):
        for i in range(len(self.x)):
            px = (self.x[i] + self.vx[i] * t + 24 * math.sin(t * 0.8 + self.phase[i])) % (self.w + 80) - 40
            py = (self.y[i] + self.vy[i] * t) % (self.h + 80) - 40
            rad, d, sp = self.pre_sprites[i]
            x1, y1 = int(px - rad), int(py - rad)
            cx1, cy1, cx2, cy2 = max(0, x1), max(0, y1), min(self.w, x1 + d), min(self.h, y1 + d)
            if cx2 <= cx1 or cy2 <= cy1:
                continue
            sx1, sy1 = cx1 - x1, cy1 - y1
            intensity = (0.16 + 0.14 * self.z[i]) * (0.75 + 0.45 * beat_energy) * (0.65 + 0.35 * math.sin(t * 1.7 + self.phase[i]))
            roi = canvas_bgr[cy1:cy2, cx1:cx2]
            cv2.addWeighted(roi, 1.0, sp[sy1:sy1 + (cy2 - cy1), sx1:sx1 + (cx2 - cx1)], intensity, 0.0, dst=roi)
        return canvas_bgr

def prerender_quote_bands(w, h, quote_text, sub_text, is_title, tag_text, is_portrait):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    scale = (w / 1080.0) if is_portrait else (h / 1080.0)

    font_tag = load_font("segoeui.ttf", int(20 * scale))
    if tag_text:
        bb = draw.textbbox((0, 0), tag_text, font=font_tag)
        tx, ty = (w - (bb[2] - bb[0])) // 2, int((84 if is_portrait else 40) * scale)
        draw.text((tx + 1, ty + 2), tag_text, font=font_tag, fill=(20, 10, 18, 140))
        draw.text((tx, ty), tag_text, font=font_tag, fill=(246, 222, 198, 195))

    quote_cy = int(h * (0.842 if is_portrait else 0.892))
    font_main = load_font("Gabriola.ttf", int((88 if is_portrait else 72) * scale)) if is_title else load_font("georgiai.ttf", int((38 if is_portrait else 32) * scale))
    font_sub = load_font("georgiai.ttf", int((30 if is_portrait else 25) * scale)) if is_title else load_font("segoeui.ttf", int(22 * scale))

    line_w = int(120 * scale)
    line_y = quote_cy - int((88 if is_title else 68) * scale)
    draw.line([(w // 2 - line_w, line_y), (w // 2 - 14, line_y)], fill=(238, 198, 155, 190), width=2)
    draw.line([(w // 2 + 14, line_y), (w // 2 + line_w, line_y)], fill=(238, 198, 155, 190), width=2)
    r_dot = int(4 * scale)
    draw.ellipse([w // 2 - r_dot, line_y - r_dot, w // 2 + r_dot, line_y + r_dot], fill=(248, 215, 180, 230))

    lines = quote_text.split("\n")
    lhs = [draw.textbbox((0, 0), ln, font=font_main)[3] - draw.textbbox((0, 0), ln, font=font_main)[1] for ln in lines]
    spacing = int(14 * scale)
    cur_y = quote_cy - (sum(lhs) + spacing * (len(lines) - 1)) // 2 - (int(14 * scale) if sub_text else 0)
    for ln, lh in zip(lines, lhs):
        bb = draw.textbbox((0, 0), ln, font=font_main)
        lx = (w - (bb[2] - bb[0])) // 2
        for ox, oy, a in [(0, 3, 180), (2, 4, 120)]:
            draw.text((lx + ox, cur_y + oy), ln, font=font_main, fill=(18, 8, 16, a))
        draw.text((lx, cur_y), ln, font=font_main, fill=(255, 242, 224, 250) if is_title else (255, 248, 242, 245))
        cur_y += lh + spacing

    if sub_text:
        bb = draw.textbbox((0, 0), sub_text, font=font_sub)
        sx, sy = (w - (bb[2] - bb[0])) // 2, cur_y + int(10 * scale)
        draw.text((sx + 1, sy + 2), sub_text, font=font_sub, fill=(18, 8, 16, 175))
        draw.text((sx, sy), sub_text, font=font_sub, fill=(244, 212, 182, 235))

    bgra_full = cv2.cvtColor(np.asarray(img, dtype=np.uint8), cv2.COLOR_RGBA2BGRA)
    alpha = bgra_full[:, :, 3]
    ys = np.where(np.any(alpha > 0, axis=1))[0]
    if len(ys) == 0:
        return []
    bands, start, prev = [], ys[0], ys[0]
    for y in ys[1:]:
        if y - prev > 20:
            bands.append((max(0, start - 4), min(bgra_full.shape[0], prev + 5)))
            start = y
        prev = y
    bands.append((max(0, start - 4), min(bgra_full.shape[0], prev + 5)))
    cropped = []
    for y0, y1 in bands:
        xs = np.where(np.any(alpha[y0:y1, :] > 0, axis=0))[0]
        if len(xs):
            x0, x1 = max(0, int(xs[0]) - 4), min(bgra_full.shape[1], int(xs[-1]) + 5)
            patch = bgra_full[y0:y1, x0:x1]
            cropped.append((x0, y0, x1, y1, patch[:, :, :3].astype(np.float32), patch[:, :, 3:4].astype(np.float32) / 255.0))
    return cropped
