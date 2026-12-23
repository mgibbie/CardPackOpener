// site/topbar.js — the shared Magepunk top bar + social inbox.
//
// Drop `<script type="module" src="/site/topbar.js"></script>` on any content
// page. It injects a consistent bar (⚙️ Magepunk wordmark home-link + account
// area) and, when logged in, an inbox bell that opens a slide-in panel with:
//   • Alerts   — incoming battle challenges. Card duels launch here; Pokémon
//                challenges are accepted here too (your saved team is read from
//                localStorage) and the match opens in the Overworld to render.
//                Trades route into the Overworld where the trade UI lives.
//   • Friends  — your friends with presence + "Card"/"Pokémon" challenge + "Message",
//                and a "Watch" button to spectate a friend who's live in a battle
//   • Messages — per-friend DM threads over the u:<name> chat rooms
//
// All server calls go through the existing /api/mp backend via mpmode.js, using
// the same action signatures the Overworld already uses, so the flow is proven.
import * as MP from '/battlecards/mpmode.js';
import { watchHref, joinHref, micatroActivityLabel, scoundrelActivityLabel, pearsActivityLabel, pokespireActivityLabel, pocketActivityLabel, pokechessActivityLabel, poketacticaActivityLabel, rpetsActivityLabel, shadowcircuitActivityLabel, deepveinActivityLabel, bubblebopActivityLabel, loadedActivityLabel, inkwellActivityLabel, marblefallActivityLabel, geekchessActivityLabel, descentActivityLabel, flatlandsActivityLabel, b333psActivityLabel } from '/site/livewatch.js';
// the Games switcher (controls sweep B2): ` / hold Esc / Start+Select, and the ⚙️ below
// ([data-mp-switcher]) open it on every page that loads this bar
import '/site/switcher.js';
// Balatro's button sounds (the site's UI kit: nothing plays before a user gesture, Micatro's sound setting turns them off)
import { sfx } from '/site/ui/sfx.js';

const CARD_DUEL = id => '/battlecards/?cardpvp=' + encodeURIComponent(id) + '&mp=1';
const SEEN_KEY = 'mp_inbox_seen_v1';
// full-screen apps (the game, the Overworld) opt into a small floating widget
// via <meta name="mp-topbar" content="compact"> instead of the full bar; a page
// with a ⚙️ of its own (marked data-mp-switcher) asks for content="none": no bar
// at all, just the Games switcher, the page-view count and the error beacon
const TB_MODE = document.querySelector('meta[name="mp-topbar"]')?.content;
const COMPACT = TB_MODE === 'compact';
const NO_BAR = TB_MODE === 'none';
const PACK_TIMER_MS = 12 * 60 * 60 * 1000; // client mirror of the backend cadence
const fmtDur = ms => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; };
const $ = (sel, root = document) => root.querySelector(sel);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- direct messages ----------
// A DM to <name> lands in their own inbox room `dm:<name>` (the server lets a
// friend or the owner post there; anyone but <name> reading it sees only their
// own messages). Older messages sat in the `u:<name>` live-chat room, so the
// inbox reads both.
async function fetchInbox(me) {
	if (!me) return { messages: [] };
	const [dm, legacy] = await Promise.all([
		MP.call('chat-get', { room: 'dm:' + me }).catch(() => ({ messages: [] })),
		MP.call('chat-get', { room: 'u:' + me }).catch(() => ({ messages: [] })),
	]);
	const all = [...(dm.messages || []), ...(legacy.messages || []).filter(m => m.from !== me)];
	return { messages: all.sort((a, b) => (a.ts || 0) - (b.ts || 0)) };
}

// ---------- styles (injected once) ----------
function injectStyles() {
	if ($('#mp-topbar-style')) return;
	// the site's Balatro-style kit: its tokens (--bal-*) and the m6x11 font. Every class in it is prefixed (.bal-*), so
	// loading it changes nothing on a page by itself; a page that already has it (or micatro.css, which imports it)
	// just gets the same cached file again.
	if (!document.querySelector('link[href*="/site/ui/balatro.css"]')) {
		const k = el('link'); k.rel = 'stylesheet'; k.href = '/site/ui/balatro.css'; document.head.appendChild(k);
	}
	const s = el('style'); s.id = 'mp-topbar-style';
	s.textContent = `
	/* Balatro look (site/ui/balatro.css): the kit's grey-green panels with a dark lip, chunky coloured buttons that
	   sink when pressed, the m6x11 pixel font. One look on every page (no light theme: Balatro has one). The kit's
	   tokens carry literal fallbacks so the bar draws right even before the kit's stylesheet has loaded. */
	#mp-topbar, #mp-inbox, #mp-deckpick { --tb-panel:var(--bal-panel,#3a4b4f); --tb-panel2:var(--bal-panel-d,#2a3739); --tb-dd:var(--bal-panel-dd,#1f2a2c); --tb-border:var(--bal-panel-line,#46595d);
		--tb-text:#fff; --tb-muted:var(--bal-text-muted,#9fb0b3); --tb-gold:var(--bal-money,#f3b958); --tb-blue:var(--bal-blue,#009dff); --tb-green:var(--bal-green,#4bc292);
		--tb-shadow:0 5px 0 rgba(0,0,0,.3); --tb-font:var(--bal-font,'m6x11','m6x11plus','Courier New',monospace);
		/* the old names (the inbox's own code still writes a few inline: var(--green), var(--muted)) */
		--pnl:var(--tb-panel); --pnl2:var(--tb-panel2); --bd:var(--tb-border); --txt:var(--tb-text); --muted:var(--tb-muted); --gold:var(--tb-gold); --blue:var(--tb-blue); --green:var(--tb-green); }
	#mp-topbar { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:10px 18px; font-family:var(--tb-font); font-size:20px; line-height:1.1; position:relative; z-index:40; color:var(--tb-text); }
	#mp-topbar a{ color:inherit; text-decoration:none; }
	#mp-topbar .tb-brand{ display:inline-flex; align-items:center; gap:9px; letter-spacing:1px; color:#fff; font-size:30px; text-shadow:.03em .04em 0 var(--bal-red,#fe5f55), .06em .08em 0 var(--bal-blue,#009dff), .07em .12em 0 rgba(0,0,0,.3); }
	#mp-topbar .tb-brand .cog{ font-size:24px; text-shadow:none; }
	#mp-topbar .tb-right{ display:flex; align-items:center; gap:10px; }
	/* every bar control is a Balatro button: a flat block on a darker lip that sinks onto it when pressed */
	#mp-topbar .tb-login, #mp-topbar .tb-chip, #mp-topbar .tb-bell, #mp-topbar.tb-compact .tb-mini, #mp-inbox button.mini, #mp-inbox .composer button, #mp-deckpick .cancel {
		--b:var(--bal-grey,#5f7377); --bd:var(--bal-grey-d,#435357); background:var(--b); color:#fff; border:0; box-shadow:0 4px 0 var(--bd); text-shadow:0 2px 0 rgba(0,0,0,.3);
		font-family:var(--tb-font); line-height:1; cursor:pointer; touch-action:manipulation; transition:transform .06s, box-shadow .06s, filter .1s; }
	#mp-topbar .tb-login:hover, #mp-topbar .tb-chip:hover, #mp-topbar .tb-bell:hover, #mp-topbar.tb-compact .tb-mini:hover, #mp-inbox button.mini:hover:not(:disabled), #mp-inbox .composer button:hover, #mp-deckpick .cancel:hover { filter:brightness(1.1); }
	#mp-topbar .tb-login:active, #mp-topbar .tb-chip:active, #mp-topbar .tb-bell:active, #mp-topbar.tb-compact .tb-mini:active, #mp-inbox button.mini:active:not(:disabled), #mp-inbox .composer button:active, #mp-deckpick .cancel:active { transform:translateY(3px); box-shadow:0 1px 0 var(--bd); }
	#mp-topbar .tb-login{ --b:var(--bal-blue,#009dff); --bd:var(--bal-blue-d,#0076c2); padding:9px 16px 7px; border-radius:10px; font-size:22px; }
	#mp-topbar .tb-chip{ display:inline-flex; align-items:center; gap:6px; padding:9px 14px 7px; border-radius:10px; font-size:22px; color:#fff; }
	#mp-topbar .tb-bell{ position:relative; width:42px; height:42px; border-radius:10px; font-size:20px; display:grid; place-items:center; padding:0; text-shadow:none; }
	#mp-topbar .tb-badge{ position:absolute; top:-7px; right:-7px; min-width:20px; height:20px; padding:2px 5px 0; border-radius:999px; background:var(--bal-red,#fe5f55); box-shadow:0 2px 0 var(--bal-red-d,#c0453d); color:#fff; font-family:var(--tb-font); font-size:16px; display:none; align-items:center; justify-content:center; text-shadow:none; }
	#mp-topbar .tb-badge.show{ display:flex; }

	/* compact floating widget for full-screen apps (game / Overworld) */
	#mp-topbar.tb-compact{ position:fixed; top:max(10px, env(safe-area-inset-top)); right:max(10px, env(safe-area-inset-right)); padding:0; width:auto; background:none; z-index:55; }
	#mp-topbar.tb-compact .tb-right{ gap:7px; }
	/* (the same 38px boxes as before: games lay their own corner controls out around them; the lip is a shadow, so it
	   takes no room and catches no taps) */
	#mp-topbar.tb-compact .tb-mini{ width:38px; height:38px; display:grid; place-items:center; border-radius:10px; font-size:19px; text-decoration:none; position:relative; padding:0; text-shadow:none; }

	#mp-inbox-overlay{ position:fixed; inset:0; background:rgba(15,22,24,.55); z-index:60; display:none; }
	#mp-inbox-overlay.open{ display:block; }
	#mp-inbox{ position:fixed; top:0; right:0; height:100%; width:min(420px,100vw); box-sizing:border-box; background:var(--tb-panel); color:var(--tb-text);
		border-radius:18px 0 0 18px; box-shadow:-6px 0 0 var(--tb-dd), inset 0 0 0 4px var(--bal-outline-light,#bfc7d5); z-index:61; transform:translateX(105%); transition:transform .22s ease;
		display:flex; flex-direction:column; font-family:var(--tb-font); font-size:20px; line-height:1.15; padding:4px 4px 4px 6px; }
	#mp-inbox *{ box-sizing:border-box; }
	#mp-inbox b, #mp-inbox strong{ font-weight:normal; }
	#mp-inbox.open{ transform:translateX(0); }
	#mp-inbox .ib-head{ display:flex; align-items:center; justify-content:space-between; padding:14px 16px 6px; }
	#mp-inbox .ib-head h2{ margin:0; font-size:34px; font-weight:normal; text-shadow:0 3px 0 rgba(0,0,0,.35); }
	/* close = Balatro's orange Back */
	#mp-inbox .ib-close{ background:var(--bal-orange,#fda200); border:0; color:#fff; font-family:var(--tb-font); font-size:28px; width:42px; height:42px; border-radius:10px; box-shadow:0 4px 0 var(--bal-orange-d,#c27c00); cursor:pointer; line-height:1; padding:0; text-shadow:0 2px 0 rgba(0,0,0,.3); }
	#mp-inbox .ib-close:hover{ filter:brightness(1.1); }
	#mp-inbox .ib-close:active{ transform:translateY(3px); box-shadow:0 1px 0 var(--bal-orange-d,#c27c00); }
	/* tabs: Micatro's tabs (dark red, the chosen one red with a white ring) */
	#mp-inbox .ib-tabs{ display:flex; gap:5px; padding:8px 10px 10px; flex-wrap:wrap; }
	#mp-inbox .ib-tab{ flex:1 1 auto; background:var(--bal-tab-off,#7a4b48); border:none; color:#fff; font-family:var(--tb-font); font-size:16px; padding:8px 4px 6px; border-radius:9px; cursor:pointer; position:relative;
		box-shadow:0 4px 0 var(--bal-tab-off-d,#4f302e); text-shadow:0 2px 0 rgba(0,0,0,.3); margin-bottom:4px; white-space:nowrap; }
	#mp-inbox .ib-tab:hover{ filter:brightness(1.1); }
	#mp-inbox .ib-tab.active, #mp-inbox .ib-tab[aria-selected="true"]{ background:var(--bal-red,#fe5f55); box-shadow:0 4px 0 var(--bal-red-d,#c0453d), 0 0 0 3px #fff; }
	#mp-inbox .ib-tab .dot{ display:inline-block; min-width:18px; height:18px; padding:1px 4px 0; margin-left:2px; border-radius:999px; background:var(--bal-attn,#ff9a00); color:#fff; font-size:15px; line-height:17px; text-align:center; }
	#mp-inbox .ib-tab .dot[hidden]{ display:none; } /* beat display:inline-block so [hidden] hides */
	#mp-inbox .ib-body{ flex:1; overflow-y:auto; padding:6px 14px 14px; scrollbar-width:thin; scrollbar-color:var(--bal-edge,#4f6367) rgba(0,0,0,.25); }
	#mp-inbox .ib-empty{ color:var(--tb-muted); text-align:center; padding:40px 20px; }
	#mp-inbox .row{ display:flex; align-items:center; gap:11px; padding:10px 12px; border-radius:12px; background:var(--tb-panel2); margin-bottom:10px; }
	#mp-inbox .row .av{ width:40px; height:40px; border-radius:10px; background:var(--tb-dd); display:grid; place-items:center; font-size:20px; flex-shrink:0; position:relative; }
	#mp-inbox .row .av .pres{ position:absolute; bottom:-3px; right:-3px; width:13px; height:13px; border-radius:50%; background:#6b7a7d; border:2px solid var(--tb-panel2); }
	#mp-inbox .row .av .pres.on{ background:var(--tb-green); }
	#mp-inbox .row .meta{ flex:1; min-width:0; }
	#mp-inbox .row .meta .name{ font-size:22px; }
	#mp-inbox .row .meta .sub{ color:var(--tb-muted); font-size:17px; margin-top:2px; }
	#mp-inbox .row .meta .name .live{ color:var(--bal-red,#fe5f55); font-size:15px; letter-spacing:.5px; vertical-align:middle; margin-left:6px; animation:mp-livepulse 1.6s ease-in-out infinite; }
	@keyframes mp-livepulse{ 0%,100%{opacity:1} 50%{opacity:.4} }
	@media (prefers-reduced-motion: reduce){ #mp-inbox .row .meta .name .live{ animation:none; } }
	#mp-inbox .row .acts{ display:flex; gap:6px; flex-wrap:wrap; justify-content:flex-end; }
	#mp-inbox button.mini{ font-size:17px; padding:7px 10px 5px; border-radius:8px; white-space:nowrap; margin-bottom:4px; }
	#mp-inbox button.mini.primary{ --b:var(--bal-green,#4bc292); --bd:var(--bal-green-d,#33906b); }
	#mp-inbox button.mini.danger{ --b:var(--bal-red,#fe5f55); --bd:var(--bal-red-d,#c0453d); }
	#mp-inbox button.mini:disabled{ --b:var(--bal-disabled,#59676a); --bd:var(--bal-disabled-d,#3d4749); color:var(--bal-disabled-text,#b9c3c5); cursor:default; }
	#mp-inbox .note{ color:var(--tb-muted); font-size:17px; margin:2px 0 12px; line-height:1.25; }
	#mp-inbox .note b{ color:#fff; }
	#mp-inbox a.watch-link{ display:block; color:#9fd3ff; text-decoration:none; }
	#mp-inbox .addf{ display:flex; gap:8px; margin-bottom:10px; }
	#mp-inbox .addf input, #mp-inbox .composer input{ flex:1; min-width:0; background:var(--tb-dd); border:3px solid var(--bal-outline-light,#bfc7d5); color:#fff; border-radius:10px; padding:7px 11px 5px; font-family:var(--tb-font); font-size:20px; }
	#mp-inbox .addf input:focus, #mp-inbox .composer input:focus{ outline:none; border-color:#fff; box-shadow:0 0 0 3px rgba(255,255,255,.25); }
	#mp-inbox .addf input::placeholder, #mp-inbox .composer input::placeholder{ color:var(--tb-muted); }
	#mp-inbox .addf button{ white-space:nowrap; }
	#mp-inbox .mycode{ color:var(--tb-muted); font-size:17px; margin:-2px 0 12px; line-height:1.25; }
	#mp-inbox .mycode b{ color:var(--tb-gold); letter-spacing:2px; font-size:20px; }
	#mp-inbox .thread{ display:flex; flex-direction:column; height:100%; }
	#mp-inbox .thread .back{ background:none; border:none; color:var(--bal-orange,#fda200); font-family:var(--tb-font); font-size:20px; cursor:pointer; padding:0 0 10px; text-align:left; }
	#mp-inbox .thread .msgs{ flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px; padding:4px 2px; }
	#mp-inbox .bubble{ max-width:80%; padding:8px 12px 6px; border-radius:12px; font-size:19px; line-height:1.15; word-wrap:break-word; }
	#mp-inbox .bubble.them{ align-self:flex-start; background:#fff; color:var(--bal-text-dark,#4f6367); }
	#mp-inbox .bubble.me{ align-self:flex-end; background:var(--tb-blue); color:#fff; box-shadow:0 3px 0 var(--bal-blue-d,#0076c2); }
	#mp-inbox .composer{ display:flex; gap:8px; padding-top:10px; margin-top:8px; }
	#mp-inbox .composer button{ --b:var(--bal-blue,#009dff); --bd:var(--bal-blue-d,#0076c2); border-radius:10px; padding:0 15px; font-size:20px; margin-bottom:4px; }
	#mp-inbox .toast{ position:absolute; bottom:16px; left:16px; right:16px; background:var(--bal-red,#fe5f55); color:#fff; border-radius:12px; padding:10px 14px 8px; font-size:20px; box-shadow:0 5px 0 var(--bal-red-d,#c0453d); text-shadow:0 2px 0 rgba(0,0,0,.3); display:none; }
	#mp-inbox .toast.show{ display:block; }

	/* Packs tab */
	#mp-inbox .pk-hero{ text-align:center; padding:16px 0 6px; }
	#mp-inbox .pk-count{ font-size:56px; color:var(--tb-gold); text-shadow:0 4px 0 rgba(0,0,0,.35); }
	#mp-inbox .pk-count .pk-cap{ color:var(--tb-muted); font-size:26px; }
	#mp-inbox .pk-sub{ color:var(--tb-muted); font-size:18px; margin-top:2px; }
	#mp-inbox .pk-bar{ height:16px; border-radius:8px; background:rgba(0,0,0,.4); overflow:hidden; margin:16px 0 8px; }
	#mp-inbox .pk-fill{ height:100%; background:var(--tb-blue); border-radius:8px; transition:width .5s ease; }
	#mp-inbox .pk-eta{ text-align:center; color:var(--tb-muted); font-size:19px; }
	#mp-inbox .pk-eta b{ color:#fff; font-variant-numeric:tabular-nums; }
	#mp-inbox .pk-open{ display:block; text-align:center; color:#9fd3ff; font-size:19px; margin-top:16px; }
	#mp-inbox .pk-open:hover{ text-decoration:underline; }
	#mp-inbox .pk-note{ color:var(--tb-muted); font-size:16px; text-align:center; margin-top:14px; line-height:1.25; }

	/* Quests tab */
	#mp-inbox .quest{ border-radius:12px; background:var(--tb-panel2); padding:11px 13px 9px; margin-bottom:10px; }
	#mp-inbox .quest.claimed{ opacity:.55; }
	#mp-inbox .q-top{ display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
	#mp-inbox .q-label{ font-size:20px; line-height:1.15; }
	#mp-inbox .q-reward{ flex-shrink:0; color:var(--tb-gold); font-size:19px; }
	#mp-inbox .q-bar{ height:12px; border-radius:6px; background:rgba(0,0,0,.4); overflow:hidden; margin:10px 0 8px; }
	#mp-inbox .q-fill{ height:100%; background:var(--tb-green); border-radius:6px; transition:width .4s ease; }
	#mp-inbox .q-foot{ display:flex; align-items:center; justify-content:space-between; gap:10px; }
	#mp-inbox .q-prog{ color:var(--tb-muted); font-size:17px; font-variant-numeric:tabular-nums; }
	#mp-inbox .q-todo{ color:var(--tb-muted); font-size:16px; }
	#mp-inbox .q-claimed{ color:var(--tb-green); font-size:17px; }
	#mp-inbox .quest .mini{ padding:6px 14px 4px; }

	/* daily streak banner */
	#mp-inbox .streak{ border-radius:14px; padding:12px 14px; margin-bottom:14px; background:var(--tb-panel2); box-shadow:inset 0 0 0 3px var(--bal-gold,#eac058); }
	#mp-inbox .streak.claimed{ opacity:.8; box-shadow:none; }
	#mp-inbox .st-top{ display:flex; align-items:center; gap:12px; }
	#mp-inbox .st-flame{ font-size:28px; }
	#mp-inbox .st-flame b{ color:var(--tb-gold); font-size:32px; }
	#mp-inbox .st-name{ font-size:22px; }
	#mp-inbox .st-sub{ color:var(--tb-muted); font-size:17px; margin-top:1px; }
	#mp-inbox .st-week{ display:flex; gap:6px; margin:12px 0; }
	#mp-inbox .st-week .sd{ flex:1; height:12px; border-radius:6px; background:rgba(0,0,0,.4); }
	#mp-inbox .st-week .sd.on{ background:var(--bal-gold,#eac058); }
	#mp-inbox .st-week .sd.milestone{ position:relative; }
	#mp-inbox .st-week .sd.milestone::after{ content:'★'; position:absolute; top:-15px; left:50%; transform:translateX(-50%); font-size:12px; color:var(--tb-gold); }
	#mp-inbox .st-done{ display:block; text-align:center; color:var(--tb-green); font-size:18px; }
	#mp-inbox .st-done b{ font-variant-numeric:tabular-nums; }

	/* small deck-picker dialog: the kit's dialog box (light outline) */
	#mp-deckpick{ position:fixed; inset:0; z-index:70; background:rgba(15,22,24,.55); display:none; align-items:center; justify-content:center; padding:20px; font-family:var(--tb-font); }
	#mp-deckpick.open{ display:flex; }
	#mp-deckpick .box{ background:var(--tb-panel); color:#fff; border-radius:20px; padding:18px; width:min(400px,100%); box-shadow:0 10px 0 var(--tb-dd), inset 0 0 0 4px var(--bal-outline-light,#bfc7d5); font-size:20px; }
	#mp-deckpick h3{ font-size:30px; font-weight:normal; margin:0 0 12px; text-align:center; text-shadow:0 3px 0 rgba(0,0,0,.35); }
	#mp-deckpick .dk{ display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 13px 8px; border-radius:10px; background:var(--tb-panel2); margin-bottom:8px; cursor:pointer; font-size:21px; width:100%; border:0; color:#fff; font-family:var(--tb-font); text-align:left; }
	#mp-deckpick .dk:hover, #mp-deckpick .dk:focus-visible{ box-shadow:inset 0 0 0 3px #fff; outline:none; }
	#mp-deckpick .dk .cls{ color:var(--tb-muted); font-size:17px; text-transform:capitalize; }
	#mp-deckpick .cancel{ --b:var(--bal-orange,#fda200); --bd:var(--bal-orange-d,#c27c00); width:100%; margin-top:6px; border-radius:10px; padding:10px 9px 8px; font-size:22px; }

	/* ---- accessibility ---- */
	/* a clear keyboard focus ring on every interactive element, site-wide */
	a:focus-visible, button:focus-visible, select:focus-visible, input:focus-visible, [tabindex]:focus-visible { outline:2px solid #6ea8ff; outline-offset:2px; border-radius:6px; }
	/* (the bar's and the inbox's own controls: the kit's white ring) */
	#mp-topbar a:focus-visible, #mp-topbar button:focus-visible, #mp-inbox button:focus-visible, #mp-inbox a:focus-visible, #mp-deckpick button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
	/* honor reduced-motion for the panel slide + all component transitions */
	@media (prefers-reduced-motion: reduce){
		#mp-inbox{ transition:none; }
		#mp-topbar *, #mp-inbox *, #mp-deckpick *{ transition:none !important; animation:none !important; }
	}
	`;
	document.head.appendChild(s);
}

// ---------- state ----------
let state = { challenges: [], friends: [], presence: {}, inbox: [], me: null, waitingOn: null, waitingType: null, view: 'alerts', thread: null };
let pollTimer = null, waitTimer = null;

function seenTs() { try { return +localStorage.getItem(SEEN_KEY) || 0; } catch { return 0; } }
function markSeen() { try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch {} }
// GO-LIVE ALERTS (owner, 2026-11-19): a friend you asked about started a game you can watch. The server drops a
// {kind: 'golive', from, text, ts, watch: {kind, matchId?}} message into your DM inbox (server/mp.mjs goLiveCheck); it is
// shown under Alerts with a Watch button, never as a DM thread, and stops being shown after GOLIVE_SHOW_MS (the game has
// likely moved on). Its own "seen" mark: opening Alerts clears them from the badge.
const GOLIVE_SEEN_KEY = 'mp_golive_seen_v1', GOLIVE_SHOW_MS = 2 * 3600_000;
const isGolive = m => m && m.kind === 'golive';
function goliveSeenTs() { try { return +localStorage.getItem(GOLIVE_SEEN_KEY) || 0; } catch { return 0; } }
function markGoliveSeen() { try { localStorage.setItem(GOLIVE_SEEN_KEY, String(Date.now())); } catch {} }
function goliveAlerts() { const now = Date.now(); return (state.inbox || []).filter(m => isGolive(m) && now - (m.ts || 0) < GOLIVE_SHOW_MS).sort((a, b) => (b.ts || 0) - (a.ts || 0)); }
function goliveUnread() { const t = goliveSeenTs(); return goliveAlerts().filter(m => m.ts > t).length; }

// Balatro's button sounds on the bar, the inbox and the deck picker: Close / Cancel / ← All messages play the back
// sound, a tab the tab rustle, every other button or link the press. One delegated listener per root; disabled
// buttons stay silent.
function wireSounds(root) {
	if (!root || root.__tbSfx) return;
	root.__tbSfx = true;
	root.addEventListener('click', e => {
		const b = e.target && e.target.closest ? e.target.closest('button, a') : null;
		if (!b || !root.contains(b) || b.disabled) return;
		if (b.matches('.ib-close, .cancel, .back')) sfx.back();
		else if (b.matches('.ib-tab')) sfx.tab();
		else sfx.press();
	}, true);
}

// ---------- top bar ----------
function buildBar() {
	injectStyles();
	let bar = $('#mp-topbar');
	if (!bar) { bar = el('div'); bar.id = 'mp-topbar'; document.body.insertBefore(bar, document.body.firstChild); }
	const loggedIn = MP.hasToken();
	const name = MP.cachedState()?.username || 'Account';
	if (COMPACT) {
		// a small floating cluster (home + inbox) that never covers gameplay
		bar.classList.add('tb-compact');
		bar.innerHTML = `<div class="tb-right">
			<a class="tb-mini" href="/" title="Games (\`)" aria-label="Games" data-mp-switcher>⚙️</a>
			${loggedIn ? `<button class="tb-mini" id="tb-bell" title="Inbox" aria-label="Open inbox" aria-haspopup="dialog">🔔<span class="tb-badge" id="tb-badge" aria-hidden="true">0</span></button>` : ''}
		</div>`;
	} else {
		bar.innerHTML = `
			<a class="tb-brand" href="/" title="Games (\`)" data-mp-switcher><span class="cog">⚙️</span> Magepunk</a>
			<div class="tb-right">
				${loggedIn
					? `<button class="tb-bell" id="tb-bell" title="Inbox" aria-label="Open inbox" aria-haspopup="dialog">🔔<span class="tb-badge" id="tb-badge" aria-hidden="true">0</span></button>
					   <a class="tb-chip" href="/profile/" title="Your profile">👤 ${esc(name)}</a>`
					: `<a class="tb-login" href="/login/?next=${encodeURIComponent(location.pathname + location.search)}">Log in</a>`}
			</div>`;
	}
	wireSounds(bar);
	if (loggedIn) $('#tb-bell', bar)?.addEventListener('click', openInbox);
}

function setBadge(n) {
	const b = $('#tb-badge'); if (!b) return;
	b.textContent = n > 9 ? '9+' : String(n);
	b.classList.toggle('show', n > 0);
}

// ---------- background poll (badge only) ----------
function applyPackTimer(pk) {
	if (!pk) return;
	state.packInbox = pk.packInbox || 0;
	state.packCap = pk.packCap || 120;
	state.packEtaTarget = pk.nextPackMs == null ? null : Date.now() + pk.nextPackMs;
	if ('featuredClaimed' in pk) state.featuredClaimed = pk.featuredClaimed; // Card of the Week claim state
}
function claimableQuests() { return (state.quests || []).filter(q => !q.claimed && q.progress >= q.target).length; }
function streakClaimable() { return state.streak && !state.streak.claimedToday ? 1 : 0; }
function featuredClaimable() { return MP.hasToken() && state.featuredClaimed === false; } // this week's free card uncollected
// the current Card of the Week (from the deployed featured.json, same pick as the
// server) — so the notification can name it. Cached; null on failure.
let _featuredCard;
async function featuredCard() {
	if (_featuredCard !== undefined) return _featuredCard;
	try {
		const pool = (await (await fetch('/battlecards/featured.json')).json()).cards;
		const wk = Math.floor(Date.now() / (7 * 86400000));
		_featuredCard = (pool && pool.length) ? pool[wk % pool.length] : null;
	} catch { _featuredCard = null; }
	return _featuredCard;
}
// collect the free Card of the Week IN THE INBOX (claim-featured adds it + returns
// the name) — no bouncing to the Battlecards screen
async function collectFeatured(btn) {
	btn.disabled = true; btn.textContent = 'Collecting…';
	let r; try { r = await MP.call('claim-featured', {}); } catch { r = null; }
	if (r && (r.ok || r.already)) {
		state.featuredClaimed = true;
		toast(r.already ? 'Already collected this week.' : `✓ Collected ${r.name || "this week's card"}!`);
		setBadge(badgeCount()); renderTabs();
		if (state.view === 'alerts' && $('#ib-body')) renderAlerts($('#ib-body'));
	} else {
		btn.disabled = false; btn.textContent = 'Collect';
		toast((r && r.error) || 'Could not collect — try again.');
	}
}
// ---------- what's-new: surface the latest news post to returning players ----------
const NEWS_SEEN_KEY = 'mp_news_seen_v1';
function newsUnseen() {
	const n = state.newsLatest;
	if (!n || !n.sha) return false;
	try { return localStorage.getItem(NEWS_SEEN_KEY) !== n.sha; } catch (e) { return false; }
}
function markNewsSeen() {
	if (state.newsLatest?.sha) { try { localStorage.setItem(NEWS_SEEN_KEY, state.newsLatest.sha); } catch (e) {} }
}
async function fetchNewsLatest() {
	if (state.newsLatest !== undefined) return; // once per page life
	state.newsLatest = null;
	try {
		const n = await (await fetch('/magepunknews/news.json')).json();
		const e = (n.entries || [])[0];
		if (e?.sha) state.newsLatest = { sha: e.sha, title: e.title || 'New update', date: e.date || '' };
	} catch (e) {}
}

function badgeCount() {
	return (state.challenges?.length || 0) + (state.unread || 0) + goliveUnread() + ((state.packInbox || 0) > 0 ? 1 : 0) + claimableQuests() + streakClaimable() + (featuredClaimable() ? 1 : 0) + (newsUnseen() ? 1 : 0);
}
let pollFails = 0;   // consecutive polls whose challenges call failed: the cadence backs off
async function poll() {
	if (!MP.hasToken()) return;
	fetchNewsLatest().then(() => setBadge(badgeCount())); // once per page life
	let failed = false;
	try {
		const [ch, msg, pk, qs] = await Promise.all([
			MP.call('challenges').catch(() => { failed = true; return { challenges: [] }; }),
			fetchInbox(MP.cachedState()?.username || '').catch(() => ({ messages: [] })),
			MP.call('pack-timer').catch(() => null),
			MP.call('quests').catch(() => null),
		]);
		state.challenges = ch.challenges || [];
		const unread = (msg.messages || []).filter(m => !isGolive(m) && m.ts > seenTs() && m.from !== MP.cachedState()?.username);
		state.unread = unread.length;
		state.inbox = msg.messages || [];   // (the go-live alerts in it count on the badge)
		applyPackTimer(pk);
		if (qs) { state.quests = qs.quests || []; state.questReset = qs.resetsInMs; state.streak = qs.streak || null; }
		setBadge(badgeCount());
	} catch (e) { failed = true; }
	pollFails = failed ? pollFails + 1 : 0;
}
// The inbox badge's cadence. Each poll is FOUR function calls, on every open page
// of the site; at every 12s, hidden or not, that was ~1,200 requests an hour per
// tab, a big share of the 100,000/day that ran out on the free Cloudflare plan
// (2026-09-24: the API answered 405 for the rest of the day). Now 30s while the
// page is visible, nothing while it's hidden (a tab brought back polls at once),
// and x2 back-off per consecutive failure, up to 5 minutes.
function schedulePoll() {
	clearTimeout(pollTimer);
	const wait = Math.min(300_000, 30_000 * 2 ** Math.min(pollFails, 4));
	pollTimer = setTimeout(async () => { if (!document.hidden) await poll(); schedulePoll(); }, wait);
}

// ---------- inbox panel ----------
function ensurePanel() {
	if ($('#mp-inbox')) return;
	const ov = el('div'); ov.id = 'mp-inbox-overlay'; ov.addEventListener('click', closeInbox);
	const panel = el('div'); panel.id = 'mp-inbox';
	panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Inbox');
	panel.innerHTML = `
		<div class="ib-head"><h2 id="ib-title">Inbox</h2><button class="ib-close" id="ib-close" title="Close" aria-label="Close inbox">×</button></div>
		<div class="ib-tabs" role="tablist" aria-label="Inbox sections">
			<button class="ib-tab active" data-view="alerts" role="tab" aria-selected="true">Alerts <span class="dot" id="dot-alerts" hidden></span></button>
			<button class="ib-tab" data-view="quests" role="tab" aria-selected="false" tabindex="-1">Quests <span class="dot" id="dot-quests" hidden></span></button>
			<button class="ib-tab" data-view="packs" role="tab" aria-selected="false" tabindex="-1">Packs <span class="dot" id="dot-packs" hidden></span></button>
			<button class="ib-tab" data-view="friends" role="tab" aria-selected="false" tabindex="-1">Friends</button>
			<button class="ib-tab" data-view="messages" role="tab" aria-selected="false" tabindex="-1">Messages <span class="dot" id="dot-messages" hidden></span></button>
		</div>
		<div class="ib-body" id="ib-body" role="region" aria-live="polite"></div>
		<div class="toast" id="ib-toast" role="status" aria-live="polite"></div>`;
	document.body.appendChild(ov); document.body.appendChild(panel);
	$('#ib-close', panel).addEventListener('click', closeInbox);
	const tabs = [...panel.querySelectorAll('.ib-tab')];
	const goTab = t => { state.view = t.dataset.view; state.thread = null; renderTabs(); renderBody(); t.focus(); };
	tabs.forEach(t => t.addEventListener('click', () => goTab(t)));
	// arrow-key navigation between tabs (WAI-ARIA tablist pattern)
	panel.querySelector('.ib-tabs').addEventListener('keydown', e => {
		const i = tabs.indexOf(document.activeElement);
		if (i < 0) return;
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); goTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]); }
		else if (e.key === 'Home') { e.preventDefault(); goTab(tabs[0]); }
		else if (e.key === 'End') { e.preventDefault(); goTab(tabs[tabs.length - 1]); }
	});
	// Escape closes the inbox from anywhere inside it
	panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); closeInbox(); } });

	// deck picker
	const dp = el('div'); dp.id = 'mp-deckpick';
	dp.innerHTML = `<div class="box"><h3 id="dp-title">Pick a deck</h3><div id="dp-list"></div><button class="cancel" id="dp-cancel">Cancel</button></div>`;
	document.body.appendChild(dp);
	wireSounds(panel); wireSounds(dp);
	dp.addEventListener('click', e => { if (e.target === dp) dp.classList.remove('open'); });
	$('#dp-cancel', dp).addEventListener('click', () => dp.classList.remove('open'));
}

function toast(msg) {
	const t = $('#ib-toast'); if (!t) return;
	t.textContent = msg; t.classList.add('show');
	clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 3200);
}

async function openInbox() {
	ensurePanel();
	state.me = MP.cachedState()?.username || null;
	state._returnFocus = document.activeElement; // return focus here on close (the bell)
	$('#mp-inbox-overlay').classList.add('open');
	requestAnimationFrame(() => $('#mp-inbox').classList.add('open'));
	$('#ib-close')?.focus(); // move keyboard focus into the dialog
	await refreshData();
	renderTabs(); renderBody();
}
function closeInbox() {
	$('#mp-inbox')?.classList.remove('open');
	$('#mp-inbox-overlay')?.classList.remove('open');
	clearInterval(state.packTicker); state.packTicker = null;
	clearInterval(state.friendsTicker); state.friendsTicker = null;
	if (state.view === 'messages') { markSeen(); poll(); }
	const back = state._returnFocus; state._returnFocus = null;
	if (back && back.focus) back.focus(); else $('#tb-bell')?.focus();
}

async function refreshData() {
	try {
		const [ch, fr, msg, pk, qs, gl] = await Promise.all([
			MP.call('challenges').catch(() => ({ challenges: [] })),
			MP.call('friends').catch(() => ({ friends: [] })),
			fetchInbox(state.me || '').catch(() => ({ messages: [] })),
			MP.call('pack-timer').catch(() => null),
			MP.call('quests').catch(() => null),
			MP.call('golive-get').catch(() => null),
		]);
		state.challenges = ch.challenges || [];
		if (gl && !gl.error) state.golive = { all: !!gl.all, friends: Array.isArray(gl.friends) ? gl.friends : [] };
		state.friends = (fr.friends || []).map(f => typeof f === 'string' ? { username: f } : f);
		state.myFriendCode = fr.friendCode || MP.cachedState()?.friendCode || state.myFriendCode || null;
		state.inbox = msg.messages || [];
		applyPackTimer(pk);
		if (qs) { state.quests = qs.quests || []; state.questReset = qs.resetsInMs; state.streak = qs.streak || null; }
		// presence: prefer inline on friends payload, else ask
		if (!state.friends.some(f => 'online' in f)) {
			try { const pr = await MP.call('presence', { who: state.friends.map(f => f.username) }); state.presence = pr.presence || pr.online || {}; } catch {}
		}
	} catch (e) {}
}

function isOnline(f) {
	if ('online' in f) return !!f.online;
	const p = state.presence[f.username];
	return p === true || (p && (p.online || (p.ts && Date.now() - p.ts < 45000)));
}

function renderTabs() {
	document.querySelectorAll('#mp-inbox .ib-tab').forEach(t => {
		const on = t.dataset.view === state.view;
		t.classList.toggle('active', on);
		t.setAttribute('aria-selected', on ? 'true' : 'false');
		t.tabIndex = on ? 0 : -1;
	});
	const da = $('#dot-alerts'), dm = $('#dot-messages'), dp = $('#dot-packs');
	const alertsN = state.challenges.length + (featuredClaimable() ? 1 : 0) + goliveUnread();
	if (da) { da.textContent = alertsN; da.hidden = !alertsN; }
	const unread = state.inbox.filter(m => !isGolive(m) && m.ts > seenTs() && m.from !== state.me).length;
	if (dm) { dm.textContent = unread; dm.hidden = !unread; }
	if (dp) { dp.textContent = state.packInbox || 0; dp.hidden = !(state.packInbox > 0); }
	const dq = $('#dot-quests'); const cq = claimableQuests();
	if (dq) { dq.textContent = cq; dq.hidden = !cq; }
}

function renderBody() {
	clearInterval(state.packTicker); state.packTicker = null; // stop the countdown when leaving Packs
	clearInterval(state.friendsTicker); state.friendsTicker = null; // stop live-status polling when leaving Friends
	const body = $('#ib-body'); if (!body) return;
	if (state.thread) return renderThread(body, state.thread);
	if (state.view === 'alerts') return renderAlerts(body);
	if (state.view === 'quests') return renderQuests(body);
	if (state.view === 'packs') return renderPacks(body);
	if (state.view === 'friends') return renderFriends(body);
	if (state.view === 'messages') return renderMessages(body);
}

// ----- Daily quests + streak -----
function renderStreak(body) {
	const s = state.streak; if (!s) return;
	const banner = el('div', 'streak' + (s.claimedToday ? ' claimed' : ''));
	const weekDay = ((s.count || 0) % 7) || (s.count ? 7 : 0); // 0..7 within the current week
	const dots = Array.from({ length: 7 }, (_, i) => `<span class="sd${i < weekDay ? ' on' : ''}${(i + 1) === 7 ? ' milestone' : ''}"></span>`).join('');
	banner.innerHTML = `
		<div class="st-top"><div class="st-flame">🔥 <b>${s.count || 0}</b></div><div class="st-txt"><div class="st-name">Daily streak</div><div class="st-sub">${s.count ? `${s.count}-day streak` : 'Start your streak today'}</div></div></div>
		<div class="st-week">${dots}</div>`;
	const act = el('div', 'st-act');
	if (s.claimedToday) act.innerHTML = `<span class="st-done">✓ Claimed — back in <b>${state.questReset != null ? fmtDur(state.questReset).slice(0, 5) : '—'}</b></span>`;
	else { const b = el('button', 'mini primary', `Claim daily reward · 📦 ${s.nextReward}`); b.style.width = '100%'; b.addEventListener('click', streakClaim); act.appendChild(b); }
	banner.appendChild(act);
	body.appendChild(banner);
}
async function streakClaim() {
	try {
		const r = await MP.call('streak-claim');
		if (r.error) { if (r.streak) state.streak = r.streak; toast(r.error); renderTabs(); if ($('#ib-body')) renderQuests($('#ib-body')); return; }
		state.streak = r.streak || state.streak;
		if (r.packInbox != null) state.packInbox = r.packInbox;
		toast(`🔥 ${state.streak.count}-day streak! +${r.reward} pack${r.reward === 1 ? '' : 's'} in your inbox.`);
		setBadge(badgeCount()); renderTabs();
		if (state.view === 'quests' && $('#ib-body')) renderQuests($('#ib-body'));
	} catch { toast('Could not claim.'); }
}
function renderQuests(body) {
	body.innerHTML = '';
	renderStreak(body);
	const quests = state.quests || [];
	const resetTxt = state.questReset != null ? fmtDur(state.questReset).slice(0, 5) : '—';
	body.appendChild(el('div', 'note', `Four fresh quests every day — new ones in <b>${resetTxt}</b>. Rewards drop into your pack inbox.`));
	if (!quests.length) { body.appendChild(el('div', 'ib-empty', 'Loading your quests…')); return; }
	for (const q of quests) {
		const done = q.progress >= q.target;
		const row = el('div', 'quest' + (q.claimed ? ' claimed' : ''));
		const pct = Math.max(0, Math.min(100, (q.progress / q.target) * 100));
		row.innerHTML = `
			<div class="q-top"><div class="q-label">${esc(q.label)}</div><div class="q-reward">📦 ${q.reward}</div></div>
			<div class="q-bar"><div class="q-fill" style="width:${pct}%"></div></div>
			<div class="q-foot"><span class="q-prog">${q.progress} / ${q.target}</span></div>`;
		const foot = $('.q-foot', row);
		if (q.claimed) foot.appendChild(el('span', 'q-claimed', '✓ Claimed'));
		else if (done) { const b = el('button', 'mini primary', 'Claim'); b.addEventListener('click', () => claimQuest(q.id)); foot.appendChild(b); }
		else foot.appendChild(el('span', 'q-todo', 'In progress'));
		body.appendChild(row);
	}
}
async function claimQuest(id) {
	try {
		const r = await MP.call('claim-quest', { id });
		if (r.error) { toast(r.error); return; }
		state.quests = r.quests || state.quests;
		if (r.packInbox != null) state.packInbox = r.packInbox;
		toast(`Quest complete! +${r.reward} pack${r.reward === 1 ? '' : 's'} in your inbox.`);
		setBadge(badgeCount()); renderTabs();
		if (state.view === 'quests' && $('#ib-body')) renderQuests($('#ib-body'));
	} catch { toast('Could not claim.'); }
}

// ----- Packs (the 12-hour free-pack inbox) -----
function packEta() { return state.packEtaTarget == null ? null : Math.max(0, state.packEtaTarget - Date.now()); }
function renderPacks(body) {
	const inbox = state.packInbox || 0, cap = state.packCap || 120;
	const eta = packEta(), full = eta == null;
	const pct = full ? 100 : Math.max(0, Math.min(100, (1 - eta / PACK_TIMER_MS) * 100));
	body.innerHTML = `
		<div class="pk-hero"><div class="pk-count">📦 ${inbox}<span class="pk-cap"> / ${cap}</span></div><div class="pk-sub">free packs waiting in your inbox</div></div>
		<div class="pk-bar"><div class="pk-fill" id="pk-fill" style="width:${pct}%"></div></div>
		<div class="pk-eta" id="pk-eta">${full ? '⛔ Inbox full — collect to keep earning' : 'Next pack in <b>' + fmtDur(eta) + '</b>'}</div>`;
	const collect = el('button', 'mini primary', inbox > 0 ? `Collect ${inbox} pack${inbox === 1 ? '' : 's'}` : 'Nothing to collect yet');
	collect.style.width = '100%'; collect.style.marginTop = '16px';
	if (inbox <= 0) { collect.disabled = true; collect.classList.remove('primary'); collect.style.opacity = '.6'; }
	collect.addEventListener('click', collectPacks);
	body.appendChild(collect);
	const open = el('a', 'pk-open', 'Open your packs →'); open.href = '/battlecards/packs.html';
	body.appendChild(open);
	body.appendChild(el('div', 'pk-note', 'You earn one free pack every 12 hours, up to ' + cap + '. Collect them here, then crack them open on the Packs screen.'));
	// live countdown
	clearInterval(state.packTicker);
	state.packTicker = setInterval(() => {
		const e = packEta();
		if (e == null) return;
		const f = $('#pk-fill'), t = $('#pk-eta');
		if (!f || !t) { clearInterval(state.packTicker); return; }
		f.style.width = Math.max(0, Math.min(100, (1 - e / PACK_TIMER_MS) * 100)) + '%';
		t.innerHTML = 'Next pack in <b>' + fmtDur(e) + '</b>';
		if (e <= 0) { clearInterval(state.packTicker); poll().then(() => { if (state.view === 'packs' && $('#ib-body')) renderPacks($('#ib-body')); renderTabs(); }); } // a pack just dropped
	}, 1000);
}
async function collectPacks() {
	try {
		const r = await MP.call('claim-packs');
		if (r.error) { toast(r.error); return; }
		toast(`Collected ${r.claimed} pack${r.claimed === 1 ? '' : 's'}! Open them on the Packs screen.`);
		if (r.state) applyPackTimer(r.state);
		setBadge(badgeCount()); renderTabs();
		if (state.view === 'packs' && $('#ib-body')) renderPacks($('#ib-body'));
	} catch { toast('Could not collect.'); }
}

// ----- Alerts (challenges) -----
function renderAlerts(body) {
	body.innerHTML = '';
	if (newsUnseen()) {
		const n = state.newsLatest;
		const r = el('div', 'row');
		r.innerHTML = `<div class="av">📰</div><div class="meta"><div class="name">What's new${n.date ? ` — ${esc(n.date)}` : ''}</div><div class="sub">${esc(n.title)}</div></div><div class="acts"></div>`;
		const go = el('button', 'mini primary', 'Read');
		go.addEventListener('click', () => { markNewsSeen(); location.href = '/magepunknews/'; });
		const dis = el('button', 'mini', 'Dismiss');
		dis.addEventListener('click', () => { markNewsSeen(); setBadge(badgeCount()); renderAlerts(body); });
		$('.acts', r).appendChild(go); $('.acts', r).appendChild(dis);
		body.appendChild(r);
	}
	if (state.waitingOn) {
		const w = el('div', 'row');
		const kindTxt = state.waitingType === 'pokemon' ? 'Pokémon-battle' : 'card-battle';
		w.innerHTML = `<div class="av">⏳</div><div class="meta"><div class="name">Waiting for ${esc(state.waitingOn)}…</div><div class="sub">They'll get your ${kindTxt} challenge. This launches when they accept.</div></div>`;
		body.appendChild(w);
	}
	if (featuredClaimable()) {
		const f = el('div', 'row');
		f.innerHTML = `<div class="av">🃏</div><div class="meta"><div class="name">Free Card of the Week</div><div class="sub">A free legendary is waiting — collect it here.</div></div><div class="acts"></div>`;
		const go = el('button', 'mini primary', 'Collect'); go.addEventListener('click', () => collectFeatured(go));
		$('.acts', f).appendChild(go);
		body.appendChild(f);
		// name the actual card (async) so you know what you're collecting
		featuredCard().then(c => { const sub = $('.sub', f); if (c && sub) sub.innerHTML = `<b>${esc(c.name)}</b> — a free ${esc((c.rarity || 'legendary'))} ${esc(c.cardClass || 'neutral')} card. Collect it here.`; });
	}
	// friends who just went live (go-live alerts): Watch opens their game (site/livewatch.js)
	const golive = goliveAlerts();
	for (const m of golive) {
		const r = el('div', 'row golive');
		const ago = Math.max(0, Math.round((Date.now() - (m.ts || 0)) / 60000));
		r.innerHTML = `<div class="av">🔴</div><div class="meta"><div class="name">${esc(m.from)} went live</div><div class="sub">${esc(String(m.text || '').replace(/^🔴\s*/u, ''))} · ${ago < 1 ? 'just now' : ago + ' min ago'}</div></div><div class="acts"></div>`;
		const href = watchHref({ username: m.from, kind: m.watch && m.watch.kind, matchId: m.watch && m.watch.matchId });
		if (href) { const go = el('a', 'mini primary', '👁 Watch'); go.href = href; go.setAttribute('data-golive-watch', m.from); $('.acts', r).appendChild(go); }
		body.appendChild(r);
	}
	if (golive.length) { markGoliveSeen(); setBadge(badgeCount()); }
	if (!state.challenges.length && !state.waitingOn && !featuredClaimable()) {
		if (golive.length) return;
		body.appendChild(el('div', 'ib-empty', 'No challenges right now.<br>Challenge a friend from the Friends tab.'));
		return;
	}
	for (const c of state.challenges) {
		const kind = c.type === 'card' ? 'a card battle' : c.type === 'trade' ? 'a trade' : 'a Pokémon battle';
		const glyph = c.type === 'card' ? '🃏' : c.type === 'trade' ? '🤝' : '⚔️';
		const row = el('div', 'row');
		row.innerHTML = `<div class="av">${glyph}</div>
			<div class="meta"><div class="name">${esc(c.from)}</div><div class="sub">challenges you to ${kind}</div></div>
			<div class="acts"></div>`;
		const acts = $('.acts', row);
		if (c.type === 'card') {
			const accept = el('button', 'mini primary', 'Accept'); accept.addEventListener('click', () => acceptCard(c.from)); acts.appendChild(accept);
		} else if (c.type === 'pokemon') {
			const accept = el('button', 'mini primary', 'Accept'); accept.addEventListener('click', () => acceptPokemon(c.from)); acts.appendChild(accept);
		} else {
			const go = el('button', 'mini primary', 'Open in Overworld'); go.addEventListener('click', () => { location.href = '/overworld/?mp=1'; }); acts.appendChild(go);
		}
		const dec = el('button', 'mini danger', 'Decline'); dec.addEventListener('click', () => declineChallenge(c.from)); acts.appendChild(dec);
		body.appendChild(row);
	}
}

// add a friend from the inbox (no Overworld needed). One input takes either a
// username or a 6-letter friend code; we try the likely reading first and fall
// back to the other so a 6-letter username still resolves.
async function addFriend(raw) {
	const v = (raw || '').trim();
	if (!v) return;
	const looksCode = /^[A-Za-z]{6}$/.test(v);
	const attempts = looksCode ? [{ code: v }, { username: v }] : [{ username: v }, { code: v }];
	for (const payload of attempts) {
		let r;
		try { r = await MP.call('add-friend', payload); } catch { continue; }
		if (r && !r.error) {
			toast('Added ' + (r.added || v) + '!');
			state.myFriendCode = MP.cachedState()?.friendCode || state.myFriendCode;
			await refreshData();
			if (state.view === 'friends' && $('#mp-inbox')?.classList.contains('open')) renderBody();
			return;
		}
	}
	toast('No player found with that username or code.');
}

// ----- Friends -----
// A friend's live activity is read from their presence `status` (set by the
// Overworld heartbeat / the card client's publish-cardstate):
//   battling:<matchId> → in a Pokémon battle (spectate via the Overworld)
//   card:<mode>        → in a card duel / run (spectate on the Battlecards page)
//   factory:<label>    → a Battle Frontier run (spectate in the Overworld)
//   micatro:<label>    → a Micatro run (spectate on /micatro/); routing: site/livewatch.js
//   scoundrel:<label>  → a Scoundrel run (spectate on /scoundrel/?spectate=)
//   pears:<label>      → a Pair of Pears run (spectate on /pairofpears/?spectate=)
//   pokespire:<label>  → a Pokespire run (spectate on /pokespire/?spectate=)
//   pocket:<label>     → a Pocket Enhanced match (spectate on /pocketenhanced/?spectate=)
//   poketactica:<label> → a Poketactica battle (spectate on /poketactica/?spectate=)
//   rpets:<label>      → a Rainbow Pets match (spectate on /rainbowpets/?spectate=)
//   descent:<label>    → a Descent run (spectate on /descent/?spectate=)
//   flatlands:<label>  → a Flatlands world (spectate on /flatlands/?spectate=)
//   micasurvivor:run   → a MicaSurvivor run (watch on /micasurvivor/?watch=; the server's `friends` sets it from the run beacon)
const CARD_MODE_LABEL = { dungeon: 'a Dungeon run', pvp: 'a card duel', battle: 'a card battle', heist: 'a Heist run', tombs: 'a Tombs run', duels: 'a Duels run', arena: 'an Arena run', lorequest: 'a Lorequest run', middleearth: 'a Middle-earth run', swordcoast: 'a Sword Coast run', finalfantasy: 'a Final Fantasy run', multiverse: 'a Multiverse run', async: 'a mail duel' };
function friendActivity(f) {
	const st = f.status || '';
	if (st.startsWith('battling:')) return { live: true, kind: 'pokemon', matchId: st.slice('battling:'.length), label: 'in a Pokémon battle' };
	if (st.startsWith('card:')) {
		const m = st.slice('card:'.length);
		const base = 'in ' + (CARD_MODE_LABEL[m] || 'a card game');
		// the publisher's region carries run progress ("Fight 3/8", "5W / 2L", boss · Lv N); skip the generic ones
		const detail = f.region && !/^card (battle|duel)$/i.test(f.region) ? ' · ' + f.region : '';
		return { live: true, kind: 'card', label: base + detail };
	}
	if (st.startsWith('factory:')) return { live: true, kind: 'factory', label: 'in the ' + (f.region || st.slice('factory:'.length) || 'Battle Frontier') };
	if (st.startsWith('micatro:')) return { live: true, kind: 'micatro', label: micatroActivityLabel(f.region || st.slice('micatro:'.length)) };
	// Micatro Multiplayer: a match is watched like a run; a lobby with a free seat gets JOIN (site/livewatch.js joinHref)
	if (st.startsWith('micatropvp:match:')) return { live: true, kind: 'micatro', label: 'in a Micatro PvP match' + (f.region ? ' · ' + f.region : '') };
	if (/^micatropvp:lobby:[A-Z0-9]{5}$/.test(st)) return { live: false, kind: 'micatro-lobby', joinable: true, label: 'In a Micatro lobby' };
	if (st.startsWith('micatropvp:full:')) return { live: false, kind: null, label: 'In a Micatro lobby' };
	if (st === 'micasurvivor:run') return { live: true, kind: 'micasurvivor', label: 'in a MicaSurvivor run' + (f.region && !/^micasurvivor$/i.test(f.region) ? ' · ' + f.region : '') };
	if (st.startsWith('scoundrel:')) return { live: true, kind: 'scoundrel', label: scoundrelActivityLabel(f.region || st.slice('scoundrel:'.length)) };
	if (st.startsWith('pears:')) return { live: true, kind: 'pears', label: pearsActivityLabel(f.region || st.slice('pears:'.length)) };
	if (st.startsWith('pokespire:')) return { live: true, kind: 'pokespire', label: pokespireActivityLabel(f.region || st.slice('pokespire:'.length)) };
	if (st.startsWith('pocket:')) return { live: true, kind: 'pocket', label: pocketActivityLabel(f.region || st.slice('pocket:'.length)) };
	if (st.startsWith('pokechess:')) return { live: true, kind: 'pokechess', label: pokechessActivityLabel(f.region || st.slice('pokechess:'.length)) };
	if (st.startsWith('poketactica:')) return { live: true, kind: 'poketactica', label: poketacticaActivityLabel(f.region || st.slice('poketactica:'.length)) };
	if (st.startsWith('rpets:')) return { live: true, kind: 'rpets', label: rpetsActivityLabel(f.region || st.slice('rpets:'.length)) };
	if (st.startsWith('shadowcircuit:')) return { live: true, kind: 'shadowcircuit', label: shadowcircuitActivityLabel(f.region || st.slice('shadowcircuit:'.length)) };
	if (st.startsWith('deepvein:')) return { live: true, kind: 'deepvein', label: deepveinActivityLabel(f.region || st.slice('deepvein:'.length)) };
	if (st.startsWith('bubblebop:')) return { live: true, kind: 'bubblebop', label: bubblebopActivityLabel(f.region || st.slice('bubblebop:'.length)) };
	if (st.startsWith('loaded:')) return { live: true, kind: 'loaded', label: loadedActivityLabel(f.region || st.slice('loaded:'.length)) };
	if (st.startsWith('inkwell:')) return { live: true, kind: 'inkwell', label: inkwellActivityLabel(f.region || st.slice('inkwell:'.length)) };
	if (st.startsWith('marblefall:')) return { live: true, kind: 'marblefall', label: marblefallActivityLabel(f.region || st.slice('marblefall:'.length)) };
	if (st.startsWith('geekchess:')) return { live: true, kind: 'geekchess', label: geekchessActivityLabel(f.region || st.slice('geekchess:'.length)) };
	if (st.startsWith('descent:')) return { live: true, kind: 'descent', label: descentActivityLabel(f.region || st.slice('descent:'.length)) };
	if (st.startsWith('flatlands:')) return { live: true, kind: 'flatlands', label: flatlandsActivityLabel(f.region || st.slice('flatlands:'.length)) };
	if (st.startsWith('b333ps:')) return { live: true, kind: 'b333ps', label: b333psActivityLabel(f.region || st.slice('b333ps:'.length)) };
	// exploring the overworld: watchable, followed live (/overworld/?follow=<user>, site/livewatch.js)
	if (st.startsWith('visiting:') || (st === 'roaming' && isOnline(f))) return { live: true, kind: 'world', label: 'exploring' + (f.region ? ' · ' + f.region : '') };
	return { live: false, kind: null, label: isOnline(f) ? 'online' : 'offline' };
}
// route to the right spectator view for a live friend
function watchFriend(f) {
	const act = friendActivity(f);
	const href = act.kind ? watchHref({ username: f.username, kind: act.kind, matchId: act.matchId }) : null; // site/livewatch.js
	if (href) location.href = href;
	else if (act.kind === 'pokemon') toast('Their battle just ended.');
	else toast(f.username + ' isn\'t in a battle right now.');
}
// While the Friends tab is open, re-poll presence so a friend going live (or a
// battle ending) shows up without reopening the panel. Only re-renders when a
// status/online bit actually flips, so the list doesn't churn under the cursor.
function friendsSig() { return state.friends.map(f => `${f.username}:${f.status || ''}:${isOnline(f) ? 1 : 0}`).join('|'); }
function ensureFriendsAuto() {
	if (state.friendsTicker) return;
	state._friendsSig = friendsSig();
	state.friendsTicker = setInterval(friendsAutoTick, 8000);
}
async function friendsAutoTick() {
	// bail (and stop) if we've navigated away or closed the inbox
	if (state.view !== 'friends' || state.thread || !$('#mp-inbox')?.classList.contains('open')) { clearInterval(state.friendsTicker); state.friendsTicker = null; return; }
	let fr;
	try { fr = await MP.call('friends'); } catch { return; }
	state.friends = (fr.friends || []).map(f => typeof f === 'string' ? { username: f } : f);
	if (fr.friendCode) state.myFriendCode = fr.friendCode;
	if (!state.friends.some(f => 'online' in f)) {
		try { const pr = await MP.call('presence', { who: state.friends.map(f => f.username) }); state.presence = pr.presence || pr.online || {}; } catch {}
	}
	const sig = friendsSig();
	if (sig === state._friendsSig) return; // nothing changed → leave the DOM alone
	state._friendsSig = sig;
	const body = $('#ib-body'); if (body && state.view === 'friends' && !state.thread) renderFriends(body);
}
function renderFriends(body) {
	body.innerHTML = '';
	ensureFriendsAuto();
	// add-a-friend row (works without ever opening the Overworld)
	const add = el('div', 'addf');
	add.innerHTML = `<input type="text" maxlength="24" placeholder="Add by username or friend code" aria-label="Add a friend by username or friend code" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="mini primary">Add</button>`;
	const input = $('input', add), addBtn = $('button', add);
	const submit = () => { const v = input.value.trim(); if (v) { input.value = ''; addFriend(v); } };
	addBtn.addEventListener('click', submit);
	input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
	body.appendChild(add);
	if (state.myFriendCode) {
		const mc = el('div', 'mycode'); mc.innerHTML = `Your friend code: <b>${esc(state.myFriendCode)}</b> — share it so others can add you.`;
		body.appendChild(mc);
	}
	if (!state.friends.length) {
		body.appendChild(el('div', 'ib-empty', 'No friends yet.<br>Add someone above by username or friend code.'));
		return;
	}
	body.appendChild(el('div', 'note', 'Challenge friends to card or Pokémon battles, or Watch one who\'s live. Card duels launch on the spot; Pokémon battles open in the Overworld.'));
	// go-live alerts: "tell me when a friend starts a game I can watch" — every friend, or the 🔔 on each row
	const gl = state.golive || { all: false, friends: [] };
	const allRow = el('label', 'note golive-all');
	allRow.innerHTML = `<input type="checkbox" id="golive-all" ${gl.all ? 'checked' : ''}> 🔔 Tell me when any friend goes live`;
	$('input', allRow).addEventListener('change', e => setGolive({ all: e.target.checked }));
	body.appendChild(allRow);
	// the Watch page: every friend live in any game at once (with TV mode), and your replays from every game
	const wl = el('a', 'note watch-link', '📺 <b>Watch page</b>: everyone live right now, TV mode and your replays →'); wl.href = '/watch/'; wl.id = 'tb-watch-link';
	body.appendChild(wl);
	for (const f of state.friends) {
		const on = isOnline(f);
		const act = friendActivity(f);
		const row = el('div', 'row');
		row.innerHTML = `<div class="av">👤<span class="pres ${on ? 'on' : ''}" title="${on ? 'online' : 'offline'}"></span></div>
			<div class="meta"><div class="name">${esc(f.username)}${act.live ? ' <span class="live">● LIVE</span>' : ''}</div><div class="sub">${esc(act.label)}</div></div>
			<div class="acts"></div>`;
		const acts = $('.acts', row);
		if (act.joinable) {
			// waiting in a Micatro Multiplayer lobby: join their match
			const join = el('button', 'mini primary', '🃏 Join'); join.title = 'Join their Micatro lobby';
			join.addEventListener('click', () => { const href = joinHref(f); if (href) location.href = href; }); acts.appendChild(join);
		} else if (act.live) {
			// mid-match: you can't challenge them, but you can watch
			const watch = el('button', 'mini primary', '👁 Watch'); watch.title = 'Spectate'; watch.addEventListener('click', () => watchFriend(f)); acts.appendChild(watch);
		} else {
			const card = el('button', 'mini', '🃏'); card.title = 'Card battle'; card.addEventListener('click', () => challengeCard(f.username)); acts.appendChild(card);
			const poke = el('button', 'mini', '⚔'); poke.title = 'Pokémon battle'; poke.addEventListener('click', () => challengePokemon(f.username)); acts.appendChild(poke);
		}
		const alertOn = (gl.friends || []).includes(f.username);
		const bell = el('button', 'mini' + (alertOn ? ' primary' : ''), alertOn ? '🔔' : '🔕');
		bell.title = alertOn ? 'Alerting you when ' + f.username + ' goes live (click to stop)' : 'Tell me when ' + f.username + ' goes live';
		bell.setAttribute('aria-pressed', alertOn ? 'true' : 'false'); bell.setAttribute('data-golive', f.username);
		bell.addEventListener('click', () => setGolive({ friend: f.username, on: !alertOn }));
		acts.appendChild(bell);
		const msg = el('button', 'mini', '💬'); msg.title = 'Message'; msg.addEventListener('click', () => openThread(f.username)); acts.appendChild(msg);
		body.appendChild(row);
	}
}

async function setGolive(payload) {
	let r; try { r = await MP.call('golive-set', payload); } catch { r = null; }
	if (!r || r.error) { toast((r && r.error) || 'Could not change the alert.'); return; }
	state.golive = { all: !!r.all, friends: Array.isArray(r.friends) ? r.friends : [] };
	const who = payload.friend;
	toast(payload.all != null ? (r.all ? '🔔 Alerts on for every friend going live.' : 'Go-live alerts off.') : (payload.on ? '🔔 Alert on for ' + who + ' going live.' : 'No more alerts for ' + who + '.'));
	const body = $('#ib-body'); if (body && state.view === 'friends' && !state.thread) renderFriends(body);
}

// ----- Messages (thread list) -----
function renderMessages(body) {
	body.innerHTML = '';
	// group inbox by the other party
	const threads = new Map();
	for (const m of state.inbox) {
		if (isGolive(m)) continue;   // (a go-live alert is shown under Alerts)
		const other = m.from === state.me ? (m.to || '?') : m.from;
		if (!threads.has(other)) threads.set(other, []);
		threads.get(other).push(m);
	}
	// also list all friends so you can start a new thread
	for (const f of state.friends) if (!threads.has(f.username)) threads.set(f.username, []);
	if (!threads.size) { body.appendChild(el('div', 'ib-empty', 'No messages yet.<br>Say hi to a friend from the Friends tab.')); return; }
	for (const [other, msgs] of threads) {
		const last = msgs[msgs.length - 1];
		const unread = msgs.some(m => m.ts > seenTs() && m.from !== state.me);
		const row = el('div', 'row');
		row.style.cursor = 'pointer';
		row.setAttribute('role', 'button');
		row.tabIndex = 0;
		row.setAttribute('aria-label', 'Open conversation with ' + other);
		row.innerHTML = `<div class="av">👤</div>
			<div class="meta"><div class="name">${esc(other)}${unread ? ' <span style="color:var(--green)">•</span>' : ''}</div>
			<div class="sub">${last ? esc((last.from === state.me ? 'You: ' : '') + (last.text || last.emote || '')).slice(0, 46) : 'No messages yet'}</div></div>`;
		row.addEventListener('click', () => openThread(other));
		row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openThread(other); } });
		body.appendChild(row);
	}
}

// ----- a single DM thread -----
// A conversation lives in two inboxes: what the friend sent me is in dm:<me>,
// what I sent is in dm:<other> (the server shows me only my own messages there).
async function loadThread(other) {
	const [mine, theirs] = await Promise.all([
		fetchInbox(state.me).catch(() => ({ messages: [] })),
		MP.call('chat-get', { room: 'dm:' + other }).catch(() => ({ messages: [] })),
	]);
	state.inbox = mine.messages || state.inbox; // keep the badge/preview source fresh
	const incoming = (mine.messages || []).filter(m => m.from === other && !isGolive(m)).map(m => ({ ...m, dir: 'them' }));
	const sent = (theirs.messages || []).filter(m => m.from === state.me).map(m => ({ ...m, dir: 'me' }));
	return [...incoming, ...sent].sort((a, b) => (a.ts || 0) - (b.ts || 0));
}
async function openThread(other) {
	state.thread = other;
	state.threadMsgs = await loadThread(other);
	renderBody(); markSeen(); renderTabs();
}
function renderThread(body, other) {
	body.innerHTML = '';
	const wrap = el('div', 'thread');
	const back = el('button', 'back', '← All messages'); back.addEventListener('click', () => { state.thread = null; state.threadMsgs = null; renderBody(); });
	const msgs = el('div', 'msgs');
	const conv = state.threadMsgs || [];
	if (!conv.length) msgs.appendChild(el('div', 'ib-empty', 'No messages yet. Say hi!'));
	for (const m of conv) msgs.appendChild(el('div', 'bubble ' + (m.dir === 'me' ? 'me' : 'them'), esc(m.text || m.emote || '')));
	const comp = el('div', 'composer');
	comp.innerHTML = `<input type="text" maxlength="140" placeholder="Message ${esc(other)}…"><button>Send</button>`;
	const input = $('input', comp), send = $('button', comp);
	const doSend = async () => {
		const text = input.value.trim(); if (!text) return;
		input.value = '';
		try {
			const r = await MP.call('chat-post', { room: 'dm:' + other, text });   // lands in the friend's DM inbox
			if (!r || r.error) throw new Error(r && r.error);
			(state.threadMsgs = state.threadMsgs || []).push({ from: state.me, text, ts: Date.now(), dir: 'me' }); // optimistic echo
			renderThread(body, other);
		} catch { toast('Could not send.'); }
	};
	send.addEventListener('click', doSend);
	input.addEventListener('keydown', e => { if (e.key === 'Enter') doSend(); });
	wrap.appendChild(back); wrap.appendChild(msgs); wrap.appendChild(comp);
	body.appendChild(wrap);
	msgs.scrollTop = msgs.scrollHeight;
	setTimeout(() => input.focus(), 50);
}

// ---------- deck picker ----------
function pickDeck(title, onPick) {
	const decks = (MP.cachedState()?.decks) || [];
	const dp = $('#mp-deckpick'); const list = $('#dp-list');
	$('#dp-title').textContent = title;
	list.innerHTML = '';
	if (!decks.length) {
		list.innerHTML = `<div class="note" style="color:var(--muted);font-size:.86rem;line-height:1.5">You don't have a battle deck yet.</div>`;
		const b = el('button', 'dk'); b.innerHTML = `<span>🛠️ Build a deck</span><span class="cls">Deck Builder →</span>`;
		b.addEventListener('click', () => { location.href = '/battlecards/deck.html'; });
		list.appendChild(b);
	} else {
		for (const d of decks) {
			const b = el('button', 'dk');
			b.innerHTML = `<span>${esc(d.name || 'Deck')}</span><span class="cls">${esc(d.classId || '')}</span>`;
			b.addEventListener('click', () => { dp.classList.remove('open'); onPick(d); });
			list.appendChild(b);
		}
	}
	dp.classList.add('open');
}

// ---------- Pokémon party snapshot (standalone) ----------
// Rebuild the self-contained party the PvP engine needs — byte-for-byte the same
// shape the Overworld's pvpParty() builds — straight from the team saved in
// localStorage, so a Pokémon challenge can be sent/accepted without opening the
// Overworld. Move power/type/category/acc/priority are enriched from the battle
// move table (the same file the game itself fetches; served cross-origin from the
// offloaded overworld-data project with CORS, so a plain fetch here works).
const POKE_PARTY_KEY = 'magepunk_party_v1';
let _moveTable = null;
async function moveTable() {
	if (_moveTable) return _moveTable;
	try { _moveTable = await fetch('/overworld/data/moves_battle.json').then(r => r.ok ? r.json() : {}); }
	catch { _moveTable = {}; }
	return _moveTable;
}
async function pokeParty() {
	let raw;
	try { raw = localStorage.getItem(POKE_PARTY_KEY); } catch { return null; }
	if (!raw) return null;
	let party;
	try { party = JSON.parse(raw); } catch { return null; }
	if (!Array.isArray(party) || !party.length || !party[0]?.stats) return null;
	const healthy = party.filter(m => m && m.curHP > 0).slice(0, 6);
	if (!healthy.length) return null;
	const moves = await moveTable();
	return healthy.map(m => ({
		speciesId: m.speciesId, name: m.name, level: m.level, types: m.types, sprite: m.sprite,
		stats: { ...m.stats }, maxHP: m.maxHP, curHP: m.curHP, status: m.status || null,
		moves: (m.moves || []).map(mv => {
			const info = moves[mv.id] || {};
			return { id: mv.id, name: mv.name, pp: mv.pp, maxPp: mv.maxPp,
				type: info.type || 'Normal', power: info.power || 0,
				category: info.category || 'Status', acc: info.acc ?? 100, priority: info.priority || 0 };
		}),
	}));
}

// ---------- challenge / accept actions ----------
async function challengeCard(to) {
	// make sure decks are fresh
	try { await MP.freshState(); } catch {}
	pickDeck('Pick a deck to battle with', async (d) => {
		try {
			await MP.call('challenge', { to, battleType: 'card', party: { deck: d.cards, classId: d.classId, commander: d.commander || null, companion: d.companion || null } });
			state.waitingOn = to; state.waitingType = 'card'; state.view = 'alerts'; renderTabs(); renderBody();
			startWaitForAccept();
			toast('Challenge sent to ' + to + '.');
		} catch { toast('Could not send the challenge.'); }
	});
}

// send a Pokémon challenge from anywhere: build the party from the saved team,
// then wait for the accept just like a card duel (it launches in the Overworld).
async function challengePokemon(to) {
	const snap = await pokeParty();
	if (!snap || !snap.length) { toast('Set up a healthy team in the Overworld first.'); return; }
	try {
		await MP.call('challenge', { to, battleType: 'pokemon', party: snap });
		state.waitingOn = to; state.waitingType = 'pokemon'; state.view = 'alerts'; renderTabs(); renderBody();
		startWaitForAccept();
		toast('Pokémon challenge sent to ' + to + '.');
	} catch { toast('Could not send the challenge.'); }
}

function startWaitForAccept() {
	clearInterval(waitTimer);
	const t0 = Date.now();
	waitTimer = setInterval(async () => {
		if (Date.now() - t0 > 60000) { clearInterval(waitTimer); state.waitingOn = null; state.waitingType = null; if ($('#mp-inbox')?.classList.contains('open')) renderBody(); return; }
		try {
			const mm = await MP.call('my-match');
			if (mm && mm.matchId) {
				clearInterval(waitTimer);
				// card duels run on the Battlecards page; Pokémon matches render in the
				// Overworld — pass the id so it enters the battle directly (no rejoin prompt)
				if (mm.type === 'card') location.href = CARD_DUEL(mm.matchId);
				else location.href = '/overworld/?mp=1&battle=' + encodeURIComponent(mm.matchId);
			}
		} catch {}
	}, 2500);
}

// accept an incoming Pokémon challenge standalone: send our saved team, then the
// server mints the match and we open the Overworld straight into it.
async function acceptPokemon(from) {
	const snap = await pokeParty();
	if (!snap || !snap.length) { toast('Set up a healthy team in the Overworld first.'); location.href = '/overworld/?mp=1'; return; }
	try {
		const data = await MP.call('accept-challenge', { from, battleType: 'pokemon', party: snap });
		if (data.error) { toast(data.error); return; }
		location.href = '/overworld/?mp=1&battle=' + encodeURIComponent(data.matchId);
	} catch { toast('Could not accept.'); }
}

async function acceptCard(from) {
	try { await MP.freshState(); } catch {}
	pickDeck('Pick a deck to battle with', async (d) => {
		try {
			const data = await MP.call('accept-challenge', { from, battleType: 'card', party: { deck: d.cards, classId: d.classId, commander: d.commander || null, companion: d.companion || null } });
			if (data.error) { toast(data.error); return; }
			location.href = CARD_DUEL(data.matchId);
		} catch { toast('Could not accept.'); }
	});
}

async function declineChallenge(from) {
	try { await MP.call('decline-challenge', { from }); } catch {}
	state.challenges = state.challenges.filter(c => c.from !== from);
	renderTabs(); renderBody(); poll();
}

// ---------- analytics beacon (cookieless, no PII) ----------
// One page-open hit with a coarse mode label so we can see what people use.
function analyticsLabel() {
	const p = (location.pathname || '/').replace(/\/+$/, '') || '/';
	const q = new URLSearchParams(location.search);
	if (p === '/' || p === '/index.html') return 'home';
	if (p.includes('/battlecards')) {
		if (q.has('cardpvp')) return 'bc:duel';
		if (q.has('aimatch')) return 'bc:ai';
		if (q.has('spectate') || q.has('watch')) return 'bc:spectate';
		for (const m of ['dungeon', 'heist', 'tombs', 'duels', 'arena', 'lorequest', 'middleearth']) if (q.has(m)) return 'bc:' + m;
		if (p.includes('deck')) return 'bc:deck';
		if (p.includes('packs')) return 'bc:packs';
		if (p.includes('viewer')) return 'bc:gallery';
		if (p.includes('start')) return 'bc:start';
		if (q.has('players')) return 'bc:quickmatch';
		return 'bc';
	}
	if (p.includes('/overworld')) return q.has('battle') ? 'ow:battle' : q.has('watch') ? 'ow:spectate' : 'overworld';
	if (p.includes('/micatro')) return q.has('spectate') ? 'micatro:spectate' : 'micatro';
	if (p.includes('/scoundrel')) return q.has('spectate') ? 'scoundrel:spectate' : 'scoundrel';
	if (p.includes('/pairofpears')) return q.has('spectate') ? 'pears:spectate' : 'pears';
	if (p.includes('/pokespire')) return q.has('spectate') ? 'pokespire:spectate' : q.has('replay') ? 'pokespire:replay' : 'pokespire';
	if (p.includes('/rainbowpets')) return q.has('spectate') ? 'rpets:spectate' : q.has('replay') ? 'rpets:replay' : 'rpets';
	if (p.includes('/shadowcircuit')) return q.has('spectate') ? 'shadowcircuit:spectate' : q.has('replay') ? 'shadowcircuit:replay' : 'shadowcircuit';
	if (p.includes('/deepvein')) return q.has('spectate') ? 'deepvein:spectate' : q.has('replay') ? 'deepvein:replay' : 'deepvein';
	if (p.includes('/bubblebop')) return q.has('spectate') ? 'bubblebop:spectate' : q.has('replay') ? 'bubblebop:replay' : 'bubblebop';
	if (p.includes('/loaded')) return q.has('spectate') ? 'loaded:spectate' : q.has('replay') ? 'loaded:replay' : 'loaded';
	if (p.includes('/inkwell')) return q.has('spectate') ? 'inkwell:spectate' : q.has('replay') ? 'inkwell:replay' : 'inkwell';
	if (p.includes('/marblefall')) return q.has('spectate') ? 'marblefall:spectate' : q.has('replay') ? 'marblefall:replay' : 'marblefall';
	if (p.includes('/geekchess')) return q.has('spectate') ? 'geekchess:spectate' : q.has('replay') ? 'geekchess:replay' : 'geekchess';
	if (p.includes('/descent')) return q.has('spectate') ? 'descent:spectate' : q.has('replay') ? 'descent:replay' : 'descent';
	if (p.includes('/flatlands')) return q.has('spectate') ? 'flatlands:spectate' : 'flatlands';
	if (p.includes('/b333ps')) return q.has('spectate') ? 'b333ps:spectate' : 'b333ps';
	if (p.includes('/pocketenhanced')) return q.has('spectate') ? 'pocket:spectate' : 'pocket';
	if (p.includes('/poketactica')) return q.has('spectate') ? 'poketactica:spectate' : q.has('replay') ? 'poketactica:replay' : 'poketactica';
	if (p.includes('/collection')) return 'collection';
	if (p.includes('/designwiki')) return 'wiki';
	if (p.includes('/learn')) return 'learn';
	if (p.includes('news')) return 'news';
	if (p.includes('/profile')) return 'profile';
	return p.split('/').filter(Boolean)[0] || 'other';
}
function sendHit() {
	try {
		const body = JSON.stringify({ action: 'hit', ev: analyticsLabel() });
		if (navigator.sendBeacon) navigator.sendBeacon('/api/mp', new Blob([body], { type: 'application/json' }));
		else fetch('/api/mp', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
	} catch {}
}

// ---------- error beacon (uncaught crashes → backend; deduped, throttled, no PII) ----------
// So a crash for a real player surfaces at /errors.html instead of dying silently
// in their console. Deduped within the session and hard-capped so an error loop
// can never flood; message/location/browser only — no accounts, cookies, or IPs.
const _errSeen = new Set(); let _errSent = 0;
function reportErr(msg, where) {
	if (_errSent >= 12) return;
	const k = (msg || '') + '|' + (where || '');
	if (_errSeen.has(k)) return;
	_errSeen.add(k); _errSent++;
	try {
		const body = JSON.stringify({ action: 'err', msg: String(msg == null ? '' : msg).slice(0, 300), where: String(where || '').slice(0, 200), page: location.pathname, ua: navigator.userAgent.slice(0, 120) });
		if (navigator.sendBeacon) navigator.sendBeacon('/api/mp', new Blob([body], { type: 'application/json' }));
		else fetch('/api/mp', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
	} catch {}
}
// expose the deduped/capped beacon so other modules (e.g. the duel engine's
// desync check) can report a handled anomaly through the same throttle
if (typeof window !== 'undefined') window.reportErr = reportErr;
addEventListener('error', e => { if (e && (e.message || e.filename)) reportErr(e.message || 'error', (e.filename || '') + (e.lineno ? ':' + e.lineno : '')); });
addEventListener('unhandledrejection', e => { const r = e && e.reason; const w = r && r.stack ? String(r.stack).split('\n').slice(1, 2).join('').trim() : 'unhandledrejection'; reportErr((r && (r.message || r)) || 'unhandledrejection', w); });

// ---------- boot ----------
function start() {
	if (NO_BAR) { sendHit(); return; }
	buildBar();
	sendHit(); // count this page open (fires for logged-out visitors too)
	if (!MP.hasToken()) return;
	poll();
	schedulePoll();
	document.addEventListener('visibilitychange', () => { if (!document.hidden) { poll(); schedulePoll(); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();

export { openInbox };
