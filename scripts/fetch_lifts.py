import json, re, html, urllib.request
from datetime import datetime, timezone, timedelta

URL = "https://www.niseko.ne.jp/en/niseko-lift-status/"
JST = timezone(timedelta(hours=9))

def fetch_niseko():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 SkiButler/1.0"})
    raw = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", errors="ignore")

    area_defs = [
        ("Annupuri", r"ANNUPURI\s+LIVE\s+LIFT\s+STATUS"),
        ("Niseko Village", r"NISEKO\s+VILLAGE\s+LIVE\s+LIFT\s+STATUS"),
        ("Grand Hirafu", r"GRAND\s+HIRAFU\s+LIVE\s+LIFT\s+STATUS"),
        ("Hanazono", r"HANAZONO\s+LIVE\s+LIFT\s+STATUS"),
    ]
    positions = []
    for name, pat in area_defs:
        m = re.search(pat, raw, re.I)
        if m:
            positions.append((m.start(), name))
    positions.sort()

    areas = []
    for idx, (start, name) in enumerate(positions):
        end = positions[idx + 1][0] if idx + 1 < len(positions) else start + 30000
        chunk = raw[start:end]
        table_m = re.search(r"<table[\s\S]*?</table>", chunk, re.I)
        if not table_m:
            continue
        rows = re.findall(r"<tr[\s\S]*?</tr>", table_m.group(0), re.I)
        lifts = []
        for tr in rows[1:]:
            tds = re.findall(r"<td[\s\S]*?</td>", tr, re.I)
            if len(tds) < 3:
                continue
            lift_name = html.unescape(re.sub(r"<[^>]+>", " ", tds[0])).strip()
            lift_name = re.sub(r"\s+", " ", lift_name)
            if not lift_name or "LIFT NAME" in lift_name.upper():
                continue
            status_raw = tds[2] + " " + (tds[3] if len(tds) > 3 else "")
            status_txt = html.unescape(re.sub(r"<[^>]+>", " ", status_raw)).strip()
            hours_m = re.search(r"\d{1,2}:\d{2}\s*[〜~\-–]\s*\d{1,2}:\d{2}", status_txt)
            hours = hours_m.group(0) if hours_m else "--:--"

            low = status_raw.lower()
            if "suspend" in low or "closed" in low or "stop" in low:
                st = "closed"
            elif "standby" in low or "delay" in low or "slow" in low or "hold" in low:
                st = "standby"
            elif "operating" in low or "open" in low or hours != "--:--":
                st = "open"
            else:
                st = "closed"

            lifts.append({"name": lift_name, "status": st, "hours": hours})
        if lifts:
            areas.append({"area": name, "lifts": lifts})

    return {
        "updatedAt": datetime.now(JST).strftime("%Y-%m-%d %H:%M JST"),
        "resorts": {
            "niseko": {
                "source": URL,
                "areas": areas
            }
        }
    }

if __name__ == "__main__":
    data = fetch_niseko()
    with open("lift-status.json", "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    total = sum(len(a["lifts"]) for a in data["resorts"]["niseko"]["areas"])
    opened = sum(1 for a in data["resorts"]["niseko"]["areas"] for l in a["lifts"] if l["status"] == "open")
    print(f"✅ 已更新 lift-status.json（Niseko United：{opened}/{total} 條纜車運行中）")
