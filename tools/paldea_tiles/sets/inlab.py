import paldea_inside as inside


def make(general):
    s = inside.room('Lab', inside.STEEL, 'slabs', 'steel')
    inside.put_all(s, ['dead screen', 'bookcase', 'bookcase with things', 'curtain', 'console', 'desk with papers', 'table with books', 'chair', 'bed', 'toys', 'basket with a blanket', 'standing lamp', 'plant', 'stool', 'picture of flowers'])
    return inside.end(s), 'the laboratory in the lighthouse: grey slabs, steel, a dead screen'
