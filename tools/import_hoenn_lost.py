# import_hoenn_lost.py — the commands HOENN's and KANTO's importer dropped, put back map by map.
#
# Their scripts came through Magepunk66/tools/transpile_scripts.py, which skips a command it does not know. Its menus,
# prices and trainer questions were put back by other tools (gen_multichoice.mjs and friends); its coins, its slot
# machines and the dolls people hand over were not. tools/sinnoh_transpile.py reads all of those, so this runs it on
# pokeemerald's and pokefirered's own maps (FireRed's side, where it differs from LeafGreen) and writes the labels that
# differ, for the maps in MAPS, to overworld/hoenn_lost_data.json.
# The game lays them over the scripts as they load (overworld/hoenn_lost.js).
#
# MAPS is a list on purpose: a map goes in when someone has played it with its commands back. None is all of a map's
# labels; where only a few are wanted (the rest is another tool's, as the roof's drinks are), those are named.
#
#   python tools/import_hoenn_lost.py [--check]       (MAGEPUNK66 set; --check writes nothing and fails on a difference)
import json
import os
import re
import subprocess
import sys
import tempfile

LETTERS = ['Braille' + n for n in ('ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', 'Comma', 'Period')]   # the two alphabets
MAPS = {
    'pokeemerald': {
        'MauvilleCity_GameCorner': None,   # the coins, the twelve slot machines, the prize counters, the two gifts
        # the shops that sell decorations (overworld/ow_decor.js), and the dolls people give
        'FortreeCity_DecorationShop': ['ClerkDesks', 'ClerkChairs'],
        'SlateportCity': ['DollClerk', 'DecorClerk', 'SellDecorations'],
        'LilycoveCity_DepartmentStore_5F': ['ClerkFarLeft', 'ClerkMidLeft', 'ClerkMidRight', 'ClerkFarRight'],
        'LilycoveCity_DepartmentStoreRooftop': ['OnTransition', 'SaleWoman', 'Man'],
        'Route104_PrettyPetalFlowerShop': ['SellDecorations'],
        'Route114_LanettesHouse': ['Lanette'],
        'SootopolisCity_House6': ['Woman'],
        # the weather a script brings (overworld/ow_weather.js)
        'FarawayIsland_Entrance': ['SetCloudsWeather', 'ClearWeather'],
        'JaggedPass': ['SetWeatherAsh'],
        'MtPyre_Exterior': ['CheckEnterFromSummit', 'EnterFromSummit', 'FogTrigger', 'SunTrigger'],
        'NavelRock_Top': ['HoOh'],
        'Route111': ['CheckSetSandstorm', 'SetSandstorm', 'SunTrigger', 'SandstormTrigger'],
        'Route113': ['CheckSetAshWeather'],
        'Route113_GlassWorkshop': None,    # the glass worker: what each piece is called, what it costs, and the chair and desk
        'Route120': ['SetWeather', 'SetCloudyWeather', 'SetSunnyWeather', 'SetRainyWeather'],
        'SeafloorCavern_Room9': ['ArchieAwakenKyogre'],
        'SkyPillar_Outside': ['WallaceScene'],
        'SootopolisCity': ['SetDownpour', 'LegendariesSceneFromPokeCenter', 'LegendariesSceneFromDive',
                           'RayquazaSceneFromPokeCenter', 'RayquazaSceneFromDive'],
        # its lights, one step up for everyone you beat (ow_render.js flashLevel)
        'DewfordTown_Gym': ['SetFlashLevel', 'SetLightsOn', *(f'SetFlashLevel{n}' for n in range(1, 8)),
                            'AnimateFlash1Trainer', *(f'AnimateFlash{n}Trainers' for n in range(2, 7)), 'AnimateFlashFullBrightness',
                            'CountTrainersDefeated', *('Check' + n for n in ('Jocelyn', 'Laura', 'Brenden', 'Cristian', 'Lilith'))],
        # the walls written in dots (overworld/braille.js)
        'AncientTomb': ['CaveEntranceMiddle', 'CaveEntranceSide'],
        'DesertRuins': ['CaveEntranceMiddle', 'CaveEntranceSide'],
        'IslandCave': ['CaveEntranceMiddle', 'CaveEntranceSide'],
        'SealedChamber_InnerRoom': ['BrailleBackWall', *(f'BrailleStoryPart{n}' for n in range(1, 7))],
        'SealedChamber_OuterRoom': [*LETTERS, 'InnerRoomEntranceWall', 'BrailleDigHere'],
        'Underwater_SealedChamber': ['Braille'],
        # the switches of the rotating floor tiles (overworld/rotating_tiles.js)
        'MossdeepCity_Gym': ['YellowFloorSwitch', 'BlueFloorSwitch', 'GreenFloorSwitch', 'PurpleFloorSwitch', 'RedFloorSwitch', 'WarpToEntrance'],
        'Route110_TrickHousePuzzle7': ['YellowButton', 'BlueButton', 'GreenButton', 'PurpleButton', 'RedButton'],
    },
    'pokefirered': {
        'CeladonCity_GameCorner': None,             # the slot machines, the coins, the three gamblers' gifts
        'CeladonCity_GameCorner_PrizeRoom': None,   # the three prize clerks
        'NavelRock_Summit': ['HoOh'],               # (its weather)
        # the walls written in dots; those of the DOTTED HOLE's floors are all in its first one's file (hoenn_lost.js)
        'MtEmber_RubyPath_B4F': LETTERS,
        'MtEmber_RubyPath_B5F': ['BrailleMessage'],
        'SixIsland_DottedHole_1F': ['BrailleUp', 'BrailleDown', 'BrailleRight', 'BrailleLeft'],
        'SixIsland_DottedHole_SapphireRoom': ['BrailleMessage'],
        'SixIsland_RuinValley': ['DottedHoleDoor'],
        'RocketHideout_B1F': None,                  # the barrier the last grunt opens
    },
}

# what a wanted label also lost, and still does without: a sparkle, the flash a scene ends on (you are where it would put
# you), and the wild HO-OH, which is the game's own (ow_legendaries.js)
# (the SEALED CHAMBER's music goes on while its doors open)
WITHOUT = ('dofieldeffectsparkle', 'warpwhitefade', 'seteventmon', 'fadeoutbgm', 'fadeinbgm')

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..'))
OUT = os.path.join(REPO, 'overworld', 'hoenn_lost_data.json')


def load(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return json.load(f)


patches = {}
short = lambda k: re.sub(r'^.*_(?=OnTransition$)|^.*_EventScript_', '', k)
for game, maps in MAPS.items():
    decomp = os.path.join(os.environ['MAGEPUNK66'], 'Reference', game)
    with tempfile.TemporaryDirectory() as tmp:
        r = subprocess.run([sys.executable, os.path.join(HERE, 'sinnoh_transpile.py'), 'maps', os.path.join(decomp, 'data', 'maps'), tmp],
                           capture_output=True, text=True, env={**os.environ, 'TRANSPILE_DECOMP': decomp})
        if r.returncode:
            sys.exit(r.stdout + r.stderr)
        for stem, labels in maps.items():
            ours, live = load(tmp, 'scripts', stem + '.json'), load(REPO, 'overworld', 'data', 'scripts', stem + '.json')
            for k, v in ours.items():
                if k != '__map__' and labels and short(k) in labels:
                    ours[k] = [o for o in v if o['op'] != '__lost' or o['cmd'].split()[0] not in WITHOUT]
            # a label with no end runs on into the next (ROUTE 111's sandstorm is in the one after the check for it)
            names = [k for k in ours if k != '__map__']
            for k, after in zip(names, names[1:]):
                if ours[k] and ours[k][-1]['op'] not in ('end', 'return', 'goto') and ours[k] != live.get(k):
                    ours[k] = [*ours[k], {'op': 'goto', 'label': after}]
            patches[stem] = {k: v for k, v in ours.items() if k != '__map__' and v != live.get(k) and (labels is None or short(k) in labels)}
            if labels and len(patches[stem]) < len(set(labels) & {short(k) for k in ours}):
                sys.exit(f'{stem}: a label of {labels} is as it was')
            lost = [o['cmd'] for v in patches[stem].values() for o in v if o['op'] == '__lost']
            if lost:
                sys.exit(f'{stem}: nobody has answered for {lost}')

text = json.dumps({'generated': 'tools/import_hoenn_lost.py', 'patches': patches}, ensure_ascii=False, separators=(',', ':')) + '\n'
if '--check' in sys.argv:
    if load(OUT) != json.loads(text):
        sys.exit('overworld/hoenn_lost_data.json is not what the source gives: run python tools/import_hoenn_lost.py')
    print('up to date')
else:
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)
print(f'{sum(map(len, patches.values()))} labels on {len(patches)} maps')
