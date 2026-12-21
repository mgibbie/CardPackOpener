// micatro/js/ui/edition_shaders.js — Balatro's card edition shaders (foil, holo, polychrome, negative, negative_shine,
// debuff, over the shared dissolve_mask + HSL prelude) and the helpers that compile them, ported to WebGL. No imports:
// Micatro's gl.js (CardFX) builds on them, and Rainbow Pets draws its cards' finishes with them (rainbowpets/js/editions.js).
export const VS = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = vec2(p.x*0.5+0.5, 0.5-p.y*0.5); gl_Position = vec4(p,0.,1.); }`;

// ---- card effect shaders (shared prelude = Balatro's dissolve_mask + HSL helpers)
export const PRE = `precision highp float;
varying vec2 vUv; uniform sampler2D tex0; uniform float dissolve; uniform float time;
uniform vec4 texture_details; uniform vec4 burn_colour_1; uniform vec4 burn_colour_2; uniform vec2 fx;
vec4 dissolve_mask(vec4 tex, vec2 texture_coords, vec2 uv){
  if (dissolve < 0.001) return tex;
  float adjusted_dissolve = (dissolve*dissolve*(3.-2.*dissolve))*1.02 - 0.01;
  float t = time * 10.0 + 2003.;
  vec2 floored_uv = (floor((uv*texture_details.ba)))/max(texture_details.b, texture_details.a);
  vec2 uv_scaled_centered = (floored_uv - 0.5) * 2.3 * max(texture_details.b, texture_details.a);
  vec2 field_part1 = uv_scaled_centered + 50.*vec2(sin(-t / 143.6340), cos(-t / 99.4324));
  vec2 field_part2 = uv_scaled_centered + 50.*vec2(cos( t / 53.1532),  cos( t / 61.4532));
  vec2 field_part3 = uv_scaled_centered + 50.*vec2(sin(-t / 87.53218), sin(-t / 49.0000));
  float field = (1.+ (cos(length(field_part1) / 19.483) + sin(length(field_part2) / 33.155) * cos(field_part2.y / 15.73) +
      cos(length(field_part3) / 27.193) * sin(field_part3.x / 21.92) ))/2.;
  vec2 borders = vec2(0.2, 0.8);
  float res = (.5 + .5* cos( (adjusted_dissolve) / 82.612 + ( field + -.5 ) *3.14))
    - (floored_uv.x > borders.y ? (floored_uv.x - borders.y)*(5. + 5.*dissolve) : 0.)*(dissolve)
    - (floored_uv.y > borders.y ? (floored_uv.y - borders.y)*(5. + 5.*dissolve) : 0.)*(dissolve)
    - (floored_uv.x < borders.x ? (borders.x - floored_uv.x)*(5. + 5.*dissolve) : 0.)*(dissolve)
    - (floored_uv.y < borders.x ? (borders.x - floored_uv.y)*(5. + 5.*dissolve) : 0.)*(dissolve);
  if (tex.a > 0.01 && burn_colour_1.a > 0.01 && res < adjusted_dissolve + 0.8*(0.5-abs(adjusted_dissolve-0.5)) && res > adjusted_dissolve) {
    if (res < adjusted_dissolve + 0.5*(0.5-abs(adjusted_dissolve-0.5)) && res > adjusted_dissolve) tex.rgba = burn_colour_1.rgba;
    else if (burn_colour_2.a > 0.01) tex.rgba = burn_colour_2.rgba;
  }
  return vec4(tex.xyz, res > adjusted_dissolve ? tex.a : .0);
}
float hue(float s, float t, float h){ float hs = mod(h, 1.)*6.; if (hs < 1.) return (t-s) * hs + s; if (hs < 3.) return t; if (hs < 4.) return (t-s) * (4.-hs) + s; return s; }
vec4 RGB(vec4 c){ if (c.y < 0.0001) return vec4(vec3(c.z), c.a); float t = (c.z < .5) ? c.y*c.z + c.z : -c.y*c.z + (c.y+c.z); float s = 2.0 * c.z - t; return vec4(hue(s,t,c.x + 1./3.), hue(s,t,c.x), hue(s,t,c.x - 1./3.), c.w); }
vec4 HSL(vec4 c){ float low = min(c.r, min(c.g, c.b)); float high = max(c.r, max(c.g, c.b)); float delta = high - low; float sum = high+low;
  vec4 hsl = vec4(.0, .0, .5 * sum, c.a); if (delta == .0) return hsl; hsl.y = (hsl.z < .5) ? delta / sum : delta / (2.0 - sum);
  if (high == c.r) hsl.x = (c.g - c.b) / delta; else if (high == c.g) hsl.x = (c.b - c.r) / delta + 2.0; else hsl.x = (c.r - c.g) / delta + 4.0;
  hsl.x = mod(hsl.x / 6., 1.); return hsl; }
`;

export const FX = {
  plain: `void main(){ vec4 tex = texture2D(tex0, vUv); gl_FragColor = dissolve_mask(tex, vUv, vUv); }`,
  foil: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv; vec2 foil = fx;
    vec2 adjusted_uv = uv - vec2(0.5, 0.5); adjusted_uv.x = adjusted_uv.x*texture_details.b/texture_details.a;
    float low = min(tex.r, min(tex.g, tex.b)); float high = max(tex.r, max(tex.g, tex.b)); float delta = min(high, max(0.5, 1. - low));
    float fac = max(min(2.*sin((length(90.*adjusted_uv) + foil.r*2.) + 3.*(1.+0.8*cos(length(113.1121*adjusted_uv) - foil.r*3.121))) - 1. - max(5.-length(90.*adjusted_uv), 0.), 1.), 0.);
    vec2 rotater = vec2(cos(foil.r*0.1221), sin(foil.r*0.3512));
    float angle = dot(rotater, adjusted_uv)/(length(rotater)*length(adjusted_uv));
    float fac2 = max(min(5.*cos(foil.g*0.3 + angle*3.14*(2.2+0.9*sin(foil.r*1.65 + 0.2*foil.g))) - 4. - max(2.-length(20.*adjusted_uv), 0.), 1.), 0.);
    float fac3 = 0.3*max(min(2.*sin(foil.r*5. + uv.x*3. + 3.*(1.+0.5*cos(foil.r*7.))) - 1., 1.), -1.);
    float fac4 = 0.3*max(min(2.*sin(foil.r*6.66 + uv.y*3.8 + 3.*(1.+0.5*cos(foil.r*3.414))) - 1., 1.), -1.);
    float maxfac = max(max(fac, max(fac2, max(fac3, max(fac4, 0.0)))) + 2.2*(fac+fac2+fac3+fac4), 0.);
    tex.r = tex.r-delta + delta*maxfac*0.3; tex.g = tex.g-delta + delta*maxfac*0.3; tex.b = tex.b + delta*maxfac*1.9;
    tex.a = min(tex.a, 0.3*tex.a + 0.9*min(0.5, maxfac*0.1));
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
  holo: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv; vec2 holo = fx;
    vec4 hsl = HSL(0.5*tex + 0.5*vec4(0.,0.,1.,tex.a));
    float t = holo.y*7.221 + time;
    vec2 floored_uv = (floor((uv*texture_details.ba)))/texture_details.ba;
    vec2 uv_scaled_centered = (floored_uv - 0.5) * 250.;
    vec2 field_part1 = uv_scaled_centered + 50.*vec2(sin(-t / 143.6340), cos(-t / 99.4324));
    vec2 field_part2 = uv_scaled_centered + 50.*vec2(cos( t / 53.1532),  cos( t / 61.4532));
    vec2 field_part3 = uv_scaled_centered + 50.*vec2(sin(-t / 87.53218), sin(-t / 49.0000));
    float field = (1.+ (cos(length(field_part1) / 19.483) + sin(length(field_part2) / 33.155) * cos(field_part2.y / 15.73) + cos(length(field_part3) / 27.193) * sin(field_part3.x / 21.92) ))/2.;
    float res = (.5 + .5* cos( (holo.x) * 2.612 + ( field + -.5 ) *3.14));
    float low = min(tex.r, min(tex.g, tex.b)); float high = max(tex.r, max(tex.g, tex.b));
    float delta = 0.2+0.3*(high- low) + 0.1*high;
    float gridsize = 0.79;
    float fac = 0.5*max(max(max(0., 7.*abs(cos(uv.x*gridsize*20.))-6.),max(0., 7.*cos(uv.y*gridsize*45. + uv.x*gridsize*20.)-6.)), max(0., 7.*cos(uv.y*gridsize*45. - uv.x*gridsize*20.)-6.));
    hsl.x = hsl.x + res + fac; hsl.y = hsl.y*1.3; hsl.z = hsl.z*0.6+0.4;
    tex = (1.-delta)*tex + delta*RGB(hsl)*vec4(0.9,0.8,1.2,tex.a);
    if (tex.a < 0.7) tex.a = tex.a/3.;
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
  polychrome: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv; vec2 polychrome = fx;
    float low = min(tex.r, min(tex.g, tex.b)); float high = max(tex.r, max(tex.g, tex.b)); float delta = high - low;
    float saturation_fac = 1. - max(0., 0.05*(1.1-delta));
    vec4 hsl = HSL(vec4(tex.r*saturation_fac, tex.g*saturation_fac, tex.b, tex.a));
    float t = polychrome.y*2.221 + time;
    vec2 floored_uv = (floor((uv*texture_details.ba)))/texture_details.ba;
    vec2 uv_scaled_centered = (floored_uv - 0.5) * 50.;
    vec2 field_part1 = uv_scaled_centered + 50.*vec2(sin(-t / 143.6340), cos(-t / 99.4324));
    vec2 field_part2 = uv_scaled_centered + 50.*vec2(cos( t / 53.1532),  cos( t / 61.4532));
    vec2 field_part3 = uv_scaled_centered + 50.*vec2(sin(-t / 87.53218), sin(-t / 49.0000));
    float field = (1.+ (cos(length(field_part1) / 19.483) + sin(length(field_part2) / 33.155) * cos(field_part2.y / 15.73) + cos(length(field_part3) / 27.193) * sin(field_part3.x / 21.92) ))/2.;
    float res = (.5 + .5* cos( (polychrome.x) * 2.612 + ( field + -.5 ) *3.14));
    hsl.x = hsl.x+ res + polychrome.y*0.04; hsl.y = min(0.6,hsl.y+0.5);
    tex.rgb = RGB(hsl).rgb;
    if (tex.a < 0.7) tex.a = tex.a/3.;
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
  negative: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv;
    vec4 SAT = HSL(tex); SAT.b = (1.-SAT.b); SAT.r = -SAT.r+0.2;
    tex = RGB(SAT) + 0.8*vec4(79./255., 99./255.,103./255.,0.);
    if (tex.a < 0.7) tex.a = tex.a/3.;
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
  negative_shine: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv; vec2 negative_shine = fx;
    float low = min(tex.r, min(tex.g, tex.b)); float high = max(tex.r, max(tex.g, tex.b)); float delta = high-low -0.1;
    float fac = 0.8 + 0.9*sin(11.*uv.x+4.32*uv.y + negative_shine.r*12. + cos(negative_shine.r*5.3 + uv.y*4.2 - uv.x*4.));
    float fac2 = 0.5 + 0.5*sin(8.*uv.x+2.32*uv.y + negative_shine.r*5. - cos(negative_shine.r*2.3 + uv.x*8.2));
    float fac3 = 0.5 + 0.5*sin(10.*uv.x+5.32*uv.y + negative_shine.r*6.111 + sin(negative_shine.r*5.3 + uv.y*3.2));
    float fac4 = 0.5 + 0.5*sin(3.*uv.x+2.32*uv.y + negative_shine.r*8.111 + sin(negative_shine.r*1.3 + uv.y*11.2));
    float fac5 = sin(0.9*16.*uv.x+5.32*uv.y + negative_shine.r*12. + cos(negative_shine.r*5.3 + uv.y*4.2 - uv.x*4.));
    float maxfac = 0.7*max(max(fac, max(fac2, max(fac3,0.0))) + (fac+fac2+fac3*fac4), 0.);
    tex.rgb = tex.rgb*0.5 + vec3(0.4, 0.4, 0.8);
    tex.r = tex.r-delta + delta*maxfac*(0.7 + fac5*0.27) - 0.1;
    tex.g = tex.g-delta + delta*maxfac*(0.7 - fac5*0.27) - 0.1;
    tex.b = tex.b-delta + delta*maxfac*0.7 - 0.1;
    tex.a = tex.a*(0.5*max(min(1., max(0.,0.3*max(low*0.2, delta)+ min(max(maxfac*0.1,0.), 0.4)) ), 0.) + 0.15*maxfac*(0.1+delta));
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
  debuff: `void main(){
    vec4 tex = texture2D(tex0, vUv); vec2 uv = vUv;
    vec4 SAT = HSL(tex*0.8 + 0.2*vec4(1., 0., 0., tex.a)); SAT.g = 0.5;
    float width = 0.1; bool test = false;
    if ((uv.x+uv.y > 1. - width && uv.x+uv.y < 1. + width) || ((1.-uv.x)+uv.y > 1. - width && (1.-uv.x)+uv.y < 1. + width)) {
      test = true; SAT.r = 1.; SAT.g = 0.7; SAT.b = 0.8*SAT.b;
    } else { SAT.g = SAT.g*0.5; SAT.b = SAT.b*0.7; }
    tex = RGB(SAT); if (!test) tex.a = tex.a*0.3;
    gl_FragColor = dissolve_mask(tex, vUv, uv); }`,
};

export function compile(gl, vs, fs) {
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); u[info.name] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}
export function quad(gl) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
}

