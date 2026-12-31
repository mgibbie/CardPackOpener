---
name: pixel-art
description: Use when DRAWING new pixel art for any game on the site — a person or trainer sprite, a face for Pokespire, an item, a small prop, a ground tile, a battle or sky background, a hit, blast or smoke effect — or when REVIEWING such art, or when adding sprites sourced from elsewhere. Gives the house style measured from the overworld's own people (16 x 32 frames, 15 colours, where the figure stands, how it is edged and shaded), the tool that builds a sprite from a text grid, checks it and previews it beside the game's own, measured rules and a review checklist for tiles, backgrounds and effects, and the rules on what may be drawn or sourced (original characters only).
---

# Drawing pixel art for the site

The tool is `tools/pixel_art.py`. A sprite is written as a text grid (a **spec**), built to a PNG, checked, and LOOKED AT
large beside the game's own people before anything is committed. Never commit a sprite you have not looked at.

**Ground, tiles, backgrounds, skies, hits, blasts and smoke: read `scenery.md` beside this file instead of the steps below.** It also
holds the review checklist.

The rest of this page is people, faces and items.

## What may be drawn, and what may be sourced
- **Draw only original characters.** Never a likeness of an existing character from any game, show or book: not the
  named trainers of the newer regions, not "the same but recoloured", not "inspired by" with the same hair, outfit and
  colours. A trainer the game has no sprite of gets an ORIGINAL figure that fits their job and type (an Electric Gym's
  model, an Ice Gym's skier), under their name, as `pokespire/js/story.js` `STANDINS` does with generic classes.
- **Tracing is drawing.** `study` is for learning the style (proportions, shading, how few pixels a face takes). Do not
  copy a studied grid and change a few pixels.
- **Sourcing from the internet** (owner, 2026-12-14: allowed). Take only art whose licence openly allows it (CC0,
  CC BY, or the author's own written permission), and not art that is itself a rip or a fan copy of an existing
  character: those are not the uploader's to give. Record every sourced file in `Plans/ART_CREDITS.md` (file, author,
  link, licence) in the same commit. The owner's email and project details never go in a request to an outside site.
- Sprites from the owner's own Reference folder (the decomps the overworld is built from) are cut, not drawn:
  `tools/pokespire_gen_faces.py`.

## The house style (measured from the 218 people sheets in `overworld/data/people`)
- **Frame**: 16 wide, 32 tall. A sheet is frames left to right: 0 faces you, 1 faces away, 2 faces left (right is the
  left one mirrored), 3 to 8 are the walk pairs (down, up, left). A face for Pokespire needs frame 0 only; a person who
  walks the overworld needs 9.
- **Where the figure stands**: rows 0 to about 10 are clear. The head starts at row 10 to 12, the feet end on row 30,
  row 31 is clear. The figure is about 20 rows tall and 12 to 14 wide, centred. The head is big: about 10 rows of the 20.
- **Colours**: 15 at most, plus clear (one GBA palette). The game's people use 6 to 16, about 12. Each material gets 2
  or 3 shades (light, base, dark), not a gradient. Skin is the same family everywhere: `#ffd5b4`, `#f6bd94`, `#de9473`.
- **Edges**: every pixel is fully there or fully clear. Each part is edged in ITS OWN dark shade (dark brown round
  hair, dark blue round a coat); black is kept for the eyes, the feet and the outer sides low down. An all-black
  outline reads heavier than the game's people.
- **Face**: eyes are 2 black pixels, 2 or 3 apart, on about row 21; a darker skin pixel or two for the cheeks or mouth.
  No nose. Hair or a hat takes rows 12 to 18 and overhangs the face.
- **Light** comes from above: the top of the hair and shoulders is lightest, under the hair's edge and the arms is
  darkest.
- **Saved as** a palette PNG whose colour 0 is clear (`make` does this). A sheet with no clear colour shows on a page
  as a box; that was a live bug once.

## The steps
1. **Study two or three of the game's own** that are close to what you want:
   `python tools/pixel_art.py study overworld/data/people/youngster.png 0`
   It prints the frame as a spec, so the proportions can be read row by row.
2. **Write the spec** (see `examples/hooded_wanderer.txt`, an original character): `size`, a line for each colour,
   then `frame` and its 32 rows of 16 characters. Start from the silhouette, then the big shapes, then shade, then the
   face. Keep specs with the art's tool or in the game's folder so the sprite can be rebuilt.
3. **Build**: `python tools/pixel_art.py make <spec.txt> <out.png>`
4. **Check**: `python tools/pixel_art.py check <out.png>`. "must fix" lines fail it (wrong size, no clear background,
   soft edges, too many colours, stray pixels, feet off the floor). "look again" lines are advice.
5. **Look**: `python tools/pixel_art.py preview <preview.png> <out.png> [more.png ...]` and READ the preview image.
   It shows the new sprites large, on grass and on the dark UI, left of a white line, with four of the game's own to
   the right, and all of them small at the size a page shows them. Ask: does it read as a person at the small size?
   Is it as tall, as wide and as bright as its neighbours? Does anything look like a hole or a blob? Fix the spec and
   go round again. Three rounds is normal.
6. **Wire it in and test it.** Pokespire faces live in `pokespire/faces/` and are listed in `story.js` `FACES`;
   `overworld/tests/pokespire_stage9_test.mjs` checks every face is a 16 x 32 sheet with a clear background.

## Other sizes
`size W H` in a spec makes any frame (an item icon is 24 x 24, a Crystal person 16 x 16). `check` and `preview` are for
16 x 32 people; for other sizes look at the game's own art of that kind first and match its size, colour count and edge.
