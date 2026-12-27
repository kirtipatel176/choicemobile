"""Remove studio backgrounds from downloaded accessory & wearable images into transparent PNGs."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

ACC_DIR = Path("src/assets/images/accessories")


def fit_square_canvas(img: Image.Image, size: int = 1000, pad_ratio: float = 0.08) -> Image.Image:
    bbox = img.getbbox()
    if not bbox:
        return img.resize((size, size), Image.Resampling.LANCZOS)
    cropped = img.crop(bbox)
    cw, ch = cropped.size
    inner = int(size * (1 - 2 * pad_ratio))
    scale = min(inner / cw, inner / ch)
    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.paste(resized, ((size - nw) // 2, (size - nh) // 2), resized)
    return canvas


def remove_bg_corner_adaptive(src_path: Path, tol: int = 28, feather: int = 16) -> Image.Image:
    """Corner-sampled flood-fill background removal for white or uniform studio backdrops."""
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    h, w, _ = arr.shape
    rgb = arr[:, :, :3].astype(np.float32)

    # Sample 12x12 corner patches to estimate background color
    corners = np.concatenate([
        rgb[:12, :12].reshape(-1, 3),
        rgb[:12, -12:].reshape(-1, 3),
        rgb[-12:, :12].reshape(-1, 3),
        rgb[-12:, -12:].reshape(-1, 3),
    ], axis=0)
    bg_rgb = np.median(corners, axis=0)

    dist = np.linalg.norm(rgb - bg_rgb[None, None, :], axis=2)
    is_candidate = dist <= (tol + feather)

    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    queue = deque()

    for x in range(w):
        for y in (0, h - 1):
            if is_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if is_candidate[y, x] and not visited[y, x]:
                visited[y, x] = True
                queue.append((y, x))

    while queue:
        cy, cx = queue.popleft()
        bg_mask[cy, cx] = True
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_candidate[ny, nx]:
                visited[ny, nx] = True
                queue.append((ny, nx))

    alpha = arr[:, :, 3].astype(np.float32)
    pure_bg = bg_mask & (dist <= tol)
    soft_edge = bg_mask & (~pure_bg)
    alpha[pure_bg] = 0.0
    if np.any(soft_edge):
        t = np.clip((dist[soft_edge] - tol) / float(feather), 0.0, 1.0)
        alpha[soft_edge] = alpha[soft_edge] * t

    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    return fit_square_canvas(Image.fromarray(arr, mode="RGBA"), size=1000, pad_ratio=0.08)


def main() -> None:
    targets = [
        ("apple-watch.jpg", "apple-watch.png", 26, 14),
        ("airpods-pro.jpg", "airpods-pro.png", 34, 18),
        ("watch-studio.png", "watch-studio.png", 22, 14),
        ("earbuds-studio.png", "earbuds-studio.png", 22, 14),
        ("tracker-studio.png", "tracker-studio.png", 22, 14),
        ("smart-tag-studio.png", "smart-tag-studio.png", 22, 14),
        ("fitbit-edge-studio.png", "fitbit-edge-studio.png", 22, 14),
        ("tv-streamer-studio.png", "tv-streamer-studio.png", 22, 14),
        ("smart-speaker-studio.png", "smart-speaker-studio.png", 22, 14),
    ]
    for src_name, out_name, tol, feather in targets:
        src = ACC_DIR / src_name
        if not src.exists():
            print(f"SKIP missing {src}")
            continue
        out = remove_bg_corner_adaptive(src, tol=tol, feather=feather)
        dest = ACC_DIR / out_name
        out.save(dest, format="PNG", optimize=True)
        print(f"Saved transparent PNG: {dest} (min_alpha={out.getextrema()[3][0]})")


if __name__ == "__main__":
    main()
