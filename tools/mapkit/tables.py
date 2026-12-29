"""The tables of the towns' and caves' own tilesets (sheets/secondary_*.json): look at a set, make an entry, check them all.

From the top of the repository, "python -B tools/mapkit/tables.py" and then:

  sets [game]                    the second sets there are, with the maps that use each
  sheet game Set out.png         a set's tiles with their numbers (red = blocks, grey = on no map)
  letter game Set "760+ 699" [strict]     a ground made of these tiles, as a table entry
                                      ("736 737 | 700-709": the second list counts as inside)
  rock game Set 520+             a cliff whose nine edges begin at 520, as a table entry
  thing game Set 530 1x2 [dx,dy] the thing whose tile 530 stands dx,dy from its top left corner
  proof file.json out.png        draws every ground and thing in a table, to look at
  check [file.json ..]           looks every number up on the real maps; ends 1 when one is not found

`760+` is the 3x3 block from 760 (rows eight apart), `5-9` a run.
A ground's nine tiles are told apart by its sides: on the real maps, which of a tile's neighbours belong to the ground too.
The table's `with` lists, for a ground, other tiles it runs into without an edge (one paving into another).
A cliff has another rule: its nine edges are named by hand and confirmed by the neighbours they have on the real maps.
A neighbour that blocks says nothing (a house stands ON paving), unless the ground is `strict` (fences, rock: nothing covers them).
"""
import collections
import glob
import json
import os
import sys

import gamedata as G

HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = os.path.join(HERE, 'sheets')
NINE = ('tl', 't', 'tr', 'l', 'm', 'r', 'bl', 'b', 'br')
INNER = ('tl', 'tr', 'bl', 'br')          # the corner of the tile that shows the other ground


def users():
    """{(game, primary, secondary): [map names]} of every real map on disk"""
    out, layouts = collections.defaultdict(list), {}
    for p in sorted(glob.glob(os.path.join(G.DATA, 'maps', '*_map.json'))):
        name = os.path.basename(p)[:-9]
        if name.startswith(G.MADE):
            continue
        try:
            lay = G.read('maps/%s_map.json' % name)['layout']
            if lay not in layouts:
                L = G.read('layouts/%s.json' % lay)
                layouts[lay] = (L.get('game'), L['primary_tileset'], L['secondary_tileset'])
        except (OSError, KeyError, ValueError):
            continue
        out[tuple((v or '').replace('gTileset_', '') for v in layouts[lay])].append(name)
    return out


def load(names):
    """the maps, each layout once"""
    seen, maps = set(), []
    for n in names:
        m = G.Map(n)
        if m.layout['id'] not in seen:
            seen.add(m.layout['id'])
            maps.append(m)
    return maps


def ids(text):
    out = []
    for p in str(text).replace(',', ' ').split():
        if p.endswith('+'):
            a = int(p[:-1])
            out += [a + r * 8 + c for r in range(3) for c in range(3)]
        elif '-' in p:
            a, b = p.split('-')
            out += range(int(a), int(b) + 1)
        else:
            out.append(int(p))
    return out


def role(up, down, left, right):
    """the name of a tile whose named sides are open: one of the nine, or a piece of a run one tile wide"""
    if up and down and left and right:
        return 'one'
    if left and right:
        return 'v' + ('t' if up else 'b' if down else 'm')
    if up and down:
        return 'h' + ('l' if left else 'r' if right else 'm')
    return NINE[(0 if up else 2 if down else 1) * 3 + (0 if left else 2 if right else 1)]


def places(maps, members, strict=False, beside=()):
    """for each tile of the ground on the maps: (id, its role, sure). Not sure = a blocking or missing neighbour was guessed at."""
    own = set(members)
    M = own | set(beside)
    for m in maps:
        def open_side(x, y):
            if not (0 <= x < m.w and 0 <= y < m.h):
                return None
            if m.id(x, y) in M:
                return False
            return True if strict or not m.solid(x, y) else None
        for y in range(m.h):
            for x in range(m.w):
                i = m.id(x, y)
                if i not in own:
                    continue
                s = [open_side(x, y - 1), open_side(x, y + 1), open_side(x - 1, y), open_side(x + 1, y)]
                r, sure = role(*map(bool, s)), None not in s
                if r == 'm':
                    c = [open_side(x - 1, y - 1), open_side(x + 1, y - 1), open_side(x - 1, y + 1), open_side(x + 1, y + 1)]
                    cut = [n for n, v in zip(INNER, c) if v]
                    sure = sure and None not in c
                    r = 'm' if not cut else 'i' + cut[0] if len(cut) == 1 else 'more'
                yield i, r, sure, m, x, y


def letter(maps, members, strict=False, beside=()):
    """a ground's table entry: for each role the tile the real maps use there above all, null for a role they never show"""
    sure, loose, on, solid = (collections.defaultdict(collections.Counter) for _ in range(4))
    inside = set(members) | set(beside)
    for i, r, ok, m, x, y in places(maps, members, strict, beside):
        (sure if ok else loose)[r][i] += 1
        solid[i][m.solid(x, y)] += 1
        for a, b in ((x, y - 1), (x, y + 1), (x - 1, y), (x + 1, y)):
            if 0 <= a < m.w and 0 <= b < m.h and m.id(a, b) not in inside and (strict or not m.solid(a, b)):
                on[0][m.id(a, b)] += 1

    total = {i: sum(c.values()) for i, c in solid.items()}

    def best(r):
        c = sure.get(r) or loose.get(r)
        if not c:
            return None
        most = max(c.values())
        if r == 'm':
            return c.most_common(1)[0][0]
        # a tile that is seldom anything else beats a plain middle that also happens to stand there
        return max((i for i in c if c[i] * 4 >= most), key=lambda i: (c[i] * c[i] / total[i], c[i], -i))
    e = {'blob': [best(r) for r in NINE], 'inner': {c: best('i' + c) for c in INNER}}
    thin = {'h': [best(r) for r in ('hl', 'hm', 'hr')], 'v': [best(r) for r in ('vt', 'vm', 'vb')], 'one': best('one')}
    thin = {k: v for k, v in thin.items() if v and v != [None] * 3}
    if thin:
        e['thin'] = thin
    named = set(numbers(e))
    also = [i for i in members if i not in named and i in solid]
    if also:
        e['also'] = also
    e['solid'] = int(sum(c[True] for c in solid.values()) > sum(c[False] for c in solid.values()))
    if strict:
        e['strict'] = 1
    if on[0]:
        e['on'] = on[0].most_common(1)[0][0]
    return e


# which tile of a cliff's nine stands beside which: (one, right or below, other)
JOINS = (('tl', 0, 't'), ('t', 0, 't'), ('t', 0, 'tr'), ('l', 0, 'm'), ('m', 0, 'r'), ('bl', 0, 'b'), ('b', 0, 'b'), ('b', 0, 'br'),
         ('tl', 1, 'l'), ('l', 1, 'l'), ('l', 1, 'bl'), ('t', 1, 'm'), ('m', 1, 'b'), ('tr', 1, 'r'), ('r', 1, 'r'), ('r', 1, 'br'))
# a cliff that turns inwards: the tile whose open corner is this one has these beside and above or below it
TURNS = {'tl': ((-1, 0, 't'), (0, -1, 'l')), 'tr': ((1, 0, 't'), (0, -1, 'r')), 'bl': ((-1, 0, 'b'), (0, 1, 'l')), 'br': ((1, 0, 'b'), (0, 1, 'r'))}


def joins(maps, outer):
    """{place: how often the real maps join that edge of a cliff to the next one of its nine}"""
    n = collections.Counter()
    want = collections.defaultdict(list)
    for a, down, b in JOINS:
        want[outer[NINE.index(a)], down, outer[NINE.index(b)]].append((a, b))
    for m in maps:
        for y in range(m.h):
            for x in range(m.w):
                for down in (0, 1):
                    if x + 1 - down < m.w and y + down < m.h:
                        for a, b in want.get((m.id(x, y), down, m.id(x + 1 - down, y + down)), ()):
                            n[a] += 1
                            n[b] += 1
    return n


def turns(maps, outer):
    """{corner: Counter of the blocking tiles the real maps put where a cliff turns inwards}"""
    n = {k: collections.Counter() for k in TURNS}
    for m in maps:
        for y in range(m.h):
            for x in range(m.w):
                for k, sides in TURNS.items():
                    if m.solid(x, y) and all(0 <= x + a < m.w and 0 <= y + b < m.h and m.id(x + a, y + b) in (outer[NINE.index(p)], outer[NINE.index(k)]) for a, b, p in sides):
                        n[k][m.id(x, y)] += 1
    return n


def rock(maps, outer):
    """a cliff's entry in the kit's own shape: `outer` its nine edges, `joint` the tiles where it turns inwards"""
    joint = {}
    for k, c in turns(maps, outer).items():
        c = collections.Counter({i: v for i, v in c.items() if i not in outer and v > 1})
        if c:
            joint[k] = c.most_common(1)[0][0]
    return {'solid': 1, 'rock': {'flat': outer[4], 'outer': outer, 'inner': outer, 'joint': joint}}


def numbers(entry):
    """every id a ground's entry names"""
    if 'rock' in entry:
        return entry['rock']['outer'] + list(entry['rock']['joint'].values()) + entry.get('also', [])
    t = entry.get('thin', {})
    out = list(entry['blob']) + list(entry.get('inner', {}).values()) + t.get('h', []) + t.get('v', []) + [t.get('one')] + entry.get('also', [])
    return [i for i in out if i is not None]


def is_ground(maps, i, solid):
    """a walkable tile with nothing drawn above the player's feet: what a thing stands on, not a part of it"""
    t = maps[0].tiles
    return not solid and i < t.split and not any(t.parts(i)[4:]) and not t.behavior(i)


def is_over(maps, i, solid):
    """a walkable tile whose upper half is drawn over the player: he walks behind it"""
    t = maps[0].tiles
    return int(not solid and (t.attribute(i) >> 29) & 3 != 1 and any(t.parts(i)[4:]))


def thing(maps, tile, w, h, dx=0, dy=0, ground=(), at=None):
    """a thing's table entry: the rectangle around `tile` as it stands most often, null where the ground shows or the places differ"""
    found = []
    for m in maps:
        for y in range(m.h):
            for x in range(m.w):
                if m.id(x, y) == tile and 0 <= x - dx and x - dx + w <= m.w and 0 <= y - dy and y - dy + h <= m.h:
                    if at and (m.name, x - dx, y - dy) != tuple(at):
                        continue
                    found.append((m, x - dx, y - dy))
    if not found:
        return None
    n, cells = len(found), []
    for r in range(h):
        for c in range(w):
            k = collections.Counter((m.id(x + c, y + r), m.solid(x + c, y + r)) for m, x, y in found)
            (i, s), many = k.most_common(1)[0]
            cells.append((None, 0) if i in ground or is_ground(maps, i, s) or many * 2 < n + (n > 1) else (i, int(s)))
    same = [f for f in found if all(i is None or f[0].id(f[1] + k % w, f[2] + k // w) == i for k, (i, s) in enumerate(cells))]
    if not same:
        return None
    m, x, y = same[0]
    # leave off empty rows and columns round it
    full = [(k % w, k // w) for k, (i, s) in enumerate(cells) if i is not None]
    if not full:
        return None
    (x0, x1), (y0, y1) = ((min(v), max(v) + 1) for v in zip(*full))
    x, y = x + x0, y + y0
    grid = lambda v: [v[r * w + x0:r * w + x1] for r in range(y0, y1)]
    return {'ids': grid([i for i, s in cells]), 'solid': grid([s for i, s in cells]),
            'over': grid([0 if i is None else is_over(maps, i, s) for i, s in cells]), 'at': [m.name, x, y], 'seen': len(same)}


def check(table):
    """[(what, problem)] for each number the real maps do not show used the way the table says"""
    bad, maps = [], load(table['maps'])
    for name, e in table['letters'].items():
        if 'rock' in e:
            n, t = joins(maps, e['rock']['outer']), turns(maps, e['rock']['outer'])
            bad += [('%s %s' % (name, k), '%d never joins the next edge' % i) for k, i in zip(NINE, e['rock']['outer']) if not n[k]]
            bad += [('%s joint %s' % (name, k), '%d is never there' % i) for k, i in e['rock']['joint'].items() if not t[k][i]]
            there = {m.id(x, y) for m in maps for y in range(m.h) for x in range(m.w)}
            bad += [('%s also' % name, '%d is on no map' % i) for i in e.get('also', []) if i not in there]
            continue
        seen = collections.Counter((i, r) for i, r, *_ in places(maps, set(numbers(e)), e.get('strict'), table.get('with', {}).get(name, ())))
        t = e.get('thin', {})
        claims = list(zip(NINE, e['blob'])) + [('i' + k, v) for k, v in e.get('inner', {}).items()]
        claims += list(zip(('hl', 'hm', 'hr'), t.get('h', []))) + list(zip(('vt', 'vm', 'vb'), t.get('v', []))) + [('one', t.get('one'))]
        used = collections.Counter()
        for (i, r), n in seen.items():
            used[i] += n
        bad += [('%s %s' % (name, r), '%d is never there' % i) for r, i in claims if i is not None and not seen[i, r]]
        bad += [('%s also' % name, '%d is on no map' % i) for i in e.get('also', []) if not used[i]]
    for name, e in table['things'].items():
        g, s = e['ids'], e['solid']
        n = agree = 0
        for m in maps:
            for y in range(m.h - len(g) + 1):
                for x in range(m.w - len(g[0]) + 1):
                    if all(i is None or m.id(x + c, y + r) == i for r, row in enumerate(g) for c, i in enumerate(row)):
                        n += 1
                        agree += all(i is None or m.solid(x + c, y + r) == bool(s[r][c]) for r, row in enumerate(g) for c, i in enumerate(row))
        if not n:
            bad.append((name, 'stands nowhere'))
        elif not agree:
            bad.append((name, 'never blocks the way the table says'))
        elif n != e['seen']:
            bad.append((name, 'stands %d times, not %d' % (n, e['seen'])))
    return bad


def sample(e):
    """a small patch of a ground with every role in it, as rows of ids"""
    b, n = (e['rock']['outer'], e['rock']['joint']) if 'rock' in e else (e['blob'], e.get('inner', {}))
    P = ['.######.', '.######.', '.##..###', '.##..###', '.######.', '..####..']
    on, out = e.get('on'), []
    inside = lambda x, y: 0 <= y < len(P) and 0 <= x < len(P[0]) and P[y][x] == '#'
    for y, row in enumerate(P):
        line = []
        for x, ch in enumerate(row):
            if ch != '#':
                line.append(on)
                continue
            r = role(*(not inside(x + a, y + d) for a, d in ((0, -1), (0, 1), (-1, 0), (1, 0))))
            i = b[NINE.index(r)] if r in NINE else None
            if r == 'm':
                cut = [k for k, (a, d) in zip(INNER, ((-1, -1), (1, -1), (-1, 1), (1, 1))) if not inside(x + a, y + d)]
                i = n.get(cut[0]) if cut else i
            line.append(i)
        out.append(line)
    return out


def proof(table):
    """every ground and thing of a table on one picture; magenta = null"""
    from PIL import Image, ImageDraw, ImageFont
    t, f = load(table['maps'])[0].tiles, ImageFont.load_default(12)
    grids = []
    for name, e in table['letters'].items():
        grids.append((name, sample(e)))
        th = e.get('thin', {})
        if th:
            grids.append((name + ' h', [th.get('h', [None] * 3), [th.get('one')] + [None] * 2]))
            grids.append((name + ' v', [[i] for i in th.get('v', [None] * 3)]))
        if e.get('also'):
            a = e['also']
            grids.append((name + ' also', [a[k:k + 8] + [None] * (8 - len(a[k:k + 8])) for k in range(0, len(a), 8)]))
    grids += [('%s x%d' % (k, e['seen']), e['ids']) for k, e in table['things'].items()]
    ims, x, y, high = [], 0, 0, 0
    for name, g in grids:
        im = Image.new('RGB', (max(len(g[0]) * 32, int(f.getlength(name)) + 2), len(g) * 32 + 14), 'white')
        ImageDraw.Draw(im).text((0, 0), name, fill='black', font=f)
        for r, row in enumerate(g):
            for c, i in enumerate(row):
                im.paste(t.picture(i).resize((32, 32), 0) if i is not None else (255, 0, 255), (c * 32, 14 + r * 32, c * 32 + 32, 46 + r * 32))
        if x + im.width > 1500:
            x, y, high = 0, y + high + 6, 0
        ims.append((im, x, y))
        x, high = x + im.width + 8, max(high, im.height)
    out = Image.new('RGB', (1500, y + high), 'white')
    for im, x, y in ims:
        out.paste(im, (x, y))
    return out


def sheet(maps):
    """the second set's tiles with their numbers above them"""
    from PIL import Image, ImageDraw, ImageFont
    t, f = maps[0].tiles, ImageFont.load_default(11)
    n, solid = collections.Counter(), collections.Counter()
    for m in maps:
        for y in range(m.h):
            for x in range(m.w):
                n[m.id(x, y)] += 1
                solid[m.id(x, y)] += m.solid(x, y)
    rows = [range(k, k + 8) for k in range(t.split, len(t), 8)]
    rows = [r for r in rows if any(n[i] for i in r)]
    high = (len(rows) + 3) // 4
    im = Image.new('RGB', (4 * 380, high * 46), 'white')
    d = ImageDraw.Draw(im)
    for k, r in enumerate(rows):
        for c, i in enumerate(r):
            x, y = k // high * 380 + c * 46, k % high * 46
            im.paste(t.picture(i).resize((32, 32), 0) if n[i] else (230, 230, 230), (x, y + 13, x + 32, y + 45))
            d.text((x, y), str(i), fill='red' if solid[i] * 2 > n[i] else 'black', font=f)
    return im


def main(a):
    if a[:1] == ['sets']:
        for (game, p, s), names in sorted(users().items(), key=str):
            if len(a) < 2 or a[1] == game:
                print(game, p, '+', s, len(names), ' '.join(names[:8]))
    elif a[:1] == ['check']:
        total = 0
        for p in a[1:] or sorted(glob.glob(os.path.join(SHEETS, 'secondary_*.json'))):
            with open(p, encoding='utf8') as f:
                table = json.load(f)
            bad = check(table)
            total += len(bad)
            print('%-46s %2d grounds %2d things %s' % (os.path.basename(p), len(table['letters']), len(table['things']), 'ok' if not bad else ''))
            for what, why in bad:
                print('    %s: %s' % (what, why))
        return 1 if total else 0
    elif a[:1] == ['proof'] and len(a) == 3:
        with open(a[1], encoding='utf8') as f:
            proof(json.load(f)).save(a[2])
    elif a[:1] and a[0] in ('sheet', 'letter', 'rock', 'thing') and len(a) > 3:
        maps = load([n for (g, p, s), names in users().items() if g == a[1] and s == a[2] for n in names])
        if a[0] == 'sheet':
            sheet(maps).save(a[3])
        elif a[0] == 'rock':
            e = rock(maps, ids(a[3]))
            print(json.dumps(e), dict(joins(maps, e['rock']['outer'])))
        elif a[0] == 'letter':
            print(json.dumps(letter(maps, ids(a[3].split('|')[0]), a[4:] == ['strict'], ids(a[3].partition('|')[2]))))
        else:
            w, h = map(int, a[4].split('x'))
            print(json.dumps(thing(maps, int(a[3]), w, h, *(map(int, a[5].split(',')) if a[5:] else ()))))
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
