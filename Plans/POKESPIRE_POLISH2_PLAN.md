# Pokespire: polish, round 2

Owner, 2026-12-17: "improve the animation for pokemon fainting", then "what other ways can we improve this game with
polish", then, of the eight answers: **"make a plan to do all of these"**.

This follows `Plans/POKESPIRE_POLISH_PLAN.md` (P1 to P5) and `Plans/POKESPIRE_MAP_PLAN.md`. It comes after the second
Spire set (`Plans/POKESPIRE_SPIRE2_PLAN.md`), which added 400 cards, 192 key items and several new words (Hex, the
Doll and "Stitch", "Temper" and the Sacred Blade, Sly, Shades) that the page only shows as a word and a number.

## What holds for every stage
- **The page only. No rules change, no new rules number.** Where the page needs to know more than it is told, the
  engine tells it more in what it SHOWS (`view`, a fight's frames); nothing a fight or a run decides changes, and a
  recorded run plays to the same end. (`R.stats` is not touched: recorded runs are compared by it.)
- **Keyboard, controller and touch** each do everything a stage adds, and a test plays it by each.
- **The graphics levels and "reduce motion"** are kept: on Lighter and Still, and with reduced motion, what a stage
  animates is shown without the motion (the word, the number and the sound still tell it).
- **A phone held upright** is laid out for, not shrunk to.
- **One PR a stage**, cut from main, never stacked, with its own suite; the looks suite's kept list is updated when a
  stage draws something new, and the PR says which looks changed.
- **Stars, spectating, replays and bets** are untouched. A spectator and a replay see what the player sees.

## The stages

| # | Stage | What the player gets | Size |
|---|---|---|---|
| 0 | **Fainting** (DONE, 2026-12-17) | The faint is a fall, not a squash: flash, knock-back, a beat, it topples, dust, it fades. | small |
| 1 | **Words explained** | Any status, keyword or key item says what it does when you point at it, focus it or hold a finger on it. | medium |
| 2 | **The new mechanics, drawn** | The Doll stands in front of its Pokemon; Hex is marked on the HP bar; the Sacred Blade shows its strength; a card made Ethereal, Retained or "played twice" looks it. | large |
| 3 | **Key items have a presence** | A reveal when you get one; a count on the ones that count; a flash when one works in a fight; a bar that copes with many. | large |
| 4 | **Knock-outs land** | A freeze on the blow that does it, the Pokemon's own cry, a beat before the reward. | small |
| 5 | **Cards arriving** | A card put into your hand or a pile flies there from who made it. | medium |
| 6 | **Events** | What you chose is shown happening, with a line that says it. | small |
| 7 | **The end of a run** | A summary: the decks, the key items, the numbers, what beat you; the same seed again. | medium |
| 8 | **Card pictures by what a card does** | Doll, Hex, blade, Shade and helper cards each have a figure of their own. | medium |

### Stage 0. Fainting
Designed and in hand (`pokespire/css/motion.css`). Today the sprite flashes and squashes flat into the ground in under
a second, and its name plate greys at once. New, 1.3 s, in the same stepped style: white for a frame; knocked back; a
beat on its feet; it topples over away from what hit it; lands with a small bounce in a puff of dust; fades where it
lies. Its shadow slides out under it and its plate greys as it goes down.
- **A limit that shaped it:** the 3D stage redraws a sprite from its move, turn, flash and fade only. A "sink below the
  ground line" would need a clip that the 3D stage can't follow. Stage 4 may add that to the 3D stage if wanted.

### Stage 1. Words explained (DONE 2026-12-17)
- **One table of words** (`pokespire/js/words.js`): for every status the page can show and every keyword a card can
  carry, its name as shown, one or two plain sentences, and whether it is good or bad for its holder. The status
  chips, the card faces and this table read the same names (today a chip's name is made from the engine's key).
- **Where it shows:** a status chip on a Pokemon; a keyword in a card's words (Ethereal, Retain, Sly, Exhaust,
  Innate, Stitch, Temper, Hex...); a key item's icon; an enemy's intent.
- **How it is asked:** a mouse points; a finger holds (and lets go to close; a tap still does what a tap did); keys
  and a controller press one "what is this?" button on what is focused. One small panel, never off the screen.
- **A first-time note:** the first time a run shows Hex, a Doll, a Sacred Blade, Sly or a Shade, one line under the
  hand says what it is, once a device.
- **Test:** every status the engine knows that the page can show has an entry, and so has every keyword found in any
  card's words; the panel by mouse, finger and keys; nothing covers the hand.

### Stage 2. The new mechanics, drawn (DONE 2026-12-17)
- **The Doll:** a small stitched doll (an original sprite, by the pixel-art tool) on the ground in front of its
  Pokemon, with its own short HP bar. It arrives with a hop when first Stitched, grows a touch as it gains HP, jolts
  when it takes a hit, bursts into stuffing when it breaks, and leans forward when "your Doll deals" is played.
- **Hex:** a mark on the HP bar at the Hex number, so the gap to it can be seen; when HP is at or under it the bar
  beats and the plate says "Hex takes it at the end of its turn". Yours too.
- **The Sacred Blade:** its card shows the damage it will deal now, with the Tempered part in its own colour, and
  glints when Tempered.
- **Marks on a card:** Ethereal (the card is pale and see-through at its edge), Retain (a pin at its corner), "played
  twice" (a "x2" at its cost), "costs 1 more" (its cost in the warning colour). The line of text under the card that
  says it today stays, for the words.
- **What the engine must show:** a hand card's Temper (it shows marks already, from the second set's batch 5).
- **Test:** each mark and each state by a fight set up for it, at three sizes; the looks suite for the Doll.

### Stage 3. Key items have a presence (DONE 2026-12-17; the flash covers key items that work as triggers, and "every Nth" counts; the ones that count by other means have no number yet)
- **A reveal:** getting a key item (a reward, a Mart, an event, another key item) shows it large with its name and
  its words, and a sound, for a moment or until pressed; several in a row queue. The chooser's bar (rules 29) comes
  after it.
- **A count on the ones that count:** "every 5th card", "the next 5 combats", "after 5 elites", "3 times off the
  path": the icon carries the number left. The run and the fight show these counts to the page.
- **A flash when one works:** in a fight, the icon of a key item that just did something pulses, and its name floats
  once by the Pokemon it worked for. The fight's frames say which.
- **Many of them:** the bar shows 8 and "+N" today. It becomes rows that fold, newest first, with the tier's colour
  on each icon; the full list (the "Relics" button) groups them by what they do: in a fight, on the road, done.
- **Test:** a run given twenty key items; each kind of count; a fight where three fire in one turn.

### Stage 4. Knock-outs land (DONE 2026-12-17; the optional sink below the ground is not built: the owner chose the topple)
- **The blow that does it:** the fight holds still for a few frames on the hit that knocks a Pokemon out (longer for
  the last enemy), with the flash; then the fall of stage 0.
- **Its own cry:** the Pokemon's cry from the overworld game (`overworld/data/sounds/cries`), lower and slower, in
  place of the one faint sound; the kit's sound stays where a cry is missing or sound is off.
- **A beat before the reward:** the last enemy lies there for a moment, the "Victory!" word comes in over it, and
  only then the reward. (P5 gave the transition; this gives it the pause.)
- Optional, if the owner wants it: the 3D stage learns to clip a sprite at the ground, and the fall becomes a sink
  below the ground line as in the handheld games.
- **Test:** the order and the timing by the page's own clock; on Still graphics none of it waits.

### Stage 5. Cards arriving (DONE 2026-12-17; "put aside" has no flight of its own yet)
- A card that an effect puts into your hand, your draw pile or your discard pile flies there from the Pokemon that
  made it (yours or an enemy's), small, and the pile's count ticks up as it lands. A status card or a curse comes in
  the warning colour, so that a hand that got worse says why.
- The same for a card that leaves: Exhausted (it burns away to the Exhaust pile), put aside, turned into another card
  (it flips).
- **What the engine must show:** for each action, the cards made and moved, and by whom (a list in the frame; today
  the page can only see that a pile's count changed).
- **Test:** an enemy's status card; a Shade; a card turned into a helper; three at once.

### Stage 6. Events (DONE 2026-12-17; what happens at the prop is one of three effects, not a scene of its own for each prop: the props are painted into the backdrop)
- An event's choice is followed by a short scene, not a jump to the map: the prop does something (the egg is taken
  from the nest, the stranger's hand closes, the spring steams), one line says what happened ("Cupra carries a Flying
  Egg: it will hatch at your next rest"), and what was gained flies to where it goes (a card to the Pokemon's deck, a
  key item to the bar, money to the purse).
- The choices themselves show what they give as an icon beside the words.
- **Test:** each of the 12 events' choices; by keys and by finger.

### Stage 7. The end of a run (DONE 2026-12-17; the road is shown as rows of stop icons, one row a map, not on the small map itself)
- The screen that says how the run ended also says how it went: each Pokemon with its level and its deck (opened by a
  press), the key items, the road taken on the small map, and the numbers: fights won, cards played, the hardest hit
  dealt and taken, the card played most, how long it took.
- Lost: what beat you (the enemy, its card, the turn).
- **"The same seed again"** beside "New run", and the replay and clip links it has today.
- **How the numbers are kept:** counted beside the run, not in what a recorded run is compared by; a run from before
  this stage shows the numbers it has.
- **Test:** a won run and a lost run played by the auto-player: every number against the record played again.

### Stage 8. Card pictures by what a card does (DONE 2026-12-17; the wisp is kept to attacks that leave a Shade: a Skill that also leaves one keeps the figure of what else it does, so that the fight still shows it on its user)
- A card's picture is drawn from its type and a figure for what it does (a slash, a beam, a shield...). The second
  set's own ideas have no figure, so those cards look like any card of their type.
- New figures: a doll (Doll cards), a mark that closes like an eye (Hex), a blade with a shine (Temper and the Sacred
  Blade), a wisp (Shades), two hands (cards for a team-mate), a coin, a chain (Retain), a card fading (Ethereal).
- A card gets its figure from what it does, by rule, so that a new card needs no list.
- **Test:** the looks suite's kept list (and the PR says which pictures changed); every card of the second set has a
  figure that is not only its type's.

## Order
**The owner chose (2026-12-17, by the dialog): "My order"**: 0, 1, 2, 4, 5, 3, 6, 7, 8. And for the faint: **"Topple is fine"** (no sink below the ground line; the 3D stage is left as it is).

0 first (it is ready). Then **1 and 2**: they answer real confusion, and everything after is feel. Then 4 and 5
(small, and felt in every fight), 3, 6, 7, 8. Any order works after 0: no stage waits on another, except that stage
3's reveal and stage 5's flying cards share one "something arrives" motion and the second of them reuses it.

## What this plan does not do
- No new rules, cards, key items or balance. No music (the owner has not asked for any).
- Nothing in the overworld game or the other games.
