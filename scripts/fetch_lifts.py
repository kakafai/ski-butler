import gzip
import html
import json
import re
import subprocess
import urllib.request
from datetime import datetime, timezone, timedelta

JST = timezone(timedelta(hours=9))
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9,ja;q=0.8",
}

JP_SOURCES = {
    "niseko": "https://www.niseko.ne.jp/en/niseko-lift-status/",
    "furano": "https://www.princehotels.co.jp/ski/furano/winter/coursemap/",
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
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        raw = urllib.request.urlopen(req, timeout=25).read()
    except Exception:
        raw = subprocess.check_output([
            "curl", "-fsSL", "--max-time", "25",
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


def html_to_lines(raw):
    s = re.sub(r'<img[^>]*alt=["\']([^"\']+)["\'][^>]*>', r' \1 ', raw, flags=re.I)
    s = re.sub(r"<(script|style|noscript)[\s\S]*?</\1>", "\n", s, flags=re.I)
    s = re.sub(r"</?(tr|div|p|li|dt|dd|h[1-6]|br|section|article|table|thead|tbody|td|th)[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return [re.sub(r"\s+", " ", ln).strip() for ln in s.splitlines() if ln.strip()]


def infer_status(text):
    low = (text or "").lower()
    if any(k in low for k in ["not operating", "suspend", "closed", "close", "運休", "営業終了", "休止", "閉鎖", "coming soon", "scheduled maintenance"]):
        return "closed"
    if any(k in low for k in ["stand-by", "standby", "slow", "delay", "hold", "prep", "investigation", "減速", "見合", "準備", "待機", "調査"]):
        return "standby"
    if any(k in low for k in ["operating", "in operation", "open", "running", "運行中", "営業中"]):
        return "open"
    return "closed"



def normalize_lift_name(name):
    if not name: return name
    s = name.strip()
    if not re.search(r"[A-Za-z]", s): return s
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
        "Seventh lift": "Lift #7",
        "Eighth lift": "Lift #8",
        "Ropeway": "Tanigawadake Ropeway",
        "Sibutoge 1st Romance Lift": "Shibutoge 1st Romance Lift",
        "Yakebitaiyama No.1 Gondola": "Yakebitaiyama Gondola #1",
        "Yakebitaiyama No.2 Gondola": "Yakebitaiyama Gondola #2",
    }
    if s in exact_map: return exact_map[s]
    s = re.sub(r"\b(\w+)\s+\1\b", r"\1", s, flags=re.I)
    s = re.sub(r"\bNo\.?\s*(\d+)\b", r"#\1", s, flags=re.I)
    s = re.sub(r"([A-Za-z])#(\d+)", r"\1 #\2", s)
    s = re.sub(r"\s*-\s*\d+\s*Person\b", "", s, flags=re.I)
    if s == s.upper(): s = s.title()
    else: s = re.sub(r"\b(PANORAMA|PARADISE|SHIRAKABA|SEIKADAI|EIGHT|QUAD|PAIR|LIFT)\b", lambda m: m.group(1).title(), s)
    s = s.replace("Escalater", "Escalator").replace("gondola", "Gondola")
    return re.sub(r"\s+", " ", s).strip()


def extract_hours(text):
    if not text:
        return "--:--"
    # Normalize full-width digits/colons/tildes used on Japanese resort sites
    t = text.translate(str.maketrans("０１２３４５６７８９：～〜—", "0123456789:–––-"))
    m = re.search(r"\d{1,2}:\d{2}\s*(?:a\.m\.|p\.m\.|am|pm)?\s*[–\-~]\s*\d{1,2}:\d{2}\s*(?:a\.m\.|p\.m\.|am|pm)?", t, flags=re.I)
    if not m:
        return "--:--"
    res = re.sub(r"\s*[–\-~]\s*", "–", m.group(0).strip())
    return re.sub(r"\s+", " ", res)


def parse_by_known_names(url, area_title, known_lifts, window_size=4):
    lines = html_to_lines(fetch_html(url))
    lifts = []
    for target in known_lifts:
        for i, ln in enumerate(lines):
            if target.lower() in ln.lower():
                window = ln + " " + " ".join(lines[i + 1 : min(i + window_size, len(lines))])
                lifts.append({
                    "name": target,
                    "status": infer_status(window),
                    "hours": extract_hours(window),
                })
                break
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
        if any(k in low for k in ["運行中", "営業中", "open", "operating"]) and "終了" not in low and "運休" not in low:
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
    if west: areas.append({"area": "West Mt.", "lifts": west})
    if east: areas.append({"area": "East Mt.", "lifts": east})
    if isola: areas.append({"area": "Mt. Isola", "lifts": isola})
    return {"source": url, "areas": areas}


def parse_furano():
    return parse_with_fallback(
        "furano",
        "Furano Ski Resort",
        [
            "Furano Ropeway", "Furano Downhill Swift #1", "Downhill Romance #2",
            "Downhill Romance #3", "Prince Romance", "Kitanomine Gondola",
            "Kitanomine Swift #1", "Kitanomine Romance #2", "Link Lift",
        ],
    )


def parse_kiroro():
    return parse_with_fallback(
        "kiroro",
        "Kiroro Snow World",
        [
            "Kiroro Gondola", "Asari No.2 Express", "Yoichi No.1 Express",
            "Yoichi No.2 Lift", "Center Express", "Nagamine No.1 Express",
            "Nagamine No.2 Express", "Family Lift", "Gateway Express",
        ],
    )


def parse_teine():
    url = JP_SOURCES["teine"]
    highland_names = ["PANORAMA No.1", "PANORAMA No.2", "Summit Express", "PARADISE"]
    olympia_names = ["EIGHT gondola", "SHIRAKABA No.1", "SHIRAKABA No.2", "SHIRAKABA No.3", "SEIKADAI No.1", "Snow Escalater"]
    try:
        lines = html_to_lines(fetch_html(url))
    except Exception:
        lines = []
    def scan(names):
        out = []
        for target in names:
            for i, ln in enumerate(lines):
                if target.lower() in ln.lower():
                    win = ln + " " + " ".join(lines[i + 1 : min(i + 4, len(lines))])
                    out.append({"name": target, "status": infer_status(win), "hours": extract_hours(win)})
                    break
        if not out:
            out = [{"name": nm, "status": "closed", "hours": "--:--"} for nm in names]
        return out
    return {"source": url, "areas": [
        {"area": "Highland Zone", "lifts": scan(highland_names)},
        {"area": "Olympia Zone", "lifts": scan(olympia_names)},
    ]}


def parse_kokusai():
    en_lifts = ["SkyCabin8", "Marchen Quad Lift", "Echo Quad Lift", "Woody Pair Lift", "Snow Escalator"]
    try:
        res = parse_by_known_names(JP_SOURCES["kokusai"], "Sapporo Kokusai", en_lifts, window_size=5)
        if res.get("areas") and any(l["status"] != "closed" for a in res["areas"] for l in a["lifts"]):
            return res
    except Exception:
        pass
    ja_map = [
        ("スカイキャビン8", "Sky Cabin 8 Gondola"),
        ("メルヘンクワッド", "Marchen Quad Lift"),
        ("エコークワッド", "Echo Quad Lift"),
        ("ウッディペア", "Woody Pair Lift"),
        ("スノーエスカレーター", "Snow Escalator"),
    ]
    try:
        lines = html_to_lines(fetch_html("https://www.sapporo-kokusai.jp/slopes/"))
        lifts = []
        for ja, en in ja_map:
            for i, ln in enumerate(lines):
                if ja in ln:
                    win = ln + " " + " ".join(lines[i + 1 : min(i + 5, len(lines))])
                    lifts.append({"name": en, "status": infer_status(win), "hours": extract_hours(win)})
                    break
        if lifts:
            return {"source": JP_SOURCES["kokusai"], "areas": [{"area": "Sapporo Kokusai", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("kokusai", "Sapporo Kokusai", en_lifts)


def parse_sahoro():
    return parse_with_fallback(
        "sahoro",
        "Tokachi Sahoro",
        [
            "Sahoro gondola", "Sahoro Express", "The first high-speed lift",
            "The second high-speed lift", "Sixth lift", "Seventh lift", "Eighth lift",
        ],
    )


def parse_kamui():
    return parse_with_fallback(
        "kamui",
        "Kamui Ski Links",
        ["Kamui Gondola", "Lift #1", "Lift #2", "Lift #3", "Lift #4", "Lift #5"],
    )


def parse_moiwa():
    return parse_with_fallback(
        "moiwa",
        "Niseko Moiwa",
        ["QUAD LIFT", "PAIR LIFT #1", "PAIR LIFT #2"],
    )


def parse_asahidake():
    url = JP_SOURCES["asahidake"]
    lines = html_to_lines(fetch_html(url))
    joined = " ".join(lines)
    st = "closed" if any(k in joined.lower() for k in ["suspended", "closed", "maintenance"]) else "open"
    return {"source": url, "areas": [{"area": "Asahidake", "lifts": [{"name": "Asahidake Ropeway", "status": st, "hours": extract_hours(joined)}]}]}


def parse_tomamu():
    return parse_with_fallback(
        "tomamu",
        "Hoshino Resorts TOMAMU",
        ["Unkai Gondola", "Tower Express", "Powder Express", "Romance Chair", "Nipo Chair", "Resort Center"],
    )


def parse_mtt():
    return parse_with_fallback(
        "mtt",
        "Mt.T (Tanigawadake)",
        ["Ropeway", "Tenjin Touge Pair Lift", "Tenjindaira Lift", "Takakurayama Pair Lift #1"],
    )


def parse_nekoma():
    url = JP_SOURCES["nekoma"]
    lines = html_to_lines(fetch_html(url))
    lifts = []
    for ln in lines:
        m = re.search(r"Operating lifts:\s*(.+)", ln, flags=re.I)
        if m:
            for nm in re.split(r"[/,、]", m.group(1)):
                nm = nm.strip()
                if nm:
                    lifts.append({"name": nm, "status": "open", "hours": "08:30–15:30"})
            break
    areas = [{"area": "NEKOMA Mountain (Operating)", "lifts": lifts}] if lifts else []
    return {"source": url, "areas": areas}


def parse_shiga():
    url = JP_SOURCES["shiga"]
    lines = html_to_lines(fetch_html(url))
    areas = []
    cur_area = None
    cur_lifts = []
    for ln in lines:
        if ln.endswith("SKI AREA") or ln.endswith("SKI AREA."):
            if cur_area and cur_lifts:
                areas.append({"area": cur_area, "lifts": cur_lifts})
            cur_area = ln.rstrip(".").title()
            cur_lifts = []
            continue
        if cur_area and ("Lift" in ln or "Gondola" in ln) and ("Opening Hours" in ln or any(k in ln for k in ["Closed", "Open", "Operating", "Not Operating"])):
            idx = lines.index(ln)
            ctx = " ".join(lines[max(0, idx - 2) : idx + 2]).replace("Opening Hours", "")
            st = infer_status(ctx)
            hrs = extract_hours(ctx)
            clean_name = re.sub(r"^\d+[A-Z]?\s*(Closed|Not Operating|Operating|Open)\s*", "", ln, flags=re.I)
            clean_name = re.split(r"(Quad Lift|Triple Lift|Pair Lift|Gondola Lift|／|\[Opening)", clean_name)[0].strip()
            if clean_name and len(clean_name) > 2:
                cur_lifts.append({"name": clean_name, "status": st, "hours": hrs})
    if cur_area and cur_lifts:
        areas.append({"area": cur_area, "lifts": cur_lifts})
    return {"source": url, "areas": areas}


def parse_with_fallback(rid, area_title, known_lifts):
    url = JP_SOURCES[rid]
    try:
        res = parse_by_known_names(url, area_title, known_lifts, window_size=4)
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
    return parse_with_fallback("suginohara", "Myoko Suginohara", [
        "Suginohara Gondola", "Mitahara #2 High-Speed", "Mitahara #3 High-Speed",
        "Suginohara #1 Romance", "Suginohara #2 Romance",
    ])


def parse_madarao():
    return parse_with_fallback("madarao", "Madarao Mountain", [
        "Super Quad", "Lift #1", "Lift #2", "Lift #3", "Lift #5",
        "Lift #11", "Lift #12", "Lift #13", "Lift #15",
    ])


def parse_appi():
    return parse_with_fallback("appi", "APPI Resort", [
        "Appi Gondola", "Central Quad", "Sailer Quad", "Vista Quad",
        "Central Lift #2", "Central Lift #3", "Central Lift #5", "Sailer Lift #2",
    ])


def parse_zao():
    return parse_with_fallback("zao", "Zao Onsen", [
        "Zao Ropeway Sanroku", "Zao Ropeway Sancho", "Zao Chuo Ropeway", "Zao Sky Cable",
        "Onsen #2 Quad", "Onsen #4 Quad", "Kurohime #1 Quad", "Kurohime #2 Quad",
        "Omori Quattro", "Paradise #3 Pair", "Diamond #1 Pair", "Diamond #2 Pair",
    ])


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

    # Guarantee every JP resort has a lift list (fallback to static piste map lifts if scrape returned empty)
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
