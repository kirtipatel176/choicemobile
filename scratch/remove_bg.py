"""Remove pure white studio backgrounds from product images using corner-seeded flood fill."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image


def remove_white_background(img_path: Path, white_threshold: int = 238, feather_range: int = 24) -> None:
    img = Image.open(img_path).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(np.int16)
    # Luminance / near-white check
    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    chroma = max_c - min_c
    is_bg_candidate = (min_c >= (white_threshold - feather_range)) & (chroma <= 22)

    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    queue = deque()

    # Seed flood fill from all 4 image edges
    for x in range(w):
        for y in (0, h - 1):
            if is_bg_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))

    while queue:
        cy, cx = queue.popleft()
        bg_mask[cy, cx] = True
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_candidate[ny, nx]:
                visited[ny, nx] = True
                queue.append((ny, nx))

    alpha = arr[:, :, 3].astype(np.float32)
    # Full transparency for pure white background pixels, smooth feather for boundary pixels
    pure_white = bg_mask & (min_c >= white_threshold)
    soft_edge = bg_mask & (~pure_white)

    alpha[pure_white] = 0.0
    if np.any(soft_edge):
        t = np.clip((white_threshold - min_c[soft_edge]) / float(feather_range), 0.0, 1.0)
        alpha[soft_edge] = alpha[soft_edge] * t

    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    out = Image.fromarray(arr, mode="RGBA")

    # Tight crop around subject and center in a clean square transparent canvas
    bbox = out.getbbox()
    if bbox:
        cropped = out.crop(bbox)
        cw, ch = cropped.size
        side = int(max(cw, ch) * 1.12)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(cropped, ((side - cw) // 2, (side - ch) // 2), cropped)
        out = canvas

    out.save(img_path, format="PNG", optimize=True)


def main() -> None:
    root = Path("src/assets/images/phones")
    files = sorted(root.rglob("*.png"))
    print(f"Processing {len(files)} PNG files...")
    for p in files:
        remove_white_background(p)
        print(f"  Cleaned background: {p}")


if __name__ == "__main__":
    main()
