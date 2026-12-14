# Pokespire maximum upgrade plan

Owner, 2026-12-14: "create a maximum upgrade plan. i want this to look like a game on the PS5. how can we level it up
insanely".

This is the third graphics plan. `POKESPIRE_GRAPHICS_PLAN.md` (G1 to G8) made everything pixel art that moves.
`POKESPIRE_POLISH_PLAN.md` (P1 to P8) made every screen a full-screen scene. Both are built and live. This plan is
what comes after: not more of the same, but a different way of drawing the game.

## 1. The honest answer first

Pokespire today is a good-looking **flat** game. Every screen is rectangles painted on a 2D canvas, plus web-page
boxes on top. However much more pixel art is added, it will keep looking like a polished web game, because three
things that make a console game look like one are missing entirely:

| Missing | What it is | Why flat drawing cannot fake it |
|---|---|---|
| **Depth** | A camera looking into a space: near things large and soft, far things small and hazy, the ground running away from you. | Our layers slide sideways. Nothing is ever nearer or farther. |
| **Light** | Things are lit by something: the sun, a lantern, a fire attack. Shadows fall. Bright things glow. | Our colours are painted on. A Flamethrower does not light the Pokémon next to it. |
| **A camera with intent** | The view moves to tell you what matters: it pushes in on a big hit, shakes, slows down for a knockout. | Our view never moves. |

So the plan is to **change the renderer**, not to draw more.

The target that fits this game exactly is the style often called **HD-2D**: small pixel-art characters standing in a
lit, three-dimensional miniature world, with soft focus, glow and real shadows. It is the one high-end console look
that is built *for* low-resolution sprites, and that matters because of a hard fact:

> The Pokémon are the game's own sprites, **44 by 48 pixels**, and I will not redraw them. Any plan that needs
> high-resolution or 3D Pokémon is not available to us. A plan that makes small sprites look precious is.

What "PS5" can and cannot mean here is in section 8.

## 2. What we already have to build on

- **three.js is already on the site** (`/battlecards/vendor/three.module.min.js`; Poketactica and b333ps use it). No
  new dependency.
- **Every scene is already data.** `sceneOf`, `mapSceneOf`, `placeOf`, `LANDMARKS` return rectangles, layer by layer.
  They can be painted onto textures and stood up in 3D as they are: none of the art of the last two plans is lost.
- **Motion plans exist per Pokémon** (`figures.js planOf`): how each one idles, lunges and recoils.
- **Effects are data too** (`particles.js KITS` for all 18 types).
- **Quality levels exist** (`quality.js`: Full, Lighter, Still) with a slow-device watcher. The new renderer becomes a
  level above Full, and today's game stays as the level below it.
- **The engines are untouched.** Everything here is view only, as every stage before it was.

## 3. The rule on hardware (owner, 2026-12-14)

Asked what phones should get, the owner answered: **"new look cant need a graphics card"**.

My question was badly put. Nothing in this plan needs a separate graphics card. Every phone and every laptop has a
graphics chip built in, and the web's 3D drawing (WebGL, which Poketactica and b333ps already use on this site) runs on
all of them. What I meant was only that the build machines have none.

The rule as I read it, and as this plan now follows it:

- **The new look must run on ordinary devices: a mid-range phone and a laptop with built-in graphics.** That is the
  device every stage is built and measured on, not a gaming PC.
- **Phones get the new look from the first stage**, not later.
- Every effect has a cheap form. Soft focus, glow and shadows are each chosen in the version a phone can afford, and
  the richer version is an extra for stronger devices, never the other way round.
- The game steps itself down when frames are slow (it already does this), and steps the picture's resolution down
  before it drops an effect.
- Today's drawing stays as the last resort for the rare device where 3D drawing is switched off or broken. It is a
  safety net, not "the phone version".

If you meant something else by it (for example: no 3D drawing at all), say so and the plan changes; that would be the
"stay flat, add light" route.

## 4. The stages

Each stage is one or more PRs. Sizes are relative to the earlier plans: **L** is about one G or P stage, **XL** is two
to three.

### Foundation

**M0. The stage renderer (L).** One WebGL canvas behind the interface, driven by the same views the page draws from
today. It can paint today's scenes as textures, so on day one it looks the same as now. Today's canvas drawing stays as
the "Classic" level, a safety net for the rare device where 3D drawing does not work. Nothing visible changes; this is
the floor everything stands on. It is built and measured on a phone from the start (section 3).

### The fight (the heart of it)

**M1. A world with depth (XL).** The fight becomes a miniature you look into.
- The ground is a real plane running away from the camera to a horizon.
- The far land, the middle land and the landmark stand at real distances. Moving the view shifts them correctly.
- Soft focus: what is far and what is very near blurs slightly; the Pokémon are sharp. This single effect is most of
  what makes a miniature look expensive.
- A sky with drifting cloud layers and, at night, stars that hold still while the land moves.

**M2. Light (XL).** Everything is lit, by rule.
- Each sprite gets a **shape map** worked out from its own pixels (no new art), so light can fall across it: a Pokémon
  is brighter on the side facing the sun and has a thin bright edge against a dark scene.
- The sun or moon by the run's hour; warm low light at dusk; cold blue at night.
- **Real shadows** on the ground, stretching at dusk.
- Things that should give light do: the cabin's window, the lava, the graveyard's lantern, the arena's floodlights,
  the cave's crystals.
- Glow on bright things, light shafts through forest and cave, ground mist, colour grading per land and hour.

**M3. Pokémon that are alive (XL).** The sprites stay 44 by 48, but they stop being stickers.
- Each sprite is drawn on a soft mesh that can bend: it breathes, shifts its weight, leans into an attack, stretches
  on a lunge, squashes on landing, recoils from a hit. Driven by the motion plans that already exist.
- Entrances from a burst of light; a knockout that dissolves instead of fading.
- A struck Pokémon flashes, and is lit by what struck it (M2).

**M4. A camera that directs (L).**
- A slow idle drift, so the scene is never a still picture.
- It pushes toward the target you pick, snaps to the attacker, and punches in on impact with a shake and a held frame.
- A knockout plays in slow motion. A Gym Leader's entrance gets a sweep.
- Bars close in for a signature move.
- Always short, always skippable, and one setting turns it down or off.

**M5. Moves as spectacles (XL).** The 18 type effects rebuilt on the graphics chip.
- Thousands of particles instead of dozens (as many as a phone holds smoothly; more on stronger devices).
- Effects **give light** (M2): fire lights the field orange, electricity strobes it.
- Distortion: heat haze over fire, a ring that bends the air on a heavy hit, ripples on water.
- Marks that stay for the fight: scorched ground, frost, puddles.
- Weather with weight: rain that splashes where it lands, snow that settles, sand that hides the far land, sun shafts.

**M6. Signature cut-ins (L).** A card of the top cost tier plays a one-second cut-in: the Pokémon close up in a panel
with speed lines and a flash of its type's colour. Skippable; a setting makes it play only the first time each fight.

### Cards

**M7. Cards as objects (XL).**
- Cards are thin slabs in the same 3D space as the fight, with true perspective when they tilt.
- **Foil finishes** by cost tier that catch the light as the card moves.
- The card's picture in layers at slightly different depths, so it shifts as the card turns.
- Drawing, playing and discarding are thrown arcs with a streak behind them; the draw and discard piles are real
  stacks that grow and shrink.
- A card that is used up burns away.

### The rest of the run

**M8. The map as a miniature (XL).** The map screen becomes a tilted model of the land: raised hills, trees and
buildings standing up, water that reflects, cloud shadows sliding across, soft focus at the edges. Your Pokémon walks
the road and the camera glides with it. Nodes not yet reachable sit in haze.

**M9. Places you stand in (L).** The Center, the Mart, events and tall grass become small lit rooms and clearings
in the same style. Catching a Pokémon becomes a sequence: the throw, the shake, the burst.

**M10. Sequences (L).** The moments a console game dwells on.
- The title: a slow flight over a living land, then the name.
- Choosing a starter: three pedestals under spotlights; the one you look at steps forward.
- A Gym: an entrance, the Leader's name, the room's colour.
- Evolution. The Champion's fall. The Hall of Fame.

### Feel

**M11. Interface in motion (L).** The interface keeps its pixel look but gains weight.
- Numbers roll, bars drain with a trailing ghost, plates slide with a little overshoot.
- Screen changes are camera moves, not wipes: the fight pulls back and becomes the map.
- **Controller rumble** on hits and knockouts.
- Sharp at any size: drawn at the screen's true resolution, up to 4K, and laid out for ultrawide.

**M12. Sound (XL, parked).** Listed because it is half of what makes a game feel like a console game: music per land,
mixed effects, room echo, a low thump under heavy hits. **You said "no sounds for now"**; this stays parked until you
say otherwise (decision 2).

### Reach

**M13. Levels and devices (runs through every stage).** The base level is what a mid-range phone runs smoothly; a
richer level adds to it on stronger devices. The picture's resolution scales itself to hold the frame rate, and the
game steps down a level when frames stay slow. Each stage is measured on a phone before it ships (section 3).

## 5. Order

The risk in a plan this size is building for months and only then finding out it does not look the way you pictured.
So the order is **one finished fight first**:

| # | Stage | Why here |
|---|---|---|
| 1 | M0 | Nothing else can start without it. |
| 2 | **Slice: M1 + M2 + M3 on ONE land** (the forest) | One fight that looks the way the whole game will. You judge it before anything else is built. If the direction is wrong, it costs one land, not nineteen. |
| 3 | M4, M5 on that same fight | The slice becomes a fight you would show someone. |
| 4 | Roll M1 to M5 out to all 19 lands | Mostly mechanical once one is right. |
| 5 | M7 | The hand is on screen all fight; it must match. |
| 6 | M8 | The second screen you see most. |
| 7 | M6, M9, M10, M11 | Sequences and feel. |
| 8 | M13 throughout (every stage runs on a phone); M12 after the slice, if you say so | |

## 6. How it is tested

Past stages were checked by reading rectangles and by exact fingerprints of drawings. 3D drawing cannot be pinned to
the pixel: different devices round differently, and the build machines draw it in software, slowly.

- **What is in the scene** is still data and is still checked exactly: what stands where, which lights are on, what
  the camera is doing, which effect is playing.
- **What it looks like** is checked loosely: a picture is compared with a kept one and must be close, not identical.
- **Speed** is measured: a frame budget per level, failing if a stage blows it. The budget is a phone's (section 3).
- **The Classic level** keeps every test it has today, unchanged.
- And one thing no test can do: **say whether it looks good in motion.** I have only ever seen stills of this game.
  From M0 on, each stage should come with a short recording for you to judge.

## 7. Decisions for the owner (answered 2026-12-14)

| # | Decision | Recommended | The owner's answer |
|---|---|---|---|
| 1 | The direction | A lit 3D miniature with pixel sprites (HD-2D). | **3D miniature.** |
| 2 | Sound | Unpark it later, after the slice. | **Later, after the slice.** Nothing is built for sound until the owner says. |
| 3 | Phones | Today's look first, the new one later. | **"new look cant need a graphics card".** Read as: it must run on ordinary phones and laptops, from the start. Section 3. |
| 4 | Where to start | M0, then the one-fight slice. | **One finished fight.** |

## 7a. What is built

**M0, the stage renderer (2026-12-14, on "Start building M0").** `pokespire/js/stage3d.js`,
`overworld/tests/pokespire_stage3d_test.mjs`.

- The fight's scene is drawn by the graphics chip: its eight layers are planes in a small 3D scene, seen straight on.
- It is the same picture as before. Measured against the 2D canvas over 315,000 pixels: the largest difference in
  any colour channel is 1 part in 255, by day, at night, in rain and in a Gym's colour.
- Cost, as measured: 7 draw calls; a steady frame about 0.6 ms on a laptop's built-in graphics, about 3.6 ms drawn
  wholly in software (no graphics chip at all), about 12 ms in software with the processor slowed four times. It draws
  10 times a second at a quarter of the stage's pixels, so a frame has 100 ms to spend.
- The 3D library is fetched after the page is up, and not at all with `?stage=classic`.
- It falls back to the 2D canvas by itself if the library cannot load, the chip cannot start, or the chip drops its
  picture mid-fight; the fight goes on looking the same.

Not done in M0, on purpose: only the FIGHT's scene is on the chip. The land behind the other screens, the map, the
rooms, the effects, the Pokémon and the cards are drawn as before; each moves over in its own stage.

Not measured: **a real phone.** The numbers above are a laptop with built-in graphics, software drawing, and a
slowed processor in a test browser. They leave a wide margin, but they are not a phone in a hand.

Nothing in M0 can be seen. The first stage with something to look at is the slice (M1, M2, M3 on the forest).

**M1, a world with depth, on the forest (2026-12-14, on "Start building M1").** `pokespire/js/stage3d.js`,
`overworld/tests/pokespire_depth_test.mjs`. The slice's first third: the forest only (`DEPTH_LANDS`).

- The forest's scene is a space a camera looks into. The ground runs away to the horizon, and its flecks are fixed to
  it, so they close up with distance.
- The far land, the middle land with the landmark, and the near tufts stand on that ground at real distances, each
  drawn the size it always was.
- The camera sways slowly about the spot **your** Pokémon stands on. The page tells the scene which row its feet are
  on, so this holds on a phone's layout as well as a wide one. That ground stays put on the screen; the far land
  slides 2 pixels each way, the middle land a little less, and what is nearer than your Pokémon the other way.
- Soft focus: the far land is blurred a little and hazed toward the sky, the near tufts blurred more, and a band of
  haze lies on the horizon. All done once when the scene is painted, so it costs nothing per frame.
- The sky and its clouds are at no distance and hold still.
- Cost: 8 draw calls; a steady frame still well under a millisecond on built-in graphics.

Not done, and why it matters for judging the slice:
- **The Pokémon, their platforms and the cards are not in the space yet.** They are still drawn by the page on top
  of it, so they do not sway or soften with it. Your Pokémon's ground is the camera's pivot so its feet stay planted;
  the enemy's stand at a slightly different distance and the ground under it drifts by about a pixel. M3 puts the
  Pokémon into the space.
- On a phone the enemy stands above the horizon, on its platform in the sky, as it did before. That layout was not
  made for a ground that runs back; it needs its own look in M3.
- No light yet (M2): the depth is shown by sliding and softness only.
- The sway is the only camera move (M4).
- Not measured on a real phone.

**No graphics chip: the 2D canvas stays (2026-12-14, fixing main's gate).** The day M0 merged, main's own gate began
to fail `pokespire_quality_test` (30 frames a second with the processor 4 times slower fell to about 12). The gate's
machines have no graphics chip, so the browser drew the 3D picture with the processor, which costs more than the 2D
canvas it replaced. That is the case the safety net is for. `upgrade()` now reads what is drawing and, when its name
says it is software (SwiftShader, llvmpipe, Microsoft Basic Render), stays on the 2D canvas and says why. A real chip,
or one that will not give its name, goes over to 3D as before. `?stage=3d` asks for 3D anyway; the tests of the 3D
scene use it. Lesson for later stages: a pull request's quick gate can pass by luck where the full gate on main does
not, so check main's run after each stage merges.

**M2, light, on the forest (2026-12-14, on "Start building M2").** `pokespire/js/stagelight.js`, `stage3d.js`,
`overworld/tests/pokespire_light_test.mjs`. The slice's second third.

- There is a sun or a moon in the forest's sky by the hour of the run: too high to see by day, low and orange at
  dusk with the sky glowing round it, a moon with a halo at night, a low rose sun at dawn on the other side.
- Everything takes the hour's colour. The hour is in the light itself now; the flat veil that used to be laid over
  the picture is only the weather's.
- The lands are lit from the sun's side: each shape is brighter toward the sun and darker away from it, with a thin
  bright edge. Worked out from each sheet's own pixels, once, when the scene is painted.
- The ground is brighter on the sun's side when the sun is low.
- A Pokémon that stands on the ground throws a shadow away from the sun: short by day, more than three times as
  long at dusk and dawn. It stands on the ground itself: the bright disc under it is not shown.
- Shafts of light lean through the trees by day, dawn and dusk; mist lies on the ground, thickest at the cool hours.
- Cost: up to 18 draw calls; a steady frame still a few milliseconds at most. A scene is painted once per hour.

Not done:
- **The Pokémon themselves are not lit.** They are still drawn by the page, with the old dimming at night. The same
  lighting of a shape from its own pixels is what M3 will put on them, along with the shadow following their motion.
- A shadow does not move when its Pokémon lunges or bobs (the page animates the sprite; the scene does not know).
- No real glow pass over the picture (too dear for a phone at this stage): the sun's glow and the shafts are drawn
  as flat shapes.
- The forest's landmark gives no light of its own; lands whose landmarks do (the cabin, the lava, the lantern) come
  at the rollout.
- On a phone the enemy is on its platform in the sky and throws no shadow.
- Not measured on a real phone.

**M3, Pokémon that are alive, on the forest (2026-12-14, on "continue").** `pokespire/js/stage3d.js`,
`overworld/tests/pokespire_sprites_test.mjs`. The slice's last third: **the forest fight is ready to be judged.**

- A Pokémon that stands on the ground is drawn IN the scene, at its own distance, and the page's own sprite of it is
  not shown. The sprite is the game's own (44 by 48); nothing is redrawn.
- It is lit by the hour, from the sun's side, with the bright edge: the same arithmetic on its own pixels that lit
  the lands. It is never as dark as the land at night, so it can always be read.
- It is drawn on a small mesh that bends: it breathes, sways a little, and leans the way it is moving.
- Every move the page already plays is played here too, frame for frame: the drop-in, the strike, the recoil, the
  heavy hit, the faint. The page still runs them on the sprite it no longer shows, and the scene reads where they
  have it. No motion was written twice.
- A flash is a flash of light; a faint dissolves the Pokémon pixel by pixel with a white edge; it arrives in a burst
  of light; a frozen one is icy, a sleeping one dim.
- Its shadow goes where it goes, and thins and shrinks when it leaves the ground. The page's static dark patch at its
  feet is not shown.
- While a Pokémon is mid-move the scene draws up to 30 times a second, and only while a picture is cheap to draw
  (under 6 ms); at rest it keeps its slow pace.
- A Pokémon's mesh, like a shadow's, is made once and moved afterwards.
- Cost: up to 20 draw calls; a steady frame about 2 ms.

Not done:
- The flying numbers, status marks, particles and the selection ring are still the page's, laid over the scene.
- The enemy on a phone's tall screen stands on its platform in the sky, so it is still the page's flat sprite.
- No animation frames were added: a Pokémon is still one picture, bent and moved. More frames per Pokémon would be
  new art (M6 in the plan).
- With no graphics chip the whole scene is the 2D canvas, with the page's sprites, as before the plan.
- Not measured on a real phone.

## 8. What this cannot do

- **It will not look like a big-budget 3D PS5 game.** No 3D Pokémon models, no realistic materials. The honest target
  is the best-looking pixel-art game you have seen on a console, not a photoreal one.
- **The Pokémon stay 44 by 48 pixels.** Light, shadow and motion make them look precious; they do not add detail.
- **It runs in a browser.** No ray tracing; true HDR output is not dependable yet. Glow, soft focus and grading get
  most of the way.
- **It is held to what a phone can draw** (section 3). That is a real ceiling: fewer particles, simpler soft focus and
  cheaper shadows than a console would use. The look survives; the excess does not.
- **It is large.** Thirteen stages, most of them bigger than a stage of the earlier plans. The slice is the point at
  which to decide whether to go on.
- **I cannot judge motion.** Said above; it is the main limit on getting this right without you watching it.
