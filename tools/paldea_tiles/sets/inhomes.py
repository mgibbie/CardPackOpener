import paldea_inside as inside


def make(general):
    s = inside.room('Homes')
    inside.put_all(s, ['window to the sea', 'window to the hills', 'picture of the sea', 'picture of flowers', 'map of the crater', 'board with the meals', 'fishing net', 'bookcase', 'kitchen', 'coffee engine',
                       'table laid for two', 'table with books', 'round table', 'chair', 'bed', 'red bed', 'desk with a telephone', 'telescope', 'counter', 'standing lamp', 'plant', 'stool'])
    inside.stair(s, 'stairs up', True)
    inside.stair(s, 'stairs down', False)
    return inside.end(s), 'homes and small shops: white walls with painted tiles, floors of fired clay'
