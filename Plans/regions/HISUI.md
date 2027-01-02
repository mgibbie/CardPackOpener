# Hisui: notes

Source game: POKéMON LEGENDS: ARCEUS (Switch, 2022). There are no source maps to convert: this region is drawn by hand.
Facts are from public wikis and guides (list at the end), put in our own words. "Unsure" marks anything that no page
confirmed. "Suggest" marks what is our own proposal, not a fact of the game.

## Decisions we made

Short answers to what a builder has to know first. The reasons are in the sections named. The owner may change any of them.

- **Open at once, in any order.** Hisui opens with every other later region when SINNOH's League is won. Nothing in its story, gates or text asks for another
  of those regions. LAVENTON comes from GALAR, INGO from UNOVA and a VULPIX from ALOLA: these are only mentions, told in a line each. INGO remembers nothing, so he never knows you or names a place. If UNOVA's Battle Subway is built, EMMET runs it alone, so that INGO is in one region only [ours].
- **Arrival**: the S.S. ANNE from VERMILION HARBOR puts you ashore on **Prelude Beach**. Her captain stays by the pier and takes you **back to KANTO**
  whenever you ask. He also says, once, that the sea was strange and that this is a much older SINNOH. Nothing else about time is explained.
- **Whole team, and a starter**: PROFESSOR LAVENTON gives you one of ROWLET, CYNDAQUIL and OSHAWOTT. The other two are in the wild (section 13b).
- **Levels**: every opponent is level with your strongest, or 1 or 2 above. All level numbers in these notes are the source game's. They only show who is
  stronger than whom.
- **Gates**: a **star for each noble calmed** opens the next area, in place of research points (section 9). The five are calmed in the game's order: KLEAVOR,
  LILLIGANT, ARCANINE, ELECTRODE, AVALUGG. The lakes, the peak and the plates after the credits have a fixed order too: see the next line.
- **One path inside (owner).** "In any order" is only about Hisui among the other regions. Inside Hisui there is one path, and after every noble, every lake and every other great fight one spot on the road on is shut until that fight is won,
  with no way round: section "Choke points". The lakes go VERITY, VALOR, ACUITY [ours]. Your team's field moves work here only once the ride that does the same is yours: SURF, WATERFALL and DIVE with BASCULEGION, ROCK CLIMB with SNEASLER,
  flight spots with BRAVIARY, STRENGTH and ROCK SMASH with URSALUNA, the bicycle's run-up jumps with WYRDEER, CUT with KLEAVOR's star; FLASH from the first day [ours]. FLY goes only to marks you have been to. The same path, for the checker: `tools/regions/HISUI/chokes.json`.
- **What counts as the crown**: the second dragon at the Temple (mission 18). VOLO and GIRATINA are the hardest fight after it, ARCEUS the very end.
- **Hall of Origin**: suggest all the plates and VOLO beaten, not "catch all the others": with every region's POKéMON in our game that count would be unfair here.
- **The nobles**: the arena, the dodging and the balms stay, with an easier setting after two losses (section 15).
- **Legends**: **ENAMORUS** has her home here. All the others in the story live in SINNOH or UNOVA; here they are met and fought as the story tells it, and go back to their own time instead of being caught (section 11).
- **Every place with wild POKéMON has at least one fakemon** (section 13c), and every kind that the game shows only in rifts or by evolving has a place of its own (13b).
- **Healing**: camps heal and have a box; the village's MEDICAL CORPS stands where a POKéMON CENTER would.
- **Fly map**: its own page with 15 places (section 1b).
- **On foot**: the game has no roads between its areas. Ours are joined by six gates of our own (section 1), marked as ours.
- **Places to tick off in the audit**: 110 named places (section 0 has them by kind), and the six gates between areas that are our own.

---

## What stands
The people, trainers and story are written: `tools/regions/HISUI` (111 places, 168 maps, 41 story steps). The region is open to everyone who has won SINNOH's League.
`hisui_story_test`, `hisui_ground_test`, `hisui_legends_test` and the eight `hisui_walk_*` hold it. Where these notes left a choice open:

- **Journey.** You come by ship to PRELUDE BEACH with your own team, and choose one of LAVENTON's three on top of it. The five lords' STARS stand in the badge case; the second dragon of the TEMPLE is the crown.
- **Lords.** A lord asks where you jump (only one answer goes on), then one battle. Losing costs nothing but the walk back.
- **Rides.** WYRDEER, URSALUNA, BASCULEGION, SNEASLER and BRAVIARY open the field moves one after the other, as in "Choke points".
- **Clans.** ADAMAN or IRIDA goes to the lakes with you, as you choose; the one you choose meets the dragon of their own clan first.
- **Legends.** ENAMORUS comes along whether caught or beaten. All the others are met, fought and drawn into the book.
- **Healing.** The tents of the camps heal and have a box; so does the GALAXY HALL.
- **Side stories.** The four winds, the good and the bad dream, WANDA and ZEKE, the sea's prince, BIDOOF, CHIMECHO, SPHEAL, 28 UNOWN and the 107 wisps of VESSA.

## Who draws what

Agreed 2026-12-31. Two sessions draw the ground of HISUI at the same time, on two branches that are joined at the end.

| | branch in this repository | tile data and notes (private hand-off repository) | maps | drawings |
|---|---|---|---|---|
| **PC** | `postgame/hisui-ground` | branch `hisui-ground` | 50 | 42 |
| **MAC** | `postgame/hisui-ground-mac`, cut from the PC's | a branch of its own, `hisui-ground-mac` | 118 | 106 |

PC has the village and the FIELDLANDS, whole. MAC has every other land, whole. **Each side changes only its own maps**: the plan `tools/regions/HISUI/ground/plans/<name>.json` and the two layout files made from it.
A name below is the file name of a plan, without `.json`; the code before it is the batch of `kit/batch.py`. One drawing can serve several maps: that stands under the list. Batch W18 is split: the PC draws LAKE VERITY, the MAC draws LAKE VALOR.

### PC

**JUBILIFE VILLAGE**: 27 maps on 20 drawings
- W1: `HisuiPreludeBeach`, `HisuiPracticeField`
- W2: `HisuiJubilifeVillage`
- W3: `HisuiGalaxyHall_1F`, `HisuiGalaxyHall_2F`, `HisuiGalaxyHall_3F`, `HisuiGalaxyHall_B1`, `HisuiGalaxyHall_Roof`, `HisuiJubilifeVillage_YourQuarters`
- W4: `HisuiHome`, `HisuiJubilifeVillage_RivalsHouse`, `HisuiJubilifeVillage_TrainingHall`, `HisuiJubilifeVillage_Farmhouse`, `HisuiCorpsQuarters`
- W5: `HisuiJubilifeVillage_Craftworks`, `HisuiJubilifeVillage_GeneralStore`, `HisuiJubilifeVillage_Clothier`, `HisuiJubilifeVillage_Hairdresser`, `HisuiJubilifeVillage_PhotoStudio`, `HisuiJubilifeVillage_TradingPost`
  - `HisuiHome` serves `HisuiJubilifeVillage_SanquasHouse`, `HisuiJubilifeVillage_RiversideHouse`, `HisuiJubilifeVillage_IdasHouse`
  - `HisuiCorpsQuarters` serves `HisuiJubilifeVillage_SurveyQuarters`, `HisuiJubilifeVillage_SecurityQuarters`, `HisuiJubilifeVillage_AgricultureQuarters`, `HisuiJubilifeVillage_SupplyQuarters`, `HisuiJubilifeVillage_ConstructionQuarters`, `HisuiJubilifeVillage_MedicalQuarters`

**OBSIDIAN FIELDLANDS**: 23 maps on 22 drawings
- W6: `HisuiFieldlandsCamp`, `HisuiCampTent`, `HisuiAspirationHill`
- W7: `HisuiFloaroGardens`, `HisuiHorseshoePlains`
- W8: `HisuiDeertrackPath`, `HisuiDeertrackPath_MaisTent`, `HisuiDeertrackHeights`, `HisuiWindsweptRun`, `HisuiNaturesPantry`
- W9: `HisuiWornBridge`, `HisuiGruelingGrove`, `HisuiGruelingGrove_HiveHollow`, `HisuiObsidianFalls`
- W10: `HisuiTidewaterDam`, `HisuiOreburrowTunnel`, `HisuiTheHeartwood`, `HisuiGrandtreeArena`
- W17: `HisuiSandgemFlats`, `HisuiRamanasIsland`
- W18: `HisuiLakeVerity`, `HisuiVerityCavern`
  - `HisuiCampTent` serves `HisuiFieldlandsCamp_Tent`, `HisuiDeertrackHeights_Tent`, `HisuiGoldenLowlands_Tent` (MAC), `HisuiBogboundCamp_Tent` (MAC), `HisuiCoastlandsCamp_Tent` (MAC), `HisuiBeachsideCamp_Tent` (MAC), `HisuiHighlandsCamp_Tent` (MAC), `HisuiLonelySpring_Tent` (MAC), `HisuiSacredPlaza_Tent` (MAC), `HisuiSnowfieldsCamp_Tent` (MAC), `HisuiIcepeakCamp_Tent` (MAC)

### MAC

**CRIMSON MIRELANDS**: 27 maps on 24 drawings
- W11: `HisuiGoldenLowlands`, `HisuiMirelandsRiverValley`, `HisuiSolaceonRuins`, `HisuiSolaceonRuins_Shaft`, `HisuiSolaceonRuins_Chamber`
- W12: `HisuiDiamondHeath`, `HisuiDiamondSettlement`, `HisuiDiamondSettlement_AdamansHome`, `HisuiClanTent`
- W13: `HisuiScarletBog`, `HisuiSludgeMound`
- W14: `HisuiGapejawBog`, `HisuiHolmOfTrials`
- W15: `HisuiBolderollSlope`, `HisuiBogboundCamp`, `HisuiUrsasRing`
- W16: `HisuiCloudpoolRidge`, `HisuiBravaArena`, `HisuiShroudedRuins`, `HisuiShroudedRuins_InnerRoom`
- W18: `HisuiLakeValor`, `HisuiValorCavern`
- W19: `HisuiCottonsedgePrairie`, `HisuiDroningMeadow`
  - `HisuiClanTent` serves `HisuiDiamondSettlement_WestHome`, `HisuiDiamondSettlement_SouthHome`, `HisuiPearlSettlement_TerraceHome`, `HisuiPearlSettlement_UpperHome`

**COBALT COASTLANDS**: 26 maps on 24 drawings
- E1: `HisuiCoastlandsCamp`, `HisuiCrossingSlope`, `HisuiGinkgoLanding`, `HisuiAipomHill`
- E2: `HisuiHideawayBay`, `HisuiBathersLagoon`, `HisuiDeadwoodHaunt`
- E3: `HisuiBeachsideCamp`, `HisuiSandsReach`
- E4: `HisuiWindbreakStand`, `HisuiSpringPath`
- E5: `HisuiCastawayShore`, `HisuiTidalPassage`, `HisuiIslespyShore`
- E6: `HisuiVeilstoneCape`, `HisuiVeilstoneArches`
- E7: `HisuiTranquilityCove`, `HisuiLunkersLair`, `HisuiSeagrassHaven`
- E8: `HisuiFirespitIsland`, `HisuiMoltenArena`, `HisuiLavaDomeSanctum`, `HisuiSeasideHollow`
- E23: `HisuiTurnbackCave`

**CORONET HIGHLANDS**: 26 maps on 23 drawings
- E9: `HisuiHeavenwardLookout`, `HisuiHighlandsCamp`, `HisuiWaywardCave`
- E10: `HisuiWaywardWood`, `HisuiAncientQuarry`
- E11: `HisuiSonorousPath`, `HisuiLonelySpring`
- E12: `HisuiCelesticaTrail`, `HisuiBolderollRavine`, `HisuiFabledSpring`
- E13: `HisuiClamberclawCliffs`, `HisuiCelesticaRuins`, `HisuiPrimevalGrotto`, `HisuiPrimevalGrotto_Cave`
- E14: `HisuiSacredPlaza`, `HisuiMoonviewArena`, `HisuiStonetoothRows`, `HisuiCloudcapPass`
- E24: `HisuiStonePortal`, `HisuiPeakPath`, `HisuiTempleOfSinnoh`, `HisuiTempleOfSinnoh_FarEnd`, `HisuiHallOfOrigin`

**ALABASTER ICELANDS**: 37 maps on 33 drawings
- E15: `HisuiSnowfieldsCamp`, `HisuiWhiteoutValley`, `HisuiCrevassePassage`
- E16: `HisuiBonechillWastes`, `HisuiIcepeakCavern`, `HisuiHibernalCave`
- E17: `HisuiIceboundFalls`, `HisuiArenasApproach`, `HisuiIcepeakCavern_Approach`
- E18: `HisuiAvaluggsLegacy`, `HisuiAvaluggsLegacy_Top`, `HisuiGlacierTerrace`, `HisuiIcepeakCavern_High`, `HisuiSecretHollow`
- E19: `HisuiPearlSettlement`, `HisuiPearlSettlement_IridasHome`, `HisuiHeartsCrag`
- E20: `HisuiLakeAcuity`, `HisuiAcuityShoreCave`, `HisuiAcuityCavern`, `HisuiAvalancheSlopes`, `HisuiIceColumnChamber`
- E21: `HisuiSnowpointTemple`, `HisuiSnowpointTemple_Hall`, `HisuiSnowpointTemple_Cellar`, `HisuiSnowpointTemple_Chamber`
- E22: `HisuiIcepeakCamp`, `HisuiIcepeakArena`, `HisuiSnowfallHotSpring`
- E25: `HisuiSnowpointTemple_1F`, `HisuiSnowpointTemple_2F`, `HisuiSnowpointTemple_3F`, `HisuiSnowpointTemple_Roof`

**ANCIENT RETREAT**: 2 maps on 2 drawings
- E23: `HisuiAncientRetreat`, `HisuiAncientRetreat_CogitasHouse`

`HisuiCampTent` serves nine tents of the MAC's lands too. **The PC draws it; the MAC only names its door** (`tent-door` outside, `mat` inside).

### Where a PC map meets a MAC map

Worked out from the positions in `atlas.json`, all 168 maps: only these four borders touch. No door, no climbing face, no ship and no ledge crosses from one side to the other. Rows and columns count from 0. On every one of these borders **both edge rows lie on height 3**: a hill, a shelf or a cliff ends at least two tiles before it.

**1. `HisuiHorseshoePlains` (PC) up to `HisuiFabledSpring` (MAC): open, by water**

| | PC: HisuiHorseshoePlains, 52 x 50 | MAC: HisuiFabledSpring, 48 x 48 |
|---|---|---|
| edge | up, row 0 | down, row 47 |
| touches | columns 0 to 47 | columns 0 to 47 (offset 0: the same numbers) |
| open | **columns 24 to 26**, 3 wide, plain water `p` | **columns 24 to 26**, 3 wide, plain water `p` |
| exit in the plan | `{"side": "up", "from": 24, "to": 26}` | `{"side": "down", "from": 24, "to": 26}` |
| the rest of the edge | lawn or solid, but shut behind: from the river nobody gets on land here | **solid from corner to corner**, 0 to 23 and 27 to 47: `T` or `R`, rock right at the water |
| also | the neck and its spot `choke-electrode-river` (3 wide, one row deep, opens after step 19) lie here, between rock on both banks | the river falls INSIDE this map. The stamp `waterfall` of Highwood is 2 wide and 3 high, so its foot ends at row 45 or above; rows 46 and 47 are three columns of plain `p` |

The water of the two sets differs a little in tone: a known weak point, nothing to mend. The lawns differ too, so no lawn may touch lawn: that is why the MAC's last row is solid.

**2. `HisuiGruelingGrove` (PC) right to `HisuiGoldenLowlands` (MAC): open, by road**

| | PC: HisuiGruelingGrove, 42 x 40 | MAC: HisuiGoldenLowlands, 66 x 36 |
|---|---|---|
| edge | right, column 41 | left, column 0 |
| touches | rows 7 to 39 | rows 0 to 32 (**the MAC's row = the PC's row less 7**) |
| open | **rows 19 to 21**, 3 wide | **rows 12 to 14**, 3 wide |
| exit in the plan | `{"side": "right", "from": 19, "to": 21}` | `{"side": "left", "from": 12, "to": 14}` |
| ground of the road | trodden earth; the last 4 to 6 columns in letter `e`, the red earth of the MIRELANDS | trodden earth `d` from column 0 on |
| the rest of the edge | **solid from corner to corner**, right up to the road at rows 18 and 22 | solid, seven columns deep (trees, rock, water). Rows 11 and 15 may be a row of lawn along the road, nothing else |
| also | the neck and its spot `choke-kleavor` (3 wide, opens after step 6) lie here, in a cutting | nothing to shut; leave two free tiles of road behind the border |

**3. `HisuiFieldlandsCamp` (PC, drawn) right to `HisuiFabledSpring` (MAC): shut.** The camp's column 51, rows 0 to 29, touches the spring's column 0, rows 18 to 47 (the spring's row = the camp's row + 18). No way across. The camp has trees there with bits of lawn between them that nobody reaches, so **the spring's column 0 is solid in all of rows 18 to 47**: the high edge of the mountain land, thick with trees.

**4. `HisuiWornBridge` (PC) right to `HisuiGoldenLowlands` (MAC): shut.** The bridge's column 41, rows 0 to 2, touches the lowlands' column 0, rows 33 to 35 (the lowlands' row = the bridge's row + 33). No way across; both sides solid: the high hills between the two lands.

The PC draws `HisuiHorseshoePlains` and `HisuiGruelingGrove` first in its next wave. When they are pushed, the MAC sees the true edges.

### So that the two branches join

- The MAC may bring `origin/postgame/hisui-ground` into its branch whenever it likes: that brings the tent, the border maps and new notes. The PC does not take the MAC's branch in before the end. Nobody merges into main, opens a pull request or uploads data without the owner's word.
- **Made by a program, never merged by hand**: `tile_behaviours.json`. Take either side's file, then write it again: `node tools/regions/flood.mjs HISUI --behaviours --overlay "$MAPKIT_OVERLAY"`.
- **Nobody changes** the atlas (`part_west.py`, `part_east.py`, `atlas_holds*.py`, and what `atlas_make.py` writes: `atlas.json`, `chokes.json`, `ATLAS.md`, section 1c here), a set of tiles that is done, `tools/mapkit`, `tools/regions/flood.mjs`. If the atlas is wrong for a map, write it under "Additions" and draw by the atlas until both sides have read it.
- **A shared set or tool that lacks something** gets a NEW file of its own (a new set beside the old, a new script), one line below, and a push after the wave. A full set takes nothing more anyway.
- **Moving tiles** come after the drawing. The PC writes `tools/hisui_tiles/moving.py` for its own sets and for the three both sides use; the MAC adds its sets in a file of its own, `moving_mac.py`. Sets of both: Cave, Lake, Tents. Of the PC alone: Cavern, Fieldlands, Fieldshore, Flats, Hall, HallRoof, Heartwood, Heights, Hive, Rooms, Shops, Shore, Village. All others are the MAC's.

### Additions

PC (only the PC writes here):
- 2026-12-31: `tools/regions/HISUI/ground/kit/`: `batch.py`, `flood_part.mjs`, `crop.py`, `draw.py`, copied out of the PC's scratch folder.
- 2026-12-31, after wave 1: `kit/neck.mjs`, which runs `ground/neck.mjs` and drops its one false alarm (a river beside a choke road, wanted open before BASCULEGION swims). **Use it instead of `ground/neck.mjs`**; that file is unchanged.
- 2026-12-31, after wave 1: `kit/pockets.py` (floor nobody can reach, marks on solid tiles) and `kit/sheet.py` (one picture of a wave's maps from a list). What wave 1 taught stands in `LEARNED.md` in the hand-off.
- 2026-12-31, after wave 2: `kit/flood_part2.mjs`, which is `kit/flood_part.mjs` with one mistake mended: a neck that stands on a border to a map not laid yet (HORSESHOE PLAINS up to FABLED SPRING, step 19) now counts as what shuts that border. **Use it instead of `flood_part.mjs`**; that file is unchanged.
- 2026-12-31, after wave 2: `HisuiHorseshoePlains`, `HisuiGruelingGrove` and `HisuiWornBridge` are drawn, with the edges as in the tables above. What each neighbour sees there, tile by tile, stands in `work/borders_next.md` in the hand-off, under W7 and W9.
- 2026-12-31, after wave 3: **all 42 drawings of the PC stand**, `HisuiCampTent` among them. No shared set or tool was changed. Two things to know: `region` can end in `FAIL: 0` and still send one map back (a fault that begins with "the exit" is not in the sum), so read each map's own line; and the stamp `boulder on sand` of `HisuiFieldshore` carries sand of another tone, so do not use it.
- 2026-12-31, **moving tiles of the PC**: `tools/hisui_tiles/moving.py` (16 sets), then ALWAYS `tools/hisui_tiles/moving_wheel.py --data .. --out ..` after it, for the village's water wheel, which the kit cannot turn. The films lie in the hand-off under `motion/tilesets`. For the MAC's table: the kit and `region_motion_test.mjs` read only `moving.py`, so `moving_mac.py` is **joined into it at the end**. Write it so that this is a paste: the same `MOVES` and `STILL`, each entry on one line with four spaces before it, each expression naming the MAC's own sets. Until then it can be tried by putting its lines into `moving.py` without committing that. Water films keep General's exact pace, 267.872 ms and not 268, or they drift apart.
- 2026-12-31, **weather of every land**: `tools/regions/HISUI/ground/weather.json`, from the tables below. The engine cannot play such a table yet; `ENGINE_NEEDS.md` says what it lacks.
- 2026-12-31, **the ground test**: `node overworld/tests/hisui_ground_test.mjs [another ground folder]`. It demands the PC's maps whole, checks each map of the MAC's that is laid, and demands all 168 by itself once they stand. `kit/walk_page.mjs` walks the maps in the running game, its use stands in its head.
- 2026-12-31, **for the MAC**: that test on both halves together in a scratch copy, the MAC's at `b525fe7f6`, 130 places laid. To look at: `HisuiClamberclawCliffs` left and `HisuiCelesticaRuins` right, a second way over the border beside the opening (rows 13 and 16 of the cliffs); `HisuiSacredPlaza`, `fly-landing` 15,9 and `tent-door` 7,3 lie on solid tiles; `HisuiCelesticaTrail` has wild POKéMON in the atlas and neither grass nor water nor cave floor; `HisuiDiamondSettlement`, the STARDUST at 27,25 is shut in by the girl at 26,22. That nobody gets up from CELESTICA TRAIL to the CLIFFS is also told there; it should go once the MAC's `neck.mjs` is in the same tree, which was not tried.
- **At the joining**: `tile_behaviours.json` conflicts, as expected: write it again by its command.

MAC (only the MAC writes here):
- 2026-12-31: `kit/land.py`, a painter on top of `kit/draw.py`: ragged patches, rivers, roads and slid woods; `finish()` takes size, sheet and exits from the atlas, clears the grass under stamps, shuts the edge outside the ways and names the spots and doors that are missing.
- 2026-12-31: `tools/mapkit/climbs.py`, the optional word `"climbs": [[x, y, x, y]]` of a plan: the foot and the top of a ROCK CLIMB inside one map, so that the checks count the shelf as reached. Outside that new file only two hooks: one import and one call in `checks.py`, one name in the `KEYS` of `plan.py`. A plan without the word is checked as before. Test: `overworld/tests/map_climbs_test.mjs`.
- 2026-12-31: `tools/regions/HISUI/ground/neck.mjs` knows the one border of the atlas with the road `ledges one jumps down` (CLAMBERCLAW CLIFFS down to CELESTICA TRAIL): that nobody goes up there is told as a look, no fault. Two small places: two fields `down` and `off` of a join, and the two lines that read them.
- 2026-12-31, **all 106 drawings of the MAC stand**, and the PC's branch is joined into `postgame/hisui-ground-mac`: 168 of 168 places, `hisui_ground_test.mjs` whole.
- 2026-12-31: three camp tents (SNOWFIELDS CAMP, ICEPEAK CAMP, SACRED PLAZA) had no door on their sheets; `Snowfield` and `Celestica` now give one. Only the behaviour of the door tiles changed, the pictures are the same byte for byte.
- 2026-12-31: `hisui_ground_test.mjs` asks one thing more of a neck that "shuts nothing": whether it keeps one out of the land BEHIND it, which opens by another road before its step (the lightning between HORSESHOE PLAINS and FABLED SPRING).
- 2026-12-31: with both halves joined, what moves in the MAC's sets goes straight into `tools/hisui_tiles/moving.py`; there is no `moving_mac.py`.
- 2026-12-31, **moving tiles of the MAC**: rows for its 46 sets stand in the same table under "the other lands"; `region_motion_test.mjs` passes for all of Hisui (17). The films lie in the hand-off with the PC's. Run with `--only`, the tool still writes the whole `anim_index.json`: join it with the one that lay there, or the other sets drop out of it. Lava that falls is a `pulse` by y, not a `roll`: a roll drags the dark lip through it. Water and river banks need only a STILL line, because the water between them is the game's own.
- 2027-01-01, **how an edge is shut** (all 168 maps looked at in the running game): the Mac's maps had shut their edges with one small boulder after another, 1,550 of them on 66 maps, up to 37 in a row: a dotted line along the border, often on squares of lawn in sand or sea. They are out (about 190 single ones stay). Shut an edge with two rows of trees, with deep water (nobody wades), with a cliff that runs off the map, or with a group of stones of mixed size; a single small boulder only plugs a hole of one to four squares. `hisui_ground_test` fails on five in a row.
- 2027-01-01, **a tall thing needs its own ground under all of it**: a wreck's mast, a light on the floor or dune grass brings its square of sand or floor along. Keep the whole box of the thing, and one square around it, on the ground it was drawn for (DEADWOOD HAUNT's mast stood on a square of sand in the sea).
- 2027-01-01, **going live**: the built `anim_index.json` holds Hisui's rows only. Merge the live one's rows into it (209 are missing otherwise, and other regions stop moving), and the same for `pal_index.json` (249), and give the 15 ROCK CLIMB faces of `chokes.json` their `climb` list in the map's JSON, which the kit does not write (`ENGINE_NEEDS.md`, 22). With both, all 15 climbs work in the game. Done 2027-01-01: the map data is on magepunk-owdata, the region is closed.
- 2027-01-01, **the Mac's maps are mended** (113 judged, two judges; after it: south 8.1 and north 7.8 of 10 on average, none below 7). `kit/slips.py` counts cut treetops, two kinds of tree grown into one and things that stand on a square of other ground (590 / 83 / 486 before, 8 / 0 / 96 after; what is left of the squares hardly shows); `kit/slips_mend.py` mends the easy ones by itself and keeps every way as it was. Only plans and layouts changed, no tiles.
- 2027-01-01, **after any change near a border run `hisui_ground_test.mjs` as well**: `region`, `neck` and `flood_part2` all said 0 faults while 24 borders had got a second opening one tile wide, where a cut tree at the edge had been taken out. And `region_motion_test.mjs`: a thing of the sheet that is used for the first time may have no film yet (here the lava fall of Molten, the foam under the fall of Crags).
- 2027-01-01, `kit/climb_lists.mjs FOLDER_OF_MAPS`: writes the `climb` lists of the 15 faces into the built maps. Run it after every build, before a walk and before an upload; `--check` only looks.
- **Waiting for new tiles**: a white square in tile 773 of `hisui_ice_cave` (ACUITY SHORE CAVE 10,4); the side porches of SHROUDED RUINS are plain black slabs; the gate of WINDBREAK STAND (0-5, 20-23) has hard edges; the outer corner of the cream rock floor on Cape and Arches has a white smudge.

## How to draw Hisui

What the PC settled on while it made the 63 sets and the first maps. The long form is `DRAWER.md` in the hand-off repository (`scratchpad/hisui/ground/`); this is what one must know. The general craft is in `.claude/skills/map-making/SKILL.md`: read that whole first.

### Setting up on another computer

1. Clone this repository. `git fetch`, then `git switch -c postgame/hisui-ground-mac origin/postgame/hisui-ground`. `npm install`.
2. `python3 -m pip install pillow numpy`. The kit needs nothing else; tried with Python 3.13, Pillow 12.0, numpy 2.2 and Node 22.
3. `node tools/cloud/fetch-owdata.mjs` fetches `overworld/data` (13,500 files, about 270 MB, no login): Hoenn's tiles, on which ours stand. **Read only**: Hisui's tiles never go in there.
4. Clone the private `magepunk-handoff` and check out `hisui-ground`. Then in every shell, from the root of this repository:

       S=<path of the hand-off clone>/scratchpad; G=$S/hisui/ground
       B=W11; O=$G/work/$B; mkdir -p $O                       # B: your batch
       export PYTHONUTF8=1 MAPKIT_OVERLAY="$G/data" FLOOD=tools/regions/flood.mjs
       K=tools/regions/HISUI/ground/kit

   `DRAWER.md` uses the same `$S` and `$G`; its paths then hold. Two things differ there: it says `python -B $G/kit.py <command>` where you may say `python3 -B tools/mapkit <command>`, and it gives `MAPKIT_OVERLAY` two folders with `;` between them: the second is not needed for Hisui, and on a Mac the sign between two folders is `:`.
5. Proof that all is well: `python3 -B tools/mapkit lay tools/regions/HISUI/ground/plans/HisuiFieldlandsCamp.json $O/lay --alone` says `FAIL: 0` and draws a picture. **Without the overlay it draws no picture and does not say why.**

### The look

- Game Boy Advance, like Hoenn: tiles of 16 x 16, a screen of 15 x 10. All drawing is ours: nothing copied from a game, no Gemini.
- **Hisui must look like nothing we have.** An old northern land nearly without people. Outside the village, the camps and the two clans there are no fences, no signs and no paving; trodden earth fades out in the wild and grass takes over. Never bring in Hoenn's trees, houses or rocks: the kit offers them, but only the names in the set's row of `ART_READY.md` are Hisui's.
- One colour a land: FIELDLANDS spring green and gold; MIRELANDS rust red under dead and golden trees; COASTLANDS teal sea, pale sand, fire; HIGHLANDS grey-violet stone with white ruins; ICELANDS blue-white.
- **Open country, one path.** Wide openings between the maps of a land, height, water, side pockets, a landmark seen from afar; and yet each choke is a neck.
- The one memorable thing of a map (the line `memorable` in the atlas) is large, and seen from the path.
- Water, a landmark or the land's colour within the first screen. The great thing of a cave within two screens of its mouth. An alpha stands in a clearing with a way in, one tile off the road. Every map where one can catch something has grass, cave floor or water for it.

### Tile sets

- 63 sets, all done: `tools/hisui_tiles` draws them, `tools/mapkit/sheets/hisui_<set>.json` names their letters and stamps, the built tiles are in `$G/data`. The atlas names each map's set: open land and caves `["hoenn", "<Set>"]`, rooms `["hoenn", "<Set>", "Building"]`.
- To see one: `python3 -B tools/mapkit letters emerald HisuiMirelands --out $O/letters.png`, `... stamps emerald HisuiMirelands --out $O/stamps.png`, the whole proof in `$G/proof/`, a laid scene in `$G/work/join/scenes/`. Each set's traps: ``grep '^| `HisuiMirelands' $G/ART_READY.md``.
- A set holds at most 512 pieces and 512 metatiles, and most are full (`FULL` at the end of the row in `ART_READY.md`). **Do not build a done set again**: its numbers change and every map on it must be laid again. If one must be built: `python3 -B tools/hisui_tiles $G/data <set> --proof $G/proof`.
- **A stamp stands with its whole foot on one ground.** The bare name lies on the set's first ground, `.. on snow`, `.. on ash`, `.. on pier` is the same thing for another. On an edge a square of the wrong ground shows.
- Sets of one land join without a line. Lands with another lawn never touch lawn to lawn: the way crosses on road or bare rock, the rest is filled with trees, rock or water, seven columns or five rows deep.

### Letters

The same everywhere under the sky, unless the set's row says otherwise:

| letter | what | letter | what |
|---|---|---|---|
| `.` | lawn; snow in the N | `C` | rock, cliff |
| `,` | tall grass | `X` | hand-holds in a cliff: a wall until SNEASLER |
| `f` | flowers | `S` | stairs, in the face, one row a level |
| `d` | trodden earth or snow | `v < >` | ledges, one way |
| `m` | rock floor | `T` | trees, 2 x 2 letters each |
| `b` | sand | `n` | slim trees, 1 wide |
| `p` | fresh water | `~` | shallows: these are WALKED |
| `w` | open sea | `o e z g` | the neighbour land's ground, for border rows |

- `e` red earth (Heartwood, Lookout), `o` the FIELDS' lawn (Heartwood), `z` the FIELDS' lawn (Flats, Highwood, Diamond), `g` for CLOUDCAP PASS to the snow. They run in tongues 2 to 6 deep, on one side of the border only.
- Skyline and Glacier have no `#`, Windbreak and Lake no `b`: such a letter falls back to Hoenn's. Look at the letters picture first.
- **Caves**: `"walls": false`. Each N side of a room by hand: two rows of `W` right above the floor, `C` above them; S, W and E only `C`. A high floor is `m` with two rows of `K` as its S edge and `S` 2 x 2 in it.
- **Rooms**: one look a room; the way out is the mat in the last row; a free tile before each thing at the wall; at most three of one piece of furniture.

### Scale and shape

- Size, exits, doors, spots and set are the atlas's. `python3 -B $K/batch.py W11` prints all of it for a batch; without a batch it lists all 44.
- Roads two to four wide, edges stepping by one tile every 2 to 4 tiles, something new every 15 steps, no empty rectangle over about 60 tiles.
- Patches of another ground: 14 to 45 tiles with an outline that steps at every corner (runs of 1, 3, 2, 5), never a ruled box. Woods in slid rows, two deep here and six there; rock and water take turns as the edge. A row of plain lawn between a tree and what lies above it, for the crown.
- **A hill needs heights.** The kit reads it from its height, not from the letters: a wall without heights becomes a thin ridge with two rims, the fault seen most often. Best as `shelves` (outlines of corner tiles), **each outline laid twice, the second one row shorter in the S**: faces two rows high look like rock, one row like a kerb. By digits: each row of the face counted from its foot, highest 5.
- SKYLINE, PEAK and AVALUGG'S LEGACY_TOP stand in the air: give the plan a border block (`"map": {"border": [[683, 683], [683, 683]]}` on Skyline, 657 on Peak, 771 on Glacier), or Hoenn's wood grows round the summit.
- Two free tiles before each door. No dead end with nothing in it.
- What each place really has stands in this file, not in the atlas: read the land's section whole, then `grep -n -i "<place>" Plans/regions/HISUI.md` for the wisps, old verses, requests, arenas and UNOWN that other sections send there.

### Chokes

- 41 steps, 31 chokes, one path: `node tools/regions/chokes.mjs HISUI`. The neck is one to three tiles wide between solid things that touch from one side of the map to the other. The spot (`areas` or `marks`, the atlas's name letter for letter) is exactly the tiles whoever stands there fills. Closing these closes the road; every one is needed. Two free tiles in front. Draw the OPEN form: no `blocks`, no CUT, no STRENGTH.
- Fresh water and sea are a wall until step 12 (BASCULEGION), a road afterwards. So a later neck needs rock or trees along its shore too, and shallows never lie across a river that must shut.
- Climbing faces: 15, each wholly on one map, marks `climb-<name>-foot` and `-top` on free tiles right under and right above the `X`. A ledge and the tile one lands on lie on the same map.
- Rivers the atlas calls `never` stay barred for good: a solid bar from bank to bank, water on both sides of it.

### The checks, and how to run them

One heavy process at a time on a small machine. No browser is needed.

    python3 -B tools/mapkit lay tools/regions/HISUI/ground/plans/<Name>.json $O/lay --alone       # each round: FAIL 0, STYLE 0 to 2 broken; open the picture
    python3 -B $K/crop.py $O/c.png 3 $O/lay/<Name>.png 0 0 20 14                                   # a part of it, in tiles, three times as large
    python3 -B tools/mapkit region HISUI --so-far --dry --out $O/region --maps $O/maps --only <Names>   # borders and doors: FAIL 0; look at $O/region/seams
    python3 -B tools/mapkit region HISUI --so-far --out $O/region --maps $O/maps --only <Names>         # the same without --dry writes ground/layouts
    node $FLOOD HISUI --behaviours --overlay "$MAPKIT_OVERLAY"                                     # once, and whenever a set comes in for the first time
    node tools/regions/HISUI/ground/kit/neck.mjs <Names>                                          # "ok .. on foot" for each map and 0 faults
    node $K/flood_part2.mjs ; node $K/flood_part2.mjs --finds                                     # all maps so far together: 0 faults, no NEVER
    python3 -B $K/pockets.py <HisuiNames>                                                         # closed pockets and marks out of reach, above all in rooms
    python3 -B tools/regions/HISUI/ground/atlas_make.py --check                                   # the atlas is untouched

Then a fresh agent that did not draw them judges and mends the maps of the wave; then all checks again. `$K/draw.py` is a small painter for plans (spans, pairs of trees); `beach.py` and `camp.py` in `$G/work/join/maps` made the two examples with it. Plain `flood.mjs HISUI` stops with ENOENT until every layout exists: no fault, the last wave runs it.

**What the checks and judges caught so far**

- Beside an exit both maps could be walked: `lay` said 0 faults, `region` found it. Run `region` after every change near a border.
- Maps cut in two on foot by a river, a cliff or a terrace without steps: only `neck.mjs` sees it.
- Faults right after a change that were only old layouts: `region` without `--dry` first.
- Ridges for hills, stamps half on another ground, tree crowns cut flat under a fence, a ledge that let one hop round a neck.
- What judges send back most: a wide empty lawn, ruled lanes, square patches, shores that climb like stairs, trees on a chessboard, one green everywhere, a landmark hidden behind trees, the same room again and again.

**Known weak points**: the lawn's and the water's tone jumps a little at a few borders between lands; no tool judges a room's look or sees a mark that lies on a solid tile by mistake. What the maps need of the engine is in `ENGINE_NEEDS.md`; `overworld/*.js` is not touched.

### What is not in this repository

This repository is public, so these lie in the private hand-off, branch `hisui-ground`, under `scratchpad/hisui/ground/`. They were made on the PC and exist nowhere else:

| what | where |
|---|---|
| the built tiles of the 63 sets: the overlay every check needs | `data/` |
| each set with all its letters and stamps, one picture each | `proof/` |
| a laid scene of every set, and which plan shows which | `work/join/scenes/`, `work/join/scenes.txt` |
| 35 laid borders between two sets, with their plans and scripts | `work/join/pairs/`, `pairs.py`, `more.py`, `fall.py` |
| the drawer's guide, the brief, each set's row with its traps | `DRAWER.md`, `BRIEF.md`, `ART_READY.md`, `ART_BASE.md` |
| the research on the source, places and rooms | `research_lands.md`, `research_inside.md` |
| what the maps need of the engine; borders waiting for their neighbour | `ENGINE_NEEDS.md`, `work/borders_next.md` |
| the script that runs a wave: draw, judge and mend, close | `claude-workflows/scripts/hisui-ground-wave.js` (at the hand-off's root; its first lines say what to give it) |
| what GALAR's and ALOLA's waves taught | `scratchpad/galar/ground/LEARNED.md`, `scratchpad/alola/ground/LEARNED.md` |

Nothing else is needed. The hand-off holds no keys, logins or players' saves.

## 0. How to read this

### The scale
- One screen = 15 x 10 tiles (the GBA's). Sizes are given as screens wide x screens tall.
- The game's five areas are open fields. Each one's map picture is a square; positions below are given as **(x, y) in
  per cent of that square, from its north-west corner** (so (50, 50) is the middle, (90, 10) the north-east). They were
  worked out twice: read off the area maps by eye, then set right from where each place's own wild POKéMON stand (fans have
  published the game's own lists) and from the height lines. Good to about 2 per cent. No labelled map was copied.
- **Heights** in the place tables are the game's own numbers (its own unit; the sea is 25 to 28). Use them to see which
  place is above which, and by how much: 12 to 15 of them make one good cliff (suggest).
- Suggest: one area = about **12 screens wide x 14 screens tall** in all (180 x 140 tiles), cut into 6 to 9 maps joined at
  their edges, plus its caves. That is close to the size of a run of Hoenn's Routes 119 to 121. Whole of Hisui: about 40
  outdoor maps and 35 indoor ones.

### Heights
The game is all about height, and the GBA has only cliffs, ledges and stairs. Suggest, everywhere in Hisui:
| In the game | On our maps |
|---|---|
| A slope you can walk up | A path with stairs or a gap in the cliff |
| A slope you slide down | A ledge (one way, jump down) |
| A cliff that needs SNEASLER | ROCK CLIMB wall (your own ROCK CLIMB works only after mission 11's SNEASLER), or a "SNEASLER" ride spot (a rough wall tile) |
| Open water that needs BASCULEGION | SURF, but only after BASCULEGION is won (mission 10); the sea's far parts can need the ride |
| A drop or gap that needs BRAVIARY | A flight spot: a perch tile that carries you to another perch (after BRAVIARY, mission 12). No flight ends behind a road that is still shut |
| A hidden thing dug by URSALUNA | Hidden item that only shows (a sparkle) while riding URSALUNA |
| A gallop and jump on WYRDEER | The bike: a run-up slope (mud slope) and a gap to jump (after WYRDEER, mission 7). No road of the story hangs on one |

### The region in a paragraph
Hisui is SINNOH long ago, before it was called that, and nearly empty of people. One village stands on the west coast;
two old clans live further out, one in a red marsh and one in the snow. The land has the same bones as SINNOH: MOUNT
CORONET down its middle, the three lakes in the same places, SPEAR PILLAR on top (not yet a ruin in the story's
beginning: a whole temple). A rip in the sky hangs over the mountain. Nobles, POKéMON blessed long ago, are going mad
one after another, and you, who fell out of the rip, are the one who can calm them.

### Counts (for the audit)
| Kind | How many | Names |
|---|---|---|
| Village (hub) | 1 | Jubilife Village (with its farm, Training Grounds, Prelude Beach) |
| Clan settlements | 2 | Diamond Settlement, Pearl Settlement |
| Hidden house | 1 | Ancient Retreat |
| Open areas | 5 | Obsidian Fieldlands, Crimson Mirelands, Cobalt Coastlands, Coronet Highlands, Alabaster Icelands |
| Base camps | 11 | Fieldlands, Heights; Mirelands, Bogbound; Coastlands, Beachside; Highlands, Mountain, Summit; Snowfields, Icepeak (no list has a twelfth; the odd flag on the Icelands map, about (43, 34), is not a named camp) |
| Noble arenas | 5 | Grandtree, Brava, Molten, Moonview, Icepeak |
| Lakes with a cavern | 3 | Verity, Valor, Acuity |
| Caves and insides | about 16 | Oreburrow Tunnel, Solaceon Ruins, Turnback Cave, Tidal Passage, Seaside Hollow, Lava Dome Sanctum, Wayward Cave, Ancient Quarry (open pit with halls), Primeval Grotto (open), Stone Portal, Icepeak Cavern, Crevasse Passage, Ice Column Chamber, Secret Hollow, Hibernal Cave, Snowpoint Temple |
| Holy places | 3 | Temple of Sinnoh / Spear Pillar, Hall of Origin, Shrouded Ruins |
| Other named spots | about 60 | see each area |

---

## 1. How it all joins

### As a list
In the game you go from the village's gate to a camp in an area by a map screen; the areas do not touch. On our maps they
should be walked. Suggest these joins (they follow the whole-region map, on which every area has its place):

| From | Side | To | Opens when |
|---|---|---|---|
| Jubilife Village | east gate | Obsidian Fieldlands (its north-west gate) | after VOLO's battle, mission 2 |
| Jubilife Village | south gate | Prelude Beach (path of a screen and a half, then west to the sand) | always open: it is how you come in, and the way back to the captain; the sea beyond joins no other map |
| Obsidian Fieldlands | east gate, past the pond in Grueling Grove | Crimson Mirelands (its west gate) | after KLEAVOR, mission 7 |
| Obsidian Fieldlands | north gate, the river's head (by water) | Coronet Highlands (its south-west gate, below Fabled Spring) | after ELECTRODE, mission 11 (and BASCULEGION); before that it would lead round Wayward Cave, MELLI and INGO |
| Crimson Mirelands | north gate, behind the Shrouded Ruins | Cobalt Coastlands (its west gate) | after LILLIGANT, mission 9 |
| Crimson Mirelands | north-west gate, up the west river's valley | Coronet Highlands (its south-east gate) | after ARCANINE, mission 10 |
| Coronet Highlands | north-west gate, above Cloudcap Pass | Alabaster Icelands (its south gate) | after ELECTRODE, mission 11 |
| Coronet Highlands | peak | Temple of Sinnoh, then the Hall of Origin | the Stone Portal with the RED CHAIN, the Temple after BENI, both mission 17; the Hall in mission 27 |
| Cobalt Coastlands | a hidden track west from Windbreak Stand | Ancient Retreat (its east side) | after AVALUGG, mission 13 (cast out of the village: VOLO takes you there in a scene; on foot after that) |
| Prelude Beach | the pier, by the S.S. ANNE | KANTO (VERMILION HARBOR) | always: in from SINNOH's crown on, and back whenever you ask the captain |

The arrival by sea: people come to Hisui from other lands by ship and land at **Prelude Beach**. It is the natural place
for our player's ship to land too, just as the game's hero wakes on that same sand.

### The areas' places on the whole map
On the region picture (per cent of its width and height, north up): Jubilife Village (30, 52); Obsidian Fieldlands
(43, 62); Crimson Mirelands (72, 57); Coronet Highlands (52, 40); Cobalt Coastlands (87, 31); Alabaster Icelands (42, 11);
the Ancient Retreat is a small riverside spot between the Highlands and the Coastlands, about (64, 35).
Every join above runs both ways, and each has its gate row in both areas' tables. What shuts each one is in "Choke points".

```
            W                                                    E
  N   .............. ALABASTER ICELANDS ..................  sea
      ......  Lake Acuity (top)   Snowpoint Temple .......  sea
      ...........|(south gate = Whiteout Valley)..........  sea   [Firespit Isle]
      ..... CORONET HIGHLANDS ....... Ancient ...... COBALT COASTLANDS ~~~~~~
      ..... (Temple on the peak) .... Retreat ...... (bay opens east) ~~~~~~~
  JUBILIFE ---- OBSIDIAN ---- (hills) ---- CRIMSON ..... sea
  VILLAGE  gate FIELDLANDS                 MIRELANDS
     |          Lake Verity (west)         Lake Valor (north-east)
  Prelude   Ramanas Island (south)         sea
  Beach ~~~~~~~~~ sea ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
  S
```

---

## Choke points

One path from the beach to ARCEUS (owner's rule). The number is the step's place in the whole order; the great fights are in bold. A road is shut from the first day until the one named in the second column is beaten, on every save, whatever you hold from
elsewhere. Marks: **[ours]** = we put it there; the others are the source game's own hindrance, or grow out of it. Checked with `node tools/regions/chokes.mjs HISUI`: change this table and `tools/regions/HISUI/chokes.json` together.

| # | After whom | Shut road and exact spot | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|---|
| 1 | The entry trial and VOLO (Jubilife Village) | Jubilife Village to Fieldlands west gate: the village's east gate | The tall wooden east gate is barred, with a guard in the watch tower and VOLO before it | LAVENTON gives the starter and VOLO is beaten; the guard lifts the bar | By sea from Prelude Beach: SURF does not work before BASCULEGION, and the sea there joins no other map; the practice field outside the wall is ringed by hills and leads only to the beach |
| 2 | REI or AKARI (Jubilife Village) | Aspiration Hill to Deertrack Path: the bridge at the foot of the hill, (45, 29) | A guard with a pole across the bridge at the foot of the hill (45, 29) | REI or AKARI beaten (mission 5) | Horseshoe Plains to Deertrack Heights is water and then a cliff (SNEASLER); Horseshoe Plains to Grueling Grove is water (BASCULEGION) |
| 4 | Two clans, one hall (Jubilife Village) | Tidewater Dam to The Heartwood: the south-east end of the log dam, and the tunnel's south mouth (95, 60) | Two PEARL CLAN watchers with a rope at the far end of the logs: their lord is mad and the wood is closed [ours] | ADAMAN, IRIDA and KAMADO turn to you (mission 6); the watchers take the rope down | A third watcher with a rope stands inside the south mouth of Oreburrow Tunnel and leaves at the same moment; there is no other way into the wood |
| 5 | LIAN, WYRDEER and IRIDA (The Heartwood) | The Heartwood to Grandtree Arena: the path between the two fences of posts, just west of (88, 86) | LIAN stands in the path between the two fences of posts | LIAN beaten, the balm made, WYRDEER won and IRIDA beaten (mission 7) | The fences run to the cliff on both sides; the arena has no other side open |
| 6 | **KLEAVOR** (Grandtree Arena) | Fieldlands east gate to Mirelands west gate: the east gate (97, 14) | Trees that KLEAVOR felled in his rage lie across the track past the pond in Grueling Grove (97, 14), behind a pole gate with a SECURITY CORPS guard [ours] | KLEAVOR is calm: the CONSTRUCTION CORPS saws a way through and the guard lets the first star by | The trunks are too thick for CUT; the river head at the north gate needs BASCULEGION, leads to the mountain and is shut until ELECTRODE; no sea road joins the areas |
| 8 | URSALUNA, and AREZU found (Sludge Mound) | Cloudpool Ridge to Brava Arena: the landing half-way up the long stairs | Two DIAMOND CLAN guards on the landing half-way up the long stairs [ours] | URSALUNA has found AREZU north of Scarlet Bog and ADAMAN has given the balm (mission 8) | The high ground from the Shrouded Ruins is grown shut with thorns until LILLIGANT herself is calm |
| 9 | **LILLIGANT** (Brava Arena) | Mirelands north gate to Coastlands west gate: the north gate (56, 4) | A living hedge of thorns and flowers, grown by LILLIGANT in her frenzy, fills the road behind the Shrouded Ruins (56, 4) [ours] | LILLIGANT is calm: the hedge withers | The hedge runs from cliff to cliff and no CUT works on it; the north-west gate is shut until ARCANINE; the river up from Lake Valor joins no other area |
| 10 | IRIDA (Coastlands Camp) | Coastlands Camp to Windbreak Stand: the fork at the camp's edge | IRIDA stands where the two roads out of the camp part [ours] | IRIDA beaten (mission 10) | The other road, to Crossing Slope, leaves from the same spot and is shut by her too |
| 12 | ISCAN, the DUSCLOPS and BASCULEGION (Ginkgo Landing) | Ginkgo Landing to Tranquility Cove: the beach at Ginkgo Landing | The sea: no POKéMON of yours swims these waters before the lord of the water does | ISCAN is shown the DUSCLOPS from Deadwood Haunt and BASCULEGION is won | Every way onto the water in Hisui waits for the same thing |
| 13 | The MISS FORTUNES (Firespit Island) | Firespit Island to Molten Arena: the path at the volcano's foot, where it turns north | CLOVER, COIN and CHARM hold the narrow path at the foot of the volcano | All three beaten in a row | Lava pools bar the straight way; the water round the north side has no landing |
| 14 | **ARCANINE** (Molten Arena) | Mirelands north-west gate to Highlands south-east gate: the north-west gate (21, 1) | A gate of lashed poles from rock face to rock face, over the path and the river (21, 1), kept by one watcher from each clan: nobody goes up the mountain without both clans' word [ours] | ARCANINE is calm: IRIDA's word joins the one ADAMAN gave for LILLIGANT, and the watchers swing the gate open | The river comes out from under fallen rock at the border [ours], so BASCULEGION cannot swim up it; the river head of the Fieldlands is full of lightning until ELECTRODE; the sea joins the Highlands nowhere, for the east river goes under fallen rock before it meets the coast |
| 15 | ADAMAN (Jubilife Village) | Heavenward Lookout to Wayward Cave: the lower mouth of Wayward Cave (77, 79) | INGO stands in the lower mouth of the cave, over the little bridge (77, 79), and waits for word from ADAMAN [ours] | ADAMAN beaten in the village (mission 11): INGO goes ahead with a lamp | The cliff to Lonely Spring needs SNEASLER; the river under the little bridge has sheer banks and no landing; the river on the west side is shut until ELECTRODE |
| 16 | MELLI and his SKUNTANK (Wayward Wood) | Wayward Wood to Ancient Quarry: the top of the steps, south-east side of the pit | MELLI and SKUNTANK stand at the top of the steps on the south side of the pit | MELLI beaten | The way west to Fabled Spring is a cliff (SNEASLER) |
| 17 | INGO and SNEASLER (Sonorous Path) | Sonorous Path to Clamberclaw Cliffs: the cliff north of the path | A tall cliff, with INGO at its foot | INGO beaten: SNEASLER carries you up, and your own ROCK CLIMB works | Celestica Trail to Primeval Grotto and Bolderoll Ravine to Stonetooth Rows are cliffs as well, and so are the shores of the west lake: every way up needs SNEASLER |
| 18 | MELLI, three at once (Sacred Plaza) | Sacred Plaza to Moonview Arena: the foot of the white stairs, north-west corner of the Plaza | MELLI stands across the foot of the white stone stairs | MELLI beaten a second time | The arena is a disc over the edge of the mountain; the stairs are its only way |
| 19 | **ELECTRODE** (Moonview Arena) | Highlands north-west gate to Icelands south gate: the north-west gate (24, 28), and the river gate (21, 97) | A cloud full of lightning sits in the cleft above Cloudcap Pass (24, 28) and throws everyone back [ours] | ELECTRODE is calm: he draws the lightning to himself and the cloud lifts | No other road, cliff or water leads into the Icelands; the Stone Portal goes only to the peak and is shut until the RED CHAIN |
| 21 | GAERIC, and SABI on the ledge (Snowfields Camp) | Snowfields Camp to Whiteout Valley: the valley's mouth, north of the camp (52, 89) | GAERIC fills the narrow mouth of the valley, just north of the camp | GAERIC beaten (mission 12) | It is the only way out of the camp; Crevasse Passage and the Wastes both lie behind him; the ledge where SABI sits is a dead end |
| 22 | SABI and BRAVIARY (Snowpoint Temple) | Avalugg's Legacy to Avalugg's Legacy, the top: the overhang on the ice block (58, 43) | The last wall of the ice block leans out over you: no cliff walker can hold on | SABI and then BRAVIARY beaten on the roof: BRAVIARY carries you up from the perch at its foot | SNEASLER and ROCK CLIMB stop at the overhang; there is no stair and no cave up |
| 23 | The ETERNAL ICE (Avalugg's Legacy, the top) | Icepeak Camp to Icepeak Arena: the slope's end, at the stone altar below (22, 47) | GAERIC and VOLO wait at the stone altar before the bowl; the wind out of it would freeze anyone without the balm | The ETERNAL ICE is brought and GAERIC makes the balm | The cliff between the arena and Snowfall Hot Spring is glazed with ice by the same wind until AVALUGG is calm |
| 24 | **AVALUGG** (Icepeak Arena) | Windbreak Stand to Ancient Retreat: the gap west of the tall trees (13, 42) | A wall of thicket and rock with no gap that anyone can see, west of the tall trees (13, 42) | AVALUGG is calm and the sky turns red: you are cast out and VOLO shows you the gap (mission 13) | No other side of the Retreat opens: its hills are the edge of the map, and no flight spot looks down on it |
| 25 | COGITA (Ancient Retreat) | Lake Verity to Verity Cavern: the isle in Lake Verity (15, 45) | A smooth wall of rock on the isle | COGITA has told of the lakes: the phone lights up and the wall opens (mission 14) | The wall is the only door of the cavern |
| 26 | **Verity: alpha GOODRA and MESPRIT** (Verity Cavern) | Lake Valor to Valor Cavern: the isle in Lake Valor | The same smooth wall on the isle of Lake Valor [ours] | MESPRIT's plume, held to the wall | The lake can be reached by water or over the ring of cliffs, but the wall is the only door of the cavern |
| 27 | **Valor: alpha OVERQWIL and AZELF** (Valor Cavern) | Lake Acuity to Acuity Cavern: the isle in Lake Acuity (48, 13) | The same smooth wall on the isle of Lake Acuity [ours] | AZELF's fang, held to the wall | The lake can be reached up the frozen river, from the terrace or from the temple shelf, but the wall is the only door of the cavern |
| 28 | **Acuity: alpha ZOROARK and UXIE** (Acuity Cavern) | Shrouded Ruins to Shrouded Ruins, the inner room: the four doors of the inner room | The four arched doors of the walled inner room are closed by stone slabs [ours] | Plume, fang and claw together: the slabs sink | All four doors are closed alike and the walls have no gap |
| 29 | The RED CHAIN (Shrouded Ruins, the inner room) | Cloudcap Pass to Stone Portal: the Portal's mouth (34, 29) | A great slab closes the Portal's mouth (34, 29); when KAMADO marches, his men roll it aside and two of them stand in its place [ours] | The RED CHAIN in your hands: they step aside (mission 17) | The slope above the Portal is sheer and glazed; no cliff walker, flight spot or other cave goes to the peak |
| 30 | **BENI** (Stone Portal) | Stone Portal to Temple of Sinnoh: the hall in the Portal's passage | BENI stands in the hall where the passage widens, before the way out | BENI beaten | The Portal is the only way to the peak |
| 31 | **KAMADO and the first dragon** (Temple of Sinnoh) | Primeval Grotto to Primeval Grotto, the cave: the two doors in the cliff (43, 60) | Both doors of the cave in the cliff (43, 60) are closed by fallen rock [ours] | The second dragon tears out of the rift and the whole mountain shakes: the rock falls away and the red vein shows | The two doors are the only ways in, and both fall open at the same moment; ROCK SMASH does nothing to them |
| 32 | CHARM and the ORIGIN ORE (Primeval Grotto, the cave) | Temple of Sinnoh to Temple of Sinnoh, the far end: the middle of the Temple's great floor | The wind out of the rift blows down the great floor and pushes everyone back to the entry [ours] | The ORIGIN BALL is made and LAVENTON is at your side (mission 18) | The floor is the only way to the far end; the edge of the peak is open air |
| 33 | **The second dragon, in its ORIGIN form** (Temple of Sinnoh, the far end) | Grueling Grove to Grueling Grove, the hive hollow: behind the pond in the grove (86, 15) | A wall of old wax and a cloud of angry COMBEE close the small hollow behind the pond [ours] | The sky is healed and COGITA has given the first hint: the COMBEE settle and the wax is open | The hollow has one mouth; trees and a bank close the rest |
| 35 | **MESPRIT, AZELF and UXIE again, in the order of the lakes** (Acuity Cavern) | Molten Arena to Lava Dome Sanctum: the cave mouth east of the arena | A crust of cooled lava closes the cave mouth beside the arena [ours] | The DRACO PLATE is won: the crust cracks and glows | The cave has one mouth; PALINA watches it and nothing breaks the crust before |
| 37 | **CRESSELIA** (Moonview Arena) | Snowpoint Temple to Snowpoint Temple, the cellar: the end of the cellar corridor | The end wall of the cellar corridor; SABI and ADAMAN wait there | The DREAD PLATE is won and the STONE, IRON and ICICLE PLATES are set in the wall | The wall is the only way; no other stair goes down |
| 40 | **VOLO and GIRATINA** (Temple of Sinnoh, the far end) | Temple of Sinnoh, the far end to Hall of Origin: the end of the Temple's floor | Nothing but open sky at the end of the floor | VOLO beaten and all the plates in hand: the AZURE FLUTE makes the stair of light | There is no other way up, on foot or in the air |

**Steps between, with no road of their own.** They wait for the step before them, so none can be done early: 3 MAI and KRICKETUNE (Deertrack Heights); 7 COIN (the abandoned camp; then CALABA lets you to URSALUNA); 11 PALINA (Veilstone Cape; then ISCAN opens
his hut); 20 REI or AKARI in the village after ELECTRODE (GAERIC fights nobody before); 34 VESPIQUEN; 36 HEATRAN; 38 REGIGIGAS; 39 KAMADO on the pier. 41 is ARCEUS, the end.

**Ways that would spoil it, for all of Hisui.**
- FLY: only to marks of section 1b that you have been to. The marks behind a shut road are not on the map yet.
- Field moves: each with its ride or star (list at the top of this file). On the water before BASCULEGION, one line: the lord of these waters lets nobody by. The same for cliffs before SNEASLER.
- ESCAPE ROPE, DIG, TELEPORT: back to the mouth you came in by, or to the last camp you healed at. Never on.
- Boats: only the captain's, to KANTO and back to where you left.
- Rides: BRAVIARY's flights go from perch to perch. No flight ends behind a shut road.

**Nobody is shut in.** Every shut road is on the way on, never on the way back. The camp or the village behind you heals. In the cast-out days (from 24 to 29) the village's gates and its beach are shut, but nothing you need is there: the camps heal, COGITA's house
is a shelter, and the captain waits at Ginkgo Landing (section 1b). The checker can only open roads, so it does not show those days. In the caverns, the inner room and the Portal the way out stays open during the whole step.

**Side places** need no order among each other; each hangs behind the step that opens its road. The ones with a lock of their own: Seaside Hollow (AVALUGG's star, request 66), Secret Hollow (after the crown, request 99), Turnback Cave (after VOLO and GIRATINA,
request 91). Lake Verity, Sandgem Flats, Ramanas Island, the far sea, Lake Valor and The Moor open with BASCULEGION; Lonely Spring and Fabled Spring with MELLI's first defeat; Primeval Grotto, Stonetooth Rows and all above the Cliffs with SNEASLER.

---

## 1b. The fly map
One page of its own in the FLY screen: the region picture of section 1, with a mark for each place below. You can fly to it once you have been there, from any region.
Positions are per cent of the picture. For the camps they are worked out from the camp's place in its own area, so nudge them until no two marks touch.

| Mark | On the picture | You land |
|---|---|---|
| Jubilife Village | (30, 52) | In front of GALAXY HALL's main door (the MEDICAL CORPS is inside, on the right) |
| Fieldlands Camp | (41, 57) | South of the fire, between the two tents |
| Heights Camp | (47, 61) | South of the fire |
| Mirelands Camp | (67, 55) | On the dry shelf, south of the tents |
| Bogbound Camp | (75, 60) | On the raised shelf, south of the tents |
| Diamond Settlement | (77, 52) | In front of ADAMAN's home, on the ring road by the standing stone |
| Coastlands Camp | (80, 33) | On the hill, south of the tents |
| Beachside Camp | (91, 36) | On the sand, south of the tents |
| Highlands Camp | (58, 47) | On the shelf, south of the tents |
| Mountain Camp | (56, 43) | Under the cliff, south of the tents |
| Summit Camp | (48, 39) | South of the tents; from mission 17 on |
| Snowfields Camp | (43, 18) | South of the tents |
| Icepeak Camp | (37, 12) | South of the tents |
| Pearl Settlement | (50, 12) | In front of IRIDA's home, on the lowest terrace |
| Ancient Retreat | (64, 35) | In front of COGITA's door; from mission 13 on |

The Temple of Sinnoh, the lakes and the arenas are no landing places. Each area's name and outline is on the picture all the same. While you are cast out (mission 13)
FLY does not land in the village: tell the player so in one line. The beach is behind the village too, so for those days the captain waits with his boat at Ginkgo Landing in the Cobalt Coastlands, and FLY to other regions still works: nobody is ever shut in. The village opens again with mission 17.

---

<!-- 1c: written by tools/regions/HISUI/ground/atlas_make.py, do not edit -->
## 1c. The maps

168 maps, 97 under the sky and 71 inside, on 148 plans; 43 necks for 31 chokes. Sizes in tiles, a screen is 15 x 10.
All maps under the sky lie on one grid, so what is seen over a border is what stands there. "Opens" is the step of the story after which one can first be there.
What each map holds, its marks, doors and borders: `tools/regions/HISUI/ground/ATLAS.md`.

### JUBILIFE VILLAGE

27 maps, 4 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| JubilifeVillage | 73 x 60 | a red brick hall with two stone MAGIKARP on its roof, far too big for the village at its feet; a walled rectangle; a river crosses it a third of the way down, one long street N of it, one straight avenue S | S PracticeField, E FieldlandsCamp, door GalaxyHall_1F, door JubilifeVillage_YourQuarters, door JubilifeVillage_RivalsHouse, door JubilifeVillage_TrainingHall, door JubilifeVillage_Craftworks, door JubilifeVillage_GeneralStore, door JubilifeVillage_Clothier, door JubilifeVillage_Hairdresser, door JubilifeVillage_PhotoStudio, door JubilifeVillage_TradingPost, door JubilifeVillage_Farmhouse, door JubilifeVillage_SurveyQuarters, door JubilifeVillage_SecurityQuarters, door JubilifeVillage_AgricultureQuarters, door JubilifeVillage_SupplyQuarters, door JubilifeVillage_ConstructionQuarters, door JubilifeVillage_MedicalQuarters, door JubilifeVillage_SanquasHouse, door JubilifeVillage_RiversideHouse, door JubilifeVillage_IdasHouse | start | 1 `volo1` to FieldlandsCamp |
| PracticeField | 30 x 30 | straw targets on poles round a clear pool, and three places where a small POKéMON can hide; a hollow like a bean, open N by a gate and W to the sand | N JubilifeVillage, W PreludeBeach | start | - |
| PreludeBeach | 45 x 40 | a long grey pier into an empty sea; a half moon of sand open to the SW, one long line of planks across it | E PracticeField, ship to KANTO | start | - |
| GalaxyHall_1F | 34 x 20 | the captain's desk straight ahead with an ABRA asleep on it, and the board full of requests to the left | door GalaxyHall_B1, door GalaxyHall_2F, door JubilifeVillage | start | - |
| GalaxyHall_2F | 34 x 16 | three offices with three coloured flags, and an UMBREON who lives in the corridor | door GalaxyHall_3F, door GalaxyHall_1F | start | - |
| GalaxyHall_3F | 22 x 14 | one long red carpet to KAMADO's desk, and a suit of armour that looks at you | door GalaxyHall_Roof, door GalaxyHall_2F | start | - |
| GalaxyHall_B1 | 22 x 14 | green shelves to the ceiling: everything the village owns, in jars and boxes | door GalaxyHall_1F | start | - |
| GalaxyHall_Roof | 34 x 12 | eye to eye with a MAGIKARP of stone, and all Hisui behind it; a narrow walk round a ridge of tiles | door GalaxyHall_3F | start | - |
| JubilifeVillage_YourQuarters | 15 x 10 | your own hearth, a chest, and a futon behind half a wall | door JubilifeVillage | start | - |
| JubilifeVillage_RivalsHouse | 11 x 9 | a room as small as yours but tidy, with a map full of pins | door JubilifeVillage | start | - |
| JubilifeVillage_TrainingHall | 20 x 14 | a white ring on a floor of polished boards, wooden POKéMON along the wall | door JubilifeVillage | start | - |
| JubilifeVillage_Craftworks | 15 x 11 | a glowing forge and a bench you may use yourself | door JubilifeVillage | start | - |
| JubilifeVillage_GeneralStore | 13 x 10 | all goods in straw baskets, and a scale with a wooden BIDOOF for a weight [ours] | door JubilifeVillage | start | - |
| JubilifeVillage_Clothier | 13 x 10 | robes on poles in a ring, like a crowd standing still | door JubilifeVillage | start | - |
| JubilifeVillage_Hairdresser | 11 x 9 | one chair before one tall mirror | door JubilifeVillage | start | - |
| JubilifeVillage_PhotoStudio | 13 x 10 | a camera on three legs before a painted mountain | door JubilifeVillage | start | - |
| JubilifeVillage_TradingPost | 11 x 9 | a wall of lost satchels, each with a label | door JubilifeVillage | start | - |
| JubilifeVillage_Farmhouse | 13 x 10 | radishes hung to dry from every beam | door JubilifeVillage | start | - |
| JubilifeVillage_SurveyQuarters | 13 x 9 | blue sashes on the hooks | door JubilifeVillage | start | - |
| JubilifeVillage_SecurityQuarters | 13 x 9 | red sashes, and poles in the corner | door JubilifeVillage | start | - |
| JubilifeVillage_AgricultureQuarters | 13 x 9 | orange sashes, and seed trays on the table | door JubilifeVillage | start | - |
| JubilifeVillage_SupplyQuarters | 13 x 9 | green sashes, and boxes under every futon | door JubilifeVillage | start | - |
| JubilifeVillage_ConstructionQuarters | 13 x 9 | grey sashes, and a wooden model of the village [ours] | door JubilifeVillage | start | - |
| JubilifeVillage_MedicalQuarters | 13 x 9 | white sashes, and herbs in bundles | door JubilifeVillage | start | - |
| JubilifeVillage_SanquasHouse | 11 x 9 | scratches on the wall where something small comes in at midnight | door JubilifeVillage | start | - |
| JubilifeVillage_RiversideHouse | 11 x 9 | the river, heard through the back wall | door JubilifeVillage | start | - |
| JubilifeVillage_IdasHouse | 11 x 9 | paper on every sill, all of it folded [ours] | door JubilifeVillage | start | - |

### OBSIDIAN FIELDLANDS

23 maps, 17 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| FieldlandsCamp | 52 x 56 | the first look out over the whole land, from a shelf with two white tents; a road down between two hills that opens into a broad shelf | W JubilifeVillage, S AspirationHill, door FieldlandsCamp_Tent | 1 | - |
| AspirationHill | 52 x 24 | the long green slope down to a bridge with a guard on it; one slope, wide at the top; the arm of the river along its foot, one rope bridge over it in the SE | N FieldlandsCamp, W FloaroGardens, E HorseshoePlains, S DeertrackPath | 1 | 2 `rival1` to DeertrackPath |
| FloaroGardens | 36 x 38 | a round hollow of dry flower heads that one day turns into every colour at once; a bowl with one gap, and a step up in its N | E AspirationHill | 1 | - |
| HorseshoePlains | 52 x 50 | six ponds in the shape of horseshoes; a broad flat meadow between the river in the E and its arm in the S, a hill of two steps in its NE | W AspirationHill, E GruelingGrove, S DeertrackHeights, N FabledSpring | 1 | 19 `electrode` to FabledSpring; 12 basculegion to GruelingGrove |
| GruelingGrove | 42 x 40 | a single tree on an island just big enough for it; a ring of wood round a pond, a track out E | W HorseshoePlains, S WornBridge, E GoldenLowlands, door GruelingGrove_HiveHollow | 2 | 6 `kleavor` to GoldenLowlands; 33 `crown` to hive-mouth |
| WornBridge | 42 x 22 | two arches of living rock over the river, grown from one root; a gorge N to S with one span across it | N GruelingGrove, W DeertrackHeights, S ObsidianFalls | 2 | - |
| ObsidianFalls | 42 x 44 | a wide white fall over black rock; a shore path like a hook round the E and S of a lake | N WornBridge, door OreburrowTunnel | 2 | - |
| DeertrackPath | 40 x 34 | a cutting lit by torches, and a tent with two carved antlers over its door [ours]; three tracks that part and meet between trees | N AspirationHill, E DeertrackHeights, S WindsweptRun, door DeertrackPath_MaisTent | 2 | - |
| DeertrackHeights | 44 x 34 | a carved spire, seen from half the land; a table with a bitten edge, a second smaller table on it | N HorseshoePlains, E WornBridge, W DeertrackPath, S NaturesPantry, door DeertrackHeights_Tent | 2 | 17 sneasler to HorseshoePlains |
| WindsweptRun | 40 x 24 | tall grass that never stands still; a long bank with three beaches bitten into it | N DeertrackPath, E NaturesPantry, W SandgemFlats | 2 | 12 basculegion to SandgemFlats |
| NaturesPantry | 44 x 24 | orange ground heavy with berries and mushrooms; two terraces like stairs, a dead-end pocket in the E | N DeertrackHeights, W WindsweptRun, S TidewaterDam | 2 | - |
| TidewaterDam | 36 x 28 | a hill of logs across the river, built by BIBAREL, and you walk on it; a N bank, and a crooked wall of logs running SE from it | N NaturesPantry, E TheHeartwood, W RamanasIsland | 2 | 4 `clans` to TheHeartwood; 12 basculegion to RamanasIsland |
| TheHeartwood | 44 x 40 | torches going into the dark, and a mossy rock that hums; winding clearings strung on one stream, a spit in the S | W TidewaterDam, E GrandtreeArena, door OreburrowTunnel | 4 | 5 `lian` to GrandtreeArena |
| GrandtreeArena | 26 x 26 | the biggest tree of the land, hung with paper charms; a round pit between roots | W TheHeartwood | 5 | - |
| SandgemFlats | 56 x 46 | big smooth stones far out on an empty flat; sand fingers between pools, a hill in the NW | E WindsweptRun, E RamanasIsland, N LakeVerity | 12 | 12 basculegion to RamanasIsland |
| RamanasIsland | 40 x 38 | a ring of hills with a secret wood inside; an island like a ring with one way through | E TidewaterDam, W SandgemFlats | 12 | - |
| LakeVerity | 56 x 44 | a silent round lake with one bare rock in the middle; a ring path round water, one gap in the S | S SandgemFlats, door VerityCavern | 12 | 25 `cogita` to cavern-mouth |
| FieldlandsCamp_Tent | 9 x 8 | the supply clerk's ledger, open on the chest | door FieldlandsCamp | 1 | - |
| DeertrackHeights_Tent | 9 x 8 | a string of balloons on the tent pole | door DeertrackHeights | 2 | - |
| DeertrackPath_MaisTent | 11 x 10 | a bowl as big as a bath, for her MUNCHLAX | door DeertrackPath | 2 | - |
| OreburrowTunnel | 44 x 36 | one giant boulder in a hall of glittering ore; a bend, a wide hall, a bend: an S from N to S | door TheHeartwood, door ObsidianFalls | 2 | 4 `clans` to south-mouth |
| GruelingGrove_HiveHollow | 24 x 20 | walls of wax that glow, and one queen | door GruelingGrove | 33 | - |
| VerityCavern | 24 x 22 | lines of water on the floor that move when you do not | door LakeVerity | 25 | - |

### CRIMSON MIRELANDS

27 maps, 18 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| GoldenLowlands | 66 x 36 | a field of gold in a red land; two banks of a river tied by log crossings, a dry shelf for the camp | W GruelingGrove, N MirelandsRiverValley, N CloudpoolRidge, E SolaceonRuins, S GapejawBog, door GoldenLowlands_Tent | 6 | - |
| MirelandsRiverValley | 30 x 44 | a torn tent and cold ashes: somebody left in a hurry; a narrowing valley with a thin wood at its mouth | S GoldenLowlands, N HeavenwardLookout | 6 | 14 `arcanine` to HeavenwardLookout |
| SolaceonRuins | 22 x 30 | one white arch, and a broken column that hangs in the air; a ramp that climbs to a small square | W GoldenLowlands, E DiamondHeath, S ScarletBog, door SolaceonRuins_Shaft | 6 | - |
| DiamondHeath | 30 x 48 | dark-green trees on bare red stone; a high tongue falling from N to S in broad steps, open on four sides | W SolaceonRuins, W CloudpoolRidge, N ShroudedRuins, E DiamondSettlement | 6 | - |
| CloudpoolRidge | 36 x 24 | mist in the hollows and a line of torches going up; a ridge like a comb with hollows between its teeth | S GoldenLowlands, E DiamondHeath, N BravaArena | 6 | 8 `ursaluna` to BravaArena |
| BravaArena | 36 x 36 | the long stair, and at its end a round floor for a dancer; a stair up to a perfect circle, a pond W of it | S CloudpoolRidge, E ShroudedRuins | 8 | 9 `lilligant` to ShroudedRuins |
| ShroudedRuins | 40 x 36 | a dark rock like a cracked keystone, on a knoll in the fog; a square platform in a flat wet basin, a road out N behind it | W BravaArena, S DiamondHeath, N CoastlandsCamp, door ShroudedRuins_InnerRoom | 6 | 28 `acuity` to west-arch; 28 `acuity` to north-arch; 28 `acuity` to east-arch; 28 `acuity` to south-arch; 9 `lilligant` to CoastlandsCamp |
| DiamondSettlement | 36 x 36 | round homes set like the hours round a standing stone; a ring road with a flat hill to its S | W DiamondHeath, S BolderollSlope, E LakeValor, door DiamondSettlement_AdamansHome, door DiamondSettlement_WestHome, door DiamondSettlement_SouthHome | 6 | 17 sneasler to LakeValor |
| LakeValor | 48 x 44 | three trees on a flat rock where the lake falls over the edge; a ring path broken in the SW by a fall | W DiamondSettlement, S BolderollSlope, door ValorCavern | 12 | 26 `verity` to cavern-mouth; 12 basculegion to BolderollSlope |
| BolderollSlope | 46 x 34 | round boulders of every size, as if they had just stopped rolling; a fan: narrow at the top, wide at the bottom, lanes between boulders | N DiamondSettlement, N LakeValor, W ScarletBog, E CottonsedgePrairie | 6 | 12 basculegion to CottonsedgePrairie |
| ScarletBog | 52 x 34 | three red rings of mud, one inside the other; strips of firm ground between three rings | N SolaceonRuins, E BolderollSlope, W GapejawBog, S SludgeMound, E BogboundCamp | 6 | - |
| GapejawBog | 44 x 58 | white stone houses sinking in a swamp; two halves with the river between, tied by logs, a dry strip in the S | N GoldenLowlands, E ScarletBog, S HolmOfTrials | 6 | - |
| SludgeMound | 52 x 30 | dead trunks round a ring of brown mud that breathes; a crater with a rim to walk on | N ScarletBog, E BogboundCamp, E UrsasRing, S HolmOfTrials | 6 | - |
| BogboundCamp | 34 x 22 | a new camp on a shelf above the reeds; a raised shelf with two ramps, reeds under it | W ScarletBog, W SludgeMound, S UrsasRing, E DroningMeadow, door BogboundCamp_Tent | 6 | 12 basculegion to DroningMeadow |
| UrsasRing | 34 x 32 | a grove that fades from green to dead, step by step; a spiral of trees with a hollow in the middle | W SludgeMound, N BogboundCamp, E DroningMeadow, W HolmOfTrials | 6 | 12 basculegion to DroningMeadow |
| HolmOfTrials | 68 x 26 | round pools like coins in gold grass; a long flat island between two arms, dotted with pools | N GapejawBog, N SludgeMound, E UrsasRing | 6 | - |
| CottonsedgePrairie | 36 x 34 | white fluff to the edge of the world, and one tree; an open moor round one low hill | W BolderollSlope, S DroningMeadow | 12 | - |
| DroningMeadow | 44 x 40 | a hum you hear before you see the pond of flowers; low shelves like a maze in the N, a round meadow in the S | W BogboundCamp, W UrsasRing, N CottonsedgePrairie | 12 | - |
| GoldenLowlands_Tent | 9 x 8 | boots of red mud in a row at the flap | door GoldenLowlands | 6 | - |
| BogboundCamp_Tent | 9 x 8 | everything stands on boxes, off the wet ground | door BogboundCamp | 6 | - |
| DiamondSettlement_AdamansHome | 15 x 12 | a sand glass as tall as a man, always running [ours] | door DiamondSettlement | 6 | - |
| DiamondSettlement_WestHome | 11 x 10 | a hearth in the round, and two portraits that look at each other over it | door DiamondSettlement | 6 | - |
| DiamondSettlement_SouthHome | 11 x 10 | marks on the lattice, one for each year a child has grown | door DiamondSettlement | 6 | - |
| SolaceonRuins_Shaft | 15 x 40 | a stair so long that the light at the top becomes a star | door SolaceonRuins_Chamber, door SolaceonRuins | 6 | - |
| SolaceonRuins_Chamber | 34 x 24 | a huge bare room, and a wall of signs with one piece missing | door SolaceonRuins_Shaft | 6 | - |
| ShroudedRuins_InnerRoom | 22 x 18 | a great tablet with four low blocks behind it, one for you and three for others | door ShroudedRuins | 28 | - |
| ValorCavern | 24 x 22 | pillars with the marks of high water on them | door LakeValor | 26 | - |

### COBALT COASTLANDS

26 maps, 20 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| CoastlandsCamp | 40 x 38 | white tents on a hill, and the sea for the first time; a pass in the S, a round hill top, two roads out like a fork | E CrossingSlope, N WindbreakStand, S ShroudedRuins, door CoastlandsCamp_Tent | 9 | 10 `irida` to WindbreakStand; 10 `irida` to CrossingSlope |
| CrossingSlope | 36 x 38 | a long slope of grass where every step shows more water; one slope falling E between two stepped hillsides | W CoastlandsCamp, E GinkgoLanding, E AipomHill | 10 | - |
| GinkgoLanding | 44 x 40 | a fin that goes round and round before the landing stage; a beach like a long bow, the sea on its E | W CrossingSlope, S AipomHill, N CastawayShore, E TranquilityCove, ship to KANTO | 10 | 12 basculegion to TranquilityCove |
| AipomHill | 44 x 40 | a cooking pot on a cliff top, and a door that opens only from inside; a yellow ridge with paths on both its flanks | W CrossingSlope, N GinkgoLanding, E HideawayBay, E BathersLagoon | 10 | - |
| HideawayBay | 44 x 26 | a bay full of rolling SPHEAL, found through one gap; a pocket of sand with cliffs on three sides, an islet in the SE | W AipomHill, N BathersLagoon | 10 | - |
| BathersLagoon | 44 x 28 | two warm round pools that steam a little at dawn; an eight of water with sand all round it | W AipomHill, S HideawayBay, E DeadwoodHaunt, N TranquilityCove | 10 | 12 basculegion to TranquilityCove |
| DeadwoodHaunt | 32 x 34 | a ship on her back that one can creep under; a tangle of lanes between dead trees, a shore in the N | W BathersLagoon, E BeachsideCamp | 10 | - |
| BeachsideCamp | 52 x 44 | three islets tied together by bars of sand, the last one with a CHANSEY on it; a beach that thins into a string of three beads | W DeadwoodHaunt, N SandsReach, N TranquilityCove, door BeachsideCamp_Tent | 10 | 12 basculegion to TranquilityCove |
| SandsReach | 52 x 44 | a hand of sand with five fingers in the sea; five spits from one palm, water between them | S BeachsideCamp, W TranquilityCove, N LunkersLair | 10 | 12 basculegion to TranquilityCove; 12 basculegion to LunkersLair |
| TranquilityCove | 84 x 52 | a rock bent like a C with calm water inside; open water with eight green isles in a loose ring | W GinkgoLanding, S BathersLagoon, S BeachsideCamp, E SandsReach, W CastawayShore, N VeilstoneArches, E LunkersLair | 12 | 12 basculegion to CastawayShore; 12 basculegion to VeilstoneArches; 12 basculegion to LunkersLair |
| CastawayShore | 44 x 32 | shingle that rattles, and the ribs of old boats; a strip of stones with teeth of rock along the water | S GinkgoLanding, N VeilstoneCape, E TranquilityCove, door TidalPassage | 10 | - |
| WindbreakStand | 40 x 60 | a belt of trees so tall that the wind is only a sound; a long plain with a comb of trees, a high knoll in its NE | S CoastlandsCamp, E VeilstoneCape, N SpringPath, W AncientRetreat, a cliff inside | 10 | 24 `avalugg` to AncientRetreat |
| VeilstoneCape | 88 x 30 | the sea on both sides at once, far below; a ridge that winds and narrows towards the E | S CastawayShore, W WindbreakStand, E VeilstoneArches | 10 | - |
| VeilstoneArches | 84 x 38 | two pale arches one behind the other, and a grave before them; the end of the ridge, then two arches, then rocks in the water | W VeilstoneCape, S TranquilityCove, E LunkersLair | 10 | 12 basculegion to LunkersLair |
| IslespyShore | 64 x 24 | an EMPOLEON who counts the isles; a thin sickle of sand under a cliff | W SpringPath, E SeagrassHaven, door TidalPassage | 10 | 12 basculegion to SeagrassHaven |
| SpringPath | 40 x 44 | a hill like a cup with a spring in it; a path that winds round a crater and looks in twice | S WindbreakStand, E IslespyShore, door TurnbackCave | 10 | 40 `volo` to turnback-mouth |
| SeagrassHaven | 108 x 40 | weed so thick that the shallows are green; four large flat isles in a row, a cliff along the S | E LunkersLair, W IslespyShore, N FirespitIsland, door SeasideHollow | 12 | 24 `avalugg` to hollow-mouth; 12 basculegion to FirespitIsland |
| LunkersLair | 52 x 58 | a patch of sea that is almost black; deep water round one long isle | S SandsReach, W TranquilityCove, W VeilstoneArches, W SeagrassHaven | 12 | 12 basculegion to SeagrassHaven |
| FirespitIsland | 56 x 46 | a thin black volcano that is seen from every shore; a cone with one path round it against the clock | N MoltenArena, S SeagrassHaven | 12 | 13 `misfortunes` to MoltenArena |
| MoltenArena | 40 x 32 | three black slabs afloat in lava; a floor like a clover leaf in a round lake of fire | S FirespitIsland, door LavaDomeSanctum | 13 | 35 `lakes2` to dome-mouth |
| CoastlandsCamp_Tent | 9 x 8 | a chart of the bay on the wall, half of it still white | door CoastlandsCamp | 9 | - |
| BeachsideCamp_Tent | 9 x 8 | sand on the floor, whatever one does | door BeachsideCamp | 10 | - |
| TidalPassage | 46 x 16 | a tunnel right under the ridge, with the sea heard at both ends | door CastawayShore, door IslespyShore | 10 | - |
| SeasideHollow | 22 x 22 | a bare round room of the sea with a light under the water | door SeagrassHaven | 24 | - |
| TurnbackCave | 30 x 24 | pillars in the fog, and a shadow with six legs | door SpringPath | 40 | - |
| LavaDomeSanctum | 32 x 26 | lumps of cool mud along the wall, one for each dodge | door MoltenArena | 35 | - |

### ANCIENT RETREAT

2 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| AncientRetreat | 30 x 26 | one round house in a garden that nobody has ever drawn on a map; a green room between hills, a stream across it | E WindbreakStand, door AncientRetreat_CogitasHouse | 24 | - |
| AncientRetreat_CogitasHouse | 13 x 12 | a tea table for two, and a lattice hung with things older than HISUI | door AncientRetreat | 24 | - |

### CORONET HIGHLANDS

26 maps, 20 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| HeavenwardLookout | 38 x 40 | the great peak and the rift over it, between two falls; a climb between boulders in the S, a balcony of grass in the W, a gorge along the N | S MirelandsRiverValley, E HighlandsCamp, N LonelySpring, door WaywardCave | 14 | 15 `adaman` to lower-mouth; 17 sneasler to LonelySpring |
| HighlandsCamp | 36 x 24 | two tents in a crack of the mountain, roped to the rock; a shelf that ends in a crevice, rock over it on three sides | W HeavenwardLookout, door HighlandsCamp_Tent | 14 | - |
| WaywardWood | 46 x 36 | a long narrow lake in a wood at the bottom of a bowl; a bowl of trees with a lane up its N side | N AncientQuarry, W FabledSpring, door WaywardCave | 15 | 16 `melli1` to AncientQuarry; 17 sneasler to FabledSpring |
| AncientQuarry | 56 x 37 | orange steps cut by someone very large, with the last block still half in the wall; a square pit with ledges like shelves, a step in the S and a ramp in the N | S WaywardWood, N SonorousPath | 16 | - |
| SonorousPath | 44 x 30 | the rock hums when the wind blows; a broad crossroads under a cliff, a hill in the NE | S AncientQuarry, N ClamberclawCliffs, E LonelySpring, W CelesticaTrail | 16 | 17 `sneasler` to ClamberclawCliffs |
| LonelySpring | 28 x 34 | a pond like a fishing hook in a green bowl; a small plain with a tall cliff behind it and one gap into a bowl | W SonorousPath, S HeavenwardLookout, door LonelySpring_Tent, a cliff inside | 16 | - |
| ClamberclawCliffs | 48 x 48 | cliff on cliff on cliff, and the far sea from the ledge between two trees; three shelves one above the other, tied by ramps at opposite ends | S SonorousPath, W CelesticaRuins, S CelesticaTrail | 17 | - |
| CelesticaRuins | 48 x 34 | the legs of a statue whose body nobody has found; two halves on two heights with a low wall between | E ClamberclawCliffs, W SacredPlaza, S PrimevalGrotto | 17 | - |
| CelesticaTrail | 48 x 30 | a needle of rock in the middle of a deep road; a gorge with three bends and blind ends | E SonorousPath, N ClamberclawCliffs, W BolderollRavine, N PrimevalGrotto | 16 | 17 sneasler to PrimevalGrotto |
| PrimevalGrotto | 60 x 30 | a ring of broken pillars and two doors in one cliff; a long valley round a hill, a lake in its W end | S CelesticaTrail, N CelesticaRuins, N SacredPlaza, S BolderollRavine, door PrimevalGrotto_Cave | 17 | 31 `kamado` to south-door; 31 `kamado` to west-door; 17 sneasler to CelesticaRuins; 17 sneasler to SacredPlaza |
| SacredPlaza | 52 x 40 | a square for a thousand people, and nobody on it; three squares one above the other, turned a little against each other | E CelesticaRuins, W MoonviewArena, S StonetoothRows, N CloudcapPass, S PrimevalGrotto, door SacredPlaza_Tent | 17 | 18 `melli2` to MoonviewArena |
| MoonviewArena | 26 x 28 | a disc of stone over the edge of the mountain, sky under it; a round hollow with a ring of pillars, the stair coming in at its NE | E SacredPlaza | 18 | - |
| StonetoothRows | 36 x 30 | short stones in rows, like teeth; a slope of terraces with one path winding up | N SacredPlaza, S BolderollRavine | 17 | - |
| BolderollRavine | 48 x 57 | a stone bridge high over a loud river; four deep cuts with round ends, side by side like fingers | E CelesticaTrail, S FabledSpring, N StonetoothRows, N PrimevalGrotto | 16 | 17 sneasler to StonetoothRows; 17 sneasler to PrimevalGrotto |
| FabledSpring | 48 x 48 | a still pool where CLEFAIRY dance under the full moon; two wooded halves with a pool between them that runs out in the S | S HorseshoePlains, N BolderollRavine, E WaywardWood | 16 | - |
| CloudcapPass | 44 x 40 | the first snow, and a cloud that sits in the gap above it; a slope that narrows into a cleft in the NW, a bay in the NE | S SacredPlaza, N SnowfieldsCamp, door StonePortal | 17 | 29 `redchain` to portal-mouth; 19 `electrode` to SnowfieldsCamp |
| PeakPath | 36 x 27 | one path along the edge of the sky, all of HISUI on both sides; a straight way that widens twice | N TempleOfSinnoh, door StonePortal | 30 | - |
| TempleOfSinnoh | 46 x 24 | ten statues in two rows, looking at you; a broad stair and the near half of a great floor | S PeakPath, N TempleOfSinnoh_FarEnd | 30 | 32 `charm` to TempleOfSinnoh_FarEnd |
| TempleOfSinnoh_FarEnd | 46 x 24 | a golden wheel in the floor, right under the rift; the far half of the floor, a round apse at its end | S TempleOfSinnoh, door HallOfOrigin | 32 | 40 `volo` to light-stair |
| HallOfOrigin | 32 x 40 | a plate of light with nothing round it but black; one perfect round plate | door TempleOfSinnoh_FarEnd | 40 | - |
| WaywardCave | 75 x 40 | dark, and a torch wherever INGO went before you; a maze on one level, wide rooms at both ends, blind arms | door HeavenwardLookout, door WaywardWood | 15 | - |
| PrimevalGrotto_Cave | 34 x 24 | a red vein in the rock, and two skulls as large as a cart; two rooms with a bend between | door PrimevalGrotto | 31 | - |
| StonePortal | 30 x 60 | great POKéMON drawn on both walls, all of them looking up; one straight passage that rises, with a hall half-way | door PeakPath, door CloudcapPass | 29 | 30 `beni` to upper-mouth |
| HighlandsCamp_Tent | 9 x 8 | ropes and iron hooks on every pole | door HighlandsCamp | 14 | - |
| LonelySpring_Tent | 9 x 8 | a jar of spring water beside each cot | door LonelySpring | 16 | - |
| SacredPlaza_Tent | 9 x 8 | a soldier's letter, begun and not ended | door SacredPlaza | 17 | - |

### ALABASTER ICELANDS

37 maps, 17 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| SnowfieldsCamp | 44 x 36 | tents hung with furs, and orange lamps in the white; a cutting full of snow that opens into a square with a ledge in the W | S CloudcapPass, N WhiteoutValley, door SnowfieldsCamp_Tent | 19 | 21 `gaeric` to WhiteoutValley |
| WhiteoutValley | 40 x 32 | firs with so much snow on them that they lean; a narrow mouth, a valley with two side pockets | S SnowfieldsCamp, N BonechillWastes, door CrevassePassage | 21 | - |
| BonechillWastes | 66 x 48 | a white plain with slabs of ice like ramps to nowhere, and a tower of ice behind it; one wide plain with a round pit at each end | S WhiteoutValley, W ArenasApproach, N AvaluggsLegacy, door CrevassePassage, door HibernalCave, door IcepeakCavern | 21 | - |
| IceboundFalls | 34 x 44 | a waterfall that stopped in the middle of falling; a hook: down the W side, round the foot of the fall | N ArenasApproach, door HibernalCave | 21 | - |
| ArenasApproach | 56 x 36 | a long quiet valley of firs, with footprints far too big; a zigzag in the E, one slow curve in the W | E BonechillWastes, S IceboundFalls, S AvalancheSlopes, N IcepeakCamp, door IcepeakCavern_Approach | 21 | - |
| AvalancheSlopes | 44 x 42 | trees split like splinters, all pointing down the hill; sharp zigzags with a flat place at each bend, a round hill alone | N ArenasApproach, door IceColumnChamber | 21 | - |
| IcepeakCamp | 36 x 28 | the last fire before the ice; a shelf with a stair behind it | S ArenasApproach, N IcepeakArena, door IcepeakCamp_Tent | 21 | 23 `ice` to IcepeakArena |
| IcepeakArena | 32 x 32 | a bowl of ice, and in it something you take for a hill; a round bowl with an altar on its lip | S IcepeakCamp, E SnowfallHotSpring | 23 | 24 `avalugg` to SnowfallHotSpring |
| SnowfallHotSpring | 30 x 30 | snow falling into steam; a small round valley round a pool | W IcepeakArena, E GlacierTerrace | 21 | 17 sneasler to GlacierTerrace |
| GlacierTerrace | 36 x 62 | a stair for giants, each step of ice as broad as a field; five broad steps going up from S to N | E AvaluggsLegacy, W SnowfallHotSpring, N LakeAcuity, door IcepeakCavern_High, door SecretHollow | 21 | 33 `crown` to hollow-mouth; 17 sneasler to LakeAcuity |
| AvaluggsLegacy | 48 x 62 | a block of ice as high as a mountain, its top cut flat; a road all round one enormous block | S BonechillWastes, W GlacierTerrace, N LakeAcuity, E PearlSettlement, door AvaluggsLegacy_Top | 21 | 22 `braviary` to perch; 12 basculegion to LakeAcuity |
| AvaluggsLegacy_Top | 28 x 24 | ice that has never melted, and the whole white land under you; a flat table with cracks, open on all sides | door AvaluggsLegacy | 22 | - |
| LakeAcuity | 60 x 48 | a lake like a keyhole, half of it ice; a path round a circle and a long slot | S AvaluggsLegacy, E SnowpointTemple, S GlacierTerrace, door AcuityShoreCave, door AcuityCavern | 21 | 27 `valor` to cavern-mouth |
| SnowpointTemple | 50 x 32 | a dark front with no windows, at the end of the land; a shelf along a temple, a strip round its corner | W LakeAcuity, S PearlSettlement, door SnowpointTemple_Hall | 21 | - |
| PearlSettlement | 45 x 56 | four terraces of round homes with pink banners, and steam at the top; four terraces like stairs with one road winding through | W AvaluggsLegacy, E HeartsCrag, N SnowpointTemple, door PearlSettlement_IridasHome, door PearlSettlement_TerraceHome, door PearlSettlement_UpperHome | 21 | 17 sneasler to SnowpointTemple |
| HeartsCrag | 48 x 46 | a round rock between two thin falls, like a heart; a wooded horseshoe round a lake | W PearlSettlement | 21 | - |
| CrevassePassage | 40 x 30 | a crack of sky over a hall full of ore; a curve to the W round one large room | door WhiteoutValley, door BonechillWastes | 21 | - |
| HibernalCave | 26 x 20 | a wall of old pictures: people and POKéMON round one fire; a short bend | door BonechillWastes, door IceboundFalls | 21 | - |
| IcepeakCavern | 75 x 30 | a hub with four columns of ice, and light falling through two pits; a hub with a room at each end and one in the N | door BonechillWastes | 21 | - |
| IcepeakCavern_Approach | 30 x 22 | snow blown in through the mouth, and a warm breath from the back | door ArenasApproach | 21 | - |
| IcepeakCavern_High | 22 x 18 | a window of clear ice with the plain far below | door GlacierTerrace | 21 | - |
| SecretHollow | 16 x 14 | a room so small that whoever lives here heard you long ago | door GlacierTerrace | 33 | - |
| IceColumnChamber | 34 x 28 | two huge columns, and behind them a woman's shape that is not a woman | door AvalancheSlopes | 21 | - |
| AcuityShoreCave | 16 x 12 | broken rocks at the door and one green light at the back | door LakeAcuity | 21 | - |
| AcuityCavern | 24 x 22 | pillars that stand on their heads in the still water | door LakeAcuity | 27 | - |
| SnowfieldsCamp_Tent | 9 x 8 | three furs on each cot | door SnowfieldsCamp | 19 | - |
| IcepeakCamp_Tent | 9 x 8 | a pot of balm on the chest, frozen hard | door IcepeakCamp | 21 | - |
| PearlSettlement_IridasHome | 15 x 12 | a floor of white furs, and a lamp that shines through a shell | door PearlSettlement | 21 | - |
| PearlSettlement_TerraceHome | 11 x 10 | snow shoes in five sizes at the door | door PearlSettlement | 21 | - |
| PearlSettlement_UpperHome | 11 x 10 | drying herbs, and the smell of the hot spring | door PearlSettlement | 21 | - |
| SnowpointTemple_Hall | 30 x 24 | two rows of statues that face each other, and one in the middle that faces you | door SnowpointTemple_1F, door SnowpointTemple_Cellar, door SnowpointTemple | 21 | - |
| SnowpointTemple_1F | 30 x 22 | a door with three signs, and among many still statues three that turn | door SnowpointTemple_2F, door SnowpointTemple_Hall | 21 | - |
| SnowpointTemple_2F | 30 x 22 | a door with five signs, and a floor of frost one slides on [ours] | door SnowpointTemple_3F, door SnowpointTemple_1F | 21 | - |
| SnowpointTemple_3F | 30 x 30 | a door with six signs, and behind it a passage in zigzag with someone round every corner | door SnowpointTemple_Roof, door SnowpointTemple_2F | 21 | - |
| SnowpointTemple_Roof | 24 x 18 | a nest of whole trees under the open sky; a square floor with one broken corner | door SnowpointTemple_3F | 21 | - |
| SnowpointTemple_Cellar | 15 x 30 | a wall with three hollows, each as big as a plate | door SnowpointTemple_Chamber, door SnowpointTemple_Hall | 21 | 37 `cresselia` to end-wall |
| SnowpointTemple_Chamber | 24 x 18 | seven stones on its body, and none of them lit | door SnowpointTemple_Cellar | 37 | - |

### Choices that are the owner's

The owner agreed to all of them on 2026-12-31, and to drawing all 148 maps. FLOARO GARDENS bare, then in bloom, and WAYWARD CAVE lit by torches were asked for by name.

| What | What stands now |
|---|---|
| the welcome sign | by the front gate in the E, not by the seaside gate |
| your quarters | one screen with half a wall, not two rooms |
| OREBURROW TUNNEL | one map with a bend at each end and a wide hall between |
| the KEYSTONE of the SHROUDED RUINS | E of the temple |
| the second eating house | a front only |
| the way to the beach | one road, by the seaside gate and the PRACTICE FIELD; the training hall has no back way |
| FLOARO GARDENS | dry until MEDI's request, then in bloom: one map in two states |
| SLUDGE MOUND | a ring of mud with a rim, not a hill |
| DRONING MEADOW | the maze of shelves in the N, the meadow round the pond in the S |
| the ford between ASPIRATION HILL and SANDGEM FLATS | deep water, so that nobody wades round BASCULEGION |
| WORN BRIDGE | one span is whole; from the broken one a jump down to a ledge on the same map, with steps back up |
| the shops of the village | S of the main street with their doors on a quay lane by the river [ours]: a door of this engine is entered from the S |
| the seaside gate | straight S of GALAXY HALL and the middle bridge |
| the two landings of the long stair to LILLIGANT | the notes know one, with the altar; the lower one, where the two guards of the DIAMOND CLAN stand, is ours |
| the E river between BOLDEROLL SLOPE and DRONING MEADOW | no way through [ours]: its banks are sheer and boulders lie in it |
| the MIRELANDS RIVER VALLEY | name and map are ours: the notes have the camp, the river and the gate, and no name for the ground they stand on |
| small furniture | model village, sand glass, wooden BIDOOF weight, folded paper, carved antlers, cart: ours, one line each in the entries |
| the arm of the river in the FIELDLANDS | deep all along, one rope bridge; so the slopes S of it are shut until step 2 and can be swum to from step 12 |
| the hive hollow | a small map of its own behind a door of wax |
| camp tents | one is entered at each camp, all on one plan |
| the shops after the frenzy at MOONVIEW ARENA | a change of looks only, no second maps |
| a night's rest with the DIAMOND CLAN | ADAMAN's home lets you rest, there is no inn |
| the SUPPLY CORPS | in the basement of GALAXY HALL |
| the MILKIWA RIVER at the stockade | a water gate that never opens [ours]: otherwise the river were a second way out of the village |
| the outflow of the lake at OBSIDIAN FALLS | rapids nobody swims [ours]: the notes give no road there |
| the lakes | in the order VERITY, VALOR, ACUITY |
| wild ones where the notes name none | common ones of the same land, marked [ours], since no map one can catch on may be empty |
| where the wisps stand | the notes give only 7, 20 and 20 for the three lands; the spread over the maps is ours |
| HIDEAWAY BAY and the lagoon | a low ridge with one way over it, as the story has it; some pages speak of a sheer cliff |
| the TOMBOLO | three islets in a row, on the same map as BEACHSIDE CAMP |
| WINDBREAK STAND | a walkable plain, only its highest knoll needs SNEASLER |
| the two roads out of the camp on the coast | IRIDA holds the N one, a guard of hers the E one [ours]; both leave with step 10 |
| the S gate of the COASTLANDS | S of the camp [ours]; the notes only say that one comes from the MIRELANDS |
| HIGHLANDS CAMP and HEAVENWARD LOOKOUT | two maps [ours]: camp in the E, balcony with bridge and cave mouth in the W |
| the way from CLAMBERCLAW CLIFFS to CELESTICA TRAIL | two ledges to jump down, never up |
| the fall between PRIMEVAL GROTTO and BOLDEROLL RAVINE | it ends on boulders [ours], so nobody swims from the ravine to the lake |
| the river from the MIRELANDS into the HIGHLANDS | closed by fallen rock at the border [ours]; only the path has a gate |
| the guests before the camps stand | SUMMIT CAMP from step 29, the camps of requests 31, 46, 65 and 78 after those: BRAVIARY lands there from then on |
| the ANCIENT QUARRY and DEADWOOD HAUNT | each has a sheet of its own for one map: orange clay, and grey sand with dead wood, are the colours of nothing else here. To save one, the quarry could lie on the grey stone of the crags |
| lasting homes for the kinds the game keeps to rifts, crowds or evolving | as in section 13b of the notes; each map says which |
| SEASIDE HOLLOW | E of the TIDAL PASSAGE [ours; one source has it W], its mouth on the water in the N cliff of the cape, shut by weed until step 24 [ours] |
| ANCIENT RETREAT | one garden and one house; the landing mark works after the first visit |
| the top of the ANCIENT QUARRY | ledges of the one map, no map of its own |
| WAYWARD WOOD | the pit lies N of it, through one stair; some pages have it SW |
| LONELY SPRING | on one map with MOUNTAIN CAMP; its fall ends on bare rock, so no water leads round step 15 |
| STONETOOTH ROWS | terraces with one winding path, no maze |
| MOONVIEW ARENA | a map of its own at the head of a stair, no part of the plaza |
| FABLED SPRING | reached by land from the RAVINE, by water from HORSESHOE PLAINS, by cliff from the WOOD |
| the way to the TEMPLE | one path along the ridge with two widenings, a map of its own [ours] |
| the TEMPLE OF SINNOH | two maps, the near and the far half, each in two states: whole, then broken like our SPEAR PILLAR |
| the HALL OF ORIGIN | a plate of light 32 x 40, reached only by the stair of light |
| BONECHILL WASTES | two pits lead into one cavern of one floor |
| AVALUGG'S LEGACY | the road round the block is one map, its flat top another, reached only on BRAVIARY |
| HEART'S CRAG | E of the settlement, by its third terrace, a dead end |
| SECRET HOLLOW | its mouth in the E rock of GLACIER TERRACE; other pages have it at the lake or N of ICEPEAK CAMP |
| the shore cave at LAKE ACUITY | a room of its own behind breakable rocks; it may be the same cave as SECRET HOLLOW in the source |
| the glazed rock at ICEPEAK ARENA | falls with step 24 and is only a short cut: the hot spring can be reached before, over GLACIER TERRACE with SNEASLER |
| the floors of SNOWPOINT TEMPLE | three floors of doors, one map each, and the roof; one short zigzag before the roof; the sliding frost and the hole are ours |
| PEARL SETTLEMENT | four terraces and seven homes, three of them entered; four homes are fronts |
| dark in WAYWARD CAVE | torches show the short way, FLASH helps and is never needed |

### Left out

| What | Why |
|---|---|
| the second eating house | a front on the main street, its door is shut |
| the hut on the beach | nobody enters it in the notes |
| the other fronts of the knot of four homes | nobody to meet there; the homes with somebody in them are entered |
| four of the seven homes of the DIAMOND CLAN | fronts; ADAMAN's and two more are entered |
| the second tent at each camp | one tent of each camp is entered, the other stands closed |
| ISCAN's hut | a front; he comes out when one knocks, and the notes never go in |
| four of the seven homes of the PEARL CLAN | fronts; IRIDA's and two more are entered |
| the third way into WAYWARD CAVE from the water | the lower mouth is the choke of step 15, and a way in by water from step 12 on would go round it |
| the long wall between SONOROUS PATH and WAYWARD WOOD | no hole in it: the pit is the only way N |
<!-- 1c: end -->

---

## 2. Jubilife Village

The only village of its kind: a frontier town two years old, built by the GALAXY EXPEDITION TEAM on the west coast, a
little north of a sheltered beach. Wood, packed earth, blue cloth.

### Shape
- Joins: **east gate** to the Obsidian Fieldlands; **south gate** to Prelude Beach; **west bridge and yard** to the Training
  Grounds. Hills all round, sea to the south-west.
- Suggest **5 screens wide x 6 tall** for the village, one map, then Prelude Beach as its own map of 4 x 4 joined to the
  south.
- A **river** runs straight across from west to east, two or three tiles wide, a third of the way down. **Three bridges**
  cross it: one far west (to the farm), one in the middle (the main street) and one to the east (the houses).
- **North bank**, west to east: the Training Grounds (a walled yard of bare earth with a hall at its back); then GALAXY
  HALL, by far the biggest building, with a wide earth square before it; two smaller buildings beside the hall; and a
  street of shops, seven of them in a row, standing with their backs to the river. Two water mills or sheds sit on the bank.
  The street ends at the **east gate**: a tall wooden wall with a watch tower and a guard, and beyond it a road to the
  north-east.
- **South bank**: a main street runs from the middle bridge straight south to the **south gate**. Houses stand two deep on
  its west and three deep on its east. The big brown **farm** field lies to the west with its sheds. In the south-east there is a
  pasture with a pond and a stream (the POKéMON pastures).
- Beyond the south gate the path winds south between hills, past a clearing with a pond and some rocks, then turns west to
  the beach.

```
  [Training Grounds]     [  GALAXY HALL  ] [shed][photo]     | E
        yard ........ square ............ shops x7 ......... | gate -> Fieldlands
  ~~~~~~~=~~~~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~=~~~~~~~~~~~~~~~~~~ river (= bridge)
  [ FARM field ]   houses | main | houses houses
  [            ]   houses |street| houses houses    [ pastures ]
                          |  S gate |               [  pond    ]
                               \
        sea ~~ [Prelude Beach] ---- clearing, pond, rocks
```

### Ground, colours, sounds
Packed yellow-brown earth streets; plank houses with steep blue-grey roofs; a few plots of vegetables; blue banners with
the team's mark; standing lamps lit at night; logs, crates, racks of fish and drying roots. GALAXY HALL is the odd one out:
brick and pale stone, copper-green roof, three storeys, with big double doors. Before it an open square where carts stand.
The sky in the east shows the rift, a purple tear over the mountain, until the story closes it. When the story reaches
"Disaster Looming" the sky turns red over all of Hisui (suggest a red weather tint until mission 18).

### Buildings, what is inside, who is there
| Building | Where | Inside | People |
|---|---|---|---|
| GALAXY HALL, ground floor | north bank, middle | An entry hall. Straight across from the main door: the **SURVEY CORPS** office, with the captain's desk. To its left: LAVENTON's office and laboratory (blackboard, the board of requests). To its right: the **MEDICAL CORPS** ward. The stairs, with BAGIN beside them | CAPTAIN CYLLENE and her ABRA; PROFESSOR LAVENTON; REI or AKARI; PESSELLE, captain of the MEDICAL CORPS, with ANISE, CEA, FUJIE, PANA and TOMMA; BAGIN |
| GALAXY HALL, middle floor | up the stairs | Three offices: the **CONSTRUCTION CORPS**, the **SECURITY CORPS**, the **AGRICULTURE CORPS**. An UMBREON is about here (request 52) | SANQUA (captain, CONSTRUCTION), ZISU (captain, SECURITY), COLZA (AGRICULTURE); a guard at the stairs |
| GALAXY HALL, top floor | up the middle stairs | COMMANDER KAMADO's office, one long room (its furniture: unsure; suggest a desk, armour on a stand, windows to the mountain) | KAMADO |
| GALAXY HALL, basement | down | The **SUPPLY CORPS**: stores and shelves (one page disagrees about the floor) | TAO HUA, captain |
| Your quarters | near GALAXY HALL: leaving the hall, turn left, the first small house (its exact plot: unsure) | One room: hearth, a bed at the back, a mirror at the back right, a chest (one RARE CANDY in it); later, photographs on the wall | you |
| General store | shop row | Counter open to the street | CHOY, with a helper |
| Craftworks | shop row; on your right as you leave GALAXY HALL | An open workshop with a work bench you may use | ANVIN |
| Clothier | shop row; on your left as you leave the hall | Racks of robes | ANTHE |
| Hairdresser | shop row | One chair and a mirror | EDITH; from mission 9 on, AREZU |
| Photography studio | by the hall's east side | A camera on legs, painted backdrops | DAGERO |
| Trading Post | by the hall | Lost satchels handed in; goods for merit points | SIMONA |
| Pastures | south-east | Your resting POKéMON, in fenced fields; more pastures are added as you go | MARIE, with others of her corps |
| Farm | south bank, west | Four big plots; a store hut | COLZA (head), MILLER, KIT |
| Training Grounds | north-west | Yard with a ring marked in the earth; a hall | ZISU, head of SECURITY |
| The Wallflower | from the bridge, turn left towards GALAXY HALL and round the corner | An open-air eating house with benches: the team's place for potato mochi | BENI, its cook |
| Ginkgo Guild carts | at the hall's front square and by the gate | Two hand carts with cloth roofs | GINTER, TULI, sometimes VOLO |
| Folk shrine | the square's edge (unsure) | A small charm stand | the Charm Lady, LUCILLE |
| Houses | south bank | One room each: hearth, mats, jars | villagers; many hand out requests |

**Also named on the game's own map of the village** (a checker's list; the exact plots are unsure):
- Quarters: one house each for the SURVEY, SECURITY, AGRICULTURE, SUPPLY, CONSTRUCTION and MEDICAL CORPS, and one for your rival (REI or AKARI).
- A **farmhouse** by the fields, BONN's **candy stand**, the **village square**, the **front gate** (east, to the Fieldlands), the **seaside gate** (south,
  to Prelude Beach), a work bench, plain homes, empty plots and houses still being built. The hut on Prelude Beach has a name of its own too.
- The **practice field** lies outside the wall: throwing at targets (request 26).
- The studio, general store, hairdresser and clothier each have a second, better building later in the story. Suggest: swap them after ARCANINE.
- Two more names turn up in the game's list, a kitchen and some fields; whether a player ever sees them is unsure, so leave them out.
- **More people** (names only; where each stands is unsure): KEW, ICHIKA, KIP, NACCAL, TAEKO, SUMI, MEIBI, TAKI, TARUSH, SACHI, RIHACHI, SOYO, WAKA, SUE,
  CANALA, APELLA, DUNA, BUCK, CONLAN (WARD's son), MITTIE, CHIYO, SHIZU, BANKEI, PERRI, OSCAR, YUI, NAWAKI, YOSHIMI.

### Shops and stock
**General store (CHOY).** Stock grows as he asks for help (requests 23, 43, 61, 71).
| When | Goods (price) |
|---|---|
| From the start | POKé BALL 100, POTION 200, REVIVE 700, CAKE-LURE BASE 100 |
| After request 23 | HEAVY BALL 120, FEATHER BALL 140, SUPER POTION 400, SMOKE BOMB 400, MUSHROOM CAKE 400, HONEY CAKE 400 |
| After request 43 | GREAT BALL 300, HYPER POTION 800, FULL HEAL 600, STEALTH SPRAY 800, SCATTER BANG 500, GRAIN CAKE 400 |
| After request 61 | LEADEN BALL 320, WING BALL 340, MAX POTION 2000, BEAN CAKE 400 |
| After request 71 | ULTRA BALL 600, FULL RESTORE 2500, MAX REVIVE 3000, STICKY GLOB 800, SALT CAKE 400 |

**Craftworks (ANVIN)**: ores, apricorns, wood and the recipes; his list grows after the first four nobles are calmed.
**Farm (COLZA)**: you pay for a sowing and take the harvest later: from 500 (berries, apricorns) to 20,000 (mints, rare
mushrooms). **Hairdresser**: any cut or colour, 500. **Candy seller (BONN)**: EXP. CANDY S 1,600, M 6,000, L 18,000, XL
50,000. **BAGIN**, in GALAXY HALL's lobby, sells room in your satchel, 39 times, 100 the first time and 1,000,000 the last.
**Training Grounds (ZISU)**: teaches moves, 200 to 4,000 each; also fights. **Trading Post (SIMONA)**, in merit points:
POKé BALL 10, OVAL STONE 400, the evolution stones and items 1,000 to 1,400. **GINTER**: sets of goods, evolution items
at 2,000 to 10,000, ROTOM's household machines at 20,000 and rising to 100,000. **TULI**: berries and plants.

### Battles in the village
See section 10 for the teams. VOLO (the gate, first fight); REI or AKARI (four times); ADAMAN (before GALAXY HALL); KAMADO
(Prelude Beach); and after the story, at the Training Grounds, almost everyone.

### Lying about and hidden
Three UNOWN (H and W and the question mark), one of them on GALAXY HALL's roof (unsure which). Seven purple wisps for
SPIRITOMB, one of them on Prelude Beach. The RARE CANDY in your chest. DRIFLOON on Prelude Beach at dusk (request 7).

### Prelude Beach
- Joins the village's south path (its north-east corner); sea on the west and south.
- Suggest **4 x 4 screens**. A half moon of pale sand open to the south-west, a long wooden **pier** going west with a boat
  tied to it, a small hut, crates; grey cliffs north and south. Grass and a clearing with a pond behind.
- LAVENTON finds you here. The ceremony with fire at the end of each part of the story, and the feast, are in the village.
  KAMADO waits on the pier for his last match (mission 25). New settlers land here from ships (mission 9).
- A second way in: a trail runs west from the Training Grounds' practice field down to the sand.
- **The captain** of the S.S. ANNE stands at the land end of the pier, from your first day to the last (in the cast-out days at Ginkgo Landing: section 1b): talk to him to sail back to KANTO. The ship herself lies
  far out, a dark shape on the horizon: she is too big for this shore, and nobody here builds her a harbour.
- DRIFLOON plays with a child by the hut in the evening (request 7).

---

## 3. Obsidian Fieldlands

The first area, green and mild: SINNOH's south-west, from what will be ETERNA to SANDGEM. Rolling grass, birches and oaks, a wide
blue river with many arms, one high pale plateau in the middle, Lake Verity in the west and the sea to the south.

- **Weather** (chance): sunny 60, cloudy 15, rain 15, harsh sun 4, fog 3, thunder rain 3.
- **Colours**: spring green low down; yellow-orange on the middle slopes; cream rock on the heights; white birch trunks;
  pink and yellow flower patches in the north-west.
- **Levels in the game**: 2 to 6 by the gate, 9 to 18 in the middle, 26 to 36 on the island, 60 to 70 for the oldest alphas.

### The shape
Worked out by us from the game's own area map: 64 letters across, 32 down, so one letter is about 1.6 by 3 per cent (3 x 4 of our tiles).
It is coarse: good for shapes, not for single trees.
`~` water, `t` trees, `#` steep (many height lines), `^` pale high ground, `:` middle, `.` low.

```
..^^^^^^^^^^^^A:^^^^^^^^^^^^^^^^^^^^^:::B~:::^^^^^^^^^^^^^^^^^..
^^^^^^^^^^^^^^:#:^^^^^^^^^^^^^^^:::^::::.~~.::^^^^^^^^^^^^^^^^^^
^^^^^^^^^^^^^^^^####^^^^^##::::....#.........~~.:########^#^^^^^
^^^^^^###:##^^^^#^^##D^^^#:::::....~........#.~.tttt.t.##:#.::^^
^^^^^^#:ttt:##^^:#^^#:^tt:::::t:..t...t...ttt.~~~...tttH...~~.C:
^^^^^##:ttFt:^^::::^^^^:tt::.tt:.tt....G......tt..~..tt#::#.~:^^
^^^#^##:tt::t::::::t:::::Ett....t....t.t..t....tt..~ttt#^^^^^^^^
^^^^^^^##:t:tt::::::::::t:...ttt....t.tt...~~...t.~~tt.:^^^#^^^^
^^^^^^^#^^::##:...:::::::tt.....~~~~..t..~...~~...~~:::.:#.#:^^^
^^^^^^#^^^^^^^^##.t..tt..t..tttt.........t.t:.~~..~~..~~~....:^^
^^^^^^#####^^^^^:##t.tttt~~tt.tt.t..::###.###::::I::.~~~~~...#::
^^^:::.~~~~.##^^^^#.tttt.~ttt.J...#:::^^:::^^^^t^^^:::~~~~~..#::
^^^:~~~~~~~~~.##^^^##t..~~t.:::::::::#^^tt^^^^tt^^#^:.~~~~.:.#^^
^^^.~~~~~~~~~~..^^#^#t..~..#::::#::#^^^^t^^^^#^^^^^:t~~~~t:^^^^^
^^:~~~~~tT.~~~~~.^^:#.~~....#::####:^^^^^K^^^^^^^^:.~~~~~L#^^^^^
^^:.~~~~~~~~~~~.#^^:#..~....#::^#^^^^^^^^^^^^^^^^^:.~~..t~~t^^^^
^^^:.~~~~~~~~~.:^^^::..~~....##:^^^#^^^^^^^:^^^^^^^#t~~:^#.:^N^^
^^^^:.~~~....:#^^^^#...~~~.P.::##^#^^^^^^^^::#^^^#^^:~~.:#^^^^^^
^^^^^^:#.#:^^^^^^^#....~~~~~.:::#:^##^#^#:#::^t:::::.~~~.##^^^^^
^^^^^^:#:#^#^^^^:#..tt..~~~~~...:::::###::::O^:::::.t~~~t:::^^^^
^^^^^^:#.#:^####:..t...~~~~~~~...#::::::tt:::::::::t~~~~t::t^^^^
^^^^^:##:.:...t.t..tt.~~~t.~~~....:::::tt::::.....:t~~~~.:t^^^^^
^^^##..ttt:.ttt.tt...~~~~~~~~~~...:t::t.....~~~~~~~~~..:^t^^^^^^
^^:#.t..t.tttt...~~~~~~~~~~~~~~...t:......~.~~t...:::^^^^^^^^^^^
^^^#:....Utt..~~~~~~~~~....~~~~........~~.Q...:t::::t^^t^^tt^^^^
^^^#..tt..tt.~~~............~~~~~~...~~~.....t:::::::^^^^^t^^^^^
::^:...t.t..~~......tVt......~~~~~~~~~~...#..:t:t:t#^^^^t^tt:^^^
~~:..tt.t...~~~...tt.......~~~~~~~~.....#t::#:::R:::ttt^S^#^^^^^
~~~~......~~~~~~........~~~~~~~~~.....:t::t:::t:t:^^ttt^^^^^#^^^
~~~~~~~~~~~~~~~~~~...~~~~~~~~~...::::t::::###:####^##^tt^^^##^^^
~~~~~~~~~~~~~~~~~~~~~~~~~....t:::^::^^^^^^^^^^^^^^^^^^^^^^^^^^^^
..~~~~~~~~~~~~~~~~~~~~~~....::^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..
```
A Gate from Jubilife, B North gate, C East gate, D Fieldlands Camp, E Aspiration Hill, F Floaro Gardens, G Horseshoe Plains,
H Grueling Grove, I Worn Bridge, J Deertrack Path, K Deertrack Heights, L Obsidian Falls, N Oreburrow Tunnel, O Nature's Pantry,
P Windswept Run, Q Tidewater Dam, R The Heartwood, S Grandtree Arena, T Lake Verity, U Sandgem Flats, V Ramanas Island.

### The places
| Place | Where (%) | Joins | Shape and look |
|---|---|---|---|
| Gate from Jubilife | (23, 2) | Out to Jubilife Village (its east gate); south-east Fieldlands Camp (road) | A road comes in from the north-west between two hills |
| North gate | (63, 1), the river's head | Out to the Coronet Highlands' south-west gate, by water (suggest); south Horseshoe Plains (up the river, by water) | Our own: the river comes in between high banks; no road, you go up it on the water. Until ELECTRODE is calm lightning runs over the water in the narrows and turns you back |
| East gate | (97, 14) | Out to the Crimson Mirelands' west gate (suggest); west Grueling Grove (road, suggest) | Our own: past the pond in the grove a track goes out through the hills. Shut by felled trees and a pole gate until KLEAVOR is calm |
| **Fieldlands Camp** | (34, 11) | North-west Gate from Jubilife (road); south-east Aspiration Hill (slope down) | A grassy shelf above the plains with a view over everything. Two white tents, a fire, a work bench, crates, a supply clerk, LAVENTON. Suggest 1.5 x 1 screens |
| **Aspiration Hill** | (40, 20) | North-west Fieldlands Camp (slope down); west Floaro Gardens (the only way in, a gap between hills); east Horseshoe Plains; south Deertrack Path (a guarded bridge at the hill's foot, where the river's west arm is narrowest, about (45, 29)) | One long, gentle slope down from the camp with single trees. First lessons in throwing a ball. Height 27 to 57 |
| **Floaro Gardens** | (16, 17) | East Aspiration Hill (the only way in, a gap between hills) | A round hollow ringed by trees and full of flowers of every colour, hidden from the road. SHAYMIN's place. Suggest 2 x 2. Height 36 to 64 |
| **Horseshoe Plains** | (62, 17) | West Aspiration Hill; north North gate (up the river, by water); east Grueling Grove (over the main river, by water); south Deertrack Heights (over the river's west arm, then a cliff) | Flat open meadow with **six ponds, each the shape of a horseshoe**. A small hill in the north-east has the alpha RAPIDASH. Suggest 3 x 2. Height 27 to 36 |
| **Grueling Grove** | (86, 15) | West Horseshoe Plains (over the main river, by water); east East gate (road, suggest); south-west Worn Bridge (along the east bank) | Dense woods in the north-east round a hollow with a pond and one lone tree (UNOWN E on it). Suggest 2 x 2. Height 28 to 59 |
| **Worn Bridge** | (78, 32) | North-east Grueling Grove (along the east bank); south-west Deertrack Heights; south-east Obsidian Falls (along the east bank) | A natural **arch of rock** over the river: you walk over it, and the river goes under. Height water 28, the arch 46 |
| **Deertrack Path** | (47, 37) | North Aspiration Hill (a guarded bridge at the hill's foot, where the river's west arm is narrowest, about (45, 29)); south-east Deertrack Heights (path up); south Windswept Run | Wooded slope at the plateau's foot, with trodden tracks. WARDEN MAI's tent is here, and WYRDEER. Height 28 to 54 |
| **Deertrack Heights** | (65, 45) | North Horseshoe Plains (over the river's west arm, then a cliff); north-west Deertrack Path (path up); north-east Worn Bridge; south Nature's Pantry (steep way) | The high pale table land in the middle: rock, short grass, single birches. **Heights Camp** (59, 50) is on it. Suggest 3 x 2. Height 36 to 76, mostly 62 |
| **Obsidian Falls** | (90, 44) | North-west Worn Bridge (along the east bank); south-east Oreburrow Tunnel (the cave's north mouth) | A broad fall into a lake with a small island in it; a stranger on the island plays a guessing game (red or blue shard). Alpha BLISSEY above the cave. Height lake 28, the fall's top 56 to 82 |
| **Oreburrow Tunnel** | north mouth (93, 50); inside about (97, 51); south mouth near (95, 60) | North-west Obsidian Falls (the cave's north mouth); south-west The Heartwood (the cave's south mouth, high above, then downhill) | A short straight tunnel of brown rock, 2 x 1.5 screens, wide enough for MACHOP and HAPPINY to stand about. Two mouths. Height 49 inside, 79 to 88 on the hill over its south mouth |
| **Nature's Pantry** | (70, 62) | North Deertrack Heights (steep way); west Windswept Run (round the plateau's south point); south Tidewater Dam | Warm orange slopes with berry trees and mushrooms, PARAS and PIKACHU. Height 29 to 82, mostly 48 |
| **Windswept Run** | (43, 55) | North Deertrack Path; east Nature's Pantry (round the plateau's south point); south-west Sandgem Flats (over the west channel, by water) | A narrow strip of grass on the river's bank, always with wind, and a small isle beside it. Height 28 to 70, mostly 32 |
| **Tidewater Dam** | (66, 76) | North Nature's Pantry; south-east The Heartwood (over the logs); west Ramanas Island (by water, up the river's mouth) | A huge heap of logs and sticks built by BIBAREL, half drowned, that you walk across. Under it the river goes to the sea. Height 27 to 45 |
| **The Heartwood** | (76, 86) | North-east Oreburrow Tunnel (the cave's south mouth, high above, then downhill); north-west Tidewater Dam (over the logs); east Grandtree Arena (path between two fences of posts) | A deep, old, dark wood on a slope, with pools; **Moss Rock** (a big mossy boulder: EEVEE evolves to LEAFEON by it) stands inside. Suggest 3 x 3. Height 37 to 59, the spit 28 |
| **Grandtree Arena** | (88, 86) | West The Heartwood (path between two fences of posts) | A round clearing under a tree far bigger than any other, its roots all round, rope and paper charms on it. KLEAVOR's seat. Suggest 1.5 x 1.5. Height 54 to 73 |
| **Lake Verity** | (15, 45) | South Sandgem Flats (a gap in the ring of cliffs) | A round lake in a ring of steep hills, with **Verity Cavern** on the island in the middle. Dark conifers; strong LUXRAY and GYARADOS. Suggest 3 x 3. Height water 28, ring up to 80 |
| **Sandgem Flats** | (15, 76) | North Lake Verity (a gap in the ring of cliffs); north-east Windswept Run (over the west channel, by water); east Ramanas Island (by water) | Low sandy shore with pools, reeds and a few rocks. From the mainland you reach it by water. Alpha ALAKAZAM on the hill above. Height 28 to 64, mostly 31 |
| **Ramanas Island** | (34, 83) | West Sandgem Flats (by water); east Tidewater Dam (by water, up the river's mouth) | A round wooded island in the river's mouth, with a hill in the middle; INFERNAPE, later LANDORUS. Height 28 to 36 |

### Suggested tile maps
| Map | Screens (w x h) | Takes in | Edges |
|---|---|---|---|
| Fieldlands North-west | 5 x 4 | gate, camp, Aspiration Hill, Floaro Gardens (as a hidden pocket) | N Jubilife Village (road); E Horseshoe Plains; S Deertrack (bridge) |
| Horseshoe Plains | 4 x 3 | six ponds, the river's bend | W Fieldlands North-west; E Grueling Grove (water); N the Coronet Highlands (water); S Deertrack (water, cliff) |
| Grueling Grove | 3 x 3 | woods, pond, the way to the Mirelands | W Horseshoe Plains (water); E the Crimson Mirelands (road); S Obsidian Falls (east bank) |
| Deertrack | 6 x 4 | Path, Heights, Heights Camp, Worn Bridge; two heights of cliff | N Fieldlands North-west (bridge); N Horseshoe Plains (water, cliff); E Obsidian Falls (Worn Bridge); S South bank |
| Obsidian Falls | 3 x 4 | lake, fall, isle, tunnel mouth | N Grueling Grove (east bank); W Deertrack (Worn Bridge); S Oreburrow Tunnel (cave) |
| Oreburrow Tunnel | 2 x 2 | cave | N Obsidian Falls (cave); S The Heartwood (cave) |
| Lake Verity | 4 x 4 | lake, ring of hills, island | S Sandgem and Ramanas; door to Verity Cavern |
| Sandgem and Ramanas | 6 x 4 | flats, river mouth, island | N Lake Verity; E South bank (water) |
| South bank | 4 x 3 | Nature's Pantry, Windswept Run, the Dam | N Deertrack; W Sandgem and Ramanas (water); S The Heartwood (the Dam) |
| The Heartwood | 4 x 4 | woods, Moss Rock, spit, arena path | N Oreburrow Tunnel (cave); N South bank (the Dam); E Grandtree Arena |
| Grandtree Arena | 2 x 2 | the noble | W The Heartwood |
| Verity Cavern | 1 x 1.5 | a round cave with a still pool | out to Lake Verity |

### Wild POKéMON
Numbers are the game's levels (ours will scale). "Night" means only at night. An alpha is a bigger one, 15 levels higher.
| Place | On the ground | In the air | Water | Trees / ore | Big one always there |
|---|---|---|---|---|---|
| Aspiration Hill | BIDOOF 2-4; DRIFLOON 2-4 night; also SHINX | STARLY 2-4; DRIFLOON night | - | - | - |
| Floaro Gardens | WURMPLE 2-6, SILCOON 5-7 day, CASCOON 3-5 night, PICHU 3-6, SHINX 3-6, DRIFLOON 3-8 night | BEAUTIFLY 18-22 day, DUSTOX 18-22 night | - | - | LUXIO 40 (20, 23) |
| Horseshoe Plains | BIDOOF 2-6, EEVEE 2-6 (rare), BUIZEL 2-4 by ponds, WURMPLE 2-6, PONYTA 3-6, MIME JR. 3-6, SHINX 3-6 (unsure), DRIFLOON night | STARLY 2-4 | - | - | RAPIDASH 40 (65, 10) |
| Grueling Grove | COMBEE 6-9 | BEAUTIFLY 15-18, MOTHIM 20-23; DUSTOX night | - | trees: BURMY 15-18, WORMADAM 20-23 | HERACROSS 45 (89, 14); GRAVELER 30 (95, 32), at the south end |
| Deertrack Path | KRICKETOT 6-9, MUNCHLAX 7-10 (rare), ZUBAT 7-10 night | STARLY; DRIFLOON night | - | BURMY / GEODUDE | - |
| Deertrack Heights | GEODUDE 7-12, SHINX 9-12, STANTLER 9-14, CHIMCHAR 10-13, MONFERNO 14-17; ZUBAT 7-14, GOLBAT 22-25 night; also MUNCHLAX | STARLY 10-13, STARAVIA 14-17; ZUBAT, GOLBAT night | - | BURMY 9-14 / GEODUDE 7-14 | STANTLER 42 (69, 43) |
| Worn Bridge | GEODUDE 9-12; ZUBAT 9-12 night; also BUIZEL, FLOATZEL | - | - | BURMY / GEODUDE | FLOATZEL 30 or 31 (68, 28) |
| Windswept Run | ABRA 9-12, KRICKETOT 6-9, KRICKETUNE 11-14, BUIZEL 9-12; DRIFLOON, ZUBAT, GOLBAT night | STARLY, STARAVIA | - | BURMY / GEODUDE | STARAVIA 32 (49, 59) |
| Nature's Pantry | PICHU and PIKACHU 9-12, PARAS 9-12, KRICKETOT 6-9, KRICKETUNE 10-13; ZUBAT, GOLBAT night | STARLY 9-13, STARAVIA 14-17; also STARAPTOR | - | BURMY / GEODUDE | PARASECT 30 (69, 54) |
| Tidewater Dam | BIDOOF 11-14, BIBAREL 11-18, KRICKETOT, KRICKETUNE; ZUBAT night | STARLY, STARAVIA | - | BURMY / GEODUDE | BIBAREL 16 (66, 79); KRICKETUNE 30 (55, 75) |
| Obsidian Falls | MACHOP, MACHOKE, HAPPINY, CHANSEY | GYARADOS 24-27 (over the fall) | MAGIKARP 16-19 | BURMY 11-14 | BLISSEY 62 (95, 43), high up; MAGIKARP 55 (87, 62), down the river |
| Oreburrow Tunnel | MACHOP 13-16, HAPPINY 13-16; ZUBAT night; also SHINX, LUXIO; GOLBAT night | - | - | ore: GEODUDE 13-16, GRAVELER 25-28 | GOLBAT 35 night (94, 65), outside |
| The Heartwood | PSYDUCK, BUNEARY, SCYTHER 13-16, WURMPLE 3-6, SILCOON / CASCOON 7-9; ZUBAT, GOLBAT night | BEAUTIFLY 13-16 day, DUSTOX night | - | COMBEE 13-16 / GEODUDE; also CHERUBI, CHERRIM | SCYTHER 42 (86, 94); LOPUNNY 40 (40, 97), at the end of the spit |
| Lake Verity | LUXIO 15-18, LUXRAY 30-44; DRIFBLIM 28-44 night | TOGEKISS 42-45 (very rare) | MAGIKARP 16-19, GYARADOS 53-56 | WORMADAM 20-23 | GYARADOS 60 (9, 43); SNORLAX 45 (34, 48), on the river's shore to the east |
| Sandgem Flats | MIME JR. and MR. MIME 15-18, ABRA 12-15, KADABRA 16-19, LUXIO, LUXRAY, SHELLOS 15-18, GASTRODON 30-33; DRIFBLIM night; also SNORLAX | STARAVIA; DRIFBLIM night | MAGIKARP (unsure) | WORMADAM 20-23 / GRAVELER 25-28 | ALAKAZAM 60 (12, 74) |
| Ramanas Island | SHELLOS 26-29, GASTRODON 33-36, AIPOM 24-27, CHIMCHAR 10-13, MONFERNO 32-35; DRIFLOON, DRIFBLIM night | STARLY, STARAVIA 30-33 | QWILFISH | COMBEE 17-20 / GRAVELER 33-36 | INFERNAPE 65 (33, 84) |
| Rips in time (rare, anywhere here) | EEVEE, LEAFEON, SYLVEON, TOXICROAK, URSARING, ONIX, STEELIX, LICKITUNG, LICKILICKY, HAUNTER, GENGAR, the JOHTO SNEASEL, WEAVILE |  |  |  |  |

KRICKETUNE 12 stands on the Heights once, in the story. A name after "also", in every area's table, comes from a second list that gives no levels:
suggest the levels of its neighbours.

### Lying about, hidden, people
- UNOWN: E Grueling Grove, G Obsidian Falls, I Lake Verity, S Tidewater Dam, X Grandtree Arena.
- Old verses (dug up with URSALUNA): 14 Windswept Run (west cliff), 15 Obsidian Falls (above the cave), 17 Ramanas Island
  (south-east shore), 19 Floaro Gardens (north side).
- Twenty wisps. From MAI: 5 VIVICHOKE. From IRIDA after KLEAVOR: 3 SITRUS BERRIES. Plates: MIND (from WYRDEER), INSECT
  (KLEAVOR), STONE (alpha VESPIQUEN, Grueling Grove), DRACO (after all three lake spirits). GRACIDEA from MEDI at the
  camp (request 92).
- What grows and lies there (apricorns, stardust and iron chunks nearly everywhere). Trees: ORAN on Aspiration Hill, in Floaro Gardens, the Plains, on Deertrack Path,
  Windswept Run, in Grandtree Arena and on Sandgem Flats; SITRUS in Floaro Gardens, Grandtree Arena, Oreburrow Tunnel's hill, at Lake Verity; CHERI on Deertrack Path, the Plains, in Nature's
  Pantry; NANAB in Grueling Grove, the Heartwood, on Ramanas Island; PINAP on Ramanas Island; a LEPPA tree here and there. Ore: plain tumblestone in most; sky tumblestone and
  WATER STONES at Ramanas Island, Lake Verity, Oreburrow Tunnel; FIRE STONES on Sandgem Flats, Windswept Run, in Nature's Pantry, at the Dam, in the Heartwood; THUNDER STONES in
  Grueling Grove and at Obsidian Falls. Also medicinal leeks and VIVICHOKE. No king's leaf was listed in this area.

---

## 4. Crimson Mirelands

The second area: SINNOH's south-east, a red and orange marsh with mud pools, river arms and old stone. Lake Valor stands in a ring
of cliffs in the north-east; the ground climbs in the north to a cream-coloured highland with ruins on it.

- **Weather** (chance): sunny 50, rain 25, cloudy 15, fog 5, thunder rain 5.
- **Colours**: rust-red and orange grass and low bushes; brown mud; dull blue bog water; cream rock in the highland; white
  marble where the old people built; dark green woods on the lake's west side.
- **Levels in the game**: 6 to 23 by the camp, 21 to 37 in the bogs, 27 to 40 in the south, 41 to 65 for the big ones.

### The shape
Worked out by us from the game's own area map: 64 letters across, 32 down, so one letter is about 1.6 by 3 per cent (3 x 4 of our tiles).
It is coarse: good for shapes, not for single trees.
`m` mud pools; the rest as in section 3.

```
..^^^^^^^^^^:C^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..
^^^^^^^^^^^^^~~^^^^^^^^^^^^^^^^^^^^B^^^^^^^^^^^^^^^^^^^^^^^^^^^^
^^^^^^^^^##^^~~^#^^^^^tt^t^tt^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
^^^^^^^^^^##^~~~#^^t~^ttJ^^#t^^^^^t^^^^^^^^#^^^^^^^^^#^^^^^^^^^^
^^^^^^^^^^^#^.~~#^^^ttt^tt^##^^^^^tK^^^t^^^#^###^#^^^^#^^^^^^^^^
^^^^^^^^^^^#^#~~:#^t^tt^tttt^^t^^^t^^^^^##^^#^^^#^#^###^##^#^^^^
^^^^^^^#^#^#^^#~.^#t^ttttttttt^^^^#^^^##^^^^^t^^^:^:^##^^^^^#^^^
^^^^^^^^^^#^^^^#~#^ttttIttttttt^^^^^:#:^#^^~~~~~~~~t^^#^^^^^^^^^
^^^^^^^^^^^^^^#t~~#^#tttttt^t^^^G^^^^^^^^^~~~~~~~~~~t^^##^^^^^^^
^^^^^^^^^^^^^:#tt~:#^^^ttttt^^^^^^^:^^^^#~~~~~L~~~~~tt^#^^^^^^^^
::::^^^^^^^^#::#t~.########^^^^^^#::#H:#^t~~~~~~~~~~^^^##^^^^^^^
:::::^^^^^^^#:::##.t.#######^^^^^#:::::t#:^:~~~~~~^^^^^^#^^^^^^^
:A::::########::#...~t.F:#####:t::^:tt::^^^::~:t^:^^:##^^^##^^^^
::#:#####::::##.D...~....t####::##tt:t#:##::~~:::::::#####^#^^^^
:::::::^^^:::::...E.t.~..##::.:::#####:::::~~::::::::#^^#^##^^^^
:::::^^^^^#::##:##..~..~.#...#.####m#N:::::~~:#::::::###^####^^^
::::#^^^^^##.......#...~.#.###.##mmmm.....~~~..::::::::##^^^^^^^
::::::^^::##...............#mmmmmmmmm....~~.....###S.#####^^^^^^
::::::::#:#.....~~~..~..##.mmmmmO.mmmm#m.~~.....#.#.#.#.#####^^^
:::::::::#..#...~.~.~.#..#..#m#mmmmmmmmm#.~~~....###.#..####^^^^
:::::::::#......~~P~......#....#mmmm#...#..#.~#.....#.#.####^^^^
:::::::::#.....#..........mmm#......#.#.#:#..~~..#.###..###^^^^^
:::::::#:#.......##.~.##.mmmmmm##...#.#.Q:##..~...#.T.##.###^^::
::::::::::#......#.~~~~.~~~##mm#mm######..#....~~~..###.###:::::
::::::::::#....~.......#....~~#mRmm..######.......~.##.#..::^^::
:::::::::::#........#~..t...~.mmmm...#..#.##......~.....####^^^^
::::::::::::...#...~............~...##..#.........~...#.##::::::
::::::::::::..:#t.~..#.....V.t........~~~..#.U###~~#####..::::::
:::::::::::::..#.~..##........t..........~~..#...~.####:::::::::
..................~...###.#...#......####~~.#....~~##:::::::.:::
.....:::::::::....~~.#::#:#..##.#...#.#...~.......~~..:::::.....
......::::::::.:..~~~.#....#.....#.......~~........~....:.##....
```
A West gate, B North gate, C North-west gate, D Mirelands Camp, E Golden Lowlands, F Solaceon Ruins, G Diamond Heath, H Diamond Settlement,
I Cloudpool Ridge, J Brava Arena, K Shrouded Ruins, L Lake Valor, N Bolderoll Slope, O Scarlet Bog, P Gapejaw Bog, Q Bogbound Camp,
R Sludge Mound, S Cottonsedge Prairie, T Droning Meadow, U Ursa's Ring, V Holm of Trials.

### The places
| Place | Where (%) | Joins | Shape and look |
|---|---|---|---|
| West gate | (2, 40) | Out to the Obsidian Fieldlands' east gate (suggest); east Golden Lowlands (muddy road) | A muddy road between low banks |
| North gate | (56, 4) | Out to the Cobalt Coastlands' west gate (suggest); south Shrouded Ruins (road, suggest) | Our own: a road behind the temple's platform through the cream-coloured high ground. Shut by a hedge of thorns until LILLIGANT is calm |
| North-west gate | (21, 1) | Out to the Coronet Highlands' south-east gate (suggest); south Mirelands Camp (through a small wood and past the abandoned camp, up the river's valley) | Our own: a path beside the west river where it comes out of the hills. Shut by a gate of poles over path and river until ARCANINE is calm |
| **Mirelands Camp** | (25, 42) | East Golden Lowlands (the camp stands in it); north North-west gate (through a small wood and past the abandoned camp, up the river's valley); east Solaceon Ruins (a narrow bridge over the west river) | A dry shelf by the west river: tents, fire, work bench. North of it, through a small wood, an abandoned camp site (COIN fights you there) |
| **Golden Lowlands** | (29, 42), on both banks round the camp | West West gate (muddy road); west Mirelands Camp (the camp stands in it); south Gapejaw Bog (along the west bank); north Cloudpool Ridge (climb) | Open plain of yellow grass with a few trees; UNOWN D. Suggest 3 x 2. Height 48 to 72, mostly 54 |
| **Solaceon Ruins** | (36, 40); the room under (44, 34) | West Mirelands Camp (a narrow bridge over the west river); north-east Diamond Heath (climb); south-east Scarlet Bog (down the east bank) | An earth ramp climbs from the bridge to a small square of white columns and one arch that looks south-west; one broken column hangs in the air. A long shaft goes down to **one big bare room**: dark grey blocks, blue-grey floor, a plaque in the middle of the back wall. CALABA stands outside. The room fills with UNOWN once you have all 28. Height 47 to 60 outside; the UNOWN room 59, inside a cone-shaped hill (44, 37) |
| **Diamond Heath** | (50, 27) | South-west Solaceon Ruins (climb); west Cloudpool Ridge; south-east Diamond Settlement; north-east Shrouded Ruins (climb) | Dry red heath with boulders; RHYHORN. The road the clan uses to climb to the arena. Height 59 to 104, mostly 92 |
| **Diamond Settlement** | (58, 33), homes at (56 to 61, 31 to 34) | North-west Diamond Heath; south Bolderoll Slope; east Lake Valor (over the ring of cliffs) | See below. Height 74 to 93 |
| **Cloudpool Ridge** | (37, 24) | South Golden Lowlands (climb); east Diamond Heath; north Brava Arena (long stairs) | A ridge with thick trees on its east side and mist in its hollows. Height 62 to 107, mostly 100 |
| **Brava Arena** | the round top (41, 12); pond (31, 10) | South Cloudpool Ridge (long stairs); east Shrouded Ruins (over the high ground; grown shut with thorns until LILLIGANT is calm [ours]) | A **round plateau** at the north edge. A long wooden stairway climbs to it; half-way is a landing with columns and a grey altar with two bowls of blue-green stones; the way in is paved, between two marble columns. LILLIGANT's seat. A small pond lies in the high ground beside it; a woman by the lake north of it gives the OLD GATEAU recipe. Height 101 to 132 |
| **Shrouded Ruins** | (56, 15) | South-west Diamond Heath (climb); north North gate (road, suggest); west Brava Arena (over the high ground; grown shut with thorns until LILLIGANT is calm [ours]) | A **square temple on a platform**: marble columns round a walled inner room with four arched doors, a broad stairway on the west. Inside, a big stone tablet with four low blocks behind it, traces of gold edge and sky-blue paint. Piles of dark rock to the west and south, a cone-shaped idol on a knoll to the east. GHOST POKéMON at night. The RED CHAIN is made here; SPIRITOMB rises here. Height about 120 |
| **Lake Valor** | (73, 29) | West Diamond Settlement (over the ring of cliffs); south-west Bolderoll Slope (down the river, by water) | A round lake; **Valor Cavern** on the island in its middle. You climb over the ring (SNEASLER) or come up the river. Height 79 to 97 |
| **Bolderoll Slope** | (59, 48) | North Diamond Settlement; north-east Lake Valor (down the river, by water); south-west Scarlet Bog; east Cottonsedge Prairie (over the east river) | A long slope strewn with round boulders. GEODUDE's place. Height 42 to 84 |
| **Scarlet Bog** | (51, 57) | North-west Solaceon Ruins (down the east bank); north-east Bolderoll Slope; west Gapejaw Bog (over the west river); south Sludge Mound; south-east Bogbound Camp | Red-brown **mud pools** with strips of firm ground winding between them; walking in the mud is slow. Alpha SKUNTANK in the middle. Height 41 to 59, mostly 42 |
| **Gapejaw Bog** | (29, 64) | North Golden Lowlands (along the west bank); east Scarlet Bog (over the west river); south-east Holm of Trials (over the west river) | Blue pools on its west; fallen white columns; **three small stone buildings**; paving on a dry strip; a stairway with an arch at the south. The most "ruin in a swamp" place here. Height 37 to 52, mostly 41 |
| **Bogbound Camp** | (63, 70), on a raised shelf (60 to 67, 62 to 78) | North-west Scarlet Bog; south-west Sludge Mound; south-east Ursa's Ring; east Droning Meadow (over the east river) | A second camp, built after request 31, on firm ground beside the reeds |
| **Sludge Mound** | (50, 76) | North Scarlet Bog; north-east Bogbound Camp; south-west Holm of Trials (over the river's branch); south-east Ursa's Ring | A hump of brown mud beside a second group of mud pools; URSALUNA lives here. Height mostly 38 |
| **Cottonsedge Prairie** | (80, 56) | West Bolderoll Slope (over the east river); south Droning Meadow | A moor of white tufted sedge and flowers. Height 38 to 72, mostly 49 |
| **Droning Meadow** | (82, 71), pond (84, 85) | West Bogbound Camp (over the east river); south-west Ursa's Ring (over the east river); north Cottonsedge Prairie | Flower meadow with the hum of COMBEE and YANMA. Alpha YANMEGA. Height 34 to 41 |
| **Ursa's Ring** | (71, 86) | North-west Bogbound Camp; north-west Sludge Mound; west Holm of Trials (over the river's branch); north-east Droning Meadow (over the east river) | A round grove between two arms of the river: bears. Height 33 to 54, mostly 36 |
| **Holm of Trials** | (43, 86) | North-east Sludge Mound (over the river's branch); north-west Gapejaw Bog (over the west river); east Ursa's Ring (over the river's branch) | A low marsh of pools held in a loop of the west river; the strongest wild ones. Alpha TORTERRA. Height 34 to 42 |

**The rivers.** The west river comes in at the north-west (21, 0), runs down past the camp's east side (32, 39), by
Gapejaw Bog's edge and out at (29, 98), with a loop west at (23, 77); a branch leaves it at (45, 75) and goes
south-east. The east river leaves Lake Valor at (70, 39), bends at (64, 56) and (79, 76), and leaves at (80, 98).

### Diamond Settlement
- Home of the DIAMOND CLAN, who hold time dear. ADAMAN leads it. 19 people (one wiki's count).
- A camp in a wood at the heath's edge. **Round homes** of wood and cloth, laid out like a sundial's face; in the middle a
  **standing stone** that works as the sundial. Banners in the clan's blue, torches on poles. A flat-topped hill rises to its south.
  In every home: a hearth, mats and two portraits (the same two in every home of both clans).
- The clan's people by name (sorted by us: their names are about time): PRIMA, SEPT, MESSIS, HODIE, MARTIA, DIURNA, NONES, IDES, BRUMA, PEREN, MINIT, ERA,
  VESPER, SEROTINA, AETAS, ALMAN, KRON, QUIN, CALENS, SOLIS, LUX, CEMBER.
- No shop. No inn (suggest: ADAMAN's home lets you rest). UNOWN A is here. IRIDA fights here in request 107.
- Suggest **3 x 3 screens**: ring road round the stone, 7 homes with 3 to enter, gate west to the heath, path south.

### Suggested tile maps
| Map | Screens | Takes in | Edges |
|---|---|---|---|
| Mirelands West | 4 x 5 | gate, camp, Lowlands, the abandoned camp | W the Obsidian Fieldlands (road); N the Coronet Highlands (the river's valley); E Solaceon Ruins (outside + one room) (bridge); N Diamond Heath and Cloudpool Ridge (climb); S The Bogs |
| Solaceon Ruins (outside + one room) | 2 x 2 + 1.5 x 1.5 | arch, ramp, shaft, room | W Mirelands West (bridge); N Diamond Heath and Cloudpool Ridge (climb); S The Bogs |
| Diamond Heath and Cloudpool Ridge | 5 x 3 | heath, wood, foot of the stairs | S Mirelands West (climb); S Solaceon Ruins (outside + one room) (climb); E Diamond Settlement; N Brava Arena (stairs); N Shrouded Ruins (climb) |
| Diamond Settlement | 3 x 3 | the clan | W Diamond Heath and Cloudpool Ridge; E Lake Valor (cliff); S The Bogs |
| Brava Arena | 2 x 4 | stairs, landing with altar, arena | S Diamond Heath and Cloudpool Ridge (stairs); E Shrouded Ruins (high ground) |
| Shrouded Ruins | 3 x 3 + 1 x 1 | temple, cairns, idol | S Diamond Heath and Cloudpool Ridge (climb); W Brava Arena (high ground); N the Cobalt Coastlands (road) |
| Lake Valor | 4 x 4 | ring, lake, isle | W Diamond Settlement (cliff); door to Valor Cavern; S The Bogs (water) |
| Valor Cavern | 1 x 1.5 | a cave with a still pool | out to Lake Valor |
| The Bogs | 6 x 4 | Scarlet, Gapejaw, Bolderoll | N Mirelands West; N Solaceon Ruins (outside + one room); N Diamond Settlement; N Lake Valor (water); E The Moor (water); S Mirelands South |
| Mirelands South | 6 x 4 | Sludge Mound, Bogbound Camp, Ursa's Ring, Holm of Trials | N The Bogs; E The Moor (water) |
| The Moor | 3 x 4 | Cottonsedge, Droning Meadow | W The Bogs (water); W Mirelands South (water) |

### Wild POKéMON
| Place | On the ground | In the air | Water | Trees / ore | Big one always there |
|---|---|---|---|---|---|
| Golden Lowlands | PSYDUCK, BUDEW 17-20, KRICKETOT 6-9, KRICKETUNE 17-20, PARAS 17-20, PARASECT 24-27; GASTLY 17-20 night; also PICHU, PIKACHU, RAICHU, GOLDUCK | CARNIVINE 17-20 | - | BURMY / GEODUDE | RAICHU 52 (22, 34), on the cliffs north |
| Diamond Heath | PARAS 20-23, PARASECT 24-27, RHYHORN 23-26; ZUBAT 18-21, GOLBAT 23-26 night | - | - | ore: GEODUDE, GRAVELER, BONSLY 20-22 | RHYHORN 45 (53, 26); ONIX 50 (54, 42), south of the Settlement |
| Cloudpool Ridge | COMBEE 17-20, ROSELIA 25-28, KRICKETOT, KRICKETUNE 25-28, PARAS, PARASECT; ZUBAT, GOLBAT, MURKROW 23-25 night; also BONSLY, SUDOWOODO | CARNIVINE 25-28 | - | BURMY 16-19 / GEODUDE, GRAVELER | ROSERADE 50 day, HONCHKROW 55 night (32, 21) |
| Shrouded Ruins | RHYHORN, LICKITUNG 25-28, RALTS 16-19, KIRLIA 25-28; GASTLY, HAUNTER 21-28 night | CARNIVINE | - | BURMY / GEODUDE, GRAVELER | LICKILICKY 52 (51, 13) |
| Bolderoll Slope | RHYHORN 23-26, GEODUDE 18-21, GRAVELER 25-28; ZUBAT, GOLBAT night; also ONIX | TOGETIC | - | BURMY / GEODUDE | - |
| Scarlet Bog | HIPPOPOTAS 21-24, HIPPOWDON 34-37, STUNKY 21-24, SKUNTANK 34-37, CROAGUNK 21-24, GEODUDE, GRAVELER; GASTLY, HAUNTER night; also ONIX | - | - | - | SKUNTANK 45 (52, 59); TANGROWTH 45 (37, 56), at the west side |
| Gapejaw Bog | BIDOOF, BIBAREL 11-22, CROAGUNK 19-24, TANGELA 19-22, BUDEW, ROSELIA, RALTS, PSYDUCK 19-22, HIPPOPOTAS 21-23, GEODUDE, GRAVELER; GASTLY, HAUNTER night; also GOLDUCK | CARNIVINE, YANMA 21-24 | BARBOACH 19-29, WHISCASH 33-36 | BURMY, PACHIRISU; also CHERUBI, CHERRIM | PACHIRISU 40 (21, 76); URSARING 55 (18, 67), to the west |
| Sludge Mound | HIPPOPOTAS, HIPPOWDON | - | - | ore: GEODUDE 21-24, GRAVELER 25-30 | HIPPOWDON 46 (51, 77) |
| Ursa's Ring | TEDDIURSA 20-22, GEODUDE, GRAVELER 27-30; GASTLY, HAUNTER night; also BIDOOF, BIBAREL | YANMA 27-30 | - | BURMY, PACHIRISU 27-30 | URSARING 41 (72, 90) |
| Holm of Trials | PSYDUCK 29-32, GOLDUCK, CROAGUNK, PETILIL 33-36, TOXICROAK 37-40, GOOMY 30-32; GASTLY, HAUNTER night | CARNIVINE 33-36 | - | BURMY, PACHIRISU / GRAVELER | TOXICROAK 47 (35, 81), SLIGGOO 50 (57, 90), TORTERRA 65 (42, 86) |
| Cottonsedge Prairie | PACHIRISU, TOGEPI, PETILIL 33-36; GASTLY, HAUNTER night; also PARAS, PARASECT, TOGETIC | - | - | COMBEE, VESPIQUEN 33-36, PACHIRISU / GEODUDE, GRAVELER | CARNIVINE 40 (78, 45), VESPIQUEN 61 (80, 50) |
| Droning Meadow | PARAS 20-23, PARASECT, BIBAREL 33-36, BIDOOF; GASTLY, HAUNTER night; also TURTWIG, GROTLE (at the pond (84, 85)) | YANMA 22-24 | - | COMBEE, VESPIQUEN, PACHIRISU | YANMEGA 58 (83, 71) |
| Lake Valor | ONIX | - | BARBOACH 26-29, WHISCASH 53-56 | ore: GRAVELER; also COMBEE, VESPIQUEN | WHISCASH 64 (73, 35) |
| Sudden crowds | BONSLY and SUDOWOODO (Cloudpool), RHYDON (Bolderoll), YANMEGA (Gapejaw), HAPPINY, CHANSEY and TOGEPI (Cottonsedge), GOOMY and SLIGGOO (Ursa's Ring), GOLDUCK (Golden Lowlands) |  |  |  |  |
| Rips in time | the CYNDAQUIL line, LUXIO, LUXRAY, EEVEE, FLAREON, UMBREON, DRIFBLIM, FLOATZEL, SNORLAX, LOPUNNY, HERACROSS, the PORYGON line |  |  |  |  |

Every big one the pages name in this area now has its spot in the table.

### Lying about, hidden, people
- UNOWN: A Diamond Settlement, D Golden Lowlands, K Shrouded Ruins, M Sludge Mound, V Scarlet Bog.
- Old verses: 1 Gapejaw Bog (between trees, up from its south-east), 2 Shrouded Ruins (under the pillars), 9 Sludge Mound
  (south-east), 13 Cottonsedge (in the flowers). Twenty wisps.
- Plates: EARTH (URSALUNA), MEADOW (LILLIGANT). MELLI gives 20 AGUAV BERRIES at Mirelands Camp in request 97 (an earlier page said ADAMAN).
- WANDA is lost by the river (request 38). MALDON and ODO of the CONSTRUCTION CORPS want STUNKY driven off (31). BERRA,
  MARTIA, REN and YOJIRO also stand about here (30, 32, 35, 40).
- What grows and lies there. Herbs in patches (VIVICHOKE, CASTER FERN, SOOTFOOT ROOT, MEDICINAL LEEK, HEARTY GRAINS): most in Holm of Trials, then Gapejaw Bog and Sludge Mound. Trees
  with LEAF STONE, KING'S LEAF, PLUMP BEANS, DAZZLING HONEY, SPRINGY MUSHROOM: Cloudpool Ridge, Droning Meadow, Golden Lowlands, one on Diamond Heath and one by Brava Arena. Berries: HOPO in
  Droning Meadow, Bolderoll Slope, Ursa's Ring, Sludge Mound; CHESTO on the Prairie and the Meadow; PECHA in Golden Lowlands and Scarlet Bog. Ore: black tumblestone and THUNDER STONES all over;
  sky tumblestone and WATER STONES at Shrouded Ruins, Ursa's Ring, Brava Arena, Solaceon Ruins; FIRE STONES in Scarlet Bog.

---

## 5. Cobalt Coastlands

The third area: SINNOH's east coast. A great green bay opens to the east; a long cream-coloured mountain ridge, Veilstone
Cape, runs out into the sea on its north; a volcano stands on an island in the north-east corner.

- **Weather** (chance): sunny 50, harsh sun 20, rain 10, thunder rain 10, cloudy 5, fog 5.
- **Colours**: deep blue sea, white and yellow sand, short bright green grass, cream cliffs, palms and pines bent by the wind (which
  trees: unsure), black rock and orange lava on the island.
- **Levels in the game**: 10 to 32 on the south shore, 31 to 47 on the cape and north shore, 45 to 70 for the big ones.

### The shape
Worked out by us from the game's own area map: 64 letters across, 32 down, so one letter is about 1.6 by 3 per cent (3 x 4 of our tiles).
It is coarse: good for shapes, not for single trees.
`m` lava; the rest as in section 3. Of the sea only the land's edge matters.

```
..^^^^^^^^^^^^^^^^:.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~..
^^^^^^##^^#########::~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.~~~
^^^^###^^^^^^^######t~~~~~~~~~~~~~~~~~~~~~~~~~~~~~t##:####~~~~~~
^^###^^^####^####t^t.~~~~~~~~~~~~~~~~~~~~~~~~~~tt#^Y##Z#####~~~~
^^#^^^########:t::#t.~~~~~~~~~~~~~~~~~~~~~~~~~.tt##mmm^#####t~~~
^^^^#####tt^t:~^::#tt~~~~~~~~~~~~~~~~~~~~~~~~~t...#mmX#m####~~~~
^^^^###t##t##tt^tt.t.t~~~~~~~~~~~~~~~~~~~~~~~~~~t###########~~~~
^^^####^#t:~T##t::ttt.t~R~~~~~~~~~~~~~~~~~~~~~~~~~########t~~~~~
^^^####^##:~S#t#tt##tttttt~~~~~~~~~~~~~~U~t.~~~~~~~~~~~~~~~~~~~~
^^^####^^#######t###^########t~~~~~~~~~~~~~.t~~~~~~~~~~~~tt~~~~~
^^^^^^^^##t######^#ttttt#^^#^^^^tQ###~~~~~~~Vt~~~~~~~~~~~~~~~~~~
^^#^^^^t^^^#^^#^t^#^^#^^^^^^^^^^tt^P^tt#t:t~~~~~~~~~~~~~~~~~~~~~
^^^##^^^#t^#^^t^##^^^###t#ttt###tt#^^^^^^^^^######tt~~~~~~~~~~~~
^^^^^^^^#O^^####^##ttttt..t..ttttttt...~ttt##t####ttt~W~~~~~~~~~
^^^^^^^#tt###t#ttt...t.Ntt.t.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^^^####tt...tt..t.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^^###ttttt....t~~~~~~~~~~~~~~~~~.~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^###ttttt.t..t~~~~~~~~~~~~~~~~~~tt~~~~~~tt~t~~~~~~~~~~~~~~~~~
^^^^#^###.tt...t~~~~~~~~~~~~~~~~~~~~~~~L~~~~~~~~~~~~~~~~~~~~~~~~
^^^A#B^#::t..tDt~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^##^###:.ttt..t~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~t~~t~~~~~~
^^^^^#^C:tttt...t~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~t~~t~~..~~
^^^^^^#####tt....t~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~t~~~t~~t~~..~~~
^^^^^^^#^^##ttt.....t~~~~~~~~~~~~~~~~~~~~~~~~~~~t.t.t.tJ~~~~~~~~
^^^^^^^^^####ttt.......tt.t~~~~~~~~~~~~~~~~~~~~~ttt.It.t~~~~~~~~
^^^^^^^^^#^^^##ttt....tt#:t.~~..tttt~~~~.~~~~tt..t.t....t~~~~~~~
^^^^^^^^^^##tt#ttEtt..tt##t...Gt~~~~~~..tttHtttttttt~~~~~~~~~~~~
^^^^^^^^^^^#^^##:tt:tttt#^#ttt..t.....ttttttt~~~~~~~~~~.~~~~~~~~
^^^^^^^^#^#^^##^#t^^ttt#t..t.ttt:ttttt.tt~~~~~~~~~~~~~~~~Ktt~~~~
^^^^^#^^^^^^^^######^#t###t..Ftt.t#tttt~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^^^^^^^^#^^^^^^^^^^^^#^#t~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
..^^^^^^^^^^^^^^^^^^^^^^^^.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~..
```
A West gate, B Coastlands Camp, C Crossing Slope, D Ginkgo Landing, E Aipom Hill, F Hideaway Bay, G Bathers' Lagoon, H Deadwood Haunt,
I Beachside Camp, J Sand's Reach, K Tombolo Walk, L Tranquility Cove, N Castaway Shore, O Windbreak Stand, P Veilstone Cape, Q Tidal Passage,
R Islespy Shore, S Spring Path, T Turnback Cave, U Seagrass Haven, V Seaside Hollow, W Lunker's Lair, X Firespit Island, Y Molten Arena,
Z Lava Dome Sanctum.

### The places
| Place | Where (%) | Joins | Shape and look |
|---|---|---|---|
| West gate | (5, 62) | Out to the Crimson Mirelands' north gate (suggest); east Coastlands Camp (road) | A pass between hills with the sea ahead |
| **Coastlands Camp** | (9, 62) | West West gate (road); south-east Crossing Slope; north Windbreak Stand | On a hill above the bay |
| **Crossing Slope** | (12, 67) | North-west Coastlands Camp; north-east Ginkgo Landing; south-east Aipom Hill | Grass slope where every road of the area meets. Height 28 to 56 |
| **Ginkgo Landing** | (23, 61) | South-west Crossing Slope; south Aipom Hill; north-east Castaway Shore (along the beach); east Tranquility Cove (by sea) | A long beach where VOLO's guild lands its goods; BASCULEGION is met here. Alphas WALREIN, MACHOKE. Height 28 |
| **Aipom Hill** | (28, 82) | North-west Crossing Slope; north Ginkgo Landing; south-east Hideaway Bay; east Bathers' Lagoon (round a short yellow ridge) | A yellow, grassy ridge with single trees; **ISCAN's hut** with old verse 3 hidden behind it. Height 25 to 58 |
| **Hideaway Bay** | (46, 93) | North-west Aipom Hill; north Bathers' Lagoon (over the low ridge between them) | A small bay on the south shore under low cliffs; SPHEAL. Height about 28 |
| **Bathers' Lagoon** | (47, 83) | West Aipom Hill (round a short yellow ridge); south Hideaway Bay (over the low ridge between them); east Deadwood Haunt | Shallow **tidal pools** on the sand, warm and still, at (45, 81) and (55, 82). Height about 28 |
| **Deadwood Haunt** | (68, 83) | West Bathers' Lagoon; north-east Beachside Camp | A narrow wood of dead grey trees on the neck of land; dark, foggy; ghosts at night. ISCAN dare not go in. Height 26 |
| **Beachside Camp** | (82, 77) | South-west Deadwood Haunt; north-east Sand's Reach; south-east Tombolo Walk (a bar of sand) | A camp on the sand, built after request 46 |
| **Sand's Reach** | (72 to 96, 66 to 79) | South-west Beachside Camp; north Lunker's Lair (by sea); north-west Tranquility Cove (by sea) | A **hand of sand**: five long fingers going out to the north and east with water between. Height 25, the sea's own level |
| **Tombolo Walk** | (90, 88) | North-west Beachside Camp (a bar of sand) | An islet tied to the shore by a sand bar; CHANSEY. Height 25 |
| **Tranquility Cove** | isles round (62, 58) | West Ginkgo Landing (by sea); north-west Castaway Shore (by sea); south-east Sand's Reach (by sea); north-east Lunker's Lair (by sea) | The middle of the bay: calm water with small green islands at (56, 54) and (71, 55). MANTINE jump here |
| **Castaway Shore** | (36, 45) | South-west Ginkgo Landing (along the beach); north-east Veilstone Cape (cliffs); north-east Tidal Passage (the cave's south mouth); south-east Tranquility Cove (by sea) | A rough strip of shingle and wreck wood; MACHOP and SKORUPI. WANDA is lost near it. Height shore 28, cliffs 79 |
| **Windbreak Stand** | (15, 42) | South Coastlands Camp; east Veilstone Cape; north Spring Path; west the Ancient Retreat (hidden track, suggest) | A belt of tall trees at the root of the cape, planted against the wind. Height about 65 |
| **Veilstone Cape** | (30 to 80, 32 to 41) | South-west Castaway Shore (cliffs); west Windbreak Stand; east Lunker's Lair (the sea past the arches) | A **long high ridge** of cream rock, a path along its back, ending in **two pale arches** over the sea (80, 40). PALINA stands at its east end. Height ridge 64 to 70 |
| **Tidal Passage** | north mouth about (52, 32) | South-west Castaway Shore (the cave's south mouth); north-west Islespy Shore (the cave's north mouth, then the beach) | A short wet cave through the cape. Nothing wild inside |
| **Islespy Shore** | (29 to 47, 20 to 28) | South-east Tidal Passage (the cave's north mouth, then the beach); west Spring Path; east Seagrass Haven (by sea) | A thin beach under the cape's north cliffs, looking out at islands. SEALEO, alpha EMPOLEON. Height shore 27 |
| **Spring Path** | (19, 26) | South Windbreak Stand; east Islespy Shore; east Turnback Cave (down into the crater from above) | A mountain path round a **crater hill with a spring in it** (18, 24); the only way in is from above. **Turnback Cave** opens in the crater. Height 37 to 91, mostly 47; the spring 41 |
| **Turnback Cave** | in the crater (19, 24) | West Spring Path (down into the crater from above) | A dark cave with stone pillars along its wall. GIRATINA (request 91). Suggest 2 x 2 |
| **Seagrass Haven** | (63 to 68, 28) | West Islespy Shore (by sea); south-east Seaside Hollow (by sea); north-east Firespit Island (by sea); south-east Lunker's Lair (by sea) | Small islands with shallow weed-green water. SHELLOS |
| **Seaside Hollow** | cape's north cliff, by sea | North-west Seagrass Haven (by sea) | One round, bare sea cave. MANAPHY |
| **Lunker's Lair** | about (85, 38 to 45) | North-west Seagrass Haven (by sea); west Veilstone Cape (the sea past the arches); south Sand's Reach (by sea); south-west Tranquility Cove (by sea) | Deep dark water; TENTACRUEL, QWILFISH |
| **Firespit Island** | (83, 17) | South-west Seagrass Haven (by sea); north-west Molten Arena (the path round the volcano) | A black island with one tall thin volcano. Lava pools at the foot bar the straight way; a path climbs **counter-clockwise** round to the north side. Height 25 to 50 |
| **Molten Arena** | (75 to 85, 9 to 16) | South-east Firespit Island (the path round the volcano); east Lava Dome Sanctum (cave mouth) | A black flat before the volcano's cave, lava all round; ARCANINE's seat |
| **Lava Dome Sanctum** | beside the arena | West Molten Arena (cave mouth) | One wide cave of black rock and lava, with lumps of cool mud on its floor (you throw them). HEATRAN |

### Suggested tile maps
| Map | Screens | Takes in | Edges |
|---|---|---|---|
| Coastlands West | 4 x 5 | gate, camp, Crossing Slope, Ginkgo Landing | W the Crimson Mirelands (road); N North Shore; S Aipom Hill and Hideaway Bay; E The Bay (sea); E Veilstone Cape (beach) |
| Aipom Hill and Hideaway Bay | 5 x 3 | hut, ridge, bay, lagoon | N Coastlands West; E Deadwood and Beachside; N The Bay (sea) |
| Deadwood and Beachside | 4 x 3 | dead wood, camp | W Aipom Hill and Hideaway Bay; N The Bay (sea); E Sand's Reach and Tombolo |
| Sand's Reach and Tombolo | 5 x 5 | fingers, sand bar, islet | W Deadwood and Beachside; N The Bay (sea) |
| The Bay | 7 x 4 sea | cove, isles, Lunker's Lair | W Coastlands West (sea); S Aipom Hill and Hideaway Bay (sea); S Deadwood and Beachside (sea); S Sand's Reach and Tombolo (sea); N Veilstone Cape (landing); N North Sea (round the arches) |
| Veilstone Cape | 7 x 3 | ridge, arches, Castaway Shore below | W Coastlands West (beach); S The Bay (landing); W North Shore (top of the ridge); N North Shore (Tidal Passage) |
| North Shore | 5 x 3 | Windbreak, Spring Path, Islespy, crater | W the Ancient Retreat (hidden track, suggest); S Coastlands West; E Veilstone Cape (top of the ridge); S Veilstone Cape (Tidal Passage); E North Sea (sea) |
| North Sea | 7 x 3 sea | Seagrass Haven, sea cave mouth, the way to the island | S The Bay (round the arches); W North Shore (sea); E Firespit Island (landing) |
| Firespit Island | 4 x 4 | spiral path, arena | W North Sea (landing) |
| Caves | 1 to 2 screens each | Tidal Passage (3 x 1), Turnback Cave (2 x 2, stone pillars along the wall), Seaside Hollow (1.5 x 1.5), Lava Dome Sanctum (2 x 2) | |

### Wild POKéMON
| Place | On the ground | In the air | Water | Trees / ore | Big one always there |
|---|---|---|---|---|---|
| Crossing Slope | GLAMEOW 27-30, PURUGLY 38-41; MURKROW night; also TANGELA | STARLY, STARAVIA 27-30 day; DRIFLOON, DRIFBLIM night | - | yes / yes | - |
| Ginkgo Landing | SKORUPI, SPHEAL 27-30, BUIZEL 22-25, FLOATZEL 29-32; MURKROW, DRIFLOON night; also STARLY, DRAPION, GEODUDE | MOTHIM; DRIFBLIM night | MANTYKE | yes / yes | WALREIN 50 (24, 69); DRAPION 45 (20, 54); MACHOKE 40 (29, 48), towards Castaway Shore |
| Aipom Hill | AIPOM 29-36, AMBIPOM 37-40, BUIZEL, FLOATZEL, COMBEE 17-20; MURKROW night | MOTHIM 29-32 | - | AIPOM, COMBEE, BURMY, WORMADAM 33-36 / GEODUDE, GRAVELER | - |
| Hideaway Bay | SPHEAL 28-31, SEALEO 40-43, HAPPINY, CHANSEY, AIPOM 41-44; MURKROW night; also AMBIPOM | - | REMORAID 21-24 | - | AMBIPOM 50 (40, 90) |
| Bathers' Lagoon | STARLY, STARAVIA, TOGEPI 29-34 day, BUIZEL, FLOATZEL, PSYDUCK 29-32, GOLDUCK 33-36; DRIFLOON, DRIFBLIM, MURKROW night; also GEODUDE; HONCHKROW night | STARAVIA, BEAUTIFLY day; DRIFBLIM, DUSTOX night | - | - | GOLDUCK 50 (54, 86) |
| Deadwood Haunt | DUSKULL 29-32, DUSCLOPS 37-40 night; also STARLY | CHATOT 29-32, STARAVIA, STARAPTOR 34-37 day; DRIFLOON, DRIFBLIM night | - | - | DUSKNOIR 65 night (72, 82) |
| Sand's Reach | - | STARLY, STARAVIA day; DRIFLOON, DRIFBLIM night | REMORAID; also GYARADOS | yes / yes | GYARADOS 58 (91, 53), out at sea |
| Tombolo Walk | - | - | - | yes / GRAVELER 33-36 | CHANSEY 51 (90, 88) |
| Tranquility Cove | SHELLOS, TOGEPI, TOGETIC 31-34 day, STARAVIA, STARAPTOR 33-37 day | DRIFBLIM night | BASCULIN, REMORAID, QWILFISH, MANTYKE, MANTINE 31-34 | - | MANTINE 50 (60, 56) |
| Castaway Shore | MACHOP 24-27, MACHOKE, SKORUPI 31-34; MURKROW night | - | REMORAID | BURMY, WORMADAM / yes | OCTILLERY 46 (49, 43) |
| Windbreak Stand | PARASECT, STANTLER, GROWLITHE 41-44 | - | - | WORMADAM / GRAVELER | - |
| Veilstone Cape | GLAMEOW, GROWLITHE, VULPIX 29-32; MURKROW night; also GEODUDE | MOTHIM, BEAUTIFLY day; DUSTOX night | - | - | PURUGLY 45 (62, 38) |
| Spring Path | BIBAREL, TOXICROAK 41-44; also GOLDUCK, PIPLUP, PRINPLUP (at the pond (22, 16)) | MOTHIM 41-44 | - | yes / GRAVELER 41-44 | MOTHIM 56 (14, 31) |
| Islespy Shore | SEALEO 40-43, WALREIN 44-47; MURKROW night; also GRAVELER | - | TENTACOOL, TENTACRUEL, QWILFISH, OCTILLERY, BASCULIN | - | EMPOLEON 69 (32, 21) |
| Seagrass Haven | SHELLOS 26-29, GASTRODON 30-33 | - | FINNEON 27-30, TENTACOOL, TENTACRUEL; DRIFLOON, DRIFBLIM over it at night | - | LUMINEON 60 (63, 31), GASTRODON 61 (59, 19), QWILFISH 55 (49, 14) |
| Lunker's Lair | - | DRIFLOON, DRIFBLIM night | TENTACOOL 24-29, TENTACRUEL, QWILFISH 31-34 | - | TENTACRUEL 50 (90, 36) |
| Seaside Hollow | - | - | OCTILLERY 33-36, PHIONE 33-36 (rare) | - | - |
| Firespit Island | MAGBY 26-29, MAGMAR 31-34, GRAVELER 31-34 | - | - | - | NINETALES 61 (80, 16) |
| Sudden crowds | OCTILLERY and DRAPION (Castaway), WALREIN (Hideaway), LUMINEON (Seagrass), DUSCLOPS and CHATOT (Deadwood), AMBIPOM (Aipom Hill) |  |  |  |  |

"yes" means shaking trees or ore there hide the area's usual: BURMY, WORMADAM; GEODUDE, GRAVELER. Rips in time: MAGNEMITE, MAGNETON, VAPOREON, FLAREON.

### Lying about, hidden, people
- UNOWN: B Firespit Island, N Sand's Reach, Q Spring Path, R Veilstone Cape, Z Deadwood Haunt.
- Old verses: 3 Aipom Hill (behind the hut), 4 Firespit (under a tree on the far grass), 5 Spring Path (half-way to the
  beach), 10 Tranquility Cove (north-west isle). Twenty wisps.
- A GALAXY man on the hill by Ginkgo Landing gives the FEATHER BALL recipe. Plates: SPLASH (BASCULEGION), FLAME (ARCANINE), IRON
  (HEATRAN).
- People: ISCAN, PALINA, GULLY and YORRICH (46), HIKO (49), MARIS (55), BOSLEY (56), the balloon man (47).
- What grows and lies there. NANAB on Aipom Hill; PINAP at Hideaway Bay and Islespy Shore; ORAN on Crossing Slope, at the Lagoon, Castaway Shore, Spring Path; one tree each with the leaf
  things (LEAF STONE, KING'S LEAF, honey) on Crossing Slope, Ginkgo Landing and in Windbreak Stand. Heaps of balls, bombs and cakes, as if in washed-up crates (crates: unsure), in Deadwood Haunt, on Sand's Reach,
  Firespit Island, the Cove's isles, Islespy Shore, Seagrass Haven. Ore: THUNDER STONES on Aipom Hill, Veilstone Cape, Spring Path, Firespit; FIRE STONES on Crossing Slope and by the Lagoon.

---

## 6. Coronet Highlands

The fourth area: the south side of MOUNT CORONET. It climbs in terraces from the south-east corner to the peak in the
north-west; the sea touches its east edge. The whole mountain is magnetic: NOSEPASS becomes PROBOPASS here and MAGNETON
becomes MAGNEZONE.

- **Weather** (chance): sunny 45, cloudy 15, rain 15, snow 10, fog 5, thunder rain 5, snowstorm 5.
- **Colours**: olive grass and grey-brown rock low down; orange clay in the quarry; pale stone ruins half-way; snow in the
  north-west; bare rock and thin air at the top.
- **Levels in the game**: 18 to 40 in the south, 39 to 56 in the ruins and passes, 52 to 69 for the big ones.

### The rough grid
Names stand roughly where the places are; the positions in the places table are the better ones. `~` water, `^` high.

```
      0        20        40        60        80       100 (%)
  0  ^ ^ TEMPLE ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
 10  ^ ^ ^ (peak path) ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
 20  ^ Cloudcap Pass ** ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ~
 30  ^ * * * * Stone Portal ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ~
 40  Moonview == Summit Camp ^^ Celestica Ruins ^ ^ ^  ~
 50  Arena  Sacred Plaza ^^  Primeval ^^ Clamberclaw Cliffs ~
 60  Stonetooth ^ ~lake Grotto Celestica ^^^ . Lonely Spring
 70  Bolderoll ~~  ^^  Trail . Sonorous Path ^ Mountain Camp
 80  Ravine ^ ~  ^^^ Ancient Quarry ==(Wayward Cave)== ~~
 90  ^ Fabled Spring ~ Wayward Wood . . ~ Heavenward  Camp
100  ^ ^ ^ ^ ~~ ^ ^ ^ ^ ^ ^ ^ ~~ ^ ^ Lookout ^ ^  gate
```

### A finer sketch
Worked out by us from the game's own area map: 64 letters across, 32 down, so one letter is about 1.6 by 3 per cent (3 x 4 of our tiles).
It is coarse: good for shapes, not for single trees.
`~` water, `t` trees, `#` steep, `:` ground, `^` snow or the pale top. Heights: take them from the table.

```
:^^^^^^^^^^^^^^^^^^^^^^^^^^::::::::::::::::::::::~~~~~~~~~~~~~::
^^^^^^^^^^^^^Y^^^^^^^^^^^^^::::::::::####:::#:::~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^:::::::::###########:~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^::::::::::##########:~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^::::##::::##########:~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^##^:::#####:::#########::~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^::::#####::##########:~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^:::######:###########~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^C^^^^^^^^^^^^::::##################~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^X^^^^^^^:::###################~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^:::::##################:~~~~~~~~~~~~
^^^^^^:::^^::::^^^^^^^^^^^^:::::::####:#############~~~~~~~~~~~~
:::::::::t######^^W^^^^^::::::::::::::::############~~~~~~~~~~~~
::::##:S:#::::::^^^^^^^:::#:::#::::::::#############~~~~~~~~~~~~
:::::::::###:::R::::t::::##:::#:N:::::###############::~~~~~~~~~
::::::::::::::::t::::::::##:::::::::###::::~t##########::~~~~~~~
::::::::::::::::t:::Q:::t#t::::::::####:::L########:###::~~~~~~~
::::::::::::###:::::t::######::::##t###:::########::::t:::~~~~~~
:::::::::###T#######:########::#########t#########t::::::::~~~~~
::::::##############::##tttP#tt#########::#######:#:::K::t::~~~~
:::::#############:::tt:::##t##########::########::::~~:tt::~~::
:::::#######:#####~~~~t:::######::###::::#::#######J:~t:::~~~:::
:::::#####:######t~~:#########:::::O::::####I:::::###:t::~~:::::
:::::############:~~:###:###:::::::::#####:::::tt####::~~:::::::
:::::#######U##::~~~####t###:::::::::####:t:~~:tt#####~:t##:::::
:::::#########::t~~t#########:::#:::#####t::~~~::#::~::::##:::::
::::::##:#####::~:#####:######::H::#####:::tt~:~F~~:::::::::::::
:::::::###t###:~t:###:::::#############G:::::~~:::::tE::::::::::
:::::::####t:tV~t:#::###:::####::####::tt:#~~::::t::::t:D#::::::
:::::::::##t~~~:::::::##:::::::t::#t:::t:::~~t::::t:::::#:::::::
::::::::::::~~~::::::::::::::::::::::ttt::::~~::::::::::::A:::::
:::::::::::::B::::::::::::::::::::::::::::::::::::::::::::::::::
```
A South-east gate, B South-west gate, C North-west gate, D Highlands Camp, E Heavenward Lookout, F Wayward Cave, G Wayward Wood,
H Ancient Quarry, I Sonorous Path, J Mountain Camp, K Lonely Spring, L Clamberclaw Cliffs, N Celestica Ruins, O Celestica Trail,
P Primeval Grotto, Q Sacred Plaza, R Summit Camp, S Moonview Arena, T Stonetooth Rows, U Bolderoll Ravine, V Fabled Spring, W Cloudcap Pass,
X Stone Portal, Y Temple of Sinnoh.

### The places
| Place | Where (%) | Joins | Shape and look |
|---|---|---|---|
| South-east gate | (91, 94) | Out to the Crimson Mirelands' north-west gate (suggest); north-west Highlands Camp (climb) | A climb between boulders |
| South-west gate | (21, 97) | Out to the Obsidian Fieldlands' north gate, by water (suggest); north Fabled Spring (down the river, by water; suggest) | Our own: the west lake's river leaves here towards the Fieldlands. Shut by lightning over the water until ELECTRODE is calm |
| North-west gate | (24, 28) | Out to the Alabaster Icelands' south gate (suggest); south-east Cloudcap Pass (suggest) | Our own: a cleft in the snow above Cloudcap Pass. Shut by a thundercloud until ELECTRODE is calm |
| **Highlands Camp** | (88, 90) | South-east South-east gate (climb); north-west Heavenward Lookout | Tents on a shelf |
| **Heavenward Lookout** | (83, 87) | South-east Highlands Camp; north-west Wayward Cave (a small bridge over the river, then the lower mouth); north Lonely Spring (cliff) | A grass balcony with the best view of the peak and the rift over it. The **lower mouth** of Wayward Cave is just over the bridge (77, 79). Height 25 to 49 |
| **Wayward Cave** | mouths (77, 79) and (73, 84) | South-east Heavenward Lookout (a small bridge over the river, then the lower mouth); west Wayward Wood (the upper mouth) | A one-level **maze of tunnels in the dark**, many of them dead ends; torches on the walls light the right way; alpha CROBAT sits on the straight way, and INGO goes the long way round it; a small spring in a wide open room near the west end. At first the only way up the mountain. Suggest 5 x 4, FLASH helps, the lit torches mark the way |
| **Wayward Wood** | (62, 87); it runs (43 to 68, 76 to 95) | East Wayward Cave (the upper mouth); north-west Ancient Quarry (steps); west Fabled Spring (far off, round the south of the Quarry; a cliff, SNEASLER [ours]) | Thick, still wood in a bowl; HERACROSS and STANTLER. Height about 52 |
| **Ancient Quarry** | (51, 82) | South-east Wayward Wood (steps); north-east Sonorous Path (the pit's far end) | A **long pit cut in orange clay and stone** with square ledges and half-cut blocks: the Temple's stone came from here. BRONZOR float in it. Suggest 4 x 3. Height floor 87, sides 66 to 90 |
| **Sonorous Path** | (69, 69) | South-west Ancient Quarry (the pit's far end); east Mountain Camp; north Clamberclaw Cliffs (cliff); west Celestica Trail | A path between rocks that hums in the wind. SHINX family, bears. Height 41 to 65 |
| **Mountain Camp** | (81, 67) | West Sonorous Path; north-east Lonely Spring | Second camp (after request 65), under a tall cliff |
| **Lonely Spring** | (85, 60) | South Heavenward Lookout (cliff); south-west Mountain Camp | A pond bent like a hook in a hollow. Height about 50 |
| **Clamberclaw Cliffs** | (67, 50) | South Sonorous Path (cliff); west Celestica Ruins | Stacked cliffs with a spring pond at (68, 49). SNEASLER's home; without her you cannot go on. DARKRAI at night, much later. Height 92 to 146 |
| **Celestica Ruins** | (50, 46); it runs (40 to 62, 40 to 52) | East Clamberclaw Cliffs; west Sacred Plaza; south-west Primeval Grotto (cliff) | Flat ground above the Cliffs and the Trail, in two halves. **West, the higher**: two rows of broken columns with a crumbled base between them, on which only the legs of a GIRATINA statue are left. **East, the lower**: square foundations, rings of pillars, and a statue of DIALGA and one of PALKIA that **face each other**. Crates and chests about; some hide a POKéMON. Height 99 to 173, mostly 133 |
| **Celestica Trail** | (56, 69); it runs (44 to 66, 62 to 76) | East Sonorous Path; west Bolderoll Ravine (a bridge over the west river (27, 80)); north-west Primeval Grotto (cliff) | A long deep gorge; ONIX in its walls. Height 64 to 71 |
| **Primeval Grotto** | (43, 60); it runs (38 to 58, 54 to 63) | South-east Celestica Trail (cliff); north-east Celestica Ruins (cliff); north-west Sacred Plaza (cliff); west Bolderoll Ravine (a cliff up, ledges to jump down; the west lake's fall lands on boulders [ours], so nobody swims between the two) | A long wooded valley, and in its cliff a **cave of two rooms**, each with its own door (south and west). A red glowing vein by the south door (the ORIGIN ORE); in the second room the bones of a RAMPARDOS and a BASTIODON. Height about 107 |
| **Sacred Plaza** | (32, 51): upper part (26 to 37, 46 to 50), lower (28 to 35, 53 to 60) | East Celestica Ruins; south-east Primeval Grotto (cliff); north-west Summit Camp; north-west Moonview Arena (white stone stairs); south-west Stonetooth Rows; north Cloudcap Pass | A ruined paved square on a plateau. Alpha LUXRAY. Height 127 to 155 |
| **Summit Camp** | (24, 46) | South-east Sacred Plaza; north-east Cloudcap Pass | Third camp: KAMADO's soldiers pitch it in mission 17 |
| **Moonview Arena** | (11, 42) | South-east Sacred Plaza (white stone stairs) | A **round stone disc** on the mountain's edge under open sky. ELECTRODE's seat; later CRESSELIA |
| **Stonetooth Rows** | (19, 57) | North-east Sacred Plaza; south Bolderoll Ravine (cliff) | Rows of standing stones like teeth. ROTOM; MISMAGIUS at night. Height 128 to 143 |
| **Bolderoll Ravine** | (20, 76) | East Celestica Trail (a bridge over the west river (27, 80)); north Stonetooth Rows (cliff); north-east Primeval Grotto (a cliff up, ledges to jump down; not by water); south Fabled Spring | A dry ravine full of round boulders. Alpha GOLEM. Height 70 to 94 |
| **Fabled Spring** | (23, 90), its tree alcove about (15, 86) | East Wayward Wood (far off, round the south of the Quarry; a cliff, SNEASLER [ours]); north Bolderoll Ravine; south South-west gate (down the river, by water; suggest) | A round still pool in a hollow, with one tree. CLEFAIRY dance at full moon. Height 70 |
| **Cloudcap Pass** | (29, 38) | South Sacred Plaza; south-west Summit Camp; north-east Stone Portal (snow slope); north-west North-west gate (suggest) | A white pass among clouds; electric POKéMON. Alpha ELECTIVIRE. Height 173 to 197 |
| **Stone Portal** | (34, 29) | South-west Cloudcap Pass (snow slope); north-west Temple of Sinnoh (a last slope) | A cave mouth framed in cut stone. Closed by a slab, then by KAMADO's two guards, until you hold the RED CHAIN [ours]. Inside **one straight rising passage** that widens to a hall (BENI waits there) and comes out near the top |
| **Temple of Sinnoh** | (21, 6) | South-east Stone Portal (a last slope) | See below |

**Water.** In the east a river runs from the coast (94, 67) south-west to a pool (71, 76) and out (70, 96). In the west a lake
(29, 67) empties south (26, 80; bridge) and leaves at (21, 94).
- *East river [ours]*: both its ends, at the coast (94, 67) and at (70, 96), go under fallen rock: nothing swims in or out. The banks are sheer all along, so from the little bridge (77, 79) the water brings you nowhere: not to the Quarry, not to
  Sonorous Path, not to Lonely Spring.
- *West lake [ours]*: its water leaves over the border to the Ravine as a fall that lands on boulders, so nobody swims up from the bridge or down from the lake, and every shore of the lake is the foot of a cliff. From the Ravine up to Primeval Grotto it is a climb for SNEASLER, so nothing leads round INGO. Down from the Grotto you may jump the ledges or glide.

**The way up in the story**: Camp, Lookout, Wayward Cave, Wood, Quarry, Sonorous Path, Clamberclaw Cliffs, Celestica
Ruins, Sacred Plaza, Moonview; later Summit Camp, Stone Portal, Temple.
- Out of the cave you go round (or over) a small lake that feeds a waterfall, through the wood to the Quarry's **south** side, where MELLI bars the way with SKUNTANK 40.
- Down steps into the pit, where INGO and VOLO are; out at the far end and north-east along Sonorous Path until it opens. The place of Mountain Camp is on the right; on the
  left INGO waits at the foot of a tall cliff and battles you there.
- With SNEASLER straight north up Clamberclaw Cliffs, then west through the Ruins and the Plaza to the white stairs.

**The balloon race's course** (request 105), a good test of the area's joins: from the Sacred Plaza east past the alpha LUXRAY, off a ledge past GABITE, off a second
ledge to Celestica Trail, west along it past STEELIX, up the cliff on the right, by Primeval Grotto past PROBOPASS to the west lake, and a glide to the water at the end.

### The Temple of Sinnoh, and what is above it
- A stair climbs the last slope, with statues of the old hero's POKéMON (WYRDEER, KLEAVOR and URSALUNA among them) at the
  entry. Behind them a great floor between **rows of huge pale columns**, with walls and roof parts still standing, open to the
  sky at its far end where the rift hangs.
- When the second of DIALGA and PALKIA takes its ORIGIN form (mission 18) most of it falls. From then on it is **SPEAR
  PILLAR**: broken columns, a bare floor. Suggest two versions of one map, 3 x 4.
- **Hall of Origin**: with the AZURE FLUTE played at the Temple's far end, a stair of light goes up to a bare shining floor in
  the sky. ARCEUS. Suggest 2 x 3. (Our SINNOH has both rooms already: draw Hisui's to match them, but whole.)

### Suggested tile maps
| Map | Screens | Takes in | Edges |
|---|---|---|---|
| Highlands South-east | 4 x 4 | gate, camp, Lookout, bridge, cave mouth | S the Crimson Mirelands (road); W Wayward Cave (lower mouth); N Sonorous Path and Lonely Spring (cliff) |
| Wayward Cave | 5 x 4 | maze | E Highlands South-east (lower mouth); W Wayward Wood and Quarry (upper mouth) |
| Wayward Wood and Quarry | 5 x 5 | wood, pit | E Wayward Cave (upper mouth); N Sonorous Path and Lonely Spring; W Far West (cliff) |
| Sonorous Path and Lonely Spring | 5 x 4 | path, Mountain Camp, spring | S Highlands South-east (cliff); S Wayward Wood and Quarry; N Clamberclaw and Celestica Ruins (cliff); W Celestica Trail and Grotto |
| Clamberclaw and Celestica Ruins | 5 x 4 | cliffs in three heights, ruins | S Sonorous Path and Lonely Spring (cliff); W Sacred Plaza and Moonview; S Celestica Trail and Grotto (cliff) |
| Celestica Trail and Grotto | 4 x 5 + 2 x 2 | gorge, valley, cave | E Sonorous Path and Lonely Spring; N Clamberclaw and Celestica Ruins (cliff); W Far West (bridge); N Sacred Plaza and Moonview (cliff) |
| Far West | 3 x 6 | Rows, Ravine, Fabled Spring | E Wayward Wood and Quarry (cliff); E Celestica Trail and Grotto (bridge); N Sacred Plaza and Moonview; S the Obsidian Fieldlands (water) |
| Sacred Plaza and Moonview | 5 x 4 | plaza, camp, stairs, arena | E Clamberclaw and Celestica Ruins; S Celestica Trail and Grotto (cliff); S Far West; N Cloudcap Pass |
| Cloudcap Pass | 4 x 4 | pass, Portal's mouth | S Sacred Plaza and Moonview; N the Alabaster Icelands (road); E Stone Portal (cave) |
| Stone Portal | 2 x 6 | passage and hall | W Cloudcap Pass (cave); N Temple / Spear Pillar |
| Temple / Spear Pillar | 3 x 4 | two versions | S Stone Portal; N Hall of Origin (stair of light) |
| Hall of Origin | 2 x 3 | - | S Temple / Spear Pillar (stair of light) |

### Wild POKéMON
| Place | On the ground | In the air | Water | Trees / ore | Big one always there |
|---|---|---|---|---|---|
| Heavenward Lookout | LUXIO 26-29, LUXRAY 35-38, PARAS 20-23, PARASECT 35-38; ZUBAT 18-21, GOLBAT 35-38 night | YANMA, YANMEGA 35-38 day | - | yes / GRAVELER | - |
| Wayward Cave | GIBLE 20-23 | ZUBAT, GOLBAT 40-42 | BARBOACH 26-29, WHISCASH 35-38 | ore: GIBLE | CROBAT 60, over the cave's pool |
| Wayward Wood | STANTLER, GOLDUCK 35-38, PSYDUCK 29-32, PARAS, PARASECT, HERACROSS 35-38 day; ZUBAT, GOLBAT night | MOTHIM | - | HERACROSS / BRONZOR | MOTHIM 55 (61, 90) |
| Ancient Quarry | BRONZOR 29-32, BRONZONG 37-40; also STUNKY, SKUNTANK, CROAGUNK, TOXICROAK, GOOMY, SLIGGOO, GOODRA | - | - | - | GOODRA 70 (52, 83) |
| Sonorous Path | SHINX 11-14, LUXIO 26-29, LUXRAY 37-40, TEDDIURSA 26-29, URSARING 37-40 | - | - | HERACROSS / BRONZOR | - |
| Lonely Spring | PSYDUCK 29-32, GOLDUCK, CARNIVINE 37-40; also HERACROSS | - | - | CHERUBI 21-24, CHERRIM 37-40 / BRONZOR | CARNIVINE 52 (85, 59; one page says 57); BRONZONG 55 (82, 52) |
| Clamberclaw Cliffs | GLIGAR 39-42, GIBLE 20-23, GEODUDE, GRAVELER; GASTLY, HAUNTER night; also BRONZOR, BRONZONG, GABITE, MAGNEZONE | - | - | - | GABITE 56 (56, 51); GLIGAR (58, 44), level unsure |
| Celestica Ruins | NOSEPASS, SUDOWOODO, GLIGAR, GRAVELER 39-42, GEODUDE; GASTLY, HAUNTER, MISDREAVUS 39-42 night; also BRONZOR, BRONZONG | - | - | ore: BONSLY; also BURMY, WORMADAM in the trees | - |
| Celestica Trail | ONIX, RHYDON, HIPPOWDON, CHIMECHO 43-46, RHYHORN 38-41, HIPPOPOTAS 30-33; also SNEASEL, MAGNEZONE | - | - | ore: GRAVELER | STEELIX 60 (60, 65); GLISCOR 77 (57, 56), on the cliffs above |
| Primeval Grotto | NOSEPASS 53-56; also SCYTHER, GLIGAR, GLISCOR, SNEASEL | - | GYARADOS | ore: NOSEPASS, BRONZOR; also CHERUBI, CHERRIM | PROBOPASS 73 (44, 61); RHYPERIOR 74 (31, 59), above the west lake |
| Sacred Plaza | CHINGLING, CHIMECHO 53-56, VOLTORB 39-42 and 55-58, SHINX, LUXIO, LUXRAY 35-38, ROTOM 39-42, RHYHORN 38-41, RHYDON 53-56, GRAVELER; HAUNTER, MISDREAVUS night; also RHYPERIOR; GASTLY night | - | - | - | LUXRAY 55 (36, 48) |
| Stonetooth Rows | BRONZOR 29-32, BRONZONG, ROTOM 43-46; MISDREAVUS 43-46 night | - | - | ore: GRAVELER | MISMAGIUS 61 night (20, 58) |
| Bolderoll Ravine | GEODUDE 21-24, GRAVELER 43-46, MACHOP 24-27, MACHOKE 43-46; GASTLY, HAUNTER night | - | - | CHERUBI, CHERRIM | GOLEM 60 (15, 70) |
| Fabled Spring | CLEFFA, CLEFAIRY 43-46 night, BUDEW, ROSELIA 43-46; also MAGNEZONE | - | BASCULIN 43-46; also MAGIKARP | CHERUBI, CHERRIM | CLEFABLE 62 night (26, 92) |
| Cloudcap Pass | ELEKID, ELECTABUZZ 53-56, LUXIO 26-29, LUXRAY 53-56; also MACHOP, MACHOKE | - | - | ore: NOSEPASS | ELECTIVIRE 69 (31, 36) |
| Sudden crowds | YANMEGA, LUXRAY, GOLBAT (Lookout), URSARING 62-64 (Sonorous Path), GABITE and GLIGAR (Cliffs) |  |  |  |  |
| Rips in time | the ROWLET line, EEVEE, JOLTEON, SYLVEON, AMBIPOM, OCTILLERY, DRAPION, DUSCLOPS, DUSKNOIR, MAGMAR, MAGMORTAR, CRANIDOS, RAMPARDOS, SHIELDON, BASTIODON |  |  |  |  |

Every big one the pages name in this area now has its spot in the table; only GLIGAR's level is missing.

### Lying about, hidden, people
- UNOWN: C Celestica Ruins, F and J Ancient Quarry, L Wayward Cave, P Fabled Spring.
- Old verses: 8 Lonely Spring (cliff above the camp), 11 Temple (east of the stairs), 16 Sacred Plaza (cliff above),
  18 Fabled Spring (by the tree in the left alcove). Twenty wisps. A MOON STONE at Fabled Spring at every full moon after
  request 67.
- Plates: TOXIC (SNEASLER), ZAP (ELECTRODE), DREAD (CRESSELIA), LEGEND (ARCEUS), SPOOKY (VOLO).
- People: INGO, MELLI, ESHIM (65), GULLY (68), WANDA (69), SENKI (87), the balloon man (105).
- What grows and lies there. Trees with the leaf things: most by Lonely Spring, then Fabled Spring, one each in Wayward Wood and on Sonorous Path. RAZZ and CHESTO at Fabled Spring; HOPO in Wayward
  Wood and Bolderoll Ravine; SITRUS and ORAN on Clamberclaw Cliffs. DAWN STONES at Fabled Spring (most), the Cliffs, Quarry, Sonorous Path, Celestica Ruins, Stonetooth Rows; DUSK STONES by Lonely Spring,
  in Primeval Grotto, Bolderoll Ravine, Celestica Trail, Cloudcap Pass; SHINY STONES in Wayward Wood and the Grotto. Crates and chests at Celestica Ruins (some hide a POKéMON), the Plaza, a few in the Grotto.

---

## 7. Alabaster Icelands

The fifth area: all of SINNOH's north, under snow. High white mountains ring a low plain; a lake shaped like a keyhole
lies at the top; an old temple stands on a shelf in the north-east.

- **Weather** (chance): sunny 40, snow 25, snowstorm 20, cloudy 15.
- **Colours**: white and pale blue snow, dark green firs in the south and west valleys, blue-green ice, grey stone; warm orange
  only in the clan's lamps and the hot springs' steam.
- **Levels in the game**: 26 to 46 near the gate, 45 to 56 in the middle, 47 to 62 in the west, 62 to 85 for the big ones.

### The rough grid
Names stand roughly where the places are; the positions in the places table are the better ones. `~` water, `^` high.

```
      0        20        40        60        80       100 (%)
  0  ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ SNOWPOINT TEMPLE ^ ^
 10  ^ ^ ^ ^ ^ ^ ^  Lake Acuity  ^ cave ^ ^ ^ valley pond
 20  ^ ^ Glacier ^ ^ ~(isle)~ ^ ^ PEARL ^ ^ ^ ^ ^ ^ ^ ^
 30  ^ ^ Terrace . ^  ~~~ice river~= SETTLEMENT ^ ^ ^ ^
 40  ^ Hot Spring ^ Avalugg's  ^ ~~~~ ^  Heart's Crag o ^
 50  ^ ICEPEAK ARENA  Legacy [ice] ^ ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
 60  ^ Arena's  ^ ^ [ice blocks] . . ^ ^ ^ ^ ^ ^ ^ ^ ^ ^
 70  ^ Approach t ^  Bonechill Wastes . ^ ^ ^ ^ ^ ^ ^ ^
 80  Avalanche ^ ^ ^ ^ Whiteout t t )Crevasse( ^ ^ ^ ^
 90  Slopes ^ Icebound Falls ^ Camp t  gate ^ ^ ^ ^ ^ ^
```

### A finer sketch
Worked out by us from the game's own area map: 64 letters across, 32 down, so one letter is about 1.6 by 3 per cent (3 x 4 of our tiles).
It is coarse: good for shapes, not for single trees.
`~` water or ice river, `#` steep, `.` gentler snow. Heights: take them from the table.

```
................................................................
.....................#####..............#.......................
......####################....~......#####U...###.##............
.....#####################.~~~~~~~...################...###.....
......####################.~~~R~~~~..################...####....
......#####################~~~~~~~~.......#######...#.....##....
........##################..~~~~###........#######........##....
.........###############.###.~~.####......##...#..........##....
..........##.##########...Q..~~.####.......#.......##....###....
...............########..~~~~~~~..........S~~......##.....##....
...............####...##..######~~~~~....~~~~~~..#####...###....
..............###.....##P#######...........~~~~~.#####..........
............####O#....########.#.............~~~..#T##....#.....
............######....######.........F.....##..~~.####~~~.......
............#..###...##.####..............####..~~.###~.........
.....###......N###....#...................#####.....###.........
....####...#.#.##.........................####......#####.......
....###......L###....###..#................####...########......
...###....##.##...###.#...##.......#.#.....###....##..#####.....
...###....######..#######.#.#.#####E.#.......###########........
....##...######K#########..#############......######.###.##.....
....##...#########.######.#####...######......#######...##......
.....#...########..#####...###......####......#####......##.....
.....##..#####.......##....#H#........##.....####...............
.....##.######.....######.####.......#####.########.............
.....##..I####J#.######G#####...##################..............
.....##....##################...##C###.####D####................
......##....###.#############..################.................
.....###...####.###..#########..#B###..########.................
...........###..###....###.###.....A...#######..................
................##..............................................
................................................................
```
A South gate, B Snowfields Camp, C Whiteout Valley, D Crevasse Passage, E Bonechill Wastes, F Avalugg's Legacy, G Icebound Falls,
H Hibernal Cave, I Avalanche Slopes, J Ice Column Chamber, K Arena's Approach, L Icepeak Camp, N Icepeak Arena, O Snowfall Hot Spring,
P Glacier Terrace, Q Secret Hollow, R Lake Acuity, S Pearl Settlement, T Heart's Crag, U Snowpoint Temple.

### The places
| Place | Where (%) | Joins | Shape and look |
|---|---|---|---|
| South gate | (55, 92) | Out to the Coronet Highlands' north-west gate (suggest); north-west Snowfields Camp | A snow-filled cutting |
| **Snowfields Camp** | (52, 89) | South-east South gate; north Whiteout Valley | Tents with furs. SABI stands on a ledge to its west, once |
| **Whiteout Valley** | (54, 83) | South Snowfields Camp; north Bonechill Wastes; east Crevasse Passage (cave mouth at the valley's east end) | A narrow valley, firs both sides. Height about 37 |
| **Crevasse Passage** | (68, 84) | West Whiteout Valley (cave mouth at the valley's east end); north-west Bonechill Wastes (the cave's other mouth) | A short cave way; one large room in the middle with ore in it |
| **Bonechill Wastes** | (56, 62) | South Whiteout Valley; south-east Crevasse Passage (the cave's other mouth); north Avalugg's Legacy; south-west Hibernal Cave (cave); west Arena's Approach (through a neck with firs, about (38, 64)) | The great open plain: snow, cracks in the ice, blue ice blocks. A **big round hole** in the snow drops into Icepeak Cavern. TORNADUS in snowstorms. Height 31; the holes and caves below 12 to 20 |
| **Avalugg's Legacy** | (58, 43), ice blocks at (51 to 62, 58 to 67) | South Bonechill Wastes; west Glacier Terrace; north-east Pearl Settlement (a stone bridge over the ice river (62, 32)); north Lake Acuity (up the frozen river) | A **towering block of old ice**, blue and flat-topped, left (they say) by an AVALUGG. The top is reached only by BRAVIARY: the last wall leans out, and SNEASLER can not hold on. The ETERNAL ICE is there. Height ground 30 |
| **Icebound Falls** | (36, 81); it runs (31 to 42, 72 to 86) | North-east Hibernal Cave (cave); north-west Arena's Approach | A hook-shaped valley with a **frozen waterfall** at its south end. CRAIG waits at its foot. Height floor 30, top 69 to 86 |
| **Hibernal Cave** | (45, 72) | North-east Bonechill Wastes (cave); south-west Icebound Falls (cave) | See Caves below |
| **Avalanche Slopes** | (15, 81) | North-east Arena's Approach; east Ice Column Chamber (cave mouth) | Steep empty snow in the far south-west. The alpha GARCHOMP, the strongest wild one in Hisui. ALOLAN VULPIX were loose here. Height 23 to 69, mostly 50 |
| **Ice Column Chamber** | (23, 80), under ground; mouth at the Slopes' north-east end | West Avalanche Slopes (cave mouth) | See Caves below |
| **Arena's Approach** | (24, 64); it runs (14 to 40, 55 to 69) | East Bonechill Wastes (through a neck with firs, about (38, 64)); south-east Icebound Falls; south-west Avalanche Slopes; north Icepeak Camp | A long valley of firs leading up to the arena. Height about 32 |
| **Icepeak Camp** | (21, 55) | South Arena's Approach; north Icepeak Arena (slope) | Second camp (after request 78). Height 54 to 66 |
| **Icepeak Arena** | (22, 47) | South Icepeak Camp (slope); north-east Snowfall Hot Spring (cliff, glazed with ice until AVALUGG is calm [ours]) | A **bowl of ice** ringed by ice peaks; a stone altar before it. AVALUGG |
| **Snowfall Hot Spring** | (26, 40) | South-west Icepeak Arena (cliff, glazed until AVALUGG is calm [ours]); east Glacier Terrace (cliff, SNEASLER [ours]) | A steaming pool in the snow, POKéMON sitting in it. Height about 51 |
| **Glacier Terrace** | (38, 36): woods (36 to 45, 33 to 46), steps north (30 to 38, 16 to 32) | West Snowfall Hot Spring (cliff, SNEASLER [ours]); east Avalugg's Legacy; north-east Secret Hollow (rocks to break; the spot unsure); north-east Lake Acuity (climb) | Broad steps of ice. Height woods 30, steps 60 to 81 |
| **Secret Hollow** | unsure, about (42, 27) | South-west Glacier Terrace (rocks to break; the spot unsure) | One small cave |
| **Lake Acuity** | (48, 14), isle (48, 13) | South-west Glacier Terrace (climb); south Avalugg's Legacy (up the frozen river); east Snowpoint Temple (the shelf between them) | Keyhole-shaped lake, half ice; **Acuity Cavern** on the isle. Height 103 to 107 |
| **Pearl Settlement** | (66, 29), up to (68, 23) | South-west Avalugg's Legacy (a stone bridge over the ice river (62, 32)); north Snowpoint Temple (cliff); south-east Heart's Crag (along the ice river) | See below. Height 25 to 53 |
| **Heart's Crag** | (81, 40), pond (86, 43) | North-west Pearl Settlement (along the ice river) | A quiet valley with a pond; GARDEVOIR. An open pond valley further north (76, 15). Height 31 |
| **Snowpoint Temple** | (68, 6), cave mouth (63, 10) | West Lake Acuity (the shelf between them); south Pearl Settlement (cliff) | See below. Height the shelf 109 |

### Caves
- **Icepeak Cavern** is really separate pieces with the same name, all of blue ice, each entered by a round hole in the ground. *Under the
  Wastes*: a long passage from west to east with an entrance at each end; in the middle a hub with four ice columns, two
  thick and two thin, and a round side room (ZORUA). At one passage's south end stands the **Ice Rock** (EEVEE becomes GLACEON). *Under Arena's
  Approach*: the smallest piece, one or two rooms. A third, small piece lies high up by
  Icepeak Arena, about (35, 45): BERGMITE, MISDREAVUS, ZORUA. Its hole is on Glacier Terrace's side and it is a dead end: no way through to the arena [ours]. The big one under the Wastes covers (51 to 64, 54 to 62).
- **Ice Column Chamber**: an L-shaped cave, door at the north-east end of Avalanche Slopes; a narrow way south with one column
  in it that makes a small loop. Alpha FROSLASS.
- **Hibernal Cave**: a short way through the mountain between the Wastes and Icebound Falls; pictures of nobles and legends
  scratched on its wall.
- A cave at Lake Acuity's shore is blocked by rocks you can break (a wisp in it).

### Pearl Settlement
- Home of the PEARL CLAN, who hold space dear. IRIDA leads it. 23 people (one wiki's count).
- Round tents and huts on **a stair of cliffs**, joined by one sloping stone path, banners in the clan's pink-white and
  lamps; at the very top a **hot spring**. Two portraits in each home, as in the other settlement. The clan's people by name:
  HECTAR, URB, AMBIT, INMAN, DOMINIA, REMA, LATI, MILLE, METO, REGIO, VICUS, FORA, FONS, LEUCA, COLLEUM, TOPARCH, COMI, PLATEA, NOMO, HUMI, NIMIO, ASTY,
  VALLIS, MONA, CAEL (sorted by us: their names are about space and place).
- No shop. IRIDA fights here in request 90. No UNOWN noted inside.
- Suggest **3 x 5 screens**, four terraces with stairs, 7 homes, 3 to enter, the pool at the top.

### Snowpoint Temple
- Grey stone, five levels counting the roof, and a cellar. Its ground floor has rows of stone statues that face each
  other.
- **Way up**: keep left through the first room, stairs, round to the right twice, stairs, then three **statue doors**. Beside each
  door are plates for ROCK, STEEL and ICE; the statues look at one another, and the order is the order of their looks:
  begin with the one nobody looks at, and follow each one's eyes. Some statues stand behind walls or are seen through windows.
| Door | Statues | Order |
|---|---|---|
| 1 | 3 | ROCK, STEEL, ICE |
| 2 | 5 | ICE, ROCK, STEEL, ROCK, ICE |
| 3 | 6 | STEEL, ICE, ROCK, ICE, STEEL, ROCK |
- Door 1 is one floor above the way in. At door 2 some statues are only there to mislead: they do not count. At door 3 the statues are behind walls or windows.
- Then stairs with the alpha GALLADE on guard, a long stair, a zig-zag passage, SABI; and the **roof**, open to the sky, with BRAVIARY.
- **Cellar**: from the door keep left, pass the stairs, right along the corridor to a dead end. With the STONE, IRON and
  ICICLE plates its wall opens on REGIGIGAS.
- Suggest: hall 2 x 2, three puzzle floors 2 x 2 each, roof 1.5 x 1.5, cellar 1 x 3 and chamber 1.5 x 1.5. (Our SINNOH has its
  SNOWPOINT TEMPLE: match the outside.)

### Suggested tile maps
| Map | Screens | Takes in | Edges |
|---|---|---|---|
| Icelands South | 4 x 4 | gate, camp, Whiteout Valley | S the Coronet Highlands (road); N Bonechill Wastes; E Bonechill Wastes (Crevasse Passage) |
| Bonechill Wastes | 5 x 4 | plain, hole, Avalugg's Legacy | S Icelands South; W Icelands South (Crevasse Passage); W South-west (Hibernal Cave); W Icepeak (neck with firs); W Glacier Terrace; N Lake Acuity (frozen river); N Pearl Settlement (stone bridge) |
| South-west | 6 x 4 | Falls, Avalanche Slopes | E Bonechill Wastes (Hibernal Cave); N Icepeak |
| Icepeak | 4 x 5 | Approach, camp, arena, hot spring | E Bonechill Wastes (neck with firs); S South-west; N Glacier Terrace (cliff) |
| Glacier Terrace | 4 x 3 | steps, side valley, Secret Hollow | E Bonechill Wastes; S Icepeak (cliff); N Lake Acuity (climb) |
| Lake Acuity | 4 x 4 + 1 x 1.5 | lake, cavern | S Bonechill Wastes (frozen river); S Glacier Terrace (climb); E Snowpoint shelf and Temple (shelf) |
| Pearl Settlement | 3 x 5 | the clan | S Bonechill Wastes (stone bridge); N Snowpoint shelf and Temple (cliff); E Heart's Crag |
| Heart's Crag | 4 x 4 | valley, ponds | W Pearl Settlement |
| Snowpoint shelf and Temple | 3 x 2 + seven inside maps | - | W Lake Acuity (shelf); S Pearl Settlement (cliff) |
| Caves | Cavern east 5 x 2, Cavern west 2 x 2, Ice Column 2 x 2, Crevasse 3 x 1.5, Hibernal 2 x 1, Hollow 1 x 1 | | |

### Wild POKéMON
| Place | On the ground | In the air | Water | Trees / ore | Big one always there |
|---|---|---|---|---|---|
| Whiteout Valley | AIPOM 43-46, SNORUNT 38-41 | - | - | BURMY, WORMADAM 43-46 / BERGMITE 33-36 | - |
| Bonechill Wastes | SWINUB 29-32, PILOSWINE 43-46, BERGMITE, BUNEARY, LOPUNNY, AIPOM 43-46, SNOVER 36-39, ABOMASNOW 49-52, SNORUNT 38-41, GLALIE 53-56; GASTLY, HAUNTER 36-39, FROSLASS 53-56, DRIFLOON, DRIFBLIM 49-52 night; also ZORUA, ZOROARK (in the caves below) | - | - | ore: SNORUNT, GLALIE | GLALIE 62 (57, 63), ABOMASNOW 68 (66, 55), SWINUB 62 (47, 58) |
| Avalugg's Legacy | BERGMITE 33-36, AVALUGG, PILOSWINE, GLALIE, BIBAREL 45-48, SWINUB; DRIFBLIM, FROSLASS 45-48 night; also SNORUNT, SNOVER, ABOMASNOW | - | - | - | MAMOSWINE 68 (60, 44), SNEASEL 61 (48, 42) |
| Icebound Falls | MACHOP 33-36, MACHOKE, RIOLU 47-50, LUCARIO (snowstorm), ELEKID, ELECTABUZZ 47-50 | CROBAT 49-52 | - | ore: yes | ELECTABUZZ 65 (32, 77), LUCARIO 70 (29, 89), on the height |
| Avalanche Slopes | AIPOM, AMBIPOM, HAPPINY, CHANSEY, BLISSEY, LICKITUNG, LICKILICKY, PILOSWINE, GLALIE 59-62, SWINUB 29-32, GIBLE 20-23, GABITE 44-47, SNORUNT; DUSKULL, DUSCLOPS, FROSLASS night | - | - | - | GARCHOMP 85 (14, 91) |
| Arena's Approach | MACHOP 24-27, MACHOKE, GLIGAR, LICKITUNG, MUNCHLAX, SNORLAX, RIOLU, LUCARIO, BUNEARY, LOPUNNY, AIPOM 47-50, BERGMITE, ELEKID, ELECTABUZZ (cloud, snow); DUSKULL, DUSCLOPS night; also AMBIPOM | - | - | ore: SNORUNT, GLALIE | MACHAMP 70 (31, 50), PILOSWINE 65 (36, 62) |
| Snowfall Hot Spring | MACHOP, MACHOKE, LICKITUNG, MUNCHLAX, SNORLAX, RIOLU, LUCARIO, BUNEARY, LOPUNNY, AIPOM 47-50 | - | - | - | - |
| Glacier Terrace | GLIGAR 49-52 day, AIPOM, SNOVER 36-39, SNEASEL, ABOMASNOW 49-52; DRIFLOON, DRIFBLIM night; also GLAMEOW, PURUGLY | - | - | ore: SNORUNT, GLALIE | - |
| Lake Acuity | ABRA 12-15, KADABRA, CHINGLING, CHIMECHO, BRONZOR, BRONZONG 49-52; also ZOROARK | RUFFLET 49-52 | BASCULIN 53-56 | - | CHIMECHO 65 (41, 21) |
| Heart's Crag | RALTS 16-19, KIRLIA 26-29 day, AIPOM, AMBIPOM 53-56; DRIFLOON, DRIFBLIM night | RUFFLET 50-53 | BASCULIN 49-52 | ore: yes | GARDEVOIR 70 (83, 40), day (one page: night) |
| Pearl Settlement's cliffs | - | - | - | ore: SNORUNT, GLALIE 49-52 | - |
| Icepeak Cavern | BERGMITE 33-36, MISDREAVUS, ZORUA 26-29, ZOROARK 49-52 | - | - | - | - |
| Ice Column Chamber | BERGMITE, MISDREAVUS 59-62 | - | - | - | FROSLASS 72 (23, 86) |
| Crevasse Passage, Secret Hollow | BERGMITE | - | - | ore | - |
| Snowpoint Temple | GRAVELER 59-62, BRONZOR, BRONZONG 51-54, RALTS, KIRLIA, GLALIE 53-56; FROSLASS night | ZUBAT, GOLBAT | - | - | GALLADE 70 |
| Sudden crowds | MAMOSWINE and MISDREAVUS (Avalanche Slopes), BRAVIARY 55-57 and GARDEVOIR (Lake Acuity) |  |  |  |  |
| Rips in time | ESPEON, GLACEON, SCIZOR, the OSHAWOTT line |  |  |  |  |

### Lying about, hidden, people
- UNOWN: O Ice Column Chamber, T Avalugg's Legacy, U Heart's Crag, Y Icebound Falls, and the exclamation mark at Snowfall Hot
  Spring.
- Old verses: 6 Hibernal Cave (before the wall pictures), 7 Lake Acuity (south-east cliff), 12 Icepeak Cavern (a corner), 20 Bonechill
  Wastes (cliff above the hole, on the east). Twenty wisps. A TORN JOURNAL and an OLD JOURNAL on Avalanche Slopes (request 82).
- Plates: SKY (BRAVIARY), ICICLE (AVALUGG), BLANK (REGIGIGAS).
- People: GAERIC, SABI, PIPPA (74), MOREL (76), BRICE and CRAIG (78, 81), the balloon man (79), KEAKA (83), WANDA (86).
- What grows and lies there. ASPEAR in Whiteout Valley and the Wastes; HOPO on Avalanche Slopes, Arena's Approach, at Icebound Falls, Glacier Terrace; CHESTO by the Pearl Settlement; SITRUS and ORAN on Snowpoint's
  shelf. SHINY STONES in the Wastes (most), on the Slopes, the Approach, in Whiteout Valley; DUSK STONES at Icebound Falls, the Wastes, Lake Acuity, Heart's Crag, Snowpoint; DAWN STONES at Avalugg's Legacy, on the Slopes.

---

## 8. The Ancient Retreat

- Joins: suggest a hidden track east to Windbreak Stand in the Cobalt Coastlands (it lies between that area and the Highlands).
- **Look**: you come in through a gap in the hill, hardly wider than you are, with turf underfoot and bare stone on both sides. Then the ground opens: a small river, a
  few boards laid over it, and on the far bank a single house where the trees stop. Some fans think CELESTIC TOWN will be built on this spot (unsure).
- Suggest **2 x 2 screens** and one room. Lush green, still water, flowers and small garden plots, soft light.
- **COGITA** lives alone in it. Outside: a work bench, a storage box, and an ABRA that looks after your boxes. VOLO sells goods here
  while you are cast out of the village. Inside the house: not described by any page (unsure).
- Used for: the shelter (mission 13), the making of the RED CHAIN's plan, the hints for the last plates (19), the PIXIE PLATE for 3
  WOOD (26), the four genies and the REVEAL GLASS (request 94).


---

## 9. The story, scene by scene

### Gates
| To enter | Needs in the game |
|---|---|
| The village's east gate | A starter in hand (mission 2); VOLO's first battle stands before it |
| The bridge at the foot of Aspiration Hill | 1 star in the SURVEY CORPS (500 points of research) |
| Crimson Mirelands | 2 stars (1,800) and mission 7 done |
| Cobalt Coastlands | 3 stars (3,500) and mission 9 |
| Coronet Highlands | 4 stars (6,000) and mission 10 |
| Alabaster Icelands | 5 stars (8,500) and mission 11 |
| Deep water; cliffs; the air | BASCULEGION (mission 10); SNEASLER (11); BRAVIARY (12) |
| Jumps and speed; buried things | WYRDEER (7); URSALUNA (8) |
| Hall of Origin | every other POKéMON of the region caught; PHIONE, MANAPHY, SHAYMIN and DARKRAI are not asked for |

**Ours**: a star for each noble calmed, in place of research points. No number of catches is asked for anywhere.

| Our gate | Needs |
|---|---|
| The village's east gate | The starter; VOLO's first battle |
| The bridge at Aspiration Hill | REI or AKARI beaten (mission 5); then the guard steps aside |
| Crimson Mirelands | KLEAVOR calm (mission 7) |
| Cobalt Coastlands | LILLIGANT calm (mission 9) |
| The sea, the rivers, every road by water | BASCULEGION (mission 10) |
| Coronet Highlands | ARCANINE calm (mission 10); the south-west gate by water only with ELECTRODE calm |
| Alabaster Icelands | ELECTRODE calm (mission 11) |
| Ancient Retreat | AVALUGG calm and the sky red (mission 13) |
| Verity Cavern | COGITA's word (mission 13) |
| Valor Cavern | MESPRIT's plume (mission 14) |
| Acuity Cavern | AZELF's fang (mission 15) |
| The inner room of the Shrouded Ruins | UXIE's claw, with the other two (mission 16) |
| The Stone Portal | the RED CHAIN (mission 16) |
| The Temple | BENI beaten (mission 17) |
| The Temple's far end | KAMADO beaten, then the ORIGIN BALL (mission 18) |
| Hall of Origin | VOLO beaten and all the plates in hand (mission 27). The owner may prefer the game's rule |

The rides open as in the table above, with the mission named there. SURF, ROCK CLIMB and the rest from your own team open with the ride that does the same, not before; FLY goes only to marks you have been to. The whole path, with every way round, is in "Choke points".

### The missions to the credits
1. **From the sky.** A voice sends you off to find every POKéMON; you wake on Prelude Beach with a strange phone, three small
   POKéMON sniffing at you and LAVENTON running after them. You catch the three for him in the clearing: CYNDAQUIL by the boulders on
   the right, OSHAWOTT in the pool on the left, ROWLET on the slope ahead. In the village people stare; at the Wallflower BENI is cool and you
   meet REI or AKARI. CYLLENE sets you a trial, and you are given a place to sleep.
2. **The trial.** You choose one of the three and get 20 POKé BALLS. VOLO battles you at the gate. In the Fieldlands you catch a
   BIDOOF, a STARLY and a SHINX. You get the uniform and meet KAMADO.
3. **Settling in.** 3,000 money; you make your first ball at the Craftworks and pick up clothes from ANTHE.
4. **First research.** You are given a crafting kit and learn to make potions out on Horseshoe Plains; back with your first pages (the game gives a star for them; ours come from the nobles),
   you are treated to dinner.
5. **The big KRICKETUNE.** REI or AKARI battles you; ZISU teaches the quick and the strong style; VOLO springs out at you; the guard opens the bridge. MAI of
   the DIAMOND CLAN tests you, and together you see off an alpha KRICKETUNE on Deertrack Heights. A camp is built there.
6. **Two clans, one hall.** ADAMAN and IRIDA quarrel outside GALAXY HALL. The lord KLEAVOR has gone mad, and the two clans and KAMADO turn to you. Until then PEARL CLAN watchers keep both ways into The Heartwood shut [ours].
7. **KLEAVOR.** Across the river, by the dam and its alpha BIBAREL, or by the Worn Bridge and Oreburrow Tunnel and its alpha
   GRAVELER. LIAN battles you, then a balm is made of what the lord likes best. You get the CELESTICA FLUTE and WYRDEER. IRIDA
   tests you. You throw balm at KLEAVOR until he is himself again; he leaves you a plate.
8. **LILLIGANT.** In the Mirelands CALABA of the PEARL CLAN turns you away until you bring back a piece of wall that COIN has
   stolen; VOLO battles you by the ruins. You win URSALUNA, whose nose finds AREZU north of Scarlet Bog. ADAMAN has the balm; you climb
   to Brava Arena and calm the dancing lady.
9. **New faces.** New settlers land at Prelude Beach; AREZU comes to cut hair in the village.
10. **ARCANINE.** In the Coastlands IRIDA battles you. PALINA, at Veilstone Cape, tells you that her old lord died and that his young heir is the
    one in a frenzy. ISCAN, who fears ghosts, asks for a DUSCLOPS from Deadwood Haunt; then BASCULEGION carries you. The three MISS FORTUNES
    steal and run to Firespit Island; you beat all three in a row, then calm the new ARCANINE.
11. **ELECTRODE.** ADAMAN battles you in the village; before that INGO lets nobody into Wayward Cave [ours]. IRIDA has a word at the Training Grounds. INGO leads you through Wayward Cave while MELLI puts the torches out
    and they are lit again; MELLI battles you, VOLO turns up in the Quarry, INGO battles you. SNEASLER carries you up. MELLI
    stands before Moonview Arena and fights with three at once; then the balls of lightning.
12. **AVALUGG.** REI or AKARI battles you, then GAERIC. SABI, a child, waits on a ledge west of the first camp and flies off to Snowpoint Temple; you
    climb it, battle her and then BRAVIARY. You fetch the ETERNAL ICE, meet GAERIC and VOLO before the arena, and calm the last lord,
    as big as a hill.
13. **Cast out.** All five are calm, and the sky turns red. KAMADO blames you and sends you away; CYLLENE walks you to the gate. LIAN and MAI cannot
    take you in. VOLO brings you to COGITA, who tells you of three lakes and a chain. You choose who goes with you: ADAMAN (then DIALGA comes
    first) or IRIDA (PALKIA first). The village's services are shut to you meanwhile.
14. **Verity.** The phone opens the cavern's wall. An alpha GOODRA; then MESPRIT asks you questions (no answer is wrong) and gives a
    plume.
15. **Valor.** An alpha OVERQWIL; then AZELF, who vanishes and comes back while you throw balms; a fang.
16. **Acuity.** An alpha ZOROARK; then UXIE's riddle, how many eyes: COMBEE 6, ZUBAT 0, UNOWN 1, MAGNETON 3, DUSCLOPS 1, so 60131. A
    claw. (14, 15, 16 in this order: the plume opens Valor's wall and the fang opens Acuity's [ours]. The game leaves the order free.) At the Shrouded Ruins the three make the **RED CHAIN**, and VOLO brings word that KAMADO marches
    on the peak.
17. **On the mountain.** A MAX REVIVE from an admirer at the gate; Summit Camp; BENI bars the Stone Portal, KAMADO the Temple. KAMADO yields and gives you
    10 ULTRA BALLS. The first of the two dragons comes and you catch it; then the other tears its way out of the rift, and all fall back. The mountain shakes, and the fallen rock before the cave in Primeval Grotto comes loose [ours].
18. **The other one.** LAVENTON has a plan. In Primeval Grotto you take ORIGIN ORE past CHARM; a new ball is made of it in the village.
    At the Temple the second dragon, in its ORIGIN form, is calmed with balms between its attacks, and caught. The sky heals; the Temple
    is a ruin now. A feast; the credits.

### After the credits
**In this order only [ours]:** COGITA gives one hint at a time, and the next place stays shut or empty until the plate before it is won. The requests of section 13 go on beside it.

19-20. VOLO asks you to look for the rest of the plates with him; COGITA gives the hints. An alpha VESPIQUEN 60 at Grueling Grove's pond has STONE.
21. The three lakes again: MESPRIT, AZELF and UXIE each wait in their cavern, and this time it is an ordinary battle, after which they can be caught. DRACO.
22. HEATRAN: balls of mud break its shield of fire. IRON.
23. CRESSELIA at Moonview Arena, with MELLI and CALABA there: she confuses you, so that your steps go the wrong way. DREAD.
24. REGIGIGAS under Snowpoint Temple, slow to start, with ADAMAN and SABI there. BLANK.
25. KAMADO on the jetty at Prelude Beach, one more match. FIST.
26. COGITA wants 3 WOOD and gives PIXIE. A broken statue in the old ruins by the Sacred Plaza (GIRATINA's at Celestica Ruins, we take it:
    unsure); then the Temple, where VOLO shows himself as the one behind the rift.
    He battles with six, and then **GIRATINA comes twice, with no rest between**. SPOOKY. The flute becomes the AZURE FLUTE. VOLO walks off
    beaten but not cured: he will go on looking for ARCEUS, and he does not mind how long it takes.
27. With all the others caught, play the flute at the Temple's end: a stair of light, the Hall of Origin, ARCEUS. You dodge and throw
    balms, it is not an ordinary battle. LEGEND.
28. **Daybreak** (the later update; requests 95 to 102, step by step in section 13): great crowds of POKéMON break out in every area, one after another, and MAI with
    her MUNCHLAX, the clans and your rival look into it with you; at the end you watch the sun rise together. Opens rematches and the Paths (section 10).

**Ours:** where the steps above say a legend is caught, the source is meant. Here only ENAMORUS is kept. Each of the others is fought, is calmed, and
goes back to its own home; the step, its plate and its prize are the same. Step 27 asks for all the plates and for VOLO beaten, not for catches.

### The visitor's version (suggest)
Our hero is a CHAMPION who comes by ship, not a nobody from the sky. The village's mistrust fits just as well: a stranger
with strong POKéMON lands on the day the rift grows. Change: the trial (you are tried because you are too strong, not too weak), the first catches
(a favour to LAVENTON), "you know nothing of POKéMON" lines. Nothing in the story needs another new region. That the ship has sailed into
the past has to be said once, by the captain: for instance that the sea was strange and the stars are the wrong ones tonight. A player who has not
seen anything but KANTO to SINNOH will know MOUNT CORONET; that is enough.

---

## 10. Battles

Levels are the game's; ours follow the player's strongest. **There are no ordinary trainers** in Hisui: only named people battle. A route needs some, so
suggest our own few: GALAXY TEAM guards and surveyors, clan folk near the settlements, GINKGO merchants; one to three to a map.

### The five nobles
A noble is this region's gym: find the warden, win the warden's trust, get the balm, then the arena. In the arena you **dodge
and throw balms** until its frenzy is spent; at moments you can also send out a POKéMON, and winning that battle leaves it dazed, open for more balms.

| # | Noble | Arena | Warden | Level, type | What it does in the arena | Moves in battle | Prize |
|---|---|---|---|---|---|---|---|
| 1 | KLEAVOR, Lord of the Woods | Grandtree | LIAN (PEARL) | 18, BUG ROCK | Chases you, rushes, throws rocks | AERIAL ACE, DOUBLE HIT, STEALTH ROCK, AIR SLASH | INSECT PLATE |
| 2 | LILLIGANT, Lady of the Ridge | Brava | AREZU (DIAMOND) | 30, GRASS FIGHTING | Dances; rings of force along the ground | STUN SPORE, POISON POWDER, ENERGY BALL, ROCK SMASH | MEADOW PLATE |
| 3 | ARCANINE, Lord of the Isles | Molten | PALINA (PEARL) | 36, FIRE ROCK | Charges; flames on the ground | FIRE FANG, ROCK SLIDE, RAGING FURY, CRUNCH | FLAME PLATE |
| 4 | ELECTRODE, Lord of the Hollow | Moonview | MELLI (DIAMOND) | 46, ELECTRIC GRASS | Sparks that follow you; rings of thunder | THUNDER WAVE, ENERGY BALL, THUNDERBOLT, THUNDER | ZAP PLATE |
| 5 | AVALUGG, Lord of the Tundra | Icepeak | GAERIC (PEARL) | 56, ICE ROCK | Waves of ice, following orbs, shards, one great beam | EARTH POWER, MOUNTAIN GALE, BLIZZARD, DOUBLE-EDGE | ICICLE PLATE |

Balms: FOREST, MARSH (from ADAMAN), VOLCANO (from IRIDA), MOUNTAIN (ADAMAN), SNOW (GAERIC); MYSTERIOUS BALM for ARCEUS. Also 3 or 4 EXP. CANDY M each;
for not being hit once an EXP. CANDY L (first three) or 3 GRIT PEBBLES (last two).
**Second matches** (after the story, level 70): KLEAVOR STONE AXE, AIR SLASH, X-SCISSOR, CLOSE COMBAT; LILLIGANT VICTORY DANCE, PETAL
DANCE, DRAIN PUNCH, GIGA IMPACT; ARCANINE RAGING FURY, STONE EDGE, CRUNCH, WILD CHARGE; ELECTRODE CHLOROBLAST, THUNDER, HYPER BEAM,
THUNDER WAVE; AVALUGG MOUNTAIN GALE, HIGH HORSEPOWER, STONE EDGE, IRON HEAD.

### The five you ride
| POKéMON | Carries you over | Warden | How you win it |
|---|---|---|---|
| WYRDEER | Land, fast; jumps | MAI (DIAMOND) | Mission 7. MIND PLATE |
| URSALUNA | Land; finds buried things | CALABA (PEARL) | Battle at Sludge Mound. EARTH PLATE |
| BASCULEGION | Water | ISCAN (DIAMOND) | The DUSCLOPS, then Ginkgo Landing. SPLASH PLATE |
| SNEASLER | Up cliffs | INGO (PEARL) | Beat INGO. TOXIC PLATE |
| BRAVIARY | Gliding through the air | SABI (DIAMOND) | Battle on Snowpoint Temple's roof. SKY PLATE |

PALINA, ISCAN and CALABA never battle you themselves.

### Story battles in order
| Mission | Who, where | Team |
|---|---|---|
| 2 | VOLO, the village's gate | TOGEPI 5 |
| 5 | REI or AKARI, the village | PIKACHU 9 |
| 5 | MAI, Fieldlands | MUNCHLAX 10 |
| 5 | Alpha, Deertrack Heights | KRICKETUNE 12 |
| 7 | LIAN | GOOMY 15 |
| 7 | IRIDA | GLACEON 17 |
| 7 | The noble | KLEAVOR 18 |
| 8 | REI or AKARI | MIME JR. 19, PIKACHU 19 or 20 |
| 8 | VOLO, by the ruins | TOGEPI 22, GIBLE 22 |
| 8 | COIN, the camp in the north | TOXICROAK 23 |
| 8 | Sludge Mound | URSALUNA 26 |
| 8 | The noble | LILLIGANT 30 |
| 10 | IRIDA | GLACEON 30, EEVEE 15 |
| 10 | The MISS FORTUNES, Firespit Island, back to back | CLOVER: ABOMASNOW 35. COIN: TOXICROAK 34. CHARM: RHYDON 34, GENGAR 35 |
| 10 | The noble | ARCANINE 36 |
| 11 | ADAMAN | LEAFEON 36, EEVEE 18 |
| 11 | MELLI | SKUNTANK 40 |
| 11 | INGO | MACHOKE 41, TANGELA 41, GLISCOR 42 |
| 11 | MELLI, three at once | SKUNTANK 44, ZUBAT 22, SKORUPI 22 |
| 11 | The noble | ELECTRODE 46 |
| 12 | REI or AKARI | MR. MIME 46, STARAVIA 46, PIKACHU 47 |
| 12 | GAERIC | GLALIE 48, FROSLASS 24 |
| 12 | SABI, Snowpoint Temple | RHYPERIOR 50, MAGMORTAR 30, ELECTIVIRE 30 |
| 12 | The temple's roof | BRAVIARY 54 |
| 12 | The noble | AVALUGG 56 |
| 14 to 16 | Alphas in the lake caverns | GOODRA 58; OVERQWIL 58; ZOROARK 58 |
| 17 | BENI, Stone Portal | MISMAGIUS 59, SNEASLER 59, GARDEVOIR 60, GALLADE 60 |
| 17 | KAMADO, the Temple | BRAVIARY 61, GOLEM 61, CLEFABLE 61, SNORLAX 62 |
| 17 | The first dragon | DIALGA or PALKIA 65 |
| 18 | CHARM, Primeval Grotto | RHYDON 61, GENGAR 62 |
| 18 | The second, in ORIGIN form | PALKIA or DIALGA 65 |
| 25 | KAMADO, the jetty | GOLEM, CLEFABLE, BRAVIARY, HERACROSS 65, SNORLAX 66 |
| 26 | **VOLO, the Temple** | SPIRITOMB, ROSERADE, TOGEKISS, ARCANINE, LUCARIO, GARCHOMP, all 68; then GIRATINA 70, then GIRATINA 70 in ORIGIN form |

The rival is REI (if you are the girl) or AKARI (if you are the boy), a fellow surveyor and a friend, never an enemy.

### The villains
- **VOLO**, the friendly merchant of the GINKGO GUILD, is behind it all. Besides his battles he turns up at the Mirelands' exit, in the Coastlands (where he
  tells the legend of the ten nobles), in the Quarry with INGO, and at Arena's Approach with GAERIC.
- **The MISS FORTUNES**, three bandit sisters who left the clans: CHARM (eldest), CLOVER, COIN (youngest). Later they roam the areas one at a time: COIN with
  TOXICROAK 37 to 64, CLOVER with ABOMASNOW 38 to 65, CHARM with RHYDON 37 to 64 and GENGAR 38 to 65, 3 levels higher at each step. Known spots:
  Celestica Trail (COIN), Hideaway Bay (CLOVER), Cottonsedge Prairie. COIN's prize is 3 STARDUST; the others' unsure.
- **KAMADO** is an opponent, not a villain: a chief afraid for his people.

### After the story, in the village (the Training Grounds unless noted)
| Who | Team |
|---|---|
| ZISU | AMBIPOM 57, HONCHKROW 57, LUXRAY 57, ZOROARK 58 |
| WENTON | MOTHIM 55, JOLTEON 55, GASTRODON 56 |
| BREN | WORMADAM 55, SYLVEON 55, GASTRODON 56 |
| INGO | ALAKAZAM, TANGROWTH, PROBOPASS, MACHAMP, MAGNEZONE 67, GLISCOR 68; again at 75 to 77; then KLEAVOR, WYRDEER, BASCULEGION 75 |
| SABI | RHYPERIOR 65, MAGMORTAR 50, ELECTIVIRE 50 |
| MAI | MUNCHLAX 60, WEAVILE 36, CROBAT 36 |
| RYE's LUCARIO | 62 |
| RESS | BIDOOF, SHINX, STARLY 62, later 63 |
| REI or AKARI, Ginkgo Landing (request 98) | CLEFAIRY 60, MR. MIME 61, STARAPTOR 61, a SINNOH starter's middle stage 62, PIKACHU 62 |
| REI or AKARI, later | CLEFAIRY 61, MR. MIME 62, STARAPTOR 62, the starter's last stage 63 (EMPOLEON if you took OSHAWOTT, TORTERRA if ROWLET, INFERNAPE if CYNDAQUIL), PIKACHU 63 |
| ADAMAN, near the Diamond Settlement (89) | LEAFEON 64, UMBREON 32, VAPOREON 32 |
| IRIDA, Pearl Settlement (90) | GLACEON 64, ESPEON 32, FLAREON 32 |
| ADAMAN, Ginkgo Landing (106) | LEAFEON 65, UMBREON 34, VAPOREON 34 |
| IRIDA, Diamond Settlement (107) | GLACEON 65, ESPEON 34, FLAREON 34 |
| KAMADO | GOLEM, CLEFABLE, BRAVIARY, HERACROSS 65, SNORLAX 66 |
| BENI | MISMAGIUS 63, SNEASLER 63, GARDEVOIR 64, GALLADE 64 |

**A second and endless match with the lords.** The **Eternal Battle Reverie**: once request 102 is done, sleep in your own bed and you dream of battles with no end, one big or
noble POKéMON after another, sorted by kind of opponent. In the game levels climb from 60 to 100 (100 from a streak of 20) and ARCEUS comes at a streak of 50. Suggest:
keep the bed and the streak, and let the foes start level with your strongest and stay at 2 above.

### The nearest thing to a League
There is no League, no Elite Four, no Hall of Fame. The **Path of Tenacity** at the Training Grounds is the nearest: three trainers one after another, no
healing, each sending out the whole team at once. Five rounds, 2 or 3 levels higher each time (rounds 2 to 4 are in the second table).
| Path | Round 1 | Round 5 |
|---|---|---|
| GALAXY | ZISU: RAPIDASH 62, LOPUNNY 62, INFERNAPE 63. BENI: MISMAGIUS 63, GARDEVOIR 64, GALLADE 64. KAMADO: GOLEM 64, HERACROSS 64, SNORLAX 65 | ZISU: RAPIDASH, STEELIX, LOPUNNY 75, DRIFBLIM, INFERNAPE 76. BENI: ROSERADE, MAGNEZONE, SNEASLER 76, GARDEVOIR, GALLADE 77. KAMADO: GOLEM, HERACROSS 77, PROBOPASS, URSALUNA 78, SNORLAX 79 |
| DIAMOND (after 106) | AREZU: LILLIGANT 63, BRONZOR 32. MELLI: SKUNTANK 64, GOLBAT 33. ADAMAN: LEAFEON 65, UMBREON 34, VAPOREON 34 | AREZU: LILLIGANT 73, BRONZONG 47, PURUGLY 47. MELLI: SKUNTANK 74, DRAPION 47, GOLBAT 48. ADAMAN: LEAFEON 75, the other two 50 |
| PEARL (after 107) | LIAN: SLIGGOO 63, SWINUB 32. GAERIC: GLALIE 64, FROSLASS 33. IRIDA: GLACEON 65, ESPEON 34, FLAREON 34 | LIAN: GOODRA 73, MAMOSWINE 47, WHISCASH 47. GAERIC: GLALIE 74, AVALUGG 47, FROSLASS 48. IRIDA: GLACEON 75, the other two 50 |

| Path | Round 2 | Round 3 | Round 4 |
|---|---|---|---|
| GALAXY | ZISU: RAPIDASH 64, LOPUNNY 65, INFERNAPE 65. BENI: ROSERADE 65, MAGNEZONE 65, GALLADE 66. KAMADO: GOLEM 67, HERACROSS 67, SNORLAX 68 | ZISU: RAPIDASH 67, STEELIX 67, LOPUNNY 68, INFERNAPE 68. BENI: ROSERADE 68, MAGNEZONE 68, GARDEVOIR 69, GALLADE 69. KAMADO: GOLEM, HERACROSS, URSALUNA 69, SNORLAX 70 | ZISU: RAPIDASH 70, STEELIX 71, LOPUNNY 71, INFERNAPE 72. BENI: ROSERADE 72, MAGNEZONE 72, GARDEVOIR 73, GALLADE 73. KAMADO: GOLEM 73, HERACROSS 74, URSALUNA 74, SNORLAX 75 |
| DIAMOND | AREZU: LILLIGANT 65, BRONZONG 34. MELLI: SKUNTANK 66, GOLBAT 36. ADAMAN: LEAFEON 67, UMBREON, VAPOREON 37 | AREZU: LILLIGANT 68, BRONZONG, PURUGLY 40. MELLI: SKUNTANK 69, DRAPION 41, GOLBAT 42. ADAMAN: LEAFEON 70, the other two 44 | AREZU: LILLIGANT 71, BRONZONG, PURUGLY 45. MELLI: SKUNTANK 72, DRAPION 46, GOLBAT 47. ADAMAN: LEAFEON 73, the other two 48 |
| PEARL | LIAN: GOODRA 65, PILOSWINE 34. GAERIC: GLALIE 66, FROSLASS 36. IRIDA: GLACEON 67, ESPEON, FLAREON 37 | LIAN: GOODRA 68, PILOSWINE, WHISCASH 40. GAERIC: GLALIE 69, AVALUGG 41, FROSLASS 42. IRIDA: GLACEON 70, the other two 44 | LIAN: GOODRA 71, PILOSWINE, WHISCASH 45. GAERIC: GLALIE 72, AVALUGG 46, FROSLASS 47. IRIDA: GLACEON 73, the other two 48 |

Prizes: candy and evolution stones. **Path of Solitude** (GARED, requests 108 to 122): one battle each, with one named kind of POKéMON alone: BIDOOF,
EEVEE, WORMADAM, ABRA, BLISSEY, SNEASEL, ROTOM, BASTIODON, ROSELIA, MAGIKARP; then ROSERADE, KLEAVOR, LILLIGANT, WURMPLE, KRICKETOT. Prize: a SEED OF
MASTERY and candy each.

Suggest the crown for our region: the second dragon at the Temple (mission 18) is the "League" that counts as finishing Hisui; VOLO is the after-game's hardest
trainer; ARCEUS is the very end.

---

## 11. Legendary POKéMON

| POKéMON | Level | Where | How |
|---|---|---|---|
| DIALGA, PALKIA | 65 | Temple of Sinnoh | Missions 17 and 18. After requests 89 and 90 (ADAMANT CRYSTAL, LUSTROUS GLOBE) the ORIGIN forms. Once ARCEUS is beaten both can be fought again in those forms at 85, as often as you like; the prize is 5 EXP. CANDY M, and 3 GRIT PEBBLES if you were not hit |
| MESPRIT, AZELF, UXIE | 70 | Verity, Valor, Acuity Caverns | Mission 21: an ordinary battle in each cavern, then a catch |
| HEATRAN | 70 | Lava Dome Sanctum | 22: balls of mud, then battle |
| CRESSELIA | 70 | Moonview Arena | 23: she turns your steps the wrong way |
| REGIGIGAS | 70 | under Snowpoint Temple | 24 |
| GIRATINA | 70 | Turnback Cave | Request 91, after VOLO. Leaves the GRISEOUS CORE |
| SHAYMIN | 70 | Floaro Gardens | Request 92: a muddy field is made to flower again. The game asked for a SWORD or SHIELD save |
| DARKRAI | 70 | Clamberclaw Cliffs, at night | Request 93. The game asked for a BRILLIANT DIAMOND or SHINING PEARL save |
| TORNADUS | 70 | Bonechill Wastes, in a snowstorm | Request 94. Dodge its whirlwinds; 2 hits break its guard |
| THUNDURUS | 70 | the sea from Sand's Reach to Lunker's Lair, in a thunderstorm | 94. On BASCULEGION; 1 hit |
| LANDORUS | 70 | Ramanas Island | 94, in sunny weather (one page says any). 3 hits |
| ENAMORUS | 70 | Scarlet Bog | 94, when COGITA has been shown the other three. 4 hits; she turns your steps the wrong way |
| MANAPHY, PHIONE | 50; three PHIONE | Seaside Hollow | Request 66: with a BUIZEL, a MANTYKE and an OVERQWIL in the party, ride out to sea in the evening past the sea arch; the cave opens |
| SPIRITOMB | 60 | Shrouded Ruins, at night | All 107 wisps (request 22) |
| ARCEUS | 75 | Hall of Origin | Mission 27 |

**Homes in our game.**

| Legend | Home | In Hisui |
|---|---|---|
| **ENAMORUS** | **Hisui: Scarlet Bog** | Met and caught here, after the other three genies have been shown to COGITA |
| DIALGA, PALKIA, GIRATINA, MESPRIT, AZELF, UXIE, HEATRAN, CRESSELIA, REGIGIGAS, DARKRAI, SHAYMIN, ARCEUS | SINNOH | Met and fought as the story tells it: DIALGA and PALKIA in their ORIGIN forms |
| TORNADUS, THUNDURUS, LANDORUS | With UNOVA (HOOPA's rings until it is built) | Request 94. The request must run by itself: the three are met and fought here, whether or not the player has been to UNOVA, and COGITA is shown the page about each, not the POKéMON. They are not caught here |
| MANAPHY, PHIONE | HOOPA's rings, for good, by the plan | The game does have a place for them here, **Seaside Hollow**. It could be MANAPHY's home: the owner decides. Until then request 66 is a meeting and a fight, not a catch |

**One home each.** SINNOH's twelve are fought here and not caught: the battle and its plate count, and the POKéMON goes back into its time. Nobody loses by it, because SINNOH is always open before
Hisui is. (The owner may allow a second one here; that is the only place the rule would bend.) The game asks for save files of two other games before SHAYMIN and DARKRAI appear: we drop that and open requests 92 and 93 after the credits.

---

## 12. The professor, the starters, the forms, the faces

- **PROFESSOR LAVENTON**, a scholar from abroad (GALAR), is making the region's first POKéDEX. His room is in GALAXY HALL.
- **Starters**: ROWLET, CYNDAQUIL, OSHAWOTT, which he brought with him. Their last stages are Hisui's own: DECIDUEYE (GRASS FIGHTING), TYPHLOSION
  (FIRE GHOST), SAMUROTT (WATER DARK).
- **Hisui forms**: GROWLITHE, ARCANINE, VOLTORB, ELECTRODE, QWILFISH, SNEASEL, LILLIGANT, ZORUA, ZOROARK, BRAVIARY, SLIGGOO, GOODRA, AVALUGG, the three
  above; the white-striped BASCULIN; DIALGA and PALKIA's ORIGIN forms. Wherever this file names one of these it is the Hisui form.
- **New evolutions**: WYRDEER (STANTLER, 20 PSYSHIELD BASHES in the quick style), KLEAVOR (SCYTHER, BLACK AUGURITE), URSALUNA (URSARING, PEAT BLOCK
  under a full moon), BASCULEGION (BASCULIN, about 300 hurt taken from its own recoil), SNEASLER (SNEASEL, RAZOR CLAW, by day), OVERQWIL (QWILFISH, 20
  BARB BARRAGES in the strong style).

### Looks of the main people (for original sprites)
| Person | Looks |
|---|---|
| LAVENTON | Dark skin; a white fluffy cap with a violet patterned band, long white coat, bow tie, dark waistcoat, striped trousers |
| CYLLENE | Short pale blue hair, stern (much like CYRUS of SINNOH); long navy tunic, grey-white scarf, belt with a gold buckle, black leggings, straw shoes; often a paper in her hand |
| KAMADO | Tall, dark hair tied back, long moustache; black kimono with a gold landscape at the hem, an open coat that goes from gold to purple, sandals |
| ADAMAN | Spiky dark blue hair with yellow-green in it, brown eyes; long open blue coat with white and gold trim |
| IRIDA | Short blond hair, blue eyes, red headpiece; red and black top, white shorts, a big red and white hoop of cloth on her back, blue fluffy rings on her wrists and one ankle |
| VOLO | Tall and blond; blue and yellow cap, white apron-tunic with a gold pattern over blue, a very big pack, brown boots. (As the last battle's VOLO: blue top with furred collar and cuffs, gold bands, a grey teardrop on a cord) |
| COGITA | White hair, grey eyes, older; big black hat with a white flower, long black dress |
| AREZU | Short red hair and red eyes (like MARS); navy top with a pale blue collar, tights from red to grey, black boots with red trim |
| PALINA | Tall and slim, short wavy light brown hair, purple eyes; white dress with a purple mark, red and white shoes |
| MELLI | Very long pale violet-blue hair, blue-grey eyes; dark cap with red goggles, navy tunic |
| SABI | The youngest warden: long green pigtails, green eyes; big pale green cap, navy tunic, huge brown mittens, green leggings, black boots |
| CALABA | A small old woman with dark skin and white hair; pink-white tunic, a back pack full of huge leaves and plants; a BIBAREL by her |
| INGO | UNOVA's subway master, his memory gone: long, torn dark coat with brown patches over a pale pink PEARL CLAN shirt, dark peaked railwayman's cap, black trousers, white gloves |
| CHARM, CLOVER, COIN | Grey hair; black hair and DIAMOND CLAN boots; blue hair with part of a PEARL CLAN outfit under her bandit's clothes |
| MAI | Black hair, short on one side, a long fringe and a tuft on the other, red ear ornament; navy tunic with the clan's pale blue mark, belt with brown pouches, patched dark leggings, black boots with red trim |
| LIAN | A boy with brown hair; wide pale hat with a yellow and blue-green patch and a chin cord, pale pink tunic with a purple mark, brown belt, pink boots with red laces |
| ISCAN | Big, dark skin, shaved head with one blue stripe of hair; navy tunic with a hood, brown straps over the chest, yellow pouch, white wrist wraps, black boots with red trim |
| GAERIC | Blue hair swept back, grey-blue beard along the jaw; bare chest with a blue painted mark, a pale pink tunic tied at the waist with one sleeve on, red bands, dark breeches, white and red boots |
| REI | Dark hair; flat red cap, long red scarf ragged and dark at its end, navy SURVEY uniform with pale cuffs, straw shoes |
| AKARI | Long black ponytail; white head-scarf, red scarf, navy tunic that pales towards the hem, dark leggings, white wraps, brown shoes |
| BENI, ZISU, the other captains | Unsure: no page we could read showed or described them well enough |

---

## 13. The requests

Side jobs, from people or from the board in LAVENTON's room. "After": M = mission, a number = request. Jubilife unless a place is named. Prizes in short.

| # | From | After | What to do | Prize |
|---|---|---|---|---|
| 1 | BEAUREGARD | M3 | Give a WURMPLE | 3 DAZZLING HONEY |
| 2 | MARLI | M3 | Research STARLY fully | 10 POKé BALLS |
| 3 | TOSHI | M3 | Show a SHINX | 3 POTIONS |
| 4 | DORIAN | M3 | A BUIZEL over 0.8 m long | 5 ORAN, EXP. CANDY S |
| 5 | SHO | M5 | 5 POKé BALLS | 3 GRIT DUST |
| 6 | MOREL, Fieldlands | M5 | A SPRINGY MUSHROOM | MUSHROOM CAKE recipe |
| 7 | MIKI | M5 and DRIFLOON | In the evening at Prelude Beach's hut, a DRIFLOON | STARDUST |
| 8 | TSUMUGI | M5 | Find 3 BIDOOF in the village | RARE CANDY |
| 9 | CLARISSA | M5 | Show a ZUBAT | 2 AUX POWER |
| 10 | BEAUREGARD (board) | 1 | Show a SILCOON | EXP. CANDY S |
| 11 | YEO, Fieldlands | M5 | Research KRICKETOT | 3 VIVICHOKE |
| 12 | RADISA | M5 | A GEODUDE | 3 HONEY CAKES |
| 13 | BJORN, Fieldlands | M5 | 3 CHERI BERRIES | 15 POKé BALLS |
| 14 | ANDRA | M5 | 5 ORAN BERRIES | 3 REVIVES |
| 15 | The balloon man, Heights Camp | M7 | 17 balloons on WYRDEER | RARE CANDY, 15 FEATHER BALLS |
| 16 | SANQUA | M5 and PICHU | Noises in her house at midnight | 7 NANAB |
| 17 | KICHI | M5 | Research CHERRIM | 5 VIVICHOKE |
| 18 | ANVIN | M7 | Make a POKéSHI DOLL | the doll |
| 19 | YOTA (board) | M7 and PONYTA | The shiny PONYTA of Horseshoe Plains | 5 RAZZ |
| 20 | PAIRA | M7 | The CHIMCHAR of Windswept Run | 2 EXP. CANDY S |
| 21 | ANDRA (board) | M7 and MR. MIME | MR. MIME in three back alleys | 2 AUX GUARD |
| 22 | VESSA | M7 | The 107 wisps | section 14 |
| 23 | CHOY | M8 | 3 HEARTY GRAINS to TAO HUA | the shop's stock grows |
| 24 | ANTHE | M8 | A male and a female HIPPOPOTAS | clothes |
| 25 | DAGERO | M8 | Show a BUNEARY | photo filter |
| 26 | TAGGART | M8 | 10,000 points at the target range | 15 GREAT BALLS, NUGGET |
| 27 | MILLER, farm | M8 | A GROUND type | vegetable and mushroom crops |
| 28 | BELAMY | M8 | A friendly POKéMON; you make him think of his grandmother | RARE CANDY |
| 29 | SHINON | M8 | A PETILIL to ANISE | 3 FINE REMEDY |
| 30 | BERRA, Mirelands | M8 | Research ROSELIA | 5 GRAIN CAKES |
| 31 | MALDON, Mirelands | M8 | 3 STUNKY 20, with ODO | **Bogbound Camp** |
| 32 | MARTIA, Mirelands | M8 | Medicine from TOMMA for a PSYDUCK | MAX REVIVE |
| 33 | MOREL (board) | M8 | A PARASECT | 5 CANDY TRUFFLES |
| 34 | PESSELLE (board) | M8 | A CROAGUNK | 3 FULL HEALS |
| 35 | REN, Mirelands (board) | M8 | Beat URSARING 30 with a PACHIRISU alone | 3 SITRUS, GRIT GRAVEL |
| 36 | ODO (board) | 31 | A water move shows up SUDOWOODO 26 | 15 HEAVY BALLS |
| 37 | RISA | M8 | A TANGELA | 5 SMOKE BOMBS |
| 38 | ZEKE | M8 | Find WANDA by the river, Mirelands | 3 STARDUST |
| 39 | CECI | M8 | Research MAGIKARP | RARE CANDY |
| 40 | YOJIRO, Bogbound Camp | 31 | His charm in Gapejaw Bog; HIPPOWDON 34 | 5 IRON, GRIT GRAVEL |
| 41 | ASABEI | M8 | A GLAMEOW | 2 GRIT GRAVEL |
| 42 | MILLER, farm | 27 | One with a WATER move | berry crops |
| 43 | CHOY | 23 | 3 POP PODS | stock |
| 44 | DAGERO | 25 | A DUSKULL | filter |
| 45 | ANTHE | 24 | Both SHELLOS | clothes |
| 46 | GULLY and YORRICH, Coastlands | M10 | CHATOT 34 | **Beachside Camp** |
| 47 | The balloon man, Coastlands | 46 | 24 balloons on BASCULEGION | NUGGET, 10 ULTRA BALLS |
| 48 | FLOARO | M8 | 3 HEARTY GRAINS, 2 HOPO, a RAZZ | JUBILIFE MUFFIN recipe |
| 49 | HIKO, Coastlands | M10 | Chase two AIPOM | 5 SCATTER BANGS |
| 50 | NETTA | M10 | A FINNEON | STAR PIECE |
| 51 | HIEMO, Fieldlands | M10 | A SCYTHER | SEED OF MASTERY |
| 52 | FLOARO (board) | 48 | A muffin to the UMBREON in GALAXY HALL | RARE CANDY, a stone of your choice |
| 53 | RADISA | 12 | Research OCTILLERY | 5 BEAN CAKES |
| 54 | BONN | M10 | SOOTFOOT ROOT, SPRINGY MUSHROOM, HOPO | SWAP SNACK recipe |
| 55 | MARIS, Coastlands | 46 | A BEAN CAKE for a PIPLUP | 3 HYPER POTIONS |
| 56 | BOSLEY, Coastlands | M10 | Research MACHOKE | GRIT GRAVEL |
| 57 | ALMOUS | M10 and COMBEE | COMBEE from three places: Grueling Grove, Aipom Hill, Ramanas Island | 3 KING'S LEAF, 3 honey |
| 58 | ZEKE | 38 | WANDA near Castaway Shore | STAR PIECE |
| 59 | AREZU | M10 | A MISDREAVUS | hair styles |
| 60 | MILLER, farm | 42 | One with ROCK SMASH | mint crops |
| 61 | CHOY | 43 | 3 CRUNCHY SALT | stock |
| 62 | DAGERO | 44 | A TURTWIG | filter |
| 63 | ANTHE | 45 | A WORMADAM | clothes |
| 64 | WARD | M10 | Research GASTLY | LINKING CORD |
| 65 | ESHIM, Highlands | M11 | Two BRONZOR | **Mountain Camp** |
| 66 | The sea's legend | the fifth star (AVALUGG) | section 11 | 3 COMET SHARDS |
| 67 | ASTAIR (board) | M11 | CLEFAIRY's dance, full moon, Fabled Spring | 5 SALT CAKES |
| 68 | GULLY, Highlands Camp | M11 | NOSEPASS in Wayward Cave | BLACK AUGURITE |
| 69 | ZEKE | 58 | WANDA south-east of Lonely Spring | 2 STAR PIECES |
| 70 | ANTHE | 63 | A red, a blue and a green shard | clothes |
| 71 | CHOY | 61 | 3 SAND RADISH | stock |
| 72 | PESSELLE | 34 | 100 MEDICINAL LEEKS | 2 mints |
| 73 | LEIF, with DUNA and TARUSH | M11 | The three BURMY cloaks, one for each of the three | LEAF STONE |
| 74 | PIPPA, Icelands (board) | M12 | ABOMASNOW 55 | SHINY STONE, 2 MAX REVIVES |
| 75 | AREZU | 59 | A KIRLIA | hair styles |
| 76 | MOREL, Icelands (board) | 33 | Heart's Crag: SWINUB sniffs out three mushrooms; SNOVER 50 | 5 SAND RADISH, EXP. CANDY L |
| 77 | ZEKE | 69 | WANDA in Nature's Pantry, 3 PARAS 50 | 3 STAR PIECES |
| 78 | BRICE, Icelands | M12 | Find CRAIG at the falls | **Icepeak Camp** |
| 79 | The balloon man, Icelands | 78 | 30 balloons (on which ride: unsure) | 3 NUGGETS |
| 80 | RADISA | 53 | 2 KING'S LEAF, 2 PLUMP BEANS, 2 salt | radish recipe |
| 81 | BRICE, Icelands | 78 | A FIRE type | 3 FULL RESTORES |
| 82 | MANI | M12 | The TORN and OLD JOURNALS; FROSLASS 55 | DAWN STONE |
| 83 | KEAKA, Icelands (board) | M12 and VULPIX | Five white VULPIX, Avalanche Slopes | ALOLA's VULPIX 40 |
| 84 | DOMINIA, Icelands | M12 | Research BERGMITE | 3 GRIT PEBBLES |
| 85 | IDA (board) | M12 | CHIMECHO under the eaves of 4 houses: the farmhouse, the hut on the beach, the Training Grounds, the house next to IDA's | RARE CANDY, SUN STONE |
| 86 | ZEKE and WANDA, Icelands | 77 | Alpha GLALIE 64 | 5 STAR PIECES, PEAT BLOCK, ICE STONE |
| 87 | SENKI, Summit Camp | M17 | A SPHEAL that rolls away, 4 spots, down to Bolderoll Ravine | RARE CANDY |
| 88 | RYE | M17 | Beat his LUCARIO 62 | GRIT ROCK, hat |
| 89 | ADAMAN, near the Diamond Settlement (the notes had Lake Valor, next to it) | M18 | Battle | **ADAMANT CRYSTAL**, 3 COMET SHARDS |
| 90 | IRIDA, Pearl Settlement | M18 | Battle | **LUSTROUS GLOBE**, 3 COMET SHARDS |
| 91 | LAVENTON | M26 | GIRATINA | section 11 |
| 92 | MEDI of the DIAMOND CLAN, Fieldlands Camp | M18 | SHAYMIN | GRACIDEA |
| 93 | CAEL of the PEARL CLAN | M18 (after the credits) | DARKRAI, Clamberclaw Cliffs at night | section 11 |
| 94 | COGITA | M26 | The four genies | REVEAL GLASS, 4 EXP. CANDY L |
| 95 | MAI, Heights Camp | M19 (one page: M18) | Her MUNCHLAX keeps running off. West side of Ramanas Island: a crowd of ZORUA (catching one is not asked). Tell MAI, then CYLLENE | 30 ULTRA BALLS, 60 APRICORNS, 60 TUMBLESTONES |
| 96 | MAI, front gate | 95 | Fieldlands, from Heights Camp: end 3 great crowds. CALABA advises | 30 TUMBLESTONE, 40 IRON, 20 SMOKE BOMBS |
| 97 | MAI, by the hairdresser, with AREZU and CALABA | 96 | Mirelands Camp: MELLI boasts, then gives 20 AGUAV. 3 great crowds; IRIDA thanks you | 20 APRICORN, 30 BLACK TUMBLESTONE, 30 IRON |
| 98 | MAI, front gate | 97 | GAERIC gives 30 STICKY GLOBS. Beachside Camp: 3 great crowds; your rival's battle towards Ginkgo Landing (section 10) | 30 TUMBLESTONE, 30 SKY TUMBLESTONE, 30 IRON |
| 99 | MAI, GALAXY HALL's door | 98 | 10 MUSHROOM CAKES as bait in **Secret Hollow, Icelands**: a POKéMON breaks the boulders at its mouth, you wait in the middle. LIAN gives 30 AGUAV at the nearest camp | 3 STAR PIECES, 30 IRON |
| 100 | (follows 99 at once) | 99 | Highlands Camp, SABI: 3 great crowds. ADAMAN brings the clan's thanks | 30 APRICORN, 30 TUMBLESTONE, 20 BALLS OF MUD |
| 101 | MAI, front gate | 100 | Snowfields Camp, LIAN and MELLI: 3 great crowds, in a snowstorm. ADAMAN and IRIDA come | 30 IRON, 20 CASTER FERN, 20 BALLS OF MUD |
| 102 | (starts itself) | 101 | MAI, ADAMAN and IRIDA lead you to the Fieldlands to see the sun rise. No battle | DAWN STONE, SEED OF MASTERY, 3 EXP. CANDY XL |
| 103 | KOCHIKA, in CYLLENE's office | M19 | Alpha ONIX 60 at the back of the wide room in the middle of Oreburrow Tunnel; by then boulders have fallen in the north mouth (they are not there in mission 7) and you break them, the south one is open; it can not be caught | 20 IRON, GRIT ROCK |
| 104 | ZISU, Training Grounds | M19 | RESS at the front gate: BIDOOF, STARLY, SHINX, all 63 | 3 GRIT ROCKS |
| 105 | The balloon man, Summit Camp | 79, M19 (perhaps 15 and 47 too: unsure) | 40 of 60 balloons in 1 minute 50, on WYRDEER, BRAVIARY, SNEASLER and BASCULEGION (course in section 6) | 5 NUGGETS |
| 106 | ADAMAN, Ginkgo Landing | 102 | Beat him with ORIGIN DIALGA alone (ours: with any one POKéMON alone) | Path of Tenacity, DIAMOND |
| 107 | IRIDA, Diamond Settlement | 102 | Beat her with ORIGIN PALKIA alone (ours: with any one POKéMON alone) | Path of Tenacity, PEARL |
| 108-122 | GARED, Training Grounds | 102 | Path of Solitude | SEED OF MASTERY, candy |

**The great crowds** (96, 97, 98, 100, 101): they come only in rain (snowstorm in the Icelands) and for a limited time; the map shows where. Catch, beat or scare off
all of one crowd and it counts; second waves need not be cleared. From 97 on, 5 AGUAV BERRIES to MAI's MUNCHLAX at a camp show what each crowd is. A star on
the map: a second wave always comes, evolved ones or big ones. A berry on the map: AGUAV BERRIES lie there.
After 102 INGO takes you to the Training Grounds; the Paths of Tenacity and Solitude open there (GARED stands beside INGO). 103 to 105 do not wait for 102.

Suggest the order of building: first those that open something (22, 23, 31, 43, 46, 61, 65, 71, 78, 89, 90, 91 to 94); then those with a scene of
their own (7, 8, 16, 19, 21, 36, 49, 52, 67, 73, 76, 82, 83, 85, 87); the ZEKE and WANDA chain (38, 58, 69, 77, 86); the "show me one" jobs last.

---

## 13b. Homes for the kinds the game keeps to rifts, crowds or evolving (suggest)

The owner's rule: all of a region's own POKéMON can be caught in it, in the grass, the water or a cave. A rift, a crowd or an evolution does not count. The kinds below
have no lasting place in the game, so each gets one here. They share the rare part of the list there. Rifts and crowds stay as extras.

| Kind | Place | Why there |
|---|---|---|
| ROWLET, DARTRIX, DECIDUEYE | Aspiration Hill, then Grueling Grove | The professor's own; the last stage only after the crown |
| CYNDAQUIL, QUILAVA, TYPHLOSION | Horseshoe Plains, then Firespit Island | The same |
| OSHAWOTT, DEWOTT, SAMUROTT | Worn Bridge, then Islespy Shore | The same |
| WYRDEER | Wayward Wood | The oldest STANTLER live deep in a wood |
| KLEAVOR | The Heartwood | The noble's own wood, after he is calm |
| URSALUNA | Ursa's Ring | With the URSARING, on nights of a full moon |
| BASCULEGION | Tranquility Cove | The cove where the story meets it |
| SNEASLER | Clamberclaw Cliffs | The cliffs of the lady of the peaks |
| OVERQWIL | Lunker's Lair | Deep sea |
| LILLIGANT | Cottonsedge Prairie | Beside PETILIL's kin |
| ARCANINE | Windbreak Stand | With GROWLITHE |
| ELECTRODE | Sacred Plaza | With VOLTORB |
| VAPOREON; JOLTEON; FLAREON | Bathers' Lagoon; Cloudcap Pass; Firespit Island | Water; storm; fire |
| ESPEON; UMBREON | Heart's Crag by day; by night | Sun and moon on open rock |
| LEAFEON; GLACEON | The Heartwood; Icepeak Cavern | Near the game's moss rock and ice rock |
| SYLVEON | Floaro Gardens | Flowers |
| SCIZOR | Grueling Grove | With SCYTHER |
| GENGAR | Deadwood Haunt | With GASTLY's line, at night |
| WEAVILE | Avalugg's Legacy | Ice |
| MAGMORTAR | Firespit Island | With MAGMAR |
| BRAVIARY | Arena's Approach | Cliffs near its lord's |
| CRANIDOS, RAMPARDOS; SHIELDON, BASTIODON | Primeval Grotto | Old rock |
| PORYGON, PORYGON2, PORYGON-Z | Lake Acuity | Something not of this time, by a lake of knowledge |
| MAGNEMITE, MAGNETON | Celestica Trail | On the way to MAGNEZONE's mountain |
| SPIRITOMB | Shrouded Ruins, once, after VESSA's 107 wisps | A single one, as in the game |
| UNOWN | Solaceon Ruins, after the 28 are found | As in the game |

Seven kinds are Hisui's alone by the main games' numbers: WYRDEER, KLEAVOR, URSALUNA, BASCULEGION, SNEASLER, OVERQWIL and ENAMORUS. So are the Hisui forms of
VOLTORB, ELECTRODE, GROWLITHE, ARCANINE, QWILFISH, SNEASEL, ZORUA, ZOROARK, SLIGGOO, GOODRA, AVALUGG, BRAVIARY, LILLIGANT, BASCULIN, TYPHLOSION, SAMUROTT and
DECIDUEYE. Wherever these notes name one of them, the Hisui form is meant.

---

## 13c. The fakemon of each place (suggest)

One for every place with wild POKéMON, picked by type and look; each stands in the rare part of the list there. All have a wild home in our first regions already, so
these are second homes. Evolved ones may join where the player's level allows. Places that are arenas, caverns of the lake three or settlements have no wild list.

**Obsidian Fieldlands** (16): Aspiration Hill SPARRUFF (NORMAL); Floaro Gardens FAWNLORA (GRASS); Horseshoe Plains ALPALAINE (NORMAL); Grueling Grove CUBBUG (BUG); Deertrack Path FAWNIFER (GRASS); Deertrack Heights CRAGOAT (ROCK); Worn Bridge BUBBALO (WATER); Windswept Run BIRBIE (NORMAL/FLYING); Nature's Pantry BERRYUM (GRASS); Tidewater Dam GOBBLIN (WATER); Obsidian Falls FINJOY (WATER); Oreburrow Tunnel REBBLE (ROCK); The Heartwood NECTURINE (GRASS/GHOST); Lake Verity MERJESTIC (WATER); Sandgem Flats SANDRAY (WATER); Ramanas Island TAQUANA (GRASS).

**Crimson Mirelands** (14): Golden Lowlands TRICWE (BUG); Diamond Heath BEAGASSO (NORMAL); Cloudpool Ridge SKOWL (FLYING); Shrouded Ruins BROKENSTEIN (GHOST); Bolderoll Slope MOUNTAM (ROCK); Scarlet Bog CHUGGON (DRAGON/POISON); Gapejaw Bog NAWDILE (GRASS); Sludge Mound GERMUCK (POISON); Ursa's Ring BAASHAUN (DARK/FIGHTING); Holm of Trials KITLING (GRASS); Cottonsedge Prairie BURRAMBLE (GRASS); Droning Meadow SPONEE (BUG); Lake Valor SWIRLPOOL (WATER); Solaceon Ruins SOLMEC (ROCK).

**Cobalt Coastlands** (18): Crossing Slope BONAFANT (NORMAL); Ginkgo Landing PRIVATYKE (WATER/FIGHTING); Aipom Hill BAMBOON (GRASS); Hideaway Bay CAWPTAIN (DARK); Bathers' Lagoon FLOATOY (WATER); Deadwood Haunt SPOOKAYE (DARK); Sand's Reach LOCHITENT (GROUND); Tombolo Walk PEARLIZZ (WATER); Tranquility Cove SELKID (WATER/FAIRY); Castaway Shore RIPWRECK (WATER); Windbreak Stand EMBIRCH (FIRE/GRASS); Veilstone Cape DIALITH (ROCK); Spring Path BOTANEER (GRASS); Islespy Shore CORSOREEF (WATER/ROCK); Seagrass Haven AQUALISK (WATER); Lunker's Lair FINLOCK (WATER); Seaside Hollow ABYSSOUL (GHOST); Firespit Island VOLKRITTER (WATER/FIRE).

**Coronet Highlands** (15): Heavenward Lookout CAWDET (STEEL/FLYING); Wayward Cave GOBIDUS (GROUND); Wayward Wood GREMLEAF (GRASS); Ancient Quarry GARGLIZER (ROCK); Sonorous Path PARAUDIO (NORMAL/PSYCHIC); Lonely Spring LOCHNES (GROUND); Clamberclaw Cliffs WARSHRIKE (DARK); Celestica Ruins PROTAURI (PSYCHIC); Celestica Trail LUMINAY (DRAGON); Primeval Grotto TACTITE (ROCK); Sacred Plaza MONOHM (ELECTRIC); Stonetooth Rows GEOMOSS (ROCK); Bolderoll Ravine JUNGORE (FIGHTING/ROCK); Fabled Spring LUXI (DRAGON/FAIRY); Cloudcap Pass VOLCHIK (ELECTRIC/FLYING).

**Alabaster Icelands** (16): Whiteout Valley FAWNILER (ICE); Bonechill Wastes MAWRIBOU (ICE); Avalugg's Legacy TITANICE (ICE/WATER); Icebound Falls GLASLUG (WATER/ICE); Avalanche Slopes SNOPACH (ICE/ROCK); Arena's Approach RUFFSKI (ICE); Snowfall Hot Spring SHRIMPUTY (WATER/FIRE); Glacier Terrace TERUNDRA (ICE); Lake Acuity MESMARINE (PSYCHIC); Heart's Crag PUFLUFF (ICE/FAIRY); Pearl Settlement's cliffs MOUSUMMIT (ICE); Icepeak Cavern ARBLIZEN (ICE); Ice Column Chamber COLARVA (BUG/ICE); Crevasse Passage SYCLAR (ICE/BUG); Secret Hollow FAFURR (ICE/DRAGON); Snowpoint Temple LINKITE (GHOST).

**Jubilife Village** (1): Prelude Beach BLUBBARK (WATER).

The small caves that belong to a place above (Tidal Passage, Turnback Cave, Hibernal Cave, Lava Dome Sanctum, Stone Portal) take the fakemon of the place they open from, if they are given a wild list.

---

## 14. Things to collect

- **UNOWN, 28**: A Diamond Settlement; B Firespit Island; C Celestica Ruins; D Golden Lowlands; E Grueling Grove; F and J Ancient Quarry; G Obsidian
  Falls; H, W and the question mark Jubilife Village; I Lake Verity; K Shrouded Ruins; L Wayward Cave; M Sludge Mound; N Sand's Reach; O Ice Column
  Chamber; P Fabled Spring; Q Spring Path; R Veilstone Cape; S Tidewater Dam; T Avalugg's Legacy; U Heart's Crag; V Scarlet Bog; X Grandtree Arena; Y
  Icebound Falls; Z Deadwood Haunt; the exclamation mark Snowfall Hot Spring. With all 28, they live wild in Solaceon Ruins at 25.
- **Old verses, 20** (dug up; pieces of an old text, ours to write anew): 1 Gapejaw Bog; 2 Shrouded Ruins; 3 Aipom Hill; 4 Firespit Island; 5 Spring
  Path; 6 Hibernal Cave; 7 Lake Acuity; 8 Lonely Spring; 9 Sludge Mound; 10 Tranquility Cove; 11 Temple of Sinnoh; 12 Icepeak Cavern; 13 Cottonsedge Prairie;
  14 Windswept Run; 15 Obsidian Falls; 16 Sacred Plaza; 17 Ramanas Island; 18 Fabled Spring; 19 Floaro Gardens; 20 Bonechill Wastes.
- **Wisps, 107**: 7 in the village, 20 to an area. VESSA's prizes: 5 OVAL STONE; 10 RARE CANDY; 20 SEED OF MASTERY; 30 DUSK STONE; 40 EXP. CANDY L; 50
  LINKING CORD; 60 five GRIT PEBBLES; 70 REAPER CLOTH; 80 three SEEDS OF MASTERY; 90 two EXP. CANDY XL; 100 three GRIT ROCKS; 107 SPIRITOMB.
- **Plates, 19**: MIND, INSECT, EARTH, MEADOW, SPLASH, FLAME, TOXIC, ZAP, SKY, ICICLE (the ten of section 10); STONE (VESPIQUEN), DRACO (the lakes), IRON (HEATRAN),
  DREAD (CRESSELIA), BLANK (REGIGIGAS), FIST (KAMADO), PIXIE (COGITA), SPOOKY (VOLO), LEGEND (ARCEUS).
- **Star ranks**: 1 HEAVY BALL, REVIVE; 2 FEATHER BALL, SUPER POTION; 3 GREAT BALL; 4 LEADEN BALL, HYPER POTION; 5 WING BALL; 6 ULTRA BALL, MAX POTION; 7 GIGATON
  BALL; 8 JET BALL, FULL RESTORE (mostly recipes); 9 ten RARE CANDY, 20 GRIT PEBBLES; 10 twenty RARE CANDY, 10 GRIT ROCKS. Every page at level 10: SHINY CHARM.
- **Gifts of the story**: 20 POKé BALLS and VOLO's 5 POTIONS (M2); 3,000 money (M3); 5 VIVICHOKE from MAI (M5); VOLO's 3 SUPER POTIONS, LIAN's 2 GRIT PEBBLES,
  CELESTICA FLUTE, SMOKE BOMB recipe (M7); STEALTH SPRAY and SCATTER BANG recipes (M8); LIAN's 3 GRIT GRAVEL (M10); MAX REVIVE, 10 ULTRA BALLS (M17); ORIGIN BALL (M18);
  AZURE FLUTE (M26). VESSA's ODD KEYSTONE (22).
- **Rips in time**: now and then a dome of strange light stands over part of an area for a while, with POKéMON not found otherwise (listed with each area) and
  items: shards (green the commonest), STARDUST, STAR PIECE (rare), NUGGET, COMET SHARD, evolution stones, UPGRADE, DUBIOUS DISC, ELECTIRIZER, MAGMARIZER, PROTECTOR,
  LINKING CORD.
- **Crowds**: many of one kind at one spot, marked on the map; Daybreak adds greater ones.

---

## 15. What makes it Hisui

- **Almost nobody.** One village, two camps of tents and huts, one house in a wood. No paved road, no gym, no POKéMON CENTER: a camp is where you rest, store and make
  things. Suggest: each camp heals, has a work bench and one stall; the village's MEDICAL CORPS stands in for the CENTER.
- **POKéMON are feared**, and by the end lived with. Suggest three states of the village: on arrival; after ARCANINE (new settlers); after the sky heals.
- **The big ones.** Red-eyed alphas stand in known places. Suggest: seen on the map, one battle each, back again another day.
- **It is SINNOH's land.** The three lakes, the great mountain, the pillars on its top, Snowpoint's temple, the solitary ruins. A player who has done our SINNOH should
  keep saying "so that is what stood here". Check each such line against our SINNOH's map before it is written.
- **Rides called with a flute** in place of HMs.
- **Hand-made things**: apricorns and tumblestones into balls, leeks and berries into potions.
- **A colour to each area**: green; red; blue; grey and orange; white. The gate between two should show the change.
- **Sound**: sparse and slow (ours to compose). Wind, water, insects.

### For our build (all suggestions)
- **Arrival**: the S.S. ANNE lies off Prelude Beach, her captain on the pier (he sails back to KANTO); LAVENTON runs up; the village; the choice of the three.
- **One kit for the nobles**: a round arena, marked squares to step out of, balms thrown on the beat, one or two ordinary battles in between. The same kit serves the second
  dragon, HEATRAN, CRESSELIA, the genies and ARCEUS with other attacks. The story must also be winnable by a player who is bad at dodging (an easier setting after two losses).
- **Building order**: village and beach; Fieldlands; the kit with KLEAVOR; Mirelands; Coastlands; Highlands; Icelands; the Temple and missions 13 to 18; what comes after;
  requests; collections.
- **Fakemon**: at least one in every place, listed in 13c.
- **Fly map**: section 1b.
- **Trainers**: see section 10; without some of our own the region would have about 40 battles against people in all.

---

## 16. Unsure and thin

**Unsure**
- Joins between areas and all sizes in screens are OURS: in the game there is no road from one area to the next. So are the six gates marked "our own".
- The village: exact plots of shops, houses and quarters; whether the SUPPLY CORPS is in GALAXY HALL's basement (pages disagree); a kitchen and some fields that
  are only names in the game's list.
- Secret Hollow's exact mouth: one page has it a short way north of Icepeak Camp over the river, the map data suggest the east side of Glacier Terrace, about (42, 27).
- Whether the game lets you walk from Snowfall Hot Spring to Glacier Terrace, and from Wayward Wood west to Fabled Spring, without a ride. In ours both are cliffs for SNEASLER, so that nobody walks round MELLI.
- Which of the Mirelands' river crossings are fords. The checker's file takes the ones not marked as water for fords; none of them leads past a shut road.
- Whether 105 also needs 15 and 47; the Mirelands' balloon race (its name exists; no page
  gives a request for it).
- Alpha GLIGAR's level; whether alpha GARDEVOIR stands by day or by night; alpha CARNIVINE in the Highlands, 52 or 57; WHISCASH, 64 or 69.
- Which statue mission 26 means. The things that lie in heaps in the Coastlands: crates or loose.
- Where most of the named villagers stand; which clan a few belong to (sorted by the sound of their names).

**Thin**
- Plans of cave insides: none found. Wayward Cave above all (its rule is known, not its turns): draw our own.
- Insides of the villagers' houses, the clans' tents and COGITA's house.
- Looks of BENI, ZISU, COLZA, TAO HUA, SANQUA, PESSELLE.
- Exact places of the wisps (107) and of single plants and ores: known only by area or by named spot.
- The coarse shapes of the Highlands and the Icelands are the weakest of the five; the height numbers there are sound.

---

## 17. Pages used

- serebii.net: `pokearth/hisui/` (every place's page); `legendsarceus/`: gift, legendary, arceus, noblepokemon, ingobattles, pathofsolitude, pathoftenacity,
  eternalbattle, volo, missfortune, ginkgoguild, diamondclan, pearlclan, warden, useful, farm, balloonmissions, meritpoints, pokedexrank, customisation, weather,
  space-timedistortions, crafting, moveshop
- altissimo1.github.io, Supplementary Series, Legends: Arceus: locations, requests, village shops, recipes, clothing, evolution items, Path of Solitude
- gamerguides.com, Legends: Arceus: missions 1 to 27; the Alabaster Icelands cave map
- rankedboost.com (place pages); pokemaniacal.com (26 February 2022, a survey of Hisui's ruins); gamewith.net; thenerdstash.com; nintendowire.com (characters)
- Seen only as search results, because the site refuses automated reading: bulbapedia.bulbagarden.net, game8.co
- Seen only as search results: gamerant, dexerto, outsidergaming, segmentnext, rpgsite, upcomer, sportskeeda, the Villains wiki
- Added by the checker: pokemondb.net (every place's page; the special wild ones); pokeapi.co (the region's list of places); powerpyx.com and imore.com (the big
  ones); dittobase.com, pokestop.io, rpgsite.net, ginx.tv (requests, Snowpoint's doors); gamerguides.com again (requests 95 to 105, the Paths); creativeuncut.com (portraits, for
  the looks); progameguides, nintendolife and gamepur as search results only
- Also by the checker, for names, positions and heights only: the public projects lincoln-lm/PLA-Live-Map, Omni-KingZeno/PLAShinyWarper, Insektaure/pkTeraRaid and
  CPokemon/pla-text on GitHub
- Read for the second check: dittobase.com (every trainer's team), pokemondb.net (missions, requests, the region's own list of 242), serebii.net again (the Reverie, the rematches)
- Refused automated reading, so not used: the Fandom wiki, strategywiki, dotesports, bulbapedia, game8

## 18. The check

25 facts were held against pages the notes had not used. **21 were right**: fifteen big ones by place and level (from RAPIDASH and STANTLER to
TORTERRA, EMPOLEON and GARCHOMP; pages differ by some levels on two), KAMADO's three teams, the balloon counts, Snowpoint's doors, the rival's Daybreak team.
**4 were wrong and are put right**: alpha HIPPOWDON is at Sludge Mound, not Gapejaw Bog; BELAMY's name; where ADAMAN waits in request 89; Secret Hollow and its
mushroom cakes are in the Icelands. Found on the way and put right too: request 93's giver, ARCANINE's title, the statues of Celestica Ruins, who gives the AGUAV BERRIES, what
opens 103 to 105, and more than twenty big ones that had no clear spot (TANGROWTH and QWILFISH moved).
Places: three outside lists were compared with the tables. No named place in the five areas was missing; only labels inside the village were, and they are in section 2.

**A second check (2026-12-29).**
- *Places*: 110 names from two outside lists were looked for; all are here. *Joins*: 285 were read by a script, and each is written on both sides.
- *Facts*: the 27 missions, requests 1 to 94, every trainer's team, the nobles' levels and titles and the legends' places were held against other pages. Put right or added: the
  rematch with DIALGA and PALKIA and what opens it, how the lake three are caught, KAMADO and BENI at the Training Grounds, the Eternal Battle Reverie, what the Hall of Origin really asks for, and when
  request 93 opens.
- *Kinds*: the 242 of the region were counted against the wild lists. The ones without a lasting place now have one (13b); the 21 that stand only as fixed big ones are fine as they are.
- *Wording*: seven sentences that sounded borrowed were searched for. None was a copy; two stood too near a wiki's telling and are written anew.
