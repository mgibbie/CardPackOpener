// descent/js/minesfauna.js — the Crystal Mines' creatures (rules 26). Their wills are handed to creatures.js; their kinds
// are things.js's; they are laid on a Mines level as it is built (placeMinesFauna), from its seed, after the lasers, roofs and
// rails (so those are where they were on rules 25). Whole numbers only.
//   ROCK MOLE     it tunnels through rock straight toward you, a tile at a time (never the border, never by a door).
//   CRYSTAL GOLEM slow and tough (6 hits, 1 a stomp); near you it rears up and slams its floor: on that floor, close by,
//                 you are knocked flat. Jump as it comes down.
//   KOBOLD SAPPER it lobs lit bombs at you (three, then it has none), and runs from you after each.
//   GLINT FLIES   tiny crystal flies in a swarm of three: they dart at you; one hit each.
//   LOST MINER    a ghost with a lantern: it drifts through rock toward you, and its touch takes your gold (up to 150) and it
//                 flees with it. It does not hurt. Kill it and it drops what it took.
//   TUNNEL WORM   hidden in a wall beside a floor; come within 3 tiles along it and it lunges out of the rock, then draws back.
//   QUARTZ RAM    with you on its row it paws the ground, then charges; into a wall it is dazed a while.
//   GEODE SLIME   it hops at you; killed, it splits into two small slimes (once).
import { streams } from '../../site/plat/rng.js';
import { SUB, fdiv, clamp, sign, sin } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, isSolid } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { wills } from './creatures.js';
import { KINDS, addThing } from './things.js';
import { sitNear } from './team.js';
import { hurtPlayer, stunPlayer, srcBite } from './harm.js';
import { lob } from './fauna.js';

export const MINESFAUNA_REV = 26;
export const MF = Object.freeze({
	MOLE_SEES: 9, MOLE_EVERY: 16, MOLE_DIG: 30,
	GOLEM_WALK: 36, GOLEM_SEES: 9 * 16, GOLEM_NEAR: 5, GOLEM_EVERY: 200, GOLEM_REAR: 36, GOLEM_FLAT: 50,
	SAPPER_SEES: 8 * 16, SAPPER_BOMBS: 3, SAPPER_FUSE: 110, SAPPER_EVERY: 160, SAPPER_FLEE: 70, SAPPER_RUN: 150, SAPPER_WALK: 50,
	GLINT_SPEED: 190, GLINT_SEES: 10 * 16,
	MINER_SPEED: 55, MINER_SEES: 14 * 16, MINER_TAKES: 150, MINER_FLEE: 180,
	WORM_NEAR: 3, WORM_OUT: 8, WORM_HOLD: 30, WORM_REST: 90,
	RAM_WALK: 45, RAM_SEES: 10 * 16, RAM_PAW: 30, RAM_V: 620, RAM_DAZE: 90,
	SLIME_SEES: 7 * 16, SLIME_HOP_X: 300, SLIME_HOP_Y: 560, SLIME_REST: 55,
});
const TS = T * SUB;
const onFloor = (th, g, w, h) => th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
function toPlayer(s, th, w, h) {
	sitNear(s, th.x, th.y, th.layer);
	const p = s.p;
	return { dx: p.x + (M.W >> 1) - (th.x + (w >> 1)), dy: p.y + (height(p) >> 1) - (th.y + (h >> 1)), here: th.layer === s.layer && s.phase === 'play' };
}
const nearDoor = (s, x, y) => [s.lvl.exit, s.lvl.entrance, s.lvl.exit2].some((d) => d && Math.abs(d.x - x) + Math.abs(d.y - y) <= 2);
/** Walk its floor; turn at a wall or an edge. */
function pace(th, g, w, h, v) {
	const nx = th.x + th.face * v;
	if (boxSolid(g, nx, th.y, w, h) || !floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.face = -th.face; else th.x = nx;
}

wills.mole = (s, th, g, w, h) => {
	th.vx = 0; th.vy = 0;
	if (th.cool > 0) { th.cool--; return true; }
	const to = toPlayer(s, th, w, h), tx = fdiv(th.x + (w >> 1), TS), ty = fdiv(th.y + (h >> 1), TS);
	if (!to.here || Math.abs(to.dx) > MF.MOLE_SEES * TS || Math.abs(to.dy) > MF.MOLE_SEES * TS) return true;
	th.cool = MF.MOLE_EVERY;
	const ptx = fdiv(s.p.x + (M.W >> 1), TS), pty = fdiv(s.p.y + height(s.p) - 1, TS), ddx = ptx - tx, ddy = pty - ty;
	if (!ddx && !ddy) return true;
	const tries = Math.abs(ddx) >= Math.abs(ddy) ? [[sign(ddx), 0], [0, sign(ddy)]] : [[0, sign(ddy)], [sign(ddx), 0]];
	for (const [mx, my] of tries) {
		if (!mx && !my) continue;
		const nx = tx + mx, ny = ty + my, v = g.get(nx, ny);
		if (nx < 1 || ny < 1 || nx > s.lvl.w - 2 || ny > s.lvl.h - 2) continue;
		if (v === ROCK && th.val < MF.MOLE_DIG && !nearDoor(s, nx, ny)) { g.set(nx, ny, EMPTY); th.val++; s.fx.push({ k: 'chip', x: nx * TS + 8 * SUB, y: ny * TS + 8 * SUB, layer: th.layer, t: 10 }); }
		else if (isSolid(v)) continue;
		else if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ax, ay]) => isSolid(g.get(nx + ax, ny + ay)))) continue;   // (it keeps to rock: no crawling across the open)
		th.x = nx * TS + ((TS - w) >> 1); th.y = ny * TS + TS - h;
		if (mx) th.face = mx;
		return true;
	}
	return true;
};

wills.golem = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), p = s.p;
	if (th.st === 2) {   // reared up: then down it comes
		if (--th.ax > 0) return true;
		th.st = 1; th.cool = MF.GOLEM_EVERY;
		s.fx.push({ k: 'slam', x: th.x + (w >> 1), y: th.y + h, layer: th.layer, t: 24 });
		const row = fdiv(th.y + h - 1, TS), prow = fdiv(p.y + height(p) - 1, TS);
		if (to.here && p.mode === 'ground' && prow === row && Math.abs(to.dx) <= MF.GOLEM_NEAR * TS && hurtPlayer(s, 1, srcBite(th))) stunPlayer(s, MF.GOLEM_FLAT, sign(to.dx) * 500, -300, srcBite(th));
		return true;
	}
	if (!to.here || Math.abs(to.dx) > MF.GOLEM_SEES * SUB || Math.abs(to.dy) > 4 * TS) return true;
	if (to.dx) th.face = sign(to.dx);
	if (th.cool === 0 && Math.abs(to.dx) <= MF.GOLEM_NEAR * TS && Math.abs(to.dy) < 2 * TS) { th.st = 2; th.ax = MF.GOLEM_REAR; return true; }
	const nx = th.x + th.face * MF.GOLEM_WALK;
	if (!boxSolid(g, nx, th.y, w, h) && floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.x = nx;
	return true;
};

wills.sapper = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), sees = to.here && Math.abs(to.dx) < MF.SAPPER_SEES * SUB && Math.abs(to.dy) < 4 * TS;
	if (th.ax > 0 || (sees && th.val >= MF.SAPPER_BOMBS && Math.abs(to.dx) < 6 * TS)) {   // running from you
		if (th.ax > 0) th.ax--;
		th.face = -(sign(to.dx) || th.face); th.st = 2;
		const nx = th.x + th.face * MF.SAPPER_RUN;
		if (!boxSolid(g, nx, th.y, w, h)) th.x = nx;   // (off an edge if it must: it falls)
		return true;
	}
	th.st = 1;
	if (sees && th.val < MF.SAPPER_BOMBS && th.cool === 0) {
		th.face = sign(to.dx) || th.face;
		const aim = lob(to.dx, 520, 700);
		addThing(s, 'bomb', th.x + (w >> 1) + th.face * 6 * SUB, th.y + 4 * SUB, th.layer, { fuse: MF.SAPPER_FUSE, vx: aim.vx, vy: aim.vy, by: th.id, why: 'that a kobold sapper threw' });
		th.val++; th.cool = MF.SAPPER_EVERY; th.ax = MF.SAPPER_FLEE;
		return true;
	}
	if (!sees) pace(th, g, w, h, MF.SAPPER_WALK);
	return true;
};

wills.glint = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0; th.vy = 0;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > MF.GLINT_SEES * SUB || Math.abs(to.dy) > MF.GLINT_SEES * SUB) return true;
	const j = fdiv(sin(th.age * 13 + th.id * 70) * 120, 256);
	let vx = clamp(to.dx, -MF.GLINT_SPEED, MF.GLINT_SPEED) + j, vy = clamp(to.dy, -MF.GLINT_SPEED, MF.GLINT_SPEED) + fdiv(sin(th.age * 17 + th.id * 40) * 120, 256);
	if (th.cool > 0) { vx = -sign(to.dx || 1) * 160; vy = -160; }
	if (!boxSolid(g, th.x + vx, th.y, w, h)) th.x += vx;
	if (!boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy;
	if (vx) th.face = sign(vx);
	return true;
};

wills.miner = (s, th, g, w, h) => {
	th.vx = 0; th.vy = 0;
	if (th.cool > 0) th.cool--;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > MF.MINER_SEES * SUB || Math.abs(to.dy) > MF.MINER_SEES * SUB) return true;
	const away = th.cool > 0 ? -1 : 1;   // (with your gold, it flees)
	th.x = clamp(th.x + away * clamp(to.dx, -MF.MINER_SPEED, MF.MINER_SPEED), TS, (s.lvl.w - 1) * TS - w);
	th.y = clamp(th.y + away * clamp(to.dy, -MF.MINER_SPEED, MF.MINER_SPEED), TS, (s.lvl.h - 1) * TS - h);
	if (to.dx) th.face = sign(to.dx) * away;
	return true;
};

wills.worm = (s, th, g, w, h) => {
	th.vx = 0; th.vy = 0;
	if (!th.ay) { th.ay = th.x - (th.var === 2 ? -1 : 1) * TS; th.x = th.ay; th.face = th.var === 2 ? -1 : 1; }   // (first tick: into its wall)
	const to = toPlayer(s, th, w, h), home = th.ay;
	if (th.st === 0 || th.st === 1) {   // hidden in the rock
		th.x = home;
		if (th.cool > 0) { th.cool--; return true; }
		const fdx = s.p.x + (M.W >> 1) - (home + (w >> 1));
		if (to.here && sign(fdx) === th.face && Math.abs(fdx) <= MF.WORM_NEAR * TS + (w >> 1) && Math.abs(to.dy) < TS) { th.st = 2; th.ax = 0; }
		return true;
	}
	th.ax++;
	const out = MF.WORM_OUT, reach = TS + (TS >> 1);
	const k = th.ax <= out ? th.ax : th.ax <= out + MF.WORM_HOLD ? out : Math.max(0, 2 * out + MF.WORM_HOLD - th.ax);
	th.x = home + th.face * fdiv(reach * k, out);
	if (th.ax >= 2 * out + MF.WORM_HOLD) { th.st = 0; th.ax = 0; th.x = home; th.cool = MF.WORM_REST; }
	return true;
};

wills.ram = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) { if (th.st === 3) th.st = 0; return false; }
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (th.st === 2) { if (--th.ax <= 0) th.st = 3; return true; }   // pawing the ground
	if (th.st === 3) {   // charging
		const nx = th.x + th.face * MF.RAM_V;
		if (boxSolid(g, nx, th.y, w, h)) { th.st = 0; th.stun = MF.RAM_DAZE; th.cool = 60; s.fx.push({ k: 'stomp', x: th.x + (th.face > 0 ? w : 0), y: th.y + (h >> 1), layer: th.layer, t: 12 }); return true; }
		if (!floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) { th.st = 0; th.cool = 60; return true; }
		th.x = nx;
		return true;
	}
	if (th.cool === 0 && to.here && Math.abs(to.dx) < MF.RAM_SEES * SUB && Math.abs(to.dy) < 12 * SUB && to.dx) { th.face = sign(to.dx); th.st = 2; th.ax = MF.RAM_PAW; return true; }
	pace(th, g, w, h, MF.RAM_WALK);
	return true;
};

const slimeWill = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (th.cool === 0 && to.here && Math.abs(to.dx) < MF.SLIME_SEES * SUB && Math.abs(to.dy) < 4 * TS) { th.face = sign(to.dx) || th.face; th.vx = th.face * MF.SLIME_HOP_X; th.vy = -MF.SLIME_HOP_Y; th.cool = MF.SLIME_REST; }
	return false;
};
wills.slime = slimeWill;
wills.slimelet = slimeWill;

/** The mines' creatures' part each tick: a lost miner takes your gold (and gives it back when it dies); a slime splits. */
export function stepMinesFauna(s) {
	const p = s.p, add = [];
	for (const th of s.things) {
		if (th.gone) continue;
		if (th.k === 'miner') {
			const K = KINDS.miner, w = K.w * SUB, h = K.h * SUB;
			if (th.dead) { if (th.val > 0) { add.push(['gold', th.x + (w >> 1), th.y + h, th.layer, { val: th.val, vy: -300 }]); th.val = 0; } continue; }
			if (th.cool === 0 && th.stun === 0 && th.layer === s.layer && s.phase === 'play' && p.gold > 0 && p.x < th.x + w && th.x < p.x + M.W && p.y < th.y + h && th.y < p.y + height(p)) {
				const n = Math.min(p.gold, MF.MINER_TAKES);
				p.gold -= n; th.val += n; th.cool = MF.MINER_FLEE;
				s.fx.push({ k: 'chip', x: p.x + (M.W >> 1), y: p.y, layer: s.layer, t: 10 });
			}
		} else if (th.k === 'slime' && th.dead && th.val === 0) {   // it splits, once
			th.val = 1; th.gone = 1;
			const K = KINDS.slime, cx = th.x + ((K.w * SUB) >> 1), b = th.y + K.h * SUB;
			for (const d of [-1, 1]) add.push(['slimelet', cx + d * 4 * SUB, b, th.layer, { vx: d * 300, vy: -400, face: d, cool: 40 }]);
		}
	}
	for (const a of add) addThing(s, ...a);
}

/** The creatures laid on a Mines level as it is built (rules 26), on their own stream. */
export function placeMinesFauna(lv, seed, level) {
	const g = lv.front, rng = streams(seed)('minesfauna:' + level), things = (lv.things = lv.things || []);
	const near = (x, y, d) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) < d;
	const taken = new Set(things.map((t) => t.x + ',' + t.y)), put = (k, x, y, more) => { taken.add(x + ',' + y); things.push({ k, x, y, hang: 0, ...(more ? { more } : {}) }); };
	const floors = [], open = [], walls = [];
	for (let y = 2; y < lv.h - 2; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (taken.has(x + ',' + y) || near(x, y, 9) || g.get(x, y) !== EMPTY) continue;
		if (g.get(x, y - 1) === EMPTY && isSolid(g.get(x, y + 1))) {
			floors.push({ x, y });
			for (const d of [1, -1]) if (g.get(x - d, y) === ROCK && g.get(x - d, y - 1) !== EMPTY && g.get(x + d, y) === EMPTY && g.get(x + 2 * d, y) === EMPTY && isSolid(g.get(x + d, y + 1))) walls.push({ x, y, d });
		}
		if (g.get(x, y + 1) === EMPTY && g.get(x, y - 1) === EMPTY && g.get(x + 1, y) === EMPTY && g.get(x - 1, y) === EMPTY) open.push({ x, y });
	}
	rng.shuffle(floors); rng.shuffle(open); rng.shuffle(walls);
	const pick = (list, n) => { const out = []; for (const q of list) { if (out.length >= n) break; if (!taken.has(q.x + ',' + q.y) && out.every((o) => Math.abs(o.x - q.x) + Math.abs(o.y - q.y) > 5)) { out.push(q); taken.add(q.x + ',' + q.y); } } return out; };
	for (const q of pick(floors, 2)) put('mole', q.x, q.y);
	if (level % 3 !== 1 || rng.chance(1, 2)) for (const q of pick(floors, 1)) put('golem', q.x, q.y);
	for (const q of pick(floors, 1)) put('sapper', q.x, q.y);
	for (const q of pick(open, 1)) for (const dx of [-1, 0, 1]) if (!taken.has(q.x + dx + ',' + q.y) || dx === 0) put('glint', q.x + dx, q.y);
	for (const q of pick(open, 1)) put('miner', q.x, q.y);
	for (const q of pick(walls, 2)) put('worm', q.x, q.y, { var: q.d > 0 ? 1 : 2 });
	for (const q of pick(floors, 1)) put('ram', q.x, q.y);
	for (const q of pick(floors, 2)) put('slime', q.x, q.y);
	return lv;
}
