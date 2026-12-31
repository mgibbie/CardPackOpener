"""tile_motion_crystal.py: the moving tiles of the regions drawn like a Game Boy Color game: JOHTO and JohKanto (pokecrystal)
and UNOVA (BLACK & WHITE 3: GENESIS, a pokecrystal hack), for overworld/tile_motion.js.

Nothing here is read by hand: each tileset's list of routines is taken from the source's engine/tilesets/tileset_anims.asm and
PLAYED, one row a frame, on the tiles and the water palette as the game holds them. What a tile then shows, frame by frame, is
its film: a scrolling tile, a flower, a whirlpool, the light that runs over a palette's first colour, or two of these at once.

Our sheets are not the source's: a tile there is a picture in its colours, made once for every palette it is used in, and shared
by all that look alike (Magepunk66/tools/crystal_native_build.py, tools/import_unova.py). So every tile of every block is
painted again and looked for in the block of ours it became, and a sheet tile moves as everything that shares it does. Where
two that look alike at rest move apart (a current up and one down), one of them gets a tile of its own in the sheet's empty
end: the sheet and its blocks are then written too, and look as they did.

  python -B tools/tile_motion_crystal.py --un <BW3G checkout> --out <folder for <stem>_anim.json and anim_index.json>
  ... --count      and count the squares of water, falls, whirlpools and lava of every map, and which of them move
"""
import json
import os
import re
import sys
from collections import Counter, defaultdict
from math import gcd

from PIL import Image

import tile_motion_kit as kit

MP66 = os.environ.get('MAGEPUNK66') or os.path.join(os.path.expanduser('~'), 'Desktop', 'Magepunk66')
CRYSTAL = os.path.join(MP66, 'Reference', 'pokecrystal')
WATER = 3   # PAL_BG_WATER
PASSES = 440   # rounds of a list after which its timers (8 steps, UNOVA's water 11, its fountains 5) are all where they were


def shades(path):
	im = Image.open(path).convert('L')
	px = im.load()
	return [tuple(3 - min(3, px[tx * 8 + x, ty * 8 + y] // 64) for y in range(8) for x in range(8)) for ty in range(im.height // 8) for tx in range(im.width // 8)]


# ---------- a tileset's list of routines, played ----------
def source(root):
	"""tileset_anims.asm: { label: its lines }, a label without lines of its own taking those of the next"""
	with open(os.path.join(root, 'engine', 'tilesets', 'tileset_anims.asm'), encoding='utf8') as f:
		text = f.read()
	out, open_, top = {}, [], ''
	for raw in text.splitlines():
		l = raw.split(';')[0].rstrip()
		m = re.match(r'(\.?\w+):{0,2}(?=\s|$)', l) if l[:1].strip() else None
		if m:
			name = top + m[1] if m[1][0] == '.' else m[1]
			top = top if m[1][0] == '.' else m[1]
			if open_ and out[open_[-1]]:
				open_ = []
			open_.append(name)
			out[name] = []
			l = l[m.end():]
		if l.strip():
			for name in open_:
				out[name].append(l.strip())
	return out


def scroll(t, dx, dy):
	return tuple(t[((y - dy) & 7) * 8 + ((x - dx) & 7)] for y in range(8) for x in range(8))


# the picture a routine writes: (its tile, its files, which of their frames by the timers t (8 steps), w (water), f (fountain))
SINGLE = {
	'AnimateFlowerTile': (0x03, ['flower/cgb_1', 'flower/cgb_2'], lambda t, w, f: t >> 1 & 1),
	'AnimateLavaBubbleTile1': (0x5b, [f'lava/{i}' for i in (1, 2, 3, 4)], lambda t, w, f: (t >> 1) + 2 & 3),
	'AnimateLavaBubbleTile2': (0x38, [f'lava/{i}' for i in (1, 2, 3, 4)], lambda t, w, f: t >> 1 & 3),
	'LightsAnim1': (0x1d, [f'lights/{i}' for i in (1, 2, 3, 4)], lambda t, w, f: (t >> 1) + 2 & 3),
	'LightsAnim2': (0x2d, [f'lights/{i}' for i in (1, 2, 3, 4)], lambda t, w, f: t >> 1 & 3),
	'StarsAnim1': (0x77, ['stars/1'], lambda t, w, f: t >> 1 & 3),
	'StarsAnim2': (0x78, ['stars/1'], lambda t, w, f: (t >> 1) + 1 & 3),
	'StarsAnim3': (0x75, ['stars/1'], lambda t, w, f: (t >> 1) + 2 & 3),
	# the wood sways only while CELEBI is about (CELEBIEVENT_FOREST_IS_RESTLESS); else these write the first picture, always
	'ForestTreeLeftAnimation': (0x0c, ['forest-tree/1'], lambda t, w, f: 0), 'ForestTreeLeftAnimation2': (0x0c, ['forest-tree/1'], lambda t, w, f: 0),
	'ForestTreeRightAnimation': (0x0f, ['forest-tree/3'], lambda t, w, f: 0), 'ForestTreeRightAnimation2': (0x0f, ['forest-tree/3'], lambda t, w, f: 0),
}
AT_TILE = {   # the row says which tile
	'AnimateWaterTile': (['water/water'], lambda t, w, f: t >> 1 & 3),
	'AnimateFountainTile': ([f'fountain/{i}' for i in (1, 2, 3, 4, 5)], lambda t, w, f: [0, 1, 2, 3, 2, 3, 4, 0][t]),
}
BY_POINTER = {   # the row points at a tile and a strip of pictures
	'AnimateWhirlpoolTile': lambda t, w, f: t & 3,
	'AnimateTowerPillarTile': lambda t, w, f: [0, 1, 2, 3, 4, 3, 2, 1][t],
	'AnimateFanTile': lambda t, w, f: t & 1,
	'AnimateFountainTile': lambda t, w, f: f,
	**{f'AnimateComputerTile{i}': lambda t, w, f, i=i: t + i & 3 for i in range(3)},
	**{f'AnimateSkyTile{i}R': lambda t, w, f, i=i: t + i - 1 & 3 for i in (1, 2, 3, 4)},
}
NAMES = {'Whirlpool': 'Water', 'AnimateWaterTile': 'Water', 'Flower': 'Flower', 'Lava': 'Lava', 'Fountain': 'Fountain', 'Tower': 'Pillar', 'Tree': 'Tree', 'Fan': 'Fan', 'Fire': 'Fire', 'Computer': 'Screen', 'Sky': 'Sky', 'Lights': 'Lights', 'Stars': 'Stars'}


class Source:
	"""one of the two games: its lists, its pictures, and what every list does"""
	def __init__(self, root, unova):
		self.root, self.unova, self.asm, self.pics, self.played = root, unova, source(root), {}, {}

	def strip(self, name):
		if name not in self.pics:
			self.pics[name] = shades(os.path.join(self.root, 'gfx', 'tilesets', name + '.png'))
		return self.pics[name]

	def pointed(self, label):
		"""WhirlpoolFrames1: dw vTiles2 tile $32, WhirlpoolTiles1 -> its tile and pictures"""
		m = re.match(r'dw vTiles2 tile \$(\w+), (\w+)', self.asm[label][0])
		f = re.match(r'INCBIN "gfx/tilesets/(.+)\.2bpp"', self.asm[m[2]][0])
		return int(m[1], 16), self.strip(f[1])

	def rows(self, tileset):
		out = []
		for l in self.asm[f'{tileset}Anim']:
			m = re.match(r'dw\s+(.+?)\s*,\s*(\w+)$', l)
			out.append((m[1], m[2]))
			if m[2] == 'DoneTileAnimation':
				return out
		raise SystemExit(f'{tileset}: a list without an end')

	def play(self, tileset, first):
		"""first: { tile: its shades as the sheet has them }. -> (frames a round takes, { tile: ('name', row, [what it shows after each
		round]) }, the water palette's first colour after each round: (row, [colour number]) or None)"""
		rows = self.rows(tileset)
		vram, buf, films, shimmer, col = dict(first), None, {}, [], 0
		t = w = f = 0
		# a picture of several tiles is written a tile a frame: it is shown whole, when its last tile is there
		last = {}
		for i, (_, fn) in enumerate(rows):
			j = i
			while j + 1 < len(rows) and re.sub(r'\d', '', rows[j + 1][1]) == re.sub(r'\d', '', fn) and fn in BY_POINTER:
				j += 1
			last[i] = j

		def put(tile, px, row, name):
			vram[tile] = px
			films.setdefault(tile, (name, row, []))[2].append(px)
		for _ in range(PASSES):
			lit = None
			for i, (arg, fn) in enumerate(rows):
				tile = int(arg.split('$')[1], 16) if '$' in arg else None
				if fn in ('WaitTileAnimation', 'DoneTileAnimation'):
					continue
				if fn == 'FlickeringCaveEntrancePalette':   # only in a cave still dark, whose palette we do not have: it is lit or black here
					continue
				if fn in ('StandingTileFrame8', 'StandingTileFrame'):
					t = t + 1 & 7
				elif fn == 'IncWaterFrame':
					w = (w + 1) % 11
				elif fn == 'IncFountainFrame':
					f = (f + 1) % 5
				elif fn in ('ReadTileToAnimBuffer', 'WriteTileToBuffer'):
					buf, moved = vram.get(tile, (0,) * 64), ''
				elif fn in ('WriteTileFromAnimBuffer', 'WriteTileFromBuffer'):
					put(tile, buf, i, moved)
				elif fn == 'ScrollTileRightLeft':
					t = t + 1 & 7
					buf, moved = scroll(buf, -1 if t & 4 else 1, 0), 'Cave water'
				elif fn.startswith('ScrollTile'):
					way = fn[10:]
					buf, moved = scroll(buf, *{'Up': (0, -1), 'Down': (0, 1), 'Left': (-1, 0), 'Right': (1, 0)}[way]), 'Stream ' + way.lower()
				elif fn == 'AnimateWaterPalette':
					if not t & 1:
						col = [0, 1, 2, 1][t >> 1]
					lit = i
					shimmer.append(col)
				elif fn in SINGLE:
					at, files, frame = SINGLE[fn]
					put(at, [p for n in files for p in self.strip(n)][frame(t, w, f)], i, self.called(fn))
				elif arg in self.asm:
					at, pics = self.pointed(arg)
					put(at, pics[w if self.unova and fn == 'AnimateWhirlpoolTile' else BY_POINTER[fn](t, w, f)], last[i], self.called(arg))
				else:
					files, frame = AT_TILE[fn]
					put(tile, [p for n in files for p in self.strip(n)][frame(t, w, f)], i, self.called(fn))
			self.lit = lit
		films = {k: v if len(v[2]) == PASSES else (v[0], v[1], v[2][len(v[2]) // PASSES - 1::len(v[2]) // PASSES]) for k, v in films.items()}   # (written twice a round: the wood)
		return len(rows), films, (self.lit, shimmer) if shimmer else None

	def called(self, what):
		if what.startswith('WhirlpoolFrames') and not self.unova:
			return 'Whirlpool'
		return next(n for k, n in NAMES.items() if k in what)


# ---------- our sheets, and which of the source's tiles each of their tiles is ----------
class Use:
	"""one way a sheet tile comes about: tile `key` of the source in the four colours `cols`, turned (fx, fy); `clear`: without its
	first colour (a tile drawn over people); `lit`: in the water palette, whose first colour runs"""
	__slots__ = ('key', 'cols', 'fx', 'fy', 'clear', 'lit')

	def __init__(self, *a):
		self.key, self.cols, self.fx, self.fy, self.clear, self.lit = a

	def __eq__(self, o):
		return all(getattr(self, k) == getattr(o, k) for k in self.__slots__)

	def __hash__(self):
		return hash((self.key, self.cols, self.fx, self.fy, self.clear, self.lit))

	def paint(self, sh, col=0):
		c = [None if self.clear else self.cols[col], *self.cols[1:]]
		px = tuple(c[s] for s in sh)
		return turn(px, self.fx, self.fy)


def turn(px, fx, fy):
	return tuple(px[(7 - y if fy else y) * 8 + (7 - x if fx else x)] for y in range(8) for x in range(8)) if fx or fy else px


def shipped(stem):
	im = Image.open(kit.find(stem + '_tiles.png')).convert('RGBA')
	n, per, px = kit.sheet_size(stem), im.width // 8, im.load()
	out = []
	for i in range(n):
		x, y = i % per * 8, i // per * 8
		out.append(tuple(v[:3] if (v := px[x + k % 8, y + k // 8])[3] else None for k in range(64)))
	return out, kit.read(f'primary_{stem}_metatiles.json')['metatiles']


class Ours:
	"""one tileset of ours: { sheet tile: { a Use it stands for: the places (block of ours, corner) } }"""
	def __init__(self, stem):
		self.stem = stem
		self.tiles, self.blocks = shipped(stem)
		self.drawn = {e & 0x3FF for m in self.blocks for e in m if e}
		self.uses, self.lost, self.new = defaultdict(lambda: defaultdict(set)), [], {}

	def meet(self, key, cols, sh, turned, clear, lit, places):
		"""a tile of a block, as it is drawn, and where our blocks have it"""
		px = Use(key, cols, False, False, clear, lit).paint(sh)
		if all(c is None for c in px):
			return
		for mt, slot in places:
			e = self.blocks[mt][slot]
			fx, fy = bool(e & 0x400) ^ turned[0], bool(e & 0x800) ^ turned[1]
			if self.tiles[e & 0x3FF] == turn(px, fx, fy):
				self.uses[e & 0x3FF][Use(key, cols, fx, fy, clear, lit)].add((mt, slot))
			else:
				self.lost.append((key, clear))

	def part(self, i, places):
		"""these places get a tile of their own, that looks like tile i"""
		n = max(self.drawn) + 1
		if n >= len(self.tiles) or any(c and c != (0, 0, 0) for c in self.tiles[n]):
			raise SystemExit(f'{self.stem}: no room for one more tile')
		self.drawn.add(n)
		self.tiles[n], self.new[n] = self.tiles[i], i
		for mt, slot in places:
			self.blocks[mt][slot] = self.blocks[mt][slot] & ~0x3FF | n
		return n

	def write(self, out):
		"""the sheet and the blocks with the tiles that were parted"""
		im = Image.open(kit.find(self.stem + '_tiles.png'))
		im, per = im.convert('RGBA'), im.width // 8
		for n, i in self.new.items():
			im.paste(im.crop((i % per * 8, i // per * 8, i % per * 8 + 8, i // per * 8 + 8)), (n % per * 8, n // per * 8))
		im.save(os.path.join(out, self.stem + '_tiles.png'))
		meta = f'primary_{self.stem}_metatiles.json'
		with open(kit.find(meta), encoding='utf8') as f:
			text = f.read()
		with open(os.path.join(out, meta), 'w', encoding='utf8', newline='') as f:
			json.dump({**json.loads(text), 'metatiles': self.blocks}, f, separators=None if '": ' in text else (',', ':'))


def crystal_sets(names):
	"""gTileset_CrJohto24: TILESET_JOHTO with the roofs of map group 24 -> (Ours, the source's tileset, its first pictures)"""
	sys.path.insert(0, os.path.join(MP66, 'tools'))
	import crystal_truth_lib as T
	with open(os.path.join(CRYSTAL, 'constants', 'tileset_constants.asm'), encoding='utf8') as f:
		consts = re.findall(r'^\s*const (TILESET_\w+)', f.read(), re.M)
	with open(os.path.join(CRYSTAL, 'data', 'tilesets.asm'), encoding='utf8') as f:
		table = re.findall(r'^\s*tileset (Tileset\w+)', f.read(), re.M)
	table = table[len(table) - len(consts):]
	label = dict(zip(consts, table))
	short = {c[8:].title().replace('_', ''): c for c in consts}
	for name in names:
		m = re.match(r'gTileset_Cr(.+?)(\d*)$', name)
		if m[1] not in short:
			yield name, None, None, None
			continue
		ts = T.CrystalTileset(short[m[1]], roof_group=int(m[2]) if m[2] else None)
		ours, first = Ours(kit.stem_of(name, 'firered')), {}
		looks = defaultdict(list)   # (the converter kept no list of which of our blocks a block's quarters are)
		for mt, es in enumerate(ours.blocks):
			looks[tuple(ours.tiles[e & 0x3FF] for e in es[:4])].append(mt)
		for b in ts.blocks:
			for q in (0, 2, 8, 10):
				four = []
				for t in (b[q], b[q + 1], b[q + 4], b[q + 5]):
					i = t if t < 0x60 else t - 0x20
					if 0x60 <= t < 0x80 or i >= ts.num_png_tiles:   # drawn black
						four.append((t, ((0, 0, 0),) * 4, (0,) * 64, False))
						continue
					roof = ts._roof_shades and T.ROOF_TILE_LO <= t <= T.ROOF_TILE_HI and t - T.ROOF_TILE_LO < len(ts._roof_shades)
					first[t] = tuple(v for r in (ts._roof_shades[t - T.ROOF_TILE_LO] if roof else ts._shades[i]) for v in r)
					four.append((t, tuple(ts._roof_colors if roof else ts.palettes[ts.tile_pals[i]]), first[t], not roof and ts.tile_pals[i] == 'WATER'))
				at = looks[tuple(tuple(c[s] for s in sh) for _, c, sh, _ in four)]
				for slot, (t, c, sh, lit) in enumerate(four):
					if at:
						ours.meet(t, c, sh, (False, False), False, lit, [(mt, slot) for mt in at])
					else:
						ours.lost.append((t, False))
		yield name, ours, label[short[m[1]]], first


def unova_sets(names, src):
	import import_unova as U

	class Kept(U.Sheet):   # (the importer does not keep a sheet's roof and colours)
		def __init__(self, ts, roof, pals, name):
			self.roof, self.pals = roof, [[tuple(min(v, 255) for v in c) for c in p] for p in pals]   # (one of its colours is brighter than there is)
			super().__init__(ts, roof, pals, name)
	U.Sheet = Kept
	_, sheets = U.build(src)
	have = {'gTileset_' + s.name: s for s in sheets}
	for name in names:
		s = have.get(name)
		if not s:
			yield name, None, None, None
			continue
		ts, ours, first = s.ts, Ours(kit.stem_of(name, 'firered')), {}
		if [list(m) for m in s.metatiles] != ours.blocks[:len(s.metatiles)]:
			print(f'  ({name}: the sheet is not the one the importer makes today)')
		for i in range(ts.n * 16):
			t, a = ts.meta[i], ts.attr[i]
			sh = ts.tile(t, a, s.roof)
			if sh is None:
				continue
			moves = not a & 8 and t < 0x80
			key = t if moves else (1 if a & 8 else 2, t)   # the routines write the first bank only
			first[key] = sh
			for clear in (False, True) if a & 0x80 else (False,):
				b, y, x = i // 16, i // 4 % 4, i % 4
				ours.meet(key, tuple(s.pals[a & 7]), sh, (bool(a & 0x20), bool(a & 0x40)), clear, a & 7 == WATER, [(s.quads[b][y // 2 * 2 + x // 2][0], y % 2 * 2 + x % 2 + 4 * clear)])
		yield name, ours, 'Tileset' + ts.name, first


# ---------- films ----------
def least(seq):
	"""a list that repeats: once round"""
	return next(seq[:p] for p in range(1, len(seq) + 1) if len(seq) % p == 0 and seq == seq[:p] * (len(seq) // p))


def film(use, length, films, shimmer, first):
	"""(name, what it shows at each frame of a full round, as long as it takes) or None if it stands still"""
	moved, light = films.get(use.key), shimmer if use.lit and not use.clear and 0 in {s for p in (films[use.key][2] if use.key in films else [first[use.key]]) for s in p} else None
	if not moved and not light:
		return None
	pics = least(moved[2]) if moved else [first[use.key]]
	cols = least(light[1]) if light else [0]
	n = len(pics) * len(cols) // gcd(len(pics), len(cols))
	look = {}
	def at(p, c):
		if (p, c) not in look:
			look[p, c] = use.paint(pics[p], cols[c])
		return look[p, c]
	out = []
	for i in range(n):
		for tick in range(length):
			out.append(at((i - bool(moved and tick < moved[1])) % len(pics), (i - bool(light and tick < light[0])) % len(cols)))
	if len(set(out)) == 1:
		return None
	return (moved[0] if moved else 'Light'), least(out)


def steps(out):
	"""a film frame by frame -> (ticks a step, ticks the first comes late, the pictures of the steps)"""
	n, cuts = len(out), [i for i in range(len(out)) if out[i] != out[i - 1]]
	every = n
	for a in cuts:
		every = gcd(every, (a - cuts[0]) % n)
	at = cuts[0] % every
	return every, at, [out[(at + i * every) % n] for i in range(n // every)]


def shown(lids):
	"""the blocks that these layouts show"""
	out = set()
	for lid in lids:
		lay = kit.layout_file(lid)
		out |= {(c if isinstance(c, int) else c[0]) & 0x3FF for part in (lay['map'], lay.get('border') or []) for row in part for c in (row if isinstance(row, list) else [row])}
	return out


def build(ours, tileset, first, game, told, seen):
	length, films, shimmer = game.play(tileset, first)
	moving = {}
	for i, uses in sorted(ours.uses.items()):
		got, at = {}, defaultdict(set)
		for u, places in uses.items():
			f = film(u, length, films, shimmer, first)
			f, name = (tuple(f[1]), f[0]) if f else (None, 'still')
			got.setdefault(f, (name, set()))[1].update(places)
			for p in places:
				at[p].add(f)
		if set(got) == {None}:
			continue
		# two that look alike at rest and move apart: each its own tile, but where our block itself is one for two of theirs
		torn = {p for p, fs in at.items() if len(fs) > 1}
		keep = None if None in got or torn else max(got, key=lambda f: len(got[f][1]))
		for f, (name, places) in got.items():
			own = places - torn
			if f is not None and own and (f == keep or any(mt in seen for mt, _ in own)):
				n = i if f == keep else ours.part(i, own)
				moving[n] = (name, *steps(list(f)))
				if n != i:
					told.append(f'{ours.stem}: {name}, that looks like tile {i} at rest, is tile {n} now')
		if torn:
			told.append(f'{ours.stem}: tile {i} stands still in {len(torn)} places, where one block of ours is two of theirs: {", ".join(sorted({got[f][0] for p in torn for f in at[p]}))}')
	# one palette for all that moves
	pal = sorted({c for _, _, _, pics in moving.values() for p in pics for c in p if c})
	if len(pal) > 15:
		raise SystemExit(f'{ours.stem}: {len(pal)} colours move')
	num = {None: 0, **{c: i + 1 for i, c in enumerate(pal)}}
	groups, tiles = [], sorted(moving)
	while tiles:
		run = [tiles.pop(0)]
		name, every, at, _ = moving[run[0]]
		size = len(moving[run[0]][3])
		while tiles and tiles[0] == run[-1] + 1 and moving[tiles[0]][:3] == (name, every, at) and len(moving[tiles[0]][3]) == size:
			run.append(tiles.pop(0))
		looks = [tuple(moving[i][3][k] for i in run) for k in range(size)]
		frames = sorted(set(looks), key=looks.index)
		groups.append(kit.group(name, run[0], [[[num[c] for c in p] for p in f] for f in frames], [frames.index(l) for l in looks], ticks=every, phase=at))
	row = ['#000000'] + ['#%02x%02x%02x' % c for c in pal] + ['#000000'] * (15 - len(pal))
	return {'groups': groups, 'pals': [row] * 16}


# UNOVA's own rooms (tools/unova_rooms.py) are drawn on a sheet of UNOVA's that has grown: its tiles keep their numbers
GROWN = {'gTileset_UnPledge': 'gTileset_UnUnovaWest', 'gTileset_UnLiberty': 'gTileset_UnUnovaBeach', 'gTileset_UnCellar': 'gTileset_UnPlayersRoom'}


def grown(name, base, docs, notes):
	"""the base's motion, and that of its water where our own drawings let it be seen: a bank, the sea behind a tower"""
	ours, (old, _), doc = Ours(kit.stem_of(name, 'firered')), shipped(kit.stem_of(base, 'firered')), docs[base]
	last = max((i for i, t in enumerate(old) if any(t)), default=0)
	if ours.tiles[:last + 1] != old[:last + 1]:
		raise SystemExit(f'{name} is not {base} grown')
	own, wet = sorted(i for i in ours.drawn if i > last), []
	doc = {'groups': list(doc['groups']), 'pals': doc['pals']}
	sea = next((g for g in doc['groups'] if g['name'] == 'Water'), None)
	if sea:
		num = {tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)): v for v, c in enumerate(doc['pals'][0]) if v and (v == 1 or c != '#000000')}
		films = [[t for t in f] for f in map(kit.unpack, sea['frames'])]
		rest = [ours.tiles[sea['at'] + i] for i in range(sea['n'])]
		blue = {c for t in rest for c in t if c[2] > c[0] + 60}
		for n in own:
			t = ours.tiles[n]
			seen = [k for k in range(64) if t[k] in blue]
			w = max(range(len(rest)), key=lambda w: sum(t[k] == rest[w][k] for k in seen))
			if len(seen) < 6 or sum(t[k] == rest[w][k] for k in seen) < .75 * len(seen):
				continue
			# the water, from its blue out over what else is as in the sea: the foam, not the white of a wall
			on, todo = set(), [k for k in seen if t[k] == rest[w][k]]
			while todo:
				k = todo.pop()
				if k not in on:
					on.add(k)
					todo += [j for j in (k - 8, k + 8, *([k - 1] if k & 7 else []), *([k + 1] if k & 7 < 7 else [])) if 0 <= j < 64 and t[j] == rest[w][j]]
			for c in t:
				if c is not None and c not in num:
					num[c] = len(num) + 1
			doc['groups'].append({**kit.group('Water behind', n, [[[f[w][k] if k in on else num.get(t[k], 0) for k in range(64)]] for f in films], sea['order'], every=sea['ms']), 'phase': sea['phase']})
			wet.append(n)
		if len(num) > 15:
			raise SystemExit(f'{name}: {len(num)} colours move')
		row = ['#000000'] + ['#%02x%02x%02x' % c for c in num] + ['#000000'] * (15 - len(num))
		doc['pals'] = [row] * 16
	notes.append(f'{name}: {base} with {len(own)} tiles of our own, water seen in {wet}')
	return doc


KINDS = {'water': (*range(0x10, 0x12), 0x15), 'falls': (0x13,), 'current': tuple(range(0x50, 0x54))}   # engine.js: what such a square does


def count(lids, out):
	"""every map's squares: { map: { what: [how many, how many of them move] } }, and { (tileset, block): [what, how many] } of those that do not"""
	maps, still = {}, {}
	for lid in lids:
		lay = kit.layout_file(lid)
		st = kit.Stage(lay, out)
		side, got = st.sides[0], maps.setdefault(lid, {})
		name = {i: g['name'] for g in (side['anim'] or {}).get('groups', []) for i in range(g['at'], g['at'] + g['n'])}
		for b, n in Counter(v & 0x3FF for row in lay['map'] for v in row).items():
			if b >= len(side['attr']):
				continue
			act, moves = side['attr'][b] & 0xFF, {name.get(e & 0x3FF) for e in side['tiles'][b] if e} - {None}
			what = {k for k, v in KINDS.items() if act in v}
			for k in what | {m.lower() for m in moves - {'Water', 'Water behind', 'Cave water', 'Light'}}:
				c = got.setdefault(k, [0, 0])
				c[0] += n
				c[1] += n if moves else 0
			for k in what if not moves else ():
				still.setdefault((lay['primary_tileset'][9:], b), [k, 0])[1] += n
	return maps, still


def main(argv):
	if '--out' not in argv or '--un' not in argv:
		print(__doc__)
		return 2
	out, un = argv[argv.index('--out') + 1], argv[argv.index('--un') + 1]
	use = {name: lids for (game, name, side), lids in kit.sets_in_use().items() if side == 'primary' and re.match(r'gTileset_(Cr|Un)[A-Z]', name)}
	told, notes, docs, still, faults, stems = [], [], {}, [], [], []
	cr, bw = Source(CRYSTAL, False), Source(un, True)
	jobs = [(cr, j) for j in crystal_sets(sorted(n for n in use if n.startswith('gTileset_Cr')))]
	jobs += [(bw, j) for j in unova_sets(sorted(n for n in use if n.startswith('gTileset_Un')), un)]
	made = []
	os.makedirs(out, exist_ok=True)
	for game, (name, ours, tileset, first) in jobs:
		if ours is None:
			if name not in GROWN:
				notes.append(f'{name}: no tileset of the source')
			continue
		doc = build(ours, tileset, first, game, told, shown(use[name]))
		if ours.new:
			ours.write(out)
		strange = sorted(ours.drawn - set(ours.uses) - set(ours.new) - {0})
		if strange or ours.lost:
			notes.append(f'{name}: {len(strange)} tiles are not the source\'s {strange[:12]}, {len(ours.lost)} of the source\'s are not in the sheet {ours.lost[:6]}')
		docs[name] = doc
		made.append(name)
	for name, base in GROWN.items():
		if name in use:
			docs[name] = grown(name, base, docs, notes)
			made.append(name)
	for name in made:
		doc, stem = docs[name], kit.stem_of(name, 'firered')
		if not doc['groups']:
			still.append(name[9:])
			continue
		kit.write(out, stem, doc)
		stems.append(stem)
		faults += kit.check(stem, doc, out)
		by_kind = defaultdict(list)
		for g in doc['groups']:
			same, off, near = kit.still_frame(stem, g, doc['pals'][:1], out)   # (all is drawn in the sheet's first colours)
			by_kind[g['name']].append((g, same, off))
		print(f'{stem}  ({len(use[name])} layouts, {len(set(doc["pals"][0]) - {"#000000"})} colours)')
		for kind, gs in by_kind.items():
			bad = [(g['at'], off) for g, same, off in gs if same is None]
			print(f"  {kind}: {sum(g['n'] for g, *_ in gs)} tiles, {'/'.join(sorted({str(len(set(g['order']))) for g, *_ in gs}))} pictures, steps of {'/'.join(sorted({str(round(g['ms'])) for g, *_ in gs}))} ms, a round {'/'.join(sorted({str(round(g['ms'] * len(g['order']))) for g, *_ in gs}))} ms" + (f'; NO frame is the still sheet at (tile, pixels off) {bad}' if bad else ''))
	whole = kit.index(out, stems)
	print(f'{len(stems)} sets written, {len(whole)} in anim_index.json; with nothing that moves: {", ".join(still)}')
	for n in notes:
		print('note:', n)
	for t in told:
		print('alike:', t)
	for f in faults:
		print('FAULT', f)
	if '--count' in argv:
		maps, left = count(sorted({lid for lids in use.values() for lid in lids}), out)
		for lid, got in maps.items():
			if got:
				print(f'{lid[7:]}:', ', '.join(f'{k} {n}' + (f' ({m} move)' if m != n else '') for k, (n, m) in sorted(got.items())))
		for (name, b), (k, n) in sorted(left.items()):
			print(f'stands still: {name} block {b}, {k}, {n} squares')
	return 1 if faults else 0


if __name__ == '__main__':
	sys.exit(main(sys.argv[1:]))
