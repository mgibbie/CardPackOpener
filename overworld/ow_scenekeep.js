// ow_scenekeep.js — a half-done scene across a reload: who stood where when its note was taken, and how it goes on.
// (scene_note.js says why there is a note and what it is worth; events.js writes it as the script runs.)
import * as Story from './events.js';
import { cutscene, npcs, player, world } from './ow_core.js';
import { cutsceneCtx, placedHere } from './ow_cutscenes.js';
import { sceneBlack } from './ow_fade.js';
import { placeNow } from './ow_input.js';
import { notePostBattleFinished, postBattleDue, setPostBattleDue } from './ow_progression.js';
import { S } from './ow_state.js';
import { inMapSetup, placeAfterScene } from './ow_story.js';
import { saveParty } from './party.js';
import { isTabPaused } from './tab_lock.js';

// WHAT YOU OWN, AS A NUMBER. A screen of its own (a counter, a gift that is chosen) does its thing while the script waits, and
// says nothing about it. If what is saved is not what it was when the screen opened, it has done it, and is not opened again.
const OWNED = ['magepunk_bag_v1', 'magepunk_party_v1', 'magepunk_box_v1', 'magepunk_money', 'magepunk_coins_v1', 'magepunk_daycare', 'magepunk_decor_v1'];
function owned() {
	let h = 2166136261;
	for (const k of OWNED) {
		let s = null; try { s = localStorage.getItem(k); } catch (e) { /* storage gone */ }
		for (let i = 0, t = s ?? '-'; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
		h = Math.imul(h ^ 31, 16777619);
	}
	const t = Story.lastingStory();
	for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
	return h >>> 0;
}
let ownedAtBoot = 0;
/** At boot, with the save as it was left (the account's newer one fetched) and nothing of this visit written yet. */
export function lookAtSave() { ownedAtBoot = owned(); }

const events = () => world.current?.map?.object_events || [];
let again = null;              // the place a note was taken up at, and how often it has been: { at, tries }
const TRIES = 4;               // a scene that never gets past one spot (it hangs the page) is let go in the end

/** What the running scene knows of its own note. null: this one keeps none (a map's own setup, a friend's world). */
export function sceneKeep({ talker, scriptLabel, tune }) {
	if (inMapSetup() || S.visiting) return null;
	const map = world.current, met = new Set();
	let seen = null;
	const keep = {
		did: false,   // the engine did something for this script before it began (a trigger that fires once, marked)
		meet: n => { if (n?.ev) met.add(n); return n; },
		due: () => !!postBattleDue(),
		// before a screen of its own: what there is, to be compared
		look(on) { if (on) { saveParty(S.party); seen = owned(); } else seen = null; },
		moved() { const was = seen; seen = null; return was != null && was !== owned(); },
		write(at, screen) {
			if (isTabPaused()) return;
			if (world.current !== map) { Story.dropScene(); return; }
			const evs = events(), who = {}, key = JSON.stringify(at.frames);
			for (const n of met) { const i = evs.indexOf(n.ev); if (i >= 0) who[i] = [n.tx, n.ty, n.facing, !!n.hidden, !!n.forceShown]; }
			Story.saveScene({ v: 1, ...at, place: placeNow(), you: [player.tx, player.ty, player.facing, player.elev, !!player.surfing],
				who, placed: { ...placedHere() }, talker: talker?.ev ? evs.indexOf(talker.ev) : -1, script: scriptLabel || null,
				tune: tune(), black: sceneBlack.target === 1 && sceneBlack.owner === cutscene.cur, outcome: S.lastBattleOutcome ?? null, beat: postBattleDue(),
				...(screen && { owned: owned() }), ...(again?.at === key && { tries: again.tries }) });
		},
	};
	if (talker) keep.meet(talker);
	return keep;
}

/** Where to start from: the note's place, if you were taken there and had not taken a step of your own yet. */
export function scenePlace(saved) {
	const at = Story.savedScene()?.place;
	return at?.map && at.map !== saved?.map ? at : saved;
}

// the people of the scene to where they stood; who the map does not bring on by itself is brought
async function layPeople(note, ctx) {
	const evs = events();
	for (const [i, [x, y, facing, hidden, forced]] of Object.entries(note.who || {})) {
		let n = ctx.npcById(i);
		if (!n && !hidden && evs[i]) { await npcs.spawn(evs[i]).catch(() => null); n = ctx.npcById(i); }
		if (!n) continue;
		n.tx = x; n.ty = y; n.px = x * 16; n.py = y * 16; n.facing = facing;
		n.hidden = hidden;
		if (!hidden) { n.flagHidden = false; n.forceShown = forced; }
	}
}
/** At boot, once the map stands: go on with the scene the page was closed in. false: there is none, or it cannot be. */
export async function resumeSavedScene() {
	const note = Story.savedScene();
	if (!note || S.visiting || cutscene.blocking) return false;
	const past = note.owned != null && note.owned !== ownedAtBoot;
	if (note.first && !past) { Story.dropScene(); return false; }   // (nothing had been done yet: it begins again)
	const at = JSON.stringify(note.frames), top = note.frames?.[note.frames.length - 1];
	const says = /^(msg|say|prompt|multichoice|menu)$/.test(top?.op || top?.ops?.[top.i]?.op || '');   // (it waits for YOU: closed there as often as you like)
	const tries = says ? 0 : (note.tries || 0) + 1;
	if (note.v !== 1 || note.place?.map !== world.current?.name || tries > TRIES) { Story.dropScene(); return false; }
	again = { at, tries };
	Story.saveScene({ ...note, tries });   // (first, so that a page that hangs in it is counted)
	const talker = events()[note.talker] || null;
	const keepPlace = placeAfterScene();
	const who = cutsceneCtx(null, note.script);
	const loading = S.loading;
	S.loading = true;
	try { await layPeople(note, who); } finally { S.loading = loading; }
	const person = talker ? who.npcById(String(note.talker)) : null;
	if (person) S.lastTalkedNpc = person;
	const ctx = cutsceneCtx(person, note.script);
	for (const i of Object.keys(note.who || {})) ctx.npcById(i);   // (its people, as the scene had met them)
	Object.assign(placedHere(), note.placed || {});
	const [x, y, facing, elev, surfing] = note.you;
	player.setTile(x, y); player.facing = facing; player.elev = elev; player.surfing = surfing;
	if (note.tune) ctx.sceneMusic(note.tune);
	if (note.outcome != null) S.lastBattleOutcome = note.outcome;
	setPostBattleDue(note.beat || null);
	const ok = cutscene.takeUp(S.mapScripts, note, ctx, () => { saveParty(S.party); notePostBattleFinished(); keepPlace(); }, past);
	if (!ok) { console.warn('[scene] its script has changed since: let go', note.script); setPostBattleDue(null); Story.dropScene(); return false; }
	if (note.black && sceneBlack.target) sceneBlack.alpha = 1;
	return true;
}
