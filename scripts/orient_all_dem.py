#!/usr/bin/env python3
"""
Orient every piste downhill (start_elev >= end_elev) and every lift uphill (start_elev <= end_elev)
across all 37 GeoJSON files in data/pistes/*.json using AWS Terrarium DEM tiles (zoom 13).
"""
import glob
import io
import json
import math
import os
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

TILE_CACHE = {}


def deg2num(lat, lon, z=13):
    lat_r = math.radians(lat)
    n = 2.0 ** z
    return (lon + 180.0) / 360.0 * n, (1.0 - math.asinh(math.tan(lat_r)) / math.pi) / 2.0 * n


def fetch_tile(key):
    z, xt, yt = key
    url = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{xt}/{yt}.png"
    data = urllib.request.urlopen(url, timeout=15).read()
    return key, Image.open(io.BytesIO(data)).convert("RGB")


def get_elev(lon, lat, z=13):
    xf, yf = deg2num(lat, lon, z)
    xt, yt = int(xf), int(yf)
    im = TILE_CACHE.get((z, xt, yt))
    if im is None:
        return None
    px = min(255, max(0, int((xf - xt) * 256)))
    py = min(255, max(0, int((yf - yt) * 256)))
    r, g, b = im.getpixel((px, py))
    return (r * 256.0 + g + b / 256.0) - 32768.0


def main():
    paths = sorted(glob.glob("data/pistes/*.json"))
    # 1. Pre-collect all needed DEM tiles
    needed = set()
    bundles = {}
    for p in paths:
        d = json.load(open(p, "r", encoding="utf-8"))
        bundles[p] = d
        for f in d.get("pistes", {}).get("features", []) + d.get("lifts", {}).get("features", []):
            cs = f["geometry"]["coordinates"]
            if len(cs) < 2:
                continue
            for pt in (cs[0], cs[-1]):
                xf, yf = deg2num(pt[1], pt[0], 13)
                needed.add((13, int(xf), int(yf)))

    print(f"Downloading {len(needed)} DEM tiles (z13) for {len(paths)} resort files...")
    with ThreadPoolExecutor(max_workers=12) as ex:
        for k, im in ex.map(fetch_tile, sorted(needed)):
            TILE_CACHE[k] = im

    # 2. Orient pistes downhill & lifts uphill
    print(f"{'RESORT':14s} | {'PISTES':6s} | {'P_FLIP':6s} | {'LIFTS':5s} | {'L_FLIP':6s}")
    print("-" * 50)
    tot_p = tot_pf = tot_l = tot_lf = 0
    for p in paths:
        rid = os.path.basename(p).replace(".json", "")
        d = bundles[p]
        ps = d.get("pistes", {}).get("features", [])
        ls = d.get("lifts", {}).get("features", [])
        pf = lf = 0
        for f in ps:
            cs = f["geometry"]["coordinates"]
            if len(cs) < 2:
                continue
            e0, e1 = get_elev(cs[0][0], cs[0][1]), get_elev(cs[-1][0], cs[-1][1])
            if e0 is not None and e1 is not None and e1 > e0 + 1.0:
                f["geometry"]["coordinates"] = list(reversed(cs))
                pf += 1
        for f in ls:
            cs = f["geometry"]["coordinates"]
            if len(cs) < 2:
                continue
            e0, e1 = get_elev(cs[0][0], cs[0][1]), get_elev(cs[-1][0], cs[-1][1])
            if e0 is not None and e1 is not None and e0 > e1 + 1.0:
                f["geometry"]["coordinates"] = list(reversed(cs))
                lf += 1
        if pf or lf:
            json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        tot_p += len(ps); tot_pf += pf; tot_l += len(ls); tot_lf += lf
        if pf or lf:
            print(f"{rid:14s} | {len(ps):6d} | {pf:6d} | {len(ls):5d} | {lf:6d}")
    print("-" * 50)
    print(f"{'TOTAL (37)':14s} | {tot_p:6d} | {tot_pf:6d} | {tot_l:5d} | {tot_lf:6d}")


if __name__ == "__main__":
    main()
