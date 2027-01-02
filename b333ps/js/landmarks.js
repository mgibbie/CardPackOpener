// b333ps/js/landmarks.js — the landmarks and monuments of the three regions, each modelled after the real one. (Owner,
// 2026-12-07: "I want the buildings to look closer to truth ... look up all the landmarks & monuments in these areas so
// you can model them correctly".) No DOM, no three.js. What each really looks like, and where that was read, is in
// Plans/B333PS_LANDMARKS.md; where each stands is the road tool's list (tools/b333ps_landmarks.mjs), which names a model
// here by its id. shapes.js has the shapes and landparts.js the kinds of building; this file is the particular ones.
//
//   MODELS[id] { size [hx, hy, hz], top, draw(S), over? }
//       size   the half sizes of the block it stands in: what a car hits, what throws its shadow, what nothing else is
//              built on (hy: half the height of its bulk, not of its spire)
//       top    how high its highest point is (its name floats over that)
//       shrink how much smaller on the ground it is drawn than its numbers say (downtown Providence has little room)
//       over   a road or the river runs under or through it (a bridge, an arch): buildings may stand near it
//       span   a bridge: the city's plan moves it to the middle of its water and tells it how wide that is (draw's b.span:
//              half the water's width along it; b.road: how wide its road is), so it reaches from bank to bank
//       draw   S: shapes.js's shaper, in its own space (x along its street, z back from it, its front at -z)
//   modelOf(b) -> the model of a building or a prop the city's plan made from a landmark (b.model), or null
// The map is the real one at 0.42 of its size, but a car is a car: so a landmark is drawn at about half its real
// footprint and about six tenths of its real height. What is kept true is its shape, its colours and what it is known by.
import { shaper } from './shapes.js';
import { portico, church, mill, tiers, civic, house, column, statue, fountain, stack, DARK } from './landparts.js';

const MARBLE = '#eef0ee', LIME = '#d6ccb0', GRANITE = '#b9b7b0', BRICK = '#9a4b35', BROWN = '#7a5a48', BUFF = '#cdb383', COPPER = '#6fa392', SLATE = '#4a4d52', WHITE = '#f4f2ea', GOLD = '#d8b64a', BRONZE = '#5f7a6c', STEEL = '#8d99a3', GLASS = '#5d7f99', CONCRETE = '#c9c7bf';

/** A road bridge, seen from the road that runs over it (the road is the map's): its parapets either side, the heads of
 * its piers or the crowns of its arches outside them, its lamps. b.span: half the water it crosses, b.road: how wide
 * its road is (citymap.js; without them, as long and as wide as o says). -> { L, hw }: half its length and half its width */
function roadBridge(S, b, o) {
	const L = Math.max(o.L0, (b && b.span) || 0), hw = b && b.road ? b.road / 2 + 0.5 : o.hw0 || 6, low = o.low || 1;
	for (const sz of [-1, 1]) {
		const z = sz * hw;
		S.paint(o.stone).slab(0, 0, z, L, low, 0.3); S.paint(o.cap).slab(0, low, z, L, 0.14, 0.4);
		if (o.rail) { S.paint(o.rail).slab(0, low + 0.5, z, L, 0.06, 0.05); for (let i = 0; i <= 8; i++) S.slab(-L + i * L / 4, low + 0.14, z, 0.06, 0.4, 0.06); }
		if (o.arches) { const w = 2 * L / o.arches; S.paint(o.stone); for (let i = 0; i <= o.arches; i++) S.slab(-L + i * w, 0, z + sz * 0.45, 0.7, low + 0.5, 0.5); S.paint(DARK); for (let i = 0; i < o.arches; i++) S.arc(-L + (i + 0.5) * w, 0.05, z + sz * 0.5, w * 0.78, Math.min(0.9, low), 0.4, 0.12, { n: 4 }); }
		if (o.piers) { S.paint(o.stone); for (let i = 0; i < o.piers; i++) S.slab(-L + (i + 0.5) * 2 * L / o.piers, 0, z + sz * 0.7, 0.9, 0.7, 0.5); }
		if (o.lamps) for (let i = 0; i < o.lamps; i++) { const x = -L + (i + 0.5) * 2 * L / o.lamps; if ((i % 2 ? 1 : -1) !== sz && o.lamps > 2) continue; S.paint(o.lamp || '#2f3338').cyl(x, low, z, 0.1, 3.3, 5).beam([x, low + 3.2, z], [x, low + 3.5, z - sz * 0.9], 0.08); S.paint('#f4ecc8').slab(x, low + 3.3, z - sz * 0.9, 0.22, 0.16, 0.22); }
	}
	return { L, hw };
}

export const MODELS = {
	// ================================================================ Pawtucket
	// Old Slater Mill, 1793: the first water-powered cotton mill in America. Yellow clapboard, two and a half storeys
	// under a pitched roof with a trapdoor monitor along it, and a white belfry cupola at the street end
	slatermill: { size: [14, 4, 4.6], top: 15, draw(S) {
		mill(S, { hx: 14, hz: 4.6, floors: 2, floor: 3.1, wall: '#e3bf4f', roof: 'gable', up: 3.6, roofCol: '#5a4a3c', win: { bay: 2.3, floor: 3.1 } });
		S.paint('#e3bf4f').slab(-2, 7.4, -1.6, 9, 1, 0.5); S.paint('#5a4a3c').slab(-2, 8.4, -1.5, 9.2, 0.15, 0.9);   // (the monitor: a strip of windows let into the roof)
		S.paint(WHITE).slab(-11.5, 9.3, 0, 1.1, 2.2, 1.1); S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(-11.5 + dx * 1.1, 9.7, dz * 1.1, dx ? 0.05 : 0.55, 1.3, dz ? 0.05 : 0.55);
		S.paint('#5a4a3c').dome(-11.5, 11.5, 0, 1.3, 1.4, 8, 2); S.paint(GOLD).slab(-11.5, 12.9, 0, 0.08, 1.4, 0.08);
		S.paint(WHITE).slab(4, 0, -4.7, 0.9, 2.5, 0.1); S.paint('#3d2f25').slab(4, 0, -4.76, 0.6, 2.1, 0.06);
	} },
	// Wilkinson Mill, 1810: grey fieldstone, three and a half storeys, a pitched roof with a long clerestory
	wilkinson: { size: [10, 6, 5.5], top: 16, draw(S) {
		mill(S, { hx: 10, hz: 5.5, floors: 3, floor: 3.4, wall: '#8f8a80', roof: 'monitor', roofCol: '#4a4d52', win: { bay: 2.6, floor: 3.4 } });
		S.paint('#a4553d').block(-11.4, 0, 0, 1.6, 13, 1.8, { bay: 3.2, floor: 3.4 }); S.paint(WHITE).slab(-11.4, 13, 0, 1.3, 2, 1.3); S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0]]) S.slab(-11.4 + dx * 1.3, 13.4, dz * 1.3, dx ? 0.05 : 0.7, 1.2, dz ? 0.05 : 0.7); S.paint('#4a4d52').hip(-11.4, 15, 0, 1.3, 1.3, 1.6, 0, 0.2);
	} },
	// Sylvanus Brown House, 1758: a small gambrel-roofed house, brown shingle, a big middle chimney
	sylvanus: { size: [4.6, 3, 3.6], top: 8, draw(S) { house(S, { hx: 4.6, hz: 3.6, floors: 1, wall: '#6b4a36', roof: 'gambrel', roofCol: '#4a3a30', trim: '#e9e2cf', chimneys: 1, bay: 2.2 }); } },
	// Pawtucket City Hall, 1935: Art Deco in buff brick and limestone. A tall square tower stepping in at the top, over a
	// long low body with a wing each side (the police on one, the fire station on the other)
	pawtcityhall: { size: [20, 6, 8], top: 44, draw(S) {
		S.paint(BUFF).block(0, 0, 1, 14, 9.6, 6.4, { bay: 2.6, floor: 3.2 }); S.paint('#4f8a6a').gable(0, 9.6, 1, 14, 6.4, 3, { along: 'x', over: 0.2, wall: BUFF });   // (the wings' green tile roofs)
		for (const sx of [-1, 1]) { S.paint(BUFF).block(sx * 17.5, 0, 1, 3.5, 6.6, 6, { bay: 2.4, floor: 3.3 }); S.paint(LIME).slab(sx * 17.5, 6.6, 1, 3.7, 0.4, 6.2); S.paint('#3b3226'); for (const dx of [-1.6, 1.6]) S.slab(sx * 17.5 + dx, 0, -5.05, 1.2, 3.4, 0.06); }   // (the fire station at one end, the police at the other)
		S.paint(LIME).block(0, 0, -2, 5.6, 13, 5.8, { bay: 3.6, floor: 4.3 }).slab(0, 13, -2, 5.8, 0.4, 6); S.paint('#3b3226').slab(0, 0, -7.86, 1.4, 4.2, 0.06);
		tiers(S, { y: 13.4, wall: BUFF, win: { bay: 2.2, floor: 4.4 }, tiers: [{ hx: 3.6, hz: 3.6, h: 17, z: -2 }, { hx: 3.1, hz: 3.1, h: 5, z: -2, band: LIME }, { hx: 2.4, hz: 2.4, h: 3.5, z: -2 }], cap: 'pyramid', capH: 3, top: '#7d8f86' });
		S.paint(STEEL).slab(0, 42.3, -2, 0.08, 1.6, 0.08);
	} },
	// The Deborah Cook Sayles Public Library, 1902: white granite, a Greek temple front of four Ionic columns
	sayleslibrary: { size: [10, 4, 7], top: 11, draw(S) {
		civic(S, { body: { hx: 10, hz: 7, h: 7 }, wall: '#dcdad2', trim: '#ecebe4', base: '#c9c7bf', win: { bay: 3.4, floor: 6 }, roof: 'hip', up: 2.2, roofCol: '#6f8a80', portico: { n: 4, w: 8.5, h: 6.6, deep: 2.6, r: 0.5 } });
	} },
	// The old Post Office, 1897 (now part of the library): Beaux-Arts in red brick and granite, wedge-shaped, with a
	// domed tower at its point on the corner
	oldpostoffice: { size: [8, 4.5, 8], top: 17, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 8, 8, 8, { bay: 3, floor: 8 }); S.paint('#ece6d6').slab(0, 8, 0, 8.3, 0.5, 8.3);
		S.paint('#a4553d').cyl(-6.5, 0, -6.5, 3.6, 9.4, 10, 3.6, { bay: 2.2, floor: 9.4 }); S.paint('#ece6d6').cyl(-6.5, 9.4, -6.5, 3.9, 0.4, 10);
		S.paint(COPPER).dome(-6.5, 9.8, -6.5, 3.6, 4.4, 10, 3); S.cyl(-6.5, 14, -6.5, 0.5, 1.2, 6).cone(-6.5, 15.2, -6.5, 0.6, 1.2, 6);
	} },
	// The Pawtucket Armory, 1895: a red-brick castle. Round towers at the corners of its head house, battlements, and the
	// long drill shed behind
	pawtarmory: { size: [11, 6, 15], top: 20, draw(S) {
		S.paint('#8a4636').block(0, 0, -9, 9, 11, 5, { bay: 3, floor: 3.6 });
		S.paint('#8a4636').block(0, 0, 4.5, 10.5, 8, 9.5, { bay: 3.6, floor: 8 }); S.paint('#4d4a48').gable(0, 8, 4.5, 10.5, 9.5, 4.5, { along: 'z', wall: '#8a4636' });
		for (const sx of [-1, 1]) { S.paint('#8a4636').cyl(sx * 9, 0, -14, 2.6, 15, 10, 2.6, { bay: 2, floor: 3.6 }); S.paint('#7a3c2e'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; S.slab(sx * 9 + Math.sin(a) * 2.5, 15, -14 + Math.cos(a) * 2.5, 0.42, 1, 0.42); } }
		S.paint('#8a4636').block(0, 0, -14.4, 3, 17, 1.6, { bay: 3, floor: 4 }); S.paint('#7a3c2e'); for (const dx of [-2.4, -0.8, 0.8, 2.4]) S.slab(dx, 17, -14.4, 0.45, 1, 1.6);
		for (const dx of [-7, -5, -3, 3, 5, 7]) S.slab(dx, 11, -9, 0.5, 0.9, 5);
		S.paint('#2f2a26').slab(0, 0, -16.05, 1.6, 4, 0.08);
	} },
	// Tolman High School, 1926: Colonial Revival in red brick and limestone, three and a half storeys, laid out as an H
	tolman: { size: [18, 7, 9], top: 16, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 12, 13.5, 5, { bay: 2.6, floor: 3.4 }); for (const sx of [-1, 1]) S.block(sx * 15, 0, 0, 3.4, 13.5, 9, { bay: 2.6, floor: 3.4 });
		S.paint('#e9e4d6').slab(0, 13.5, 0, 12.2, 0.45, 5.2).slab(0, 0, -5.1, 12, 1.2, 0.1); for (const sx of [-1, 1]) S.slab(sx * 15, 13.5, 0, 3.6, 0.45, 9.2);
		portico(S, { z: -5, w: 8, h: 9, n: 4, col: '#e9e4d6', deep: 1.8, r: 0.4, pedUp: 1.5 });
	} },
	// Shea High School, 1939: Art Deco, three storeys of yellow brick under a flat roof, trimmed in green glazed tile
	shea: { size: [20, 6, 7], top: 15, draw(S) {
		S.paint('#d8bf7a').block(0, 0, 0.6, 20, 11, 6.4, { bay: 2.5, floor: 3.6 }).block(0, 0, -6.2, 4.4, 13.6, 1, { bay: 2.2, floor: 4.4 });
		S.paint('#4f8a6a').slab(0, 11, 0.6, 20.15, 0.35, 6.55).slab(0, 13.6, -6.2, 4.55, 0.4, 1.15).slab(-3.2, 0, -7.25, 0.3, 13.6, 0.08).slab(3.2, 0, -7.25, 0.3, 13.6, 0.08); S.paint('#3b3226').slab(0, 0, -7.25, 1.6, 3.4, 0.06);
		S.paint('#c9c2b0').slab(0, 0, -8, 5, 0.5, 0.8);
	} },
	// St. Raphael Academy: the white Walcott-Goff house of 1814 (five bays, a monitor on its hipped roof) and the brick
	// school built on to it
	straphael: { size: [13, 5, 7], top: 12.6, draw(S) {
		S.paint('#f2efe6').block(-6, 0, -1, 6.5, 7, 5, { bay: 2.6, floor: 3.5 }); S.paint('#5a5d62').hip(-6, 7, -1, 6.5, 5, 2.2, 0.8, 0.3); S.paint('#f2efe6').block(-6, 9, -1, 3.2, 1.4, 2, { bay: 1.6, floor: 1.4 }); S.paint('#5a5d62').hip(-6, 10.4, -1, 3.2, 2, 1, 0.6, 0.2);
		S.paint('#9c5540'); for (const x of [-12.52, 0.52]) S.slab(x, 0, -1, 0.06, 7, 5); S.paint('#2f3a2c').slab(-6, 0, -6.05, 0.7, 2.5, 0.05);
		S.paint('#a4553d').block(6, 0, 1, 6.5, 10.5, 6, { bay: 2.6, floor: 3.5 }); S.paint('#e9e4d6').slab(6, 10.5, 1, 6.7, 0.4, 6.2);
	} },
	// Memorial Hospital (shut since 2018, and empty): the flat-roofed brick block of the 1960s in front, and behind it
	// one of the 1907 ward pavilions in pink stucco under a red tile roof
	memorialhospital: { size: [20, 8, 11], top: 19.4, draw(S) {
		S.paint('#b0745a').block(0, 0, -4, 20, 17, 5, { bay: 2.4, floor: 3.4 }).block(-13, 0, 5, 5, 12, 5.5, { bay: 2.4, floor: 3.4 }); S.paint('#c9c7bf').slab(0, 17, -4, 20.2, 0.4, 5.2).slab(-13, 12, 5, 5.2, 0.4, 5.7).slab(0, 17.4, -4, 3, 2, 2.5).slab(0, 0, -9.3, 4, 3.6, 0.4);
		S.paint('#e3b9a8').block(7, 0, 6, 11, 7.6, 4, { bay: 2.6, floor: 3.8 }); S.paint('#a8502f').hip(7, 7.6, 6, 11, 4, 2.8, 0.7, 0.4);
		S.paint('#6b7079'); for (const x of [-15, -9, 9, 15]) S.slab(x, 0.6, -9.02, 1.1, 2, 0.04);   // (the ground floor's windows, boarded)
	} },
	// Pawtucket/Central Falls station, 2023: two platforms in the railway cutting under their canopies, a glass footbridge
	// across between its two lift towers
	pawtstation: { size: [22, 4, 8], top: 11.4, draw(S) {
		S.paint('#9a968c'); for (const sz of [-1, 1]) { S.slab(0, 0, sz * 5.2, 22, 0.9, 1.6); S.paint('#c9ced4'); for (const x of [-15, -5, 5, 15]) S.cyl(x, 0.9, sz * 5.6, 0.12, 3, 4); S.slab(0, 3.9, sz * 5.4, 19, 0.18, 1.5); S.paint('#9a968c'); }
		S.paint('#4a4038').slab(0, 0, 0, 22, 0.25, 3.2); S.paint('#8d99a3'); for (const z of [-2.2, -0.9, 0.9, 2.2]) S.slab(0, 0.25, z, 22, 0.1, 0.06);
		for (const sz of [-1, 1]) { S.paint('#b9785c').block(-9, 0, sz * 6.8, 2, 9.6, 1.4, { bay: 4, floor: 9.6 }); S.paint('#d6d2c6').slab(-9, 9.6, sz * 6.8, 2.2, 0.4, 1.6); }
		S.paint('#8fb5c9').block(-9, 6, 0, 1.5, 3, 5.6, { bay: 1.4, floor: 3 }); S.paint('#d6d2c6').slab(-9, 9, 0, 1.7, 0.3, 5.6).slab(-9, 5.7, 0, 1.7, 0.3, 5.6);
	} },
	// The McCoy Stadium site: the ballpark came down in the spring of 2025, and the new Pawtucket High School is going
	// up on it (due 2028 or 2029). A steel frame part clad in brick, a tower crane, site fence
	schoolworks: { size: [22, 6, 14], top: 31, draw(S) {
		S.paint('#8f6f55').slab(0, 0, 0, 22, 0.12, 14); S.paint('#a65a44').block(-9, 0.12, 2, 10, 11, 7, { bay: 2.8, floor: 3.6 }); S.paint('#d6d2c6').slab(-9, 11.1, 2, 10.2, 0.3, 7.2);
		S.paint('#b3482e'); for (const x of [3, 9, 15]) for (const z of [-4, 2, 8]) S.beam([x, 0.1, z], [x, 11, z], 0.34); for (const y of [3.8, 7.4, 11]) { for (const z of [-4, 2, 8]) S.beam([1, y, z], [15, y, z], 0.3); for (const x of [3, 9, 15]) S.beam([x, y, -4], [x, y, 8], 0.3); }
		S.paint('#e8a23a').beam([18, 0, -9], [18, 28, -9], 0.9).beam([8, 28.4, -9], [26, 28.4, -9], 0.8, 0.8).beam([18, 28.4, -9], [18, 30.8, -9], 0.5).beam([18, 30.6, -9], [9, 28.8, -9], 0.12).beam([18, 30.6, -9], [25, 28.8, -9], 0.12); S.paint('#6b7079').slab(24.5, 26.6, -9, 1.2, 1.4, 0.7); S.paint('#3b3f46').beam([10, 28, -9], [10, 16, -9], 0.06);
		S.paint('#2e6fb0'); for (const [x, z, hx, hz] of [[0, -13.9, 22, 0.05], [0, 13.9, 22, 0.05], [-21.9, 0, 0.05, 14], [21.9, 0, 0.05, 14]]) S.slab(x, 0.12, z, hx, 1.9, hz);
	} },
	// The Division Street Bridge, 1877: nine arches of grey granite over the Seekonk (its road is the map's: these are its
	// parapets and the tops of its piers)
	divisionbridge: { size: [30, 1, 6.5], top: 2.4, over: true, span: true, draw(S) {
		for (const sz of [-1, 1]) { S.paint('#a9a59b').slab(0, 0, sz * 6.1, 30, 1.2, 0.35); S.paint('#bdb9ae').slab(0, 1.2, sz * 6.1, 30, 0.15, 0.45); S.paint('#a9a59b'); for (let i = 0; i <= 9; i++) S.slab(-30 + i * 6.66, 0, sz * 6.4, 0.7, 1.9, 0.55); S.paint('#3b3f46'); for (let i = 0; i < 9; i++) S.arc(-26.67 + i * 6.66, 0.1, sz * 6.5, 5, 0.9, 0.5, 0.12, { n: 4 }); }
	} },
	// The Pawtucket River Bridge, 2013: I-95 over the Seekonk. Art Deco pylons at its ends after City Hall's tower, with
	// lights that change colour after dark
	riverbridge: { size: [30, 5, 11], top: 12.6, over: true, span: true, draw(S) {
		for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * 28, z = sz * 10; S.paint('#d6ccb0').slab(x, 0, z, 1.4, 5, 1.4).slab(x, 5, z, 1.1, 4, 1.1).slab(x, 9, z, 0.8, 2, 0.8); S.paint(sx * sz > 0 ? '#4fb3e8' : '#e86fb0').slab(x, 11, z, 0.5, 1.2, 0.5); S.paint(BRONZE).slab(x, 3, z - sz * 1.45, 0.6, 1.4, 0.06); }
		for (const sz of [-1, 1]) { S.paint('#d8dce2').slab(0, 0, sz * 10, 26.5, 1, 0.2); S.paint('#8d99a3').arc(0, 0.2, sz * 10.6, 50, 0.9, 0.5, 0.3, { n: 8 }); }
	} },
	// The Pawtucket Times Building, 1896: five storeys of yellow brick with limestone trim
	pawttimes: { size: [6, 9, 8], top: 19, draw(S) { S.paint('#d8bf7a').block(0, 0, 0, 6, 17.5, 8, { bay: 3, floor: 3.5 }); S.paint('#e9e4d6').slab(0, 17.5, 0, 6.3, 0.8, 8.3).slab(0, 4, -8.05, 6, 0.4, 0.1).slab(0, 0, -8.1, 1.6, 4, 0.1); S.paint('#2c3644').slab(0, 0, -8.2, 1, 3, 0.05); } },
	// The Elks Lodge, 1926: Spanish Renaissance in buff brick and cast stone, three storeys over a row of shopfronts
	elkslodge: { size: [8, 6, 7], top: 14.4, draw(S) {
		S.paint('#d9c08a').block(0, 0, 0, 8, 12, 7, { bay: 2.7, floor: 4 }); S.paint('#2c3644').slab(0, 0.3, -7.05, 7.4, 2.8, 0.06).show(-7.3, 7.3, 0.35, 3.05, 0, { z: 7.14, units: 2 }); S.paint('#efe6cf').slab(0, 3.4, -7.1, 8.1, 0.5, 0.12).slab(0, 12, 0, 8.2, 0.5, 7.2).slab(0, 12.5, -6.6, 2.6, 1.2, 0.4).slab(0, 13.7, -6.6, 1.4, 0.6, 0.4);
		S.paint('#a8502f').slab(0, 12.5, 0.5, 7.6, 0.3, 6);
	} },
	// The Gately Building: a three-storey brick flatiron where Bayley Street leaves Main Street
	gately: { size: [6, 5.5, 9], top: 12, draw(S) {
		S.paint('#a4553d').taper(0, 0, 2.5, 6, 6.5, 11, 6, 6.5, { bay: 2.6, floor: 3.6 }).cyl(0, 0, -4, 6, 11, 6, 6, { bay: 2.6, floor: 3.6 }); S.paint('#e9e4d6').slab(0, 11, 2.5, 6.3, 0.6, 6.8).cyl(0, 11, -4, 6.4, 0.6, 6); S.paint('#2c3644').cyl(0, 0.3, -4, 6.06, 2.9, 6);
	} },
	// The old railway station, 1916, on its bridge over the tracks at the Central Falls line: Beaux-Arts in brick and cast
	// stone, a tall hall between two lower blocks. Shut since 1959, boarded and painted over
	oldstation: { size: [15, 5, 8], top: 13.6, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 6.5, 10, 8, { bay: 3.2, floor: 10 }); for (const sx of [-1, 1]) S.block(sx * 10.6, 0, 0, 4.2, 6.4, 6.4, { bay: 2.8, floor: 6.4 });
		S.paint('#d6d2c6').slab(0, 10, 0, 6.8, 0.5, 8.3); for (const sx of [-1, 1]) S.slab(sx * 10.6, 6.4, 0, 4.4, 0.4, 6.6); S.paint('#7d8f86').gable(0, 10.5, 0, 4, 8, 2.6, { along: 'z', over: 0, wall: '#d6d2c6' });
		S.paint('#6b7079'); for (const x of [-4, 0, 4]) { S.slab(x, 0.5, -8.04, 1.3, 5, 0.04); S.disc(x, 5.5, -8.06, 1.3); } S.paint('#4fb3e8').slab(-10.6, 0.4, -6.45, 2.4, 1.6, 0.03); S.paint('#e86fb0').slab(10.2, 0.4, -6.45, 1.8, 1.2, 0.03);
	} },
	// The Fogarty housing tower, 1967: a brick cross of flats, its arms seven, eight, eleven and fourteen storeys
	fogarty: { size: [10, 14, 10], top: 30, draw(S) {
		S.paint('#b0745a'); for (const [x, z, hx, hz, h] of [[0, 0, 3.4, 3.4, 29.4], [0, -6.4, 3, 3.4, 23], [0, 6.4, 3, 3.4, 16.8], [-6.4, 0, 3.4, 3, 14.7], [6.4, 0, 3.4, 3, 29.4]]) { S.paint('#b0745a').block(x, 0, z, hx, h, hz, { bay: 2.3, floor: 2.1 }); S.paint('#d6d2c6').slab(x, h, z, hx + 0.1, 0.3, hz + 0.1); }
	} },
	// Liberty Arming the Patriot, 1897, in Wilkinson Park: bronze, on a broad granite base. A farmer leaves his plough and
	// reaches for the sword Liberty holds out to him
	libertyarming: { size: [3.6, 3, 2], top: 6.6, draw(S) {
		S.paint('#b9b7b0').slab(0, 0, 0, 3.6, 0.4, 2).slab(0, 0.4, 0, 3.3, 2.4, 1.6).slab(0, 2.8, 0, 3.4, 0.2, 1.7).slab(0, 3, 0, 1.4, 0.4, 1.1);
		S.figure(0.6, 3.4, 0, 3.2, BRONZE); S.figure(-0.9, 3, 0.1, 2.5, BRONZE); S.beam([0.3, 5.4, -0.2], [-0.6, 5, -0.2], 0.14).beam([1.3, 3.4, 0.4], [1.3, 6.5, 0.4], 0.08); S.slab(-2.2, 3, 0.2, 0.8, 0.5, 0.25);
	} },
	// The Collyer Monument, 1890, in Mineral Spring Park: Fire Chief Samuel Collyer in bronze, life size, on a pedestal of
	// Westerly granite with the wreck of his engine in relief on its front
	collyer: { size: [1.7, 2.2, 1.7], top: 4.8, draw(S) {
		S.paint('#cbbfb6').slab(0, 0, 0, 1.7, 0.35, 1.7).slab(0, 0.35, 0, 1.3, 0.3, 1.3).slab(0, 0.65, 0, 0.95, 1.9, 0.95).slab(0, 2.55, 0, 1.1, 0.2, 1.1); S.paint(BRONZE).slab(0, 1.1, -0.96, 0.7, 1, 0.02); S.figure(0, 2.75, 0, 1.9, BRONZE); S.cyl(0, 4.6, 0, 0.3, 0.1, 6, 0.16);
	} },
	// Pawtucket Congregational Church, 1868, on Quality Hill: a broad clapboard church with a heavy square tower up the
	// middle of its front. The spire blew down in the 1938 hurricane: a small copper cap has stood in for it since
	pawtcongregational: { size: [8, 6, 13], top: 25, draw(S) {
		church(S, { nave: { hx: 7.6, hz: 11.5, h: 10, up: 4.4 }, tower: { at: 'mid', w: 5.6, h: 17.5, belfry: 3.6, spire: 0, cap: 'none', out: 2.6 }, wall: '#efece2', roof: '#4a4d52', trim: '#d6d2c6', glass: '#44506a' });
		S.paint(COPPER).dome(0, 21.65, -11.3, 2.2, 2, 8, 3).cyl(0, 23.5, -11.3, 0.18, 1.3, 4); S.paint('#a9a59b').slab(0, 0, 0.6, 7.9, 1.2, 11.2);
	} },
	// St. John the Baptist (St. Jean Baptiste), 1927: Florentine Renaissance in brick and limestone. A very long, high
	// nave with a round apse, and a tall bell tower against its south wall
	stjeanbaptiste: { size: [9, 7, 19], top: 36, draw(S) {
		church(S, { nave: { hx: 7.4, hz: 18.5, h: 13.5, up: 3.6 }, tower: { at: 'none' }, wall: '#b98a6a', roof: '#a8502f', glass: '#5a3f6a', rose: true, apse: true, door: '#5a3a28' });
		S.paint('#e9e0cc').slab(0, 0, -18.6, 7.4, 4.6, 0.12).slab(0, 13, -18.6, 7.6, 0.5, 0.2);
		S.paint('#b98a6a').block(9.4, 0, 6, 2.2, 25, 2.2, { bay: 4.4, floor: 6.2 }); S.paint('#e9e0cc').slab(9.4, 25, 6, 2.5, 0.4, 2.5).slab(9.4, 25.4, 6, 1.8, 4.6, 1.8); S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(9.4 + dx * 1.8, 26.2, 6 + dz * 1.8, dx ? 0.05 : 0.9, 3, dz ? 0.05 : 0.9);
		S.paint('#e9e0cc').slab(9.4, 30, 6, 2.1, 0.35, 2.1); S.paint('#a8502f').hip(9.4, 30.35, 6, 1.9, 1.9, 4.2, 0, 0.15); S.paint(GOLD).slab(9.4, 34.5, 6, 0.07, 1.4, 0.07);
	} },
	// St. Mary's of the Immaculate Conception, 1887: Victorian Gothic in red brick and granite. A tall tower at the corner
	// of the front, and a rose window over three doors
	stmaryspawt: { size: [8, 6, 14], top: 37, draw(S) {
		church(S, { nave: { hx: 7.4, hz: 13.5, h: 11, up: 6 }, tower: { at: 'left', w: 4.8, h: 18, belfry: 4, spire: 14 }, wall: '#a4553d', roof: '#4a4d52', trim: '#b9b7b0', top: '#4a4d52', glass: '#4a3f6a', rose: true, apse: true });
		S.paint('#5a3a28'); for (const x of [0.4, 3.2]) S.slab(x, 0, -13.56, 0.7, 2.6, 0.05);
	} },
	// St. Paul's Church, 1901, on Wilkinson Park: English Gothic in rough fieldstone, a square tower at its corner
	stpaulspawt: { size: [7.5, 5.5, 13], top: 21.4, draw(S) { church(S, { nave: { hx: 6.8, hz: 12.5, h: 8.6, up: 5.6 }, tower: { at: 'right', w: 5, h: 15, belfry: 3.6, spire: 1.4, cap: 'flat' }, wall: '#8f887a', roof: '#4a4d52', trim: '#a59e90', glass: '#4a3f6a' }); } },
	// Park Place Congregational Church, 1935: Georgian Revival in red brick. A tall white portico of columns, and a white
	// steeple rising over it
	parkplacechurch: { size: [8, 6, 12], top: 34, draw(S) {
		church(S, { nave: { hx: 7.6, hz: 10, h: 10, up: 4.2 }, tower: { at: 'mid', w: 4.4, h: 15.5, belfry: 0, spire: 0, cap: 'none', out: -1.6 }, wall: '#a4553d', roof: '#4a4d52', glass: '#f1efe8', door: '#f1efe8' });
		portico(S, { z: -10, w: 11, h: 9, n: 4, col: '#f1efe8', deep: 2.6, r: 0.5, pedUp: 2 });
		const z = -6.2; S.paint('#f1efe8').slab(0, 15.5, z, 2.5, 0.3, 2.5).slab(0, 15.8, z, 1.8, 3.6, 1.8).slab(0, 19.4, z, 2, 0.25, 2).cyl(0, 19.65, z, 1.4, 3, 8).cyl(0, 22.65, z, 1.55, 0.2, 8); S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(dx * 1.8, 16.5, z + dz * 1.8, dx ? 0.05 : 0.8, 2.2, dz ? 0.05 : 0.8);
		S.paint('#f1efe8').cone(0, 22.85, z, 1.4, 9.6, 8); S.paint(GOLD).slab(0, 32.4, z, 0.06, 1.2, 0.06);
	} },
	// The Greek Orthodox Church of the Assumption, 1967: a small cross of white brick under a dome, each arm ending in a
	// tall arch of glass
	assumptionchurch: { size: [8, 4, 8], top: 13.4, draw(S) {
		S.paint('#efece2').slab(0, 0, 0, 8, 7, 3.6).slab(0, 0, 0, 3.6, 7, 8); S.paint('#d6d2c6').slab(0, 7, 0, 8.1, 0.3, 3.7).slab(0, 7, 0, 3.7, 0.3, 8.1);
		S.paint('#5d7f99'); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { S.slab(dx * 8.03, 0.3, dz * 8.03, dx ? 0.04 : 2.2, 4, dz ? 0.04 : 2.2); S.disc(dx * 8.06, 4.3, dz * 8.06, 2.2, dx, dz, 8); }
		S.paint('#efece2').cyl(0, 7.3, 0, 3.4, 1.6, 12); S.paint('#c9a23a').dome(0, 8.9, 0, 3.4, 3.2, 12, 4); S.paint(GOLD).slab(0, 12.1, 0, 0.06, 1.2, 0.06).slab(0, 12.8, 0, 0.4, 0.08, 0.06);
	} },
	// The Hope Webbing mill, 1889-1914 (Hope Artiste Village now): a very long three-storey red-brick mill and the low
	// weaving sheds behind it
	hopewebbing: { size: [34, 6, 12], top: 14.4, draw(S) {
		mill(S, { hx: 34, hz: 5, floors: 3, floor: 4, wall: '#a4553d', win: { bay: 2.8, floor: 4 }, tower: { x: 12, w: 5, h: 2, cap: 'flat' } });
		S.paint('#a4553d').block(-6, 0, 11, 26, 5, 6.4, { bay: 3, floor: 5 }); S.paint('#4a4d52'); for (let i = 0; i < 6; i++) S.gable(-6, 5, 6.2 + i * 2.13, 26, 1.06, 1.2, { along: 'x', over: 0 });
	} },
	// The Jenckes Spinning mills: brick, from one storey to six, with the saw-toothed roofs of the weaving sheds along
	// Weeden Street
	jenckes: { size: [20, 8, 11], top: 22.6, draw(S) {
		mill(S, { hx: 9, hz: 6, floors: 5, floor: 4.2, wall: '#9c5540', win: { bay: 2.7, floor: 4.2 }, tower: { x: -5, w: 4.6, h: 3 } });
		S.paint('#9c5540').block(-1, 0, 11, 19, 5, 5, { bay: 3, floor: 5 }).block(14.5, 0, 0, 5.5, 5, 6, { bay: 3, floor: 5 });
		for (let i = 0; i < 6; i++) { const x = -17 + i * 6.4; S.paint('#5d7f99').beam([x, 5, 11], [x, 7.2, 11], 0.1, 9.9); S.paint('#4a4d52').plate([[x, 6], [x + 6.3, 6], [x + 6.3, 16], [x, 16]], 5.05).beam([x + 0.1, 7.2, 11], [x + 6.3, 5.1, 11], 9.9, 0.12); }
		for (let i = 0; i < 2; i++) { const x = 9 + i * 5.5; S.paint('#4a4d52').beam([x + 0.1, 7.2, 0], [x + 5.4, 5.1, 0], 11.9, 0.12); S.paint('#5d7f99').beam([x, 5, 0], [x, 7.2, 0], 0.1, 11.9); }
	} },
	// The Bridge Mill power station, 1894: red brick on a granite wall at the river's edge, below the Main Street bridge.
	// Tall round-headed windows, most of them bricked up
	bridgemill: { size: [10, 5, 7], top: 12.4, draw(S) {
		S.paint('#a9a59b').slab(0, 0, 0, 10, 2, 7); S.paint('#a4553d').slab(-2.5, 2, 0, 7.5, 9.4, 7).slab(7.5, 2, 0, 2.5, 6.4, 7); S.paint('#d6d2c6').slab(-2.5, 11.4, 0, 7.7, 0.4, 7.2).slab(7.5, 8.4, 0, 2.7, 0.4, 7.2);
		for (let i = 0; i < 5; i++) { const x = -8.5 + i * 3; S.paint(i % 2 ? '#8a4636' : '#33475c'); for (const sz of [-1, 1]) { S.slab(x, 3.4, sz * 7.03, 0.8, 4.4, 0.04); S.disc(x, 7.8, sz * 7.07, 0.8, 0, sz, 8); } }
	} },
	// Cogswell Tower, 1904, in Jenks Park: the mark of Central Falls. A stone clock tower seventy feet high on its rock,
	// a clock on each face
	cogswelltower: { size: [3.6, 8, 3.6], top: 21.4, draw(S) {
		S.paint('#7d7a72').taper(0, 0, 0, 3.6, 3.6, 3, 2.6, 2.6); S.paint('#9a9488').taper(0, 3, 0, 1.9, 1.9, 9.6, 1.65, 1.65).slab(0, 12.6, 0, 2, 0.3, 2).slab(0, 12.9, 0, 1.7, 3, 1.7);
		S.paint('#f4f1e4'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.disc(Math.sin(a) * 1.74, 14.4, Math.cos(a) * 1.74, 1.15, Math.sin(a), Math.cos(a)); }
		S.paint('#9a9488').slab(0, 15.9, 0, 2, 0.3, 2); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.slab(sx * 1.6, 16.2, sz * 1.6, 0.16, 2, 0.16); S.paint('#5f8f80').slab(0, 18.2, 0, 2, 0.25, 2).hip(0, 18.45, 0, 1.9, 1.9, 2.2, 0, 0.1); S.paint(STEEL).slab(0, 20.6, 0, 0.05, 0.8, 0.05);
	} },
	// The stadium at Tidewater Landing, 2025: the soccer ground on the bank of the Seekonk. Stands on all four sides
	// with their seats in shades of blue, the pitch, two scoreboards
	tidewaterstadium: { size: [30, 5, 23], top: 16, draw(S) {
		S.paint('#3f9a4f').slab(0, 0, 0, 19, 0.15, 12); S.paint('#f2f4f6').slab(0, 0.15, 0, 0.1, 0.02, 12).slab(0, 0.15, -12, 19, 0.02, 0.1).slab(0, 0.15, 12, 19, 0.02, 0.1); for (const sx of [-1, 1]) S.slab(sx * 19, 0.15, 0, 0.1, 0.02, 12).slab(sx * 16.5, 0.15, 0, 0.1, 0.02, 5).slab(sx * 17.75, 0.15, -5, 1.25, 0.02, 0.1).slab(sx * 17.75, 0.15, 5, 1.25, 0.02, 0.1);
		const BLUES = ['#2a5fc0', '#3f7fd6', '#1f4fa8', '#5d9be0', '#2f6fd6', '#4a8ad8'];
		for (let i = 0; i < 6; i++) { S.paint(BLUES[i]); const o = 14.5 + i * 1.3, y = 0.6 + i * 1.25; for (const sz of [-1, 1]) S.slab(0, 0, sz * o, 21 + i * 0.6, y, 0.65); const ox = 21.5 + i * 1.3; for (const sx of [-1, 1]) S.slab(sx * ox, 0, 0, 0.65, i < 4 ? y : 0.6 + 3 * 1.25, 12.5 + i * 0.5); }
		S.paint('#d8dce2').slab(0, 0, 22.4, 27, 9.4, 0.5); S.paint('#f2f4f6').slab(0, 9.4, 19.6, 26, 0.25, 3.3); S.paint('#8d99a3'); for (const x of [-22, -11, 0, 11, 22]) S.beam([x, 9.4, 22], [x, 9.6, 16.6], 0.25);
		S.paint('#26292d').slab(-29.2, 6, 0, 0.3, 4.2, 5.5).slab(29.2, 5, -4, 0.3, 3, 3.6); S.paint('#3b3f46'); for (const z of [-4, 4]) S.beam([-29.2, 0, z], [-29.2, 6, z], 0.3); S.beam([29.2, 0, -4], [29.2, 5, -4], 0.3);
		S.paint('#d8dce2'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { S.cyl(sx * 28.6, 0, sz * 21.6, 0.22, 15, 5); S.slab(sx * 28.6, 14.6, sz * 21.6, 1.3, 1, 0.2); }
	} },
	// The Apex store, 1969 (Andrew Geller): a low flat-roofed box of brick-faced block in a great car park, its entrance
	// pavilions between tapered columns, and on its roof the stepped pyramid of six white tiers with the upright
	// trapezoid that carried the red letters, set to be read from I-95. (The pyramid and sign were taken down in March
	// 2025. Owner, 2026-12-08: "Put the apex pyramid back". It stands here as it stood.)
	apexstore: { size: [22, 5, 14], top: 16, draw(S) {
		S.paint('#3b3f46').slab(0, 0, 0, 22, 0.5, 14); S.paint('#b08a6e').slab(0, 0.5, 0, 22, 3.3, 14); S.paint('#ece8de').slab(0, 3.8, 0, 22.3, 0.7, 14.3);
		for (const x of [-11, 11]) { S.paint('#ece8de').slab(x, 0, -14.9, 4.2, 4.9, 1); S.paint('#2a3038').pane(x, 0.3, -15.92, 2.4, 2.9, 0, -1); S.paint('#d9d4c8'); for (const sx of [-1, 1]) S.taper(x + sx * 5, 0, -15, 0.75, 0.75, 5.2, 0.4, 0.4); }
		S.paint('#ffffff'); for (let i = 0; i < 6; i++) S.slab(0, 4.5 + i * 1.15, 0, 9 - i * 1.25, 1.15, 7.4 - i * 1.02);
		S.taper(0, 11.4, 0, 3.4, 0.7, 4.4, 2.3, 0.5);
		S.paint('#f0303a'); for (const nz of [-1, 1]) S.pane(0, 12.4, nz * 0.68, 2.2, 2.2, 0, nz);
	} },
	// Fire Station No. 4, 1890: Queen Anne in red brick and sandstone, a steep hipped roof, and at the back the tall
	// tower the hoses were hung in to dry
	firestation4: { size: [7, 5, 8], top: 20, draw(S) {
		S.paint('#a4553d').block(0, 0, -1, 7, 7.6, 6, { bay: 2.8, floor: 3.8 }); S.paint('#4a4d52').hip(0, 7.6, -1, 7, 6, 4.4, 0.4, 0.3); S.paint('#c9a58a').slab(0, 3.7, -7.05, 7, 0.4, 0.08);
		S.paint('#3b3226'); for (const x of [-3.2, 3.2]) { S.slab(x, 0, -7.05, 1.7, 3.3, 0.05); }
		S.paint('#a4553d').block(4.4, 0, 6.2, 1.9, 15.4, 1.9, { bay: 3.8, floor: 5 }); S.paint('#c9a58a').slab(4.4, 15.4, 6.2, 2.1, 0.3, 2.1); S.paint('#4a4d52').hip(4.4, 15.7, 6.2, 1.9, 1.9, 3.6, 0, 0.2); S.paint(STEEL).slab(4.4, 19.3, 6.2, 0.05, 0.7, 0.05);
	} },
	// The castle gas station, 1928, where Lonsdale Avenue meets Main Street: one storey of brick made up as a toy castle,
	// a square tower at each corner and a round bay in the middle under a pointed roof
	castlestation: { size: [8, 3, 4.5], top: 8.6, draw(S) {
		S.paint('#b0745a').block(0, 0, 0.5, 6, 4, 4, { bay: 3, floor: 4 }); S.paint('#8a5a44'); for (let i = 0; i < 6; i++) S.slab(-5 + i * 2, 4, -3.3, 0.5, 0.6, 0.25);
		for (const sx of [-1, 1]) { S.paint('#b0745a').block(sx * 6.8, 0, -2.6, 1.3, 5.4, 1.3, { bay: 2.6, floor: 5.4 }); S.paint('#5a5d62').hip(sx * 6.8, 5.4, -2.6, 1.3, 1.3, 1.7, 0, 0.2); }
		S.paint('#b0745a').cyl(0, 0, -3.6, 2.2, 5.2, 8, 2.2, { bay: 1.7, floor: 5.2 }); S.paint('#5a5d62').cone(0, 5.2, -3.6, 2.5, 3.2, 8);
	} },
	// The old service station on Pawtucket Avenue, about 1931: stucco, rounded at its corner, with a stepped Art Deco
	// tower of five tiers
	steppedtower: { size: [8, 3, 6], top: 12.4, draw(S) {
		S.paint('#e9e2cf').block(1.5, 0, 1.5, 6.5, 4, 4.5, { bay: 3.2, floor: 4 }).cyl(-5, 0, -3, 3, 4, 8, 3, { bay: 2.4, floor: 4 }); S.paint('#d8281e').slab(1.5, 4, 1.5, 6.6, 0.3, 4.6).cyl(-5, 4, -3, 3.1, 0.3, 8);
		let y = 4.3, w = 2; for (let i = 0; i < 5; i++) { S.paint(i % 2 ? '#d6ccb0' : '#e9e2cf').slab(-5, y, -3, w, 1.5, w); y += 1.5; w -= 0.34; } S.paint(STEEL).slab(-5, y, -3, 0.06, 0.6, 0.06);
	} },
	// The Pitcher-Goff House, about 1840: an Italianate mansion on Quality Hill. Low hipped roofs with a balustrade and
	// very wide eaves, an eight-sided cupola, a porch of four columns
	pitchergoff: { size: [7, 4, 6], top: 12, draw(S) {
		S.paint('#e9e2cf').block(0, 0, 0, 7, 7.2, 6, { bay: 2.8, floor: 3.6 }); S.paint('#f4f1e8').slab(0, 7.2, 0, 7.9, 0.3, 6.9); S.paint('#5a5d62').hip(0, 7.5, 0, 7, 6, 1.4, 0.6, 0.6);
		S.paint('#f4f1e8').cyl(0, 8.7, 0, 1.6, 1.8, 8); S.paint(DARK); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.slab(Math.sin(a) * 1.5, 9, Math.cos(a) * 1.5, i % 2 ? 0.04 : 0.45, 1.1, i % 2 ? 0.45 : 0.04); } S.paint('#5a5d62').cone(0, 10.5, 0, 1.9, 1, 8);
		portico(S, { z: -6, w: 6, h: 3.6, n: 4, col: '#f4f1e8', ped: false, deep: 2, r: 0.22 });
	} },
	// ================================================================ Providence
	// The State House (McKim, Mead & White, 1904): white Georgia marble, a long body with a pavilion at each end, and
	// over the middle a great dome on a drum with four small domed tourelles round it; the gilded Independent Man on top
	statehouse: { size: [23, 6, 10], top: 30, draw(S) {
		S.paint(MARBLE).slab(0, 0, 0, 24, 0.8, 11);
		S.block(0, 0.8, 0, 22, 9, 6.5, true); for (const sx of [-1, 1]) S.block(sx * 19.5, 0.8, 0, 3, 9.6, 7.6, true);
		S.block(0, 0.8, 0, 8, 10.5, 9.5, true);
		S.paint('#f8f8f4').slab(0, 9.8, 0, 22.2, 0.35, 6.7).slab(0, 11.3, 0, 8.2, 0.4, 9.7);
		portico(S, { z: -9.5, w: 11, h: 8, n: 6, y: 0.8, col: '#f8f8f4', ped: false });
		S.paint(MARBLE).slab(0, 11.7, 0, 6.6, 1.6, 6.6).cyl(0, 13.3, 0, 5, 4.6, 12);
		S.paint('#dfe3e0'); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; S.cyl(Math.sin(a) * 5.5, 13.3, Math.cos(a) * 5.5, 0.28, 4.6, 4); }   // (the colonnade round the drum)
		S.paint('#f8f8f4').cyl(0, 17.9, 0, 5.9, 0.4, 12); S.paint(MARBLE).dome(0, 18.3, 0, 4.9, 6.2, 12, 4);
		S.cyl(0, 24.3, 0, 1, 2, 8).dome(0, 26.3, 0, 1.05, 1, 8, 2); S.figure(0, 27.3, 0, 2.4, GOLD);
		S.paint(MARBLE); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { S.cyl(sx * 5.4, 13.3, sz * 5.4, 1.3, 2.6, 8); S.dome(sx * 5.4, 15.9, sz * 5.4, 1.4, 1.7, 8, 2); }
	} },
	// The Industrial Trust ("Superman") Building, 1928: Art Deco, buff limestone, stepping back as it rises to a lantern
	superman: { shrink: 0.8, size: [13, 30, 10], top: 78, draw(S) {
		tiers(S, { wall: LIME, win: { bay: 2.4, floor: 3.3 }, tiers: [{ hx: 13, hz: 10, h: 15, band: '#c2b795' }, { hx: 10.5, hz: 8.5, h: 9 }, { hx: 8.5, hz: 7.5, h: 26, band: '#c2b795' }, { hx: 7, hz: 6.5, h: 9 }, { hx: 5.5, hz: 5.5, h: 7, band: '#c2b795' }, { hx: 4, hz: 4, h: 5 }], cap: 'lantern', capH: 6, top: '#8fa39a' });
		S.paint(STEEL).cyl(0, 77, 0, 0.15, 3, 4);
	} },
	// First Baptist Church in America, 1775: a white clapboard meeting house and its tall white steeple
	firstbaptist: { size: [8, 6, 13], top: 43, draw(S) {
		church(S, { nave: { hx: 8, hz: 11, h: 9.5, up: 4.5 }, tower: { at: 'mid', w: 5.2, h: 15, belfry: 0, spire: 0, cap: 'none', out: 3.2 }, wall: WHITE, roof: SLATE, glass: '#44506a', door: '#2f3a2c' });
		S.paint(WHITE).slab(0, 15, -10.4, 2.9, 0.3, 2.9).cyl(0, 15.3, -10.4, 2.1, 4.2, 8).slab(0, 19.5, -10.4, 2.3, 0.25, 2.3).cyl(0, 19.75, -10.4, 1.6, 3.4, 8).cyl(0, 23.15, -10.4, 1.75, 0.25, 8).cyl(0, 23.4, -10.4, 1.15, 2.6, 8);
		S.paint(DARK); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.slab(Math.sin(a) * 2.02, 16.2, -10.4 + Math.cos(a) * 2.02, i % 2 ? 0.05 : 0.6, 2.4, i % 2 ? 0.6 : 0.05); }
		S.paint(WHITE).cone(0, 26, -10.4, 1.25, 15.5, 8); S.paint(GOLD).slab(0, 41.5, -10.4, 0.12, 1.2, 0.12);
	} },
	// Providence City Hall, 1878: Second Empire, grey granite, five storeys under a mansard roof, with a taller pavilion
	// in the middle of the front that ends in a curved mansard cap
	pvdcityhall: { shrink: 0.9, size: [11, 8, 10], top: 27, draw(S) {
		civic(S, { body: { hx: 11, hz: 9, h: 14 }, wall: GRANITE, trim: '#cfcdc6', base: '#a9a7a0', roof: 'mansard', up: 3.2, roofCol: '#56595e', win: { bay: 2.4, floor: 3.5 } });
		S.paint(GRANITE).block(0, 0, -8.2, 3.6, 19, 1.6, { bay: 2.4, floor: 3.8 }); S.paint('#56595e').taper(0, 19, -7.6, 3.8, 2.4, 4.4, 1.8, 1); S.paint('#cfcdc6').slab(0, 23.4, -7.6, 1.9, 0.3, 1.1); S.paint(GOLD).slab(0, 23.7, -7.6, 0.08, 2.6, 0.08);
		for (const sx of [-1, 1]) { S.paint(GRANITE).block(sx * 9.4, 0, -8.6, 1.6, 15, 1, { bay: 3, floor: 3.5 }); S.paint('#56595e').taper(sx * 9.4, 15, -8.4, 1.8, 1.4, 3, 0.9, 0.6); }
		S.paint('#cfcdc6').slab(0, 0, -9.9, 4.6, 0.9, 0.5);
	} },
	// The Biltmore, 1922: a tall red-brick hotel in a V, its name in red letters on a frame on the roof
	biltmore: { shrink: 0.78, size: [12, 20, 9], top: 48, draw(S) {
		S.paint('#d9cfb8').block(0, 0, 0, 12, 7, 9, { bay: 3, floor: 3.5 });
		S.paint('#a4553d').block(-7.5, 7, 0, 4.5, 33, 9, { bay: 2.3, floor: 3 }).block(4.5, 7, 5, 7.5, 33, 4, { bay: 2.3, floor: 3 });
		S.paint('#d9cfb8').slab(-7.5, 40, 0, 4.7, 0.5, 9.2).slab(4.5, 40, 5, 7.7, 0.5, 4.2);
		S.paint('#a4553d').block(-7.5, 40.5, 0, 3.4, 3.4, 5, { bay: 3, floor: 3.4 });
		S.paint(STEEL); for (const x of [-4, 0, 4, 8, 11]) S.beam([x, 40.5, 5], [x, 46.5, 5], 0.16); S.paint('#d8281e').slab(3.5, 44.2, 4.9, 8, 2.2, 0.12);   // (BILTMORE, in red, on its frame)
	} },
	// The Arcade, 1828: America's oldest indoor shopping mall. Granite, a Greek temple front of six tall Ionic columns
	// at each end, and a glass roof down its length
	arcade: { size: [7.5, 4.5, 16], top: 13, draw(S) {
		S.paint('#bdbab2').block(0, 0, 0, 7.5, 9, 13.5, { bay: 3.2, floor: 3 });
		S.paint('#8fb0c4').gable(0, 9, 0, 5, 13.5, 2.4, { along: 'z', over: 0, wall: '#bdbab2' });
		portico(S, { z: -13.5, w: 14, h: 8.4, n: 6, col: '#d2cfc6', deep: 2.4, r: 0.55, pedUp: 2.4 });
		S.paint('#d2cfc6'); for (let i = 0; i < 6; i++) S.cyl(-6.45 + i * 2.58, 0.3, 15.3, 0.55, 8.1, 6, 0.47);
		S.slab(0, 8.4, 14.7, 7.25, 0.7, 1.25).slab(0, 9.1, 14.7, 5.5, 1.1, 1.2).slab(0, 10.2, 14.7, 3.4, 0.9, 1.1).slab(0, 0, 14.6, 7.6, 0.3, 1.5);   // (the Weybosset Street end has a stepped attic, not a pediment)
	} },
	// The Turk's Head Building, 1913: a sixteen-storey flatiron, its narrow end rounded, a stone Turk's head over the door
	turkshead: { shrink: 0.8, size: [8, 20, 11], top: 41, draw(S) {
		S.paint('#c9bfa6').block(0, 0, 3.5, 8, 6, 7.5, { bay: 2.6, floor: 3 }).cyl(0, 0, -4, 7.2, 6, 10, 7.2, { bay: 2.6, floor: 3 });
		S.paint('#b9ad92').taper(0, 6, 3.5, 8, 7.5, 31, 8, 7.5, { bay: 2.3, floor: 3.1 }); S.cyl(0, 6, -4, 7.2, 31, 10, 7.2, { bay: 2.3, floor: 3.1 });
		S.paint('#d6ccb0').slab(0, 37, 3.5, 8.4, 0.8, 7.9).cyl(0, 37, -4, 7.7, 0.8, 10); S.paint('#b9ad92').slab(0, 37.8, 3.5, 7.4, 2.6, 6.9).cyl(0, 37.8, -4, 6.6, 2.6, 10);
		S.paint('#8a6a4a').slab(0, 7, -11.25, 0.7, 1.3, 0.12);
	} },
	// One Financial Plaza, 1973 (the Hospital Trust tower): a plain slab, the second tallest in the state. Pale precast
	// concrete and travertine in upright piers with dark strips of window between, a helipad on its flat top
	onefinancial: { shrink: 0.85, size: [10, 34, 6.5], top: 72, draw(S) {
		S.paint('#3c4046').block(0, 0, 0, 9.4, 5, 5.9, { bay: 3, floor: 5 }); S.paint('#e2dccb').block(0, 5, 0, 10, 64, 6.5, { bay: 1.5, floor: 3.2 }).slab(0, 69, 0, 10.2, 1.6, 6.7); S.paint('#9a968c').cyl(3, 70.6, 0, 3.4, 0.4, 10); S.paint('#3c4046').slab(-5, 70.6, 0, 3, 1.4, 3);
	} },
	// 50 Kennedy Plaza, 1985: postmodern, pink-grey granite, stepping in to a gabled top with a round window in it
	fiftykennedy: { shrink: 0.8, size: [10, 26, 9], top: 58, draw(S) {
		tiers(S, { wall: '#c8b3a6', win: { bay: 2.2, floor: 3.2 }, tiers: [{ hx: 10, hz: 9, h: 10, wall: '#b39c8f' }, { hx: 9, hz: 8, h: 34 }, { hx: 7, hz: 8, h: 6 }, { hx: 5, hz: 8, h: 4 }] });
		S.paint('#8fa39a').gable(0, 54.4, 0, 5, 8, 3.6, { along: 'z', over: 0.2, wall: '#c8b3a6' }); S.paint(GLASS).disc(0, 56, -8.25, 1.2);
	} },
	// The Textron Tower, 1972: white precast concrete, a grid of deep-set windows, a blank band at the top
	textron: { shrink: 0.85, size: [8, 26, 8], top: 56, draw(S) {
		S.paint('#3c4046').block(0, 0, 0, 7, 5, 7, { bay: 3.5, floor: 5 }); S.paint('#e4e2da').block(0, 5, 0, 8, 46, 8, { bay: 1.8, floor: 3.1 }).slab(0, 51, 0, 8.2, 4, 8.2); S.paint('#3c4046').slab(0, 55, 0, 5, 1, 5);
	} },
	// The Omni hotel and The Residences, 1993 and 2007: two red-brick towers by the convention centre, each with a
	// steep green peaked roof and a gable on every face
	omni: { shrink: 0.85, size: [9, 26, 9], top: 62, draw(S) {
		S.paint('#d6ccb0').block(0, 0, 0, 9, 8, 9, { bay: 3, floor: 4 }); S.paint('#a85a44').block(0, 8, 0, 7.5, 42, 7.5, { bay: 2.2, floor: 3 });
		S.paint('#d6ccb0').slab(0, 50, 0, 7.8, 0.6, 7.8); S.paint('#5f8f80').hip(0, 50.6, 0, 7.5, 7.5, 9, 0, 0.2); S.paint('#a85a44'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = Math.sin(a) * 6.2, z = Math.cos(a) * 6.2; S.slab(x, 50.6, z, i % 2 ? 1.3 : 2.4, 3.4, i % 2 ? 2.4 : 1.3); }
		S.paint(STEEL).cyl(0, 59.6, 0, 0.12, 2.4, 4);
	} },
	residences: { shrink: 0.85, size: [8, 30, 8], top: 70, draw(S) {
		S.paint('#d6ccb0').block(0, 0, 0, 8, 7, 8, { bay: 3, floor: 3.5 }); S.paint('#b0644c').block(0, 7, 0, 6.8, 50, 6.8, { bay: 2.2, floor: 3 }); S.paint('#d6ccb0').slab(0, 57, 0, 7.1, 0.6, 7.1).block(0, 57.6, 0, 5, 4, 5, { bay: 2.5, floor: 4 });
		S.paint('#5f8f80').hip(0, 61.6, 0, 5, 5, 6.6, 0, 0.3); S.paint(STEEL).cyl(0, 68.2, 0, 0.12, 1.8, 4);
	} },
	// Providence Station, 1986: low, pale limestone and concrete, a shallow dome over its hall and a square clock tower
	pvdstation: { size: [15, 4, 9], top: 21, draw(S) {
		S.paint('#d9d5c8').block(0, 0, 0, 15, 6, 9, { bay: 3.4, floor: 6 }); S.paint('#c2beb2').slab(0, 6, 0, 15.3, 0.5, 9.3).cyl(0, 6.5, 0, 6.2, 1.3, 14);
		S.paint('#a9b3b2').dome(0, 7.8, 0, 6, 2.6, 14, 3);
		S.paint('#d9d5c8').block(11, 0, -6, 2, 16, 2, { bay: 4, floor: 16 }); S.paint('#f4f1e4'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.disc(11 + Math.sin(a) * 2.04, 12.5, -6 + Math.cos(a) * 2.04, 1.3, Math.sin(a), Math.cos(a)); }
		S.paint('#c2beb2').slab(11, 16, -6, 2.2, 0.4, 2.2); S.paint('#7d8f86').hip(11, 16.4, -6, 2, 2, 3.2, 0, 0.1);
	} },
	// Providence Place, 1999: a very long mall in brick and stone over the river, a glass Winter Garden bridging the
	// middle and a round tower with a pointed cap at its corner
	pvdplace: { size: [32, 8, 15], top: 27, draw(S) {
		S.paint('#b9785c').block(-18, 0, 0, 14, 15, 15, { bay: 3.6, floor: 5 }).block(19, 0, 0, 13, 15, 15, { bay: 3.6, floor: 5 });
		S.paint('#d6ccb0').slab(-18, 15, 0, 14.2, 0.6, 15.2).slab(19, 15, 0, 13.2, 0.6, 15.2).slab(-18, 0, -15.1, 14, 4.5, 0.1).slab(19, 0, -15.1, 13, 4.5, 0.1);
		S.paint('#8fb5c9').block(1, 0, 0, 5, 16.5, 13, { bay: 2, floor: 3.3 }); S.paint('#b7d3e0').gable(1, 16.5, 0, 5, 13, 3.4, { along: 'z', over: 0, wall: '#8fb5c9' });
		S.paint('#c9a58a').cyl(-29, 0, -12, 3.4, 19, 10, 3.4, { bay: 2.1, floor: 4.6 }); S.paint('#5f8f80').cone(-29, 19, -12, 3.8, 6.5, 10);
		S.paint('#c9a58a').block(29.5, 0, -12.5, 2.5, 20, 2.5, { bay: 5, floor: 5 }); S.paint('#5f8f80').hip(29.5, 20, -12.5, 2.5, 2.5, 4, 0, 0.2);
	} },
	// The Big Blue Bug ("Nibbles Woodaway", 1980): a blue termite 58 feet long, 928 times life size, on the roof of a
	// low pest-control building beside I-95
	bigbluebug: { size: [11, 3.5, 7], top: 13, draw(S) {
		S.paint('#d8d2c4').block(0, 0, 0, 11, 6.5, 7, { bay: 3.4, floor: 3.25 }); S.paint('#9a9488').slab(0, 6.5, 0, 11.2, 0.4, 7.2);
		const y = 8.6; S.paint('#2f6fd6');
		for (const [x, r, l] of [[-4.2, 1.5, 3.6], [-0.4, 1.25, 2.6], [2.6, 1.05, 1.6]]) { S.cyl(x, y - r, 0, r * 0.55, r * 0.5, 8, r).cyl(x, y - r * 0.5, 0, r, r, 8, r).cyl(x, y + r * 0.5, 0, r, r * 0.5, 8, r * 0.55); S.slab(x, y - r * 0.6, 0, l * 0.5, r * 1.2, r * 0.8); }
		S.paint('#2a5fc0').cyl(4.7, y - 0.9, 0, 0.95, 1.7, 8, 0.8);
		S.paint('#1f4fa8'); for (const x of [-1.6, 0.3, 2.2]) for (const sz of [-1, 1]) { S.beam([x, y - 0.2, sz * 0.8], [x + 0.5, y + 0.3, sz * 2.4], 0.22); S.beam([x + 0.5, y + 0.3, sz * 2.4], [x + 0.8, 6.9, sz * 3.4], 0.2); }
		for (const sz of [-1, 1]) { S.beam([5.3, y + 0.5, sz * 0.4], [7.6, y + 2.6, sz * 1.5], 0.14); S.paint('#b9d4f4').beam([-3.5, y + 1.3, sz * 0.5], [-9.5, y + 2.4, sz * 2.4], 1.5, 0.08); S.paint('#1f4fa8'); }
	} },
	// The gateway arch of Federal Hill, 1980: a concrete arch across Atwells Avenue with La Pigna, a bronze pine cone,
	// hung from its middle. (Nothing can hit it: the avenue runs under it.)
	pigna: { size: [10.5, 4.5, 1], top: 9.4, over: true, draw(S) {
		S.paint('#d8d2c0'); for (const sx of [-1, 1]) { S.slab(sx * 9.4, 0, 0, 1, 5.2, 0.9); S.slab(sx * 9.4, 5.2, 0, 1.2, 0.3, 1.1); }
		S.arc(0, 5.4, 0, 18.8, 3.4, 1.3, 0.8, { n: 10 });
		S.paint(GOLD).beam([0, 8.4, 0], [0, 7.2, 0], 0.1).cyl(0, 6.4, 0, 0.55, 0.5, 8, 0.75).cyl(0, 5.5, 0, 0.3, 0.9, 8, 0.55).cone(0, 6.9, 0, 0.75, 0.4, 8);
	} },
	// The World War I Memorial, 1929 (Paul Cret): a fluted granite column 115 feet high in Memorial Park, a heroic
	// figure of Peace on top
	ww1memorial: { size: [3.6, 10, 3.6], top: 29, draw(S) { column(S, { h: 30, r: 1.4, base: 2.8, stone: '#d2cec3', steps: 3, taper: 0.85, figure: '#c9c5ba', figH: 3.2 }); } },
	// The Soldiers' and Sailors' Monument, 1871, in Kennedy Plaza: blue granite in steps, four bronze servicemen at its
	// corners, and a bronze America on top
	soldierssailors: { size: [3.6, 5, 3.6], top: 13.6, draw(S) {
		S.paint('#aeb2b4').slab(0, 0, 0, 3.6, 0.5, 3.6).slab(0, 0.5, 0, 2.9, 0.5, 2.9).slab(0, 1, 0, 2.2, 2.6, 2.2).slab(0, 3.6, 0, 1.5, 3.4, 1.5).slab(0, 7, 0, 1.7, 0.3, 1.7).slab(0, 7.3, 0, 1, 2.6, 1);
		for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.figure(sx * 2.45, 1, sz * 2.45, 2.3, BRONZE);
		S.figure(0, 9.9, 0, 3.4, BRONZE);
	} },
	// General Burnside, 1887: a bronze rider on a granite pedestal in Burnside Park
	burnside: { size: [2.9, 3.5, 1.7], top: 8.2, draw(S) { statue(S, { plinth: [2.4, 3.2, 1.2], stone: '#b9b5aa', figure: BRONZE, horse: true, figH: 4.2, steps: 2 }); } },
	// The Bajnotti Fountain, 1902, in Burnside Park: a round granite basin, a bronze group of figures on a rock in it
	bajnotti: { size: [4.6, 2, 4.6], top: 6.4, draw(S) {
		S.paint('#b9b5aa').cyl(0, 0, 0, 4.6, 0.8, 14); S.paint('#6fb3d9').cyl(0, 0.8, 0, 4.2, 0.05, 14); S.paint('#8f8a80').cyl(0, 0.8, 0, 1.8, 1.9, 7, 1);
		for (const [x, z] of [[-0.6, 0], [0.5, 0.4], [0.2, -0.6]]) S.figure(x, 2.5, z, 2.2, BRONZE); S.figure(0, 3.2, 0, 3, BRONZE);
	} },
	// The Cathedral of Saints Peter and Paul, 1889: brownstone, two square towers with no spires, a rose window between
	cathedral: { size: [10, 8, 18], top: 31, draw(S) { church(S, { nave: { hx: 9.5, hz: 17.5, h: 13, up: 6 }, tower: { at: 'twin', w: 5.4, h: 25, belfry: 4, spire: 1.4, cap: 'flat' }, wall: '#8a6450', roof: '#4a4d52', trim: '#9c7660', rose: true, transept: 0.4 }); } },
	// Beneficent Congregational Church, 1810: "Round Top". A Greek temple front and a low dome on a drum
	roundtop: { size: [8.5, 5, 12.5], top: 19, draw(S) {
		S.paint('#e9dfc4').block(0, 0, 1.5, 8.5, 10, 11, { bay: 3.4, floor: 5 }); S.paint('#4a4d52').gable(0, 10, 1.5, 8.5, 11, 2.6, { along: 'z', wall: '#e9dfc4' });
		portico(S, { z: -9.5, w: 13, h: 8.6, n: 4, col: '#f1ead6', deep: 3, r: 0.6, pedUp: 2.2 });
		S.paint('#e9dfc4').cyl(0, 11.2, 2, 4.4, 2.4, 12); S.paint('#8fa39a').dome(0, 13.6, 2, 4.5, 3.6, 12, 3); S.paint('#e9dfc4').cyl(0, 17, 2, 0.6, 1.2, 6); S.paint('#8fa39a').cone(0, 18.2, 2, 0.7, 0.8, 6);
	} },
	// Grace Church, 1846 (Richard Upjohn): brownstone Gothic, a tower at its corner with a tall stone spire
	gracechurch: { size: [7.5, 6, 14], top: 37, draw(S) { church(S, { nave: { hx: 7, hz: 13.5, h: 10, up: 6 }, tower: { at: 'left', w: 4.6, h: 17, belfry: 3.5, spire: 16 }, wall: '#7d5c4a', roof: '#4a4d52', top: '#7d5c4a', glass: '#4a3f6a' }); } },
	// Carrie Tower, 1904, at the corner of Brown's green: a slim red-brick clock tower, 95 feet, a stone top with a
	// copper cap. "Love is strong as death"
	carrietower: { size: [2.6, 9, 2.6], top: 25, draw(S) {
		S.paint('#c9c2b0').slab(0, 0, 0, 2.6, 2.4, 2.6); S.paint('#a4553d').block(0, 2.4, 0, 2.1, 13, 2.1, { bay: 4.2, floor: 6.5 });
		S.paint('#d6ccb0').slab(0, 15.4, 0, 2.4, 0.4, 2.4).slab(0, 15.8, 0, 2, 3.4, 2); S.paint('#f4f1e4'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.disc(Math.sin(a) * 2.04, 17.5, Math.cos(a) * 2.04, 1.25, Math.sin(a), Math.cos(a)); }
		S.paint('#d6ccb0').slab(0, 19.2, 0, 2.3, 0.3, 2.3).cyl(0, 19.5, 0, 1.4, 2.4, 8); S.paint(COPPER).dome(0, 21.9, 0, 1.5, 2, 8, 3).cyl(0, 23.7, 0, 0.1, 1.2, 4);
	} },
	// University Hall, 1770: Brown's first building. Four storeys of red brick, a low hipped roof, a white cupola
	universityhall: { size: [13, 6.5, 5], top: 20, draw(S) {
		civic(S, { body: { hx: 13, hz: 4.6, h: 12.6 }, wall: '#9c5540', trim: '#f1efe8', win: { bay: 2.2, floor: 3.15 }, roof: 'hip', up: 2.6, roofCol: '#5a5d62', cupola: { w: 2.2, h: 2.6, spire: 2.2, cap: 'dome', top: '#8fa39a' } });
		S.paint('#9c5540').block(0, 0, 0, 3, 12.6, 5, { bay: 2, floor: 3.15 }); S.paint('#f1efe8').gable(0, 12.6, 0, 3, 5, 1.6, { along: 'z', over: 0.2, wall: '#f1efe8' });
	} },
	// The Van Wickle Gates, 1901: Brown's front gates. Brick and stone piers, tall wrought iron between, the university's
	// seal over the middle pair (opened twice a year)
	vanwickle: { size: [9, 3, 1], top: 7.6, draw(S) {
		for (const x of [-8.2, -2.4, 2.4, 8.2]) { const big = Math.abs(x) < 3; S.paint('#a4553d').slab(x, 0, 0, big ? 0.8 : 0.6, big ? 4.6 : 3.4, big ? 0.8 : 0.6); S.paint('#d6ccb0').slab(x, big ? 4.6 : 3.4, 0, big ? 0.95 : 0.72, 0.3, big ? 0.95 : 0.72).cyl(x, (big ? 4.6 : 3.4) + 0.3, 0, 0.3, 0.7, 6, 0.42); }
		S.paint('#26292d'); for (let x = -7.4; x <= 7.4; x += 0.55) { if (Math.abs(Math.abs(x) - 2.4) < 0.9 || Math.abs(Math.abs(x) - 8.2) < 0.4) continue; S.slab(x, 0, 0, 0.05, Math.abs(x) < 2 ? 4.2 : 2.9, 0.05); }
		S.slab(0, 4.1, 0, 1.7, 0.12, 0.08).slab(-5.3, 2.8, 0, 2.4, 0.1, 0.08).slab(5.3, 2.8, 0, 2.4, 0.1, 0.08); S.arc(0, 4.2, 0, 3.2, 2, 0.14, 0.14, { n: 6 });
		S.paint(GOLD).disc(0, 5.4, -0.1, 0.55).disc(0, 5.4, 0.1, 0.55, 0, 1);
	} },
	// The Sciences Library, 1971: "the SciLi". Fourteen storeys of raw concrete, slit windows, heavier at the top
	scili: { size: [6.5, 18, 6.5], top: 41, draw(S) {
		S.paint('#3c4046').block(0, 0, 0, 5.5, 4, 5.5, { bay: 2.7, floor: 4 }); S.paint('#b9b5aa').block(0, 4, 0, 6.5, 30, 6.5, { bay: 1.6, floor: 3 }).slab(0, 34, 0, 6.9, 5, 6.9); S.paint('#9a968c').slab(0, 39, 0, 4.5, 1.6, 4.5);
	} },
	// The Point Street Bridge, 1927: a green steel swing bridge, its truss humped over the pier in the middle
	// (laid along its road: nothing can hit it, the road runs through it)
	pointstbridge: { size: [34, 5, 6.5], top: 11.5, over: true, span: true, draw(S) {
		S.paint('#5f8f6e');
		for (const sz of [-1, 1]) {
			const z = sz * 6, top = (x) => 4.6 + 6 * Math.max(0, 1 - Math.abs(x) / 30) ** 1.15, N = 12;
			for (let i = 0; i < N; i++) { const x0 = -33 + i * 5.5, x1 = x0 + 5.5; S.beam([x0, top(x0), z], [x1, top(x1), z], 0.5, 0.5); S.beam([x0, 0.6, z], [x0, top(x0), z], 0.4); S.beam(i % 2 ? [x0, top(x0), z] : [x0, 0.9, z], i % 2 ? [x1, 0.9, z] : [x1, top(x1), z], 0.3); }
			S.beam([33, 0.6, z], [33, top(33), z], 0.4).beam([-33, 0.9, z], [33, 0.9, z], 0.5, 0.6);
		}
		for (const x of [-22, -11, 0, 11, 22]) { const y = 4.6 + 6 * Math.max(0, 1 - Math.abs(x) / 30) ** 1.15; S.beam([x, y, -6], [x, y, 6], 0.35); }
		S.paint('#d8d2c0').slab(0, 11, 0, 1.6, 0.5, 1.6);
	} },
	// The Manchester Street power station: a long brick turbine hall on the river and its three tall stacks in a row
	powerstation: { size: [20, 7, 8], top: 46, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 20, 14, 8, { bay: 4, floor: 7 }); S.paint('#d6ccb0').slab(0, 14, 0, 20.2, 0.5, 8.2); S.paint('#8d99a3').block(0, 14.5, 2, 16, 4, 4, { bay: 4, floor: 4 });
		for (const x of [-11, 0, 11]) { S.paint('#c9c7bf').cyl(x, 14.5, -3, 1.7, 30, 10, 1.15); S.paint('#b3261e').cyl(x, 40, -3, 1.3, 1.6, 10, 1.22); S.paint('#3b3f46').cyl(x, 44.5, -3, 1.2, 0.5, 10); }
	} },
	// The Fox Point Hurricane Barrier, 1966: a concrete dam across the river mouth, three great gates between four
	// towers. (Across the water: nothing can hit it.)
	hurricanebarrier: { size: [26, 5, 3], top: 13, over: true, span: true, draw(S) {
		S.paint(CONCRETE); for (const x of [-21, -7, 7, 21]) { S.slab(x, 0, 0, 2.6, 10.5, 3); S.paint('#9aa39f').slab(x, 10.5, 0, 2.9, 0.4, 3.3); S.paint('#e4e2da').slab(x, 10.9, 0, 1.8, 2, 2.2); S.paint(CONCRETE); }
		S.paint('#56707a'); for (const x of [-14, 0, 14]) { S.slab(x, 4.6, 0.4, 4.6, 4.4, 0.25); S.beam([x - 4, 8.8, 0.4], [x - 4, 6, -2.2], 0.4).beam([x + 4, 8.8, 0.4], [x + 4, 6, -2.2], 0.4); }
		S.paint(CONCRETE).slab(0, 9, -0.9, 23, 0.5, 1.1);
	} },
	// The Providence River Pedestrian Bridge, 2019: a low, wide deck of wood on dark piers, curving between the parks
	pedbridge: { size: [30, 1.5, 4], top: 3.4, over: true, span: true, draw(S) {
		S.paint('#3b3f46'); for (const x of [-20, 0, 20]) S.taper(x, 0, 0, 1.2, 1.6, 1.6, 3.4, 3.2);
		S.paint('#a67c52').slab(0, 1.6, 0, 30, 0.5, 3.6).slab(0, 1.6, -4.4, 12, 0.5, 1.2);
		S.paint('#d8dce2'); for (const sz of [-1, 1]) S.slab(0, 3.0, sz * 3.55, 30, 0.08, 0.05); S.paint('#6b4a32'); for (const x of [-9, 9]) S.slab(x, 2.1, -4.6, 2.2, 0.45, 0.5);
	} },
	// The Iway bridge, 2007: I-195 over the Providence River. A white steel network arch, 400 feet, tilted in over the road
	iwaybridge: { size: [36, 6, 10], top: 17.5, over: true, span: true, draw(S) {
		S.paint('#f1f3f5');
		for (const sz of [-1, 1, 0]) { const z = sz * 9.5, lean = sz * -1.6; let last = null; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, p = [-Math.cos(a) * 35, 1.2 + Math.sin(a) * 16, z + lean * Math.sin(a)]; if (last) S.beam(last, p, 1.1, 1.1); last = p; if (i > 0 && i < 14 && i % 1 === 0) { S.paint('#dfe3e8').beam(p, [p[0] + (i % 2 ? 3.4 : -3.4), 1.4, z], 0.14); S.paint('#f1f3f5'); } } }
		S.paint('#c9c7bf'); for (const sz of [-1, 1]) for (const sx of [-1, 1]) S.slab(sx * 35.4, 0, sz * 9.5, 1.3, 1.6, 1.3);
	} },
	// The Providence Athenaeum, 1838: a small Greek temple in granite on Benefit Street, two Doric columns in its porch
	athenaeum: { size: [7, 4, 10], top: 10.4, draw(S) {
		S.paint('#a9a59b').slab(0, 0, 0, 7, 1.1, 10).block(0, 1.1, 1.5, 7, 6.4, 8.5, { bay: 3.5, floor: 6.4 }).slab(-5.6, 1.1, -8.2, 1.4, 6.4, 1.2).slab(5.6, 1.1, -8.2, 1.4, 6.4, 1.2);
		S.paint('#c2beb2'); for (const x of [-1.9, 1.9]) S.cyl(x, 1.1, -8.6, 0.62, 6.4, 8, 0.5); S.slab(0, 7.5, 0, 7.2, 0.8, 10.1); S.paint('#5a5d62').gable(0, 8.3, 0, 7.2, 10.1, 2, { along: 'z', over: 0.1, wall: '#c2beb2' });
	} },
	// The John Brown House, 1788: a square three-storey Georgian mansion in red brick, a balustrade round its low roof,
	// a small columned porch at the door
	johnbrownhouse: { size: [7.5, 5.5, 6.5], top: 14.2, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 7.5, 10, 6.5, { bay: 2.5, floor: 3.3 }); S.paint('#f1efe8').slab(0, 10, 0, 7.8, 0.4, 6.8); S.paint('#5a5d62').hip(0, 10.4, 0, 7.5, 6.5, 1.8, 0.7, 0.1);
		S.paint('#f1efe8'); for (const [hx, hz, x, z] of [[7.4, 0.06, 0, -6.4], [7.4, 0.06, 0, 6.4], [0.06, 6.4, -7.4, 0], [0.06, 6.4, 7.4, 0]]) S.slab(x, 10.4, z, hx, 0.8, hz);
		S.paint('#a4553d'); for (const x of [-5, 5]) S.slab(x, 10.4, 0, 0.6, 3.6, 0.9);
		S.paint('#f1efe8').block(0, 0, -6.6, 1.8, 10.6, 0.5, { bay: 3.6, floor: 3.5 }); S.gable(0, 10.6, -6.6, 1.8, 0.5, 1.1, { along: 'z', over: 0.1, wall: '#f1efe8' });
		portico(S, { z: -7, w: 4.4, h: 3.3, n: 4, col: '#f1efe8', ped: false, deep: 1.6, r: 0.18, steps: true });
	} },
	// The Old State House, 1762: red brick Georgian, and a square tower up its front with a white belfry (Rhode Island
	// renounced the King here, 4 May 1776)
	oldstatehouse: { size: [6.5, 4.5, 9.5], top: 20.5, draw(S) {
		S.paint('#9c5540').block(0, 0, 1, 6.5, 8.6, 8.5, { bay: 2.6, floor: 4.3 }); S.paint('#5a5d62').hip(0, 8.6, 1, 6.5, 8.5, 2.6, 0.6);
		S.paint('#9c5540').block(0, 0, -8, 2.3, 12.5, 1.6, { bay: 4.6, floor: 4.2 }); S.paint('#f1efe8').slab(0, 12.5, -8, 2.5, 0.3, 1.8).slab(0, 12.8, -8, 1.5, 3, 1.5).slab(0, 0, -9.65, 1.2, 3.2, 0.06);
		S.paint(DARK); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(dx * 1.5, 13.5, -8 + dz * 1.5, dx ? 0.05 : 0.7, 1.8, dz ? 0.05 : 0.7);
		S.paint('#5a5d62').dome(0, 15.8, -8, 1.7, 1.8, 8, 2); S.paint('#f1efe8').cyl(0, 17.5, -8, 0.45, 1.2, 6); S.paint('#5a5d62').cone(0, 18.7, -8, 0.5, 1, 6); S.paint(GOLD).slab(0, 19.7, -8, 0.06, 0.8, 0.06);
	} },
	// The Providence County Courthouse, 1933: red brick Georgian Revival climbing College Hill in steps, with a tall white
	// cupola tower over the middle
	courthouse: { size: [16, 9, 9], top: 44, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 16, 12, 9, { bay: 2.6, floor: 3.4 }).block(0, 12, 1, 12, 7, 7, { bay: 2.6, floor: 3.5 }); S.paint('#e9e4d6').slab(0, 0, -9.1, 16, 3.6, 0.15).slab(0, 12, 0, 16.2, 0.4, 9.2).slab(0, 19, 1, 12.2, 0.4, 7.2);
		S.paint('#a4553d').block(0, 19.4, 1, 4.6, 7, 4.6, { bay: 3, floor: 7 }); S.paint('#5a5d62').hip(-8.5, 19.4, 1, 3.5, 7, 2.4, 0.5, 0).hip(8.5, 19.4, 1, 3.5, 7, 2.4, 0.5, 0);
		S.paint('#f1efe8').slab(0, 26.4, 1, 4.9, 0.4, 4.9).cyl(0, 26.8, 1, 3, 5, 8).cyl(0, 31.8, 1, 3.3, 0.3, 8).cyl(0, 32.1, 1, 2.1, 3.6, 8); S.paint('#f4f1e4'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.disc(Math.sin(a) * 2.8, 29.4, 1 + Math.cos(a) * 2.8, 1.3, Math.sin(a), Math.cos(a)); }
		S.paint('#8fa39a').dome(0, 35.7, 1, 2.2, 2.6, 8, 3); S.paint('#f1efe8').cyl(0, 38.2, 1, 0.5, 1.6, 6); S.paint('#8fa39a').cone(0, 39.8, 1, 0.6, 2.6, 6); S.paint(GOLD).slab(0, 42.4, 1, 0.07, 1.4, 0.07);
	} },
	// The Market House, 1775: three storeys of red brick with a row of arched doorways along the street (the tea was
	// burned outside it in 1775; it is the design school's now)
	markethouse: { size: [5.5, 5.5, 11], top: 14.6, draw(S) {
		S.paint('#9c5540').block(0, 0, 0, 5.5, 10.6, 11, { bay: 2.7, floor: 3.5 }); S.paint('#5a5d62').gable(0, 10.6, 0, 5.5, 11, 3.6, { along: 'z', wall: '#9c5540' });
		S.paint('#2c3644'); for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -9.2 + i * 3.7; S.slab(sx * 5.52, 0, z, 0.05, 2.5, 1.05); S.disc(sx * 5.57, 2.5, z, 1.05, sx, 0, 8); }
		S.paint('#f1efe8').disc(0, 12, -11.05, 0.9);
	} },
	// Roger Williams at Prospect Terrace, 1939: a granite figure 14 feet tall with his hand out over the city he
	// founded, standing in a tall, narrow granite arch at the edge of the hill
	rogerwilliams: { size: [3.2, 5, 2.2], top: 12.6, draw(S) {
		S.paint('#cfcbc0').slab(0, 0, 0, 3.2, 1.4, 2.2).slab(0, 1.4, 0, 2.2, 1.2, 1.5);
		for (const sx of [-1, 1]) S.slab(sx * 2.3, 1.4, 0.7, 0.55, 10.2, 0.9); S.slab(0, 10.6, 0.7, 2.85, 1.2, 0.9).slab(0, 11.8, 0.7, 2.1, 0.7, 0.8);
		S.figure(0, 2.6, 0, 4.6, '#d9d5ca'); S.beam([0.4, 6, -0.3], [1.5, 6.3, -1.2], 0.3);
	} },
	// The Cranston Street Armory, 1907: a yellow-brick castle. Two massive square towers with copper pyramid roofs and
	// corner turrets, and the vast drill hall between them
	cranstonarmory: { size: [30, 8, 11], top: 33, draw(S) {
		S.paint('#d0a85a').block(0, 0, 1, 19, 12, 10, { bay: 3.4, floor: 6 }); S.paint('#6fa392').gable(0, 12, 1, 19, 10, 5.5, { along: 'x', over: 0, wall: '#d0a85a' });
		for (const sx of [-1, 1]) {
			S.paint('#d0a85a').block(sx * 24, 0, 0, 6, 20, 9, { bay: 3, floor: 4 }); S.paint('#b98f48').slab(sx * 24, 20, 0, 6.4, 0.9, 9.4); S.paint('#6fa392').hip(sx * 24, 20.9, 0, 5.4, 8.4, 7, 0.35, 0);
			for (const cx of [-1, 1]) for (const cz of [-1, 1]) { S.paint('#d0a85a').cyl(sx * 24 + cx * 6, 0, cz * 9, 1.5, 23, 8, 1.5, { bay: 2, floor: 4.6 }); S.paint('#6fa392').cone(sx * 24 + cx * 6, 23, cz * 9, 1.8, 4, 8); }
		}
		S.paint('#3b3226').slab(0, 0, -9.05, 2.2, 4.5, 0.08); S.paint('#b98f48').slab(0, 12, -9, 19, 0.9, 0.3);
	} },
	// Rhode Island Hospital: the tall pale ward tower of the 1950s over the low blocks about it, and beside it the red
	// brick Southwest Pavilion of 1900 with its pointed turrets
	rihospital: { size: [20, 12, 11], top: 36, draw(S) {
		S.paint('#d9d2c0').block(0, 0, 0, 20, 9, 9, { bay: 2.6, floor: 3 }); S.paint('#c2beb2').slab(0, 9, 0, 20.2, 0.4, 9.2);
		S.paint('#e2dccb').block(-4, 9.4, 1, 9, 24, 5, { bay: 2.2, floor: 3 }); S.paint('#c2beb2').slab(-4, 33.4, 1, 9.2, 0.5, 5.2).slab(-4, 33.9, 1, 3, 1.8, 2.4); S.paint('#b3261e').slab(-4, 30.6, -4.06, 0.3, 1.6, 0.05).slab(-4, 31.25, -4.06, 0.8, 0.3, 0.05);
		S.paint('#a4553d').block(14, 0, -7.6, 5, 11, 3, { bay: 2.5, floor: 3.6 }); S.paint('#4a4d52').hip(14, 11, -7.6, 5, 3, 3, 0.6, 0.2); for (const sx of [-1, 1]) { S.paint('#a4553d').cyl(14 + sx * 5, 0, -10.4, 1.3, 12.5, 8, 1.3, { bay: 2, floor: 3.6 }); S.paint('#4a4d52').cone(14 + sx * 5, 12.5, -10.4, 1.6, 3.4, 8); }
	} },
	// The Rhode Island Convention Center, 1993: a long hall in pale stone and brick, a great glass drum at its corner
	conventioncenter: { size: [24, 7, 12], top: 19, draw(S) {
		S.paint('#cfc3ae').block(2, 0, 1, 22, 13, 11, { bay: 4.4, floor: 6.5 }); S.paint('#b9785c').slab(2, 0, -10.1, 22, 4.4, 0.12); S.paint('#9aa39f').slab(2, 13, 1, 22.2, 0.5, 11.2).slab(2, 13.5, 1, 15, 1.6, 7);
		S.paint('#8fb5c9').cyl(-19, 0, -7, 5, 15, 12, 5, { bay: 1.3, floor: 3 }); S.paint('#d6d2c6').cyl(-19, 15, -7, 5.3, 0.6, 12); S.paint('#b7d3e0').cone(-19, 15.6, -7, 5, 3, 12);
	} },
	// The arena beside it, 1972 (the glass front is of 2008): a great plain box, its lobby a wall of glass on the street
	arena: { size: [17, 8, 15], top: 17.6, draw(S) {
		S.paint('#b9b5aa').block(0, 0, 1.5, 17, 15, 13.5, { bay: 5.6, floor: 15 }); S.paint('#8a8880').slab(0, 15, 1.5, 17.3, 0.6, 13.8).slab(0, 15.6, 1.5, 11, 1.8, 8);
		S.paint('#8fb5c9').block(0, 0, -13.2, 14, 10, 1.6, { bay: 1.8, floor: 3.3 }); S.paint('#d6d2c6').slab(0, 10, -13.2, 14.3, 0.4, 1.9); S.paint('#1f4fa8').slab(0, 11, -12.4, 6, 1.6, 0.2);
	} },
	// The Providence Performing Arts Center, 1928 (built as Loew's State): a movie palace. A brick and terracotta front on
	// Weybosset Street, a marquee over the pavement and a tall upright sign over that
	ppac: { size: [9, 8, 17], top: 22, draw(S) {
		S.paint('#a4553d').block(0, 0, 1, 9, 16, 16, { bay: 4.4, floor: 16 }); S.paint('#e2d6c0').block(0, 0, -15.4, 9, 13, 0.5, { bay: 2.2, floor: 4.3 }).slab(0, 13, -15.4, 9.3, 0.7, 0.7).slab(0, 16, 1, 9.2, 0.5, 16.2); S.paint('#8a8880').block(0, 16.5, 9, 8, 5, 7, null);
		S.paint('#26292d').slab(0, 3.4, -17, 4.6, 1.1, 1.3); S.paint('#ffd27a').slab(0, 3.3, -17, 4.7, 0.12, 1.4).slab(0, 4.5, -17, 4.7, 0.1, 1.4); S.paint('#b3261e').slab(-3.2, 6.4, -16.3, 0.5, 11, 0.9); S.paint('#ffd27a').slab(-3.2, 6.6, -16.3, 0.3, 10.6, 0.96);
	} },
	// The Church of the Holy Ghost, 1909, on Federal Hill: the Italian parish. Red brick Italian Gothic, its front after
	// the Frari in Venice with a little cupola on each of its three peaks, its bell tower after St Mark's
	holyghost: { size: [8, 6, 14.5], top: 31, draw(S) { church(S, { nave: { hx: 7.2, hz: 14, h: 11, up: 4 }, tower: { at: 'left', w: 4.2, h: 21, belfry: 4, spire: 6, cap: 'pyramid' }, wall: '#a4553d', roof: '#5a5d62', trim: '#efe6cf', top: '#6f8f80', rose: true, apse: true }); S.paint('#efe6cf'); for (const x of [-1.4, 2.2, 5.8]) { S.slab(x, 15, -13.6, 0.5, 1.3, 0.5); S.cone(x, 16.3, -13.6, 0.6, 1, 6); } } },
	// The fountain in DePasquale Square, off Atwells Avenue: a round basin and two tiers
	depasquale: { size: [3.6, 2, 3.6], top: 5.8, draw(S) { fountain(S, { r: 3.6, levels: 2, stone: '#c9c2b0', figure: null }); S.paint('#c9c2b0').cyl(0, 3.8, 0, 0.3, 1.3, 6, 0.18).dome(0, 5.1, 0, 0.4, 0.6, 6, 2); } },
	// Hope High School, 1936: Georgian Revival in red brick on its hill, a white cupola over the middle
	hopehigh: { size: [20, 6, 8], top: 23, draw(S) {
		civic(S, { body: { hx: 9, hz: 7, h: 13 }, wall: '#a4553d', trim: '#f1efe8', win: { bay: 2.6, floor: 3.3 }, roof: 'hip', up: 3, roofCol: '#5a5d62', wings: { hx: 5.5, hz: 6, h: 11, roof: 'hip', up: 2.4 }, cupola: { w: 2.6, h: 3, spire: 3.4, top: '#8fa39a' }, portico: { n: 4, w: 8, h: 8.6, deep: 1.4, r: 0.36, pedUp: 1.6 } });
	} },
	// Classical High School, 1970: raw concrete, flat-roofed, in long low blocks with bands of window
	classicalhigh: { size: [18, 5, 9], top: 12.6, draw(S) {
		S.paint('#b9b5aa').block(0, 0, 1, 18, 10, 8, { bay: 2.2, floor: 3.3 }); S.paint('#9a968c').slab(0, 10, 1, 18.3, 0.8, 8.3).slab(-10, 10.8, 1, 4, 1.6, 4); S.paint('#b9b5aa').slab(8, 0, -8, 6, 6.6, 1.4); S.paint('#3c4046').slab(8, 0.4, -9.45, 4.6, 2.8, 0.06);
	} },
	// The museum of the design school: the Chace Center of 2008, a pale box of glass and brick, against the old brick
	// galleries on the hill behind it
	risdmuseum: { size: [10, 6, 8], top: 14.6, draw(S) {
		S.paint('#a4553d').block(3, 0, 3, 7, 10, 5, { bay: 2.8, floor: 3.3 }); S.paint('#5a5d62').hip(3, 10, 3, 7, 5, 2.4, 0.6); S.paint('#d6d2c6').block(-3, 0, -3.5, 7, 13, 4.5, { bay: 3.5, floor: 4.3 }); S.paint('#8fb5c9').slab(-3, 0.3, -8.05, 5.6, 4, 0.06).slab(-9.6, 5, -8.05, 0.4, 8, 0.06); S.paint('#b9b5aa').slab(-3, 13, -3.5, 7.2, 0.4, 4.7);
	} },
	// Kennedy Plaza: the bus terminal in the middle of the square, a long low building of brick with a clock tower
	kennedyterminal: { size: [12, 3, 4], top: 13.6, draw(S) {
		S.paint('#b0745a').block(0, 0, 0, 12, 4.6, 3.4, { bay: 2.4, floor: 4.6 }); S.paint('#5f8f80').hip(0, 4.6, 0, 12, 3.4, 2.2, 0.8, 0.9);
		S.paint('#b0745a').slab(0, 0, 0, 1.5, 9, 1.5); S.paint('#f4f1e4'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.disc(Math.sin(a) * 1.54, 7.6, Math.cos(a) * 1.54, 1, Math.sin(a), Math.cos(a)); } S.paint('#5f8f80').slab(0, 9, 0, 1.7, 0.25, 1.7).hip(0, 9.25, 0, 1.5, 1.5, 3.2, 0, 0.1); S.paint(GOLD).slab(0, 12.4, 0, 0.05, 1, 0.05);
	} },
	// Waterplace Park, 1994: the round basin where the rivers were uncovered, a stone amphitheatre stepping down to the
	// water and a pavilion with a pointed roof on its rim
	waterplace: { shrink: 0.85, size: [13, 2, 13], top: 10.6, draw(S) {
		S.paint('#b9b5aa').cyl(0, 0, 0, 13, 0.5, 18); S.paint('#3f86c9').cyl(0, 0.5, 0, 9.6, 0.06, 18); for (let i = 0; i < 4; i++) { S.paint(i % 2 ? '#c9c5ba' : '#b9b5aa'); S.beam([-11.6 + i * 0.9, 0.5 + (3 - i) * 0.45, -4], [-11.6 + i * 0.9, 0.5 + (3 - i) * 0.45, 4], 0.9, 0.5 + (3 - i) * 0.9); }
		S.paint('#b0745a').cyl(8.6, 0.5, -8.6, 2.2, 5, 8, 2.2, { bay: 1.7, floor: 5 }); S.paint('#5f8f80').cone(8.6, 5.5, -8.6, 2.8, 4, 8); S.paint(GOLD).slab(8.6, 9.5, -8.6, 0.05, 1, 0.05);
		S.paint('#d8dce2').cyl(0, 0.56, 0, 0.5, 0.5, 8); S.paint('#e8f2f8').cone(0, 1.06, 0, 0.3, 4, 6);
	} },
	// Sayles Hall, 1881, on Brown's green: Romanesque in pink-grey granite, a tower with a pointed roof up its front
	sayleshall: { size: [7, 5, 12], top: 24, draw(S) { church(S, { nave: { hx: 6.6, hz: 11.5, h: 9, up: 5.6 }, tower: { at: 'mid', w: 4.4, h: 15.5, belfry: 2.4, spire: 5.6, cap: 'pyramid', out: 1.4 }, wall: '#a8948a', roof: '#5a5d62', trim: '#bca89c', top: '#5a5d62', glass: '#33475c', door: '#4e3629' }); } },
	// The John Hay Library, 1910: a low block of white marble across the street from the gates
	johnhay: { size: [11, 5, 7], top: 11.4, draw(S) { civic(S, { body: { hx: 11, hz: 7, h: 10 }, wall: '#e9e8e2', trim: '#f4f4f0', base: '#d6d5cf', win: { bay: 2.8, floor: 5 }, roof: 'flat', portico: { n: 4, w: 6, h: 7, deep: 1.2, r: 0.4, ped: false } }); S.paint('#f4f4f0').slab(0, 10.4, 0, 9, 0.9, 5.4); } },
	// The Federal Building, 1908, across the end of Kennedy Plaza from City Hall: Beaux-Arts in pale stone, with tall
	// columns and sculpture at its ends
	federalbuilding: { shrink: 0.85, size: [13, 6, 8], top: 15.4, draw(S) {
		S.paint('#d9d5c8').block(0, 0, 0, 13, 13, 8, { bay: 2.6, floor: 4.3 }); S.paint('#e9e6dc').slab(0, 13, 0, 13.3, 0.8, 8.3).slab(0, 13.8, 0, 12.4, 1.4, 7.4);
		for (let i = 0; i < 6; i++) S.cyl(-6 + i * 2.4, 4.4, -8.2, 0.4, 8.6, 6, 0.34); S.slab(0, 0, -8.3, 8, 4.4, 0.5); for (const sx of [-1, 1]) { S.slab(sx * 11, 0, -8.6, 1.3, 3, 0.8); S.figure(sx * 11, 3, -8.6, 2.4, '#c9c5ba'); }
	} },
	// The Old Stone Bank, 1854 and 1898: a granite bank on South Main Street, a front of tall Corinthian columns under a
	// pediment, and over it a gold dome with a lantern
	oldstonebank: { size: [8, 5, 10], top: 20.4, draw(S) {
		S.paint('#b9b5aa').block(0, 0, 1, 8, 9, 9, { bay: 3.2, floor: 9 }); S.paint('#c9c5ba').slab(0, 9, 1, 8.2, 0.6, 9.2); portico(S, { z: -8, w: 10, h: 8, n: 4, col: '#c9c5ba', deep: 2, r: 0.5, pedUp: 1.8 });
		S.paint('#b9b5aa').cyl(0, 9.6, 1, 5, 2.4, 12); S.paint(GOLD).dome(0, 12, 1, 5, 5, 12, 4); S.paint('#c9c5ba').cyl(0, 16.8, 1, 0.8, 1.6, 8); S.paint(GOLD).cone(0, 18.4, 1, 0.9, 2, 8);
	} },
	// The First Unitarian Church, 1816: pale grey stone, a pedimented porch of columns, and over it a tower and a tall
	// white spire (190 feet)
	firstunitarian: { size: [8, 6, 12], top: 41, draw(S) {
		church(S, { nave: { hx: 7.6, hz: 10, h: 10, up: 4 }, tower: { at: 'mid', w: 4.6, h: 17, belfry: 0, spire: 0, cap: 'none', out: -1.2 }, wall: '#c9c7bf', roof: '#4a4d52', glass: '#44506a', door: '#2f3a2c' });
		portico(S, { z: -10, w: 10, h: 8.6, n: 4, col: '#f1efe8', deep: 2.4, r: 0.5, pedUp: 1.9 });
		const z = -6.5; S.paint('#f1efe8').slab(0, 17, z, 2.6, 0.3, 2.6).cyl(0, 17.3, z, 1.9, 4, 8).cyl(0, 21.3, z, 2.1, 0.25, 8).cyl(0, 21.55, z, 1.4, 3.2, 8).cyl(0, 24.75, z, 1.55, 0.2, 8); S.paint(DARK); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.slab(Math.sin(a) * 1.82, 18, z + Math.cos(a) * 1.82, i % 2 ? 0.05 : 0.55, 2.4, i % 2 ? 0.55 : 0.05); }
		S.paint('#f1efe8').cone(0, 24.95, z, 1.3, 14.6, 8); S.paint(GOLD).slab(0, 39.5, z, 0.06, 1.2, 0.06);
	} },
	// The old Union Station, 1898, along the north side of Kennedy Plaza: a row of buildings in yellow brick under red
	// hipped roofs, the largest in the middle (offices and a food hall now)
	unionstation: { shrink: 0.75, size: [28, 5, 6], top: 14.4, draw(S) {
		for (const [x, hx, h, hz] of [[0, 8, 9.6, 6], [-17, 5, 7.4, 5], [17, 5, 7.4, 5], [-25.5, 2.5, 6, 4.4], [25.5, 2.5, 6, 4.4]]) { S.paint('#d8b96a').block(x, 0, 0, hx, h, hz, { bay: 2.8, floor: h > 9 ? 4.8 : 3.7 }); S.paint('#b98a4a').slab(x, h, 0, hx + 0.25, 0.35, hz + 0.25); S.paint('#a8402f').hip(x, h + 0.35, 0, hx, hz, hx > 6 ? 4.2 : 3, 0.6, 0.4); }
		S.paint('#d8b96a').slab(-11, 0, 0, 1.4, 5, 3).slab(11, 0, 0, 1.4, 5, 3); S.paint('#33475c'); for (const x of [-4, 0, 4]) { S.slab(x, 0.4, -6.04, 1.2, 4, 0.04); S.disc(x, 4.4, -6.06, 1.2); }
	} },
	// One Citizens Plaza, 1991: a wedge of red brick and granite, its point at the place where the two rivers meet
	onecitizens: { shrink: 0.85, size: [9, 16, 10], top: 34, draw(S) {
		S.paint('#b9b5aa').cyl(0, 0, 0, 10, 4, 3, 10, { bay: 3, floor: 4 }); S.paint('#a85a44').cyl(0, 4, 0, 10, 27, 3, 10, { bay: 2.2, floor: 3.4 }); S.paint('#b9b5aa').cyl(0, 31, 0, 10.3, 0.6, 3); S.paint('#5f8f80').cyl(0, 31.6, 0, 7, 2.2, 3, 5);
	} },
	// The Hospital Trust building, 1920: a Renaissance palace drawn up to eleven storeys, marble below and limestone above
	// (the design school's library is in its banking hall)
	hospitaltrust: { shrink: 0.75, size: [11, 16, 10], top: 34.6, draw(S) { S.paint('#e9e8e2').block(0, 0, 0, 11, 8, 10, { bay: 3.6, floor: 8 }); S.paint('#d6ccb0').block(0, 8, 0, 11, 23, 10, { bay: 2.4, floor: 3.3 }); S.paint('#e2dccb').slab(0, 8, 0, 11.2, 0.4, 10.2).slab(0, 31, 0, 11.7, 1, 10.7); S.paint('#c9bfa6').block(0, 32, 0, 10, 2.6, 9, { bay: 2.4, floor: 2.6 }); } },
	// The Cathedral of St. John, 1810 (shut since 2012): grey stone, pointed windows on a plain box, a square tower at
	// its west end with a wooden belfry on it
	stjohncathedral: { size: [7, 5, 12], top: 24, draw(S) { church(S, { nave: { hx: 7, hz: 10.5, h: 9, up: 3.6 }, tower: { at: 'mid', w: 4.8, h: 14, belfry: 3.4, spire: 5, cap: 'dome', out: 3 }, wall: '#9a968c', roof: '#4a4d52', trim: '#f1efe8', top: '#6f8f80', glass: '#44506a' }); } },
	// The State Arsenal, 1843, on Benefit Street: a Gothic front of stuccoed stone between two eight-sided towers with
	// battlements
	statearsenal: { size: [7, 4.5, 8], top: 13, draw(S) {
		S.paint('#b9ad92').block(0, 0, 1, 5.5, 8.4, 7, { bay: 2.8, floor: 4.2 }); S.paint('#4a4d52').gable(0, 8.4, 1, 5.5, 7, 2.6, { along: 'z', wall: '#b9ad92' });
		for (const sx of [-1, 1]) { S.paint('#b9ad92').cyl(sx * 5.6, 0, -6, 1.5, 11, 8, 1.5, { bay: 1.2, floor: 5.5 }); S.paint('#a59a80'); for (let i = 0; i < 8; i += 2) { const a = (i + 0.5) / 8 * Math.PI * 2; S.slab(sx * 5.6 + Math.sin(a) * 1.25, 11, -6 + Math.cos(a) * 1.25, 0.3, 0.9, 0.3); } }
		S.paint('#3b3226').slab(0, 0, -6.05, 1.2, 3.2, 0.05);
	} },
	// Central Congregational Church, 1893: Renaissance, in yellow brick, with two towers on its front and a tiled dome
	// (under green copper now)
	centralcong: { size: [10, 7, 12], top: 26, draw(S) {
		church(S, { nave: { hx: 8.6, hz: 11.5, h: 11, up: 3.4 }, tower: { at: 'twin', w: 4.2, h: 16, belfry: 3, spire: 3.6, cap: 'dome' }, wall: '#d8bf7a', roof: '#a8502f', trim: '#efe6cf', top: COPPER, rose: true });
		S.paint('#d8bf7a').cyl(0, 13.5, 3, 5, 2.4, 12); S.paint(COPPER).dome(0, 15.9, 3, 5.2, 5, 12, 4); S.paint('#efe6cf').cyl(0, 20.6, 3, 0.6, 1.3, 6); S.paint(COPPER).cone(0, 21.9, 3, 0.7, 1.2, 6);
	} },
	// The Hiker, by Theo Alice Ruggles Kitson: a bronze soldier of the Spanish-American War, rifle across his body, on a
	// rough granite boulder at the edge of Kennedy Plaza
	hiker: { size: [1.6, 2, 1.6], top: 5.2, draw(S) { S.paint('#9a968c').taper(0, 0, 0, 1.6, 1.6, 2.2, 1, 1.1); S.figure(0, 2.2, 0, 2.6, BRONZE); S.beam([-0.7, 3.4, -0.35], [0.7, 4.1, -0.35], 0.1).cyl(0, 4.75, 0, 0.45, 0.08, 8); } },
	// The Gun Totem, 2001 (Boris Bally): a twelve-foot concrete obelisk with a thousand handed-in guns set in it
	guntotem: { size: [1.2, 2, 1.2], top: 4.6, draw(S) {
		S.paint('#8a8880').slab(0, 0, 0, 1.2, 0.3, 1.2).taper(0, 0.3, 0, 0.5, 0.5, 3.7, 0.36, 0.36); S.paint('#3b3f46'); for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, r = 0.5 - i * 0.018; S.slab(Math.sin(a) * r, 0.6 + i * 0.5, Math.cos(a) * r, k % 2 ? 0.03 : 0.2, 0.12, k % 2 ? 0.2 : 0.03); }
		S.paint('#8a8880').hip(0, 4, 0, 0.36, 0.36, 0.5, 0, 0);
	} },
	// The Irish Famine Memorial, 2007, on the river walk: three bronze figures, larger than life, on a round stone base,
	// and a low wall that tells the story
	irishfamine: { size: [3, 1.5, 3], top: 4.6, draw(S) {
		S.paint('#b9b5aa').cyl(0, 0, 0, 2.2, 0.9, 12).slab(0, 0, 2.6, 3, 1.2, 0.25); S.figure(-0.5, 0.9, 0, 3.4, BRONZE); S.figure(0.6, 0.9, 0.3, 3, BRONZE); S.paint(BRONZE).slab(0.3, 0.9, -0.8, 0.5, 1.5, 0.4).slab(0.3, 2.4, -0.8, 0.3, 0.5, 0.3);
	} },
	// South Street Landing: the South Street power station of 1912-52, put back to use in 2017. Tall walls of red brick
	// with great arched windows to the river
	southstreetlanding: { size: [24, 9, 8], top: 22, draw(S) {
		S.paint('#a4553d').slab(0, 0, 0, 24, 19, 8); S.paint('#d6ccb0').slab(0, 19, 0, 24.3, 0.7, 8.3).slab(0, 0, 0, 24.1, 1.6, 8.1); S.paint('#8d99a3').slab(0, 19.7, 0, 18, 2.2, 5);
		S.paint('#5d7f99'); for (let i = 0; i < 7; i++) { const x = -19.5 + i * 6.5; for (const sz of [-1, 1]) { S.slab(x, 2.4, sz * 8.04, 1.9, 10, 0.04); S.disc(x, 12.4, sz * 8.08, 1.9, 0, sz, 8); } }
	} },
	// The Wexford Innovation Center, 2019, on the old highway land: seven storeys, its river side all glass with a bend
	// in the middle
	wexford: { size: [15, 12, 8], top: 26, draw(S) {
		S.paint('#8fb5c9').block(-7.2, 0, -0.6, 7.8, 24.5, 7.4, { bay: 1.5, floor: 3.5 }); S.paint('#9fc3d6').block(7.2, 0, 0.6, 7.8, 24.5, 7.4, { bay: 1.5, floor: 3.5 }); S.paint('#c9ced4').slab(0, 24.5, 0, 15.2, 0.5, 8.2).slab(0, 25, 0, 9, 1, 4); S.paint('#6b7079').slab(0, 0, 8, 15, 24.5, 0.1);
	} },
	// Barnaby Castle, 1875, on Broadway: a showy Victorian house, a round tower at its corner under a pointed roof, and
	// a glass house on its side
	barnabycastle: { size: [8, 5, 6.5], top: 17.4, draw(S) {
		house(S, { hx: 6, hz: 6, floors: 3, wall: '#b08a5a', roof: 'mansard', roofCol: '#4a3a3a', trim: '#e9e2cf', chimneys: 2, bay: 2.4 });
		S.paint('#b08a5a').cyl(-5.4, 0, -5.4, 2, 12.4, 8, 2, { bay: 1.6, floor: 3 }); S.paint('#4a3a3a').cone(-5.4, 12.4, -5.4, 2.4, 5, 8); S.paint('#b7d3e0').block(7.2, 0, 1, 1.4, 3.4, 3, { bay: 1, floor: 3.4 }); S.paint('#8fb5c9').gable(7.2, 3.4, 1, 1.4, 3, 1, { along: 'z', over: 0 });
	} },
	// The Masonic Temple, begun 1927 and left a shell for seventy years (a hotel since 2007): pale limestone, a row of
	// giant Ionic columns across its upper floors, facing the State House
	masonictemple: { size: [14, 9, 6], top: 20, draw(S) {
		S.paint('#d9d5c8').block(0, 0, 0.6, 14, 18.6, 5.4, { bay: 2.8, floor: 3.7 }).slab(0, 0, -5.4, 14, 6, 0.6); S.paint('#e9e6dc'); for (let i = 0; i < 8; i++) S.cyl(-12 + i * 3.43, 6, -5.3, 0.55, 10, 6, 0.46); S.slab(0, 16, -5.3, 13.4, 1.2, 0.8).slab(0, 18.6, 0.6, 14.3, 0.8, 5.7);
	} },
	// The Waterplace towers, 2009: two towers of flats in brick and glass with balconies, over the basin
	waterplacetowers: { shrink: 0.8, size: [16, 20, 7], top: 44, draw(S) {
		S.paint('#b9b5aa').block(0, 0, 0, 16, 6, 7, { bay: 3, floor: 3 }); for (const [x, h] of [[-9, 37], [9, 32]]) { S.paint('#b0745a').block(x, 6, 0, 5.4, h, 5.6, { bay: 1.8, floor: 3 }); S.paint('#8fb5c9').block(x, 6, -5.7, 3, h, 0.5, { bay: 1.5, floor: 3 }); S.paint('#d6d2c6').slab(x, 6 + h, 0, 5.6, 0.5, 5.8).slab(x, 6.5 + h, 0, 2.6, 1.3, 2.6); }
	} },
	// St. Joseph's Church, 1853, on Hope Street: squared stone with brownstone trim, a steep roof, and a square tower
	// standing out from the middle of its front
	stjosephs: { size: [6.5, 6, 13], top: 24, draw(S) { church(S, { nave: { hx: 6.2, hz: 11.5, h: 9.5, up: 6 }, tower: { at: 'mid', w: 4.6, h: 17, belfry: 3.6, spire: 1.2, cap: 'flat', out: 3 }, wall: '#8f887a', roof: '#4a4d52', trim: '#8a6450', glass: '#4a3f6a' }); } },
	// The Fleur-de-Lys Studios, 1885, on Thomas Street: a narrow artists' house, half-timbered, with modelled plaster
	// panels between its timbers
	fleurdelys: { size: [3.6, 5, 6], top: 12.4, draw(S) {
		S.paint('#d9b25a').block(0, 0, 0, 3.6, 7.6, 6, { bay: 2.4, floor: 3.8 }); S.paint('#4a3a30').gable(0, 7.6, 0, 3.6, 6, 4.6, { along: 'z', wall: '#d9b25a' });
		for (const x of [-3.5, -1.2, 1.2, 3.5]) S.slab(x, 0, -6.04, 0.12, 7.6, 0.05); for (const y of [3.6, 7.4]) S.slab(0, y, -6.05, 3.6, 0.2, 0.06); S.beam([-3.5, 7.6, -6.06], [0, 11.9, -6.06], 0.16).beam([3.5, 7.6, -6.06], [0, 11.9, -6.06], 0.16);
	} },
	// ================================================================ East Providence
	// East Providence City Hall, late 1970s (the 1888 Town Hall burned in 1976): a plain modern building in red brick,
	// flat-roofed, set back from Taunton Avenue behind its lawn and flagpoles
	epcityhall: { size: [13, 5, 9], top: 13, draw(S) {
		S.paint('#a85e48').block(0, 0, 1, 13, 10, 8, { bay: 2.4, floor: 3.3 }); S.paint('#d6d2c6').slab(0, 10, 1, 13.2, 0.5, 8.2).slab(0, 0, -7.4, 4.2, 10.6, 0.5);
		S.paint('#5d7f99').slab(0, 0, -7.95, 2.6, 8.6, 0.08); S.paint('#3b3f46').slab(0, 10.5, 2, 4, 1.4, 3);
		S.paint('#d8dce2'); for (const x of [-9.5, -8, 8, 9.5]) S.cyl(x, 0, -8.4, 0.07, 9, 4); S.paint('#b3261e').slab(-9, 7.6, -8.4, 0.5, 0.7, 0.03); S.paint('#1f4fa8').slab(8.6, 7.6, -8.4, 0.5, 0.7, 0.03);
	} },
	// East Providence High School, 2021: one very long four-storey bar of brick, its front broken into bays that step
	// out and in, two greenhouses on the roof. Home of Townie Pride (crimson and white)
	ephs: { size: [33, 7, 9], top: 17.5, draw(S) {
		S.paint('#a65a44').block(0, 0, 1, 33, 14, 8, { bay: 2.6, floor: 3.5 });
		for (const x of [-25, -12.5, 12.5, 25]) { S.paint('#b98a6a').block(x, 0, -7.4, 4, 14, 0.9, { bay: 2.6, floor: 3.5 }); }
		S.paint('#8fb5c9').block(0, 0, -7.8, 5, 14.6, 1.2, { bay: 1.6, floor: 3.5 }); S.paint('#9e1b32').slab(0, 14.6, -7.8, 5.3, 0.6, 1.4).slab(0, 3.6, -9.1, 5.2, 0.35, 0.9);
		S.paint('#d6d2c6').slab(0, 14, 1, 33.2, 0.4, 8.2); for (const x of [-18, 18]) { S.paint('#cfe3ea').slab(x, 14.4, 2, 3.4, 1.6, 2); S.gable(x, 16, 2, 3.4, 2, 1, { along: 'x', over: 0, wall: '#cfe3ea' }); }
	} },
	// Pierce Memorial Field, 1939: a WPA stadium in an old gravel pit. A sunk bowl with rough stone walls, the grandstand
	// along one side, the field in the middle
	piercefield: { size: [26, 2.5, 17], top: 7.5, draw(S) {
		S.paint('#8f8a80'); for (const [x, z, hx, hz] of [[0, -16.3, 26, 0.7], [0, 16.3, 26, 0.7], [-25.3, 0, 0.7, 17], [25.3, 0, 0.7, 17]]) S.slab(x, 0, z, hx, 2.6, hz);
		S.paint('#4f9a52').slab(0, 0, -2, 20, 0.12, 10); S.paint('#f2f4f6'); for (const x of [-20, -10, 0, 10, 20]) S.slab(x, 0.12, -2, 0.12, 0.02, 10); S.paint('#b0553f').slab(0, 0, -2, 23.5, 0.06, 13);
		S.paint('#9a968c'); for (let i = 0; i < 5; i++) S.slab(0, 0, 11.5 + i * 0.9, 20, 1 + i * 0.9, 0.45); S.paint('#9e1b32').slab(0, 5.5, 15.4, 20, 0.25, 0.5);
		S.paint('#d8dce2'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { S.cyl(sx * 23, 0, sz * 14, 0.14, 7, 4); S.slab(sx * 23, 7, sz * 14, 0.9, 0.5, 0.12); }
	} },
	// Weaver Memorial Library, 1938: one storey of red brick under a hipped roof, a white cupola on the middle of the
	// ridge (after the court house at Williamsburg)
	weaverlibrary: { size: [11, 3, 7], top: 12.4, draw(S) { civic(S, { body: { hx: 11, hz: 7, h: 5 }, wall: '#a85e48', trim: '#f1efe8', win: { bay: 2.8, floor: 5 }, roof: 'hip', up: 3.4, roofCol: '#5a5d62', cupola: { w: 2, h: 2.2, spire: 1.6, cap: 'dome', top: '#5a5d62' }, portico: { n: 4, w: 5, h: 4.6, deep: 1.6, r: 0.22, pedUp: 1 } }); } },
	// The Crook Point Bascule Bridge, 1908: the "Stuck-Up Bridge". A railway drawbridge left open since 1976, its rusty
	// truss locked at 64 degrees over the Seekonk, its low trestle on stone piers either side. (In the river: nothing can hit it.)
	crookpoint: { size: [24, 14, 3], top: 30, over: true, span: true, draw(S, b) {
		const W = Math.max(24, (b && b.span) || 0), piers = []; for (const sx of [-1, 1]) for (let x = 12; x < W - 1; x += 9) piers.push(sx * x);   // (its low trestle, a stone pier each 9 m out to each bank)
		S.paint('#8f8a80'); for (const x of piers) S.taper(x, 0, 0, 1.5, 2.8, 2.6, 1.1, 2.4); S.taper(-3.5, 0, 0, 2.6, 3, 3, 2.2, 2.6); S.taper(4, 0, 0, 2, 3, 2.6, 1.6, 2.6);
		S.paint('#5a3a2c'); for (const [x0, x1] of [[-W, -5.5], [5, W]]) for (const sz of [-1, 1]) S.beam([x0, 3.1, sz * 1.5], [x1, 3.1, sz * 1.5], 0.4, 1);
		const A = 64 * Math.PI / 180, ux = Math.cos(A), uy = Math.sin(A), nx = -uy, ny = ux, L = 27, D = 4.4, at = (s, d, z) => [-3 + ux * s + nx * d, 3.6 + uy * s + ny * d, z];
		S.paint('#6b4433');
		for (const sz of [-1, 1]) { const z = sz * 1.9; S.beam(at(0, 0, z), at(L, 0, z), 0.5).beam(at(0, D, z), at(L, D * 0.6, z), 0.5); for (let i = 0; i <= 6; i++) { const s = i * L / 6, d = D - (D * 0.4) * i / 6; S.beam(at(s, 0, z), at(s, d, z), 0.3); if (i < 6) S.beam(i % 2 ? at(s, d, z) : at(s, 0, z), i % 2 ? at(s + L / 6, 0, z) : at(s + L / 6, D - (D * 0.4) * (i + 1) / 6, z), 0.24); } }
		for (let i = 0; i <= 6; i += 2) { const s = i * L / 6, d = D - (D * 0.4) * i / 6; S.beam(at(s, d, -1.9), at(s, d, 1.9), 0.26).beam(at(s, 0, -1.9), at(s, 0, 1.9), 0.26); }
		S.paint('#4d3a30').slab(-6.2, 3.6, 0, 1.7, 5.4, 2.3).beam(at(0, 2, -2.1), [-6.2, 8.4, -2.1], 0.5).beam(at(0, 2, 2.1), [-6.2, 8.4, 2.1], 0.5);   // (the counterweight, behind the hinge)
	} },
	// George Redman Linear Park, 2015: the stone-faced arches of the 1930 Washington Bridge, kept as a park beside the
	// highway, with its stone pylons at the ends
	redmanpark: { size: [30, 3, 3.4], top: 9.5, over: true, span: true, draw(S, b) {
		const L = Math.max(30, (b && b.span) || 0), n = Math.max(4, Math.round(L / 7.5)), w = 2 * L / n;   // (as many arches as reach from bank to bank)
		S.paint('#b3ad9e').slab(0, 3.6, 0, L, 1.1, 3.2); S.paint('#9a9488'); for (let i = 0; i < n; i++) { const x = -L + (i + 0.5) * w; S.arc(x, 0.4, -3, w - 2.6, 3.4, 1.3, 0.7, { n: 6 }).arc(x, 0.4, 3, w - 2.6, 3.4, 1.3, 0.7, { n: 6 }); }
		for (let i = 0; i <= n; i++) S.slab(-L + i * w, 0, 0, 1.2, 3.8, 3.3);
		S.paint('#c9c4b6'); for (const x of [-L + 1.4, L - 1.4]) for (const sz of [-1, 1]) { S.slab(x, 4.7, sz * 3, 1.2, 3.8, 0.45); S.slab(x, 8.5, sz * 3, 0.9, 0.5, 0.36); S.paint(BRONZE).slab(x, 5.6, sz * 3.47, 0.6, 1, 0.02); S.paint('#c9c4b6'); }
		S.paint('#d8dce2'); for (const sz of [-1, 1]) S.slab(0, 5.6, sz * 3.1, L - 3, 0.07, 0.05); S.paint('#4f8a3c'); for (let i = 1; i < n; i += 2) S.slab(-L + i * w, 4.7, 1.6, 1.6, 0.5, 0.6);
	} },
	// The new westbound Washington Bridge, being built (the 1968 span came down in 2025; this one is due in 2028): a
	// crane on a barge, and the first piers standing in the river
	bridgeworks: { size: [15, 6, 4], top: 27, over: true, draw(S) {
		S.paint(CONCRETE); for (const x of [-12, -4, 12]) { S.slab(x, 0, 0, 1.3, 5 + (x + 12) * 0.05, 3); S.paint('#b3261e'); for (const sz of [-1, 1]) S.slab(x, 5 + (x + 12) * 0.05, sz * 2, 0.08, 1.3, 0.08); S.paint(CONCRETE); }
		S.paint('#4a4f57').slab(5, 0, 0, 5.5, 1, 3.4); S.paint('#e8a23a').slab(4, 1, 0.3, 2, 2.6, 1.8).beam([5, 3, 0.3], [-5, 25.5, 0.3], 0.5); S.paint('#3b3f46').slab(6.4, 1, 0.3, 1.2, 1.6, 1.6).beam([-5, 25.5, 0.3], [-5, 9, 0.3], 0.06);
		S.paint('#e8a23a').slab(-5, 8, 0.3, 0.35, 1, 0.35);
	} },
	// The Dexter Road tank farm: nine white fuel tanks off the Henderson Bridge approach (the biggest 46 metres across)
	tankfarm: { size: [24, 4, 16], top: 9.5, draw(S) {
		for (const [x, z, r, h] of [[-15, -7, 8, 8], [3, -8, 7.5, 7.4], [18, -9, 5.5, 8.6], [-14, 8, 7.5, 7], [3, 8, 7.2, 8.8], [18, 6, 5, 6.4]]) { S.paint('#eceee9').cyl(x, 0, z, r, h, 14); S.paint('#d4d8d2').cone(x, h, z, r, 0.7, 14); S.paint('#8d99a3').beam([x + r + 0.2, 0, z], [x + r * 0.5, h, z + r * 0.87], 0.3, 0.1); }
		S.paint('#8f958c').slab(0, 0, 0, 24, 0.25, 0.2).slab(0, 0, 15.8, 24, 0.9, 0.12).slab(0, 0, -15.8, 24, 0.9, 0.12);
	} },
	// The radio mast on the shore between the bridges (66 metres, guyed, in red and white bands)
	radiomast: { size: [1.4, 12, 1.4], top: 40, draw(S) {
		S.paint('#9a968c').slab(0, 0, 0, 1.4, 0.5, 1.4); for (let i = 0; i < 8; i++) { S.paint(i % 2 ? '#f2f4f6' : '#d8281e').cyl(0, 0.5 + i * 4.8, 0, 0.32, 4.8, 3); }
		S.paint('#d8281e').cyl(0, 38.9, 0, 0.12, 1, 3);
	} },
	// Oddfellows' Hall, 1889: Shingle Style. Two and a half storeys of shingle over a shopfront, a hipped roof, and bays
	// that push out of the upper floor and break through the eaves
	oddfellows: { size: [8, 5.5, 10], top: 15, draw(S) {
		S.paint('#6f7f72').block(0, 0, 0, 8, 9.6, 10, { bay: 2.7, floor: 3.2 }); S.paint('#e9e2cf').slab(0, 3.3, -10.1, 8.1, 0.5, 0.2).slab(8.05, 3.3, -4, 0.2, 0.5, 6); S.paint('#2c3644').slab(0, 0.4, -10.06, 7, 2.6, 0.06).show(-6.9, 6.9, 0.45, 2.95, 0, { z: 10.15, units: 3 });
		S.paint('#4a4038').hip(0, 9.6, 0, 8, 10, 4.4, 0.5);
		S.paint('#6f7f72').cyl(0, 3.8, -10, 2.2, 7.6, 8, 2.2, { bay: 1.7, floor: 3.6 }); S.paint('#4a4038').cone(0, 11.4, -10, 2.5, 2.4, 8);
		for (const x of [-5.4, 5.4]) { S.paint('#6f7f72').block(x, 3.8, -10.3, 1.5, 7.4, 0.6, { bay: 3, floor: 3.6 }); S.paint('#4a4038').gable(x, 11.2, -10.3, 1.5, 0.6, 1.6, { along: 'z', over: 0.2, wall: '#6f7f72' }); }
	} },
	// St. Mary's Church, 1872: a small Carpenter Gothic church in wood shingle, cross-shaped, with an open timber bell
	// tower at its door
	stmarysep: { size: [5.5, 3.5, 11], top: 14.4, draw(S) {
		church(S, { nave: { hx: 4.2, hz: 9, h: 5, up: 4.6 }, tower: { at: 'none' }, wall: '#8a6f55', roof: '#4a4038', glass: '#5a4f7a', transept: 1.3, door: '#6b2f2a' });
		S.paint('#6b5440'); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.beam([sx * 1.1, 0, -10 + sz * 0.9], [sx * 0.8, 10.4, -10 + sz * 0.7], 0.24); S.slab(0, 6.4, -10, 1.15, 0.25, 0.95).slab(0, 9.2, -10, 1, 0.25, 0.85);
		S.paint('#4a4038').hip(0, 10.4, -10, 1.2, 1.1, 3.2, 0, 0.2); S.paint(GOLD).slab(0, 13.6, -10, 0.05, 0.8, 0.05);
	} },
	// The old Industrial Trust bank, 1920, at the foot of the bridge (a comedy club now): one storey of brick, flat-roofed,
	// plain and correct, with Federal details
	oldbank: { size: [7, 3, 5], top: 7, draw(S) {
		S.paint('#a85e48').block(0, 0, 0, 7, 5.4, 5, { bay: 2.8, floor: 5.4 }); S.paint('#e9e4d6').slab(0, 5.4, 0, 7.25, 0.5, 5.25).slab(0, 5.9, 0, 6.6, 0.7, 4.6).slab(0, 0, -5.1, 1.5, 4.2, 0.15); S.paint('#2f3640').slab(0, 0, -5.28, 0.9, 3, 0.05); S.paint('#e9e4d6').disc(0, 3.6, -5.3, 0.9);
	} },
	// Sacred Heart Church, 1950: a big brick church after the Lombard Romanesque, a gabled front with a round-arched
	// door and a square bell tower to one side
	sacredheart: { size: [8, 6, 14.5], top: 27, draw(S) { church(S, { nave: { hx: 7.4, hz: 14, h: 11, up: 4.6 }, tower: { at: 'right', w: 4.4, h: 19, belfry: 3.6, spire: 3.4, cap: 'pyramid' }, wall: '#b06a4e', roof: '#a8502f', trim: '#e2d6c0', top: '#a8502f', rose: true, apse: true }); } },
	// Haven United Methodist Church, 1931: grey stone Gothic, a long nave under a steep roof with a great window in its
	// gable end, and lower stone wings (no spire)
	havenmethodist: { size: [13, 6, 8.5], top: 17.5, draw(S) {
		S.paint('#9a968c').slab(0, 0, 0, 13, 9.5, 5.5); S.paint('#4a4d52').gable(0, 9.5, 0, 13, 5.5, 7.4, { along: 'x', over: 0.3, wall: '#9a968c' });
		S.paint('#44506a'); for (const sx of [-1, 1]) { S.slab(sx * 13.03, 3, 0, 0.05, 6.6, 1.9); S.disc(sx * 13.08, 9.6, 0, 1.9, sx, 0, 8); } for (let i = 0; i < 6; i++) S.slab(-10 + i * 4, 2.6, -5.53, 0.6, 5, 0.05);
		S.paint('#9a968c').block(-6, 0, 6.8, 7, 6, 1.7, { bay: 2.8, floor: 3 }).block(9, 0, -6.6, 3.4, 5, 1.6, { bay: 2.8, floor: 5 }); S.paint('#4a4d52').gable(-6, 6, 6.8, 7, 1.7, 1.4, { wall: '#9a968c' }).gable(9, 5, -6.6, 3.4, 1.6, 2.6, { along: 'z', wall: '#9a968c' });
		S.paint('#5a3a28').slab(9, 0, -8.25, 0.9, 2.8, 0.05);
	} },
	// St. Francis Xavier Church, 1915 (the Portuguese parish): white stucco with red trim, an end gable to the street
	stfrancisxavier: { size: [5.5, 5, 10], top: 15.6, draw(S) {
		church(S, { nave: { hx: 5.5, hz: 10, h: 8, up: 4.4 }, tower: { at: 'none' }, wall: '#f2efe6', roof: '#a8402f', glass: '#8a2f2a', door: '#8a2f2a', rose: true });
		S.paint('#b3261e').slab(0, 0, -10.05, 5.5, 0.5, 0.05).slab(0, 7.6, -10.05, 5.5, 0.3, 0.05); S.paint('#f2efe6').slab(0, 12.4, -9.6, 0.7, 1.6, 0.4); S.paint(GOLD).slab(0, 14, -9.6, 0.06, 1.5, 0.06).slab(0, 14.9, -9.6, 0.45, 0.1, 0.06);
	} },
	// The World War I Memorial, 1927: a bronze doughboy (modelled on Charles Atlas), sleeves rolled, on a grey granite
	// block with a bronze relief on each face. On its island in Taunton Avenue
	doughboy: { size: [1.6, 2.2, 1.6], top: 5, draw(S) {
		S.paint('#aeb2b4').slab(0, 0, 0, 1.6, 0.3, 1.6).slab(0, 0.3, 0, 1.05, 2.2, 1.15).slab(0, 2.5, 0, 1.15, 0.15, 1.25);
		S.paint(BRONZE); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; S.slab(Math.sin(a) * 1.06, 0.9, Math.cos(a) * 1.16, i % 2 ? 0.02 : 0.6, 1.2, i % 2 ? 0.6 : 0.02); }
		S.slab(-0.25, 2.65, 0, 0.16, 1.15, 0.2).slab(0.25, 2.65, 0, 0.16, 1.15, 0.2).slab(0, 3.8, 0, 0.5, 0.95, 0.3).slab(0, 4.75, 0, 0.2, 0.2, 0.2).cyl(0, 4.9, 0, 0.34, 0.1, 6, 0.2); S.beam([0.5, 4.6, 0], [0.75, 3.7, 0], 0.18).beam([-0.5, 4.6, 0], [-0.62, 4, 0.1], 0.18);
	} },
	// The old Central High School, 1908-33 (apartments now): a big three-storey brick block, flat-roofed
	centralhigh: { size: [16, 6, 8], top: 13.4, draw(S) {
		S.paint('#a85e48').block(0, 0, 1, 16, 12, 7, { bay: 2.5, floor: 4 }).block(0, 0, -6.6, 4.5, 13, 1.4, { bay: 2.5, floor: 4 }); S.paint('#e9e4d6').slab(0, 12, 1, 16.2, 0.45, 7.2).slab(0, 13, -6.6, 4.7, 0.4, 1.6).slab(0, 0, -8.05, 2.2, 4.6, 0.1); S.paint('#3b3226').slab(0, 0, -8.18, 1.2, 3, 0.05);
	} },
	// The Post Office beside City Hall: the usual WPA post office, brick with white trim and a cupola on the middle
	eppostoffice: { size: [8, 3.5, 6], top: 12.6, draw(S) { civic(S, { body: { hx: 8, hz: 6, h: 6 }, wall: '#a85e48', trim: '#f1efe8', win: { bay: 2.6, floor: 6 }, roof: 'hip', up: 2.6, roofCol: '#5a5d62', cupola: { w: 1.8, h: 2, spire: 2, top: '#8fa39a' } }); S.paint('#f1efe8').slab(0, 0, -6.1, 1.6, 4.4, 0.12); S.paint('#3b3226').slab(0, 0, -6.25, 0.9, 2.8, 0.05); } },
	// The Kent Heights water tanks, on the highest ground in the city: a pale steel spheroid on a stalk (a golf ball
	// on a tee) with "EP" on it, and the squat concrete standpipe beside it
	kentheightstanks: { size: [13, 9, 7], top: 37, draw(S) {
		S.paint('#dfe6e8').cyl(-6, 0, 0, 3.2, 3, 12, 1.7).cyl(-6, 3, 0, 1.7, 20, 12, 1.9).cyl(-6, 23, 0, 1.9, 4, 12, 6.4).cyl(-6, 27, 0, 6.4, 3.4, 12, 6.8); S.dome(-6, 30.4, 0, 6.8, 5.6, 12, 4);
		S.paint('#9e1b32').slab(-6.9, 27.6, -6.72, 0.14, 2.2, 0.03).slab(-6.4, 29.6, -6.72, 0.5, 0.2, 0.03).slab(-6.4, 28.6, -6.72, 0.4, 0.2, 0.03).slab(-6.4, 27.6, -6.72, 0.5, 0.2, 0.03).slab(-5.3, 27.6, -6.72, 0.14, 2.2, 0.03).slab(-4.8, 29.6, -6.72, 0.5, 0.2, 0.03).slab(-4.8, 28.6, -6.72, 0.5, 0.2, 0.03).slab(-4.36, 28.8, -6.72, 0.14, 1, 0.03);
		S.paint('#d6d2c6').cyl(6, 0, 0, 6.6, 18, 16); S.paint('#c2beb2').dome(6, 18, 0, 6.6, 1.4, 16, 2);
	} },
	// Parkway Tower, 1977: nine storeys of flats for the elderly in a thin slab, one of the few tall things on this side
	parkwaytower: { size: [12, 9, 4.5], top: 20, draw(S) { S.paint('#c9b9a0').block(0, 0, 0, 12, 18, 4.5, { bay: 2.4, floor: 2 }); S.paint('#9a8f7c').slab(0, 18, 0, 12.2, 0.4, 4.7).slab(0, 0, -4.6, 1.6, 18.4, 0.3).slab(0, 18.4, 0, 2.4, 1.4, 2); } },
	// The Phillip Walker House, about 1724: the oldest house in the city. Two storeys of weathered shingle, five bays, a
	// pitched roof and one great brick chimney in the middle
	walkerhouse: { size: [6, 3.5, 3.4], top: 10.4, draw(S) { house(S, { hx: 6, hz: 3.4, floors: 2, wall: '#7d6e5c', roof: 'gable', roofCol: '#4a4038', trim: '#d6d2c6', chimneys: 1, bay: 2.4 }); S.paint('#8c4a3a').slab(0, 6, 0, 0.9, 4.2, 0.9); } },
	// Tockwotton on the Waterfront, 2013: a long home for the old on the bluff over the river, in shingle and clapboard
	// with a gable at every bay
	tockwotton: { size: [22, 6, 7], top: 16.6, draw(S) {
		S.paint('#b9ad92').block(0, 0, 0, 22, 11, 7, { bay: 2.6, floor: 3.6 }); S.paint('#5a5d62').gable(0, 11, 0, 22, 7, 3.6, { wall: '#b9ad92' });
		for (const x of [-16, -5.5, 5.5, 16]) { S.paint('#e9e4d6').block(x, 0, -7.3, 2.6, 12, 0.8, { bay: 2.6, floor: 3.6 }); S.paint('#5a5d62').gable(x, 12, -5.5, 2.6, 2.6, 2.6, { along: 'z', over: 0.3, wall: '#e9e4d6' }); }
	} },
	// St. Martin's Church, 1917: granite Gothic, with a squat square tower of three stages at its corner
	stmartins: { size: [7, 5.5, 13], top: 18.6, draw(S) { church(S, { nave: { hx: 6.4, hz: 12.5, h: 8.5, up: 5.4 }, tower: { at: 'right', w: 5.2, h: 12.5, belfry: 3.4, spire: 1.2, cap: 'flat' }, wall: '#a9a59b', roof: '#4a4d52', trim: '#bdb9ae', glass: '#4a3f6a' }); } },
	// Wayland Manor, the seven-storey brick apartment hotel that stands over Wayland Square
	waylandmanor: { size: [14, 11, 6], top: 24.4, draw(S) { S.paint('#d6ccb0').block(0, 0, 0, 14, 4, 6, { bay: 2.8, floor: 4 }); S.paint('#a4553d').block(0, 4, 0, 14, 18.5, 6, { bay: 2.4, floor: 3.1 }); S.paint('#d6ccb0').slab(0, 22.5, 0, 14.3, 0.7, 6.3).slab(0, 23.2, 0, 3, 1.2, 2.4); S.paint('#3d8f5a').slab(0, 3, -6.9, 2.2, 0.2, 0.9); } },
	// Brown's Marston Boathouse, at the foot of Gano Street by the bridge: an old fish-packing plant, three floors, with
	// the boat bays opening on the water
	boathouse: { size: [10, 5, 7], top: 12.4, draw(S) {
		S.paint('#d9d5c8').block(0, 0, 0, 10, 9, 7, { bay: 3.3, floor: 4.5 }); S.paint('#5a5d62').gable(0, 9, 0, 10, 7, 3, { wall: '#d9d5c8' });
		S.paint('#4e3629'); for (const x of [-6.6, -2.2, 2.2, 6.6]) S.slab(x, 0, 7.05, 1.7, 3.4, 0.05); S.paint('#8a6a4a').slab(0, 0, 9, 9, 0.3, 2); S.paint('#4e3629').slab(0, 5.6, -7.05, 3, 1, 0.05); S.paint('#b3261e').slab(0, 5.8, -7.1, 0.5, 0.6, 0.04);
	} },
	// ================================================================ the second wave (owner, 2026-12-08: "another wave
	// of landmark focused improvement"): what the research had looked up and the first wave left out. Where a look could
	// not be sourced at all it is said here; the plan's notes say what rests on a researcher's memory
	// ---------------------------------------------------------------- Pawtucket
	// The Main Street Bridge, 1858: two flattened arches of granite ashlar over the falls, the oldest road bridge in use in the state
	mainstbridge: { size: [9, 1, 6.5], top: 2, over: true, span: true, draw(S, b) { roadBridge(S, b, { L0: 9, stone: '#a9a59b', cap: '#bdb9ae', arches: 2 }); } },
	// The Roosevelt Avenue Bridge, 1910, at the Central Falls line: three low arches of concrete faced in stone
	rooseveltbridge: { size: [12, 1, 6.5], top: 5, over: true, span: true, draw(S, b) { roadBridge(S, b, { L0: 12, stone: '#c2beb2', cap: '#d6d2c6', arches: 3, lamps: 2 }); } },
	// The Pacific National Bank (the Safe Deposit Building), Main Street: five storeys of red brick, High Victorian Gothic,
	// a copper cornice over the fourth floor
	safedeposit: { size: [6, 9, 7], top: 20, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 6, 17, 7, { bay: 2.4, floor: 3.4 }); S.paint(COPPER).slab(0, 13.6, 0, 6.3, 0.5, 7.3); S.paint('#7a3c2e').slab(0, 17, 0, 6.2, 0.5, 7.2);
		S.paint(SLATE).hip(0, 17.5, 0, 6, 7, 1.4, 0.7, 0); S.paint('#a4553d'); for (const x of [-3.6, 0, 3.6]) S.gable(x, 17.5, -6.4, 1.1, 0.6, 1.5, { along: 'z', over: 0, wall: '#a4553d' });
		S.paint('#2c3644').slab(0, 0.3, -7.05, 5.4, 2.8, 0.06).show(-5.3, 5.3, 0.35, 3.05, 0, { z: 7.14, kind: 'lobby' }); S.paint('#e9e4d6').slab(0, 3.3, -7.08, 6.1, 0.35, 0.1);
	} },
	// Church Hill Grammar School, 1889 (flats now): tall red brick trimmed in granite, a cross-gabled slate roof, and a
	// bell tower under a pyramid roof
	churchhillschool: { size: [8, 5, 6], top: 19, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 7.5, 9.6, 5.5, { bay: 2.5, floor: 3.2 }); S.paint('#b9b7b0').slab(0, 0, 0, 7.6, 0.9, 5.6);
		S.paint(SLATE).gable(0, 9.6, 0, 7.5, 5.5, 3.2, { along: 'x', over: 0.3, wall: '#a4553d' }).gable(0, 9.6, -0.6, 3, 5.6, 3.6, { along: 'z', over: 0.3, wall: '#a4553d' });
		S.paint('#a4553d').block(-5.4, 0, -5.2, 1.7, 14, 1.7, { bay: 3.4, floor: 3.5 }); S.paint('#b9b7b0').slab(-5.4, 14, -5.2, 1.9, 0.3, 1.9); S.paint(SLATE).hip(-5.4, 14.3, -5.2, 1.9, 1.9, 4, 0, 0.2);
	} },
	// St. Mary Antiochian Orthodox Church, 1917: a small church of patterned brick with two towers to its front
	stmaryorthodox: { size: [5, 4, 9], top: 15, draw(S) { church(S, { nave: { hx: 4.6, hz: 9, h: 7, up: 3 }, tower: { at: 'twin', w: 2.8, h: 9.5, belfry: 2, spire: 2.2, cap: 'dome' }, wall: '#b46a4c', roof: SLATE, trim: '#e9e4d6', top: GOLD, rose: true }); } },
	// Our Lady of Consolation, 1922, Pleasant View: Lombard Romanesque, with a campanile that towers over the streets
	// about (what it is built of was not found: buff brick here)
	consolation: { size: [8, 5, 13], top: 28, draw(S) { church(S, { nave: { hx: 6, hz: 13, h: 9, up: 3.6 }, tower: { at: 'right', w: 3.6, h: 20, belfry: 3.4, spire: 3, cap: 'pyramid' }, wall: '#cdb383', roof: '#a8502f', trim: '#e9e0c8', rose: true, apse: true }); } },
	// The James S. Brown machine shop, 1846: a brick shop under a pitched roof, 400 feet long and 60 wide, along Pine Street
	brownmachine: { size: [26, 4, 4.5], top: 12, draw(S) {
		mill(S, { hx: 26, hz: 4.5, floors: 2, floor: 3.4, wall: '#9a4b35', roof: 'gable', up: 2.6, roofCol: SLATE, win: { bay: 2.4, floor: 3.4 } });
		S.paint('#e9e4d6').slab(0, 0, -4.56, 1.4, 3.2, 0.06); stack(S, 20, 2.6, 12, 0.9);
	} },
	// Lebanon Mill, about 1900: four and five storeys of flat-roofed red brick rising straight out of the river opposite City Hall
	lebanonmill: { size: [13, 8, 6], top: 22, draw(S) { mill(S, { hx: 13, hz: 6, floors: 5, floor: 3.4, wall: '#964a36', roof: 'flat', tower: { x: -6, w: 4.6, h: 4, cap: 'flat' } }); S.paint('#964a36').block(9, 0, -7.6, 4, 13.6, 1.8, { bay: 2.6, floor: 3.4 }); S.paint('#d8d2c4').slab(9, 13.6, -7.6, 4.2, 0.35, 2); } },
	// The Central Falls mills, 1825 to 1910: brick and stone mills set with their short ends to the river and to Roosevelt
	// Avenue, like the teeth of a comb
	cfmills: { size: [19, 7, 12], top: 19, draw(S) {
		for (const [x, wall, f, hz] of [[-14, '#8f8a80', 4, 11], [-4.6, '#9a4b35', 5, 12], [4.8, '#a4553d', 4, 10], [14, '#9a4b35', 5, 12]]) { const h = f * 3.3; S.paint(wall).block(x, 0, 0, 4.2, h, hz, { bay: 2.6, floor: 3.3 }); S.paint(SLATE).gable(x, h, 0, 4.2, hz, 2, { along: 'z', over: 0.2, wall }); }
		S.paint('#9a4b35').block(-4.6, 0, -12.9, 1.7, 19, 1.7, { bay: 3.4, floor: 3.3 }); S.paint('#d8d2c4').slab(-4.6, 19, -12.9, 1.9, 0.4, 1.9);
	} },
	// Veterans Memorial Park: the open-air amphitheatre on the river beside City Hall, 225 seats facing a covered stage,
	// and the veterans' monument (what the monument looks like was not found: a granite slab and a flag here)
	vetsamphi: { size: [10, 2, 9], top: 9, draw(S) {
		S.paint('#b9b7b0').slab(0, 0, 5.4, 6, 0.9, 3); S.paint('#6b4a32'); for (const sx of [-1, 1]) for (const z of [3, 7.8]) S.cyl(sx * 5.5, 0.9, z, 0.2, 3.8, 6); S.paint('#7d8f86').beam([0, 5.4, 2.4], [0, 4.6, 8.4], 12, 0.25);
		S.paint('#c9c7bf'); for (let i = 0; i < 4; i++) S.slab(0, 0, -1 - i * 1.7, 7 + i * 0.9, 0.35 + i * 0.4, 0.7);
		S.paint(GRANITE).slab(-8.4, 0, -7.6, 1.3, 2.4, 0.4); S.paint(BRONZE).slab(-8.4, 0.8, -8.02, 0.8, 1, 0.03); S.paint('#d8dce2').cyl(8.6, 0, -7.6, 0.09, 8.6, 5); S.paint('#b3261e').slab(9.4, 7.4, -7.6, 0.8, 1, 0.03);
	} },
	// The 1932 Post Office on Montgomery Street: two storeys of brick, Colonial Revival, a porch of two columns
	postoffice1932: { size: [9, 4, 6], top: 10, draw(S) { civic(S, { body: { hx: 9, hz: 6, h: 7 }, wall: '#a85e48', trim: '#ece6d6', win: { bay: 2.6, floor: 3.5 }, roof: 'hip', up: 2, roofCol: SLATE, portico: { n: 2, w: 3.6, h: 4.2, deep: 1.6, r: 0.3, pedUp: 0.9 } }); } },
	// The Fuller Houses, Broadway: twin Queen Anne tenements, each with a round two-storey porch at its corner under a cone
	fullerhouses: { size: [11, 4.5, 6], top: 12.4, draw(S) {
		for (const sx of [-1, 1]) { const x = sx * 5.6, wall = sx < 0 ? '#c2a868' : '#8fa08a'; S.paint(wall).block(x, 0, 0.6, 4.2, 7.6, 5.2, { bay: 2.2, floor: 3.1 }); S.paint(SLATE).gable(x, 7.6, 0.6, 4.2, 5.2, 3.6, { along: 'z', over: 0.3, wall }); S.paint('#f1efe8').cyl(x + sx * 3.9, 0, -4.4, 1.9, 6.4, 8); S.paint(DARK); for (const y of [1.1, 4.2]) S.cyl(x + sx * 3.9, y, -4.4, 1.94, 1.2, 8); S.paint(SLATE).cone(x + sx * 3.9, 6.4, -4.4, 2.3, 2.6, 8); S.paint('#8c4a3a').slab(x, 7.6, 2, 0.45, 4.6, 0.45); }
	} },
	// The Phillips Insulated Wire works, 1898 to 1927: fourteen brick buildings over three blocks (its biggest range, a
	// lower one before it, the stack and the water tank on its legs)
	phillipswire: { size: [22, 6, 9], top: 24, draw(S) {
		S.paint('#9a4b35').block(0, 0, 3.6, 22, 13.2, 5.2, { bay: 2.6, floor: 3.3 }); S.paint('#d8d2c4').slab(0, 13.2, 3.6, 22.2, 0.35, 5.4); S.paint('#a4553d').block(-8, 0, -5, 13, 6.6, 3.6, { bay: 2.6, floor: 3.3 }); S.paint(SLATE).gable(-8, 6.6, -5, 13, 3.6, 1.6, { along: 'x', over: 0.2, wall: '#a4553d' });
		stack(S, 17, -5, 23, 1.2); S.paint('#4a4f57'); for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.beam([10 + dx * 1.4, 13.5, 3.6 + dz * 1.4], [10 + dx * 1.1, 18, 3.6 + dz * 1.1], 0.16); S.paint('#6b7079').cyl(10, 18, 3.6, 1.8, 2.6, 8).cone(10, 20.6, 3.6, 1.9, 1, 8);
	} },
	// The First Ward Wardroom, Fountain Street: a one-storey hall of red brick under a low hipped roof, its entry standing forward
	wardroom: { size: [5, 2.4, 7], top: 7, draw(S) { S.paint('#a4553d').block(0, 0, 0.6, 5, 4.4, 6.4, { bay: 2.4, floor: 4.4 }).slab(0, 0, -6.4, 2, 3.8, 0.9); S.paint(SLATE).hip(0, 4.4, 0.6, 5, 6.4, 2.2, 0.5, 0.3).gable(0, 3.8, -6.4, 2, 0.9, 1.1, { along: 'z', over: 0.15, wall: '#a4553d' }); S.paint('#e9e4d6').slab(0, 0, -7.34, 0.8, 2.6, 0.05); } },
	// ---------------------------------------------------------------- Providence
	// The Custom House, 1857: three storeys of Quincy granite with quoined corners, a hipped roof and a metal dome
	customhouse: { shrink: 0.85, size: [9, 5, 5], top: 19, draw(S) { civic(S, { body: { hx: 9, hz: 4.8, h: 10.5 }, wall: GRANITE, trim: '#cfcdc6', win: { bay: 2.6, floor: 3.5 }, roof: 'hip', up: 1.8, roofCol: SLATE, dome: { r: 2.5, h: 2.6, drumH: 1.6, col: '#8d99a3', lantern: 1 } }); } },
	// The Banigan Building, 1896: ten storeys of granite, the city's first tall steel-framed building
	banigan: { shrink: 0.85, size: [8, 14, 6], top: 30, draw(S) { tiers(S, { wall: '#bdb6a6', win: { bay: 2.2, floor: 2.9 }, tiers: [{ hx: 8, hz: 6, h: 5.4, wall: '#a9a59b', band: '#d2ccbc' }, { hx: 7.8, hz: 5.8, h: 20, band: '#d2ccbc' }, { hx: 7.8, hz: 5.8, h: 2.9 }], cap: 'flat', top: '#d2ccbc' }); S.paint('#d2ccbc').slab(0, 28.7, 0, 8.6, 0.5, 6.6); } },
	// The Union Trust Building, 1901: twelve storeys of brick and stone with marble trim, round-arched windows with great
	// keystones along its second floor
	uniontrust: { shrink: 0.85, size: [7, 16, 5.5], top: 35, draw(S) {
		S.paint('#e2dccb').block(0, 0, 0, 7, 6.6, 5.4, { bay: 2.3, floor: 6.6 }); S.paint('#2c3644'); for (const x of [-4.6, -2.3, 0, 2.3, 4.6]) { S.slab(x, 3.4, -5.44, 0.7, 1.9, 0.04); S.disc(x, 5.3, -5.46, 0.7); }
		S.paint('#b06a4c').block(0, 6.6, 0, 6.8, 21, 5.2, { bay: 2.3, floor: 3 }); S.paint('#e2dccb').block(0, 27.6, 0, 6.9, 5.4, 5.3, { bay: 2.3, floor: 2.7 }).slab(0, 33, 0, 7.6, 0.7, 6); S.paint(COPPER).slab(0, 33.7, 0, 6.6, 0.5, 5);
	} },
	// The downtown river bridges of 1996 (Crawford, College, Steeple and Exchange Streets), built when the river was
	// uncovered: low arches faced in granite-coloured stone, iron railings and lamp posts
	citybridge: { size: [7, 1, 5.5], top: 5, over: true, span: true, draw(S, b) { roadBridge(S, b, { L0: 7, hw0: 5.5, stone: '#b9b3a4', cap: '#d2ccbc', arches: 1, lamps: 2, low: 0.6, rail: '#2f3338' }); } },
	// The old Journal Building, 1906, Westminster Street: Beaux-Arts, giant Corinthian columns across its front under a mansard
	oldjournal: { shrink: 0.85, size: [13, 6, 7], top: 14, draw(S) {
		S.paint('#e6dfcc').block(0, 0, 0.6, 13, 10.4, 6.4, { bay: 2.9, floor: 5.2 }); S.paint('#d6cfba').slab(0, 0, -6.3, 13, 2.2, 0.5); for (let i = 0; i < 9; i++) S.cyl(-11.6 + i * 2.9, 2.2, -6.3, 0.45, 7.4, 6, 0.38); S.slab(0, 9.6, -6.2, 13.2, 0.9, 0.7);
		S.paint('#56605c').taper(0, 10.5, 0.6, 13.1, 6.5, 2.8, 12, 5.4); S.paint('#e6dfcc'); for (const x of [-8.7, -2.9, 2.9, 8.7]) S.slab(x, 10.5, -5.7, 0.8, 1.9, 0.5);
	} },
	// Trinity Rep (the Majestic Theatre of 1917): a white glazed terracotta front of arched windows between pilasters,
	// on the brick theatre behind
	trinityrep: { shrink: 0.85, size: [11, 6, 9], top: 15, draw(S) {
		S.paint('#a4553d').block(0, 0, 1, 11, 12, 8, { bay: 5.5, floor: 12 }); S.paint('#8a4636').slab(0, 12, 4, 9, 2.6, 4.6);
		S.paint('#f1efe8').slab(0, 0, -7.6, 11, 13, 0.6).slab(0, 13, -7.6, 11.3, 0.7, 0.8); S.paint('#3d4f7a'); for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) { S.slab(x, 4.6, -8.24, 1.1, 5, 0.04); S.disc(x, 9.6, -8.26, 1.1); }
		S.paint('#d8d2c0'); for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) S.slab(x, 0, -8.3, 0.4, 12.6, 0.12); S.paint('#2f2a26').slab(0, 3.2, -9.2, 5, 0.5, 1); S.paint('#3b3226').slab(0, 0, -8.26, 3.4, 3, 0.05);
	} },
	// The Shepard Building: the department store that grew from the 1870s until it filled its block (the state's now, and
	// the university's): brick and stone fronts, six storeys, a rounded corner
	shepard: { shrink: 0.85, size: [14, 10, 10], top: 21, draw(S) {
		S.paint('#b9785c').block(1, 0, 0, 13, 19.8, 10, { bay: 2.6, floor: 3.3 }).cyl(-11.6, 0, -9.6, 3, 19.8, 10, 3, { bay: 2, floor: 3.3 }); S.paint('#e2dccb').slab(1, 19.8, 0, 13.3, 0.6, 10.3).cyl(-11.6, 19.8, -9.6, 3.3, 0.6, 10).slab(1, 3.6, -10.06, 13, 0.4, 0.08);
		S.paint('#2c3644').slab(1.5, 0.3, -10.05, 12, 3, 0.05); S.paint(COPPER).dome(-11.6, 20.4, -9.6, 2.6, 0.6, 10, 2);
	} },
	// Shepard's clock: the Victorian cast-iron street clock on Westminster Street ("meet me under the Shepard's clock")
	shepardclock: { size: [1, 2.4, 1], top: 5.4, draw(S) {
		S.paint('#2f4a3c').slab(0, 0, 0, 0.5, 0.5, 0.5).cyl(0, 0.5, 0, 0.2, 3, 6, 0.14).slab(0, 3.5, 0, 0.32, 0.2, 0.32).slab(0, 3.7, 0, 0.75, 1.5, 0.28); S.paint('#f4f1e4').disc(0, 4.45, -0.3, 0.62, 0, -1).disc(0, 4.45, 0.3, 0.62, 0, 1); S.paint(GOLD).cone(0, 5.2, 0, 0.2, 0.4, 5);
		S.paint('#2f4a3c'); for (const sx of [-1, 1]) S.beam([sx * 0.2, 3.1, 0], [sx * 0.7, 3.7, 0], 0.08);
	} },
	// The Public Library, 1900: a Venetian Renaissance palace of pale stone with arched windows on Washington Street, and
	// the plain 1954 block joined to it on Empire Street
	publiclibrary: { shrink: 0.85, size: [15, 6, 10], top: 15, draw(S) {
		S.paint('#d9d0b8').block(0, 0, -3, 14, 12, 6, { bay: 3.4, floor: 6 }); S.paint('#cabf9f').slab(0, 0, -3, 14.2, 1.6, 6.2); S.paint('#ebe4d0').slab(0, 12, -3, 14.5, 0.7, 6.5); S.paint('#a8583a').hip(0, 12.7, -3, 14, 6, 1.6, 0.7, 0);
		S.paint('#3d4f7a'); for (let i = 0; i < 7; i++) { const x = -10.2 + i * 3.4; S.slab(x, 6.6, -9.04, 0.9, 2.8, 0.04); S.disc(x, 9.4, -9.06, 0.9); } S.paint('#4a4038').slab(0, 1.6, -9.26, 1.3, 3.4, 0.05); S.paint('#ebe4d0').slab(0, 0, -9.9, 3, 1.6, 0.9);
		S.paint('#c9c2b0').block(-2, 0, 6.5, 12, 11, 3.6, { bay: 2.6, floor: 3.6 }); S.paint('#aeb3b8').slab(-2, 11, 6.5, 12.2, 0.4, 3.8);
	} },
	// WaterFire: the braziers down the middle of the river, eighty-six of them in all, lit on summer and autumn nights
	// (in the river: nothing can hit them). Black iron baskets of wood on low floats
	waterfire: { size: [25, 1, 1], top: 2.6, over: true, draw(S) {
		for (let i = 0; i < 7; i++) { const x = -24 + i * 8; S.paint('#2a2c30').cyl(x, 0, 0, 0.75, 0.3, 8).cyl(x, 0.3, 0, 0.12, 0.5, 5).cyl(x, 0.8, 0, 0.45, 0.5, 8, 0.7); S.paint('#6b4a32').cyl(x, 1.3, 0, 0.6, 0.25, 6); S.paint('#f0762c').cone(x, 1.5, 0, 0.5, 1.1, 6); S.paint('#f7c948').cone(x, 1.5, 0, 0.26, 0.7, 5); }
	} },
	// Veterans Memorial Auditorium, begun 1927 and finished 1950: pale limestone, tall arched windows, the stage house behind
	vetsauditorium: { shrink: 0.85, size: [15, 7, 8], top: 19, draw(S) {
		S.paint('#dcd6c4').block(0, 0, -1, 15, 13, 6.4, { bay: 15, floor: 13 }).slab(0, 13, -1, 15.3, 0.6, 6.7); S.paint('#cfc8b6').block(0, 0, 5.6, 9, 18, 2.6, { bay: 9, floor: 18 });
		S.paint('#3d4f7a'); for (const x of [-9, -4.5, 0, 4.5, 9]) { S.slab(x, 3.4, -7.44, 1.2, 5.6, 0.04); S.disc(x, 9, -7.46, 1.2); } S.paint('#cfc8b6'); for (const x of [-11.3, -6.8, -2.3, 2.3, 6.8, 11.3]) S.slab(x, 0, -7.5, 0.45, 12.6, 0.14); S.slab(0, 0, -8.2, 12, 1, 0.8);
	} },
	// Gloria Dei Lutheran Church, 1928: patterned brick, Swedish in character; a tower with a stepped gable, corner turrets
	gloriadei: { size: [6, 4, 10], top: 20, draw(S) {
		church(S, { nave: { hx: 4.6, hz: 9.4, h: 6.6, up: 3.6 }, tower: { at: 'none' }, wall: '#a85e48', roof: '#5a5d62', glass: '#3d4f7a' });
		S.paint('#a85e48').block(0, 0, -9.6, 2.6, 12.6, 2.2, { bay: 5.2, floor: 6.3 }); for (let i = 0; i < 4; i++) S.slab(0, 12.6 + i * 1.1, -9.6, 2.6 - i * 0.62, 1.1, 2.2);   // (the stepped gable)
		S.paint('#e9e4d6').slab(0, 17, -9.6, 0.5, 0.3, 2.3); S.paint('#a85e48'); for (const sx of [-1, 1]) S.cyl(sx * 4.2, 0, -9.6, 0.9, 8.4, 6); S.paint(COPPER).cone(-4.2, 8.4, -9.6, 1, 3.4, 6).cone(4.2, 8.4, -9.6, 0.5, 5.6, 6); S.paint(GOLD).slab(0, 17.3, -9.6, 0.06, 1.6, 0.06);
	} },
	// The Rhode Island Holocaust Memorial, 2015: six dark granite columns of different heights, stone rails inlaid in the
	// pale walk that narrow as they go, and a round white "life stone"
	holocaustmemorial: { size: [3.4, 1.2, 2.4], top: 3.2, draw(S) {
		S.paint('#d6d2c6').slab(0, 0, 0, 3.4, 0.1, 2.4); S.paint('#4a4d52'); [1, 1.5, 1.9, 2.3, 2.7, 3.1].forEach((h, i) => S.slab(-2.6 + i * 1.04, 0.1, 1.4 - i * 0.12, 0.26, h, 0.26));
		S.paint('#8d8a82').beam([-3, 0.12, -1.4], [3, 0.12, -0.9], 0.08, 0.04).beam([-3, 0.12, -0.6], [3, 0.12, -0.8], 0.08, 0.04); S.paint('#f4f2ea').dome(2.4, 0.1, -1.7, 0.5, 0.4, 8, 2);
	} },
	// The World War II Memorial, 2007: a ring of tall granite pillars about a round floor laid as a map
	ww2memorial: { size: [4.4, 2, 4.4], top: 4.8, draw(S) {
		S.paint('#c9c4b6').cyl(0, 0, 0, 4.4, 0.16, 14); S.paint('#7fa8c4').cyl(0, 0.16, 0, 2.6, 0.03, 12); S.paint(GRANITE); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; S.slab(Math.sin(a) * 3.7, 0.16, Math.cos(a) * 3.7, 0.42, 4.2, 0.42); } S.paint('#d6d2c6'); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; S.slab(Math.sin(a) * 3.7, 4.36, Math.cos(a) * 3.7, 0.5, 0.2, 0.5); }
	} },
	// The Korean War Memorial: one bronze soldier in a poncho on a low base
	koreanwar: { size: [1.4, 1.2, 1.4], top: 3.3, draw(S) { S.paint('#8d8a82').slab(0, 0, 0, 1.4, 0.2, 1.4); statue(S, { plinth: [0.8, 0.5, 0.8], stone: GRANITE, figure: '#4f5f52', figH: 2.3, steps: 1 }); } },
	// The Antram-Gray House, 1736: the small wooden house that is the Roger Williams National Memorial's visitor centre
	antramgray: { size: [3.8, 3, 3.5], top: 9, draw(S) { house(S, { hx: 3.8, hz: 3.5, floors: 2, wall: '#a39a86', roof: 'gable', roofCol: '#4a3a30', trim: '#e9e2cf', chimneys: 1, bay: 2.4 }); } },
	// Roger Williams's spring (the Hahn Memorial): a stone-curbed well in a small sunken court
	rwspring: { size: [3, 0.6, 3], top: 2.6, draw(S) {
		S.paint('#b9b3a4'); for (const [x, z, hx, hz] of [[0, -2.8, 3, 0.25], [0, 2.8, 3, 0.25], [-2.8, 0, 0.25, 3], [2.8, 0, 0.25, 3]]) S.slab(x, 0, z, hx, 0.9, hz); S.paint('#8f8a80').cyl(0, 0, 0, 1, 0.8, 10); S.paint('#3f6f86').cyl(0, 0.8, 0, 0.75, 0.03, 10);
		S.paint('#2f3338'); for (const sx of [-1, 1]) S.beam([sx * 0.95, 0.8, 0], [sx * 0.5, 2.3, 0], 0.07); S.beam([-0.5, 2.3, 0], [0.5, 2.3, 0], 0.07).beam([0, 2.3, 0], [0, 2.6, 0], 0.05);
	} },
	// The Stephen Hopkins House, 1707 and 1742: dark red clapboard, two and a half storeys, laid out as an L
	hopkinshouse: { size: [5, 3, 5], top: 9.6, draw(S) { house(S, { hx: 4.6, hz: 2.8, floors: 2, wall: '#7a2f28', roof: 'gable', roofCol: '#3f3a36', trim: '#e9e2cf', chimneys: 1, bay: 2.3 }); S.paint('#7a2f28').block(2.4, 0, 3.4, 2.2, 6, 1.6, { bay: 2.2, floor: 3 }); S.paint('#3f3a36').gable(2.4, 6, 3.4, 2.2, 1.6, 1.8, { along: 'z', over: 0.2, wall: '#7a2f28' }); } },
	// The Nightingale-Brown House, 1791: a great wooden house of three storeys, pale yellow, five bays with a pedimented
	// middle standing forward, a hipped roof with a low balustrade
	nightingalebrown: { size: [7.5, 5, 6], top: 14, draw(S) {
		S.paint('#e6d79a').block(0, 0, 0.4, 7.4, 9.6, 5.4, { bay: 2.9, floor: 3.2 }).block(0, 0, -5.2, 2.4, 9.6, 0.5, { bay: 2.4, floor: 3.2 }); S.paint('#f4f2ea').slab(0, 9.6, 0.4, 7.7, 0.4, 5.7).gable(0, 9.6, -5.2, 2.6, 0.6, 1.3, { along: 'z', over: 0.1, wall: '#f4f2ea' });
		S.paint(SLATE).hip(0, 10, 0.4, 7.4, 5.4, 2.2, 0.5, 0); S.paint('#f4f2ea'); for (const [x, z, hx, hz] of [[0, -2, 3.6, 0.06], [0, 2.8, 3.6, 0.06], [-3.6, 0.4, 0.06, 2.4], [3.6, 0.4, 0.06, 2.4]]) S.slab(x, 11.6, z, hx, 0.7, hz);
		S.paint('#8c4a3a'); for (const sx of [-1, 1]) S.slab(sx * 4.6, 10, 0.4, 0.5, 3.4, 0.5); portico(S, { z: -5.7, w: 3.4, h: 3, n: 2, col: '#f4f2ea', ped: false, deep: 1.4, r: 0.2 });
	} },
	// The Woods-Gerry House, 1860 (Upjohn): a three-storey brick Italianate mansion on Prospect Street
	woodsgerry: { size: [7, 5, 5.5], top: 13, draw(S) { S.paint('#9c5540').block(0, 0, 0, 6.6, 10.4, 5.2, { bay: 2.6, floor: 3.4 }); S.paint('#6b4a3a').slab(0, 0, 0, 6.7, 0.8, 5.3).slab(0, 10.4, 0, 7.2, 0.5, 5.8); S.paint(SLATE).hip(0, 10.9, 0, 6.8, 5.4, 1.5, 0.6, 0); S.paint('#8c4a3a'); for (const sx of [-1, 1]) S.slab(sx * 3.6, 10.9, 0, 0.5, 2.2, 0.5); portico(S, { z: -5.2, w: 3.4, h: 3.2, n: 2, col: '#6b4a3a', ped: false, deep: 1.6, r: 0.24 }); } },
	// Memorial Hall, 1856 (the school of design's; built as the Central Congregational Church): brownstone Romanesque, two
	// towers to Benefit Street that lost their spires long ago
	memorialhall: { size: [6, 5, 9], top: 15, draw(S) { church(S, { nave: { hx: 5.6, hz: 9, h: 9, up: 3.4 }, tower: { at: 'twin', w: 3.2, h: 12.6, cap: 'flat', spire: 0.9 }, wall: '#6b4a3a', roof: SLATE, trim: '#7d5a48', rose: true }); } },
	// The List Art Building, 1971 (Philip Johnson): bare concrete, a colonnade along its foot and a row of sawtooth skylights on its roof
	listart: { size: [13, 7, 5], top: 17, draw(S) {
		S.paint(CONCRETE).block(0, 3.6, 0, 13, 10.8, 5, { bay: 3.2, floor: 3.6 }).slab(0, 0, 1, 12, 3.6, 4); for (let i = 0; i < 9; i++) S.slab(-12.4 + i * 3.1, 0, -4.5, 0.4, 3.6, 0.4);
		for (let i = 0; i < 6; i++) { const x = -10.5 + i * 4.2; S.paint('#aeb0a8').beam([x - 1.9, 14.5, 0], [x + 1.6, 16.5, 0], 9.2, 0.2); S.paint('#5d7f99').slab(x + 1.7, 14.4, 0, 0.06, 2.1, 4.6); }
	} },
	// The Rockefeller Library ("the Rock"), 1964: four floors of concrete, each standing out over the one beneath
	therock: { size: [15, 6, 11], top: 14, draw(S) {
		for (let i = 0; i < 4; i++) { S.paint('#33475c').slab(0, i * 3.3, 0, 13.4 + i * 0.3, 2, 9.6 + i * 0.3); S.paint(i % 2 ? '#c9c7bf' : '#d6d2c6').slab(0, i * 3.3 + 2, 0, 14 + i * 0.3, 1.3, 10.2 + i * 0.3); }
		S.paint('#b9b7b0').slab(0, 13.2, 0, 8, 0.7, 6); S.paint(CONCRETE); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.slab(sx * 13.6, 0, sz * 9.8, 0.5, 13.2, 0.5);
	} },
	// The Annmary Brown Memorial, 1907: a granite temple with no windows at all, and bronze doors
	annmarybrown: { size: [8.5, 3, 3], top: 8, draw(S) { S.paint(GRANITE).slab(0, 0, 0, 8.5, 6, 2.8); S.paint('#cfcdc6').slab(0, 6, 0, 8.7, 0.5, 3).slab(0, 0, 0, 8.7, 0.7, 3); S.paint('#8d8a82').hip(0, 6.5, 0, 8.5, 2.8, 1.1, 0.8, 0); S.paint(BRONZE).slab(0, 0.7, -3.04, 0.9, 3, 0.05); S.paint('#cfcdc6').slab(0, 3.7, -3.06, 1.3, 0.35, 0.1).slab(0, 0, -3.3, 1.6, 0.35, 0.5); } },
	// S. Stephen's Church, 1862 (Upjohn): a great stone Gothic church on George Street
	sstephens: { size: [8, 6, 13], top: 24, draw(S) { church(S, { nave: { hx: 7, hz: 13, h: 10, up: 5.4 }, tower: { at: 'left', w: 4.2, h: 17, belfry: 3, cap: 'flat', spire: 1.4 }, wall: '#8f8a80', roof: SLATE, trim: '#a39e92', rose: true, transept: 1.6 }); } },
	// The Lindemann Performing Arts Center, 2023: a ribbed box of silver aluminium lifted over a band of glass
	lindemann: { size: [14.5, 7, 7.2], top: 15, draw(S) {
		S.paint('#5d7f99').slab(0, 0, 0, 13, 3.4, 6); S.paint('#c9ced4').slab(0, 3.4, 0, 14.5, 11, 7.2); S.paint('#aeb5bc'); for (let i = 0; i < 15; i++) { const x = -14 + i * 2; S.slab(x, 3.4, -7.26, 0.14, 11, 0.08); S.slab(x, 3.4, 7.26, 0.14, 11, 0.08); }
		S.paint('#8d99a3').slab(0, 14.4, 0, 6, 0.5, 3);
	} },
	// Meehan Auditorium, 1961 (the hockey rink): round, under a low dome
	meehan: { size: [16, 3, 16], top: 9.6, draw(S) { S.paint('#b06a4c').cyl(0, 0, 0, 16, 4.6, 16); S.paint('#5d7f99').cyl(0, 2.2, 0, 16.08, 1.5, 16); S.paint('#e2e4e0').cyl(0, 4.6, 0, 16.4, 0.5, 16); S.paint('#c9ced4').dome(0, 5.1, 0, 15.6, 4.2, 16, 3); S.paint('#3b3226').slab(0, 0, -16.1, 2.2, 2.8, 0.2); } },
	// Pembroke Hall, 1897: red brick, a stepped gable at each end
	pembroke: { size: [6.5, 5, 5], top: 14, draw(S) {
		S.paint('#a4553d').block(0, 0, 0, 6.5, 9, 5, { bay: 2.6, floor: 3 }); S.paint(SLATE).gable(0, 9, 0, 6.3, 5, 3.6, { along: 'x', over: 0, wall: '#a4553d' });
		S.paint('#a4553d'); for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) S.slab(sx * 6.4, 9 + i * 1.1, 0, 0.3, 1.2, 5 - i * 1.25); S.paint('#e9e4d6'); for (const sx of [-1, 1]) S.slab(sx * 6.4, 13.5, 0, 0.36, 0.2, 1.3); S.slab(0, 0, -5.06, 1, 2.8, 0.06);
	} },
	// Moses Brown School (Middle House, 1819): a long brick school of three and four storeys with a white cupola, far
	// back behind its lawn
	mosesbrown: { size: [18, 6, 5.5], top: 20, draw(S) { civic(S, { body: { hx: 18, hz: 5.2, h: 11 }, wall: '#a85e48', trim: '#f1efe8', win: { bay: 2.6, floor: 3.5 }, roof: 'hip', up: 2.6, roofCol: SLATE, cupola: { w: 2.4, h: 3, spire: 2.4, cap: 'dome', top: COPPER }, portico: { n: 4, w: 6, h: 4, deep: 1.8, r: 0.26, pedUp: 1 } }); } },
	// The Governor Henry Lippitt House, 1865: three storeys of brick on a brownstone foot, brownstone quoins and bands, a
	// hipped roof with a gable to the front, an ornate porch
	lippitthouse: { size: [7.5, 5.5, 5], top: 14, draw(S) {
		S.paint('#8f4a38').block(0, 0, 0, 7.2, 10.6, 4.8, { bay: 2.4, floor: 3.4 }); S.paint('#6b4a3a').slab(0, 0, 0, 7.3, 1, 4.9).slab(0, 3.9, 0, 7.3, 0.25, 4.9).slab(0, 7.3, 0, 7.3, 0.25, 4.9).slab(0, 10.6, 0, 7.7, 0.5, 5.3); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.slab(sx * 7.1, 0, sz * 4.7, 0.3, 10.6, 0.3);
		S.paint(SLATE).hip(0, 11.1, 0, 7.3, 4.9, 1.8, 0.6, 0); S.paint('#8f4a38').gable(0, 11.1, -4.4, 2, 0.6, 1.6, { along: 'z', over: 0.1, wall: '#8f4a38' }); portico(S, { z: -4.8, w: 3.6, h: 3.3, n: 4, col: '#6b4a3a', ped: false, deep: 1.8, r: 0.2 });
	} },
	// Davol Square (the Davol Rubber works, 1880 to 1913): brick factory blocks of four floors, joined overhead by a bridge
	davolsquare: { size: [21, 7, 9], top: 15, draw(S) {
		S.paint('#9a4b35').block(-10, 0, 0, 10.6, 13.6, 9, { bay: 2.6, floor: 3.4 }); S.paint('#a4553d').block(13.4, 0, 2, 7.4, 13.6, 7, { bay: 2.6, floor: 3.4 }); S.paint('#d8d2c4').slab(-10, 13.6, 0, 10.8, 0.4, 9.2).slab(13.4, 13.6, 2, 7.6, 0.4, 7.2);
		S.paint('#7b8087').slab(3.3, 6.8, 1, 2.8, 2.8, 1.2); S.paint('#5d7f99').slab(3.3, 7.6, -0.22, 2.6, 1.2, 0.04); stack(S, -17, 6, 15, 1, '#8a4636');
	} },
	// Holy Rosary Church, Fox Point's Portuguese parish: brick, with a tower
	holyrosary: { size: [7, 5, 10.5], top: 22, draw(S) { church(S, { nave: { hx: 6, hz: 10.5, h: 9, up: 4 }, tower: { at: 'left', w: 3.6, h: 15, belfry: 2.6, spire: 3.4, cap: 'pyramid' }, wall: '#a4553d', roof: SLATE, trim: '#e9e4d6', rose: true }); } },
	// The George M. Cohan monument, Wickenden Street (he was born on it): the song-and-dance man in bronze, hat and cane
	cohan: { size: [1.3, 1.6, 1.3], top: 4, draw(S) { statue(S, { plinth: [0.8, 1.1, 0.8], stone: GRANITE, figure: '#5f6f5c', figH: 2.3, steps: 1 }); S.paint('#5f6f5c').beam([0.5, 2.6, -0.2], [0.75, 1.7, -0.4], 0.06).slab(0, 3.86, 0, 0.3, 0.1, 0.3); } },
	// The Columbus Theatre, 1926, Broadway: a narrow front with its upright sign and marquee, the long hall behind
	columbus: { size: [5, 5, 15], top: 14.4, draw(S) {
		S.paint('#b9785c').block(0, 0, 1, 4.6, 9, 14, { bay: 4.6, floor: 9 }); S.paint('#e6dfcc').slab(0, 0, -13.4, 4.8, 10.4, 0.5).slab(0, 10.4, -13.4, 5, 0.5, 0.7); S.paint('#3d4f7a'); for (const x of [-2.6, 0, 2.6]) S.slab(x, 5, -13.94, 0.7, 3.4, 0.04);
		S.paint('#b3261e').slab(-3.6, 5.4, -14.5, 0.25, 8.6, 0.6); S.paint('#f7c948').slab(-3.6, 5.8, -15.12, 0.2, 7.8, 0.03); S.paint('#2f2a26').slab(0, 3.3, -14.7, 3.2, 0.6, 1); S.paint('#f4f1e4').slab(0, 3.4, -15.72, 3, 0.4, 0.03);
	} },
	// The Wedding Cake House, 1867, Broadway: an Italianate house under so much white trim it is named for the icing
	weddingcake: { size: [5.4, 5, 5], top: 16, draw(S) {
		S.paint('#d9c9a0').block(0, 0, 0.4, 5, 9.6, 4.4, { bay: 2.4, floor: 3.2 }); S.paint('#f4f2ea').slab(0, 3.1, 0.4, 5.15, 0.3, 4.55).slab(0, 6.3, 0.4, 5.15, 0.3, 4.55).slab(0, 9.6, 0.4, 5.5, 0.6, 4.9); for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.slab(sx * 4.95, 0, 0.4 + sz * 4.35, 0.22, 9.6, 0.22);
		S.paint('#56605c').taper(0, 10.2, 0.4, 5.1, 4.5, 2, 4.2, 3.6); S.paint('#d9c9a0').block(0, 0, -4.4, 1.6, 13, 1.2, { bay: 3.2, floor: 3.2 }); S.paint('#f4f2ea').slab(0, 13, -4.4, 1.85, 0.4, 1.45); S.paint('#56605c').taper(0, 13.4, -4.4, 1.7, 1.3, 1.9, 0.9, 0.6); S.paint('#f4f2ea').slab(0, 15.3, -4.4, 1, 0.25, 0.7);
		portico(S, { z: -5.6, w: 4.4, h: 3, n: 4, col: '#f4f2ea', ped: false, deep: 1.6, r: 0.16 });
	} },
	// All Saints Memorial Church, Westminster Street: brownstone Gothic with a square tower
	allsaints: { size: [7, 5, 11], top: 20, draw(S) { church(S, { nave: { hx: 6, hz: 11, h: 9.6, up: 4.6 }, tower: { at: 'right', w: 4, h: 15.6, belfry: 2.6, cap: 'flat', spire: 1.2 }, wall: '#7a5a48', roof: SLATE, trim: '#8c6a56', rose: true }); } },
	// The state office buildings on Smith Hill, behind the State House (Administration, Transportation, Health): modern
	// office blocks of the 1960s and 70s in precast concrete
	stateoffices: { size: [16, 9, 12], top: 23, draw(S) {
		S.paint('#bdb9ae').slab(0, 0, 0, 16, 3.6, 12); S.paint('#33475c').slab(0, 0.4, -12.04, 14, 2.6, 0.04); S.paint('#d6d2c6').block(0, 3.6, 0, 14.6, 18, 10.6, { bay: 1.9, floor: 3 });
		S.paint('#c2beb2'); for (let i = 0; i < 12; i++) { const x = -13.8 + i * 2.5; S.slab(x, 3.6, -10.7, 0.22, 18, 0.2); S.slab(x, 3.6, 10.7, 0.22, 18, 0.2); } S.slab(0, 21.6, 0, 14.9, 0.5, 10.9); S.paint('#7b8087').slab(2, 22.1, 0, 5, 1, 4);
	} },
	// The Foundry (the Brown & Sharpe works): long brick factory ranges of five and six floors along the Woonasquatucket
	foundry: { size: [24, 9, 10], top: 28, draw(S) {
		S.paint('#9a4b35').block(0, 0, -5.4, 24, 19.8, 4.4, { bay: 2.6, floor: 3.3 }); S.paint('#a4553d').block(-4, 0, 5.4, 20, 16.5, 4.4, { bay: 2.6, floor: 3.3 }); S.paint('#d8d2c4').slab(0, 19.8, -5.4, 24.2, 0.4, 4.6).slab(-4, 16.5, 5.4, 20.2, 0.4, 4.6);
		S.paint('#9a4b35').block(-12, 0, 0, 2.6, 13.2, 1.2, { bay: 2.6, floor: 3.3 }).block(-12, 0, -10.6, 2.4, 24, 1, { bay: 4.8, floor: 3.3 }); S.paint(SLATE).hip(-12, 24, -10.6, 2.6, 1.2, 2.4, 0.4, 0); stack(S, 20, 5.4, 27, 1.3);
	} },
	// The Sons of Jacob Synagogue, 1906, Douglas Avenue (a museum now too): two storeys of brick, round-arched windows
	sonsofjacob: { size: [5.4, 4, 8.5], top: 12.4, draw(S) {
		S.paint('#a85e48').block(0, 0, 0, 5.2, 8, 8.4, { bay: 5.2, floor: 8 }); S.paint('#5a5d62').gable(0, 8, 0, 5.2, 8.4, 2.6, { along: 'z', over: 0.2, wall: '#a85e48' });
		S.paint('#3d4f7a'); for (const x of [-3, 3]) { S.slab(x, 4, -8.44, 0.7, 2.2, 0.04); S.disc(x, 6.2, -8.46, 0.7); } S.disc(0, 8.4, -8.46, 0.9); for (const sx of [-1, 1]) for (const z of [-5, 0, 5]) S.slab(sx * 5.24, 3.6, z, 0.04, 2.4, 0.7);
		S.paint('#e9e4d6').slab(0, 0, -9, 2.2, 0.9, 0.7).slab(0, 3.6, -8.5, 1.6, 0.3, 0.12); S.paint('#4a4038').slab(0, 0.9, -8.46, 1.1, 2.7, 0.05); S.paint(GOLD).slab(0, 10.6, -8.4, 0.06, 1.6, 0.06);
	} },
	// Women & Infants Hospital: brown-brick blocks of six to eight floors of the 1980s, and a newer glass pavilion
	// (no description of it was found: this is from memory)
	womeninfants: { size: [16, 10, 10], top: 28, draw(S) {
		S.paint('#8f6a52').block(-5, 0, 2, 10.6, 23, 7.6, { bay: 2.4, floor: 3.3 }).block(9, 0, 3, 6.6, 19.8, 6.6, { bay: 2.4, floor: 3.3 }); S.paint('#cfc8b6').slab(-5, 23, 2, 10.8, 0.4, 7.8).slab(9, 19.8, 3, 6.8, 0.4, 6.8).slab(-5, 23.4, 2, 4, 3.4, 3);
		S.paint('#6fa3c0').block(4, 0, -7, 9, 8, 2.8, { bay: 1.8, floor: 4 }); S.paint('#d8dce2').slab(4, 8, -7, 9.2, 0.3, 3).slab(-9, 3.4, -7.4, 4, 0.3, 2.4); for (const x of [-12.4, -5.6]) S.cyl(x, 0, -9.2, 0.16, 3.4, 5);
	} },
	// ---------------------------------------------------------------- East Providence
	// The Henderson Bridge, 2023 (the old one of 1969 was six lanes, a road to a highway never built): a plain girder
	// bridge of many spans on concrete piers. (Its girders' colour and how many spans it has were not found)
	hendersonbridge: { size: [40, 1, 6.5], top: 6, over: true, span: true, draw(S, b) { roadBridge(S, b, { L0: 40, stone: CONCRETE, cap: '#aeb3b8', piers: 12, lamps: 12, lamp: '#8d99a3' }); } },
	// The Washington Bridge: the steel span of 2008 that carries both ways of I-195 since the other was shut in 2023
	washingtonbridge: { size: [42, 1, 9], top: 9, over: true, span: true, draw(S, b) {
		const { L, hw } = roadBridge(S, b, { L0: 42, hw0: 9, stone: '#c9c7bf', cap: '#8d99a3', piers: 12, lamps: 14, lamp: '#8d99a3' });
		for (const x of [-L * 0.45, L * 0.45]) { S.paint('#8d99a3').beam([x, 0, -hw - 0.6], [x, 7.6, -hw - 0.6], 0.4).beam([x, 0, hw + 0.6], [x, 7.6, hw + 0.6], 0.4).beam([x, 7.3, -hw - 0.6], [x, 7.3, hw + 0.6], 0.4, 0.6); S.paint('#2f7d4f').slab(x, 6.2, -hw * 0.45, 0.08, 2.4, hw * 0.4).slab(x, 6.2, hw * 0.45, 0.08, 2.4, hw * 0.4); }
	} },
	// The old dock pilings off Watchemoket: fields of rotted piles along the shore where the docks and the railway trestle
	// were, and a hulk's ribs breaking the water (Green Jacket Shoal, the ships' graveyard, is just down river)
	pilings: { size: [13, 1, 5], top: 2.6, over: true, draw(S) {
		S.paint('#4a3a2e'); for (let i = 0; i < 9; i++) for (let k = 0; k < 3; k++) { const x = -12.6 + i * 3 + (k % 2) * 0.8, z = -4.4 + k * 2.2, h = 0.7 + ((i * 7 + k * 5) % 6) * 0.26; if ((i + k * 2) % 5 === 4) continue; S.cyl(x, 0, z, 0.17, h, 5); }
		S.paint('#5a4636').beam([-3, 0.3, 3.6], [7, 0.5, 4.4], 0.3, 0.5); for (let i = 0; i < 7; i++) { const x = -2.4 + i * 1.5; S.beam([x, 0.3, 3.7 + i * 0.12], [x + 0.2, 1.5 + (i % 3) * 0.3, 2.5 + i * 0.12], 0.14); } S.paint('#8f8a80').slab(10, 0, 4, 1.6, 0.5, 0.9);
	} },
	// Fort Hill: the bluff where four cannon stood in an earthwork in 1775. A stone marker was set up in 1975 (what it
	// looks like was not found: a boulder with a bronze plate here, and a gun)
	forthill: { size: [2.6, 0.8, 1.6], top: 4.6, draw(S) {
		S.paint('#8f8a80').taper(-1.2, 0, 0, 1.1, 0.9, 1.5, 0.7, 0.5); S.paint(BRONZE).slab(-1.2, 0.5, -0.86, 0.5, 0.6, 0.03);
		S.paint('#3b3f46').beam([0.6, 0.75, 0], [2.4, 1.05, 0], 0.32); S.paint('#5a4636').slab(1.2, 0, 0, 0.7, 0.6, 0.5); for (const sz of [-1, 1]) S.disc(1.2, 0.5, sz * 0.62, 0.5, 0, sz); S.paint('#d8dce2').cyl(-2.3, 0, 1.2, 0.06, 4.6, 5); S.paint('#b3261e').slab(-1.8, 3.8, 1.2, 0.5, 0.6, 0.02);
	} },
	// The Central Fire Station, Broadway (how it looks was not found: a brick station of four engine doors and a hose tower here)
	epfirestation: { size: [9, 3.5, 8], top: 13, draw(S) {
		S.paint('#a85e48').block(0, 0, 0.6, 9, 6.4, 7.4, { bay: 3, floor: 6.4 }); S.paint('#d6d2c6').slab(0, 6.4, 0.6, 9.2, 0.4, 7.6); S.paint('#b3261e'); for (const x of [-6.3, -2.1, 2.1, 6.3]) S.slab(x, 0, -6.86, 1.7, 4.2, 0.06); S.paint('#f1efe8'); for (const x of [-6.3, -2.1, 2.1, 6.3]) S.slab(x, 2.4, -6.94, 1.5, 0.9, 0.03);
		S.paint('#a85e48').block(7, 6.8, 5.6, 1.5, 5.4, 1.5, { bay: 3, floor: 2.7 }); S.paint('#d6d2c6').slab(7, 12.2, 5.6, 1.7, 0.35, 1.7);
	} },
	// Agnes B. Hennessey School, 1950s: a long low modern school of brick with bands of windows, its hall standing higher
	hennessey: { size: [22, 3, 9], top: 9, draw(S) {
		S.paint('#b9785c').block(-4, 0, -2, 18, 4.6, 5, { bay: 2.2, floor: 4.6 }); S.paint('#d6d2c6').slab(-4, 4.6, -2, 18.3, 0.35, 5.3); S.paint('#c2a37a').block(15, 0, 1, 7, 8.2, 8, { bay: 7, floor: 8.2 }); S.paint('#d6d2c6').slab(15, 8.2, 1, 7.2, 0.4, 8.2);
		S.paint('#5d7f99').slab(-4, 1.3, -7.04, 16, 2.2, 0.04); S.paint('#d6d2c6').slab(4, 3.2, -8, 3, 0.25, 1); S.paint('#b9785c').block(-12, 0, 5.4, 9, 4.6, 3, { bay: 2.2, floor: 4.6 });
	} },
	// Martin Middle School: the new one, opened on the old one's campus in Kent Heights (what it looks like was not
	// read: three floors of brick, metal panel and glass here, as the city's other new schools)
	martinmiddle: { size: [20, 6, 9], top: 15, draw(S) {
		S.paint('#a65a44').block(-6, 0, 0, 14, 11.4, 7, { bay: 2.6, floor: 3.8 }); S.paint('#c9ced4').block(11, 0, 1.4, 9, 9, 7.6, { bay: 9, floor: 9 }); S.paint('#5d7f99').block(4, 0, -7.4, 4, 13.6, 1.6, { bay: 1.6, floor: 3.4 });
		S.paint('#d6d2c6').slab(-6, 11.4, 0, 14.2, 0.4, 7.2).slab(11, 9, 1.4, 9.2, 0.4, 7.8).slab(4, 13.6, -7.4, 4.3, 0.4, 1.9); S.paint('#e8a23a').slab(4, 3.6, -9.8, 4.4, 0.3, 0.9);
	} },
	// The Police Department, Waterman Avenue, and the radio mast beside it
	eppolice: { size: [11, 3.5, 7], top: 30, draw(S) {
		S.paint('#a85e48').block(-1.5, 0, 0, 9.4, 7, 6.6, { bay: 2.6, floor: 3.5 }); S.paint('#d6d2c6').slab(-1.5, 7, 0, 9.6, 0.4, 6.8).slab(-1.5, 0, -7.1, 2.4, 3.4, 0.5); S.paint('#2c3644').slab(-1.5, 0, -7.64, 1.2, 2.6, 0.04);
		for (let i = 0; i < 7; i++) { const y = i * 4.2, w = 1 - i * 0.12, w1 = 1 - (i + 1) * 0.12; S.paint(i % 2 ? '#f1efe8' : '#b3261e'); for (const [dx, dz] of [[-1, -1], [1, -1], [0, 1]]) S.beam([9.4 + dx * w, y, 4 + dz * w], [9.4 + dx * w1, y + 4.2, 4 + dz * w1], 0.1); S.beam([9.4 - w1, y + 4.2, 4 - w1], [9.4 + w1, y + 4.2, 4 - w1], 0.07).beam([9.4 - w, y, 4 - w], [9.4 + w1, y + 4.2, 4 - w1], 0.06); }
	} },
	// Agawam Hunt, 1893: the golf club's house, a Greek Revival house of the 1840s with its gable to the front, much built on to
	agawam: { size: [13, 4, 6], top: 10.4, draw(S) {
		S.paint('#f2efe6').block(0, 0, 0, 4.6, 6.6, 5.6, { bay: 2.3, floor: 3.2 }); S.paint('#3f4a44').gable(0, 6.6, 0, 4.6, 5.6, 3.4, { along: 'z', over: 0.3, wall: '#f2efe6' }); portico(S, { z: -5.6, w: 8, h: 5.6, n: 4, col: '#f2efe6', ped: false, deep: 1.8, r: 0.3 });
		for (const sx of [-1, 1]) { S.paint('#f2efe6').block(sx * 8.8, 0, 1, 4.2, 3.6, 4.2, { bay: 2.3, floor: 3.6 }); S.paint('#3f4a44').hip(sx * 8.8, 3.6, 1, 4.2, 4.2, 1.9, 0.6, 0.3); } S.paint('#8c4a3a').slab(-8.8, 3.6, 1, 0.5, 3.4, 0.5);
	} },
	// The Narragansett Boat Club, on the Seekonk: a long narrow boathouse of two floors, its docks on the water
	// (what it is clad in was not found: shingle and white trim here)
	nbcboathouse: { size: [10, 3, 8], top: 9, draw(S) {
		S.paint('#7a6a58').block(0, 0, 1.6, 9.4, 6, 2.4, { bay: 2.4, floor: 3 }); S.paint('#3f4a44').gable(0, 6, 1.6, 9.4, 2.4, 2.4, { along: 'x', over: 0.3, wall: '#7a6a58' }); S.paint('#f1efe8'); for (const x of [-6.3, -2.1, 2.1, 6.3]) S.slab(x, 0, 4.04, 1.5, 2.6, 0.05); S.slab(0, 3, 4.6, 9.4, 0.2, 0.6); S.slab(0, 0, -0.86, 0.7, 2.4, 0.05);
		S.paint('#a67c52').slab(0, 0, 6.2, 8.4, 0.3, 1.6); for (const x of [-5, 5]) S.slab(x, 0, 7.6, 0.7, 0.3, 0.9); S.paint('#d8dce2').cyl(8.6, 0, 6.8, 0.06, 5, 5);   // (the boat bays and the docks are at its back, on the water)
	} },
	// Temple Beth-El, 1954 (Percival Goodman): modern, of brick; the sanctuary under a shallow vault (the roof's form was
	// not found: from memory)
	templebethel: { size: [15, 4, 8], top: 12, draw(S) {
		S.paint('#b9785c').block(4, 0, 1, 11, 5, 7, { bay: 2.8, floor: 5 }); S.paint('#d6d2c6').slab(4, 5, 1, 11.2, 0.35, 7.2); S.paint('#c2a37a').slab(-9, 0, 0, 6, 8, 8); S.paint('#7d8f86').arc(-9, 8, 0, 12, 3.2, 15.8, 0.3, { n: 6 });
		S.paint('#3d4f7a').slab(-9, 1, -8.04, 3, 6, 0.04); S.paint(GOLD).slab(-9, 3.6, -8.1, 1.3, 0.1, 0.03).slab(-9, 2.6, -8.1, 0.08, 1, 0.03); for (let i = -3; i <= 3; i++) S.slab(-9 + i * 0.42, 3.7, -8.1, 0.06, 0.9, 0.03);   // (a menorah on the glass)
	} },
	// Lincoln School: the girls' school's long brick main building (its look is from memory)
	lincolnschool: { size: [20, 5, 7], top: 16, draw(S) { civic(S, { body: { hx: 20, hz: 6.6, h: 9.6 }, wall: '#a85e48', trim: '#f1efe8', win: { bay: 2.6, floor: 3.2 }, roof: 'hip', up: 2.4, roofCol: SLATE, cupola: { w: 2, h: 2.2, spire: 1.6, cap: 'dome', top: COPPER }, portico: { n: 4, w: 6, h: 5, deep: 1.8, r: 0.28, pedUp: 1.1 } }); } },
	// ================================================================ the third wave (owner, 2026-12-08: "Do another pass
	// for more monuments and landmarks"): what the research in Plans/B333PS_LANDMARKS.md still had that was not built,
	// and a few statues the research had missed (those say "from memory")
	// ---- Pawtucket
	// The Kinyon-McDevitt Building, Broad Street at Main: three storeys of brick with sandstone lintels, eleven bays, a
	// corner tower that has lost its cupola, an Art Deco shop front
	kinyon: { size: [13, 5, 6], top: 14, draw(S) {
		S.paint('#9c5540').block(0, 0, 0, 13, 10.2, 6, { bay: 2.3, floor: 3.4 }); S.paint('#c9b89a').slab(0, 10.2, 0, 13.2, 0.45, 6.2); S.paint('#2c3644').slab(0, 0.3, -6.06, 12.4, 2.6, 0.06).show(-9.3, 12.3, 0.35, 2.85, 0, { z: 6.15, units: 3 }); S.paint('#d9d2bf').slab(0, 2.9, -6.1, 13, 0.5, 0.1);
		S.paint('#9c5540').block(-11.6, 0, -4.6, 2.2, 12.6, 2.2, { bay: 2.2, floor: 3.4 }); S.paint('#c9b89a').slab(-11.6, 12.6, -4.6, 2.4, 0.4, 2.4); S.paint('#4a4d52').slab(-11.6, 13, -4.6, 1.9, 0.3, 1.9);
	} },
	// The Beswick Building, 1891, on a five-sided lot at the foot of Exchange Street: granite below, brick above
	beswick: { size: [7, 5, 6], top: 12, draw(S) {
		const five = [[-7, 5.5], [-7, -3], [-2, -6], [7, -4], [7, 5.5]], side = (i) => [five[i], five[(i + 1) % 5]];
		S.paint('#3b3f46').plate(five, 10.9); S.paint('#b9b7b0'); for (let i = 0; i < 5; i++) { const [a, b] = side(i); S.beam([a[0], 1.8, a[1]], [b[0], 1.8, b[1]], 0.5, 3.6); }
		S.paint('#a25a44'); for (let i = 0; i < 5; i++) { const [a, b] = side(i); S.beam([a[0], 7.3, a[1]], [b[0], 7.3, b[1]], 0.5, 7.4); }
		S.paint('#33475c'); for (let i = 0; i < 5; i++) { const [a, b] = side(i); for (const y of [5.6, 8.9]) S.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.58, 1.1); S.beam([a[0], 1.6, a[1]], [b[0], 1.6, b[1]], 0.58, 2); }
		S.paint('#b9b7b0'); for (const [x, z] of five) S.slab(x, 0, z, 0.45, 11, 0.45); S.paint('#d6d2c6'); for (let i = 0; i < 5; i++) { const [a, b] = side(i); S.beam([a[0], 11.1, a[1]], [b[0], 11.1, b[1]], 0.8, 0.4); }
	} },
	// The Summer Street stables, 21-23 Summer Street: three storeys of red brick under a heavy bracketed metal cornice,
	// a terracotta band across the front ("How Do The Beasts Groan")
	stables: { size: [7, 5, 9], top: 12, draw(S) {
		S.paint('#964a36').block(0, 0, 0, 7, 10.4, 9, { bay: 2.4, floor: 3.4 }); S.paint('#5f6b63').slab(0, 10.4, 0, 7.5, 0.7, 9.4); for (let i = -6; i <= 6; i += 2) S.slab(i, 9.8, -9.2, 0.18, 0.6, 0.3);
		S.paint('#c98a5c').slab(0, 3.5, -9.05, 5.6, 0.6, 0.05); S.paint('#3a2a20').slab(0, 0, -9.06, 1.8, 3.1, 0.06); S.paint('#4a4d52').slab(0, 11.1, 0, 6.6, 0.15, 8.6);
	} },
	// The old Boys Club, 53 East Avenue, 1902: three storeys of flat-roofed brick, plain Georgian Revival (what it is used for now was not found)
	boysclub: { size: [9, 5, 7], top: 12, draw(S) { civic(S, { body: { hx: 9, hz: 7, h: 10.4 }, wall: '#a4553d', trim: '#e2dccb', win: { bay: 2.6, floor: 3.4 }, base: '#b9b7b0' }); S.paint('#e2dccb').slab(0, 0.9, -7.2, 1.7, 3.6, 0.2).slab(0, 4.5, -7.3, 2.1, 0.35, 0.3); S.paint('#3a2a20').slab(0, 0.9, -7.42, 0.9, 2.6, 0.03); } },
	// The John F. Kennedy tower, Broad Street, 1963: a nine-storey slab and a five-storey wing; the end walls are poured
	// concrete, the sides glass and brick (its place is approximate)
	kennedytower: { size: [16, 13, 6], top: 30, draw(S) {
		S.paint('#a8674e').block(-4, 0, 0, 11, 27, 5, { bay: 2.8, floor: 3 }); S.paint(CONCRETE); for (const x of [-15.1, 7.1]) S.slab(x, 0, 0, 0.25, 27.6, 5.3); S.slab(-4, 27, 0, 11.3, 0.5, 5.3); S.paint('#7b8087').slab(-4, 27.5, 0, 3, 2, 2);
		S.paint('#a8674e').block(11.5, 0, 1, 4.5, 15, 4, { bay: 2.8, floor: 3 }); S.paint(CONCRETE).slab(11.5, 15, 1, 4.7, 0.4, 4.2).slab(-4, 0, -5.3, 2.6, 3.2, 0.5);
	} },
	// The Unknown Soldier's Monument, Mineral Spring Cemetery, 1902: a bronze Union infantryman at parade rest on a granite shaft
	unknownsoldier: { size: [1.6, 2, 1.6], top: 7, draw(S) { column(S, { h: 3.2, r: 0.62, base: 1.1, stone: GRANITE, figure: BRONZE, sides: 4, taper: 0.8, figH: 2.1, steps: 2 }); S.paint('#3b3f46').beam([0.3, 5.3, -0.2], [0.34, 7.1, -0.2], 0.05); } },
	// St. Joseph's, Walcott Street: the church (how it looks was not found: a brick church with a corner tower here) and
	// beside it the school of 1894, three storeys of hip-roofed brick with terracotta trim
	stjosephpawt: { size: [17, 6, 10], top: 30, draw(S) {
		S.paint('#a65a44').block(10, 0, 1, 6.4, 10.2, 7, { bay: 2.6, floor: 3.4 }); S.paint('#c98a5c').slab(10, 3.4, 1, 6.5, 0.25, 7.1).slab(10, 10.2, 1, 6.6, 0.4, 7.2); S.paint(SLATE).hip(10, 10.6, 1, 6.4, 7, 3, 0.5, 0.4); S.paint('#3a2a20').slab(10, 0, -6.06, 1, 2.8, 0.06);
		S.paint('#a65a44').slab(-6.5, 0, 0, 6, 9, 10); S.paint(SLATE).gable(-6.5, 9, 0, 6, 10, 5.4, { along: 'z', over: 0.4, wall: '#a65a44' }); S.paint('#3d4f7a'); for (let i = 0; i < 5; i++) for (const sx of [-1, 1]) S.slab(-6.5 + sx * 6, 2.2, -8 + i * 4, 0.06, 5, 0.55); S.disc(-6.5, 8.6, -10.05, 1.5, 0, -1);
		S.paint('#a65a44').block(-11, 0, -9.4, 2.2, 15, 2.2, { bay: 4.4, floor: 5 }); S.paint('#d8d2c4').slab(-11, 15, -9.4, 2.4, 0.3, 2.4); S.paint('#a65a44').slab(-11, 15.3, -9.4, 1.9, 3.2, 1.9); S.paint('#3b3f46'); for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(-11 + dx * 1.9, 15.9, -9.4 + dz * 1.9, dx ? 0.06 : 0.8, 2, dz ? 0.06 : 0.8);
		S.paint(COPPER).cone(-11, 18.5, -9.4, 2.3, 7, 8); S.paint('#5a3a28').slab(-6.5, 0, -10.06, 1.1, 3, 0.06);
	} },
	// The Slater Cotton mill (the American File Company's, 1863), Church Hill: two and a half storeys of gable-roofed
	// brick with a short wing at each end (its place is approximate: the district's middle is what was found)
	slatercotton: { size: [19, 4, 6], top: 12, draw(S) {
		mill(S, { hx: 14, hz: 4.6, floors: 2, floor: 3.6, wall: '#964a36', roof: 'gable', up: 3.2, roofCol: SLATE, tower: { x: 0, w: 3.6, h: 3.4, top: SLATE } });
		for (const sx of [-1, 1]) { S.paint('#964a36').block(sx * 16.4, 0, 2.6, 2.6, 7.2, 5.4, { bay: 2.6, floor: 3.6 }); S.paint(SLATE).gable(sx * 16.4, 7.2, 2.6, 2.6, 5.4, 2.2, { along: 'z', over: 0.3, wall: '#964a36' }); }
	} },
	// The Union Wadding mills, off Goff Avenue: two- and three-storey brick blocks joined one to the next, about ten of
	// them (five here, and a stack; their place is approximate)
	unionwadding: { size: [22, 5, 10], top: 24, draw(S) {
		for (const [x, z, hx, hz, fl, c] of [[-13, -3, 8, 5, 3, '#964a36'], [2, -4, 7, 4, 2, '#a25a44'], [15, -2, 6, 6, 3, '#8f4a38'], [-8, 6.5, 10, 3.5, 2, '#a25a44'], [10, 7, 8, 3, 2, '#964a36']]) { S.paint(c).block(x, 0, z, hx, fl * 3.5, hz, { bay: 2.6, floor: 3.5 }); S.paint('#d8d2c4').slab(x, fl * 3.5, z, hx + 0.15, 0.3, hz + 0.15); S.paint('#3b3f46').slab(x, fl * 3.5 + 0.3, z, hx - 0.3, 0.12, hz - 0.3); }
		stack(S, 3, 2, 23, 1.3, '#9a4b35'); S.paint('#964a36').block(-21, 0, -5.4, 1.8, 13.4, 1.8, { bay: 3.6, floor: 3.5 }); S.paint(SLATE).hip(-21, 13.4, -5.4, 1.8, 1.8, 2.2, 0, 0.25);
	} },
	// The Conant Thread mills: most of them burned in March 2020. Cleared lots and heaps of brick, the broken walls of
	// one mill, and a mill of 1919 that stands yet, its towers castellated (which mills stand was not found)
	conantruins: { size: [26, 4, 12], top: 19, draw(S) {
		S.paint('#8a8377').slab(0, 0, 0, 26, 0.08, 12); S.paint('#964a36').block(-14, 0, 3, 10, 13.2, 5.4, { bay: 2.8, floor: 3.3 }); S.paint('#d8d2c4').slab(-14, 13.2, 3, 10.2, 0.3, 5.6);
		for (const sx of [-1, 1]) { const x = -14 + sx * 9.2; S.paint('#964a36').block(x, 0, -3.6, 2.2, 16.6, 2.2, { bay: 2.2, floor: 3.3 }); S.paint('#d8d2c4'); for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) S.slab(x + dx * 1.8, 16.6, -3.6 + dz * 1.8, 0.4, 0.9, 0.4); }
		// (the burned mill: its walls stand to different heights, with holes where its windows were)
		S.paint('#7d4534'); for (const [x, h] of [[4, 6.5], [8, 9.5], [12, 4], [16, 7.5], [20, 2.6]]) S.slab(x, 0, -6, 1.9, h, 0.35); S.slab(22.5, 0, -1, 0.35, 5, 5).slab(3, 0, 2, 0.35, 3, 3);
		S.paint('#8f5a48'); for (const [x, z, r, h] of [[9, 0, 4, 1.6], [16, 4, 5, 2.1], [6, 7, 3, 1.1], [21, 8, 3.4, 1.3]]) S.cone(x, 0, z, r, h, 6);
		S.paint('#8d939a'); for (let x = -25.8; x <= 25.8; x += 3.2) S.cyl(x, 0, -11.8, 0.05, 2, 4); for (const y of [0.9, 1.95]) S.beam([-25.8, y, -11.8], [25.8, y, -11.8], 0.04);   // (a fence along the street)
	} },
	// The Gage Mill, 80 Fountain Street, 1868: three and a half storeys of gable-roofed brick, a small tower in the middle of its front (its place is approximate)
	gagemill: { size: [13, 5, 5], top: 17, draw(S) { mill(S, { hx: 13, hz: 4.8, floors: 3, floor: 3.5, wall: '#9a4b35', roof: 'gable', up: 3.6, roofCol: SLATE, tower: { x: 0, w: 3, h: 2.4, top: SLATE } }); } },
	// The paper box factory, Kenyon Avenue, 1914 on: two storeys of brick, long, added to more than once
	paperbox: { size: [22, 4, 8], top: 9, draw(S) {
		S.paint('#a25a44').block(-6, 0, 0, 16, 7.6, 8, { bay: 3, floor: 3.8 }); S.paint('#d8d2c4').slab(-6, 7.6, 0, 16.2, 0.35, 8.2); S.paint('#9a5440').block(16, 0, 1.5, 6, 6, 6.5, { bay: 3, floor: 3 }); S.paint('#d8d2c4').slab(16, 6, 1.5, 6.2, 0.3, 6.7);
		S.paint('#5f656d').slab(-14, 0, -8.06, 1.8, 3.4, 0.06).slab(-9, 0, -8.06, 1.8, 3.4, 0.06); S.paint('#7b8087').slab(-2, 7.95, 2, 2, 1.2, 1.4);
	} },
	// The Foster-Payne House, Belmont Street, 1878: two storeys of clapboard under many gables, and its carriage house with a cupola
	fosterpayne: { size: [10, 3, 6], top: 11, draw(S) {
		S.paint('#c9bf9f').block(-3, 0, 0, 4.6, 6.2, 4.2, { bay: 2.3, floor: 3.1 }); S.paint('#5a4a42').gable(-3, 6.2, 0, 4.6, 4.2, 3.2, { along: 'x', wall: '#c9bf9f' }).gable(-3, 6.2, -1.6, 2.2, 3, 3, { along: 'z', over: 0.3, wall: '#c9bf9f' }).gable(-5.6, 6.2, 2.2, 1.8, 2.4, 2.4, { along: 'z', over: 0.3, wall: '#c9bf9f' });
		S.paint('#8c4a3a').slab(-1, 6.2, 1, 0.45, 4.4, 0.45); portico(S, { x: -3, z: -4.2, w: 5, h: 3, n: 4, col: '#f1efe8', ped: false, deep: 1.8, r: 0.16, steps: false });
		S.paint('#bfb594').block(6.5, 0, 2, 3, 4.4, 3.4, { bay: 3, floor: 4.4 }); S.paint('#5a4a42').gable(6.5, 4.4, 2, 3, 3.4, 2.2, { along: 'x', wall: '#bfb594' }); S.paint('#f1efe8').slab(6.5, 6, 2, 0.6, 1.2, 0.6); S.paint('#5a4a42').hip(6.5, 7.2, 2, 0.6, 0.6, 0.8, 0, 0.2); S.paint('#3a2a20').slab(6.5, 0, -1.46, 1.4, 2.8, 0.06);
	} },
	// ---- Providence
	// The Brick Schoolhouse, 24 Meeting Street: a small brick school of the 18th century, two storeys under a gable
	brickschool: { size: [6, 3, 4], top: 10, draw(S) { house(S, { hx: 5.6, hz: 3.8, floors: 2, wall: '#a04f3a', roof: 'gable', roofCol: SLATE, trim: '#f1efe8', chimneys: 2, bay: 2.2 }); S.paint('#f1efe8').gable(0, 6, -3.8, 1.6, 0.3, 1.1, { along: 'z', over: 0.1, wall: '#a04f3a' }); } },
	// The Candace Allen House, 12 Benevolent Street: a brick Federal house of two storeys and five bays, a hip roof with
	// a small monitor on it, a portico of Corinthian columns
	candaceallen: { size: [7, 3, 6], top: 11, draw(S) {
		S.paint('#a8563f').block(0, 0, 0, 6.6, 6.8, 5.4, { bay: 2.6, floor: 3.4 }); S.paint('#f1efe8').slab(0, 6.8, 0, 6.8, 0.35, 5.6); S.paint(SLATE).hip(0, 7.15, 0, 6.6, 5.4, 2, 0.4, 0.3); S.paint('#f1efe8').slab(0, 8.6, 0, 1.8, 1, 1.4); S.paint(SLATE).hip(0, 9.6, 0, 1.8, 1.4, 0.6, 0.5, 0.2);
		for (const sx of [-1, 1]) { S.paint('#8c4a3a').slab(sx * 4.6, 7.2, 0, 0.5, 3, 0.5); } portico(S, { z: -5.4, w: 3.6, h: 3.4, n: 4, col: '#f1efe8', ped: false, deep: 1.6, r: 0.18 });
	} },
	// The Granoff Center for the Creative Arts, Angell Street, 2011: a box clad in grey zinc, cut down its middle, one
	// half half a floor higher than the other, the cut all glass (from memory)
	granoff: { size: [8, 5, 7], top: 14, draw(S) {
		S.paint('#6f757b').slab(-4, 1.4, 0, 3.9, 11, 7); S.paint('#7d848b').slab(4, 0, 0, 3.9, 11, 7); S.paint(GLASS).slab(0, 0.2, 0, 0.25, 12, 6.9).slab(-4, 0, -6.9, 3.6, 1.4, 0.1);
		S.paint('#4a4d52'); for (const y of [3.6, 7.2, 10.6]) S.slab(-4, y, -7.02, 3.9, 0.12, 0.04); for (const y of [2.2, 5.8, 9.2]) S.slab(4, y, -7.02, 3.9, 0.12, 0.04); S.paint(GLASS).slab(4, 3, -7.03, 2.6, 2.2, 0.03).slab(-4, 4.4, -7.03, 2.6, 2.2, 0.03);
	} },
	// Brown's Engineering Research Center, 2018: four floors of glass behind upright fins the colour of terracotta (from memory)
	engineering: { size: [13, 5, 11], top: 17, draw(S) {
		S.paint('#6f8fa6').slab(0, 0, 0, 12.6, 15, 10.6); S.paint('#b9785c'); for (let i = -12; i <= 12; i += 1.6) for (const sz of [-1, 1]) S.slab(i, 3.8, sz * 10.8, 0.12, 11.2, 0.25); for (let i = -10; i <= 10; i += 1.6) for (const sx of [-1, 1]) S.slab(sx * 12.8, 3.8, i, 0.25, 11.2, 0.12);
		S.paint('#d6d2c6').slab(0, 15, 0, 12.9, 0.4, 10.9).slab(0, 3.5, 0, 12.9, 0.3, 10.9); S.paint('#8d99a3').slab(0, 15.4, 0, 7, 1.6, 5);
	} },
	// Wheeler School, 216 Hope Street: a cluster of three-storey red brick buildings (three of them here)
	wheeler: { size: [15, 5, 9], top: 14, draw(S) {
		for (const [x, z, hx, hz, roof] of [[-8, -3, 6, 3.2, 'hip'], [7, -4, 5, 4.6, 'flat'], [2, 5, 9, 3.2, 'gable']]) { S.paint('#a4553d').block(x, 0, z, hx, 10, hz, { bay: 2.5, floor: 3.3 }); if (roof === 'flat') { S.paint('#e2dccb').slab(x, 10, z, hx + 0.2, 0.4, hz + 0.2); } else if (roof === 'hip') { S.paint(SLATE).hip(x, 10, z, hx, hz, 2.6, 0.5, 0.4); } else { S.paint(SLATE).gable(x, 10, z, hx, hz, 2.6, { along: 'x', wall: '#a4553d' }); } }
		S.paint('#f1efe8').slab(-8, 0, -6.3, 1.2, 3, 0.1).slab(-8, 12.2, -3, 0.8, 1.6, 0.8); S.paint(COPPER).cone(-8, 13.8, -3, 0.9, 1.2, 6);
	} },
	// The Fox Point Veterans Memorial (what it looks like was not found: a granite stone with a bronze plate here, and a flag)
	foxpointvets: { size: [2, 0.8, 1.2], top: 6.4, draw(S) {
		S.paint(GRANITE).slab(0, 0, 0, 1.6, 0.25, 0.8).taper(0, 0.25, 0, 1.1, 0.4, 1.7, 0.95, 0.3); S.paint(BRONZE).slab(0, 0.7, -0.42, 0.7, 0.9, 0.03);
		S.paint('#d8dce2').cyl(1.7, 0, 0.6, 0.06, 6.2, 5); S.paint('#b3261e').slab(2.3, 5.2, 0.6, 0.55, 0.7, 0.02); S.paint('#3d8f5a').cyl(-1.6, 0, 0.5, 0.4, 0.5, 6);
	} },
	// The Community Boating Center, India Point: a shingled boathouse with a deck, a ramp to its dock, small sailing boats tied up (from memory)
	boatingcenter: { size: [9, 3, 8], top: 9, draw(S) {
		S.paint('#9c8f7c').block(-2, 0, -2, 6, 3.6, 4, { bay: 3, floor: 3.6 }); S.paint('#4a4d52').gable(-2, 3.6, -2, 6, 4, 2.4, { along: 'x', wall: '#9c8f7c' }); S.paint('#8a6a4a').slab(-2, 0, 3, 6.6, 0.5, 1.2).slab(5.6, 0, 5, 0.8, 0.3, 3.2).slab(3, 0, 7.6, 5, 0.3, 0.7);
		for (const [x, c] of [[0, '#f4f2ea'], [2.4, '#f4f2ea'], [4.8, '#2e6fb0'], [6.6, '#f4f2ea']]) { S.paint(c).slab(x, 0.1, 6.4, 0.45, 0.4, 1.1); S.paint('#d8dce2').cyl(x, 0.5, 6.2, 0.04, 4.2, 4); S.paint('#f1efe8').beam([x, 4.4, 6.25], [x, 1.2, 7.3], 0.03, 0.03); }
	} },
	// The Public Safety Complex, by I-95, 2002: the police and fire headquarters, brick and glass, its entrance a round
	// drum of glass at the corner (its look is from memory)
	publicsafety: { size: [19, 5, 13], top: 16, draw(S) {
		S.paint('#a8674e').block(2, 0, 1, 17, 12, 12, { bay: 2.8, floor: 4 }); S.paint('#d6d2c6').slab(2, 12, 1, 17.2, 0.45, 12.2).slab(2, 4, 1, 17.1, 0.25, 12.1); S.paint(GLASS).cyl(-14, 0, -10, 4.4, 14, 12); S.paint('#d6d2c6').cyl(-14, 14, -10, 4.7, 0.5, 12);
		S.paint('#8d99a3').slab(4, 12.45, 3, 6, 1.8, 4); S.paint('#d8dce2').cyl(12, 12.4, 8, 0.12, 9, 5, 0.04);
	} },
	// The Gas Company's Purifier House, Allens Avenue, 1900: four storeys of steel and concrete, long, with tall round-headed windows
	purifierhouse: { size: [16, 7, 7], top: 17, draw(S) {
		S.paint('#b3a892').block(0, 0, 0, 16, 14.4, 7, { bay: 3.2, floor: 3.6 }); S.paint('#8f8676').slab(0, 14.4, 0, 16.3, 0.5, 7.3); S.paint('#4a4d52').gable(0, 14.9, 0, 15.6, 6.6, 1.6, { along: 'x', over: 0.2, wall: '#b3a892' });
		S.paint('#8f8676'); for (let i = -4; i <= 4; i++) S.slab(i * 3.6, 0, -7.1, 0.28, 14.4, 0.14);
	} },
	// The rubber works lofts, Valley Street: the long brick ranges of a rubber mill, four storeys, with stair towers and a stack; flats now
	rubberlofts: { size: [30, 7, 12], top: 28, draw(S) {
		mill(S, { hx: 30, hz: 5.4, floors: 4, floor: 3.5, wall: '#964a36', roof: 'flat', tower: { x: -12, w: 4.6, h: 3.6, cap: 'flat' } }); S.paint('#964a36').block(14, 0, -6.4, 2.2, 17, 1.6, { bay: 4.4, floor: 3.5 }); S.paint('#d8d2c4').slab(14, 17, -6.4, 2.4, 0.4, 1.8);
		S.paint('#9a5440').block(-14, 0, 9, 12, 10.5, 3.2, { bay: 2.6, floor: 3.5 }); S.paint('#d8d2c4').slab(-14, 10.5, 9, 12.2, 0.3, 3.4); stack(S, 18, 9, 27, 1.4, '#9a4b35');
	} },
	// The arts center on Valley Street: one great room of a rubber mill, brick below and glass above under a long monitor roof
	artscenter: { size: [13, 5, 9], top: 13, draw(S) {
		S.paint('#964a36').slab(0, 0, 0, 13, 5, 9); S.paint('#5d7f99').slab(0, 5, 0, 13.02, 3.4, 9.02); S.paint('#3b3f46'); for (let i = -12; i <= 12; i += 3) for (const sz of [-1, 1]) S.slab(i, 5, sz * 9.06, 0.12, 3.4, 0.05);
		S.paint('#4a4d52').gable(0, 8.4, 0, 13, 9, 1.6, { along: 'x', over: 0.3, wall: '#964a36' }); S.paint('#5d7f99').slab(0, 9.4, 0, 11, 1.3, 2.6); S.paint('#4a4d52').gable(0, 10.7, 0, 11, 2.6, 0.7, { along: 'x', over: 0.2, wall: '#4a4d52' }); S.paint('#3a2a20').slab(0, 0, -9.06, 2, 3.6, 0.06);
	} },
	// The Richmond Fountain, 1873, at the foot of the Athenaeum's steps: a small Gothic house of granite over a basin
	richmondfountain: { size: [1.3, 1.3, 0.9], top: 3.6, draw(S) {
		S.paint(GRANITE).slab(0, 0, 0, 1.3, 0.3, 0.9).slab(0, 0.3, 0.3, 1, 1.9, 0.4); for (const sx of [-1, 1]) S.cyl(sx * 0.8, 0.3, -0.3, 0.13, 1.6, 6); S.gable(0, 2.2, 0, 1.1, 0.75, 1.1, { along: 'z', over: 0.1, wall: GRANITE });
		S.paint('#8a8377').slab(0, 0.3, -0.35, 0.6, 0.55, 0.35); S.paint('#6fb3d9').slab(0, 0.85, -0.35, 0.5, 0.04, 0.27); S.paint('#3b3f46').slab(0, 1.2, -0.11, 0.3, 0.5, 0.02);
	} },
	// The lunch wagon by City Hall: a diner on wheels, bright aluminium, hauled to the kerb of an evening since 1893
	// (the name of the business is not used). The trailer, and the cab of the truck that hauls it
	lunchwagon: { size: [7, 1.6, 1.5], top: 3.6, keep: false, draw(S) {
		S.paint('#c9ced3').slab(-1.2, 0.7, 0, 4.6, 2.5, 1.3); S.paint('#e8ecef').slab(-1.2, 3.2, 0, 4.7, 0.22, 1.4); S.paint('#ffd27a').slab(-1.2, 1.9, -1.32, 3.9, 0.75, 0.03); S.paint('#b03a2e').slab(-1.2, 2.85, -1.33, 4.4, 0.22, 0.03); S.paint('#3b3f46').slab(2.6, 0.7, -1.32, 0.45, 1.9, 0.03);
		S.paint('#2a2d31'); for (const x of [-4.2, -3.2, 1.6]) for (const sz of [-1, 1]) S.disc(x, 0.42, sz * 1.32, 0.42, 0, sz, 8); S.paint('#8a2e24').slab(5.3, 0.6, 0, 1.2, 1.9, 1.2); S.paint(GLASS).slab(6.1, 1.6, 0, 0.45, 0.8, 1.1); S.paint('#2a2d31'); for (const sz of [-1, 1]) S.disc(5.6, 0.42, sz * 1.22, 0.42, 0, sz, 8);
	} },
	// Ebenezer Knight Dexter, 1893, at the head of the training ground he left the town: a bronze figure on a tall granite pedestal (from memory)
	dexterstatue: { size: [1.6, 2.4, 1.6], top: 7.6, draw(S) { statue(S, { plinth: [1, 3.6, 1], stone: GRANITE, figure: BRONZE, figH: 2.9, steps: 2 }); S.paint(BRONZE).slab(0, 2.2, -1.02, 0.6, 0.8, 0.03); } },
	// Marcus Aurelius, on the green behind Sayles Hall: a bronze rider, cast in 1908 from the one on the Capitoline (from memory)
	marcusaurelius: { size: [2.4, 2.6, 1.4], top: 8, draw(S) { statue(S, { plinth: [2, 2.6, 1.1], stone: '#cfc8b6', figure: BRONZE, figH: 4.4, horse: true, steps: 1 }); } },
	// Mayor Thomas A. Doyle, 1889: a bronze figure on a granite pedestal (from memory; it has been moved more than once, and its place is approximate)
	doylestatue: { size: [1.4, 2, 1.4], top: 6.6, draw(S) { statue(S, { plinth: [0.9, 3, 0.9], stone: GRANITE, figure: BRONZE, figH: 2.7, steps: 2 }); } },
	// The stone machine shop, 116 Elm Street, 1848: the oldest works in the Jewelry District, two and a half storeys of stone under a gable (its place is approximate)
	stoneshop: { size: [11, 4, 5], top: 12, draw(S) { mill(S, { hx: 11, hz: 4.6, floors: 2, floor: 3.6, wall: '#9a958a', roof: 'gable', up: 3.4, roofCol: SLATE, trim: '#cfc8b6' }); S.paint('#3a2a20').slab(-6, 0, -4.66, 1.2, 3, 0.06); } },
	// ---- East Providence
	// The Red Bridge's east abutment: the swing bridge of 1895 came down in 1977. Its stone abutment stands on the bank,
	// and the stone wall that carried its road up from Massasoit Avenue
	redbridge: { size: [9, 1.5, 4], top: 4.4, draw(S) {
		S.paint('#8f8a80').taper(3, 0, 0, 4.6, 3.6, 3.6, 4.2, 3.2); S.paint('#a39d92').slab(3, 3.6, 0, 4.4, 0.3, 3.4); S.paint('#8f8a80'); for (const sz of [-1, 1]) S.taper(-4.5, 0, sz * 2.6, 4.4, 0.5, 2.6, 4.4, 0.4); S.paint('#6f8a4f').slab(-4.5, 0, 0, 4.4, 2, 2.2);
		S.paint('#3b3f46'); for (const sz of [-1, 1]) S.beam([-1, 4.4, sz * 3], [7.4, 4.4, sz * 3], 0.06, 0.06); for (let x = -1; x <= 7.4; x += 1.4) for (const sz of [-1, 1]) S.slab(x, 3.9, sz * 3, 0.04, 0.5, 0.04);
	} },
	// The gatehouse at Richmond Square: a small brick house on the Red Bridge's west abutment, over the water
	gatehouse: { size: [6, 2.5, 5], top: 9, draw(S) {
		S.paint('#8f8a80').taper(0, 0, 0, 6, 5, 1.8, 5.6, 4.6); S.paint('#a4553d').block(0, 1.8, 0, 4.6, 3.6, 3.6, { bay: 2.3, floor: 3.6 }); S.paint(SLATE).hip(0, 5.4, 0, 4.6, 3.6, 2.4, 0.3, 0.5); S.paint('#8c4a3a').slab(2.6, 6.4, 0, 0.4, 2.2, 0.4); S.paint('#3a2a20').slab(0, 1.8, -3.66, 0.6, 2.2, 0.06);
	} },
	// Crook Point's east approach: the viaduct that carried the railway out to the bridge. Stone piers and rusted
	// girders, the track gone
	crookviaduct: { size: [22, 2, 2], top: 5.6, over: true, draw(S) {
		S.paint('#8f8a80'); for (let x = -20; x <= 20; x += 8) S.taper(x, 0, 0, 1, 2.2, 4, 0.8, 1.9); S.paint('#7a4a36'); for (const sz of [-1, 1]) S.slab(0, 4, sz * 1.3, 22, 1.1, 0.16); S.paint('#5a4636'); for (let x = -21; x <= 21; x += 1.5) S.slab(x, 5.05, 0, 0.14, 0.14, 1.5);
		S.paint('#6f8a4f'); for (const x of [-15, -3, 9, 17]) S.cone(x, 5.1, 0.3, 0.7, 1 + (x % 2 ? 0.4 : 0), 5);   // (brush growing where the track was)
	} },
	// The empty pedestal in Constance Witherby Park: the bronze was taken away, and its stone base is what there is
	witherbybase: { size: [1.2, 0.8, 1.2], top: 1.7, draw(S) { S.paint(GRANITE).slab(0, 0, 0, 1.2, 0.3, 1.2).taper(0, 0.3, 0, 0.9, 0.9, 1.1, 0.8, 0.8).slab(0, 1.4, 0, 0.9, 0.15, 0.9); S.paint('#8a8377').slab(0, 1.55, 0, 0.3, 0.06, 0.3); } },
	// The parkway overlook: the edge of the bluff on Veterans Memorial Parkway (Olmsted Brothers, from 1910), a picnic
	// table and a rail, the river and the city beyond
	overlook: { size: [5, 0.6, 2], top: 1.2, draw(S) {
		S.paint('#7a5a3c').slab(-2, 0.7, 0, 1, 0.08, 0.4).slab(-2, 0.4, -0.7, 1, 0.07, 0.16).slab(-2, 0.4, 0.7, 1, 0.07, 0.16); for (const sx of [-1, 1]) S.beam([-2 + sx * 0.8, 0, -0.75], [-2 + sx * 0.8, 0.72, 0.2], 0.08).beam([-2 + sx * 0.8, 0, 0.75], [-2 + sx * 0.8, 0.72, -0.2], 0.08);
		S.paint('#6b4a32'); for (let x = -4.6; x <= 4.6; x += 2.3) S.cyl(x, 0, 1.8, 0.1, 1.05, 5); S.beam([-4.6, 0.95, 1.8], [4.6, 0.95, 1.8], 0.1).beam([-4.6, 0.5, 1.8], [4.6, 0.5, 1.8], 0.08); S.paint('#7a5a3c').slab(2.6, 0.45, 0, 0.85, 0.07, 0.22).slab(2.6, 0.75, 0.2, 0.85, 0.22, 0.04); S.paint('#3b3f46'); for (const sx of [-1, 1]) S.slab(2.6 + sx * 0.7, 0, 0, 0.04, 0.45, 0.2);
	} },
	// The East Junction track, by the tanks: a railway nobody runs on. Rusted rails on their sleepers, weeds, a buffer stop
	oldtrack: { size: [14, 0.5, 1.2], top: 1.5, over: true, draw(S) {
		S.paint('#8a8377').slab(0, 0, 0, 14, 0.1, 1.2); S.paint('#5a4636'); for (let x = -13.6; x <= 13.6; x += 0.9) S.slab(x, 0.1, 0, 0.12, 0.08, 1); S.paint('#7a4a36'); for (const sz of [-1, 1]) S.slab(0, 0.18, sz * 0.6, 14, 0.08, 0.04);
		S.paint('#7a4a36').beam([12.6, 0.2, -0.6], [13.6, 1.2, -0.6], 0.1).beam([12.6, 0.2, 0.6], [13.6, 1.2, 0.6], 0.1); S.paint('#5a4636').slab(13.6, 1, 0, 0.12, 0.2, 0.8); S.paint('#6f8a4f'); for (const x of [-9, -2, 5]) S.cone(x, 0.1, (x % 2) * 0.4, 0.45, 0.8, 5);
	} },
	// Providence Country Day School, Waterman Avenue (founded 1923; how its buildings look was not found: a brick main
	// building with a cupola here, and the field house behind it)
	countryday: { size: [16, 5, 12], top: 15, draw(S) {
		civic(S, { body: { hx: 12, hz: 4.6, h: 7 }, wall: '#a85e48', trim: '#f1efe8', win: { bay: 2.6, floor: 3.5 }, roof: 'gable', up: 3, roofCol: SLATE, cupola: { w: 1.8, h: 2, spire: 1.6 }, portico: { w: 5, h: 5, n: 4, r: 0.26, deep: 1.8 } });
		S.paint('#b9b7b0').slab(3, 0, 10.4, 12, 8, 5); S.paint('#8d99a3').arc(3, 8, 10.4, 10, 2, 24, 0.25, { along: 'z', n: 5 });
	} },
	// An elementary school of the 1950s: one storey of brick with bands of windows, its hall standing higher (how
	// Whiteknact School and Orlo Avenue School look was not found: both are this)
	gradeschool: { size: [16, 3, 8], top: 8, draw(S) {
		S.paint('#b0664c').block(-3, 0, 0, 13, 4, 6, { bay: 2.2, floor: 4 }); S.paint('#d6d2c6').slab(-3, 4, 0, 13.3, 0.35, 6.3); S.paint('#b0664c').slab(13, 0, 1, 3.6, 7, 7); S.paint('#d6d2c6').slab(13, 7, 1, 3.8, 0.35, 7.2);
		S.paint('#d6d2c6').slab(-3, 3, -7, 2.6, 0.2, 1); S.paint('#5f656d'); for (const x of [-5.2, -0.8]) S.cyl(x, 0, -7.7, 0.08, 3, 5); S.paint('#2e6fb0').slab(-3, 0, -6.06, 1.4, 2.6, 0.06); S.paint('#d8dce2').cyl(-12, 0, -7.6, 0.06, 6.4, 5); S.paint('#b3261e').slab(-11.4, 5.4, -7.6, 0.55, 0.7, 0.02);
	} },
};
// (each model's block is measured from what it draws, so the two can not disagree: as wide and as deep as the model
// is about its middle, less the eaves; its top is its highest point. Only how high its bulk is, size[1], is given by hand)
{
	const kit = { col: { set() {} }, ref() {}, lo: null, hi: null, tri(a, b, c) { for (const p of [a, b, c]) for (let k = 0; k < 3; k++) { kit.lo[k] = Math.min(kit.lo[k], p[k]); kit.hi[k] = Math.max(kit.hi[k], p[k]); } }, quad(a, b, c, d) { kit.tri(a, b, c); kit.tri(a, c, d); } };
	const up = (v) => Math.ceil(v * 10 - 1e-6) / 10;
	for (const M of Object.values(MODELS)) {
		kit.lo = [0, 0, 0]; kit.hi = [0, 0, 0]; M.draw(shaper(kit, { x: 0, z: 0, yaw: 0 }, M.shrink || 1));
		M.top = up(kit.hi[1]); M.size = [up(Math.max(1, Math.max(-kit.lo[0], kit.hi[0]) - 0.4)), Math.min(M.size[1], M.top / 2), up(Math.max(1, Math.max(-kit.lo[2], kit.hi[2]) - 0.4))];
	}
}
export const modelOf = (b) => (b && b.model && MODELS[b.model]) || null;
