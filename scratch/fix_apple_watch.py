"""Rebuild apple-watch.png from apple-watch.jpg with zero holes, zero gray halo, and upright studio framing."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = Path("src/assets/images/accessories/apple-watch.jpg")
OUT = Path("src/assets/images/accessories/apple-watch.png")


def build_clean_apple_watch() -> None:
    im = Image.open(SRC).convert("RGBA")
    arr = np.array(im, dtype=np.uint8)
    h, w, _ = arr.shape
    rgb = arr[:, :, :3].astype(np.int16)

    # Rotate first onto a large pure white canvas? Better: find background in original space,
    # protect interior bright band ridges via convex/morphological closing, then rotate & refine!
    # The background on the left is bright white (>244), and on the right has a soft neutral shadow
    # (chroma <= 18 and brightness > 152, separated from the olive-tinted band which has green > blue).
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    max_c = rgb.max(axis=2)
    min_c = rgb.min(axis=2)
    chroma = max_c - min_c

    # Background candidate:
    # - very bright neutral white (min_c >= 238 and chroma <= 14)
    # - OR right-side soft drop shadow (outside the band: neutral grey/cool grey where g - b <= 6 and min_c >= 150)
    # Note: the sage band has g - b >= 8..22! Only the specular crest on the band hits min_c >= 235.
    is_neutral_bg = ((min_c >= 236) & (chroma <= 14)) | ((min_c >= 150) & (chroma <= 12) & ((g - b) <= 6))

    # Flood-fill from outer corners & left/right margins (avoiding top-right and bottom-left band exits)
    # Band exits at top-right (x > 550, y == 0) and bottom-left (x < 380, y == h-1).
    seeds = []
    for y in range(h):
        seeds.append((y, 0))
        seeds.append((y, w - 1))
    for x in range(0, 520):
        seeds.append((0, x))
    for x in range(420, w):
        seeds.append((h - 1, x))

    visited = np.zeros((h, w), dtype=bool)
    bg = np.zeros((h, w), dtype=bool)
    q = deque()
    for sy, sx in seeds:
        if is_neutral_bg[sy, sx] and not visited[sy, sx]:
            visited[sy, sx] = True
            q.append((sy, sx))

    while q:
        cy, cx = q.popleft()
        bg[cy, cx] = True
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_neutral_bg[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    fg = ~bg

    # Morphological closing using PIL MaxFilter -> MinFilter to seal any bright specular notches on the band edges
    fg_img = Image.fromarray((fg * 255).astype(np.uint8), mode="L")
    fg_closed = fg_img.filter(ImageFilter.MaxFilter(25)).filter(ImageFilter.MinFilter(25))
    # Smooth 1.2px edge feather
    fg_feathered = fg_closed.filter(ImageFilter.GaussianBlur(1.2))
    alpha_np = np.array(fg_feathered, dtype=np.uint8)

    # Restore crisp inner core where fg was True
    alpha_np[fg] = np.maximum(alpha_np[fg], 255)

    # Compose RGBA & rotate upright (+34.5 degrees counter-clockwise so 12:09 is upright)
    arr[:, :, 3] = alpha_np
    cutout = Image.fromarray(arr, mode="RGBA")
    upright = cutout.rotate(34.5, resample=Image.Resampling.BICUBIC, expand=True)

    # Trim transparent bounds
    bbox = upright.getbbox()
    if bbox:
        upright = upright.crop(bbox)

    # Trim the slanted original-image corner cuts from the very top & bottom strap ends,
    # then apply a smooth studio alpha fade so the strap melts cleanly into the card background
    uh, uw = upright.height, upright.width
    trim_top = int(uh * 0.08)
    trim_bot = int(uh * 0.08)
    upright = upright.crop((0, trim_top, uw, uh - trim_bot))

    u_arr = np.array(upright, dtype=np.uint8)
    uh, uw, _ = u_arr.shape
    fade_px = int(uh * 0.16)
    for y in range(fade_px):
        t = (y / float(fade_px)) ** 1.5
        u_arr[y, :, 3] = (u_arr[y, :, 3].astype(np.float32) * t).astype(np.uint8)
    for y in range(uh - fade_px, uh):
        t = ((uh - 1 - y) / float(fade_px)) ** 1.5
        u_arr[y, :, 3] = (u_arr[y, :, 3].astype(np.float32) * t).astype(np.uint8)

    upright = Image.fromarray(u_arr, mode="RGBA")

    # Fit onto 1000x1000 transparent canvas with clean padding and subtle studio drop shadow
    size = 1000
    pad = 80
    inner = size - 2 * pad
    scale = min(inner / uw, inner / uh)
    nw, nh = max(1, int(round(uw * scale))), max(1, int(round(uh * scale)))
    resized = upright.resize((nw, nh), Image.Resampling.LANCZOS)

    # Subtle ambient drop shadow
    alpha_ch = resized.split()[3]
    shadow = Image.new("RGBA", (nw, nh), (20, 26, 35, 0))
    shadow.putalpha(alpha_ch.point(lambda a: int(a * 0.20)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))

    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - nw) // 2
    oy = (size - nh) // 2
    canvas.paste(shadow, (ox + 6, oy + 12), shadow)
    canvas.paste(resized, (ox, oy), resized)

    canvas.save(OUT, format="PNG", optimize=True)
    print(f"Saved clean transparent {OUT} ({nw}x{nh} centered on 1000x1000)")


if __name__ == "__main__":
    build_clean_apple_watch()
