import paldea_inside as inside


def make(general):
    s = inside.room('Shop')
    inside.more(s, ['shelves of boxes', 'more boxes', 'larder', 'long sandwich', 'rail with coats', 'tall mirror'])
    inside.put_all(s, ['window to the hills', 'picture of flowers', 'board with the meals', 'counter', 'round table', 'chair', 'stool', 'standing lamp', 'plant', 'case of BALLs', 'table laid for two'])
    return inside.end(s), 'the shops of the towns: boxes to the ceiling, hams and bread, coats and mirrors'
