"""GalarIcecave: TUNNEL TO THE TOP: ledges of blue ice round a pit, hot springs shining far below in their steam."""
from build import Layer
from galar_caves import cave, lay, light, lit, spikes
from galar_fit import fitted, rows
from galar_ice import far_below, frozen_fall, I, ICE_COLOURS, ice_pillar, ice_wall, icicles, pit, sheet, snow_mouth, steam
from grounds import letter

RAMP = 'f4fcff cceefc 98d0f0 68a4d4 4478b0 305488 1c3058'


def ice_cave(name, general):
    """what both sets of the tunnel share"""
    s = cave(name, general, RAMP, banks={'lit': lit(RAMP, 'c0f4ff', .72, .36), 'ice': ICE_COLOURS})
    for k in (0, 1):
        lay(s, 'icicles' + ' 2' * k, [Layer(icicles(k), 'ice')], ['flat', 'face'], on='C', note="on the wall's two lowest rows")
    lay(s, 'frozen fall', [Layer(frozen_fall(), 'ice')], ['flat', 'flat', 'face', 'face', 'floor'], on='C', note='its last row on the floor')
    s.thing('steam', [Layer(steam(), 'ice')], 5, grounds=('floor',), on=True)
    s.thing('stalagmites', [Layer(spikes(), 'rock')], 1, grounds=('floor',), on=True)
    s.letters['i'] = letter(s, 'smooth ice: one slides on it', 'ice', I, sheet, 0x20, 'floor', thin=False)
    return s


def rises(s, name, canvas, ground, note, shut=('pit', 'pit rim')):
    """steam that stands over the far rim of a pit or a pool; nobody walks where the ground below it is a hole"""
    h = canvas.h // 16
    fitted(s, name, [(canvas, 'ice')], ground, over=[(x, y) for x in range(3) for y in range(h)], note=note)
    t = s.things[name]
    t['solid'] = [[int(i is not None and ground(x, y) in shut) for x, i in enumerate(r)] for y, r in enumerate(t['ids'])]


def make(general):
    s = ice_cave('Icecave', general)
    light(s, name='daylight on the floor, walked on')
    s.letters['O'] = letter(s, 'the pit', 'ice', I, pit, 0, 'floor', thin=False, solid=True)
    s.know('pit', s.letters['O']['blob'])
    s.thing('springs far below', [Layer(far_below(), 'ice')], 0, grounds=('pit',), on=True)
    rises(s, 'steam from the pit', steam(), rows('pit'), 'all of it over the pit, two rows or more below its far rim')
    s.grounds['pit rim'] = s.meta[s.letters['O']['blob'][1] - 512][:4]
    rises(s, 'steam over the rim of the pit', steam(), rows('floor', 'floor', 'pit rim', 'pit', 'pit'), 'its third row on the far rim')
    lay(s, 'mouth into daylight', [Layer(snow_mouth(), 'ice')], ['flat', 'flat', 'face'], [[1] * 3] * 2 + [[1, 0, 1]], warp=(1, 2), level=[[0] * 3] * 3, on='C')
    s.thing('wall of ice', [Layer(ice_wall(), 'ice')], 2, grounds=('floor',), on=True)
    s.thing('broken wall of ice', [Layer(ice_wall(True), 'ice')], 1, grounds=('floor',), on=True, open_=((2, 1), (2, 2), (2, 3)))
    return s, 'TUNNEL TO THE TOP. Letters of the Hoenn cave; O the pit (seven wide and six deep or more, the springs in its middle).'
