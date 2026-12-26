// designwiki/games/descent_creatures.js — how each of Descent's creatures behaves, in numbers read from the game's own
// modules as the page opens. does(id) -> [sentences]; the Codex's own line is the page's lead and is not repeated here.
import { M } from '/descent/js/move.js';
import { H } from '/descent/js/harm.js';
import { KINDS } from '/descent/js/things.js';
import { C } from '/descent/js/creatures.js';
import { BD } from '/descent/js/bonds.js';
import { SP, MO } from '/descent/js/hollows.js';
import { FA, FB } from '/descent/js/fauna.js';
import { FR } from '/descent/js/frost.js';
import { FF, FG as FF2 } from '/descent/js/frostfauna.js';
import { MF } from '/descent/js/minesfauna.js';
import { CF } from '/descent/js/clockfauna.js';
import { BOSS } from '/descent/js/boss.js';
import { MC as MOTHER } from '/descent/js/mothercap.js';

export const n = (v) => Number(v).toLocaleString('en-US');
export const sec = (ticks) => { const s = Math.round(ticks / 6) / 10; return s + (s === 1 ? ' second' : ' seconds'); };
export const clock = (ticks) => Math.floor(ticks / 3600) + ':' + String(Math.round(ticks / 60) % 60).padStart(2, '0');
const r1 = (v) => String(Math.round(v * 10) / 10);
export const tiles = (sub) => r1(sub / 256 * 60 / 16) + ' tiles a second';
export const px = (v) => r1(v / 16) + (v === 16 ? ' tile' : ' tiles');
const run = `You run ${tiles(M.RUN)}.`;
const chill = `A chill holds you to ${tiles(FR.CHILL_SPEED)} for ${sec(FR.CHILL)}.`;

const DOES = {
  rat: () => [`It runs at ${tiles(KINDS.rat.speed)} and turns at walls and ledges.`, `It turns away from a fire ${C.FIRE_FEAR} tiles ahead.`, 'Set alight, it runs three times as fast, lights the wood it crosses, and dies when its fire goes out.', 'A maw toad eats it.'],
  wing: () => [`It wakes when you come within ${px(C.WING_WAKE)} and are not above it.`, `It flies at ${tiles(C.WING_SPEED)}. ${run}`, `After a bite it flies up and away for ${sec(C.WING_AWAY)}, then comes again.`],
  spider: () => ['It hangs over a drop on its thread and lets go when you pass right under it.', `On the floor it hops at you every ${sec(C.SPIDER_HOP)} while you are within ${px(C.SPIDER_SEES)}.`, `Its poison takes a heart every ${sec(BD.POISON_EVERY)}. An antidote or a boon at an altar cures it.`, 'One can fall out of a broken pot.'],
  maw: () => [`It walks its floor at ${tiles(C.MAW_WALK)} and lunges when you are within ${px(C.MAW_NEAR)}.`, `It rests ${sec(C.MAW_REST)} after a lunge.`, `It also eats rats, threadlings and sporelings. While it chews, for ${sec(C.MAW_CHEW)}, it does not bite: that is the time to hit it.`],
  eel: () => [`It swims its pool at ${tiles(C.EEL_SPEED)} and turns where the water ends.`, `It darts at a swimmer within ${px(C.EEL_SEES)}, at ${tiles(C.EEL_DART)}. You swim ${tiles(M.SWIM)}.`],
  grasp: () => [`It holds a swimmer for ${sec(C.GRASP_HOLD)}, then must rest ${sec(C.GRASP_REST)}.`, 'It never bites. The breath you lose in its grip is the harm.'],
  ember: () => ['It lights ladders, vines, boards and ropes as it lands on them.', 'Splash it, or lead it into a pool, and it is gone.'],
  armour: () => [`It stands still until you are within ${px(C.ARMOUR_WAKE)}, then takes ${sec(C.ARMOUR_RISE)} to rise.`, `It walks at ${tiles(C.ARMOUR_SPEED)} and sees ${px(C.ARMOUR_SEES)}.`, `After a blow it rests ${sec(C.ARMOUR_REST)}.`, 'It never steps off a ledge, so a drop saves you.'],
  shade: () => [`The warning comes at ${clock(H.WARN)} on a level. It comes at ${clock(H.HOLLOW)}, or at ${clock(H.HOLLOW - BD.HEAVY_HOLLOW)} under a heavy curse.`, `It moves at ${tiles(H.SHADE_SPEED)}, straight through rock. ${run}`, `It starts ${px(2 * H.SHADE_R)} across and grows to ${px(2 * H.SHADE_MAX)}.`, 'Nothing hurts it. Leaving the level is the only way out.'],
  hound: () => PAL, owl: () => PAL, cat: () => PAL,
  strider: () => ['Door gets on it. Door again, or Down and Jump, gets off.', `Riding: you run at ${tiles(M.RUN_RIDE)}, jump higher, and its kick hits for 2 where your sword hits for 1.`, 'It takes the first hit meant for you.', 'You can not crawl, climb or catch a ledge from its back.'],
  sporeling: () => [`It hops at you every ${sec(FA.SPORE_REST)} while you are within ${px(FA.SPORE_SEES)}.`, `Its spores hang for ${sec(SP.TICKS)}. Breathe them for ${sec(SP.DROWSE)} and you sleep for ${sec(SP.SLEEP)}.`, `Mother Cap buds them, ${MOTHER.BUDS} at a time.`],
  moth: () => [`It sees your lantern from ${px(FA.MOTH_SEES)} and keeps ${px(FA.MOTH_KEEP)} off you.`, `Every ${sec(FA.MOTH_EVERY)} it swoops, at ${tiles(FA.MOTH_SWOOP)}.`],
  slug: () => [`It crawls at ${tiles(FA.SLUG_SPEED)} and leaves mould every ${sec(FA.SLUG_MOULD)}.`, `Mould holds you to ${tiles(MO.SPEED)}.`],
  spitter: () => [`It sees ${px(FA.SPIT_SEES_X)} to either side and ${px(FA.SPIT_SEES_Y)} up or down.`, `It spits every ${sec(FA.SPIT_REST)}.`, 'The ball does not hurt. The spores it bursts into put you to sleep.'],
  shambler: () => [`It walks at ${tiles(FB.SHAMBLE)} and turns to you within ${px(FB.SHAMBLE_SEES)}.`, 'Throw things at it from far off, and the spores it puffs never reach you.'],
  mycelid: () => ['It lets go when you pass right under it, or when the roof it hangs from is gone.', `Its touch holds you for ${sec(FB.MYC_TANGLE)}, and does no harm on its own.`, `Then it rests ${sec(FB.MYC_REST)}.`],
  beetle: () => [`It walks at ${tiles(FB.BEETLE_WALK)} and sees ${px(FB.BEETLE_SEES)} along its row.`, `It curls up for ${sec(FB.BEETLE_CURL)}, then rolls at ${tiles(FB.BEETLE_ROLL)}. ${run}`, `A wall dazes it for ${sec(FB.BEETLE_DAZE)}.`],
  toad: () => [`It leaps from ${px(FB.TOAD_SEES)} away.`, `It rests ${sec(FB.TOAD_REST)} between leaps.`],
  rimewing: () => [`It wakes when you come within ${px(FF.WING_WAKE)}, below it.`, `It flies at ${tiles(FF.WING_SPEED)}.`, chill],
  skateseal: () => [`It sees you from ${px(FF.SEAL_SEES)} along its floor.`, `It slides at up to ${tiles(FF.SEAL_MAX_ICE)} on ice, and ${tiles(FF.SEAL_MAX)} on rock. ${run}`],
  lurker: () => [`It bursts up when you are within ${px(FF.LURK_NEAR)}.`, `Then it hops at you every ${sec(FF.LURK_REST)} while you are within ${px(FF.LURK_SEES)}.`],
  brute: () => [`It walks at ${tiles(FF.BRUTE_WALK)} and sees ${px(FF.BRUTE_SEES)}.`, `It throws a snowball every ${sec(FF.BRUTE_THROW_EVERY)}.`, chill],
  wraith: () => [`It drifts at ${tiles(FF2.WRAITH_SPEED)}, through rock, from as far as ${px(FF2.WRAITH_SEES)}. ${run}`, chill],
  spinner: () => [`It sees ${px(FF2.SPIN_SEES)} and spits every ${sec(FF2.SPIN_EVERY)}.`, `A web roots you for ${sec(FF2.SPIN_ROOT)}.`, chill],
  crab: () => [`It walks at ${tiles(FF2.CRAB_WALK)} and sees ${px(FF2.CRAB_SEES)} along its row.`, `It fires a shard every ${sec(FF2.CRAB_EVERY)}.`, 'Its shards hurt other creatures too.'],
  tortoise: () => [`It walks at ${tiles(FF2.TORT_WALK)}, and never minds you.`, 'The ice it leaves is a slide for you, and for a skate seal.'],
  mole: () => [`It feels you from ${MF.MOLE_SEES} tiles away.`, `It digs a tile every ${sec(MF.MOLE_EVERY)}, about ${r1(60 / MF.MOLE_EVERY)} tiles a second. ${run}`, 'It never digs through the edge of the level, or beside a door.'],
  golem: () => [`It walks at ${tiles(MF.GOLEM_WALK)} and sees ${px(MF.GOLEM_SEES)}.`, `Within ${MF.GOLEM_NEAR} tiles it rears up for ${sec(MF.GOLEM_REAR)}, then slams. It does so every ${sec(MF.GOLEM_EVERY)} at most.`, `On that floor, the slam knocks you flat for ${sec(MF.GOLEM_FLAT)}. In the air, it does nothing.`],
  sapper: () => [`It throws at you from ${px(MF.SAPPER_SEES)}, one bomb every ${sec(MF.SAPPER_EVERY)}.`, `It carries ${MF.SAPPER_BOMBS} bombs. Each goes off after ${sec(MF.SAPPER_FUSE)}.`, 'Its bombs break rock, so they can open a way, or a gem vein.'],
  glint: () => [`They see you from ${px(MF.GLINT_SEES)} and dart at ${tiles(MF.GLINT_SPEED)}.`, 'One swing can end all of a swarm.'],
  miner: () => [`It drifts at ${tiles(MF.MINER_SPEED)} from as far as ${px(MF.MINER_SEES)}.`, `It takes up to ${n(MF.MINER_TAKES)} gold, then flees for ${sec(MF.MINER_FLEE)}.`],
  worm: () => [`It lunges when you are within ${MF.WORM_NEAR} tiles along the floor.`, `Then it rests ${sec(MF.WORM_REST)} inside the rock.`],
  ram: () => [`It walks at ${tiles(MF.RAM_WALK)} and sees ${px(MF.RAM_SEES)} along its row.`, `It paws for ${sec(MF.RAM_PAW)}, then charges at ${tiles(MF.RAM_V)}. ${run}`, `A wall dazes it for ${sec(MF.RAM_DAZE)}.`],
  slime: () => [`It hops at you every ${sec(MF.SLIME_REST)} while you are within ${px(MF.SLIME_SEES)}.`, `Each small one has ${KINDS.slimelet.hp} heart, bites for ${KINDS.slimelet.bite}, and does not split again.`],
  cogling: () => [`It walks at ${tiles(CF.COG_WALK)}, and runs at ${tiles(CF.COG_RUN)} once you are within ${px(CF.COG_SEES)} on its row. ${run}`],
  hopper: () => [`It bounds at you from ${px(CF.HOP_SEES)} away.`, `It rests ${sec(CF.HOP_REST)} between bounds.`, 'It bounds high enough to pass under.'],
  turret: () => [`It sees ${px(CF.TUR_SEES)} along its row and fires every ${sec(CF.TUR_EVERY)}.`, 'Its bolts hurt other creatures too.'],
  roller: () => [`It rolls at ${tiles(CF.ROLL_V)}, and at ${tiles(CF.ROLL_RUSH)} with you within ${px(CF.ROLL_SEES)} on its row. ${run}`],
  sentry: () => [`It walks at ${tiles(CF.SENTRY_WALK)}, and at ${tiles(CF.SENTRY_RUSH)} once it sees you, within ${px(CF.SENTRY_SEES)}.`, `Step behind it and it takes ${sec(CF.SENTRY_TURN)} to turn round.`],
  drone: () => [`It sees you from ${px(CF.DRONE_SEES)} and follows at ${tiles(CF.DRONE_SPEED)}.`, `It drops a spark every ${sec(CF.DRONE_EVERY)} while it is over you.`],
  boiler: () => [`It walks at ${tiles(CF.BOIL_WALK)} and sees ${px(CF.BOIL_SEES)}.`, `Within ${px(CF.BOIL_NEAR)} it hisses for ${sec(CF.BOIL_HISS)}. The burst reaches ${px(CF.BOIL_REACH)}.`, 'The steam hurts other creatures too.'],
  magnet: () => [`It pulls from ${px(CF.MAG_SEES)} along its row, at ${tiles(CF.MAG_PULL)}. ${run}`, `It walks at ${tiles(CF.MAG_WALK)}.`],
  gearmaw: () => [`It rolls toward you for ${sec(BOSS.PROWL_TICKS)}. Its touch is ${KINDS.gearmaw.bite} hearts, and knocks you flat.`, `It stops and shakes for ${sec(BOSS.WARN)}, then charges straight across its hall at ${tiles(BOSS.CHARGE)}. ${run} Be above it, or behind it.`,
    `When it hits the wall it hangs open for ${sec(BOSS.OPEN)}. Now everything hurts it: a blow, a stomp or a throw for 1, a bomb for 3. While it is shut, only a bomb gets through, for 1.`, `The crash shakes ${BOSS.ROCKS} rocks out of the roof. Dust shows where. They stay on the floor to be thrown.`,
    `Below ${BOSS.RAGE_AT} hearts it also spits gears, one every ${sec(BOSS.SPIT_EVERY)}.`, `It spills ${n(BOSS.GOLD)} gold.`],
  mothercap: () => [`Her touch is ${KINDS.mothercap.bite} hearts, and throws you back.`, `She rests for ${sec(MOTHER.REST)}, budding sporelings.`, `She lobs ${MOTHER.VOLLEY} spore balls, or ${MOTHER.VOLLEY_RAGE} below ${MOTHER.RAGE_AT} hearts.`,
    `Then she breathes for ${sec(MOTHER.BREATHE)}. Now everything hurts her: a blow, a stomp or a throw for 1, a bomb for 3, and her touch does nothing. Before that, only a bomb gets through, for 1.`,
    `Then the floor rumbles under you for ${sec(MOTHER.ROOT_WARN)}, and roots burst up ${MOTHER.ROOT_TALL} tiles for ${MOTHER.ROOT_HURT} hearts. Below ${MOTHER.RAGE_AT} hearts they come up on both sides of you too.`, `She spills ${n(MOTHER.GOLD)} gold.`],
};
const PAL = ['One of the three waits, lost, on every level. Which of them it is, is chance.', `It follows you from within 7 tiles, and hops up after you. Carry it, or set it down and it stays.`, `Reach the exit with it in your arms, or within ${px(BD.EXIT_NEAR)}, and you gain a heart.`, 'If it dies you are cursed: gold is worth half until the curse is lifted.', 'Laid alive on an altar, it is the bigger offering.'];
export const does = (id) => (DOES[id] ? DOES[id]() : []);
export const DOES_IDS = Object.keys(DOES);
