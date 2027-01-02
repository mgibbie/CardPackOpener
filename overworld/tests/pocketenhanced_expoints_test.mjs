// pocketenhanced_expoints_test.mjs — an opened Pokémon ex says how many points it gives when Knocked Out: the number, 2 or
// (a Mega) 3, never the code for it ("${c.points} points" was on the card's page until 2027-01-01).
//   node overworld/tests/pocketenhanced_expoints_test.mjs
import { makeAsserter, startServer, launch, sleep, waitFor } from './ow_controls_lib.mjs';

const R = makeAsserter(), A = R.A;
const { server, port } = await startServer();
let browser;
try {
	browser = await launch();
	const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
	await page.setViewport({ width: 1600, height: 900 });
	await page.evaluateOnNewDocument(() => { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_pocket_prefs_v1', JSON.stringify({ tutored: true })); });
	await page.goto(`http://localhost:${port}/pocketenhanced/`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => page.evaluate(() => !!(window.__pocket && window.__pocket.ready)), 30000); await sleep(500);
	for (const points of [2, 3]) {
		const said = await page.evaluate(async points => {
			const { CARDS } = await import('/pocketenhanced/js/data/cards.js'), nap = ms => new Promise(r => setTimeout(r, ms));
			const names = new Set(CARDS.filter(c => c.ex && c.points === points).map(c => c.name));
			window.__pocket.menu(); document.querySelector('#stage [data-k="collection"]').click(); await nap(400);
			const e = [...document.querySelectorAll('.pe-col .pe-card')].find(x => [...names].some(n => (x.textContent + ' ' + (x.getAttribute('aria-label') || '')).includes(n)));
			if (!e) return 'no such card in the collection'; e.click(); await nap(300);
			return [...document.querySelectorAll('.pe-insp .info .row')].map(x => x.textContent).find(t => /Pokémon ex/.test(t)) || 'no line';
		}, points);
		A(said.includes(`Pokémon ex: ${points} points`) && !said.includes('$'), `an opened ex card worth ${points} points says so`, said);
	}
	A(!errors.length, 'no page errors', errors.slice(0, 3));
} catch (e) {
	A(false, 'harness crashed: ' + (e && e.stack || e));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${R.pass} passed, ${R.fail} failed`);
process.exit(R.fail ? 1 : 0);
