"""AlolaHeaheaEast: the offices, the laboratory for other skies and the hotel by its lagoon: the streets of AlolaHeahea without harbour and shops."""
import heahea


def make(general):
    s, note = heahea.make(general, 'gTileset_AlolaHeaheaEast', heahea.WEST)
    return s, note + ' W is the lagoon and every pool (surfing water). The hotel is seven wide and eleven high; a wing of it stands on either side.'
