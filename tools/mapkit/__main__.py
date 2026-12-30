"""python -B tools/mapkit <command>: see README.md"""
import argparse
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

import gamedata  # noqa: E402
from ground import Ground  # noqa: E402

LIKE = {('emerald', 'town'): 'OldaleTown', ('emerald', 'city'): 'PetalburgCity', ('emerald', 'route'): 'Route102', ('emerald', 'wild place'): 'PetalburgWoods', ('emerald', 'cave'): 'GraniteCave_1F',
        ('firered', 'town'): 'PalletTown', ('firered', 'city'): 'PewterCity', ('firered', 'route'): 'Route2', ('firered', 'wild place'): 'ViridianForest', ('firered', 'cave'): 'MtMoon_1F'}


def save_picture(im, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    im.save(path)
    print('picture', path)


def view_points(m, ends=(), step=8):
    """places every few steps along the way through a map, or spread over its ground when it has no way through"""
    import style
    g = Ground(m)
    way = style.main_way(g, [cells for _, cells in ends])
    corners = [(x, y) for y in (4, g.h - 5) for x in (7, g.w - 8)] if g.w > 20 and g.h > 14 else []        # where towns thin out
    if way:
        return way[::step] + ([way[-1]] if (len(way) - 1) % step else []) + corners
    ground = {(x, y) for y in range(g.h) for x in range(g.w) if g.walk[y, x] and g.reach[y, x]}
    out = []
    for y in range(5, max(6, g.h), 9):
        for x in range(7, max(8, g.w), 13):
            near = min(ground, key=lambda c: abs(c[0] - x) + abs(c[1] - y), default=None)
            if near and near not in out:
                out.append(near)
    return out


def region(a):
    import region as world
    r = world.run(a.region, only=a.only, so_far=a.so_far, write=not a.dry)
    print(r.text())
    for name, im in r.pictures(a.scale) if a.out else ():
        save_picture(im, os.path.join(a.out, name + '.png'))
    if a.maps:
        print('%d maps in %s' % (r.write_maps(a.maps), a.maps))
    return 1 if r.fails else 0


def windows(a):
    import picture
    gamedata.more_folders += [os.path.abspath(f) for f in a.beside]
    m = gamedata.Map(a.map)
    places = [tuple(map(int, p.split(','))) for p in a.at] or view_points(m)
    save_picture(picture.windows(m, Ground(m).things, places), a.out)


def lay(a):
    import checks
    import plan
    gamedata.more_folders += [os.path.abspath(f) for f in a.beside]
    p = plan.read(a.plan)
    built = plan.Built(p, not a.rules_only)
    report = checks.check(built.game_map, p.kind, p, built.notes)
    print(report.text())
    os.makedirs(a.out, exist_ok=True)
    for path in built.write(a.out):
        print('wrote', path)
    like = p.d.get('like') or LIKE.get((p.game, p.kind))
    other = gamedata.Map(like) if like and not a.alone else None
    save_picture(report.picture(other), os.path.join(a.out, p.name + '.png'))
    if a.windows:
        import picture
        g = Ground(built.game_map)
        save_picture(picture.windows(built.game_map, g.things, view_points(built.game_map, checks._ends(g, p))), os.path.join(a.out, p.name + '_windows.png'))
    with open(os.path.join(a.out, p.name + '.txt'), 'w', encoding='utf8', newline='\n') as f:
        f.write(report.text() + '\n')
    return 1 if report.fails else 0


def examples(a):
    """lays every plan of examples/ again: the maps into laid/, a small picture beside each plan"""
    import checks
    import plan
    home = os.path.join(HERE, 'examples')
    names = sorted(f[:-5] for f in os.listdir(home) if f.endswith('.json'))
    bad = 0
    for name in names:
        p = plan.read(os.path.join(home, name + '.json'))
        built = plan.Built(p)
        report = checks.check(built.game_map, p.kind, p, built.notes)
        built.write(os.path.join(a.out or home, 'laid'))
        if not a.no_pictures:
            built.game_map.draw().quantize(255).save(os.path.join(a.out or home, name + '.png'), optimize=True)
        print('%-24s %s, %d fails, %d looks, %d style lines broken' % (name, report.verdict, len(report.fails), len(report.looks), len(report.style)))
        bad += bool(report.fails)
    return 1 if bad else 0


def check(a):
    import checks
    import style
    gamedata.more_folders += [os.path.abspath(f) for f in a.beside]
    m = gamedata.Map(a.map)
    r = checks.check(m, a.kind or ('house' if m.primary != gamedata.GENERAL else style.kind_of(m, 0)))
    print(r.text())
    if a.out:
        save_picture(r.picture(), a.out)


def relay(a):
    import learn
    import relay as exam
    names = a.maps or learn.real_maps(a.game)
    votes = None
    if not a.rules_only:
        print('learning from the %s maps, each one tested without its own word ...' % a.game, flush=True)
        votes = exam.LeftOut(learn.gather(a.game), learn.Pairs.gather(learn.real_maps(a.game)))
    for how in ('given', 'auto'):
        for learned in (None, votes) if votes else (None,):
            total, hit, wrong, rows = exam.compare(names, how, learned, a.steps)
            print('\nheights %s, %s: %.1f%% of %d tiles the same' % ({'given': 'read from the map\'s own rock', 'auto': 'counted by the kit'}[how],
                                                                'with learned neighbours' if learned else 'by the rules alone', 100 * sum(hit.values()) / max(1, sum(total.values())), sum(total.values())))
            print('  ' + '  '.join('%s %d/%d' % (c, hit[c], n) for c, n in total.most_common()))
            if len(rows) <= 30:
                print('  ' + '  '.join('%s %.1f (letters for %.0f%%)' % (n, 100 * k, 100 * t) for n, t, k in rows))
            if a.wrong:
                for (c, mine, real), n in wrong.most_common(a.wrong):
                    print('  "%s" laid %d, real %d: %d' % (c, mine, real, n))


def learn_all(a):
    import learn
    import stamps
    import style
    for game in [a.game] if a.game else list(gamedata.REGION):
        path, maps, near, pairs = learn.save(game)
        print('%s: %d maps, %d neighbours, %d pairs, %d bytes' % (os.path.basename(path), maps, near, pairs, os.path.getsize(path)), flush=True)
        rooms = learn.save_rooms(game)
        if rooms:
            print('%s: %d rooms, %d pairs' % (os.path.basename(rooms[0]), rooms[1], rooms[3]), flush=True)
    print('stamps.json:', stamps.save(), flush=True)
    _, broken = style.calibrate()
    print('style.json: lines broken by the real maps')
    for k, v in broken.items():
        print('  %-20s %s' % (k, v))


def stamps_list(a):
    import stamps
    from sheets import Sheet
    sheet = Sheet(a.game, 'gTileset_' + a.secondary)
    known = stamps.of_sheet(sheet)
    for name, s in sorted(known.items()):
        print('%-34s %dx%d%s' % (name, len(s['ids'][0]), len(s['ids']), '  door %d,%d' % tuple(s['door']) if s.get('door') else ''))
    if a.out:
        save_picture(stamps.contact_sheet(a.game, None, 'gTileset_' + a.secondary, own=known, primary=sheet.primary), a.out)


def letters(a):
    from sheets import Sheet
    s = Sheet(a.game, 'gTileset_' + a.secondary, a.colour)
    for c, rule in sorted(s.letters.items()):
        print('  %s  %-22s %s%s' % (c, rule.get('name') or 'its own, see the picture', 'blocks  ' if rule.get('solid') else '', next((k for k in ('trees', 'narrow', 'rock', 'pair', 'mask', 'ledge', 'blob', 'carpet', 'fill') if k in rule), '')))
    if a.out:
        import picture
        picture.legend(s, a.colour).save(a.out)
        print('picture', a.out)


def beside(a):
    import learn
    from sheets import Sheet
    own, s = 'gTileset_' + a.secondary, Sheet(a.game, 'gTileset_' + a.secondary)
    pairs = learn.load(a.game, s.primary)[1]
    say = lambda i: '%d%s' % (i, '' if s.read(i) == '?' else '"%s"' % s.read(i))
    seen = [p for p in pairs.seen if p[0] in ('', own)]
    for word, found in (('left of', [i for _, w, i, j in seen if w == 'e' and j == a.tile]), ('right of', [j for _, w, i, j in seen if w == 'e' and i == a.tile]),
                        ('above', [i for _, w, i, j in seen if w == 's' and j == a.tile]), ('below', [j for _, w, i, j in seen if w == 's' and i == a.tile])):
        print('%s %s: %s' % (word, say(a.tile), ' '.join(say(i) for i in sorted(found)) or 'nothing'))


def show(a):
    import picture
    if a.what == 'tiles':
        im = picture.sheet('gTileset_' + a.primary, 'gTileset_' + (a.name or 'Petalburg'), a.game, a.name is not None)
    else:
        gamedata.more_folders += [os.path.abspath(f) for f in a.beside]
        m = gamedata.Map(a.name)
        im = picture.numbered(m, *a.box) if a.box else m.draw()
    save_picture(picture.fit(im), a.out)


def main():
    games = list(gamedata.REGION)
    top = argparse.ArgumentParser(prog='python -B tools/mapkit', description='Lays GBA-style maps from a plan in letters.')
    subs = top.add_subparsers(dest='command', required=True)

    def command(name, run, about):
        c = subs.add_parser(name, help=about, description=about)
        c.add_argument('--overlay', action='append', default=[], metavar='FOLDER', help='a folder like overworld/data that is looked at before it (several: say it again; or MAPKIT_OVERLAY)')
        c.set_defaults(run=run)
        return c
    c = command('lay', lay, 'plan in; layout, map, report and picture out')
    c.add_argument('plan')
    c.add_argument('out', help='a folder for what comes out (never the game\'s own data)')
    c.add_argument('--beside', nargs='*', default=[], help='folders with maps laid earlier, so exits can be held against them')
    c.add_argument('--rules-only', action='store_true', help='without the learned neighbours')
    c.add_argument('--alone', action='store_true', help='the picture without the real map')
    c.add_argument('--windows', action='store_true', help='also a picture of the game\'s screen at every eighth step of the way, and its four corners')
    c = command('examples', examples, 'lays the plans of examples/ again; run it after a table or a plan changes')
    c.add_argument('--out', help='another folder than examples/ itself')
    c.add_argument('--no-pictures', action='store_true')
    c = command('region', region, 'lays every plan of tools/regions/<REGION>/ground/plans and checks the world as one: joins, edges, doors, what is missing')
    c.add_argument('region', help='such as KALOS: a folder of tools/regions, or a path to one')
    c.add_argument('--out', help='where the pictures go (region.png, seams/); without it none are made')
    c.add_argument('--maps', metavar='FOLDER', help='also writes them there as the game reads them, joins and doors linked, to try them in it')
    c.add_argument('--only', nargs='*', default=[], metavar='MAP', help='only these maps, with their joins and doors')
    c.add_argument('--so-far', action='store_true', help='work in progress: a map without a plan is listed, not failed')
    c.add_argument('--dry', action='store_true', help='do not write ground/layouts')
    c.add_argument('--scale', type=int, default=4, help='pixels for a tile in the picture of the region')
    c = command('windows', windows, 'the game\'s screen (15 by 10 tiles) at places of a map: every eighth step of the way, or --at')
    c.add_argument('map')
    c.add_argument('--at', nargs='*', default=[], metavar='X,Y')
    c.add_argument('--beside', nargs='*', default=[])
    c.add_argument('--out', required=True)
    c = command('check', check, 'the checks on a map that exists')
    c.add_argument('map', help='such as Route102')
    c.add_argument('--kind')
    c.add_argument('--beside', nargs='*', default=[])
    c.add_argument('--out', help='a picture with the places ringed')
    c = command('relay', relay, 'turns real maps into letters, lays them again, counts the tiles that come out the same')
    c.add_argument('game', choices=games)
    c.add_argument('maps', nargs='*')
    c.add_argument('--rules-only', action='store_true')
    c.add_argument('--steps', type=int, default=2)
    c.add_argument('--wrong', type=int, default=0, help='list this many of the commonest mistakes')
    c = command('learn', learn_all, 'makes learned/ again from the game\'s maps; run it after a table changes')
    c.add_argument('game', nargs='?', choices=games)
    c = command('stamps', stamps_list, 'the stamps a sheet has')
    c.add_argument('game', choices=games)
    c.add_argument('secondary')
    c.add_argument('--out', help='a picture of them')
    c = command('letters', letters, 'the letters a sheet has')
    c.add_argument('game', choices=games)
    c.add_argument('secondary')
    c.add_argument('--colour')
    c.add_argument('--out', help='draw a patch of every letter')
    c = command('beside', beside, 'what the real maps have on the four sides of a tile, each with its letter')
    c.add_argument('game', choices=games)
    c.add_argument('secondary')
    c.add_argument('tile', type=int)
    c = command('show', show, 'a picture: "map Route102", "tiles Mauville" (a secondary set with its numbers) or "tiles" (General)')
    c.add_argument('what', choices=('map', 'tiles'))
    c.add_argument('name', nargs='?')
    c.add_argument('--game', choices=games, default='emerald')
    c.add_argument('--primary', default='General', help='the primary set of the tiles: General, or Building for rooms')
    c.add_argument('--box', type=int, nargs=4, metavar=('X0', 'Y0', 'X1', 'Y1'), help='a crop with every tile\'s number')
    c.add_argument('--beside', nargs='*', default=[])
    c.add_argument('--out', required=True)
    a = top.parse_args()
    try:
        if a.overlay:
            gamedata.overlay(a.overlay)
        sys.exit(a.run(a) or 0)
    except (ValueError, FileNotFoundError) as e:
        sys.exit('mapkit: %s' % e)


if __name__ == '__main__':
    main()
