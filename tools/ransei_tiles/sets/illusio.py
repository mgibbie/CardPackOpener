"""ILLUSIO and its country: a castle among pink crystals, a dark lake, ponds that show what is not there, sleeping stones, a city over the bay, wind towers, a row of stacks"""
import hisui_glacier as glacier
import hisui_plants as plants
import hisui_sky as sky
import paldea_city as city
import paldea_inside as inside
import paldea_kita as kita
import hisui_kit
import ransei
import ransei_caves as caves
import ransei_houses as homes
import ransei_inside as rooms
import ransei_inmiddle as middle
import ransei_legend as legend
import ransei_mist as mist
import ransei_themes as themes
import ransei_towns as towns
from build import Layer

T, R = themes.T['Illusio'], themes.ROOF['Illusio']
FIR = (plants.fir, 'blue-green firs')
BANKS = {'mist': mist.MIST_COLOURS}
AIR = '5c5c94 a8b8f0 c4ccf8 dce0fc ffffff f0ecfc ccc4ec a8a0d8 8480bc 585890 f8f4ff ece8fc fce0f4 f4b0dc 8878c4'.split()


def country(name, general, banks=None, tree=FIR, sand=True, **more):
    s = ransei.kingdom(name, T, tree, general, {**BANKS, **(banks or {})}, **more)
    s.shown = '.db' if sand else '.d'
    if sand:
        ransei.ground(s, 'b', 'sand')
    return s


def make_illusio(general):
    def fit(s):
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
        mist.put(s, 'great pink crystal', 'pink crystals', 'pink crystal', 'steps up', 'plate that leads away')
    s = towns.town('Illusio', general, FIR, BANKS, fit=fit, well=False, small=('sign', 'bush'), stones=(1,))
    return s, 'ILLUSIO: a castle among pink crystals, lilac roofs, a dark lake, steps up to the snow'


def make_illusiofield(general):
    def before(s):
        sky.put_sky(s)
        s.letters['O']['joins'] = s.letters['O']['joins'].replace('.', '')
        s.letters['.']['joins'] = s.letters['.'].get('joins', '')

    def fit(s):
        sky.put_clouds(s)
        mist.put(s, 'great pink crystal', 'pink crystals', 'pink crystal', 'pink plate', 'blue plate', 'violet plate')
    s = towns.field('Illusio', general, FIR, {**BANKS, 'view': AIR}, before=before, fit=fit, water=True, gate=False, small=('bush',), stones=(1,))
    return s, 'the court and the battlefield of ILLUSIO: a black pool, crystals that chime, platforms in the air'


def make_mirrorbend(general):
    s = country('MirrorBend', general, rocks=True)
    mist.put(s, 'bridge in the water', 'pink crystal', 'pink crystals')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'bench', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the mirror bend: still ponds between teal cones, a bridge that is only in the water'


def make_dreamersroad(general):
    s = country('DreamersRoad', general, rocks=True)
    mist.put(s, 'footbridge', 'sleeping stone', 'waking stone', 'pink crystal')
    plants.in_water(s, 'reeds', plants.reeds(), 'leaf', 'water')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, "the dreamers' road: a lake, pink footbridges, stones with sleeping faces"


def make_mirageshore(general):
    s = country('MirageShore', general, {'house': R}, rocks=True)
    homes.put(s, 'Illusio', 'small house')
    s.squeeze(3)
    mist.put(s, 'far city', 'easel', 'stack in the sea', 'low stack in the sea', 'stack with a cave')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the mirage shore: a beach, teal cones, stacks, a city over the bay that is not there'


def make_fourwinds(general):
    s = country('FourWinds', general, {'house': R}, water=False, rocks=True)
    homes.put(s, 'Illusio', 'house')
    s.squeeze(3)
    mist.put(s, 'wind tower', 'signpost of four ways', 'pink crystal')
    kita.put(s, 'sign', 'bush', 'bench', 'crate', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the cross of four winds: towers that hum, a signpost with four arms, an inn'


def make_stacksound(general):
    s = country('StackSound', general, rocks=False)
    mist.put(s, 'stack in the sea', 'low stack in the sea', 'broad stack in the sea', 'stack with steps', 'red gate')
    city.put_steps_out(s, 4, 'sand')
    s.squeeze(3)
    kita.put(s, 'sign', 'bush')
    plants.boulders(s, (0, 1, 2))
    return s, 'the sound of the stacks: open shallows, pale stacks, bars of sand, a red gate on a rock'


def make_dreamrock(general):
    s = caves.sky_rock('DreamRock', T, AIR, caves.crystal_bank('fcd8f4', 'f098d8', 'b058b0', '683c78'), general, banks={**BANKS, 'legend': legend.colours('f4ecfc c8b8e4 9480bc 5c4888', 'f8e4fc b890e0', 'c4a0e8 8460b8')})
    mist.put(s, 'tall statue')
    legend.put(s, 'hollow rock with a cave')
    return s, 'the dream rock: slabs in a violet mist, pink crystals, ways of light'


def make_snowslope(general):
    import ransei_wind as wind
    import hisui_frost as frost
    N = themes.T['Nixtorm']
    t = {**N, 'rock': [*T['rock'][:5], *N['rock'][5:]]}
    s = ransei.kingdom('SnowSlope', t, (plants.snow_fir, 'firs under snow'), general, {**BANKS, 'ice': frost.ICE_COLOURS, 'air': wind.AIR_COLOURS}, water=False, rocks=True)
    s.shown = '.d'
    s.letters['.']['name'] = 'snow'
    glacier.snow_sheet(s, name='the frozen stream', behaviour=0)
    s.fitted('frozen fall', [Layer(glacier.frozen_fall(5), 'ice')], lambda x, y: 'lawn', walk=(), on=0, note='the lip on the shelf, its foot on the row under the face')
    s.squeeze(3)
    mist.put(s, 'bell in its shrine', 'pink crystal', 'pink crystals', 'great pink crystal', 'steps up')
    city.put_steps_out(s, 4, 'earth')
    s.squeeze(3)
    wind.put_walls(s)
    wind.put(s, 'eyrie')
    kita.put(s, 'sign', 'low standing stone')
    plants.boulders(s, (0, 1, 2))
    return s, 'the snowy mountain of ILLUSIO: a zigzag under the peak, a frozen stream, crystals under the snow, a bell'


def make_tidecave(general):
    s = caves.cave('TideCave', 'dcd8ec b8b4d4 8c88b4 68648c 4c4870', 'e8e4f8 b8b4d8 8884b0 605c8c 444068 2c2848', 'c8f8ff', banks=BANKS, general=general, line='241c38', hole='100c1c', light=((5, 4), (3, 3)))
    s.squeeze(3)
    mist.put(s, 'pink crystal', 'pink crystals')
    return s, 'the cave in the stack: tide pools with a light in each'


def make_inmist(general):
    s = rooms.room('Mist', 'K 302c4c p f4f0fc P e0dcf0 q b0acd0 D 8480ac d 605c88 e 444068 F d8d4ec f c0bcdc l 9894bc m 8c5cb0 M 68408c n 482c68 h d8c8f0 y f4a8dc', 'boards')
    rooms.props(s, 'door', *middle.MIST, 'low table', 'blue futon', 'red futon', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk")
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes of ILLUSIO: a ball of crystal, clocks that disagree, roots, pictures of one city'
