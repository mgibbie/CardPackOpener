#!/usr/bin/env python3
"""Unova's battles: every trainer's team and every wild table of Black & White 3: Genesis, in our own formats.

    python -B -I tools/import_unova_battles.py --src <BW3G> [--write --before <dir>] [--check [--before <dir>]]

Teams go to overworld/data/trainer_teams.json as UNOVA_<CLASS>_<ID> (the source's own two words), wild tables to
encounters.json as MAP_UNOVA_*. Only those keys are touched. The levels kept are the source's: they say who is the
strongest of a team; the real level is set when the battle starts (your strongest + 0 to 2). A team has `moves` only
where the source wrote them by hand and they still bite at a high level; the others learn what their real level gives.
--check reads the files back and compares them with the source, counted a second way straight from its text. The data
stays off the public repo.
"""
import argparse, glob, json, os, re, shutil, site, sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.append(site.getusersitepackages())  # (-I leaves it out, and import_unova.py needs PIL)
import bw3g_asm as A
import import_unova as U

TEAMS, WILDS = 'trainer_teams.json', 'encounters.json'
CLASS = {'LEADER': 'Gym Leader', 'ELITE 4': 'Elite Four', '#FAN': 'Pokéfan', 'PLASMA': 'Team Plasma', 'PZMA SAGE': 'Plasma Sage',
         'MYSTERYMAN': 'Mystery Man', 'FISHER': 'Fisherman', 'BLACKBELT': 'Black Belt'}
RIVAL = 'INFER'  # no healing items in the source, but its rival music and its best play: a boss like the rest of them
MOVE = {'PSYCHIC_M': 'psychic', 'DAZZLINGLEAM': 'dazzlinggleam'}
# the source kept Crystal's names for the berries it renamed on screen
ITEM = {'BERRY': 'oranberry', 'GOLD_BERRY': 'sitrusberry', 'MIRACLEBERRY': 'lumberry', 'BITTER_BERRY': 'persimberry'}
WEAK = 60  # a set whose best attack has less power than this was written for the first gyms: at Lv 100 it is a joke
GRASS = {'TALL_GRASS', 'TALL_GRASS_10', 'LONG_GRASS'}
# caves that count as woods: met in the grass only (the source's CanUseSweetScent); every other cave is met on all its floor
GRASS_CAVES = {'PINWHEEL_FOREST', 'VICTORY_ROAD_GROVE'}
SURF = {'WATER', 'WATER_21', 'CUT_28', 'WHIRLPOOL'}
BANDS = (2, 3, 5)  # encounters.js: which of the ten fishing slots belong to the old, good and super rod
OURS = {TEAMS: re.compile(r'^UNOVA_'), WILDS: re.compile(r'^MAP_UNOVA_')}

say = U.say
squash = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


class Names:
    """the source's symbols -> our ids"""
    def __init__(self):
        self.species = {squash(k): k for k in load('species_battle.json') if not k.startswith('_')}
        self.moves = load('moves_battle.json')
        with open(os.path.join(U.ROOT, 'overworld', 'bag.js'), encoding='utf-8') as f:
            self.items = set(re.findall(r"^\t'?([a-z0-9]+)'?:\s*\{ name:", f.read(), re.M))
        self.weak = []

    def mon(self, sym, where):
        s = self.species.get(squash(sym))
        if not s: say('species we do not have', f'{sym} ({where})')
        return s

    def move(self, sym, where):
        m = MOVE.get(sym, squash(sym))
        if m not in self.moves: say('move we do not have', f'{sym} ({where})')
        return m

    def item(self, sym, where):
        i = ITEM.get(sym, squash(sym))
        if i not in self.items: say('held item we do not have', f'{sym} ({where})')
        return i

    def bites(self, moves):
        """does the set hold up at any level? (an attack of no fixed power, LOW KICK or REVERSAL, counts as a good one)"""
        hits = [self.moves[m] for m in moves if m in self.moves and self.moves[m]['category'] != 'Status']
        return not hits or any(not m['power'] or m['power'] >= WEAK for m in hits)


def load(name):
    with open(os.path.join(U.DATA, name), encoding='utf-8') as f:
        return json.load(f)


def save(name, o):
    p = os.path.join(U.DATA, name)
    with open(p + '.unova', 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(o, separators=(',', ':'), ensure_ascii=False))
    os.replace(p + '.unova', p)


# ---------- trainers ----------
def class_name(s):
    if s in CLASS: return CLASS[s]
    return s.replace('<PKMN>', 'Pokémon').title()


def teams(names):
    L = lambda b: A.blocks[b]['lines']
    classes = [c for c in A.trainers if c != 'TRAINER_NONE']
    said, attr, groups = L('TrainerClassNames'), L('TrainerClassAttributes'), L('TrainerGroups')
    groups = [a[0] for c, a in groups if c == 'dba']
    if not len(classes) == len(said) == len(groups) == len(attr) // 4:
        say('trainer tables of different lengths', f'{len(classes)} {len(said)} {len(groups)} {len(attr) / 4}')
    out = {}
    for n, cls in enumerate(classes):
        shown, (_, bag), (_, money) = said[n][1][0].strip('"').rstrip('@'), attr[n * 4], attr[n * 4 + 1]
        # leaders, elites, sages and the famous carry healing items and pay the most: the ones our boss rules are for
        boss = cls == RIVAL or (int(money[0]) >= 25 and any(i != 'NO_ITEM' for i in bag))
        lines, k = L(groups[n]), 0
        for tid, num in sorted(A.trainers[cls].items(), key=lambda x: x[1]):
            where = f'{cls} {tid}'
            if k >= len(lines) or not lines[k][1][0].startswith('"'):
                say('trainer without a team', where)
                break
            name, how = A.chars(lines[k][1][0])[0], A.value(lines[k][1][1])
            party, k = [], k + 1
            while k < len(lines) and lines[k][1] != ['-1']:
                if len(lines[k][1]) != 2:
                    say('party line not understood', f'{where} {lines[k]}')
                    break
                lv, sym = lines[k][1]
                e, k = {'s': names.mon(sym, where), 'l': A.value(lv)}, k + 1
                if how & A.value('TRAINERTYPE_DVS'):
                    if lines[k][1][0] == 'ATKDEFDV_SHINY': e['shiny'] = True
                    k += 1
                if how & A.value('TRAINERTYPE_STAT_EXP'):
                    if lines[k][0] != 'dw': say('party line not understood', f'{where} {lines[k]}')
                    k += 1
                if how & A.value('TRAINERTYPE_ITEM'):
                    if lines[k][1][0] != 'NO_ITEM': e['item'] = names.item(lines[k][1][0], where)
                    k += 1
                if how & A.value('TRAINERTYPE_MOVES'):
                    mv = [names.move(m, where) for m in lines[k][1] if m != 'NO_MOVE']
                    if len(lines[k][1]) != 4 or not mv: say('party line not understood', f'{where} {lines[k]}')
                    if names.bites(mv): e['moves'] = mv
                    else: names.weak.append(f"{tid} {e['s']} Lv{e['l']}")
                    k += 1
                party.append(e)
            k += 1
            if not 1 <= len(party) <= 6: say('team of the wrong size', f'{where} {len(party)}')
            out[f'UNOVA_{cls}_{tid}'] = {'class': class_name(shown), 'name': name, **({'boss': True} if boss else {}), 'party': party}
        if k != len(lines): say('teams nobody has a name for', f'{cls} from line {k}')
    return out


# ---------- wild tables ----------
def percent(s):
    m = re.fullmatch(r'(\d+) percent', s)
    if not m: say('rate not understood', s)
    return int(m[1]) if m else 0


def weights(label):
    """probabilities.asm: running totals -> each slot's share"""
    t = [A.value(a[0]) for c, a in A.blocks[label]['lines'] if c == 'mon_prob']
    if t[-1] != 100: say('slot chances do not end at 100', label)
    return [b - a for a, b in zip([0] + t, t)]


def tables(label, per_map):
    """{map const: [lines]} of one of the source's wild lists"""
    out, cur = {}, None
    for c, a in A.blocks[label]['lines']:
        if c == 'map_id':
            if a[0] in out: say('two tables for one map', f'{label} {a[0]}')
            cur = out[a[0]] = []
        elif a != ['-1']:
            cur.append(a)
    for m, l in out.items():
        if len(l) != per_map: say('wild table of the wrong length', f'{label} {m} {len(l)}')
    return out


def rods(names):
    """{fish group: chance of a bite in percent, what else comes up and until where, the ten slots our fishing knows}"""
    shows, night = {}, False
    finds = [names.item(s, 'FishItems') for c, a in A.blocks['FishItems']['lines'] for s in a]
    if len(finds) != len(BANDS): say('not one find for each rod', ' '.join(finds))
    late = [a for c, a in A.blocks['TimeFishGroups']['lines']]
    groups = [a for c, a in A.blocks['FishGroups']['lines'] if c == 'fishgroup']
    names_ = sorted((n for n in A.names('FISHGROUP_') if n not in ('FISHGROUP_NONE', 'FISHGROUP_DATA_LENGTH')), key=A.value)
    if len(names_) != len(groups): say('fish groups of different lengths', f'{len(names_)} {len(groups)}')
    for gname, g in zip(names_, groups):
        slots = []
        for label, room in zip(g[2:], BANDS):
            got, last = {}, -1
            lines = A.blocks[label]['lines']
            nxt = label
            while not lines:  # (.Qwilfish_NoSwarm_Old falls into .Qwilfish_Old)
                nxt = A.blocks[nxt]['next']
                lines = A.blocks[nxt]['lines']
            for c, a in lines:
                upto, last_, m = A.value(a[0]), last, re.fullmatch(r'time_group (\d+)', a[1])
                day, late_ = ((late[int(m[1])][:2], late[int(m[1])][2:]) if m else (a[1:3], a[1:3]))
                if day != late_: night = True
                s, lv, last = names.mon(day[0], label), A.value(day[1]), upto
                e = got.setdefault(s, {'id': s, 'min': lv, 'max': lv, 'w': 0})
                e['min'], e['max'], e['w'] = min(e['min'], lv), max(e['max'], lv), e['w'] + upto - last_
            if last != 255 or sum(e['w'] for e in got.values()) != 256: say('rod chances do not add up', label)
            got = list(got.values())
            if len(got) > room: say('more fish than the rod has room for', label)
            while len(got) < room:  # the commonest one, over two slots
                big = max(got, key=lambda e: e['w'])
                half = big['w'] // 2
                big['w'] -= half
                got.insert(got.index(big) + 1, {**big, 'w': half})
            slots += got
        # the second chance of a group is that of a thing in place of a fish
        shows[gname] = {'rate': round(A.value(g[0]) * 100 / 256), 'raw': True, 'upto': round(A.value(g[1]) * 100 / 256), 'finds': finds, 'slots': slots}
    if night: say('fish that change after dark', 'the ten slots have no room for them')
    return shows


def wilds(names, built):
    """our tables, and the map lists worth a look"""
    out, look = {}, {k: [] for k in ('grass without a table', 'cave without a table', 'table and nowhere to meet it', 'water table and no water',
                                     'cave with grass (met in the grass only)', 'floor of a map that is no cave')}
    land, sea, fish = tables('JohtoGrassWildMons', 31), tables('JohtoWaterWildMons', 4), rods(names)
    lw, ww = weights('GrassMonProbTable'), weights('WaterMonProbTable')
    for other in ('KantoGrassWildMons', 'KantoWaterWildMons', 'SwarmGrassWildMons', 'SwarmWaterWildMons'):
        if other in A.blocks and tables(other, 0): say('a wild list that used to be empty', other)
    seen = set()
    for name, (mp, layout, sh, kinds) in built.items():
        m = MAPS[name]
        have, t, const = Counter(k for r in kinds for k in r), {}, m['const']
        grass, water, cave = any(have[k] for k in GRASS), any(have[k] for k in SURF), m['env'] in ('CAVE', 'DUNGEON')
        if const in land:
            seen.add(const)
            rates, rows = [percent(r) for r in land[const][0]], land[const][1:]
            # (morning, day and night are three lists in the source, and the same list in every map of it)
            if len(set(rates)) != 1 or not rows[:10] == rows[10:20] == rows[20:]: say('a table that changes with the hour', const)
            # `raw`: a Game Boy table. Its rate is a percentage and its weights stand as they are, at any hour
            t['land'] = {'rate': rates[1], 'raw': True, 'slots': [{'id': names.mon(s, const), 'min': A.value(lv), 'max': A.value(lv), 'w': w} for (lv, s), w in zip(rows[10:20], lw)]}
        if const in sea:
            seen.add(const)
            # (surfing adds 0 to 4 levels)
            t['water'] = {'rate': percent(sea[const][0][0]), 'raw': True,
                          'slots': [{'id': names.mon(s, const), 'min': A.value(lv), 'max': A.value(lv) + 4, 'w': w} for (lv, s), w in zip(sea[const][1:], ww)]}
        if water or const in sea:  # (CASTELIA SEWERS are dry until their script floods them)
            t['fishing'] = fish[m['fish']]
        if t: out[mp['id']] = t
        if grass and 'land' not in t: look['grass without a table'].append(name)
        if cave and not grass and 'land' not in t: look['cave without a table'].append(name)
        if 'land' in t and not grass and not cave: look['floor of a map that is no cave'].append(name)
        if 'water' in t and not water: look['water table and no water'].append(name)
        if 'land' in t and cave and grass:
            if const not in GRASS_CAVES: say('a cave whose grass is not the only place to meet something', const)
            look['cave with grass (met in the grass only)'].append(name)
    for const in sorted(set(land) | set(sea)):
        if const not in seen: say('wild table of a map we do not have', const)
    return out, look


# ---------- reading it back ----------
def check(src, want, before, weak, built):
    """the files on disk against the source; the source counted again from its bare text"""
    bad = 0

    def no(what):
        nonlocal bad
        bad += 1
        print('WRONG:', what)
    text = lambda *p: '\n'.join(re.sub(r';.*', '', l) for l in U.read(src, *p).splitlines())
    disk = {n: load(n) for n in want}
    for n, w in want.items():
        got = {k: v for k, v in disk[n].items() if OURS[n].match(k)}
        for k in w.keys() | got.keys():
            if got.get(k) != w.get(k): no(f'{n} {k} is not what the source says')
        with open(os.path.join(U.DATA, n), 'rb') as f:
            if f.read() != json.dumps(disk[n], separators=(',', ':'), ensure_ascii=False).encode('utf-8'): no(f'{n} is not written the way it was')
        if before:
            with open(os.path.join(before, n), encoding='utf-8') as f:
                old = json.load(f)
            old, new = ([(k, json.dumps(v)) for k, v in d.items() if not OURS[n].match(k)] for d in (old, disk[n]))
            print(f'{n}: {len(old)} keys of others, {"unchanged and in the same order" if old == new else "CHANGED"}')
            if old != new: no(f'{n}: a key that is not Unova\'s changed')
    t = {k: v for k, v in disk[TEAMS].items() if OURS[TEAMS].match(k)}
    w = {k: v for k, v in disk[WILDS].items() if OURS[WILDS].match(k)}
    parties, grass, water = text('data', 'trainers', 'parties.asm'), text('data', 'wild', 'johto_grass.asm'), text('data', 'wild', 'johto_water.asm')
    mons = [e for v in t.values() for e in v['party']]
    count = lambda rx, s: len(re.findall(rx, s, re.M))
    # (its folder still has Crystal's NATIONAL PARK and LANCE'S ROOM, which are in no list of maps)
    files = U.script_files(src)
    ids = {'UNOVA_' + '_'.join(p) for f in sorted({os.path.join(src, 'maps', files[n]) for n in built if n in files} | set(glob.glob(os.path.join(src, 'engine', '**', '*.asm'), recursive=True)))
           for p in re.findall(r'^\s*(?:load)?trainer\s+([A-Z]\w*)\s*,\s*([A-Z]\w*)', text(os.path.relpath(f, src)), re.M)}
    rows = [('teams', count(r'^\s*db\s+"', parties), len(t)),
            ('their Pokemon', count(r'^\s*db\s+\d+\s*,\s*[A-Z]\w+\s*$', parties), len(mons)),
            ('movesets, less the weak ones', count(r'^\s*db\s+[A-Z]\w+(\s*,\s*[A-Z]\w+){3}\s*$', parties) - weak, sum('moves' in e for e in mons)),
            ('grass tables', count(r'^\s*map_id', grass), sum('land' in v for v in w.values())),
            ('water tables', count(r'^\s*map_id', water), sum('water' in v for v in w.values())),
            ('grass slots', count(r'^\s*db\s+\d+\s*,\s*[A-Z]', grass), 3 * sum(len(v['land']['slots']) for v in w.values() if 'land' in v)),
            ('water slots', count(r'^\s*db\s+\d+\s*,\s*[A-Z]', water), sum(len(v['water']['slots']) for v in w.values() if 'water' in v)),
            ('trainers the maps ask for', len(ids), len(ids & t.keys()))]
    for what, a, b in rows:
        print(f'{what}: source {a}, ours {b}')
        if a != b: no(what)
    for k in sorted(ids - t.keys()): no(f'no team for {k}')
    print('teams no map or engine script asks for:', len(t.keys() - ids))
    known, moves = load('species_battle.json'), load('moves_battle.json')
    for k, v in t.items():
        if not (v['class'] and v['name'] and 1 <= len(v['party']) <= 6): no(f'{k} is not whole')
        for e in v['party']:
            if e['s'] not in known or not known[e['s']].get('learnset') or not 1 <= e['l'] <= 100 or any(m not in moves for m in e.get('moves', [])): no(f'{k} {e}')
    for k, v in w.items():
        for kind, g in v.items():
            s = g['slots']
            if len(s) != {'land': 10, 'water': 3, 'fishing': 10}[kind]: no(f'{k} {kind}: {len(s)} slots')
            if not 0 < g['rate'] <= 100 or any(e['id'] not in known or not 1 <= e['min'] <= e['max'] <= 100 or e['w'] <= 0 for e in s): no(f'{k} {kind}')
            if kind == 'fishing' and not (g['rate'] < g['upto'] <= 100 and g['finds'] == ['pearl', 'bigpearl', 'heartscale']): no(f'{k} {kind}: nothing to find')
    return bad


def main():
    global MAPS
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--before', help='a folder with (or for) the files as they were')
    a = ap.parse_args()
    A.load(a.src)
    MAPS = U.load_maps(a.src)
    built, _ = U.build(a.src)
    U.problems.clear()  # (what import_unova.py has to say about its maps, it says itself)
    names = Names()
    t = teams(names)
    w, look = wilds(names, built)
    mons = [e for v in t.values() for e in v['party']]
    print(f"{len(t)} teams, {len(mons)} Pokemon; {sum('boss' in v for v in t.values())} bosses, {sum('moves' in e for e in mons)} movesets, "
          f"{sum('item' in e for e in mons)} held items, {sum('shiny' in e for e in mons)} shiny")
    print(f"{len(w)} maps: " + ', '.join(f"{sum(k in v for v in w.values())} {k}" for k in ('land', 'water', 'fishing')))
    print(f'movesets left to the level-up list, no attack of {WEAK} power: {len(names.weak)}:', ', '.join(names.weak))
    for k, v in look.items():
        print(f'{k}: {len(v)}', ' '.join(v))
    want, bad = {TEAMS: t, WILDS: w}, 0
    if A.problems or U.problems:
        for p in list(A.problems) + list(U.problems): print('PROBLEM', p)
        sys.exit(1)
    if a.write:
        if not a.before: ap.error('--write needs --before <dir>, where the files as they are now are kept')
        for n, mine in want.items():
            if not os.path.exists(os.path.join(a.before, n)): shutil.copy2(os.path.join(U.DATA, n), os.path.join(a.before, n))
            now = load(n)
            save(n, {**{k: v for k, v in now.items() if not OURS[n].match(k)}, **mine})
        print('written')
    if a.check: bad = check(a.src, want, a.before, len(names.weak), built)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
