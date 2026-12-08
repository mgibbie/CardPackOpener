// b333ps/js/landparts.js — the kinds of thing a landmark is: a church, a mill, a tower, a hall with a portico, a house,
// a monument, a bridge's arches. (Owner, 2026-12-07: "look up all the landmarks & monuments in these areas so you can
// model them correctly".) No DOM, no three.js. landmarks.js says which landmark is which kind, with its own sizes and
// colours (looked up: Plans/B333PS_LANDMARKS.md); this file knows only how each kind is put together from shapes.js.
//
// Each takes S (shapes.js's shaper, in the building's own space: x along its street, z back from it, front at -z)
// and what it is like. Sizes are metres of game world and HALF sizes where they say hx / hz, as everywhere in the game.
//   portico(S, { x, z, w, h, n, col, top, ped, deep })   a row of n columns h tall across w, an entablature, and (ped) a pediment
//   church(S, o)      nave { hx, hz, h, up } under a pitched roof (ridge front to back); tower { at: 'mid' | 'left' | 'right' |
//                     'twin' | 'none', w, h, belfry, spire, cap: 'spire' | 'flat' | 'dome' | 'pyramid' }; wall, roof, trim, top
//   mill(S, o)        hx, hz, floors; wall, roof: 'flat' | 'gable' | 'monitor'; tower { x, w, h, cap }; stack { x, z, h }; cupola
//   tiers(S, o)       a tall building in steps: tiers [{ hx, hz, h, wall, win }], then cap 'flat' | 'spire' | 'lantern' | 'pyramid' | 'mast'
//   civic(S, o)       a public building: body { hx, hz, h }, wall, roof 'flat' | 'hip' | 'gable' | 'mansard', portico, dome, cupola, wings
//   house(S, o)       hx, hz, floors, wall, roof 'gable' | 'hip' | 'gambrel' | 'mansard', chimneys, cupola, porch
//   column(S, o)      a monument: steps, a shaft h tall (round or square), and a figure on it
//   statue(S, o)      a figure (or a rider: horse) on a plinth
//   fountain(S, o)    a basin, and tiers rising from its middle
//   stack(S, x, z, h, r, colour)     a chimney stack

const GLASS = '#33475c', DARK = '#3b3f46', STONE = '#cfc8b6';

export function portico(S, { x = 0, z, w, h, n = 4, y = 0, col = '#f1efe8', top = col, ped = true, deep = 2.2, r = 0.42, steps = true, pedUp = null }) {
	if (steps) { S.paint(top); S.slab(x, y, z - deep / 2 - 0.4, w / 2 + 0.6, 0.3, deep / 2 + 0.6); }
	S.paint(col);
	for (let i = 0; i < n; i++) S.cyl(x - w / 2 + r + i * (w - 2 * r) / Math.max(1, n - 1), y + (steps ? 0.3 : 0), z - deep + r, r, h - (steps ? 0.3 : 0), 6, r * 0.85);
	S.paint(top); S.slab(x, y + h, z - deep / 2, w / 2 + 0.25, 0.7, deep / 2 + 0.15);
	if (ped) S.gable(x, y + h + 0.7, z - deep / 2, w / 2 + 0.25, deep / 2 + 0.15, pedUp || w * 0.14, { along: 'z', over: 0.2, wall: top });
}

/** A pointed or square-topped tower: a shaft with a belfry stage and its cap. -> the height of its top */
function steeple(S, { x, z, w, h, belfry = 0, spire = 0, cap = 'spire', wall, trim, top, win = null, clock = false }) {
	S.paint(wall); S.block(x, 0, z, w / 2, h, w / 2, win);
	let y = h;
	if (belfry) {
		S.paint(trim || wall); S.slab(x, y, z, w / 2 + 0.2, 0.3, w / 2 + 0.2); y += 0.3;
		S.paint(wall); S.slab(x, y, z, w / 2 - 0.25, belfry, w / 2 - 0.25);
		S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(x + dx * (w / 2 - 0.25), y + belfry * 0.2, z + dz * (w / 2 - 0.25), dx ? 0.06 : w * 0.2, belfry * 0.6, dz ? 0.06 : w * 0.2);   // (the louvres)
		y += belfry; S.paint(trim || wall); S.slab(x, y, z, w / 2, 0.25, w / 2); y += 0.25;
	}
	if (clock) { S.paint('#f4f1e4'); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.disc(x + dx * (w / 2 + 0.04), h - w * 0.75, z + dz * (w / 2 + 0.04), w * 0.3, dx, dz, 8); }
	S.paint(top || DARK);
	if (cap === 'spire') { S.cone(x, y, z, (w / 2 - 0.1) * 1.3, spire, 8); y += spire; }
	else if (cap === 'pyramid') { S.hip(x, y, z, w / 2, w / 2, spire, 0, 0.25); y += spire; }
	else if (cap === 'dome') { S.cyl(x, y, z, w * 0.42, spire * 0.25, 8); S.dome(x, y + spire * 0.25, z, w * 0.45, spire * 0.75, 8, 3); y += spire; }
	else if (cap === 'flat') { S.paint(trim || wall); for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.slab(x + dx * (w / 2 - 0.3), y, z + dz * (w / 2 - 0.3), 0.3, spire || 1, 0.3); y += spire || 1; }   // (pinnacles at its corners)
	return y;
}

export function church(S, o) {
	const { nave, tower = { at: 'mid' }, wall, roof = DARK, trim = wall, top = roof, glass = '#3d4f7a', rose = false, apse = false, transept = 0 } = o;
	const { hx, hz, h, up = hx * 0.9 } = nave, tw = tower.w || hx * 0.7;
	S.paint(wall); S.slab(0, 0, 0, hx, h, hz);
	// (tall windows down each side, and the door and the window over it in the front)
	S.paint(glass); const n = Math.max(2, Math.round(hz * 2 / 4.2));
	for (let i = 0; i < n; i++) for (const sx of [-1, 1]) S.slab(sx * hx, h * 0.25, -hz + (i + 0.5) * hz * 2 / n, 0.06, h * 0.55, 0.55);
	S.paint(roof); S.gable(0, h, 0, hx, hz, up, { along: 'z', over: 0.4, wall });
	if (transept) { S.paint(wall); S.slab(0, 0, hz * 0.35, hx + transept, h, hx * 0.6); S.paint(roof); S.gable(0, h, hz * 0.35, hx + transept, hx * 0.6, up * 0.8, { along: 'x', over: 0.4, wall }); }
	if (apse) { S.paint(wall); S.cyl(0, 0, hz, hx * 0.6, h * 0.8, 8); S.paint(roof); S.cone(0, h * 0.8, hz, hx * 0.66, up * 0.6, 8); }
	const front = -hz;
	if (rose) { S.paint(glass); S.disc(0, h * 0.78, front - 0.05, Math.min(1.6, hx * 0.35)); }
	S.paint(o.door || '#5a3a28');
	if (tower.at === 'none') { S.slab(0, 0, front - 0.06, 0.9, 2.6, 0.06); return h + up; }
	const tall = { ...tower, w: tw, wall: tower.wall || wall, trim, top };
	let y = 0;
	if (tower.at === 'twin') { for (const sx of [-1, 1]) y = steeple(S, { ...tall, x: sx * (hx - tw / 2 + 0.3), z: front + tw / 2 - 0.6 }); S.paint(o.door || '#5a3a28'); S.slab(0, 0, front - 0.06, 1.1, 3, 0.06); }
	else { const x = tower.at === 'left' ? -(hx - tw / 2 + 0.2) : tower.at === 'right' ? hx - tw / 2 + 0.2 : 0, z = front + (tower.at === 'mid' ? tw / 2 - (tower.out == null ? 1.2 : tower.out) : tw / 2 - 0.5); y = steeple(S, { ...tall, x, z }); S.paint(o.door || '#5a3a28'); S.slab(x, 0, z - tw / 2 - 0.06, Math.min(0.9, tw * 0.3), 2.6, 0.06); }
	return y;
}

export function stack(S, x, z, h, r = 1.1, colour = '#9a4b35') { S.paint(colour); S.cyl(x, 0, z, r, h, 8, r * 0.62); S.paint(DARK); S.cyl(x, h, z, r * 0.7, 0.4, 8); }

export function mill(S, o) {
	const { hx, hz, floors = 4, floor = 3.3, wall = '#9a4b35', roof = 'flat', roofCol = DARK, trim = '#d8d2c4', tower = null, stack: st = null, cupola = null, win = { bay: 2.6, floor } } = o, h = floors * floor;
	S.paint(wall); S.block(0, 0, 0, hx, h, hz, win);
	if (roof === 'gable') { S.paint(roofCol); S.gable(0, h, 0, hx, hz, o.up || hz * 0.45, { along: 'x', over: 0.3, wall }); }
	else if (roof === 'monitor') { S.paint(roofCol); S.gable(0, h, 0, hx, hz, hz * 0.22, { along: 'x', over: 0.3, wall }); S.paint(wall); S.slab(0, h + hz * 0.1, 0, hx * 0.9, 1.1, hz * 0.4); S.paint(roofCol); S.gable(0, h + hz * 0.1 + 1.1, 0, hx * 0.9, hz * 0.4, hz * 0.12, { along: 'x', over: 0.2, wall }); }
	else { S.paint(trim); S.slab(0, h, 0, hx + 0.2, 0.35, hz + 0.2); S.paint(roofCol); S.slab(0, h + 0.35, 0, hx - 0.3, 0.15, hz - 0.3); }
	if (tower) { const w = tower.w || 5, th = h + (tower.h || 5), x = tower.x == null ? 0 : tower.x, z = -hz - w / 2 + 0.8; S.paint(tower.wall || wall); S.block(x, 0, z, w / 2, th, w / 2, { bay: w, floor }); S.paint(tower.top || roofCol); if (tower.cap === 'flat') { S.paint(trim); S.slab(x, th, z, w / 2 + 0.25, 0.5, w / 2 + 0.25); } else S.hip(x, th, z, w / 2, w / 2, tower.up || w * 0.7, 0, 0.3); }
	if (cupola) { const x = cupola.x == null ? 0 : cupola.x, y = h + (roof === 'gable' ? (o.up || hz * 0.45) * 0.85 : 0.4), w = cupola.w || 1.6; S.paint(cupola.wall || trim); S.slab(x, y, 0, w / 2, cupola.h || 2, w / 2); S.paint(DARK); S.slab(x, y + (cupola.h || 2) * 0.35, 0, w / 2 + 0.03, (cupola.h || 2) * 0.4, w * 0.3); S.paint(cupola.top || roofCol); S.hip(x, y + (cupola.h || 2), 0, w / 2, w / 2, w * 0.7, 0, 0.2); }
	if (st) stack(S, st.x, st.z, st.h, st.r || 1.2, st.colour || wall);
	return h;
}

export function tiers(S, o) {
	let y = o.y || 0, last = null;
	for (const t of o.tiers) {
		const x = t.x || 0, z = t.z || 0;
		S.paint(t.wall || o.wall);
		if (t.hx1 != null) S.taper(x, y, z, t.hx, t.hz, t.h, t.hx1, t.hz1, t.win === false ? null : t.win || o.win || true);
		else S.block(x, y, z, t.hx, t.h, t.hz, t.win === false ? null : t.win || o.win || true);
		if (t.band) { S.paint(t.band); S.slab(x, y + t.h, z, t.hx + 0.15, 0.3, t.hz + 0.15); }
		if (!t.side) { y += t.h; last = t; }
	}
	const x = last.x || 0, z = last.z || 0, hx = last.hx1 == null ? last.hx : last.hx1, hz = last.hz1 == null ? last.hz : last.hz1, c = o.cap || 'flat', ch = o.capH || 4;
	S.paint(o.top || DARK);
	if (c === 'spire') { S.cone(x, y, z, Math.min(hx, hz) * 0.9, ch, 8); y += ch; }
	else if (c === 'pyramid') { S.hip(x, y, z, hx, hz, ch, 0, 0); y += ch; }
	else if (c === 'lantern') { S.paint(o.wall); S.cyl(x, y, z, Math.min(hx, hz) * 0.7, ch * 0.6, 8); S.paint(o.top || '#3fae6a'); S.dome(x, y + ch * 0.6, z, Math.min(hx, hz) * 0.5, ch * 0.4, 8, 3); y += ch; }
	else if (c === 'mast') { S.slab(x, y, z, hx * 0.5, 1.2, hz * 0.5); S.paint('#d8dce2'); S.cyl(x, y + 1.2, z, 0.25, ch, 5, 0.08); y += ch + 1.2; }
	else { S.slab(x, y, z, hx + 0.15, 0.4, hz + 0.15); if (o.plant) { S.paint('#7b8087'); S.slab(x, y + 0.4, z, hx * 0.5, 1.6, hz * 0.5); } y += 0.4; }
	return y;
}

export function civic(S, o) {
	const { body, wall, roof = 'flat', roofCol = DARK, trim = STONE, win = true, wings = null, dome = null, cupola = null, door = '#4a4038' } = o, { hx, hz, h } = body;
	if (o.base) { S.paint(o.base); S.slab(0, 0, 0, hx + 0.3, 0.9, hz + 0.3); }
	S.paint(wall); S.block(0, 0, 0, hx, h, hz, win);
	if (wings) for (const sx of [-1, 1]) { S.paint(wings.wall || wall); S.block(sx * (hx + wings.hx), 0, wings.z || 0, wings.hx, wings.h, wings.hz, win); S.paint(roofCol); if (wings.roof === 'hip') S.hip(sx * (hx + wings.hx), wings.h, wings.z || 0, wings.hx, wings.hz, wings.up || 2, 0.5); else { S.paint(trim); S.slab(sx * (hx + wings.hx), wings.h, wings.z || 0, wings.hx + 0.2, 0.35, wings.hz + 0.2); } }
	let top = h;
	if (roof === 'hip') { S.paint(roofCol); S.hip(0, h, 0, hx, hz, o.up || hz * 0.5, 0.6); top += o.up || hz * 0.5; }
	else if (roof === 'gable') { S.paint(roofCol); S.gable(0, h, 0, hx, hz, o.up || hz * 0.5, { along: 'x', wall }); top += o.up || hz * 0.5; }
	else if (roof === 'mansard') { const up = o.up || 2.6; S.paint(roofCol); S.taper(0, h, 0, hx + 0.2, hz + 0.2, up, hx - 0.9, hz - 0.9); top += up; }
	else { S.paint(trim); S.slab(0, h, 0, hx + 0.25, 0.4, hz + 0.25); top += 0.4; }
	if (o.portico) portico(S, { z: -hz, w: Math.min(hx * 1.2, 14), h: Math.min(h, 7), col: trim, ...o.portico });
	else { S.paint(door); S.slab(0, 0, -hz - 0.06, 1, 2.6, 0.06); }
	if (dome) { const r = dome.r, y = (roof === 'flat' ? h + 0.4 : h + (dome.sink == null ? 0.6 : dome.sink)), z = dome.z || 0; S.paint(dome.drum || trim); S.cyl(0, y, z, r * 1.02, dome.drumH || r * 0.7, 12); S.paint(dome.col || '#7fa39a'); S.dome(0, y + (dome.drumH || r * 0.7), z, r, dome.h || r, 12, 4); top = y + (dome.drumH || r * 0.7) + (dome.h || r); if (dome.lantern) { S.paint(dome.drum || trim); S.cyl(0, top - 0.1, z, r * 0.18, dome.lantern, 6); S.paint(dome.col || '#7fa39a'); S.cone(0, top - 0.1 + dome.lantern, z, r * 0.22, dome.lantern * 0.6, 6); top += dome.lantern * 1.6; } }
	if (cupola) { const w = cupola.w || 2.4, ch = cupola.h || 3, y = top - (roof === 'flat' ? 0 : 0.5), x = cupola.x || 0; S.paint(cupola.wall || '#f1efe8'); S.slab(x, y, 0, w / 2, ch, w / 2); S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(x + dx * w / 2, y + ch * 0.25, dz * w / 2, dx ? 0.05 : w * 0.25, ch * 0.5, dz ? 0.05 : w * 0.25); S.paint(cupola.top || roofCol); if (cupola.cap === 'dome') S.dome(x, y + ch, 0, w * 0.55, w * 0.6, 8, 3); else S.cone(x, y + ch, 0, w * 0.75, cupola.spire || w, 8); top = y + ch + (cupola.spire || w); }
	return top;
}

export function house(S, o) {
	const { hx, hz, floors = 2, wall, roof = 'gable', roofCol = DARK, trim = '#f1efe8', chimneys = 1, chimney = '#8c4a3a', along = 'x', door = '#2f3a2c', shutters = null } = o, h = floors * 3;
	S.paint(wall); S.block(0, 0, 0, hx, h, hz, { bay: o.bay || 2.6, floor: 3 });
	const up = o.up || (along === 'x' ? hz : hx) * (roof === 'gambrel' ? 0.95 : 0.7);
	S.paint(roofCol);
	if (roof === 'hip') S.hip(0, h, 0, hx, hz, up * 0.8, 0.6);
	else if (roof === 'mansard') S.taper(0, h, 0, hx + 0.2, hz + 0.2, 2.4, hx - 0.8, hz - 0.8);
	else if (roof === 'gambrel') { const a = along === 'x'; S.taper(0, h, 0, hx + 0.25, hz + 0.25, up * 0.6, a ? hx + 0.25 : hx * 0.55, a ? hz * 0.55 : hz + 0.25); S.gable(0, h + up * 0.6, 0, a ? hx : hx * 0.55, a ? hz * 0.55 : hz, up * 0.4, { along, over: 0.25, wall }); }
	else S.gable(0, h, 0, hx, hz, up, { along, wall });
	S.paint(chimney); const cy = h + (roof === 'mansard' ? 2.4 : up * 0.55);
	if (chimneys === 1) S.slab(0, h, 0, 0.55, cy - h + 1.5, 0.55); else if (chimneys > 1) for (const s of [-1, 1]) S.slab(along === 'x' ? s * hx * 0.6 : 0, h, along === 'x' ? 0 : s * hz * 0.6, 0.45, cy - h + 1.4, 0.45);
	S.paint(trim); S.slab(0, 0, -hz - 0.1, 0.95, 2.7, 0.1); S.paint(door); S.slab(0, 0, -hz - 0.16, 0.6, 2.2, 0.06);
	if (shutters) { S.paint(shutters); }
	if (o.porch) portico(S, { z: -hz, w: o.porch.w || hx * 1.2, h: o.porch.h || 3, n: o.porch.n || 4, col: trim, ped: !!o.porch.ped, deep: 2, r: 0.2, steps: false });
	if (o.cupola) { S.paint(trim); S.slab(0, h + up * 0.8, 0, 1, 1.6, 1); S.paint(roofCol); S.hip(0, h + up * 0.8 + 1.6, 0, 1, 1, 0.9, 0, 0.2); }
	return h + up;
}

export function column(S, o) {
	const { h, r = 0.7, base = 2.2, stone = STONE, figure = '#6f7f72', sides = 10, figH = 2.6, steps = 2 } = o;
	S.paint(stone); let y = 0;
	for (let i = 0; i < steps; i++) { const w = base + (steps - i) * 0.6; S.slab(0, y, 0, w, 0.35, w); y += 0.35; }
	S.slab(0, y, 0, base * 0.7, base * 0.9, base * 0.7); y += base * 0.9; S.slab(0, y, 0, base * 0.8, 0.25, base * 0.8); y += 0.25;
	if (sides <= 4) S.taper(0, y, 0, r, r, h, r * (o.taper || 0.7), r * (o.taper || 0.7)); else S.cyl(0, y, 0, r, h, sides, r * (o.taper || 0.82));
	y += h;
	if (o.point) { S.hip(0, y, 0, r * (o.taper || 0.7), r * (o.taper || 0.7), r * 1.4, 0, 0); return y + r * 1.4; }
	S.slab(0, y, 0, r * 1.25, 0.3, r * 1.25); y += 0.3;
	if (figH) { S.figure(0, y, 0, figH, figure); y += figH; }
	return y;
}

export function statue(S, o) {
	const { plinth = [1.2, 2.2, 1.2], stone = STONE, figure = '#5f7a6c', figH = 2.8, horse = false, steps = 1 } = o;
	S.paint(stone); let y = 0;
	for (let i = 0; i < steps; i++) { S.slab(0, y, 0, plinth[0] + 0.5 * (steps - i), 0.3, plinth[2] + 0.5 * (steps - i)); y += 0.3; }
	S.slab(0, y, 0, plinth[0], plinth[1], plinth[2]); y += plinth[1]; S.slab(0, y, 0, plinth[0] + 0.12, 0.18, plinth[2] + 0.12); y += 0.18;
	if (horse) {   // a rider: the horse's body along x, four legs, a neck and head, the man on its back
		S.paint(figure); const u = figH / 3;
		for (const [lx, lz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.slab(lx * u * 0.75, y, lz * u * 0.22, u * 0.1, u * 1.1, u * 0.1);
		S.slab(0, y + u * 1.1, 0, u * 1.05, u * 0.7, u * 0.33); S.beam([u * 0.9, y + u * 1.6, 0], [u * 1.45, y + u * 2.4, 0], u * 0.3, u * 0.45); S.slab(u * 1.6, y + u * 2.25, 0, u * 0.3, u * 0.3, u * 0.16);
		S.slab(-u * 0.05, y + u * 1.8, 0, u * 0.3, u * 1.0, u * 0.3); S.slab(-u * 0.05, y + u * 2.8, 0, u * 0.2, u * 0.4, u * 0.2);
		return y + u * 3.2;
	}
	S.figure(0, y, 0, figH, figure); return y + figH;
}

export function fountain(S, o) {
	const { r = 4, stone = STONE, water = '#6fb3d9', levels = 2, figure = null } = o;
	S.paint(stone); S.cyl(0, 0, 0, r, 0.7, 12); S.paint(water); S.cyl(0, 0.7, 0, r - 0.35, 0.05, 12);
	let y = 0.7, rr = r * 0.22;
	for (let i = 0; i < levels; i++) { S.paint(stone); S.cyl(0, y, 0, rr, 1.3, 8, rr * 0.7); y += 1.3; S.cyl(0, y, 0, r * (0.5 - i * 0.16), 0.25, 10, r * (0.56 - i * 0.16)); S.paint(water); S.cyl(0, y + 0.25, 0, r * (0.5 - i * 0.16), 0.04, 10); y += 0.25; rr *= 0.8; }
	if (figure) { S.figure(0, y, 0, 1.8, figure); y += 1.8; }
	return y;
}

export { GLASS, DARK, STONE };
