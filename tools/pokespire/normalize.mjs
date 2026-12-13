// normalize.mjs — ONE VOCABULARY for Pokespire's hand-made cards. Five makers wrote tools/pokespire/curated_*.json side by
// side and named some of the same ideas twice; the generator passes every curated card through here so the engine has one
// word for each (tools/pokespire_vocab.mjs lists what is left). The curated files are kept as they were written.

// an op's other name -> [its one name, field renames]
const OPS = {
	fixedDmg: ['dmgFixed'],
	dmgTaken: ['retaliate'],
	randomOf: ['random', { options: 'rolls' }],
	callMove: ['playCard'],
	dmgTargetHp: ['dmgScaleTargetHp', { max: 'n' }],
	returnCard: ['returnExhausted'],
	recycle: ['returnExhausted'],
	cleanse: ['removeCond', { conds: 'cond' }],
	copyAbility: ['ability', null, { act: 'copy' }],
	setAbility: ['ability', null, { act: 'set' }],
	giveAbility: ['ability', null, { act: 'give' }],
	gainAbility: ['ability', null, { act: 'gain' }],
	swapAbility: ['ability', null, { act: 'swap' }],
	suppressAbility: ['ability', null, { act: 'suppress' }],
};
const CONDS = { infatuation: 'infatuated', swift: 'haste', magnetrise: 'lifted', foresight: 'identified' };
const TOS = { attacker: 'source' };
const MODS = { retype: 'convertType', noHeal: 'foeNoHeal', seeIntents: 'foresee', noTrap: 'untrappable', pierceImmune: 'ignoreImmune', weatherImmune: 'noWeatherDamage' };
const IFS = { moveTag: 'tag', statused: 'hasStatus' };

function ifOf(o) {
	if (!o || typeof o !== 'object') return o;
	const out = {};
	for (const [k, v] of Object.entries(o)) {
		if (k === 'physical') { out.category = v ? 'Physical' : 'Special'; continue; }
		out[IFS[k] || k] = v;
	}
	return out;
}
function fxOf(list) {
	return (list || []).flatMap((f0) => {
		if (!f0 || typeof f0 !== 'object') return [f0];
		let f = { ...f0 };
		// (Fissure's one-hit KO, as the other three: deal 12, then a non-boss at 30% or less faints)
		if (f.op === 'ohko') return [{ op: 'dmg', n: 12 }, { op: 'execute', hpBelow: 0.3, notBoss: true }];
		// (a self-KO: damage equal to your HP, then your active Pokemon faints)
		if (f.op === 'selfKO') return [{ op: 'dmgUserHp' }, { op: 'faintSelf' }];
		const r = OPS[f.op];
		if (r) {
			const [name, fields, extra] = r;
			const g = { op: name };
			for (const [k, v] of Object.entries(f)) if (k !== 'op') g[(fields && fields[k]) || k] = v;
			f = { ...g, ...(extra || {}) };
		}
		if (f.cond && CONDS[f.cond]) f.cond = CONDS[f.cond];
		if (f.to && TOS[f.to]) f.to = TOS[f.to];
		if (f.if) f.if = ifOf(f.if);
		if (f.fx) f.fx = fxOf(f.fx);
		if (f.rolls) f.rolls = f.rolls.map((x) => ({ ...x, fx: fxOf(x.fx) }));
		return [f];
	});
}
function modOf(p) {
	let q = { ...p };
	if (q.mod === 'dmgTaken') q = q.minus != null ? { ...q, mod: 'takenMinus', n: q.minus } : { ...q, mod: 'takenMult' };
	if (MODS[q.mod]) q.mod = MODS[q.mod];
	if (q.cond && CONDS[q.cond]) q.cond = CONDS[q.cond];
	if ('physical' in q) { q.category = q.physical ? 'Physical' : 'Special'; delete q.physical; }
	return q;
}
/** A hand-made card in the one vocabulary. */
export function normalize(card) {
	const c = { ...card };
	if (c.fx) c.fx = fxOf(c.fx);
	if (c.triggers) c.triggers = c.triggers.map((t) => ({ ...t, ...(t.if ? { if: ifOf(t.if) } : {}), fx: fxOf(t.fx) }));
	if (c.passive) c.passive = c.passive.map(modOf);
	return c;
}

/** The abilities the game's data names by their raw id (overworld/data/species_abilities.json _names): their names. */
export const ABILITY_NAMES = {
	snowwarning: 'Snow Warning', stickyhold: 'Sticky Hold', stancechange: 'Stance Change', defiant: 'Defiant', gluttony: 'Gluttony',
	waterabsorb: 'Water Absorb', slushrush: 'Slush Rush', overcoat: 'Overcoat', unaware: 'Unaware', snowcloak: 'Snow Cloak',
	anticipation: 'Anticipation', poisonpoint: 'Poison Point', angerpoint: 'Anger Point', galvanize: 'Galvanize', forecast: 'Forecast',
	zenmode: 'Zen Mode', gorillatactics: 'Gorilla Tactics', tanglinghair: 'Tangling Hair', berserk: 'Berserk', illusion: 'Illusion',
	aftermath: 'Aftermath', iceface: 'Ice Face', furcoat: 'Fur Coat', cudchew: 'Cud Chew', quickfeet: 'Quick Feet',
	neutralizinggas: 'Neutralizing Gas', shieldsdown: 'Shields Down', hungerswitch: 'Hunger Switch', prismarmor: 'Prism Armor',
	neuroforce: 'Neuroforce', zerotohero: 'Zero to Hero', pastelveil: 'Pastel Veil', surgesurfer: 'Surge Surfer',
	wanderingspirit: 'Wandering Spirit', quickdraw: 'Quick Draw', curiousmedicine: 'Curious Medicine', mimicry: 'Mimicry',
	mistysurge: 'Misty Surge', unseenfist: 'Unseen Fist', schooling: 'Schooling', aurabreak: 'Aura Break', powerconstruct: 'Power Construct',
};
