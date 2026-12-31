"""GalarHoneycalm: the HONEYCALM SEA, still and green as glass, and HONEYCALM ISLAND: six islets round a seventh with shallows between them, beds
of flowers, and the great round tree with honey running down it."""
from build import Layer
from galar_isle import beach_stones, isle, soft_lawn
from galar_seas import BLOOM_COLOURS, blooms, CALM, deep, honey_tree, ragged, stacks, swimmers
from galar_things import dens, DEN_COLOURS


def make(general):
    s = isle('Honeycalm', {'calm': CALM, 'bloom': BLOOM_COLOURS, 'den': DEN_COLOURS}, general, wade='x')
    blooms(s, 'YnVh')
    deep(s, 'j', 'calm', 'water as still as glass')
    s.letters['j']['joins'] = s.letters['j'].get('joins', '') + '~xb'          # it runs up to the shallows without a rim
    dens(s, ('lawn', 'sand'), lights=('',))
    s.thing('honey tree', [Layer(honey_tree(), 'leaf')], 6, on=True, note='the great tree that drips with honey; its upper six rows are over the player')
    stacks(s, ('tall rock', 'needle'))
    swimmers(s)
    ragged(s, 'YnVh')
    beach_stones(s)
    soft_lawn(s)
    return s, 'HONEYCALM SEA and ISLAND. `j` the still green water inside p, `x` shallows one wades through on foot (between the islets), beds of flowers Y yellow, n violet, V red, h white.'
