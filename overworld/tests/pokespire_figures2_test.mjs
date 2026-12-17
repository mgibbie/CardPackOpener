// Pokespire, polish round 2, stage 8: CARD PICTURES BY WHAT A CARD DOES (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
// A card's picture is its type's scene and a figure for what it does. The second set's own ideas had no figure, so those
// cards looked like any card of their type. Now: a doll (Doll cards), a mark that closes like an eye (Hex), a blade with a
// shine (Temper and the Sacred Blade), a wisp (Shades), two hands (cards for a team-mate), a coin, a chain (Retain), a card
// fading (Ethereal). A card gets its figure from what it does, by rule: a new card needs no list.
//
//   node overworld/tests/pokespire_figures2_test.mjs        (POKESPIRE_SHOTS=<dir> keeps a sheet of the new figures)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { CARD } from '../../pokespire/js/combat.js';
import { SPIRE2_CARDS } from '../../pokespire/js/spire2cards.js';
import { figureOf, artSVG } from '../../pokespire/js/cardart.js';
import { MARK_LIFE, HEADS, planOf } from '../../pokespire/js/figures.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8740;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };

// ================================================================= the rule
const NEW = ['doll', 'hexeye', 'blade', 'hands', 'coin', 'chain', 'fade'];
A(NEW.every((f) => MARK_LIFE[f] > 0) && !NEW.some((f) => HEADS.includes(f)), 'seven new figures, each one the fight can draw as a mark', NEW.filter((f) => !MARK_LIFE[f]));
const fig = (id) => figureOf(CARD.get(id));
A(fig('tr-dollguard') === 'doll' && fig('sx-dollgaze') === 'doll' && fig('tr-cursescript') === 'hexeye' && fig('tr-honedblade') === 'blade' && fig('sx-sacredblade') === 'blade' && fig('tr-shadowwarden') === 'shield', 'a Doll card wears the doll, a Hex card the closing eye, Temper and the Sacred Blade the blade; a Skill that also leaves a Shade keeps the figure of what else it does', ['tr-dollguard', 'sx-dollgaze', 'tr-cursescript', 'tr-honedblade', 'sx-sacredblade', 'tr-shadowwarden'].map(fig));
// (by rule, from what the card does: every card of the second set that uses one of its ideas has that idea's figure)
const does = (c) => JSON.stringify([c.fx || [], c.triggers || []]);
const RULES = [
	['doll', (c) => !!c.doll || /"op":"doll/.test(does(c))],
	['hexeye', (c) => /"op":"hex/.test(does(c)) || /"cond":"(hex|haunted|omen)"/.test(does(c))],
	['blade', (c) => /"op":"(temper|temperPerHit|dmgBonus|fetchBlade)"/.test(does(c))],
	['wisp', (c) => c.kind === 'attack' && /"id":"tr-shade\+?"/.test(does(c))],
];
let covered = 0;
for (const [want, is] of RULES) {
	const mine = SPIRE2_CARDS.filter(is), first = RULES.findIndex((r) => r[0] === want);
	const wrong = mine.filter((c) => !RULES.slice(0, first).some((r) => r[1](c)) && figureOf(c) !== want).map((c) => c.id);
	covered += mine.length;
	A(mine.length >= 2 && wrong.length === 0, `the ${mine.length} cards of the second set that ${want === 'doll' ? 'use the Doll' : want === 'hexeye' ? 'give Hex' : want === 'blade' ? 'Temper or are the blade' : 'are attacks that leave a Shade'} wear the ${want}`, wrong.slice(0, 6));
}
const quiet = SPIRE2_CARDS.filter((c) => c.kind !== 'attack' && !RULES.some((r) => r[1](c)));
A(quiet.filter((c) => c.retain).length >= 3 && quiet.filter((c) => c.retain && !/"to":"(ally|team)"/.test(does(c)) && !/"op":"(rewardMoney|money|teamEnergy|drawNextTeam|blockShare|mimic)"/.test(does(c)) && c.target !== 'ally').every((c) => figureOf(c) === 'chain'), 'a card that is not an attack and is Retained wears the chain');
A(quiet.filter((c) => c.ethereal && !c.retain && !/"to":"(ally|team)"/.test(does(c)) && !/"op":"(rewardMoney|money|teamEnergy|drawNextTeam|blockShare|mimic)"/.test(does(c)) && c.target !== 'ally').every((c) => figureOf(c) === 'fade'), 'one that is Ethereal wears the fading card');
A([...CARD.values()].filter((c) => /"op":"(rewardMoney|money)"/.test(does(c)) && !RULES.some((r) => r[1](c)) && !(c.kind !== 'attack' && (c.target === 'ally' || /"to":"(ally|team)"/.test(does(c))))).every((c) => figureOf(c) === 'coin') && figureOf(CARD.get('tr-nugget')) === 'coin' && figureOf(CARD.get('tr-amulettribute')) === 'coin' && figureOf(CARD.get('tr-cosmicbang')) !== 'coin', 'one that pays money wears the coin (energy kept for the next turn is not money)');
A(SPIRE2_CARDS.filter((c) => c.kind === 'attack' && !RULES.some((r) => r[1](c)) && !/"op":"(rewardMoney|money)"/.test(does(c))).every((c) => !NEW.includes(figureOf(c))), 'an attack that uses none of them keeps the figure of what it does (a slash, a beam, fangs...)');
const share = SPIRE2_CARDS.filter((c) => NEW.includes(figureOf(c)) || (figureOf(c) === 'wisp' && RULES[3][1](c))).length;
A(covered >= 45 && share >= 70, `${share} of the second set's ${SPIRE2_CARDS.length} cards now wear a figure of their own idea`, [covered, share]);
// (a card made up now, never listed anywhere, gets its figure by the rule)
A(figureOf({ id: 'x-new1', kind: 'skill', type: 'Fire', fx: [{ op: 'doll', n: 9 }], tags: [] }) === 'doll' && figureOf({ id: 'x-new2', kind: 'skill', type: 'Water', fx: [{ op: 'apply', cond: 'hex', n: 5 }], tags: [] }) === 'hexeye' && figureOf({ id: 'x-new3', kind: 'skill', type: 'Rock', retain: true, fx: [{ op: 'block', n: 5 }], tags: [] }) === 'chain' && figureOf({ id: 'x-new4', kind: 'attack', type: 'Rock', retain: true, fx: [{ op: 'dmg', n: 5 }], tags: ['punch'] }) === 'fist', 'a new card needs no list: it gets its figure from what it does');
// (everything that draws a card can draw every figure)
const bad = [];
for (const c of CARD.values()) { const f = figureOf(c); if (!MARK_LIFE[f] && !HEADS.includes(f)) bad.push([c.id, f]); try { if (!/<svg/.test(artSVG(c))) bad.push([c.id, 'svg']); } catch (e) { bad.push([c.id, 'svg throws']); } const p = planOf(f, 'self', c.id); if (!p.mark && !p.head) bad.push([c.id, 'plan']); }
A(bad.length === 0, `every card of the game (${CARD.size}) has a figure the picture, the vector drawing under it and the fight can all draw`, bad.slice(0, 5));

// ================================================================= the pictures: each new figure paints, moves, and is not another's
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]), f = u.endsWith('/') ? u + 'index.html' : u; fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
try {
	const page = await browser.newPage();
	await page.setViewport({ width: 1400, height: 520, deviceScaleFactor: 1 });
	await page.goto(`http://localhost:${PORT}/pokespire/cards.html`, { waitUntil: 'domcontentloaded' });
	// (one card for each new figure, all of ONE type made the same in every other way, so that only the figure differs)
	const out = await page.evaluate(async (NEW) => {
		const { paintCard, PIX_W, PIX_H, FRAMES } = await import('/pokespire/js/cardpix.js');
		const sample = { doll: { fx: [{ op: 'doll', n: 5 }] }, hexeye: { fx: [{ op: 'hex', n: 5 }] }, blade: { fx: [{ op: 'temper', n: 5 }] }, hands: { target: 'ally', fx: [{ op: 'block', n: 5, to: 'ally' }] }, coin: { fx: [{ op: 'rewardMoney', n: 5 }] }, chain: { retain: true, fx: [{ op: 'block', n: 5 }] }, fade: { ethereal: true, fx: [{ op: 'block', n: 5 }] }, shield: { fx: [{ op: 'block', n: 5 }] } };
		document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#10131b;display:flex;flex-wrap:wrap;gap:8px;padding:8px';
		const res = {};
		for (const k of [...NEW, 'shield']) {
			const frames = [];
			for (let f = 0; f < FRAMES; f++) {
				const c = document.createElement('canvas'); c.width = PIX_W; c.height = PIX_H; c.style.cssText = 'width:320px;height:192px;image-rendering:pixelated';
				const g = c.getContext('2d'); paintCard(g, { id: 'same-card', kind: 'skill', type: 'Steel', tags: [], ...sample[k] }, f);
				frames.push(Array.from(g.getImageData(0, 0, PIX_W, PIX_H).data).join(','));
				if (f === 1) document.body.appendChild(c);
			}
			res[k] = { moves: new Set(frames).size, frame: frames[1] };
		}
		const differ = (a, b) => { const x = res[a].frame.split(','), y = res[b].frame.split(','); let n = 0; for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2]) n++; return n; };
		const pairs = []; const all = [...NEW, 'shield'];
		for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) pairs.push([all[i], all[j], differ(all[i], all[j])]);
		return { moves: Object.fromEntries(all.map((k) => [k, res[k].moves])), least: pairs.sort((a, b) => a[2] - b[2])[0] };
	}, NEW);
	A(NEW.every((k) => out.moves[k] >= 2), 'each new figure is alive: its picture is not the same in every frame', out.moves);
	A(out.least[2] >= 20, `no two of them (nor the shield they used to wear) are the same picture: the nearest two differ by ${out.least[2]} pixels`, out.least);
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'figures2_sheet.png') });
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
