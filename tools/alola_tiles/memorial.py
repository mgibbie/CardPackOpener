"""AlolaMemorial: Hau'oli Cemetery and Memorial Hill: rows of stones, moss, dark trees, clipped hedges."""
from alola import coast, SAND, SEA
from build import Layer, Set
from grounds import fence, letter
from huts import HUT, sign
from joins import frost
from isle import plants, village
from plants import fern, hibiscus
from school import flower_vase, grave, GRAVE, GRAVES, old_wall, tomb
from street import hedge, lamp
from white import STONE
from works import stone_lantern


def make(general):
    s = Set('gTileset_AlolaMemorial', {'sea': SEA, 'sand': SAND, 'hut': HUT, 'grave': GRAVE, 'stone': STONE}, general)
    coast(s)
    village(s)
    a = s.letters
    a['M'] = fence(s, 'grave', old_wall, 'low wall of old stones')
    a['k'] = letter(s, 'moss between the graves', 'grave', GRAVES, frost('Llle'), joins='esH')
    s.know('moss', a['k']['blob'])
    a['H'] = fence(s, 'g2', hedge, 'clipped hedge on the moss', 'moss')
    both = ('lawn', 'moss')
    for name, kind in (('gravestone', 0), ('square gravestone', 1), ('gravestone with flowers', 2)):
        s.thing(name, [Layer(grave(kind), 'grave')], 1, grounds=both)
    s.thing('old tomb', [Layer(tomb(), 'grave')], 1, grounds=both)
    s.thing('flowers for the dead', [Layer(flower_vase(), 'grave')], 0, grounds=both, on=True)
    s.thing('lamp', [Layer(lamp(), 'g5')], 1, grounds=both)
    s.thing('stone lantern', [Layer(stone_lantern(), 'stone')], 1, grounds=both)
    s.thing('wooden board', [Layer(sign(), 'hut')], 0, grounds=both, on=True)
    plants(s, both, False)
    s.thing('hibiscus', [Layer(hibiscus(), 'g2')], 0, grounds=both, on=True)
    s.thing('fern', [Layer(fern(), 'g2')], 0, grounds=both, on=True)
    return s, NOTE


NOTE = ('Burial grounds. Letters: k moss between the graves (joins s and e), M low old stone wall, H clipped hedge, only on the moss k (a maze of them on Memorial Hill), h hibiscus hedge, x fence, = white rail, s e T b ~ w C as everywhere. Gravestones stand two apart, in rows.')
