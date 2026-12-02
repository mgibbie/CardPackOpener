// The Magepunk relay: a Cloudflare Worker with one Durable Object per room (Descent co-op, plan stage 10).
// It passes players' button presses between their browsers over WebSockets (and, for b333ps simulator, what a member
// `say`s to the others, as it is). It never runs the game and stores nothing:
// a room lives in memory while someone is connected to it.
//
//   wss://<relay>/room/<CODE>      the first message must be { k: 'join', seat, key }
//
// The room, its seats and their keys are made by the site's API (server/mp.mjs: descent-coop-create / -join). The
// relay checks a join by asking the site (descent-coop-check): it holds no secret and reads no database.
//   SITE      the site's origin (wrangler.jsonc vars)
//   ORIGINS   the page origins that may connect, comma-separated
// Deploy: `npx wrangler deploy -c server/relay/wrangler.jsonc`.   Locally the same room runs in server/relay/dev.mjs.
import { Room } from './room.mjs';

const CODE = /^\/room\/([A-HJKMNP-Z2-9]{5})$/;
const MAX_MSG = 700_000;   // characters (a keyframe is the largest thing sent)

export default {
	async fetch(req, env) {
		const url = new URL(req.url), m = CODE.exec(url.pathname);
		if (!m) return new Response('Magepunk relay', { status: url.pathname === '/' ? 200 : 404 });
		if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('a WebSocket is expected', { status: 426 });
		const origin = req.headers.get('Origin') || '', allowed = String(env.ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
		if (allowed.length && !allowed.includes(origin)) return new Response('not from here', { status: 403 });
		return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
	},
};

export class RoomDO {
	constructor(state, env) { this.env = env; this.room = new Room(); }
	async check(code, seat, key) {
		try {
			const r = await fetch(this.env.SITE + '/api/mp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'descent-coop-check', code, seat, key }) });
			const j = await r.json();
			return j && j.ok ? j : null;
		} catch (e) { return null; }
	}
	async fetch(req) {
		const code = CODE.exec(new URL(req.url).pathname)[1];
		const pair = new WebSocketPair(), client = pair[0], server = pair[1];
		server.accept();
		let seat = -1, joining = false;
		const send = (msg) => { try { server.send(JSON.stringify(msg)); } catch (e) { /* the wire is gone */ } };
		const close = () => { try { server.close(1000, 'bye'); } catch (e) { /* already closed */ } };
		server.addEventListener('message', async (ev) => {
			if (typeof ev.data !== 'string' || ev.data.length > MAX_MSG) { close(); return; }
			let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
			if (seat < 0) {   // not yet a member: only a join is heard
				if (joining || !msg || msg.k !== 'join' || !Number.isInteger(msg.seat) || typeof msg.key !== 'string' || msg.key.length > 64) { if (!joining) close(); return; }
				joining = true;
				const who = await this.check(code, msg.seat, msg.key);
				if (!who) { send({ k: 'no', why: 'key' }); close(); return; }
				seat = msg.seat;
				this.room.connect(seat, who.name, who.char | 0, send, close, Date.now());
				return;
			}
			this.room.message(seat, msg, Date.now());
		});
		const gone = () => { if (seat >= 0) this.room.disconnect(seat, send); };
		server.addEventListener('close', gone);
		server.addEventListener('error', gone);
		return new Response(null, { status: 101, webSocket: client });
	}
}
