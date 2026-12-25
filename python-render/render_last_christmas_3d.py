"""
Wham! - Last Christmas: 3D After Effects-Style Christmas Lyrics Edit (60 fps)
Features:
  - Word-synced 3D kinetic typography with AE spring/overshoot & glow highlights
  - Animated 3D Christmas trees with twinkling fairy lights & golden star
  - Animated 3D Santa hats, swinging baubles, gift boxes, Santa sleigh & 3D snowflakes
  - Produces two versions:
      * 60s full intro + double chorus (0.00s - 60.00s)
      * 28s Shorts/Reels highlight (16.20s - 44.20s)
    in both 9:16 (1080x1920) and 16:9 (1920x1080).

Run: python render_last_christmas_3d.py [preview | 60s | 28s | all]
"""
import sys
import math
import time
import subprocess
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

WORKSPACE = Path(__file__).resolve().parent.parent
SCRATCH = Path(r"C:\Users\Argeswara\.gemini\antigravity\brain\94c788fd-a001-4eed-8c36-33bb90e2c6cc\scratch")
FONTS_DIR = Path(r"C:\Windows\Fonts")
AUDIO_FILE = WORKSPACE / "Wham! - Last Christmas (Lyrics) - 7clouds.mp3"

FPS = 60

# ==============================================================================
# Exact Word-Level Lyric Timeline (from Whisper alignment on 7clouds MP3)
# Each line: (t_enter, t_exit, words_list)
#   words_list = [(word_text, t_word_start, style_kind)]
#   style_kind: "normal" | "gold" | "crimson"
# ==============================================================================

LYRICS_MASTER = [
    (18.25, 22.05, [
        ("Last", 18.42, "normal"),
        ("Christmas,", 18.55, "gold"),
        ("I", 19.65, "normal"),
        ("gave", 20.30, "normal"),
        ("you", 20.60, "normal"),
        ("my", 20.90, "normal"),
        ("heart", 21.18, "crimson"),
    ]),
    (21.85, 26.75, [
        ("But", 21.86, "normal"),
        ("the", 22.28, "normal"),
        ("very", 22.60, "normal"),
        ("next", 23.06, "gold"),
        ("day,", 23.54, "gold"),
        ("you", 24.22, "normal"),
        ("gave", 24.82, "normal"),
        ("it", 25.12, "normal"),
        ("away", 25.58, "crimson"),
    ]),
    (26.55, 30.90, [
        ("This", 26.64, "normal"),
        ("year,", 27.60, "gold"),
        ("to", 28.64, "normal"),
        ("save", 29.22, "normal"),
        ("me", 29.54, "normal"),
        ("from", 29.86, "normal"),
        ("tears", 30.12, "crimson"),
    ]),
    (30.75, 34.70, [
        ("I'll", 30.80, "normal"),
        ("give", 31.64, "normal"),
        ("it", 31.84, "normal"),
        ("to", 32.12, "normal"),
        ("someone", 32.32, "gold"),
        ("special", 33.14, "crimson"),
    ]),
    (35.35, 39.85, [
        ("Last", 35.55, "normal"),
        ("Christmas,", 36.52, "gold"),
        ("I", 37.54, "normal"),
        ("gave", 38.20, "normal"),
        ("you", 38.50, "normal"),
        ("my", 38.80, "normal"),
        ("heart", 39.08, "crimson"),
    ]),
    (39.65, 44.30, [
        ("But", 39.70, "normal"),
        ("the", 40.18, "normal"),
        ("very", 40.48, "normal"),
        ("next", 41.00, "gold"),
        ("day,", 41.42, "gold"),
        ("you", 42.24, "normal"),
        ("gave", 42.70, "normal"),
        ("it", 43.02, "normal"),
        ("away", 43.50, "crimson"),
    ]),
    (44.45, 49.10, [
        ("This", 44.62, "normal"),
        ("year,", 45.34, "gold"),
        ("to", 46.60, "normal"),
        ("save", 47.14, "normal"),
        ("me", 47.44, "normal"),
        ("from", 47.80, "normal"),
        ("tears", 48.06, "crimson"),
    ]),
    (48.95, 53.80, [
        ("I'll", 49.00, "normal"),
        ("give", 49.56, "normal"),
        ("it", 49.76, "normal"),
        ("to", 50.14, "normal"),
        ("someone", 50.32, "gold"),
        ("special...", 51.04, "crimson"),
        ("special", 51.94, "gold"),
    ]),
]

# ==============================================================================
# Math & After Effects Easing
# ==============================================================================

def clamp(x, a=0.0, b=1.0):
    return a if x < a else (b if x > b else x)

def smoothstep(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)

def ease_out_expo(t):
    t = clamp(t)
    return 1.0 if t >= 1.0 else 1.0 - pow(2.0, -9.0 * t)

def ease_in_expo(t):
    t = clamp(t)
    return 0.0 if t <= 0.0 else pow(2.0, 9.0 * (t - 1.0))

def ease_out_back(t, s=1.55):
    t = clamp(t) - 1.0
    return 1.0 + (s + 1.0) * (t ** 3) + s * (t ** 2)

def ease_in_out_sine(t):
    return 0.5 * (1.0 - math.cos(math.pi * clamp(t)))

def load_font(name, size):
    p = FONTS_DIR / name
    return ImageFont.truetype(str(p), size) if p.exists() else ImageFont.load_default()

def extract_rms_envelope(start_sec, duration, fps=FPS):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "quiet",
        "-ss", f"{start_sec:.2f}", "-t", f"{duration:.2f}",
        "-i", str(AUDIO_FILE), "-ac", "1", "-ar", "12000", "-f", "f32le", "pipe:1"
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
    return np.clip(env / (np.percentile(env, 95) + 1e-6), 0.0, 1.3)

# ==============================================================================
# 3D Projection Helper
# ==============================================================================

def project_3d(w, h, canvas_w, canvas_h, tx, ty, tz, rx_deg, ry_deg, rz_deg, focal=1200.0):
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
    dst = np.zeros((4, 2), dtype=np.float32)
    dst[:, 0] = (pts_cam[:, 0] * focal / pts_cam[:, 2]) + (canvas_w / 2.0)
    dst[:, 1] = (pts_cam[:, 1] * focal / pts_cam[:, 2]) + (canvas_h / 2.0)
    src = np.array([[0, 0], [w, 0], [w, h], [0, h]], dtype=np.float32)
    return cv2.getPerspectiveTransform(src, dst), dst

def composite_3d(canvas_bgr, sprite_bgra, tx, ty, tz, rx, ry, rz, opacity=1.0,
                 additive=False, motion_blur=0.0, blur_dir=(1.0, 0.0), focal=1200.0):
    if opacity <= 0.01:
        return
    cw, ch = canvas_bgr.shape[1], canvas_bgr.shape[0]
    src = sprite_bgra
    if motion_blur >= 3.0:
        k = min(19, int(round(motion_blur)) | 1)
        ker = np.zeros((k, k), dtype=np.float32)
        if abs(blur_dir[0]) >= abs(blur_dir[1]):
            ker[k // 2, :] = 1.0 / k
        else:
            ker[:, k // 2] = 1.0 / k
        src = cv2.filter2D(src, -1, ker)

    proj = project_3d(src.shape[1], src.shape[0], cw, ch, tx, ty, tz, rx, ry, rz, focal=focal)
    if proj is None:
        return
    M, dst_pts = proj
    xs, ys = dst_pts[:, 0], dst_pts[:, 1]
    x1, y1 = max(0, int(math.floor(np.min(xs))) - 4), max(0, int(math.floor(np.min(ys))) - 4)
    x2, y2 = min(cw, int(math.ceil(np.max(xs))) + 4), min(ch, int(math.ceil(np.max(ys))) + 4)
    if x2 <= x1 + 2 or y2 <= y1 + 2:
        return
    T_roi = np.array([[1.0, 0.0, -x1], [0.0, 1.0, -y1], [0.0, 0.0, 1.0]], dtype=np.float64)
    warped = cv2.warpPerspective(src, T_roi @ M, (x2 - x1, y2 - y1), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    roi = canvas_bgr[y1:y2, x1:x2]
    a = (warped[:, :, 3:4].astype(np.float32) / 255.0) * opacity
    fg = warped[:, :, :3].astype(np.float32)
    if additive:
        roi[:] = np.clip(roi.astype(np.float32) + fg * a, 0, 255).astype(np.uint8)
    else:
        roi[:] = np.clip(fg * a + roi.astype(np.float32) * (1.0 - a), 0, 255).astype(np.uint8)

# ==============================================================================
# Festive 3D Christmas Sprite Builders (Trees, Santa Hat, Gifts, Baubles, Sleigh)
# ==============================================================================

def pil_to_bgra(pil_img):
    return cv2.cvtColor(np.asarray(pil_img, dtype=np.uint8), cv2.COLOR_RGBA2BGRA)

def make_christmas_tree_sprites(w=440, h=620):
    """
    Create 2 twinkle-phase variants of a lush layered Christmas tree with
    snow-frosted boughs, golden star topper, shiny baubles, and glowing fairy lights.
    """
    base = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(base)
    cx = w // 2

    # Warm wooden trunk
    d.rounded_rectangle([cx - 26, h - 105, cx + 26, h - 22], radius=8, fill=(92, 54, 34, 255))
    d.rectangle([cx - 12, h - 105, cx + 6, h - 22], fill=(118, 72, 46, 255))

    # 4 tiered pine boughs (back-to-front, bottom-to-top) with gradient-like highlight & snow frost
    tiers = [
        (h - 90, 235, 195, (14, 72, 48, 255), (24, 108, 68, 255)),
        (h - 195, 295, 165, (18, 86, 56, 255), (30, 126, 78, 255)),
        (h - 300, 355, 130, (22, 102, 66, 255), (38, 144, 90, 255)),
        (h - 405, 395, 92, (28, 118, 74, 255), (48, 162, 102, 255)),
    ]
    for y_bot, height_span, half_w, dark_col, lit_col in tiers:
        y_top = y_bot - height_span
        # Main silhouette
        d.polygon([(cx, y_top), (cx - half_w, y_bot), (cx + half_w, y_bot)], fill=dark_col)
        # Left lit 3D facet
        d.polygon([(cx, y_top), (cx - half_w + 10, y_bot - 4), (cx - 4, y_bot - 4)], fill=lit_col)
        # Soft snow dusting along bottom edge
        for sx in range(cx - half_w + 14, cx + half_w - 14, 26):
            d.ellipse([sx - 15, y_bot - 10, sx + 15, y_bot + 6], fill=(235, 246, 255, 210))

    # Golden tinsel garlands
    for y_g, hw_g in [(h - 140, 140), (h - 245, 110), (h - 345, 76)]:
        pts = []
        for k in range(13):
            u = k / 12.0
            gx = cx - hw_g + u * (2 * hw_g)
            gy = y_g + math.sin(u * math.pi) * 26
            pts.append((gx, gy))
        d.line(pts, fill=(250, 212, 128, 200), width=4)

    # Shiny 3D ornament baubles
    baubles = [
        (cx - 75, h - 150, 14, (222, 42, 60)),
        (cx + 68, h - 160, 14, (244, 194, 78)),
        (cx - 12, h - 190, 13, (238, 60, 78)),
        (cx - 54, h - 255, 13, (244, 194, 78)),
        (cx + 48, h - 265, 13, (78, 175, 240)),
        (cx + 6, h - 315, 12, (222, 42, 60)),
        (cx - 32, h - 365, 11, (244, 194, 78)),
        (cx + 28, h - 375, 11, (238, 60, 78)),
    ]
    for bx, by, br, col in baubles:
        d.ellipse([bx - br, by - br, bx + br, by + br], fill=(*col, 255))
        d.ellipse([bx - br // 2, by - br // 2 - 2, bx, by - 1], fill=(255, 245, 245, 200))

    # Glowing Golden 5-point Star Topper
    star_cy = h - 498
    star_pts = []
    for k in range(10):
        ang = math.radians(-90 + k * 36)
        rad = 36 if k % 2 == 0 else 15
        star_pts.append((cx + math.cos(ang) * rad, star_cy + math.sin(ang) * rad))
    # Star halo
    halo = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    hd.ellipse([cx - 54, star_cy - 54, cx + 54, star_cy + 54], fill=(255, 224, 130, 110))
    halo = halo.filter(ImageFilter.GaussianBlur(14))
    base = Image.alpha_composite(base, halo)
    ImageDraw.Draw(base).polygon(star_pts, fill=(255, 228, 125, 255))

    # Twinkling fairy lights in 2 alternating phases
    lights = [
        (cx - 105, h - 125, (255, 220, 120)), (cx + 102, h - 120, (255, 90, 110)),
        (cx - 40, h - 155, (130, 220, 255)), (cx + 35, h - 145, (255, 230, 150)),
        (cx - 88, h - 225, (255, 90, 110)), (cx + 82, h - 220, (255, 220, 120)),
        (cx - 15, h - 245, (255, 240, 190)), (cx - 60, h - 320, (255, 220, 120)),
        (cx + 56, h - 315, (130, 220, 255)), (cx - 18, h - 415, (255, 110, 130)),
        (cx + 18, h - 425, (255, 230, 140)),
    ]
    variants = []
    for phase in (0, 1):
        ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        for idx, (lx, ly, lcol) in enumerate(lights):
            bright = (idx % 2 == phase)
            r_glow = 18 if bright else 9
            a_glow = 190 if bright else 85
            od.ellipse([lx - r_glow, ly - r_glow, lx + r_glow, ly + r_glow], fill=(*lcol, a_glow))
        ov = ov.filter(ImageFilter.GaussianBlur(6))
        od2 = ImageDraw.Draw(ov)
        for idx, (lx, ly, lcol) in enumerate(lights):
            if idx % 2 == phase:
                od2.ellipse([lx - 5, ly - 5, lx + 5, ly + 5], fill=(255, 252, 238, 255))
        variants.append(pil_to_bgra(Image.alpha_composite(base, ov)))
    return variants

def make_santa_hat_sprite(size=260):
    """Cute glossy 3D-shaded red & fluffy white Santa hat."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Red velvet cone tilted playfully right
    d.polygon([(38, 186), (125, 36), (204, 186)], fill=(196, 22, 42, 255))
    # 3D highlight on left slope
    d.polygon([(46, 184), (125, 38), (132, 184)], fill=(230, 42, 62, 255))
    # Drooping tip bending right
    d.polygon([(122, 38), (210, 96), (186, 134), (118, 86)], fill=(208, 28, 48, 255))
    # Fluffy white pom-pom
    px, py, pr = 206, 114, 24
    for ox, oy, r in [(0, 0, pr), (-8, -6, 16), (8, -4, 15), (-4, 8, 15), (7, 7, 14)]:
        d.ellipse([px + ox - r, py + oy - r, px + ox + r, py + oy + r], fill=(250, 252, 255, 255))
    d.ellipse([px - 10, py - 10, px + 2, py + 2], fill=(255, 255, 255, 255))

    # Fluffy white fur cuff brim
    for bx in range(44, 206, 22):
        d.ellipse([bx - 22, 166, bx + 22, 214], fill=(242, 246, 252, 255))
    d.rounded_rectangle([26, 170, 218, 210], radius=20, fill=(250, 252, 255, 255))
    # Subtle soft shadow under brim
    d.rounded_rectangle([32, 198, 212, 210], radius=6, fill=(215, 222, 236, 140))
    return pil_to_bgra(img)

def make_gift_sprite(size=160, box_rgb=(216, 36, 58), ribbon_rgb=(250, 212, 116)):
    """Wrapped 3D-shaded Christmas gift box with ribbon bow."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Box body
    d.rounded_rectangle([26, 54, 134, 146], radius=12, fill=(*box_rgb, 255))
    # Lid
    d.rounded_rectangle([20, 42, 140, 68], radius=8, fill=(min(255, box_rgb[0] + 22), min(255, box_rgb[1] + 15), min(255, box_rgb[2] + 15), 255))
    # Gold ribbon cross
    d.rectangle([70, 42, 90, 146], fill=(*ribbon_rgb, 255))
    d.rectangle([26, 90, 134, 108], fill=(*ribbon_rgb, 255))
    # Bow loops
    d.ellipse([44, 18, 82, 46], outline=(*ribbon_rgb, 255), width=7)
    d.ellipse([78, 18, 116, 46], outline=(*ribbon_rgb, 255), width=7)
    d.ellipse([70, 32, 90, 50], fill=(*ribbon_rgb, 255))
    return pil_to_bgra(img)

def make_bauble_sprite(size=150, color_rgb=(215, 34, 56)):
    """Hanging shiny glass Christmas bauble on a gold thread."""
    img = Image.new("RGBA", (size, size * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx = size // 2
    d.line([(cx, 0), (cx, 130)], fill=(246, 212, 140, 220), width=3)
    d.rounded_rectangle([cx - 12, 124, cx + 12, 144], radius=4, fill=(242, 200, 110, 255))
    r = 46
    cy = 186
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(*color_rgb, 255))
    # Specular gloss
    d.ellipse([cx - 26, cy - 28, cx - 2, cy - 4], fill=(255, 240, 240, 195))
    # Gold festive band
    d.arc([cx - r + 4, cy - 16, cx + r - 4, cy + 26], start=10, end=170, fill=(252, 218, 135, 210), width=5)
    return pil_to_bgra(img)

def make_sleigh_sprite(w=420, h=160):
    """Glowing golden Santa sleigh & reindeer silhouette."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    gold = (255, 226, 152, 240)
    # Sleigh runner & body (left side)
    d.arc([24, 96, 130, 142], start=0, end=175, fill=gold, width=5)
    d.polygon([(36, 112), (48, 70), (76, 86), (118, 76), (126, 112)], fill=gold)
    # Santa silhouette with hat
    d.ellipse([66, 54, 94, 82], fill=gold)
    d.polygon([(70, 58), (82, 34), (94, 58)], fill=gold)
    # Reins
    d.line([(122, 84), (245, 76), (345, 70)], fill=(255, 232, 175, 170), width=2)
    # Two stylized bounding reindeer (middle & front)
    for rx, ry in [(235, 78), (335, 70)]:
        d.ellipse([rx - 22, ry - 10, rx + 22, ry + 10], fill=gold)
        d.polygon([(rx + 14, ry - 4), (rx + 28, ry - 26), (rx + 36, ry - 20), (rx + 22, ry + 4)], fill=gold)
        # Antlers
        d.line([(rx + 26, ry - 24), (rx + 20, ry - 42)], fill=gold, width=3)
        d.line([(rx + 26, ry - 24), (rx + 36, ry - 38)], fill=gold, width=3)
        # Legs
        d.line([(rx - 14, ry + 6), (rx - 26, ry + 26)], fill=gold, width=4)
        d.line([(rx + 14, ry + 6), (rx + 28, ry + 22)], fill=gold, width=4)
    # Soft golden bloom
    glow = img.filter(ImageFilter.GaussianBlur(8))
    return pil_to_bgra(Image.alpha_composite(glow, img))

def make_snowflake_sprite(size=72):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx = size // 2
    col = (242, 249, 255, 235)
    for k in range(6):
        ang = math.radians(k * 60)
        x2, y2 = cx + math.cos(ang) * 26, cx + math.sin(ang) * 26
        d.line([(cx, cx), (x2, y2)], fill=col, width=3)
        bx, by = cx + math.cos(ang) * 15, cx + math.sin(ang) * 15
        for side in (-1, 1):
            a2 = ang + math.radians(45 * side)
            d.line([(bx, by), (bx + math.cos(a2) * 9, by + math.sin(a2) * 9)], fill=col, width=2)
    return pil_to_bgra(img)

# ==============================================================================
# AE 3D Kinetic Lyric Line Renderer (Word-by-Word Pop + Highlight Glow)
# ==============================================================================

def render_lyric_line_sprite(words, t, max_w, scale_ui):
    """
    Render one lyric phrase dynamically at time `t` so words pop in with AE spring
    and key words glow in gold/crimson right on their vocal timestamp!
    """
    font_main = load_font("georgiab.ttf", int(58 * scale_ui))
    font_key = load_font("georgiaz.ttf", int(64 * scale_ui))

    # Split words cleanly into 2 balanced visual lines if width > max_w
    tmp = Image.new("RGBA", (10, 10))
    td = ImageDraw.Draw(tmp)
    lines = [[]]
    cur_w = 0
    space_w = int(16 * scale_ui)
    for w_txt, w_t, w_style in words:
        f = font_key if w_style != "normal" else font_main
        bb = td.textbbox((0, 0), w_txt, font=f)
        ww = bb[2] - bb[0]
        if cur_w > 0 and cur_w + space_w + ww > max_w:
            lines.append([])
            cur_w = 0
        lines[-1].append((w_txt, w_t, w_style, f, ww, bb[3] - bb[1]))
        cur_w += (space_w if cur_w > 0 else 0) + ww

    # Measure canvas
    pad_x, pad_y = int(48 * scale_ui), int(44 * scale_ui)
    line_gap = int(20 * scale_ui)
    line_dims = []
    for ln in lines:
        lw_px = sum(item[4] for item in ln) + space_w * max(0, len(ln) - 1)
        lh_px = max((item[5] for item in ln), default=int(60 * scale_ui))
        line_dims.append((lw_px, lh_px))

    cw = max(d[0] for d in line_dims) + 2 * pad_x
    ch = sum(d[1] for d in line_dims) + line_gap * max(0, len(lines) - 1) + 2 * pad_y
    canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    glow_layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    cd = ImageDraw.Draw(canvas)

    cur_y = pad_y
    for ln, (lw_px, lh_px) in zip(lines, line_dims):
        cur_x = (cw - lw_px) // 2
        for w_txt, w_t, w_style, f, ww, wh in ln:
            dt = t - w_t
            if dt >= -0.06:
                u = clamp((dt + 0.06) / 0.24)
                pop = ease_out_back(u, 1.4)
                alpha_w = smoothstep(clamp(u * 1.4))
                # Subtle vertical spring settle
                dy_w = int((1.0 - pop) * 18 * scale_ui)
                # Active highlight pulse right when the word is sung
                is_active = (0.0 <= dt <= 0.65)
                pulse = math.exp(-dt * 3.5) if dt >= 0 else 0.0

                if w_style == "gold":
                    col = (255, 222, 128, int(255 * alpha_w))
                    gcol = (255, 200, 90, int((150 + 90 * pulse) * alpha_w))
                elif w_style == "crimson":
                    col = (255, 118, 142, int(255 * alpha_w)) if not is_active else (255, 148, 168, int(255 * alpha_w))
                    gcol = (255, 72, 105, int((160 + 90 * pulse) * alpha_w))
                else:
                    col = (248, 250, 255, int(252 * alpha_w))
                    gcol = (195, 225, 255, int((95 + 85 * pulse) * alpha_w))

                # Glow halo behind word
                gd.text((cur_x, cur_y + dy_w), w_txt, font=f, fill=gcol)
                # Crisp dark 3D drop shadow + foreground word
                cd.text((cur_x + 3, cur_y + dy_w + 5), w_txt, font=f, fill=(10, 6, 14, int(200 * alpha_w)))
                cd.text((cur_x, cur_y + dy_w), w_txt, font=f, fill=col)
            cur_x += ww + space_w
        cur_y += lh_px + line_gap

    glow_blur = glow_layer.filter(ImageFilter.GaussianBlur(12))
    out = Image.alpha_composite(glow_blur, canvas)
    return pil_to_bgra(out)

# ==============================================================================
# Winter Snow & Sparkles Field
# ==============================================================================

class ChristmasParticles:
    def __init__(self, width, height, count=65, seed=1225):
        rng = np.random.default_rng(seed)
        self.w, self.h = width, height
        self.x = rng.uniform(0, width, count)
        self.y = rng.uniform(0, height, count)
        self.z = rng.uniform(0.25, 1.0, count)
        self.vy = rng.uniform(35, 95, count)  # falling snow!
        self.vx = rng.uniform(-18, 18, count)
        self.phase = rng.uniform(0, math.tau, count)
        self.is_flake = rng.random(count) < 0.35
        self.scale = rng.uniform(0.35, 0.85, count) * (width / 1080.0 * 0.55 + 0.45)

        self.flake_bgra = make_snowflake_sprite(72)
        # Soft snow bokeh orb
        sz = 48
        yy, xx = np.mgrid[0:sz, 0:sz]
        dist = np.sqrt((xx - sz / 2.0) ** 2 + (yy - sz / 2.0) ** 2) / (sz / 2.0)
        alpha = np.exp(-(dist ** 2) * 3.4)
        self.orb_sprites = []
        for col in [(255, 250, 240), (255, 224, 150), (210, 240, 255)]:
            sp = np.zeros((sz, sz, 3), dtype=np.uint8)
            for c in range(3):
                sp[:, :, c] = np.clip(col[c] * alpha, 0, 255).astype(np.uint8)
            self.orb_sprites.append(sp)
        self.orb_kind = rng.integers(0, 3, count)

    def draw(self, canvas_bgr, t, beat):
        for i in range(len(self.x)):
            px = (self.x[i] + self.vx[i] * t + 28 * math.sin(t * 1.1 + self.phase[i])) % (self.w + 80) - 40
            py = (self.y[i] + self.vy[i] * t) % (self.h + 80) - 40
            if self.is_flake[i]:
                sz = max(18, int(52 * self.scale[i]))
                fl = cv2.resize(self.flake_bgra, (sz, sz))
                composite_3d(
                    canvas_bgr, fl,
                    px - self.w / 2.0, py - self.h / 2.0, 200.0 * (1.0 - self.z[i]),
                    25.0 * math.sin(t * 1.6 + self.phase[i]),
                    35.0 * math.cos(t * 1.2 + self.phase[i]),
                    (t * 45.0 + self.phase[i] * 30.0) % 360.0,
                    opacity=0.45 + 0.35 * self.z[i], additive=True
                )
            else:
                rad = max(4, int(18 * self.scale[i]))
                d = rad * 2
                sp = cv2.resize(self.orb_sprites[int(self.orb_kind[i])], (d, d))
                x1, y1 = int(px - rad), int(py - rad)
                cx1, cy1, cx2, cy2 = max(0, x1), max(0, y1), min(self.w, x1 + d), min(self.h, y1 + d)
                if cx2 > cx1 and cy2 > cy1:
                    sx1, sy1 = cx1 - x1, cy1 - y1
                    inten = (0.28 + 0.35 * self.z[i]) * (0.80 + 0.35 * beat)
                    roi = canvas_bgr[cy1:cy2, cx1:cx2]
                    cv2.addWeighted(roi, 1.0, sp[sy1:sy1 + (cy2 - cy1), sx1:sx1 + (cx2 - cx1)], inten, 0.0, dst=roi)

# ==============================================================================
# Main Video Renderer
# ==============================================================================

def render_christmas(audio_start, duration, width, height, out_path, preview_only=False):
    is_portrait = height > width
    total_frames = int(FPS * duration)
    scale_ui = (width / 1080.0) if is_portrait else (height / 1080.0)
    t_start = time.time()
    print(f"\n>>> Rendering Last Christmas 3D [{duration:.0f}s] {width}x{height} -> {out_path}", flush=True)

    env = extract_rms_envelope(audio_start, duration, FPS)
    tree_vars = make_christmas_tree_sprites()
    santa_hat = make_santa_hat_sprite()
    gift_red = make_gift_sprite(160, (216, 36, 58), (250, 212, 116))
    gift_green = make_gift_sprite(160, (28, 128, 76), (242, 68, 86))
    bauble_red = make_bauble_sprite(140, (218, 34, 58))
    bauble_gold = make_bauble_sprite(140, (238, 184, 68))
    sleigh = make_sleigh_sprite()
    snow = ChristmasParticles(width, height, count=64 if is_portrait else 80, seed=1225)

    # Midnight winter emerald-burgundy sky gradient
    yy = np.linspace(0.0, 1.0, height, dtype=np.float32)[:, None, None]
    top_bgr = np.array([42, 28, 14], dtype=np.float32)      # deep winter pine midnight
    mid_bgr = np.array([34, 18, 38], dtype=np.float32)      # warm plum-burgundy hearth
    bot_bgr = np.array([22, 34, 16], dtype=np.float32)      # deep evergreen base
    base_bg = np.where(yy < 0.55, top_bgr * (1.0 - yy / 0.55) + mid_bgr * (yy / 0.55),
                       mid_bgr * (1.0 - (yy - 0.55) / 0.45) + bot_bgr * ((yy - 0.55) / 0.45))
    base_bg_u8 = np.repeat(np.clip(base_bg, 0, 255).astype(np.uint8), width, axis=1)

    lw, lh = 160, int(160 * height / width)
    yy_l, xx_l = np.mgrid[0:lh, 0:lw].astype(np.float32)

    # Pre-render Hero Opening Title ("Last Christmas") & Outro ("Merry Christmas")
    def make_title_card(main_txt, sub_txt):
        img = Image.new("RGBA", (int(960 * scale_ui), int(380 * scale_ui)), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        f_main = load_font("Gabriola.ttf", int(138 * scale_ui))
        f_sub = load_font("georgiai.ttf", int(34 * scale_ui))
        bb = d.textbbox((0, 0), main_txt, font=f_main)
        mx = (img.width - (bb[2] - bb[0])) // 2
        glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(glow).text((mx, 28), main_txt, font=f_main, fill=(255, 200, 110, 210))
        glow = glow.filter(ImageFilter.GaussianBlur(14))
        img = Image.alpha_composite(img, glow)
        d = ImageDraw.Draw(img)
        d.text((mx + 3, 33), main_txt, font=f_main, fill=(20, 8, 12, 200))
        d.text((mx, 28), main_txt, font=f_main, fill=(255, 232, 165, 255))
        bb2 = d.textbbox((0, 0), sub_txt, font=f_sub)
        sx = (img.width - (bb2[2] - bb2[0])) // 2
        sy = int(220 * scale_ui)
        d.text((sx + 2, sy + 2), sub_txt, font=f_sub, fill=(15, 8, 10, 200))
        d.text((sx, sy), sub_txt, font=f_sub, fill=(255, 240, 232, 245))
        return pil_to_bgra(img)

    title_intro = make_title_card("Last Christmas", "Wham!  •  3D Christmas Lyrics Edit")
    title_outro = make_title_card("Merry Christmas", "Wishing You Warmth & Joy")

    # Map lyric segments into local video time t = song_t - audio_start
    local_lyrics = []
    for ts, te, wlist in LYRICS_MASTER:
        lts = ts - audio_start
        lte = te - audio_start
        if lte > 0.2 and lts < duration - 0.3:
            lw_shifted = [(wt, wt_s - audio_start, ws) for wt, wt_s, ws in wlist]
            local_lyrics.append((max(0.0, lts), min(duration, lte), lw_shifted))

    def build_frame(fidx):
        t = fidx / float(FPS)
        song_t = audio_start + t
        beat = float(env[min(fidx, len(env) - 1)])

        # Layer 0: Festive winter night + warm golden & crimson Christmas aurora leaks
        f_gold = np.exp(-(((xx_l - lw * (0.28 + 0.18 * math.sin(t * 0.4))) ** 2 + (yy_l - lh * (0.25 + 0.12 * math.cos(t * 0.5))) ** 2) / (lw * 0.42) ** 2))[:, :, None] * np.array([75, 165, 245], dtype=np.float32) * (0.36 + 0.22 * beat)
        f_red = np.exp(-(((xx_l - lw * (0.76 + 0.15 * math.cos(t * 0.35))) ** 2 + (yy_l - lh * (0.68 + 0.14 * math.sin(t * 0.45))) ** 2) / (lw * 0.45) ** 2))[:, :, None] * np.array([65, 45, 205], dtype=np.float32) * (0.32 + 0.20 * beat)
        f_em = np.exp(-(((xx_l - lw * 0.50) ** 2 + (yy_l - lh * 0.85) ** 2) / (lw * 0.50) ** 2))[:, :, None] * np.array([95, 165, 70], dtype=np.float32) * (0.25 + 0.15 * beat)
        canvas = cv2.add(base_bg_u8, cv2.resize(np.clip(f_gold + f_red + f_em, 0, 255).astype(np.uint8), (width, height)))

        # Layer 1: Animated Santa Sleigh gliding across upper starry sky during intro/outro
        if song_t < 19.0 or song_t > 52.5:
            u_sl = (t % 16.0) / 16.0
            sl_x = -width * 0.55 + u_sl * (width * 1.15)
            sl_y = -height * 0.28 - 45.0 * math.sin(u_sl * math.pi)
            sl_s = cv2.resize(sleigh, (int(340 * scale_ui), int(130 * scale_ui)))
            composite_3d(canvas, sl_s, sl_x, sl_y, 260.0, 0.0, -12.0, -8.0 * math.cos(u_sl * math.pi), opacity=0.88, additive=True)

        # Layer 2: Swinging Hanging Christmas Baubles along top corners
        bauble_positions = [
            (-width * 0.36, -height * 0.44, bauble_red, 0.0, 0.85),
            (-width * 0.22, -height * 0.47, bauble_gold, 1.4, 0.72),
            (width * 0.22, -height * 0.47, bauble_gold, 2.2, 0.72),
            (width * 0.36, -height * 0.44, bauble_red, 3.1, 0.85),
        ]
        for bx, by, bsp, ph, sc_b in bauble_positions:
            sz_w = int(120 * scale_ui * sc_b)
            bsp_r = cv2.resize(bsp, (sz_w, sz_w * 2))
            sway = 8.0 * math.sin(t * 1.5 + ph)
            composite_3d(canvas, bsp_r, bx, by, 80.0, 0.0, 10.0 * math.sin(t + ph), sway, opacity=0.92)

        # Layer 3: 3D Layered Christmas Trees (twinkling fairy lights toggle every 0.45s!)
        tree_phase = int(t / 0.45) % 2
        tree_sp = tree_vars[tree_phase]
        if is_portrait:
            tree_specs = [
                (-width * 0.33, height * 0.28, 180.0, 0.92, 12.0),
                (width * 0.33, height * 0.28, 180.0, 0.92, -12.0),
                (0.0, height * 0.34, 460.0, 0.76, 0.0),
            ]
        else:
            tree_specs = [
                (-width * 0.38, height * 0.20, 120.0, 1.12, 14.0),
                (width * 0.38, height * 0.20, 120.0, 1.12, -14.0),
                (-width * 0.22, height * 0.29, 480.0, 0.78, 8.0),
                (width * 0.22, height * 0.29, 480.0, 0.78, -8.0),
            ]
        for idx_tr, (tx, ty, tz, sc_tr, ry_tr) in enumerate(tree_specs):
            tw = int(380 * scale_ui * sc_tr)
            th = int(535 * scale_ui * sc_tr)
            tr_r = cv2.resize(tree_sp, (tw, th))
            sway_rz = 1.8 * math.sin(t * 1.2 + idx_tr)
            composite_3d(canvas, tr_r, tx, ty, tz, 4.0, ry_tr + 4.0 * math.sin(t * 0.7 + idx_tr), sway_rz, opacity=0.94)

        # Gift boxes nestled at base of trees
        g_sz = int(125 * scale_ui)
        g_red = cv2.resize(gift_red, (g_sz, g_sz))
        g_grn = cv2.resize(gift_green, (g_sz, g_sz))
        bob_g = 6.0 * beat
        composite_3d(canvas, g_red, -width * (0.24 if is_portrait else 0.30), height * (0.40 if is_portrait else 0.36) - bob_g, 60.0, 6.0, 16.0, -6.0 * math.sin(t), opacity=0.96)
        composite_3d(canvas, g_grn, width * (0.24 if is_portrait else 0.30), height * (0.40 if is_portrait else 0.36) - bob_g, 60.0, 6.0, -16.0, 6.0 * math.cos(t), opacity=0.96)

        # Layer 4: Intro / Outro Title OR 3D After Effects Kinetic Lyrics + Bouncing Santa Hat!
        hat_sz = int(175 * scale_ui)
        hat_r = cv2.resize(santa_hat, (hat_sz, hat_sz))

        # Intro ("0..18.2s" for 60s, or "0..2.0s" for 28s)
        intro_end = 18.10 if duration > 40 else 2.15
        lyric_cy = -height * (0.07 if is_portrait else 0.12)
        if t <= intro_end:
            u_in = smoothstep(clamp(t / 1.1))
            u_out = 1.0 - smoothstep(clamp((t - (intro_end - 0.85)) / 0.85))
            op_t = min(u_in, u_out)
            tz_t = 220.0 * (1.0 - ease_out_expo(clamp(t / 1.4))) - 110.0 * (t / intro_end)
            ry_t = 10.0 * math.sin(t * 0.7)
            composite_3d(canvas, title_intro, 0.0, lyric_cy, tz_t, 4.0 * math.cos(t * 0.8), ry_t, 0.0, opacity=op_t)
            # Playful bouncing Santa hat perched cleanly above "Last Christmas"
            hat_bounce = -18.0 * abs(math.sin(t * 3.2)) - 10.0 * beat
            composite_3d(canvas, hat_r, int(255 * scale_ui), lyric_cy - int(185 * scale_ui) + hat_bounce, tz_t - 30.0,
                         0.0, ry_t, -18.0 + 10.0 * math.sin(t * 3.2), opacity=op_t)

        # Active 3D Lyric Lines (AE 3D Camera Swoop + Word Pop!)
        for idx_l, (lts, lte, wlist) in enumerate(local_lyrics):
            if lts - 0.25 <= t <= lte + 0.35:
                in_d = 0.38
                out_d = 0.32
                sign = 1.0 if idx_l % 2 == 0 else -1.0
                if t < lts + in_d:
                    p = clamp((t - (lts - 0.15)) / (in_d + 0.15))
                    inv = 1.0 - ease_out_expo(p)
                    tx = 180.0 * sign * inv
                    ty = lyric_cy + 60.0 * inv
                    tz = 320.0 * inv
                    ry = -38.0 * sign * inv + 10.0 * sign * clamp((t - lts) / max(0.1, lte - lts))
                    rx = 16.0 * inv
                    rz = 7.0 * sign * inv
                    op = smoothstep(clamp(p * 1.8))
                    bmag = 16.0 * (inv ** 1.2)
                elif t <= lte - out_d:
                    u = clamp((t - lts) / max(0.1, lte - lts))
                    tx = 22.0 * sign * math.sin(u * math.pi)
                    ty = lyric_cy + 10.0 * math.sin(t * 1.8 + idx_l)
                    tz = -110.0 * u - 26.0 * beat
                    ry = 14.0 * sign * (u - 0.5) * 2.0
                    rx = -5.0 * math.sin(u * math.pi)
                    rz = 2.5 * sign * math.sin(u * math.pi)
                    op = 1.0
                    bmag = 0.0
                else:
                    p = clamp((t - (lte - out_d)) / (out_d + 0.15))
                    eu = ease_in_expo(p)
                    tx = -220.0 * sign * eu
                    ty = lyric_cy - 50.0 * eu
                    tz = -110.0 - 380.0 * eu  # swoop past camera!
                    ry = 14.0 * sign + 38.0 * sign * eu
                    rx = -18.0 * eu
                    rz = -8.0 * sign * eu
                    op = 1.0 - smoothstep(p)
                    bmag = 18.0 * eu

                ly_sp = render_lyric_line_sprite(wlist, t, int(width * (0.82 if is_portrait else 0.66)), scale_ui)
                composite_3d(canvas, ly_sp, tx, ty, tz, rx, ry, rz, opacity=op, motion_blur=bmag, blur_dir=(1.0, 0.0))

                # Playful animated Santa Hat floating cleanly above lyric card!
                hat_bob = -14.0 * abs(math.sin(t * 3.0)) - 12.0 * beat
                composite_3d(canvas, hat_r, tx + int(220 * scale_ui) * (-sign), ty - int(155 * scale_ui) + hat_bob, tz - 25.0,
                             rx, ry, rz + 16.0 * (-sign) + 8.0 * math.sin(t * 3.5), opacity=op * 0.95)

        # Outro ("53.6..60.0s" for 60s)
        if duration > 40 and t >= 53.5:
            u_in = smoothstep(clamp((t - 53.5) / 1.0))
            u_out = 1.0 - smoothstep(clamp((t - (duration - 1.2)) / 1.2))
            op_o = min(u_in, u_out)
            tz_o = 180.0 * (1.0 - ease_out_expo(clamp((t - 53.5) / 1.2))) - 90.0 * ((t - 53.5) / 6.5)
            composite_3d(canvas, title_outro, 0.0, lyric_cy, tz_o, 0.0, 8.0 * math.sin(t), 0.0, opacity=op_o)
            composite_3d(canvas, hat_r, -int(250 * scale_ui), lyric_cy - int(185 * scale_ui) - 16.0 * abs(math.sin(t * 3.2)), tz_o - 25.0,
                         0.0, 8.0 * math.sin(t), 18.0, opacity=op_o)

        # Layer 5: Foreground 3D Snowflakes & Dreamy Christmas Bloom
        snow.draw(canvas, t, beat)
        bloom_up = cv2.resize(cv2.GaussianBlur(cv2.resize(canvas, (width // 4, height // 4)), (19, 19), 0), (width, height))
        b_str = 0.16 * (0.85 + 0.35 * beat)
        canvas = cv2.addWeighted(canvas, 1.0 - b_str * 0.28, bloom_up, b_str, 0)

        if t < 0.6:
            cv2.convertScaleAbs(canvas, alpha=smoothstep(t / 0.6), beta=0, dst=canvas)
        elif t > duration - 1.2:
            cv2.convertScaleAbs(canvas, alpha=smoothstep((duration - t) / 1.2), beta=0, dst=canvas)
        return canvas

    if preview_only:
        times = [6.0, 19.2, 21.4, 33.4, 56.0]
        tiles = []
        for ts in times:
            frm = build_frame(int(ts * FPS))
            sm = cv2.resize(frm, (width // 3, height // 3))
            cv2.putText(sm, f"t={ts:.1f}s", (14, 32), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
            tiles.append(sm)
        out_p = SCRATCH / f"christmas_preview_{width}x{height}.jpg"
        cv2.imwrite(str(out_p), np.hstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 92])
        print(f"  Saved Christmas preview: {out_p} in {time.time()-t_start:.2f}s", flush=True)
        return

    cmd = [
        "ffmpeg", "-y", "-v", "warning", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24", "-s", f"{width}x{height}", "-r", str(FPS), "-i", "pipe:0",
        "-ss", f"{audio_start:.2f}", "-t", f"{duration:.2f}", "-i", str(AUDIO_FILE),
        "-af", f"afade=t=in:st=0:d=0.6,afade=t=out:st={duration-1.8:.2f}:d=1.8,loudnorm=I=-14:TP=-1.5:LRA=11",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "192k", "-shortest", str(out_path)
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for fidx in range(total_frames):
            proc.stdin.write(build_frame(fidx).tobytes())
            if (fidx + 1) % 600 == 0 or fidx == total_frames - 1:
                print(f"  [XMAS {duration:.0f}s {width}x{height}] {fidx+1}/{total_frames} ({100*(fidx+1)/total_frames:.0f}%) - {time.time()-t_start:.1f}s", flush=True)
        proc.stdin.close()
        if proc.wait() != 0:
            raise RuntimeError("FFmpeg failed")
    finally:
        if proc.poll() is None:
            proc.kill()
    print(f"<<< Finished {out_path} in {time.time() - t_start:.1f}s", flush=True)

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
    if mode == "preview":
        render_christmas(0.0, 60.0, 1080, 1920, "", preview_only=True)
        render_christmas(0.0, 60.0, 1920, 1080, "", preview_only=True)
    elif mode == "60s":
        render_christmas(0.0, 60.0, 1080, 1920, WORKSPACE / "Last Christmas - 3D Lyrics 60s (9x16).mp4")
        render_christmas(0.0, 60.0, 1920, 1080, WORKSPACE / "Last Christmas - 3D Lyrics 60s (16x9).mp4")
    elif mode == "28s":
        render_christmas(16.20, 28.0, 1080, 1920, WORKSPACE / "Last Christmas - 3D Lyrics 28s Shorts-Reels (9x16).mp4")
        render_christmas(16.20, 28.0, 1920, 1080, WORKSPACE / "Last Christmas - 3D Lyrics 28s Shorts-Reels (16x9).mp4")
    elif mode == "all":
        render_christmas(0.0, 60.0, 1080, 1920, WORKSPACE / "Last Christmas - 3D Lyrics 60s (9x16).mp4")
        render_christmas(0.0, 60.0, 1920, 1080, WORKSPACE / "Last Christmas - 3D Lyrics 60s (16x9).mp4")
        render_christmas(16.20, 28.0, 1080, 1920, WORKSPACE / "Last Christmas - 3D Lyrics 28s Shorts-Reels (9x16).mp4")
        render_christmas(16.20, 28.0, 1920, 1080, WORKSPACE / "Last Christmas - 3D Lyrics 28s Shorts-Reels (16x9).mp4")
