"""Stamps put together from tiles that other stamps of the set have: they cost neither a piece nor a metatile. A plan must not do this itself
with the tiles' numbers, which change with every build."""


def cut(s, name, rows, doors=(), top=0, solid=None, **more):
    """each row a (stamp, row, columns) or a list of such parts, from left to right; None for a tile left bare. The first `top` rows are
    walked behind, the rest is solid, the doors too (they open when walked into). `solid`: another pattern of its own"""
    ids = []
    for row in rows:
        ids.append([])
        for part in row if isinstance(row, list) else [row]:
            ids[-1] += [None] if part is None else [s.things[part[0]]['ids'][part[1]][x] for x in part[2]]
    t = {'ids': ids, 'solid': solid or [[0 if y < top or i is None else 1 for i in r] for y, r in enumerate(ids)], **more}
    if len(doors) == 1:
        t['door'] = list(doors[0])
    elif doors:
        t['doors'] = [list(d) for d in doors]
    s.things[name] = t


def shut(s, name, rows, top=0):
    """a house of a back row: solid, without a door"""
    cut(s, name + ', shut behind', rows, top=top)


def same(s, name, of, **change):
    """a stamp once more under another name, with something about it changed"""
    s.things[name] = {**{k: v for k, v in s.things[of].items() if k not in ('door', 'doors')}, **change}
    s.things[name]['ids'] = [list(r) for r in s.things[of]['ids']]
