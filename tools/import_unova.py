#!/usr/bin/env python3
"""import_unova.py: UNOVA's ground, from BLACK & WHITE 3: GENESIS (AzureKeys/BW3G, a pokecrystal hack).

Its maps are drawn the way our JOHTO's are (32x32 blocks of sixteen 8x8 tiles, four 16x16 squares of collision each), so
they come in as CRYSTAL maps: game 'firered' (whose behavior numbers a CRYSTAL sheet uses), `_crystal_tileset` set, the
events at CRYSTAL's own squares. What is new here, against the JOHTO build:
  - every block tile names its palette, flips and bank in <tileset>_attributes.bin, and a PRIORITY bit: drawn over people,
    all but its lightest colour. Those tiles go in the metatile's top layer as well.
  - a sheet per (tileset, roof, colours), since the hack recolours tilesets by map (its LoadSpecialMapPalette).
  - diagonal stairs: STAIRS_* (behaviors 0xE8-0xEB, engine.js).
  - side walls travel with the layout (`side_walls`), and a warp event on a square that is no warp says `inert`.

    python tools/import_unova.py --src <BW3G checkout>            what it would write, and everything it does not know
    python tools/import_unova.py --src <BW3G checkout> --write    the data folder (gitignored; deployed on its own)
    ... --preview <dir> [--only Name,Name]                        a picture of every map
"""
import argparse, io, json, os, re
from collections import Counter, OrderedDict, defaultdict
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAIN = ROOT.split(os.sep + '.worktrees' + os.sep)[0]
CUT_BLOCKS = os.path.join(ROOT, 'overworld', 'cut_blocks.json')
DATA = os.environ.get('MAGEPUNK_OWDATA') or os.path.join(MAIN, 'overworld', 'data')
SOLID = 0xC00
FLIP_X, FLIP_Y = 0x400, 0x800
problems = Counter()


def say(kind, what):
    problems[(kind, what)] += 1


# overworld/data is one folder for every worktree and every running game. With --out <dir> nothing is written there: what
# differs from it goes to <dir>, under the same names, and is read from there first (the two importers run one after the other)
OUT = None


def data(name):
    """where to read a data file"""
    p = OUT and os.path.join(OUT, name)
    return p if p and os.path.exists(p) else os.path.join(DATA, name)


def listing(folder):
    return sorted({f for d in (DATA, OUT) if d and os.path.isdir(os.path.join(d, folder)) for f in os.listdir(os.path.join(d, folder))})


def put(name, b):
    """write a data file; into OUT only if it is not what DATA has"""
    p, old = os.path.join(OUT or DATA, name), os.path.join(DATA, name)
    if OUT and os.path.exists(old):
        with open(old, 'rb') as f:
            if f.read() == b:
                if os.path.exists(p): os.remove(p)
                return
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'wb') as f:
        f.write(b)


def read(src, *p):
    with open(os.path.join(src, *p), encoding='utf8', errors='replace') as f:
        return f.read()


def code(text):
    """its lines, without comments"""
    return [re.sub(r'\s*;.*$', '', l).strip() for l in text.splitlines()]


def num(s):
    s = s.strip()
    return int(s[1:], 16) if s.startswith('$') else int(s)


# ---------- names ----------
# (the hack calls ROUTE 22 R_22 in one place and Rt22 or R22 in another)
def our_const(const):
    return re.sub(r'^R_(?=\d)', 'ROUTE_', const)


def our_id(const):
    return 'MAP_UNOVA_' + our_const(const)


def our_stem(name):
    return 'Unova' + re.sub(r'^Rt?(?=\d)', 'Route', name)


# ---------- what the source says ----------
def load_maps(src):
    sizes, group, groups = {}, 0, {}
    for l in code(read(src, 'constants', 'map_constants.asm')):
        if re.fullmatch('newgroup', l):
            group += 1
        m = re.match(r'map_const\s+(\w+)\s*,\s*(\d+)\s*,\s*(\d+)', l)
        if m:
            sizes[m[1]] = (int(m[2]), int(m[3]))
            groups[m[1]] = group
    maps, cur = OrderedDict(), None
    for l in code(read(src, 'data', 'maps', 'attributes.asm')):
        m = re.match(r'map_attributes\s+(\w+)\s*,\s*(\w+)\s*,\s*(\$?\w+)', l)
        if m:
            cur = maps[m[1]] = dict(name=m[1], const=m[2], border=num(m[3]), conns=[], size=sizes.get(m[2]), group=groups.get(m[2], 0))
            if not cur['size']:
                say('map without a size', m[1])
            continue
        m = re.match(r'connection\s+(\w+)\s*,\s*(\w+)\s*,\s*(\w+)\s*,\s*(-?\d+)', l)
        if m and cur:
            cur['conns'].append([m[1], m[3], int(m[4])])
    for l in code(read(src, 'data', 'maps', 'maps.asm')):
        m = re.match(r'map\s+' + r'\s*,\s*'.join([r'(\w+)'] * 8), l)
        if m:
            if m[1] not in maps:
                say('map without attributes', m[1])
                continue
            maps[m[1]].update(tileset=m[2], env=m[3], landmark=m[4], music=m[5], palette=m[7], fish=m[8])
    # three edges lead to two maps, one either side of a square (engine.js keeps a LIST of connections, so both fit)
    for a, side, one, two in ((('IcirrusCitySouth', 'north', ('IcirrusCityNorth', -1), ('Rt8', 8))),
                              (('NacreneOutskirt', 'east', ('NacreneCity', 0), ('NacreneOutskirtEast', 12))),
                              (('VictoryRoadEntranceNorth', 'south', ('VictoryRoadEntranceSouthLeft', 0), ('VictoryRoadEntranceSouthRight', 14)))):
        if any(n not in maps for n in (a, one[0], two[0])):
            say('dual edge not found', f'{a} {one[0]} {two[0]}')
            continue
        maps[a]['conns'] = [c for c in maps[a]['conns'] if c[0] != side] + [[side, maps[n]['const'], o] for n, o in (one, two)]
    pending = []
    for l in code(read(src, 'data', 'maps', 'blocks.asm')):
        m = re.match(r'(\w+)_Blocks:', l)
        if m:
            pending.append(m[1])
        m = re.search(r'INCBIN\s+"([^"]+)"', l)
        if m:
            for p in pending:
                if p in maps:
                    maps[p]['blk'] = m[1]
            pending = []
    return maps


def load_tileset_files(src):
    out, pending = defaultdict(dict), []
    for l in code(read(src, 'gfx', 'tilesets.asm')):
        m = re.match(r'(Tileset\w+?)(GFX|Meta|Coll|Attr):+(.*)$', l)
        if m:
            pending.append((m[1], m[2]))
            l = m[3].strip()
        m = re.match(r'(?:INCBIN|INCLUDE)\s+"([^"]+)"', l)
        if m:
            for t, k in pending:
                out[t][k] = m[1]
            pending = []
    names = [m[1] for m in (re.match(r'tileset\s+(Tileset\w+)', l) for l in code(read(src, 'data', 'tilesets.asm'))) if m]
    consts = re.findall(r'^\s*const\s+(TILESET_\w+)', read(src, 'constants', 'tileset_constants.asm'), re.M)
    if len(names) == len(consts) + 1:   # (the table starts with the unused number 0)
        names = names[1:]
    if len(names) != len(consts):
        say('tileset table and names differ', f'{len(names)} {len(consts)}')
    return {c: (n, out[n]) for c, n in zip(consts, names)}


def load_collision(src):
    names = {m[1]: int(m[2], 16) for m in re.finditer(r'^\s*COLL_(\w+)\s+EQU\s+\$(\w+)', read(src, 'constants', 'collision_constants.asm'), re.M)}
    perms = re.findall(r'^\s*(?:NON)?TALKABLE\s+(\w+)TILE', read(src, 'data', 'collision_permissions.asm'), re.M)
    assert len(perms) == 256, len(perms)
    return names, perms


# ---------- colours ----------
def rgb5(v):
    return tuple((c << 3) | (c >> 2) for c in v)


def load_pal(src, path):
    """every colour in the file, four to a palette"""
    nums = []
    for l in code(read(src, 'gfx', 'tilesets', path)):
        if l.startswith('RGB'):
            nums += [int(x) for x in re.findall(r'\d+', l[3:])]
    cols = [tuple(nums[i:i + 3]) for i in range(0, len(nums), 3)]
    return [cols[i:i + 4] for i in range(0, len(cols), 4)]


ROOFED = {'TILESET_' + t for t in 'JOHTO JOHTO_MODERN UNOVA_WEST UNOVA_EAST STRIATON UNOVA_BEACH LENTIMAS NIMBASA'.split()}
ROOF_BY_GROUP = ([None] * 3 + ['humilau'] * 3 + ['lentimas', 'nimbasa', 'humilau', 'humilau', 'striaton', 'floccesy', 'humilau', 'humilau',
                                                'striaton', 'accumula'] + ['humilau'] * 7)
PLAIN_ROOF = {'CelestialTowerRoof', 'DragonspiralTowerOutside', 'DragonspiralTowerRoof', 'TwistMountainOutside', 'NimbasaParkOutside', 'SkyarrowBridge',
              'DriftveilDrawbridge', 'VillageBridge', 'TubelineBridge', 'PkmnLeagueEntrance'}
VICTORY = {'VictoryRoadEntranceSouthRight', 'VictoryRoadEntranceSouthLeft', 'VictoryRoadEntranceNorth', 'VictoryRoadEntranceNorthConnectionDummy'}


def special_palette(m, maps):
    """LoadSpecialMapPalette: which .pal a map's colours come from, or None for the general ones. (Its day version: the
    port tints a map by the hour itself. A map that is always night in the hack takes the night version.)"""
    t, n = m['tileset'][8:], m['name']
    nite = '_nite' if m['palette'] == 'PALETTE_NITE' else ''

    def group(const):
        g = [x['group'] for x in maps.values() if x['const'] == const]
        if not g:
            say('palette rule names no map', const)
        return bool(g) and g[0] == m['group']
    if t in ('BATTLE_TOWER', 'HOUSE', 'MANSION', 'FOREST'):
        return t.lower()
    if t == 'POKECENTER':
        return 'pokecom_center'
    if t == 'ICE_PATH':
        return None if m['env'] == 'INDOOR' else 'ice_path'
    if t == 'RADIO_TOWER':
        return 'stone_emporium' if group('DRIFTVEIL_STONE_EMPORIUM') else 'radio_tower'
    if t in ('LENTIMAS', 'DESERT', 'MISTRALTON', 'PARK', 'VILLAGE_BRIDGE', 'OPELUCID'):
        return t.lower() + nite
    if t == 'BRIDGE':
        return ('drawbridge' if group('DRIFTVEIL_DRAWBRIDGE') else 'bridge') + nite
    if t == 'CASTELIA':
        return 'castelia' + nite if n == 'CasteliaCityNorth' else None
    if t == 'FACILITY':
        return 'castelia_gym' if group('CASTELIA_GYM') else None
    if t == 'UNDERGROUND':
        return 'sewers' if group('CASTELIA_SEWERS') else None
    if t == 'GAME_CORNER':
        return 'coaster' if group('NIMBASA_PARK_COASTER_ROOM') else 'striaton_gym' if group('STRIATON_GYM') else None
    if t == 'CAVE':
        return 'chargestone' if n in ('ChargestoneCave1F', 'ChargestoneCaveB1F', 'ChargestoneCaveB2F', 'TwistMountainB1F') else None
    if t == 'CAVE_RUINS':
        return 'twist_mountain' + nite if n == 'TwistMountainOutside' else None
    if t in ('ELITE_FOUR_ROOM', 'ELITE_FOUR_ROOM_2'):
        return 'mistralton_gym' if group('MISTRALTON_GYM_1F') else {'GrimsleysRoom': 'grimsley', 'MarshalsRoom': 'marshal', 'ElesasRoom': 'elesa'}.get(n, 'colress')
    if t == 'TRADITIONAL_HOUSE':
        return 'celestial_tower' + nite if n == 'CelestialTowerRoof' else None
    if t == 'AIRPORT':
        return 'airport' if group('SHOPPING_MALL_NINE') or n == 'MistraltonAirport' else 'plane' + nite
    if t == 'ICIRRUS':
        return ('icirrus' if group('ICIRRUS_CITY_NORTH') else 'dragonspiral_tower') + nite
    if t == 'TOWER':
        return 'tower_nite' if n == 'DragonspiralTowerRoof' and nite else 'tower'
    if t == 'PKMN_LEAGUE':
        return ('victory_road' if n in VICTORY else 'pkmn_league') + nite
    if t == 'CHAMPIONS_ROOM':
        return 'champions_room_nite' if group('NS_ROOM') else 'champions_room' if group('CHAMPIONS_ROOM') else None
    if t == 'PORT':
        return 'humilau_gym' if group('HUMILAU_GYM') else None
    if t in ('PLAYERS_HOUSE', 'PLAYERS_ROOM'):
        return 'players_house'
    return None


class Colours:
    def __init__(self, src):
        self.src, self.bg = src, load_pal(src, 'bg_tiles.pal')
        nums = [[int(x) for x in re.findall(r'\d+', l[3:])] for l in code(read(src, 'gfx', 'tilesets', 'roofs.pal')) if l.startswith('RGB')]
        self.roofs = [[(tuple(r[:3]), tuple(r[3:])) for r in nums[i:i + 2]] for i in range(0, len(nums), 2)]

    def of(self, m, maps):
        nite, out, inside = m['palette'] == 'PALETTE_NITE', m['env'] in ('TOWN', 'ROUTE'), m['env'] in ('INDOOR', 'GATE')
        if nite:
            idx = [0x10, 0x11, 0x12, 0x29 if out else 0x13, 0x14, 0x15, 0x16, 0x07 if inside else 0x17]
        elif inside:
            idx = [0x20, 0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x07]
        else:
            idx = [0x08, 0x09, 0x0a, 0x28 if out else 0x0b, 0x0c, 0x0d, 0x0e, 0x0f]
        pals = [list(self.bg[i]) for i in idx]
        sp = special_palette(m, maps)
        if sp == 'mansion':
            a, b = load_pal(self.src, 'mansion_1.pal'), load_pal(self.src, 'mansion_2.pal')
            pals = [list(p) for p in a[:8]]
            pals[4], pals[3], pals[6] = list(b[0]), list(a[6]), list(a[8])
        elif sp:
            own = load_pal(self.src, sp + '.pal')
            if len(own) < 7:
                say('short palette file', f'{sp} {len(own)}')
            for i, p in enumerate(own[:8]):
                pals[i] = list(p)
        if out and m['name'] not in PLAIN_ROOF:
            pals[6][1], pals[6][2] = self.roofs[m['group']][1 if nite else 0]
        return tuple(tuple(rgb5(c) for c in p) for p in pals)


# ---------- tiles ----------
def shades(path):
    im = Image.open(path).convert('L')
    px, out = im.load(), []
    for ty in range(im.height // 8):
        for tx in range(im.width // 8):
            out.append(tuple(3 - min(3, px[tx * 8 + x, ty * 8 + y] // 64) for y in range(8) for x in range(8)))
    return out


BEHAVIOR = {'TALL_GRASS': 0x02, 'TALL_GRASS_10': 0x02, 'LONG_GRASS': 0x02, 'WATER': 0x15, 'WATER_21': 0x15, 'CUT_28': 0x15, 'WHIRLPOOL': 0x15,
            'WATERFALL': 0x13, 'WATERFALL_UP': 0x13, 'ICE': 0x23, 'COUNTER': 0x80,
            'HOP_RIGHT': 0x38, 'HOP_LEFT': 0x39, 'HOP_UP': 0x3A, 'HOP_DOWN': 0x3B, 'HOP_DOWN_RIGHT': 0xEC, 'HOP_DOWN_LEFT': 0xED,   # (a ledge's corner: down it, or off its side)
            'CURRENT_RIGHT': 0x50, 'CURRENT_LEFT': 0x51, 'CURRENT_UP': 0x52, 'CURRENT_DOWN': 0x53,
            'WALK_RIGHT': 0x40, 'WALK_LEFT': 0x41, 'WALK_UP': 0x42, 'WALK_DOWN': 0x43,
            'WALK_RIGHT_ALT': 0x40, 'WALK_LEFT_ALT': 0x41, 'WALK_UP_ALT': 0x42, 'WALK_DOWN_ALT': 0x43,
            'WARP_CARPET_RIGHT': 0x62, 'WARP_CARPET_LEFT': 0x63, 'WARP_CARPET_UP': 0x64, 'WARP_CARPET_DOWN': 0x65, 'PIT': 0x66, 'PIT_68': 0x66,
            'STAIRS_RIGHT_DOWN': 0xE8, 'STAIRS_LEFT_DOWN': 0xE9, 'STAIRS_RIGHT_UP': 0xEA, 'STAIRS_LEFT_UP': 0xEB}
# plain ground, or a wall that says something when read (the people's stage takes those from the block)
PLAIN = set('FLOOR WALL PUDDLE BUOY CUT_TREE HEADBUTT_TREE DOOR LADDER STAIRCASE CAVE WARP_PANEL BOOKSHELF PC RADIO TOWN_MAP MART_SHELF TV WINDOW '
            'INCENSE_BURNER BRAKE 01 FF VIRTUAL_BOY WATERFALL_LEFT'.split())
# edges a square's own collision walls off (1 right, 2 left, 4 up, 8 down: engine.js edgeBlocked)
EDGES = {'RIGHT_WALL': 1, 'LEFT_WALL': 2, 'UP_WALL': 4, 'DOWN_WALL': 8, 'DOWN_RIGHT_WALL': 9, 'DOWN_LEFT_WALL': 10, 'UP_RIGHT_WALL': 5, 'UP_LEFT_WALL': 6}


class Tileset:
    """one of the hack's tilesets, before its colours"""
    def __init__(self, src, const, files, coll):
        name, f = files[const]
        self.const, self.name = const, name[7:]
        gfx = [re.sub(r'\.2bpp(\.lz)?$', '', g) for g in f['GFX'].split(',')]

        def png(g):
            for c in (g + '.png', f'{g},{self.name.lower()}_extra.png'):   # ("driftveil.,driftveil_extra.png" is a file's real name)
                if os.path.exists(os.path.join(src, c)):
                    return shades(os.path.join(src, c))
            say('tile picture not found', g)
            return []
        self.tiles = png(gfx[0])
        ex = os.path.join(src, 'gfx', 'tilesets', self.name.lower() + '_extra.png')
        self.extra = shades(ex) if os.path.exists(ex) else []
        with open(os.path.join(src, f['Meta']), 'rb') as fh:
            self.meta = fh.read()
        with open(os.path.join(src, f['Attr']), 'rb') as fh:
            self.attr = fh.read()
        self.n = len(self.meta) // 16
        if len(self.attr) < len(self.meta):
            say('attributes shorter than blocks', f'{const} {len(self.attr) // 16} of {self.n}')
            self.attr += bytes(len(self.meta) - len(self.attr))
        names, perms = coll
        self.coll = [[x.strip() for x in l[8:].split(',')] for l in code(read(src, f['Coll'])) if l.startswith('tilecoll')]
        if len(self.coll) < self.n:
            say('collision shorter than blocks', f'{const} {len(self.coll)} of {self.n}')
            self.coll += [['WALL'] * 4] * (self.n - len(self.coll))
        self.wall = {}
        for c in {c for q in self.coll for c in q}:
            v = names.get(c, int(c, 16) if re.fullmatch(r'[0-9A-Fa-f]{2}', c) else None)
            if v is None:
                say('collision with no number', c)
                v = 7
            self.wall[c] = perms[v] == 'WALL'
            if c not in BEHAVIOR and c not in PLAIN and c not in EDGES:
                say('collision with no meaning here', f'{c} ({perms[v]}) in {const}')

    def tile(self, t, a, roof):
        """the shades of block tile `t` under attribute `a`, or None if it was never drawn"""
        if a & 8:
            i = 0x80 + (t & 0x7f)
        elif t >= 0x80 and self.extra:
            return self.extra[t - 0x80] if t - 0x80 < len(self.extra) else None
        else:
            i = t
        if roof and not a & 8 and 0x0A <= t <= 0x12:
            return roof[t - 0x0A]
        return self.tiles[i] if i < len(self.tiles) else None


def flip(px, fx, fy):
    return tuple(px[(7 - y if fy else y) * 8 + (7 - x if fx else x)] for y in range(8) for x in range(8))


class Sheet:
    """a tileset in one roof and one set of colours, as our engine wants it: baked tiles and metatiles"""
    def __init__(self, ts, roof, pals, name):
        self.ts, self.name = ts, name
        blank = (None,) * 64
        self.tiles, self.where = [blank], {blank: 0}   # tile 0 is never drawn (engine.js)
        self.metatiles, self.attributes, self.index = [], [], {}
        self.quads = []
        for b in range(ts.n):
            refs = []
            for i in range(16):
                t, a = ts.meta[b * 16 + i], ts.attr[b * 16 + i]
                sh = ts.tile(t, a, roof)
                if sh is None:   # (told of only if a map uses the block: build())
                    refs.append((None, 0))
                    continue
                p = pals[a & 7]
                refs.append((self.tile_ref(tuple(p[s] for s in sh), a),
                             self.tile_ref(tuple(p[s] if s else None for s in sh), a) if a & 0x80 else 0))
            q = []
            for k, (r, c) in enumerate(((0, 0), (0, 2), (2, 0), (2, 2))):
                cells = [refs[(r + y) * 4 + c + x] for y in (0, 1) for x in (0, 1)]
                kind = ts.coll[b][k]
                mt = self.metatile(tuple(x[0] or 0 for x in cells) + tuple(x[1] for x in cells), BEHAVIOR.get(kind, 0))
                q.append((mt, kind, any(x[0] is None for x in cells)))
            self.quads.append(q)

    def solid(self, b, kind):
        """is this square of block `b` a wall? The source takes all of block 0 for one (home/map.asm, GetCoordTile), whatever its collision says"""
        return b == 0 or self.ts.wall[kind]

    def tile_ref(self, px, a):
        """8x8 colours -> tile number and flips, sharing a tile with its mirror images"""
        fx, fy = bool(a & 0x20), bool(a & 0x40)
        if all(c is None for c in px):
            return 0
        for gx, gy in ((False, False), (True, False), (False, True), (True, True)):
            v = flip(px, gx, gy)
            if v in self.where:
                return self.where[v] | (FLIP_X if fx != gx else 0) | (FLIP_Y if fy != gy else 0)
        self.where[px] = len(self.tiles)
        self.tiles.append(px)
        return self.where[px] | (FLIP_X if fx else 0) | (FLIP_Y if fy else 0)

    def metatile(self, refs, beh):
        k = (refs, beh)
        if k not in self.index:
            self.index[k] = len(self.metatiles)
            self.metatiles.append(list(refs))
            self.attributes.append(beh)
        return self.index[k]

    def files(self):
        rows = -(-max(len(self.tiles), len(self.metatiles)) // 16)
        if rows * 16 > 1024:
            say('sheet too big', f'{self.name} {len(self.tiles)} tiles {len(self.metatiles)} metatiles')
        im = Image.new('RGBA', (128, rows * 8 * 16), (0, 0, 0, 0))
        px = im.load()
        for i, t in enumerate(self.tiles):
            ox, oy = i % 16 * 8, i // 16 * 8
            for j, c in enumerate(t):
                if c:
                    px[ox + j % 8, oy + j // 8] = c + (255,)
        return im, {'tileset': 'gTileset_' + self.name, 'metatiles': self.metatiles, 'attributes': self.attributes}


def mangle(s):
    """the engine's file name for a tileset (gTileset_UnCaveB -> un_cave_b)"""
    s = re.sub(r'([A-Z])', lambda m: '_' + m[1].lower(), s)
    return re.sub(r'(\d+)', r'_\1', s).lstrip('_')


# ---------- maps ----------
ENV_TYPE = {'TOWN': 'MAP_TYPE_TOWN', 'ROUTE': 'MAP_TYPE_ROUTE', 'INDOOR': 'MAP_TYPE_INDOOR', 'GATE': 'MAP_TYPE_INDOOR', 'CAVE': 'MAP_TYPE_UNDERGROUND',
            'DUNGEON': 'MAP_TYPE_UNDERGROUND', 'ENVIRONMENT_5': 'MAP_TYPE_ROUTE'}
SIDE = {'north': 'up', 'south': 'down', 'east': 'right', 'west': 'left'}
# what the source's CheckWarpCollision takes for a warp (not PIT_68: a hole a boulder falls into and nobody else)
WARP_KINDS = set('PIT DOOR LADDER STAIRCASE CAVE WARP_PANEL WARP_CARPET_DOWN WARP_CARPET_LEFT WARP_CARPET_UP WARP_CARPET_RIGHT'.split())


# out of these the source walks you one step DOWN before you have a say (player_movement.asm, .warps)
OUT_DOWN = {'DOOR', 'STAIRCASE', 'CAVE'}


# not places: the link rooms and the floor that led to them (no stairs go there), and the empty copies the hack swaps in
# for a dual edge (load_maps joins both sides itself)
LEFT_OUT = re.compile(r'^(Mobile\w+Room|TradeCenter|TimeCapsule|Colosseum|Pokecenter2F|\w+ConnectionDummy)$')


# two block files the source's repo kept as text, which cost each a carriage return: where it goes back in
LOST_BYTE = {'NuvemaLab': 20, 'WellspringCaveB1F': 219}


def script_files(src):
    """map name -> its script file (Rt11OpelucidGate's is R11OpelucidGate.asm)"""
    out = {}
    for f in os.listdir(os.path.join(src, 'maps')):
        if f.endswith('.asm'):
            for m in re.finditer(r'^(\w+)_MapScripts:', read(src, 'maps', f), re.M):
                out[m[1]] = f
    return out


def shut_doors(out, redone):
    """Our player stands in a doorway and may turn any way. Behind or beside some of them is ground nobody was meant to
    tread: the black around a cave, the top of a cliff, and round it a way past every gate. Those sides get a wall. Ground
    that is reached some other way too (from any door, over any edge) is left open: somebody may come at the door from there."""
    byid = {mp['id']: n for n, (mp, *_) in out.items()}
    side = {n: defaultdict(int, {(x, y): e for x, y, e in lay.get('side_walls', [])}) for n, (_, lay, *_) in out.items()}
    door = {n: {(e['x'], e['y']) for e in mp['warp_events'] if not e.get('inert')} for n, (mp, *_) in out.items()}

    def is_free(n, x, y):
        """now, or after a script has laid its block anew"""
        _, lay, sh, _ = out[n]
        if not (0 <= x < lay['width'] and 0 <= y < lay['height']): return False
        if not lay['map'][y][x] & SOLID: return True
        return any(not sh.solid(b, sh.quads[b][y % 2 * 2 + x % 2][1]) for b in redone[n].get((x // 2, y // 2), ()))

    def step(n, x, y, dx, dy):
        off, on = {(1, 0): (1, 2), (-1, 0): (2, 1), (0, -1): (4, 8), (0, 1): (8, 4)}[dx, dy]
        return is_free(n, x + dx, y + dy) and not side[n][x, y] & off and not side[n][x + dx, y + dy] & on

    def over(n, x, y):
        """the squares beyond the edge, and the side each of the two has there"""
        mp, lay, *_ = out[n]
        for c in mp['connections']:
            m, o = byid.get(c['map']), c['offset']
            if not m: continue
            w, h = out[m][1]['width'], out[m][1]['height']
            if c['direction'] == 'up' and y == 0: yield m, x - o, h - 1, 4, 8
            if c['direction'] == 'down' and y == lay['height'] - 1: yield m, x - o, 0, 8, 4
            if c['direction'] == 'left' and x == 0: yield m, w - 1, y - o, 2, 1
            if c['direction'] == 'right' and x == lay['width'] - 1: yield m, 0, y - o, 1, 2
    ways = ((0, 1), (0, -1), (1, 0), (-1, 0))
    todo = [(n, x + dx, y + dy) for n in out for x, y in door[n] for dx, dy in (ways[:1] if out[n][3][y][x] in OUT_DOWN else ways) if step(n, x, y, dx, dy)]
    seen = set()
    while todo:
        n, x, y = at = todo.pop()
        if at in seen or (x, y) in door[n] or not is_free(*at): continue
        seen.add(at)
        todo += [(n, x + dx, y + dy) for dx, dy in ways if step(n, x, y, dx, dy)]
        todo += [o[:3] for o in over(*at)]
    for n, (_, lay, _, kinds) in out.items():
        for x, y in door[n]:
            if kinds[y][x] not in OUT_DOWN: continue
            for (dx, dy), bit in zip(ways[1:], (4, 1, 2)):
                if step(n, x, y, dx, dy) and (n, x + dx, y + dy) not in seen and (x + dx, y + dy) not in door[n]:
                    side[n][x, y] |= bit
                    say('doors with a side shut', n)
    # A wall where two maps join is drawn on one of them, and our game asks the map you are on: the other gets it too
    for n in out:
        for (x, y), e in list(side[n].items()):
            for m, x2, y2, off, on in over(n, x, y):
                if e & off and not side[m][x2, y2] & on and is_free(m, x2, y2) and is_free(n, x, y):
                    side[m][x2, y2] |= on
                    say('a wall two maps share', f'{n} {x},{y} / {m} {x2},{y2}')
    for n, (_, lay, *_) in out.items():
        walls = [[x, y, e] for (x, y), e in sorted(side[n].items(), key=lambda s: s[0][::-1]) if e]
        if walls: lay['side_walls'] = walls


def build(src):
    maps, files, coll = load_maps(src), load_tileset_files(src), load_collision(src)
    colours, tilesets, sheets, made = Colours(src), {}, {}, OrderedDict()
    roofs = {r: shades(os.path.join(src, 'gfx', 'tilesets', 'roofs', r + '.png')) for r in set(ROOF_BY_GROUP) if r}
    consts = {m['const'] for m in maps.values() if not LEFT_OUT.match(m['name'])}
    maps_env = {our_id(m['const']): m['env'] for m in maps.values()}
    scripts = script_files(src)
    for m in maps.values():
        gone = [k for k in ('tileset', 'blk', 'size') if not m.get(k)]
        if gone:
            say('map left out', f"{m['name']}: no {', '.join(gone)}")
            continue
        if LEFT_OUT.match(m['name']):
            say('map left out', f"{m['name']}: no place of UNOVA's")
            continue
        if m['tileset'] not in tilesets:
            tilesets[m['tileset']] = Tileset(src, m['tileset'], files, coll)
        rn = ROOF_BY_GROUP[m['group']] if m['tileset'] in ROOFED else None
        key = (m['tileset'], rn, colours.of(m, maps))
        if key not in sheets:
            n = sum(1 for k in sheets if k[0] == m['tileset'])
            sheets[key] = Sheet(tilesets[m['tileset']], roofs.get(rn), key[2], 'Un' + tilesets[m['tileset']].name + (chr(65 + n) if n else ''))
        made[m['name']] = (m, sheets[key])
    out, anew = OrderedDict(), {}
    for m, sh in made.values():
        w, h = m['size']
        with open(os.path.join(src, m['blk']), 'rb') as f:
            blk = f.read()
        if m['name'] in LOST_BYTE and len(blk) == w * h - 1:
            blk = blk[:LOST_BYTE[m['name']]] + bytes([13]) + blk[LOST_BYTE[m['name']]:]
        if len(blk) != w * h:
            say('blocks and size differ', f"{m['name']} {len(blk)} for {w}x{h}")
            blk += bytes([m['border']]) * max(0, w * h - len(blk))
        # block 0 of an outdoor sheet is a blank, put where nobody comes near enough to see it. Our screen shows more.
        if m['env'] in ('TOWN', 'ROUTE') and m['border']:
            blk = blk.replace(bytes([0]), bytes([m['border']]))
        grid = [[0] * (w * 2) for _ in range(h * 2)]
        kinds = [[''] * (w * 2) for _ in range(h * 2)]
        walls = []
        for by in range(h):
            for bx in range(w):
                b = blk[by * w + bx]
                if b >= len(sh.quads):
                    say('block with no picture', f"{m['name']} {b}")
                    b = 0
                for k, (mt, kind, broken) in enumerate(sh.quads[b]):
                    x, y = bx * 2 + k % 2, by * 2 + k // 2
                    if broken:
                        say('tile never drawn', f"{m['name']} block {b}")
                    grid[y][x] = mt | (SOLID if sh.solid(b, kind) else 0)
                    kinds[y][x] = kind
                    if kind in EDGES:
                        walls.append([x, y, EDGES[kind]])
        q = [x[0] for x in sh.quads[m['border'] if m['border'] < len(sh.quads) else 0]]
        lay_id = 'LAYOUT_' + our_id(m['const'])[4:]
        layout = {'id': lay_id, 'name': our_stem(m['name']) + '_Layout', 'game': 'firered', 'width': w * 2, 'height': h * 2, 'border_width': 2, 'border_height': 2,
                  'primary_tileset': 'gTileset_' + sh.name, 'secondary_tileset': 'gTileset_CrStub', 'map': grid, 'border': [q[:2], q[2:]], '_source': 'BW3G'}
        if walls:
            layout['side_walls'] = walls
        if m['name'] not in scripts:
            say('map without a script file', m['name'])
        asm = code(read(src, 'maps', scripts[m['name']])) if m['name'] in scripts else []
        # the blocks a script lays anew: there a door may not be built yet, or a hole be filled
        redone = defaultdict(set)
        for l in asm:
            c = re.match(r'changeblock\s+(\d+)\s*,\s*(\d+)\s*,\s*(\$?\w+)', l)
            if c:
                redone[int(c[1]) // 2, int(c[2]) // 2].add(num(c[3]))
            elif l.startswith('changeblock'):
                say('block change not understood', f"{m['name']}: {l}")
        warps = []
        for c in (re.match(r'warp_event\s+(-?\d+)\s*,\s*(-?\d+)\s*,\s*(\w+)\s*,\s*(-?\d+)', l) for l in asm):
            if not c:
                continue
            x, y, dest, n = int(c[1]), int(c[2]), c[3], int(c[4])
            e = {'x': x, 'y': y, 'elevation': 0, 'dest_map': our_id(dest), 'dest_warp_id': str(n - 1) if n > 0 else '-1'}
            if dest not in consts:
                say('warp to nowhere', f"{m['name']} {dest}")
            if not (0 <= x < w * 2 and 0 <= y < h * 2):
                say('warp off the map', f"{m['name']} {x},{y}")
                e['inert'] = True
            elif (x // 2, y // 2) in redone:
                # the game asks the square as it is NOW: `on` is every value of it that is a warp (engine.js warpAt)
                here = {(grid[y][x], kinds[y][x])}
                for b in redone[x // 2, y // 2]:
                    mt, kind, _ = sh.quads[b][y % 2 * 2 + x % 2]
                    here.add((mt | (SOLID if sh.solid(b, kind) else 0), kind))
                on = sorted({v for v, k in here if k in WARP_KINDS})
                if set(on) & {v for v, k in here if k not in WARP_KINDS}:
                    say('a warp and plain ground look alike', f"{m['name']} {x},{y}")
                if not on:
                    e['inert'] = True
                elif len({v for v, _ in here}) > len(on):
                    e['on'] = on
            elif kinds[y][x] not in WARP_KINDS:
                e['inert'] = True
            warps.append(e)
        outside, cave = m['env'] in ('TOWN', 'ROUTE'), m['env'] in ('CAVE', 'DUNGEON')
        for d, c, o in m['conns']:
            if c not in consts:
                say('edge to nowhere', f"{m['name']} {c}")
        mp = {'id': our_id(m['const']), 'name': our_stem(m['name']), 'layout': lay_id, 'music': 'MUSIC_UNOVA_' + re.sub('^MUSIC_', '', m['music']),
              'region_map_section': 'MAPSEC_UNOVA_' + our_const(re.sub('^LANDMARK_', '', m['landmark'])), 'requires_flash': m['palette'] == 'PALETTE_DARK',
              'weather': 'WEATHER_SUNNY' if outside else 'WEATHER_INSIDE', 'map_type': ENV_TYPE[m['env']], 'allow_cycling': outside or cave, 'allow_escaping': cave,
              'allow_running': True, 'show_map_name': outside, 'floor_number': 0, 'battle_scene': 'MAP_BATTLE_SCENE_NORMAL',
              'connections': [{'map': our_id(c), 'offset': o * 2, 'direction': SIDE[d]} for d, c, o in m['conns']],
              'object_events': [], 'warp_events': warps, 'coord_events': [], 'bg_events': [],
              '_crystal_tileset': m['tileset'], '_crystal_width_blocks': w, '_crystal_height_blocks': h, '_crystal_border_block': m['border'],
              '_source': 'BW3G ' + m['name'], '_fish': m['fish'], '_events_halved': True, '_warp_ids_rebased': True, '_coord_events_injected': True}
        # a POKeMON CENTER (and the WORLD TOURNAMENT's hall) you walk into from outside is where you wake up from then on
        if m['tileset'] in ('TILESET_POKECENTER', 'TILESET_BATTLE_TOWER') and any(maps_env.get(e['dest_map']) in ('TOWN', 'ROUTE') for e in warps):
            mp['_spawn'] = True
        out[m['name']], anew[m['name']] = (mp, layout, sh, kinds), redone
    shut_doors(out, anew)
    # a warp must have a place to land, and an edge a way back
    byid = {mp['id']: mp for mp, *_ in out.values()}
    for mp in byid.values():
        for e in mp['warp_events']:
            d = byid.get(e['dest_map'])
            if d and int(e['dest_warp_id']) >= len(d['warp_events']):
                say('warp to a door that is not there', f"{mp['name']} {e['x']},{e['y']} -> {d['name']} #{e['dest_warp_id']}")
        for c in mp['connections']:
            back = byid.get(c['map'], {}).get('connections', [])
            if not any(b['map'] == mp['id'] and b['offset'] == -c['offset'] for b in back):
                say('edge with no way back', f"{mp['name']} {c['direction']} {c['map'][10:]} {c['offset']}")
    return out, list(sheets.values())


# ---------- the trees CUT fells ----------
def cut_rows(src, out):
    """the rows overworld/items.js puts back at every visit and CUT takes away: a tree is painted into its block, and falls by the
    block becoming another (tools/gen_cut_blocks.mjs does the same for CRYSTAL's own maps)"""
    lists, label, at = defaultdict(dict), {}, None
    for l in code(read(src, 'data', 'events', 'field_move_blocks.asm')):
        if re.match(r'\w+BlockPointers:', l): cut = l.startswith('CutTree')
        elif (m := re.match(r'dbw\s+(\w+)\s*,\s*(\.\w+)', l)) and cut: label[m[2]] = m[1]
        elif re.match(r'\.\w+:', l): at = label.get(l[:-1]) if cut else None
        elif (m := re.match(r'db\s+([^,]+),([^,]+),(.+)', l)) and at and not num(m[3]): lists[at][num(m[1])] = num(m[2])   # (1 = tall grass: never in the way)
    rows, stuck = OrderedDict(), []
    for name, (mp, lay, sh, kinds) in out.items():
        for y, r in enumerate(kinds):
            for x, k in enumerate(r):
                if k != 'CUT_TREE': continue
                v, q = lay['map'][y][x], y % 2 * 2 + x % 2
                new = {sh.quads[repl][q][0] | (SOLID if sh.solid(repl, sh.quads[repl][q][1]) else 0) for b, repl in lists[mp['_crystal_tileset']].items() if sh.quads[b][q][0] == v & 0x3FF and sh.quads[b][q][1] == k}
                if len(new) != 1:
                    stuck.append(f'{name} {x},{y}')
                    continue
                rows.setdefault(mp['id'], []).append([x, y, v, new.pop()])
    return rows, stuck


def picture(layout, sheet_im, sheet):
    w, h = layout['width'], layout['height']
    im, cache = Image.new('RGB', (w * 16, h * 16)), {}
    for y in range(h):
        for x in range(w):
            mt = layout['map'][y][x] & 0x3FF
            if mt not in cache:
                c = Image.new('RGBA', (16, 16), (255, 0, 255, 255))
                for i, t in enumerate(sheet.metatiles[mt]):
                    if not t:
                        continue
                    n = t & 0x3FF
                    s = sheet_im.crop((n % 16 * 8, n // 16 * 8, n % 16 * 8 + 8, n // 16 * 8 + 8))
                    if t & FLIP_X:
                        s = s.transpose(Image.FLIP_LEFT_RIGHT)
                    if t & FLIP_Y:
                        s = s.transpose(Image.FLIP_TOP_BOTTOM)
                    c.alpha_composite(s, (i % 2 * 8, i % 4 // 2 * 8))
                cache[mt] = c.convert('RGB')
            im.paste(cache[mt], (x * 16, y * 16))
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--write', action='store_true')
    ap.add_argument('--preview')
    ap.add_argument('--only')
    ap.add_argument('--out', help='write there, not into overworld/data')
    a = ap.parse_args()
    global OUT
    OUT = a.out
    out, sheets = build(a.src)
    ims = {s.name: s.files() for s in sheets}
    print(f'{len(out)} maps, {len(sheets)} sheets, biggest {max(len(s.metatiles) for s in sheets)} metatiles / {max(len(s.tiles) for s in sheets)} tiles')
    warps = [e for mp, *_ in out.values() for e in mp['warp_events']]
    print('warps:', len(warps), 'of them landing places only:', sum(1 for e in warps if e.get('inert')), 'and there only while their block is:', sum(1 for e in warps if 'on' in e))
    for (k, w), n in sorted(problems.items()):
        print(f'  ? {k}: {w}' + (f' (x{n})' if n > 1 else ''))
    if a.preview:
        os.makedirs(a.preview, exist_ok=True)
        for n, (mp, lay, sh, _) in out.items():
            if not a.only or n in a.only.split(','):
                picture(lay, ims[sh.name][0], sh).save(os.path.join(a.preview, n + '.png'))
    if a.write:
        def dump(p, o):
            put(p, json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode('utf8'))
        for name, (im, js) in ims.items():
            b = io.BytesIO()
            im.save(b, 'PNG', optimize=True)
            put(f'tilesets/{mangle(name)}_tiles.png', b.getvalue())
            dump(f'tilesets/primary_{mangle(name)}_metatiles.json', js)
        with open(data('map_index.json'), encoding='utf8') as f:
            idx = json.load(f)
        for mp, lay, *_ in out.values():
            dump(f"maps/{mp['name']}_map.json", mp)
            dump(f"layouts/{lay['id']}.json", lay)
            idx[mp['id']] = mp['name']
        dump('map_index.json', idx)
        with open(CUT_BLOCKS, encoding='utf8') as f:
            cut = json.load(f)
        rows, stuck = cut_rows(a.src, out)
        cut['maps'] = {**{k: v for k, v in cut['maps'].items() if not k.startswith('MAP_UNOVA_')}, **rows}
        with open(CUT_BLOCKS, 'w', encoding='utf8', newline='\n') as f:
            f.write(json.dumps(cut, separators=(',', ':')) + '\n')
        print('trees CUT fells:', ', '.join(f"{k[10:]} {' '.join(f'({x},{y})' for x, y, *_ in v)}" for k, v in rows.items()), '| for show:', stuck)
        print('written to', OUT or DATA)


if __name__ == '__main__':
    main()
