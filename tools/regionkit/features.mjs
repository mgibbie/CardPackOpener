// features.mjs: which parts the engine of this checkout has. The answer decides: write it, or say what is missing.
import fs from 'node:fs';
import path from 'node:path';

const SIGNS = {
	canLose: ['events.js', /op\.canLose/, 'a fight that may be lost'],
	shops: ['events.js', /op\.items\.map\(itemId\)/, 'a shop with goods of its own'],
	noCatch: ['events.js', /op\.noCatch/, 'a wild fight without catching'],
	clock: ['ow_unova.js', /case 'UnovaTime'/, 'morning, day and night'],
	raw: ['encounters.js', /grp\.raw/, 'a wild list with nothing mixed in'],
	desks: ['ow_unova.js', /'UnovaMoveTutor'/, 'move tutor, name rater, day care'],
	hall: ['ow_unova.js', /hallOfFame\(op\.region/, 'the HALL OF FAME of any region'],
	levels: ['ow_scaling.js', /POSTGAME_REGIONS/, 'levels that follow the player'],
	giftLevel: ['events.js', /postgameLevel/, 'a gift POKeMON at your level'],
	healPoint: ['ow_story.js', /SetHealPoint/, 'a nurse who sets the place you wake up'],
	badges: ['badges.js', /registerRegion/, 'badges in the case'],
	regionTable: ['flydata.js', /regions_extra/, 'the region table'],
	emote: ['events.js', /case 'emote'/, 'a mark over the head'],
	music: ['events.js', /case 'music'/, 'music in a scene'],
	black: ['events.js', /case 'black'/, 'a black screen'],
	giveMoney: ['events.js', /case 'givemoney'/, 'giving money'],
	abilities: ['ow_story.js', /e\.ability/, 'abilities in a team'],
	partner: ['events.js', /op\.partner\b.*TRAINER_/, 'a friend at your side'],
	gender: ['events.js', /checkplayergender/i, 'whether you are a boy or a girl'],
	tradeWords: ['trades.js', /\.ask\b/, 'a trader\'s own words'],
	cry: ['sound.js', /'cry:'/, 'the cry of a POKeMON in a scene'],
	tradeAny: ['trades.js', /wantsAny/, 'a trader who takes any POKeMON'],
	pairs: ['events.js', /op\.whoB/, 'two trainers who are both beaten at once'],
	together: ['events.js', /op\.also/, 'two people who walk at the same time'],
	treeGone: ['ow_fieldmoves.js', /kind === 'cut'.*setFlag/, 'a tree that stays gone'],
};
/** `lack`: parts to do without, though they are there (the test asks what the kit says then). */
export function readFeatures(engineDir, assume = [], lack = []) {
	const has = new Set(assume), seen = new Map();
	for (const [name, [file, re]] of Object.entries(SIGNS)) {
		const f = path.join(engineDir, file);
		if (!seen.has(f)) seen.set(f, fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
		if (re.test(seen.get(f)) && !lack.includes(name)) has.add(name);
	}
	return { has: n => has.has(n), names: () => Object.keys(SIGNS), say: n => SIGNS[n]?.[2] || n, unknown: assume.filter(a => !SIGNS[a]) };
}
/** Refuse what the engine cannot do. */
export function needs(ctx, c, name) {
	if (!ctx.F.has(name)) c.fail('R5', `needs an engine part this checkout has not got (${name}: ${ctx.F.say(name)})`);
}
/** Written all the same, with a word about it; a release refuses it. */
export function falls(ctx, node, name, instead) {
	if (!ctx.F.has(name)) ctx.falls.push({ node, msg: `the engine has no part "${name}" yet: ${instead}` });
}
