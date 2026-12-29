# The later regions: notes

One file for each region that opens after SINNOH's League. The plan they serve is `Plans/POSTGAME_PLAN.md`. Written to build from; facts are the games', words are ours.

## The regions
| Region | Places to have | Towns | Gyms or their like | Where you land; who gives the starter | Source of the ground, and how much of it |
|---|---|---|---|---|---|
| [UNOVA](UNOVA.md) | 73 in the source (13 more inside them), and two lists of what it lacks | 17 (Black City, White Forest and Anville Town are missing) | 8 gyms, League of four, CHAMPION | HUMILAU CITY; PROFESSOR BIANCA | **BW3G**: 282 of its 291 maps are in. About 40 of the games' own places are not in it |
| [KALOS](KALOS.md) | 59, and 15 inside them | 17 | 8 gyms, League | Vaniville (no water: a captain to talk to); SYCAMORE | **Fire Ash**: 34 of the 59, as a first draft |
| [ALOLA](ALOLA.md) | 98, and 23 inside them | 11 | no gyms: the trials, 4 kahunas, League | Hau'oli's Marina; HALA, with KUKUI beside him | **Fire Ash**: 38 of the 121 entries, most of them too small |
| [GALAR](GALAR.md), ISLE OF ARMOR, CROWN TUNDRA | 92 | 11, and FREEZINGTON | 8 gyms, Champion Cup | HULBURY; MAGNOLIA | **Fire Ash**: about 20 of the 92 (6 of them Wild Area zones); nothing of the Isle |
| [HISUI](HISUI.md) | 110, and 6 gates we invent | 1 village, camps, 2 settlements | 5 nobles (a star each) | Prelude Beach; LAVENTON | none: **built by hand** |
| [PALDEA](PALDEA.md), KITAKAMI, BLUEBERRY ACADEMY | 38 rows; Kitakami 18; Blueberry's school and Terarium (4 quarters, the plaza, 2 caves) | 12, and Mossui Town | 8 gyms, 5 titans, 5 Star bases, League; ogre story; Blueberry's four and its Champion | Cabo Poco; Clavell | none: **built by hand** |
| [RANSEI](RANSEI.md) | 109 (17 castle towns, 34 battlefields, 49 roads, a cave, 8 others) | 17 | 17 kingdoms and their lords | the beach of Aurora; a travelling scholar gives EEVEE | none: **built by hand**. Its source has only the 17 kingdoms and their battlefields: **the 49 roads are ours** |

BW3G: `AzureKeys/BW3G`. Fire Ash's maps are a sketch to correct, never the layout to trust, and its story is not used. Both are credited in `Plans/ART_CREDITS.md`.

## Rules every file keeps
1. **Any order.** All of them open at once when SINNOH's League is won. No gate, scene, item or line of one asks for another. KANTO, JOHTO, HOENN, JohKanto and SINNOH come first for everyone, so those may be assumed.
   **One path inside (owner, 2026-12-29).** Within a region there is one set order of gyms, story and roads. After every gym (or trial, titan, Star base, noble, lord) stands a **choke point**: one spot on the road on that cannot be passed until its leader is beaten, with no way round it by water, field move, boat, train, item or FLY. Each file has a table "Choke points"; `tools/regions/<REGION>/chokes.json` says the same for `node tools/regions/chokes.mjs`, which proves that it holds. What is built must match it.
2. **In and out.** The S.S. ANNE brings you with your whole team; a captain in the arrival town sails back to KANTO; the region's professor gives a starter.
3. **"CHAMPION" and "badge" mean this region's own.** What you hold from elsewhere opens nothing here.
4. **No levels.** Foes are level with your strongest, or 1 or 2 above. The levels in the files only show who is stronger than whom.
5. **Every place with wild POKéMON has at least one fakemon**, and every one of the region's own species has a wild place.
6. **One home for each legendary** (below). A legend from elsewhere may be met and **fought** in a story, never kept.
7. **A person known from another later region is met as a stranger.** They introduce themselves; nobody says "we have met" or "as you know from". One extra line may follow if, and only if, that region's own flag is set, and the scene must read whole without it.
8. **Our own words.** No sentence is copied from a game, a fan game, a guide or a wiki. What we could not confirm says **unsure**.

## Where each legendary lives
| Region | At home there |
|---|---|
| UNOVA | VICTINI, COBALION, TERRAKION, VIRIZION, KELDEO, TORNADUS, THUNDURUS, LANDORUS, RESHIRAM, ZEKROM, KYUREM, MELOETTA, GENESECT |
| KALOS | XERNEAS, YVELTAL, ZYGARDE, DIANCIE, VOLCANION |
| ALOLA | the four TAPU, TYPE: NULL and SILVALLY, COSMOG to SOLGALEO and LUNALA, NECROZMA, MAGEARNA, MARSHADOW, ZERAORA, MELTAN and MELMETAL, all the ULTRA BEASTS |
| GALAR | ETERNATUS, ZACIAN, ZAMAZENTA, KUBFU and URSHIFU, ZARUDE, REGIELEKI, REGIDRAGO, GLASTRIER, SPECTRIER, CALYREX; the Galarian ARTICUNO, ZAPDOS and MOLTRES |
| HISUI | ENAMORUS |
| PALDEA | KORAIDON, MIRAIDON, WO-CHIEN, CHIEN-PAO, TING-LU, CHI-YU, OKIDOGI, MUNKIDORI, FEZANDIPITI, OGERPON, TERAPAGOS, PECHARUNT, all the PARADOX POKéMON |
| RANSEI | none: its ten are fought beside their lords |
| HOOPA's rings, for good | JIRACHI, MANAPHY (and HOOPA) |

**Shown away from home, met or fought, never kept:** the genies, MANAPHY and SINNOH's twelve in HISUI; the REGI, REGIGIGAS, the four swords and the 47 of the MAX LAIR in GALAR; the bosses' legends in ALOLA's castle; RANSEI's ten; PALDEA's old legends are only rumours.

## People in more than one region
| Who | Where | Watch for |
|---|---|---|
| LOOKER | KALOS, ALOLA (and SINNOH before) | a new case each time; may know you from SINNOH, never from the other |
| SINA, DEXIO | KALOS, ALOLA | in ALOLA they are strangers from abroad |
| COLRESS, GRIMSLEY | UNOVA's League, ALOLA | the same |
| LYSANDRE, GHETSIS | their own stories in KALOS and UNOVA; ALOLA's castle | the castle's are other worlds' men and give nothing of those stories away |
| ANABEL | ALOLA (and HOENN before) | the one in ALOLA is from another world and does not know you |
| RED, BLUE | ALOLA's Battle Tree; BLUE in UNOVA's BATTLE HOUSE (and KANTO before) | may know you from KANTO |
| CYNTHIA | UNOVA (and SINNOH before) | she has been beaten by you: she knows you |
| INGO | HISUI; UNOVA's subway if it is built | EMMET alone in UNOVA |
| LAVENTON | HISUI, "from GALAR" | a mention only |
| CLAY and LACEY; DRAYDEN and DRAYTON | UNOVA; PALDEA's BLUEBERRY ACADEMY | kin named by trade, not by "you must have met" |

## How a file is laid out
The order differs a little from file to file, but each has: **decisions** (and what is left to the owner) at the top; how to read it; a grid of the region and the **list of places**; each place in turn
(joins, size, look, people, shops, trainers, wild POKéMON, items, whether the source has a map); the story in order; gyms or their like, and the League; what comes after; legendaries; natives without a wild home, and fakemon; the fly map; side things;
what is unsure, and the pages used. UNOVA's is short: its people, trainers and items are read out of BW3G itself.

Marks: **unsure** = not confirmed; **[ours]**, "ours", "suggest" or [INV] = our invention; [S] in RANSEI = the source's fact.

## The last audit (stage 14)
For each region, with its file open. A line is done only when it is ticked or has its reason written beside it.
- [ ] Every name in the file's list of places has a map, or a reason; every one can be walked, surfed or ridden to from the arrival town. Inside places too.
- [ ] The same list held against the games' own names once more (PokeAPI's `region/<name>`, and one wiki's list), for places the file itself forgot.
- [ ] What the source lacks (UNOVA's two lists; every "Fire Ash: no") is built or has its reason.
- [ ] Every join in the file works both ways; no door leads nowhere.
- [ ] Arrival by ship on a first visit; the captain takes you back to KANTO; the starter; the host.
- [ ] Every gym, trial, noble, titan, base or lord; the League; the crown is recorded; everything the file puts after it.
- [ ] Every gate opens with this region's own badge or item, on a save with every other region finished **and** on one with none of them begun.
- [ ] The story walked from the harbour to the crown on both of those saves; no line that presumes the other.
- [ ] Every legendary of the table above is met at its home and nowhere else, and its ring is gone from the other regions. The ones shown elsewhere cannot be caught there.
- [ ] Every wild table has a fakemon; every native species has a wild place.
- [ ] The fly map: a picture, every town, landing before the CENTER (or the tile the file names).
- [ ] Shops, trades, gifts, tutors, hidden items and side games of the file: there, or a reason.
- [ ] Nothing still says "unsure" that could now be checked; no text copied; every source credited.
- [ ] KANTO, JOHTO, HOENN, JohKanto, SEVII and SINNOH get the same check; their lists of places are still to be written.

## Left to the owner
Each file lists its own near the top (UNOVA at its end, RANSEI in its section 13). The ones that touch more than one region:
- ZYGARDE in KALOS (our default) or ALOLA.
- Whether a legend shown away from home may ever be caught there (our default: no), above all SINNOH's twelve in HISUI and the fights of the CROWN TUNDRA.
- MANAPHY and PHIONE: HOOPA's rings (the plan) or HISUI's Seaside Hollow. HOOPA itself: the rings, or a place.
- Homes we invented because the games give none: DIANCIE, VOLCANION, MAGEARNA, MARSHADOW, ZERAORA, MELTAN and MELMETAL, ZARUDE, MELOETTA.
- Arrival towns HUMILAU, HULBURY and Cabo Poco.
- How many of UNOVA's missing places are built by hand.
