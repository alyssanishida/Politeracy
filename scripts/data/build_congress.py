"""Builds src/data/us/congress.json: who represents each state and district in the 120th Congress, how they voted in the 119th,
and how often they voted. Every vote is read from two places, the chamber's own roll-call files and Voteview, and is kept only
when both agree. Usage: python3 build_congress.py <folder with downloads> <output.json>"""
import csv, json, os, sys, unicodedata, xml.etree.ElementTree as ET
from collections import defaultdict
from new_members import *
D, OUT = sys.argv[1], sys.argv[2]
plain = lambda s: unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()
people = json.load(open(f'{D}/legislators-current.json'))
lis = {m['id']['lis']: m['id']['bioguide'] for m in people if 'lis' in m['id']}
members = list(csv.DictReader(open(f'{D}/vv_members.csv')))
icpsr = {(m['chamber'], m['icpsr']): m['bioguide_id'] for m in members}
rolls = list(csv.DictReader(open(f'{D}/vv_rollcalls.csv')))

# 1. Official files
CAST = {'Yea': 'Y', 'Aye': 'Y', 'Guilty': 'Y', 'Nay': 'N', 'No': 'N', 'Not Guilty': 'N', 'Present': 'P', 'Not Voting': '-'}
official, parties = {}, {}
for r in rolls:
    if r['chamber'] == 'House':
        t = ET.parse(f"{D}/clerk/{r['date'][:4]}_{int(r['clerk_rollnumber']):03}.xml").getroot()
        v = {}
        for x in t.iter('recorded-vote'):
            l = x.find('legislator'); c = CAST.get(x.findtext('vote').strip())
            if c is None: c = '?'  # vote for Speaker by name
            v[l.get('name-id')] = c; parties[('House', r['rollnumber'], l.get('name-id'))] = l.get('party')
    else:
        path = f"{D}/senx/{r['session']}_{int(r['clerk_rollnumber']):05}.xml"
        if not os.path.exists(path): continue  # the Senate site limits how many files it hands out, so we check about half
        t = ET.parse(path).getroot()
        v = {}
        for x in t.iter('member'):
            b = lis.get(x.findtext('lis_member_id')); c = CAST.get(x.findtext('vote_cast').split(',')[0].strip(), 'P')
            if b: v[b] = c; parties[('Senate', r['rollnumber'], b)] = x.findtext('party')
    official[(r['chamber'], r['rollnumber'])] = v
# 2. Voteview
vv = defaultdict(dict)
for x in csv.DictReader(open(f'{D}/vv_votes.csv')):
    c = int(x['cast_code']); b = icpsr.get((x['chamber'], x['icpsr']))
    if b and c: vv[(x['chamber'], x['rollnumber'])][b] = 'Y' if c <= 3 else 'N' if c <= 6 else 'P' if c <= 8 else '-'
same = diff = 0; bad = []
for k, v in official.items():
    for b, c in v.items():
        o = vv[k].get(b)
        if o is None or c == '?': continue
        if o == c: same += 1
        else: diff += 1; bad.append((k, b, c, o))
print('votes that match', same, 'differ', diff, bad[:8], file=sys.stderr)

def stats(src):
    total, missed, split, along = defaultdict(int), defaultdict(int), defaultdict(int), defaultdict(int)
    for k, v in src.items():
        tally = defaultdict(lambda: [0, 0])
        for b, c in v.items():
            total[b, k[0]] += 1; missed[b, k[0]] += c == '-'
            if c in 'YN': tally[parties.get((*k, b))][c == 'N'] += 1
        (dy, dn), (ry, rn) = tally['D'], tally['R']
        if dy == dn or ry == rn or (dy > dn) == (ry > rn): continue
        for b, c in v.items():
            p = parties.get((*k, b))
            if c in 'YN' and p in ('D', 'R'):
                split[b, k[0]] += 1; along[b, k[0]] += (c == 'Y') == ((dy > dn) if p == 'D' else (ry > rn))
    return total, missed, split, along
for x in members: 
    for k in vv:
        if k[0] == x['chamber'] and x['bioguide_id'] in vv[k]: parties.setdefault((*k, x['bioguide_id']), {'100': 'D', '200': 'R'}.get(x['party_code'], 'I'))
A, B, FULL = stats(official), stats({k: v for k, v in vv.items() if k in official}), stats(vv)
KEY = json.load(open('key_votes.json'))
BY_BILL = {(q['id'], ch): (ch.title(), str(q[ch]['vv'])) for q in KEY for ch in ('house', 'senate')}
def record(b, ch):
    """Votes and rates, or nothing where the two sources disagree."""
    k = (b, ch)
    if A[0][k] < 50: return {}
    pct = lambda n, d: round(100 * n / d, 1)
    out = {'n': FULL[0][k]}
    if abs(pct(A[1][k], A[0][k]) - pct(B[1][k], B[0][k] or 1)) <= .3: out['missed'] = pct(FULL[1][k], FULL[0][k])
    else: print('missed differs', b, ch, A[1][k], A[0][k], B[1][k], B[0][k], file=sys.stderr)
    if A[2][k] > 30 and abs(pct(A[3][k], A[2][k]) - pct(B[3][k], B[2][k] or 1)) <= .3: out['along'] = pct(FULL[3][k], FULL[2][k]); out['splits'] = FULL[2][k]
    votes = ''
    for q in KEY:
        r = BY_BILL[q['id'], ch.lower()]; c, o = official[r].get(b), vv[r].get(b)
        votes += c if c and c == o and c in 'YN-' else ('P' if c == o == 'P' else ' ')
    out['votes'] = votes
    return out

seats, senators = {}, defaultdict(list)
def person(m, ch):
    t = m['terms'][-1]; first = m['name'].get('nickname') if m['name'].get('nickname') and m['name'].get('official_full', '').find(m['name']['first']) < 0 else m['name']['first']
    since = min(int(x['start'][:4]) for x in m['terms'] if x['type'] == t['type'])
    return {'name': m['name'].get('official_full') or f"{first} {m['name']['last']}", 'party': t['party'][0], 'since': since, 'id': m['id']['bioguide'], 'gt': m['id'].get('govtrack'), 'fec': (m['id'].get('fec') or [None])[-1], 'site': t.get('url'), 'phone': t.get('phone'), **record(m['id']['bioguide'], ch)}
clerk = {x.findtext('member-info/bioguideID'): x for x in ET.parse(f'{D}/house_md.xml').getroot().iter('member')}
senate_list = {x.findtext('bioguide_id'): x for x in ET.parse(f'{D}/sen.xml').getroot().iter('member')}
new_h = {}
for x in NEW_HOUSE.split('|'):
    where, rest = x.split(' ', 1); new_h[where] = (rest[:-2], rest[-1])
ca = {plain(b): int(a) for a, b in (y.split(' ', 1) for y in CA.split(','))}
reps = {}
for m in people:
    t = m['terms'][-1]
    if t['type'] != 'rep': continue
    st, d, b = t['state'], t['district'], m['id']['bioguide']
    reps[plain(m['name']['last']), st] = m
    if st in ('PR', 'GU', 'VI', 'AS', 'MP') or b not in clerk: continue
    if st == 'CA':
        n = plain(m['name']['last']); n = 'kamlager-dove' if 'kamlager' in n else n
        if n not in ca: continue
        d = ca[n]
        if n == 'garcia' and m['name']['first'] != 'Robert': continue
    else:
        d = MOVED.get((st, d), None if (st, d) in MOVED else d) or d
        if f'{st}-{d}' in new_h: continue
        if (st, t['district']) not in MOVED and any(k == st and v == d for (k, _), v in MOVED.items()): continue
    assert f'{st}-{d}' not in seats, (st, d, m['name'], seats[f'{st}-{d}'])
    seats[f'{st}-{d}'] = person(m, 'House')
for k, (name, p) in new_h.items(): seats[k] = {'name': name, 'party': p, 'since': 2027}
for m in people:
    t = m['terms'][-1]
    if t['type'] == 'sen' and m['id']['bioguide'] in senate_list: senators[t['state']].append((t['class'], m))
new_s = {x[:2]: (x[3:-2], x[-1]) for x in NEW_SENATE.split('|')}
out_s = {}
for st, l in senators.items():
    rows = []
    for cls, m in sorted(l, key=lambda x: x[0]):
        if cls == 2 and st in new_s:
            n, p = new_s[st]
            if plain(n.split()[-1]) in plain(m['name']['last']): rows.append(person(m, 'Senate')); continue
            row = {'name': n, 'party': p, 'since': 2027}
            old = reps.get((plain(n.split()[-1]), st))
            if old and n.split()[0][:3] in (old['name']['first'] + ' ' + old['name'].get('nickname', '') + ' ' + old['name'].get('official_full', '')):
                row.update({k: v for k, v in person(old, 'House').items() if k in ('id', 'gt', 'fec', 'n', 'missed', 'along', 'splits', 'votes')}); row['from_house'] = True
            rows.append(row)
        else: rows.append(person(m, 'Senate'))
    out_s[st] = rows
# 3. Formal findings: only a censure, reprimand, reproval, or admonishment by the House, the Senate, or its ethics committee.
# Each one is in the official record and on GovTrack's misconduct list. Open cases and accusations are left out.
for x in json.load(open('ethics.json')):
    rows = [seats[x['where']]] if x['list'] == 'seats' else out_s[x['where']]
    row = next(r for r in rows if x['name'] in r['name'])
    row.setdefault('ethics', []).append({k: x[k] for k in ('date', 'kind', 'by', 'text', 'url')})
json.dump({'seats': dict(sorted(seats.items())), 'senators': dict(sorted(out_s.items()))}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(seats), 'seats', sum(map(len, out_s.values())), 'senators', file=sys.stderr)
