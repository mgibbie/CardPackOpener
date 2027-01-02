# Paldea, Area Zero, Kitakami, the Blueberry Academy: notes

For the hand-built region (stage 12). There are no source maps. Everything here is facts in our own words, plus our own
plans for cutting the open land into tile maps.

## Decisions we made
What the owner has settled is marked **(owner)**. The rest are our defaults: a builder can work from them, and the owner may change any. The open ones are listed last.

- **Any order (owner).** Paldea, with Kitakami and the Blueberry Academy, opens with all the other later regions when SINNOH's League is won. Nothing here needs, names or counts on another of them. Blueberry lies off Unova only on the map: no scene goes there.
- **One path inside (owner).** Within the region there is ONE order. After every gym, titan and Star base stands one choke point, and nobody passes it before that leader is beaten; nothing leads round it. The eight gyms, five titans and five bases are woven into one line; Kitakami and Blueberry are fixed stretches after Area Zero. The table is under "Choke points"; `tools/regions/PALDEA/chokes.json` has the same steps and every road, and `node tools/regions/chokes.mjs PALDEA` proves it. What a place holds is not changed, only when it opens.
- **Arrival (the ship is the owner's, the town ours):** at **Cabo Poco**, with your whole team. The real place has no harbour, so none is drawn: the S.S. ANNE lies out at sea, and her captain stands on the beach to talk to and sails back to KANTO.
- **Starter:** Director Clavell, in the Professor's name, gives Sprigatito, Fuecoco or Quaxly at Cabo Poco.
- **Why you are here:** the Academy has asked a Champion from abroad as an exchange pupil. You lodge with a landlady, who has the mother's part. Scenes 1 to 7 are retold for this at the end of section 8.
- **Order of play:** Cabo Poco, Poco Path, Inlet Grotto, South Area One, Los Platos, Mesagoza; then the three paths woven into one order (1.5); then the League, NEMONA's court, the lab and the schoolyard; then Area Zero; the Academy's tournament; Kitakami; Blueberry; the Underdepths; the Mochi story.
- **No levels are set (owner).** Foes are level with your strongest or 1 or 2 above. The numbers here are the source's and only show who is the stronger. Obedience by badge is dropped.
- **Wild POKeMON:** the source's lists are the common part. Each place also has its fakemon **(owner: at least one everywhere)**, written "Fakemon (ours, rare)". Natives the source only gives or evolves have places of ours (9.1).
- **Both versions:** one game, so what only Scarlet or only Violet has is all here.
- **Legendaries live here:** Koraidon, Miraidon, Wo-Chien, Chien-Pao, Ting-Lu, Chi-Yu, Okidogi, Munkidori, Fezandipiti, Ogerpon, Terapagos, Pecharunt, and the Paradox POKeMON in Area Zero, with Walking Wake and Iron Leaves given a place there. The older legends on the source's list of visitors are only rumours here: each has its home in its own region.

**For the owner to decide** (our default in brackets)
- Sada or Turo as the Professor, and Koraidon or Miraidon as the ride (the player chooses at the start; the other one is the guardian at the bottom of Area Zero, so both can be had).
- The ride's powers as our field moves or as items (as in 1.4: Dash = ROCK SMASH, Swim = SURF, Climb = ROCK CLIMB, High jump = a hop up a ledge, Glide = posts to jump from; each one now opens a choke point, so they are needed either way).
- Whether the Loyal Three, the Ruin four and Pecharunt keep their gates (yes: stakes for the four, Kitakami's story for the three, the Mochi story for Pecharunt; none asks for another region).
- When Kitakami and Blueberry open (Kitakami after Area Zero and the first Academy tournament, by the captain at Cabo Poco, who then also stands at the bus stop on Kitakami Road; Blueberry after Kitakami's story and the Ogre Clan, because Kieran's goes on there, with the ship alongside the deck; the Underdepths after the Blueberry League; the Mochi story when all of it is done).

## Fly map: three pages
| Page | Landing places |
|---|---|
| **PALDEA** | Los Platos, Mesagoza (S CENTER), Cortondo, Artazon, Levincia, Cascarrafa, Porto Marinada, Medali, Montenevera, Alfornada, Zapapico and the League, each before its CENTER (positions in 1.7). Cabo Poco has no CENTER: before your lodging. The CENTERs in open country can be landing places too |
| **KITAKAMI** | Mossui Town, before its CENTER (1150,1491); Loyalty Plaza; Kitakami Hall |
| **BLUEBERRY ACADEMY** | the entrance hall, under the deck; the Central Plaza; one rest stop in each of the four biomes |

The Zero Gate is on Paldea's page, but no landing place until the story has been there.

## Choke points
One path, 64 steps. After each leader ONE road is shut, and it opens when that leader is beaten. The last column names every other way and what shuts it. The source has no such gates: every one here is [ours], built from what stands there. "Row 23" means the choke of that row. Spots are `east,south` (1.7, 10.2, 11.2) and are good to about 50.

**Rules that hold for all rows** [ours]
- **Nobody is shut in.** Every bar stands on the road onward, never on the road back. Cabo Poco, its bed and the captain to KANTO can always be reached; so can the last CENTER. FLY lands only where you have been.
- **Field moves** work here once this region has given them: FLY with the Treasure Hunt, CUT from KATY, SURF from BOMBIRDIER, ROCK SMASH from KLAWF, STRENGTH from BRASSIUS, FLASH from IONO, DIVE from KOFU, ROCK CLIMB and WATERFALL from DONDOZO. High jump (ORTHWORM) and Glide (the QUAKING titan) are the ride's alone. Kitakami and Blueberry take the same moves.
- **The open sea** is shut until row 23. DONDOZO gulps down the lake and spits it out, and a tide race runs from the lake's channels all round the coast: one screen out, the ride and your POKeMON turn back. When it is beaten the sea lies still, all four seas open at once, and nothing past them is new but their own islands.
- **Rivers** can be crossed by SURF from row 7 on, so a river that must hold runs between walls, or its one landing has the bar of its row.
- **Cliffs** can be climbed only where hand-holds are drawn. There are none under Kitakami's red gates, on the crater wall or on any wall named below. A Glide needs its post, and no post looks over a shut choke. An ESCAPE ROPE goes back to the mouth you came in by.
- **Side places** (ruins, towers, hollows, shrines, islands, rematches) hang behind the row that opens their land, in no order among each other.

| Row | After whom, where | Shut road and exact spot | What stands there | What opens it | Other ways round, and what shuts them |
|---|---|---|---|---|---|
| 1 | **CLAVELL's starter, then NEMONA**, Cabo Poco (boss) | Cabo Poco to Poco Path, south lane: the lane before NEMONA's gate, NE corner of the village | NEMONA's house gate stands across the only lane north; she will not let a Champion by without a fight | beating NEMONA on the beach court | The beach canyon to Inlet Grotto is choked with fallen rock until the ride breaks it. Out at sea the tide race turns everybody back until row 23. |
| 2 | **KORAIDON / MIRAIDON and the HOUNDOOM pack**, Inlet Grotto (story) | Poco Path, south lane to Poco Path, lighthouse hill: the cliff edge halfway up the lane | the lane is gone where the cliff edge gave way | coming out of the top of Inlet Grotto: NEMONA has laid planks over the gap | The grotto is the only other way up, and its top is a hole the ride alone can leap. |
| 3 | **ARVEN at the lighthouse**, Poco Path, lighthouse hill (boss) | Poco Path, lighthouse hill to South Province, Area One: north end of the hill, under the lighthouse (2577,4583) | ARVEN stands in the gap of the white rail where the lane goes down north | beating ARVEN | Cliff on both sides, and the tide race at sea (row 23). |
| 4 | **NEMONA at the south gate**, South Province, Area One (boss) | South Province, Area One to Mesagoza: the causeway, about 2390,4100 | NEMONA on the causeway, at the foot of Mesagoza | beating NEMONA | The land bridge to South Area Two, the track to Area Four, the bridge to Area Three and the bridge to Area Five each have a bar of their own: (row 5), (row 6), (row 8) and (row 9). The moat has no landing. |
| 5 | **the Academy, two STAR recruits and the Treasure Hunt**, The Academy (story) | Mesagoza to South Province, Area Two: the city's west gate, about 2200,3838 | a guard of the Academy at the city's west gate: no pupil goes out before the assembly | the assembly in the yard; the book's first page sends you west | The land bridge from South Area One (2050,4050) has the same guard. The east gate stays shut (row 8). The League cave ends at a sheer face (row 23). |
| 6 | **KATY**, Cortondo (gym) | South Province, Area Two to West Province, Area One: the west bridge (985,3415) | a giant olive is wedged in the arch of the west bridge (985,3415) | KATY's badge: her helpers roll it out | The river north of Area Two needs SURF, which comes later. The cave from Area Four lies behind Area Four's two farm gates (from South Area One and over the river from Area Two), and KATY's farmers open those with the same badge. The coast is shut by the tide race (row 23). |
| 7 | **OPEN SKY TITAN (BOMBIRDIER)**, Open Sky Mountain (titan) | West Province, Area One to Segin Squad's Base: the river south of the fort (1514,2964), about 1500,3050 | the river before the fort; STAR has taken up the bridge | the titan's mark: the ride and your POKeMON may SURF still water | The fort's north and northwest huts are in its fence and open only toward Cascarrafa, which is shut (row 15). |
| 8 | **GIACOMO, Segin Squad (Dark)**, Segin Squad's Base (base) | Mesagoza to South Province, Area Three: the east bridge, about 2700,3838 | Segin's loudspeaker carts, chained across the middle of Mesagoza's east bridge | GIACOMO's order: his crew drive the carts away | The bridge from South Area One (2775,3935) and the green strip (2990,4020) have a cart each. By SURF: the far bank is red cliff with no landing but those two. South Area Five is no way round: rocks lie on the track into it (row 9). |
| 9 | **STONY CLIFF TITAN (KLAWF)**, Stony Cliffs (titan) | South Province, Area Three to Artazon: the road before the west gate, about 3560,3640 | a rockfall KLAWF brought down, across the road before Artazon's west gate | the titan's mark: the ride's charge, or ROCK SMASH, breaks the rocks | The plateau south of the town ends under the town's wall, without hand-holds. The north road to East Area One is shut at its own gate (row 10). South Area Five touches neither; its own track from South Area One and its landing under Area Three lie under the same red rocks, and open with the same power. |
| 10 | **BRASSIUS**, Artazon (gym) | Artazon to East Province, Area One: the north gate, about 3760,3640 | BRASSIUS' new statue lies on its cart in the north gate | his badge: he calls it finished, and it is stood up beside the road | The lane from the east wing goes out by the same gate. The road from South Area Three under the crater rim has a League fence that asks for this badge. The beach is shut by the tide race (row 23). |
| 11 | **MELA, Schedar Squad (Fire)**, Schedar Squad's Base (base) | East Province, Area One to East Province, Area Two: the bridge by the CENTER (3597,3249) | Schedar's fire barrels on the bridge over the river by the CENTER | MELA's order: the barrels are put out | By SURF: the river runs between walls and lands only at the bridge. The river and the cave in the northwest, toward Zapapico, are fenced by the mine (row 12). The beach is shut by the tide race. |
| 12 | **IONO**, Levincia (gym) | Levincia to East Province, Area Three: the north quarter's bridge to the cape, about 4100,2690 | the swing bridge from the north quarter to the green cape stands open and dark: IONO's stream takes the current | her badge: she gives the current back and the bridge swings shut | The inlet north of East Area Two and the river and cave northwest of East Area One end at the mine's fence, whose gates run on the same current. By SURF from the city: the cape stands out of the water on a sheer wall, with no landing but the bridge's end. |
| 13 | **LURKING STEEL TITAN (ORTHWORM)**, East Area Three mines (titan) | East Province, Area Three to Tagtree Thicket: the road beside the CENTER (3432,2360) | the road into the thicket has sunk: a step two tiles high | the titan's mark: the ride jumps two tiles up | The sunken shelf runs the whole edge, from the river to the crater side. The BICYCLE cannot hop it. The north river lands nowhere before row 21. Zapapico's pass is shut (row 14). |
| 14 | **ATTICUS, Navi Squad (Poison)**, Navi Squad's Base (base) | Tagtree Thicket to Dalizapa Passage: the mouth of the pass, about 2960,2330 | Navi's bamboo fence and a ditch of sludge at the mouth of the pass | ATTICUS' order: the ditch is drained and the fence cut | The road from Zapapico to the pass has the same fence. From the west: Cascarrafa's south gate on West Area One, and the way behind Segin's fort, stay locked while KOFU is away from his town (row 15), its canal falls over a weir, and the desert has its wardens (row 16). The ways to Glaseado (row 19) and North Area One (row 21) are shut on their own. |
| 15 | **KOFU**, Cascarrafa (gym) | West Province, Area Three to Medali: the west gate, about 1890,2290 | a jam of food carts in Medali's west gate: the Treasure Eatery has no fish, and nobody will turn | his badge comes with his crate for the Eatery; the carts let it, and you, through | The east gate (road and Medali Cave from Dalizapa) has the same jam. The switchback from the Zero Gate (row 27) and the road from Glaseado (row 18) are shut beyond. |
| 16 | **LARRY**, Medali (gym) | Cascarrafa to Asado Desert: the west gate, about 1370,2620 | a League warden at Cascarrafa's west gate: something tears round in the sand | five badges, and GEETA's word after NEMONA's fight outside the Eatery | The ways in from Porto Marinada, West Area Two and West Area One have a warden each. The sea side is a cliff. |
| 17 | **QUAKING EARTH TITAN (GREAT TUSK / IRON TREADS)**, Asado Desert (titan) | West Province, Area One to Alfornada Cavern: the end of the road (930,4040) | the road ends at a cliff (930,4040): a gap lies before the cavern's north mouth | the titan's mark: Glide, from the post on the edge to the post at the mouth | The low mouth in the east lies over white water under the fall, which throws SURF back; its post needs Glide too. The cliffs of South Area Six need Climb (row 23). |
| 18 | **TULIP**, Alfornada (gym) | Medali to Glaseado West slope: the snow gate on the northeast road, about 2150,2130 | the stewards of RYME's concert at the snow gate on Medali's northeast road | TULIP, who paints RYME for the stage, gives you her guest pass | West Area Three's northeast road joins below the same gate. The stairs from Dalizapa and Tagtree reach the South field, shut for the snow (row 19). |
| 19 | **RYME**, Montenevera (gym) | Montenevera to Glaseado South field: the southeast end of the village, about 2800,1500 | a rope and an avalanche watch at the end of the village: the speakers shake the snow | her badge ends the concert, and the field is called safe | The same watch stands on the road from the West slope, on the stairs from Dalizapa and Tagtree, and at the foot of the peak. |
| 20 | **GRUSHA**, Glaseado South field (gym) | Glaseado South field to Glaseado East: above the piste, about 2920,1700 | the locked wooden gate of the old north run, above the piste | GRUSHA's badge, and the key he keeps | The peak's far side has the same fence. The ice cave is stopped by an ice wall that his men cut open. The river gorge from the West slope to North Area Three has his third gate. |
| 21 | **ORTEGA, Ruchbah Squad (Fairy)**, Ruchbah Squad's Base (base) | Glaseado East to North Province, Area One: the road by the stream, about 3060,1100 | Ruchbah's pink toll house across the road by the stream; its price is never enough | ORTEGA's order: the toll house is folded up | A second toll house stands on the beach below the North shore, a third on the path from Tagtree. The stream runs under the first house through an iron grate, so no SURF goes down it. The bay of North Area Three is shut by the tide race. By SURF from East Area Three: the north bank is cliff, its two landings chained by the crew. |
| 22 | **ERI, Caph Squad (Fighting)**, Caph Squad's Base (base) | Glaseado West slope to Casseroya Falls: the rope bridges (1850,1310) | Caph's wrestlers train on the rope bridges at the head of the falls and throw back all who come | ERI's order: they carry their ring home | Caph's barricades hold the south bridges (1170,2080 and 1620,1985) and the snow path into Socarrat Trail. By SURF the long river lands only at the bridge heads. The river out of North Area Three into the ice lake has a barricade at its mouth. The west channels are shut by the tide race (row 23). |
| 23 | **FALSE DRAGON TITAN (DONDOZO and TATSUGIRI)**, The Titan's island (titan) | League cave to POKeMON League: the end of the League cave, about 2050,3600 | a sheer face at the end of the League cave | the titan's mark: Climb. At the top an official counts the eight badges | The cliffs over South Area Two and over Mesagoza's lake need the same Climb. The crater wall cannot be climbed. |
| 24 | **RIKA, POPPY, LARRY, HASSEL and GEETA**, POKeMON League (league) | Mesagoza to Mesagoza battle court: the round plaza (2560,3830) | the sunken court is roped off: the League keeps it for a new Champion | GEETA's word | The court has one stair down; its rim is a wall. |
| 25 | **NEMONA, Champion against Champion**, Mesagoza battle court (boss) | Poco Path, lighthouse hill to Lighthouse lab: the lighthouse door (2577,4583) | the lighthouse door is locked | the morning after NEMONA's fight ARVEN rings and brings the key | The tower has one door. TM096 on its roof is reached by a ladder outside that leads nowhere else. |
| 26 | **ARVEN at the lab**, Lighthouse lab (boss) | The Academy to Academy schoolyard: the gate behind the hall (2415,3600) | the yard gate is locked, and CLIVE keeps it | coming back from the lab: CLIVE takes off the wig, fights as CLAVELL, and unlocks it | The yard lies against the crater wall, inside the school. |
| 27 | **CLAVELL, then CASSIOPEIA (PENNY)**, Academy schoolyard (boss) | West Province, Area Three to Zero Gate: the lift tower in the Terraces, about 2110,2480 | the locked lift tower in the Terraces | the Professor's call after the third path ends; the lift lights up | Medali's switchback ends at the same steel door. Nobody climbs or glides over the rim: the cloud turns the ride back. |
| 28 | **GLIMMORA, with NEMONA**, Area Zero, top meadow (story) | Area Zero, top meadow to Area Zero, middle meadow: below Station No. 1 | a light barrier over the path below Station No. 1 | the lock in Station No. 1 | The ride cannot be ridden, and a fall puts you back on the path. |
| 29 | **SCREAM TAIL / IRON BUNDLE, with PENNY**, Area Zero, middle meadow (story) | Area Zero, middle meadow to Area Zero, low meadow: below Station No. 2 | the barrier below Station No. 2 | the lock in Station No. 2 | As above. The falls cannot be swum on this visit. |
| 30 | **GREAT TUSK / IRON TREADS, with ARVEN**, Area Zero, low meadow (story) | Area Zero, low meadow to Area Zero, crystal cavern: the cave's mouth | the barrier in the cave's mouth | the lock in Station No. 3 | The cavern has one mouth on this side. |
| 31 | **Station No. 4**, Area Zero, crystal cavern (story) | Area Zero, crystal cavern to Area Zero, deep hall: the cavern's far end | the barrier at the cavern's end | the lock in Station No. 4 | The tunnel is the only way down. |
| 32 | **three waves at the yellow door**, Area Zero, deep hall (story) | Area Zero, deep hall to Zero Lab: the ramp of the lab | the six-sided yellow door | the third wave beaten | The lab is grown over with crystal. |
| 33 | **the Professor's copy and the guardian**, Zero Lab (boss) | The Academy to Academy hall, tournament court: the middle of the entrance hall | the hall's middle floor is roped off and full of book tables | CLAVELL has it cleared for NEMONA's Ace Tournament when the four are home | One floor, one rope; nothing lies behind it but the court. |
| 34 | **the first ACADEMY ACE TOURNAMENT**, Academy hall, tournament court (boss) | Cabo Poco to Kitakami Road: the beach of Cabo Poco | the captain does not sail for Kitakami: the trip list is not full | JACQ puts the winner on the list | Kitakami has no harbour and no other road. FLY goes only where you have been. From KANTO the ship calls at Cabo Poco alone. |
| 35 | **CARMINE at the gate**, Kitakami Road (boss) | Kitakami Road to Mossui Town: the lane between the paddies, about 1120,1560 | CARMINE in the lane between the paddies | beating CARMINE | West to Apple Hills (row 36) and east to Reveler's Road (row 37) are barred by the town's ropes; the river flats too (row 45). BRIAR heals at the bus stop, and the captain is there. |
| 36 | **KIERAN, your partner**, Mossui Town (boss) | Mossui Town to Apple Hills: the west lane, about 1080,1500 | the caretaker's rope over the west lane: only pairs go out | KIERAN's first fight, which makes you a pair | The path from Kitakami Road into the orchards has the same rope, and so has the track over the hill to Loyalty Plaza. Upstream the town's river has a weir below the fall (1165,1260). |
| 37 | **the signs of Loyalty Plaza and Paradise Barrens, read with KIERAN**, Paradise Barrens (story) | Mossui Town to Reveler's Road: the red-railed bridge (1230,1497) | the red-railed bridge is shut; the caretaker sends pairs west first | both western signs read with KIERAN; no fight | The road from Kitakami Road to the east and the foot paths from town, orchard and plaza up the mountain have the same rope. By SURF: the river along the town's east side has a stone wall for its far bank, with no landing, and the fall at its head breaks on bare rock, so no WATERFALL goes up it. |
| 38 | **KIERAN at the empty den**, Dreaded Den (boss) | Reveler's Road to Kitakami Hall: the foot of the long stair (1443,1264) | the festival men on the long stair: not before dark | KIERAN beaten at the den; you come down at dusk | The Hall's west gate to the mountain is barred from inside. The gorge below it is shut (row 43). |
| 39 | **the Festival of Masks and the grandfather's tale**, Kitakami Hall (story) | Wistful Fields to Infernal Pass: the foot of the Pass (752,1211) | a red gate with a bar at the foot of the Pass (752,1211) | the grandfather's tale: he gives CARMINE and you the key | The Pass's mouths toward Paradise Barrens and the Wilds, and the paths onto the mountain's north and west face, have the same red gates. |
| 40 | **CARMINE and the MILOTIC**, Crystal Pool (boss) | Loyalty Plaza to Loyalty Plaza, shrine yard: the inner gate (849,1340) | the caretaker keeps the inner red gate of the plaza locked | bringing the shard down: KIERAN has taken the mask and broken the gate open | The yard lies hard against the mountain, a face without hand-holds. |
| 41 | **KIERAN at the shrine**, Loyalty Plaza, shrine yard (boss) | Wistful Fields to Wisteria Pond: the pond's north bank (400,1530) | a thorn hedge grown round the pond; no CUT bites on it | the Three awake: MUNKIDORI parts the hedge to mock you | Forest wall on the pond's other three sides. |
| 42 | **MUNKIDORI, with CARMINE**, Wisteria Pond (boss) | Paradise Barrens to Paradise Barrens, northwest pit: the ramp of the pit (400,370) | chain-blue slag: OKIDOGI has heaped the pit's ramp full | the Wellspring Mask: held up, it calls down water that washes the ramp clean | The pit's walls are sheer. |
| 43 | **OKIDOGI, with CARMINE**, Paradise Barrens, northwest pit (boss) | Paradise Barrens to Kitakami Wilds: the Gracious Stones (897,419) | OKIDOGI's boulders between the Gracious Stones, too big for ROCK SMASH or STRENGTH | the Cornerstone Mask: held up, it splits them | The Pass and the mountain's north face have a boulder each, and a third lies in the lip of the fall (1140,610) where the Wilds' stream comes down to that face. The gorge's ways from the Hall, Reveler's Road and the mountain are washed out, mended the same evening. The hole at Crystal Pool and every mouth of Chilling Waterhead are boarded till then. |
| 44 | **FEZANDIPITI, with CARMINE**, Fezandipiti's cave (boss) | Dreaded Den to Dreaded Den, the ogre's cave: the cave on the ledge (1131,1112) | OGERPON has rolled a stone before her cave | the three masks brought back | The cave has one mouth. |
| 45 | **KIERAN, then OGERPON**, Dreaded Den, the ogre's cave (boss) | Reveler's Road to Mossfell Confluence: the slope east of the road, about 1500,1500 | the town's straw rope and two watchmen on the slope: nobody goes to the river while an ogre is about | OGERPON at your side: they untie it, ashamed | The path from Kitakami Road and the gorge's foot have the same rope. By SURF from Mossui's river: a red water gate below the bridge, and walled banks from there to the Y; the gorge's river has such a gate at its foot. Both are raised at the same time. |
| 46 | **CARMINE's goodbye**, Loyalty Plaza (boss) | Apple Hills to Raikiri's cave: the cave by the fall (1149,1285) | a straw rope with an ogre mask over the cave left of the waterfall | CARMINE's plaque, which the Clan honours | Each master's ring has one way in, and each has such a rope. |
| 47 | **RAIKIRI of the Ogre Clan**, Raikiri's cave (boss) | Oni Mountain, north and west face to Kunitsuna's pool: 529,815 | the Clan's rope and mask at Kunitsuna's pool | RAIKIRI's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 48 | **KUNITSUNA of the Ogre Clan**, Kunitsuna's pool (boss) | Paradise Barrens to Kanemitsu's crater: 606,414 | the Clan's rope and mask at Kanemitsu's crater | KUNITSUNA's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 49 | **KANEMITSU of the Ogre Clan**, Kanemitsu's crater (boss) | Cave under Crystal Pool to Kotetsu's cave floor: 963,1049 | the Clan's rope and mask at Kotetsu's cave floor | KANEMITSU's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 50 | **KOTETSU of the Ogre Clan**, Kotetsu's cave floor (boss) | Oni Mountain, south and east face to Munechika's cliff: 1197,862 | the Clan's rope and mask at Munechika's cliff | KOTETSU's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 51 | **MUNECHIKA of the Ogre Clan**, Munechika's cliff (boss) | Fellhorn Gorge to Hasebe's stone platform: 1602,953 | the Clan's rope and mask at Hasebe's stone platform | MUNECHIKA's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 52 | **HASEBE of the Ogre Clan**, Hasebe's stone platform (boss) | Mossfell Confluence to Masamune's bamboo: 1556,1316 | the Clan's rope and mask at Masamune's bamboo | HASEBE's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 53 | **MASAMUNE of the Ogre Clan**, Masamune's bamboo (boss) | Kitakami Hall to Muramasa's landing: 1464,1276 | the Clan's rope and mask at Muramasa's landing | MASAMUNE's cut on the plaque | The ring has one way in; rock, water or bamboo shuts the rest. |
| 54 | **MURAMASA of the Ogre Clan**, Muramasa's landing (boss) | Cabo Poco to Blueberry Academy, deck: the beach of Cabo Poco | the captain does not lie to at the Blueberry deck: no name is on her list | CLAVELL's call when Kitakami is done: CYRANO asks for you | The school lies under the sea off no coast of ours: SURF from Paldea reaches the edge of the four seas and no further. The captain at Kitakami's bus stop goes only to Cabo Poco. |
| 55 | **LACEY's test**, Blueberry Academy, entrance hall (boss) | Blueberry Academy, entrance hall to Savanna Biome: the gates north of the hall; the stair in the dome wall (1578,1556) | the Terarium gates read no pass of yours | LACEY's word at the desk | The deck has a lift and nothing else. The rooms by the terminal lead nowhere. |
| 56 | **CRISPIN (Fire)**, Savanna Biome (trial) | Savanna Biome to Coastal Biome: the gateway about 1500,1000 | the shutter in the west-east seam, north side | CRISPIN's seal on the pass | The gates to the Central Plaza (row 57) and to the Canyon (row 58) are shut on their own. The seam is a wall from glass to glass. |
| 57 | **LACEY (Fairy)**, Coastal Biome (trial) | Coastal Biome to Central Plaza: the northeast ramp, about 1030,970 | the shutter of the Central Plaza's northeast ramp | LACEY's seal | The ramp from the Savanna has the same shutter. The gateway to the Polar Biome (655 south) waits for row 59. |
| 58 | **CARMINE's double**, Central Plaza (boss) | Central Plaza to Canyon Biome: the southwest ramp, about 930,1080 | KIERAN's club pupils keep the southwest ramp: no stranger goes on | CARMINE beaten: she sends them off | Both gateways from the Savanna (1325 and 1725 south) have two of them each. |
| 59 | **AMARYS (Steel)**, Canyon Biome (trial) | Chargestone Cavern to Polar Biome: the cavern's north end | a steel shutter at the cavern's cold end | AMARYS' seal, to the second | The gateways in the seam above the Canyon, the plaza's northwest ramp and the gateway from the Coastal Biome have the same shutter. |
| 60 | **DRAYTON (Dragon)**, Polar Biome (trial) | Blueberry Academy, entrance hall to Blueberry League Club room: the club room's door | the club room's door: KIERAN lets in no one but a challenger | four seals, shown at the desk by the gates | The terminal does not list the room before that. |
| 61 | **KIERAN, Champion of the club**, Blueberry League Club room (boss) | Zero Lab to Underdepths: the lift under the time machine | the lab's lift stops at the machine | the Indigo Disk in its slot | No cave or shaft reaches the Underdepths: crystal fills them. |
| 62 | **TERAPAGOS**, Underdepths (boss) | Kieran and Carmine's house to Kieran's room: the door upstairs | KIERAN's door has been locked since OGERPON chose you | he goes home from the Underdepths and writes to you | A room upstairs, one door, no window to climb. |

Rows 63 (KIERAN's letter, in his room) and 64 (NEMONA, then PECHARUNT, at Loyalty Plaza) are the end: nothing lies behind them, so they shut nothing. Row 64 waits for the night of row 63.

## 0. How to read this
- **S** = Scarlet only, **V** = Violet only. No mark = both.
- `Lechonk 5` = level 5 in the source. Post-game foes take their level from the player's team, so the numbers only say
  who is stronger than whom, and in what order the land was meant to be walked.
- **[ours]** = a design of ours (a size, a split, the run of a path), not a fact. **[unsure]** = not confirmed by a page read.
- A screen is 15 x 10 tiles. Sizes are given in tiles, then screens (`60x50 = 4 x 5`).
- The source is one open 3D land with no route borders. Its place names are areas on a map screen, not corridors. So the
  sizes, the split and the paths are all [ours]; the neighbours, heights, water and landmarks are the source's.
- TM numbers are Scarlet/Violet's; section 12 has the list of moves.
- "Partner" = the trainer will also join a two-against-two fight.
- **Outlines were checked by eye.** A checker looked at the source's own map pictures of Paldea, Kitakami and the Terarium, and at
  the positions of the marks on them. Section 1.7 (Paldea), 10.2 (Kitakami) and 11.2 (Terarium) give the shapes and positions.
  Positions are written `east,south`: Paldea's square runs 0-5000 each way from its NW corner, Kitakami's and the Terarium's 0-2000.
  They are good to about 20 in Paldea and 10 in the others. A colour or a small shape read from the picture can still be wrong.

## 1. The shape of Paldea

One big land, roughly as wide as it is tall, sea on every side. The country is like Spain and Portugal: olive groves, dry plains,
red earth, whitewashed villages, one high snowy massif. In the dead centre is the **Great Crater**, a ring of cliffs no one can climb,
with cloud inside. Everything else is a ring of land round it:

- **South**: green, low, easy. The player's home is the southernmost point; the city of Mesagoza sits against the crater's
  south wall.
- **West**: dry. Farmland, then a real desert, then a rocky coast.
- **North-west**: the great lake, Casseroya.
- **North**: Glaseado Mountain, snow, the highest land. Its south foot, against the crater's north wall, is the
  Dalizapa Passage.
- **North-east**: autumn-coloured hills and a bamboo grove. [unsure of the autumn colour of each area]
- **East**: quarries, mines, a dark forest, and the neon city on the sea.
- **South-west corner**: a high plateau with Alfornada on it, cut off by cliffs and reached through a cave.

### 1.1 Every join (written lists of neighbours, then checked both ways and against the map picture)
| Place | North | East | South | West |
|---|---|---|---|---|
| Cabo Poco | Poco Path | sea, beach | South Paldean Sea | small canyon, beach |
| Poco Path | South Area One | cliff, sea | Cabo Poco | - (Inlet Grotto lies under it) |
| Inlet Grotto | the hill on Poco Path (top way out) | - | the beach (way in) | - |
| South Area One | Mesagoza (south causeway); South Area Three (over the river, NE) | South Area Five | Poco Path | South Area Two (land bridge, NW), South Area Four; Los Platos lies in its middle |
| Los Platos | in the middle of South Area One | | | |
| Mesagoza | the crater wall; Academy at the top | South Area Three (east bridge) | South Area One (causeway) | South Area Two (west bridge); the League by a cave in the NW |
| POKeMON League | crater wall | crater wall; Mesagoza's lake | cave to west Mesagoza | cliff and river above South Area Two |
| South Area Two | West Area One, across a river; cliff under the League (NE) | Mesagoza (bridge) | South Area Four (over the river); South Area One (land bridge, SE) | West Area One; Cortondo lies in its W half |
| Cortondo | the Olive Roll field, then South Area Two's river and West Area One beyond | South Area Two | South Area Two | South Area Two, then West Area One by a bridge |
| South Area Three | crater wall; East Area One | Artazon; its bare plateau ends at the sea | South Areas One and Five, both across a river | Mesagoza (bridge) |
| Artazon | East Area One (the Fire crew's fort is NW of the town) | East Area One | South Area Three's bare plateau, then the sea | South Area Three |
| South Area Four | South Area Two (bridge over the river); West Area One (cave, NW) | South Area One | South Paldean Sea | a river, then South Area Six; the foot of Alfornada Cavern, over the river |
| South Area Five | South Area Three, across a river | sea; the Secluded Beach is the east point | South Paldean Sea | South Area One |
| South Area Six | West Area One (sheer) | a river, then South Area Four (way by the cavern, whose top opens here) | sea | sea; Alfornada lies in its middle |
| Alfornada Cavern | West Area One, by its N mouth | its foot opens low on the east side, by the south sea, toward South Area Four | - | its top opens on the plateau of South Area Six |
| Alfornada | in the middle of South Area Six | | | |
| West Area One | Asado Desert; Cascarrafa (NE) | crater rim; South Area Two and Cortondo (SE, across a river) | South Area Six (cliff, and the cavern's north mouth); South Area Four (cave) | West Paldean Sea |
| Cascarrafa | West Area Three, across the river | West Areas One and Three, then the crater's foot | West Area One | Asado Desert |
| Asado Desert | West Area Two; Porto Marinada (NW) | Cascarrafa | West Area One | West Paldean Sea |
| West Area Two | Casseroya Lake (bridge over a long W-E river) | West Area Three (river bridge) | Asado Desert; Porto Marinada (SW) | sea |
| Porto Marinada | West Area Two | West Area Two | Asado Desert | sea, harbour |
| West Area Three | a river, then Casseroya Lake's south shore; Glaseado (NE) | Dalizapa Passage; the crater rim, with the Zero Gate | Cascarrafa | West Area Two; Medali lies in its middle |
| Medali | West Area Three all round; Glaseado by the NE road | Dalizapa Passage by the E road | the Zero Gate, SE, by a switchback | West Area Three |
| Casseroya Lake | Socarrat Trail | Glaseado Mountain (Casseroya Falls) | West Areas Two and Three | open channels to the West Paldean Sea |
| Socarrat Trail | sea | Glaseado: the woods stop where the snow starts; a green strip runs SE to the falls | Casseroya Lake | its lowland faces the sea; a bridge (SW) to the lake's west headlands |
| Glaseado Mountain | North Area Three; sea | North Area One; Tagtree Thicket (SE) | Dalizapa Passage; Medali and West Area Three (SW) | Casseroya Lake; Socarrat Trail (NW); Montenevera lies inside |
| North Area Three | North Paldean Sea | Glaseado | Glaseado | Glaseado |
| Dalizapa Passage | Glaseado | Zapapico, Tagtree Thicket | crater wall | Medali; West Area Three |
| Montenevera | inside Glaseado, W of the peak; the gym of Glaseado is a walk SE of it | | | |
| North Area One | North Paldean Sea | sea; North Area Two (SE) | North Area Two; Tagtree Thicket (SW); East Area Three across a river | Glaseado |
| North Area Two | North Area One | sea | East Area Three, across a river | North Area One |
| Tagtree Thicket | Glaseado (NW), North Area One (NE) | North Area One; East Area Three (SE) | East Area Three | Dalizapa Passage |
| East Area Three | North Area Two, North Area One and Tagtree, across a river | East Paldean Sea; Levincia (SE) | East Area Two, across an inlet; East Area One (SW) | Zapapico; Tagtree Thicket (NW) |
| East Area Two | East Area Three, across a wide inlet | Levincia, over water | East Area One, over a river | East Area One's west part, over a river |
| Levincia | East Area Three (its green cape) | East Paldean Sea | East Area Two (bridge) | East Area Two, over water |
| East Area One | East Area Two (bridge); Zapapico and East Area Three across a river (NW) | sea | Artazon; sea | crater rim; South Area Three |
| Zero Gate | - | Area Zero, inside | - | Medali, by a lift and a climbing path; West Area Three |
| Zapapico | East Area Three | East Area Three | East Area Three; East Area One, across a river | Dalizapa Passage |

Two joins people expect and that are **not** there: South Area Five and East Area One never touch (only sea lies between), and Artazon's
south side is not South Area Five.

### 1.2 Rough grid of the whole region
Laid straight over the map picture: ten columns and twelve rows, each cell about 445 x 350 of the map's units, or one 60x50 map [the cutting is ours].

```
      A           B           C           D           E           F           G           H           I           J
 1  ~~~~~~~     SOCARRAT    SOCARRAT    ~~~~~~~     N AREA 3    GLASEADO    GLASEADO    N AREA 1    ~~~~~~~     ~~~~~~~
                north cliff north cliff             fort, bay   north coast north coast beach
 2  SOCARRAT    SOCARRAT    SOCARRAT    ICE LAKE    GLASEADO    GLASEADO    GLASEADO    N AREA 1    ~~~~~~~     ~~~~~~~
    lowland     ponds       massif      over FALLS  north-west  north       stream      ledge       (rocks)
 3  CASSEROYA   CASSEROYA   CASSEROYA   CASSEROYA   GLASEADO    MONTENEVERA GLASEADO    N AREA 1    N AREA 1    ~~~~~~~
    W headland  islands     big island  Titan,FALLS west slope              PEAK, east  plateau     lake
 4  CASSEROYA   CASSEROYA   CASSEROYA   CASSEROYA   GLASEADO    GLASEADO    TAGTREE     N AREA 1    N AREA 2    N AREA 2
    SW headland south       south shore south-east  south foot  GYM         north       south       bamboo      Fighting fort
 5  W AREA 2    W AREA 2    W AREA 2/3  MEDALI      DALIZAPA    DALIZAPA    TAGTREE     E AREA 3    N AREA 2/   N AREA 2
    round bay   ringed mesa bridge                  west        east        Poison fort spiral hill E AREA 3    south coast
 6  PORTO       ASADO       CASCARRAFA  W AREA 3    ZERO GATE   ###########  ZAPAPICO   E AREA 3    E AREA 3    E AREA 3
    MARINADA    north                   south       on the rim  ## GREAT ##             road, mines Titan mesa  cape, lighthouse
 7  ASADO       ASADO       W AREA 1    ########### ########### ## CRATER # E AREA 1    E AREA 2    LEVINCIA    pier
    Titan       south       Dark fort   ########### ########### ########### west part   mesa, ruins N and S, GYM
 8  W AREA 1    W AREA 1    W AREA 1    LEAGUE      ########### ########### E AREA 1    E AREA 2    E AREA 1    E AREA 1
    Bombirdier  windmills   river                   ########### ########### ring mound  CENTER      north slope beach
 9  W AREA 1    W AREA 1    S AREA 2    S AREA 2    MESAGOZA    S AREA 3    S AREA 3    ARTAZON W,  ARTAZON E,  E AREA 1
    coast       CENTER      hairpin     orchard     ACADEMY     west        CENTER      Fire fort   E AREA 1    south slope
10  sea arches  W AREA 1    CORTONDO    S AREA 2    MESAGOZA    S AREA 1/3  S AREA 3    S AREA 3    ~~~~~~~     ~~~~~~~
                end, cliff              CENTER      city        river       cliffs      plateau
11  S AREA 6    ALFORNADA   S AREA 6    S AREA 4    LOS PLATOS  S AREA 1    S AREA 5    S AREA 5    ~~~~~~~     ~~~~~~~
    coast                   lake,CAVERN tower       S AREA 1    spiral hill swamp, lake SECLUDED BEACH
12  ~~~~~~~     S AREA 6    S AREA 4    S AREA 4    CABO POCO   POCO PATH   S AREA 1    ~~~~~~~     ~~~~~~~     ~~~~~~~
                south coast beach       small lakes             lighthouse  ruins,shrine
```

### 1.3 Heights, low to high (for deciding which edges are cliffs)
0 sea and beaches. 1 South Areas One, Two, Four's lakes, the coasts, Levincia. 2 Mesagoza's foot, Cortondo, Artazon, South Area Three,
East Area One. 3 Asado's rocks, West Area Three, East Area Three. 4 South Area Six's plateau, Medali, the Academy, the League.
5 Dalizapa, North Area One's hill. 6 Glaseado, Montenevera. 7 the peak. The crater rim is above all but the peak, and the
floor of Area Zero is far below sea level.
A tile map cannot show a 7-storey drop, so: one level = one row of cliff face (Hoenn style); two levels = a face two or three
tiles tall; the crater wall = a face at least five tiles tall that runs off the top of the map, always the same red-brown rock, so the player
knows at once where the middle of the world is. [ours]

### 1.4 What opens what
The source lets you walk anywhere at once and stops you only by water, height and strong foes. **Ours does not** (owner): each leader opens one road, and the table under "Choke points" says which. The ride (Koraidon S / Miraidon V) learns to:
| Learned from | Ability | What it opens |
|---|---|---|
| Open Sky Titan (Bombirdier) | Swim | rivers and lakes: first the river before Segin's fort; the sea only after the last titan |
| Stony Cliff Titan (Klawf) | Dash | speed, and it breaks rockfalls: first the road to Artazon |
| Lurking Steel Titan (Orthworm) | High jump | ledges two high: first the sunken road into Tagtree Thicket; short-cuts |
| Quaking Earth Titan (Great Tusk S / Iron Treads V) | Glide | gaps between posts: first the way into Alfornada Cavern; down from towers |
| False Dragon Titan (Dondozo and Tatsugiri) | Climb | cliffs with hand-holds: first the face below the League; roof of the world, chests, the last Tera spots; the sea lies still from then on |
For our tile maps [ours]: Dash = ROCK SMASH, Swim = SURF, High jump = a two-tile ledge hop up (or the BIKE's hop), Glide = a jump-off post with a landing post, Climb =
ROCK CLIMB (and WATERFALL). Each of the five is needed once on the road onward, and again for hidden spots.
Other gates: the League needs 8 badges and the Climb; each Team Star base needs its gate guard beaten; the shrines need eight stakes each; the Zero Gate needs
all three paths done and the four of them met; the Underdepths need the Blueberry League won. Obedience grows by badge (not for us).

### 1.5 The order the source expects (by strength)
The numbers are the source's levels. Ours follow the team, so this is an order of story, not of levels.
Cortondo (15) - Klawf (16) - Artazon (17) - Bombirdier (20) - Dark crew (21) - Levincia (24) - Fire crew (27) - Orthworm (29) - Cascarrafa (30) -
Poison crew (33) - Medali (36) - Montenevera (42) - Quaking Earth (45) - Alfornada (45) - Glaseado (48) - Fairy crew (51) - Fighting crew (56) -
False Dragon (57) - League (57-62) - Champion Nemona (66), Arven (63), Penny (63) - Area Zero (62-67, then 72).

**Our one order (owner's rule, our weaving).** Cortondo - Bombirdier - Dark crew - Klawf - Artazon - Fire crew - Levincia - Orthworm - Poison crew - Cascarrafa - Medali - Quaking Earth - Alfornada - Montenevera -
Glaseado - Fairy crew - Fighting crew - False Dragon - League - Nemona - Arven - Clavell and Penny - Area Zero - tournament - Kitakami - Ogre Clan - Blueberry - Underdepths - Mochi story.
It is one walk round the crater: west, then east through Mesagoza, up the east side, over the Dalizapa Passage to the west, down to the southwest corner, up to the snow, along the north coast to the far northeast, back to the lake, and home to the League.
It leaves the source's order in four places, each to save crossing the land twice: Bombirdier and the Dark crew come before Klawf; the Fire crew before Levincia; the Poison crew before Cascarrafa; Alfornada before Montenevera. The Star crews keep the source's order.

### 1.6 How to cut it up [ours]
About 50 outdoor maps, 9 towns, 12 caves. Every province area below ends with its own split. Rules that keep it from being empty lawns:
1. One landmark on every screen: a watch tower, a windmill, a ruin, a pond, a rock pillar, a sign for one of the Ten Sights.
2. No straight road longer than a screen: the land's own cliffs bend it.
3. A second way round on every map (a ledge down, a ridge, a river bank) with the area's items on it. It may never lead round a choke point.
4. Ground by area: green lawn (S1), stubble and olive rows (S2), stony green (S3), red dust (W1), sand (Asado), grey-green moor (W3), snow (Glaseado),
   tan gravel (E3), needle floor (Tagtree), bamboo (N2), white rock and heath (S6).

### 1.7 Positions and shapes read off the map
Land fills 250-4700 east and 600-4830 south. The crater's rim runs 1710-3000 east, 2350-3670 south, a little south of the middle; the cloud
fills 1850-2880, 2500-3520. In our maps 60 tiles are about 445 units, so **7 to 8 units a tile** [ours].

**Towns, gyms, bases**
| Place | Position | Place | Position |
|---|---|---|---|
| Cabo Poco | 2311,4755 | Cascarrafa gym | 1525,2709 |
| Poco Path lighthouse | 2577,4583 | Porto Marinada (lighthouse) | 437,2350 |
| Los Platos (CENTER) | 2458,4379 | Medali gym | 1988,2267 |
| Mesagoza / Academy | 2390,3850 / 2415,3600 | Zero Gate | 2150,2510 |
| League | 1931,3369 | Montenevera gym | 2778,1461 |
| Cortondo gym | 1426,3868 | Glaseado gym | 2835,1748 |
| Artazon gym | 3728,3786 | Zapapico | 3130,2680 |
| Alfornada gym | 911,4401 | Levincia gym | 4068,2957 |
| Dark crew's fort | 1514,2964 | Fire crew's fort | 3523,3563 |
| Poison crew's fort | 3048,2304 | Fairy crew's fort | 2242,671 |
| Fighting crew's fort | 4497,1871 | | |

**Titans**: Klawf 3358,3595. Bombirdier 528,3184. Orthworm 4014,2466. Great Tusk / Iron Treads 558,2722. Dondozo 1627,1498.
**Shrines**: Wo-Chien 3080,4567. Chien-Pao 385,3225. Ting-Lu 1146,992. Chi-Yu 4048,1915. (Stakes: section 9.)
**O'Nare** (and her partner), five spots: 4062,1920; 2926,4319; 814,1887; 2938,891; 2764,3595.

**Every CENTER**: S1 2422,4111 (foot of Mesagoza's causeway), Los Platos 2458,4379; Mesagoza 2325,3786 and 2619,3821; League 1998,3399; S2 1844,3935;
Cortondo 1337,3822 and 1520,3839; S3 2999,3761; Artazon 3616,3740 and 3845,3704; S5 3430,4466; Alfornada 777,4407; W1 807,3509 and 1032,3036; Cascarrafa 1425,2542 and
1402,2710; Porto Marinada 627,2355 (up the road); Medali 2070,2272 and 1908,2324; E1 3951,3481; E2 3597,3249; Levincia 4106,2708 and 4042,3049; E3 beside Tagtree 3432,2360; Zapapico
3041,2648 and 3215,2664; N1 3582,1653; N2 4077,1700; Glaseado gym 2888,1719, W slope 2229,1384, just S of N3 2256,1041; Dalizapa 2623,2313; Montenevera 2720,1397. None is drawn in S4, S6 (outside
Alfornada), W2, W3, the desert, the lake or the Socarrat Trail.

**Fast-travel points without a CENTER** (towers, Sights, lighthouses): Leaking Tower 973,4167; Secluded Beach 3598,4363; Olive Orchard 1747,3646 [likely]; Colonnade Hollow
949,2289 [likely]; Gracia Stones 674,1054 [likely]; Casseroya Falls 1972,1420; Glaseado's Grasp 2137,1476 [likely]; Highest Peak 2948,1640; Fury Falls 4025,1873; Million Volt Skyline 3886,2774 [likely]. Towers and
others: S2 1787,3849; S4 1734,4334; S3 3299,4048 and 3271,3604; W1 1239,3053; Asado 1017,2610; the lake 1342,2054, 1784,1713, 1853,1337 and its largest island 1300,1448; N1 3400,1639 and 4073,1424 (in a lake); N3's lighthouse 2243,617;
the lighthouse NE of Levincia 4348,2705; E3 3713,2698 and 3792,2527; E1's coast 4317,3288.

---

<!-- 1c: written by tools/regions/PALDEA/ground/atlas_make.py, do not edit -->
## 1c. The maps

299 maps, 143 under the sky and 156 inside, on 229 plans; 127 necks for 60 chokes. Sizes in tiles, a screen is 15 x 10.
All maps under the sky lie on one grid, so what is seen over a border is what stands there. "Opens" is the step of the story after which one can first be there.
What each map holds, its marks, doors and borders: `tools/regions/PALDEA/ground/ATLAS.md`.

### SOUTH PROVINCE

40 maps, 23 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| CaboPoco | 44 x 40 | NEMONA's villa with its pool and a court for battles above the sea, and one lane of white cobbles that leads to her gate; a green ledge on a pale cliff, one lane from its SW to its NE; a beach along the whole foot, a canyon of sand up its W side | N PocoPath, N InletBeach, W SouthSeaPalms, door CaboPoco_YourHouse_1F, door CaboPoco_FishersHouse, door CaboPoco_NemonasHouse, ship to KANTO | start | 1 `nemona1` to PocoPath; 2 `grotto` to InletBeach; 23 `dondozo` to SouthSeaPalms |
| InletBeach | 32 x 30 | a black mouth in the cliff with the sea running into it; a cove between two heads, its beach drawn up to the cave like a tongue | S CaboPoco, E PocoPath, door InletGrotto | 1 | - |
| PocoPath | 30 x 30 | the white rail along the edge, and the lighthouse far up the road; a lane in two lazy bends on a headland, the sea cliff to its E, a slope of broom to its W | S CaboPoco, W InletBeach, N LighthouseHill | 1 | 2 `grotto` to LighthouseHill |
| LighthouseHill | 36 x 36 | a white lighthouse with two dishes, alone on the highest ledge; three low terraces that climb to the NE, the lane round their foot | S PocoPath, N Valley, door LighthouseLab, door InletGrotto | 2 | 25 `nemona6` to lighthouse-door; 3 `arven1` to Valley |
| InletGrotto | 40 x 40 | a shaft of sunlight on a ring of pillars, and under it somebody who is hurt; the sea's own hall with a pool, a great chamber, and three ledges up its W wall to a hole of daylight | door LighthouseHill, door InletBeach | 1 | 2 `grotto` to top |
| CaboPoco_YourHouse_1F | 13 x 10 | a blue-tiled kitchen and a landlady who has set a place for you | door CaboPoco_YourHouse_2F, door CaboPoco | start | - |
| CaboPoco_YourHouse_2F | 11 x 9 | your bed under a round window, and a telephone that charges on the desk | door CaboPoco_YourHouse_1F | start | - |
| CaboPoco_FishersHouse | 11 x 9 | a net across the whole ceiling, half mended | door CaboPoco | start | - |
| CaboPoco_NemonasHouse | 24 x 16 | a staircase for a queen, and forty empty BALLs under glass beside it | door CaboPoco | start | - |
| LighthouseLab | 20 x 14 | a dead screen as wide as the wall, and a child's drawing stuck to its frame | door LighthouseHill | 25 | - |
| Valley | 60 x 60 | a creek with a white stone bridge, and the crater's first step blue behind the roofs of LOS PLATOS; a green bowl with a creek across it from NW to SE, the road round a pond, low hills W and E | S LighthouseHill, N LosPlatos, E ValleyLakes, E ValleyRuins, W AreaFourLakes | 3 | 6 `katy` to AreaFourLakes |
| LosPlatos | 30 x 30 | a bow of cobbles round a duck pond, and a red CENTER under the plane trees; one street bent like a bow, a pond in its bend | S Valley, N StairRoad, door LosPlatos_GrandmothersHouse, door LosPlatos_BakersHouse, door LosPlatos_PottersHouse, door LosPlatos_FarmersHouse, door LosPlatos_Cafe, door LosPlatos_StudyHouse | 3 | - |
| StairRoad | 50 x 40 | three terraces with a cypress at each corner, and the white causeway to the city above them; three steps of a giant, the road crossing from side to side | S LosPlatos, N Mesagoza, W AreaTwoSouth | 3 | 4 `nemona2` to Mesagoza; 5 `treasure` to AreaTwoSouth |
| ValleyLakes | 60 x 50 | a waterfall that comes over the north cliff into three ponds, one below the other; three ponds like a string of beads from N to SE, meadows between them | W Valley, S ValleyRuins, N StonyCliffs, E FiveCanyon | 3 | 9 `klawf` to FiveCanyon; 8 `giacomo` to StonyCliffs |
| ValleyRuins | 50 x 30 | a square of old columns before a shut door in the cliff; a tongue of meadow between a river mouth and a beach, the ruin on its back | W Valley, N ValleyLakes, S SouthSeaMouth, door ValleyRuins_GrasswitherShrine | 3 | 9 `klawf` to grasswither-shrine-door; 23 `dondozo` to SouthSeaMouth |
| ValleyRuins_GrasswitherShrine | 17 x 14 | a pedestal in a ring of stakes, and nothing on it that one can see | door ValleyRuins | 9 | - |
| LosPlatos_GrandmothersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door LosPlatos | 3 | - |
| LosPlatos_BakersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door LosPlatos | 3 | - |
| LosPlatos_PottersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door LosPlatos | 3 | - |
| LosPlatos_FarmersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door LosPlatos | 3 | - |
| LosPlatos_Cafe | 13 x 10 | a long counter with a coffee machine like an engine | door LosPlatos | 3 | - |
| LosPlatos_StudyHouse | 12 x 10 | a wall of maps of the crater, and a telescope that points at it | door LosPlatos | 3 | - |
| AreaTwo | 60 x 46 | a red CENTER at the end of the city's bridge, a fall behind it, stubble as far as one sees; a broad slope between a cliff N and a river E, the road bending S across it | E Mesagoza, N League, W Cortondo, S AreaTwoSouth | 5 | 23 dondozo to League |
| AreaTwoSouth | 60 x 50 | a press house in the middle of olives that stand like soldiers; two low terraces of olives over a river, a causeway S | E StairRoad, N AreaTwo, W AreaTwoOrchard, S AreaFourLakes, door AreaTwoSouth_PressHouse | 5 | 6 `katy` to AreaFourLakes |
| AreaTwoOrchard | 60 x 46 | the Grand Olive Orchard: terrace over terrace of old silver trees; three terraces that step down to a river bent round their foot | E AreaTwoSouth, N Cortondo, W WestMills | 5 | 6 `katy` to WestMills |
| AreaTwoSouth_PressHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door AreaTwoSouth | 5 | - |
| AreaFourLakes | 60 x 56 | lakes on three steps, and white water falling from each to the next; a high bank with two falls in its face, lakes E and W of one road that comes down a flight of steps | E Valley, N AreaTwoSouth, S AreaFourBeach | 6 | - |
| AreaFourBeach | 60 x 40 | the first warm sand of the west, and a mountain with its door shut by fallen rock; a bow of sand under a low cliff, a mountain at its W end, reefs in the water | N AreaFourLakes, W SixTower, S SouthSeaReef, door AlfornadaCavern | 6 | 23 `dondozo` to SouthSeaReef; 17 `quaking` to cavern-mouth; 23 dondozo to SixTower |
| AreaThree | 60 x 40 | the red wall of the crater along the whole N side, and under it a red CENTER; a stony meadow under the crater wall, a road that climbs NE and then runs straight E | W Mesagoza, S StonyCliffs, E Artazon | 8 | 9 `klawf` to Artazon |
| StonyCliffs | 60 x 60 | red cliffs full of holes, shaped like a C, and a ring of bare ground in its arms; three ledges in the shape of a C that opens W, a bare ring in the middle with a cave mouth over it | S ValleyLakes, N AreaThree, E StonyPlateau, S FiveCanyon | 8 | 9 `klawf` to FiveCanyon |
| StonyPlateau | 40 x 40 | high bare ground with one ruin, and nothing S of it but air; a bare shelf, a ring of columns, a drop on every side | W StonyCliffs | 8 | - |
| FiveCanyon | 60 x 50 | a river between two red blocks, and a lake with one green island where it gets out; two red blocks N with a river between them, a bridge, a lake SE | W ValleyLakes, N StonyCliffs, E SpiralMountain, S FiveSwamp | 9 | - |
| FiveSwamp | 50 x 50 | plank walks over water like cold tea, and trees that gave up; five dark pools tied together with plank walks, one dry rim E | N FiveCanyon, E SecludedBeach | 9 | - |
| SpiralMountain | 50 x 50 | a hill like a snail's house: the path goes round it three times; three shelves on one another, each flight of steps on the other side | W FiveCanyon | 9 | - |
| SecludedBeach | 30 x 28 | white sand that no road sign admits to; a pocket of sand between two cliffs | W FiveSwamp, S EastSeaSand | 9 | 23 `dondozo` to EastSeaSand |
| AlfornadaCavern | 50 x 50 | green pools in the dark, and crystals that shine with nobody to see it; four halls in a ring, a pool in three of them, a shelf NW | door AlfornadaCavernPit, door AreaFourBeach | 17 | - |
| AlfornadaCavernPit | 50 x 40 | a pool as wide as a town square, and one road that goes round it; a ring of floor round a pool, shelves W and E | door AlfornadaCavernTop, door AlfornadaCavern, door WestRoad | 17 | - |
| AlfornadaCavernTop | 40 x 30 | a gallery where the walls are lit by their own crystals; one gallery that turns three times and ends in daylight | door SixTower, door AlfornadaCavernPit | 17 | - |
| SixTower | 50 x 50 | a white tower that leans out of a lake, water running from its windows; a high bank N with a broad fall, a lake under it, purple heath S | E AreaFourBeach, W Alfornada, door AlfornadaCavernTop | 17 | - |
| SixCoast | 50 x 40 | purple heather to the very edge, and the sea a long way down; a heath that narrows to a head in the SW, a cliff all round it, one strip of sand S | E Alfornada, N WestCoast, W WestSeaIslets | 17 | 23 `dondozo` to WestSeaIslets |

### MESAGOZA

28 maps, 5 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Mesagoza | 80 x 50 | a fountain on a white square between blue and orange roofs, and a bridge of white stone out of every gate; a half-round city in a moat: one avenue from the south bridge to the stair, one street from the west bridge to the east one, a place with a star in the SE | S StairRoad, N MesagozaStair, W AreaTwo, E AreaThree, door Mesagoza_Bakery, door Mesagoza_Deli, door Mesagoza_DelibirdPresents, door Mesagoza_ChanseySupply, door Mesagoza_Boutique, door Mesagoza_HairSalon, door Mesagoza_WestFlat, door Mesagoza_EastFlat, door Mesagoza_SandwichBar, door Mesagoza_Court | 4 | 5 `treasure` to AreaTwo; 8 `giacomo` to AreaThree; 24 `league` to court-door |
| MesagozaStair | 50 x 50 | the longest stair in the land, white, between banners and orange trees; five terraces of dressed stone, the stair up their middle, gardens to both sides | S Mesagoza, N Academy, door LeagueCave | 4 | - |
| Mesagoza_Bakery | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Mesagoza | 4 | - |
| Mesagoza_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Mesagoza | 4 | - |
| Mesagoza_DelibirdPresents | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Mesagoza | 4 | - |
| Mesagoza_ChanseySupply | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Mesagoza | 4 | - |
| Mesagoza_Boutique | 13 x 10 | a mirror as tall as the wall, and rows of coats | door Mesagoza | 4 | - |
| Mesagoza_HairSalon | 13 x 10 | a mirror as tall as the wall, and rows of coats | door Mesagoza | 4 | - |
| Mesagoza_WestFlat | 11 x 9 | a narrow room with a balcony over the street | door Mesagoza | 4 | - |
| Mesagoza_EastFlat | 11 x 9 | a narrow room with a balcony over the street | door Mesagoza | 4 | - |
| Mesagoza_SandwichBar | 13 x 10 | a sandwich as long as the counter, and a cook who talks of herbs | door Mesagoza | 4 | - |
| Mesagoza_Court | 24 x 20 | a court for battles under the open sky, ringed by white balustrades and orange trees; a square with a balustrade in it, one gate in the S | door Mesagoza | 24 | - |
| Academy | 40 x 30 | a BALL of red and white glass as big as a house, on a tower, against a red wall that has no end; a forecourt between two gardens, the great house at its N side | S MesagozaStair, door Academy_Hall | 4 | - |
| Academy_Hall | 30 x 24 | a library two storeys high, and in its middle two old books under glass | door Academy_Upstairs, door Academy_AceCourt, door Academy_DirectorsOffice, door Academy_Cafeteria, door Academy_Store, door Academy_Schoolyard, door Academy | 4 | 26 `arven2` to schoolyard-door; 33 `copy` to ace-court-door |
| Academy_Upstairs | 32 x 10 | a long corridor with eight doors, every one with a picture beside it | door Academy_Classroom, door Academy_StaffRoom, door Academy_BiologyLab, door Academy_ArtRoom, door Academy_HomeEconomics, door Academy_NurseOffice, door Academy_YourRoom, door Academy_PennysRoom, door Academy_Hall | 4 | - |
| Academy_AceCourt | 24 x 16 | the hall's middle cleared of its book tables, a green carpet, a BALL of gold in it | door Academy_Hall | 33 | - |
| Academy_DirectorsOffice | 11 x 9 | a desk before a wall of books, and a great screen that is mostly dark | door Academy_Hall | 4 | - |
| Academy_Cafeteria | 17 x 11 | round tables, and a board where tomorrow's lunch is already struck out | door Academy_Hall | 4 | - |
| Academy_Store | 11 x 9 | a counter between shelves of pens and POTIONs | door Academy_Hall | 4 | - |
| Academy_Schoolyard | 36 x 26 | a sports ground against the red wall, with a bed of beans beside it; a court between hedges under the crater's wall, one gate in the S | door Academy_Hall | 26 | - |
| Academy_Classroom | 15 x 12 | your desk in the second row, by the window | door Academy_Upstairs | 4 | - |
| Academy_StaffRoom | 13 x 10 | seven desks, each untidy in its own way | door Academy_Upstairs | 4 | - |
| Academy_BiologyLab | 13 x 10 | tanks along the wall, and something in the last one that waves | door Academy_Upstairs | 4 | - |
| Academy_ArtRoom | 13 x 10 | easels in a ring round an empty chair | door Academy_Upstairs | 4 | - |
| Academy_HomeEconomics | 13 x 10 | two kitchens side by side, and the smell of onions | door Academy_Upstairs | 4 | - |
| Academy_NurseOffice | 11 x 9 | two white beds and a teapot | door Academy_Upstairs | 4 | - |
| Academy_YourRoom | 11 x 9 | a bed, a desk, a window over the whole city | door Academy_Upstairs | 4 | - |
| Academy_PennysRoom | 11 x 9 | five screens, one chair, a blanket on the floor | door Academy_Upstairs | 4 | - |

### POKeMON LEAGUE

6 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| LeagueCave | 30 x 30 | a wall of red rock with light at its top, and holds that somebody has chalked; a hook: a passage W from the city's tunnel, then N to a sheer face | door League, door MesagozaStair, a cliff inside | 4 | 23 dondozo to top |
| League | 40 x 40 | a vault of glass at the end of a white avenue, and cypresses like a guard of honour; a straight avenue on a green shelf between clipped hedges, a ring of paving round the middle | S AreaTwo, door League_Hall, door LeagueCave | 23 | - |
| League_Hall | 17 x 12 | a BALL of gold in a lilac floor, and a very quiet desk | door League_InterviewRoom, door League_BattleRoom, door League | 23 | - |
| League_InterviewRoom | 11 x 9 | one chair, a long desk, and no clock | door League_Hall | 23 | - |
| League_BattleRoom | 21 x 15 | one great floor for four masters, who come in by turns | door League_Roof, door League_Hall | 23 | - |
| League_Roof | 20 x 18 | a battle court under nothing but the sky; a square of white stone with a balustrade round it | door League_BattleRoom | 23 | - |

### CORTONDO

9 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Cortondo | 50 x 40 | a mill over a green GYM, and everywhere barrels of olives; a market street below, a square above it, one flight of steps between | E AreaTwo, S AreaTwoOrchard, door Cortondo_Gym, door Cortondo_Bakery, door Cortondo_Deli, door Cortondo_Patisserie, door Cortondo_MillersHouse, door Cortondo_PickersHouse, door Cortondo_CoopersHouse | 5 | - |
| Cortondo_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Cortondo_OliveRun, door Cortondo | 5 | - |
| Cortondo_OliveRun | 20 x 40 | a run between dry walls, and at its end a basket for a fruit as big as a cart; a long walled run that bends four times, one way in, in the S | door Cortondo_Gym | 5 | - |
| Cortondo_Bakery | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Cortondo | 5 | - |
| Cortondo_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Cortondo | 5 | - |
| Cortondo_Patisserie | 13 x 10 | KATY's own cakes, honey-yellow, under a bell of glass | door Cortondo | 5 | - |
| Cortondo_MillersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Cortondo | 5 | - |
| Cortondo_PickersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Cortondo | 5 | - |
| Cortondo_CoopersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Cortondo | 5 | - |

### ARTAZON

8 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Artazon | 60 x 50 | a great white shell on a round plaza, and beds of red, yellow and violet on all sides; a round plaza with four streets; a hedge maze N, the GYM S, a pool SW, a lawn of sunflowers SE | W AreaThree, N EastSlopes, door Artazon_Gym, door Artazon_Bakery, door Artazon_Deli, door Artazon_Mart, door Artazon_PaintersHouse, door Artazon_GardenersHouse | 9 | 10 `brassius` to EastSlopes |
| Artazon_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Artazon_Pen, door Artazon | 9 | - |
| Artazon_Pen | 24 x 20 | a fenced lawn with a gap for every SUNFLORA that has run off; a fenced lawn between beds, one gate in the S | door Artazon_Gym | 9 | - |
| Artazon_Bakery | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Artazon | 9 | - |
| Artazon_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Artazon | 9 | - |
| Artazon_Mart | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Artazon | 9 | - |
| Artazon_PaintersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Artazon | 9 | - |
| Artazon_GardenersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Artazon | 9 | - |

### ALFORNADA

8 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Alfornada | 50 x 50 | coral roofs stacked up a white hill, and the smoke of one kiln; three shelves, one street that climbs them by three flights of steps; the court at the top beside a pillar | E SixTower, W SixCoast, door Alfornada_Gym, door Alfornada_Mart, door Alfornada_Bakery, door Alfornada_PottersHouse, door Alfornada_GlazersHouse, door Alfornada_ShepherdsHouse | 17 | - |
| Alfornada_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Alfornada_Stage, door Alfornada | 17 | - |
| Alfornada_Stage | 24 x 20 | a white floor with a jar at each corner, and a crowd that waits for your face; a square floor of cobbles in a rail, heather round it, the way in S | door Alfornada_Gym | 17 | - |
| Alfornada_Mart | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Alfornada | 17 | - |
| Alfornada_Bakery | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Alfornada | 17 | - |
| Alfornada_PottersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Alfornada | 17 | - |
| Alfornada_GlazersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Alfornada | 17 | - |
| Alfornada_ShepherdsHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Alfornada | 17 | - |

### WEST PROVINCE

13 maps, 11 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| WestMills | 60 x 50 | three windmills on a river, turning over red dust; a river from NW to SE, a mill at each of its bends, one road with two bridges | E AreaTwoOrchard, W OpenSkyMountain, S WestRoad, N SeginCamp | 6 | 7 `bombirdier` to SeginCamp |
| OpenSkyMountain | 60 x 60 | a mountain with a lake on its head, and boulders that come down to meet you; three great shelves on one another, the flights of steps on the other side each time, a round lake on the top | E WestMills | 6 | - |
| SeginCamp | 50 x 40 | a black fort in the gold grass, violet light, and music one feels in the ground; a square of spikes with one gate S; the road goes round its W side | S WestMills, N WestCanyon | 7 | - |
| WestCanyon | 50 x 40 | a canyon bent like a horseshoe with a fall at its back; one horseshoe of red cliff that opens S, a pool in it under a fall, the road W of it | S SeginCamp, N Cascarrafa, N AsadoEast | 7 | 15 `kofu` to Cascarrafa; 16 `larry` to AsadoEast |
| WestRoad | 60 x 22 | the end of the road: a fence, a cliff, and nothing but air beyond; a long shelf under a low cliff with one cave mouth, the road from its NW to its E end | N WestMills, W WestCoast, door AlfornadaCavernPit | 6 | 17 `quaking` to cavern-north |
| WestCoast | 60 x 32 | a red cliff, a strip of sand, and a door in the rock with four words on it; a shelf along the N and E, a hook of sand under it, the sea in its arm | E WestRoad, S SixCoast, W WestSeaSand, door WestCoast_IcerendShrine | 6 | 17 `quaking` to icerend-shrine-door; 23 `dondozo` to WestSeaSand; 23 dondozo to SixCoast |
| WestCoast_IcerendShrine | 17 x 14 | a pedestal in a ring of stakes, and nothing on it that one can see | door WestCoast | 17 | - |
| MoorSouth | 70 x 44 | a grey moor with walls that nobody mends, and wind; a cross of roads between dry walls, a mere SW, a low hill NE | S Cascarrafa, N RiverMoor, E Terraces, W Cliffs | 14 | - |
| RiverMoor | 60 x 50 | a broad river that turns under ruins, mist on the far bank; a river along the N, ruins W, one road S to E | S MoorSouth, E Medali, W CasseroyaShore | 14 | 15 `kofu` to Medali; 22 `eri` to CasseroyaShore |
| Terraces | 50 x 50 | a smooth white tower with a shut steel door, all alone on the moor; three steps of rock down from the NE, the tower on a flat place S | E DalizapaWest, W MoorSouth, door ZeroGate_Lift | 14 | 27 `penny` to lift-door |
| Cliffs | 60 x 50 | wind that never stops, and a ringed hill with a hole in it; a ringed hill E of the middle with a mouth in its S face, the road round its foot | E MoorSouth, W RoundBay, S AsadoEast, N CasseroyaShore, door ColonnadeHollow | 14 | 16 `larry` to AsadoEast; 22 `eri` to CasseroyaShore |
| RoundBay | 40 x 50 | a bay as round as a plate, a fall at its back; a round bay in the NW with sand round it, a shelf with a fall E of it, the road S | E Cliffs, W PortoMarinada, W WestSeaBay | 14 | 23 `dondozo` to WestSeaBay |
| ColonnadeHollow | 40 x 40 | pillars of rock that hold up nothing but the sky; a round hall with a ring of pillars, sun in the middle, a pool behind | door Cliffs | 14 | - |

### EAST PROVINCE

8 maps, 7 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| EastSlopes | 60 x 50 | a great green slope, a tower on its brow, and the sea behind it; a cross of roads on a slope, one broad hill NE, a small one SW, a pond SE | S Artazon, W EastGully, E EastBeach, N EastShelf | 10 | 11 `mela` to EastShelf |
| EastBeach | 40 x 50 | a beach so long that one cannot see who stands at its other end; grass W, sand in a long bow, the sea E; a low cliff over the N end | W EastSlopes, E EastSeaBeach | 10 | 23 `dondozo` to EastSeaBeach |
| EastGully | 50 x 40 | a red fort at the bottom of a gully, fire in every barrel; a gully under a cliff, a square of spikes in it, the road round its E side | E EastSlopes | 10 | - |
| EastShelf | 70 x 50 | two green shelves with a river between them, and one bridge; a river from W to E between two slices of land, a mesa and a ruin N, the road and the CENTER S | S EastSlopes, E Levincia, N Quarry | 11 | 12 `iono` to Quarry |
| Quarry | 60 x 60 | a bite taken out of a mountain, tan steps with scaffolds on them; a horseshoe of two rock steps open to the S, a river along the S edge | S EastShelf, E SkylineCoast, N SpiralMountain2, W Zapapico, W TagtreeThicket, door QuarryMine | 12 | 13 `orthworm` to TagtreeThicket |
| SpiralMountain2 | 60 x 50 | a hill like a snail's shell, and a wind that wants your hat; three rock rings one on the other, each with its steps on another side, a river N | S Quarry | 12 | - |
| SkylineCoast | 50 x 50 | the green cape, and from its edge a million lights of LEVINCIA; a green cape, high ground N, the sea along the E | S Levincia, W Quarry, N CraterLake, E EastSeaCape | 12 | 21 `ortega` to CraterLake; 23 `dondozo` to EastSeaCape |
| QuarryMine | 50 x 50 | holes as wide as a house, and something of steel that goes from one to the next; three halls one over the other, props between them, a shelf NE | door Quarry | 12 | - |

### LEVINCIA

10 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Levincia | 60 x 70 | a pier bent like a bow with five blue halls on it, and lightning on a wall of glass; two quarters with a broad canal between, a round island in the middle of its bridge, a pier along the E side | W EastShelf, N SkylineCoast, E EastSeaPier, door Levincia_Gym, door Levincia_Supermarket, door Levincia_Deli, door Levincia_Boutique, door Levincia_NorthTower, door Levincia_StreamTower, door Levincia_BoltTower, door Levincia_SouthTower | 11 | 12 `iono` to SkylineCoast; 23 `dondozo` to EastSeaPier |
| Levincia_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Levincia_Studio, door Levincia | 11 | - |
| Levincia_Studio | 24 x 20 | a white floor between two neon signs, and somewhere a camera that is running; a deck over the water in a rail, a court of paving, the way in S | door Levincia_Gym | 11 | - |
| Levincia_Supermarket | 13 x 10 | boxes to the ceiling, and everything in them cheaper than yesterday | door Levincia | 11 | - |
| Levincia_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Levincia | 11 | - |
| Levincia_Boutique | 13 x 10 | a mirror as tall as the wall, and rows of coats | door Levincia | 11 | - |
| Levincia_NorthTower | 11 x 9 | a narrow room with a balcony over the street | door Levincia | 11 | - |
| Levincia_StreamTower | 11 x 9 | a narrow room with a balcony over the street | door Levincia | 11 | - |
| Levincia_BoltTower | 11 x 9 | a narrow room with a balcony over the street | door Levincia | 11 | - |
| Levincia_SouthTower | 11 x 9 | a narrow room with a balcony over the street | door Levincia | 11 | - |

### ZAPAPICO

4 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Zapapico | 30 x 30 | brick and coal dust, and the great wheel turning over all of it; one yard of earth under a pit wheel, houses along its N and S | E Quarry, W DalizapaEast, door Zapapico_Mart, door Zapapico_MinersHouse, door Zapapico_CollectorsHouse | 12 | 14 `atticus` to DalizapaEast |
| Zapapico_Mart | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Zapapico | 12 | - |
| Zapapico_MinersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Zapapico | 12 | - |
| Zapapico_CollectorsHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Zapapico | 12 | - |

### TAGTREE THICKET

2 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| TagtreeThicket | 70 x 60 | black trees, and on every trunk a paw that glows blue or pink; three clearings in dense wood strung on one path, a lake NE, a river across | E Quarry, W NaviCamp, S DalizapaEast, N GlaseadoSouth, N TowerHill | 13 | 14 `atticus` to DalizapaEast; 19 `ryme` to GlaseadoSouth; 21 `ortega` to TowerHill |
| NaviCamp | 50 x 40 | violet tents in a wood that is painted from top to bottom; a square of spikes in a clearing, its gate E | E TagtreeThicket | 13 | - |

### DALIZAPA PASSAGE

4 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| DalizapaEast | 60 x 40 | hot springs smoking between patches of snow; a pass under a cliff, three springs in a row S of the road | E Zapapico, N TagtreeThicket, W DalizapaWest, door DalizapaCave | 14 | - |
| DalizapaWest | 60 x 40 | the top of the pass: snow on both sides, and the whole west below; a pass under a cliff, a stair N at its W end, a ruin S | E DalizapaEast, W Terraces, W Medali, N SnowStair, door DalizapaCave, door MedaliCave | 14 | 19 `ryme` to SnowStair; 15 `kofu` to Medali |
| DalizapaCave | 40 x 40 | a warm pool in a cold cave, blue light in its steam; a ring of floor round a pool, a room E, a tunnel W | door DalizapaEast, door DalizapaWest | 14 | - |
| MedaliCave | 40 x 30 | a short way under a long hill, polished by a hundred years of boots; one S of floor from its mouth W to a fall of rock, a pool in its bend | door DalizapaWest | 14 | - |

### CASCARRAFA

8 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Cascarrafa | 70 x 50 | water that runs down through a white city, and blue roofs under palms; three terraces one on the other, a fountain on the top one, its water down two falls to a pool; houses round the foot | S WestCanyon, N MoorSouth, W AsadoEast, door Cascarrafa_Gym, door Cascarrafa_Mart, door Cascarrafa_Deli, door Cascarrafa_Boutique, door Cascarrafa_TilersHouse, door Cascarrafa_RibbonHouse | 14 | 16 `larry` to AsadoEast |
| Cascarrafa_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Cascarrafa_Basin, door Cascarrafa | 14 | - |
| Cascarrafa_Basin | 24 x 20 | a floor of white blocks with water on three sides; a square floor in a basin, a rail round it, the way in S | door Cascarrafa_Gym | 14 | - |
| Cascarrafa_Mart | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Cascarrafa | 14 | - |
| Cascarrafa_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Cascarrafa | 14 | - |
| Cascarrafa_Boutique | 13 x 10 | a mirror as tall as the wall, and rows of coats | door Cascarrafa | 14 | - |
| Cascarrafa_TilersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Cascarrafa | 14 | - |
| Cascarrafa_RibbonHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Cascarrafa | 14 | - |

### MEDALI

9 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Medali | 60 x 40 | the smell of a grill in every street, gold trees, red awnings; a grid of two long streets and three short ones, the eatery in the middle, a park W | E DalizapaWest, W RiverMoor, N GlaseadoWest, door Medali_Gym, door Medali_Eatery, door Medali_Mart, door Medali_Deli, door Medali_NorthFlat, door Medali_SouthFlat, door Medali_CooksHouse | 15 | 18 `tulip` to GlaseadoWest |
| Medali_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Medali_Yard, door Medali | 15 | - |
| Medali_Yard | 24 x 20 | the yard behind the eatery and the GYM, where the tables are pushed aside and a court comes out; a paved yard in a hedge, tables along both sides, the way in S | door Medali_Gym | 15 | - |
| Medali_Eatery | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Medali | 15 | - |
| Medali_Mart | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Medali | 15 | - |
| Medali_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Medali | 15 | - |
| Medali_NorthFlat | 11 x 9 | a narrow room with a balcony over the street | door Medali | 15 | - |
| Medali_SouthFlat | 11 x 9 | a narrow room with a balcony over the street | door Medali | 15 | - |
| Medali_CooksHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Medali | 15 | - |

### ASADO DESERT

2 maps, 2 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| AsadoEast | 60 x 50 | sand between walls of red rock, and broken pillars in a row; three islands of red rock with lanes of sand between, a ruin N, the watch tower E | E Cascarrafa, S WestCanyon, W AsadoWest, N Cliffs | 16 | - |
| AsadoWest | 60 x 60 | a ring of tracks as wide as a street, going round and round one rock; a round plain with one great rock in the middle, red cliffs on all sides, ribs in the sand | E AsadoEast, N PortoMarinada | 16 | - |

### PORTO MARINADA

6 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| PortoMarinada | 40 x 40 | gulls, ropes, and a voice from the hall that counts up and up; a hall in the middle, a quay W of it with boats, a basin S, the lighthouse N | E RoundBay, S AsadoWest, W WestSeaPort, door PortoMarinada_Auction, door PortoMarinada_Deli, door PortoMarinada_Supply, door PortoMarinada_QuayFlat, door PortoMarinada_FishersHouse | 14 | 16 `larry` to AsadoWest; 23 `dondozo` to WestSeaPort |
| PortoMarinada_Auction | 24 x 20 | a stone floor wet from ice, a desk, a hammer, and hands in the air; a stone floor with stalls on both sides and the block N, the way in S | door PortoMarinada | 14 | - |
| PortoMarinada_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door PortoMarinada | 14 | - |
| PortoMarinada_Supply | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door PortoMarinada | 14 | - |
| PortoMarinada_QuayFlat | 11 x 9 | a narrow room with a balcony over the street | door PortoMarinada | 14 | - |
| PortoMarinada_FishersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door PortoMarinada | 14 | - |

### CASSEROYA LAKE

4 maps, 4 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| CasseroyaShore | 70 x 44 | a shore road with nothing but blue on one side; the lake along the N, one road from the bridge S to the moor E, the watch tower on a spit | S Cliffs, E RiverMoor, N CasseroyaIslands, N CasseroyaFalls | 22 | - |
| CasseroyaIslands | 60 x 50 | a rock like an egg-timer on an island of its own, and something large that shouts; a great island with a hill in the middle, six small ones round it, the egg-timer NE | S CasseroyaShore, E CasseroyaFalls, W CasseroyaHeadlands | 22 | - |
| CasseroyaHeadlands | 40 x 74 | two green heads in the water, and the open sea behind them; two large islands N and S with a strait between them that leads to the sea | E CasseroyaIslands, N Socarrat, W WestSeaStrait | 22 | 23 `dondozo` to WestSeaStrait |
| CasseroyaFalls | 70 x 50 | spray in the face from a wall of white water; three falls side by side from a high ledge NE, a pool that runs W into the lake, a path round it | S CasseroyaShore, W CasseroyaIslands, N Socarrat, E GlaseadoWest | 22 | 22 `eri` to GlaseadoWest |

### SOCARRAT TRAIL

2 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Socarrat | 120 x 36 | rocks wound like shells in a wood without a sound; a green lowland W, a bare massif in the middle with a loop path round it, snow E | S CasseroyaHeadlands, S CasseroyaFalls, E GlaseadoIceLake, door Socarrat_GroundblightShrine | 22 | 22 `eri` to GlaseadoIceLake |
| Socarrat_GroundblightShrine | 17 x 14 | a pedestal in a ring of stakes, and nothing on it that one can see | door Socarrat | 22 | - |

### GLASEADO MOUNTAIN

10 maps, 8 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| GlaseadoWest | 60 x 60 | four fingers of rock that reach out of the snow; the GRASP on a shelf W, ice sheets, a cliff N with the mouth of a cave, the road from S to N | S Medali, W CasseroyaFalls, N GlaseadoIceLake, N Montenevera, E GlaseadoSouth, door IceCave | 18 | 19 `ryme` to GlaseadoSouth |
| GlaseadoIceLake | 60 x 40 | a lake so cold that half of it stands still; a round lake half under ice, the road along its N side | W Socarrat, S GlaseadoWest, N BloomBay | 18 | 20 `grusha` to BloomBay |
| SnowStair | 30 x 60 | one flight of steps after the other into the white; four cliffs across the map, a stair in each, now W, now E | S DalizapaWest, N GlaseadoSouth | 19 | - |
| GlaseadoSouth | 110 x 40 | a blue hall alone on a white field, and flags that snap in the wind; a long open field, the hall and the piste in the middle, ruins E, the road along the S | S TagtreeThicket, W GlaseadoWest, W Montenevera, S SnowStair, N GlaseadoPeak, N GlaseadoEast, door GlaseadoSouth_Gym | 19 | 19 `ryme` to GlaseadoPeak; 20 `grusha` to GlaseadoEast |
| GlaseadoPeak | 50 x 60 | the highest place in PALDEA, and nobody there; three hills on one another, the stair on another side each time, the road round the foot | W Montenevera, S GlaseadoSouth, E GlaseadoEast, N GlaseadoShore | 19 | 20 `grusha` to GlaseadoEast; 20 `grusha` to GlaseadoShore |
| GlaseadoEast | 50 x 60 | a black stream that never freezes; a stream from N to S with two bridges, shelves E and W of it | S GlaseadoSouth, W GlaseadoPeak, N GlaseadoShore, E NorthLedge | 20 | 21 `ortega` to NorthLedge |
| GlaseadoShore | 100 x 40 | grey sand, grey sea, and a wind that comes straight from the ice; a long beach under one long low cliff with a cave mouth | S GlaseadoPeak, S GlaseadoEast, W BloomBay, N NorthSeaFloes, door IceCave | 20 | 20 `grusha` to ice-cave; 23 `dondozo` to NorthSeaFloes |
| IceCave | 40 x 40 | light that comes through the walls; a bent hall with two sheets of ice to slide over, a pool, the way out N | door GlaseadoWest, door GlaseadoShore | 18 | - |
| GlaseadoSouth_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door GlaseadoSouth_Piste, door GlaseadoSouth | 19 | - |
| GlaseadoSouth_Piste | 24 x 36 | ice underfoot and a flag at every turn; a long run of ice sheets with gates, a floor at its N end | door GlaseadoSouth_Gym | 19 | - |

### MONTENEVERA

7 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Montenevera | 50 x 40 | a beat one hears before one sees the village; streets like a Y, the stage at its fork, a hill of graves NE | S GlaseadoWest, E GlaseadoSouth, E GlaseadoPeak, door Montenevera_Gym, door Montenevera_Deli, door Montenevera_Supply, door Montenevera_SingersHouse, door Montenevera_LanternHouse | 18 | 19 `ryme` to GlaseadoSouth; 19 `ryme` to GlaseadoPeak |
| Montenevera_Gym | 17 x 13 | a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of | door Montenevera_Graves, door Montenevera | 18 | - |
| Montenevera_Graves | 24 x 20 | a court between old graves, lit by paper; a paved court, graves in rows on both sides, the way in S | door Montenevera_Gym | 18 | - |
| Montenevera_Deli | 13 x 10 | a counter under hams and strings of onions, and bread in baskets | door Montenevera | 18 | - |
| Montenevera_Supply | 13 x 10 | boxes to the ceiling, and in the window the thing everybody wants | door Montenevera | 18 | - |
| Montenevera_SingersHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Montenevera | 18 | - |
| Montenevera_LanternHouse | 11 x 9 | a table with an oilcloth, a stove of blue tiles, a door to the yard | door Montenevera | 18 | - |

### NORTH PROVINCE

9 maps, 8 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| BloomBay | 60 x 60 | a green bay with cherries in flower, and snow on three sides of it; a half round bay N with a light on its tip, a stream with a bridge, a cliff with falls SW, the road from S to E | S GlaseadoIceLake, E GlaseadoShore, W RuchbahCamp, N NorthSeaWest | 20 | 23 `dondozo` to NorthSeaWest |
| RuchbahCamp | 50 x 40 | pink tents round a little lake; a wall of spikes with its gate E, tents in a ring round a lake | E BloomBay | 20 | - |
| NorthLedge | 40 x 60 | a green shelf between a grey beach and the feet of the snow; a beach N, a cliff W, the road from W to E and down the S | W GlaseadoEast, E NorthLakes, S TowerHill, N NorthSeaEast | 21 | 23 `dondozo` to NorthSeaEast |
| TowerHill | 40 x 60 | a tower on a hill, from which one sees four lands; a hill of two shelves W with the tower on it, the road round its E side | S TagtreeThicket, N NorthLedge, E BambooGrove | 21 | - |
| NorthLakes | 60 x 50 | a lake full of islets, each with one birch; a lake of islets NE, ruins SW, the road W to S | W NorthLedge, S BambooGrove | 21 | - |
| BambooGrove | 60 x 50 | light that falls in stripes through golden bamboo; lanes between stands of bamboo, a long cliff S with two falls and a sealed door over a violet pool | W TowerHill, N NorthLakes, E CaphCamp, E CraterLake, door BambooGrove_FirescourgeShrine | 21 | - |
| CraterLake | 50 x 60 | three needles of rock in a violet lake; the lake in the middle with three spires, a hill NE, the road round the W side | S SkylineCoast, W BambooGrove | 21 | - |
| CaphCamp | 50 x 40 | dust, drums and red light on the last cape; a wall of spikes with its gate W, a ring of trodden earth, the stage E | W BambooGrove | 21 | - |
| BambooGrove_FirescourgeShrine | 17 x 14 | a pedestal in a ring of stakes, and nothing on it that one can see | door BambooGrove | 21 | - |

### SOUTH PALDEAN SEA

4 maps, 4 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| SouthSeaReef | 60 x 50 | the beach seen from the water; a palm island W, two sands, a reef along the N | N AreaFourBeach, S SouthSeaPalms | 23 | - |
| SouthSeaPalms | 60 x 44 | three sands with palms, one behind the other; three small islands in a bow | E CaboPoco, N SouthSeaReef | 23 | - |
| SouthSeaMouth | 54 x 66 | the light over one's head; the river mouth N, a long hill island S | N ValleyRuins, S SouthSeaPoint | 23 | - |
| SouthSeaPoint | 60 x 44 | an island like a hook; one island with a tail of sand | N SouthSeaMouth | 23 | - |

### WEST PALDEAN SEA

5 maps, 5 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| WestSeaStrait | 60 x 60 | two stacks like a gate; a pine island W, two stacks E | E CasseroyaHeadlands, S WestSeaBay | 23 | - |
| WestSeaBay | 60 x 30 | an island that is only stacks; one sand with three stacks | E RoundBay, N WestSeaStrait, S WestSeaPort | 23 | - |
| WestSeaPort | 60 x 40 | the lane of the boats; a scrap of green W, a sand SE | E PortoMarinada, N WestSeaBay | 23 | - |
| WestSeaSand | 60 x 32 | a sandbar as long as a street; a sandbar N to S | E WestCoast, S WestSeaIslets | 23 | - |
| WestSeaIslets | 60 x 44 | the biggest island of the W; one big island with a hill | E SixCoast, N WestSeaSand | 23 | - |

### EAST PALDEAN SEA

4 maps, 4 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| EastSeaCape | 60 x 50 | two islands that a beach joins; two green islands, sand between | W SkylineCoast, S EastSeaPier | 23 | - |
| EastSeaPier | 50 x 70 | columns on a sand where nobody built; a palm island N, a sunken court S | W Levincia, N EastSeaCape, S EastSeaBeach | 23 | - |
| EastSeaBeach | 60 x 50 | a hill with three trees; one big island with a hill and three trees, a sand SW | W EastBeach, N EastSeaPier | 23 | - |
| EastSeaSand | 60 x 44 | one tree, far out; a small island E, a sand W | N SecludedBeach | 23 | - |

### NORTH PALDEAN SEA

3 maps, 3 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| NorthSeaWest | 60 x 40 | a block of ice as long as a ship; a fir island in the middle, a sand NE | S BloomBay, E NorthSeaFloes | 23 | - |
| NorthSeaFloes | 100 x 40 | ice that ran aground and stayed; two bare islands, two sands | S GlaseadoShore, W NorthSeaWest, E NorthSeaEast | 23 | - |
| NorthSeaEast | 80 x 40 | the last rock before nothing; two islands, the E one bare | S NorthLedge, W NorthSeaFloes | 23 | - |

### ZERO GATE

3 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| ZeroGate_Lift | 11 x 9 | a round floor that rises without a sound | door ZeroGate, door Terraces | 27 | - |
| ZeroGate | 30 x 40 | a hall of blue glass on the edge of the cloud; three steps of rock, a stair now E, now W, the hall on the highest | door ZeroGate_Hall, door ZeroGate_Lift | 27 | - |
| ZeroGate_Hall | 21 x 15 | four plates of light and a floor that opens | door ZeroGate | 27 | - |

### AREA ZERO

13 maps, 3 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| AreaZeroTop | 43 x 49 | green, so green, and a fall that comes out of the cloud; the road up the middle between a fall E and a terrace W, a white hut at its N end | N AreaZeroMiddle, door AreaZeroTop_StationOne | 27 | 28 `station1` to AreaZeroMiddle |
| AreaZeroMiddle | 48 x 48 | two falls into one lake, and something that is no POKeMON one knows; a round lake under two falls, the road round its S and E side | S AreaZeroTop, E AreaZeroLow, door AreaZeroMiddle_StationTwo | 28 | 29 `station2` to AreaZeroLow |
| AreaZeroLow | 48 x 48 | the shade of the wall, and the first tree that is no tree; a long dark lake, the road round its S end to a hole in the wall NE | W AreaZeroMiddle, door AreaZeroLow_StationThree, door CrystalCavern | 29 | 30 `station3` to cavern-mouth |
| CrystalCavern | 60 x 40 | a wood of crystal on a floor like glass; a hall like an S on its side, two pools, the hut in its middle | door CrystalCavern_StationFour, door ZeroHall, door AreaZeroLow | 30 | 31 `station4` to tunnel |
| ZeroHall | 50 x 40 | a laboratory that the crystal eats; one round hall, the laboratory N, a ring of pools | door ZeroLab, door CrystalCavern | 31 | 32 `door` to lab-door |
| ZeroLab | 17 x 12 | a pipe as thick as a man, cut through by crystal | door ZeroLab_Study, door ZeroLab_Machine, door ZeroHall | 32 | - |
| ZeroLab_Study | 13 x 10 | two cups on the desk, and one of them was never used | door ZeroLab | 32 | - |
| ZeroLab_Machine | 21 x 16 | a ring of plates round a crystal heart | door Underdepths, door ZeroLab | 32 | 61 `kieran5` to shaft |
| Underdepths | 50 x 60 | a light at the bottom that has every colour; a path over black water, a big hall, a spiral down to a round floor | door ZeroLab_Machine | 61 | - |
| AreaZeroTop_StationOne | 11 x 9 | a bed, a machine that hums, a plate of light | door AreaZeroTop | 27 | - |
| AreaZeroMiddle_StationTwo | 11 x 9 | a bed, a machine that hums, a plate of light | door AreaZeroMiddle | 28 | - |
| AreaZeroLow_StationThree | 11 x 9 | a bed, a machine that hums, a plate of light | door AreaZeroLow | 29 | - |
| CrystalCavern_StationFour | 11 x 9 | a bed, a machine that hums, a plate of light | door CrystalCavern | 30 | - |

### KITAKAMI

37 maps, 27 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| KitakamiRoad | 70 x 50 | the sky upside down in the rice; two paddies E, a loop for the coach W, the road between them | N Mossui, W AppleHills, N RevelersRoad, door LowCaves | 34 | 35 `carmine1` to Mossui; 36 `kieran1` to AppleHills; 37 `kieran2` to RevelersRoad |
| AppleHills | 60 x 50 | rows and rows of red apples; two orchards on low steps, N and S, the track between them | E KitakamiRoad, E Mossui, N LoyaltyPlaza, door RaikiriCave | 36 | 46 `carmine2` to raikiri-cave |
| LoyaltyPlaza | 40 x 30 | three stone heroes with their backs to the mountain; a paved terrace with a ring path, red gates on every side | E Mossui, S AppleHills, W WistfulSouth, N LoyaltyYard, N OniSouth | 36 | 40 `crystal` to LoyaltyYard; 37 `kieran2` to OniSouth |
| LoyaltyYard | 24 x 20 | a small shrine in the shadow of a wall; a small court, the shrine at its N end | S LoyaltyPlaza | 40 | - |
| WistfulNorth | 50 x 60 | pale grass that runs like water; a slope in three long ledges, birches, the road down the middle | S WistfulSouth, N ParadiseBarrens, E InfernalPass | 36 | 39 `festival` to InfernalPass |
| WistfulSouth | 70 x 62 | an island of steps in a sea of grass; a hill of three steps in the E, a pond W of it, the road round both | E LoyaltyPlaza, N WistfulNorth, S WisteriaPond | 36 | 41 `kieran4` to WisteriaPond |
| WisteriaPond | 24 x 20 | violet flowers that hang to the water; a round pond in a ring of violet trees | N WistfulSouth | 41 | - |
| ParadiseBarrens | 60 x 50 | an old quarry where nothing was ever put back; curved ridges round an empty crater, pillars of rock | S WistfulNorth, S InfernalPass, W BarrensPit, E KitakamiWilds, door KanemitsuCrater | 36 | 39 `festival` to InfernalPass; 42 `munkidori` to BarrensPit; 43 `okidogi` to KitakamiWilds; 48 `kunitsuna` to ring-gate |
| BarrensPit | 30 x 24 | a pit with slag as blue as a bruise; a round floor between sheer walls, a ramp E | E ParadiseBarrens | 42 | - |
| OniSouth | 50 x 60 | cedars below, bare rock above, and no straight way up; four shelves with a stair each, the path in hairpins | S Mossui, S LoyaltyPlaza, N OniNorth, E FellhornGorge, E KitakamiHall, door OnisMaw, door DreadedDen, door ChillingWaterhead, door MunechikaCliff | 37 | 39 `festival` to OniNorth; 43 `okidogi` to FellhornGorge; 38 `kieran3` to KitakamiHall; 43 `okidogi` to waterhead; 50 `kotetsu` to ring-gate |
| OniNorth | 50 x 50 | the cold side, where moss grows on the steps; a broad shelf W, a stream under a fall E | W InfernalPass, N KitakamiWilds, S OniSouth, door KunitsunaPool | 39 | 43 `okidogi` to KitakamiWilds; 47 `raikiri` to ring-gate |
| InfernalPass | 50 x 60 | white rock that is warm to the hand; a hook: up the W side, round the N, down to the S under red gates | W WistfulNorth, N ParadiseBarrens, N KitakamiWilds, E OniNorth, S CrystalPool | 39 | 43 `okidogi` to KitakamiWilds |
| CrystalPool | 30 x 30 | a pool that shines from below; a round pool in a white rim, a walk round it | N InfernalPass, door UnderPool | 39 | 43 `okidogi` to hole |
| OnisMaw | 50 x 50 | a mouth with teeth; a hall with a river down its middle, teeth of rock at the S | door DreadedDen, door OniSouth | 37 | - |
| DreadedDen | 30 x 25 | a hearth, a bed of straw, and nobody; a green ledge with a small pool, drop on three sides | door OgreCave, door OniSouth, door OnisMaw | 37 | 44 `fezandipiti` to ogre-cave |
| OgreCave | 20 x 16 | a bed for two; one small round room | door DreadedDen | 44 | - |
| RevelersRoad | 80 x 50 | red gates, one after the other, and drums far off; a winding road under red gates, a canyon N, a slope E | W Mossui, S KitakamiRoad, N KitakamiHall, N MossfellRiver, door CanyonCave | 37 | 38 `kieran3` to KitakamiHall; 45 `ogerpon` to MossfellRiver |
| KitakamiHall | 50 x 40 | paper lights, sweet smoke, a hundred masks; a yard with stalls on both sides, the shrine N, the stair S | W OniSouth, N FellhornGorge, S RevelersRoad, door ChillingWaterhead, door MuramasaLanding, door KitakamiHall_DrumHouse | 38 | 43 `okidogi` to FellhornGorge; 43 `okidogi` to waterhead; 53 `masamune` to ring-gate |
| FellhornGorge | 50 x 70 | stone tables in a river, and a horn on the largest; a river that spreads round tall platforms, falls W | W OniSouth, S KitakamiHall, E MossfellRiver, N TimelessWoods, door ChillingWaterhead, door FezandipitiCave, door HasebePlatform | 43 | 45 `ogerpon` to MossfellRiver; 51 `munechika` to ring-gate |
| MossfellRiver | 50 x 60 | moss that drinks every sound; one river from N to S, bamboo on its E bank | S RevelersRoad, W FellhornGorge, E MossfellWaters, door MasamuneBamboo | 45 | 52 `hasebe` to ring-gate |
| MossfellWaters | 40 x 60 | two rivers that run side by side and do not mix; a Y of two rivers, a hut on the E bank | W MossfellRiver | 45 | - |
| KitakamiWilds | 88 x 50 | a ring of stones that somebody thanked; wide grass, a lake with islets in the middle, standing stones W | W ParadiseBarrens, S InfernalPass, S OniNorth, E TimelessWoods | 43 | - |
| TimelessWoods | 60 x 60 | the same tree, for the third time; a maze of trees with one way through, a dark lake W | W KitakamiWilds, S FellhornGorge, door ChillingWaterhead | 43 | - |
| ChillingWaterhead | 60 x 50 | a fall inside the mountain; one huge hall, a stream across it, five mouths | door UnderPool, door OniSouth, door KitakamiHall, door TimelessWoods, door FellhornGorge | 43 | - |
| UnderPool | 30 x 30 | green light from the water overhead; a shaft that winds down round a pillar | door KotetsuFloor, door ChillingWaterhead, door CrystalPool | 43 | 49 `kanemitsu` to ring |
| LowCaves | 30 x 30 | a cellar for radishes; two low rooms and a bend | door KitakamiRoad | 34 | - |
| CanyonCave | 30 x 30 | sand that was a river once; a long room that turns twice | door RevelersRoad | 37 | - |
| FezandipitiCave | 24 x 24 | a feather on a stone; a round hall behind a short neck | door FellhornGorge | 43 | - |
| RaikiriCave | 24 x 20 | a room that smells of thunder; an oval floor, a stone seat N | door AppleHills | 46 | - |
| KotetsuFloor | 24 x 20 | a floor worn flat by feet; a square floor at the bottom of everything | door UnderPool | 49 | - |
| KunitsunaPool | 24 x 20 | a small pool no wind ever touches; a court round a small pool | door OniNorth | 47 | - |
| KanemitsuCrater | 24 x 20 | a pillar and a scorched floor; a round crater with one pillar | door ParadiseBarrens | 48 | - |
| MunechikaCliff | 24 x 20 | the whole basin under one foot; a ledge with a drop E | door OniSouth | 50 | - |
| HasebePlatform | 24 x 20 | water on every side and no rail; a stone table in the river, one causeway | door FellhornGorge | 51 | - |
| MasamuneBamboo | 24 x 20 | light in stripes; a clearing in the bamboo | door MossfellRiver | 52 | - |
| MuramasaLanding | 24 x 20 | the last lantern; a paved landing between lanterns | door KitakamiHall | 53 | - |
| KitakamiHall_DrumHouse | 15 x 11 | drums as high as a man | door KitakamiHall | 38 | - |

### MOSSUI TOWN

9 maps, 0 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| Mossui | 60 x 50 | thatch, smoke, and eyes behind every paper window; one crooked lane S to N and one W to E, a river down the E side | S KitakamiRoad, W AppleHills, W LoyaltyPlaza, E RevelersRoad, N OniSouth, door Mossui_CommunityCenter, door Mossui_Peachys, door Mossui_KieransHouse, door Mossui_RadishHouse, door Mossui_WellHouse, door Mossui_HillHouse | 35 | 36 `kieran1` to AppleHills; 36 `kieran1` to LoyaltyPlaza; 37 `kieran2` to RevelersRoad; 37 `kieran2` to OniSouth |
| Mossui_CommunityCenter | 21 x 13 | a hall of old wood that smells of tea | door Mossui_GuestRoom, door Mossui | 35 | - |
| Mossui_GuestRoom | 13 x 10 | six beds on straw mats | door Mossui_CommunityCenter | 35 | - |
| Mossui_Peachys | 13 x 9 | sweets in jars, and bean curd | door Mossui | 35 | - |
| Mossui_KieransHouse | 15 x 11 | a hearth in the floor, a mask too high on the wall | door Mossui_KieransRoom, door Mossui | 35 | 62 `terapagos` to room-door |
| Mossui_KieransRoom | 11 x 9 | an ogre drawn by a child, again and again | door Mossui_KieransHouse | 62 | - |
| Mossui_RadishHouse | 11 x 9 | mats, a low table, a kettle | door Mossui | 35 | - |
| Mossui_WellHouse | 11 x 9 | mats, a low table, a kettle | door Mossui | 35 | - |
| Mossui_HillHouse | 11 x 9 | mats, a low table, a kettle | door Mossui | 35 | - |

### BLUEBERRY ACADEMY

11 maps, 1 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| BlueberryDeck | 30 x 22 | steel, gulls, and sea on every side; a round steel deck in the sea, a lift house in its middle, a pier S | door BlueberryHall | 54 | - |
| BlueberryHall | 31 x 19 | a round floor, blue and white, and fish behind the glass | door SavannaSouth, door BlueberryCorridor, door Blueberry_ClubRoom, door BlueberryDeck | 54 | 55 `lacey1` to gates; 60 `drayton` to club-door |
| BlueberryCorridor | 31 x 11 | a tube of glass, and a whale going by | door Blueberry_Cafeteria, door Blueberry_Store, door BlueberryCorridor_ClassOne, door BlueberryCorridor_ClassThree, door BlueberryCorridor_YourRoom, door BlueberryCorridor_CarminesRoom, door BlueberryCorridor_KieransRoom, door BlueberryHall | 54 | - |
| Blueberry_ClubRoom | 21 x 15 | sofas nobody dares to sit on | door BlueberryHall | 60 | - |
| Blueberry_Cafeteria | 21 x 15 | plum pizza, and it is good | door BlueberryCorridor | 54 | - |
| Blueberry_Store | 11 x 9 | the one shop under the sea | door BlueberryCorridor | 54 | - |
| BlueberryCorridor_ClassOne | 15 x 12 | rows of desks, and squid at the window | door BlueberryCorridor | 54 | - |
| BlueberryCorridor_ClassThree | 15 x 12 | rows of desks, and squid at the window | door BlueberryCorridor | 54 | - |
| BlueberryCorridor_YourRoom | 9 x 8 | a bed under a round window | door BlueberryCorridor | 54 | - |
| BlueberryCorridor_CarminesRoom | 9 x 8 | a bed under a round window | door BlueberryCorridor | 54 | - |
| BlueberryCorridor_KieransRoom | 9 x 8 | a bed under a round window | door BlueberryCorridor | 54 | - |

### TERARIUM

13 maps, 9 under the sky.

| Map | Size | What it is | Joins | Opens | Choke |
|---|---|---|---|---|---|
| SavannaNorth | 80 x 30 | yellow grass, and a sky that is a lamp; a valley between two curved cliffs, a swamp E | W TerariumPlaza, N CoastalSouth, S SavannaSouth | 55 | 57 `lacey2` to TerariumPlaza; 56 `crispin` to CoastalSouth |
| SavannaSouth | 100 x 40 | flat trees, and the gate of the school in the glass; three swamps, stacks of rock W, a plaza W of the middle, the gate SE | N SavannaNorth, W CanyonSouth, door BlueberryHall | 55 | 58 `carmine3` to CanyonSouth |
| CoastalNorth | 100 x 40 | a beach with a wall behind the sea; a long island W, another E, shallow sea between and a bar of sand | W PolarNorth, S CoastalSouth, door TorchlitLower | 56 | 59 `amarys` to PolarNorth |
| CoastalSouth | 80 x 30 | a lake as clear as the glass over it; a lake in a bowl of cliffs, palms, a way round it | N CoastalNorth, W TerariumPlaza, S SavannaNorth, door TorchlitUpper | 56 | 57 `lacey2` to TerariumPlaza |
| TerariumPlaza | 40 x 60 | a crystal as big as a house hangs over everything; a round court on white steps, a ramp to each corner | W PolarSouth, E CoastalSouth, W CanyonNorth, E SavannaNorth | 57 | 59 `amarys` to PolarSouth; 58 `carmine3` to CanyonNorth |
| CanyonNorth | 80 x 30 | black stone N, red stone S; a river gorge W to E with one bridge of rock | E TerariumPlaza, N PolarSouth, S CanyonSouth, door ChargestoneUpper | 58 | 59 `amarys` to PolarSouth |
| CanyonSouth | 100 x 40 | a round green hill between red walls; water W with the plaza on an island, a raised round lawn in the middle, mesas E | N CanyonNorth, E SavannaSouth, door ChargestoneLower | 58 | - |
| PolarNorth | 100 x 40 | a cold sea under a painted sky; a sea with ice islands in the middle, a shore round it | E CoastalNorth, S PolarSouth | 59 | - |
| PolarSouth | 80 x 30 | a round mountain of snow; a mountain in three rings W, a valley E | N PolarNorth, E TerariumPlaza, S CanyonNorth, door ChargestoneUpper | 59 | - |
| TorchlitUpper | 50 x 40 | torches nobody lit; a maze of halls round a stair | door TorchlitLower, door CoastalSouth | 56 | - |
| TorchlitLower | 50 x 50 | four square stones and a crack overhead; four pillars in a hall, a water path E, a way out S | door TorchlitUpper, door CoastalNorth | 56 | - |
| ChargestoneUpper | 50 x 40 | stones as big as houses that hum; one great stone in the middle, a way round it on both sides | door ChargestoneLower, door PolarSouth, door CanyonNorth | 58 | 59 `amarys` to cold-end |
| ChargestoneLower | 50 x 40 | sparks in the dark; three rooms on a bent corridor | door CanyonSouth, door ChargestoneUpper | 58 | - |

### Choices that are the owner's

Each stands as our best guess until the owner says otherwise.

| What | What stands now |
|---|---|
| the first maps' names | POCO PATH is two maps, the lane and the lighthouse hill, so that the broken edge is a neck between them |

### Left out

| What | Why |
|---|---|
| a harbour in CABO POCO | the real place has none; the captain stands on the beach |
<!-- 1c: end -->

## 2. Things found all over Paldea

**POKeMON CENTER.** Outside towns it is an open-air booth: a round counter with a roof, a nurse, a MART clerk and a TM Machine, with a League
official standing by. Beat a set number of that area's trainers and the official gives a prize (listed as "League prize" below).
In our maps: a 5x4 kiosk with no inside [ours].

**POKe MART stock** (all of them; more appears with badges): Potion 200, Super Potion 700, Hyper Potion 1500, Max Potion 2500, Full Restore 3000,
Revive 2000, POKe BALL 200, Great 600, Ultra 800, Heal 300, Net / Repeat / Nest / Dive / Quick / Dusk / Timer 1000, Luxury 3000, Antidote /
Burn / Ice / Awakening / Paralyze Heal 200, Full Heal 400, POKe Doll 300.
**Vending machine**: Fresh Water 200, Soda Pop 300, Lemonade 350.
**TM Machine**: makes TMs from League Points and bits dropped by wild POKeMON. For us: a TM shop counter [ours].

**Chain shops**
| Shop | Sells |
|---|---|
| Delibird Presents | held battle items (3000-30000), evolution stones 3000, Sweet / Tart Apple 2200, Oricorio nectars 300, Everstone 3000, Soothe Bell 5000, Power items 10000, Smoke Ball 15000, Bottle Cap 20000, special BALLs |
| Chansey Supply | vitamins and PP Up 10000, Ability Capsule 100000, X items 300-2800, bitter herbs, 21 mints at 20000 |
| Artisan Bakery | sandwich breads and fillings 90-300, decorative picks 40-2000 |
| Deli Cioso | meats, vegetables, sauces 80-400 |
| Sure Cans | tinned fruit, vegetables, rice 80-280 |
| Picnic Knacks | table-cloths, bottles, cups, balls to play with 800-30000 |
| Aquiesta Supermarket | Levincia only: 35 foods, 90-500 |
Clothes and hair shops stand in the cities (Mesagoza, Levincia, Cascarrafa most). Food stalls in every town sell meals that give a short boost.

**Other things repeated over the land**
- **Watch towers**: thin stone towers with a ladder inside, usually with a Gimmighoul chest or a TM on top. About ten boxes and hundreds of little walking
  Gimmighoul; 999 coins turn one into **Gholdengo**.
- **Ruins**: broken columns and arches in pale stone.
- **Stakes**: glowing stakes stuck in the ground, 8 in each of 4 colours; see the Treasures of Ruin (section 9).
- **Signs of the Ten Sights** (each also a fast-travel point): Casseroya Falls; Colonnade Hollow (a cliff hollowed out and held up by rock pillars,
  in the high ringed mesa of West Area Two, just north of the desert's east half; home of Dugtrio and Gible); Fury Falls (one fall that splits in two and joins again at its foot, North Area Two,
  in the bamboo, a little north-west of the Firescourge Shrine); Glaseado's Grasp (a tall finger of ice-hung rock on Glaseado above the lake); the Gracia Stones (three pointed rocks on the coast,
  north-west of the Groundblight Shrine, so the shore of the Socarrat Trail); the Grand Olive Orchard (South Area Two); the Leaking Tower of Paldea (a leaning tower standing in water below a
  big waterfall, South Area Six); the Million Volt Skyline (a cliff in East Area Three that looks east over Levincia); Paldea's Highest Peak
  (Glaseado's tip); the Secluded Beach (South Area Five).
- **Tera POKeMON**: a crystal-lit wild one standing at a set spot in each area. Good "statue" encounters.
- **Tera Raid crystals**: glowing dens. **Mass outbreaks**.
- **Team Star Supply Division**: small tents outside bases; a grunt there trades or gives a cap.
- **Glitterati O'Nare**: one of a rich pair, Billy and O'Nare, standing in far places; pay big sums or gems when beaten.
- **The ex-teacher or Academy pupils** on picnic: pupils are the commonest trainer class.

**Version-only wilds.** The area lists below mark only a few of these. *Ours*: put both sides in, since one save holds both.
| | |
|---|---|
| S only | Vulpix, Ninetales, Paldean Tauros (fire), Gligar, Gliscor, Larvitar, Pupitar, Tyranitar, Cranidos, Rampardos, Drifloon, Drifblim, Stunky, Skuntank, Deino, Zweilous, Hydreigon, Skrelp, Dragalge, Oranguru, Cramorant, Stonjourner, Armarouge |
| V only | Sandshrew, Sandslash, Paldean Tauros (water), Aipom, Ambipom, Misdreavus, Mismagius, Gulpin, Swalot, Bagon, Shelgon, Salamence, Shieldon, Bastiodon, Clauncher, Clawitzer, Passimian, Morpeko, Dreepy, Drakloak, Dragapult, Eiscue, Ceruledge |
Alolan Vulpix and Sandshrew (Blueberry) are not on that page.

---

## 3. South Province

### 3.1 Cabo Poco (home)
- **Joins**: N to Poco Path. A beach below the cliffs; from the beach a small canyon and the mouth of Inlet Grotto.
- **Shape** [ours]: 40x40 = 2.7 x 4. A ledge of green on a sea cliff. South edge: cliff, two levels, then a strip of beach. One cobbled lane climbs from the
  player's house (SW) to Nemona's (NE), then N to Poco Path.
- **Look**: pale stone walls, orange tile roofs, flower beds, low white fences, palms by the sand, blue sea on three sides.
- **Buildings**: (1) the player's house: two floors, a kitchen and sitting room with the mother, the player's room upstairs with a bed, a desk and a phone charging. (2)
  Nemona's house: a mansion, the largest private house in Paldea, with a garden, a pool, and a battle court on the beach side; staff at the gate. No shop, no CENTER.
- **For us** [ours]: the player's house is the landlady's, and she has the mother's part; its bed heals. The S.S. ANNE's captain stands on the beach. No harbour is drawn, for the real place has none.
- **People**: mother (gives a sandwich and 5 Potions; after the story teaches sandwich recipes), Nemona, Director Clavell on the first day, Nemona's household.
- **Trainer**: Nemona, the starter that is weak to yours, 5.
- **Items**: Adventure Guide, Rotom Phone, TM049 on the player's own roof, Great Ball, Potion, Antidote; a rare one on a palm islet to the south (needs Swim).
- **Scene**: Clavell brings the three starters; see section 8.

### 3.2 Poco Path
- **Joins**: S Cabo Poco, N South Area One. Inlet Grotto runs underneath, from the beach to the hill top.
- **Shape** [ours]: 30x50 = 2 x 5. A headland. The lane goes N in two lazy bends with the sea cliff on the E side and a short slope to the beach. The **lighthouse** stands on the
  highest bump, NE, on its own ledge; the lab is inside it.
- **Look**: short green grass, yellow flowers, white rail along the cliff, white lighthouse with a locked door and dishes on top.
- **The lighthouse lab**: the Professor's old house and workshop; locked until the Path of Legends is done and NEMONA has been fought as a Champion. Inside: dusty desk, a screen, child's things of Arven's.
- **Trainers**: Arven, Skwovet 5, at the lighthouse. Much later Arven again: Greedent 58, Cloyster 59, Scovillain 60, Toedscruel 61, Garganacl 62, Mabosstiff 63.
- **Items**: Koraidon / Miraidon's ball (from Arven); TM032 (Nemona), TM103, TM113, TM081, TM096 (lighthouse roof), Nugget.
- **Wild**: Hoppip, Fletchling, Scatterbug, Lechonk, Tarountula, Pawmi.
- **Fakemon** (ours, rare): Chyinmunk, Pupsea.

### 3.3 Inlet Grotto (cave)
- **Joins**: beach at its south foot; top way out on Poco Path's hill.
- **Shape** [ours]: 40x40, two levels. A sea mouth with a pool; a big chamber with rock pillars; a climb by three ledges on the W wall; a narrow hole of daylight at the top (N).
- **Look**: blue-grey rock, light falling through holes in the roof.
- **Wild**: Diglett, Psyduck, Houndour, Pawniard, Yungoos, Gumshoos; Houndoom leads the pack in the story.
- **Fakemon** (ours, rare): Rebble, Privatyke (water).
- **Items**: TM100, TM151 (on a rock pillar, needs High jump), Dusk Ball, Ultra Ball, Revive.
- **Scene**: you fall to the beach, find the hurt ride, share your sandwich, are chased by a Houndoom pack, and are carried out through the roof.

### 3.4 South Province, Area One
- **Joins**: S Poco Path; N Mesagoza's causeway; NW a green land bridge to Area Two (2050,4050); W Area Four; E Area Five; NE Area Three over a river (a yellow-brown bridge 2775,3935). Los Platos in its middle.
- **Land**: a wide green valley. A creek with a small bridge; a waterfall; lakes with islets to the NW, N and NE and one in the E; in the SE, ruins with columns and Wo-Chien's shrine door;
  a river mouth SE; sea cliffs S.
  *From the map*: S of the causeway the road splits into a ring round two ponds (W arm 2290,4200; E arm 2490,4220) and closes again at Los Platos, then goes SE to the little bridge (2530,4490). The creek under it starts at 2380,4500 and
  reaches the sea at 2740,4620. A hill with a path stepped round it stands at 2810,4200 [likely Area Five's Spiral Mountain]. The lake with an island is at 3050,4380 and the shrine's ruins at 3080,4567.
- **Trainers** (13): Nemona (starter 8, Pawmi 9) at Mesagoza's foot; Zahira, Lechonk 5; Youngster Elian, Tarountula 5; Janitor Ruben, Gulpin 5; Courier Iker, Rookidee 6; Black Belt Alejandro, Rockruff 11,
  Lechonk 12, Makuhita 12; Hiker Lucia, Rolycoly 7; Hiker Paula, Slakoth 7; Students Axel, Squawkabilly 7; Carlota, Bounsweet 5; Pere, Azurill 4 and Houndour 5; Youngster Luka, Chewtle 5; Worker Alberto, Shinx 7.
- **League prize**: TM082.
- **Items**: TMs 032, 007, 076, 041, 087, 047, 031, 015, 129, 017, 016, 013, 065; HP Up on a ruin's pillar; Zinc; Luxury Ball; Rare Candy on the palm islet off Cabo Poco.
- **Wild, meadow**: Lechonk, Tarountula, Pawmi, Hoppip, Fletchling, Fidough, Yungoos, Skwovet, Bounsweet, Sunkern, Combee, Scatterbug, Flabebe, Shinx, Ralts, Igglybuff, Pichu, Happiny, Mankey, Squawkabilly, Starly, Rookidee, Skiddo, Mudbray,
  Rockruff, Litleo, Deerling, Rufflet, Stantler, Komala, Pachirisu, Applin, Maschiff, Shroodle, Toedscool, Hatenna, Oricorio.
- **Wild, water's edge**: Azurill, Marill, Wooper, Psyduck, Surskit, Masquerain, Buizel, Chewtle, Goomy, Tadbulb, Slowpoke, Flamigo, Magikarp, Arrokuda, Basculin, Dreepy.
- **Fakemon** (ours, rare): Sparruff, Cubbug, Floatoy (water).
- **Beach**: Wiglett, Wingull, Pincurchin, Crabrawler, Shellder, Nacli, Wattrel. **Ruins**: Bronzor, Drowzee, Gastly, Greavard, Tinkatink. **Cave holes**: Diglett, Gible, Makuhita, Sableye, Salandit, Houndour, Glimmet, Larvitar and Deino (S), Bagon (V).
  **Night**: Murkrow, Drifloon (S), Misdreavus (V). **Sea**: Finizen, Luvdisc, Qwilfish, Skrelp (S), Clauncher (V).
- **Split** [ours], four maps:
  1. **S1 Valley** 60x60 (4 x 6): Poco Path enters S; road winds N round a pond to Los Platos' south gate. The creek crosses from NW to SE; the little bridge is mid-map.
  2. **S1 Lakes** 60x50, east of the road: three ponds with islets, waterfall in the N cliff, bridge E to Area Five.
  3. **S1 Ruins** 50x40, SE corner: columns, sunken court with the green stake door, river mouth, beach.
  4. **S1 Stair Road** 50x40, north of Los Platos: road climbs three terraces to the foot of Mesagoza's stair; W exit to Areas Two and Four along a cliff-top track.

### 3.5 Los Platos (small town)
- **Joins**: road S (Valley) and N (Stair Road).
- **Shape** [ours]: 30x30 = 2 x 3. One street bent like a bow (2320-2480, 4310-4400) and a square, pond at the NW, CENTER at the E end. A duck pond with benches, a CENTER booth, five or six cream houses with tile roofs, plane trees, a small cafe with parasols, a lookout wall towards the Academy.
- **People**: villagers tell of the crater and of Team Star; Nemona shows how to craft a TM and gives bits for it. No gym. Items: TM085.

### 3.6 Mesagoza (the capital)
- **Joins**: S a causeway over water (3970-4100 south) to Area One, with the grand stair inside the city; W gate and long stone bridge to Area Two; E gate and bridge to Area Three; NW, past the west CENTER, a cave to the League; N the Academy, against the crater wall.
- **Shape** [ours]: three maps. **Mesagoza Lower** 80x50 (5.3 x 5): half-round square with a sunken **battle court** marked with a big BALL, streets fanning W and E to the gates, shops round the square, CENTERs E and W. **Mesagoza Upper** 50x50: the very long white stair
  (players joke about its length) with landings and side terraces, park in the SW. **Academy front** 40x30.
- **Real plan, from the map**: a half-round lower city, flat side N, 2190-2650 east and 3680-3970 south, with water W, S and E like a moat. One broad avenue runs N-S (2390 east) between long blue-roofed blocks. W quarter: red-brown roofs, the W CENTER, a blue court (2325,3860). E quarter:
  a round plaza (2560,3830), a park pond (2510,3910), the E CENTER. Bridges W (2070-2200) and E (2630-2760) lie on one line, 3838 south. The Academy is a great round disc N of the city against the rim, with a garden loop and small pond E of it. Arms of the lake run NW to the League's foot and NE.
- **Look**: honey stone, orange roofs, orange banners (S) or purple (V), tiled mosaics, orange trees in tubs, fountain, a great glass-topped tower: the Academy's upper half is shaped like a BALL.
- **Shops**: MART in both CENTERs, Delibird Presents, Chansey Supply, Artisan Bakery, Deli Cioso, Sure Cans, Picnic Knacks, clothes and hair shops, and food places (a sandwich bar whose counter teaches the Herba Mystica recipes, a kebab stall, grill, crepes, a cafe).
- **People**: a man in the west who measures POKeMON and gives marks for the largest and smallest; a woman on the south stairs with phone cases; pupils everywhere.
- **Fights**: two Team Star grunts on the stairs (Shroodle 8; Yungoos 9) bothering a girl with a cat-ear bag (Penny). Later Champion Nemona on the central court (Lycanroc, Goodra, Dudunsparce, Orthworm, Pawmot 65, her starter 66) and Director Clavell at the Academy door
  (Oranguru, Abomasnow, Polteageist 60; two of Houndoom, Amoonguss, Gyarados 60; the third starter 61).
- **Items**: Tera Orb (from Nemona, after the grunts), TMs 169 (Penny, at the end), 128, 019, 010, 072, 081; Soothe Bell, Bottle Cap, Nugget, Rare Candy, Zinc.

**The Academy** (Naranja S / Uva V), inside. In the source you move between its rooms by a menu, so the floor plan is [ours]: ground floor hall with the shops, two upper floors, a yard behind.
| Room | What is there |
|---|---|
| Entrance hall | a round library two storeys tall, front desk (sign up for lessons), the Scarlet / Violet Book in a case, computers |
| Classrooms | 1-A is yours |
| Staff room | teachers between lessons |
| Director's office | Clavell; the Professor's first call by screen; Master Ball after the story |
| Cafeteria | meals; Arven tells of the Titans |
| Home economics room | Saguaro; needs cooking talk, a Herba Mystica gives a cup |
| Nurse's office | Miriam |
| Biology lab | Jacq |
| Art room | Hassel |
| School store | BALLs, healing |
| Dormitory | your room: bed, wardrobe, desk; Penny's room full of screens |
| Schoolyard | sports ground with a battle court, vegetable beds; Penny's last fight |

Teachers: Jacq (biology, keeps the POKeDEX app), Raifort (history, the shrines), Tyme (maths, was a Gym Leader once), Salvatore (languages), Hassel (art, one of the Elite Four), Saguaro (home economics), Dendra (battle), Miriam (nurse), Clavell (director). Each has lessons
with a middle and a final exam (prizes Exp. Candy) and a small friendship story. **For us**: six quiz lessons of three questions each make a good school [ours].

### 3.7 POKeMON League
- **Joins**: cave from west Mesagoza; nothing else.
- **Shape** [ours]: 40x40 outside: a green shelf NW of the city that runs SE above the lake, CENTER on its SE side; the League itself is a white disc with eight spokes at the shelf's N end, a straight avenue between low hedges to one big white-and-glass building; a cave map 20x20. Inside: hall 15x10, interview room 11x9 (one chair, long desk), battle room 21x15 (used by all four, each comes in by turns), roof 21x21 under the sky.
- **Trainers outside**: Student Jaxon, Meowth 14; Cabbie Paco, Krookodile, Bronzong, Ceruledge 56. TM132 behind the building. Gimmighoul on the roofs.
- See section 6 for the League itself.

### 3.8 South Province, Area Two
- **Joins**: E Mesagoza's bridge; W West Area One, by a hairpin road and a bridge (985,3415); N West Area One across a river, and the cliff under the League; S Area Four over a river; SE Area One by a land bridge (2050,4050). Cortondo lies inside its W half.
- **Land**: rolling farmland in strips, the **Grand Olive Orchard** on terraces, a river under the great bridge, two waterfalls, ruins, one watch tower, two CENTERs (one by the bridge).
  *From the map*: an olive-brown hill, 1200-2050 east and 3400-4050 south, with a river on its N, W and S sides. The road goes E from Cortondo to 1800,3800, past the CENTER (1844,3935) to the bridge; a second loop runs S by 1750,4040. Ruins 1770,3590. Tan crop fields W, S and mostly E of the town.
- **Trainers** (13): Backpacker Alex, Growlithe, Sableye 12; Office Workers David, Phanpy 9; Sergio, Wooper 8; Cook Angelines, Combee, Smoliv 11; Courier Angel, Psyduck, Maschiff, Mudbray 14; Poke Maniac Simon, Gible 12; Students Noa, Scatterbug, Drifloon 8; Alessandro, Shroomish 10; Raul, Maschiff 11;
  Manuel, Spewpa 9; Carlos, Tadbulb 11; Youngsters Roi, Kricketot 8; Aday, Scatterbug 8; Waitress Alba, Pichu 9.
- **League prize**: TM027 (5 trainers; the official stands in Cortondo).
- **Items**: TMs 003, 004, 005, 007, 012, 013, 018, 019, 040, 041, 042, 045, 064 (twice), 072 (tower), 106, 116, 137.
- **Wild**: Smoliv, Combee, Vespiquen, Hoppip, Sunkern, Tarountula, Nymble, Fidough, Lechonk, Pawmi, Skwovet, Fletchling, Starly, Kricketot, Meowth, Pikachu, Pichu, Jigglypuff, Igglybuff, Eevee, Mareep, Phanpy, Skiddo, Mudbray, Bounsweet, Applin, Hatenna, Happiny, Riolu, Bonsly, Pachirisu, Deerling, Drowzee, Bronzor,
  Tinkatink, Diglett, Shroodle, Maschiff; water: Psyduck, Marill, Wooper, Surskit, Barboach, Buizel, Chewtle, Tadbulb; night: Murkrow, Misdreavus, Drifloon.
- **Fakemon** (ours, rare): Kitling, Birbie, Berryum.
- **Split** [ours]: 1. **S2 Bridge** 60x40 (river gorge W-E under a stone bridge, CENTER, watch tower). 2. **S2 Orchard** 60x60 (diagonal rows of grey-green olive trees on four low terraces, stone field walls, a press shed, sign of the Sight). 3. **S2 South bank** 50x40 (falls, ruins, bridge to Area Four).

### 3.9 Cortondo (gym 1, Bug)
- **Joins**: Area Two all round; its W road goes on to West Area One.
- **Shape** [ours]: 50x40 = 3.3 x 4. Hill town in two terraces. Lower: market street and CENTER. Upper: gym, bakery, view over the olives. In the source it lies along one slanting W-E main street (1340-1500, 3760-3900) with a CENTER at each end, the gym on the S side and a red-brown hall N; the Olive Roll field is a fenced sand ground N of the town (1380,3680), reached by the W gate.
- **Look**: white and ochre houses, green shutters, olive barrels, a mill, yellow parasols.
- **Shops**: MART, Artisan Bakery, Deli, and **Patisserie Soapberry**, Katy's own cake shop.
- **Gym test**: push a giant olive (a ball taller than you) down a walled run, past pupils' gates and rails, into a goal basket in the middle of its N wall. Fast times give olive oil, apples or a table-cloth. *Tile version* [ours]: a boulder that rolls until it hits something, one screen wide, four screens long.
- **Gym trainers**: Esmeralda, Kricketune 13; Antonio, Venonat 13. **Katy**: Nymble 14, Tarountula 14, Teddiursa 15 (Tera Bug). Prize: badge, TM021 Pounce. Rematch: Lokix, Forretress, Spidops, Heracross 65, Ursaring 66.
- Items: Big Root, TM037.

### 3.10 South Province, Area Three
- **Joins**: W Mesagoza's east bridge; E Artazon; N the crater wall and East Area One; S a river, beyond it Areas One (yellow-brown bridge 2775,3935; green strip 2990,4020) and Five.
- **Land**: stony green steps. A raised block of land shaped like a C facing left; red-brown cliffs full of holes (Klawf's); ruins N and NW; a watch tower; raised shelves on the W coast of the river.
  *From the map*: red-brown steps, 2700-3620 east and 3480-4000 south. The road leaves the bridge (2760,3840), climbs NE past the CENTER (2999,3761) and runs E at 3620-3650 south to Artazon's W gate. Pond 3205,3930. The SE part is a bare high plateau (3360-3720, 3940-4250) with one ruin (3520,4030), directly S of Artazon.
- **Trainers** (19): Artist Laura, Vivillon 12 (partner); Irene, Fidough 14; Backpacker Samuel, Starly 11; Office Workers Severino, Jigglypuff, Skiddo 17; Adrian, Litleo 15; Poke Maniac Arnau, Larvitar 12; Model Andrea, Flabebe 12; Musicians Noelia, Toxel 13; Alicia, Igglybuff 11; Students Rayan, Diglett, Luxio 15;
  Martina, Arrokuda 11; Nora, Luvdisc 14; Amaia, Happiny 13; Benjamin, Sunkern, Bonsly 12; Cristina, Gastly, Murkrow 13; Clara, Hoppip, Salandit, Barboach 17; Miguel, Crabrawler 12; Arven with Shellder 16 (helps against Klawf); Glitterati O'Nare, Arboliva 65, Persian 69 (Nugget x15).
- **League prize**: Shell Bell (6). **Titan**: Klawf, section 5.
- **Items**: TMs 080, 024, 030, 006, 101, 074, 136, 055, 043, 017, 121, 004, 005, 130, 031, 056, 128, 011, 014, 093, 166, 110, 157; Moon Stone.
- **Wild**: Klawf, Nacli, Rockruff-type cliff dwellers; Growlithe, Shinx, Luxio, Litleo, Rufflet, Fletchinder, Rookidee, Skiddo, Lechonk, Pawmi, Nymble, Yungoos, Slakoth, Vigoroth, Shroomish, Makuhita, Gulpin, Spoink, Swablu, Zangoose, Seviper, Bagon, Axew, Charcadet, Tinkatink, Bronzor, Drowzee, Stunky, Stantler, Dunsparce, Skiploom,
  Pachirisu, Happiny, Deerling, Toedscool; water: Magikarp, Basculin, Goomy, Tadbulb; night: Gastly, Murkrow, Misdreavus, Drifloon. Standing Tera: Jigglypuff, Dunsparce.
- **Fakemon** (ours, rare): Barewl, Cragoat.
- **Split** [ours]: 1. **S3 Bridge meadows** 60x40. 2. **S3 Stony Cliffs** 60x60: a maze of three ledge levels with ladders of rock steps, cave mouth in the middle of the C where Klawf goes to eat. 3. **S3 Artazon road** 40x40. 4. **S3 Plateau** 40x40: bare high ground S of Artazon with one ruin and a drop to the sea. The river on the S edge parts it from Area Five.

### 3.11 Artazon (gym 2, Grass)
- **Joins**: W Area Three; N and E East Area One (the Fire fort is just NW, 3480-3700, 3360-3630); S Area Three's bare plateau and then the sea.
- **Shape** [ours, after the map]: 60x50 = 4 x 5. A flat shelf with a **round plaza** in the middle (3728,3720) and a tall shell-shaped sculpture on it; W and E wings of terraced flower beds, a CENTER at each end; the **round hedge maze on the N side** (3730,3630) with a curved brown track E of it; a kidney-shaped pool SW (3690,3800); the **gym S** (3728,3786);
  the Sunflora lawn, a fenced pen, SE (3790,3800). Windmills and striped flower fields N. The Cyclizar playground is by the pool.
- **Look**: white walls painted with flowers, Sunflora sculptures, beds in red, yellow and violet, odd modern statues. Brassius' own big works stand about; one shows surrender.
- **Shops**: MART, Bakery, Deli, Sure Cans.
- **Gym test**: Sunflora have run off; find 10 around town (Leaf Stone for 10, Sun Stone for 20 of them) and lead them back to the pen. *Tile version* [ours]: hidden people-sprites behind trees, among sunflowers, on roofs; they follow you.
- **Brassius**: Petilil 16, Smoliv 16, Sudowoodo 17 (Tera Grass). Prize: badge, TM020 Trailblaze. Rematch: Lilligant, Breloom, Tsareena, Arboliva 65, Sudowoodo 66.
- Items: Ether x3 (Nemona), TM043, TM026 (in the maze), TM098, Quick Claw. Nemona's third fight is here: with one order inside the region, Iono's is always the third gym (section 7).

### 3.12 South Province, Area Four
- **Joins**: N Area Two over a river; NW cave to West Area One; E Area One; W a river that falls from Area Six's lake, and the foot of Alfornada Cavern beyond it; S beach.
- **Land**: a mountain in the E, a group of small lakes in the S, a waterfall in the W and a river NW, beach S, watch tower. (No CENTER is drawn here: the nearest is Area Two's, 1844,3935.)
  *From the map*: 1480-2250 east, 4050-4650 south. Many small lakes S (1560-1900, 4450-4600), a bigger one (1740,4260), rocky mountain with a ruin E (2000-2160, 4250-4500), sandy beach SW (1650,4590).
- **Trainers** (12): Backpacker Jaime, Oricorio, Staravia 23, Slowking 25; Black Belts Iago, Falinks 19; Armando, Croagunk 17; Poke Maniac Matias, Axew 20; Hiker Carla, Numel 20; Students Patricia, Skwovet 18; Pascal, Cacnea 15; Isona, Petilil, Skiploom 18; Marc, Greavard 20; Youngster Julen, Tadbulb, Eevee 23.
- **League prize**: Rocky Helmet (5). **Items**: TMs 122, 036, 089, 007, 138, 010, 112, 162, 078, 139, 033, 024 (tower), 042, 164; Water Stone; Everstone hidden.
- **Wild**: Flaaffy, Lilligant, Petilil, Chansey, Grumpig, Riolu, Arcanine, Persian, Houndoom, Rufflet, Primeape, Toxel, Hawlucha, Salazzle, Scyther, Pineco, Phanpy, Meditite, Swablu, Starly, Combee, Pachirisu, Drifloon, Bronzor, Deerling, Fletchinder, Floette, Skiddo, Rockruff, Hatenna, Lechonk, Pawmo, Nacli, Charcadet, Maschiff, Toedscool, Flittle; water: Barboach,
  Buizel, Basculin, Goomy, Chewtle, Dreepy, Tadbulb, Flamigo.
- **Fakemon** (ours, rare): Kangaloop, Bubbalo (water).
- **Split** [ours]: 1. **S4 Lakes** 60x50 (stepping-stone lakes linked by short falls). 2. **S4 Beach and cavern foot** 60x40.

### 3.13 South Province, Area Five
- **Joins**: N Area Three, across a river; W Area One; S and E sea. It touches neither Artazon nor East Area One. Its CENTER is at 3430,4466, by the Secluded Beach.
- **Land**: the wild corner. A canyon with a river and lake; **Spiral Mountain**, a hill with a path winding round it to the top; a long mountain wall; SW a swamp and three ponds and a lake with an island; ruins; a south piece reached by a bridge; a beach ramp; the **Secluded Beach**, signposted, white sand shut in by cliffs.
  *From the map*: the swamp (3230-3480, 4280-4460) is dark brown-violet with pools. The Secluded Beach is the E point (3430-3610, 4310-4520). A hill stepped in a spiral stands well W, at 2810,4200 [likely Spiral Mountain, on the border with Area One].
- **Trainers** (17): Janitor Ricard, Grimer 17; Black Belts Antoni, Mankey 18; Roman, Charcadet, Heracross 21; Poke Maniacs Federico, Deino 18; Iban, Bagon 19; Model Ainhoa, Snom 19; Hikers Marina, Toedscool 17; Nerea, Sudowoodo 23, Sneasel 24, Lycanroc 25; Students Elia, Ralts 18; Alain, Barboach 17; Vega, Flamigo 21; Lorena, Hatenna 17;
  Adriana, Shellder, Nacli 21; Rodrigo, Drowzee, Girafarig 20; Waitress Sofia, Indeedee, Gulpin 23, Azumarill 24; Worker Marius, Voltorb, Magnemite 17.
- **League prize**: Eviolite (7). **Items**: TMs 051, 129, 001, 085, 073 (tower), 104, 003, 032, 141 (ruins), 006, 116, 009, 050, 011 (lake island), 035, 040.
- **Wild**: Slowpoke, Eevee, Skiploom, Stantler, Larvitar, Shroomish, Makuhita, Zangoose, Seviper, Barboach, Staraptor, Luxio, Shellos, Croagunk, Axew, Pawniard, Talonflame, Scatterbug, Litleo, Goomy, Crabrawler, Mudbray, Sandygast, Chewtle, Arrokuda, Naclstack, Klawf, Wiglett, Clodsire. Standing Tera: Shinx 14, Flareon 50, Houndstone 40, Flamigo 40.
- **Fakemon** (ours, rare): Finjoy (water), Talkoo.
- **Split** [ours]: 1. **S5 Canyon** 60x50. 2. **S5 Swamp** 50x50 (brown water, reeds, plank walks). 3. **S5 Spiral Mountain** 50x50 (one path of three turns, tower or view at the top). 4. **Secluded Beach** 30x25, reached by a cave or Swim.

### 3.14 South Province, Area Six
- **Joins**: only by Alfornada Cavern (N mouth from the end of West Area One's road, about 930,4040; low E mouth by the river that parts it from Area Four) or, with Climb, up the cliffs.
- **Land**: a high plateau of heath and white rock round Alfornada. The **Leaking Tower** leans out of a lake under a big waterfall; ruins E of town; a coast path W with a cave and tall islets; sea cliffs all along S.
  *From the map*: 550-1480 east, 3950-4680 south, a high brown plateau with green shelves. Lake 1180,4290 with a fall; its river runs E, then S to the sea at 1480,4500. A sandy ravine (1240, 4350-4560) on the E side fits the cavern's low mouth. Rock arches and a strip of sand on the NW coast (550-800, 3820-4330). Roads leave Alfornada W to the cliff and E to ruins (1080,4440).
- **Trainers** (10): Backpackers Pau, Gogoat 38; Aitor, Luxray 40; Courier Izan, Revavroom 39; Black Belt Jacobo, Passimian 36, Primeape 38; Hiker Rocio, Brambleghast 41; Students Andres, Sawsbuck, Golduck, Pyroar 41; Paul, Eiscue 42; Alan, Veluza, Beartic 38; Worker Eric, Raichu, Luxray 43, Eelektross 44.
- **Items**: TMs 166 (tower), 033, 117, 152, 034, 133, 127, 148, 160, 110; Shiny Stone.
- **Wild**: Golduck, Hypno, Chansey, Scyther, Vaporeon, Flareon, Sylveon, Dratini, Sunflora, Misdreavus, Donphan, Medicham, Altaria, Whiscash, Vespiquen, Honchkrow, Bronzong, Lilligant, Gothorita, Gothitelle, Rufflet, Gogoat, Klefki, Mudsdale, Greedent, Drednaw, Sinistea, Hattrem, Dreepy, Lokix, Pawmo, Bellibolt, Scovillain, Espathra, Tinkatuff, Bombirdier, Clodsire. Standing Tera: Dragonair 54, Hawlucha 41.
- **Fakemon** (ours, rare): Geomoss, Skowl.
- **Split** [ours]: 1. **S6 Tower lake** 50x50. 2. **S6 Coast** 50x40.

### 3.15 Alfornada Cavern
- **Joins**: foot in the E near the sea (toward Area Four), a way in from the N (the cliff where West Area One's road ends), top on the plateau (Area Six).
- **Shape** [ours]: three floors, 50x50, 50x40, 40x30. Bottom: an underground river and its lowest cave; middle: a huge ramp round a pit; top: crystal-lit gallery out to the heath.
- **Trainers** (9): Courier Joel, Mudsdale 39; Dragon Tamer Tamara, Shelgon, Sliggoo, Haxorus 40; Hiker Daniela, Hippowdon, Lycanroc 44; Students Eloisa, Hattrem, Gardevoir 40; Yolanda, Krokorok, Lurantis 39; Alexis, Rabsca 39; Youngster Adan, Venomoth, Forretress 39; Scientist Domingo, Electrode 39; Backpacker Aitor, Luxray 40.
- **Items**: TMs 152, 007, 157, 036, 158.
- **Wild**: Diglett, Dugtrio, Ampharos, Larvitar, Pupitar, Hariyama, Sableye, Medicham, Banette, Bagon, Shelgon, Drifblim, Mismagius, Gible, Gabite, Gallade, Deino, Lycanroc, Mudbray, Salazzle, Toxtricity, Lokix, Naclstack, Glimmet. Standing Tera: Houndoom 42, Umbreon 50.
- **Fakemon** (ours, rare): Tactite, Swabone.

### 3.16 Alfornada (gym 6, Psychic)
- **Shape** [ours]: 50x50 = 3.3 x 5. Coral-red roofs, seen from above, on houses stacked on a steep hill, stairs between them, blue doors and pots, a pool, a pottery furnace and a warehouse, a children's park in the E, one tall pillar beside the battle court at the top. In the source: 760-940 east, 4390-4490 south; CENTER at the W end, gym NE, a big round coral terrace N (865,4370).
- **Shops**: MART, Bakery. **People**: potters; Dendra, who runs the test; Tulip, Leader and famous make-up artist (also the head of a cosmetics firm).
- **Gym test**: "Emotional Spectrum Practice": a crowd-exercise where you strike the pose for the feeling called out (happy, angry, sad, surprised...), three rounds, a trainer after each. *Tile version* [ours]: a rhythm of four arrow keys.
- **Gym trainers**: Emily, Gothorita, Kirlia 43; Rafael, Grumpig, Indeedee, Medicham 43. **Tulip**: Farigiraf, Gardevoir, Espathra 44, Florges 45 (Tera Psychic). Prize: badge, TM120 Psychic. Rematch adds Gallade: 65s, Florges 66.
- **League prize**: TM165 (7). Items: TMs 098, 092, 103, 064, 158; Light Clay; berries from the exercise.

---

## 4. The other provinces

### 4.1 West Province, Area One
- **Joins**: E and SE Area Two and Cortondo, across a river; E the crater rim; S cliffs to Area Six and the N mouth of Alfornada Cavern; SE cave to South Area Four; N Asado Desert; NE Cascarrafa; W sea.
- **Land**: dry gold grass and red dust. **Windmills** in a row on a river; a very big mountain in the W with a lake and an island on its top (Bombirdier's); a second mountain in the SE; a horseshoe canyon with a waterfall in the NE; ruins of a watch tower; SW a beach and a big tunnel; a shrine reached by a tunnel (W); two CENTERs; the Dark crew's base NE of the river bridge.
  *From the map*: the main road leaves Cascarrafa's SW gate, by 1200,2840 to the CENTER (1032,3036), 960,3170, 700,3400, 760,3590, and ends at a cliff (930,4040) over Area Six. Bombirdier's mountain fills 450-650 east, 3000-3450 south: crater lake with an islet (570,3230), a sandy slide on its S side, a river out of it SE to a bridge and the
  windmills (690,3390), then E to 950,3340. The Dark fort is a great ring of grass (1350-1700, 2860-3060) S of Cascarrafa with gate huts NW, N and S. Ruined tower 1230,3050.
- **Trainers** (26): Arven, Nacli 19 (helps); Backpackers Asier, Foongus 14; Mateo, Eevee 15; Kevin, Girafarig 17; Couriers Ahmed, Wingull 18; Adam, Cufant 16; Dragon Tamer Alejandra, Dreepy 16; Black Belts Esteban, Riolu 14; Jon, Meditite 15; Model Candina, Oinkologne, Luxio 20; Musician Mireia, Meowth 15; Scientists Felipe, Gulpin, Magnemite 17; Nicolas, Ditto 17;
  Students Leo, Pincurchin 17; Maya, Fomantis 14; Maren, Pikachu, Misdreavus 17; Yasmin, Teddiursa, Tinkatink 16; Neizan, Venonat 14; Elena, Mareep 14; Nuria, Dunsparce 16; Alfredo, Magikarp, Arrokuda 16; Isabel, Sinistea 15; Enrique, Pineco, Nymble 15; Aroa, Shuppet 14; Yeray, Fletchling 14; Youngsters Tristan, Salandit 17; Hernan, Stunky 15; Cabbie Oriol, Corvisquire, Squawkabilly 20.
- **League prize**: Clear Amulet (9). **Titan**: Bombirdier.
- **Items**: TMs 113 (on a windmill), 056, 055, 125, 063, 100, 081, 010, 028, 109, 039, 158, 061, 040, 130, 088, 031, 001, 097, 029, 138, 023, 121, 060, 005, 095, 052, 014, 016, 161, 099, 035, 018, 006, 044, 008, 135, 002, 047, 090, 030, 137, 049, 004, 119, 072; Dusk, Thunder and Sun Stones.
- **Wild**: Mankey, Primeape, Voltorb, Phanpy, Larvitar, Makuhita, Sableye, Numel, Swablu, Combee, Bronzor, Happiny, Gible, Petilil, Flabebe, Skiddo, Yungoos, Rockruff, Mudbray, Salandit, Falinks, Nymble, Pawmi, Squawkabilly, Nacli, Charcadet, Capsakid, Flittle, Tinkatink, Bombirdier, Cyclizar; water and shore: Psyduck, Marill, Buizel, Basculin, Crabrawler, Chewtle, Arrokuda, Wattrel, Wiglett;
  night: Gastly, Haunter, Hypno, Misdreavus, Drifloon. Standing Tera: Torkoal 28, Altaria 50, Lokix 25, Buizel 21, Jolteon 50, Axew 36, Tinkatuff 36, Rockruff 25, Tsareena.
- **Fakemon** (ours, rare): Modrille, Volchik.
- **Split** [ours]: 1. **W1 Windmill river** 60x50. 2. **W1 Segin camp** 50x40 (the base in it). 3. **W1 Open Sky Mountain** 60x60: a switchback path while the Titan rolls boulders down at you; crater lake on top. 4. **W1 Horseshoe canyon** 50x40. 5. **W1 South coast** 60x40 (beach, tunnel, shrine).

### 4.2 Asado Desert
- **Joins**: S Area One; N Area Two; E Cascarrafa; W sea.
- **Land**: a basin of pale sand shut in by cliffs N, S and W. Huge red rock islands: NW, SW, SE, E, one at the very south, a pillar in the middle. A canyon in the E, half-buried ruins N, a watch tower, one CENTER at the edge. Cars' bones and cacti [unsure of cars; cacti yes]. Sand blows.
  *From the map*: 380-1450 east, 2330-2950 south. Red islands at 980,2420; 1240,2400; 1200,2640; 790,2690; 520,2770; 920,2770. N ruins 1130,2360. Its sea side is a cliff, not a beach.
- **Trainers** (12): Arven, Scovillain 44 (helps); Black Belts Fabio, Hawlucha 21; Elias, Breloom 26, Heracross 27; Poke Maniac Gregorio, Dratini 22; Musician Claudia, Deerling, Wigglytuff 22; Scientist Renardo, Grimer 23; Students Raquel, Shellos, Seviper, Naclstack 26; Luis, Basculin, Pawniard 20; Belen, Capsakid, Oricorio 24; Ismael, Clauncher 23; Youngster Beltran, Buizel 20.
- **League prize**: TM149 (5). **Titan**: Great Tusk (S) or Iron Treads (V).
- **Items**: TMs 050, 042, 087, 133, 024, 090, 066, 058, 118, 132, 013, 056, 051, 075, 030, 017, 064.
- **Wild**: Cacnea, Cacturne, Hippopotas, Hippowdon, Sandile, Silicobra, Sandaconda, Larvesta, Bramblin, Rellor, Capsakid, Orthworm, Stonjourner, Diglett, Dunsparce, Phanpy, Donphan, Larvitar, Makuhita, Rufflet, Skiddo, Yungoos, Lokix, Nacli, Charcadet, Flittle, Espathra, Tinkatink. Standing Tera: Sandygast 30, Cyclizar 45.
- **Fakemon** (ours, rare): Saharascal, Sheebit, Dorsoil.
- **Split** [ours]: 1. **Asado West** 60x60 (open sand; the Titan runs in circles here and must be bumped). 2. **Asado East** 60x50 (rock lanes, ruins, canyon to Cascarrafa).

### 4.3 Cascarrafa (gym 4, Water)
- **Joins**: W the desert; S Area One; N Area Three. **Shape** [ours]: 70x50, three ring terraces with lifts and bridges; at the top a great fountain that spills down channels to a round pool below. Blue and white tiles, date palms, sails for shade.
- **Real plan, from the map**: a tilted square city (1370-1600, 2490-2740) with canals round and through it. Round basin plaza NW of the middle (1465,2590), big square 1500,2650, CENTERs N and SW, gym at the SE end up a water-lift between two wheels. The river comes in from the N and leaves SE (1540,2740) toward the crater's foot.
- **Shops**: every chain (Delibird, Chansey, Bakery, Deli, Sure Cans, Picnic Knacks), a MART, a barber and three clothes shops. Muscle Band by the fountain. A woman with a Marill gives a ribbon to best friends.
- **Gym test**: the Leader, Kofu, has gone to market and left his wallet. Carry it to **Porto Marinada**, beat Hugo (Floatzel, Clauncher 28), and win him his seaweed at the auction with the 50,000 he gives you. Then he fights you back at the gym. *Our road there*: north by West Area Three and West Area Two, for the desert is shut until LARRY.
- **Kofu**, a chef: Veluza 29, Wugtrio 29, Crabominable 30 (Tera Water). Prize: badge, TM022 Chilling Water. Rematch adds Pelipper, Clawitzer: 65s, Crabominable 66.
- Items: TMs 070, 053, 054, 011; Water Stone.

### 4.4 West Province, Area Two
- **Joins**: S the desert; SW Porto Marinada; E river bridge to Area Three (1470,2180); N bridge to Casseroya's south shore (1170,2080); W sea.
- **Land**: windy green cliffs over the west sea; lighthouse; NW beach with a waterfall; a cave whose roof has fallen in, with pillars (this fits the Colonnade Hollow) and a rare Garchomp (Tera 65); a small cave by the desert.
  *From the map*: 540-1470 east, 2080-2350 south, under a long W-E river. The **Colonnade Hollow is in the high ringed mesa** (1000-1420, 2150-2350), just N of the desert's E half: the first of Ting-Lu's stakes stands there (1210,2232). A round sandy bay NW (540-720, 2100-2330). The lighthouse is the round white one at Porto Marinada's N end (437,2350).
- **Trainers** (9): Courier Joaquin, Rufflet 23; Dragon Tamer Virginia, Gabite 24; Poke Maniac Mikel, Charcadet, Spiritomb 29; Hiker Fatima, Girafarig 24; Scientist Juan, Flaaffy 24; Students Yassin, Sandygast, Masquerain 23; Aurora, Cetoddle 23; Abril, Seviper 24; Waitress Aina, Kirlia 23.
- **League prize**: Focus Sash (4; official at Porto Marinada). **Items**: TM163 and Moon Stone (lighthouse), TMs 080, 033, 126, 137, 041, 118, 116, 056, 059, 085, 097.
- **Wild**: Paldean Tauros (fire kind S, water kind V), Ditto, Slowpoke, Slowbro, Chansey, Flaaffy, Azumarill, Murkrow, Girafarig, Donphan, Hariyama, Tropius, Bagon, Floatzel, Stunky, Gabite, Croagunk, Rotom, Noibat, Crabrawler, Salandit, Sandygast, Palossand, Falinks, Pincurchin, Dreepy, Tandemaus, Maschiff, Wugtrio, Finizen, Cyclizar, Glimmet, Flamigo, Psyduck.
- **Fakemon** (ours, rare): Solotl, Fawnifer.
- **Split** [ours]: 1. **W2 Cliffs** 60x50. 2. **W2 Colonnade Hollow** cave 40x40 open to the sky. 3. **W2 Round bay** 40x40, S end at the lighthouse of Porto Marinada.

### 4.5 Porto Marinada (market port)
- **Shape** [ours]: 40x40. A quay, fish stalls under striped awnings, a long auction shed, a warehouse, cranes, a few tall houses, boats. The CENTER is above, up the road E. In the source: a walled harbour (400-560, 2310-2580), the white lighthouse at its N end, orange-roofed blocks on a grid of canals, the large auction hall in the middle (475,2440), quay W, basin S.
- **The auction**: every day; bid on goods (balls, evolution items, food, treats), and if you own certain legendaries, special lots. Shops: Deli, Bakery, Sure Cans.
- Items: Assault Vest, Chipped Pot.

### 4.6 West Province, Area Three
- **Joins**: W bridge to Area Two; N a river and Casseroya's south shore (bridge 1620,1985); NE Glaseado; E Dalizapa; SE the crater rim and the Zero Gate; S Cascarrafa. Medali in the middle.
- **Land**: grey-green moor. A river along the N, ruins W, stepped rock shelves NE, a wedge of land E, a pond SW.
- **Trainers** (13): Office Worker Daniel, Sneasel, Zangoose 32; Janitor Tomas, Swalot 29; Courier Alfonso, Altaria, Gogoat, Drednaw 35; Model Salma, Zorua, Drifblim 29; Hiker Estela, Whiscash 31; Musician Sheila, Pawmo 30; Scientist Isaac, Magneton 30; Students Coral, Dedenne 29; Emilio, Tauros 29; Vidal, Toxicroak, Clawitzer 37; Waiter Ander, Bergmite 30; Waitress Elsa, Persian 29; Backpacker Nil, Leafeon, Farigiraf 38.
- **League prize**: Amulet Coin (5; official in Medali). **Items**: TMs 072, 011, 111, 096, 009, 066, 135, 052, 131, 022, 105, 012, 004; Dawn Stone (ruins).
- **Wild**: Jigglypuff, Meowth, Voltorb, Electrode, Ditto, Eevee, Espeon, Sudowoodo, Jumpluff, Girafarig, Pineco, Ursaring, Shroomish, Breloom, Vigoroth, Tropius, Zorua, Foongus, Dedenne, Sliggoo, Steenee, Komala, Mimikyu, Applin, Tandemaus, Mabosstiff, Bombirdier, Cyclizar, Greavard, Cetoddle. Standing Tera: Breloom 30, Rockruff 25, Altaria.
- **Fakemon** (ours, rare): Monohm, Dialith.
- **Split** [ours]: 1. **W3 River moor** 60x50. 2. **W3 Terraces** 50x50, with the locked lift tower that leads to the Zero Gate.

### 4.7 Medali (gym 5, Normal)
- **Shape** [ours]: 60x40. A busy plain town on a plateau, in the source a tilted rectangle (1890-2090, 2210-2380) with one long straight avenue along the NW side, a tan court and a park in the W half, a CENTER near each end; roads W, NE (to the river and Glaseado), E (to Dalizapa) and a switchback S to the Zero Gate, a grid of tall brick and plaster houses, awnings, lamps, food smells; the **Treasure Eatery** (a Japanese-style grill) in the middle with the gym's court under its floor, a CENTER, the gym hall.
- **Gym test**: the Eatery has a secret dish. Gather four hints about it from diners, a sign, an ice-cream seller and by beating three trainers: Santiago, Dunsparce 34; Gisela, Ursaring 34; Adara, Gumshoos, Greedent 34. Order it right (dish, amount, how it is cooked, what goes on it) and the room turns into a court.
- **Larry**, a tired office man: Komala 35, Dudunsparce 35, Staraptor 36 (Tera Normal). Prize: badge, TM025 Facade. Rematch adds Oinkologne, Braviary: 65s, Staraptor 66.
- The Eatery also changes a POKeMON's Tera type for 50 shards. Lucky Egg (Jacq), Leftovers, TM109. Shops: MART, Deli, Sure Cans.

### 4.8 Casseroya Lake
- **Joins**: S West Areas Two and Three (bridges 1170,2080 and 1620,1985); N Socarrat Trail, from the W headlands by a bridge (735,1275) and by the green strip under the falls (SE); E the falls and Glaseado; W channels open to the sea.
- **Land**: the biggest water in Paldea, a sheet of blue with many islands, long low bridges, three watch towers, ruins NW and S, a cave NE, a beach SW, **Casseroya Falls** in a fan on the E wall. The Titan has an island of its own (a rock shaped like an egg-timer is our idea for its landmark [ours]).
  *From the map*: 700-1900 east, 1150-1900 south. Two big headland-islands W (500-790, 1180-1480; 500-750, 1510-1800). Islands: the largest 1200-1510, 1360-1540; 830-990, 1500; the Titan's pair 1660,1420 and 1640,1490; 1070,1285; 1340,1270; 1380,1680; 1370,1750; O'Nare's 770-910, 1885. The S road runs 1170,2080 - 1250,1980 - 1530,1940 - 1620,1985.
  Ruins 1690,1870. The falls (1910,1310) drop from an ice lake (1900-1980, 1040-1300); rope bridges and an islet at 1790-1910, 1280-1340.
- **Trainers** (15): Arven, Greedent 55 (helps); Dragon Tamer Leticia, Noibat, Haxorus 53 (partner); Model Yaiza, Cryogonal, Cloyster, Frosmoth 53; Hiker Luna, Garganacl 53; Students Dolores, Chansey; Jose, Spidops, Honchkrow; Aimar, Scizor, Slowking; Maria, Ursaring, Ampharos; Ricardo, Tsareena, Florges; Leandro, Mismagius (all 53); Vicente, Gengar, Barraskewda, Braviary 56;
  Cabbie Oscar, Copperajah 54; Office Worker Ivan, Floatzel 53; Cook Valentina, Arboliva 53; Waiter Jan, Raichu 53. O'Nare on the southwesternmost island (Pearl String x10).
- **League prize**: TM142 (7). **Titan**: Dondozo and Tatsugiri. **Shrine**: Ting-Lu's stakes are round this lake.
- **Items**: TMs 162, 168, 078, 164, 098, 141, 076, 002, 160, 058, 111, 041, 056, 134, 060, 087, 054, 088, 014, 122, 166, 077, 034, 099, 070; Life Orb (westmost island).
- **Wild**: water: Dondozo, Tatsugiri, Veluza, Golduck, Gyarados, Slowbro, Azumarill, Gastrodon, Dratini, Dragonair, Drednaw, Vaporeon, Bellibolt, Flamigo; shore and shelves: Venomoth, Chansey, Scyther, Forretress, Swalot, Altaria, Tropius, Staraptor, Skuntank, Bronzong, Toxicroak, Gogoat, Hawlucha, Sliggoo, Bergmite, Avalugg, Copperajah, Drakloak, Kilowattrel, Houndstone; night: Mismagius, Honchkrow, Spiritomb.
  Standing Tera: Tsareena, Gyarados, Slowbro, Vaporeon, Drednaw, Azumarill, Bellibolt, Dragonite 60.
- **Fakemon** (ours, rare): Aqualisk (water), Snaelstrom (water), Luminay.
- **Split** [ours]: 1. **Casseroya South shore** 70x40 (road, bridge, first tower). 2. **Casseroya Islands** 80x60 (SURF; islands each with one thing on them). 3. **Casseroya West headlands** 40x80, cut N and S at 40 (two big headland-islands with open channels to the sea, bridge N to Socarrat; beach, ruins). 4. **Casseroya Falls** 50x50.

### 4.9 Socarrat Trail
- **Joins**: E straight into Glaseado's snow (about 1410,950); SE a green strip to Casseroya Falls; SW a bridge to the lake's W headlands; N and W sea.
- A wooded upland N of the lake (750-1500, 720-1200), sea cliffs behind, wrapped round a bare massif (1000-1350, 900-1050) with a path that loops all the way about it; W of that a green lowland with spiral rocks (580,1130) and a ruin (620,1160), a short walk from the Gracia Stones. A shrine door, a river with a waterfall, ponds E and W, a path out NE. **Trainers**: Student Natalia, Dachsbun 54; Cook Irma, Breloom, Amoonguss, Toedscruel 56. **Items**: TMs 087, 011, 105, 028, 135, 071; Shiny Stone.
- **Wild**: Raichu, Jolteon, Leafeon, Sudowoodo, Forretress, Heracross, Slaking, Honchkrow, Spiritomb, Zoroark, Sawsbuck, Amoonguss, Hawlucha, Lurantis, Spidops, Grafaiai, Brambleghast, Toedscruel, Tinkatuff. Standing Tera: Tsareena.
- **Fakemon** (ours, rare): Nohface, Embirch.
- **Split** [ours]: one map 70x40: tall dark pines, needle floor, a loop path round the massif with drops on the outer side; snow creeps in at the E edge.

### 4.10 East Province, Area One
- **Joins**: S Artazon and the sea; W the crater rim and South Area Three; N bridge over a river to Area Two; NW Zapapico and Area Three, across a river and by a cave; E sea.
- **Land**: green slopes to a long beach, a gully in the W where the Fire crew camps, a canyon, a mound and a small dry crater NW, one watch tower, CENTER.
  *From the map*: two parts. W, between the rim and the river (3000-3400, 2800-3480): lake 3040,2970, dry ring mound 3390,3150. E, the great green slope (3750-4480, 3230-3850) down to a beach (4480,3400). The Fire fort (3480-3700, 3360-3630) is fenced, with dark gate huts at 3530,3420 and 3590,3585.
- **Trainers** (15): Office Worker Mario, Murkrow 23, Croagunk, Houndoom 24; Cook Eleonor, Slowpoke 17; Janitor Salvador, Mareanie 17; Dragon Tamer Laia, Applin 20; Students Xavier, Kirlia, Noibat, Zangoose 23; Mercedes, Rellor 18; Jorge, Komala 18; Petra, Flittle, Azumarill 21; Valentin, Bramblin 19; Felix, Sunflora 20; Cabbie Pablo, Squawkabilly 18; Waiter Saul, Riolu 20; Waitress Isabella, Psyduck 17; Workers Abel, Greedent 22; Javier, Rotom 21.
- **League prize**: Loaded Dice (5). **Items**: TMs 050, 113, 032, 137, 030, 003, 009, 037, 049, 097, 071, 135, 104, 111, 078, 105, 127, 103, 026, 134, 125, 065, 041, 075, 040, 085.
- **Wild**: Pikachu, Venonat, Tauros, Skiploom, Pineco, Teddiursa, Makuhita, Azurill, Gulpin, Swablu, Shuppet, Shellos, Deerling, Fletchinder, Litleo, Skiddo, Oricorio, Bounsweet, Steenee, Komala, Rookidee, Applin, Spidops, Tandemaus, Squawkabilly, Nacli, Charcadet, Tadbulb, Wattrel, Shroodle, Toedscool, Cyclizar, Veluza, Murkrow. Standing Tera: Toxapex 37, Salandit 27, Floette 22.
- **Fakemon** (ours, rare): Agnite, Scurley.
- **Split** [ours]: 1. **E1 Slopes** 60x50. 2. **E1 Schedar gully** 50x40. 3. **E1 Beach** 40x50.

### 4.11 East Province, Area Two
- **Joins**: S and W Area One (over a river; bridge by the CENTER); E Levincia (bridge 4020,3070); N Area Three, over a wide inlet with an islet (3480,2840). **Land**: a narrow green shelf over the sea; ruins N, lighthouse SE, beach NE, a small island NW in the river, CENTER.
  *From the map*: two green slices. N slice between the inlet and the river, with a round mesa (3570,3100) and ruins (3700,3130); S slice, a strip between two rivers with the CENTER (3597,3249) and the road to Levincia. On one 70x50 map [ours]: N half and S half with the river between, one ford or bridge.
- **Trainers** (12): Backpackers Jonathan, Deerling, Stantler 22; Arturo, Sandile 21; Office Worker Cristian, Klefki 22; Dragon Tamer Rebeca, Skrelp, Swablu, Goomy 26; Students Lina, Cubchoo 21; Anas, Lokix, Rufflet 26; Monica, Shellos 20; Rosario, Oricorio, Houndoom 24; Ramon, Rufflet, Drednaw 23; Beatriz, Alomomola 20; Cabbie Omar, Varoom 20.
- **League prize**: TM084 (6; official in Levincia). **Items**: TM034 (lighthouse), TMs 035, 023, 091, 138, 075, 073, 060, 093; Fire Stone. Standing Tera: Growlithe 24, Tauros 32, Crabominable 30.
- **Wild**: Psyduck, Slowpoke, Magnemite, Grimer, Gastly, Growlithe, Chansey, Tauros (Paldean kinds), Magikarp, Marill, Skiploom, Murkrow, Misdreavus, Pineco, Dunsparce, Kirlia, Makuhita, Shuppet, Pachirisu, Buizel, Drifloon, Bronzor, Rotom, Basculin, Deerling, Litleo, Skiddo, Yungoos, Gumshoos, Crabrawler, Crabominable, Salandit, Bounsweet, Steenee, Sandygast, Komala, Mimikyu, Rookidee, Corvisquire, Chewtle, Drednaw, Applin, Arrokuda, Barraskewda, Pincurchin, Dreepy, Lechonk, Oinkologne, Spidops, Lokix, Pawmo, Tandemaus, Squawkabilly, Nacli, Charcadet, Tadbulb, Wattrel, Shroodle, Toedscool, Flittle, Tinkatink, Tinkatuff, Wiglett, Cyclizar, Flamigo.
- **Fakemon** (ours, rare): Selkid (water), Aveden.
- **Split** [ours]: one map 70x50.

### 4.12 Levincia (gym 3, Electric)
- **Joins**: N the green cape of Area Three; S and SW Area Two by a bridge (4020,3070).
- **Shape** [ours, after the map]: 80x50 or, better, 60x70, since the city runs N-S. A modern port in two quarters on the water: **N quarter** (4060-4210, 2690-2800) with a CENTER; **S quarter** (4010-4170, 2920-3060) with a CENTER **and the gym**; between them a round bridge-ring with a hub in the water (4100,2860). A long curved pier E
  (4200-4300, 2810-3020) carries five blue-roofed halls. Glass towers with giant moving screens; beach W of the S quarter; the lighthouse stands off on Area Three's cape (4348,2705).
- **Look**: by night, neon pink, blue and yellow on black water. By day, white and turquoise.
- **Shops**: every chain, and **Aquiesta Supermarket**. A ribbon woman and a friendship checker in the S.
- **Gym test**: Iono, a live-streaming star, makes you find a hidden guest ("Mr. Walksabout", who is Director Clavell in sunglasses) on three camera pictures of the city, with a fight between each. *Tile version* [ours]: three still pictures of map corners; go and stand there.
- **Gym trainers**: Marti, Luxio 22; Michael, Tynamo, Flaaffy 22; Alonso, Pincurchin 22; Diego, Magnemite, Dedenne 22. **Iono**: Wattrel, Bellibolt, Luxio 23, Mismagius 24 (Tera Electric, floats out of Ground's reach). Prize: badge, TM048 Volt Switch. Rematch: Kilowattrel, Bellibolt, Electrode, Luxray 65, Mismagius 66.
- **Items**: TMs 075, 113, 074, 063, 122, 099, 136, 161, 123; Wise Glasses, Thunder Stone.

### 4.13 East Province, Area Three
- **Joins**: S Area Two (inlet), SW Area One; W Zapapico, then Dalizapa; NW Tagtree Thicket; N North Area Two, across a river; SE Levincia; E sea.
- **Land**: tan quarry country. Cut terraces, wooden scaffolds and pit-props, rail trucks, spoil heaps; a mountain with a spiral road; ruins with scaffolding N; a river N; lighthouse SE; many caves; three CENTERs; the **Million Volt Skyline** cliff E.
  *From the map*: 3100-4560 east, 2100-2850 south. The river on its N side starts at Glaseado's foot (3120,2000) and runs 3500,2110 - 3650,2230 - 4000,2220 to the sea (4560,2380). The main road: Zapapico, 3400,2740, 3700,2740, 3900,2620, 4110,2500, 4200,2400. Spiral hill 3670,2130. Titan's mesa 4010,2470. Ring lake with an island 3600,2620; little crater lake 3330,2710.
  Two of its three CENTERs are Zapapico's; the third is beside Tagtree.
- **Trainers** (19): Arven, Toedscool 28 (helps); Backpacker Lander, Impidimp 24 (partner); Dragon Tamers Eva, Flapple 24; Marta, Appletun 26; Black Belt Herminio, Hariyama 24; Poke Maniac Dario, Gyarados 23; Hikers Angela, Wooper 24; Celia, Naclstack, Hariyama, Flareon 29; Musician Lidia, Kricketune 25; Students Lea, Snover 24; Veronica, Greedent, Gumshoos 25; Ernesto, Oinkologne 23; Lorenzo, Finneon, Qwilfish 25;
  Esther, Sunflora, Masquerain, Donphan 29; Aitana, Lilligant, Vespiquen 24; Judith, Finizen 24; Gerard, Lycanroc, Scyther 25; Workers Oliver, Varoom 23; Efren, Stonjourner 23; Cristobal, Hypno 27.
- **League prize**: Punching Glove (7; official in Zapapico). **Titan**: Orthworm.
- **Items**: TMs 168, 094, 086, 126, 106, 045, 090, 058, 029, 016, 108, 051, 089, 044, 137, 035, 032, 014, 101, 074, 128, 104, 001, 024; Sun, Dawn, Fire, Oval Stones.
- **Wild**: Varoom, Orthworm, Rolycoly, Carkol, Cufant, Magnemite, Voltorb, Diglett, Meowth, Growlithe, Larvitar, Makuhita, Sableye, Torkoal, Bagon, Gothita, Pawniard, Rufflet, Salandit, Silicobra, Sinistea, Dreepy, Tandemaus, Bramblin, Glimmet, Flamigo; night: Gastly, Shuppet. Standing Tera: Kirlia 28, Falinks 30, Pyroar 36, Espeon 50.
- **Fakemon** (ours, rare): Protowatt, Mobipup, Terrabbit.
- **Split** [ours]: 1. **E3 Quarry** 60x60 (stepped pit, trucks, two mine mouths). 2. **E3 Mines** cave 50x50: a Titan den where Orthworm dives from hole to hole. 3. **E3 Spiral Mountain** 50x50. 4. **E3 Skyline coast** 50x50.

### 4.14 Zapapico (small mining town)
- At the foot of the Dalizapa Passage. **Shape** [ours]: 30x30; in the source a pale L-shaped yard (3010-3240, 2620-2750) with a big round pit at its E end and a CENTER at each end. Low brick houses, pit-head wheel, trucks, coal-dust ground, lanterns. No gym. MART and drinks machine.
- **People**: a collector swaps 10 Bronzor Fragments for Auspicious Armor (S) or 10 Sinistea Chips for Malicious Armor (V): Charcadet then becomes Armarouge or Ceruledge.

### 4.15 Tagtree Thicket
- **Joins**: SE and S Area Three; NE North Area One; NW Glaseado; W Dalizapa.
- **Land**: dense dark forest, trunks painted with bright paw-marks by Grafaiai (blue-green and pink daubs: the place's sign). A lake N, a river with a bridge, the Poison crew's camp walled with timber, a Team Star tent NE of it (a grunt gives a star cap). CENTER on the E side by the fort (3432,2360).
  *From the map*: 2950-3550 east, 1880-2500 south, cut by the river from Glaseado's foot (bridge 3220,2060). The fort (3050-3450, 2200-2480) is fenced, bare in the middle, with gate huts at 3060,2235 and 3040,2390.
- **Trainers**: Courier Pol, Pelipper 27; Students Unai, Jumpluff, Pupitar, Umbreon 32; Malak, Mimikyu 26. **Items**: TMs 091, 095, 046, 081, 139; Leaf Stone.
- **Wild**: Shroodle, Grafaiai (Tera 48), Foongus, Zorua, Venonat, Sunflora, Pineco, Combee, Fomantis, Komala, Mimikyu, Greedent, Applin, Hattrem, Impidimp, Dolliv, Charcadet, Toedscool, Oranguru (S), Passimian (V); water: Psyduck, Barboach, Buizel, Bellibolt, Clodsire; night: Murkrow, Misdreavus, Drifloon.
- **Fakemon** (ours, rare): Necturine, Miasmite, Tancoon.
- **Split** [ours]: one map 70x60, two clearings (CENTER, lake) and the base.

### 4.16 Dalizapa Passage
- **Joins**: W Medali and Area Three (Medali Cave), E Zapapico and Tagtree, N Glaseado, S the crater wall.
- **Land**: a long high pass, pale rock with patches of snow, steaming **hot springs**, ruins, a big cave S with an E room and a W tunnel, a forked cave. CENTER.
- **Trainers** (25): Hikers Mar, Mudsdale 32; Helena, Gastrodon 39; Leire, Crabominable 39; Nancy, Sandaconda 37; Artists Carolina, Florges, Bruxish, Grimmsnarl 42; Tania, Lumineon, Froslass 35; Couriers Andre, Corviknight 38; Martin, Tauros 37; Dragon Tamers Luisa, Arctibax 35; Anna, Dragonair 37; Black Belts Sayid, Medicham 35; Roger, Primeape 35; Musicians Sara, Toxtricity 35; Julia, Toxtricity 37;
  Students Teo, Tauros 36; Max, Skuntank, Grafaiai 36; Triana, Gothorita 38; Mark, Arcanine, Coalossal, Copperajah 42; Denis, Morgrem, Kilowattrel 35; Alma, Banette, Glaceon 37; Jana, Espeon, Umbreon 36; Sandra, Blissey 39; Silvia, Toedscruel 35; Mihai, Hariyama 38; Abraham, Cacturne, Wugtrio 36.
- **League prize**: Expert Belt (4). **Items**: TMs 105, 115, 031, 101, 006, 017, 106, 112, 056, 072; Shiny Stone, Ice Stone.
- **Wild**: Dugtrio, Magneton, Haunter, Sneasel, Weavile, Phanpy, Larvitar, Medicham, Torkoal, Snorunt, Bagon, Gabite, Axew, Fraxure, Cubchoo, Beartic, Deino, Pyroar, Snom, Copperajah, Scovillain, Espathra, Revavroom, Cyclizar, Greavard, Cetoddle, Frigibax. Standing Tera: Ursaring 44, Espathra 45, Sneasel 41, Lucario 75 (cave).
- **Fakemon** (ours, rare): Cometeor, Scratchet.
- **Split** [ours]: 1. **Dalizapa West** 60x40. 2. **Dalizapa East** 60x40 with the springs. 3. **Dalizapa cave** 40x40.

### 4.17 Glaseado Mountain
- **Joins**: W Casseroya (falls), Socarrat Trail (NW); N Area Three and the sea; E North Area One; SE Tagtree; S Dalizapa; SW Medali.
- **Land**: Paldea's roof. Snow, ice lakes N, W (2350,1390; 2480,1400) and above the falls, caves NW and N, ruins SE and S (2880,2015), a watch tower, the sheer rock finger of **Glaseado's Grasp** on the W above the lake, **Paldea's Highest Peak** (2935,1630) a little E of the middle, a cold N shore.
  **The gym stands on the open snowfield S of the peak**, SE of Montenevera (blue hall 2870,1785, its own CENTER 2888,1719), with the ski run by it. The W slope has another CENTER (2229,1384). A stream on the E side runs N from 2970,1530 to 3060,1000 and then E through North Area One's beach; two W streams join and fall into Area Three's river (2380,1750).
- **Trainers** (13): Backpacker Markel, Mabosstiff, Vaporeon, Weavile 37; Couriers Xabier, Staraptor 36; Edgar, Delibird 35; Dragon Tamer Elisabet, Altaria 37; Black Belts Sebastian, Lucario 36; Marcos, Pawmot 35; Hiker Manuela, Camerupt, Dedenne 41, Veluza 42; Scientists Roberto, Jolteon 36; Ignacio, Magnezone, Muk 41, Hypno 42; Students Eduardo, Polteageist, Dudunsparce 36; Valeria, Zoroark, Mismagius, Tauros 36.
- **League prize**: TM143 (10). **Items**: TMs 052, 131, 112, 081, 126, 094, 157, 083, 135, 132, 136, 063, 125, 003, 039, 037, 026, 024, 089, 121, 110, 054, 133, 060, 163 (tower), 018, 080; TM171 from Geeta.
- **Wild**: Sneasel, Weavile, Delibird, Snorunt, Glalie, Froslass, Snover, Abomasnow, Cubchoo, Beartic, Cryogonal, Bergmite, Avalugg, Glaceon, Crabominable, Snom, Frosmoth, Cetoddle, Cetitan, Frigibax, Arctibax, Greavard, Houndstone, Gardevoir, Gallade, Magneton, Bronzong, Gabite, Lycanroc, Sawsbuck, Zweilous, Klefki; night: Haunter, Banette, Drifblim, Mismagius, Spiritomb.
  Standing Tera: Primeape, Frigibax, Veluza, Glaceon, Revavroom, Pincurchin, Avalugg.
- **Fakemon** (ours, rare): Fafurr, Snopach, Alpico.
- **Glaseado Gym (gym 8, Ice)**: test = **Snow Slope Run**: race your ride down the piste through flags in time. Three courses afterwards (Never-Melt Ice, Ice Stone, Comet Shard). No gym trainers. *Tile version* [ours]: a slide map (we already have forced slopes). **Grusha**, once a snowboard champion hurt in a fall: Frosmoth, Beartic, Cetitan 47, Altaria 48 (Tera Ice). Prize: badge, TM124 Ice Spinner. Rematch adds Weavile: 65s, Altaria 66.
- **Split** [ours]: 1. **Glaseado West slope** 60x60 (Grasp, ice lakes, the falls' head). 2. **Glaseado South field** 60x40 (gym, piste, ruins). 3. **Glaseado Peak** 50x50 (climb in a spiral, ice floor; Montenevera W of it). 4. **Glaseado East** 50x60 (the stream, road to North Area One). 5. **Glaseado North shore** 60x40. 6. **Ice cave** 40x40.

### 4.18 Montenevera (gym 7, Ghost)
- **Shape** [ours]: 50x40. In the source (2650-2800, 1360-1500) the dark streets make a Y, CENTER N, gym at the SE end, the stage S of the gym's door. A snowed-in village, dark wood and grey stone, coloured lanterns, a graveyard on the hill to one side, and in the middle an open-air stage with lights and speakers. A restaurant NW.
- **Gym test**: warm up a rap concert crowd by winning two-against-two fights on the stage, then the star comes on. Tas, Shuppet, Greavard 40; Lani, Haunter, Misdreavus 40; MC Sledge, the host, Sableye, Drifblim 40.
- **Ryme**, a rapper (double): Banette, Mimikyu, Houndstone 41, Toxtricity 42 (Tera Ghost). Prize: badge, TM114 Shadow Ball. Rematch adds Spiritomb: 65s, Toxtricity 66. She is the sister of the maths teacher Tyme.
- **Others**: Hyper Training man by the CENTER; Covert Cloak, Dusk Stone, TM095. Shops: Deli, Chansey Supply, drinks.

### 4.19 North Province, Area One
- **Joins**: W Glaseado; N and E sea; SE and S Area Two; SW Tagtree; S East Area Three, across a river.
- **Land**: a big hill in the N, ponds and lakes, several watch towers, ruins, canyons, a snow-edged cliff and beach NW, a cave NW, mountains E looking down on Area Two. CENTER.
  *From the map*: it bends round Area Two on the N and W: a beach strip (3300-3440, 700-1050), a thin ledge SE (3400-3590, 1050-1250), then a wide plateau (3480-4230, 1290-1600) with a lake of islets (3980-4150, 1400-1530), then S past the CENTER (3582,1653) to Tagtree.
- **Trainers** (10): Backpacker Julio, Flareon 48; Dragon Tamers Paloma, Noivern; Gema, Dragalge; Diana, Goodra 56; Poke Maniac Guillermo, Pupitar, Slowbro, Eelektross 50; Hiker Yanira, Krookodile 47; Students Aleix, Lokix, Talonflame 49; Naia, Lurantis 50; Pedro, Oranguru, Glalie 49; Victoria, Tsareena 51. O'Nare (Big Pearl x15).
- **League prize**: TM150 (6). **Items**: TMs 168, 061, 095, 164, 088, 071, 043, 131, 083, 100, 119, 053, 125, 013, 115, 160, 153, 154, 155, 047, 110, 135, 063, 104, 044.
- **Wild**: grown forms: Wigglytuff, Golduck, Primeape, Haunter, Ampharos, Ursaring, Blissey, Lucario, Gallade, Fraxure, Braviary, Noivern, Mudsdale, Frosmoth, Copperajah, Drakloak, Espathra, Wugtrio, Revavroom, Houndstone. Standing Tera: Wugtrio 60, Eelektross 65 (island N of the bamboo).
- **Fakemon** (ours, rare): Owlminous, Harylect.
- **Split** [ours]: 1. **N1 Tower hill** 60x60. 2. **N1 Lakes** 60x50. 3. **N1 Beach and ledge** 40x60, the way N along Glaseado's foot.

### 4.20 North Province, Area Two
- **Joins**: N and W Area One; S East Area Three, across a river; E sea.
- **Land**: a tall **bamboo grove** with a mist floor, a shrine, a waterfall that parts and joins again (Fury Falls), a dry crater with a stone spire, a lake with three pillars, ruins, a canyon; the Fighting crew's fort NE. CENTER in the grove.
  *From the map*: 3700-4550 east, 1570-2280 south. Tan rock spires and violet pools; the yellow bamboo (3780-4180, 1650-1960) with Fury Falls and the shrine at its S edge; lakes 3920,1930, 3860,2060, 4190,1970. The fort is on the E cape (4200-4500, 1780-2000), over a bridge (4270,1920).
- **Trainers** (6): Artist Blanca, Bruxish, Florges 51; Cook Lola, Arboliva 50; Black Belt Fernando, Toxicroak, Tauros, Gallade 53; Model Alexia, Salazzle, Frosmoth, Gothitelle, Tsareena 56; Students Ali, Bellibolt 51; Ana Maria, Gengar, Bronzong 52.
- **League prize**: TM156 (5). **Items**: TMs 128, 129, 162, 152, 107, 163, 086, 094, 088, 112, 139, 141, 029, 092, 077, 147, 148, 071, 115, 100; Big Nugget, Bottle Cap.
- **Wild**: Dragonite, Pupitar, Shelgon, Heracross, Arcanine and grown forms as Area One. Standing Tera: Slaking 55, Corviknight 55, Mimikyu 65 (mountain lake SW of the CENTER), Dragonite 75 (by the sea).
- **Fakemon** (ours, rare): Bamboon, Kitsunoh.
- **Split** [ours]: 1. **N2 Bamboo grove** 60x50. 2. **N2 Caph fort** 50x40. 3. **N2 Crater lake** 50x50.

### 4.21 North Province, Area Three
- A narrow bay of green, shut in E, S and W by Glaseado, sea N. River mouth, waterfall SW, beaches, an islet, a lighthouse at its N tip, CENTER, the Fairy crew's pastel fort.
- **Joins**: N the sea; E, S and W Glaseado.
- *From the map*: a half-round bay (1920-2570, 600-960). The fort is a round fence about a lake full of islets (2090-2350, 670-850), gate NW (2145,655). The lake drains S, then W into the ice lake over Casseroya Falls. Beach W. The CENTER is just outside, on the snow's edge (2256,1041).
- **Trainers** (6): Artist Desiree, Gothitelle 44; Poke Maniac Jordi, Larvesta, Eelektrik 45; Musician Tatiana, Wigglytuff, Kricketune, Grumpig 50; Office Worker Ester, Medicham 45; Students Jimena, Scovillain, Hatterene 46; Stefan, Grimmsnarl 45.
- **League prize**: TM159 (4). **Items**: TMs 122, 028, 170 (cave), 089, 119 (lighthouse top), Full Restore.
- **Wild**: Dugtrio, Golduck, Hypno, Chansey, Blissey, Jumpluff, Espeon, Umbreon, Wingull, Vespiquen, Gastrodon, Honchkrow, Lilligant, Florges, Gogoat, Hawlucha, Dedenne, Lurantis, Salazzle, Pincurchin, Eiscue, Copperajah, Drakloak, Bellibolt, Tinkatuff, Wugtrio. Standing Tera: Sylveon 50, Pawmo 55.
- **Fakemon** (ours, rare): Narpoon (water), Kiricorn.
- **Split** [ours]: one map 60x60.

### 4.22 The four seas (SURF)
All four open together, after DONDOZO (row 23 of the choke points): until then a tide race turns you back one screen out. So every islet and palm above that "needs Swim" out at sea waits for that row too.

| Sea | Trainer | Islands and finds | Wild |
|---|---|---|---|
| South Paldean Sea | Model Naiara, Finneon 25 | three or so: TM123, Rare Candy, Pearl String (SE) | Shellder, Magikarp, Qwilfish, Wingull, Luvdisc, Buizel, Skrelp S, Clauncher V, Arrokuda, Wattrel, Finizen; **Fakemon** (ours, rare): Sandray, Starphin |
| West Paldean Sea | Poke Maniac Jaume, Dragonair 45 | one big island W (Calcium, Zinc, Nugget, TM118); a SW group (TM151, Max Revive; TM029, Iron; a sandbar with Pearl String and a Nugget; the last with Bottle Cap, TM107); a scrap off Porto Marinada (HP Up) | the same with Cloyster, Gyarados, Pelipper, Lumineon, Eelektrik, Bruxish, Barraskewda, Kilowattrel, Bombirdier, Veluza; **Fakemon** (ours, rare): Sharfin, Chompal |
| East Paldean Sea | Office Worker Yago, Veluza 32 | a palm island near Levincia (Rare Candy, Nugget); a small one (Calcium); a middle one (TM152, TM163); two joined by a beach (Carbos); the big one (TM144, 145, 146 under three trees, Protein, Zinc, Vinegar) | the same with Sunflora, Combee, Vespiquen, Vivillon, Floette, Dolliv on the islands; Mareanie, Toxapex; **Fakemon** (ours, rare): Swirlpool, Eletux |
| North Paldean Sea | Office Worker Susana, Wugtrio 51 | bare rock islands NE, NW, SW, E: TMs 041, 058, 108, 130, 093, 109, 065, Big Nuggets | the same with Alomomola, Dragalge, Avalugg, Eiscue, Veluza; Tera Raichu 60; **Fakemon** (ours, rare): Narpoon, Glaslug |

### 4.23 Zero Gate
- On the crater's NW rim, SE of Medali: a blue building at 2165,2540, reached from the town by a switchback. A lift by Medali's edge, a path that climbs round a hill, a steel door in the rock, a glass-walled corridor. [ours] 30x40 outside, 21x15 hall with four round lifts/panels and a floor that opens.
- **Joins**: outside to West Area Three; inside, a jump into Area Zero (with the ride's glide), later a panel to every Research Station.
- **Scene**: section 8. Closed until all three paths are done: the lift tower in the Terraces and the steel door on Medali's switchback open with the Professor's call (row 27). The way back up stays open all through the visit, and each Station has a bed.

### 4.24 Area Zero
A green bowl under a ceiling of cloud, going down in a clockwise spiral; then caves; then a laboratory. The phone's map does not work there; for the first visit the ride cannot be ridden and falling puts you back on the path.
| # | Level | Land | What happens |
|---|---|---|---|
| 1 | Top meadow | bright green lawns, white cliffs, thin waterfalls and a rainbow, small violet crystals | landing; Research Station No. 1, a round metal hut with a bed, books, a computer and a warp panel; Glimmora 62 with Nemona beside you |
| 2 | Middle meadow | rivers, taller falls, bigger crystals; strange ancient (S) or metal (V) POKeMON | Station No. 2; Scream Tail S / Iron Bundle V 62, with Penny; the Scarlet / Violet Book |
| 3 | Low meadow | darker, rocks, shade of the wall | Station No. 3; Great Tusk S / Iron Treads V 62, with Arven |
| 4 | Crystal cavern | a mouth in the rock, then blue-violet glow, crystal trees, glass-like floor | Station No. 4; the Titan's kin roam |
| 5 | The deep hall | a huge lit cave; in its middle the **Zero Lab**, wrapped in crystal, a yellow six-sided door and a ramp | three waves: Tusk / Treads 64 (Nemona), Brute Bonnet / Iron Hands 64 (Penny), Flutter Mane / Iron Jugulis 64 (Arven) |
| 6 | Zero Lab | a pipe, a lift down, the time machine: a ring of hexagon plates and a great crystal heart | the Professor |
| 7 | Underdepths (only after the Blueberry League) | below the lab: a stone bridge, a tunnel shut by crystal walls, a big room, a spiral down, a crystal tree at the bottom | Glimmora, Noivern 78, Sandy Shocks S / Iron Thorns V 79, Garganacl 80, then Terapagos |
- **Size** [ours]: 1-3 each 50x50, one path 4-6 wide on a shelf with the drop on the inner side (E when going down); 4 60x40; 5 50x40; 6 three rooms; 7 50x60.
- **Wild**, top: Dunsparce, Raichu, Venomoth, Golduck, Hypno, Chansey, Espeon, Umbreon, Girafarig, Farigiraf, Dudunsparce, Donphan, Masquerain, Medicham, Camerupt, Altaria, Gabite, Braviary, Zweilous, Volcarona, Talonflame, Hawlucha, Lycanroc, Corviknight, Frosmoth, Copperajah, Garganacl, Bellibolt, Espathra, Houndstone, Flamigo. Caves: Dugtrio, Weavile, Honchkrow, Bisharp, Salazzle, Drakloak, Glimmora.
- **Fakemon** (ours, rare): Protauri, Luminay (top); Orbitalon, Cometile (caves).
- **Paradox**: S: Great Tusk, Scream Tail, Brute Bonnet, Flutter Mane, Slither Wing, Sandy Shocks, Roaring Moon (last one deep, after the story). V: Iron Treads, Iron Bundle, Iron Hands, Iron Jugulis, Iron Moth, Iron Thorns, Iron Valiant (the same).
- **Later fights here**: each friend can be met again: Penny (the Eevee six, 62-63), Arven (62-63), Nemona (65-66).
- **Items**: TMs 142, 027, 171, 114, 169, 097, 170, 138, 159, 165, 079, 158, 111, 152, 163, 100, 133, 038, 078, 062, 137, 140, 143, 156, 093, 161, 101, 150; Tera shards of every type; mints. Underdepths: TMs Hydro Pump, Flare Blitz, Outrage, 220; Stellar shards.
- **The second Koraidon / Miraidon** stands at the bottom, 72, after the story.

---

## 5. The three paths

In the source they can be walked in any order. **Ours are woven into one line (owner)**: 1.5 has the order, "Choke points" what shuts the road after each. The numbers in the tables below are the source's, by strength. Each has a friend behind it: Nemona (gyms), Arven (titans), "Cassiopeia" (Team Star).

### 5.1 Victory Road: the eight gyms
| Source's order | Town | Leader | Type | Ace, level | Test | Prize |
|---|---|---|---|---|---|---|
| 1 | Cortondo | Katy, baker | Bug | Teddiursa 15 | roll a giant olive | TM021 |
| 2 | Artazon | Brassius, sculptor | Grass | Sudowoodo 17 | find ten Sunflora | TM020 |
| 3 | Levincia | Iono, live-streamer | Electric | Mismagius 24 | find the hidden guest, three rounds | TM048 |
| 4 | Cascarrafa | Kofu, cook | Water | Crabominable 30 | carry his wallet to him; bid at Porto Marinada | TM022 |
| 5 | Medali | Larry, office man | Normal | Staraptor 36 | order the secret dish | TM025 |
| 6 | Montenevera | Ryme, rapper | Ghost | Toxtricity 42 (double) | warm up the crowd in double fights | TM114 |
| 7 | Alfornada | Tulip, make-up artist | Psychic | Florges 45 | copy her poses to the music | TM120 |
| 8 | Glaseado | Grusha, ex-snowboarder | Ice | Altaria 48 | snow slope through gates | TM124 |

**Our order**: Cortondo, Artazon, Levincia, Cascarrafa, Medali, **Alfornada, Montenevera**, Glaseado. TULIP comes sixth and RYME seventh, because TULIP's guest pass opens the road to RYME's concert.

Details the town entries leave out:
- Olive: it rebounds off walls and ramps. Some of Artazon's Sunflora fight before they follow you.
- Medali's right order: grilled rice balls, medium helping, extra crispy, with lemon. Each hint gives one of the four words.
- Montenevera: the crowd's cheer raises stats at big moments of the fight.
- Alfornada: a round of poses, a trainer, a second round, a trainer. *Tile version* [ours]: arrow-key rhythm.
- Glaseado: the slope must be run inside 1 minute 30. *Tile version* [ours]: forced slide downhill, steering left and right between flags.
- **Money won** (all from one page): Katy 2,700, Brassius 3,060, Iono 4,320, Kofu 5,400, Larry 6,480, Ryme 7,560, Grusha 8,640. Gym trainers: Cortondo 1,820 each (they may be passed by, and each one beaten opens a short-cut on the field), Levincia 3,080, Cascarrafa's Hugo 3,920, Medali 4,760, Montenevera 5,600, Alfornada 6,020.
- Levincia's hidden guest is Clavell, in three places: at a cafe table, behind the CENTER's counter, in a boat below the battle court.
- Each aid takes its type from the leader's Tera crystal, so the last POKeMON of a leader is usually not of the gym's type by birth. For our game, a
  leader's last POKeMON simply counts as the gym's type [ours].

### 5.2 Path of Legends: the five titans
The pattern, five times over: Arven rings; you find a giant wild POKeMON; you fight it alone; hurt, it breaks the rock and eats a glowing herb and is strong
again; you fight it a second time beside Arven; behind it is a small cave with one **Herba Mystica**; Arven makes a sandwich; the ride eats most of it and gets back
one skill; Arven keeps a bite. **Our order**: Open Sky, Stony Cliff, Lurking Steel, Quaking Earth, False Dragon. At the first cave he will not say for whom. At the third he shows you: his old dog **Mabosstiff**, badly hurt, who opens
his eyes, then barks, then stands, a little better after each herb. [confirmed: his bark comes back with the Salty herb, Orthworm's; the Sour one gives strength back; the Spicy one makes him whole. Not confirmed: at which he first opens his eyes and stands]

| Source's order | Titan | Where | Fight | Helper | Herb | Skill |
|---|---|---|---|---|---|---|
| 1 | Stony Cliff | South Area Three, cliffs | Klawf 16, clings to the wall and drops | Shellder | Sweet | Dash |
| 2 | Open Sky | West Area One, mountain | Bombirdier 20; it drops boulders down the path as you climb | Nacli | Bitter | Swim |
| 3 | Lurking Steel | East Area Three, mines | Orthworm 29; dives into holes, you give chase. Eats Ground moves | Toedscool | Salty | High jump |
| 4 | Quaking Earth | Asado Desert | Great Tusk S / Iron Treads V 45; tears round the sand, stop it twice | Scovillain | Sour | Glide |
| 5 | False Dragon | Casseroya Lake, an island | Dondozo 56; the little Tatsugiri 57 beside it is the real talker | Greedent | Spicy | Climb |

Each gives a badge-like Titan mark. No TM. For us a titan is a 3x3-tile sprite on its own arena map [ours].
After five, and after NEMONA's fight on the court (row 25): Arven asks you to the lighthouse lab on Poco Path. The door opens, the Professor appears on a screen and asks you both to bring the
Scarlet / Violet Book down to Area Zero. Arven, unsure whether you are strong enough, fights you: Greedent, Cloyster, Scovillain, Toedscruel, Garganacl, Mabosstiff, 58-63.

### 5.3 Starfall Street: Team Star
Five crews of truant pupils in forts made of crates, tents, banners and scrap iron. The pattern: walk up to the gate; a guard fights you; ring the bell; a **raid**, 10
minutes to knock out 30 of the crew's POKeMON, sending out your first three to fight on their own while you walk; the boss comes out on a **Starmobile**, a car built round a huge
Revavroom; beat boss and car; a short look back at how the crew began; badge and TM. "Clive", a lad with an enormous quiff who is plainly the Director in a wig, helps with
healing. "Cassiopeia" rings before and after, and Penny turns up with materials.
**Our order** is the table's: Segin, Schedar, Navi, Ruchbah, Caph. Each crew also holds the road beyond its fort, and Cassiopeia's call after the fight is what makes them leave it.
*Tile version* [ours]: the fort as a small maze of tents, 6-8 crew who each send one or two at you with no rest between, then the boss.

| Crew | Boss | Where | Guard | Boss's team | Prize; found inside |
|---|---|---|---|---|---|
| Segin (Dark), at **Segin Squad's Base** (West Area One) | Giacomo, DJ and music maker | West Area One | Murkrow 19 | Pawniard 21, Starmobile 20 | TM062; TM122, Dark shard |
| Schedar (Fire), at **Schedar Squad's Base** (East Area One) | Mela, hot-tempered, big boots | East Area One, gully | Houndour 25 | Torkoal 27, Starmobile 26 | TM038; Fire shard (W), TM008 (behind SW tent) |
| Navi (Poison), at **Navi Squad's Base** (Tagtree Thicket) | Atticus, ninja, makes the clothes | Tagtree Thicket | Youssef: Gulpin 30, Shroodle 31 | Skuntank 32, Muk 32, Revavroom 33, Starmobile 32 | TM102; TMs 092, 042, 090, shard (NE tent) |
| Ruchbah (Fairy), at **Ruchbah Squad's Base** (North Area Three) | Ortega, rich boy, builds the cars | North Area Three | Harrington: Morgrem 48, Hattrem 49 | Azumarill, Wigglytuff 50, Dachsbun 51, Starmobile 50 | TM079 |
| Caph (Fighting), at **Caph Squad's Base** (North Area Two) | Eri, wrestler, the strongest | North Area Two | Carmen: Croagunk 54, Primeape 55 | Toxicroak, Passimian, Lucario 55, Annihilape 56, Starmobile 56 | TM167; TMs 126, 043, shard |

Fort looks: Segin dark with purple lights and speakers; Schedar red banners and fire barrels; Navi violet, bamboo screens, forest gloom; Ruchbah pink and white like a toy castle;
Caph blue and yellow with a wrestling ring. [colours mostly ours]
Bosses can be fought once more each day after the story, with teams at 65 and an ace at 66: Giacomo Cacturne, Honchkrow, Mabosstiff, Krookodile, **Kingambit**; Mela Torkoal, Coalossal, Houndoom, Arcanine, **Armarouge**; Atticus Skuntank, Muk, Dragalge, Toxapex, **Revavroom**;
Ortega Klefki, Azumarill, Wigglytuff, Hatterene, **Dachsbun**; Eri Primeape, Toxicroak, Passimian, Lucario, **Annihilape**.

**What was behind it.** About a year and a half before, a group of bullied pupils led in secret by one girl they never saw stood together against their
bullies, who left the school. The deputy head of that day wiped the records to protect the school's name, and most of the staff went. So when Clavell came,
all he found was a gang that skipped class. Their hidden leader wanted them to stop before they were expelled, and when they would not, she made up "Operation
Starfall" to break up her own team.

**After five**, and once you come back from the lab (row 26): Clive is at the Academy door, takes off the wig, and fights as **Clavell**: Oranguru, Abomasnow, Polteageist 60 and three more by your starter (Sprigatito: Amoonguss, Gyarados,
Skeledirge 61; Fuecoco: Houndoom, Amoonguss, Quaquaval 61; Quaxly: Gyarados, Houndoom, Meowscarada 61). At night in the schoolyard Cassiopeia is **Penny**:
Umbreon, Vaporeon, Jolteon, Flareon, Leafeon 62, Sylveon 63 (Tera Fairy). Next morning, in the Director's office, the crews arrive to stand by her; Clavell says sorry on the
school's behalf and lets Team Star stay as a training place for trainers. Penny gives TM169 on the south stair.

---

## 6. The League and after

**Door**: eight badges, counted by an official at the top of the cave's last cliff, which needs the Climb (row 23). So the League comes after all eighteen. **1. The interview**, by Rika, at a long desk: how you came here, your school, why you want to be Champion, which gym was hardest and its
leader, your first partner, whether you like POKeMON. A wrong tale sends you out to try again.
**2. The Elite Four**, one room, one after another, no healing by others until the four are done:
| | Type | Team |
|---|---|---|
| **Rika**, cool and joking, green hair, gloves | Ground | Whiscash, Camerupt, Donphan, Dugtrio 57, Clodsire 58 |
| **Poppy**, a very small child with great steel gloves | Steel | Copperajah, Magnezone, Bronzong, Corviknight 58, Tinkaton 59 |
| **Larry** again, on another shift | Flying | Tropius, Oricorio (Pom-Pom), Altaria, Staraptor 59, Flamigo 60 |
| **Hassel**, the art teacher, weeps easily | Dragon | Noivern, Haxorus, Dragalge, Flapple 60, Baxcalibur 61 |
**3. The roof**: Top Champion **Geeta**, head of the League: Espathra, Gogoat, Veluza, Avalugg, Kingambit 61, Glimmora 62.
**4. Mesagoza**: Nemona, who has waited all this time for an equal, on the court in the plaza: 65-66. You are a Champion (a rank here, not one person).

**After the story**
- Clavell gives the **Master Ball**. All eight leaders can be fought again (65-66), in any order; Geeta asks you to look at their work, and gives a King's Rock at the end.
- **Academy Ace Tournament** in the entrance hall: Nemona's idea, four rounds. The first one is a step of the path (row 34): whoever wins it goes on the list for the school trip to Kitakami. The first time they are fixed: Arven, Jacq, Dendra, Geeta (69-70); later four at random from: Hassel, Dendra, Jacq, Miriam, Raifort, Saguaro, Salvatore, Tyme, Clavell, Arven, Penny, Nemona (71-72), Geeta.
  Teams: Arven Greedent, Cloyster, Scovillain, Toedscruel, Garganacl, Mabosstiff; Jacq Arcanine, Lurantis, Swalot, Mudsdale, Slowbro, Farigiraf; Dendra Falinks, both Tauros, Medicham, Hawlucha, Hariyama;
  Hassel adds Dragonite; Miriam Hypno, Pincurchin, Sawsbuck, Glalie, Eelektross, Toxapex; Raifort Zoroark, Seviper, Grumpig, Lumineon, Scizor, Gengar; Saguaro Pachirisu, Froslass, Alomomola, Vespiquen, Goodra, Hatterene; Salvatore Honchkrow, Persian, Palossand, Glaceon, Gothitelle, Raichu; Tyme two Lycanroc, Drednaw, Stonjourner, Coalossal, Garganacl.
  Prizes: mints most often, then Tera shards, vitamins, PP Up, Rare Candy, Nuggets, Bottle Caps, very rarely an old special BALL. Stronger (79-83) once Blueberry's story is done.
- **School gifts**: Jacq TM057 (30 caught), 20 Ultra Ball (100), Shiny Charm (all 400); Salvatore a **Galarian** Meowth 5; Raifort TM140 for the four Ruin POKeMON; Hassel 50 Dragon shards; Dendra 10 Protein; Miriam 10 Max Revive; Saguaro a Slowpoke cup; Clavell a Big Nugget. The friends' dorm rooms open.
- Six-star raids; the second ride legend; the mother's recipes.

---

## 7. The rivals and every fight with them

**Nemona**, pupil council president, a Champion already, wild about fights. She always has the starter **weak to yours**.
| # | When and where | Team |
|---|---|---|
| 1 | Beach court, Cabo Poco | starter 5 |
| 2 | South gate, Mesagoza | Pawmi 9, starter 8 |
| 3 | Before the third gym: at IONO's door in Levincia | Rockruff, Pawmi 21, starter (2nd form) 22; then 3 Full Heals |
| 4 | Straight after you win your fifth badge, outside that gym (LARRY's, in Medali), with Geeta looking on (Geeta then gives TM171 and tells the desert's wardens to let you in) | Lycanroc, Goomy, Pawmo 36, starter (last form) 37 |
| 5 | Before the seventh gym: on the way in to RYME's stage in Montenevera | Lycanroc, Sliggoo, Pawmot 42, starter 43; then 3 Max Potions |
| 6 | Mesagoza court, after Geeta | Lycanroc, Goodra, Dudunsparce, Orthworm, Pawmot 65, starter 66 |
| 7 | Tournament | 71-72; 79-80 once Terapagos is caught, 86-87 once Pecharunt is |
| 8 | Kitakami, Loyalty Plaza, under Pecharunt's spell | Lycanroc, Kommo-o, Goodra, one of Milotic / Dusknoir / Ribombee by starter, Pawmot 86, starter 87 |
| 9 | Blueberry club room, as a coach | like 8, 86-87, but no Goodra: an extra last-form starter and its partner instead (Infernape with Milotic, Decidueye with Ribombee, or Greninja with Dusknoir) |
Her starter: Meowscarada if you chose Fuecoco, Skeledirge if Quaxly, Quaquaval if Sprigatito.

**Arven**, the Professor's child, cook: Skwovet 5 at the lighthouse; beside you against five titans; 58-63 at the lab; 82-83 in the Mochi story (Greedent, Cloyster 82, Mabosstiff 83) and as a coach.
**Penny**, quiet, big round glasses, Eevee bag: first met being pestered by Star recruits at Mesagoza's stair; 62-63 as Cassiopeia; Umbreon, Leafeon 84, Sylveon 85 in the Mochi story; coach.
**Carmine** and **Kieran**: sections 10 and 11. **Clavell**: 5.3. **Team Star recruits** at Mesagoza: Yungoos 9, Shroodle 8 and the like; they are pupils, not criminals.
There is no true villain team. The danger is the Professor's machine, and later Kieran's hunger to win.

**The Professor**: **Sada** (S, primeval furs) or **Turo** (V, future suit). Seen by phone only. *For our game one must be chosen, or the save picks one* [ours: an owner's call].
**Starters**: Sprigatito (Grass cat), Fuecoco (Fire crocodile), Quaxly (Water duckling). Clavell brings them; for us he gives them at Cabo Poco, in the Professor's name [ours].

---

## 8. The story, scene by scene (main game)

1. **Cabo Poco.** First day of term. Your mother has you fetch hat and bag. Director Clavell calls in person with a phone from the school and three POKeMON, and says you may think about it on the way next door.
2. **Nemona's house.** She is your neighbour and a Champion. You choose one of the three; she takes the one yours beats and you fight on the court by the beach.
3. **Mother's lunch.** She gives sandwich, Potions and money. The Professor greets you over the phone.
4. **Poco Path.** Nemona shows how to catch. A cry comes from below; the cliff's edge gives way; you land on the beach.
5. **The beach.** A large strange lizard lies there, worn out: Koraidon (S) / Miraidon (V). It eats your sandwich, gets up, and opens the way into **Inlet Grotto**.
6. **Inlet Grotto.** You follow it through; a pack of Houndour with a Houndoom corners you; it roars, takes its battle shape for a moment, and carries you up and out of the top.
7. **The lighthouse.** Arven knows the creature and is not glad to see it. He fights you, then hands over its BALL and leaves. Nemona catches up; from the lighthouse top she shows you the city.
8. **Los Platos.** First CENTER, first TM. The ride can carry you on land.
9. **Mesagoza gate.** Second fight with Nemona. She has a **Tera Orb** sent for you.
10. **The long stair.** Two Star recruits lean on a small girl with a backpack. You beat them; she slips off without a name.
11. **The Academy.** Clavell welcomes you, the Professor calls, you see your class, the teachers and your room. Nemona wants you as a rival, Arven asks for help with the titans in the cafeteria, and a voice named Cassiopeia rings about Team Star. Geeta passes through.
12. **Treasure Hunt.** Some days later the whole school gathers in the yard: go out, anywhere, and find a treasure of your own. The hunt book's first page sends everybody west, to Cortondo; each leader you beat opens the next road.
13. **The three paths** (section 5), in the one order of 1.5. In between, Nemona's fights 3-5 (Levincia, Medali, Montenevera); Raifort's talk of four sealed treasures; Clavell in odd disguises.
14. **The three ends**, in this order: Champion and the court fight; the lab and Arven; the schoolyard, Clavell and Penny.
15. **The call.** The Professor asks for you at the **Zero Gate**. Arven comes; he asks for friends; you ring Nemona and Penny. The four of you meet for the first time as four.
16. **The drop.** The floor opens and the ride glides you down through cloud into a green land with no sky.
17. **Four stations.** At each a lock must be opened and something attacks: Glimmora with Nemona; Scream Tail / Iron Bundle with Penny, and there the Book is found; Great Tusk / Iron Treads with Arven; then the cave of crystal. The friends talk as they walk: about parents, school, what a rival is.
18. **The three at the door.** At the lab's yellow door, beasts out of the past (S) or machines from ahead (V) come in three waves; each friend takes one with you.
19. **The Zero Lab.** The friends hold the door. Inside, the Professor is not a person: it is a machine with the Professor's mind. The true one died here, saving the ride from another of its kind. The time machine will not stop bringing creatures through, and the copy cannot turn it off because it is bound to guard it. It asks you to beat it.
20. **The Professor's copy.** S: Slither Wing, Scream Tail, Brute Bonnet, Flutter Mane, Sandy Shocks 66, Roaring Moon 67. V: Iron Moth, Iron Bundle, Iron Hands, Iron Jugulis, Iron Thorns 66, Iron Valiant 67.
21. **The guardian.** The machine wakes its last defence: the *other* Koraidon / Miraidon, 72, and locks every BALL in the room but one. Your ride, who fled it once, stands up in battle shape. It is all but beaten, holds on, then takes the crystal and wins.
22. **Goodbye.** So the machine can stay off, the copy steps into it, gone to the age it dreamed of. It says to Arven what the real one never did.
23. **Walking home.** The four go up out of the crater, slowly, arguing about food. Credits.
24. **After**: section 6; the seals of Ruin; the first tournament; then Kitakami (10), Blueberry (11), the Underdepths and the Mochi story, in that order.

**Scenes 1 to 7 for a visiting Champion [ours].** From scene 8 on the story runs as told above; nothing in it names another of the later regions.
1. **The beach at Cabo Poco.** The S.S. ANNE stays far out and a boat sets you on the sand. Her captain waits there and takes you back to KANTO whenever you ask. A path climbs to the houses, where a landlady has a room ready: the Academy has asked a Champion from abroad to join as an exchange pupil.
2. **The Director calls.** Clavell comes in person with a phone, a school hat and three POKeMON, sent with the Professor's greetings. You choose one. Nemona, next door, has heard that another Champion has moved into the lane and is at the gate before he has finished; she takes the one yours beats.
3. **Nemona's court.** She fights you on the beach side with a team she is only starting to raise. The landlady packs a lunch; the Professor rings to say hello.
4. **Poco Path.** Nemona shows you what lives here. A cry comes from below; the cliff's edge gives way.
5. **The beach below.** The great worn-out lizard eats your lunch and opens the way into Inlet Grotto.
6. **Inlet Grotto.** The Houndoom and its pack. Your own team could win; the lizard is quicker, and carries you out of the top.
7. **The lighthouse.** Arven, who does not care whose Champion you are, fights you and then gives up the lizard's BALL.

---

## 9. Legendaries of the main land

**The Treasures of Ruin**: four cursed treasures of a greedy old king, which became POKeMON and were shut behind doors. Pull 8 stakes of one colour; the door opens; touch what is inside. All level 60.
| Colour | POKeMON | Shrine | Where the eight stakes are |
|---|---|---|---|
| Purple | **Wo-Chien** (Dark/Grass, wooden tablets, a snail) | **Grasswither**, SE of South Area One | 1 hill N of Los Platos' east sign; 2 SE of Mesagoza, up the river from its south gate; 3 far E of Mesagoza, just W of South Area Three's CENTER; 4 S of Los Platos, a hill with a small spring; 5 far NE of South Area Three at a canyon's end; 6 W of South Area Five's CENTER, near the shrine; 7 hill SW of Artazon; 8 hill NE of Los Platos |
| Yellow | **Chien-Pao** (Dark/Ice, broken sword, a snow leopard) | **Icerend**, high cliff on the W coast of West Area One, S of the desert | 1 NE of Alfornada, cliff that looks to Cortondo; 2 cliffs W of Cortondo; 3 a pit near the windmills W of West Area One's middle CENTER; 4 foot of the crater cliff, **NW** of the League; 5 hill over the Dark crew's fort; 6 behind a tree behind Cascarrafa's gym; 7 by the river E of Alfornada; 8 a cave on the shore N of Alfornada |
| Green | **Ting-Lu** (Dark/Ground, a great pot, a deer) | **Groundblight**, on the Socarrat Trail N of the lake | 1 on a pillar in the Colonnade Hollow; 2 N of that by the river; 3 shore N of Porto Marinada; 4 the smaller middle island; 5 E side of the largest island; 6 by the river near the falls, Glaseado; 7 Glaseado's westmost tip; 8 the lake's NW cape |
| Blue | **Chi-Yu** (Dark/Fire, curved beads, a goldfish) | **Firescourge**, a cave on top of the waterfall cliffs, North Area Two, S and a bit E of Fury Falls | 1 a green patch N of Glaseado; 2 the peak in the middle of North Area One; 3 between North Area One's CENTER and Tagtree; 4 NE of Dalizapa's CENTER, N of the Poison crew's fort; 5 near the lighthouse NE of Levincia; 6 the ruins of North Area Two; 7 cliff over the bamboo, N of the Fighting crew's fort; 8 S of the bamboo by a waterfall |

**When each can be done** [ours]: no order among the four, but each lies behind the row that opens its last stake: Purple row 9 (KLAWF), Yellow row 17 (the QUAKING titan), Blue row 21 (ORTEGA), Green row 22 (ERI; stake 1 on its pillar is reached by a Glide post).

Where those stakes stand on the map (the same numbers):
| Colour | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Purple | 2548,4292 | 2718,3996 | 2828,3780 | 2360,4478 | 3206,3462 | 3156,4550 | 3618,3778 | 2826,4192 |
| Yellow | 993,4116 * | 915,3648 [likely] | 618,3450 | 1656,3198 | 1326,3117 | 1587,2742 | 1398,4398 | 987,3960 * |
| Green | 1210,2232 | 1302,2134 | 624,1884 | 1392,1686 | 1436,1482 | 2334,1776 | 1452,926 | 568,1156 |
| Blue | 3375,927 | 3660,1458 | 3465,1950 | 2901,2193 | 4299,2646 | 4410,2133 | 4128,1677 | 4080,1926 |

* these two may be the other way round.

(One page gave the stake list; another numbers them differently, but the map has 32 marks in places that fit; three of the Yellow ones are matched less surely.) Shrine shape [ours]: a round stone door with a carved ring in a rock wall, one 11x11 cave behind. A stake is a one-tile post that hums; the door shows how many are left.

**Koraidon (S) / Miraidon (V)**: your ride, from the first day; a second one, 72, at the bottom of Area Zero after the story.
**Gholdengo**: 999 coins of Gimmighoul.
**Paradox kin of old legends**, 75, only one each, in **Area Zero** after Blueberry (register 200 there, then speak to Perrin, who shows photographs):
Gouging Fire (S): on top of the big middle fall, by a dish aerial, right from Station 2. Raging Bolt (S): foot of a fall upstream, right from Station 3. Iron Boulder (V): behind a great slanting slab below Station 2. Iron Crown (V): in a rock arch left of a far fall, near Station 1.
**Walking Wake (S) / Iron Leaves (V)**: only ever raid prizes. Place them ourselves: Walking Wake at the low meadow's river, Iron Leaves among the crystal trees [ours].

**The old legends who visit** (Snacksworth, at Blueberry, gives a treat; the POKeMON then stands in Paldea, 70, Kubfu 30). Every one of them has its home in another region of ours, so **none is caught here**. For us these are rumours, or picnic guests who eat and go, with no word of where else they live; the places are good spots for a landmark:
Articuno, lake W of Montenevera. Zapdos, rail of the lighthouse on Poco Path. Moltres, canyon edge N of Asado. Raikou, round mountain lake in West Area One. Entei, cliff by a fence, E of East Area Three. Suicune, W island of Casseroya. Lugia, by an islet NE off Glaseado and North Area One. Ho-Oh, a small treed hill by the falls, South Area Four.
Latias, beach S of Area Four's tower. Latios, lake with one tree, SW of Firescourge Shrine. Kyogre, sea W of Groundblight Shrine. Groudon, SE corner of Alfornada Cavern. Rayquaza, crater rim N of South Area Three. Cobalion, cliff SW of Fury Falls. Terrakion, cliff between Cortondo and Cascarrafa, against the crater. Virizion, NE corner of Tagtree.
Reshiram, cliff between two falls S of Zapapico. Zekrom, cliff S of Artazon. Kyurem, cave under the W of Dalizapa. Solgaleo, League roof. Lunala, cliff N of Porto Marinada. Necrozma, rocks in the middle of Socarrat Trail. Glastrier, ruins S of Glaseado's gym. Spectrier, ruins E of Medali. Kubfu, by the sign at Fury Falls.

### 9.1 Natives with no wild line in the source [ours]
Counted over every wild list here. The source only gives these, or has them only by evolving. By the plan's rule each gets a place; all are rare and stand beside the source's own way. Read them as part of the lists in sections 3, 4, 10 and 11.
| Native | Its place | Why there |
|---|---|---|
| Sprigatito; Floragato, Meowscarada | South Area Two; Tagtree Thicket | olive groves, then deep wood |
| Fuecoco; Crocalor; Skeledirge | South Area Three; Asado Desert; Dalizapa Passage | dry stone, then sand, then the high pass |
| Quaxly; Quaxwell, Quaquaval | South Area One (ponds); Casseroya Lake | fresh water |
| Gimmighoul | the watch towers, in its box; the walking ones all over | as in the source |
| Gholdengo | the ruins of North Area Two | old gold; the 999 coins still make one |
| Pawmot | South Area Six | Pawmo lives there |
| Maushold | West Area Three | Tandemaus does |
| Dachsbun | South Area Two | Fidough does |
| Arboliva | Tagtree Thicket | Dolliv does |
| Armarouge; Ceruledge | South Area Three; West Area One | Charcadet lives in both |
| Tinkaton | North Area Three | Tinkatuff does |
| Palafin | the four seas | Finizen does |
| Baxcalibur | Glaseado Mountain, by the peak | Arctibax does |
| Dipplin | Apple Hills | Applin does |
| Hydrapple | Mossfell Confluence | Applin does |
| Sinistcha | Reveler's Road, at night | Poltchageist does |
| Archaludon | Polar Biome | Duraludon does |

---

## 10. Kitakami

A country land far from Paldea, modelled on northern Japan: one great mountain in the middle, rice, apples, mist, thatched roofs, paper lanterns. Dark cedars, red gateways, a touch of autumn.
Our foes follow the team. In the source the levels are 10-35 if you come before Paldea's League and 58-88 after it; the lower ones are given here unless noted. **Way in** in the source: a flight, then a school coach to the stop on
Kitakami Road. For us the town is inland, so by the plan's rule there is no harbour: the captain stands by the bus stop [ours]. **When** (owner's one path): after Area Zero and the first Academy tournament (row 34). It is one stretch, and it comes before Blueberry. The captain at the bus stop goes back to Cabo Poco from the first minute.

### 10.1 How it joins
**There is no sea anywhere in Kitakami.** It is a basin walled in by brown cliffs, with endless forest behind them.

| Place | North | East | South | West |
|---|---|---|---|---|
| Kitakami Road | Mossui Town | Reveler's Road; Mossfell Confluence beyond | the road out, into hills | Apple Hills; low caves |
| Mossui Town | foot of Oni Mountain (Oni's Maw looks down on it) | Reveler's Road, over a bridge (1230,1497) | Kitakami Road | Apple Hills |
| Apple Hills | Loyalty Plaza; Oni Mountain | Mossui Town | Kitakami Road; low hills under a red-brown cliff | Wistful Fields, by a track |
| Loyalty Plaza | Oni Mountain, hard behind it | Mossui's hill | Apple Hills | the track to Wistful Fields |
| Wistful Fields | Paradise Barrens | Oni Mountain; the foot of Infernal Pass; Apple Hills (SE); Loyalty Plaza, by a track | forest; Wisteria Pond in its SW corner | cliff and forest |
| Paradise Barrens | cliff | Kitakami Wilds, past the Gracious Stones; Oni Mountain (SE) | Wistful Fields (SW); Infernal Pass | cliff |
| Kitakami Wilds | cliff, with a river coming in | Timeless Woods | Oni Mountain; Infernal Pass; Fellhorn Gorge (SE) | Paradise Barrens |
| Timeless Woods | cliff | cliff | Fellhorn Gorge, by a stepped green hill that is the way in; Chilling Waterhead | Kitakami Wilds, over a pond |
| Chilling Waterhead (cave) | Timeless Woods side | Fellhorn Gorge | hill above Kitakami Hall | Oni Mountain; Crystal Pool above it: down a slope N, then ladders SE |
| Fellhorn Gorge | Timeless Woods | forest and cliff | Mossfell Confluence, down the river | Oni Mountain; Chilling Waterhead; Kitakami Hall and Reveler's Road to the SW |
| Kitakami Hall | hill, with Chilling Waterhead in it | Fellhorn Gorge, below | Reveler's Road, down a long stair | Oni Mountain, by its W gate (1335,1150) |
| Reveler's Road | Kitakami Hall; Fellhorn Gorge (NE) | Mossfell Confluence, down a slope | Kitakami Road | Mossui Town (bridge); Oni Mountain (NW gate) |
| Mossfell Confluence | Fellhorn Gorge, up the river | forest; the river leaves by the SE | forest | Reveler's Road, above; Kitakami Road |
| Oni Mountain | Kitakami Wilds; Paradise Barrens (NW) | Fellhorn Gorge; Kitakami Hall and Reveler's Road (SE) | Loyalty Plaza, Apple Hills, Mossui Town | Wistful Fields. It holds Oni's Maw, Dreaded Den, Infernal Pass, Crystal Pool and Chilling Waterhead |
| Oni's Maw (cave in the S foot) | a bridge up to Dreaded Den | toward Reveler's Road's NW gate | Mossui side | - |
| Dreaded Den | ledge on the E to SE slope (1135,1130) | - | Oni's Maw | - |
| Infernal Pass | Paradise Barrens and the Wilds' side | Crystal Pool, to its SE | the mountain's SW foot (752,1211) | cliffs; Wistful Fields |
| Crystal Pool (summit) | Infernal Pass, by a causeway with red gates | cliff; the hole to Chilling Waterhead (SE) | cliff | cliff |

**Going round once** (the source's order, and ours: rows 35 to 54): town, Apple Hills, Loyalty Plaza, Wistful Fields, Paradise Barrens; then back; then town, Reveler's Road, Hall, mountain.

### 10.2 Grid and shapes, laid over the map picture (0-2000)
Six columns of about 275 units from 250 east, six rows of about 270 from 280 south. 60 tiles are about 275 units: **4 to 5 units a tile** [ours].
```
        A 250-525        B 525-800         C 800-1075        D 1075-1350       E 1350-1625       F 1625-1900
 1   PARADISE         PARADISE          KITAKAMI WILDS    KITAKAMI WILDS    TIMELESS WOODS    TIMELESS WOODS
     BARRENS (sign)   BARRENS (crater)  Gracious Stones   lake, islets                        east edge
 2   WISTFUL FIELDS   INFERNAL PASS     INFERNAL PASS     ONI MOUNTAIN      stepped hill,     (forest wall)
     north strip      west arm          north arm         north, stream     way to the Woods
 3   WISTFUL FIELDS   INFERNAL PASS     CRYSTAL POOL      ONI MTN east      FELLHORN GORGE    FELLHORN GORGE
     strip            west arm                            CHILLING WATERHEAD Fallen Horn      east rocks
 4   WISTFUL FIELDS   foot of the Pass  ONI MOUNTAIN      DREADED DEN,      KITAKAMI HALL,    (forest wall)
                                        south face        S fall            river, bamboo
 5   WISTERIA POND    WISTFUL FIELDS    LOYALTY PLAZA,    MOSSUI TOWN       REVELER'S ROAD    MOSSFELL
                      terraced hill     APPLE HILLS       bridge                              east bank
 6   (forest)         low green         KITAKAMI ROAD     paddies           MOSSFELL          river leaves SE
                                        bus stop                            CONFLUENCE (the Y)
```
**Positions.** Mossui CENTER 1150,1491; bus stop 1013,1659; Loyalty Plaza 849,1386 (a fenced yard with red gates and a ring path); orchard 840-1000, 1500-1610; Hall yard 1330-1480, 1110-1240, its shrine 1375,1150; Crystal Pool 958,990; Dreaded Den 1135,1130; foot of the Pass 752,1211; Barrens' sign 443,525;
Gracious Stones 897,419; Fallen Horn 1602,932; Wisteria Pond 330-420, 1540-1630; the Y 1500,1660, its sign on the E bank 1520,1654. Ogerpon 1131,1112. Okidogi 371,349. Munkidori 399,1574. Fezandipiti 1395,890.
Ogre Clan: Masamune 1556,1316; Hasebe 1602,953; Raikiri 1149,1285; Kunitsuna 529,815; Kanemitsu 606,414; Munechika 1197,862; Kotetsu 963,1049; Muramasa 1464,1276. O'Nare 1024,1547 and 913,1589.
**Water.** One stream runs N to S: in from the N cliff (890,150) to the Wilds' lake (1050-1240, 380-580), whose E arm reaches Timeless Woods' pond (1300-1350, 440). Fellhorn's river comes off the mountain into a maze of pools and round rocks (1420-1750, 750-1200), then S by 1620,1200 and 1650,1400. A second starts at the mountain's S fall (1165,1260), passes
Mossui's E side and 1400,1640. They meet at the Y and leave SE by 1580,1770 to 1900,1840.
  *For the choke points* [ours]: Mossui's river has a weir under the fall, a stone wall for its east bank, and a red water gate below the bridge; the gorge's river has a second gate at its foot. A boulder lies in the lip of the Wilds' fall (rows 36, 37, 43, 45).
**The road to the Hall**: Mossui's bridge, 1290,1480, 1400,1450, 1530,1400 round a brown hill (1440,1390), N to a clearing (1443,1264), then the stair.

**Heights**, low to high: 0 paddies, the confluence, Fellhorn's river. 1 Mossui, Kitakami Road, Wistful Fields, Wilds. 2 Reveler's Road, Apple Hills, Barrens, Loyalty Plaza. 3 Kitakami Hall, the Maw's mouth. 4 Dreaded Den, Infernal Pass. 5 Crystal Pool.

**Six Wonders of Kitakami**, each with a sign that is also a fast-travel point: Crystal Pool (sign by the bridge over it); Infernal Pass (at the foot of its path); Wisteria Pond (on the N bank); Gracious Stones (a ring of standing stones); the Fallen Horn (on tall stone platforms in Fellhorn's river); Mossfell Confluence (E bank of the Y). For us: six plates to read, a small gift for all six [ours].

**Three signboards** tell the old tale: Loyalty Plaza; Reveler's Road, S of the Hall; Paradise Barrens.

### 10.3 Mossui Town
- **Shape** [ours]: 60x50 = 4 x 5. In the source a small town (1090-1230, 1400-1540) of teal roofs along a N-S lane, paddies directly S. River down the E side with a red-railed bridge; one lane W-E, a crooked one S-N; thatched and dark-timber houses, vegetable plots, stone lanterns, scarecrows; cedar hills behind. Greens, browns, a few red things.
- **Buildings**: **Community Center** (long wooden hall, reception with an old caretaker, matted dining room, two guest rooms where the pupils sleep; he lends the Roto-Stick); **Peachy's** (sweets and general store: MART goods, Moomoo Milk 600, tofu, curry powder 450, horseradish; mochi); **Kieran and Carmine's house** (big farmhouse; grandparents Yukito and Hideko); CENTER booth; three or four homes.
- **People**: the caretaker; Carmine and Kieran; Perrin, a photographer from far off, on the W side once your local dex has 150; old people who still curse the ogre, then, after the story, are ashamed.
- **Fights**: Carmine: Poochyena, Vulpix 12, Poltchageist 13. Kieran: Sentret, Yanma 12. Carmine later: Morpeko, Swadloon 16, Mightyena 18, Poltchageist 19. Perrin: Noctowl 68, Leafeon 70.
- **Items**: TM173 (roof of the Community Center), TM128 (truck behind Peachy's), TM036 (hill NW of the Center), TM177 (under the E bridge), TM080, Rare Candy, Teal Style Card. **Wild**: none.

### 10.4 Kitakami Road
- **Shape** [ours]: 70x50 = 5 x 5. Coach stop (a loop, 1013,1659) W of the paddies under a tin roof; the road goes N between two big rice paddies (flat water, stepping banks), with a reed swamp, a river, and low caves W and SW of the stop. Green, gold, sky in the water.
- **Trainers** (4): Festival Boy Kazuaki, two Geodude 10; Festival Boy Makoto, Poliwag, Volbeat 11; Festival Girl Mayu, Surskit 10, Chingling 12; Ruffian Shinsaku, Wooper, Ekans 12. A chair-maker sends you on a small errand that ends in five Herba Mystica.
- **Items**: TMs 137, 109, 014, 105, 140, 028, 015, 193, 192. Standing Tera: Munchlax 20, on a cliff.
- **Wild**: Ekans, Pikachu, Sandslash, Mankey, Poliwag, Bellsprout, Geodude, Sentret, Spinarak, Yanma, Wooper, Slugma, Poochyena, Volbeat, Illumise, Corphish, Chimecho, Starly, Munchlax, Riolu, Sewaddle, Ducklett, Mienfoo, Grubbin, Cutiefly, Fomantis, Applin, Tandemaus.
- **Fakemon** (ours, rare): Mouskrow, Tricwe.

### 10.5 Apple Hills
- **Shape** [ours]: 60x50. Two orchards, N and S: apple trees in rows on low terraces, ladders, crates, a farm hut. At the town side, N of Mossui, a waterfall (1165,1260), and left of it a cave. A track W to Wistful Fields; a red-brown cliff along the S.
- **Trainers** (5 + 2): Festival Boy Tatsurou, Bellsprout 11; Festival Boy Kousei, two Kricketot 9, Fomantis 12; Festival Girl Minami, Applin 8, 9; Delinquent Kaya, Poochyena 12, Seedot 13; Delinquent Kaname, Spinarak 12, Rockruff 15; O'Nare, Persian 65 (after the League); Ogre Clan **Raikiri** in the cave (10.8).
- **Items**: TMs 055, 085, 049, 194, 074, 182, 064, 129. Standing Tera: Applin 15, Tandemaus 12, Poltchageist 16.
- **Wild**: Ekans, Pikachu, Pichu, Vulpix, Mankey, Growlithe, Bellsprout, Geodude, Gastly, Sentret, Furret, Spinarak, Poochyena, Lotad, Lombre, Volbeat, Illumise, Starly, Bonsly, Munchlax, Timburr, Sewaddle, Mienfoo, Noibat, Grubbin, Fomantis, Salandit, Applin (above all), Hatenna, Morpeko, Tandemaus, Orthworm, Poltchageist.
- **Fakemon** (ours, rare): Cubblfly, Berryum.

### 10.6 Loyalty Plaza
- **Shape** [ours]: 30x30 = 2 x 3. A paved, fenced terrace with red gates and a ring path, N of the orchard and hard against the mountain, among cedars, stone steps, a small shrine, three stone statues of the **Loyal Three**, the first **signboard**. A caretaker gives small thanks for tidying it; a man here can work on Rotoms. No wild POKeMON.
- **Fights**: Kieran (scene 8): Yanma 26, Gligar, Cramorant 25, Dipplin 26, Poliwhirl 28. Carmine (after the end): Mightyena, Morpeko 33, Leavanny, Ninetales 34, Sinistcha 35. Epilogue: Nemona, then Pecharunt. TM175.

### 10.7 Reveler's Road
- **Shape** [ours]: 90x50 = 6 x 5. From the bridge the road winds E and uphill through red gateways to a great arch and the Hall's stair. A picnic table on the way (a Geodude at it, and someone who gives you a chair); a canyon N with a cave; bamboo below the Hall; a waterfall NW by the town; a slope down to Mossfell; a gate NW to the mountain. Second signboard, S of the Hall.
- **Trainers** (5): Rio, Swinub 17; Kento, Houndour, Pawniard 14; Kensaku, Sandshrew 15; Shizune, Vulpix 16; Courier Tomo, two Squawkabilly 13, Staravia 15. Jacq stands here: an egg (Turtwig, Chimchar or Piplup) and the Glimmering Charm for the local dex.
- **Items**: TMs 081, 119, 084, 198, 185, 192, 077, 075, 162; Max Ether, Max Revive, Calcium, Max Potion. Standing Tera: Sandslash 24 (cave), Vulpix 18.
- **Wild**: Ekans, Sandshrew, Sandslash, Clefairy, Cleffa, Vulpix, Growlithe, Poliwag, Geodude, Magikarp, Sentret, Furret, Hoothoot, Spinarak, Pichu, Aipom, Wooper, Heracross, Swinub, Stantler, Lotad, Seedot, Nuzleaf, Ralts, Volbeat, Illumise, Corphish, Dusclops, Starly, Kricketot, Kricketune, Pachirisu, Bonsly, Riolu, Timburr, Petilil, Swanna, Phantump, Noibat, Rockruff, Fomantis, Salandit, Skwovet, Hatenna, Morpeko, Tandemaus, Toedscool, Orthworm, Poltchageist.
- **Fakemon** (ours, rare): Cocaran, Baashaun.

### 10.8 Kitakami Hall
- **Shape** [ours]: 50x50 = 3 x 5. A shrine yard on a hill: long stair up from the S; stalls down both sides (candied apples, masks, food); lanterns on strings; a drum tower; at the head the shrine that keeps the ogre's **Teal Mask**; a side building N of the path; a gate W to the mountain. *Two looks*: a bare yard by day, and the glowing **Festival of Masks** at night.
- **Ogre Oustin'** (side building): ride into balloons so that berries fall, set them on the tables, frighten off wild thieves; three rounds, in Easy, Normal and Hard. Carmine's score is 6390. Prizes: Exp. Charm (first go), Nuggets and an Air Balloon (Easy), Fairy Feather (Normal), a shiny Munchlax (first Hard win). *Ours*: a top-down minute game.
- **Items**: TM130 (behind the large building), TM003.
- **The Ogre Clan**: eight masked masters, all after the League. In the source seven in any order, then the eighth. **Ours in one order** (rows 47 to 54): Raikiri, Kunitsuna, Kanemitsu, Kotetsu, Munechika, Hasebe, Masamune, and Muramasa last. CARMINE gives you the Clan's wooden plaque at her goodbye; each master cuts it and names the next, whose ring has a straw rope across it until then. The table below is only a list. Prizes by count: Focus Sash; 5 Exp. Candy XL; Assault Vest; 10 Rare Candy; Choice Specs; 3 Ability Capsule; Choice Band; Ability Patch.

| Name | Where | Team |
|---|---|---|
| Raikiri (Electric) | cave left of Apple Hills' waterfall | Raichu, Probopass 75, Luxray 76, Vikavolt 77 |
| Kotetsu (Fighting) | bottom of the cave under Crystal Pool | Heracross, Gallade 75, Conkeldurr 76, Kommo-o 77 |
| Kunitsuna (Rock, Ice) | by a small pool, W side of Oni Mountain | Carbink, Golem 75, Froslass 76, Mamoswine 77 |
| Munechika (Normal) | cliff on the E side of the mountain, above the path to Chilling Waterhead | Ambipom, Maushold 75, Greedent 76, Snorlax 77 |
| Masamune (Fairy) | bamboo, SE of Kitakami Hall (upper Mossfell) | Grimmsnarl, Gardevoir 75, Ribombee 76, Clefable 77 |
| Hasebe (Water) | by the Fallen Horn sign, Fellhorn Gorge | Politoed, Ludicolo 75, Drednaw 76, Basculegion 77 |
| Kanemitsu (Grass, Fire) | crater by a rock pillar near Paradise Barrens' sign | Ninetales 75, Shiftry, Chandelure 76, Lilligant 77 |
| Muramasa (Ghost, Dark) | the man in the mask by the Hall's stair | Gengar, Crawdaunt 75, Trevenant 76, Dusclops 77, Kingambit 80 |
(Guides differ by a level here and there.)

### 10.9 Oni Mountain and its caves
**10.9.1 Outside** [ours]: a ring path, cut into two maps of 60x60 (S and E face; N and W face). Cedars at the foot, bare grey rock above, ledges, ladders; no straight way up. Oni's Maw, Dreaded Den and Infernal Pass all belong to it.
- **Trainers** (2 + Ogre Clan): Hiker Miyu, Sandshrew 16, Vulpix 17; Ruffian Mikiya, Koffing, Slugma 20.
- **Items**: TMs 116, 142, 191, 190, 160, 149, 009, 047, 035, 001, 045, 043, 008, 056, 200, 086, 136, 176, 093, 152, 181 (some of these are inside its caves); Fire Stone; Unremarkable Teacup. Standing Tera: Geodude 20, Hakamo-o 37.
- **Wild** (100 kinds in all, the caves included; by height [ours]):
  *foot*: Ekans, Pikachu, Pichu, Mankey, Growlithe, Vulpix, Hoothoot, Noctowl, Sudowoodo, Yanma, Wooper, Quagsire, Heracross, Stantler, Poochyena, Mightyena, Lotad, Lombre, Seedot, Nuzleaf, Ralts, Kirlia, Surskit, Masquerain, Starly, Staravia, Staraptor, Kricketot, Kricketune, Shinx, Luxio, Pachirisu, Bonsly, Munchlax, Ducklett, Grubbin, Charjabug, Fomantis, Greedent, Hatenna, Indeedee, Morpeko, Tandemaus, Toedscool, Poltchageist;
  *rock*: Sandshrew, Sandslash, Geodude, Graveler, Gligar, Nosepass, Riolu, Lucario, Timburr, Mienfoo, Pawniard, Vullaby, Rockruff, Lycanroc, Hakamo-o, Bombirdier, Orthworm, Cramorant, Gible, Gabite, Salandit;
  *caves, night, cold, steam*: Clefairy, Cleffa, Gastly, Haunter, Koffing, Slugma, Houndour, Houndoom, Spoink, Dunsparce, Dudunsparce, Sneasel, Swinub, Snorunt, Duskull, Chimecho, Chingling, Bronzor, Bronzong, Tynamo, Litwick, Carbink, Goomy, Noibat, Mimikyu, Glimmet, Glimmora;
  *water*: Magikarp, Gyarados, Barboach, Whiscash, Feebas, Arrokuda, Barraskewda.
- **Fakemon** (ours, rare): Skowl, Mountam.

**10.9.2 Oni's Maw** (cave, S foot) [ours 50x50, two floors]: its mouth is ringed by rocks like teeth and looks over the whole south. Inside: a fall at the N, a river through the middle, a rock pillar by it, a small hill, a bridge toward Dreaded Den, a cliff edge by the "tooth" on the lower floor.
- Wild 20-23: Arbok, Vulpix, Growlithe, Geodude, Magikarp, Pichu, Wooper, Swinub, Nosepass, Bonsly, Riolu, Timburr, Noibat, Salandit, Arrokuda, Hatenna, Morpeko, Tandemaus, Orthworm. Tera Geodude in the alcove W of the bridge.
- Fakemon (ours, rare): Swabone, Rebble.
- Items: N fall: Elixir, X Accuracy, Super Potion, TM059, Full Heal, Revive (W of it). Bridge: Full Restore; alcove W of it TM125. Cliff: Max Potion. Lower floor: Exp. Candy M (by the tooth), TM183 (on a large rock, SE), Premier Ball, Awakening. River: Net Ball (E bank), TM065 and Hyper Potion (W bank). N wall: TM073, Ultra Ball, Rare Bone. Toward the hill: TM108. Also TM009, TM047, Ether, X Defense, Great Ball. Hidden: Moon Stone, Stardust, Ultra Ball, Antidote, Fresh Water, Pretty Feather by the river; BALLs, Burn Heal, Super Potion by rocks.

**10.9.3 Dreaded Den** [ours: a 30x25 ledge and a 15x12 cave]: a small green ledge with a pool on the E to SE slope (1135,1130), high, lonely, with a hearth and a bed of straw: the ogre's home, not a monster's. No wild POKeMON. Kieran: Poliwag 15, Yanma, Furret 16; later Shiftry, Probopass 33, Dipplin 36, Yanmega, Gliscor 37, Poliwrath 38. **Ogerpon**. TM010.

**10.9.4 Infernal Pass** [ours 60x60, bent like a hook]: seen from above a **band of white and pale rock**, not black. It climbs from the SW foot (752,1211) N along the W side, turns NE to the N side (1050,700), and a causeway with red gates then runs S (930, 740-900) to Crystal Pool. Hot, with steam vents, wooden bridges over cracks, a peak like a horn on the W. No trainers.
- TMs 082, 107, 184, 180, 122, 133, 188, 041, 053, 118. Standing Tera: Slugma 28, Lampent 45.
- Wild: Clefairy, Cleffa, Vulpix, Growlithe, Geodude, Graveler, Koffing, Magikarp, Pichu, Yanma, Quagsire, Slugma, Houndour, Houndoom, Lotad, Spoink, Duskull, Chimecho, Chingling, Bronzor, Timburr, Litwick, Lampent, Vullaby, Rockruff, Mimikyu, Hatenna, Glimmet.
- Fakemon (ours, rare): Devimp, Charfoal, Geomoss.

**10.9.5 Crystal Pool** [ours 30x30]: the summit's round pool, shining blue-green from Tera crystal under the water, a white rim, a wooden bridge at its N side, mist; in the SE a hole into a cave that drops down through the mountain (Kotetsu at the bottom; a back way to Chilling Waterhead).
- Carmine: Morpeko, Swadloon, Mightyena, Poltchageist 20. TMs 101, 098, 165. Standing Tera: Glimmora 35. Scene of the crystal and, much later, of the Professor.
- Wild: Ekans, Clefairy, Cleffa, Vulpix, Growlithe, Graveler, Koffing, Pichu, Yanma, Dunsparce, Slugma, Houndour, Houndoom, Barboach, Feebas, Duskull, Chimecho, Chingling, Bronzor, Gible, Gabite, Timburr, Litwick, Carbink, Trevenant, Noibat, Rockruff, Salandit, Arrokuda, Hatenna, Glimmet, Glimmora.
- Fakemon (ours, rare): Cometeor, Luxi.

**10.9.6 Chilling Waterhead** [ours 60x50 cave]: a huge cold hall with a waterfall inside, pillars, streams and small river caves. Festival Girl Yoshino, Goomy 28.
- TMs 196, 106, 040, 187, 143, 126; Ice Stone, Shiny Stone.
- Wild: Vulpix, Geodude, Graveler, Magikarp, Gyarados, Wooper, Quagsire, Dunsparce, Dudunsparce, Sneasel, Swinub, Piloswine, Houndour, Houndoom, Spoink, Duskull, Snorunt, Chingling, Bronzor, Tynamo, Mienfoo, Carbink, Goomy, Rockruff, Mimikyu, Arrokuda, Barraskewda.
- Fakemon (ours, rare): Glaslug (water), Linkite.

### 10.10 Wistful Fields
- **Shape** [ours]: 50x100 (a long N-S strip, 270-430 east, that widens in the S to 380-750), cut N and S at 50. A pale sea of grass on a slope; one raised, terraced "island" hill with a cave (560,1430); sandy patches N; birches; in the far SW corner **Wisteria Pond**, still water under hanging violet flowers (Munkidori's).
- **Trainers** (4): Yoshiaki, Seedot, Lotad 20, Sudowoodo 21; Kazuki, Mankey 22; Yoshiyuki, Tauros 20, Clodsire 21; Delinquent Mutsumi, Mightyena, Gligar 21.
- **Items**: TMs 068, 069, 067, 072, 026, 168, 138, 097, 007, 179, 060, 113. Standing Tera: Yanma 24, Gurdurr 28.
- **Wild**: Ekans, Pikachu, Pichu, Sandshrew, Vulpix, Mankey, Geodude, Graveler, Gastly, Hoothoot, Noctowl, Sudowoodo, Aipom, Yanma, Gligar, Houndour, Mightyena, Lotad, Lombre, Ralts, Kirlia, Nosepass, Volbeat, Illumise, Spoink, Shinx, Luxio, Bronzor, Bonsly, Gible, Munchlax, Riolu, Timburr, Gurdurr, Sewaddle, Swadloon, Leavanny, Petilil, Mienfoo, Pawniard, Vullaby, Grubbin, Charjabug, Oricorio, Cutiefly, Ribombee, Rockruff, Mudbray, Jangmo-o, Skwovet, Hatenna, Morpeko, Tandemaus, Bombirdier, Orthworm.
- **Fakemon** (ours, rare): Fawnlora, Lunapup.

### 10.11 Paradise Barrens
- **Shape** [ours]: 60x50. An old quarry: a grey-brown floor (320-880, 280-730) crossed by pale curved ridges, terraces of bare earth, rock pillars, a crater, a few clumps of bamboo. Third signboard. Okidogi's place.
- **Trainers** (3 + Ogre Clan): Satoru, Nosepass, Nuzleaf 24; Nanami, Vullaby 25; Black Belt Hokuto, Timburr 23, Gurdurr 25. Kieran: Yanma, Poliwhirl 22, Furret 23, Dipplin 25.
- **Items**: TMs 044, 112, 150, 013, 089, 186, 024, 087, 104, 147. Standing Tera: Nosepass 28.
- **Wild**: Pikachu, Sandshrew, Sandslash, Vulpix, Mankey, Growlithe, Geodude, Graveler, Gastly, Hoothoot, Noctowl, Sudowoodo, Aipom, Yanma, Gligar, Houndour, Houndoom, Poochyena, Mightyena, Lotad, Lombre, Seedot, Nuzleaf, Ralts, Kirlia, Surskit, Nosepass, Spoink, Shinx, Luxio, Bronzor, Bonsly, Gible, Munchlax, Riolu, Timburr, Gurdurr, Petilil, Mienfoo, Vullaby, Grubbin, Charjabug, Cutiefly, Rockruff, Mudbray, Fomantis, Jangmo-o, Skwovet, Cramorant, Hatenna, Indeedee, Morpeko, Tandemaus, Bombirdier, Orthworm.
- **Fakemon** (ours, rare): Grozard, Costraw.

### 10.12 Kitakami Wilds
- **Shape** [ours]: 90x50, cut at 45. Wide windy grass under the N cliff, a river that comes in from the N, a lake with islets and a small sand beach, a stream S out of it over a fall (1140,610); the **Gracious Stones** at the W end. No sea. No trainers.
- **Items**: TMs 121, 161, 141, 115, 189, 164, 131, 117, 100, 201, 170, 127, 123, 158, 063, 134, 178. Standing Tera: Swanna 41, Vikavolt 41.
- **Wild**: Pikachu, Sandshrew, Sandslash, Vulpix, Mankey, Primeape, Annihilape, Growlithe, Geodude, Graveler, Magikarp, Gyarados, Hoothoot, Noctowl, Spinarak, Ariados, Sudowoodo, Aipom, Yanma, Wooper, Quagsire, Gligar, Heracross, Houndour, Houndoom, Stantler, Poochyena, Mightyena, Lotad, Lombre, Seedot, Nuzleaf, Ralts, Kirlia, Gardevoir, Gallade, Surskit, Masquerain, Nosepass, Volbeat, Illumise, Whiscash, Duskull, Dusclops, Starly, Staravia, Staraptor, Shinx, Luxio, Luxray, Pachirisu, Bronzor, Munchlax, Riolu, Lucario, Timburr, Ducklett, Swanna, Eelektrik, Litwick, Pawniard, Vullaby, Phantump, Trevenant, Noibat, Grubbin, Charjabug, Vikavolt, Rockruff, Lycanroc, Fomantis, Lurantis, Mimikyu, Jangmo-o, Hakamo-o, Greedent, Chewtle, Drednaw, Applin, Cramorant, Arrokuda, Hatenna, Hattrem, Impidimp, Morgrem, Indeedee, Tandemaus, Toedscool, Toedscruel, Bombirdier, Orthworm.
- **Fakemon** (ours, rare): Feleng, Fortog (water).

### 10.13 Timeless Woods
- **Shape** [ours]: 60x60 maze. Dark forest under thick fog, huge trunks; a lake W, a fall, beds of pale flowers, a cave SW (Masterpiece Teacup); the way in is S to SE, up the stepped hill from Fellhorn. Strong even on an early visit (50-55). No trainers.
- **Items**: TMs 099, 166, 078, 135, 199, 029, 103, 092, 151, 139; Reaper Cloth, Dusk Stone. Standing: Snorlax 55, Quagsire 50, Dusclops 53, Tera Trevenant 54.
- **Wild**: Pikachu, Vulpix, Mankey, Primeape, Annihilape, Growlithe, Graveler, Snorlax, Hoothoot, Noctowl, Spinarak, Ariados, Sudowoodo, Aipom, Yanma, Wooper, Quagsire, Dunsparce, Dudunsparce, Gligar, Sneasel, Stantler, Poochyena, Mightyena, Lotad, Lombre, Seedot, Nuzleaf, Ralts, Kirlia, Gardevoir, Gallade, Surskit, Volbeat, Illumise, Duskull, Dusclops, Shinx, Luxio, Luxray, Pachirisu, Munchlax, Riolu, Lucario, Basculin, Eelektrik, Litwick, Lampent, Pawniard, Bisharp, Kingambit, Goomy, Sliggoo, Phantump, Trevenant, Grubbin, Charjabug, Fomantis, Lurantis, Mimikyu, Greedent, Chewtle, Drednaw, Cramorant, Hatenna, Hattrem, Hatterene, Impidimp, Morgrem, Grimmsnarl, Indeedee, Toedscool, Toedscruel, Bombirdier.
- **Fakemon** (ours, rare): Mumbao, Nupin, Ciguapo.
- **The Bloodmoon Beast**: Perrin (Mossui) has come for one photograph. She fights you, then you both walk the woods on a foggy night and photograph ten kinds; an Ariados 65 jumps you; then the beast steps out. **Bloodmoon Ursaluna** 70: beat it, then catch it. Her thanks: Choice Scarf, a Hisuian Growlithe.

### 10.14 Mossfell Confluence
- **Shape** [ours]: 60x70, cut into the upper river and the Y. Two rivers from the mountain meet on mossy flats; a fall, bamboo, caves in the banks; a hut and a plot on the E bank (1660,1630). A stall sells **Syrupy Apple** 500 (it turns Applin into Dipplin).
- **Trainers** (3 + Ogre Clan): Businessman Kazuhiro, Indeedee 24, Greedent 25; Backpacker Kosuke, Grubbin, Geodude 16; Minato, Corphish 15.
- **Items**: TMs 066, 018, 027, 111, 071, 076, 061, 054, 056, 132, 083, 033, 110, 030; Moon Stone.
- **Wild**: Ekans, Arbok, Vulpix, Growlithe, Poliwag, Poliwhirl, Bellsprout, Weepinbell, Gastly, Haunter, Gengar, Magikarp, Sentret, Furret, Hoothoot, Noctowl, Spinarak, Ariados, Aipom, Yanma, Wooper, Quagsire, Heracross, Swinub, Stantler, Lombre, Seedot, Nuzleaf, Ralts, Surskit, Masquerain, Volbeat, Illumise, Barboach, Corphish, Starly, Staravia, Kricketot, Kricketune, Pachirisu, Riolu, Timburr, Gurdurr, Sewaddle, Swadloon, Leavanny, Petilil, Ducklett, Noibat, Cutiefly, Ribombee, Rockruff, Fomantis, Hakamo-o, Skwovet, Chewtle, Applin, Flapple, Appletun, Toedscool, Poltchageist.
- **Fakemon** (ours, rare): Colarva, Caimanoe (water).

### 10.15 Fellhorn Gorge
- **Shape** [ours]: 50x70 = 3 x 7, N to S. A deep green gorge with falls off the mountain, tall stone platforms standing in the river (the **Fallen Horn** sign on the largest), a cave where Fezandipiti waits, the river spreads into a maze of pools between them. The picture shows no beach, though one page speaks of a small one E: river shingle at most.
- **Trainers** (1 + Ogre Clan): Dragon Tamer Airi, Dratini, Jangmo-o 25.
- **Items**: TMs 042, 174, 094, 050, 157, 163, 142, 195, 197, 095, 088, 145, 091, 090, 011, 034; Prism Scale, Water Stone. Standing Tera: Vullaby 30.
- **Wild**: Ekans, Arbok, Vulpix, Poliwag, Poliwhirl, Geodude, Graveler, Magikarp, Gyarados, Hoothoot, Noctowl, Spinarak, Ariados, Aipom, Wooper, Quagsire, Gligar, Heracross, Houndour, Houndoom, Seedot, Nuzleaf, Volbeat, Illumise, Barboach, Whiscash, Corphish, Crawdaunt, Duskull, Starly, Staravia, Staraptor, Shinx, Luxio, Luxray, Bronzor, Riolu, Lucario, Gallade, Timburr, Gurdurr, Ducklett, Swanna, Pawniard, Vullaby, Goomy, Noibat, Grubbin, Charjabug, Rockruff, Lycanroc, Greedent, Chewtle, Drednaw, Cramorant, Arrokuda, Barraskewda, Toedscool, Bombirdier.
- **Fakemon** (ours, rare): Gremleaf, Feloam (water).

### 10.16 The Teal Mask, scene by scene
1. **The call.** After you win the tournament Jacq rings: you have been drawn for a school trip, shared with pupils of the Blueberry Academy and led by its Miss Briar, who studies Terastal light. For our visitor: Briar meets you at the bus stop and is one pupil short [ours].
2. **The gate to town.** Sharp-tongued **Carmine** wants no strangers in Mossui until you beat her. Her shy brother **Kieran** watches, thrilled.
3. **The task.** At the Community Center: in pairs, find three signboards that tell the land's old tale. You draw Kieran, who fights you first.
4. **Three signs.** They say an ogre once came for the town, and three loyal POKeMON died driving it off. Kieran has always liked the ogre best, and shows you its empty den. *Our order*: Loyalty Plaza, then Paradise Barrens; that opens the bridge to Reveler's Road, its sign and the den.
5. **Festival of Masks.** Borrowed clothes, candied apples, Ogre Oustin'. By the W gate you and Carmine see a small masked girl; startled, she drops her mask and runs up the mountain. She was the ogre, **Ogerpon**. Carmine makes you keep it from Kieran.
6. **The other tale.** The grandfather tells you two the truth: the ogre and a man came from far away, and his own forefather made them masks; three thieves stole the masks and the man was lost; she struck them down, and the town, seeing only the end, praised the wrong side. Kieran learns that you hid something.
7. **The cracked mask** needs a crystal from Crystal Pool. You and Carmine climb; she fights you there, a Milotic stirs, and you bring a shard home.
8. **Kieran** has taken the mask to Loyalty Plaza and fights you for it. Losing, he strikes the shrine. The Loyal Three wake, go to town and are handed the other masks as heroes.
9. **Three hunts**, about 35, in our order Munkidori, Okidogi, Fezandipiti (rows 42 to 44; each mask opens the way to the next): **Okidogi** at Paradise Barrens (Cornerstone Mask), **Munkidori** at Wisteria Pond (Wellspring Mask), **Fezandipiti** in the cave by Fellhorn Gorge (Hearthflame Mask). Each grows to a titan's size; you fight with Carmine beside you.
10. **The truth in the square.** The town hears it and is ashamed. Ogerpon wants to go with you. Kieran, who wanted her more than anyone, asks to settle it at Dreaded Den, and loses.
11. **Ogerpon** tries you: four forms one after another, a mask each (Teal, Wellspring, Hearthflame, Cornerstone); then she lets herself be caught (20, or 70 after the League).
12. **Goodbyes.** Carmine fights you once more at Loyalty Plaza. Kieran has shut himself in his room. The Loyal Three can now be caught where they fell. Then the Ogre Clan (10.8), and with its last master the ship to Blueberry.

### 10.17 Mochi Mayhem (last of all: after the Underdepths)
A strange peach-shaped plush turns up at Peachy's. Arven, Penny and Nemona come to your house, and Kieran, sorry now and better, writes to ask you all over. His room, locked since Ogerpon chose you, is open again (row 62): the letter's plush stands in it. In Mossui people begin to dance stiffly and talk only of mochi: Nemona beats Kieran in a friendly fight, then Carmine is taken, then Nemona is gone. That night, you and Kieran side by side: Shige (Ariados, Noctowl 79) and Aya (Salazzle, Victreebel 79). At the Hall the grandparents: Yukito (Arbok, Weezing 80), Hideko (Chandelure, Mamoswine 82). Back in town Arven (Greedent, Cloyster 82, Mabosstiff 83) and Penny (Umbreon, Leafeon 84, Sylveon 85). At Loyalty Plaza Nemona (86-87), and behind her **Pecharunt** 88, Poison and Ghost, master of the Loyal Three, whose mochi binds whoever eats it. It has double HP and is sure to be caught, once; it says a special line if Ogerpon or one of the Three faces it. Everybody wakes with sore legs. Afterwards the friends come to Blueberry as coaches.

---

## 11. The Blueberry Academy

A school **under the sea** off Unova. Above water there is only a steel deck with a lift; below, glass corridors and one vast dome. Double battles are the custom here. Our foes follow the team here too. **Way in** in the source: when Paldea's story and the Teal Mask are done, Clavell calls you to meet its easy-going head, **Cyrano**, and you fly over. For us the S.S. ANNE can lie alongside the deck, which really is on water [ours]. **When** (owner's one path): after the last master of the Ogre Clan (row 54), from Cabo Poco.

### 11.1 The school
| Room | Size [ours] | Joins | What is there |
|---|---|---|---|
| Deck | 30x20 | lift down | sea on every side, a few pupils |
| Entrance hall | 30x25 | lift; Terarium gates N; a bridge SE; terminal to the rooms | round blue-and-white hall, desk; **Snacksworth** N by the gates; Briar on the SE bridge; League desk for the Champion. Lacey's first fight (double): Plusle, Minun 70, Excadrill 72 |
| Classroom 1-4 | 15x12 | terminal | Briar's lessons; Geeta hands over the Indigo Disk |
| Classroom 3-2 | 15x12 | terminal | Amarys, after the story: teaches your ride to fly |
| School store | 11x9 | terminal | sells for **BP** (below) |
| Cafeteria | 21x15 | terminal | Drayton, usually eating. Four meals for BP: school pizza 50, smoothie 100, fries 50, set meal 150 |
| Dormitory | three rooms 9x8 | terminal | yours, Carmine's, Kieran's |
| League Club room | 21x15 | terminal | computer to spend BP on the biomes and on calling coaches; sofas; coaches stand here |

- **BP** come from small tasks (catch, photograph, walk, fight). *Ours*: a list of three tasks at a time.
- **Store prices** (BP): Ether 5, Max Ether 15; Elixir 20; Exp. Candy M 10, L 35; vitamins, PP Up 50; Max Revive, Max Elixir 60; Rare Candy 100; Dragon Scale, Up-Grade, Protector, Electirizer, Magmarizer, Dubious Disc 250; Metal Alloy 300; about 60 TMs at 10-70.
- **Gifts**: Indigo Style Card and Mark Charm (Cyrano). Synchro Machine (Synclaire, Central Plaza).
- **Coaches** (200 BP to call one; after the story): Geeta: Glimmora, Espathra, Chesnaught, Avalugg, Dragapult 84, Kingambit 85. Rika: Dugtrio, Whiscash, Camerupt, Torterra, Donphan, Clodsire 82-83. Raifort: Zoroark, Seviper, Grumpig, Malamar, Scizor, Gengar 80-81. Tyme: Kleavor, Lycanroc, Drednaw, Stonjourner, Coalossal, Garganacl. Jacq: Victreebel, Arcanine, Swalot, Mudsdale, Slowbro, Farigiraf. Carmine: Mightyena, Toucannon, Morpeko, Ninetales, Scrafty, Sinistcha 82-83. Nemona: Lycanroc, Kommo-o, a starter or two, Ribombee or Dusknoir, Pawmot 86, her starter 87. Cyrano: Zebstrika, Mandibuzz, Gothitelle 86, Emboar, Samurott, Serperior 87. Kieran again: Politoed, Dragonite 85, Grimmsnarl, Porygon-Z, Incineroar 86, Hydrapple 87.
  | Coach | Team | First prize |
  |---|---|---|
  | Katy | Spidops, Heracross, Forretress, Lokix 80, Araquanid, Ursaring 81 | 3 Sweet Herba |
  | Brassius | Breloom, Arboliva, Vileplume, Tsareena, Lilligant 80, Sudowoodo 81 | a phone case |
  | Iono | Kilowattrel, Electrode, Bellibolt, Luxray, Electivire 80, Mismagius 81 | a phone case |
  | Kofu | Pelipper, Veluza, Feraligatr, Wugtrio, Clawitzer 80, Crabominable 81 | 3 Spicy Herba |
  | Larry | Oinkologne, Tauros, Dudunsparce, Altaria, Flamigo 82, Staraptor 83 | 3 Salty Herba |
  | Ryme | Banette, Mimikyu, Golurk, Spiritomb, Houndstone 80, Toxtricity 81 | shoes |
  | Tulip | Farigiraf, Gardevoir, Espathra, Gallade, Delphox 80, Florges 81 | Starf Berry |
  | Grusha | Alolan Ninetales, Beartic, Frosmoth, Cetitan, Weavile 80, Altaria 81 | 5 Carbos |
  | Poppy | Copperajah, Bastiodon, Bronzong, Magnezone, Corviknight 82, Tinkaton 83 | 10 Rare Candy |
  | Hassel | Duraludon, Noivern, Haxorus, Dragalge, Dragonite 82, Baxcalibur 83 | a gesture |
  | Clavell | Oranguru, Abomasnow, Polteageist and two of Houndoom / Amoonguss / Gyarados 80, the third starter 81 | Clive's wig |
  | Saguaro | Pachirisu, Alomomola, Alcremie, Vespiquen, Goodra 80, Hatterene 81 | 3 Sour Herba |
  | Salvatore | Gothitelle, Honchkrow, Persian, Palossand, Alolan Sandslash 80, Raichu 81 | PP Up |
  | Dendra | Hitmontop, two Tauros, Medicham, Hawlucha 80, Hariyama 81 | 5 Protein |
  | Miriam | Hypno, Pincurchin, Meganium, Glalie, Eelektross 80, Toxapex 81 | a gesture |
  | Arven | Greedent, Cloyster, Scovillain, Toedscruel, Garganacl 82, Mabosstiff 83 | phone cases |
  | Penny | Umbreon, Vaporeon, Jolteon, Flareon, Leafeon 84, Sylveon 85 | 20 picnic picks |
  | Crispin | his League six, 82-84 (Blaziken 84) | |
  | Lacey, Amarys, Drayton | their League sixes, 83-85 | |

  The rest give: Rika Ability Patch, Tyme 3 Bitter Herba, Raifort Comet Shard, Jacq his glasses, Geeta gloves, Nemona Focus Sash. The eight leaders can be called at once; Poppy asks for 5 swaps made in the club room first, Clavell and Jacq 3, Miriam 3 and her friendship at the Academy, Geeta 8;
  Cyrano costs only 10 BP but asks for 10 swaps; Arven, Penny and Nemona come after Mochi Mayhem. Two coaches at most stand in the room at a time.

### 11.2 The Terarium
One round dome under a false sky, four climates in four quarters, a great Tera core hanging over the middle.
```
              POLAR BIOME (NW)      |      COASTAL BIOME (NE)
              its plaza: NW         |      its plaza: N / NW
              Chargestone Cavern    |      Torchlit Labyrinth
              (runs S into Canyon)  |
              ----------------- CENTRAL PLAZA -----------------
              CANYON BIOME (SW)     |      SAVANNA BIOME (SE)
              its plaza: SW         |      its plaza: SW
              Nature Preserve: mid  |      gate from the school: SE
```
Each quarter touches the Central Plaza and its two neighbours. Every gateway has a shutter that reads the seals on your pass, so the four open in one order: Savanna, Coastal, Central Plaza, Canyon, Polar (rows 55 to 59) [ours]. *Ours*: a seam of metal strip and lamps where snow stops and sand begins; the dome's glass wall as the outer edge of every map.

**Shapes, from the map picture (0-2000).** A round dome with a pink rock wall, cut in four by a white seam N-S (1000 east) and one W-E (1000 south). Gateways in the seams: Polar to Coastal at 655 south; Canyon to Savanna at 1325 and 1725 south; several between each N and S pair. Central Plaza (982,1023) is a tilted stack of white blocks.
The school itself is a round disc out at sea with a pier.
- **Polar**: a cold sea fills its N and middle (500-1000, 180-680) with ice islands at 704,327 (a landing point), 900,370 (a big ice mesa) and 680,510. Plaza 380,520 on the W shore. A round snow mountain fills the SW (top about 390,920) with a landing point near its peak. Inlets of pack ice at 650,700 and 930,870.
- **Coastal**: N island (1080-1550, 290-600) with the plaza at its W end (1165,365) and two beaches; main land (1000-1500, 570-990) with a sandy lake bowl fed by falls (1200-1400, 830-930), classroom 1238,776; E land (1480-1740, 530-880) with a lake in a hill bowl and the rest stop (1660,771). Bridges 1525,570 and 1235,660. SE beach 1530-1750, 850-990.
- **Canyon**: brown massifs W, N and E round turquoise water (330-650, 1200-1500); plaza on an island in it (483,1470); a fall like a dam (440,1510) to a lower lake; the Nature Preserve is a raised round green hill with a pond (660,1600), a long wooden bridge E of it (740,1625 to 850,1655). Rest stop 456,1092, classroom 858,1479. Round mesa E (890,1670).
- **Savanna**: dark swamps at 1540,1130; 1780,1170; 1160,1290; 1370,1330; 1430,1590. Curved cliffs N (1100-1480, 1000-1200) and W of the middle. Plaza white, shaped like a tortoise (1148,1630). Rest stop 1248,1098, classroom 1347,1274 [likely]. The school's gate is a stair in the dome wall by a pool, SE (1578,1556).
- **Meloetta** waits at 1380,749. Landing points that stand near blocks are not listed.
Every quarter has a **plaza** (League desk, healing, fast travel); an **outdoor classroom** (benches, blackboard, a counselor who gives a TM for 5, 10 and about 15 pupils beaten and five Ability Patches for all); one or two **rest stops** (healing, drinks machine, a tablecloth for 1000); and floating **Terarium blocks** with a prize on top (Gold Bottle Cap, Ability Patch, Stellar shard).
**Size** [ours]: each quarter 100x80, cut into two maps 100x40; Central Plaza 40x40; nine maps and two caves.
For 3000 BP a quarter is improved and old starters live there too (last in each wild list).

**11.2.1 Savanna Biome (SE).** Yellow grass, flat-topped trees, cactus, stacks of blocky rock W, swamps (E, NE, W, SE), a valley, curved walls of cliff N and W of the middle, small caves N, NW and S of the classroom. Rest stop 1 (Perrin waits there after the story), rest stop 2 NW; another in the SE by the way in.
- *Club pupils* (17, doubles): Carmela, two Pyroar 75; Julienne, Camerupt, Eelektross 75; Roux, Torkoal, Bellossom, Vileplume, Magmar 75; Imani, Exeggutor, Dodrio 75; Riley, Alcremie, Rabsca 75; Sophie, Blissey 74, Farigiraf, Araquanid, Rabsca 75; Michael, Shieldon, Vibrava 75; Tsukasa, Girafarig, Smeargle 75; Armin, Mandibuzz, Vibrava 75; Yuchen, Blitzle, Rotom, Vibrava 73; Sarah, Sandile, Krokorok 74, Krookodile 75; Chloe, Girafarig, Magmar 75; Kanade, Chansey, Tauros 75; Darius, Doduo, Vullaby 74; Kashif, Krookodile, Mandibuzz 75, Kleavor, Rhyperior 76; Yoshiki, Araquanid, Zebstrika 75; Kev, Scyther, Scizor 75.
- *Items*: TMs 221, 204, 218, 181, 067, 069, 074, 051, 185, 099, 153, 215, 088, 068, 229, 202, 007, 213, 130, 209, 205, 060, 118; Magmarizer, Protector. *Standing Tera*: Tauros 68, Vibrava 62, Rabsca 65, Magmar 66.
- *Wild*: Venonat, Venomoth, Doduo, Dodrio, Exeggcute, Exeggutor, Rhyhorn, Rhydon, Chansey, Blissey, Happiny, Scyther, Scizor, Electabuzz, Elekid, Magmar, Magby, Tauros, Girafarig, Farigiraf, Smeargle, Trapinch, Vibrava, Rotom, Blitzle, Zebstrika, Drilbur, Sandile, Krokorok, Deerling, Sawsbuck, Tynamo, Eelektrik, Rufflet, Braviary, Vullaby, Mandibuzz, Litleo, Pyroar, Dewpider, Bruxish, Rellor, Rabsca; Charmander, Totodile, Snivy, Fennekin, Rowlet, Sobble.
- *Fakemon* (ours, rare): Kangaloop, Raitora.

**11.2.2 Coastal Biome (NE).** Bright shallow sea, palms, white sand. A main land and two more (N, E) joined by bridges; beaches W (Galarica Twigs lie here), S and N; a lake S fed by many small falls; the highest fall W; the classroom has falls E of it; the rest stop is on the E land; a small cave W of the classroom.
- *Club pupils* (21): Tony, Luvdisc, Pikachu 75; Peter, Venomoth, Gothitelle 75; Felicia, Polteageist, Slowbro 75; Seth, two Minior 75; Vanessa, Cinccino, Krookodile 75; Yun Hee, Torkoal, Vigoroth 75; Daria, two Gloom, Vileplume 74; Marika, Slowbro, Slowking 75; Annie, Talonflame, Toucannon 75; Leo, Diglett, Grimer, Exeggutor 74; Mikkel, Rabsca, Alomomola, Torkoal 74, Flygon 75; Pietro, Seviper, Bruxish 75; Ian, Lanturn, Golem, Rhyperior, Eelektross 74; Lila, Dugtrio, Crabominable 75; Alyssa, Slowpoke 74, Slaking 75; Cia, Dugtrio, Exeggutor, Sandslash 74; Mana, Zangoose, Malamar, Meowstic, Whimsicott 74; Max, two Oricorio 75; Kaz, Smeargle, Muk 75; Satoru, Araquanid, Tentacruel 75, Alomomola, Kingdra 76; Nicholo, Tentacruel, Seadra, Bruxish 74.
- *Items*: TMs 206, 214, 215, 075, 063, 154, 058, 190, 138, 131, 203, 112, 194, 137, 125, 148, 094, 077, 121, 166, 142; Dragon Scale. A pupil weaves Galarica Cuffs and Wreaths from twigs. *Standing Tera*: Trumbeak 58, Bruxish 53, Seadra 50, Muk 75.
- *Wild*: Oddish, Gloom, Bellossom, Dugtrio, Diglett (Alolan, by the W cave), Tentacool, Tentacruel, Slowpoke, Grimer, Muk, Exeggutor (tall Alolan ones, N beach), Horsea, Seadra, Lanturn, Granbull, Slakoth, Vigoroth, Torkoal, Zangoose, Seviper, Luvdisc, Finneon, Lumineon, Cottonee, Whimsicott, Gothita, Gothorita, Alomomola, Fletchling, Fletchinder, Espurr, Meowstic, Inkay, Malamar, Pikipek, Trumbeak, Crabrawler, Dewpider, Araquanid, Comfey, Oricorio, Minior, Bruxish, Milcery; Bulbasaur, Chikorita, Mudkip, Froakie, Popplio, Grookey. (Middle stages of Gothita's and Fletchling's lines [unsure].)
- *Fakemon* (ours, rare): Corsoreef (water), Coribalis (water).
- **Torchlit Labyrinth** [ours 50x50, two floors]: a maze of torch-lit stone inside this quarter. Two ways in: at the head of a waterfall, then down stairs; and one on the S. A spiral ramp, a floor with four square stones, a wide crack that drops you a floor, a water path. TMs 144 (rock in the water), 145 (water path), 146 (cliff, E), 223 (cliffs below the upper way in), 106 (stairs above Granbull); PP Max, Max Ether, Bottle Cap, Carbos, Calcium, Iron, Rare Bone, Dusk, Dive and Nest Balls. *Standing Tera*: Granbull 77 (Luxury Balls). *Wild*: Diglett, Dugtrio, Slowpoke, Magmar, Magby, Smeargle, Blissey, Happiny, Slakoth, Numel, Camerupt, Torkoal, Zangoose, Seviper, Rotom, Gothita, Fletchling, Inkay, Pikipek, Dewpider, Araquanid, Minior, Chikorita. A few club pupils may stand here [teams not listed anywhere]. *Fakemon* (ours, rare): Dialith, Tactite.

**11.2.3 Canyon Biome (SW).** Red-brown walls, a river and pools far below, a giant rock bridge, one great waterfall. In the middle the **Nature Preserve**, a raised green lawn with a lake. A N mountain of black stone (Black Augurite; Kleavor), a NE mountain, a three-pointed cliff NW, rest stop N, classroom SW.
- *Club pupils* (13): Ramona, Hitmontop, Hitmonlee, Scrafty 75; Chun, Plusle, Minun 75; Seori, Hitmontop, Scrafty, Crabominable 74; Wayne, Polteageist, Gothitelle, Golurk 74; Danyo, Minior, Magnezone, Rotom, Golurk 74; Tsubasa, Skarmory, Rampardos, Scyther, Electivire 74; Yama, Magneton, Duraludon 74, Bastiodon 75; Anne, Hitmonlee, Hitmonchan 75; Dana, Cinccino, Whimsicott 75, Eelektross, Haxorus 76; Fiona, Sinistea, Milcery 75; Harry, Fraxure, Graveler 74; John, Meowstic, Gothitelle 75, Alcremie, Reuniclus 76; Art, Rhydon, Electabuzz 75.
- *Items*: TMs 219, 210, 220, 216, 049, 165, 117, 089, 112, 168, 150, 186, 196, 115, 141, 155, 064, 217, 104, 201, 139, 119, 149, 158, 161, 083, 160, 127; Electirizer. *Standing Tera*: Magneton 71, Hitmontop 65, Rhydon 71, Golurk; Stellar Electabuzz, Skarmory.
- *Wild*: Magnemite, Magneton, Hitmonlee, Hitmonchan, Hitmontop, Tyrogue, Horsea, Scyther, Scizor, Kleavor, Electabuzz, Chinchou, Lanturn, Girafarig, Skarmory, Plusle, Minun, Swablu, Altaria, Beldum, Metang, Cranidos, Shieldon, Rotom, Drilbur, Excadrill, Scraggy, Scrafty, Minccino, Cinccino, Sawsbuck, Alomomola, Joltik, Galvantula, Tynamo, Eelektrik, Axew, Fraxure, Golett, Golurk, Fletchling, Espurr, Meowstic, Malamar, Minior, Sinistea, Geodude, Graveler; Squirtle, Treecko, Turtwig, Tepig, Chespin, Litten.
- *Fakemon* (ours, rare): Jungore, Sharmor.

**11.2.4 Polar Biome (NW).** Snowfields, ice sheets, a cold sea with ice islands E and NE, a pool NW, a round mountain with caves that fills the SW, a valley between, two classrooms, a rest stop in the NW part, by the plaza or on the first ice island [unsure which].
- *Club pupils* (20): Craig, Rampardos, Bastiodon 68; Winter, Dewgong, Alolan Sandslash 68; Ray, Zebstrika, Magnezone 68; Eve, Duosion, Qwilfish 74; Apinya, three Minior, Golurk 73; Rebeccah, Duosion, Metang 75; Cecelia, Talonflame, Mandibuzz, Toucannon 75; Cindy, Duraludon, Golem, Kingdra 74, Galvantula 75; Rayford, Qwilfish, Dewgong 75; Sam, Dewgong, Sandslash 75, Lanturn, Lapras 76; Alex, Seel, Vulpix, Sandshrew, Crabominable 73; Hank, Slaking, Smeargle 75, Comfey, Blissey 76; Marci, two Snubbull 74, Granbull 75; Cathy, two Granbull, two Cinccino 73; Elli, Ninetales, Sandslash, Crabominable 74; Fleur, Meowstic, Magnezone, Scizor 75; Theo, Krookodile, Porygon2, Golurk, Galvantula 74; Soran, Rotom, Golurk 75; Joseph, Metang, Porygon 75; Anthony, Ninetales, Rotom, Alcremie 74. (Sandshrew, Vulpix and theirs are the Alolan ones.)
- *Items*: TMs 222, 209, 212, 087, 013, 135, 078, 143, 129, 208, 193, 059, 030, 140, 187, 034, 093, 108, 220, 107, 224, 052, 128; Dubious Disc. *Standing Tera*: Golurk 77, Dewgong 74, Abomasnow 69, Duraludon 70, Lapras 77, Reuniclus 75, Metang 64.
- *Wild*: Sandshrew and Vulpix (Alolan), Magnemite, Magneton, Seel, Dewgong, Rhydon, Horsea, Lapras, Porygon, Snubbull, Granbull, Qwilfish, Hitmontop, Elekid, Plusle, Minun, Numel, Camerupt, Beldum, Metang, Finneon, Snover, Abomasnow, Rotom, Drilbur, Minccino, Solosis, Duosion, Joltik, Tynamo, Axew, Cubchoo, Beartic, Golett, Golurk, Crabominable, Minior, Sinistea, Milcery, Duraludon; Cyndaquil, Torchic, Chimchar, Piplup, Oshawott, Scorbunny.
- *Fakemon* (ours, rare): Pufluff, Titanice.

**11.2.5 Central Plaza.** A raised hub of blocks and ramps under the core, alcoves, rooms inside its N wall, a hidden one under the NE (TM228). TMs 171, 074, 053; three Rare Candies. Synclaire hands out the **Synchro Machine** (walk about as your own POKeMON). Carmine's double: Mightyena, Toucannon, Scrafty 74, Sinistcha 75. No wild POKeMON.

**11.2.6 Chargestone Cavern** [ours: two floors 50x40]. Glowing, sparking blue stones as big as houses. It joins Canyon (mouths in the NE and near the plaza, S and E) to Polar (mouths E, NE, NW). Holes in the W of the top floor drop you to the lower one. A drinks machine. No trainers.
- *Items, top*: TM136 (main hall), TM086 (S), Metal Alloy (behind the giant stone in the middle), Dusk Balls, Zinc. *Below*: TM126 (under the W hole), TM210 (E), Protein (N chamber), Iron (S corridor), Carbos (SE), PP Max, Ultra Ball. Also Exp. Candy XL, TM211, Ether [floor unsure].
- *Standing Tera*: Eelektross 77, Porygon 60. *Wild*: Magnemite, Magneton, Electabuzz, Elekid, Porygon, Scizor, Plusle, Minun, Beldum, Metang, Rotom, Drilbur, Excadrill, Joltik, Galvantula, Tynamo, Eelektrik, Golett, Golurk, Crabrawler, Crabominable, Minior.
- *Fakemon* (ours, rare): Slothohm, Monohm.

### 11.3 The BB League
The source allows any order. **Ours is one** (rows 56 to 60): Crispin, Lacey, Carmine's double on the Central Plaza, Amarys, Drayton, then Kieran. 50 BP to sit a trial; every fight is a double; ask at that quarter's plaza.
| | Where, type | Trial | Team | Prize |
|---|---|---|---|---|
| **Crispin**, a cook on fire | Savanna, Fire | gather ingredients by beating Julienne, Carmela and Roux and by swapping food with pupils, then make one very hot sandwich | Talonflame, Rotom (Heat) 77, Magmortar, Exeggutor, Camerupt 78, Blaziken 79 | 12,640; TM207 |
| **Lacey**, prim, forever judging right and wrong | Coastal, Fairy | five questions: where Pikachu keeps its power (cheeks); what Venonat's radar is (eyes); the true antique Sinistea (a dark mark beneath); follow one pink Minior in a shuffle; Granbull's pillow (belly) | Whimsicott, Granbull 78, Galarian Slowbro, Primarina, Alcremie 79, Excadrill 80 (as Fairy) | 12,800; TM227 |
| **Amarys**, exact to the second | Canyon, Steel | fly a timed ring course; Magnemite rings add seconds; a herb lets your ride fly for it | Alolan Dugtrio, Skarmory 78, Empoleon, Reuniclus, Scizor 79, Metagross 80 | TM225 |
| **Drayton**, lazy and clever | Polar, Dragon | beat Winter, Ray and Craig using only POKeMON caught in the Terarium; he pays your fee | Dragonite, Flygon 78, Haxorus, Sceptile, Kingdra 79, Archaludon 80 | TM226 |
| **Kieran**, Champion | show four seals at the desk by the entrance gates; he waits in the club room [ours] | none | Politoed, Dragonite 80, Incineroar, Porygon-Z, Grimmsnarl 81, Hydrapple 82 (as Fighting) | 19,680; Master Ball |

Swap chain for Crispin, if wanted: potato salad for onion, cucumber and ham; cucumber for chili sauce; ham with oil for a jalapeno; vinegar for mustard; egg for chorizo; a riddle whose answer is mayonnaise gives egg, oil and vinegar.
*Ours*: Amarys' course is a ride along the canyon ledges with jumps over the gaps, against a clock.
**Kin.** Lacey is the daughter of Unova's Clay: Cyrano says her father is a Gym Leader, and both keep an Excadrill; most pages name Clay outright, one only calls it likely. That Drayton is the grandson of its Drayden is held by fans; only a fan wiki was found to say it [likely]. *Ours*: Lacey says only that her father leads a Gym far away, and Drayton that his grandfather is strict; neither asks whether you have met them, so the lines read right before UNOVA and after it.

### 11.4 The Indigo Disk, scene by scene
1. Cyrano comes looking for an exchange pupil; Briar has put your name forward.
2. The deck, the lift down. **Lacey** tests you in the entrance hall. Briar's class: Terastal light, and her forebear's book on the deepest part of Area Zero.
3. The Terarium and its tasks. **Carmine** finds you: Kieran came out of his room a changed boy, trained without sleep, took the Championship and now rules the club harshly.
4. **Drayton**, whom Kieran unseated, pays your way into the League so that someone will stop him.
5. **Four trials**: Crispin, Lacey, then Carmine's double on the Central Plaza (she sends off the pupils who keep the way on), Amarys, Drayton.
6. **Kieran.** He built everything to beat you and still loses. He has nothing to say.
7. **Geeta** and Briar plan an expedition with you, Kieran and Carmine. Geeta gives you the Indigo Disk, the key to the lab's lift.
8. **Area Zero** again: Zero Lab, and the lift down past where it stopped before. The **Underdepths** (4.24): stone bridge, Stellar Glimmora 78; crystal wall, Stellar Noivern 78; great room, Sandy Shocks or Iron Thorns 79; spiral; crystal trees, Garganacl 80. Kieran fights you there (80-82), then runs ahead: he wants to be first, once.
9. The lowest chamber: **Terapagos** asleep in crystal. Kieran throws his Master Ball, then makes it show its full power, and it loses control.
10. You fight it; then its **Stellar** form, with Kieran at your side (Hydrapple 82) and Carmine helping (Sinistcha 75).
11. Quiet. Kieran says aloud that he was jealous. Catch Terapagos, 85.
12. The way up. The two ask to be friends from the start again. Credits.

**After**: Briar's Book is printed; take Terapagos to Crystal Pool, and the light opens for a moment on **the true Professor** in another time, who speaks with you and trades a book. All four and Kieran can be fought again; Amarys gives your ride flight; coaches come; Snacksworth starts handing out treats (section 9); Perrin's Paradox photographs, for 200 in the local dex (section 9); Eri with Giacomo, then Mela, have scenes at the Paldean Academy.

---

## 12. TM numbers
Areas above list their TMs by number. 001-171 are the main game's, 172-201 came with Kitakami, 202-229 with Blueberry. A move our battle engine does not have needs a stand-in.

001 Take Down, 002 Charm, 003 Fake Tears, 004 Agility, 005 Mud-Slap, 006 Scary Face, 007 Protect, 008 Fire Fang, 009 Thunder Fang, 010 Ice Fang, 011 Water Pulse, 012 Low Kick, 013 Acid Spray, 014 Acrobatics, 015 Struggle Bug, 016 Psybeam, 017 Confuse Ray, 018 Thief, 019 Disarming Voice, 020 Trailblaze, 021 Pounce, 022 Chilling Water, 023 Charge Beam, 024 Fire Spin, 025 Facade, 026 Poison Tail, 027 Aerial Ace, 028 Bulldoze, 029 Hex, 030 Snarl, 031 Metal Claw, 032 Swift, 033 Magical Leaf, 034 Icy Wind, 035 Mud Shot, 036 Rock Tomb, 037 Draining Kiss, 038 Flame Charge, 039 Low Sweep, 040 Air Cutter, 041 Stored Power, 042 Night Shade, 043 Fling, 044 Dragon Tail, 045 Venoshock, 046 Avalanche, 047 Endure, 048 Volt Switch, 049 Sunny Day, 050 Rain Dance,
051 Sandstorm, 052 Snowscape, 053 Smart Strike, 054 Psyshock, 055 Dig, 056 Bullet Seed, 057 False Swipe, 058 Brick Break, 059 Zen Headbutt, 060 U-turn, 061 Shadow Claw, 062 Foul Play, 063 Psychic Fangs, 064 Bulk Up, 065 Air Slash, 066 Body Slam, 067 Fire Punch, 068 Thunder Punch, 069 Ice Punch, 070 Sleep Talk, 071 Seed Bomb, 072 Electro Ball, 073 Drain Punch, 074 Reflect, 075 Light Screen, 076 Rock Blast, 077 Waterfall, 078 Dragon Claw, 079 Dazzling Gleam, 080 Metronome, 081 Grass Knot, 082 Thunder Wave, 083 Poison Jab, 084 Stomping Tantrum, 085 Rest, 086 Rock Slide, 087 Taunt, 088 Swords Dance, 089 Body Press, 090 Spikes, 091 Toxic Spikes, 092 Imprison, 093 Flash Cannon, 094 Dark Pulse, 095 Leech Life, 096 Eerie Impulse, 097 Fly, 098 Skill Swap, 099 Iron Head, 100 Dragon Dance,
101 Power Gem, 102 Gunk Shot, 103 Substitute, 104 Iron Defense, 105 X-Scissor, 106 Drill Run, 107 Will-O-Wisp, 108 Crunch, 109 Trick, 110 Liquidation, 111 Giga Drain, 112 Aura Sphere, 113 Tailwind, 114 Shadow Ball, 115 Dragon Pulse, 116 Stealth Rock, 117 Hyper Voice, 118 Heat Wave, 119 Energy Ball, 120 Psychic, 121 Heavy Slam, 122 Encore, 123 Surf, 124 Ice Spinner, 125 Flamethrower, 126 Thunderbolt, 127 Play Rough, 128 Amnesia, 129 Calm Mind, 130 Helping Hand, 131 Pollen Puff, 132 Baton Pass, 133 Earth Power, 134 Reversal, 135 Ice Beam, 136 Electric Terrain, 137 Grassy Terrain, 138 Psychic Terrain, 139 Misty Terrain, 140 Nasty Plot, 141 Fire Blast, 142 Hydro Pump, 143 Blizzard, 144 Fire Pledge, 145 Water Pledge, 146 Grass Pledge, 147 Wild Charge, 148 Sludge Bomb, 149 Earthquake, 150 Stone Edge,
151 Phantom Force, 152 Giga Impact, 153 Blast Burn, 154 Hydro Cannon, 155 Frenzy Plant, 156 Outrage, 157 Overheat, 158 Focus Blast, 159 Leaf Storm, 160 Hurricane, 161 Trick Room, 162 Bug Buzz, 163 Hyper Beam, 164 Brave Bird, 165 Flare Blitz, 166 Thunder, 167 Close Combat, 168 Solar Beam, 169 Draco Meteor, 170 Steel Beam, 171 Tera Blast, 172 Roar, 173 Charge, 174 Haze, 175 Toxic, 176 Sand Tomb, 177 Spite, 178 Gravity, 179 Smack Down, 180 Gyro Ball, 181 Knock Off, 182 Bug Bite, 183 Super Fang, 184 Vacuum Wave, 185 Lunge, 186 High Horsepower, 187 Icicle Spear, 188 Scald, 189 Heat Crash, 190 Solar Blade, 191 Uproar, 192 Focus Punch, 193 Weather Ball, 194 Grassy Glide, 195 Burning Jealousy, 196 Flip Turn, 197 Dual Wingbeat, 198 Poltergeist, 199 Lash Out, 200 Scale Shot, 201 Misty Explosion,
202 Pain Split, 203 Psych Up, 204 Double-Edge, 205 Endeavor, 206 Petal Blizzard, 207 Temper Flare, 208 Whirlpool, 209 Muddy Water, 210 Supercell Slam, 211 Electroweb, 212 Triple Axel, 213 Coaching, 214 Sludge Wave, 215 Scorching Sands, 216 Feather Dance, 217 Future Sight, 218 Expanding Force, 219 Skitter Smack, 220 Meteor Beam, 221 Throat Chop, 222 Breaking Swipe, 223 Metal Sound, 224 Curse, 225 Hard Press, 226 Dragon Cheer, 227 Alluring Voice, 228 Psychic Noise, 229 Upper Hand.

---

## 13. Counts, doubts, thin places

### 13.1 Counts by kind
| Kind | Number | Which |
|---|---|---|
| Paldea: towns and cities | 12 | Cabo Poco, Los Platos, Mesagoza, Cortondo, Artazon, Levincia, Cascarrafa, Porto Marinada, Medali, Montenevera, Alfornada, Zapapico |
| Paldea: numbered province areas | 15 | South 6, West 3, East 3, North 3 |
| Paldea: other open land | 7 | Poco Path, Asado Desert, Casseroya Lake, Socarrat Trail, Glaseado Mountain, Dalizapa Passage, Tagtree Thicket |
| Paldea: named caves | 2 | Inlet Grotto, Alfornada Cavern; others have no name |
| Paldea: seas | 4 | South, West, North, East |
| Paldea: League, Academy, Zero Gate | 3 | the school is Naranja Academy in S, Uva Academy in V: one building |
| Area Zero | 7 levels | with Research Stations No. 1 to 4, Zero Lab, the Underdepths |
| Paldea: gyms / titans / Star bases | 8 / 5 / 5 | the bases: Segin, Schedar, Navi, Ruchbah and Caph Squad's Base |
| Paldea: Ruin shrines / stakes / Sights | 4 / 32 / 10 | |
| Kitakami places | 18 | 1 town, 1 festival ground, 1 plaza, 8 open lands (Kitakami Road, Apple Hills, Reveler's Road, Wistful Fields, Paradise Barrens, Kitakami Wilds, Mossfell Confluence, Fellhorn Gorge), 1 forest, 1 mountain with 4 places on or in it (Oni's Maw, Dreaded Den, Infernal Pass, Crystal Pool), 1 cave more (Chilling Waterhead) |
| Kitakami Wonders / signboards / Ogre Clan | 6 / 3 / 8 | |
| Blueberry: school places | 8 kinds | deck, hall, 2 classrooms, store, cafeteria, dormitory (3 rooms), club room |
| Blueberry: Terarium | 4 quarters, 1 plaza, 2 caves | the outdoor classrooms are the Savanna, Coastal, Canyon and Polar Plaza; 71 club pupils (17 + 21 + 13 + 20) |

### 13.2 Unsure
- Names set to landing points marked [likely] in 1.7, and stakes 1 and 8 of Chien-Pao's (which is which), 2 of his (likely).
- Levels of the Ogre Clan by one: only Raikiri's Luxray differed between pages.
- Whether the spiral hill at 2810,4200 is Spiral Mountain.
- Town plans below the size of a block: the plans here give streets, plazas, water and the big buildings, not each house.
- Colours read from a map picture: the white of Infernal Pass, Alfornada's roofs. A photograph of the place itself should settle them before tiles are chosen.
- At which herb Mabosstiff first opens his eyes, and at which he stands.
- Drayton's kinship with Drayden (likely).
- The price of Exp. Candy M in the Blueberry store (10 by one page; the first notes had 50).
- Polar's rest stop: by the plaza or on the ice island.
- Some colours of Star bases and of Kitakami are ours, marked so.
- What Reveler's Road's and Oni Mountain's TM lists share: pages count cave items under the mountain too.
- Pages differ by one level on Harrington's Hattrem (48 or 49) and on Youssef's Shroodle (30 or 31).
- Found on one page only: at which Research Station the Book lies; that Drayton gives TM226.
- Alonso and Diego, two of Levincia's gym trainers, are not on the second page read; Marti and Michael are.

### 13.3 Thin
- **Insides**: homes, gyms' lobbies, most of the Academy, Blueberry's rooms: we know what is there, not how it is laid out.
- **People with small lines**: names and trades are few outside the story.
- **Hidden items**: listed by area, with exact spots only for some caves.
- **Wild POKeMON** are lists by place, seldom by method or hour; the source has no tall grass, so grass, water and cave must be shared out by kind.
- Trainers in Torchlit Labyrinth: no list found.
- Not looked into: Tera raid dens, sandwich recipes, prices in every clothes shop. None is needed for the ground.

### 13.4 For the owner to decide
The list, with our default for each, is at the top of this file.

### 13.5 What the check did
- Place lists of all three lands held against other pages (three each for Paldea and Kitakami, two for the Blueberry Academy): no place was missing.
- Every join read both ways; the wrong ones corrected (Artazon and South Area Five; South Area Five and East Area One; Levincia; North Area One; Socarrat's E end; Kitakami's sea, which does not exist; Loyalty Plaza; Infernal Pass; Dreaded Den).
- Over 40 facts read again on pages the first notes did not use: teams and levels of the eight leaders and their second teams, the five Star bosses, the Elite Four, Geeta, Nemona's fights, Clavell, the Ogre Clan and Blueberry's four; the gyms' trainers and prizes; Medali's dish; the slope's time; the titans' herbs, helpers and skills; version-only POKeMON.
- **A second check (2026-12-29).** Against a list of 84 location names: every land area, town, cave and sea was here; only names were missing (the five Squad's Bases, Uva Academy, the four biome plazas), now in 5.3 and 13.1.
  East Area Two had no wild list; it has one now. Eleven joins of Paldea and a few of Kitakami stood on one side only; now on both. No place had a fakemon; every place with a wild list has at least one now. Natives without a wild line have homes (9.1).
  Over 30 facts read again (leaders, titans, Star bosses, Elite Four, Geeta, Nemona, Kieran, the legends): no error found.

---

## 14. Pages used
**Read in full or part**
- serebii.net/pokearth/paldea/: southprovinceareaone, -two, -three, -four, -five, -six; westprovinceareaone, -two, -three; eastprovinceareaone, -two, -three; northprovinceareaone, -two, -three; cabopoco, pocopath, inletgrotto, losplatos, mesagoza, naranjaacademy, asadodesert, casseroyalake, glaseadomountain, socarrattrail, tagtreethicket, dalizapapassage, alfornadacavern, cortondo, artazon, levincia, cascarrafa, portomarinada, medali, montenevera, alfornada, zapapico, pokemonleague, areazero, zerolab, and the four Paldean seas
- serebii.net/pokearth/kitakami/: index, mossuitown, kitakamiroad, applehills, loyaltyplaza, reveler'sroad, kitakamihall, onimountain, oni'smaw, dreadedden, infernalpass, crystalpool, chillingwaterhead, wistfulfields, paradisebarrens, kitakamiwilds, timelesswoods, mossfellconfluence, fellhorngorge
- serebii.net/pokearth/terarium/: blueberryacademy, savannabiome, coastalbiome, canyonbiome, polarbiome, centralplaza, torchlitlabyrinth, chargestonecavern
- serebii.net/scarletviolet/: pathoflegends, starfallstreet, stakes, tm, victoryroad, mochimayhem, academyacetournament, snacksworthlegendary
- thonky.com/pokemon-scarlet-violet/: south-province-area-one, beginning-the-game, get-ready-for-school, the-academy, stony-cliff-, open-sky-, lurking-steel-, quaking-earth- and false-dragon-titan, the eight gym pages, dark-, fire-, poison-, fairy- and fighting-crew-base, after-five-team-star-badges, after-five-titan-badges, the-way-home, champion-assessment, post-game, the-teal-mask-beginning, mossui-town, festival-of-masks, revelers-road, the-loyal-three-and-ogerpon, bloodmoon-beast, the-indigo-disk-beginning, terarium, crispin-, amarys-, lacey- and drayton-of-the-elite-four, the-championship-match, briars-expedition, indigo-disk-post-game, snacksworths-snacks, perrins-photos
- sirusgaming.com (stake locations); rpgsite.net (feature 13532); pokemondb.net (pokebase 417227, the ten Sights); outsidergaming.com (Nemona's battles); pokestop.io (South Province, Area One); ggrecon.com and nintendolife.com (Ogre Clan)
- For the check: pokemondb.net (location; scarlet-violet/gymleaders-elitefour); serebii.net/scarletviolet: exclusives, leagueclub, leagueclubcoaches, kitakamiogreclan, and the map pictures and marks of Paldea, Kitakami and the Terarium; wikidex.net (Paldea, Noroteo, Academia Arandano); pokewiki.de (Kitakami, Terarium); pokepedia.fr (Septentria);
  dittobase.com (Nemona and every coach); gamewith.net and dbltap.com (Nemona); dexerto.com (Lacey)

**Seen only as extracts in search results** (these sites refused, or were not opened)
- Bulbapedia: Paldea, its towns and areas, Ten Sights of Paldea, Zero Gate, Area Zero, Zero Lab, Ruin Shrines, Titan POKeMON, Herba Mystica, Team Star, Naranja and Uva Academies, Iron Boulder, Kitakami, Kitakami Road, Oni's Maw, Six Wonders of Kitakami, Kitakami Ogre Clan, Terarium, the four Biomes, Chargestone Cavern, Torchlit Labyrinth, Snacksworth
- Siliconera, Fanlore, Game8, Holdtoreset, Game Rant, Gamepur, Gameranx, Prima Games, Pro Game Guides, Marriland, Gamer Guides, Gamers Heroes, GameSpot, GamesRadar, Nintendo Wire, Charlie Intel, Dbltap, Samurai Gamers, Dot Esports, PowerPyx, Twinfinite, Ludo, Wikipedia

**Paldea is open (2 January 2027; Mike: "Yes, upload, merge and open Paldea").** The captain sails to CABO POCO once SINNOH's League is won, the fly map has its page of 43 places, and the dex has a page for 906 to 1025. Its 32 legendaries are met at home; 27 of them left HOOPA's rings, and whoever caught one there keeps it. Twelve walks play the whole story (`paldea_walk_1` to `12`).
