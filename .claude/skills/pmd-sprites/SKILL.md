---
name: pmd-sprites
description: Use when making, checking, polishing or reviewing Pokémon Mystery Dungeon style (SpriteCollab format) sprite sheets for MicaSurvivor and Poketactica: the Gemini-made sets in spritelab/sets, back sprites from front sprites, or any sprite that must match the 1,083 real PMD sheets. Gives the PMD house style in measured numbers, the checker that scores a sheet against them, and the code-only polish tools.
---

# PMD sprites: the house style, measured

The owner can't edit sprites by hand, and I can't judge 24 px art reliably by eye. So the style is **numbers measured on the
1,083 real SpriteCollab sheets** (`micasurvivor/assets/pokemon/<dex>`). Every made sheet is scored against them; a fix is
judged by whether the numbers move into range, then by the owner's Yes/No in the Sprite Lab (`/spritelab/`).

Tools (all Node, no packages, no AI spend):
- `node tools/sprites/pmdstyle.mjs survey` re-measures the real sheets and writes `tools/sprites/pmdstyle.json`, the ranges.
- `node tools/sprites/pmdstyle.mjs check spritelab/sets/<set>/<num>` scores one creature: the measures outside the real
  10th–90th percentile.
- `node tools/sprites/pmdstyle.mjs compare` scores every made set: medians against the real ones, and counts outside range.
- `node tools/sprites/polish.mjs --set <id> --register` makes `<id>-polished` beside it (listed in `spritelab/sets.json`,
  so the owner sees both). The test is `overworld/tests/spritelab_polish_test.mjs`.
- `node tools/sprites/liven.mjs --set <set> --nums <a,b> --out <new set>` turns stiff walks into stand / step / stand / step
  (below) and swaps in the back views drawn in `tools/sprites/backs.mjs`. Works on the packed sheets: no raw drawings needed.
- `node tools/sprites/backface.mjs --set <set>` flags back-facing rows that show a FACE. Run it on every new set. The test
  of both is `overworld/tests/spritelab_lively_test.mjs`.

## The format (never changes)
7 animations (Idle, Walk, Attack, Shoot, Charge, Hurt, Faint), each a PNG of 8 rows = directions (0 Down, 1 DownRight,
2 Right, 3 UpRight, 4 Up, 5 UpLeft, 6 Left, 7 DownLeft), meta in `micasurvivor/js/data/sprites-meta.js` shape (w, h, n,
durations in 1/60 s, anchor). Left rows are the mirrored right rows. See `tools/sprites/pack.mjs`.

## The style, in numbers (real sheets: 10th percentile / median / 90th; measured 2026-12-21)
| Measure | p10 | median | p90 | What it means |
|---|---|---|---|---|
| colours (Idle + Walk) | 9 | 12 | 15 | the whole creature's palette |
| shades a colour family | 2.0 | 2.6 | 3.75 | ramps are short: 2–4 shades |
| colour families (hues) | 3 | 4 | 6 | |
| shadow saturation shift | 0.00 | **+0.21** | 0.54 | shadows are MORE saturated than lights |
| shadow hue shift | 0° | 5° | 17° | a small turn of hue into shadow |
| outline: pure black | 93% of all edge pixels are exactly 0,0,0 | | | **pure black, never tinted** (tint 0 on all) |
| outline darker than inside | 54% | 72% | 89% | of edge pixels, darker than 2 px inside |
| any colour darker than the outline | 0 | 0 | 0 | the outline is always the darkest thing |
| outline under the feet | 100% | 100% | 100% | **the feet are outlined** |
| lit outline (top lighter) | 0 | 0 | 0 | the outline is never lit |
| inner lines (share of inner px) | 5% | 11% | 19% | inner lines ARE used |
| stray pixels (≤1 neighbour) | 0 | 0 | 0 | none, ever |
| semi-transparent pixels | 0 | 0 | 0 | none, ever |
| Idle height (Down) | 19 px | 24 px | 34 px | |
| height / battle sprite height | 0.22 | 0.36 | 0.50 | |
| walk bob (top of body) | 1 px | **2 px** | 6 px | |
| walk frames | 4 | 4 | 8 | |
| walk change frame to frame | 61% | 75% | 84% | of body pixels; the walk really moves |
| saturation / battle sprite | 0.61 | 0.96 | 1.63 | |
| brightness / battle sprite | 0.59 | 0.72 | 0.89 | PMD sprites are darker than their battle art |

## Rules from tutorials, checked against PMD
Studied with `/watch` (2026-12-21): an RPG walk cycle (youtube w1EsWjlQL48), "Pixel Art 101: Shading" (jO9ruYaCJmU),
"Pixel Art Tips #7 – Outlines" (4BSBb6YLe6M). A rule is kept only where the real sheets agree:
- KEPT: the outline is darker than every colour inside it. Shadows go darker AND more saturated, with a small hue turn.
  Only one brightest highlight. A walk is driven by head, hands, feet; the head is lowest when the limbs are at full
  stretch, highest when passing. The far leg is a darker shade. No stagnant pixels: a moving part changes every frame.
  Feet planted, no sliding. Shadows wrap the edge of a round form, not a stripe across its middle.
- REJECTED for PMD (it does the opposite): tinted outlines (PMD's are pure black); lighter outline on lit edges (never);
  no outline under the feet (PMD always outlines them); no inner lines on small sprites (PMD uses them); a 1 px bob (PMD's
  median is 2 px).

## What the Gemini sheets got wrong (299 measured 2026-12-21) and what fixes it
| Problem (sheets out of range) | Fix |
|---|---|
| tinted outlines (183) | polish.mjs: dark edge pixels → 0,0,0 (now 0) |
| flat shadows (95) | polish.mjs: darker shades of a flat family gain saturation (now 27) |
| stray pixels (68) | polish.mjs: removed, repeated until none (now 1) |
| stiff walks: change 57% vs 75% (173), bob 1 px vs 2 (112) | liven.mjs (2026-12-31; 178 creatures in `spritelab/sets/lively`: 43% to 72% over all 5 directions, bob about 2 px) |
| a wrong back view (a face on it, or turned to one side) | backface.mjs flags faces; draw the back in backs.mjs |
| few inner lines (124) | NOT YET: flag |
| too few colours (115), short ramps (87) | partly: richer shadows; adding shades needs a redraw |
| too big: 30 px vs 24 (39) | flag: rescaling pixel art spoils it; regenerate at the right size |

## The walk: stand, step, stand, step (read off the real sheets, 2026-12-31)
Most real walks are 4 frames, 8,10,8,10. Frames 1 and 3 are the SAME standing picture; 2 and 4 are a step on each foot. On a
step the head drops 2 px, the body leans over the foot that lands, and that foot reaches 2-3 px further. From the side the
legs swing apart and the body rocks. Gemini draws 4 near-equal poses instead, which is why its walks look stiff. `liven.mjs`
sorts a row's own frames into that order and moves them by whole pixels; rows are only added or taken out of the legs, so a
face is never cut. A creature with no legs needs `slither` (its `GAITS` table, or `--gait -165=slither`): it rises, sways, sinks.
Look at every creature it makes: a foot in the middle of the body, or a cape over the legs, is where it can go wrong.

## Back views
- `GAITS` in liven.mjs says which creatures have no legs to step on: `slither` (snakes, slugs, gowns: one frame that rises, sways and
  sinks), `sway` (the same from its own four frames), `float` (wings, ghosts, machines: its own frames, the whole body rising).
- LOOK at DownRight and UpRight beside Right before keeping a sheet: about one creature in four had a row, or one frame of a row,
  drawn facing LEFT, and `facing.mjs` passed them. The tail tells: facing right, it is on the left. `FRAMES` in liven.mjs turns them round,
  and drops a frame in another pose (turned round, a wing gone), which flashes by once a step.
- `backface.mjs` is a small net trained on real fronts and backs. On creatures it never saw it flags about 2 in 100 good backs
  and about half of real fronts. A flag means look; no flag does not prove a back is right. It does not see a back that is
  merely turned to one side (Baashaun -146): only the eye does.
- Drawing one (`backs.mjs`): a text grid of the left half, mirrored, with tails as strokes over it. Look at the battle sprite's
  back (`overworld/data/pokemon/<sprite>-b.png`) and the sheet's own UpRight row first. Two tails drawn evenly read as raised
  arms or rabbit ears: make them uneven. Stripes across the middle of a back read as a mouth: keep them at its sides.

## Where the detail went (the owner, 2026-12-22: "a massive degradation of quality between the input and the output")
Look at the RAW Gemini drawing first (`tools/sprites/raw/<set>/<num>/*.png`, kept locally, gitignored): Felunge's raw
drawing had the battle sprite's green eyes, pink ears, ruff and stripes. **The packing lost them, not the generation:**
1. The palette kept the most common colours (median cut). The small bright ones, which are the eyes and the inside of
   an ear, were exactly what got dropped.
2. Creatures were shrunk well under PMD's size for them (Felunge 23 px; PMD's norm is 0.36 x the battle sprite's
   height, about 34).

The fix is the packer's DETAIL mode (`packCreature({ detail: true, battle, battleBack, height: pmdHeight(battle) })`):
- the palette is the battle sprites' own colours (front AND back: the back views need the back's colours), chosen by how
  much they matter (`salientPalette`: a rare saturated or very dark/light colour counts like a common one);
- each pixel of the shrink is a vote among those colours, and a salient one wins with a third of the votes
  (`downsampleVote`);
- the height is PMD's (`pmdHeight`).

`node tools/sprites/repack.mjs --set <id>` re-packs a set this way from its raw drawings, with no AI call (the facing
turns come from the set's meta), polishes it, and writes `<id>-polished` ("— improved" in the Sprite Lab). Result over
296 creatures: height / battle 0.365 (PMD 0.364), 11 colours (was 9; PMD 12). Still off: a little brighter than PMD
(value / battle 0.83 vs 0.72), stiff walks, few inner lines.

## Mending a creature by hand (2027-01-01: the 120 marked "Repair")
The drawings were mostly good; the SHRINK spoiled them (limbs turned into black sticks, eyes gone, colours pulled to the battle
sprite's). Before asking for a new drawing, pack the old one again: `node tools/sprites/mend.mjs --nums <a,b> --lively` (no AI call),
then put right what you SEE wrong with a line in `mends.mjs`. What was learned:
- **The palette comes from the drawing**, small bright areas counted for more (shrink.mjs `paletteFrom`), not from the battle sprite.
- **The outline goes AROUND the small fill, never over it.** A limb thinner than a pixel is followed along its middle: 1 px of colour,
  black on both sides. Each cell is tried at 16 sub-pixel positions; the one most like the drawing wins.
- **Put a bad row together from good frames** (`i`, `w`, `a`): most wrong views have a right one in another animation's drawing.
  A frame facing left is mirrored (`m0`). No attack frame is right: `lunge` makes one from Idle.
- **Size by area, not height**: a raised tail or a puff of smoke makes the height lie. Idle and Attack are sized to Walk's bulk.
- **A nearly black creature**: `dark` lower (what counts as a line) and `lift` its dark colours a little, half towards grey. Lifting
  bright colours too turns them neon. A light lost in a dark body (a red eye, an orange nose): `add` its colour and `look: { glow }`.
- **Compare with the battle sprite at the end, not only with the drawing**: Masking's drawings had a black head in half the rows, the
  battle sprite a white one. The white rows were the right ones to spread.
- `spritelab/sets/lively` is what the games PLAY: a creature there is playable, and its frame sizes are copied into
  `micasurvivor/js/data/fakemon-sheets.js`. After changing one, run `tools/micasurvivor/gen_fakemon.mjs`. A mended creature not yet
  playable goes in `spritelab/sets/mended`; adding it to lively changes evolution lines and is the owner's choice.
- Not mendable this way, they need a drawing: Bamboon (no back view), Leviathao (no straight front), Tubjaw and Tubareel (front and back
  are a squeezed side view).

## Green creatures (2026-12-31)
Drawings are made on a #00FF00 background, and a green body's own colours sit only 70-110 from it. The old fixed cut of 100
erased them (Nupin, Chicoatl, Squawkabilly ...); the raw drawings were whole. `keyCut` (pack.mjs) now finds the gap between the
two. So a sheet with holes: look at the raw drawing before paying for a new one. What the packer can't tell by itself (a row
turned the wrong way, a glow that fades into the background, limbs thinner than half a pixel) goes in `FIXES` in repack.mjs,
one line a creature. Holes made the facing check guess wrong too: after a repack, look at which way every row faces.

## What the numbers miss: judging by eye
From looking at all 296 made creatures beside real sheets (2026-12-31). A sheet can pass every measure above and still be wrong, so look as well.
Real sheets keep an eye with a bright highlight in every front and side view, part the limbs with black inner lines and strong light and dark, and
hold colours and size through every animation. The commonest faults in ours, with how many creatures had them:
face or eyes unreadable 27, design changes between animations or directions 22, faces the wrong way in some frames 14, wrong back view 13,
thin parts broken off 12, green parts erased 11, colours change 10, size jumps 10, a "front" that is really three-quarter 9. Stiff walks: nearly all.
- Look at Walk and Attack going **Up**, not only Idle: Feliger (-127) has a good back in Idle and a face in its walk.
- A four-legged creature from behind shows its rump and the back of its head, no face. In a side walk the legs change shape in every frame.
- Put the battle sprite beside the sheet and name its parts: eyes, crest, tail, limbs. Is each one there in every direction?

## How to work
1. Measure before changing anything: `compare` for a set, `check` for one creature.
2. Code fixes first (polish.mjs), each one that can't spoil a sprite: run it on a REAL sheet, it must change ~nothing
   (Pikachu: 0.02%).
3. What code can't fix (stiff walk, lost parts, wrong size): a targeted AI redraw of that animation or row, guided by the
   owner's Sprite Lab note, within the sprite budget (memory: sprite-completion-project; $100 cap, ~$5 left 2026-12-21).
4. Show before/after in the Sprite Lab (`<set>-polished`); the owner's Yes/No is the final check. Never overwrite the
   original set.
5. Never generate a creature that has a real sheet (gen.mjs skips them). Licence: real SpriteCollab sheets are CC BY-NC;
   measuring them is fine, copying their pixels into ours is not.
