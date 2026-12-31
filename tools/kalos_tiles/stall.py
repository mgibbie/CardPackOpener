"""KalosStall: Hoenn's mart again, with what the daily draw, the juice bar and the galette stand need. One set with the shops' things would be too full."""
import furniture as f
import wares as w
from build import extend


def make(general):
    del general
    s = extend('gTileset_KalosStall', 'shop', {12: ('gear', f.GEAR_COLOURS), 13: ('oak', f.OAK_COLOURS)}, of='gTileset_Building', keep='gTileset_Shop')
    wall, floor = (530, 538, 520), (513, 513, 513)
    s.stand('bottle rack', f.bottle_rack(), 'gear', wall, 1)
    s.stand('moving boxes', f.crates(), 'oak', floor)
    for name, canvas in (('lottery wheel', w.lottery_wheel()), ('prize under glass', w.prize()), ('crates of fruit', w.fruit_crates()), ('galette irons', w.galette_irons())):
        s.stand(name, canvas, 'gear', floor)
    for name, canvas in (('board of numbers', w.number_board()), ('juice machine', w.juice_machine()), ('four clocks', w.four_clocks())):
        s.stand(name, canvas, 'gear', wall, 1)
    return s, ("Hoenn's Shop set whole (its letters and things, the same tile numbers) with a lottery wheel, a board of numbers, a prize under glass, a juice machine, crates of fruit, "
               'galette irons and four clocks. The seller stands behind the counter, at 1,2 of its stamp, and one speaks to him across it.')
