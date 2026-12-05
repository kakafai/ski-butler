#!/usr/bin/env python3
"""
Audit & clean all 38 resort GeoJSON files (covering all 39 resorts) in data/pistes/*.json:
1. Closed polygon pistes (OSM area=yes perimeters):
   - If covered by an existing open centerline piste (same slope), drop the duplicate perimeter.
   - If no open centerline exists (sole geometry for a run), collapse polygon to its true centerline.
2. V-loop / sharp hairpin backtracks (dot < -0.78 or path_len/end_dist > 3.2):
   - Split at the sharp hairpin vertex into clean individual downhill lines (drop tiny <60m spurs).
3. Exact/near-exact duplicate ways & micro-splinters (< 35m unconnected stubs).
4. Print before/after audit table for every resort.
"""
import glob
import json
import math
import os


def dist_m(a, b):
    lat = (a[1] + b[1]) * 0.5 * math.pi / 180.0
    return math.hypot((b[0] - a[0]) * 111320.0 * math.cos(lat), (b[1] - a[1]) * 111320.0)


def path_len(cs):
    return sum(dist_m(cs[i], cs[i + 1]) for i in range(len(cs) - 1))


def dedupe_consecutive(cs):
    out = [cs[0]]
    for pt in cs[1:]:
        if dist_m(out[-1], pt) > 0.5:
            out.append(pt)
    return out


def resample_line(cs, n=12):
    if len(cs) < 2:
        return cs
    dists = [0.0]
    for i in range(1, len(cs)):
        dists.append(dists[-1] + dist_m(cs[i - 1], cs[i]))
    total = dists[-1]
    if total < 1e-3:
        return [cs[0], cs[-1]]
    res = []
    for k in range(n):
        target = total * k / (n - 1)
        idx = 0
        while idx < len(dists) - 2 and dists[idx + 1] < target:
            idx += 1
        seg = dists[idx + 1] - dists[idx]
        t = (target - dists[idx]) / seg if seg > 1e-6 else 0.0
        lon = cs[idx][0] + (cs[idx + 1][0] - cs[idx][0]) * t
        lat = cs[idx][1] + (cs[idx + 1][1] - cs[idx][1]) * t
        res.append([round(lon, 6), round(lat, 6)])
    return res


def polygon_to_centerline(cs):
    """Collapse a closed piste polygon perimeter into a single clean centerline."""
    pts = cs[:-1] if dist_m(cs[0], cs[-1]) < 2.0 else cs[:]
    n = len(pts)
    if n < 4:
        return None
    # Find the two farthest vertices (top and bottom of the ski slope)
    best_d = -1.0
    i_max, j_max = 0, n // 2
    # Subsample if huge to keep O(n^2) instant
    step = max(1, n // 60)
    idxs = list(range(0, n, step))
    for a_idx in range(len(idxs)):
        ia = idxs[a_idx]
        for b_idx in range(a_idx + 1, len(idxs)):
            ib = idxs[b_idx]
            d = dist_m(pts[ia], pts[ib])
            if d > best_d:
                best_d = d
                i_max, j_max = ia, ib
    if best_d < 50.0:
        return None
    # Build two chains from i_max to j_max along both sides of the polygon
    if i_max > j_max:
        i_max, j_max = j_max, i_max
    side1 = pts[i_max : j_max + 1]
    side2 = list(reversed(pts[j_max:] + pts[: i_max + 1]))
    k = max(6, min(20, int(best_d / 60)))
    r1 = resample_line(side1, k)
    r2 = resample_line(side2, k)
    center = [
        [round((r1[m][0] + r2[m][0]) * 0.5, 6), round((r1[m][1] + r2[m][1]) * 0.5, 6)]
        for m in range(k)
    ]
    return center


def split_hairpins(cs):
    """Split a polyline at sharp U-turn / hairpin vertices (dot < -0.78)."""
    if len(cs) < 3:
        return [cs]
    splits = [0]
    for i in range(1, len(cs) - 1):
        lat = cs[i][1] * math.pi / 180.0
        v1 = ((cs[i][0] - cs[i - 1][0]) * math.cos(lat), cs[i][1] - cs[i - 1][1])
        v2 = ((cs[i + 1][0] - cs[i][0]) * math.cos(lat), cs[i + 1][1] - cs[i][1])
        n1, n2 = math.hypot(*v1), math.hypot(*v2)
        if n1 > 1e-6 and n2 > 1e-6:
            dot = (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2)
            if dot < -0.78:
                splits.append(i)
    splits.append(len(cs) - 1)
    if len(splits) == 2:
        return [cs]
    parts = []
    for s in range(len(splits) - 1):
        sub = cs[splits[s] : splits[s + 1] + 1]
        if len(sub) >= 2 and path_len(sub) >= 60.0:
            parts.append(sub)
    return parts if parts else [cs]


def point_near_open_lines(pt, open_pts_grid, cell=0.0006, thresh_m=55.0):
    gx, gy = int(pt[0] / cell), int(pt[1] / cell)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for op in open_pts_grid.get((gx + dx, gy + dy), ()):
                if dist_m(pt, op) <= thresh_m:
                    return True
    return False


def clean_resort(path):
    d = json.load(open(path, "r", encoding="utf-8"))
    ps = d.get("pistes", {}).get("features", [])
    orig_cnt = len(ps)
    orig_kb = os.path.getsize(path) / 1024.0

    # Separate closed polygons from open centerlines
    open_feats = []
    closed_feats = []
    for f in ps:
        cs = dedupe_consecutive(f["geometry"]["coordinates"])
        if len(cs) < 2:
            continue
        f["geometry"]["coordinates"] = cs
        ed = dist_m(cs[0], cs[-1])
        if ed < 25.0 and len(cs) >= 4:
            closed_feats.append(f)
        else:
            open_feats.append(f)

    # Index open centerline sample points into a spatial grid to detect redundant polygons
    cell = 0.0006
    open_grid = {}
    for f in open_feats:
        cs = f["geometry"]["coordinates"]
        for pt in resample_line(cs, max(4, min(25, int(path_len(cs) / 50) + 2))):
            key = (int(pt[0] / cell), int(pt[1] / cell))
            open_grid.setdefault(key, []).append(pt)

    dropped_poly = 0
    collapsed_poly = 0
    for f in closed_feats:
        cs = f["geometry"]["coordinates"]
        center = polygon_to_centerline(cs)
        if not center or path_len(center) < 60.0:
            dropped_poly += 1
            continue
        # Check if this polygon is already covered by existing open centerline(s)
        near = sum(1 for pt in center if point_near_open_lines(pt, open_grid, cell=cell, thresh_m=60.0))
        coverage = near / len(center)
        nm = (f["properties"].get("name") or "").strip()
        if coverage >= 0.40 or (not nm and coverage >= 0.25):
            dropped_poly += 1
        else:
            nf = {
                "type": "Feature",
                "properties": dict(f["properties"]),
                "geometry": {"type": "LineString", "coordinates": center},
            }
            open_feats.append(nf)
            collapsed_poly += 1

    # Split sharp hairpins / V-loops & deduplicate exact overlaps
    cleaned = []
    hairpins_fixed = 0
    micro_dropped = 0
    seen_sig = set()
    for f in open_feats:
        cs = f["geometry"]["coordinates"]
        plen = path_len(cs)
        ed = dist_m(cs[0], cs[-1])
        # Drop tiny micro-stubs (< 35m)
        if plen < 35.0:
            micro_dropped += 1
            continue
        parts = split_hairpins(cs)
        # Also catch V-loops where path_len / end_dist > 3.2 (split at farthest point from endpoints)
        if len(parts) == 1 and plen > 150.0 and ed > 0 and (plen / ed) > 3.2:
            # Find vertex farthest from midpoint of endpoints
            mid_ep = [(cs[0][0] + cs[-1][0]) * 0.5, (cs[0][1] + cs[-1][1]) * 0.5]
            far_i = max(range(1, len(cs) - 1), key=lambda i: dist_m(cs[i], mid_ep))
            p1, p2 = cs[: far_i + 1], cs[far_i:]
            parts = [p for p in (p1, p2) if len(p) >= 2 and path_len(p) >= 60.0]
        if len(parts) > 1:
            hairpins_fixed += 1
        for sub in parts:
            if len(sub) < 2 or path_len(sub) < 35.0:
                continue
            m = sub[len(sub) // 2]
            s1 = (round(sub[0][0], 4), round(sub[0][1], 4), round(m[0], 4), round(m[1], 4), round(sub[-1][0], 4), round(sub[-1][1], 4))
            s2 = (round(sub[-1][0], 4), round(sub[-1][1], 4), round(m[0], 4), round(m[1], 4), round(sub[0][0], 4), round(sub[0][1], 4))
            if s1 in seen_sig or s2 in seen_sig:
                continue
            seen_sig.add(s1)
            cleaned.append({
                "type": "Feature",
                "properties": dict(f["properties"]),
                "geometry": {"type": "LineString", "coordinates": [[round(c[0], 5), round(c[1], 5)] for c in sub]},
            })

    d["pistes"]["features"] = cleaned
    json.dump(d, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    new_kb = os.path.getsize(path) / 1024.0
    return orig_cnt, len(cleaned), dropped_poly, collapsed_poly, hairpins_fixed, micro_dropped, orig_kb, new_kb


def main():
    print(f"{'RESORT':14s} | {'OLD':4s} -> {'NEW':4s} | {'DROP_P':6s} | {'CENT_P':6s} | {'HAIRPN':6s} | {'MICRO':5s} | {'SIZE KB':15s}")
    print("-" * 82)
    t_old = t_new = t_dp = t_cp = t_hp = t_mc = 0
    t_okb = t_nkb = 0.0
    for p in sorted(glob.glob("data/pistes/*.json")):
        rid = os.path.basename(p).replace(".json", "")
        oc, nc, dp, cp, hp, mc, okb, nkb = clean_resort(p)
        t_old += oc; t_new += nc; t_dp += dp; t_cp += cp; t_hp += hp; t_mc += mc
        t_okb += okb; t_nkb += nkb
        if dp or cp or hp or mc or oc != nc:
            print(f"{rid:14s} | {oc:4d} -> {nc:4d} | {dp:6d} | {cp:6d} | {hp:6d} | {mc:5d} | {okb:6.1f} -> {nkb:5.1f}")
    print("-" * 82)
    print(f"{'TOTAL (38)':14s} | {t_old:4d} -> {t_new:4d} | {t_dp:6d} | {t_cp:6d} | {t_hp:6d} | {t_mc:5d} | {t_okb:6.1f} -> {t_nkb:5.1f}")


if __name__ == "__main__":
    main()
