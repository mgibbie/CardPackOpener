"""tile_motion_kit.py: what every generator of moving tiles shares (gen_tile_motion.py, tile_motion_crystal.py,
mapkit/moving.py): naming, packing, the index file, the checks, and a film strip of a map drawn by the engine's rules.

A file is <tilesets>/<stem>_anim.json, the stem as engine.js palStem() makes it; overworld/tile_motion.js plays it:
  { v:1,
    groups:[{ name, at, n, ms, phase, order:[frame], frames:[base64], places?, not? }],     tiles that are swapped
    recolour:[{ pal, ms, phase, order, frames:[[16 colours]] }],             palettes that are swapped
    pals:[16 palettes of 16 colours] }                                       only for a set without a _pal.json
At clock t (ms) a group shows order[floor((t - phase) / ms) mod len(order)]. With places (four lists, one a quarter of the block)
that is a step, and quarter q shows frame places[q][step]. In a block whose behaviour is in not, the group stands still.

  python -B tools/tile_motion_kit.py strip <LAYOUT_ID> <x> <y> <w> <h> <out.png> [--data <folder>] [--at 0,268,536] [--scale 2]
  python -B tools/tile_motion_kit.py list [--data <folder>]
"""
import base64
import glob
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'overworld', 'data')
TICK = 1000 / 59.73   # one turn of a GBA or GBC timer, in ms
PREFIX = {'emerald': 'emerald_', 'sinnoh': 'sinnoh_'}
PALS_IN_PRIMARY = {'emerald': 6, 'firered': 7, 'sinnoh': 6}
BORROWS = {('firered', 'SilphCo'): 'Condominiums'}   # engine.js SHARED_GRAPHICS
TILE0_IS_GROUND = re.compile(r'^gTileset_Cr(Johto|Kanto|Forest|Park|BattleTowerOutside)')   # as in engine.js


# ---------- names ----------
def mangle(name):   # engine.js mangle()
	n = name.replace('gTileset_', '')
	n = re.sub(r'([a-z0-9])([A-Z])', r'\1_\2', n)
	n = re.sub(r'([A-Z]+)([A-Z][a-z])', r'\1_\2', n)
	n = re.sub(r'([A-Za-z])(\d+)', r'\1_\2', n)
	return re.sub(r'^_', '', n.lower()).replace('__', '_')


def stem_of(name, game):   # engine.js palStem()
	own = name.replace('gTileset_', '')
	return PREFIX.get(game, '') + mangle(BORROWS.get((game, own), own))


def ms(ticks):
	return round(ticks * TICK, 3)


def layouts():
	"""(id, layout) of every layout the game has."""
	for f in sorted(glob.glob(os.path.join(DATA, 'layouts', '*.json'))):
		with open(f, encoding='utf8') as h:
			yield os.path.basename(f)[:-5], json.load(h)


def sets_in_use():
	"""{ (game, tileset name, 'primary' or 'secondary'): [layout ids] }"""
	use = {}
	for lid, lay in layouts():
		for side in ('primary', 'secondary'):
			name = lay.get(side + '_tileset')
			if name and name.startswith('gTileset_'):
				use.setdefault((lay.get('game'), name, side), []).append(lid)
	return use


# ---------- packing ----------
def tiles_of(img, count=None):
	"""An indexed picture as tiles of 64 colour numbers, row by row as the GBA's tools cut it."""
	if img.mode != 'P':
		raise ValueError(f'not an indexed picture ({img.mode})')
	w, h = img.size
	px = [v & 15 for v in img.tobytes()]
	out = [[px[(ty * 8 + y) * w + tx * 8 + x] for y in range(8) for x in range(8)] for ty in range(h // 8) for tx in range(w // 8)]
	return out[:count] if count else out


def pack(tiles):
	"""Tiles of 64 colour numbers -> base64, two pixels a byte, the left one high (as _pal.json's idx), tile after tile."""
	b = bytearray()
	for t in tiles:
		if len(t) != 64:
			raise ValueError('a tile is 64 pixels')
		b += bytes((t[i] << 4) | t[i + 1] for i in range(0, 64, 2))
	return base64.b64encode(bytes(b)).decode()


def unpack(text):
	px = [v for byte in base64.b64decode(text) for v in (byte >> 4, byte & 15)]
	return [px[i:i + 64] for i in range(0, len(px), 64)]


def group(name, at, frames, order, ticks=None, phase=0, every=None, **more):
	"""One group. frames: a list of frames, each a list of tiles; ticks and phase in timer turns (or every: ms); more: places, not."""
	return {'name': name, 'at': at, 'n': len(frames[0]), 'ms': every if every else ms(ticks), 'phase': ms(phase), 'order': list(order), 'frames': [pack(f) for f in frames], **{k: v for k, v in more.items() if v}}


# ---------- files ----------
def find(rel, out=None):
	"""A file of data/tilesets, the output folder's first (or a list of folders')."""
	for d in (*(out if isinstance(out, (list, tuple)) else (out,)), os.path.join(DATA, 'tilesets')):
		if d and os.path.exists(os.path.join(d, rel)):
			return os.path.join(d, rel)
	return None


def read(rel, out=None):
	f = find(rel, out)
	if not f:
		return None
	with open(f, encoding='utf8') as h:
		return json.load(h)


def write(out, stem, doc):
	os.makedirs(out, exist_ok=True)
	doc = {'v': 1, 'groups': doc.get('groups') or [], **({'recolour': doc['recolour']} if doc.get('recolour') else {}), **({'pals': doc['pals']} if doc.get('pals') else {})}
	with open(os.path.join(out, stem + '_anim.json'), 'w', encoding='utf8', newline='\n') as h:
		json.dump(doc, h, separators=(',', ':'))


def index(out, stems):
	"""anim_index.json: these stems and every other one already listed whose file is there. Returns the whole list."""
	have = set(stems)
	for d in (os.path.join(DATA, 'tilesets'), out):
		f = os.path.join(d, 'anim_index.json')
		if os.path.exists(f):
			with open(f, encoding='utf8') as h:
				have |= set(json.load(h))
	have = sorted(s for s in have if find(s + '_anim.json', out))
	with open(os.path.join(out, 'anim_index.json'), 'w', encoding='utf8', newline='\n') as h:
		json.dump(have, h, separators=(',', ':'))
	return have


# ---------- checks ----------
def pal_tiles(p):
	if not p:
		return None
	px, w = [v for byte in base64.b64decode(p['idx']) for v in (byte >> 4, byte & 15)], p['w']
	return [[px[(ty * 8 + y) * w + tx * 8 + x] for y in range(8) for x in range(8)] for ty in range(p['h'] // 8) for tx in range(w // 8)]


def sheet_tiles(stem, out=None):
	"""The still sheet as tiles of colour numbers: from its _pal.json, or (a Crystal set) None."""
	return pal_tiles(read(stem + '_pal.json', out))


def sheet_size(stem, out=None):
	w, h = Image.open(find(stem + '_tiles.png', out)).size
	return (w // 8) * (h // 16 // 8)


def still_frame(stem, g, pals=None, out=None):
	"""(frame that equals the still sheet or None, pixels the nearest frame is off, that nearest frame). (None, None, None):
	the sheet ends before these tiles (the game only ever draws them from the frames)."""
	if g['at'] + g['n'] > sheet_size(stem, out):
		return None, None, None
	tiles = sheet_tiles(stem, out)
	if tiles is None:   # by colour, against the sheet's own bands
		sheet, n = Image.open(find(stem + '_tiles.png', out)).convert('RGBA'), len(pals)
		band, per = sheet.height // 16, sheet.width // 8
		def off(frame):
			bad = 0
			for i, t in enumerate(frame):
				x, y = (g['at'] + i) % per * 8, (g['at'] + i) // per * 8
				bad += max(sum(1 for k, v in enumerate(t) if (c := sheet.getpixel((x + k % 8, y + b * band + k // 8)))[3] and '#%02x%02x%02x' % c[:3] != pals[b][v].lower()) for b in range(min(n, 16)))
			return bad
	else:
		off = lambda frame: sum(a != b for i, t in enumerate(frame) for a, b in zip(t, tiles[g['at'] + i]))
	diffs = [off(unpack(f)) for f in g['frames']]
	best = min(range(len(diffs)), key=diffs.__getitem__)
	return (best if not diffs[best] else None), diffs[best], best


def check(stem, doc, out=None):
	"""Faults of a file as text (none: an empty list): what the engine cannot play."""
	bad, taken = [], {}
	sheet = find(stem + '_tiles.png', out)
	if not sheet:
		return [f'{stem}: no sheet {stem}_tiles.png']
	if not read(stem + '_pal.json', out) and not doc.get('pals'):
		bad.append(f'{stem}: no _pal.json, so the file needs pals')
	for g in doc.get('groups') or []:
		who = f"{stem} {g['name']}"
		if g['at'] < 0 or g['at'] + g['n'] > 640:
			bad.append(f"{who}: tiles {g['at']}..{g['at'] + g['n'] - 1} are no tiles of a set")
		for t in range(g['at'], g['at'] + g['n']):
			if t in taken:
				bad.append(f'{who}: tile {t} is moved by {taken[t]} too')
				break
			taken[t] = g['name']
		if any(len(base64.b64decode(f)) != 32 * g['n'] for f in g['frames']):
			bad.append(f'{who}: a frame has the wrong size')
		steps = len(g['places'][0]) if g.get('places') else len(g['frames'])
		if g.get('places') and (len(g['places']) != 4 or any(len(p) != steps or any(f < 0 or f >= len(g['frames']) for f in p) for p in g['places'])):
			bad.append(f'{who}: its places')
		if any(o < 0 or o >= steps for o in g['order']) or len(set(g['order'])) < 2 or not g['ms'] > 0:
			bad.append(f'{who}: its order or its speed')
	for r in doc.get('recolour') or []:
		if not 0 <= r['pal'] < 16 or any(len(f) != 16 for f in r['frames']) or any(o < 0 or o >= len(r['frames']) for o in r['order']) or not r['ms'] > 0:
			bad.append(f"{stem} palette {r['pal']}: its colours, order or speed")
	return bad


# ---------- a map by the engine's rules ----------
def step(g, t):
	"""The frame shown at clock t; None (standing still) is the first of the order, for tiles the sheet lacks."""
	return g['order'][0] if t is None else g['order'][int((t - g['phase']) // g['ms']) % len(g['order'])]


class Stage:
	"""One pair of tilesets, drawing blocks as engine.js and tile_motion.js do at a given clock time."""
	def __init__(self, layout, out=None):
		self.lay, game = layout, layout['game']
		names = [layout.get('primary_tileset') or '', layout.get('secondary_tileset') or '']
		self.tile0 = bool(TILE0_IS_GROUND.match(names[0]))
		self.sides, n = [], PALS_IN_PRIMARY.get(game, 0)
		for name, kind in zip(names, ('primary', 'secondary')):
			stem = stem_of(name, game) if name.startswith('gTileset_') else ''
			f = find(stem + '_tiles.png', out) if stem else None
			img = Image.open(f).convert('RGBA') if f else None
			meta = read(f'{PREFIX.get(game, "")}{kind}_{mangle(name)}_metatiles.json', out) if stem else None
			self.sides.append({'img': img, 'pal': read(stem + '_pal.json', out) if stem else None, 'anim': read(stem + '_anim.json', out) if stem else None,
				'tiles': (meta or {}).get('metatiles') or [], 'attr': (meta or {}).get('attributes') or [], 'per': (img.width // 8) * (img.height // 16 // 8) if img else 0})
		a, b = self.sides
		both = n and a['pal'] and b['pal']
		for s, o, lent in ((a, b, range(n, 13)), (b, a, range(0, n))):
			own = s['pal'] and s['pal']['pals'] or (s['anim'] or {}).get('pals')
			s['pals'] = [o['pal']['pals'][i] if both and i in lent else own[i] for i in range(16)] if own else None
			s['mixed'] = lent if both else ()
			s['idx'] = pal_tiles(s['pal'])
		self.recolour = [r for s in self.sides for r in (s['anim'] or {}).get('recolour') or []]
		self.count = a['per'] or 640
		self.cache = {}

	def tile(self, entry, t, quarter=0, does=-1):
		i, pal = entry & 0x3FF, entry >> 12 & 15
		s = self.sides[0] if i < self.count else self.sides[1]
		if not s['img']:
			return None
		i -= self.count if i >= self.count else 0
		g = next((g for g in (s['anim'] or {}).get('groups') or [] if g['at'] <= i < g['at'] + g['n'] and (t is not None or g['at'] + g['n'] > s['per'])), None)
		r = next((r for r in self.recolour if r['pal'] == pal), None) if t is not None else None
		if g and does in g.get('not', ()):
			g = None
		f = step(g, t) if g else -1
		if g and g.get('places'):
			f = g['places'][quarter][f]
		key = (s is self.sides[0], i, pal, entry & 0xC00, f, step(r, t) if r else -1)
		if key in self.cache:
			return self.cache[key]
		if not g:
			i %= s['per']
		px = unpack(g['frames'][f])[i - g['at']] if g else s['idx'][i] if s['idx'] and (r or pal in s['mixed']) else None
		if px is None or not s['pals']:   # the sheet as it is
			per, band = s['img'].width // 8, s['img'].height // 16
			im = s['img'].crop((i % per * 8, pal * band + i // per * 8, i % per * 8 + 8, pal * band + i // per * 8 + 8))
		else:
			cols = r['frames'][step(r, t)] if r else s['pals'][pal]
			im = Image.new('RGBA', (8, 8))
			im.putdata([tuple(int(cols[v][k:k + 2], 16) for k in (1, 3, 5)) + (255,) if v else (0, 0, 0, 0) for v in px])
		if entry & 0x400:
			im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
		if entry & 0x800:
			im = im.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
		self.cache[key] = im
		return im

	def block(self, img, block, x, y, t):
		s, i = (self.sides[0], block) if block < self.count else (self.sides[1], block - self.count)
		if i >= len(s['tiles']) or not s['tiles'][i]:
			return
		does = (s['attr'][i] if i < len(s['attr']) else 0) & 0x1FF
		for k, entry in enumerate(s['tiles'][i]):
			if entry or (self.tile0 and k < 4):
				im = self.tile(entry, t, k % 4, does)
				if im:
					img.alpha_composite(im, (x + k % 2 * 8, y + k // 2 % 2 * 8))

	def window(self, x, y, w, h, t=None):
		"""The squares x..x+w, y..y+h at clock t (None: standing still), the border round the map as in the game."""
		img, lay = Image.new('RGBA', (w * 16, h * 16), (0, 0, 0, 255)), self.lay
		bw, bh = lay.get('border_width') or 2, lay.get('border_height') or 2
		for r in range(h):
			for c in range(w):
				tx, ty = x + c, y + r
				inside = 0 <= tx < lay['width'] and 0 <= ty < lay['height']
				v = lay['map'][ty][tx] if inside else lay['border'][ty % bh][tx % bw] if lay.get('border') else None
				if v is not None:
					self.block(img, v & 0x3FF, c * 16, r * 16, t)
		return img


def layout_file(lid):
	with open(os.path.join(DATA, 'layouts', lid + '.json'), encoding='utf8') as h:
		return json.load(h)


def strip(layout, x, y, w, h, times, path, out=None, scale=2):
	"""The window at each clock time side by side (the first one: standing still), saved for looking at."""
	stage = Stage(layout, out)
	shots = [stage.window(x, y, w, h, t) for t in [None, *times]]
	img = Image.new('RGB', (len(shots) * (w * 16 + 4) - 4, h * 16), (255, 0, 255))
	for i, s in enumerate(shots):
		img.paste(s.convert('RGB'), (i * (w * 16 + 4), 0))
	img.resize((img.width * scale, img.height * scale), Image.Resampling.NEAREST).save(path)
	return shots


def main(argv):
	opt = lambda f, d: argv[argv.index(f) + 1] if f in argv else d
	out = opt('--data', None)
	if argv[:1] == ['list']:
		for stem in read('anim_index.json', out) or []:
			d = read(stem + '_anim.json', out)
			print(stem, ', '.join([f"{g['name']} {g['at']}+{g['n']} x{len(g['order'])} @{g['ms']}ms" for g in d['groups']] + [f"palette {r['pal']} x{len(r['order'])} @{r['ms']}ms" for r in d.get('recolour') or []]))
		return 0
	if argv[:1] != ['strip'] or len(argv) < 7:
		print(__doc__)
		return 2
	strip(layout_file(argv[1]), *map(int, argv[2:6]), [float(t) for t in opt('--at', '0,268,536,804,1072').split(',')], argv[6], out, int(opt('--scale', 2)))
	return 0


if __name__ == '__main__':
	sys.exit(main(sys.argv[1:]))
