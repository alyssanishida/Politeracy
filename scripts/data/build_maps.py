"""Builds src/data/us/counties.json and chicago-map.json, the outlines the voting map draws.
Inputs: counties-10m.json from the us-atlas 3.0.1 package, Census cb_2020_us_zcta520_500k.zip (ZIP code areas), and Census tl_2025_us_primaryroads.zip saved as roads.zip.
Usage: python3 build_maps.py <folder with downloads> <output folder>. Needs pyshp."""
import json, sys
import shapefile
D, OUT = sys.argv[1], sys.argv[2]
STEP = .0006  # how far a line may move when it is simplified, in degrees

def save(name, data): json.dump(data, open(f'{OUT}/{name}', 'w'), separators=(',', ':'), ensure_ascii=False)

atlas = json.load(open(f'{D}/counties-10m.json'))
shapes = [g for g in atlas['objects']['counties']['geometries'] if g.get('arcs') and int(g['id'][:2]) <= 56]
used, arcs = {}, []
def keep(i):
    """Renumbers the borders so only the ones in use are saved. ~i means the same border drawn backward."""
    k = ~i if i < 0 else i
    if k not in used: used[k] = len(arcs); arcs.append(atlas['arcs'][k])
    return ~used[k] if i < 0 else used[k]
walk = lambda a: keep(a) if isinstance(a, int) else [walk(x) for x in a]
counties = [[g['id'], g['properties']['name'], 'P' if g['type'] == 'Polygon' else 'M', walk(g['arcs'])] for g in shapes]
save('counties.json', {'transform': atlas['transform'], 'arcs': arcs, 'counties': counties})

def simplify(p):
    """Drops points that sit almost on a straight line (Douglas-Peucker)."""
    if len(p) < 3: return p
    (ax, ay), (bx, by) = p[0], p[-1]
    length = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5
    gap = lambda q: abs((bx - ax) * (ay - q[1]) - (ax - q[0]) * (by - ay)) / length if length else ((q[0] - ax) ** 2 + (q[1] - ay) ** 2) ** .5
    i = max(range(1, len(p) - 1), key=lambda k: gap(p[k]))
    return simplify(p[:i + 1])[:-1] + simplify(p[i:]) if gap(p[i]) > STEP else [p[0], p[-1]]
flat = lambda p: [round(v * 1e4) for xy in simplify(p) for v in xy[:2]]
def parts(shape):
    cuts = [*shape.parts, len(shape.points)]
    return [shape.points[a:b] for a, b in zip(cuts, cuts[1:])]

zips = {}
for r in shapefile.Reader(f'{D}/cb_2020_us_zcta520_500k.zip').iterShapeRecords():
    if r.record['ZCTA5CE20'].startswith('606'): zips[r.record['ZCTA5CE20']] = [flat(p) for p in parts(r.shape)]
roads = {}
WEST, SOUTH, EAST, NORTH = -87.95, 41.62, -87.5, 42.05
for r in shapefile.Reader(f'{D}/roads.zip').iterShapeRecords():
    name, (w, s, e, n) = r.record['FULLNAME'], r.shape.bbox
    if name.startswith('I- ') and name[3:].strip().isdigit() and w < EAST and e > WEST and s < NORTH and n > SOUTH:
        for p in parts(r.shape):
            near = [q for q in p if WEST <= q[0] <= EAST and SOUTH <= q[1] <= NORTH]
            if len(near) > 1: roads.setdefault(name, []).append(flat(near))
save('chicago-map.json', {'zips': zips, 'roads': roads})
print(len(counties), 'counties', len(zips), 'ZIP codes', {k: len(v) for k, v in roads.items()})
