// descent/js/codex.js — the Codex: a journal that fills in as you meet things. (Plans/DESCENT_PLAN.md section 7.)
// It is the visible shape of "knowledge as progression": nothing here makes the adventurer stronger.
//
//   ENTRIES            every creature, item, trap, place, person and secret: { id, group, name, text }
//   observe(s, seen)   looks at a run's state and marks what is on the screen (or has been done) in `seen`
//                      -> the ids that are new. It only READS the state: the run, its replay and its save are untouched.
//   counts(seen)       -> { all: [found, total], creatures: [found, total], ... }
//
// A thing is met when it is on the adventurer's side of the level and inside the view. A secret is marked only once
// its step has been done (s.secret, secret.js). `seen` lives in the camp's save (camp.js), across runs.
import { sawAt } from './works.js';
import { T, CAP, ICE, LASER, MIRROR_UP, MIRROR_DN, BELT_L, BELT_R, GATE, GATE_OPEN, SPIKES, ARROW_L, ARROW_R, CRUMBLE, GOLD, VENT, PRESS, SLAB, ROPE, LADDER, VINE } from './tiles.js';

export const GROUPS = Object.freeze([['creatures', 'Creatures'], ['items', 'Items'], ['traps', 'Traps'], ['places', 'Places'], ['people', 'People'], ['secrets', 'Secrets']]);

const C = 'creatures', I = 'items', TR = 'traps', P = 'places', PE = 'people', S = 'secrets';
export const ENTRIES = Object.freeze([
	[C, 'rat', 'Cave rat', 'Runs the floor it is on and bites for a heart. Two hits, or one stomp. Stunned, it can be carried and thrown.'],
	[C, 'wing', 'Gloomwing', 'Hangs from the roof until you pass under, then swoops. One hit.'],
	[C, 'spider', 'Threadling', 'Drops on a thread. Its bite poisons: a heart every 12 seconds until cured.'],
	[C, 'maw', 'Maw toad', 'Swallows what touches its mouth for 2 hearts, then chews with its guard down. Four hits.'],
	[C, 'eel', 'Eel', 'Lives in water and comes for a swimmer. Harmless to anyone on dry rock.'],
	[C, 'grasp', 'Grasper', 'Sits on a pool\'s floor and holds a swimmer down while their breath runs out.'],
	[C, 'ember', 'Ember', 'A living coal. It hops at you, lights what it lands on, and dies in water.'],
	[C, 'armour', 'Suit of armour', 'A statue until you come within 3 tiles. It takes half a second to rise, strikes for 2 hearts, then rests.'],
	[C, 'wisp', 'Wisp', 'Drifts through the rock itself and can not be harmed. A touch costs a heart, and it backs away for 3 seconds.'],
	[C, 'gearmaw', 'The Gearmaw', 'Its armour turns everything but a bomb. After charging into a wall it hangs open: then everything hurts it.'],
	[C, 'mothercap', 'Mother Cap', 'Rooted in her grotto, she never moves. Her cap turns everything but a bomb. After she heaves her spore balls she breathes, her gills glowing open: then everything hurts her. Then the floor rumbles: move, before her roots burst up. She buds sporelings, two at a time.'],
	[C, 'shade', 'The Hollowing', 'After 3 minutes on a level it comes in through the rock, growing, and kills on touch. Leave.'],
	[C, 'hound', 'Cave hound', 'A lost companion. It follows you. Bring it to the exit for a heart.'],
	[C, 'owl', 'Lamp owl', 'A lost companion. It follows you. Bring it to the exit for a heart.'],
	[C, 'cat', 'Burrow cat', 'A lost companion. It follows you. Bring it to the exit for a heart.'],
	[C, 'strider', 'Cave strider', 'A mount. Door rides it: faster, a higher jump, a kick for a sword, and it takes the first hit for you.'],
	[C, 'sporeling', 'Sporeling', 'A little cap on legs, in the Fungal Hollows. It hops at you for a heart. Kill it and it bursts into spores, so kill it from afar, or be ready to sleep. Spores do not trouble it.'],
	[C, 'moth', 'Glowmoth', 'Drawn to your lantern. It hovers a few tiles off, then swoops in to bite. One hit.'],
	[C, 'slug', 'Mould slug', 'Slow, and it does not bite. But where it crawls it leaves creeping mould. Three hits.'],
	[C, 'spitter', 'Puff spitter', 'Rooted in the floor. It turns to face you and spits a spore ball that bursts where it lands, or on you. Its mouth swells before it spits. Two hits.'],
	[C, 'shambler', 'Shroom shambler', 'Slow, and hard to hurt: four hits, one a stomp. Its bite is heavy. Every hit you land puffs spores around it.'],
	[C, 'mycelid', 'Mycelid', 'A knot of threads hanging from a roof. It drops on you as you pass under, and its touch tangles you for a moment.'],
	[C, 'beetle', 'Hollow beetle', 'It walks its floor. When it sees you on its row it curls up and rolls at you, fast. A wall dazes it.'],
	[C, 'toad', 'Cap toad', 'It leaps at you from far off. Off a bounce cap, much higher.'],
	[C, 'rimewing', 'Rimewing', 'A frost bat of the Frost Deeps. It roosts until you come near below it, then swoops. Its bite chills you: slower, for 3 seconds.'],
	[C, 'skateseal', 'Skate seal', 'It slides at you along its floor, fast on ice and slow to turn. Jump it as it comes. Two hearts.'],
	[C, 'lurker', 'Snow lurker', 'Hidden under the snow: a mound you can hardly tell from the rest. Come within 3 tiles and it bursts up and hops at you.'],
	[C, 'brute', 'Frost brute', 'Slow and tough: five hits, one a stomp. It plods toward you and throws snowballs that hurt and chill.'],
	[C, 'wraith', 'Ice wraith', 'A pale spirit of the Frost Deeps. It drifts slowly through rock, straight at you. Its touch chills. One hit undoes it.'],
	[C, 'spinner', 'Rime spinner', 'It hangs under a roof and spits frost webs down at you. A web that hits roots you a moment, and chills you.'],
	[C, 'crab', 'Shardcrab', 'It scuttles its floor. With you on its row it fires an ice shard straight along it, hard enough to knock you flat.'],
	[C, 'tortoise', 'Glacier tortoise', 'Slow and tough: four hits, one a stomp. The floor it walks on freezes to ice behind it.'],
	[C, 'mole', 'Rock mole', 'It tunnels through the rock of the Crystal Mines straight toward you, a tile at a time, and bites when it gets there.'],
	[C, 'golem', 'Crystal golem', 'Slow and very tough: six hits, one a stomp. Close by, it rears up and slams its floor: on that floor you are knocked flat. Jump as it comes down.'],
	[C, 'sapper', 'Kobold sapper', 'It lobs lit bombs at you, three in all, and runs from you after each. A bomb is a bomb, whoever lit it.'],
	[C, 'glint', 'Glint fly', 'Tiny crystal flies, three to a swarm. They dart at you, and a single hit ends each.'],
	[C, 'miner', 'Lost miner', 'A ghost with a lantern. It drifts through rock toward you; its touch does not hurt, but it takes your gold and flees. Kill it and it drops what it took.'],
	[C, 'worm', 'Tunnel worm', 'Hidden in a wall beside a floor. Come within three tiles along that floor and it lunges out of the rock, then draws back.'],
	[C, 'ram', 'Quartz ram', 'With you on its row it paws the ground, then charges. A charge into a wall leaves it dazed.'],
	[C, 'slime', 'Geode slime', 'It hops at you. Kill it and it splits into two small ones.'],
	[C, 'cogling', 'Cogling', 'A little wind-up walker of the Clockwork Depths. It potters along its floor; with you on its row and near, it runs at you.'],
	[C, 'hopper', 'Spring hopper', 'A body on a coiled spring. It bounds at you, high and far.'],
	[C, 'turret', 'Brass turret', 'Bolted to its floor. It turns to you and fires a bolt along its row, hard enough to knock you flat. Three hits, one a stomp; its touch does no harm.'],
	[C, 'roller', 'Roller', 'A wheel with a will. It rolls its floor fast, and faster still toward you. Jump it.'],
	[C, 'sentry', 'Sentry', 'An armoured automaton with a shield: the sword glances off its front. Strike it from behind, stomp it, or bomb it. Its blow knocks you flat.'],
	[C, 'drone', 'Copper drone', 'It flies above you, keeping its height, and drops sparks that burn. One hit brings it down.'],
	[C, 'boiler', 'Boiler imp', 'It waddles at you, and close by it hisses, shakes, then bursts in a scald of steam: a heart and a knock. Kill it while it hisses and it does not.'],
	[C, 'magnet', 'Magnet bot', 'With you on its row it draws you in toward it, a step at a time, and bites when you arrive. Leave its row to slip it.'],

	[I, 'rock', 'Rock', 'Thrown, it stuns and hurts. Thrown past an arrow trap, it spends the arrow.'],
	[I, 'pot', 'Pot', 'Breaks when thrown or dropped. Some hold gold; some hold something alive.'],
	[I, 'skull', 'Skull', 'Light, and it breaks on the first thing it hits.'],
	[I, 'bomb', 'Bomb', 'Breaks rock, lights what burns, and sets off other bombs. With Down held it is set at your feet.'],
	[I, 'rope', 'Rope', 'Flies up and hangs from where it catches. It burns.'],
	[I, 'gold', 'Gold', 'Your score. A nugget is 200, a gem 800. Every 2,000 is a star when the run ends.'],
	[I, 'vein', 'Gold vein', 'Gold in the rock. A bomb breaks it out. In the Crystal Mines the sword chips at it too: three blows, and a gem falls out.'],
	[I, 'chest', 'Chest', 'Door, or the sword, opens it.'],
	[I, 'key', 'Key', 'Carry it to its lockbox.'],
	[I, 'box', 'Lockbox', 'The level\'s richest prize. Only the key opens it.'],
	[I, 'bombs', 'Crate of bombs', 'Three bombs, once paid for at the counter.'],
	[I, 'ropes', 'Crate of ropes', 'Three ropes, once paid for at the counter.'],
	[I, 'tonic', 'Heart tonic', 'One more heart, up to 6.'],
	[I, 'soles', 'Spring soles', 'A higher jump for the rest of the run.'],
	[I, 'antidote', 'Antidote', 'Cures poison.'],

	[TR, 'spikes', 'Spikes', 'Landing on them kills. Walking through them does not.'],
	[TR, 'arrow', 'Arrow trap', 'A wall with a face. It shoots one arrow along its row at the first thing that passes.'],
	[TR, 'crumble', 'Crumbling ledge', 'Shakes for 0.4 seconds when stood on, then falls away.'],
	[TR, 'slab', 'Slab', 'Shakes when a body passes under it, then falls for 2 hearts. A thrown rock brings it down early.'],
	[TR, 'stone', 'Rolling stone', 'Shudders when you step into its row, then rolls at you faster than you run: 2 hearts. Jump it. It breaks on the first wall.'],
	[TR, 'vent', 'Flame vent', 'Glows, then fires for a moment: a heart, and it lights you. It runs on a clock.'],
	[TR, 'press', 'Press', 'Shakes, then slams to the floor. It kills. It runs on a clock.'],
	[TR, 'cap', 'Bounce cap', 'A giant mushroom in the floor. Land on it and it springs you up, higher still if you hold Jump. Hold Down to land and stand on it.'],
	[TR, 'belt', 'Conveyor belt', 'A floor in the Clockwork Depths that carries you, and what lies on it, the way its arrows point: a little slower than a walk. Run against it for slow headway. A bomb breaks it.'],
	[TR, 'gate', 'Clock gate', 'Iron bars across a low passage in the Clockwork Depths, on a clock: open a while, shut a while. It never shuts on a body, and nothing breaks it. Wait for it.'],
	[TR, 'saw', 'Saw blade', 'A blade half sunk in the floor of the Clockwork Depths, running back and forth along its track: a heart and a knock if it meets you. Jump it. It cuts creatures too.'],
	[TR, 'laser', 'Laser', 'An emitter in the rock of the Crystal Mines. It flickers, then fires a beam across the cave, then rests: a heart if it touches you. It runs on a clock.'],
	[TR, 'mirror', 'Crystal mirror', 'A slanted crystal standing in the open. You walk through it, but a laser beam turns on it. A bomb breaks it, and the beam goes on straight.'],
	[TR, 'cart', 'Mine cart', 'On its rail in the Crystal Mines. Door gets you in; left and right roll it, faster than you run, and it coasts to a stop at the end of its rail. Jump gets you out. At speed it knocks creatures out of its way.'],
	[TR, 'cavein', 'Cave-in', 'A weak roof in the Crystal Mines. Go under it and it rumbles; a moment later its rocks come down. Once.'],
	[TR, 'ice', 'Ice', 'The floors of the Frost Deeps: slow to get going on, slower to stop. Over a pool it is a thin lid: a bomb breaks it, and so does a hard landing, into the cold water under it. Out of that water you are chilled, and slower, for 3 seconds.'],
	[TR, 'icicle', 'Icicle', 'A great icicle under a roof. Pass beneath it and it trembles, then drops for 2 hearts. Run.'],
	[TR, 'mould', 'Creeping mould', 'Sticky stuff on the floor: on it you go no faster than half a walk. It creeps a little further every few seconds. Fire burns it away, and so does a blast.'],
	[TR, 'puff', 'Puffball', 'Break it, with a blow, a throw or a blast, and it bursts into spores. Breathe them and you fall asleep where you stand. So does anything else.'],
	[TR, 'water', 'Water', 'You sink slowly, and Jump is a stroke upwards. With your head under, your breath lasts 10 seconds.'],
	[TR, 'current', 'Current', 'A stretch of a pool that runs one way and carries you with it. Swim against it and you gain slowly. Grab a ledge to stop.'],
	[TR, 'magma', 'Magma', 'Burns for a heart. Going under it is the end. Water turns it to stone.'],

	[P, 'roots', 'The Rootworks', 'Four levels of roots, ladders and vines. Its last level has two ways down.'],
	[P, 'cisterns', 'The Drowned Cisterns', 'Three flooded levels, through the cyan door.'],
	[P, 'forge', 'The Ember Forge', 'Three levels of magma and machinery, through the orange door.'],
	[P, 'vaults', 'The Vaults', 'Three levels under both. There is always a key and its lockbox.'],
	[P, 'grotto', 'Mother Cap\'s grotto', 'Below the Clockwork Depths, at the heart of the mycelium that feeds the Hollows. Act 2 ends here: when she falls, the way out opens, and the run is won.'],
	[P, 'boss', 'The Gearmaw\'s hall', 'Under the last level. When it falls, two ways open: out, and the run is won; or deeper.'],
	[P, 'hollows', 'The Fungal Hollows', 'Below the Gearmaw, three levels deep. Caps that glow, shelves of fungus, threads of mould. Its stars come on top of the Gearmaw\'s.'],
	[P, 'frost', 'The Frost Deeps', 'Below the Hollows, through the pale door. Blue ice under snow, icicles, ice shelves and still pools. Three levels.'],
	[P, 'clockwork', 'The Clockwork Depths', 'Below the Frost Deeps or the Crystal Mines: old works of iron and brass, gears turning in the dark. Presses and flame vents, conveyor belts, gates on a clock and saw blades on their tracks. Three levels: the last of act 2.'],
	[P, 'crystal', 'The Crystal Mines', 'Below the Hollows, through the violet door. Ladders up the old shafts, crystals growing from the rock, gem veins everywhere. Three levels.'],
	[P, 'behind', 'Behind the level', 'Blue doors lead to rooms behind the rock.'],
	[P, 'stall', 'A guild stall', 'Carry a crate to the counter and press Door to pay.'],
	[P, 'altar', 'An altar', 'Lay dead creatures on it. Every 3 favour is a boon: a curse lifted, poison cured, a heart, bombs or ropes.'],
	[P, 'crypt', 'A crypt', 'Someone is sealed inside. Door opens it, and they follow you. Reach the exit with them and they wait at camp.'],
	[P, 'archive', 'The Hidden Archive', 'One level before the Gearmaw. Nothing of the upper cave lives there, and its treasure is worth double.'],

	[PE, 'keeper', 'Tollkeeper', 'Sells goods behind a door. Harm one, or leave without paying, and the whole guild is hostile for the rest of the run.'],
	[PE, 'enforcer', 'Guild enforcer', 'After a robbery, one waits at the exit of every level.'],
	[PE, 'lamplighter', 'The Lamplighter', 'Kept the lamps of the upper works until they all went out. Found in a crypt.'],
	[PE, 'tinker', 'The Tinker', 'Came to see how the Gearmaw was made. Found in a crypt.'],
	[PE, 'wanderer', 'The Wanderer', 'Does not say what they are looking for. Found in a crypt.'],
	[PE, 'digger', 'The digger', 'At camp. Every run\'s gold goes into their fund. For that, and an unbroken pot carried down into an area, they open a tunnel to it. A tunnel run pays half stars.'],

	[S, 'idol', 'The cracked idol', 'It lay behind a door on the Rootworks\' third level, and it can be carried down.'],
	[S, 'restored', 'The idol restored', 'Washed under water in the Cisterns, or tempered in a flame vent\'s fire in the Forge.'],
	[S, 'door', 'The sealed door', 'On the Vaults\' last level. It opens only to the restored idol in your hands.'],
	[S, 'seal', 'The Seal of the Archive', '5,000 gold, your hearts made whole, and a ward against one killing blow.'],
].map(([group, id, name, text]) => Object.freeze({ group, id, name, text })));

export const BY_ID = Object.freeze(Object.fromEntries(ENTRIES.map((e) => [e.id, e])));
const TILE_ID = { [BELT_L]: 'belt', [BELT_R]: 'belt', [GATE]: 'gate', [GATE_OPEN]: 'gate', [LASER]: 'laser', [MIRROR_UP]: 'mirror', [MIRROR_DN]: 'mirror', [ICE]: 'ice', [CAP]: 'cap', [SPIKES]: 'spikes', [ARROW_L]: 'arrow', [ARROW_R]: 'arrow', [CRUMBLE]: 'crumble', [GOLD]: 'vein', [VENT]: 'vent', [PRESS]: 'press', [SLAB]: 'slab', [ROPE]: 'rope' };
const THING_ID = { rat: 'rat', wing: 'wing', spider: 'spider', maw: 'maw', eel: 'eel', grasp: 'grasp', ember: 'ember', armour: 'armour', wisp: 'wisp', gearmaw: 'gearmaw', strider: 'strider',
	rock: 'rock', pot: 'pot', skull: 'skull', bomb: 'bomb', gold: 'gold', chest: 'chest', crypt: 'crypt', key: 'key', box: 'box', slab: 'slab', stone: 'stone', arrow: 'arrow', puff: 'puff', sporeling: 'sporeling', moth: 'moth', slug: 'slug', spitter: 'spitter', shambler: 'shambler', mycelid: 'mycelid', beetle: 'beetle', toad: 'toad', icicle: 'icicle', rimewing: 'rimewing', seal: 'skateseal', lurker: 'lurker', brute: 'brute', wraith: 'wraith', spinner: 'spinner', crab: 'crab', tortoise: 'tortoise', cart: 'cart', mole: 'mole', golem: 'golem', sapper: 'sapper', glint: 'glint', miner: 'miner', worm: 'worm', ram: 'ram', slime: 'slime', slimelet: 'slime', mothercap: 'mothercap', cogling: 'cogling', hopper: 'hopper', turret: 'turret', roller: 'roller', sentry: 'sentry', drone: 'drone', boiler: 'boiler', magnet: 'magnet' };
const VIEW_W = 400, VIEW_H = 225;

/** Marks in `seen` what this moment of the run shows. -> the new ids, in the order they were found. */
export function observe(s, seen) {
	const fresh = [], mark = (id) => { if (id && BY_ID[id] && !seen[id]) { seen[id] = 1; fresh.push(id); } };
	if (!s || !s.lvl || !s.p) return fresh;
	const x0 = s.cam.x, y0 = s.cam.y, x1 = x0 + VIEW_W, y1 = y0 + VIEW_H;
	const inView = (px, py) => px >= x0 && px <= x1 && py >= y0 && py <= y1;

	mark(s.boss && s.lvl.area === 'hollows' ? 'grotto' : s.lvl.area);   // (Mother Cap's grotto wears the Hollows' look)
	if (s.layer) mark('behind');
	if (s.layer && s.shop && s.shop.layer === s.layer) { const tx = Math.floor(s.p.x / 256 / T), ty = Math.floor(s.p.y / 256 / T); if (tx >= s.shop.x0 && tx <= s.shop.x1 && ty >= s.shop.y0 && ty <= s.shop.y1) mark('stall'); }
	if (s.lvl.shrine && s.layer === 0 && inView(s.lvl.shrine.x * T + 8, s.lvl.shrine.y * T + 8)) mark('altar');
	if (s.shade && inView(s.shade.x / 256, s.shade.y / 256)) mark('shade');
	if (s.works && s.layer === 0 && s.works.saws.some((q) => { const c = sawAt(s, q); return inView(c.x / 256, c.y / 256); })) mark('saw');
	if (s.fx && s.fx.some((e) => e.k === 'rumble' && e.layer === s.layer && inView(e.x / 256, e.y / 256))) mark('cavein');
	if (s.mould && s.layer === 0 && s.mould.at.some((k) => { const [x, y] = k.split(',').map(Number); return inView(x * T + 8, y * T + 8); })) mark('mould');

	for (const th of s.things) {
		if (th.gone || th.layer !== s.layer || !inView(th.x / 256, th.y / 256)) continue;
		if (th.k === 'pal') mark(['hound', 'owl', 'cat', 'lamplighter', 'tinker', 'wanderer'][th.var]);
		else if (th.k === 'item') mark(th.it);
		else if (th.k === 'keeper') mark(s.shop && s.shop.keeper === th.id ? 'keeper' : 'enforcer');
		else mark(THING_ID[th.k]);
	}
	const g = s.grids && s.grids[s.layer];
	if (g) for (let ty = Math.floor(y0 / T); ty <= Math.floor(y1 / T); ty++) for (let tx = Math.floor(x0 / T); tx <= Math.floor(x1 / T); tx++) { const id = TILE_ID[g.get(tx, ty)]; if (id) mark(id); }
	if (s.layer === 0 && s.drops && s.drops.k.length && !(seen.water && seen.magma)) {
		const d = s.drops;
		for (let i = 0; i < d.k.length; i++) if (inView(d.x[i] / 256, d.y[i] / 256)) mark(d.k[i] ? 'magma' : 'water');
	}
	if (s.layer === 0 && s.lvl.currents && !seen.current) for (const c of s.lvl.currents) {   // a current, where its water is on screen
		for (let ty = c.y0; ty <= c.y1 && !seen.current; ty++) for (let tx = c.x0; tx <= c.x1; tx++) if (inView(tx * T + 8, ty * T + 8) && s.wetW && s.wetW[ty * s.lvl.w + tx] >= 5) { mark('current'); break; }
	}
	// the secret route: a step is written down only once it has been done
	if (s.secret >= 1) mark('idol');
	if (s.secret >= 2) mark('restored');
	if (s.secret >= 3) mark('door');
	if (s.secret >= 4) mark('seal');
	return fresh;
}

export function counts(seen) {
	const out = { all: [0, ENTRIES.length] };
	for (const [g] of GROUPS) out[g] = [0, 0];
	for (const e of ENTRIES) { out[e.group][1]++; if (seen && seen[e.id]) { out[e.group][0]++; out.all[0]++; } }
	return out;
}
// (LADDER and VINE are part of every level from its first screen: they are not entries.)
void LADDER; void VINE;
