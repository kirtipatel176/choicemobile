"""Generate studio-quality 1084x608 category card images for Air Conditioners and TVs on #F5F6F7."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_DIR = Path("src/assets/images/categories")
BG_COLOR = (245, 246, 247, 255)  # #F5F6F7 matching Google Store category tiles
SCALE = 3
W, H = 1084 * SCALE, 608 * SCALE


def draw_vertical_gradient(
    size: tuple[int, int], top_rgb: tuple[int, int, int], bot_rgb: tuple[int, int, int]
) -> Image.Image:
    w, h = size
    y = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None, None]
    t = np.array(top_rgb, dtype=np.float32)[None, None, :]
    b = np.array(bot_rgb, dtype=np.float32)[None, None, :]
    arr = np.clip((1.0 - y) * t + y * b, 0, 255).astype(np.uint8)
    arr = np.repeat(arr, w, axis=1)
    return Image.fromarray(arr, mode="RGB").convert("RGBA")


def add_rounded_rect_mask(im: Image.Image, radius: int) -> Image.Image:
    mask = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, im.size[0] - 1, im.size[1] - 1), radius=radius, fill=255)
    out = im.copy()
    out.putalpha(mask)
    return out


def make_ac_image(out_path: Path) -> None:
    canvas = Image.new("RGBA", (W, H), BG_COLOR)

    # Soft ambient wall shadow behind AC unit
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    ux1, uy1, ux2, uy2 = 360, 420, 2740, 1260
    sd.rounded_rectangle((ux1 + 16, uy1 + 48, ux2 + 24, uy2 + 88), radius=96, fill=(20, 28, 40, 48))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=54))
    canvas = Image.alpha_composite(canvas, shadow)

    # Main split-AC indoor unit body (pearl white subtle vertical gradient)
    bw, bh = ux2 - ux1, uy2 - uy1
    body = draw_vertical_gradient((bw, bh), (255, 255, 255), (233, 237, 242))
    body = add_rounded_rect_mask(body, radius=88)
    canvas.alpha_composite(body, (ux1, uy1))

    d = ImageDraw.Draw(canvas)

    # Subtle top intake contour & crisp highlight edge
    d.rounded_rectangle((ux1, uy1, ux2, uy2), radius=88, outline=(210, 216, 224, 255), width=6)
    d.line((ux1 + 88, uy1 + 10, ux2 - 88, uy1 + 10), fill=(255, 255, 255, 230), width=6)

    # Sleek brushed-silver accent strip across lower-middle
    strip_y = uy1 + 560
    d.rectangle((ux1 + 18, strip_y, ux2 - 18, strip_y + 18), fill=(198, 205, 214, 255))
    d.line((ux1 + 18, strip_y, ux2 - 18, strip_y), fill=(255, 255, 255, 200), width=3)

    # Minimalist dark glass LED display pill on right side showing "22°"
    disp_x1, disp_y1, disp_x2, disp_y2 = ux2 - 480, uy1 + 250, ux2 - 170, uy1 + 385
    d.rounded_rectangle((disp_x1, disp_y1, disp_x2, disp_y2), radius=38, fill=(28, 33, 40, 255))
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 72)
    except Exception:
        font = ImageFont.load_default()
    d.text((disp_x1 + 54, disp_y1 + 26), "22°C", fill=(116, 216, 255, 255), font=font)

    # Subtle status indicator dot
    d.ellipse((disp_x2 - 68, disp_y1 + 54, disp_x2 - 44, disp_y1 + 78), fill=(72, 214, 152, 255))

    # Open bottom air-outlet recess + cooling fins + angled white louver blade
    vent_x1, vent_y1, vent_x2, vent_y2 = ux1 + 120, uy2 - 210, ux2 - 120, uy2 - 42
    d.rounded_rectangle((vent_x1, vent_y1, vent_x2, vent_y2), radius=26, fill=(48, 54, 62, 255))
    for lx in range(vent_x1 + 60, vent_x2 - 40, 56):
        d.line((lx, vent_y1 + 16, lx, vent_y2 - 28), fill=(78, 86, 96, 255), width=6)

    # Angled front louver blade
    louver = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(louver)
    ld.rounded_rectangle((vent_x1 - 10, uy2 - 84, vent_x2 + 10, uy2 - 12), radius=22, fill=(246, 248, 250, 255))
    ld.rounded_rectangle((vent_x1 - 10, uy2 - 84, vent_x2 + 10, uy2 - 12), radius=22, outline=(206, 212, 220, 255), width=4)
    canvas = Image.alpha_composite(canvas, louver)

    # Compact sleek remote beside the AC on the lower right
    rx1, ry1, rx2, ry2 = 2580, 920, 2890, 1560
    r_shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    rsd = ImageDraw.Draw(r_shadow)
    rsd.rounded_rectangle((rx1 + 14, ry1 + 28, rx2 + 18, ry2 + 42), radius=52, fill=(20, 28, 40, 55))
    r_shadow = r_shadow.filter(ImageFilter.GaussianBlur(radius=28))
    canvas = Image.alpha_composite(canvas, r_shadow)

    rem = draw_vertical_gradient((rx2 - rx1, ry2 - ry1), (255, 255, 255), (235, 239, 244))
    rem = add_rounded_rect_mask(rem, radius=48)
    canvas.alpha_composite(rem, (rx1, ry1))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((rx1, ry1, rx2, ry2), radius=48, outline=(208, 214, 222, 255), width=5)
    # Remote screen & buttons
    d.rounded_rectangle((rx1 + 38, ry1 + 48, rx2 - 38, ry1 + 210), radius=22, fill=(216, 226, 236, 255))
    d.ellipse((rx1 + 95, ry1 + 260, rx2 - 95, ry1 + 380), fill=(242, 245, 248, 255), outline=(196, 203, 212, 255), width=5)
    d.ellipse((rx1 + 125, ry1 + 290, rx2 - 125, ry1 + 350), fill=(25, 103, 210, 255))
    for row in range(2):
        for col in range(2):
            bx = rx1 + 58 + col * 116
            by = ry1 + 430 + row * 82
            d.rounded_rectangle((bx, by, bx + 78, by + 50), radius=20, fill=(224, 229, 235, 255))

    final = canvas.resize((1084, 608), Image.Resampling.LANCZOS).convert("RGB")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)
    print(f"Saved {out_path}")


def make_tv_image(out_path: Path) -> None:
    canvas = Image.new("RGBA", (W, H), BG_COLOR)

    # Soft floor shadow under stand
    floor_shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fsd = ImageDraw.Draw(floor_shadow)
    fsd.ellipse((980, 1520, 2270, 1650), fill=(15, 20, 28, 62))
    floor_shadow = floor_shadow.filter(ImageFilter.GaussianBlur(radius=36))
    canvas = Image.alpha_composite(canvas, floor_shadow)

    # Brushed titanium pedestal stand
    d = ImageDraw.Draw(canvas)
    # Neck
    d.rectangle((1565, 1340, 1685, 1555), fill=(92, 98, 106, 255))
    # Base plate
    d.rounded_rectangle((1130, 1530, 2120, 1585), radius=22, fill=(138, 145, 154, 255))
    d.line((1145, 1534, 2105, 1534), fill=(220, 225, 232, 255), width=6)

    # Soft shadow behind TV panel
    tv_x1, tv_y1, tv_x2, tv_y2 = 620, 220, 2630, 1365
    panel_shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    psd = ImageDraw.Draw(panel_shadow)
    psd.rounded_rectangle((tv_x1 + 10, tv_y1 + 32, tv_x2 + 10, tv_y2 + 48), radius=28, fill=(15, 20, 30, 56))
    panel_shadow = panel_shadow.filter(ImageFilter.GaussianBlur(radius=38))
    canvas = Image.alpha_composite(canvas, panel_shadow)

    # Ultra-thin dark anodized TV frame
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((tv_x1, tv_y1, tv_x2, tv_y2), radius=26, fill=(24, 27, 32, 255))
    d.rounded_rectangle((tv_x1, tv_y1, tv_x2, tv_y2), radius=26, outline=(72, 78, 86, 255), width=5)

    # Vibrant 4K OLED screen artwork inside bezel
    sx1, sy1, sx2, sy2 = tv_x1 + 22, tv_y1 + 22, tv_x2 - 22, tv_y2 - 28
    sw, sh = sx2 - sx1, sy2 - sy1
    yy, xx = np.mgrid[0:sh, 0:sw].astype(np.float32)
    nx = xx / float(sw)
    ny = yy / float(sh)

    # Deep aurora / fluid OLED color waves
    r = 22 + 180 * np.exp(-((nx - 0.28) ** 2 / 0.09 + (ny - 0.35) ** 2 / 0.14)) + 135 * np.exp(-((nx - 0.78) ** 2 / 0.12 + (ny - 0.65) ** 2 / 0.16))
    g = 34 + 145 * np.exp(-((nx - 0.55) ** 2 / 0.16 + (ny - 0.45) ** 2 / 0.18)) + 120 * np.exp(-((nx - 0.25) ** 2 / 0.12 + (ny - 0.72) ** 2 / 0.15))
    b = 72 + 175 * np.exp(-((nx - 0.72) ** 2 / 0.14 + (ny - 0.32) ** 2 / 0.18)) + 140 * np.exp(-((nx - 0.35) ** 2 / 0.18 + (ny - 0.58) ** 2 / 0.16))

    # Diagonal glass sheen
    sheen = 18 * np.clip(1.0 - np.abs((nx * 0.8 + ny * 0.5) - 0.45) * 4.0, 0.0, 1.0)
    rgb = np.stack([np.clip(r + sheen, 0, 255), np.clip(g + sheen, 0, 255), np.clip(b + sheen, 0, 255)], axis=-1).astype(np.uint8)
    screen = Image.fromarray(rgb, mode="RGB").convert("RGBA")
    screen = add_rounded_rect_mask(screen, radius=12)
    canvas.alpha_composite(screen, (sx1, sy1))

    # Subtle bottom chin status LED
    d = ImageDraw.Draw(canvas)
    d.ellipse((1620, tv_y2 - 17, 1630, tv_y2 - 7), fill=(180, 195, 215, 220))

    final = canvas.resize((1084, 608), Image.Resampling.LANCZOS).convert("RGB")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final.save(out_path, format="PNG", optimize=True)
    print(f"Saved {out_path}")


def main() -> None:
    make_ac_image(OUT_DIR / "category-ac.png")
    make_tv_image(OUT_DIR / "category-tv.png")


if __name__ == "__main__":
    main()
