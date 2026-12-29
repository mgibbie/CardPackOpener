"""gen_diver.py: RED and GREEN under water (overworld/fx/red_dive.png, green_dive.png).

Emerald has a sheet for a player who DIVEs: you ride the POKeMON that took you down, all in
the blues of the deep. Only BRENDAN and MAY have one. This sets our two on the same mount:
the mount from Emerald's sheet, the rider from FireRed's surf sheet (its frames 6-8, seated),
in Emerald's underwater colours.

Three frames of 32x32: down, up, left (right is left, mirrored).
Usage: python tools/gen_diver.py <folder holding pokeemerald and pokefirered>
"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'overworld', 'fx')
PEOPLE = 'graphics/object_events/pics/people'
# dark to light, from player_underwater.pal
RAMP = [(0, 0, 0), (24, 41, 82), (49, 65, 106), (74, 90, 131), (98, 123, 156), (131, 164, 197)]
# The colour the game lays over an underwater map (ow_render.js, `bubbles`) darkens what is under it,
# so the sheet is lighter than the ramp by about half of that: the rider reads, with the wash or without.
LIFT = (1.45, 1.25, 1.12)
# what is left of the mount once its own rider is off: from this row down, and the rows its sides start on
SEAT = {0: 19, 1: 19, 2: 18}
DROP = {0: -11, 1: -11, 2: -10}   # the rider's rows, up from the foot of the surf frame


# the riders' colours (both sheets share one palette's worth of names) -> a step of the ramp, as Emerald shades BRENDAN
STEP = {
    (0, 0, 0): 0, (106, 41, 41): 0,                              # outlines
    (255, 106, 74): 5, (197, 57, 57): 4,                         # RED's cap, and what either wears of red
    (238, 238, 255): 5, (180, 180, 213): 4,                      # white: GREEN's hat, the badge on the cap
    (255, 197, 148): 5, (222, 148, 115): 4, (172, 123, 65): 2,   # skin
    (123, 65, 65): 1, (57, 57, 123): 1, (65, 65, 213): 2,        # hair, clothes
    (115, 164, 197): 3, (255, 222, 90): 4, (189, 156, 57): 3,    # clothes, the bag
}


def tone(rgb):
    return RAMP[STEP[rgb]]


def lift(c):
    return tuple(min(255, round(v * k)) for v, k in zip(c, LIFT))


def sheet(ref, who):
    mount = Image.open(os.path.join(ref, 'pokeemerald', PEOPLE, 'brendan', 'underwater.png'))
    surf = Image.open(os.path.join(ref, 'pokefirered', PEOPLE, who + '_surf.png'))
    mrgb, srgb = mount.convert('RGB'), surf.convert('RGB')
    out = Image.new('RGBA', (96, 32), (0, 0, 0, 0))
    for f in range(3):
        rider = {}
        for y in range(32):
            for x in range(32):
                if surf.getpixel(((6 + f) * 32 + x, y)):
                    rider[x, y + DROP[f]] = srgb.getpixel(((6 + f) * 32 + x, y))
        for y in range(32):
            for x in range(32):
                c = None
                if mount.getpixel((f * 32 + x, y)) and y >= SEAT[f] - 6:
                    c = mrgb.getpixel((f * 32 + x, y))
                    if y < SEAT[f]:
                        c = RAMP[0]   # its back, where the other rider sat
                if y < SEAT[f] + 1 and (x, y) in rider:
                    c = tone(rider[x, y])
                if c is not None:
                    out.putpixel((f * 32 + x, y), lift(c) + (255,))
    return out


if __name__ == '__main__':
    for who in ('red', 'green'):
        sheet(sys.argv[1], who).save(os.path.join(OUT, who + '_dive.png'), optimize=True)
