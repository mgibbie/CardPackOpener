import paldea_inside as inside
import ransei_inside as rooms


def make(general):
    s = rooms.room('Homes')
    rooms.props(s, 'low table', 'hearth with bowls', 'hearth', 'blue futon', 'red futon', 'red cushion', 'blue cushion', 'paper lamp', 'paper screen', "healer's desk", 'cogs', 'sacks', 'helmet on a stand', 'heap of hay', 'ladder', 'bath', 'two curtains',
                'line on the floor', 'glass oven', 'shelf of flutes', 'rice pots', 'door', 'spears')
    inside.put_all(s, ['bookcase with things', 'counter', 'plant', 'case of BALLs'])
    return inside.end(s), 'homes and lodges: straw mats, dark posts, paper lamps, hearths'
