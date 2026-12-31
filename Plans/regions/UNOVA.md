# Unova: notes

Source: BLACK & WHITE 3: GENESIS (`AzureKeys/BW3G`, commit b7418e1), a finished Game Boy Color demake set about five
years after BLACK 2 & WHITE 2. Converted by `tools/import_unova.py`; the data lives with the other regions' in
`overworld/data` (not in this repo).

## The ground (stage 2)
- 282 of its 291 maps. Left out: the link rooms (four), the upstairs of its POKéMON CENTERS (no stairs lead there),
  and what its makers left unused.
- **Eight rooms of our own** make it 290: the legendaries' homes that the source has not (see "Legendaries"). `tools/unova_rooms.py` holds
  their plans and builds maps, layouts and three sheets out of UNOVA's own.
- Ids `MAP_UNOVA_*`, files `Unova*`, sheets `un_*`. One sheet for each tileset in each of its palettes: the source
  keeps a colour and a flip for every tile of a block, so nothing is guessed.
- **Diagonal stairs.** Walking left or right into one's side takes you two squares over and one up or down
  (behaviours 0xE8-0xEB; `World.stairStep`). An ordinary step is tried first, as in the source. 488 of them.
- **Side walls** (the rims of ledges and cave rooms) stand in each layout as `side_walls`, read like Johto's.
- Dark caves are drawn in day colours and asked to need FLASH, as ours do.

### Cut off until the scripts come (stage 3)
| Where | What opens it |
|---|---|
| VIRBANK COMPLEX B1F, B2F | The lift, with its key |
| SEASIDE CAVE B1F, B2F, the chamber | A bridge that is over you or under you by which way you came; boulders pushed into pits |
| CHAMPION'S ROOM, its entrance, the HALL OF FAME | The League's own warps |
| CASTELIA SEWERS' doors | The water, which rises and falls with an event |
| ROUTE 23 (west), five pits | Boulders pushed into them |

## Not in the source (for the audit, stage 14)
Places of BLACK / WHITE and BLACK 2 / WHITE 2 that BW3G does not have:
Black City / White Forest, Anville Town, Route 10, the Cold Storage, the Clay Tunnel and Underground Ruins, the
Challenger's Cave, the Nature Preserve, Join Avenue, the Musical Theater, the Battle Subway's trains, the Big Stadium and Small Court, the Abyssal Ruins and Undella Bay's sea bed, the
Royal Unova, the Plasma Frigate, N's Castle.

Absent from the source, but built by us: Liberty Garden with its lighthouse and cellar, the Pledge Grove, the Abundant Shrine, the
Guidance Chamber, the Trial Chamber, the Rumination Field.

Also absent, found when the list was read against the games' own names on 2026-12-29: Route 15 (with the Poké Transfer Lab),
Marvelous Bridge, Pokéstar Studios, the White Treehollow and Black Tower, the Entralink (Entree Forest) and the Hidden
Grottoes, the Medal office, Undella Bay itself (the town is there, the bay is not), the three element rooms behind the
Underground Ruins (rock, ice, iron: their legends are HOENN's), and Unity Tower (an event place). Seasons are not in the source.

---

# What the rest of the region needs
Read out of the source's own data and set down in our words on 2026-12-29. **[ours]** marks a proposal of ours.

## Decisions we made
- **Any order.** Unova opens with all the other later regions when SINNOH's League is won. Nothing here asks for another of them.
- **One path inside (owner).** Inside Unova there is one set order, and after every gym stands one choke point that cannot be passed until its
  leader is beaten, with no way round: MARLON, SHAUNTAL, BURGH, ROXIE, CHEREN, CILAN, SKYLA, DRAYDEN. The source left two of the
  eight loose (ROXIE and CHEREN); we shut those. The section "Choke points" is the list, in order.
- **Arrival [ours]:** the S.S. ANNE puts you ashore at **HUMILAU CITY**, where the source's story starts and which stands in the
  sea. Her **captain** waits on the boardwalk by the shore and sails back to KANTO. The source has two other harbours,
  VIRBANK and CASTELIA; their ferry runs only between the two.
- **Who you are:** a visiting CHAMPION with a whole team, a guest of PROFESSOR BIANCA and of MARLON. The source gives you
  a house and a mother in HUMILAU: she becomes your **host** [ours]. They meet you at the door and are the first number in the
  phone while you are in Unova. After the HALL OF FAME you wake up in the room upstairs.
- **Starter:** SNIVY, TEPIG or OSHAWOTT, at MARLON's house, sent by PROFESSOR BIANCA (as in the source). His wife hands it over
  while he is out. The other two are met later: the shelter in DRIFTVEIL and the restaurant in CASTELIA give second ones.
  With a full team it goes to a BOX; with no room anywhere nothing is given and you may go and make some.
- **Words of ours** stand in `tools/unova_lines.json` by the label they replace, scenes of ours in `tools/unova_own.py`; the importer lays
  both over what it converts.
- **Levels** follow your strongest. The source's limits on how high a level obeys are dropped.
- **Your badges elsewhere open nothing here.** A field move works in Unova only with the badge below, even if your team knows it.
- **"CHAMPION" means Unova's own League** in every gate below.
- **Lines to change** because you are no beginner: MARLON and his wife on your first POKéMON, the neighbours who stop you at the edge of town
  because grass is dangerous, the trainers' contest on ROUTE 14, FLOCCESY, CLAY calling you a newcomer, MARLON's gym guide.

## Gyms, badges and what each opens
| # | City | Leader | Type | Badge | Opens |
|---|---|---|---|---|---|
| 1 | HUMILAU | MARLON | Water | WAVE | FLASH, and with it REVERSAL MOUNTAIN |
| 2 | LENTIMAS | SHAUNTAL, novelist, once of the ELITE FOUR | Ghost | SPOOKY | CUT, and with it LOSTLORN FOREST |
| 3 | CASTELIA | BURGH | Bug | INSECT | the halls of NIMBASA PARK, and in them the RAIL PASS |
| 4 | VIRBANK | ROXIE | Poison | TOXIC | FLY, and the key to the lift of VIRBANK COMPLEX [ours] |
| 5 | ASPERTIA | CHEREN | Normal | BASIC | STRENGTH, and SKYARROW BRIDGE [ours: the bridge] |
| 6 | STRIATON | CILAN | Grass | GARNISH | SURF |
| 7 | MISTRALTON | SKYLA | Flying | JET | WATERFALL, WHIRLPOOL |
| 8 | OPELUCID | DRAYDEN, who is also mayor | Dragon | LEGEND | with the other seven, ROUTE 23 |

**Other gates:** the RAIL PASS, from CHEREN, for the subway between NIMBASA and ASPERTIA; SKYARROW BRIDGE, under repair until CHEREN is
beaten [ours; the source: until VIRBANK is done]; DRIFTVEIL DRAWBRIDGE, raised, so the way is through CASTELIA SEWERS; VILLAGE BRIDGE, shut until late in the story; DRAYDEN, away
until DRAGONSPIRAL TOWER is settled; the FERRY TICKET (VIRBANK and CASTELIA) and the BOARDING PASS (LENTIMAS and MISTRALTON).

FLY and the badge: the plan lets you fly to any town already visited, in any region. So the TOXIC badge gates only the move, never
the fly map [ours]. A move asks for the badge named here, not for a number of them: the cities can be done in more than one order.

## Choke points
The one path, step by step. The gyms and the LEAGUE are in bold. `tools/regions/UNOVA/chokes.json` says the same with every road, and
`node tools/regions/chokes.mjs UNOVA` proves that nobody gets past. **[ours]** marks what we invented; all else stands in the source. Numbers in
brackets are squares on that map (across, down).

- **What you bring opens nothing.** A field move works here only with Unova's own badge for it (the table above). A PASS, S.S. TICKET or LIFT KEY from
  an older region opens nothing either: officer, ferryman and lift ask whether Unova has given you its own. Unova has no rock to smash,
  no place to DIVE and no face for ROCK CLIMB. An ESCAPE ROPE goes back to the mouth you came in by.
- **FLY** goes only to towns where you have been in play, so it never leads past a choke point.
- **Never shut in.** None of them stands behind you: the way back and a POKéMON CENTER are open at every step, and the captain on HUMILAU's boardwalk
  always takes you to KANTO. Whoever stops you moves you one square back, no more. Only the LEAGUE shuts its doors behind you, as every LEAGUE
  does: you leave it by winning or by losing.
- **Side places** hang behind the step that opens the road to them, and have no order among themselves.

| # | After whom | The road that is shut, and the spot | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|---|
| 1 | The present in MARLON's house (HUMILAU) | HUMILAU to ROUTE 22, the W edge (1,9) | A neighbour who calls you back | The present | The MARINE TUBE has somebody at its door (17,30) until MARLON is met; the sea wants SURF |
| 2 | INFER on ROUTE 12 | ROUTE 13 to UNDELLA TOWN, row 12 | Four people across the path | The first battle with INFER, won or lost | The MARINE TUBE, as above |
| 3 | MARLON met on UNDELLA's shore | His gym door in HUMILAU (8,24) | Somebody waiting for him | Meeting him; the MARINE TUBE opens as well | None: the gym has one door |
| 4 | **MARLON** (HUMILAU) | UNDELLA TOWN to REVERSAL MOUNTAIN (4,9) | A man at the cave's mouth, who walks into your way | WAVE BADGE | VILLAGE BRIDGE's gate house on ROUTE 12 is shut until ZINZOLIN; ROUTE 21 and the SEASIDE CAVE want SURF (CILAN); the officers of ROUTE 23 ask for one badge after the other |
| 5 | **SHAUNTAL** (LENTIMAS) | LOSTLORN FOREST to ROUTE 16 (14,9) | A tree that wants CUT | SPOOKY BADGE. HM CUT lies in the STRANGE HOUSE | None on foot; the plane waits for SKYLA |
| 6 | **BURGH** (CASTELIA) | NIMBASA PARK to its halls (7,9) | A PLASMA grunt before the gate. The RAIL PASS is only to be had inside | INSECT BADGE: CHEREN meets you at the gym and drives the grunt off | SKYARROW BRIDGE waits for CHEREN's badge; the DRAWBRIDGE is up; the CASTELIA SEWERS' door is across water; the ferry's ticket lies in VIRBANK |
| 7 | PLASMA under the park | NIMBASA to ASPERTIA, by rail | The officer at the subway's gates | The RAIL PASS, from CHEREN | The ferry, whose ticket lies on the grounds of VIRBANK COMPLEX |
| 8 | **ROXIE** (VIRBANK) | VIRBANK COMPLEX to its floors below: the lift (15,45) | CHEREN on the grounds (5,30) keeps the LIFT KEY: a pipe is broken and the air down there is full of poison [ours] | TOXIC BADGE, then a word with CHEREN | None: the lift is the only way down. All that is onward hangs on BRONIUS below, for CHEREN goes home only after him |
| 9 | BRONIUS (VIRBANK COMPLEX, below) | CHEREN's gym door in ASPERTIA (6,24) | A youngster waiting for him | BRONIUS beaten: CHEREN goes home | None: the gym has one door |
| 10 | **CHEREN** (ASPERTIA) | CASTELIA to SKYARROW BRIDGE: the gate house (6,3 and 6,4) | Two officers: the bridge is under repair | BASIC BADGE; BIANCA rings that the bridge is finished [ours; the source opens it after BRONIUS] | ROUTE 1, HUMILAU and the sewers' door want SURF; the DRAWBRIDGE is up; RELIC PASSAGE's boulders want STRENGTH, his own badge |
| 11 | **CILAN** (STRIATON) | ROUTE 1 to ROUTE 17: the sea | The water, which wants SURF | GARNISH BADGE. HM SURF is in BIANCA's laboratory | HUMILAU to ROUTE 21, the SEASIDE CAVE and the CASTELIA SEWERS are the same water |
| 12 | GORM (P2 LAB) | CASTELIA SEWERS to RELIC PASSAGE (33,1) | A PLASMA grunt on the ladder | GORM beaten | RELIC CASTLE's lowest floor is reached only from the passage |
| 13 | CLAY's tournament | DRIFTVEIL to ROUTE 6: across DRIFTVEIL (14 to 16,14) | Three officers side by side | The end of the tournament | The DRAWBRIDGE: two grunts in its W door, an officer at the ROUTE 5 end |
| 14 | SKYLA met on CELESTIAL TOWER | Her gym door in MISTRALTON (6,6 and 7,6) | Somebody who says she is out | Meeting her on the tower | None: the gym has one door |
| 15 | **SKYLA** (MISTRALTON) | SEASIDE CAVE to its lower half, on B1F (12 to 15, 6 and 7) | A waterfall as wide as the cave, which wants WATERFALL | JET BADGE. HM WATERFALL comes from the shelter in DRIFTVEIL | None: the stair down stands behind the falls. TWIST MOUNTAIN is walled up until after the LEAGUE. Her plane goes to LENTIMAS, which is back |
| 16 | ZINZOLIN (SEASIDE CAVE, the bottom) | ROUTE 12 to VILLAGE BRIDGE: the gate house (5,4 and 5,5) | An officer: nobody crosses | ZINZOLIN beaten | ICIRRUS from the other side: TWIST MOUNTAIN, as above |
| 17 | The roof of DRAGONSPIRAL TOWER | DRAYDEN's gym door in OPELUCID (17,6) | IRIS: he is not at home. She is there from your first step into the city [ours; the source puts her there only when you cross the line of her welcome, (40,25 to 27), and FLY lands you W of it] | The roof | None: the gym has one door |
| 18 | **DRAYDEN** (OPELUCID) | ROUTE 23 to VICTORY ROAD, its W part (52,4 and 53,4) | The last of the badge officers | LEGEND BADGE | Water leads round some of the officers before him, but not round him |
| 19 | **THE LEAGUE**: the four in any order, then JUNIPER | TWIST MOUNTAIN to its inside | Rock in the ICIRRUS mouth; a boulder behind the ROUTE 7 mouth | The HALL OF FAME, then N in N's ROOM | None: it has the two mouths |

## The story in short
1. **HUMILAU.** The starter; MARLON is out and must be found: ROUTE 22, then UNDELLA by way of ROUTE 13 and LACUNOSA. Five trainers hold a contest on ROUTE 14. Home through
   the MARINE TUBE; the first badge.
2. **The mountain.** REVERSAL MOUNTAIN, LENTIMAS and SHAUNTAL, the STRANGE HOUSE, LOSTLORN FOREST, ROUTE 16.
3. **NIMBASA.** What is left of TEAM PLASMA, the PLASMA SHADOWS and a few old SAGES, is drawing an "element" out of the park's
   generator. INFER, a trainer who grew up in ROOD's shelter and fell out with him, wants you to keep away. CHEREN fights at your side.
4. **CASTELIA** (BURGH), then by rail to ASPERTIA, FLOCCESY and VIRBANK, where PLASMA is under the COMPLEX. ROXIE, then CHEREN.
5. **The south.** Over SKYARROW BRIDGE: PINWHEEL FOREST, NACRENE and its museum, STRIATON (CILAN), ACCUMULA, NUVEMA and BIANCA's laboratory; then
   by water to the P2 LAB, where the plan to rebuild a POKéMON comes out.
6. **The WORLD TOURNAMENT.** Through the sewers to CLAY's tournament. A masked entrant turns out to be ZINZOLIN, and PROFESSOR JUNIPER goes missing after it.
7. **The north-west.** DRIFTVEIL, CHARGESTONE CAVE, MISTRALTON (SKYLA), SEASIDE CAVE, VILLAGE BRIDGE, OPELUCID, ICIRRUS.
8. **DRAGONSPIRAL TOWER.** On the roof ZINZOLIN shows what he has made; you beat him, JUNIPER is freed, and the SHADOWS turn on him:
   they only ever served GHETSIS. DRAYDEN goes home and takes your challenge.
9. **ROUTE 23, VICTORY ROAD, the LEAGUE.**

Trainers, items and shops place by place are read from the source by its converter in stages 3 and 4 and are not repeated here.

## The League, and after
- **The four, in any order:** COLRESS (Steel), MARSHAL (Fighting), GRIMSLEY (Dark), ELESA (Electric).
- **The CHAMPION's room:** the SHADOWS are there first, with the made POKéMON as their new king; you stop it, and it cannot be caught.
  Then **AUREA JUNIPER**, professor and CHAMPION. The HALL OF FAME is Unova's crown.
- **After:** the MEMBERS' ROOM at SHOPPING MALL NINE, where people tell you who wants a battle: CAITLIN and CYNTHIA in UNDELLA's villa, ALDER in FLOCCESY,
  IRIS in OPELUCID, HUGH and ROOD at the shelter, ELESA's tip in NIMBASA; the BATTLE HOUSE in OPELUCID (a different leader each day); rematches by phone;
  N, in N's ROOM, who says where the made POKéMON flew: **TWIST MOUNTAIN**, where GENESECT can be caught.

## People you may know from elsewhere
KANTO to SINNOH are always played first, so meeting someone from there may be assumed. The other later regions never may.
| Who | Where else | How the line copes |
|---|---|---|
| CYNTHIA | SINNOH's CHAMPION, whom you have beaten | The source has her ask your name. **Change it:** she knows you, and is glad of a rematch |
| COLRESS, GRIMSLEY | ALOLA | They introduce themselves as the League's own. No word of ALOLA, or of you there. GRIMSLEY may say he thinks of travelling |
| GHETSIS | ALOLA's castle | Here he is only spoken of, as gone. The one in the castle is another world's |
| CLAY, DRAYDEN | PALDEA: a daughter, perhaps a grandson, at the BLUEBERRY ACADEMY | At most "family at a school abroad" |
| the subway's masters | HISUI: INGO | Not in the source. If the BATTLE SUBWAY is built, EMMET alone runs it |

## Legendaries: thirteen homes
The source has only GENESECT; no text in it speaks of a home for the others. The places are BLACK / WHITE's and BLACK 2 / WHITE 2's own.
Every room of ours has one way in and out, so none leads round a choke point.
| POKéMON | Home | When | How it is met [ours] |
|---|---|---|---|
| VICTINI | Liberty Garden, the cellar under the lighthouse, by boat from CASTELIA's port [three rooms of ours] | after BURGH | Hide and seek: it is in the third place you look, whichever that is |
| COBALION | MISTRALTON CAVE, Guidance Chamber, a door at the N end of 3F [the chamber is ours] | the cave's own step, once SKYLA is back | It stands there, but looks at the first of your team: hurt or ill, and it will not fight |
| TERRAKION | VICTORY ROAD, Trial Chamber, behind a wall of the cave's 3F [the chamber is ours] | COBALION met | Something knocks; press the wall and it breaks from inside |
| VIRIZION | PINWHEEL FOREST, Rumination Field, an earth path between the trees at the N end [the field is ours] | COBALION met | Seen twice between the trees; it comes only if you stand still |
| KELDEO | Pledge Grove, just N of FLOCCESY, through a gap in the trees [ours] | the three met; the grove is always open | A duel in the ring, with the three watching |
| TORNADUS, THUNDURUS | roam ROUTES 6, 7, 12 and 14, and 8, 9 and 11 after DRAGONSPIRAL TOWER | seen in the storm over ROUTE 7, once SKYLA is back | A road with TORNADUS on it has rain, one with THUNDURUS a thunderstorm. Never both on one road; the log names the road, and he is still there when you come |
| LANDORUS | the Abundant Shrine, W of ROUTE 14, through the gap with a sign beside it [ours] | the two storms met; the shrine is always open | Touch the shrine: thunder stops at a word, the plots go dark, it comes |
| RESHIRAM, ZEKROM | DRAGONSPIRAL TOWER, the roof; both, one after the other | after the League, with LENORA's two stones | One question on the roof; your answer says which comes first |
| KYUREM | GIANT CHASM, the innermost room | after the League | Snow falls on the crater, and in its room it does not get up |
| MELOETTA | The stage under NIMBASA PARK; nowhere in the games | once its song is whole again | Three bars of an old song, hummed in STRIATON, CASTELIA and NIMBASA, for the GUITARIST of NACRENE CAFE |
| GENESECT | TWIST MOUNTAIN; the one the source has | after the League, once N has opened it | It aims: wait, or step closer. It lowers its gun either way |

- **The code**: the rows are `overworld/ow_unova_legends.js` (square, moves, hint); the scenes are `tools/unova_own_legends.py`; the words `tools/unova_lines.json`.
  A scene only makes its POKéMON appear, and sets the flag for that before its first word, so a game closed in the middle loses nothing.
- **Levels**: 1 above your strongest; RESHIRAM and ZEKROM 2 above (base stats 680; KYUREM has 660).
- **Fled**: it stands there still, or roams on. **Fainted**: back after your next HALL OF FAME. **Caught**: gone for good.
- **Their weather** (the brothers, ZEKROM's storm, KYUREM's snow) goes when they are caught or faint, and is back with them after a reload.
- **Finding them**: the quest log has a line for each whose way is open, the first four of them at a time. A catch in a ring opens no line for a place the road has not reached.
- **From the rings**: whoever caught one there keeps it, its flag counts, and it is not met here. One that only fainted there is met here.
- None may be caught in another region. HISUI, GALAR and RANSEI show some of them in their stories: fought there, kept here.
- **Not built, the owner's to decide**: the REVEAL GLASS and the genies' second forms, the DNA SPLICERS, GENESECT's drives, MELOETTA's other form in battle,
  KELDEO's second look.

## Fly map
One page, N at the top. Landing in front of the CENTER of: HUMILAU, UNDELLA, LACUNOSA, LENTIMAS, NIMBASA, CASTELIA, ASPERTIA, FLOCCESY, VIRBANK, NACRENE, STRIATON,
ACCUMULA, DRIFTVEIL, MISTRALTON, ICIRRUS, OPELUCID; NUVEMA has none, so before the laboratory. Two more, as places rather
than towns: VICTORY ROAD's CENTER and the LEAGUE's. (17 towns; Black City, White Forest and Anville Town would join it if built.)

## Places the source has
| Kind | Places |
|---|---|
| Towns (17) | ACCUMULA, ASPERTIA, CASTELIA, DRIFTVEIL, FLOCCESY, HUMILAU, ICIRRUS, LACUNOSA, LENTIMAS, MISTRALTON, NACRENE, NIMBASA, NUVEMA, OPELUCID, STRIATON, UNDELLA, VIRBANK |
| Routes (21) | 1 to 9, 11 to 14, 16 to 23 |
| Caves, woods, open ground (18) | CHARGESTONE CAVE, DESERT RESORT, DREAMYARD, GIANT CHASM, the ICIRRUS cave, LENTIMAS OUTSKIRTS, LOSTLORN FOREST, MISTRALTON CAVE, MOOR OF ICIRRUS, NACRENE OUTSKIRTS, PINWHEEL FOREST, RELIC PASSAGE, REVERSAL MOUNTAIN, SEASIDE CAVE, TWIST MOUNTAIN, VICTORY ROAD (with its grove and castle front), WELLSPRING CAVE, CASTELIA SEWERS |
| Bridges and ways (5) | SKYARROW BRIDGE, DRIFTVEIL DRAWBRIDGE, TUBELINE BRIDGE, VILLAGE BRIDGE, the MARINE TUBE |
| Buildings and grounds (12) | CELESTIAL TOWER, DRAGONSPIRAL TOWER, RELIC CASTLE, the STRANGE HOUSE, VIRBANK COMPLEX, the P2 LAB, FLOCCESY RANCH, NIMBASA PARK, the POKéMON WORLD TOURNAMENT, SHOPPING MALL NINE, the BATTLE COMPANY, the POKéMON LEAGUE |
| Inside towns (13) | the subway at NIMBASA and ASPERTIA; the ports of CASTELIA and VIRBANK; the airports of LENTIMAS and MISTRALTON; CASTELIA PLAZA with its GAME CORNER, GAME FREAK's office; NACRENE's museum; the DRIFTVEIL shelter; the BATTLE HOUSE; BIANCA's laboratory; the ROUTE 3 day care |

**73 places and 13 inside others.** Missing from it: the two lists above.

**How it joins**
- *East:* HUMILAU, W to ROUTE 22 and E to ROUTE 21; ROUTE 22 to GIANT CHASM, and so to ROUTES 13 and 23; ROUTE 13 to LACUNOSA (W) and UNDELLA; UNDELLA to ROUTE 14 (S), REVERSAL
  MOUNTAIN, the MARINE TUBE to HUMILAU; ROUTE 21 to SEASIDE CAVE.
- *North:* LACUNOSA, ROUTE 12, VILLAGE BRIDGE, ROUTE 11, OPELUCID, ROUTE 9 (the MALL), TUBELINE BRIDGE, ROUTE 8 (the MOOR), ICIRRUS (DRAGONSPIRAL TOWER), TWIST MOUNTAIN,
  ROUTE 7 (CELESTIAL TOWER), MISTRALTON, CHARGESTONE CAVE, ROUTE 6 (MISTRALTON CAVE), DRIFTVEIL.
- *Middle:* DRIFTVEIL (the TOURNAMENT), the DRAWBRIDGE, ROUTE 5, NIMBASA, ROUTE 16, LOSTLORN FOREST, LENTIMAS OUTSKIRTS (the STRANGE HOUSE), LENTIMAS and REVERSAL MOUNTAIN.
- *South:* NIMBASA, ROUTE 4 (DESERT RESORT, RELIC CASTLE), CASTELIA, SKYARROW BRIDGE, PINWHEEL FOREST, NACRENE, ROUTE 3 (WELLSPRING CAVE), STRIATON (DREAMYARD), ROUTE 2, ACCUMULA, ROUTE 1,
  NUVEMA; ROUTE 1 W to ROUTE 17 (the P2 LAB) and ROUTE 18.
- *South-west:* ASPERTIA, ROUTE 19, FLOCCESY, ROUTE 20 (the RANCH), VIRBANK (the COMPLEX, the port).
- *The end:* ROUTE 23, VICTORY ROAD, the LEAGUE.

## Wild POKéMON
The source has wild tables on 101 maps with 174 kinds. Still to do in stage 4:
- **At least one fakemon on every table.** There is none yet.
- **Unova's own with no wild place in the source** (57 with the legendaries). A rare slot for each, where BLACK / WHITE or their sequels had it if they did:

| Native | Place |
|---|---|
| PANSAGE, PANSEAR, PANPOUR and what they become | LOSTLORN FOREST, PINWHEEL FOREST |
| MINCCINO, CINCCINO | ROUTES 5 and 9 |
| MIENFOO, MIENSHAO | DRAGONSPIRAL TOWER's grounds, VICTORY ROAD |
| DRUDDIGON | DRAGONSPIRAL TOWER, VICTORY ROAD |
| ELGYEM, BEHEEYEM | CELESTIAL TOWER |
| ALOMOMOLA | by SURF off UNDELLA, ROUTE 17 and ROUTE 21 |
| LARVESTA, VOLCARONA | RELIC CASTLE, deepest floor (the source puts one LARVESTA there) |
| TIRTOUGA, CARRACOSTA, ARCHEN, ARCHEOPS | fossils at NACRENE's museum; and a rare slot in RELIC CASTLE [ours] |
| ZOROARK | LOSTLORN FOREST |
| the three starters and what they become | PINWHEEL FOREST (SNIVY), REVERSAL MOUNTAIN (TEPIG), ROUTE 14's water (OSHAWOTT) [ours] |
| evolved kinds the source never shows (GIGALITH, CONKELDURR, SCOLIPEDE, KROOKODILE, GOTHITELLE, REUNICLUS, HAXORUS, HYDREIGON and the rest) | the deepest or last place where their younger form stands [ours] |

## The owner's to decide
- HUMILAU as the arrival town, and a host in place of the mother.
- Which missing places are built by hand, and when: those the legendaries need are built. Next Routes 10 and 15 and
  Marvelous Bridge, the two cities and Anville Town, the big side attractions (BATTLE SUBWAY, Join Avenue, Musical Theater, Pokéstar Studios, White Treehollow and Black Tower) last. N's Castle and the Plasma Frigate belong to older stories: suggest a ruin and a wreck to visit, or nothing.
- Built as above, and still yours to change: MELOETTA's stage; both dragons on one tower; TORNADUS and THUNDURUS roaming.
