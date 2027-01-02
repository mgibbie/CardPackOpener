"""What several kingdoms share: the plain cave with old diggings in it, the slabs in the sky"""
import paldea_mine as mine
import ransei_caves as caves
import ransei_themes as themes
import hisui_under as under
from build import Layer
import hisui_high


def make_mine(general):
    s = caves.cave('Mine', 'd0c4a8 b0a084 8c7c68 6c5e54 504844', 'ece0c4 c8b494 9c8468 745c50 503f40 342a34', 'ffeab0', banks={'mine': mine.MINE_COLOURS}, general=general, line='241c24', hole='14101a', light=((5, 4), (3, 3)))
    s.squeeze(3)
    mine.put(s, 'pit props', mine.prop(), 2, open_=((1, 2),), on=True)
    for name, c, over in (('truck of ore', mine.truck(), 1), ('spoil heap', mine.heap(), 1), ('lantern', mine.lantern(), 0)):
        mine.put(s, name, c, over, on=True)
    mine.put_rails(s, 'floor')
    door(s)
    return s, 'plain caves: old diggings, hollows behind falls, a ship\'s hold'


def door(s, name='old stone door'):
    c = hisui_high.stone_door('slab')
    s.thing(name, [Layer(c, 'rock')], 0, on=True)
    s.thing(name + ' that opens', [Layer(c, 'rock')], 0, door=(c.w // 32, c.h // 16 - 1), on=True)


def make_skyrock(general):
    sky = '5c2434 d86858 e88868 f4ac80 fff4d8 fcd4b0 d08898 a06080 784468 502c50 fce4cc f0b898 fff0c0 f8c870 903c60'.split()
    s = caves.sky_rock('SkyRock', themes.T['Dragnor'], sky, caves.crystal_bank('fcd8f0', 'f078c0', 'b04090', '682060', '40183c'), general)
    return s, 'slabs in a red sky round a pink crystal, ways of light'
