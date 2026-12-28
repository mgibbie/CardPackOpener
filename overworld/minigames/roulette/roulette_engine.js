// roulette_engine.js — MAUVILLE's roulette tables (`special PlayRoulette`), pokeemerald src/roulette.c frame for frame:
// the bets and what they pay, the ball's fall, and the SHROOMISH or TAILLOW that frees a ball with nowhere to land.
//
// One step() is one 60 Hz frame; press() is a button newly pressed. The whole state is plain data (no closures), because
// a friend watching live is sent it as JSON and draws from it (ow_scene_minigames.js).
export const MIN_BET = [1, 3];
export const BALLS = 6, MAX_COINS = 9999;

// The squares are numbered as the board is laid out, 5 to a row: 1-4 the POKéMON (whole columns), 5 / 10 / 15 the colours
// (whole rows), and row + column the square where they cross. `% 5` is the column (0 a row header), `/ 5` the row.
export const POKEMON = ['WYNAUT', 'AZURILL', 'SKITTY', 'MAKUHITA'], COLOURS = ['orange', 'green', 'purple'];
const col = id => id % 5, row = id => Math.floor(id / 5) * 5;
// the wheel's twelve slots, clockwise from the top at angle 0, 30 degrees each: the colours take turns, so do the POKéMON
export const SLOTS = Array.from({ length: 12 }, (_, i) => (i % 3 + 1) * 5 + i % 4 + 1);
export const slotOf = square => SLOTS.indexOf(square);
export const squaresOf = sel => (sel < 1 ? [] : sel < 5 ? [5, 10, 15].map(r => r + sel) : col(sel) === 0 ? [1, 2, 3, 4].map(c => sel + c) : [sel]);

export const TABLES = [
	{ high: 60, low: 30, wheelSpeed: 1, wheelDelay: 1, shroomish: { start: 45, drop: 30, slowdown: 1 }, taillow: { delay: 75, right: 27, left: 24 }, ballSpeed: 10, travel: 360, drift: -0.5 },
	{ high: 30, low: 15, wheelSpeed: 1, wheelDelay: 0, shroomish: { start: 75, drop: 60, slowdown: 2 }, taillow: { delay: 0, right: 54, left: 48 }, ballSpeed: 10, travel: 270, drift: -1 },
];
const HAS_SHROOMISH = 1, HAS_TAILLOW = 2;

export const TEXT = {
	ask: n => `This table takes ${n} coin${n > 1 ? 's' : ''} a ball.\nWill you play?`,
	poor: 'You need more coins than that.',
	how: 'Pick your bet with the arrows,\nthen press A to roll the ball.',
	hit: 'A hit!', jackpot: 'Jackpot!', miss: 'No luck!',
	won: n => `You win ${n} coins!`,
	broke: 'You are out of coins…',
	again: 'Play another ball?',
	clear: 'Six balls down: the board\nis wiped clean.',
	full: 'Your COIN CASE is full! Trade\nsome coins in for prizes.',
};

// [cell, frames]: the ball rolling at three speeds (over and over), then coming to rest from each cell it can be caught on
const ROLL = [5, 10, 15].map(f => [[0, f], [1, f], [2, f], [1, f]]);
const REST = [[[1, 2], [2, 5], [1, 5]], [[2, 2], [1, 5], [0, 5]], [[1, 2], [0, 4], [1, 4], [2, 4]], [[0, 2], [1, 5], [2, 5]]].map(a => [...a, [3, 0]]);
const SHROOM = [[0, 6], [1, 6], [2, 6], [3, 6], [2, 6], [4, 6]];
const WING = [[[0, 10]], [[0, 20], [1, 20]], [[0, 10], [1, 10]]];   // gliding in, carrying the ball, flying off
export const ANIMS = { ball: [...ROLL, ...REST], shroomish: [SHROOM], taillow: WING };
const LOOP_TO = { ball: [0, 0, 0], shroomish: [2], taillow: [null, 0, 0] };   // (no entry: it holds its last cell)

const anim = (kind, n) => ({ kind, n, i: 0, t: 0, begin: true, paused: false });
function animate(a) {
	const cells = ANIMS[a.kind][a.n];
	if (a.begin) { a.begin = false; a.i = 0; a.t = Math.max(0, cells[0][1] - 1); return; }
	if (a.paused) return;
	if (a.t > 0) { a.t--; return; }
	const loop = LOOP_TO[a.kind][a.n];
	if (a.i + 1 < cells.length) a.i++; else if (loop != null) a.i = loop; else return;
	a.t = Math.max(0, cells[a.i][1] - 1);
}
export const cellOf = a => ANIMS[a.kind][a.n][a.i][0];

const RAD = Math.PI / 180;
const onWheel = (deg, dist) => ({ x: Math.floor(Math.sin(deg * RAD) * dist + 1e-9), y: Math.floor(-Math.cos(deg * RAD) * dist + 1e-9) });
const mod360 = a => ((a % 360) + 360) % 360;
const noBall = () => ({ st: 'off', vis: false, x: 0, y: 0, angle: 0, dist: 0, rel: 0, left: 0, stillStuck: false, t: 0, hop: 0, a: anim('ball', 0) });
const WIN_FRAMES = 150, JACKPOT_FRAMES = 240, MISS_FRAMES = 40;   // (how long its two fanfares and the buzzer play)
const SHAKE = [[-1, 0, 1, 0], [-2, 0, 2, 0], [-3, 0, 3, 0]];
const GLIDE_Y = [0, 0, -1, -1, -1, -1, -2, -2];

export class RouletteEngine {
	// rng(): 0-65535. party: 1 a SHROOMISH, 2 a TAILLOW, 3 both (each sends more stuck balls the player's way).
	constructor({ table = 0, bank, rng, hour = 12, party = 0, sfx, cry } = {}) {
		this.table = table ? 1 : 0;
		this.bank = bank || { v: 100, get() { return this.v; }, set(n) { this.v = n; } };
		this.rng = rng || (() => Math.floor(Math.random() * 65536));
		this.sfx = sfx || (() => {});
		this.cry = cry || (() => {});
		this.hour = hour; this.party = party;
		this.minBet = MIN_BET[this.table];
		this.coins = this.bank.get();
		this.done = false; this.broke = false;
		this.keys = {};
		this.st = 'ask'; this.n = 0; this.next = null; this.wait = 0; this.waitKeys = false;
		this.text = TEXT.ask(this.minBet);
		this.ui = { kind: 'yesno', cursor: 0 };
		// the board
		this.sel = 0; this.lit = 0; this.rect = false; this.bet = 0; this.mult = 0; this.multShown = 0; this.won = false; this.square = 0;
		this.header = 0; this.cursorOn = 0; this.payout = 0;
		this.ballNum = BALLS; this.totalBalls = 0; this.left = BALLS;
		this.gridX = 0; this.multX = 0; this.multSlides = true; this.offX = -60; this.offY = 0;
		this.icons = true; this.ballsShown = true; this.showIcon = 0; this.hideBall = -1;
		this.gone = [];   // (wheel slots whose POKéMON is off the wheel)
		this.clearHits();
		// the wheel and what flashes on it
		this.wheel = 0; this.wheelTimer = 0; this.wheelDelay = TABLES[this.table].wheelDelay;
		this.flash = { slots: [], icons: [], edge: false, t: 0, edgeT: 0 };
		// the ball
		this.balls = Array.from({ length: BALLS }, noBall);
		this.cur = 0; this.mon = null;
		this.resetSpin();
	}

	clearHits() { this.hits = []; this.hitSquares = Array(BALLS).fill(0); this.pokeHits = [0, 0, 0, 0]; this.colourHits = [0, 0, 0]; this.ballsShown = false; }
	resetSpin() { this.ballState = 'rolling'; this.stuck = false; this.unstuck = false; this.useTaillow = 0; this.bet = 0; this.n = 0; }
	isHit(sel) { return this.hits.includes(sel); }
	setCoins(n) { this.coins = Math.max(0, Math.min(MAX_COINS, n)); this.bank.set(this.coins); }

	press(btn) {
		if (this.ui?.kind === 'yesno' && (btn === 'UP' || btn === 'DOWN')) { this.ui.cursor = btn === 'DOWN' ? 1 : 0; this.sfx('select'); return; }
		this.keys[btn] = true;
	}

	step() {
		if (this.done) return;
		this.play();
		const T = TABLES[this.table];
		if (this.wheelTimer++ === this.wheelDelay) {
			this.wheelTimer = 0;
			if ((this.wheel -= T.wheelSpeed) < 0) this.wheel = 360 - T.wheelSpeed;
		}
		for (const b of this.balls) { this.moveBall(b); if (!b.a.paused) animate(b.a); }
		if (this.mon) this.moveMon(this.mon);
		this.flash.t++; this.flash.edgeT++;
		this.keys = {};
	}

	// ---------- the table (the game's play task) ----------
	waitFor(next, delay = null, keys = true) { this.st = 'wait'; this.next = next; this.wait = delay; this.waitKeys = keys; this.ui = keys ? { kind: 'wait' } : null; }
	play() {
		const K = this.keys;
		switch (this.st) {
			case 'wait':
				if (this.wait === 0 || (this.waitKeys && (K.A || K.B))) {
					if (this.waitKeys) this.sfx('select');
					this.st = this.next; this.next = null; this.ui = null; this.n = 0;
				} else if (this.wait != null) this.wait--;
				break;
			case 'ask': case 'again':
				if (!K.A && !K.B) break;
				this.sfx('select');
				if (K.B || this.ui.cursor === 1) { this.exit(); break; }
				this.ui = null; this.text = null;
				if (this.st === 'again') { this.st = 'pick'; break; }
				if (this.coins < this.minBet) { this.text = TEXT.poor; this.waitFor('exit'); break; }
				this.ballNum = 0; this.text = TEXT.how; this.waitFor('pick');
				break;
			case 'exit': this.exit(); break;
			case 'pick': this.pick(); break;
			case 'bet': this.chooseBet(); break;
			case 'place':
				this.bet = this.sel;
				this.mult = this.multShown = this.multiplier(this.bet);
				this.setCoins(this.coins - this.minBet);
				this.st = 'spin';
				break;
			case 'spin':
				this.rect = false; this.ui = null;
				this.wheelDelay = this.minBet === 1 ? 1 : 0; this.wheelTimer = 0;
				this.n = 32; this.st = 'slideOff';
				break;
			case 'slideOff':
				if (this.n-- > 0) {
					if (this.n > 2) this.offX += 2;
					this.gridX += 4;
					if (this.gridX <= 104) this.multX = this.gridX;
				} else { this.icons = false; this.ballsShown = false; this.n = 0; this.st = 'throw'; }
				break;
			case 'throw': this.throwBall(); this.st = 'roll'; break;
			case 'roll':
				this.left = BALLS - ++this.ballNum; this.totalBalls++;
				Object.assign(this.balls[this.cur], noBall(), { st: 'start' });
				this.sfx('roll');
				this.st = 'ball';
				break;
			case 'ball': this.awaitBall(); break;
			case 'slideOn':
				if (this.n-- > 0) {
					if (this.n > 2) this.offX -= 2;
					this.gridX -= 4;
					if (this.gridX <= 104) this.multX = this.gridX;
				} else { this.cursorOn = this.square; this.n = this.won ? 121 : 61; this.st = 'flashBall'; }
				break;
			case 'flashBall':
				if (this.n-- > 1) {
					if (this.n % 16 === 8) { this.showIcon = 0; this.hideBall = -1; }
					else if (this.n % 16 === 0) { this.showIcon = this.square; this.hideBall = this.ballNum - 1; }
				} else this.waitFor('result', 30, false);
				break;
			case 'result': {
				const jackpot = this.won && this.mult === 12;
				this.text = jackpot ? TEXT.jackpot : this.won ? TEXT.hit : TEXT.miss;
				this.sfx(jackpot ? 'jackpot' : this.won ? 'win' : 'lose');
				this.n = jackpot ? JACKPOT_FRAMES : this.won ? WIN_FRAMES : MISS_FRAMES;
				this.st = 'listen';
				break;
			}
			case 'listen': if (this.n-- <= 0) this.waitFor(this.won ? 'pay' : 'endTurn'); break;
			case 'pay':
				this.payout = this.minBet * this.mult; this.text = TEXT.won(this.payout); this.n = 0; this.st = 'payOut';
				break;
			case 'payOut':
				if (this.n === 0) {
					this.setCoins(this.coins + 1); this.sfx('coin');
					if (this.coins >= MAX_COINS) this.payout = 0; else { this.payout--; this.n = 1; }
				} else this.n = this.n === 3 ? 0 : this.n + 1;
				if (this.payout === 0) this.waitFor('endTurn');
				break;
			case 'endTurn':
				this.stopFlash();
				this.gone.push(slotOf(this.square));
				this.st = 'turnOver';
				break;
			case 'turnOver':
				this.sel = 0; this.bet = 0; this.header = 0; this.cursorOn = 0; this.highlight(0);
				if (this.coins < this.minBet) { this.text = TEXT.broke; this.waitFor('exit', 60); }
				else if (this.ballNum === BALLS) { this.text = TEXT.clear; this.waitFor('clear'); }
				else if (this.coins === MAX_COINS) { this.text = TEXT.full; this.waitFor('askAgain'); }
				else this.st = 'askAgain';
				break;
			case 'clear':
				this.ballNum = 0; this.resetSpin(); this.clearHits(); this.highlight(0);
				this.balls = this.balls.map(noBall); this.left = BALLS; this.gone = [];
				if (this.coins === MAX_COINS) { this.text = TEXT.full; this.waitFor('askAgain'); } else this.st = 'askAgain';
				break;
			case 'askAgain': this.text = TEXT.again; this.ui = { kind: 'yesno', cursor: 0 }; this.st = 'again'; break;
		}
	}
	exit() { this.broke = this.coins < this.minBet; this.ui = null; this.done = true; }

	highlight(sel) { this.lit = sel; this.showIcon = 0; this.icons = true; }

	// the first square no ball has taken: the orange row, or the green one once all four orange are gone
	pick() {
		const from = this.isHit(5) ? 11 : 6;
		let s = from;
		while (s < from + 3 && this.isHit(s)) s++;
		this.resetSpin();
		this.cur = this.ballNum;
		this.sel = s; this.highlight(s); this.multShown = this.multiplier(s); this.startFlash(s);
		this.text = null; this.n = 0; this.rect = true;
		this.wheelDelay = 2; this.wheelTimer = 0;
		this.ui = { kind: 'bet' };
		this.st = 'bet';
	}

	chooseBet() {
		const K = this.keys, at = this.sel;
		for (const [btn, by, vertical] of [['UP', -5, true], ['DOWN', 5, true], ['LEFT', -1, false], ['RIGHT', 1, false]]) {
			if (!K[btn]) continue;
			// the board wraps, header and all; its top left corner is not a bet
			const lo = vertical ? col(this.sel) || 5 : row(this.sel) || 1, hi = vertical ? col(this.sel) + 15 : row(this.sel) + 4;
			this.sel += by;
			if (this.sel < lo) this.sel = hi; else if (this.sel > hi) this.sel = lo;
		}
		if (this.sel !== at) {
			this.highlight(this.sel); this.multShown = this.multiplier(this.sel); this.n = 0; this.sfx('select');
			this.stopFlash(); this.startFlash(this.sel);
			this.header = this.sel < 5 && !this.isHit(this.sel) ? this.sel : 0;
		}
		this.rect = this.n < 30;
		this.n = this.n >= 59 ? 0 : this.n + 1;
		if (!K.A) return;
		if (this.isHit(this.sel)) this.sfx('boo'); else { this.sfx('bet'); this.st = 'place'; }
	}

	// 12 for a square; a row pays more as its squares go (3, 4, 6, 12) and so does a column (4, 6, 12); 0 with none left
	multiplier(sel) {
		if (sel < 1) return 0;
		if (sel < 5) return [4, 6, 12, 0][this.pokeHits[sel - 1]];
		if (col(sel) === 0) return [3, 4, 6, 12, 0][this.colourHits[sel / 5 - 1]];
		return this.isHit(sel) ? 0 : 12;
	}

	// what the bet covers flashes on the wheel: a row its colours, a column its POKéMON, and the last square left of either
	// (or a lone square) its POKéMON and its colour both
	startFlash(sel) {
		const open = squaresOf(sel).filter(s => !this.isHit(s)), slots = open.map(slotOf), isRow = sel >= 5 && col(sel) === 0;
		this.flash = { slots: isRow || open.length === 1 ? slots : [], icons: isRow ? [] : slots, edge: false, t: 0, edgeT: 0 };
	}
	stopFlash() { this.flash = { slots: [], icons: [], edge: false, t: 0, edgeT: 0 }; }

	awaitBall() {
		if (this.ballState === 'rolling') return;
		if (this.stuck) {
			if (this.unstuck && this.ballState === 'landed') this.unstuck = this.stuck = false;
			return;
		}
		if (this.n === 0) {
			this.recordHit(this.hitSlot);
			this.won = squaresOf(this.bet).includes(this.square);
			if (this.won) { this.flash.edge = true; this.flash.edgeT = 0; }
		}
		if (this.n <= 60) { if (this.keys.A) this.n = 60; this.n++; return; }
		this.highlight(this.bet);
		this.ballsShown = true;
		this.showIcon = this.square; this.hideBall = this.ballNum - 1;
		this.n = 32; this.st = 'slideOn';
	}

	recordHit(slot) {
		const sq = SLOTS[slot], c = col(sq) - 1, r = row(sq) / 5 - 1;
		this.square = sq; this.hitSquares[this.ballNum - 1] = sq; this.hits.push(sq);
		if (++this.pokeHits[c] >= 3) this.hits.push(c + 1);
		if (++this.colourHits[r] >= 4) this.hits.push((r + 1) * 5);
	}

	// ---------- the ball ----------
	// how far apart two throws can fall: less with a SHROOMISH or TAILLOW along, in the early morning, or later in the game
	spread(rand) {
		const T = TABLES[this.table], n = this.totalBalls, h = this.hour, half = T.low >> 1;
		if (this.party === HAS_SHROOMISH || this.party === HAS_TAILLOW) {
			if (h > 3 && h < 10) return n < BALLS * 2 || (rand & 1) ? half : 1;
			return rand & 3 ? T.low : half;
		}
		if (this.party) {
			if (h > 3 && h < 11) return n < BALLS || (rand & 1) ? half : 1;
			return (rand & 1) && n > BALLS ? T.low >> 2 : half;
		}
		if (h > 3 && h < 10) return rand & 3 ? half : 1;
		if (!(rand & 3)) return n > BALLS * 2 ? half : T.low;
		if (rand & 0x8000) return n > BALLS * 2 ? T.low : T.high;
		return T.high * 2;
	}
	throwBall() {
		const T = TABLES[this.table], rand = this.rng() & 0xffff, mod = this.spread(rand);
		this.ballState = 'rolling'; this.hitSlot = this.stuckSlot = 0;
		const part = Math.trunc((T.travel + (rand % mod) - (mod >> 1)) / 5);
		this.fast = part * 3; this.slow = part;
		const late = this.hour < 13 ? 0 : 1, side = rand % 100 < 80 ? late : 1 - late;
		this.angle = [0, 180, 90, 270][(rand & 1) + side * 2];
		this.speed = T.ballSpeed;
		this.accel = -(this.speed * 0.5) / this.fast;
		this.dist = 68; this.fallAccel = 0; this.fall = -8 / this.fast; this.restDist = 36;
	}
	// (the physics keeps fractions; what the ball is drawn and judged by is whole degrees and pixels)
	travel(b) {
		this.speed += this.accel;
		this.angle += this.speed;
		if (this.angle >= 360) this.angle -= 360; else if (this.angle < 0) this.angle += 360;
		b.angle = Math.trunc(this.angle);
		this.fall += this.fallAccel;
		this.dist += this.fall;
		b.dist = Math.trunc(this.dist);
		Object.assign(b, onWheel(b.angle, b.dist));
	}
	slotBelow(b) { return this.hitSlot = Math.floor(mod360(b.angle - this.wheel) / 30); }
	land(b) {
		this.ballState = 'landed';
		b.a = { ...anim('ball', 3 + b.a.i) };
		this.slotBelow(b);
		b.dist = 30; b.rel = this.hitSlot * 30 + 15; b.st = 'landed'; b.hop = 0;
		this.sfx('land');
	}

	moveBall(b) {
		const T = TABLES[this.table];
		switch (b.st) {
			case 'off': return;
			case 'landed':
				b.angle = mod360(this.wheel + b.rel);
				Object.assign(b, onWheel(b.angle, b.dist));
				b.y += this.offY;
				return;
			case 'start': this.travel(b); b.vis = true; b.st = 'fast'; return;
			case 'fast':
				this.travel(b);
				if (this.dist > 60) return;
				this.sfx('roll2');
				this.fall = -20 / this.slow; this.accel = (1 - this.speed) / this.slow;
				b.a = anim('ball', 1); b.st = 'medium';
				return;
			case 'medium':
				this.travel(b);
				if (this.dist > 40) return;
				this.fall = -4 / this.slow; this.accel = -this.speed / this.slow;
				b.a = anim('ball', 2); b.st = 'slow';
				return;
			case 'slow':
				this.travel(b);
				if (this.speed > 0.5) return;
				if (mod360(b.angle - this.wheel) % 30 === 15) {   // over the middle of a slot: down it goes
					this.accel = 0; this.speed -= T.wheelSpeed / (T.wheelDelay + 1); b.st = 'tryLand';
				} else if (this.accel !== 0 && this.speed < 0) { this.accel = 0; this.speed = 0; this.fall /= 1.2; }
				return;
			case 'tryLand': this.tryLand(b); return;
			case 'beside':   // off a full slot, towards the one beside it
				this.travel(b);
				if (b.t-- === 16) this.fall *= -1;
				if (b.t !== 0) return;
				if (!b.stillStuck) { this.land(b); return; }
				b.a.paused = true; this.sfx('bounce'); this.stick(b);
				return;
			case 'stuck': this.travel(b); this.callMon(b); b.st = this.useTaillow ? 'awaitTaillow' : 'awaitShroomish'; return;
			case 'awaitShroomish': this.awaitShroomish(b); return;
			case 'thrown': {   // up off the wheel and back down, while it turns below
				this.travel(b);
				b.t++;
				b.vis = b.dist >= -132 && b.dist <= 80;
				const back = this.restDist - 2;
				if (b.t >= 30 && (b.left ? this.dist >= back : this.dist <= back)) { b.vis = true; this.land(b); this.fallAccel = this.fall = 0; this.speed = -1; }
				return;
			}
			case 'awaitTaillow': this.travel(b); if (b.angle === (b.left ? 270 : 90)) { b.st = 'carried'; b.t = 0; } return;
			case 'carried': {
				const wing = this.mon?.a;
				if (b.t++ < 45) { b.hop--; if (b.t === 45 && wing?.i === 1) b.hop++; }
				else if (b.t < b.hold) { if (wing && wing.t === 0) b.hop += wing.i === 1 ? 1 : -1; }
				else { b.a = anim('ball', 1); b.t = 0; b.st = 'dropped'; this.sfx('throw'); }
				return;
			}
			case 'dropped':
				b.hop = Math.trunc(b.t * 0.05 * b.t) - 45;
				b.t++;
				if (b.t >= 30 && b.hop >= 0) { this.land(b); this.unstuck = true; }
				return;
		}
	}

	tryLand(b) {
		const T = TABLES[this.table];
		this.travel(b);
		this.slotBelow(b);
		const full = slot => this.isHit(SLOTS[slot]);
		if (!full(this.hitSlot)) { this.land(b); return; }
		this.sfx('bounce');
		const right = this.rng() & 1;
		let slot;
		if (right) { this.speed = 0; this.stuckSlot = slot = (this.hitSlot + 1) % 12; }
		else { this.speed = T.drift * 2; slot = (this.hitSlot + 11) % 12; this.stuckSlot = this.hitSlot; }
		b.stillStuck = full(slot);
		b.t = this.table && !b.stillStuck ? T.high : T.low;
		if (!this.table && !b.stillStuck) this.speed = right ? 0.5 : -1.5;
		this.fall = 0.085;
		b.st = 'beside';
	}

	// both slots are full: who comes for it (by the quarter of the wheel it is in), and which empty slot they send it to
	stick(b) {
		const T = TABLES[this.table], rand = this.rng() & 0xffff;
		this.ballState = 'stuck'; this.stuck = true; this.unstuck = false; this.hitSlot = -1;
		this.angle = b.angle; this.fall = 0; this.speed = T.drift;
		const from = this.table * 30 + 33 + (1 - this.useTaillow) * 15;
		let q = [0, 1, 2, 3].find(i => from + i * 90 < b.angle && b.angle <= from + (i + 1) * 90) ?? 3;
		b.left = q >> 1; this.useTaillow = q % 2;
		this.cry(this.useTaillow ? 'taillow' : 'shroomish');
		const open = [];
		let mine = 0;
		for (let i = 2; i < (this.useTaillow && this.table ? 11 : 7); i++) {
			const sq = SLOTS[(this.stuckSlot + i) % 12];
			if (this.isHit(sq)) continue;
			open.push(i);
			if (!mine && squaresOf(this.bet).includes(sq)) mine = i;
		}
		// one of your own POKéMON's kind puts it where you bet, 3 times in 4
		b.to = ((this.useTaillow + 1) & this.party) && mine && rand % 256 < 192 ? mine : open[rand % open.length];
		b.st = 'stuck';
	}

	callMon(b) {
		const T = TABLES[this.table], t = b.to - 2;
		if (this.useTaillow) {
			b.hold = t * T.high + T.taillow.delay + 45;
			const x = b.left ? -16 : 256;
			this.mon = { kind: 'taillow', st: 'wait', x, y: 84, hop: 0, vis: true, n: 0, stay: b.hold - 45, left: b.left, a: anim('taillow', 0), shadow: { x, y: 84, vis: true, n: 0, shrink: -1 } };
		} else {
			this.mon = { kind: 'shroomish', st: 'wait', x: 36, y: -12, hop: 0, vis: false, n: 0, left: b.left, a: { ...anim('shroomish', 0), paused: true },
				shakes: b.to * T.high + T.low - 1, size: t >> 1, k: 0, shadow: { x: 36, y: 140, vis: false, n: -2, fade: 0 }, ballShadow: { x: 116, y: b.left ? 112 : 44, vis: false, on: false, n: 0 } };
		}
	}

	awaitShroomish(b) {
		const T = TABLES[this.table];
		this.travel(b);
		if (b.angle !== (b.left ? 180 : 0)) return;
		const frames = b.to * T.high + T.low - 1, v = (b.left ? -1 : 1) * b.to / T.shroomish.slowdown;
		this.restDist = this.dist;
		this.fall = v; this.fallAccel = -(v * 2 / frames + 2 / (frames * frames)); this.speed = 0;
		b.a = anim('ball', 0); b.st = 'thrown'; b.t = 0;
	}

	// ---------- the SHROOMISH that shakes it loose, the TAILLOW that carries it ----------
	moveMon(m) {
		const T = TABLES[this.table], b = this.balls[this.cur], s = m.shadow, half = m.left ? 180 : 0;
		if (m.kind === 'shroomish') {
			if (s.fade && s.fade < 19) s.fade++;
			if (m.st === 'wait') { if (b.angle === T.shroomish.start + half) { s.vis = true; s.fade = 1; this.sfx('fall'); m.st = 'over'; } }
			else if (m.st === 'over') { if (b.angle === T.shroomish.drop + half) { m.vis = true; m.st = 'fall'; m.n = 0; } }
			else if (m.st === 'fall') {
				m.n++;
				m.hop = Math.trunc(m.n * 0.039 * m.n);
				if (m.n > 60) { m.n = 0; m.st = 'exit'; m.ballShadow.vis = m.ballShadow.on = true; this.sfx('strength'); }
			} else {
				if (m.ballShadow.on) {
					if (m.ballShadow.n++ < m.shakes) {
						if (m.ballShadow.n & 1) { this.offY = SHAKE[m.size][m.k]; m.k = (m.k + 1) % 4; }
						m.ballShadow.vis = !m.ballShadow.vis;
					} else { this.offY = 0; m.a.paused = false; m.ballShadow.vis = m.ballShadow.on = false; }
				}
				if (m.n++ >= m.shakes) m.x -= 2;
				if (s.n++ >= m.shakes) s.x -= 2;
				if (m.x < -16) { this.unstuck = true; this.mon = null; return; }
			}
			animate(m.a);
			return;
		}
		const dir = m.left ? 1 : -1;
		if (m.st === 'wait') {
			if (b.angle === (m.left ? T.taillow.left + 270 : T.taillow.right + 90)) { m.n = s.n = m.left ? 46 : 52; m.st = 'glide'; this.sfx('fall'); }
		} else if (m.st === 'glide') {
			if (m.n-- > 7) m.x += dir * 2;
			else if (m.n >= 0) { m.x += dir * 2; m.y += GLIDE_Y[7 - m.n]; }
			else { this.sfx('wing'); this.cry('taillow'); m.a = anim('taillow', 1); m.n = 45; m.st = 'lift'; }
		} else if (m.st === 'lift') {
			if (m.n >= 0) { m.n--; m.y--; if (m.n === 0 && m.a.i === 1) m.hop++; }
			else if (m.stay >= 0) { m.stay--; if (m.a.t === 0) m.hop += m.a.i === 1 ? 1 : -1; }
			else { this.sfx('fall'); m.a = anim('taillow', 2); m.st = 'leave'; s.shrink = 0; }
		} else if (m.y > -16) m.y--;
		else { this.mon = null; return; }
		if (m.st !== 'wait') { if (s.n >= 0) { s.n--; s.x += dir * 2; } s.vis = !s.vis; }
		if (s.shrink >= 0) s.shrink++;
		animate(m.a);
	}
}

// how far the TAILLOW's shadow has shrunk, frame n of its flight away: [width, height] of 1
export function shadowScale(n) {
	if (n < 0) return [1, 1];
	const a = Math.min(n, 15), b = Math.min(Math.max(n - 15, 0), 15), c = Math.min(Math.max(n - 30, 0), 24);
	return [(256 - 2 * a - b - c) / 256, (256 - 2 * b - 5 * c) / 256];
}
