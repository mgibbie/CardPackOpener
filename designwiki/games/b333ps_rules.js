// designwiki/games/b333ps_rules.js — how the b333ps simulator plays, one page a rule, for the wiki (b333ps.js). Every
// number is read from the game's own modules, so a page cannot drift from the game. rules(T) -> the list; T is the
// toolkit b333ps.js hands over ({ h, K, P, A, and the wiki's own small helpers }).
import { APP } from '/b333ps/js/brands.js';
import { VEHICLES, GEAR, rankName } from '/b333ps/js/garage.js';
import { DAY, RANKS, stepNeeds } from '/b333ps/js/day.js';
import { ORDER } from '/b333ps/js/orders.js';
import { REGIONS } from '/b333ps/js/regions.js';
import { LAW, fineFor, mph } from '/b333ps/js/law.js';
import { SKY, CLEAR } from '/b333ps/js/sky.js';
import { COOP } from '/b333ps/js/coop.js';
import { TUNE } from '/b333ps/js/car.js';
import { PEOPLE } from '/b333ps/js/people.js';
import { STRAINS, EFFECTS, QUALITY, itemOf } from '/b333ps/js/items.js';
import { GROW } from '/b333ps/js/grow.js';
import { MIX, MIXERS, mixOne, effectsOf, worthOf } from '/b333ps/js/mix.js';
import { DEAL, priceOf } from '/b333ps/js/deals.js';
import { OPS } from '/b333ps/js/ops.js';
import { SHOP } from '/b333ps/js/shops.js';
import { INV } from '/b333ps/js/inventory.js';
import { BOOTH, fallEvery } from '/b333ps/js/booth.js';
import { CREW } from '/b333ps/js/songs.js';

export const RULE_GROUPS = [
  ['day', 'A day of deliveries', 'What the job is, from the first order to going to sleep.'],
  ['road', 'On the road', 'Driving, showing off, and what gets in the way.'],
  ['side', 'The side business', 'What Beeps grows at home, and who buys it.'],
  ['music', 'The music', 'The songs, the studio and the people who sing on them.'],
  ['keep', 'Things and other players', null],
];

/** How much experience it takes to reach a step. */
export const xpTo = (step) => { let x = 0; for (let i = 0; i < step; i++) x += stepNeeds(i); return x; };
/** What a step puts within his reach. */
export const opensAt = (step) => ({ regions: Object.entries(REGIONS).filter(([, r]) => r.step && r.step === step).map(([id]) => id), things: [...VEHICLES, ...GEAR].filter((v) => v.price > 0 && v.step === step), strains: STRAINS.filter((s) => s.step === step) });

export function rules(T) {
  const { h, K, P, A, n, money, pct, secs, mins, times, pics, dots, go, itemChip, fxChips, thing, scene } = T;
  const S = SKY, rush = S.EVENTS.rush;

  // ---- drawings with no model in the game: on the wiki's dark card
  const INK = '#1b1f27', CREAM = '#f5f0d7', GREEN = APP.colour;
  /** The phone, with something on it. lines: [text, colour, size] */
  const phone = (label, title, lines, side) => A.card(label, (c, w, hh, t) => {
    const x = side ? 70 : w / 2 - 95; t.shape(c, '#12151a', t.round(x, 14, 190, 302, 26), '#0a0c0f', 5); t.shape(c, '#eef2f5', t.round(x + 11, 30, 168, 270, 12), null); t.shape(c, GREEN, t.round(x + 11, 30, 168, 38, 12), null); t.words(c, title, x + 95, 49, 17, '#fff', 150);
    let y = 78; for (const [text, col = INK, size = 14, plate = '#fff'] of lines) { t.shape(c, plate, t.round(x + 19, y, 152, size + 22, 9), null); t.words(c, text, x + 95, y + (size + 22) / 2 + 1, size, col, 138); y += size + 29; }
    if (side) side(c, t, x + 190);
  });
  /** A simple person for a diagram. */
  const who = (c, t, x, y, col, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); t.shape(c, col, t.round(-22, -4, 44, 58, 16), INK, 4); t.shape(c, '#e0ac7e', t.oval(0, -24, 19), INK, 4); t.shape(c, '#3a2a20', (g) => { g.arc(0, -27, 19, Math.PI, 0); g.closePath(); }, INK, 3); c.restore(); };
  /** An arrow from one side to the other. */
  const arrow = (c, t, x1, x2, y, col = CREAM) => { c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2 - 14, y); c.stroke(); const d = Math.sign(x2 - x1); t.shape(c, col, t.poly([x2, y], [x2 - 20 * d, y - 13], [x2 - 20 * d, y + 13]), null); };
  /** The road from above, with a car's way along it. */
  const road = (label, draw) => A.card(label, (c, w, hh, t) => { c.fillStyle = '#6f8f5f'; c.fillRect(0, 0, w, hh); draw(c, w, hh, t); });
  const lane = (c, w, y = 100, d = 130) => { c.fillStyle = '#b9bcbf'; c.fillRect(0, y - 14, w, d + 28); c.fillStyle = '#4a4f57'; c.fillRect(0, y, w, d); c.fillStyle = '#f2c230'; for (let x = 10; x < w; x += 60) c.fillRect(x, y + d / 2 - 3, 34, 6); };
  const car = (c, t, x, y, a = 0, col = '#c9a15a') => { c.save(); c.translate(x, y); c.rotate(a); t.shape(c, col, t.round(-40, -20, 80, 40, 11), INK, 4); t.shape(c, '#9fd0e8', t.round(6, -14, 16, 28, 5), INK, 3); t.shape(c, '#9fd0e8', t.round(-30, -14, 11, 28, 4), INK, 3); c.restore(); };
  const coins = (c, t, x, y, k) => { for (let i = 0; i < k; i++) { t.shape(c, '#ffd24a', t.oval(x + (i % 4) * 30, y - Math.floor(i / 4) * 26, 15, 15), INK, 3); t.words(c, '$', x + (i % 4) * 30, y - Math.floor(i / 4) * 26 + 1, 17, INK); } };
  Object.assign(T, { phone, who, arrow, road, lane, car, coins });

  const beeps = { who: 'beeps', name: 'Beeps' }, maggie = { who: 'maggie', name: 'Maggie' };
  const table = (head, rows, cls) => K.table(head, rows, cls), b = (t) => h('b', null, t);
  const eg = (l) => ORDER.BASE + l / 100 * ORDER.PER_100M;   // (an order's pay over l metres)
  const boost = Math.round(TUNE.top * TUNE.boostTop * 2.237), plural1 = (x, one, many = one + 's') => x + ' ' + (x === 1 ? one : many);

  const R = [
    {
      id: 'a-day', group: 'day', name: 'How a day goes', scene: () => A.group([beeps, maggie], 'Beeps and Maggie'),
      text: 'Beeps delivers for ' + APP.name + '. Orders come to the phone, he drives them across town, and the day ends when he brings Maggie her dinner and goes to sleep.',
      facts: () => [['Where', 'Pawtucket, Providence and East Providence, on their real streets'], ['How long is a day', 'As long as you like: it ends when you call it'], ['What carries over', 'Dollars, experience, vehicles, things, songs and the business'], ['Stars', '1 for every ' + money(DAY.STAR_DOLLARS) + ' of the day']],
      body: () => [
        K.sect('The day, step by step', null, pics(['', 'What', ''], [
          [phone('Offers on the phone', 'New order', [['$6.25 · 0.4 mi'], ['Accept', '#fff', 15, '#2f9e5a'], ['Refuse', '#fff', 15, '#8a4a4a']]), 'Take an order', ['The phone offers up to ', String(ORDER.OFFERS), ' at once. ', go('rules', 'orders')]],
          [A.vehicle(VEHICLES.find((v) => v.id === 'hatch')), 'Drive to the restaurant', ['Follow the line on the road. ', go('rules', 'finding-the-way')]],
          [A.group([beeps, { ...T.people[3] }], 'At the counter'), 'Get out, walk in and take the bag', ['Stand on the green mark and press Act.']],
          [A.house('decker', 'The customer\'s door'), 'Walk it to the customer\'s door', ['How long it took decides the pay, the stars and the experience. ', go('rules', 'orders')]],
          [phone('Calling it a day', 'Beeps\' phone', [['Call it a day', '#fff', 15, '#b03a2e'], ['Press again', '#fff', 15, '#8a4a4a']]), 'Call it a day', ['Maggie orders something: the day\'s last delivery is home. ', go('rules', 'maggie')]],
          [A.garage('The garage'), 'Spend it, then sleep', ['The day\'s end shows what you made, and the garage. ', go('vehicles')]],
        ])),
        K.sect('Still a first draft', null, P.p('Every number in this wiki is the one the game uses today, and every one of them is a first guess: nobody has tuned them from play yet. If something feels wrong when you play it, it probably is.')),
      ],
    },
    {
      id: 'orders', group: 'day', name: 'Orders', scene: () => phone('An order', 'New order', [['$8.40 · 0.4 mi'], ['Main Street'], ['Accept', '#fff', 15, '#2f9e5a'], ['Refuse', '#fff', 15, '#8a4a4a']], (c, t, x) => { arrow(c, t, x + 30, x + 120, 165); t.item('bag:bucket', x + 150, 105, 0.01); t.shape(c, '#b9895a', t.round(x + 140, 105, 100, 120, 8), INK, 5); t.shape(c, GREEN, t.oval(x + 190, 165, 26), INK, 4); t.words(c, '★', x + 190, 166, 28, CREAM); }),
      text: 'An order pays by how far it goes, and by how quick you were. Each one counts down from the moment you take it.',
      facts: () => [['Pays', money(ORDER.BASE) + ' and ' + money(ORDER.PER_100M) + ' for each 100 m from the restaurant to the door'], ['Offers at once', 'Up to ' + ORDER.OFFERS], ['A new offer', 'About every ' + ORDER.OFFER_EVERY + ' s'], ['An offer stays', ORDER.LIFE[0] + ' to ' + ORDER.LIFE[1] + ' s, then somebody else takes it'], ['Your rating', 'The average of your last ' + ORDER.RATING_OVER + ' customers'], ['Orders in hand', ['One; two with the ', go('vehicles', 'mount')]]],
      body: () => [
        K.sect('How late is it?', 'The app gives each order a time, worked out from the drive and the walk.', table(['Delivered', 'When', 'Pay', 'Customer gives', 'Experience'], [
          [b('Speedy'), 'within the time the app gives', times(ORDER.MULT.Speedy), P.stars(ORDER.STARS.Speedy), String(DAY.XP.Speedy)],
          [b('Normal'), 'up to ' + ORDER.NORMAL + ' times that', times(ORDER.MULT.Normal), P.stars(ORDER.STARS.Normal), String(DAY.XP.Normal)],
          [b('Slow'), 'up to ' + ORDER.CANCEL + ' times that', times(ORDER.MULT.Slow) + ', and half the tip', P.stars(ORDER.STARS.Slow), String(DAY.XP.Slow)],
          [b('Cancelled'), 'later still', 'nothing', P.stars(ORDER.STARS.Cancelled), '0'],
        ])),
        K.sect('What an order pays', 'Before the tip, by how far it goes.', table(['From door to door', 'Speedy', 'Normal', 'Slow'], [200, 500, 1000, 2000].map((d) => [b(n(d) + ' m'), ...['Speedy', 'Normal', 'Slow'].map((k) => money(Math.round(eg(d) * ORDER.MULT[k] * 4) / 4))]))),
        K.sect('Good to know', null, dots(
          'A cancelled order you had already picked up costs ' + pct(ORDER.EAT) + ' of its pay. One you had not picked up costs nothing but the star.',
          'A delivery with a tip on it earns ' + DAY.XP_TIP + ' more experience.',
          ['The customers are the same ' + PEOPLE.N + ' people every day, and they remember you: ', go('rules', 'regulars'), '.'],
          ['Some of the city\'s own restaurants pay more: ', go('restaurants'), '.'],
          ['The ', go('vehicles', 'hotbag'), ' makes food go cold later. Slower vehicles are given longer times.'])),
      ],
    },
    {
      id: 'finding-the-way', group: 'day', name: 'Finding the way', scene: () => A.map('pawtucket', 'Pawtucket', { cls: 'gw-scn', only: ['eats', 'home'] }),
      text: 'The way to the next door is painted on the road and drawn on the corner map. The phone has the whole map.',
      facts: () => [['On the road', 'A line to the door you are going to'], ['Corner map', 'The streets around you and the way'], ['The phone\'s map', 'The whole region: restaurants, shops, friends, home'], ['Out of town', 'Roads out lead to the next region, once your rank opens it']],
      body: () => [
        K.sect('What the signs mean', 'The same marks are on this wiki\'s maps.', T.legend()),
        K.sect('The three maps', null, K.grid('scenes', Object.keys(REGIONS).map((id) => T.tileOf('regions', id)))),
      ],
    },
    {
      id: 'maggie', group: 'day', name: 'Maggie\'s dinner', scene: () => A.group([maggie], 'Maggie, waiting'),
      text: 'Press "Call it a day" on the phone twice and Maggie orders something. Bringing it home ends the day, and she adds to what you made by how she feels about the wait.',
      facts: () => [['Her order', 'Never cancelled, however late'], ['The most she adds', pct(DAY.BONUS) + ' of the day\'s earnings'], ['Experience', DAY.XP_HOME + ' for getting home'], ['Home', 'The triple-decker in Pawtucket they share'], ['How far', ORDER.NEAR_HOME[0] + ' to ' + ORDER.NEAR_HOME[1] + ' m from home']],
      body: () => [
        K.sect('How she feels', 'Counted in the time the app gives for her order.', table(['Maggie is', 'When', 'She adds', 'She texts'], [
          [b('Happy'), 'within the time', pct(DAY.MOOD.Happy * DAY.BONUS), ''], [b('Annoyed'), 'past it', pct(DAY.MOOD.Annoyed * DAY.BONUS), '"where are you??"'],
          [b('Mad'), 'past ' + ORDER.MAGGIE.Mad + ' times it', pct(DAY.MOOD.Mad * DAY.BONUS), '"it\'s fine. (it is not fine.)"'], [b('Furious'), 'past ' + ORDER.MAGGIE.Furious + ' times it', 'nothing', '"don\'t bother. I had cereal."'],
        ])),
        K.sect('Then', null, pics(['', 'What', ''], [
          [A.garage('The garage'), 'The garage', ['On the day\'s last screen, before you sleep. ', go('vehicles')]],
          [scene('ranks'), 'Experience and dollars', ['Counted and banked when you sleep. ', go('rules', 'ranks')]],
          [scene('growing'), 'The plants grow', ['A night brings a watered plant ' + pct(GROW.NIGHT) + ' of the way on. ', go('rules', 'growing')]],
        ])),
      ],
    },
    {
      id: 'ranks', group: 'day', name: 'Ranks', scene: () => A.card('Ranks', (c, w, hh, t) => { RANKS.forEach((r, i) => { t.shape(c, ['#5a6472', '#5f7f9a', '#4a8fc9', '#57b48a', '#9ac43c', '#f2c230', '#ff8a3d', '#e0484d'][i], t.round(26 + i * 30, 282 - i * 36, 236, 29, 7), INK, 3); t.words(c, r, 144 + i * 30, 297 - i * 36, 16, i === 5 || i === 4 ? INK : '#fff', 220); }); }),
      text: 'Experience makes you a better-known driver: ' + RANKS.length + ' ranks of three steps each. A step opens regions, puts vehicles in the garage, and lets Ray-Ray sell you better seeds.',
      facts: () => [['Speedy delivery', DAY.XP.Speedy + ' experience'], ['Normal', String(DAY.XP.Normal)], ['Slow', String(DAY.XP.Slow)], ['With a tip', DAY.XP_TIP + ' more'], ['Home to Maggie', String(DAY.XP_HOME)], ['A sale at a door', String(DAY.XP_DEAL)], ['Counted', 'When you sleep']],
      body: () => [K.sect('Every step', 'The first step takes ' + DAY.STEP + ' experience, and each one after it ' + DAY.STEP_MORE + ' more.', table(['Step', 'Experience in all', 'Opens'], Array.from({ length: RANKS.length * 3 }, (_, i) => { const o = opensAt(i); return [b(rankName(i)), n(xpTo(i)), h('div', { class: 'gw-b3-chips' }, o.regions.map((id) => go('regions', id)), o.things.map(T.rideChip), o.strains.map((s) => T.strainChip(s.id)))]; }), 'gw-b3-tab'))],
    },
    {
      id: 'stars', group: 'day', name: 'Dollars and stars', scene: () => A.card('Dollars become stars', (c, w, hh, t) => { coins(c, t, 60, 205, 12); arrow(c, t, 220, 330, 170); t.words(c, '★', 430, 165, 150, '#ffd24a'); t.words(c, money(DAY.STAR_DOLLARS) + ' of a day = 1 star', w / 2, 290, 26, CREAM); }),
      text: 'Dollars are the game\'s own money and stay in it. Stars are the site\'s, and a good day pays some of those too.',
      facts: () => [['One star', 'For every ' + money(DAY.STAR_DOLLARS) + ' of the day'], ['When', 'As you sleep'], ['The dollars', 'Kept: turning them into stars costs nothing']],
      body: () => [K.sect('What dollars buy', null, pics(['', 'What', ''], [
        [A.garage('The garage'), 'Vehicles and gear', [go('vehicles')]], [scene('growing'), 'Seeds, soil, pots and packing', [go('goods')]], [scene('studio'), 'An hour in the booth', [money(SHOP.SESSION) + '. ', go('rules', 'studio')]], [scene('operation'), 'People who work for you', [go('operation')]],
      ]))],
    },

    // -------------------------------------------------------------- the road
    {
      id: 'driving', group: 'road', name: 'Driving', scene: () => A.vehicle(VEHICLES.find((v) => v.id === 'hatch')),
      text: 'The car is light, quick to turn and hard to roll. Hold Drift in a turn, let go for a boost, and use the kerbs.',
      facts: () => [['Top speed', mph(TUNE.top) + ' mph in the hatchback'], ['While boosting', boost + ' mph'], ['A drift needs', mph(TUNE.driftMin) + ' mph'], ['Full boost', secs(TUNE.chargeMax) + ' of sliding'], ['On its roof', 'Set back on its wheels after ' + secs(TUNE.flipAfter)], ['In the river', 'Fished out, and the tip is lost']],
      body: () => [
        K.sect('The buttons', null, table(['To', 'Keyboard', 'Controller', 'Touch'], [
          [b('Drive and turn'), 'W A S D or the arrows', 'Triggers and the stick', 'The pads'], [b('Drift, or handbrake with no gas'), 'Z or Space', 'A', 'Drift'], [b('Get out, or in'), 'V', 'Y', 'Out'], [b('The phone'), 'E', 'Right shoulder', 'The phone'],
        ])),
        K.sect('Three things to learn first', null, pics(['', 'What', ''], [
          [road('A drift', (c, w, hh, t) => { c.strokeStyle = '#4a4f57'; c.lineWidth = 120; c.beginPath(); c.arc(40, 330, 260, -1.6, 0.1); c.stroke(); c.strokeStyle = '#22262d'; c.lineWidth = 7; for (const r of [240, 268]) { c.beginPath(); c.arc(40, 330, r, -1.3, -0.62); c.stroke(); } car(c, t, 258, 192, 1.5); t.words(c, '✦', 220, 160, 34, '#ffb03a'); }), 'Drift', ['Hold Drift in a turn at ' + mph(TUNE.driftMin) + ' mph or more. ' + secs(TUNE.chargeMin) + ' of sliding is the least that gives anything.']],
          [road('A boost', (c, w, hh, t) => { lane(c, w); car(c, t, 340, 198, 0); t.shape(c, '#ff8a3d', t.poly([298, 184], [180, 198], [298, 212]), null); t.shape(c, '#ffe15a', t.poly([298, 190], [230, 198], [298, 206]), null); }), 'Boost', ['Let go and the slide becomes speed: ' + TUNE.boostTop + ' times the top speed, for up to ' + secs(TUNE.boostTime) + '.']],
          [road('A launch', (c, w, hh, t) => { lane(c, w); car(c, t, 180, 198, 0); for (let i = 0; i < 5; i++) t.shape(c, 'rgba(240,240,240,0.7)', t.oval(120 - i * 22, 205 + (i % 2) * 12, 14 + i * 3), null); arrow(c, t, 260, 460, 198, '#ffe15a'); }), 'Launch', ['Standing still, hold Brake and Gas for ' + secs(TUNE.revMin) + ', then let go of Brake.']],
        ])),
        K.sect('What you can drive', null, K.grid('scenes', VEHICLES.map((v) => T.tileOf('vehicles', v.id)))),
      ],
    },
    {
      id: 'style', group: 'road', name: 'Style tips', scene: () => road('A near miss', (c, w, hh, t) => { lane(c, w, 90, 150); car(c, t, 200, 200, -0.1); car(c, t, 330, 134, 0, '#4a8fc9'); t.words(c, 'Near miss +$0.50', 300, 50, 30, '#ffe15a'); }),
      text: 'With the bag in the car, showing off goes on the tip. Crash and it is spilled.',
      facts: () => [['The most an order\'s tip can grow', money(ORDER.TIP_MAX)], ['A crash, or the river', 'Spills all of it'], ['With bungee cords', [pct(GEAR.find((g) => g.id === 'cords').spill), ' of it: ', go('vehicles', 'cords')]], ['Without a bag', 'Nothing: it only counts on a delivery']],
      body: () => [K.sect('What counts', null, pics(['', 'What', 'It adds'], [
        [scene('style'), 'Near miss', ['$0.50 for passing close to a car at more than ' + mph(9) + ' mph without touching it']],
        [road('A drift', (c, w, hh, t) => { lane(c, w); c.strokeStyle = '#22262d'; c.lineWidth = 7; for (const y of [176, 208]) { c.beginPath(); c.moveTo(60, y); c.quadraticCurveTo(170, y + 30, 270, y - 6); c.stroke(); } car(c, t, 310, 180, -0.5); }), 'Drift', ['About $1.50 a second, once it has lasted longer than half a second']],
        [road('A jump', (c, w, hh, t) => { lane(c, w); t.shape(c, 'rgba(0,0,0,0.35)', t.oval(320, 225, 44, 14), null); t.shape(c, '#c9a15a', t.poly([90, 220], [210, 220], [210, 176]), INK, 4); car(c, t, 320, 120, -0.22); }), 'Air', ['About $2 a second, for a jump of half a second or more']],
      ])), K.sect('What takes it away', null, dots('Hitting a car, a wall or a lamp post hard enough.', 'A pothole shakes a little out of it, and slows the car. East Providence has ' + REGIONS.eastprov.potholes + ' of them.', 'Ending up in the river.'))],
    },
    {
      id: 'tickets', group: 'road', name: 'Tickets', scene: () => road('A speed camera', (c, w, hh, t) => { lane(c, w, 140, 120); car(c, t, 180, 232, 0); t.shape(c, '#7d8794', t.round(392, 40, 14, 110, 4), INK, 4); t.shape(c, '#f2c230', t.round(352, 22, 80, 46, 8), INK, 5); t.shape(c, '#22262d', t.oval(372, 45, 14), CREAM, 3); t.shape(c, 'rgba(255,250,200,0.45)', t.poly([366, 50], [150, 210], [250, 260]), null); t.shape(c, '#fff', t.round(470, 40, 58, 72, 6), INK, 5); t.words(c, 'LIMIT', 499, 58, 15, INK); t.words(c, String(LAW.LIMIT), 499, 86, 32, INK); }),
      text: 'The police only write tickets, and a fine comes out of the day. Nobody is ever arrested.',
      facts: () => [['The limit', LAW.LIMIT + ' mph'], ['A camera minds', 'More than ' + mph(LAW.OVER) + ' mph'], ['The most a camera takes', money(LAW.FINE_MAX)], ['Bad parking', money(LAW.PARKING)], ['Never ticketed', [thing('board'), ' and ', thing('bike')]]],
      body: () => [
        K.sect('What gets a ticket', null, pics(['', 'What', 'When', 'The fine'], [
          [scene('tickets'), 'Speed camera', ['Past one faster than ' + mph(LAW.OVER) + ' mph'], [money(LAW.FINE) + ' and ' + money(LAW.PER_MPH) + ' for each mph over ' + LAW.LIMIT]],
          [road('A speed trap', (c, w, hh, t) => { lane(c, w, 90, 130); car(c, t, 400, 262, 0, '#f4f6f8'); t.shape(c, '#e0484d', t.round(384, 244, 14, 36, 4), INK, 3); t.shape(c, '#3a6fd0', t.round(400, 244, 14, 36, 4), INK, 3); car(c, t, 150, 188, 0); }), 'Speed trap', ['A cruiser waits by a main street for a while. The phone says when, and its place is on the map.'], ['As a camera']],
          [road('Bad parking', (c, w, hh, t) => { lane(c, w); car(c, t, 270, 198, 0); t.shape(c, '#fff', t.round(240, 170, 40, 26, 3), INK, 3); t.words(c, 'TICKET', 260, 184, 10, '#b03a2e'); }), 'Parking', ['A car left in a main street\'s lanes, or on the highway, for ' + LAW.GRACE + ' s while you walk. The kerb and every side street are free.'], [money(LAW.PARKING)]],
        ])),
        K.sect('What speed costs', null, table(['At', 'The fine'], [mph(LAW.OVER) + 1, 45, 55, 65, 85].map((m) => [b(m + ' mph'), money(fineFor((m + 0.2) / 2.237))]))),
        K.sect('Where the cameras are', 'The yellow squares on each region\'s map.', P.bars(Object.entries(REGIONS).map(([id, r]) => ({ name: r.name, n: r.cameras, href: K.at('regions', id) })), (x) => plural1(x, 'camera'))),
      ],
    },
    {
      id: 'weather', group: 'road', name: 'Weather', scene: () => A.weather('snow', 'Snow'),
      text: 'Bad weather is good money: tyres hold less and you see less, but more people order in, and the app gives you longer.',
      facts: () => [['The first day', 'Always dry'], ['Dry days after it', 'About ' + pct(S.DRY)], ['On a wet day', 'One kind of weather, in spells'], ['A spell lasts', S.SPELL[0] + ' to ' + S.SPELL[1] + ' s'], ['Between spells', S.GAP[0] + ' to ' + S.GAP[1] + ' s']],
      body: () => [K.sect('The kinds', null, pics(['', 'What', 'How often', 'Tyres hold', 'You see', 'Orders pay', 'The app allows'], [['clear', { ...CLEAR, odds: 0 }], ...Object.entries(S.WEATHER)].map(([k, w]) => [A.weather(k, k), k[0].toUpperCase() + k.slice(1), w.odds ? pct(w.odds) + ' of wet days' : pct(S.DRY) + ' of days', w.grip === 1 ? 'as in the dry' : pct(w.grip) + ' as well', w.see[1] + ' m', times(w.pay), w.slow === 1 ? 'the drive' : w.slow + ' times the drive']))),
        K.sect('What the phone says', null, dots(...Object.values(S.WEATHER).map((w) => '"' + w.starts + '"')))],
    },
    {
      id: 'events', group: 'road', name: 'Rushes and speed traps', scene: () => phone('A dinner rush', 'Dinner rush!', [['$14.25 · 0.5 mi'], ['$9.75 · 0.3 mi'], ['$18.00 · 0.9 mi'], ['Pays ' + rush.pay + ' times', '#fff', 15, '#e0484d']]),
      text: 'Now and then something happens in town for a minute or so.',
      facts: () => [['An event lasts', S.EVENT[0] + ' to ' + S.EVENT[1] + ' s'], ['Between them', S.QUIET[0] + ' to ' + S.QUIET[1] + ' s'], ['Never before', 'The day\'s first ' + S.FIRST + ' s']],
      body: () => [K.sect('The two kinds', null, pics(['', 'What', 'How often', 'What happens'], [
        [scene('events'), 'Dinner rush', pct(rush.odds), ['Orders pay ' + rush.pay + ' times, and the next offer comes in about ' + (ORDER.OFFER_EVERY * rush.every).toFixed(1) + ' s instead of ' + ORDER.OFFER_EVERY]],
        [scene('tickets'), 'Speed trap', pct(S.EVENTS.trap.odds), ['A cruiser by a main street. ', go('rules', 'tickets')]],
      ]))],
    },

    // -------------------------------------------------------------- the side business
    {
      id: 'growing', group: 'side', name: 'Growing', scene: () => A.card('A row of pots', (c, w, hh, t) => { c.fillStyle = '#6b4a34'; c.fillRect(0, 250, w, 80); c.fillStyle = '#ffe9a8'; c.fillRect(60, 24, w - 120, 16); [[0.2, 'bucket'], [0.5, 'bucket'], ['ripe', 'quahog'], ['ripe', 'gansett']].forEach(([stage, kind], i) => t.plant(stage, kind, 6 + i * 136, 98, 1.32)); }),
      text: 'The spare room at home is a grow room. Soil, a seed and water; a plant is ripe in ' + mins(GROW.RIPE) + ' of play.',
      facts: () => [['Pots to start with', String(GROW.START)], ['The room holds', GROW.POTS + ' pots'], ['Ripe in', mins(GROW.RIPE)], ['A watering lasts', mins(GROW.WATER)], ['Left dry', 'One quality worse for every ' + mins(GROW.DRY)], ['A plant gives', GROW.YIELD + ' buds'], ['A night\'s sleep', pct(GROW.NIGHT) + ' of the way, if watered']],
      body: () => [
        K.sect('From pot to bag', null, h('div', { class: 'gw-b3-steps' }, [['empty', 'An empty pot'], ['soil', 'Fill it with soil'], [0.1, 'Plant a seed, and water it'], [0.5, 'Half grown'], ['dry', 'Thirsty: water it'], ['ripe', 'Ripe: harvest it']].map(([st, cap], i) => h('figure', null, h('span', { class: 'gw-b3-plate' }, st === 'dry' ? A.plant(0.7, 'quahog', cap, { dry: true }) : A.plant(st, 'quahog', cap)), h('figcaption', null, (i + 1) + '. ' + cap))))),
        K.sect('What it takes', null, K.grid('mons', ['soil', 'pot', 'can', 'baggie', 'jar'].map((id) => T.tileOf('goods', id)))),
        K.sect('How good it is', 'A plant that never went dry by hand is ' + QUALITY[GROW.BEST] + '. Top needs trained growers, from the operation.', table(['Quality', 'Pays', 'A bag of ' + STRAINS[0].name], QUALITY.map((q, i) => [b(q), pct(DEAL.QUALITY[i]) + ' of the price', money(priceOf(STRAINS[0].id, i))]))),
        K.sect('Good to know', null, dots('A ripe plant waits for you and wants no water.', 'A bud is loose: pack it one to a baggie, or ' + GROW.JAR + ' to a jar, to sell it.', ['Seeds come from Ray-Ray, and what he has goes by your rank: ', go('strains'), '.'])),
      ],
    },
    {
      id: 'mixing', group: 'side', name: 'Mixing', scene: () => A.card('Mixing', (c, w, hh, t) => { t.item('bag:quahog', 40, 100, 1.2); t.words(c, '+', 208, 170, 60, CREAM); t.item('syrup', 236, 104, 1.1); arrow(c, t, 376, 424, 170); t.item('bag:quahog', 420, 60, 1.2); effectsOf(mixOne('bag:quahog:2', 'syrup')).forEach((e, i) => t.effect(e, 428 + i * 66, 212, 0.52)); }),
      text: 'Stir something from the kitchen into a bag and it does something new. A mixed bag sells for more, and for more again to someone who likes what it does.',
      facts: () => [['Effects in one bag', 'At most ' + MIX.MOST], ['An effect the buyer likes', 'Counts ' + MIX.LIKED + ' times'], ['A mixer', 'One of it to each bag'], ['Kitchen things', String(MIXERS.length)], ['Effects', String(EFFECTS.length)]],
      body: () => [
        K.sect('The six things to stir in', 'First it turns what is already in the bag; then it adds its own, if there is room.', table(['', 'Adds', 'Turns'], MIXERS.map((m) => [itemChip(m.id), fxChips([m.adds]), h('div', { class: 'gw-b3-turns' }, Object.entries(m.turns).map(([x, y]) => h('span', { class: 'gw-b3-turn' }, fxChips([x]), ' → ', fxChips([y]))))]), 'gw-b3-tab')),
        K.sect('The order matters', 'The same two things, in the same bag, the other way round.', table(['First', 'Then', 'The bag is', 'Pays more'], [['clamcake', 'hotsauce'], ['hotsauce', 'clamcake'], ['hotsauce', 'lemonade'], ['lemonade', 'hotsauce']].map(([x, y]) => { const id = mixOne(mixOne('bag:bucket:2', x), y); return [itemChip(x), itemChip(y), fxChips(effectsOf(id)), '+' + pct(worthOf(id))]; }), 'gw-b3-tab')),
        K.sect('Every effect', null, K.grid('mons', T.itemsOf('effects').map((e) => T.tileOf('effects', e.id)))),
      ],
    },
    {
      id: 'selling', group: 'side', name: 'Selling', scene: () => phone('A text from a customer', 'Messages', [['2 of Quahog Purple,'], ['Good or better?'], ['Deal', '#fff', 14, '#2f9e5a'], ['Ask for more', INK, 14, '#f2c230']], (c, t, x) => { who(c, t, x + 60, 170, '#4a8fc9', 1.4); arrow(c, t, x + 190, x + 110, 170); t.item('bag:quahog', x + 180, 110, 1); }),
      text: 'Give a stranger a bag at the door. If it is good enough, they are a customer, and they text when they want more.',
      facts: () => [['Who might buy', T.people.filter((q) => T.taste(q.id).prospect).length + ' of the ' + PEOPLE.N + ' people in town'], ['Orders waiting', 'At most ' + DEAL.OPEN], ['A text comes', 'Every ' + Math.round(DEAL.EVERY[0] / 60) + ' to ' + Math.round(DEAL.EVERY[1] / 60) + ' s'], ['Answer within', Math.round(DEAL.ASK / 60) + ' s'], ['Bring it within', mins(DEAL.WINDOW[0]).replace(/ minutes?$/, '') + ' to ' + mins(DEAL.WINDOW[1])], ['Asking for more', pct(DEAL.COUNTER - 1) + ' more, and ' + pct(DEAL.COUNTER_ODDS) + ' say yes the first time'], ['Experience', DAY.XP_DEAL + ' a sale']],
      body: () => [
        K.sect('How it goes', null, table(['', 'What', 'How they feel about you'], [
          [b('1. A free sample'), 'At their door. It must be as good as they expect; something they like may be one quality worse.', '+' + DEAL.HAPPY.sample], [b('2. They text'), 'One to about five bags, often of a kind they like. Agree, ask for more once, or say no.', DEAL.HAPPY.refused + ' for a no'],
          [b('3. You bring it'), 'By hand, to their door. The cheapest bags that are good enough go.', '+' + DEAL.HAPPY.done], [b('Too late'), 'They give up and buy somewhere else.', String(DEAL.HAPPY.gone)],
        ])),
        K.sect('What a bag is worth', 'The kind\'s price, times its quality, times what the buyer can spend. Then more for what it does.', dots('A kind they like pays ' + pct(DEAL.LIKED - 1) + ' more.', ['A mixed bag pays for each effect, and twice for one they like: ', go('rules', 'mixing'), '.'], 'People differ in what they can spend, from ' + pct(0.85) + ' to ' + pct(1.25) + ' of the usual price.')),
        K.sect('Who buys', 'Each person\'s page says what they like.', K.grid('mons', T.people.filter((q) => T.taste(q.id).prospect).slice(0, 8).map((q) => T.tileOf('people', T.idOf(q)))), h('p', null, go('people', null, 'Everybody in town'))),
      ],
    },
    {
      id: 'operation', group: 'side', name: 'The operation', scene: () => A.card('The operation', (c, w, hh, t) => { who(c, t, 70, 160, '#57b48a', 1.2); t.item('pot', 100, 160, 0.8); arrow(c, t, 194, 246, 180); t.item('jar:gansett', 240, 124, 1); arrow(c, t, 352, 400, 180); who(c, t, 440, 160, '#e08a3c', 1.2); coins(c, t, 482, 250, 3); t.words(c, 'grow', 82, 285, 22, CREAM); t.words(c, 'stash', 300, 285, 22, CREAM); t.words(c, 'sell', 440, 285, 22, CREAM); }),
      text: 'After ' + OPS.UNLOCK + ' sales by hand the phone gets one more app: other people grow and sell for you, and it goes on while you are away.',
      facts: () => [['Opens', 'After ' + OPS.UNLOCK + ' sales by hand'], ['A grower', OPS.POTS + ' pots, ' + OPS.POTS * OPS.POT + ' bags a minute'], ['A dealer', OPS.REACH + ' bags a minute, and keeps ' + pct(OPS.CUT)], ['The stash holds', OPS.STASH + ' bags a grower'], ['The safe holds', money(OPS.SAFE) + ' to begin with'], ['While you are away', 'Up to ' + OPS.AWAY_MS / 3600000 + ' hours']],
      body: () => [
        K.sect('How it runs', null, dots('Growers fill the stash; dealers sell from it into the safe, less what they keep.', 'A full stash stops the growers, and a full safe stops the dealers. You empty the safe yourself.', 'They grow the best kind your rank can grow.', 'A food delivery makes everyone work ' + OPS.BUZZ + ' times as fast for ' + OPS.BUZZ_MIN.delivery + ' minutes, a sale by hand for ' + OPS.BUZZ_MIN.sale + '; it adds up to ' + OPS.BUZZ_MAX + '.')),
        K.sect('What you can buy', null, K.grid('scenes', T.itemsOf('operation').map((x) => T.tileOf('operation', x.id)))),
        T.towns(),
      ],
    },

    // -------------------------------------------------------------- the music
    {
      id: 'studio', group: 'music', name: 'Recording a song', scene: () => A.card('The booth', (c, w, hh, t) => { const cell = 13, x0 = 214, y0 = 26; c.fillStyle = '#12151a'; c.fillRect(x0 - 6, y0 - 6, BOOTH.W * cell + 12, BOOTH.H * cell + 12); const rows = ['##.#######', '####.#####', '#.##..####', '#..#...##.']; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') { c.fillStyle = BOOTH.PIECES[(i * 3 + j * 5) % BOOTH.PIECES.length].colour; c.fillRect(x0 + i * cell, y0 + (BOOTH.H - 4 + j) * cell, cell - 1, cell - 1); } })); const p = BOOTH.PIECES[4]; c.fillStyle = p.colour; for (const [i, j] of p.cells) c.fillRect(x0 + (4 + i) * cell, y0 + (6 + j) * cell, cell - 1, cell - 1); t.shape(c, '#7d8794', t.round(96, 120, 12, 150, 4), INK, 4); t.shape(c, '#c9d2dc', t.oval(102, 96, 30, 40), INK, 5); for (const y of [80, 94, 108]) { c.fillStyle = '#5e6a73'; c.fillRect(76, y, 52, 4); } t.words(c, '♪', 440, 120, 90, '#ffd24a'); t.words(c, '♫', 480, 220, 70, '#7fe3ff'); }),
      text: 'Sokin\'s booth records a song as a falling-block game: fill a line across and that is a bar on tape. ' + BOOTH.BARS + ' bars is a song.',
      facts: () => [['A session', money(SHOP.SESSION)], ['A song', BOOTH.BARS + ' bars'], ['The booth', BOOTH.W + ' across, ' + BOOTH.H + ' up'], ['If it reaches the top', 'The take is scrapped, and the money is gone'], ['It speeds up', 'Every ' + BOOTH.EVERY + ' bars'], ['Where', go('people', 'studio')]],
      body: () => [
        K.sect('The ' + BOOTH.PIECES.length + ' pieces', 'They come from a shuffled bag, so none stays away for long.', h('div', { class: 'gw-b3-steps small' }, BOOTH.PIECES.map((p) => h('figure', null, h('span', { class: 'gw-b3-plate' }, A.piece(p)), h('figcaption', null, p.name))))),
        K.sect('How fast it falls', null, P.bars(Array.from({ length: Math.ceil(BOOTH.BARS / BOOTH.EVERY) }, (_, i) => ({ name: 'From bar ' + (i * BOOTH.EVERY + 1), n: 60 / fallEvery(i * BOOTH.EVERY) })), (x) => x.toFixed(1) + ' rows a second')),
        K.sect('Which song', null, P.p('Alone, Beeps records his next solo song. With friends along, a song that needs exactly the people in the room comes first. ', go('rules', 'friends-and-songs'), '.')),
        K.sect('Some of the tapes', null, K.grid('charms', T.itemsOf('songs').slice(0, 8).map((x) => T.tileOf('songs', x.id)))),
      ],
    },
    {
      id: 'friends-and-songs', group: 'music', name: 'Bringing friends', scene: () => A.group([beeps, ...T.friends], 'The crew'),
      text: 'Songs with somebody else on them need that somebody in the room. Three friends sit out on their steps in Pawtucket: ask them along.',
      facts: () => [['Who', h('span', null, T.friends.flatMap((q, i) => [i ? ', ' : '', go('people', q.id)]))], ['At once', 'Up to ' + CREW], ['Songs with a friend on them', String(A.SONGS.feats.length)], ['Songs alone', String(A.SONGS.solo.length)]],
      body: () => [K.sect('The three', null, K.grid('mons', T.friends.map((q) => T.tileOf('people', q.id)))), K.sect('Songs each is on', null, P.bars(T.friends.map((q) => ({ name: q.name, n: A.SONGS.feats.filter((s) => s.feat.includes(q.name)).length, href: K.at('people', q.id) })), (x) => plural1(x, 'song')))],
    },
    {
      id: 'radio', group: 'music', name: 'The radio', scene: () => A.card('The radio', (c, w, hh, t) => { t.shape(c, '#22262d', t.round(70, 80, 420, 180, 20), INK, 6); t.shape(c, '#0e2a1c', t.round(170, 104, 220, 60, 8), '#3a4350', 4); t.words(c, '♪  ♫  ♪', 280, 135, 32, '#39ff88'); for (const x of [120, 440]) { t.shape(c, '#5e6a73', t.oval(x, 170, 34), INK, 5); t.shape(c, CREAM, t.round(x - 3, 140, 6, 22, 3), null); } for (let i = 0; i < 5; i++) t.shape(c, ['#e0484d', '#f2c230', '#57b48a', '#4a8fc9', '#8a5ac9'][i], t.round(172 + i * 45, 194, 36, 30, 6), INK, 4); }),
      text: 'The car plays Beeps\' own songs, and only the ones he has recorded. The phone\'s Music app picks one.',
      facts: () => [['Songs in the game', n(A.SONGS.all.length)], ['Known from the start', [String(A.SONGS.starters.length), ': the record ', A.SONGS.starters[0].album]], ['On and off', 'Its own switch, kept on your device']],
      body: () => [K.sect('Known from the start', null, K.grid('charms', A.SONGS.starters.slice(0, 12).map((s) => T.tileOf('songs', s.id)))), h('p', null, go('songs', null, 'Every song'))],
    },

    // -------------------------------------------------------------- things
    {
      id: 'carrying', group: 'keep', name: 'Backpack, boot and box', scene: () => A.card('The backpack', (c, w, hh, t) => { const ids = ['soil', 'seed:quahog', 'bag:gansett', 'jar:bucket', 'syrup', 'honey', 'baggie', '']; for (let i = 0; i < 8; i++) { const x = 58 + (i % 4) * 114, y = 48 + Math.floor(i / 4) * 122; t.shape(c, '#3d4a59', t.round(x, y, 102, 108, 12), '#5e6a73', 3); if (ids[i]) t.item(ids[i], x + 6, y + 10, 0.75); } }),
      text: 'Things take up places. What does not fit on his back goes in the car\'s boot, or in the box at home.',
      facts: () => [['Backpack', INV.SLOTS + ' places'], ['The boot', INV.BOOT + ' places'], ['The box at home', INV.BOX + ' places'], ['A place holds', 'A stack of one thing']],
      body: () => [K.sect('How many go in a place', null, table(['', 'In one place'], T.goodsIds.map((id) => [itemChip(id), String(itemOf(id).stack)]).concat([[T.strainChip(STRAINS[0].id, 'A bag of ' + STRAINS[0].name), String(itemOf('bag:bucket:2').stack)]]), 'gw-b3-tab')), K.sect('Good to know', null, dots('What you order from the phone\'s Shop comes to the box at his door, at the shop\'s own price.', 'A skateboard has no boot; the car\'s keeps what you left in it.'))],
    },
    {
      id: 'inventory', group: 'keep', name: 'Your Inventory', scene: () => A.card('Posting a parcel', (c, w, hh, t) => { t.shape(c, '#b9895a', t.round(70, 120, 160, 120, 8), INK, 5); c.fillStyle = '#e8d5a8'; c.fillRect(140, 120, 20, 120); arrow(c, t, 260, 350, 180); t.shape(c, '#3d4a59', t.round(380, 80, 130, 190, 12), INK, 5); for (const y of [100, 158, 216]) t.shape(c, '#26303a', t.round(394, y, 102, 40, 6), '#5e6a73', 3); t.item('bag:gansett', 424, 98, 0.35); t.item('jar:quahog', 424, 156, 0.35); t.item('honey', 424, 214, 0.35); }),
      text: 'Things can leave the game: post them to your account\'s Inventory, and trade them with other players there.',
      facts: () => [['A parcel holds', INV.SEND + ' places'], ['It goes', 'When you sleep'], ['Coming back', 'Into the box at home'], ['What he grew', 'Can be traded, staked or sold for stars'], ['Everything else', 'Can be traded']],
      body: () => [K.sect('What can be sold for stars', 'Only what came out of a pot of your own.', K.grid('mons', STRAINS.slice(0, 6).map((s) => T.tileOf('strains', s.id))))],
    },
    {
      id: 'regulars', group: 'keep', name: 'The regulars', scene: () => A.group(T.people.slice(0, 5), 'Some of the regulars'),
      text: 'The same ' + PEOPLE.N + ' people order food every day. Each has a name, an address and favourite restaurants, and remembers how you treated them.',
      facts: () => [['People', String(PEOPLE.N)], ['They start at', PEOPLE.START + ' of ' + PEOPLE.MAX], ['A delighted one tips', 'Up to ' + pct(PEOPLE.TIP) + ' of the pay'], ['Favourite restaurants', PEOPLE.FAVS + ' each, and ' + pct(PEOPLE.FAV_ODDS) + ' of their orders come from them'], ['The phone\'s list', 'Regulars']],
      body: () => [
        K.sect('What changes their mind', null, table(['After', 'They feel'], Object.entries(PEOPLE.AFTER).map(([k, v]) => [b(k), (v > 0 ? '+' : '') + v]))),
        K.sect('How they feel', null, table(['', 'From', 'They tip'], PEOPLE.MOODS.map(([, name], i) => { const from = i ? PEOPLE.MOODS[i - 1][0] : 0; return [b(name), String(from), 'about ' + pct(PEOPLE.TIP * from / PEOPLE.MAX) + ' and up']; }))),
        K.sect('Where they live', null, P.bars(Object.entries(PEOPLE.LIVE).map(([id, k]) => ({ name: REGIONS[id].name, n: k, href: K.at('regions', id) })), (x) => plural1(x, 'person', 'people'))),
      ],
    },
    {
      id: 'together', group: 'keep', name: 'Playing together', scene: () => A.group([beeps, maggie, T.people[8], T.people[11]], 'Four in a room'),
      text: 'Two to ' + COOP.SEATS + ' players in a room share the same town, on the same day, with the same weather. Everyone earns their own.',
      facts: () => [['Players', '2 to ' + COOP.SEATS], ['The offers', 'Shared: the first to accept one has it'], ['The money', 'Each player\'s own'], ['The weather', 'The same for everyone']],
      body: () => [K.sect('What you see', null, dots('The others in their own vehicles, on the road and on the map.', 'Each player can be in a different region; those in the same one share its orders.', 'Your own save, rank and garage come with you.'))],
    },
  ];
  return R;
}
