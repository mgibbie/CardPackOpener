import paldea_inside as inside


def make(general):
    s = inside.room('Gym', inside.STEEL, 'slabs', 'steel')
    inside.more(s, ['door', 'gold BALL in the floor', 'pillar', 'tall mirror', 'computer'])
    inside.put_all(s, ['dead screen', 'window to the hills', 'counter', 'sofa', 'plant', 'standing lamp', 'round table', 'chair'])
    return inside.end(s), 'the hall that every GYM of PALDEA has: steel, a screen, a BALL in the floor'
