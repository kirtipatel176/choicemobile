"""Create bottom-flush, angled studio hero PNGs for the 3 'Explore the latest phones' cards."""
from pathlib import Path
from PIL import Image, ImageFilter


def make_card_hero(
    src_path: Path,
    out_path: Path,
    rotate_deg: float = 0.0,
    zoom_height: int = 1280,
    x_offset: int = 0,
    size: int = 1000,
    top_margin: int = 70,
) -> None:
    """Create a 1:1 transparent PNG with the upper ~70% of the phone rising from the bottom edge."""
    im = Image.open(src_path).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)

    if rotate_deg:
        im = im.rotate(rotate_deg, resample=Image.Resampling.BICUBIC, expand=True)
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)

    # Scale so the upper portion fits cleanly from y=top_margin down past y=size
    scale = zoom_height / float(im.height)
    nw = max(1, int(round(im.width * scale)))
    nh = max(1, int(round(im.height * scale)))

    # Ensure width stays within horizontal margin so sides aren't clipped
    max_w = size - 110
    if nw > max_w:
        scale = max_w / float(im.width)
        nw = max(1, int(round(im.width * scale)))
        nh = max(1, int(round(im.height * scale)))

    resized = im.resize((nw, nh), Image.Resampling.LANCZOS)

    # Subtle ambient drop shadow behind the phone
    alpha = resized.split()[3]
    shadow_layer = Image.new("RGBA", (nw, nh), (15, 20, 30, 0))
    shadow_alpha = alpha.point(lambda a: int(a * 0.24))
    shadow_layer.putalpha(shadow_alpha)
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=18))

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - nw) // 2 + x_offset
    # Place top of phone at top_margin (bottom extends smoothly past bottom edge or sits flush)
    y = top_margin if nh > (size - top_margin) else (size - nh)

    canvas.paste(shadow_layer, (x + 8, y + 14), shadow_layer)
    canvas.paste(resized, (x, y), resized)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, format="PNG", optimize=True)
    print(f"Saved {out_path} ({nw}x{nh} placed at x={x}, y={y})")


def main() -> None:
    specs = [
        (
            Path("src/assets/images/phones/google/pixel-9-pro-3-angle.png"),
            Path("src/assets/images/phones/google/pixel-9-pro-card-hero.png"),
            -10.0,
            1320,
            0,
            65,
        ),
        (
            Path("src/assets/images/phones/iphone/iphone-16-pro-3-angle.png"),
            Path("src/assets/images/phones/iphone/iphone-16-pro-card-hero.png"),
            0.0,
            1320,
            0,
            65,
        ),
        (
            Path("src/assets/images/phones/samsung/galaxy-s25-ultra-3-angle.png"),
            Path("src/assets/images/phones/samsung/galaxy-s25-ultra-card-hero.png"),
            -4.0,
            1340,
            -10,
            60,
        ),
    ]
    for src, dst, rot, zh, xoff, tm in specs:
        make_card_hero(src, dst, rotate_deg=rot, zoom_height=zh, x_offset=xoff, top_margin=tm)


if __name__ == "__main__":
    main()
