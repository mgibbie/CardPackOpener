// livewatch.js — ONE place that knows how to watch a live friend. Every list of
// live friends (the Battlecards "Live now" hub, the top bar's Friends tab, the
// Overworld friends menu) routes through here, so a new watchable game kind is
// added once instead of being misrouted somewhere (the hub used to send Battle
// Frontier runs to the Battlecards spectator, which can't show them).
//
// Two shapes come in:
//   - a `live-friends` entry: { username, kind, matchId?, label? }
//   - a presence row (friends / presence actions): { username, status, region }
//     where status is battling:<matchId> | card:<mode> | factory:<label> | micatro:<label> | scoundrel:<label> | pears:<label> | pokespire:<label> | descent:<label> | flatlands:<label> | b333ps:<label> | pocket:<label> | pokechess:<label> | poketactica:<label> | micasurvivor:run
//     | micatropvp:lobby:<CODE> (a Micatro Multiplayer lobby with a free seat: JOIN, not watch) | micatropvp:full:<CODE>
//     | micatropvp:match:<lobbyId>:<label> (a Multiplayer match: watched like a Micatro run)
//     | roaming | visiting:<friend> (exploring the overworld: followed live, /overworld/?follow=<user>)
//     (a MicaSurvivor run, M5 batch 12c: the server's `friends` marks a friend in one by its run beacon)

// what a presence status means → { live, kind, matchId?, mode?, label }
export function activityFromStatus(status, region) {
	const st = String(status || '');
	if (st.startsWith('battling:')) return { live: true, kind: 'pokemon', matchId: st.slice('battling:'.length), label: 'Pokémon battle' };
	if (st.startsWith('card:')) return { live: true, kind: 'card', mode: st.slice('card:'.length), label: region || '' };
	if (st.startsWith('factory:')) return { live: true, kind: 'factory', label: region || st.slice('factory:'.length) || 'BATTLE FRONTIER' };
	if (st.startsWith('micatro:')) return { live: true, kind: 'micatro', label: region || st.slice('micatro:'.length) };
	if (st.startsWith('micatropvp:match:')) return { live: true, kind: 'micatro', pvp: true, label: region || 'Micatro PvP' };
	if (/^micatropvp:lobby:[A-Z0-9]{5}$/.test(st)) return { live: false, kind: 'micatro-lobby', joinable: true, code: st.slice('micatropvp:lobby:'.length), label: 'In a Micatro lobby' };
	if (st.startsWith('micatropvp:full:')) return { live: false, kind: null, label: 'In a Micatro lobby' };
	if (st === 'micasurvivor:run') return { live: true, kind: 'micasurvivor', label: micasurvivorActivityLabel(region) };
	if (st.startsWith('scoundrel:')) return { live: true, kind: 'scoundrel', label: scoundrelActivityLabel(region || st.slice('scoundrel:'.length)) };
	if (st.startsWith('pears:')) return { live: true, kind: 'pears', label: pearsActivityLabel(region || st.slice('pears:'.length)) };
	if (st.startsWith('pokespire:')) return { live: true, kind: 'pokespire', label: pokespireActivityLabel(region || st.slice('pokespire:'.length)) };
	if (st.startsWith('pocket:')) return { live: true, kind: 'pocket', label: pocketActivityLabel(region || st.slice('pocket:'.length)) };
	if (st.startsWith('pokechess:')) return { live: true, kind: 'pokechess', label: pokechessActivityLabel(region || st.slice('pokechess:'.length)) };
	if (st.startsWith('poketactica:')) return { live: true, kind: 'poketactica', label: poketacticaActivityLabel(region || st.slice('poketactica:'.length)) };
	if (st.startsWith('rpets:')) return { live: true, kind: 'rpets', label: rpetsActivityLabel(region || st.slice('rpets:'.length)) };
	if (st.startsWith('shadowcircuit:')) return { live: true, kind: 'shadowcircuit', label: shadowcircuitActivityLabel(region || st.slice('shadowcircuit:'.length)) };
	if (st.startsWith('deepvein:')) return { live: true, kind: 'deepvein', label: deepveinActivityLabel(region || st.slice('deepvein:'.length)) };
	if (st.startsWith('bubblebop:')) return { live: true, kind: 'bubblebop', label: bubblebopActivityLabel(region || st.slice('bubblebop:'.length)) };
	if (st.startsWith('loaded:')) return { live: true, kind: 'loaded', label: loadedActivityLabel(region || st.slice('loaded:'.length)) };
	if (st.startsWith('inkwell:')) return { live: true, kind: 'inkwell', label: inkwellActivityLabel(region || st.slice('inkwell:'.length)) };
	if (st.startsWith('marblefall:')) return { live: true, kind: 'marblefall', label: marblefallActivityLabel(region || st.slice('marblefall:'.length)) };
	if (st.startsWith('geekchess:')) return { live: true, kind: 'geekchess', label: geekchessActivityLabel(region || st.slice('geekchess:'.length)) };
	if (st.startsWith('descent:')) return { live: true, kind: 'descent', label: descentActivityLabel(region || st.slice('descent:'.length)) };
	if (st.startsWith('flatlands:')) return { live: true, kind: 'flatlands', label: flatlandsActivityLabel(region || st.slice('flatlands:'.length)) };
	if (st.startsWith('b333ps:')) return { live: true, kind: 'b333ps', label: b333psActivityLabel(region || st.slice('b333ps:'.length)) };
	// exploring the overworld: a friend can follow them (owner, 2026-11-19: "a friend can watch you walk around live")
	if (st === 'roaming' || st.startsWith('visiting:')) return { live: true, kind: 'world', label: 'Exploring' + (region ? ' — ' + region : '') };
	return { live: false, kind: null, label: '' };
}

// "Playing Micatro — Ante 3" (the label is the runner's own progress string)
export function micatroActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Micatro' + (l && !/^micatro$/i.test(l) ? ' — ' + l : '');
}

// "Playing Scoundrel — Dungeon 3 · 14/18 HP" (the label is the runner's own progress string)
export function scoundrelActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Scoundrel' + (l && !/^scoundrel$/i.test(l) ? ' — ' + l : '');
}

// "Playing Pocket Enhanced — Turn 7 · 2–1–0" (the label is the player's own progress string, "Pocket Enhanced · Turn 7 · 2–1–0")
export function pocketActivityLabel(label) {
	const l = String(label || '').trim().replace(/^pocket enhanced\s*(·\s*)?/i, '');
	return 'Playing Pocket Enhanced' + (l ? ' — ' + l : '');
}

// "Playing Pair of Pears — Level 5" (the label is the runner's own progress string, "Pair of Pears · Level 5")
export function pearsActivityLabel(label) {
	const l = String(label || '').trim().replace(/^pair of pears\s*(·\s*)?/i, '');
	return 'Playing Pair of Pears' + (l ? ' — ' + l : '');
}

// "Playing Pokespire — Kanto · map 3" (the label is the runner's own progress string)
export function pokespireActivityLabel(label) {
	const l = String(label || '').trim().replace(/^pokespire\s*(·\s*)?/i, '');
	return 'Playing Pokespire' + (l ? ' — ' + l : '');
}

// "Playing Rainbow Pets — Turn 4 · Ann 1/3 · Bob 0/3" (the label is the runner's own progress string)
export function descentActivityLabel(label) {
	const l = String(label || '').trim().replace(/^descent\s*(·\s*)?/i, '');
	return 'Playing Descent' + (l ? ' — ' + l : '');
}
// "Playing Flatlands — The Greenreach" (the label is where the player is, and the boss they are fighting)
// "Driving in b333ps simulator — Providence · 3 delivered" (the label is the region and the day's deliveries)
export function b333psActivityLabel(label) {
	const l = String(label || '').trim().replace(/^b333ps\s*(·\s*)?/i, '');
	return 'Driving in b333ps simulator' + (l ? ' — ' + l : '');
}
export function flatlandsActivityLabel(label) {
	const l = String(label || '').trim().replace(/^flatlands\s*(·\s*)?/i, '');
	return 'Playing Flatlands' + (l ? ' — ' + l : '');
}
export function geekchessActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Geek Chess' + (l ? ' — ' + l : '');
}
export function marblefallActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Marblefall' + (l ? ' — ' + l : '');
}
export function inkwellActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Inkwell' + (l ? ' — ' + l : '');
}
export function loadedActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Loaded' + (l ? ' — ' + l : '');
}
export function deepveinActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Deepvein' + (l ? ' — ' + l : '');
}
export function bubblebopActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Bubblebop' + (l ? ' — ' + l : '');
}
export function shadowcircuitActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing Shadow Circuit' + (l ? ' — ' + l : '');
}
export function rpetsActivityLabel(label) {
	const l = String(label || '').trim().replace(/^rainbow pets\s*(·\s*)?/i, '');
	return 'Playing Rainbow Pets' + (l ? ' — ' + l : '');
}

// "Playing PokéChess — Move 12" (the label is the player's own progress string, "PokéChess · Move 12")
export function pokechessActivityLabel(label) {
	const l = String(label || '').trim().replace(/^pok[ée]chess\s*(·\s*)?/i, '');
	return 'Playing PokéChess' + (l ? ' — ' + l : '');
}

// "Playing Poketactica — Dungeon floor 12 · Turn 3" (the label is the player's own progress string, "Poketactica · ...")
export function poketacticaActivityLabel(label) {
	const l = String(label || '').trim().replace(/^poketactica\s*(·\s*)?/i, '');
	return 'Playing Poketactica' + (l ? ' — ' + l : '');
}

// "Playing MicaSurvivor — Pikachu" (the label is the runner's Pokémon / mode / co-op group)
export function micasurvivorActivityLabel(label) {
	const l = String(label || '').trim();
	return 'Playing MicaSurvivor' + (l && !/^micasurvivor$/i.test(l) ? ' — ' + l : '');
}

// a friend's Micatro Multiplayer lobby they can be joined in: /micatro/?join=CODE, or null
export function joinHref(f) {
	const a = f && activityFromStatus(f.status, f.region);
	return a && a.joinable ? '/micatro/?join=' + encodeURIComponent(a.code) : null;
}

// the spectator URL for a live friend, or null when there's nothing to open
export function watchHref(f) {
	if (!f) return null;
	const kind = f.kind || activityFromStatus(f.status, f.region).kind;
	const u = encodeURIComponent(f.username || '');
	if (kind === 'pokemon') {
		const id = f.matchId || activityFromStatus(f.status).matchId;
		return id ? '/overworld/?mp=1&watch=' + encodeURIComponent(id) : null;
	}
	if (!f.username) return null;
	if (kind === 'card') return '/battlecards/?spectate=' + u + '&mp=1';
	if (kind === 'factory') return '/overworld/?watchfactory=' + u + '&mp=1';
	if (kind === 'world') return '/overworld/?follow=' + u;
	if (kind === 'micatro') return '/micatro/?spectate=' + u;
	if (kind === 'scoundrel') return '/scoundrel/?spectate=' + u;
	if (kind === 'pears') return '/pairofpears/?spectate=' + u;
	if (kind === 'pokespire') return '/pokespire/?spectate=' + u;
	if (kind === 'pocket') return '/pocketenhanced/?spectate=' + u;
	if (kind === 'pokechess') return '/overworld/pokechess.html?spectate=' + u;
	if (kind === 'poketactica') return '/poketactica/?spectate=' + u;
	if (kind === 'rpets') return '/rainbowpets/?spectate=' + u;
	if (kind === 'shadowcircuit') return '/shadowcircuit/?spectate=' + u;
	if (kind === 'deepvein') return '/deepvein/?spectate=' + u;
	if (kind === 'bubblebop') return '/bubblebop/?spectate=' + u;
	if (kind === 'loaded') return '/loaded/?spectate=' + u;
	if (kind === 'inkwell') return '/inkwell/?spectate=' + u;
	if (kind === 'marblefall') return '/marblefall/?spectate=' + u;
	if (kind === 'geekchess') return '/geekchess/?spectate=' + u;
	if (kind === 'descent') return '/descent/?spectate=' + u;
	if (kind === 'flatlands') return '/flatlands/?spectate=' + u;
	if (kind === 'b333ps') return '/b333ps/city.html?spectate=' + u;
	// (a guest of a 3D co-op run: `watch` names the party's host, whose run the 3D page shows; the 2D page sends a 3D run there itself)
	if (kind === 'micasurvivor') return f.watch && /^[a-z0-9_.-]{1,40}$/.test(f.watch) ? '/micasurvivor/m3d/?live=' + encodeURIComponent(f.watch) : '/micasurvivor/?watch=' + u;
	return null;
}
