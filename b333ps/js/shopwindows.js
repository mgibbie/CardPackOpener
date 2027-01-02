// b333ps/js/shopwindows.js — what is in the shop windows. They were one dark pane from wall to wall (art review,
// 2026-12-31). Now each shop shows what it sells and each restaurant its tables or its counter, drawn on one sheet of
// small canvases. No DOM, no three.js: scenery.js hands over a document and lays the cells (its second mesh, `fronts`).
// Invented shops: no real name, no words.
//   KINDS: what the windows can be of, each with two pictures (a row of windows takes them in turn)
//   kindOf(b, eats) -> which of them a building has (always the same one)      cellOf(kind, v) -> [u0, v0, u1, v1] on the sheet
//   tradeWindow(trade, tone) -> the kind for a real shop's trade (the map's word for it: business.js's signs)
//   cellsAcross(x0, x1) -> [[x0, x1] ...], the panes a stretch of glass is cut into, each about PANE metres wide
//   windowsSheet(doc) -> the sheet           lampSheet(doc) -> the same, its frames black: how the windows glow
export const KINDS = Object.freeze(['bread', 'clothes', 'books', 'fruit', 'plants', 'toys', 'barber', 'shoes', 'bottles', 'tools', 'phones', 'washers', 'lobby', 'tables', 'counter']);
export const PANE = 2.3, CELL = 128, ACROSS = 5;
const ROWS = Math.ceil(KINDS.length / ACROSS) * 2, GOODS = KINDS.length - 2;

export const kindOf = (b, eats = false) => (eats ? KINDS[GOODS + (Math.round(Math.abs(b.x) + Math.abs(b.z)) % 2)] : KINDS[(b.tone * 3 + Math.round(Math.abs(b.x) * 1.3 + Math.abs(b.z))) % GOODS]);
const TRADE = { food: ['tables', 'counter'], gas: ['counter'], grocery: ['fruit', 'bread'], clothes: ['clothes', 'shoes'], salon: ['barber'], shop: ['books', 'toys', 'plants'], big: ['toys', 'shoes'], liquor: ['bottles'], pharmacy: ['bottles'], auto: ['tools'], hardware: ['tools'], phone: ['phones'], laundry: ['washers'], bank: ['lobby'], hotel: ['lobby'], post: ['lobby'], gym: ['lobby'], show: ['lobby'] };
export const tradeWindow = (trade, tone = 0) => { const L = TRADE[trade] || TRADE.shop; return L[tone % L.length]; };
export function cellOf(kind, v) {
	const k = Math.max(0, KINDS.indexOf(kind)), i = k % ACROSS, j = Math.floor(k / ACROSS) * 2 + (v & 1), e = 0.5 / CELL;
	return [(i + e) / ACROSS, 1 - (j + 1 - e) / ROWS, (i + 1 - e) / ACROSS, 1 - (j + e) / ROWS];
}
export function cellsAcross(x0, x1) { const n = Math.max(1, Math.round((x1 - x0) / PANE)), w = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => [x0 + i * w, x0 + (i + 1) * w]); }

// each kind's room: [its wall, lower wall, what things stand on]
const ROOM = { bread: ['#e8c48a', '#c9935a', '#8a5a34'], clothes: ['#e9dfe6', '#c4b0c0', '#8a7686'], books: ['#9a6a48', '#7a5038', '#5a3a28'], fruit: ['#dfe6b8', '#a8bf7a', '#7a5a38'], plants: ['#d8ead0', '#9fc49a', '#6a5038'], toys: ['#bfe0f0', '#8fbcd8', '#c8674a'], barber: ['#e4ebef', '#9fb8c4', '#4a5a66'], shoes: ['#efdcc0', '#cfa884', '#6a4a3a'], bottles: ['#e6e0ee', '#b8a8cc', '#5a4a6a'], tools: ['#e0e4e2', '#a8b0ae', '#5a5f64'], phones: ['#dcecf6', '#a8c8dc', '#f0f4f6'], washers: ['#dff2f2', '#a8d4d4', '#5a8a92'], lobby: ['#efe6d4', '#c0a888', '#7a5a42'], tables: ['#e2b27a', '#a85f44', '#5a382a'], counter: ['#f0d9a8', '#b9824a', '#6a4030'] };

function draw(doc, lamps) {
	const cv = doc.createElement('canvas'); cv.width = ACROSS * CELL; cv.height = ROWS * CELL;
	const g = cv.getContext('2d'), R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, O = (c, x, y, rx, ry = rx) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
	const shade = 'rgba(0, 0, 0, 0.24)', light = 'rgba(255, 255, 255, 0.32)';
	const shelf = (y, c) => { R(c, 8, y, 112, 5); R(light, 8, y, 112, 1); R(shade, 8, y + 5, 112, 3); };
	const pot = (x, y, w, c) => { R(c, x - w / 2, y - 12, w, 12); R(light, x - w / 2, y - 12, 3, 12); R(shade, x + w / 2 - 4, y - 12, 4, 12); R(c, x - w / 2 - 2, y - 14, w + 4, 4); };
	const THINGS = {
		bread(v, c) {
			for (const [y, k] of [[46, 0], [74, 1], [104, 2]]) {
				shelf(y, c);
				for (let i = 0; i < 5; i++) { const x = 20 + i * 22;
					if ((k + v) % 3 === 0) { O('#a8622c', x, y - 7, 10, 7); O('#d9924a', x - 1, y - 8, 9, 5.5); for (const q of [-4, 0, 4]) R('#f3c98a', x + q, y - 12, 2, 5); }
					else if ((k + v) % 3 === 1) { O('#b9763a', x, y - 6, 9, 6); O(i % 2 ? '#f2a8bc' : '#5a3422', x, y - 8, 8, 4.5); O('#b9763a', x, y - 8, 3, 1.8); }
					else { R('#f3e6d2', x - 8, y - 14, 16, 14); R('#d98aa0', x - 8, y - 14, 16, 4); R(shade, x + 4, y - 14, 4, 14); O('#c8302a', x, y - 16, 2.6); } }
			}
		},
		clothes(v, c) {
			R(c, 10, 22, 108, 3);
			const body = (x, top, low, dress) => { R('#4a4a50', x - 1, 92, 3, 18); O('#4a4a50', x, 110, 11, 3); O('#e8d2ba', x, 36, 6, 7); g.fillStyle = top; g.beginPath(); g.moveTo(x - 13, 48); g.lineTo(x - 5, 43); g.lineTo(x + 5, 43); g.lineTo(x + 13, 48); g.lineTo(x + 9, 74); g.lineTo(x - 9, 74); g.fill(); g.fillStyle = low; g.beginPath(); g.moveTo(x - 9, 72); g.lineTo(x + 9, 72); g.lineTo(x + (dress ? 17 : 9), dress ? 98 : 102); g.lineTo(x - (dress ? 17 : 9), dress ? 98 : 102); g.fill(); R(shade, x + 4, 46, 6, 52); if (!dress) R(shade, x - 1, 80, 2, 22); };
			if (v) { body(34, '#d9503f', '#3a4a7a', false); body(92, '#3f8f6a', '#d8c08a', false); for (let i = 0; i < 4; i++) { const x = 52 + i * 8; R(['#e3b23c', '#5a7fb8', '#c95a7a', '#f0ece0'][i], x, 27, 7, 30); R(shade, x + 5, 27, 2, 30); } }
			else { body(30, '#c95a8a', '#c95a8a', true); body(64, '#f0ece0', '#5a7fb8', true); body(98, '#e3b23c', '#4a4a58', false); }
		},
		books(v, c) {
			const S = ['#b8402f', '#2f6a8a', '#d9a53a', '#3f7a4a', '#7a4a8a', '#e9dcc0', '#c96a2a', '#394a5f'];
			for (const y of [42, 68]) { shelf(y, c); let x = 11, i = v * 3 + y; while (x < 112) { const w = 4 + i * 7 % 5, h = 14 + i * 5 % 6; R(S[i * 3 % 8], x, y - h, w, h); R(light, x, y - h, 1, h); R(shade, x, y - h + 3, w, 2); x += w + (i % 9 === 0 ? 6 : 0); i++; } }
			shelf(106, c); for (let i = 0; i < 4; i++) { const x = 13 + i * 27, q = S[(i * 3 + v) % 8]; R(q, x, 80, 20, 26); R(light, x, 80, 2, 26); R('#f4efe0', x + 5, 85, 11, 4); O((i + v) % 2 ? '#f4d58a' : '#dfe9ee', x + 10, 97, 5); }
		},
		fruit(v, c) {
			const C = v ? ['#d8342a', '#f0a02c', '#6fae3a'] : ['#f3cf3a', '#7a3f8a', '#e0662a'];
			for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const x = 9 + i * 38, y = 62 + r * 36, q = C[(i + r) % 3]; for (let a = 0; a < 3; a++) for (let b = 0; b < 5 - (a === 2 ? 1 : 0); b++) { const px = x + 5 + b * 6 + (a === 2 ? 3 : 0), py = y - a * 6; O(shade, px, py + 1, 4.4); O(q, px, py, 4); O(light, px - 1.3, py - 1.3, 1.3); } R(c, x, y + 2, 34, 15); R(light, x, y + 2, 34, 2); R(shade, x, y + 9, 34, 2); }
			for (let i = 0; i < 4; i++) { R('#8a7a5a', 22 + i * 28, 20, 1, 7); O(v ? '#e8d23a' : '#8fbf4a', 22 + i * 28, 32, 7, 5); }
		},
		plants(v, c) {
			shelf(70, c);
			const leaf = (x, y, n, r, a, b) => { for (let i = 0; i < n; i++) { const t = -2.7 + i / (n - 1) * 2.3; O(i % 2 ? a : b, x + Math.cos(t) * r * 0.7, y + Math.sin(t) * r * 0.9, r * 0.38, r * 0.5); } };
			for (let i = 0; i < 3; i++) { const x = 26 + i * 38; leaf(x, 56, 6, 17, '#3f8f45', '#63b35a'); if ((i + v) % 2) for (const [a, b] of [[-7, -14], [3, -19], [9, -9]]) O(['#f27a9a', '#f7d24a', '#ffffff'][i], x + a, 56 + b, 3.6); pot(x, 70, 17, ['#c8683f', '#5a8fb0', '#e9e2d0'][(i + v) % 3]); }
			for (let i = 0; i < 2; i++) { const x = 38 + i * 52; leaf(x, 94, 7, 22, '#2f7a3d', '#52a050'); pot(x, 110, 22, i ? '#8a5a9a' : '#c8683f'); }
		},
		toys(v, c) {
			shelf(66, '#e8f0f4'); shelf(106, '#e8f0f4');
			const bear = (x, y, q) => { O(q, x - 6, y - 24, 4); O(q, x + 6, y - 24, 4); O(q, x, y - 8, 10, 9); O(q, x, y - 19, 8); O('#f0d8b0', x, y - 16, 4, 3); R('#2a2224', x - 4, y - 21, 2, 2); R('#2a2224', x + 3, y - 21, 2, 2); };
			const ball = (x, y) => { O('#f4f4f0', x, y - 9, 9); g.fillStyle = '#d8403a'; g.beginPath(); g.arc(x, y - 9, 9, -1.2, 1); g.lineTo(x, y - 9); g.fill(); g.fillStyle = '#3a78c8'; g.beginPath(); g.arc(x, y - 9, 9, 1.9, 4); g.lineTo(x, y - 9); g.fill(); };
			const van = (x, y, q) => { R(q, x - 14, y - 16, 28, 12); R(light, x - 14, y - 16, 28, 2); R('#cfe6f2', x + 4, y - 14, 8, 5); O('#22252a', x - 8, y - 4, 4); O('#22252a', x + 8, y - 4, 4); };
			const bricks = (x, y) => { [[0, 0, '#d8403a'], [12, 0, '#f3c83a'], [6, 11, '#3a78c8']].forEach(([a, b, q]) => { R(q, x + a - 10, y - b - 11, 11, 11); R(light, x + a - 10, y - b - 11, 11, 2); }); };
			if (v) { ball(24, 66); van(62, 66, '#d8403a'); bear(102, 66, '#a8703f'); bricks(26, 106); bear(64, 106, '#d8a860'); van(104, 106, '#3f9a5a'); }
			else { bear(26, 66, '#a8703f'); bricks(64, 66); ball(102, 66); van(28, 106, '#3a78c8'); ball(64, 106); bear(100, 106, '#e8e2d8'); }
		},
		barber(v, c) {
			for (const x of v ? [14, 72] : [44]) { R('#f4f6f8', x, 26, 42, 36); R('#8fb0c0', x + 3, 29, 36, 30); g.fillStyle = light; g.beginPath(); g.moveTo(x + 8, 59); g.lineTo(x + 22, 29); g.lineTo(x + 30, 29); g.lineTo(x + 16, 59); g.fill(); R('#f4f6f8', x - 2, 66, 46, 4); }
			for (const x of v ? [36, 94] : [66]) { R('#b8322c', x - 13, 72, 26, 20); R('#d8504a', x - 13, 72, 26, 3); R('#8a2420', x - 17, 90, 34, 7); R('#c8ced4', x - 2, 97, 4, 10); O('#c8ced4', x, 109, 13, 3); R('#c8ced4', x - 18, 83, 4, 9); R('#c8ced4', x + 14, 83, 4, 9); }
			if (!v) for (const x of [16, 106]) { R('#f6f6f2', x, 34, 9, 48); for (let i = 0; i < 6; i++) R(i % 2 ? '#c8302a' : '#2f5f9a', x, 35 + i * 8, 9, 4); R('#c8ced4', x - 1, 30, 11, 5); R('#c8ced4', x - 1, 81, 11, 5); }
		},
		shoes(v, c) {
			for (const [y, k] of [[48, 0], [76, 1], [106, 2]]) { shelf(y, c); for (let i = 0; i < 4; i++) { const x = 13 + i * 28, q = ['#b8402f', '#2f5f8a', '#4a3428', '#e9dcc0', '#3f8f6a', '#d98a2a'][(i * 2 + k + v) % 6]; if (v && k === 0) { O(q, x + 10, y - 3, 12, 3); O(q, x + 10, y - 7, 7, 7); R(shade, x + 3, y - 6, 14, 2); } else { R(q, x, y - 12, 9, 10); O(q, x + 13, y - 4, 8, 4.5); R(light, x, y - 12, 2, 9); R('#f4f0e6', x, y - 2, 21, 2); } } }
		},
		bottles(v, c) {
			for (const [y, k] of [[46, 0], [76, 1], [106, 2]]) { shelf(y, c); for (let i = 0; i < 9; i++) { const x = 12 + i * 12, q = ['#3f7a4a', '#8a3a2a', '#d9a53a', '#4a6fa0', '#7a4a8a', '#e6ece8'][(i * 5 + k * 2 + v) % 6], h = k === 2 - v * 2 ? 10 : 15; R(q, x, y - h, 8, h); R(light, x, y - h, 2, h); if (h > 10) { R(q, x + 2, y - h - 6, 4, 6); R('#e9dcc0', x + 2, y - h - 7, 4, 2); } R('#f6f2e6', x, y - h * 0.6, 8, 5); } }
		},
		tools(v, c) {
			R('#c8b088', 10, 22, 108, 46); for (let y = 26; y < 68; y += 6) for (let x = 14; x < 118; x += 6) R('rgba(0, 0, 0, 0.16)', x, y, 1, 1);
			for (let i = 0; i < 4; i++) { const x = 22 + i * 27; if ((i + v) % 3 === 0) { R('#8a5a34', x, 36, 4, 28); R('#6a7078', x - 7, 30, 18, 8); } else if ((i + v) % 3 === 1) { R('#8a949c', x, 36, 5, 26); O('#8a949c', x + 2, 34, 6); O('#c8b088', x + 2, 31, 3); } else { R('#d8342a', x, 48, 7, 16); R('#aab2b8', x + 2, 30, 3, 18); } }
			shelf(108, c); for (let i = 0; i < 4; i++) { const x = 24 + i * 27; if ((i + v) % 2) { O('#24272b', x, 94, 13); O('#9aa2a8', x, 94, 6); O('#24272b', x, 94, 2); } else { const q = ['#d8342a', '#2f6fb0', '#e0a02c', '#3f8f5a'][i]; R(q, x - 10, 84, 20, 23); R('#dfe4e6', x - 10, 82, 20, 4); R(light, x - 10, 86, 3, 21); R('#f4f0e6', x - 6, 92, 12, 8); } }
		},
		phones(v, c) {
			for (const [x, y, w, h, q] of v ? [[12, 24, 50, 32, '#3a78c8'], [68, 24, 48, 32, '#e0662a']] : [[24, 22, 80, 40, '#3fa08a']]) { R('#1d2126', x, y, w, h); R(q, x + 2, y + 2, w - 4, h - 4); O('rgba(255, 255, 255, 0.5)', x + w * 0.3, y + h * 0.45, h * 0.2); g.fillStyle = 'rgba(0, 0, 0, 0.25)'; g.beginPath(); g.moveTo(x + 2, y + h - 2); g.lineTo(x + w * 0.4, y + h * 0.55); g.lineTo(x + w - 2, y + h - 2); g.fill(); }
			for (const y of [84, 109]) { shelf(y, c); for (let i = 0; i < 6; i++) { const x = 15 + i * 18; R('#1d2126', x, y - 17, 9, 16); R(['#8fd0f0', '#f4b04a', '#a8e0a0', '#f29ab0'][(i + v + (y & 1)) % 4], x + 1, y - 15, 7, 11); } }
		},
		washers(v, c) {
			R('#f4f8f8', 10, 24, 40, 20); R('#e8a03a', 13, 28, 34, 3); R('#8ab8b8', 13, 34, 26, 2); R('#8ab8b8', 13, 38, 30, 2);
			for (let i = 0; i < 3; i++) { const x = 10 + i * 37; R('#f2f5f6', x, 62, 34, 48); R(shade, x + 30, 62, 4, 48); R('#c4ccd0', x, 62, 34, 9); O('#d8342a', x + 7, 66, 2.2); R('#5a6a70', x + 14, 64, 14, 5); O('#8a949c', x + 17, 90, 13); O('#2f4a5a', x + 17, 90, 10); O(['#d8605a', '#e8c04a', '#6aa0d8'][(i + v) % 3], x + 15, 93, 6, 4); O('#f4f4f0', x + 21, 91, 4, 3); O(light, x + 13, 86, 3); }
			if (v) { R('#3f8f9a', 66, 44, 40, 16); O('#f4f4f0', 76, 44, 8, 5); O('#e8a0b0', 92, 44, 9, 6); }
		},
		lobby(v, c) {
			R('#f4efe4', 44, 20, 40, 28); R('#8fb8a0', 47, 23, 34, 22); O('#e8d8a0', 64, 32, 7);
			R(c, v ? 10 : 50, 78, 68, 32); R('#e9dcc0', v ? 8 : 48, 74, 72, 6); R(shade, v ? 10 : 50, 80, 68, 3); O('#e8c8a8', v ? 44 : 84, 58, 6); O(v ? '#4a3020' : '#8a5a2a', v ? 44 : 84, 54, 6.5, 4); R('#2a2224', v ? 41 : 81, 58, 2, 2); R('#2a2224', v ? 46 : 86, 58, 2, 2); R('#3a4a6a', v ? 35 : 75, 64, 18, 10);
			const x = v ? 100 : 24; for (let i = 0; i < 6; i++) { const t = -2.7 + i * 0.46; O(i % 2 ? '#3f8f45' : '#5aa656', x + Math.cos(t) * 11, 88 + Math.sin(t) * 20, 5, 9); } pot(x, 110, 18, '#e9e2d0');
		},
		tables(v, c) {
			for (const x of v ? [32, 96] : [64]) { R('#3a2a24', x - 1, 6, 2, 18); O('#c8462f', x, 27, 12, 6); O('#fff0b8', x, 31, 8, 3); O('rgba(255, 226, 150, 0.28)', x, 46, 26, 22); }
			R('#6a3a2a', 10, 40, 22, 17); R('#e8c87a', 12, 42, 18, 13); R('#6a3a2a', 96, 40, 22, 17); R('#7fb0c0', 98, 42, 18, 13);
			for (const x of v ? [34, 94] : [28, 66, 104]) { R(c, x - 17, 72, 5, 36); R(c, x + 12, 72, 5, 36); R('#f4f0e6', x - 13, 86, 26, 4); R('#c8462f', x - 13, 88, 26, 7); R('#3a2a24', x - 2, 95, 4, 14); O('#ffffff', x - 5, 85, 4, 1.6); R('#8fc0a0', x + 4, 78, 3, 8); O('#f4d24a', x + 5, 77, 2.4); }
		},
		counter(v, c) {
			for (let i = 0; i < 3; i++) { const x = 11 + i * 36; R('#2f3a38', x, 18, 33, 24); O(['#e0662a', '#e8c04a', '#c8462f'][(i + v) % 3], x + 9, 30, 6, 5); for (let k = 0; k < 3; k++) R('#dfe6dc', x + 19, 23 + k * 6, 10 - k * 2, 2); }
			R(c, 8, 78, 112, 32); R('#e9dcc0', 6, 74, 116, 6); R(shade, 8, 80, 112, 3); for (let i = 0; i < 7; i++) R(shade, 8 + i * 16, 83, 1, 27);
			if (v) { R('#c8ced4', 18, 52, 26, 22); R('#8a949c', 21, 56, 20, 8); R('#3a3f46', 26, 66, 10, 8); for (let i = 0; i < 4; i++) { R('#f4f0e6', 56 + i * 9, 65, 7, 9); R('#c8462f', 56 + i * 9, 68, 7, 2); } R('#3f8f6a', 100, 58, 12, 16); R('#dff0e4', 102, 60, 8, 6); }
			else { R('#cfe3ea', 14, 54, 64, 20); R('#f4f6f8', 14, 54, 64, 2); for (let i = 0; i < 5; i++) { O('#b9763a', 22 + i * 12, 69, 5, 4); O(['#f2a8bc', '#5a3422', '#f4e6c0'][i % 3], 22 + i * 12, 67, 4.4, 2.6); } R('#4a5058', 90, 58, 20, 16); R('#a8d8c0', 93, 61, 14, 6); }
			for (const x of [26, 64, 102]) { O('#c8462f', x, 97, 8, 3); R('#c8ced4', x - 1, 99, 3, 12); }
		},
	};
	KINDS.forEach((kind, k) => { for (const v of [0, 1]) {
		const [wall, low, wood] = ROOM[kind]; g.save(); g.translate((k % ACROSS) * CELL, (Math.floor(k / ACROSS) * 2 + v) * CELL); g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip();
		R(wall, 0, 0, 128, 128); R(low, 0, 62, 128, 50); R('rgba(255, 246, 214, 0.35)', 0, 0, 128, 26); R(wood, 0, 110, 128, 18); R(light, 0, 110, 128, 2);
		THINGS[kind](v, wood);
		// the glass over it: darker to the corners, the sky across it; then its frame
		R('rgba(10, 18, 30, 0.14)', 0, 0, 128, 128); R('rgba(10, 18, 30, 0.2)', 0, 0, 128, 10);
		if (!lamps) { g.fillStyle = 'rgba(215, 236, 255, 0.17)'; for (const [a, w] of [[10, 22], [40, 8]]) { g.beginPath(); g.moveTo(a, 128); g.lineTo(a + 62, 0); g.lineTo(a + 62 + w, 0); g.lineTo(a + w, 128); g.fill(); } }
		const frame = lamps ? '#000000' : '#2b2f36'; R(frame, 0, 0, 128, 5); R(frame, 0, 0, 4, 128); R(frame, 124, 0, 4, 128); R(frame, 0, 119, 128, 9); if (!lamps) { R('#5a616b', 0, 4, 128, 1); R('#5a616b', 0, 119, 128, 1); }
		g.restore();
	} });
	return cv;
}
export const windowsSheet = (doc = globalThis.document) => draw(doc, false);
export const lampSheet = (doc = globalThis.document) => draw(doc, true);
