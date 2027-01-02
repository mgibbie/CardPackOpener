"""The castles inside, one small set for each kingdom: its plaster, beams and boards, its carpet, its cloth, its painted screen"""
import ransei_inside as rooms

#            wall                      beam                     floor                    carpet                   cloth  screen
T = {
    'Ignis': ('f0d0a0 d8ac78 a87c5c', '7c4428 5c3020 3c2018', 'b87c50 9c6440 70442c', 'd84428 a82c20 701c1c', 'oO', 'flames'),
    'Greenleaf': ('f4f8e0 dce8c4 acc09c', '5c8c50 406c40 284c34', 'd4c490 b8a470 8c7c50', '58a858 3c8048 285c38', 'gG', 'bamboo'),
    'Fontaine': ('f8fcfc dceaf4 a8c0d8', '90a8c0 68809c 485c78', 'd0dce4 b0c0d0 8094ac', '4c8cd0 3468a8 244878', 'bB', 'waves'),
    'Violight': ('c4b8dc a094c0 746c98', '504868 383050 241c38', 'a89cb8 8c80a0 645c7c', '5c54a8 443c84 302860', 'bB', 'moon'),
    'Chrysalia': ('fcf8f4 ece0f0 c0b0cc', '8c5c98 6c4478 4c3058', 'd8b88c bc9c70 907450', '9c5cc0 784498 543070', 'vV', 'pine'),
    'Pugilis': ('fcf8f0 e8dcd4 b8a8a8', 'a04440 7c3034 542428', 'd0b090 b49474 88705c', 'a83c40 802c34 581c28', 'rR', 'waves'),
    'Terrera': ('fcecc0 ecd098 c0a070', 'c06c38 984c2c 683424', 'e4c084 c8a068 9c7848', 'd88c3c b06828 804820', 'oO', 'pine'),
    'Illusio': ('f4f4fc dcdcf0 acacd0', '6c70b0 50548c 383c68', 'c8c0d4 aca4bc 80788c', '6070c0 485498 303c70', 'vV', 'moon'),
    'Cragspur': ('f0e4d4 d8c8b4 a89888', '645c64 48424c 302c38', 'bca894 a08c7c 74645c', '9c3c3c 782c30 502024', 'rR', 'pine'),
    'Viperia': ('dcc8e0 bca4c4 8c749c', '74588c 54406c 382c4c', 'b49c84 988068 6c5848', '8448a0 64347c 442458', 'vV', 'bamboo'),
    'Yaksha': ('a8b8b4 889c9c 607478', '843c44 602c38 401c28', '7c8c8c 64747c 48545c', '983040 702434 481824', 'rR', 'moon'),
    'Avia': ('fcfcfc e8f0fc b4c8e4', '5474b0 3c588c 284068', 'd4dce8 b8c4d8 8898b4', '4470b8 305490 203c68', 'bB', 'snow'),
    'Valora': ('d0d8e0 b0bcc8 7c8c9c', '506478 3c4c5c 283440', 'a0acb4 84909c 5c6874', '38889c 286878 1c4854', 'bB', 'waves'),
    'Spectra': ('e8c8e4 c8a0c8 9470a0', '7c4488 5c3068 3c2048', 'a884a4 8c6888 644868', 'b04888 84346c 58244c', 'vV', 'moon'),
    'Nixtorm': ('fcfcfc e4f4fc acd0ec', '78a0c8 587ca4 3c587c', 'd0e4f4 b0cce4 809cc0', '5c80d0 4460a8 2c4478', 'bB', 'snow'),
    'Dragnor': ('a48ca0 846c88 5c4868', '5c3474 442458 2c183c', '70606c 584a58 3c303c', '78308c 582068 381444', 'vV', 'flames'),
}


def one(name, *more):
    """`more`: props only this castle has"""
    wall, beam, floor, rug, tones, kind = T[name]
    return rooms.castle_rooms(name, rooms.castle(wall, beam, floor, rug), tones, kind, more=more), 'the castle of %s inside' % name.upper()


def make_inignis(general):
    return one('Ignis')


def make_ingreenleaf(general):
    return one('Greenleaf')


def make_infontaine(general):
    return one('Fontaine')


def make_inviolight(general):
    return one('Violight')


def make_inchrysalia(general):
    return one('Chrysalia')


def make_inpugilis(general):
    return one('Pugilis')


def make_interrera(general):
    return one('Terrera')


def make_inillusio(general):
    return one('Illusio')


def make_incragspur(general):
    return one('Cragspur')


def make_inviperia(general):
    return one('Viperia')


def make_inyaksha(general):
    return one('Yaksha')


def make_inavia(general):
    return one('Avia')


def make_invalora(general):
    import ransei_insteel    # noqa: F401
    return one('Valora', 'gauges')


def make_inspectra(general):
    import ransei_insteel    # noqa: F401
    return one('Spectra', 'canopy of lamps')


def make_innixtorm(general):
    return one('Nixtorm')


def make_indragnor(general):
    import ransei_innorth    # noqa: F401
    return one('Dragnor', 'stairs up', 'map in the floor')
