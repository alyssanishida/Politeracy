"""Builds src/data/us/zips.json: for every Census ZIP area, its center point, county, post office city, and 2027 congressional districts.
Inputs: Census ZCTA-to-block file (zb.txt, cut to ZIP, block, block name, and land area), 2025 ZCTA gazetteer, 120th Congress block file results (z_cd.json), and the BSD `zipcodes` package.
Usage: python3 build_zips.py <folder with downloads> <output.json>"""
import json, re, sys
from collections import defaultdict
D, OUT = sys.argv[1], sys.argv[2]
FIPS = dict(x.split(':') for x in '01:AL 02:AK 04:AZ 05:AR 06:CA 08:CO 09:CT 10:DE 11:DC 12:FL 13:GA 15:HI 16:ID 17:IL 18:IN 19:IA 20:KS 21:KY 22:LA 23:ME 24:MD 25:MA 26:MI 27:MN 28:MS 29:MO 30:MT 31:NE 32:NV 33:NH 34:NJ 35:NM 36:NY 37:NC 38:ND 39:OH 40:OK 41:OR 42:PA 44:RI 45:SC 46:SD 47:TN 48:TX 49:UT 50:VT 51:VA 53:WA 54:WV 55:WI 56:WY'.split())
cd = json.load(open(f'{D}/z_cd.json'))
county = defaultdict(lambda: defaultdict(int))
with open(f'{D}/zb.txt', encoding='utf-8-sig') as f:
    next(f)
    for line in f:
        p = line.split('|')
        county[p[0]][p[1][:5]] += int(p[3]) + 1
point = {}
with open(f'{D}/2025_Gaz_zcta_national.txt') as f:
    head = [h.strip() for h in next(f).split('|')]; la, lo = head.index('INTPTLAT'), head.index('INTPTLONG')
    for line in f:
        p = line.split('|'); point[p[0].strip()] = (float(p[la]), float(p[lo]))
code = open(f'{D}/npm/zipcodes-8.0.0/package/lib/codes.js').read()
city = {z: c for z, c in re.findall(r'"?(\d{5})"?\s*:\s*\{[^{}]*?"?city"?\s*:\s*"([^"]+)"', code)}
print(len(city), 'cities', len(point), 'points')
rows = []
for z, share in sorted(cd.items()):
    total = sum(share.values()) or 1
    ds = [k for k, v in sorted(share.items(), key=lambda x: -x[1]) if v / total >= .01]
    ds = [f"{FIPS[k[:2]]}-{0 if k[2:] in ('00', '98') else int(k[2:])}" for k in ds if k[:2] in FIPS]
    if not ds or z not in point: continue
    rows.append((z, *point[z], ' '.join(ds), max(county[z], key=county[z].get) if county[z] else '', city.get(z, '')))
def index(values):
    seen = {}; ids = [seen.setdefault(v, len(seen)) for v in values]
    return list(seen), ids
districts, di = index([r[3] for r in rows]); counties, ci = index([r[4] for r in rows]); cities, ni = index([r[5] for r in rows])
prev = 0; gaps = []
for r in rows: gaps.append(int(r[0]) - prev); prev = int(r[0])
json.dump({'zip': gaps, 'lat': [round(r[1] * 100) for r in rows], 'lng': [round(-r[2] * 100) for r in rows], 'cd': di, 'co': ci, 'ci': ni, 'districts': districts, 'counties': counties, 'cities': cities}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(rows), 'zips', len(districts), len(counties), len(cities), 'missing city', sum(not r[5] for r in rows))
print([r for r in rows if r[0] in ('60614', '90210', '10001', '73301', '82801', '20001', '99501', '06510')])
