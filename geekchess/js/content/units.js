// geekchess/js/content/units.js — the Usurper-like run's UNITS (cards you deploy) in four factions, and the bosses' Rulers.
// Same movesets, costs and Reserves as the game studied (Desktop/Research/geekchess/usurper_rules.md §3, its 1.2.0.3 values);
// Geek Chess's own names (the owner, 2026-12-22), except chess's own pieces. Betza (betza.js): x = ranged (takes without moving).
// Each: [key, name, cost, reserves, betza, promoted betza | null (an elite: no promotion), shape (the drawing it borrows)].
// pieces.js turns each into a piece type (key, and key + '_p' promoted).
const REALM = [   // familiar, versatile; the knight leaps
	['u_pawn', 'Pawn', 1, 3, 'mfWcfF', 'mvWcF', 'P'],
	['u_knight', 'Knight', 2, 2, 'N', 'NA', 'N'],
	['u_bishop', 'Bishop', 2, 2, 'B', 'BW', 'B'],
	['u_destrier', 'Destrier', 2, 2, 'fNbFbW2', 'fNfW2bFbW2bA', 'N'],
	['u_sentinel', 'Sentinel', 2, 2, 'FvN', 'F2vN', 'B'],
	['u_rook', 'Rook', 3, 2, 'R', 'RF', 'R'],
	['u_champion', 'Champion', 3, 2, 'BsN', 'BN', 'B'],
	['u_duchess', 'Duchess', 3, 2, 'BsR', 'BsRvW', 'Q'],
	['u_queen', 'Queen', 4, 1, 'Q', 'QsN', 'Q'],
	['u_militia', 'Militia', 0, 1, 'fK', null, 'P'],
	['u_marshal', 'Marshal', 3, 1, 'RN', null, 'R'],
];
const CLAN = [   // short range, strong forward, slow to retreat
	['u_pebble', 'Pebble', 1, 3, 'fW', 'fWbF', 'P'],
	['u_sunstone', 'Sunstone', 2, 2, 'WfF', 'vRsWfF', 'K'],
	['u_moonstone', 'Moonstone', 2, 2, 'FfW', 'fBfWbF', 'K'],
	['u_shell', 'Shell', 2, 2, 'vWsW2bF', 'fWsRbFbW2', 'camel'],
	['u_crystal', 'Crystal', 2, 2, 'fBbFbW', 'fBsWbFbR', 'B'],
	['u_blade', 'Blade', 2, 2, 'fRsWbFbW', 'fRsWbBbW', 'R'],
	['u_prism', 'Prism', 3, 2, 'BfR', 'BfRsWbW', 'Q'],
	['u_garnet', 'Garnet', 3, 2, 'fRsRfFbW', 'fRsRfF2bW2', 'R'],
	['u_obsidian', 'Obsidian', 4, 1, 'fNfFfWsW2bW2', 'fRsRfFfNbW2', 'N'],
	['u_flint', 'Flint', 0, 1, 'fW2', null, 'P'],
	['u_anvil', 'Anvil', 2, 1, 'vWvDvN', null, 'grasshopper'],
];
const ARSENAL = [   // ranged: most take without moving, firing over pieces (the mortar fires down its lines, at the first piece)
	['u_conscript', 'Conscript', 1, 3, 'fF', 'F', 'P'],
	['u_bowman', 'Bowman', 2, 2, 'mWxD', 'mWxDxF', 'archer'],
	['u_scout', 'Scout', 2, 2, 'mFxA', 'mFxAxD', 'archer'],
	['u_spotter', 'Spotter', 2, 2, 'mFxfDxffN', 'mFxfWxsWxfDxffN', 'archer'],
	['u_sharpshooter', 'Sharpshooter', 2, 2, 'mFmsWxvWxvD', 'mF2msW2xvWxvD', 'archer'],
	['u_pikeman', 'Pikeman', 3, 2, 'fRfBsWbW2', 'vRfBsW2', 'R'],
	['u_skirmisher', 'Skirmisher', 3, 2, 'mW2xFxA', 'mRxFxA', 'archer'],
	['u_bastion', 'Bastion', 3, 2, 'mKxDxA', 'mKxDxAxsN', 'cannon'],
	['u_mortar', 'Mortar', 4, 1, 'mKxR', 'mKxRxA', 'cannon'],
	['u_watchtower', 'Watchtower', 1, 1, 'xWxD', null, 'cannon'],   // (it never moves: it shoots 1 or 2 squares straight)
	['u_deadeye', 'Deadeye', 2, 1, 'FxfR', null, 'archer'],
];
const DYNASTY = [   // they take only by jumping to their attack squares
	['u_laborer', 'Laborer', 1, 3, 'mfWcfD', 'mfWmbFcfDcbA', 'P'],
	['u_toiler', 'Toiler', 1, 3, 'mfFcfA', 'mFcA', 'P'],
	['u_mason', 'Mason', 2, 2, 'mW2cFcA', 'mW2cFcAcsN', 'camel'],
	['u_clerk', 'Clerk', 2, 2, 'mfWmsWmbWmbFcfNcbD', 'mfWmsWmbWmbFcfNcfAcsDcbD', 'B'],
	['u_acolyte', 'Acolyte', 2, 2, 'mF2cWcD', 'mF2cWcDcvN', 'B'],
	['u_beetle', 'Beetle', 3, 2, 'mWcFcDcA', 'mWcFcDcAcvN', 'grasshopper'],
	['u_advisor', 'Advisor', 3, 2, 'mFcNcD', 'mF2cNcD', 'Q'],
	['u_seer', 'Seer', 3, 2, 'mDmAcsWcFcvN', 'mDmAmFcsWcvN', 'camel'],
	['u_colossus', 'Colossus', 4, 1, 'mRmFcNcA', 'mRmFcNcA', 'R'],
	['u_sphinx', 'Sphinx', 0, 1, 'fWcfFcfD', null, 'camel'],
	['u_librarian', 'Librarian', 3, 1, 'mRcFcA', null, 'B'],
];
export const FACTIONS = Object.freeze({
	realm: { name: 'Realm', text: 'Familiar, versatile pieces that push forward and fall back quickly; its knights leap.', units: REALM },
	clan: { name: 'Clan', text: 'Short-range pieces, strong in defence and going forward, but slow to retreat.', units: CLAN },
	arsenal: { name: 'Arsenal', text: 'Ranged pieces: most take without moving, firing over other pieces.', units: ARSENAL },
	dynasty: { name: 'Dynasty', text: 'They take only by jumping onto their attack squares; hard to steer, they hold a lot of ground.', units: DYNASTY },
});
const VALUE = [1, 1, 3, 5, 9];
export const UNITS = Object.freeze(Object.fromEntries(Object.entries(FACTIONS).flatMap(([fk, F]) => F.units.map(([key, name, cost, res, betza, promo, shape]) => [key, Object.freeze({ key, name, faction: fk, cost, res, betza, promo, elite: !promo, shape })]))));
// the bosses' Rulers (royal), where they move otherwise than a King; the rest of a boss's power is its rule (urun.js)
export const BOSS_RULERS = Object.freeze({
	r_captain: { name: 'Admiral', betza: 'N', royal: 1, shape: 'K' },
	r_chancellor: { name: 'Vice-Chancellor', betza: 'F2', royal: 1, shape: 'K' },
	r_chieftain: { name: 'Warchief', betza: 'W2', royal: 1, shape: 'K' },
	r_tsar: { name: 'Czarina', betza: 'mK', royal: 1, shape: 'K' },
	r_hound: { name: 'Hellhound', betza: 'K', shape: 'N' },   // (not royal: the boss's piece that can not be taken)
});
/** Every unit as a piece type: { name, betza, value, shape, special } (and its promoted form). */
export function unitPieces() {
	const out = {};
	for (const u of Object.values(UNITS)) {
		out[u.key] = { name: u.name, betza: u.betza, value: VALUE[Math.min(4, u.cost)] + (u.elite ? 1 : 0), shape: u.shape, special: 1 };
		if (u.promo) out[u.key + '_p'] = { name: u.name + '+', betza: u.promo, value: VALUE[Math.min(4, u.cost)] + 1, shape: u.shape, special: 1, promotedOf: u.key };
	}
	for (const [k, r] of Object.entries(BOSS_RULERS)) out[k] = { name: r.name, betza: r.betza, value: r.royal ? 0 : 3, royal: r.royal || 0, shape: r.shape, special: 1 };
	return out;
}
