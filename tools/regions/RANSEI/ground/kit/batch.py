"""What a batch has to draw, read from the atlas:  python -B tools/regions/RANSEI/ground/kit/batch.py <W1 .. W19, E1 .. E25>   (run it from the worktree)
Without a batch it lists them all in story order, with every map of each."""
import json, os, sys
sys.stdout.reconfigure(encoding="utf8")
G = 'tools/regions/RANSEI/ground/'
a = json.load(open(G + 'atlas.json', encoding='utf8'))
sys.path.insert(0, 'tools/mapkit')
places, first, of = {m['id']: m for m in a['maps']}, {}, {}
short = lambda i: places[i]['name'][6:]
for b in a['batches']:
    for i in b['maps']:
        of[i] = b['id']
        first.setdefault(places[i]['layout'], (b['id'], places[i]))
ids = [b['id'] for b in a['batches']]
if len(sys.argv) < 2:
    for b in a['batches']:
        print('%-4s %d maps, %s: %s' % (b['id'], len(b['maps']), b.get('what') or b.get('title') or '', ' '.join(map(short, b['maps']))))
    sys.exit()
want = sys.argv[1]
assert want in ids, 'batches: ' + ' '.join(ids)
from plan import constant
wait = []
story = json.load(open(G + 'chokes.json', encoding='utf8'))
number = {s['id']: n for n, s in enumerate(story['steps'], 1)}
words = lambda w: '; '.join(w) if isinstance(w, list) else w
wish = lambda m: isinstance(m['sheet'], str)
for layout, (b, m) in first.items():
    if b != want:
        continue
    users = [p for p in a['maps'] if p['layout'] == layout]
    names, many = [p['name'] for p in users], len(users) > 1
    name = m['name'] if layout == 'LAYOUT_' + constant(m['name']) else 'Ransei' + layout[len('LAYOUT_RANSEI_'):].title().replace('_', '')
    if wish(m):
        wait.append('%s (%s)' % (name, m['sheet']))
    print('\n%s.json   %s %dx%d, sheet %s%s' % (name, m['kind'], *m['size'], json.dumps(m['sheet']) + (', STILL A WISH' if wish(m) else ''), '   DRAWN ALREADY' if os.path.exists(G + 'plans/' + name + '.json') else ''))
    print('   ' + m['memorable'] + ('   [one plan for %d maps: %s]' % (len(users), ', '.join(n[6:] for n in names)) if many else ''))
    print('   land   %s, opens after step %s%s' % (m['place'], m['opens'], '' if not m['opens'] else ' ' + story['steps'][m['opens'] - 1]['id']))
    for p in users:
        tag = p['name'][6:] + ': ' if many else ''
        if p.get('shape') and (p is m or p['shape'] != m.get('shape')):
            print('   shape  ' + tag + p['shape'])
        if p.get('places'):
            print('   places ' + tag + ', '.join(p['places']))
        for h in p.get('holds', []):
            print('   holds  ' + tag + h)
        if p.get('fly'):
            print('   fly    %sFLY lands here%s' % (tag, ', but only after a first visit on foot' if p.get('flyAfterVisit') else '; ' + p['flyIf']['what'] if p.get('flyIf') else ''))
    spots = {s: [p['name'][6:] for p in users if s in p.get('spots', [])] for p in users for s in p.get('spots', [])}
    if spots:
        print('   spots  ' + ', '.join(s + (' (only %s uses it)' % ', '.join(w) if len(w) < len(users) else '') for s, w in sorted(spots.items())))
    for j in m['joins']:
        o = places[j['map']]
        print('   exit {"side": "%s", "from": %s, "to": %s}   over %s   to %s%s' % (j['side'], j['from'], j['to'], j['road'], o['name'], '' if of[o['id']] == want else ', which batch %s draws' % of[o['id']]))
    for e in m.get('seams', []):
        print('   closed border  to %s, wherever no exit is: %s' % (places[e['map']]['name'], e['what']))
    for e in m.get('rivers', []):
        bar = next((r for r in story['rivers'] if {r['map'], r['to_map']} == {m['name'][6:], short(e['map'])}), None)
        here = bar and bar['map'] == m['name'][6:]
        if not bar:
            tail = 'open water, no bar'
        else:
            tail = ('%s, it goes after step %d %s' % ('its bar stands here: spot "%s"' % bar['spot'] if here else 'its bar stands on %s' % bar['map'], number[bar['step']], bar['step'])) if bar.get('step') else 'barred for good, %s' % ('the bar stands here' if here else 'the bar stands on %s' % bar['map'])
        print('   river  over the %s border to %s, %d to %d, %s: %s' % (e['side'], places[e['map']]['name'], e['from'], e['to'], tail, e['what']))
    for s in story['steps']:
        for k in s['necks']:
            if 'Ransei' + k['map'] in names:
                print('   neck  spot "%s", %d wide, %s, after step %d %s: %s' % (k['spot'], k['width'], {'border': 'at the border to ', 'door': 'before the door ', 'river': 'over the river to '}[k['at']] + k['to'], number[s['id']], s['id'], k['who']))
    for s in story['shut']:
        if m['name'][6:] in s['between']:
            print('   shut  %s until step %d, by %s: %s%s' % (' - '.join(s['between']), s['open'], s['kind'], s['by'], '' if s['kind'] != 'cliff' else ' (the face stands wholly on %s)' % s['between'][0]))
    for s in story['links']:
        if 'Ransei' + s['from'].split(' ')[0] in names or 'Ransei' + s['to'].split(' ')[0] in names:
            print('   link  %s, %s to %s, %s: %s' % (s['kind'], s['from'], s['to'], 'after step %d' % s['open'] if s['open'] else 'from the start', s['note']))
    for d in m['doors']:
        print('   door "%s" to %s "%s"' % (d['door'], 'its own place, one each' if many else places[d['map']]['name'], d['to']))
old = sorted({places[i]['layout'] for i in of if of[i] == want and first[places[i]['layout']][0] != want})
for w in sorted({m['sheet'] for l, (b, m) in first.items() if b == want and wish(m)}):
    print('\nwish %s: %s' % (w, words(a['sheetWishes'][w.split(':')[1] if w not in a['sheetWishes'] else w])))
    for k, v in a.get('smallSets', {}).items():
        if 'the small set ' + k in a['sheetWishes'][w.split(':')[1]]:
            print('   its small set %s: %s' % (k, words(v)))
print('\nrooms an earlier batch draws: %s\ncannot be drawn yet, their sheet is still a wish: %s' % (', '.join(old) or 'none', ', '.join(wait) or 'none'))
print('\nfor region --only:  ' + ' '.join(places[i]['name'] for i in of if of[i] == want))
