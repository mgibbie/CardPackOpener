#!/usr/bin/env node
// tools/pokespire-survey.mjs — screenshots of every screen of a Pokespire run, to judge its look by eye (Plans/POKESPIRE_POLISH3_PLAN.md,
// stage 8). It plays a real run through the page's own act() with the game's plain auto-player (autoplay.js choose / chooseRun),
// and takes a screenshot the first time each screen comes up: the title, the starters, the map, a fight (its start and its second
// round), the reward, an event, a Pokemon Center, the Mart, a Gym, the end. On a desktop, a Steam Deck and a phone. Nothing is
// written to the run: the record it makes replays to the same run.
//   node tools/pokespire-survey.mjs [out dir] [--sizes desk,deck,phone] [--seed survey7]
// Needs Chrome as the tests do (CHROME, or /opt/chrome/chrome after cloud setup).
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const OUT = path.resolve(args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || 'pokespire-survey');
const SEED = flag('seed', 'survey7'), SIZES = flag('sizes', 'desk,deck,phone').split(',');
const VPS = { desk: { width: 1440, height: 900, deviceScaleFactor: 1 }, deck: { width: 1280, height: 800, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const { guestServer, launch, openGame, sleep } = await import(pathToFileURL(path.join(ROOT, 'overworld/tests/solo_game_lib.mjs')).href);
fs.mkdirSync(OUT, { recursive: true });
const PORT = 9878, srv = await guestServer(PORT), br = await launch();
try {
	for (const vn of SIZES) {
		const vp = VPS[vn]; if (!vp) { console.log('no such size:', vn); continue; }
		const t = await openGame(br, PORT, 'pokespire', '?seed=' + encodeURIComponent(SEED), { vp });
		await t.ready(); await sleep(1500);
		let n = 0;
		const shot = async (name) => { await sleep(900); await t.page.screenshot({ path: path.join(OUT, `${vn}_${String(n++).padStart(2, '0')}_${name}.png`) }); };
		await shot('title');
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(800);
		const seen = new Set();
		for (let step = 0; step < 900; step++) {
			const st = await t.page.evaluate(() => { const r = window.__pokespire.run(); return { phase: r.phase, round: r.combat && r.combat.round, kind: r.combat && r.combat.kind }; });
			const key = st.phase + (st.phase === 'combat' ? '-' + (st.kind || '') : '');
			if (!seen.has(key)) { seen.add(key); await shot(key); }
			if (st.phase === 'combat' && st.round === 2 && !seen.has('round2-' + st.kind)) { seen.add('round2-' + st.kind); await shot('round2-' + (st.kind || '')); }
			if (st.phase === 'won' || st.phase === 'lost') break;
			const ok = await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				try {
					if (r.phase === 'combat') { P.act({ t: 'fight', a: AP.choose(r.combat) }); return true; }
					const RUN = await import('/pokespire/js/run.js'); let k = (window.__svK = (window.__svK || 7) * 16807 % 2147483647);
					const a = AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647); if (!a) return 'no move'; P.act(a); return true;
				} catch (e) { return String(e); }
			});
			if (ok !== true) { console.log(vn, 'stopped at', st.phase, ok); break; }
			await sleep(st.phase === 'combat' ? 60 : 250);
		}
		console.log(`${vn}: ${n} screenshots (${[...seen].join(', ')})${t.errors.length ? '; page errors: ' + t.errors.slice(0, 3).join(' | ') : ''}`);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
console.log('written to', OUT);
