import json, re, urllib.request
from pathlib import Path

OUT_DIR = Path("data/pistes")
OUT_DIR.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "SkiButlerStaticBuilder/3.0 (+https://kakafai.github.io/ski-butler/)"}

RESORT_RADIUS = {
    "rusutsu": (0.032, 0.042), "teine": (0.025, 0.032), "kokusai": (0.018, 0.024),
    "moiwa": (0.014, 0.018), "niseko": (0.030, 0.038), "furano": (0.026, 0.034),
    "tomamu": (0.024, 0.032), "kamui": (0.020, 0.026), "kiroro": (0.025, 0.032),
    "sahoro": (0.020, 0.026), "asahidake": (0.020, 0.026), "kurodake": (0.022, 0.028),
    "bankei": (0.015, 0.020), "tenguyama": (0.014, 0.018), "appi": (0.028, 0.036),
    "zao": (0.034, 0.042), "nekoma": (0.034, 0.042), "arai": (0.022, 0.028),
    "suginohara": (0.020, 0.026), "madarao": (0.022, 0.028), "mtt": (0.016, 0.022),
    "shiga": (0.048, 0.056), "yunding": (0.024, 0.032), "beidahu": (0.028, 0.036),
    "songhua": (0.026, 0.034), "yongpyong": (0.028, 0.036),
}
EXCLUDE_BY_RESORT = {
    "niseko": ["moiwa", "weiss", "asahigaoka", "chisenupuri", "旭ヶ丘", "モイワ"],
    "moiwa": ["annupuri", "hirafu", "hanazono", "niseko village", "アンヌプリ"],
    "suginohara": ["akakura", "ikenotaira", "赤倉", "池の平"],
    "bankei": ["moiwayama", "藻岩山"],
    "tenguyama": ["asarigawa", "朝里川", "onze"],
    "mtt": ["white valley", "okutone", "minakami", "ホワイトバレー", "奥利根"],
    "yunding": ["wanlong", "taiwu", "万龙", "太舞"],
}

def normalize_lift_name(name):
    if not name: return name
    s = name.strip()
    if not re.search(r"[A-Za-z]", s): return s
    exact_map = {
        "Ace Gondola - 10 Person": "Ace Gondola", "King Gondola - 8 Person": "King Gondola",
        "Hanazono Lift#1": "Hanazono Lift #1", "Hanazono 2": "Hanazono Lift #2", "Hanazono 3": "Hanazono Lift #3",
        "SkyCabin8": "Sky Cabin 8 Gondola", "EIGHT gondola": "Eight Gondola",
        "Snow Escalater": "Snow Escalator", "Sahoro gondola": "Sahoro Gondola",
        "Yakebitaiyama No.1 Gondola": "Yakebitaiyama Gondola #1", "Yakebitaiyama No.2 Gondola": "Yakebitaiyama Gondola #2",
    }
    if s in exact_map: return exact_map[s]
    s = re.sub(r"\b(\w+)\s+\1\b", r"\1", s, flags=re.I)
    s = re.sub(r"\bNo\.?\s*(\d+)\b", r"#\1", s, flags=re.I)
    s = re.sub(r"([A-Za-z])#(\d+)", r"\1 #\2", s)
    s = re.sub(r"\s*-\s*\d+\s*Person\b", "", s, flags=re.I)
    if s == s.upper(): s = s.title()
    s = s.replace("Escalater", "Escalator").replace("gondola", "Gondola")
    return re.sub(r"\s+", " ", s).strip()

def load_resorts():
    html = Path("index.html").read_text(encoding="utf-8")
    resorts = []
    for m in re.finditer(r"\{\s*id:\s*'([^']+)'[^}]*?country:\s*'([^']+)'[^}]*?lat:\s*([0-9.\-]+),\s*lon:\s*([0-9.\-]+)", html):
        rid, lat, lon = m.group(1), float(m.group(3)), float(m.group(4))
        dlat, dlon = RESORT_RADIUS.get(rid, (0.045, 0.058))
        resorts.append({"id": rid, "min_lat": lat - dlat, "max_lat": lat + dlat, "min_lon": lon - dlon, "max_lon": lon + dlon, "pistes": [], "lifts": [], "stations": []})
    return resorts

def download_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8", errors="ignore"))

def round_coords(coords):
    return [[round(pt[0], 5), round(pt[1], 5)] for pt in coords if len(pt) >= 2]

def is_excluded(rid, props):
    ex = EXCLUDE_BY_RESORT.get(rid, [])
    if not ex: return False
    sa_txt = json.dumps(props.get("skiAreas") or [], ensure_ascii=False).lower() + " " + (props.get("name") or "").lower()
    return any(k in sa_txt for k in ex)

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
    raw_diff = (props.get("difficulty") or "easy").lower()
    level = "red" if raw_diff == "intermediate" else "black" if raw_diff in {"advanced", "expert"} else "orange" if raw_diff == "freeride" else "green"
    rc = None
    for r in resorts:
        if r["min_lat"] <= lat <= r["max_lat"] and r["min_lon"] <= lon <= r["max_lon"] and not is_excluded(r["id"], props):
            if rc is None: rc = round_coords(c)
            r["pistes"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": rc}, "properties": {"name": props.get("name") or "", "level": level, "rawDiff": raw_diff}})

for feat in download_json("https://tiles.openskimap.org/geojson/lifts.geojson").get("features", []):
    geom = feat.get("geometry") or {}
    if geom.get("type") != "LineString": continue
    props = feat.get("properties") or {}
    ltype = (props.get("liftType") or "chair_lift").lower()
    if ltype in {"magic_carpet", "rope_tow"}: continue
    c = geom.get("coordinates") or []
    if len(c) < 2: continue
    lon, lat = c[0][0], c[0][1]
    rc = None
    for r in resorts:
        if r["min_lat"] <= lat <= r["max_lat"] and r["min_lon"] <= lon <= r["max_lon"] and not is_excluded(r["id"], props):
            if rc is None: rc = round_coords(c)
            name = normalize_lift_name(props.get("name") or ltype)
            kind = "gondola" if ltype in {"gondola", "cable_car", "mixed_lift", "funicular", "funitel"} else "chair"
            r["lifts"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": rc}, "properties": {"name": name, "kind": kind, "aerialway": ltype, "liveStatus": "unknown"}})
            r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": rc[0]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
            r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": rc[-1]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})

for r in resorts:
    if not r["pistes"] and not r["lifts"]: continue
    bundle = {"pistes": {"type": "FeatureCollection", "features": r["pistes"]}, "lifts": {"type": "FeatureCollection", "features": r["lifts"]}, "stations": {"type": "FeatureCollection", "features": r["stations"]}}
    (OUT_DIR / f"{r['id']}.json").write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"✅ {r['id']}: {len(r['pistes'])} runs, {len(r['lifts'])} lifts")
