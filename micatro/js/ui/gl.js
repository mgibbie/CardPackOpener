// WebGL ports of Balatro's shaders (resources/shaders/*.fs):
//  * background.fs — the swirling paint background (full-screen quad)
//  * foil / holo / polychrome / negative / negative_shine / debuff + the shared
//    dissolve_mask — run on ONE shared offscreen canvas that renders a card's
//    composed face; the card sprite then copies the result with drawImage.
// Everything degrades gracefully: no WebGL -> CSS gradient + plain cards.
// Mod editions may bring their own pass: the edition center's `shader_fs` (a main() over the shared
// prelude below — tex0, time, fx, texture_details, HSL/RGB, dissolve_mask), compiled on first use;
// it replaces the card's plain pass (BETMMA's Phantom / Tentacle), or with `shader_overlay` is drawn over it (AutumnCircus' Gilded).
// A mod's UI module may also add EXTRA passes drawn over a card (render opts.extra: [{key, fs, src?, u}] —
// Pokermon's evolution glow and Zorua's shadow): each a main() over the same prelude, its own uniforms
// (u: {name: number | [numbers]}), sampling tex0 = `src` (another canvas, e.g. a sprite) or the card face.
import { MODREG } from './assets.js';
// (the card effect shaders, and the helpers to compile them, are their own module: Rainbow Pets draws its cards' finishes
// with them too, without the rest of Micatro)
import { VS, PRE, FX, compile, quad } from './edition_shaders.js';



const BG_FS = `precision highp float;
uniform float time; uniform float spin_time; uniform vec4 colour_1; uniform vec4 colour_2; uniform vec4 colour_3;
uniform float contrast; uniform float spin_amount; uniform vec2 res;
#define PIXEL_SIZE_FAC 700.
#define SPIN_EASE 0.5
void main(){
  vec2 screen_coords = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float pixel_size = length(res)/PIXEL_SIZE_FAC;
  vec2 uv = (floor(screen_coords*(1./pixel_size))*pixel_size - 0.5*res)/length(res) - vec2(0.12, 0.);
  float uv_len = length(uv);
  float speed = (spin_time*SPIN_EASE*0.2) + 302.2;
  float new_pixel_angle = (atan(uv.y, uv.x)) + speed - SPIN_EASE*20.*(1.*spin_amount*uv_len + (1. - 1.*spin_amount));
  vec2 mid = (res/length(res))/2.;
  uv = (vec2((uv_len * cos(new_pixel_angle) + mid.x), (uv_len * sin(new_pixel_angle) + mid.y)) - mid);
  uv *= 30.;
  speed = time*(2.);
  vec2 uv2 = vec2(uv.x+uv.y);
  for(int i=0; i < 5; i++) {
    uv2 += sin(max(uv.x, uv.y)) + uv;
    uv  += 0.5*vec2(cos(5.1123314 + 0.353*uv2.y + speed*0.131121),sin(uv2.x - 0.113*speed));
    uv  -= 1.0*cos(uv.x + uv.y) - 1.0*sin(uv.x*0.711 - uv.y);
  }
  float contrast_mod = (0.25*contrast + 0.5*spin_amount + 1.2);
  float paint_res = min(2., max(0.,length(uv)*(0.035)*contrast_mod));
  float c1p = max(0.,1. - contrast_mod*abs(1.-paint_res));
  float c2p = max(0.,1. - contrast_mod*abs(paint_res));
  float c3p = 1. - min(1., c1p + c2p);
  vec4 ret_col = (0.3/contrast)*colour_1 + (1. - 0.3/contrast)*(colour_1*c1p + colour_2*c2p + vec4(c3p*colour_3.rgb, c3p*colour_1.a));
  gl_FragColor = vec4(ret_col.rgb, 1.0);
}`;

// ----------------------------------------------------------------- background
const hex = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255, 1]; };
export const C = {
  BLACK: hex('374244'), RED: hex('FE5F55'), BLUE: hex('009dff'), GREEN: hex('4BC292'), PURPLE: hex('8867a5'),
  FILTER: hex('ff9a00'), GOLD: hex('eac058'), SMALL: hex('50846e'), WON: hex('4f6367'), SPECTRAL: hex('4584fa'),
  PLANET: hex('13afce'), ORANGE: hex('fda200'), JOKER_GREY: hex('bfc7d5'), WHITE: [1, 1, 1, 1],
};
export { hex };
const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));
const lighten = (c, p) => [c[0] * (1 - p) + p, c[1] * (1 - p) + p, c[2] * (1 - p) + p, c[3]];
const darken = (c, p) => [c[0] * (1 - p), c[1] * (1 - p), c[2] * (1 - p), c[3]];

/** Balatro's ease_background_colour(_blind) targets for a view state. */
export function backgroundFor(state, blind, won, pack) {
  const args = (o) => o;
  if (state === 'MOD_PACK' || state === 'MOD_PACK_HAND') {
    // a mod pack in its type's colours (Energy, Item, ...), else a neutral slate
    const c = pack && colourArr(pack.colour);
    if (c) { const sp = colourArr(pack.special); return args({ new_colour: c, special_colour: sp || darken(C.BLACK, 0.2), contrast: 2 }); }
    return args({ new_colour: mix(C.WON, C.BLACK, 0.4), special_colour: darken(C.BLACK, 0.2), contrast: 1.6 });
  }
  if (state === 'TAROT_PACK') return args({ new_colour: C.PURPLE, special_colour: darken(C.BLACK, 0.2), contrast: 1.5 });
  if (state === 'SPECTRAL_PACK') return args({ new_colour: C.SPECTRAL, special_colour: darken(C.BLACK, 0.2), contrast: 2 });
  if (state === 'STANDARD_PACK') return args({ new_colour: darken(C.BLACK, 0.2), special_colour: C.RED, contrast: 3 });
  if (state === 'BUFFOON_PACK') return args({ new_colour: C.FILTER, special_colour: C.BLACK, contrast: 2 });
  if (state === 'PLANET_PACK') return args({ new_colour: C.BLACK, contrast: 3 });
  if (state === 'PAGES' || state === 'PAGE_REMOVE') return args({ new_colour: mix(C.FILTER, C.BLACK, 0.45), special_colour: darken(C.BLACK, 0.2), contrast: 1.6 }); // (Micatro's Pages)
  if (won) return args({ new_colour: C.WON, contrast: 1 });
  if (!blind || !blind.boss || state === 'SHOP' || state === 'BLIND_SELECT' || state === 'MENU') {
    if (state === 'MENU') return { new_colour: C.RED, special_colour: C.BLUE, tertiary_colour: darken(C.BLACK, 0.4), contrast: 1.4 };
    return args({ new_colour: C.SMALL, contrast: 1 });
  }
  if (blind.showdown) return { new_colour: C.BLUE, special_colour: C.RED, tertiary_colour: darken(C.BLACK, 0.4), contrast: 3 };
  const boss = blind.colour ? hex(blind.colour) : C.BLACK;
  return { new_colour: lighten(mix(boss, C.BLACK, 0.3), 0.1), special_colour: boss, contrast: 2 };
}
/** '#rrggbb' / 'rrggbb' / [r,g,b,a] (0..1) -> [r,g,b,1], or null. */
function colourArr(c) {
  if (!c) return null;
  if (Array.isArray(c)) return [c[0], c[1], c[2], 1];
  const s = String(c).trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) return hex(s.slice(0, 6));
  if (/^[0-9a-f]{3}$/i.test(s)) return hex(s.split('').map((x) => x + x).join(''));
  return null;
}
function bgTargets(a) {
  if (a.special_colour && a.tertiary_colour) return { L: a.new_colour, C: a.special_colour, D: a.tertiary_colour, contrast: a.contrast };
  const L = a.new_colour.map((v, i) => (i < 3 ? v * 1.3 : 1));
  const D = a.new_colour.map((v, i) => (i < 3 ? v * (a.special_colour ? 0.4 : 0.7) : 1));
  const Cc = a.special_colour ? a.special_colour : a.new_colour.map((v, i) => (i < 3 ? v * 0.9 : 1));
  return { L, C: Cc, D, contrast: a.contrast || 1 };
}

export class Background {
  constructor(canvas) {
    this.canvas = canvas;
    this.cur = bgTargets(backgroundFor('MENU'));
    this.tgt = this.cur;
    this.spin = 0; this.spinTarget = 0; this.spinTime = 0;
    this.ok = false;
    try {
      const gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      if (!gl) throw new Error('no webgl');
      this.gl = gl;
      this.prog = compile(gl, VS, BG_FS);
      quad(gl);
      this.ok = true;
    } catch (e) {
      document.body.classList.add('no-webgl');
    }
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    // half-res is invisible here: the shader floors to ~700 "paint pixels" anyway
    const s = Math.min(0.6, 1100 / Math.max(innerWidth, innerHeight));
    this.canvas.width = Math.max(64, Math.round(innerWidth * s));
    this.canvas.height = Math.max(64, Math.round(innerHeight * s));
  }
  set(args) { this.tgt = bgTargets(args); }
  /** spin pulse (Balatro: G.ARGS.spin.real on blind select / hand scored) */
  pulse(amount = 0.6) { this.spinTarget = amount; clearTimeout(this._pt); this._pt = setTimeout(() => { this.spinTarget = 0; }, 900); }
  draw(t, dt) {
    const k = Math.min(1, dt * 3.2);
    const lerp = (a, b) => a.map((v, i) => v + (b[i] - v) * k);
    this.cur = { L: lerp(this.cur.L, this.tgt.L), C: lerp(this.cur.C, this.tgt.C), D: lerp(this.cur.D, this.tgt.D), contrast: this.cur.contrast + (this.tgt.contrast - this.cur.contrast) * k };
    this.spin += (this.spinTarget - this.spin) * Math.min(1, dt * 2);
    this.spinTime += dt * this.spin * 6;
    if (!this.ok) {
      const css = (c) => `rgb(${c.slice(0, 3).map((v) => Math.round(Math.min(1, v) * 255)).join(',')})`;
      if ((this._cssTick = (this._cssTick || 0) + 1) % 20 === 0) document.body.style.background = `radial-gradient(circle at 45% 50%, ${css(this.cur.L)} 0%, ${css(this.cur.C)} 45%, ${css(this.cur.D)} 100%)`;
      return;
    }
    const gl = this.gl, { p, u } = this.prog;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(p);
    gl.uniform1f(u.time, t);
    gl.uniform1f(u.spin_time, this.spinTime);
    gl.uniform4fv(u.colour_1, this.cur.C);
    gl.uniform4fv(u.colour_2, this.cur.L);
    gl.uniform4fv(u.colour_3, this.cur.D);
    gl.uniform1f(u.contrast, this.cur.contrast);
    gl.uniform1f(u.spin_amount, this.spin);
    gl.uniform2f(u.res, this.canvas.width, this.canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

// ------------------------------------------------------------ card effects
export class CardFX {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.ok = false;
    // bumped when the context is lost or restored: card sprites repaint (ui/cardsprite.js frame)
    this.gen = 0;
    try {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const gl = c.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false, preserveDrawingBuffer: true });
      if (!gl) throw new Error('no webgl');
      this.canvas = c; this.gl = gl;
      // A lost context (an iPhone under memory pressure, a GPU reset) draws nothing: every card rendered through
      // it would show an empty face. Cards fall back to their plain composed face until it is restored.
      c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; this.gen++; });
      c.addEventListener('webglcontextrestored', () => { this.setup(); this.gen++; });
      this.setup();
    } catch (e) { this.ok = false; }
  }
  setup() {
    const gl = this.gl;
    try {
      this.progs = {};
      for (const [k, src] of Object.entries(FX)) this.progs[k] = compile(gl, VS, PRE + src);
      quad(gl);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.tex = new WeakMap();
      this.ok = true;
    } catch (e) { this.ok = false; }
  }
  /** Can it draw right now? (false without WebGL, and while the context is lost) */
  usable() { return this.ok && !(this.gl && this.gl.isContextLost && this.gl.isContextLost()); }
  texFor(src) {
    const gl = this.gl;
    let rec = this.tex.get(src);
    if (!rec) {
      rec = { t: gl.createTexture(), ver: -1 };
      gl.bindTexture(gl.TEXTURE_2D, rec.t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.tex.set(src, rec);
    }
    gl.bindTexture(gl.TEXTURE_2D, rec.t);
    if (rec.ver !== src._ver) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      rec.ver = src._ver;
    }
    return rec.t;
  }
  /** A mod edition's own pass ('mod:<type>'), compiled from its center's shader_fs; null = none / failed. */
  modPass(ed) {
    const k = 'mod:' + ed;
    if (!(k in this.progs)) {
      const c = MODREG.center('e_' + ed);
      this.progs[k] = null;
      if (c && c.shader_fs) {
        try { this.progs[k] = compile(this.gl, VS, PRE + c.shader_fs); } catch (e) { console.warn('micatro: mod edition shader failed: ' + ed, e); }
      }
    }
    return this.progs[k] ? k : null;
  }
  /**
   * Render `src` (a composed card face canvas, w×h) through Balatro's edition
   * passes into `dst` (2D canvas same size). opts: {edition, debuff, dissolve, t, fx}
   */
  render(src, dst, opts) {
    const ctx = dst.getContext('2d');
    if (!this.usable()) {
      ctx.clearRect(0, 0, dst.width, dst.height);
      ctx.globalAlpha = 1 - (opts.dissolve || 0);
      ctx.drawImage(src, 0, 0);
      ctx.globalAlpha = 1;
      return;
    }
    const gl = this.gl;
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.texFor(src);
    const ed = opts.edition;
    const passes = [];
    if (ed === 'holo') passes.push('plain', 'holo');
    else if (ed === 'polychrome') passes.push('polychrome');
    else if (ed === 'negative') passes.push('negative', 'negative_shine');
    else if (ed === 'foil') passes.push('plain', 'foil');
    else if (ed && this.modPass(ed) && MODREG.center('e_' + ed) && MODREG.center('e_' + ed).shader_overlay) passes.push('plain', this.modPass(ed)); // (an SMODS edition drawn over the card: AutumnCircus' Gilded)
    else passes.push((ed && this.modPass(ed)) || 'plain');
    if (opts.debuff) passes.push('debuff');
    const extra = (opts.extra || []).filter((x) => x && x.key && x.fs && this.extraPass(x));
    for (const k of passes) {
      const { p, u } = this.progs[k];
      gl.useProgram(p);
      gl.uniform1i(u.tex0, 0);
      gl.uniform1f(u.dissolve, opts.dissolve || 0);
      gl.uniform1f(u.time, opts.t || 0);
      if (u.texture_details) gl.uniform4f(u.texture_details, 0, 0, 71, 95);
      if (u.burn_colour_1) gl.uniform4fv(u.burn_colour_1, opts.burn1 || C.BLACK);
      if (u.burn_colour_2) gl.uniform4fv(u.burn_colour_2, opts.burn2 || C.ORANGE);
      if (u.fx) gl.uniform2f(u.fx, opts.fx ? opts.fx[0] : 0, opts.fx ? opts.fx[1] : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    for (const x of extra) {
      const { p, u } = this.progs['x:' + x.key];
      if (x.src) this.texFor(x.src); else this.texFor(src);
      gl.useProgram(p);
      gl.uniform1i(u.tex0, 0);
      gl.uniform1f(u.dissolve, opts.dissolve || 0);
      gl.uniform1f(u.time, opts.t || 0);
      if (u.texture_details) gl.uniform4f(u.texture_details, 0, 0, 71, 95);
      if (u.burn_colour_1) gl.uniform4fv(u.burn_colour_1, opts.burn1 || C.BLACK);
      if (u.burn_colour_2) gl.uniform4fv(u.burn_colour_2, opts.burn2 || C.ORANGE);
      if (u.fx) gl.uniform2f(u.fx, opts.fx ? opts.fx[0] : 0, opts.fx ? opts.fx[1] : 0);
      for (const [name, v] of Object.entries(x.u || {})) {
        const loc = u[name];
        if (!loc) continue;
        const a = Array.isArray(v) ? v : [v];
        if (a.length === 1) gl.uniform1f(loc, a[0]); else if (a.length === 2) gl.uniform2fv(loc, a); else if (a.length === 3) gl.uniform3fv(loc, a); else gl.uniform4fv(loc, a);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    ctx.clearRect(0, 0, dst.width, dst.height);
    ctx.drawImage(this.canvas, 0, 0);
  }
  /** Compile a mod UI's extra pass once (by key); false when it failed (it is then skipped). */
  extraPass(x) {
    const k = 'x:' + x.key;
    if (!(k in this.progs)) {
      this.progs[k] = null;
      try { this.progs[k] = compile(this.gl, VS, PRE + x.fs); } catch (e) { console.warn('micatro: mod UI shader failed: ' + x.key, e); }
    }
    return !!this.progs[k];
  }
}
