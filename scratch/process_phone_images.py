"""Convert generated phone studio JPGs to transparent PNGs and build 5-view galleries per model."""
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

BRAIN_DIR = Path("/Users/kirtipatel/.gemini/antigravity/brain/0a2a5243-5ae6-4c10-9180-a7c962821f04")
OUT_ROOT = Path("src/assets/images/phones")

# Map brand/model -> source generated files
SOURCES = {
    ("google", "pixel-9-pro"): {
        "1-front": "pixel_9_pro_1_front_1798316277413.jpg",
        "2-back": "pixel_9_pro_2_back_1798316292016.jpg",
        "3-angle": "pixel_9_pro_3_angle_1798316317751.jpg",
    },
    ("iphone", "iphone-16-pro"): {
        "1-front": "iphone_16_pro_1_front_1798316301208.jpg",
        "2-back": "iphone_16_pro_2_back_1798316312659.jpg",
    },
    ("samsung", "galaxy-s25-ultra"): {
        "1-front": "galaxy_s25_ultra_1_front_1798316288260.jpg",
        "2-back": "galaxy_s25_ultra_2_back_1798316296703.jpg",
        "3-angle": "galaxy_s25_ultra_3_angle_1798316309009.jpg",
    },
    ("xiaomi", "xiaomi-15-ultra"): {
        "1-front": "xiaomi_15_ultra_1_front_1798316278728.jpg",
    },
    ("vivo", "vivo-x200-pro"): {
        "2-back": "vivo_x200_pro_2_back_1798316288700.jpg",
    },
    ("realme", "realme-gt7-pro"): {
        "1-front": "realme_gt7_pro_1_front_1798316284787.jpg",
        "2-back": "realme_gt7_pro_2_back_1798316291658.jpg",
    },
}


def remove_white_bg(src_path: Path, white_threshold: int = 240, feather_range: int = 22) -> Image.Image:
    """Corner-seeded flood fill to cleanly remove pure white studio background with soft edge feathering."""
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.uint8)
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(np.int16)
    min_c = rgb.min(axis=2)
    max_c = rgb.max(axis=2)
    chroma = max_c - min_c
    is_bg_candidate = (min_c >= (white_threshold - feather_range)) & (chroma <= 20)

    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    queue = deque()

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
    pure_white = bg_mask & (min_c >= white_threshold)
    soft_edge = bg_mask & (~pure_white)

    alpha[pure_white] = 0.0
    if np.any(soft_edge):
        t = np.clip((white_threshold - min_c[soft_edge]) / float(feather_range), 0.0, 1.0)
        alpha[soft_edge] = alpha[soft_edge] * t

    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    out = Image.fromarray(arr, mode="RGBA")
    return fit_square_canvas(out, size=1000, pad_ratio=0.08)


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


def make_tilted_perspective(img: Image.Image, angle_deg: float = -14.0) -> Image.Image:
    """Create a clean angled studio showcase cutout on transparent background."""
    bbox = img.getbbox()
    subject = img.crop(bbox) if bbox else img
    rotated = subject.rotate(angle_deg, resample=Image.Resampling.BICUBIC, expand=True)
    return fit_square_canvas(rotated, size=1000, pad_ratio=0.09)


def make_duo_composition(front_img: Image.Image, back_img: Image.Image) -> Image.Image:
    """Compose a clean side-by-side overlapping studio duo on transparent background."""
    canvas = Image.new("RGBA", (1000, 1000), (0, 0, 0, 0))
    f_crop = front_img.crop(front_img.getbbox()) if front_img.getbbox() else front_img
    b_crop = back_img.crop(back_img.getbbox()) if back_img.getbbox() else back_img

    target_h = 760
    fw = int(f_crop.width * (target_h / f_crop.height))
    bw = int(b_crop.width * (target_h / b_crop.height))
    f_res = f_crop.resize((fw, target_h), Image.Resampling.LANCZOS)
    b_res = b_crop.resize((bw, target_h), Image.Resampling.LANCZOS)

    # Place back slightly left/higher, front slightly right/lower
    canvas.paste(b_res, (160, 90), b_res)
    canvas.paste(f_res, (1000 - 160 - fw, 150), f_res)
    return fit_square_canvas(canvas, size=1000, pad_ratio=0.07)


def make_camera_closeup(img: Image.Image, is_front: bool = False) -> Image.Image:
    """Create a crisp macro close-up crop of the upper camera/display module with smooth bottom fade."""
    bbox = img.getbbox()
    subject = img.crop(bbox) if bbox else img
    sw, sh = subject.size
    crop_h = int(sh * (0.58 if is_front else 0.56))
    detail = subject.crop((0, 0, sw, crop_h)).convert("RGBA")

    # Apply smooth alpha fade across the bottom 22% so there is no hard cut edge
    arr = np.array(detail, dtype=np.uint8)
    fade_start = int(crop_h * 0.78)
    fade_len = max(1, crop_h - fade_start)
    for y in range(fade_start, crop_h):
        factor = 1.0 - ((y - fade_start) / float(fade_len)) ** 1.4
        arr[y, :, 3] = (arr[y, :, 3].astype(np.float32) * factor).astype(np.uint8)
    detail = Image.fromarray(arr, mode="RGBA")

    tilted = detail.rotate(-8, resample=Image.Resampling.BICUBIC, expand=True)
    return fit_square_canvas(tilted, size=1000, pad_ratio=0.08)


def make_edge_highlight(img: Image.Image) -> Image.Image:
    """Create a dramatic low-angle rotated profile showcase on transparent background."""
    bbox = img.getbbox()
    subject = img.crop(bbox) if bbox else img
    rotated = subject.rotate(18, resample=Image.Resampling.BICUBIC, expand=True)
    enhanced = ImageEnhance.Contrast(rotated).enhance(1.06)
    return fit_square_canvas(enhanced, size=1000, pad_ratio=0.09)


def main() -> None:
    total = 0
    for (brand, model), views in SOURCES.items():
        out_dir = OUT_ROOT / brand
        out_dir.mkdir(parents=True, exist_ok=True)

        cleaned = {}
        for view_key, filename in views.items():
            src_file = BRAIN_DIR / filename
            if not src_file.exists():
                raise FileNotFoundError(f"Missing generated file: {src_file}")
            rgba = remove_white_bg(src_file)
            cleaned[view_key] = rgba

        # Ensure all 5 studio transparent PNG views exist per model:
        # 1-front, 2-back, 3-angle, 4-duo (or profile), 5-camera
        front_or_back = cleaned.get("1-front") or cleaned.get("2-back")
        back_or_front = cleaned.get("2-back") or cleaned.get("1-front")

        final_views = {
            f"{model}-1-front.png": cleaned.get("1-front") or make_edge_highlight(back_or_front),
            f"{model}-2-back.png": cleaned.get("2-back") or make_tilted_perspective(front_or_back, 12),
            f"{model}-3-angle.png": cleaned.get("3-angle") or make_tilted_perspective(back_or_front, -15),
            f"{model}-4-showcase.png": make_duo_composition(front_or_back, back_or_front),
            f"{model}-5-detail.png": make_camera_closeup(back_or_front, is_front=("2-back" not in cleaned)),
        }

        for out_name, im in final_views.items():
            out_path = out_dir / out_name
            im.save(out_path, format="PNG", optimize=True)
            total += 1
            print(f"Saved transparent PNG: {out_path}")

    print(f"Done! Created {total} background-removed transparent PNGs across {len(SOURCES)} models.")


if __name__ == "__main__":
    main()
