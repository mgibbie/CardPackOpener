import paldea_inside as inside


def make(general):
    s = inside.room('Villa', inside.STONE, 'slabs', 'wood')
    inside.put_all(s, ['window to the sea', 'picture of the sea', 'picture of flowers', 'bookcase', 'sofa', 'round table', 'chair', 'case of BALLs', 'red rope', 'grand stairs', 'standing lamp', 'plant', 'desk with papers'])
    return inside.end(s), 'NEMONA\'s villa: white slabs, dark panels, a red carpet'
