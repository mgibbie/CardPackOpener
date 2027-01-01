# small painter for a plan: a field of letters, spans a row, trees in pairs. Writes the plan with one row a line.
import json, os
class Map:
    def __init__(s, w, h, base='.'): s.w, s.h = w, h; s.g = [[base] * w for _ in range(h)]
    def put(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.g[y][x] = c
    def row(s, y, x0, x1, c):
        for x in range(x0, x1 + 1): s.put(x, y, c)
    def rows(s, c, d):                       # {row: (x0, x1) or [(..), (..)]}
        for y, v in d.items():
            for a, b in ([v] if isinstance(v, tuple) else v): s.row(y, a, b, c)
    def text(s, x, y, rows):                 # a blank leaves the ground
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != ' ': s.put(x + i, y + j, c)
    def trees(s, c, d, on='.'):              # {top row: [left columns]}: 2 x 2 letters, only where all four are free
        for y, xs in d.items():
            for x in xs:
                q = [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)]
                q = [(a, b) for a, b in q if 0 <= a < s.w and 0 <= b < s.h]
                bad = [(a, b) for a, b in q if s.g[b][a] not in on]
                if bad: print('tree', x, y, 'on', [s.g[b][a] for a, b in bad]); continue
                for a, b in q: s.g[b][a] = c
    def save(s, path, plan):
        plan = dict(plan); plan['plan'] = [''.join(r) for r in s.g]
        out = ['{']
        keys = list(plan)
        for k in keys:
            v = plan[k]; end = ',' if k != keys[-1] else ''
            if isinstance(v, list) and v and k not in ('sheet', 'moves'):
                out.append(' %s: [' % json.dumps(k)); out += ['  %s%s' % (json.dumps(e, ensure_ascii=False), ',' if i < len(v) - 1 else '') for i, e in enumerate(v)]; out.append(' ]' + end)
            else: out.append(' %s: %s%s' % (json.dumps(k), json.dumps(v, ensure_ascii=False), end))
        out.append('}'); open(path, 'w', encoding='utf8', newline='\n').write('\n'.join(out) + '\n')
def st(what, x, y, **k): return dict(what=what, x=x, y=y, **k)
