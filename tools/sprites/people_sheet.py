#!/usr/bin/env python3
"""Three drawings of a person (front, back, side) made into the nine-frame walking sheet. Called by people_img.py.

    sheet <folder> <person.json> <out.png>       the three drawings <id>.front/back/side.png made into a sheet; person: see `make`
    look <out.png> <a.png> [b.png ..]            sheets on grass beside real people: enlarged, and small with all nine frames
    zoom <out.png> <a.png> [b.png ..]            the standing poses very large
    faces <out.png> <folder> <id> [id ..]        the big drawings with a ring where the code sees the eyes
    steps <people name> <out.png>                a real sheet with our made steps under its own, to judge the walk
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
PEOPLE = os.path.normpath(os.path.join(HERE, '../../overworld/data/people'))
FLOOR = 30
lum = lambda c: 0.299 * float(c[0]) + 0.587 * float(c[1]) + 0.114 * float(c[2])
hexed = lambda s: tuple(int(s.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))


def dist(a, b):
    """how different two colours look (the redmean rule), 0..~765"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    r = (a[..., 0] + b[..., 0]) / 2; d = a - b
    return np.sqrt((2 + r / 256) * d[..., 0] ** 2 + 4 * d[..., 1] ** 2 + (2 + (255 - r) / 256) * d[..., 2] ** 2)


# ------------------------------------------------------------------ colours
def palette(arrs, want, listed, keep=(), near=34):
    """at most `want` colours over all the frames: the two whose joining is noticed least are joined, again and again.
    A colour close to one the list names becomes that one."""
    px = np.concatenate([a[a[..., 3] > 0][:, :3] for a in arrs])
    u, n = np.unique(px, axis=0, return_counts=True)
    cl = [[c.astype(float), float(k)] for c, k in zip(u, n)]
    for c in cl:                                                 # (the skin and the black of the eyes count for more than they cover)
        if any(dist(c[0], np.array(k, float)) < 6 for k in keep): c[1] += 90
    while len(cl) > 1:
        C = np.array([c for c, _ in cl]); N = np.array([k for _, k in cl])
        D = dist(C[:, None], C[None]); W = D * (N[:, None] * N[None] / (N[:, None] + N[None])) ** 0.35
        np.fill_diagonal(W, 1e9); np.fill_diagonal(D, 1e9)
        i, j = np.unravel_index(W.argmin(), W.shape)
        if len(cl) <= want and D[i, j] > near:
            i, j = np.unravel_index(D.argmin(), D.shape)
            if D[i, j] > near: break
        a, b = cl[i], cl[j]; k = a[1] + b[1]
        cl[i] = [(a[0] * a[1] + b[0] * b[1]) / k, k]; cl.pop(j)
    out = [c for c, _ in cl]; free = [np.array(hexed(h), float) for h in listed]
    for h in sorted(free, key=lambda h: min(dist(c, h) for c in out)):
        i = min(range(len(out)), key=lambda i: dist(out[i], h))
        if dist(out[i], h) < 60: out[i] = out[i] * 0.4 + h * 0.6
    return np.clip(np.round(np.array(out)), 0, 255).astype(np.uint8)


def paint(a, pal):
    o = a.copy(); k = a[..., 3] > 0
    if k.any(): o[k, :3] = pal[dist(a[k][:, None, :3], pal[None]).argmin(1)]
    return o


# ------------------------------------------------------------------ shrinking
def tables(figs, n=22):
    """the drawing's own colours, all poses together, as `n` flat ones (thin lines and soft edges are not counted)"""
    px = np.concatenate([f[ndimage.binary_erosion(f[..., 3] > 0, iterations=3)][:, :3] for f in figs]).astype(int)
    q = px // 12; k = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]
    _, inv, cnt = np.unique(k, return_inverse=True, return_counts=True); inv = np.ravel(inv)
    c = np.stack([np.bincount(inv, px[:, i]) / cnt for i in range(3)], 1)
    top = np.argsort(-cnt)[:260]; cl = [[c[i], float(cnt[i])] for i in top]
    while len(cl) > n:
        C = np.array([x for x, _ in cl]); N = np.array([k for _, k in cl])
        W = dist(C[:, None], C[None]) * (N[:, None] * N[None] / (N[:, None] + N[None])) ** 0.3; np.fill_diagonal(W, 1e12)
        i, j = np.unravel_index(W.argmin(), W.shape); a, b = cl[i], cl[j]; k = a[1] + b[1]
        cl[i] = [(a[0] * a[1] + b[0] * b[1]) / k, k]; cl.pop(j)
    return np.array([x for x, _ in cl])


def dot_of(f):
    """how big the drawing's own pixels are: the usual shortest run of one colour along a row"""
    a = f[..., :3].astype(int); on = f[..., 3] > 0; runs = []
    for y in range(4, a.shape[0], 5):
        x = np.where(on[y])[0]
        if len(x) < 12: continue
        j = np.where(np.abs(np.diff(a[y, x[0]:x[-1] + 1], axis=0)).sum(1) > 40)[0]
        if len(j) > 2: j = j[np.insert(np.diff(j) > 2, 0, True)]; runs += [d for d in np.diff(j) if d >= 3]
    return int(np.clip(round(np.percentile(runs, 25)), 3, 16)) if runs else 6


def exact(figs, d):
    """the drawing's pixel size to a fraction: the grid whose lines fall on the most changes of colour, over all poses"""
    best = (-1, d); gs = []
    for f in figs:
        a = f[..., :3].astype(float) * (f[..., 3:] > 0); gs += [np.abs(np.diff(a, axis=1)).sum((0, 2)), np.abs(np.diff(a, axis=0)).sum((1, 2))]
    for s in np.arange(d * 0.85, d * 1.2, 0.02):
        v = np.mean([g[np.clip(np.round(np.arange(1, int((len(g) + 1) / s)) * s).astype(int) - 1, 0, len(g) - 1)].mean() / (g.mean() + 1e-6) for g in gs if len(g) > 3 * s])
        if v > best[0]: best = (v, s)
    return float(best[1]), float(best[0])


def peel(f, d, k=8):
    """the drawing read back as its own pixels (each the middle colour of its square), without the drawn outline (code draws its own, one
    true pixel thick): dark ones at the edge go. The crop is the same all round, so the three poses keep one scale. Each pixel comes back k wide"""
    H, W = f.shape[:2]; h, w = max(1, round(H / d)), max(1, round(W / d)); sy, sx = H / h, W / w; o = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            q = f[int(y * sy + sy * 0.2):max(int(y * sy + sy * 0.2) + 1, int((y + 1) * sy - sy * 0.2)), int(x * sx + sx * 0.2):max(int(x * sx + sx * 0.2) + 1, int((x + 1) * sx - sx * 0.2))].reshape(-1, 4)
            if (q[:, 3] > 0).mean() >= 0.5: o[y, x] = (*np.median(q[q[:, 3] > 0][:, :3], axis=0), 255)
    on = np.pad(o[..., 3] > 0, 1); L = o[..., 0] * 0.299 + o[..., 1] * 0.587 + o[..., 2] * 0.114
    rim = ~(on[:-2, 1:-1] & on[2:, 1:-1] & on[1:-1, :-2] & on[1:-1, 2:]); keep = o[..., 3] > 0; keep &= ~(rim & (L < 112))
    n = keep.sum(); l, c = ndimage.label(keep, np.ones((3, 3)))    # (loose crumbs of the outline go with it)
    for i in range(1, c + 1):
        if (l == i).sum() < n * 0.01: keep[l == i] = False
    o[..., 3] = keep * 255; o = o[1:-1, 1:-1]
    return o.repeat(k, 0).repeat(k, 1)


def rows_of(H, h, chin, head):
    return [H * (chin * t / head if t < head else chin + (t - head) * (1 - chin) / (1 - head)) for t in np.linspace(0, 1, h + 1)]


def shrink(f, tab, w, h, chin, head):
    """the figure inside its edge at w x h true pixels: each takes the colour most of its square has. `chin` = how far down the
    drawing the chin is, `head` = how far down it should be (Emerald's heads are half the person)"""
    m = f[..., 3] > 0; H, W = m.shape; rgb = f[..., :3].astype(float); ix = np.zeros((H, W), int)
    for y in range(0, H, 64): ix[y:y + 64] = dist(rgb[y:y + 64, :, None], tab[None, None]).argmin(2)
    L = np.array([lum(c) for c in tab]); sat = np.array([(c.max() - c.min()) / 255 for c in tab])
    wt = np.where(L < 62, 0.6, 1.0) + 0.4 * sat                  # (inner lines count less, bright trims more)
    ye = rows_of(H, h, chin, head); xe = np.linspace(0, W, w + 1); o = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            Y, X = slice(int(ye[j]), max(int(ye[j]) + 1, int(ye[j + 1]))), slice(int(xe[i]), max(int(xe[i]) + 1, int(xe[i + 1])))
            k = m[Y, X]
            if k.mean() < 0.45: continue
            # (the middle of the square counts double: colours do not bleed over an edge)
            g = np.ones(k.shape); q, r = k.shape[0] // 4, k.shape[1] // 4; g[q:k.shape[0] - q, r:k.shape[1] - r] = 2
            v = np.bincount(ix[Y, X][k], weights=g[k], minlength=len(tab)) * wt
            o[j, i, :3] = np.round(tab[v.argmax()]); o[j, i, 3] = 255
    return o


def edge(a, low=0.8):
    """a dark line round the figure, one pixel, in a dark shade of what it borders; black at the feet, as the game's people"""
    a = np.pad(a, ((1, 1), (1, 1), (0, 0))); k = a[..., 3] > 0; o = a.copy(); H = a.shape[0]
    for y in range(H):
        for x in range(a.shape[1]):
            if k[y, x]: continue
            nb = [a[q][:3].astype(float) for q in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)) if 0 <= q[0] < H and 0 <= q[1] < a.shape[1] and k[q]]
            if not nb: continue
            c = min(nb, key=lum); t = c * (0.42 if lum(c) > 60 else 0.55)
            o[y, x, :3] = (16, 14, 20) if y > H * low else np.clip(t, 14, 255); o[y, x, 3] = 255
    return o


def face_of(f, side, skin=None, level=None):
    """where the drawing has the face: (eye row, [eye columns], skin colour, sure), or None. `skin` = the skin colour, for dark skins.
    Sure = the drawn eyes were found; if not, they go where eyes sit in a face. `level` = the front's eye row (0..1), for the side"""
    r, g, b = (f[..., i].astype(float) for i in range(3)); H, W = r.shape; on = f[..., 3] > 0; L = r * 0.299 + g * 0.587 + b * 0.114
    if skin: tries = [on & (dist(f[..., :3], np.array(hexed(skin))) < 70)]
    else: tries = [on & (r > 150) & (g > r * 0.58) & (g < r * hi) & (b > r * 0.5) & (r - b >= lo) for hi, lo in ((0.9, 22), (0.955, 9))]
    found = []
    for t, k in enumerate(tries):
        k[int(H * 0.72):] = False; l, n = ndimage.label(ndimage.binary_closing(np.pad(k, 9), iterations=7)[9:-9, 9:-9])
        for i, o in enumerate(ndimage.find_objects(l)):
            c = l[o] == i + 1; cx = (o[1].start + o[1].stop) / 2 / W; y0, y1, x0, x1 = o[0].start, o[0].stop, o[1].start, o[1].stop
            if c.sum() < H * W * 0.012 or not (cx < 0.6 if side else 0.25 < cx < 0.75) or not 0.16 < y0 / H < 0.55: continue
            y1 = min(y1, int(y0 + H * 0.34)); h, w = y1 - y0, x1 - x0       # (a bare neck or chest hangs on it)
            tone = np.median(f[..., :3][k & (l == i + 1)], axis=0); inside = ndimage.binary_fill_holes(l == i + 1)[y0:y1, x0:x1]
            got = []
            for thr in (min(95, lum(tone) * 0.55), 62):           # (the second for eyes that touch dark hair)
                d, _ = ndimage.label((L[y0:y1, x0:x1] < thr) & on[y0:y1, x0:x1])
                for j, q in enumerate(ndimage.find_objects(d)):
                    p = d[q] == j + 1; qh, qw = p.shape; ey, ex = (q[0].start + q[0].stop) / 2, (q[1].start + q[1].stop) / 2
                    if qh < H * 0.03 or p.sum() < (H * 0.028) ** 2 or qh > h * 0.6 or qw > w * 0.45 or not h * 0.1 < ey < h * 0.75: continue
                    if (thr != 62 or w * 0.12 < ex < w * 0.88) and (inside[int(ey), int(ex)] or thr == 62) and (level is None or abs((y0 + ey) / H - level) < 0.07): got.append((p.sum(), ey, ex, max(0, qw / qh - 1)))
            got.sort(reverse=True); eye = None
            if side: eye = next(((q[1], [q[2]]) for q in sorted(got, key=lambda q: q[3] + abs(q[1] / h - 0.42) + q[2] / w) if q[2] < w * 0.65), None)
            else:
                # (two of a kind, level, as far left as right, taller than wide: not a moustache, a collar or a lock of hair)
                pairs = [(1.5 * abs(u[1] - v[1]) / h + abs((u[2] + v[2]) / w - 1) + 0.6 * (1 - min(u[0], v[0]) / max(u[0], v[0])) + u[3] + v[3] + abs((u[1] + v[1]) / 2 / h - 0.42), (u[1] + v[1]) / 2, sorted([u[2], v[2]]))
                         for a, u in enumerate(got) for v in got[a + 1:] if w * 0.22 < abs(u[2] - v[2]) < w * 0.75 and abs(u[1] - v[1]) < h * 0.14]
                if pairs and min(pairs)[0] < 1: eye = min(pairs)[1:]
            if level is not None and not eye and not y0 - 9 < level * H < y1 + 9: continue
            y, xs = eye or (h * 0.45 if level is None else level * H - y0, [w * 0.3] if side else [w * 0.27, w * 0.73])
            found.append((bool(eye), -t, c.sum(), (y0 + y, [x0 + x for x in xs], tone, bool(eye))))
    return max(found, key=lambda q: q[:3])[3] if found else None


def seen(f, side, p, level=None):
    """`face_of`, or where the person's `eyeat` says: [left x, right x, y, side x, side y] as read off the `faces` picture, from each tile's corner"""
    e = face_of(f, side, p.get('skin'), level); a = p.get('eyeat')
    if not a: return e
    z = tile(f); y, xs = (a[4], [a[3]]) if side else (a[2], a[:2]); y /= z; xs = [x / z for x in xs]
    if p.get('skin'): tone = np.array(hexed(p['skin']), float)
    else:                                                        # (the light warm pixels round the eyes)
        r = int(f.shape[0] * 0.07); q = f[max(0, int(y) - r // 2):int(y) + 2 * r, max(0, int(min(xs)) - (r if side else 0)):int(max(xs)) + (r if side else 0)].astype(float); q = q[q[..., 3] > 0][:, :3]
        q = q[(q[:, 0] >= q[:, 2]) & (q[:, 0] > np.percentile(q[:, 0], 45))]; tone = np.median(q, axis=0) if len(q) else np.array([246, 189, 148.])
    return (y, xs, tone, True)


tile = lambda f: min(256 / f.shape[1], 316 / f.shape[0])


def pinker(t):
    """a face drawn nearly white gets some of the game's own skin, so it does not read as cloth or bone"""
    t = np.asarray(t, float); return t if t[0] - t[2] >= 40 else t * 0.45 + np.array([250, 212, 184.]) * 0.55


def eyes(ps, at, p):
    """two dark eyes, two squares tall, where the drawing has them, with clean skin between. `eyes`: [row, left, right, side row, side column]
    (in the frame) sets them by hand; false leaves them out. `at` = for the front and the side: (row, columns, skin colour) in the small picture"""
    e = p.get('eyes')
    if e is False: return
    ink = (24, 20, 28, 255)
    for a, q, side in ((ps[0], at[0], False), (ps[2], at[1], True)):
        if q is None: print('  ! no face found' + (' from the side' if side else '') + ': give "eyeat" or "eyes": false'); continue
        r, cols, tone = q[:3]; tone = pinker(tone); skin = (*np.round(tone).astype(int), 255); r = int(round(r - 1))
        if side: xs = [max(int(np.where(a[r, :, 3] > 0)[0].min()) + 2, int(cols[0]))]
        else:
            mid = (cols[0] + cols[1] - 1) / 2; gap = 3 if cols[1] - cols[0] < 3.8 else 4 if cols[1] - cols[0] < 5.2 else 5
            x = int(round(mid - gap / 2)); xs = [x, x + gap]
        for y in (r, r + 1, r + 2):
            for x in (range(xs[0], xs[1] + 1) if not side else range(xs[0] - 1, xs[0] + 2)):
                # (under the eyes only dark spots are cleaned: a beard stays)
                if a[y, x, 3] and x not in (0, a.shape[1] - 1) and (y < r + 2 or lum(a[y, x]) < lum(tone) * 0.72): a[y, x] = skin
            if y == r + 2: break
            for x in xs: a[y, x] = ink


def strays(a):
    """a lone pixel hanging outside goes; a hole one pixel wide inside is filled"""
    h, w = a.shape[:2]
    for y in range(h):
        for x in range(w):
            nb = [(y + j, x + i) for j in (-1, 0, 1) for i in (-1, 0, 1) if (j or i) and 0 <= y + j < h and 0 <= x + i < w]
            on = [q for q in nb if a[q][3]]
            if a[y, x, 3] and len(on) <= 1: a[y, x] = 0
            four = [q for q in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)) if 0 <= q[0] < h and 0 <= q[1] < w]
            if not a[y, x, 3] and len(four) == 4 and all(a[q][3] for q in four): a[y, x] = a[min(four, key=lambda q: lum(a[q]))]
    return a


# ------------------------------------------------------------------ the walk
def move(o, a, ys, xs, dy, dx, only=None):
    """copy the opaque pixels of a[ys, xs] to o, moved"""
    H, W = o.shape[:2]
    for y in ys:
        for x in xs:
            if 0 <= y < H and 0 <= x < W and a[y, x, 3] and 0 <= y + dy < H and 0 <= x + dx < W: o[y + dy, x + dx] = a[y, x]


def upright(a, kind, L, flip):
    """a down or up step: the whole body one lower, one foot forward (to row 31), the other lifted. The arms do not swing.
    `flip` = the other foot"""
    if flip: return upright(a[:, ::-1], kind, L, False)[:, ::-1]
    H, W = a.shape[:2]; o = np.zeros_like(a); top = FLOOR - L + 1; k = a[..., 3] > 0
    cols = np.where(k[FLOOR - 1:FLOOR + 1].any(0))[0]  # (between the feet: a cape or a bag beside the legs does not count)
    mid = (cols.min() + cols.max() + 1) // 2 if len(cols) else W // 2
    move(o, a, range(0, top), range(W), 1, 0)
    if kind == 'robe':
        move(o, a, range(top, FLOOR + 1), range(0, mid), 1, 0)
        move(o, a, range(top, FLOOR), range(mid, W), 1, 0)
        for x in range(mid, W):                                   # (the lifted side of the hem ends one row higher, still edged)
            if k[FLOOR, x] and o[FLOOR, x, 3]: o[FLOOR, x] = a[FLOOR, x]
        return o
    move(o, a, range(top, FLOOR + 1), range(0, mid), 1, 0)          # the near foot
    lift = 2 if L >= 4 else 1
    move(o, a, range(top + 1 + lift, FLOOR + 1), range(mid, W), -lift, 0) if L > lift + 1 else move(o, a, range(top, FLOOR), range(mid, W), 1, 0)
    if L > lift + 1:                                             # (the row just under the body stays joined to the lifted leg)
        for x in range(mid, W):
            if a[top, x, 3] and not o[top + 1, x, 3]: o[top + 1, x] = a[top, x]
    return o


def sideways(a, kind, L, second):
    H, W = a.shape[:2]; o = np.zeros_like(a); top = FLOOR - L + 1; k = a[..., 3] > 0
    if kind == 'robe':
        move(o, a, range(0, top), range(W), 1, 0)
        move(o, a, range(top + 1, FLOOR + 1), range(W), 0, 0)
        cols = np.where(k[FLOOR - 1])[0]
        if len(cols):                                             # (the hem reaches one pixel forward, then one back)
            row = [FLOOR, FLOOR - 1]; d = -1 if not second else 1; x = cols.min() if d < 0 else cols.max()
            for y in row:
                c = np.where(o[y, :, 3] > 0)[0]
                if len(c):
                    e = c.min() if d < 0 else c.max()
                    if 0 <= e + d < W: o[y, e + d] = o[y, e]; o[y, e] = o[y, e - d] if o[y, e - d, 3] else o[y, e]
        return o
    leg = np.zeros_like(a); move(leg, a, range(top + 1, FLOOR + 1), range(W), 0, 0)
    pal = np.unique(a[k][:, :3], axis=0)
    far = leg.copy()
    for y, x in zip(*np.where(far[..., 3] > 0)):                  # the far leg is a shade darker, in the person's own colours
        c = far[y, x, :3].astype(float); t = c * 0.68
        far[y, x, :3] = min((p for p in pal if lum(p) <= lum(c)), key=lambda p: dist(p.astype(float), t))
    def put(src, dx, lift):
        for y in range(H):
            for x in range(W):
                if not src[y, x, 3]: continue
                # (the leg slants: nothing at the hip, all of dx at the foot)
                s = int(round(dx * min(1, (y - top + 1) / max(1, L - 1)))); yy = y - (lift if y > FLOOR - 2 else 0)
                if 0 <= x + s < W: o[yy, x + s] = src[y, x]
    r = 2 if kind == 'legs' else 1
    if not second: put(far, r + 0, 0); put(leg, -r, 0)
    else: put(far, -r, 0); put(leg, r, 0)
    move(o, a, range(0, top), range(W), 1, 0)
    return o


def nine(poses, p):
    kind = p.get('legs', 'legs'); L = p.get('leg') or {'legs': 5, 'skirt': 4, 'robe': 3}[kind]
    f, b, s = poses; Ls = p.get('legside') or L
    return [f, b, s, upright(f, kind, L, False), upright(f, kind, L, True), upright(b, kind, L, False), upright(b, kind, L, True), sideways(s, kind, Ls, False), sideways(s, kind, Ls, True)]


def place(a, W):
    o = np.zeros((32, W, 4), np.uint8); h, w = a.shape[:2]
    # (centred on the feet, so the walk does not drift, as far as the frame allows)
    cols = np.where((a[-3:, :, 3] > 0).any(0))[0]; c = (cols.min() + cols.max() + 1) / 2 if len(cols) else w / 2
    x = int(round(W / 2 - (c + w / 2) / 2)); x = max(0, min(W - w, x))
    o[FLOOR + 1 - h:FLOOR + 1, x:x + w] = a
    return o


def trim(a):
    ys, xs = np.where(a[..., 3] > 0)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def make(folder, person, out):
    """person: {id, legs: legs|skirt|robe, leg: rows of leg that step, colours: ['#...']; and, to mend one that came out poor:
    tall: rows of the standing figure (22), stout: how much wider than drawn (1), wide: true for a frame of 32, chin + head: see `shrink`,
    skin: '#...' for a dark skin, eyeat: see `seen` (where the eyes are drawn), eyes: see `eyes`, legside: `leg` from the side, dots: {pose: [[column, row, '#...' or null]]}}"""
    figs = []; p = person
    for pose in ('front', 'back', 'side'):
        f = os.path.join(folder, f"{p['id']}.{pose}.png")
        if not os.path.exists(f): print('! a pose is missing:', p['id'], pose); return
        figs.append(np.array(Image.open(f).convert('RGBA')))
    d, sure = exact(figs, int(np.median([dot_of(f) for f in figs]))); figs = [peel(f, d) for f in figs]
    W = 32 if p.get('wide') else 16; tab = tables(figs)
    tall = p.get('tall', 22); chin, head = p.get('chin', 0.5), p.get('head', 0.5); ps = []; at = []; full = max(f.shape[0] for f in figs)
    for i, f in enumerate(figs):
        # (all poses at one scale; a figure is never thinner than the game's people)
        h = max(tall - 1, int(round(tall * f.shape[0] / full))); w = (f.shape[1] / f.shape[0]) * (h - 2) * p.get('stout', 1) + 2
        w = int(round(min(W, max(w, 11 if i == 2 else 13)))); q = shrink(f, tab, w - 2, h - 2, chin, head)
        q = edge(strays(q)); ys, xs = np.where(q[..., 3] > 0); y0, x0 = ys.min(), xs.min()
        if i != 1:
            e = seen(f, i == 2, p, at[0][4] if i == 2 and at[0] else None); lev = e and e[0] / f.shape[0]
            if e: ye = rows_of(f.shape[0], h - 2, chin, head); e = (np.interp(e[0], ye, range(h - 1)) + 1 - y0, [c / f.shape[1] * (w - 2) + 1 - x0 for c in e[1]], *e[2:], lev)
            at.append(e)
        ps.append(q[y0:ys.max() + 1, x0:xs.max() + 1])
    eyes(ps, at, p) if not isinstance(p.get('eyes'), list) else None
    pal = palette(ps, 15, p.get('colours', []), [(24, 20, 28)] + [np.round(pinker(e[2])) for e in at if e][:1]); ps = [paint(q, pal) for q in ps]
    ps = [place(q, W) for q in ps]; dark = min((tuple(int(v) for v in c) for c in pal), key=lum)
    if isinstance(p.get('eyes'), list):
        r, xl, xr, rs, xs = p['eyes']
        for a, y, x in ((ps[0], r, xl), (ps[0], r, xr), (ps[2], rs, xs)): a[y:y + 2, x] = (*dark, 255)
    for pose, dots in p.get('dots', {}).items():                 # (touching up by hand: [column, row, "#colour" or null], in the frame)
        for x, y, c in dots: ps[('front', 'back', 'side').index(pose)][y, x] = (*hexed(c), 255) if c else (0, 0, 0, 0)
    fr = nine(ps, p); sh = np.concatenate(fr, 1); save(sh, out)
    n = len(np.unique(sh[sh[..., 3] > 0][:, :3], axis=0))
    print(f"{p['id']:<16}drawn at {d:.1f} px a dot, {max(f.shape[0] for f in figs) // 8 + 2} tall; {sh.shape[1]}x32, {n} colours{'  ! TOO MANY' if n > 15 else ''}")


def save(sh, out):
    k = sh[..., 3] > 0; pal, inv = np.unique(sh[k][:, :3], axis=0, return_inverse=True)
    ix = np.zeros(sh.shape[:2], np.uint8); ix[k] = np.ravel(inv) + 1
    im = Image.fromarray(ix, 'P'); im.putpalette([255, 0, 255] + pal.reshape(-1).tolist() + [0] * (768 - 3 - 3 * len(pal)))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    im.save(out, transparency=0, optimize=False)


# ------------------------------------------------------------------ looking
def cells(f):
    s = Image.open(f).convert('RGBA'); w = 32 if s.width == 288 else (48 if s.height == 48 else 16)
    return [s.crop((i * w, 0, i * w + w, s.height)) for i in range(min(9, s.width // w))]


def grass(w, h):
    im = Image.new('RGBA', (w, h), (112, 192, 112)); px = im.load()
    for y in range(h):
        for x in range(w):
            if (x * 7 + y * 13) % 31 == 0 or ((x // 2 + y // 3) % 9 == 0 and (x + y) % 5 == 0): px[x, y] = (88, 168, 96)
    return im


def look(out, files, k=8, real=('cooltrainer_m', 'beauty')):
    """a row of three standing poses each, enlarged; under it every sheet's nine frames at twice size; the real people last"""
    files = [*files, *(os.path.join(PEOPLE, r + '.png') for r in real)]
    per = 3; rows = -(-len(files) // per); cw = 56
    a = grass(cw * per + 4, rows * 36)
    for i, f in enumerate(files):
        c = cells(f); x0, y0 = (i % per) * cw + 2, (i // per) * 36 + 2
        for j in range(3): a.alpha_composite(c[j], (max(0, x0 + j * 18 + 8 - c[j].width // 2), y0))
    a = a.resize((a.width * k, a.height * k), 0)
    b = grass(9 * 18 * 2 + 12, 34 * -(-len(files) // 2))
    for i, f in enumerate(files):
        for j, c in enumerate(cells(f)): b.alpha_composite(c, (max(0, (i % 2) * 168 + j * 18 + 10 - c.width // 2), (i // 2) * 34 + 1))
    b = b.resize((b.width * 4, b.height * 4), 0)
    im = Image.new('RGB', (max(a.width, b.width), a.height + b.height + 8), 'white')
    im.paste(a.convert('RGB'), (0, 0)); im.paste(b.convert('RGB'), (0, a.height + 8)); im.save(out)


def faces(out, folder, ids):
    """the big drawings with a ring where the code sees the eyes (red: a guess); if a ring is wrong, give that person `eyeat`"""
    im = Image.new('RGB', (520 * min(3, len(ids)), 320 * -(-len(ids) // 3)), (90, 160, 90)); g = ImageDraw.Draw(im)
    for k, i in enumerate(ids):
        q = os.path.join(folder, i + '.person.json'); p = json.load(open(q, encoding='utf8')) if os.path.exists(q) else {}
        figs = [np.array(Image.open(os.path.join(folder, f'{i}.{o}.png')).convert('RGBA')) for o in ('front', 'back', 'side')]
        d = exact(figs, int(np.median([dot_of(f) for f in figs])))[0]; e = None
        for j, a in enumerate((figs[0], figs[2])):
            a = peel(a, d); e = seen(a, j == 1, p, e[0] / H if j and e else None); H = a.shape[0]
            q = Image.fromarray(a); z = tile(a); q = q.resize((int(q.width * z), int(q.height * z)), 0)
            x, y = k % 3 * 520 + j * 260, k // 3 * 320; im.paste(q, (x, y), q)
            for c in (e[1] if e else []): g.ellipse((x + c * z - 6, y + e[0] * z - 6, x + c * z + 6, y + e[0] * z + 6), outline=(0, 0, 255) if e[3] else (255, 0, 0), width=2)
    im.save(out)


def zoom(out, files, k=14):
    """the three standing poses of a few sheets, very large, to judge faces and hands"""
    im = grass(3 * 34 * 2 if any(cells(f)[0].width > 16 for f in files) else 104, 26 * -(-len(files) // 2)); w = im.width // 2
    for n, f in enumerate(files):
        for j, c in enumerate(cells(f)[:3]): im.alpha_composite(c.crop((0, 6, c.width, 32)), (n % 2 * w + 1 + j * (c.width + 1), n // 2 * 26))
    im.resize((im.width * k, im.height * k), 0).convert('RGB').save(out)


def steps(names, out):
    rows = []
    for n in names.split(','):
        n, kind, *L = n.split(':'); c = [np.asarray(q) for q in cells(os.path.join(PEOPLE, n + '.png'))]
        rows += [np.concatenate(c, 1), np.concatenate(nine(c[:3], {'legs': kind, 'leg': int(L[0]) if L else None}), 1)]
    g = grass(rows[0].shape[1], 32 * len(rows))
    for i, r in enumerate(rows): g.alpha_composite(Image.fromarray(r, 'RGBA'), (0, i * 32))
    g.resize((g.width * 8, g.height * 8), 0).convert('RGB').save(out)


def main(c, r):
    if c == 'sheet': make(r[0], json.load(open(r[1], encoding='utf8')), r[2])
    elif c == 'look': look(r[0], r[1:])
    elif c == 'zoom': zoom(r[0], r[1:])
    elif c == 'faces': faces(r[0], r[1], r[2:])
    elif c == 'steps': steps(r[0], r[1])
    else: print(__doc__)


if __name__ == '__main__': main(sys.argv[1], sys.argv[2:])
