import argparse, json, math, re, urllib.request
from pathlib import Path

OUT_DIR = Path("data/pistes")
OUT_DIR.mkdir(parents=True, exist_ok=True)
HEADERS = {"User-Agent": "SkiButlerStaticBuilder/5.0 (+https://kakafai.github.io/ski-butler/)"}

RESORT_RADIUS = {
    "rusutsu": (0.042, 0.052), "teine": (0.028, 0.036), "kokusai": (0.024, 0.030),
    "moiwa": (0.014, 0.012), "niseko": (0.034, 0.042), "furano": (0.035, 0.044),
    "tomamu": (0.028, 0.036), "kamui": (0.028, 0.036), "kiroro": (0.028, 0.036),
    "sahoro": (0.024, 0.030),
    "bankei": (0.016, 0.020), "tenguyama": (0.016, 0.022), "appi": (0.032, 0.040),
    "zao": (0.030, 0.038), "nekoma": (0.028, 0.018), "arai": (0.038, 0.045),
    "suginohara": (0.032, 0.030), "madarao": (0.024, 0.032), "mtt": (0.024, 0.030),
    "shiga": (0.042, 0.060), "yunding": (0.028, 0.036), "beidahu": (0.032, 0.040),
    "songhua": (0.030, 0.038), "yongpyong": (0.032, 0.040),
}
EXCLUDE_BY_RESORT = {
    "niseko": ["moiwa", "weiss", "asahigaoka", "chisenupuri", "旭ヶ丘", "モイワ"],
    "moiwa": ["annupuri", "hirafu", "hanazono", "niseko village", "アンヌプリ", "dream quad", "jumbo", "ドリーム", "ジャンボ"],
    "appi": ["セントラル第5", "central fifth", "ザイラー第2", "sailer second"],
    "kiroro": ["asari #1", "朝里第１", "朝里第1"],
    "sahoro": ["#4 lift", "第4リフト"],
    "zao": ["katta", "刈田", "liza", "ライザ"], 
    "nekoma": ["第1ペア", "第2ペア", "第3ペア", "第1ロマンス", "第2ロマンス", "第3ロマンス", "磐梯山", "bandai ropeway", "inawashiro", "urabandai", "hoshino resorts nekoma mountain", "星野リゾート 猫魔スキー場"],
    "suginohara": ["akakura", "ikenotaira", "赤倉", "池の平", "hotel a course", "kaname", "カナメ"],
    "madarao": ["1st pair", "2nd pair", "第1ペア", "第2ペア", "tangram", "タングラム", "momo downhill", "anzu downhill", "budosawa", "budodani"],
    "bankei": ["moiwayama", "藻岩山"],
    "tenguyama": ["asarigawa", "朝里川", "onze"],
    "teine": ["白樺第1リフトb線", "b line"],
    "mtt": ["white valley", "okutone", "minakami", "ホワイトバレー", "奥利根"],
    "shiga": ["竜王", "ryūō", "ryuoo", "dragon king", "喜太郎", "講習バーン", "v1リフト", "v2リフト", "v3リフト", "v4リフト", "v9リフト", "v10リフト", "s1リフト", "s3リフト", "木落し", "kiotoshi", "第1ペアリフト", "第2ペアリフト", "第3リフト", "第3ゲレンデ", "第一ゲレンデ", "第二ゲレンデ", "blueゲレンデ", "redゲレンデ", "greenゲレンデ", "midゲレンデ", "baseゲレンデ", "drag_lift", "一の瀬ダイヤモンドペア"],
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
    s = re.sub(r"\bNo[.,]?\s*(\d+)\b", r"#\1", s, flags=re.I)
    s = re.sub(r"([A-Za-z])#(\d+)", r"\1 #\2", s)
    s = re.sub(r"\s*-\s*\d+\s*Person\b", "", s, flags=re.I)
    if s == s.upper(): s = s.title()
    s = s.replace("Escalater", "Escalator").replace("gondola", "Gondola").replace("Panaramo", "Panorama").replace("LIft", "Lift").replace("Life 22", "Lift 22").replace("뉴레드", "뉴레드, New Red").replace("Chou #1", "Chuo #1").replace("山麓線, 1 Zao Ropeway Sanchosen", "山麓線, 1 Zao Ropeway Sanrokusen")
    return re.sub(r"\s+", " ", s).strip()

SHARED_PISTE_IDS = {"yokoteyama", "hakuba47", "norikura"}

def load_resorts():
    data_js = Path("js/data.js").read_text(encoding="utf-8")
    resorts = []
    for m in re.finditer(r"\{\s*id:\s*'([^']+)'[^}]*?country:\s*'([^']+)'[^}]*?lat:\s*([0-9.\-]+),\s*lon:\s*([0-9.\-]+)", data_js):
        rid, lat, lon = m.group(1), float(m.group(3)), float(m.group(4))
        if rid in SHARED_PISTE_IDS:
            continue
        dlat, dlon = RESORT_RADIUS.get(rid, (0.048, 0.062))
        resorts.append({"id": rid, "min_lat": lat - dlat, "max_lat": lat + dlat, "min_lon": lon - dlon, "max_lon": lon + dlon, "pistes": [], "lifts": [], "stations": []})
    return resorts

def download_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8", errors="ignore"))

def round_coords(coords):
    return [[round(pt[0], 5), round(pt[1], 5)] for pt in coords if len(pt) >= 2]

def _resample_path(pts, k):
    if len(pts) < 2:
        return [pts[0]] * k if pts else []
    dists = [0.0]
    for idx in range(1, len(pts)):
        dists.append(dists[-1] + math.hypot(pts[idx][0] - pts[idx - 1][0], pts[idx][1] - pts[idx - 1][1]))
    total = dists[-1]
    if total == 0:
        return [pts[0]] * k
    out, j = [], 0
    for s in range(k):
        target = total * s / (k - 1)
        while j < len(dists) - 2 and dists[j + 1] < target:
            j += 1
        seg_len = dists[j + 1] - dists[j]
        t = (target - dists[j]) / seg_len if seg_len > 0 else 0.0
        out.append([pts[j][0] + t * (pts[j + 1][0] - pts[j][0]), pts[j][1] + t * (pts[j + 1][1] - pts[j][1])])
    return out

def polygon_to_centerline(ring):
    pts = [[p[0], p[1]] for p in ring if len(p) >= 2]
    if len(pts) >= 2 and pts[0] == pts[-1]:
        pts.pop()
    n = len(pts)
    if n < 3:
        return []
    cos_lat = max(0.1, math.cos(math.radians(sum(p[1] for p in pts) / n)))
    step = max(1, n // 120)
    cand = list(range(0, n, step))
    best_d2, bi, bj = -1.0, 0, n // 2
    for a_idx in range(len(cand)):
        i = cand[a_idx]
        x1, y1 = pts[i][0] * cos_lat, pts[i][1]
        for b_idx in range(a_idx + 1, len(cand)):
            j = cand[b_idx]
            dx, dy = pts[j][0] * cos_lat - x1, pts[j][1] - y1
            d2 = dx * dx + dy * dy
            if d2 > best_d2:
                best_d2, bi, bj = d2, i, j
    if best_d2 <= 0:
        return []
    side_a, idx = [], bi
    while True:
        side_a.append(pts[idx])
        if idx == bj: break
        idx = (idx + 1) % n
    side_b, idx = [], bi
    while True:
        side_b.append(pts[idx])
        if idx == bj: break
        idx = (idx - 1) % n
    approx_m = math.sqrt(best_d2) * 111000.0
    k = max(5, min(18, int(approx_m / 80.0) + 2))
    ra, rb = _resample_path(side_a, k), _resample_path(side_b, k)
    return [[(ra[m][0] + rb[m][0]) / 2.0, (ra[m][1] + rb[m][1]) / 2.0] for m in range(k)]

def extract_lines(geom, allow_polygon=False):
    gtype = geom.get("type")
    c = geom.get("coordinates") or []
    if gtype == "LineString" and len(c) >= 2:
        return [c]
    if gtype == "MultiLineString":
        return [seg for seg in c if len(seg) >= 2]
    if allow_polygon and gtype == "Polygon" and c:
        cl = polygon_to_centerline(c[0])
        return [cl] if len(cl) >= 2 else []
    if allow_polygon and gtype == "MultiPolygon":
        out = []
        for poly in c:
            if poly:
                cl = polygon_to_centerline(poly[0])
                if len(cl) >= 2: out.append(cl)
        return out
    return []

def point_allowed(rid, pt):
    lon, lat = pt[0], pt[1]
    if rid == "zao" and ((lon > 140.422 and lat < 38.145) or (lon > 140.425 and lat > 38.165)):
        return False
    if rid == "nekoma" and lon > 140.054:
        return False
    if rid == "suginohara" and ((lat > 36.8690 and lon > 138.140) or lat > 36.8770 or lon > 138.162):
        return False
    if rid == "madarao" and lon < 138.270:
        return False
    if rid == "shiga" and (lat < 36.705 or lon < 138.4690 or (lat >= 36.760 and lon < 138.500)):
        return False
    return True

def any_point_in_box(lines, r):
    for seg in lines:
        for pt in seg:
            if len(pt) >= 2 and r["min_lon"] <= pt[0] <= r["max_lon"] and r["min_lat"] <= pt[1] <= r["max_lat"] and point_allowed(r["id"], pt):
                return True
    return False

def is_excluded(rid, props):
    ex = EXCLUDE_BY_RESORT.get(rid, [])
    if not ex: return False
    sa_txt = json.dumps(props.get("skiAreas") or [], ensure_ascii=False).lower() + " " + (props.get("name") or "").lower()
    return any(k in sa_txt for k in ex)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Overwrite existing piste files")
    args = parser.parse_args()

    all_resorts = load_resorts()
    resorts = [r for r in all_resorts if args.force or not (OUT_DIR / f"{r['id']}.json").exists()]
    if not resorts:
        print(f"SKIP all {len(all_resorts)} standalone resorts ({len(SHARED_PISTE_IDS)} shared; pass --force to rebuild)")
        return

    for feat in download_json("https://tiles.openskimap.org/geojson/runs.geojson").get("features", []):
        lines = extract_lines(feat.get("geometry") or {}, allow_polygon=True)
        if not lines: continue
        props = feat.get("properties") or {}
        if (props.get("status") or "operating").lower() != "operating": continue
        uses = set(props.get("uses") or [])
        if uses and not (uses & {"downhill", "backcountry"}): continue
        raw_diff = (props.get("difficulty") or ("freeride" if "backcountry" in uses else "easy")).lower()
        level = "red" if raw_diff == "intermediate" else "double_black" if raw_diff in {"expert", "extreme"} else "black" if raw_diff == "advanced" else "orange" if raw_diff == "freeride" else "green"
        rc_list = None
        for r in resorts:
            if any_point_in_box(lines, r) and not is_excluded(r["id"], props):
                if r["id"] == "suginohara" and not (props.get("name") or "").strip(): continue
                if rc_list is None:
                    rc_list = [round_coords(seg) for seg in lines]
                for rc in rc_list:
                    if len(rc) >= 2:
                        r["pistes"].append({"type": "Feature", "geometry": {"type": "LineString", "coordinates": rc}, "properties": {"name": props.get("name") or "", "level": level, "rawDiff": raw_diff}})

    for feat in download_json("https://tiles.openskimap.org/geojson/lifts.geojson").get("features", []):
        lines = extract_lines(feat.get("geometry") or {}, allow_polygon=False)
        if not lines: continue
        props = feat.get("properties") or {}
        if (props.get("status") or "operating").lower() != "operating": continue
        ltype = (props.get("liftType") or "chair_lift").lower()
        if ltype in {"magic_carpet", "rope_tow"}: continue
        rc_list = None
        for r in resorts:
            if any_point_in_box(lines, r) and not is_excluded(r["id"], props):
                if rc_list is None:
                    rc_list = [round_coords(seg) for seg in lines]
                if r["id"] in {"teine", "tomamu", "furano", "appi", "kokusai", "bankei"} and not (props.get("name") or "").strip(): continue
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


if __name__ == "__main__":
    main()
