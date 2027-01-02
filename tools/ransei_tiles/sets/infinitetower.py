"""The Infinite Tower: floors of pale slabs that hang in the evening sky, each with its own light"""
import ransei_caves as caves
import ransei_gold as gold
import ransei_legend as legend
import ransei_themes as themes
import ransei_wind as wind

T = themes.T['Dragnor']
DUSK = '1c1c4c 6468b0 f8b0a0 fcd8b8 fffce8 fce8d0 c890b8 8868a8 4c4c94 242858 a8a0d8 7c80c4 fff4d0 fcd890 5058a0'.split()
DARK = '080818 181c40 2c3468 48508c c8d0f4 8088bc 343c70 20244c 141838 080a1c 3c4478 24284c e8ecff a8b0e0 101430'.split()
MORNING = '6c84b8 a8d4f8 c8e8fc e8f8ff ffffff fcf8f0 d8e4f4 b0c4e4 88a8d8 5c78b0 fcfcff e8f4ff fffce0 fcecb0 94b4e0'.split()
AMBER = caves.crystal_bank('fff4c8', 'f8d868', 'c08c34', '805028', '3c2830')


def floors(name, sky, stone, general, light=AMBER, fit=None, tiles=False, air=False, **look):
    s = caves.sky_rock(name, T, sky, light, general, banks={'legend': legend.colours(stone, **look), **({'air': wind.AIR_COLOURS} if air else {'gold': gold.GOLD_COLOURS})})
    legend.put_floor(s)
    if tiles:
        legend.put_floor(s, 'u', legend.tiles, 'a roof one walks on')
    s.squeeze(3)
    fit(s)
    s.shown = 'gu' if tiles else 'g'
    return s


def make_infinitetower(general):
    def fit(s):
        legend.put(s, 'dark banner', 'dark banner with gold', 'pale pillar', 'broken pale pillar', 'stump of a pale pillar')
        s.squeeze(3)
        legend.put(s, 'spring that heals', 'box machine')
    return floors('InfiniteTower', DUSK, 'f4ecf0 d0c4d4 a094b4 605884', general, fit=fit), 'the infinite tower at dusk: pale slabs with a rim of gold in the sky, dark banners, pillars, a spring'


def make_towernight(general):
    def fit(s):
        gold.put(s, 'blue light on a pillar', 'violet light on a pillar', 'blue plate', 'violet plate')
        legend.put(s, 'broken pale pillar')
    return floors('TowerNight', DARK, '6c70a0 50548c 3c4070 282c50', general, light=caves.crystal_bank('e0f0ff', '90b8f8', '5078c8', '304c90', '141c40'), fit=fit), 'the infinite tower in the dark: black slabs, a few lights on pillars'


def make_towerroofs(general):
    def fit(s):
        wind.put(s, 'springboard', 'springboard that leads away')
        legend.put(s, 'dark banner with gold', 'pale pillar')
    return floors('TowerRoofs', DUSK, 'f4ecf0 d0c4d4 a094b4 605884', general, fit=fit, tiles=True, air=True, other='8c78c0 5c4890'), 'the infinite tower, the floor of roofs: violet tiles one walks on, springboards between'


def make_towergates(general):
    def fit(s):
        for k in range(0, 17, 6):
            legend.put(s, *['door of kind %d' % (n + 1) for n in range(k, min(17, k + 6))])
            s.squeeze(3)
    return floors('TowerGates', DUSK, 'f4ecf0 d0c4d4 a094b4 605884', general, fit=fit), 'the infinite tower, the floor of seventeen doors, a disc over each'


def make_towerlight(general):
    def fit(s):
        gold.put(s, 'emblem in the pavement')
        s.squeeze(3)
        legend.put(s, 'altar', 'white fire', 'pale pillar')
    return floors('TowerLight', MORNING, 'fffffc f0e8dc c8b8a8 8c7c78', general, fit=fit, gold='fce080 d0a040'), 'the top of the infinite tower: white and gold in the morning light'
