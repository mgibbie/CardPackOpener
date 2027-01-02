import paldea_inside as inside
import ransei_inside as rooms


def make(general):
    s = rooms.room('Gardens')
    rooms.props(s, 'low table', 'hearth', 'blue futon', 'green futon', 'red cushion', 'blue cushion', 'paper lamp', "healer's desk", 'flower pots', 'more flower pots', 'plan of the maze', 'pages on a string', 'table of seedlings', 'table with pears',
                'pile of tickets', 'table with a lute', 'great pan', 'heap of cotton', 'cotton with eyes', 'glass in the floor', 'ship on its stocks', 'hand wheel', 'chart of the dykes', 'ladder', 'door', 'rice pots')
    inside.put_all(s, ['fishing net', 'bookcase', 'plant', 'chair', 'case of BALLs'])
    return inside.end(s), 'homes of GREENLEAF, FONTAINE and the coast between: flowers, pages, nets, a ship'
