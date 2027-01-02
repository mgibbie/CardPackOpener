"""The atlas of RANSEI, sixth part: the steel and the ghosts. VALORA, SPECTRA, the roads between and W of them (R40, R43) and the two water roads left (R48, R49).

What the plan does not name and this part adds: the drowned bell tower as a room of its own, the crane man's cabin in the warehouse, the floor under the cold furnace."""
from atlas_kit import *

V, S = 'VALORA', 'SPECTRA'
LANDS = [V, S]
DOCKS_E, DOCKS_W = 'R43 Old Docks (east of the drawbridge)', 'R43 Old Docks (west of the drawbridge)'

# ------------------------------------------------------------ SPECTRA

out('Spectra', S, 'village', 40, 40, 'Spectra', 'great pink beads on a keep, which sway without wind', at=sp('Spectra'), places=['Spectra'],
    shape='one pale path that winds N between leaning houses to a walled yard, the sea along the E')
take('candle-end', 'Spectra')
castle('Spectra', S, ('statues that have moved by the time one looks again', 'a bare yard with a low purple wall, flames that float in two rows'),
       ('empty houses, and a light in the one behind you', 'a small dead village, six houses in a ring, statues at every corner'),
       'a canopy of pink lamps, and a sweet voice behind it', (26, 30))
own('Spectra', S, 'Lodge', 'house', 15, 10, 'InSpirit', 'a place laid for one guest more than there are')
shared('Spectra', S, 'Ponigiri', 'PONIGIRI'), shared('Spectra', S, 'Bank', 'BANK'), shared('Spectra', S, 'GoldMine', 'MINE')
own('Spectra', S, 'CandleMaker', 'house', 11, 9, 'InSpirit', 'candles by the hundred on strings, all still soft', da='candle-door')
own('Spectra', S, 'EmptyHouse', 'house', 11, 9, 'InSpirit', 'dust on everything but five cushions', da='empty-door')
own('Spectra', S, 'DrownedTower', 'house', 9, 9, 'InSpirit', 'a bell with water up to its lip', da='tower-door')
out('SpectraFloatingRock', S, 'roof', 30, 30, 'SpiritRock', 'a crystal with faces in it, none of them one\'s own', places=['Spectra Floating Rock'], shape='seven slabs in a spiral, graves on the outer ones')
door('Spectra', 'bead', 'SpectraFloatingRock', 'way-out')
neck('spectra', 'Spectra', 'bead', 'the fourth bead hangs out of reach until the lady sends it down', more='bead', width=1)
out('SpectraCave_1F', S, 'cave', 30, 30, 'GraveCave', 'tombs of lords whose names are worn away', places=['Spectra Cave'])
out('SpectraCave_B1F', S, 'cave', 30, 30, 'GraveCave', 'candles that show walls which are not there in the dark', places=['Spectra Cave'])
door('Spectra', 'grave', 'SpectraCave_1F', 'way-out')
door('SpectraCave_1F', 'down', 'SpectraCave_B1F', 'up')

# ------------------------------------------------------------ R40

out('FoundryRoadEast', S, 'field', 108, 20, 'FoundryRoad', 'rails that hum long before the cart is seen', at=sp('R40', 108), places=['R40 Foundry Road'],
    shape='black firs, a gorge with an iron bridge, rails from end to end')
out('FoundryRoadWest', V, 'field', 108, 20, 'FoundryRoad', 'a cold furnace as tall as a house', at=sp('R40'), places=['R40 Foundry Road'],
    shape='heaps of slag on both sides of the rails, a roofed cutting with blue lights at the W end')
meet('Spectra', 'left', 'FoundryRoadEast', 9, 3, EARTH)
neck('spectra', 'Spectra', 'FoundryRoadEast', 'a steel gate across the rails', width=3)
meet('FoundryRoadWest', 'right', 'FoundryRoadEast', 8, 5, EARTH)
own('FoundryRoadWest', V, 'Furnace', 'hall', 15, 12, 'InSteel', 'one small violet flame where there was a white one', da='furnace-door')

# ------------------------------------------------------------ VALORA

out('Valora', V, 'village', 40, 40, 'Valora', 'lines of blue light that beat in the walls like a heart', at=sp('Valora'), places=['Valora'],
    shape='a quay along the W, streets of slabs at right angles, the great hall over the whole NE')
out('ValoraPark', V, 'field', 40, 40, 'ValoraPark', 'a slide that is a conveyor and runs the wrong way', at=sp('Valora Park'), places=['Valora Park'],
    shape='four floors of sheet metal joined by girders, a pit of balls in the middle')
meet('FoundryRoadWest', 'left', 'Valora', 8, 3, EARTH)
meet('Valora', 'right', 'ValoraPark', 29, 5, EARTH)
take('cloudfoot-gate', 'Valora')
castle('Valora', V, ('blue light that runs along the walls and stops when one stops', 'a yard of slabs between two bunkers, cogs in the floor'),
       ('cogs in two colours, and pillars that go up and down', 'a maze of steel walls with four round places where cogs lie'),
       'one plain seat, and a table with every coin of the land in rows', (32, 28))
own('Valora', V, 'Lodge', 'house', 15, 10, 'InSteel', 'bunks of steel, each made to the finger\'s breadth')
shared('Valora', V, 'Ponigiri', 'PONIGIRI'), shared('Valora', V, 'GoldMine', 'MINE')
own('Valora', V, 'Bank', 'house', 15, 10, 'InSteel', 'a round door in the wall, thicker than it is wide')
own('Valora', V, 'MysterySprings', 'hall', 15, 12, 'InSteel', 'two baths with gauges, and the needles move when one thinks')
own('Valora', V, 'Shipwright', 'house', 11, 9, 'InSteel', 'seven dots on a drawing of a door', da='shipwright-door')
own('Valora', V, 'Foundry', 'house', 13, 10, 'InSteel', 'a ladle of white metal that pours itself', da='foundry-door')
wait('lift', 'Valora', 'R41 Gilded Grade', 'nixtorm', 'up', 30, 3, EARTH, 'a lift up the rock, and gold stone far above')
neck('nixtorm', 'Valora', 'lift', 'the lift goes no higher than its half-way stop', more='lift', width=3)
out('ValoraSnowyMountain', V, 'roof', 30, 40, 'SteelPeak', 'a ski lift whose chairs have hung still for years', places=['Valora Snowy Mountain'], shape='one broad slope with pylons down its middle, a pass with railings round it')
door('Valora', 'lift-stop', 'ValoraSnowyMountain', 'way-out')
own('ValoraSnowyMountain', V, 'BunkerWest', 'house', 8, 8, 'InSteel', 'one bed, one tin, one tally of days', da='bunker-west-door')
own('ValoraSnowyMountain', V, 'BunkerEast', 'house', 8, 8, 'InSteel', 'a slit that looks on nothing but snow', da='bunker-east-door')

# ------------------------------------------------------------ R43, R48: the docks and the strait

D = ['R43 Old Docks']
out('OldDocksQuay', V, 'field', 52, 70, 'OldDocks', 'an office where somebody counts SPHEAL', at=sp('R43', 205), places=[DOCKS_E],
    shape='one long quay by the E side, three piers W from it')
out('OldDocksWarehouse', V, 'field', 51, 70, 'OldDocks', 'a crane with its hook over a raised bridge', at=sp('R43', 154), places=[DOCKS_E],
    shape='a yard with a warehouse in the S, a comb of piers in the N')
out('OldDocksPiers', V, 'field', 51, 70, 'OldDocks', 'piers on two levels, and a SPHEAL asleep on each post', at=sp('R43', 103), places=[DOCKS_W],
    shape='a maze of planks over the whole bay, two islets of stone in it')
out('OldDocksIce', V, 'field', 51, 70, 'OldDocks', 'the first floes, and breath that one can see', at=sp('R43', 52), places=[DOCKS_W],
    shape='a pier that ends on a shore of stones, the way up to the snow in the N')
out('OldDocksSlip', V, 'field', 52, 70, 'OldDocks', 'a warship on a slip that nobody has finished', at=sp('R43'), places=[DOCKS_W],
    shape='a slip with a ship on it, a shore round a cove W of it')
meet('Valora', 'left', 'OldDocksQuay', 9, 3, EARTH)
meet('OldDocksWarehouse', 'right', 'OldDocksQuay', 44, 5, EARTH)
meet('OldDocksPiers', 'right', 'OldDocksWarehouse', 30, 3, EARTH)
neck('valora', 'OldDocksWarehouse', 'OldDocksPiers', 'a drawbridge, raised, and its crane locked', width=3)
meet('OldDocksIce', 'right', 'OldDocksPiers', 20, 5, EARTH)
meet('OldDocksSlip', 'right', 'OldDocksIce', 40, 5, EARTH)
wait('nixtorm-south', 'OldDocksIce', 'Nixtorm', None, 'up', 15, 3, EARTH, 'a street with walls of snow')
own('OldDocksWarehouse', V, 'Store', 'hall', 15, 12, 'InSteel', 'crates to the ceiling, one of them with air holes', da='store-door')
own('OldDocksQuay', V, 'HarbourOffice', 'house', 11, 8, 'InSteel', 'a tally of SPHEAL that never comes out the same', da='office-door')
H = ['R48 Hollow Strait']
out('HollowStraitNorth', V, 'field', 80, 52, 'HollowStrait', 'buoys with bells, and no two with the same note', at=sp('R48'), places=H,
    shape='a channel between drowned quays, buoys on both sides of it')
out('HollowStraitSouth', V, 'field', 80, 53, 'HollowStrait', 'the roof of a gatehouse just under the water', at=sp('R48', 0, 52), places=H,
    shape='open water round one long bar, the channel bends round it twice')
meet('OldDocksPiers', 'down', 'HollowStraitNorth', 18, 5, WATER)
meet('HollowStraitNorth', 'down', 'HollowStraitSouth', 50, 5, WATER)
take('hollow-strait', 'HollowStraitSouth')
out('HollowStrait_DrownedGate', V, 'hall', 12, 10, 'InSteel', 'a name carved over a door, and nobody can read it', places=H)
door('HollowStraitSouth', 'sunk-door', 'HollowStrait_DrownedGate', 'way-out')

# ------------------------------------------------------------ R49

R = ['R49 Rainbow Shoals']
out('RainbowShoalsWest', V, 'field', 67, 60, 'RainbowShoals', 'every colour of coral through a yard of water', at=sp('R49'), places=R,
    shape='three lanes between two long reefs')
out('RainbowShoalsMiddle', V, 'field', 67, 60, 'RainbowShoals', 'twelve pillars of rock that stand in a ring', at=sp('R49', 67), places=R,
    shape='a ring of pillars with one gap in it, lanes N and S of the ring')
out('RainbowShoalsEast', V, 'field', 68, 60, 'RainbowShoals', 'a stripe of colours that stands on the spray', at=sp('R49', 134), places=R,
    shape='short reefs like steps, a bar with palms, then open water')
take('shoals', 'RainbowShoalsWest')
take('rainbow-landing', 'RainbowShoalsEast')
meet('RainbowShoalsWest', 'right', 'RainbowShoalsMiddle', 28, 5, WATER)
meet('RainbowShoalsMiddle', 'right', 'RainbowShoalsEast', 20, 5, WATER)
out('RainbowShoals_Ring', V, 'roof', 12, 12, 'RainbowShoals', 'old offerings that the tide leaves in the same order', places=R, shape='a round floor of sand that is dry twice a day')
door('RainbowShoalsMiddle', 'ring', 'RainbowShoals_Ring', 'way-out')

seam('FoundryRoadWest', 'ValoraPark', 'a wall of slag')
seam('HollowStraitNorth', 'OldDocksWarehouse', 'grey water under a boom of logs')
seam('HollowStraitSouth', 'MirageShoreEast', 'the reef, and grey water behind it')
seam('RainbowShoalsEast', 'SouthsandNorth', 'surf on the rocks')
seam('RainbowShoalsWest', 'ReedRoadNorth', 'the reef')
wait('graveyard', 'Spectra', 'R44 Lanternfire Road', 'nixtorm', 'up', 7, 3, EARTH, 'a gate at the end of the graves, and blue fire behind it')
neck('nixtorm', 'Spectra', 'graveyard', 'the graveyard gate, shut with a seal of ice', more='graves', width=3)
wait('torii', 'Spectra', 'R46 Ribbon Road', 'nixtorm', 'up', 28, 3, EARTH, 'a sealed shrine gate by the sea cliff')
neck('nixtorm', 'Spectra', 'torii', 'a shrine gate hung with seals', more='torii', width=3)
neck('valora', 'Valora', 'lift-stop', 'the lift stands still until the lord gives the word', more='lift', width=1)
later('Valora', 'Shrine of Resolve', 'tower', 'a lift under the great hall goes one floor lower')
link('canal', 'RainbowShoalsMiddle', 'sluice', 'TerreraFarm', 'canal-foot', 'cragspur', 'the sluice in the wall, opened from the sea side: the farm\'s dry canal is a short cut from then on')

ONE_WAY = []
batch('N1', 'SPECTRA', 'Spectra', 'SpectraCastle_Court', 'SpectraCastle_Field', 'SpectraFloatingRock')
batch('N2', 'the caves of SPECTRA', 'SpectraCave_1F', 'SpectraCave_B1F')
batch('N3', 'the rooms of SPECTRA', 'SpectraCastle_Hall', 'SpectraCastle_Lord', 'Spectra_Lodge', 'Spectra_CandleMaker', 'Spectra_EmptyHouse', 'Spectra_DrownedTower')
batch('N4', 'the foundry road', 'FoundryRoadEast', 'FoundryRoadWest')
batch('N5', 'VALORA', 'Valora', 'ValoraCastle_Court', 'ValoraCastle_Field', 'ValoraPark')
batch('N6', 'the mountain of VALORA', 'ValoraSnowyMountain')
batch('N7', 'the rooms of VALORA', 'ValoraCastle_Hall', 'ValoraCastle_Lord', 'Valora_Lodge', 'Valora_Bank', 'Valora_MysterySprings', 'Valora_Shipwright', 'Valora_Foundry')
batch('N8', 'the docks, E', 'OldDocksQuay')
batch('N9', 'the docks, the crane', 'OldDocksWarehouse')
batch('N10', 'the docks, the piers', 'OldDocksPiers')
batch('N11', 'the docks, the ice', 'OldDocksIce')
batch('N12', 'the docks, the slip', 'OldDocksSlip')
batch('N13', 'the strait, N', 'HollowStraitNorth')
batch('N14', 'the strait, S', 'HollowStraitSouth')
batch('N15', 'the shoals, W', 'RainbowShoalsWest')
batch('N16', 'the shoals, the ring', 'RainbowShoalsMiddle', 'RainbowShoals_Ring')
batch('N17', 'the shoals, E', 'RainbowShoalsEast')
batch('N18', 'rooms on the roads', 'FoundryRoadWest_Furnace', 'OldDocksWarehouse_Store', 'OldDocksQuay_HarbourOffice', 'HollowStrait_DrownedGate', 'ValoraSnowyMountain_BunkerWest', 'ValoraSnowyMountain_BunkerEast')
batch('N19', 'the shared rooms', 'Spectra_Ponigiri', 'Spectra_Bank', 'Spectra_GoldMine', 'Valora_Ponigiri', 'Valora_GoldMine')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Valora': 'a castle town', 'Spectra': 'a castle town', 'Valora_GoldMine': 'people work here', 'Spectra_GoldMine': 'people work here', 'RainbowShoals_Ring': 'a hidden spot', 'HollowStrait_DrownedGate': 'a hidden spot',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Valora', 'Spectra')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Valora', 'Spectra')}}
HOLDS = {
    'Spectra': ['the keep with its beads, the walled yard', 'the pale path, leaning houses, the graveyard', 'the Great Tree full of lights, the drowned tower in the sea', 'lodge, rice-ball shop, bank, gold mine, candle maker, empty house', 'DUSK STONE; hidden ODD KEYSTONE'],
    'SpectraCastle_Hall': ['guards in violet'], 'SpectraCastle_Lord': ['the canopy'], 'SpectraCastle_Court': ['two rows of flames, statues'], 'SpectraCastle_Field': ['six empty houses, statues'],
    'Spectra_Lodge': ['counter, beds, PC'], 'Spectra_Ponigiri': ['counter'], 'Spectra_Bank': ['counter'], 'Spectra_GoldMine': ['rails, three walls'], 'Spectra_CandleMaker': ['candles on strings'], 'Spectra_EmptyHouse': ['five cushions, SPELL TAG'], 'Spectra_DrownedTower': ['the bell; hidden REAPER CLOTH'],
    'SpectraFloatingRock': ['slabs, graves, the crystal', 'CLEANSE TAG; hidden CURSED FLUTE', 'wild: the slabs'],
    'SpectraCave_1F': ['tombs, candles', 'REAPER CLOTH', 'wild: the floor'], 'SpectraCave_B1F': ['walls of candlelight, the oldest tomb', 'MAX REVIVE; hidden RARE ANTIQUE', 'wild: the floor'],
    'FoundryRoadEast': ['rails, the iron bridge, a stop', 'FULL RESTORE; hidden STARDUST', 'wild: grass'], 'FoundryRoadWest': ['slag heaps, the cold furnace, the cutting, a stop', 'METAL COAT, IRON; hidden MAGNET', 'wild: grass'], 'FoundryRoadWest_Furnace': ['the LAMPENT', 'wild: the floor'],
    'Valora': ['the great hall with its blue lines', 'the harbour: crane, containers, the anchor', 'the lift, rails in the ground', 'lodge, rice-ball shop, bank, springs, gold mine, shipwright, foundry', 'METAL COAT; hidden IRON BALL, NUGGET'],
    'ValoraCastle_Hall': ['guards in plate'], 'ValoraCastle_Lord': ['the seat, the coins'], 'ValoraCastle_Court': ['bunkers, cogs'], 'ValoraCastle_Field': ['the maze, cogs'],
    'Valora_Lodge': ['counter, bunks, PC'], 'Valora_Ponigiri': ['counter'], 'Valora_GoldMine': ['rails, three walls'], 'Valora_Bank': ['the round door, counter'], 'Valora_MysterySprings': ['two baths, gauges, an attendant'], 'Valora_Shipwright': ['a model, the drawing'], 'Valora_Foundry': ['the ladle, moulds'],
    'ValoraPark': ['floors of sheet metal, magnets, the conveyor, the ball pit', 'CALCIUM; hidden METAL COAT', 'wild: grass'],
    'ValoraSnowyMountain': ['pylons, the dead lift, railings, two bunkers', 'NEVERMELTICE; hidden STARDUST x2', 'wild: snow'], 'ValoraSnowyMountain_BunkerWest': ['IRON'], 'ValoraSnowyMountain_BunkerEast': ['ZINC'],
    'OldDocksQuay': ['the quay, the harbour office', 'hidden PEARL', 'wild: water, piers'], 'OldDocksQuay_HarbourOffice': ['the tally'], 'OldDocksWarehouse': ['the crane, the drawbridge, the warehouse', 'IRON', 'wild: water, piers'], 'OldDocksWarehouse_Store': ['crates, the merchant\'s store'],
    'OldDocksPiers': ['the maze of piers', 'hidden HYPER POTION', 'wild: water, piers'], 'OldDocksIce': ['floes, the stony shore', 'WATER STONE', 'wild: water'], 'OldDocksSlip': ['the unfinished warship', 'hidden PEARL', 'wild: water, grass'],
    'HollowStraitNorth': ['buoys, drowned quays', 'hidden STAR PIECE', 'wild: water'], 'HollowStraitSouth': ['the sunken gatehouse, the bar', 'BIG PEARL', 'wild: water'], 'HollowStrait_DrownedGate': ['METAL COAT, BLUE SHARD, a carved name'],
    'RainbowShoalsWest': ['two reefs, coral', 'WATER STONE', 'wild: water'], 'RainbowShoalsMiddle': ['twelve pillars in a ring', 'PEARL x2; hidden SEA INCENSE', 'wild: water'], 'RainbowShoalsEast': ['the spray with its rainbow, a bar with palms', 'hidden BIG PEARL', 'wild: water'], 'RainbowShoals_Ring': ['old offerings, RAINBOW GLASS'],
}
SPOTS = {'Spectra': ['lodge'], 'SpectraCastle_Lord': ['lord'], 'Valora': ['lodge'], 'ValoraCastle_Lord': ['lord']}
ONLY = {'OldDocksQuay': 'the office and the three piers', 'OldDocksWarehouse': 'the crane, the drawbridge and the warehouse', 'OldDocksPiers': 'the maze over open water', 'OldDocksIce': 'the floes and the stony shore', 'OldDocksSlip': 'the ship nobody has finished'}
LEFT_OUT = {}
OWNER = {}
