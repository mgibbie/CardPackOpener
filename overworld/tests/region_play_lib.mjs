// region_play_lib.mjs: walks a region that tools/regionkit has compiled, in the real game and in a real browser. What
// the kit wrote (a temp folder) is served first and the game after it, so nothing is written into the game's data.
// Shared by region_kit_test.mjs and region_engine_test.mjs.
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const STATE = { username: 'kit', friendCode: 'KIT000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
export const LEAD = { speciesId: 'lapras', name: 'LAPRAS', level: 50, gender: 'M', friend: 70, types: ['Water', 'Ice'], ability: 'waterabsorb',
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 190, atk: 105, def: 95, spa: 105, spd: 115, spe: 75 },
	maxHP: 190, curHP: 190, exp: 125000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's131.png', num: 131 };
export const MATE = { ...LEAD, speciesId: 'bidoof', name: 'BIDOOF', level: 5, types: ['Normal'], ability: 'simple', stats: { hp: 22, atk: 10, def: 10, spa: 9, spd: 10, spe: 9 }, maxHP: 22, curHP: 22, exp: 125, sprite: 's399.png', num: 399 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** o: { out: the folder that is served before overworld/, steps(g), shots: a folder for pictures, party }. Returns { overlaid, errors }. */
export async function playRegion({ out: OUT, shots: SHOTS = null, party = [LEAD, MATE], steps }) {
	const CHROME = process.env.CHROME || ['/opt/chrome/chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
	const puppeteer = (await import('puppeteer-core')).default;
	const overlaid = new Set();
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') {
			let raw = ''; for await (const c of req) raw += c;
			let b = {}; try { b = JSON.parse(raw); } catch (e) {}
			res.writeHead(200, { 'content-type': 'application/json' });
			if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
			return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null, gifts: [], messages: [], rows: [] }));
		}
		// the overlay: what the kit wrote first, the game after it
		const mine = u.startsWith('/overworld/') ? path.join(OUT, u.slice('/overworld/'.length)) : null;
		const over = mine && fs.existsSync(mine) && fs.statSync(mine).isFile();
		if (over) overlaid.add(u);
		fs.readFile(over ? mine : path.join(ROOT, u === '/' ? '/index.html' : u), (e, d) => {
			if (e) { res.writeHead(404); res.end('nf'); return; }
			res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' });
			res.end(d);
		});
	});
	await new Promise(r => server.listen(0, '127.0.0.1', r));
	const URL_ = `http://localhost:${server.address().port}/overworld/index.html`;
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const errors = [];
	try {
		const page = await browser.newPage();
		page.on('pageerror', e => errors.push(String(e.message)));
		await page.evaluateOnNewDocument((st, party) => {
			if (sessionStorage.getItem('seeded')) return;
			sessionStorage.setItem('seeded', '1');
			const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
			put('magepunk_mp_token_v1', 'kit-token'); put('magepunk_mp_state_v1', st); put('magepunk_region', 'HOENN');
			put('magepunk_story', { flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} });
			put('magepunk_party_v1', party); put('magepunk_repel_v1', '99999'); put('magepunk_rival', 'BLUE'); put('magepunk_money', '9000');
		}, STATE, party);

		const boot = async url => {
			await page.goto(url, { waitUntil: 'domcontentloaded' });
			let up = false;
			for (let i = 0; i < 250 && !up; i++) { up = await page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data)).catch(() => false); if (!up) await sleep(200); }
			await sleep(2000);
			await page.evaluate(async () => { (await import('./clock.js')).setHour(12); });   // (at night the engine mixes night dwellers into every grass)
			await page.evaluate(() => { const d = window.__ow.dialog, o = d.open.bind(d); window.__said = []; d.open = (t, ...r) => { window.__said.push(String(t).replace(/\s+/g, ' ')); return o(t, ...r); }; });
			return up;
		};
		const at = () => page.evaluate(() => { const W = window.__ow, p = W.player; return { map: W.world.current.name, x: p.tx, y: p.ty }; });
		const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${n}.png`) }); } };
		const flag = f => page.evaluate(k => !!JSON.parse(localStorage.getItem('magepunk_story') || '{}').flags?.[k], f);
		const count = id => page.evaluate(async i => { const B = await import('./bag.js'); return B.count(i); }, id);
		const bag = () => page.evaluate(async () => (await import('./bag.js')).getBag());
		const gained = (a, b) => Object.fromEntries(Object.entries(b).filter(([k, v]) => v !== (a[k] || 0)).map(([k, v]) => [k, v - (a[k] || 0)]));

		const press = k => page.keyboard.press(k, { delay: 40 });
		/** Presses A (or B on a question, for 'no') until the player is free. Returns what was said and who was fought. */
		const fought = [];   // every fight there was, whichever step it came from
		const settle = async (o = {}) => {
			const t = Date.now(), fights = [];
			let quiet = 0, down = o.down || 0;   // (down: how far down the menu the answer is)
			while (Date.now() - t < (o.ms || 90000)) {
				const st = await page.evaluate(no => {
					const W = window.__ow, b = W.battle, a = b.active, d = W.dialog;
					const g = W.gateReport();
					if (!g.menuBlocking && !g.trainersEngaging && g.tickMoveGate && !g.fading && !g.loading && !W.player.moving) return { free: true };
					const who = a ? { by: a.info?.displayName || null, foe: [a.foe?.speciesId, a.foe2?.speciesId || a.foes?.[1]?.speciesId].filter(Boolean).join('+'), lv: a.foe?.level, double: !!(a.double && a.foeAlly) } : null;
					if (b.blocking && a) {
						if (a.phase === 'menu') a.menuIdx = 0;
						if (a.phase === 'moves') a.moveIdx = 0;
						b.key(['bag', 'switch'].includes(a.phase) ? 'x' : 'z');
						return { who };
					}
					if (g.canvasMenus.length && !d.blocking) return { menu: true };
					if (d.blocking) { d.revealed = 1e9; const last = d.idx === d.pages.length - 1; d.key(no && last && /X = No/.test(d.pages[d.idx].join(' ')) ? 'x' : 'z'); }
					return {};
				}, !!o.no);
				if (st.menu) { for (; down > 0; down--) { await press('ArrowDown'); await sleep(80); } await press(o.no ? 'x' : 'z'); await sleep(150); }
				if (st.who?.by && fights.at(-1)?.by !== st.who.by) { fights.push(st.who); fought.push(st.who); }
				if (st.free) { if (++quiet >= 3) break; } else quiet = 0;
				await sleep(st.free ? 60 : 70);
			}
			const said = await page.evaluate(() => window.__said.splice(0));
			return { said: said.join(' | '), fights, stuck: quiet < 3 };
		};
		/** One real step. */
		const step = async dir => { await page.evaluate(d => { window.__ow.pumpPlayer(d, 0.6); }, dir); for (let i = 0; i < 25; i++) { await sleep(35); if (await page.evaluate(() => !window.__ow.player.moving && !window.__ow.world.loading)) return; } };
		/** The way to a cell, round people and doors, as a list of directions. */
		const way = (x, y) => page.evaluate((X, Y, D) => {
			const W = window.__ow, w = W.world, p = W.player, L = w.current.layout, I = W.items, taken = new Set([...W.npcs.list, ...W.trainers.list, ...I.balls, ...I.trees, ...I.fieldObjs].filter(n => !n.hidden).map(n => `${n.tx},${n.ty}`));
			const from = new Map([[`${p.tx},${p.ty}`, null]]), q = [[p.tx, p.ty]];
			while (q.length) {
				const [a, b] = q.shift();
				if (a === X && b === Y) { const out = []; let k = `${a},${b}`; while (from.get(k)) { out.unshift(from.get(k)[1]); k = from.get(k)[0]; } return out; }
				for (const [d, [dx, dy]] of Object.entries(D)) {
					const nx = a + dx, ny = b + dy, k = `${nx},${ny}`;
					if (from.has(k) || nx < 0 || ny < 0 || nx >= L.width || ny >= L.height || taken.has(k) || !w.isPassable(nx, ny)) continue;
					if (w.warpAt(nx, ny) && !(nx === X && ny === Y)) continue;
					from.set(k, [`${a},${b}`, d]); q.push([nx, ny]);
				}
			}
			return null;
		}, x, y, DIRS);
		/** Walks there; whatever stops the player on the way is played through and handed back. */
		const go = async (x, y, o = {}) => {
			const all = { said: '', fights: [] }, start = (await at()).map;
			for (let n = 0; n < 160; n++) {
				const p = await at();
				if (p.map !== start || (p.x === x && p.y === y)) break;
				const w = await way(x, y);
				if (!w) { all.noWay = true; break; }
				await step(w[0]);
				const busy = await page.evaluate(() => { const W = window.__ow; const G = W.gateReport(); return G.menuBlocking || G.trainersEngaging || !G.tickMoveGate; });
				if (busy || (w.length === 1 && !o.stop)) { const s = await settle(o); all.said += s.said; all.fights.push(...s.fights); if (s.stuck) { all.stuck = true; break; } if (o.stop) break; }
			}
			return all;
		};
		/** Turns that way (into something solid) and presses A. */
		const use = async (dir, o) => { await page.evaluate(d => { const p = window.__ow.player; p.facing = d; }, dir); await press('z'); await sleep(250); return settle(o); };
		const person = id => page.evaluate(s => { const W = window.__ow, n = Array.isArray(s) ? [...W.items.balls, ...W.items.trees, ...W.items.fieldObjs].find(n => !n.hidden && n.tx === s[0] && n.ty === s[1]) : [...W.npcs.list, ...W.trainers.list].find(n => !n.hidden && String(n.ev?.local_id || '').endsWith('_' + s)); return n ? { x: n.tx, y: n.ty } : null; }, id);
		/** Goes to the side of somebody (by name) or of a thing (by its cell) and talks. */
		const talk = async (id, o) => {
			const n = await person(id);
			if (!n) return { said: `(nobody: ${id})`, fights: [] };
			for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
				const w = await way(n.x - dx, n.y - dy);
				if (!w) continue;
				const g = await go(n.x - dx, n.y - dy), m = await person(id);
				if (!m) return g;
				const p = await at(), face = Object.entries(DIRS).find(([, [ax, ay]]) => p.x + ax === m.x && p.y + ay === m.y);
				if (!face) return talk(id, o);   // they moved
				return use(face[0], o);
			}
			return { said: `(no way to ${id})`, fights: [] };
		};
		const arrive = async map => { for (let i = 0; i < 60; i++) { if ((await at()).map === map) { await sleep(700); return true; } await sleep(100); } return false; };
		/** Through a door (or off the map's edge) and out on the other side. */
		const through = async (x, y, dir, map) => { const g = await go(x, y); if ((await at()).map !== map) await step(dir); const ok = await arrive(map); const s = await settle(); return { ok, said: g.said + s.said, fights: s.fights, at: await at() }; };
		const is = (r, x, y) => r.ok && r.at.x === x && r.at.y === y;

		await steps({ page, boot, URL_, at, shot, flag, count, bag, gained, settle, step, go, way, press, use, person, talk, through, is, fought, arrive });
	} finally { await browser.close(); server.close(); }
	return { overlaid, errors };
}
