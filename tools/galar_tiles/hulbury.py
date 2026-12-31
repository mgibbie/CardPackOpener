"""GalarHulbury: the fishing port that falls from the bridge of ROUTE 5 to the sea."""
from build import Layer
from galar import cobbled_stairs, cobbles, Galar, hills, hoenn, MASONRY
from galar_camp import way_in
from galar_fit import basin, fitted
from galar_gyms import gym_colours, stadium
from galar_houses import put
from galar_port import dock, lighthouse, mine_door, PORT, port_house, port_station, quay_crane, quay_things, restaurant, ship, shop_front, trams, trawler
from galar_shops import center, stall
from galar_things import in_water, props

BANKS_ = {'stadium': gym_colours('blue'), **PORT}
ON = ('cobbles',)


def make(general):
    s = Galar('gTileset_GalarHulbury', BANKS_, general, theme=MASONRY, shared=('leaf', 'rock', 'way', 'water', 'wall', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    cobbles(s)
    basin(s)
    hills(s, stairs=False)
    cobbled_stairs(s)
    trams(s)
    dock(s)
    put(s, 'CENTER', center(), 'town', (2, 4), grounds=ON)
    a, b = port_station()
    s.thing('station', [Layer(a, 'white'), Layer(b, 'town')], over=0, door=(3, 5), grounds=ON)
    put(s, 'blue stadium', stadium('wave', 7), 'stadium', (3, 7), grounds=('dock',))
    for bank in ('white', 'rose', 'mint'):
        put(s, bank + ' house', port_house(), bank, (1, 4), grounds=ON)
    s.thing('INCENSE SHOP', [Layer(port_house(), 'rose'), Layer(shop_front('incense'), 'town')], over=0, door=(1, 4), grounds=ON)
    s.thing('HERB SHOP', [Layer(port_house(), 'mint'), Layer(shop_front('herb', 'lL'), 'town')], over=0, door=(1, 4), grounds=ON)
    a, b = restaurant()
    s.thing("CAPTAIN'S TABLE", [Layer(a, 'white'), Layer(b, 'town')], over=0, door=(3, 5), grounds=ON)
    s.thing('lighthouse', [Layer(lighthouse(), 'town')], over=4, grounds=ON + ('dock',))
    s.thing('market stall', [Layer(stall(), 'town')], over=1, grounds=ON)
    in_water(s, 'S.S. ANNE', ship(), 'town')
    in_water(s, 'fishing boat', trawler(), 'town')
    way_in(s, 'mine mouth', [(mine_door(), 'wall')], [(1, 3), (2, 3)], 'its three lower rows in a rock face three rows deep, its planks on the top; both middle columns of its last row are the way in')
    quay_things(s, ('cobbles', 'dock'))
    props(s, ('street lamp',), grounds=ON)
    hoenn(s, 'Tfh=', ('small rock', 'boulder', 'wooden sign'))
    s.thing('crane', [Layer(quay_crane(), 'town')], over=3, grounds=ON + ('dock',))
    return s, 'HULBURY, the port.'
