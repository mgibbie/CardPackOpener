import paldea_inside as inside


def make(general):
    s = inside.room('League', inside.PALACE, 'slabs', 'wood')
    inside.more(s, ['door', 'long desk', 'gold BALL in the floor', 'pillar'])
    inside.put_all(s, ['window to the hills', 'sofa', 'chair', 'standing lamp', 'plant', 'counter', 'bookcase'])
    inside.stair(s, 'stairs up', True)
    return inside.end(s), 'the LEAGUE inside: lilac stone, violet panels, gold'
