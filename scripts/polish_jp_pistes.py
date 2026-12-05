#!/usr/bin/env python3
"""
Precision topology & geometry polisher for all 20 Japanese resort GeoJSON files (covering all 21 JP resorts):
1. Trim sharp terminal Z-hooks (>96 deg snap-backs in the first/last 2 vertices < 80m) & T-junction dead overshoots (< 45m).
2. Unify inconsistent bilingual/English OSM names on connected courses (e.g. 'Shirakaba' <-> '白樺コース, Shirakaba')
   and restore missing names on main course branches (e.g. Niseko Hirafu upper Alpen branch).
3. Propagate course names onto smooth same-level unnamed runout continuations (e.g. Kogen -> King Gondola base).
4. Prune dead-end unnamed village/parking twigs & tiny unnamed base loops (< 185m in well-named resorts).
5. Snap near-miss endpoints (0.5m < d <= 38m) cleanly onto lift stations or adjacent pistes (eliminating floating gaps).
6. Stitch continuous same-name, same-level segments into clean single LineStrings.
"""
import json
import math
import os
import re

JP_IDS = [
    "niseko", "furano", "rusutsu", "teine", "kokusai", "moiwa",
    "tomamu", "kamui", "kiroro", "sahoro", "bankei", "tenguyama",
    "appi", "zao", "nekoma", "arai", "suginohara", "madarao", "mtt", "shiga",
]


def dist_m(a, b):
    lat = (a[1] + b[1]) * 0.5 * math.pi / 180.0
    return math.hypot((b[0] - a[0]) * 111320.0 * math.cos(lat), (b[1] - a[1]) * 111320.0)


def path_len(cs):
    return sum(dist_m(cs[i], cs[i + 1]) for i in range(len(cs) - 1))


def dedupe_pts(cs):
    if not cs:
        return []
    out = [cs[0]]
    for p in cs[1:]:
        if dist_m(out[-1], p) > 0.5:
            out.append(p)
    return out


def nearest_on_seg(p, a, b):
    lat = p[1] * math.pi / 180.0
    c_lat = 111320.0 * math.cos(lat)
    px, py = p[0] * c_lat, p[1] * 111320.0
    ax, ay = a[0] * c_lat, a[1] * 111320.0
    bx, by = b[0] * c_lat, b[1] * 111320.0
    dx, dy = bx - ax, by - ay
    l2 = dx * dx + dy * dy
    if l2 < 1e-9:
        return math.hypot(px - ax, py - ay), a
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / l2))
    proj = [round(a[0] + t * (b[0] - a[0]), 5), round(a[1] + t * (b[1] - a[1]), 5)]
    d = math.hypot(px - (ax + t * dx), py - (ay + t * dy))
    return d, proj


def vec_dot(p0, p1, q0, q1):
    lat = p1[1] * math.pi / 180.0
    c = math.cos(lat)
    v1 = ((p1[0] - p0[0]) * c, p1[1] - p0[1])
    v2 = ((q1[0] - q0[0]) * c, q1[1] - q0[1])
    n1, n2 = math.hypot(*v1), math.hypot(*v2)
    if n1 < 1e-7 or n2 < 1e-7:
        return 1.0
    return (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2)


def extract_en_token(nm):
    if not nm:
        return ""
    # Clean semicolon compound tags first
    s = nm.replace(";", ", ")
    parts = [x.strip() for x in s.split(",") if x.strip()]
    en_parts = [x for x in parts if re.search(r"[A-Za-z]", x) and not re.search(r"[\u3040-\u30ff\u4e00-\u9fff]", x)]
    base = en_parts[-1] if en_parts else parts[-1]
    base = re.sub(r"\b(course|trail|run|slope|gelende|line)\b", "", base, flags=re.I)
    return re.sub(r"[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+", "", base.lower())


def trim_terminal_hooks_and_overshoots(ps, ls):
    trimmed = 0
    # 1. Trim sharp Z-hooks at first 1..2 or last 1..2 vertices
    for f in ps:
        cs = f["geometry"]["coordinates"]
        changed = True
        while changed and len(cs) >= 4:
            changed = False
            # Check start hook (vertex 1 or 2) — cut past the sharp elbow (cs[k+1:]) if enough vertices remain
            for k in (1, 2):
                if k < len(cs) - 2:
                    d_stub = path_len(cs[: k + 2])
                    if d_stub < 95.0 and vec_dot(cs[k - 1], cs[k], cs[k], cs[k + 1]) < -0.10:
                        cs = cs[k + 1 :]
                        trimmed += 1
                        changed = True
                        break
            if changed or len(cs) < 4:
                continue
            # Check end hook (vertex len-2 or len-3) — cut before the sharp elbow (cs[:k])
            for k in (len(cs) - 2, len(cs) - 3):
                if 1 < k < len(cs) - 1:
                    d_stub = path_len(cs[k - 1 :])
                    if d_stub < 95.0 and vec_dot(cs[k - 1], cs[k], cs[k], cs[k + 1]) < -0.10:
                        cs = cs[:k]
                        trimmed += 1
                        changed = True
                        break
        f["geometry"]["coordinates"] = cs

    # 2. Trim dead-end T-junction overshoots (< 45m past an exact junction)
    all_lines = [("p", i, f["geometry"]["coordinates"]) for i, f in enumerate(ps)] + [
        ("l", i, f["geometry"]["coordinates"]) for i, f in enumerate(ls)
    ]

    def min_dist_other(pt, self_idx):
        best = 9999.0
        for tp, gi, gcs in all_lines:
            if tp == "p" and gi == self_idx:
                continue
            for m in range(len(gcs) - 1):
                d, _ = nearest_on_seg(pt, gcs[m], gcs[m + 1])
                if d < best:
                    best = d
        return best

    for i, f in enumerate(ps):
        cs = f["geometry"]["coordinates"]
        if len(cs) < 4:
            continue
        # Check end overshoot
        if min_dist_other(cs[-1], i) > 14.0:
            for k in range(len(cs) - 2, max(0, len(cs) - 5), -1):
                if path_len(cs[k:]) <= 45.0 and min_dist_other(cs[k], i) <= 4.0:
                    cs = cs[: k + 1]
                    trimmed += 1
                    break
        # Check start overshoot
        if len(cs) >= 4 and min_dist_other(cs[0], i) > 14.0:
            for k in range(1, min(len(cs) - 1, 4)):
                if path_len(cs[: k + 1]) <= 45.0 and min_dist_other(cs[k], i) <= 4.0:
                    cs = cs[k:]
                    trimmed += 1
                    break
        f["geometry"]["coordinates"] = cs
    return trimmed


def unify_and_inherit_names(rid, ps):
    named_fixes = 0
    # Resort-specific known OSM missing name: Niseko Grand Hirafu main Alpen right branch (684m red)
    if rid == "niseko":
        for f in ps:
            nm = (f["properties"].get("name") or "").strip()
            cs = f["geometry"]["coordinates"]
            if not nm and f["properties"].get("level") == "red" and len(cs) >= 15:
                if dist_m(cs[0], [140.69195, 42.86521]) < 40 and dist_m(cs[-1], [140.69799, 42.86188]) < 40:
                    f["properties"]["name"] = "アルペンコース, Alpen"
                    named_fixes += 1
            elif nm == "Utopia;Shirakaba":
                f["properties"]["name"] = "白樺コース, Shirakaba"
                named_fixes += 1

    # Unify bilingual vs English-only names when two segments share the same course token
    by_tok = {}
    for f in ps:
        nm = (f["properties"].get("name") or "").strip()
        tok = extract_en_token(nm)
        if tok and len(tok) >= 3:
            by_tok.setdefault(tok, []).append(f)
    for tok, group in by_tok.items():
        distinct = sorted(set(f["properties"]["name"].strip() for f in group), key=lambda s: (-len(s), s))
        if len(distinct) > 1:
            best_name = distinct[0]
            for f in group:
                if f["properties"]["name"].strip() != best_name:
                    f["properties"]["name"] = best_name
                    named_fixes += 1

    # Propagate course name onto unnamed forward continuations of the exact same level
    changed = True
    while changed:
        changed = False
        for f in ps:
            if (f["properties"].get("name") or "").strip():
                continue
            cs = f["geometry"]["coordinates"]
            lv = f["properties"].get("level")
            cands = []
            for g in ps:
                gnm = (g["properties"].get("name") or "").strip()
                if not gnm or g["properties"].get("level") != lv:
                    continue
                if any(w in gnm.lower() for w in ("access", "連絡", "迂回", "link", "renraku", "ukairo")):
                    continue
                gcs = g["geometry"]["coordinates"]
                if dist_m(gcs[-1], cs[0]) <= 12.0 and vec_dot(gcs[-2], gcs[-1], cs[0], cs[1]) > -0.05:
                    cands.append(gnm)
                elif dist_m(gcs[0], cs[-1]) <= 12.0 and vec_dot(cs[-2], cs[-1], gcs[0], gcs[1]) > -0.05:
                    cands.append(gnm)
            uniq_cands = set(cands)
            if len(uniq_cands) == 1 and path_len(cs) <= 350.0:
                f["properties"]["name"] = next(iter(uniq_cands))
                named_fixes += 1
                changed = True
    return named_fixes


def prune_unnamed_clutter(rid, ps, ls):
    named_ratio = sum(1 for f in ps if (f["properties"].get("name") or "").strip()) / max(1, len(ps))
    strict_resort = named_ratio >= 0.55

    dropped = 0
    changed = True
    while changed:
        changed = False
        keep = []
        all_lines = [("p", i, f["geometry"]["coordinates"]) for i, f in enumerate(ps)] + [
            ("l", i, f["geometry"]["coordinates"]) for i, f in enumerate(ls)
        ]
        for i, f in enumerate(ps):
            nm = (f["properties"].get("name") or "").strip()
            if nm:
                keep.append(f)
                continue
            cs = f["geometry"]["coordinates"]
            plen = path_len(cs)
            d0 = min(
                (nearest_on_seg(cs[0], gcs[m], gcs[m + 1])[0] for tp, gi, gcs in all_lines if not (tp == "p" and gi == i) for m in range(len(gcs) - 1)),
                default=9999.0,
            )
            d1 = min(
                (nearest_on_seg(cs[-1], gcs[m], gcs[m + 1])[0] for tp, gi, gcs in all_lines if not (tp == "p" and gi == i) for m in range(len(gcs) - 1)),
                default=9999.0,
            )
            # Drop if unnamed AND (dead-end on at least one side > 28m, OR short village/parking loop < 185m in strict resorts, OR < 95m anywhere)
            if d0 > 28.0 or d1 > 28.0 or plen < 95.0 or (strict_resort and plen < 185.0):
                dropped += 1
                changed = True
            else:
                keep.append(f)
        ps = keep
    return ps, dropped


def snap_near_miss_gaps(ps, ls, max_snap_m=38.0):
    snapped = 0
    # Collect lift station endpoints first (highest priority snap targets)
    lift_pts = []
    for lf in ls:
        lcs = lf["geometry"]["coordinates"]
        lift_pts.extend([lcs[0], lcs[-1]])

    for i, f in enumerate(ps):
        cs = f["geometry"]["coordinates"]
        if len(cs) < 2:
            continue
        for end_idx in (0, -1):
            pt = cs[end_idx]
            # Check current min distance to any other piste or lift segment
            cur_min = 9999.0
            best_proj = None
            best_target = None  # ('lift', None, None) or ('piste', j, seg_k)

            # 1) Check lift stations first
            for lpt in lift_pts:
                d = dist_m(pt, lpt)
                if d < cur_min:
                    cur_min = d
                    best_proj = lpt
                    best_target = ("lift", None, None)

            # 2) Check other pistes
            for j, g in enumerate(ps):
                if i == j:
                    continue
                gcs = g["geometry"]["coordinates"]
                for k in range(len(gcs) - 1):
                    d, proj = nearest_on_seg(pt, gcs[k], gcs[k + 1])
                    if d < cur_min:
                        cur_min = d
                        best_proj = proj
                        best_target = ("piste", j, k)

            if 1.0 < cur_min <= max_snap_m and best_proj is not None:
                # Ensure snapping doesn't create a closed loop or sharp hook
                other_end = cs[-1] if end_idx == 0 else cs[0]
                if dist_m(best_proj, other_end) < 35.0:
                    continue
                if end_idx == 0:
                    if len(cs) >= 2 and dist_m(best_proj, cs[1]) < 4.0:
                        cs[0] = list(best_proj)
                    elif vec_dot(best_proj, cs[0], cs[0], cs[1]) > -0.15:
                        cs.insert(0, list(best_proj))
                    else:
                        cs[0] = list(best_proj)
                else:
                    if len(cs) >= 2 and dist_m(best_proj, cs[-2]) < 4.0:
                        cs[-1] = list(best_proj)
                    elif vec_dot(cs[-2], cs[-1], cs[-1], best_proj) > -0.15:
                        cs.append(list(best_proj))
                    else:
                        cs[-1] = list(best_proj)
                # If snapped onto interior of another piste segment, insert shared vertex there too
                if best_target[0] == "piste":
                    tj, tk = best_target[1], best_target[2]
                    tcs = ps[tj]["geometry"]["coordinates"]
                    if tk < len(tcs) - 1 and dist_m(best_proj, tcs[tk]) > 1.5 and dist_m(best_proj, tcs[tk + 1]) > 1.5:
                        tcs.insert(tk + 1, list(best_proj))
                snapped += 1
        f["geometry"]["coordinates"] = dedupe_pts(cs)
    return snapped


def stitch_same_course(ps):
    groups = {}
    unnamed = []
    for f in ps:
        nm = (f["properties"].get("name") or "").strip()
        lv = f["properties"].get("level") or ""
        if not nm:
            unnamed.append(f)
        else:
            groups.setdefault((nm, lv), []).append(f)
    out = list(unnamed)
    merged_cnt = 0
    for (nm, lv), feats in groups.items():
        chains = [list(f["geometry"]["coordinates"]) for f in feats]
        props = feats[0]["properties"]
        changed = True
        while changed:
            changed = False
            i = 0
            while i < len(chains):
                j = i + 1
                while j < len(chains):
                    c1, c2 = chains[i], chains[j]
                    joined = None
                    if dist_m(c1[-1], c2[0]) <= 12.0 and vec_dot(c1[-2], c1[-1], c2[0], c2[1]) > -0.25:
                        joined = c1 + c2[1:]
                    elif dist_m(c1[-1], c2[-1]) <= 12.0 and vec_dot(c1[-2], c1[-1], c2[-1], c2[-2]) > -0.25:
                        joined = c1 + list(reversed(c2))[1:]
                    elif dist_m(c1[0], c2[-1]) <= 12.0 and vec_dot(c2[-2], c2[-1], c1[0], c1[1]) > -0.25:
                        joined = c2 + c1[1:]
                    elif dist_m(c1[0], c2[0]) <= 12.0 and vec_dot(c2[1], c2[0], c1[0], c1[1]) > -0.25:
                        joined = list(reversed(c2)) + c1[1:]
                    if joined and dist_m(joined[0], joined[-1]) > 35.0:
                        chains[i] = dedupe_pts(joined)
                        chains.pop(j)
                        merged_cnt += 1
                        changed = True
                    else:
                        j += 1
                i += 1
        for ch in chains:
            if len(ch) >= 2:
                out.append({"type": "Feature", "properties": dict(props), "geometry": {"type": "LineString", "coordinates": ch}})
    return out, merged_cnt


def main():
    print(f"{'RESORT':11s} | {'OLD':3s}->{'NEW':3s} | {'HOOKS':5s} | {'NAMES':5s} | {'PRUNE':5s} | {'SNAPS':5s} | {'STITCH':6s}")
    print("-" * 68)
    totals = [0] * 7
    for rid in JP_IDS:
        path = f"data/pistes/{rid}.json"
        d = json.load(open(path, "r", encoding="utf-8"))
        ps = d["pistes"]["features"]
        ls = d["lifts"]["features"]
        old_n = len(ps)
        hooks = trim_terminal_hooks_and_overshoots(ps, ls)
        names = unify_and_inherit_names(rid, ps)
        ps, pruned = prune_unnamed_clutter(rid, ps, ls)
        snaps = snap_near_miss_gaps(ps, ls, max_snap_m=38.0)
        ps, stitched = stitch_same_course(ps)
        d["pistes"]["features"] = ps
        json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        new_n = len(ps)
        print(f"{rid:11s} | {old_n:3d}->{new_n:3d} | {hooks:5d} | {names:5d} | {pruned:5d} | {snaps:5d} | {stitched:6d}")
        for idx, val in enumerate([old_n, new_n, hooks, names, pruned, snaps, stitched]):
            totals[idx] += val
    print("-" * 68)
    print(f"{'TOTAL (20)':11s} | {totals[0]:3d}->{totals[1]:3d} | {totals[2]:5d} | {totals[3]:5d} | {totals[4]:5d} | {totals[5]:5d} | {totals[6]:6d}")


if __name__ == "__main__":
    main()
