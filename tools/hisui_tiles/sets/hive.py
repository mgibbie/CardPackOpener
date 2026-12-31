from hisui import KIT_COLOURS
import hisui_hive as hive
import hisui_plants as plants
import hisui_under as under

FLOOR = 'd8b078 c69a60 b0844e 906838 704c28'
ROCK = under.rock(FLOOR, hive.WAX, line_='3c2416', hole='24140e')
SEA = 'ffffff e4f8f8 68a8b4 5890a0 2c5c74 68a8b4 2c5c74 40788c 2c5c74 2c5c74 a8dce0 a8dce0 50889c 40788c c0a07c'.split()


def make(general):
    s = under.cave('HisuiHive', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fff0a0')}, {'hive': hive.COLOURS}, general)
    s.shown = '.m'
    under.floors(s, 'floor of the hive')
    hive.roof(s)
    under.shelf(s)
    under.walls(s, faces=(*hive.FACES, hive.FOOT))
    under.hisui.stairs(s, 'S', 'steps in the wax')
    hive.honey(s)
    under.ovals(s, 'round light on the floor')
    under.way_out(s)
    under.mouths(s, wide=())
    hive.put(s)
    hive.shut(s)
    plants.boulders(s, (0,))
    return s, 'the hollow of the hive: walls of six-sided cells, cells that glow, pools of honey, the comb of the queen'
