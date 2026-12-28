// ow_tower.js — the BATTLE TOWER's MULTI BATTLES: who can stand beside you, and choosing them (the run itself is
// ow_frontier.js). You bring two POKeMON and your partner two, against two trainers with two each. As in the original,
// the partner is asked before the run and stays for all of it, and the run is lost when YOUR two are down.
// The trainers are of this game's own making: each class loves its own types, and its whole team is of them.
import * as BC from '../site/ui/canvas.js';
import { MULTI_B_PRESSED, startChoice } from './choice.js';
import { getImage } from './engine.js';
import * as Frontier from './frontier.js';
import { battle, dialog } from './ow_core.js';
import { S } from './ow_state.js';

// class, walking sheet (data/people), the types they love, the names they go by, and what they say when you ask
const CLASSES = [
	['HIKER', 'hiker', ['Rock', 'Ground'], ['BORIS', 'OTTO'], 'I walked up all the stairs to get here. We will not be pushed over!'],
	['BUG CATCHER', 'bug_catcher', ['Bug'], ['NILS', 'PIP'], 'I have a net, two friends and no fear at all!'],
	['SAILOR', 'sailor', ['Water'], ['HANK', 'MORTEN'], 'I have fought through worse weather than this. Come aboard!'],
	['BLACK BELT', 'blackbelt', ['Fighting'], ['KENJI', 'TORU'], 'One thousand punches before breakfast. I am ready!'],
	['FISHERMAN', 'fisher', ['Water', 'Ice'], ['WALT', 'ERNIE'], 'They bite better up here, you know. Need a hand?'],
	['CHANNELER', 'channeler', ['Ghost'], ['EDNA', 'MAB'], 'The spirits say the two of us win. They are sometimes right.'],
	['SCIENTIST', 'scientist', ['Electric', 'Steel'], ['LINUS', 'WERNER'], 'I have done the sums, and we come out ahead.'],
	['CAMPER', 'camper', ['Grass', 'Ground'], ['TIM', 'JONAS'], 'I pitched my tent in the lobby. When do we start?'],
	['PICNICKER', 'picnicker', ['Grass', 'Fairy'], ['HEDY', 'JUNE'], 'I packed sandwiches for four. Let us make a day of it!'],
	['BIRD KEEPER', 'sinnoh_bird_keeper', ['Flying'], ['ROBIN', 'PERCH'], 'From above, every battle looks easy!'],
	['DRAGON TAMER', 'sinnoh_dragon_tamer', ['Dragon'], ['ALARIC', 'VAUGHN'], 'My dragons listen to me, on most days.'],
	['PSYCHIC', 'sinnoh_psychic_f', ['Psychic'], ['IONA', 'SELENE'], 'You were about to ask me. Yes.'],
	['AROMA LADY', 'sinnoh_aroma_lady', ['Grass', 'Poison'], ['FLEUR', 'MYRTLE'], 'Breathe in. Now, shall we go and win?'],
	['GUITARIST', 'sinnoh_guitarist', ['Electric', 'Dark'], ['RIFF', 'DEX'], 'You take the melody, I will bring the noise!'],
	['SKIER', 'sinnoh_skier_f', ['Ice'], ['ANJA', 'BRITT'], 'Downhill or uphill, I never slow down!'],
	['GENTLEMAN', 'gentleman', ['Normal', 'Fire'], ['ALBERT', 'CECIL'], 'A battle fought in good company is half won.'],
].map(([title, sheet, types, names, line]) => ({ title, sheet, types, names, line }));
const YOURS = 2, ASKING = 6;   // the POKeMON each side of the pair brings, and how many trainers wait in the room

const total = m => Object.values(battle.data?.species?.[m.speciesId]?.baseStats || {}).reduce((a, b) => a + b, 0);
const drawn = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** `n` trainers of different classes with their two POKeMON each: grown ones, but none as strong as the legendary ones. */
function trainers(n, level) {
	const out = [];
	for (const c of drawn(CLASSES)) {
		const party = Frontier.genTeam(battle.data, level, YOURS, null, m => (m.types || []).some(t => c.types.includes(t)) && total(m) >= 420 && total(m) <= 555);
		if (party.length === YOURS) out.push({ name: `${c.title} ${c.names[Math.floor(Math.random() * c.names.length)]}`, sheet: c.sheet, line: c.line, party });
		if (out.length === n) break;
	}
	return out;
}
/** The two trainers of a MULTI BATTLE: { name, foe }, their POKeMON in turns, so each leads with one. */
export function foePair(level) {
	const [a, b] = trainers(2, level);
	return b ? { name: `${a.name} & ${b.name}`, foe: a.party.flatMap((m, i) => [m, b.party[i]]) } : { name: 'FRONTIER TRAINERS', foe: Frontier.genTeam(battle.data, level, YOURS * 2) };
}

const canFight = () => (S.party || []).filter(m => m && !(m.isEgg || m.egg) && m.curHP > 0);
const called = m => m.nickname || m.name;
/** Fewer than two that can fight: no DOUBLE and no MULTI BATTLE. */
export const tooFew = () => canFight().length < 2;

/** Ask which two POKeMON go in and who goes with you, then `go({ picks, partner })`. Nothing starts when you cancel. */
export function chooseTeam(level, go) {
	const all = canFight(), waiting = trainers(ASKING, level);
	const leave = () => dialog.open('Come back when you are ready for a MULTI BATTLE.');
	const ask = (promptText, options, onPick, back) => startChoice({ options: [...options, 'CANCEL'], ignoreB: false, list: 'TOWER_MULTIS', promptText,
		onPick: i => (i === MULTI_B_PRESSED || i >= options.length ? back() : onPick(i)) });
	const row = m => `${called(m)}  Lv ${m.level}`;
	const first = () => ask('Which POKeMON goes first?', all.map(row), i => second(all[i]), leave);
	const second = a => { const rest = all.filter(m => m !== a); ask(`${called(a)} goes first. And who goes second?`, rest.map(row), i => partner([a, rest[i]]), first); };
	const partner = picks => ask('Who will be your partner?', waiting.map(t => `${t.name}: ${t.party.map(m => m.name).join(', ')}`), i => meet(picks, waiting[i]), () => second(picks[0]));
	const meet = (picks, t) => dialog.open(`${t.name}: ${t.line}\n\n${t.party.map(m => `${m.name} knows ${m.moves[0]?.name || 'a lot'}`).join(', and ')}.\n\nTeam up?   Z = Yes   X = Someone else`,
		no => (no === 'x' ? partner(picks) : go({ picks, partner: { name: t.name, party: t.party } })), partnerPicture(t));
	first();
}

const pics = {};
const pic = url => { if (!(url in pics)) { pics[url] = null; getImage(url).then(i => { pics[url] = i; }).catch(() => { }); } return pics[url]; };
/** Over the text box while they talk: the trainer between their two POKeMON. */
function partnerPicture(t) {
	const urls = [`data/people/${t.sheet}.png`, ...t.party.map(m => `data/pokemon/${m.sprite}`)];
	urls.forEach(pic);
	return (ctx, W, H, u, y) => {
		const w = 420 * u, h = 190 * u, x = (W - w) / 2, top = y - h - 14 * u, cx = W / 2, [who, ...mons] = urls.map(pic);
		BC.panel(ctx, x, top, w, h, u, { outline: 'light', r: 12 });
		ctx.save(); ctx.imageSmoothingEnabled = false;
		if (who) ctx.drawImage(who, 0, 0, 16, 32, cx - 34 * u, top + 12 * u, 68 * u, 136 * u);   // (its first frame faces you)
		mons.forEach((img, i) => {
			const mx = cx + (i ? 130 : -130) * u;
			if (img) { const k = Math.min(112 * u / img.width, 112 * u / img.height); ctx.drawImage(img, mx - img.width * k / 2, top + 142 * u - img.height * k, img.width * k, img.height * k); }
			BC.text(ctx, t.party[i].name, mx, top + 172 * u, u, { size: 18, align: 'center', color: BC.C.textSoft, maxW: 150 * u });
		});
		ctx.restore();
		BC.text(ctx, t.name, cx, top + 172 * u, u, { size: 18, align: 'center', color: BC.C.gold, maxW: 130 * u });
	};
}
