// pokespire/js/story.js — THE STORY A CAMPAIGN TELLS, AND ITS TRAINERS' FACES (Plans/POKESPIRE_PLAN.md, stage 9; owner,
// 2026-12-14). VIEW ONLY: words and pictures made from a run's view. Nothing here reads or changes a run.
//
// The faces are the game's OWN sprites (the people who walk its overworld, overworld/data/people, and those of the games it is
// built from, cut to pokespire/faces), never a newly drawn likeness. A trainer the game has no sprite of has no face here: their
// node keeps its badge or its icon.
import { CAMPAIGNS, STORY, BADGES } from './campaigns.js';
import { trainersOf } from './realmap.js';
import { SPECIES } from './species.js';

const D = '/overworld/data/people/';
const d = (...names) => Object.fromEntries(names.map((n) => [n, D + n.toLowerCase().replace(/[^a-z]+/g, '_').replace(/_$/, '') + '.png']));
const s = (...names) => Object.fromEntries(names.map((n) => [n, D + 'sinnoh_' + n.toLowerCase() + '.png']));
// (cut by tools/pokespire_gen_faces.py from the sheets of the games the overworld is built from: one frame each, clear behind)
const F = '/pokespire/faces/';
const f = (region, ...names) => Object.fromEntries(names.map((n) => [n, F + region + '_' + n.toLowerCase() + '.png']));
/** A campaign's people the game has a sprite of: { region: { name: the sheet's address } }. A sheet's first frame faces you. */
export const FACES = {
	kanto: { ...d('Brock', 'Misty', 'Lt. Surge', 'Erika', 'Koga', 'Sabrina', 'Blaine', 'Giovanni', 'Lorelei', 'Bruno', 'Agatha', 'Lance', 'Blue'), 'Team Rocket': D + 'rocket_m.png' },
	// (Johto's are Crystal's own people: half the height of the others, each at the foot of its frame)
	johto: { ...f('johto', 'Falkner', 'Bugsy', 'Whitney', 'Morty', 'Chuck', 'Jasmine', 'Pryce', 'Clair', 'Will', 'Koga', 'Bruno', 'Karen', 'Lance'), Silver: F + 'johto_rival.png', 'Team Rocket': F + 'johto_rocket.png', Archer: F + 'johto_archer.png' },
	hoenn: { ...f('hoenn', 'Roxanne', 'Brawly', 'Wattson', 'Flannery', 'Norman', 'Winona', 'Wallace', 'Steven', 'Sidney', 'Phoebe', 'Glacia', 'Drake', 'Archie'), 'Tate & Liza': F + 'hoenn_tate.png', 'Team Aqua': F + 'hoenn_aqua_member_m.png', May: D + 'rs_may.png' },
	// (Unova's, Kalos's, Alola's, Galar's and Paldea's, and Johto's Archer, are OUR OWN figures, drawn by tools/pokespire_gen_trainers.py for each trainer's job and type: new
	//  characters under the trainers' names, none a likeness of the games' character of that name)
	unova: { ...f('unova', 'Cilan', 'Lenora', 'Burgh', 'Elesa', 'Clay', 'Skyla', 'Brycen', 'Drayden', 'Shauntal', 'Marshal', 'Grimsley', 'Caitlin', 'Alder', 'Cheren', 'Ghetsis'), 'Team Plasma': F + 'unova_plasma.png' },
	kalos: { ...f('kalos', 'Viola', 'Grant', 'Korrina', 'Ramos', 'Clemont', 'Valerie', 'Olympia', 'Wulfric', 'Malva', 'Siebold', 'Wikstrom', 'Drasna', 'Diantha', 'Shauna', 'Lysandre'), 'Team Flare': F + 'kalos_flare.png' },
	alola: { ...f('alola', 'Ilima', 'Hala', 'Lana', 'Kiawe', 'Mallow', 'Olivia', 'Sophocles', 'Acerola', 'Kahili', 'Kukui', 'Hau', 'Guzma'), 'Team Skull': F + 'alola_skull.png' },
	galar: { ...f('galar', 'Milo', 'Nessa', 'Kabu', 'Bea', 'Opal', 'Melony', 'Piers', 'Raihan', 'Marnie', 'Bede', 'Gordie', 'Allister', 'Leon', 'Hop'), 'Macro Cosmos': F + 'galar_macro.png', 'Chairman Rose': F + 'galar_rose.png' },
	paldea: { ...f('paldea', 'Katy', 'Brassius', 'Iono', 'Kofu', 'Larry', 'Ryme', 'Tulip', 'Grusha', 'Rika', 'Poppy', 'Hassel', 'Geeta', 'Nemona', 'Penny'), 'Team Star': F + 'paldea_star.png' },
	sinnoh: { ...s('Roark', 'Gardenia', 'Maylene', 'Fantina', 'Byron', 'Candice', 'Volkner', 'Aaron', 'Bertha', 'Flint', 'Lucian', 'Cynthia', 'Barry', 'Cyrus'), 'Crasher Wake': D + 'sinnoh_wake.png', 'Team Galactic': D + 'sinnoh_galaxy_grunt_m.png' },
};
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** The address of a trainer's sprite sheet in a campaign, or '' (a random region's made-up people have none). */
export function faceOf(campaign, name) { const F = campaign && FACES[campaign]; return (F && Object.prototype.hasOwnProperty.call(F, name) && F[name]) || ''; }
/**
 * STAND-INS (owner, 2026-12-14: "The trainers all need their own sprite not the Pokemon leading their team"; asked
 * where from, with no sprite of them anywhere and none to be drawn: "Existing generic sprites"). Each trainer the games
 * here have no sprite of wears the closest trainer class the overworld already has: a photographer for a photographer,
 * a skier for an Ice leader. Nobody is drawn, and none is a likeness. Real sprites, once supplied, go in FACES and win.
 */
export const STANDINS = {
};
/** The address of the generic sprite that stands in for a trainer with none of their own, or ''. */
export function standInOf(campaign, name) { const S = campaign && STANDINS[campaign]; return (S && Object.prototype.hasOwnProperty.call(S, name) && S[name]) || ''; }
/**
 * Last of all a trainer is shown by their ACE (owner, 2026-12-14, "Keep the ace Pokémon" until a trainer has a sprite):
 * the species that leads their team in the campaign's own data, or '' for nobody of it. Nobody needs it today.
 */
export function aceOf(campaign, name) {
	const C = campaign && CAMPAIGNS[campaign];
	if (!C) return '';
	// (rules 32: the ace of their real team; '$starter' and '$other' are no species, so the one after them)
	const now = trainersOf(campaign).find((x) => x.name === name), real = now && now.team.find((x) => SPECIES[x] && SPECIES[x].p);
	if (real) return real;
	const g = C.gyms.find((p) => p.name === name) || C.e4.find((p) => p.name === name) || (C.champion.name === name && C.champion) || (C.villain.boss.name === name && C.villain.boss) || (C.rival.name === name && C.rival);
	const sp = g ? g.team[0] : C.villain.name === name ? C.villain.grunts[0] : '';
	return sp && SPECIES[sp] && SPECIES[sp].p ? sp : '';
}
/**
 * G6: the figures DRAWN for Pokespire (tools/pokespire_gen_trainers.py) have more than a face: three frames (stand, step,
 * cheer) and a portrait. Those are our own characters. A trainer shown by the game's own sprite has neither: nothing new
 * is drawn of them.
 */
const DRAWN = /^\/pokespire\/faces\/((?:unova|kalos|alola|galar|paldea)_[a-z_]+|johto_archer)\.png$/;
/** The file name of a trainer's drawn figure ('unova_elesa'), or '' when they are shown by the game's own sprite, or by none. */
export function drawnOf(campaign, name) { const m = DRAWN.exec(faceOf(campaign, name)); return m ? m[1] : ''; }
/** The address of a drawn trainer's three frames (48 x 32: stand, step, cheer), or ''. */
export const framesOf = (campaign, name) => (drawnOf(campaign, name) ? '/pokespire/frames/' + drawnOf(campaign, name) + '.png' : '');
/** The address of a drawn trainer's portrait (48 x 48), or ''. */
export const portraitOf = (campaign, name) => (drawnOf(campaign, name) ? '/pokespire/portraits/' + drawnOf(campaign, name) + '.png' : '');
/**
 * The card shown as a trainer's fight opens: who it is, against which of your Pokémon. v: a run's view; who: the fight's
 * banner ('Gym Leader Elesa (Electric)'); lead: { name, sprite } of your Pokémon. '' for a fight with no trainer in it.
 * A drawn trainer shows their portrait; one of the game's own sprites shows that sprite, as it is.
 */
export function vsHTML(v, who, lead) {
	const name = v && v.campaign ? nameInWho(who) : '';
	if (!name) return '';
	const port = portraitOf(v.campaign, name), face = faceOf(v.campaign, name);
	if (!port && !face) return '';
	const title = String(who).replace(name, '').replace(/\([^)]*\)/, '').trim(), type = (/\((\w+)\)\s*$/.exec(who) || [])[1] || '';
	const them = port ? `<img class="ps-vsport" src="${port}" alt="" width="48" height="48">` : `<span class="ps-vssprite" style="background-image:url('${face}')"></span>`;
	return `<div class="ps-vs${port ? ' has-portrait' : ' from-sprite'}" data-who="${esc(name)}" role="img" aria-label="${esc((lead && lead.name ? lead.name + ' against ' : '') + who)}">`
		+ `<div class="ps-vsbar"></div><div class="ps-vsyou">${lead && lead.sprite ? `<img class="ps-vsmon" src="${esc(lead.sprite)}" alt="">` : ''}<b>${esc((lead && lead.name) || '')}</b></div>`
		+ `<div class="ps-vsmid">VS</div><div class="ps-vsthem">${them}<b>${esc(name)}</b><em>${esc(title)}${type ? ' · ' + esc(type) : ''}</em></div></div>`;
}
/** A trainer's face as HTML: the first frame of the game's sprite of them, else of their stand-in, else their ace Pokémon's sprite, else ''. */
export function faceHTML(campaign, name, cls = '') {
	const f = faceOf(campaign, name);
	const g = f ? '' : standInOf(campaign, name);
	if (g) return `<span class="ps-face ps-standin${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(name)}" title="${esc(name)}" style="background-image:url('${g}')"></span>`;
	if (f) { const fr = framesOf(campaign, name); return `<span class="ps-face${fr ? ' has-frames' : ''}${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(name)}" title="${esc(name)}" style="background-image:url('${f}')${fr ? `;--frames:url('${fr}')` : ''}"></span>`; }
	const sp = aceOf(campaign, name);
	if (!sp) return '';
	const label = `${name}: ${SPECIES[sp].n}`;
	return `<span class="ps-face ps-ace${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(label)}" title="${esc(label)}" data-ace="${esc(sp)}" style="background-image:url('/overworld/data/pokemon/${esc(SPECIES[sp].p)}')"></span>`;
}
/** Who stands on a map's node in a campaign (a name), or '': a Gym's leader, the League's four in their order, the Champion,
 *  and on a story node the rival, the villain team or its boss. v: a run's view; nd: one of its map's nodes. */
export function nodeTrainer(v, nd) {
	const C = v && v.campaign && CAMPAIGNS[v.campaign];
	if (!C || !nd) return '';
	const act = v.act | 0;
	if (nd.type === 'gym') return (C.gyms[act] || {}).name || '';
	if (nd.type === 'champion') return C.champion.name;
	if (nd.type === 'e4') { const rows = (v.map || []).filter((row) => row.some((n) => n.type === 'e4')).map((row) => row[0].r); return (C.e4[rows.indexOf(nd.r)] || {}).name || ''; }
	if (nd.type === 'story') { const what = STORY[act]; return what === 'rival' ? C.rival.name : what === 'villain' ? C.villain.name : what === 'boss' ? C.villain.boss.name : ''; }
	return '';
}
/** Who a fight's banner names ("Gym Leader Brock (Rock)", "Blue, your rival", "Giovanni of Team Rocket", "Team Rocket grunts"). */
export function nameInWho(who) {
	const w = String(who || '');
	let m;
	if ((m = /^Gym Leader (.+?) \(\w+\)$/.exec(w))) return m[1];
	if ((m = /^(.+?) of the Elite Four \(\w+\)$/.exec(w))) return m[1];
	if ((m = /^Champion (.+)$/.exec(w))) return m[1];
	if ((m = /^(.+?), your rival$/.exec(w))) return m[1];
	if ((m = /^(.+?) grunts$/.exec(w))) return m[1];
	if ((m = /^(.+?) of (?!the Elite Four)(.+)$/.exec(w))) return m[1];
	return '';
}

// ---------------------------------------------------------------- the story's words
// Three lines of each region's own are written here (how it opens, what its villains are after, how it ends); the rest
// is told from the campaign's data (its towns, leaders, badges, rival and villains), so a change there changes the story.
export const TALE = {
	kanto: { open: 'You leave Pallet Town with one Pokémon and a map of eight Gyms.', plot: 'They steal Pokémon to sell, and their boss runs a Gym on the side.', end: 'The Hall of Fame records your team. Kanto has a new Champion, and the road home is short.' },
	johto: { open: 'New Bark Town is a windy place to start. The first Gym is three towns away.', plot: 'They say their old boss will come back if they shout loud enough over the radio.', end: 'The towers of Johto ring their bells for a new Champion.' },
	hoenn: { open: 'The moving van has barely stopped in Littleroot Town when your journey begins.', plot: 'They want to raise the sea over the land, and they will wake something old to do it.', end: 'The sea is calm and the land is dry. Hoenn has a new Champion.' },
	sinnoh: { open: 'Snow sits on the mountain that splits Sinnoh in two. Your road runs round it.', plot: 'Their leader talks of a new world with no spirit in it, made at the top of the mountain.', end: 'The mountain is quiet again. Sinnoh has a new Champion.' },
	unova: { open: 'Unova is bridges and big cities. You set out from a small town at its edge.', plot: 'They preach that Pokémon should be set free, while their leader plans to be the only one who keeps any.', end: 'The bridges are lit for a new Champion of Unova.' },
	kalos: { open: 'A letter, a starter and the long avenues of Kalos ahead of you.', plot: 'They want a beautiful world, and think it has room only for themselves.', end: 'The parade runs the whole avenue: Kalos has a new Champion.' },
	alola: { open: 'Four islands, and a trial on every one. Your island challenge starts today.', plot: 'They gave up on their own trials, and now spoil everyone else\'s.', end: 'Alola\'s first League has its first Champion, and the festival lasts all night.' },
	galar: { open: 'The stadium crowds of Galar are already singing. You have an endorsement and a train ticket.', plot: 'The Chairman fears the lights will go out in a thousand years, and will not wait a day to stop it.', end: 'The stadium roars for a new Champion of Galar.' },
	paldea: { open: 'The academy sends every student out on a treasure hunt. Yours starts at the gate.', plot: 'They were pushed out of school once, and built their bases so it could not happen again.', end: 'You found your treasure: the Champion rank, and the friends who walked with you.' },
};
/**
 * The story at this point of a campaign: { title, lines: [..] }, or null (a random region tells none).
 * v: a run's view. A map (act) is a chapter: where you are going, who is in the way, and who waits at the end.
 */
export function storyOf(v) {
	const C = v && v.campaign && CAMPAIGNS[v.campaign], T = C && TALE[v.campaign];
	if (!C || !T) return null;
	if (v.phase === 'won') return { title: 'Champion of ' + C.name, lines: [T.end] };
	const act = v.act | 0, lines = [];
	if (v.phase === 'starter') return { title: C.name, lines: [T.open, `Your rival, ${C.rival.name}, takes the starter that beats yours.`] };
	if (act >= C.gyms.length) {
		return { title: `Chapter ${C.gyms.length + 1}: the Pokémon League`, lines: [`All ${C.gyms.length} Gyms are beaten. ${C.e4.map((e) => e.name).join(', ')} stand between you and the Champion.`, `Champion ${C.champion.name} has not lost in a long time.`] };
	}
	const g = C.gyms[act], what = STORY[act];
	lines.push(act === 0 ? T.open : `With the ${BADGES[v.campaign][act - 1]} won, the road leads on to ${g.town}.`);
	if (what === 'rival') lines.push(`${C.rival.name} is on this road too, and wants a battle.`);
	else if (what === 'villain') lines.push(`${C.villain.name} grunts block the way. ${T.plot}`);
	else if (what === 'boss') lines.push(`${C.villain.boss.name}, who leads ${C.villain.name}, is here in person.`);
	lines.push(`${g.name}, who trains ${g.type} types, waits at the end of it.`);
	return { title: `Chapter ${act + 1}: ${g.town}`, lines };
}
/** The story as HTML for the page ('' with none). */
export function storyHTML(v) {
	const st = storyOf(v);
	return st ? `<div class="ps-story"><div class="ps-storytitle">${esc(st.title)}</div>${st.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>` : '';
}
