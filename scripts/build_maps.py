import io
import os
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
    "suginohara": "https://www.princehotels.co.jp/image.jsp?id=528992",
    "madarao": "https://madaraokogen.com/wp-content/uploads/2024/11/2024-Madarao-trail-map.jpg",
    "yunding": "https://piste-maps.co.uk/pistemaps/China/Genting-Snow-Park-Piste-Map.jpg",
    "songhua": "https://d18slle4wlf9ku.cloudfront.net/seibuprince.com-1509694152/cms/pressroom/2024_1.pdf",
}

OUT_DIR = os.path.join("data", "maps")
HEADERS = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"}


def to_rgb_jpg(img: Image.Image, out_path: str, max_dim: int = 2400) -> None:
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
    img.save(out_path, "JPEG", quality=88, optimize=True)


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    for rid, url in MAPS.items():
        out_path = os.path.join(OUT_DIR, f"{rid}.jpg")
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=45) as resp:
                raw = resp.read()
            if raw[:4] == b"%PDF" or url.lower().endswith(".pdf"):
                doc = fitz.open(stream=raw, filetype="pdf")
                page = doc[0]
                pix = page.get_pixmap(dpi=200, alpha=False)
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            else:
                img = Image.open(io.BytesIO(raw))
            to_rgb_jpg(img, out_path)
            print(f"OK   {rid} -> {out_path}")
        except Exception as exc:
            print(f"FAIL {rid} ({url}): {exc}")


if __name__ == "__main__":
    main()
