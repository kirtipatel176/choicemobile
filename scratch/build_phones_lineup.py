"""Build a seamless transparent 6-flagship studio lineup PNG for the phones.html compact hero."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

PHONES = [
    ("src/assets/images/phones/xiaomi/xiaomi-15-ultra-1-front.png", 296),
    ("src/assets/images/phones/google/pixel-9-pro-2-back.png", 316),
    ("src/assets/images/phones/iphone/iphone-16-pro-2-back.png", 336),
    ("src/assets/images/phones/samsung/galaxy-s25-ultra-1-front.png", 340),
    ("src/assets/images/phones/vivo/vivo-x200-pro-2-back.png", 316),
    ("src/assets/images/phones/realme/realme-gt7-pro-2-back.png", 296),
]

OUT_PATH = Path("src/assets/images/banners/phones-hero-lineup.png")


def main() -> None:
    gap = 26
    pad_x = 24
    pad_top = 18
    pad_bottom = 26
    baseline_y = pad_top + 340

    resized_items = []
    total_w = pad_x * 2 - gap
    for path_str, target_h in PHONES:
        im = Image.open(path_str).convert("RGBA")
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)
        scale = target_h / float(im.height)
        nw = max(1, int(round(im.width * scale)))
        nh = target_h
        res = im.resize((nw, nh), Image.Resampling.LANCZOS)
        resized_items.append((res, nw, nh))
        total_w += nw + gap

    total_h = baseline_y + pad_bottom
    canvas = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))

    # Ground shadow layer
    shadow = Image.new("RGBA", (total_w, total_h), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    x = pad_x
    for _, nw, _ in resized_items:
        sd.ellipse((x - 6, baseline_y - 6, x + nw + 6, baseline_y + 12), fill=(0, 0, 0, 140))
        x += nw + gap
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=10))
    canvas = Image.alpha_composite(canvas, shadow)

    # Paste phones cleanly on common baseline
    x = pad_x
    for res, nw, nh in resized_items:
        y = baseline_y - nh
        canvas.alpha_composite(res, (x, y))
        x += nw + gap

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT_PATH, format="PNG", optimize=True)
    print(f"Saved seamless transparent lineup: {OUT_PATH} ({total_w}x{total_h})")


if __name__ == "__main__":
    main()
