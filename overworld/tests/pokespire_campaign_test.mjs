// pokespire_campaign_test.mjs — THE CANON REGIONS' STORY CAMPAIGNS (Plans/POKESPIRE_PLAN.md, stage 4; owner, 2026-12-13):
//   - "regional story campaigns for each canon pokemon region that limits the scope of possible enemies to only pokemon
//     from that region" (runs begun before rules 32); since then (owner, 2026-12-26: "We want to make it realistic") the
//     real wild Pokemon of the real places and the real teams (pokespire_realmap_test.mjs has those);
//   - 8 shorter maps, one per Gym in the region's own order, then the League;
//   - the canon names, types and aces, with the rival and the villain team as elite fights on the way;
//   - losing ends a campaign, as it ends a run.
//   node overworld/tests/pokespire_campaign_test.mjs
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
try {
	const Run = await import('../../pokespire/js/run.js');
	const { CAMPAIGNS, CAMPAIGN_IDS, STORY } = await import('../../pokespire/js/campaigns.js');
	const { SPECIES } = await import('../../pokespire/js/species.js');
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const { newRun, actRun, legalRun, fromRegion, CAMPAIGN_ACTS, STORY_ROW } = Run;
	const lcg = (s) => { let x = s >>> 0 || 1; return () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296); };

	A(JSON.stringify(CAMPAIGN_IDS) === JSON.stringify(['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'paldea']), 'a story campaign for each of the 9 canon regions, Kanto to Paldea');
	// the data: every Pokemon is the region's own, every leader's ace is of their type
	const bad = [];
	for (const id of CAMPAIGN_IDS) {
		const C = CAMPAIGNS[id];
		const all = [...C.starters, ...C.gyms.flatMap((g) => g.team), ...C.e4.flatMap((e) => e.team), ...C.champion.team, ...C.rival.team, ...C.villain.grunts, ...C.villain.boss.team];
		for (const x of all) if (!fromRegion(x, id)) bad.push([id, x]);
		for (const g of [...C.gyms, ...C.e4]) if (!SPECIES[g.team[0]].t.includes(g.type)) bad.push([id, g.name, g.team[0], g.type]);
		if (C.gyms.length !== 8 || C.e4.length !== 4 || C.starters.length !== 3) bad.push([id, 'shape']);
	}
	A(bad.length === 0, 'the teams of rules 31 and before: every campaign\'s 8 Gyms, Elite Four, Champion, rival, villain team and starters use only that region\'s Pokémon, and each ace is of its leader\'s type', bad.slice(0, 8));
	A(fromRegion('onix', 'kanto') && !fromRegion('steelix', 'kanto') && fromRegion('raichu_alola', 'alola') && !fromRegion('raichu_alola', 'kanto') && fromRegion('growlithe_hisui', 'sinnoh') && !fromRegion('charmander', 'johto'), 'a region\'s Pokémon: its National Dex numbers and its own forms (Alolan Raichu is Alola\'s, not Kanto\'s)');
	A(CAMPAIGNS.kanto.gyms.map((g) => g.name).join() === 'Brock,Misty,Lt. Surge,Erika,Koga,Sabrina,Blaine,Giovanni' && CAMPAIGNS.kanto.gyms[0].team[0] === 'onix' && CAMPAIGNS.kanto.gyms[1].team[0] === 'starmie', 'the canon Gyms in their order (Kanto: Brock with Onix, Misty with Starmie, ... Giovanni)');
	A(CAMPAIGNS.johto.gyms[0].team[0] === 'noctowl', 'in them, where a canon ace is from another region, a Pokémon of the region\'s own stands in (Falkner: Noctowl, not Pidgeotto)');

	// a campaign run
	let R = newRun({ seed: 5, campaign: 'kanto' });
	A(R.phase === 'starter' && R.pending.options.join() === 'bulbasaur,charmander,squirtle', 'a campaign starts with the region\'s starter trio');
	A(Run.actsOf(R).length === 9 && CAMPAIGN_ACTS.slice(0, 8).every((a) => a.floors === 8 && a.end === 'gym') && CAMPAIGN_ACTS[8].league, '8 shorter maps (8 floors each), one per Gym, then the League');
	R = actRun(R, { t: 'pick', i: 1 });
	A(R.team[0].species === 'charmander' && R.rivalStarter === 'squirtle', 'the rival takes the starter that beats yours (you Charmander, Blue Squirtle)', R.rivalStarter);
	A(R.region.name === 'Kanto' && R.region.towns[0] === 'Pewter City' && R.region.gyms[0].leader === 'Brock', 'the region is Kanto: map 1 is the road to Pewter City and Brock');
	// (each map's story floor: map 1 as the campaign starts, each later one as the Gym before it is left behind)
	const story = [];
	for (let act = 0; act < 8; act++) {
		const Q = act === 0 ? R : actRun({ ...structuredClone(R), act: act - 1, phase: 'reward', node: { type: 'gym' }, pending: { reward: { cards: [], catch: [], took: true, item: null, key: null } } }, { t: 'done' });
		if (Q.act !== act) { story.push('wrong map ' + Q.act); continue; }
		const rowTypes = Q.map.rows[STORY_ROW].map((n) => n.type);
		story.push(rowTypes.every((t) => t === 'story') ? 'story' : '-');
	}
	A(story.join() === STORY.map((x) => (x ? 'story' : '-')).join(), 'the rival and the villain team stand on a floor every path crosses, on the maps the story puts them', story);
	// the first Gym is Brock's Onix
	{
		let Q = structuredClone(R);
		Q.pos = { r: 7, c: Q.map.rows[7][0].c };
		Q = actRun(Q, { t: 'go', c: 3 });
		A(Q.phase === 'combat' && Q.fight.foes[0].species === 'onix' && Q.fight.who.includes('Brock') && Q.combat.kind === 'boss', 'map 1 ends at Gym Leader Brock, whose ace is Onix', Q.fight);
	}
	// the rival on map 2
	{
		let Q = structuredClone(R);
		Q.act = 1; Q.map.rows[STORY_ROW].forEach((n) => { n.type = 'story'; });
		Q.pos = { r: STORY_ROW - 1, c: Q.map.rows[STORY_ROW - 1][0].c };
		Q = actRun(Q, legalRun(Q).find((a) => a.t === 'go'));
		A(Q.phase === 'combat' && Q.fight.who.includes('Blue') && Q.fight.foes[0].species === 'squirtle' && Q.combat.kind === 'elite', 'the rival is an elite fight, leading with the starter they took', Q.fight);
	}

	// whole campaigns: every enemy and every catch is of the map's places, or a trainer's (rules before 32: the region's own)
	const { placesOf, trainersOf } = await import('../../pokespire/js/realmap.js');
	const line = (id) => { const l = new Set([id]); for (const x of l) for (const [t] of SPECIES[x].e || []) if (SPECIES[t]) l.add(t); return l; };
	const lives = {}, livesOn = (c, act) => (lives[c + act] ||= new Set(placesOf(c, act).flatMap((p) => p.wild.flatMap(([x]) => [...line(x)]))));
	const teams = (c) => new Set([...trainersOf(c).flatMap((t) => t.team), ...CAMPAIGNS[c].starters.flatMap((x) => [...line(x)])]);
	const isOff = (Q, c, x, wild) => (Q.rev < 32 ? !fromRegion(x, c) : !(livesOn(c, Q.act).has(x) || (!wild && teams(c).has(x))));
	const off = [], broke = [];
	let won = 0, lost = 0;
	for (const id of CAMPAIGN_IDS) {
		// (S2, rules 3: enemy groups match your team, and the plain player wins few campaigns now. Two it is known to win by
		//  rules 3 are played as well, and one by rules 2, which runs begun before the change still go by.)
		for (const [s, rev] of [[1], [2], ...(id === 'johto' || id === 'paldea' ? [[3, 3]] : []), ...(id === 'kanto' ? [[1, 2]] : [])]) {
			let Q = newRun({ seed: s, campaign: id, ...(rev ? { rev } : {}) }); const r = lcg(s * 31 + id.length); let n = 0;
			try {
				while (!['won', 'lost'].includes(Q.phase) && n < 30000) {
					Q = actRun(Q, chooseRun(Q, legalRun, r)); n++;
					if (Q.phase === 'combat' && Q.combat.round === 1) for (const f of Q.fight.foes) if (isOff(Q, id, f.species, !Q.fight.who)) off.push([id, f.species]);
					if (Q.phase === 'grass') for (const g of Q.pending.grass) if (isOff(Q, id, g.species, true)) off.push([id, 'grass', g.species]);
				}
			} catch (e) { broke.push([id, s, String(e.message || e).slice(0, 90)]); continue; }
			if (Q.phase === 'won') { won++; if (!(Q.badges === 9 && Q.relics.filter((x) => x.kind === 'badge').length === 8)) broke.push([id, 'badges', Q.badges]); }
			else if (Q.phase === 'lost') lost++;
			else broke.push([id, 'never ended']);
		}
	}
	A(broke.length === 0, '21 whole campaigns (2 a region and three more) by a plain player: none throws, each ends, a won one holds all 8 badges', broke.slice(0, 5));
	A(off.length === 0, 'in every one of them, every wild enemy and every Pokémon in the grass lives in the places of its map (or grew from one that does), and a trainer has their own', off.slice(0, 8));
	A(won >= 1 && lost >= 1, `campaigns are winnable and losable (${won} won, ${lost} lost) — and a loss ends it, as a run's does`);
	{
		let P = newRun({ seed: 3, campaign: 'johto' }); const acts = []; const r = lcg(9);
		for (let i = 0; i < 400 && !['won', 'lost'].includes(P.phase); i++) { const a = chooseRun(P, legalRun, r); acts.push(a); P = actRun(P, a); }
		let Q = newRun({ seed: 3, campaign: 'johto' }); for (const a of acts) Q = actRun(Q, a);
		A(JSON.stringify(P) === JSON.stringify(Q), 'a campaign replays exactly from its seed and actions');
	}
	A((() => { try { newRun({ seed: 1, campaign: 'orre' }); return false; } catch (e) { return true; } })(), 'an unknown region is refused');
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
