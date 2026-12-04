import gzip
import html
import json
import re
import ssl
import subprocess
import urllib.request
from datetime import datetime, timezone, timedelta

JST = timezone(timedelta(hours=9))
UNVERIFIED_SSL = ssl._create_unverified_context()
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,ja;q=0.8",
}

JP_SOURCES = {
    "niseko": "https://www.niseko.ne.jp/en/niseko-lift-status/",
    "furano": "https://www.princehotels.co.jp/ski/furano/informations/snowreport",
    "rusutsu": "https://rusutsu.com/en/lift-and-trail-status/",
    "kiroro": "https://www.kiroro.co.jp/dashboard/",
    "tomamu": "https://www.snowtomamu.jp/winter/en/ski/ski-slope/condition/",
    "sahoro": "https://sahoro-resort.com/winter/ski/course-info?lang=en",
    "kamui": "https://www.kamui-skilinks.com/en/today/",
    "teine": "https://sapporo-teine.com/snow/lang/en/trailstatus/",
    "kokusai": "https://www.sapporo-kokusai.jp/en/slopes/",
    "bankei": "https://www.bankei.co.jp/home-english/ski-en/",
    "moiwa": "https://niseko-moiwa.jp/",
    "tenguyama": "https://tenguyama.ckk.chuo-bus.co.jp/en/",
    "shiga": "https://www.shigakogen.gr.jp/english/lift_information/",
    "arai": "https://www.lottehotel.com/arai-resort/en/snow/slopes-guide",
    "suginohara": "https://www.princehotels.co.jp/ski/myoko/winter/coursemap/",
    "madarao": "https://www.madarao.jp/ski",
    "nekoma": "https://en.nekoma.co.jp/liftguide/",
    "mtt": "https://tanigawadake-joch.com/en/mt-t/conditions/",
    "zao": "https://zaomountainresort.com/ropeway-lift-information/",
    "appi": "https://www.appi.co.jp/snow-mountain-resort/info/",
}


def fetch_bytes(url):
    req = urllib.request.Request(url, headers=HEADERS)
    raw = None
    for ctx in (None, UNVERIFIED_SSL):
        try:
            raw = urllib.request.urlopen(req, context=ctx, timeout=25).read()
            break
        except Exception:
            continue
    if raw is None:
        raw = subprocess.check_output([
            "curl", "-fkSSL", "--max-time", "25",
            "-A", HEADERS["User-Agent"],
            "-H", f"Accept: {HEADERS['Accept']}",
            "-H", f"Accept-Language: {HEADERS['Accept-Language']}",
            url,
        ])
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    return raw


def fetch_json(url):
    return json.loads(fetch_bytes(url).decode("utf-8", errors="ignore"))


def fetch_html(url):
    return fetch_bytes(url).decode("utf-8", errors="ignore")


def strip_tags(s):
    s = re.sub(r'<img[^>]*alt=["\']([^"\']+)["\'][^>]*>', r' \1 ', s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def html_to_lines(raw):
    s = re.sub(r'<img[^>]*alt=["\']([^"\']+)["\'][^>]*>', r' \1 ', raw, flags=re.I)
    s = re.sub(r"<(script|style|noscript)[\s\S]*?</\1>", "\n", s, flags=re.I)
    s = re.sub(r"</?(tr|div|p|li|dt|dd|h[1-6]|br|section|article|table|thead|tbody|td|th)[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return [re.sub(r"\s+", " ", ln).strip() for ln in s.splitlines() if ln.strip()]


def infer_status(text):
    low = (text or "").lower()
    if any(k in low for k in [
        "not operating", "suspension of operations", "temporarily suspended",
        "suspended", "suspend", "closed", "close", "coming soon",
        "opening soon", "open soon", "scheduled maintenance",
        "運休", "営業終了", "休止", "閉鎖", "見合わせ"
    ]):
        return "closed"
    if any(k in low for k in [
        "stand-by", "standby", "slow", "delay", "hold", "prep", "investigation",
        "減速", "見合", "準備", "待機", "調査"
    ]):
        return "standby"
    if any(k in low for k in [
        "operating", "in operation", "open", "running", "平常運転", "運行中", "営業中", "運転中"
    ]):
        return "open"
    return "closed"


def normalize_lift_name(name):
    if not name:
        return name
    s = re.sub(r"^(?:opening\s+soon|open\s+soon|coming\s+soon|ing\s+soon)\s+", "", name.strip(), flags=re.I)
    if not re.search(r"[A-Za-z]", s):
        return s
    exact_map = {
        "Ace Gondola - 10 Person": "Ace Gondola",
        "King Gondola - 8 Person": "King Gondola",
        "Hanazono Lift#1": "Hanazono Lift #1",
        "Hanazono 2": "Hanazono Lift #2",
        "Hanazono 3": "Hanazono Lift #3",
        "SkyCabin8": "Sky Cabin 8 Gondola",
        "EIGHT gondola": "Eight Gondola",
        "Snow Escalater": "Snow Escalator",
        "Sahoro gondola": "Sahoro Gondola",
        "The first high-speed lift": "High-Speed Lift #1",
        "The second high-speed lift": "High-Speed Lift #2",
        "Sixth lift": "Lift #6",
        "Sixth Pearifuto": "Pair Lift #6",
        "6th Pair Lift": "Pair Lift #6",
        "Seventh lift": "Lift #7",
        "Eighth lift": "Lift #8",
        "Ropeway": "Tanigawadake Ropeway",
        "Sibutoge 1st Romance Lift": "Shibutoge #1 Romance Lift",
        "Shibutoge 1st Romance Lift": "Shibutoge #1 Romance Lift",
        "Yakebitaiyama No.1 Gondola": "Yakebitaiyama Gondola #1",
        "Yakebitaiyama No.2 Gondola": "Yakebitaiyama Gondola #2",
    }
    if s in exact_map:
        return exact_map[s]
    s = re.sub(r"\b(\w+)\s+\1\b", r"\1", s, flags=re.I)
    s = re.sub(r"\bNo\.?\s*(\d+)\b", r"#\1", s, flags=re.I)
    s = re.sub(r"\bLift\s+(\d+)\b", r"Lift #\1", s, flags=re.I)
    s = re.sub(r"\b(?:1st|First)\b", "#1", s, flags=re.I)
    s = re.sub(r"\b(?:2nd|Second)\b", "#2", s, flags=re.I)
    s = re.sub(r"\b(?:3rd|Third)\b", "#3", s, flags=re.I)
    s = re.sub(r"\b([4-9])th\b", r"#\1", s, flags=re.I)
    s = re.sub(r"([A-Za-z])#(\d+)", r"\1 #\2", s)
    s = re.sub(r"\s*-\s*\d+\s*Person\b", "", s, flags=re.I)
    if s == s.upper():
        s = s.title()
    else:
        s = re.sub(r"\b(PANORAMA|PARADISE|SHIRAKABA|SEIKADAI|EIGHT|QUAD|PAIR|LIFT)\b", lambda m: m.group(1).title(), s)
    s = s.replace("Escalater", "Escalator").replace("gondola", "Gondola")
    return re.sub(r"\s+", " ", s).strip()


def extract_hours(text):
    if not text:
        return "--:--"
    t = text.translate(str.maketrans("０１２３４５６７８９：～〜—", "0123456789:---"))
    m = re.search(r"\d{1,2}:\d{2}\s*(?:a\.m\.|p\.m\.|am|pm)?\s*[–\-~]\s*\d{1,2}:\d{2}\s*(?:a\.m\.|p\.m\.|am|pm)?", t, flags=re.I)
    if not m:
        return "--:--"
    res = re.sub(r"\s*[–\-~]\s*", "–", m.group(0).strip())
    return re.sub(r"\s+", " ", res)


def parse_by_known_names(url, area_title, known_lifts, window_size=2):
    raw = fetch_html(url)
    # Prefer row-scoped (<tr> or <li>) matching to avoid bleeding status from adjacent lifts
    blocks = re.findall(r"<(?:tr|li)\b[^>]*>[\s\S]*?</(?:tr|li)>", raw, flags=re.I)
    block_texts = [strip_tags(b) for b in blocks]
    lines = html_to_lines(raw)
    lifts = []
    for target in known_lifts:
        tlow = target.lower()
        matched = None
        for bt in block_texts:
            if tlow in bt.lower() and len(bt) < 280:
                matched = {
                    "name": target,
                    "status": infer_status(bt),
                    "hours": extract_hours(bt),
                }
                break
        if not matched:
            for i, ln in enumerate(lines):
                if tlow in ln.lower():
                    window = ln + " " + " ".join(lines[i + 1 : min(i + window_size, len(lines))])
                    matched = {
                        "name": target,
                        "status": infer_status(window),
                        "hours": extract_hours(window),
                    }
                    break
        if matched:
            lifts.append(matched)
    areas = [{"area": area_title, "lifts": lifts}] if lifts else []
    return {"source": url, "areas": areas}


def parse_niseko():
    url = JP_SOURCES["niseko"]
    areas = []
    for area_name, sid in [("Annupuri", 393), ("Niseko Village", 394), ("Grand Hirafu", 390), ("Hanazono", 379)]:
        api_url = f"https://web-api.yukiyama.biz/web-api/latest-facility/backward?facilityType=lift&lang=en&skiareaId={sid}"
        data = fetch_json(api_url)
        lifts = []
        for item in data.get("results", []):
            name = (item.get("name") or "").strip()
            if not name:
                continue
            st_raw = (item.get("status") or "").upper()
            if st_raw in {"OPEN", "OPERATING", "RUNNING"}:
                st = "open"
            elif any(k in st_raw for k in ["SLOW", "STANDBY", "DELAY", "HOLD", "PREP", "PARTIAL"]):
                st = "standby"
            else:
                st = "closed"
            s_t = (item.get("start_time") or "").strip()
            e_t = (item.get("end_time") or "").strip()
            hours = f"{s_t}–{e_t}" if s_t and e_t else "--:--"
            lifts.append({"name": name, "status": st, "hours": hours})
        if lifts:
            areas.append({"area": area_name, "lifts": lifts})
    return {"source": url, "areas": areas}


def parse_rusutsu():
    url = JP_SOURCES["rusutsu"]
    data = fetch_json("https://rusutsu.com/assets/partial/ajax/trail-and-lift/get-front.php")
    en_map = {
        "羊蹄ゴンドラ": "West Gondola",
        "ウエスト第1クワッド": "West #1 Quad",
        "ウエスト第2クワッド": "West #2 Quad",
        "ウエストタイガーペアリフト": "West Tiger Pair Lift",
        "イーストゴンドラ1号線": "East Gondola #1",
        "イーストゴンドラ2号線": "East Gondola #2",
        "イーストクワッド": "East Quad",
        "イースト第1ペアリフト": "East #1 Pair Lift",
        "イースト第2ペアリフト": "East #2 Pair Lift",
        "タワーペアリフト": "Tower Pair Lift",
        "イゾラゴンドラ": "Isola Gondola",
        "アクロス第1ペアリフト": "Across #1 Pair Lift",
        "アクロス第2ペアリフト": "Across #2 Pair Lift",
        "イゾラ第1クワッド": "Isola #1 Quad",
        "イゾラ第2クワッド": "Isola #2 Quad",
        "イゾラ第3クワッド": "Isola #3 Quad",
        "イゾラ第4超高速クワッド": "Isola #4 Quad",
        "イゾラ第5ペアリフト": "Isola #5 Pair Lift",
    }
    west, east, isola = [], [], []
    for item in data.get("lift", []):
        raw_name = (item.get("nm") or "").strip()
        name = en_map.get(raw_name, raw_name)
        key = (item.get("k") or "").lower()
        stat = (item.get("stat") or "").strip()
        if not name:
            continue
        low = stat.lower()
        if any(k in low for k in ["運転中", "運行中", "営業中", "open", "operating"]) and "終了" not in low and "運休" not in low:
            st = "open"
        elif any(k in low for k in ["減速", "見合", "準備", "待機", "standby", "slow", "delay"]):
            st = "standby"
        else:
            st = "closed"
        sh, sm, eh, em = str(item.get("sh", "0")), str(item.get("sm", "0")), str(item.get("eh", "0")), str(item.get("em", "0"))
        hours = f"{int(sh):02d}:{int(sm):02d}–{int(eh):02d}:{int(em):02d}" if (sh != "0" or eh != "0") else "--:--"
        entry = {"name": name, "status": st, "hours": hours}
        if key.startswith("w"):
            west.append(entry)
        elif key.startswith("i") or key.startswith("a"):
            isola.append(entry)
        else:
            east.append(entry)
    areas = []
    if west:
        areas.append({"area": "West Mt.", "lifts": west})
    if east:
        areas.append({"area": "East Mt.", "lifts": east})
    if isola:
        areas.append({"area": "Mt. Isola", "lifts": isola})
    return {"source": url, "areas": areas}


def parse_snowjapan_now(slug, known_lifts):
    url = f"https://www.snowjapan.com/daily-snow-and-weather-reports/{slug}"
    lines = html_to_lines(fetch_html(url))
    joined = "\n".join(lines)
    m = re.search(r"Operating lifts?:?\s*([^\n]+(?:\n(?![A-Z][a-z]+:)[^\n]+)*)", joined, flags=re.I)
    if not m:
        return []
    op_block = m.group(1).lower()
    out = []
    for nm, aliases in known_lifts:
        is_open = any(al.lower() in op_block for al in aliases)
        out.append({"name": nm, "status": "open" if is_open else "closed", "hours": "--:--"})
    return out


def parse_furano():
    known = [
        ("Furano Ropeway", ["furano ropeway", "富良野ロープウェー"]),
        ("Furano Downhill Swift #1", ["furano downhill romance no.1", "downhill swift", "富良野ダウンヒル第1"]),
        ("Downhill Romance #2", ["furano downhill romance no.2", "downhill romance 2", "富良野ダウンヒル第2"]),
        ("Downhill Romance #3", ["furano downhill romance no.3", "downhill romance 3", "富良野ダウンヒル第3"]),
        ("Prince Romance", ["prince romance", "プリンスロマンス"]),
        ("Kitanomine Gondola", ["kitanomine gondola", "北の峰ゴンドラ"]),
        ("Kitanomine Swift #1", ["kitanomine swift", "北の峰第1"]),
        ("Kitanomine Romance #2", ["kitanomine romance", "北の峰第2"]),
        ("Link Lift", ["link lift", "連絡リフト"]),
    ]
    # Primary: furapuri.com/ski/data.json (real-time JSON backing furapuri.com/ski/)
    try:
        data = fetch_json("https://furapuri.com/ski/data.json")
        records = []
        def walk(node, key_hint=""):
            if isinstance(node, dict):
                flat = key_hint + " " + " ".join(f"{k}:{v}" for k, v in node.items() if isinstance(v, (str, int, float, bool)))
                records.append((flat, node))
                for k, v in node.items():
                    if isinstance(v, (dict, list)):
                        walk(v, str(k))
            elif isinstance(node, list):
                for item in node:
                    walk(item, key_hint)
        walk(data)
        lifts = []
        for nm, aliases in known:
            matched = None
            for flat, obj in records:
                flow = flat.lower()
                if any(al.lower() in flow for al in aliases):
                    val_txt = " ".join(str(v) for v in obj.values() if isinstance(v, (str, int, float)) and not isinstance(v, bool))
                    st_vals = [str(obj[k]).strip() for k in obj if any(sk in k.lower() for sk in ("status", "state", "ope", "run", "open", "cond")) and obj[k] is not None]
                    st_joined = " ".join(st_vals)
                    if any(v is False or str(v).strip().lower() in {"0", "false", "close", "closed", "運休", "休止", "停止", "営業時間外", "quiet hours", "-"} for v in st_vals):
                        st = "closed"
                    elif any(str(v).strip() in {"運行", "運行中", "運転中", "○", "〇"} for v in st_vals) or any(str(v).strip().lower() in {"open", "operating", "running", "true"} for v in st_vals):
                        st = "open"
                    else:
                        st = infer_status(st_joined or val_txt)
                    matched = {"name": nm, "status": st, "hours": extract_hours(val_txt)}
                    break
            lifts.append(matched or {"name": nm, "status": "closed", "hours": "--:--"})
        if lifts:
            return {"source": "https://furapuri.com/ski/", "areas": [{"area": "Furano Ski Resort", "lifts": lifts}]}
    except Exception:
        pass
    try:
        sj_lifts = parse_snowjapan_now("furano-now", known)
        if sj_lifts:
            return {"source": JP_SOURCES["furano"], "areas": [{"area": "Furano Ski Resort", "lifts": sj_lifts}]}
    except Exception:
        pass
    return {"source": JP_SOURCES["furano"], "areas": [{"area": "Furano Ski Resort", "lifts": [{"name": k[0], "status": "closed", "hours": "--:--"} for k in known]}]}


def parse_kiroro():
    url = JP_SOURCES["kiroro"]
    known = [
        "Kiroro Gondola", "Asari No.2 Express", "Yoichi No.1 Express",
        "Yoichi No.2 Lift", "Center Express", "Nagamine No.1 Express",
        "Nagamine No.2 Express", "Family Lift", "Gateway Express",
    ]
    raw = fetch_html(url)
    lifts = []
    for item in re.findall(r'<div class="operation-status-item ico-lift[^"]*">[\s\S]*?</div>', raw, flags=re.I):
        name_m = re.match(r'<div[^>]*>\s*([^<]+)', item)
        if not name_m:
            continue
        name = html.unescape(name_m.group(1)).strip()
        if not re.search(r"[A-Za-z]", name):
            continue
        txt = strip_tags(item)
        if "— —" in txt and 'status "' in item.lower():
            continue
        if 'status active' in item.lower():
            st = "open"
        elif 'status close' in item.lower():
            st = "closed"
        else:
            st = infer_status(txt)
        lifts.append({"name": name, "status": st, "hours": extract_hours(txt)})
    if not lifts:
        return parse_with_fallback("kiroro", "Kiroro Snow World", known)
    return {"source": url, "areas": [{"area": "Kiroro Snow World", "lifts": lifts}]}


def parse_teine():
    url = JP_SOURCES["teine"]
    highland_names = ["PANORAMA No.1", "PANORAMA No.2", "Summit Express", "PARADISE"]
    olympia_names = ["EIGHT gondola", "SHIRAKABA No.1", "SHIRAKABA No.2", "SHIRAKABA No.3", "SEIKADAI No.1"]
    try:
        raw = fetch_html(url)
    except Exception:
        raw = ""
    li_blocks = re.findall(r"<li\b[^>]*>[\s\S]*?</li>", raw, flags=re.I)
    def scan(names):
        out = []
        for target in names:
            found = None
            for blk in li_blocks:
                if target.lower() in blk.lower():
                    txt = strip_tags(blk)
                    if 'list-label__status open' in blk.lower():
                        st = "open"
                    else:
                        st = infer_status(txt)
                    found = {"name": target, "status": st, "hours": extract_hours(txt)}
                    break
            out.append(found or {"name": target, "status": "closed", "hours": "--:--"})
        return out
    return {"source": url, "areas": [
        {"area": "Highland Zone", "lifts": scan(highland_names)},
        {"area": "Olympia Zone", "lifts": scan(olympia_names)},
    ]}


def parse_kokusai():
    en_lifts = ["SkyCabin8", "Marchen Quad Lift", "Echo Quad Lift", "Woody Pair Lift"]
    try:
        raw = fetch_html(JP_SOURCES["kokusai"])
        rows = re.findall(r"<tr\b[^>]*>[\s\S]*?</tr>", raw, flags=re.I)
        lifts = []
        for target in en_lifts:
            for row in rows:
                if target.lower() in row.lower():
                    txt = strip_tags(row)
                    lifts.append({"name": target, "status": infer_status(txt), "hours": extract_hours(txt)})
                    break
        if lifts:
            return {"source": JP_SOURCES["kokusai"], "areas": [{"area": "Sapporo Kokusai", "lifts": lifts}]}
    except Exception:
        pass
    ja_map = [
        ("スカイキャビン8", "Sky Cabin 8 Gondola"),
        ("メルヘンクワッド", "Marchen Quad Lift"),
        ("エコークワッド", "Echo Quad Lift"),
        ("ウッディペア", "Woody Pair Lift"),
    ]
    try:
        raw = fetch_html("https://www.sapporo-kokusai.jp/slopes/")
        rows = re.findall(r"<tr\b[^>]*>[\s\S]*?</tr>", raw, flags=re.I)
        lifts = []
        for ja, en in ja_map:
            for row in rows:
                if ja in row:
                    txt = strip_tags(row)
                    lifts.append({"name": en, "status": infer_status(txt), "hours": extract_hours(txt)})
                    break
        if lifts:
            return {"source": JP_SOURCES["kokusai"], "areas": [{"area": "Sapporo Kokusai", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("kokusai", "Sapporo Kokusai", en_lifts)


def parse_sahoro():
    known_en = [
        ("Sahoro gondola", ["サホロゴンドラ"]),
        ("Sahoro Express", ["サホロエクスプレス"]),
        ("The first high-speed lift", ["第1高速リフト"]),
        ("The second high-speed lift", ["第2高速リフト"]),
        ("Sixth lift", ["第6リフト", "第6シュレップリフト"]),
        ("Sixth Pearifuto", ["第6ペアリフト"]),
        ("Seventh lift", ["第7リフト"]),
        ("Eighth lift", ["第8リフト", "第8高速リフト"]),
    ]
    res = parse_with_fallback("sahoro", "Tokachi Sahoro", [k[0] for k in known_en])
    # Fallback: check Sahoro's Japanese page info notice ("運行リフト：...") if main table is off-hours
    if not any(l["status"] != "closed" for a in res.get("areas", []) for l in a.get("lifts", [])):
        try:
            ja_lines = html_to_lines(fetch_html("https://sahoro-resort.com/winter/ski/course-info"))
            for ln in ja_lines:
                m = re.search(r"運行リフト[：:]\s*(.+)", ln)
                if m:
                    info_txt = m.group(1)
                    for lift in res["areas"][0]["lifts"]:
                        ja_keys = next((jk for ek, jk in known_en if ek == lift["name"]), [])
                        for jk in ja_keys:
                            if jk in info_txt:
                                lift["status"] = "open"
                                km = re.search(re.escape(jk) + r"[（(]([^）)]+)[）)]", info_txt)
                                if km:
                                    lift["hours"] = extract_hours(km.group(1))
                    break
        except Exception:
            pass
    return res


def parse_kamui():
    url = JP_SOURCES["kamui"]
    known = ["Kamui Gondola", "Lift #1", "Lift #2", "Lift #3", "Lift #4", "Lift #5"]
    try:
        raw = fetch_html(url)
        items = re.findall(r'<li class="today-page__lift-item"[^>]*>[\s\S]*?</li>', raw, flags=re.I)
        lifts = []
        for it in items:
            txt = strip_tags(it)
            name_m = re.search(r'<span class="today-page__lift-name">([^<]+)</span>', it, flags=re.I)
            nm = html.unescape(name_m.group(1)).strip() if name_m else txt
            if 'lift-status--open' in it.lower():
                st = "open"
            elif 'lift-status--closed' in it.lower():
                st = "closed"
            else:
                st = infer_status(txt)
            lifts.append({"name": nm, "status": st, "hours": extract_hours(txt)})
        if lifts:
            return {"source": url, "areas": [{"area": "Kamui Ski Links", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("kamui", "Kamui Ski Links", known)


def parse_moiwa():
    url = JP_SOURCES["moiwa"]
    known = ["QUAD LIFT", "PAIR LIFT #1", "PAIR LIFT #2"]
    try:
        raw = fetch_html(url)
        items = re.findall(r'<li class="lift-status__item[^"]*">[\s\S]*?</li>', raw, flags=re.I)
        lifts = []
        for it in items:
            txt = strip_tags(it)
            name_m = re.search(r'<span class="lift-status__lift-name">([^<]+)</span>', it, flags=re.I)
            nm = html.unescape(name_m.group(1)).strip() if name_m else None
            if not nm:
                continue
            hrs = extract_hours(txt)
            st = infer_status(txt)
            if st == "closed" and hrs != "--:--" and not any(k in txt.lower() for k in ["coming soon", "suspend", "closed"]):
                st = "open"
            lifts.append({"name": nm, "status": st, "hours": hrs})
        if lifts:
            return {"source": url, "areas": [{"area": "Niseko Moiwa", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("moiwa", "Niseko Moiwa", known)


def parse_tomamu():
    url = JP_SOURCES["tomamu"]
    known = ["UNKAI Gondola", "Tomamu Express", "Romance Chair", "Powder Express", "Tower Express", "Nipo Chair"]
    try:
        raw = fetch_html(url)
        lifts = []
        seen = set()
        for cls, nm in re.findall(r'<div class="lift-name\s+([^"]+)">([^<]+)</div>', raw, flags=re.I):
            nm = html.unescape(nm).strip()
            if nm in seen:
                continue
            seen.add(nm)
            clow = cls.lower()
            if "is-running" in clow:
                st = "open"
            elif any(k in clow for k in ["is-slow", "is-standby", "is-prep", "is-invest", "is-schedule"]):
                st = "standby"
            else:
                st = "closed"
            lifts.append({"name": nm, "status": st, "hours": "--:--"})
        if lifts:
            return {"source": url, "areas": [{"area": "Hoshino Resorts TOMAMU", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("tomamu", "Hoshino Resorts TOMAMU", known)


def parse_mtt():
    return parse_with_fallback(
        "mtt",
        "Mt.T (Tanigawadake)",
        ["Ropeway", "Tenjin Touge Pair Lift", "Tenjindaira Lift", "Takakurayama Pair Lift #1"],
    )


def parse_nekoma():
    url = JP_SOURCES["nekoma"]
    north = ["Devil Cat Chair", "Forest Cat Chair", "Excite Cat Chair", "Deep Cat Chair", "Friendly Cat Express"]
    south = ["Alts Express", "Black Valley Express", "White Valley Chair", "Frozen Chair", "Rock Chair", "Batow Chair", "First Chair", "Nyalts Chair"]
    op_text = ""
    for u in [url, "https://en.nekoma.co.jp/"]:
        try:
            joined = "\n".join(html_to_lines(fetch_html(u)))
            m = re.search(r"(?:Operating lifts|Lifts):\s*([^\n]+)", joined, flags=re.I)
            if m:
                op_text += " " + m.group(1).lower()
        except Exception:
            pass
    def build(names):
        return [{"name": nm, "status": "open" if nm.lower() in op_text else "closed", "hours": "08:30–15:30" if nm.lower() in op_text else "--:--"} for nm in names]
    return {"source": url, "areas": [
        {"area": "North Area (NEKOMA)", "lifts": build(north)},
        {"area": "South Area (ALTS Bandai)", "lifts": build(south)},
    ]}


def parse_shiga():
    url = JP_SOURCES["shiga"]
    raw = fetch_html(url)
    # Scan area headings + table rows in document order so status never bleeds across lifts
    areas = []
    cur_area = None
    cur_lifts = []
    for blk in re.findall(r"<(?:h[1-6]|tr)\b[^>]*>[\s\S]*?</(?:h[1-6]|tr)>", raw, flags=re.I):
        txt = strip_tags(blk)
        if not txt:
            continue
        if txt.endswith("SKI AREA") or txt.endswith("SKI AREA."):
            if cur_area and cur_lifts:
                areas.append({"area": cur_area, "lifts": cur_lifts})
            area_title = txt.rstrip(".").title()
            if any(k in area_title.lower() for k in ["kumanoyu", "yokoteyama", "shibutoge"]):
                cur_area = None
            else:
                cur_area = area_title
            cur_lifts = []
            continue
        if cur_area and ("Lift" in txt or "Gondola" in txt) and ("Opening Hours" in txt or any(k in txt for k in ["Closed", "Open", "Operating", "Not Operating", "Coming Soon", "Weather Pending"])):
            if any(k in txt.lower() for k in ["course", "gelende", "connection", "beginner", "intermediate", "advanced"]):
                continue
            st = infer_status(txt.replace("Opening Hours", ""))
            hrs = extract_hours(txt)
            clean_name = re.sub(r"^\d+(?:-[a-z]+|[A-Z])?\s*(?:Opening Soon|Open Soon|Coming Soon|Weather Pending|Partially Open|Not Operating|Operating|Closed|Open)\s*", "", txt, flags=re.I)
            clean_name = re.sub(r"^ing\s+Soon\s+", "", clean_name, flags=re.I)
            clean_name = re.split(r"(Quad Lift|Triple Lift|Pair Lift|Gondola Lift|／|\[Opening)", clean_name)[0].strip()
            if clean_name and len(clean_name) > 2 and not any(x["name"] == clean_name for x in cur_lifts):
                cur_lifts.append({"name": clean_name, "status": st, "hours": hrs})
    if cur_area and cur_lifts:
        areas.append({"area": cur_area, "lifts": cur_lifts})
    return {"source": url, "areas": areas}


def parse_with_fallback(rid, area_title, known_lifts):
    url = JP_SOURCES[rid]
    try:
        res = parse_by_known_names(url, area_title, known_lifts, window_size=2)
    except Exception:
        res = {"source": url, "areas": []}
    if not res.get("areas"):
        res["areas"] = [{
            "area": area_title,
            "lifts": [{"name": nm, "status": "closed", "hours": "--:--"} for nm in known_lifts]
        }]
    return res


def fallback_from_piste_json(rid):
    p = f"data/pistes/{rid}.json"
    try:
        with open(p, "r", encoding="utf-8") as f:
            feats = json.load(f).get("lifts", {}).get("features", [])
    except Exception:
        return []
    seen, lifts = set(), []
    for feat in feats:
        raw = (feat.get("properties", {}).get("name") or "").strip()
        if not raw:
            continue
        parts = [x.strip() for x in raw.split(",") if x.strip()]
        nm = next((x for x in parts if re.search(r"[A-Za-z]", x)), parts[0])
        nm = normalize_lift_name(nm)
        if nm and nm.lower() not in {"chair_lift", "gondola", "drag_lift", "cable_car"} and nm not in seen:
            seen.add(nm)
            lifts.append({"name": nm, "status": "closed", "hours": "--:--"})
    return [{"area": rid.title(), "lifts": lifts}] if lifts else []


def parse_suginohara():
    known = [
        ("Suginohara Gondola", ["suginohara gondola"]),
        ("Mitahara #2 High-Speed", ["mitahara 2", "mitahara #2", "mitahara no.2"]),
        ("Mitahara #3 High-Speed", ["mitahara 3", "mitahara #3", "mitahara no.3"]),
        ("Suginohara #1 Romance", ["suginohara 1", "suginohara #1", "romance 1"]),
        ("Suginohara #2 Romance", ["suginohara 2", "suginohara #2", "romance 2"]),
    ]
    try:
        raw = fetch_html(JP_SOURCES["suginohara"])
        if "_Incapsula_Resource" not in raw:
            res = parse_by_known_names(JP_SOURCES["suginohara"], "Myoko Suginohara", [k[0] for k in known])
            if res.get("areas"):
                return res
    except Exception:
        pass
    try:
        sj_lifts = parse_snowjapan_now("myoko-now", known)
        if sj_lifts:
            return {"source": JP_SOURCES["suginohara"], "areas": [{"area": "Myoko Suginohara", "lifts": sj_lifts}]}
    except Exception:
        pass
    return {"source": JP_SOURCES["suginohara"], "areas": [{"area": "Myoko Suginohara", "lifts": [{"name": k[0], "status": "closed", "hours": "--:--"} for k in known]}]}


def parse_madarao():
    return parse_with_fallback("madarao", "Madarao Mountain", [
        "Super Quad", "Lift #1", "Lift #2", "Lift #3", "Lift #5",
        "Lift #11", "Lift #12", "Lift #13", "Lift #15",
    ])


def parse_appi():
    return parse_with_fallback("appi", "APPI Resort", [
        "Appi Gondola", "Central Quad", "Central Lift #2", "Central Lift #3",
        "Sailer Quad", "Vista Quad",
    ])


def parse_arai():
    url = JP_SOURCES["arai"]
    known = ["Arai Gondola", "Sanroku 1st Lift", "Sanroku 2nd Lift", "Zendana Lift", "Kokenashi Lift"]
    try:
        res = parse_by_known_names("https://www.lottehotel.com/arai-resort/en/snow-season", "Lotte Arai Resort", known)
        if res.get("areas") and len(res["areas"][0]["lifts"]) == len(known):
            return res
    except Exception:
        pass
    return {"source": url, "areas": [{"area": "Lotte Arai Resort", "lifts": [{"name": nm, "status": "closed", "hours": "--:--"} for nm in known]}]}


def parse_zao():
    url = JP_SOURCES["zao"]
    known = [
        ("Zao Ropeway Sanroku", ["山麓線", "sanroku"]),
        ("Zao Ropeway Sancho", ["山頂線", "sancho"]),
        ("Zao Chuo Ropeway", ["中央ロープウェイ", "chuo"]),
        ("Zao Sky Cable", ["スカイケーブル", "sky cable"]),
        ("Onsen #2 Quad", ["温泉第2", "onsen"]),
        ("Onsen #4 Quad", ["温泉第4"]),
        ("Kurohime #1 Quad", ["黒姫第1", "kurohime"]),
        ("Kurohime #2 Quad", ["黒姫第2"]),
        ("Omori Quattro", ["大森", "omori"]),
        ("Paradise #3 Pair", ["パラダイス", "paradise"]),
        ("Diamond #1 Pair", ["ダイヤモンド第1", "diamond"]),
        ("Diamond #2 Pair", ["ダイヤモンド第2"]),
    ]
    try:
        raw = fetch_html(url)
        lifts = []
        for en, keys in known:
            st = "closed"
            for m in re.finditer(r'<span[^>]*class="([^"]*)"[^>]*>[\s\S]{0,80}', raw, flags=re.I):
                blk = m.group(0)
                if any(k.lower() in blk.lower() for k in keys):
                    st = "open" if "active" in m.group(1).lower() else "closed"
                    break
            lifts.append({"name": en, "status": st, "hours": "--:--"})
        return {"source": url, "areas": [{"area": "Zao Onsen", "lifts": lifts}]}
    except Exception:
        return parse_with_fallback("zao", "Zao Onsen", [k[0] for k in known])


def parse_yunding():
    return parse_with_fallback("yunding", "Yunding Snow Park", [
        "Lift 1", "Lift 3", "Lift 5", "6索", "Lift 22",
    ])


def parse_beidahu():
    url = JP_SOURCES["beidahu"]
    known = [
        ("A Cable", ["a cable"]), ("B Cable", ["b cable"]), ("C Cable", ["c cable"]),
        ("D Cable", ["d cable"]), ("E Cable", ["e cable"]), ("G Cable", ["g cable"]),
        ("H Cable", ["h cable"]), ("J Cable", ["j cable"]), ("K Cable", ["k cable"]),
        ("L Cable", ["l cable"]), ("UU Cable", ["uu cable"]),
    ]
    try:
        lines = html_to_lines(fetch_html(url))
        joined = "\n".join(lines)
        m = re.search(r"Open cableway([\s\S]{0,600}?)(?:Open ski trail|Magic Carpet|$)", joined, flags=re.I)
        open_sec = m.group(1).lower() if m else ""
        lifts = []
        for nm, aliases in known:
            is_open = any(al in open_sec for al in aliases)
            hrs = "--:--"
            if is_open:
                hm = re.search(aliases[0] + r"[^\n]{0,40}?(\d{1,2}:\d{2}\s*[-–~]\s*\d{1,2}:\d{2})", open_sec, flags=re.I)
                if hm:
                    hrs = extract_hours(hm.group(1))
            lifts.append({"name": nm, "status": "open" if is_open else "closed", "hours": hrs})
        return {"source": url, "areas": [{"area": "Beidahu Ski Resort", "lifts": lifts}]}
    except Exception:
        return {"source": url, "areas": [{"area": "Beidahu Ski Resort", "lifts": [{"name": k[0], "status": "closed", "hours": "--:--"} for k in known]}]}


def parse_yongpyong():
    url = JP_SOURCES["yongpyong"]
    known = [
        "Rainbow Gondola", "Rainbow", "Gold", "New Gold", "Red", "New Red",
        "Silver", "Green", "Mega Green", "Blue", "Bridge", "Yellow",
    ]
    return parse_with_fallback("yongpyong", "Mona Yongpyong", known)


def main():
    prev_resorts = {}
    try:
        with open("lift-status.json", "r", encoding="utf-8") as pf:
            prev_resorts = json.load(pf).get("resorts", {})
    except Exception:
        pass

    resorts = {}
    parsers = [
        ("niseko", parse_niseko),
        ("furano", parse_furano),
        ("rusutsu", parse_rusutsu),
        ("kiroro", parse_kiroro),
        ("teine", parse_teine),
        ("kokusai", parse_kokusai),
        ("sahoro", parse_sahoro),
        ("kamui", parse_kamui),
        ("moiwa", parse_moiwa),
        ("tomamu", parse_tomamu),
        ("mtt", parse_mtt),
        ("nekoma", parse_nekoma),
        ("shiga", parse_shiga),
        ("appi", parse_appi),
        ("zao", parse_zao),
        ("arai", parse_arai),
        ("suginohara", parse_suginohara),
        ("madarao", parse_madarao),
    ]
    for rid, fn in parsers:
        try:
            res = fn()
            if not res.get("areas") and prev_resorts.get(rid, {}).get("areas"):
                print(f"⚠️ {rid} returned empty, keeping previous areas")
                resorts[rid] = prev_resorts[rid]
            else:
                resorts[rid] = res
                total = sum(len(a["lifts"]) for a in res["areas"])
                opened = sum(1 for a in res["areas"] for l in a["lifts"] if l["status"] == "open")
                print(f"✅ {rid}: {opened}/{total} open ({len(res['areas'])} areas)")
        except Exception as e:
            print(f"⚠️ {rid} failed: {e}")
            if prev_resorts.get(rid, {}).get("areas"):
                resorts[rid] = prev_resorts[rid]
            else:
                resorts[rid] = {"source": JP_SOURCES[rid], "areas": []}

    for rid, url in JP_SOURCES.items():
        if rid not in resorts:
            resorts[rid] = prev_resorts.get(rid) or {"source": url, "areas": []}
        if not resorts[rid].get("areas"):
            fb = fallback_from_piste_json(rid)
            if fb:
                resorts[rid]["areas"] = fb

    for info in resorts.values():
        for a in info.get("areas", []):
            for l in a.get("lifts", []):
                l["name"] = normalize_lift_name(l.get("name", ""))

    payload = {
        "updatedAt": datetime.now(JST).strftime("%Y-%m-%d %H:%M JST"),
        "resorts": resorts,
    }
    with open("lift-status.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Saved lift-status.json ({len(resorts)} JP resorts) at {payload['updatedAt']}")


if __name__ == "__main__":
    main()
