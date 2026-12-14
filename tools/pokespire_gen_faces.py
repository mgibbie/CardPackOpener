"""Pokespire: the faces of a campaign's trainers that the overworld's own people folder cannot show as they are.

  python tools/pokespire_gen_faces.py [--ref <the Reference folder>]

Writes pokespire/faces/<region>_<name>.png: ONE 16 x 32 frame each (the person facing you), with a clear background.
Nothing is drawn here: every face is cut from a sprite sheet of the games the overworld is built from.

- Hoenn: Emerald's people. The Gym Leaders and Steven are already in overworld/people_extra, but as the decomp's sheets
  (palette colour 0 is the background, which the overworld clears when it draws them; a web page shows it as a box).
  The Elite Four, Archie and an Aqua grunt come from the Emerald decomp in the Reference folder.
- Johto: Crystal's people (Reference/pokecrystal/gfx/sprites: 16 x 16, 4 greys, coloured by the palette
  data/sprites/sprites.asm gives each, from gfx/overworld/npc_sprites.pal "day"). They are half the height, so each
  stands at the foot of its 16 x 32 frame.

The output is committed; the Reference folder is only needed to make it again.
"""
import os
import re
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'faces')


def find_ref():
    if '--ref' in sys.argv:
        return sys.argv[sys.argv.index('--ref') + 1]
    d = ROOT
    for _ in range(6):   # (a worktree sits a few folders under the Desktop the Reference folder is on)
        d = os.path.dirname(d)
        p = os.path.join(d, 'Magepunk66', 'Reference')
        if os.path.isdir(p):
            return p
    sys.exit('no Reference folder found: pass --ref <folder>')


def gba_frame(path):
    """The first 16 x 32 frame of a GBA people sheet, its palette's colour 0 made clear."""
    im = Image.open(path)
    if im.mode != 'P':
        sys.exit(path + ': not a palette image')
    if im.height != 32 or im.width % 16:
        sys.exit(path + ': not a sheet of 16 x 32 frames')
    pal = im.getpalette()
    out = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
    src, dst = im.load(), out.load()
    for y in range(32):
        for x in range(16):
            i = src[x, y]
            if i:
                dst[x, y] = (pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], 255)
    return out


def crystal_pals(ref):
    """Crystal's daytime people palettes: { 'RED': [(r, g, b) x 4], ... }."""
    txt = open(os.path.join(ref, 'pokecrystal', 'gfx', 'overworld', 'npc_sprites.pal')).read()
    day = txt.split('; day')[1].split('; nite')[0]
    pals = {}
    for m in re.finditer(r'RGB ([\d, ]+?) ; (\w+)', day):
        v = [int(n) for n in m.group(1).replace(' ', '').split(',')]
        pals[m.group(2).upper()] = [tuple(round(c * 255 / 31) for c in v[i:i + 3]) for i in range(0, 12, 3)]
    return pals


def crystal_pal_of(ref):
    """Which palette each Crystal sprite wears: { 'Falkner': 'BLUE', ... } (data/sprites/sprites.asm)."""
    txt = open(os.path.join(ref, 'pokecrystal', 'data', 'sprites', 'sprites.asm')).read()
    return {m.group(1): m.group(2) for m in re.finditer(r'overworld_sprite (\w+)SpriteGFX, \d+, \w+, PAL_OW_(\w+)', txt)}


def gbc_frame(path, pal):
    """The first 16 x 16 frame of a Crystal sprite (4 greys: white is clear), in its palette, at the foot of a 16 x 32 frame."""
    im = Image.open(path).convert('L')
    if im.width != 16 or im.height % 16:
        sys.exit(path + ': not a strip of 16 x 16 frames')
    out = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
    src, dst = im.load(), out.load()
    for y in range(16):
        for x in range(16):
            shade = 3 - round(src[x, y] / 85)   # 0 white (clear) .. 3 black
            if shade:
                dst[x, 16 + y] = pal[shade] + (255,)
    return out


def main():
    ref = find_ref()
    os.makedirs(OUT, exist_ok=True)
    made = []
    # ---- Hoenn
    extra = os.path.join(ROOT, 'overworld', 'people_extra')
    for n in ['roxanne', 'brawly', 'wattson', 'flannery', 'norman', 'winona', 'tate', 'wallace', 'steven']:
        made.append(('hoenn_' + n, gba_frame(os.path.join(extra, n + '.png'))))
    em = os.path.join(ref, 'pokeemerald', 'graphics', 'object_events', 'pics', 'people')
    for n, sub in [('sidney', 'elite_four'), ('phoebe', 'elite_four'), ('glacia', 'elite_four'), ('drake', 'elite_four'), ('archie', 'team_aqua'), ('aqua_member_m', 'team_aqua')]:
        made.append(('hoenn_' + n, gba_frame(os.path.join(em, sub, n + '.png'))))
    # ---- Johto
    pals, pal_of = crystal_pals(ref), crystal_pal_of(ref)
    spr = os.path.join(ref, 'pokecrystal', 'gfx', 'sprites')
    for n in ['falkner', 'bugsy', 'whitney', 'morty', 'chuck', 'jasmine', 'pryce', 'clair', 'will', 'koga', 'bruno', 'karen', 'lance', 'rival', 'rocket']:
        made.append(('johto_' + n, gbc_frame(os.path.join(spr, n + '.png'), pals[pal_of[n.capitalize()]])))
    for name, im in made:
        im.save(os.path.join(OUT, name + '.png'), optimize=True)
    print('wrote %d faces to pokespire/faces' % len(made))


if __name__ == '__main__':
    main()
