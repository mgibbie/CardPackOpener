"""The atlas of RANSEI, seventh part: the ice and the dragon. NIXTORM, DRAGNOR and the roads of the north (R41, R42, R44, R45, R46, the Backbone Cave).

What the plan does not name and this part adds: the carver's house on the Gilded Grade, the sword keeper's hut on Lanternfire Road, the hut of ribbons on Ribbon Road, the gate behind the
fall in Dragnor's ravine as a cave of its own, the bare roof of Dragnor's tower."""
from atlas_kit import *

N, D = 'NIXTORM', 'DRAGNOR'
LANDS = [N, D]

# ------------------------------------------------------------ NIXTORM

out('Nixtorm', N, 'village', 40, 40, 'Nixtorm', 'a ship that froze into a lake with all her sails up', at=sp('Nixtorm'), places=['Nixtorm'],
    shape='a frozen lake over the whole middle, a street between walls of snow round its E side, the keep on a shelf of ice in the NW')
take('nixtorm-south', 'Nixtorm')
castle('Nixtorm', N, ('needles of ice that ring when one walks by', 'a white court, needles of ice in two rows, a pool frozen to the ground'),
       ('floes, and a crack that runs on ahead of one\'s feet', 'two banks of snow with a frozen lake between them, spikes and floes on it'),
       'a seat cut from one block of ice, and a letter on it that is half written', (34, 28))
own('Nixtorm', N, 'Lodge', 'house', 15, 10, 'InFrost', 'a stove as large as a bed, and eleven pairs of wet boots')
shared('Nixtorm', N, 'Shop', 'SHOP'), shared('Nixtorm', N, 'Smith', 'SMITH'), shared('Nixtorm', N, 'GoldMine', 'MINE'), shared('Nixtorm', N, 'Bank', 'BANK')
own('Nixtorm', N, 'FrozenShip', 'hall', 13, 9, 'InFrost', 'a diary under ice, open at the last page', da='ship-door')
out('NixtormSkyGarden', N, 'roof', 30, 30, 'NixtormGarden', 'a green light in the sky that points at one block', places=['Nixtorm Sky Garden'], shape='ten small blocks with ice on top, far apart, in a loose ring')
door('Nixtorm', 'fountain', 'NixtormSkyGarden', 'way-out')
neck('nixtorm', 'Nixtorm', 'fountain', 'a fountain that is ice from top to bottom', more='fountain', width=1)
out('NixtormSnowyMountain', N, 'roof', 30, 40, 'FrostPeak', 'sledges that have been waiting for somebody', places=['Nixtorm Snowy Mountain'], shape='three shelves with long slides of ice between them, sledges at the head of each')
out('NixtormSnowyMountain_IceCave', N, 'cave', 30, 20, 'IceCave', 'a floor in which one sees oneself from below', places=['Nixtorm Snowy Mountain'])
out('NixtormSnowyMountain_Shelf', N, 'roof', 25, 20, 'FrostPeak', 'a bench, and the whole of RANSEI below it', places=['Nixtorm Snowy Mountain'], shape='one high shelf open to the S, a bench at its edge, a cleft in the N wall')
door('Nixtorm', 'mountain-gate', 'NixtormSnowyMountain', 'way-out')
door('NixtormSnowyMountain', 'cave-mouth', 'NixtormSnowyMountain_IceCave', 'way-out')
door('NixtormSnowyMountain_IceCave', 'up', 'NixtormSnowyMountain_Shelf', 'way-down')
later('NixtormSnowyMountain_Shelf', 'Icy Peak', 'tower', 'the cleft in the N wall is no longer full of ice')

# ------------------------------------------------------------ R42, the road of the snowline

out('SnowlineRoadWest', N, 'field', 103, 20, 'SnowlineRoad', 'ponds of ice, and one skate beside each', at=sp('R42'), places=['R42 Snowline Road'],
    shape='a road of trodden snow over four frozen ponds, drifts on both sides')
out('SnowlineRoadMiddle', N, 'field', 102, 20, 'SnowlineRoad', 'a hot spring with half of it frozen over', at=sp('R42', 103), places=['R42 Snowline Road'],
    shape='a roofed gallery under a steep wall, then a round hot pool exactly where the snow ends')
out('SnowlineRoadEast', D, 'field', 102, 20, 'GildedGrade', 'a gate with three locks on it', at=sp('R42', 205), places=['R42 Snowline Road'],
    shape='stairs over four banks of yellow rock, a last straight of gold stone to a gatehouse')
meet('Nixtorm', 'right', 'SnowlineRoadWest', 8, 3, EARTH)
neck('nixtorm', 'Nixtorm', 'SnowlineRoadWest', 'a wall of ice across the E gate', width=3)
meet('SnowlineRoadWest', 'right', 'SnowlineRoadMiddle', 9, 5, EARTH)
meet('SnowlineRoadMiddle', 'right', 'SnowlineRoadEast', 8, 5, EARTH)

# ------------------------------------------------------------ R45, the Backbone Cave, R46: the quiet way round

out('FrostbackTrailWest', N, 'field', 100, 20, 'FrostbackTrail', 'a tent, and soup in it for anybody', at=sp('R45'), places=['R45 Frostback Trail'],
    shape='a white ridge with the open sea N of it, two bridges of ice')
out('FrostbackTrailEast', N, 'field', 99, 20, 'FrostbackTrail', 'the back of a black tower, and lights in the sky over it', at=sp('R45', 100), places=['R45 Frostback Trail'],
    shape='the ridge in three pieces, a lower path by the water, white ribs of rock at the E end')
meet('FrostbackTrailWest', 'right', 'FrostbackTrailEast', 8, 5, EARTH)
meet('Nixtorm', 'up', 'FrostbackTrailWest', 30, 3, EARTH)
neck('nixtorm', 'Nixtorm', 'FrostbackTrailWest', 'the tunnel behind the keep, shut by ice', more='tunnel', width=3)
own('FrostbackTrailWest', N, 'Tent', 'hall', 9, 8, 'InFrost', 'a pot of soup that is never quite empty', da='tent-door')
out('BackboneCave_1F', N, 'cave', 40, 30, 'BackboneCave', 'white ribs as thick as towers, and ice between them', places=['The Backbone Cave'])
out('BackboneCave_2F', N, 'cave', 30, 30, 'BackboneCave', 'a fall that froze in the middle of falling', places=['The Backbone Cave'])
out('BackboneCave_3F', N, 'cave', 40, 20, 'BackboneCave', 'seventeen niches with a sign in each', places=['The Backbone Cave'])
door('FrostbackTrailEast', 'cave-mouth', 'BackboneCave_1F', 'way-out')
door('BackboneCave_1F', 'up', 'BackboneCave_2F', 'down')
door('BackboneCave_2F', 'up', 'BackboneCave_3F', 'down')
out('RibbonRoad', N, 'field', 20, 90, 'RibbonRoad', 'a thousand ribbons, each with a wish on it', at=sp('R46'), places=['R46 Ribbon Road'],
    shape='a strip of moor along a cliff, ropes of ribbons on both sides of the path')
door('BackboneCave_3F', 'way-out', 'RibbonRoad', 'cave-mouth')
take('torii', 'RibbonRoad')
own('RibbonRoad', N, 'RibbonHut', 'house', 9, 8, 'InFrost', 'spools in every colour, and ink', da='hut-door')

# ------------------------------------------------------------ R41, R44

out('GildedGradeWest', D, 'field', 56, 60, 'GildedGrade', 'stone lords who have turned their faces away', at=sp('R41'), places=['R41 Gilded Grade'],
    shape='a square spiral of gold stone in three levels, a lift at its foot')
out('GildedGradeEast', D, 'field', 56, 60, 'GildedGrade', 'an eighteenth base with nobody on it', at=sp('R41', 56), places=['R41 Gilded Grade'],
    shape='three long terraces of yellow rock, the road along the top one to a gatehouse')
take('lift', 'GildedGradeWest')
meet('GildedGradeWest', 'right', 'GildedGradeEast', 27, 5, EARTH)
own('GildedGradeWest', D, 'Carver', 'house', 11, 8, 'InDragon', 'seventeen faces on a shelf, and a block with none')
out('LanternfireRoadWest', D, 'field', 51, 70, 'LanternfireRoad', 'old swords in the ground, point down', at=sp('R44'), places=['R44 Lanternfire Road'],
    shape='a field of swords in the S, the road in two broad bends up to a gatehouse')
out('LanternfireRoadEast', D, 'field', 51, 70, 'LanternfireRoad', 'blue fires that change places behind one\'s back', at=sp('R44', 51), places=['R44 Lanternfire Road'],
    shape='dark wood on shelves of yellow rock, baskets of fire along the one road through it')
take('graveyard', 'LanternfireRoadEast')
meet('LanternfireRoadWest', 'right', 'LanternfireRoadEast', 24, 5, EARTH)
own('LanternfireRoadWest', D, 'SwordKeeper', 'house', 9, 8, 'InDragon', 'a list of names as long as the wall', da='keeper-door')

# ------------------------------------------------------------ DRAGNOR

out('Dragnor', D, 'village', 40, 40, 'Dragnor', 'a black tower with rings of gold that float round it', at=sp('Dragnor'), places=['Dragnor'],
    shape='a round place of flagstones with roads of gold stone from it W, E and S, the tower N of it')
meet('SnowlineRoadEast', 'right', 'Dragnor', 8, 3, EARTH)
neck('oichi', 'SnowlineRoadEast', 'Dragnor', 'the gatehouse with three locks, and soldiers who open to one voice only', width=3)
meet('GildedGradeEast', 'right', 'Dragnor', 9, 3, EARTH)
neck('dragnor', 'GildedGradeEast', 'Dragnor', 'the W gatehouse, walled up from within', more='west', width=3)
meet('Dragnor', 'right', 'LanternfireRoadWest', 30, 3, EARTH)
neck('dragnor', 'Dragnor', 'LanternfireRoadWest', 'the E gatehouse, walled up from within', more='east', width=3)
castle('Dragnor', D, ('mouths of stone dragons with fire in them', 'a black yard with a gold road through it, teeth of rock on both sides'),
       ('pillars that light up, each in a colour of its own', 'a long hall with its roof open, five bands of round plates'),
       'a seat on seven steps, and the map of RANSEI cut into the floor before it', (20, 36))
out('DragnorCastle_Roof', D, 'roof', 16, 14, 'DragnorGarden', 'a mast, and nothing above it but sky', places=['Dragnor'], shape='one bare round roof with a mast and teeth of gold along the edge')
door('DragnorCastle_Lord', 'roof-door', 'DragnorCastle_Roof', 'way-down')
later('DragnorCastle_Roof', 'The Infinite Tower', 'dragnor', 'seventeen beams meet at the mast, and a ring comes down')
own('Dragnor', D, 'Lodge', 'house', 15, 10, 'InDragon', 'red silk on every bed, and nobody who dares to sit on it')
shared('Dragnor', D, 'Shop', 'SHOP'), shared('Dragnor', D, 'GoldMine', 'MINE'), shared('Dragnor', D, 'Bank', 'BANK')
own('Dragnor', D, 'DragonChamber', 'hall', 13, 11, 'InDragon', 'four pillars with a dragon round each, and their eyes are open', da='chamber-door')
own('Dragnor', D, 'General', 'house', 11, 9, 'InDragon', 'a suit of armour with dust on it, and a map turned to the wall', da='general-door')
out('DragnorSkyGarden', D, 'roof', 32, 32, 'DragnorGarden', 'a clock that has stopped, on a block by itself', places=['Dragnor Sky Garden'], shape='twelve blocks edged with gold round a middle one, like the hours on a dial')
door('Dragnor', 'ring', 'DragnorSkyGarden', 'way-out')
neck('dragnor', 'Dragnor', 'ring', 'the ring hangs high round the tower until its lord is beaten', more='ring', width=1)
out('DragnorRavine', D, 'field', 40, 40, 'DragnorRavine', 'a fall that the wind blows back up', at=sp('Dragnor Ravine'), places=['Dragnor Ravine'],
    shape='a deep blue river from a fall in the S to a pool, a path down yellow shelves on its W bank')
meet('Dragnor', 'down', 'DragnorRavine', 19, 3, EARTH)
out('DragnorRavine_Gate', D, 'cave', 14, 12, 'BackboneCave', 'a gate with a dragon drawn on it in one line', places=['Dragnor Ravine'])
door('DragnorRavine', 'behind-the-fall', 'DragnorRavine_Gate', 'way-out')

seam('GildedGradeWest', 'SnowlineRoadEast', 'the yellow rock wall')
seam('GildedGradeEast', 'SnowlineRoadEast', 'the yellow rock wall')
seam('FrostbackTrailWest', 'SnowlineRoadWest', 'the ice ridge')
seam('FrostbackTrailEast', 'SnowlineRoadWest', 'the ice ridge')
seam('FrostbackTrailEast', 'SnowlineRoadMiddle', 'the ice ridge')
seam('DragnorRavine', 'GildedGradeEast', 'the yellow rock wall')
seam('DragnorRavine', 'LanternfireRoadWest', 'the yellow rock wall')
seam('LanternfireRoadEast', 'RibbonRoad', 'the foot of the cliff')
seam('FoundryRoadEast', 'LanternfireRoadEast', 'black firs')
seam('FoundryRoadEast', 'LanternfireRoadWest', 'black firs')
seam('GildedGradeWest', 'SnowlineRoadMiddle', 'the yellow rock wall')
seam('Nixtorm', 'OldDocksSlip', 'firs under snow')

ONE_WAY = []
batch('O1', 'NIXTORM', 'Nixtorm', 'NixtormCastle_Court', 'NixtormCastle_Field', 'NixtormSkyGarden')
batch('O2', 'the mountain of NIXTORM', 'NixtormSnowyMountain', 'NixtormSnowyMountain_IceCave', 'NixtormSnowyMountain_Shelf')
batch('O3', 'the rooms of NIXTORM', 'NixtormCastle_Hall', 'NixtormCastle_Lord', 'Nixtorm_Lodge', 'Nixtorm_FrozenShip', 'FrostbackTrailWest_Tent', 'RibbonRoad_RibbonHut')
batch('O4', 'the road of the snowline', 'SnowlineRoadWest', 'SnowlineRoadMiddle', 'SnowlineRoadEast')
batch('O5', 'the quiet way round', 'FrostbackTrailWest', 'FrostbackTrailEast', 'RibbonRoad')
batch('O6', 'the Backbone Cave', 'BackboneCave_1F', 'BackboneCave_2F', 'BackboneCave_3F', 'DragnorRavine_Gate')
batch('O7', 'the gold road, W', 'GildedGradeWest')
batch('O8', 'the gold road, E', 'GildedGradeEast')
batch('O9', 'the blue fires, W', 'LanternfireRoadWest')
batch('O10', 'the blue fires, E', 'LanternfireRoadEast')
batch('O11', 'DRAGNOR', 'Dragnor', 'DragnorCastle_Court', 'DragnorCastle_Field', 'DragnorCastle_Roof', 'DragnorSkyGarden', 'DragnorRavine')
batch('O12', 'the rooms of DRAGNOR', 'DragnorCastle_Hall', 'DragnorCastle_Lord', 'Dragnor_Lodge', 'Dragnor_DragonChamber', 'Dragnor_General', 'GildedGradeWest_Carver', 'LanternfireRoadWest_SwordKeeper')
batch('O13', 'the shared rooms', 'Nixtorm_Shop', 'Nixtorm_Smith', 'Nixtorm_GoldMine', 'Nixtorm_Bank', 'Dragnor_Shop', 'Dragnor_GoldMine', 'Dragnor_Bank')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {'Nixtorm': 'a castle town', 'Dragnor': 'a castle town', 'Nixtorm_GoldMine': 'people work here', 'Dragnor_GoldMine': 'people work here', 'DragnorRavine_Gate': 'a hidden spot', 'DragnorCastle_Roof': 'inside a castle',
         **{k + 'Castle_Court': 'inside a castle' for k in ('Nixtorm', 'Dragnor')}, **{k + 'Castle_Field': 'a castle\'s battlefield' for k in ('Nixtorm', 'Dragnor')}}
HOLDS = {
    'Nixtorm': ['the keep on its shelf, the stair of ice', 'the lake with the frozen ship', 'the street between walls of snow, figures of snow', 'lodge, shop, blacksmith, gold mine, bank, the frozen fountain', 'NEVERMELTICE; hidden ICY ROCK, HP UP'],
    'NixtormCastle_Hall': ['guards in white'], 'NixtormCastle_Lord': ['the seat of ice, the letter'], 'NixtormCastle_Court': ['needles of ice, the pool'], 'NixtormCastle_Field': ['the frozen lake, spikes, floes'],
    'Nixtorm_Lodge': ['counter, beds, PC, the stove'], 'Nixtorm_Shop': ['counter'], 'Nixtorm_Smith': ['the fire, the anvil'], 'Nixtorm_GoldMine': ['rails, three walls'], 'Nixtorm_Bank': ['counter'], 'Nixtorm_FrozenShip': ['the diary, a family of SPHEAL'],
    'NixtormSkyGarden': ['blocks with ice, springboards', 'DRY ICE; hidden DRAGON SCALE', 'wild: grass'],
    'NixtormSnowyMountain': ['three shelves, slides, sledges', 'ICY ROCK', 'wild: snow'], 'NixtormSnowyMountain_IceCave': ['the floor that slides', 'RAZOR CLAW', 'wild: the floor'], 'NixtormSnowyMountain_Shelf': ['the bench, the view, the cleft', 'hidden RARE CANDY', 'wild: snow'],
    'SnowlineRoadWest': ['four frozen ponds', 'NEVERMELTICE; hidden ICY ROCK', 'wild: snow'], 'SnowlineRoadMiddle': ['the gallery, the hot spring', 'FULL HEAL', 'wild: snow, grass'], 'SnowlineRoadEast': ['four banks with stairs, the gatehouse', 'hidden DRAGON SCALE', 'wild: grass'],
    'FrostbackTrailWest': ['two bridges of ice, the tent, icebergs', 'BLUE SHARD', 'wild: snow, water'], 'FrostbackTrailWest_Tent': ['the pot'], 'FrostbackTrailEast': ['the lower path, the back of the tower, ribs', 'MAX ELIXIR; hidden NEVERMELTICE', 'wild: snow, water'],
    'BackboneCave_1F': ['ribs, slides', 'DRAGON SCALE', 'wild: the floor'], 'BackboneCave_2F': ['the frozen fall, the stair beside it', 'FULL RESTORE', 'wild: the floor, water'], 'BackboneCave_3F': ['seventeen niches', 'NUGGET; hidden RARE CANDY', 'wild: the floor'],
    'RibbonRoad': ['ropes of ribbons, the sea arch, the hut', 'HP UP; hidden MOON STONE', 'wild: grass'], 'RibbonRoad_RibbonHut': ['spools, ink'],
    'GildedGradeWest': ['the spiral, nine stone lords, the carver\'s house', 'MAX POTION', 'wild: grass'], 'GildedGradeWest_Carver': ['faces on a shelf'], 'GildedGradeEast': ['eight stone lords, the empty base, the gatehouse', 'RARE CANDY; hidden DRAGON FANG', 'wild: grass'],
    'LanternfireRoadWest': ['the graveyard of swords, the hut, the gatehouse', 'FIRE STONE', 'wild: grass'], 'LanternfireRoadWest_SwordKeeper': ['the list'], 'LanternfireRoadEast': ['fires in baskets, shelves of rock', 'MAX REVIVE; hidden SPELL TAG', 'wild: grass'],
    'Dragnor': ['the tower with its rings', 'the round place with its emblem, roads of gold stone', 'three gatehouses, torches like dragons\' mouths', 'lodge, shop, gold mine, dragon chamber, bank, the general\'s house', 'hidden NUGGET x2'],
    'DragnorCastle_Hall': ['guards in black and gold'], 'DragnorCastle_Lord': ['the seat, the map in the floor'], 'DragnorCastle_Court': ['the gold road, dragons\' mouths'], 'DragnorCastle_Field': ['five bands of plates, pillars'], 'DragnorCastle_Roof': ['the mast'],
    'Dragnor_Lodge': ['counter, beds, PC'], 'Dragnor_Shop': ['counter'], 'Dragnor_GoldMine': ['rails, three walls'], 'Dragnor_Bank': ['counter'], 'Dragnor_DragonChamber': ['four pillars', 'DRAGON FANG'], 'Dragnor_General': ['the armour, the map'],
    'DragnorSkyGarden': ['blocks edged with gold, torches, the clock', 'DRAGON SCALE; hidden STAR PIECE', 'wild: grass'],
    'DragnorRavine': ['the fall, the river, claw marks, dens', 'hidden HEART SCALE x2, RARE CANDY', 'wild: water, grass'], 'DragnorRavine_Gate': ['the gate, DRAGON SCALE'],
}
SPOTS = {'Nixtorm': ['lodge'], 'NixtormCastle_Lord': ['lord'], 'Dragnor': ['lodge'], 'DragnorCastle_Lord': ['lord']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
