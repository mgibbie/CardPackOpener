"""GalarIcespring: the hot springs at the bottom of the pit in TUNNEL TO THE TOP (second set of icecave)."""
from build import Layer
from galar_caves import boulder, light
from galar_ice import I, ice_pillar, spring, steam
from galar_fit import rows
from grounds import letter
from icecave import ice_cave, rises


def make(general):
    s = ice_cave('Icespring', general)
    s.letters['h'] = letter(s, 'a hot spring, waded through', 'ice', I, spring, 0, 'floor')
    s.know('spring', s.letters['h']['blob'])
    s.grounds['spring rim'] = s.meta[s.letters['h']['blob'][1] - 512][:4]
    rises(s, 'steam over the rim of a spring', steam(), rows('floor', 'floor', 'spring rim', 'spring', 'spring'), 'its third row on the far rim')
    light(s, name='light that falls from far above, walked on')
    s.thing('steam from a spring', [Layer(steam(), 'ice')], 5, grounds=('spring',), on=True)
    s.thing('steam, low', [Layer(steam(3, 2, 2), 'ice')], 3, grounds=('spring', 'floor'), on=True)
    s.thing('pillar of ice', [Layer(ice_pillar(), 'ice')], 3, grounds=('floor',), on=True)
    s.thing('boulder', [Layer(boulder(), 'rock')], 1, grounds=('floor', 'spring'), on=True)
    return s, 'The springs under TUNNEL TO THE TOP. Letters of the Hoenn cave; h warm water, waded through.'
