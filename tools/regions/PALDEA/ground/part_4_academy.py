"""The atlas of PALDEA, fourth part: the ACADEMY at the head of the stair, and the LEAGUE on its shelf under the crater's wall. The grid is part_1_south's."""
from atlas_kit import *

M, L = 'MESAGOZA', 'POKeMON LEAGUE'
LANDS = [L]

out('Academy', M, 'village', 40, 30, 'Academy', 'a BALL of red and white glass as big as a house, on a tower, against a red wall that has no end', at=(-10, -326),
    shape='a forecourt between two gardens, the great house at its N side', places=['The Academy'])
take('academy', 'Academy')
own('Academy', M, 'Hall', 'hall', 30, 24, 'InSchool', 'a library two storeys high, and in its middle two old books under glass', places=['The Academy'], da='academy-door')
out('Academy_Upstairs', M, 'hall', 32, 10, 'InSchool', 'a long corridor with eight doors, every one with a picture beside it')
door('Academy_Hall', 'stairs-up', 'Academy_Upstairs', 'stairs')


def room(where, name, w, h, memo, places=(), kind='hall', sheet='InSchool'):
    n = out('Academy_' + name, M, kind, w, h, sheet, memo, places=places)
    door(where, kebab(name) + '-door', n)


room('Academy_Hall', 'AceCourt', 24, 16, 'the hall\'s middle cleared of its book tables, a green carpet, a BALL of gold in it', ['Academy hall, tournament court'])
room('Academy_Hall', 'DirectorsOffice', 11, 9, 'a desk before a wall of books, and a great screen that is mostly dark')
room('Academy_Hall', 'Cafeteria', 17, 11, 'round tables, and a board where tomorrow\'s lunch is already struck out')
room('Academy_Hall', 'Store', 11, 9, 'a counter between shelves of pens and POTIONs')
room('Academy_Hall', 'Schoolyard', 36, 26, 'a sports ground against the red wall, with a bed of beans beside it', ['Academy schoolyard'], 'roof', 'Academy')
MAPS[full('Academy_Schoolyard')]['shape'] = 'a court between hedges under the crater\'s wall, one gate in the S'
for r, w, h, memo in (('Classroom', 15, 12, 'your desk in the second row, by the window'), ('StaffRoom', 13, 10, 'seven desks, each untidy in its own way'), ('BiologyLab', 13, 10, 'tanks along the wall, and something in the last one that waves'),
                      ('ArtRoom', 13, 10, 'easels in a ring round an empty chair'), ('HomeEconomics', 13, 10, 'two kitchens side by side, and the smell of onions'), ('NurseOffice', 11, 9, 'two white beds and a teapot'),
                      ('YourRoom', 11, 9, 'a bed, a desk, a window over the whole city'), ('PennysRoom', 11, 9, 'five screens, one chair, a blanket on the floor')):
    room('Academy_Upstairs', r, w, h, memo)
neck('arven2', 'Academy_Hall', 'schoolyard-door', 'the locked gate to the yard; CLIVE keeps it', width=2)
neck('copy', 'Academy_Hall', 'ace-court-door', 'ropes and book tables before the middle hall', width=2)

out('LeagueCave', L, 'cave', 30, 30, 'Shrine', 'a wall of red rock with light at its top, and holds that somebody has chalked', places=['League cave'],
    shape='a hook: a passage W from the city\'s tunnel, then N to a sheer face')
door('MesagozaStair', 'league-tunnel', 'LeagueCave', 'way-out')
out('League', L, 'village', 40, 40, 'League', 'a vault of glass at the end of a white avenue, and cypresses like a guard of honour', at=(-75, -282),
    shape='a straight avenue on a green shelf between clipped hedges, a ring of paving round the middle', places=['POKeMON League'])
door('LeagueCave', 'top', 'League', 'cave-mouth')
shut('LeagueCave', 'top', 'cliff', 'the sheer face at the end of the cave')
face('LeagueCave', 'sheer', 'nothing but ROCK CLIMB goes up it')
wait('league-south', 'League', 'South Province, Area Two', 'dondozo', 'down', 8, 5, EARTH, 'the rough cliff under the shelf, down to the bridge meadows')
climb('League', 'league-south', 'south', 'the shelf\'s own cliff; nothing but ROCK CLIMB goes up or down it')
own('League', L, 'Hall', 'hall', 17, 12, 'InLeague', 'a BALL of gold in a lilac floor, and a very quiet desk', da='league-door')
own('League_Hall', L, 'InterviewRoom', 'hall', 11, 9, 'InLeague', 'one chair, a long desk, and no clock', name='League_InterviewRoom', da='interview-door')
own('League_Hall', L, 'BattleRoom', 'hall', 21, 15, 'InLeague', 'one great floor for four masters, who come in by turns', name='League_BattleRoom', da='battle-door')
out('League_Roof', L, 'roof', 20, 18, 'Academy', 'a battle court under nothing but the sky', shape='a square of white stone with a balustrade round it')
door('League_BattleRoom', 'stairs-up', 'League_Roof', 'mat')

batch('A1', 'the ACADEMY from outside, its yard, and the LEAGUE', 'Academy', 'Academy_Schoolyard', 'League', 'League_Roof')
batch('A2', 'the school\'s halls', 'Academy_Hall', 'Academy_Upstairs', 'Academy_AceCourt', 'Academy_DirectorsOffice', 'Academy_Cafeteria', 'Academy_Store', 'Academy_Classroom')
batch('A3', 'the school\'s rooms', 'Academy_StaffRoom', 'Academy_BiologyLab', 'Academy_ArtRoom', 'Academy_HomeEconomics', 'Academy_NurseOffice', 'Academy_YourRoom', 'Academy_PennysRoom')
batch('A4', 'the LEAGUE inside, and its cave', 'LeagueCave', 'League_Hall', 'League_InterviewRoom', 'League_BattleRoom')

OVER = {('Mesagoza', 'POKeMON League'): 'through the tunnel in the stair\'s wall and the cave behind it, whose cliff is the same step'}
QUIET = {'Academy': 'a school', 'Academy_Schoolyard': 'a school', 'League': 'the official keeps the lawn', 'League_Roof': 'a roof'}
HOLDS = {
    'Academy': ['the great house (16 x 13) before the crater\'s wall, which runs off the map\'s top', 'the forecourt with the head of the stair in the S; banners, tubs, lamps', 'two gardens with hedges, a pond E, benches', 'TM081, ZINC'],
    'Academy_Schoolyard': ['the battle court, the vegetable beds, parasols; the red wall along the N', 'one way in, in the S'],
    'Academy_Hall': ['the desk in the middle of the N side, the two books in their case before it', 'bookcases along the walls and in two rows, computers', 'doors: middle hall, director, cafeteria, store, yard; the stair up'],
    'Academy_Upstairs': ['eight doors in its N wall, the stair down at its W end'],
    'Academy_AceCourt': ['a carpet of 14 x 8 with the gold BALL, places for those who look on'],
    'Academy_DirectorsOffice': ['a desk, books, a place to stand before the screen'],
    'Academy_Cafeteria': ['a kitchen, a counter, six tables'], 'Academy_Store': ['a counter, shelves'],
    'Academy_Classroom': ['a green board, the teacher\'s desk, six desks for two'],
    'Academy_StaffRoom': ['desks, a round table, books'], 'Academy_BiologyLab': ['tanks, a desk, a board'], 'Academy_ArtRoom': ['easels round a chair'], 'Academy_HomeEconomics': ['two kitchens, a long table'],
    'Academy_NurseOffice': ['two beds, a desk'], 'Academy_YourRoom': ['a bed that heals, a desk, a bookcase'], 'Academy_PennysRoom': ['computers along the wall, a bed'],
    'LeagueCave': ['from the tunnel W and N to the sheer face, and over it the mouth', 'a side hollow with an item', 'wild: none on the way up; WOOBAT, NOIBAT, GLIMMET, NACLI, ORTHWORM in the passage'],
    'League': ['the avenue from the cave\'s mouth in the S to the vault in the N, hedges and cypresses on both sides, a ring in its middle', 'a CENTER in the SE', 'the red wall along the N', 'TM132 behind the hall\'s corner'],
    'League_Roof': ['one floor, a balustrade, the steps down in the S'],
    'League_Hall': ['a desk, the gold BALL, two doors'], 'League_InterviewRoom': ['one chair before a long desk'], 'League_BattleRoom': ['a carpet of 13 x 8, pillars, the stair to the roof in the N'],
}
SPOTS = {
    'Academy': ['clavell', 'nemona'], 'Academy_Schoolyard': ['clive', 'penny', 'assembly'], 'Academy_Hall': ['desk', 'book'], 'Academy_AceCourt': ['you', 'rival'], 'Academy_DirectorsOffice': ['clavell', 'screen'],
    'Academy_Classroom': ['teacher', 'your-desk'], 'Academy_YourRoom': ['bed'], 'Academy_PennysRoom': ['penny'], 'Academy_NurseOffice': ['miriam'], 'Academy_ArtRoom': ['hassel'], 'Academy_BiologyLab': ['jacq'], 'Academy_HomeEconomics': ['saguaro'],
    'Academy_StaffRoom': ['staff'], 'Academy_Cafeteria': ['arven'], 'Academy_Store': ['keeper'],
    'League': ['center', 'official'], 'League_Roof': ['geeta'], 'League_Hall': ['rika'], 'League_InterviewRoom': ['rika', 'chair'], 'League_BattleRoom': ['master', 'you'],
}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
