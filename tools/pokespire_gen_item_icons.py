"""Pokespire: an icon for every held item and key item (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_item_icons.py [--preview <out.png>]

Writes pokespire/js/itemicons.js (item id -> the address of its 24 x 24 icon) and, into pokespire/icons/:

- item_<id>.png DRAWN here for the items the game has no icon of: plain objects of our own (a berry, a cloak, goggles, a
  balloon, a feather, a hand radar, a pouch, a pair of shoes), drawn as shapes, edged and shaded by rule;
- item_<id>.png CUT for the ones whose icon in overworld/item_icons keeps its background as a palette colour (a page
  would show it on a box): the same icon with that colour made clear.

Every other item uses the icon the game already has, as it is (overworld/item_icons, by overworld/item_icons_index.json).
"""
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'icons')
GAME = os.path.join(ROOT, 'overworld', 'item_icons')
EDGE = (40, 40, 48, 255)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def finish(im):
    """Shade the side away from the light (below and to the right), then edge the whole shape in one dark colour."""
    px = im.load()
    solid = [[px[x, y][3] > 0 for x in range(24)] for y in range(24)]
    at = lambda x, y: 0 <= x < 24 and 0 <= y < 24 and solid[y][x]
    for y in range(24):
        for x in range(24):
            if solid[y][x] and (not at(x + 1, y) or not at(x, y + 1)):
                r, g, b, _ = px[x, y]
                px[x, y] = (round(r * 0.72), round(g * 0.72), round(b * 0.72), 255)
    for y in range(24):
        for x in range(24):
            if not solid[y][x] and (at(x + 1, y) or at(x - 1, y) or at(x, y + 1) or at(x, y - 1)):
                px[x, y] = EDGE
    return im


def canvas():
    im = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def berry(body, light, box, leaf='#58b848', spots=None):
    im, d = canvas()
    x0, y0, x1, y1 = box
    d.line([(12, y0 - 3), (12, y0)], fill=rgb('#7a5a30'))
    d.ellipse([12, y0 - 4, 17, y0 - 1], fill=rgb(leaf))
    d.ellipse(box, fill=rgb(body))
    d.point([(x0 + 3, y0 + 3), (x0 + 4, y0 + 2), (x0 + 3, y0 + 4)], fill=rgb(light))
    for p in spots or []:
        d.point(p, fill=rgb(light))
    return finish(im)


def cloak():
    im, d = canvas()
    d.polygon([(8, 6), (15, 6), (20, 21), (3, 21)], fill=rgb('#3a8a88'))
    d.ellipse([7, 2, 16, 10], fill=rgb('#4aa8a0'))
    d.ellipse([10, 5, 13, 9], fill=rgb('#1c4a50'))
    d.line([(9, 12), (7, 20)], fill=rgb('#2a6a70'))
    d.line([(14, 12), (16, 20)], fill=rgb('#2a6a70'))
    d.rectangle([11, 10, 12, 11], fill=rgb('#f8cc48'))
    return finish(im)


def goggles():
    im, d = canvas()
    d.rectangle([2, 10, 21, 12], fill=rgb('#8a5a30'))
    for x in (3, 13):
        d.ellipse([x, 6, x + 7, 16], fill=rgb('#a8b0c0'))
        d.ellipse([x + 1, 8, x + 6, 14], fill=rgb('#68c8f0'))
        d.point([(x + 2, 9), (x + 3, 9), (x + 2, 10)], fill=rgb('#e8f8ff'))
    d.rectangle([11, 10, 12, 11], fill=rgb('#a8b0c0'))
    return finish(im)


def balloon():
    im, d = canvas()
    d.ellipse([6, 2, 17, 15], fill=rgb('#e84848'))
    d.point([(9, 5), (10, 4), (9, 6), (8, 6)], fill=rgb('#ffc8c8'))
    d.polygon([(11, 15), (12, 15), (13, 17), (10, 17)], fill=rgb('#c83030'))
    d.line([(11, 18), (12, 19), (11, 20), (12, 21)], fill=rgb('#c8ccd8'))
    return finish(im)


def feather():
    im, d = canvas()
    d.polygon([(17, 3), (20, 5), (20, 9), (11, 18), (7, 19), (6, 16), (13, 6)], fill=rgb('#f0a8d0'))
    d.line([(4, 21), (18, 6)], fill=rgb('#ffffff'))
    d.line([(10, 12), (13, 13)], fill=rgb('#d078a8'))
    d.line([(13, 9), (16, 10)], fill=rgb('#d078a8'))
    return finish(im)


def radar():
    im, d = canvas()
    d.line([(16, 2), (16, 6)], fill=rgb('#8a8e98'))
    d.rectangle([15, 1, 17, 2], fill=rgb('#e84848'))
    d.rounded_rectangle([5, 6, 18, 21], radius=2, fill=rgb('#5878b0'))
    d.rectangle([7, 8, 16, 14], fill=rgb('#1c4a30'))
    d.line([(8, 11), (15, 11)], fill=rgb('#2a7a48'))
    d.line([(11, 9), (11, 13)], fill=rgb('#2a7a48'))
    d.point([(13, 10), (9, 12)], fill=rgb('#90f090'))
    d.rectangle([8, 17, 9, 18], fill=rgb('#e84848'))
    d.rectangle([12, 17, 15, 18], fill=rgb('#c8ccd8'))
    return finish(im)


def pouch():
    im, d = canvas()
    d.rectangle([9, 5, 14, 9], fill=rgb('#58a858'))
    d.ellipse([4, 8, 19, 21], fill=rgb('#58a858'))
    d.line([(8, 9), (15, 9)], fill=rgb('#f8cc48'))
    d.ellipse([9, 12, 14, 17], fill=rgb('#e84868'))
    d.point([(10, 13), (11, 13)], fill=rgb('#ffc0c8'))
    d.point([(12, 11)], fill=rgb('#2a6a30'))
    return finish(im)


def shoes():
    im, d = canvas()
    d.polygon([(3, 9), (9, 9), (12, 13), (18, 14), (21, 17), (21, 19), (3, 19)], fill=rgb('#e84848'))
    d.rectangle([3, 19, 21, 20], fill=rgb('#ffffff'))
    d.line([(10, 12), (12, 15)], fill=rgb('#ffffff'))
    d.line([(8, 12), (10, 15)], fill=rgb('#ffffff'))
    d.rectangle([4, 10, 7, 11], fill=rgb('#c83030'))
    d.line([(15, 16), (19, 18)], fill=rgb('#f8cc48'))
    return finish(im)


# (the items the game has no icon of: each a plain object of our own)
# ---- S6: the Spire relics the game has no icon of (most are named after Pocket Enhanced Tools). Plain objects of our own.
def scarf(band, tail):
    im, d = canvas()
    d.polygon([(4, 7), (19, 5), (20, 10), (5, 12)], fill=rgb(band))
    d.polygon([(8, 11), (13, 10), (12, 20), (8, 21)], fill=rgb(tail))
    d.line([(8, 18), (11, 18)], fill=rgb(band))
    d.point([(7, 8), (8, 8), (9, 7)], fill=rgb('#ffffff'))
    return finish(im)


def mitten(body, cuff):
    im, d = canvas()
    d.rounded_rectangle([7, 3, 16, 16], radius=4, fill=rgb(body))
    d.ellipse([3, 8, 9, 14], fill=rgb(body))
    d.rectangle([7, 16, 16, 20], fill=rgb(cuff))
    d.point([(10, 6), (11, 5), (10, 7)], fill=rgb('#ffffff'))
    return finish(im)


def capsule(top, bottom, band):
    im, d = canvas()
    d.rounded_rectangle([8, 2, 15, 21], radius=4, fill=rgb(bottom))
    d.rounded_rectangle([8, 2, 15, 11], radius=4, fill=rgb(top))
    d.rectangle([8, 11, 15, 12], fill=rgb(band))
    d.point([(10, 5), (10, 6), (10, 7)], fill=rgb('#ffffff'))
    return finish(im)


def orb(body, light, spark):
    im, d = canvas()
    d.ellipse([5, 6, 18, 19], fill=rgb(body))
    d.ellipse([8, 9, 11, 12], fill=rgb(light))
    d.line([(12, 1), (12, 4)], fill=rgb(spark))
    d.line([(19, 4), (17, 6)], fill=rgb(spark))
    d.line([(4, 4), (6, 6)], fill=rgb(spark))
    return finish(im)


def helmet(dome, brim):
    im, d = canvas()
    d.pieslice([4, 4, 19, 22], 180, 360, fill=rgb(dome))
    d.rectangle([3, 13, 20, 16], fill=rgb(brim))
    d.rectangle([11, 4, 12, 12], fill=rgb(brim))
    d.point([(7, 9), (8, 8), (7, 10)], fill=rgb('#ffffff'))
    return finish(im)


def needle():
    im, d = canvas()
    d.line([(5, 19), (17, 7)], fill=rgb('#c8ccd8'), width=2)
    d.ellipse([16, 3, 20, 7], fill=rgb('#b048c8'))
    d.point([(4, 20), (3, 21)], fill=rgb('#8a8e9c'))
    return finish(im)


def pendant(gem, chain):
    im, d = canvas()
    d.arc([5, 1, 18, 14], 200, 340, fill=rgb(chain))
    d.line([(6, 5), (11, 12)], fill=rgb(chain))
    d.line([(17, 5), (12, 12)], fill=rgb(chain))
    d.polygon([(11, 12), (15, 16), (11, 21), (8, 16)], fill=rgb(gem))
    d.point([(11, 15), (10, 16)], fill=rgb('#e8d8ff'))
    return finish(im)


def lamp():
    im, d = canvas()
    d.ellipse([6, 2, 17, 13], fill=rgb('#f8e060'))
    d.rectangle([9, 13, 14, 16], fill=rgb('#f8e060'))
    d.rectangle([9, 17, 14, 20], fill=rgb('#8a8e9c'))
    d.point([(9, 5), (10, 4), (9, 6)], fill=rgb('#ffffff'))
    return finish(im)


def wing():
    im, d = canvas()
    d.pieslice([2, 2, 22, 22], 200, 330, fill=rgb('#c8d8f8'))
    d.pieslice([6, 8, 20, 22], 200, 330, fill=rgb('#f8f0c0'))
    d.line([(6, 14), (16, 9)], fill=rgb('#8898c8'))
    return finish(im)


def cake():
    im, d = canvas()
    d.polygon([(4, 18), (19, 18), (19, 10), (4, 14)], fill=rgb('#8a5a30'))
    d.polygon([(4, 14), (19, 10), (19, 8), (4, 12)], fill=rgb('#f8f0e0'))
    d.ellipse([10, 4, 14, 8], fill=rgb('#e84848'))
    return finish(im)


def cord():
    im, d = canvas()
    d.arc([4, 6, 16, 18], 20, 340, fill=rgb('#f0c030'), width=2)
    d.rectangle([14, 9, 19, 14], fill=rgb('#404858'))
    d.line([(20, 10), (21, 10)], fill=rgb('#c8ccd8'))
    d.line([(20, 13), (21, 13)], fill=rgb('#c8ccd8'))
    return finish(im)


def veil():
    im, d = canvas()
    d.polygon([(5, 3), (18, 3), (20, 20), (15, 17), (11, 21), (8, 17), (3, 20)], fill=rgb('#c0f0f0'))
    d.line([(8, 5), (7, 14)], fill=rgb('#ffffff'))
    d.line([(13, 5), (13, 15)], fill=rgb('#88c8d0'))
    return finish(im)


def barrier():
    im, d = canvas()
    d.polygon([(11, 2), (19, 6), (19, 15), (11, 21), (4, 15), (4, 6)], fill=rgb('#a8b0c0'))
    d.ellipse([8, 8, 14, 14], fill=rgb('#58c8e8'))
    d.point([(10, 10)], fill=rgb('#ffffff'))
    return finish(im)


def plate(body, light):
    im, d = canvas()
    d.rounded_rectangle([4, 6, 19, 18], radius=2, fill=rgb(body))
    d.line([(6, 8), (17, 8)], fill=rgb(light))
    d.rectangle([10, 11, 13, 14], fill=rgb(light))
    return finish(im)


def small_balloon():
    im, d = canvas()
    d.ellipse([8, 4, 16, 13], fill=rgb('#58a8e8'))
    d.point([(10, 6), (11, 6)], fill=rgb('#d8f0ff'))
    d.polygon([(11, 13), (13, 13), (12, 15)], fill=rgb('#3878b8'))
    d.line([(12, 15), (11, 18), (13, 21)], fill=rgb('#c8ccd8'))
    return finish(im)


def crest(body, light, mark):
    """A crest: a shield in its type's colour with a bright band and a mark of its own (rules 31: the key item evolving gives)."""
    im, d = canvas()
    d.polygon([(5, 3), (18, 3), (18, 13), (12, 21), (11, 21), (5, 13)], fill=rgb(body))
    d.line([(6, 4), (17, 4)], fill=rgb(light))
    d.line([(6, 5), (6, 12)], fill=rgb(light))
    for i in range(18):
        if (mark >> i) & 1:
            d.point((9 + i % 6, 8 + (i // 6) * 3), fill=rgb(light))
            d.point((9 + i % 6, 9 + (i // 6) * 3), fill=rgb(light))
    d.point((11, 18), fill=rgb(light))
    d.point((12, 18), fill=rgb(light))
    return finish(im)


def gemstone(body, light):
    im, d = canvas()
    d.polygon([(8, 4), (16, 4), (20, 10), (12, 21), (4, 10)], fill=rgb(body))
    d.line([(4, 10), (20, 10)], fill=rgb(light))
    d.line([(8, 4), (12, 10), (16, 4)], fill=rgb(light))
    return finish(im)


def cape(body, trim, clasp='#f8cc48'):
    im, d = canvas()
    d.polygon([(7, 4), (16, 4), (20, 20), (12, 22), (3, 20)], fill=rgb(body))
    d.line([(7, 4), (16, 4)], fill=rgb(trim))
    d.line([(4, 19), (12, 21), (19, 19)], fill=rgb(trim))
    d.line([(10, 8), (9, 18)], fill=rgb(trim))
    d.rectangle([11, 4, 12, 5], fill=rgb(clasp))
    return finish(im)


def apron():
    im, d = canvas()
    d.line([(8, 3), (8, 7)], fill=rgb('#8088a0'))
    d.line([(15, 3), (15, 7)], fill=rgb('#8088a0'))
    d.rounded_rectangle([6, 7, 17, 20], radius=2, fill=rgb('#a8b0c8'))
    d.line([(8, 9), (15, 9)], fill=rgb('#e0e6f4'))
    d.rectangle([9, 13, 14, 16], fill=rgb('#7880a0'))
    d.point([(7, 12), (16, 12), (7, 18), (16, 18)], fill=rgb('#e0e6f4'))
    return finish(im)


def poncho():
    im, d = canvas()
    d.polygon([(12, 3), (21, 17), (12, 21), (2, 17)], fill=rgb('#e8c840'))
    d.ellipse([9, 3, 14, 8], fill=rgb('#b89020'))
    d.line([(6, 15), (12, 18), (17, 15)], fill=rgb('#fff0a0'))
    d.point([(8, 11), (9, 10)], fill=rgb('#fff0a0'))
    return finish(im)


def big_balloon():
    im, d = canvas()
    d.ellipse([4, 1, 19, 14], fill=rgb('#f09030'))
    d.line([(8, 3), (7, 11)], fill=rgb('#f8d060'))
    d.line([(15, 3), (16, 11)], fill=rgb('#f8d060'))
    d.point([(7, 4), (8, 3)], fill=rgb('#fff0c0'))
    d.line([(8, 14), (10, 18)], fill=rgb('#c8ccd8'))
    d.line([(15, 14), (13, 18)], fill=rgb('#c8ccd8'))
    d.rectangle([9, 18, 14, 21], fill=rgb('#a07040'))
    return finish(im)


def boat():
    im, d = canvas()
    d.rounded_rectangle([2, 10, 21, 18], radius=4, fill=rgb('#f0b030'))
    d.rounded_rectangle([6, 12, 17, 16], radius=2, fill=rgb('#7a5a30'))
    d.line([(5, 11), (18, 11)], fill=rgb('#fff0a0'))
    d.line([(9, 6), (4, 10)], fill=rgb('#a07040'))
    d.rectangle([9, 4, 11, 6], fill=rgb('#a07040'))
    return finish(im)


# ---- the second Spire set's key items (spire2relics.js): shapes of our own, each with its colours
def doll():
    im, d = canvas()
    d.ellipse([7, 2, 16, 11], fill=rgb('#f0b8c8'))
    d.ellipse([5, 1, 9, 5], fill=rgb('#f0b8c8'))
    d.ellipse([14, 1, 18, 5], fill=rgb('#f0b8c8'))
    d.rounded_rectangle([8, 11, 15, 20], radius=2, fill=rgb('#f8d8e0'))
    d.rectangle([5, 12, 8, 14], fill=rgb('#f0b8c8'))
    d.rectangle([15, 12, 18, 14], fill=rgb('#f0b8c8'))
    d.point([(10, 6), (13, 6)], fill=rgb('#383840'))
    return finish(im)


def bow(body, light, dots=False):
    im, d = canvas()
    d.polygon([(3, 6), (11, 11), (3, 17)], fill=rgb(body))
    d.polygon([(20, 6), (12, 11), (20, 17)], fill=rgb(body))
    d.rectangle([10, 9, 13, 13], fill=rgb(light))
    if dots:
        d.point([(5, 9), (6, 13), (18, 9), (17, 13), (7, 11), (16, 11)], fill=rgb('#ffffff'))
    return finish(im)


def gear():
    im, d = canvas()
    d.ellipse([5, 5, 18, 18], fill=rgb('#a8b0c0'))
    for box in ([10, 2, 13, 5], [10, 18, 13, 21], [2, 10, 5, 13], [18, 10, 21, 13]):
        d.rectangle(box, fill=rgb('#a8b0c0'))
    d.ellipse([9, 9, 14, 14], fill=rgb('#586070'))
    d.point([(7, 8), (8, 7)], fill=rgb('#ffffff'))
    return finish(im)


def mail(body, seal):
    im, d = canvas()
    d.rectangle([3, 6, 20, 18], fill=rgb(body))
    d.line([(3, 6), (11, 12), (12, 12), (20, 6)], fill=rgb('#a09880'))
    d.ellipse([10, 11, 13, 14], fill=rgb(seal))
    return finish(im)


def recorder():
    im, d = canvas()
    d.rounded_rectangle([3, 6, 20, 18], radius=2, fill=rgb('#d04848'))
    d.rectangle([6, 9, 14, 15], fill=rgb('#b8e0f0'))
    d.ellipse([16, 10, 18, 12], fill=rgb('#f8f8f8'))
    d.point([(7, 10), (8, 10)], fill=rgb('#ffffff'))
    return finish(im)


def ticket(body, pips):
    im, d = canvas()
    d.rectangle([3, 7, 20, 17], fill=rgb(body))
    d.line([(15, 7), (15, 17)], fill=rgb('#ffffff'))
    for i in range(pips):
        d.rectangle([5 + i * 3, 11, 6 + i * 3, 13], fill=rgb('#ffffff'))
    return finish(im)


def key(body, light):
    im, d = canvas()
    d.ellipse([3, 7, 11, 15], fill=rgb(body))
    d.ellipse([5, 9, 8, 12], fill=(0, 0, 0, 0))
    d.rectangle([11, 10, 20, 12], fill=rgb(body))
    d.rectangle([16, 12, 17, 15], fill=rgb(body))
    d.rectangle([19, 12, 20, 14], fill=rgb(body))
    d.point([(4, 9), (12, 10)], fill=rgb(light))
    return finish(im)


def ball(top, bottom, band='#383840'):
    im, d = canvas()
    d.ellipse([4, 4, 19, 19], fill=rgb(bottom))
    d.pieslice([4, 4, 19, 19], 180, 360, fill=rgb(top))
    d.rectangle([4, 11, 19, 12], fill=rgb(band))
    d.ellipse([10, 9, 13, 14], fill=rgb('#f8f8f8'))
    d.point([(7, 7), (8, 6)], fill=rgb('#ffffff'))
    return finish(im)


def shell():
    im, d = canvas()
    d.pieslice([3, 5, 20, 24], 180, 360, fill=rgb('#c8b890'))
    d.rectangle([3, 14, 20, 17], fill=rgb('#a89468'))
    d.line([(8, 8), (8, 14)], fill=rgb('#a89468'))
    d.line([(12, 6), (12, 14)], fill=rgb('#a89468'))
    d.line([(16, 8), (16, 14)], fill=rgb('#a89468'))
    return finish(im)


def jar(body, lid, light):
    im, d = canvas()
    d.rounded_rectangle([6, 8, 17, 20], radius=3, fill=rgb(body))
    d.rectangle([8, 5, 15, 8], fill=rgb(lid))
    d.line([(8, 11), (8, 16)], fill=rgb(light))
    d.line([(11, 2), (12, 4)], fill=rgb(light))
    return finish(im)


def box():
    im, d = canvas()
    d.rectangle([4, 7, 19, 19], fill=rgb('#c89858'))
    d.rectangle([11, 7, 12, 19], fill=rgb('#f0e0b8'))
    d.rectangle([4, 12, 19, 13], fill=rgb('#f0e0b8'))
    return finish(im)


def flower(petal, heart):
    im, d = canvas()
    d.line([(12, 13), (12, 21)], fill=rgb('#48a048'), width=2)
    d.ellipse([13, 15, 17, 18], fill=rgb('#58b848'))
    for box_ in ([9, 2, 14, 7], [4, 6, 9, 11], [14, 6, 19, 11], [6, 10, 11, 15], [12, 10, 17, 15]):
        d.ellipse(box_, fill=rgb(petal))
    d.ellipse([10, 7, 13, 10], fill=rgb(heart))
    return finish(im)


def charm():
    im, d = canvas()
    d.line([(12, 1), (12, 6)], fill=rgb('#a07040'))
    d.polygon([(12, 5), (18, 12), (12, 21), (6, 12)], fill=rgb('#b89050'))
    d.ellipse([10, 10, 14, 14], fill=rgb('#e8d090'))
    return finish(im)


def root():
    im, d = canvas()
    d.polygon([(8, 3), (16, 3), (14, 13), (12, 21), (10, 13)], fill=rgb('#b88850'))
    d.line([(10, 12), (5, 17)], fill=rgb('#b88850'), width=2)
    d.line([(14, 12), (19, 16)], fill=rgb('#b88850'), width=2)
    d.rectangle([9, 1, 15, 3], fill=rgb('#58b848'))
    return finish(im)


def case(body, clasp):
    im, d = canvas()
    d.rounded_rectangle([3, 7, 20, 19], radius=2, fill=rgb(body))
    d.rectangle([3, 12, 20, 13], fill=rgb(clasp))
    d.rectangle([10, 11, 13, 14], fill=rgb('#f8f8f8'))
    d.rectangle([9, 4, 14, 7], fill=rgb(clasp))
    return finish(im)


def scale(body, light):
    im, d = canvas()
    d.polygon([(12, 2), (19, 9), (16, 20), (8, 20), (5, 9)], fill=rgb(body))
    d.line([(12, 4), (12, 18)], fill=rgb(light))
    d.line([(8, 9), (12, 13), (16, 9)], fill=rgb(light))
    return finish(im)


def machine():
    im, d = canvas()
    d.rounded_rectangle([5, 7, 18, 20], radius=2, fill=rgb('#5878b8'))
    d.rectangle([7, 9, 16, 14], fill=rgb('#b8f0c0'))
    d.line([(8, 7), (5, 2)], fill=rgb('#a8b0c0'))
    d.line([(15, 7), (18, 2)], fill=rgb('#a8b0c0'))
    d.point([(9, 17), (12, 17), (15, 17)], fill=rgb('#f8d030'))
    return finish(im)


def wing2(body, inner, line):
    im, d = canvas()
    d.pieslice([2, 2, 22, 22], 200, 330, fill=rgb(body))
    d.pieslice([6, 8, 20, 22], 200, 330, fill=rgb(inner))
    d.line([(6, 14), (16, 9)], fill=rgb(line))
    return finish(im)


# ---- the second Spire set's key items, batch 8: a disc for each TM and HM (its colour is the move's type), and a few objects
def disc(body, light, band=None):
    im, d = canvas()
    d.ellipse([3, 3, 20, 20], fill=rgb(body))
    d.ellipse([9, 9, 14, 14], fill=rgb('#f0f0f0'))
    d.ellipse([11, 11, 12, 12], fill=rgb('#606068'))
    d.arc([5, 5, 18, 18], 200, 260, fill=rgb(light))
    if band:
        d.rectangle([3, 16, 20, 17], fill=rgb(band))
    return finish(im)


def leek():
    im, d = canvas()
    d.line([(6, 20), (15, 8)], fill=rgb('#f0f0d8'), width=3)
    d.line([(15, 8), (20, 3)], fill=rgb('#58b848'), width=3)
    d.line([(16, 9), (21, 8)], fill=rgb('#48a040'), width=2)
    return finish(im)


def club():
    im, d = canvas()
    d.line([(5, 20), (13, 10)], fill=rgb('#c8b890'), width=3)
    d.ellipse([11, 3, 20, 12], fill=rgb('#e0d4b0'))
    d.point([(14, 6), (15, 5)], fill=rgb('#ffffff'))
    return finish(im)


def cap():
    im, d = canvas()
    d.ellipse([4, 7, 19, 18], fill=rgb('#c8ccd8'))
    d.ellipse([7, 9, 16, 15], fill=rgb('#e8b830'))
    for x in (5, 9, 13, 17):
        d.point([(x, 19)], fill=rgb('#c8ccd8'))
    return finish(im)


def fan():
    im, d = canvas()
    d.ellipse([4, 2, 19, 15], fill=rgb('#e8ecf4'))
    d.ellipse([10, 7, 13, 10], fill=rgb('#f08030'))
    d.line([(11, 3), (11, 14)], fill=rgb('#a8b0c0'))
    d.line([(5, 8), (18, 8)], fill=rgb('#a8b0c0'))
    d.rectangle([10, 15, 13, 19], fill=rgb('#f08030'))
    d.rectangle([7, 19, 16, 21], fill=rgb('#c86020'))
    return finish(im)


def fridge():
    im, d = canvas()
    d.rounded_rectangle([6, 2, 17, 21], radius=2, fill=rgb('#f08030'))
    d.line([(6, 9), (17, 9)], fill=rgb('#c86020'))
    d.rectangle([14, 5, 15, 7], fill=rgb('#f8f8f8'))
    d.rectangle([14, 11, 15, 15], fill=rgb('#f8f8f8'))
    return finish(im)


# ---- the second Spire set's key items, batches 9 and 10 (that game's Ancients'): charms and small objects of the other games
def fruitcharm(body, light, leaf='#58b848'):
    im, d = canvas()
    d.arc([7, 0, 16, 9], 180, 360, fill=rgb('#a07040'))
    d.ellipse([5, 8, 18, 21], fill=rgb(body))
    d.ellipse([11, 5, 15, 8], fill=rgb(leaf))
    d.point([(8, 11), (9, 10), (8, 12)], fill=rgb(light))
    return finish(im)


def marble(body, swirl):
    im, d = canvas()
    d.ellipse([5, 5, 18, 18], fill=rgb(body))
    d.arc([7, 7, 16, 16], 30, 200, fill=rgb(swirl))
    d.point([(8, 8), (9, 7)], fill=rgb('#ffffff'))
    return finish(im)


def dice(body, pips):
    im, d = canvas()
    d.rounded_rectangle([4, 4, 19, 19], radius=3, fill=rgb(body))
    for p in pips:
        d.rectangle([p[0], p[1], p[0] + 1, p[1] + 1], fill=rgb('#383840'))
    return finish(im)


def bird():
    im, d = canvas()
    d.ellipse([6, 7, 17, 18], fill=rgb('#f8d030'))
    d.ellipse([11, 3, 18, 10], fill=rgb('#f8d030'))
    d.polygon([(18, 6), (22, 7), (18, 8)], fill=rgb('#f08030'))
    d.point([(15, 6)], fill=rgb('#383840'))
    d.line([(10, 18), (10, 21)], fill=rgb('#f08030'))
    d.line([(13, 18), (13, 21)], fill=rgb('#f08030'))
    return finish(im)


def pickaxe(head, haft):
    im, d = canvas()
    d.line([(6, 20), (16, 8)], fill=rgb(haft), width=2)
    d.arc([6, 2, 22, 16], 180, 300, fill=rgb(head), width=3)
    return finish(im)


def stick(body, cap):
    im, d = canvas()
    d.rounded_rectangle([8, 7, 15, 21], radius=2, fill=rgb(body))
    d.line([(11, 7), (11, 3), (15, 1)], fill=rgb(cap))
    d.point([(16, 1), (17, 0)], fill=rgb('#f8d030'))
    d.line([(8, 12), (15, 12)], fill=rgb(cap))
    return finish(im)


def pack(body, flap):
    im, d = canvas()
    d.rounded_rectangle([5, 6, 18, 20], radius=3, fill=rgb(body))
    d.rectangle([5, 6, 18, 11], fill=rgb(flap))
    d.rectangle([10, 10, 13, 13], fill=rgb('#f8d030'))
    d.arc([8, 1, 15, 8], 180, 360, fill=rgb(flap))
    return finish(im)


def pig():
    im, d = canvas()
    d.ellipse([3, 7, 19, 19], fill=rgb('#f8a8c0'))
    d.ellipse([17, 11, 21, 15], fill=rgb('#f088a8'))
    d.rectangle([9, 6, 13, 7], fill=rgb('#a05878'))
    d.point([(15, 10)], fill=rgb('#383840'))
    d.rectangle([6, 19, 7, 21], fill=rgb('#f088a8'))
    d.rectangle([14, 19, 15, 21], fill=rgb('#f088a8'))
    return finish(im)


def hat(body, band):
    im, d = canvas()
    d.ellipse([2, 13, 21, 19], fill=rgb(body))
    d.rounded_rectangle([7, 5, 16, 16], radius=3, fill=rgb(body))
    d.rectangle([7, 12, 16, 13], fill=rgb(band))
    return finish(im)


def arrowmark(body):
    im, d = canvas()
    d.line([(4, 19), (17, 6)], fill=rgb(body), width=2)
    d.polygon([(20, 3), (13, 5), (18, 10)], fill=rgb(body))
    d.line([(4, 19), (2, 15)], fill=rgb('#c8ccd8'))
    d.line([(4, 19), (8, 21)], fill=rgb('#c8ccd8'))
    return finish(im)


def book(body, page):
    im, d = canvas()
    d.rectangle([4, 5, 19, 19], fill=rgb(body))
    d.rectangle([6, 7, 17, 17], fill=rgb(page))
    d.line([(11, 5), (11, 19)], fill=rgb(body))
    d.line([(7, 10), (10, 10)], fill=rgb(body))
    d.line([(13, 10), (16, 10)], fill=rgb(body))
    return finish(im)


def boot(body, sole):
    im, d = canvas()
    d.rectangle([7, 3, 13, 15], fill=rgb(body))
    d.rounded_rectangle([7, 13, 19, 19], radius=2, fill=rgb(body))
    d.rectangle([6, 19, 20, 20], fill=rgb(sole))
    d.point([(9, 5), (9, 6)], fill=rgb('#ffffff'))
    return finish(im)


def sword(blade, hilt):
    im, d = canvas()
    d.line([(6, 18), (18, 4)], fill=rgb(blade), width=2)
    d.line([(5, 14), (10, 19)], fill=rgb(hilt), width=2)
    d.point([(4, 20), (3, 21)], fill=rgb(hilt))
    return finish(im)


def staff(wood, gem):
    im, d = canvas()
    d.line([(7, 21), (15, 7)], fill=rgb(wood), width=2)
    d.ellipse([13, 2, 19, 8], fill=rgb(gem))
    d.point([(15, 4)], fill=rgb('#ffffff'))
    return finish(im)


def fish(body, fin):
    im, d = canvas()
    d.ellipse([4, 8, 17, 16], fill=rgb(body))
    d.polygon([(16, 12), (21, 7), (21, 17)], fill=rgb(fin))
    d.point([(7, 11)], fill=rgb('#383840'))
    return finish(im)


def skull():
    im, d = canvas()
    d.ellipse([5, 3, 18, 16], fill=rgb('#f0ece0'))
    d.rectangle([8, 14, 15, 19], fill=rgb('#f0ece0'))
    d.rectangle([8, 8, 10, 11], fill=rgb('#383840'))
    d.rectangle([13, 8, 15, 11], fill=rgb('#383840'))
    d.line([(10, 17), (10, 19)], fill=rgb('#383840'))
    d.line([(13, 17), (13, 19)], fill=rgb('#383840'))
    return finish(im)


def coil():
    im, d = canvas()
    d.ellipse([4, 6, 19, 18], fill=rgb('#c8a060'))
    d.ellipse([8, 9, 15, 15], fill=(0, 0, 0, 0))
    d.arc([5, 7, 18, 17], 0, 360, fill=rgb('#a07840'))
    d.line([(18, 14), (21, 20)], fill=rgb('#c8a060'), width=2)
    return finish(im)


def appliance(body, door):
    im, d = canvas()
    d.rounded_rectangle([4, 4, 19, 20], radius=2, fill=rgb(body))
    d.ellipse([8, 9, 15, 16], fill=rgb(door))
    d.point([(6, 6), (8, 6)], fill=rgb('#f8f8f8'))
    return finish(im)


DRAWN = {
    'plaincrest': lambda: crest('#a8a77a', '#e0dfb8', 41381),
    'embercrest': lambda: crest('#ee8130', '#ffd0a0', 148777),
    'tidecrest': lambda: crest('#6390f0', '#c0d8ff', 256173),
    'sproutcrest': lambda: crest('#7ac74c', '#d0f0b0', 101425),
    'sparkcrest': lambda: crest('#f7d02c', '#fff6b0', 208821),
    'frostcrest': lambda: crest('#96d9d6', '#e8ffff', 54073),
    'fistcrest': lambda: crest('#c22e28', '#f0a8a0', 161469),
    'venomcrest': lambda: crest('#a33ea1', '#e8b0e8', 6689),
    'dunecrest': lambda: crest('#e2bf65', '#fff0c0', 114085),
    'galecrest': lambda: crest('#a98ff3', '#e0d8ff', 213289),
    'mindcrest': lambda: crest('#f95587', '#ffc8d8', 58541),
    'swarmcrest': lambda: crest('#a6b91a', '#e4f090', 165937),
    'stonecrest': lambda: crest('#b6a136', '#ece0a0', 11189),
    'shadecrest': lambda: crest('#735797', '#c8b8e0', 118585),
    'drakecrest': lambda: crest('#6f35fc', '#c8b0ff', 225981),
    'nightcrest': lambda: crest('#705746', '#c0a898', 71265),
    'ironcrest': lambda: crest('#b7b7ce', '#f0f0ff', 178661),
    'charmcrest': lambda: crest('#d685ad', '#ffd8ec', 23913),
    'shortstory': lambda: book('#5878b8', '#f0ece0'),
    'skull': skull,
    'wyrmscale': lambda: scale('#48a078', '#b8f0d0'),
    'floatycape': lambda: cape('#88c8f0', '#e0f4ff'),
    'bookends': lambda: book('#a07040', '#f0e0b8'),
    'manastar': lambda: orb('#5868e0', '#d0d8ff', '#f8e060'),
    'rock': lambda: gemstone('#8a8478', '#c8c0b0'),
    'lockbox': lambda: case('#788090', '#e8c040'),
    'doubletake': lambda: dice('#f0c830', [(7, 7), (15, 15), (7, 15), (15, 7)]),
    'crateofropes': lambda: case('#a07040', '#c8a060'),
    'spareink': lambda: jar('#303048', '#181828', '#8890c8'),
    'healingdraught': lambda: jar('#e85868', '#a07040', '#f8c0c8'),
    'crateofbombs': lambda: case('#584838', '#e84848'),
    'longhand': lambda: sword('#f0ece0', '#303048'),
    'hearttonic': lambda: capsule('#e84868', '#f8f0f0', '#a02840'),
    'lifeshard': lambda: gemstone('#e84868', '#f8b0c0'),
    'emberidol': lambda: pendant('#f08030', '#584838'),
    'extrapage': lambda: mail('#f8f4e8', '#5878b8'),
    'bighand': lambda: mitten('#f0d8b8', '#5878b8'),
    'hardedges': lambda: plate('#585870', '#b0b0c8'),
    'pairswell': lambda: dice('#e898c8', [(7, 11), (15, 11)]),
    'cloudinajar': lambda: jar('#e8f0f8', '#a07040', '#ffffff'),
    'oldgear': lambda: disc('#8a7a58', '#d0c098'),
    'bomb': lambda: marble('#303038', '#f08030'),
    'wingdust': lambda: jar('#c8b8f0', '#786898', '#ffffff'),
    'openvowels': lambda: book('#58a858', '#f0ece0'),
    'lastword': lambda: book('#c83838', '#f0ece0'),
    'antlercharm': lambda: pendant('#e0d0a8', '#7a5a30'),
    'plural': lambda: book('#8858c0', '#f0ece0'),
    'openingline': lambda: mail('#f8f4e8', '#c83838'),
    'oncemore': lambda: dice('#58b8a8', [(7, 7), (11, 11), (15, 15), (7, 15), (15, 7)]),
    'lanternpendant': lambda: pendant('#f8e060', '#788090'),
    'springanklet': coil,
    'reliccrown': lambda: hat('#e8c040', '#c83838'),
    'skyfeather': lambda: wing2('#88c8f0', '#e0f4ff', '#4888c0'),
    'lowball': lambda: marble('#e8d8b0', '#a08850'),
    'microwave': lambda: appliance('#f08030', '#383840'),
    'extraturn': lambda: dice('#f8f8f8', [(7, 7), (7, 15), (15, 7), (15, 15), (11, 11)]),
    'vinehook': lambda: arrowmark('#48a048'),
    'washingmachine': lambda: appliance('#5888d8', '#b8e0f0'),
    'dashboots': lambda: boot('#e84848', '#f8f8f8'),
    'lawnmower': lambda: appliance('#58b858', '#c8ccd8'),
    'swiftboots': lambda: boot('#5888d8', '#f8d030'),
    'springsoles': lambda: boot('#a07040', '#58b858'),
    'rope': lambda: staff('#c8a060', '#a07840'),
    'canary': bird,
    'rhubarbcharm': lambda: fruitcharm('#d84868', '#f8b0c0'),
    'blaster': lambda: stick('#c83838', '#585060'),
    'hotstreak': lambda: marble('#f08030', '#f8d030'),
    'oddjob': lambda: dice('#f0f0e8', [(7, 7), (11, 11), (15, 15)]),
    'openingshot': lambda: marble('#5888d8', '#d0e0ff'),
    'gemcutter': lambda: gemstone('#88d8e8', '#f0fcff'),
    'steadyhands': lambda: pickaxe('#a8b0c0', '#a07040'),
    'rubbermarbles': lambda: marble('#58b858', '#d0f0c8'),
    'prospector': lambda: hat('#a07040', '#583818'),
    'echo': lambda: marble('#9868c8', '#e0d0f8'),
    'sparemarble': lambda: marble('#d8dce8', '#8890a8'),
    'lastcall': lambda: marble('#383858', '#a0a0d0'),
    'longfall': lambda: marble('#48a0a0', '#c8f0f0'),
    'coconutcharm': lambda: fruitcharm('#8a5a30', '#d0a878'),
    'evenmoney': lambda: dice('#58b858', [(7, 7), (15, 7), (7, 15), (15, 15)]),
    'lastlight': lambda: jar('#f8e060', '#585060', '#ffffff'),
    'olivecharm': lambda: fruitcharm('#788838', '#c8d888'),
    'boxcars': lambda: dice('#e84848', [(7, 6), (7, 11), (7, 16), (15, 6), (15, 11), (15, 16)]),
    'dynamite': lambda: stick('#e84848', '#a07040'),
    'coppertop': lambda: hat('#c87838', '#f8d030'),
    'mule': lambda: pack('#a07040', '#785028'),
    'crabapplecharm': lambda: fruitcharm('#e86048', '#f8c0b0'),
    'grapecharm': lambda: fruitcharm('#8858c0', '#d8c0f0'),
    'goldrush': lambda: marble('#e8c040', '#fff8c0'),
    'eggplantcharm': lambda: fruitcharm('#583878', '#b098d0'),
    'pumpkincharm': lambda: fruitcharm('#f08828', '#f8d098', leaf='#487830'),
    'limecharm': lambda: fruitcharm('#98d038', '#e0f8a8'),
    'piggybank': pig,
    'luckystrike': lambda: pickaxe('#e8c040', '#a07040'),
    'pineapplecharm': lambda: fruitcharm('#e8b830', '#fff0a0', leaf='#2a8a40'),
    'plumcharm': lambda: fruitcharm('#784898', '#c8a8e0'),
    'snakeeyes': lambda: dice('#f0f0e8', [(11, 11)]),
    'geologist': lambda: pickaxe('#788090', '#583818'),
    'plainsailing': lambda: marble('#88c8f0', '#ffffff'),
    'biggerpack': lambda: pack('#58a858', '#387038'),
    'manzanacharm': lambda: fruitcharm('#e83838', '#f8b0b0'),
    'onioncharm': lambda: fruitcharm('#e8d8b0', '#ffffff', leaf='#88b848'),
    'persimmoncharm': lambda: fruitcharm('#f07030', '#f8c8a0'),
    'edgework': lambda: marble('#c8ccd8', '#484858'),
    'steadyhand': lambda: dice('#5888d8', [(7, 7), (15, 15)]),
    'lastthrow': lambda: dice('#383840', []),
    'straightshooter': lambda: arrowmark('#e84848'),
    'lampoil': lambda: jar('#c89030', '#584020', '#f8e0a0'),
    'eggcharm': lambda: fruitcharm('#f8f0e0', '#ffffff', leaf='#c8a060'),
    'tmflamethrower': lambda: disc('#f08030', '#f8d0a0'),
    'tmshadowball': lambda: disc('#705898', '#c8b8e0'),
    'tmxscissor': lambda: disc('#a8b820', '#e0e890'),
    'tmcalmmind': lambda: disc('#f85888', '#f8c0d0'),
    'tmicebeam': lambda: disc('#98d8d8', '#e8f8f8'),
    'tmroost': lambda: disc('#a890f0', '#e0d8f8'),
    'tmflashcannon': lambda: disc('#b8b8d0', '#f0f0f8'),
    'tmdragonclaw': lambda: disc('#7038f8', '#c8b0f8'),
    'tmnastyplot': lambda: disc('#705848', '#c0a890'),
    'tmearthquake': lambda: disc('#e0c068', '#f8e8b8'),
    'tmdarkpulse': lambda: disc('#504038', '#a89080'),
    'tmdazzlinggleam': lambda: disc('#ee99ac', '#f8e0e8'),
    'tmprotect': lambda: disc('#a8a878', '#e0e0c0'),
    'tmsubstitute': lambda: disc('#c8c8a0', '#f0f0d8'),
    'tmaerialace': lambda: disc('#88a8f8', '#d8e4f8'),
    'tmbulkup': lambda: disc('#c03028', '#f0a098'),
    'tmsludgebomb': lambda: disc('#a040a0', '#e0a8e0'),
    'tmenergyball': lambda: disc('#78c850', '#d0f0b8'),
    'tmwillowisp': lambda: disc('#f8a050', '#f8e0b8'),
    'tmstealthrock': lambda: disc('#b8a038', '#e8d890'),
    'tmwaterpulse': lambda: disc('#6890f0', '#c8d8f8'),
    'tmtoxic': lambda: disc('#804890', '#c8a0d8'),
    'tmthunderwave': lambda: disc('#f8d030', '#fff4b0'),
    'tmbrickbreak': lambda: disc('#d05848', '#f0b0a8'),
    'tmswordsdance': lambda: disc('#d8d8b8', '#ffffff'),
    'tmrockslide': lambda: disc('#907830', '#d8c080'),
    'hm02fly': lambda: disc('#a890f0', '#e0d8f8', band='#484858'),
    'hm03surf': lambda: disc('#6890f0', '#c8d8f8', band='#484858'),
    'hm04strength': lambda: disc('#c03028', '#f0a098', band='#484858'),
    'hm05flash': lambda: disc('#f8d030', '#fff4b0', band='#484858'),
    'hm06rocksmash': lambda: disc('#b8a038', '#e8d890', band='#484858'),
    'hm07waterfall': lambda: disc('#4878d8', '#b8ccf8', band='#484858'),
    'hm08dive': lambda: disc('#3858a8', '#a0b8e8', band='#484858'),
    'bottlecap': cap,
    'megastone': lambda: gemstone('#58b8a8', '#c8f0e8'),
    'thickclub': club,
    'leek': leek,
    'mysteryberryjuice': lambda: jar('#9868c8', '#585060', '#e0d0f8'),
    'energizedberryjuice': lambda: jar('#f0c830', '#585060', '#fff8c0'),
    'ghostlyberryjuice': lambda: jar('#705898', '#383840', '#c8b8e0'),
    'occultberryjuice': lambda: jar('#383858', '#202030', '#a0a0d0'),
    'starryberryjuice': lambda: jar('#5888d8', '#585060', '#fff8c0'),
    'itemizedberryjuice': lambda: jar('#58b858', '#585060', '#d0f0c8'),
    'teraorb': lambda: orb('#58c8c8', '#e0ffff', '#f090c0'),
    'mangocharm': lambda: pendant('#f0a030', '#a07040'),
    'fan': fan,
    'fridge': fridge,
    'berry': lambda: berry('#5888d8', '#c8dcff', [7, 9, 16, 20]),
    'goldberry': lambda: berry('#e8b830', '#fff4b0', [6, 8, 17, 20], spots=[(12, 14), (14, 16)]),
    'przcureberry': lambda: berry('#f0d840', '#fffad0', [7, 10, 16, 21], leaf='#2a8a40'),
    'psncureberry': lambda: berry('#f090b8', '#ffe0ec', [6, 9, 17, 20], leaf='#48a848', spots=[(10, 15)]),
    'mysteryberry': lambda: berry('#9868c8', '#e0d0f8', [7, 8, 16, 20], spots=[(11, 13), (13, 16), (10, 17)]),
    'bitterberry': lambda: berry('#588848', '#c8e8b8', [6, 10, 17, 21], leaf='#a07040'),
    'fullrestore': lambda: capsule('#58b858', '#f0f8f0', '#2a7a3a'),
    'parlyzheal': lambda: capsule('#f0c830', '#fff8e0', '#a88018'),
    'iceheal': lambda: capsule('#88d8e8', '#f0fcff', '#4898b0'),
    'pokedoll': doll,
    'polkadotbow': lambda: bow('#e85888', '#f8a8c0', dots=True),
    'pinkbow': lambda: bow('#f090b8', '#f8c8d8'),
    'adamantorb': lambda: orb('#5888d8', '#d0e0ff', '#88b0f0'),
    'lustrousorb': lambda: orb('#e898c8', '#fff0f8', '#f0b8d8'),
    'machinepart': gear,
    'dracoplate': lambda: plate('#6858c8', '#c0b8f8'),
    'ironplate': lambda: plate('#98a0b0', '#e0e4ec'),
    'flameplate': lambda: plate('#e85830', '#f8c090'),
    'dreadplate': lambda: plate('#584868', '#a898b8'),
    'skyplate': lambda: plate('#88b8f0', '#e0f0ff'),
    'fistplate': lambda: plate('#c85838', '#f0b098'),
    'stoneplate': lambda: plate('#a89060', '#e0d0a8'),
    'icicleplate': lambda: plate('#88d8e8', '#e8f8ff'),
    'earthplate': lambda: plate('#b89048', '#e8d098'),
    'splashplate': lambda: plate('#4888e0', '#b8d8ff'),
    'meadowplate': lambda: plate('#58b848', '#c0f0a8'),
    'flowermail': lambda: mail('#f8e8f0', '#e85888'),
    'eonmail': lambda: mail('#e8f0f8', '#5888d8'),
    'vsrecorder': recorder,
    'coupon1': lambda: ticket('#e8a030', 1),
    'coupon2': lambda: ticket('#58a8e0', 2),
    'coupon3': lambda: ticket('#58b858', 3),
    'pass': lambda: ticket('#b868c8', 0),
    'bluecard': lambda: ticket('#3868c8', 0),
    'workskey': lambda: key('#a8b0c0', '#f0f4f8'),
    'suitekey': lambda: key('#e8c040', '#fff8c0'),
    'galactickey': lambda: key('#8868c8', '#d8c8f8'),
    'duskball': lambda: ball('#386838', '#484850', '#e87830'),
    'healball': lambda: ball('#f098c0', '#f8f8f8', '#5888d8'),
    'gsball': lambda: ball('#e8c040', '#c8ccd8', '#806020'),
    'pokeball': lambda: ball('#e84040', '#f8f8f8'),
    'shedshell': shell,
    'rockincense': lambda: jar('#a89060', '#786038', '#e0d0a8'),
    'waveincense': lambda: jar('#4888e0', '#2858a8', '#b8d8ff'),
    'roseincense': lambda: jar('#e85888', '#a83058', '#f8c0d0'),
    'fullincense': lambda: jar('#a868c8', '#684088', '#e0c8f0'),
    'honey': lambda: jar('#f0b030', '#a87020', '#fff0a0'),
    'parcel': box,
    'gracidea': lambda: flower('#f090b8', '#f8e060'),
    'oldcharm': charm,
    'bigroot': root,
    'pokeblockcase': lambda: case('#e85858', '#f8d030'),
    'redscale': lambda: scale('#d83838', '#f8a0a0'),
    'dowsingmchn': machine,
    'silverwing': lambda: wing2('#d0d8e8', '#f8f8ff', '#8890a8'),
    'inflatableboat': boat,
    'giantcape': lambda: cape('#7848b8', '#c8a8f0'),
    'leafcape': lambda: cape('#48a048', '#b0e890', clasp='#a07040'),
    'elegantcape': lambda: cape('#c83858', '#f8c0d0'),
    'steelapron': apron,
    'protectiveponcho': poncho,
    'bigairballoon': big_balloon,
    'rescuescarf': lambda: scarf('#f08030', '#f8b860'),
    'luckymittens': lambda: mitten('#f090b0', '#f8f0f0'),
    'futureboosterenergycapsule': lambda: capsule('#58a8f0', '#e8f0f8', '#3060a8'),
    'ancientboosterenergycapsule': lambda: capsule('#b87838', '#f0e0b8', '#7a4a20'),
    'lightball': lambda: orb('#f8d030', '#fff8c0', '#f8a020'),
    'heavyhelmet': lambda: helmet('#8890a0', '#586070'),
    'deceptiveneedle': needle,
    'darkpendant': lambda: pendant('#6848a8', '#585060'),
    'memorylight': lamp,
    'lunarwing': wing,
    'oldgateau': cake,
    'electricalcord': cord,
    'clearveil': veil,
    'metalcorebarrier': barrier,
    'insectplate': lambda: plate('#98c048', '#d8f090'),
    'toxicplate': lambda: plate('#a058b8', '#e0b0f0'),
    'zapplate': lambda: plate('#f0c830', '#fff8b0'),
    'mindplate': lambda: plate('#f070a0', '#ffd0e0'),
    'smallballoon': small_balloon,
    'beastite': lambda: gemstone('#b84848', '#f0a0a0'),
    'liechiberry': lambda: berry('#e84848', '#ffc0c0', [7, 8, 16, 21], spots=[(12, 15), (10, 17)]),
    'ganlonberry': lambda: berry('#7868c8', '#d0c8ff', [5, 9, 18, 20], leaf='#48a848', spots=[(13, 13), (9, 16), (14, 17)]),
    'salacberry': lambda: berry('#68b858', '#d8f8c0', [6, 10, 17, 21], leaf='#2a8a40', spots=[(12, 14), (14, 17)]),
    'covertcloak': cloak,
    'safetygoggles': goggles,
    'airballoon': balloon,
    'fairyfeather': feather,
    'pokeradar': radar,
    'berrypouch': pouch,
    'runningshoes': shoes,
}


def clear_background(path):
    """A game icon whose background is a palette colour: the same icon, that colour (the corners') made clear."""
    im = Image.open(path)
    if im.mode != 'P' or im.size != (24, 24):
        sys.exit(path + ': expected a 24 x 24 palette icon')
    src = im.load()
    bg = src[0, 0]
    if not (src[23, 0] == bg and src[0, 23] == bg and src[23, 23] == bg):
        sys.exit(path + ': its corners are not one background colour')
    pal = im.getpalette()
    out = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    dst = out.load()
    for y in range(24):
        for x in range(24):
            i = src[x, y]
            if i != bg:
                dst[x, y] = (pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], 255)
    return out


def has_clear(path):
    b = open(path, 'rb').read()
    return b[25] in (4, 6) or b'tRNS' in b


def item_ids():
    """Every held item's and key item's id, asked of Pokespire's own modules (node reads them)."""
    code = ("const I = await import('./pokespire/js/items.js'), R = await import('./pokespire/js/relics.js');"
            "console.log(JSON.stringify([...I.ITEM.keys(), ...R.KEY.keys()]));")
    out = subprocess.run(['node', '--input-type=module', '-e', code], cwd=ROOT, capture_output=True, text=True)
    if out.returncode:
        sys.exit('could not read the item ids: ' + out.stderr[-300:])
    return json.loads(out.stdout)


def main():
    os.makedirs(OUT, exist_ok=True)
    index = json.load(open(os.path.join(ROOT, 'overworld', 'item_icons_index.json'), encoding='utf-8'))
    ids = item_ids()
    table, drawn, cut, shown = {}, [], [], []
    for i in ids:
        own = os.path.join(OUT, 'item_%s.png' % i)
        game = index.get(i)
        if i in DRAWN:
            im = DRAWN[i]()
            im.save(own, optimize=True)
            drawn.append(i)
        elif game and os.path.exists(os.path.join(GAME, game)):
            if has_clear(os.path.join(GAME, game)):
                table[i] = '/overworld/item_icons/' + game
                continue
            im = clear_background(os.path.join(GAME, game))
            im.save(own, optimize=True)
            cut.append(i)
        else:
            sys.exit('no icon for %s: draw one in DRAWN' % i)
        table[i] = '/pokespire/icons/item_%s.png' % i
        shown.append(im)
    lines = ['// pokespire/js/itemicons.js — GENERATED by tools/pokespire_gen_item_icons.py: do not edit by hand.',
             '// The 24 x 24 icon of every held item and key item: the game\'s own (overworld/item_icons), or one made for Pokespire',
             '// (pokespire/icons/item_<id>.png: %d drawn as plain objects of our own, %d the game\'s with its background made clear).' % (len(drawn), len(cut)),
             'export const ITEM_ICON = {']
    lines += ["\t%s: '%s'," % (k, v) for k, v in table.items()]
    lines += ['};', '']
    open(os.path.join(ROOT, 'pokespire', 'js', 'itemicons.js'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
    print('%d items: %d drawn (%s), %d cut (%s), %d the game\'s own' % (len(ids), len(drawn), ' '.join(drawn), len(cut), ' '.join(cut), len(ids) - len(drawn) - len(cut)))
    if '--preview' in sys.argv:
        s = 8
        extra = [Image.open(os.path.join(GAME, index[k])).convert('RGBA') for k in ('oranberry', 'leftovers', 'charcoal', 'amuletcoin') if k in index]
        row = shown + extra
        sheet = Image.new('RGBA', (len(row) * 26 * s, 2 * 26 * s), (0, 0, 0, 255))
        for band, bg in enumerate([(244, 239, 224, 255), (26, 34, 44, 255)]):
            sheet.paste(Image.new('RGBA', (sheet.width, 26 * s), bg), (0, band * 26 * s))
            for n, im in enumerate(row):
                big = im.resize((24 * s, 24 * s), Image.NEAREST)
                sheet.paste(big, (n * 26 * s + s, band * 26 * s + s), big)
            sheet.paste(Image.new('RGBA', (2, 26 * s), (255, 0, 0, 255)), (len(shown) * 26 * s, band * 26 * s))
        sheet.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
