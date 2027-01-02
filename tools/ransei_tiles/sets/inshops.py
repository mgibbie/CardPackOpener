import paldea_inside as inside
import ransei_inside as rooms


def make(general):
    s = rooms.room('Shops', rooms.SHOP, 'boards', 'wood')
    rooms.props(s, 'great sack', 'sacks', 'strongbox', 'scales', 'furnace', 'anvil', 'great rice ball', 'rice pots', 'paper lamp', 'red cushion', 'low table')
    inside.put_all(s, ['counter', 'bookcase with things', 'plant', 'stool', 'case of BALLs'])
    inside.more(s, ['shelves of boxes', 'more boxes', 'larder'])
    return inside.end(s), 'what every kingdom has: a shop, a bank, a smith, PONIGIRI'
