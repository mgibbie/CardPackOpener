"""KalosShop: Hoenn's mart as it is, with a stand of balls, racks of bottles and crates added. Its own tiles keep their numbers."""
import furniture as f
import wares as w
from build import extend


def make(general):
    del general
    s = extend('gTileset_KalosShop', 'shop', {12: ('gear', f.GEAR_COLOURS), 13: ('oak', f.OAK_COLOURS)}, of='gTileset_Building', keep='gTileset_Shop')
    wall, floor = (530, 538, 520), (513, 513, 513)
    s.stand('stand of balls', f.ball_pyramid(), 'gear', floor)
    s.stand('bottle rack', f.bottle_rack(), 'gear', wall, 1)
    s.stand('moving boxes', f.crates(), 'oak', floor)
    s.stand('low rack of goods', f.rack_of_goods(), 'gear', floor)
    # the shops of bicycles, herbs and stones (new things at the end: the numbers before them stay)
    for name, canvas in (('bicycle in red', w.bicycle('r', 'R')), ('bicycle in blue', w.bicycle('b', 'B')), ('basket of herbs', w.herb_basket()), ('stones under glass', w.stones())):
        s.stand(name, canvas, 'gear', floor)
    for name, canvas in (('wheels on the wall', w.wheels_on_the_wall()), ('shelf of herbs', w.herb_shelf()), ('shelf of stones', w.stone_shelf())):
        s.stand(name, canvas, 'gear', wall, 1)
    return s, ("Hoenn's Shop set whole (its letters and things, the same tile numbers) with a stand of balls, bottle racks for the wall, crates and a low rack for the "
               'floor. The seller stands behind the counter, at 1,2 of its stamp, and one speaks to him across it.')
