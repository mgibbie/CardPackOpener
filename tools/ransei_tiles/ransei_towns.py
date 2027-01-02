"""What every castle town of RANSEI begins with, and every battlefield: the land in the kingdom's colours, its keep, walls and gatehouse, houses under its roofs.
A file of sets/ adds what only its kingdom has."""
import hisui_plants as plants
import paldea_city as city
import paldea_kita as kita
import ransei
import ransei_castle as castles
import ransei_keeps as keeps
import ransei_themes as themes

SMALL = ('stone lantern', 'bench', 'sign', 'bush', 'crate')


def town(name, general, tree, banks=None, homes=('.wdw.',), shops=('ooDw',), small=SMALL, more=(), squeeze=3, stones=(0, 1, 2), fit=None, water=True, tail='', theme=None, well=True, before=None, walls=False):
    """The set `name`. `before`: letters and wide things, before the keep; `fit`: what comes between the houses and the small things (functions of the set);
    `banks`: more banks than `castle` and `house`; `walls`: the rampart and the gatehouse too, which else stand on the set of the battlefield"""
    t = theme or themes.T[name]
    s = ransei.kingdom(name + tail, t, tree, general, {'castle': keeps.KEEPS[name][1], 'house': themes.ROOF[name], **(banks or {})}, water=water)
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')
    if before:
        before(s)
    keeps.put(s, name)
    s.squeeze(squeeze)
    if walls:
        castles.put_rampart(s)
        castles.put_gatehouse(s)
    for k, bays in enumerate(homes):
        castles.houses.put(s, ('house', 'long house', 'small house')[k], bays, bank='house')
    for bays in shops:
        castles.houses.put(s, 'shop', bays, bank='house')
    s.squeeze(squeeze)
    castles.put(s, 'banner', *(('well',) if well else ()))
    if fit:
        fit(s)
    kita.put(s, *small, *more)
    plants.boulders(s, stones)
    return s


def field(name, general, tree, banks=None, small=('sign', 'bush', 'crate'), fit=None, water=False, rocks=False, stones=(0, 1, 2), squeeze=3, before=None, theme=None, gate=True):
    """The court and the battlefield of a castle: its keep and its walls, the gatehouse, the inner hall with the lord's door, the kingdom's own trial"""
    s = ransei.kingdom(name + 'Field', theme or themes.T[name], tree, general, {'castle': keeps.KEEPS[name][1], **(banks or {})}, water=water, rocks=rocks)
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')
    if before:
        before(s)
    castles.put_rampart(s)
    keeps.put(s, name)
    s.squeeze(squeeze)
    castles.put_hall(s)
    if gate:
        castles.put_gatehouse(s)
    city.put_steps_out(s, 4, 'sand')
    s.squeeze(squeeze)
    castles.put(s, 'banner')
    if fit:
        fit(s)
    kita.put(s, *small)
    plants.boulders(s, stones)
    return s
