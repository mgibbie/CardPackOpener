from build import Layer
from hisui import COAST, KIT_COLOURS
import hisui_fire as fire
import hisui_plants as plants
import hisui_under as under

FLOOR = '7e7278 5e525a 4e444c 3e353d 2c252d'
ROCK = under.rock(FLOOR, 'e8a488 c87460 a4544a 7c3c3a 5a2a2e 401e24', line_='240e14', hole='120608')
SEA = 'ffffff e0f8fc 80c4dc 4c98c0 3c80b0 64acd0 28507c 3c80b0 34709c 2c6090 98dcec 98dcec 4c98c0 3c80b0 8c9cb4'.split()
WET = COAST['way'][:4] + 'c09468 946840 684428 382418'.split() + COAST['way'][8:12] + ['f0dcb0'] + COAST['way'][13:]           # the mud, wetter and warmer than on a road


def make(general):
    s = under.cave('HisuiLavaDome', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'ff8c3c', .5, .22)}, {'lava': fire.FIRE, 'way': WET}, general)
    s.shown = '.m'
    under.floors(s, 'black floor of the lava dome')
    under.roof(s)
    under.shelf(s)
    under.walls(s)
    under.hisui.stairs(s, 'S', 'steps in the rock')
    fire.lava(s)
    s.letters['l']['joins'] = 'CKWX'
    under.ovals(s, 'glow of the fire on the floor')
    under.way_out(s)
    fall = fire.lava_fall()[1]
    fall.rect(0, 0, 31, 7, 0)
    for x in range(7, 25):
        fall.dot(x, 8, 'k').dot(x, 9, 'O' if x % 5 else 'y')
    under.on_wall(s, 'lava out of the wall (~)', fall, 'lava')
    fire.put_mud(s)
    fire.put_fires(s, fall=False)
    plants.boulders(s, (0, 1, 2))
    under.needles(s)
    under.rubble(s)
    return s, 'LAVA DOME SANCTUM: one high cavern of reddish rock round a lake of lava, lumps of cool mud along its wall'
