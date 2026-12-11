// stars.mjs — a signed-in player's star wallet, kept on their account (site/stars.js has the wallet's rules).
//
// One row per account, `stars:<user>` = { rev, e, s, at }. It is never swept: it is a save.
//   stars-sync { wallet } -> { wallet, stars }   the account's copy joined with the device's, written if that changed it
// Joining takes the larger count for each device (the counters only grow), so the write is the same whichever device
// gets there first: a sync can be repeated or raced without losing or doubling a star.
import { cleanWallet, mergeWallets, sameWallet, balance, walletNotes } from '../site/stars.js';

// THE SERVER'S OWN COUNTERS. Stars the server paid for games (`games0`, server/starpay.mjs) and for cards sold
// (`rpacks0`, server/rpcol.mjs) are earned on the ACCOUNT (owner, 2026-12-10): what a device says of them is not read,
// so a device cannot write itself stars under those names. (The account's own value stands, and is handed back.)
export const SERVER_EARNED = Object.freeze(['games0', 'rpacks0']);
// THE WALLET IS LOCKED (owner, 2026-12-10: "star earnings for all games need to be on the account not the device", and,
// once every game had been moved, "ship it"). A device can no longer tell the account that it EARNED stars: every
// earning is paid by the server (server/starpay.mjs, and the other server-side payers). What the account already
// holds stays exactly as it is. From a device the account now takes only what it SPENT, and not the part of that
// spending that was paid for with stars the account never had: if a device says it earned 300 more than the account
// knows of and spent 200, that 200 came out of its own 300, so nothing is taken from the account.
export const fromDevice = (held, w) => {
	const c = cleanWallet(w), h = cleanWallet(held), s = {};
	for (const [d, n] of Object.entries(c.s)) { const unknown = Math.max(0, (c.e[d] || 0) - (h.e[d] || 0)), net = Math.max(0, n - unknown); if (net > 0) s[d] = net; }
	return { e: {}, s };
};

export async function handleStars({ action, body, store, username, json, now }) {
	if (!username) return json({ error: 'not logged in' }, 401);
	if (action !== 'stars-sync') return json({ error: 'unknown action' }, 400);
	for (let i = 0; i < 6; i++) {
		const cur = await store.get('stars:' + username), rev = (cur && Number.isInteger(cur.rev) && cur.rev > 0) ? cur.rev : 0;
		const held = cleanWallet(cur), next = mergeWallets(held, fromDevice(held, body.wallet));
		if (cur && sameWallet(held, next)) return json({ wallet: held, stars: balance(held) });
		// (th: stars held for a trade (server/trade.mjs), kept as they are: only a trade moves them)
		if (await store.setIfRev('stars:' + username, { rev: rev + 1, e: next.e, s: next.s, at: now, ...walletNotes(cur) }, rev)) return json({ wallet: next, stars: balance(next) });
	}
	return json({ error: 'busy: try again' }, 409);
}
