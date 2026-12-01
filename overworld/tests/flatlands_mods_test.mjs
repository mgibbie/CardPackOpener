// flatlands_mods_test.mjs — Flatlands stage 6, part 2: weapon modifiers and the Smith's reforging
// (flatlands/js/mods.js, pack.js, shop.js, creatures.js; Plans/FLATLANDS_PLAN.md section 4). Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, IT, WD, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const LT = await import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../flatlands/js/loot.js')).href);
const A = checker(), { MODS, ITEMS, RECIPES, C } = E;
const have = (s, k) => IT.count(s.inv, k), slotOf = (s, k) => s.inv.findIndex((x) => x && x.k === k);
const flat = () => E.newGame(1, { calm: 1, world: world(['........................', '........................', 'E.......................', '########################']) });

// ---------------------------------------------------------------- the modifiers
{
	const n = {}; for (let i = 0; i < 100; i++) { const m = E.pickMod(i); n[m] = (n[m] || 0) + 1; }
	A(J(n) === J({ '': 30, sharp: 20, keen: 15, swift: 15, heavy: 12, broken: 8 }), 'of 100 weapons: 30 plain, 20 Sharp, 15 Keen, 15 Swift, 12 Heavy, 8 Broken', J(n));
	const sw = ITEMS.sword_iron;
	A(E.dmgOf(sw, '') === 15 && E.dmgOf(sw, 'sharp') === 16 && E.dmgOf(sw, 'heavy') === 18 && E.dmgOf(sw, 'broken') === 12 && E.dmgOf(sw, 'keen') === 15, 'damage: an ironbark sword is 15 plain, 16 Sharp, 18 Heavy, 12 Broken');
	A(E.critOf('') === E.BASE_CRIT && E.critOf('keen') === E.BASE_CRIT + 12 && E.cdOf(22, 'swift') === 16 && E.cdOf(22, 'heavy') === 27 && E.cdOf(22, '') === 22, 'every weapon has a ' + E.BASE_CRIT + '% chance of a double blow, Keen 12 more; Swift strikes a quarter sooner, Heavy a quarter later');
	A(E.modName('keen', 'Copperleaf sword') === 'Keen copperleaf sword' && E.modName('', 'Sling') === 'Sling' && Object.values(MODS).every((m) => m.name && m.says), 'a weapon is named with its modifier, and each modifier says what it does');
}
// ---------------------------------------------------------------- made and found
{
	const s = flat(); E.setTile(s, 1, 2, TL_K('workbench')); IT.give(s.inv, 'wood', 400);
	const r = RECIPES.findIndex((q) => q.out === 'sword_wood');
	E.step(s, E.act(E.OPS.CRAFT, r, 30));
	const swords = s.inv.filter((x) => x && x.k === 'sword_wood'), kinds = new Set(swords.map((x) => x.m || ''));
	A(swords.length === 30 && swords.every((x) => x.n === 1 && (x.m === undefined || MODS[x.m])) && kinds.size >= 4, '30 swords made: each its own stack, each with a modifier rolled (' + [...kinds].map((k) => k || 'plain').join(', ') + ')');
	const t = flat(); E.setTile(t, 1, 2, TL_K('workbench')); IT.give(t.inv, 'wood', 400); E.step(t, E.act(E.OPS.CRAFT, r, 30));
	A(J(t.inv) === J(s.inv), 'the same world makes the same swords: the roll is the world\'s own');
	E.step(s, E.act(E.OPS.CRAFT, RECIPES.findIndex((q) => q.out === 'torch'), 2));
	A(s.inv.filter((x) => x && x.k === 'torch').every((x) => x.m === undefined), 'what is not a weapon has none');
	// found in the world's chests
	const w = WD.makeWorld(1); let found = 0, modded = 0, same = true;
	for (const c of w.chests) { const cell = c.y * w.w + c.x, a = LT.rollChest(1, cell, c.table), b = LT.rollChest(1, cell, c.table); if (J(a) !== J(b)) same = false; for (const st of a) if (st && ITEMS[st.k].weapon) { found++; if (st.m) modded++; } else if (st && st.m) same = false; }
	A(same && found >= 5 && modded >= 2, 'weapons found in the world\'s chests have theirs too (' + modded + ' of ' + found + ' in seed 1), the same whoever opens them');
}
// ---------------------------------------------------------------- it goes where the weapon goes
{
	const s = flat();
	s.inv[20] = { k: 'sword_iron', n: 1, m: 'keen' }; s.inv[21] = { k: 'sword_iron', n: 1, m: 'broken' }; s.inv[22] = { k: 'sword_iron', n: 1 }; IT.give(s.inv, 'dirt', 30);
	E.step(s, E.act(E.OPS.MOVE, 20, 40));
	A(s.inv[20] === null && s.inv[40].m === 'keen', 'moved to an empty slot, it keeps its modifier');
	E.step(s, E.act(E.OPS.MOVE, 40, 21));
	A(s.inv[21].m === 'keen' && s.inv[40].m === 'broken', 'two swords change places, each keeping its own');
	E.step(s, E.act(E.OPS.HALF, 21, 30));
	A(s.inv[30] && s.inv[30].m === 'keen' && s.inv[21] === null, '"half" of one sword is the sword');
	E.setTile(s, 1, 2, TL_K('chest')); E.step(s, word(s, '', { tx: 1, ty: 2 })); E.step(s, word(s, 'use', { tx: 1, ty: 2 })); E.step(s, word(s, '', { tx: 1, ty: 2 }));
	E.step(s, E.act(E.OPS.MOVE, 30, E.SLOT.CHEST + 3));
	A(s.open >= 0 && s.chests[s.open][3].m === 'keen', 'into a chest, it keeps it');
	s.chests[s.open][5] = { k: 'sword_iron', n: 1 }; E.step(s, E.act(E.OPS.STACK));
	A(s.inv[40] && s.inv[40].m === 'broken' && s.inv[22] && !s.inv[22].m, 'quick stack leaves weapons where they are');
	E.step(s, E.act(E.OPS.MOVE, E.SLOT.CHEST + 3, 59)); E.step(s, E.act(E.OPS.SORT));
	const after = s.inv.slice(10).filter((x) => x && x.k === 'sword_iron').map((x) => x.m || 'plain').sort();
	A(J(after) === J(['broken', 'keen', 'plain']) && have(s, 'dirt') === 30, 'Sort keeps all three swords, each with its own', J(after));
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(b.inv) === J(s.inv) && hashJSON(E.snapshot(b)) === hashJSON(E.snapshot(s)), 'and a save keeps them');
	const old = E.snapshot(s); old.inv = old.inv.map((x) => (x ? { k: x.k, n: x.n } : null));
	A(E.restore(old).inv.every((x) => !x || !x.m), 'a save from before modifiers loads: its weapons are plain');
}
// ---------------------------------------------------------------- in a fight
{
	// one blow at a creature held still beside you, with each modifier
	const blow = (m, hits = 1) => {
		const s = flat(); s.inv[0] = m ? { k: 'sword_iron', n: 1, m } : { k: 'sword_iron', n: 1 }; E.step(s, word(s, '', null, 1));
		const mob = E.spawnMob(s, 'deepgrub', 2, 2); mob.hp = 1e9;
		const out = { dmg: [], crits: 0, cd: 0, text: '' };
		for (let i = 0; i < hits; i++) {
			mob.x = s.p.x + 14 * 256; mob.vx = 0; mob.safe = 0; s.swingCd = 0; s.hp = s.hpMax; s.safe = 99;
			const hp = mob.hp; E.step(s, word(s, '', { ax: 20, ay: 0 })); E.step(s, word(s, 'use', { ax: 20, ay: 0 }));
			if (i === 0) out.cd = s.swingCd;
			const d = hp - mob.hp; out.dmg.push(d); const e = s.fx[s.fx.length - 1]; if (e && e.kind === 'crit') { out.crits++; out.text = e.text; }
		}
		return out;
	};
	const def = E.MOBS.deepgrub.def, plain = blow(''), sharp = blow('sharp'), heavy = blow('heavy'), swift = blow('swift'), broken = blow('broken');
	A(plain.dmg[0] === 15 - def && sharp.dmg[0] === 16 - def && heavy.dmg[0] === 18 - def && broken.dmg[0] === 12 - def, 'a blow does the weapon\'s damage as modified, less the creature\'s hide: ' + [plain, sharp, heavy, broken].map((o) => o.dmg[0]).join(', ') + ' for plain, Sharp, Heavy, Broken');
	A(swift.cd < plain.cd && heavy.cd > plain.cd && plain.cd === C.SWING_CD - 1, 'Swift is ready again sooner, Heavy later (' + [swift.cd, plain.cd, heavy.cd].join(', ') + ' ticks)');
	const many = blow('', 600), keen = blow('keen', 600);
	const rate = (o) => Math.round(o.crits * 1000 / 600) / 10;
	A(many.crits >= 8 && many.crits <= 48 && keen.crits >= 60 && keen.crits <= 135, 'of 600 blows, ' + rate(many) + '% count double with a plain sword and ' + rate(keen) + '% with a Keen one (4% and 16%)', J([many.crits, keen.crits]));
	A(many.dmg.every((d) => d === 15 - def || d === 30 - def) && many.dmg.includes(30 - def) && /^\d+!$/.test(many.text), 'a double blow does twice the damage before the hide, and its number is marked', many.text);
	// a bow: the modifier is the bow's, the arrow adds its own
	const s = flat(); s.inv[0] = { k: 'bow_iron', n: 1, m: 'sharp' }; IT.give(s.inv, 'arrow', 5); E.step(s, word(s, '', null, 1));
	E.step(s, word(s, '', { ax: 60, ay: 0 })); E.step(s, word(s, 'use', { ax: 60, ay: 0 }));
	A(s.shots.length === 1 && (s.shots[0].dmg === E.dmgOf(ITEMS.bow_iron, 'sharp') + ITEMS.arrow.dmg) && (s.shots[0].crit === 0 || s.shots[0].crit === 1), 'a Sharp bow\'s arrow carries the bow\'s damage as modified, and the arrow\'s own (' + s.shots[0].dmg + ')');
}
// ---------------------------------------------------------------- the Smith works a weapon over
{
	const rows = []; for (let y = 0; y < 10; y++) rows.push(y < 2 ? '..............' : y === 2 || y === 9 ? '.############.' : '.#' + (y === 8 ? 'E' : '+') + '+++++++++#.');
	const s = E.newGame(1, { world: world(rows), calm: 1 });
	s.folk.push({ k: 'smith', hx: -1, hy: -1, x: s.p.x + TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 }, { k: 'trader', hx: -1, hy: -1, x: s.p.x + 2 * TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 });
	s.inv[20] = { k: 'sword_iron', n: 1, m: 'broken' }; s.inv[21] = { k: 'pick_iron', n: 1 };
	const cost = E.reforgeCost('sword_iron');
	IT.give(s.inv, 'coin', cost * 40);
	E.step(s, E.act(E.OPS.REFORGE, 20));
	A(s.inv[20].m === 'broken' && have(s, 'coin') === cost * 40, 'nobody to talk to: nothing is reforged');
	s.talk = 1; E.step(s, E.act(E.OPS.REFORGE, 20));
	A(s.inv[20].m === 'broken' && have(s, 'coin') === cost * 40, 'the Trader does not reforge');
	s.talk = 0; E.step(s, E.act(E.OPS.REFORGE, 20));
	A(s.inv[20].m !== 'broken' && have(s, 'coin') === cost * 39 && cost === Math.max(5, Math.floor(E.WORTH.sword_iron / 4)) && s.stats.reforged === 1, 'the Smith works a Broken ironbark sword over for ' + cost + ' coins: it is no longer Broken (' + (s.inv[20].m || 'plain') + ')');
	let never = true; const seen = new Set();
	for (let i = 0; i < 30; i++) { const was = s.inv[20].m || ''; s.talk = 0; E.step(s, E.act(E.OPS.REFORGE, 20)); const now = s.inv[20].m || ''; if (now === was) never = false; seen.add(now); }
	A(never && seen.size === 6 && seen.has(''), '30 times more: never the one it had, and every kind comes up, plain among them', [...seen].join(','));
	const c0 = have(s, 'coin'); s.talk = 0; E.step(s, E.act(E.OPS.REFORGE, 21)); E.step(s, E.act(E.OPS.REFORGE, 45)); E.step(s, E.act(E.OPS.REFORGE, E.SLOT.EQUIP));
	A(have(s, 'coin') === c0 && !s.inv[21].m, 'a pick, an empty slot and what is worn are not reforged, and cost nothing');
	IT.spend(s.inv, 'coin', have(s, 'coin')); IT.give(s.inv, 'coin', cost - 1);
	const m0 = s.inv[20].m || ''; s.talk = 0; E.step(s, E.act(E.OPS.REFORGE, 20));
	A((s.inv[20].m || '') === m0 && have(s, 'coin') === cost - 1, 'a coin short, nothing happens and nothing is taken');
	// the tape
	IT.give(s.inv, 'coin', cost * 5); s.talk = 0;
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	for (const w of [E.act(E.OPS.REFORGE, 20), 0, E.act(E.OPS.REFORGE, 20)]) { E.step(s, w); E.step(b, w); }
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'reforging is in the tape: after a load the same words give the same weapon');
}
A.done();
function TL_K(k) { return ITEMS[k].place; }
