"""KalosShop: Hoenn's mart as it is, with a stand of balls, racks of bottles and crates added. Its own tiles keep their numbers."""
import furniture as f
from build import extend


def make(general):
    del general
    s = extend('gTileset_KalosShop', 'shop', {12: ('gear', f.GEAR_COLOURS), 13: ('oak', f.OAK_COLOURS)}, of='gTileset_Building', keep='gTileset_Shop')
    wall, floor = (530, 538, 520), (513, 513, 513)
    s.stand('stand of balls', f.ball_pyramid(), 'gear', floor)
    s.stand('bottle rack', f.bottle_rack(), 'gear', wall, 1)
    s.stand('moving boxes', f.crates(), 'oak', floor)
    s.stand('low rack of goods', f.rack_of_goods(), 'gear', floor)
    return s, ("Hoenn's Shop set whole (its letters and things, the same tile numbers) with a stand of balls, bottle racks for the wall, crates and a low rack for the "
               'floor. The seller stands behind the counter, at 1,2 of its stamp, and one speaks to him across it.')
