import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

OUT_DIR = Path("data/pistes")
OUT_DIR.mkdir(parents=True, exist_ok=True)

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) SkiButlerStaticBuilder/1.0",
    "Content-Type": "application/x-www-form-urlencoded",
}


def load_resorts_from_html():
    html = Path("index.html").read_text(encoding="utf-8")
    resorts = []
    for m in re.finditer(r"\{\s*id:\s*'([^']+)'[^}]*?country:\s*'([^']+)'[^}]*?lat:\s*([0-9.\-]+),\s*lon:\s*([0-9.\-]+)", html):
        resorts.append({
            "id": m.group(1),
            "country": m.group(2),
            "lat": float(m.group(3)),
            "lon": float(m.group(4)),
        })
    return resorts


def fetch_overpass(lat, lon):
    d_lat, d_lon = 0.042, 0.056
    bbox = f"{lat - d_lat:.4f},{lon - d_lon:.4f},{lat + d_lat:.4f},{lon + d_lon:.4f}"
    query = (
        f'[out:json][timeout:25];('
        f'way["piste:type"="downhill"]({bbox});'
        f'way["aerialway"~"^(gondola|cable_car|chair_lift|mixed_lift|drag_lift|t-bar|j-bar|platter)$"]({bbox});'
        f');out body;>;out skel qt;'
    )
    body = ("data=" + urllib.parse.quote(query)).encode("utf-8")
    for ep in ENDPOINTS:
        for attempt in range(2):
            try:
                req = urllib.request.Request(ep, data=body, headers=HEADERS, method="POST")
                with urllib.request.urlopen(req, timeout=30) as resp:
                    if resp.status == 200:
                        return json.loads(resp.read().decode("utf-8", errors="ignore"))
            except Exception as e:
                time.sleep(2.0 * (attempt + 1))
    return None


def build_bundle(data):
    nodes = {}
    for el in data.get("elements", []):
        if el.get("type") == "node":
            nodes[el["id"]] = [round(el["lon"], 5), round(el["lat"], 5)]

    pistes, lifts, stations = [], [], []
    for el in data.get("elements", []):
        if el.get("type") != "way" or len(el.get("nodes", [])) < 2:
            continue
        tags = el.get("tags") or {}
        if tags.get("area") == "yes":
            continue
        coords = [nodes[nid] for nid in el["nodes"] if nid in nodes]
        if len(coords) < 2:
            continue

        if tags.get("aerialway"):
            name = tags.get("name:en") or tags.get("name") or tags.get("ref") or tags["aerialway"]
            is_gondola = tags["aerialway"] in {"gondola", "cable_car", "mixed_lift"}
            kind = "gondola" if is_gondola else "chair"
            lifts.append({
                "type": "Feature",
                "geometry": {"type": "LineString", "coordinates": coords},
                "properties": {"name": name, "kind": kind, "aerialway": tags["aerialway"], "liveStatus": "unknown"},
            })
            stations.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": coords[0]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
            stations.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": coords[-1]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
        elif tags.get("piste:type") == "downhill":
            if el["nodes"][0] == el["nodes"][-1] and len(coords) > 4:
                continue
            raw_diff = (tags.get("piste:difficulty") or "easy").lower()
            level = "green"
            if raw_diff == "intermediate":
                level = "red"
            elif raw_diff in {"advanced", "expert"}:
                level = "black"
            elif raw_diff == "freeride":
                level = "orange"
            pistes.append({
                "type": "Feature",
                "geometry": {"type": "LineString", "coordinates": coords},
                "properties": {
                    "name": tags.get("name:en") or tags.get("name") or tags.get("piste:name") or "",
                    "level": level,
                    "rawDiff": raw_diff,
                },
            })

    return {
        "pistes": {"type": "FeatureCollection", "features": pistes},
        "lifts": {"type": "FeatureCollection", "features": lifts},
        "stations": {"type": "FeatureCollection", "features": stations},
    }


def main():
    resorts = load_resorts_from_html()
    print(f"Found {len(resorts)} resorts in index.html")
    ok_cnt = 0
    for r in resorts:
        out_file = OUT_DIR / f"{r['id']}.json"
        if out_file.exists() and out_file.stat().st_size > 200:
            ok_cnt += 1
            print(f"⏭️  {r['id']}: cached ({out_file.stat().st_size} bytes)")
            continue
        data = fetch_overpass(r["lat"], r["lon"])
        if data and data.get("elements"):
            bundle = build_bundle(data)
            out_file.write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            p_n = len(bundle["pistes"]["features"])
            l_n = len(bundle["lifts"]["features"])
            ok_cnt += 1
            print(f"✅ {r['id']}: {p_n} runs, {l_n} lifts ({out_file.stat().st_size:,} bytes)")
        else:
            print(f"⚠️ {r['id']}: fetch failed")
        time.sleep(1.2)
    print(f"Done: {ok_cnt}/{len(resorts)} static piste files ready.")


if __name__ == "__main__":
    main()
