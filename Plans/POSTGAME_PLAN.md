# The post-game: legendaries, new regions, Ransei

The full game ends when the SINNOH League is won. Everything after it is the post-game: the legendaries that have no
home in our four regions, then the regions of generations 5 to 9, then RANSEI.

## Decided (owner, 2026-12-28)
- Only legendaries **with no canon place in our regions** wait for the post-game. Until their own region is built they
  come through **HOOPA's rings**, opened by winning Sinnoh's League. Each one moves home when its region opens.
- In the post-game nothing has an assigned level: opponents are **level with the strongest of your team, or 1 or 2 above**.
- **Unova** comes from the demake BLACK & WHITE 3: GENESIS (BW3G): its maps, gyms and text.
- **Fan games** (Fire Ash, Golden Crown): import their maps and credit them.
- A region or part of one that nobody has made is **built by hand**: research first, then time spent getting better at
  map making, then the building. The look is the GBA's, like Hoenn. **The whole map and the full story.**
- Building order: Unova, Kalos, Alola, Galar (with the Isle of Armor and the Crown Tundra), Hisui, Paldea (with Kitakami and the
  Blueberry Academy). Then **Ransei**, from POKéMON CONQUEST.
- You arrive with your whole team, and the region's professor gives you one of its starters as well.
- **How the regions open (owner, 2026-12-29).** KANTO, JOHTO and HOENN together, joined by the portals; then JohKanto;
  then SINNOH; and when SINNOH's League is won, **every other region at once, in any order**. The **S.S. ANNE** sails to
  all of them. A region whose first town is not on the water has a boat captain there to talk to. (The order in the line
  above is the order they are BUILT in, never the order they must be played in.)
- **Wild POKéMON (owner, 2026-12-29).** All 1025 but the legendaries can be caught in the first four regions (KANTO, JOHTO,
  HOENN, JohKanto), with at least 350 fakemon. Every region has all of its own POKéMON, in the places the main games have
  them. Every region has fakemon, and no map is without one: wherever wild POKéMON can be met, at least one of those on
  its list is a fakemon.
- Work goes on without waiting; each part is merged when its full gate is green.

## The way there: the S.S. ANNE
- One crown opens it: SINNOH's. No region ever asks for another of the new regions first, in its gates, its story or its
  text; each one's story must read right whether it is the first you visit or the last.
- She is back at VERMILION HARBOR once CYNTHIA is beaten, and her captain asks where to. Every region that is built is on
  the list from that day; one that is not built yet is not shown.
- Each region has a captain in the town you arrive in who takes you back to KANTO. Where the town has no
  water it is only a captain to talk to: no harbour is drawn that the real town does not have.
- The first visit to each region is by ship, so its arrival scene is always seen. After that FLY reaches any town you
  have been to, in any region (see below).
- Levels follow your team, so any order is fair.

### Getting about (owner, 2026-12-29)
- **Boats go from KANTO.** VERMILION HARBOR sails to SINNOH once JohKanto's League is won (as today), and to every
  post-game region once CYNTHIA, SINNOH's Champion, is beaten. It is the S.S. ANNE's own list, with more places
  on it (the owner, 2026-12-29): no new boat and no new dock.
- **Every post-game region sails back to KANTO** (and so does SINNOH).
- **JohKanto is reached from JOHTO**, once the Leagues of KANTO, JOHTO and HOENN are all won. (True today: the Magnet
  Train and the road past Victory Road; `johkanto_gate.js`.)
- **FLY goes to any town you have been to, in any region, from any region.** So every region has a fly map of its own: its
  picture, every town on it, and its landing tile in front of the POKeMON CENTER. No region is finished without one.
- **The fly map switches between regions**: one region a page, left and right to turn it, by key, pad and touch. It has to
  hold all of them (about 17 pages with SEVII, Isle of Armor, Crown Tundra, Kitakami and so on), so the row of tabs, which
  is full at six, becomes a region name with arrows and a list to pick from.
- SEVII's page has no picture today and needs one.

## One path inside each region (owner, 2026-12-29)
The later regions open together, in any order. Inside each one there is a single path, and after every gym a choke point that
cannot be passed until that gym is beaten. Where they stand: the table "Choke points" in each `Plans/regions/<REGION>.md`, and
`tools/regions/<REGION>/chokes.json`, which `region_chokes_test` proves. A stage is not done until its region is built that way.

## Wild POKéMON
Counted on 2026-12-29, caught in the wild itself (not by evolving, breeding or a rift): the first four regions have 524
of the 927 that are not legendary or mythical, and 148 of the 623 fakemon. JOHTO and JohKanto have no fakemon.
- **What counts as catching:** the POKéMON itself in the grass, the water, a cave, on a rod, in a headbutted tree or under a
  smashed rock. An evolved one lives where the levels are high enough for it.
- **The real tables stay the common ones.** Newcomers share the rarer part of each table, by type and by place.
- **A region's own** (KANTO and JohKanto 1-151, JOHTO 152-251, HOENN 252-386, SINNOH 387-493, UNOVA 494-649 and so on) stand
  where one of that region's own games has them. One the games only give you as a gift gets a place that suits it.
- **Every later region** meets the same rule in its own stage: its natives in their real places, and fakemon.
- Ultra Beasts and Paradox POKéMON stay with the legendaries, behind HOOPA's rings, until their regions open: the Ultra Beasts in ALOLA, the Paradox POKéMON in PALDEA (owner, 2026-12-29).
- A test counts all of this and fails when a species loses its last place.

## What there is to work from (checked 2026-12-28)
| Region | Source | How much of it |
|---|---|---|
| Unova | BW3G (`AzureKeys/BW3G`, Game Boy Color, the same format our Johto came from) | All of it: 291 maps, 8 gyms, the League, 352 trainers. Its own story, set after BLACK 2 & WHITE 2. No licence file; the artists it credits are credited here |
| Kalos | Fire Ash (RPG Maker, GBA style, open map files) | 45 or so places: Lumiose, all the gym towns, Routes 4-8, 10-15, 17-22, Parfum Palace, Reflection Cave, Frost Cavern, Terminus Cave |
| Alola | Fire Ash | 45 or so: Hau'oli, Iki, Paniola, Royal Avenue, Malie, Tapu Village, Seafolk Village, eleven routes, Aether Paradise, the ruins, the Poni Canyon, Mount Lanakila |
| Galar | Fire Ash | 25 or so: Wyndon, Hammerlocke, Stow-on-Side, Ballonlea, Spikemuth, Wedgehurst, six Wild Area maps, Freezington. Half the towns are missing |
| Hisui | None: built by hand | - |
| Paldea, Kitakami, Blueberry Academy | None found | Built by hand |
| Ransei | None: Radical Ransei does not have it, for all its name. Built by hand. The source game has only its 17 kingdoms, no roads between them, so the routes are **our own invention** | - |

Fire Ash's maps are at exactly twice our tile size, in FireRed's style, so they convert cleanly. They follow the
cartoon and are bare in places (long blank walls of trees, empty lawns), so they are a **first draft**: each one is
checked against the real region's map, corrected and dressed. Its story is the cartoon's and is not used.

## The 87 legendaries that stand in our caves today
| Which | How many | What happens |
|---|---|---|
| Sinnoh has its own already (UXIE, MESPRIT, AZELF, DIALGA, PALKIA, GIRATINA, HEATRAN, REGIGIGAS, CRESSELIA, DARKRAI, SHAYMIN, ARCEUS) | 12 | The stand-ins in the other regions go. Anyone who caught one keeps it, and it still counts |
| Unova's (VICTINI, the swords, the genies, RESHIRAM, ZEKROM, KYUREM, KELDEO, MELOETTA, GENESECT) | 13 | Home in Unova (stage 6); no ring holds them any more. `Plans/regions/UNOVA.md`, "Legendaries" |
| Kalos's (XERNEAS, YVELTAL, ZYGARDE, DIANCIE, VOLCANION) | 5 | Home in Kalos (stage 8); no ring holds them any more. `Plans/regions/KALOS.md`, "Legendary POKéMON" |
| Alola's (the four TAPU, the nine ULTRA BEASTS, NECROZMA, MAGEARNA, MARSHADOW, ZERAORA, MELMETAL) | 18 | Home in Alola (stage 9); no ring holds them any more. `Plans/regions/ALOLA.md`, "What stands" |
| Galar's (ZACIAN, ETERNATUS, ZARUDE, REGIELEKI, REGIDRAGO, GLASTRIER, SPECTRIER) | 7 | Home in Galar (stage 10); no ring holds them any more. ZAMAZENTA keeps its ring. `Plans/regions/GALAR.md`, "What stands" |
| Hisui's (ENAMORUS) | 1 | Home in Hisui (stage 11); no ring holds her any more. `Plans/regions/HISUI.md`, "What stands" |
| Paldea's | 32 | Home in Paldea (stage 12); 27 of them stood in rings before |
| HOOPA and ZAMAZENTA | 2 | Hoopa's rings, for good |
| JIRACHI and MANAPHY, which no game here places | 2 | Hoopa's rings, for good |

The legendaries already in their own places (the birds, MEWTWO, the beasts, HO-OH, LUGIA, CELEBI, the weather three, the
REGI, the EON pair, DEOXYS, MEW, and Sinnoh's) do not change.

## Stages
| # | Stage | What | How we know it is done |
|---|---|---|---|
| 1 | The rings | The 12 stand-ins go; the other 75 (62 since stage 6, 57 since stage 8, 39 since stage 9, 32 since stage 10, 31 since stage 11, 4 since stage 12) wait for Sinnoh's crown and stand in a golden ring; HOOPA tells you so when the League is won; the quest log and its rumours name only legends you can reach. Their levels: 1 above your strongest, 2 for the mightiest | Before Sinnoh's crown none of the 75 is there; after it, all are; a save that caught a stand-in keeps it and its count; old saves load |
| 2 | Unova: the ground | A converter from BW3G's tiles to ours, every map, door and edge. The importer lists every command it does not know, so nothing is dropped in silence (Sinnoh's lesson) | Every map can be walked to, or is on a short list with the reason |
| 3 | Unova: the people | Signs, people, items, hidden items, shops, trades, berry trees; its text, kept with the other regions' text outside the public repo | Every person and sign speaks; no unknown command is left unexplained |
| 4 | Unova: the battles | Trainers, gyms, the League, wild POKéMON; the post-game's levels | Every trainer is level with your strongest, or 1 or 2 above |
| 4b | Wild POKéMON in the regions we have | The rule above, for KANTO, JOHTO, HOENN, JohKanto and SINNOH. It touches nothing of Unova's, so it can land before or after stages 3 to 5 | The counting test passes, and fails on the old tables |
| 5 | Unova: the story | BW3G's own, with lines that call you a beginner changed for a visiting CHAMPION; the professor's starter; the S.S. ANNE and Unova's captain (the ship every later region uses) | A walker plays it from the harbour to the Hall of Fame with real key presses |
| 6 | Unova's legends go home | The 13 move to their own places | Each can be met once, and met again after fainting it |
| 7 | Getting better at maps | See below | The owner's eye: practice maps shown beside Hoenn's own |
| 8 | Kalos | Research, convert Fire Ash's maps, correct and dress them, build the missing ones (Vaniville, Aquacorde, Routes 1-3, 9 and 16, Santalune Forest, Ambrette, Glittering Cave, the Tower of Mastery, Azure Bay, the Power Plant, the Lost Hotel, Pokémon Village, Victory Road, the League, Kiloude), then people, battles, story, legends | As stages 2 to 6 |
| 9 | Alola | The same, with the island trials in place of gyms | The same |
| 10 | Galar, the Isle of Armor, the Crown Tundra | The same; about half is built by hand | The same |
| 11 | Hisui | By hand, round its five nobles | The same |
| 12 | Paldea, Kitakami, the Blueberry Academy | By hand: gyms, titans and Team Star woven into one path | The same |
| 13 | Ransei | By hand: its 17 kingdoms, each a castle with its warlord, joined by routes we invent. Planned in full when we get there | Its own plan |
| 14 | The audit | Every region, KANTO, JOHTO, HOENN and SINNOH among them, held against the games it comes from: each town, route, cave and building that is missing is listed, then built. `Plans/regions/<REGION>.md` keeps the list from the day a region is begun | Nothing on a list without its place, or the reason it has none |

**Where stage 8 stands (31 December 2026):** the ground, the people, the battles and the story of KALOS are built and walked from the ship to the HALL OF FAME.
All 324 maps are our own, laid with the map kit, so none of Fire Ash's maps is used after all, only 30 of its people. Its five legends have left
HOOPA's rings and are met there. It is live since 31 December (PR #2185). `Plans/regions/KALOS.md`, "What stands", has the rest.

A stage may be more than one PR. Nothing is stacked: each is cut from `main` after the last one is merged.

## Stage 7: getting better at maps
Hand-built maps fail in ways that can be measured: big empty lawns, walls of the same tree, straight roads, no landmark.
1. **Measure the good ones.** Every outdoor map in Hoenn, Kanto and Sinnoh: how wide paths are, how much of a screen is
   open ground, how often a tile repeats, how many different things a screen shows, how far apart the doors and people are.
2. **A kit.** Draw a map as a plan (path, trees, water, cliff, tall grass, buildings); the kit lays the tiles with the
   right edges and corners, checks it (no broken edges, every door reached, no screen without something in it) and
   shows it beside a real one.
3. **Practice.** Rebuild a few Hoenn maps from a written description only, compare with the real thing, and learn from
   what differs. Then new ones. The lessons are written down as a `map-making` skill, so they last.

## Research, before each region
For every place: what it joins to, its shape and landmarks, who lives there, what is sold, who the trainers and leaders
are and what they bring, wild POKéMON, items, the story scenes in order, and where its legendaries are. It is kept in
`Plans/regions/<REGION>.md`. Facts are noted; the story is told in our own words.

## Rules for the work
- No save is changed. A save made before a stage loads and carries on after it.
- A fix has a test that fails when the fix is taken out.
- Another maker's text goes only where the other regions' text is, never into the public repo. Every source is credited
  in `Plans/ART_CREDITS.md` and in the game.
- Characters are not redrawn from the newer games: a person with no sprite gets an original one (the `pixel-art` skill).
- The data site (magepunk-owdata) holds 16,615 files and its host allows 20,000. Unova adds about 1,000; from Kalos on a
  region's maps are packed together instead of one file each.
