"""gen_tile_motion.py: the moving tiles (water, flowers, lava, torches...) of the GBA regions: KANTO's sets (pokefirered),
HOENN's (pokeemerald) and SINNOH's (sinnoh-pokeemerald-expansion), for overworld/tile_motion.js.

The tables below are src/tileset_anims.c of each game, read by hand (2026-12-30): each row is one QueueAnimTiles_* function.
The pictures come from data/tilesets/**/anim. The format, the packing and the checks are tools/tile_motion_kit.py's.

  python -B tools/gen_tile_motion.py --out <a folder for <stem>_anim.json and anim_index.json>

Only sets some layout of ours uses are written. It says of every group which frame the still sheet shows.
"""
import os
import sys

from PIL import Image

import tile_motion_kit as kit

REF = os.path.join(os.environ.get('MAGEPUNK66') or os.path.join(os.path.expanduser('~'), 'Desktop', 'Magepunk66'), 'Reference')
FOLDER = {'emerald': 'pokeemerald', 'firered': 'pokefirered', 'sinnoh': 'sinnoh-pokeemerald-expansion'}

UP8 = list(range(8))


def row(fn, folder, at, n, ticks, order, phase=0, files=None):
	"""fn: the function; folder: under data/tilesets; at: the first tile, less NUM_TILES_IN_PRIMARY for a secondary;
	n: tiles; ticks: turns of the timer a step; phase: the turn it first fires on; files: the pictures of each frame."""
	return {'fn': fn, 'folder': folder, 'at': at, 'n': n, 'ticks': ticks, 'order': list(order), 'phase': phase, 'files': files or [[str(i)] for i in range(max(order) + 1)]}


def wave(fn, folder, at):
	"""Eight groups of four tiles, one fired on each turn of eight and each a frame behind the last (timer / 8 - timer % 8)."""
	return [row(f'{fn} {m}', folder, at + 4 * m, 4, 8, UP8, phase=9 * m) for m in range(8)]


def mauville(which, at):
	"""QueueAnimTiles_Mauville_Flowers: v = timer / 8 - timer % 8 (unsigned); below 12 the flower opens and shuts, after that it sways."""
	opens, sways = [0, 0, 1, 2, 3, 3, 3, 3, 3, 3, 2, 1], [0, 0, 4, 4]
	rows = []
	for m in range(8):
		v = [(d - m) & 0xFFFF for d in range(32)]
		rows.append(row(f'QueueAnimTiles_Mauville_Flowers {which} {m}', f'secondary/mauville/anim/flower_{which}', at + 4 * m, 4, 8, [opens[x] if x < 12 else sways[x % 4] for x in v], phase=m))
	return rows


EMERALD = {
	'General': [
		row('QueueAnimTiles_General_Flower', 'primary/general/anim/flower', 508, 4, 16, [0, 1, 0, 2]),
		row('QueueAnimTiles_General_Water', 'primary/general/anim/water', 432, 30, 16, UP8, 1),
		row('QueueAnimTiles_General_SandWaterEdge', 'primary/general/anim/sand_water_edge', 464, 10, 16, [0, 1, 2, 3, 4, 5, 6, 0], 2),
		row('QueueAnimTiles_General_Waterfall', 'primary/general/anim/waterfall', 496, 6, 16, range(4), 3),
		row('QueueAnimTiles_General_LandWaterEdge', 'primary/general/anim/land_water_edge', 480, 10, 16, range(4), 4)],
	'Building': [row('QueueAnimTiles_Building_TVTurnedOn', 'primary/building/anim/tv_turned_on', 496, 4, 8, [0, 1])],
	'Rustboro': [*wave('QueueAnimTiles_Rustboro_WindyWater', 'secondary/rustboro/anim/windy_water', 128),
		row('QueueAnimTiles_Rustboro_Fountain', 'secondary/rustboro/anim/fountain', 448, 4, 8, [0, 1])],
	'Dewford': [row('QueueAnimTiles_Dewford_Flag', 'secondary/dewford/anim/flag', 170, 6, 8, range(4))],
	'Slateport': [row('QueueAnimTiles_Slateport_Balloons', 'secondary/slateport/anim/balloons', 224, 4, 16, range(4))],
	'Mauville': [*mauville(1, 96), *mauville(2, 128)],
	'Lavaridge': [
		row('QueueAnimTiles_Lavaridge_Steam 0', 'secondary/lavaridge/anim/steam', 288, 4, 16, range(4)),
		row('QueueAnimTiles_Lavaridge_Steam 2', 'secondary/lavaridge/anim/steam', 292, 4, 16, [2, 3, 0, 1]),
		row('QueueAnimTiles_Lavaridge_Lava', 'secondary/cave/anim/lava', 160, 4, 16, range(4), 1)],
	'EverGrande': wave('QueueAnimTiles_EverGrande_Flowers', 'secondary/ever_grande/anim/flowers', 224),
	'Pacifidlog': [
		row('QueueAnimTiles_Pacifidlog_LogBridges', 'secondary/pacifidlog/anim/log_bridges', 464, 30, 16, [0, 1, 2, 1]),
		row('QueueAnimTiles_Pacifidlog_WaterCurrents', 'secondary/pacifidlog/anim/water_currents', 496, 8, 16, UP8, 1)],
	'Sootopolis': [row('QueueAnimTiles_Sootopolis_StormyWater', 'secondary/sootopolis/anim/stormy_water', 240, 96, 16, UP8, files=[[f'{i}_kyogre', f'{i}_groudon'] for i in UP8])],
	'BattleFrontierOutsideWest': [row('QueueAnimTiles_BattleFrontierOutsideWest_Flag', 'secondary/battle_frontier_outside_west/anim/flag', 218, 6, 8, range(4))],
	'BattleFrontierOutsideEast': [row('QueueAnimTiles_BattleFrontierOutsideEast_Flag', 'secondary/battle_frontier_outside_east/anim/flag', 218, 6, 8, range(4))],
	'Underwater': [row('QueueAnimTiles_Underwater_Seaweed', 'secondary/underwater/anim/seaweed', 496, 4, 16, range(4))],
	'SootopolisGym': [
		row('QueueAnimTiles_SootopolisGym_Waterfalls side', 'secondary/sootopolis_gym/anim/side_waterfall', 496, 12, 8, range(3)),
		row('QueueAnimTiles_SootopolisGym_Waterfalls front', 'secondary/sootopolis_gym/anim/front_waterfall', 464, 20, 8, range(3))],
	'Cave': [row('QueueAnimTiles_Cave_Lava', 'secondary/cave/anim/lava', 416, 4, 16, range(4), 1)],
	'EliteFour': [
		row('QueueAnimTiles_EliteFour_GroundLights', 'secondary/elite_four/anim/floor_light', 480, 4, 64, [0, 1], 1),
		row('QueueAnimTiles_EliteFour_WallLights', 'secondary/elite_four/anim/wall_lights', 504, 1, 8, range(4), 1)],
	'MauvilleGym': [row('QueueAnimTiles_MauvilleGym_ElectricGates', 'secondary/mauville_gym/anim/electric_gates', 144, 16, 2, [0, 1])],
	'BikeShop': [row('QueueAnimTiles_BikeShop_BlinkingLights', 'secondary/bike_shop/anim/blinking_lights', 496, 9, 4, [0, 1])],
	'BattlePyramid': [
		row('QueueAnimTiles_BattlePyramid_Torch', 'secondary/battle_pyramid/anim/torch', 151, 8, 8, range(3)),
		row('QueueAnimTiles_BattlePyramid_StatueShadow', 'secondary/battle_pyramid/anim/statue_shadow', 135, 8, 8, range(3))],
}
FIRERED = {
	'General': [
		row('QueueAnimTiles_General_SandWatersEdge', 'primary/general/anim/sandwatersedge', 464, 18, 8, UP8),
		row('QueueAnimTiles_General_Water_Current_LandWatersEdge', 'primary/general/anim/water_current_landwatersedge', 416, 48, 16, UP8, 1),
		row('QueueAnimTiles_General_Flower', 'primary/general/anim/flower', 508, 4, 16, range(5), 2)],
	'CeladonCity': [row('QueueAnimTiles_CeladonCity_Fountain', 'secondary/celadon_city/anim/fountain', 104, 8, 12, range(5))],
	'SilphCo': [row('QueueAnimTiles_SilphCo_Fountain', 'secondary/silph_co/anim/fountain', 336, 8, 10, range(4))],
	'MtEmber': [row('QueueAnimTiles_MtEmber_Steam', 'secondary/mt_ember/anim/steam', 256, 8, 16, range(4))],
	'VermilionGym': [row('QueueAnimTiles_VermilionGym_MotorizedDoor', 'secondary/vermilion_gym/anim/motorizeddoor', 240, 7, 2, [0, 1])],
	'CeladonGym': [row('QueueAnimTiles_CeladonGym_Flowers', 'secondary/celadon_gym/anim/flowers', 99, 4, 16, [0, 1, 2, 1])],
}
# the demake's file is Emerald's as it was, and one of its own: ETERNA's gym has CELADON's flowers
SINNOH = {**EMERALD, 'EternaGym': [row('QueueAnimTiles_EternaGym_Flowers', 'secondary/celadon_gym_frlg/anim/flowers', 0, 4, 16, [0, 1, 2, 1])]}
TABLES = {'emerald': EMERALD, 'firered': FIRERED, 'sinnoh': SINNOH}
# palettes that change: BlendAnimPalette_BattleDome_FloorLights (palette, ticks, the four files)
RECOLOUR = {'BattleDome': (8, 4, [f'graphics/battle_frontier/dome_anim{i}.pal' for i in (1, 2, 3, 4)])}

# OURS, not the games': their lakes, ponds and puddles are one flat blue tile, four times in a block, and never move. Two low
# wavelets a block open, slide along and close by turns. (tile, its ink, a wavelet's, its crest's, the behaviours it stays
# still on: the same tile is the sky of NAVEL ROCK and the SKY PILLAR)
POND = {
	('emerald', 'General'): [(286, 9, 10, 3, [0])],
	('sinnoh', 'General'): [(286, 11, 10, 3, [])],
	('firered', 'General'): [(343, 12, 11, 10, [0, 8])],
	('firered', 'CeruleanGym'): [(53, 1, 8, 15, []), (69, 1, 8, 15, [])],
	('sinnoh', 'PastoriaCityGym'): [(12, 1, 8, 15, []), (21, 1, 8, 15, [])],
}
WAVELETS = [(3, 4, 0), (11, 11, 4)]       # middle, row, the step it opens on
WIDE = [2, 5, 8, 10, 10, 8, 5, 2]         # at each step; the crest is lit while it is widest


def pond(at, ink, wave, crest, still):
	frames, places = [[ink] * 64], [[] for _ in range(4)]
	for step in range(8):
		block = [[ink] * 16 for _ in range(16)]
		for middle, row, first in WAVELETS:
			k = (step - first) % 8
			w, x0 = WIDE[k], middle + k // 2 - WIDE[k] // 2
			for i in range(w):
				low = min(i, w - 1 - i) < w // 4      # the ends hang a pixel lower
				block[row + low][(x0 + i) % 16] = crest if 2 <= k <= 4 and w // 4 < i < w // 2 + 1 else wave
		for q in range(4):
			f = [block[q // 2 * 8 + y][q % 2 * 8 + x] for y in range(8) for x in range(8)]
			if f not in frames:
				frames.append(f)
			places[q].append(frames.index(f))
	return kit.group('Pond', at, [[f] for f in frames], range(8), 16, places=places, **{'not': still})


def picture(game, folder, name):
	return Image.open(os.path.join(REF, FOLDER[game], 'data', 'tilesets', *folder.split('/'), name + '.png'))


def jasc(path):
	with open(path, encoding='ascii') as f:
		return ['#%02x%02x%02x' % tuple(int(v) for v in line.split()[:3]) for line in f.read().split('\n')[3:19]]


def build(game, name):
	groups = []
	for r in TABLES[game].get(name, []):
		frames = [[t for p in parts for t in kit.tiles_of(picture(game, r['folder'], p))][:r['n']] for parts in r['files']]
		if any(len(f) != r['n'] for f in frames):
			raise SystemExit(f"{game} {name} {r['fn']}: a picture has fewer than {r['n']} tiles")
		groups.append(kit.group(r['fn'].replace('QueueAnimTiles_', ''), r['at'], frames, r['order'], r['ticks'], r['phase']))
	groups += [pond(*p) for p in POND.get((game, name), [])]
	doc = {'groups': groups}
	if game != 'firered' and name in RECOLOUR:
		pal, ticks, files = RECOLOUR[name]
		doc['recolour'] = [{'pal': pal, 'ms': kit.ms(ticks), 'phase': 0, 'order': list(range(len(files))), 'frames': [jasc(os.path.join(REF, FOLDER[game], *f.split('/'))) for f in files]}]
	return doc


def main(argv):
	if '--out' not in argv:
		print(__doc__)
		return 2
	out, use = argv[argv.index('--out') + 1], kit.sets_in_use()
	wrote, faults, unused = [], [], []
	for game, table in TABLES.items():
		for name in dict.fromkeys([*table, *(RECOLOUR if game != 'firered' else ()), *(n for g, n in POND if g == game)]):
			side = 'primary' if (table.get(name) or [{'folder': 'secondary/'}])[0]['folder'].startswith('primary/') else 'secondary'
			maps = use.get((game, 'gTileset_' + name, side))
			if not maps:
				unused.append(f'{game} {name}')
				continue
			stem, doc = kit.stem_of(name, game), build(game, name)
			kit.write(out, stem, doc)
			wrote.append(stem)
			faults += kit.check(stem, doc, out)
			print(f'{stem}  ({len(maps)} layouts)')
			for g in doc['groups']:
				same, off, near = kit.still_frame(stem, g, out=out)
				print(f"  {g['name']}: tiles {g['at']}..{g['at'] + g['n'] - 1}, {len(g['order'])} steps of {g['ms']:.0f} ms, " + ('the sheet has no such tiles: the frames alone draw them' if off is None else f'still = frame {same}' if same is not None else f'NO frame is the still sheet (frame {near} is {off} of {g["n"] * 64} pixels off)'))
			for r in doc.get('recolour') or []:
				own = kit.read(stem + '_pal.json', out)['pals'][r['pal']]
				same = [i for i, f in enumerate(r['frames']) if f == own]
				print(f"  palette {r['pal']}: {len(r['order'])} steps of {r['ms']:.0f} ms, " + (f'still = frame {same[0]}' if same else 'NO frame is the still palette'))
	whole = kit.index(out, wrote)
	print(f'{len(wrote)} sets written, {len(whole)} in anim_index.json; no layout uses: {", ".join(unused) or "-"}')
	for f in faults:
		print('FAULT', f)
	return 1 if faults else 0


if __name__ == '__main__':
	sys.exit(main(sys.argv[1:]))
