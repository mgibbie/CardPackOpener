"""The atlas of PALDEA, nineteenth part: the ZERO GATE on the crater's rim and AREA ZERO in it. The three meadows lie on the grid inside the ring of the provinces,
a strip of nothing round them: the crater wall. One goes down with the sun, S to NW to NE, then into the rock."""
from atlas_kit import *

Z, A = 'ZERO GATE', 'AREA ZERO'
LANDS = [Z, A]
TM, MM, LM, CC, DH = ('Area Zero, ' + x for x in ('top meadow', 'middle meadow', 'low meadow', 'crystal cavern', 'deep hall'))

own('Terraces', Z, 'Lift', 'hall', 11, 9, 'InZero', 'a round floor that rises without a sound', places=['Zero Gate'], da='lift-door', name='ZeroGate_Lift')
neck('penny', 'Terraces', 'lift-door', 'the steel door of the lift tower: no handle, no bell', width=1)
out('ZeroGate', Z, 'roof', 30, 40, 'Zerorim', 'a hall of blue glass on the edge of the cloud', shape='three steps of rock, a stair now E, now W, the hall on the highest', places=['Zero Gate'])
door('ZeroGate_Lift', 'upper-door', 'ZeroGate', 'lift-house')
own('ZeroGate', Z, 'Hall', 'hall', 21, 15, 'InZero', 'four plates of light and a floor that opens', places=['Zero Gate'], da='gate-door', name='ZeroGate_Hall')

out('AreaZeroTop', A, 'field', 43, 49, 'Zerotop', 'green, so green, and a fall that comes out of the cloud', at=(36, -297),
    shape='the road up the middle between a fall E and a terrace W, a white hut at its N end', places=[TM])
out('AreaZeroMiddle', A, 'field', 48, 48, 'Zerotop', 'two falls into one lake, and something that is no POKeMON one knows', at=(32, -345),
    shape='a round lake under two falls, the road round its S and E side', places=[MM])
out('AreaZeroLow', A, 'field', 48, 48, 'Zerolow', 'the shade of the wall, and the first tree that is no tree', at=(80, -345),
    shape='a long dark lake, the road round its S end to a hole in the wall NE', places=[LM])
out('CrystalCavern', A, 'cave', 60, 40, 'Zerocave', 'a wood of crystal on a floor like glass', shape='a hall like an S on its side, two pools, the hut in its middle', places=[CC])
out('ZeroHall', A, 'cave', 50, 40, 'Zerohall', 'a laboratory that the crystal eats', shape='one round hall, the laboratory N, a ring of pools', places=[DH])
own('ZeroHall', A, 'ZeroLab', 'hall', 17, 12, 'InZero', 'a pipe as thick as a man, cut through by crystal', places=['Zero Lab'], da='lab-door', name='ZeroLab')
own('ZeroLab', A, 'Study', 'hall', 13, 10, 'InZero', 'two cups on the desk, and one of them was never used', da='study-door', name='ZeroLab_Study')
own('ZeroLab', A, 'Machine', 'hall', 21, 16, 'InZero', 'a ring of plates round a crystal heart', places=['Zero Lab'], da='machine-door', name='ZeroLab_Machine')
out('Underdepths', A, 'cave', 50, 60, 'Zerodeep', 'a light at the bottom that has every colour', shape='a path over black water, a big hall, a spiral down to a round floor', places=['Underdepths'])
common('STATION', 11, 9, 'hall', 'InZero', 'a bed, a machine that hums, a plate of light')
for m, n in (('AreaZeroTop', 'One'), ('AreaZeroMiddle', 'Two'), ('AreaZeroLow', 'Three'), ('CrystalCavern', 'Four')):
    shared(m, A, 'Station' + n, 'STATION')

grid('AreaZeroTop', 'up', 'AreaZeroMiddle', 44, 3, EARTH)
neck('station1', 'AreaZeroTop', 'AreaZeroMiddle', 'a wall of light over the path', width=3)
grid('AreaZeroMiddle', 'right', 'AreaZeroLow', -330, 3, EARTH)
neck('station2', 'AreaZeroMiddle', 'AreaZeroLow', 'the second wall of light', width=3)
door('AreaZeroLow', 'cavern-mouth', 'CrystalCavern', 'mouth')
neck('station3', 'AreaZeroLow', 'cavern-mouth', 'the third wall of light, in the mouth of the cave', width=1)
door('CrystalCavern', 'tunnel', 'ZeroHall', 'mouth')
neck('station4', 'CrystalCavern', 'tunnel', 'the last wall of light', width=1)
neck('door', 'ZeroHall', 'lab-door', 'the yellow door with six sides', width=1)
door('ZeroLab_Machine', 'shaft', 'Underdepths', 'shaft')
neck('kieran5', 'ZeroLab_Machine', 'shaft', 'the lift goes no deeper without the disk', width=2)
link('jump', 'ZeroGate_Hall', 'floor', 'AreaZeroTop', 'landing', None, 'the floor opens; the ride glides down. The plates of light lead back up')

batch('H1', 'the ZERO GATE and the top meadow', 'ZeroGate', 'ZeroGate_Lift', 'ZeroGate_Hall', 'AreaZeroTop', 'AreaZeroTop_StationOne')
batch('H2', 'the middle and the low meadow', 'AreaZeroMiddle', 'AreaZeroLow', 'AreaZeroMiddle_StationTwo', 'AreaZeroLow_StationThree')
batch('H3', 'the caves and the laboratory', 'CrystalCavern', 'ZeroHall', 'CrystalCavern_StationFour', 'ZeroLab', 'ZeroLab_Study', 'ZeroLab_Machine')
batch('H4', 'the UNDERDEPTHS', 'Underdepths')

P = 'by the plates of light in the hall of the ZERO GATE and in every station'
OVER = {('Medali', 'Zero Gate'): 'by the moor and the lift tower in the Terraces', ('Zero Gate', MM): P, ('Zero Gate', LM): P, ('Zero Gate', CC): P}
QUIET = {'ZeroGate': 'a court on the rim'}
ROOM = ['the shared room of the stations: a bed, a computer, a plate of light']
HOLDS = {
    'ZeroGate_Lift': ['a round lift', 'a door to the rim'], 'ZeroGate': ['the lift house S', 'two stairs', 'the hall of blue glass N'], 'ZeroGate_Hall': ['four plates of light', 'the floor that opens'],
    'AreaZeroTop': ['the place of the landing', 'STATION No. 1', 'a fall and a pool', 'TM142, TM027, TM171, TM114', 'wild: DUNSPARCE, RAICHU, ESPEON, UMBREON, GIRAFARIG, ALTARIA, GABITE, BRAVIARY, HAWLUCHA, LYCANROC; rare PROTAURI, LUMINAY'],
    'AreaZeroMiddle': ['two falls, a lake', 'STATION No. 2', 'a dish aerial', 'TM169, TM097, TM170, TM138', 'wild: DONPHAN, CAMERUPT, MEDICHAM, VOLCARONA, TALONFLAME, CORVIKNIGHT, GOLDUCK, the ancient or the iron ones; rare LUMINAY'],
    'AreaZeroLow': ['a dark lake', 'STATION No. 3', 'the mouth of the cavern', 'TM159, TM165, TM079, TM158', 'wild: COPPERAJAH, GARGANACL, HOUNDSTONE, ZWEILOUS, FROSMOTH, ESPATHRA, the ancient or the iron ones; rare PROTAURI'],
    'CrystalCavern': ['STATION No. 4', 'crystal trees', 'two pools', 'TM111, TM152, TM163', 'wild: DUGTRIO, WEAVILE, HONCHKROW, BISHARP, SALAZZLE, DRAKLOAK, GLIMMORA; rare ORBITALON, COMETILE'],
    'ZeroHall': ['the ZERO LAB', 'room for three waves', 'TM100, TM133', 'wild: GLIMMORA, GARGANACL, DRAKLOAK, SALAZZLE; rare COMETILE'],
    'ZeroLab': ['the pipe', 'two doors'], 'ZeroLab_Study': ['a desk, a bed, shelves'], 'ZeroLab_Machine': ['the time machine', 'the lift that goes deeper'],
    'Underdepths': ['a path over black water', 'the big hall', 'the crystal tree at the bottom', 'four TMs', 'wild: GLIMMORA, NOIVERN, GARGANACL, WEAVILE; rare ORBITALON, COMETILE'],
    **{m + '_Station' + n: ROOM for m, n in (('AreaZeroTop', 'One'), ('AreaZeroMiddle', 'Two'), ('AreaZeroLow', 'Three'), ('CrystalCavern', 'Four'))},
}
SPOTS = {'ZeroGate': ['rim'], 'ZeroGate_Hall': ['floor', 'plate'], 'AreaZeroTop': ['landing'], 'AreaZeroMiddle': ['lake'], 'AreaZeroLow': ['wall'], 'CrystalCavern': ['trees'], 'ZeroHall': ['middle'], 'ZeroLab_Machine': ['professor', 'you'], 'Underdepths': ['bottom']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
