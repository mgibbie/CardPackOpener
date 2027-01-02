// castle_glow.js — what of a castle's puzzle is light, water or shade and so has no picture (castle_puzzles.js's `p` names it):
// currents, glowing plates, the beam of an eye, the bands of colour, a shadow, a crack. Drawn on the ground, a tile at a time.
const TINT = { gold: '248,200,56', red: '232,64,56', blue: '64,136,240', violet: '160,80,216', white: '248,248,240' };
const RING = ['248,208,64', '96,232,232', '240,96,200', '152,112,248'];   // (the colours of VIOLIGHT's four buttons)
const PLATE = ['240,120,200', '96,176,248', '160,112,240'];
const beat = (t, ms) => (Math.sin(t / ms) + 1) / 2;

export const GLOWS = {
	current(ctx, q, x, y, t) {
		ctx.fillStyle = `rgba(${RING[q.tint]},.38)`; ctx.fillRect(x, y, 16, 16);
		ctx.fillStyle = `rgba(${RING[q.tint]},1)`;
		for (let i = 0; i < 16; i += 2) ctx.fillRect(x + i, y + 7 + [0, 2, 3, 1, -2, -3, -1, 1][(i / 2 + Math.floor(t / 90) + q.x * 3 + q.y) & 7], 2, 2);
		ctx.fillStyle = '#fff'; ctx.fillRect(x + (Math.floor(t / 60) * 5 + q.y * 7) % 16, y + (Math.floor(t / 60) * 3 + q.x * 5) % 16, 1, 1);
	},
	wire(ctx, q, x, y) { ctx.fillStyle = `rgba(${RING[q.tint]},.3)`; ctx.fillRect(x + 6, y + 6, 4, 4); },
	glow(ctx, q, x, y, t) {
		const a = q.lit === undefined ? .35 + .25 * beat(t, 260) : q.lit ? .8 : .12;
		ctx.fillStyle = `rgba(${PLATE[q.tint]},${a})`; ctx.fillRect(x + 2, y + 1, 12, 14); ctx.fillRect(x + 1, y + 2, 14, 12);
		if (q.lit) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 7, y + 3, 2, 10); ctx.fillRect(x + 3, y + 7, 10, 2); }
	},
	beam(ctx, q, x, y, t) { ctx.fillStyle = `rgba(240,56,48,${.3 + .12 * beat(t, 140)})`; ctx.fillRect(x, y, 16, 16); ctx.fillStyle = 'rgba(255,200,190,.55)'; ctx.fillRect(x + 7, y + 7, 2, 2); },
	light(ctx, q, x, y, t) { ctx.fillStyle = `rgba(${TINT[q.tint]},.42)`; ctx.fillRect(x, y, 16, 16); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x + (q.x * 7 + Math.floor(t / 80)) % 15, y + (q.y * 5 + 15 - Math.floor(t / 50) % 16) % 15, 1, 2); },
	shallow(ctx, q, x, y, t) { ctx.fillStyle = 'rgba(208,240,232,.42)'; ctx.fillRect(x, y, 16, 16); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + (Math.floor(t / 70) + q.y * 5) % 14, y + 4 + q.x % 3 * 3, 4, 1); },   // (the gleam runs the way the water pulls)
	shadow(ctx, q, x, y) { ctx.fillStyle = 'rgba(16,16,32,.5)'; ctx.fillRect(x + 2, y, 13, 3); ctx.fillRect(x + 4, y + 3, 11, 2); },
	crack(ctx, q, x, y) { ctx.fillStyle = 'rgba(40,96,152,.9)'; for (const [a, b] of [[3, 2], [4, 3], [5, 5], [6, 6], [7, 8], [6, 10], [5, 12], [8, 8], [10, 7], [11, 5], [13, 4], [9, 10], [10, 12], [12, 13]]) ctx.fillRect(x + a, y + b, 2, 1); },
};
export const drawGlow = (ctx, q, x, y, t) => GLOWS[q.p]?.(ctx, q, x, y, t);
