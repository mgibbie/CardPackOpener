"""KalosCenter: Hoenn's Pokemon Center as it is, with a curtain for the fitting rooms and shelves for its shop. Its own tiles keep their numbers."""
import furniture as f
from build import extend


def make(general):
    del general
    s = extend('gTileset_KalosCenter', 'pokemon_center', {12: ('gear', f.GEAR_COLOURS)}, of='gTileset_Building', keep='gTileset_PokemonCenter')
    wall = (523, 531, 544)
    s.stand('fitting room', f.curtain(), 'gear', wall, 1)
    s.stand('shelves of goods', f.rack_of_goods(), 'gear', wall)
    return s, ("Hoenn's PokemonCenter set whole (its letters and things, the same tile numbers) with a fitting room's curtain and shelves of goods for the wall behind the shop "
               'counter. The room narrows at the corners: c in the row under both ends of the wall and in both corners of the last row.')
