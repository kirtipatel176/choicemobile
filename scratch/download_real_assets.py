"""Download real brand smartphone, wearable, and accessory images from Wikimedia Commons and page assets."""
from __future__ import annotations
import json
import urllib.parse
import urllib.request
from pathlib import Path

HEADERS = {"User-Agent": "ChoiceMobileAssetFetcher/1.0 (https://localhost; dev@choicemobile.local)"}


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> bool:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = resp.read()
        if len(data) < 2000:
            return False
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        return True
    except Exception as exc:
        print(f"  WARN failed {url}: {exc}")
        return False


def search_wikimedia_image(query: str) -> str | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "generator": "search",
        "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": "6",
        "gsrlimit": "5",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "1000",
        "format": "json",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    try:
        data = fetch_json(url)
        pages = data.get("query", {}).get("pages", {})
        for _, p in sorted(pages.items(), key=lambda kv: kv[1].get("index", 999)):
            info = (p.get("imageinfo") or [{}])[0]
            mime = info.get("mime", "")
            thumb = info.get("thumburl") or info.get("url")
            if thumb and mime in ("image/jpeg", "image/png", "image/webp"):
                return thumb
    except Exception as exc:
        print(f"  WARN wikimedia query {query!r}: {exc}")
    return None


def main() -> None:
    real_dir = Path("src/assets/images/real_brands")
    acc_dir = Path("src/assets/images/accessories")
    real_dir.mkdir(parents=True, exist_ok=True)
    acc_dir.mkdir(parents=True, exist_ok=True)

    # 1. Real brand phones & accessories from Wikimedia Commons
    queries = {
        "real_brands/google-pixel-9.jpg": "Pixel 9 Pro",
        "real_brands/apple-iphone-16.jpg": "iPhone 16 Pro",
        "real_brands/samsung-galaxy-s24-ultra.jpg": "Samsung Galaxy S24 Ultra",
        "real_brands/vivo-x200-pro.png": "Vivo X200 Pro",
        "real_brands/xiaomi-smartphone.jpg": "Xiaomi 14 Ultra OR Xiaomi 15",
        "real_brands/realme-smartphone.jpg": "Realme GT smartphone",
        "accessories/apple-watch.jpg": "Apple Watch Ultra OR Apple Watch Series",
        "accessories/airpods-pro.jpg": "AirPods Pro",
        "accessories/galaxy-buds.jpg": "Samsung Galaxy Buds",
        "accessories/usbc-charger.jpg": "USB-C power adapter charger",
    }

    for rel_path, q in queries.items():
        img_url = search_wikimedia_image(q)
        if img_url:
            dest = Path("src/assets/images") / rel_path
            ok = download_file(img_url, dest)
            print(f"{'OK' if ok else 'FAIL'} [{q}] -> {dest} ({img_url[:70]})")
        else:
            print(f"NO_MATCH [{q}]")

    # 2. Download clean existing store accessory/wearable studio renders referenced in index.html
    store_assets = {
        "accessories/watch-studio.png": "https://lh3.googleusercontent.com/LwVaS_loZegQvF_g1e0hLANzjPsbuuF9AwXw2h-YCWYYbcoNmnp5PW5Ssll1XPy7SChtywxlKVetop5rbvgHE7tDjxshwC5PWw=s1200-w1200-e365-rw-v0-nu",
        "accessories/earbuds-studio.png": "https://lh3.googleusercontent.com/cqbeJJbhUFcuT0XKR2DrjoPeG4bnnzJemdypAzLi_QowhvQIH3_QVWe9IYWo0pqsOX_oYahX-7OpKkVbfby5mhqE2EcRD3tkYY8=s1200-w1200-e365-rw-v0-nu",
        "accessories/tracker-studio.png": "https://lh3.googleusercontent.com/GQW6XnV0I3UoHeYavGSknIFJ3ywMSw2FJXFXf0fowFsg__HAbrpgIUAMk3iBVRw44b-jSVbv5AX8xQmkwtDlVLnTJDzKHT2oM-c=s1200-w1200-e365-rw-v0-nu",
        "accessories/smart-tag-studio.png": "https://lh3.googleusercontent.com/ZXEnxlkytMlCRZA08o9N9zes_uMHBmTzLV5R3RiKQYJBD6rFl2wf_-T0MiBPBPj5pBek2TfijJuqiVLu7Dr-LS7jx17UgciRu4M=s1200-w1200-e365-rw-v0-nu",
        "accessories/fitbit-edge-studio.png": "https://lh3.googleusercontent.com/PRekjZqn_aoZZqydwYHHovQhnOLKBwEHPiAKE6tFJ5Db4G8AqgI6dVhZ6YRxkTQTWYX0H0nYiTmk_aZKkZoZO_8L9OSX8UAz9w=w894-h894-rw-nu",
        "accessories/tv-streamer-studio.png": "https://lh3.googleusercontent.com/zUD6xb58SfVTo_qtNzm3VUA-0Kk03UQX8VRKOUUrp1NhB6sBWAPhthypCsYrCYpRo9Q_f22vF3jJTYVT24HbWyjN8KL2y-Ydaw=s1200-w1200-e365-rw-v0-nu",
        "accessories/eyewear-studio.png": "https://lh3.googleusercontent.com/ie2PKHqRJxVaZfeRhbcO9SRdE5lCUEygeFdbkZIzQVNu8iAIAIgK8mma2EJJqUxGM685ly_QrLqQCYvK2uasGpymDjU0JX4k8kR-EfvvCuNhBJ5c=s1200-w1200-e365-rw-v0-nu",
        "accessories/smart-speaker-studio.png": "https://lh3.googleusercontent.com/51TI5fZvbTcOJ-iYktKs8N_euMpu9eDUxfKpFuhO62o562-PWVsxTwx91N6OFEJrbqkZmKzdDpNjqbyiS5uwLuED7s08yDVkhqs=w552-h690-rw-nu",
    }
    for rel_path, url in store_assets.items():
        dest = Path("src/assets/images") / rel_path
        ok = download_file(url, dest)
        print(f"{'OK' if ok else 'FAIL'} store asset -> {dest}")


if __name__ == "__main__":
    main()
