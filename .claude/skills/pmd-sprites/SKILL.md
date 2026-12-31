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
| stiff walks: change 57% vs 75% (173), bob 1 px vs 2 (112) | NOT YET: needs a walk re-timing / re-draw (a flag, for now) |
| few inner lines (124) | NOT YET: flag |
| too few colours (115), short ramps (87) | partly: richer shadows; adding shades needs a redraw |
| too big: 30 px vs 24 (39) | flag: rescaling pixel art spoils it; regenerate at the right size |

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
