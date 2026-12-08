# b333ps simulator: the landmarks and monuments

Owner, 2026-12-07: "I want to improve the game by giving it greater fidelity to actual Rhode Island. I want the buildings to look closer to truth. I want you to look up all the landmarks & monuments in these areas so you can model them correctly."

## What was built

- Every landmark below was looked up (2026-12-07) and is modelled in code after the real one: `b333ps/js/landmarks.js` (the models), `landparts.js` (the kinds of building: a church, a mill, a tower, a hall with a portico, a house, a column, a statue, a fountain) and `shapes.js` (blocks, roofs, drums, domes, spires, bars, arches).
- Where each stands is `tools/b333ps_landmarks.mjs`, in real latitude and longitude; `node tools/b333ps_roads.mjs <region> --landmarks` writes them into the region's map without touching its streets.
- The city's plan (`citymap.js`) puts each as near its real place as there is room, the biggest first; one with a `face` looks the way the real one does. A bridge, the barrier and the arch are *props*: they stand exactly where they are, over the road or in the river, and nothing can hit them.
- **Scale.** The map is the real one at 0.42 of its size, but a car is a car. So a landmark is drawn at about half its real footprint and about six tenths of its real height (downtown Providence, where there is least room, a little smaller on the ground). What is kept true is its shape, its colours and what it is known by.
- **The rivers are as wide as the real ones** (owner, 2026-12-08: "Fix it"; they were all 26 m). `tools/b333ps_rivers.mjs` reads OpenStreetMap's outlines of the water and the coast, moves each river's line to the middle of its water and measures half the width every 20 m; the map file keeps it as `banks`, and `water.js bankDist` is how far a point is from the water's edge. At the maps' 0.42 scale: the Seekonk is about 100 to 150 m across, the harbour off India Point up to 250 m, the Blackstone at Slater Mill about 15 to 20 m, the Woonasquatucket and Moshassuck 8 m. What it does not do: the water is drawn evenly either side of one line, so a cove or a ragged bank is smoothed to what fits inside it (the rivers come out a little narrower than true, never wider); ponds that no river runs through are not drawn (Scott Pond, Mashapaug Pond); a river with no water outlined on the map is 8 m. The bridge models were sized for the old river: the stone arches of the old Washington Bridge and the Crook Point trestle do not reach bank to bank.
- A name floats over each, shown only from near by (a building from 260 m, a statue from 110 m), and hidden behind whatever stands in front of it.

## The ordinary buildings (built after the landmarks, the same day)

- Every house and shop that is not a landmark has a *style*: what really stands in that part of that town (`b333ps/js/homes.js`, from the "ordinary building stock" sections of the research below). Its *kind* is unchanged, and is all the game's rules read: a `decker` is somewhere people live, a `shop` a place of business.
- Homes: a triple-decker with its three stacked porches and its bay, a two-family with its gable to the street, a workers' cottage, a bungalow, a Cape, a ranch, a clapboard colonial, a Victorian with a tower, a brick or Tudor house. Shops: the brick block (as it was drawn before), a one-storey plaza set back behind its parking, a downtown office of stone or glass, a brick loft.
- Each region has its own mix, and neighbourhoods about a landmark have theirs: Kent Heights is Capes and ranches; Watchemoket two-families and cottages; Benefit Street colonials; Broadway Victorians; Federal Hill three-deckers; Quality Hill big old houses; Oak Hill brick and Tudor; the Jewelry District lofts; downtown Providence offices.
- The siding colours are the researchers' general knowledge, not surveyed (they said so).

## What is modelled as it stands in December 2026, not as people remember it

- **McCoy Stadium** came down in spring 2025: the site is the new Pawtucket High School going up (steel frame, crane, fence).
- **The westbound Washington Bridge** was demolished by December 2025: the new one is piers and a crane on a barge beside the one bridge that carries everything. The 1930 arches beside it are the George Redman Linear Park.
- **Crook Point** is still stuck up at 64 degrees. **Memorial Hospital** is shut and boarded. **The old Pawtucket railway station** is derelict.
- **Left out because they are gone or could not be confirmed standing:** the Leroy Theatre (1997), Trinity Church in Pawtucket (burned 2005), the Conant Thread mills (burned 2020), the India Point railway bridge (2023).
- **The Apex pyramid is back** (owner, 2026-12-08: "Put the apex pyramid back"). The white pyramid and red sign came down in March 2025; it is modelled as it stood before, on the lot between Main Street and I-95 (its place is approximate), and named as the owner named it.
- **A real business's name is not used for a landmark** (the game keeps every real brand in brands.js): the comedy club is "the old bank at the bridge", the soccer ground "the stadium at Tidewater Landing", the hotel "the hotel tower".

## The second wave (owner, 2026-12-08: "Continue with another wave of landmark focused improvement")

- **Every bridge reaches from bank to bank.** The rivers had been made as wide as the real ones and the bridges left as long as they were: the Crook Point trestle stood 47 m long in 160 m of water, the old Washington Bridge's arches 60 m in 84 m, the Hurricane Barrier 19 m to one side of its river. A model marked `span` is now moved by the city's plan (`citymap.js spanOf`) to the middle of its water, measured along its own length, and told half that width (`b.span`) and how wide its road is (`b.road`); the ones that can be longer draw themselves that long (the Redman park gets as many arches as it needs, Crook Point a stone pier every 9 m out to each bank). A bridge longer than its water stays as long as it was: the real ones run on over their banks.
- **Six more bridges.** The Henderson Bridge and the Washington Bridge were only names: they are parapets, piers' heads, lamps and (on I-195) sign gantries now. In Pawtucket the Main Street Bridge (1858, two granite arches) and the Roosevelt Avenue Bridge; in Providence the four downtown river bridges of 1996 (Crawford, College, Steeple, Exchange Streets), one model. A road bridge's road is the map's, level with the land: what is modelled is what is seen from the road and from the bank.
- **66 more models, 71 more landmarks** (211 in all: 55, 117, 39), all from the research below that the first wave had left out: Pawtucket's mills north and south (Lebanon Mill, the Central Falls mills, the Brown machine shop, the Phillips wire works), churches, the amphitheatre; Providence's financial district (the Custom House, the Banigan and Union Trust buildings), Downcity (the Shepard store and its clock, Trinity Rep, the Public Library, the old Journal Building), Memorial Park's three other memorials, the WaterFire braziers in the river, Benefit Street's houses, Brown's buildings (List, the Rock, Annmary Brown, the Lindemann, Meehan, Pembroke), Broadway, Smith Hill; East Providence's schools, fire and police stations, the boat club, the old dock pilings, Fort Hill.
- **What was left out, and why:** a thing whose look and standing were both unconfirmed (the Blackstone Valley Visitor Center, East Providence's Masonic Temple, St. Patrick's and Our Lady of Loreto, the Met Links club house); a thing named for a business (the brewery by India Point, the YMCA, the insurance and lottery towers of Capital Center, the children's hospital); St. Mary's on Broadway (10 m from the map's edge); Bold Point's stage (a summer one, and the game's day is in December); the Red Bridge's abutments.
- **Modelled though the look was not sourced** (said in each model's comment too): Our Lady of Consolation's materials, the veterans' monument, the Fort Hill marker, East Providence's Central Fire Station, the new Martin Middle School, the Narragansett Boat Club's cladding, Temple Beth-El's roof, Lincoln School, Women & Infants Hospital, the Henderson Bridge's spans. Approximate places: the Safe Deposit Building, Veterans Memorial Park, Shepard's clock, the WaterFire braziers (one run of seven between College and Crawford Streets, of 86 in all), Agawam Hunt's club house, the pilings.

## The land (owner, 2026-12-08: "Draw those missing ponds & continue to improve & add detail to the environment")

- **The ponds.** `tools/b333ps_land.mjs` reads OpenStreetMap's outlines of the water; every piece that no river of the map runs through is a pond (`ponds` in each map: 1 in Pawtucket, none in Providence's box, 12 in East Providence, Jones Pond and Blackstone Pond among them). A pond is water like the river: `water.js bankDist` counts it, so a car goes in, Beeps is stopped at its edge, and nothing is built or planted in it. Smaller than 70 square metres of game ground is left out.
- **The greens.** Parks (golf courses and playgrounds with them), cemeteries, playing fields with their sport, and woods (`greens`: 86 parks, 6 cemeteries, 62 fields, 67 woods). No house or shop is built on one; a landmark may stand in one. The names are not kept: some parks are named for a business.
- **What is drawn.** Each green is its own colour of grass (`land.js`, `city.js`); a field is mown and marked out for its sport (a diamond's infield, foul lines, bases and backstop; a football field's yard lines and uprights; a soccer field's boxes, circle and goals; a court's lines, hoops or net). A wood is trees 9 m apart, a park's lawns 17 m, a cemetery 24 m; a cemetery has rows of headstones and an iron fence; a park has benches; a pond has reeds, rocks and a few ducks, and the rivers' banks have reeds and rocks away from the streets. All of it is drawn only: nothing is solid.
- **What it cost.** Pawtucket has 1,898 buildings (2,032 before: the cemeteries and parks had been streets of houses), Providence 2,525, East Providence 1,478. The towns' layouts shifted again; saves are not touched.
- **Not done:** an island in a pond or a clearing in a wood (a hole in an outline is not cut out); the paths inside a park; a pond cut off by the map's edge has a shore along the cut. The marking of a field is by its sport and its outline, not from a photograph of it.

## The third wave (owner, 2026-12-08: "Do another pass for more monuments and landmarks")

- **39 more models, 40 more landmarks** (251 in all: Pawtucket 69, Providence 134, East Providence 48), from what the research below still had unbuilt.
  - Pawtucket: the Kinyon-McDevitt and Beswick buildings, the Summer Street stables, the old Boys Club, the Kennedy tower, the Unknown Soldier's Monument, St. Joseph's church and school, the Slater Cotton, Union Wadding and Gage mills, the burned Conant Thread mills, the paper box factory, the Fifth Ward Wardroom, the Foster-Payne House.
  - Providence: the Brick Schoolhouse, the Candace Allen House, the Granoff Center, the Engineering Research Center, Wheeler School, the Fox Point Veterans Memorial, the Community Boating Center, the Public Safety Complex, the Purifier House, the rubber works lofts and the arts center on Valley Street, the Richmond Fountain, the lunch wagon by City Hall, the stone machine shop, and three statues (Ebenezer Knight Dexter, Marcus Aurelius, Mayor Doyle).
  - East Providence: the Red Bridge's east abutment, the gatehouse on its west one, Crook Point's approach viaduct, the empty pedestal in Witherby Park, the parkway overlook, the disused track by the tanks, Providence Country Day School, Whiteknact and Orlo Avenue schools.
- **From memory, not from a source** (said in each model's comment): the three statues (that they exist, what they are, and where); the look of the Granoff Center, the Engineering Research Center, the Community Boating Center and the Public Safety Complex.
- **The look was not found, so a plain stand-in was built:** St. Joseph's church (its school is sourced), the Fox Point Veterans Memorial, Providence Country Day School, the two elementary schools (one model for both). Which of the Conant Thread mills still stand was not found either.
- **Approximate places:** the stables, the Kennedy tower, the Unknown Soldier's Monument, the Slater Cotton, Union Wadding and Gage mills, the stone machine shop, the three statues, the Red Bridge's abutment.
- **Left out:** the Hope Block (no room near its place: it landed 150 real metres off, in the national memorial's park); the home plate marker at McCoy (the school's building site is on it); the Lonsdale Avenue railway bridge, East Providence's Masonic Temple and Second Baptist Church, the Portuguese and Cape Verdean clubs (standing or look unconfirmed); things named for a business (the hotels, the plazas, the brewery, the children's hospital).
- The business that runs the lunch wagon is not named.

## The railway, the paths and the side streets (owner, 2026-12-08: "Let's make some more improvements")

- **The railway.** `tools/b333ps_land.mjs` now reads OpenStreetMap's running lines too (`rails` in each map: 10 in Pawtucket, 11 in Providence, 2 in East Providence; not the yards and sidings, nor what is in a tunnel). A track beside a longer one is drawn as that line's second track, on one bed. Each line is a bed of stone with its rails, drawn over the water and under the streets. The lines that have overhead wires (the main line through Pawtucket and Providence) have a mast every 42 m with the wire going on to the next. No house or shop is built on the railway and no tree grows on it; it is a dashed grey line on the corner map. It is drawn only: a car drives over it, and no train runs.
- **The paths.** The footpaths and cycle paths of the greens, and every cycle path (`paths`: 8, 92, 61; the longest 140 of a map). Not the pavements.
- **The side streets.** A wooden pole every 36 m or so down one side of each residential street, its two wires going on to the next, a transformer on one pole in four; and a fire hydrant at the kerb here and there. Drawn only.
- **What it cost.** The start of Pawtucket draws 120,639 triangles (120,948 before): a cemetery's fence has fewer rails to pay for it. Laying out a town takes a third longer than it did two days ago (Providence: about 0.56 s on this machine, 0.4 s before), which is the check that no landmark lies across a street.
- **Not done:** traffic lights and stop signs (the other cars would not obey them, and a light that means nothing is worse than none); trains; stations' platforms; level crossings' gates; sleepers under the rails.

## What rests on memory, not on a source

The three references below mark each fact [V] (read in a source that day) or [M] (the researcher's own knowledge). Coordinates, sizes, dates and materials are mostly [V]; paint colours, roof colours and which way a front faces are often [M]. The ones to check against a photograph first: East Providence City Hall (no description found at all), the new East Providence High School's colours, Tockwotton, the Point Street Bridge's green, Hope High School, the Kennedy Plaza bus terminal, the Federal Hill arch's span.

## The list

### Pawtucket (69)

| Landmark | Model | Kind |
|---|---|---|
| The Apex pyramid | `apexstore` | land |
| Slater Mill | `slatermill` | mill |
| City Hall | `pawtcityhall` | hall |
| Pawtucket Falls | (a place: its name only) | falls |
| McCoy Stadium (the old site) | `schoolworks` | stadium |
| The Library | `sayleslibrary` | library |
| Memorial Hospital | `memorialhospital` | hospital |
| Pawtucket/Central Falls Station | `pawtstation` | station |
| The Armory | `pawtarmory` | armory |
| Tolman High | `tolman` | school |
| Shea High | `shea` | school |
| St. Raphael Academy | `straphael` | school |
| Modern Diner | (a restaurant: brands.js) | diner |
| The Guild | (a restaurant: brands.js) | brewery |
| Wilkinson Mill | `wilkinson` | land |
| The Sylvanus Brown House | `sylvanus` | land |
| The old Post Office | `oldpostoffice` | land |
| The Division Street Bridge | `divisionbridge` | prop |
| The Pawtucket River Bridge | `riverbridge` | prop |
| The Times Building | `pawttimes` | land |
| The Elks Lodge | `elkslodge` | land |
| The Gately Building | `gately` | land |
| The old railway station | `oldstation` | land |
| The Fogarty tower | `fogarty` | land |
| Liberty Arming the Patriot | `libertyarming` | monument |
| The Collyer Monument | `collyer` | monument |
| Pawtucket Congregational Church | `pawtcongregational` | church |
| St. John the Baptist Church | `stjeanbaptiste` | church |
| St. Mary's Church | `stmaryspawt` | church |
| St. Paul's Church | `stpaulspawt` | church |
| Park Place Congregational Church | `parkplacechurch` | church |
| The Church of the Assumption | `assumptionchurch` | church |
| The Hope Webbing mill | `hopewebbing` | land |
| The Jenckes Spinning mills | `jenckes` | land |
| The Bridge Mill power station | `bridgemill` | land |
| Cogswell Tower | `cogswelltower` | monument |
| The stadium at Tidewater Landing | `tidewaterstadium` | land |
| Fire Station No. 4 | `firestation4` | land |
| The castle gas station | `castlestation` | land |
| The stepped tower on Pawtucket Avenue | `steppedtower` | land |
| The Pitcher-Goff House | `pitchergoff` | land |
| The Main Street Bridge | `mainstbridge` | prop |
| The Roosevelt Avenue Bridge | `rooseveltbridge` | prop |
| The Safe Deposit Building | `safedeposit` | land |
| Church Hill Grammar School | `churchhillschool` | land |
| St. Mary Orthodox Church | `stmaryorthodox` | church |
| Our Lady of Consolation | `consolation` | church |
| The James S. Brown machine shop | `brownmachine` | land |
| Lebanon Mill | `lebanonmill` | land |
| The Central Falls mills | `cfmills` | land |
| Veterans Memorial Park | `vetsamphi` | monument |
| The 1932 Post Office | `postoffice1932` | land |
| The Fuller Houses | `fullerhouses` | land |
| The Phillips wire works | `phillipswire` | land |
| The First Ward Wardroom | `wardroom` | land |
| The Kinyon-McDevitt Building | `kinyon` | land |
| The Beswick Building | `beswick` | land |
| The Summer Street stables | `stables` | land |
| The old Boys Club | `boysclub` | land |
| The Kennedy tower | `kennedytower` | land |
| The Unknown Soldier's Monument | `unknownsoldier` | monument |
| St. Joseph's Church and School | `stjosephpawt` | church |
| The Slater Cotton mill | `slatercotton` | land |
| The Union Wadding mills | `unionwadding` | land |
| The Conant Thread mills | `conantruins` | land |
| The Gage Mill | `gagemill` | land |
| The paper box factory | `paperbox` | land |
| The Fifth Ward Wardroom | `wardroom` | land |
| The Foster-Payne House | `fosterpayne` | land |

### Providence (134)

| Landmark | Model | Kind |
|---|---|---|
| The State House | `statehouse` | capitol |
| City Hall | `pvdcityhall` | hall |
| Kennedy Plaza | (a place: its name only) | plaza |
| The Superman Building | `superman` | tower |
| Providence Station | `pvdstation` | station |
| The Mall | `pvdplace` | mall |
| Brown University | `universityhall` | college |
| RISD Museum | `risdmuseum` | library |
| Rhode Island Hospital | `rihospital` | hospital |
| The Big Blue Bug | `bigbluebug` | bug |
| The Arch on Federal Hill | `pigna` | prop |
| Classical High | `classicalhigh` | school |
| Hope High | `hopehigh` | school |
| The Convention Center | `conventioncenter` | armory |
| Thayer Street | (a place: its name only) | plaza |
| India Point Park | (a place: its name only) | plaza |
| The Soldiers' and Sailors' Monument | `soldierssailors` | monument |
| General Burnside | `burnside` | monument |
| The Bajnotti Fountain | `bajnotti` | monument |
| The Hiker | `hiker` | monument |
| The bus terminal | `kennedyterminal` | land |
| The Federal Building | `federalbuilding` | land |
| One Financial Plaza | `onefinancial` | land |
| 50 Kennedy Plaza | `fiftykennedy` | land |
| The tower at 40 Westminster | `textron` | land |
| The Turk's Head Building | `turkshead` | land |
| The Arcade | `arcade` | land |
| The Biltmore | `biltmore` | land |
| The Hospital Trust Building | `hospitaltrust` | land |
| The old Union Station | `unionstation` | land |
| The Performing Arts Center | `ppac` | land |
| Grace Church | `gracechurch` | church |
| Beneficent Church (Round Top) | `roundtop` | church |
| The Cathedral of Saints Peter and Paul | `cathedral` | church |
| The arena | `arena` | land |
| The hotel tower | `omni` | land |
| The Residences | `residences` | land |
| Waterplace Park | `waterplace` | monument |
| One Citizens Plaza | `onecitizens` | land |
| The Waterplace towers | `waterplacetowers` | land |
| The Masonic Temple | `masonictemple` | land |
| The World War I Memorial | `ww1memorial` | monument |
| The Gun Totem | `guntotem` | monument |
| The Irish Famine Memorial | `irishfamine` | monument |
| The County Courthouse | `courthouse` | land |
| The Old Stone Bank | `oldstonebank` | land |
| The Market House | `markethouse` | land |
| The First Baptist Church in America | `firstbaptist` | church |
| The Fleur-de-Lys Studios | `fleurdelys` | land |
| The Cathedral of St. John | `stjohncathedral` | church |
| Roger Williams, at Prospect Terrace | `rogerwilliams` | monument |
| The Old State House | `oldstatehouse` | land |
| The State Arsenal | `statearsenal` | land |
| The Athenaeum | `athenaeum` | land |
| The First Unitarian Church | `firstunitarian` | church |
| The John Brown House | `johnbrownhouse` | land |
| The Van Wickle Gates | `vanwickle` | monument |
| Carrie Tower | `carrietower` | monument |
| The John Hay Library | `johnhay` | land |
| Sayles Hall | `sayleshall` | land |
| The Sciences Library | `scili` | land |
| Central Congregational Church | `centralcong` | church |
| St. Joseph's Church | `stjosephs` | church |
| The river footbridge | `pedbridge` | prop |
| The Point Street Bridge | `pointstbridge` | prop |
| The Hurricane Barrier | `hurricanebarrier` | prop |
| The Iway bridge | `iwaybridge` | prop |
| The Manchester Street power station | `powerstation` | works |
| South Street Landing | `southstreetlanding` | land |
| The Innovation Center | `wexford` | land |
| The Church of the Holy Ghost | `holyghost` | church |
| The fountain in DePasquale Square | `depasquale` | monument |
| The Cranston Street Armory | `cranstonarmory` | land |
| Barnaby Castle | `barnabycastle` | land |
| The Custom House | `customhouse` | land |
| The Banigan Building | `banigan` | land |
| The Union Trust Building | `uniontrust` | land |
| The Crawford Street Bridge | `citybridge` | prop |
| The College Street Bridge | `citybridge` | prop |
| The Steeple Street Bridge | `citybridge` | prop |
| The Exchange Street Bridge | `citybridge` | prop |
| The old Journal Building | `oldjournal` | land |
| Trinity Rep | `trinityrep` | land |
| The Shepard Building | `shepard` | land |
| Shepard's clock | `shepardclock` | monument |
| The Public Library | `publiclibrary` | land |
| The WaterFire braziers | `waterfire` | prop |
| Veterans Memorial Auditorium | `vetsauditorium` | land |
| Gloria Dei Church | `gloriadei` | church |
| The Holocaust Memorial | `holocaustmemorial` | monument |
| The World War II Memorial | `ww2memorial` | monument |
| The Korean War Memorial | `koreanwar` | monument |
| The Roger Williams National Memorial | `antramgray` | land |
| Roger Williams's spring | `rwspring` | monument |
| The Stephen Hopkins House | `hopkinshouse` | land |
| The Nightingale-Brown House | `nightingalebrown` | land |
| The Woods-Gerry House | `woodsgerry` | land |
| Memorial Hall | `memorialhall` | church |
| The List Art Building | `listart` | land |
| The Rockefeller Library | `therock` | land |
| The Annmary Brown Memorial | `annmarybrown` | land |
| S. Stephen's Church | `sstephens` | church |
| The Lindemann Center | `lindemann` | land |
| Meehan Auditorium | `meehan` | land |
| Pembroke Hall | `pembroke` | land |
| Moses Brown School | `mosesbrown` | land |
| The Lippitt House | `lippitthouse` | land |
| Davol Square | `davolsquare` | land |
| Holy Rosary Church | `holyrosary` | church |
| George M. Cohan | `cohan` | monument |
| The Columbus Theatre | `columbus` | land |
| The Wedding Cake House | `weddingcake` | land |
| All Saints Memorial Church | `allsaints` | church |
| The state office buildings | `stateoffices` | land |
| The Foundry | `foundry` | land |
| The Sons of Jacob Synagogue | `sonsofjacob` | land |
| Women & Infants Hospital | `womeninfants` | land |
| The Brick Schoolhouse | `brickschool` | land |
| The Candace Allen House | `candaceallen` | land |
| The Granoff Center | `granoff` | land |
| The Engineering Research Center | `engineering` | land |
| Wheeler School | `wheeler` | land |
| The Fox Point Veterans Memorial | `foxpointvets` | monument |
| The Community Boating Center | `boatingcenter` | land |
| The Public Safety Complex | `publicsafety` | land |
| The Purifier House | `purifierhouse` | land |
| The rubber works lofts | `rubberlofts` | land |
| The arts center on Valley Street | `artscenter` | land |
| The Richmond Fountain | `richmondfountain` | monument |
| The lunch wagon by City Hall | `lunchwagon` | prop |
| Ebenezer Knight Dexter | `dexterstatue` | monument |
| Marcus Aurelius | `marcusaurelius` | monument |
| Mayor Doyle | `doylestatue` | monument |
| The stone machine shop | `stoneshop` | land |

### East Providence (48)

| Landmark | Model | Kind |
|---|---|---|
| City Hall | `epcityhall` | hall |
| East Providence High | `ephs` | school |
| Pierce Field | `piercefield` | stadium |
| Weaver Library | `weaverlibrary` | library |
| Bold Point Park | (a place: its name only) | plaza |
| Six Corners | (a place: its name only) | plaza |
| The Henderson Bridge | `hendersonbridge` | prop |
| The Washington Bridge | `washingtonbridge` | prop |
| The Crook Point Bascule Bridge | `crookpoint` | prop |
| George Redman Linear Park | `redmanpark` | prop |
| The new Washington Bridge (being built) | `bridgeworks` | prop |
| The Dexter Road tanks | `tankfarm` | works |
| The radio mast | `radiomast` | works |
| Oddfellows' Hall | `oddfellows` | land |
| St. Mary's Church | `stmarysep` | church |
| The old bank at the bridge | `oldbank` | land |
| Sacred Heart Church | `sacredheart` | church |
| Haven Methodist Church | `havenmethodist` | church |
| St. Francis Xavier Church | `stfrancisxavier` | church |
| The World War I Memorial | `doughboy` | monument |
| The old Central High | `centralhigh` | land |
| The Post Office | `eppostoffice` | land |
| The Kent Heights water tanks | `kentheightstanks` | works |
| Parkway Tower | `parkwaytower` | land |
| The Phillip Walker House | `walkerhouse` | land |
| Tockwotton | `tockwotton` | land |
| St. Martin's Church | `stmartins` | church |
| Wayland Manor | `waylandmanor` | land |
| Brown's boathouse | `boathouse` | land |
| The old dock pilings | `pilings` | prop |
| Fort Hill | `forthill` | monument |
| The Central Fire Station | `epfirestation` | land |
| Hennessey School | `hennessey` | land |
| Martin Middle School | `martinmiddle` | land |
| The Police Department | `eppolice` | land |
| Agawam Hunt | `agawam` | land |
| The Narragansett Boat Club | `nbcboathouse` | land |
| Temple Beth-El | `templebethel` | land |
| Lincoln School | `lincolnschool` | land |
| The Red Bridge's abutment | `redbridge` | bridge |
| The gatehouse at Richmond Square | `gatehouse` | land |
| Crook Point's viaduct | `crookviaduct` | prop |
| The empty pedestal in Witherby Park | `witherbybase` | monument |
| The parkway overlook | `overlook` | monument |
| The old railway by the tanks | `oldtrack` | prop |
| Providence Country Day School | `countryday` | land |
| Whiteknact School | `gradeschool` | land |
| Orlo Avenue School | `gradeschool` | land |

---

# The research, as it came back

## Pawtucket, RI landmark reference (for low-poly modelling)

Bounding box: lat 41.862 to 41.892, lon -71.405 to -71.365. Researched 2026-12-07.

### How to read this

- **Coordinates** are WGS84 lat, lon. Source is marked: `OSM` (OpenStreetMap feature centroid, good to a few metres), `WP` (Wikipedia/NRHP coordinate, usually good to ~30 m, sometimes worse), `geocode` (Nominatim address point), `approx` (my estimate from neighbouring features; treat as +/-100 m).
- **Footprints** marked `OSM footprint` are the minimum bounding rectangle of the OpenStreetMap building outline, measured by me (length x width in metres, plus the compass direction of the long axis). They include wings and additions, so they are an outer envelope, not a wall-to-wall dimension.
- **Appearance** comes mainly from the Rhode Island Historical Preservation Commission's Pawtucket survey report (1978, cited as `RIHPC survey`) and National Register nominations. That survey is old: materials and form are reliable, paint colours and "status" are not. Anything I could not source is labelled **unverified**.
- Heights in storeys can be turned into metres at roughly 3.5 m per storey for houses, 4 to 4.5 m for mills, schools and commercial blocks.

Main sources:
- RIHPC survey report, Pawtucket (1978): https://preservation.ri.gov/sites/g/files/xkgbur406/files/pdfs_zips_downloads/survey_pdfs/pawtucket.pdf
- NRHP list for Pawtucket: https://en.wikipedia.org/wiki/National_Register_of_Historic_Places_listings_in_Pawtucket,_Rhode_Island
- Downtown Pawtucket Historic District nomination (2007): https://preservation.ri.gov/sites/g/files/xkgbur406/files/pdfs_zips_downloads/national_pdfs/pawtucket/pawt_downtown-pawtucket-hd.pdf
- OpenStreetMap via Overpass (https://overpass-api.de) and Nominatim.

### Checked and found OUTSIDE the box (skip)

| Item | Coordinate | Why out |
|---|---|---|
| Hasbro HQ, 1027 Newport Ave | 41.88361, -71.35408 (geocode) | ~900 m east of the box edge |
| Narragansett Park racetrack site | ~41.858, -71.352 (geocode of Narragansett Park Drive) | south and east of the box; track closed 1978 |
| Lorraine Mills, 560 Mineral Spring Ave | 41.87282, -71.40721 (geocode) | ~180 m west of the box edge |
| Lorraine Diner (Donwell's Diner) | 41.8729, -71.4064 (WP) | just west of the edge |
| Wyatt Detention Center, Central Falls | 41.89228, -71.38390 (OSM) | ~30 m north of the edge |
| Slater Park | 41.8686, -71.3453 (WP) | east |
| Riverside Cemetery, Prospect Heights housing | lat ~41.859 to 41.861 | south |

---

### A. Items already in the game (appearance + status)

#### 1. Old Slater Mill
- **Where:** 67 Roosevelt Ave, west bank of the Blackstone just above the falls. 41.87755, -71.38243 (OSM).
- **Status:** standing; part of Blackstone River Valley National Historical Park.
- **Look:** long, narrow, 2.5-storey timber-framed mill, clapboarded. OSM footprint 42 x 15 m, long axis NNW-SSE (parallel to the river). Roof is a gable with a "trap-door monitor" (a raised strip of small windows let into the roof slope). A short south wing is three storeys with a gable roof and a belfry/cupola on it. The original 1793 core was only 29 x 47 ft (9 x 14 m) and sits in the middle of the present building.
- **Colour:** yellow with white trim today (NPS photo captions call it "a yellow wooden building"). The 1975 nomination says it was then painted red with white trim, so old photos differ.
- **Recognisable features:** yellow clapboard; belfry on the south end; many small multi-pane windows in regular rows; sits right at the dam with a lawn around it.
- Sources: https://en.wikipedia.org/wiki/Slater_Mill ; nomination https://preservation.ri.gov/sites/g/files/xkgbur406/files/pdfs_zips_downloads/national_pdfs/pawtucket/pawt_old-slater-mill-historic-site.pdf ; https://www.nps.gov/blrv/learn/historyculture/slatermill.htm ; RIHPC survey.

#### 2. Pawtucket City Hall
- **Where:** 137 Roosevelt Ave, between the avenue and the river, 150 m north of Slater Mill. 41.87896, -71.38211 (OSM).
- **Status:** standing, in use.
- **Look:** Art Deco, 1933-36. OSM footprint 86 x 30 m, long axis N-S along Roosevelt Ave; front faces west onto the avenue. Central entrance block three bays wide, 3.5 storeys, faced in limestone; above it a square tower of brick and stone **209 ft (64 m)** tall, the tallest thing downtown. Two brick wings each six bays and three storeys with pitched roofs covered in **green tile**; at each end a lower two-storey flat-roofed wing (north one is the fire station with engine doors, south one the police station). Brick is yellow/buff.
- **Recognisable features:** the stepped tower (upper stage rebuilt in plain yellow brick after the cast-iron eagles were removed); green roofs; bas-relief history plaques under the first-floor windows; a clam-shell fountain at the north end of the grounds.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_City_Hall ; RIHPC survey.

#### 3. Pawtucket Falls and the two dams
- **Where:** Upper (Slater Mill) dam 41.87713, -71.38222 (OSM "Pawtucket Upper Dam"); lower dam/falls directly under the Main Street Bridge 41.87654, -71.38328 (OSM).
- **Status:** both present.
- **Look:** the upper dam is a low straight weir across the river beside Slater Mill. The falls proper are a natural rock ledge at Main Street, about 100 m downstream; below it the river becomes the tidal Seekonk (also called the Pawtucket River). Model as: flat pond above, a straight white-water line at the upper dam, a second rocky drop under the bridge, then a wider, lower river.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_Falls_(Rhode_Island) ; OSM.

#### 4. McCoy Stadium (demolished)
- **Where:** end of Pond St / 1 Columbus Ave. 41.87316, -71.37004 (WP). OSM maps "Home plate of the demolished McCoy Stadium" at 41.87292, -71.36993.
- **Status:** **demolished.** Demolition began 24 March 2025 and was essentially complete by 27 May 2025. Ground was broken in April 2025 for a new unified **Pawtucket High School** (merging Tolman and Shea): about 375,000 sq ft, $326 million, ~2,100 students. Sources disagree on opening (September 2028 per the state; 2029 in later press). In late 2026 the site is a large school construction site, not a ballpark.
- **Look of the new school:** described only as "campus-style"; I found no reliable massing details. **Unverified** beyond size.
- Sources: https://en.wikipedia.org/wiki/McCoy_Stadium ; https://pbn.com/officials-break-ground-on-new-pawtucket-high-school-project-at-mccoy-site/ ; https://www.psdri.net/pawtucket-hs-faqs/

#### 5. Pawtucket Public Library (Deborah Cook Sayles) + old Post Office
- **Where:** 13 Summer St. Library 41.87882, -71.38448 (OSM); old Post Office wing at the Summer/High corner about 41.8783, -71.3846.
- **Status:** standing, in use as one library (joined by a 1981 link).
- **Library look:** 1899-1902, Cram, Goodhue & Ferguson. One tall storey of **grey granite**, T-shaped plan, Classical Revival, with a central two-storey pedimented pavilion on Summer Street. Set back on a rise with a broad flight of stone steps. OSM footprint (whole library) 47 x 36 m.
- **Old Post Office look (1896-97):** tall one-storey, **wedge-shaped**, red brick with granite and cast-stone trim, Beaux-Arts. A **domed corner tower** at the point of the wedge (Summer and High Streets) was the entrance (now infilled with a window). Walls have applied Doric columns/pilasters. OSM footprint about 29 x 18 m.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_Public_Library ; RIHPC survey; Downtown HD nomination.

#### 6. Memorial Hospital of Rhode Island
- **Where:** 111 Brewster St. 41.86991, -71.37644 (WP/geocode).
- **Status:** closed 2018, **vacant and vandalised**. Parts were used as a homeless shelter. In June 2026 Global Asset Management Group was acquiring the 7.86-acre campus for multifamily housing; cleanup (dumpsters, graffiti cover-up) was reported July 2026. Still standing as far as I can tell.
- **Look:** a big multi-wing complex. OSM footprint of the main mass 192 x 84 m (long axis NW-SE) with a second block 87 x 74 m to the north. The original 1907 buildings (Guy Lowell) were parallel ward pavilions in **pink stucco with red tile roofs**; the front is covered by the 1964/1975 Wood Building, concrete block with **brick veneer**, flat roofed, several storeys (storey count **unverified**; model 4 to 6).
- Sources: https://en.wikipedia.org/wiki/Memorial_Hospital_of_Rhode_Island ; https://turnto10.com/news/local/story/new-owner-sees-bright-future-for-memorial-hospital-of-rhode-island-amid-vandalism-decay-development-pawtucket-rhode-island-june-12-2026 ; https://nerej.com/gamg-to-acquire-former-786-acre-memorial-hospital-campus-plans-redevelopment ; RIHPC survey.

#### 7. Pawtucket/Central Falls MBTA station (new)
- **Where:** 300 Pine St, near Pine St and Goff Ave. 41.8787, -71.3922 (WP/OSM).
- **Status:** opened 23 January 2023; RIPTA bus hub alongside; indoor passenger amenities building opened early 2026.
- **Look:** two long side platforms on the Northeast Corridor in a shallow cut, joined by a **glass-enclosed pedestrian bridge** with stair/elevator towers; platform shelters in composite panel; a bus loop and surface parking (201 + 275 spaces) on the Pine St side; stairs and ramps to Barton St on the other side. Platform length **unverified** (model about 240 m, typical for the line).
- Sources: https://en.wikipedia.org/wiki/Pawtucket/Central_Falls_station ; https://www.dot.ri.gov/projects/PCF/index.php

#### 8. Pawtucket Armory
- **Where:** 172 Exchange St at Fountain St, east bank. 41.88014, -71.37991 (OSM).
- **Status:** standing; Pawtucket Armory Arts Center.
- **Look:** 1894-95, William R. Walker & Son. **Red brick with granite and limestone trim.** A three-storey castle-like head-house on Exchange Street with **crenellated towers at the corners** and a round-arched Romanesque entrance with wrought-iron gates; a long drill hall extends behind along Fountain Street. OSM footprint 61 x 45 m, long axis NNE-SSW.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_Armory ; RIHPC survey.

#### 9. Tolman High School
- **Where:** 160 Exchange St, on a terrace above the east bank. 41.88042, -71.38062 (OSM).
- **Status:** standing and in use until the new unified high school opens.
- **Look:** 1925-26. 3.5 storeys (Wikipedia: four floors and a basement), **H-plan**, Colonial Revival, **red brick with limestone trim**. OSM footprint 105 x 47 m, long axis N-S (parallel to the river). Which side is the formal front is **unverified**.
- Sources: https://en.wikipedia.org/wiki/William_E._Tolman_High_School ; RIHPC survey.

#### 10. Shea High School (ex Pawtucket West)
- **Where:** 485 East Ave. 41.86514, -71.38820 (OSM).
- **Status:** standing and in use until the merger.
- **Look:** 1938-39, John F. O'Malley, Art Deco PWA project. Three storeys, flat roof, steel frame; walls of **yellow brick with cast-iron and green glazed tile** trim; plaques and inscriptions of "virtues and vices" on the exterior; cast-stone staircases down to East Street carved with adages.
- Sources: https://en.wikipedia.org/wiki/Shea_High_School ; RIHPC survey.

#### 11. St. Raphael Academy
- **Where:** 123 Walcott St, Quality Hill. 41.87796, -71.37372 (OSM); WP gives 41.8769, -71.3767.
- **Status:** active Catholic high school.
- **Look:** the core is the Walcott-Goff House (1814, remodelled c. 1865): a two-storey, five-bay Federal house with brick ends and a monitor-over-hip roof, made over as a school; Wikipedia calls it "a large white mansion". Later school blocks around it are **unverified** (assume 2 to 3 storey brick).
- Sources: https://en.wikipedia.org/wiki/St._Raphael_Academy ; RIHPC survey.

#### 12. Modern Diner
- **Where:** 364 East Ave. 41.86883, -71.38690 (OSM).
- **Status:** open; reported for sale July 2025.
- **Look:** a 1940 **Sterling Streamliner**: a long low diner car with one rounded "bullet-nose" end like a streamlined locomotive. Body **ivory/cream with a maroon roof and maroon bands**, on a glass-block foundation. A plain building is attached behind/alongside; OSM footprint of the whole is 16 x 13 m. The diner car itself is roughly 12 x 4 m (**my estimate**).
- Sources: https://en.wikipedia.org/wiki/Modern_Diner ; RIHPC survey.

#### 13. The Guild (brewery)
- **Where:** 461 Main St, at the edge of the Church Hill industrial area. 41.87643, -71.38949 (geocode).
- **Status:** operating; a 130,000 sq ft former industrial/warehouse complex (ex Kellaway warehouse) bought in 2015.
- **Look:** low, deep industrial blocks filling much of the block. OSM shows an unnamed 111 x 35 m building at 41.87691, -71.38992 (long axis roughly N-S along Pine St) and a 77 x 77 m block at 41.87606, -71.38901. The neighbouring historic mills are 2.5-storey gable-roofed red brick (see item 30). Art in Ruins describes a red-brick complex with a two-storey 1920s concrete warehouse on Main Street nearby, but I could not confirm that page is the same property, so wall colour is **unverified**: model red brick with a flat-roofed concrete front.
- Sources: https://nerej.com/the-guild-a-decade-of-brewing-pawtuckets-next-chapter-by-gaetan-kashala-jeremy-duffy-and-devin-kelly ; https://artinruins.com/property/william-h-haskell-plant/

---

### B. Missing landmarks: Slater Mill site and downtown

#### 14. Wilkinson Mill
- **Where:** 67 Roosevelt Ave, a few metres west of Slater Mill. 41.87755, -71.38290 (OSM).
- **Status:** standing; museum.
- **Look:** 1810. **Rubble-stone** (grey-brown fieldstone) mill, 3.5 storeys, gable roof with trap-door monitor. A **brick stair tower with a belfry** stands on the northwest end; the southeast end is at the river bank. OSM footprint 25 x 11 m, long axis NW-SE.
- Sources: RIHPC survey; Slater Mill nomination (link above).

#### 15. Sylvanus Brown House
- **Where:** Slater Mill site, north of the two mills. About 41.8779, -71.3827 (approx).
- **Status:** standing (moved here 1962).
- **Look:** 1758. Small 1.5-storey Georgian house with a **gambrel roof**, a big central chimney and a four-bay front. Wood frame. Roughly 11 x 8 m (**my estimate**). Paint colour **unverified**.
- Sources: RIHPC survey; Slater Mill nomination.

#### 16. Main Street Bridge
- **Where:** Main St over the falls. 41.87646, -71.38335 (OSM).
- **Status:** in use; oldest highway bridge in active use in the state.
- **Look:** 1858. **Two flattened granite-ashlar arches**, each about 40 ft (12 m); total length 110 ft (34 m). Widened in the 1960s on the south side with concrete abutments and steel beams, so the deck is much wider than the old arches (OSM deck 36 x 26 m).
- Source: https://en.wikipedia.org/wiki/Main_Street_Bridge_(Pawtucket,_Rhode_Island)

#### 17. Division Street Bridge
- **Where:** Division St over the Seekonk, just north of I-95. 41.87264, -71.38451 (OSM); WP 41.87222, -71.38500.
- **Status:** in use.
- **Look:** 1875-77. **Nine segmental stone arches**, each about 50 ft (15 m) (survey says "roughly 40 ft"); about 450 ft (140 m) long; roadbed about 45 ft (14 m) above the water; roadway 27 ft (8.2 m) plus a 7 ft sidewalk each side. Rock-faced **grey granite** piers, dressed granite arch rings with keystones, rubble granite spandrels, brick arch barrels. It also spans Taft Street on the west bank.
- Sources: https://en.wikipedia.org/wiki/Division_Street_Bridge_(Rhode_Island) ; RIHPC survey.

#### 18. Pawtucket River Bridge (I-95; "James E. Doyle" bridge)
- **Where:** I-95 over the Seekonk, immediately south of Division St. 41.87336, -71.38446 (OSM).
- **Status:** in use; current bridge completed 2013, replacing the 1958 one.
- **Look:** six lanes on twin spans carried by **open-spandrel steel deck arches** (three arch structures; ENR gives 352 ft / 107 m arches). **Art Deco pylons** at the ends, styled after City Hall, carry four sculptures. At night the span and sculptures are lit with **colour-changing LEDs**. OSM deck outline 111 x 46 m.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_River_Bridge ; https://www.enr.com/articles/5306-rolling-arches-offer-balm-for-rhode-island-bridge-job ; https://www.ri.gov/press/view/12547

#### 19. Apex department store
- **Where:** 100 Main St, east bank, the big lot between Main St and I-95. About 41.8752, -71.3817 (**approx**; the geocoder put "100 Main St" on the bridge).
- **Status:** closed; city bought the property in December 2021 for about $17.7 million. **The white ziggurat "hat" and red neon sign were taken down on 22-23 March 2025** after wind damage. The low store box was left standing "for now"; the city has said it will probably be levelled when the site is developed and was again seeking proposals. I found no confirmation of full demolition as of late 2026, so check before modelling.
- **Look (as locals remember it):** 1969-70, Andrew Geller. A low one-storey flat-roofed box of brick-faced concrete block, with projecting entrance pavilions flanked by tapered four-sided columns. On the roof a **stepped pyramid of six white tiers** topped by an upright trapezoid carrying red **"Apex"** letters, sited to be read from I-95. Surrounded by a very large parking lot.
- Sources: https://artinruins.com/property/apex-pawtucket/ ; https://www.insurancejournal.com/news/east/2025/03/26/817253.htm ; RIHPC survey.

#### 20. Pawtucket Times Building
- **Where:** 23 Exchange St. 41.87944, -71.38533 (OSM).
- **Status:** standing, vacant, on the market since 2023.
- **Look:** 1895-96. **Five storeys, yellow brick with limestone trim**, four bays, flat roof, Colonial/Romanesque Revival. A plain 1922 annex faces North Union St (OSM footprint for the whole complex 63 x 49 m).
- Source: https://en.wikipedia.org/wiki/Pawtucket_Times_Building

#### 21. Pawtucket Elks Lodge
- **Where:** 27 Exchange St at Montgomery St, attached to the Times Building. 41.87966, -71.38538 (OSM).
- **Status:** standing.
- **Look:** 1926. Three storeys, flat roof, **buff/yellow brick in Flemish bond with cast-stone trim**, Spanish Renaissance Revival; six shopfronts at street level. OSM footprint 36 x 27 m, irregular.
- Sources: https://en.wikipedia.org/wiki/Pawtucket_Elks_Lodge_Building ; Downtown HD nomination.

#### 22. Other downtown blocks worth a distinct model
All from the Downtown HD nomination and RIHPC survey; coordinates approximate unless noted.
- **Pacific National Bank / Safe Deposit Building**, 255-261 Main St at Maple St (about 41.8775, -71.3855): five storeys, five bays, **red brick**, High Victorian Gothic, **copper cornice** above the fourth floor.
- **Kinyon-McDevitt Building**, 9-27 Broad St at Main (about 41.8779, -71.3862): three storeys, brick with sandstone lintels, eleven bays, a **corner tower** (cupola removed), Art Deco remodelling.
- **Beswick Building**, 1-3 Exchange St (about 41.8793, -71.3862): three storeys on a five-sided lot, granite ground floor, brick above, dated 1891.
- **YMCA**, 20 Summer St, 41.87850, -71.38527 (OSM): massive four-storey **red brick** Georgian Revival with stone trim plus a windowless 1966 pool wing; OSM footprint 58 x 35 m.
- **Summer Street Stables (Feldman's)**, 21-23 Summer St: three-storey red brick with a heavy bracketed metal cornice and a terracotta sign "How Do The Beasts Groan".
- **Gately Building**, 337-353 Main St at Bayley St, 41.87797, -71.38746 (WP): three-storey **flatiron** (triangular), brick with granite and marble trim, cast-iron shopfronts, flat roof; about 465 sq m per floor.
- **Pawtucket Boys Club**, 53 East Ave, 41.87636, -71.38502 (geocode): 1902, three-storey flat-roofed brick, plain Georgian Revival. Current use **unverified**.
- **1932 Post Office**, 40 Montgomery St, 41.88130, -71.38515 (geocode): two-storey brick Colonial Revival with a projecting portico of two columns.

#### 23. Blackstone Valley Visitor Center
- **Where:** 175 Main St, across Roosevelt Ave from Slater Mill. 41.87685, -71.38395 (geocode). OSM shows an unnamed 37 x 35 m building at 41.87686, -71.38420.
- **Status:** standing as far as I can tell.
- **Look:** a late-20th-century urban-renewal commercial building; the survey lists a two-storey flat-roofed **brick** 1968 building (the BVE Building) on this stretch. Exact match and current cladding **unverified**.

#### 24. Leroy Theatre (gone)
- **Where:** 66 Broad St. 41.8800, -71.3875 (WP).
- **Status:** **demolished 1997.** Do not model as standing; the site is ordinary single-storey retail/parking (exact occupant **unverified**).
- **Was:** a 2,700-seat 1922 movie palace, a massive plain red-brick box set back from a Broad Street marquee.
- Source: https://en.wikipedia.org/wiki/Leroy_Theatre

#### 25. Old Pawtucket-Central Falls railroad station (derelict)
- **Where:** over the Northeast Corridor tracks on Broad St at the city line, behind a CVS. About 41.8823, -71.3862 (**approx**; Broad Street rail bridge is 41.88234, -71.38663 in OSM).
- **Status:** derelict since 1959 but **still standing** per Wikipedia; Amtrak estimated demolition at $9.9 million and a 2024 demolition grant was not awarded. I found no report of demolition by late 2026.
- **Look:** 1915-16, modest Beaux-Arts. Steel frame, **brick walls with heavy cast-stone trim**, U-shaped, about **157 x 159 ft (48 x 48 m)**, straddling the tracks. A tall central concourse block (hall 96 x 64 ft, 30 ft high, barrel vault with skylight) between two smaller lobby blocks, with two lower service wings along the cut. Big round-headed windows or blind arches between pilasters. Now boarded, graffiti-covered, roof damaged.
- Sources: https://artinruins.com/property/pawtucket-central-falls-train/ ; https://en.wikipedia.org/wiki/Pawtucket/Central_Falls_station

#### 26. Skyline towers (public housing)
- **John E. Fogarty Housing**, 214 Roosevelt Ave, 41.88073, -71.38250 (geocode): 1967, cruciform plan with wings of **7, 8, 11 and 14 storeys**; brick-faced. The tallest residential block near downtown.
- **John F. Kennedy Housing**, 175 Broad St (about 41.8812, -71.3868, approx): 1963, **9-storey** slab with a 5-storey wing; poured-concrete end walls, glass and brick side walls.
- Source: RIHPC survey.

---

### C. Missing landmarks: monuments and memorials

#### 27. Liberty Arming the Patriot (Civil War monument)
- **Where:** Wilkinson Park, the small triangular green at Park Place. 41.87698, -71.38697 (OSM).
- **Status:** standing.
- **Look:** 1897, W. Granville Hastings, cast by Gorham. Bronze group **11 ft (3.4 m)** high: a young farmer setting aside his plough and reaching for a sword offered by a standing female figure of Liberty in a breastplate holding a pike. **Granite base 10 ft (3.0 m) high and 22 ft (6.7 m) wide.** Bronze is dark green-brown; granite light grey.
- Source: https://en.wikipedia.org/wiki/Liberty_Arming_the_Patriot

#### 28. Collyer Monument
- **Where:** Mineral Spring Park, the triangle where Main St, Conant St and Mineral Spring Ave meet. 41.87520, -71.39235 (OSM); WP 41.87472, -71.39306.
- **Status:** standing.
- **Look:** 1890, Charles Dowler. **Life-size bronze of fire chief Samuel Collyer** standing on a **Westerly granite pedestal** (pale grey-pink); a bronze relief of the fatal fire-engine accident on the front, an inscription on the back. Total height **unverified** (model about 4.5 m).
- Source: https://en.wikipedia.org/wiki/Collyer_Monument

#### 29. Veterans Memorial Park and Amphitheatre
- **Where:** corner of Exchange St and Roosevelt Ave, beside City Hall, overlooking the river. About 41.8797, -71.3818 (**approx**).
- **Status:** in use (summer riverfront concerts).
- **Look:** a small riverside park with a monument to Pawtucket veterans and an open-air amphitheatre seating about 225 facing a **covered stage**. Monument design **unverified**.
- Source: https://www.visitrhodeisland.com/listing/pawtucket-veterans-memorial-amphitheatre-and-park/12043/

#### 30. Smaller markers (optional props)
- **Unknown Soldier's Monument**, Mineral Spring Cemetery on Mineral Spring Ave: 1902, bronze Union infantryman at parade rest on a granite shaft. Coordinate not found (cemetery is west of Mineral Spring Park; **approx** 41.8745, -71.3965).
- **McCoy Stadium home plate** marker, 41.87292, -71.36993 (OSM).
- **Elks memorial markers and flagpole** in the planting bed in front of the Elks Lodge.
- **Milestone** on Pawtucket Ave: round-headed granite slab (position not located).
- Source: RIHPC survey; OSM.

---

### D. Missing landmarks: churches

#### 31. Pawtucket Congregational Church (now Temple of Restoration)
- **Where:** 40 Walcott St at the fork with Broadway, Quality Hill, high above the east bank. 41.87667, -71.38095 (OSM).
- **Status:** standing, in use.
- **Look:** 1867-68. A broad **wood-frame, narrow-clapboard** church, gable roof, three bays wide and five deep, on a stone foundation that is a full storey high on the north side. A heavy **four-storey square tower centred on the west front** with boarded "buttress" corners and an open belfry; the tall spire blew down in 1938 and was replaced by a **small ogee-curved copper cap**. Heavy Romanesque/Italianate trim: label mouldings, corbel tables, bracketed eaves. A brick Federal Revival parish house (1936) is attached at the east end. OSM footprint of the church about 35 x 22 m, long axis E-W. Paint colour **unverified** (commonly shown light/white).
- Source: nomination https://preservation.ri.gov/sites/g/files/xkgbur406/files/pdfs_zips_downloads/national_pdfs/pawtucket/pawt_walcott-street-40_pawtucket-congregational-church.pdf

#### 32. St. John the Baptist (St. Jean Baptiste) Church
- **Where:** 68 Slater St, Woodlawn. 41.87273, -71.39695 (OSM).
- **Status:** standing.
- **Look:** 1925-27, Ernest Cormier of Montreal, Florentine Renaissance. Reinforced concrete faced in **brick with limestone trim**. **Nave 200 x 72 ft (61 x 22 m), 59 ft (18 m) high**; semicircular apse; a **tall tower on the south wall**; rectory attached. OSM footprint of the complex 64 x 50 m. Brick colour and tower height **unverified**.
- Sources: https://en.wikipedia.org/wiki/St._John_the_Baptist_Church_(Pawtucket,_Rhode_Island) ; RIHPC survey.

#### 33. St. Mary's Church of the Immaculate Conception
- **Where:** 103 Pine St, just south of I-95. 41.87218, -71.38915 (OSM).
- **Status:** standing; complex of church, rectory, convent, school and an 1830s cemetery on 6.5 acres.
- **Look:** 1885-87, Victorian Gothic. **Red brick with granite trim**, rectangular with a projecting apse; a **tall corner tower** anchors the front; a **rose window above three entrance doors**. OSM footprint 50 x 35 m. Rectory is 2.5-storey Tudor Revival brick.
- Sources: https://en.wikipedia.org/wiki/St._Mary%27s_Church_of_the_Immaculate_Conception_Complex ; RIHPC survey.

#### 34. St. Paul's Episcopal Church
- **Where:** 50 Park Place, facing Wilkinson Park. 41.87598, -71.38657 (OSM).
- **Status:** building standing; the congregation appears to be inactive (zero attendance reported for 2024).
- **Look:** 1901, English Gothic. Large **rubble-stone** church with a **square corner tower** holding a Paul Revere bell; Tudor Revival guild hall (1915) behind and a 1963 brick office wing. OSM footprint of the group 58 x 41 m.
- Sources: https://en.wikipedia.org/wiki/St._Paul%27s_Church_(Pawtucket,_Rhode_Island) ; RIHPC survey.

#### 35. Park Place Congregational Church (UCC)
- **Where:** 71 Park Place. 41.87646, -71.38753 (OSM).
- **Status:** standing.
- **Look:** 1935. Large **red brick Georgian Revival** church with a **tall columned portico and a central tower/steeple on the east end**. OSM footprint 39 x 29 m.
- Source: RIHPC survey.

#### 36. Other churches (short notes)
- **Greek Orthodox Church of the Assumption**, 97-99 Walcott St, 41.87664, -71.37752 (OSM): 1967, small cruciform church of **white brick with a central dome**; each arm ends in a tall glazed arch. The neighbouring Read-Ott mansion was demolished in August 2024.
- **Our Lady of Consolation**, Sabin/Webster St, Pleasant View, 41.89038, -71.37200 (OSM): 1922, Lombard Romanesque with a "**towering campanile**". Materials **unverified**.
- **St. Mary Antiochian Orthodox**, 249 High St, 41.88224, -71.38375 (OSM): 1917-18, small "pattern-brick" church with a **twin-towered front**; footprint 21 x 11 m.
- **St. Joseph**, 195 Walcott St, 41.87734, -71.37326 (OSM): footprint 48 x 29 m; the adjoining 1894 school is three-storey hip-roofed brick with terracotta trim. Church appearance **unverified**.
- **Trinity Church / St. George Maronite**, 48 Main St, 41.8739, -71.3808 (WP): fieldstone Gothic church with an octagonal helm-roofed tower. **Burned 2005, not rebuilt**; the empty lot is part of the Apex redevelopment area.
- Sources: RIHPC survey; https://en.wikipedia.org/wiki/Trinity_Church_(Pawtucket,_Rhode_Island) ; https://turnto10.com/news/local/demolition-underway-at-historic-pawtucket-mansion-read-ott-house-assumption-greek-orthodox-church-landmark-maintain-costs-august-26-2024

---

### E. Missing landmarks: mills and industry

#### 37. Hope Webbing Company Mill / Hope Artiste Village
- **Where:** 999-1005 Main St, Woodlawn, in the south-west corner of the box. 41.86300, -71.40061 (OSM).
- **Status:** standing; shops, studios, lofts, a music venue, winter farmers' market.
- **Look:** 1889-1914. Three **red brick** buildings on 7 acres. OSM footprint of the main mass **203 x 130 m**, long axis E-W, three storeys, with long weave-shed ranges. A separate boiler house (1889). Tower and chimney details **unverified**.
- Sources: https://en.wikipedia.org/wiki/Hope_Webbing_Company_Mill ; https://artinruins.com/property/hope-webbing-pwt/

#### 38. Church Hill Industrial District (Main, Pine, Bayley Sts)
- **Where:** centre about 41.8761, -71.3894 (WP). Includes the Guild's neighbours.
- **Status:** standing, mixed reuse.
- **Look:** five 1850-1920 factories. Key shapes: the **James S. Brown Machine Shop** (1846-48), a 2.5-storey gable-roofed red brick shop **400 ft long by 60 ft wide (122 x 18 m)** running along Pine St; the **American File Co. / Slater Cotton mill** (1863), 2.5-storey gable-roofed brick with short wings; the **Union Wadding complex** off Goff Ave (two- and three-storey interconnected brick blocks, about ten buildings).
- Sources: https://en.wikipedia.org/wiki/Church_Hill_Industrial_District ; RIHPC survey.

#### 39. Jenckes Spinning Company complex
- **Where:** Conant, Pine and Weeden Sts, just south of the new station. 41.87868, -71.39310 (WP).
- **Status:** standing (NRHP 2018).
- **Look:** nine brick buildings on 8 acres, **one to six storeys**; **sawtooth-roofed weave sheds** along Weeden Street are the signature feature.
- Source: https://en.wikipedia.org/wiki/Jenckes_Spinning_Company

#### 40. Conant Thread / Coats & Clark mill district
- **Where:** Pine, Conant, Carpenter, Rand Sts, across the Pawtucket/Central Falls line. 41.88083, -71.39806 (WP).
- **Status:** **largely destroyed by fire in March 2020** (at least eight buildings gutted, about 12 acres). In September 2026 the state awarded $4.875 million for the two cities' redevelopment agencies to buy the site. Model as cleared rubble lots with a few surviving mills.
- **Was / survivors look like:** three- and four-storey red brick mills. Mill Two (1870) had a monitor-over-hip roof and end towers; Mills Four and Five (1875, 1881) flat roofs with **mansard-roofed end towers**; Mills Six and Seven (1919) brick-pier construction with **castellated towers**. Which survive is **unverified**.
- Sources: https://en.wikipedia.org/wiki/Conant_Thread-Coats_%26_Clark_Mill_Complex_District ; https://housing.ri.gov/press-releases/mckee-administration-awards-48-million-support-neighborhood-revitalization-pawtucket ; RIHPC survey.

#### 41. Bridge Mill Power Plant
- **Where:** 25 Roosevelt Ave, west bank just below the Main Street Bridge. 41.87639, -71.38444 (WP); OSM shows a 45 x 34 m building at 41.87605, -71.38410.
- **Status:** standing.
- **Look:** 1893-94 hydroelectric station. **Red brick**, two and three storeys, flat roofs, tall round-headed windows (many bricked in), sitting on an **ashlar granite retaining wall** at the water.
- Sources: https://en.wikipedia.org/wiki/Bridge_Mill_Power_Plant ; RIHPC survey.

#### 42. Exchange Street / east-bank mills
- **Lebanon Mill**, 10 Front St (about 41.8796, -71.3808, geocode): c. 1900, **four- and five-storey flat-roofed red brick**, rising straight out of the river on the east bank opposite City Hall. Status **unverified** (believed standing).
- **Gage Mill**, 80 Fountain St: 1868, 3.5-storey gable-roofed brick with a small central privy tower.
- Source: RIHPC survey; https://en.wikipedia.org/wiki/Exchange_Street_Historic_District

#### 43. Central Falls Mill Historic District
- **Where:** between Roosevelt Ave and the Blackstone, Central Falls. 41.88649, -71.38228 (OSM); Central Falls dam 41.88758, -71.38031.
- **Status:** standing; some converted to apartments ("M Residential", 5 storeys, 81 x 30 m).
- **Look:** six brick and stone mills (1825 to c. 1910) set with their **short ends to the river and to Roosevelt Ave**, like teeth of a comb, plus a stone dam.
- Source: https://en.wikipedia.org/wiki/Central_Falls_Mill_Historic_District

#### 44. Darlington-edge factories (north-east corner of the box)
- **Phillips Insulated Wire complex**, 413 Central Ave, 41.88444, -71.36639 (WP): fourteen brick buildings over three blocks, c. 1898-1927, 33,000 sq m of floor.
- **Standard Paper Box**, 110 Kenyon Ave, 41.88924, -71.36580 (WP): two-storey brick, 1914 onwards.
- Sources: https://en.wikipedia.org/wiki/Phillips_Insulated_Wire_Company_Complex ; https://en.wikipedia.org/wiki/Standard_Paper_Box_Corporation

---

### F. Missing landmarks: other

#### 45. Centreville Bank Stadium (Tidewater Landing)
- **Where:** 150/200 Taft St, **west bank of the Seekonk, south of I-95 and the Division Street Bridge. In the box.** 41.86929, -71.38295 (OSM).
- **Status:** opened 3 May 2025; home of Rhode Island FC; 10,500 seats; also hosting Boston Legacy FC (2026-27).
- **Look:** open-air soccer stadium, artificial turf. OSM outline **198 x 153 m**, long axis NW-SE. Lower bowl seats in **several shades of blue** (a ripple pattern). Scoreboards 60 x 21.5 ft and 40 x 15.5 ft. Roof/canopy layout **unverified**. A riverwalk and a pedestrian bridge across the Seekonk were planned; I could not confirm the bridge is open.
- Sources: https://en.wikipedia.org/wiki/Centreville_Bank_Stadium ; https://pbn.com/rifc-corner-kicks-stadium-design-a-nod-to-r-i-s-heritage/

#### 46. Cogswell Tower, Jenks Park (Central Falls)
- **Where:** Jenks Park off Broad St. 41.88786, -71.38906 (OSM).
- **Status:** standing; the symbol of Central Falls.
- **Look:** 1904. Stone clock and observation tower **18 ft (5.5 m) square and 70 ft (21 m) tall**, with **four clock faces**, standing on a rock outcrop (Dexter's Ledge) over a brick barrel vault. Roof form **unverified**.
- Source: https://en.wikipedia.org/wiki/Jenks_Park_%26_Cogswell_Tower
- Nearby, coordinates only (appearance not researched): Central Falls City Hall 41.88737, -71.38761; Adams Memorial Library 41.88590, -71.38795 (22 x 17 m); Central Falls High School 41.88669, -71.39112 (130 x 51 m).

#### 47. Fire stations and small civic buildings
- **Fire Station No. 4 (Collyer station)**, 474 Broadway, 41.88634, -71.37571 (OSM): 1890 Queen Anne, 2.5-storey **red brick with sandstone trim**, steep hip roof, two wings and a **tall hose-drying/bell tower** at the rear; terracotta name plaque. Now offices.
- **Church Hill Grammar School**, 81 Park Place, 41.87588, -71.38769 (WP/OSM, 30 x 22 m): 1889, tall 2.5 to 3-storey **red brick with granite trim**, cross-gabled slate roof, **bell tower with a pyramidal roof**; now apartments.
- **First Ward Wardroom**, 171 Fountain St, 41.88437, -71.37807: one-storey red brick hall with a low hipped roof and projecting entry; VFW post.
- **Fifth Ward Wardroom**, 47 Mulberry St, 41.87417, -71.39333: same design; now a house.
- Sources: https://en.wikipedia.org/wiki/Fire_Station_No._4_(Pawtucket,_Rhode_Island) ; https://en.wikipedia.org/wiki/Church_Hill_Grammar_School ; https://en.wikipedia.org/wiki/First_Ward_Wardroom

#### 48. Novelty roadside buildings
- **Art's Auto**, 5-7 Lonsdale Ave at Main St, 41.86861, -71.39889 (WP): 1927-28 one-storey brick gas station that looks like a toy castle: **square corner towers with pyramidal roofs** and a **round central bay with a conical roof**. Now an office.
- **Gilbane's Service Center**, 175-191 Pawtucket Ave, 41.86917, -71.38917 (WP): c. 1931, stuccoed concrete block, rounded L-plan, with a whimsical **five-tier stepped Art Deco tower** at the street corner; now a small shop plaza.
- Sources: https://en.wikipedia.org/wiki/Art%27s_Auto ; https://en.wikipedia.org/wiki/Gilbane%27s_Service_Center_Building

#### 49. Houses that read as landmarks
- **Pitcher-Goff House**, 58 Walcott St, 41.87694, -71.38028 (WP): c. 1840-45 Italianate mansion, two storeys, low hipped roofs rising to a **low octagonal cupola**, a four-column front portico, very wide bracketed eaves with a roof balustrade.
- **Fuller Houses**, 339-345 Broadway, 41.88444, -71.37722: twin 2.5-storey Queen Anne tenements, each with a **two-storey round corner porch under a conical roof**.
- **Foster-Payne House**, 25 Belmont St, 41.86279, -71.39581: 1878 two-storey multi-gabled clapboard house with a matching carriage house and cupola.
- **South Street Historic District**, 41.8730, -71.3790: two blocks of 1.5-storey Greek Revival wood cottages, most pre-1850.
- Sources: RIHPC survey; https://en.wikipedia.org/wiki/Pitcher-Goff_House

#### 50. Other bridges in the box
- **Roosevelt Avenue Bridge** (Central Falls line), 41.88866, -71.38174 (OSM): 1910, stone-faced reinforced concrete, **three low segmental arches**.
- **Lonsdale Avenue Railroad Bridge**, 41.87326, -71.39868 (OSM): 1907 single-span steel through truss over the railway (survival **unverified**).
- I-95 is crossed by a string of plain street overpasses (George, Pine, Garden, Main, Slater, Walcott, Summit, Broadway, Fountain, Exchange Streets per OSM).
- Source: RIHPC survey; OSM.

### Things I looked for and could not confirm
- **Water towers, gasometers:** none found in OSM inside the box, and none in the sources. The Tidewater gas works site is now the stadium area. Do not add one on my word.
- **A landmark smokestack:** mill chimneys certainly exist at some complexes, but I found no sourced, named stack.
- **Murals / signs:** apart from the (removed) Apex sign and the "How Do The Beasts Groan" terracotta sign, nothing sourced.
- **Hose Company No. 6:** not found under that name.
- **Pawtucket High School, 280 Broadway (1895):** listed as vacant and threatened in 1978; present status not checked.

---

### G. Ordinary building stock by neighbourhood

Sourced statements come from the RIHPC survey and the Downtown HD nomination. Siding colours and present-day street character are **my general knowledge of Rhode Island mill-city housing, not sourced**; they are marked (general).

**Note on the box:** most of Fairlawn (west of the Moshassuck valley) and most of Darlington (east) lie outside it. Only their inner edges are inside.

### Downtown (Main, Broad, Exchange, Summer, High Sts)
- 50 buildings in the historic district; **1 to 5 storeys, 2 or 3 most common**; **brick is the main material** (red, with yellow/buff brick on the showpieces), trim in granite, sandstone, limestone or cast stone; flat roofs behind parapets with corbelled brick or metal cornices.
- Buildings abut each other at the sidewalk line with glass shopfronts below and regular rows of windows above. Odd footprints (triangles, trapezoids, wedges) follow the curving streets.
- 1920s "pattern-brick" one- and two-storey commercial blocks are common.
- Heavy 1960s-70s urban renewal: **many surface parking lots**, low flat-roofed white-brick or concrete bank and store boxes, a paved plaza on Main St. Downtown feels gappy, not continuous.

### Riverfront mills
- **Red brick**, 2 to 5 storeys (occasionally 6), long narrow blocks with regular segmental-arched windows; older ones (1840s-70s) have gable roofs, some with monitors; c. 1900 ones have flat roofs; weave sheds have sawtooth roofs; stair towers project from one side or end. Granite retaining walls at the water. Typical block 15 to 20 m wide and 40 to 120 m long.

### Quality Hill (east bank, both sides of Walcott St; cut by I-95)
- The city's 19th-century fashionable district. Large **wood-frame houses, 2 to 2.5 storeys**, on bigger lots with trees: Greek Revival, Italianate (low hip roofs, cupolas, bracketed eaves), Second Empire (mansards), and many Queen Anne houses (clapboard first floor, shingles above, corner towers, wraparound porches), plus Colonial Revival. A few brick institutional buildings (churches, schools, convent).
- Colours (general): white, cream, yellow, grey, dark Victorian greens and reds.

### Pleasant View (north-east, between Broadway and the river)
- Opened after 1853; dense workers' housing. 1.5 and 2.5-storey **end-gable two-family houses with bracketed trim and two-storey bay windows**, later flat-roofed and hip-roofed **three-deckers** with stacked front porches. Brick mills along the river and Front/Fountain Sts.
- Colours (general): vinyl or aluminium siding in white, cream, pale yellow, grey, tan, pale blue or green; asphalt-shingle roofs in grey or brown; chain-link fences; corner stores in ground floors.

### Woodlawn (west and south-west, around Main St, Lonsdale Ave, Weeden St)
- Platted from the 1860s. Mix of cottages, two-family houses and three-deckers; the survey notes **paired three-deckers butted together into larger blocks are especially common here**. Big mills (Hope Webbing, Jenckes, Conant Thread) sit among the houses, and large Catholic churches rise above them.
- Same siding palette as Pleasant View (general). Main St and Lonsdale Ave have one- and two-storey commercial strips.

### Oak Hill (south, around East Ave)
- Lower slopes: late-19th-century wood houses. The crest (1920s-30s, Dryden Extension) is the city's most prestigious area: **large single-family houses, many of brick**, Georgian Revival and Tudor Revival (half-timber gables), 2 to 2.5 storeys, slate or asphalt roofs, lawns and street trees.

### Fairlawn edge (far west) and Darlington edge (far east)
- 1920s speculative building: **bungalow-style cottages and two-family houses** with wide low gables, deep eaves and a porch under an extended front gable. Darlington also has early-1900s brick factories along Central Ave and the railway.

### South of downtown (Church Hill, Pine St, Division St, South St)
- Older small houses: 1.5-storey five-bay gable-roofed cottages (1830s-60s), Greek Revival end-gable cottages, a few brick Federal houses near Park Place; cut through by the I-95 trench and its overpasses.


---

## Providence, RI landmark reference for low-poly modelling

Bounding box: lat 41.8045 to 41.838, lon -71.437 to -71.393. Researched 2026-12-07.

### How to read this

- **Coordinates** are WGS84 lat, lon. Most are the centroid of the OpenStreetMap (OSM) building outline or node, fetched from Overpass/Nominatim this session. "approx." means I placed it from a street address or a description.
- **Footprint** figures like `60 x 42 m, axis 135°` are the minimum bounding rectangle I computed from the OSM building outline: long side x short side, and the compass bearing of the long side (0° = north-south, 90° = east-west, 135° = NW-SE). They are the bounding box, so L-shaped or stepped buildings are smaller than the box. Heights and storey counts marked "OSM" are OSM tags.
- **[V]** = checked this session against the cited source. **[M]** = from my own general knowledge, not confirmed by a source this session; check against a photo before committing geometry or colour. Where sources disagree I say so.
- Downtown's street grid runs about 135° / 45° (NW-SE and NE-SW), not north-south. College Hill streets run close to true north-south / east-west.
- Main sources: Wikipedia articles (linked per item), OSM (https://www.openstreetmap.org), Brown University "Commemorative Works of Providence" (https://commemorativeworksprovidenceri.digitalscholarship.brown.edu), HMdb markers, and news searches for 2026 status.

### Out of the box, or gone (do not place)

| Item | Finding |
|---|---|
| Ladd Observatory | 41.83913, -71.39916. North of the box (box ends at 41.838). |
| Brown Stadium | 41.84222, -71.39444. North of the box. |
| Olneyville New York System | 20 Plainfield St, about 41.8165, -71.4440. West of the box (box ends at -71.437). |
| Wayland Square | 41.8301, -71.3880. East of the box. |
| Gano Park / Seekonk shore / Marston Boathouse | about 41.8234, -71.3886. East of the box. |
| Washington Bridge, Henderson Bridge | East of the box. |
| India Point Park | Park centroid 41.8175, -71.3898 is just east of the box; only its western end (west of -71.393) and the India Point Park pedestrian bridge over I-195 (41.81871, -71.39392) are inside. |
| Temple Beth-El | 41.8322, -71.3850. East of the box. |
| Columbus statue | Was in Elmwood (south of the box) and was removed in 2020; the Wikipedia article now describes it in Johnston. Not in the box either way. |
| Old Crawford Street Bridge ("world's widest bridge", 1,147 ft wide) | Largely demolished in the 1980s river relocation. A normal-sized bridge stands there now (see item 30). https://en.wikipedia.org/wiki/Crawford_Street_Bridge_(Providence,_Rhode_Island) |
| Dexter Asylum | Demolished after 1957; now Brown athletic fields (41.8308, -71.3975). |

---

### A. Already in the game (appearance details)

#### 1. Rhode Island State House
- **Where:** 41.83092, -71.41498. 82 Smith St. Standing, in use.
- **Footprint:** 102 x 56 m, axis 95° (long side runs east-west) [V, OSM]. OSM tags height 40 m and 5 levels, which is the main block, not the dome.
- **Look [V]:** Neoclassical (McKim, Mead & White), white Georgia marble. Large central marble dome ("fourth largest self-supported marble dome in the world"). On top, the Independent Man: gold-covered bronze male figure, 11 ft (3.4 m) tall, standing 278 ft (85 m) above the ground. So total height to the statue top is about 85 m.
- **Look [M]:** Dome sits on a colonnaded drum, with four small domed turrets (tourelles) at the corners of the dome base. Two long three-storey wings with a balustraded flat roofline. South front has a columned portico and a wide terrace and lawn stepping down toward Providence Place and downtown; the north side on Smith Street is the everyday entrance. The Independent Man holds a spear, with an anchor at his feet.
- **Other figures quoted online that I could not confirm:** length 333 ft; dome height 235 ft (Clio) vs 68 m (Structurae).
- **On the grounds [V, OSM]:** statues of Commodore Oliver Hazard Perry (41.83041, -71.41523) and Maj. Gen. Nathanael Greene (41.83037, -71.41480), both on the south side.
- Source: https://en.wikipedia.org/wiki/Rhode_Island_State_House

#### 2. Providence City Hall
- **Where:** 41.82414, -71.41279. 25 Dorrance St, at the south-west end of Kennedy Plaza. Standing, in use.
- **Footprint:** 50 x 40 m, axis 46°, 5 levels [V, OSM].
- **Look [V]:** Second Empire, 1875-78 (Samuel J. F. Thayer). Iron and brick structure faced in grey granite (Westerly granite on the Dorrance and Washington sides). High convex slate mansard roof rising above the parapet, with bulls-eye dormers; a taller "mansard dome" over the centre.
- **Look [M]:** Front faces north-east onto Kennedy Plaza, with a broad stair and a projecting centre pavilion under the mansard dome.
- Source: https://en.wikipedia.org/wiki/Providence_City_Hall

#### 3. Kennedy Plaza
- **Where:** 41.82494, -71.41157. Rectangle bounded by Exchange St (NE), Fulton St (SE), Dorrance St (SW), Washington St (NW) [V]. Long axis about 46°.
- **Contents [V]:** City Hall at the SW end; Federal Building at the NE end, on axis with City Hall; Burnside Park and the skating rink to the north-west; the row of towers (Superman, 50 Kennedy, One Financial) along the south-east side.
- **Bus terminal:** Kennedy Plaza Intermodal Transportation Center, 41.82466, -71.41205, 39 x 22 m, axis 46° [V, OSM]. [M] Low one-storey brick-and-stone pavilion with a pitched metal roof and a small clock tower.
- **Rink:** BankNewport City Center (formerly Alex and Ani City Center), 41.82507, -71.41289 [V, OSM]. Outdoor ice rink in winter.
- Source: https://en.wikipedia.org/wiki/Kennedy_Plaza

#### 4. Industrial Trust / "Superman Building"
- **Where:** 41.82446, -71.41116. 111 Westminster St / 55 Kennedy Plaza.
- **Status [V]:** Vacant since April 2013. Apartment conversion (about 308 units) approved with public money; as of August 2026 not under construction, developer expects a 2027 start. Scaffolding around the base; limestone pieces missing.
- **Footprint:** 60 x 42 m, axis 135° [V, OSM]. 428 ft (130 m), 26 floors, tallest in the state [V].
- **Look [V]:** Art Deco, 1928 (Walker & Gillette), limestone.
- **Look [M]:** Wide lower block stepping back in several setbacks to a slim central shaft, capped by a square lantern (lit at night). Buff/grey limestone, small punched windows.
- Sources: https://en.wikipedia.org/wiki/Industrial_National_Bank_Building ; https://www.bostonglobe.com/2026/08/24/metro/ri-superman-building-95-million-taxpayer-additional/

#### 5. Providence Station (Amtrak / MBTA)
- **Where:** 41.82922, -71.41333. 100 Gaspee St. Standing, in use. (OSM names the building "Union Station" but tags it as Providence station.)
- **Footprint:** 63 x 50 m, axis 44° [V, OSM].
- **Look [V]:** 1986, low simple Brutalist building with a large square clock tower and a shallow saucer dome (described as a gesture toward the State House dome). Tracks run below, in a cut.
- **Look [M]:** Pale stone/concrete cladding, dome in metal.
- Source: https://en.wikipedia.org/wiki/Providence_station

#### 6. Providence Place Mall
- **Where:** 41.82759, -71.41658. Standing, open (anchors as of 2025: Macy's, Boscov's, Level99) [V].
- **Size [V]:** opened 1999, about 1,400,000 sq ft, three retail levels. OSM outline not measured (multipolygon), so no footprint figure.
- **Look [M]:** Very long brick-clad block, roughly 350-400 m, running east-west between the State House lawn and I-95, with corner towers/turrets, and a glass "Winter Garden" section bridging over the Woonasquatucket River and the railway. A skybridge crosses Francis Street to the Omni hotel (OSM "Providence Skybridge", 41.82571, -71.41592 [V]).
- Source: https://en.wikipedia.org/wiki/Providence_Place

#### 7. Brown University, main (College) Green
- **University Hall:** 41.82616, -71.40385. 1770. About 150 x 46 ft (46 x 14 m), 4 storeys, 17 bays, axis north-south; centre three bays project 10 ft as pedimented pavilions on both long sides; red brick, white wood trim, plain brick belt courses; hipped roof with balustrade and a central cupola [V]. West side faces the Front Green and the Van Wickle Gates. https://en.wikipedia.org/wiki/University_Hall_(Brown_University)
- **Van Wickle Gates:** 41.826124, -71.404499, top of College St at Prospect St. Wrought iron with brick and stone piers; large centre gates normally closed, two smaller side gates open [V]. https://en.wikipedia.org/wiki/Van_Wickle_Gates
- **Carrie Tower:** 41.82677, -71.40449, NW corner of the Front Green at Prospect and Waterman. Footprint 7 x 6 m; 95 ft (29 m) [V, OSM + Brown]. Red brick with buff/limestone trim, limestone base, English Baroque clock tower, four clock faces (stopped). https://www.brown.edu/news/2023-07-17/carrie-tower
- **John Hay Library:** 41.82643, -71.40497, Prospect St facing the gates. 52 x 32 m. Beaux-Arts, white Vermont marble, 1910 [V]. https://en.wikipedia.org/wiki/John_Hay_Library
- **Sayles Hall:** 41.82621, -71.40253, east side of the green, 45 x 23 m, axis 85°, 2 levels [V, OSM]. [M] Granite Romanesque hall with a gabled front and a central tower.
- **Manning Hall:** 41.82646, -71.40389, 29 x 13 m [V, OSM]. [M] Small grey Greek Doric temple front on the west side of the green.
- **Hope College:** 41.82674, -71.40386, 38 x 13 m [V, OSM]. [M] Plain 4-storey red brick dormitory, 1822.
- **Faunce House / Faunce Arch:** 41.82687, -71.40292 [V, OSM]. [M] Brick building with an arched passage through it at the north end of the green.
- **Soldiers Memorial Gate:** 41.82637, -71.40056, 16 x 3 m, 1921 [V, OSM]. [M] Stone memorial arch on Thayer Street.
- **Statues on the green [V, OSM]:** Marcus Aurelius equestrian bronze (41.82626, -71.40200, 1908), Brown Bear (41.82668, -71.40283, 1923), Caesar Augustus (41.82508, -71.40142), Slavery Memorial (41.82659, -71.40415, 2014; a broken iron chain and half-buried ball [M]).

#### 8. RISD Museum
- **Where:** 41.82652, -71.40770. Entrances at 224 Benefit St (uphill) and 20 North Main St (downhill) [M for the address numbers].
- **Look [V]:** The Benefit Street side is a street-level entry to a large 6-storey structure built into the steep slope. Chace Center on North Main: 49 x 20 m, 3 levels (OSM).
- **Look [M]:** Benefit Street front (Radeke Building, 1926) is red brick Georgian Revival. The Chace Center (2008) is a modern grey brick and glass box facing North Main Street.
- Source: https://en.wikipedia.org/wiki/Rhode_Island_School_of_Design_Museum

#### 9. Rhode Island Hospital
- **Where:** campus centre 41.81107, -71.40900. 593 Eddy St. Standing, in use.
- **Buildings [V, OSM]:** Zecchino Pavilion 41.81185, -71.40922, 67 x 66 m, 50 m, 10 levels (the 1955 main 10-storey block); Anderson Emergency / Bridge building 41.81063, -71.40907, 116 x 94 m, 8 levels; Cancer Center and APC 41.81187, -71.41026, 81 x 56 m, 12 levels; Jane Brown Building 41.81259, -71.40917, 78 x 45 m; Davol Building 41.81121, -71.40864, 100 x 69 m.
- **History [V]:** Southwest Pavilion, 1900, Victorian (Stone, Carpenter & Willson). [M] red brick with turrets.
- Source: https://en.wikipedia.org/wiki/Rhode_Island_Hospital

#### 10. Big Blue Bug (Nibbles Woodaway)
- **Where:** 41.80708, -71.40556, on the roof of Big Blue Bug Solutions (building 36 x 23 m at 41.80711, -71.40583), 161 O'Connell St, beside I-95. Standing.
- **Look [V]:** Giant blue termite, 58 ft (18 m) long, 9 ft (2.7 m) tall, wire mesh and fibreglass, 1980. [M] Bright blue, faces the highway side-on; seasonally dressed (antlers and red nose in December).
- Source: https://en.wikipedia.org/wiki/Big_Blue_Bug

#### 11. Federal Hill gateway arch and La Pigna
- **Where:** 41.82324, -71.42154 (OSM "Welcome Gateway"), spanning Atwells Avenue just west of I-95.
- **Look [V]:** Arch built 1979-81. "La Pigna", a pine cone (often mistaken for a pineapple), 11.5 ft tall, 750 lb, hangs from the centre.
- **Status [V]:** La Pigna was taken down on 2 September 2026 for restoration and re-gilding in 24-karat gold, with the arch to be cleaned and relit. A later WJAR headline reads "Newly restored 'La Pigna' sculpture glistens atop Federal Hill", so it appears to be back up; I did not open that article to get the date. Model it gold.
- **Look [M]:** A single flat segmental arch of concrete spanning the two-lane avenue, sprung from a pier on each sidewalk. No published span or height found.
- **Next to it [V, OSM]:** Garibaldi Square with a Giuseppe Garibaldi statue (41.82349, -71.42119), and Sister Dominica Manor, a 53 m apartment slab (41.82280, -71.42117, 42 x 21 m) that is the tall thing you see at the gateway.
- Sources: https://turnto10.com/news/local/federal-hills-la-pigna-comes-down-for-restorations-sept-2-2026 ; https://www.theclio.com/entry/22279

#### 12. Classical High School
- **Where:** 41.81749, -71.42078. Standing, in use.
- **Footprint:** main block 131 x 34 m, axis 57°, 3 levels; plus auditorium 41 x 36 m, cafeteria 48 x 41 m, athletic building 55 x 30 m [V, OSM].
- **Look [V]:** Finished 1970, Brutalist. [M] Long low brick-and-concrete bar with flat roof. Central High School (92 x 58 m, 41.81654, -71.42083) is immediately south.
- Source: https://en.wikipedia.org/wiki/Classical_High_School

#### 13. Hope High School
- **Where:** 41.83494, -71.40343. 324 Hope St. Standing, in use. Current building completed 1936 [V].
- **Look [M]:** Large red brick Georgian/Colonial Revival school, three storeys, long symmetrical front facing Hope Street with a white central cupola. Not confirmed this session.
- Source: https://en.wikipedia.org/wiki/Hope_High_School_(Rhode_Island)

#### 14. Rhode Island Convention Center
- **Where:** 41.82453, -71.41666. Sabin St. Standing, in use.
- **Footprint:** 197 x 154 m, axis 76° [V, OSM].
- **Look [V]:** Opened 1993. Five-storey glass front; 100,000 sq ft exhibit hall at ground level, ballroom above. Skybridges to the arena and to the Omni hotel.
- Source: https://en.wikipedia.org/wiki/Rhode_Island_Convention_Center

#### 15. Thayer Street
- **Where:** commercial stretch roughly 41.8262 to 41.8300 along lon -71.4008 (Waterman St north to Bowen St). Runs north-south.
- **Landmarks [V, OSM]:** Avon Cinema 41.82886, -71.40088; Brown University Bookstore 41.82834, -71.40079 (244 Thayer); Sciences Library tower at the Waterman corner (item 61).
- **Look [M]:** Avon is a 1930s single-screen cinema with an Art Deco marquee and vertical "AVON" sign. See the building-stock section.

#### 16. India Point Park
- See the out-of-box table: only the west end is inside. [M] Open waterfront lawn at the head of Narragansett Bay, with the old dock pilings in the water. The 50 ft wide pedestrian bridge over I-195 [V] lands at 41.81871, -71.39392.
- Source: https://en.wikipedia.org/wiki/India_Point_Park

---

### B. Missing: Downtown, Kennedy Plaza and the financial district

#### 17. Soldiers' and Sailors' Monument
- **Where:** 41.82444, -71.41234, Kennedy Plaza in front of City Hall. Standing.
- **Look [V]:** 1871, sculptor Randolph Rogers. 42 ft (12.8 m) tall, blue Westerly granite with bronze figures. Allegorical "America" on top; stars, wreaths, an eagle and the Rhode Island anchor on the upper granite panels.
- **Look [M]:** Stepped square granite pedestal with four bronze servicemen at the corners (infantry, cavalry, artillery, navy) below the top figure.
- Source: https://commemorativeworksprovidenceri.digitalscholarship.brown.edu/items/show/5

#### 18. Burnside statue (Burnside Park)
- **Where:** 41.82583, -71.41172. Burnside Park is the green north-west of Kennedy Plaza (park centre 41.82528, -71.41217).
- **Look [V]:** Bronze equestrian statue of Gen. Ambrose Burnside by Launt Thompson, dedicated 1887. Statue about 13.5 ft (4.1 m) tall, 1.5 times life size; horse standing with all four feet on the ground, facing straight ahead; granite pedestal. Another Wikipedia page calls the monument "20-foot tall", which fits statue plus pedestal.
- Source: https://en.wikipedia.org/wiki/Equestrian_statue_of_Ambrose_Burnside

#### 19. Bajnotti Fountain (Carrie Brown Memorial Fountain)
- **Where:** 41.82552, -71.41214, Burnside Park.
- **Look [V]:** Bronze figure-group fountain by Enid Yandell, erected 1901, in a circular basin with a rounded curb. Gift of Paul Bajnotti in memory of his wife Carrie Brown.
- **Look [M]:** A tangle of several bronze figures (the "Struggle of Life") rising from the centre of a round pool about 10 m across.
- Source: https://commemorativeworksprovidenceri.digitalscholarship.brown.edu/items/show/3

#### 20. The Hiker
- **Where:** 41.82520, -71.41129, east edge of Kennedy Plaza / Burnside Park [V, OSM].
- **Look [V]:** Bronze Spanish-American War soldier by Theo Alice Ruggles Kitson (one of about 50 copies). [M] Life-size-plus infantryman in a slouch hat holding a rifle across his body, on a rough granite boulder base.
- Source: https://en.wikipedia.org/wiki/The_Hiker_(Kitson)

#### 21. Federal Building and U.S. Courthouse
- **Where:** 41.82582, -71.41047, NE end of Kennedy Plaza, on axis with City Hall. Standing, in use as a federal court. OSM: height 15 m, 4 levels.
- **Look [V]:** 1908 (Clarke & Howe), Beaux-Arts. Five-storey rectangle with a central courtyard, New Hampshire granite over steel, rusticated base. End pavilions each with four three-storey Corinthian columns; arched double-height third-storey windows; heavy balustrade above the fourth-storey cornice partly hiding the fifth storey and a lead-coated copper roof. Twice-life-size marble statue groups at the front.
- **Next door [V, OSM]:** John O. Pastore Federal Building and Post Office, 41.82630, -71.41079, 66 x 42 m, 3 levels. Three-storey WPA-era Stripped Classical building with Art Deco elements [V, https://en.wikipedia.org/wiki/John_O._Pastore_Federal_Building]. [M] Limestone-faced.
- Source: https://en.wikipedia.org/wiki/Federal_Building_(Providence,_Rhode_Island)

#### 22. One Financial Plaza (Hospital Trust Tower)
- **Where:** 41.82533, -71.41008. Standing, in use.
- **Footprint:** 46 x 28 m, axis 136°. 125 m (410 ft); OSM says 28 levels [V].
- **Look [V]:** International Style slab, second tallest in the state; facade in precast concrete and travertine; helipad on the roof. [M] Pale stone-coloured, strong vertical piers with dark window strips, flat top.
- Source: https://en.wikipedia.org/wiki/One_Financial_Plaza_(Providence)

#### 23. 50 Kennedy Plaza (former Fleet Center)
- **Where:** 41.82494, -71.41059. Standing, in use.
- **Footprint:** 60 x 37 m, axis 135°. 285 ft (87 m), 20 levels [V].
- **Look [V]:** Postmodern, granite framing green reflective glass; sits between the Superman Building and One Financial Plaza. [M] Stepped top with a gabled/pedimented crown, 1985.
- Source: https://en.wikipedia.org/wiki/50_Kennedy_Plaza

#### 24. Textron Tower
- **Where:** 41.82497, -71.40921. 40 Westminster St. Standing, Textron headquarters.
- **Footprint:** 51 x 26 m, axis 94°. 311 ft (95 m), 23 levels [V].
- **Look [V]:** Modern slab by Shreve, Lamb & Harmon; marble-sheathed first storey under a concrete-grid curtain wall. [M] Off-white concrete grid, "TEXTRON" lettering near the top, close to the river.
- Source: https://en.wikipedia.org/wiki/Textron_Tower

#### 25. Turk's Head Building
- **Where:** 41.82461, -71.40995, at the fork of Westminster and Weybosset Streets. Standing; OSM tags it apartments.
- **Footprint:** 45 x 37 m bounding box. 215 ft (66 m), 16 storeys, completed 1913 [V].
- **Look [V]:** A stone Turk's head (turbaned Ottoman face) on the third-floor facade (41.82475, -71.40989).
- **Look [M]:** V-shaped flatiron plan with a rounded prow pointing east at the street fork; granite base, light brick shaft, deep cornice.
- Source: https://en.wikipedia.org/wiki/Turk%27s_Head_Building

#### 26. The Arcade (Westminster Arcade)
- **Where:** 41.82396, -71.41043. Runs through the block from 130 Westminster St to 65 Weybosset St. Standing; shops below, micro-apartments above since 2013.
- **Footprint:** 67 x 35 m, axis 136° [V, OSM].
- **Look [V]:** 1828, Greek Revival, granite, brick and cast iron. Each street end is a Greek temple front with six massive Ionic granite columns. Westminster end has a triangular pediment; Weybosset end has a block-and-panel parapet above a plain entablature. Skylit gable roof running the full length, ridge aligned with the pediment. Three storeys inside with cast-iron balcony railings.
- **Caution:** Wikipedia gives the columns as 45 ft (14 m) high. For a three-storey building that reads like the height of the whole front; treat the columns as roughly two storeys plus (I could not confirm a better figure).
- Source: https://en.wikipedia.org/wiki/Westminster_Arcade

#### 27. Providence Biltmore (Graduate by Hilton Providence)
- **Where:** 41.82443, -71.41339. 11 Dorrance St, south corner of Kennedy Plaza beside City Hall. Standing, open as a hotel.
- **Footprint:** 57 x 53 m, axis 136°. 67 m, 18 floors [V].
- **Look [V]:** 1922, Warren & Wetmore, neo-Federal. The red neon "BILTMORE" rooftop sign was kept through the 2019 renaming.
- **Look [M]:** Red brick with stone base and trim; the upper floors form a V/L-shaped tower above a wider base; a glass exterior elevator runs up one face; the sign stands on a frame on the roof, letters facing the plaza.
- Source: https://en.wikipedia.org/wiki/Providence_Biltmore

#### 28. Rhode Island Hospital Trust Building (RISD Fleet Library and dorms)
- **Where:** 41.82561, -71.40969. 15 Westminster St. Standing; RISD library on the banking floor, dormitory above.
- **Footprint:** 58 x 52 m, axis 136°. 54 m, 11 storeys [V].
- **Look [V]:** 1920, York & Sawyer, a Renaissance palazzo stretched to eleven storeys; marble on the two lower levels, limestone above; steel frame. Banking hall with 24 Corinthian columns inside.
- Source: https://en.wikipedia.org/wiki/Rhode_Island_Hospital_Trust_Building

#### 29. Custom House, Banigan, Union Trust (financial district fill)
- **U.S. Customshouse / John E. Fogarty Judicial Annex:** 41.82439, -71.40932, 24 Weybosset St, 38 x 19 m. 1857, three storeys, Quincy granite, quoined corners, hip roof and a metal dome [V]. https://en.wikipedia.org/wiki/United_States_Customshouse_(Providence,_Rhode_Island)
- **Banigan Building:** 41.82457, -71.40907, 86 x 22 m bounding box, 12 levels (OSM). [M] 1896 granite office block, Providence's first tall steel-frame building.
- **Union Trust Company Building:** 41.82362, -71.41134, 170 Westminster at Dorrance, 29 x 21 m, 12 storeys, 1901. Brick and stone with marble trim; round-arched second-floor windows with elaborate keystones [V]. Now apartments. https://en.wikipedia.org/wiki/Union_Trust_Company_Building_(Providence,_Rhode_Island)
- **Wilcox Building:** 41.82417, -71.40945, 32 x 22 m, 6 levels (OSM).

#### 30. Crawford Street Bridge (present)
- **Where:** about 41.8242, -71.4080 (OSM bridge segment "South Water Street"), at the south end of the downtown river walls, beside Memorial Park.
- **Status [V]:** The famous wide deck was removed; several narrower bridges replaced it and the river was uncovered (project completed 1996).
- **Look [M]:** Low multi-arch road bridges faced in granite-coloured stone with ornamental railings and lamp posts, same family as the College Street, Steeple Street and Exchange Street bridges upstream (OSM bridge points: College St 41.82539, -71.40858; Steeple St 41.82691, -71.41044; Exchange St 41.82712, -71.41227).
- Source: https://en.wikipedia.org/wiki/Crawford_Street_Bridge_(Providence,_Rhode_Island)

#### 31. Old Union Station
- **Where:** 41.8258, -71.4133, north side of Kennedy Plaza / Exchange Terrace. Standing; offices, restaurants and a food hall ("Track 15").
- **Look [V]:** 1898, five large buildings in distinctive yellow brick forming the north side of the plaza. [M] Red hipped roofs, arched windows, the centre building largest.
- Source: https://en.wikipedia.org/wiki/Union_Station_(Providence)

#### 32. Providence Journal buildings
- **75 Fountain Street:** 41.82375, -71.41583 (address match). 1934, Albert Kahn; sold in 2015 to Nordblom and Cornish Associates for redevelopment, with the Journal remaining as a tenant as of 2017 [V]; I could not confirm who occupies it in 2026. [M] Four-to-five-storey red brick and limestone Georgian Revival block filling its street front.
- **Old Journal Building, 203 Westminster Street:** 41.82354, -71.41253, 62 x 29 m, 3 levels (OSM). 1906; covered in enamelled metal panels in 1955 and uncovered again in the mid-1980s [V, SAH Archipedia]. [M] Ornate Beaux-Arts front with giant Corinthian columns and a mansard.
- **Printing plant:** OSM "Providence Journal", 41.82807, -71.42412, 144 x 110 m, 2 levels, on Kinsley Avenue by the river. Status in 2026 not checked.
- Sources: https://sah-archipedia.org/buildings/RI-01-PR30 ; https://architecturehereandthere.com/2018/02/15/downsizing-newspapers/

#### 33. Haven Brothers Diner
- **Where:** 41.82402, -71.41254, parked at the kerb beside City Hall (Dorrance / Fulton St) in the evenings [V, OSM].
- **Look [V]:** One of the oldest restaurants on wheels in America, founded 1893 as a horse-drawn lunch wagon. [M] A shiny aluminium diner trailer hauled by a truck cab, with a lit sign; it is there at night and gone by day, which could be a nice day/night touch.
- Source: https://en.wikipedia.org/wiki/Haven_Brothers_Diner

---

### C. Missing: Downcity (Westminster / Weybosset / Washington)

#### 34. Providence Performing Arts Center (Loew's State)
- **Where:** 41.82120, -71.41213. 220 Weybosset St. Standing, in use.
- **Footprint:** 92 x 59 m bounding box, axis 124° [V, OSM].
- **Look [V]:** 1928 movie palace by Rapp & Rapp, 3,100 seats. Tower and marquee carry red neon; a "PROVIDENCE" vertical sign and LED marquee were added in 2000.
- **Look [M]:** Narrow ornate terracotta-and-brick entrance front on Weybosset Street with the tall vertical blade sign above the marquee; the large plain auditorium box sits behind.
- Sources: https://en.wikipedia.org/wiki/Providence_Performing_Arts_Center ; https://rhodetour.org/items/show/388

#### 35. Trinity Rep (Lederer Theater Center, former Majestic Theatre)
- **Where:** 41.82221, -71.41646. 201 Washington St. Standing, in use.
- **Footprint:** 46 x 36 m, axis 136°, 4 levels [V, OSM].
- **Look [M]:** 1917 theatre with a white glazed terracotta classical front (arched windows, pilasters) on Washington Street.
- Source: https://en.wikipedia.org/wiki/Trinity_Repertory_Company

#### 36. Shepard Company Building and Shepard's clock
- **Where:** block between Westminster, Clemence, Washington and Union Streets; OSM halves at 41.82277, -71.41350 (52 x 41 m) and 41.82323, -71.41392 (66 x 34 m), 6 levels. Standing; state-owned, used by URI [V].
- **Look [V]:** Former department store grown in stages from the 1870s to fill the block. A Victorian cast-iron street clock stands outside on Westminster Street ("meet me under the Shepard's clock"). A 1998 sculpture, "Time Wave", on the Washington Street side riffs on it.
- **Look [M]:** Brick and stone Victorian commercial fronts with a rounded corner; the clock is a two-faced post clock about 4-5 m tall at the kerb.
- Sources: https://en.wikipedia.org/wiki/Shepard_Company_Building ; https://atlasobscura.com/places/time-wave

#### 37. Grace Church
- **Where:** 41.82183, -71.41352. 300 Westminster St at Mathewson St. Standing, in use.
- **Footprint:** 51 x 28 m, axis 136° [V, OSM].
- **Look [V]:** 1845-46, Richard Upjohn, Gothic Revival, notable for its asymmetrical massing (tower at one corner). A glass-walled single-storey pavilion has been added beside it (OSM "The Pavilion at Grace", 38 x 13 m).
- **Look [M]:** Dark brownstone, corner tower with a tall stone spire on the Westminster/Mathewson corner.
- Source: https://en.wikipedia.org/wiki/Grace_Church_(Providence,_Rhode_Island)

#### 38. Beneficent Congregational Church ("Round Top")
- **Where:** 41.82001, -71.41352. 300 Weybosset St. Standing, in use.
- **Footprint:** 68 x 36 m bounding box including the rear wing, axis 145° [V, OSM].
- **Look [V]:** Built 1809, remodelled Greek Revival in 1836; brick, with a prominent dome that resembles the Massachusetts State House. The dome was gold leaf until copper sheeting replaced it (decision 1987); it now has a green patina.
- **Look [M]:** Cream/buff painted walls, white Doric columned portico facing Weybosset Street, low dome on a drum.
- **Neighbour [V, OSM]:** Beneficent House, 41.81946, -71.41425, 74 x 32 m, 9 levels ([M] a 1960s Paul Rudolph brick apartment slab).
- Source: https://en.wikipedia.org/wiki/Beneficent_Congregational_Church

#### 39. Cathedral of Saints Peter and Paul
- **Where:** 41.81930, -71.41655, Cathedral Square (square centre 41.81975, -71.41701). Standing, in use.
- **Footprint:** 72 x 42 m, axis 151° [V, OSM].
- **Look [V]:** Neo-Romanesque, designed 1873 by Patrick Keely; Connecticut brownstone; two towers each 156 ft (48 m) high; 156 ft wide (across the transepts); rose windows; a clock in the tower; roof replaced 2021.
- **Look [M]:** Twin square flat-topped towers flank the main front, which faces north-west onto the paved Cathedral Square plaza; cross-shaped plan with a steep gable roof.
- Source: https://en.wikipedia.org/wiki/Cathedral_of_Saints_Peter_and_Paul_(Providence,_Rhode_Island)

#### 40. Providence Public Library (central)
- **Where:** 41.82197, -71.41715. 225 Washington St / 150 Empire St. Standing, in use.
- **Footprint:** two joined blocks, 60 x 36 m (1900) and 51 x 43 m (1954 addition), 4 levels [V, OSM].
- **Look [V]:** 1900 Renaissance-style building plus a large 1954 addition. [M] The old part is pale stone/brick Venetian Renaissance with arched windows on Washington Street; the 1954 part on Empire Street is plain mid-century.
- Source: https://en.wikipedia.org/wiki/Providence_Public_Library

#### 41. Amica Mutual Pavilion (the "Dunk", former Civic Center)
- **Where:** 41.82351, -71.41806. 1 LaSalle Square. Standing, in use.
- **Footprint:** 147 x 106 m, axis 128° [V, OSM].
- **Look [V]:** Indoor arena, built 1972. Main sign faces Sabin Street; signage changed with the 2022 renaming. [M] Squat concrete drum/box with a glass lobby front added in the 2000s.
- **Next door [V, OSM]:** Hilton Providence, 41.82294, -71.41856, 80 x 26 m, 14 levels.
- Source: https://en.wikipedia.org/wiki/Amica_Mutual_Pavilion

#### 42. Omni Providence Hotel and The Residences
- **Where:** Omni 41.82522, -71.41599; Residences 41.8250, -71.41528. Standing, in use. Shared podium 111 x 56 m [V, OSM].
- **Size [V]:** Omni 328 ft (100 m), 25 floors. Residences 52 ft taller (about 116 m, 380 ft), third tallest in the state.
- **Look [V]:** Neo-traditional; brick facades and a pitched roof; the second tower has matching windows and styling.
- **Look [M]:** Two red-brick towers with steep gabled, green-grey peaked roofs and gable ends, on a stone-trimmed base; linked by skybridge to the mall and the convention center.
- Sources: https://en.wikipedia.org/wiki/Omni_Providence_Hotel ; https://en.wikipedia.org/wiki/The_Residences_Providence

---

### D. Missing: Capital Center and the rivers

#### 43. Waterplace Park and basin
- **Where:** basin 41.82685, -71.41394; stage/amphitheatre 41.82726, -71.41392 [V, OSM].
- **Look [V]:** Finished 1994 on the Woonasquatucket River at the site of the old Great Salt Cove. Connected to about 3/4 mile of cobblestone riverwalk, mostly below street level; Venetian-style pedestrian bridges cross the river.
- **Look [M]:** A round tidal basin roughly 100 m across with stone-stepped amphitheatre seating on one side, a small pavilion/restaurant building, a fountain jet in the middle, and tunnels where the walk passes under the road bridges.
- Source: https://en.wikipedia.org/wiki/Waterplace_Park

#### 44. WaterFire braziers
- **Where:** along the river from Waterplace basin (41.8269, -71.4139) east to the confluence near Steeple Street (41.8269, -71.4104), then south down the Providence River past College Street to about Memorial/South Main Street Park (41.8235, -71.4080). Approximate line.
- **Look [V]:** Eighty-six braziers, each holding about 33 pieces of wood; some float just above the water surface, others are mounted on the piers of former bridges. Lit May to November on event nights.
- **Look [M]:** Black steel basket braziers about 1 m across on low floats, spaced about every 10-15 m down the centre line of the river; black wood-tending boats.
- Source: https://en.wikipedia.org/wiki/WaterFire

#### 45. Capital Center office and condo buildings
- **One Citizens Plaza:** 41.82742, -71.41078, at the meeting of the Moshassuck and Woonasquatucket. 50 x 46 m, 180 ft (55 m), 13 storeys, 1991 [V]. [M] Wedge-shaped red brick and granite block with a pointed prow toward the confluence. https://en.wikipedia.org/wiki/One_Citizens_Plaza
- **Waterplace Towers:** 41.82744, -71.41277 (second tower) on a podium 118 x 75 m. Two condo towers, 235 ft (72 m) and 213 ft (65 m), completed 2009 [V]. [M] Brick-and-glass towers with balconies. https://en.wikipedia.org/wiki/Waterplace_Towers
- **Blue Cross & Blue Shield of RI HQ:** 41.828258, -71.413242. LEED-certified high-rise [V]. [M] About 13 storeys, curved blue-green glass curtain wall, 2009.
- **IGT (former GTECH) Building:** 41.82649, -71.41509, 64 x 38 m, 10 levels [V, OSM]. [M] Glass box on a garage podium facing the basin.
- **Gateway Center:** 41.82834, -71.41376, 90 x 43 m, 3 levels (OSM); Courtyard hotel 41.82577, -71.41449, 88 x 28 m, 8 levels; Station Row Apartments 41.83042, -71.41176, 170 x 59 m, 6 levels.

#### 46. Veterans Memorial Auditorium and the Masonic Temple (Renaissance Hotel)
- **Where:** auditorium 41.82992, -71.41714 (71 x 28 m); hotel 41.82998, -71.41657 (64 x 26 m, axis 147°). Avenue of the Arts / Francis St, facing the State House. Both standing, in use.
- **Look [V]:** Masonic Temple begun 1927, left unfinished for decades, opened as a hotel in 2007; Greek Revival/neoclassical. Auditorium finished 1950, 1,931 seats.
- **Look [M]:** Pale limestone, the hotel with a giant Ionic colonnade across its upper storeys.
- **Nearby [V]:** Gloria Dei Evangelical Lutheran Church, 41.82944, -71.41750, 15 Hayes St: single-storey patterned brick, 1925-28, tower with a stepped gable roof, corner turrets (one with a lantern spire, one a needle), Swedish in character. Rhode Island Medical Society Building, 41.82944, -71.41667: two-storey brick Federal Revival, five bays, bowed south bay.
- Sources: https://en.wikipedia.org/wiki/Renaissance_Providence_Hotel ; https://en.wikipedia.org/wiki/Gloria_Dei_Evangelical_Lutheran_Church

---

### E. Missing: Memorial Park, South Main Street and the foot of College Hill

#### 47. World War I Memorial
- **Where:** 41.82518, -71.40783, Memorial Park, between South Main Street and the river, opposite the County Courthouse. Standing (moved here in the 1990s from the old Post Office Square).
- **Look [V]:** Paul Cret with sculptor C. P. Jennewein, 1929. Fluted granite (Westerly) shaft with a statue of Peace on top, on a low circular base carrying a relief frieze (base about 80 ft across in the design).
- **Height disagreement:** the competition design called for a 108 ft shaft; an HMdb marker and OSM give 150 ft (45.7 m) for the built monument. Use about 35-45 m.
- Sources: https://www.hmdb.org/m.asp?m=151711 ; https://architecturehereandthere.com/2015/03/06/crets-wandering-wwi-shaft/

#### 48. Other Memorial Park pieces
- **Rhode Island Holocaust Memorial:** 41.82491, -71.40787. 2015, Jonathan Bonner. Six dark-grey granite columns of varying height (one blog says 3 to 10 ft), a light-grey granite walkway inlaid with stone "rail tracks" that narrow as they go, and a round white "life stone" [V]. https://en.wikipedia.org/wiki/Rhode_Island_Holocaust_Memorial
- **World War II Memorial:** 41.82467, -71.40742 [V, OSM]. [M] A ring of tall granite pillars around a circular paved floor map, 2007.
- **Korean War Memorial:** 41.82539, -71.40799 [V, OSM]. [M] A single bronze soldier in a poncho on a low base.
- **Gun Totem:** about 41.8250, -71.4080 (approx., Atlas Obscura gives 41.825, -71.408), on South Main Street by the courthouses. Boris Bally, 2001: a 12 ft (3.7 m) concrete obelisk, 3,500 lb, with about 1,000 guns embedded and partly exposed [V]. https://atlasobscura.com/places/gun-totem
- **Irish Famine Memorial:** 41.82334, -71.40786, on the riverwalk a little south. Robert Shure, dedicated 2007: heroic-scale bronze group of three figures on a round stone base, with a low wall of narrative plaques, donor bricks, granite paving and flags [V]. https://commemorativeworksprovidenceri.digitalscholarship.brown.edu/items/show/10
- **9/11 memorial ("IX State Memorial and Remembrance Park"):** 41.82339, -71.40800 [V, OSM].

#### 49. Providence County Courthouse (Licht Judicial Complex)
- **Where:** 41.82549, -71.40708. 250 Benefit St, with entrances on both South Main Street (downhill, west) and Benefit Street (uphill, east). Standing, in use (Supreme Court and Superior Court).
- **Look [V]:** Georgian Revival, red brick with granite and limestone trim, 216 ft (66 m) to the top of its tower.
- **Look [M]:** Built about 1930, stepping up the hill in tiers of gabled brick wings, capped by a tall square Georgian clock/cupola tower. From the river side it reads as a brick ziggurat with a white-topped tower.
- Source: https://en.wikipedia.org/wiki/Providence_County_Courthouse

#### 50. Old Stone Bank
- **Where:** 41.82456, -71.40669. 86 South Main St. Standing; privately owned since 2009 (sold by Brown).
- **Footprint:** 39 x 28 m, axis 154° [V, OSM].
- **Look [V]:** Granite bank, 1854, enlarged 1896-98 (Stone, Carpenter & Willson), with a pedimented front of monumental Corinthian columns and a distinctive gold-leaf dome topped by a spire/lantern. Faces west to South Main Street and the river.
- Sources: https://en.wikipedia.org/wiki/Old_Stone_Bank ; https://sah-archipedia.org/buildings/RI-01-PR48

#### 51. Market House
- **Where:** 41.82583, -71.40829. Market Square, 4 South Main St at the foot of College Street. Standing; RISD.
- **Footprint:** 28 x 12 m, axis 51° [V, OSM].
- **Look [V]:** 1773-75, three-storey brick; originally two storeys with an open ground-floor arcade (arches later glazed with windows); low gable roof; a two-storey addition on the east end.
- **Look [M]:** Red brick with white trim, round-arched ground-floor openings, a clock in the gable facing the river.
- Source: https://en.wikipedia.org/wiki/Market_House_(Providence,_Rhode_Island)

#### 52. First Baptist Church in America
- **Where:** 41.82747, -71.40828. 75 North Main St. Standing, in use.
- **Footprint:** 34 x 26 m, axis 80° [V, OSM].
- **Look [V]:** 1774-75. Steeple copied from an unbuilt James Gibbs design for St Martin-in-the-Fields; the first Baptist church with a steeple and bell.
- **Look [M]:** White clapboard meetinghouse about 80 ft (24 m) square with two rows of round-arched windows, set on a grassy rise; tall white tiered steeple of about 185 ft (56 m) at the west end, facing North Main Street.
- Source: https://en.wikipedia.org/wiki/First_Baptist_Church_in_America

#### 53. Fleur-de-Lys Studios
- **Where:** 41.82778, -71.40917 (Wikipedia). 7 Thomas St, north side, opposite the First Baptist Church. Standing.
- **Look [V]:** 1885, 2.5-storey wood frame; half-timbered main facade with elaborately modelled stucco panels between the timbers. [M] Ochre/yellow stucco with dark timbers and a jettied gable; very narrow.
- Source: https://en.wikipedia.org/wiki/Fleur-de-lys_Studios

#### 54. Roger Williams National Memorial
- **Where:** park centre 41.83001, -71.41051; bounded by North Main, Canal and Smith Streets and Park Row [V]. About 4.5 acres [M].
- **Contents [V, OSM]:** visitor centre in the 1736 Antram-Gray House at the north end (41.83132, -71.41078, 15 x 14 m); Roger Williams Spring / the Hahn Memorial well (41.83055, -71.41052).
- **Look [M]:** A flat lawn with trees and paths; the visitor centre is a small two-storey wooden colonial house; the spring is a stone-curbed well in a small sunken court.
- Source: https://en.wikipedia.org/wiki/Roger_Williams_National_Memorial

#### 55. Cathedral of St. John (Episcopal)
- **Where:** 41.83110, -71.40999. 271 North Main St. **Closed since 2012** [V]; building still standing as far as I could tell.
- **Footprint:** 48 x 32 m, axis 80° [V, OSM].
- **Look [V]:** 1810, John Holden Greene, early Gothic Revival. [M] Grey stone with a square west tower carrying a wooden belfry stage, pointed-arch windows on a Georgian box; old churchyard beside it.
- Source: https://en.wikipedia.org/wiki/Cathedral_of_St._John_(Providence,_Rhode_Island)

---

### F. Missing: College Hill and Benefit Street

#### 56. Prospect Terrace Park and the Roger Williams statue
- **Where:** statue 41.82983, -71.40737; park on Congdon Street. Standing.
- **Look [V]:** 1939 (architect Ralph Walker, sculptor Leo Friedlander). Granite statue of Roger Williams about 15 ft (4.6 m) tall (NPS says 14 ft), standing in a granite arch/portal about 27 ft (8.3 m) high, gazing west over downtown; his remains are in a tomb beneath. The terrace is a railed overlook with the best skyline view in the city.
- Sources: https://en.wikipedia.org/wiki/Prospect_Terrace_Park ; https://commemorativeworksprovidenceri.digitalscholarship.brown.edu/items/show/9

#### 57. Old State House
- **Where:** 41.82915, -71.40873. 150 Benefit St, front facing downhill to North Main Street. Standing.
- **Footprint:** 27 x 21 m, axis 83° [V, OSM].
- **Look [V]:** Georgian, largely complete 1762. Flemish-bond red brick with rusticated brownstone quoins and wooden trim; a large tower added on the (west) Main Street side in the 19th century.
- **Look [M]:** Two storeys over a raised basement, the tower square with a white wooden belfry/cupola; sits at the top of a sloping lawn (the "Parade").
- Source: https://en.wikipedia.org/wiki/Old_State_House_(Providence,_Rhode_Island)

#### 58. Benefit Street small landmarks
- **State Arsenal:** 41.82849, -71.40834, 176 Benefit St, 26 x 16 m. 1843, Gothic Revival, two storeys and basement [V]. [M] Stuccoed stone front with two castellated octagonal towers. https://en.wikipedia.org/wiki/State_Arsenal_(Providence,_Rhode_Island)
- **Brick Schoolhouse:** 41.82861, -71.40944, 24 Meeting St. Small 18th-century brick school [V].
- **Providence Athenaeum:** 41.82584, -71.40628, 251 Benefit St, 29 x 24 m. 1838, William Strickland, Greek Revival; three-storey addition 1914; the Gothic Revival Richmond Fountain (1873) stands in front [V]. [M] Grey granite temple front with two Doric columns set between side walls, on a raised terrace facing west. https://en.wikipedia.org/wiki/Providence_Athenaeum
- **Stephen Hopkins House:** 41.82518, -71.40648, 15 Hopkins St. L-shaped 2.5-storey wood-frame house, 1707/1742 [V]. [M] Dark red clapboard.
- **First Unitarian Church:** 41.82439, -71.40498, Benefit at Benevolent St, 34 x 26 m. Dedicated 1816; pedimented portico in front of a tower and tall spire; spire 189 ft 11 in (57.9 m); original plan 77 x 80 ft [V]. [M] Light grey stone body with a white steeple. https://en.wikipedia.org/wiki/First_Unitarian_Church_of_Providence
- **Hope Club:** 41.82480, -71.40514, 6 Benevolent St, 49 x 34 m [V, OSM]. [M] Four-storey red brick Victorian clubhouse.
- **Candace Allen House:** 41.82480, -71.40437, 12 Benevolent St. Brick two-storey Federal house, hip roof with a small monitor, five bays, Corinthian-columned portico [V].
- **Nightingale-Brown House:** 41.82246, -71.40297, 357 Benefit St. 1791, large three-storey wood-frame house, five bays with a pedimented projecting centre, hip roof with a low balustrade [V]. [M] Painted pale yellow.

#### 59. John Brown House
- **Where:** 41.82316, -71.40333. 52 Power St at Benefit St. Standing; museum.
- **Footprint:** 37 x 18 m including the rear ell, 3 levels [V, OSM].
- **Look [V]:** 1786-88. Three-storey brick, hipped roof with a flat top section, low balustrades around both the eaves and the flat; four chimneys at the sides; centre pavilion with a small pediment; portico on sandstone Doric columns with a Palladian window above.
- **Nearby NHL houses [V]:** Thomas P. Ives House, 41.82333, -71.40278, 66 Power St (brick, Federal, 1803-06); Corliss-Carrington House, 41.8225, -71.40167, 66 Williams St (1812).
- Source: https://en.wikipedia.org/wiki/John_Brown_House_(Providence,_Rhode_Island)

#### 60. RISD hillside buildings
- **Woods-Gerry House:** 41.82833, -71.40583, 62 Prospect St. Three-storey brick Italianate mansion by Upjohn, 1860, 55 x 75 ft [V].
- **Hope Block and Cheapside:** 41.82633, -71.40864, 22-26 North Main St. Second Empire commercial block, 1869 [V].
- **RISD College Building / Memorial Hall:** 41.82601, -71.40750 (78 x 23 m) and 41.82630, -71.40732 (34 x 22 m) [V, OSM]. Memorial Hall is the former Central Congregational Church, a brownstone Romanesque building of 1853-56 at 226 Benefit St [V].

#### 61. Brown University Sciences Library ("SciLi")
- **Where:** 41.82696, -71.40017. Thayer St at Waterman St. Standing, in use.
- **Footprint:** 26 x 25 m. 180 ft (55 m) [V]. [M] 14 storeys.
- **Look [V]:** 1971, Brutalist concrete tower. A rooftop radio mast was removed in 2005. [M] Square exposed-concrete shaft with deep vertical fins and narrow window slots, wider cantilevered top floors.
- Source: https://en.wikipedia.org/wiki/Sciences_Library_(Brown_University)

#### 62. Other Brown buildings a local would know
- **List Art Building:** 41.82651, -71.40544, 64 College St, 55 x 38 m, 5 levels [V, OSM]. [M] 1971, Philip Johnson, exposed concrete with a row of sawtooth skylights on the roof and a colonnade.
- **Rockefeller Library ("the Rock"):** 41.82567, -71.40515, 67 x 50 m, 4 levels, 1964, Brutalist [V].
- **Annmary Brown Memorial:** 41.82428, -71.40229, 21 Brown St, 34 x 11 m. 1907, a windowless granite temple with bronze doors [V].
- **S. Stephen's Church:** 41.82566, -71.40127, 114 George St, 57 x 33 m. 1860-62, Upjohn, large stone Gothic Revival [V].
- **Lindemann Performing Arts Center:** 41.82818, -71.40235, 144 Angell St, 60 x 30 m, opened 2023 (REX) [V]. [M] A ribbed silver aluminium box lifted over a glass band.
- **Granoff Center:** 41.82829, -71.40140, 34 x 33 m [V, OSM].
- **Engineering Research Center:** 41.82636, -71.39853, 64 x 56 m, 4 levels [V, OSM].
- **Meehan Auditorium (hockey):** 41.83127, -71.39887, 73 x 73 m [V, OSM]. [M] Circular, low domed roof.
- **Pembroke Hall:** 41.82922, -71.40282, 26 x 20 m [V, OSM]. [M] Red brick with stepped gables, 1897.

#### 63. East Side schools, churches and houses (all inside the box)
- **Wheeler School:** 41.82895, -71.39788, 216 Hope St. Cluster of 3-storey buildings (Wheeler Hall 28 x 14 m, Hamilton 25 x 23 m, Morgan 45 x 16 m) [V, OSM]. [M] Red brick.
- **Moses Brown School:** 41.83371, -71.39818, Lloyd Ave / Hope St. Quaker school founded 1784 on a large wooded campus [V]. [M] Long 3-4 storey brick main building (Middle House, 1819) with a white cupola, set back behind a lawn.
- **Governor Henry Lippitt House:** 41.82828, -71.39702, 199 Hope St, 31 x 19 m. Three-storey brick Italianate on a brownstone foundation, brownstone quoins and belt courses, hipped roof with a front gable, ornate porch and porte-cochere on the north side [V].
- **Central Congregational Church:** 41.82897, -71.39606, 296 Angell St, 42 x 39 m. 1893, Carrere & Hastings, Renaissance; Guastavino tile dome, now covered in copper [V]. [M] Yellow/buff brick with twin front towers and a green dome.
- **St. Joseph's Church:** 41.82143, -71.39673, 86 Hope St, 48 x 23 m, axis 86°. Large rectangle with a steep gable roof and a square tower projecting from the front; ashlar stone with brownstone trim [V].

---

### G. Missing: Fox Point, the harbour and the Jewelry District

#### 64. Michael S. Van Leesten Memorial Bridge (pedestrian)
- **Where:** 41.82030, -71.40509. Opened 2019, renamed 2020. Standing.
- **Size [V]:** 450 ft (137 m) long (Dezeen says 394 ft); width varies 15 to 60 ft; OSM outline 144 x 21 m, axis 94° (east-west).
- **Look [V]:** Built on the piers of the old I-195 bridge. Steel superstructure clad in wood: ipe deck planks and curved wana-wood side panels; two levels with stepped seating, benches, chess tables, stainless railings; gently curving in plan.
- Sources: https://en.wikipedia.org/wiki/Michael_S._Van_Leesten_Memorial_Bridge ; https://www.dezeen.com/?p=1523244

#### 65. Point Street Bridge
- **Where:** 41.81806, -71.40348. Carries Point Street over the Providence River. Standing, in use.
- **Size [V]:** OSM outline 169 x 20 m, axis 62°. 528 ft (161 m) total, 7 spans, longest 141 ft.
- **Look [V]:** 1927, Boston Bridge Works; riveted Warren through-truss swing span on a central pivot pier, with steel stringer approach spans on granite piers. Last opened 1959.
- **Colour:** no source I found states it. Your "green" is plausible but unverified; check a recent photo.
- Sources: https://en.wikipedia.org/wiki/Point_Street_Bridge ; https://historicbridges.org/rhodeisland/pointstreetbridge/inventory.pdf

#### 66. Fox Point Hurricane Barrier
- **Where:** river gates 41.81601, -71.40149. Standing, operational.
- **Look [V]:** 1960-66. 3,000 ft (910 m) overall including dikes. Three tainter gates, each 40 ft wide and 40 ft high (12 x 12 m), with curved faces toward the bay, hung between tall concrete piers; normally raised open. A 25 ft (7.6 m) rock-and-earth dike along both shores with vehicle gates where roads cross. Pumping station, 214 x 91 ft (65 x 28 m), concrete and brick, at the west end.
- Sources: https://en.wikipedia.org/wiki/Fox_Point_Hurricane_Barrier ; https://www.bscesjournal.org/wp-content/uploads/Vol-49-No-2-06.pdf

#### 67. Iway / Providence River Bridge (I-195)
- **Where:** 41.81549, -71.40138, just south of the hurricane barrier. Standing, in use.
- **Look [V]:** Main span is a 400 ft (122 m) steel network arch (hangers cross diagonally), floated into place in 2006; three parallel arch ribs; overall bridge about 1,235-1,250 ft. Arch height given as 80 ft (the arch itself) or about 120 ft above the river.
- **Look [M]:** Painted white/light grey.
- Sources: https://artinruins.com/property/iway/ ; https://www.fhwa.dot.gov/ipd/project_profiles/ri_iway.aspx

#### 68. Manchester Street Generating Station
- **Where:** 41.81606, -71.40499, west bank of the Providence River. Standing, operating power plant.
- **Look [V]:** 1903 main building in monumental Georgian Revival, with a 1940 addition by Paul Cret on the south side; three smokestacks 321 ft (98 m) tall (a marker says 320 ft); repowered in the 1990s.
- **Look [M]:** Long red-brick turbine hall with tall arched windows; the three slim stacks are pale grey/white and stand in a row. The stacks are the tallest things on the waterfront skyline.
- Source: https://en.wikipedia.org/wiki/Manchester_Street_Generating_Station

#### 69. South Street Landing (former South Street Station)
- **Where:** 41.81840, -71.40607. 350 Eddy St. Standing; Brown offices and the RI Nursing Education Center since 2017.
- **Footprint:** 140 x 42 m, axis 62°, 6 levels [V, OSM]. Garage behind it 80 x 38 m.
- **Look [V]:** Massive brick and stone former power station built in stages 1912-52 with consistent Classical Revival styling; sat derelict for years before the renovation.
- **Look [M]:** Tall blank red-brick walls with giant arched window bays facing the river, no stacks now.
- Source: https://en.wikipedia.org/wiki/South_Street_Station_(Rhode_Island)

#### 70. Davol Square
- **Where:** 41.81765, -71.40617, Point St at Eddy St.
- **Look [V, OSM]:** Former Davol Rubber Company complex, now offices: blocks of 82 x 75 m, 86 x 14 m and 45 x 30 m, 4 levels. Interconnected brick buildings built 1880-1913 for rubber manufacturing [V]. [M] Red brick with segmental-arched windows, joined by an overhead bridge.
- Source: https://en.wikipedia.org/wiki/Davol_Square

#### 71. Wexford Innovation Center (Point225)
- **Where:** 41.82022, -71.40866. 225 Dyer St. Standing, in use. Completed 2019.
- **Footprint:** 88 x 47 m, axis 71°, 7 levels (OSM; storey count not confirmed elsewhere) [V].
- **Look [V]:** About 195,000 sq ft; river-facing east side is almost all glass with a bend in the middle; other sides have different window patterns.
- **Nearby [V, OSM]:** Aloft hotel, 41.82111, -71.40871, 79 x 40 m, 6 levels; Garrahy Judicial Complex, 41.82137, -71.40956, 77 x 49 m, with its garage 111 x 55 m; Warren Alpert Medical School, 222 Richmond St, 41.81898, -71.40855, 68 x 58 m; Providence Children's Museum, 41.81645, -71.40938, 51 x 28 m; 195 District Park on both ends of the pedestrian bridge.
- Sources: https://www.195district.com/projects/point225/ ; https://artinruins.com/property/wexford-innovation-center/

#### 72. Wickenden Street and the Coffee Exchange
- **Where:** Wickenden runs east-west along about lat 41.8194, from the Point Street Bridge (-71.4025) to Governor/Ives Street (-71.3945). Coffee Exchange: 41.81930, -71.39910, 207 Wickenden St [V, OSM].
- **Look [M]:** Coffee Exchange is a two-storey wooden house converted to a cafe, with a raised front deck.
- **Also here [V, OSM]:** Holy Rosary Church (41.81859, -71.39958, 42 x 26 m; [M] Fox Point's Portuguese parish, brick with a tower); Fox Point Veterans Memorial (41.81856, -71.40261); George M. Cohan monument (41.82027, -71.39375); The Hot Club bar on the water at 575 South Water St (41.81729, -71.40176); Community Boating Center (41.81706, -71.39714).

---

### H. Missing: Federal Hill, Broadway and the West End

#### 73. Holy Ghost Church
- **Where:** 41.82376, -71.43310. 472 Atwells Ave at Knight St. Standing, in use.
- **Footprint:** 41 x 24 m, axis 70° [V, OSM].
- **Look [V]:** Completed 1909. Red brick Italian Gothic; facade modelled on the Frari in Venice, bell tower on the campanile of St Mark's; limestone and terracotta inlays; rose window; terracotta Pentecost relief over the main door and two side doors (1928); the three peaks of the front each carry a small cupola. Called a skyline landmark visible from many points.
- Source: https://en.wikipedia.org/wiki/Holy_Ghost_Church_(Providence,_Rhode_Island)

#### 74. DePasquale Square
- **Where:** 41.82388, -71.42691, just off Atwells Avenue.
- **Look [V]:** Paved plaza ringed by restaurants with outdoor tables; central fountain dating from 1981, quatrefoil basin, multi-tier; wrecked by a car in 2019 and fully restored July 2020.
- **Look [M]:** Three-tier stone fountain about 4 m tall in a four-lobed pool; string lights overhead.
- **Other Atwells markers [V, OSM]:** Giovanni da Verrazzano monument (41.82361, -71.42958); Monsignor Cavallaro statue (41.82361, -71.42473); St. John's Park (41.82338, -71.42937).
- Source: https://www.providenceri.gov/city-announces-reopening-depasquale-square-fountain-renovations/

#### 75. Cranston Street Armory
- **Where:** 41.81259, -71.43051. Inside the box. Standing; **essentially vacant since 1996** (occasional film use; reuse plans collapsed in 2023 and were still unresolved in spring 2026) [V].
- **Footprint:** 118 x 57 m, axis 55°, 5 levels (OSM) [V].
- **Look [V]:** 1907, William R. Walker & Son. Distinctive yellow brick, crenellated turrets, decorative stonework; steel-truss frame, large open central drill hall between two end towers; 165,000 sq ft.
- **Look [M]:** A castle: two big square head-houses with corner turrets and battlements at either end of a long gabled drill shed with a green copper roof and round turrets along the sides.
- **Beside it [V]:** Dexter Training Ground (park, 41.81435, -71.43122) with a bronze statue of Ebenezer Knight Dexter at its north end (41.81567, -71.43171, 1894).
- Sources: https://en.wikipedia.org/wiki/Cranston_Street_Armory ; https://www.browndailyherald.com/article/2026/04/push-for-revitalization-of-providence-castle-persists-despite-political-roadblocks

#### 76. Broadway landmarks
- **Columbus Theatre (Uptown Theater):** 41.82019, -71.42630, 270 Broadway, 61 x 18 m, 2 levels, 1926 [V]. Closed June 2024 for renovations; 2026 status not confirmed. [M] Narrow front with a vertical sign and marquee.
- **Barnaby Castle:** 41.82045, -71.42767, 299 Broadway, 26 x 17 m, 4 levels [V, OSM]. [M] Flamboyant 1875 Victorian mansion with a conical corner tower and a glazed conservatory.
- **Wedding Cake House:** 41.81816, -71.43537, 514 Broadway, 20 x 18 m [V, OSM]. [M] 1867 Italianate house with heavy white "icing" trim.
- **Saint Mary's on Broadway:** 41.81757, -71.43670, 60 x 25 m [V, OSM], right at the west edge of the box. [M] Granite Gothic church with a tall tower.
- **Providence Public Safety Complex:** 41.81987, -71.42059, 97 x 70 m, beside I-95 [V, OSM].
- **All Saints Memorial Church:** 41.81843, -71.41887, 45 x 23 m [V, OSM]. [M] Brownstone Gothic with a square tower, on Westminster St.

---

### I. Missing: Smith Hill, Upper South Providence and mill edge

#### 77. Smith Hill
- **State office buildings north of the State House [V, OSM]:** Department of Administration (41.83290, -71.41569, 75 x 65 m); Department of Transportation (41.83218, -71.41471, 64 x 62 m); Department of Health / Cannon Building (41.83346, -71.41460, 51 x 50 m). [M] 1960s-70s modernist office blocks, 5-7 storeys, precast concrete.
- **Saint Patrick Church:** 41.83241, -71.41962, 45 x 42 m [V, OSM]. Appearance not checked.
- **Sons of Jacob Synagogue:** 41.83489, -71.41714, 24 Douglas Ave, 1906, expanded 1920s; now also a Jewish museum; next to an I-95 exit ramp [V]. [M] Two-storey brick with arched windows.
- **Providence Marriott:** 41.83565, -71.41317 (Orms St) [V, OSM].
- **The Foundry (former Brown & Sharpe works):** 41.82870, -71.41951, 235 Promenade St [V, OSM]. [M] Long 5-6 storey red brick factory ranges along the Woonasquatucket.
- **US Rubber Lofts:** 41.82738, -71.43527, 168 x 69 m [V, OSM]; **WaterFire Arts Center** 41.82880, -71.43301, 60 x 44 m [V, OSM]. Brick mill conversions on Valley Street.

#### 78. Hospitals (Upper South Providence)
- **Hasbro Children's Hospital:** 41.81131, -71.40801, east part of the RI Hospital campus. 1994. 53 x 52 m, 6 levels in OSM; one contractor page says 8 storeys, another says six [V, conflicting]. Exterior not documented in what I found. [M] Curved brick-and-glass front with coloured accents and a canopy.
- **Women & Infants Hospital:** 41.81090, -71.41337, 101 Dudley St. Standing, in use. No appearance source found. [M] 1980s brown-brick blocks of about 6-8 storeys with a newer glass pavilion.
- **Providence Gas Company Purifier House:** 41.808185, -71.40316, 200 Allens Ave. Four-storey steel-and-concrete industrial building, 1900, rehabilitated [V]. https://en.wikipedia.org/wiki/Providence_Gas_Company_Purifier_House

---

### Ordinary building stock by neighbourhood

Mostly from my own knowledge of Providence, supported where noted by the Wikipedia neighbourhood and historic-district articles. Treat colours as typical, not surveyed.

**Downtown financial district (Kennedy Plaza to the river, east of Dorrance).** Tight irregular streets on a 135°/45° grid. A handful of towers of 15-28 storeys (items 4, 22-25) rise from a base of 4-12 storey masonry office buildings from 1855-1930: grey granite, buff and red brick, limestone, terracotta. Flat roofs with heavy cornices. Ground floors are banking halls and lobbies, few shop windows. Building plots commonly 15-30 m wide (OSM examples: Exchange Bank 30 x 14 m at 4 levels, Merchants Bank 21 x 13 m at 6, Wilcox 32 x 22 m at 6).

**Downcity (Westminster, Weybosset, Washington, west of Dorrance).** Former department-store and theatre district. Continuous street walls of 3-7 storey commercial blocks, 1870-1930, in red and buff brick, cast iron, white glazed terracotta and limestone, with big upper-floor windows and glass shopfronts under signboards. Flat roofs; a few mansards. Westminster is narrow (about 12 m building to building) and one-way; Weybosset curves. Many upper floors are now apartments, and Johnson & Wales University occupies a lot of the southern end (brick halls of 4-7 storeys). Parking garages and surface lots fill gaps. Typical footprints: Peerless Lofts 61 x 53 m at 7 levels, Hotel Providence at 7, The Dean Hotel 36 x 16 m at 4.

**Capital Center (between downtown, the State House and the mall).** Built 1985-2010 on former rail yards. Large single buildings on big blocks: 6-13 storey offices and 17-31 storey hotel/condo towers in red brick with stone bands, or blue-green glass curtain wall. Flat roofs, except the Omni towers' gables. Wide roads, garage podiums, lawns, the sunken riverwalk and the basin. Little street-level retail outside the mall.

**Federal Hill / Atwells Avenue.** Atwells is a two-lane street lined with 2-4 storey mixed-use buildings: brick or wood-frame with flat or low-gabled roofs, restaurants, bakeries and delis at street level with awnings (often red, white and green), apartments above. A painted red-white-green stripe runs down the centre line of the avenue [M]. Side streets are dense wood-frame two- and three-deckers (triple-deckers: three stacked flats, three-tier front porches, flat or low hip roofs), clapboard or vinyl siding in white, cream, pale yellow, grey and tan, on narrow lots almost touching each other. Wikipedia notes two- and three-storey tenements on Atwells from the 1850s.

**West End and Broadway.** Broadway is a wide avenue of large 2.5-3 storey Victorian houses (Italianate, Second Empire with mansard roofs, Queen Anne with towers and wrap porches), wood clapboard and shingle in multi-colour paint schemes (deep reds, greens, ochres, blues, cream), many now offices or flats. Around the Armory and Dexter Training Ground: similar but slightly smaller Victorian houses plus triple-deckers. Further south-west toward Cranston Street: plainer two- and three-deckers, corner stores, some vacant lots.

**College Hill / Benefit Street.** Steep hill rising east from North and South Main Streets. Benefit Street: closely spaced 2.5-storey Georgian and Federal wood houses built right at the sidewalk, 1750-1830, clapboard in ochre, barn red, slate grey, cream, white, sage and dark brown, with dark shutters, panelled doors with fanlights or pediments, brick or stone chimneys, gable or gambrel roofs with the ridge parallel to the street; mixed with brick Federal mansions (three storeys, hip roofs with balustrades) and a few Greek Revival and Italianate houses. Brick sidewalks, granite kerbs, reproduction gas lamps, street trees. Upper streets (Prospect, Congdon, Power, Williams): larger detached brick and wood mansions on lawns behind fences. South and North Main at the bottom: 3-5 storey brick commercial rows, plus RISD buildings.

**Brown campus and Thayer Street.** Campus: red brick Georgian and Colonial Revival halls of 3-5 storeys with white trim and slate hip or gable roofs around greens, plus grey stone Victorian buildings and several 1960s-70s concrete Brutalist blocks (SciLi, the Rock, List, Graduate Center towers of 6 levels each on 28 x 28 m footprints). Thayer: a north-south strip about five blocks long of 1-3 storey shopfront buildings, brick or wood, flat roofs, many signs and awnings, restaurants and chains at street level, with the Avon Cinema marquee mid-strip. Around it: big 2.5-3 storey wood and brick houses (Colonial Revival, Queen Anne), many used by the university.

**Fox Point / Wickenden.** Wickenden: 2-3 storey wood-frame buildings with shops, cafes and galleries below and flats above, bright paint, hanging signs. Side streets: small Federal, Greek Revival and Italianate vernacular houses (west of Governor Street) and two- and three-deckers (toward Ives and Gano), per Wikipedia. Clapboard and shingle in white, grey, yellow, blue and red, with some houses still in pastel colours in the Portuguese style (Wikipedia, Wickenden Street); gable roofs often end-on to the street; tiny or no front yards. I-195 cuts along the south edge, with the waterfront beyond.

**Jewelry District.** Flat ground south-west of downtown. Four-to-seven storey former jewellery factories from 1880-1930: red or buff brick piers with large multi-pane steel windows, later ones with exposed concrete frames; flat roofs, some with water tanks or stair towers. Now offices, lofts, Brown medical and lab buildings, plus new glass-and-metal-panel buildings of 6-7 storeys on the old I-195 land, new parks and surface parking. The oldest industrial building is a 2.5-storey stone machine shop of 1848 at 116 Elm Street (Wikipedia).

**Smith Hill.** North and west of the State House. Residential streets of wood-frame two- and three-deckers and mid-19th-century cottages, 2-3 storeys, gable or flat roofs, vinyl or clapboard in white, beige, grey and pale colours; brick churches; corner stores along Smith Street and Douglas Avenue. I-95 cuts through in a trench. The state office complex sits immediately north of the State House.

**Upper South Providence.** Dominated by the hospital campus (RI Hospital, Hasbro, Women & Infants): large 6-12 storey brick, concrete and glass blocks, parking garages, skybridges. Around it: triple-deckers and Victorian houses in mixed condition, vacant lots, some newer low-rise infill housing, and light industry along Allens Avenue and the I-95 corridor (warehouses, tank farms, scrap yards near the port). Pine Street and the Broad Street corridor have surviving 2.5-storey Victorian houses.

**Mill edge (Woonasquatucket valley, Promenade and Valley Streets).** Long 3-6 storey red brick mills with rows of segmental-arched windows, low-pitch or flat roofs, stair towers and a few surviving brick chimneys; now lofts, offices and arts spaces.


---

## East Providence, RI: landmark reference for low-poly modelling

Bounding box: lat 41.802 to 41.834, lon -71.392 to -71.348. Researched 2026-12-07.

### How to read this

- **Coordinates** are WGS84 lat, lon. "OSM" means the centroid of the OpenStreetMap object (good to a few metres). "WP" means the Wikipedia infobox coordinate (often rounded to an arc-second, so good to about 30 m). "Nominatim" means an address geocode (good to the lot).
- **Footprints** marked "OSM bbox" are the minimum bounding rectangle of the OSM building outline, length x width in metres. L-shaped or winged buildings are smaller than their bounding rectangle. "Axis" is the long-axis bearing, measured anticlockwise from east (0 = east-west, 90 = north-south). The street grid in Watchemoket sits at roughly 65 / 155 degrees.
- **Heights** marked "est." are my estimate from storey count (about 3.5 to 4 m per storey); they are not sourced.
- **Confidence tags**: [V] = stated by a cited source. [OSM] = taken from OSM geometry or tags. [M] = my own recollection, not confirmed by any source fetched today; treat as a lead and check a photo before modelling. Anything without a source for colour or material says so.
- Two sources carried most of the building descriptions: the RI Historical Preservation Commission survey report *East Providence, Rhode Island: Statewide Preservation Report P-EP-1* (1976), cited below as **RIHPC 1976**, and OSM. The 1976 survey describes buildings as they were 50 years ago; siding and colours may have changed.

Source URLs are listed in full at the end and referenced by short name per item.

---

### A. Items already in the game (appearance details)

#### A1. East Providence City Hall
- **Where:** 145 Taunton Avenue, corner of Grove Avenue. 41.81949, -71.37618 (OSM building centroid).
- **Status 2026:** In use as City Hall (council chambers at this address) [V, city agenda].
- **History that matters:** The 1888-89 brick Town Hall by William R. Walker on this stretch of Taunton Avenue was destroyed by fire in 1976 [V, RIHPC 1976]. The present building is its replacement, so it dates from the late 1970s. I could not find a source giving its exact opening year or architect.
- **Footprint:** OSM bbox 55 x 42 m, axis 155 degrees (long side runs west-north-west to east-south-east, i.e. parallel to Taunton Avenue) [OSM]. Outline area about 1,575 sq m, so it is not a full rectangle.
- **Appearance:** Not described in any source I could fetch. [M] I recall a plain modern red-brick municipal building of two to three storeys with a flat roof, set back from Taunton Avenue behind a lawn and flagpoles. Check a photo.
- **Setting:** RIHPC 1976 describes "the park-like character of the property extending from the Post Office to the Weaver Memorial Library" as the civic block's main asset. OSM names the forecourt "East Providence City Hall Square" (41.81940, -71.37634).
- **Memorials here:** A plaque to Fire and Police members who died in the line of duty was dedicated at City Hall in 2019 [V, city release]. A city-erected Veterans Memorial is recorded by HMDB at Purchase Street and Grove Avenue with the address 145 Taunton Ave (HMDB marker 222606; the page refused my fetch, so form and inscription are unverified).
- Sources: RIHPC 1976; OSM; eastprovidenceri.gov/node/1792; hmdb.org/m.asp?m=222606.

#### A2. East Providence High School (2021 building)
- **Where:** 2000 Pawtucket Avenue. 41.81915, -71.35336 (OSM building centroid). Note the Wikipedia coordinate (41.82, -71.355) is rounded.
- **Status 2026:** Open. New building opened September 2021; the 1952 building was demolished in August 2021 [V, WP].
- **Footprint:** OSM bbox 232 x 66 m, axis 90 degrees: the long axis runs **north-south, parallel to Pawtucket Avenue** [OSM]. Outline area 11,550 sq m. 4 levels [OSM tag, V WP]. 304,000 sq ft total [V, WP]. Height est. 18 to 20 m.
- **Appearance:** Four storeys with the same layout on each floor; long facades broken up by "rhythmic projections and insets"; "predominance of brick" [V, GoLocalProv architecture review, via search summary; the page itself refused my fetch]. Architect Ai3 Architects (Wayland, MA) [V]. Exact brick colour and accent materials unverified. School colours are crimson and white [V, WP], and "Townie" / "Home of Townie Pride" is the school motto [V, WP].
- **Recognisable features:** very long four-storey brick bar; flat roof; two rooftop greenhouses [V, WP]; lighted synthetic-turf football stadium with about 1,540 seats and a running track behind the building [V]. OSM maps the track at 41.81941, -71.35202 (east of the building).
- **Unverified:** the 1952 school had a free-standing clock tower described as "an iconic symbol" [V, WP]; I could not confirm whether it survives on the new campus.
- Sources: en.wikipedia.org/wiki/East_Providence_High_School; golocalprov.com Townie Pride review; OSM.

#### A3. Pierce Memorial Field / Stadium
- **Where:** 201 Mercer Street. Stadium pitch 41.81046, -71.38359; larger field 41.81022, -71.38227; park 41.81077, -71.38072 (all OSM). WP coordinate 41.8106, -71.3833.
- **Status 2026:** In use for high-school sports. A local article (undated in my results) reported the stadium needs repairs: "the rock walls are falling down. The lighting is old" [V, eastbayri].
- **What it is:** WPA project in a former gravel pit, opened 30 November 1939 with the Thanksgiving game, cost $300,000, capacity 8,000 [V, WP, Living New Deal, eastbayri]. Wikipedia's "opened 1938" conflicts with the 1939 date given by the other sources.
- **Dimensions:** stadium field polygon 100 x 55 m, axis 65 degrees; adjacent field complex 137 x 128 m [OSM].
- **Appearance:** Because it sits in a gravel pit, model it as a sunken bowl with stone ("rock") retaining walls [V for stone walls and gravel-pit site]. Grandstand material and form are not described in any source I fetched.
- Sources: en.wikipedia.org/wiki/Pierce_Memorial_Field; livingnewdeal.org; eastbayri.com 56757 and 12906; OSM.

#### A4. Weaver Memorial Library
- **Where:** 41 Grove Avenue, one block south of City Hall. 41.81848, -71.37518 (OSM).
- **Status 2026:** Main branch of the East Providence Public Library.
- **Appearance [V, RIHPC 1976]:** 1938, Howe and Church architects. One-storey brick building with a hip roof and a centre cupola; "Academic Colonial Revival design with general form and cupola fashioned after the 18th-century Court House at Williamsburg". Grounds landscaped as a municipal park.
- **Footprint:** OSM bbox 55 x 37 m, axis 155 degrees, 1,590 sq m [OSM]. That is larger than a 1938 library would be, so there is a later rear addition (not documented in my sources).
- **Model as:** red-brick one-storey block, hipped roof, white cupola on the ridge centre, front to Grove Avenue. Roof colour unverified.
- **Neighbour, 31 Grove Avenue (Charles C. Weaver House):** c.1868, 2.5-storey Greek Revival end-gable house with later entrance porch, side bay and veranda; willed to the city in 1932 [V, RIHPC 1976].
- Sources: RIHPC 1976; OSM.

#### A5. Bold Point Park
- **Where:** Pier Road / Waterfront Drive, on the point facing India Point. 41.815, -71.391 (WP). Boat ramp 41.81546, -71.39052 (OSM "Bold Point Dock" slipway). Two short piers at 41.8155, -71.3906.
- **Status 2026:** City park with boat launch and fishing area; leased since 2017 for a seasonal outdoor concert series, about 4,000 capacity, "the state's largest outdoor concert venue" [V, WP]. A separate permanent Live Nation amphitheatre on adjacent ex-industrial land broke ground in November 2022 with a later target of June 2026 [V, PBN, city release]; I could not confirm whether it had opened by December 2026.
- **Appearance:** flat grassed and gravel point at water level, temporary stage in season, boat ramp, views west to the Providence skyline and north to the Washington Bridge. Offshore is Green Jacket Shoal, a ship graveyard with pilings and hulks breaking the surface [V, WP]. OSM maps one wreck at 41.81505, -71.39179.
- Sources: en.wikipedia.org/wiki/Bold_Point; pbn.com; eastprovidenceri.gov/node/4377.

#### A6. Six Corners
- **Where:** junction of Taunton Avenue (US 44), Waterman Avenue and Broadway / North Broadway. OSM neighbourhood node 41.82014, -71.36803 (approximate centre; the actual signalised junction is within about 50 m).
- **Status 2026:** a busy at-grade signalised junction; the city has a "Six Corners Supplemental Action Plan" under the federal Safe Streets for All programme [V, city grant application]. I found no evidence it has been rebuilt as a roundabout.
- **What surrounds it [OSM]:** low commercial buildings, mostly one storey: Townie's / Kelly Pizza (41.81975, -71.36646), Lighthouse Baptist Church (small, 19 x 14 m, 41.81937, -71.36641), Minas Cafe Steakhouse (41.81941, -71.36688), a car wash, Advance Auto Parts (31 x 23 m), M & M New York System (41.81899, -71.36511), U-Haul depot (96 x 28 m, 41.82168, -71.36658), Our Lady of Loreto church one block east (see C6).
- Sources: OSM; eastprovidenceri.gov SS4A application.

#### A7. Henderson Bridge (current, 2023)
- **Where:** 41.82925, -71.37783 (WP); OSM bridge outline centroid 41.82938, -71.37912.
- **Status 2026:** New bridge open. Traffic moved onto it 16 to 20 November 2023; the shared-use path opened 27 November 2023 [V, WP]. The old bridge was rebuilt one half at a time on the same alignment and its remaining structure removed [V, WP, RIDOT].
- **Old bridge (for comparison) [V]:** 1969, 624.8 m long, 29.6 m wide, six lanes, 12.8 m clearance, 26 spans of steel girders (WP, RIDOT). Its girders were painted red as a nod to the earlier Red Bridge (Art in Ruins).
- **New bridge [V]:** three traffic lanes (two westbound, one eastbound) plus a physically separated bike and pedestrian path on the eastbound (south) side, running from Massasoit Avenue in East Providence to River Drive in Providence. The footprint was cut by about 75 percent, freeing up to 25 acres. East Providence ramps were converted to at-grade junctions, including a new roundabout on Massasoit Avenue.
- **Dimensions:** OSM bridge outline 403 x 21 m, running almost due east-west [OSM]. The remaining length of the old 625 m crossing is now embankment and at-grade approach.
- **Not verified:** height of the new deck relative to the old one, girder colour, span count. Model as a plain multi-span girder bridge on concrete piers.
- **Underneath:** River Road passes under the Providence end, giving access to Blackstone Park [V, WP].
- Sources: en.wikipedia.org/wiki/Henderson_Bridge_(Rhode_Island); dot.ri.gov/projects/Henderson; artinruins.com/property/central-red-bridge; OSM.

#### A8. Washington Bridge (I-195)
- **Where:** 41.81908, -71.38699 (WP).
- **Three parallel structures, south to north:**
  1. **1930 remnant = George Redman Linear Park** (see B2). OSM outline 499 x 19 m.
  2. **2008 eastbound span**, steel, 1,671 ft (509 m) x 68 ft (20.7 m), 41 ft (12.5 m) clearance [V, WP]. Since 15 December 2023 it carries both directions on reconfigured lanes [V, WP].
  3. **1968 westbound span**: closed 11 December 2023 after sheared tie-down pins were found; **demolition completed 5 December 2025** [V, governor's press release via search]. It was 1,904 ft (580 m) x 61 ft (18.6 m), pre-stressed concrete with false arches designed to match the 1930 bridge [V, WP].
- **Status December 2026:** the gap north of the 2008 span is a construction site. In-water foundation work for the new $427.9M westbound bridge began 10 June 2026; RIDOT's timeline has work on the west abutment and piers 1 and 2 in autumn 2026 and first steel over winter 2026-27; target opening November 2028 [V, governor's office, WJAR, Ocean State Media]. Model it as: cranes, barges, cofferdams and a few new piers beside a single live bridge carrying all traffic.
- **Monuments:** the 1930 bridge was marked by four stone pylons about 15 ft high x 8 ft wide x 3 ft deep (4.6 x 2.4 x 0.9 m), each with an identical bronze dedication to George Washington. In 1968 the two north-side pylons were moved to the westbound approaches [V, WP]. Whether those two were kept through the 2024-25 demolition is unverified.
- Sources: en.wikipedia.org/wiki/Washington_Bridge_(Providence,_Rhode_Island); governor.ri.gov press releases; turnto10.com; dot.ri.gov/projects/WashingtonBridgeRebuild.

---

### B. Missing landmarks: bridges, river and waterfront

#### B1. Crook Point Bascule Bridge ("the Stuck-Up Bridge")
- **Where:** 41.82379, -71.38497 (WP; OSM relation centroid 41.82376, -71.38499). It crosses the Seekonk about 530 m north of the Washington Bridge and 600 m south of the Henderson Bridge. The raised leaf is close to mid-river; the Providence end lands at the playing fields off Gano Street, the East Providence end near Waterfront Drive.
- **Status 2026:** standing, abandoned since 1976, owned by RIDOT. RIDOT listed demolition for 2026-27 in 2018; Providence tried to take ownership, held a 2021 design contest, then dropped the park plan in 2022; in January 2025 the city again said it would seek ownership. Wikipedia states "there are no current plans to redevelop or demolish the bridge" [V].
- **Form [V]:** single-leaf Scherzer rolling-lift railway bascule, built 1908. Total length 850 ft (259 m). Lift span 200 ft (61 m) (Art in Ruins); clear channel 125 ft (38 m) (WP). The leaf is locked open at 64 degrees. Approaches are deck plate-girder spans on cut-stone piers. Catenary masts from the 1900-1934 electrification still stand on the deck.
- **Derived estimate (mine):** a 61 m leaf at 64 degrees puts its tip roughly 55 m above the pivot. Treat as approximate.
- **Look:** dark rust-brown steel through-truss pointing at the sky, heavily graffitied; rotted and fire-damaged timber ties (fire on the bascule span 29 June 2021; steel undamaged) [V].
- **Model as:** a low girder trestle on stone piers from each bank, with one tall truss box tilted up at 64 degrees near the middle, hinge on the west (Providence) side per the 2016 photo caption and Art in Ruins commentary (side of hinge is not explicitly stated; check a photo).
- Sources: en.wikipedia.org/wiki/Crook_Point_Bascule_Bridge; artinruins.com/property/crook-point-bascule.

#### B2. George Redman Linear Park (old Washington Bridge arches)
- **Where:** south side of I-195 across the Seekonk. OSM centroid 41.81884, -71.38700; 499 x 19 m.
- **Status 2026:** open. Built 2012-2015 on the surviving strip of the 1930 bridge, opened September 2015, cost $21.8M [V, WP].
- **Form [V]:** 1930 reinforced-concrete multi-arch bridge by Clarence W. Hudson (engineer) and Carl L. Otto (architect); RIHPC 1976 records it as "12 fixed arch spans and draw bridge in center; exterior sides of arches faced with stone". The bascule was fixed shut in 1968. Styled after the Arlington Memorial Bridge at reduced scale. Deck now has an 11 ft bike lane, a separate stamped-concrete footpath, "decorative granite sections and spires", and a central plaza with half-circle concrete benches. A plaque to George Redman is at the west end.
- **Model as:** a row of low stone-faced arches with stone pylons at the ends and middle, sitting immediately south of the plain modern highway bridge.
- Sources: en.wikipedia.org/wiki/Washington_Bridge_(Providence,_Rhode_Island); RIHPC 1976.

#### B3. East Bay Bike Path (north end)
- **Where:** starts at the east end of India Point Park, crosses on the Linear Park, lands at Watchemoket Square and runs south-east to Bristol, 14.5 miles, asphalt, on the old Providence, Warren and Bristol railway [V, WP]. OSM maps a bike-path bridge at 41.81867, -71.38340 on the East Providence landing.
- **Status 2026:** open; part of the East Coast Greenway.
- Source: en.wikipedia.org/wiki/East_Bay_Bike_Path.

#### B4. India Point Railroad Bridge (site only)
- **Where:** 41.81710, -71.38742 (WP), just south of the Washington Bridge.
- **Status 2026:** **gone.** Swing span removed 2001; the last two fixed truss spans were removed in 2023 [V, WP]. Do not model a bridge here. OSM shows many small pile-supported "piers" along the East Providence shore at 41.8165 to 41.8185, -71.3860 to -71.3875 (old dock and trestle piling fields).
- Source: en.wikipedia.org/wiki/India_Point_Railroad_Bridge.

#### B5. Red Bridge site
- **Where:** in line with Waterman Street (Providence) and Waterman Avenue (East Providence), about 300 yards south of the Henderson Bridge; roughly 41.8270, -71.3800 (approximate, mid-river on that line).
- **Status 2026:** bridge dismantled 1977. The west stone abutment survives under the Gatehouse building / Waterman Grille at Richmond Square (OSM "Waterman Grille" 41.82712, -71.38093, 31 x 26 m). The east stone abutment survives and is accessible, with a stone wall along Massasoit Avenue that carried the roadway up the bank [V, Art in Ruins].
- **Old form (RIHPC 1976):** 1893-95 swing bridge, revolving centre span of two modified Pratt trusses with Warren-truss approach spans on stone piers.
- Source: artinruins.com/property/central-red-bridge; RIHPC 1976.

#### B6. Dexter Road tank farm (the only fuel tanks inside the box)
- **Where:** east of Dexter Road, north of the Henderson Bridge approach. Nine tanks mapped in OSM, centred about 41.8320, -71.3712.
- **Tank diameters [OSM]:** 46, 44, 43, 43, 43, 42, 38, 30, 21 and 19 m (individual centroids: 41.83117,-71.37123; 41.83141,-71.37192; 41.83155,-71.37144; 41.83175,-71.37104; 41.83186,-71.37161; 41.83210,-71.37081; 41.83219,-71.37126; 41.83260,-71.37088; 41.83305,-71.37054). Heights are not tagged; typical for this diameter is 12 to 15 m (est.).
- **Owner / status:** a federal terminal registry lists "Capital Terminal Company, 100 Dexter Road, East Providence" [V, via search]. Nine acres of a former Getty terminal at Dexter Road and Massasoit Avenue were sold for redevelopment [V, tankterminals.com], so some tanks may have been cleared since the OSM mapping. Colour unverified (white is usual).
- **Important correction to the brief:** the large tank farms and the Wilkes-Barre Pier along Veterans Memorial Parkway are **south of the box**. OSM puts the Wilkes-Barre Pier area pier at 41.78986, -71.37352 and the ExxonMobil / Wampanoag Trail tanks at about 41.788, -71.343. The cluster at 41.797, -71.391 is across the river in the Port of Providence.
- Sources: OSM; tankterminals.com; pbn.com.

#### B7. Radio masts
- **WSTL-AM mast** (call sign as tagged in OSM; may be out of date): 41.82106, -71.38477, height 66 m [OSM]. It stands on the East Providence shore between the Washington Bridge and Crook Point, so it is prominent from the bridges. Model as a thin guyed lattice mast, red and white bands (banding unverified).
- **WHJY-FM tower:** 41.82749, -71.36872, with a second mast at 41.82788, -71.36902 [OSM], off Eastern Avenue north of Six Corners. Height not tagged.
- Two more masts at 41.81525, -71.35325 (beside the police station) and 41.81835, -71.35105 (near the high school) [OSM].

#### B8. Tockwotton on the Waterfront
- **Where:** 500 Waterfront Drive. 41.81550, -71.38765 (OSM node).
- **Status 2026:** operating senior-living home. Completed 2013; 138,000 sq ft; 73 assisted-living units plus 31 memory-care beds; architect DiMella Shaffer [V, Architect Magazine]. It moved here from Fox Point, Providence.
- **Appearance:** not described in the sources. [M] a long multi-storey shingle-and-clapboard style building with gables on the bluff above the water. Storey count unverified.
- Source: architectmagazine.com.

#### B9. Fort Hill
- **Where:** 41.81427, -71.38811 (OSM peak), the bluff above Bold Point at the north end of Veterans Memorial Parkway.
- **What:** site of a 1775 Revolutionary War earthwork with four cannon; the fort site was excavated during parkway construction about 1910; a stone marker was placed nearby by the East Providence Bicentennial Committee in 1975 [V, RIHPC 1976]. Marker form and exact spot unverified.

#### B10. Veterans Memorial Parkway (north end)
- **What:** landscaped parkway laid out from 1910 by Olmsted Brothers (originally "Barrington Parkway") [V, RIHPC 1976]. Inside the box it runs from Warren Avenue south along the top of the bluff past Pierce Field and the Metacomet / Met Links land, with open westward views over the river to the Providence skyline and port. OSM has a picnic table at 41.80766, -71.38414 on the bluff edge. I could not source named overlooks inside the box; the well-known ones (Squantum Woods / Veterans Memorial Park with the Garden of Flags) are south of 41.802.

#### B11. Rail remnants
- **East Junction Running Track** (Providence and Worcester, disused): 41.83263, -71.36624 [OSM], running north towards Phillipsdale beside the tank farm.
- **East Providence Branch** (abandoned / disused): the line off the Providence end of Crook Point, 41.82444, -71.38667 [OSM].
- **Crook Point east approach viaduct:** 41.82350, -71.38400 (disused viaduct) and 41.82349, -71.38256 [OSM].
- **Boston and Providence Railroad Bridge** over the Ten Mile River (NRHP): 41.83472, -71.36250, which is about 80 m **north of the box**.
- I found no active trestle inside the box.

#### B12. Waterfront redevelopment (context)
- **East Point** (former Washburn Wire / Ocean State Steel, 27 acres, 392 homes by Noble Development): 41.8405, -71.3705 (Nominatim), **just north of the box**. Ground broken November 2022; "well underway" in May 2026 with "several structures rising ... near the new Henderson Bridge" [V, city, NEREJ].
- **Kettle Point:** 41.79581, -71.38001 (Nominatim), **south of the box**.

---

### C. Missing landmarks: Watchemoket, Taunton Avenue and Six Corners

#### C1. Oddfellows' Hall (I.O.O.F. Hall)
- **Where:** 63-67 Warren Avenue, corner of Burgess Avenue. 41.81733, -71.38163 (Nominatim for no. 63). The NRHP / WP coordinate 41.8172, -71.3817 is rounded to the arc-second.
- **Status 2026:** standing, NRHP-listed. City sold it for $1 to Indigo Holdings LLC in August 2019; since repainted and re-roofed; current use unknown (Art in Ruins, record updated 2022).
- **Form [V, Art in Ruins quoting the NRHP nomination; RIHPC 1976]:** 1889, Gould and Angell. 2.5-storey Shingle Style wood-frame building, hip roof with a rear gable. Main facade faces **north** onto Warren Avenue. Several oriel-like bays project from the second floor and break through the bracketed eaves; the centre north bay is polygonal and hip-roofed with a triple window and a carved semicircular panel reading "I.O.O.F. 1889"; the other bays are gabled. Ground-floor storefront with a broad frieze and heavy cornice wraps the corner onto the east side. The original octagonal louvred cupola with flared conical roof is **gone**.
- **Size:** 12,000 sq ft of floor area on a 6,098 sq ft (567 sq m) corner lot [V, WP]. That implies a footprint of roughly 20 x 25 m (my inference). Height est. 13 m to the ridge.
- **Colour:** not stated in any source; it was repainted about 2020-21.
- Sources: artinruins.com/property/odd-fellows-hall-ep; en.wikipedia.org Oddfellows' Hall (East Providence); RIHPC 1976.

#### C2. St. Mary's Episcopal Church (former)
- **Where:** 83 Warren Avenue, same block as C1, to its east. 41.81677, -71.38062 (OSM node); NRHP 41.81694, -71.38167 (rounded).
- **Status 2026:** closed as an Episcopal parish November 2021; leased with intent to purchase by Bread of Life International Worship Center as of January 2024 [V, WP].
- **Form [V, RIHPC 1976]:** 1870-72, George E. Harney. Small Carpenter Gothic church, cruciform plan, gable roof, exposed-timber bell tower at the entrance end. Originally board-and-batten; wood-shingle sheathing since about 1889.
- **Size:** not mapped as a building in OSM. Small; est. 22 x 10 m with transepts. Colour unverified.
- Sources: en.wikipedia.org St. Mary's Episcopal Church (East Providence); RIHPC 1976.

#### C3. Comedy Connection (former Industrial Trust Company bank)
- **Where:** 39 Warren Avenue. 41.81772, -71.38303 (OSM building), at the foot of the bridge ramps where Watchemoket Square used to be.
- **Status 2026:** operating comedy club with shows booked through 2026 [V, ticket listings].
- **Form:** OSM bbox 23 x 14 m, axis 66 degrees. RIHPC 1976 lists 39 Warren Avenue as the **Industrial Trust Company Bank, 1920: one-storey brick building with flat roof; "chaste academic design with Federal details"**, then rented by the RI Lottery, and "the only surviving structure of any significance in the Watchemoket Square area". The address match makes it very likely this is the club's building, but no source states that directly.
- Sources: RIHPC 1976; OSM; visitrhodeisland.com.

#### C4. Sacred Heart Church
- **Where:** 118 Taunton Avenue. 41.82003, -71.37779 (OSM building). Rectory at 41.82000, -71.37736 (21 x 13 m); Sacred Heart School behind at 41.81929, -71.37762.
- **Status 2026:** active Roman Catholic parish (listed in the diocese).
- **Form [V, RIHPC 1976]:** 1950, John A. Mosher. Large brick sanctuary, cruciform plan, end-gable roof and a **side tower**; details from Lombard Romanesque churches. "The oldest and principal Roman Catholic church in the city."
- **Footprint:** OSM bbox 50 x 28 m, axis 62 degrees, so the nave runs back from the street at right angles to Taunton Avenue. Which side of the avenue it stands on was not checked; confirm from a map.
- **Model as:** red or buff brick basilica (colour unverified), gabled front with round-arched portal, square campanile to one side.
- Source: RIHPC 1976; OSM.

#### C5. Haven United Methodist Church
- **Where:** 200 Taunton Avenue. 41.82001, -71.37437 (OSM building).
- **Status 2026:** listed as an active church.
- **Form [V, RIHPC 1976]:** 1929-31, Woodbury and Stuart (Boston). "Large stone Gothic church of rectangular plan and gable roof with parish offices, meeting rooms on sides and rear", in the manner of Ralph Adams Cram; the largest and most elaborate church of its kind locally.
- **Footprint:** OSM bbox 48 x 32 m, axis 179 degrees (long axis almost due east-west, roughly along Taunton Avenue).
- **Model as:** grey stone Gothic nave with steep gable, large traceried end window, lower stone wings. Tower or spire: not mentioned by the survey, so do not add a tall spire without checking a photo.
- Source: RIHPC 1976; OSM.

#### C6. Other churches on the corridor
- **Second Baptist Church:** 41.81992, -71.37888 (OSM), Taunton Avenue just west of Sacred Heart. OSM bbox 33 x 29 m. Appearance not sourced.
- **St. Francis Xavier Church** (the Portuguese parish): 81 North Carpenter Street. 41.81716, -71.37305 (OSM). 1915; moderate-size rectangular building with end-gable roof, Romanesque and Gothic details, **walls stuccoed and painted white with red trim** as of 1976 [V, RIHPC 1976]. OSM bbox 41 x 23 m, axis 155 degrees. Rectory beside it, 22 x 12 m.
- **Our Lady of Loreto Church:** Waterman Avenue, one block east of Six Corners. 41.81964, -71.36542 (OSM). OSM bbox 42 x 38 m. Appearance not sourced.
- **Iglesia de Jesucristo Palabra Miel:** 41.81782, -71.36863; 37 x 34 m [OSM].

#### C7. World War I Memorial (the doughboy)
- **Where:** traffic island at Taunton Avenue, Whelden Avenue and John Street, in front of the former Central High School. 41.81970, -71.37041 (OSM node); NRHP 41.81944, -71.37083.
- **Status 2026:** in place, NRHP-listed (2001).
- **What it depicts [V, WP, good article]:** bronze soldier by Pietro Montana, modelled on Charles Atlas, dedicated 30 July 1927. He stands legs apart, left hand at his belt, right at his side, sleeves rolled, collar open, knee torn, helmet on the ground behind his left foot, holster on the right hip.
- **Size [V]:** figure 7.75 ft (2.36 m) tall, 2.58 ft (0.79 m) wide, 2.66 ft (0.81 m) deep. Grey granite base 6.33 ft (1.93 m) tall, 3.17 ft (0.97 m) wide, 3.5 ft (1.07 m) deep, with leaf carvings at the corners and an arched-top bronze relief, 2 x 2.66 ft, on each face: front = dedication and 23 names; left = marching column (one horseman, four on foot); right = men loading a cannon; rear = nurse with two wounded soldiers. Total height about 4.3 m.
- Source: en.wikipedia.org World War I Memorial (East Providence, Rhode Island).

#### C8. Former Central High School / Taunton Plaza Apartments
- **Where:** 255 Taunton Avenue. 41.81946, -71.36917 (OSM relation).
- **Status 2026:** converted to housing (Taunton Plaza Apartments) [OSM name; WP says the memorial stands in front of "a school that has since been re-purposed for residential housing"].
- **Form [V, RIHPC 1976]:** 1908-10 (Banning and Thomas), junior-high addition 1929-30 (William R. Walker and Son), third floor added 1931-32, connector 1933. "Large 3-story brick complex with flat roofs."
- Height est. 12 to 13 m.

#### C9. East Providence Station Post Office
- **Where:** Taunton Avenue beside City Hall. 41.81899, -71.37648 (OSM). OSM bbox 23 x 18 m.
- **Form [V, RIHPC 1976, Grove Avenue entry]:** brick building with centre cupola, "a standard W.P.A. design for post offices with Neo-Federal and Greek Revival details".

#### C10. Masonic Temple
- **Where:** 190 Taunton Avenue per the RIHPC 1976 street listing (immediately west of Haven Methodist). Approximate 41.8200, -71.3750; not separately mapped in OSM.
- **Form [V, RIHPC 1976]:** c.1926, two-storey brick building with shallow hip roof; formal classical design with a **giant portico on the east elevation**.
- **Status 2026:** not verified. Check that it still stands before modelling.

#### C11. East Providence Central Fire Station (headquarters)
- **Where:** 913 Broadway. 41.81628, -71.37003 (OSM building); OSM bbox 34 x 32 m.
- **Appearance:** not sourced. A 2010s Patch article mentions East Providence fire stations "taking on new looks"; I did not read it.

#### C12. Agnes B. Hennessey School
- **Where:** 41.81233, -71.38227 (OSM), between Warren Avenue and Pierce Field. OSM bbox 114 x 55 m. Appearance not sourced; RIHPC 1976 says the city's 1950s neighbourhood schools followed the modern, non-traditional idiom of the 1952 high school.

#### C13. Portuguese and Cape Verdean clubs [M for the names; coordinates are address geocodes]
None of these were confirmed by a source today; names and addresses are from my own knowledge, geocoded with Nominatim. Verify before use.
- **Teofilo Braga Club**, 26 Teofilo Braga Way: 41.81594, -71.38562.
- **Brotherhood of the Divine Holy Ghost (Phillip Street Hall)**, 51 North Phillips Street: 41.81785, -71.37697.
- **Holy Ghost Brotherhood of Charity**, 59 Brightridge Avenue: 41.81068, -71.36540.
- **Cape Verdean Progressive Center**, 329 Grosvenor Avenue: 41.81504, -71.36195.
- I found nothing called "Santa Maria" in the box.

---

### D. Missing landmarks: east side of the box (Pawtucket Avenue, Waterman Avenue, Kent Heights)

#### D1. Kent Heights water tower(s)
- **Where:** off Dover Avenue / Greenwich Avenue on the highest ground in the city. OSM has two "water_tower" nodes about 50 m apart: 41.80307, -71.35866 and 41.80315, -71.35808, both tagged height 53.3 m, operator City of East Providence. **These are only about 120 m inside the south edge of the box.**
- **What is there [V, city tank-cleaning specification via search; eastbayri]:**
  - one **1.0-million-gallon elevated steel spheroid** tank, "approximately 200 feet tall" per the city spec (OSM says 53.3 m = 175 ft; the two figures disagree). Described as having a "bulbous" top. Fully stripped and recoated 2017-18 ($1.54M). Painted a light colour for water-quality reasons. It carries an "EP" logo that was stencilled in the wrong letterform in 2017 (not the official interlocking EP).
  - one **6.0-million-gallon pre-stressed concrete standpipe**, about 100 ft (30 m) tall, completed 2017.
- **History:** the original 1902-03 Riter-Conley tower here was a 70 x 50 ft, 1,000,000-gallon tank on a 95 ft steel frame, "the second largest of its type in the world" when built [V, RIHPC 1976]. A newspaper report says the present elevated tank dates from 1997.
- **Model as:** a tall pale pedestal spheroid ("golf ball on a tee") with an EP monogram, plus a squat pale concrete cylinder beside it. Visible from much of the city and from I-195.
- **Neighbour:** Fuller Branch library, Dover Avenue, 41.80363, -71.35901, 21 x 17 m [OSM].
- Sources: OSM; eastbayri.com 111031, 22359, 29148; eastprovidenceri.gov tank-cleaning RFP; RIHPC 1976.

#### D2. Parkway Tower
- **Where:** 10 Office Parkway, off Pawtucket Avenue north of Taunton Avenue. 41.82537, -71.35664 (OSM).
- **Status 2026:** HUD Section 202 elderly housing, 103 or 104 units.
- **Form:** built 1977, **9 storeys** [V, apartment listing, single source]. OSM bbox 52 x 18 m, axis 154 degrees: a thin slab. Height est. 27 to 30 m. One of the few tall buildings on the East Providence side. Material and colour unverified.

#### D3. Taunton Avenue / Pawtucket Avenue retail node
- **Large plazas [OSM]:** retail block 254 x 147 m at 41.82371, -71.35692 (Stop and Shop, 1925 Pawtucket Avenue, and Marshalls); retail strip 228 x 77 m at 41.82010, -71.35807 (Shaw's).
- **Gregg's Restaurant:** 1940 Pawtucket Avenue, 41.82240, -71.35485, 49 x 21 m [OSM]. A long-running local restaurant and bakery; sign and appearance not sourced.
- **Davenport's Bar and Grille:** Pawtucket Avenue, 41.82226, -71.35704, 35 x 25 m, one storey [OSM].
- Fast-food pads along Taunton Avenue east of here: McDonald's (41.82168, -71.35273), KFC (41.82222, -71.35102), Burger King (41.82212, -71.35808).

#### D4. Waterman Avenue institutions
- **East Providence Police Department:** 750 Waterman Avenue, 41.81508, -71.35299 (OSM / Nominatim). Radio mast beside it.
- **Rhode Island Philharmonic Orchestra and Music School:** 667 Waterman Avenue, 41.81442, -71.35409 (OSM node); adjacent building 73 x 49 m.
- **Providence Country Day School:** 660 Waterman Avenue, 41.81685, -71.35275 (WP). Founded 1923; campus of several buildings; sports centre building 98 x 70 m at 41.81742, -71.35530 [OSM].
- **East Providence Senior Center:** 610 Waterman Avenue [M for the address], 41.81657, -71.35750 (Nominatim). Inside the box. Appearance not sourced.
- **Emma G. Whiteknact School:** 41.81566, -71.36478 (OSM node). Inside the box. Appearance not sourced.
- **Orlo Avenue School:** 41.82511, -71.36458 (OSM node).

#### D5. Edward R. Martin Middle School
- **Where:** 41.80757, -71.36634 (OSM), Brown Street, Kent Heights. Inside the box.
- **Status 2026:** the city announced the opening of a new $128M Martin Middle School, built by Shawmut and designed by Ai3 Architects [V, city release and NEREJ titles]. I did not read the release, so the opening date and appearance are unverified; assume a new building on the same campus.

#### D6. Phillip Walker House
- **Where:** 432 Massasoit Avenue. NRHP 41.83028, -71.36389 (rounded to the arc-second).
- **Status 2026:** owned by Preserve Rhode Island since 1982; being rehabilitated for residential use [V, WP].
- **Form [V, RIHPC 1976 and WP]:** oldest house in the city; tree-ring dated to about 1724 on an older foundation. Two-storey timber-frame house, originally 3 bays with centre chimney and gable roof, extended by 2 bays to the south in the mid-18th century (so 5 bays). Wood-shingle sheathing and a front porch from the early 20th century.
- **Model as:** weathered-shingle two-storey gabled box about 12 x 6 m (est.) with one big central brick chimney.

#### D7. Agawam Hunt
- **Where:** 15 Roger Williams Avenue. Golf course centroid 41.83162, -71.35606 (OSM); it fills the north-east corner of the box.
- **Status 2026:** OSM maps it as an active golf course. Current ownership not checked.
- **Form [V, RIHPC 1976]:** club established 1893; main building originally a 2.5-storey Greek Revival end-gable house of the 1840s, much extended. Clubhouse coordinates not separately confirmed.

#### D8. Met Links (former Metacomet Country Club)
- **Where:** 500 Veterans Memorial Parkway. Course centroid 41.80680, -71.37888; clubhouse 41.80580, -71.38058, OSM bbox 56 x 43 m.
- **Status 2026:** the Donald Ross course closed in 2020 after Marshall Properties bought it. A public nine-hole, par-34 course called Met Links opened 27 June 2024 on part of the land [V, city release]. The rest is slated for mixed residential and commercial redevelopment; environmental remediation approvals were being processed through 2026 and I found no confirmed construction start [V, RI DEM file SR-10-2243, PBN].
- **Model as:** open rolling golf land on the bluff west of the parkway, with a large clubhouse; possibly site clearance on part of it.

---

### E. Providence-side items in the west strip (lon -71.392 to about -71.378)

| Item | Coordinates | Status / what it looks like | Source |
|---|---|---|---|
| **India Point Park** | park centroid 41.8176, -71.3926 (WP), so only the **eastern end** is in the box | 18-acre waterfront lawn park, created 1974, at the Seekonk / Providence River confluence; bike path starts at its east end; a wide landscaped pedestrian bridge over I-195 links it to Fox Point. India Street was renamed Portugal Parkway in 2023. | WP India Point Park |
| **Marston Boathouse (Brown University)** | 41.81835, -71.38863 (OSM) | In use. Former Saltesea Packing Company fish plant at the foot of Gano Street just south of the Washington Bridge, bought 1966, dedicated 1967, renovated 1994 and 2021. OSM: 3 levels, bbox 46 x 33 m. Wall material not sourced. | brownbears.com; Encyclopedia Brunoniana; OSM |
| **Narragansett Brewery** | 271 Tockwotton Street, 41.81859, -71.39045 (OSM) | Operating brewery and taproom. OSM bbox 45 x 37 m. Appearance not sourced; [M] a low converted industrial building facing the water. | WP; OSM |
| **Wyndham Garden hotel** | 41.81855, -71.39110 (OSM) | bbox 61 x 37 m. Storeys not tagged. | OSM |
| **Gano Park** | 41.82341, -71.38808 (OSM) | Riverside playing fields, dog park, bleachers; the paved path to Crook Point starts here. Interpretive sign "Gano Park - Centuries of History" at 41.82335, -71.38787. | OSM; WP Crook Point |
| **Roger Williams Landing** | 41.82350, -71.39052 (OSM) | Small park at Gano and Williams Streets. Monument form not sourced. | OSM |
| **Richmond Square / Waterman Grille** | 41.82712, -71.38093 (OSM) | Office and restaurant group on the river at the foot of Waterman Street; the Gatehouse and Waterman Grille sit on the old Red Bridge west abutment. Larger block 90 x 54 m at 41.82720, -71.38223. | Art in Ruins; OSM |
| **Constance Witherby Park** | 41.82739, -71.38378 (WP) | NRHP 1975. Small wooded park, about 100,000 sq ft, between Waterman and Pitman Streets. The bronze statue was removed; only its stone base remains. | WP |
| **Wayland Square** | 41.83009, -71.38796 (OSM) | One- and two-storey shopfront blocks around Wayland Avenue and Angell Street. **Wayland Manor**, 500 Angell Street, 41.83071, -71.38724: 7 storeys, bbox 71 x 28 m, the tallest thing here. | OSM |
| **Whole Foods**, 261 Waterman St | 41.82775, -71.38634 | bbox 51 x 27 m. | OSM |
| **Blackstone Park Conservation District** | 41.83283, -71.37933 (WP) | 45 acres of oak, beech and birch woodland on the river bluff, with trails; River Road runs along the shore. | WP |
| **Narragansett Boat Club (Albin Moser Boathouse)** | 2 River Road, 41.83267, -71.37784 (OSM) | Long narrow boathouse on the water, 2 levels, bbox 37 x 8 m, with docks. | OSM |
| **St. Martin's Church** | 50 Orchard Avenue, 41.83224, -71.38584 (OSM) | NRHP. 1917, Clarke and Howe. **Granite** Gothic Revival church with a **squat square three-stage tower at the south-east corner**; Tudor Revival parish house (1925) at the north-east corner. bbox 54 x 37 m. | WP |
| **Temple Beth-El** | 70 Orchard Avenue, 41.83236, -71.38481 (OSM) | 1954, Percival Goodman (modernist). bbox 86 x 49 m. Roof form not sourced. | WP; OSM |
| **Lincoln School** | 41.83311, -71.38311 (OSM) | Girls' school campus; main block 100 x 48 m. | WP; OSM |
| **Blackstone Boulevard, south end** | begins near 41.834 | The boulevard and its median park run north from the box's top edge; OSM's park centroid (41.845) is outside. Borderline. | OSM |

**Outside the box on the Providence side:** the **Fox Point Hurricane Barrier** is on the Providence River at about lon -71.402, west of the box. The East Side Railroad Tunnel's mapped centroid (41.8268, -71.3992) is outside; its east portal is near Gano Street close to the box edge (exact spot not confirmed).

---

### F. Items from the brief that are NOT in the box

| Item | Coordinates | Verdict |
|---|---|---|
| Newman Congregational Church | 41.84111, -71.35083 (NRHP) | Outside (north, Rumford) |
| Newman Cemetery | 41.83944, -71.35111 | Outside (north) |
| Rumford Chemical Works | 41.83944, -71.35444 | Outside (north) |
| Rumford Historic District | NRHP point 41.83056, -71.34861; OSM node 41.83399, -71.34811 | Core is outside; its southern tip touches the box's north-east corner |
| Bridgham Farm | 41.83694, -71.34389 | Outside (north-east) |
| Hunt's Mills | not geocoded today; [M] about 41.846, -71.337 | Outside (north-east) |
| Wannamoisett Country Club | 41.84583, -71.35917 (WP) | Outside (north) |
| Phillipsdale / Richmond Paper mill | 41.84194, -71.37056 | Outside (north) |
| Ocean State Steel site / East Point | 41.8405, -71.3705 | Outside (just north) |
| Squantum Association | 41.79000, -71.37361 | Outside (south) |
| Bradley Hospital | 1011 Veterans Memorial Parkway | Outside (south) |
| Gordon School | 41.80125, -71.37292 (OSM) | Outside by about 80 m (south) |
| Kettle Point | 41.79581, -71.38001 | Outside (south) |
| Wilkes-Barre Pier and big tank farms | about 41.790, -71.374 and 41.788, -71.343 | Outside (south) |
| Pomham Rocks Light | 41.77778, -71.37028 | Outside (south) |
| Looff Carousel, Crescent Park | 41.75659, -71.35943 | Outside (far south) |
| Chelo's on Newport Avenue | Newport Avenue starts north of the Ten Mile River | Outside (north) [M] |
| Carl Lauro School | not an East Providence school; [M] it is in Providence (Federal Hill) | Not applicable |
| "Grassy Plains", "Santa Maria" | not found in any source | Unverified; omit |
| Garden of Flags / Veterans Memorial Park | Squantum Woods, Veterans Memorial Parkway, 02915 | Outside (south) |

---

### G. Ordinary building stock by neighbourhood

Basis: RIHPC 1976 narrative (quoted where marked), OSM building data (only about 2,760 buildings are mapped in the box, so most houses are missing from OSM), and my own general knowledge where tagged [M]. Wall colours are the weakest part; nobody publishes them.

### Watchemoket / lower Warren Avenue (river to about Broadway)
- **History:** platted from 1845, built up through the 1920s as a suburb of Providence. Watchemoket Square itself was "completely bypassed" by the 1930 bridge and "most of what remained was demolished in the 1960s to make way for approach ramps to Interstate 195". I-195 "bisects the entire district" [V].
- **Houses [V]:** small-scale, individually built pattern-book houses: 1.5-storey Victorian cottages with cross-gable or end-gable roofs (1860s-1890s), some 2.5-storey Queen Anne houses with towers, bays and patterned shingles, then 1910s-20s bungalows and **two-family houses** ("the bungalow plan one atop the other"; e.g. double houses of 1923-28 at 57-71 Fourth Street). The survey notes aluminium siding already "disfiguring" big Victorian houses in 1976.
- **Model as [M for materials]:** tight grid at about 65 / 155 degrees, lots about 12 to 15 m wide, houses 2 to 2.5 storeys, wood frame with vinyl or aluminium clapboard siding in white, cream, grey, pale yellow and pale blue, asphalt-shingle gable roofs in grey or brown, front porches, short driveways. Many two- and three-family houses.
- **Warren Avenue frontage:** mixed: surviving Victorian public buildings (C1, C2), one-storey brick commercial (C3), auto-related lots, and the elevated I-195 and its ramps immediately north.
- **Waterfront Drive strip:** former industrial and rail land below the bluff, now roads, vacant lots, the radio mast, Tockwotton, and new development parcels.

### Taunton Avenue corridor (bridge to Six Corners, then east to Pawtucket Avenue)
- **Character [V]:** "combining the qualities of both a downtown center and a linear commercial strip". Civic and church buildings were deliberately strung along it: Baptist, Catholic, Methodist and Universalist churches 1860-1882, the Town Hall 1888, the high school 1908, Haven Methodist and the Masonic Temple about 1930. In the 1910s-20s "substantial one- and two-story masonry buildings" replaced wooden shops and converted houses.
- **West of Six Corners:** civic block (City Hall, post office, library park), big churches set back slightly, one- and two-storey brick shopfront blocks at the sidewalk, converted Victorian houses used as funeral homes and offices (e.g. the towered Ray house of about 1882 at 210 Taunton Avenue, aluminium-sided, a funeral home in 1976), the three-storey brick former high school.
- **East of Six Corners to Pawtucket Avenue:** car-oriented strip. OSM shows one-storey pads with parking: fast food, banks, a Toyota dealer (91 x 56 m), U-Haul, auto parts, car wash; then the two supermarket plazas at Pawtucket Avenue (D3). Typical pad 20 to 40 m long, flat roof, signs on poles.

### Waterman Avenue
- **West end (river to Six Corners):** residential street of the same Victorian stock; RIHPC lists a 2.5-storey 1860s cross-gable house with gingerbread at 213 and a Stick Style cottage of about 1878 at 214.
- **East of Six Corners:** becomes US 44 eastbound's partner street with small commercial buildings, then institutions on large lots (Providence Country Day, police, Philharmonic music school) and the "Westminster Industrial Park off Waterman Avenue", with low modern factory and office buildings such as B. A. Ballou and Co. (1967-68, 800 Waterman Avenue, just east of the box) [V]. OSM shows long low industrial sheds at 41.812, -71.350 (up to 165 x 17 m).

### Six Corners
- One-storey commercial buildings on irregular wedge lots with small parking aprons; a few two-storey mixed-use blocks; churches a block away; no tall buildings. See A6.

### Residential blocks between the avenues (Broadway, North Broadway, Grosvenor, Brightridge, Summit, Walnut)
- **North of Taunton Avenue (toward the Henderson approach and Massasoit Avenue):** late-Victorian and early-1900s houses on a grid: 2.5-storey Queen Anne at 81 Summit Street (c.1894) and gambrel-roofed houses of the 1890s on Grosvenor Avenue are the survey's examples [V]. Light industry along Eastern Avenue and North Brow Street (one-storey sheds; Evans Findings 98 x 33 m).
- **South of Warren Avenue toward Kent Heights:** infill of 1920s bungalows and two-families, then post-war single-family houses.

### Kent Heights (north end, south-east part of the box)
- **History [V]:** farmland "until after the Second World War", then "rapid residential development". The city gained more than 5,100 houses between 1945 and 1969, "most of them in contractors' developments", on "new, gently curving streets". In Kent Heights the builders George Pickett and later Ralph and Muriel Kent worked "in small increments" with houses similar "in form, scale, and appearance". The period types were one-storey ranch houses and "colonial" (Cape and two-storey garrison) designs. From 1960, small box-like apartment houses with large parking areas appear along main roads.
- **Model as [M for materials]:** 1950s-60s capes and ranches, 1 to 1.5 storeys, about 8 x 11 m, vinyl or wood-shingle siding in white, grey, tan and pale colours, low-pitch asphalt gable roofs, small front lawns, single driveways, lots about 15 to 18 m wide. Pawtucket Avenue is the spine, with churches (St. Martha, 41.80386, -71.36201, 55 x 40 m, just inside the box), schools, small plazas and garden-apartment blocks. The twin water tanks (D1) dominate the skyline. I-195 and the East Shore Expressway cut across the north and east.

### Providence west strip (for contrast)
- Fox Point and Wayland: denser, older and taller: 2.5- and 3-storey wood-frame houses and triple-deckers on Gano, Ives and Williams Streets [OSM tags show 2-level houses]; 4- to 7-storey brick apartment blocks around Wayland Square (Wayland Manor 7 storeys; One North / One South about 100 x 24 m each). Blackstone Park edge: large single-family houses on wooded lots.

---

### H. Gaps and cautions

1. **City Hall's appearance is unsourced.** Only its location, footprint and the 1976 fire are confirmed.
2. **Colours are mostly unsourced** throughout. The only sourced colours are: St. Francis Xavier white stucco with red trim (as of 1976), St. Martin's granite, the WWI memorial's grey granite and bronze, the old Henderson Bridge's red girders, the water tank's "lighter color", and school colours crimson and white.
3. **Late-2026 status is not confirmed** for: the Bold Point amphitheatre, the Metacomet redevelopment, the Dexter Road tanks, the Masonic Temple, Oddfellows' Hall's tenant, and how far the new Washington Bridge piers have risen (latest report found: August 2026).
4. **Water tower height conflict:** OSM 53.3 m versus the city's "approximately 200 feet" (61 m).
5. **Pierce Stadium opening year conflict:** 1938 (Wikipedia) versus November 1939 (three other sources).
6. Two pages refused automated fetches (golocalprov.com, hmdb.org); their content is quoted only from search-result summaries.
7. Club names in C13 and the Senior Center address are from my memory and were only geocoded, not confirmed.

---

### Sources

- RIHPC 1976: RI Historical Preservation Commission, *East Providence, Rhode Island: Statewide Preservation Report P-EP-1* — https://preservation.ri.gov/sites/g/files/xkgbur406/files/pdfs_zips_downloads/survey_pdfs/east_providence.pdf
- NRHP multiple-resource nomination, Historic Resources of East Providence — https://preservation.ri.gov/pdfs_zips_downloads/national_pdfs/east_providence/eapr_historic-resources-of-east-providence.pdf
- NRHP coordinates: https://en.wikipedia.org/wiki/National_Register_of_Historic_Places_listings_in_Providence_County,_Rhode_Island and https://en.wikipedia.org/wiki/National_Register_of_Historic_Places_listings_in_Providence,_Rhode_Island
- OpenStreetMap via Overpass API (queried 2026-12-07) and Nominatim — https://www.openstreetmap.org , https://nominatim.openstreetmap.org
- https://en.wikipedia.org/wiki/Crook_Point_Bascule_Bridge
- https://artinruins.com/property/crook-point-bascule
- https://en.wikipedia.org/wiki/Washington_Bridge_(Providence,_Rhode_Island)
- https://governor.ri.gov/press-releases/washington-bridge-demolition-completed-ahead-schedule
- https://governor.ri.gov/press-releases/water-construction-begins-new-washington-bridge
- https://www.dot.ri.gov/projects/WashingtonBridgeRebuild/
- https://turnto10.com/news/washington-bridge-closure/ridot-transportation-lane-closures-says-washington-bridge-construction-ahead-schedule-drivers-remain-skeptical-crews-foundation-dot-closures-august-11-2026
- https://www.oceanstatemedia.org/transportation/2026-08-19/mckee-touts-washington-bridge-progress-keeps-november-2028-deadline
- https://en.wikipedia.org/wiki/Henderson_Bridge_(Rhode_Island)
- https://www.dot.ri.gov/projects/Henderson/index.php
- https://artinruins.com/property/central-red-bridge/
- https://en.wikipedia.org/wiki/India_Point_Railroad_Bridge
- https://en.wikipedia.org/wiki/East_Bay_Bike_Path
- https://en.wikipedia.org/wiki/India_Point_Park
- https://en.wikipedia.org/wiki/Bold_Point
- https://pbn.com/east-providence-celebrates-groundbreaking-of-new-concert-venue/
- https://eastprovidenceri.gov/node/4377
- https://en.wikipedia.org/wiki/Oddfellows%27_Hall_(East_Providence,_Rhode_Island)
- https://artinruins.com/property/odd-fellows-hall-ep/
- https://en.wikipedia.org/wiki/St._Mary%27s_Episcopal_Church_(East_Providence,_Rhode_Island)
- https://en.wikipedia.org/wiki/World_War_I_Memorial_(East_Providence,_Rhode_Island)
- https://en.wikipedia.org/wiki/Phillip_Walker_House
- https://en.wikipedia.org/wiki/East_Providence_High_School
- https://www.golocalprov.com/business/townie-pride-east-providence-high-schoolarchitecture-critic-morgan (search summary only)
- https://en.wikipedia.org/wiki/Pierce_Memorial_Field
- https://livingnewdeal.org/projects/pierce-memorial-field-east-providence-ri/
- https://www.eastbayri.com/stories/east-providences-pierce-facility-is-need-of-dire-repair,56757
- https://eastbayri.com/stories/east-providence-celebrates-pierce-stadiums-diamond-anniversary,12906
- https://eastbayri.com/stories/council-hears-plan-is-already-in-the-works-to-spruce-up-east-providences-landmark-water-tower,111031
- https://eastbayri.com/stories/water-tower-in-east-providence-will-be-painted,22359
- https://eastprovidenceri.gov/sites/default/files/field/files-docs/rfp/c.specifications_ep2223-18_water_storage_tank_cleaning.pdf
- https://tankterminals.com/news/nine-acres-of-getty-oil-tank-terminal-to-be-redeveloped/
- https://www.architectmagazine.com/?p=184247 (Tockwotton on the Waterfront)
- https://www.apartments.com/parkway-tower-east-providence-ri/lnbbx6d/ and https://apartmentfinder.com/Rhode-Island/East-Providence-Apartments/Parkway-Tower-Apartments
- https://eastprovidenceri.gov/node/6310 (Met Links ribbon cutting)
- https://pbn.com/with-golf-course-open-plans-for-phase-2-at-metacomet-proceed/
- https://dem.ri.gov/sites/g/files/xkgbur861/files/2026-05/SR-10-2243%20-%202026.05.12%20-%20Public%20Meeting%20Presentation_FINAL.pdf
- https://eastprovidenceri.gov/node/7026 (East Point) and https://nerej.com/print/62421
- https://eastprovidenceri.gov/node/7929 (Martin Middle School)
- https://eastprovidenceri.gov/node/1792 (City Hall plaque)
- https://www.hmdb.org/m.asp?m=222606 (search summary only)
- https://en.wikipedia.org/wiki/Saint_Martin%27s_Church_(Providence,_Rhode_Island)
- https://en.wikipedia.org/wiki/Temple_Beth-El_(Providence,_Rhode_Island)
- https://en.wikipedia.org/wiki/Constance_Witherby_Park
- https://en.wikipedia.org/wiki/Blackstone_Park_Conservation_District
- https://brownbears.com/facilities/marston-boathouse/9 and https://liber-brunoniana.github.io/Articles/Marston%20Boat%20House.html
- https://en.wikipedia.org/wiki/Narragansett_Brewing_Company
- https://en.wikipedia.org/wiki/Metacomet_Country_Club , https://en.wikipedia.org/wiki/Wannamoisett_Country_Club , https://en.wikipedia.org/wiki/Gordon_School , https://en.wikipedia.org/wiki/Providence_Country_Day_School


---

