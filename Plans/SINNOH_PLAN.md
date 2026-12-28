# Sinnoh, start to finish

The owner picked this on 2026-12-27. Goal: a player who becomes Champion of JohKanto can take the ferry to Sinnoh and
play it through (eight gyms, Team Galactic, Spear Pillar, the League, the after-game and the Battle Frontier) without a
sealed door, a scene that repeats, a person who does nothing, or a gate that can be walked around.

Nobody has started Sinnoh yet: on 2026-12-27 the seven saves that mention it are all at its first step with no trainer
beaten. So fixes cannot disturb anyone's progress; every fix still has to load those saves unchanged.

## What the survey found (reading only; nothing here has been played yet)

**The importer dropped commands without a word.** Sinnoh's scripts were converted from the source project by a tool that
skips any command it does not know. These were lost, and nothing else in the game stands in for them:

| Lost | Places | What a player would meet |
|---|---|---|
| "has this trainer been beaten?" (both ways) | 56 | Rivals, grunts and commanders who have been beaten are put back on every visit; some people who should wait for a win are there early |
| Where the Lake Valor doors lead | 4 | Lake Valor cannot be entered, so its cavern (Saturn, Azelf) cannot be reached |
| A partner who walks and fights with you | 23 | Cheryl, Mira, Riley, Marley, Buck, Barry and the counterpart never join (stage 4: they do) |
| Battles against two trainers at once | 15 | The second trainer is not fought as a second trainer |
| Trades | 4 | The trade is marked done and no Pokemon changes hands |
| Gift eggs (Togepi, Riolu) | 2 | The egg is announced and never given |
| The cracked ice floor (Snowpoint Gym) | 1 | The puzzle never counts steps |
| The dark room that lights up (Veilstone Gym) | 8 | Always fully lit |
| Party-size checks | 13 | "No room" is never noticed |
| Marking or clearing trainers as beaten | 62 | Gym trainers still want to fight after the leader falls; the restaurant and the mansion never reset |

Reading every script back against the source (stage 1) found more: every scripted menu (sailors, tutors, shops of
coins), every coin price in Veilstone's Game Corner, the slot machines, items lying on the ground that a script hands over,
the names put into messages, and the exact tile of all 32 doors that name one (Iron Island's ferry landed you elsewhere).

**Functions the scripts call that the game does not have:** which way the player faces, whether they are on the bike
(Cycling Road), whether a species is in the party (the Gracidea, the news press), how many can still fight (Spear
Pillar's pair, the restaurant), where a person stands (Looker, Eterna), Rotom's appliances, the daily outbreak.

**Lines that lead to a missing script:** the Hall of Fame's last step, the move reminder (Pastoria), the move deleter
(Canalave), the Fan Club chairman, the Hotel Grand Lake fanfare.

**Places the map audit could not walk into** (suspects: the audit does not yet understand Sinnoh's ledges and tiles):
Solaceon Ruins, Iron Island's inside, Snowpoint Temple B3F-B5F, Stark Mountain, Flower Paradise, Fullmoon and Newmoon
forests, and three houses. **Places nothing leads to at all:** Hall of Origin (Arceus), Iceberg Ruins (Regice), Rock Peak
Ruins (Regirock), Rotom's room, the Route 226 gatehouse, and the low-water Lake Verity and Lake Acuity.

The seven Battle Frontier halls already start their challenges (PR 2108).

## Decided (owner, 2026-12-27)
- All seven stages, in order; each merges when its full gate passes.
- Hall of Origin, Iceberg Ruins, Rock Peak Ruins and Rotom's room open after the League. The exact ways in go to the owner
  before they are built.
- The Frontier's prize counter, move tutors, Ranking Hall and Scott's house start working, in Hoenn and Sinnoh alike.

## Stages

One PR at a time, each merged before the next begins. Every PR touches a whole region, so each runs the full gate.

| # | Stage | What | How we know it is done |
|---|---|---|---|
| 1 | The lost commands (built 2026-12-27) | Bring back what the importer dropped, from the source, as a small checked-in file laid over the scripts when they load, so the big data folder is not rebuilt: `tools/sinnoh_transpile.py` reads it, `import_sinnoh_scripts.py --lost` writes `overworld/sinnoh_lost_data.json` (325 scripts on 78 maps), `--lost --check` says when it is out of date, and the audits read it. (A partner beside you came with stage 4) | `sinnoh_lost_test.mjs` plays one place of each kind; without the file, 17 of its checks fail |
| 2 | The missing functions (built 2026-12-27) | The Snowpoint ice (`snowpoint_ice.js`: crack every square once, or fall to the floor below), the dark Veilstone Gym that lights up trainer by trainer, the Sinnoh and National Dex (`sinnoh_dex.js`), the swarm of the day (`sinnoh_outbreak.js`), Rotom's forms, the restaurant's couples, Dawn and Lucas drawn, the League's walk-in and Hall of Fame, and the shared scripts Sinnoh borrows. Found on the way: scenes that name the player `OBJ_EVENT_ID_PLAYER` moved nobody (guards and locked doors pushed no one back), and about 40 people sheets drew a green box behind the person (Hoenn's gym leaders too) | `sinnoh_functions_test.mjs`: every script and function a Sinnoh script names is there, or is listed in the test with the reason; both gym puzzles solved and failed |
| 3 | The map (built 2026-12-27) | The reach audit now reads Sinnoh, and `sinnoh_mapfix.js` corrects what it found: Snowpoint Temple's stairs below B1F, REGIGIGAS on its pillar, a path from Route 224 to Flower Paradise with SHAYMIN at the end, HM ROCK CLIMB (Route 217, seventh badge) with hand-holds on a dozen cliffs. 429 of 438 maps are walked to. Found on the way: every POKéMON on a Sinnoh map, and three people, were drawn as a 16-wide sliver of their sheet, and small children in every region floated a tile up | `sinnoh_map_test.mjs`: every map is reached, or is on a short list with the reason |
| 4 | Partners (built 2026-12-27) | `sinnoh_partners.js`: Cheryl, Mira, Riley, Marley and Buck walk a step behind you (your own POKéMON waits its turn), fight every wild and trainer battle at your side with three of your party, and heal everyone after each; Z talks to them. Barry, and Dawn or Lucas, stand with you for one battle each (Jubilife, Veilstone, Spear Pillar, the Fight Area). Gym and League battles you fight alone, and nobody can be left at the water's edge. One change from the source: white out and they go back to where you met them, so you are never stuck with somebody who cannot SURF | `sinnoh_partners_test.mjs`: each joins, fights, survives a save and reload (in the middle of a battle too), and leaves where they should |
| 5 | The walk, ferry to League (built 2026-12-27) | `sinnoh_walk_test.mjs` plays it all with real key presses, 18 legs, about 8 minutes: eight badges, the HQ, the three lakes, Spear Pillar, the Elite Four, Cynthia, the Hall of Fame; 226 trainers met, all within 12 levels below to 5 above the party's best. It found and we fixed: holes in the gates (Jubilife's north line, Route 205's bridge, Route 218, Cycling Road, the Celestic ruins, Canalave Gym, the climb to Lake Acuity, a League guard who counted six badges), Barry standing in the only way through Pastoria Gym, HM ROCK CLIMB lost on Route 217, the rival called GARY, and "PLAYER???:". Sinnoh's steps now mind heights, and muddy slopes take the bike. The Elite Four could be walked past unfought, in Hoenn too: `elite_four_scripts.js` shuts the door behind each until they are beaten. `sinnoh_gates_test.mjs` checks what the walk does not say by itself. Left as the region's own scripts have it: Lake Valor and Spear Pillar can be visited early, and are empty | A walker kept in the repo goes from the ferry to the Hall of Fame; no gate can be passed early; no save point is a dead end |
| 6 | The after-game (built 2026-12-28) | The four sealed places open to the CHAMPION (owner's choice of ways, 2026-12-27): the Celestic elder gives the AZURE FLUTE for DIALGA, PALKIA and GIRATINA, and played on Spear Pillar it raises a stair to the Hall of Origin; a carved door on Route 228 (REGIROCK) and one in Mt. Coronet's northern cave (REGICE) open to a lead POKéMON of the type their riddle asks, and REGISTEEL's room waits for the CHAMPION too; PROF. ROWAN gives the SECRET KEY for a ROTOM, for the blank wall in Eterna's Galactic building. Three new legs of the walk (`battlezone`, `islands`, `legends`) meet every legendary, and one that ran or fainted comes back as in the other regions. Found on the way and fixed: DEANNA stood in the only path on Route 225, so nobody could reach the Survival Area or Stark Mountain (the reach audit now counts people who never move, `--shut`); Stark Mountain's ten eastern trainers had no words and a stock team; MANAPHY could be seen nowhere, so PROF. OAK, the National Dex, the three birds and SHAYMIN never came; and twenty-odd offers that stopped at the question (beds, a milk counter, a drinks machine, shop guides). | Every legendary can be met, and met again after running or fainting it by the rules the other regions use |
| 7 | The Battle Frontier (built 2026-12-28) | Sinnoh's seven halls are played to their ends: won, lost, left, and come back to after closing the game; points paid once. `ow_frontier_town.js` builds the town around them for Hoenn and Sinnoh alike, on one purse of points: the Exchange Service Corner's four clerks, the two move tutors, the Ranking Hall (a record for each hall), SCOTT's shields for 50 and 100 in a row, the breeder who judges a POKéMON, the maniac, the gambler, and the girl who reads natures. The FRONTIER BRAINS bring the teams the maniac says they have. Not held here: the TOWER's DOUBLES, MULTIS and link rooms | `frontier_town_test.mjs` plays each hall and each counter with real key presses, in both regions; on the code before this it fails |

Stage 5 will find things this survey did not. A small one is fixed there; a large one becomes its own PR.

## Rules for the work
- A fix has a test that fails when the fix is taken out.
- No save is changed. A save made before a fix loads and carries on after it.
- Hoenn uses some of the same functions: its story walk must still pass after each stage.
