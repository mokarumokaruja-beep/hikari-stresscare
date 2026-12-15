#!/usr/bin/env python3
# =====================================================================
# Hikari v31 regions: สร้างไฟล์ข้อมูลภูมิศาสตร์ขนาดเล็กใต้ geo/ (โหลดทีละไฟล์เมื่อใช้)
# ใช้:  python3 -I tools/geo-build.py <input-dir>
#   <input-dir> ต้องมี th_province.json th_district.json th_sub_district.json (thai-province-data by kongvut, MIT)
#                และ states.json cities.json.gz (countries-states-cities-database by dr5hn, ODbL-1.0)
# อ่านเพิ่ม: tools/country-names.json (CLDR) · tools/geo-attractions.json (รายการที่เที่ยวที่คัดเอง)
# ผลลัพธ์ (รูปแบบอธิบายใน docs/MAPS.md ข้อ 6):
#   geo/th/provinces.json · geo/th/p<ID>.json · geo/th/search.json
#   geo/world/countries.json · geo/world/<CC>.json · geo/world/search.json · geo/attractions.json
# พิมพ์รายงานตรวจพิกัดที่เที่ยว (ที่ไม่ผ่านจะถูกตัดออก) และขนาดไฟล์รวม
# =====================================================================
import gzip
import json
import math
import os
import re
import sys
import unicodedata
from collections import defaultdict
from difflib import SequenceMatcher

LANGS = ["th", "en", "zh", "hi", "es", "fr", "ar", "pt", "ru", "ja"]
TR_KEYS = {"zh": "zh-CN", "hi": "hi", "es": "es", "fr": "fr", "ar": "ar", "pt": "pt", "ru": "ru", "ja": "ja"}
CITY_CAP = 40
SRC_TH = "thai-province-data by kongvut, MIT"
SRC_W = "countries-states-cities-database by dr5hn, ODbL-1.0"

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "geo")


def r4(x):
    return round(float(x), 4)


def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))


def load(name):
    with open(os.path.join(SRC, name), encoding="utf-8") as f:
        return json.load(f)


def hav(a, b):
    R, r = 6371.0088, math.pi / 180
    dla, dlo = (b[0] - a[0]) * r, (b[1] - a[1]) * r
    h = math.sin(dla / 2) ** 2 + math.cos(a[0] * r) * math.cos(b[0] * r) * math.sin(dlo / 2) ** 2
    return 2 * R * math.asin(min(1, math.sqrt(h)))


def norm(s):
    s = unicodedata.normalize("NFKD", str(s or "")).lower()
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", s)


if len(sys.argv) < 2:
    sys.exit("usage: python3 -I tools/geo-build.py <input-dir>")
SRC = os.path.abspath(sys.argv[1])

# ---------------------------------------------------------------------
# โลก: อ่านก่อน (ใช้พิกัดเขตกรุงเทพฯ ที่ข้อมูลไทยไม่มี)
# ---------------------------------------------------------------------
states = load("states.json")
with gzip.open(os.path.join(SRC, "cities.json.gz"), "rt", encoding="utf-8") as f:
    cities = json.load(f)
for s in states:                                   # parent_id มาเป็นสตริง → แปลงเป็นตัวเลข
    try:
        s["parent_id"] = int(s["parent_id"]) if s.get("parent_id") not in (None, "") else None
    except (TypeError, ValueError):
        s["parent_id"] = None
SBY = {s["id"]: s for s in states}

# ---------------------------------------------------------------------
# ประเทศไทย
# ---------------------------------------------------------------------
provs = load("th_province.json")
dists = load("th_district.json")
subs = load("th_sub_district.json")
subs_by_d = defaultdict(list)
for s in subs:
    subs_by_d[s["district_id"]].append(s)

# อำเภอที่ไม่มีตำบลเลย (ระเบียน "ท้องถิ่นเทศบาลตำบล..." 2 รายการ) ไม่ใช่อำเภอจริง → ตัดออก
skipped_d = [d for d in dists if not subs_by_d[d["id"]]]
dists = [d for d in dists if subs_by_d[d["id"]]]


def mean(pts):
    return [sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)]


# จุดกลางอำเภอ = ค่าเฉลี่ยพิกัดตำบลที่มีพิกัด
dcen, dsrc = {}, {}
for d in dists:
    pts = [(s["lat"], s["long"]) for s in subs_by_d[d["id"]] if s["lat"] and s["long"]]
    if pts:
        dcen[d["id"]] = mean(pts)
        dsrc[d["id"]] = "sub"

# อำเภอที่ไม่มีพิกัดเลย (ทั้ง 50 เขตของกรุงเทพฯ + 4 อำเภอ): หาชื่อตรงกันใน cities.json ของ TH (dr5hn, ODbL) ในจังหวัดเดียวกัน
TH_STATE = {}
for s in states:
    if s["country_code"] == "TH":
        TH_STATE[norm(s["name"])] = s["id"]
th_cities = [c for c in cities if c["country_code"] == "TH"]
ALIAS = {"watthana": "vadhana"}
PBY = {p["id"]: p for p in provs}
fallback_log = []
for d in dists:
    if d["id"] in dcen:
        continue
    pn = norm(PBY[d["province_id"]]["name"]["en"])
    sid = TH_STATE.get(pn)
    want = ALIAS.get(norm(d["name"]["en"]), norm(d["name"]["en"]))
    best, score = None, 0
    for c in th_cities:
        if sid and c["state_id"] != sid:
            continue
        cn = norm(c["name"])
        sc = SequenceMatcher(None, want, cn).ratio()
        if cn.endswith(want) or want.endswith(cn):
            sc = max(sc, 0.9)
        if sc > score:
            best, score = c, sc
    if best and score >= 0.8:
        dcen[d["id"]] = [float(best["latitude"]), float(best["longitude"])]
        dsrc[d["id"]] = "dr5hn:" + best["name"]
        fallback_log.append("  %s %s ← dr5hn '%s' (%.2f)" % (d["id"], d["name"]["en"], best["name"], score))

# จุดกลางจังหวัด = ค่าเฉลี่ยของตำบลที่มีพิกัดจริง (ถ้าไม่มี ใช้ค่าเฉลี่ยจุดกลางอำเภอ)
pcen = {}
for p in provs:
    ds = [d for d in dists if d["province_id"] == p["id"]]
    pts = [(s["lat"], s["long"]) for d in ds for s in subs_by_d[d["id"]] if s["lat"] and s["long"]]
    if not pts:
        pts = [tuple(dcen[d["id"]]) for d in ds if d["id"] in dcen]
    pcen[p["id"]] = mean(pts)
for d in dists:
    if d["id"] not in dcen:
        dcen[d["id"]] = pcen[d["province_id"]]
        dsrc[d["id"]] = "province"
        fallback_log.append("  %s %s ← province centroid" % (d["id"], d["name"]["en"]))

prov_rows = []
search_d, search_s = [], []
sub_pts = []                                          # สำหรับตรวจที่เที่ยว: (lat, lng, pid, did, sid)
n_sub_own, n_sub_fb = 0, 0
for p in provs:
    ds = sorted([d for d in dists if d["province_id"] == p["id"]], key=lambda d: d["id"])
    drows = []
    nsub = 0
    for d in ds:
        srows = []
        for s in sorted(subs_by_d[d["id"]], key=lambda s: s["id"]):
            if s["lat"] and s["long"]:
                ll = [s["lat"], s["long"]]
                n_sub_own += 1
            else:
                ll = dcen[d["id"]]
                n_sub_fb += 1
            srows.append([s["id"], s["name"]["th"], s["name"]["en"], r4(ll[0]), r4(ll[1])])
            search_s.append([s["id"], d["id"], s["name"]["th"], s["name"]["en"]])
            if s["lat"] and s["long"]:
                sub_pts.append((s["lat"], s["long"], p["id"], d["id"], s["id"]))
        nsub += len(srows)
        c = dcen[d["id"]]
        drows.append([d["id"], d["name"]["th"], d["name"]["en"], r4(c[0]), r4(c[1]), srows])
        search_d.append([d["id"], p["id"], d["name"]["th"], d["name"]["en"]])
    c = pcen[p["id"]]
    prov_rows.append([p["id"], p["name"]["th"], p["name"]["en"], r4(c[0]), r4(c[1]), len(ds), nsub])
    dump(os.path.join(OUT, "th", "p%d.json" % p["id"]), {"i": p["id"], "b": 1 if p["id"] == 1 else 0, "d": drows})
# เขตกรุงเทพฯ ไม่มีพิกัดตำบล: ใช้จุดกลางเขต (จาก dr5hn) เป็นจุดตรวจด้วย
for d in dists:
    if dsrc[d["id"]].startswith("dr5hn"):
        for s in subs_by_d[d["id"]]:
            sub_pts.append((dcen[d["id"]][0], dcen[d["id"]][1], d["province_id"], d["id"], s["id"]))

dump(os.path.join(OUT, "th", "provinces.json"), {"src": SRC_TH, "f": ["id", "th", "en", "lat", "lng", "districts", "subdistricts"], "p": prov_rows})
dump(os.path.join(OUT, "th", "search.json"), {"src": SRC_TH, "d": search_d, "s": search_s})
TH_COUNTS = {"p": len(prov_rows), "d": len(search_d), "s": len(search_s)}

# ---------------------------------------------------------------------
# โลก (ไม่รวม TH): จังหวัด/รัฐ = หน่วยบนสุด (ไม่มี parent_id) · เมืองผูกกับหน่วยบนสุดของตัวเอง
# ---------------------------------------------------------------------
def root_of(sid):
    seen = 0
    s = SBY.get(sid)
    while s and s.get("parent_id") and seen < 6:
        nxt = SBY.get(s["parent_id"])
        if not nxt:
            break
        s, seen = nxt, seen + 1
    return s


def names(o):
    """{"en":..., "n": native, "<lang>": ...} เก็บเฉพาะชื่อที่ต่างจาก en"""
    en = o.get("name") or ""
    out = {"en": en}
    tr = o.get("translations") or {}
    for k, src in TR_KEYS.items():
        v = (tr.get(src) or "").strip()
        if v and v != en:
            out[k] = v
    nat = (o.get("native") or "").strip()
    if nat and nat != en and nat not in out.values():  # ชื่อท้องถิ่น (ใช้ค้นหา) เก็บเมื่อไม่ซ้ำชื่ออื่น
        out["n"] = nat
    return out


CN = json.load(open(os.path.join(HERE, "country-names.json"), encoding="utf-8"))["c"]
roots = defaultdict(list)
for s in states:
    if s["country_code"] == "TH" or s.get("parent_id"):
        continue
    if not s.get("latitude") or not s.get("longitude"):
        continue
    roots[s["country_code"]].append(s)
root_ids = {x["id"] for v in roots.values() for x in v}
city_by_root = defaultdict(list)
for c in cities:
    if c["country_code"] == "TH" or not c.get("latitude"):
        continue
    r = root_of(c["state_id"])
    if r and r["id"] in root_ids:
        city_by_root[r["id"]].append(c)

country_rows, wsearch, n_states, n_cities = [], [], 0, 0
city_pts = []                                       # (lat, lng, cc, rootId) สำหรับตรวจที่เที่ยว (ใช้เมืองทั้งหมด)
for c in cities:
    if c.get("latitude"):
        r = root_of(c["state_id"])
        city_pts.append((float(c["latitude"]), float(c["longitude"]), c["country_code"], r["id"] if r else None))
for cc in sorted(roots):
    srows = []
    for s in sorted(roots[cc], key=lambda s: s["name"]):
        cs = city_by_root[s["id"]]
        cs.sort(key=lambda c: -(c.get("population") or 0))
        picked = []
        for c in cs:
            if len(picked) >= CITY_CAP:
                break
            la, lo = float(c["latitude"]), float(c["longitude"])
            pop = c.get("population") or 0
            # ข้ามรายการซ้ำ (ประชากรเท่ากันและอยู่ใกล้กัน < 5 กม.)
            if pop and any(p[1] == pop and hav((la, lo), (p[2], p[3])) < 5 for p in picked):
                continue
            picked.append((c, pop, la, lo))
        crow = [[c["id"], names(c), r4(la), r4(lo)] for c, _, la, lo in picked]
        n_cities += len(crow)
        nm = names(s)
        srows.append([s["id"], nm, r4(s["latitude"]), r4(s["longitude"]), crow])
        alt = []
        for k, v in nm.items():
            if k != "en" and v not in alt:
                alt.append(v)
        wsearch.append([s["id"], cc, nm["en"], "|".join(alt)])
    n_states += len(srows)
    dump(os.path.join(OUT, "world", cc + ".json"), {"c": cc, "s": srows})
    lats = sorted(r[2] for r in srows)
    lngs = sorted(r[3] for r in srows)
    row = CN.get(cc) or [roots[cc][0]["country_name"]] * 10
    country_rows.append([cc, row, lats[len(lats) // 2], lngs[len(lngs) // 2], len(srows)])
dump(os.path.join(OUT, "world", "countries.json"), {"src": SRC_W, "names": "Unicode CLDR", "langs": LANGS, "c": country_rows})
dump(os.path.join(OUT, "world", "search.json"), {"src": SRC_W, "s": wsearch})

# ---------------------------------------------------------------------
# ที่เที่ยวแนะนำ + ตรวจพิกัด
# ---------------------------------------------------------------------
def nearest_sub(lat, lng, only_pid=None):
    best, bd = None, 1e9
    for p in sub_pts:
        if only_pid and p[2] != only_pid:
            continue
        d = (p[0] - lat) ** 2 + ((p[1] - lng) * math.cos(math.radians(lat))) ** 2
        if d < bd:
            best, bd = p, d
    return best, hav((lat, lng), (best[0], best[1]))


def nearest_city(lat, lng, only_cc=None):
    best, bd = None, 1e9
    k = math.cos(math.radians(lat))
    for p in city_pts:
        if only_cc and p[2] != only_cc:
            continue
        if abs(p[0] - lat) > 3:
            continue
        d = (p[0] - lat) ** 2 + ((p[1] - lng) * k) ** 2
        if d < bd:
            best, bd = p, d
    if not best:
        return None, 1e9
    return best, hav((lat, lng), (best[0], best[1]))


AT = json.load(open(os.path.join(HERE, "geo-attractions.json"), encoding="utf-8"))
PNAME = {p["id"]: p["name"]["en"] for p in provs}
report, rows, dropped = [], [], []
for a in AT["th"]:
    aid, th, en, typ, lat, lng, pid = a
    ns, km = nearest_sub(lat, lng)
    ok = ns[2] == pid
    report.append("%s TH %-28s claim=%-18s nearest=%s (%.1f km)" % ("OK  " if ok else "FAIL", aid, PNAME[pid], PNAME[ns[2]], km))
    if not ok:
        dropped.append(aid)
        continue
    rows.append([aid, th, en, typ, r4(lat), r4(lng), "th-p%d" % pid, ns[4], 0])
n_th = len(rows)
for a in AT["w"]:
    aid, th, en, typ, lat, lng, cc = a[:7]
    want_state = a[7] if len(a) > 7 else ""
    nc, km = nearest_city(lat, lng)
    ok = nc is not None and nc[2] == cc
    st = SBY.get(nc[3]) if nc else None
    note = ""
    if ok and want_state:
        st_names = [norm(st["name"])] + [norm(v) for v in (st.get("translations") or {}).values()] + [norm(st.get("native"))] if st else []
        if norm(want_state) not in st_names:
            # หน่วยบนสุดอาจใหญ่กว่า (เช่น Kyoto อยู่ใน Kyoto Prefecture) หรือชื่อสะกดต่าง: ลองหาจากเมืองในประเทศเดียวกันที่ใกล้สุด
            note = " (state '%s' vs data '%s')" % (want_state, st["name"] if st else "?")
            if not any(norm(want_state) in n or n in norm(want_state) for n in st_names if n):
                ok = False
    report.append("%s W  %-28s claim=%s%s nearest=%s/%s (%.1f km)%s" % ("OK  " if ok else "FAIL", aid, cc, ("/" + want_state) if want_state else "", nc[2] if nc else "-", st["name"] if st else "-", km, note))
    if not ok:
        dropped.append(aid)
        continue
    rows.append([aid, th, en, typ, r4(lat), r4(lng), "w-%s-s%d" % (cc, st["id"]), 0, 0])
n_w = len(rows) - n_th
# 40 ที่คัดไว้ใน game-places.js (ผูกกับจังหวัด/รัฐที่ใกล้สุด)
src = open(os.path.join(ROOT, "game-places.js"), encoding="utf-8").read()
plist = json.loads(src[src.index("[", src.index("HIKARI_PLACES =")):src.rindex("]") + 1])
# อุทยานที่คร่อมเขตจังหวัด: ระบุจังหวัดของที่ทำการอุทยานเอง (จุดตำบลที่ใกล้สุดตกอีกจังหวัด)
CUR_FIX = {"khao-sok": 67, "khao-yai": 19}
for p in plist:
    if p["country"] == "TH":
        ns, km = nearest_sub(p["lat"], p["lng"], CUR_FIX.get(p["id"]))
        reg, sid = "th-p%d" % ns[2], ns[4]
        report.append("CUR  TH %-28s → %s (%.1f km)" % (p["id"], PNAME[ns[2]], km))
    else:
        nc, km = nearest_city(p["lat"], p["lng"], p["country"])
        st = SBY.get(nc[3])
        reg, sid = "w-%s-s%d" % (p["country"], st["id"]), 0
        report.append("CUR  W  %-28s → %s/%s (%.1f km)" % (p["id"], p["country"], st["name"], km))
    rows.append([p["id"], p["name"]["th"], p["name"]["en"], "curated", p["lat"], p["lng"], reg, sid, 1])
dump(os.path.join(OUT, "attractions.json"), {"src": "Hikari curated list; coordinates checked against " + SRC_TH + " and " + SRC_W,
                                            "f": ["id", "th", "en", "type", "lat", "lng", "region", "subdistrict", "curated"], "a": rows})

covered = {r[6] for r in rows if r[6].startswith("th-p")}
missing = [PNAME[p["id"]] for p in provs if "th-p%d" % p["id"] not in covered]

# ---------------------------------------------------------------------
# รายงาน
# ---------------------------------------------------------------------
print("== Thai data")
print("provinces %d · districts %d (skipped %d without subdistricts: %s) · subdistricts %d (own coords %d, district centroid %d)" % (
    TH_COUNTS["p"], TH_COUNTS["d"], len(skipped_d), ", ".join(d["name"]["th"] for d in skipped_d), TH_COUNTS["s"], n_sub_own, n_sub_fb))
print("districts without subdistrict coords (%d):" % len(fallback_log))
print("\n".join(fallback_log))
print("== World data: countries %d · states %d · cities %d (cap %d per state)" % (len(country_rows), n_states, n_cities, CITY_CAP))
print("== Attractions verification")
print("\n".join(report))
print("attractions: TH %d · world %d · curated %d · dropped %d %s" % (n_th, n_w, len(plist), len(dropped), dropped))
print("Thai provinces without any attraction: %d %s" % (len(missing), missing))
tot, n = 0, 0
for dp, _, fs in os.walk(OUT):
    for fn in fs:
        tot += os.path.getsize(os.path.join(dp, fn))
        n += 1
sz = lambda p: os.path.getsize(os.path.join(OUT, p))
print("== Size: %d files, %.2f MB total · th/provinces %.1f KB · th/search %.1f KB · world/countries %.1f KB · world/search %.1f KB · attractions %.1f KB · largest p-file %.1f KB · largest country %.1f KB" % (
    n, tot / 1048576, sz("th/provinces.json") / 1024, sz("th/search.json") / 1024, sz("world/countries.json") / 1024, sz("world/search.json") / 1024, sz("attractions.json") / 1024,
    max(os.path.getsize(os.path.join(OUT, "th", f)) for f in os.listdir(os.path.join(OUT, "th")) if f.startswith("p") and f != "provinces.json") / 1024,
    max(os.path.getsize(os.path.join(OUT, "world", f)) for f in os.listdir(os.path.join(OUT, "world")) if len(f) == 7) / 1024))
