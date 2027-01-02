"""CRAGSPUR and its country: round domes of pale rock with moss on their heads, a giant asleep, cut blocks and cranes, rocks like teeth, cedars with ropes, a hut half way up"""
import hisui_plants as plants
import paldea_inside as inside
import paldea_mine as mine
import paldea_kita as kita
import paldea_plants
import paldea_ruins as ruins
import ransei
import ransei_castle as castles
import ransei_caves as caves
import ransei_crag as crag
import ransei_houses as homes
import ransei_ineast as east
import ransei_inside as rooms
import ransei_themes as themes
import ransei_towns as towns
import hisui_kit

T, R = themes.T['Cragspur'], themes.ROOF['Cragspur']
PINE = (paldea_plants.pine, 'mountain pines')
FIR = (plants.fir, 'dark firs')
BANKS = {'crag': crag.CRAG_COLOURS}


def stony(s):
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')


def make_cragspur(general):
    def fit(s):
        crag.put(s, 'giant asleep', 'smooth dome', 'signpost of six arms', 'gold lamp')
        ruins.put_bridge(s, 'stone bridge', 5, 'x', 3)
        s.squeeze(3)
        hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    s = towns.town('Cragspur', general, PINE, BANKS, fit=fit, small=('sign', 'bush', 'crate'), stones=(1,), well=False)
    return s, 'CRAGSPUR: dark roofs among domes of rock, a giant asleep, a signpost with six arms, a stream with bridges of stone'


def make_cragspurfield(general):
    def fit(s):
        crag.put(s, 'rock dome', 'low rock dome', 'stone helmet', 'gold lamp', 'heap of boulders')
    s = towns.field('Cragspur', general, PINE, BANKS, fit=fit, rocks=True)
    return s, 'the court and the terraces of CRAGSPUR castle: helmets of stone, domes, boulders'


def make_cragspurpark(general):
    import ransei_fist as fist
    s = ransei.kingdom('CragspurPark', T, PINE, general, {**BANKS, 'fist': fist.FIST_COLOURS}, water=False)
    stony(s)
    fist.put(s, 'slide', 'great ball')
    crag.put(s, 'slab seesaw', 'rock dome', 'low rock dome', 'stack of blocks', 'cut block', 'heap of boulders')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the park of CRAGSPUR: a seesaw of one slab, a slide, domes, a sandpit'


def make_quarrygate(general):
    s = ransei.kingdom('QuarryGate', T, PINE, general, BANKS, water=False)
    stony(s)
    crag.put(s, 'cut block', 'stack of blocks', 'sledge', 'crane', 'half a lord')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the quarry: cut blocks, sledges, cranes, a lord carved down to the belt'


def make_deepwood(general):
    s = ransei.kingdom('Deepwood', T, FIR, general, BANKS, rocks=True)
    stony(s)
    crag.put(s, 'sacred cedar', 'cedar with a door', 'rock dome', 'low rock dome')
    ransei.steps_over(s)
    kita.put(s, 'sign', 'bush', 'stone lantern')
    plants.boulders(s, (0, 1, 2))
    return s, 'the deep wood: cedars with straw ropes, the oldest with a door in it, domes of rock among the trees'


def make_boulderdescent(general):
    s = ransei.kingdom('BoulderDescent', T, PINE, general, BANKS, rocks=True)
    stony(s)
    crag.put(s, 'great rock dome', 'rock dome', 'low rock dome', 'balanced rock', 'heap of boulders')
    ruins.put_bridge(s, 'great stone bridge', 12, 'y', 5)
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the boulder descent: domes, gullies, a balanced rock, one big bridge of stone'


def make_fangpass(general):
    s = ransei.kingdom('FangPass', T, PINE, general, BANKS, water=False)
    stony(s)
    crag.put(s, 'great tooth', 'leaning tooth', 'small tooth', 'carpet of red moss', 'cable post')
    kita.put(s, 'sign', 'bush', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the fang pass: two rows of rocks like teeth, a carpet of red moss, a cable over the gap'


def make_summitroad(general):
    s = ransei.kingdom('SummitRoad', T, PINE, general, {**BANKS, 'house': R}, water=False)
    stony(s)
    homes.put(s, 'Cragspur', 'house')
    s.squeeze(3)
    crag.put(s, 'rock dome', 'low rock dome', 'cable post')
    hisui_kit.put(s, 'cave mouth', hisui_kit.mouth(1), 0, 'rock', door=(1, 1))
    kita.put(s, 'sign', 'bush', 'bench', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the summit road: hairpins on bare rock, a hut half way, holes in the wall'


def make_stonecave(general):
    s = caves.cave('StoneCave', 'd8ccbc b8a898 948478 74685f 544a4a', 'f0e0cc ccb8a4 a08c80 7c6a68 584a54 3c3240', 'ffecc0', banks={**BANKS, 'mine': mine.MINE_COLOURS}, general=general, line='2c2430', hole='140f18', light=((5, 4), (3, 3)))
    s.squeeze(3)
    crag.put(s, 'small tooth', 'great tooth', 'low rock dome', 'heap of boulders', 'gold lamp', 'bottomless hole')
    mine.put(s, 'truck of ore', mine.truck(), 1, on=True)
    mine.put_rails(s, 'floor')
    return s, 'the caves of CRAGSPUR: pale stone, teeth of rock, lamps'


def make_incrags(general):
    s = rooms.room('Crags', 'K 2c2428 p ece0d0 P d4c4b0 q a89888 D 9c7454 d 74543c e 4c3430 F d4bc9c f bca484 l 94806c m b04038 M 842c34 n 582028 h d8cc9c y f0c858', 'boards')
    rooms.props(s, *east.CRAGS, 'low table', 'red futon', 'blue futon', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'great pan')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant'])
    return inside.end(s), 'homes in the rock: a wall of ropes, a split wall, a fossil on the bench, a castle of blocks, the rings of a tree'
