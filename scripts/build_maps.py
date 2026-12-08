import argparse
import io
import os
import ssl
import subprocess
import urllib.request
import fitz
from PIL import Image

MAPS = {
    "niseko": "https://www.niseko.ne.jp/en/wp-content/uploads/2026/09/2026-27_NU_Trail-Map_EN-scaled.jpg",
    "furano": "https://www.princehotels.co.jp/image.jsp?id=526343",
    "rusutsu": "https://rusutsu.com/wp-content/uploads/trail-map-winter.jpg",
    "teine": "https://sapporo-teine.com/snow/lang/en/wp-content/themes/teine-snow/assets/pdf/trail_map.pdf",
    "kokusai": "https://www.sapporo-kokusai.jp/en/slopes/images/slopemap.png",
    "moiwa": "https://niseko-moiwa.jp/wp-content/themes/moiwa/images/slopemap.pdf",
    "tomamu": "https://www.snowtomamu.jp/assets/ski/pdf/areamap/map2526-en.pdf",
    "kamui": "https://kamuiresort.com/wp-content/uploads/2023/12/Kamui_Trail.pdf",
    "kiroro": "https://www.kiroro.co.jp/wp-content/webp-express/webp-images/uploads/2026/10/map_260730_en-002.jpg.webp",
    "sahoro": "https://se.snow-forecast.com/pistemaps/SahoroResort_pistemap.jpg",
    "appi": "https://www.appi.co.jp/snow-mountain-resort/assets/pdf/skiablearea2024-25.pdf",
    "zao": "https://zaomountainresort.com/wp-content/uploads/2023/11/2024ZAO_Map_English.pdf",
    "nekoma": "https://www.snow-forecast.com/pistemaps/UrabandaiNekoma_pistemap_full.png",
    "suginohara": "https://www.princehotels.co.jp/image.jsp?id=528992",
    "madarao": "https://madaraokogen.com/wp-content/uploads/2024/11/madarao-trail-map-2024.pdf",
    "shiga": "https://shigakogen.info/wp-content/uploads/2024/06/shiga-kogen-trail-map-full-scaled.jpg",
    "yunding": "https://piste-maps.co.uk/pistemaps/China/Genting-Snow-Park-Piste-Map.jpg",
    "songhua": "https://d18slle4wlf9ku.cloudfront.net/seibuprince.com-1509694152/cms/pressroom/2024_1.pdf",
}

OUT_DIR = os.path.join("data", "maps")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
HEADERS = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,application/pdf,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,ja;q=0.8",
}


def _is_valid_asset(raw: bytes) -> bool:
    return (
        raw.startswith(b"%PDF")
        or raw.startswith(b"\xff\xd8\xff")
        or raw.startswith(b"\x89PNG")
        or (raw[:4] == b"RIFF" and raw[8:12] == b"WEBP")
    )


def fetch_bytes(url: str) -> bytes:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    hdrs = dict(HEADERS)
    if "princehotels.co.jp" in url:
        hdrs["Referer"] = "https://www.princehotels.co.jp/ski/"
    try:
        req = urllib.request.Request(url, headers=hdrs)
        with urllib.request.urlopen(req, timeout=45, context=ctx) as resp:
            raw = resp.read()
        if _is_valid_asset(raw):
            return raw
    except Exception:
        pass
    cmd = ["curl", "-fsSLk", "--retry", "2", "--max-time", "60", "-A", UA]
    if "princehotels.co.jp" in url:
        cmd += ["-e", "https://www.princehotels.co.jp/ski/"]
    cmd.append(url)
    res = subprocess.run(cmd, capture_output=True, check=True)
    if not _is_valid_asset(res.stdout):
        raise ValueError("unexpected non-image/PDF response (anti-bot or HTML page)")
    return res.stdout


def to_rgb_jpg(img: Image.Image, out_path: str, max_dim: int = 2000) -> None:
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        if img.mode == "P":
            img = img.convert("RGBA")
        bg.paste(img, mask=img.split()[-1] if img.mode in ("RGBA", "LA") else None)
        img = bg
    elif img.mode != "RGB":
        img = img.convert("RGB")
    w, h = img.size
    if max(w, h) > max_dim:
        scale = max_dim / max(w, h)
        img = img.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    img.save(out_path, "JPEG", quality=82, optimize=True, progressive=True)


def crop_nekoma_ad(img: Image.Image) -> Image.Image:
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()
    cut_x = 0
    step = max(1, h // 80)
    ys = range(0, h, step)
    for x in range(int(w * 0.35)):
        bright = sum(1 for y in ys if (px[x, y][0] + px[x, y][1] + px[x, y][2]) / 3 > 165)
        if bright / max(1, len(ys)) > 0.45:
            cut_x = x
            break
    return rgb.crop((cut_x, 0, w, h)) if cut_x > int(w * 0.05) else rgb


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Overwrite existing map files")
    args = parser.parse_args()
    os.makedirs(OUT_DIR, exist_ok=True)
    for rid, url in MAPS.items():
        out_path = os.path.join(OUT_DIR, f"{rid}.jpg")
        if not args.force and os.path.exists(out_path) and os.path.getsize(out_path) > 10_000:
            print(f"SKIP {rid} (exists: {out_path})")
            continue
        try:
            raw = fetch_bytes(url)
            if raw[:4] == b"%PDF" or url.lower().endswith(".pdf"):
                doc = fitz.open(stream=raw, filetype="pdf")
                page = doc[0]
                pix = page.get_pixmap(dpi=200, alpha=False)
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            else:
                img = Image.open(io.BytesIO(raw))
            if rid == "nekoma":
                img = crop_nekoma_ad(img)
            to_rgb_jpg(img, out_path)
            print(f"OK   {rid} -> {out_path}")
        except Exception as exc:
            print(f"FAIL {rid} ({url}): {exc}")


if __name__ == "__main__":
    main()
