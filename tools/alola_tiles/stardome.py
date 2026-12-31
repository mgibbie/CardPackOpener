"""AlolaStardome: the Hokulani Observatory's dome, with the telescope one could live in. Walls, floors and the rest are stargaze's."""
import stargaze


def make(general):
    s = stargaze.hall('Stardome', ('telescope one could live in', 'open dome with the stars', 'chart of stars', 'chart of other stars', 'desk with papers', 'bookcase', 'small telescope', 'door', 'stairs down'))
    return s, 'Dome of the observatory: the telescope stands on the dark place. ' + stargaze.WORDS
