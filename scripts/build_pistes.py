import json, re, urllib.request
from pathlib import Path

OUT_DIR = Path("data/pistes")
OUT_DIR.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "SkiButlerStaticBuilder/4.0 (+https://kakafai.github.io/ski-butler/)"}

RESORT_RADIUS = {
    "rusutsu": (0.036, 0.046), "teine": (0.028, 0.036), "kokusai": (0.024, 0.030),
    "moiwa": (0.016, 0.020), "niseko": (0.034, 0.042), "furano": (0.030, 0.038),
    "tomamu": (0.028, 0.036), "kamui": (0.024, 0.030), "kiroro": (0.028, 0.036),
    "sahoro": (0.024, 0.030), "asahidake": (0.028, 0.036), "kurodake": (0.026, 0.032),
    "bankei": (0.018, 0.024), "tenguyama": (0.016, 0.022), "appi": (0.032, 0.040),
    "zao": (0.038, 0.046), "nekoma": (0.036, 0.044), "arai": (0.030, 0.038),
    "suginohara": (0.024, 0.030), "madarao": (0.024, 0.032), "mtt": (0.024, 0.030),
    "shiga": (0.052, 0.060), "yunding": (0.028, 0.036), "beidahu": (0.032, 0.040),
    "songhua": (0.030, 0.038), "yongpyong": (0.032, 0.040),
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
        dlat, dlon = RESORT_RADIUS.get(rid, (0.048, 0.062))
        resorts.append({"id": rid, "min_lat": lat - dlat, "max_lat": lat + dlat, "min_lon": lon - dlon, "max_lon": lon + dlon, "pistes": [], "lifts": [], "stations": []})
    return resorts

def download_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8", errors="ignore"))

def round_coords(coords):
    return [[round(pt[0], 5), round(pt[1], 5)] for pt in coords if len(pt) >= 2]

def extract_lines(geom):
    gtype = geom.get("type")
    c = geom.get("coordinates") or []
    if gtype == "LineString" and len(c) >= 2:
        return [c]
    if gtype == "MultiLineString":
        return [seg for seg in c if len(seg) >= 2]
    return []

def any_point_in_box(lines, r):
    for seg in lines:
        for pt in seg:
            if len(pt) >= 2 and r["min_lon"] <= pt[0] <= r["max_lon"] and r["min_lat"] <= pt[1] <= r["max_lat"]:
                return True
    return False

def is_excluded(rid, props):
    ex = EXCLUDE_BY_RESORT.get(rid, [])
    if not ex: return False
    sa_txt = json.dumps(props.get("skiAreas") or [], ensure_ascii=False).lower() + " " + (props.get("name") or "").lower()
    return any(k in sa_txt for k in ex)

resorts = load_resorts()
for feat in download_json("https://tiles.openskimap.org/geojson/runs.geojson").get("features", []):
    lines = extract_lines(feat.get("geometry") or {})
    if not lines: continue
    props = feat.get("properties") or {}
    uses = set(props.get("uses") or [])
    if uses and not (uses & {"downhill", "backcountry"}): continue
    raw_diff = (props.get("difficulty") or ("freeride" if "backcountry" in uses else "easy")).lower()
    level = "red" if raw_diff == "intermediate" else "black" if raw_diff in {"advanced", "expert"} else "orange" if raw_diff in {"freeride", "extreme"} else "green"
    rc_list = None
    for r in resorts:
        if any_point_in_box(lines, r) and not is_excluded(r["id"], props):
            if rc_list is None:
                rc_list = [round_coords(seg) for seg in lines]
            for rc in rc_list:
                if len(rc) >= 2:
                    r["pistes"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": rc}, "properties": {"name": props.get("name") or "", "level": level, "rawDiff": raw_diff}})

for feat in download_json("https://tiles.openskimap.org/geojson/lifts.geojson").get("features", []):
    lines = extract_lines(feat.get("geometry") or {})
    if not lines: continue
    props = feat.get("properties") or {}
    ltype = (props.get("liftType") or "chair_lift").lower()
    if ltype in {"magic_carpet", "rope_tow"}: continue
    rc_list = None
    for r in resorts:
        if any_point_in_box(lines, r) and not is_excluded(r["id"], props):
            if rc_list is None:
                rc_list = [round_coords(seg) for seg in lines]
            name = normalize_lift_name(props.get("name") or ltype)
            kind = "gondola" if ltype in {"gondola", "cable_car", "mixed_lift", "funicular", "funitel"} else "chair"
            for rc in rc_list:
                if len(rc) >= 2:
                    r["lifts"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": rc}, "properties": {"name": name, "kind": kind, "aerialway": ltype, "liveStatus": "unknown"}})
                    r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": rc[0]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})
                    r["stations"].append({"type": "Feature", "geometry": {"type": "Point", "coordinates": rc[-1]}, "properties": {"name": name, "kind": kind, "liveStatus": "unknown"}})

for r in resorts:
    if not r["pistes"] and not r["lifts"]:
        print(f"⚠️ {r['id']}: 0 runs, 0 lifts")
        continue
    bundle = {"pistes": {"type": "FeatureCollection", "features": r["pistes"]}, "lifts": {"type": "FeatureCollection", "features": r["lifts"]}, "stations": {"type": "FeatureCollection", "features": r["stations"]}}
    (OUT_DIR / f"{r['id']}.json").write_text(json.dumps(bundle, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"✅ {r['id']}: {len(r['pistes'])} runs, {len(r['lifts'])} lifts")
