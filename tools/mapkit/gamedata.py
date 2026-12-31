"""Reads the overworld's maps, layouts and tilesets (read only) and draws them.

The data folder is overworld/data beside this folder's repository, or the folder named by MAPKIT_DATA. Folders of the same
shape can lie over it (MAPKIT_OVERLAY, or --overlay): what a new region adds, looked at first and never written to by the kit.
A layout's number for a tile holds three things: the metatile (10 bits), whether it blocks (2 bits) and its elevation (4 bits).
"""
import base64
import json
import os
import re
from functools import lru_cache

HERE = os.path.dirname(os.path.abspath(__file__))
GAME_DATA = os.path.normpath(os.path.join(HERE, '..', '..', 'overworld', 'data'))
DATA = os.environ.get('MAPKIT_DATA') or GAME_DATA

PREFIX = {'emerald': 'emerald_', 'firered': '', 'sinnoh': 'sinnoh_'}  # of the tileset files' names
PRIMARY_TILES = {'emerald': 512, 'firered': 640, 'sinnoh': 512}       # metatiles (and 8x8 tiles) in the first set
PRIMARY_PALETTES = {'emerald': 6, 'firered': 7, 'sinnoh': 6}
REGION = {'emerald': 'HOENN', 'firered': 'KANTO', 'sinnoh': 'SINNOH'}

# How the names of maps begin that are not the original games' own: copied from others, or made with this kit. Nothing is ever
# learned or measured from them. A NEW REGION'S PREFIX BELONGS HERE before its maps are copied into overworld/data.
MADE = ('Hoenn2_', 'Prototype_', 'Craft_', 'Practice', 'Kalos', 'Unova', 'Alola', 'Galar', 'Hisui', 'Paldea', 'Ransei')

SOLID = 0x400
GENERAL = 'gTileset_General'      # the primary set of everything outdoors; rooms have gTileset_Building
# General again in other colours, tile for tile: each island of Alola has a green of its own. The kit counts these as General.
DRESSES = re.compile('^gTileset_AlolaGreen(Melemele|Akala|AkalaAsh|Ulaula|UlaulaRain|Poni|PoniDry)$')


def word(tile, solid=False, elevation=3):
    """a layout's number for one tile"""
    return tile | (SOLID if solid else 0) | (elevation << 12)


# Maps that are not on disk (a plan just laid) can be put here, so everything that reads a map can read them too.
_held = {}


def hold(map_json, layout_json):
    _held['maps/%s_map.json' % map_json['name']] = map_json
    _held['layouts/%s.json' % layout_json['id']] = layout_json


more_folders = []        # other folders with maps/ and layouts/ in them, such as the kit's own output for a new region
overlays = [os.path.abspath(f) for f in os.environ.get('MAPKIT_OVERLAY', '').split(os.pathsep) if f]     # the first one is looked at first


def overlay(folders):
    """lays these folders over the ones that lie there already; what was read before is forgotten"""
    folders = [os.path.abspath(f) for f in folders]
    for f in folders:
        if not os.path.isdir(f):
            raise ValueError('there is no folder %s to lay over the data' % f)
    overlays[:] = folders + [f for f in overlays if f not in folders]
    for kept in (_index, metatiles, doubles, tiles, _extra_ids):
        kept.cache_clear()


def find(path):
    """the file a path of the data folder stands for, looked for in the overlays first; None when nobody has it"""
    for folder in overlays + [DATA] + more_folders:
        if os.path.exists(os.path.join(folder, path)):
            return os.path.join(folder, path)


def read(path):
    if path in _held:
        return _held[path]
    for folder in overlays + [DATA] + more_folders:
        if os.path.exists(os.path.join(folder, path)):
            with open(os.path.join(folder, path), encoding='utf8') as f:
                return json.load(f)
    raise FileNotFoundError('nobody has %s: not the data (%s), not an overlay (--overlay FOLDER)' % (path, DATA))


def map_name(map_id):
    """MAP_ROUTE103 -> Route103, or None when there is no such map yet"""
    for path, m in _held.items():
        if path.startswith('maps/') and m['id'] == map_id:
            return m['name']
    for folder in more_folders:
        for f in sorted(os.listdir(os.path.join(folder, 'maps'))) if os.path.isdir(os.path.join(folder, 'maps')) else []:
            with open(os.path.join(folder, 'maps', f), encoding='utf8') as g:
                m = json.load(g)
            if m['id'] == map_id:
                return m['name']
    return _extra_ids().get(map_id) or _index().get(map_id)


@lru_cache(None)
def _index():
    """{map id: name}, the overlays' own lists put into the game's"""
    out = {}
    for folder in [DATA] + overlays[::-1]:
        if os.path.exists(os.path.join(folder, 'map_index.json')):
            with open(os.path.join(folder, 'map_index.json'), encoding='utf8') as f:
                out.update(json.load(f))
    return out


@lru_cache(None)
def _extra_ids():
    """{map id: name} of the overlays' maps, listed or not"""
    out = {}
    for folder in overlays[::-1]:
        where = os.path.join(folder, 'maps')
        for f in sorted(os.listdir(where)) if os.path.isdir(where) else []:
            if f.endswith('_map.json'):
                with open(os.path.join(where, f), encoding='utf8') as g:
                    m = json.load(g)
                out[m['id']] = m['name']
    return out


def file_name(tileset):
    """gTileset_MtMoon3F -> mt_moon_3f, as the tileset files are named"""
    n = tileset.replace('gTileset_', '')
    n = re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', n)
    n = re.sub(r'([A-Z]+)([A-Z][a-z])', r'\1_\2', n)
    n = re.sub(r'([A-Za-z])(\d+)', r'\1_\2', n)
    return re.sub(r'__', '_', re.sub(r'^_', '', n.lower()))


@lru_cache(None)
def metatiles(tileset, primary, game):
    return read('tilesets/%s%s_%s_metatiles.json' % (PREFIX[game], 'primary' if primary else 'secondary', file_name(tileset)))


GRASS_UNMARKED = {('sinnoh', 'gTileset_Snowpoint', 517)}     # tall grass whose behaviour was never filled in; engine.js says so too


class Tiles:
    """A primary and a secondary set together: behaviours, and each metatile as a 16x16 picture."""

    def __init__(self, primary, secondary, game):
        self.game, self.split = game, PRIMARY_TILES[game]
        self.primary, self.secondary = primary, secondary
        self.meta = (metatiles(primary, True, game), metatiles(secondary, secondary == primary, game))
        self._pixels = None
        self._small, self._whole = {}, {}

    def __len__(self):
        return self.split + len(self.meta[1]['metatiles'])

    def attribute(self, tile):
        side, i = (1, tile - self.split) if tile >= self.split else (0, tile)
        a = self.meta[side]['attributes']
        return a[i] if i < len(a) else 0

    def behavior(self, tile):
        return 2 if (self.game, self.secondary, tile) in GRASS_UNMARKED else self.attribute(tile) & 0x1FF

    def parts(self, tile):
        """the eight 8x8 pieces: four of the lower layer, four of the upper"""
        side, i = (1, tile - self.split) if tile >= self.split else (0, tile)
        m = self.meta[side]['metatiles']
        return m[i] if i < len(m) else []

    def _load(self):
        self._pixels, colours = [], []
        for name in (self.primary, self.secondary):
            p = read('tilesets/%s%s_pal.json' % (PREFIX[self.game], file_name(name)))
            packed = base64.b64decode(p['idx'])
            px = bytearray(p['w'] * p['h'])
            for i in range(len(px)):
                b = packed[i >> 1]
                px[i] = b & 15 if i & 1 else b >> 4
            self._pixels.append((p['w'], p['h'], px))
            colours.append(p['pals'])
        n = PRIMARY_PALETTES[self.game]
        self._palettes = [[tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) for c in colours[0 if b < n else 1][b]] for b in range(16)]

    def _piece(self, t):
        from PIL import Image
        if t in self._small:
            return self._small[t]
        if self._pixels is None:
            self._load()
        i, flip_x, flip_y, bank = t & 0x3FF, t & 0x400, t & 0x800, t >> 12
        side = i >= self.split
        w, h, px = self._pixels[side]
        i = (i - (self.split if side else 0)) % ((w // 8) * (h // 8))
        ox, oy = i % (w // 8) * 8, i // (w // 8) * 8
        im, colours = Image.new('RGBA', (8, 8)), self._palettes[bank]
        for y in range(8):
            for x in range(8):
                v = px[(oy + (7 - y if flip_y else y)) * w + ox + (7 - x if flip_x else x)]
                if v and v < len(colours):  # colour 0 is clear
                    im.putpixel((x, y), colours[v] + (255,))
        self._small[t] = im
        return im

    def picture(self, tile):
        from PIL import Image
        if tile in self._whole:
            return self._whole[tile]
        im = Image.new('RGBA', (16, 16), (0, 0, 0, 255))
        for k, t in enumerate(self.parts(tile)):
            if t:
                s = self._piece(t)
                im.paste(s, (k % 2 * 8, k % 4 // 2 * 8), s)
        self._whole[tile] = im = im.convert('RGB')
        return im

    @property
    def alike(self):
        """{tile: the lowest tile with the very same picture}, for those of the primary sheet that have such a double"""
        return doubles(self.primary, self.game)


@lru_cache(None)
def doubles(primary, game):
    first, out = {}, {}
    t = Tiles(primary, primary, game)          # the second set does not matter: tiles that borrow from it are left out
    for i, parts in enumerate(t.meta[0]['metatiles']):
        if all(p & 0x3FF < t.split for p in parts):
            k = first.setdefault(t.picture(i).tobytes(), i)
            if k != i:
                out[i] = k
    return out


@lru_cache(8)
def tiles(primary, secondary, game):
    return Tiles(primary, secondary, game)


class Map:
    """One map with its layout. `v` is the grid of numbers, rows first."""

    def __init__(self, name):
        self.name = name
        try:
            self.map = read('maps/%s_map.json' % name)
        except FileNotFoundError:
            like = sorted(n for n in _index().values() if name.lower() in n.lower())[:8]
            raise ValueError('there is no map called %s%s' % (name, '; there is ' + ', '.join(like) if like else ''))
        self.layout = L = read('layouts/%s.json' % self.map['layout'])
        self.w, self.h, self.game = L['width'], L['height'], L['game']
        self.dress, self.secondary = L['primary_tileset'], L['secondary_tileset']
        self.primary = GENERAL if DRESSES.match(self.dress) else self.dress
        self.v = L['map']
        self.split = PRIMARY_TILES[self.game]

    def id(self, x, y):
        return self.v[y][x] & 0x3FF

    def solid(self, x, y):
        return bool(self.v[y][x] & 0xC00)

    def elevation(self, x, y):
        return self.v[y][x] >> 12

    @property
    def tiles(self):
        return tiles(self.dress, self.secondary, self.game)

    def behavior(self, x, y):
        return self.tiles.behavior(self.id(x, y))

    def draw(self, x0=0, y0=0, x1=None, y1=None):
        from PIL import Image
        x1, y1 = x1 or self.w, y1 or self.h
        im = Image.new('RGB', ((x1 - x0) * 16, (y1 - y0) * 16))
        for y in range(y0, y1):
            for x in range(x0, x1):
                im.paste(self.tiles.picture(self.id(x, y)), ((x - x0) * 16, (y - y0) * 16))
        return im
