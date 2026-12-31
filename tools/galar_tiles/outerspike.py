"""GalarOuterspike (second set of the wish spikemuth): OUTER SPIKEMUTH, the muddy ground behind the arcade, its back patched with scrap metal."""
from build import Layer
from canvas import Canvas
from galar import daisies, dirt, Galar, grass, hills, lake, letter, SNOW, trees, WAY
from galar_arcade import bags, cage, crates, crooked_sign, hidden_sheet, outer_roof, scrap, SCRAP, STAGE, X
from galar_camp import berry_tree
from galar_caves import lay
from galar_snow import shingle
from grounds import fence

MUD = {'lawn': 'a8b894 8ca07c 6c8464 506850'.split(), 'leaf': {1: 'a4b474', 2: '78905c', 3: '546c4c', 4: '38503c'}, 'way': {1: 'b0a090', 2: '988878', 3: '7c6c60', 4: '60544c'},
       'rock': {1: 'a8a8b0', 2: '9090a0', 3: '787890', 4: '64647c', 5: '505068', 9: 'b0b0b8', 10: '9898a4', 11: '808090', 12: '6c6c80', 13: '585870', 14: '484860'}, 'water': SNOW['water']}


def make(general):
    s = Galar('gTileset_GalarOuterspike', {'scrap': SCRAP, 'crate': STAGE}, general, MUD, shared=('leaf', 'rock', 'way', 'water'))
    s.letters['.'] = {'name': 'muddy grass', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s)
    daisies(s)
    dirt(s)
    lake(s)
    trees(s)
    hills(s)
    s.letters['s'] = letter(s, 'grey beach', 'way', WAY, shingle)
    top, mid, low = ([s.ground_tile([Layer(scrap(r)(k), 'scrap')], 0, None) for k in range(4)] for r in range(3))
    s.letters['b'] = letter(s, "the arcade's roof, from the map's edge down to the fence", 'scrap', X, outer_roof, 0, None, solid=True)
    for c, name, ids in (('A', 'fence of scrap metal, its ragged top: one row', top), ('B', 'fence of scrap metal, middle: one row or two', mid), ('Z', 'fence of scrap metal, its foot: one row', low)):
        s.letters[c] = {'name': name, 'solid': True, 'fill': ids}
    s.letters['F'] = fence(s, 'crate', cage, 'wire mesh between iron posts')
    s.know('roof', s.letters['b']['blob'])
    lay(s, 'loose sheet', Layer(hidden_sheet(), 'scrap'), ['lawn'] * 3, [[1, 1], [1, 1], [0, 0]], warp=[0, 2], on='B', behaviour={(0, 2): 0x60, (1, 2): 0x60}, note='on the rows A, B, Z of the fence: the hidden way into SPIKEMUTH')
    s.thing('crooked signpost', [Layer(crooked_sign(), 'scrap')], 1)
    for name, c, over in (('crates', crates(), 1), ('crate', crates(1), 0), ('bags', bags(), 0)):
        s.thing(name, [Layer(c, 'crate')], over)
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2)
    return s, 'OUTER SPIKEMUTH. From N to S: b the roof, then the fence in three rows: A its top, B, Z its foot. `p` is CIRCHESTER BAY\'s sea, `s` the grey beach.'
