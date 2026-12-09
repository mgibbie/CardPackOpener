// functions/_middleware.js — A REPLAY LINK'S PREVIEW (owner, 2026-12-09: "Replays for each game type should have
// [their own thumbnail]"). A game's page is the same HTML with or without ?replay=, so a message app that fetches a
// replay link would show the game's card. For a GET of a page with one of the game's replay parameters
// (site/ogcards.mjs replayCard), the page's preview tags are rewritten to the game's REPLAY card: the picture, the
// title, the one line of text. Everything else, and every other request, passes through untouched.
//
// _routes.json limits where Cloudflare runs this at all: /api/* (the account API, functions/api/mp.mjs) and the pages
// a replay link opens (ogcards.mjs replayRoutes; og_cards_test.mjs holds the two together). Scripts, art and every
// other page are served as plain files, as before.
import { replayCard, withReplayTags } from '../site/ogcards.mjs';

export async function onRequest(context) {
	let card = null;
	try {
		if (context.request.method === 'GET') { const url = new URL(context.request.url); card = replayCard(url.pathname, url.searchParams); }
	} catch { card = null; }
	const res = await context.next();
	if (!card) return res;
	try {
		if (res.status !== 200 || !/text\/html/i.test(res.headers.get('content-type') || '')) return res;
		const html = await res.clone().text();
		const headers = new Headers(res.headers);
		headers.delete('content-length'); headers.delete('etag');   // (the body is not the file's any more)
		return new Response(withReplayTags(html, card), { status: 200, headers });
	} catch { return res; }
}
