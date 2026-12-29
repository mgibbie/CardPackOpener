#!/usr/bin/env python3
"""The picture half of tools/sprites/people.mjs (which talks to Gemini and keeps the ledger). No network here.

    template <job.json> <out.png>      the page the model is asked to redraw: real Emerald people, enlarged, on green
    refs <out.png> <a.png> [b.png ..]  one person's reference pictures side by side
    cut <raw.png> <job.json> <outdir> [ids]  the answer cut into figures -> <outdir>/<id>.front.png, .back.png, .side.png (as big as drawn)
    sheet, look, zoom, faces, steps                 see people_sheet.py

Everything that makes a sheet out of the figures (shrinking, colours, edge, eyes, steps) is in people_sheet.py.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PEOPLE = os.path.normpath(os.path.join(HERE, '../../overworld/data/people'))
KEY = (0, 255, 0)


def frame(name, i):
    s = Image.open(os.path.join(PEOPLE, name + '.png')).convert('RGBA')
    w = s.height if s.width == s.height * 9 else 16
    return s.crop((i * w, 0, i * w + w, 32))


# ------------------------------------------------------------------ the page
def template(job, out):
    W, H, b = job['w'], job['h'], job['block']
    im = Image.new('RGB', (W, H), KEY)
    for c in job['cells']:
        f = frame(c['base'], c['frame'])
        bb = f.getbbox()
        f = f.crop(bb)
        x = c['x'] + (c['w'] - f.width) // 2
        y = c['y'] + c['h'] - f.height
        f = f.resize((f.width * b, f.height * b), 0)
        im.paste(f, (x * b, y * b), f)
    im.save(out)


def refs(out, files):
    ims = []
    for f in files:
        i = Image.open(f).convert('RGBA')
        w = Image.new('RGBA', i.size, 'white'); w.alpha_composite(i); i = w.convert('RGB')
        k = 640 / i.height
        ims.append(i.resize((max(1, round(i.width * k)), 640), Image.LANCZOS))
    im = Image.new('RGB', (sum(i.width for i in ims) + 24 * (len(ims) - 1), 640), 'white')
    x = 0
    for i in ims: im.paste(i, (x, 0)); x += i.width + 24
    im.save(out)


# ------------------------------------------------------------------ the figures cut off the page
def solid(a):
    """the figure, not the page: far from the key colour, the soft green fringe left out"""
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return ~((g > 150) & (g - np.maximum(r, b) > 100))   # (a leaf-green jumper is 72 off: it stays)


def cut(raw, job, outdir, only=''):
    im = Image.open(raw).convert('RGB')
    a = np.asarray(im); H, W = a.shape[:2]
    kx, ky = W / job['w'], H / job['h']; b = job['block'] * (kx + ky) / 2
    m = solid(a)
    boxes = []
    for c in job['cells']:
        x0, x1 = int(c['x'] * job['block'] * kx), int((c['x'] + c['w']) * job['block'] * kx)
        y0, y1 = int(c['y'] * job['block'] * ky), int((c['y'] + c['h']) * job['block'] * ky)
        # (a figure may lean over its cell a little: take the pieces whose middle is in the cell)
        boxes.append((x0, y0, x1, y1))
    from scipy import ndimage
    l, n = ndimage.label(m, np.ones((3, 3)))
    objs = ndimage.find_objects(l); figs = [np.zeros_like(m) for _ in boxes]
    for i, o in enumerate(objs):
        p = l[o] == i + 1
        if p.sum() < b * b * 0.5: continue
        cy, cx = (o[0].start + o[0].stop) / 2, (o[1].start + o[1].stop) / 2
        inside = [j for j, q in enumerate(boxes) if q[0] <= cx < q[2] and q[1] <= cy < q[3]]
        wide = o[1].stop - o[1].start
        if inside and wide < (boxes[inside[0]][2] - boxes[inside[0]][0]) * 1.5: figs[inside[0]][o] |= p
        else:
            for j, q in enumerate(boxes): figs[j][q[1]:q[3], q[0]:q[2]] |= (l == i + 1)[q[1]:q[3], q[0]:q[2]]
    os.makedirs(outdir, exist_ok=True)
    for c, f in zip(job['cells'], figs):
        if only and c['id'] not in only.split(','): continue
        l, n = ndimage.label(f, np.ones((3, 3)))                 # (crumbs go: only pieces a fiftieth of the figure or more)
        if n: size = ndimage.sum(f, l, range(1, n + 1)); f = np.isin(l, 1 + np.where(size > size.sum() / 50)[0])
        ys, xs = np.where(f)
        if not len(ys): print('! nothing drawn for', c['id'], c['pose']); continue
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        o = np.dstack([a[y0:y1, x0:x1], f[y0:y1, x0:x1].astype(np.uint8) * 255])
        Image.fromarray(o, 'RGBA').save(os.path.join(outdir, f"{c['id']}.{c['pose']}.png"))
        print(f"{c['id']:<16}{c['pose']:<6}{x1 - x0}x{y1 - y0}")


def main():
    c, *r = sys.argv[1:]
    if c == 'template': template(json.load(open(r[0], encoding='utf8')), r[1])
    elif c == 'refs': refs(r[0], r[1:])
    elif c == 'cut': cut(r[0], json.load(open(r[1], encoding='utf8')), *r[2:4])
    else:
        import people_sheet as P
        P.main(c, r)


if __name__ == '__main__':
    sys.dont_write_bytecode = True
    main()
