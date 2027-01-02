import paldea_inside as inside


def make(general):
    s = inside.room('School', inside.SCHOOL, 'boards', 'wood')
    inside.more(s, ['door', 'green board', 'school desk', 'easel', 'easel with a view', 'computer', 'bed of the nurse', 'tank', 'case with the book', 'pillar', 'gold BALL in the floor'])
    inside.put_all(s, ['window to the hills', 'picture of flowers', 'map of the crater', 'board with the meals', 'bookcase', 'bookcase with things', 'kitchen', 'table with books', 'round table', 'chair', 'bed', 'desk with papers', 'counter', 'standing lamp', 'plant', 'stool'])
    inside.stair(s, 'stairs up', True)
    inside.stair(s, 'stairs down', False)
    return inside.end(s), 'the ACADEMY inside: cream walls, panels of cherry wood, boards, green carpets'
