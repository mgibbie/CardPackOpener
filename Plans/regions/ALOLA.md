# ALOLA: NOTES FOR BUILDING THE REGION

Four natural islands and one made island, from Pokemon Sun, Moon, Ultra Sun and Ultra Moon. Everything is in our own words; numbers, names and lists are facts gathered from the pages named at the end. What could not be confirmed says "unsure".

## What stands (31 December 2026)
Built, and played from VERMILION's pier to the HALL OF FAME, ROCKET'S CASTLE and the last beast by four walks (`overworld/tests/alola_walk_1..4_test.mjs`).
Whoever asks what the game has looks here first; the sections below are the source games', not ours.
- **Ground and people:** 345 maps from `tools/regions/ALOLA` (127 places, written in the words of `tools/regionkit/GUIDE.md`), 491 trainers' teams, 4 kahuna
  stamps, 39 places to FLY to, 111 maps with wild POKéMON, every one with a fakemon.
- **The story** is ULTRA SUN and ULTRA MOON's, with SUN and MOON's opening, the beast hunt with LOOKER and ANABEL, and MINA's petals. LAPRAS and MACHAMP
  are lent by the story, so SURF and STRENGTH wait for them (`gates` in `overworld/regions_extra.json`).
- **Its eighteen legendaries are at home** (`overworld/ow_alola_legends.js`): the TAPU in their ruins, NECROZMA in the crater (a CHAMPION finds it there again if it
  fainted), MAGEARNA, MARSHADOW (at night), ZERAORA, and MELMETAL after the MELTAN on OUTER CAPE's scrap heap. Each is met once a save, wherever it was caught;
  whoever has TAPU KOKO or NECROZMA from a ring hears a word instead of a battle, and the story goes on. The ULTRA BEASTS are many: one from a ring takes
  nothing from the hunt, and another of each lives in its own world.
- **Left out or told another way:** some fakemon of ULTRA SPACE's Wilds have no walking picture; prizes the game lacks (Light Ball, Beast Ball, Big Nugget and
  the like) are others; the older legends of the Wilds' holes are not there, since their homes are elsewhere; no Festival Plaza, Pelago, Photo Club or Mantine Surf.
- **ZYGARDE** stays in KALOS, as the default below says.
- **To the live site** go the files made from `tools/regions/ALOLA`; until the site serves them nothing of ALOLA shows (`needs` in `overworld/regions_extra.json`).

## Decisions we made
Ours, not the games'. What is still the owner's to decide is gathered at the end of this section.
1. **Getting in and out.** Alola opens with all the other later regions when SINNOH's League is won, and it may be the first of them you see or the last. The S.S. ANNE ties up at **Hau'oli's Marina**; her captain stands on the pier and sails you back to KANTO at any time. The ferries between the islands are Alola's own and open as the story does.
2. **Who you are.** A visiting CHAMPION with your whole team, not a child who has just moved. Professor KUKUI meets the ship and lends you a room in the bungalow in the Outskirts; the woman who keeps it does what MOM does in the games. (MOM herself is at home in KANTO.)
3. **Your Alola starter:** ROWLET, LITTEN or POPPLIO from HALA on the stage at Iki Town, with KUKUI beside him.
4. **One story from two pairs.** We build ULTRA SUN and ULTRA MOON's: its map, trials, squad, NECROZMA, castle, and HAU on the last throne. From SUN and MOON we take the calmer opening at Iki Town. Which scene comes from which pair is set out under "The story" (section 4).
5. **Both versions in one game.** Things in only one of a pair, or by day in one and by night in the other, are all here: one clock, one Altar, one lake. In the lists take US/UM's tables, and add what only S/M has at a small rate.
6. **SOLGALEO and LUNALA.** Play the flutes at the Altar by day and NEBBY becomes SOLGALEO, by night LUNALA. The second COSMOG, from the mirrored world, grows into the other, so both can be had.
7. **Levels.** No level in this file is used: everybody follows the strongest of your team, as the plan says. **Totems** and kahunas are at the top of that range (2 above), a totem's helpers level with you. No line about obeying: a CHAMPION's team obeys.
8. **"Champion" means Alola's own League.** Every "after the League" or "when Champion" below looks at Alola's, not at the title you came with.
9. **No gyms, no badges.** The passport's four **kahuna stamps** and the trials' crystals do a badge's work. What opens what is the table "Order and prizes"; what stands in the road until then is "Choke points".
10. **Rides and moves.** The rides are handed over as in the games. Where an old move does the same, a POKéMON of yours that knows it will do instead, but **only once the ride has been given**, so that nothing opens early: Rock Smash with TAUROS, Surf with LAPRAS, Strength with MACHAMP. MUDSDALE, SHARPEDO and STOUTLAND are rides only. FLY works from the start, but only to places you have stood in. CUT, WATERFALL, DIVE, ROCK CLIMB, FLASH and the bicycle open nothing here: a cliff in the way is sheer. An ESCAPE ROPE puts you back at the door you came in by, never at another.
11. **No other later region is needed.** The bosses of TEAM RAINBOW ROCKET come from other worlds and say who they are: LYSANDRE and GHETSIS here are not the men of KALOS's and UNOVA's stories, know nothing of them, and give nothing of them away. COLRESS, SINA, DEXIO, LOOKER, ANABEL, GRIMSLEY and RYUKI introduce themselves and never say you have met. Where you may have met one already (COLRESS and GRIMSLEY in UNOVA's League, SINA and DEXIO in KALOS), one extra line may follow, only if that region's own flag is set; without it the scene reads whole.
12. **The Wilds of Ultra Space show no legendary of another region**: those have their own homes in our game. They keep their ordinary POKéMON and one fakemon each.
13. **Wild POKéMON, homes for all of Alola's own, the fly map:** the section "Our additions", after the legendaries.
14. **For the last audit:** the table "Places by kind" is the full list. Nothing on it may be missing from the built region.
15. **One path inside (owner).** The regions open in any order, but inside Alola there is **one path**. After every trial, every kahuna and every great fight stands **one choke point**: a spot on the road on that nobody passes until that fight is won, with no way round it by land, water, ride, ferry or FLY. The section "Choke points" is the list, in order; `tools/regions/ALOLA/chokes.json` says the same for a machine, and `node tools/regions/chokes.mjs ALOLA` proves it. Where another line of this file seems to say otherwise, that section wins. No choke point shuts you in: healing, the way back and the captain to KANTO stay open.

**Still the owner's to decide**
- **ZYGARDE** can live in only one region: KALOS's Terminus Cave (**our default: build to this unless the owner says otherwise**) or Resolution Cave here. Every ZYGARDE, Cell, Core and Cube further down is then the source's record and is not built. With KALOS as its home, the Route 16 trailer is only a laboratory, DEXIO's fight there gives another prize, and GUZZLORD's old lair is what waits in Resolution Cave.
- **The beast hunt with LOOKER and ANABEL** (S/M only). We suggest building it, after RAINBOW ROCKET (steps 52 to 56 of "Choke points"; without it, the last two choke points on Poni open when GIOVANNI is beaten): it is the best of S/M's late story, and a beast is not one of a kind, so meeting it in Alola as well as in its own world breaks nothing.
- **LUSAMINE joined with NIHILEGO** in Ultra Space (S/M's climax) cannot stand beside US/UM's in one telling. We leave it out.
- **MELTAN and MELMETAL** belong to no place in any of the four games; "Our additions" has a suggestion.
- **The side parks** (Festival Plaza, Poké Pelago, the Photo Club, Mantine Surf): which of them come with the region, and which later.

**What is in this file**
1. This page: the decisions above, how to read the notes, the whole region as a grid and a list, order of play.
2. Melemele, Akala, Aether Paradise, Ula'ula, Poni: every place, each island with its own grid and join table.
3. Ultra Space and TEAM ROCKET'S CASTLE.
4. The story, scene by scene.
5. The island challenge: order and prizes, the choke points, trials, grand trials, the League.
6. Rivals and villains, fight by fight.
7. Legendaries; then our additions: fakemon, homes, the fly map.
8. Everything else: starters, rides, gifts, trades, quests, daily things, side games, people, the feel of the place.
9. Appendices: machines and teachers; movesets.
10. What is unsure, and the pages used.

## How to read a place
- **S/M** = Sun and Moon, **US/UM** = Ultra Sun and Ultra Moon. "All four games" or no mark = in both pairs. The two pairs tell the same story with a different end; **the later pair has more in it** (more places, more POKéMON, better trials). We build US/UM's (see decision 4).
- **Size** is in GBA screens of 15x10 tiles. These are **our estimates** from the area maps, not measured: the games are in 3D. Fire Ash sizes in brackets are in tiles and exact.
- **Fire Ash** says whether that fan game has a map, with its number. Those maps are plain, in a FireRed style, and follow the cartoon more than the games, so treat them as a sketch.
- **Wild lists:** `A-` = Alolan shape, `(m)` = LYCANROC's or another's midnight shape. "Patch 1, 2..." are the source's own numbers for separate patches of grass in one place: they only say that the lists differ, not where each patch lies. "Berry pile" = under a berry tree; "rustling patch", "shaking plant" and "shadow overhead" are POKéMON that rush at you in the open. "Only as a called helper" = comes only when a wild POKéMON calls for help. "Called in by weather" = a helper that comes only while it rains, hails, is very sunny or a sandstorm blows: CASTFORM in any of them (about 11%), or 1% where the weather has its own helper (about 10%: POLIWHIRL and its line, GOOMY or SLIGGOO in rain, VANILLITE or VANILLISH in hail, GABITE in a sandstorm; VANILLUXE 1%).
- **Trainers** are given as class, name, team with levels; "or" marks another team of the same person (version, or your starter).
- **Item checklist** is every item recorded there, whether lying about, hidden or handed over; the notes above it say where the notable ones are.
- **Shop stock:** "standard Mart list" means the blue counter of every PC, which grows with the number of trials done: Poke Ball 200, Great Ball 600, Ultra Ball 800, Potion 200, Super Potion 700, Hyper Potion 1500, Max Potion 2500, Full Restore 3000, Revive 2000, Antidote 200, Paralyze Heal 300, Awakening 100, Burn Heal 300, Ice Heal 100, Full Heal 400, Escape Rope 1000, Repel 400, Super Repel 700, Max Repel 900, Honey 300, Adrenaline Orb 300 (US/UM also Poke Toy 100). The second counter of a PC is different in each town.
- Every **Pokemon Center** has the nurse in the middle, two Mart counters on one side and a café on the other, and PC and trash bin; red roof outside.

## The whole region

```
      W                                                                                  E
 N         +------------------+                         +---------------------+
           |    MELEMELE      |                         |       AKALA         |
           |  yellow, 1st     |                         |   pink, 2nd         |
           |  Hau'oli, Iki    |                         | Heahea, Paniola,    |
           +---------+--------+                         | Royal Ave, Konikoni |
                     |ferry, surf beach                 +----------+----------+
                     |                                             |
                     |        +--------------------+               |
                     +--------|  AETHER PARADISE   |---------------+
                     |        |  white, in mid-sea |               |
                     |        +---------+----------+               |
  +-----------------+|                  |                          |
  |      PONI       ||                  |            +-------------+-----------+
  |  purple, 4th    |+------------------+------------|        ULA'ULA          |
  |  Seafolk, canyon|                                |  red, 3rd, the biggest  |
  |  [Exeggutor I.] |                                |  Malie, Po Town,        |
  +--------+--------+                                |  Mount Lanakila, LEAGUE |
           |                                         +-------------------------+
           | from the Altar, a hole in the sky
      [ULTRA SPACE]
 S
```

Rough place of each on a map 40 wide and 23 tall (column, row of its middle; from a drawn map of the region): Melemele 14, 5. Akala 26, 6. Aether Paradise 16, 14. Ula'ula 35, 16. Poni 4, 10. Exeggutor Island lies close off Poni (which side: unsure; the boat leaves from the Seafolk Village).

**How the islands join**

| From | To | By | Opens |
|---|---|---|---|
| Hau'oli Marina | Heahea City | KUKUI's boat, then ferry | grand trial 1 (HALA) |
| Hano Grand Resort | Aether Paradise | FABA's boat | grand trial 2 (OLIVIA); the ferry from Heahea after the first visit |
| Aether Paradise | Malie City | boat | after the first visit (NIHILEGO driven back) |
| Malie City | Aether Paradise, the works quay | GLADION's boat, by night | grand trial 3 (NANU) |
| Aether Paradise | Seafolk Village | boat | after the raid (LUSAMINE) |
| Any ferry hall | any other you have stood in | ferry | from the first visit to Aether on; no hall names a place before the story has taken you there |
| Seafolk Village | Exeggutor Island | rowing boat | after the Ruins of Hope |
| Altar on Poni | Ultra Space | on SOLGALEO or LUNALA | the city once NECROZMA has fled the Altar; the beast worlds after ULTRA NECROZMA; the Wilds and the mirrored world after the League |
| Big Wave, Heahea, Ula'ula, Poni beaches (US/UM) | the next one round | MANTINE | after grand trial 1, and only to a beach you have already walked onto (Heahea's counts from grand trial 1) |
| Any landing place | any you have stood in | CHARIZARD (your own FLY: from the start) | trial 3 |

There is no way to surf from one island to another: each has its own closed bit of sea.

**Order of play, place by place (level of the wild POKéMON in brackets, rough)**
Outskirts, Route 1, Iki Town, Trainers' School (2-6); Hau'oli, Route 2, Cemetery, Berry Fields, Verdant Cavern (7-11); Route 3, Meadow, Seaward Cave, Kala'e Bay (9-14); **HALA**. Heahea, Route 4, Paniola, Ranch, Route 5, Brooklet Hill (13-18); Route 6, Royal Avenue, Route 7, Wela (16-20); Route 8, Lush Jungle (17-22); Diglett's Tunnel, Route 9, Konikoni, Memorial Hill, Outskirts (19-25); **OLIVIA**. Hano, Aether Paradise. Malie, its garden, Route 10, Hokulani, the garden again (25-29); Route 11, 12, Blush, Route 13, Tapu Village, Route 14, Megamart (28-33); Route 15, 16, Meadow, Route 17, Po Town (31-38); **NANU**; Aether Paradise again. Seafolk, Wilds, Ancient Path, Breaker Coast, Exeggutor Island, Ancient Path again, Canyon, Altar, Megalo Tower, MINA's round of the islands (40-47; US/UM to 52); **HAPU**. Mount Lanakila (42-54), the League (54-60). After it, in this order: Iki Town's feast, Poni Grove, TEAM ROCKET'S CASTLE, Poni Plains and Meadow, LOOKER's calls, Resolution Cave, Poni Coast to the Battle Tree (54-65). Beside that road, and open from the title on: the four guardians, the mirrored world, the Wilds of Ultra Space.

For our game the levels are not used (decision 7): they only show which place is meant to be harder than which.

## Places by kind

| Kind | Places |
|---|---|
| Towns and villages (11) | Hau'oli City (with its Outskirts), Iki Town, Heahea City, Paniola Town, Royal Avenue, Konikoni City, Malie City, Tapu Village, Po Town, Seafolk Village, Ultra Megalopolis |
| Routes (17) | 1 to 3 Melemele; 4 to 9 Akala; 10 to 17 Ula'ula; none on Poni |
| Other open ground (18) | Berry Fields, Melemele Meadow, Hau'oli Cemetery, Mahalo Trail and Plank Bridge, Paniola Ranch, Pikachu Valley, Memorial Hill, Akala Outskirts, Malie Garden, Outer Cape, Blush Mountain, Ula'ula Meadow, Poni Wilds, Ancient Poni Path, Poni Grove, Poni Plains, Poni Meadow, Poni Gauntlet |
| Coasts, seas and islands (12) | Big Wave Beach, Kala'e Bay, Melemele Sea, Heahea Beach, Hano Beach, Secluded Shore, Ula'ula Beach, Poni Beach, Poni Breaker Coast, Poni Coast, Exeggutor Island, the lake (Sunne/Moone) |
| Caves, mountains, wild interiors (13) | Verdant Cavern, Seaward Cave, Ten Carat Hill, Sandy Cave, Brooklet Hill, Wela Volcano Park, Lush Jungle, Diglett's Tunnel, Dividing Peak Tunnel, Mount Hokulani, Haina Desert, Vast Poni Canyon, Resolution Cave (and tiny Plains Grotto); Mount Lanakila counts with the League |
| Ruins and altars (5) | Ruins of Conflict, Life, Abundance, Hope; the Altar |
| Buildings of note (10) | Trainers' School, Hano Grand Resort, Battle Royal Dome, Aether Paradise, Hokulani Observatory, Thrifty Megamart ruin, Aether House, Shady House, Pokemon League, Battle Tree |
| Inside other places (23) | *Melemele:* KUKUI's lab, Hau'oli's shopping mall, police station and ILIMA's house, the Marina, the Route 2 motel. *Akala:* Tide Song Hotel, Dimensional Research Lab, GAME FREAK's office, the Nursery, the working Megamart, the Fossil Restoration Center, the Route 8 motel, the Aether trailers (called "Aether Base" in some lists; Routes 8 and 16), Konikoni's lighthouse and police station. *Ula'ula:* Malie Library, community center and Kantonian Gym, the recycling plant, the geothermal power station, the Route 13 motel. *Poni:* HAPU's house |
| Ultra Space (9) | Deep Sea, Jungle, Desert, Plant, Forest, Crater, Ruin, the four Wilds, Megalo Tower |
| Special (3) | TEAM ROCKET'S CASTLE, Festival Plaza, Poké Pelago |

# MELEMELE ISLAND (the first island)

Colour: yellow. Guardian TAPU KOKO. Kahuna HALA of Iki Town. Captain ILIMA (trial in Verdant Cavern; MINA helps out late in US/UM).
The island is roughly a square, about 21 Fire Ash screens wide if every map is laid end to end. City in the south-west, a grass-and-cliff
road up the west coast and over the north, a green slope down the east, a crater in the south-east.

```
            W                                             E
 N   [Verdant Cavern]-[PC] ==== Route 3 cliffs =====+   [Mahalo Trail]-[Plank Bridge]-[Ruins of Conflict]
     [Route 2 ] (motel, W)  |   [Melemele Meadow]   |         |            (NE, high ground)
     [Route 2 ]-[Berry Flds] |    \[Seaward Cave]-[Kala'e Bay] (NE coast, reached only by cave)
     [Route 2 ]-[Cemetery]   |                      |    [IKI TOWN]
     [HAU'OLI Shopping Dist.]----- Route 1 --------Route 1--+
     [HAU'OLI Beachfront    ]---[Trainers' School]-[PC]-[Outskirts: your house]
     [Marina] (S)                                       [Kukui's lab on the beach]
     [Big Wave Beach] (US/UM)      [Ten Carat Hill (SE crater)]
 S   ~~~~~~~~~~~~~~~~~~~ Melemele Sea (S and E of the island) ~~~~~~~~~~~~~~~~~~~~~
```

**Joins**

| From | Side | To | How |
|---|---|---|---|
| Hau'oli Outskirts | N | Route 1 | open road |
| Hau'oli Outskirts | S | Kukui's lab, beach, Melemele Sea | sand; the sea needs LAPRAS |
| Route 1 | W | Trainers' School, then Hau'oli Beachfront | open road |
| Route 1 | N | Iki Town (stairs), Route 3 | the Route 3 end has the same barrier as Route 2, open after ILIMA's trial |
| Route 1 | S | Ten Carat Hill | breakable rocks: TAUROS |
| Hau'oli Beachfront | W | Shopping District | road |
| Shopping District | S | Marina; (US/UM) Big Wave Beach beyond it | road |
| Shopping District | N | Route 2 | a stubborn TAUROS stands in the road until the story moves it |
| Marina | sea | Heahea City, Malie City, Seafolk Village, Aether Paradise | ferry, as the story opens them (see "Choke points"): Heahea after HALA, Malie and Aether after the first visit to Aether, Seafolk after the raid |
| Route 2 | E | Hau'oli Cemetery, Berry Fields | side paths |
| Route 2 | NW | Verdant Cavern | by HALA's leave, after the TAUROS |
| Route 2 | N | Route 3 | a barrier, open after ILIMA's trial |
| Route 3 | W side cave | Melemele Meadow (its E door) | short cave door |
| Melemele Meadow | SW hole | Seaward Cave | cave door |
| Seaward Cave | E | Kala'e Bay | one-way ledges on the way down |
| Iki Town | N | Mahalo Trail -> Plank Bridge -> Ruins of Conflict | path |
| Kala'e Bay, beaches | sea | Melemele Sea | LAPRAS |
| Melemele Sea W | hidden door | Ten Carat Hill, undersea cave | rocks in the water: SHARPEDO |

## Hau'oli Outskirts (where you lodge) and Kukui's lab
- **Fire Ash:** no map of its own; the houses and the beach lab are in 889 Route 1 (80x80) with 890 House (32x15) and 892 Kukui's House (32x28).
- **Joins:** N to Route 1, W along the road to the Trainers' School and Hau'oli; S by a sandy path to the beach and the sea.
- **Size:** about 2 screens wide, 2 tall (our estimate). House at the east end of the road, the sea always in sight below.
- **Look:** low white modern bungalow with a flat roof and a deck, palms, bright grass, moving truck still parked outside; the lab is a big, patched-up
  wooden beach house on stilts with a surfboard on it, standing alone on yellow sand.
- **The house you lodge in (yours, in the games):** one floor. Living room with kitchen; a door upper right leads to your room (bed, desk, moving boxes); garage. In the games MOM lives here with
  her Kanto MEOWTH, just moved from Kanto; in ours it is your host and hers. She heals the party; in US/UM she also hands over a Poke Ball once a day.
- **Kukui's lab:** ground floor with a ladder up to a loft where LILLIE lives (US/UM and S/M alike) and stairs down to a basement full of tanks and
  machines; five appliances in the basement change ROTOM's form.
- **Beach:** a hurt CORSOLA lies here at night; try to heal it and a girl gives a Wide Lens (S/M).
- **Items:** Awakening in the grass right of the road; in bed with Meowth: another Awakening (S/M). Hidden: Mind Plate by the garage/truck, Earth Plate at a
  beach palm, a Pearl south of the lab each day (US/UM).
- **After the League:** TM90 and, with 50 kinds caught, the Lucky Egg from KUKUI; the Z-Crystals of the two starters you did not choose (from HAU in S/M,
  from HALA in US/UM); Enigmatic Card from an old man (S/M); Eject Button from SOPHOCLES after Rainbow Rocket (US/UM). MOM's MEOWTH fights a neighbour's
  A-MEOWTH in a silly scene and brings a PP Up (US/UM).

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 5-7: Wingull 50%, Yungoos 30%, Slowpoke 20%
  - S/M, night, Lv 5-7: Wingull 50%, A-Rattata 30%, Slowpoke 20%
  - US/UM, any time, Lv 4-7: Wingull 50%, Inkay 30%, Slowpoke 20%
**Trainers:**
- US/UM: **Youngster Kevin** Inkay 6; **Lass Madison** Yungoos 6; **Swimmer Natasha** Wingull 7
**Item checklist** (found, given and hidden):
- S/M: Awakening x2, Decidium Z, Earth Plate, Enigmatic Card, Incinium Z, Lucky Egg, Mind Plate, Poke Ball, Potion, Primarium Z, TM90, Wide Lens
- US/UM: Awakening, Earth Plate, Eject Button, Lucky Egg, Mind Plate, Pearl, Poke Ball, TM90
**Shop stock:**
- S/M: PokéMart, **standard Mart list**

## Route 1
- **Fire Ash:** yes, 889 Route 1 (80x80): it holds the whole south-east of the island in one map (school in the NW, a row of houses, the beach lab in the S,
  a plateau in the SW, a door N to 893 "Melemele Forest" 60x60, which is the cartoon's and not a place in the games). Correct it by cutting it up as listed here.
- **Joins:** S/SE Outskirts; N/NW by stairs Iki Town; NE Route 3; W Trainers' School and Hau'oli; S behind breakable rocks Ten Carat Hill.
- **Size:** about 4 screens wide by 4 tall (our estimate). A loop: from your house the road climbs north between grass patches and wooden fences, splits at a
  crossroads (left to the Iki stairs, right along an eastern trail to Route 3) and the two halves meet again.
- **Look:** very bright grass, light tan dirt paths, white rail fences, palms and hibiscus, views down to the sea.
- **Items:** Potion at the end of the east trail; Poke Ball by the palm behind Jimmy; Antidote on the ledge south-west of Audrey; Potion NW of the crossroads;
  Paralyze Heal left of the Iki stairs. Behind the rocks south of Iki (TAUROS): Nest Ball in the west, Nugget at the east end past one-way ledges.
- **Story:** first catch lesson; in US/UM this is where a YUNGOOS ambushes you and KUKUI has you pick a starter, and where HAU first fights you. A playful
  ROCKRUFF follows you about (US/UM).

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 2-3: Pikipek 30%, Yungoos 30%, Ledyba 20%, Caterpie 20%
  - S/M, night [patch 1], Lv 2-3: Pikipek 30%, A-Rattata 30%, Spinarak 20%, Caterpie 20%
  - S/M, day [patch 2], Lv 2-4: Pikipek 30%, Yungoos 30%, Ledyba 20%, Caterpie 20%
  - S/M, night [patch 2], Lv 2-4: Pikipek 30%, A-Rattata 30%, Spinarak 20%, Caterpie 20%
  - S/M, day [patch 3], Lv 3-5: Yungoos 30%, Pikipek 20%, Ledyba 15%, Metapod 10%, Caterpie 10%, Grubbin 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - S/M, night [patch 3], Lv 3-5: A-Rattata 30%, Pikipek 20%, Spinarak 15%, Metapod 10%, Caterpie 10%, Grubbin 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - S/M, day [patch 4], Lv 10-13: Yungoos 30%, Pikipek 20%, Bonsly 15%, Ledyba 10%, Metapod 10%, Caterpie 10%, Munchlax 5%. Only as a called helper: Sudowoodo, Snorlax, Happiny
  - S/M, night [patch 4], Lv 10-13: A-Rattata 30%, Pikipek 20%, Bonsly 15%, Spinarak 10%, Metapod 10%, Caterpie 10%, Munchlax 5%. Only as a called helper: Sudowoodo, Snorlax, Happiny
  - US/UM, day [patch 1], Lv 2-3: Ledyba 20%, Pikipek 20%, Yungoos 20%, Grubbin 15%, Caterpie 10%, Buneary 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - US/UM, night [patch 1], Lv 2-3: Spinarak 20%, Pikipek 20%, A-Rattata 20%, Grubbin 15%, Caterpie 10%, Buneary 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - US/UM, day [patch 2], Lv 2-3: Caterpie 35%, Yungoos 35%, Buneary 30%
  - US/UM, night [patch 2], Lv 2-3: Caterpie 35%, A-Rattata 35%, Buneary 30%
  - US/UM, day [patch 3], Lv 11-14: Bonsly 30%, Rockruff 20%, Pikipek 20%, Yungoos 20%, Munchlax 10%. Only as a called helper: Sudowoodo, Snorlax, Happiny
  - US/UM, night [patch 3], Lv 11-14: Bonsly 30%, Rockruff 20%, Pikipek 20%, A-Rattata 20%, Munchlax 10%. Only as a called helper: Sudowoodo, Snorlax, Happiny
**Trainers:**
- S/M: **Youngster Jimmy** A-Rattata 3; **Lass Audrey** Caterpie 3; **Preschooler Oliver** Yungoos 4; **Youngster Kevin** Grubbin 6; **Lass Madison** Wingull 6
- US/UM: **Pokémon Trainer Hau** Popplio 5 *or* Rowlet 5 *or* Litten 5; **Lass Audrey** Buneary 3; **Youngster Jimmy** Caterpie 3; **Preschooler Oliver** A-Rattata 3
**Item checklist** (found, given and hidden):
- S/M: Antidote, Nest Ball, Nugget, Paralyze Heal, Poke Ball, Potion x2
- US/UM: Nest Ball, Nugget, PP Up, Paralyze Heal, Poke Ball x2, Potion x3
**Shop stock:**
- US/UM: PokéMart, **standard Mart list**

## Trainers' School
- **Fire Ash:** yes, 891 Pokémon School (60x60, a cartoon campus). Too grand: trim to a two-floor school, a yard with a court, a fenced grass patch.
- **Joins:** gate on the N side of the road between Route 1 and Hau'oli. A POKéMON CENTER with a café stands just east of it.
- **Size:** yard about 2x2 screens; inside two floors of 1 to 1.5 screens.
- **Look:** long dark-roofed building, yellow clay battle court, red gate on the west to a tall-grass pen, incinerator in the NE corner, bike rack SE.
- **Inside:** 1F lobby with shoe lockers, nurse's room with beds, a classroom; 2F two classrooms and the staff office.
- **What happens:** KUKUI gives the Exp. Share and sets you to beat four pupils (JOSEPH, MIA, JOEY, HIROMI), then TEACHER EMILY calls you to the office.
  Afterwards ILIMA turns up and, in US/UM, may fight you.
- **Items:** TM01 (Joseph), 5 Great Balls (Emily), Quick Claw (girl in white at the back), Potion (2F pupil), Potions by the front door and SW of the court,
  Antidote and Paralyze Heal in the pen; hidden: Flame Plate at the incinerator, Great Ball mid court, Poke Ball at the bike rack.
- **At night (US/UM):** a girl with a DRIFLOON sets you seven school mysteries: a broken loudspeaker upstairs, stairs that loop (a GASTLY, Lv 19), a slimy sound
  (the janitor's GRIMER), lights at the incinerator (a lass burning things), a cursed diary (DRIFLOON, Lv 19), a ghost class (HYPNO's trick) and the seventh, the
  girl herself, who vanishes. Prize Wise Glasses.
- **After the League:** Principal ASUKA (King's Rock), DUANE, POLLY (the VAPOREON user of the Eevee quest) and ILIMA.

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 6-8: Magnemite 50%, A-Meowth 30%, A-Grimer 20%
  - US/UM, any time, Lv 5-8: A-Meowth 50%, Zorua 30%, Magnemite 10%, A-Grimer 10%
- *Seen standing there*
  - US/UM, any time: Gastly 19, Drifloon 19
**Trainers:**
- S/M: **Youth Athlete Hiromi** Pikipek 8; **Preschooler Mia** Bonsly 7; **Youngster Joey** Metapod 7; **Rising Star Joseph** A-Grimer 8; **Teacher Emily** Magnemite 8, A-Meowth 9; **Captain Ilima** Gumshoos 15, Smeargle 14 (holds Normalium Z); **Black Belt Duane** Primeape 55, Lucario 56; **Principal Asuka** Granbull 57, Stoutland 57, Arcanine 57; **Vaporeon User Polly** Vaporeon 55
- US/UM: **Youth Athlete Hiromi** Bonsly 7; **Youngster Joey** A-Grimer 7; **Preschooler Mia** Metapod 7 (holds Oran Berry); **Rising Star Joseph** Ekans 8; **Teacher Emily** Litten 10 *or* Popplio 10 *or* Rowlet 10; **Black Belt Duane** Primeape 56, Heracross 56; **Principal Asuka** Granbull 57, Stoutland 57, Arcanine 57; **Captain Ilima** Gumshoos 60, Smeargle 60, Komala 60 (holds Normalium Z); **Vaporeon User Polly** Vaporeon 55; **Youth Athlete Deedra** Growlithe 14
**Item checklist** (found, given and hidden):
- S/M: Antidote, Exp. Share, Flame Plate, Great Ball x2, King's Rock, Paralyze Heal, Potion x3, Quick Claw, TM01
- US/UM: Antidote, Exp. Share, Flame Plate, Great Ball x2, King's Rock, Oran Berry, Paralyze Heal, Poke Ball, Potion x2, Quick Claw, TM01, Wise Glasses

## Hau'oli City
- **Fire Ash:** yes, 894 Hau'oli City (69x64: ring road, mall, PC, police, park, beach, pier in the S), 895 House (60x64), 896 PC (20x15), 898 Mall (30x26),
  899 "Hau'oli Tunnel" (25x30, not in the games). 897 "Hau'oli Outskirts" (90x100) is really a separate island of hedges and grass: do not use it as such.
- **Joins:** E Route 1; N Route 2; S Melemele Sea; ferry at the Marina. The region's biggest city, in three parts along an L-shaped seafront road.
- **Size:** Beachfront 3x2 screens (long, low), Shopping District 4x3, Marina 2x2 (our estimate).
- **Look:** wide asphalt road with kerbs, crossings and lamp posts, white and pastel low-rise shops with awnings, palms, turquoise sea; a holiday town.

### Beachfront
Sandy beach below the road with two stepped ramps, parasols, palms. A girl who teaches the Alolan greeting; tourists. In US/UM a CORSOLA to heal with a Potion
(gives Luminous Moss). Items: Potion from a woman by the tall buildings, Poke Ball under the first steps; hidden Fresh Water at the top of the beach, Pearl in the
palm between the ramps, Icicle Plate on the shore. After the League GUZMA waits here for one last fight and gives a Dawn Stone (S/M).

**Wild:**
- *Surfing*
  - S/M, any time, Lv 15-18: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 15-18: Tentacool 40%, Mantyke 20%, Finneon 20%, Wingull 20%. Only as a called helper: Remoraid
**Trainers:**
- S/M: **Pokémon Trainer Guzma** Golisopod 63, Ariados 63, Pinsir 63, Masquerain 63, Scizor 63
**Item checklist** (found, given and hidden):
- S/M: Dawn Stone, Fresh Water, Icicle Plate, Pearl, Poke Ball, Potion
- US/UM: Fresh Water, Icicle Plate, Luminous Moss, Pearl, Poke Ball, Potion

### Shopping District
- **POKéMON CENTER** (Mart and café inside, as in all of Alola; Move Deleter; a man outside gives a Heal Ball; a woman asks to be shown DRIFLOON or ABRA).
- **Tourist Bureau:** Poké Finder upgrades, daily Loto-ID, a scientist who gives 10 Ultra Balls for ten kinds caught.
- **Apparel shop and salon** side by side; LILLIE gives the Lens Case outside; a woman outside gives a Silk Scarf.
- **Malasada shop** (big malasada 350, small 200): eat there with your POKéMON.
- **Mall** (closed for works in US/UM until HALA's grand trial): clothes; an antiques stall with orbs and plates at 10000 each; the Gracidea boutique; the Battle Buffet
  (once a day, ten turns, fight whoever wants the same dish); the POKéMON Ride show (5 Great Balls); MR. HYPE (hyper training of Lv 100 POKéMON for Bottle Caps);
  tutors for the starters' pledge moves and final moves; at night the janitor's GRIMER hunt, six smears to clean (TM48). US/UM: the BEWEAR costume show with a real
  BEWEAR (Lv 28), prize Max Potion.
- **City Hall:** Revive from someone on the sofa, Shell Bell from the DELIBIRD at the desk; US/UM a father you must beat so a couple may marry (Nugget).
- **ILIMA's house:** big white house with a pool on the W side: Lumiose Galette from his mother, Ether by the pool, Everstone after beating him post-game.
- **Police station:** US/UM after OLIVIA: ILIMA has three HYPNO suspects; pick the right one (Lv 29, uses Hypnosis/Nightmare/Poison Gas/Headbutt or a like set; which is
  guilty: unsure). Prize Big Nugget. A patrol car beside it hides the Draco Plate.
- **Alola Photo Club** (US/UM, after HALA): take and dress up pictures.
- **Fenced grass** behind red gates (opened once ILIMA has been beaten): Revive opposite the PC, Tiny Mushroom by City Hall, TM49 in the south-east pen.
- **An empty lot** where MACHAMP build something. An ABRA-and-PICHU sort of grass for so early a place.
- Hidden: Insect Plate by the salon, Stardust opposite the boutique, Meadow Plate by City Hall, Toxic Plate by the Route 2 exit.
- **Story:** Skull grunts bully ILIMA; he then tests you (at the Marina in S/M, in this street in US/UM). A TAUROS blocks the north road until HALA leads it off.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 2], Lv 5-8: Abra 25%, Wingull 20%, Yungoos 20%, A-Meowth 10%, Magnemite 10%, A-Grimer 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - S/M, night [patch 2], Lv 5-8: Abra 25%, Wingull 20%, A-Rattata 20%, A-Meowth 10%, Magnemite 10%, A-Grimer 10%, Pichu 5%. Only as a called helper: Pikachu, Happiny
  - US/UM, any time [patch 1], Lv 6-9: Furfrou 25%, Mime Jr. 20%, Abra 20%, A-Meowth 10%, Magnemite 10%, A-Grimer 10%, Wingull 5%. Only as a called helper: Mr. Mime, Happiny
  - US/UM, any time [patch 2], Lv 6-9: Wingull 40%, Furfrou 15%, A-Meowth 10%, Magnemite 10%, Mime Jr. 10%, Abra 10%, A-Grimer 5%. Only as a called helper: Mr. Mime, Happiny
- *Seen standing there*
  - US/UM, any time [patch 2]: Hypno 29, Bewear 28
- *Island Scan*
  - S/M, any time [patch 2]: Klink (Thursday, Lv 8)
  - US/UM, any time [patch 2]: Scatterbug (Thursday, Lv 9)
**Trainers:**
- S/M: **Sightseer Amy** Diglett 13 *or* Dugtrio 55; **Sightseer George** Grimer 13 *or* Muk 55; **Gentleman Ronald** Pikipek 13 *or* Toucannon 55; **Cook Carver** Psyduck 13 *or* Golduck 55; **Madame Kathleen** Delibird 13 *or* Delibird 55; **Black Belt Walter** Makuhita 13 *or* Hariyama 55; **Pokémon Breeder Savannah** Pikachu 13 *or* A-Raichu 55; **Office Worker Cody** Magnemite 13 *or* Magnezone 55; **Office Worker Kristen** Carbink 13 *or* Carbink 55; **Preschooler Hannah** Drifloon 13 *or* Drifblim 55; **Rising Star Kainoa** Bagon 13 *or* Salamence 55; **Beauty Carolyn** Cutiefly 13 *or* Ribombee 55; **Lass Salla** Petilil 13 *or* Lilligant 55; **Youngster Kai** Charjabug 13 *or* Vikavolt 55; **Ace Trainer Tori** Growlithe 13 *or* Arcanine 55
- US/UM: **Team Skull Grunt** Zubat 9; **Captain Ilima** Yungoos 10, Smeargle 11 *or* Yungoos 10, Smeargle 11 *or* Yungoos 10, Smeargle 11; **Gentleman Reginald** Dunsparce 14; **Sightseer Amy** Diglett 14 *or* Dugtrio 55; **Sightseer George** Grimer 14 *or* Muk 55; **Gentleman Ronald** Spearow 14 *or* Fearow 55; **Cook Carver** Magikarp 14 (holds Leftovers) *or* Gyarados 55 (holds Leftovers); **Madame Kathleen** Seel 14 *or* Dewgong 55; **Black Belt Walter** Machop 15 *or* Machamp 55; **Pokémon Breeder Savannah** Pichu 14 *or* A-Raichu 55; **Office Worker Cody** Magnemite 14 *or* Magnezone 55; **Office Worker Kristen** Roggenrola 14 *or* Gigalith 55; **Preschooler Hannah** Drifloon 13 *or* Drifblim 55; **Rising Star Kainoa** Noibat 14 *or* Noivern 55; **Beauty Carolyn** A-Meowth 14 *or* Florges 55; **Lass Salla** Petilil 13 *or* Lilligant 55; **Youngster Kai** Ledyba 13 *or* Ledian 55; **Ace Trainer Tori** Growlithe 15 *or* Arcanine 55; **Captain Ilima** Gumshoos 60, Smeargle 60, Komala 60 (holds Normalium Z)
**Item checklist** (found, given and hidden):
- S/M: Draco Plate, Ether, Everstone, Gracidea, Great Ball, HP Up, Heal Ball, Insect Plate, Lens Case, Lumiose Galette, Make-Up Bag, Master Ball, Meadow Plate, Moomoo Milk, PP Max, PP Up, Rare Candy, Revive x2, Shell Bell, Silk Scarf, Stardust, TM48, TM49, Tiny Mushroom, Toxic Plate, Ultra Ball
- US/UM: Big Nugget, Draco Plate, Ether, Everstone, Gracidea, Great Ball, Heal Ball, Ilima's Normalium Z, Insect Plate, Lens Case, Lumiose Galette, Master Ball, Max Potion, Meadow Plate, Moomoo Milk, Nugget, PP Max, PP Up, Rare Candy, Revive x3, Shell Bell, Silk Scarf, Stardust, TM48, TM49, Tiny Mushroom, Toxic Plate, Ultra Ball
**Shop stock:**
- S/M: Mall Antique Shop Left, Adamant Orb 10000, Lustrous Orb 10000, Griseous Orb 10000, Red Orb 10000, Blue Orb 10000, Mall Antique Shop Right, Sky Plate 10000, Zap Plate 10000, Stone Plate 10000, Iron Plate 10000, Fist Plate 10000, Dread Plate 10000, Splash Plate 10000, Pixie Plate 10000, PokéMart Left, **standard Mart list**, PokéMart Right, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000, Malasada Shop, Big Malasada 350
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000, Antique Shop Left, Adamant Orb 10000, Lustrous Orb 10000, Griseous Orb 10000, Red Orb 10000, Blue Orb 10000, Antique Shop Right, Sky Plate 10000, Zap Plate 10000, Stone Plate 10000, Iron Plate 10000, Fist Plate 10000, Dread Plate 10000, Splash Plate 10000, Pixie Plate 10000, Malasada Shop, Big Malasada 350

### Marina
A blue-and-white ferry terminal on a concrete pier, a lower dock to the east. Sightseers give X Attack and X Defense; Super Potion on the dock; a vending machine
(Fresh Water 200), broken until ROTOM mends it in US/UM.

**Trainers:**
- S/M: **Team Skull Grunt** Zubat 8; **Captain Ilima** Yungoos 9, Smeargle 10 *or* Yungoos 9, Smeargle 10 *or* Yungoos 9, Smeargle 10
**Item checklist** (found, given and hidden):
- S/M: Super Potion, X Attack, X Defense
- US/UM: Fresh Water, Super Potion, X Attack, X Defense
**Shop stock:**
- both pairs: Vending Machine, Fresh Water 200

## Big Wave Beach (US/UM only)
- **Fire Ash:** no. **Joins:** N to the Marina side of Hau'oli; S end to Sandy Cave; Mantine Surf to and from Akala (Heahea Beach, after HALA) and Poni Beach (once you have walked onto it).
- **Size:** about 2 screens wide, 4 tall. **Look:** white sand, big rolling waves, surfboards stuck upright, two palm-thatched huts, tents on a slope in the NE.
- **Who:** surfers; a Skull grunt annoying a MANTINE (beat him: Fresh Water); surfer CARLTON at the top of the slope; the youngster who tells of the school ghosts.
- **Huts:** a Beach Point shop (Berry Juice 1, Full Heal 1, Max Potion 2, vitamins 2, Ether 4, Max Revive 24, Rare Candy 48, PP Up 48) and a move tutor paid in BP (Snore 4, Heal Bell 8,
  Electroweb 8, Defog 8, Low Kick 8, Uproar 8, Bind 4, Helping Hand 8, Shock Wave 4, Block 8, Last Resort 12, Worry Seed 8, Covet 4, Bug Bite 4, Snatch 8, Recycle 8).
- **Items:** White Herb behind the tents, beside a PYUKUMUKU.

**Trainers:**
- US/UM: **Team Skull Grunt** Drowzee 9
**Item checklist** (found, given and hidden):
- US/UM: Fresh Water x2, Hyper Potion, Pearl, Pearl String, Soda Pop, White Herb
**Shop stock:**
- US/UM: Beach Point Exchange, Berry Juice 1BP, Full Heal 1BP, Max Potion 2BP, HP Up 2BP, Protein 2BP, Iron 2BP, Calcium 2BP, Zinc 2BP, Carbos 2BP, Ether 4BP, Max Revive 24BP, Rare Candy 48BP, PP Up 48BP

## Sandy Cave (US/UM only)
- One German list of places has a "beach cave" at Hau'oli: most likely this one (unsure).
- **Fire Ash:** no. **Joins:** N mouth on the south end of Big Wave Beach. **Size:** about 2x2 screens, one floor cut up by water (LAPRAS, SHARPEDO, MACHAMP to see it all).
- **Look:** pale sand floor, damp tan walls, blue pools. **Items:** Big Pearl on the first island; TM24 in the north behind a heavy block (MACHAMP); Light Clay in the SE behind sea rocks (SHARPEDO).

**Wild:**
- *Grass/ground*
  - US/UM, any time, Lv 6-9: Zubat 70%, Psyduck 30%
**Item checklist** (found, given and hidden):
- US/UM: Big Pearl, Light Clay, TM24

## Iki Town
- **Fire Ash:** yes, 902 Iki Town (44x50: upper terrace with a statue and a stage, two houses lower down, and a PC the real town does not have), 903 House (40x30), 904 PC.
- **Joins:** S stairs down to Route 1; N past the stage to the Mahalo Trail. **Size:** about 2.5 x 3 screens.
- **Look:** a ring of thatched wooden houses round a beaten-earth plaza; in the middle a raised square wooden stage carved with TAPU KOKO's yellow face, torches, forest all round.
- **Buildings:** HALA's house (the largest; ZYGARDE core inside); a house in the SW whose woman wants the letter from Kala'e Bay (Stardust, US/UM); other homes. No PC, no Mart.
- **Story:** the first meeting with LILLIE runs from here; the night festival, where you fight HAU before the island's guardian, the Z-Ring; later the grand trial on the stage.

**Trainers:**
- S/M: **Pokémon Trainer Hau** Popplio 5 *or* Rowlet 5 *or* Litten 5 *or* Pichu 6, Popplio 7 *or* Pichu 6, Rowlet 7 *or* Pichu 6, Litten 7; **Island Kahuna Hala** Mankey 14, Makuhita 14, Crabrawler 15 (holds Fightinium Z); **Glaceon User Rea** Glaceon 55
- US/UM: **Pokémon Trainer Hau** Pichu 6, Popplio 7 *or* Pichu 6, Rowlet 7 *or* Pichu 6, Litten 7; **Island Kahuna Hala** Machop 15, Makuhita 15, Crabrawler 16 (holds Fightinium Z) *or* Hariyama 63, Machamp 63, Bewear 63, Poliwrath 63, Crabominable 63 (holds Fightinium Z); **Glaceon User Rea** Glaceon 55
**Item checklist** (found, given and hidden):
- S/M: Fightinium Z, Ride Pager, TM54, Z-Ring
- US/UM: Decidium Z, Fightinium Z, Incinium Z, Primarium Z, Ride Pager, Stardust, TM54, Z-Power Ring

## Mahalo Trail, Plank Bridge, Ruins of Conflict
- **Fire Ash:** none of the three (917 Ruins of Life and 938 Ruins of Abundance can lend their stone hall).
- **Joins:** S Iki Town; the trail winds up N/NE; the bridge runs over a gorge; the ruins' door is at the far end.
- **Size:** trail about 2x3 screens, bridge a straight 2 screens, ruins 1x1 outer hall + 1x2 inner hall + 1x1 altar.
- **Look:** dirt steps under trees, then a long sagging dark-wood plank bridge between cliff stacks with a waterfall and river far below; the ruins are grey carved stone with
  yellow trim (the trim follows the island colour; exact shade unsure) and a painted wooden altar.
- **Scene:** three SPEAROW peck at NEBBY (COSMOG) on the bridge, LILLIE begs for help, the bridge breaks, TAPU KOKO catches you and leaves a Sparkling Stone.
- **Items:** Electric Seed on the far right beyond the bridge. US/UM after the League: LILLIE gives Solganium Z or Lunalium Z here.
- **Ruins:** closed to you until you are Champion; TAPU KOKO at the altar (Lv 60); catching it gives Tapunium Z.

**Item checklist (Main Area)** (found, given and hidden):
- US/UM: Lunalium Z, Solganium Z
**Wild (Plank Bridge):**
- *Seen standing there*
  - US, any time: Solgaleo 60
  - UM, any time: Lunala 60
**Item checklist (Plank Bridge)** (found, given and hidden):
- both pairs: Electric Seed, Sparkling Stone

**Wild (Altar):**
- *Seen standing there*
  - all four games, any time: Tapu Koko
**Item checklist (Altar)** (found, given and hidden):
- both pairs: Tapunium Z

## Route 2
- **Fire Ash:** yes, 900 Route 2 (75x64); check it against the list of side places below.
- **Joins:** S Hau'oli; E off the first ramp the Cemetery; E half-way up the Berry Fields; N end PC, Verdant Cavern (W/NW) and the barrier to Route 3.
- **Size:** about 3 screens wide by 5 tall. A road climbing north along the west coast, in steps: ramp, cemetery turning, motel, berry turning, top meadow.
- **Look:** grassy terraces with low cliffs, wooden fences, sea to the west.
- **Buildings:** the **motel** (W side, one storey, four doors; the man in room 2 has Nest Balls; an old truck behind it; after the League LOOKER and ANABEL take a room and give 10 Beast
  Balls); **GUZMA's parents' house** opposite (TM87 after his defeat; golf trophies); the **PC** at the top (Hau hands you 3 Revives; trade a SPEAROW for a MACHOP in S/M, a HAWLUCHA in US/UM).
- **Items:** Super Potion behind the truck; Star Piece behind rocks S of the motel (TAUROS); Heal Ball on the ledges by the cemetery turning; Revive on the ledge N by the PC; Super Potion by
  Isabella; hidden Repel/Ether at the truck, Stardust in a NE palm. Berry tree NE of the PC.
- **US/UM:** a lost MEOWTH to chase round the route (stare, do not grab): X Speed, X Attack, X Sp. Atk. After ILIMA's trial the guide at the Route 3 gate lets you work the barrier once a day; before it, nobody touches it.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 7-10: A-Meowth 30%, Abra 20%, Smeargle 20%, Drowzee 20%, Yungoos 10%
  - S/M, night [patch 1], Lv 7-10: A-Meowth 30%, Abra 20%, Smeargle 20%, Drowzee 20%, A-Rattata 10%
  - S/M, day [patch 3], Lv 7-10: Spearow 40%, Growlithe 20%, Cutiefly 20%, Smeargle 10%, Yungoos 10%
  - S/M, night [patch 3], Lv 7-10: Spearow 40%, Growlithe 20%, Cutiefly 20%, Smeargle 10%, A-Rattata 10%
  - US/UM, day [patch 1], Lv 6-9: Ekans 20%, Makuhita 20%, Drowzee 10%, Abra 10%, Yungoos 10%, Smeargle 10%, A-Meowth 10%, Furfrou 10%
  - US/UM, night [patch 1], Lv 6-9: Ekans 20%, Drowzee 20%, Makuhita 10%, Abra 10%, A-Rattata 10%, Smeargle 10%, A-Meowth 10%, Furfrou 10%
  - US/UM, day [patch 3], Lv 7-10: Ekans 20%, Makuhita 20%, Drowzee 10%, Spearow 10%, Yungoos 10%, Smeargle 10%, Cutiefly 10%, Growlithe 10%
  - US/UM, night [patch 3], Lv 7-10: Ekans 20%, Drowzee 20%, Makuhita 10%, Spearow 10%, A-Rattata 10%, Smeargle 10%, Cutiefly 10%, Growlithe 10%
  - US/UM, day [patch 4], Lv 7-10: Cutiefly 30%, Spearow 30%, Yungoos 20%, Smeargle 10%, Growlithe 10%
  - US/UM, night [patch 4], Lv 7-10: Cutiefly 30%, Spearow 30%, A-Rattata 20%, Smeargle 10%, Growlithe 10%
- *Rustling patch*
  - S/M, day [patch 2], Lv 9-10: Yungoos 70%, Makuhita 30%
  - S/M, night [patch 2], Lv 9-10: A-Rattata 70%, Makuhita 30%
  - US/UM, day [patch 2], Lv 7-10: Ekans 50%, Makuhita 30%, Dunsparce 15%, Drowzee 5%
  - US/UM, night [patch 2], Lv 8-11: Ekans 50%, Drowzee 30%, Dunsparce 15%, Makuhita 5%
- *Berry pile*
  - S/M, any time [patch 3], Lv 7-10: Crabrawler 100%
  - US/UM, any time [patch 2], Lv 8-11: Crabrawler 100%
- *Island Scan*
  - S/M, any time [patch 3]: Chikorita (Friday, Lv 10)
  - US/UM, any time [patch 4]: Bulbasaur (Friday, Lv 10)
**Trainers:**
- S/M: **Beauty Krystal** Gastly 9; **Preschooler Kaleb** Spearow 8; **Backpacker Ashley** Cottonee 10; **Preschooler Malia** Cutiefly 9; **Pokémon Breeder Jay** Butterfree 10; **Lass Isabella** Misdreavus 9
- US/UM: **Beauty Krystal** Cutiefly 9; **Preschooler Dylan** Drifloon 8; **Surfer Carlton** Delibird 9; **Gentleman Stanley** Murkrow 10; **Lass Isabella** Flabébé 9; **Pokémon Breeder Jay** Rockruff 10
**Item checklist** (found, given and hidden):
- S/M: Beast Ball, Chesto Berry, Heal Ball, Leppa Berry, Nest Ball, Oran Berry, Persim Berry, Repel, Revive x2, Sitrus Berry, Star Piece, Stardust, Super Potion x2, TM87
- US/UM: Ether, Heal Ball, Nest Ball, Revive x2, Star Piece, Stardust, Super Potion x2, TM87, X Attack, X Sp. Atk, X Speed
**Shop stock:**
- both pairs: PokéMart Left, **standard Mart list**, PokéMart Right, Super Potion 700, Heal Ball 300, Nest Ball 1000, Luxury Ball 1000, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000

## Hau'oli Cemetery
- **Fire Ash:** no. **Joins:** W to the top of Route 2's first ramp. **Size:** about 2x1.5 screens.
- **Look:** a terraced lawn with rows of grey stones, one lamp, dark trees, a dim feel even by day. A widow with a MACHAMP stands here at night (gives TM56).
- **Items:** Paralyze Heal behind the SW grave, Super Potion NW, Big Mushroom behind the NE one, TM100 along the east path; hidden at the lamp: Spooky Plate, Ether, Great Ball.
  Max Elixir from HAU after NECROZMA (US/UM). ILIMA fights you here in MINA's trial (US/UM).

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 7-10: Gastly 50%, Drifloon 30%, Zubat 20%
  - S/M, night, Lv 7-10: Gastly 50%, Misdreavus 30%, Zubat 20%
  - US/UM, day, Lv 6-9: Drifloon 40%, Gastly 40%, Zubat 20%
  - US/UM, night, Lv 6-9: Murkrow 40%, Gastly 40%, Zubat 20%
- *Island Scan*
  - S/M, any time: Litwick (Saturday, Lv 10)
  - US/UM, any time: Litwick (Saturday, Lv 9)
**Trainers:**
- S/M: **Gentleman Stanley** Makuhita 9; **Pokémon Breeder Ikue** Pikachu 9; **Office Worker Jeremy** A-Diglett 9; **Umbreon User Braiden** Umbreon 55
- US/UM: **Office Worker Jeremy** Pikipek 9; **Preschooler Malia** Happiny 8; **Pokémon Breeder Ikue** Pikachu 9; **Captain Ilima** Gumshoos 51, Smeargle 51, Komala 51 (holds Normalium Z); **Umbreon User Braiden** Umbreon 55
**Item checklist** (found, given and hidden):
- S/M: Big Mushroom, Ether, Great Ball, Paralyze Heal, Spooky Plate, Super Potion, TM100, TM56
- US/UM: Big Mushroom, Ether, Great Ball, Max Elixir, Orange Petal, Paralyze Heal, Spooky Plate, Super Potion, TM100, TM56

## Berry Fields
- **Fire Ash:** no. **Joins:** W to Route 2. **Size:** about 1.5x1.5 screens: a square fenced field of berry bushes in rows and a farmhouse.
- **Who:** the berry farmer with his DELIBIRD helpers (Revive); a Berry Master who asks for one berry at a time.
- **S/M story:** a Skull grunt bullies the farmer. **US/UM story:** the Ultra Recon Squad appear here instead.
- **Items:** Silver Powder behind the house, Big Mushroom in the SW corner, hidden Repel in a bucket, Paralyze Heal by the pots (S/M).

**Wild:**
- *Special*
  - US/UM, any time: Crabrawler 100%
**Trainers:**
- S/M: **Team Skull Grunt** Drowzee 10
**Item checklist** (found, given and hidden):
- S/M: Big Mushroom, Oran Berry, Repel, Revive, Silver Powder, Sitrus Berry
- US/UM: Big Mushroom, Oran Berry x2, Persim Berry, Repel, Revive, Silver Powder, Sitrus Berry

## Verdant Cavern (first trial)
- **Fire Ash:** yes, 905 Verdant Cavern (30x35), small; needs the two levels and the dens.
- **Joins:** mouth E to Route 2 opposite the PC; the totem's den opens to the sky at the N end. **Size:** about 3x3 screens plus a 1x1 den.
- **Look:** brown cave with a green, light-pierced roof, ferns and moss, a wooden bridge over the middle, ramps and one-way ledges.
- **Trial and items:** see "Trials". Super Potions x2, Revive hidden in the big rock, TM31 on the SW ledge, X Defense in the NW; once you have TAUROS, TM46 and a hidden Energy Root.
- After the trial it is an ordinary cave with wild POKéMON.

**Wild (Trial Site):**
- *Grass/ground*
  - S/M, any time, Lv 8-11: Zubat 70%, A-Diglett 30%
  - US/UM, any time, Lv 8-11: A-Diglett 35%, Zubat 35%, Noibat 30%
- *Rustling patch*
  - S, any time, Lv 11-11: Yungoos 100%
  - M, any time, Lv 11-11: A-Rattata 100%
  - US, any time, Lv 10-10: Yungoos 100%
  - UM, any time, Lv 10-10: A-Rattata 100%
- *Seen standing there*
  - M, any time: Pheromosa
**Trainers (Trial Site):**
- US/UM: **Team Skull Grunt** Drowzee 11
**Item checklist (Trial Site)** (found, given and hidden):
- S/M: Revive, Super Potion x2, TM31, X Defense
- US/UM: Revive, Super Potion x2, TM31, TM46, X Defense
**Item checklist (Totem's Den)** (found, given and hidden):
- S/M: Great Ball, Normalium Z, TM46
- US/UM: Energy Root, Great Ball, Normalium Z

## Route 3
- **Fire Ash:** yes, 901 Route 3 (60x91), cliffs; about right.
- **Joins:** W the barrier at the top of Route 2; a cave door off the N stretch to Melemele Meadow; S down to Route 1 (stairs, a one-way feel but passable both ways: unsure), with a second barrier at their foot. Both barriers open together, after ILIMA's trial.
- **Size:** about 5 screens wide along the north, then 4 tall down the east side; a high bridge over a ravine at the turn.
- **Look:** bare tan-brown cliffs with grass tufts; the shadows of birds wheel over the path and drop on you.
- **Items:** Heal Ball right of the N grass, Sharp Beak in the birds' alcove (hidden Stardust beside it), Soothe Bell from a man just before the bridge, Super Potion S of the bridge, Nest Ball by the
  berry tree in the S, TM83 behind rocks in the NE (TAUROS), Red Card (S/M) or TM19 (US/UM) for beating MAKANA. A man wants to be shown a ROCKRUFF (S/M) or SABLEYE (US/UM).
- **Story:** HAU fights you at the meadow turning.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 9-12: Spearow 40%, Mankey 20%, Cutiefly 20%, Delibird 10%, Yungoos 10%
  - S/M, night [patch 1], Lv 9-12: Spearow 40%, Mankey 20%, Cutiefly 20%, Delibird 10%, A-Rattata 10%
  - S/M, day [patch 3], Lv 9-12: Spearow 49%, Mankey 20%, Cutiefly 20%, Yungoos 10%, Bagon 1%. Only as a called helper: Salamence
  - S/M, night [patch 3], Lv 9-12: Spearow 49%, Mankey 20%, Cutiefly 20%, A-Rattata 10%, Bagon 1%. Only as a called helper: Salamence
  - US/UM, any time [patch 1], Lv 9-12: Mankey 30%, Spearow 30%, Cutiefly 30%, Hawlucha 10%
  - US/UM, any time [patch 3], Lv 9-12: Mankey 30%, Cutiefly 30%, Spearow 29%, Hawlucha 10%, Bagon 1%. Only as a called helper: Salamence
- *Shadow overhead*
  - S, any time [patch 1], Lv 11-12: Spearow 70%, Rufflet 30%
  - M, any time [patch 1], Lv 11-12: Spearow 70%, Vullaby 30%
  - US, any time [patch 2], Lv 10-13: Spearow 70%, Rufflet 30%
  - UM, any time [patch 2], Lv 10-13: Spearow 70%, Vullaby 30%
- *Berry pile*
  - S/M, any time [patch 1], Lv 9-12: Crabrawler 100%
  - US/UM, any time [patch 2], Lv 10-13: Crabrawler 100%
- *Island Scan*
  - S/M, any time [patch 3]: Cyndaquil (Sunday, Lv 12)
  - US/UM, any time [patch 3]: Charmander (Sunday, Lv 12)
**Trainers:**
- S/M: **Rising Star Tatiana** Petilil 13; **Pokémon Trainer Hau** Pikachu 13, Popplio 14 *or* Pikachu 13, Rowlet 14 *or* Pikachu 13, Litten 14; **Rising Star Joshua** Growlithe 13; **Rising Star Ian** Psyduck 13; **Ace Trainer Makana** Rockruff 13, Slowpoke 14 (holds Red Card)
- US/UM: **Rising Star Ian** Psyduck 12; **Rising Star Tatiana** Cottonee 12; **Pokémon Trainer Hau** Popplio 13, Noibat 11, Pikachu 12 (holds Sitrus Berry) *or* Rowlet 13, Noibat 11, Pikachu 12 (holds Sitrus Berry) *or* Litten 13, Noibat 11, Pikachu 12 (holds Sitrus Berry); **Rising Star Joshua** Growlithe 12; **Ace Trainer Makana** Slowpoke 14, Butterfree 14
**Item checklist** (found, given and hidden):
- S/M: Cheri Berry, Chesto Berry, Heal Ball, Leppa Berry, Nest Ball, Pecha Berry, Red Card, Sharp Beak, Sitrus Berry, Soothe Bell, Stardust, Super Potion, TM83
- US/UM: Cheri Berry, Chesto Berry, Heal Ball, Leppa Berry, Nest Ball, Pecha Berry, Sharp Beak, Sitrus Berry, Soothe Bell, Stardust, Super Potion, TM19, TM83

## Melemele Meadow
- **Fire Ash:** yes, 910 (30x30). **Joins:** E door to Route 3; a hole in the SW to Seaward Cave. **Size:** about 2.5x2 screens, a bowl ringed by cliffs.
- **Look:** wall-to-wall yellow flowers; walking through them is like tall grass. Sparkles give Yellow Nectar (turns ORICORIO to its Pom-Pom style). A photo spot SW.
- **Items:** Great Ball SE, Net Ball on a ledge, Poison Barb far left up the cliff, hidden Honey (three, US/UM).
- **Story:** S/M: you find runaway NEBBY at the end of the west ledge. US/UM: actor MEREDITH's ORICORIO fights here.

**Wild:**
- *Grass/ground*
  - S, any time, Lv 9-12: Cottonee 30%, Cutiefly 30%, Oricorio (p) 20%, Caterpie 10%, Metapod 9%, Butterfree 1%
  - M, any time, Lv 9-12: Petilil 30%, Cutiefly 30%, Oricorio (p) 20%, Caterpie 10%, Metapod 9%, Butterfree 1%
  - US, any time, Lv 9-12: Oricorio (p) 20%, Flabébé (y) 20%, Cottonee 20%, Cutiefly 20%, Caterpie 10%, Metapod 9%, Butterfree 1%. Only as a called helper: Flabébé (w), Flabébé (o)
  - UM, any time, Lv 10-12: Oricorio (p) 20%, Flabébé (y) 20%, Petilil 20%, Cutiefly 20%, Caterpie 10%, Metapod 9%, Butterfree 1%. Only as a called helper: Flabébé (w), Flabébé (o)
- *Seen standing there*
  - S, any time: Buzzwole
**Trainers:**
- US/UM: **Actor Meredith** Oricorio 12
**Item checklist** (found, given and hidden):
- S/M: Great Ball, Net Ball, Poison Barb, Yellow Nectar
- US/UM: Great Ball, Honey x3, Net Ball, Poison Barb, Yellow Nectar

## Seaward Cave
- **Fire Ash:** no. **Joins:** N to the Meadow, E to Kala'e Bay. **Size:** about 2x2 screens; one-way ledges make it a one-way slide down unless you walk round.
- **Look:** wet blue-grey cave, streams, sea light at the lower door.
- **Items:** Escape Rope at the N door, Heal Ball, Super Potion, Never-Melt Ice on a raised spot, Expert Belt behind rocks on the N path (TAUROS), Star Piece and Stardust hidden in rocks, Max Revive (S/M) or
  TM79 (US/UM) over the water (LAPRAS). US/UM: NEBBY is found here, with DULSE and SOLIERA.

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 9-12: Zubat 70%, A-Diglett 30%
  - US/UM, any time, Lv 9-12: Smoochum 30%, Psyduck 30%, Zubat 20%, Delibird 20%. Only as a called helper: Jynx, Happiny
- *Surfing*
  - S/M, any time, Lv 15-18: Zubat 80%, Psyduck 20%
  - US/UM, any time, Lv 15-18: Zubat 55%, Seel 30%, Delibird 10%, Psyduck 5%
- *Fishing*
  - S/M, any time, Lv 10-15: Magikarp 99%, Barboach 1%. Only as a called helper: Gyarados, Whiscash
  - US/UM, any time, Lv 10-17: Magikarp 90%, Barboach 10%. Only as a called helper: Gyarados, Whiscash
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-15: Barboach 50%, Magikarp 50%. Only as a called helper: Whiscash, Gyarados
  - US/UM, any time, Lv 10-22: Barboach 60%, Magikarp 40%. Only as a called helper: Whiscash, Gyarados
- *Island Scan*
  - S/M, any time: Totodile (Monday, Lv 12)
  - US/UM, any time: Squirtle (Monday, Lv 12)
**Trainers:**
- US/UM: **Ultra Recon Squad Dulse** Furfrou 13; **Ultra Recon Squad Soliera** Furfrou 13
**Item checklist** (found, given and hidden):
- S/M: Escape Rope, Expert Belt, Heal Ball, Max Revive, Never-Melt Ice, Star Piece, Stardust, Super Potion
- US/UM: Escape Rope, Expert Belt, Heal Ball, Never-Melt Ice, Star Piece x2, Stardust, Super Potion, TM79

## Kala'e Bay
- **Fire Ash:** no. **Joins:** W the cave; sea on the E. **Size:** about 2x2 screens of beach and two islets inside a rock arc.
- **Look:** a white cove shut in by cliffs, very clear water. SLOWPOKE sun themselves. BAGON is a rare find in the grass.
- **Items:** Net Ball/Dive Ball at the cave door, a Dive Ball or Hyper Potion on an islet, TM5 at the S end, Prism Scale S (US/UM), hidden Pearl, Big Pearl, Star Piece. A bottle with a letter for the woman in Iki
  Town (US/UM). Photo spot E.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 15-18: Wingull 40%, Yungoos 30%, Slowpoke 20%, Bagon 10%. Only as a called helper: Slowbro, Shelgon
  - S/M, night, Lv 15-18: Wingull 40%, A-Rattata 30%, Slowpoke 20%, Bagon 10%. Only as a called helper: Slowbro, Shelgon
  - US/UM, day, Lv 15-18: Wingull 40%, Yungoos 30%, Slowpoke 20%, Bagon 10%. Only as a called helper: Slowking, Shelgon, Slowbro
  - US/UM, night, Lv 15-18: Wingull 40%, A-Rattata 30%, Slowpoke 20%, Bagon 10%. Only as a called helper: Slowking, Shelgon, Slowbro
- *Fishing*
  - S/M, any time, Lv 10-15: Magikarp 79%, Wishiwashi 20%, Shellder 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-17: Wishiwashi 35%, Magikarp 35%, Remoraid 25%, Shellder 5%. Only as a called helper: Gyarados, Octillery
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-15: Magikarp 50%, Wishiwashi 30%, Shellder 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-22: Shellder 35%, Wishiwashi 25%, Magikarp 25%, Remoraid 15%. Only as a called helper: Gyarados, Octillery
- *Surfing*
  - S/M, any time, Lv 15-18: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 15-18: Tentacool 40%, Mantyke 20%, Finneon 20%, Wingull 20%. Only as a called helper: Remoraid
- *Island Scan*
  - S/M, any time: Horsea (Wednesday, Lv 18)
  - US/UM, any time: Horsea (Wednesday, Lv 18)
**Item checklist** (found, given and hidden):
- S/M: Big Pearl, Dive Ball, Net Ball, TM05
- US/UM: Big Pearl, Dive Ball, Hyper Potion, Pearl, Prism Scale, Star Piece, TM05

## Ten Carat Hill
- **Fire Ash:** yes, 920 (75x50), one crater cave; the four parts below want making.
- **Joins:** NW/W to Route 1 near the lab, through rocks (TAUROS); an undersea cave opens on the west side of Melemele Sea.
- **Parts:** (1) entrance cave, about 2x2; (2) a long W passage with a heavy block (MACHAMP) to an outside ledge with a pedestal; (3) N door to the **Farthest Hollow**, an open crater of about 2x2 screens; (4) the undersea cave, 1x1.
- **Look:** grey ribbed rock outside; crystals glint in the walls; the hollow is a sunlit bowl of long grass where ROCKRUFF live.
- **Items:** cave: X Attack N of the door, Super Potion and Ultra Ball on the W ledge, hidden Elixir, Protein; ledge: Flyinium Z on the pedestal; hollow: Hard Stone, Nugget in the middle, Great Ball SW, Burn Heal NE, TM62
  (S/M) or TM23 (US/UM) on the SE slope, hidden Star Piece NW; undersea: TM64.

**Wild (Cave):**
- *Grass/ground*
  - S/M, any time, Lv 10-13: Roggenrola 30%, Zubat 30%, Carbink 20%, A-Diglett 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 11-14: Mawile 30%, Zubat 20%, Roggenrola 20%, Carbink 20%, Psyduck 10%. Only as a called helper: Sableye
- *Surfing*
  - S/M, any time, Lv 15-18: Zubat 80%, Psyduck 20%
  - US/UM, any time, Lv 15-18: Zubat 95%, Psyduck 5%
- *Island Scan*
  - S/M, any time: Deino (Tuesday, Lv 13)
  - US/UM, any time: Onix (Tuesday, Lv 14)
**Item checklist (Cave)** (found, given and hidden):
- US/UM: Elixir, Protein, Super Potion, Ultra Ball, X Attack
**Wild (Farthest Hollow):**
- *Grass/ground*
  - S/M, any time, Lv 10-13: Machop 30%, Carbink 20%, Roggenrola 20%, Rockruff 20%, Spinda 10%
  - US/UM, any time, Lv 11-14: Spinda 30%, Machop 30%, Rockruff 20%, Carbink 10%, Roggenrola 10%
- *Seen standing there*
  - S/M, any time: Necrozma
**Item checklist (Farthest Hollow)** (found, given and hidden):
- S/M: Burn Heal, Flyinium Z, Great Ball, Hard Stone, Nugget, TM62
- US/UM: Burn Heal, Flyinium Z, Great Ball, Hard Stone, Nugget, Star Piece, TM23
**Wild (Undersea Cave):**
- *Grass/ground*
  - S/M, any time, Lv 10-13: Roggenrola 30%, Zubat 30%, Carbink 20%, A-Diglett 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 11-14: Mawile 30%, Zubat 20%, Roggenrola 20%, Carbink 20%, Psyduck 10%. Only as a called helper: Sableye
- *Surfing*
  - S/M, any time, Lv 15-18: Zubat 80%, Psyduck 20%
  - US/UM, any time, Lv 15-18: Zubat 95%, Psyduck 5%
**Item checklist (Undersea Cave)** (found, given and hidden):
- both pairs: TM64

## Melemele Sea
- **Fire Ash:** no. **Joins:** Route 1's beach, Hau'oli beachfront, Kala'e Bay; the undersea cave. **Size:** an L of about 6x3 screens round the S and E of the island, two sandy islets in the E.
- **Items:** Soft Sand on an islet, TM80 inside sea rocks S of the lab (S/M; SHARPEDO), Super Repel by KALANI, Pearl String by FRANCIS in the SE (US/UM), Rare Candy hidden on the W beach.

**Wild (East):**
- *Fishing*
  - S/M, any time, Lv 10-18: Magikarp 78%, Wishiwashi 20%, Corsola 1%, Luvdisc 1%. Only as a called helper: Gyarados, Mareanie
  - US/UM, day, Lv 10-17: Luvdisc 25%, Wishiwashi 25%, Magikarp 25%, Remoraid 15%, Clamperl 5%, Corsola 5%. Only as a called helper: Gyarados, Octillery, Gorebyss, Mareanie
  - US/UM, night, Lv 10-17: Luvdisc 25%, Wishiwashi 25%, Magikarp 25%, Remoraid 15%, Clamperl 5%, Corsola 5%. Only as a called helper: Gyarados, Octillery, Huntail, Mareanie
- *Surfing*
  - S/M, any time, Lv 15-18: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 15-18: Tentacool 40%, Mantyke 20%, Finneon 20%, Wingull 20%. Only as a called helper: Remoraid
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-18: Luvdisc 40%, Corsola 20%, Wishiwashi 20%, Magikarp 20%. Only as a called helper: Mareanie, Gyarados
**Trainers (East):**
- S/M: **Swimmer Kelsie** Finneon 18; **Swimmer Shelby** Corsola 18; **Swimmer Yasu** Tentacool 18; **Swimmer Kalani** Wishiwashi 18, Barboach 18
- US/UM: **Swimmer Yasu** Wishiwashi 17; **Swimmer Kalani** Mareanie 17, Remoraid 17; **Black Belt Francis** Hawlucha 18; **Swimmer Kelsie** Finneon 17; **Swimmer Shelby** Corsola 18
**Item checklist (East)** (found, given and hidden):
- S/M: Soft Sand, TM80
- US/UM: Pearl String, Soft Sand, Super Repel
**Wild (West):**
- *Fishing*
  - S/M, any time, Lv 10-18: Magikarp 78%, Wishiwashi 20%, Corsola 1%, Luvdisc 1%. Only as a called helper: Gyarados, Mareanie
  - US/UM, day, Lv 10-17: Luvdisc 25%, Wishiwashi 25%, Magikarp 25%, Remoraid 15%, Clamperl 5%, Corsola 5%. Only as a called helper: Gyarados, Octillery, Gorebyss, Mareanie
  - US/UM, night, Lv 10-17: Luvdisc 25%, Wishiwashi 25%, Magikarp 25%, Remoraid 15%, Clamperl 5%, Corsola 5%. Only as a called helper: Gyarados, Octillery, Huntail, Mareanie
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-18: Luvdisc 40%, Corsola 20%, Wishiwashi 20%, Magikarp 20%. Only as a called helper: Mareanie, Gyarados
  - US/UM, day, Lv 10-22: Clamperl 35%, Remoraid 15%, Luvdisc 15%, Wishiwashi 15%, Magikarp 15%, Corsola 5%. Only as a called helper: Gorebyss, Octillery, Gyarados, Mareanie
  - US/UM, night, Lv 10-22: Clamperl 20%, Corsola 20%, Remoraid 15%, Luvdisc 15%, Wishiwashi 15%, Magikarp 15%. Only as a called helper: Huntail, Mareanie, Octillery, Gyarados
- *Surfing*
  - S/M, any time, Lv 15-18: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 15-18: Tentacool 40%, Mantyke 20%, Finneon 20%, Wingull 20%. Only as a called helper: Remoraid
**Trainers (West):**
- S/M: **Swimmer Jade** Goldeen 13; **Swimmer Portia** Luvdisc 18, Luvdisc 18
- US/UM: **Swimmer Jade** Clamperl 18; **Swimmer Portia** Luvdisc 17, Luvdisc 17
**Item checklist (West)** (found, given and hidden):
- S/M: Rare Candy, Super Repel

# AKALA ISLAND (the second island)

Colour: pink/red. Guardian TAPU LELE. Kahuna OLIVIA of Konikoni City. Captains LANA (water, Brooklet Hill), KIAWE (fire, Wela Volcano Park), MALLOW (grass, Lush Jungle).
Shape on the island map: a tall body whose north-east quarter is one big brown volcano, a straight road for a spine, a seafront city across the south, a leafy lobe hanging off the
south-west (Konikoni and the graves) and a crescent beach off the south-east (Hano).

```
            W                                                                  E
 N    [motel][PC]=====Route 8 (paved, along the N coast, curving round)======[Aether trailer]
      [Wimpod rocks] |  [Fossil centre]                                        |
             [Route 5 N, cliffs]--[LUSH JUNGLE]      (volcano)          [Dividing Peak Tunnel]
 [Brooklet  ]-[PC][Route 5 S, pools]------+       [WELA VOLCANO PARK]---[Route 7, beach + islets]
 [Hill lakes]  [Paniola Ranch, Nursery]   |                                    |
               [PANIOLA TOWN]----side-----Route 6--------[ROYAL AVENUE: dome, PC, Megamart]
 [Tide Song  ] [Route 4]-[Pikachu Valley] |
 [Hotel, lagoon][Heahea Beach]            |       [cove]
 [ferry]==HEAHEA CITY road===[PC]=[offices][Dim. Research Lab]=bridge=[HANO GRAND RESORT]
                                |                                       [Hano Beach crescent]
                        [Diglett's Tunnel]
 [KONIKONI CITY]--[Route 9]-----+         [RUINS OF LIFE]
      [lighthouse]     \--[MEMORIAL HILL]--[AKALA OUTSKIRTS]
 S
```

**Joins**

| From | Side | To | How |
|---|---|---|---|
| Heahea City | W | ferry terminal: Hau'oli, Malie, Seafolk, Aether Paradise | boat |
| Heahea City | N | Tide Song Hotel; (US/UM) Heahea Beach | open |
| Heahea City | N (centre) | Route 4 | open |
| Heahea City | N (east part) | Route 6 | a man with a STOUTLAND blocks the street from the west side until you come down Route 6, so after LANA's trial |
| Heahea City | S | Diglett's Tunnel | OLIVIA stands in the door until all three trials are done |
| Heahea City | E | Hano Grand Resort, over a bridge | the bridge's gate opens after OLIVIA's grand trial |
| Route 4 | N | Paniola Town; (US/UM) Pikachu Valley | open |
| Paniola Town | N | Paniola Ranch | open |
| Paniola Town | E pocket | small yard reached only from Route 6 | |
| Paniola Ranch | N | Route 5 | open |
| Paniola Ranch | S/SE | Route 6 | three SUDOWOODO block it until LANA's trial is done |
| Route 5 (S half) | W | Brooklet Hill by a cave door beside the PC | open |
| Route 5 (S half) | N | Route 5 (N half) | cliff: no way up, by ROCK CLIMB neither; Skull grunts also bar the grass |
| Route 6 | S / E | Heahea / Royal Avenue | open |
| Royal Avenue | NE | Route 7 | open |
| Route 7 | W / N | Wela Volcano Park / Dividing Peak Tunnel | tunnel's barrier opens after KIAWE's trial |
| Dividing Peak Tunnel | N | Route 8 | open; no other way reaches Route 8 before KIAWE's trial |
| Route 8 | S (west end) | Route 5 (N half) -> Lush Jungle | captain's gate opens for the trial |
| Lush Jungle cave | E | a ledge on Route 8 (TM53) | MACHAMP, so not before Poni |
| Diglett's Tunnel | S | Route 9; by another hole the lighthouse of Konikoni | Route 9 open; the lighthouse hole has a heavy block: MACHAMP, so not before Poni |
| Route 9 | NW / E | Konikoni City / Memorial Hill | |
| Memorial Hill | E | Akala Outskirts | |
| Akala Outskirts | N | Ruins of Life | PLUMERIA and her grunts sit across the path until she is beaten |
| Hano Grand Resort | E | Hano Beach | |

## Heahea City
- **Fire Ash:** no map. **Joins:** as above. **Size:** about 7 screens wide and 2 tall: one long waterfront road, with the hotel grounds going 3 more screens north at the west end.
- **Look:** dark smooth road, white pavement and kerbs, palms in planters, glassy white modern buildings, sea along the whole south side; yellow-and-white hotel tower with a blue lagoon pool.
- **West to east:** ferry terminal (vending machine; Premier Ball from a man inside, US/UM), Tourist Bureau (**Name Rater**; the Festival Plaza guide), apparel shop with a salon, PC, side street N to the **Tide Song Hotel**,
  office block, Dimensional Research Lab, bridge to Hano.
- **PC Mart, right counter:** TM16, TM17, TM20, TM33, TM70 at 10000 each.
- **Tide Song Hotel:** lobby with a lift, guest floors. LILLIE stays here. US/UM: a dancer wants her letter from the beach (Heart Scale); an old man (3F) wants three old friends fetched from the beach, apparel shop and dock
  (Revival Herb); a bellhop wants to see a MAGMAR (Charcoal); a collector shows interest in MEW, SNORLAX, MARSHADOW (their Z-Crystals); rooms hold an Oran Berry, Fresh Water, Revive and two feathers on balconies; CHAD with a FLAREON
  waits here for the Eevee quest.
- **Office block:** 2F the makers' office (GAME FREAK): a Lemonade, MORIMOTO (daily fight after the League, Oval Charm; in US/UM with IWAO), the director (Shiny Charm for a full Alola dex), and in US/UM old-style Poke Balls for showing POKéMON of old
  games. 3F an Aether Foundation office (US/UM: the left Poke Ball with a dead trainer's DARTRIX, to take to Malie). US/UM also a surfing club office: a surfing PIKACHU when all four Mantine Surf records are yours.
- **Dimensional Research Lab:** white, high; 1F desk and lift, 3F Professor BURNET's room of screens and books. She explains the Ultra Wormholes; gives the Reveal Glass after OLIVIA.
- **Items:** Rare Candy from a woman across from the apparel shop; Big Mushroom behind the lab; hidden Super Repel by a lamp post outside it (US/UM).
- **Story:** landing with HAU, LILLIE, KUKUI: OLIVIA and MALLOW say hello. DEXIO and SINA stop you before the hotel: pick which to fight (Zygarde Cube in S/M, Full Restore in US/UM).

**Wild:**
- *Special*
  - US/UM, any time: Pikachu 40 (a gift from the surf office for beating the record on all four beaches; knows Surf, holds a Gold Bottle Cap)
**Trainers:**
- S/M: **Pokémon Trainer Dexio** Slowpoke 15, Espeon 16; **Pokémon Trainer Sina** Delibird 15, Glaceon 16; **GAME FREAK Morimoto** Kangaskhan 62, Jolteon 62, Flareon 62, Vaporeon 62, Machamp 62, Dragonite 62; **Flareon User Chad** Flareon 55
- US/UM: **Pokémon Trainer Dexio** Mime Jr. 15, Espeon 15; **Pokémon Trainer Sina** Smoochum 15, Glaceon 15; **GAME FREAK Morimoto** Gengar 57, Machamp 57, Dragonite 57; **GAME FREAK Iwao** Kecleon 56, Ambipom 56, Blissey 56; **Flareon User Chad** Flareon 55
**Item checklist** (found, given and hidden):
- S/M: Big Mushroom, Lemonade, Oval Charm, Reveal Glass, Shiny Charm, Zygarde Cube
- US/UM: Big Mushroom, Charcoal, Fast Ball, Fresh Water, Friend Ball, Full Restore, Health Feather, Heavy Ball, Left Poke Ball, Lemonade, Level Ball, Love Ball, Lure Ball, Marshadium Z, Mewnium Z, Oran Berry, Oval Charm, Premier Ball, Rare Candy, Reveal Glass, Revival Herb, Revive, Shiny Charm, Snorlium Z, Super Repel, Swift Feather
**Shop stock:**
- S/M: PokéMart Left, **standard Mart list**, PokéMart Right, TM016 10000, TM017 10000, TM020 10000, TM033 10000, TM070 10000, Marina Vending Machine, Fresh Water 200, GAME FREAK Vending Machine, Fresh Water 150
- US/UM: Marina Vending Machine, Fresh Water 200, PokéMart Left, **standard Mart list**, PokéMart Right, TM016 10000, TM017 10000, TM020 10000, TM033 10000, TM070 10000, GAME FREAK Vending Machine, Fresh Water 150

## Heahea Beach (US/UM only)
- **Fire Ash:** no. **Joins:** S/SE to Heahea City; Mantine Surf to Big Wave Beach and Ula'ula Beach. **Size:** about 3x2 screens. **Look:** pale sand, surf huts, racks of boards.
- **Who:** SAMSON OAK takes totem stickers here and gives totem-sized POKéMON; surfers; one of the old man's friends by the boards.
- **Huts:** a BP shop (same as Big Wave Beach) and a BP tutor: Iron Tail, Spite, After You, Giga Drain, Synthesis, Ally Switch, Signal Beam, Gravity, Stealth Rock, Iron Defense, Telekinesis, Magnet Rise, Bounce, Role Play, Fire Punch 8 each, Water Pulse 4.
- **Items:** bottle with a letter at the far left; Soda Pop NE; Star Piece for a Mantine Surf win; hidden Revive mid beach, Pearl daily by the MANTINE.

**Wild:**
- *Special*
  - Totem-sized gifts from SAMSON OAK, US: 20 stickers Gumshoos 20; 40 A-Marowak 25; 50 Lurantis 30; 70 Vikavolt 35; 80 Mimikyu 40; 100 Ribombee 50
  - The same, UM: 20 A-Raticate 20; 40 Araquanid 25; 50 Salazzle 30; 70 Togedemaru 35; 80 Mimikyu 40; 100 Kommo-o 50
**Item checklist** (found, given and hidden):
- US/UM: Pearl, Revive, Soda Pop, Star Piece
**Shop stock:**
- US/UM: Beach Point Exchange, Berry Juice 1BP, Full Heal 1BP, Max Potion 2BP, HP Up 2BP, Protein 2BP, Iron 2BP, Calcium 2BP, Zinc 2BP, Carbos 2BP, Ether 4BP, Max Revive 24BP, Rare Candy 48BP, PP Up 48BP

## Route 4
- **Fire Ash:** no. **Joins:** S Heahea, N Paniola Town, N (US/UM, off the W half) Pikachu Valley. **Size:** about 3 wide by 4 tall.
- **Look:** woodland slope; pale dirt path winding between terraces, ramps and one-way ledges, tall grass in the hollows.
- **Items:** Great Ball in the SE grass, Tiny Mushroom in a rock at the end of the first eastern spur, Revive behind BRYAN, Adrenaline Orb below SCOTTY's ledge, Energy Root S of ERNIE; berry tree at the N end; hidden (US/UM) Super Potion on a cliff top, Dire Hit, Big Mushroom.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 11-14: Lillipup 30%, Mudbray 20%, Pikipek 15%, Igglybuff 10%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
  - S/M, night, Lv 11-14: Lillipup 30%, Pikipek 25%, Mudbray 20%, A-Rattata 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Umbreon
  - US/UM, day, Lv 11-14: Igglybuff 20%, Mudbray 20%, Lillipup 20%, Pikipek 15%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
  - US/UM, night, Lv 11-14: Lillipup 30%, Pikipek 25%, Mudbray 20%, A-Rattata 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Umbreon
- *Berry pile*
  - S/M, any time, Lv 11-14: Crabrawler 100%
  - US/UM, any time, Lv 11-14: Crabrawler 100%
- *Island Scan*
  - S/M, any time: Venipede (Thursday, Lv 14)
  - US/UM, any time: Beedrill (Thursday, Lv 14)
**Trainers:**
- S/M: **Bellhop Jody** Drifloon 14; **Collector Bryan** Munchlax 13, Bagon 14; **Sightseer Scotty** Rattata 14; **Cook Ernie** Cutiefly 14
- US/UM: **Bellhop Jody** Fomantis 14; **Collector Bryan** Munchlax 14, Bagon 14; **Sightseer Scotty** Rattata 14; **Sightseer Perdita** Meowth 14; **Cook Ernie** Cutiefly 14 (holds Leftovers)
**Item checklist** (found, given and hidden):
- S/M: Adrenaline Orb, Aguav Berry, Energy Root, Figy Berry, Great Ball, Iapapa Berry, Lum Berry, Mago Berry, Pecha Berry, Revive, Tiny Mushroom, Wiki Berry
- US/UM: Adrenaline Orb, Aguav Berry, Big Mushroom, Dire Hit, Energy Root, Figy Berry, Great Ball, Iapapa Berry, Lum Berry, Mago Berry, Pecha Berry, Revive, Super Potion, Tiny Mushroom, Wiki Berry

## Pikachu Valley (US/UM only)
- **Fire Ash:** no. **Joins:** S to Route 4. **Size:** about 1.5x1.5 screens: a dead-end glade with a stream, full of PIKACHU, and a camper painted like a PIKACHU that they stream out of.
- **What to do:** a girl's five-question PIKACHU quiz (cap and shirt); the easternmost PIKACHU gives Pikashunium Z if you bring one that wears a cap; Magnet behind the camper; photo spot by the stream.

**Wild:**
- *Special*
  - US/UM, any time: Pikachu 21 (a gift from the man by the camper, and only for scanning a code; no wild POKéMON here)
**Item checklist** (found, given and hidden):
- US/UM: Magnet, Pikashunium Z

## Paniola Town
- **Fire Ash:** yes, 906 (48x44), 908 House (40x25), 909 PC. A fair likeness: dress it.
- **Joins:** S Route 4, N Paniola Ranch; a walled-off yard on the E is entered from Route 6. **Size:** about 3x2.5 screens.
- **Look:** a Wild West street: packed brown earth, wooden false-front houses, hitching rails, hay carts, a pond in the W with a fence.
- **Buildings:** PC (right counter: Repeat, Timer and Net Balls 1000 each); a saloon-like tavern (use on the ground floor: unsure); **KIAWE's family farmhouse**, left of the PC: his father (Protector), upstairs a MAGMAR with a Quick Ball; US/UM: a MILTANK gives a Moomoo Milk a day, a man buys
  rare Poke Balls at a high price.
- **Items:** hidden Revive in the hay cart (NW), hidden Fresh Water by the pond fence. East yard (from Route 6): TM88, hidden Super Repel.
- **Story:** HAU stops you for a fight (Dire Hit). US/UM: Skull grunts squeeze a Bottle Cap out of an A-VULPIX in the SW: beat them; it is later nursed in the Route 8 trailer.

**Wild:**
- *Fishing*
  - S/M, any time, Lv 10-18: Magikarp 99%, Barboach 1%. Only as a called helper: Gyarados, Whiscash
  - US/UM, any time, Lv 10-17: Magikarp 90%, Barboach 10%. Only as a called helper: Gyarados, Whiscash
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-18: Barboach 50%, Magikarp 50%. Only as a called helper: Whiscash, Gyarados
  - US/UM, any time, Lv 10-22: Barboach 60%, Magikarp 40%. Only as a called helper: Whiscash, Gyarados
**Trainers:**
- S/M: **Pokémon Trainer Hau** Pikachu 16, Brionne 17 (holds Normalium Z) *or* Pikachu 16, Dartrix 17 (holds Normalium Z) *or* Pikachu 16, Torracat 17 (holds Normalium Z)
- US/UM: **Pokémon Trainer Hau** Brionne 16, Pikachu 15, Noibat 14, Eevee 14 (holds Normalium Z) *or* Dartrix 16, Pikachu 15, Noibat 14, Eevee 14 (holds Normalium Z) *or* Torracat 16, Pikachu 15, Noibat 14, Eevee 14 (holds Normalium Z; the source prints 16 for this one, 14 for the other two: unsure); **Team Skull Grunt** A-Rattata 14
**Item checklist** (found, given and hidden):
- S/M: Dire Hit, Fresh Water, Protector, Quick Ball, Revive, Super Repel, TM88
- US/UM: Bottle Cap, Dire Hit, Fresh Water, Protector, Quick Ball, Revive, Super Repel, TM88
**Shop stock:**
- both pairs: PokéMart Left, **standard Mart list**, PokéMart Right, Repeat Ball 1000, Timer Ball 1000, Net Ball 1000

## Paniola Ranch (Moomoo Paddock) and the Nursery
- **Fire Ash:** yes, 907 (72x40). **Joins:** S Paniola Town, N Route 5, SE Route 6. **Size:** about 5x3 screens.
- **Look:** rail-fenced paddocks, wooden barns, bales of hay, troughs, TAUROS and MILTANK at large, brown paths, a small lake in the W.
- **Pokémon Nursery:** barn in the middle-east: leave two POKéMON for eggs (no levelling). First visit: an egg (EEVEE). A girl gives TM10 (S/M) or TM100 (US/UM); three evolution stones for showing her the hatched EEVEE (US/UM). A MILTANK outside heals the party.
- **People:** ride MILTANK carries you to MALLOW, who adds STOUTLAND to the Ride Pager; WESLEY wants his TAUROS calmed by a fight (Scope Lens); a boy at the SUDOWOODO (Mystic Water).
- **Items:** Ether in the SW grass, Heal Ball in the SE, Amulet Coin behind a red truck E of the Nursery; hidden Moomoo Milk (trough), Fresh Water (lake), Repel (hay), Soda Pop (sign), Super Repel (left ramp), Oval Stone (pen S of the Nursery), Big Mushroom.
- **Story:** the three SUDOWOODO on the S road flee once they are spoken to after LANA's trial. US/UM: DULSE or SOLIERA fights you here with POIPOLE.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 12-15: Mudbray 50%, Lillipup 40%, Miltank 5%, Tauros 5%
  - US/UM, any time, Lv 12-15: Mudbray 40%, Mareep 30%, Lillipup 20%, Miltank 5%, Tauros 5%
**Trainers:**
- S/M: **Madame Elizabeth** Carbink 15; **Pokémon Breeder Glenn** Mudbray 15; **Gentleman Gerald** Sableye 15; **Pokémon Breeder Amanda** Lillipup 14, Growlithe 15; **Pokémon Breeder Wesley** Tauros 15
- US/UM: **Madame Elizabeth** Carbink 15; **Pokémon Breeder Wesley** Tauros 15; **Pokémon Breeder Glenn** Mudbray 15; **Rising Star Micah** Lillipup 15, Magnemite 16; **Gentleman Gerald** Sableye 15; **Ultra Recon Squad Dulse** Poipole 20; **Ultra Recon Squad Soliera** Poipole 20
**Item checklist** (found, given and hidden):
- S/M: Amulet Coin, Big Mushroom, Ether, Fresh Water, Heal Ball, Moomoo Milk, Mystic Water, Oval Stone, Repel, Scope Lens, Soda Pop, Super Repel, TM10
- US/UM: Adrenaline Orb, Amulet Coin, Big Mushroom, Fire Stone, Fresh Water, Heal Ball, Moomoo Milk, Mystic Water, Paralyze Heal, Repel, Scope Lens, Soda Pop, Super Repel, TM100, Thunder Stone, Water Stone, X Defense, X Sp. Def

## Route 5
- **Fire Ash:** yes, 911 (70x60); needs cutting into two levels.
- **Joins:** S Paniola Ranch; W Brooklet Hill beside the PC; N half joins Route 8 (N) and Lush Jungle (NE). The halves do not meet: a cliff parts them, with one-way ledges only inside each.
- **Size:** S half about 4x3 screens, N half about 3x2.
- **Look:** S: forest floor, ponds and small streams, a bare volcanic shelf on the E; N: grey-tan cliff ledges with dens.
- **PC** (W end of the S half): a fisherman (Dire Hit / Super Potion); trade LILLIPUP for BOUNSWEET (S/M) or NOIBAT (US/UM); a researcher pays for a FEEBAS (S/M) or CORSOLA (US/UM) entry; in the mornings a COMFEY visits (US/UM).
- **Items S:** Super Potion N of the guide, TM41 on the E rock shelf, TM57 (S/M) or a Revive (US/UM) in the SW grass spur; berry tree by CORY; hidden Star Piece by the big rock in the E.
- **Items N:** Hyper Potion by ALEXIS, Ether (S/M) or Full Heal (US/UM) on the cliff E of GABRIEL, TM59 on a narrow ledge, hidden PP Up in a rock by the gate, hidden Nugget before the dens.
- **Story:** GLADION has just beaten HAU, then fights you; Skull grunts step in and he sends them off. Beat every trainer and BRONSON (S end) fights you for TM96.

**Wild:**
- *Grass/ground*
  - S/M, any time [patch 1], Lv 13-16: Lillipup 30%, Fomantis 20%, Pikipek 20%, Caterpie 10%, Grubbin 10%, Metapod 9%, Butterfree 1%
  - S/M, any time [patch 2], Lv 18-21: Fomantis 30%, Trumbeak 20%, Caterpie 15%, Metapod 10%, Grubbin 10%, Bonsly 10%, Butterfree 5%. Only as a called helper: Sudowoodo, Happiny
  - US/UM, any time [patch 1], Lv 13-16: Fomantis 20%, Grubbin 20%, Pikipek 20%, Lillipup 20%, Caterpie 10%, Metapod 9%, Butterfree 1%
  - US/UM, any time [patch 2], Lv 18-21: Fomantis 30%, Grubbin 20%, Trumbeak 20%, Caterpie 10%, Bonsly 10%, Metapod 9%, Butterfree 1%. Only as a called helper: Sudowoodo, Happiny
- *Rustling patch*
  - all four games, any time [patch 2], Lv 18-21: A-Diglett 100%
- *Berry pile*
  - all four games, any time [patch 2], Lv 13-16: Crabrawler 100%
- *Island Scan*
  - S/M, any time [patch 2]: Bellsprout (Friday, Lv 16)
  - US/UM, any time [patch 2]: Grovyle (Friday, Lv 16)
**Trainers:**
- S/M: **Preschooler Isa** Happiny 15; **Preschooler Nico** Igglybuff 15; **Pokémon Breeder Yuka** Morelull 15, Ledyba 16; **Team Skull Gladion** Zubat 17, Type: Null 18; **Rising Star Justin** Rufflet 17; **Rising Star Lauren** Vullaby 17; **Pokémon Breeder Cory** Paras 15, Spinarak 16; **Ace Trainer Alexis** Goomy 22, Sylveon 23; **Hiker Gabriel** Mudbray 21; **Youngster Caleb** Charjabug 20; **Trial Guide Bronson** Slowpoke 22 (holds Psychium Z)
- US/UM: **Preschooler Nico** Petilil 15; **Preschooler Isa** Cottonee 15; **Pokémon Breeder Yuka** Morelull 16, Ledyba 16; **Team Skull Gladion** Zorua 17, Type: Null 18, Zubat 17; **Rising Star Justin** Rufflet 17; **Rising Star Lauren** Vullaby 17; **Pokémon Breeder Cory** Paras 16, Spinarak 16; **Trial Guide Bronson** Slowpoke 24, Mr. Mime 24 (holds Psychium Z); **Youngster Caleb** Charjabug 20; **Ace Trainer Alexis** Goomy 22, Sylveon 23; **Hiker Gabriel** Makuhita 21, Mudbray 21
**Item checklist** (found, given and hidden):
- S/M: Cheri Berry, Dire Hit, Hyper Potion, Lum Berry, PP Up, Pecha Berry, Persim Berry, Rawst Berry, Revive, Star Piece, Super Potion, TM41, TM57, TM96
- US/UM: Cheri Berry, Full Heal, Hyper Potion, Lum Berry, Nugget, PP Up, Pecha Berry, Persim Berry, Rawst Berry, Revive x2, Star Piece, Super Potion x2, TM41, TM59, TM96
**Shop stock:**
- S/M: PokéMart, **standard Mart list**
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000

## Brooklet Hill (LANA's trial)
- **Fire Ash:** yes, 912 (30x35), one pool: too small, needs the chain of lakes.
- **Joins:** E to Route 5. **Size:** about 4 wide by 5 tall: a staircase of three big ponds going down SW, then the Totem's Den, a round pool at the bottom of the cliffs open to the sea, 2x2 screens.
- **Look:** teal clear water, low waterfalls between the ponds, a wooden bridge at the top, a long pier, wet grass banks, frequent rain.
- **Items:** Net Ball S of the bridge, X Sp. Atk by MIKIKO, Revive on the far bank of the first lake, TM55 (S/M) or TM57 (US/UM) SE of the second, Rare Candy S of the bridge by the fisherman (water), Hyper Potion on the sand W of the den's gate; hidden Elixir in the first grass, Max Repel between the two patches lower down.
- Photo spot by the first lake's far bank. Trial: see "Trials". After the League LANA comes to fight here.

**Wild (Main Area):**
- *Grass/ground*
  - S/M, day [patch 1], Lv 14-17: Psyduck 30%, Paras 20%, Lillipup 20%, Wingull 10%, Poliwag 10%, Dewpider 10%
  - S/M, night [patch 1], Lv 14-17: Psyduck 30%, Morelull 20%, Lillipup 20%, Wingull 10%, Poliwag 10%, Surskit 10%
  - S/M, day [patch 2], Lv 14-17: Wingull 30%, Psyduck 30%, Poliwag 20%, Dewpider 20%
  - S/M, night [patch 2], Lv 14-17: Wingull 30%, Psyduck 30%, Poliwag 20%, Surskit 20%
  - US/UM, day [patch 1], Lv 14-17: Paras 20%, Wingull 20%, Psyduck 20%, Poliwag 20%, Dewpider 20%
  - US/UM, night [patch 2], Lv 14-17: Morelull 20%, Wingull 20%, Psyduck 20%, Poliwag 20%, Surskit 20%
- *Surfing*
  - S/M, day [patch 1, 2], Lv 14-17: Dewpider 40%, Poliwag 40%, Psyduck 20%
  - S/M, night [patch 1, 2], Lv 14-17: Surskit 40%, Poliwag 40%, Psyduck 20%
  - US/UM, day [patch 3], Lv 14-17: Dewpider 40%, Poliwag 40%, Psyduck 20%
  - US/UM, night [patch 4], Lv 14-17: Surskit 40%, Poliwag 40%, Psyduck 20%
- *Fishing*
  - S/M, any time [patch 2], Lv 10-15: Magikarp 70%, Goldeen 29%, Feebas 1%. Only as a called helper: Gyarados, Seaking
  - US, any time [patch 5], Lv 10-16: Magikarp 44%, Goldeen 30%, Basculin 25%, Feebas 1%. Only as a called helper: Gyarados, Seaking
  - UM, any time [patch 5], Lv 10-16: Magikarp 44%, Goldeen 30%, Basculin (b) 25%, Feebas 1%. Only as a called helper: Gyarados, Seaking
- *Fishing, bubbling spot*
  - S/M, any time [patch 2], Lv 10-15: Magikarp 50%, Goldeen 45%, Feebas 5%. Only as a called helper: Gyarados, Seaking
  - US, any time [patch 6], Lv 10-21: Magikarp 40%, Basculin 25%, Goldeen 25%, Feebas 10%. Only as a called helper: Gyarados, Seaking
  - UM, any time [patch 6], Lv 10-21: Magikarp 40%, Basculin (b) 25%, Goldeen 25%, Feebas 10%. Only as a called helper: Gyarados, Seaking
- *Island Scan*
  - S/M, any time [patch 2]: Marill (Saturday, Lv 17)
  - US/UM, any time [patch 6]: Marshtomp (Saturday, Lv 17)
**Trainers (Main Area):**
- S/M: **Fisherman Ernest** Barboach 16, Goldeen 17; **Backpacker Mikiko** Fletchling 17; **Fisherman Herbert** Poliwag 17; **Fisherman Carl** Magikarp 16, Magikarp 17; **Fisherman Hal** Tentacool 17
- US/UM: **Fisherman Ernest** Barboach 16, Goldeen 16; **Backpacker Mikiko** Fletchling 16; **Fisherman Herbert** Poliwag 16; **Fisherman Carl** Magikarp 16, Magikarp 16, Magikarp 16; **Fisherman Hal** Tentacool 16; **Veteran Johnny** Wingull 19, Mantyke 19, Barboach 19 (holds Damp Rock); **Captain Lana** Lanturn 60, Cloyster 60, Araquanid 60 (holds Waterium Z)
**Item checklist (Main Area)** (found, given and hidden):
- S/M: Elixir, Max Repel, Net Ball, Rare Candy, Revive, TM55, X Sp. Atk
- US/UM: Elixir, Max Repel, Net Ball, Rare Candy, Revive, TM57, X Sp. Atk
**Wild (Totem's Den):**
- *Surfing*
  - S/M, any time, Lv 14-17: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 14-17: Finneon 40%, Tentacool 40%, Wingull 20%
- *Fishing*
  - S/M, any time, Lv 10-15: Magikarp 79%, Wishiwashi 20%, Alomomola 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-16: Magikarp 55%, Wishiwashi 40%, Alomomola 5%. Only as a called helper: Gyarados
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-15: Magikarp 50%, Wishiwashi 30%, Alomomola 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-21: Magikarp 40%, Alomomola 35%, Wishiwashi 25%. Only as a called helper: Gyarados
**Item checklist (Totem's Den)** (found, given and hidden):
- both pairs: Dive Ball, Fishing Rod, Hyper Potion, Waterium Z

## Route 6 ("Straight Street")
- **Fire Ash:** no. **Joins:** N Paniola Ranch, S Heahea (east part), E Royal Avenue, W the closed yard of Paniola Town. **Size:** 2 wide, about 7 tall: dead straight N-S.
- **Look:** a wide pale road ruled down the middle, grass and trees on both sides, a few fences.
- **Items:** Super Potion (S/M) or Revive (US/UM) near the N end, Rare Candy behind rocks W of BRITTNEY (TAUROS); hidden Carbos in the SW grass, X Speed in the SE grass.
- **Story:** Skull grunts pester HAPU and her MUDSDALE; you fight one; HAPU points you to the Battle Royal Dome.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 14-17: Lillipup 30%, Mudbray 20%, Pikipek 15%, Igglybuff 10%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
  - all four games, night [patch 1], Lv 14-17: Lillipup 30%, Pikipek 25%, Mudbray 20%, A-Rattata 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Umbreon
  - S/M, day [patch 2], Lv 14-17: Lillipup 30%, Oricorio (pau) 20%, Pikipek 15%, Igglybuff 10%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
  - all four games, night [patch 2], Lv 14-17: Lillipup 30%, Pikipek 25%, Oricorio (pau) 20%, A-Rattata 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Umbreon
  - US/UM, day [patch 1], Lv 14-17: Igglybuff 20%, Mudbray 20%, Lillipup 20%, Pikipek 15%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
  - US/UM, day [patch 2], Lv 14-17: Igglybuff 20%, Oricorio (pau) 20%, Lillipup 20%, Pikipek 15%, Yungoos 10%, Grubbin 10%, Eevee 5%. Only as a called helper: Jigglypuff, Espeon, Happiny
- *Island Scan*
  - S/M, any time [patch 2]: Gothita (Sunday, Lv 17)
  - US/UM, any time [patch 2]: Ralts (Sunday, Lv 17)
**Trainers:**
- S/M: **Youngster Anthony** Magby 15, Yungoos 16; **Pokémon Breeder William** Sudowoodo 17; **Team Skull Grunt** Drowzee 17; **Beauty Brittney** Cubone 17; **Dancer Maika** Oricorio 17
- US/UM: **Office Worker Jen** Jigglypuff 17; **Preschooler Fumiko** Igglybuff 16; **Pokémon Breeder William** Bounsweet 17, Mareep 17; **Beauty Brittney** Cubone 17; **Dancer Maika** Oricorio 17; **Team Skull Grunt** Drowzee 17
**Item checklist** (found, given and hidden):
- S/M: Carbos, Rare Candy, Super Potion, X Speed
- US/UM: Carbos, Rare Candy, Revive, X Speed

## Royal Avenue
- **Fire Ash:** yes, 927 (53x37), 928 House, 929 PC, 930/931/941 the Battle Royal Dome's rooms; Megamart shares 936 (30x28). Close to the real layout.
- **Joins:** W Route 6, NE Route 7. **Size:** about 5x3 screens.
- **Look:** a paved plaza in front of a huge dark dome with a flight of steps, a round flower bed of pink flowers (Pink Nectar) with a fountain, car park, malasada stand, trimmed lawns.
- **Buildings:** **Battle Royal Dome** (four-way fights; BP counters); **PC** (right counter TM07, TM11, TM18, TM37 at 50000); **Thrifty Megamart**, a supermarket with aisles: a coupon at the door halves the price, a free berry a day, a DRIFLOON with a Lemonade, a HYPNO that takes 1000 for TM44, KAGETORA the veteran with
  the Eevee quest (Eevium Z); **Malasada shop**; **Pokémon Fan Club** (US/UM: friendship checker).
- **Items:** Ultra Ball in the NW corner, HP Up behind the Megamart, hidden Rare Candy SE near the malasada shop's benches/wood pile, hidden Soda Pop near the punks. US/UM: a black belt wants Acrobatics taught to his INCINEROAR (Power Belt), another trade gives TM08 for a Coba Berry; drop something in the fountain and be honest
  about it; a shy boy by the fountain collects your stories, one a day (Dawn Stone after NECROZMA).
- **Trade (US/UM):** TENTACOOL for the cook's BARBOACH in the PC.
- **Story:** the MASKED ROYAL (KUKUI in a mask) draws you, HAU and GLADION into a four-way fight; KIAWE introduces himself.

**Trainers:**
- S/M: **Pro Wrestler The Royal** Rockruff 19; **Pokémon Trainer Hau** Brionne 19 (holds Normalium Z) *or* Dartrix 19 (holds Normalium Z) *or* Torracat 19 (holds Normalium Z); **Team Skull Gladion** Type: Null 19; **Captain Kiawe** Growlithe 26, Fletchinder 26, A-Marowak 27; **Eevee User Kagetora** Eevee 57
- US/UM: **Team Skull Gladion** Type: Null 20; **Pokémon Trainer Hau** Brionne 20 (holds Normalium Z) *or* Dartrix 20 (holds Normalium Z) *or* Torracat 20 (holds Normalium Z); **Pro Wrestler The Royal** Rockruff 20; **Actor Meredith** Oricorio 18; **Eevee User Kagetora** Eevee 57; **Captain Kiawe** Arcanine 60, Talonflame 60, A-Marowak 60 (holds Firium Z); **Youngster Kenway** Lycanroc 48
**Item checklist** (found, given and hidden):
- S/M: Bluk Berry, Eevium Z, HP Up, Lemonade, Mago Berry, Oran Berry, Pinap Berry, Pink Nectar, Rare Candy, Rawst Berry, Sitrus Berry, Soda Pop, TM44, Tamato Berry, Ultra Ball
- US/UM: Dawn Stone, Eevium Z, HP Up, Iron, Lemonade, Pink Nectar, Power Belt, Rare Candy, Soda Pop, TM08, TM44, Ultra Ball
**Shop stock:**
- S/M: PokéMart Left, **standard Mart list**, PokéMart Right, TM007 50000, TM011 50000, TM018 50000, TM037 50000, Malasada Shop, Big Malasada 350, Battle Royal Left Shop, HP Up 2BP, Protein 2BP, Iron 2BP, Carbos 2BP, Calcium 2BP, Zinc 2BP, Rare Candy 48BP, Ability Capsule 100BP, Battle Royal Middle Shop, Power Bracer 16BP, Power Belt 16BP, Power Lens 16BP, Power Band 16BP, Power Anklet 16BP, Power Weight 16BP, Everstone 16BP, Battle Royal Right Shop, Bright Powder 48BP, Quick Claw 48BP, Soothe Bell 48BP, Scope Lens 48BP, Leftovers 48BP, Shell Bell 48BP, Muscle Band 48BP, Wise Glasses 48BP, Expert Belt 48BP, Zoom Lens 48BP, Metronome 48BP, Destiny Knot 48BP, Icy Rock 48BP, Smooth Rock 48BP, Heat Rock 48BP, Damp Rock 48BP, Float Stone 48BP, Binding Band 48BP, Thrifty Megamart Till 1, Poke Ball 200, Great Ball 600, Heal Ball 300, Nest Ball 1000, Timer Ball 1000, Thrifty Megamart Till 2, Potion 200, Antidote 200, Paralyze Heal 300, Burn Heal 300, Ice Heal 100, Awakening 100, Repel 400, Thrifty Megamart Till 3, Strange Souvenir 3000
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, TM007 50000, TM011 50000, TM018 50000, TM037 50000, Malasada Shop, Big Malasada 350, Battle Royal Left Counter, HP Up 2BP, Protein 2BP, Iron 2BP, Calcium 2BP, Zinc 2BP, Carbos 2BP, Rare Candy 48BP, Ability Capsule 100BP, Battle Royal Middle Counter, Power Bracer 16BP, Power Belt 16BP, Power Lens 16BP, Power Band 16BP, Power Anklet 16BP, Power Weight 16BP, Everstone 16BP, Battle Royal Right Counter, Bright Powder 48BP, Quick Claw 48BP, Soothe Bell 48BP, Scope Lens 48BP, Leftovers 48BP, Shell Bell 48BP, Muscle Band 48BP, Wise Glasses 48BP, Expert Belt 48BP, Zoom Lens 48BP, Metronome 48BP, Destiny Knot 48BP, Icy Rock 48BP, Smooth Rock 48BP, Heat Rock 48BP, Damp Rock 48BP, Float Stone 48BP, Binding Band 48BP, Thrifty Megamart Cashier 2, Poke Ball 200, Great Ball 600, Heal Ball 300, Nest Ball 1000, Timer Ball 1000, Thrifty Megamart Cashier 4, Strange Souvenir 3000, Strange Souvenir 3000, Strange Souvenir 3000, Strange Souvenir 3000, Strange Souvenir 3000

## Route 7
- **Fire Ash:** yes, 914 (60x22). **Joins:** S Royal Avenue, W Wela Volcano Park, N Dividing Peak Tunnel. **Size:** road 1.5 wide by 4 tall; the bay beside it another 3x4 screens.
- **Look:** black and tan volcanic rock on the left, steam, a ramp down to a yellow beach, dark blue bay; an islet of black rock in the E with a small pool.
- **Items:** Max Repel up the cliff at the N end of the far beach (water), Antidote on the sea floor NE, TM73 (S/M) or TM32 (US/UM) on the islet, hidden Net Ball on the S beach, hidden Pearl (and Star Piece, US/UM) in a rock on the second beach.

**Wild:**
- *Surfing*
  - S/M, any time, Lv 16-19: Finneon 30%, Tentacool 30%, Pyukumuku 20%, Wingull 20%
  - US/UM, any time, Lv 16-19: Finneon 30%, Tentacool 30%, Pyukumuku 20%, Wingull 20%
- *Fishing*
  - S/M, any time, Lv 10-19: Magikarp 79%, Wishiwashi 20%, Staryu 1%. Only as a called helper: Gyarados, Starmie
  - US/UM, any time, Lv 10-18: Magikarp 55%, Wishiwashi 40%, Staryu 5%. Only as a called helper: Gyarados, Starmie
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-19: Magikarp 60%, Staryu 20%, Wishiwashi 20%. Only as a called helper: Starmie, Gyarados
  - US/UM, any time, Lv 10-23: Magikarp 45%, Staryu 35%, Wishiwashi 20%. Only as a called helper: Gyarados, Starmie
- *Rustling patch*
  - S/M, any time, Lv 16-19: A-Diglett 100%
  - US/UM, any time, Lv 16-19: A-Diglett 100%
- *Island Scan*
  - S/M, any time: Spheal (Monday, Lv 19)
  - US/UM, any time: Spheal (Monday, Lv 19)
**Trainers:**
- S/M: **Swimmer Dakota** Surskit 19, Dewpider 19; **Swimmer Tiare** Alomomola 19; **Swimmer Casey** Mareanie 19; **Swimmer Vanessa** Shellder 18, Corsola 19
- US/UM: **Swimmer Dakota** Basculin 18, Psyduck 18; **Swimmer Tiare** Alomomola 19; **Swimmer Casey** Surskit 18; **Swimmer Vanessa** Shellder 18
**Item checklist** (found, given and hidden):
- S/M: Antidote, Max Repel, Net Ball, Pearl, TM73
- US/UM: Antidote, Max Repel, Net Ball, Pearl, Star Piece, TM32

## Wela Volcano Park (KIAWE's trial)
- **Fire Ash:** yes, 915 (30x35): too small; the paths round the cone are missing.
- **Joins:** E to Route 7. **Size:** about 5x5 screens: a path that spirals up a cone, through a cave with two trial guides (one heals you) to a gate, the Totem's Den on the crater rim (1.5x1.5); one-way ledges run back down on both sides.
- **Look:** dark brown and black rock, glowing cracks, steam vents, wooden rails, red-brown grass; a stone dance floor in the den above the lava.
- **Items:** Hyper Potion on the first hill, Antidote by the guides (US/UM), Charcoal (S/M) or Float Stone (US/UM) down the W ledges, TM39 on the E ledge by JIM, Burn Heal on the S ledges. Photo spot by TM39. Rocks at the sign (TAUROS).

**Wild (Bottom):**
- *Grass/ground*
  - S/M, any time, Lv 16-19: Fletchling 30%, Salandit 30%, Cubone 24%, Magby 15%, Kangaskhan 1%. Only as a called helper: Magmar
  - US/UM, any time, Lv 16-19: Fletchling 30%, Salandit 30%, Cubone 24%, Magby 15%, Kangaskhan 1%. Only as a called helper: Fletchinder, Salazzle, Magmar, Happiny
- *Seen standing there*
  - S/M, any time: Nihilego
**Trainers (Bottom):**
- S/M: **Sightseer Mariah** Meowth 19; **Ace Trainer Jim** Kadabra 21; **Hiker Calhoun** Roggenrola 18, Machop 19
- US/UM: **Sightseer Mariah** Meowth 19; **Ace Trainer Jim** Noibat 20, Kadabra 21; **Hiker Calhoun** Roggenrola 19
**Item checklist (Bottom)** (found, given and hidden):
- S/M: Burn Heal, Hyper Potion, TM39
- US/UM: Hyper Potion
**Item checklist (Top)** (found, given and hidden):
- S/M: Charcoal
- US/UM: Antidote, Burn Heal, Float Stone, TM39
**Trainers (Totem's Den):**
- S/M: **Hiker David** Magmar 19
- US/UM: **Hiker David** Magmar 48
**Item checklist (Totem's Den)** (found, given and hidden):
- both pairs: Firium Z, Quick Ball

## Dividing Peak Tunnel
- **Fire Ash:** no. **Joins:** S Route 7, N Route 8. **Size:** 1.5 wide, 3 tall, straight. **Look:** smooth road tunnel, dark rock, lamps. In S/M it is only a gate you pass; US/UM has a walkable tunnel with wild POKéMON.
- **Story (US/UM):** the Ultra Recon Squad stand near the far end, puzzled by the idea of a tunnel; they ask whether you rule the light of your Z-Moves and say their own world once had light like it.

**Wild:**
- *Rustling patch*
  - US/UM, any time, Lv 17-20: Kecleon 100%
- *Chasing Wimpod*
  - US/UM, any time, Lv 17-20: Wimpod 100%

## Route 8
- **Fire Ash:** yes, 913 (59x65). **Joins:** E end Dividing Peak Tunnel, W end S to Route 5 (N half); a ledge reached from Lush Jungle's cave. **Size:** about 7x2 screens, then 2x3 round the W end with a rocky shore and a small island.
- **Look:** two-lane asphalt road with a white rail along green sea cliffs, tall grass on both verges, a small headland of black rock with pools in the SW.
- **Places on it:** the **Aether trailer** (E; white; "Aether Base" in some lists; US/UM: feed and later free the A-VULPIX; asks for a GOOMY entry), the **Fossil Restoration Center** (a white caravan behind cones: a man turns fossils into POKéMON at once), **PC** (right counter: Quick, Dusk, Dive Balls and X items), the **Roadside Motel** (W; lilac row of rooms;
  GLADION rents one; a vending machine at double price: Fresh Water 400, Soda Pop 600; LOOKER's base later).
- **WIMPOD:** scuttles into its den when you come; block the den by coming from the water. Once a day, by day.
- **Items:** Big Pearl on the path behind the trailer, Hyper Potion by MIKEY, Miracle Seed in the S grass, Ultra Ball in the NW grass, Dive Ball behind the motel, Water Stone in the sea off the little island, Thunder Stone (S/M) or Rare Bone (US/UM) behind the fossil caravan, TM53 on the ledge from the jungle;
  hidden Iron in the rock opposite, Adrenaline Orb and Max Repel (US/UM). Berry tree on the N terrace. TM58 from EILEEN when the route is beaten.
- **People:** COLRESS gives TM43, and GENESECT's four drives after the League. US/UM trade: TRUMBEAK for ARBOK (PC). A boy wants to see a PASSIMIAN (Rare Candy).

**Wild (Main Area):**
- *Chasing Wimpod*
  - S/M, any time, Lv 17-20: Wimpod 100%
  - US/UM, any time, Lv 17-20: Wimpod 100%
- *Fishing*
  - S/M, any time, Lv 10-20: Magikarp 79%, Wishiwashi 20%, Chinchou 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-20: Magikarp 50%, Wishiwashi 30%, Remoraid 15%, Chinchou 5%. Only as a called helper: Gyarados, Octillery, Lanturn
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-20: Magikarp 60%, Chinchou 20%, Wishiwashi 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-25: Magikarp 40%, Chinchou 35%, Wishiwashi 20%, Remoraid 5%. Only as a called helper: Gyarados, Lanturn, Octillery
- *Berry pile*
  - S/M, any time, Lv 17-20: Crabrawler 100%
  - US/UM, any time, Lv 17-20: Crabrawler 100%
- *Surfing*
  - S/M, any time, Lv 17-20: Finneon 40%, Tentacool 40%, Wingull 20%
  - US/UM, any time, Lv 17-20: Tentacool 40%, Mantyke 20%, Finneon 20%, Wingull 20%. Only as a called helper: Remoraid
- *Grass/ground*
  - S/M, day, Lv 17-20: Trumbeak 30%, Yungoos 30%, Salandit 20%, Fletchinder 15%, Stufful 5%. Only as a called helper: Pikipek
  - S/M, night, Lv 17-20: Trumbeak 30%, A-Rattata 30%, Salandit 20%, Fletchinder 15%, Stufful 5%. Only as a called helper: Pikipek
  - US/UM, day, Lv 17-20: Trumbeak 30%, Yungoos 30%, Fletchling 15%, Salandit 15%, Stufful 10%. Only as a called helper: Gumshoos, Fletchinder
  - US/UM, night, Lv 17-20: Trumbeak 30%, A-Rattata 30%, Fletchling 15%, Salandit 15%, Stufful 10%. Only as a called helper: A-Raticate, Fletchinder
- *Island Scan*
  - S/M, any time: Luxio (Tuesday, Lv 20)
  - US/UM, any time: Combusken (Tuesday, Lv 20)
**Trainers (Main Area):**
- S/M: **Backpacker Kiana** Eevee 20; **Rising Star Mikey** Bounsweet 20, Trumbeak 21; **Rising Star Nicki** Miltank 21; **Scientist Tyrone** Archen 20, Shieldon 20; **Golfer Maile** A-Meowth 20; **Golfer Alan** Rockruff 20; **Black Belt Guy** Machop 21; **Preschooler Samuel** Machop 19; **Ace Trainer Eileen** Wingull 21, Fearow 22 (holds Flyinium Z); **Pokémon Trainer Anabel** Alakazam 61, Weavile 61, Mismagius 61, Salamence 61, Snorlax 61; **Captain Mina** Klefki 61, Granbull 61, Shiinotic 61, Wigglytuff 61, Ribombee 61
- US/UM: **Backpacker Kiana** Eevee 20; **Rising Star Mikey** Phantump 20, Trumbeak 21; **Rising Star Nicki** Stufful 21; **Scientist Tyrone** Amaura 20, Omanyte 20; **Preschooler Kaleb** Kangaskhan 19; **Golfer Maile** Natu 20; **Golfer Alan** Hoothoot 20; **Black Belt Guy** Machop 21; **Preschooler Samuel** Machop 19; **Ace Trainer Eileen** Fletchinder 23, Fearow 23 (holds Flyinium Z)
**Item checklist (Main Area)** (found, given and hidden):
- S/M: Beast Ball, Big Pearl, Burn Drive, Cheri Berry, Chesto Berry, Chill Drive, Dive Ball, Douse Drive, Hyper Potion, Iron, Lum Berry, Miracle Seed, Oran Berry, Pecha Berry, Persim Berry, Shock Drive, Sitrus Berry, TM43, TM53, TM58, Ultra Ball, Water Stone
- US/UM: Adrenaline Orb, Big Pearl, Burn Drive, Cheri Berry, Chesto Berry, Chill Drive, Dive Ball, Douse Drive, Hyper Potion, Iron, Lum Berry x2, Max Repel, Miracle Seed, Oran Berry, Pecha Berry, Persim Berry, Rare Candy, Shock Drive, Sitrus Berry, TM43, TM53, TM58, Ultra Ball, Water Stone
**Shop stock (Main Area):**
- both pairs: PokéMart Left, **standard Mart list**, PokéMart Right, Quick Ball 1000, Dusk Ball 1000, Dive Ball 1000, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000, Motel Vending Machine, Fresh Water 400, Soda Pop 600
**Wild (Fossil Restoration Center):**
- *Revived from fossils, all Lv 15*
  - S: Cranidos (Skull Fossil), Tirtouga (Cover Fossil). M: Shieldon (Armor Fossil), Archen (Plume Fossil)
  - US: Omanyte (Helix), Anorith (Claw), Cranidos (Skull), Tirtouga (Cover), Tyrunt (Jaw)
  - UM: Kabuto (Dome), Lileep (Root), Shieldon (Armor), Archen (Plume), Amaura (Sail)
**Item checklist (Fossil Restoration Center)** (found, given and hidden):
- S/M: Awakening, Thunder Stone
- US/UM: Awakening, Rare Bone

## Lush Jungle (MALLOW's trial)
- **Fire Ash:** yes, 916 (30x35), one clearing. The games have five linked areas.
- **Joins:** S gate from Route 5 (N half); the cave in the E comes out on Route 8. **Size:** South 2x2, West 2x2, North 2x2, East 2x2 screens, cave 1x1; a crossroads in the South area leads to the others; a hollow log joins North and West.
- **Look:** very dark green, giant leaves, mossy boulders, shafts of light, frequent rain; a mossy rock in the North turns EEVEE to LEAFEON.
- **Items:** South: Max Revive up the right-hand grass passage, Super Potion, hidden X Defense, Tiny and Big Mushroom; West: TM86 (through the log), hidden X Sp. Atk and Mago Berry; North: Revival Herb in short grass, hidden Hyper Potion by the sign, Heal Powder on a rock; East: Big Root on the ledge down, hidden X Attack, Miracle Seed under rocks
  (TAUROS); cave (MACHAMP): Awakening / Hyper Potion, hidden Rare Candy, on to TM53.
- Photo spot in the West. After the trial KUKUI gives TM67. PASSIMIAN (Sun, Ultra Sun) and ORANGURU (Moon, Ultra Moon) live here.

**Wild (South):**
- *Grass/ground*
  - S, day, Lv 18-21: Paras 20%, Trumbeak 20%, Fomantis 20%, Metapod 10%, Caterpie 10%, Bonsly 10%, Comfey 5%, Passimian 5%. Only as a called helper: Sudowoodo, Happiny, Butterfree
  - M, day, Lv 18-21: Paras 20%, Trumbeak 20%, Fomantis 20%, Metapod 10%, Caterpie 10%, Bonsly 10%, Comfey 5%, Oranguru 5%. Only as a called helper: Sudowoodo, Happiny, Butterfree
  - S, night, Lv 18-21: Morelull 20%, Trumbeak 20%, Fomantis 20%, Metapod 10%, Caterpie 10%, Bonsly 10%, Comfey 5%, Passimian 5%. Only as a called helper: Sudowoodo, Happiny, Butterfree
  - M, night, Lv 18-21: Morelull 20%, Trumbeak 20%, Fomantis 20%, Metapod 10%, Caterpie 10%, Bonsly 10%, Comfey 5%, Oranguru 5%. Only as a called helper: Sudowoodo, Happiny, Butterfree
  - US, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - US, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
- *Rustling patch*
  - US, any time, Lv 19-22: Steenee 70%, Passimian 30%. Only as a called helper: Trumbeak
  - UM, any time, Lv 19-22: Steenee 70%, Oranguru 30%. Only as a called helper: Trumbeak
- *Called in by weather*
  - S/M, any time, Lv 18-21: Goomy, Castform
  - US/UM, any time, Lv 18-21: Goomy, Castform
- *Seen standing there*
  - S/M, any time: Xurkitree
**Trainers (South):**
- S/M: **Captain Mallow** Phantump 26, Shiinotic 26, Steenee 27
- US/UM: **Captain Lana** Lanturn 51, Cloyster 51, Araquanid 51 (holds Waterium Z); **Captain Mallow** Trevenant 51, Shiinotic 51, Tsareena 51 (holds Grassium Z) *or* Trevenant 60, Shiinotic 60, Tsareena 60 (holds Grassium Z)
**Item checklist (South)** (found, given and hidden):
- S/M: Forage Bag, Grassium Z, Max Revive, Nest Ball, TM67, Tiny Mushroom, X Defense
- US/UM: Big Mushroom, Big Root, Forage Bag, Grassium Z, Nest Ball, TM67, Tiny Mushroom
**Wild (West):**
- *Grass/ground*
  - S, day, Lv 18-21: Bounsweet 40%, Trumbeak 20%, Fomantis 20%, Paras 10%, Comfey 5%, Passimian 5%
  - M, day, Lv 18-21: Bounsweet 40%, Trumbeak 20%, Fomantis 20%, Paras 10%, Comfey 5%, Oranguru 5%
  - S, night, Lv 18-21: Bounsweet 40%, Trumbeak 20%, Fomantis 20%, Morelull 10%, Comfey 5%, Passimian 5%
  - M, night, Lv 18-21: Bounsweet 40%, Trumbeak 20%, Fomantis 20%, Morelull 10%, Comfey 5%, Oranguru 5%
  - US, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - US, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
- *Called in by weather*
  - S/M, any time, Lv 18-21: Goomy, Castform
  - US/UM, any time, Lv 18-21: Goomy, Castform
- *Shaking plant*
  - S/M, any time, Lv 18-21: Fomantis 100%
**Item checklist (West)** (found, given and hidden):
- S/M: Mago Berry, TM86, X Sp. Atk
- US/UM: Super Potion, TM86
**Wild (North):**
- *Grass/ground*
  - S, day, Lv 18-21: Paras 30%, Fomantis 30%, Trumbeak 20%, Pinsir 10%, Passimian 5%, Comfey 5%
  - M, day, Lv 18-21: Paras 30%, Fomantis 30%, Trumbeak 20%, Pinsir 10%, Oranguru 5%, Comfey 5%
  - S, night, Lv 18-21: Morelull 30%, Fomantis 30%, Trumbeak 20%, Pinsir 10%, Passimian 5%, Comfey 5%
  - M, night, Lv 18-21: Morelull 30%, Fomantis 30%, Trumbeak 20%, Pinsir 10%, Oranguru 5%, Comfey 5%
  - US, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, day, Lv 19-22: Trumbeak 21%, Fomantis 20%, Comfey 10%, Paras 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%. Only as a called helper: Butterfree, Sudowoodo, Caterpie, Happiny
  - US, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Passimian 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
  - UM, night, Lv 19-22: Hoothoot 20%, Fomantis 20%, Comfey 10%, Morelull 10%, Steenee 10%, Metapod 10%, Bonsly 10%, Oranguru 5%, Pinsir 4%, Trumbeak 1%. Only as a called helper: Noctowl, Butterfree, Sudowoodo, Caterpie, Happiny
- *Called in by weather*
  - S/M, any time, Lv 18-21: Goomy, Castform
  - US/UM, any time, Lv 18-21: Goomy, Castform
**Trainers (North):**
- US/UM: **Captain Mallow** Trevenant 51, Shiinotic 51, Tsareena 51 (holds Grassium Z)
**Item checklist (North)** (found, given and hidden):
- S/M: Heal Powder, Hyper Potion, Revival Herb
- US/UM: Blue Petal, Green Petal, Hyper Potion, Max Revive, Revival Herb
**Item checklist (East)** (found, given and hidden):
- S/M: Miracle Seed, X Attack
- US/UM: Heal Powder, X Defense
**Wild (Cave):**
- *Grass/ground*
  - S/M, any time, Lv 18-21: Zubat 70%, A-Diglett 30%
  - US/UM, any time, Lv 41-44: Golbat 39%, Salandit 30%, A-Dugtrio 30%, Larvesta 1%. Only as a called helper: Crobat, Salazzle, Volcarona
**Item checklist (Cave)** (found, given and hidden):
- S/M: Awakening, Rare Candy
- US/UM: Hyper Potion, Rare Candy

## Diglett's Tunnel
- **Fire Ash:** no. **Joins:** N Heahea, S Route 9, W a second hole up to the lighthouse point (block: MACHAMP). **Size:** about 4x3 screens; an upper loop and a lower loop joined by stairs, with one-way ledges.
- **Look:** dark brown earth walls propped with timber, wheelbarrows, crates, lamps, holes with DIGLETT.
- **Items:** Dusk Ball E of FRANK, Fire Stone in the NW behind rocks (TAUROS), Hyper Potion by a wheelbarrow on the W loop, Max Revive for beating GREG (after all others); hidden Escape Rope and X Attack in rocks W of the N door, Nugget in a crate near the S end.
- **Story:** OLIVIA checks your Z-Crystals at the door; Aether staff; HAU at your side against two Skull grunts (Max Ether). US/UM: HAU also fights you here.

**Wild:**
- *Rustling patch*
  - S/M, any time, Lv 19-22: A-Diglett 100%
  - US/UM, any time, Lv 20-23: A-Diglett 100%
- *Grass/ground*
  - S/M, any time, Lv 19-22: Zubat 70%, A-Diglett 30%
  - US/UM, any time, Lv 20-23: Zubat 60%, A-Diglett 30%, Larvitar 10%. Only as a called helper: Golbat
- *Seen standing there*
  - S/M, any time: Nihilego
**Trainers:**
- S/M: **Worker Frank** A-Diglett 22; **Worker Vaclav** Machop 22; **Team Skull Grunt** Salandit 22 *or* Fomantis 22; **Pokémon Trainer Hau** Pikachu 23, Eevee 23, Brionne 24 (holds Waterium Z) *or* Pikachu 23, Eevee 23, Dartrix 24 (holds Grassium Z) *or* Pikachu 23, Eevee 23, Torracat 24 (holds Firium Z); **Worker Jeff** Roggenrola 21, Mudbray 22; **Black Belt Greg** Hariyama 23 (holds Fightinium Z)
- US/UM: **Worker Vaclav** Archen 22; **Team Skull Grunt** Salandit 23 *or* Ekans 23; **Pokémon Trainer Hau** Eevee 23, Pikachu 24, Noibat 23, Brionne 25 (holds Waterium Z) *or* Eevee 23, Pikachu 24, Noibat 23, Dartrix 25 (holds Grassium Z) *or* Eevee 23, Pikachu 24, Noibat 23, Torracat 25 (holds Firium Z); **Worker Frank** Shieldon 22; **Worker Jeff** A-Diglett 22, A-Diglett 22
**Item checklist** (found, given and hidden):
- S/M: Dusk Ball, Fire Stone, Hyper Potion, Max Ether, Max Revive
- US/UM: Dusk Ball, Escape Rope, Fire Stone, Hyper Potion, Max Ether, Nugget, X Attack

## Route 9
- **Fire Ash:** no. **Joins:** N/E Diglett's Tunnel, NW by a gate Konikoni, E Memorial Hill. **Size:** 2x1.5 screens. **Look:** a short paved road by a rocky shore with a tiny beach.
- **Police station:** US/UM: the Ditto Five case. The first DITTO sits at the desk; then the herb seller, the restaurant cook, the masseuse and "OLIVIA" at the lighthouse in Konikoni; pay rises 12000, 16000, 20000, 24000, 28000; Focus Band at the end. S/M: Focus Band from an officer.
- **Items:** Net Ball by the fisherman, hidden X Accuracy in the beach rock. US/UM: LOOKER gives a Thunder Stone. No wild grass; fishing only.

**Wild:**
- *Fishing*
  - S/M, any time, Lv 10-23: Luvdisc 70%, Magikarp 15%, Wishiwashi 10%, Corsola 5%. Only as a called helper: Gyarados, Mareanie
  - US/UM, any time, Lv 10-23: Luvdisc 50%, Magikarp 20%, Corsola 15%, Wishiwashi 15%. Only as a called helper: Gyarados, Mareanie
- *Fishing, bubbling spot*
  - US/UM, any time, Lv 10-28: Luvdisc 80%, Magikarp 10%, Corsola 5%, Wishiwashi 5%. Only as a called helper: Gyarados, Mareanie
- *Seen standing there*
  - US/UM, any time: Ditto 29
**Trainers:**
- S/M: **Police Officer Haruki** Growlithe 24; **Fisherman Mike** Chinchou 23
- US/UM: **Police Officer Haruki** Herdier 24; **Fisherman Mike** Chinchou 23, Tentacool 23
**Item checklist** (found, given and hidden):
- S/M: Focus Band, Net Ball, X Accuracy
- US/UM: Focus Band, Net Ball, Thunder Stone, X Accuracy

## Konikoni City
- **Fire Ash:** no. **Joins:** S/SE gate to Route 9; N a stair up to Lighthouse Point; a pier W. **Size:** about 3x4 screens, one long market street running NW-SE with a short cross street.
- **Look:** a South-East Asian market street: stone paving, red and gold awnings, stalls, hanging lanterns, houses of two and three storeys painted ochre and pink; a white lighthouse on the N rock.
- **Buildings:** PC; **OLIVIA's jewel shop** opposite (four stones 3000; fossils 7000, by version; Max Potion from PROBOPASS; ZYGARDE core upstairs in her bedroom); **the restaurant** of MALLOW's family (set meals 500-ish up to a pricey one: prices unsure; OLIVIA joins you once a day for the dearest; upstairs her father gives a Dragon Fang; Whipped
  Dream and Sachet when Champion); **LANA's house** (fight for a Muscle Band in S/M, the Deep Sea items in US/UM); TM shop; US/UM Alola Photo Club.
- **Stalls:** incense, bitter herbs, massage once a day, a friendship checker.
- **People:** a girl with a PIKACHU at the lighthouse (Pikanium Z in S/M; Volt Tackle tutor); a salon girl who wants an A-DUGTRIO (US/UM: Dire Hit, then Soft Sand if your hair is honey blonde); DUGAL at the pier wants a Z-Move used on him (Max Revive, US/UM).
- **Items:** Eviolite behind the lighthouse bench; TM61 and hidden Big Pearl on the point reached by the tunnel.
- **Trade (S/M):** ZUBAT for POLIWHIRL in the PC. US/UM trade: unsure.

**Wild:**
- *Seen standing there*
  - US, any time: Ditto 29
  - UM, any time: Ditto 29
**Trainers:**
- S/M: **Preschooler Harper** Luvdisc 24; **Preschooler Sarah** Corsola 24; **Captain Lana** Chinchou 26, Shellder 26, Araquanid 27 (holds Waterium Z)
- US/UM: **Office Worker Dugal** Clamperl 23 (holds Eviolite); **Preschooler Sarah** Corsola 56; **Preschooler Harper** Luvdisc 56
**Item checklist** (found, given and hidden):
- S/M: Big Pearl, Dragon Fang, Eviolite, Heart Scale, Max Potion, Muscle Band, Pikanium Z, Sachet, TM61, Whipped Dream
- US/UM: Big Pearl, Deep Sea Scale, Deep Sea Tooth, Diancite, Dire Hit, Dragon Fang, Eviolite, Heart Scale, Max Potion, Max Revive, Sachet, Soft Sand, TM61, Whipped Dream
**Shop stock:**
- S/M: PokéMart Left, **standard Mart list**, Incense Vendor, Sea Incense 2000, Lax Incense 5000, Rose Incense 2000, Pure Incense 6000, Rock Incense 2000, Odd Incense 2000, Luck Incense 11000, Full Incense 5000, Wave Incense 2000, Technical Machine Shop, TM008 10000, TM009 10000, TM032 10000, TM047 10000, TM065 10000, TM082 10000, Herb Seller, Heal Powder 300, Energy Powder 500, Energy Root 1200, Revival Herb 2800, Fossil Seller (Sun), Skull Fossil 7000, Cover Fossil 7000, Fossil Seller (Moon), Armor Fossil 7000, Plume Fossil 7000, Jewelry Shop, Fire Stone 3000, Thunder Stone 3000, Water Stone 3000, Leaf Stone 3000
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000, Incense Stand, Sea Incense 2000, Lax Incense 5000, Rose Incense 2000, Pure Incense 6000, Rock Incense 2000, Odd Incense 2000, Luck Incense 11000, Full Incense 5000, Wave Incense 2000, TM Shop, TM009 10000, TM040 10000, TM047 10000, TM051 10000, TM078 10000, Fossil Shop (Ultra Sun), Skull Fossil 7000, Cover Fossil 7000, Helix Fossil 7000, Claw Fossil 7000, Jaw Fossil 7000, Fossil Shop (Ultra Moon), Armor Fossil 7000, Plume Fossil 7000, Dome Fossil 7000, Root Fossil 7000, Sail Fossil 7000, Jewelery Shop, Fire Stone 3000, Thunder Stone 3000, Water Stone 3000, Leaf Stone 3000, Herb Seller, Heal Powder 300, Energy Powder 500, Energy Root 1200, Revival Herb 2800

## Memorial Hill
- **Fire Ash:** no. **Joins:** W Route 9, E Akala Outskirts. **Size:** about 3x3 screens on terraces.
- **Look:** a mossy hillside cemetery: hedges, overgrown stones, dim light, stairs of old stone, a few flowers.
- **Items:** Cleanse Tag by LIAM, Dusk Ball far left above the ridge, Hyper Potion down a tree-hidden path SE of MELISSA; hidden at graves: Heal Powder, Adrenaline Orb, Super Repel (NW), Spell Tag (NE), Revival Herb.
- **Story:** a Skull grunt and Aether staff argue over a hurt POKéMON; you fight for Aether; their chief invites you to Hano.

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 20-23: Gastly 50%, Phantump 30%, Zubat 20%
  - US/UM, any time, Lv 21-24: Gastly 50%, Phantump 30%, Zubat 20%. Only as a called helper: Golbat
- *Seen standing there*
  - S/M, any time: Xurkitree
**Trainers:**
- S/M: **Gentleman Smith** Umbreon 23; **Preschooler Liam** Jigglypuff 21, Ledian 22; **Madame Sayuri** Comfey 23; **Punk Girl Melissa** Ariados 23; **Team Skull Grunt** A-Raticate 23
- US/UM: **Preschooler Liam** Magby 23, Ledian 23; **Gentleman Smith** Jolteon 24; **Madame Sayuri** Furfrou 24, Comfey 24; **Punk Girl Melissa** Ariados 24; **Team Skull Grunt** A-Raticate 24
**Item checklist** (found, given and hidden):
- both pairs: Adrenaline Orb, Cleanse Tag, Dusk Ball, Heal Powder, Hyper Potion, Revival Herb, Spell Tag, Super Repel

## Akala Outskirts
- **Fire Ash:** no. **Joins:** W Memorial Hill, N Ruins of Life. **Size:** about 2x3 screens, path running N. **Look:** scrub and long grass on a headland, a fishing shore.
- **Items:** TM28 N of VERNON; hidden mushrooms in the grass round the black belt. **Story:** PLUMERIA fights you at the N end.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 20-23: Wingull 50%, Gumshoos 30%, Nosepass 15%, Stufful 5%
  - S/M, night, Lv 20-23: Wingull 50%, A-Raticate 30%, Nosepass 15%, Stufful 5%
  - US/UM, day, Lv 21-24: Wingull 30%, Natu 20%, Gumshoos 20%, Nosepass 15%, Stufful 15%. Only as a called helper: Xatu
  - US/UM, night, Lv 21-24: Wingull 50%, A-Raticate 20%, Nosepass 15%, Stufful 15%
- *Fishing*
  - S/M, any time, Lv 10-23: Magikarp 79%, Wishiwashi 20%, Chinchou 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-24: Magikarp 55%, Wishiwashi 40%, Chinchou 5%. Only as a called helper: Gyarados, Lanturn
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-23: Magikarp 60%, Chinchou 20%, Wishiwashi 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-29: Magikarp 40%, Chinchou 35%, Wishiwashi 25%. Only as a called helper: Gyarados, Lanturn
- *Island Scan*
  - S/M, any time: Honedge (Wednesday, Lv 23)
  - US/UM, any time: Honedge (Wednesday, Lv 24)
**Trainers:**
- S/M: **Fisherman Vernon** Staryu 23, Gyarados 23; **Black Belt Kenji** Hariyama 24; **Team Skull Admin Plumeria** Golbat 25, Salandit 26
- US/UM: **Fisherman Vernon** Wishiwashi 24; **Black Belt Kenji** Crabrawler 25; **Team Skull Admin Plumeria** Golbat 26, Salandit 27
**Item checklist** (found, given and hidden):
- both pairs: Big Mushroom, TM28, Tiny Mushroom x2

## Ruins of Life
- **Fire Ash:** yes, 917 (40x25). **Joins:** S Akala Outskirts. **Size:** outside court 1.5x1, inner hall 1x2 with stone blocks to push (MACHAMP), altar 1x1.
- **Look:** as the other ruins, pink trim; a flat stone court before the door where OLIVIA holds her **grand trial**.
- TAPU LELE at the altar (Lv 60) once you are Champion.

**Trainers (Outside):**
- S/M: **Island Kahuna Olivia** Nosepass 26, Boldore 26, Lycanroc 27 (holds Rockium Z)
- US/UM: **Island Kahuna Olivia** Anorith 27, Lileep 27, Lycanroc 28 (holds Rockium Z)
**Item checklist (Outside)** (found, given and hidden):
- US/UM: Rockium Z
**Wild (Altar):**
- *Seen standing there*
  - all four games, any time: Tapu Lele

## Hano Grand Resort
- **Fire Ash:** no. **Joins:** W bridge from Heahea, E Hano Beach. **Size:** outside 3x3 screens of decks over the water, lobby 2x1.5.
- **Look:** cream marble, turquoise pools and channels, white villas on stilts, palms, a very grand lobby with a round desk and sofas; a golf course beyond, seen but not entered.
- **People:** golfers TARA and TINA bully a MACHAMP that is a man in a suit (TM45); veteran in the lobby (Metronome); US/UM dancer RONDA (five Full Heals for a Z-Move); a tutor of KELDEO's and MELOETTA's own moves; KAHILI after the League (TM92); US/UM a film-star PIKACHU and a reporter to beat (Pikanium Z), children's PIKACHU wedding
  by day (Rose Incense).
- **Story:** FABA waits in the lobby; say yes and the boat goes to Aether Paradise.

**Trainers:**
- S/M: **Golfer Tara** Oricorio 25; **Golfer Tina** Oricorio 25; **Veteran Roger** Trumbeak 27
- US/UM: **Reporter Rita** Miltank 26; **Golfer Tara** Oricorio 26; **Golfer Tina** Oricorio 26; **Veteran Kiara** Trumbeak 27; **Dancer Ronda** Crabrawler 26
**Item checklist** (found, given and hidden):
- S/M: Metronome, TM45, TM92
- US/UM: Full Heal, Metronome, Pikanium Z, Rose Incense, TM45, TM92

## Hano Beach
- **Fire Ash:** no. **Joins:** W the resort; N end the end of the golf strip (not walkable). **Size:** beach 4x2 screens in a crescent, sea 5x3 with one islet.
- **Look:** golden sand, pink and white parasols, loungers, a lifeguard tower.
- **Job:** once a day throw the six stranded PYUKUMUKU back into the sea for 20000. Night (US/UM): bring two parted PYUKUMUKU together (Big Pearl). LINNEA with a LEAFEON stands here (Eevee quest).
- **Items:** Soda Pop from a girl, Black Glasses on the islet, on the sea floor Pearl String (N), Antidote and Dive Ball; hidden Soda Pop, Pearls and Heart Scales daily.
- Rustling sand gives SANDYGAST and STARYU.

**Wild:**
- *Rustling patch*
  - S/M, any time, Lv 21-24: Staryu 80%, Sandygast 20%
  - US/UM, any time, Lv 22-25: Staryu 70%, Sandygast 30%. Only as a called helper: Starmie
- *Surfing*
  - S/M, any time, Lv 21-24: Finneon 30%, Tentacool 30%, Pyukumuku 20%, Wingull 20%
  - US/UM, day; night, Lv 22-25: Pyukumuku 30%, Finneon 30%, Tentacool 30%, Wingull 10%
- *Surfing, special spot*
  - S/M, any time, Lv 21-24: Tentacool 100%
  - US/UM, any time, Lv 22-25: Tentacool 100%
**Trainers:**
- S/M: **Swimmer Logan** Wishiwashi 25; **Swimmer Alicia** Psyduck 25; **Swimmer Lawrence** Wingull 24, Barboach 25; **Swimmer Laura** Finneon 24, Shellder 25; **Swimmer Roddy** Gyarados 25; **Swimmer Chelsea** Pyukumuku 25; **Leafeon User Linnea** Leafeon 55
- US/UM: **Swimmer Alicia** Pelipper 25; **Swimmer Lawrence** Basculin 25, Poliwhirl 25; **Swimmer Laura** Goldeen 25, Staryu 25; **Swimmer Roddy** Gyarados 25; **Swimmer Chelsea** Pyukumuku 26; **Leafeon User Linnea** Leafeon 55
**Item checklist** (found, given and hidden):
- S/M: Antidote, Black Glasses, Dive Ball, Pearl String, Soda Pop
- US/UM: Antidote, Big Pearl, Black Glasses, Dive Ball, Heart Scale x2, Pearl x2, Pearl String, Soda Pop x2

# AETHER PARADISE (the made island in the middle of the sea)

A floating platform built by the Aether Foundation: white walls, pale teal trim and glass, clipped green lawns, everything clean and lit from inside.
Nobody lives here from the old islands; staff in white suits run it. A jamming signal stops every Poke Ball from working on the whole platform, so there is **no catching here**.
President LUSAMINE, branch chief FABA, assistant branch chief WICKE. The island is seen twice in the story (after Akala, then raided after Po Town) and once more in the US/UM post-game, when TEAM RAINBOW ROCKET has turned
LUSAMINE's mansion into a castle (see "Team Rocket's Castle").

```
                      N
        +-----------------------------+
        |   [LUSAMINE's MANSION]      |   front hall -> her room -> (glowing warp) -> Preservation Room
        | (plat)   steps   (plat)     |   two raised platforms, one each side of the door
        |  lawn    white court  lawn  |
        |          N door             |
        | +-------------------------+ |
        | | 1F ENTRANCE HALL        | |   reception, healer, PC, round LIFT in the middle
        | +-------------------------+ |
        |          S door             |
        |  (SW corner)    (SE corner) |   lawns behind the hall
        +-----------------------------+
 LIFT STOPS:  2F Conservation Area (indoor garden)
              1F Entrance
              B1F Dock (ferries, boats)          <- you arrive here
              B2F Hallway -> Secret Lab A, Secret Lab B   (locked till the raid)
```

**Joins**

| From | Side | To | How |
|---|---|---|---|
| Dock | sea | Hau'oli, Heahea, Malie, Seafolk Village | ferry once the first visit is over; GLADION's boat takes you to Seafolk after the raid, and the ferry only after that |
| Works quay (the back half of the dock) | sea / shutter | Malie by GLADION's boat / front dock | [ours] behind a steel shutter: GLADION lands you here after NANU; the shutter goes up when FABA is beaten at the lift |
| Dock | lift | Entrance | |
| Entrance | lift | Conservation Area, Dock, B2F | B2F only once FABA is beaten on the works quay |
| Entrance | N / S | outside court / rear lawns | both locked until FABA is beaten the second time, in the hall |
| B2F hallway | side doors | Lab A, Lab B | |
| Outside court | N | LUSAMINE's mansion | locked till GUZMA is beaten |
| Mansion hall | N | her room | the RECON SQUAD stand before the door until they are beaten |
| Her room | glowing panel | Preservation Room | |

## Aether Paradise, all floors
- **Joins:** by sea only, from the dock (B1F): Heahea (and Hano), Malie, Seafolk Village, Hau'oli.
- **Fire Ash:** yes: 918 outside (40x40) and 919 inside (50x30). Neither has the four floors, the labs or the mansion rooms: keep the outside as a start and build the inside.
- **Size (ours):** Dock 3x2 screens; Entrance hall 3x2, round, with the lift in its middle; Conservation Area 3x3; B2F hallway 3x1; each lab 1x1; outside court 4x4; mansion hall 1.5x1; bedroom 1x1; Preservation Room 1.5x1.5.
- **Dock (B1F):** a long grey-and-white quay with two big ships, crates, forklifts and a lift at the N wall. *Items:* Rare Candy N of the lift, X Sp. Atk SW of the white ferry, TM06 in the far SW corner; WICKE gives TM29 on the first visit.
- **Entrance (1F):** curved reception desk with a PC at its left; a worker beside it heals the party. In US/UM the desk sells **Beast Balls at 1000** after the League. The employee by the N door gives a Leek. WICKE gives two Big Malasadas (one before and one after the
  RAINBOW ROCKET trouble in US/UM; after the League in S/M).
- **Conservation Area (2F):** a glass-roofed park on an upper deck: lawns, palms, a pond, raised white walkways with rails, rescued POKéMON walking about (some hurt by TEAM SKULL). In S/M GLADION stands here after the League and hands over all 17 memory discs for TYPE: NULL.
- **B2F hallway:** plain steel corridor, three guards. **Lab A:** desks, a tank and a PC; Full Restore by the PC; notes on the making of TYPE: NULL; after the League an employee hands over the DNA Splicers, Prison Bottle and Soul Dew to whoever carries the matching POKéMON (one check of
  how he asks: unsure). **Lab B:** notes on the ULTRA BEASTS; WICKE leaves 10 Beast Balls here (S/M); HAU gives a Max Revive.
- **Outside court:** white paving, lawns cut in curves, a pool of light round the mansion. *Items:* Full Heal on the raised platform NW (US/UM a second one on the NE platform), Hyper Potion in the SE behind the S exit, Heal Ball in the SW (US/UM). In US/UM the sweeper outside the mansion hands over whatever you left lying in the castle (see below).
- **Mansion:** a tall hall with twin stairs drawn on the back wall; LUSAMINE's room has gold chandeliers, a four-poster bed, a mirror and a glowing round warp. The warp drops into the **Preservation Room**: a black, cold, round hall with a central path and rows of clear cases holding frozen POKéMON.
- **After the League:** LUSAMINE is away or sick (S/M: LILLIE has taken her to Kanto; US/UM: she runs the Foundation again and thanks you). MOHN, the man of Poké Pelago, comes to see her in US/UM: she knows him, he does not know her (he is her lost husband). FABA fights you once
  (Dubious Disc). In US/UM WICKE hands over 55 Big Nuggets when RAINBOW ROCKET is gone.

**First visit (after OLIVIA), in order:** 1. FABA meets you and HAU at the dock and shows you up to the hall. 2. WICKE takes over and leads you to the Conservation Area. 3. LUSAMINE talks of saving every POKéMON.
4. The air tears open and NIHILEGO floats out: a battle with a Lv 27 NIHILEGO whose Sp. Def and Defense are lifted (which of the two: unsure); no ball works, and it slips back through the hole. 5. US/UM: the ULTRA RECON SQUAD arrive and explain the beasts. 6. LUSAMINE sends you on to Ula'ula by boat.

**Raid (after NANU), in order:** 1. GLADION brings you and HAU in his boat to the works quay, the back half of the dock; dock workers fight (6 of them). His boat waits there and takes you back to Malie whenever you ask. 2. FABA at the lift: beat him and he lets you down to B2F. 3. Three workers in the hallway; HAU joins for a double in Lab B; read both files, then Lab A. 4. Back at 1F, doubles beside HAU and then GLADION; FABA with a worker once more:
he unlocks the court. 5. The court: two Skull grunts, then GUZMA. 6. US/UM: DULSE or SOLIERA fights in the mansion hall. 7. LUSAMINE's room and the Preservation Room: her battle. 8. She forces COSMOG (NEBBY) to open a hole; beasts appear over every island and the guardians and kahunas fight them; LUSAMINE and GUZMA step through. COSMOG is spent and turns into COSMOEM.
9. Next morning LILLIE, in new clothes, asks for help at the altar on Poni; GLADION gives the Master Ball and the Sun or Moon Flute; his boat takes you to Seafolk Village.

**Trainers (Dock):**
- S/M: **Aether Foundation Employee** A-Dugtrio 37, Sliggoo 37 *or* Herdier 36, Lumineon 37 *or* Shelgon 37, Trumbeak 36 *or* Primeape 37 *or* Parasect 36, Drifblim 36, Vibrava 37
- US/UM: **Aether Foundation Employee** A-Dugtrio 40, Toucannon 40 *or* Kecleon 40, Stoutland 40 *or* Arbok 40, Lurantis 40 *or* Parasect 40, Drifblim 40, Sudowoodo 40 *or* Primeape 40 *or* Arcanine 41
**Item checklist (Dock)** (found, given and hidden):
- both pairs: Rare Candy, TM06, TM29, X Sp. Atk
**Trainers (Entrance):**
- S/M: **Aether Branch Chief Faba** Hypno 39; **Aether Foundation Employee** Pelipper 37 *or* Mudsdale 37 *or* Electabuzz 38 *or* Magmar 38; **Team Skull Gladion** Golbat 38, Type: Null 39; **Aether Foundation Employee** Ledian 38; **Aether Branch Chief Faba** Slowbro 39, Bruxish 39, Hypno 40; **Aether Foundation Faba** Slowbro 61, Bruxish 61, A-Raichu 61, Alakazam 61, Hypno 61
- US/UM: **Aether Branch Chief Faba** Hypno 43; **Aether Foundation Employee** Lileep 41 *or* Anorith 41 *or* Magmar 42, Houndoom 42 *or* Electabuzz 42, Manectric 42; **Team Skull Gladion** Type: Null 44, Golbat 43, Zoroark 43; **Aether Foundation Employee** Ledian 42, Pupitar 42; **Aether Branch Chief Faba** Claydol 44, Bruxish 44, Hypno 45; **Pokémon Trainer Hau** A-Raichu 43, Flareon 42, Noivern 42, Tauros 42, Primarina 44 (holds Waterium Z) *or* A-Raichu 43, Vaporeon 42, Noivern 42, Tauros 42, Decidueye 44 (holds Grassium Z) *or* A-Raichu 43, Leafeon 42, Noivern 42, Tauros 42, Incineroar 44 (holds Firium Z); **Aether Foundation Faba** Claydol 63, Bruxish 63, A-Raichu 63, Alakazam 63, Hypno 63
**Item checklist (Entrance)** (found, given and hidden):
- S/M: Dubious Disc, Leek
- US/UM: Big Malasada x2, Dubious Disc, Leek
**Shop stock (Entrance):**
- US/UM: Reception Desk, Beast Ball 1000
**Item checklist (Conservation Area)** (found, given and hidden):
- S/M: Bug Memory, Dark Memory, Dragon Memory, Electric Memory, Fairy Memory, Fighting Memory, Fire Memory, Flying Memory, Ghost Memory, Grass Memory, Ground Memory, Ice Memory, Poison Memory, Psychic Memory, Rock Memory, Steel Memory, Water Memory
**Item checklist (Lab Area)** (found, given and hidden):
- S/M: Big Malasada, Max Revive
**Trainers (Hallway):**
- S/M: **Aether Foundation Employee** A-Muk 37 *or* Magneton 37 *or* Porygon2 37
- US/UM: **Aether Foundation Employee** A-Muk 41 *or* Magneton 41 *or* Porygon2 41
**Item checklist (Secret Lab A)** (found, given and hidden):
- both pairs: DNA Splicers, Full Restore, Prison Bottle, Soul Dew
**Trainers (Secret Lab B):**
- S/M: **Aether Foundation Employee** Vanillish 37 *or* Machoke 37; **Pokémon Trainer Hau** A-Raichu 38, Flareon 38, Primarina 39 (holds Waterium Z) *or* A-Raichu 38, Vaporeon 38, Decidueye 39 (holds Grassium Z) *or* A-Raichu 38, Leafeon 38, Incineroar 39 (holds Firium Z)
- US/UM: **Aether Foundation Employee** Huntail 41 *or* Gorebyss 41; **Pokémon Trainer Hau** A-Raichu 42, Flareon 41, Noivern 41, Tauros 41, Primarina 43 (holds Waterium Z) *or* A-Raichu 42, Vaporeon 41, Noivern 41, Tauros 41, Decidueye 43 (holds Grassium Z) *or* A-Raichu 42, Leafeon 41, Noivern 41, Tauros 41, Incineroar 43 (holds Firium Z)
**Item checklist (Secret Lab B)** (found, given and hidden):
- S/M: Beast Ball
**Trainers (Outside):**
- S/M: **Team Skull Grunt** Golbat 37 *or* A-Raticate 37; **Team Skull Boss Guzma** Golisopod 41, Ariados 40, Masquerain 40, Pinsir 40
- US/UM: **Team Skull Grunt** Golbat 42 *or* A-Raticate 42; **Team Skull Boss Guzma** Golisopod 45, Masquerain 45, Pinsir 45, Vikavolt 45; **Team Rainbow Rocket Grunt** Primeape 61 *or* Persian 61 *or* Haunter 61 *or* Golbat 61; **Pokémon Trainer Lillie** Clefairy 60; **Aether Foundation Employee** Granbull 61, Scrafty 61, Shiinotic 61; **Aether Branch Chief Faba** Claydol 63, Bruxish 63, Hypno 63
**Item checklist (Outside)** (found, given and hidden):
- S/M: Full Heal, Hyper Potion, Master Ball
- US/UM: Big Nugget, Full Heal x2, Guard Spec., Heal Ball, Hyper Potion, Master Ball, Max Potion, Rare Candy, Revive
**Trainers (Main Building):**
- US/UM: **Ultra Recon Squad Dulse** Poipole 47; **Ultra Recon Squad Soliera** Poipole 47
**Trainers (Preservation Room):**
- S/M: **Aether President Lusamine** Clefable 41, Lilligant 41, Mismagius 41, Milotic 41, Bewear 41
- US/UM: **Aether President Lusamine** Clefable 47, Lilligant 47, Lopunny 47, Milotic 47, Bewear 47

# ULA'ULA ISLAND (the third island, the biggest)

Colour: red. Guardian TAPU BULU, who once flattened the shop built on his ground. Kahuna NANU, a tired policeman who lives with a pack of MEOWTH on Route 17 (dark). Captains SOPHOCLES (electric, Hokulani Observatory; his cousin
MOLAYNE runs the place) and ACEROLA (ghost, last of the island's old royal line; she minds the children at Aether House).
Shape: two mountains side by side. Mount Hokulani is the lower, eastern one with Malie at its foot; Mount Lanakila is the snow peak in the middle. Dry red earth and a desert fill the south, black sand the south-west, sea the west, wet
meadow and rain the north.

```
            W                                                                       E
 N  [SHADY HOUSE]                                    [Outer Cape, recycling plant]
     [PO TOWN, walled]                               |
        |                                   [MALIE GARDEN]-+
     [Route 17, rain, police box]                    |     |
        |                          (Mt HOKULANI)  [MALIE CITY]=causeway=[ferry]
  [Lake]-[ULA'ULA MEADOW]          [Observatory]     |
        |                               | bus     [Route 11, bamboo]
     [Route 16, PC]                [Route 10]--------+     \
        |            (Mt LANAKILA)                 [BLUSH MT]--[Route 12, orange rock]
 [AETHER HOUSE]      [POKeMON LEAGUE]                          |
     [Route 15, sea]  [lift]                                   |
        |               |          [HAINA DESERT]              |
        +---------[TAPU VILLAGE]      |     [Ruins of          |
                        |  \----[Route 13, motel]  Abundance]--+
                  [Route 14, dark beach]                  [SECLUDED SHORE / ULA'ULA BEACH]
                  [old THRIFTY MEGAMART]
 S
```

**Joins**

| From | Side | To | How |
|---|---|---|---|
| Malie City | E | ferry: Hau'oli, Heahea, Seafolk, Aether Paradise | causeway to the terminal; Seafolk only after the raid. GLADION's boat lies at the end of the pier |
| Malie City | N | Malie Garden | open |
| Malie City | NW | Outer Cape | open |
| Malie City | W | Route 10 | after the garden scene |
| Malie City | S | Route 11 | a trial barrier, open after SOPHOCLES's trial |
| Route 10 | bus stop | Mount Hokulani | bus, or on foot by the road |
| Route 11 | E | Route 12 | captain's gate, open after GUZMA is beaten in Malie Garden [ours] |
| Route 12 | W | Blush Mountain | MUDSDALE ground |
| Route 12 | S | Secluded Shore (S/M), Ula'ula Beach (US/UM) | |
| Route 12 | W (south end) | Route 13 | MUDSDALE |
| Route 13 | N | Haina Desert | guide lets you by after ACEROLA's trial |
| Route 13 | W | Tapu Village | |
| Haina Desert | far end | Ruins of Abundance | |
| Tapu Village | S | Route 14 | |
| Tapu Village | W | Route 15 | a trial barrier, open after ACEROLA's trial [ours] |
| Tapu Village | N | Mount Lanakila | the lift stands still until HAPU's stamp, the fourth |
| Route 14 | end | old Thrifty Megamart | trial |
| Route 15 | N shore | Aether House; Route 16 | water: SHARPEDO breaks the rocks. To Route 16 only after PLUMERIA at Aether House [ours] |
| Aether House | N | Route 16 | grunts hold the path until PLUMERIA is beaten [ours] |
| Route 16 | N | Ula'ula Meadow | |
| Ula'ula Meadow | E | Lake of the Sunne (Moon, UM) / Moone (Sun, US) | |
| Ula'ula Meadow | N | Route 17 | |
| Route 17 | N | Po Town | NANU opens the door in the wall |
| Po Town | N | Shady House | |
| Mount Lanakila | top | Pokemon League | past the crater, where NECROZMA must be met |

(Which version has which name in the ordinary world, from what the mirrored world asks for: Sun and Ultra Sun have the Lake of the Moone there and the Altar of the Sunne on Poni; Moon and Ultra Moon the other way round. We need only one of each.)

## Malie City
- **Fire Ash:** yes, 953 (70x34), 954 Houses (55x45), 955 PC, 111 item shop (20x15), 956 the Kantonian Gym (20x35). A good base; the street patterns, garden gate and buildings must be dressed.
- **Joins:** as above. **Size:** about 5 screens wide by 3 tall: a grid of six blocks, two rows of three, split by straight streets.
- **Look:** a town built by settlers from another region: dark tiled roofs with turned-up eaves, red gate, paper lanterns, pale stone streets, plum trees. Paving marks on every street, black or white, in circles, triangles or squares: they are the way people give directions.
- **Buildings:** PC (E side; the preschooler's Reaper Cloth); apparel shop with salon; **Sushi High Roller** (a restaurant with battles; trade PANCHAM for HAPPINY in S/M; NANU eats here once a day, 8 Heart Scales); Malasada shop (at night an ORANGURU gives TM21, then the policeman or the ORANGURU gives TM27);
  **Malie Library** (NW; two floors of tall shelves: 1F TM76 from a sightseer, SAMSON OAK pays a Love Ball for an A-PERSIAN; 2F the old book about the Sun and the Moon that ACEROLA finds for LILLIE); **Community Center** (SW: a Strange Souvenir from a gentleman; the weather quiz gives an Icy, Smooth, Damp
  or Heat Rock by the answers; the back room has a hidden stall with a Shiny Stone (Sun side) or Dusk Stone (Moon side) at 3000; US/UM: a Skull grunt sells junk there, fight him); **Kantonian Gym** (US/UM only as a working gym; shut up in S/M).
- **Ferry terminal:** vending machine (Soda Pop 300), Nugget from a man (US/UM).
- **Side quests:** an old man (US/UM) asks you to walk the street signs in the right order: white square, white triangle, black triangle, black circle, white circle, black triangle, black square, white circle, white triangle, white square: 5 Max Repels. The preschooler by the library takes back the left Poke Ball
  from Heahea (Mental Herb). In US/UM the PC's café has lost its nurse: a small errand paid in Poke Beans.
- **Story:** HAU stops you as you land (a fight). At night after the raid NANU is waiting: his grand trial is fought in the street here.

**Trainers:**
- S/M: **Pokémon Trainer Hau** A-Raichu 28, Flareon 28, Brionne 29 (holds Waterium Z) *or* A-Raichu 28, Vaporeon 28, Dartrix 29 (holds Grassium Z) *or* A-Raichu 28, Leafeon 28, Torracat 29 (holds Firium Z); **Island Kahuna Nanu** Sableye 38, Krokorok 38, A-Persian 39 (holds Darkinium Z); **Jolteon User Jane** Jolteon 55
- US/UM: **Pokémon Trainer Hau** Brionne 30, Flareon 28, Noibat 28, Tauros 28, A-Raichu 29 (holds Waterium Z) *or* Dartrix 30, Vaporeon 28, Noibat 28, Tauros 28, A-Raichu 29 (holds Grassium Z) *or* Torracat 30, Leafeon 28, Noibat 28, Tauros 28, A-Raichu 29 (holds Firium Z); **Island Kahuna Nanu** Sableye 43, Krokorok 43, A-Persian 44 (holds Darkinium Z); **Jolteon User Jane** Jolteon 55; **Team Skull Grunt** Mareanie 28
**Item checklist** (found, given and hidden):
- S/M: Damp Rock, Darkinium Z, Heat Rock, Icy Rock, Love Ball, Reaper Cloth, Smooth Rock, Strange Souvenir, TM21, TM27, TM76
- US/UM: Damp Rock, Darkinium Z, Heart Scale, Heat Rock, Icy Rock, Lycanium Z, Max Repel, Mental Herb, Nugget, Reaper Cloth, Smooth Rock, Strange Souvenir x2, TM21, TM27, TM76
**Shop stock:**
- S/M: PokéMart Left, **standard Mart list**, PokéMart Right, TM019 10000, TM023 10000, TM040 10000, TM042 10000, TM051 10000, TM066 10000, TM069 10000, TM075 10000, TM078 10000, TM089 10000, Marina Vending Machine, Soda Pop 300, Malasada Shop, Big Malasada 350
- US/UM: Marina Vending Machine, Soda Pop 300, Soda Pop 300, Soda Pop 300, PokéMart Left, **standard Mart list**, PokéMart Right, TM042 10000, TM065 10000, TM069 10000, TM077 10000, TM089 10000, Malasada Shop, Big Malasada 350, Community Center (Sun), Shiny Stone 3000, Community Center (Moon), Dusk Stone 3000

### Kantonian Gym (US/UM)
**Joins:** a door on Malie City's street. A 1:1 copy of an old Kanto gym: sailor and gentleman, waste bins, a locked double door. 1000 to enter, once a day. Find the two switches in the bins; the second is always beside the first. The four pupils and the leader
raise levels after the League. Prize first time: Surge Badge (a souvenir, no effect) and 10 Soda Pops; the second time RYUKI, a rocker of a trainer, is standing in: Dragon Scale.

**Trainers:**
- US/UM: **Kantonian Gym Lee** Minccino 29; **Kantonian Gym Blair** Cutiefly 29; **Kantonian Gym Adrian** Smoochum 29; **Kantonian Gym Dallas** Fomantis 29; **Kantonian Gym Leader** Machoke 29; **Pokémon Trainer Ryuki** Turtonator 29, Drampa 29, Gabite 29; **Kantonian Gym Lee** Cinccino 55; **Kantonian Gym Blair** Ribombee 55; **Kantonian Gym Adrian** Jynx 55; **Kantonian Gym Dallas** Lurantis 55; **Kantonian Gym Leader** Machamp 56; **Pokémon Trainer Ryuki** Garchomp 58, Drampa 58, Turtonator 58, Dragonite 58, Kommo-o 58
**Item checklist** (found, given and hidden):
- US/UM: Dragon Scale, Soda Pop x2, Surge Badge

### Outer Cape
- **Fire Ash:** no. **Joins:** SE to Malie City, an open path; a dead end otherwise. **Size:** about 2x2 screens. Green headland with the grey recycling plant in its middle, bales of crushed scrap, a yellow truck, sea on three sides.
- **Items:** Antidote left of the plant, X Speed behind it by the truck, Nugget in the SE; Friend Ball from SAMSON OAK. The battle-style man teaches poses for throwing a ball. The surfer KAINOA (US/UM) wants the letter from Ula'ula Beach, then fights: Pearl String.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 24-27: A-Grimer 30%, Trubbish 30%, Magnemite 20%, Gumshoos 20%. Only as a called helper: Garbodor
  - S/M, night, Lv 24-27: A-Grimer 30%, Trubbish 30%, Magnemite 20%, A-Raticate 20%. Only as a called helper: Garbodor
  - US/UM, any time, Lv 25-28: A-Grimer 30%, Trubbish 30%, Magnemite 20%, Minccino 20%
**Trainers:**
- S/M: **Janitor Melvin** Trubbish 26, Trubbish 27; **Janitor Shawn** A-Muk 27; **Ace Trainer Chase** A-Grimer 29
- US/UM: **Janitor Shawn** A-Muk 28; **Ace Trainer Chase** A-Grimer 30; **Rising Star Nainoa** Delibird 29, Mudbray 28; **Janitor Melvin** Trubbish 28, Trubbish 28
**Item checklist** (found, given and hidden):
- S/M: Antidote, Friend Ball, Nugget, Twisted Spoon, X Speed
- US/UM: Antidote, Friend Ball, Nugget, Pearl String, Twisted Spoon, X Speed

## Malie Garden
- **Fire Ash:** no. **Joins:** S to Malie City. **Size:** about 3x3 screens. No riding inside.
- **Look:** a stroll garden: a big still pond with islets, humped golden and red bridges, clipped pines, raked gravel, a tea house with red benches and parasols; soft rain some days.
- **Path:** S gate, bridges to a middle island, tea house in the N, a tower NE, quieter grass SW and NW. One long bridge has a row of trainers: win them all in one go for a Big Nugget.
- **Items:** Grassy Seed SE, Luxury Ball SW, Big Mushroom NE by the tower, a Rage Candy Bar on a bench under a parasol, hidden Rare Bone by a tree in the SW, TM73 in the NW (a Net Ball there too from LISA, US/UM). A girl in the N asks a riddle whose answer is GYARADOS: Air Balloon.
- **Story:** KUKUI waits here and sends you up the mountain. Later (after SOPHOCLES) TEAM SKULL block the way to KUKUI and GUZMA himself fights you: the starter's Z-Crystal follows.

**Wild:**
- *Grass/ground*
  - S, day, Lv 24-27: Ledian 20%, Araquanid 20%, A-Meowth 20%, Poliwag 20%, Psyduck 10%, Cottonee 10%
  - M, day, Lv 24-27: Ledian 20%, Araquanid 20%, A-Meowth 20%, Poliwag 20%, Psyduck 10%, Petilil 10%
  - S, night, Lv 24-27: Ariados 20%, Masquerain 20%, A-Meowth 20%, Poliwag 20%, Psyduck 10%, Cottonee 10%
  - M, night, Lv 24-27: Ariados 20%, Masquerain 20%, A-Meowth 20%, Poliwag 20%, Psyduck 10%, Petilil 10%
  - US, day, Lv 25-28: Ledian 20%, Araquanid 20%, A-Meowth 20%, Poliwhirl 20%, Psyduck 10%, Cottonee 10%. Only as a called helper: A-Persian
  - UM, day, Lv 25-28: Ledian 20%, Araquanid 20%, A-Meowth 20%, Poliwhirl 20%, Psyduck 10%, Petilil 10%. Only as a called helper: A-Persian
  - US, night, Lv 25-28: Ariados 20%, Masquerain 20%, A-Meowth 20%, Poliwhirl 20%, Psyduck 10%, Cottonee 10%. Only as a called helper: A-Persian
  - UM, night, Lv 25-28: Ariados 20%, Masquerain 20%, A-Meowth 20%, Poliwhirl 20%, Psyduck 10%, Petilil 10%. Only as a called helper: A-Persian
- *Fishing*
  - S/M, any time, Lv 10-27: Magikarp 60%, Goldeen 40%. Only as a called helper: Gyarados, Seaking
  - US, any time, Lv 10-28: Magikarp 40%, Goldeen 30%, Basculin 25%, Gyarados 5%. Only as a called helper: Seaking
  - UM, any time, Lv 10-28: Magikarp 40%, Goldeen 30%, Basculin (b) 25%, Gyarados 5%. Only as a called helper: Seaking
- *Fishing, bubbling spot*
  - US, any time, Lv 10-33: Gyarados 35%, Magikarp 30%, Goldeen 20%, Basculin 15%. Only as a called helper: Seaking
  - UM, any time, Lv 10-33: Gyarados 35%, Magikarp 30%, Goldeen 20%, Basculin (b) 15%. Only as a called helper: Seaking
- *Called in by weather*
  - S/M, day, Lv 24-27: Poliwrath, Poliwhirl, Castform
  - S/M, night, Lv 24-27: Politoed, Poliwhirl, Castform
  - US/UM, day, Lv 24-27: Poliwrath, Poliwhirl, Castform
  - US/UM, night, Lv 24-27: Politoed, Poliwhirl, Castform
- *Seen standing there*
  - S, any time: Kartana
  - M, any time: Celesteela
**Trainers:**
- S/M: **Sightseer Mitch** Persian 27, Marowak 26; **Preschooler Ailey** Cleffa 26; **Sightseer Akali** Raticate 26, Raichu 27; **Team Skull Boss Guzma** Golisopod 31, Ariados 30; **Rising Star Elijah** Caterpie 29, Weedle 30; **Lass Rika** Pidgey 27, Nidoran♀ 28; **Youngster Tyler** Rattata 27, Ekans 27, Zubat 28; **Lass Emmy** Pidgey 28, Nidoran♀ 28; **Rising Star Sean** Mankey 30; **Veteran Don** Ekans 30, Zubat 31
- US/UM: **Preschooler Nancy** Cleffa 27; **Bellhop Landon** A-Vulpix 28; **Sightseer Yuriko** Vulpix 28; **Team Skull Boss Guzma** Golisopod 34, Masquerain 34; **Rising Star Elijah** Caterpie 30, Weedle 31; **Lass Rika** Pidgey 30, Nidoran♀ 30; **Youngster Tyler** Rattata 30, Ekans 30, Zubat 30; **Lass Emmy** Pidgey 30, Nidoran♀ 30; **Rising Star Sean** Mankey 32; **Veteran Don** Ekans 33, Zubat 33; **Sightseer Akali** Raichu 28; **Lass Lisa** Dewpider 28; **Sightseer Mitch** Raticate 28
**Item checklist** (found, given and hidden):
- S/M: Air Balloon, Big Mushroom, Big Nugget, Decidium Z, Grassy Seed, Incinium Z, Luxury Ball, Primarium Z, Rage Candy Bar, Rare Bone
- US/UM: Air Balloon, Big Mushroom, Big Nugget, Decidium Z, Grassy Seed, Incinium Z, Luxury Ball, Net Ball, Primarium Z, Rage Candy Bar, Rare Bone, TM73

## Route 10
- **Fire Ash:** no. **Joins:** E Malie City, bus stop W/N to Mount Hokulani. **Size:** about 4 wide by 2 tall, curving round the hill's foot.
- **Look:** green hill road with a white rail, tall grass on both sides, bus stop with a red shelter; trees that shake when something wild is in them.
- **Items:** Paralyze Heal (S/M) or Super Potion (US/UM) N of ALEX; X Accuracy in the W grass (S/M); Max Revive W of ANDREA (US/UM); hidden Lemonade in a rock by the entry, hidden Tiny Mushroom S of the berry tree. An old lady has lost eight STUFFUL along the route: bring them all back
  (Never-Melt Ice in S/M, Muscle Band in US/UM, and 15000).
- **Story:** two Skull grunts are stealing the bus stop sign; beat both and KUKUI turns up and sends you to the bus.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 24-27: Fearow 30%, Gumshoos 30%, Ledian 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
  - S/M, night, Lv 24-27: Fearow 30%, A-Raticate 30%, Ariados 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
  - US/UM, day, Lv 26-29: Fearow 30%, Gumshoos 30%, Ledian 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
  - US/UM, night, Lv 26-29: Fearow 30%, A-Raticate 30%, Ariados 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
- *Shaking plant*
  - S/M, any time, Lv 24-27: Fearow 80%, Skarmory 20%
  - US/UM, any time, Lv 26-29: Fearow 50%, Pineco 30%, Skarmory 20%
- *Berry pile*
  - S/M, any time, Lv 24-27: Crabrawler 100%
  - US/UM, any time, Lv 26-29: Crabrawler 100%
- *Island Scan*
  - S/M, any time: Staravia (Thursday, Lv 27)
  - US/UM, any time: Pidgeot (Thursday, Lv 29)
**Trainers:**
- S/M: **Firefighter Alex** Poliwhirl 28; **Beauty Andrea** Steenee 27; **Police Officer Mitchell** Growlithe 28; **Team Skull Grunt** Golbat 27 *or* A-Raticate 27
- US/UM: **Firefighter Alex** Octillery 30; **Beauty Andrea** Flaaffy 29; **Police Officer Mitchell** Growlithe 30; **Team Skull Grunt** Houndour 29 *or* Golbat 29
**Item checklist** (found, given and hidden):
- S/M: Grepa Berry, Hondew Berry, Kee Berry, Kelpsy Berry, Lemonade, Never-Melt Ice, Paralyze Heal, Pomeg Berry, Qualot Berry, Tamato Berry, Tiny Mushroom, X Accuracy
- US/UM: Grepa Berry, Hondew Berry, Kee Berry, Kelpsy Berry, Lemonade, Max Revive, Muscle Band, Pomeg Berry, Qualot Berry, Super Potion, Tamato Berry, Tiny Mushroom

## Mount Hokulani
- **Fire Ash:** yes, 940 (40x55). **Joins:** S/E by road to Route 10; door to the Observatory. **Size:** the winding road is about 3 wide by 5 tall in hairpins; the top is 2x1.5.
- **Look:** pale rock, short grass, stars overhead, a lone PC and a great blue dome with a dish on the skyline.
- **PC:** right counter sells the six vitamins at 10000 each.
- **Items:** TM72, Fast Ball, Heavy Ball, Max Potion along the road; Level Ball behind the truck; Moon Ball from SAMSON OAK; hidden Rare Candy by THOMAS. AKIRA fights once every other trainer is beaten: TM95. GOLFER SKY has three MINIOR (US/UM).
- Photo ledge over the city. In S/M MOLAYNE tests you at the door (Steelium Z later). KUKUI tells you here that he is building a League on the snow peak.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 2], Lv 25-28: Fearow 40%, Minior 30%, Ditto 10%, Skarmory 10%, Beldum 10%
  - S/M, night [patch 2], Lv 25-28: Minior 30%, Fearow 30%, Ditto 10%, Cleffa 10%, Skarmory 10%, Beldum 10%. Only as a called helper: Clefairy, Chansey
  - US/UM, day [patch 1], Lv 27-30: Minior 40%, Elgyem 30%, Beldum 20%, Ditto 10%
  - US/UM, night [patch 1], Lv 27-30: Minior 30%, Beldum 20%, Cleffa 20%, Elgyem 20%, Ditto 10%. Only as a called helper: Clefairy, Happiny
  - US/UM, day [patch 2], Lv 27-30: Fearow 30%, Elgyem 20%, Ditto 10%, Elekid 10%, Skarmory 10%, Beldum 10%, Minior 10%. Only as a called helper: Electabuzz, Happiny
  - US/UM, night [patch 2], Lv 27-30: Cleffa 20%, Elgyem 20%, Ditto 10%, Elekid 10%, Skarmory 10%, Beldum 10%, Minior 10%, Fearow 10%. Only as a called helper: Clefairy, Electabuzz, Happiny
- *Island Scan*
  - S/M, any time [patch 2]: Axew (Saturday, Lv 28)
  - US/UM, any time [patch 2]: Axew (Saturday, Lv 30)
**Trainers:**
- S/M: **Pokémon Trainer Molayne** Skarmory 29, Metang 29, A-Dugtrio 30; **Office Worker Jessica** Clefairy 28; **Hiker Thomas** Boldore 27, A-Geodude 28; **Collector Todd** Passimian 28, Oranguru 28; **Veteran Akira** Absol 30 (holds Darkinium Z)
- US/UM: **Office Worker Jessica** Clefairy 30; **Hiker Thomas** A-Geodude 30; **Golfer Sky** Minior 30, Minior 30, Minior 30; **Collector Todd** Passimian 30, Oranguru 30; **Veteran Akira** A-Persian 33, Absol 33 (holds Darkinium Z)
**Item checklist** (found, given and hidden):
- S/M: Fast Ball, Heavy Ball, Level Ball, Max Potion, Moon Ball, TM72, TM95
- US/UM: Fast Ball, Heavy Ball, Level Ball, Max Potion, Moon Ball, Rare Candy, Steelium Z, TM72, TM95
**Shop stock:**
- S/M: PokéMart Left, **standard Mart list**, PokéMart Right, HP Up 10000, Protein 10000, Iron 10000, Carbos 10000, Calcium 10000, Zinc 10000
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, Protein 10000, Iron 10000, Calcium 10000, Zinc 10000, Carbos 10000, HP Up 10000

## Hokulani Observatory (SOPHOCLES's trial)
- **Fire Ash:** no. **Joins:** its door is on Mount Hokulani's top. **Size:** hall 1.5x1, corridor 1.5x0.5, big round dome room 1.5x1.5, SOPHOCLES's machine room 1x1; US/UM add a fenced yard outside, 1.5x1.
- **Look:** dim blue rooms, steel, a huge telescope, star charts; a rock from space on a stand (it changes DEOXYS's form).
- **People:** the desk buys nothing but likes star talk: a Comet Shard, and in US/UM a Stardust for a short quiz. After the League: four CHARJABUG floor puzzles (PP Max); the Professor's Mask from MOLAYNE.

**Item checklist (Entrance)** (found, given and hidden):
- S/M: Comet Shard
- US/UM: Comet Shard, Stardust
**Trainers (Observatory):**
- US/UM: **Captain Sophocles** Togedemaru 51, Magnezone 51, A-Golem 51 (holds Electrium Z)
**Item checklist (Observatory)** (found, given and hidden):
- S/M: Electrium Z, Professor's Mask, Steelium Z
- US/UM: Yellow Petal
**Item checklist (Trial Site)** (found, given and hidden):
- US/UM: Electrium Z, PP Max, Professor's Mask

## Route 11
- **Fire Ash:** yes, 952 (60x30). **Joins:** N Malie (a barrier until SOPHOCLES's trial), E Route 12 through a captain's gate (jammed until GUZMA is beaten in Malie Garden). **Size:** about 4x2 screens.
- **Look:** a soft green lane between hedges with a thick bamboo stand in the middle; grass patches both sides.
- **Items:** TM74 inside the bamboo, Quick Ball E of CLAYTON, Big Mushroom near each end, Tiny Mushroom above the bamboo; hidden Stardust, second hidden Stardust (S/M) or Star Piece and PP Up (US/UM). ALVARO's TM66 (US/UM). A girl heals the party.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 24-27: Ledian 20%, Pancham 20%, Trumbeak 20%, Gumshoos 20%, Komala 10%, Paras 10%. Only as a called helper: Pangoro
  - S/M, night, Lv 24-27: Ariados 20%, Pancham 20%, Trumbeak 20%, A-Raticate 20%, Komala 10%, Morelull 10%. Only as a called helper: Pangoro
  - US/UM, day, Lv 26-29: Komala 30%, Ledian 20%, Pancham 20%, Trumbeak 20%, Parasect 10%. Only as a called helper: Toucannon, Pangoro
  - US/UM, night, Lv 26-29: Komala 30%, Ariados 20%, Pancham 20%, Trumbeak 20%, Shiinotic 10%. Only as a called helper: Toucannon, Pangoro
- *Island Scan*
  - S/M, any time: Vigoroth (Friday, Lv 27)
  - US/UM, any time: Monferno (Friday, Lv 29)
**Trainers:**
- S/M: **Youth Athlete Alyssa** Herdier 27; **Youth Athlete Sho** Fletchinder 27; **Preschooler Hayden** Stufful 26; **Black Belt Clayton** Hariyama 28
- US/UM: **Youth Athlete Alyssa** Lilligant 28; **Youth Athlete Sho** Whimsicott 28; **Preschooler Hayden** Dedenne 28; **Black Belt Alvaro** Bewear 30; **Black Belt Clayton** Hariyama 30
**Item checklist** (found, given and hidden):
- S/M: Big Mushroom x2, Quick Ball, Stardust x2, TM74, Tiny Mushroom
- US/UM: Big Mushroom x2, PP Up, Quick Ball, Star Piece, Stardust, TM66, TM74

## Route 12
- **Fire Ash:** yes, 951 (50x73). **Joins:** N Route 11, W Blush Mountain and Route 13, S Secluded Shore / Ula'ula Beach. **Size:** about 3 wide by 5 tall.
- **Look:** bare orange-brown rock, loose rubble strips that only MUDSDALE can cross, dry yellow grass, the sea below on the E.
- **Items:** Burn Heal past the first rubble, Elixir S of LEILANI, Hyper Potion by MATTHEW, X Attack in a ring of grass in the SE, hidden PP Up in the southernmost rock. ANDREW fights after all the others: TM77 (S/M), TM82 (US/UM).
- **Story:** HAPU meets you at the N end and lends her MUDSDALE to the Ride Pager.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 26-29: A-Geodude 40%, Mudbray 30%, Torkoal 20%, Elekid 10%. Only as a called helper: Electabuzz, Chansey
  - S/M, day [patch 2], Lv 25-28: A-Geodude 40%, Mudbray 30%, Torkoal 20%, Elekid 10%. Only as a called helper: Electabuzz, Chansey
  - US, any time [patch 1], Lv 29-32: Mudbray 30%, A-Graveler 30%, Houndoom 20%, Torkoal 20%. Only as a called helper: Mudsdale
  - UM, any time [patch 1], Lv 29-32: Mudbray 30%, A-Graveler 30%, Manectric 20%, Torkoal 20%. Only as a called helper: Mudsdale
**Trainers:**
- S/M: **Punk Guy Lane** Krokorok 29; **Punk Girl Yoko** Pancham 29; **Rising Star Leilani** Tirtouga 30; **Rising Star Matthew** Cranidos 30; **Scientist Jayson** Porygon 28, Magneton 29; **Collector Andrew** Ledian 28, Pinsir 29 (holds Buginium Z)
- US/UM: **Punk Guy Lane** Krokorok 32; **Punk Girl Yoko** Pancham 32; **Rising Star Matthew** Cranidos 33; **Scientist Jayson** Porygon 32, Magneton 32; **Swimmer Sara** Starmie 32; **Surfer Robert** Remoraid 32, Sandygast 32; **Rising Star Leilani** Tirtouga 33; **Collector Andrew** Larvesta 35, Pinsir 35 (holds Buginium Z)
**Item checklist** (found, given and hidden):
- S/M: Burn Heal, Elixir, Hyper Potion, PP Up, TM77, X Attack
- US/UM: Burn Heal, Elixir, Hyper Potion, PP Up, TM82, X Attack

## Blush Mountain
- **Fire Ash:** no. **Joins:** E to Route 12. **Size:** about 2x2 screens.
- **Look:** a red-brown shelf with a geothermal power station: steam towers, fat pipes, chain fence, a red truck. Strong magnetism: CHARJABUG, MAGNETON and NOSEPASS can evolve here.
- **Items:** Timer Ball, Sun Stone in the SW, TM63 from a scientist, Lure Ball from SAMSON OAK in the station; hidden Zinc. ISHAAN with ESPEON (Eevee quest).

**Wild:**
- *Grass/ground*
  - S, any time [patch 1, 2], Lv 27-30: A-Geodude 30%, Mudbray 20%, Elekid 10%, Togedemaru 10%, Turtonator 10%, Torkoal 10%, Charjabug 10%. Only as a called helper: Electabuzz, Chansey
  - M, any time [patch 1, 2], Lv 26-29: A-Geodude 30%, Torkoal 20%, Mudbray 20%, Elekid 10%, Togedemaru 10%, Charjabug 10%. Only as a called helper: Electabuzz, Chansey
  - US, day [patch 1], Lv 29-32: Mudbray 20%, A-Graveler 20%, Elekid 10%, Togedemaru 10%, Turtonator 10%, Torkoal 10%, Charjabug 10%, Dedenne 10%. Only as a called helper: Mudsdale, Electabuzz, Vikavolt, Grubbin, Happiny
  - UM, day [patch 1], Lv 29-32: Torkoal 20%, Mudbray 20%, A-Graveler 20%, Elekid 10%, Togedemaru 10%, Charjabug 10%, Dedenne 10%. Only as a called helper: Mudsdale, Electabuzz, Vikavolt, Grubbin, Happiny
  - US, night [patch 2], Lv 29-32: Mudbray 20%, A-Graveler 20%, Elekid 10%, Togedemaru 10%, Turtonator 10%, Torkoal 10%, Charjabug 10%, Dedenne 10%. Only as a called helper: Mudsdale, Electabuzz, Happiny
  - UM, night [patch 2], Lv 29-32: Torkoal 20%, Mudbray 20%, A-Graveler 20%, Elekid 10%, Togedemaru 10%, Charjabug 10%, Dedenne 10%. Only as a called helper: Mudsdale, Electabuzz, Happiny
- *Island Scan*
  - S/M, any time [patch 2]: Rhyhorn (Sunday, Lv 30)
  - US/UM, any time [patch 2]: Rhyhorn (Sunday, Lv 32)
**Trainers:**
- S/M: **Office Worker Shane** Psyduck 29, Fearow 30; **Espeon User Ishaan** Espeon 55
- US/UM: **Office Worker Shane** Electrike 32, Electabuzz 32; **Espeon User Ishaan** Espeon 55
**Item checklist** (found, given and hidden):
- both pairs: Lure Ball, Sun Stone, TM63, Timer Ball, Zinc

## Secluded Shore (S/M) and Ula'ula Beach (US/UM)
- **Fire Ash:** no. **Joins:** N to Route 12; Mantine Surf to Heahea Beach and Poni Beach (US/UM). No MANTINE brings you here before you have walked down from Route 12. **Size:** about 3x2 screens.
- **Look:** a pale cove under orange cliffs; in US/UM surf huts and a board rack are added.
- **S/M:** berry tree in the E, a man with a SLOWPOKE, hidden Pearls and Big Pearls in the sand.
- **US/UM:** BP shop (as on the other beaches) and tutor: Iron Head, Pain Split, Tailwind, Thunder Punch, Zen Headbutt, Trick, Drill Run, Magic Coat, Ice Punch, Wonder Room 8; Aqua Tail, Icy Wind, Seed Bomb, Laser Focus 12; Endeavor, Focus Punch 16. Revive in the W; bottle with a letter (for KAINOA); Comet Shard for
  first place at surfing; hidden Dive Ball.

**Wild:**
- *Surfing*
  - S/M, any time, Lv 27-30: Finneon 40%, Tentacool 40%, Pelipper 20%
- *Fishing*
  - S/M, any time, Lv 10-30: Magikarp 79%, Wishiwashi 20%, Bruxish 1%. Only as a called helper: Gyarados
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-30: Magikarp 50%, Wishiwashi 30%, Bruxish 20%. Only as a called helper: Gyarados
- *Berry pile*
  - S/M, any time, Lv 27-30: Crabrawler 100%
**Trainers:**
- S/M: **Swimmer Sara** Alomomola 30; **Swimmer Robert** Whiscash 29, Sandygast 30
**Item checklist** (found, given and hidden):
- S/M: Apicot Berry, Aspear Berry, Big Pearl x2, Cheri Berry, Chesto Berry, Leppa Berry, Pearl x2

**Wild:**
- *Berry pile*
  - US/UM, any time, Lv 29-32: Crabrawler 100%
**Item checklist** (found, given and hidden):
- US/UM: Apicot Berry, Aspear Berry, Big Pearl x2, Cheri Berry, Chesto Berry, Comet Shard, Dive Ball, Leppa Berry, Pearl x2, Revive, Stardust
**Shop stock:**
- US/UM: Beach Point Exchange, Berry Juice 1BP, Full Heal 1BP, Max Potion 2BP, HP Up 2BP, Protein 2BP, Iron 2BP, Calcium 2BP, Zinc 2BP, Carbos 2BP, Ether 4BP, Max Revive 24BP, Rare Candy 48BP, PP Up 48BP

## Route 13
- **Fire Ash:** no. **Joins:** E Route 12, W Tapu Village, N Haina Desert by a guarded gate. **Size:** about 4x2 screens, S side open to a small cove.
- **Look:** red soil, thin palms, a green pool with reeds, a low cheap motel and a camp of trailers.
- **Motel:** four doors; vending machine (Fresh Water 400, Soda Pop 600, Lemonade 700); one room with a homesick STUFFUL (US/UM quest). **Trailers:** the northernmost one's Punk Guy gives TM12; after the League PLUMERIA, GUZMA and the old grunts live here in plain clothes.
- **Items:** Max Potion from HAU, Moon Stone by the pool, Guard Spec. in the cove; hidden Rare Candy by the motel (US/UM). The guide at the desert gate gives Adrenaline Orbs (for a Fresh Water in S/M). An old man murmurs the way through the desert: rock piles of two, one, four, three.
- **Story:** GLADION warns you never to let COSMOG near trouble; HAU, just beaten by a grunt, needs cheering. LOOKER's meeting place in the S/M beast hunt.

**Wild:**
- *Fishing*
  - S/M, any time, Lv 10-30: Magikarp 79%, Wishiwashi 20%, Bruxish 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-33: Magikarp 55%, Wishiwashi 40%, Bruxish 5%. Only as a called helper: Gyarados
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-30: Magikarp 50%, Wishiwashi 30%, Bruxish 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-38: Magikarp 40%, Bruxish 35%, Wishiwashi 25%. Only as a called helper: Gyarados
**Item checklist** (found, given and hidden):
- S/M: Adrenaline Orb, Beast Ball, Guard Spec., Max Potion, Moon Stone, TM12
- US/UM: Adrenaline Orb, Fresh Water x2, Guard Spec., Max Potion, Moon Stone, Rare Candy, TM12
**Shop stock:**
- both pairs: Motel Vending Machine, Fresh Water 400, Soda Pop 600, Lemonade 700

## Haina Desert
- **Fire Ash:** yes, 937 (50x50), plain sand: keep, then cut into rooms. **Joins:** S Route 13; far N Ruins of Abundance.
- **Size:** a maze of about six open sand rooms, each 2x2 screens, that loop back on themselves if you take a wrong side.
- **Look:** yellow dunes in ripples, wind-blown sand all the time, half-buried pillars, stacks of flat stones at each side exit.
- **The way:** at each room take the side whose stone stack is next in the order 2, 1, 4, 3. By our notes that is N, E, N, E to the side room with Psychium Z; W and S rooms hold treasures behind MUDSDALE rubble (Comet Shard, TM85); N leads to the Ruins. (Exact order of the sides: unsure; choose our own and keep the hint.)
- **Items:** Max Elixir (S/M) or Max Potion (US/UM) in the first room's E, Hyper Potion, Big Nugget (US/UM), Safety Goggles from a hiker who is there at night, Sun or Moon Stone from a man for showing SOLROCK or LUNATONE. US/UM: a hiker out of water (Fresh Water, then 10 of them from him at the motel).

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 28-31: Sandile 70%, A-Dugtrio 30%
  - US, any time, Lv 32-35: Krokorok 70%, A-Dugtrio 30%. Only as a called helper: Golett
  - UM, any time, Lv 32-35: Krokorok 70%, A-Dugtrio 30%. Only as a called helper: Baltoy
- *Rustling patch*
  - S/M, any time, Lv 28-31: Sandile 70%, A-Dugtrio 20%, Trapinch 10%
  - US, any time, Lv 32-35: Krokorok 70%, A-Dugtrio 20%, Trapinch 10%. Only as a called helper: Golett
  - UM, any time, Lv 32-35: Krokorok 70%, A-Dugtrio 20%, Trapinch 10%. Only as a called helper: Baltoy
- *Called in by weather*
  - S/M, any time, Lv 28-31: Gabite, Castform
  - US/UM, any time, Lv 28-31: Gabite, Castform
- *Seen standing there*
  - M, any time: Celesteela
**Item checklist** (found, given and hidden):
- S/M: Comet Shard, Max Elixir, Moon Stone, Psychium Z, Safety Goggles, Sun Stone, TM85
- US/UM: Big Nugget, Comet Shard, Hyper Potion, Max Potion, Moon Stone, Psychium Z, Safety Goggles, Sun Stone, TM85

## Ruins of Abundance
- **Fire Ash:** yes, 938 (25x27). **Joins:** S to Haina Desert. **Size:** 1.5x2 screens: entry, hall with blocks, altar.
- **Look:** old grey stone, red trim, sand drifting in; a wooden altar with horns at the N end.
- **Puzzle:** push the stone blocks into the holes in the floor with MACHAMP to open the way. TAPU BULU answers after the League.

**Wild (Altar):**
- *Seen standing there*
  - all four games, any time: Tapu Bulu

## Tapu Village
- **Fire Ash:** yes, 932 (50x22), 934 House, 935 PC. **Joins:** N Mount Lanakila, E Route 13, S Route 14, W Route 15. **Size:** about 3x1.5 screens.
- **Look:** a village knocked flat long ago: bare foundations, broken walls, a few houses left, the snow line showing at the N edge and a line of boulders where ice came down.
- **PC:** right counter (US/UM) sells the X items; trade HAUNTER for GRAVELER (S/M), PHANTUMP for PHANTUMP (US/UM).
- **Items:** Ultra Ball, X Attack, Super Potion (S/M). After the League VETERAN ANGUS tests anyone who has beaten 160 trainers (Choice Specs); a scientist rewards a bag of 50 TMs (Razor Claw, US/UM).
- **Story:** ACEROLA meets you and points you to her trial. US/UM: the Recon Squad say the light-eater broke this place when it last came.

**Wild:**
- *Grass/ground*
  - S, day, Lv 28-31: Pelipper 30%, Gumshoos 30%, Snorunt 20%, A-Vulpix 10%, Absol 10%
  - M, day, Lv 28-31: Pelipper 30%, Gumshoos 30%, Snorunt 20%, A-Sandshrew 10%, Absol 10%
  - S, night, Lv 28-31: Pelipper 30%, A-Raticate 30%, Snorunt 20%, A-Vulpix 10%, Absol 10%
  - M, night, Lv 28-31: Pelipper 30%, A-Raticate 30%, Snorunt 20%, A-Sandshrew 10%, Absol 10%
  - US, day, Lv 30-33: Pelipper 30%, Gumshoos 30%, Snorunt 20%, A-Vulpix 10%, Absol 10%
  - UM, day, Lv 30-33: Pelipper 30%, Gumshoos 30%, Snorunt 20%, A-Sandshrew 10%, Absol 10%
  - US, night, Lv 30-33: Pelipper 30%, A-Raticate 30%, Snorunt 20%, A-Vulpix 10%, Absol 10%
  - UM, night, Lv 30-33: Pelipper 30%, A-Raticate 30%, Snorunt 20%, A-Sandshrew 10%, Absol 10%
- *Called in by weather*
  - S/M, any time, Lv 28-31: Vanillite, Castform
  - US/UM, any time, Lv 28-31: Vanillite, Castform
- *Island Scan*
  - S/M, any time: Swinub (Monday, Lv 31)
  - US/UM, any time: Swinub (Monday, Lv 33)
**Trainers:**
- US/UM: **Veteran Angus** Shelgon 36, Sliggoo 36, Gabite 36
**Item checklist** (found, given and hidden):
- S/M: Super Potion, Ultra Ball, X Attack
- US/UM: Choice Specs, Razor Claw
**Shop stock:**
- S/M: PokéMart, **standard Mart list**
- US/UM: PokéMart Left, **standard Mart list**, PokéMart Right, X Speed 1000, X Attack 1000, X Defense 2000, Guard Spec. 1500, Dire Hit 1000, X Accuracy 1000, X Sp. Atk 1000, X Sp. Def 2000

## Route 14
- **Fire Ash:** yes, 933 (50x25). **Joins:** N Tapu Village; S end the old Megamart. **Size:** about 3x1.5 screens.
- **Look:** dark grey sand under a heavy sky, sunk walls in the shallows, a cracked car road climbing to the ruined shop behind a fence.
- **Items:** TM30 on a stone platform, Max Potion on the broken road, Max Revive in the E (US/UM), hidden Pearl and Big Pearl. A FRILLISH holds a swimmer: help, Destiny Knot. A lone SANDYGAST wants to go home to the other beach: Stardust. After the League a reporter asks to see TAPU BULU: Grassy Seed.

**Wild:**
- *Fishing*
  - S/M, any time, Lv 10-31: Magikarp 79%, Wishiwashi 20%, Bruxish 1%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-34: Magikarp 55%, Wishiwashi 40%, Bruxish 5%. Only as a called helper: Gyarados
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-31: Magikarp 50%, Wishiwashi 30%, Bruxish 20%. Only as a called helper: Gyarados
  - US/UM, any time, Lv 10-39: Magikarp 40%, Bruxish 35%, Wishiwashi 25%. Only as a called helper: Gyarados
- *Surfing*
  - S/M, any time, Lv 28-31: Finneon 40%, Tentacool 40%, Pelipper 20%
  - US/UM, any time, Lv 30-33: Finneon 30%, Tentacruel 30%, Pelipper 20%, Frillish 20%
- *Seen standing there*
  - US/UM, any time: Frillish 34
**Trainers:**
- S/M: **Swimmer Keoni** Pyukumuku 31; **Fisherman Hisato** Feebas 30, Gyarados 31; **Collector Kawika** Togedemaru 30, Gabite 31
- US/UM: **Veteran Brone** Whiscash 36, Honchkrow 36; **Swimmer Keoni** Pyukumuku 34; **Fisherman Hisato** Feebas 34, Gyarados 34; **Collector Kawika** Larvitar 34
**Item checklist** (found, given and hidden):
- S/M: Big Pearl, Dusk Ball, Ghostium Z, Max Potion, Pearl, TM30
- US/UM: Big Pearl, Destiny Knot, Dusk Ball, Ghostium Z, Grassy Seed, Max Potion, Max Revive, Pearl, TM30

## Thrifty Megamart, abandoned (ACEROLA's trial)
- **Fire Ash:** yes, 936 (30x28). **Joins:** its door is on Route 14. **Size:** 2x2 screens of shop floor and a back room of a single screen.
- **Look:** a dark supermarket: fallen shelves, torn posters, trolleys, a stopped belt at the tills, dolls that float.
- After the League, coming back at night (after NANU in US/UM) lets you fight the MIMIKYU again; the Mimikium Z for it is recorded in US/UM only. KAGETORA of the Eevee quest is met at the working Megamart on Akala, not here.

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 29-32: Golbat 40%, Haunter 40%, Klefki 15%, Mimikyu 5%. Only as a called helper: Gengar
  - US/UM, any time, Lv 31-34: Shuppet 30%, Haunter 30%, Golbat 20%, Klefki 15%, Mimikyu 5%. Only as a called helper: Gengar

**Item checklist** (found, given and hidden):
- US/UM: Mimikium Z

## Route 15
- **Fire Ash:** no. **Joins:** E Tapu Village, N shore Aether House, N Route 16. **Size:** about 5x3 screens of sea with five or six sandy islets.
- **Look:** bright shallow blue, white sand, low green islets, rocks that only a fast swimmer can break.
- **People:** a gambler in a kimono (GRIMSLEY) on the first beach tosses a coin; say neither side, and he lends SHARPEDO to the Ride Pager.
- **Items:** TM93 (S/M) or TM62 (US/UM) on the surf-hut islet, Dive Ball, Hyper Potion, Normal Gem, Stardust; hidden Pearl. KATRINA fights after all the others: PP Max.
- **Story:** after Aether House is robbed, a grunt here tells you to come to Po Town alone. US/UM later: GUZMA stands on the shore during MINA's trial (Grip Claw).

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 30-33: Pelipper 50%, Gumshoos 30%, Slowpoke 20%
  - S/M, night, Lv 30-33: Pelipper 50%, A-Raticate 30%, Slowpoke 20%
  - US/UM, day, Lv 30-33: Pelipper 50%, Gumshoos 30%, Slowpoke 20%
  - US/UM, night, Lv 30-33: Pelipper 50%, A-Raticate 30%, Slowpoke 20%
- *Fishing*
  - S/M, any time, Lv 10-33: Magikarp 79%, Wishiwashi 20%, Bruxish 1%. Only as a called helper: Gyarados
  - US/UM, day, Lv 10-35: Magikarp 50%, Wishiwashi 40%, Clamperl 5%, Bruxish 5%. Only as a called helper: Gyarados, Gorebyss
  - US/UM, night, Lv 10-35: Magikarp 50%, Wishiwashi 40%, Clamperl 5%, Bruxish 5%. Only as a called helper: Gyarados, Huntail
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-33: Magikarp 50%, Wishiwashi 30%, Bruxish 20%. Only as a called helper: Gyarados
  - US/UM, day, Lv 10-40: Clamperl 35%, Bruxish 35%, Magikarp 20%, Wishiwashi 10%. Only as a called helper: Gorebyss, Gyarados
  - US/UM, night, Lv 10-40: Clamperl 35%, Bruxish 35%, Magikarp 20%, Wishiwashi 10%. Only as a called helper: Huntail, Gyarados
- *Surfing*
  - S/M, any time, Lv 30-33: Finneon 40%, Tentacool 40%, Pelipper 20%
  - US/UM, any time, Lv 32-35: Finneon 40%, Tentacruel 40%, Pelipper 20%. Only as a called helper: Lumineon
- *Seen standing there*
  - UM, any time: Sandygast 30
**Trainers:**
- S/M: **Ace Trainer Yuki** A-Sandshrew 32, A-Marowak 33; **Team Skull Grunt** Drowzee 33; **Team Skull Admin Plumeria** Golbat 34, Salazzle 35; **Swimmer Jared** Tentacruel 33; **Ace Trainer Karla** A-Vulpix 34, Haunter 34, Wigglytuff 35; **Swimmer Yumi** Slowbro 33; **Swimmer Jake** Golduck 33; **Swimmer Alexandria** Luvdisc 33, Corsola 33, Alomomola 33; **Trial Guide Katrina** Klefki 34, Skarmory 34 (holds Steelium Z)
- US/UM: **Team Skull Grunt** Drowzee 33; **Team Skull Admin Plumeria** Golbat 37, Salazzle 38; **Ace Trainer Yuki** Gible 34, A-Marowak 35; **Surfer Jennis** Mantine 36; **Swimmer Jared** Tentacruel 35; **Swimmer Jake** Frillish 35; **Swimmer Yumi** Frillish 35; **Swimmer Alexandria** Bruxish 36; **Ace Trainer Karla** A-Sandshrew 36, Haunter 36, Wigglytuff 37; **Swimmer Kyra** Seaking 35, Lumineon 35
**Item checklist** (found, given and hidden):
- S/M: Dive Ball, Hyper Potion, Luxury Ball, Normal Gem, PP Max, Pearl, Stardust, TM93
- US/UM: Dive Ball, Grip Claw, Luxury Ball, TM62

## Aether House
- **Fire Ash:** no. **Joins:** S Route 15, N Route 16. **Size:** hall 1.5x1, two bedrooms, a kitchen: small.
- **Look:** a white one-storey children's home with teal trim on a grassy point; toys, drawings, low tables.
- **People:** ACEROLA, two children and their YUNGOOS (or A-RATTATA in the Moon side: unsure). HUNTER has an ELEKID and wants a fight.
- **Items:** Rare Candy; PP Up for tidying up after the League; a PORYGON Lv 30 and an Up-Grade in ACEROLA's room (S/M after the League, US/UM after the RAINBOW ROCKET story).
- **Story:** PLUMERIA comes for revenge; meanwhile grunts take the YUNGOOS; the back room stays locked until you bring it home [ours]; after Shady House LILLIE has been taken too, GLADION is furious and fights you, then NANU walks you to Malie.

**Wild:**
- *Special*
  - both pairs, any time: Porygon 30 (a gift: S/M after the League, US/UM after TEAM RAINBOW ROCKET)
**Trainers:**
- S/M: **Preschooler Hunter** Elekid 30; **Team Skull Gladion** Golbat 37, Sneasel 37, Type: Null 38
- US/UM: **Preschooler Hunter** Elekid 32; **Team Skull Gladion** Golbat 42, Zoroark 42, Type: Null 43; **Island Kahuna Nanu** Sableye 52, Absol 52, A-Persian 53 (holds Darkinium Z)
**Item checklist** (found, given and hidden):
- S/M: Rare Candy, Upgrade
- US/UM: PP Up, Purple Petal, Rare Candy, Upgrade

## Route 16
- **Fire Ash:** no. **Joins:** S Route 15 / Aether House (held by grunts until PLUMERIA is beaten), N Ula'ula Meadow. **Size:** about 2x2 screens.
- **Look:** green slope by the sea, a stair of planks, a PC, one Aether trailer with wires round it.
- **PC:** the café worker is being bothered by a grunt (US/UM; Moomoo Milk). **Trailer:** the machine that puts ZYGARDE together (S/M); SINA and DEXIO (US/UM: DEXIO fights, then gives a 10% ZYGARDE and the Cube).
- **Items:** PP Up in the E, TM81 behind the trailer, berry tree W of the PC. A fisherman is locked in a staring match with a STARMIE: a POKéMON with Tickle ends it (Comet Shard). (One source has him on the northernmost beach of Route 15: unsure.)

**Wild:**
- *Berry pile*
  - S/M, any time, Lv 30-33: Crabrawler 100%
  - US/UM, any time, Lv 32-35: Crabrawler 100%
- *Grass/ground*
  - S/M, day, Lv 30-33: Pelipper 50%, Gumshoos 30%, Slowpoke 20%
  - S/M, night, Lv 30-33: Pelipper 50%, A-Raticate 30%, Slowpoke 20%
  - US/UM, day, Lv 32-35: Pelipper 30%, Scraggy 30%, Slowpoke 20%, Gumshoos 20%
  - US/UM, night, Lv 32-35: Pelipper 30%, Scraggy 30%, Slowpoke 20%, A-Raticate 20%
- *Surfing*
  - US/UM, any time, Lv 32-35: Finneon 40%, Tentacruel 40%, Pelipper 20%. Only as a called helper: Lumineon
- *Island Scan*
  - S/M, any time: Duosion (Tuesday, Lv 33)
  - US/UM, any time: Prinplup (Tuesday, Lv 35)
**Trainers:**
- S/M: **Scientist Reid** Charjabug 32, A-Muk 33
- US/UM: **Scientist Reid** Charjabug 35, A-Muk 35; **Preschooler Kindra** Mimikyu 34; **Pokémon Trainer Dexio** Espeon 63, A-Raichu 63, Slowking 63, Metagross 63, Alakazam 63; **Team Skull Grunt** Trubbish 35
**Item checklist** (found, given and hidden):
- S/M: Aspear Berry, Lum Berry, Oran Berry, PP Up, Pecha Berry, Persim Berry, Sitrus Berry, TM81
- US/UM: Aspear Berry, Comet Shard, Lum Berry, Moomoo Milk, Normal Gem, Oran Berry, PP Up, Pearl, Pecha Berry, Persim Berry, Sitrus Berry, TM81, Zygarde Cube
**Shop stock:**
- S/M: PokéMart, **standard Mart list**
- US/UM: Poké Mart, **standard Mart list**

## Ula'ula Meadow
- **Fire Ash:** no. **Joins:** S Route 16, N Route 17, E the lake. **Size:** about 3x2 screens.
- **Look:** a sea of deep red flowers with wooden boardwalks at two heights; you fight whatever hides in the flowers.
- **Items:** Red Nectar (turns ORICORIO to Baile), Repeat Ball, X Sp. Def, Adrenaline Orb. DEAN fights after all the others: Flame Orb. ACTOR MEREDITH; FABA with two workers is met here in US/UM.

**Wild:**
- *Grass/ground*
  - S, day, Lv 31-34: Cottonee 30%, Ribombee 30%, Ledian 20%, Oricorio 20%
  - M, day, Lv 31-34: Petilil 30%, Ribombee 30%, Ledian 20%, Oricorio 20%
  - S, night, Lv 31-34: Cottonee 30%, Ribombee 30%, Ariados 20%, Oricorio 20%
  - M, night, Lv 31-34: Petilil 30%, Ribombee 30%, Ariados 20%, Oricorio 20%
  - US, day, Lv 33-36: Ledian 20%, Oricorio 20%, Floette 20%, Cottonee 20%, Ribombee 20%. Only as a called helper: Floette (w), Floette (o)
  - UM, day, Lv 33-36: Ledian 20%, Oricorio 20%, Floette 20%, Petilil 20%, Ribombee 20%. Only as a called helper: Floette (w), Floette (o)
  - US, night, Lv 33-36: Ariados 20%, Oricorio 20%, Floette 20%, Cottonee 20%, Ribombee 20%. Only as a called helper: Floette (w), Floette (o)
  - UM, night, Lv 33-36: Ariados 20%, Oricorio 20%, Floette 20%, Petilil 20%, Ribombee 20%. Only as a called helper: Floette (w), Floette (o)
- *Island Scan*
  - S/M, any time: Roselia (Wednesday, Lv 34)
  - US/UM, any time: Grotle (Wednesday, Lv 36)
**Trainers:**
- S/M: **Dancer Mireille** Oricorio 34; **Lass Rylee** Sneasel 33, Komala 34; **Office Worker Michelle** Torkoal 33, Seaking 33, Leafeon 34; **Golfer Dean** Hariyama 34, Alakazam 34 (holds Flame Orb)
- US/UM: **Office Worker Michelle** Torkoal 36, Whimsicott 36; **Dancer Mireille** Floette 36; **Lass Rylee** Sneasel 35, Komala 35; **Golfer Dean** Hariyama 39, Alakazam 39 (holds Flame Orb); **Actor Meredith** Oricorio 36
**Item checklist** (found, given and hidden):
- both pairs: Adrenaline Orb, Flame Orb, Red Nectar, Repeat Ball, X Sp. Def

## Lake of the Moone / Lake of the Sunne
- **Fire Ash:** no. **Joins:** W to Ula'ula Meadow. **Size:** a ring lake about 3x3 screens with a stone temple in the middle; inside two rooms (1x1 each) and an open pedestal at the top (1.5x1).
- **Look:** still dark water, pale stairs, moon and sun carvings, two beast statues either side of the stair.
- **Items:** TM03 in the NE of the first room. A tablet tells of the beast that ate light.
- Nothing happens here at first; later, coming from the other world with SOLGALEO or LUNALA, a newborn COSMOG Lv 5 waits on the pedestal.

**Item checklist (Room 1)** (found, given and hidden):
- both pairs: TM03
**Wild (Pedestal):**
- *Seen standing there*
  - M, any time: Cosmog 5
**Item checklist (Pedestal)** (found, given and hidden):
- US/UM: Solganium Z

**Item checklist (Room 1)** (found, given and hidden):
- US/UM: TM03
**Wild (Pedestal):**
- *Seen standing there*
  - S, any time: Cosmog 5
**Item checklist (Pedestal)** (found, given and hidden):
- US/UM: Lunalium Z

## Route 17
- **Fire Ash:** no. **Joins:** S Ula'ula Meadow, N the wall of Po Town. **Size:** about 3x3 screens.
- **Look:** always raining; dark cobbles, wet cliffs with one-way ledges on the E, a stream; a small police box by the entry.
- **Police box:** NANU's home: one room, a sofa, a dozen MEOWTH.
- **Items:** Lemonade, Full Heal, TM84 (S/M) or TM80 (US/UM), Nest Ball (US/UM), Dire Hit in a lamp, hidden X Attack; berry tree past the gate.
- **Story:** grunts everywhere; a pair guards the door in the wall. NANU lets you in, sure you will not be stopped.

**Wild:**
- *Grass/ground*
  - S/M, day [patch 1], Lv 31-34: Fearow 30%, Gumshoos 30%, Ledian 20%, Pancham 20%. Only as a called helper: Pangoro
  - S/M, night [patch 1], Lv 31-34: Fearow 30%, A-Raticate 30%, Ariados 20%, Pancham 20%. Only as a called helper: Pangoro
  - S/M, day [patch 2], Lv 31-34: Fearow 30%, Gumshoos 30%, A-Graveler 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
  - S/M, night [patch 2], Lv 31-34: Fearow 30%, A-Raticate 30%, A-Graveler 20%, Skarmory 10%, Pancham 10%. Only as a called helper: Pangoro
  - US/UM, day [patch 1], Lv 33-36: Scraggy 40%, Ledian 20%, Fearow 20%, Gumshoos 20%
  - US/UM, night [patch 1], Lv 33-36: Scraggy 40%, Ariados 20%, Fearow 20%, A-Raticate 20%
  - US/UM, day [patch 2], Lv 33-36: A-Graveler 20%, Scraggy 20%, Fearow 20%, Gumshoos 20%, Skarmory 15%, Bisharp 5%. Only as a called helper: Pawniard
  - US/UM, night [patch 2], Lv 33-36: A-Graveler 20%, Scraggy 20%, Fearow 20%, A-Raticate 20%, Skarmory 15%, Bisharp 5%. Only as a called helper: Pawniard
- *Berry pile*
  - S/M, any time [patch 2], Lv 31-34: Crabrawler 100%
  - US/UM, any time [patch 1], Lv 33-36: Crabrawler 100%
- *Called in by weather*
  - S/M, any time [patch 2], Lv 31-34: Goomy, Castform
  - US/UM, any time [patch 2], Lv 31-34: Goomy, Castform
- *Seen standing there*
  - S, any time [patch 2]: Kartana
**Trainers:**
- S/M: **Team Skull Grunt** Golbat 34 *or* Mareanie 33, Fomantis 34 *or* Salandit 33 *or* A-Rattata 33, A-Raticate 34 *or* Haunter 34 *or* Drowzee 34
- US/UM: **Team Skull Grunt** Mareanie 36, A-Grimer 36 *or* A-Rattata 36, Haunter 36 *or* Golbat 37 *or* Pawniard 36 *or* Scraggy 36
**Item checklist** (found, given and hidden):
- S/M: Dire Hit, Full Heal, Ganlon Berry, Lemonade, Leppa Berry, Lum Berry, Pecha Berry, Rawst Berry, Sitrus Berry, TM84, X Attack
- US/UM: Dire Hit, Full Heal, Ganlon Berry, Lemonade, Leppa Berry, Lum Berry, Nest Ball, Pecha Berry, Rawst Berry, Sitrus Berry, TM80, X Attack

## Po Town
- **Fire Ash:** no. **Joins:** S Route 17, N Shady House. **Size:** about 3 wide by 4 tall inside a high white wall.
- **Look:** a rich, once-pretty estate gone bad: rain, spray paint on every wall, broken street lamps, barricades of junk across the only road, clipped hedges with holes, a drained swimming pool W of the mansion.
- **Path:** the main road N is barred in three places; go round each bar through a hole in a hedge, a garden or a wrecked house. First the W side, then the E, then the steps to the mansion (our simplification of the zigzag: unsure).
- **PC:** wrecked and dark; two grunts behind the desk heal your party for 10. After the League they sell Skull clothes.
- **Items:** Max Repel in the SE, Rare Candy (S/M) or Full Restore (US/UM) in the E garden, Smoke Ball behind the yellow truck, Ice Stone by the pool, a Full Restore for telling a wavering grunt to stay with the team. After the League an office worker, ROYCE, gives a Big Nugget each day (US/UM; one page has him ask 5000 for it: unsure).

**Trainers:**
- S/M: **Team Skull Grunt** Spinarak 34 *or* A-Grimer 34 *or* A-Raticate 35 *or* Golbat 35 *or* Fomantis 34, Salandit 34 *or* Wimpod 35
- US/UM: **Team Skull Grunt** Spinarak 36 *or* Trubbish 36 *or* Drowzee 37 *or* A-Raticate 37 *or* Golbat 37 *or* Ekans 37, Salandit 37 *or* Fomantis 37, Mareanie 37; **Office Worker Royce** Elgyem 40, Metang 40; **Team Skull Grunt** Scraggy 40
**Item checklist** (found, given and hidden):
- S/M: Ice Stone, Max Repel, Rare Candy, Smoke Ball
- US/UM: Big Nugget, Full Restore x2, Ice Stone, Max Repel, Rare Candy, Smoke Ball

## Shady House (GUZMA's base)
- **Fire Ash:** no. **Joins:** S Po Town. **Size:** 1F hall 2x1.5 with a broken double stair, four side rooms; 2F corridor 2x0.5, three rooms, a balcony; GUZMA's room 1.5x1.
- **Look:** a wrecked mansion: torn red carpet, tipped chandelier, bottles, cans, spray paint, TV sets piled up.
- **Password:** a grunt upstairs bars the balcony. Three notes give his three answers: the kitchen (1F) names GUZMA's drink (Tapu Cocoa), the 1F NW room his favourite move (S/M Beat Up, US/UM Poison Jab), the 2F SW room his favourite POKéMON (S/M GOLISOPOD, US/UM BOUNSWEET). When he then asks if you are ready, the right answer is **No**.
- **Rooms and items:** 1F beds (Max Revive), 1F bar/kitchen (Heal Powder), 2F beds (TM36), 2F monitors (Iron), balcony (Escape Rope), GUZMA's room: a throne of junk and a chest with Buginium Z.
- **Story:** beat GUZMA and get the stolen YUNGOOS back; meanwhile LILLIE has been taken by Aether.

**Trainers (1F):**
- S/M: **Team Skull Grunt** Mareanie 35 *or* Zubat 34, Gastly 34, Salandit 35
- US/UM: **Team Skull Grunt** Drowzee 38 *or* Salandit 38, Fomantis 38
**Item checklist (1F Room 1)** (found, given and hidden):
- S/M: Max Revive
**Item checklist (1F Room 2)** (found, given and hidden):
- US/UM: Max Revive
**Trainers (1F Room 3):**
- S/M: **Team Skull Grunt** Haunter 35
- US/UM: **Team Skull Grunt** Trubbish 38, Houndour 38
**Item checklist (1F Room 4)** (found, given and hidden):
- both pairs: Heal Powder
**Trainers (2F):**
- S/M: **Team Skull Grunt** Wimpod 34, Drowzee 35
- US/UM: **Team Skull Grunt** Scraggy 38
**Item checklist (2F Room 1)** (found, given and hidden):
- both pairs: TM36
**Trainers (2F Room 2):**
- S/M: **Team Skull Grunt** A-Rattata 35 *or* A-Raticate 35
- US/UM: **Team Skull Grunt** A-Rattata 38 *or* A-Raticate 38
**Trainers (2F Room 3):**
- S/M: **Team Skull Grunt** Fomantis 35
- US/UM: **Team Skull Grunt** Haunter 38, A-Grimer 38
**Item checklist (2F Room 3)** (found, given and hidden):
- both pairs: Iron
**Trainers (Balcony):**
- S/M: **Team Skull Grunt** Golbat 35
- US/UM: **Team Skull Grunt** Spinarak 38, Pawniard 38, Golbat 38
**Item checklist (Balcony)** (found, given and hidden):
- both pairs: Escape Rope
**Trainers (Guzma's Room):**
- S/M: **Team Skull Boss Guzma** Golisopod 37, Ariados 36
- US/UM: **Team Skull Boss Guzma** Golisopod 41, Masquerain 41, Pinsir 41
**Item checklist (Guzma's Room)** (found, given and hidden):
- both pairs: Buginium Z

## Mount Lanakila
- **Fire Ash:** yes, 924 outside (51x90) and 939 cave (80x65). Big enough; needs the League plaza, the lift and the crater.
- **Joins:** S Tapu Village by a lift; top: Pokemon League. **Size:** foot 1.5x1; mountainside 3x2; cave 5x4; mid-point 2x1; high mountainside 2x2; plaza 2x1.5. US/UM add a W cave room (1.5x1), an outer ledge and a crater (1x1).
- **Look:** brown rock turning to snow halfway up; blue ice pillars, wind, a crane lift; a white plaza with a flag-lined stair.
- **Way:** lift, mountainside, cave (ice, MUDSDALE and TAUROS rocks), mid-point (a small open shelf), high mountainside, plaza. PC at the top beside the League door with the Move Reminder (a Heart Scale each).
- **Items:** TM13, Icium Z (pedestal in the cave), Full Restore, Max Revive, Max Elixir, TM84 (US/UM) and others in the checklist; hidden PP Max in the W. An icy rock in the cave turns EEVEE into GLACEON; CRABRAWLER evolves here.
- **Story:** GLADION at the lift (a fight); HAU at the plaza (S/M). US/UM: on the way up, before the League, NECROZMA lies in the crater, Lv 65, and must be met to go on (see "Legendaries"); COLRESS then gives the N-Solarizer and N-Lunarizer. ARISTO, for those who have beaten every trainer in Alola: Life Orb.

**Wild (Main Area):**
- *Grass/ground*
  - US, day, Lv 30-33: Snorunt 30%, A-Vulpix 30%, Absol 20%, Gumshoos 20%
  - UM, day, Lv 30-33: Snorunt 30%, A-Sandshrew 30%, Absol 20%, Gumshoos 20%
  - US, night, Lv 30-33: Snorunt 30%, A-Vulpix 30%, Absol 20%, A-Raticate 20%
  - UM, night, Lv 30-33: Snorunt 30%, A-Sandshrew 30%, Absol 20%, A-Raticate 20%
**Trainers (Main Area):**
- S/M: **Pokémon Trainer Gladion** Crobat 52, Weavile 52, Lucario 52, Silvally 53 (holds Steelium Z, Fire Memory) *or* Crobat 52, Weavile 52, Lucario 52, Silvally 53 (holds Steelium Z, Water Memory) *or* Crobat 52, Weavile 52, Lucario 52, Silvally 53 (holds Steelium Z, Grass Memory)
- US/UM: **Pokémon Trainer Gladion** Crobat 53, Zoroark 53, Silvally 55, Lucario 53 (holds Darkinium Z, Fire Memory) *or* Crobat 53, Zoroark 53, Silvally 55, Lucario 55 (holds Darkinium Z, Water Memory) *or* Crobat 53, Zoroark 53, Silvally 55, Lucario 53 (holds Darkinium Z, Grass Memory)
**Item checklist (Main Area)** (found, given and hidden):
- S/M: Max Elixir
- US/UM: PP Max
**Wild (Mountainside):** (Serebii prints 45-48 for some of Sun's rows here, in the cave and at the mid-point; PokémonDB has 42-45 throughout, as in Moon, and that is what stands below)
- *Grass/ground*
  - S, any time [patch 1], Lv 42-45: Snorunt 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - M, any time [patch 1, 2], Lv 42-45: Snorunt 30%, A-Sandshrew 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - S, any time [patch 2], Lv 42-45: Snorunt 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - US, any time [patch 3], Lv 47-50: Glalie 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%
  - UM, any time [patch 3], Lv 47-50: Glalie 30%, A-Sandshrew 30%, Sneasel 20%, Absol 20%
- *Called in by weather*
  - S/M, any time [patch 2], Lv 42-45: Vanillish, Castform
  - US/UM, any time [patch 4], Lv 47-50: Vanilluxe, Vanillish, Castform
**Trainers (Mountainside):**
- US/UM: **Hiker Anuhea** Gigalith 51
**Item checklist (Mountainside)** (found, given and hidden):
- S/M: Escape Rope
- US/UM: Escape Rope, PP Max, TM84
**Wild (West Room):**
- *Grass/ground*
  - US, any time, Lv 47-50: Glalie 30%, Golbat 30%, Sneasel 20%, Absol 20%
  - UM, any time, Lv 47-50: Glalie 30%, Golbat 30%, Sneasel 20%, Drampa 10%, Absol 10%
**Trainers (West Room):**
- US/UM: **Ace Trainer Seth** Scyther 51, Malamar 52; **Ace Trainer Kailee** Shiinotic 51, Clefable 52; **Veteran Alonsa** Lickitung 52, Goodra 52; **Worker Ovid** Relicanth 50
**Item checklist (West Room)** (found, given and hidden):
- US/UM: Max Elixir, Max Revive, Rare Candy
**Wild (Outside):**
- *Grass/ground*
  - US, any time, Lv 47-50: Glalie 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%
  - UM, any time, Lv 47-50: Glalie 30%, A-Sandshrew 30%, Sneasel 20%, Absol 20%
**Trainers (Outside):**
- US/UM: **Black Belt Allon** Mienfoo 51, Machamp 51; **Black Belt Eimar** Bewear 51; **Black Belt Craig** Crabominable 51; **Black Belt Jason** Hawlucha 51, Pangoro 51
**Item checklist (Outside)** (found, given and hidden):
- US/UM: Full Restore
**Wild (Crater):**
- *Seen standing there*
  - US/UM, any time: Necrozma 65
**Item checklist (Crater)** (found, given and hidden):
- US/UM: N-Lunarizer, N-Solarizer, Ultranecrozium Z, X Sp. Def
**Wild (Cave):**
- *Grass/ground*
  - S, any time, Lv 42-45: Snorunt 30%, Golbat 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - M, any time, Lv 42-45: Snorunt 30%, Golbat 30%, Sneasel 20%, Drampa 10%, Absol 10%. Only as a called helper: Glalie
  - US, any time, Lv 48-51: Glalie 30%, Golbat 30%, Sneasel 20%, Absol 20%
  - UM, any time, Lv 48-51: Glalie 30%, Golbat 30%, Sneasel 20%, Drampa 10%, Absol 10%
**Trainers (Cave):**
- US/UM: **Collector Minty** Florges 51; **Veteran Ella** Pyroar 53, Claydol 53, Milotic 53; **Backpacker Peren** Emolga 51; **Ace Trainer Jada** Vanilluxe 52, Mismagius 53; **Ace Trainer Kaimana** Vikavolt 52, Forretress 53; **Veteran Breon** Glalie 53, Bisharp 53, Tyranitar 53
**Item checklist (Cave)** (found, given and hidden):
- both pairs: Full Restore, Icium Z, TM13
**Wild (Mid-Point):**
- *Grass/ground*
  - S, any time, Lv 42-45: Snorunt 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - M, any time, Lv 42-45: Snorunt 30%, A-Sandshrew 30%, Sneasel 20%, Absol 20%. Only as a called helper: Glalie
  - US, any time, Lv 48-51: Glalie 30%, A-Vulpix 30%, Sneasel 20%, Absol 20%
  - UM, any time, Lv 48-51: Glalie 30%, A-Sandshrew 30%, Sneasel 20%, Absol 20%
- *Called in by weather*
  - S/M, any time, Lv 42-45: Vanillish, Castform
  - US/UM, any time, Lv 47-50: Vanilluxe, Vanillish, Castform
**Item checklist (Mid-Point)** (found, given and hidden):
- both pairs: Max Revive
**Trainers (High Mountainside):**
- S/M: **Pokémon Trainer Hau** A-Raichu 53, Flareon 53, Komala 53, Primarina 54 (holds Waterium Z) *or* A-Raichu 53, Vaporeon 53, Komala 53, Decidueye 54 (holds Grassium Z) *or* A-Raichu 53, Leafeon 53, Komala 53, Incineroar 54 (holds Firium Z)
- US/UM: **Veteran Aristo** Carbink 65, Torkoal 65, Pelipper 65, A-Ninetales 65, Gigalith 65 (holds Light Clay, Heat Rock, Damp Rock, Icy Rock, Smooth Rock)
**Item checklist (High Mountainside)** (found, given and hidden):
- S/M: Max Revive, PP Max
- US/UM: Life Orb, PP Max, Sweet Heart

## Pokemon League of Alola
- **Joins:** S Mount Lanakila, across the plaza on the top.
- **Fire Ash:** none of the real one. 957-963 (Manalo Stadium 65x40, League 40x20 and rooms) follow the cartoon: usable only as spare parts.
- **Size:** entry hall 1.5x1.5; a round hub with four doors and a warp in the middle, 1.5x1.5; four halls 1x1.5 each; throne room 1.5x2.
- **Look:** new white and blue halls of glass and steel on the snow peak. Rooms by master: fighting, a wooden ring on a rocky stand; rock, pink crystal; ghost, a deep violet hall; flying, a wind-blown platform high up; steel (US/UM), cogs and polished plates. (Room dressing is partly our own reading: unsure.) The champion's room: five
  bright lanes that rise to a round dais with a throne, yellow sky behind.
- **Rule:** any order of the four, no leaving, heal only from your bag; then the champion's room.
- Teams below in story order: first challenge, rematch, title defences (see "The League" for how they come round).

**Trainers (League):**
- S/M: **Elite Four Hala** Hariyama 54, Primeape 54, Bewear 54, Poliwrath 54, Crabominable 55 (holds Fightinium Z); **Elite Four Olivia** Relicanth 54, Carbink 54, A-Golem 54, Probopass 54, Lycanroc 55 (holds Rockium Z); **Elite Four Acerola** Sableye 54, Drifblim 54, Dhelmise 54, Froslass 54, Palossand 55 (holds Ghostium Z); **Elite Four Kahili** Skarmory 54, Crobat 54, Oricorio 54, Mandibuzz 54, Toucannon 55 (holds Flyinium Z); **Pokémon Professor Kukui** Lycanroc 57, A-Ninetales 56, Braviary 56, Magnezone 56, Snorlax 56, Incineroar 58 (holds Firium Z) *or* Lycanroc 57, A-Ninetales 56, Braviary 56, Magnezone 56, Snorlax 56, Primarina 58 (holds Waterium Z) *or* Lycanroc 57, A-Ninetales 56, Braviary 56, Magnezone 56, Snorlax 56, Decidueye 58 (holds Grassium Z); **Elite Four Hala** Hariyama 63, Primeape 63, Bewear 63, Poliwrath 63, Crabominable 63 (holds Fightinium Z); **Elite Four Olivia** Relicanth 63, Carbink 63, A-Golem 63, Probopass 63, Lycanroc 63 (holds Rockium Z); **Elite Four Acerola** Sableye 63, Drifblim 63, Dhelmise 63, Froslass 63, Palossand 63 (holds Ghostium Z); **Elite Four Kahili** Skarmory 63, Crobat 63, Oricorio 63, Mandibuzz 63, Toucannon 63 (holds Flyinium Z); **Pokémon Trainer Hau** A-Raichu 63, Flareon 63, Komala 63, Crabominable 63, Primarina 63 (holds Waterium Z) *or* A-Raichu 63, Vaporeon 63, Komala 63, Crabominable 63, Decidueye 63 (holds Grassium Z) *or* A-Raichu 63, Leafeon 63, Komala 63, Crabominable 63, Incineroar 63 (holds Firium Z); **Captain Sophocles** Togedemaru 61, Magnezone 61, Electivire 61, Vikavolt 61, A-Golem 61; **Pokémon Trainer Ryuki** Garchomp 61, Drampa 61, Turtonator 61, Dragonite 61, Kommo-o 61; **Pokémon Trainer Gladion** Crobat 63, Weavile 63, Porygon-Z 63, Lucario 63, Silvally 63 (holds Steelium Z, Fire Memory) *or* Crobat 63, Weavile 63, Porygon-Z 63, Lucario 63, Silvally 63 (holds Steelium Z, Water Memory) *or* Crobat 63, Weavile 63, Porygon-Z 63, Lucario 63, Silvally 63 (holds Steelium Z, Grass Memory); **Pokémon Trainer Molayne** Skarmory 61, A-Sandslash 61, Magnezone 61, Metagross 61, A-Dugtrio 61; **Pokémon Trainer Plumeria** Gengar 61, A-Muk 61, Crobat 61, Toxapex 61, Salazzle 61 (holds Poisonium Z); **Island Kahuna Hapu** A-Dugtrio 63, Gastrodon 63, Krookodile 63, Flygon 63, Mudsdale 63 (holds Groundium Z); **Youngster Tristan** Emolga 59, Sharpedo 59, A-Exeggutor 59, Magmortar 59, Tauros 59 (holds Normalium Z); **Aether Foundation Faba** Slowbro 61, Bruxish 61, A-Raichu 61, Alakazam 61, Hypno 61; **Pokémon Professor Kukui** Lycanroc 65, A-Ninetales 65, Braviary 65, Magnezone 65, Snorlax 65, Incineroar 65 (holds Firium Z) *or* Lycanroc 65, A-Ninetales 65, Braviary 65, Magnezone 65, Snorlax 65, Primarina 65 (holds Waterium Z) *or* Lycanroc 65, A-Ninetales 65, Braviary 65, Magnezone 65, Snorlax 65, Decidueye 65 (holds Grassium Z)
- US/UM: **Elite Four Molayne** Klefki 56, Bisharp 56, Magnezone 56, Metagross 56, A-Dugtrio 57 (holds Steelium Z); **Elite Four Olivia** Armaldo 56, Cradily 56, Gigalith 56, Probopass 56, Lycanroc 57 (holds Rockium Z); **Elite Four Acerola** Banette 56, Drifblim 56, Dhelmise 56, Froslass 56, Palossand 57 (holds Ghostium Z); **Elite Four Kahili** Braviary 56, Hawlucha 56, Oricorio 56, Mandibuzz 56, Toucannon 57 (holds Flyinium Z); **Pokémon Trainer Hau** A-Raichu 59, Flareon 58, Tauros 58, Noivern 58, Crabominable 59, Primarina 60 (holds Waterium Z) *or* A-Raichu 59, Vaporeon 58, Tauros 58, Noivern 58, Crabominable 59, Decidueye 60 (holds Grassium Z) *or* A-Raichu 59, Leafeon 58, Tauros 58, Noivern 58, Crabominable 59, Incineroar 60 (holds Firium Z); **Elite Four Molayne** Klefki 66, Bisharp 66, Magnezone 66, Metagross 66, A-Dugtrio 66 (holds Steelium Z); **Elite Four Olivia** Armaldo 66, Cradily 66, Gigalith 66, Probopass 66, Lycanroc 66 (holds Rockium Z); **Elite Four Acerola** Banette 66, Drifblim 66, Dhelmise 66, Froslass 66, Palossand 66 (holds Ghostium Z); **Elite Four Kahili** Braviary 66, Hawlucha 66, Oricorio 66, Mandibuzz 66, Toucannon 66 (holds Flyinium Z); **Pokémon Trainer Hau** A-Raichu 69, Flareon 68, Tauros 68, Noivern 68, Crabominable 69, Primarina 70 (holds Primarium Z) *or* A-Raichu 69, Vaporeon 68, Tauros 68, Noivern 68, Crabominable 69, Decidueye 70 (holds Decidium Z) *or* A-Raichu 69, Leafeon 68, Tauros 68, Noivern 68, Crabominable 69, Incineroar 70 (holds Incinium Z); **Pokémon Trainer Ryuki** Garchomp 67, Drampa 67, Turtonator 67, Dragonite 67, Kommo-o 67; **Pokémon Trainer Plumeria** Gengar 67, A-Muk 67, Crobat 67, Toxapex 67, Salazzle 67 (holds Poisonium Z); **Island Kahuna Hapu** Golurk 68, Gastrodon 68, Krookodile 68, Flygon 68, Mudsdale 69 (holds Groundium Z); **Captain Sophocles** Togedemaru 67, Magnezone 67, Electivire 67, Vikavolt 67, A-Golem 67; **Youngster Tristan** Emolga 66, Sharpedo 66, A-Exeggutor 66, Magmortar 66, Tauros 66 (holds Normalium Z); **Pokémon Trainer Guzma** Golisopod 68, Vikavolt 68, Pinsir 68, Masquerain 68, Scizor 68; **Aether President Lusamine** Clefable 68, Lilligant 68, Lopunny 68, Milotic 68, Bewear 68; **Pokémon Professor Kukui** Lycanroc 69, A-Ninetales 68, Braviary 68, Magnezone 68, Snorlax 68, Incineroar 68 (holds Firium Z) *or* Lycanroc 69, A-Ninetales 68, Braviary 68, Magnezone 68, Snorlax 68, Primarina 68 (holds Waterium Z) *or* Lycanroc 69, A-Ninetales 68, Braviary 68, Magnezone 68, Snorlax 68, Decidueye 68 (holds Grassium Z); **Pokémon Trainer Gladion** Crobat 68, Zoroark 68, Porygon-Z 68, Lucario 68, Venusaur 68, Silvally 70 (holds Darkinium Z, Fire Memory) *or* Crobat 68, Zoroark 68, Porygon-Z 68, Lucario 68, Charizard 68, Silvally 70 (holds Darkinium Z, Water Memory) *or* Crobat 68, Zoroark 68, Porygon-Z 68, Lucario 68, Blastoise 68, Silvally 70 (holds Darkinium Z, Grass Memory)

# PONI ISLAND (the fourth island, almost empty)

Colour: purple. Guardian TAPU FINI. The old kahuna is dead; his granddaughter HAPU takes the seat during the story (ground). One captain, MINA, who paints and has no trial of her own in S/M (fairy; in US/UM hers is the last trial, run over all four islands).
Hardly any town: a harbour of house boats, one farm, a ruined road, then a canyon that fills the middle. Poni Grove and everything past it open only after the League, one stretch after another.
Shape: ragged and tall. Beach and boats SW, ruined road along the S, purple breaker coast SE, canyon in the middle, plains NE, cliffs running N to one huge hollow tree.

```
            W                                                         E
 N                       [BATTLE TREE]
                              |
                      [Poni Gauntlet, falls and bridges]
                              |
                        [Poni Coast]------------+
                                                |
   [Resolution Cave]--[Poni Meadow]------[PONI PLAINS]
                                          |  [Plains Grotto, NW corner]
     [ALTAR OF THE SUNNE / MOONE]         |
              |                      [Poni Grove]
        [VAST PONI CANYON]                |
              |                           |
 [PONI WILDS]-+--[ANCIENT PONI PATH, HAPU's farm]---[PONI BREAKER COAST]
     |  W end: [PONI BEACH], US/UM                         |
 [SEAFOLK VILLAGE]                                  [RUINS OF HOPE]
     ~ boat ~
 [EXEGGUTOR ISLAND]
 S
```

**Joins**

| From | Side | To | How |
|---|---|---|---|
| Seafolk Village | ferry | Hau'oli, Heahea, Malie, Aether Paradise | from your first landing with GLADION on |
| Seafolk Village | rowing boat | Exeggutor Island | the village chief, once HAPU is kahuna |
| Seafolk Village | N | Poni Wilds (its S end) | |
| Poni Wilds | E | Ancient Poni Path | |
| Poni Wilds | W | Poni Beach (US/UM) | sand |
| Poni Beach (US/UM) | sea | Big Wave Beach, Ula'ula Beach | Mantine Surf, once you have walked onto this beach |
| Ancient Poni Path | N | Vast Poni Canyon | gate opens when HAPU has seen both flutes and the last grunts are beaten |
| Ancient Poni Path | N/E corner | Poni Grove (its S end) | after the League |
| Ancient Poni Path | E (S part) | Poni Breaker Coast | |
| Poni Breaker Coast | E | Ruins of Hope | between two statues |
| Vast Poni Canyon | N | Altar | after the trial of KOMMO-O |
| Poni Grove | N/E | Poni Plains | once BLACEPHALON and STAKATAKA are dealt with [ours] |
| Poni Plains | W/NW | Poni Meadow | climb a leaning tree, once GIOVANNI is beaten and the camp round it is gone [ours] |
| Poni Plains | N | Poni Coast | once GUZZLORD is dealt with [ours] |
| Poni Plains | NW corner | Plains Grotto | US/UM |
| Poni Meadow | W | Resolution Cave | a police rope until LOOKER's fourth call is done [ours] |
| Poni Coast | N | Poni Gauntlet | |
| Poni Gauntlet | N | Battle Tree | |

## Seafolk Village
- **Joins:** N Poni Wilds (its S end); by sea the ferry to every hall seen, and the rowing boat to Exeggutor Island.
- **Fire Ash:** yes, 944 (55x50), 946 boat rooms (60x45), 947 PC. Good base.
- **Size:** about 4x3 screens: a fan of wooden piers over the sea with big boats tied to them.
- **Look:** turquoise water, brown planks, ropes and nets, boats shaped and painted like sea POKéMON (HUNTAIL, STEELIX, WHISCASH and others).
- **PC boat** (N end): left counter, right counter of TMs (list below); a tutor for Draco Meteor and one for Dragon Ascent. After the League MARCUS shows off a shiny EXEGGCUTE in a fight: a Nugget (several in US/UM). NANU rests here in the S/M beast hunt.
- **HUNTAIL boat** (SW): a trader gives a Magmarizer and an Electirizer; AERODACTYL Lv 40 as a gift (all four games).
- **STEELIX boat** (W): restaurant with battles; big noodles eaten with HAPU once a day (2 Heart Scales); Lucky Punch from a girl; TM91 on its rear deck; a fishing hole with a Bottle Cap; Aloraichium Z for showing an A-RAICHU.
- **WHISCASH boat:** MINA's home and studio, paint everywhere (a fight here opens her trial in US/UM).
- **Trades:** GRANBULL for STEENEE (S/M), GRANBULL for the west-sea SHELLOS (US/UM). A woman near the SW boat wants to see a MAGNETON (Paralyze Heal), SALAZZLE (Smoke Ball) and A-EXEGGUTOR (Psychic Seed) (US/UM).
- **Story:** landing with LILLIE; the chief knows old tales but not the altar: look for the kahuna. Later he rows you to Exeggutor Island for the second flute.

**Wild:**
- *Fishing*
  - S/M, any time, Lv 10-43: Magikarp 79%, Wailmer 20%, Dhelmise 1%. Only as a called helper: Gyarados, Wailord
  - US/UM, any time, Lv 10-44: Magikarp 55%, Wailmer 40%, Dhelmise 5%. Only as a called helper: Gyarados, Wailord
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-43: Magikarp 50%, Wailmer 40%, Dhelmise 10%. Only as a called helper: Gyarados, Wailord
  - US/UM, any time, Lv 10-49: Magikarp 40%, Dhelmise 35%, Wailmer 25%. Only as a called helper: Gyarados, Wailord
**Trainers:**
- S/M: **Island Kahuna Nanu** Sableye 63, Absol 63, Honchkrow 63, Krookodile 63, A-Persian 63 (holds Darkinium Z); **Sightseer Marcus** Exeggcute 55; **Sylveon User Kira** Sylveon 54
- US/UM: **Captain Mina** Mawile 51, Granbull 51, Ribombee 51 (holds Fairium Z); **Sylveon User Kira** Sylveon 54; **Sightseer Marcus** Exeggcute 55
**Item checklist** (found, given and hidden):
- S/M: Aloraichium Z, Beast Ball, Bottle Cap, Electirizer, Heart Scale, Lucky Punch, Magmarizer, Nugget, TM91
- US/UM: Aloraichium Z, Electirizer, Fairium Z, Heart Scale, Lucky Punch, Magmarizer, Nugget, Paralyze Heal, Pink Petal, Psychic Seed, Rainbow Flower, Smoke Ball, TM91
**Shop stock:**
- both pairs: PokéMart Left, **standard Mart list**, PokéMart Right, TM004 10000, TM014 30000, TM015 50000, TM022 10000, TM025 30000, TM034 10000, TM038 30000, TM052 30000, TM068 50000, TM071 30000

## Poni Wilds
- **Fire Ash:** yes, 945 (99x60). **Joins:** S Seafolk, E Ancient Poni Path, W Poni Beach (US/UM). **Size:** about 6x3 screens; the walkable strip bends N along a beach, then E on a low cliff.
- **Look:** wild bright-green grass, broken purple-grey rock, white sand; no road. US/UM: past the W end lies Poni Beach, last stop of the Mantine Surf, a place of its own (next section).
- **Items:** Dusk Stone at the end of a short ramp, Pearl String under water, Rare Candy by the couple CARA and DOUGLAS on the cliff, Max Potion E, Repeat Ball; in S/M also Max Repel, Big Pearl and hidden pearls on the sand at the W end (in US/UM those lie on Poni Beach, below); three berry trees.
- Dancer JULIA near the S entry fights once all others are beaten: four ORICORIO, one of each style: Focus Sash. HAPU passes on her MUDSDALE in the story and offers you a lift.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 40-43: Pelipper 30%, Gumshoos 30%, Granbull 20%, Exeggcute 10%, Gastrodon 10%
  - S/M, night, Lv 40-43: Pelipper 30%, A-Raticate 30%, Granbull 20%, Exeggcute 10%, Gastrodon 10%
  - US/UM, any time, Lv 41-44: Pelipper 30%, Granbull 20%, Inkay 20%, Furfrou 20%, Gastrodon 10%
- *Berry pile*
  - S/M, any time, Lv 40-43: Crabrawler 100%
  - US/UM, any time, Lv 41-44: Crabrawler 100%
- *Island Scan*
  - S/M, any time: Samurott (Friday, Lv 43)
  - US/UM, any time: Greninja (Friday, Lv 44)
- *Chasing Wimpod*
  - S/M, any time, Lv 40-43: Wimpod 100%
- *Surfing*
  - S/M, any time, Lv 40-43: Tentacruel 30%, Lumineon 25%, Pelipper 20%, Gastrodon 20%, Lapras 5%
- *Surfing, special spot*
  - S/M, any time, Lv 40-43: Wailmer 90%, Wailord 10%
- *Fishing*
  - S/M, any time, Lv 10-43: Magikarp 79%, Wailmer 20%, Relicanth 1%. Only as a called helper: Gyarados, Wailord
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-43: Magikarp 50%, Wailmer 40%, Relicanth 10%. Only as a called helper: Gyarados, Wailord
**Trainers:**
- S/M: **Ace Trainer Kekoa** Skarmory 44, Sharpedo 45; **Dancer Cara** Oricorio 43; **Ace Trainer Lindsey** Garbodor 44, Toxapex 45 (holds Poisonium Z); **Cook Fil** Parasect 43, Ribombee 43; **Dancer Julia** Oricorio 43, Oricorio 43, Oricorio 43, Oricorio 43 (holds Focus Sash)
- US/UM: **Ace Trainer Elwood** Tropius 45, Lilligant 46; **Black Belt Douglas** Mienfoo 45; **Dancer Cara** Mienfoo 44; **Ace Trainer Lindsey** Garbodor 45, Toxapex 46 (holds Poisonium Z); **Ace Trainer Kekoa** Granbull 45, Sharpedo 45, Ampharos 46; **Cook Fil** Exeggcute 44, Ribombee 44 (holds Leftovers); **Dancer Julia** Oricorio 46, Oricorio 46, Oricorio 46, Oricorio 46 (holds Focus Sash)
**Item checklist** (found, given and hidden):
- S/M: Babiri Berry, Big Pearl, Charti Berry, Chilan Berry, Chople Berry, Coba Berry, Colbur Berry, Dusk Stone, Focus Sash, Haban Berry, Kasib Berry, Kebia Berry, Liechi Berry, Max Potion, Max Repel, Occa Berry, Passho Berry, Payapa Berry, Pearl, Pearl String, Petaya Berry, Rare Candy, Repeat Ball, Rindo Berry, Roseli Berry, Salac Berry, Shuca Berry, Tanga Berry, Wacan Berry, Yache Berry
- US/UM: Babiri Berry, Charti Berry, Chilan Berry, Chople Berry, Coba Berry, Colbur Berry, Dusk Stone, Focus Sash, Haban Berry, Kasib Berry, Kebia Berry, Liechi Berry, Max Potion, Occa Berry, Passho Berry, Payapa Berry, Petaya Berry, Rare Candy, Rindo Berry, Roseli Berry, Salac Berry, Shuca Berry, Tanga Berry, Wacan Berry, Yache Berry

## Poni Beach (US/UM only)
- **Fire Ash:** no map of its own. The shore of 945 Poni Wilds (99x60) may serve: check it. **Joins:** E Poni Wilds; Mantine Surf to Big Wave Beach and Ula'ula Beach; a landing place for CHARIZARD. **Size:** about 2x2 screens (our guess).
- **Look:** the same white sand and purple-grey rock as Poni Wilds, with what the other three surf beaches have: a hut, a board rack, and a scoreboard for the surf records. (The scoreboard and the surfers are sure; the rest of the dressing is ours: unsure.)
- **Who:** surfers. No POKéMON trainer to fight, no shop and no tutor are recorded here (the other surf beaches of Melemele and Akala have both).
- **The surf:** the last course of the four, so the longest and the most crowded with rocks, SHARPEDO, WAILMER and WAILORD. Coming first in a surf here gives a Big Nugget.
- **Items:** Max Repel at the top of the beach; hidden Pearl behind a surfer; hidden Big Pearl behind the scoreboard; one more between two rocks behind it.
- **Story:** none found. Whether the games let you land here on a MANTINE before the story brings you to Poni: unsure. Ours do not: the first visit is on foot, from Poni Wilds.

**Wild:** none recorded.
**Trainers:** none recorded.
**Item checklist** (found, given and hidden):
- US/UM: Big Nugget, Big Pearl x2, Max Repel, Pearl

## Ancient Poni Path
- **Fire Ash:** yes, 948 (51x50). **Joins:** as in Poni's table above. **Size:** about 4x3 screens.
- **Look:** golden earth, broken orange mud-brick walls and pillars of an old town, stone lanterns, dry grass; one farm with a well, a paddock and a small wooden house.
- **HAPU's house:** her grandmother; MACHAMP joins the Ride Pager here; a MILTANK outside heals; a MEOWTH guards an Awakening by the bed; hidden Revival Herb in the yard.
- **Items:** Adrenaline Orb in the S grass, Shiny Stone NE of the house, TM79 (S/M) or TM55 (US/UM) on a ledge reached from the Breaker Coast ramp, Max Revive under water (US/UM); hidden PP Up by RAYMOND, hidden Max Potion behind a pillar in the NE.
- **Story:** when you come back with the second flute, two last Skull grunts bar the way N; beat them; PLUMERIA comes, says sorry, asks you to save GUZMA and gives Poisonium Z. After the League: DEXIO (a Key Stone and Alakazite; in US/UM this fight is at the edge of Poni Plains). US/UM: WICKE and HAU bring you TYPE: NULL with all its memory discs.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 40-43: Pelipper 30%, Gumshoos 30%, Granbull 20%, Exeggcute 10%, Gastrodon 10%
  - S/M, night, Lv 40-43: Pelipper 30%, A-Raticate 30%, Granbull 20%, Exeggcute 10%, Gastrodon 10%
  - US/UM, any time, Lv 41-44: Pelipper 30%, Granbull 20%, Inkay 20%, Furfrou 20%, Gastrodon 10%
- *Island Scan*
  - S/M, any time: Emboar (Saturday, Lv 43)
  - US/UM, any time: Delphox (Saturday, Lv 44)
**Trainers:**
- S/M: **Collector Raymond** Turtonator 43, Drampa 43; **Team Skull Grunt** Fomantis 44 *or* Salandit 43, Mareanie 43, Haunter 44, Golbat 44, A-Raticate 44; **Pokémon Trainer Dexio** Espeon 61, A-Raichu 61, Slowking 61, Metagross 61, Alakazam 61 (holds Alakazite)
- US/UM: **Collector Raymond** Turtonator 44, Drampa 44; **Team Skull Grunt** Ekans 45 *or* Fomantis 45, Mareanie 45, Houndour 45, Golbat 45, A-Raticate 45
**Item checklist** (found, given and hidden):
- S/M: Adrenaline Orb, Alakazite, Awakening, Key Stone, Poisonium Z, Revival Herb, Shiny Stone, TM79
- US/UM: Adrenaline Orb, Awakening, Big Malasada, Bug Memory, Dark Memory, Dragon Memory, Electric Memory, Fairy Memory, Fighting Memory, Fire Memory, Flying Memory, Ghost Memory, Grass Memory, Ground Memory, Heart Scale, Ice Memory, Max Potion, Max Revive, PP Up, Poison Memory, Poisonium Z, Psychic Memory, Revival Herb, Rock Memory, Shiny Stone, Steel Memory, TM55, Water Memory

## Poni Breaker Coast
- **Fire Ash:** yes, 949 (50x45). **Joins:** W/N Ancient Poni Path, E Ruins of Hope. **Size:** about 3x2 screens.
- **Look:** slabs of purple rock like tiles, sea breaking over the edge, spray spouting from holes, two tall statues at the ruin door.
- **Items:** TM98 and TM94 from the pair KYLIE and ASHLYN; Pearl String; hidden Calcium on a small rock by the blow-hole.

**Wild:**
- *Surfing*
  - US/UM, any time, Lv 41-44: Tentacruel 30%, Lumineon 25%, Pelipper 20%, Gastrodon 20%, Lapras 5%
- *Surfing, special spot*
  - US, any time, Lv 41-44: Wailmer 70%, Clawitzer 20%, Wailord 10%
  - UM, any time, Lv 41-44: Wailmer 70%, Dragalge 20%, Wailord 10%
- *Chasing Wimpod*
  - S/M, any time, Lv 40-43: Wimpod 100%
  - US/UM, any time, Lv 41-44: Wimpod 100%
- *Fishing*
  - S/M, any time, Lv 10-43: Magikarp 79%, Wailmer 20%, Sharpedo 1%. Only as a called helper: Gyarados, Wailord
  - US/UM, any time, Lv 10-44: Magikarp 49%, Wailmer 40%, Carvanha 10%, Relicanth 1%. Only as a called helper: Gyarados, Wailord, Sharpedo
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-43: Magikarp 50%, Wailmer 40%, Sharpedo 10%. Only as a called helper: Gyarados, Wailord
  - US/UM, any time, Lv 10-49: Magikarp 40%, Wailmer 30%, Carvanha 20%, Relicanth 10%. Only as a called helper: Gyarados, Wailord, Sharpedo
**Trainers:**
- S/M: **Sightseer Jamie** Sandshrew 43, Geodude 43, Vulpix 43, Graveler 43; **Swimmer Kylie** Lumineon 45; **Swimmer Ashlyn** Lanturn 45
- US/UM: **Sightseer Jamie** Sandshrew 44, Persian 44; **Swimmer Derek** Dragalge 44; **Swimmer Kylie** Lumineon 48; **Swimmer Ashlyn** Lanturn 49
**Item checklist** (found, given and hidden):
- S/M: TM94, TM98
- US/UM: Calcium, Pearl String, TM94, TM98

## Ruins of Hope
- **Fire Ash:** yes, 950 (30x25). **Joins:** as in Poni's table above; one way in. **Size:** 1.5x2 screens.
- **Look:** the same grey stone hall as the other ruins with purple trim and running water.
- **Puzzle:** three blocks into three holes with MACHAMP: the lower-left one all the way up, the lower-right one to the right, then the one above it up (which our build may lay out as it likes).
- **Story:** HAPU prays; a stone lands before her: she is kahuna, and tells of the two flutes: one is on Exeggutor Island. TAPU FINI answers after the League.

**Wild (Altar):**
- *Seen standing there*
  - all four games, any time: Tapu Fini

## Exeggutor Island
- **Fire Ash:** no. **Joins:** boat to Seafolk Village. **Size:** about 3x4 screens: a beach at the SE and a path that winds up round a hill to a stone stand at the NW top.
- **Look:** jungle green, red flowers, palms that turn out to be A-EXEGGUTOR standing about, a shallow rain cave at the SW, a view of the sea.
- **Items:** Prism Scale N; hidden Big Pearl in the cave, Heart Scale in the red flowers, PP Up N of the TAUROS rocks (US/UM); the Sun or Moon Flute on the stand.
- **Story:** an A-EXEGGUTOR Lv 40 blocks the way: fight it. Rain drives you and LILLIE into the cave, where she tells of her mother and of a kind stranger once met in the rain. US/UM: later, after MINA's trial, HAPU holds her grand trial at the top; EXEGGUTOR bend their necks and lift you up the steps. Until then the top is out of reach.

**Wild:**
- *Grass/ground*
  - S/M, any time, Lv 40-43: Exeggcute 40%, Pelipper 30%, A-Exeggutor 20%, Gastrodon 10%
  - US/UM, any time, Lv 42-45: Tropius 20%, Exeggcute 20%, Pelipper 20%, A-Exeggutor 20%, Gastrodon 10%, Pinsir 10%
- *Called in by weather*
  - S/M, any time, Lv 40-43: Sliggoo, Castform
  - US/UM, any time, Lv 40-43: Sliggoo, Castform
- *Seen standing there*
  - US/UM, any time: Pinsir 42, Pinsir 43
- *Island Scan*
  - S/M, any time: Serperior (Thursday, Lv 43)
  - US/UM, any time: Chesnaught (Thursday, Lv 45)
**Trainers:**
- US/UM: **Island Kahuna Hapu** Golurk 53, Gastrodon 53, Flygon 53, Mudsdale 54 (holds Groundium Z)
**Item checklist** (found, given and hidden):
- S/M: Big Pearl, Heart Scale, Moon Flute, Prism Scale, Sun Flute
- US/UM: Big Pearl, Groundium Z, Moon Flute, PP Up, Revive, Sun Flute

## Vast Poni Canyon
- **Fire Ash:** yes, 921 (60x70): one screen of canyon; needs all nine parts.
- **Joins:** S Ancient Poni Path, N Altar. **Size:** the biggest dungeon in Alola: mouth 2x2; inside cave 3x2; canyon top 5x4 in several cut-off shelves; 2F 3x2; 2F deep 2x2; 3F 2x2; under the great tree 2x2; B1F lake 3x2; trial site: a corridor 1x3 and a round bowl 1.5x1.5.
- **Look:** orange-gold cliffs very deep, thin wooden bridges, vines, one giant tree whose roots cross the gorge, blue crystals and dark water below, prayer stones at the trial site.
- **Way:** mouth, first cave (rocks for TAUROS), out on the shelves, 2F (rubble and narrow slots), back out, 2F deep (MACHAMP blocks into holes make floors), out, down the tree roots, trial corridor, the altar stairs. Side way: from under the tree down to the lake (LAPRAS, and SHARPEDO for the two corner islands: Rare Candy NW, TM35 SW).
- **Magnetic:** CHARJABUG, MAGNETON and NOSEPASS evolve here. Photo spot on the shelves.
- **Items worth placing by hand:** TM99 in a pocket reached through slots S of JUNKO on 2F; TM93 in a hollow behind vines (US/UM); TM02 in the first alcove of the trial corridor; Dragonium Z on the stand; hidden Nugget up the big ramp; hidden PP Max above the tree; Full Restore beside the first block; Dusk Ball outside the S exit of 3F.
- **Story:** S/M: HAPU's grand trial at the mouth (Groundium Z). MINA sits painting on a shelf (Fairium Z in S/M). A few Skull grunts are lost. US/UM: the Recon Squad fight you once more. Then the trial of the canyon, which no captain runs. LILLIE walks with you to the end and heals the party.

**Trainers (Main Area):**
- S/M: **Island Kahuna Hapu** A-Dugtrio 47, Gastrodon 47, Flygon 47, Mudsdale 48 (holds Groundium Z)
- US/UM: **Ultra Recon Squad Dulse** Poipole 49; **Ultra Recon Squad Soliera** Poipole 49
**Item checklist (Main Area)** (found, given and hidden):
- S/M: Groundium Z, Max Potion, Max Revive
- US/UM: Max Revive, TM93
**Wild (Inside):**
- *Grass/ground*
  - S/M, any time, Lv 41-44: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 42-45: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
**Trainers (Inside):**
- S/M: **Veteran Harry** Torkoal 46, Arcanine 46; **Backpacker Perdy** Whimsicott 44; **Ace Trainer Kent** A-Sandslash 46; **Ace Trainer Aimee** A-Ninetales 46
- US/UM: **Veteran Harry** Beheeyem 47, Banette 47; **Backpacker Perdy** Spinda 45; **Ace Trainer Kent** A-Sandslash 47; **Ace Trainer Aimee** A-Ninetales 47
**Item checklist (Inside)** (found, given and hidden):
- S/M: Elixir, Max Potion, Nugget, Stardust
- US/UM: Max Potion, Nugget, Protein
**Wild (Top):**
- *Grass/ground*
  - S/M, day, Lv 41-44: Machoke 30%, Lycanroc 20%, Carbink 15%, Murkrow 10%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - S/M, night, Lv 41-44: Machoke 30%, Lycanroc (m) 20%, Carbink 15%, Murkrow 10%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - US/UM, day, Lv 42-45: Mienfoo 20%, Lycanroc 20%, Machoke 20%, Carbink 15%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - US/UM, night, Lv 42-45: Mienfoo 20%, Lycanroc (m) 20%, Machoke 20%, Carbink 15%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
**Trainers (Top):**
- S/M: **Punk Girl Anna** A-Persian 44, Honchkrow 44; **Punk Guy Adam** Pangoro 44; **Black Belt Earl** Poliwrath 46; **Ace Trainer Hiroshi** Absol 46, Lapras 47; **Veteran Heather** Stoutland 47, Klefki 47, Tsareena 47; **Veteran Eric** Granbull 47, Cloyster 47, A-Golem 47, Gengar 47
- US/UM: **Punk Girl Anna** Scrafty 46; **Punk Guy Adam** Pangoro 46, Crawdaunt 46; **Black Belt Curtis** Poliwrath 47; **Ace Trainer Hiroshi** A-Graveler 47, Lapras 48; **Veteran Heather** Talonflame 48, Wailord 48, Glaceon 48; **Veteran Eric** Noctowl 48, Gengar 48, Slowking 48, Flygon 48
**Item checklist (Top)** (found, given and hidden):
- S/M: Dusk Ball, Fairium Z, Full Heal, PP Max, Revive, TM99, X Attack, X Sp. Atk
- US/UM: Full Heal, Max Revive, PP Max, TM99, X Attack, X Sp. Def
**Wild (2F):**
- *Grass/ground*
  - S/M, any time, Lv 41-44: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 42-45: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
**Trainers (2F):**
- S/M: **Hiker Zachary** Archeops 44, Rampardos 44; **Veteran Lynn** Starmie 46, Shiinotic 46, Talonflame 46; **Ace Trainer Junko** Lilligant 45, Weavile 46
- US/UM: **Hiker Zachary** Kabutops 46, Tyrantrum 46; **Veteran Lynn** Xatu 48, Dewgong 48, Kangaskhan 48; **Ace Trainer Junko** Mawile 47, Weavile 48
**Item checklist (2F)** (found, given and hidden):
- S/M: Escape Rope
- US/UM: Escape Rope, X Defense
**Wild (2F Deep):**
- *Grass/ground*
  - S/M, any time, Lv 41-44: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 42-45: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
**Item checklist (2F Deep)** (found, given and hidden):
- S/M: Full Restore
**Wild (3F):**
- *Rustling patch*
  - S/M, any time, Lv 41-44: A-Dugtrio 100%
  - US/UM, any time, Lv 42-45: A-Dugtrio 100%
- *Grass/ground*
  - S/M, any time, Lv 41-44: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 42-45: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
**Trainers (3F):**
- S/M: **Scientist Ikaika** A-Muk 43, Magnezone 44
- US/UM: **Scientist Ikaika** Magnezone 46
**Item checklist (3F)** (found, given and hidden):
- US/UM: Dusk Ball, Full Restore, Nugget
**Wild (Under Tree):**
- *Grass/ground*
  - S/M, day, Lv 41-44: Machoke 30%, Lycanroc 20%, Carbink 15%, Murkrow 10%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - S/M, night, Lv 41-44: Machoke 30%, Lycanroc (m) 20%, Carbink 15%, Murkrow 10%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - US/UM, day, Lv 43-46: Mienfoo 20%, Lycanroc 20%, Machoke 20%, Carbink 15%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
  - US/UM, night, Lv 43-46: Mienfoo 20%, Lycanroc (m) 20%, Machoke 20%, Carbink 15%, Boldore 10%, Skarmory 10%, Jangmo-o 5%. Only as a called helper: Kommo-o, Hakamo-o
**Trainers (Under Tree):**
- US/UM: **Team Skull Grunt** Pawniard 46
**Item checklist (Under Tree)** (found, given and hidden):
- both pairs: X Defense
**Wild (B1F):**
- *Surfing*
  - S/M, any time, Lv 41-44: Golbat 80%, Golduck 20%
  - US/UM, any time, Lv 42-45: Golbat 80%, Golduck 20%
- *Fishing*
  - S/M, any time, Lv 10-44: Magikarp 59%, Barboach 40%, Dratini 1%. Only as a called helper: Gyarados, Whiscash, Dragonair
  - US, any time, Lv 10-46: Magikarp 45%, Basculin 25%, Barboach 25%, Corphish 5%. Only as a called helper: Gyarados, Whiscash, Crawdaunt
  - UM, any time, Lv 10-46: Magikarp 45%, Basculin (b) 25%, Barboach 25%, Corphish 5%. Only as a called helper: Gyarados, Whiscash, Crawdaunt
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-44: Magikarp 50%, Barboach 40%, Dratini 10%. Only as a called helper: Gyarados, Whiscash, Dragonair
  - US, any time, Lv 10-51: Corphish 35%, Magikarp 25%, Basculin 20%, Barboach 20%. Only as a called helper: Crawdaunt, Gyarados, Whiscash
  - UM, any time, Lv 10-51: Corphish 35%, Magikarp 25%, Basculin (b) 20%, Barboach 20%. Only as a called helper: Crawdaunt, Gyarados, Whiscash
- *Grass/ground*
  - S/M, any time, Lv 41-44: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
  - US/UM, any time, Lv 42-45: Boldore 30%, Golbat 30%, Carbink 20%, A-Dugtrio 20%. Only as a called helper: Sableye
**Trainers (B1F):**
- S/M: **Black Belt Terry** Machamp 46
- US/UM: **Surfer Joshah** Golduck 47; **Black Belt Terry** Crabominable 47
**Item checklist (B1F)** (found, given and hidden):
- both pairs: Rare Candy, TM35
**Item checklist (Trial Site)** (found, given and hidden):
- both pairs: Dragonium Z, TM02

## Altar of the Sunne / Altar of the Moone
- **Fire Ash:** 922 Sunne (30x35); the Moone one missing (same shape, other carvings). **Joins:** S Vast Poni Canyon. **Size:** about 1.5x2.5: one long stair up to a square platform with a flute stand at each side.
- **Look:** white-grey stone, blue pool lines, sun or moon disc on the back wall, open sky; stars at night.
- **Story:** play the two flutes: COSMOEM wakes as SOLGALEO or LUNALA. S/M: it carries you to Ultra Space to fetch LUSAMINE; afterwards it stays and is caught here (Lv 55). US/UM: NECROZMA drops from the sky and swallows it: a fight with the joined form Lv 50 that cannot be caught, and the world loses its light; you go after it on the other beast. After that the altar is the way to the wormholes and the other world.
- One name is used in each version; the other is in the mirrored world. We need one altar and a night-side twin.

**Wild (Altar):**
- *Seen standing there*
  - S, any time: Solgaleo 55
**Item checklist (Altar)** (found, given and hidden):
- US/UM: Beast Ball

**Wild (Altar):**
- *Seen standing there*
  - M, any time: Lunala 55
**Item checklist (Altar)** (found, given and hidden):
- US/UM: Beast Ball

## Poni Grove
- **Fire Ash:** no. **Joins:** S/W Ancient Poni Path, N/E Poni Plains. HAPU's fence at the S end opens to Alola's CHAMPION; the N end opens when the loose beasts are dealt with. **Size:** about 3x2 screens.
- **Look:** tall jungle, broad leaves, a brook, slanting light, old stone steps. PINSIR and MIENFOO country.
- **Items:** Max Potion E of the entry, X Sp. Atk by ROY, Max Ether; hidden Elixir in the E, hidden Max Elixir. JACKSON and ROY are the strong trainers. US/UM: ZOSSIE or SOLIERA's pair tell of loose beasts: two BLACEPHALON (US) or STAKATAKA (UM), 5 Beast Balls.

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 52-55: Trumbeak 30%, Gumshoos 30%, Granbull 20%, Riolu 10%, Pinsir 10%. Only as a called helper: Lucario, Chansey
  - S/M, night, Lv 52-55: Trumbeak 30%, A-Raticate 30%, Granbull 20%, Riolu 10%, Pinsir 10%. Only as a called helper: Lucario, Chansey
  - US/UM, day, Lv 52-55: Trumbeak 30%, Zoroark 20%, Buneary 20%, Riolu 10%, Pinsir 10%, Heracross 10%. Only as a called helper: Toucannon, Lopunny, Lucario, Happiny
  - US/UM, night, Lv 52-55: Trumbeak 30%, Buneary 30%, Zoroark 20%, Pinsir 10%, Heracross 10%. Only as a called helper: Toucannon, Lopunny
- *Island Scan*
  - S/M, any time: Eelektross (Sunday, Lv 55)
  - US/UM, any time: Eelektross (Sunday, Lv 55)
**Trainers:**
- S/M: **Black Belt Roy** Crabominable 56; **Ace Trainer Jackson** Bruxish 55, A-Marowak 56, Braviary 56
- US/UM: **Black Belt Roy** Mienshao 56; **Ace Trainer Jackson** Huntail 56, A-Marowak 56, Braviary 57
**Item checklist** (found, given and hidden):
- S/M: Max Ether, Max Potion, X Sp. Atk
- US/UM: Beast Ball, Max Elixir, Max Potion, X Sp. Atk

## Poni Plains
- **Fire Ash:** no. **Joins:** S Grove, W/NW Meadow, N Coast. **Size:** about 5x4 screens, the widest open field in Alola.
- **Look:** wind-blown gold-green grass at several heights with one-way ledges, one trainer-tips sign in the middle, rocky knolls in the W, a berry tree W.
- **Items:** X Defense, Star Piece (S/M), TM24 (S/M), Comet Shard, Carbos, Power Anklet (US/UM); hidden PP Max on a tree. COLE fights after all the others: TM60. US/UM: LOOKER stands near the N exit (Red Card); ours has a rope across it until GUZZLORD is dealt with.

**Wild:**
- *Grass/ground*
  - S, day [patch 1], Lv 54-57: Gumshoos 30%, Cottonee 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - M, day [patch 1], Lv 54-57: Gumshoos 30%, Petilil 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - S, night [patch 1], Lv 54-57: A-Raticate 30%, Cottonee 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - M, night [patch 1], Lv 54-57: A-Raticate 30%, Petilil 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - S, day [patch 6], Lv 54-57: Trumbeak 30%, Gumshoos 30%, Cottonee 20%, Miltank 10%, Tauros 10%
  - M, day [patch 6], Lv 54-57: Trumbeak 30%, Gumshoos 30%, Petilil 20%, Miltank 10%, Tauros 10%
  - S, night [patch 6], Lv 54-57: Trumbeak 30%, A-Raticate 30%, Cottonee 20%, Miltank 10%, Tauros 10%
  - M, night [patch 6], Lv 54-57: Trumbeak 30%, A-Raticate 30%, Petilil 20%, Miltank 10%, Tauros 10%
  - S, day [patch 4], Lv 54-57: Gumshoos 30%, Cottonee 20%, Hypno 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - M, day [patch 4], Lv 54-57: Gumshoos 30%, Petilil 20%, Hypno 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - S, night [patch 4], Lv 54-57: A-Raticate 30%, Cottonee 20%, Hypno 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - M, night [patch 4], Lv 54-57: A-Raticate 30%, Petilil 20%, Hypno 20%, Miltank 10%, Tauros 10%, Trumbeak 10%
  - S, day [patch 8], Lv 54-57: Cottonee 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, Gumshoos 10%
  - M, day [patch 8], Lv 54-57: Petilil 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, Gumshoos 10%
  - S, night [patch 8], Lv 54-57: Cottonee 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, A-Raticate 10%
  - M, night [patch 8], Lv 54-57: Petilil 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, A-Raticate 10%
  - US, day [patch 1], Lv 54-57: Gumshoos 30%, Cottonee 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - UM, day [patch 1], Lv 54-57: Gumshoos 30%, Petilil 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - US, night [patch 1], Lv 54-57: A-Raticate 30%, Cottonee 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - UM, night [patch 1], Lv 54-57: A-Raticate 30%, Petilil 20%, Pelipper 20%, Miltank 10%, Tauros 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - US, day [patch 5], Lv 54-57: Trumbeak 30%, Gumshoos 30%, Cottonee 20%, Miltank 10%, Tauros 10%. Only as a called helper: Toucannon
  - UM, day [patch 5], Lv 54-57: Trumbeak 30%, Gumshoos 30%, Petilil 20%, Miltank 10%, Tauros 10%. Only as a called helper: Toucannon
  - US, night [patch 5], Lv 54-57: Trumbeak 30%, A-Raticate 30%, Cottonee 20%, Miltank 10%, Tauros 10%. Only as a called helper: Toucannon
  - UM, night [patch 5], Lv 54-57: Trumbeak 30%, A-Raticate 30%, Petilil 20%, Miltank 10%, Tauros 10%. Only as a called helper: Toucannon
  - US, day [patch 6], Lv 54-57: Gumshoos 30%, Hariyama 20%, Hypno 10%, Miltank 10%, Tauros 10%, Cottonee 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - UM, day [patch 6], Lv 54-57: Gumshoos 30%, Hariyama 20%, Hypno 10%, Miltank 10%, Tauros 10%, Petilil 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - US, night [patch 6], Lv 54-57: A-Raticate 30%, Hypno 20%, Hariyama 10%, Miltank 10%, Tauros 10%, Cottonee 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - UM, night [patch 6], Lv 54-57: A-Raticate 30%, Hypno 20%, Hariyama 10%, Miltank 10%, Tauros 10%, Petilil 10%, Trumbeak 10%. Only as a called helper: Toucannon
  - US, day [patch 7], Lv 54-57: Cottonee 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, Gumshoos 10%. Only as a called helper: Toucannon
  - UM, day [patch 7], Lv 54-57: Petilil 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, Gumshoos 10%. Only as a called helper: Toucannon
  - US, night [patch 7], Lv 54-57: Cottonee 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, A-Raticate 10%. Only as a called helper: Toucannon
  - UM, night [patch 7], Lv 54-57: Petilil 20%, Fearow 20%, Mudsdale 20%, Miltank 10%, Tauros 10%, Trumbeak 10%, A-Raticate 10%. Only as a called helper: Toucannon
- *Shaking plant*
  - S/M, any time [patch 2], Lv 54-57: Primeape 80%, Emolga 20%
  - S, any time [patch 5], Lv 54-57: Cottonee 70%, Scyther 30%
  - M, any time [patch 5], Lv 54-57: Petilil 70%, Scyther 30%
  - US/UM, any time [patch 2], Lv 54-57: Primeape 60%, Aipom 20%, Emolga 20%. Only as a called helper: Ambipom
  - US, any time [patch 4], Lv 54-57: Cottonee 50%, Scyther 30%, Chansey 20%. Only as a called helper: Blissey
  - UM, any time [patch 4], Lv 54-57: Petilil 50%, Scyther 30%, Chansey 20%. Only as a called helper: Blissey
- *Shadow overhead*
  - S, any time [patch 3], Lv 54-57: Fearow 70%, Braviary 30%
  - M, any time [patch 3], Lv 54-57: Fearow 70%, Mandibuzz 30%
  - US, any time [patch 2], Lv 54-57: Fearow 70%, Braviary 30%
  - UM, any time [patch 2], Lv 54-57: Fearow 70%, Mandibuzz 30%
- *Rustling patch*
  - S/M, day [patch 4], Lv 54-57: Gumshoos 70%, Hariyama 30%
  - S/M, night [patch 4], Lv 54-57: A-Raticate 70%, Hariyama 30%
  - US/UM, day [patch 3], Lv 54-57: Gumshoos 70%, Pyroar 30%
  - US/UM, night [patch 3], Lv 54-57: A-Raticate 70%, Pyroar 30%
- *Berry pile*
  - S/M, any time [patch 3], Lv 54-57: Crabrawler 100%
  - US/UM, any time [patch 4], Lv 54-57: Crabrawler 100%
- *Island Scan*
  - S/M, any time [patch 3]: Conkeldurr (Monday, Lv 57)
  - US/UM, any time [patch 7]: Aggron (Monday, Lv 57)
**Trainers:**
- S/M: **Veteran Leon** Skarmory 59, Gyarados 59, Vikavolt 59; **Hiker Ryan** Lycanroc 55, Gigalith 55; **Ace Trainer Angela** Cloyster 58, Lurantis 59; **Ace Trainer Cole** Drampa 56, Goodra 57 (holds Dragonium Z)
- US/UM: **Pokémon Trainer Dexio** Espeon 60, A-Raichu 60, Slowking 60, Metagross 60, Alakazam 60 (holds Alakazite); **Veteran Leon** Skarmory 59, Araquanid 59, Electivire 59; **Ace Trainer Angela** Gorebyss 58, Lurantis 59; **Hiker Ryan** Aerodactyl 57; **Police Officer Sheriff** Stoutland 58; **Ace Trainer Cole** Druddigon 58, Dragalge 58, Kommo-o 59 (holds Dragonium Z)
**Item checklist** (found, given and hidden):
- S/M: Carbos, Maranga Berry, Occa Berry, PP Max, Passho Berry, Rindo Berry, Shuca Berry, Star Piece, TM24, TM60, Wacan Berry, X Defense, Yache Berry
- US/UM: Alakazite, Carbos, Comet Shard, Key Stone, Maranga Berry, Occa Berry, PP Max, Passho Berry, Power Anklet, Red Card, Rindo Berry, Shuca Berry, TM60, Wacan Berry, X Defense, Yache Berry

### Plains Grotto (US/UM)
- **Fire Ash:** no. A small cave (1x1) in the rocks of the NW corner of the Plains, with a stone stand: Kommonium Z for a trainer who brings a KOMMO-O. No wild POKéMON recorded.

**Item checklist** (found, given and hidden):
- US/UM: Kommonium Z

## Poni Meadow
- **Fire Ash:** no. **Joins:** E Poni Plains, W Resolution Cave. **Size:** about 3x2 screens.
- **Look:** violet flowers, clear brooks that cross each other, fallen trunks and thick branches as bridges.
- **Items:** Purple Nectar (ORICORIO to Sensu), Honey, TM50, Power Herb; US/UM: Power Lens, Max Potion, Max Revive, TM75 from MEREDITH. A fishing hole and a photo spot.

**Wild:**
- *Grass/ground*
  - S, any time, Lv 54-57: Cottonee 50%, Ribombee 30%, Oricorio (s) 20%
  - M, any time, Lv 54-57: Petilil 50%, Ribombee 30%, Oricorio (s) 20%
  - US, day, Lv 54-57: Cottonee 30%, Ribombee 30%, Oricorio (s) 20%, Floette (b) 20%. Only as a called helper: Floette (w), Floette (o)
  - UM, day, Lv 54-57: Petilil 30%, Ribombee 30%, Oricorio (s) 20%, Floette (b) 20%. Only as a called helper: Floette (w), Floette (o)
  - US, night, Lv 54-57: Cottonee 30%, Oricorio (s) 20%, Floette (b) 20%, Ribombee 20%, Misdreavus 10%. Only as a called helper: Floette (w), Floette (o)
  - UM, night, Lv 54-57: Petilil 30%, Oricorio (s) 20%, Floette (b) 20%, Ribombee 20%, Misdreavus 10%. Only as a called helper: Floette (w), Floette (o)
- *Fishing*
  - S/M, any time, Lv 10-57: Magikarp 59%, Barboach 40%, Dratini 1%. Only as a called helper: Gyarados, Whiscash, Dragonair
  - US/UM, any time, Lv 10-57: Magikarp 59%, Barboach 40%, Dratini 1%. Only as a called helper: Gyarados, Whiscash, Dragonair
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-57: Magikarp 50%, Barboach 40%, Dratini 10%. Only as a called helper: Gyarados, Whiscash, Dragonair
  - US/UM, any time, Lv 10-62: Magikarp 50%, Barboach 40%, Dratini 10%. Only as a called helper: Gyarados, Whiscash, Dragonair
- *Island Scan*
  - S/M, any time: Leavanny (Wednesday, Lv 57)
  - US/UM, any time: Leavanny (Wednesday, Lv 57)
**Trainers:**
- US/UM: **Actor Meredith** Oricorio 57
**Item checklist** (found, given and hidden):
- S/M: Honey, Power Herb, Purple Nectar, Sticky Barb, TM50
- US/UM: Max Potion, Max Revive, Power Herb, Power Lens, Purple Nectar, TM50, TM75

## Resolution Cave
- **Fire Ash:** no. **Joins:** E Poni Meadow. **Size:** 1F about 3x3 with rubble for MUDSDALE; B1F 3x2, a crossroads with a pocket at each corner and a ramp N to a big round den, 1.5x1.5.
- **Look:** dark grey-green rock, pools, stalagmites.
- **1F items:** Power Weight, Elixir, Terrain Extender down a narrow way, TM26 behind boulders, Star Piece; hidden HP Up. LETICIA, MARIA, TRAVIS.
- **B1F items:** Light Ball SW, Adrenaline Orb NW, Life Orb (S/M) or Toxic Orb (US/UM) SE, hidden Big Nugget NE.
- **Den:** GUZZLORD in S/M's hunt; ZYGARDE Lv 60 in US/UM (source only: ours lives in KALOS; see "Still the owner's to decide").

**Wild (1F):**
- *Grass/ground*
  - S/M, any time, Lv 54-57: Golbat 70%, A-Dugtrio 30%. Only as a called helper: Crobat
  - US/UM, day; night, Lv 56-59: Golbat 40%, A-Dugtrio 30%, Druddigon 15%, Noivern 15%. Only as a called helper: Crobat
**Trainers (1F):**
- S/M: **Backpacker Maria** Emolga 57; **Hiker Travis** A-Dugtrio 56, Mudsdale 57
- US/UM: **Veteran Leticia** Ribombee 61, Bewear 61; **Backpacker Maria** Manectric 59; **Hiker Travis** A-Dugtrio 59, Mudsdale 59
**Item checklist (1F)** (found, given and hidden):
- S/M: Elixir, Star Piece, TM26, Terrain Extender
- US/UM: HP Up, Power Weight, TM26, Terrain Extender
**Wild (B1F):**
- *Grass/ground*
  - S/M, any time, Lv 54-57: Golbat 70%, A-Dugtrio 30%. Only as a called helper: Crobat
  - US/UM, any time, Lv 56-59: Noivern 40%, Druddigon 20%, Golbat 20%, A-Dugtrio 20%. Only as a called helper: Crobat
- *Seen standing there*
  - S/M, any time: Guzzlord
  - US/UM, any time: Zygarde 60
**Item checklist (B1F)** (found, given and hidden):
- S/M: Adrenaline Orb, Big Nugget, Life Orb, Light Ball
- US/UM: Adrenaline Orb, Big Nugget, Light Ball, Toxic Orb

## Poni Coast
- **Fire Ash:** no. **Joins:** S Poni Plains, N Poni Gauntlet. **Size:** about 3x2 screens.
- **Look:** a bare sandy shelf high above the sea; no grass at all: POKéMON burst out of the dust clouds that race over the ground.
- **Items:** TM97 on a ledge, Comet Shard or Power Bracer, hidden Max Revive; photo ledge.

**Wild:**
- *Rustling patch*
  - US/UM, any time, Lv 56-59: A-Dugtrio 100%
- *Grass/ground*
  - S/M, day, Lv 56-59: A-Dugtrio 100%
**Trainers:**
- S/M: **Sightseer Noriko** Ninetales 58, Exeggutor 59; **Sightseer Devin** Sandslash 58, Golem 59
- US/UM: **Sightseer Steve** Exeggutor 59; **Punk Girl Reika** A-Exeggutor 59; **Youth Athlete Anton** A-Sandslash 58; **Sightseer Devin** Geodude 59, Graveler 59, Golem 59; **Sightseer Noriko** Ninetales 59, Sandslash 59; **Firefighter Aiden** Octillery 60, Clawitzer 60
**Item checklist** (found, given and hidden):
- S/M: Comet Shard, Max Revive, TM97
- US/UM: Max Revive, Power Bracer, TM97

## Poni Gauntlet
- **Fire Ash:** no. **Joins:** S Poni Coast, N Battle Tree. **Size:** about 2 wide by 5 tall: one road N over long bridges between waterfalls.
- **Look:** green cliffs, white falls, stone bridges, flags of the Battle Tree at the end.
- **Rule:** it is a gauntlet: the trainers stand on the bridges and cannot be walked round.
- **Items:** Guard Spec., Misty Seed, Big Pearl or Metal Coat, Max Elixir, Power Band, Full Restore; hidden PP Up. MINA fights here after the League (Bottle Cap). By the N end: trade BEWEAR for TALONFLAME (S/M) or TAUROS (US/UM).

**Wild:**
- *Grass/ground*
  - S/M, day, Lv 56-59: Pelipper 30%, Gumshoos 30%, Granbull 20%, Golduck 15%, Bewear 5%
  - S/M, night, Lv 56-59: Pelipper 30%, A-Raticate 30%, Granbull 20%, Golduck 15%, Bewear 5%
  - US/UM, any time, Lv 58-61: Pelipper 25%, Granbull 20%, Lickitung 20%, Inkay 15%, Golduck 10%, Bewear 10%
- *Fishing*
  - S/M, any time, Lv 10-59: Magikarp 59%, Barboach 40%, Dratini 1%. Only as a called helper: Gyarados, Whiscash, Dragonite, Dragonair
  - US/UM, any time, Lv 10-61: Magikarp 59%, Barboach 40%, Dratini 1%. Only as a called helper: Gyarados, Whiscash, Dragonite, Dragonair
- *Fishing, bubbling spot*
  - S/M, any time, Lv 10-59: Magikarp 50%, Barboach 40%, Dratini 10%. Only as a called helper: Dragonite, Gyarados, Whiscash, Dragonair
  - US/UM, any time, Lv 10-66: Magikarp 50%, Barboach 40%, Dratini 10%. Only as a called helper: Gyarados, Whiscash, Dragonite, Dragonair
- *Island Scan*
  - S/M, any time: Togekiss (Tuesday, Lv 59)
  - US/UM, any time: Rotom (Tuesday, Lv 61)
**Trainers:**
- S/M: **Scientist Kyle** Ditto 58, Porygon-Z 59; **Veteran Sheri** Weavile 61, Trevenant 61, Magmortar 61, Kommo-o 61; **Backpacker Yuho** Mimikyu 59; **Punk Guy Troy** Honchkrow 59; **Punk Girl Marie** Lycanroc 59; **Black Belt Tracy** Pangoro 60, Machamp 60; **Veteran Tsunekazu** Wishiwashi 61, Electivire 61, Turtonator 61; **Veteran Nobuko** Comfey 61, Alomomola 61, Lilligant 61; **Captain Mina** Klefki 61, Granbull 61, Shiinotic 61, Wigglytuff 61, Ribombee 61 (holds Fairium Z)
- US/UM: **Scientist Kyle** Ditto 61, Porygon-Z 61; **Veteran Sheri** Jellicent 63, Pyroar 63, Froslass 63; **Backpacker Yuho** Ambipom 61; **Punk Guy Troy** Honchkrow 61; **Punk Girl Marie** Lycanroc 61; **Veteran Tsunekazu** Houndoom 63, Magmortar 63, Volcarona 63; **Veteran Nobuko** Comfey 63, Whimsicott 63, Lilligant 63; **Black Belt Tracy** Hawlucha 62, Machamp 62
**Item checklist** (found, given and hidden):
- S/M: Big Pearl, Bottle Cap, Guard Spec., Max Elixir, Misty Seed
- US/UM: Full Restore, Guard Spec., Metal Coat, Misty Seed, PP Up, Power Band

## Battle Tree
- **Fire Ash:** no. **Joins:** S Poni Gauntlet. **Size:** outside 2x2, inside hall 1.5x1.5, battle deck up in the branches 1x1.
- **Look:** one dead-looking giant tree, hollow, with lit windows, orange banners, wooden stairs; the battle deck is a platform among the leaves.
- **First visit:** RED and BLUE stand outside; pick one to fight. Prize: the other shakes hands and you get the mega stones of the old starters.
- **Rules:** Single, Double or Multi, all at Lv 50 or less, streaks. The 20th win brings the special trainer and opens the Super class, with a famous guest each tenth fight. For 10 BP a beaten trainer can be hired as a multi partner.
- **Streak presents (next day):** 5 wins Moomoo Milk, 10 PP Up, 20 Rare Candy, 30 Bottle Cap, 40 PP Max, 50 Ability Capsule in S/M and a Gold Bottle Cap in US/UM, 100 Lansat Berry, 200 Starf Berry.
- **BP shops:** evolution items 32; mega stones 64; battle items 48; the full list is below. US/UM: a BP tutor (Liquidation, Outrage, Sky Attack, Throat Chop, Gunk Shot, Superpower 16; Foul Play, Super Fang, Stomping Tantrum, Earth Power, Dual Chop, Heat Wave, Hyper Voice, Knock Off, Dragon Pulse 12; Gastro Acid, Skill Swap, Drain Punch 8). A judge gives a PC tool for checking inborn strength after 20 hatched eggs.

**Trainers:**
- S/M: **Pokémon Trainer Red** Pikachu 70, Lapras 65, Snorlax 65, Venusaur 66, Charizard 66, Blastoise 66 (holds Light Ball); **Pokémon Trainer Blue** Alakazam 65, Machamp 65, Aerodactyl 65, Exeggutor 65, Arcanine 65, Gyarados 65
- US/UM: **Pokémon Trainer Red** Pikachu 74, Lapras 69, Snorlax 69, Venusaur 70, Charizard 70, Blastoise 70 (holds Light Ball); **Pokémon Trainer Blue** Alakazam 69, Machamp 69, Aerodactyl 69, Exeggutor 69, Arcanine 69, Gyarados 69
**Item checklist** (found, given and hidden):
- both pairs: Ability Capsule, Blastoisinite, Bottle Cap, Charizardite X, Charizardite Y, Lansat Berry, Moomoo Milk, PP Max, PP Up, Rare Candy, Starf Berry, Venusaurite
**Shop stock:**
- S/M: Battle Tree Shop Left, King's Rock 32BP, Deep Sea Tooth 32BP, Deep Sea Scale 32BP, Dragon Scale 32BP, Upgrade 32BP, Dubious Disc 32BP, Protector 32BP, Electirizer 32BP, Magmarizer 32BP, Reaper Cloth 32BP, Whipped Dream 32BP, Sachet 32BP, Battle Tree Shop Middle, Toxic Orb 16BP, Flame Orb 16BP, Iron Ball 16BP, Ring Target 16BP, White Herb 32BP, Mental Herb 32BP, Power Herb 32BP, Focus Sash 32BP, Air Balloon 32BP, Red Card 32BP, Eject Button 32BP, Weakness Policy 32BP, Choice Band 48BP, Choice Specs 48BP, Choice Scarf 48BP, Life Orb 48BP, Rocky Helmet 48BP, Assault Vest 48BP, Safety Goggles 48BP, Terrain Extender 48BP, Protective Pads 48BP, Battle Tree Shop Right, Gengarite 64BP, Scizorite 64BP, Pinsirite 64BP, Aerodactylite 64BP, Lucarionite 64BP, Kangaskhanite 64BP, Gyaradosite 64BP, Absolite 64BP, Alakazite 64BP, Garchompite 64BP, Sablenite 64BP, Metagrossite 64BP, Sharpedonite 64BP, Slowbronite 64BP, Glalitite 64BP, Salamencite 64BP
- US/UM: Left Counter, King's Rock 32BP, Deep Sea Tooth 32BP, Deep Sea Scale 32BP, Dragon Scale 32BP, Upgrade 32BP, Dubious Disc 32BP, Protector 32BP, Electirizer 32BP, Magmarizer 32BP, Reaper Cloth 32BP, Whipped Dream 32BP, Sachet 32BP, Middle Counter, Toxic Orb 16BP, Flame Orb 16BP, Iron Ball 16BP, Ring Target 16BP, White Herb 24BP, Mental Herb 24BP, Power Herb 24BP, Focus Sash 32BP, Air Balloon 32BP, Red Card 32BP, Eject Button 32BP, Weakness Policy 32BP, Choice Band 48BP, Choice Specs 48BP, Choice Scarf 48BP, Life Orb 48BP, Rocky Helmet 48BP, Assault Vest 48BP, Safety Goggles 48BP, Terrain Extender 48BP, Protective Pads 48BP, Right Counter, Absolite 64BP, Galladite 64BP, Glalitite 64BP, Pinsirite 64BP, Garchompite 64BP, Kangaskhanite 64BP, Gyaradosite 64BP, Mawilite 64BP, Gengarite 64BP, Gardevoirite 64BP, Sharpedonite 64BP, Sceptilite 64BP, Banettite 64BP, Beedrillite 64BP, Audinite 64BP, Medichamite 64BP, Altarianite 64BP, Ampharosite 64BP, Steelixite 64BP, Cameruptite 64BP, Blazikenite 64BP, Scizorite 64BP, Tyranitarite 64BP, Pidgeotite 64BP, Alakazite 64BP, Aerodactylite 64BP, Heracronite 64BP, Houndoominite 64BP, Salamencite 64BP, Aggronite 64BP, Lopunnite 64BP, Mewtwonite X 64BP, Mewtwonite Y 64BP, Metagrossite 64BP, Slowbronite 64BP, Sablenite 64BP, Abomasite 64BP, Manectite 64BP, Swampertite 64BP, Latiasite 64BP, Latiosite 64BP, Lucarionite 64BP

# ULTRA SPACE (the worlds behind the wormholes)

Reached only through the hole above the altar on Poni. S/M has one such place; US/UM has a flight between many. None of the worlds joins to another: each is a single map with its own way home.

```
   [ALTAR on Poni]
        |  hole
  (S/M) +--> Ultra Space: LUSAMINE and GUZMA among the NIHILEGO     (the same place as Ultra Deep Sea)
        |
 (US/UM)+==> THE FLIGHT (you ride SOLGALEO or LUNALA)
              |  white hole, first flight   --> ULTRA MEGALOPOLIS --N--> MEGALO TOWER
              |  white holes, later flights --> the beast worlds:
              |        Deep Sea | Jungle (US) / Desert (UM) | Plant | Forest (US) / Crater (UM) | Ruin
              |  blue  --> Ultra Space Wilds: Water
              |  red   --> Ultra Space Wilds: Cliff
              |  green --> Ultra Space Wilds: Forest
              |  yellow -> Ultra Space Wilds: Cave
              every place has the hole you came by: touch it to go back to the altar
```

## The flight (US/UM)
- A tunnel of light seen from behind; you ride LUNALA in US and SOLGALEO in UM and steer sideways. Orange balls give speed, blue electric balls take it away; speed falls by itself. Holes float by and pull you in when near.
- The further you have flown, the rarer the hole: common ones at first, holes with rings and bright rims from about 1000 light years, the best odds from several thousand on. A hole's look has four steps of show, the top one with the best chance of a shining or rare POKéMON.
- White means a beast world, the other four colours the Wilds. The very first flight has only the white hole to the city.
- For a 2D game: a side-scrolling or top-down dodge with a distance counter gives the same choice (short and safe or long and rare). Our suggestion, not a fact.
- **Kanto shapes:** PIKACHU, EXEGGCUTE and CUBONE that evolve in any of these places take their Kanto forms.
- **Fire Ash:** nothing for the flight.

All the beast worlds and the Wilds are reached the same way: a hole at the end of a flight from the Altar, and the same hole back. None joins another.

## Ultra Deep Sea (also the Ultra Space of Sun and Moon)
- **Fire Ash:** yes, 923 Ultra Deep Space (70x35). **Size:** about 3x2 screens: one bent corridor with a wide end.
- **Look:** deep blue cave of glassy rock, pale growths like coral, glowing dust in the air, a shining tree-like shape, NIHILEGO drifting in the back; an empty chair at the end (US/UM).
- **S/M story:** GUZMA sits beaten by the entrance and begs you to turn back. LUSAMINE stands with her beasts; she lets NIHILEGO swallow her and fights as one with it: five POKéMON at Lv 50, each with raised stats (which stat for which: unsure). LILLIE speaks her mind, SOLGALEO or LUNALA breaks the bond, everyone goes home.
- **US/UM:** NIHILEGO Lv 60 waits at the end, once per visit.

*(No wild Pokemon, trainers or shop recorded here.)*

**Wild:**
- *Seen standing there*
  - US/UM, any time: Nihilego 60

## Ultra Jungle (US)
- **Fire Ash:** no. **Size:** about 3x3 screens: climb from tree to tree on vines to the tallest crown.
- **Look:** huge trunks tied together by vines, red sky, a volcano behind. The volcano goes off and BUZZWOLE Lv 60 leaps down to meet you.

**Wild:**
- *Seen standing there*
  - US, any time: Buzzwole 60

## Ultra Desert (UM)
- **Fire Ash:** no. **Size:** about 3x3 screens; rubble for MUDSDALE, stone blocks to push with MACHAMP.
- **Look:** pale sand, tall rock towers with doors and windows cut in them like houses or nests, a hot white sky. PHEROMOSA Lv 60 at the end.

**Wild:**
- *Seen standing there*
  - UM, any time: Pheromosa 60

## Ultra Plant (US/UM)
- **Fire Ash:** no. **Size:** about 3x3 screens; the ground itself is shaped like XURKITREE, with arms.
- **Look:** black ground, dark violet sky, tall growths like cables and pylons, lightning striking all round, many XURKITREE far off standing like trees.
- **Items:** six hidden Thunder Stones: S of the hole, far E of it, the middle of the middle part, and W, N and E of the beast.
- XURKITREE Lv 60 at the top is struck by lightning, then attacks.

**Wild:**
- *Seen standing there*
  - US/UM, any time: Xurkitree 60
**Item checklist** (found, given and hidden):
- US/UM: Thunder Stone x6

## Ultra Forest (US)
- **Fire Ash:** no. **Size:** about 2x3 screens: one winding path.
- **Look:** golden autumn wood, flowers folded like paper KARTANA. People in the dress of an old warrior country live here: two fight with KARTANA Lv 48, a third says you may catch or beat the one ahead.
- KARTANA Lv 60 looks at a boulder and cuts it clean in two, then turns to you.

**Wild:**
- *Seen standing there*
  - US, any time: Kartana 60
**Trainers:**
- US/UM: **Ultra Forest Kartenvoy** Kartana 48 *or* Kartana 48

## Ultra Crater (UM)
- **Fire Ash:** no. **Size:** about 3x2 screens: a few small round craters to walk in and out of.
- **Look:** grey-green moon ground, stars, bamboo-like towers that prove to be CELESTEELA standing still (the look of the towers: unsure). CELESTEELA Lv 60 rises out of the earth at the end.

**Wild:**
- *Seen standing there*
  - UM, any time: Celesteela 60

## Ultra Ruin (US/UM)
- **Fire Ash:** yes, 942 (30x30). **Size:** about 3x3 screens.
- **Look:** Hau'oli City far in some other future: snapped towers, dead street lamps, sand, dirty yellow sky; bits of the real city's shopping street can be recognised.
- One person in a sealed suit tells that everybody has left the planet because of the thing they call Mr Glutton. GUZZLORD Lv 60 eats at the end of the street.

**Wild:**
- *Seen standing there*
  - US/UM, any time: Guzzlord 60

## Ultra Megalopolis (US/UM)
- **Fire Ash:** no. **Joins:** hole at the S end, N to Megalo Tower. **Size:** the city is only a backdrop: one path about 1.5x5 screens.
- **Look:** a black city under a black sky, blue-white and violet neon lines, slim towers, one huge tower in the middle that is the only real light. NECROZMA took the light of this world long ago; people hide indoors, so the streets are empty apart from the RECON SQUAD.
- **Story:** the squad lead you N. On later visits they stand here and can change which beast you ride home on. If you did not take POIPOLE from them on the tower, they still give it here.

**Wild:**
- *Special*
  - US/UM, any time: Poipole 40 (only if you would not take it on Megalo Tower)

## Megalo Tower (US/UM)
- **Fire Ash:** no. **Joins:** S Ultra Megalopolis. **Size:** about 1.5x4 screens: ramps up to a round roof.
- **Fight:** ULTRA NECROZMA Lv 60, all its stats lifted, cannot be caught. Photon Geyser, Smart Strike, Power Gem, Dragon Pulse. The hardest single fight of the story. When it falls it gives back the light and frees the swallowed beast; the party is healed and the squad give you a POIPOLE Lv 40 (Charm, Venom Drench, Nasty Plot, Poison Jab).

**Wild:**
- *Special*
  - US/UM, any time: Poipole 40 (gift)

## Ultra Space Wilds (US/UM)
- **Fire Ash:** no. Four small maps, each about 1.5x1.5 screens, with one POKéMON in the middle; walk up to it to fight.
 - **Water** (blue): a pool under a waterfall. **Cliff** (red): a high rock shelf in the wind. **Forest** (green): a flower field at the edge of a wood. **Cave** (yellow): a dim hall of rock.
- The lists below are everything recorded, the ordinary ones by their hole's show level; for the old legendaries see "Legendaries".

**Wild (Forest):**
- *Seen standing there*
  - US, any time: Nuzleaf 60, Grumpig 60, Drapion 60, Audino 60, Heliolisk 60, Mewtwo 60, Raikou 60, Dialga 60, Cobalion 60, Terrakion 60, Virizion 60, Reshiram 60, Xerneas 60
  - UM, any time: Nuzleaf 60, Grumpig 60, Drapion 60, Audino 60, Heliolisk 60, Mewtwo 60, Entei 60, Cobalion 60, Terrakion 60, Virizion 60, Zekrom 60
**Wild (Water):**
- *Seen standing there*
  - US, any time: Quagsire 60, Lombre 60, Floatzel 60, Stunfisk 60, Barbaracle 60, Suicune, Latios 60, Uxie 60, Mesprit 60, Azelf 60, Kyurem
  - UM, any time: Quagsire 60, Lombre 60, Floatzel 60, Stunfisk 60, Barbaracle 60, Suicune, Lugia 60, Latias 60, Kyogre 60, Uxie 60, Mesprit 60, Azelf 60, Kyurem
**Wild (Cave):**
- *Seen standing there*
  - US, any time: Magcargo 60, Medicham 60, Hippowdon 60, Abomasnow 60, Crustle 60, Regirock 60, Regice 60, Registeel 60, Groudon 60, Heatran 60, Giratina
  - UM, any time: Magcargo 60, Medicham 60, Hippowdon 60, Abomasnow 60, Crustle 60, Regirock 60, Regice 60, Registeel 60, Palkia 60, Regigigas 60, Giratina
**Wild (Cliff):**
- *Seen standing there*
  - US, any time: Swellow 60, Altaria 60, Yanmega 60, Sigilyph 60, Swanna 60, Articuno 60, Zapdos 60, Moltres 60, Ho-Oh 60, Rayquaza, Cresselia 60, Tornadus 60, Landorus
  - UM, any time: Swellow 60, Altaria 60, Yanmega 60, Sigilyph 60, Swanna 60, Articuno 60, Zapdos 60, Moltres 60, Rayquaza, Cresselia 60, Thundurus 60, Landorus, Yveltal 60

# TEAM ROCKET'S CASTLE (US/UM, after the League)

LUSAMINE's mansion in Aether Paradise, turned by TEAM RAINBOW ROCKET into a castle. There is no way back in once GIOVANNI is beaten; the sweeper outside hands over any item you left behind. The bosses are men from other worlds, where each one's plan came off; so each has the legendary POKéMON he was after.

- **Fire Ash:** none.
- **Look:** outside, a dark brick castle with red light behind it and a big R banner. Inside, black floors with thin glowing blue-green grid lines, dark walls lit red, round blue warp panels, tall black double doors with the R. Ordinary rooms are about 6x7 tiles; boss rooms about 9x9 with a raised square floor edged in the boss's colour and two white pillars of light.

```
                      [ Preservation Room: GIOVANNI ]
                                 |  warp
                         [ LUSAMINE's ROOM: GHETSIS ]
                                 |  mirror door, opens with the Galactic Key
 2F   [LEFT WING: arrows]--------+--------[RIGHT WING: PERSIAN statues]
        5 rooms, CYRUS       (upper hall)       5 rooms, LYSANDRE
                                 |  card key
 1F   [LEFT WING: warp maze]--[MAIN HALL]--[RIGHT WING: memory floor]
        10 rooms, ARCHIE         |               6 rooms, MAXIE
                              S door
                                 |
                      court of Aether Paradise
```

| Wing | Puzzle | Boss room | Boss |
|---|---|---|---|
| 1F left | ten rooms joined by warp panels, wrong ones send you back; one room is a line of grunts with a panel behind each; fake item balls are ELECTRODE Lv 60 | blue edge, painting of the sea | ARCHIE, team Lv 64 and KYOGRE 66 |
| 1F right | a memory game: press the button in the middle, watch which floor panels (flower shapes) light up, then step on them in the same order; right order wakes the warp panel. Rooms 2, 3 and 4 each have a longer one; in room 3 a grunt who will not fight tries to put you off. Red posts close the way meanwhile | red edge, painting of a volcano, switch behind the painting | MAXIE, team 64 and GROUDON 66 |
| 2F right | red PERSIAN and MEOWTH statues: their gaze (pink arrows) throws you back to the door; a button on each back turns it | orange edge, a blue and an orange wall button: he makes you choose one, but either leads to the fight; press the other one afterwards | LYSANDRE, team 65, mega GYARADOS, XERNEAS (US) or YVELTAL (UM) 67 |
| 2F left | red arrow floor: a step on one slides you until a wall or the next arrow | grey edge, yellow G, wall panel that holds the Galactic Key | CYRUS, team 65 and DIALGA (US) or PALKIA (UM) 67 |
| Middle | none | red curtains, black chairs, big mirror | GHETSIS 66 and ZEKROM or RESHIRAM 68 (US ZEKROM, UM RESHIRAM); beaten, he threatens LILLIE to get your balls; COLRESS walks in with a machine that sends people back to their own world, and he is gone |
| End | none | dark hall, huge red wall with an R | GIOVANNI 68 and MEWTWO 70, which mega evolves (US X, UM Y) |

- **Warp maze in the 1F left wing, in short:** the ambush room has panels NW, bottom left and bottom right. The loop through NW holds the ELECTRODE ball and the Iron Ball and comes back; bottom left leads to the room with the wall of grunts, seven panels cut into a left, a middle and a right part. Upper left is a dead end, bottom left goes to the middle, N from there runs through three rooms (Guard Spec.) back to the same room, S goes to the left part; its bottom right panel starts the true way: PERSIAN room, second ELECTRODE, GOLBAT room, Rare Candy corner, Max Potion corner, a room of four panels (S dead end, N a Revive, W the hall before ARCHIE).
- **Items:** listed per room below; the left-wing ones above (Guard Spec., Rare Candy, Max Potion, Revive) come from a walkthrough and are not in the room lists. Two easy ones to miss: Cell Battery in the statue wing, Zinc and HP Up in the arrow wing.
- **Going in:** four grunts along Aether's main building, then a double beside LILLIE (her CLEFAIRY) against FABA and a worker, then a double beside GUZMA at the castle door. LILLIE then stays in the bedroom and heals the party whenever asked. ARCHIE and MAXIE each have a switch behind the painting in their rooms. In the games they can be done in either order; **ours have one order**: ARCHIE, whose switch lowers the red posts before the right wing; MAXIE, whose switch brings the grunt with the card key for the stairs; LYSANDRE, whose switch turns the arrow floor of the left wing the right way; CYRUS, whose Galactic Key opens the mirror in the bedroom; GHETSIS; GIOVANNI. LILLIE's healing and the way out by the S door are open all the time.
- **The end:** GIOVANNI has knocked LUSAMINE out and wants an army of ULTRA BEASTS; he offers you a place and fights whatever the answer. He takes the loss calmly and steps aside. COLRESS turns the castle back into the mansion; FABA pretends he was helping and ends up a trainee; WICKE pays 55 Big Nuggets; GIOVANNI is last seen choosing another world.

**Trainers (Main Building):**
- US/UM: **Pokémon Trainer Guzma** Golisopod 64, Vikavolt 64, Pinsir 64, Masquerain 64, Scizor 64; **Team Rainbow Rocket Grunt** Raticate 62 *or* Fearow 62
**Trainers (Lusamine's Room):**
- US/UM: **Team Plasma Ghetsis** Cofagrigus 66, Bouffalant 66, Bisharp 66, Hydreigon 66, Zekrom 68 *or* Cofagrigus 66, Bouffalant 66, Bisharp 66, Hydreigon 66, Reshiram 68
**Trainers (Left Access Room 2):**
- US/UM: **Team Rainbow Rocket Grunt** Tentacruel 62
**Wild (Left Access Room 3):**
- *Seen standing there*
  - US/UM, any time: Electrode 60
**Trainers (Left Access Room 3):**
- US/UM: **Team Rainbow Rocket Grunt** Arbok 62
**Trainers (Left Access Room 4):**
- US/UM: **Team Rainbow Rocket Grunt** Primeape 62
**Trainers (Left Access Room 6):**
- US/UM: **Team Rainbow Rocket Grunt** Hypno 62
**Item checklist (Left Access Room 6)** (found, given and hidden):
- US/UM: Iron Ball
**Trainers (Left Access Room 8):**
- US/UM: **Team Rainbow Rocket Grunt** Raticate 62
**Trainers (Left Access Room 9):**
- US/UM: **Team Rainbow Rocket Grunt** Arbok 62
**Trainers (Left Access Room 10):**
- US/UM: **Team Rainbow Rocket Grunt** Fearow 62 *or* Muk 62
**Item checklist (Left Access Room 10)** (found, given and hidden):
- US/UM: Full Restore
**Trainers (Archie's Room):**
- US/UM: **Team Aqua Archie** Mightyena 64, Crobat 64, Muk 64, Sharpedo 64, Kyogre 66
**Trainers (Right Access Room 2):**
- US/UM: **Team Rainbow Rocket Grunt** Golbat 62
**Item checklist (Right Access Room 3)** (found, given and hidden):
- US/UM: Full Heal
**Trainers (Right Access Room 4):**
- US/UM: **Team Rainbow Rocket Grunt** Muk 62 *or* Tentacruel 62, Persian 62
**Wild (Right Access Room 5):**
- *Seen standing there*
  - US/UM, any time: Electrode 60
**Trainers (Right Access Room 5):**
- US/UM: **Team Rainbow Rocket Grunt** Muk 62
**Item checklist (Right Access Room 5)** (found, given and hidden):
- US/UM: X Attack
**Trainers (Right Access Room 6):**
- US/UM: **Team Rainbow Rocket Grunt** Haunter 62 *or* Hypno 62
**Item checklist (Right Access Room 6)** (found, given and hidden):
- US/UM: Full Restore
**Trainers (Maxie's Room):**
- US/UM: **Team Magma Maxie** Mightyena 64, Crobat 64, Weezing 64, Camerupt 64, Groudon 66
**Trainers (2F Left Room 1):**
- US/UM: **Team Rainbow Rocket Grunt** Fearow 62
**Trainers (2F Left Room 2):**
- US/UM: **Team Rainbow Rocket Grunt** Haunter 62
**Item checklist (2F Left Room 2)** (found, given and hidden):
- US/UM: Revive
**Trainers (2F Left Room 3):**
- US/UM: **Team Rainbow Rocket Grunt** Raticate 62
**Item checklist (2F Left Room 3)** (found, given and hidden):
- US/UM: Zinc
**Item checklist (2F Left Room 4)** (found, given and hidden):
- US/UM: HP Up
**Trainers (2F Left Room 5):**
- US/UM: **Team Rainbow Rocket Grunt** Hypno 62 *or* Arbok 62, Golbat 62
**Item checklist (2F Left Room 5)** (found, given and hidden):
- US/UM: Hyper Potion
**Trainers (Cyrus' Room):**
- US/UM: **Team Galactic Cyrus** Houndoom 65, Honchkrow 65, Crobat 65, Weavile 65, Dialga 67 *or* Houndoom 65, Honchkrow 65, Crobat 65, Weavile 65, Palkia 67
**Item checklist (Cyrus' Room)** (found, given and hidden):
- US/UM: Galactic Key
**Trainers (2F Right Room 1):**
- US/UM: **Team Rainbow Rocket Grunt** Muk 62
**Trainers (2F Right Room 2):**
- US/UM: **Team Rainbow Rocket Grunt** Persian 62
**Item checklist (2F Right Room 2)** (found, given and hidden):
- US/UM: Calcium
**Trainers (2F Right Room 3):**
- US/UM: **Team Rainbow Rocket Grunt** Arbok 62
**Item checklist (2F Right Room 3)** (found, given and hidden):
- US/UM: PP Up
**Item checklist (2F Right Room 4)** (found, given and hidden):
- US/UM: Cell Battery
**Trainers (2F Right Room 5):**
- US/UM: **Team Rainbow Rocket Grunt** Muk 62, Fearow 62 *or* Tentacruel 62
**Item checklist (2F Right Room 5)** (found, given and hidden):
- US/UM: Max Revive
**Trainers (Lysandre's Room):**
- US/UM: **Team Flare Lysandre** Mienshao 65, Pyroar 65, Honchkrow 65, Gyarados 65, Xerneas 67 (holds Gyaradosite) *or* Mienshao 65, Pyroar 65, Honchkrow 65, Gyarados 65, Yveltal 67 (holds Gyaradosite)
**Trainers (Preservation Room):**
- US/UM: **Team Rainbow Rocket Giovanni** Dugtrio 68, Nidoking 68, Nidoqueen 68, Rhyperior 68, Mewtwo 70 (holds Smooth Rock, Mewtwonite X) *or* Dugtrio 68, Nidoking 68, Nidoqueen 68, Rhyperior 68, Mewtwo 70 (holds Smooth Rock, Mewtwonite Y)

# THE STORY, SCENE BY SCENE

Told once for both pairs. **[S/M]** and **[US/UM]** mark what only one pair has. The number of a scene is only our count.

**The one telling we build**
| Scenes | Ours |
|---|---|
| 0 | the S.S. ANNE at the Marina; KUKUI on the pier; the captain says he will wait |
| 1, 2, 3 | as told, with the bridge: you deal with one SPEAROW yourself |
| 4, 5 | S/M's: HALA offers the starters at Iki Town and HAU fights you there. No ambush on Route 1 |
| 6 | the school wants a CHAMPION as a guest: you are asked to show the class a fight, not to learn one |
| 7 to 37 | as told, with everything marked US/UM |
| 38 | the squad's test and the canyon's trial; HAPU's grand trial waits for 44 |
| 39 | by day SOLGALEO, by night LUNALA |
| 40 | left out (see the decisions) |
| 41 to 45 | as told; S/M's HAU before the door of 45 is dropped, since he has the throne |
| 46 | HAU. KUKUI comes later, among those who want your title |
| 47 | the feast, and LILLIE's walk to TAPU KOKO |
| 49 | GLADION leaves, LILLIE stays (48 is dropped) |
| 50, 53, 54, 56 | after the League, **in one order**: the feast (47, 49), the loose beasts in Poni Grove (53), RAINBOW ROCKET (54), the beast hunt (50), RED and BLUE at the Battle Tree (56). "Choke points" says what holds each back |
| 52, 55, and the guardians and side quests of 56 | beside that road, open from the title on, in any order: nothing hangs on them |
| 51 | dropped: NECROZMA is met on the climb |

A player who has done other regions first changes nothing here: nobody asks, and nobody knows.

**Melemele**
1. *Aether Paradise, before you arrive.* A girl in white runs through a bright corridor with a bag; guards corner her; a small creature in the bag flashes and both vanish.
2. *Your house.* You have just moved from Kanto with your mother and her MEOWTH. Professor KUKUI turns up at the door and takes you up the hill to Iki Town. *(Ours: he meets you off the S.S. ANNE at the Marina and walks you through the city and past the school to your lodging, then up the hill. The TAUROS already stands in the road to Route 2.)*
3. **[S/M]** *Mahalo Trail, Plank Bridge.* The girl, LILLIE, begs you to save her creature NEBBY (COSMOG) from three SPEAROW on the bridge. The bridge breaks, TAPU KOKO catches you all, and a sparkling stone is left in your hand.
4. **[US/UM]** *Route 1 first.* You try to walk into the tall grass, wild POKéMON come at you, and you pick one of three starters there; HAU takes the one weak to yours and fights you on the road. Then Iki Town and the same bridge scene (here you fight one SPEAROW yourself). The festival is the next night.
5. *Iki Town.* **[S/M]** HALA offers the three starters: you and HAU each take one (HAU the one weak to yours). HAU fights you. HALA sees the stone and offers to make it into a Z-Ring.
6. *Trainers' School.* Four trainers and teacher EMILY teach the rules; ILIMA comes to look at you.
7. *Iki Town, night.* The festival: you and HAU fight before the island's guardian. You get the Z-Ring and are told to walk the island challenge. **[US/UM]** Two strangers in odd suits, the ULTRA RECON SQUAD, watch and ask about the light.
8. *Hau'oli City.* A tour with LILLIE and HAU (first malasada). Two Skull grunts try to rob ILIMA; you see them off and ILIMA tests you. HALA leads the TAUROS out of the road.
9. *Route 2, Berry Fields, Verdant Cavern.* A quarrel with grunts over berries, then ILIMA's trial.
10. *Route 3, Melemele Meadow, Seaward Cave, Kala'e Bay.* HAU fights you at the turning; NEBBY has run off into the flowers and is found (**[US/UM]** the search goes on through the cave).
11. *Iki Town.* Grand trial against HALA. TAUROS joins the Ride Pager. KUKUI sails you all to Akala in his old boat.

**Akala**
12. *Heahea City.* OLIVIA and MALLOW greet you. SINA and DEXIO, two agents of a Kalos professor, test you at the hotel.
13. *Paniola Town and Ranch.* HAU fights you in the street; MALLOW lends STOUTLAND.
14. *Route 5.* HAU has lost to GLADION, a boy hired by TEAM SKULL who has a masked POKéMON, TYPE: NULL. He fights you, then walks off, laughed at by the grunts.
15. *Brooklet Hill.* LANA's trial; LAPRAS. **[US/UM]** The squad, much taken with a SUDOWOODO that is not a tree, test you with POIPOLE at the ranch.
16. *Route 6, Royal Avenue.* You help HAPU against grunts. The MASKED ROYAL's four-way fight with HAU and GLADION; KIAWE invites you up his volcano.
17. *Wela Volcano.* KIAWE's trial; CHARIZARD for flying.
18. *Route 8, Lush Jungle.* MALLOW's trial. KUKUI then sends you back to the Dimensional Research Lab in Heahea, where his wife, Professor BURNET, tells you and LILLIE about Ultra Wormholes.
19. *Diglett's Tunnel, Konikoni City, Memorial Hill, Akala Outskirts.* Skull bother POKéMON; the first Aether people; PLUMERIA steps in for her "little brothers".
20. *Ruins of Life.* Grand trial against OLIVIA.
21. *Hano Grand Resort.* FABA invites you and HAU to Aether Paradise.
22. *Aether Paradise.* WICKE and LUSAMINE show the refuge; the first beast comes through a tear and you drive it back.

**Ula'ula**
23. *Malie City.* A fight with HAU on the pier; LILLIE looks up the legend of the sun and moon beasts in the library, where ACEROLA lends the old book.
24. *Malie Garden, Route 10, Mount Hokulani.* KUKUI tells of his plan for a League. Up the mountain by bus: MOLAYNE, his old friend, then SOPHOCLES's trial.
25. *Malie Garden.* TEAM SKULL block the bridge; their boss GUZMA, an old rival of KUKUI, fights you and loses.
26. *Route 12 to Route 13.* HAPU lends MUDSDALE. GLADION warns you about COSMOG.
27. *Tapu Village, Route 14, the old Megamart.* ACEROLA's trial among the dolls.
28. *Aether House.* PLUMERIA attacks; grunts carry off a child's YUNGOOS and leave word: come to Po Town alone.
29. *Route 17, Po Town, Shady House.* NANU opens the gate; you walk through a wrecked town, find the password and beat GUZMA in his bedroom.
30. *Aether House.* It was a trick: LILLIE is gone, taken by Aether. GLADION fights you in anger, then says he is her brother and LUSAMINE is their mother.
31. *Malie City, night.* Before the crossing NANU gives you your grand trial in the street.
32. *Aether Paradise.* The raid (scene list in that section). **[US/UM]** The squad side with LUSAMINE for now, and fight you in her hall. LUSAMINE uses up COSMOG to open the way; beasts show over all four islands and guardians and kahunas meet them; she and GUZMA cross over. COSMOG becomes a silent COSMOEM.

**Poni**
33. *Aether Paradise, morning.* LILLIE cuts her ties, ties up her hair and asks to walk with you. GLADION gives the Master Ball and one flute.
34. *Seafolk Village, Poni Wilds, Ancient Poni Path.* You look for the kahuna. HAPU rides by; she is not one yet.
35. *Ruins of Hope.* The guardian picks HAPU.
36. *Exeggutor Island.* The second flute; rain, and LILLIE's memory of her mother.
37. *Ancient Poni Path.* Two last grunts; PLUMERIA asks a favour.
38. *Vast Poni Canyon.* **[S/M]** HAPU's grand trial; **[US/UM]** the squad's last test. The trial of the canyon.
39. *The Altar.* You play the flutes. COSMOEM wakes as SOLGALEO or LUNALA.
40. **[S/M]** *Ultra Space.* GUZMA in fear; LUSAMINE joined with NIHILEGO; the fight; mother and daughter. Back at the altar the legendary beast asks to be caught.
41. **[US/UM]** *The Altar.* LUSAMINE and GUZMA are thrown back out by a dark thing: NECROZMA. It fuses with your beast, is beaten, and steals the light: the sky over Alola goes black. It flees through the hole, and the squad lend you the other beast to follow it.
42. **[US/UM]** *Ultra Megalopolis, Megalo Tower.* ULTRA NECROZMA on the roof. Beaten, it lets your beast go and falls, hurt, back into your world. The light returns. You are given POIPOLE.
43. **[US/UM]** *Seafolk Village and three islands.* MINA's trial: seven petals, gathered from the captains.
44. **[US/UM]** *Exeggutor Island.* HAPU's grand trial.

**The League and after**
45. *Mount Lanakila.* GLADION at the lift, then the ice caves. **[S/M]** HAU before the door. **[US/UM]** NECROZMA lies in the crater half way up; you share the light of your ring with it and may catch it (Lv 65); nobody goes higher before that. After that, if you like, LILLIE waits by the ruins on Mahalo Trail, where NEBBY asks to be caught (Lv 60).
46. *Alola's first League.* Four fights, then the throne: KUKUI himself **[S/M]** or HAU **[US/UM]**. You are the first champion.
47. *Iki Town, night.* A feast; everybody you met is there. **[S/M]** LILLIE takes you to TAPU KOKO, who wants a fight.
48. **[S/M]** *Hau'oli Marina, morning.* LILLIE sails for Kanto with her sick mother. HAU cries.
49. **[US/UM]** *The same morning.* It is GLADION who leaves to train abroad; LILLIE stays and becomes a trainer.

**After the League**
50. **[S/M]** LOOKER and ANABEL: the beast hunt (see "Legendaries"). 51. **[S/M]** NECROZMA in Ten Carat Hill. 52. **[S/M]** The mirrored world and a second COSMOG.
53. **[US/UM]** The squad ask you to deal with two loose beasts in Poni Grove; they give 5 Beast Balls and go home.
54. **[US/UM]** Episode RAINBOW ROCKET. 55. **[US/UM]** Flights to the old legendaries.
56. Both: the four guardians, the Battle Tree with RED and BLUE, title defences, ZYGARDE (source only: ours lives in KALOS), the side quests in "Everything else".

**What each side wants, in short**
- *LILLIE*: get NEBBY home; later, save her mother. She grows from hiding behind you to standing up to LUSAMINE.
- *GLADION*: ran away with TYPE: NULL so that Aether could not freeze it; wants to be strong enough to protect.
- *LUSAMINE*: lost her husband MOHN to a wormhole test, then lost herself in the beasts. In S/M she wants to live in their world; in US/UM she means to go and beat NECROZMA before it can come.
- *GUZMA*: never made captain; hates the old customs; serves LUSAMINE because she praised him.
- *HAU*: smiles through everything because he fears his grandfather's name; learns to want to win.
- *KUKUI*: wants the island challenge to end in a real League the world will respect.
- *RECON SQUAD*: from a world with no light; look for a way to give NECROZMA its light back or to stop it.

# THE ISLAND CHALLENGE

No gyms and no badges. On each island a trainer does the captains' **trials**, then fights the island's **kahuna** in a **grand trial**, and may cross to the next island. In place of a badge: a Z-Crystal from each trial and a stamp in the passport. In the source each stamp also raises the level up to which traded POKéMON obey (35, 50, 65, 80); ours has no use for that.
Rules that hold in all trials: nothing can be caught until the totem is beaten; the exits are shut while you are inside (you may give up and start over); a **totem** is a bigger one of its kind with a glowing aura, one or more stats raised at the start, and it calls helpers one after another. After a trial the place becomes an ordinary area and its captain hands out a stack of balls or a ride.
Barricades: each trial place has a gate with trial guides in yellow shirts beside it; they heal the party.

**Order and prizes**

| # | Captain / kahuna | Type | Place | Prize | Opens |
|---|---|---|---|---|---|
| T1 | ILIMA | normal | Verdant Cavern, Route 2 | Normalium Z | Route 3, from both ends |
| K1 | HALA | fighting | Iki Town stage | Fightinium Z | TAUROS; the boat to Akala |
| T2 | LANA | water | Brooklet Hill | Waterium Z | LAPRAS; the SUDOWOODO between Paniola Ranch and Route 6 |
| T3 | KIAWE | fire | Wela Volcano Park | Firium Z | CHARIZARD (fly); the Dividing Peak Tunnel to Route 8 |
| T4 | MALLOW | grass | Lush Jungle | Grassium Z | Diglett's Tunnel |
| K2 | OLIVIA | rock | Ruins of Life | Rockium Z | Hano Resort, and from it Aether |
| T5 | SOPHOCLES | electric | Hokulani Observatory | Electrium Z | Route 11, S of Malie |
| T6 | ACEROLA | ghost | old Megamart, Route 14 | Ghostium Z | Route 15; Haina Desert |
| K3 | NANU | dark | Malie City, at night | Darkinium Z | GLADION's boat to the raid (Poni follows LUSAMINE) |
| T7 | none | dragon | Vast Poni Canyon | Dragonium Z | the Altar |
| K4 | HAPU | ground | S/M canyon mouth, before T7; US/UM Exeggutor Island, after T8 | Groundium Z | S/M the canyon; US/UM and ours Mount Lanakila |
| T8 (US/UM) | MINA | fairy | Seafolk Village and four islands | Fairium Z | K4, at the top of Exeggutor Island |
| T9 (US/UM) | ILIMA again | normal | Verdant Cavern, after the League | trial guide's clothes, then an Everstone | nothing: a side fight |

Other crystals come from people or stands: Flyinium (KAHILI's place, Ten Carat Hill), Poisonium (PLUMERIA), Buginium, Steelium, Psychium, Icium and so on. They are in the item lists of the places.

## Choke points

The one path through Alola, in 57 steps. The number is the step's place in the path. After each fight **one spot on the road on** is shut until it is won; the last column names every other way there is, and what shuts that. The machine's copy, with every road, is `tools/regions/ALOLA/chokes.json`; run `node tools/regions/chokes.mjs ALOLA` after any change and keep the two alike.

| Step | After whom | The shut road, and the spot | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|---|
| 4 | **TEAM SKULL at the harbour, then ILIMA's test** (Hau'oli City) | N end of Hau'oli's shopping street, where Route 2 begins | A stubborn TAUROS stands across the road at the N end of Hau'oli's shopping street. | HALA leads the TAUROS away once you have fought ILIMA. | Route 1 does reach Route 3, but the lower barrier there is down until the trial of ILIMA. The sea needs LAPRAS, and no shore of Route 2 can be landed on. |
| 5 | **ILIMA** (Verdant Cavern) | Route 2, N of the CENTER, at the turning E to Route 3 | A striped trial barrier with a guide in a yellow shirt, on the road past the CENTER of Route 2. | ILIMA's word after the totem; the guide lifts the barrier. | Route 3's other end, at the top of Route 1, has the same barrier and the same word opens it. Melemele Meadow, Seaward Cave and Kala'e Bay are reached only through Route 3 (Kala'e Bay by sea too: LAPRAS, much later). |
| 7 | **HALA** (Iki Town) | Hau'oli's Marina, the pier and the ferry desk | KUKUI's boat lies tied up at the Marina, and the ferry desk sells no ticket to anyone without HALA's stamp. | The 1st stamp. KUKUI casts off; from then on the ferry to Heahea sails too. | MANTINE at Big Wave Beach carries nobody without the stamp. No water joins two islands. FLY knows no place on Akala yet. The S.S. ANNE goes to KANTO only. |
| 9 | **LANA** (Brooklet Hill) | Paniola Ranch, the SE gate to Route 6 | Three SUDOWOODO stand like a hedge across the ranch's gate to Route 6. | LANA's sprinkling can, lent after her trial: they run from the water. | Heahea's street to Route 6 has the man with the STOUTLAND, who makes room only once the three have run. Paniola Town's E yard is walled off from the town. The cliff in the middle of Route 5 is sheer: no ROCK CLIMB, no ledge up. |
| 11 | **KIAWE** (Wela Volcano Park) | Route 7, the S mouth of the Dividing Peak Tunnel | A trial barrier across the S mouth of the tunnel, with a guide beside it. | KIAWE's word after the totem. | Route 7's bay is closed by reefs and does not touch Route 8's shore. Route 5's upper half is above the sheer cliff. CHARIZARD lands only where you have stood. |
| 12 | **MALLOW** (Lush Jungle) | Heahea City, the door of Diglett's Tunnel at its S edge | OLIVIA stands in the tunnel door at the edge of Heahea and asks to see three crystals. | The crystals of LANA, KIAWE and MALLOW together (after the talk with BURNET at the laboratory). | No other land way leads S. The tunnel's second hole comes out at Konikoni's lighthouse, on the far side, behind a block for MACHAMP. Konikoni's pier takes no boat from Heahea, and Heahea's beach is a closed bay. |
| 13 | **PLUMERIA** (Akala Outskirts) | Akala Outskirts, the N end, before the Ruins of Life | PLUMERIA and her grunts sit across the path at the N end, before the ruins. [ours] | Beating her; they leave. | The ruins stand on a headland with one path; below it is cliff on every side, and LAPRAS cannot land there. |
| 14 | **OLIVIA** (Ruins of Life) | Heahea City, the bridge E to Hano Grand Resort | The gate on the bridge to the resort; the porter lets through only the names on FABA's list. | The 2nd stamp: AETHER's invitation then lies at the gate in your name. | Hano Beach is joined to the resort only, and a net closes its bay. The ferries of Hau'oli and Heahea sail neither to Aether nor to Malie yet. |
| 15 | **NIHILEGO** (Aether Paradise) | Aether Paradise, the front dock: the boat for Malie | The boat for Malie lies at the front dock, and takes nobody on before the visit is over. | Driving NIHILEGO back. LUSAMINE sends you on, and every ferry hall then sells tickets to the halls you have seen. | The ferries of Hau'oli and Heahea name Malie only with that pass. MANTINE goes to Ula'ula Beach only when you have walked onto it. No sea way. |
| 16 | **HAU on the pier, then KUKUI in the garden** (Malie Garden) | Malie City, the W gate to Route 10 | The bus stands across the gate to Route 10 with its door shut; the driver waits for KUKUI, who paid for the seats. [ours] | KUKUI walks out of the garden with you. | Malie's gate to Route 11 is shut as well (SOPHOCLES). Outer Cape is a dead end. |
| 17 | **MOLAYNE at the door, then SOPHOCLES** (Hokulani Observatory) | Malie City, the S gate to Route 11 | A trial barrier across Malie's gate to Route 11, with a guide. [ours] | SOPHOCLES's word after the totem. | Route 10 and Mount Hokulani end at the summit; their cliffs are sheer. The sea off Outer Cape is closed by rocks. Ula'ula Beach is behind Route 12. |
| 18 | **GUZMA** (Malie Garden) | Route 11, the E end: the captain's gate to Route 12 | The captain's gate at the end of Route 11. TEAM SKULL have jammed it and run off with its bar. [ours] | GUZMA throws the bar down when he goes; the guide on Route 11 lifts the gate. | No other land way leaves Route 11. MANTINE from Heahea Beach lands at Ula'ula Beach only when you have stood there, and that lies behind this gate. |
| 19 | **HAPU lends MUDSDALE** (Route 12) | Route 12, the S end, where the road turns W to Route 13 | A strip of loose rubble across the road at the end of Route 12. | Riding MUDSDALE. No POKéMON of your own will do, and TAUROS slips. | The same rubble closes Blush Mountain, a dead end. The two beaches beside Route 12 are closed coves. |
| 20 | **ACEROLA** (Thrifty Megamart ruin) | Tapu Village, the W end, where Route 15 begins | A trial barrier with a guide on the path out of Tapu Village to Route 15. [ours] | ACEROLA's word after the totem; she walks ahead to Aether House. | The sea off Route 14 ends at rocks that only SHARPEDO breaks, and GRIMSLEY lends SHARPEDO on Route 15 itself. The lift to Mount Lanakila stands still until HAPU's stamp. The gate of Haina Desert opens with this trial too, and is a dead end. |
| 21 | **PLUMERIA** (Aether House) | Aether House, the N path up to Route 16 | Grunts hold the path from Aether House up to Route 16. [ours] | Beating PLUMERIA: they run for Po Town with the YUNGOOS. | The water way from Route 15 to Route 16 has a grunt on a raft tied between its last rocks; he goes with the others. Route 17 and Po Town are reached only through Route 16. |
| 22 | **NANU at the wall** (Route 17) | Route 17, the N end: the door in the wall of Po Town | The iron door in the high wall, with grunts before it. | NANU unlocks it once the grunts have lost to you. | The wall goes all round the town. CHARIZARD lands inside only once you have been in. |
| 23 | **GUZMA in his room** (Shady House) | Aether House, the door of the back room | The door of the back room in Aether House is locked; the children open only to whoever brings the YUNGOOS home. [ours] | The YUNGOOS from Shady House. GLADION is waiting inside. | It is a room with one door. The road on from here is a boat, GLADION's, and it waits for NANU, who waits for this room. |
| 25 | **NANU** (Malie City) | Malie City, the end of the pier: GLADION's boat for the works quay | GLADION's boat lies dark at the end of Malie's pier. He takes nobody aboard who has not beaten a third kahuna. | The 3rd stamp; GLADION casts off. | The ferry still goes to Aether's front dock, and there a steel shutter cuts off the works quay, the lift does not stop at B2F and the hall's N door is locked. No boat goes to Poni. |
| 26 | **The dock workers, then FABA** (Aether works quay) | Aether Paradise, the works quay: the goods lift to B2F | FABA stands before the goods lift, with the key in his coat. | Beating him. | The front lift does not stop at B2F, and the shutter between the two docks is down. |
| 27 | **The labs, then FABA once more** (Aether Paradise) | Aether Paradise, 1F: the N door of the hall | The N door of the entrance hall, locked by FABA. | Beating FABA and the workers beside HAU and GLADION. | The door to the rear lawns has the same lock, and the lawns are fenced off from the court. The island's wall drops straight into the sea: no landing. |
| 28 | **GUZMA** (Aether court) | Aether Paradise, the court: the front door of the mansion | GUZMA stands before the door of the mansion. | Beating him; he gives way. | The mansion has one door, and its garden wall is closed. |
| 29 | **The RECON SQUAD in the hall** (LUSAMINE's mansion) | The mansion's hall: the door of LUSAMINE's room | The squad stand before the door of her room and the warp in it. | Beating them. | The warp in LUSAMINE's room is the only way into the Preservation Room. |
| 30 | **LUSAMINE** (Preservation Room) | Aether Paradise, the front dock: the boat for Seafolk Village | GLADION's boat for Poni waits at the dock and does not sail while his mother is lost; and no ferry hall in Alola sells a ticket to Poni. | LUSAMINE beaten; the boat sails the next morning. | The ferries of Hau'oli, Heahea and Malie name Seafolk only after this crossing. MANTINE lands at Poni Beach only when you have stood there. No sea way. |
| 31 | **HAPU becomes kahuna** (Ruins of Hope) | Seafolk Village, the rowing boat to Exeggutor Island | The chief's rowing boat is tied up: he rows nobody there without a kahuna's word. | HAPU, kahuna since a moment ago, gives it. | Reefs lie between the village and the island, too tight for LAPRAS or SHARPEDO. No other boat goes. |
| 33 | **The last grunts, then PLUMERIA** (Ancient Poni Path) | Ancient Poni Path, the N gate to Vast Poni Canyon | The old gate past HAPU's house, with the grunts before it. | Both flutes shown to HAPU, and the grunts beaten. | Poni Grove, the other way N, is closed until the League. Breaker Coast ends at the Ruins of Hope. The canyon walls are sheer and its water has no outlet. |
| 35 | **The canyon: KOMMO-O** (Vast Poni Canyon) | Vast Poni Canyon, the N end of the trial corridor, below the stair to the Altar | A trial gate at the far end of the corridor, below the long stair. [ours] | The crystal of KOMMO-O, laid in the stone. | The Altar has one stair. CHARIZARD lands there only when you have been there. |
| 36 | **NECROZMA joined to the sun or moon beast** (Altar) | The Altar: the hole in the sky to Ultra Megalopolis | The hole in the sky over the Altar, with NECROZMA before it. Nobody flies in without a beast that opens holes. | NECROZMA flees through it, and the other beast carries you after. | On this first flight there is only the one hole, to the city. The holes to the beast worlds and to the Wilds show later. |
| 37 | **ULTRA NECROZMA** (Megalo Tower) | Seafolk Village, the hatch of the WHISCASH boat | The hatch of the WHISCASH boat is bolted: under a black sky MINA holds no trial. [ours] | The light comes back over Alola, and MINA unbolts it. | One hatch, one gangway. Mount Lanakila's lift and the top of Exeggutor Island are closed by later steps, Poni Grove by the League. |
| 38 | **MINA and the seven petals** (MINA's boat) | Exeggutor Island, the foot of the last steps to its top | The broken path to the high ground of the trial, where only the necks of the EXEGGUTOR reach, and they do not bend. | MINA's crystal: HAPU calls, and the EXEGGUTOR lift you. | The high ground is sheer all round: no ROCK CLIMB, no water, no landing place. |
| 39 | **HAPU** (Exeggutor Island top) | Tapu Village, the N edge: the lift to Mount Lanakila | The lift at the edge of Tapu Village, which runs only for a passport with four stamps. | The 4th stamp. | The cliff beside the lift is sheer and icy: no ROCK CLIMB, nothing for TAUROS or MACHAMP. Haina Desert does not touch the mountain. |
| 41 | **NECROZMA in the crater** (Mount Lanakila) | Mount Lanakila, the crater between the mid-point and the high side | The crater on the only way up, with NECROZMA lying across the path in the dark. | Beating or catching it. | One path. FLASH does nothing against that dark. CHARIZARD lands at the summit only when you have been there. |
| 42 | **The four in any order, then HAU** (Pokemon League) | Ancient Poni Path, the NE corner: the way into Poni Grove | HAPU's fence at the corner of Ancient Poni Path, open to a CHAMPION of Alola and to nobody else. | The title. | Poni Plains, the Meadow and the coast beyond are joined to nothing else. The canyon has no way E. No landing place there has been seen. |
| 44 | **BLACEPHALON and STAKATAKA, for the squad** (Poni Grove) | Poni Grove, the N end: the steps to Poni Plains | The squad hold a net of light across the N end of the Grove, so that nothing gets out onto the plains. [ours] | The beasts beaten or caught; the squad take the net down and go home. | The Grove is the only way N. No landing place on the plains or beyond has been seen. |
| 45 | **RAINBOW ROCKET at the door: FABA beside LILLIE, then the grunts beside GUZMA** (Aether court) | Aether Paradise, the court: the castle's S door | The castle's door, where the mansion's stood, with grunts before it. | Beating FABA in the main building, then those at the door with GUZMA beside you. | The castle has one door. |
| 46 | **ARCHIE** (Castle left wing) | Castle 1F, main hall: the mouth of the right wing | Posts stand up out of the floor before the right wing. [ours] | The switch in ARCHIE's room. | The two wings meet only in the main hall. |
| 47 | **MAXIE** (Castle right wing) | Castle 1F, main hall: the stairs to the upper hall | The door at the head of the stairs, with a card lock. | Both switches pressed, and the card key a grunt lets go of. | One stair; the warp panels of the ground floor stay on the ground floor. |
| 48 | **LYSANDRE** (Castle upper right wing) | Castle 2F, upper hall: the mouth of the left wing | The arrow floor at the mouth of the upper left wing runs the wrong way and carries you back to the hall. [ours] | The switch in LYSANDRE's room turns the arrows. | The upper wings meet only in the upper hall. |
| 49 | **CYRUS** (Castle upper left wing) | Castle 2F: the mirror in the bedroom, the door to GHETSIS | The big mirror in the bedroom, which is a door. | The Galactic Key from his room. | No other door. The bedroom before the mirror, where LILLIE heals you, stays open. |
| 50 | **GHETSIS** (Castle LUSAMINE's room) | LUSAMINE's room in the castle: the warp | GHETSIS holds LILLIE before the warp. | Beating him. | No other warp leads there. |
| 51 | **GIOVANNI** (Castle Preservation Room) | Poni Plains, the W side: the leaning tree up to Poni Meadow | RAINBOW ROCKET grunts camp round the leaning tree on the plains, waiting for beasts, and let nobody climb it. [ours] | GIOVANNI's defeat: the camp is empty the same day. | The Meadow lies on a high shelf and the leaning tree is the only way up; Resolution Cave is behind it. The way to the coast is shut until GUZZLORD. |
| 55 | **KARTANA on Route 17, then CELESTEELA** (Malie Garden) | Poni Meadow, the W end: the mouth of Resolution Cave | The world police's rope across the mouth of the cave; ANABEL's officer turns back everybody, a CHAMPION too. [ours] | CELESTEELA caught or beaten: ANABEL has the rope taken down for you. | The cave has one mouth. |
| 56 | **GUZZLORD** (Resolution Cave) | Poni Plains, the N exit to Poni Coast | LOOKER stands at the N exit of the plains with a rope across the road: nobody goes on while GUZZLORD is near. [ours] | GUZZLORD caught or beaten. | The coast is reached only from here, the Gauntlet and the Battle Tree only from the coast. No boat, no MANTINE; no landing place there has been seen. |

**The steps between, which shut nothing of their own:** 1 HALA gives the starter; HAU; LILLIE on the Plank Bridge (Iki Town); 2 EMILY's class at the school (Trainers' School); 3 The festival fight with HAU (Iki Town); 6 HAU on Route 3; NEBBY in the flowers; the squad (Seaward Cave); 8 HAU, then GLADION on the road (Route 5 (south)); 10 The MASKED ROYAL's four-way fight (Royal Avenue); 24 GLADION, in anger (Children's room); 32 The rain, the second flute (Exeggutor Island); 34 The squad's last test (Vast Poni Canyon); 40 GLADION at the lift (Mount Lanakila); 43 The feast, LILLIE's walk to TAPU KOKO, GLADION's leaving (Iki Town); 52 ANABEL, then NIHILEGO (Diglett's Tunnel); 53 BUZZWOLE, then PHEROMOSA in Verdant Cavern (Melemele Meadow); 54 XURKITREE (Lush Jungle); 57 RED or BLUE, then the Battle Tree (Battle Tree). The last of them ends the path.

**What holds a step back when you can already walk to its place.** Many scenes happen where you have been before. These do not begin early:
- **2. EMILY's class at the school** (Trainers' School): The class asks for you only when you come back from Iki Town with a starter; until then the school yard is just a yard.
- **3. The festival fight with HAU** (Iki Town): The torches of Iki Town are lit only on the evening after EMILY's class.
- **4. TEAM SKULL at the harbour, then ILIMA's test** (Hau'oli City): ILIMA and the two grunts are in the street only on the morning after the festival.
- **7. HALA** (Iki Town): HALA lights the stage only when LILLIE has come back with NEBBY from Seaward Cave.
- **9. LANA** (Brooklet Hill): LANA comes to the cave door beside the CENTER on Route 5 only when GLADION and the grunts have gone.
- **11. KIAWE** (Wela Volcano Park): KIAWE sits in the ring hall on Royal Avenue until the four-way fight is over; without him the guides keep the crater gate shut.
- **18. GUZMA** (Malie Garden): TEAM SKULL come to the garden only when the trial of SOPHOCLES is over.
- **25. NANU** (Malie City): He stands in the street by night only after GLADION at Aether House.
- **27. The labs, then FABA once more** (Aether Paradise): FABA and his workers come up to the hall only when both files in the labs have been read; by day only the desk is there.
- **33. The last grunts, then PLUMERIA** (Ancient Poni Path): They come only when the second flute is in your bag; until then HAPU's gate stands shut with nobody at it.
- **35. The canyon: KOMMO-O** (Vast Poni Canyon): The squad stand on the way to the trial corridor until they have fought you.
- **41. NECROZMA in the crater** (Mount Lanakila): GLADION stands before the lift cage until he has had his fight; the crater is higher up.
- **43. The feast, LILLIE's walk to TAPU KOKO, GLADION's leaving** (Iki Town): The feast is on the night after the first title.
- **44. BLACEPHALON and STAKATAKA, for the squad** (Poni Grove): The squad call only on the morning after the feast; until then the Grove holds only its wild POKéMON.
- **45. RAINBOW ROCKET at the door: FABA beside LILLIE, then the grunts beside GUZMA** (Aether court): LILLIE and WICKE call only when the squad have gone home; until then the mansion is the mansion.
- **52. ANABEL, then NIHILEGO** (Diglett's Tunnel): The card from LOOKER comes only when GIOVANNI is gone; he and ANABEL then wait at the motel on Route 8.
- **53. BUZZWOLE, then PHEROMOSA in Verdant Cavern** (Melemele Meadow): LOOKER's second call, at the motel on Route 2, comes only after NIHILEGO; no beast shows itself before its call.
- **54. XURKITREE** (Lush Jungle): LOOKER's third call, back at Route 8, comes only after BUZZWOLE and PHEROMOSA.
- **55. KARTANA on Route 17, then CELESTEELA** (Malie Garden): LOOKER's fourth call, at the motel on Route 13, comes only after XURKITREE.

**Rules for all of them**
- **By water:** each island has its own closed bit of sea; no water joins two islands. LAPRAS (or SURF) comes from LANA, SHARPEDO from GRIMSLEY on Route 15, which is after ACEROLA.
- **By field move:** Rock Smash, SURF and STRENGTH work only once TAUROS, LAPRAS and MACHAMP have been given (decision 10). MACHAMP comes on Poni, after LUSAMINE. No other move opens anything.
- **By air:** FLY and CHARIZARD go only where you have stood.
- **By boat and MANTINE:** a ferry hall or a beach has a name on the list only once the story has taken you there on its own road.
- **By ESCAPE ROPE:** back to the door you came in by.
- **Never shut in.** From every step the way back to a CENTER and to Hau'oli's Marina is open: the ferries from Akala and Aether on, GLADION's boat during the raid, the hole back to the Altar from Ultra Megalopolis, LILLIE's healing and the S door in the castle. Inside a trial you may give up and walk out.
- **Beside the path**, shutting nothing, open from the step named: Ten Carat Hill (HALA), Melemele Sea (LANA), Konikoni City (MALLOW), Haina Desert (ACEROLA), Ten Carat Hill's undersea cave (SHARPEDO), Blush Mountain (MUDSDALE), SOLGALEO or LUNALA at Mahalo Trail (NECROZMA in the crater), the beast worlds (ULTRA NECROZMA), the four guardians, the inside of the Ruins of Conflict, the mirrored world, the Wilds of Ultra Space and ILIMA's joke (the League).
- **The League's four** may be fought in any order: together they are one step.
- **Without the beast hunt** (the owner's call), steps 52 to 56 fall away and GIOVANNI opens Resolution Cave and Poni Coast as well.

# Trials

## T1 ILIMA, Verdant Cavern
- **Task:** find the three dens and beat what lives there: two YUNGOOS (Sun, US) or A-RATTATA (Moon, UM) Lv 11, then a GUMSHOOS or A-RATICATE Lv 11 which darts from hole to hole.
- **Puzzle:** the last den joins several holes: when you look in one it runs out of another. Two Skull grunts who came to spoil the trial stand in two of them after you beat them, so only one way out is left.
- **Totem:** touch the stand. GUMSHOOS or A-RATICATE Lv 12, Defense +1, Pecha Berry. Helper: YUNGOOS or A-RATTATA Lv 11.

## T2 LANA, Brooklet Hill
- **Task S/M:** ride LAPRAS from pool to pool and look at each patch of splashing water: small WISHIWASHI drive you on; at the last lake it rains.
- **Task US/UM:** in each pool several patches splash; one is a WISHIWASHI shoal to herd down the hill, the others are DEWPIDER that fight.
- **Totem S/M:** WISHIWASHI in its huge shoal form Lv 20, Defense +1, Sitrus Berry; helpers ALOMOMOLA 18, WISHIWASHI 18. **US/UM:** as the shoal gathers, ARAQUANID bursts out: Lv 20, Speed +1, Wacan Berry; helpers MASQUERAIN 18, DEWPIDER 18.

## T3 KIAWE, Wela Volcano Park
- **Task:** watch the A-MAROWAK dance, watch a second dance, say what was different. Round 1: one dancer's pose. Round 2: another pose, often a hiker has joined in. Round 3: something silly is in the middle. After each answer a dancer (or the hiker) fights you, right or wrong.
- **Totem S/M:** SALAZZLE Lv 22, Sp. Def up, Petaya Berry; helper SALANDIT 20. **US/UM:** A-MAROWAK Lv 22, Speed up, Thick Club; helper SALAZZLE 20.

## T4 MALLOW, Lush Jungle
- **Task S/M:** with the Forage Bag find Mago Berry, Tiny Mushroom, Revival Herb and Miracle Seed at glowing spots or with STOUTLAND's nose; PARASECT 22 and FOMANTIS 22 and 23 jump out. Give all to MALLOW; LANA and KIAWE help to stir.
- **Task US/UM:** three things: Mago Berry, Honey, Big Root. Several spots look right; a wrong one hides a FOMANTIS 17, COMFEY 20 or SUDOWOODO 24.
- **Totem:** the smell draws LURANTIS Lv 24, Speed up. Power Herb (so its first Solar Blade needs no wait). S/M helpers CASTFORM 22 (brings sun), TRUMBEAK 22. US/UM helpers KECLEON 22, COMFEY 22, both bring sun.

## T5 SOPHOCLES, Hokulani Observatory
- **Before:** MOLAYNE fights you at the door.
- **Task S/M:** the lights go out. The machine plays a sound or a hint and asks which POKéMON it was; a wrong answer or a right one leads to GRUBBIN 27 and then CHARJABUG 27, 27; each round shows a shape climbing the mountain; the last question is the totem itself.
- **Task US/UM:** power is missing. Fetch CHARJABUG from dirt heaps in a fenced yard outside (the last hides behind the bus), then turn floor tiles with four corner buttons until the wires join (three boards: BR, UL; then BR, BL twice; then BL, UR, UL twice). ELEKID 29 and ELECTABUZZ 30 come for the current.
- **Totem S/M:** VIKAVOLT Lv 29, all stats +1, Occa Berry; helper CHARJABUG 27. **US/UM:** TOGEDEMARU Lv 33, Defense up, Sitrus Berry; helpers SKARMORY 32, DEDENNE 31.

## T6 ACEROLA, the old Thrifty Megamart
- **Task:** walk the dark shop with the Poké Finder and photograph what moves: a belt that runs by itself (GASTLY), a trolley that rolls (HAUNTER), dolls that jump (GENGAR, Lv 30), a door that rattles. Each one shown fights. Then a door behind the counter: a small room covered with PIKACHU pictures. Turn round, lift the camera: the totem.
- **Totem:** MIMIKYU Lv 33 (US/UM 35), all stats +1, Lum Berry. Helpers S/M HAUNTER 27, GENGAR 27; US/UM BANETTE 32, JELLICENT 33.
- **After:** ACEROLA gives 10 Dusk Balls and says the shop has no back room.

## T7 The canyon trial, Vast Poni Canyon
- **Task:** no captain, only a corridor of prayer stones. You feel eyes on you: JANGMO-O Lv 40 (US/UM 42) comes first, then HAKAMO-O Lv 40 (44). Take the crystal from the stand and the totem leaps down.
- **Totem:** KOMMO-O Lv 45, all stats +1, Mental Herb; helpers SCIZOR 32, HAKAMO-O 32. US/UM: Lv 49, Roseli Berry; helpers SCIZOR 46, NOIVERN 48.

## T8 MINA, the flower trial (US/UM)
- **Task:** fight MINA (MAWILE, GRANBULL, RIBOMBEE 51) for the Pink Petal, then go round the captains. Each offers to carry you to the next. Ours go in the order of this table, one after another: a captain has no petal for you before the one above has given his.

| Captain | Where | Team (all Lv 51) | Petal |
|---|---|---|---|
| ILIMA | Hau'oli Cemetery | GUMSHOOS, SMEARGLE, KOMALA | Orange |
| MALLOW (US) or LANA (UM) | Lush Jungle | TREVENANT, TSAREENA, SHIINOTIC / LANTURN, CLOYSTER, ARAQUANID | Green and Blue (you fight one, get both) |
| KIAWE | top of Wela Volcano; then his hiker DAVID (MAGMAR 48) | ARCANINE, TALONFLAME, A-MAROWAK | Red |
| SOPHOCLES | back room of the Observatory | TOGEDEMARU, MAGNEZONE, A-GOLEM (US; in UM he does not fight: MOLAYNE has a word with him and he hands it over) | Yellow |
| NANU (for ACEROLA) | Aether House | US: hands it over; UM: SABLEYE 52, ABSOL 52, A-PERSIAN 53 | Purple |

- **Totem:** the seven petals make the Rainbow Flower; RIBOMBEE Lv 55 comes for it: all stats +1, Occa Berry; helpers BLISSEY 53, PELIPPER 52.

## T9 ILIMA's joke (US/UM, after the League)
- ILIMA's room, Hau'oli: he asks you to play captain for him. Put a Normalium Z on the stand in Verdant Cavern: totem GUMSHOOS (US) or A-RATICATE (UM) Lv 60, all stats +1, helper Lv 58. Prize: a trial guide's clothes. Then ILIMA fights you: GUMSHOOS, KOMALA, SMEARGLE Lv 60: Everstone.

**What the totems know**

| Totem | Moves |
|---|---|
| GUMSHOOS 12 | Super Fang, Bite, Leer, Scary Face |
| A-RATICATE 12 | Tackle, Bite, Tail Whip, Scary Face |
| WISHIWASHI 20 | Water Gun, Growl, Rain Dance, Soak |
| ARAQUANID 20 | Leech Life, Bubble, Bite, Aurora Beam |
| SALAZZLE 22 | Torment, Venom Drench, Toxic, Flame Burst |
| A-MAROWAK 22 | Flame Wheel, Detect, Hex, Brick Break |
| LURANTIS 24 (S/M) | Razor Leaf, X-Scissor, Solar Blade, Synthesis |
| LURANTIS 24 (US/UM) | Low Sweep, X-Scissor, Solar Blade, Synthesis |
| VIKAVOLT 29 | Vice Grip, Charge, Bug Bite, Spark |
| TOGEDEMARU 33 | Zing Zap, Spiky Shield, Iron Head, Bounce |
| MIMIKYU 33 / 35 | Shadow Claw, Play Rough, Astonish, Mimic / Shadow Claw, Play Rough, Leech Life, Slash |
| KOMMO-O 45 / 49 | Clanging Scales, Sky Uppercut, Flash Cannon, Protect / Drain Punch, Dragon Claw, Thunder Punch, Poison Jab |
| RIBOMBEE 55 | Bug Buzz, Draining Kiss, Quiver Dance, Dazzling Gleam |


# Grand trials

Fought on the open stage or in the ruins, one to one, the kahuna's last POKéMON using its Z-Move once.

| Kahuna | S/M | US/UM |
|---|---|---|
| HALA, Iki Town, evening, torches lit | MANKEY 14, MAKUHITA 14, CRABRAWLER 15 | MACHOP 15, MAKUHITA 15, CRABRAWLER 16 |
| OLIVIA, Ruins of Life | NOSEPASS 26, BOLDORE 26, LYCANROC (night shape) 27 | ANORITH 27, LILEEP 27, LYCANROC (night shape) 28 |
| NANU, Malie City street, night | SABLEYE 38, KROKOROK 38, A-PERSIAN 39 | the same 43, 43, 44 |
| HAPU | A-DUGTRIO 47, GASTRODON 47, FLYGON 47, MUDSDALE 48 | GOLURK, GASTRODON, FLYGON 53, MUDSDALE 54 |

Movesets are in the last appendix.

# The League

- **Where:** the white hall on the top of Mount Lanakila, on the ice; KUKUI has just had it built, and you are its first challenger. Four doors in any order from a round middle hall with a statue-like dais, each to a chamber in its owner's style; each beaten one opens a warp of light back. When all four are done, a lift of light in the middle goes up to the champion's throne.
- **First run**

| Seat | S/M | US/UM |
|---|---|---|
| Fighting (S/M) / steel (US/UM) | HALA 54-55 | MOLAYNE 56-57 |
| Rock | OLIVIA 54-55 | OLIVIA 56-57 |
| Ghost | ACEROLA 54-55 | ACEROLA 56-57 |
| Flying | KAHILI 54-55 (golfer, off abroad until now) | KAHILI 56-57 |
| Last | KUKUI 56-58, with the last form of the starter that beats yours | HAU 58-60 |

- **You are the champion**, so from the second run on somebody comes to take the title from you: one challenger by chance each time.
  - S/M (the four now 63): HAU 63, GLADION 63, HAPU 63, KUKUI 65, SOPHOCLES, RYUKI, MOLAYNE, PLUMERIA, FABA 61, TRISTAN 59.
  - US/UM (the four now 66): HAU 68-70, GLADION 68-70, HAPU 68-69, KUKUI 68-69, GUZMA 68, LUSAMINE 68, RYUKI, PLUMERIA, SOPHOCLES 67, TRISTAN 66.
- **Prize:** money, the credits, and the after-story. No shop inside; the last healer and shop are in the centre on the summit.
- Teams are listed under "Pokemon League of Alola"; movesets in the last appendix.

# Other strong trainers

**One leader for each road.** On most roads one strong trainer stands with a badge on the coat and fights only once all others there are beaten. Beat them all and veteran ARISTO by the summit centre (US/UM) fights you: CARBINK, TORKOAL, PELIPPER, NINETALES, GIGALITH, all 65: Life Orb.

| Road | Leader | Prize |
|---|---|---|
| Route 3 | MAKANA | Red Card |
| Route 5 | BRONSON | TM96 |
| Route 8 | EILEEN | the Sky Drop TM |
| Diglett's Tunnel | GREG | Max Revive |
| Mount Hokulani | AKIRA | TM95 |
| Route 12 | ANDREW | see the route |
| Route 15 | KATRINA | PP Max |
| Ula'ula Meadow | DEAN | Flame Orb |
| Poni Wilds | JULIA | Focus Sash |
| Poni Plains | COLE | TM60 |

Others worth a scene: RYUKI at the Kantonian Gym in Malie (US/UM); DUANE and then headmistress ASUKA at the Trainers' School after the League (King's Rock in US/UM); MORIMOTO in the games office at Heahea (daily, about Lv 62 in S/M; in US/UM a double with IWAO); MINA at Poni Gauntlet; RED and BLUE.

# RIVALS AND VILLAINS, FIGHT BY FIGHT

## HAU, the friend
HALA's grandson, always grinning, always hungry for malasadas. Takes the starter **weak** to yours. In his later teams the EEVEE evolution fills a gap: FLAREON when he has the POPPLIO line, VAPOREON with the ROWLET line, LEAFEON with the LITTEN line.

| # | Where | S/M | US/UM |
|---|---|---|---|
| 1 | Iki Town (S/M), Route 1 (US/UM) | starter 5 | starter 5 |
| 2 | Iki Town, the festival | PICHU 6, starter 7 | the same idea |
| 3 | Route 3, at the turning | PIKACHU 13, starter 14 | PIKACHU 12, NOIBAT 11, starter 13 |
| 4 | Paniola Town | PIKACHU 16, starter's second form 17 (Normalium Z) | EEVEE 14, NOIBAT 14, PIKACHU 15, starter 16 |
| 5 | Royal Avenue, the four-way ring | starter 19 | starter 20 |
| 6 | Diglett's Tunnel | partner only | partner, then a fight |
| 7 | Malie City, ferry hall | A-RAICHU 28, EEVEE evolution 28, starter 29 | EEVEE evolution, NOIBAT, TAUROS 28, A-RAICHU 29, starter 30 |
| 8 | Tapu Village | none | yes |
| 9 | Aether Paradise, the raid | partner in doubles | partner, and a fight, Lv 42 to 44 |
| 10 | Mount Lanakila, before the League | A-RAICHU, EEVEE evolution, KOMALA 53, starter 54 | none |
| 11 | The League | title defence 63 | the last fight: Lv 58 to 60; later 68 to 70 |

He also gives things: 3 Revives (Route 2), a Max Potion (Route 13), and in S/M the Z-Crystal of his own starter after the League.

## GLADION, the brother
Black clothes with red zips, one hand before his face; LILLIE's elder brother; hired by TEAM SKULL until the raid. His TYPE: NULL wears a helmet he will break off when he trusts it: SILVALLY.

| # | Where | S/M | US/UM |
|---|---|---|---|
| 1 | Route 5 | see the route | ZUBAT 17, ZORUA 17, TYPE: NULL 18 |
| 2 | Royal Avenue, the ring | TYPE: NULL 19 | TYPE: NULL 20 |
| 3 | Aether House | GOLBAT 37, SNEASEL 37, TYPE: NULL 38 | GOLBAT 42, ZOROARK 42, TYPE: NULL 43 |
| 4 | Aether raid, partner | GOLBAT 38, TYPE: NULL 39 | the same idea |
| 5 | Foot of Mount Lanakila | CROBAT, WEAVILE, LUCARIO 52, SILVALLY 53 | CROBAT 53, ZOROARK 53 (looks like LUCARIO), LUCARIO 53, SILVALLY 55 |
| 6 | The League, title defence | 63 | 68 to 70 |

SILVALLY's type is the one that beats your starter. Between fights: his motel room on Route 8, a warning on Route 13, the Master Ball after the raid.

## TEAM SKULL
Young people who failed or left the island challenge; black tank tops, white skull caps, blue or pink hair, chains; they pose, rap and run. Comic trouble, not evil. Boss GUZMA (big, white hair, bug POKéMON), "big sister" PLUMERIA (pink and yellow plaits, poison POKéMON). Home: Po Town.

| Order | Where | What they want | Who fights |
|---|---|---|---|
| 1 | Hau'oli Marina | to rob ILIMA | a grunt |
| 2 | Berry Fields | the berry pile | a grunt |
| 3 | Verdant Cavern | to spoil the trial | two grunts |
| 4 | Route 5 | nothing, they mock GLADION | none |
| 5 | Route 6 | HAPU's MUDSDALE (S/M), a DRIFLOON | a grunt |
| 6 | Diglett's Tunnel | DIGLETT | two grunts, a double beside HAU |
| 7 | Memorial Hill | a SLOWPOKE's tail | two grunts, then **PLUMERIA**: GOLBAT 25 (US/UM 26), SALANDIT 26 (27) |
| 8 | Route 10 | the bus stop sign | two grunts |
| 9 | Malie Garden | a row with KUKUI | grunts, then **GUZMA**: ARIADOS 30, GOLISOPOD 31; US/UM MASQUERAIN 34, GOLISOPOD 34 |
| 10 | Route 15 | look-out | a grunt |
| 11 | Aether House | the YUNGOOS | **PLUMERIA**: GOLBAT 34, SALAZZLE 35; US/UM 37, 38 |
| 12 | Route 17, Po Town, Shady House | to keep you out | many grunts, then **GUZMA**: S/M ARIADOS 36, GOLISOPOD 37; US/UM MASQUERAIN, PINSIR, GOLISOPOD 41 |
| 13 | Aether Paradise | paid guards | grunts, **GUZMA** (up to 41; US/UM 45) |
| 14 | Ancient Poni Path | two last grunts who miss their boss | both; PLUMERIA then gives Poisonium Z |
| 15 | Vast Poni Canyon | on their own | a grunt or two |
| 16 | After | the team is broken up | **GUZMA** at his parents' house, S/M: GOLISOPOD, ARIADOS, PINSIR, MASQUERAIN, SCIZOR 63. In US/UM he is your partner before the castle and may come for the title (68) |

US/UM adds small jobs with them: goods in Hau'oli's shopping street, MANTINE at Big Wave Beach, a stolen VULPIX's Bottle Cap in Paniola Town, a Grip Claw on Route 15. GUZMA's old room on Route 2 has TM87 (US/UM).

## AETHER FOUNDATION
All in white, a floating white island, POKéMON care as a good name; the head wants the beasts. LUSAMINE (tall, long pale gold hair), FABA (green glasses, small beard, proud of his title), WICKE (kind, round glasses), many workers.

| Order | Where | What |
|---|---|---|
| 1 | The opening scene | guards chase LILLIE |
| 2 | Diglett's Tunnel, Memorial Hill | workers and FABA studying SLOWPOKE and tunnels |
| 3 | Hano Grand Resort, the first visit | the invitation; NIHILEGO Lv 27, not to be caught |
| 4 | Ula'ula Meadow (US/UM) | FABA is rude about LILLIE's bag |
| 5 | The raid | workers in ones and twos, FABA twice, GUZMA, then **LUSAMINE**: S/M Lv 41; US/UM Lv 47 |
| 6 | Ultra Space (S/M) | **LUSAMINE** joined with NIHILEGO: CLEFABLE, LILLIGANT, MISMAGIUS, MILOTIC, BEWEAR 50 |
| 7 | After (S/M) | FABA Lv 63: CLAYDOL, HYPNO, A-RAICHU, ALAKAZAM, BRUXISH: Dubious Disc |
| 8 | After (US/UM) | FABA sides with the ROCKETS, then not; LUSAMINE well again, may come for the title (68) |

## ULTRA RECON SQUAD (US/UM)
Two at a time from Ultra Megalopolis, blue-white skin, silver suits with glass visors, odd speech. US: DULSE (man) and ZOSSIE (girl). UM: PHYCO (man) and SOLIERA (woman). Not wicked: they use anybody who might stop NECROZMA.

| Order | Where | Fight |
|---|---|---|
| 1 | Iki Town festival; Route 2 | none |
| 2 | Seaward Cave | FURFROU 13 |
| 3 | Paniola Ranch, after Brooklet Hill | POIPOLE 20 |
| 4 | Dividing Peak Tunnel; Route 8 with COLRESS; Aether; Tapu Village | none |
| 5 | Aether Paradise, LUSAMINE's hall | POIPOLE 47 |
| 6 | Vast Poni Canyon | POIPOLE 49 |
| 7 | The Altar, Megalopolis, Megalo Tower, Poni Grove | none; they lend the ride, give POIPOLE and 5 Beast Balls |

## TEAM RAINBOW ROCKET (US/UM, after the League)
GIOVANNI of TEAM ROCKET gathers the bosses of other worlds where each one won. First sign: a grunt at the Festival Plaza's Battle Agency (Eject Button). Then, when the squad have gone home from Poni Grove, LILLIE and WICKE call for help at Aether Paradise. The whole run (four grunts, two doubles, five bosses with their legendaries, GIOVANNI with MEWTWO) is under "TEAM ROCKET'S CASTLE". Once it is over a few grunts are still about on Route 13.

# Legendaries

**Alola's own, at a glance**

| POKéMON | Lv | Where | When |
|---|---|---|---|
| SOLGALEO (S, US) / LUNALA (M, UM) | 55 / 60 | S/M at the Altar; US/UM at Mahalo Trail | S/M after Ultra Space; US/UM once NECROZMA is met in the crater, before the League |
| NECROZMA | 75 / 65 | S/M Ten Carat Hill, the hidden meadow; US/UM the crater on Mount Lanakila | S/M end of the beast hunt; US/UM on the climb before the League |
| COSMOG, a second one | 5 | the lake on Ula'ula, in the mirrored world | after the League |
| TAPU KOKO, LELE, BULU, FINI | 60 | the four Ruins | after the League |
| ZYGARDE (source only: ours lives in KALOS) | 30, 50 / 60, 63 | S/M put together on Route 16; US/UM Resolution Cave and a gift on Route 16 | S/M once Route 16 is reached; US/UM after the League |
| TYPE: NULL | 40 / 60 | S/M from GLADION at Aether; US/UM from WICKE and HAU on the Ancient Poni Path (one) | after the League |
| ULTRA BEASTS | 55 to 70 / 60 | S/M over the islands; US/UM in their worlds | ours: in their worlds once ULTRA NECROZMA is beaten; over the islands at LOOKER's calls |
| POIPOLE | 40 | US/UM, gift on Megalo Tower (or later in Ultra Megalopolis) | after ULTRA NECROZMA |
| BLACEPHALON (US) / STAKATAKA (UM) | 60, two | Poni Grove | after the League, the morning after the feast |

MAGEARNA, MARSHADOW and ZERAORA are not met anywhere in the games; they came from gift codes. They wait in HOOPA's rings until this region opens. Our homes for them, not the games': **MAGEARNA** in a boat-builder's workshop at Seafolk Village, **MARSHADOW** in the back room of the old Megamart after dark, **ZERAORA** at the power station on Blush Mountain; all three after Alola's League. Legendaries here stand 1 above your strongest, NECROZMA and the sun and moon beasts 2.

## The sun and moon beasts
- **S/M:** at the end of Ultra Space LILLIE's POKéMON wants to go with you: Altar, Lv 55. SOLGALEO: Sunsteel Strike, Cosmic Power, Crunch, Zen Headbutt. LUNALA: Moongeist Beam, Cosmic Power, Night Daze, Shadow Ball.
- **US/UM:** LILLIE waits before the ruins on Mahalo Trail; Lv 60, and it hands you its own Z-Crystal (Solganium or Lunalium Z).
- **The mirrored world:** after the League go to the Altar with your beast in the party, at night with SOLGALEO, by day with LUNALA. A hole opens to the same Alola with day and night the other way round. The Altar and the lake take their other name; wild lists stay the same. At the lake in Ula'ula, in that world, a COSMOG Lv 5 joins you without a fight. US/UM: the other crystal lies at the same lake.
- COSMOG grows to COSMOEM at 43 and to SOLGALEO or LUNALA at 53, by the version.

## NECROZMA
- **S/M:** when all the beasts are caught, ANABEL reports one more: Farthest Hollow, Ten Carat Hill, Lv 75. Stealth Rock, Iron Defense, Wring Out, Prismatic Laser.
- **US/UM, three meetings:** (1) the Altar: joined to SOLGALEO or LUNALA, Lv 50, no catching; (2) Megalo Tower: ULTRA NECROZMA Lv 60, no catching; (3) the crater: Lv 65, weak and still; share the light of your ring, then it fights and can be caught: Photon Geyser, Iron Defense, Power Gem, Night Slash; it leaves Ultranecrozium Z. COLRESS hands over the two machines that join it to your sun or moon beast.

## The guardians
Each at the altar at the back of its ruins, Lv 60, once the League is won. In US/UM the way in is a push-block puzzle (with MACHAMP). TAPU KOKO shows itself first in a scene; the others only wait. TAPU KOKO gives Tapunium Z in US/UM. When beaten rather than caught they come back after the League is won again (S/M; US/UM: unsure).

| Guardian | Ruins | Moves (all have Nature's Madness) |
|---|---|---|
| TAPU KOKO | Conflict, Mahalo Trail | Discharge, Agility, Electro Ball |
| TAPU LELE | Life, Akala Outskirts | Extrasensory, Flatter, Moonblast |
| TAPU BULU | Abundance, Haina Desert | Zen Headbutt, Megahorn, Skull Bash |
| TAPU FINI | Hope, Poni | Muddy Water, Aqua Ring, Hydro Pump |

## The beast hunt (S/M)
The woman you lodge with hands you a card from somebody "from the police": go to the motel on Route 8. LOOKER and ANABEL, now of a world police; ANABEL tests you first. WICKE sends Beast Balls. Then one beast after another; at each stage LOOKER calls a meeting, you go to the island, talk to one of the kahunas' side (NANU, MINA) for a test, and search the grass or cave named. When a beast is near the music turns strange. **Ours** begins when GIOVANNI is beaten and keeps the order of the table, with both beasts of a pair, one after the other; no beast shows itself before its call. Each has one stat raised by two stages at the start.

| # | Beast | Lv, number | Where | Before it | Raised | Moves |
|---|---|---|---|---|---|---|
| 1 | NIHILEGO | 55, one | Diglett's Tunnel or Wela Volcano | fight with ANABEL | Sp. Def | Power Gem, Mirror Coat, Acid Spray, Venom Drench |
| 2 | BUZZWOLE (Sun) | 65, two | Melemele Meadow | Route 2 motel, NANU | Defense | Counter, Hammer Arm, Lunge, Dynamic Punch |
| 2 | PHEROMOSA (Moon) | 60, four | Verdant Cavern | the same | (its best: Speed or Attack, unsure) | Triple Kick, Lunge, Bug Buzz, Me First |
| 3 | XURKITREE | 65, two | Lush Jungle, Memorial Hill | Route 8 motel, fight with MINA | Sp. Atk | Hypnosis, Discharge, Electric Terrain, Power Whip |
| 4 | KARTANA (Sun) | 60, four | Route 17, Malie Garden | Route 13 motel | Attack | Leaf Blade, X-Scissor, Detect, Air Slash |
| 4 | CELESTEELA (Moon) | 65, two | Haina Desert, Malie Garden | the same | unsure | Autotomize, Seed Bomb, Skull Bash, Iron Defense |
| 5 | GUZZLORD | 70, one | Resolution Cave, deepest floor | Seafolk Village, fight with NANU | Attack | Thrash, Gastro Acid, Heavy Slam, Wring Out |

**The sad tale under it:** ten years before, LOOKER, NANU and a third officer hunted a GUZZLORD; the third died. Whoever has come through a hole carries its smell and draws the beasts, a "Faller". ANABEL is one, with no memory of the world she came from; you are one since Ultra Space. LOOKER finds it hard to use her as bait again and says so at last. At the end: a purse of a million and thanks.

## The beasts in US/UM
Lv 60, one waits at the end of each beast world, and a world can be visited again and again, so any number can be had. NIHILEGO common; BUZZWOLE (US) or PHEROMOSA (UM) common; XURKITREE less so; KARTANA (US) or CELESTEELA (UM) less so; GUZZLORD rare. See "ULTRA SPACE".
**Poni Grove:** two BLACEPHALON or two STAKATAKA, one after the other.

## ZYGARDE
**Source's record only.** One home for each legendary: ours is KALOS's Terminus Cave unless the owner moves it here. Then there are no Cells, Cores or Cube, DEXIO's fight on Route 16 stays with another prize, and Resolution Cave keeps the beast's old lair.
- **S/M:** from Route 16 on, DEXIO or SINA gives the Zygarde Cube. Then green glints lie about all islands, some only by day or by night. 95 Cells and 5 Cores, 100 in all: Melemele 14, Akala 18, Ula'ula 30, Poni 28, Aether 5; the cores (each teaches one move): Route 1 Extreme Speed, Iki Town Thousand Arrows, Konikoni City Dragon Dance, Route 17 Thousand Waves, Ancient Poni Path Core Enforcer. In the machine at the lab on Route 16: 10 cells make a small one (Lv 30), 50 a middle one (Lv 50), 100 one that can take its giant form.
- **US/UM:** no cells to find. A scene shows ZYGARDE moving in a cave: Resolution Cave, Lv 60 (Land's Wrath, Glare, Safeguard, Dragon Breath). DEXIO on Route 16 fights you with Lv 63s and gives a second, small one and the machine.

## The old legendaries behind the holes (US/UM)
All Lv 60, one of each, in the four Wilds at the end of a long flight. "Needs" means both must be in the party.

| Hole | Both games | Ultra Sun | Ultra Moon | Needs others |
|---|---|---|---|---|
| Red, Cliff | ARTICUNO, ZAPDOS, MOLTRES, CRESSELIA | HO-OH, TORNADUS | THUNDURUS, YVELTAL | RAYQUAZA (KYOGRE, GROUDON); LANDORUS (TORNADUS, THUNDURUS) |
| Green, Forest | MEWTWO, COBALION, TERRAKION, VIRIZION | RAIKOU, DIALGA, RESHIRAM, XERNEAS | ENTEI, ZEKROM | none |
| Blue, Water | UXIE, MESPRIT, AZELF | LATIOS | LUGIA, LATIAS, KYOGRE | SUICUNE (RAIKOU, ENTEI); KYUREM (RESHIRAM, ZEKROM) |
| Yellow, Cave | REGIROCK, REGICE, REGISTEEL | GROUDON, HEATRAN | PALKIA, REGIGIGAS | GIRATINA (DIALGA, PALKIA) |

HO-OH holds Sacred Ash. REGIGIGAS: the source names no condition for it, though it does for the others. All of these belong to other regions of our game, so our holes do not show them (decision 12). This table is kept for the record.

# Our additions: fakemon, homes for Alola's own, the fly map
All of this is **ours** and may be swapped freely, like for like in type.

## Fakemon, place by place
At least one for every place where something wild can be met. They share the rarer part of each table (5 to 10% each); where a place has several kinds of ground the list follows the same order.

| Place | Where | Our suggestion |
|---|---|---|
| Hau'oli Outskirts | grass | BIRBIE |
| Route 1 | grass | CUBBUG, KITLING |
| Trainers' School | yard grass | OWTEN |
| Hau'oli City | grass; sea, rod | SNUGGLOW; FLOATOY |
| Sandy Cave | cave floor | FORTOG |
| Mahalo Trail, Plank Bridge and the ground before the Ruins of Conflict | grass | SPARRUFF |
| Route 2 | grass | POGOROO, SCORCHET |
| Hau'oli Cemetery | grass | LINKITE, SHEETRICK |
| Berry Fields | berry piles | BERRYUM |
| Verdant Cavern | cave floor | RAFFITI |
| Route 3 | grass; shadows overhead | WINGALE; WARBLU |
| Melemele Meadow | flowers | NIMFLORA, CUBBLFLY |
| Seaward Cave | cave floor; water | REBBLE; PUPSEA |
| Kala'e Bay | grass; sea | CHYINMUNK; STARPHIN |
| Ten Carat Hill | cave floor; the hidden meadow | GEOMOSS; CRAGOAT |
| Melemele Sea | sea; rod | TUBJAW; FINJOY |
| Heahea City | sea, rod | PRIVATYKE |
| Heahea Beach | sea, rod | TUBAREEL |
| Route 4 | grass | MINICORN, WOOLAM |
| Pikachu Valley | grass | NEZUTAMA |
| Paniola Town | pond, rod | BULLFOUNT |
| Paniola Ranch | grass | WOOLAM, FAWNLORA |
| Route 5 | grass | COTYLIT |
| Brooklet Hill | grass; ponds | SPONEE; BUBBALO |
| Route 6 | grass; dust | KIRICORN; DORSOIL |
| Route 7 | sea, rod | FRYNAI |
| Wela Volcano Park | slope | SOLOTL, SMORE |
| Dividing Peak Tunnel | the rustling patch | MODRILLE |
| Route 8 | grass; sea | CUPRA; BLUBBARK |
| Lush Jungle | undergrowth | TIKIKI, SCURLEY |
| Diglett's Tunnel | cave floor | DRILGANN |
| Route 9 | sea, rod | SAIDINE |
| Konikoni City | sea, rod | SELKID |
| Memorial Hill | grass | NYARN, SWABONE |
| Akala Outskirts | grass; sea, rod | FORELK; CORSOREEF |
| Hano Beach | sand, sea | AQUALISK |
| Malie City, with the Outer Cape | cape grass; sea, rod | RABBISH; BRAILIP |
| Malie Garden | grass; pond | BAMBOON; MOREEL |
| Route 10 | grass | VOLCHIK |
| Mount Hokulani | grass | COMITE |
| Route 11 | grass | BRAMBOON |
| Route 12 | rocky grass | ARIDART, CHIMICAL |
| Blush Mountain | grass | QUETZAP, SLOTHOHM |
| Secluded Shore and Ula'ula Beach | sea, rod | FINLOCK |
| Route 13 | sea, rod | PROTOWATT |
| Haina Desert | sand | SAHARASCAL, PICOCACTO |
| Tapu Village | grass | ABYSSOUL |
| Route 14 | sea, rod | FORTOG |
| Thrifty Megamart | shop floor | VOODOLL, BROKENSTEIN |
| Route 15 | grass; sea | SPONAREE; SHARFIN |
| Route 16 | grass; berry pile | CIGUAPO; NYMPHLORA |
| Ula'ula Meadow | flowers | CARDIWING, GREMLEAF |
| Route 17 | grass | BAASHAUN, MINYAN |
| Mount Lanakila | snow; cave floor | SNOPACH, PUFLUFF; FAFURR |
| Seafolk Village | sea, rod | KRILOWATT |
| Poni Wilds | grass; sea | BOTANEER; DAIKATUNA |
| Poni Beach | nothing wild in the source: if we give it sea or a rod | STARPHIN |
| Ancient Poni Path | grass | SKOWL, STARGAZAUR |
| Poni Breaker Coast | sea, rod | HYDROTAUR |
| Exeggutor Island | tall grass | COCARAN, TROPIFOX |
| Vast Poni Canyon | cave floor and ledges; water | MOUNTAM, GROZARD; DARSCALE |
| Poni Grove | grass | FRIKITIKI, KANGALOOP |
| Poni Plains | grass | ALPALAINE, YUVIRRO |
| Poni Meadow | flowers; water | SPLENDIFOWL; SYRENTIDE |
| Resolution Cave | cave floor | BAREWL, DRAMSAMA |
| Poni Coast | sand | TERLARD |
| Poni Gauntlet | grass; water | OWLMINOUS, SIBERIZEN; THRASHARK |
| Ultra Space Wilds, Water | by the pool | CAIMANOE |
| Ultra Space Wilds, Cliff | on the shelf | TERRITORE |
| Ultra Space Wilds, Forest | in the flowers | MUMBAO |
| Ultra Space Wilds, Cave | in the hall | ASTRONITE |

Nothing wild of the ordinary kind, so no fakemon needed: Iki Town, Royal Avenue, Hano Grand Resort, Aether Paradise, Po Town, the four Ruins, the Altar, the lake, the beast worlds, Ultra Megalopolis, the League, the Battle Tree, the castle.

## Alola's own that have no place in the lists
The games give these as gifts, let them come only when a wild one calls, or only let you raise them. Each gets a rare slot of its own (1 to 5%), so that it can be **caught**.

| Species | Place |
|---|---|
| ROWLET; DARTRIX; DECIDUEYE | Route 1; Route 5; Memorial Hill |
| LITTEN; TORRACAT; INCINEROAR | Route 3; Wela Volcano Park; Route 17 |
| POPPLIO; BRIONNE; PRIMARINA | Kala'e Bay, sea; Brooklet Hill, ponds; Poni Breaker Coast, sea |
| TOUCANNON | Poni Grove |
| CRABOMINABLE | Mount Lanakila, snow |
| MAREANIE; TOXAPEX | Melemele Sea and Route 9, bubbling spots; Poni Breaker Coast, rod |
| TSAREENA | Exeggutor Island |
| GOLISOPOD | Poni Wilds, the shore where WIMPOD runs |
| PALOSSAND | Hano Beach, rustling sand |
| HAKAMO-O; KOMMO-O | Vast Poni Canyon, the outside ledges |
| TYPE: NULL, SILVALLY | not wild: WICKE and HAU bring TYPE: NULL on the Ancient Poni Path, and it becomes SILVALLY by friendship. If every species must be **met**, one SILVALLY on Aether Paradise's lawns after the League |
| COSMOEM | from COSMOG only |
| NAGANADEL | from POIPOLE; or one, once, in Ultra Megalopolis |
| MELTAN, MELMETAL | the scrap heaps of Malie's recycling plant on the Outer Cape (the owner's call) |

The guardians, the beasts, NECROZMA and the rest are under "Legendaries".

## The fly map: where you land
In front of the POKéMON CENTER at **Hau'oli City, Heahea City, Paniola Town, Royal Avenue, Konikoni City, Malie City, Tapu Village, Seafolk Village** (the PC boat) and the **League** (the summit's); also **Route 2, Route 5, Route 8 and Route 16**, whose centers stand in the open. Hau'oli's own list of buildings and the one by the Trainers' School both name a center: use the one in the city.
Without one: **Iki Town**, before HALA's stage; **Aether Paradise**, on the dock. **Po Town** has a wrecked one with two grunts behind the desk who do the healing: land in front of it, once NANU has opened the gate.
The games let you land in many more spots (the list is under "Poké Ride"); towns come first. A spot is on the map only once you have stood in it, so FLY never passes a choke point.

# Everything else

## Professor and starters
- **Professor KUKUI**: bare chest under an open lab coat, cap, glasses; studies moves and lets POKéMON hit him to feel them. Lab: the patched beach house in the Outskirts. He is also the **MASKED ROYAL** of the ring in Royal Avenue (nobody says so aloud). His wife is **Professor BURNET** (wormholes, Heahea).
- **Starters, Lv 5:** ROWLET (grass, flying; later ghost), LITTEN (fire; later dark), POPPLIO (water; later fairy). S/M: HALA lets you choose on the stage at Iki Town. US/UM: in a hurry on Route 1. HAU takes the one weak to yours; the third stays with KUKUI.
- For our game: HALA gives the starter, at Iki Town, soon after the player lands (decision 3).
- **SAMSON OAK**, cousin of the Kanto professor, studies regional shapes; in US/UM he runs the totem sticker hunt.

## Poké Ride (in place of field moves)
A pager calls a trained POKéMON; you wear a riding suit. No party member has to know a move.

| Ride | From, where | Use | Wild POKéMON while riding |
|---|---|---|---|
| TAUROS | HALA, after his grand trial | runs, breaks cracked rocks | half |
| STOUTLAND | MALLOW, Paniola Ranch | sniffs out hidden items | half |
| LAPRAS | LANA, Brooklet Hill | sea and lakes | half |
| CHARIZARD | KIAWE's trial, Wela Volcano | flies to places visited | none |
| MUDSDALE | HAPU, Route 12 | walks over rough stony ground | a third off |
| SHARPEDO | GRIMSLEY, Route 15 | fast at sea, breaks rocks in water | two thirds off |
| MACHAMP | HAPU's grandmother, Ancient Poni Path | pushes big blocks | |
| MANTINE (US/UM) | from the surf beaches, after HALA | wave riding between islands, to beaches you have walked onto | |

- **Cracked rocks (TAUROS):** Routes 1, 2, 3, 6, 17, Diglett's Tunnel, Lush Jungle, Mount Lanakila, Po Town, Poni Coast, Poni Plains, Resolution Cave, Seaward Cave, Ten Carat Hill, Vast Poni Canyon, Verdant Cavern, Wela Volcano.
- **Rough ground (MUDSDALE):** Route 12, Haina Desert, Resolution Cave, Ultra Desert, Vast Poni Canyon.
- **Blocks (MACHAMP):** Diglett's Tunnel, Lush Jungle, Mount Lanakila, Ruins of Life, Abundance and Hope, Sandy Cave, Ultra Desert, Vast Poni Canyon.
- **Water (LAPRAS):** Routes 1, 7, 8, 14, 15, Brooklet Hill, Hano Beach, Kala'e Bay, Melemele Sea, Poni Grove, Sandy Cave, Seaward Cave, Secluded Shore, Ten Carat Hill, Vast Poni Canyon.
- **Rocks in water (SHARPEDO):** Routes 8, 15, Melemele Sea, Sandy Cave, Vast Poni Canyon.
- **Landing places (CHARIZARD):** Routes 1, 2, 5, 8, 16; Iki Town, Hau'oli City and Cemetery, Verdant Cavern, Melemele Meadow, Ten Carat Hill; Heahea, Paniola Town and Ranch, Royal Avenue, Wela Volcano, Lush Jungle, Konikoni, Memorial Hill, Hano Resort; Aether Paradise; Malie, Mount Hokulani, Blush Mountain, Tapu Village, the lakes, Po Town, Mount Lanakila; Seafolk Village, Exeggutor Island, Vast Poni Canyon, both altars, Poni Meadow, Battle Tree; the four Ruins; the four surf beaches (US/UM).
- For our game: decision 10. Rock Smash, Surf and Strength stand in for TAUROS, LAPRAS and MACHAMP once those have been given; the other rides stay rides. No ride, and no move that stands in for one, gets past a choke point before its time.

## Gifts

| POKéMON | Lv | Pair | From |
|---|---|---|---|
| ROWLET, LITTEN or POPPLIO | 5 | all | see above |
| EEVEE | egg | all | the Nursery, Paniola Ranch |
| ZYGARDE (not ours) | 30/50 | S/M | the machine on Route 16 |
| ZYGARDE (not ours; another prize) | 63 | US/UM | DEXIO, Route 16 |
| TYPE: NULL | 40 | S/M | GLADION, Aether Paradise (Crush Claw, Scary Face, X-Scissor, Take Down) with 17 memories |
| TYPE: NULL | 60 | US/UM | WICKE and HAU, Ancient Poni Path (one source allows Aether Paradise too), with the memories; HAU adds a Big Malasada |
| COSMOG | 5 | all | the lake in the mirrored world |
| POIPOLE | 40 | US/UM | the squad, on Megalo Tower as ULTRA NECROZMA falls; later in Ultra Megalopolis if you refuse |
| AERODACTYL | 40 | all | HUNTAIL boat, Seafolk Village |
| PIKACHU that knows Surf | 40 | US/UM | the surf office, Heahea, for four beach records |
| PORYGON | 30 | S/M and US/UM | Aether House, ACEROLA's room after the League (US/UM: after Rainbow Rocket, with an Up-Grade) |
| totem-sized POKéMON | 20 to 50 | US/UM | SAMSON OAK, for stickers |
| Fossils | 15 | all | revived on Route 8; which ones by version: see there |

## Trades

| Place | S/M: give, get | US/UM: give, get |
|---|---|---|
| Route 2 | SPEAROW, MACHOP 9 | SPEAROW, HAWLUCHA 8 |
| Route 5 | LILLIPUP, BOUNSWEET 16 | LILLIPUP, NOIBAT 19 |
| Konikoni / Royal Avenue | ZUBAT, POLIWHIRL 22 | TENTACOOL, BARBOACH 21 |
| Malie / Route 8 | PANCHAM, HAPPINY 27 | TRUMBEAK, ARBOK 22 |
| Tapu Village | HAUNTER, A-GRAVELER 32 (turns into A-GOLEM) | PHANTUMP, PHANTUMP 33 (turns into TREVENANT) |
| Seafolk Village | GRANBULL, STEENEE 43 | GRANBULL, SHELLOS 44 |
| Poni Gauntlet | BEWEAR, TALONFLAME 43 (Serebii) or 59 (PokémonDB): unsure; 59 fits the place | BEWEAR, TAUROS 59 |

## POKéMON that stand and wait
FRILLISH Lv 34 in the sea off Route 14's shore, SANDYGAST Lv 30 (Route 15 in UM), HYPNO 29, BEWEAR 28, GASTLY, DRIFLOON 19, five DITTO Lv 29 who play people (one each Bold, Adamant, Jolly, Timid, Modest), PINSIR on Exeggutor Island, ELECTRODE 60 in the castle. The place of each is in its section.

## Things you can do every day
- **Berry trees** (a pile under a tree; in a big pile a CRABRAWLER may sit): Routes 2, 3, 4, 5, 8, 10, 16, 17, Secluded Shore, Poni Wilds, Poni Plains.
- **Lottery** in the ferry hall or Mart (numbers against your POKéMON's): Moomoo Milk, PP Up, PP Max, Rare Candy, Master Ball.
- **Restaurants with friends** (Heart Scales): Konikoni with OLIVIA 4, Malie with NANU 8, Seafolk Village with HAPU 2.
- **Nectar** for ORICORIO's four styles: yellow Melemele Meadow, pink the flower bed in Royal Avenue, red Ula'ula Meadow, purple Poni Meadow.
- **PC cafés:** every PC has a counter with drinks; with one the day's sweet is given: Mon Lumiose Galette, Tue Rage Candy Bar, Wed Casteliacone, Thu Old Gateau, Fri Shalour Sable, Sat Lava Cookie, Sun Sweet Heart. Each island's café has its own drink.
- MORIMOTO at Heahea; the guard at the Route 2 barrier; MOM's present (US/UM); the barmen's and shop girls' tips.

## Side quests in one list
**All four games**
- *The bottle at Heahea:* carry a message: Heart Scale. *A bottle on Ula'ula:* the same idea.
- *Left ball:* give back a forgotten Poké Ball: Mental Herb.
- *STUFFUL hunt* and the *motel STUFFUL* (its owner; then a thirsty hiker: 10 Fresh Water).
- *Aether House clean-up:* fights with the children's guests: PP Up.
- *The Megamart's MIMIKYU:* after its trial, a crystal for its own Z-Move: Mimikium Z (US/UM).
- *TAPU BULU interview:* Grassy Seed. *Library photo:* Heart Scale. *Electric Seed* on the plank bridge.
- *Eight EEVEE masters:* KAGETORA, an old man by the Thrifty Megamart on Akala, wants to see his eight rivals once more: POLLY (VAPOREON, Trainers' School), JANE (JOLTEON, Malie City), CHAD (FLAREON, Tide Song Hotel), ISHAAN (ESPEON, Blush Mountain), BRAIDEN (UMBREON, Hau'oli Cemetery, by night), LINNEA (LEAFEON, Hano Beach), REA (GLACEON, Iki Town), KIRA (SYLVEON, Seafolk Village; a quest page calls her SAKURA). Beat all, then him: Eevium Z.
- *The lost VULPIX* (Route 8, home on Mount Lanakila). *CHARJABUG puzzles* (Hokulani): PP Max.

**US/UM only**
- *Stamps:* the office at Heahea keeps a stamp card for the four things a champion can finish.
- *MORIMOTO and IWAO* as a pair: KECLEON, GENGAR, DRAGONITE, BLISSEY, AMBIPOM, MACHAMP 56 and 57: Oval Charm. A full dex: Shiny Charm.
- *Trainers' School:* DUANE (PRIMEAPE, HERACROSS 56), then ASUKA (GRANBULL, STOUTLAND, ARCANINE 57): King's Rock.
- *COLRESS on Route 8:* four Drives. *BURNET:* Reveal Glass. *MADAM MEMORIAL* (summit PC): any forgotten move for a Heart Scale.
- *Three old friends* of a man on the Tide Song's 3rd floor (beach tent, dock, apparel shop): Revival Herb.
- *ILIMA's joke trial;* *KUKUI's Lucky Egg*; *the MACHAMP doors of Akala:* the lighthouse (Big Pearl, TM61, a sticker) and the jungle cave (Hyper Potion, Rare Candy, TM53).

## Totem stickers (US/UM)
Little golden seals on walls, posts and rocks; exactly 100 (17 + 33 + 34 + 16).
- **Melemele 17:** Route 2 three, Berry Fields two, Iki Town one, Hau'oli shopping nine, Marina two.
- **Akala 33:** Route 5 one, Route 8 one and Fossil Centre one, Hano Beach two, Hano Resort three, Heahea eleven, Konikoni four, Paniola Ranch two, Paniola Town three, Royal Avenue four, Wela Volcano one.
- **Ula'ula 34:** Routes 13 two, 14 two, 15 one, 16 one, 17 three, Blush Mountain two, Observatory three, Malie City six, Outer Cape one, Garden one, Mount Hokulani two, Po Town seven, Shady House two, Meadow one.
- **Poni 16:** Ancient Path six, Exeggutor Island one, Gauntlet one, Wilds one, Seafolk Village seven.
- **Prizes** (US / UM), from SAMSON OAK on Heahea Beach: 20 GUMSHOOS / A-RATICATE Lv 20; 40 A-MAROWAK / ARAQUANID 25; 50 LURANTIS / SALAZZLE 30; 70 VIKAVOLT / TOGEDEMARU 35; 80 MIMIKYU 40; 100 RIBOMBEE / KOMMO-O 50.

## Island Scan (one rare guest a day)
Collect 100 points by scanning; for an hour one POKéMON from elsewhere is on the island you stand on. In our game this can be a "guest of the day" with the same tables.

**US/UM, with place and level**

| Day | Melemele | Akala | Ula'ula | Poni |
|---|---|---|---|---|
| Sun | CHARMANDER 12 Route 3 | RALTS 17 Route 6 | RHYHORN 32 Blush Mountain | EELEKTROSS 55 Poni Grove |
| Mon | SQUIRTLE 12 Seaward Cave | SPHEAL 19 Route 7 | SWINUB 33 Tapu Village | AGGRON 57 Poni Plains |
| Tue | ONIX 14 Ten Carat Hill | COMBUSKEN 20 Route 8 | PRINPLUP 35 Route 16 | ROTOM 61 Poni Gauntlet |
| Wed | HORSEA 18 Kala'e Bay | HONEDGE 24 Akala Outskirts | GROTLE 36 Ula'ula Meadow | LEAVANNY 57 Poni Meadow |
| Thu | SCATTERBUG 9 Hau'oli City | BEEDRILL 14 Route 4 | PIDGEOT 29 Route 10 | CHESNAUGHT 45 Exeggutor Island |
| Fri | BULBASAUR 10 Route 2 | GROVYLE 16 Route 5 | MONFERNO 29 Route 11 | GRENINJA 44 Poni Wilds |
| Sat | LITWICK 9 Hau'oli Cemetery | MARSHTOMP 17 Brooklet Hill | AXEW 30 Mount Hokulani | DELPHOX 44 Ancient Poni Path |

**S/M** (Sun to Sat): Melemele CYNDAQUIL, TOTODILE, DEINO, HORSEA, KLINK, CHIKORITA, LITWICK. Akala GOTHITA, SPHEAL, LUXIO, HONEDGE, VENIPEDE, BELLSPROUT, MARILL. Ula'ula RHYHORN, SWINUB, DUOSION, ROSELIA, STARAVIA, VIGOROTH, AXEW. Poni EELEKTROSS 55, CONKELDURR 57, TOGEKISS 59, LEAVANNY 57, SERPERIOR 43, SAMUROTT 43, EMBOAR 43.

## Mantine Surf (US/UM)
Four beaches, one on each island; you surf from one to the next. Ride up and down the wave face to gain speed, leap off the lip, spin and flip with the arrows, land straight or fall. In the way: rocks, TENTACOOL, SHARPEDO, WAILMER, WAILORD; each island's course is longer and fuller. Points become BP. Beat the record on all four beaches: the surfing PIKACHU.

## Battle Royal Dome (Royal Avenue)
Four trainers, each for himself, one POKéMON out at a time, three in all. Over when one of them has none left; score is knock-outs plus POKéMON still standing. Ranks Normal, Super, Hyper, Master. Counters for BP: left vitamins 2, Rare Candy 48, Ability Capsule 100; middle training weights and Everstone 16; right held battle items 48.

## Battle Tree (Poni)
See its section. Singles, doubles, multi; Super after 20 wins against RED or BLUE; trainers beaten there can be asked to join.

## Festival Plaza
A fair in the clouds, opened from the menu. Its level goes up with coins from guests and missions. A castle in the middle; seven lots for stalls: bouncy house (raises stats), dye shop, fortune teller, haunted house, lottery, restaurant, store, and in US/UM a Switcheroo stall and the **Battle Agency**: fight with three hired POKéMON, grade 0 to 50, weather from grade 10, SOPHOCLES or GIOVANNI as boss at every tenth grade (Gold Bottle Cap). The castle can be redone at levels 50, 60 and 70 (glitz, fairy tale, subdued) and the tune at 40.

| Level | What it opens |
|---|---|
| 4 | missions: small games for all guests at once, from quizzes to catching |
| 8 | stalls got from other players |
| 10 | clothes ordered from other players |
| 20 | a name of your own for the plaza |
| 30 | better goods in the shops (after the League) |
| 40, 50, 60, 70 | tunes, then the three castles |
| 100 | a special greeting |

Coins needed for the next level: 6, 10, 15, 30, 40, 50, 60, 70, 80, 90; then 100 each up to 20, 120 to 30, 150 to 40, 180 to 50, 210 to 60, 240 to 70, 270 to 100, 300 beyond.

| Stall | Kinds | What it does and costs (in coins, FC) |
|---|---|---|
| Bouncy house | four, by the stats they train | courses 1 to 7 for 5, 10, 15, 30, 50, 100, 200 FC: 4, 8, 16, 32, 64, 128, 252 points of effort; each once a day |
| Dye shop | eight colours | dyes white clothes: pastel at one star, dark at three, bright at five; 10 to 100 FC, or berries |
| Fortune teller | seven tents | tells which stall is lucky today; sometimes coins or a phrase |
| Haunted house | three | 10 FC: one POKéMON goes in and brings something back, from a Hard Stone or Ultra Ball to a Bottle Cap or Sacred Ash |
| Lottery | three | free, once a day: from a Berry Juice up to a Rare Candy, then a Master Ball, Big Nugget or Gold Bottle Cap by the stall |
| Restaurant | four | meals for levels (4 to 300 FC), for stats (20), for friendship (2 to 20) |
| Store | six | sets of balls (12 to 48 FC), drinks (12 to 30), medicine (16 to 25), battle items (10), souvenirs of the older regions (10), vitamins (60), odd medicines (50 to 200); more sets as its stars rise |

All of this is a menu, not a map: one plaza screen with seven lots is enough for us.

## Poké Pelago
Islets for the POKéMON in your boxes, run by a kind blond man, **MOHN**, who has lost his memory (he is LUSAMINE's husband; after the Aether story his children and WICKE can find that out in small hints). Opens after KIAWE's trial.
- **Isle Abeens:** a beanstalk of Poké Beans; wild ones drop by and may stay: ZUBAT, SLOWPOKE, SEEL, STARYU, MR. MIME, JYNX, PINSIR, LAPRAS, HOOTHOOT, NATU, FLAAFFY, MISDREAVUS, SNUBBULL, CORSOLA, HOUNDOUR (one version) or ELECTRIKE (other), WINGULL, BANETTE, TROPIUS, HONCHKROW, LITLEO, HAWLUCHA, PIKIPEK, CUTIEFLY, COMFEY, PYUKUMUKU. Levels go up with the story: 1-7, 11-17, 21-27, 37-43, 49-55.
- **Isle Aplenny:** berry beds, 6, 12 or 18. **Isle Aphun:** a cave to send parties into for shards, stones or treasure, a day per trip. **Isle Evelup:** training while you are away. **Isle Avue:** hot spring; eggs hatch, friendship grows.
- To open or enlarge an isle you need so many POKéMON in your boxes and so many beans:

| Isle | Opens | Second size | Third size | How long things take |
|---|---|---|---|---|
| Abeens | from the start | 15 + 30 beans | 30 + 90 | beans grow by themselves; a guest may stay by the next day |
| Aplenny | 15 + 15 | 30 + 60 | 30 + 90 | 24, 48 or 72 hours by the berry; beans make it quicker |
| Aphun | 30 + 30 | 45 + 90 | 60 + 150 | 24 hours a trip, half with beans; 1, 3, then 4 tunnels (shards; stones and odd things; treasure) |
| Evelup | 45 + 45 | 60 + 120 | 75 + 225 | 30 minutes a turn, 15 with beans: 1, 2 or 4 points of effort, or experience |
| Avue | 60 + 60 | 75 + 150 | 90 + 240 | warms eggs and raises friendship, faster with beans; over 24 hours friendship drops |

- Aplenny, Evelup and Avue hold 6, 12 or 18.

## Photo spots (Poké Finder)
A camera mark on the ground: Hau'oli (Cemetery, beachfront, shopping), Kala'e Bay, Melemele Meadow, Brooklet Hill, Lush Jungle, Paniola Ranch, Pikachu Valley, Route 8, Royal Avenue, Wela Volcano, Blush Mountain, Mount Hokulani, Mount Lanakila, Route 13, the old Megamart, Ula'ula Meadow, Poni Coast, Poni Meadow, Vast Poni Canyon. Better lenses at 1500, 10 000, 100 000 and 1 500 000 points.

## Z-Moves
Once in a battle a POKéMON with the matching crystal turns one move into a great one. The pose is yours: each type has a dance. US/UM adds: KOMMO-O's Clangorous Soulblaze 185, LYCANROC's Splintered Stormshards 190, MIMIKYU's Let's Snuggle Forever 190, SOLGALEO's Searing Sunraze Smash 200, LUNALA's Menacing Moonraze Maelstrom 200, ULTRA NECROZMA's Light That Burns the Sky 200.

## Day, night and the pairs
Moon and Ultra Moon run twelve hours apart from Sun and Ultra Sun, so what is day in one is night in the other. For our game: one clock.
Only US: BUZZWOLE, KARTANA, BLACEPHALON, DULSE and ZOSSIE. Only UM: PHEROMOSA, CELESTEELA, STAKATAKA, SOLIERA and PHYCO.

## People to know

| Name | Who, where |
|---|---|
| MOM | your mother, in the games; in ours the woman you lodge with, and her MEOWTH; Hau'oli Outskirts |
| the captain of the S.S. ANNE | ours: back to KANTO; Hau'oli's Marina |
| KUKUI, BURNET | professors, a couple |
| LILLIE, GLADION, LUSAMINE, MOHN | one family |
| HALA, OLIVIA, NANU, HAPU | the kahunas |
| ILIMA, LANA, KIAWE, MALLOW, SOPHOCLES, ACEROLA, MINA | the captains |
| MOLAYNE | keeps the Observatory; SOPHOCLES's cousin; steel; League seat in US/UM |
| KAHILI | golfer from Hano; flying; League seat |
| RYUKI | loud rocker; dragon; Kantonian Gym (US/UM), title fights |
| SINA, DEXIO | agents from Kalos, looking into odd energy; strangers here even if you know them from KALOS |
| GRIMSLEY | once of Unova's four; Route 15: SHARPEDO |
| COLRESS | scientist from Unova; Route 8 and Aether (US/UM) |
| LOOKER, ANABEL | world police (S/M) |
| RED, BLUE | Battle Tree |
| ROTOM | lives in your dex; talks, shows the map |

## What makes Alola Alola
- Four islands, one bright colour each (yellow, pink, red, purple), used on signs, flags, trial gates and the guardian's ruins.
- Warm light, white clouds, hibiscus, palms, volcano black; one snow peak above it all; the sea in nearly every picture.
- "Alola" said with a big wave of both arms; malasada shops; ferry boats; surf boards; festivals round a wooden stage with torches.
- **Alolan shapes:** RATTATA line dark, RAICHU psychic on its tail, SANDSHREW and VULPIX of ice (Mount Lanakila), DIGLETT line with golden hair, MEOWTH line sleek and spoiled, GEODUDE line electric, GRIMER line in rainbow colours (eats city waste), EXEGGUTOR very tall, MAROWAK fire dancer.
- **Callers:** a weak wild POKéMON may call for help, and the helper may be something not found otherwise ("only as a called helper" in our lists).
- **Tan lines, clothes shops, a haircut** in each city; the player can dress up.
- No gyms, no bicycle, no HMs, no Safari, no National Dex.
- **The feel:** friendly and slow at first; then a family drama; then an alien night. Keep the three separate in light and music.

## Fire Ash maps that fit nowhere above
957 Manalo Stadium (65x40), 958 "Alola Pokemon League" (40x20) and 959 to 963 its rooms are from the cartoon (a stadium league); the games' League has none. 943 "Safari Zone Alola" is another region's zone. 138 Zarude's Den (40x40) is from a film. 893 Melemele Forest is the cartoon's. 887 and 888 are folders, not maps. 925 "Iki Town-Sun" and 926 "Aether Paradise-Moon" stand in its list beside the real ones and were not opened: look at them before drawing Iki Town or Aether Paradise.
**No Fire Ash map at all for:** Poni Beach, Exeggutor Island, Poni Grove, Poni Plains, Poni Meadow, Poni Coast, Poni Gauntlet, Resolution Cave, Plains Grotto, Battle Tree, the second altar, all worlds in Ultra Space except Deep Sea (923) and Ruin (942), Ultra Megalopolis, Megalo Tower, the Rocket castle, Festival Plaza, Poké Pelago, and every place marked "none" or "no" in its own section.

# APPENDIX 1: MACHINES AND TEACHERS

Where each machine is found or sold. One place: the same in both pairs.

| No. | Move | S/M | US/UM |
|---|---|---|---|
| TM01 | Work Up | Route 1 - Trainer School | the same |
| TM02 | Dragon Claw | Vast Poni Canyon | the same |
| TM03 | Psyshock | Lake of the Moone/Lake of the Sunne | the same |
| TM04 | Calm Mind | Seafolk Village PokéMart | the same |
| TM05 | Roar | Kala'e Bay | the same |
| TM06 | Toxic | Aether Paradise | the same |
| TM07 | Hail | Royal Avenue - PokéMart | the same |
| TM08 | Bulk Up | Konikoni City PokéMart | Royal Avenue |
| TM09 | Venoshock | Konikoni City PokéMart | the same |
| TM10 | Hidden Power | Paniola Ranch | the same |
| TM11 | Sunny Day | Royal Avenue PokéMart | Royal Avenue - PokéMart |
| TM12 | Taunt | Route 13 | the same |
| TM13 | Ice Beam | Mount Lanakila | the same |
| TM14 | Blizzard | Seafolk Village PokéMart | the same |
| TM15 | Hyper Beam | Seafolk Village PokéMart | the same |
| TM16 | Light Screen | Heahea City PokéMart | the same |
| TM17 | Protect | Heahea City PokéMart | the same |
| TM18 | Rain Dance | Royal Avenue PokéMart | Royal Avenue - PokéMart |
| TM19 | Roost | Malie City PokéMart | Route 3 |
| TM20 | Safeguard | Heahea City PokéMart | the same |
| TM21 | Frustration | Malie City | the same |
| TM22 | Solar Beam | Seafolk Village PokéMart | the same |
| TM23 | Smack Down | Malie City PokéMart | Ten Carat Hill |
| TM24 | Thunderbolt | Poni Plains | Sandy Cave |
| TM25 | Thunder | Seafolk Village PokéMart | the same |
| TM26 | Earthquake | Resolution Cave | the same |
| TM27 | Return | Malie City | the same |
| TM28 | Leech Life | Akala Outskirts | the same |
| TM29 | Psychic | Aether Paradise | the same |
| TM30 | Shadow Ball | Route 14 | the same |
| TM31 | Brick Break | Verdant Cavern | the same |
| TM32 | Double Team | Konikoni City PokéMart | Route 7 |
| TM33 | Reflect | Heahea City PokéMart | the same |
| TM34 | Sludge Wave | Seafolk Village PokéMart | the same |
| TM35 | Flamethrower | Vast Poni Canyon | the same |
| TM36 | Sludge Bomb | Shady House | the same |
| TM37 | Sandstorm | Royal Avenue PokéMart | Royal Avenue - PokéMart |
| TM38 | Fire Blast | Seafolk Village PokéMart | the same |
| TM39 | Rock Tomb | Wela Volcano Park | the same |
| TM40 | Aerial Ace | Malie City PokéMart | Konikoni City PokéMart |
| TM41 | Torment | Route 5 | the same |
| TM42 | Facade | Malie City PokéMart | the same |
| TM43 | Flame Charge | Route 8 | the same |
| TM44 | Rest | Royal Avenue - Thrifty Megamart | the same |
| TM45 | Attract | Hano Grand Resort | the same |
| TM46 | Thief | Verdant Cavern | the same |
| TM47 | Low Sweep | Konikoni PokéMart | Konikoni City PokéMart |
| TM48 | Round | Hau'oli City | the same |
| TM49 | Echoed Voice | Hau'oli City | the same |
| TM50 | Overheat | Poni Meadow | the same |
| TM51 | Steel Wing | Malie City PokéMart | Konikoni City PokéMart |
| TM52 | Focus Blast | Seafolk Village PokéMart | the same |
| TM53 | Energy Ball | Route 8, the ledge reached only through Lush Jungle's cave (MACHAMP) | the same |
| TM54 | False Swipe | Iki Town | the same |
| TM55 | Scald | Brooklet Hill | Ancient Poni Path |
| TM56 | Fling | Hau'oli Cemetery | the same |
| TM57 | Charge Beam | Route 5 | Brooklet Hill |
| TM58 | Sky Drop | Route 8 | the same |
| TM59 | Brutal Swing | Route 5 | the same |
| TM60 | Quash | Poni Plains | the same |
| TM61 | Will-O-Wisp | Konikoni City, the point outside Diglett's Tunnel's W mouth (MACHAMP) | the same |
| TM62 | Acrobatics | Ten Carat Hill | Route 15 |
| TM63 | Embargo | Blush Mountain | the same |
| TM64 | Explosion | Ten Carat Hill | the same |
| TM65 | Shadow Claw | Konikoni City PokéMart | Malie City PokéMart |
| TM66 | Payback | Malie City | Route 11 |
| TM67 | Smart Strike | Lush Jungle | the same |
| TM68 | Giga Impact | Seafolk Village PokéMart | the same |
| TM69 | Rock Polish | Malie City PokéMart | the same |
| TM70 | Aurora Veil | Heahea City PokéMart | the same |
| TM71 | Stone Edge | Seafolk Village PokéMart | the same |
| TM72 | Volt Switch | Mount Hokulani | the same |
| TM73 | Thunder Wave | Route 7 | Malie Garden |
| TM74 | Gyro Ball | Route 11 | the same |
| TM75 | Swords Dance | Malie City PokéMart | Poni Meadow |
| TM76 | Fly | Malie City | the same |
| TM77 | Psych Up | Route 12 | Malie City PokéMart |
| TM78 | Bulldoze | Malie City PokéMart | Konikoni City PokéMart |
| TM79 | Frost Breath | Ancient Poni Path | Seaward Cave |
| TM80 | Rock Slide | Melemele Sea | Route 17 |
| TM81 | X-Scissor | Route 16 | the same |
| TM82 | Dragon Tail | Konikoni City PokéMart | Route 12 |
| TM83 | Infestation | Route 3 | the same |
| TM84 | Poison Jab | Route 17 | Mount Lanakila |
| TM85 | Dream Eater | Haina Desert | the same |
| TM86 | Grass Knot | Lush Jungle | the same |
| TM87 | Swagger | Route 2 | the same |
| TM88 | Sleep Talk | Paniola Town | the same |
| TM89 | U-turn | Malie City PokéMart | the same |
| TM90 | Substitute | Route 1 | the same |
| TM91 | Flash Cannon | Seafolk Village | the same |
| TM92 | Trick Room | Hano Grand Resort | the same |
| TM93 | Wild Charge | Route 15 | Vast Poni Canyon |
| TM94 | Surf | Poni Breaker Coast | the same |
| TM95 | Snarl | Mount Hokulani | the same |
| TM96 | Nature Power | Route 5 | the same |
| TM97 | Dark Pulse | Poni Coast | the same |
| TM98 | Waterfall | Poni Breaker Coast | the same |
| TM99 | Dazzling Gleam | Vast Poni Canyon | the same |
| TM100 | Confide | Hau'oli Cemetery | the same |

## Teachers (US/UM, for BP unless said)

- **Hau'oli City:** Fire Pledge, Grass Pledge, Water Pledge, Blast Burn, Frenzy Plant, Hydro Cannon
- **Big Wave Beach:** Snore 4, Heal Bell 8, Electroweb 8, Defog 8, Low Kick 8, Uproar 8, Bind 4, Helping Hand 8, Shock Wave 4, Block 8, Last Resort 12, Worry Seed 8, Covet 4, Bug Bite 4, Snatch 8, Recycle 8
- **Heahea Beach:** Iron Tail 8, Spite 8, After You 8, Giga Drain 8, Synthesis 8, Ally Switch 8, Signal Beam 8, Gravity 8, Stealth Rock 8, Iron Defense 8, Telekinesis 8, Magnet Rise 8, Bounce 8, Role Play 8, Fire Punch 8, Water Pulse 4
- **Ula'ula Beach:** Iron Head 8, Aqua Tail 12, Pain Split 8, Tailwind 8, Thunder Punch 8, Endeavor 16, Focus Punch 16, Icy Wind 12, Zen Headbutt 8, Seed Bomb 12, Laser Focus 12, Trick 8, Drill Run 8, Magic Coat 8, Ice Punch 8, Wonder Room 8, Magic Room 8
- **Battle Tree:** Liquidation 16, Gastro Acid 8, Foul Play 12, Super Fang 12, Outrage 16, Sky Attack 16, Throat Chop 16, Stomping Tantrum 12, Skill Swap 8, Earth Power 12, Gunk Shot 16, Dual Chop 12, Drain Punch 8, Heat Wave 12, Hyper Voice 12, Superpower 16, Knock Off 12, Dragon Pulse 12
- **Hano Grand Resort:** Volt Tackle, Relic Song, Secret Sword
- **Seafolk Village:** Draco Meteor, Dragon Ascent

The number is the price in BP. No number: free, for a starter that is fond of you (the pledge moves and the great ones), for a dragon (Draco Meteor) or for one special POKéMON.
The four BP teachers are only in US/UM. In S/M no BP teacher is recorded.

# APPENDIX 2: MOVES OF THE NAMED TRAINERS

Per place; one line per different POKéMON and level (so a name with several starters shows every one it may bring). Up to four moves as recorded; fewer means the source names fewer.

**Route 1**
- *Pokémon Trainer Hau*: Popplio 5 (Pound, Water Gun, Growl); Rowlet 5 (Tackle, Leafage, Growl); Litten 5 (Scratch, Ember, Growl)
- *Captain Ilima*: Gumshoos 15 (Tackle, Pursuit, Leer); Smeargle 14 (Quick Attack, Ember, Water Gun, Leafage); Gumshoos 60 (Crunch, Hyper Fang, Super Fang); Smeargle 60 (Extreme Speed, Fire Blast, Hydro Pump, Power Whip); Komala 60 (Sucker Punch, Wood Hammer, Slam, Zen Headbutt)

**Hau'oli City**
- *Pokémon Trainer Guzma*: Golisopod 63 (Sucker Punch, Waterfall, First Impression); Ariados 63 (Fell Stinger, Sucker Punch, Toxic Thread, Cross Poison); Pinsir 63 (Guillotine, Storm Throw, X-Scissor, Stone Edge); Masquerain 63 (Air Slash, Bug Buzz, Ice Beam, Energy Ball); Scizor 63 (X-Scissor, Iron Head, Night Slash, Bullet Punch)
- *Ace Trainer Tori*: Growlithe 13 (Ember, Leer, Odor Sleuth, Helping Hand); Arcanine 55 (Roar, Odor Sleuth, Fire Fang, Extreme Speed); Growlithe 15 (Ember, Leer, Odor Sleuth, Helping Hand)
- *Captain Ilima*: Yungoos 10 (Tackle, Pursuit, Leer); Smeargle 11 (Ember, Tackle); Smeargle 11 (Water Gun, Tackle); Smeargle 11 (Leafage, Tackle); Gumshoos 60 (Crunch, Hyper Fang, Super Fang); Smeargle 60 (Extreme Speed, Fire Blast, Hydro Pump, Power Whip); Komala 60 (Sucker Punch, Wood Hammer, Slam, Zen Headbutt); Yungoos 9 (Tackle, Pursuit, Leer); Smeargle 10 (Ember, Tackle); Smeargle 10 (Water Gun, Tackle); Smeargle 10 (Leafage, Tackle)

**Iki Town**
- *Pokémon Trainer Hau*: Popplio 5 (Pound, Water Gun, Growl); Rowlet 5 (Tackle, Leafage, Growl); Litten 5 (Scratch, Ember, Growl); Pichu 6 (Thunder Shock, Charm, Tail Whip); Popplio 7 (Pound, Water Gun, Growl); Rowlet 7 (Tackle, Leafage, Growl); Litten 7 (Scratch, Ember, Growl)
- *Island Kahuna Hala*: Mankey 14 (Karate Chop, Pursuit, Focus Energy); Makuhita 14 (Arm Thrust, Sand Attack, Fake Out); Crabrawler 15 (Pursuit, Power-Up Punch, Leer); Machop 15 (Karate Chop, Revenge, Focus Energy); Makuhita 15 (Arm Thrust, Sand Attack, Fake Out); Crabrawler 16 (Pursuit, Power-Up Punch, Leer); Hariyama 63 (Fake Out, Close Combat, Knock Off, Heavy Slam); Machamp 63 (Cross Chop, Thunder Punch, Ice Punch, Fire Punch); Bewear 63 (Hammer Arm, Brutal Swing, Dragon Claw, Shadow Claw); Poliwrath 63 (Waterfall, Brick Break, Poison Jab, Payback); Crabominable 63 (Ice Hammer, Close Combat, Stone Edge, Earthquake)

**Hau'oli Cemetery**
- *Captain Ilima*: Gumshoos 51 (Crunch, Hyper Fang, Super Fang); Smeargle 51 (Extreme Speed, Flamethrower, Surf, Energy Ball); Komala 51 (Sucker Punch, Wood Hammer, Slam)

**Route 3**
- *Pokémon Trainer Hau*: Pikachu 13 (Growl, Play Nice, Quick Attack, Electro Ball); Popplio 14 (Water Gun, Growl, Disarming Voice, Baby-Doll Eyes); Rowlet 14 (Leafage, Growl, Peck, Astonish); Litten 14 (Ember, Growl, Lick, Leer); Popplio 13 (Water Gun, Growl, Disarming Voice, Baby-Doll Eyes); Noibat 11 (Supersonic, Tackle, Absorb, Gust); Pikachu 12 (Thunder Shock, Growl, Play Nice, Quick Attack); Rowlet 13 (Leafage, Growl, Peck, Astonish); Litten 13 (Ember, Growl, Lick, Leer)
- *Ace Trainer Makana*: Rockruff 13 (Stealth Rock, Bite); Slowpoke 14 (Yawn, Confusion, Water Gun); Slowpoke 14 (Confusion, Water Gun, Yawn); Butterfree 14 (Silver Wind, Roost)

**Seaward Cave**
- *Ultra Recon Squad Dulse*: Furfrou 13 (Growl, Sand Attack, Baby-Doll Eyes, Headbutt)
- *Ultra Recon Squad Soliera*: Furfrou 13 (Growl, Sand Attack, Baby-Doll Eyes, Headbutt)

**Heahea City**
- *Pokémon Trainer Dexio*: Slowpoke 15 (Confusion, Water Gun); Espeon 16 (Confusion, Quick Attack); Mime Jr. 15 (Confusion, Pound); Espeon 15 (Psybeam, Quick Attack)
- *Pokémon Trainer Sina*: Delibird 15 (Present); Glaceon 16 (Icy Wind, Quick Attack); Smoochum 15 (Powder Snow, Pound); Glaceon 15 (Icy Wind, Quick Attack)

**Paniola Town**
- *Pokémon Trainer Hau*: Pikachu 16 (Electro Ball, Quick Attack); Brionne 17 (Aqua Jet, Disarming Voice, Pound); Dartrix 17 (Razor Leaf, Peck, Tackle); Torracat 17 (Fire Fang, Lick, Scratch); Brionne 16 (Aqua Jet, Disarming Voice, Pound); Pikachu 15 (Electro Ball, Quick Attack); Noibat 14 (Tackle, Bite); Eevee 14 (Baby-Doll Eyes, Quick Attack); Dartrix 16 (Razor Leaf, Peck, Tackle); Torracat 16 (Fire Fang, Lick, Scratch); Eevee 16 (Baby-Doll Eyes, Quick Attack)

**Paniola Ranch**
- *Ultra Recon Squad Dulse*: Poipole 20 (Fury Attack, Venoshock)
- *Ultra Recon Squad Soliera*: Poipole 20 (Acid, Fury Attack, Venoshock, Charm)

**Route 5**
- *Team Skull Gladion*: Zubat 17 (Bite, Wing Attack); Type: Null 18 (Tackle, Pursuit); Zorua 17 (Feint Attack, Scratch)
- *Ace Trainer Alexis*: Goomy 22 (Dragon Breath, Bide); Sylveon 23 (Draining Kiss, Swift)

**Brooklet Hill**
- *Captain Lana*: Lanturn 60 (Discharge, Hydro Pump, Thunder Wave, Icy Wind); Cloyster 60 (Spike Cannon, Icicle Crash, Smart Strike, Spikes); Araquanid 60 (Liquidation, Leech Life, Crunch, Frost Breath)

**Royal Avenue**
- *Pokémon Trainer Hau*: Brionne 19 (Aqua Jet, Disarming Voice, Pound); Dartrix 19 (Razor Leaf, Peck, Tackle); Torracat 19 (Fire Fang, Lick, Scratch); Brionne 20 (Aqua Jet, Disarming Voice, Pound); Dartrix 20 (Razor Leaf, Peck, Tackle); Torracat 20 (Fire Fang, Lick, Scratch)
- *Team Skull Gladion*: Type: Null 19 (Tackle, Pursuit); Type: Null 20 (Tackle, Pursuit)
- *Captain Kiawe*: Growlithe 26 (Bite, Fire Fang); Fletchinder 26 (Ember, Quick Attack, Peck); A-Marowak 27 (Flame Wheel, Hex, Bonemerang, Will-O-Wisp); Arcanine 60 (Crunch, Flare Blitz, Extreme Speed); Talonflame 60 (Quick Attack, Flare Blitz, Brave Bird); A-Marowak 60 (Flare Blitz, Shadow Bone, Bone Rush)

**Wela Volcano Park**
- *Ace Trainer Jim*: Kadabra 21 (Psybeam, Disable); Noibat 20 (Wing Attack, Bite, Supersonic)

**Route 8**
- *Ace Trainer Eileen*: Wingull 21 (Air Cutter, Water Pulse, Quick Attack); Fearow 22 (Aerial Ace, Pursuit, Fury Attack); Fletchinder 23 (Ember, Peck, Quick Attack); Fearow 23 (Aerial Ace, Pursuit, Fury Attack)
- *Pokémon Trainer Anabel*: Alakazam 61 (Psychic, Focus Blast, Psyshock, Disable); Weavile 61 (Night Slash, Quick Attack, X-Scissor, Brick Break); Mismagius 61 (Shadow Ball, Dazzling Gleam, Energy Ball, Thunderbolt); Salamence 61 (Dragon Claw, Zen Headbutt, Fire Fang, Thunder Fang); Snorlax 61 (Body Slam, Crunch, Heavy Slam, Yawn)
- *Captain Mina*: Klefki 61 (Dazzling Gleam, Flash Cannon, Light Screen, Reflect); Granbull 61 (Crunch, Play Rough, Earthquake, Stone Edge); Shiinotic 61 (Spore, Moonblast, Dream Eater, Giga Drain); Wigglytuff 61 (Dazzling Gleam, Hyper Voice, Flamethrower, Ice Beam); Ribombee 61 (Pollen Puff, Dazzling Gleam, Psychic, Energy Ball)

**Lush Jungle**
- *Captain Mallow*: Phantump 26 (Leech Seed, Feint Attack, Confuse Ray, Astonish); Shiinotic 26 (Ingrain, Mega Drain, Sleep Powder, Astonish); Steenee 27 (Teeter Dance, Magical Leaf, Double Slap, Rapid Spin); Trevenant 51 (Horn Leech, Shadow Claw, Leech Seed); Shiinotic 51 (Moonblast, Giga Drain, Spore); Tsareena 51 (Trop Kick, Low Sweep, U-turn); Trevenant 60 (Horn Leech, Shadow Claw, Leech Seed); Shiinotic 60 (Moonblast, Giga Drain, Spore, Ingrain); Tsareena 60 (Power Whip, High Jump Kick, Zen Headbutt, U-turn)
- *Captain Lana*: Lanturn 51 (Discharge, Hydro Pump, Thunder Wave); Cloyster 51 (Spike Cannon, Icicle Crash, Spikes); Araquanid 51 (Liquidation, Leech Life, Crunch)

**Diglett's Tunnel**
- *Pokémon Trainer Hau*: Pikachu 23 (Electro Ball, Quick Attack); Eevee 23 (Quick Attack, Bite); Brionne 24 (Bubble Beam, Disarming Voice); Dartrix 24 (Razor Leaf, Pluck); Torracat 24 (Fire Fang, Bite); Eevee 23 (Bite, Quick Attack); Pikachu 24 (Quick Attack, Electro Ball); Noibat 23 (Wing Attack, Bite); Brionne 25 (Bubble Beam, Disarming Voice); Dartrix 25 (Razor Leaf, Pluck); Torracat 25 (Fire Fang, Bite)

**Konikoni City**
- *Captain Lana*: Chinchou 26 (Electro Ball, Bubble Beam, Thunder Wave); Shellder 26 (Supersonic, Icicle Spear, Water Gun); Araquanid 27 (Bubble Beam, Bug Bite, Bite)

**Akala Outskirts**
- *Team Skull Admin Plumeria*: Golbat 25 (Air Cutter, Confuse Ray); Salandit 26 (Flame Burst, Double Slap, Poison Gas); Golbat 26 (Poison Fang, Wing Attack, Confuse Ray); Salandit 27 (Flame Burst, Dragon Rage, Poison Gas)

**Ruins of Life**
- *Island Kahuna Olivia*: Nosepass 26 (Rock Slide, Spark, Thunder Wave); Boldore 26 (Rock Blast, Mud-Slap, Headbutt); Lycanroc 27 (Bite, Rock Throw); Anorith 27 (Bug Bite, Smack Down, Metal Claw); Lileep 27 (Giga Drain, Ancient Power, Brine); Lycanroc 28 (Bite, Rock Tomb)

**Aether Paradise**
- *Aether Branch Chief Faba*: Hypno 39 (Psychic, Hypnosis, Disable, Nightmare); Slowbro 39 (Yawn, Psychic, Amnesia, Headbutt); Bruxish 39 (Aqua Jet, Crunch, Psychic Fangs); Hypno 40 (Psychic, Hypnosis, Disable, Nightmare); Hypno 43 (Psychic, Hypnosis, Disable, Nightmare); Claydol 44 (Earth Power, Extrasensory, Ancient Power, Grass Knot); Bruxish 44 (Aqua Jet, Crunch, Psychic Fangs, Waterfall); Hypno 45 (Psychic, Hypnosis, Focus Blast, Nightmare); Claydol 63 (Earth Power, Extrasensory, Ancient Power, Grass Knot); Bruxish 63 (Aqua Jet, Crunch, Psychic Fangs, Waterfall); Hypno 63 (Psychic, Hypnosis, Focus Blast, Dream Eater)
- *Team Skull Gladion*: Golbat 38 (Acrobatics, Poison Fang); Type: Null 39 (Pursuit, Crush Claw, X-Scissor); Type: Null 44 (Pursuit, Crush Claw, X-Scissor, Iron Head); Golbat 43 (Acrobatics, Poison Fang, Venoshock, Steel Wing); Zoroark 43 (Snarl, Hyper Voice, Grass Knot)
- *Aether Foundation Faba*: Slowbro 61 (Yawn, Psychic, Amnesia, Ice Beam); Bruxish 61 (Aqua Jet, Crunch, Psychic Fangs, Screech); A-Raichu 61 (Psychic, Thunderbolt, Quick Attack, Nuzzle); Alakazam 61 (Psychic, Psyshock, Disable, Dazzling Gleam); Hypno 61 (Psychic, Hypnosis, Focus Blast, Dream Eater); Claydol 63 (Earth Power, Extrasensory, Ancient Power, Grass Knot); Bruxish 63 (Aqua Jet, Crunch, Psychic Fangs, Screech); A-Raichu 63 (Psychic, Thunderbolt, Quick Attack, Nuzzle); Alakazam 63 (Psychic, Psyshock, Disable, Dazzling Gleam); Hypno 63 (Psychic, Hypnosis, Focus Blast, Dream Eater)
- *Pokémon Trainer Hau*: A-Raichu 43 (Thunderbolt, Quick Attack, Psychic); Flareon 42 (Fire Fang, Quick Attack); Noivern 42 (Dragon Pulse, Air Cutter); Tauros 42 (Pursuit, Horn Attack); Primarina 44 (Water Pulse, Disarming Voice); A-Raichu 43 (Electro Ball, Quick Attack, Psychic); Vaporeon 42 (Water Pulse, Quick Attack); Decidueye 44 (Razor Leaf, Spirit Shackle); Leafeon 42 (Giga Drain, Quick Attack); Incineroar 44 (Fire Fang, Darkest Lariat); A-Raichu 38 (Thunderbolt, Quick Attack, Psychic); Flareon 38 (Fire Fang, Quick Attack); Primarina 39 (Sparkling Aria, Disarming Voice); A-Raichu 38 (Electro Ball, Quick Attack, Psychic); Vaporeon 38 (Water Pulse, Quick Attack); Decidueye 39 (Razor Leaf, Spirit Shackle); Leafeon 38 (Giga Drain, Quick Attack); Incineroar 39 (Fire Fang, Darkest Lariat); A-Raichu 42 (Thunderbolt, Quick Attack, Psychic); Flareon 41 (Fire Fang, Quick Attack); Noivern 41 (Dragon Pulse, Air Cutter); Tauros 41 (Pursuit, Horn Attack); Primarina 43 (Water Pulse, Disarming Voice); A-Raichu 42 (Electro Ball, Quick Attack, Psychic); Vaporeon 41 (Water Pulse, Quick Attack); Decidueye 43 (Razor Leaf, Spirit Shackle); Leafeon 41 (Giga Drain, Quick Attack); Incineroar 43 (Fire Fang, Darkest Lariat)
- *Team Skull Boss Guzma*: Golisopod 41 (Swords Dance, Razor Shell, First Impression); Ariados 40 (Fell Stinger, Sucker Punch, Shadow Sneak); Masquerain 40 (Air Slash, Bug Buzz); Pinsir 40 (Double Hit, Brick Break, X-Scissor); Golisopod 45 (Sucker Punch, Razor Shell, First Impression); Masquerain 45 (Air Slash, Bug Buzz, Icy Wind); Pinsir 45 (Throat Chop, Storm Throw, X-Scissor, Stone Edge); Vikavolt 45 (Flash Cannon, Thunderbolt, Bug Buzz, Energy Ball)
- *Pokémon Trainer Lillie*: Clefairy 60 (Moonblast, Sing, Reflect, Light Screen)
- *Ultra Recon Squad Dulse*: Poipole 47 (Nasty Plot, Poison Jab, Toxic, Fell Stinger)
- *Ultra Recon Squad Soliera*: Poipole 47 (Nasty Plot, Poison Jab, Toxic, Fell Stinger)
- *Aether President Lusamine*: Clefable 41 (Moonblast, Cosmic Power, Metronome); Lilligant 41 (Petal Dance, Teeter Dance, Stun Spore); Mismagius 41 (Shadow Ball, Mystical Fire, Power Gem); Milotic 41 (Hydro Pump, Safeguard, Flail); Bewear 41 (Baby-Doll Eyes, Hammer Arm, Take Down); Clefable 47 (Moonblast, Charm, Psychic, Hyper Voice); Lilligant 47 (Petal Dance, Teeter Dance, Stun Spore); Lopunny 47 (Dizzy Punch, Thunder Punch, Ice Punch, Fire Punch); Milotic 47 (Hydro Pump, Icy Wind, Flail, Dragon Pulse); Bewear 47 (Zen Headbutt, Drain Punch, Take Down, Dual Chop)

**Malie City**
- *Pokémon Trainer Hau*: A-Raichu 28 (Electro Ball, Quick Attack, Psychic); Flareon 28 (Fire Fang, Quick Attack); Brionne 29 (Bubble Beam, Disarming Voice); Vaporeon 28 (Water Pulse, Quick Attack); Dartrix 29 (Razor Leaf, Pluck); Leafeon 28 (Giga Drain, Quick Attack); Torracat 29 (Fire Fang, Bite); Brionne 30 (Bubble Beam, Disarming Voice); Noibat 28 (Wing Attack, Bite); Tauros 28 (Pursuit, Horn Attack); A-Raichu 29 (Electro Ball, Quick Attack, Psychic); Dartrix 30 (Razor Leaf, Pluck); Torracat 30 (Fire Fang, Bite)
- *Island Kahuna Nanu*: Sableye 38 (Power Gem, Shadow Ball, Fake Out); Krokorok 38 (Crunch, Assurance, Swagger, Earthquake); A-Persian 39 (Power Gem, Fake Out, Dark Pulse); Sableye 43 (Power Gem, Shadow Ball, Fake Out); Krokorok 43 (Crunch, Assurance, Swagger, Earthquake); A-Persian 44 (Power Gem, Fake Out, Dark Pulse)
- *Pokémon Trainer Ryuki*: Turtonator 29 (Flamethrower, Dragon Tail, Iron Defense); Drampa 29 (Glare, Echoed Voice, Dragon Breath); Gabite 29 (Dual Chop, Take Down, Sand Tomb); Garchomp 58 (Dragon Claw, Crunch, Earthquake, Poison Jab); Drampa 58 (Dragon Pulse, Hyper Voice, Blizzard, Thunder); Turtonator 58 (Overheat, Dragon Pulse, Fire Blast, Focus Blast); Dragonite 58 (Hurricane, Dragon Rush, Fire Punch, Thunder Punch); Kommo-o 58 (Clanging Scales, Focus Blast, Flash Cannon, Flamethrower)
- *Ace Trainer Chase*: A-Grimer 29 (Poison Fang, Minimize, Fling, Knock Off); A-Grimer 30 (Poison Fang, Minimize, Fling, Knock Off)

**Malie Garden**
- *Team Skull Boss Guzma*: Golisopod 31 (Swords Dance, Razor Shell, First Impression); Ariados 30 (Fell Stinger, Sucker Punch, Shadow Sneak, Infestation); Golisopod 34 (Sucker Punch, Razor Shell, First Impression); Masquerain 34 (Air Slash, Bug Buzz, Icy Wind)

**Mount Hokulani**
- *Pokémon Trainer Molayne*: Skarmory 29 (Air Cutter, Metal Claw); Metang 29 (Zen Headbutt, Bullet Punch, Pursuit); A-Dugtrio 30 (Metal Claw, Mud Bomb, Sucker Punch)

**Hokulani Observatory**
- *Captain Sophocles*: Togedemaru 51 (Fell Stinger, Zing Zap, Spiky Shield); Magnezone 51 (Flash Cannon, Discharge, Tri Attack); A-Golem 51 (Stone Edge, Steamroller, Thunder Punch)

**Route 15**
- *Ace Trainer Yuki*: A-Sandshrew 32 (Fury Swipes, Iron Defense, Slash, Iron Head); A-Marowak 33 (Bonemerang, Will-O-Wisp, Shadow Bone, Thrash); Gible 34 (Dragon Claw, Slash); A-Marowak 35 (Shadow Bone, Bonemerang, Flame Wheel)
- *Team Skull Admin Plumeria*: Golbat 34 (Air Cutter, Confuse Ray, Poison Fang); Salazzle 35 (Flame Burst, Double Slap, Toxic, Dragon Rage); Golbat 37 (Wing Attack, Poison Fang); Salazzle 38 (Dragon Pulse, Flamethrower, Sludge Bomb)
- *Ace Trainer Karla*: A-Vulpix 34 (Hex, Aurora Beam, Extrasensory, Safeguard); Haunter 34 (Confuse Ray, Sucker Punch, Payback, Shadow Ball); Wigglytuff 35 (Sing, Defense Curl, Disable, Double Slap); A-Sandshrew 36 (Iron Head, Ice Ball); Haunter 36 (Shadow Ball, Dark Pulse); Wigglytuff 37 (Hyper Voice, Dazzling Gleam)

**Aether House**
- *Team Skull Gladion*: Golbat 37 (Acrobatics, Poison Fang); Sneasel 37 (Icy Wind, Metal Claw, Feint Attack, Quick Attack); Type: Null 38 (Pursuit, Crush Claw, X-Scissor); Golbat 42 (Acrobatics, Poison Fang, Venoshock); Zoroark 42 (Snarl, Hyper Voice); Type: Null 43 (Pursuit, Crush Claw, X-Scissor)
- *Island Kahuna Nanu*: Sableye 52 (Power Gem, Dark Pulse, Shadow Ball); Absol 52 (Night Slash, Psycho Cut, Sucker Punch); A-Persian 53 (Power Gem, Fake Out, Dark Pulse)

**Route 16**
- *Pokémon Trainer Dexio*: Espeon 63 (Psychic, Shadow Ball, Dazzling Gleam, Power Swap); A-Raichu 63 (Psychic, Thunderbolt, Light Screen, Reflect); Slowking 63 (Psychic, Power Gem, Ice Beam, Flamethrower); Metagross 63 (Meteor Mash, Zen Headbutt, Bullet Punch, Brick Break); Alakazam 63 (Psychic, Psyshock, Focus Blast, Energy Ball); ZYGARDE, small, 63 (Crunch, Earthquake, Camouflage, Dragon Pulse)

**Shady House**
- *Team Skull Boss Guzma*: Golisopod 37 (Swords Dance, Razor Shell, First Impression); Ariados 36 (Fell Stinger, Sucker Punch, Shadow Sneak, Infestation); Golisopod 41 (Sucker Punch, Razor Shell, First Impression); Masquerain 41 (Air Slash, Bug Buzz, Icy Wind); Pinsir 41 (Throat Chop, Storm Throw, X-Scissor)

**Mount Lanakila**
- *Pokémon Trainer Gladion*: Crobat 52 (Acrobatics, Cross Poison); Weavile 52 (Ice Shard, Night Slash, Metal Claw); Lucario 52 (Aura Sphere, Metal Claw, Quick Attack); Silvally 53 (Crunch, Crush Claw, X-Scissor, Multi-Attack); Crobat 53 (Acrobatics, Cross Poison); Zoroark 53 (Night Daze, Hyper Voice, Grass Knot); Silvally 55 (Crunch, Crush Claw, X-Scissor, Multi-Attack); Lucario 53 (Aura Sphere, Metal Claw, Quick Attack); Lucario 55 (Aura Sphere, Metal Claw, Quick Attack)
- *Ace Trainer Seth*: Scyther 51 (X-Scissor, Night Slash, Double Hit, Air Slash); Malamar 52 (Psycho Cut, Slash, Night Slash, Superpower)
- *Ace Trainer Kailee*: Shiinotic 51 (Strength Sap, Spore, Moonblast, Dream Eater); Clefable 52 (Sing, Double Slap, Minimize, Metronome)
- *Ace Trainer Jada*: Vanilluxe 52 (Acid Armor, Ice Beam, Hail, Mirror Coat); Mismagius 53 (Growl, Psywave, Spite, Astonish)
- *Ace Trainer Kaimana*: Vikavolt 52 (Bug Buzz, Dig, Zap Cannon, Agility); Forretress 53 (Explosion, Iron Defense, Gyro Ball, Double-Edge)
- *Pokémon Trainer Hau*: A-Raichu 53 (Thunderbolt, Quick Attack, Psychic, Focus Blast); Flareon 53 (Flare Blitz, Quick Attack, Charm, Baby-Doll Eyes); Komala 53 (Wood Hammer, Sucker Punch, Earthquake, Shadow Claw); Primarina 54 (Sparkling Aria, Moonblast, Hyper Voice); Vaporeon 53 (Hydro Pump, Quick Attack, Charm, Baby-Doll Eyes); Decidueye 54 (Spirit Shackle, Leaf Blade, Smack Down); Leafeon 53 (Leaf Blade, Quick Attack, Charm, Baby-Doll Eyes); Incineroar 54 (Darkest Lariat, Flare Blitz, Earthquake)

**Pokemon League**
- *Elite Four Hala*: Hariyama 54 (Fake Out, Close Combat, Knock Off); Primeape 54 (Cross Chop, Outrage, Punishment, Pursuit); Bewear 54 (Hammer Arm, Brutal Swing); Poliwrath 54 (Waterfall, Submission); Crabominable 55 (Ice Hammer, Close Combat); Hariyama 63 (Fake Out, Close Combat, Knock Off, Heavy Slam); Primeape 63 (Cross Chop, Rock Slide, Punishment, Stomping Tantrum); Bewear 63 (Hammer Arm, Brutal Swing, Dragon Claw, Shadow Claw); Poliwrath 63 (Waterfall, Brick Break, Poison Jab, Payback); Crabominable 63 (Ice Hammer, Close Combat, Stone Edge, Earthquake)
- *Elite Four Olivia*: Relicanth 54 (Hydro Pump, Ancient Power, Yawn); Carbink 54 (Power Gem, Moonblast, Reflect); A-Golem 54 (Thunder Punch, Rock Blast, Steamroller); Probopass 54 (Earth Power, Power Gem, Thunder Wave, Sandstorm); Lycanroc 55 (Crunch, Stone Edge, Counter, Rock Climb); Relicanth 63 (Head Smash, Waterfall, Yawn, Earthquake); Carbink 63 (Power Gem, Moonblast, Reflect, Stealth Rock); A-Golem 63 (Thunder Punch, Stone Edge, Earthquake, Heavy Slam); Probopass 63 (Earth Power, Power Gem, Dazzling Gleam, Flash Cannon); Lycanroc 63 (Crunch, Stone Edge, Brick Break, Rock Climb); Armaldo 56 (Crush Claw, X-Scissor, Rock Blast); Cradily 56 (Rock Tomb, Energy Ball, Stealth Rock); Gigalith 56 (Stone Edge, Bulldoze, Iron Head); Probopass 56 (Earth Power, Power Gem, Thunder Wave, Sandstorm); Lycanroc 57 (Crunch, Stone Edge, Counter, Rock Climb); Armaldo 66 (Crush Claw, X-Scissor, Stone Edge, Liquidation); Cradily 66 (Stone Edge, Seed Bomb, Sludge Wave, Earth Power); Gigalith 66 (Stone Edge, Earthquake, Iron Head, Throat Chop); Probopass 66 (Earth Power, Power Gem, Dazzling Gleam, Flash Cannon); Lycanroc 66 (Crunch, Stone Edge, Fire Punch, Rock Climb)
- *Elite Four Acerola*: Sableye 54 (Shadow Claw, Zen Headbutt, Confuse Ray, Fake Out); Drifblim 54 (Ominous Wind, Focus Energy, Amnesia, Baton Pass); Dhelmise 54 (Slam, Shadow Ball, Energy Ball, Whirlpool); Froslass 54 (Blizzard, Shadow Ball, Confuse Ray, Ice Shard); Palossand 55 (Shadow Ball, Earth Power, Giga Drain, Iron Defense); Sableye 63 (Shadow Claw, Zen Headbutt, Brick Break, Fake Out); Drifblim 63 (Shadow Ball, Thunderbolt, Psychic, Will-O-Wisp); Dhelmise 63 (Phantom Force, Heavy Slam, Earthquake, Brutal Swing); Froslass 63 (Blizzard, Shadow Ball, Thunderbolt, Ice Shard); Palossand 63 (Shadow Ball, Earth Power, Sludge Bomb, Giga Drain); Banette 56 (Shadow Claw, Feint Attack, Infestation, Screech); Drifblim 56 (Ominous Wind, Focus Energy, Amnesia, Baton Pass); Dhelmise 56 (Slam, Shadow Ball, Energy Ball, Whirlpool); Froslass 56 (Blizzard, Shadow Ball, Confuse Ray, Ice Shard); Palossand 57 (Shadow Ball, Earth Power, Giga Drain, Iron Defense); Banette 66 (Shadow Claw, Sucker Punch, Infestation, Shadow Sneak); Drifblim 66 (Shadow Ball, Thunderbolt, Psychic, Will-O-Wisp); Dhelmise 66 (Phantom Force, Heavy Slam, Earthquake, Power Whip); Froslass 66 (Blizzard, Shadow Ball, Thunderbolt, Ice Shard); Palossand 66 (Shadow Ball, Earth Power, Sludge Bomb, Giga Drain)
- *Elite Four Kahili*: Skarmory 54 (Slash, Steel Wing, Feint, Spikes); Crobat 54 (Air Slash, Swift, Supersonic, Poison Fang); Oricorio 54 (Revelation Dance, Teeter Dance, Air Slash, Feather Dance); Mandibuzz 54 (Bone Rush, Brave Bird, Punishment, Flatter); Toucannon 55 (Bullet Seed, Rock Blast, Beak Blast, Screech); Skarmory 63 (Steel Wing, Night Slash, Rock Slide, Spikes); Crobat 63 (Air Slash, Shadow Ball, Dark Pulse, Sludge Bomb); Oricorio 63 (Revelation Dance, Teeter Dance, Air Slash, Feather Dance); Mandibuzz 63 (Snarl, Air Slash, Roost, Toxic); Toucannon 63 (Bullet Seed, Rock Blast, Beak Blast, Brick Break); Braviary 56 (Crush Claw, Brave Bird, Air Slash, Scary Face); Hawlucha 56 (Flying Press, Throat Chop, Dual Chop, Poison Jab); Oricorio 56 (Revelation Dance, Teeter Dance, Air Slash, Feather Dance); Mandibuzz 56 (Bone Rush, Brave Bird, Punishment, Flatter); Toucannon 57 (Bullet Seed, Rock Blast, Beak Blast, Screech); Braviary 66 (Crush Claw, Brave Bird, Superpower, Scary Face); Hawlucha 66 (Flying Press, Throat Chop, Dual Chop, Poison Jab); Oricorio 66 (Revelation Dance, Teeter Dance, Air Slash, Feather Dance); Mandibuzz 66 (Snarl, Air Slash, Roost, Toxic); Toucannon 66 (Bullet Seed, Rock Blast, Beak Blast, Brick Break)
- *Pokémon Professor Kukui*: Lycanroc 57 (Stone Edge, Accelerock, Crunch, Stealth Rock); A-Ninetales 56 (Dazzling Gleam, Blizzard, Ice Shard, Safeguard); Braviary 56 (Crush Claw, Brave Bird, Whirlwind, Tailwind); Magnezone 56 (Thunderbolt, Flash Cannon, Thunder Wave, Mirror Coat); Snorlax 56 (Body Slam, Crunch, Heavy Slam, High Horsepower); Incineroar 58 (Flare Blitz, Darkest Lariat, Outrage, Cross Chop); Primarina 58 (Sparkling Aria, Moonblast, Aqua Jet, Hyper Voice); Decidueye 58 (Leaf Blade, Spirit Shackle, Brave Bird, Sucker Punch); Lycanroc 65 (Stone Edge, Accelerock, Crunch, Stealth Rock); A-Ninetales 65 (Dazzling Gleam, Blizzard, Ice Shard, Safeguard); Braviary 65 (Crush Claw, Brave Bird, Whirlwind, Tailwind); Magnezone 65 (Thunderbolt, Flash Cannon, Thunder Wave, Mirror Coat); Snorlax 65 (Body Slam, Crunch, Heavy Slam, High Horsepower); Incineroar 65 (Flare Blitz, Darkest Lariat, Outrage, Cross Chop); Primarina 65 (Sparkling Aria, Moonblast, Aqua Jet, Hyper Voice); Decidueye 65 (Leaf Blade, Spirit Shackle, Brave Bird, Sucker Punch); Lycanroc 69 (Stone Edge, Accelerock, Crunch, Stealth Rock); A-Ninetales 68 (Dazzling Gleam, Blizzard, Ice Shard, Safeguard); Braviary 68 (Crush Claw, Brave Bird, Whirlwind, Tailwind); Magnezone 68 (Thunderbolt, Flash Cannon, Thunder Wave, Mirror Coat); Snorlax 68 (Body Slam, Crunch, Heavy Slam, High Horsepower); Incineroar 68 (Flare Blitz, Darkest Lariat, Outrage, Cross Chop); Primarina 68 (Sparkling Aria, Moonblast, Aqua Jet, Hyper Voice); Decidueye 68 (Leaf Blade, Spirit Shackle, Brave Bird, Sucker Punch)
- *Pokémon Trainer Hau*: A-Raichu 63 (Thunderbolt, Quick Attack, Psychic, Focus Blast); Flareon 63 (Flare Blitz, Quick Attack, Charm, Baby-Doll Eyes); Komala 63 (Wood Hammer, Sucker Punch, Earthquake, Shadow Claw); Crabominable 63 (Close Combat, Ice Hammer, Stone Edge, Brutal Swing); Primarina 63 (Sparkling Aria, Moonblast, Hyper Voice); Vaporeon 63 (Hydro Pump, Quick Attack, Charm, Baby-Doll Eyes); Decidueye 63 (Spirit Shackle, Leaf Blade, Smack Down); Leafeon 63 (Leaf Blade, Quick Attack, Charm, Baby-Doll Eyes); Incineroar 63 (Darkest Lariat, Flare Blitz, Earthquake); A-Raichu 59 (Thunderbolt, Quick Attack, Psychic, Focus Blast); Flareon 58 (Flare Blitz, Quick Attack, Charm, Baby-Doll Eyes); Tauros 58 (Zen Headbutt, Iron Head, Earthquake, Double-Edge); Noivern 58 (Dragon Pulse, Air Slash, Dark Pulse, Super Fang); Crabominable 59 (Power-Up Punch, Ice Hammer, Stone Edge, Dizzy Punch); Primarina 60 (Sparkling Aria, Moonblast, Hyper Voice); Vaporeon 58 (Hydro Pump, Quick Attack, Charm, Baby-Doll Eyes); Decidueye 60 (Spirit Shackle, Leaf Blade, Smack Down); Leafeon 58 (Leaf Blade, Quick Attack, Charm, Baby-Doll Eyes); Incineroar 60 (Darkest Lariat, Flare Blitz, Earthquake); A-Raichu 69 (Thunderbolt, Quick Attack, Psychic, Focus Blast); Flareon 68 (Flare Blitz, Quick Attack, Charm, Baby-Doll Eyes); Tauros 68 (Zen Headbutt, Iron Head, Earthquake, Double-Edge); Noivern 68 (Dragon Pulse, Air Slash, Dark Pulse, Super Fang); Crabominable 69 (Power-Up Punch, Ice Hammer, Stone Edge, Dizzy Punch); Primarina 70 (Sparkling Aria, Moonblast, Hyper Voice); Vaporeon 68 (Hydro Pump, Quick Attack, Charm, Baby-Doll Eyes); Decidueye 70 (Spirit Shackle, Leaf Blade, Smack Down); Leafeon 68 (Leaf Blade, Quick Attack, Charm, Baby-Doll Eyes); Incineroar 70 (Darkest Lariat, Flare Blitz, Earthquake)
- *Captain Sophocles*: Togedemaru 61 (Electric Terrain, Zing Zap, Spiky Shield, Fell Stinger); Magnezone 61 (Flash Cannon, Discharge, Tri Attack, Reflect); Electivire 61 (Thunder Punch, Giga Impact, Fire Punch, Quick Attack); Vikavolt 61 (Bug Buzz, Thunderbolt, Air Slash, Guillotine); A-Golem 61 (Stone Edge, Steamroller, Thunder Punch, Heavy Slam); Togedemaru 67 (Electric Terrain, Zing Zap, Spiky Shield, Fell Stinger); Magnezone 67 (Flash Cannon, Discharge, Tri Attack, Reflect); Electivire 67 (Thunder Punch, Giga Impact, Fire Punch, Quick Attack); Vikavolt 67 (Bug Buzz, Thunderbolt, Air Slash, Guillotine); A-Golem 67 (Stone Edge, Steamroller, Thunder Punch, Heavy Slam)
- *Pokémon Trainer Ryuki*: Garchomp 61 (Dragon Claw, Crunch, Earthquake, Poison Jab); Drampa 61 (Dragon Pulse, Hyper Voice, Blizzard, Thunder); Turtonator 61 (Overheat, Dragon Pulse, Fire Blast, Focus Blast); Dragonite 61 (Hurricane, Dragon Rush, Fire Punch, Thunder Punch); Kommo-o 61 (Clanging Scales, Focus Blast, Flash Cannon, Flamethrower); Garchomp 67 (Dragon Claw, Crunch, Earthquake, Poison Jab); Drampa 67 (Dragon Pulse, Hyper Voice, Blizzard, Thunder); Turtonator 67 (Overheat, Dragon Pulse, Fire Blast, Focus Blast); Dragonite 67 (Hurricane, Dragon Rush, Fire Punch, Thunder Punch); Kommo-o 67 (Clanging Scales, Focus Blast, Flash Cannon, Flamethrower)
- *Pokémon Trainer Gladion*: Crobat 63 (Acrobatics, Cross Poison, X-Scissor, Steel Wing); Weavile 63 (Ice Shard, Night Slash, Brick Break, Shadow Claw); Porygon-Z 63 (Tri Attack, Dark Pulse, Ice Beam, Thunderbolt); Lucario 63 (Aura Sphere, Flash Cannon, Extreme Speed, Psychic); Silvally 63 (Crunch, Crush Claw, X-Scissor, Multi-Attack); Crobat 68 (Acrobatics, Cross Poison, X-Scissor, Steel Wing); Zoroark 68 (Night Daze, Hyper Voice, Grass Knot, Foul Play); Porygon-Z 68 (Tri Attack, Dark Pulse, Ice Beam, Thunderbolt); Lucario 68 (Aura Sphere, Flash Cannon, Extreme Speed, Psychic); Venusaur 68 (Petal Blizzard, Sludge Bomb, Earthquake, Outrage); Silvally 70 (Crunch, Crush Claw, X-Scissor, Multi-Attack); Charizard 68 (Air Slash, Flamethrower, Earthquake, Outrage); Blastoise 68 (Surf, Ice Beam, Earthquake, Outrage)
- *Pokémon Trainer Molayne*: Skarmory 61 (Night Slash, Steel Wing, Aerial Ace, Spikes); A-Sandslash 61 (Icicle Crash, Gyro Ball, Earthquake, Shadow Claw); Magnezone 61 (Flash Cannon, Thunderbolt, Tri Attack, Screech); Metagross 61 (Hammer Arm, Meteor Mash, Bullet Punch, Zen Headbutt); A-Dugtrio 61 (Earthquake, Iron Head, Sucker Punch, Fissure)
- *Pokémon Trainer Plumeria*: Gengar 61 (Shadow Ball, Dark Pulse, Sludge Bomb, Dazzling Gleam); A-Muk 61 (Venoshock, Brick Break, Toxic, Rock Slide); Crobat 61 (Leech Life, Fly, Poison Fang, Protect); Toxapex 61 (Liquidation, Baneful Bunker, Recover, Poison Jab); Salazzle 61 (Sludge Bomb, Flamethrower, Dragon Pulse, Protect); Gengar 67 (Shadow Ball, Dark Pulse, Sludge Bomb, Dazzling Gleam); A-Muk 67 (Venoshock, Brick Break, Toxic, Rock Slide); Crobat 67 (Leech Life, Fly, Poison Fang, Protect); Toxapex 67 (Liquidation, Baneful Bunker, Recover, Poison Jab); Salazzle 67 (Sludge Bomb, Flamethrower, Dragon Pulse, Protect)
- *Island Kahuna Hapu*: A-Dugtrio 63 (Iron Head, Earthquake, Sandstorm, Rock Slide); Gastrodon 63 (Muddy Water, Mud Bomb, Sludge Wave, Ice Beam); Krookodile 63 (Earthquake, Crunch, Dragon Claw, Aerial Ace); Flygon 63 (Dragon Rush, Earthquake, Stone Edge, Steel Wing); Mudsdale 63 (Heavy Slam, Earthquake, Payback, Rock Slide); Golurk 68 (Dynamic Punch, Earthquake, Phantom Force, Stone Edge); Gastrodon 68 (Muddy Water, Mud Bomb, Sludge Wave, Ice Beam); Krookodile 68 (Earthquake, Crunch, Dragon Claw, Aerial Ace); Flygon 68 (Dragon Rush, Earthquake, Stone Edge, Steel Wing); Mudsdale 69 (Heavy Slam, Earthquake, Payback, Rock Slide)
- *Aether Foundation Faba*: Slowbro 61 (Yawn, Psychic, Amnesia, Ice Beam); Bruxish 61 (Aqua Jet, Crunch, Psychic Fangs, Screech); A-Raichu 61 (Psychic, Thunderbolt, Quick Attack, Nuzzle); Alakazam 61 (Psychic, Psyshock, Disable, Dazzling Gleam); Hypno 61 (Psychic, Hypnosis, Focus Blast, Dream Eater)
- *Elite Four Molayne*: Klefki 56 (Spikes, Thunder Wave, Flash Cannon, Reflect); Bisharp 56 (Night Slash, Iron Head, X-Scissor, Metal Sound); Magnezone 56 (Flash Cannon, Thunderbolt, Tri Attack, Screech); Metagross 56 (Hammer Arm, Meteor Mash, Bullet Punch, Zen Headbutt); A-Dugtrio 57 (Earthquake, Iron Head, Sucker Punch, Fissure); Klefki 66 (Spikes, Thunder Wave, Flash Cannon, Reflect); Bisharp 66 (Night Slash, Iron Head, X-Scissor, Poison Jab); Magnezone 66 (Flash Cannon, Thunderbolt, Tri Attack, Signal Beam); Metagross 66 (Hammer Arm, Meteor Mash, Bullet Punch, Zen Headbutt); A-Dugtrio 66 (Earthquake, Iron Head, Sucker Punch, Stone Edge)
- *Pokémon Trainer Guzma*: Golisopod 68 (Sucker Punch, Waterfall, First Impression, Brick Break); Vikavolt 68 (Flash Cannon, Thunderbolt, Bug Buzz, Energy Ball); Pinsir 68 (Throat Chop, Storm Throw, X-Scissor, Stone Edge); Masquerain 68 (Air Slash, Bug Buzz, Ice Beam, Energy Ball); Scizor 68 (X-Scissor, Iron Head, Night Slash, Bullet Punch)
- *Aether President Lusamine*: Clefable 68 (Moonblast, Charm, Psychic, Hyper Voice); Lilligant 68 (Petal Dance, Teeter Dance, Stun Spore); Lopunny 68 (Dizzy Punch, Thunder Punch, Ice Punch, Fire Punch); Milotic 68 (Hydro Pump, Icy Wind, Flail, Dragon Pulse); Bewear 68 (Zen Headbutt, Drain Punch, Take Down, Dual Chop)

**Seafolk Village**
- *Island Kahuna Nanu*: Sableye 63 (Power Gem, Dark Pulse, Shadow Ball, Toxic); Absol 63 (Night Slash, Psycho Cut, Sucker Punch, Aerial Ace); Honchkrow 63 (Aerial Ace, Sucker Punch, Snarl, Psychic); Krookodile 63 (Crunch, Dragon Claw, Aerial Ace, Earthquake); A-Persian 63 (Power Gem, Fake Out, Dark Pulse, Thunderbolt)
- *Captain Mina*: Mawile 51 (Iron Head, Play Rough, Sucker Punch); Granbull 51 (Stone Edge, Play Rough, Earthquake); Ribombee 51 (Pollen Puff, Dazzling Gleam, Psychic)

**Poni Wilds**
- *Ace Trainer Kekoa*: Skarmory 44 (Agility, Steel Wing, Slash, Metal Sound); Sharpedo 45 (Scary Face, Poison Fang, Crunch, Agility); Granbull 45 (Play Rough, Ice Fang, Fire Fang, Thunder Fang); Sharpedo 45 (Aqua Jet, Night Slash, Liquidation); Ampharos 46 (Discharge, Power Gem, Dragon Pulse)
- *Ace Trainer Lindsey*: Garbodor 44 (Toxic, Gunk Shot, Protect, Body Slam); Toxapex 45 (Poison Jab, Liquidation, Pin Missile); Garbodor 45 (Toxic, Gunk Shot, Protect, Body Slam); Toxapex 46 (Poison Jab, Liquidation, Pin Missile)
- *Ace Trainer Elwood*: Tropius 45 (Solar Beam); Lilligant 46 (Solar Beam)

**Ancient Poni Path**
- *Pokémon Trainer Dexio*: Espeon 61 (Psychic, Shadow Ball, Dazzling Gleam, Power Swap); A-Raichu 61 (Psychic, Thunderbolt, Light Screen, Reflect); Slowking 61 (Psychic, Power Gem, Ice Beam, Flamethrower); Metagross 61 (Meteor Mash, Zen Headbutt, Bullet Punch, Brick Break); Alakazam 61 (Psychic, Psyshock, Focus Blast, Energy Ball)

**Exeggutor Island**
- *Island Kahuna Hapu*: Golurk 53 (Hammer Arm, Earthquake, Shadow Punch, Stealth Rock); Gastrodon 53 (Muddy Water, Mud Bomb, Recover); Flygon 53 (Earth Power, Dragon Breath); Mudsdale 54 (Heavy Slam, Earthquake, Double Kick, Payback)

**Vast Poni Canyon**
- *Island Kahuna Hapu*: A-Dugtrio 47 (Iron Head, Earthquake, Sucker Punch, Sandstorm); Gastrodon 47 (Muddy Water, Mud Bomb, Recover); Flygon 47 (Earth Power, Dragon Breath); Mudsdale 48 (Heavy Slam, Earthquake, Double Kick, Counter)
- *Ultra Recon Squad Dulse*: Poipole 49 (Nasty Plot, Poison Jab, Toxic, Fell Stinger)
- *Ultra Recon Squad Soliera*: Poipole 49 (Nasty Plot, Poison Jab, Toxic, Fell Stinger)
- *Ace Trainer Kent*: A-Sandslash 46 (Icicle Spear, Metal Claw, Slash, Hail); A-Sandslash 47 (Icicle Spear, Metal Claw, Slash)
- *Ace Trainer Aimee*: A-Ninetales 46 (Dazzling Gleam, Ice Beam, Ice Shard, Hail); A-Ninetales 47 (Dazzling Gleam, Ice Beam, Ice Shard)
- *Ace Trainer Hiroshi*: Absol 46 (Detect, Psycho Cut, Me First, Sucker Punch); Lapras 47 (Ice Beam, Brine, Safeguard, Hydro Pump); A-Graveler 47 (Stealth Rock, Rock Blast, Discharge, Explosion); Lapras 48 (Ice Beam, Brine, Safeguard, Hydro Pump)
- *Ace Trainer Junko*: Lilligant 45 (Mega Drain, Synthesis, Teeter Dance, Quiver Dance); Weavile 46 (Screech, Night Slash, Snatch, Punishment); Mawile 47 (Stockpile, Swallow, Spit Up, Iron Head); Weavile 48 (Night Slash, Snatch, Punishment, Dark Pulse)

**Poni Grove**
- *Ace Trainer Jackson*: Bruxish 55 (Aqua Tail, Screech, Psychic Fangs, Synchronoise); A-Marowak 56 (Fling, Stomping Tantrum, Endeavor, Flare Blitz); Braviary 56 (Tailwind, Air Slash, Crush Claw, Sky Drop); Huntail 56 (Crunch, Aqua Tail, Coil, Hydro Pump); Braviary 57 (Air Slash, Crush Claw, Sky Drop, Whirlwind)

**Poni Plains**
- *Ace Trainer Angela*: Cloyster 58 (Aurora Beam, Spike Cannon, Spikes, Icicle Crash); Lurantis 59 (Slash, Sweet Scent, Solar Blade, Sunny Day); Gorebyss 58 (Psychic, Aqua Tail, Coil, Hydro Pump)
- *Ace Trainer Cole*: Drampa 56 (Dragon Pulse, Hyper Voice, Extrasensory, Light Screen); Goodra 57 (Dragon Pulse, Muddy Water, Feint); Druddigon 58 (Dragon Claw, Night Slash, Slash); Dragalge 58 (Dragon Pulse, Hydro Pump, Sludge Bomb); Kommo-o 59 (Dragon Claw, Close Combat, Dragon Dance)
- *Pokémon Trainer Dexio*: Espeon 60 (Psychic, Shadow Ball, Dazzling Gleam, Power Swap); A-Raichu 60 (Psychic, Thunderbolt, Light Screen, Reflect); Slowking 60 (Psychic, Power Gem, Ice Beam, Flamethrower); Metagross 60 (Meteor Mash, Zen Headbutt, Bullet Punch, Brick Break); Alakazam 60 (Psychic, Psyshock, Focus Blast, Energy Ball)

**Poni Gauntlet**
- *Captain Mina*: Klefki 61 (Dazzling Gleam, Flash Cannon, Light Screen, Reflect); Granbull 61 (Crunch, Play Rough, Earthquake, Stone Edge); Shiinotic 61 (Spore, Moonblast, Dream Eater, Giga Drain); Wigglytuff 61 (Dazzling Gleam, Hyper Voice, Flamethrower, Ice Beam); Ribombee 61 (Pollen Puff, Dazzling Gleam, Psychic, Energy Ball)

**Battle Tree**
- *Pokémon Trainer Red*: Pikachu 70 (Volt Tackle, Quick Attack, Light Screen, Nuzzle); Lapras 65 (Surf, Blizzard, Ice Shard, Psychic); Snorlax 65 (Body Slam, Heavy Slam, Crunch, High Horsepower); Venusaur 66 (Leaf Storm, Leech Seed, Sludge Bomb, Bulldoze); Charizard 66 (Fire Blast, Air Slash, Focus Blast, Will-O-Wisp); Blastoise 66 (Hydro Pump, Flash Cannon, Dark Pulse, Ice Beam); Pikachu 74 (Volt Tackle, Quick Attack, Light Screen, Nuzzle); Lapras 69 (Surf, Blizzard, Ice Shard, Psychic); Snorlax 69 (Body Slam, Heavy Slam, Crunch, High Horsepower); Venusaur 70 (Leaf Storm, Leech Seed, Sludge Bomb, Earthquake); Charizard 70 (Fire Blast, Air Slash, Focus Blast, Will-O-Wisp); Blastoise 70 (Hydro Pump, Flash Cannon, Dark Pulse, Ice Beam)
- *Pokémon Trainer Blue*: Alakazam 65 (Psychic, Future Sight, Shadow Ball, Reflect); Machamp 65 (Cross Chop, Bulk Up, Knock Off, Poison Jab); Aerodactyl 65 (Rock Slide, Crunch, Iron Head, Sky Drop); Exeggutor 65 (Leaf Storm, Psychic, Sludge Bomb, Hypnosis); Arcanine 65 (Extreme Speed, Flare Blitz, Thunder Fang, Bulldoze); Gyarados 65 (Aqua Tail, Crunch, Ice Fang, Dragon Dance); Alakazam 69 (Psychic, Future Sight, Shadow Ball, Reflect); Machamp 69 (Cross Chop, Bulk Up, Knock Off, Poison Jab); Aerodactyl 69 (Rock Slide, Crunch, Iron Head, Sky Drop); Exeggutor 69 (Leaf Storm, Psychic, Sludge Bomb, Hypnosis); Arcanine 69 (Extreme Speed, Flare Blitz, Thunder Fang, Bulldoze); Gyarados 69 (Aqua Tail, Crunch, Ice Fang, Dragon Dance)

**Team Rocket's Castle**
- *Pokémon Trainer Guzma*: Golisopod 64 (Sucker Punch, Waterfall, First Impression, Brick Break); Vikavolt 64 (Flash Cannon, Thunderbolt, Bug Buzz, Energy Ball); Pinsir 64 (Throat Chop, Storm Throw, X-Scissor, Stone Edge); Masquerain 64 (Air Slash, Bug Buzz, Ice Beam, Energy Ball); Scizor 64 (X-Scissor, Iron Head, Night Slash, Bullet Punch)
- *Team Plasma Ghetsis*: Cofagrigus 66 (Will-O-Wisp, Shadow Ball, Power Split, Dark Pulse); Bouffalant 66 (Head Charge, Poison Jab, Earthquake, Megahorn); Bisharp 66 (Iron Head, Night Slash, Stone Edge, X-Scissor); Hydreigon 66 (Dragon Pulse, Hyper Voice, Dark Pulse, Surf); Zekrom 68 (Bolt Strike, Hyper Voice, Dragon Claw, Zen Headbutt); Reshiram 68 (Blue Flare, Hyper Voice, Dragon Claw, Zen Headbutt)
- *Team Aqua Archie*: Mightyena 64 (Crunch, Fire Fang, Thunder Fang, Ice Fang); Crobat 64 (Air Slash, Toxic, Dark Pulse, Sludge Bomb); Muk 64 (Gunk Shot, Fire Punch, Thunder Punch, Ice Punch); Sharpedo 64 (Night Slash, Liquidation, Ice Fang, Poison Fang); Kyogre 66 (Hydro Pump, Ice Beam, Ancient Power, Thunder)
- *Team Magma Maxie*: Mightyena 64 (Crunch, Fire Fang, Thunder Fang, Ice Fang); Crobat 64 (Air Slash, Toxic, Dark Pulse, Sludge Bomb); Weezing 64 (Sludge Bomb, Thunderbolt, Shadow Ball, Pain Split); Camerupt 64 (Earthquake, Stone Edge, Flamethrower, Flash Cannon); Groudon 66 (Earthquake, Flamethrower, Ancient Power, Solar Beam)
- *Team Galactic Cyrus*: Houndoom 65 (Fire Blast, Dark Pulse, Sludge Bomb, Shadow Ball); Honchkrow 65 (Night Slash, Sky Attack, Heat Wave, Icy Wind); Crobat 65 (Cross Poison, Zen Headbutt, X-Scissor, Super Fang); Weavile 65 (Night Slash, Quick Attack, Ice Punch, Brick Break); Dialga 67 (Roar of Time, Flash Cannon, Earth Power, Thunderbolt); Palkia 67 (Spacial Rend, Surf, Earth Power, Thunderbolt)
- *Team Flare Lysandre*: Mienshao 65 (Fake Out, Dual Chop, High Jump Kick, U-turn); Pyroar 65 (Flamethrower, Hyper Voice, Snarl, Will-O-Wisp); Honchkrow 65 (Dark Pulse, Heat Wave, Psychic, Shadow Ball); Gyarados 65 (Crunch, Waterfall, Earthquake, Stone Edge); Xerneas 67 (Geomancy, Moonblast, Thunderbolt, Psyshock); Yveltal 67 (Oblivion Wing, Air Slash, Psychic, Shadow Ball)
- *Team Rainbow Rocket Giovanni*: Dugtrio 68 (Sandstorm, Earthquake, Sucker Punch, Stealth Rock); Nidoking 68 (Earthquake, Poison Jab, Throat Chop, Aqua Tail); Nidoqueen 68 (Surf, Sludge Wave, Earth Power, Flamethrower); Rhyperior 68 (Megahorn, Earthquake, Stone Edge, Thunder Punch); Mewtwo 70 (Zen Headbutt, Earthquake, Stone Edge, Drain Punch); Mewtwo 70 (Psystrike, Aura Sphere, Psychic, Ice Beam)

# WHAT IS UNSURE, WHAT IS THIN

**Unsure, gathered in one place**
- All sizes: estimates by eye from the area maps and walkthroughs.
- Which part of a place each numbered grass patch is.
- The exact turns in Haina Desert, the zigzag through Po Town, and which hidden grid tile some items lie on.
- LUSAMINE's five raised stats in Ultra Space (S/M); PHEROMOSA's and CELESTEELA's raised stat.
- Who holds the stolen POKéMON of Aether House in Moon and Ultra Moon.
- MINA's trial: that SOPHOCLES fights in US and NANU in UM comes from a walkthrough of Ultra Sun, one page on Ultra Moon and web search results that agree; no full Ultra Moon walkthrough was read.
- The guardians' return in US/UM when beaten and not caught (a search result says TAPU KOKO comes back once the title is defended; nothing on the other three). Whether REGIGIGAS needs the three REGI: the source names no condition.
- Prices of the set meals in Konikoni; what ROYCE's gift comes to; how the clever guard in Lab B asks for his things.
- The dressing of the League's rooms and of the Ultra Crater; the use of the tavern in Paniola Town.
- Where two sources disagree: the level of the traded TALONFLAME (43 or 59); KUKUI's S/M team (all but the starter 57, or LYCANROC 57 and the rest 56); ACEROLA's lead in US/UM (BANETTE here, SABLEYE on PokémonDB); the level of HAU's EEVEE in Paniola Town when his starter is TORRACAT (US/UM).
- Poni Beach: its look and size.
- On which road the staring fisherman stands (Route 16 or 15), and what becomes of FABA in the end.

**Thin**
- What houses look like inside: known by who is in them and what they give, seldom by furniture.
- Colours and ground of small roads (Routes 9, 11, 16): short notes.
- Lines of the people: we note what they are about, not what they say.
- The clothes shops' stock: only outlined (no page we may read lists it). Festival Plaza's missions: named, not listed.
- Item spots: the notable ones are placed; the rest are in the checklists by name only.
- Totem POKéMON in our 2D game: how a boost and called helpers should work is ours to design.

# PAGES USED

Facts only; nothing copied.
**Checked on 2026-12-29:** the list of places against PokémonDB (one was missing: Poni Beach); the joins read both ways; far more than 25 facts against PokémonDB, which the first version of these notes had not used. PokémonDB's tables, as we could read them, do not show which of the four games a row belongs to, so the splits by game rest on Serebii. A later check the same day held the list against a second one (German) and took more than 30 further facts at random: one trainer stood in the wrong place and has been moved, two places had to be told their second name. Three points rest on web search results only: who fights in MINA's trial, POIPOLE being handed over on the tower, and the return of TAPU KOKO.
- **serebii.net**: the Alola part of the Pokéarth (one page per place, for wild POKéMON, trainers, items, shops and area maps); the Sun and Moon section and the Ultra Sun and Ultra Moon section (island and grand trials, League, TEAM SKULL, AETHER, ULTRA RECON SQUAD, RAINBOW ROCKET, HAU, GLADION, legendaries, ULTRA BEASTS, wormholes, reverse world, ZYGARDE cells, gifts, trades, interactable POKéMON, Island Scan, Poké Ride, Poké Finder, Poké Pelago, Festival Plaza, Battle Royal, Battle Agency, Battle Tree, Mantine Surf, totem stickers, side quests, daily events, move tutors, TMs, Z-Moves, version differences).
- **pokemondb.net** (for the check): its list of Alola's places, the pages of about 25 of them, the machines, captains, League, what is only in which version, totems.
- **thonky.com**: the Sun and Moon walkthrough and the Ultra Sun and Ultra Moon walkthrough.
- **pokewiki.de** (German): its list of Alola's places, for a second check.
- **rankedboost.com**: the drawn map of the region, for the places of the islands.
- **Fire Ash**: the map list and the maps themselves.
- Not used, because they refuse automated reading: Bulbapedia, Pokémon Wiki (Fandom), StrategyWiki, IGN, GameFAQs, Neoseeker, Poképédia, WikiDex, Pokémon Central Wiki, 52Poké, Poké-Bip, Gamer Guides, SuperCheats.

