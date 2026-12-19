import copy
import gzip
import html
import json
import re
import ssl
import subprocess
import threading
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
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
    "asahidake": "https://asahidake.hokkaido.jp/en/",
    "kurodake": "https://www.rinyu.co.jp/kurodake/",
    "asarigawa": "https://asari-ski.com/",
    "teine": "https://sapporo-teine.com/snow/lang/en/trailstatus/",
    "kokusai": "https://www.sapporo-kokusai.jp/en/slopes/",
    "bankei": "https://www.bankei.co.jp/home-english/ski-en/",
    "moiwa": "https://niseko-moiwa.jp/",
    "tenguyama": "https://tenguyama.ckk.chuo-bus.co.jp/en/",
    "shiga": "https://www.shigakogen-ski.or.jp/lift/index.php",
    "yokoteyama": "https://www.shigakogen-ski.or.jp/lift/index.php",
    "arai": "https://www.lottehotel.com/arai-resort/en/snow/slopes-guide",
    "suginohara": "https://www.princehotels.co.jp/ski/myoko/winter/coursemap/",
    "madarao": "https://www.madarao.jp/ski",
    "nekoma": "https://en.nekoma.co.jp/liftguide/",
    "mtt": "https://tanigawadake-joch.com/en/mt-t/conditions/",
    "zao": "https://zaomountainresort.com/ropeway-lift-information/",
    "appi": "https://www.appi.co.jp/snow-mountain-resort/info/",
    "jigatake": "https://www.hakubavalley.com/en/weather_en/detail_jiigatake_en/",
    "kashimayari": "https://www.hakubavalley.com/en/weather_en/detail_kashimayari_en/",
    "happo": "https://www.hakubavalley.com/en/weather_en/detail_happo_en/",
    "goryu": "https://www.hakubavalley.com/en/weather_en/detail_goryu_en/",
    "hakuba47": "https://hakuba47.co.jp/en/mountain-report/",
    "iwatake": "https://www.hakubavalley.com/en/weather_en/detail_iwatake_en/",
    "tsugaike": "https://www.hakubavalley.com/en/weather_en/detail_tsugaike_en/",
    "norikura": "https://www.hakubavalley.com/en/weather_en/detail_norikura_en/",
    "cortina": "https://www.hakubavalley.com/en/weather_en/detail_cortina_en/",
    "yunding": "https://www.secretgardenresorts.com/",
    "beidahu": "https://www.beidahu.com/about/6.html",
    "songhua": "https://www.princehotels.co.jp/syoukako/ski.html",
    "yongpyong": "https://www.yongpyong.co.kr/eng/skiNboard/openStatusBoard.do",
    "cardrona": "https://cardrona-treblecone.com/snow-report",
    "coronet": "https://www.coronetpeak.co.nz/weather-report",
    "mthutt": "https://www.mthutt.co.nz/weather-report",
    "remarkables": "https://www.theremarkables.co.nz/weather-report",
    "treblecone": "https://cardrona-treblecone.com/snow-report",
    "zermatt": "https://www.matterhornparadise.ch/en/information/lifts-and-pistes",
    "stmoritz": "https://www.engadin.ch/en/reports/snowsports-report",
    "chamonix": "https://www.montblancnaturalresort.com/en/info-live",
    "megeve": "https://bulletinv3.lumiplan.pro/bulletin.php?station=megeve&region=alpes&pays=france&lang=en",
    "ischgl": "https://www.ischgl.com/en/winter/silvretta-arena/open-facilities",
    "kitzbuehel": "https://map.kitzski.at/en/winter/",
    "dolomiti": "https://www.valgardena.it/en/winter-holidays-dolomites/slopes-ski-lifts/open-lifts/",
    "aosta": "https://www.courmayeur-montblanc.com/en/slopes-lifts/live-situation/",
}


VALID_STATUSES = {"open", "standby", "closed", "unknown"}
HOURS_RE = re.compile(r"^\d{1,2}:\d{2}\s*[-–~]\s*\d{1,2}:\d{2}$")


def validate_lift(lift):
    """Return (ok: bool, reason: str)."""
    if not isinstance(lift, dict):
        return False, "not a dict"
    name = (lift.get("name") or "").strip()
    st = lift.get("status")
    hrs = (lift.get("hours") or "").strip()
    if not name:
        return False, "empty name"
    if st not in VALID_STATUSES:
        return False, f"invalid status: {st}"
    if hrs and hrs != "--:--" and not HOURS_RE.match(hrs):
        return False, f"bad hours: {hrs}"
    return True, ""


def sanitize_areas(rid, areas):
    """Validate/normalize parsed lift areas, returning (cleaned_areas, dropped_count)."""
    cleaned = []
    dropped = 0
    for area in (areas or []):
        if not isinstance(area, dict):
            continue
        valid_lifts = []
        for lift in (area.get("lifts") or []):
            ok, reason = validate_lift(lift)
            if ok:
                valid_lifts.append(lift)
            elif reason.startswith("bad hours:"):
                raw_hrs = str(lift.get("hours") or "")
                m = re.search(r"\d{1,2}:\d{2}\s*[-–~]\s*\d{1,2}:\d{2}", raw_hrs)
                fixed_hrs = m.group(0) if m else "--:--"
                fixed = dict(lift)
                fixed["hours"] = fixed_hrs
                valid_lifts.append(fixed)
                print(f"⚠️ {rid} normalized bad hours for '{lift.get('name')}': {raw_hrs!r} -> {fixed_hrs!r}")
            else:
                dropped += 1
                print(f"⚠️ {rid} dropped invalid lift ({reason}): {lift!r}")
        if valid_lifts:
            cleaned.append({**area, "lifts": valid_lifts})
    return cleaned, dropped


def fetch_bytes(url, lang=None, timeout=15, retries=2, backoff=1):
    hdrs = dict(HEADERS)
    if lang == "ja":
        hdrs["Accept-Language"] = "ja-JP,ja;q=0.9,en;q=0.5"
    req = urllib.request.Request(url, headers=hdrs)
    raw = None
    last_err = None
    for attempt in range(retries):
        cur_timeout = timeout if attempt == 0 else max(timeout, 22)
        last_err = None
        try:
            raw = urllib.request.urlopen(req, timeout=cur_timeout).read()
        except Exception as e:
            last_err = e
            if isinstance(e, ssl.SSLError) or "ssl" in str(e).lower() or "certificate" in str(e).lower():
                print(f"⚠️ SSL verify failed for {url} ({e}), falling back to unverified SSL")
                try:
                    raw = urllib.request.urlopen(req, context=UNVERIFIED_SSL, timeout=cur_timeout).read()
                except Exception as se:
                    last_err = se
        if raw is None:
            try:
                raw = subprocess.check_output([
                    "curl", "-4", "-fkSSL", "--max-time", str(cur_timeout),
                    "-A", hdrs["User-Agent"],
                    "-H", f"Accept: {hdrs['Accept']}",
                    "-H", f"Accept-Language: {hdrs['Accept-Language']}",
                    url,
                ])
            except Exception as ce:
                last_err = ce
        if raw is not None:
            break
        if attempt + 1 < retries:
            time.sleep(backoff * (attempt + 1))
    if raw is None:
        raise last_err or RuntimeError(f"Failed to fetch {url}")
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    return raw


def fetch_json(url, lang=None):
    return json.loads(fetch_bytes(url, lang=lang).decode("utf-8", errors="ignore"))


def fetch_html(url, lang=None):
    return fetch_bytes(url, lang=lang).decode("utf-8", errors="ignore")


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
        "運休", "営業終了", "営業時間外", "休止", "閉鎖", "見合わせ"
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
    m = re.search(r"(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.|am|pm)?\s*[–\-~]\s*(\d{1,2}):(\d{2})\s*(a\.m\.|p\.m\.|am|pm)?", t, flags=re.I)
    if not m:
        return "--:--"
    sh, sm, s_ap, eh, em, e_ap = int(m.group(1)), int(m.group(2)), m.group(3), int(m.group(4)), int(m.group(5)), m.group(6)
    if not s_ap and not e_ap:
        if (sh == 0 and sm == 0 and eh == 0 and em == 0) or (eh * 60 + em <= sh * 60 + sm):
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


def fetch_yukiyama_lifts(sid, exclude_ids=(), name_map=None):
    api_url = f"https://web-api.yukiyama.biz/web-api/latest-facility/backward?facilityType=lift&lang=en&skiareaId={sid}"
    data = fetch_json(api_url)
    lifts = []
    for item in data.get("results", []):
        lid = item.get("id")
        if lid in exclude_ids:
            continue
        name = (name_map or {}).get(lid) or (item.get("name") or "").strip()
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
    return lifts


def parse_niseko():
    url = JP_SOURCES["niseko"]
    areas = []
    for area_name, sid in [("Annupuri", 393), ("Niseko Village", 394), ("Grand Hirafu", 390), ("Hanazono", 379)]:
        lifts = fetch_yukiyama_lifts(sid)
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
    # Primary: furapuri.com/ski/data.json (lgrs array: status 0 = OPEN, 1 = CLOSED, 2 = STANDBY)
    try:
        data = fetch_json("https://furapuri.com/ski/data.json")
        lgrs = data.get("lgrs", []) if isinstance(data, dict) else []
        lifts = []
        for nm, aliases in known:
            matched = None
            for obj in lgrs:
                if not isinstance(obj, dict):
                    continue
                val_txt = " ".join(str(v) for v in obj.values() if isinstance(v, (str, int, float)) and not isinstance(v, bool))
                flow = val_txt.lower()
                if "escalator" in flow:
                    continue
                if any(al.lower() in flow for al in aliases):
                    st_raw = obj.get("status")
                    if st_raw == 0 or str(st_raw).strip() == "0":
                        st = "open"
                    elif st_raw == 2 or str(st_raw).strip() == "2":
                        st = "standby"
                    else:
                        st = "closed"
                    hrs = extract_hours(str(obj.get("operating_hours") or val_txt)) if st in ("open", "standby") else "--:--"
                    # Replicate furapuri.com/ski/ frontend logic: status=0/2 shows CLOSE (Quiet hours) outside operating_hours JST
                    if st in ("open", "standby") and hrs != "--:--":
                        hm = re.search(r"(\d{1,2}):(\d{2})\s*[–\-~]\s*(\d{1,2}):(\d{2})", hrs)
                        if hm:
                            now_jst = datetime.now(timezone(timedelta(hours=9)))
                            now_m = now_jst.hour * 60 + now_jst.minute
                            s_m = int(hm.group(1)) * 60 + int(hm.group(2))
                            e_m = int(hm.group(3)) * 60 + int(hm.group(4))
                            if now_m < s_m or now_m > e_m:
                                st = "closed"
                                hrs = "--:--"
                    matched = {"name": nm, "status": st, "hours": hrs}
                    break
            lifts.append(matched or {"name": nm, "status": "closed", "hours": "--:--"})
        if lifts:
            out = {"source": "https://furapuri.com/ski/", "areas": [{"area": "Furano Ski Resort", "lifts": lifts}]}
            weathers = data.get("weathers", []) if isinstance(data, dict) else []
            top_w = next((w for w in weathers if isinstance(w, dict) and (w.get("name_en") == "Top" or w.get("name") == "山頂")), weathers[0] if weathers else None)
            if isinstance(top_w, dict):
                try:
                    sb = int(float(str(top_w.get("snowbase", "")).strip()))
                    if sb >= 0: out["snowSummitCm"] = sb
                except Exception:
                    pass
                try:
                    lsf = float(str(top_w.get("last_snowfall", "")).strip())
                    if lsf >= 0: out["snowfallCm"] = round(lsf, 1)
                except Exception:
                    pass
            return out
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
    # Primary: Yukiyama API (sid=392) — avoids WAF timeout on GitHub Actions IPs
    try:
        ylifts = fetch_yukiyama_lifts(392)
        if ylifts:
            return {"source": url, "areas": [{"area": "Kiroro Snow World", "lifts": ylifts}]}
    except Exception:
        pass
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
    raw = fetch_html(url)
    # Exclude course items (list-label__item--zone) so courses like 'HZ-7 Paradise' never collide with lift 'PARADISE'
    li_blocks = [
        b for b in re.findall(r'<li\b[^>]*class="[^"]*list-label__item[^"]*"[^>]*>[\s\S]*?</li>', raw, flags=re.I)
        if "list-label__item--zone" not in b.lower()
    ] or re.findall(r"<li\b[^>]*>[\s\S]*?</li>", raw, flags=re.I)
    matched_any = False
    def scan(names):
        nonlocal matched_any
        out = []
        for target in names:
            found = None
            for blk in li_blocks:
                if target.lower() in blk.lower():
                    matched_any = True
                    txt = strip_tags(blk)
                    if 'list-label__status open' in blk.lower():
                        st = "open"
                    elif 'list-label__status close' in blk.lower():
                        st = "closed"
                    else:
                        st = infer_status(txt)
                    found = {"name": target, "status": st, "hours": extract_hours(txt)}
                    break
            out.append(found or {"name": target, "status": "closed", "hours": "--:--"})
        return out
    areas = [
        {"area": "Highland Zone", "lifts": scan(highland_names)},
        {"area": "Olympia Zone", "lifts": scan(olympia_names)},
    ]
    if not matched_any:
        raise RuntimeError("Teine HTML returned no matching lift items")
    return {"source": url, "areas": areas}


def parse_kokusai():
    def _attach_snow(res):
        try:
            tw_raw = fetch_html("https://www.sapporo-kokusai.jp/tw/")
            m_sf = re.search(r'<p[^>]*class="[^"]*realtime__text_count[^"]*"[^>]*>\s*([0-9]+(?:\.[0-9]+)?)\s*<span[^>]*>cm</span>[\s\S]{0,160}?降雪量', tw_raw, flags=re.I)
            m_sd = re.search(r'<p[^>]*class="[^"]*realtime__text_count[^"]*"[^>]*>\s*([0-9]+(?:\.[0-9]+)?)\s*<span[^>]*>cm</span>[\s\S]{0,160}?積雪量', tw_raw, flags=re.I)
            if m_sf:
                res["snowfallCm"] = round(float(m_sf.group(1)), 1)
            if m_sd:
                res["snowSummitCm"] = int(float(m_sd.group(1)))
        except Exception:
            pass
        return res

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
            return _attach_snow({"source": JP_SOURCES["kokusai"], "areas": [{"area": "Sapporo Kokusai", "lifts": lifts}]})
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
            return _attach_snow({"source": JP_SOURCES["kokusai"], "areas": [{"area": "Sapporo Kokusai", "lifts": lifts}]})
    except Exception:
        pass
    return _attach_snow(parse_with_fallback("kokusai", "Sapporo Kokusai", en_lifts))


def parse_kurodake():
    url = JP_SOURCES["kurodake"]
    known = [
        ("Kurodake Ropeway", r'<div class="ropeway">([\s\S]*?)<!-- /\.ropeway -->'),
        ("Kurodake Pair Lift", r'<div class="lift">([\s\S]*?)<!-- /\.lift -->'),
    ]
    raw = fetch_html(url)
    lifts = []
    for nm, pat in known:
        m = re.search(pat, raw, flags=re.I)
        if m:
            txt = strip_tags(m.group(1))
            hrs_m = re.search(r"(\d{1,2}:\d{2})\s*[〜～\-–]\s*(\d{1,2}:\d{2})", txt)
            hrs = f"{hrs_m.group(1)}–{hrs_m.group(2)}" if hrs_m else "--:--"
            if "運休" in txt or "CLOSED" in txt.upper():
                st = "closed"
                hrs = "--:--"
            elif "運行" in txt or "OPEN" in txt.upper():
                st = "open"
            else:
                st = infer_status(txt)
            lifts.append({"name": nm, "status": st, "hours": hrs})
        else:
            lifts.append({"name": nm, "status": "closed", "hours": "--:--"})
    out = {"source": url, "areas": [{"area": "Daisetsuzan Kurodake", "lifts": lifts}]}
    sd_m = re.search(r"積雪\s*[：:]\s*(\d+)\s*[㎝cm]", raw, flags=re.I)
    if sd_m:
        out["snowSummitCm"] = int(sd_m.group(1))
    return out


def parse_sahoro():
    url = JP_SOURCES["sahoro"]
    en_map = {
        355: "Sahoro Gondola",
        394: "Sahoro Express",
        356: "High-Speed Lift #1",
        357: "High-Speed Lift #2",
        359: "Lift #6",
        360: "Pair Lift #6",
        361: "Lift #7",
        362: "Lift #8",
    }
    try:
        lifts = fetch_yukiyama_lifts(381, exclude_ids=(358, 363), name_map=en_map)
        if lifts:
            return {"source": url, "areas": [{"area": "Tokachi Sahoro", "lifts": lifts}]}
    except Exception:
        pass
    return {"source": url, "areas": [{"area": "Tokachi Sahoro", "lifts": [{"name": nm, "status": "closed", "hours": "--:--"} for nm in en_map.values()]}]}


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


_SHIGA_LOCK = threading.Lock()
_SHIGA_CACHE = None


def _shiga_norm_key(s):
    return re.sub(r"[^a-z0-9]+", "", (s or "").lower())


def _fetch_shiga_all():
    global _SHIGA_CACHE
    with _SHIGA_LOCK:
        if _SHIGA_CACHE is not None:
            return _SHIGA_CACHE
        url_or = "https://www.shigakogen-ski.or.jp/lift/index.php"
        raw_or = fetch_html(url_or)
        hrs_by_name = {}
        hrs_by_no = {}
        try:
            raw_gr = fetch_html("https://www.shigakogen.gr.jp/english/lift_information/")
            for blk in re.findall(r"<tr\b[^>]*>[\s\S]*?</tr>", raw_gr, flags=re.I):
                txt = strip_tags(blk)
                if "Opening Hours" not in txt:
                    continue
                hrs = extract_hours(txt)
                if hrs == "--:--":
                    continue
                no_m = re.match(r"^(\d+[A-Z]?)\b", txt)
                if no_m:
                    hrs_by_no[no_m.group(1)] = hrs
                nm_part = re.sub(r"^\d+(?:-[a-z]+|[A-Z])?\s*(?:Opening Soon|Open Soon|Coming Soon|Weather Pending|Partially Open|Not Operating|Operating|Closed|Open)\s*", "", txt, flags=re.I)
                nm_part = re.sub(r"^ing\s+Soon\s+", "", nm_part, flags=re.I)
                nm_part = re.split(r"(?:Quad Lift|Triple Lift|Pair Lift|Gondola Lift|／|\[Opening)", nm_part)[0].strip()
                nk = _shiga_norm_key(nm_part)
                if nk:
                    hrs_by_name[nk] = hrs
        except Exception as e:
            print(f"⚠️ shiga auxiliary hours fetch failed: {e}")

        central_lifts, yakebi_lifts, okushiga_lifts = [], [], []
        yoko_lifts, kuma_lifts = [], []
        for blk in re.split(r"(?=<h3\b)", raw_or):
            hm = re.search(r"<h3[^>]*>([\s\S]*?)</h3>", blk, flags=re.I)
            if not hm:
                continue
            ht = strip_tags(hm.group(1))
            ht_low = ht.lower()
            if "ski area" not in ht_low:
                continue
            for p in blk.split('<div class="live-list">')[1:]:
                no_m = re.search(r'<span class="live-no">([^<]+)</span>', p)
                no = no_m.group(1).strip() if no_m else ""
                nm_m = re.search(r'<p class="live-list-a"[\s\S]*?<span>([^<]+)</span>\s*</p>', p, flags=re.I)
                if not nm_m:
                    nm_m = re.search(r"</span>\s*([^<]+)", p)
                if not nm_m:
                    continue
                nm = html.unescape(nm_m.group(1)).strip().replace("Sibutoge", "Shibutoge")
                st_m = re.search(r'<div class="live-list-b">([\s\S]*?)</div>', p, flags=re.I)
                raw_b = st_m.group(1) if st_m else ""
                st_txt = strip_tags(raw_b)
                st_low = st_txt.lower()
                if "open" in st_low or "運行中" in st_txt or "〇" in st_txt or "&#x3007;" in raw_b.lower():
                    st = "open"
                elif "standby" in st_low or "準備中" in st_txt or "suspend" in st_low or "slow" in st_low or "△" in st_txt or "&#x25b3;" in raw_b.lower():
                    st = "standby"
                else:
                    st = "closed"
                nk = _shiga_norm_key(nm)
                hrs = hrs_by_name.get(nk)
                if not hrs and no and no not in ("11", "12"):
                    hrs = hrs_by_no.get(no)
                item = {"name": nm, "status": st, "hours": hrs or "--:--"}
                if "yokoteyama" in ht_low or "shibutoge" in ht_low:
                    yoko_lifts.append(item)
                elif "kumanoyu" in ht_low:
                    kuma_lifts.append(item)
                elif "yakebitaiyama" in ht_low:
                    yakebi_lifts.append(item)
                elif "okushiga" in ht_low:
                    okushiga_lifts.append(item)
                else:
                    central_lifts.append(item)

        shiga_areas = []
        if central_lifts:
            shiga_areas.append({"area": "中央區 Central Area", "lifts": central_lifts})
        if yakebi_lifts:
            shiga_areas.append({"area": "燒額山 Yakebitaiyama", "lifts": yakebi_lifts})
        if okushiga_lifts:
            shiga_areas.append({"area": "奧志賀高原 Okushiga Kogen", "lifts": okushiga_lifts})
        yoko_areas = []
        if yoko_lifts:
            yoko_areas.append({"area": "橫手山・渋峠 Yokoteyama & Shibutoge", "lifts": yoko_lifts})
        if kuma_lifts:
            yoko_areas.append({"area": "熊の湯 Kumanoyu", "lifts": kuma_lifts})
        _SHIGA_CACHE = (shiga_areas, yoko_areas)
        return _SHIGA_CACHE


def parse_shiga():
    shiga_areas, _ = _fetch_shiga_all()
    return {"source": JP_SOURCES["shiga"], "areas": copy.deepcopy(shiga_areas)}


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
    return {"source": JP_SOURCES["suginohara"], "areas": [{"area": "Myoko Suginohara", "lifts": [{"name": k[0], "status": "closed", "hours": "--:--"} for k in known]}]}


def parse_madarao():
    url = JP_SOURCES["madarao"]
    jp_map = [
        ("スーパークワッドリフト", "Super Quad"),
        ("第1リフト", "Lift #1"),
        ("第2クワッドリフト", "Lift #2"),
        ("第3リフト", "Lift #3"),
        ("第5リフト", "Lift #5"),
        ("第11リフト", "Lift #11"),
        ("第12リフト", "Lift #12"),
        ("第13リフト", "Lift #13"),
        ("第15リフト", "Lift #15"),
    ]
    key_to_en = {jp: en for jp, en in jp_map}
    try:
        raw = fetch_html(url)
        found = {}
        for row_html in re.findall(r"<tr\b[^>]*>([\s\S]*?)</tr>", raw, flags=re.I):
            th_m = re.search(r"<th\b[^>]*>([\s\S]*?)</th>", row_html, flags=re.I)
            td_m = re.search(r"<td\b[^>]*>([\s\S]*?)</td>", row_html, flags=re.I)
            if not th_m or not td_m:
                continue
            jp_name = strip_tags(th_m.group(1))
            en_name = key_to_en.get(jp_name)
            if not en_name:
                continue
            td_txt = strip_tags(td_m.group(1))
            st = infer_status(td_txt)
            hrs = extract_hours(td_txt)
            found[en_name] = {"name": en_name, "status": st, "hours": hrs}
        if found:
            lifts = [found.get(en, {"name": en, "status": "closed", "hours": "--:--"}) for _, en in jp_map]
            return {"source": url, "areas": [{"area": "Madarao Mountain", "lifts": lifts}]}
    except Exception:
        pass
    return {"source": url, "areas": [{"area": "Madarao Mountain", "lifts": [{"name": en, "status": "closed", "hours": "--:--"} for _, en in jp_map]}]}


def parse_appi():
    url = JP_SOURCES["appi"]
    jp_map = {
        "安比ゴンドラ": "Appi Gondola",
        "セントラルクワッド": "Central Quad",
        "セントラル第2リフト": "Central Lift #2",
        "セントラル第3リフト": "Central Lift #3",
        "セントラル第5リフト": "Central Lift #5",
        "ザイラークワッド": "Sailer Quad",
        "ビスタクワッド": "Vista Quad",
        "ザイラー第2リフト": "Sailer Lift #2",
    }
    fallback_names = ["Appi Gondola", "Central Quad", "Central Lift #2", "Central Lift #3", "Sailer Quad", "Vista Quad"]
    try:
        raw = re.sub(r"<!--[\s\S]*?-->", "", fetch_html(url))
        ul_m = re.search(r'<ul class="lift-list">([\s\S]*?)</ul>', raw, flags=re.I)
        if ul_m:
            lifts = []
            for li_html in re.findall(r"<li\b[^>]*>([\s\S]*?)</li>", ul_m.group(1), flags=re.I):
                divs = re.findall(r"<div\b[^>]*>([\s\S]*?)</div>", li_html, flags=re.I)
                if len(divs) < 2:
                    continue
                jp_name = strip_tags(divs[0])
                en_name = jp_map.get(jp_name)
                if not en_name:
                    continue
                st_raw = divs[1]
                st_txt = strip_tags(st_raw)
                st_low = st_raw.lower()
                if 'class="operating"' in st_low or "●" in st_txt or "運行中" in st_txt:
                    st = "open"
                elif 'class="standby"' in st_low or "△" in st_txt or "運行予定" in st_txt:
                    st = "standby"
                else:
                    st = "closed"
                lifts.append({"name": en_name, "status": st, "hours": "--:--"})
            if lifts:
                return {"source": url, "areas": [{"area": "APPI Resort", "lifts": lifts}]}
    except Exception:
        pass
    return {"source": url, "areas": [{"area": "APPI Resort", "lifts": [{"name": nm, "status": "closed", "hours": "--:--"} for nm in fallback_names]}]}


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
    num_map = {
        "1": "Zao Ropeway Sanroku",
        "2": "Zao Ropeway Sancho",
        "3": "Zao Chuo Ropeway",
        "4": "Zao Sky Cable",
        "5": "Onsen #1 Pair",
        "6": "Onsen #2 Quad",
        "7": "Onsen #3 Parallel",
        "8": "Tatsuyama Pair",
        "12": "Chuo #2 Pair",
        "14": "Chuo #1 Pair",
        "16": "Katakai Triple",
        "17": "Paradise Pair",
        "20": "Shobunuma #2 Pair",
        "22": "Utopia #2 Pair",
        "23": "Yokokura Pair",
        "27": "Astoria #2 Pair",
        "28": "Astoria #3 Pair",
        "29": "Sunrise Pair",
        "30": "Nakamori #2 Pair",
        "31": "Nakamori #1 Triple",
        "32": "Kokutai Pair",
        "33": "Mikaeri Pair",
        "35": "Diamond #2 Pair",
        "37": "Onsen #4 Quad",
        "38": "Omori Quattro",
        "39": "Kurohime #1 Quattro",
    }
    try:
        raw = fetch_html(url)
        m = re.search(r"ropewayData\s*=\s*(\[[\s\S]*?\]);", raw)
        if m:
            items = json.loads(m.group(1))
            ropeways, chairs = [], []
            for it in items:
                no = str(it.get("ropeway_number") or "").strip()
                nm = num_map.get(no) or (it.get("name") or "").strip()
                if not nm:
                    continue
                st_raw = (it.get("status") or "").strip()
                if any(k in st_raw for k in ("平常運転", "運行中", "営業中")):
                    st = "open"
                elif any(k in st_raw for k in ("見合わせ", "減速", "準備", "待機", "一部")):
                    st = "standby"
                else:
                    st = "closed"
                ot = (it.get("open_time") or "").strip()[:5]
                ct = (it.get("close_time") or "").strip()[:5]
                hrs = extract_hours(f"{ot}-{ct}") if (ot and ct) else "--:--"
                entry = {"name": nm, "status": st, "hours": hrs}
                if no in ("1", "2", "3", "4"):
                    ropeways.append(entry)
                else:
                    chairs.append(entry)
            areas = []
            if ropeways:
                areas.append({"area": "纜車 Ropeways & Cable", "lifts": ropeways})
            if chairs:
                areas.append({"area": "吊椅 Chairlifts", "lifts": chairs})
            if areas:
                return {"source": url, "areas": areas}
    except Exception:
        pass
    return {"source": url, "areas": [{"area": "Zao Onsen", "lifts": [{"name": nm, "status": "closed", "hours": "--:--"} for nm in list(num_map.values())[:12]]}]}


def parse_yunding():
    lifts = [
        {"name": "1索 (Lift 1)", "status": "unknown", "hours": "--:--"},
        {"name": "3索 (Lift 3)", "status": "unknown", "hours": "--:--"},
        {"name": "5索 (Lift 5)", "status": "unknown", "hours": "--:--"},
        {"name": "6索 (Lift 6)", "status": "unknown", "hours": "--:--"},
        {"name": "8索 (Lift 8)", "status": "unknown", "hours": "--:--"},
        {"name": "22索 (Lift 22)", "status": "unknown", "hours": "--:--"},
    ]
    return {"source": JP_SOURCES["yunding"], "noLiveApi": True, "areas": [{"area": "崇禮雲頂 Yunding", "lifts": lifts}]}


def parse_beidahu():
    # Official lift list (beidahu.com/about/6.html + newer M/O/A/大G); no public real-time API (daily status is WeChat Mini Program only)
    lifts = [
        {"name": "A索 (A Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "B索 (B Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "C索 (C Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "D索 (D Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "E索 (E Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "G索 (G Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "大G索 (Big G)", "status": "unknown", "hours": "--:--"},
        {"name": "H索 (H Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "J索 (J Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "K索 (K Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "M索 (M Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "O索 (O Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "UU索 (UU Cable)", "status": "unknown", "hours": "--:--"},
        {"name": "5索 (Lift 5)", "status": "unknown", "hours": "--:--"},
    ]
    return {"source": JP_SOURCES["beidahu"], "noLiveApi": True, "areas": [{"area": "吉林北大湖 Beidahu", "lifts": lifts}]}


def parse_songhua():
    lifts = [
        {"name": "A索 (A Gondola)", "status": "unknown", "hours": "--:--"},
        {"name": "B索 (B Chair)", "status": "unknown", "hours": "--:--"},
        {"name": "C索 (C Chair)", "status": "unknown", "hours": "--:--"},
        {"name": "D索 (D Chair)", "status": "unknown", "hours": "--:--"},
        {"name": "F索 (F Chair)", "status": "unknown", "hours": "--:--"},
        {"name": "G索 (G Chair)", "status": "unknown", "hours": "--:--"},
        {"name": "H索 (H Cable)", "status": "unknown", "hours": "--:--"},
    ]
    return {"source": JP_SOURCES["songhua"], "noLiveApi": True, "areas": [{"area": "吉林松花湖 Songhua", "lifts": lifts}]}


def parse_yongpyong():
    url = JP_SOURCES["yongpyong"]
    lift_map = [
        ("Rainbow Gondola", ["Rainbow Paradise", "Cable Car Ticket Office"]),
        ("Rainbow", ["Rainbow 1", "Rainbow 2", "Rainbow 3", "Rainbow 4"]),
        ("Gold", ["Gold Paradise", "Gold Fantastic", "Gold Valley"]),
        ("New Gold", ["New Gold"]),
        ("Red", ["Red", "Red Paradise"]),
        ("New Red", ["New Red"]),
        ("Silver", ["Silver", "Silver Paradise"]),
        ("Green", ["Green"]),
        ("Mega Green", ["Mega Green"]),
        ("Blue", ["Blue"]),
        ("Pink", ["Pink"]),
        ("Bridge", ["Red : Gold Bridge"]),
        ("Yellow", ["Yellow"]),
        ("New Yellow", ["New Yellow"]),
    ]
    try:
        lines = html_to_lines(fetch_html(url))
        # Parse each slope/ticket office row: name followed by 1..4 OPEN/CLOSE tokens
        status_by_row = {}
        for i, ln in enumerate(lines):
            key = ln.strip()
            if not key or key.upper() in ("OPEN", "CLOSE"):
                continue
            vals = []
            for j in range(i + 1, min(len(lines), i + 5)):
                v = lines[j].strip().upper()
                if v in ("OPEN", "CLOSE"):
                    vals.append(v)
                else:
                    break
            if vals:
                status_by_row[key.lower()] = vals
        if status_by_row:
            lifts = []
            for nm, row_keys in lift_map:
                is_open = False
                has_evening = False
                for rk in row_keys:
                    vals = status_by_row.get(rk.lower(), [])
                    if "OPEN" in vals:
                        is_open = True
                        if len(vals) >= 3 and vals[2] == "OPEN":
                            has_evening = True
                if nm == "Rainbow Gondola":
                    hrs = "09:00-16:00" if is_open else "--:--"
                else:
                    hrs = ("08:30-22:00" if has_evening else "08:30-16:30") if is_open else "--:--"
                lifts.append({"name": nm, "status": "open" if is_open else "closed", "hours": hrs})
            return {"source": url, "areas": [{"area": "Mona Yongpyong", "lifts": lifts}]}
    except Exception:
        pass
    return parse_with_fallback("yongpyong", "Mona Yongpyong", [x[0] for x in lift_map])


def parse_yokoteyama():
    _, yoko_areas = _fetch_shiga_all()
    return {"source": JP_SOURCES["yokoteyama"], "areas": copy.deepcopy(yoko_areas)}


def parse_zermatt():
    url = JP_SOURCES["zermatt"]
    tabs = [
        ("3000416", "Matterhorn Glacier Paradise (CH)"),
        ("3000415", "Sunnegga – Rothorn (CH)"),
        ("3000412", "Gornergrat (CH)"),
        ("3000414", "Breuil-Cervinia (IT)"),
        ("3000413", "Valtournenche (IT)"),
    ]
    areas = []
    for tid, label in tabs:
        try:
            ep = f"https://www.matterhornparadise.ch/en/facility-tab?tab={tid}&date="
            h = json.loads(fetch_html(ep)).get("html", "")
            if 'id="lifts"' not in h:
                continue
            sec = h.split('id="lifts"', 1)[1].split("</section>", 1)[0]
            items = sec.split("facilities-collapse-item__header d-none d-md-grid")[1:]
            lifts = []
            for it in items:
                chunk = it.split("facilities-collapse-item__header--compact", 1)[0]
                nm_m = re.search(r'facilities-collapse-item__name">([^<]+)<', chunk)
                if not nm_m:
                    continue
                nm = html.unescape(nm_m.group(1)).strip()
                st_m = re.search(r'facilities-collapse-item__text">([^<]+)<', chunk)
                st_raw = st_m.group(1).strip().lower() if st_m else "closed"
                if st_raw == "open":
                    st = "open"
                elif any(k in st_raw for k in ("preparation", "standby", "wind", "delay", "wait")):
                    st = "standby"
                else:
                    st = "closed"
                hr_m = re.search(r"(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})", chunk)
                hrs = re.sub(r"\s+", "", hr_m.group(1)) if hr_m else "--:--"
                lifts.append({"name": nm, "status": st, "hours": hrs})
            if lifts:
                areas.append({"area": label, "lifts": lifts})
        except Exception:
            continue
    if areas:
        return {"source": url, "areas": areas}
    return {"source": url, "noLiveApi": True, "areas": []}


def parse_stmoritz():
    url = JP_SOURCES["stmoritz"]
    corviglia_names = [
        ("St.Moritz-Chantarella", ["st. moritz dorf-chantarella", "st. moritz-chantarella", "dorf-chantarella"]),
        ("Chantarella–Corviglia", ["chantarella-corviglia", "chantarella–corviglia"]),
        ("Corviglia-Piz Nair", ["corviglia-piz nair", "piz nair"]),
        ("Signalbahn", ["st. moritz bad-signal", "signalbahn", "signal"]),
        ("Celerina - Marguns", ["celerina-marguns", "celerina - marguns"]),
        ("Marguns-Corviglia", ["marguns-corviglia"]),
        ("Trais Fluors", ["trais fluors"]),
        ("Glüna", ["glüna", "gluna"]),
        ("Fuorcla Grischa", ["fuorcla grischa"]),
        ("Lej da la Pêsch", ["lej da la pêsch", "lej da la pesch"]),
        ("Plateau Nair", ["plateau nair"]),
        ("Alp Giop", ["alp giop"]),
        ("FIS", ["fis"]),
        ("Salastrains", ["salastrains"]),
        ("Randolins-Munt da San Murezzan", ["munt da san murezzan", "randolins-munt"]),
        ("Suvretta", ["suvretta"]),
        ("Suvretta - Randolins", ["suvretta-randolins", "suvretta - randolins"]),
        ("Saas Runzöl", ["sass runzöl", "sass runzol", "saas runzöl", "saas runzol"]),
        ("Provulèr", ["provulèr", "provuler", "quartas"]),
        ("Tschainas", ["tschainas"]),
        ("Ponylift Marguns", ["marguns conveyor belt", "ponylift marguns"]),
    ]
    try:
        raw = fetch_html(url).replace(r'\"', '"')
        # Parse Next.js embedded live lift objects (only entries with liftId, excluding slopes)
        live = {}
        pat = re.compile(
            r'"title":"([^"]{2,80})"[^{}]{0,160}?"liveStatus":"([A-Z_]+)"[^{}]{0,120}?"liftId":"[^"]+"'
            r'(?:[^{}]{0,160}?"liveFirstAscent":"(\d{1,2}:\d{2}))?'
            r'(?:[^{}]{0,200}?"liveLastAscent":"(\d{1,2}:\d{2}))?'
        )
        for m in pat.finditer(raw):
            nm_l = m.group(1).strip().lower()
            st_raw = m.group(2).upper()
            st = "open" if st_raw == "OPEN" else "standby" if st_raw in ("PREPARATION", "WIND", "STANDBY") else "closed"
            first_t = m.group(3)
            last_t = m.group(4) or "16:30"
            hrs = f"{first_t}-{last_t}" if (st == "open" and first_t) else ("08:30-16:30" if st == "open" else "--:--")
            live[nm_l] = (st, hrs)
        if live:
            lifts = []
            for disp, aliases in corviglia_names:
                st, hrs = "closed", "--:--"
                for al in aliases:
                    if al in live:
                        st, hrs = live[al]
                        break
                else:
                    for k, v in live.items():
                        if disp == "Suvretta" and "randolins" in k:
                            continue
                        if any(al in k for al in aliases):
                            st, hrs = v
                            break
                lifts.append({"name": disp, "status": st, "hours": hrs})
            return {"source": url, "areas": [{"area": "Corviglia", "lifts": lifts}]}
    except Exception:
        pass
    return {
        "source": url,
        "noLiveApi": True,
        "areas": [{"area": "Corviglia", "lifts": [{"name": n, "status": "unknown", "hours": "--:--"} for n, _ in corviglia_names]}],
    }


def parse_lumiplan(station, area_rules, source_url):
    ep = f"https://bulletinv3.lumiplan.pro/bulletin.php?station={station}&region=alpes&pays=france&lang=en"
    try:
        h = fetch_html(ep)
        if "bloc_pistes_remontees" not in h:
            return {"source": source_url, "noLiveApi": True, "areas": []}
        body = h.split("bloc_pistes_remontees", 1)[1]
        cards = body.split('<div class="meteo_card">')[1:]
        areas = []
        for c in cards:
            titles = [html.unescape(x).strip() for x in re.findall(r'bloc_title_text">([^<]+)<', c)]
            raw_l = " ".join(titles).strip().lower()
            matched_label = None
            for kw, label in area_rules:
                if kw in raw_l:
                    matched_label = label
                    break
            if not matched_label or '<div class="title">Lifts</div>' not in c:
                continue
            lifts_part = c.split('<div class="title">Lifts</div>', 1)[1].split('<div class="POI_title">', 1)[0]
            items = lifts_part.split('<div class="POI_info">')[1:]
            lifts = []
            for it in items:
                nm_m = re.search(r'<span class="nom">([^<]+)<', it)
                if not nm_m:
                    continue
                nm = html.unescape(nm_m.group(1)).strip()
                nm_clean = re.sub(r"^(?:TSD\d*|TSF\d*|TS\d*|TC\d*|TPH|TK|TMX|TB|TR|Tapis)\s+", "", nm, flags=re.I).strip() or nm
                nm_clean = nm_clean.title() if nm_clean.isupper() else nm_clean
                st_m = re.search(r'image/etats/([^"\']+)\.svg', it)
                st_code = st_m.group(1).lower() if st_m else ""
                if "opened" in st_code or st_code.endswith("_open"):
                    st = "open"
                elif any(k in st_code for k in ("scheduled", "prevision", "wait", "delay")):
                    st = "standby"
                else:
                    st = "closed"
                lifts.append({"name": nm_clean, "status": st, "hours": "09:00-16:30" if st == "open" else "--:--"})
            if lifts:
                areas.append({"area": matched_label, "lifts": lifts})
        if areas:
            return {"source": source_url, "areas": areas}
    except Exception:
        pass
    return {"source": source_url, "noLiveApi": True, "areas": []}


def parse_chamonix():
    return parse_lumiplan(
        "chamonix",
        [
            ("brevent", "Brévent"),
            ("flegere", "Flégère"),
            ("grands montets", "Grands Montets"),
            ("balme", "Domaine de Balme"),
            ("les houches", "Les Houches"),
        ],
        JP_SOURCES["chamonix"],
    )


def parse_megeve():
    res = parse_lumiplan(
        "megeve",
        [
            ("rochebrune", "Rochebrune"),
            ("mont d'arbois", "Mont d'Arbois"),
            ("saint-gervais", "Saint-Gervais"),
            ("portes du mont-blanc", "Portes du Mont-Blanc"),
        ],
        JP_SOURCES["megeve"],
    )
    # Early-season Lumiplan may omit mid-winter lifts like Princesse & Mont Joly; keep them visible as closed until live
    for ar in res.get("areas", []):
        existing = {l["name"].lower() for l in ar["lifts"]}
        if ar["area"] == "Mont d'Arbois" and "princesse" not in existing:
            ar["lifts"].append({"name": "Princesse", "status": "closed", "hours": "--:--"})
        elif ar["area"] == "Saint-Gervais" and "mont joly" not in existing:
            ar["lifts"].append({"name": "Mont Joly", "status": "closed", "hours": "--:--"})
    return res


def parse_ischgl():
    url = JP_SOURCES["ischgl"]
    name_aliases = {
        "Double-decker aerial tramway": "Twinliner",
        "Luftseilbahn": "Luftseilbahn Samnaun",
        "Alp Trider Sattelbahn": "Alp Trida Sattelbahn",
        "Milolift (Übungslift)": "Milolift",
    }
    try:
        raw = fetch_html(url)
        blocks = re.findall(
            r'facilities-accordion-item__status-icon--([a-z0-9-]+).*?'
            r'facilities-accordion-grid__typ.*?<span>([^<]*)</span>.*?'
            r'facilities-accordion-grid__name.*?<h5[^>]*>([^<]+)</h5>',
            raw,
            re.S,
        )
        at_lifts, ch_lifts = [], []
        seen = set()
        for st_raw, code_raw, name_raw in blocks:
            code = html.unescape(code_raw).strip()
            nm = html.unescape(name_raw).strip()
            nm = name_aliases.get(nm, nm)
            if not nm or nm.lower() in seen:
                continue
            seen.add(nm.lower())
            st_l = st_raw.lower()
            st = "open" if "open" in st_l else "standby" if any(k in st_l for k in ("wait", "prep", "wind", "delay")) else "closed"
            hrs = "08:30-16:00" if st == "open" else "--:--"
            entry = {"name": nm, "status": st, "hours": hrs}
            if code and code[0].upper() in ("L", "M", "N", "O", "P"):
                ch_lifts.append(entry)
            else:
                at_lifts.append(entry)
        areas = []
        if at_lifts:
            areas.append({"area": "Ischgl (AT)", "lifts": at_lifts})
        if ch_lifts:
            areas.append({"area": "Samnaun (CH)", "lifts": ch_lifts})
        if areas:
            return {"source": url, "areas": areas}
    except Exception:
        pass
    return {"source": url, "noLiveApi": True, "areas": []}


def parse_kitzbuehel():
    url = JP_SOURCES["kitzbuehel"]
    try:
        raw = fetch_html(url)
        sec = raw.split('<div class="lifts">', 1)[1].split('<div class="pists">', 1)[0]
        m_all = re.search(r'<div class="data all">(.*?)</div>\s*</div>', sec, re.S)
        block = m_all.group(1) if m_all else sec
        items = re.findall(
            r'<div class="state (state\d+)"></div><div class="name ([^"]+)">([^<]+)</div>',
            block,
        )
        buckets = {
            "Hahnenkamm · Kirchberg": [],
            "Pengelstein · 3S": [],
            "Jochberg · Resterhöhe": [],
            "Kitzbüheler Horn": [],
        }
        seen = set()
        for st_cls, _typ, raw_nm in items:
            full_nm = html.unescape(raw_nm).strip()
            m_code = re.match(r"^([A-H])(\d+)\s+(.+)$", full_nm)
            if not m_code:
                continue
            letter = m_code.group(1).upper()
            nm = m_code.group(3).strip()
            # Normalize a few display names to match OSM 3D map features 1-to-1
            nm = nm.replace("3S-Bahn", "3S Bahn").replace("Panoramabahn I", "Panoramabahn Kitzbüheler Alpen I").replace("Panoramabahn II", "Panoramabahn Kitzbüheler Alpen II")
            if nm.lower() in seen:
                continue
            seen.add(nm.lower())
            st = "open" if st_cls == "state1" else "standby" if st_cls == "state3" else "closed"
            hrs = "08:30-16:00" if st == "open" else "--:--"
            entry = {"name": nm, "status": st, "hours": hrs}
            if letter in ("A", "B", "C"):
                buckets["Hahnenkamm · Kirchberg"].append(entry)
            elif letter in ("D", "E"):
                buckets["Pengelstein · 3S"].append(entry)
            elif letter in ("F", "G"):
                buckets["Jochberg · Resterhöhe"].append(entry)
            else:
                buckets["Kitzbüheler Horn"].append(entry)
        areas = [{"area": k, "lifts": v} for k, v in buckets.items() if v]
        if areas:
            return {"source": "https://www.kitzbuehel.com/en/live/", "areas": areas}
    except Exception:
        pass
    return {"source": "https://www.kitzbuehel.com/en/live/", "noLiveApi": True, "areas": []}


def parse_dolomiti():
    url = JP_SOURCES["dolomiti"]
    # Map valgardena.it row-caption sections to the 4 Sella Ronda valleys
    section_map = [
        ("selva", "Val Gardena"),
        ("cristina", "Val Gardena"),
        ("ortisei", "Val Gardena"),
        ("corvara", "Alta Badia"),
        ("colfosco", "Alta Badia"),
        ("la villa", "Alta Badia"),
        ("san cassiano", "Alta Badia"),
        ("badia", "Alta Badia"),
        ("arabba", "Arabba · Marmolada"),
        ("marmolada", "Arabba · Marmolada"),
        ("canazei", "Val di Fassa"),
        ("campitello", "Val di Fassa"),
        ("alba", "Val di Fassa"),
    ]
    try:
        raw = fetch_html(url)
        parts = re.split(r'<div class="row row-caption[^>]*>\s*<div[^>]*>([^<]+)</div>', raw)
        buckets = {
            "Val Gardena": [],
            "Alta Badia": [],
            "Arabba · Marmolada": [],
            "Val di Fassa": [],
        }
        seen = set()
        for i in range(1, len(parts), 2):
            cap = html.unescape(parts[i]).strip().lower()
            blk = parts[i + 1] if i + 1 < len(parts) else ""
            valley = None
            for kw, v in section_map:
                if kw in cap:
                    valley = v
                    break
            if not valley:
                continue
            rows = re.findall(
                r'data-bs-title="(opened|closed|in preparation)[^"]*".*?cq-col-lgx-4 name">.*?<b>(?:<span[^>]*>)?([^<]+)',
                blk,
                re.S,
            )
            for st_raw, nm_raw in rows:
                nm = html.unescape(nm_raw).strip()
                if not nm or nm.lower() in ("3s cable car", "sellaronda") or nm.lower() in seen:
                    continue
                seen.add(nm.lower())
                st_l = st_raw.lower()
                st = "open" if "open" in st_l else "standby" if "prep" in st_l else "closed"
                hrs = "08:30-16:30" if st == "open" else "--:--"
                buckets[valley].append({"name": nm, "status": st, "hours": hrs})
        areas = [{"area": k, "lifts": v} for k, v in buckets.items() if v]
        if areas:
            return {"source": "https://www.dolomitisuperski.com/en/live-info/lifts", "areas": areas}
    except Exception:
        pass
    return {"source": "https://www.dolomitisuperski.com/en/live-info/lifts", "noLiveApi": True, "areas": []}


def parse_aosta():
    url = JP_SOURCES["aosta"]
    val_veny_names = {"val veny", "zerotta", "peindeint", "bertolini", "gabba", "plan de la gabba", "prato", "dzeleuna"}
    try:
        out = subprocess.check_output(
            [
                "curl", "-4", "-sS", "--max-time", "12", "-X", "POST",
                "https://www.courmayeur-montblanc.com/wp/wp-admin/admin-ajax.php",
                "-d", "action=get_live_data_lifts",
            ]
        )
        d = json.loads(out)
        checrouit, val_veny, skyway = [], [], []
        seen = set()
        for sec, by_type in (d.get("lifts", {}).get("list") or {}).items():
            for _lt, arr in (by_type or {}).items():
                for it in (arr or []):
                    nm = html.unescape((it.get("name") or "").strip())
                    if not nm or nm.lower() in seen:
                        continue
                    seen.add(nm.lower())
                    if nm == "Gabba":
                        nm = "Plan de la Gabba"
                    elif nm == "Aretu":
                        nm = "Aretù"
                    elif nm == "Tzaly":
                        nm = "Tizaly"
                    st_raw = (it.get("status") or "").lower()
                    st = "open" if st_raw == "open" or it.get("state") == 1 else "standby" if st_raw == "info" else "closed"
                    hrs = "08:45-16:45" if st == "open" else "--:--"
                    entry = {"name": nm, "status": st, "hours": hrs}
                    if "skyway" in sec.lower():
                        skyway.append(entry)
                    elif nm.lower() in val_veny_names:
                        val_veny.append(entry)
                    else:
                        checrouit.append(entry)
        areas = []
        if checrouit:
            areas.append({"area": "Plan Chécrouit", "lifts": checrouit})
        if val_veny:
            areas.append({"area": "Val Veny", "lifts": val_veny})
        if skyway:
            areas.append({"area": "Skyway Monte Bianco", "lifts": skyway})
        if areas:
            return {"source": url, "areas": areas}
    except Exception:
        pass
    return {"source": url, "noLiveApi": True, "areas": []}


JP_SNOW_ID_MAP = {
    "r0148": "niseko",
    "r0118": "furano",
    "r0331": "rusutsu",
    "r0274": "tomamu",
    "r0065": "teine",
    "r0226": "appi",
    "r0130": "shiga",
    "r0202": "madarao",
    "r0132": "suginohara",
}


def fetch_jp_snow_depths():
    depths = {}
    prefs = [10, 12, 15, 16, 19, 26, 29]

    def _one(pc):
        url = f"https://japan-skiguide.com/search/area/prefcd/{pc}/lang/tw/"
        try:
            out = subprocess.check_output(["curl", "-4", "-sS", "--max-time", "12", url]).decode("utf-8", "ignore")
            res = {}
            parts = re.split(r'href="/guide/htm/(r\d+)tws\.htm"', out)
            for i in range(1, len(parts), 2):
                gid, chunk = parts[i], parts[i + 1]
                rid = JP_SNOW_ID_MAP.get(gid)
                if not rid:
                    continue
                m = re.search(r'積雪深度</th><td>(\d+)\s*cm', chunk)
                if m and int(m.group(1)) > 0:
                    res[rid] = int(m.group(1))
            return res
        except Exception:
            return {}

    with ThreadPoolExecutor(max_workers=7) as ex:
        for res in ex.map(_one, prefs):
            depths.update(res)
    return depths


def _parse_hakubavalley_detail(rid, area_label):
    url = JP_SOURCES[rid]
    raw = fetch_html(url)
    lifts = []
    snow_cm = None
    in_lift_table = False
    for row_html in re.findall(r"<tr[^>]*>([\s\S]*?)</tr>", raw, flags=re.I):
        cols = [strip_tags(c) for c in re.findall(r"<t[dh][^>]*>([\s\S]*?)</t[dh]>", row_html, flags=re.I)]
        if not cols:
            continue
        first_low = cols[0].lower()
        if "snow depth" in first_low:
            in_lift_table = False
            continue
        if len(cols) >= 4 and cols[3].isdigit() and not in_lift_table:
            val = int(cols[3])
            if val > 0 and (snow_cm is None or val > snow_cm):
                snow_cm = val
            continue
        if first_low == "lift name":
            in_lift_table = True
            continue
        if in_lift_table:
            if first_low in ("lessons", "languages", "minimum age", "website", "phone", "meeting point", "email", "note", "level"):
                in_lift_table = False
                continue
            name = cols[0].strip()
            if not name or "（sunrise" in name.lower() or "（night" in name.lower():
                continue
            st_text = " ".join(cols[1:])
            st = "open" if "open" in st_text.lower() and "closed" not in st_text.lower() else infer_status(st_text)
            lifts.append({"name": name, "status": st, "hours": extract_hours(st_text)})
    res = {"source": url, "areas": [{"area": area_label, "lifts": lifts}] if lifts else []}
    if snow_cm is not None:
        res["snowSummitCm"] = snow_cm
    return res


def parse_jigatake():
    return _parse_hakubavalley_detail("jigatake", "Jigatake Snow Resort")

def parse_kashimayari():
    return _parse_hakubavalley_detail("kashimayari", "Kashimayari Snow Resort")

def parse_happo():
    return _parse_hakubavalley_detail("happo", "Hakuba Happo-One")


def parse_iwatake():
    return _parse_hakubavalley_detail("iwatake", "Hakuba Iwatake")


def parse_tsugaike():
    return _parse_hakubavalley_detail("tsugaike", "Tsugaike Mountain Resort")


def parse_norikura():
    return _parse_hakubavalley_detail("norikura", "Hakuba Norikura Onsen")


def parse_cortina():
    return _parse_hakubavalley_detail("cortina", "Hakuba Cortina")


def parse_goryu():
    url = JP_SOURCES["goryu"]
    areas = []
    snow_cm = None
    try:
        hv = _parse_hakubavalley_detail("goryu", "Goryu")
        snow_cm = hv.get("snowSummitCm")
    except Exception:
        hv = {"areas": []}
    try:
        alps_toomi = [
            l for l in fetch_yukiyama_lifts(230)
            if "sunrise ski" not in l["name"].lower() and "night ski" not in l["name"].lower()
        ]
        if alps_toomi:
            areas.append({"area": "Alps-daira & Toomi", "lifts": alps_toomi})
    except Exception:
        pass
    try:
        iimori = fetch_yukiyama_lifts(198)
        if iimori:
            areas.append({"area": "Iimori", "lifts": iimori})
    except Exception:
        pass
    if not areas:
        areas = hv.get("areas", [])
    res = {"source": url, "areas": areas}
    if snow_cm is not None:
        res["snowSummitCm"] = snow_cm
    return res


def parse_hakuba47():
    url = JP_SOURCES["hakuba47"]
    lifts = []
    snow_cm = None
    try:
        lifts = fetch_yukiyama_lifts(252)
    except Exception:
        pass
    try:
        hv = _parse_hakubavalley_detail("hakuba47", "Hakuba47") if "hakuba47" in JP_SOURCES else {}
        snow_cm = hv.get("snowSummitCm")
    except Exception:
        pass
    if snow_cm is None:
        try:
            raw_hv = fetch_html("https://www.hakubavalley.com/en/weather_en/detail_hakuba47_en/")
            m = re.search(r"Top\([^)]+\)</td>[\s\S]*?<td[^>]*>\s*(-?\d+)\s*</td>[\s\S]*?<td[^>]*>\s*(\d+)\s*</td>", raw_hv, flags=re.I)
            if m and int(m.group(2)) > 0:
                snow_cm = int(m.group(2))
        except Exception:
            pass
    res = {"source": url, "areas": [{"area": "Hakuba47", "lifts": lifts}] if lifts else []}
    if snow_cm is not None:
        res["snowSummitCm"] = snow_cm
    return res


def parse_bankei():
    url = JP_SOURCES["bankei"]
    raw = fetch_html(url)
    raw = re.sub(r"<!--[\s\S]*?-->", "", raw)
    m = re.search(r'<div[^>]*class=["\'][^"\']*lift01[^"\']*["\'][^>]*>([\s\S]*?)</table>', raw, flags=re.I)
    if not m:
        raise ValueError("Bankei lift01 table not found")
    parsed = {}
    for row in re.findall(r"<tr[^>]*>([\s\S]*?)</tr>", m.group(1), flags=re.I):
        cols = [strip_tags(c) for c in re.findall(r"<td[^>]*>([\s\S]*?)</td>", row, flags=re.I)]
        if len(cols) < 2 or not cols[0]:
            continue
        nm, hr_raw = cols[0].strip(), cols[1].strip()
        hm = re.search(r"(\d{1,2}):(\d{2})\s*[-–~〜～]\s*(\d{1,2}):(\d{2})", hr_raw)
        low = hr_raw.lower()
        if hm:
            hours = f"{int(hm.group(1)):02d}:{hm.group(2)}–{int(hm.group(3)):02d}:{hm.group(4)}"
            st = "standby" if any(k in low for k in ["減速", "見合", "待機", "slow", "delay", "standby"]) else "open"
        elif any(k in low for k in ["減速", "見合", "準備", "待機", "slow", "delay", "standby"]):
            hours = "--:--"
            st = "standby"
        else:
            hours = "--:--"
            st = "closed"
        parsed[nm.lower()] = {"name": nm, "status": st, "hours": hours}
    if not parsed:
        raise ValueError("Bankei lift01 table parsed empty")
    canonical = ["Orange Pair", "West Single", "West Pair", "East Pair", "Green Pair", "Center Triple"]
    lifts = [parsed.get(c.lower(), {"name": c, "status": "closed", "hours": "--:--"}) for c in canonical]
    return {"source": url, "areas": [{"area": "Bankei", "lifts": lifts}]}


def parse_asahidake():
    url = JP_SOURCES["asahidake"]
    raw = fetch_html(url)
    sm = re.search(r'class=["\']statusTxt["\'][^>]*>([\s\S]*?)</p>', raw, flags=re.I)
    if not sm:
        raise ValueError("Asahidake statusTxt not found")
    txt = strip_tags(sm.group(1)).lower()
    if any(k in txt for k in ["temporarily suspended", "standby", "delayed", "on hold"]):
        st = "standby"
    elif any(k in txt for k in ["suspended", "closed", "cancelled", "canceled", "out of service", "ended"]):
        st = "closed"
    elif any(k in txt for k in ["in service", "operating", "in operation", "normal", "open"]):
        st = "open"
    else:
        st = "unknown"

    def _to_24h(sel):
        m = re.search(rf'class=["\']{sel}["\'][^>]*>([\s\S]*?)</td>', raw, flags=re.I)
        if not m:
            return None
        tm = re.search(r"(\d{1,2}):(\d{2})\s*(am|pm)?", strip_tags(m.group(1)).lower())
        if not tm:
            return None
        hh, mm, ap = int(tm.group(1)), int(tm.group(2)), tm.group(3)
        if ap == "pm" and hh < 12:
            hh += 12
        elif ap == "am" and hh == 12:
            hh = 0
        return f"{hh:02d}:{mm:02d}"

    t1, t2 = _to_24h("firstTime"), _to_24h("lastTime")
    hours = f"{t1}–{t2}" if (t1 and t2) else "--:--"
    return {
        "source": url,
        "areas": [{"area": "Asahidake", "lifts": [{"name": "Asahidake Ropeway", "status": st, "hours": hours}]}],
    }


def parse_asarigawa():
    url = JP_SOURCES["asarigawa"]
    raw = fetch_html(url)
    blk = re.search(r'class=["\']asari-rift__content["\'][^>]*>([\s\S]*?)</div>\s*</div>', raw, flags=re.I)
    if not blk:
        raise ValueError("Asarigawa asari-rift__content not found")
    name_map = {
        "パープルリフト": "Purple Lift",
        "グリーンリフト": "Green Lift",
        "レッドリフト": "Red Lift",
        "イエローリフト": "Yellow Lift",
    }
    parsed = {}
    for item in re.findall(r'class=["\']asari-rift__item["\'][^>]*>([\s\S]*?)</div>', blk.group(1), flags=re.I):
        tm = re.search(r'class=["\']title["\'][^>]*>([\s\S]*?)</p>', item, flags=re.I)
        om = re.search(r'class=["\']open-close["\'][^>]*>([\s\S]*?)</p>', item, flags=re.I)
        if not tm or not om:
            continue
        ja_nm = strip_tags(tm.group(1))
        en_nm = name_map.get(ja_nm)
        if not en_nm:
            continue
        hr_raw = strip_tags(om.group(1))
        low = hr_raw.lower()
        hm = re.search(r"(\d{1,2}):(\d{2})\s*[-–~〜～]\s*(\d{1,2}):(\d{2})", hr_raw)
        if hm:
            hours = f"{int(hm.group(1)):02d}:{hm.group(2)}–{int(hm.group(3)):02d}:{hm.group(4)}"
            st = "standby" if any(k in low for k in ["減速", "見合", "待機", "slow", "delay", "standby"]) else "open"
        elif any(k in low for k in ["減速", "見合", "準備", "待機", "slow", "delay", "standby"]):
            hours, st = "--:--", "standby"
        else:
            hours, st = "--:--", "closed"
        parsed[en_nm] = {"name": en_nm, "status": st, "hours": hours}
    if not parsed:
        raise ValueError("Asarigawa lift items parsed empty")
    canonical = ["Yellow Lift", "Red Lift", "Green Lift", "Purple Lift"]
    lifts = [parsed.get(c, {"name": c, "status": "closed", "hours": "--:--"}) for c in canonical]
    return {"source": url, "areas": [{"area": "Asarigawa", "lifts": lifts}]}


def parse_tenguyama():
    url = JP_SOURCES["tenguyama"]
    raw = fetch_html(url)
    items = re.findall(r'p-page-top-info-todays-status-list__item["\'][^>]*>([\s\S]*?)</li>', raw, flags=re.I)
    if not items:
        raise ValueError("Tenguyama status list not found")
    name_map = {
        "ropeway": "Sightseeing Ropeway",
        "pair lift": "Panorama Pair Lift",
        "family lift": "Summit Family Lift",
    }
    parsed = {}
    for item in items:
        nm_m = re.search(r'p-page-top-info-todays-status-list__name["\'][^>]*>([\s\S]*?)</p>', item, flags=re.I)
        lb_m = re.search(r'p-page-top-info-todays-status-list-status__label["\'][^>]*>([\s\S]*?)</span>', item, flags=re.I)
        hr_m = re.search(r'p-page-top-info-todays-status-list-status__hours["\'][^>]*>([\s\S]*?)</span>', item, flags=re.I)
        if not nm_m or not lb_m:
            continue
        key = strip_tags(nm_m.group(1)).lower()
        en_nm = name_map.get(key)
        if not en_nm:
            continue
        lbl = strip_tags(lb_m.group(1)).lower()
        if any(k in lbl for k in ["standby", "suspended due", "delay", "slow", "prepar"]):
            st = "standby"
        elif any(k in lbl for k in ["in operation", "operating", "open"]):
            st = "open"
        else:
            st = "closed"
        hours = "--:--"
        if hr_m:
            hm = re.search(r"(\d{1,2}):(\d{2})\s*[-–~〜～]\s*(\d{1,2}):(\d{2})", strip_tags(hr_m.group(1)))
            if hm:
                hours = f"{int(hm.group(1)):02d}:{hm.group(2)}–{int(hm.group(3)):02d}:{hm.group(4)}"
        parsed[en_nm] = {"name": en_nm, "status": st, "hours": hours}
    if not parsed:
        raise ValueError("Tenguyama status items parsed empty")
    canonical = ["Sightseeing Ropeway", "Panorama Pair Lift", "Summit Family Lift"]
    lifts = [parsed.get(c, {"name": c, "status": "closed", "hours": "--:--"}) for c in canonical]
    return {"source": url, "areas": [{"area": "Tenguyama", "lifts": lifts}]}


HEARTBEAT_MINUTES = 180


def should_write_lift_status(ordered_resorts, prev_resorts, prev_updated_at, now_jst, heartbeat_minutes=HEARTBEAT_MINUTES):
    data_changed = ordered_resorts != prev_resorts
    elapsed_min = None
    if prev_updated_at:
        try:
            prev_dt = datetime.strptime(prev_updated_at.strip(), "%Y-%m-%d %H:%M JST").replace(tzinfo=JST)
            elapsed_min = (now_jst - prev_dt).total_seconds() / 60.0
        except Exception:
            elapsed_min = None
    heartbeat_due = (elapsed_min is None) or (elapsed_min >= heartbeat_minutes)
    if data_changed:
        return True, "data changed", elapsed_min
    if heartbeat_due:
        return True, "3h heartbeat", elapsed_min
    return False, "unchanged", elapsed_min


def main():
    prev_resorts = {}
    prev_updated_at = ""
    try:
        with open("lift-status.json", "r", encoding="utf-8") as pf:
            prev_payload = json.load(pf)
            prev_resorts = prev_payload.get("resorts", {})
            prev_updated_at = prev_payload.get("updatedAt", "")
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
        ("bankei", parse_bankei),
        ("tenguyama", parse_tenguyama),
        ("asarigawa", parse_asarigawa),
        ("asahidake", parse_asahidake),
        ("kurodake", parse_kurodake),
        ("tomamu", parse_tomamu),
        ("mtt", parse_mtt),
        ("nekoma", parse_nekoma),
        ("shiga", parse_shiga),
        ("yokoteyama", parse_yokoteyama),
        ("appi", parse_appi),
        ("zao", parse_zao),
        ("arai", parse_arai),
        ("suginohara", parse_suginohara),
        ("madarao", parse_madarao),
        ("jigatake", parse_jigatake),
        ("kashimayari", parse_kashimayari),
        ("happo", parse_happo),
        ("goryu", parse_goryu),
        ("hakuba47", parse_hakuba47),
        ("iwatake", parse_iwatake),
        ("tsugaike", parse_tsugaike),
        ("cortina", parse_cortina),
        ("norikura", parse_norikura),
        ("yunding", parse_yunding),
        ("beidahu", parse_beidahu),
        ("songhua", parse_songhua),
        ("yongpyong", parse_yongpyong),
        ("zermatt", parse_zermatt),
        ("stmoritz", parse_stmoritz),
        ("chamonix", parse_chamonix),
        ("megeve", parse_megeve),
        ("ischgl", parse_ischgl),
        ("kitzbuehel", parse_kitzbuehel),
        ("dolomiti", parse_dolomiti),
        ("aosta", parse_aosta),
    ]
    def _run_one(rid, fn):
        try:
            res = fn()
            cleaned, dropped = sanitize_areas(rid, res.get("areas"))
            if cleaned:
                res = dict(res)
                res["areas"] = cleaned
                res.pop("stale", None)
                total = sum(len(a["lifts"]) for a in res["areas"])
                opened = sum(1 for a in res["areas"] for l in a["lifts"] if l["status"] == "open")
                suffix = f" (dropped {dropped})" if dropped > 0 else ""
                return rid, res, f"✅ {rid}: {opened}/{total} open ({len(res['areas'])} areas){suffix}"
            if prev_resorts.get(rid, {}).get("areas"):
                fallback = copy.deepcopy(prev_resorts[rid])
                fallback["stale"] = True
                return rid, fallback, f"⚠️ {rid} returned empty/invalid, keeping previous areas (stale)"
            return rid, {"source": JP_SOURCES[rid], "areas": [], "stale": True}, f"⚠️ {rid} returned empty (stale)"
        except Exception as e:
            if prev_resorts.get(rid, {}).get("areas"):
                fallback = copy.deepcopy(prev_resorts[rid])
                fallback["stale"] = True
            else:
                fallback = {"source": JP_SOURCES[rid], "areas": [], "stale": True}
            return rid, fallback, f"⚠️ {rid} failed: {e} (stale)"

    with ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(_run_one, rid, fn): rid for rid, fn in parsers}
        for fut in as_completed(futs):
            rid, res, msg = fut.result()
            resorts[rid] = res
            print(msg)

    for rid, url in JP_SOURCES.items():
        if rid not in resorts:
            resorts[rid] = copy.deepcopy(prev_resorts[rid]) if rid in prev_resorts else {"source": url, "areas": []}
        if not resorts[rid].get("areas"):
            fb = fallback_from_piste_json(rid)
            if fb:
                resorts[rid]["areas"] = fb

    for info in resorts.values():
        for a in info.get("areas", []):
            for l in a.get("lifts", []):
                l["name"] = normalize_lift_name(l.get("name", ""))

    jp_depths = fetch_jp_snow_depths()
    if jp_depths:
        for rid, cm in jp_depths.items():
            if rid in resorts and "snowSummitCm" not in resorts[rid]:
                resorts[rid]["snowSummitCm"] = cm
    else:
        for rid, info in resorts.items():
            if "snowSummitCm" not in info and "snowSummitCm" in prev_resorts.get(rid, {}):
                info["snowSummitCm"] = prev_resorts[rid]["snowSummitCm"]

    ordered_resorts = {k: resorts[k] for k in sorted(resorts.keys())}
    now_jst = datetime.now(JST)
    should_write, reason, elapsed_min = should_write_lift_status(ordered_resorts, prev_resorts, prev_updated_at, now_jst)
    if not should_write:
        print(f"⏭️ No lift/snow changes since {prev_updated_at} ({elapsed_min:.0f}m ago < {HEARTBEAT_MINUTES}m heartbeat); skipping lift-status.json update.")
        return

    payload = {
        "updatedAt": now_jst.strftime("%Y-%m-%d %H:%M JST"),
        "resorts": ordered_resorts,
    }
    with open("lift-status.json", "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
    print(f"Saved lift-status.json ({len(ordered_resorts)} resorts, reason={reason}) at {payload['updatedAt']}")


if __name__ == "__main__":
    main()
