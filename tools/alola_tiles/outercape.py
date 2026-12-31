"""AlolaOuterCape: the green headland behind Malie with the recycling plant, bales of crushed scrap and a yellow truck."""
from build import Layer
from grounds import fence
from land import GREY, land
from white import RED
from works import wire_fence
from wreck import bale, litter, oil, plant, reeds, scrap_heap, tipper, tracks, WRECK


def make(general):
    s = land('OuterCape', general, GREY, {'red': RED, 'wreck': WRECK}, flowers='')
    a = s.letters
    a['X'] = fence(s, 'red', wire_fence, 'wire fence')
    both = ('lawn', 'dirt')
    s.know('dirt', a['d']['blob'])
    s.thing('recycling plant', [Layer(plant(), 'wreck')], 3, door=(4, 7), grounds=both)
    s.thing('bale of scrap', [Layer(bale(), 'wreck')], 1, grounds=both)
    s.thing('scrap heap', [Layer(scrap_heap(), 'wreck')], 0, grounds=both)
    s.thing('yellow truck', [Layer(tipper(), 'wreck')], 1, grounds=both)
    s.thing('wheel tracks', [Layer(tracks(), 'rock')], 0, open_=[(x, y) for x in range(3) for y in range(2)], grounds=('dirt',), on=True, note='flat; as many as you like one after the other, from west to east')
    s.thing('wheel tracks, bend', [Layer(tracks(True), 'rock')], 0, open_=[(x, y) for x in range(3) for y in range(3)], grounds=('dirt',), on=True, note='flat; from the west side down to the south')
    s.thing('wheel tracks, upright', [Layer(tracks(upright=True), 'rock')], 0, open_=[(x, y) for x in range(3) for y in range(2)], grounds=('dirt',), on=True, note='flat; from north to south, under the bend')
    s.thing('oil spot', [Layer(oil(), 'wreck')], 0, open_=((0, 0), (1, 0)), grounds=('dirt',), on=True)
    s.thing('loose scrap', [Layer(litter(), 'wreck')], 0, grounds=('dirt', 'lawn'), on=True)
    s.thing('reeds', [Layer(reeds(), 'g2')], 1, on=True)
    return s, NOTE


NOTE = 'The Outer Cape. Letters: d bare dirt, X wire fence, C grey rock, s b ~ w S x p as in the open country. A yard is never one empty grey field: wheel tracks from the gate of the plant to the road, oil spots, loose scrap, a fence round it. The recycling plant is a building with its door in the fifth column.'
