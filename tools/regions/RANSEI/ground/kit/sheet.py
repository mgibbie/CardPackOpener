"""The owner's picture of a wave: 1600 wide, white captions on dark, sharp whole-number scale, no marks of the tools on it.
  python -B tools/regions/RANSEI/ground/kit/sheet.py LIST.txt $G/pics/sheet_waveN.png     (from the root of the worktree, MAPKIT_OVERLAY set, after `region RANSEI --so-far --maps $O/maps`)
LIST.txt, a line each, # is a remark:
  maps C:/.../maps                       the folder `region --maps` wrote
  title Ransei, wave 1: the village
  note One short line in plain words
  big RanseiPreludeBeach | Prelude Beach: what one sees           the whole map as large as fits
  big RanseiJubilifeVillage 8,1,57,44 | ..                          its best part, tiles x0,y0,x1,y1 (x1, y1 no longer in it); 49 wide is scale 2, 32 is 3
  small RanseiHome | ..                                             rooms, packed in rows at scale 2
Save it as work/sheet_waveN.txt, so the next wave has an example."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
HOME = os.getcwd().replace(os.sep, '/'); sys.dont_write_bytecode = True; sys.path.insert(0, HOME + '/tools/mapkit')
import gamedata
W, EDGE, GAP, DARK, SMALL = 1600, 16, 28, (24, 24, 30), 2
font = ImageFont.load_default

def lines(text, size, wide):
    d, f, out = ImageDraw.Draw(Image.new('RGB', (1, 1))), font(size), ['']
    for w in text.split():
        t = (out[-1] + ' ' + w).strip()
        if out[-1] and d.textlength(t, font=f) > wide: out.append(w)
        else: out[-1] = t
    return out

def block(im, text, size):
    """a picture with its caption under it"""
    t = lines(text, size, im.width); step = size * 5 // 4
    b = Image.new('RGB', (im.width, im.height + 10 + step * len(t)), DARK); b.paste(im, (0, 0)); d = ImageDraw.Draw(b)
    for i, s in enumerate(t): d.text((0, im.height + 6 + i * step), s, font=font(size), fill='white')
    return b

def draw(name, box, room):
    im = gamedata.Map(name).draw().convert('RGB')
    if box: im = im.crop([16 * v for v in box])
    k = SMALL if room else max(1, (W - 2 * EDGE) // im.width)
    return im.resize((im.width * k, im.height * k), 0), k

def main(what, out):
    title, notes, rows, small = '', [], [], []
    for line in open(what, encoding='utf8'):
        word, _, rest = line.strip().partition(' ')
        if word == 'maps': gamedata.more_folders.append(os.path.abspath(rest))
        elif word == 'title': title = rest
        elif word == 'note': notes.append(rest)
        elif word in ('big', 'small'):
            head, _, text = rest.partition('|'); name, _, box = head.strip().partition(' ')
            im, k = draw(name, [int(v) for v in box.split(',')] if box else None, word == 'small'); print(name, im.size, 'scale', k)
            if word == 'big': rows.append([block(im, text.strip(), 44)])
            else: small.append(block(im, text.strip(), 32))
    small.sort(key=lambda b: -b.height)                 # rows of one height, the wide ones fill up
    while small:
        row, left = [small.pop(0)], 0
        left = W - 2 * EDGE - row[0].width
        for b in list(small):
            if b.width + GAP <= left: row.append(b); small.remove(b); left -= b.width + GAP
        rows.append(row)
    head = [(s, 60) for s in lines(title, 60, W - 2 * EDGE)] + [(s, 40) for n in notes for s in lines(n, 40, W - 2 * EDGE)]
    top = EDGE + sum(z * 5 // 4 for _, z in head) + GAP
    im = Image.new('RGB', (W, top + sum(max(b.height for b in r) + GAP for r in rows)), DARK); d, y = ImageDraw.Draw(im), EDGE
    for s, z in head: d.text((EDGE, y), s, font=font(z), fill='white'); y += z * 5 // 4
    y = top
    for r in rows:
        x, free = EDGE, W - 2 * EDGE - sum(b.width for b in r); gap = min(GAP * 3, free // (len(r) - 1)) if len(r) > 1 else 0
        for b in r: im.paste(b, (x, y)); x += b.width + gap
        y += max(b.height for b in r) + GAP
    im.save(out, optimize=True); print('picture', out, im.size, os.path.getsize(out) // 1024, 'KB')

if __name__ == '__main__': main(*sys.argv[1:3])
