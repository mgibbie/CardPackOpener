// refusals.mjs: for every refusal of the kit one text that must be refused and a twin that must not.
// The test compiles both. F = the route Field, Y = the town Yard, H = a room of the Yard, G = the Gym, R = region.txt.
const ground = name => `LAYOUT_SAMPLE_${name}`;
export const BASE = {
	'region.txt': `region TRIAL after SINNOH
	arrive Field@start, captain @19,7
	badges STONE BADGE
	music route sinnoh_MUS_DPP_ROUTE201 ; town sinnoh_MUS_DPP_FLOAROMA ; building sinnoh_MUS_DPP_TWINLEAF ; gym sinnoh_MUS_DPP_OREBURGH
	cast PIP bug_catcher
	places
		Field
		Yard
		Gym
`,
	'places/Field.txt': `place Field   kind route, ground ${ground('ROUTE_1')}
	mark start @10,12
	north -> Yard
`,
	'places/Yard.txt': `place Yard   kind town, ground ${ground('FERN_TOWN')}
	mark square @10,8
	south -> Field
	door @door2 -> Gym@mat
	door @door1 -> room Hut
`,
	'places/Gym.txt': `place Gym   kind gym, ground LAYOUT_SINNOH_OREBURGH_CITY_GYM
	badge STONE BADGE
	door @mat -> Yard@door2
	leader ROCCO gentleman @6,3, faces down
		GEODUDE
		meet "Hard as stone?"
		beaten "Soft as sand."
		won: "Take it." ; badge
		talk "Go on."
`,
};
/** Under the Yard, at the very end: the room and what is added to it. */
export const HUT = `	room Hut   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
`;
export const FILE = { F: 'places/Field.txt', Y: 'places/Yard.txt', H: 'places/Yard.txt', G: 'places/Gym.txt', R: 'region.txt' };

/** The route with a second opening in its north side, and a lake behind it. */
const lake = { sub: { F: ['LAYOUT_SAMPLE_ROUTE_1', 'LAYOUT_TRIAL_TWO'], R: ['\t\tYard\n', '\t\tYard\n\t\tLake\n'] }, files: { 'places/Lake.txt': `place Lake   kind route, ground ${ground('FERN_TOWN')}\n\tsouth -> Field\n` } };
const man = (what, at = '@13,12') => `\tperson ANNA lass ${at}${what}\n`;
const fight = (party, more = '') => `\ttrainer NELL lass @4,5, faces down${more}\n\t\t${party}\n\t\tmeet "Hi."\n\t\tbeaten "Oh."\n\t\ttalk "Bye."\n`;
const scene = (head, ...deeds) => `\tscene Test   ${head}\n${deeds.map(d => `\t\t${d}\n`).join('')}`;
const talk = (...deeds) => `${man(', "Hello."')}${scene('once, talk to ANNA', ...deeds)}`;
const corner = b => `${man(', from scene Test, "Hello."', '@3,2')}	person BOB man ${b}, from scene Test, "Hello."
${scene('once, step on @2,2', 'ANNA appears', 'BOB appears')}`;
const step = 'once, step on @10,8..@11,8';
const BOB = (at, start = '') => `\tperson BOB man ${at}${start}\n\t\tbefore bell rung: "Ding." ; set bell rung\n\t\tthen: "Rung."\n`;
const shut = c => ({ F: ['north -> Yard', `north -> Yard   closed until ${c} by ANNA "Not yet."`] });
const PIT = '\troom Pit   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n', ladder = '\t\thole @4,6 -> Yard@square\n';
const go = to => man(`\n\t\task "Go?"\n\t\t\tyes: warp to ${to}\n\t\t\tno: "Stay."`);
const gymFirst = 'badges WATER BADGE, STONE BADGE', nell = more => fight('SHINX') + `\t\t${more}\n`;
/** A tower that is nothing but floors. */
const tower = (to, more) => ({ sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tTower\n'] }, Y: `\tdoor @door3 -> ${to}@mat\n`, files: { 'places/Tower.txt': `place Tower   kind building\n\tfloor 1F   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n\tfloor 2F   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n\tstairs 1F@2,3 <-> 2F@2,3\n\ton 1F:\n\t\tdoor @mat -> Yard@door3\n${more}` } });
const FIELD_GYM = `place Field Gym   kind building, ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n\tdoor @mat -> Yard@door3\n\tperson BOB man @4,5, "Hi."\n`;
const fieldGym = title => ({ sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tField Gym\n'] }, Y: '\tdoor @door3 -> Field Gym@mat\n', F: man(', "Hi."') + scene('once, talk to ANNA', '"One."').replace('Test', 'Gym Open'), files: { 'places/FieldGym.txt': FIELD_GYM + scene('once, talk to BOB', '"Two."').replace('Test', title) } });

/** [code, part of the message, bad, good, options]. A text goes to the end of the Field; an object says where; `sub` puts one text for another. `also`: the same fault seen from the other side. */
export const CASES = [
	['T1', 'indent with tabs', '    person ANNA lass @13,12, "Hi."\n', man(', "Hi."')],
	['T2', 'I do not know the word', '\tpersom ANNA lass @13,12, "Hi."\n', man(', "Hi."')],
	['T3', 'no closing quote', '\tperson ANNA lass @13,12, "Hi.\n', man(', "Hi."')],
	['T4', 'not built yet', '\tdouble ANNA lass @13,12\n', man(', "Hi."')],
	['T5', 'letters; a line holds', man(`, "${'a'.repeat(37)}"`), man(`, "${'a'.repeat(36)}"`)],
	['T6', 'a menu holds', talk('choose "Which?" A very long answer it is, Short'), talk('choose "Which?" Long, Short')],
	['T7', 'is not something speech can say', man(', "Hi {friend}."'), man(', "Hi {player}."')],
	['T8', 'cannot stand in speech', man(', "You are #1."'), man(', "You are the first."')],
	['T9', 'levels follow the player', fight('SHINX 12'), fight('SHINX')],
	['W1', 'no item', '\titem Heel Ball @20,3\n', '\titem Heal Ball @20,3\n'],
	['W2', 'POK', '\twild grass: SHINXO 100\n', '\twild grass: SHINX 100\n'],
	['W3', 'no move', fight('SHINX (Tackel)'), fight('SHINX (Tackle)')],
	['W4', 'no picture', '\tperson nobodys_picture @13,12, "Hi."\n', '\tperson lass @13,12, "Hi."\n'],
	['W5', 'no music', '\tmusic MUS_NOPE\n', '\tmusic sinnoh_MUS_DPP_LAKE\n'],
	['W5', 'no music for Yard', { sub: { R: ['town sinnoh_MUS_DPP_FLOAROMA ; building sinnoh_MUS_DPP_TWINLEAF', 'building same'] }, H: '' }, { sub: { R: ['building sinnoh_MUS_DPP_TWINLEAF', 'building same'] }, H: '' }, { also: ['D1', 'D3'] }],
	['W5', 'no sound', man('\n\t\tthen: "Listen." ; sound klonk'), man('\n\t\tthen: "Listen." ; sound door')],
	['W6', 'no room', { Y: '\tdoor @door3 -> room Shed\n' }, { Y: '\tdoor @door3 -> room Shed\n', H: '\troom Shed   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n' }],
	['W7', 'no spot', '\titem Potion @nowhere\n', '\titem Potion @start+1,0\n'],
	['W6', 'is made only of floors', tower('Tower', ''), tower('Tower 1F', ''), { also: 'D1' }],
	['W8', 'is made only of floors', tower('Tower 1F', '\tperson BOB man @4,5, "Hi."\n'), tower('Tower 1F', '\ton 1F:\n\t\tperson BOB man @4,5, "Hi."\n')],
	['W8', 'no layout', { sub: { F: [ground('ROUTE_1'), 'LAYOUT_SAMPLE_NOWHERE'] } }, {}],
	['W9', 'both an event and an item', `${man('\n\t\tbefore Potion: "Hi." ; set Potion\n\t\tthen: "Bye."')}`, `${man('\n\t\tbefore first hello: "Hi." ; set first hello\n\t\tthen: "Bye."')}`],
	['W10', 'nobody called', scene(step, 'BOB "Hi."'), scene(step, 'you "Hi."').replace('you "Hi."', '"Hi."')],
	['G1', 'stands on a closed tile', man(', "Hi."', '@0,12'), man(', "Hi."', '@3,12')],
	['G2', 'outside the map', man(', "Hi."', '@99,12'), man(', "Hi."', '@3,12')],
	['G3', 'stand on one tile', man(', "Hi."') + '\tperson BOB man @13,12, "Ho."\n\tperson CY man @4,3\n\t\tbefore bell rung: "Now." ; set bell rung\n\t\tthen: "Done."\n', man(', until bell rung, "Hi."') + '\tperson BOB man @13,12, from bell rung, "Ho."\n\tperson CY man @4,3\n\t\tbefore bell rung: "Now." ; set bell rung\n\t\tthen: "Done."\n'],
	['G4', 'nobody can come to', { F: man(', "Hi."', '@19,23'), sub: { F: [ground('ROUTE_1'), 'LAYOUT_TRIAL_SHUT'] } }, man(', "Hi."', '@19,23')],
	['G5', 'stands in the only way to', man(', "Hi."', '@16,23') + '\titem Potion @19,23\n', man(', "Hi."', '@17,22') + '\titem Potion @19,23\n'],
	['G6', 'wanders in a passage', man(', wanders 1, "Hi."', '@15,23') + '\titem Potion @19,23\n', man(', wanders 1, "Hi."', '@11,23') + '\titem Potion @19,23\n'],
	['G7', 'on a door', { Y: man(', "Hi."', '@5,5') }, { Y: man(', "Hi."', '@5,7') }],
	['G8', 'the way is shut after', fight('SHINX', ', sees 5').replace('@4,5, faces down', '@19,11, faces right'), fight('SHINX', ', sees 2').replace('@4,5, faces down', '@19,11, faces right')],
	['G9', 'past the edge', { Y: fight('SHINX', ', sees 4').replace('@4,5', '@10,15') }, { Y: fight('SHINX', ', sees 2').replace('@4,5', '@10,15') }],
	['G10', 'can be reached here', { H: '\t\twild grass: BIDOOF 100\n' }, '\twild grass: BIDOOF 100\n'],
	['D1', 'nothing there leads back', { sub: { G: ['\tdoor @mat -> Yard@door2\n', ''] } }, {}],
	['D2', 'leads to', { sub: { G: ['Yard@door2', 'Yard@door4'] } }, {}, { also: 'D1' }],
	['D3', 'does not say', { sub: { F: ['\tnorth -> Yard\n', ''] } }, {}],
	['D4', 'do not meet', { sub: { F: ['north -> Yard', 'north -> Yard, offset -6'], Y: ['south -> Field', 'south -> Field, offset 6'] } }, {}],
	['D5', 'is not a door tile', { sub: { Y: ['@door1', '@10,7'] } }, {}],
	['D6', 'never', { sub: { F: [ground('ROUTE_1'), 'LAYOUT_TRIAL_NORTH'] } }, {}],
	['D7', 'without CUT', '\tmark a @11,23\n\tmark b @19,23\n\treach @b from @a needs CUT\n', '\tmark a @11,23\n\tmark b @19,23\n\tcut @16,23\n\treach @b from @a needs CUT\n'],
	['D8', 'not in sight', { sub: shut('bell rung'), F: man(', "Hi."', '@3,19') + BOB('@4,3') }, { sub: shut('bell rung'), F: man(', "Hi."', '@12,3') + BOB('@4,3') }],
	['D8', 'on the closed tile', { sub: { F: ['north -> Yard', 'north -> Yard   closed at @0,3 until bell rung by ANNA "Not yet."'] }, F: man(', "Hi."', '@12,3') + BOB('@4,3') }, { sub: { F: ['north -> Yard', 'north -> Yard   closed at @10,3..@11,3 until bell rung by ANNA "Not yet."'] }, F: man(', "Hi."', '@12,3') + BOB('@4,3') }, { also: 'D3' }],
	['D2', 'edge already leads to', { sub: { F: ['north -> Yard', 'north -> Yard\n\tnorth -> Yard'] } }, {}],
	['D9', 'come out on a closed tile', go('Yard@0,0'), go('Yard@square')],
	['D9', 'come out on a closed tile', scene(step, 'warp to Yard@0,0'), scene(step, 'warp to Yard@square')],
	['D9', 'may stand', { F: go('Yard@10,7'), Y: man(', "Hi."', '@10,7').replace('ANNA', 'CY') }, { F: go('Yard@square'), Y: man(', "Hi."', '@10,7').replace('ANNA', 'CY') }],
	['D11', 'never back from there', { Y: '\thole @10,7 -> Pit@4,5\n', H: PIT }, { Y: '\thole @10,7 -> Pit@4,5\n', H: PIT + ladder }],
	['D11', 'never back from there', { Y: go('Pit@4,5').replace('@13,12', '@10,7'), H: PIT }, { Y: go('Pit@4,5').replace('@13,12', '@10,7'), H: PIT + ladder }],
	['D11', 'can shut you in', '\topens @16,23 when not bell rung, shut like @0,12\n' + BOB('@19,23'), '\topens @16,23 when not bell rung, shut like @0,12\n' + BOB('@12,23')],
	['D11', 'ANNA can shut you in', { sub: { ...shut('STONE BADGE'), R: ['Field@start', 'Yard@square'] }, F: man(', "Hi."', '@12,3') }, { sub: shut('bell rung'), F: man(', "Hi."', '@12,3') + BOB('@4,3') }],
	['G1', 'stands on a closed tile', { F: man('\n\t\tbefore bell rung: "A." ; set bell rung\n\t\tthen: "B."', '@16,23') + '\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_SHUT\n' }, { F: man('\n\t\tbefore bell rung: "A." ; set bell rung\n\t\tthen: "B."', '@11,23') + '\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_SHUT\n' }, { also: 'D11' }],
	['G4', 'any more on', BOB('@4,3') + '\titem Potion @19,23\n\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_SHUT\n', BOB('@4,3') + '\titem Potion @11,23\n\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_SHUT\n', { also: 'D11' }],
	['G5', 'stands in the only way to', man(', until bell rung, "No."', '@16,23') + BOB('@19,23'), man(', until bell rung, "No."', '@16,23') + BOB('@4,3')],
	['G5', 'stands in the only way to', '\tstanding SHINX @16,23\n\t\t"Zzz."\n\titem Potion @19,23\n', '\tstanding SHINX @16,23\n\t\t"Zzz." ; fight\n\titem Potion @19,23\n'],
	['G11', 'but this map is', BOB('@4,3') + '\tstate after bell rung:\n\t\tground LAYOUT_SAMPLE_FERN_TOWN\n', BOB('@4,3') + '\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_NORTH\n'],
	['S14', 'throws you back every time', { F: scene('every time, step on @10,8..@11,8, until bell rung', '"A cold wind."', 'you walk down 1'), Y: BOB('@10,7') }, { F: scene('every time, step on @10,8..@11,8, until bell rung', '"A cold wind."', 'you walk down 1') + BOB('@13,12') }],
	['D9', 'come out on a closed tile', { sub: { R: ['Field@start', 'Field@0,0'] } }, {}],
	['T2', 'where does the captain', { sub: { R: [', captain @19,7', ''] } }, {}],
	['D9', 'where the captain of the S.S. ANNE stands', { sub: { R: ['@19,7', '@10,12'] } }, {}],
	['D9', 'where the captain of the S.S. ANNE stands', { sub: { R: ['Field@start', 'Yard@square'] }, Y: '\tfly @19,7\n' }, { sub: { R: ['Field@start', 'Yard@square'] }, Y: '\tfly @18,7\n' }],
	['G1', 'the captain of the S.S. ANNE stands on a closed tile', { sub: { R: ['@19,7', '@0,0'] } }, {}],
	['G3', 'the captain of the S.S. ANNE and ANNA stand on one tile', man(', "Hi."', '@19,7'), man(', "Hi."', '@18,7')],
	['G5', 'the captain of the S.S. ANNE stands in the only way to', { sub: { R: ['Field@start, captain @19,7', 'Yard@square, captain @15,7'] } }, { sub: { R: ['Field@start, captain @19,7', 'Yard@square, captain @16,7'] } }],
	['T7', 'only {player} can be said', man('\n\t\ttrade BIDOOF for SHINX\n\t\t\task "Your {pokemon}?"'), man('\n\t\ttrade BIDOOF for SHINX\n\t\t\task "Well, {player}?"')],
	['D10', 'there is a way round', '\tshut @12,13, back up, until bell rung by BOB "Not yet."\n' + BOB('@4,16'), '\tshut @10,8..@11,8, back up, until bell rung by BOB "Not yet."\n' + BOB('@4,4'), { warn: true }],
	['D8', 'nobody can be sent back up', '\tshut @14,2, back up, until bell rung "Bolted."\n' + BOB('@4,16'), '\tshut @10,2..@11,2, back down, until bell rung "Bolted."\n' + BOB('@4,16')],
	['D8', 'stopped on the closed tile', '\tshut @0,2, back down, until bell rung "Bolted."\n' + BOB('@4,16'), '\tshut @10,2..@11,2, back down, until bell rung "Bolted."\n' + BOB('@4,16')],
	['D4', 'the north-2 edge of', { sub: { F: ['north -> Yard', 'north-2 -> Yard'] } }, {}, { also: ['D1', 'D2', 'D3', 'O3'] }],
	['D2', 'the north-2 edge already leads', { F: '\tnorth-2 -> Lake\n\tnorth-2 -> Yard\n', ...lake }, { F: '\tnorth-2 -> Lake\n', ...lake }],
	['G12', 'stays solid: for tiles that are drawn solid', '\topens @10,5 when bell rung, shut tile 9, stays solid\n' + BOB('@4,16'), '\topens @9,1 when bell rung, shut tile 9, stays solid\n' + BOB('@4,16')],
	['G12', 'is drawn solid', '\topens @9,1 when bell rung\n' + BOB('@4,16'), '\topens @9,1 when bell rung, open like @10,1\n' + BOB('@4,16')],
	['T2', 'deep snow waits for one event', '\tdeep snow @2,16..@21,18 until Potion\n', '\tdeep snow @2,16..@21,18 until bell rung\n' + BOB('@4,13')],
	['D10', 'there is a way round', { G: fight('GEODUDE').replace('@4,5', '@3,11'), sub: { G: ['\tleader', '\topens @6,9 when all beaten, shut like @4,9\n\tleader'] } }, { G: fight('GEODUDE').replace('@4,5', '@3,11'), sub: { G: ['\tleader', '\topens @1,9..@11,9 when all beaten, shut like @4,9\n\tleader'] } }, { warn: true }],
	['P1', 'losing line', fight('SHINX').replace('\t\tbeaten "Oh."\n', ''), fight('SHINX')],
	['P2', 'more than 6', fight(Array(7).fill('SHINX').join(', ')), fight(Array(6).fill('SHINX').join(', '))],
	['P3', 'two trainers would be called', fight('SHINX') + fight('BIDOOF').replace('@4,5', '@8,5'), fight('SHINX') + fight('BIDOOF').replace('@4,5', '#two @8,5').replace('lass #two', 'lass#two')],
	['P4', 'says nothing when no state is true', man('\n\t\tafter STONE BADGE: "Hi."'), man('\n\t\tafter STONE BADGE: "Hi."\n\t\tthen: "Ho."')],
	['P5', 'can never speak', man('\n\t\tthen: "Ho."\n\t\tafter STONE BADGE: "Hi."'), man('\n\t\tafter STONE BADGE: "Hi."\n\t\tthen: "Ho."')],
	['P6', 'a trader can only trade', man('\n\t\ttrade BIDOOF for SHINX\n\t\t"Hi."'), man('\n\t\ttrade BIDOOF for SHINX')],
	['P7', 'is never given', { sub: { G: [' ; badge', ''] } }, {}],
	['O1', 'again and again', man('\n\t\t"Here." ; give Potion'), man('\n\t\tonce: "Here." ; give Potion\n\t\tthen: "Hi."')],
	['O2', 'share a memory', '\thidden Potion @4,3\n\thidden Potion @8,3\n', '\thidden Potion @4,3\n\thidden Potion#b @8,3\n'],
	['O3', 'never set', man('\n\t\tafter bell rung: "Hi."\n\t\tthen: "Ho."'), man('\n\t\tbefore bell rung: "Hi." ; set bell rung\n\t\tthen: "Ho."')],
	['O4', 'nobody asks', man('\n\t\tonce: "Hi." ; set bell rung\n\t\tthen: "Ho."'), man('\n\t\tbefore bell rung: "Hi." ; set bell rung\n\t\tthen: "Ho."'), { warn: true }],
	['O5', 'can never happen', man(', from bell rung\n\t\tbefore wind gone: "Hi." ; set bell rung\n\t\tthen: "Ho." ; set bell rung\n\t\t').replace(/\n\t\t\n$/, '\n').replace('before wind gone', 'before STONE BADGE'), man('\n\t\tbefore bell rung: "Hi." ; set bell rung\n\t\tthen: "Ho."')],
	['O6', 'was in the game already', { ledger: { flags: ['FLAG_TRIAL_EV_OLD_BELL'] } }, { ledger: { flags: ['FLAG_TRIAL_EV_OLD_BELL'] }, R: '\tretired FLAG_TRIAL_EV_OLD_BELL\n' }],
	['O8', 'never sees line', man('\n\t\tbefore bell rung: "Hi." ; set bell rung ; "Here." ; give Potion\n\t\tthen: "Ho."'), man('\n\t\tbefore bell rung: "Hi." ; give Potion ; set bell rung ; "There."\n\t\tthen: "Ho."')],
	['O7', 'without a test that you have it', man('\n\t\tbefore bell rung: "Give!" ; take Potion ; set bell rung\n\t\tthen: "Ho."'), man('\n\t\tafter bell rung: "Ho."\n\t\tif Potion: "Give!" ; take Potion ; set bell rung\n\t\tthen: "No POTION?"')],
	['S1', 'comes after something has changed', scene(step, 'give Potion', 'PIP enters from north to @10,6', 'battle PIP (SHINX)', '\tbeaten "Oh."', 'PIP leaves north'), scene(step, 'PIP enters from north to @10,6', 'battle PIP (SHINX)', '\tbeaten "Oh."', 'give Potion', 'PIP leaves north')],
	['S2', 'no way for', scene(step, 'PIP enters from north to @0,0', 'PIP leaves north'), scene(step, 'PIP enters from north to @10,6', 'PIP leaves north')],
	['S3', 'onto', talk('you walk to @12,12', 'ANNA walks to @12,12', 'ANNA goes home'), talk('you walk to @12,12', 'ANNA walks to @13,11', 'ANNA goes home')],
	['S4', 'on stage at the end', scene(step, 'PIP enters from north to @10,6', 'PIP "Hi."'), scene(step, 'PIP enters from north to @10,6', 'PIP "Hi."', 'PIP leaves north')],
	['S5', 'you are left', corner('@2,3'), corner('@2,4')],
	['S6', 'the tile that starts it', scene('every time, step on @3,12', '"A cold wind."'), scene('every time, step on @3,12', '"A cold wind."', 'you walk right 1')],
	['S8', 'the hole there takes you away first', { Y: '\thole @10,7..@11,7 -> Hut@4,5\n' + scene('once, step on @10,7..@11,7', '"Ooh."', 'you walk down 1') }, { Y: '\thole @10,7 -> Hut@4,5\n' + scene('once, step on @11,7', '"Ooh."', 'you walk down 1') }, { also: 'S7' }],
	['S8', 'two scenes start', scene(`${step}, if bell rung`, '"One."') + scene(`${step}, if Potion`, '"Two."').replace('Test', 'Other') + BOB('@4,3'), scene(`${step}, if bell rung`, '"One."') + scene(`${step}, if not bell rung`, '"Two."').replace('Test', 'Other') + BOB('@4,3')],
	['T2', 'this speech is empty', man(', ""'), man(', "Hi."')],
	['T2', 'has no letter from A to Z', man('\n\t\tbefore 鐘: "A." ; set 鐘\n\t\tthen: "B."'), man('\n\t\tbefore 鐘 bell: "A." ; set 鐘 bell\n\t\tthen: "B."'), { also: 'O3' }],
	['T2', "a mould's name is one word", '\tmould red box(AT)\n\t\thidden Potion AT\n\tuse box(@4,3)\n', '\tmould redbox(AT)\n\t\thidden Potion AT\n\tuse redbox(@4,3)\n', { also: 'T2' }],
	['T2', 'is a comma missing before', man(' "Hi."'), man(', "Hi."'), { also: 'P4' }],
	['T2', 'take "caught:" away', '\tstanding SHINX @18,19\n\t\tfight, boss, no catching\n\t\t\tgone: "Gone."\n\t\t\tcaught: "Yours."\n', '\tstanding SHINX @18,19\n\t\tfight, boss\n\t\t\tgone: "Gone."\n\t\t\tcaught: "Yours."\n'],
	['T2', 'when you win is written: beaten', scene(step, 'PIP enters from north to @10,6', 'battle PIP (SHINX)', '\tlost "Oh."', 'PIP leaves north'), scene(step, 'PIP enters from north to @10,6', 'battle PIP (SHINX)', '\tbeaten "Oh."', 'PIP leaves north')],
	['T2', 'nothing stands under a line "door ..."', { sub: { Y: ['-> room Hut', '-> room Hut\n\t\tclosed until bell rung "It is locked."'] }, F: BOB('@4,3') }, { sub: { Y: ['-> room Hut', '-> room Hut   closed until bell rung "It is locked."'] }, F: BOB('@4,3') }],
	['T7', 'a menu shows', man('\n\t\tchoose "Who?" {player}, Me\n\t\t\tMe: "Me."'), man('\n\t\tchoose "Who, {player}?" You, Me\n\t\t\tMe: "Me."')],
	['P3', 'two moulds are called', '\tmould box(AT)\n\t\thidden Potion AT\n\tmould box(AT)\n\t\thidden Ether AT\n\tuse box(@4,3)\n', '\tmould box(AT)\n\t\thidden Potion AT\n\tmould crate(AT)\n\t\thidden Ether AT\n\tuse box(@4,3)\n'],
	['P5', 'this can never be heard', `${man(', "Hello."')}${scene('every time, talk to ANNA', '"Once more."')}`, `${man(', "Hello."')}${scene('once, talk to ANNA', '"Once more."')}`, { warn: true }],
	['O1', 'as "end for now" lets you come back', scene(step, 'give Potion', 'ask "Go on?"', '\tyes: "Good."', '\tno: "Later." ; you walk down 1 ; end for now'), scene(step, 'ask "Go on?"', '\tyes: "Good."', '\tno: "Later." ; you walk down 1 ; end for now', 'give Potion')],
	['O1', 'since the question', man('\n\t\tonce:\n\t\t\task "Potion?"\n\t\t\t\tyes: give Potion ; ask again\n\t\t\t\tno: "Bye."\n\t\tthen: "Hi."'), man('\n\t\tonce:\n\t\t\task "Potion?"\n\t\t\t\tyes: give Potion\n\t\t\t\tno: "Why?" ; ask again\n\t\tthen: "Hi."')],
	['O2', 'share', '\thidden Potion @4,3 ; hidden Potion @8,3\n', '\thidden Potion @4,3 ; hidden Potion#b @8,3\n'],
	['O2', 'would share one name', fieldGym('Open'), fieldGym('Shut')],
	['O2', 'would share one name', { sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tYard Hut\n'] }, Y: '\tdoor @door3 -> Yard Hut@mat\n', files: { 'places/YardHut.txt': FIELD_GYM.replace('Field Gym', 'Yard Hut') } }, { sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tYard Shed\n'] }, Y: '\tdoor @door3 -> Yard Shed@mat\n', files: { 'places/YardShed.txt': FIELD_GYM.replace('Field Gym', 'Yard Shed') } }, { also: 'D2' }],
	['O4', 'nobody uses it', { R: '\tpicture guard = OLD_MAN_1\n\tclass guard = Guitarist\n' }, { R: '\tpicture guard = OLD_MAN_1\n\tclass guard = Guitarist\n', F: fight('SHINX').replace('lass', 'guard') }, { warn: true }],
	['O6', 'was never in the game', { R: '\tretired FLAG_TRIAL_EV_OLD_BELL\n' }, {}],
	['O6', 'is still in use', { ledger: { flags: ['FLAG_TRIAL_EV_BELL_RUNG'] }, F: BOB('@4,3'), R: '\tretired FLAG_TRIAL_EV_BELL_RUNG\n' }, { ledger: { flags: ['FLAG_TRIAL_EV_BELL_RUNG'] }, F: BOB('@4,3') }],
	['O6', 'nothing here would be called', { ledger: { flags: ['FLAG_TRIAL_EV_OLD_BELL'] }, F: BOB('@4,3'), R: '\trenamed FLAG_TRIAL_EV_OLD_BELL -> FLAG_TRIAL_EV_NEW_BELL\n' }, { ledger: { flags: ['FLAG_TRIAL_EV_OLD_BELL'] }, F: BOB('@4,3'), R: '\trenamed FLAG_TRIAL_EV_OLD_BELL -> FLAG_TRIAL_EV_BELL_RUNG\n' }, { also: 'O6' }],
	['W9', 'both an event and a fight', { F: fight('SHINX') + man(', until nell beaten\n\t\t"Ding." ; set nell beaten', '@4,3') }, { F: fight('SHINX') + man(', until nell gone\n\t\t"Ding." ; set nell gone', '@4,3') }],
	['W7', 'nothing in the game knows the flag', { R: '\toutside ferry open = FLAG_SYS_GAME_CLAER\n', F: man(', from outside ferry open, "Hi."') }, { R: '\toutside ferry open = FLAG_SYS_GAME_CLEAR\n', F: man(', from outside ferry open, "Hi."') }, { also: ['O3', 'P4'] }],
	['W11', 'tells no class', fight('SHINX').replace('lass', 'OLD_MAN_1'), fight('SHINX', ', class Gentleman').replace('lass', 'OLD_MAN_1'), { warn: true }],
	['R5', 'gender', man('\n\t\tif you are a girl: "Miss."\n\t\tthen: "Sir."'), man('\n\t\tthen: "You."'), { lack: ['gender'] }],
	['R5', 'levels 1 to 6', {}, null, { warn: true, lack: ['levels'] }],
	['S7', 'walk round', { sub: { R: ['Field@start', 'Yard@square'] }, F: scene('once, step on @10,8', '"A cold wind."') + '\titem Potion @4,12\n' }, { sub: { R: ['Field@start', 'Yard@square'] }, F: scene(step, '"A cold wind."') + '\titem Potion @4,12\n' }, { warn: true }],
	['S8', 'two scenes start', scene(step, '"One."') + scene(step, '"Two."').replace('Test', 'Other'), scene(step, '"One."') + scene('once, step on @10,9..@11,9', '"Two."').replace('Test', 'Other')],
	['S9', 'nothing can follow a warp', talk('warp to Yard@square', '"Where?"'), talk('"Where?"', 'warp to Yard@square')],
	['S10', 'you can stand on', scene('once, step on @3,12..@13,12', 'PIP enters from north to @10,10', 'PIP walks beside you', 'PIP leaves north'), scene(step, 'PIP enters from north to @10,6', 'PIP walks beside you', 'PIP leaves north')],
	['S11', 'wanders', `${man(', wanders 1, "Hello."')}${scene(step, 'ANNA walks to @10,10', 'ANNA goes home')}`, `${man(', "Hello."')}${scene(step, 'ANNA walks to @10,10', 'ANNA goes home')}`],
	['S12', 'ways through', talk(...Array.from({ length: 10 }, (_, i) => `ask "Question ${i + 1}?"\n\t\t\tyes: set answer ${i + 1}\n\t\t\tno: "No."`)), talk('ask "Question?"\n\t\t\tyes: "Yes."\n\t\t\tno: "No."')],
	['S13', 'goes round for ever', talk('ask "Well?"\n\t\t\tyes: ask again\n\t\t\tno: ask again'), talk('ask "Well?"\n\t\t\tno: "Please." ; ask again')],
	['R1', 'has no file', { sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tMoor\n'] } }, { sub: { R: ['\t\tGym\n', '\t\tGym\n\t\tMoor todo\n'] } }],
	['D6', 'never', { sub: { F: [ground('ROUTE_1'), 'LAYOUT_TRIAL_NORTH'] } }, { sub: { F: [ground('ROUTE_1'), 'LAYOUT_TRIAL_NORTH'], R: ['\t\tGym\n', '\t\tGym\n\t\tMoor todo\n'] }, Y: '\tdoor @door3 -> Moor@door\n' }],
	['R5', 'needs an engine part', scene(step, 'PIP enters from north to @10,6', 'battle PIP (SHINX), may lose', '\tbeaten "Oh."', 'PIP leaves north'), scene(step, 'PIP enters from north to @10,6', 'battle PIP (SHINX)', '\tbeaten "Oh."', 'PIP leaves north'), { lack: ['canLose'] }],
	['R6', 'tied to one map', '\tthin ice @4,3..@8,5\n', man(', "Hi."')],
	['R7', 'todo', { F: '\ttodo "a lake"\n', }, {}, { release: true }],
];
