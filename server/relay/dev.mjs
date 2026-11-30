// The relay, run locally (tests, and playing co-op against mp-dev-server.mjs): the same rooms as the Cloudflare
// Worker (room.mjs), on node's `ws`. A join is checked by asking the site's API, as the Worker does.
//   import { startRelay } from './server/relay/dev.mjs';
//   const relay = await startRelay({ port: 8790, site: 'http://localhost:8787' });   relay.close()
//   node server/relay/dev.mjs [port] [site]
import { WebSocketServer } from 'ws';
import { pathToFileURL } from 'url';
import { Room } from './room.mjs';

const CODE = /^\/room\/([A-HJKMNP-Z2-9]{5})$/;

export function startRelay({ port, site, check }) {
	const rooms = new Map(), wss = new WebSocketServer({ port });
	const ask = check || (async (code, seat, key) => {
		try {
			const r = await fetch(site + '/api/mp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'descent-coop-check', code, seat, key }) });
			const j = await r.json();
			return j && j.ok ? j : null;
		} catch (e) { return null; }
	});
	wss.on('connection', (ws, req) => {
		const m = CODE.exec(String(req.url).split('?')[0]);
		if (!m) { ws.close(); return; }
		const code = m[1];
		if (!rooms.has(code)) rooms.set(code, new Room());
		const room = rooms.get(code);
		let seat = -1, joining = false;
		const send = (msg) => { try { ws.send(JSON.stringify(msg)); } catch (e) { /* the wire is gone */ } };
		const close = () => { try { ws.close(1000, 'bye'); } catch (e) { /* already closed */ } };
		ws.on('message', async (data) => {
			let msg; try { msg = JSON.parse(String(data)); } catch (e) { return; }
			if (seat < 0) {
				if (joining || !msg || msg.k !== 'join' || !Number.isInteger(msg.seat) || typeof msg.key !== 'string') { if (!joining) close(); return; }
				joining = true;
				const who = await ask(code, msg.seat, msg.key);
				if (!who) { send({ k: 'no', why: 'key' }); close(); return; }
				seat = msg.seat;
				room.connect(seat, who.name, who.char | 0, send, close, Date.now());
				return;
			}
			room.message(seat, msg, Date.now());
		});
		ws.on('close', () => { if (seat >= 0) room.disconnect(seat, send); });
	});
	return new Promise((resolve) => wss.on('listening', () => resolve({ rooms, close: () => new Promise((r) => { for (const c of wss.clients) c.terminate(); wss.close(() => r()); }) })));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
	const port = Number(process.argv[2]) || 8790, site = process.argv[3] || 'http://localhost:8787';
	await startRelay({ port, site });
	console.log('relay on ws://localhost:' + port + ' (checks joins with ' + site + ')');
}
