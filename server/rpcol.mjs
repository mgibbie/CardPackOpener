// rpcol.mjs — a signed-in painter's Rainbow Pets collection, kept on their account (rainbowpets/js/collection.js has
// its rules; owner 2026-12-10: packs, finishes, own it to play it).
//
// One row per account, `rpcol:<user>` = { rev, g, l, p, f, kit, at }. It is never swept: it is a save.
//   rpcol-sync { col, kit? } -> { col, kit }
//     col: the device's LEDGER (what each device gained and lost, counts that only grow). The account's copy is JOINED
//          with it by keeping the larger of each count, so the write is the same whichever device gets there first: a
//          sync can be repeated or raced without losing or doubling a card (as the star wallet, server/stars.mjs).
//     kit: { teams, wear, at }: the saved teams and the finish each Pet wears. These are choices, not counts, so the
//          NEWER one is kept whole (by its `at`, the moment the painter last changed them; never one from the future).
// The server does not open packs: a pack is rolled and paid for on the device, as stars are earned there. It keeps what
// the device says it has, made safe (collection.js clean: only real card keys, whole counts, capped).
import { clean, merge, same } from '../rainbowpets/js/collection.js';
import { cleanTeams, cleanWear } from '../rainbowpets/js/teams.js';
import { playable } from '../rainbowpets/js/rules.js';

export const RPCOL_MAX = 60000;   // (the row's size in characters: about 30 devices that each opened every card)
const FUTURE_MS = 60_000;

/** A kit made safe, or null: teams of Pets in the game, a finish per Pet, and when it was last changed. */
export function cleanKit(k, now) {
	if (!k || typeof k !== 'object') return null;
	const at = Number.isFinite(+k.at) && +k.at > 0 ? Math.min(Math.floor(+k.at), now + FUTURE_MS) : 0;
	if (!at) return null;
	return { teams: cleanTeams(k.teams, playable), wear: cleanWear(k.wear), at };
}

export async function handleRpcol({ action, body, store, username, json, now }) {
	if (!username) return json({ error: 'not logged in' }, 401);
	if (action !== 'rpcol-sync') return json({ error: 'unknown action' }, 400);
	const sent = cleanKit(body && body.kit, now);
	for (let i = 0; i < 6; i++) {
		const cur = await store.get('rpcol:' + username), rev = (cur && Number.isInteger(cur.rev) && cur.rev > 0) ? cur.rev : 0;
		const held = clean(cur), next = merge(held, body && body.col);
		const had = cleanKit(cur && cur.kit, now), kit = sent && (!had || sent.at > had.at) ? sent : had;
		if (cur && same(held, next) && JSON.stringify(kit) === JSON.stringify(had)) return json({ col: held, kit: had });
		const row = { rev: rev + 1, g: next.g, l: next.l, p: next.p, f: next.f, kit, at: now };
		if (JSON.stringify(row).length > RPCOL_MAX) return json({ error: 'that collection is too large to keep' }, 413);
		if (await store.setIfRev('rpcol:' + username, row, rev)) return json({ col: next, kit });
	}
	return json({ error: 'busy: try again' }, 409);
}
