// The table: HUD sidebar, card areas, state overlays (blind select, cash out,
// shop, booster packs) and the status popups. Renders ONLY from a view-model
// (engine/view.js toView()) plus the UI event stream fed by the Player — never
// from the engine's G — so a spectator draws exactly what the runner sees.
import { CardSprite, modAtlasesOf } from './cardsprite.js';
import { cellEl, drawCell, drawModCell, CENTERS, CARDS, BLINDS, TAGS, STAKES, LOC, onModAtlas, MODREG, modType, cssColour, isConsumableSet } from './assets.js';
import { backgroundFor } from './gl.js';
import { markup, fmt, esc, titleHtml, isPlayingDesc, describePlaying, describeCenterFallback, BADGE_COL } from './markup.js';
import { isNumeric, isBig } from '../engine/bignum.js';
import { sound } from './sound.js';
import { first as modFirst, all as modAll, hasModUI } from './modui.js';
import { onSkins } from './skins.js';
import { onWinStickers, winStickerInfo, STICKER_TEXT } from './stickers.js';
import { stickDeckCanvas } from './decksticker.js';
import { liveCard } from './screens.js';
import { renderPvpHud, nemesisPanel, nemesisChoice } from './pvphud.js';

// 'scry': Pokermon's scry view (view.areas.scry, the next cards to be drawn), shown face up above the deck.
const VISIBLE = ['hand', 'play', 'jokers', 'consumeables', 'shop_jokers', 'shop_vouchers', 'shop_booster', 'pack_cards', 'scry'];
const PACK_STATES = ['TAROT_PACK', 'PLANET_PACK', 'SPECTRAL_PACK', 'STANDARD_PACK', 'BUFFOON_PACK', 'MOD_PACK', 'MOD_PACK_HAND'];
// packs that show (and target) your hand: Arcana, Spectral and draw_hand mod packs
const HAND_PACK_STATES = ['TAROT_PACK', 'SPECTRAL_PACK', 'MOD_PACK_HAND'];
const HAND_STATES = ['SELECTING_HAND', 'HAND_PLAYED', 'DRAW_TO_HAND', 'NEW_ROUND', 'PLAY_TAROT'];
// the button-hint bar (controller) sits under the controls: keep room for it
const HINT_RESERVE = 46, HINT_RESERVE_P = 54;
const FAN = { landscape: { rot: 0.1, droop: 16 }, portrait: { rot: 0.07, droop: 10 } };
// Portrait geometry (design px). The shop panel opens under the jokers row and holds two card rows
// (shop jokers; voucher + boosters) with their Buy / Open buttons under them, so the portrait canvas
// must be at least tall enough for that — a squat phone screen (Safari's toolbars showing) used to
// lay the voucher / booster row and its Open button out below the canvas, off the screen.
const P_CW = 112, P_CH = Math.round(P_CW * 95 / 71), P_JOKERS_Y = 476;
const SHOP_P = { row1: 120, rowGap: 120, below: 84 }; // first row's top, gap between rows, room under the last row (buttons)
const P_OVERLAY_Y = P_JOKERS_Y + P_CH + 12 + 50;
const P_MIN_H = P_OVERLAY_Y + SHOP_P.row1 + P_CH + SHOP_P.rowGap + P_CH + SHOP_P.below + 10;
const P_MAX_H = 1700;
// The visible part of the window, in CSS px. innerWidth/innerHeight can include what the browser's
// own UI covers (iOS Safari's bottom toolbar — iOS 26's floats over the page), and with
// viewport-fit=cover the notch / home indicator overlap the page too: fit the table into
// visualViewport (when not pinch-zoomed or typing on the on-screen keyboard) minus the safe-area insets.
let insetProbe = null;
function safeInsets() {
  try {
    if (!insetProbe) {
      insetProbe = document.createElement('div');
      insetProbe.setAttribute('aria-hidden', 'true');
      insetProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;'
        + 'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
      document.body.appendChild(insetProbe);
    }
    const cs = getComputedStyle(insetProbe), n = (v) => Math.max(0, parseFloat(v) || 0);
    return { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) };
  } catch (e) { return { t: 0, r: 0, b: 0, l: 0 }; }
}
const typing = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || a.isContentEditable || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|color|file)$/i.test(a.type))); };
export function visibleBox() {
  let w = innerWidth, h = innerHeight;
  const vv = window.visualViewport;
  if (vv && Math.abs((vv.scale || 1) - 1) < 0.01 && !typing()) {
    if (vv.width > 50) w = Math.min(w, Math.round(vv.width));
    if (vv.height > 50) h = Math.min(h, Math.round(vv.height));
  }
  const s = safeInsets();
  return { x: s.l, y: s.t, w: Math.max(100, w - s.l - s.r), h: Math.max(100, h - s.t - s.b) };
}
const plainText = (l) => String(l || '').replace(/\{[^}]*\}/g, '');
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const STATUS_COL = { chips: '#009dff', mult: '#fe5f55', h_mult: '#fe5f55', x_mult: '#fe5f55', h_x_mult: '#fe5f55', dollars: '#f3b958', debuff: '#fe5f55', swap: '#8867a5' };
const NAMED_COL = { red: '#fe5f55', mult: '#fe5f55', blue: '#009dff', chips: '#009dff', green: '#4bc292', money: '#f3b958', gold: '#eac058', attention: '#ff9a00', filter: '#ff9a00', purple: '#8867a5', tarot: '#a782d1', planet: '#13afce', spectral: '#4584fa', secondary_set: '#4f6367', black: '#374244', white: '#ffffff', edition: '#4ca893', dark_edition: '#5a4fcf' };

export class Board {
  constructor(stage, bg, opts = {}) {
    this.stage = stage;
    this.bg = bg;
    this.opts = opts;
    this.readOnly = !!opts.readOnly;
    this.sprites = new Map();
    this.data = new Map();
    this.pending = new Map();
    this.areas = Object.fromEntries(VISIBLE.map((k) => [k, []]));
    // Mod card areas (view.mod_areas: [{key, label, limit, buttons}]; e.g. Reverie's Cine slots), drawn as extra rows.
    this.modAreas = [];
    this.modLbls = new Map();
    this.raised = new Set();
    this.sel = null;
    // The joker a consumable acts on (Balatro's G.jokers.highlighted): it stays picked while you
    // choose a consumable or a pack card, and Use sends it (joker_targets) — Pokermon's evolution
    // stones, Energy, Berry Juice, TM machine (a tester couldn't Dawn-Stone Charcadet from a pack).
    this.jsel = null;
    this.view = null;
    this.backKey = 'b_red';
    this.now = performance.now() / 1000;
    this.locked = false;
    this.speed = 1;
    this.hud = { dollars: 0, hands: 0, discards: 0, chips: 0, ante: 1, round: 0, hand: { name: '', level: '', chips: 0, mult: 0 } };
    this.shownScore = 0;
    this.build();
    this.resize();
    addEventListener('resize', () => this.resize());
    // Safari's toolbars showing / hiding (and the keyboard closing) change only the VISUAL viewport
    const refit = () => { const b = visibleBox(); if (b.x + ',' + b.y + ',' + b.w + ',' + b.h !== this.boxKey) this.resize(); };
    if (window.visualViewport) window.visualViewport.addEventListener('resize', refit);
    addEventListener('focusout', () => setTimeout(refit, 50));
    // a mod atlas arrived (or failed): recompose the cards drawn from it
    onModAtlas((name) => this.refreshModArt(name));
    // a deck skin was chosen (or its art arrived): recompose the playing cards
    onSkins(() => { for (const s of this.sprites.values()) if (s.d && s.d.front) { s.vkey = ''; s.setData(s.d); } });
    // a joker earned a win sticker (or the option changed): recompose the jokers
    onWinStickers(() => { for (const s of this.sprites.values()) if (s.d && !s.d.front) { s.vkey = ''; s.setData(s.d); } });
    onWinStickers(() => this.renderDeckStack()); // (the deck pile's sticker)
    // (the next frame is asked for first: an exception in one frame must not stop the table for the rest of the run)
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------ DOM skeleton
  build() {
    const st = this.stage;
    st.innerHTML = '';
    this.hudEl = h('div', 'hud');
    this.hudEl.innerHTML = `
      <div class="hud-blind">
        <div class="hb-title"><span class="hb-name">Choose your next Blind</span></div>
        <div class="hb-body">
          <div class="hb-chip"></div>
          <div class="hb-info">
            <div class="hb-req-l">Score at least</div>
            <div class="hb-req"><span class="chip-ico"></span><span class="hb-target">0</span></div>
            <div class="hb-reward">Reward: <span class="money"></span></div>
          </div>
        </div>
        <div class="hb-desc"></div>
        <button type="button" class="hb-page" data-pad hidden></button>
      </div>
      <div class="hud-score"><div class="hs-l">Round<br>score</div><div class="hs-v"><span class="chip-ico"></span><span class="hs-num">0</span></div></div>
      <div class="hud-hand">
        <div class="hh-name"><span class="hh-hand">&nbsp;</span><span class="hh-lvl"></span></div>
        <div class="hh-cxm"><div class="hh-chips">0</div><div class="hh-x">X</div><div class="hh-mult">0</div></div>
      </div>
      <div class="hud-stats">
        <div class="hs-btns"><button class="btn red b-runinfo" type="button">Run<br>Info</button><button class="btn orange b-options" type="button">Options</button></div>
        <div class="hs-grid">
          <div class="stat s-hands"><div class="stat-l">Hands</div><div class="stat-v blue">0</div></div>
          <div class="stat s-discards"><div class="stat-l">Discards</div><div class="stat-v red">0</div></div>
          <div class="stat s-dollars wide"><div class="stat-v money">$0</div></div>
          <div class="stat s-ante"><div class="stat-l">Ante</div><div class="stat-v orange"><span class="ante-n">1</span><small>/<span class="ante-w">8</span></small></div></div>
          <div class="stat s-round"><div class="stat-l">Round</div><div class="stat-v orange">0</div></div>
        </div>
      </div>
      <div class="hud-tags"></div>
      <div class="hud-rbadges" aria-live="polite"></div>`;
    st.appendChild(this.hudEl);
    const $ = (s) => this.hudEl.querySelector(s);
    this.H = {
      blind: $('.hud-blind'), bName: $('.hb-name'), bChip: $('.hb-chip'), bTarget: $('.hb-target'), bReward: $('.hb-reward .money'),
      bDesc: $('.hb-desc'), bInfo: $('.hb-info'), bReqL: $('.hb-req-l'), score: $('.hs-num'), scoreChip: $('.hud-score .chip-ico'), hand: $('.hh-hand'), lvl: $('.hh-lvl'), chips: $('.hh-chips'), mult: $('.hh-mult'),
      hands: $('.s-hands .stat-v'), discards: $('.s-discards .stat-v'), dollars: $('.s-dollars .stat-v'), ante: $('.ante-n'), anteW: $('.ante-w'),
      round: $('.s-round .stat-v'), tags: $('.hud-tags'), handBox: $('.hud-hand'), rbadges: $('.hud-rbadges'), page: $('.hb-page'),
    };
    // the round's Page (Pages): a badge under the blind; hover / tap / pad confirm shows its text
    this.H.page.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.view && this.view.page) this.showPageTip(this.view.page, this.H.page); });
    this.H.page.addEventListener('pointerleave', () => this.hideTip());
    this.H.page.addEventListener('click', (e) => { e.stopPropagation(); if (this.view && this.view.page) { if (this.tipFor === 'page') this.hideTip(); else this.showPageTip(this.view.page, this.H.page); } });
    $('.b-runinfo').addEventListener('click', () => { sound.play('button'); this.opts.onMenu && this.opts.onMenu('runinfo'); });
    $('.b-options').addEventListener('click', () => { sound.play('button'); this.opts.onMenu && this.opts.onMenu('options'); });
    this.H.blind.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && this.view && this.view.blind) this.showBlindTip(this.view.blind, this.H.blind); });
    this.H.blind.addEventListener('pointerleave', () => this.hideTip());

    this.areaLabels = h('div', 'area-labels');
    this.lblJokers = h('div', 'area-lbl'); this.lblCons = h('div', 'area-lbl');
    this.lblHand = h('div', 'area-lbl hand-lbl');
    this.areaBoxJ = h('div', 'area-box'); this.areaBoxC = h('div', 'area-box');
    this.areaLabels.append(this.areaBoxJ, this.areaBoxC, this.lblJokers, this.lblCons, this.lblHand);
    st.appendChild(this.areaLabels);

    this.overlay = h('div', 'overlay'); st.appendChild(this.overlay);
    this.layer = h('div', 'cards-layer'); st.appendChild(this.layer);

    this.deckEl = h('div', 'deck-pile');
    this.deckEl.innerHTML = '<div class="deck-stack"></div><div class="deck-count">52/52</div>';
    this.deckEl.addEventListener('click', () => { sound.play('button'); this.opts.onMenu && this.opts.onMenu('deck'); });
    st.appendChild(this.deckEl);

    this.controls = h('div', 'controls');
    this.controls.innerHTML = `
      <button class="btn blue big b-play" type="button">Play Hand</button>
      <div class="sortbox"><div class="sort-l">Sort Hand</div><div class="sort-b"><button class="btn orange b-rank" type="button">Rank</button><button class="btn orange b-suit" type="button">Suit</button></div></div>
      <button class="btn red big b-discard" type="button">Discard</button>`;
    st.appendChild(this.controls);
    this.C = { play: this.controls.querySelector('.b-play'), discard: this.controls.querySelector('.b-discard'), rank: this.controls.querySelector('.b-rank'), suit: this.controls.querySelector('.b-suit') };
    // Mod buttons beside Play / Discard (view.mod_buttons with where 'hand'; e.g. BETMMA's Flip)
    this.modBtns = h('div', 'mod-btns'); this.modBtns.style.display = 'flex'; this.modBtns.style.gap = '12px';
    this.controls.appendChild(this.modBtns);
    this.C.play.addEventListener('click', () => this.act({ type: 'play' }, 'button'));
    this.C.discard.addEventListener('click', () => this.act({ type: 'discard' }, 'button'));
    this.C.rank.addEventListener('click', () => this.act({ type: 'sort_hand', by: 'rank' }, 'cardSlide1'));
    this.C.suit.addEventListener('click', () => this.act({ type: 'sort_hand', by: 'suit' }, 'cardSlide1'));

    this.popLayer = h('div', 'pop-layer'); st.appendChild(this.popLayer);
    this.attention = h('div', 'attention'); st.appendChild(this.attention);
    this.tip = h('div', 'tip'); this.tip.style.display = 'none'; st.appendChild(this.tip);
    this.toastEl = h('div', 'toast'); st.appendChild(this.toastEl);
    this.rbToastEl = h('div', 'rb-toast'); st.appendChild(this.rbToastEl); // (a Nuzlocke / Monotype break)
    this.banner = h('div', 'banner'); this.banner.style.display = 'none'; st.appendChild(this.banner);

    // deck stack visuals
    this.renderDeckStack();

    // pointer handling for cards
    this.layer.addEventListener('pointerdown', (e) => this.onDown(e));
    // a mod's card context action (ui/modui.js cardContext — Pokermon: right-click / double-click opens the Pokédex)
    const ctxCard = (e) => {
      const el = e.target.closest('.card');
      if (!el || e.target.closest('.card-btns') || !hasModUI()) return;
      const id = +el.dataset.id, d = this.data.get(id) || (this.sprites.get(id) || {}).d;
      if (d && d.facing !== 'back' && modFirst('cardContext', d, this.uiApi())) { e.preventDefault(); this.hideTip(); }
    };
    this.layer.addEventListener('contextmenu', ctxCard);
    // Desktop: a right-click anywhere on the board lets go of every chosen card (the hand's picks and the picked
    // joker / consumable) and keeps the browser's menu away — unless a mod's card action took it just above
    // (ctxCard: Pokermon's Pokédex). Only a MOUSE right-click: a touch long-press (Android fires contextmenu
    // for it) stays the card's tooltip, and iOS never fires one.
    let lastDownType = 'mouse';
    addEventListener('pointerdown', (e) => { lastDownType = e.pointerType || 'mouse'; }, true);
    this.stage.addEventListener('contextmenu', (e) => {
      if (e.defaultPrevented || this.readOnly) return;
      if ((e.pointerType || lastDownType) !== 'mouse') return;
      if (e.target.closest && e.target.closest('.modal-layer, input, textarea, a, .tip')) return;
      e.preventDefault();
      this.clearSelection();
    });
    this.layer.addEventListener('dblclick', ctxCard);
    // iPhone: a quick second tap on a card zoomed the page into it (a tester's cousin). Cards keep
    // touch-action:none for dragging, which Safari doesn't take as "no double-tap zoom", so cancel the
    // second tap of a quick double tap on a card. Card selection runs on pointer events (unaffected);
    // the cancelled tap's dblclick is replaced by calling the card's double-tap action directly.
    let lastCardTap = 0;
    this.layer.addEventListener('touchend', (e) => {
      if (!e.target.closest('.card') || e.target.closest('.card-btns')) { lastCardTap = 0; return; }
      const now = performance.now();
      if (now - lastCardTap < 350) { e.preventDefault(); lastCardTap = 0; ctxCard(e); } else lastCardTap = now;
    }, { passive: false });
    addEventListener('pointermove', (e) => this.onMove(e));
    addEventListener('pointerup', (e) => this.onUp(e));
    addEventListener('pointercancel', (e) => this.onUp(e, true));
    this.stage.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.card') && !e.target.closest('.card-btns') && !e.target.closest('.tip')) { if (this.sel != null || this.jsel != null) { const prev = this.sel; this.sel = null; this.jsel = null; this.syncSel(prev); this.refreshSelection(); } this.hideTip(); }
    });
  }

  renderDeckStack() {
    const st = this.deckEl.querySelector('.deck-stack');
    st.innerHTML = '';
    const back = CENTERS[this.backKey] || CENTERS.b_red;
    // (a mod deck — Multiplayer's, a mod's — draws its own atlas cell; redrawn when that art arrives)
    const modCell = () => {
      const c = document.createElement('canvas');
      c.width = 142; c.height = 190; c.className = 'deck-card';
      if (!drawModCell(c.getContext('2d'), back.atlas, back.pos, 0, 0, 142, 190)) {
        drawCell(c.getContext('2d'), 'centers', CENTERS.b_red.pos, 0, 0, 142, 190);
        if (!this._deckArtWait) { this._deckArtWait = true; const off = onModAtlas((n) => { if (n === back.atlas) { off(); this._deckArtWait = false; this.renderDeckStack(); } }); }
      }
      return c;
    };
    for (let i = 0; i < 4; i++) {
      const c = back.mod && back.atlas ? modCell() : cellEl('centers', back.pos, 'deck-card');
      c.style.transform = `translate(${-i * 3}px,${-i * 3}px)`;
      st.appendChild(c);
    }
    // the top card wears the deck's win sticker (while Options > "Stake stickers" is on, like the jokers')
    if (this.backKey && st.lastChild) stickDeckCanvas(st.lastChild, this.backKey, false);
  }

  // ----------------------------------------------------------------- layout
  resize() {
    const box = visibleBox(), vw = box.w, vh = box.h;
    this.boxKey = box.x + ',' + box.y + ',' + box.w + ',' + box.h;
    document.documentElement.style.setProperty('--mic-vis-h', (box.y + box.h) + 'px'); // (CSS outside the stage: the chat bubble)
    const portrait = vw < vh * 0.95;
    this.mode = portrait ? 'portrait' : 'landscape';
    let W, H;
    if (portrait) { W = 720; H = Math.max(P_MIN_H, Math.min(P_MAX_H, Math.round(720 * vh / vw))); }
    else { H = 900; W = Math.max(1360, Math.min(2100, Math.round(900 * vw / vh))); }
    this.W = W; this.SH = H;
    this.scale = Math.min(vw / W, vh / H);
    const st = this.stage;
    st.className = this.mode + (this.view ? '' : ' no-run');
    st.style.width = W + 'px'; st.style.height = H + 'px';
    st.style.left = Math.round(box.x + (vw - W * this.scale) / 2) + 'px';
    st.style.top = Math.round(box.y + (vh - H * this.scale) / 2) + 'px';
    st.style.transform = `scale(${this.scale})`;
    this.cw = portrait ? P_CW : 128;
    this.ch = Math.round(this.cw * 95 / 71);
    st.style.setProperty('--cw', this.cw + 'px');
    st.style.setProperty('--ch', this.ch + 'px');
    this.lowFx = vw * vh < 500000;
    this.computeRegions();
    if (this.view) this.renderOverlay();
    this.layout();
  }
  computeRegions() {
    const W = this.W, H = this.SH, R = {};
    // (opts.rowScale: the jokers and card slots drawn smaller, for a game whose table needs the room: Bubblebop's board)
    const rs = this.rowScale(), rh = Math.round(this.ch * rs);
    if (this.mode === 'landscape') {
      const X0 = 420, X1 = W - 16;
      const topY = 74;
      const jw = Math.round((X1 - X0) * 0.67);
      R.jokers = { x: X0, y: topY, w: jw, h: rh + 16 };
      R.consumeables = { x: X0 + jw + 24, y: topY, w: X1 - X0 - jw - 24, h: rh + 16 };
      // bottom-up: [hint-bar reserve] controls, hand counter, hand (+ fan droop) — never overlapping
      R.controls = { x: X0 + 20, y: H - 92 - HINT_RESERVE, w: X1 - X0 - 210, h: 92 };
      R.handLbl = { x: X0 + 20 + (X1 - X0 - 210) / 2, y: R.controls.y - 30 };
      R.hand = { x: X0 + 20, y: R.handLbl.y - 4 - FAN.landscape.droop - 8 - this.ch, w: X1 - X0 - 210, h: this.ch };
      R.deck = { x: X1 - 80, y: H - 180 };
      R.play = { x: X0 + 60, y: 300, w: X1 - X0 - 260, h: this.ch };
      R.overlay = { x: X0 + 10, y: R.jokers.y + R.jokers.h + 52, w: X1 - X0 - 200, h: H - (R.jokers.y + R.jokers.h + 52) - 14 };
    } else {
      const topY = P_JOKERS_Y;
      R.jokers = { x: 12, y: topY, w: 470, h: rh + 12 };
      R.consumeables = { x: 494, y: topY, w: 214, h: rh + 12 };
      R.controls = { x: 12, y: H - 100 - HINT_RESERVE_P, w: 560, h: 100 };
      R.deck = { x: 652, y: R.controls.y + 46 };
      R.handLbl = { x: 360, y: R.controls.y - 32 };
      R.hand = { x: 12, y: R.handLbl.y - 4 - FAN.portrait.droop - 6 - this.ch, w: 696, h: this.ch };
      const pTop = R.jokers.y + R.jokers.h + 26;
      R.play = { x: 30, y: pTop + Math.max(0, (R.hand.y - pTop - this.ch) / 2 - 30), w: 660, h: this.ch };
      R.overlay = { x: 10, y: R.jokers.y + R.jokers.h + 50, w: 700, h: H - (R.jokers.y + R.jokers.h + 50) - 10 };
    }
    this.R = R;
    const pos = (el, r) => { el.style.left = r.x + 'px'; el.style.top = r.y + 'px'; if (r.w != null) el.style.width = r.w + 'px'; if (r.h != null) el.style.height = r.h + 'px'; };
    pos(this.controls, R.controls);
    pos(this.overlay, R.overlay);
    pos(this.areaBoxJ, { x: R.jokers.x - 6, y: R.jokers.y - 6, w: R.jokers.w + 12, h: R.jokers.h + 12 });
    pos(this.areaBoxC, { x: R.consumeables.x - 6, y: R.consumeables.y - 6, w: R.consumeables.w + 12, h: R.consumeables.h + 12 });
    pos(this.lblJokers, { x: R.jokers.x, y: R.jokers.y + R.jokers.h + 8 });
    pos(this.lblCons, { x: R.consumeables.x + R.consumeables.w - 60, y: R.consumeables.y + R.consumeables.h + 8 });
    pos(this.lblHand, R.handLbl);
    this.deckEl.style.left = (R.deck.x - this.cw / 2) + 'px';
    this.deckEl.style.top = (R.deck.y - this.ch / 2) + 'px';
    if (this.modAreas) this.placeModAreas();
  }
  deckPos() { return { x: this.R.deck.x, y: this.R.deck.y }; }
  rowScale() { const r = +this.opts.rowScale; return r > 0 && r <= 1 ? r : 1; }

  rowTargets(ids, rect, opt = {}) {
    const n = ids.length, cw = opt.cw || this.cw;
    if (!n) return [];
    const maxGap = cw * (opt.gap || 1.08);
    const step = n > 1 ? Math.min(maxGap, (rect.w - cw) / (n - 1)) : 0;
    const total = step * (n - 1);
    const cx = rect.x + rect.w / 2, cy = rect.y + (rect.h || this.ch) / 2;
    return ids.map((id, i) => {
      const off = i - (n - 1) / 2;
      const t = { x: cx - total / 2 + step * i, y: cy, r: 0, s: opt.scale || 1, z: (opt.z || 10) + i };
      if (opt.fan) {
        // an even fan whose spread is fixed (it compresses with the card count instead of spilling)
        const F = opt.fan, u = n > 1 ? off / ((n - 1) / 2) : 0, k = Math.min(1, (n - 1) / 7);
        t.r = u * F.rot * k; t.y += u * u * F.droop * k;
      }
      return t;
    });
  }

  layout() {
    if (!this.R) return;
    const R = this.R, state = this.view ? this.view.state : null;
    const set = (id, t) => {
      const s = this.sprites.get(id);
      if (!s || s.dragging || s.leaving) return;
      s.tgt.x = t.x; s.tgt.y = t.y; s.tgt.r = t.r; s.tgt.s = t.s; s.z = t.z;
    };
    const hl = (id) => { const d = this.data.get(id); return d && d.hl; };
    const handIds = this.areas.hand;
    const handRect = (this.packHand && this.packHand.hand) || R.hand; // (a pack showing the hand may lower its row: renderPack)
    if (this.view && this.view.bunc_virtual && handIds.length) {
      // A Virtual Pack (Bunco) holds the whole deck in hand: one overlapping row per suit, like the mod's
      // "Virtual pack deck alignment" (Spades on top ... exotic suits below).
      const ORDER = ['Spades', 'Hearts', 'Clubs', 'Diamonds', 'bunc_Fleurons', 'bunc_Halberds'];
      const suitOf = (id) => { const d = this.data.get(id) || {}; return d.front_suit || (CARDS[d.front] && CARDS[d.front].suit) || null; };
      const rows = ORDER.map((s) => handIds.filter((id) => suitOf(id) === s));
      rows.push(handIds.filter((id) => !ORDER.includes(suitOf(id))));
      const used = rows.filter((r) => r.length);
      used.forEach((ids, ri) => {
        const rect = { ...handRect, y: handRect.y - (used.length - 1 - ri) * this.ch * 0.42 };
        this.rowTargets(ids, rect, { z: 100 + ri * 20, gap: 0.6 }).forEach((t, i) => { t.s = (t.s || 1) * 0.8; if (hl(ids[i])) t.y -= this.ch * 0.25; set(ids[i], t); });
      });
    } else {
      // between rounds the hand is empty in vanilla; a card a mod keeps there (Pokermon's Beartic, Freeze) waits below the screen,
      // out from under the shop / cash-out / blind choice panels, and slides back up with the next deal. Only a KEPT card (one the
      // view itself holds in hand) waits there: the deal after Select (or a pack's hand) moves cards in while the view still says
      // BLIND_SELECT / SHOP, and those fly straight to the hand row (a kept one rises with them), never below the screen.
      const kept = new Set(((this.view && this.view.areas && this.view.areas.hand) || []).map((c) => c.id));
      const away = (state === 'SHOP' || state === 'ROUND_EVAL' || state === 'BLIND_SELECT' || state === 'PAGES' || state === 'PAGE_REMOVE') && handIds.every((id) => kept.has(id));
      this.rowTargets(handIds, handRect, { fan: FAN[this.mode], z: 100, gap: 1.02 }).forEach((t, i) => {
        if (away) t.y = this.SH + this.ch;
        if (hl(handIds[i])) t.y -= this.ch * 0.3;
        set(handIds[i], t);
      });
    }
    const playIds = this.areas.play;
    this.rowTargets(playIds, R.play, { z: 200, gap: 1.1 }).forEach((t, i) => { if (this.raised.has(playIds[i])) t.y -= this.ch * 0.2; set(playIds[i], t); });
    for (const k of ['jokers', 'consumeables']) {
      const ids = this.areas[k];
      const rs = this.rowScale();
      this.rowTargets(ids, R[k], { z: k === 'jokers' ? 300 : 320, gap: 1.06, scale: rs, cw: this.cw * rs }).forEach((t, i) => { if (this.sel === ids[i] || (k === 'jokers' && this.jsel === ids[i])) t.y += this.mode === 'portrait' ? 10 : 14; set(ids[i], t); });
    }
    const scryIds = this.areas.scry;
    if (scryIds.length) {
      const r = this.scryRect();
      this.rowTargets(scryIds, r, { z: 60, gap: 1.0, scale: r.s, cw: this.cw * r.s, fan: { rot: 0.06, droop: 6 * r.s } }).forEach((t, i) => set(scryIds[i], t));
    }
    this.modAreas.forEach((a, i) => {
      const ids = this.areas[a.key] || [], r = this.modAreaRect(i);
      this.rowTargets(ids, r, { z: 150, gap: 1.0, scale: r.s }).forEach((t, j) => { if (this.sel === ids[j]) t.y += 10; set(ids[j], t); });
    });
    const S = this.shopRects;
    if (state !== 'SHOP') {
      // the shop slides away (e.g. while a booster from it is open)
      for (const k of ['shop_jokers', 'shop_vouchers', 'shop_booster']) this.areas[k].forEach((id, i) => set(id, { x: this.W / 2 + (i - 1) * this.cw * 1.2, y: this.SH + this.ch, r: 0, s: 1, z: 5 }));
    }
    if (state === 'SHOP' && S) {
      this.rowTargets(this.areas.shop_jokers, S.jokers, { z: 400, gap: 1.18 }).forEach((t, i) => set(this.areas.shop_jokers[i], t));
      this.rowTargets(this.areas.shop_vouchers, S.voucher, { z: 400 }).forEach((t, i) => set(this.areas.shop_vouchers[i], t));
      this.rowTargets(this.areas.shop_booster, S.boosters, { z: 400, gap: 1.18 }).forEach((t, i) => set(this.areas.shop_booster[i], t));
    }
    const packRect = this.packRect || R.play;
    this.rowTargets(this.areas.pack_cards, packRect, { z: 450, gap: 1.12 }).forEach((t, i) => { if (this.sel === this.areas.pack_cards[i]) t.y -= 16; set(this.areas.pack_cards[i], t); });
    this.positionCardButtons();
  }

  /** Recompose mod cards (all, or those drawn from one atlas) — e.g. once their art has loaded. */
  refreshModArt(atlas) {
    for (const s of this.sprites.values()) {
      const d = s.d || {};
      const used = modAtlasesOf(d); // (its own art + a mod suit's front, a blind card, link / sticker overlays)
      // (+ the face a mod UI draws instead: Pokermon's Shiny / Series A sheet, which the view never names)
      if (s.fd && s.fd !== d) used.push(...modAtlasesOf(s.fd));
      if (!d.mod && !used.length) continue;
      if (atlas && !used.includes(atlas)) continue;
      s.vkey = ''; s.setData(d);
    }
    if (!atlas && this.view) { this.renderOverlay(); this.layout(); this.setBackground(this.view); }
    this._tagsKey = null; // (mod tag icons are drawn from mod atlases)
    if (this.view && (!atlas || atlas === this.view.stake_chip?.atlas)) this.renderScoreChip();
    if (this.view) this.renderTagsEtc(this.view);
  }
  /** The visible areas: the base ones plus the view's mod areas. */
  vis() { return this.modAreas.length ? VISIBLE.concat(this.modAreas.map((a) => a.key)) : VISIBLE; }
  modArea(k) { return this.modAreas.find((a) => a.key === k) || null; }
  /** Pick up view.mod_areas: area lists + their slot boxes / counters. */
  syncModAreas(view) {
    this.modAreas = (view && view.mod_areas) || [];
    for (const a of this.modAreas) if (!this.areas[a.key]) this.areas[a.key] = [];
    for (const [k, el] of this.modLbls) if (!this.modArea(k)) { el.box.remove(); el.lbl.remove(); this.modLbls.delete(k); }
    for (const a of this.modAreas) {
      if (!this.modLbls.has(a.key)) {
        const box = h('div', 'area-box'), lbl = h('div', 'area-lbl');
        this.areaLabels.append(box, lbl);
        this.modLbls.set(a.key, { box, lbl });
      }
    }
    this.placeModAreas();
  }
  /**
   * Pokermon's scry view (functions/uifunctions.lua create_scry_cardarea): a 2-card-wide area sitting on top of
   * the deck pile, its cards at 0.7 scale, laid out like the hand. Landscape: right above the deck, in the column
   * right of the hand. Portrait: the deck sits beside Play / Discard with the hand right above it, so the view
   * goes in the band between the played cards and the hand, at the deck's (right) end. It compresses with more cards.
   */
  scryRect() {
    const R = this.R;
    if (this.mode === 'landscape') {
      const s = 0.7, deckTop = R.deck.y - this.ch / 2, ch = this.ch * s;
      return { x: this.W - 16 - 176, y: deckTop - 10 - ch, w: 176, h: ch, s };
    }
    const top = R.play.y + R.play.h + 8, bottom = R.hand.y - 6;
    const s = Math.max(0.45, Math.min(0.7, (bottom - top) / this.ch)), ch = this.ch * s;
    return { x: 708 - 250, y: bottom - ch, w: 250, h: ch, s };
  }
  /** Slot rect of the i-th mod area: right of the play area under the consumables (landscape), smaller cards in portrait.
   *  It starts below the consumables' "n/limit" counter (that label sits 8px under the area and is ~32px tall), so the
   *  counter is never covered (Reverie's Cine slots used to hide the "0/2"). */
  modAreaRect(i) {
    const R = this.R;
    const top = R.consumeables.y + R.consumeables.h + 8 + 34 + 12;
    if (this.mode === 'landscape') return { x: this.W - 16 - 176, y: top + i * (this.ch + 48), w: 176, h: this.ch, s: 1 };
    const s = 0.7;
    return { x: 708 - 160, y: top + i * (this.ch * s + 40), w: 160, h: this.ch * s, s };
  }
  placeModAreas() {
    if (!this.R) return;
    this.modAreas.forEach((a, i) => {
      const el = this.modLbls.get(a.key);
      if (!el) return;
      const r = this.modAreaRect(i);
      const pos = (e, q) => { e.style.left = q.x + 'px'; e.style.top = q.y + 'px'; if (q.w != null) e.style.width = q.w + 'px'; if (q.h != null) e.style.height = q.h + 'px'; };
      pos(el.box, { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 });
      pos(el.lbl, { x: r.x, y: r.y + r.h + 8 });
      el.lbl.textContent = `${a.label ? a.label + ' ' : ''}${(this.areas[a.key] || []).length}/${a.limit != null ? a.limit : '?'}`;
    });
  }
  /** A tag's icon: the base atlas, or a mod tag's own (MoreFluff, Reverie, ...). */
  tagIcon(key) {
    const tg = TAGS[key];
    if (!tg || !tg.pos) return null;
    if (tg.mod && tg.atlas && MODREG.atlases[tg.atlas]) {
      const a = MODREG.atlases[tg.atlas];
      const c = document.createElement('canvas'); c.width = a.px * 2; c.height = a.py * 2; c.className = 'tag-ico';
      drawModCell(c.getContext('2d'), tg.atlas, tg.pos, 0, 0, c.width, c.height);
      return c;
    }
    return cellEl('tags', tg.pos, 'tag-ico');
  }
  setBackground(view) {
    this.bg.set(backgroundFor(view.state, view.blind && { ...view.blind, showdown: view.blind && BLINDS[view.blind.key] && BLINDS[view.blind.key].boss && BLINDS[view.blind.key].boss.showdown }, view.won && view.state === 'ROUND_EVAL', packColours(view)));
  }

  // ------------------------------------------------------------- view sync
  /** Snap the table to a full view (end of an animation sequence, or a jump). */
  setView(view, opts = {}) {
    const first = !this.view;
    this.view = view;
    this.syncModAreas(view);
    sound.setTrack(view.music || null); // a mod's music for this moment (MoreFluff's pack / Superboss tracks)
    this.stage.classList.remove('no-run');
    if (view.back && view.back !== this.backKey) {
      this.backKey = view.back;
      this.renderDeckStack();
      for (const s of this.sprites.values()) { s.vkey = ''; s.setData(s.d); }
    }
    const seen = new Set();
    for (const k of this.vis()) {
      const list = (view.areas && view.areas[k]) || [];
      this.areas[k] = list.map((c) => c.id);
      for (const c of list) { this.data.set(c.id, c); seen.add(c.id); }
    }
    this.pending.clear();
    // sprites that left every visible area
    for (const [id, s] of this.sprites) {
      if (seen.has(id) || s.leaving) continue;
      this.retire(id, opts.instant ? 'drop' : 'auto');
    }
    for (const k of this.vis()) {
      for (const id of this.areas[k]) {
        let s = this.sprites.get(id);
        if (!s) s = this.spawn(id, k, first || opts.instant);
        else s.updateData(this.data.get(id));
        s.area = k;
      }
    }
    if (this.sel != null && !seen.has(this.sel)) this.sel = null;
    if (this.jsel != null && !this.areas.jokers.includes(this.jsel)) this.jsel = null;
    this.raised.clear();
    // HUD
    const H = this.hud;
    H.dollars = view.dollars; H.hands = view.hands_left; H.discards = view.discards_left;
    H.ante = view.ante; H.round = view.round; H.chips = view.chips;
    this.shownScore = view.chips;
    this.hudHand(this.opts.getPreview ? this.opts.getPreview(view) : null);
    this.renderHud();
    this.renderOverlay();
    this.refreshSelection();
    this.layout();
    this.setBackground(view);
    this.refreshCardTip();
  }
  /** An open card tooltip follows the card's live description, as Balatro's does: Moon Stone's
   *  "(Hand: None)" names the hand once you pick cards (it stayed "None", so in a Pocket pack the
   *  stone looked blind to the hand you picked; a tester couldn't get it to work in the shop). */
  refreshCardTip() {
    if (typeof this.tipFor !== 'number' || this.tip.style.display === 'none') return;
    const s = this.sprites.get(this.tipFor);
    if (!s || s.leaving) return;
    if (JSON.stringify(this.descFor(s.id, s)) !== this.tipSig) this.showCardTip(s, true);
  }

  spawn(id, area, instant) {
    const d = this.data.get(id) || this.pending.get(id) || { id, facing: 'back' };
    const s = new CardSprite(id, d, this);
    s.area = area;
    this.sprites.set(id, s);
    this.layer.appendChild(s.el);
    this.attachCard(s);
    this.layout();
    if (instant) { s.place(s.tgt.x, s.tgt.y, s.tgt.r, s.tgt.s); }
    else if (area === 'hand' || area === 'play' || area === 'scry') {
      const p = this.deckPos(); s.place(p.x, p.y, 0.1, 1);
      if (d.facing !== 'back') { s.setData({ ...d, facing: 'back' }); s.startFlip(d, 0.3 / Math.max(1, this.speed * 0.7)); }
    }
    else { s.place(s.tgt.x, s.tgt.y, s.tgt.r, s.tgt.s); s.startMaterialize(0.45 / Math.max(1, this.speed * 0.6)); }
    return s;
  }
  /** Remove a sprite: playing cards fly to the deck, others dissolve. */
  retire(id, how = 'auto', dest) {
    const s = this.sprites.get(id);
    if (!s || s.leaving) return;
    s.leaving = true;
    const d = s.d || {};
    const playing = !!d.front || s.area === 'hand' || s.area === 'play';
    if (how === 'drop') { this.destroySprite(id); return; }
    if (how === 'deck' || how === 'discard' || (how === 'auto' && playing)) {
      const p = (how === 'discard' || dest === 'discard') ? { x: this.W + this.cw, y: this.R.hand.y + this.ch / 2 } : this.deckPos();
      s.tgt.x = p.x; s.tgt.y = p.y; s.tgt.r = how === 'discard' ? 0.4 : 0; s.z = 50;
      setTimeout(() => this.destroySprite(id), 650 / Math.max(1, this.speed * 0.7));
    } else {
      s.startDissolve(0.7 / Math.max(1, this.speed * 0.6), () => this.destroySprite(id));
    }
  }
  destroySprite(id) {
    const s = this.sprites.get(id);
    if (!s) return;
    s.destroy();
    this.sprites.delete(id);
  }

  // ---------------------------------------------------------------- HUD
  hudHand(p) {
    const H = this.hud.hand;
    if (p) { H.name = p.name; H.level = p.level; H.chips = p.chips; H.mult = p.mult; H.blocked = !!p.blocked; }
    else { H.name = ''; H.level = ''; H.chips = 0; H.mult = 0; H.blocked = false; }
    H.total = null;
  }
  renderHud() {
    const v = this.view, H = this.H, hud = this.hud;
    if (!v) return;
    H.dollars.textContent = '$' + fmt(hud.dollars);
    H.hands.textContent = hud.hands;
    H.discards.textContent = hud.discards;
    H.ante.textContent = hud.ante;
    this.renderScoreChip();
    H.anteW.textContent = v.pvp ? '∞' : v.win_ante || 8; // (Multiplayer: no ante-8 win)
    H.round.textContent = hud.round;
    H.score.textContent = fmt(this.shownScore);
    this.renderHandBox();
    this.renderBlindPanel(v.blind, v.state);
    renderPvpHud(this, v); // (Multiplayer: lives, the opponent; hidden in a solo run)
    this.renderPageBadge(v);
    this.renderTagsEtc(v);
  }
  /** Use the run's stake chip, whose atlas positions are not in stake-level order. */
  renderScoreChip() {
    const chip = this.view?.stake_chip;
    if (chip?.atlas && chip.pos) {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 60;
      if (drawModCell(canvas.getContext('2d'), chip.atlas, chip.pos, 0, 0, 60, 60)) {
        this.H.scoreChip.style.backgroundImage = `url(${canvas.toDataURL()})`;
        this.H.scoreChip.style.backgroundSize = '30px 30px';
        this.H.scoreChip.style.backgroundPosition = '0px 0px';
        return;
      }
    }
    this.H.scoreChip.style.backgroundImage = '';
    this.H.scoreChip.style.backgroundSize = '';
    const stake = Number(this.view?.stake);
    const level = Math.max(1, Math.min(8, Number.isFinite(stake) ? Math.floor(stake) : 1));
    const pos = Object.values(STAKES).find(s => s.stake_level === level)?.pos || { x: 0, y: 0 };
    this.H.scoreChip.style.backgroundPosition = `${-30 * pos.x}px ${-30 * pos.y}px`;
  }
  renderBlindPanel(b, state) {
    const H = this.H;
    const selecting = state === 'BLIND_SELECT' || state === 'SHOP' || state === 'PAGES' || state === 'PAGE_REMOVE' || !b || !b.key || b.key === 'bl_none';
    const col = b && b.key && !selecting ? (b.boss ? (b.colour || '#b44430') : '#50846e') : '#3f5154';
    H.blind.style.setProperty('--bcol', col);
    H.blind.classList.toggle('selecting', selecting);
    if (selecting) {
      H.bName.textContent = state === 'SHOP' ? 'Shop' : state === 'PAGES' ? 'Choose a Page' : state === 'PAGE_REMOVE' ? 'Remove a card' : 'Choose your next Blind';
      H.bChip.innerHTML = ''; H.bInfo.style.visibility = 'hidden'; H.bDesc.innerHTML = '';
      this.chipAnim = null;
    } else {
      H.bName.textContent = (b.desc && b.desc.name && b.atlas ? b.desc.name : b.name); // (a mod blind: its loc name, not its key)
      H.bInfo.style.visibility = '';
      H.bTarget.textContent = fmt(b.chips);
      // (Multiplayer: the Nemesis has no target — the opponent's live score instead)
      const np = nemesisPanel(b, this.view);
      if (this.H.bReqL) this.H.bReqL.textContent = np ? np.label : 'Score at least';
      if (np) { if (np.name) H.bName.textContent = np.name; H.bTarget.textContent = np.target; }
      H.bReward.textContent = b.dollars > 0 ? '$'.repeat(Math.min(b.dollars, 8)) + '+' : '';
      if (b.dollars > 0) H.bReward.textContent = '$'.repeat(Math.min(b.dollars, 10));
      // (the reward row's label: "Hands left:" in the Nemesis — the node before the money span)
      const rl = H.bReward.previousSibling || (H.bReward.parentNode && H.bReward.parentNode.firstChild);
      if (rl && rl.nodeType === 3) rl.textContent = np ? np.rewardLabel : 'Reward: ';
      if (np) H.bReward.textContent = np.reward;
      if (!this.chipAnim || this.chipAnim.key !== b.key) {
        H.bChip.innerHTML = '';
        const c = document.createElement('canvas'); c.width = 68; c.height = 68; c.className = 'blind-chip';
        H.bChip.appendChild(c);
        this.chipAnim = { key: b.key, canvas: c, pos: b.pos || (BLINDS[b.key] && BLINDS[b.key].pos), atlas: b.atlas };
      }
      const desc = b.desc;
      H.bDesc.innerHTML = b.boss && desc ? (desc.lines || []).map((l) => markup(l)).join('<br>') + (b.disabled ? '<br><span style="color:#4bc292">Disabled</span>' : '') : '';
    }
  }
  /** The round's Page (view.page): a small badge under the blind with its effect; all its text on hover / tap. */
  renderPageBadge(v) {
    const el = this.H.page, p = v && v.page;
    const show = !!(p && p.desc && v.state !== 'PAGES');
    el.hidden = !show;
    if (!show) { this._pageKey = null; if (this.tipFor === 'page') this.hideTip(); return; }
    const key = JSON.stringify(p);
    if (key === this._pageKey) return;
    this._pageKey = key;
    el.className = 'hb-page tier-' + (p.tier || 1);
    // (Pages v2: the Page's Round rule under its effect)
    el.innerHTML = `<span class="hp-l">Page</span> ${markup(p.desc.lines[0])}` + (p.desc.lines[3] ? `<span class="hp-rule">${markup(p.desc.lines[3])}</span>` : '');
    el.setAttribute('aria-label', 'Page: ' + p.desc.lines.map(plainText).join('. '));
  }
  showPageTip(p, el) {
    this.renderTip({ name: p.desc.name, lines: p.desc.lines }, null);
    const c = this.elCenter(el);
    this.tipFor = 'page';
    this.placeTipAt(c.x, c.y, c.h);
  }
  /** Pokermon's live Nuzlocke / Monotype badges (view.run_badges: only a Pokermon run's view has it; hidden when
   *  the run isn't eligible — seeded / challenge). A broken badge disappears (its toast says why). */
  renderRunBadges(v) {
    const el = this.H.rbadges;
    const rb = v && v.run_badges;
    const show = !!(rb && rb.eligible && (rb.nuz || rb.mono));
    const key = show ? [rb.nuz ? 1 : 0, rb.mono ? 1 : 0, rb.type || '', rb.won ? 1 : 0, rb.mono_at_risk ? 1 : 0].join('|') : '';
    this.hudEl.classList.toggle('has-rb', show);
    if (key === this._rbKey) return;
    this._rbKey = key;
    el.innerHTML = '';
    if (!show) return;
    if (rb.nuz) {
      const b = h('span', 'rb-pill rb-nuz', 'Nuzlocke');
      b.title = 'Nuzlocke: never sell a joker, and gain at most one new joker per shop. Win the run to earn it.';
      el.appendChild(b);
    }
    if (rb.mono) {
      const b = h('span', 'rb-pill rb-mono');
      b.textContent = rb.type ? 'Monotype: ' + rb.type : 'Monotype'; // (text: a spectated view is someone else's data)
      if (rb.type) { b.style.background = /^#[0-9a-f]{3,8}$/i.test(rb.colour || '') ? rb.colour : '#7a8a8d'; if (/^(lightning|colorless)$/i.test(rb.type)) b.style.color = '#2a3436'; }
      b.title = rb.type ? `Monotype: start every round with only ${rb.type} jokers (by the type each was gained as, or its current / Tera type). Win the run to earn it.` : 'Monotype: the jokers you start your first round with set the type; start every round with only that type.';
      // (an off-type joker in the row: it breaks at the next blind unless it goes first)
      if (rb.mono_at_risk) { b.classList.add('rb-risk'); b.title += ' An off-type joker is in your row: sell it (or Tera it to the run’s type) before the next round.'; }
      el.appendChild(b);
    }
  }
  /** A badge just broke (the engine's run_badge event): a toast that says why. */
  runBadgeToast(ev, warn) {
    const t = this.rbToastEl;
    t.classList.toggle('warn', !!warn); // (a gentle warning: an off-type joker would break Monotype at the next blind)
    if (warn) {
      // (right after a break from the same gain — a non-Pokémon joker ends the Nuzlocke — it joins as a second line)
      const join = ev.seq != null && this._rbSeq != null && ev.seq === this._rbSeq + 1 && t.textContent;
      t.textContent = join ? t.textContent + '\n' + String(ev.text || '') : String(ev.text || '');
      if (join) t.classList.remove('warn');
      this._rbSeq = null; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); return;
    }
    const line = (ev.badge === 'nuz' ? 'Nuzlocke' : 'Monotype') + ' broken: ' + (ev.reason || '');
    // (one gain can break both — a non-Pokémon joker: the second break joins the toast as a second line)
    // (consecutive engine events = the same gain)
    t.textContent = ev.seq != null && this._rbSeq != null && ev.seq === this._rbSeq + 1 && t.textContent ? t.textContent + '\n' + line : line;
    this._rbSeq = ev.seq;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  renderTagsEtc(v) {
    const H = this.H;
    this.renderRunBadges(v);
    // tags
    const tags = v.tags || [];
    const key = tags.map((t) => t.key).join(',');
    if (key !== this._tagsKey) {
      this._tagsKey = key;
      H.tags.innerHTML = '';
      for (const t of tags) {
        const c = this.tagIcon(t.key);
        if (!c) continue;
        c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.showTagTip(t, c); });
        c.addEventListener('pointerleave', () => this.hideTip());
        c.addEventListener('click', () => this.showTagTip(t, c));
        H.tags.appendChild(c);
      }
    }
    this.lblJokers.textContent = `${this.areas.jokers.length}/${v.joker_limit}`;
    this.lblCons.textContent = `${this.areas.consumeables.length}/${v.consumeable_limit}`;
    this.placeModAreas();
    this.lblHand.textContent = HAND_STATES.includes(v.state) || HAND_PACK_STATES.includes(v.state) ? `${this.areas.hand.length}/${v.hand_limit}` : '';
    this.deckEl.querySelector('.deck-count').textContent = `${v.deck_count}/${v.deck_total}${v.deck_extra || ''}`;
    // controls
    const L = v.legal || {};
    const playing = HAND_STATES.includes(v.state) && !v.over;
    this.controls.style.display = playing ? '' : 'none';
    const busy = this.locked || this.readOnly;
    this.C.play.disabled = busy || !L.can_play;
    this.C.discard.disabled = busy || !L.can_discard;
    this.C.rank.disabled = this.C.suit.disabled = busy || v.state !== 'SELECTING_HAND';
    this.controls.classList.toggle('readonly', this.readOnly);
    const mb = (v.mod_buttons || []).filter((b) => b.where === 'hand');
    const mbKey = JSON.stringify(mb.map((b) => [b.label, b.colour, b.action]));
    if (mbKey !== this._modBtnKey) {
      this._modBtnKey = mbKey;
      this.modBtns.innerHTML = '';
      for (const b of mb) this.modBtns.appendChild(modButton(b, () => this.act(b.action, 'button')));
    }
    mb.forEach((b, i) => { if (this.modBtns.children[i]) this.modBtns.children[i].disabled = busy || !b.enabled; });
  }
  renderHandBox() {
    const hh = this.hud.hand, H = this.H;
    if (hh.total != null) { H.hand.textContent = fmt(hh.total); H.lvl.textContent = ''; H.handBox.classList.add('total'); }
    else {
      H.handBox.classList.remove('total');
      H.hand.innerHTML = hh.name ? esc(hh.name) : '&nbsp;';
      H.lvl.textContent = hh.level ? 'lvl.' + hh.level : '';
      H.lvl.style.color = levelColour(hh.level);
    }
    const num = (x) => (typeof x === 'number' || isBig(x) || (typeof x === 'string' && isNumeric(x)) ? fmt(x) : (x == null ? '0' : String(x)));
    H.chips.textContent = num(hh.chips);
    H.mult.textContent = num(hh.mult);
    H.handBox.classList.toggle('blocked', !!hh.blocked);
  }
  bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  // ------------------------------------------------------------- overlays
  renderOverlay() {
    const v = this.view;
    const ov = this.overlay;
    this.shopRects = null; this.packRect = null; this.packHand = null;
    ov.innerHTML = '';
    ov.className = 'overlay';
    if (v) {
      if (v.state === 'BLIND_SELECT') this.renderBlindSelect(ov, v);
      else if (v.state === 'ROUND_EVAL' && v.round_eval) this.renderCashOut(ov, v);
      else if (v.state === 'SHOP') this.renderShop(ov, v);
      else if (PACK_STATES.includes(v.state)) this.renderPack(ov, v);
      else if (v.state === 'PAGES' && v.pages) this.renderPages(ov, v);
      else if (v.state === 'PAGE_REMOVE' && v.page_remove) this.renderPageRemove(ov, v);
    }
    // the hand counter follows the hand row (a pack that shows the hand may lower it: renderPack)
    const lbl = this.packHand ? this.packHand.lbl : this.R && this.R.handLbl;
    if (lbl) { this.lblHand.style.left = lbl.x + 'px'; this.lblHand.style.top = lbl.y + 'px'; }
  }

  renderBlindSelect(ov, v) {
    ov.classList.add('ov-blinds');
    const row = h('div', 'blind-row');
    for (const k of ['Small', 'Big', 'Boss']) {
      const c = v.choices && v.choices[k];
      if (!c) continue;
      const stateCls = String(c.state || 'Upcoming').toLowerCase();
      const col = h('div', `blind-col st-${stateCls} ${k === 'Boss' ? 'boss' : ''}`);
      col.style.setProperty('--bcol', k === 'Boss' ? (c.colour || '#b44430') : (k === 'Small' ? '#3b7fa8' : '#d68f28'));
      const head = h('div', 'blind-head');
      const nc = nemesisChoice(c, v, k); // (Multiplayer: READY for a PvP round — both players start together; any slot in Showdown)
      if (nc && c.state === 'Select') {
        const b = h('button', 'btn orange b-select b-pvp-ready' + (nc.active ? ' on' : ''), nc.label);
        b.type = 'button';
        b.disabled = this.readOnly || !this.onPvpReady;
        b.addEventListener('click', () => this.onPvpReady && this.onPvpReady());
        head.appendChild(b);
      } else if (c.state === 'Select') {
        const b = h('button', 'btn orange b-select', 'Select');
        b.type = 'button';
        b.disabled = this.readOnly || this.locked;
        b.addEventListener('click', () => this.act({ type: 'select_blind' }, 'button'));
        head.appendChild(b);
      } else head.innerHTML = `<div class="blind-state">${esc({ Upcoming: 'Upcoming', Defeated: 'Defeated', Skipped: 'Skipped', Current: 'Current' }[c.state] || c.state)}</div>`;
      col.appendChild(head);
      const body = h('div', 'blind-body');
      body.innerHTML = `<div class="blind-name">${esc(c.label || c.name)}</div>`; // (label: a mod blind's loc name)
      const chip = document.createElement('canvas'); chip.width = 68; chip.height = 68; chip.className = 'blind-chip big';
      chip._pos = c.pos || (BLINDS[c.key] && BLINDS[c.key].pos);
      chip._atlas = c.atlas;
      body.appendChild(chip);
      if (k === 'Boss' && c.desc) body.appendChild(h('div', 'blind-desc', (c.desc.lines || []).map(markup).join('<br>')));
      // (no Page yet this ante -> this Boss gets one; engine/pages.js pageGuaranteed)
      if (k === 'Boss' && v.page_pity) body.appendChild(h('div', 'blind-pity', 'Page guaranteed this Boss'));
      if (nc) body.appendChild(h('div', 'blind-req', `<div class="req-l">${nc.req}</div><div class="req-v">${nc.value}</div>`));
      else body.appendChild(h('div', 'blind-req', `<div class="req-l">Score at least</div><div class="req-v"><span class="chip-ico"></span>${fmt(c.chips)}</div>`));
      if (nc && nc.reward) body.appendChild(h('div', 'blind-rew pvp-vs', nc.reward));
      else body.appendChild(h('div', 'blind-rew', c.dollars ? `Reward: <span class="money">${'$'.repeat(Math.min(10, c.dollars))}+</span>` : '<span class="muted">No reward money</span>'));
      col.appendChild(body);
      if (k !== 'Boss' && c.tag && !nc) { // (a PvP round is never skipped)
        const sk = h('div', 'blind-skip');
        sk.innerHTML = '<div class="or">or</div>';
        const line = h('div', 'skip-line');
        const tc = this.tagIcon(c.tag);
        if (tc) {
          tc.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this.showTagTip({ key: c.tag, desc: c.tagDesc }, tc); });
          tc.addEventListener('pointerleave', () => this.hideTip());
          tc.addEventListener('click', () => this.showTagTip({ key: c.tag, desc: c.tagDesc }, tc));
          line.appendChild(tc);
        }
        const b = h('button', 'btn red b-skip', 'Skip Blind'); b.type = 'button';
        b.disabled = this.readOnly || this.locked || c.state !== 'Select' || !(v.legal && v.legal.can_skip_blind);
        b.addEventListener('click', () => this.act({ type: 'skip_blind' }, 'button'));
        line.appendChild(b);
        sk.appendChild(line);
        col.appendChild(sk);
      } else if (k === 'Boss' && v.legal && v.legal.can_reroll_boss) {
        const rb = h('button', 'btn red b-reroll-boss', 'Reroll Boss <span class="money">$10</span>'); rb.type = 'button';
        rb.disabled = this.readOnly || this.locked;
        rb.addEventListener('click', () => this.act({ type: 'reroll_boss' }, 'button'));
        const sk = h('div', 'blind-skip'); sk.appendChild(rb); col.appendChild(sk);
      }
      col.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && k === 'Boss' && c.desc) this.showBlindTip({ ...c, boss: true }, col); });
      col.addEventListener('pointerleave', () => this.hideTip());
      row.appendChild(col);
    }
    ov.appendChild(row);
  }

  /**
   * The Pages screen (Micatro's Pages: a Blind was selected; pick one of 3 Pages, no Back, no Skip). Laid out like a pack's
   * screen: the three Pages where a pack's cards deal, its bar (name / Choose) under them. A tap / click / pad confirm raises a
   * Page, again (or Choose, Enter, RB) takes it; keys 1-3 raise one. The pick animates from the engine's page_picked event,
   * so a spectator and a replay see it too.
   */
  renderPages(ov, v) {
    ov.classList.add('ov-pages');
    const R = this.R;
    const n = v.pages.choices.length;
    const sig = JSON.stringify(v.pages);
    if (this._pagesFor !== sig) { this.pageSel = this.readOnly ? -1 : 0; this._pagesFor = sig; }
    const wrap = h('div', 'pages-wrap');
    wrap.style.left = (R.play.x - R.overlay.x) + 'px';
    wrap.style.width = R.play.w + 'px';
    wrap.style.top = Math.max(0, R.play.y - R.overlay.y - (this.mode === 'portrait' ? 40 : 70)) + 'px';
    const row = h('div', 'pages-row');
    v.pages.choices.forEach((p, i) => {
      const card = h('button', `page-card tier-${p.tier || 1}${i === this.pageSel ? ' sel' : ''}${p.down ? ' down' : ''}`);
      card.type = 'button';
      card.dataset.page = String(i);
      const d = p.desc || { name: 'Page', lines: [] };
      card.innerHTML = `<div class="pg-name">${esc(d.name)}</div><div class="pg-eff"><span>${markup(d.lines[0] || '')}</span></div>` +
        `<div class="pg-req">${markup(d.lines[1] || '')}</div><div class="pg-prize">${markup(d.lines[2] || '')}</div>` +
        (d.lines[3] ? `<div class="pg-rule">${markup(d.lines[3])}</div>` : ''); // (Pages v2: the Round rule)
      card.setAttribute('aria-label', `Page ${i + 1}: ` + d.lines.map(plainText).join('. '));
      if (d.lines[3]) card.classList.add('has-rule');
      card.addEventListener('click', () => {
        if (this.readOnly || this.locked) return;
        if (this.pageSel === i) { this.pickPage(); return; }
        this.pageSel = i; sound.play('cardSlide1', 1.1, 0.6);
        for (const c of row.children) c.classList.toggle('sel', +c.dataset.page === i);
      });
      row.appendChild(card);
    });
    wrap.appendChild(row);
    const bar = h('div', 'pack-head pages-head', `<div class="pack-name">Choose a Page</div><div class="pack-choose">${esc(v.pages.blind || '')} Blind</div>`);
    const go = h('button', 'btn green b-pick-page', 'Choose'); go.type = 'button';
    go.disabled = this.readOnly || this.locked;
    go.addEventListener('click', () => this.pickPage());
    bar.appendChild(go);
    wrap.appendChild(bar);
    ov.appendChild(wrap);
  }
  /** Take the raised Page. */
  pickPage() {
    if (this.readOnly || this.locked || !this.view || this.view.state !== 'PAGES' || !(this.pageSel >= 0)) return false;
    this.act({ type: 'pick_page', index: this.pageSel }, 'button');
    return true;
  }
  /**
   * Pages v2's "remove a card" prize (state PAGE_REMOVE, after the cash-out): the whole deck by suit; a tap / click / pad
   * confirm raises a card, again (or Remove, Enter, RB) removes it. The prize must be used: no Skip.
   */
  renderPageRemove(ov, v) {
    ov.classList.add('ov-pages', 'ov-premove');
    const R = this.R, list = v.page_remove.cards || [];
    const sig = list.map((c) => c.id).join();
    if (this._premoveFor !== sig) { this.removeSel = -1; this._premoveFor = sig; }
    const SUITS = ['S', 'H', 'C', 'D'];
    const RANKS = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
    const suitOf = (k) => (k || '').split('_')[0];
    const rankOf = (k) => (k || '').split('_')[1] || '';
    const rows = [...SUITS, ''].map((s) => list.filter((c) => (s ? suitOf(c.front) === s : !SUITS.includes(suitOf(c.front))))
      .sort((a, b) => RANKS.indexOf(rankOf(a.front)) - RANKS.indexOf(rankOf(b.front)) || a.id - b.id)).filter((r) => r.length);
    const cols = Math.max(1, ...rows.map((r) => r.length));
    const ovW = R.overlay.w || this.W, ovH = R.overlay.h || this.SH;
    const top = Math.max(0, R.play.y - R.overlay.y - (this.mode === 'portrait' ? 40 : 70));
    const availW = Math.max(200, Math.min(R.play.w + 120, ovW - 24));
    const availH = Math.max(160, ovH - top - 90);
    // (card width from the room: 13 overlapping cards a row, 4 rows, the bar under them)
    const cw = Math.max(24, Math.min(66, (availW - 8) / (cols * 0.72 + 0.28), (availH - 60) / (rows.length * 0.86 + 0.5) / 1.34));
    const wrap = h('div', 'pages-wrap premove-wrap');
    wrap.style.left = Math.max(12, (ovW - availW) / 2) + 'px';
    wrap.style.width = availW + 'px';
    wrap.style.top = top + 'px';
    wrap.style.setProperty('--prw', cw.toFixed(1) + 'px');
    const grid = h('div', 'premove-grid');
    for (const r of rows) {
      const row = h('div', 'premove-row');
      for (const c of r) {
        const b = h('button', 'premove-card' + (c.id === this.removeSel ? ' sel' : ''));
        b.type = 'button';
        b.dataset.card = String(c.id);
        b.appendChild(liveCard({ front: c.front, center: c.center, edition: c.edition || undefined, seal: c.seal || undefined }, '', v.back));
        b.setAttribute('aria-label', 'Remove ' + ((CARDS[c.front] && CARDS[c.front].name) || c.front));
        b.addEventListener('click', () => {
          if (this.readOnly || this.locked) return;
          if (this.removeSel === c.id) { this.removePageCard(); return; }
          this.removeSel = c.id; sound.play('cardSlide1', 1.1, 0.6);
          for (const x of grid.querySelectorAll('.premove-card')) x.classList.toggle('sel', +x.dataset.card === c.id);
          const go = wrap.querySelector('.b-page-remove'); if (go) go.disabled = false;
        });
        row.appendChild(b);
      }
      grid.appendChild(row);
    }
    wrap.appendChild(grid);
    const left = (v.page_remove.n || 1) > 1 ? ` (${v.page_remove.n})` : '';
    const bar = h('div', 'pack-head pages-head', `<div class="pack-name">Remove a card${left}</div><div class="pack-choose">Page prize: choose one to remove from your deck</div>`);
    const go = h('button', 'btn red b-page-remove', 'Remove'); go.type = 'button';
    go.disabled = this.readOnly || this.locked || !(this.removeSel >= 0);
    go.addEventListener('click', () => this.removePageCard());
    bar.appendChild(go);
    wrap.appendChild(bar);
    ov.appendChild(wrap);
  }
  /** Remove the raised card (the "remove a card" prize). */
  removePageCard() {
    if (this.readOnly || this.locked || !this.view || this.view.state !== 'PAGE_REMOVE' || !(this.removeSel >= 0)) return false;
    this.act({ type: 'page_remove', id: this.removeSel }, 'button');
    return true;
  }
  /** Keys 1-3 on the Pages screen: raise that Page (again: take it). */
  keyPage(i) {
    if (this.readOnly || !this.view || this.view.state !== 'PAGES' || !this.view.pages || !this.view.pages.choices[i]) return false;
    const el = this.overlay.querySelector(`.page-card[data-page="${i}"]`);
    if (el) el.click();
    return true;
  }

  renderCashOut(ov, v) {
    ov.classList.add('ov-eval');
    const panel = h('div', 'eval-panel');
    const b = h('button', 'btn orange big b-cashout', `Cash Out: <span class="money">$${fmt(v.round_eval.total)}</span>`); b.type = 'button';
    b.disabled = this.readOnly || this.locked;
    b.addEventListener('click', () => this.act({ type: 'cash_out' }, 'coin1'));
    panel.appendChild(b);
    const rows = h('div', 'eval-rows');
    for (const r of v.round_eval.rows || []) {
      let label = '';
      if (r.name === 'blind1') {
        const key = r.blind || (v.blind && v.blind.key);
        const ch = Object.values(v.choices || {}).find((c) => c.key === key);
        const name = (ch && ch.name) || (BLINDS[key] && BLINDS[key].name) || (v.blind && v.blind.name) || 'Blind';
        const chips = (v.blind && v.blind.key === key && v.blind.chips) || (ch && ch.chips) || 0;
        label = `<span class="ev-blind">${esc(name)}</span><span class="ev-sub">Score at least ${fmt(chips)}</span>`;
      } else if (r.name === 'hands') label = `<b class="blue">${r.disp}</b> Remaining Hands <span class="ev-sub">($1 each)</span>`;
      else if (r.name === 'discards') label = `<b class="red">${r.disp}</b> Remaining Discards`;
      else if (r.name === 'interest') label = `<b class="money">${r.disp}</b> interest per <b class="money">$5</b> <span class="ev-sub">(${(r.page_cap || v.interest_cap || 25) / 5} max)</span>`;
      else if (/^joker/.test(r.name)) label = esc((CENTERS[r.center] && CENTERS[r.center].name) || 'Joker');
      else if (/^tag/.test(r.name)) label = esc((TAGS[r.tag] && TAGS[r.tag].name) || 'Tag');
      else if (r.name === 'page') label = `Page prize <span class="ev-sub">${esc(r.prize || '')}</span>`;
      else label = esc(r.name);
      const amt = r.dollars <= 0 ? '<span class="muted">-</span>' : (r.dollars <= 9 ? '$'.repeat(r.dollars) : '$' + fmt(r.dollars));
      const row = h('div', 'eval-row' + (r.name === 'blind1' ? ' first' : ''), `<div class="ev-l">${label}</div><div class="ev-r money">${amt}</div>`);
      rows.appendChild(row);
    }
    panel.appendChild(rows);
    ov.appendChild(panel);
  }

  renderShop(ov, v) {
    ov.classList.add('ov-shop');
    const W = this.R.overlay.w, Hh = this.R.overlay.h;
    const panel = h('div', 'shop-panel');
    const sign = document.createElement('canvas'); sign.width = 226; sign.height = 114; sign.className = 'shop-sign';
    this.shopSign = sign;
    panel.appendChild(sign);
    const btns = h('div', 'shop-btns');
    const nb = h('button', 'btn red big b-next', 'Next<br>Round'); nb.type = 'button';
    nb.disabled = this.readOnly || this.locked;
    nb.addEventListener('click', () => this.act({ type: 'next_round' }, 'button'));
    const rb = h('button', 'btn green big b-reroll', `Reroll<br><span class="money">$${v.reroll_cost}</span>`); rb.type = 'button';
    rb.disabled = this.readOnly || this.locked || !(v.legal && v.legal.can_reroll);
    rb.addEventListener('click', () => this.act({ type: 'reroll_shop' }, 'coin2'));
    btns.append(nb, rb);
    panel.appendChild(btns);
    const vl = h('div', 'shop-vlabel', `ANTE ${v.ante} VOUCHER`);
    panel.appendChild(vl);
    ov.appendChild(panel);
    // slot rects in stage coords (cards are positioned by layout())
    const ox = this.R.overlay.x, oy = this.R.overlay.y;
    if (this.mode === 'landscape') {
      const bw = 200;
      this.shopRects = {
        jokers: { x: ox + bw + 40, y: oy + 96, w: W - bw - 60, h: this.ch },
        voucher: { x: ox + 30, y: oy + Hh - this.ch - 60, w: this.cw + 40, h: this.ch },
        boosters: { x: ox + W * 0.45, y: oy + Hh - this.ch - 60, w: W * 0.5, h: this.ch },
      };
      vl.style.left = '30px'; vl.style.top = (Hh - 52) + 'px'; vl.style.width = (this.cw + 40) + 'px';
    } else {
      const y2 = SHOP_P.row1 + this.ch + SHOP_P.rowGap; // (resize() keeps the canvas tall enough for y2 + ch + SHOP_P.below)
      this.shopRects = {
        jokers: { x: ox + 190, y: oy + SHOP_P.row1, w: W - 200, h: this.ch },
        voucher: { x: ox + 20, y: oy + y2, w: this.cw + 40, h: this.ch },
        boosters: { x: ox + 210, y: oy + y2, w: W - 220, h: this.ch },
      };
      vl.style.left = '20px'; vl.style.top = (y2 + this.ch + 10) + 'px'; vl.style.width = (this.cw + 40) + 'px';
    }
  }

  renderPack(ov, v) {
    ov.classList.add('ov-pack');
    const kind = v.pack_kind || 'Booster';
    const name = packName(kind, v.state);
    const hd = h('div', 'pack-head', `<div class="pack-name">${esc(name)}</div><div class="pack-choose">Choose <b>${v.pack_choices || 1}</b></div>`);
    const sk = h('button', 'btn grey b-skip-pack', 'Skip'); sk.type = 'button';
    sk.disabled = this.readOnly || this.locked || !!v.pack_no_skip; // (view.pack_no_skip: a mod pack that can't be skipped)
    sk.addEventListener('click', () => this.act({ type: 'skip_booster' }, 'button'));
    hd.appendChild(sk);
    // Mod pack buttons (view.mod_buttons with where 'pack'; e.g. BETMMA's Recycle Area discard)
    for (const b of (v.mod_buttons || []).filter((x) => x.where === 'pack')) {
      const el = modButton(b, () => this.act(b.action, 'button'));
      el.disabled = this.readOnly || this.locked || !b.enabled;
      hd.appendChild(el);
    }
    ov.appendChild(hd);
    const showHand = v.state === 'MOD_PACK_HAND' || ((v.state === 'TAROT_PACK' || v.state === 'SPECTRAL_PACK') && (kind === 'Arcana' || kind === 'Spectral'));
    ov.classList.toggle('ov-mod-pack', /^MOD_PACK/.test(v.state));
    const R = this.R;
    if (showHand) {
      // Vanilla's arrangement: the pack's cards, its bar (name / Choose N / Skip) under them, then the hand. The bar must
      // clear the hand row, a picked (raised) hand card included, or the hand covers Skip: when the play area's spot is too
      // low, the hand first drops into the controls row (empty during a pack), then the pack cards and bar rise toward
      // the jokers. (46: room under a picked pack card for its Use button.)
      const barH = (hd.offsetHeight || 74) + 6, clear = Math.round(this.ch * 0.3) + 10;
      let top = R.play.y - (this.mode === 'portrait' ? 6 : 10);
      const need = top + this.ch + 46 + barH + clear - R.hand.y;
      const shift = Math.min(Math.max(0, need), R.controls.h - 4);
      if (need > shift) top = Math.max(R.jokers.y + R.jokers.h + 12, top - (need - shift));
      this.packRect = { x: R.play.x, y: top, w: R.play.w, h: this.ch };
      if (shift > 0) {
        const hand = { ...R.hand, y: R.hand.y + shift };
        // (portrait: the lowered row stops short of the deck in the corner)
        if (this.mode === 'portrait' && hand.y + this.ch + FAN.portrait.droop > R.deck.y - this.ch / 2) hand.w = Math.min(hand.w, R.deck.x - this.cw / 2 - 8 - hand.x);
        this.packHand = { hand, lbl: { x: hand.x + hand.w / 2, y: R.handLbl.y + shift } };
      }
    } else this.packRect = { x: R.play.x, y: (R.play.y + R.hand.y) / 2, w: R.play.w, h: this.ch };
    hd.style.top = (this.packRect.y - R.overlay.y + this.ch + 46) + 'px';
  }

  // ------------------------------------------------- selection + buttons
  refreshSelection() {
    for (const s of this.sprites.values()) {
      if (s.btns && (s.id !== this.sel)) { s.btns.remove(); s.btns = null; }
      if (s.priceTag && !['shop_jokers', 'shop_vouchers', 'shop_booster'].includes(s.area)) { s.priceTag.remove(); s.priceTag = null; }
    }
    // price tags on shop items
    if (this.view && this.view.state === 'SHOP') {
      for (const k of ['shop_jokers', 'shop_vouchers', 'shop_booster']) for (const id of this.areas[k]) {
        const s = this.sprites.get(id); const d = this.data.get(id);
        if (!s || !d) continue;
        if (!s.priceTag) { s.priceTag = h('div', 'price-tag'); s.el.appendChild(s.priceTag); }
        s.priceTag.textContent = '$' + (d.cost != null ? d.cost : '?');
        s.priceTag.classList.toggle('poor', d.cost > this.hud.dollars);
      }
    }
    const s = this.sel != null ? this.sprites.get(this.sel) : null;
    if (s && !this.readOnly && !s.btns) {
      const btns = this.cardButtons(s);
      if (btns) {
        s.btns = btns; s.el.appendChild(btns);
        // (buttons under a card near the table's edge are kept on it: the last card slot's Use ran off a phone's screen)
        if (btns.classList.contains('below')) {
          const k = s.tgt.s || 1, w = btns.offsetWidth * (parseFloat(btns.style.scale) || 1) * k;
          const L = s.tgt.x - w / 2, Rt = s.tgt.x + w / 2;
          const shift = Rt > this.W - 8 ? this.W - 8 - Rt : L < 8 ? 8 - L : 0;
          if (shift) btns.style.marginLeft = (shift / k).toFixed(1) + 'px';
        }
      }
    }
    this.layout();
  }
  cardButtons(s) {
    const d = this.data.get(s.id) || s.d;
    const v = this.view;
    const wrap = h('div', 'card-btns');
    const add = (label, cls, action, snd) => {
      const b = h('button', 'btn ' + cls, label); b.type = 'button';
      b.disabled = this.locked;
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.addEventListener('click', (e) => { e.stopPropagation(); this.act(action, snd); });
      wrap.appendChild(b);
      return b;
    };
    const consumable = isConsumableSet(d.set);
    if (s.area === 'jokers' || s.area === 'consumeables') {
      add(`Sell<br><span class="money">$${d.sell != null ? d.sell : 0}</span>`, 'green sell', { type: 'sell', id: s.id }, 'coin2');
      if (s.area === 'consumeables') add('Use', 'red use', { type: 'use', id: s.id, targets: this.handHighlighted() }, 'button');
      // UNDER THE CARD, on a desktop as on a phone. At its side (the landscape layout's old place) a joker's Sell hung under the
      // next joker, which is drawn over it: only a sliver showed, and a click there picked the next joker; only the last joker
      // of the row could be sold with the mouse. Under the card they cover no other card (micatro_sell_button_test).
      wrap.classList.add('below');
      // (a smaller row, opts.rowScale: the buttons keep their own size)
      if (this.rowScale() < 1) { wrap.style.scale = String(1 / this.rowScale()); wrap.style.transformOrigin = 'center top'; }
    } else if (this.modArea(s.area)) {
      // a mod area's card: the buttons the area offers (Reverie's Cine slots: Sell + Use)
      const btns = this.modArea(s.area).buttons || [];
      if (btns.includes('sell')) add(`Sell<br><span class="money">$${d.sell != null ? d.sell : 0}</span>`, 'green sell', { type: 'sell', id: s.id }, 'coin2');
      if (btns.includes('use') && consumable) add('Use', 'red use', { type: 'use', id: s.id, targets: this.handHighlighted() }, 'button');
      wrap.classList.add('side');
    } else if (s.area === 'shop_jokers' && d.set === 'Booster') {
      add('Open', 'green buy', { type: 'buy', id: s.id }, 'coin1'); wrap.classList.add('below'); // (a pack in a card slot: Reverie's Cine shops)
    } else if (s.area === 'shop_jokers') {
      add(`Buy`, 'green buy', { type: 'buy', id: s.id }, 'coin1');
      if (consumable) add('Buy<br>&amp; Use', 'green buyuse', { type: 'buy', id: s.id, use: true }, 'coin1');
      wrap.classList.add('below');
    } else if (s.area === 'shop_vouchers') {
      add(d.set === 'Booster' ? 'Open' : 'Redeem', 'green buy', { type: 'buy', id: s.id }, 'coin1'); wrap.classList.add('below');
    } else if (s.area === 'shop_booster') {
      add('Open', 'green buy', { type: 'buy', id: s.id }, 'coin1'); wrap.classList.add('below');
    } else if (s.area === 'pack_cards') {
      // A mod may let a pack card be saved to the consumable slots (view_card: reserve / reserve_label),
      // or allow ONLY that (no_use: MoreFluff's Colour cards are taken, never used, from a pack).
      if (!d.no_use) add(d.use_label || (consumable ? 'Use' : 'Select'), 'green buy', { type: 'use', id: s.id, targets: this.handHighlighted() }, 'button');
      if (d.reserve) add(d.reserve_label || 'Save', 'green buy', { type: 'reserve', id: s.id }, 'button');
      wrap.classList.add('below');
    } else if (!(d.mod_actions && d.mod_actions.length) && !(hasModUI() && modAll('cardActions', d).length)) return null;
    // Mod card actions (view_card's mod_actions: [{label, action, disabled?, cls?}]; e.g. BETMMA's Vanish, Balatro Mobile's
    // moves, More Fluff's Planeswalker loyalty abilities — greyed out while they can't be used)
    for (const ma of d.mod_actions || []) { const b = add(esc(ma.label), (ma.cls || 'blue') + ' modact', ma.action, 'button'); if (ma.disabled) b.disabled = true; }
    // Mod UI buttons (client-only, ui/modui.js cardActions: Pokermon's Pokédex)
    if (hasModUI() && d.facing !== 'back') for (const a of modAll('cardActions', d)) {
      const b = h('button', 'btn modui ' + (a.cls || 'blue'), esc(a.label)); b.type = 'button';
      if (a.title) b.title = a.title;
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      b.addEventListener('click', (e) => { e.stopPropagation(); sound.play('button'); a.run(this.uiApi()); });
      wrap.appendChild(b);
    }
    if (!wrap.classList.contains('side') && !wrap.classList.contains('below')) wrap.classList.add('below');
    if (v && !['SHOP'].includes(v.state) && s.area.startsWith('shop')) return null;
    return wrap;
  }
  /** A card whose selection the engine must know (view_card select_action — Bunco's The 8 lifts the hand's
   *  selection limit while it is selected): tell it when the UI selection moves on or off it. */
  syncSel(prev) {
    if (prev === this.sel || this.readOnly) return;
    for (const id of [prev, this.sel]) {
      const d = id != null ? this.data.get(id) : null;
      if (d && d.select_action && this.opts.onAction) this.opts.onAction({ ...d.select_action, on: id === this.sel });
    }
  }
  /** Is the hand pickable now (choosing a hand, or a pack that deals the hand: Arcana / Spectral / a mod's)? */
  handSelectable() { const v = this.view; return !!v && (v.state === 'SELECTING_HAND' || HAND_PACK_STATES.includes(v.state)); }
  /**
   * Keyboard 1–9 / 0: the nth card (0-based) is tapped — the hand's while it is pickable (toggles it), else in a
   * pack without a hand the pack's (picks it, showing its Select / Use button). -> whether a card was there.
   */
  keyPick(n) {
    if (this.readOnly || !this.view) return false;
    const list = this.handSelectable() ? this.areas.hand : PACK_STATES.includes(this.view.state) ? this.areas.pack_cards : null;
    const s = list && list[n] != null ? this.sprites.get(list[n]) : null;
    if (!s || s.leaving) return false;
    this.clickCard(s, 'mouse');
    return true;
  }
  /** Let go of every chosen card: the hand's picks and the picked joker / consumable / shop card (right-click). */
  clearSelection() {
    if (this.readOnly) return false;
    let any = false;
    if (this.sel != null || this.jsel != null) { const prev = this.sel; this.sel = null; this.jsel = null; this.syncSel(prev); this.refreshSelection(); any = true; }
    this.hideTip();
    if (!this.locked && this.handSelectable() && this.handHighlighted().length && this.opts.onAction) { this.opts.onAction({ type: 'highlight', ids: [] }); any = true; }
    if (any) sound.play('cardSlide2', 1, 0.6);
    return any;
  }
  handHighlighted() { return this.areas.hand.filter((id) => { const d = this.data.get(id); return d && d.hl; }); }
  positionCardButtons() { /* buttons live inside the card element; nothing to do */ }

  act(a, snd) {
    if (this.readOnly || this.locked) return;
    if (a.type === 'use' || a.type === 'sell' || a.type === 'buy') a = { ...a };
    if (a.type === 'use') a.targets = this.handHighlighted();
    // the picked joker goes with every Use, Buy & Use included (Pokermon's Energy / items act on it)
    if ((a.type === 'use' || (a.type === 'buy' && a.use)) && this.jsel != null && this.areas.jokers.includes(this.jsel) && this.jsel !== a.id) a.joker_targets = [this.jsel];
    if (snd) sound.play(snd);
    const r = this.opts.onAction ? this.opts.onAction(a) : null;
    if (r && !r.ok && r.error) {
      sound.play('cancel');
      this.toast(errorText(r.error));
      if (a.id != null) { const s = this.sprites.get(a.id); if (s) s.juiceUp(0.3, 0.3); }
    } else if (a.type === 'sell' || a.type === 'buy' || a.type === 'use') { this.sel = null; if (a.type !== 'buy') this.jsel = null; }
  }

  // -------------------------------------------------------- card pointer
  attachCard(s) {
    s.el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || this.drag) return;
      s.hover = true;
      if (!this.locked || this.readOnly) sound.play('paper1', 0.9 + Math.random() * 0.2, 0.35);
      this.showCardTip(s);
    });
    s.el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !s.hover) return;
      const r = s.el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      s.tilt.ty = nx * 22; s.tilt.tx = -ny * 22;
      if (this.view && this.view.amm_petting) this.petTrack(s, e);
    });
    s.el.addEventListener('pointerleave', () => { s.hover = false; s.tilt.tx = s.tilt.ty = 0; if (this.tipFor === s.id && this.sel !== s.id) this.hideTip(); });
  }
  /**
   * AutumnMoodMechanics' petting (api/Petting.lua): circling the mouse 1.75 turns over a card "pets" it. The
   * circle's centre resets every 0.2 s; turning the other way starts over. Fires the 'amm_pet' action
   * (direction: clockwise / counter-clockwise, time: seconds spent circling) — mods react to amm_pet_card.
   */
  petTrack(s, e) {
    const now = performance.now() / 1000;
    const P = this._pet && this._pet.id === s.id ? this._pet : (this._pet = { id: s.id, t0: now, cx: e.clientX, cy: e.clientY, prev: null, total: 0, start: now });
    if (now - P.t0 >= 0.2) { P.t0 = now; P.cx = e.clientX; P.cy = e.clientY; P.prev = null; }
    const dx = e.clientX - P.cx, dy = e.clientY - P.cy;
    if (Math.hypot(dx, dy) < 0.5) { P.prev = null; return; }
    const ang = Math.atan2(dy, dx);
    if (P.prev !== null) {
      let diff = ang - P.prev;
      if (diff > Math.PI) diff -= 2 * Math.PI; else if (diff < -Math.PI) diff += 2 * Math.PI;
      if (P.total !== 0 && diff !== 0 && Math.sign(P.total) !== Math.sign(diff)) { P.total = 0; P.start = now; }
      P.total += diff;
      if (Math.abs(P.total) >= 1.75 * Math.PI) {
        const direction = P.total > 0 ? 'clockwise' : 'counter-clockwise';
        const time = Math.round((now - P.start) * 1000) / 1000;
        P.total = 0; P.start = now;
        s.juiceUp(0.1, 0.1);
        if (!this.readOnly && this.opts.onAction) this.opts.onAction({ type: 'amm_pet', id: s.id, direction, time });
      }
    }
    P.prev = ang;
  }
  toStage(e) { const r = this.stage.getBoundingClientRect(); return { x: (e.clientX - r.left) / this.scale, y: (e.clientY - r.top) / this.scale }; }
  onDown(e) {
    const el = e.target.closest('.card');
    if (!el || e.target.closest('.card-btns')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return; // (a right-click lets go of the picks: never picks a card)
    const id = +el.dataset.id;
    const s = this.sprites.get(id);
    if (!s || s.leaving) return;
    e.preventDefault();
    const p = this.toStage(e);
    this.press = { id, x0: p.x, y0: p.y, t0: performance.now(), pointerId: e.pointerId, moved: false, long: false, type: e.pointerType };
    if (e.pointerType !== 'mouse') {
      this.press.timer = setTimeout(() => {
        if (!this.press || this.press.moved) return;
        this.press.long = true;
        s.hover = true;
        this.showCardTip(s, true);
        if (navigator.vibrate) try { navigator.vibrate(8); } catch (err) { /* ignore */ }
      }, 420);
    }
  }
  onMove(e) {
    const P = this.press;
    if (!P || P.pointerId !== e.pointerId) return;
    const p = this.toStage(e);
    const s = this.sprites.get(P.id);
    if (!s) return;
    if (!P.moved && Math.hypot(p.x - P.x0, p.y - P.y0) > 10) {
      P.moved = true;
      clearTimeout(P.timer);
      const area = s.area;
      const reorderable = !this.readOnly && !this.locked && ['hand', 'jokers', 'consumeables'].includes(area) && this.view &&
        (area !== 'hand' || this.view.state === 'SELECTING_HAND' || PACK_STATES.includes(this.view.state));
      if (reorderable) {
        this.drag = { id: P.id, area, start: this.areas[area].slice(), dx: s.T.x - P.x0, dy: s.T.y - P.y0 };
        // A card whose mod tracks its drags (view `drag_tracked` = the action to send: Pokermon's Capture Disc) records each
        // move's distance in Balatro's units (a card is G.CARD_W = 2.4 * 35 / 41 wide), sent as one action when the drag ends.
        const dv = this.data.get(P.id) || s.d;
        if (dv && dv.drag_tracked && !this.readOnly) this.drag.track = { type: dv.drag_tracked, segs: [], x: p.x, y: p.y };
        s.dragging = true; s.z = 999; this.hideTip();
        if (P.long) s.hover = false;
      }
    }
    if (this.drag && this.drag.id === P.id) {
      const tr = this.drag.track;
      if (tr) {
        const d = Math.hypot(p.x - tr.x, p.y - tr.y) * (2.4 * 35 / 41) / this.cw;
        tr.x = p.x; tr.y = p.y;
        if (d > 0 && tr.segs.length < 4000) tr.segs.push(Math.round(d * 1000) / 1000);
      }
      s.tgt.x = p.x + this.drag.dx; s.tgt.y = p.y + this.drag.dy; s.tgt.r = 0;
      s.el.style.zIndex = 999;
      // live re-slot among siblings
      const ids = this.areas[this.drag.area];
      const others = ids.filter((x) => x !== P.id);
      let idx = others.length;
      for (let i = 0; i < others.length; i++) { const o = this.sprites.get(others[i]); if (o && s.tgt.x < o.T.x) { idx = i; break; } }
      others.splice(idx, 0, P.id);
      if (others.join() !== ids.join()) { this.areas[this.drag.area] = others; this.layout(); }
    }
  }
  onUp(e, cancel) {
    const P = this.press;
    if (!P || P.pointerId !== e.pointerId) return;
    clearTimeout(P.timer);
    this.press = null;
    const s = this.sprites.get(P.id);
    if (this.drag && this.drag.id === P.id) {
      const D = this.drag; this.drag = null;
      if (s) s.dragging = false;
      if (!cancel && D.track && D.track.segs.length && this.opts.onAction) this.opts.onAction({ type: D.track.type, id: D.id, segs: D.track.segs });
      const now = this.areas[D.area];
      if (!cancel && now.join() !== D.start.join()) {
        sound.play('cardSlide2');
        const r = this.opts.onAction ? this.opts.onAction({ type: 'reorder', area: D.area, ids: now.slice() }) : null;
        if (r && !r.ok) this.areas[D.area] = D.start;
      }
      this.layout();
      return;
    }
    if (cancel || !s) return;
    if (P.long) { s.hover = false; return; }
    if (!P.moved) this.clickCard(s, P.type);
  }
  clickCard(s, ptype) {
    const v = this.view;
    if (!v) return;
    if (this.readOnly) { this.showCardTip(s, true); return; }
    if (s.area === 'scry') {
      // (look, don't touch: Pokermon's scry copies can't be hovered or dragged — a tap shows what the card is)
      if (this.tipFor === s.id) this.hideTip(); else this.showCardTip(s, true);
      return;
    }
    if (s.area === 'hand') {
      if (this.locked) return;
      if (v.state === 'SELECTING_HAND' || HAND_PACK_STATES.includes(v.state)) {
        const d = this.data.get(s.id);
        sound.play(d && d.hl ? 'cardSlide2' : 'cardSlide1', 1, 0.6);
        const r = this.opts.onAction && this.opts.onAction({ type: 'highlight', id: s.id });
        if (r && r.ok === false) { s.juiceUp(0.2, 0.2); }
      }
      return;
    }
    if (['jokers', 'consumeables', 'shop_jokers', 'shop_vouchers', 'shop_booster', 'pack_cards'].includes(s.area) || this.modArea(s.area)) {
      sound.play('cardSlide1', 1.1, 0.6);
      const prev = this.sel;
      // tapping the picked joker again while a consumable is chosen un-picks it (Balatro's highlight
      // toggle), leaving the consumable chosen: it used to re-pick it, so a joker tapped just to read
      // it could not be let go of, and the Energy then aimed at it
      if (s.area === 'jokers' && this.jsel === s.id && this.sel !== s.id) { this.jsel = null; this.refreshSelection(); return; }
      this.sel = this.sel === s.id ? null : s.id;
      if (s.area === 'jokers') this.jsel = this.sel === s.id ? s.id : null; // (other areas leave the joker picked)
      this.syncSel(prev);
      this.refreshSelection();
      if (this.sel === s.id) { if (ptype !== 'mouse') this.showCardTip(s, true); s.juiceUp(0.12, 0.1); } else this.hideTip();
    }
  }

  // ---------------------------------------------------------- tooltips
  descFor(id, s) {
    const d = this.data.get(id) || (s && s.d) || {};
    if (d.desc) return d.desc;
    if (d.front || (CENTERS[d.center] && ['Default', 'Enhanced'].includes(CENTERS[d.center].set))) return describePlaying(d);
    return describeCenterFallback(d.center);
  }
  showCardTip(s, sticky) {
    let desc = this.descFor(s.id, s);
    if (!desc) return;
    this.tipSig = JSON.stringify(desc);
    const d = this.data.get(s.id) || s.d;
    // its win sticker, explained (Balatro: info_queue <colour>_sticker)
    // (a Pokermon run's special sticker: "Nuzlocke win — Gold Stake")
    const st = d && d.set === 'Joker' && d.facing !== 'back' ? winStickerInfo(d.win_key || d.center) : null;
    const sd = st && !st.special && (LOC.descriptions.Other[st.stake.toLowerCase() + '_sticker'] || STICKER_TEXT[st.stake]);   // (Elite: Pokermon's text)
    if (sd) desc = { ...desc, info: [...(desc.info || []), { key: st.stake.toLowerCase() + '_sticker', name: sd.name, lines: sd.text }] };
    else if (st && st.special) desc = { ...desc, info: [...(desc.info || []), { key: 'win_sticker_' + st.category, name: st.label, lines: ['Used this Joker to win a', '{C:attention}' + st.label.replace(/ win — .*/, '') + '{} run on', '{C:attention}' + st.stake + ' Stake{} difficulty', '{C:inactive}(' + st.special.pokemon + ' sticker)'] }] };
    let extra = '';
    if (d.perish_tally != null && d.perishable) extra += `<div class="tip-note">Perishable: ${d.perish_tally} rounds left</div>`;
    this.renderTip(desc, d, extra);
    this.tipFor = s.id;
    this.placeTip(s.T.x, s.T.y, s.area, s.btns);
  }
  renderTip(desc, d, extra = '') {
    const all = desc.badges || [];
    const isMod = (b) => typeof b === 'object' && b && b.key === 'mod';
    const badges = all.filter((b) => !isMod(b)).map((b) => {
      const txt = typeof b === 'string' ? b : (b.label || b.text || b.name || b.key || '');
      const key = typeof b === 'object' && b.key ? b.key : String(txt).toLowerCase();
      return `<span class="badge${/^(foil|holographic|polychrome|negative)$/i.test(key) ? ' ed' : ''}" style="background:${badgeColour(b, key, txt)}">${esc(txt)}</span>`;
    }).join('');
    // the mod badge sits small under the card-type badges (Steamodded style)
    const modB = all.filter(isMod).map((b) => `<span class="badge mod-badge" style="background:${cssColour(b.colour || b.color) || '#4f6367'}">${esc(b.label || b.mod || 'Mod')}</span>`).join('');
    const body = (lines0, colours, imgs) => (lines0 || []).map((l, i) => {
      // a mod's picture in place of a line (desc.imgs [{at, src, w, h, frames, fps}]: More Fluff's Lettergem D / G / Z draw
      // an animated sprite there — SMODS generate_ui); a 2x horizontal strip of `frames` w x h frames
      const im = imgs && imgs.find((x) => x.at === i);
      if (im) {
        const k = Math.min(2, 320 / im.w), w = Math.round(im.w * k), h = Math.round(im.h * k), n = im.frames || 1;
        return `<div class="tip-img" style="width:${w}px;height:${h}px;margin:2px auto;background:url('${esc(im.src)}') 0 0/${w * n}px ${h}px no-repeat;image-rendering:pixelated;--tw:${-w * n}px;${n > 1 ? `animation:mf-tipimg ${(n / (im.fps || 10)).toFixed(2)}s steps(${n}) infinite` : ''}"></div>`;
      }
      return l === '' ? '<div class="tip-gap"></div>' : `<div>${markup(l, colours)}</div>`;
    }).join('');
    const lines = body(desc.lines, desc.colours, desc.imgs);
    const info = (desc.info || []).filter((x) => x && (x.lines || []).length).slice(0, 3)
      .map((x) => `<div class="tip-info"><div class="ti-name">${titleHtml(x.name || '', x.colours)}</div><div class="tip-body">${body(x.lines)}</div></div>`).join('');
    // the title runs through markup like the body: a playing card's is " {C:light_black}6 of {V:1}Hearts " (Balatro's
    // loc playing_card), drawn on a white pill like Balatro's card_h_popup (it was escaped, so the codes showed)
    const pc = isPlayingDesc(desc);
    const title = titleHtml(desc.name || (d && d.name) || '', desc.name_colours || desc.colours);
    this.tip.innerHTML = `<div class="tip-main"><div class="tip-name${pc ? ' pc' : ''}">${pc ? `<span class="tip-pc">${title}</span>` : title}</div>${lines ? `<div class="tip-body">${lines}</div>` : ''}${extra}${badges ? `<div class="tip-badges">${badges}</div>` : ''}${modB ? `<div class="tip-modbadges">${modB}</div>` : ''}</div>${info}`;
    this.tip.style.display = '';
    // A tooltip wider than the board (a phone in portrait: the card + three info boxes ran off the right edge) wraps its
    // boxes onto another row; one that fits is left exactly as it was.
    this.tip.style.flexWrap = ''; this.tip.style.maxWidth = ''; this.tip.style.justifyContent = '';
    if (this.W && this.tip.scrollWidth > this.W - 16) {
      this.tip.style.flexWrap = 'wrap'; this.tip.style.maxWidth = (this.W - 16) + 'px'; this.tip.style.justifyContent = 'center';
    }
  }
  placeTip(x, y, area, btns) {
    const tw = this.tip.offsetWidth, th = this.tip.offsetHeight;
    let tx = x - tw / 2, ty;
    let under = y + this.ch * 0.55 + 12;
    const over = y - this.ch * 0.6 - th - 14;
    // The selected card's own buttons (Sell / Use / Dex / Buy) must stay reachable: in portrait they
    // hang UNDER the card, exactly where a joker's tooltip went (a tester couldn't press Sell or Dex).
    // Below the card means below its buttons; if that runs off the screen, go above the card.
    let bTop = null, bBot = null;
    if (btns && btns.isConnected && btns.offsetHeight) {
      const c = this.elCenter(btns);
      bTop = c.y - c.h / 2; bBot = c.y + c.h / 2;
      if (bBot > y) under = Math.max(under, bBot + 10);
    }
    const hitsBtns = (t) => bTop != null && t < bBot && t + th > bTop;
    const below = area === 'jokers' || area === 'consumeables';
    if (below) ty = under; else ty = over;
    if (ty < 8) ty = under;
    if (ty + th > this.SH - 8) ty = Math.max(8, over);
    if (hitsBtns(ty)) ty = !hitsBtns(Math.max(8, over)) && over >= 8 ? over : under; // never on the buttons
    tx = Math.max(8, Math.min(this.W - tw - 8, tx));
    this.tip.style.transform = `translate(${tx}px,${ty}px)`;
  }
  elCenter(el) {
    const r = el.getBoundingClientRect(), sr = this.stage.getBoundingClientRect();
    return { x: (r.left + r.width / 2 - sr.left) / this.scale, y: (r.top + r.height / 2 - sr.top) / this.scale, h: r.height / this.scale };
  }
  showTagTip(t, el) {
    const desc = t.desc || { name: (TAGS[t.key] && TAGS[t.key].name) || t.key, lines: (LOC.descriptions.Tag[t.key] && LOC.descriptions.Tag[t.key].text) || [] };
    this.renderTip(desc, null);
    const c = this.elCenter(el);
    this.tipFor = 'tag';
    this.placeTipAt(c.x, c.y, c.h);
  }
  showBlindTip(b, el) {
    const desc = b.desc || { name: b.name, lines: [] };
    this.renderTip({ name: desc.name || b.name, lines: desc.lines || [] }, null);
    const c = this.elCenter(el);
    this.tipFor = 'blind';
    this.placeTipAt(c.x, c.y, c.h);
  }
  placeTipAt(x, y, hh) {
    const tw = this.tip.offsetWidth, th = this.tip.offsetHeight;
    let ty = y - hh / 2 - th - 10;
    if (ty < 8) ty = y + hh / 2 + 10;
    const tx = Math.max(8, Math.min(this.W - tw - 8, x - tw / 2));
    this.tip.style.transform = `translate(${tx}px,${ty}px)`;
  }
  hideTip() { this.tip.style.display = 'none'; this.tipFor = null; }

  // --------------------------------------------------- popups & feedback
  popup(id, text, colour, kind) {
    const s = this.sprites.get(id);
    let x, y, below = false;
    // (a smaller card — the scry view, a mod area — gets its popup at its own top / bottom edge)
    if (s) { const hh = this.ch * 0.5 * (s.tgt.s || 1); x = s.T.x; below = s.area === 'jokers' || s.area === 'consumeables'; y = below ? s.T.y + hh + 6 : s.T.y - hh - 8; }
    else { x = this.R.play.x + this.R.play.w / 2; y = this.R.play.y; }
    const p = h('div', 'popup' + (below ? ' below' : '') + (kind ? ' ' + kind : ''));
    p.textContent = text;
    if (kind === 'dark-ed') p.classList.add('dark-ed'); else p.style.background = colour;
    p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.animationDuration = (0.95 / Math.max(0.5, this.speed * 0.75)) + 's';
    this.popLayer.appendChild(p);
    setTimeout(() => p.remove(), 1400);
  }
  floatText(el, text, cls) {
    const c = this.elCenter(el);
    const p = h('div', 'popup float ' + (cls || ''));
    p.textContent = text;
    p.style.left = c.x + 'px'; p.style.top = (c.y - c.h / 2) + 'px';
    this.popLayer.appendChild(p);
    setTimeout(() => p.remove(), 1400);
  }
  attn(text, colour) {
    const a = this.attention;
    a.textContent = text;
    a.style.color = colour || '#fff';
    a.classList.remove('show'); void a.offsetWidth; a.classList.add('show');
  }
  toast(msg) {
    const t = this.toastEl;
    t.textContent = msg;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  setBanner(html) { if (!html) { this.banner.style.display = 'none'; return; } this.banner.innerHTML = html; this.banner.style.display = ''; }
  setLocked(on) {
    this.locked = !!on;
    this.stage.classList.toggle('locked', this.locked);
    if (this.view) this.renderHud();
    for (const b of this.overlay.querySelectorAll('button')) if (on) b.disabled = true;
    if (!on && this.view) { this.renderOverlay(); this.refreshSelection(); }
  }

  /** Tween the round score display. */
  tweenScore(to, dur) {
    const from = this.shownScore, t0 = performance.now();
    // (big-number scoring: a Decimal / "1.234e450" score jumps straight there — no tween past 1e308)
    if (typeof from !== 'number' || typeof to !== 'number' || !isFinite(to - from)) { this.shownScore = to; this.H.score.textContent = fmt(to); return; }
    const step = () => {
      const p = Math.min(1, (performance.now() - t0) / (dur * 1000));
      this.shownScore = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      this.H.score.textContent = fmt(this.shownScore);
      if (p < 1) requestAnimationFrame(step);
    };
    step();
  }

  // ------------------------------------------------- sequence (event) API
  beginSequence(finalView) {
    this._finalView = finalView;
    this.syncModAreas(finalView);
    for (const k of this.vis()) for (const c of (finalView.areas && finalView.areas[k]) || []) this.pending.set(c.id, c);
    this.sel = null; this.refreshSelection(); this.hideTip();
  }
  /**
   * A booster opens mid-sequence (open_booster, or its first card dealt into the pack): the table switches to the
   * pack screen NOW — the shop / blind choice slides away and the cards deal into the pack area (an Arcana / Spectral
   * pack's hand into the hand row) — rather than at the end of the action, so the opening is never drawn over the
   * shop. The sequence's final view says which pack (state, kind, choices, ...); the rest of the table stays as
   * shown until the sequence's setView. Shop packs, skip-tag packs, packs from tags / jokers / mods; live play,
   * replays and spectating alike (they all play the same event stream through ui/player.js).
   */
  enterPackView() {
    const f = this._finalView, v = this.view;
    if (!f || !v || !PACK_STATES.includes(f.state) || PACK_STATES.includes(v.state)) return;
    this.view = { ...v, state: f.state, pack_kind: f.pack_kind, pack_choices: f.pack_choices,
      pack_no_skip: f.pack_no_skip, pack_colours: f.pack_colours, mod_buttons: f.mod_buttons, bunc_virtual: f.bunc_virtual, hand_limit: f.hand_limit };
    sound.setTrack(f.music || null);
    for (const s of this.sprites.values()) if (s.priceTag) { s.priceTag.remove(); s.priceTag = null; } // (the shop's price tags go with it)
    this.renderHud();
    this.renderOverlay();
    this.refreshSelection();
    this.layout();
    this.setBackground(this.view);
  }
  areaOf(id) { for (const k of this.vis()) if (this.areas[k].includes(id)) return k; return null; }
  removeFromAreas(id) { for (const k of this.vis()) { const i = this.areas[k].indexOf(id); if (i >= 0) this.areas[k].splice(i, 1); } }

  /** Apply one UI event; returns how long (seconds at 1×) the player should wait after it. */
  applyEvent(ev) {
    const sp = this.speed;
    if (this.opts.onEvent) { try { this.opts.onEvent(ev); } catch (e) { /* feedback hooks never break playback */ } }
    switch (ev.type) {
      case 'move': {
        const id = ev.card, to = ev.to;
        if (to === 'pack_cards') this.enterPackView(); // (a pack a mod opens without open_booster: Bunco's voucher)
        const from = this.areaOf(id);
        this.removeFromAreas(id);
        if (this.vis().includes(to)) {
          let s = this.sprites.get(id);
          if (s && s.leaving) { this.destroySprite(id); s = null; }
          if (ev.front) this.areas[to].unshift(id); else this.areas[to].push(id);
          if (!s) {
            if (!this.data.has(id) && this.pending.has(id)) this.data.set(id, this.pending.get(id));
            if (!this.data.has(id)) this.data.set(id, { id, facing: 'back' });
            s = this.spawn(id, to, false);
          }
          s.area = to;
          if (to === 'play') { const d = this.data.get(id); if (d) this.data.set(id, { ...d, hl: false }); }
          this.layout();
          if (to === 'hand') { sound.play('card1', 0.9 + Math.random() * 0.2, 0.5); return from === 'play' ? 0.05 : 0.08; }
          if (to === 'play') { sound.play('cardSlide1', 1, 0.7); return 0.12; }
          if (to === 'jokers' || to === 'consumeables') { sound.play('card1'); return 0.2; }
          return 0.04;
        }
        if (this.sprites.has(id)) {
          this.retire(id, to === 'discard' ? 'discard' : 'deck');
          this.layout();
          return to === 'discard' ? 0.06 : 0.035;
        }
        return 0;
      }
      case 'scoring_hand': {
        this.raised = new Set(ev.cards || []);
        this.layout();
        this.hud.hand.name = ev.disp || ev.hand || ''; this.renderHandBox();
        return 0.25;
      }
      case 'hand_text': {
        const hh = this.hud.hand;
        hh.total = null;
        if (ev.handname != null) { hh.name = ev.handname; hh.level = ev.level; }
        if (ev.chips != null && ev.chips !== hh.chips) { hh.chips = ev.chips; this.bump(this.H.chips); }
        if (ev.mult != null && ev.mult !== hh.mult) { hh.mult = ev.mult; this.bump(this.H.mult); }
        this.renderHandBox();
        if (ev.modded) { this.bump(this.H.blind); return 0.3; }
        return ev.handname != null ? 0.35 : 0.02;
      }
      case 'status': return this.statusEvent(ev);
      case 'juice': { const s = this.sprites.get(ev.card); if (s) s.juiceUp(); return 0; }
      case 'hand_total': {
        this.hud.hand.chips = ev.chips; this.hud.hand.mult = ev.mult;
        this.hud.hand.total = ev.total; this.renderHandBox(); this.bump(this.H.handBox);
        sound.play('chips2', 1, 0.8);
        return 0.55;
      }
      case 'chips': {
        sound.play(ev.add ? 'chips1' : 'chips2', 1, ev.add ? 0.9 : 0.4);
        this.hud.chips = ev.total;
        this.tweenScore(ev.total, 0.5 / sp);
        if (ev.add) { this.bg.pulse(0.5); this.bump(this.H.score.parentNode); }
        this.hudHand(null); setTimeout(() => this.renderHandBox(), 300 / sp);
        return ev.add ? 0.6 : 0.05;
      }
      case 'dollars': {
        this.hud.dollars = ev.total;
        this.H.dollars.textContent = '$' + fmt(ev.total);
        this.bump(this.H.dollars);
        if (ev.mod) this.floatText(this.H.dollars, (ev.mod > 0 ? '+$' : '-$') + fmt(Math.abs(ev.mod)), ev.mod > 0 ? 'money' : 'red');
        if (ev.mod > 0) sound.play('coin' + (1 + Math.floor(Math.random() * 3)), 1, 0.5);
        return 0.12;
      }
      case 'hands': this.hud.hands = ev.total; this.H.hands.textContent = ev.total; this.bump(this.H.hands); return 0.05;
      case 'discards': this.hud.discards = ev.total; this.H.discards.textContent = ev.total; this.bump(this.H.discards); return 0.05;
      case 'round': this.hud.round = ev.total; this.H.round.textContent = ev.total; this.bump(this.H.round); return 0.1;
      case 'ante': this.hud.ante = ev.total; this.H.ante.textContent = ev.total; this.bump(this.H.ante); return 0.2;
      case 'level_up': {
        const hh = this.hud.hand;
        hh.total = null; hh.name = ev.hand; hh.level = ev.level; hh.chips = ev.chips; hh.mult = ev.mult;
        this.renderHandBox(); this.bump(this.H.handBox); this.bump(this.H.chips); this.bump(this.H.mult);
        sound.play('multhit1', 1.1, 0.6);
        if (ev.card != null) { const s = this.sprites.get(ev.card); if (s) s.juiceUp(); }
        return ev.instant ? 0.1 : 0.7;
      }
      case 'dissolve': {
        // A card destroyed straight from the deck (Pokermon's Meteorite): it rises out of the deck face up, then burns,
        // so the player sees what was lost (engine core.js start_dissolve sends its view).
        if (!this.sprites.has(ev.card) && ev.from === 'deck' && ev.view) {
          const d = { ...ev.view, facing: undefined, hl: false };
          const s = new CardSprite(ev.card, d, this);
          s.area = 'deck_out'; s.leaving = true; s.z = 50;
          this.sprites.set(ev.card, s); this.layer.appendChild(s.el);
          const p = this.deckPos(); s.place(p.x, p.y, 0, 1);
          s.tgt.x = p.x - this.cw * 1.2; s.tgt.y = p.y - this.ch * 0.8; s.tgt.r = -0.08; s.tgt.s = 1.1;
          sound.play('card1', 1, 0.6);
          const sp1 = Math.max(1, sp * 0.6);
          setTimeout(() => {
            sound.play('whoosh2', 1, 0.5); sound.play('crumple' + (1 + Math.floor(Math.random() * 5)), 1, 0.5);
            s.startDissolve(0.8 / sp1, () => this.destroySprite(ev.card));
          }, 450 / sp1);
          return 0.9 / sp1;
        }
        const s = this.sprites.get(ev.card);
        this.removeFromAreas(ev.card);
        if (s && !s.leaving) {
          s.leaving = true; s.juiceUp(0.2);
          sound.play('whoosh2', 1, 0.5); sound.play('crumple' + (1 + Math.floor(Math.random() * 5)), 1, 0.5);
          s.startDissolve(0.7 / Math.max(1, sp * 0.6), () => this.destroySprite(ev.card));
          this.layout();
          return ev.reason === 'sold' ? 0.15 : 0.35;
        }
        return 0;
      }
      case 'shatter': {
        const s = this.sprites.get(ev.card);
        this.removeFromAreas(ev.card);
        if (s && !s.leaving) { s.leaving = true; sound.play('glass' + (1 + Math.floor(Math.random() * 4))); s.shatter(this.popLayer, () => this.destroySprite(ev.card)); }
        this.layout();
        return 0.4;
      }
      case 'flip': {
        const s = this.sprites.get(ev.card);
        if (s) {
          // ev.view: the card as it is at this flip (engine/core.js emit); older event streams lack it.
          const nd = ev.view ? { ...ev.view, hl: (this.data.get(ev.card) || s.d).hl }
            : { ...(this.pending.get(ev.card) || this.data.get(ev.card) || s.d), facing: ev.facing === 'back' ? 'back' : undefined };
          this.data.set(ev.card, nd);
          s.startFlip(nd, 0.28 / Math.max(1, sp * 0.7));
          sound.play('card1', 1.1, 0.4);
          // turning back up a card changed while face down (a tarot's flip-change-flip): Balatro's 0.15 a
          // card, so the new face is seen before the cards move on (an Arcana pack's hand returns to the deck)
          if (nd.facing !== 'back' && s.changedDown) { s.changedDown = false; return 0.15; }
          return 0.06;
        }
        return 0;
      }
      case 'card_changed': case 'edition': case 'seal': {
        // Redraw the card now, as the engine changed it (ev.view): an Empress / Justice / Talisman / Aura /
        // Strength shows on the card in hand — even one that has gone back to the deck by the end of the
        // action (an Arcana pack's hand). Older event streams without ev.view fall back to the final view.
        const s = this.sprites.get(ev.card);
        const nd = ev.view || this.pending.get(ev.card);
        if (s && nd) {
          const cur = this.data.get(ev.card) || {};
          const merged = ev.view ? { ...ev.view, hl: cur.hl }
            : { ...nd, facing: cur.facing === 'back' && ev.type !== 'card_changed' ? 'back' : nd.facing, hl: cur.hl };
          this.data.set(ev.card, merged); s.updateData(merged);
          if (merged.facing === 'back') s.changedDown = true;
          if (ev.type !== 'card_changed') { s.juiceUp(0.3); return 0.35; }
          s.juiceUp(0.15);
        }
        return s ? 0.08 : 0;
      }
      case 'sound': sound.play(ev.sound, ev.per || 1, ev.vol == null ? 1 : ev.vol); return 0;
      case 'use': {
        const s = this.sprites.get(ev.card);
        if (s) { s.z = 900; s.tgt.x = this.R.play.x + this.R.play.w / 2; s.tgt.y = this.R.play.y + this.ch / 2; s.juiceUp(0.3); }
        sound.play('tarot1', 1, 0.6);
        return 0.45;
      }
      case 'bought': { const s = this.sprites.get(ev.card); if (s) { s.juiceUp(0.2); if (s.priceTag) { s.priceTag.remove(); s.priceTag = null; } } return 0.1; }
      case 'open_booster': { sound.play('cardFan2', 1, 0.7); const s = this.sprites.get(ev.card); if (s) s.juiceUp(0.4); this.enterPackView(); return 0.35; }
      case 'redeem': { sound.play('coin1'); const s = this.sprites.get(ev.card); if (s) { s.juiceUp(0.5); s.tgt.s = 1.25; } this.attn('Voucher redeemed!', '#fd682b'); return 0.6; }
      case 'skip_blind': sound.play('whoosh1', 1, 0.6); return 0.35;
      case 'blind': {
        if (ev.action === 'set' && ev.key) {
          this.overlay.innerHTML = ''; this.overlay.className = 'overlay';
          const proto = BLINDS[ev.key] || {};
          const fin = this.pending.size && this._finalView && this._finalView.blind && this._finalView.blind.key === ev.key ? this._finalView.blind : null;
          this.renderBlindPanel({ key: ev.key, name: ev.name || proto.name, chips: ev.chips, dollars: ev.dollars, boss: !!ev.boss, colour: proto.boss_colour, pos: proto.pos, desc: fin && fin.desc }, 'SELECTING_HAND');
          this.bump(this.H.blind);
          this.bg.set(backgroundFor('SELECTING_HAND', { boss: !!ev.boss, colour: proto.boss_colour, showdown: ev.showdown }));
          this.bg.pulse(0.7);
          return 0.45;
        }
        if (ev.action === 'disable') { this.bump(this.H.blind); this.attn('Blind disabled!', '#4bc292'); return 0.5; }
        // a mod's suspension (Pokermon's Spore: the Boss Blind is off until the round's first hand has scored)
        if (ev.action === 'suspend') { this.bump(this.H.blind); this.attn('Blind disabled for this hand!', '#4bc292'); return 0.5; }
        if (ev.action === 'resume') { this.bump(this.H.blind); this.attn('The Blind is back!', '#fe5f55'); return 0.4; }
        if (ev.action === 'defeat') { this.bump(this.H.blind); return 0.2; }
        // a requirement changed mid-round (Pokermon's Poison Gas, Mika's Grudgeful): the HUD's "Score at least" shows it at that moment
        if (ev.action === 'chips' && ev.chips != null) { this.H.bTarget.textContent = fmt(ev.chips); this.bump(this.H.blind); return 0.3; }
        return 0;
      }
      case 'blind_alert': this.bump(this.H.blind); return 0.2;
      case 'blind_hook': return 0.2;
      case 'explode': {
        const s = this.sprites.get(ev.card);
        this.removeFromAreas(ev.card);
        if (s && !s.leaving) { s.leaving = true; sound.play('explosion1', 1, 0.6); s.juiceUp(0.5); s.startDissolve(0.5, () => this.destroySprite(ev.card)); }
        this.layout();
        return 0.4;
      }
      case 'materialize': { const s = this.sprites.get(ev.card); if (s && !s.leaving) s.startMaterialize(0.4 / Math.max(1, sp * 0.6)); return 0.1; }
      case 'juice_until': { const s = this.sprites.get(ev.card); if (s) s.juiceUp(0.1, 0.1); return 0; }
      case 'nope': this.popup(ev.card, 'Nope!', '#4bc292'); return 0.6;
      case 'tag_yep': case 'tag_nope': case 'tag_juice': return 0.2;
      case 'balanced': this.hud.hand.chips = ev.chips; this.hud.hand.mult = ev.mult; this.renderHandBox(); this.bump(this.H.handBox); return 0.6;
      case 'redeemed': return 0.2;
      case 'pack_opened': return 0.2;
      case 'pages_open': sound.play('cardSlide1', 0.9, 0.7); return 0.1;
      case 'page_picked': {
        // the pick, for the player, a spectator and a replay alike: the chosen Page rises and glows, the others fade
        const cards = this.overlay.querySelectorAll('.page-card');
        cards.forEach((c) => { c.classList.toggle('picked', +c.dataset.page === ev.index); c.classList.toggle('passed', +c.dataset.page !== ev.index); c.classList.remove('sel'); });
        sound.play('card1', 1, 0.8);
        return cards.length ? 0.7 : 0;
      }
      case 'page_removed': {
        // (the "remove a card" prize: the chosen card burns away)
        const el = this.overlay.querySelector(`.premove-card[data-card="${ev.card}"]`);
        if (el) el.classList.add('gone');
        sound.play('tarot1', 1, 0.7);
        return el ? 0.6 : 0;
      }
      case 'page_remove_open': sound.play('cardSlide1', 0.9, 0.7); return 0.1;
      case 'page_rule': return 0;
      case 'boss_rerolled': sound.play('whoosh2'); return 0.35;
      case 'attention': this.attn(ev.text); return 0.6;
      case 'blind_juice': this.bump(this.H.blind); return 0;
      case 'not_allowed': this.attn('Not Allowed!', '#fe5f55'); sound.play('cancel'); return 0.6;
      case 'no_space': this.toast('No space!'); return 0.2;
      case 'run_badge': this.runBadgeToast(ev); return 0.3;
      case 'run_badge_warn': this.runBadgeToast(ev, true); return 0.2;
      case 'win': sound.play('win'); this.attn('You Win!', '#f3b958'); return 0.9;
      case 'game_over': sound.play('gong', 0.8, 0.6); return 0.4;
      case 'round_eval': sound.play('timpani', 1, 0.4); return 0.2;
      case 'highlight': {
        const ids = new Set(ev.ids || []);
        for (const id of this.areas.hand) { const d = this.data.get(id); if (d) this.data.set(id, { ...d, hl: ids.has(id) }); }
        this.layout(); return 0;
      }
      case 'sorted': {
        if (ev.area && this.areas[ev.area] && Array.isArray(ev.ids)) {
          const cur = new Set(this.areas[ev.area]);
          this.areas[ev.area] = ev.ids.filter((id) => cur.has(id)).concat(this.areas[ev.area].filter((id) => !ev.ids.includes(id)));
          this.layout();
        }
        return 0.05;
      }
      default: return (hasModUI() && modFirst('onEvent', ev, this)) || 0; // (a mod's own animation: Pokermon's evolution)
    }
  }
  /** What a mod UI gets to open its screens with (ui/screens.js modApi, via main.js). */
  uiApi() { return this.opts.uiApi ? this.opts.uiApi() : null; }

  statusEvent(ev) {
    const t = ev.eval_type;
    const s = this.sprites.get(ev.card);
    let text = '', col = STATUS_COL[t] || '#ff9a00', snd = 'generic1', vol = 1, delay = 0.65, kind = '';
    const amt = ev.amt;
    if (t === 'debuff') { text = 'Debuffed!'; snd = 'cancel'; }
    else if (t === 'chips') { text = '+' + fmt(amt); snd = 'chips1'; delay = 0.6; }
    else if (t === 'mult' || t === 'h_mult') { text = '+' + fmt(amt) + ' Mult'; snd = 'multhit1'; }
    else if (t === 'x_mult' || t === 'h_x_mult') { text = 'X' + fmt(amt) + ' Mult'; snd = 'multhit2'; vol = 0.7; }
    else if (t === 'dollars') { text = (amt < 0 ? '-$' : '$') + fmt(Math.abs(amt)); snd = 'coin3'; if (amt < 0) col = '#fe5f55'; }
    else if (t === 'swap') { text = 'Swapped!'; }
    else {
      snd = ev.edition ? 'foil2' : ev.mult_mod ? 'multhit1' : (ev.Xmult_mod || ev.x_mult_mod) ? 'multhit2' : 'generic1';
      vol = ev.edition ? 0.3 : snd === 'multhit2' ? 0.7 : 1;
      delay = 0.75;
      text = ev.message != null ? String(ev.message) : '';
      if (!text) {
        if (ev.mult_mod) text = '+' + fmt(ev.mult_mod) + ' Mult';
        else if (ev.chip_mod) text = '+' + fmt(ev.chip_mod);
        else if (ev.Xmult_mod || ev.x_mult_mod) text = 'X' + fmt(ev.Xmult_mod || ev.x_mult_mod) + ' Mult';
        else if (ev.dollars) text = '$' + fmt(ev.dollars);
      }
      if (ev.colour && NAMED_COL[String(ev.colour).toLowerCase()]) col = NAMED_COL[String(ev.colour).toLowerCase()];
      else if (typeof ev.colour === 'string' && /^#/.test(ev.colour)) col = ev.colour;
      if (ev.edition) kind = 'dark-ed';
      else if (ev.mult_mod || ev.Xmult_mod || ev.x_mult_mod) col = '#fe5f55';
      if (ev.chip_mod && !ev.edition) col = '#009dff';
      if (ev.dollars && !ev.mult_mod && !ev.chip_mod) col = '#f3b958';
    }
    if (s) s.juiceUp(0.4);
    if (ev.source != null) { const so = this.sprites.get(ev.source); if (so) so.juiceUp(0.3); }
    if (text) this.popup(ev.card, text, col, kind);
    sound.play(snd, 0.9 + Math.random() * 0.2, vol);
    return text ? delay : 0.15;
  }

  // ------------------------------------------------------------- frame
  frame() {
    const t = performance.now() / 1000;
    const dt = Math.min(0.05, t - this.now);
    this.now = t;
    this.bg.draw(t, dt);
    // (one card's frame failing skips that card this frame, not every card after it)
    for (const s of this.sprites.values()) {
      try { s.frame(t, dt); } catch (e) { if (!this._frameErr) { this._frameErr = true; console.warn('micatro: card frame failed:', e); } }
    }
    // animated blind chips (21 frames per row at ~10fps)
    const f = Math.floor(t * 10) % 21;
    if (f !== this._chipFrame) {
      this._chipFrame = f;
      // (a mod blind's chip comes from its mod's atlas — the same 21-frame rows — once that atlas has loaded)
      const draw = (c, pos, atlas) => {
        if (!c || !pos) return;
        const x = c.getContext('2d'); x.clearRect(0, 0, 68, 68);
        if (atlas && MODREG.atlases && MODREG.atlases[atlas]) drawModCell(x, atlas, { x: 0, y: pos.y }, 0, 0, 68, 68, f);
        else drawCell(x, 'blind_chips', { x: 0, y: pos.y }, 0, 0, 68, 68, f); // (an atlas the registry doesn't know: the base sheet, as before)
      };
      if (this.chipAnim) draw(this.chipAnim.canvas, this.chipAnim.pos, this.chipAnim.atlas);
      for (const c of this.overlay.querySelectorAll('canvas.blind-chip')) draw(c, c._pos, c._atlas);
      if (this.shopSign && this.shopSign.isConnected) { const x = this.shopSign.getContext('2d'); x.clearRect(0, 0, 226, 114); drawCell(x, 'shop_sign', { x: 0, y: 0 }, 0, 0, 226, 114, Math.floor(t * 4) % 4); }
    }
    if (this.tipFor != null && typeof this.tipFor === 'number') {
      const s = this.sprites.get(this.tipFor);
      if (s && !s.leaving) this.placeTip(s.T.x, s.T.y, s.area, s.btns); else this.hideTip();
    }
  }
}

function levelColour(l) {
  const C = ['#fe5f55', '#efefef', '#95acff', '#65efaf', '#fae37e', '#ffc052', '#f87d75', '#caa0ef'];
  if (!l) return '#efefef';
  return C[Math.min(7, l)] || '#efefef';
}
function errorText(e) {
  return ({ 'not enough money': 'Not enough money', 'no joker space': 'No room for another Joker', 'cannot use now': "Can't use that right now", 'cannot play': "Can't play that", 'cannot discard': "Can't discard", 'busy': 'Hold on…', 'cannot sell now': "Can't sell that" })[e] || e;
}

/** Badge colour: the badge's own colour, a mod consumable type's, else the Balatro table. */
function badgeColour(b, key, txt) {
  const own = typeof b === 'object' && b ? cssColour(b.colour || b.color) : null;
  if (own) return own;
  if (BADGE_COL[key] || BADGE_COL[String(txt).toLowerCase()]) return BADGE_COL[key] || BADGE_COL[String(txt).toLowerCase()];
  const t = modType(key) || modType(txt);
  if (t) return cssColour(t.secondary_colour) || cssColour(t.primary_colour) || '#4f6367';
  const r = MODREG.rarities[key];
  if (r) return cssColour(r.badge_colour) || '#4f6367';
  return '#4f6367';
}
const VANILLA_PACK = { Arcana: 'Arcana Pack', Celestial: 'Celestial Pack', Spectral: 'Spectral Pack', Standard: 'Standard Pack', Buffoon: 'Buffoon Pack' };
/** "Energy" -> "Energy Pack"; a kind already ending in Pack/Box/... is shown as is. */
/** A mod button ({label, colour: btn class or '#hex', enabled, action}) -> <button>. */
function modButton(b, onClick) {
  const hexCol = /^#/.test(b.colour || '');
  const el = h('button', 'btn ' + (hexCol ? 'blue' : (b.colour || 'blue')) + ' b-mod', esc(b.label));
  el.type = 'button';
  if (hexCol) { el.style.setProperty('--b', b.colour); el.style.setProperty('--bd', b.colour_d || b.colour); }
  el.addEventListener('click', onClick);
  return el;
}
export function packName(kind, state) {
  if (VANILLA_PACK[kind]) return VANILLA_PACK[kind];
  if (!kind || kind === 'Booster') return 'Booster Pack';
  return /(pack|box|bundle|crate|bag)$/i.test(kind) ? kind : kind + ' Pack';
}
/** Background colours for a mod pack, from the mod consumable type named like the pack's kind
 *  (background_colour / primary_colour + secondary_colour); null = the neutral pack background. */
export function packColours(view) {
  if (!view || !/^MOD_PACK/.test(view.state)) return null;
  if (view.pack_colours && cssColour(view.pack_colours.colour)) return view.pack_colours; // (a mod's own pack colours: Reverie)
  const kind = view.pack_kind;
  if (!kind) return null;
  const t = modType(kind);
  if (t) {
    const a = t.background_colour || t.primary_colour, b = t.secondary_colour;
    if (cssColour(a)) return { colour: a, special: b };
  }
  return null;
}
