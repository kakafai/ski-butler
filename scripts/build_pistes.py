import json, re, urllib.request
from pathlib import Path

OUT_DIR = Path("data/pistes")
OUT_DIR.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "SkiButlerStaticBuilder/2.0 (+https://kakafai.github.io/ski-butler/)"}

def load_resorts():
    html = Path("index.html").read_text(encoding="utf-8")
    resorts = []
    for m in re.finditer(r"\{\s*id:\s*'([^']+)'[^}]*?country:\s*'([^']+)'[^}]*?lat:\s*([0-9.\-]+),\s*lon:\s*([0-9.\-]+)", html):
        lat, lon = float(m.group(3)), float(m.group(4))
        resorts.append({"id": m.group(1), "min_lat": lat - 0.030, "max_lat": lat + 0.030, "min_lon": lon - 0.038, "max_lon": lon + 0.038, "pistes": [], "lifts": [], "stations": []})
    return resorts

def download_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8", errors="ignore"))

def round_coords(coords):
    return [[round(pt[0], 5), round(pt[1], 5)] for pt in coords if len(pt) >= 2]

EXCLUDE_BY_RESORT = {"niseko": ["moiwa", "weiss", "asahigaoka", "chisenupuri", "旭ヶ丘", "モイワ"]}
resorts = load_resorts()
for feat in download_json("https://tiles.openskimap.org/geojson/runs.geojson").get("features", []):
    geom = feat.get("geometry") or {}
    if geom.get("type") != "LineString": continue
    props = feat.get("properties") or {}
    uses = props.get("uses") or []
    if uses and "downhill" not in uses: continue
    c = geom.get("coordinates") or []
    if len(c) < 2: continue
    lon, lat = c[0][0], c[0][1]
    for r in resorts:
        ex = EXCLUDE_BY_RESORT.get(r["id"], [])
        sa_txt = json.dumps(props.get("skiAreas") or [], ensure_ascii=False).lower() + " " + (props.get("name") or "").lower()
        if ex and any(k in sa_txt for k in ex): continue
        if r["min_lat"] <= lat <= r["max_lat"] and r["min_lon"] <= lon <= r["max_lon"]:
            raw_diff = (props.get("difficulty") or "easy").lower()
            level = "red" if raw_diff == "intermediate" else "black" if raw_diff in {"advanced", "expert"} else "orange" if raw_diff == "freeride" else "green"
            r["pistes"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": round_coords(c)}, "properties": {"name": props.get("name") or "", "level": level, "rawDiff": raw_diff}})
            break

for feat in download_json("https://tiles.openskimap.org/geojson/lifts.geojson").get("features", []):
    geom = feat.get("geometry") or {}
    if geom.get("type") != "LineString": continue
    props = feat.get("properties") or {}
    ltype = (props.get("liftType") or "chair_lift").lower()
    if ltype in {"magic_carpet", "rope_tow"}: continue
    c = geom.get("coordinates") or []
    if len(c) < 2: continue
    lon, lat = c[0][0], c[0][1]
    for r in resorts:
        ex = EXCLUDE_BY_RESORT.get(r["id"], [])
        sa_txt = json.dumps(props.get("skiAreas") or [], ensure_ascii=False).lower() + " " + (props.get("name") or "").lower()
        if ex and any(k in sa_txt for k in ex): continue
        if r["min_lat"] <= lat <= r["max_lat"] and r["min_lon"] <= lon <= r["max_lon"]:
            coords = round_coords(c)
            name = props.get("name") or ltype
            kind = "gondola" if ltype in {"gondola", "cable_car", "mixed_lift", "funicular", "funitel"} else "chair"
            r["lifts"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": coords}, "properties": {"name": name, "kind": kind, "aerialway": ltype, "liveStatus": "unknown"}})
            r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": coords[0]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
            r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": coords[-1]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
            break

for r in resorts:
    if not r["pistes"] and not r["lifts"]: continue
    bundle = {"pistes": {"type": "FeatureCollection", "features": r["pistes"]}, "lifts": {"type": "FeatureCollection", "features": r["lifts"]}, "stations": {"type": "FeatureCollection", "features": r["stations"]}}
    (OUT_DIR / f"{r['id']}.json").write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"✅ {r['id']}: {len(r['pistes'])} runs, {len(r['lifts'])} lifts")
