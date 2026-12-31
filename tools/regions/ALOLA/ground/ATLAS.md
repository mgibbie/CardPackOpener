# The atlas of Alola

Made by `atlas_make.py`; do not edit. 345 maps on 306 layouts for 97 places, 88 joins, 272 doors, 34 links, about 1691 screens of ground.

Sizes are in tiles. A join reads: side, neighbour, the opening on this map, what the road is made of at the border (in the words of the set of each side, at least two
tiles deep), and the offset of the neighbour. A door `lift` is one end of a lift: the script asks for the floor. Pads in one map (the
castle, the desert) are doors that lead to the same map. Places the notes name: Plans/regions/ALOLA.md, "Places by kind".

The one thing of a map is what a player tells a friend about the place: it fills a third of a screen, leaning on water, a wall or trees. Up to 6 columns or
rows along any side may be solid trees, rock or water: the size is the outside, not the amount to fill.

**[ours]** marks a map the notes do not name, with the reason. "Holds" is what must have its place on the ground beside doors and exits, (M) behind a block for MACHAMP,
(T) behind rocks for TAUROS or ROCK SMASH, (L) over water, LAPRAS or SURF, (S) behind rocks in the water, SHARPEDO, (D) behind rubble, MUDSDALE. The counts of items and
trainers are read off the lists of the notes; items there include what is given and what is hidden. "Spots" are names the ground must set.

A choke point is a wall with one hole in it: the spot covers the hole from side to side, solid things stand on both sides, and no ledge, water or meadow
leads round it. Left out: Festival Plaza (a side park, the owner's to decide); Poké Pelago (a side park, the owner's to decide); The flight (a game of its own, no map).

## Choke points

| Step | Where | At | Spot | Tiles | Who |
|---|---|---|---|---|---|
| 4 ilimatest | AlolaHauoliCity_ShoppingDistrict | the way up to AlolaRoute2 | `choke-ilimatest` | 3 | a TAUROS across the N end of the shopping street |
| 5 ilima | AlolaRoute2 | the way right to AlolaRoute3 | `choke-ilima` | 3 | a striped barrier and a guide, past the CENTER |
| 5 ilima | AlolaRoute3_Slope | the way down to AlolaRoute1 | `choke-ilima-south` | 3 | the same barrier at the foot of the slope |
| 7 hala | AlolaHauoliMarina | a link: ferry | `choke-hala` | 2 | the ferry's gangway; KUKUI's boat beside it |
| 9 lana | AlolaPaniolaRanch | the way down to AlolaRoute6 | `choke-lana` | 3 | three SUDOWOODO, one beside another |
| 9 lana | AlolaHeaheaCity_East | the way up to AlolaRoute6 | `choke-lana-street` | 3 | a man and his STOUTLAND in the street |
| 11 kiawe | AlolaRoute7 | the door tunnel-door | `choke-kiawe` | 3 | a barrier and a guide before the tunnel |
| 12 mallow | AlolaHeaheaCity | the door digletts-tunnel-door | `choke-mallow` | 1 | OLIVIA in the tunnel door |
| 13 plumeria1 | AlolaAkalaOutskirts | the way up to AlolaRuinsOfLife | `choke-plumeria1` | 3 | PLUMERIA and two grunts on the path |
| 14 olivia | AlolaHeaheaCity_East | the way right to AlolaHanoGrandResort | `choke-olivia` | 3 | the porter's gate on the bridge |
| 15 aether1 | AlolaAetherParadise_FrontDock | a link: ferry | `choke-aether1` | 2 | the gangway of the front dock |
| 15 aether1 | AlolaHauoliMarina_FerryTerminal | the list of the ticket desk | `ticket-desk` | list | MALIE and the PARADISE are on the list only when you have the pass of the Paradise |
| 15 aether1 | AlolaHeaheaCity_FerryTerminal | the list of the ticket desk | `ticket-desk` | list | MALIE and the PARADISE are on the list only when you have the pass of the Paradise |
| 16 garden | AlolaMalieCity | the way left to AlolaRoute10 | `choke-garden` | 3 | the bus across the west gate |
| 17 sophocles | AlolaMalieCity | the way down to AlolaRoute11 | `choke-sophocles` | 3 | a trial barrier and a guide in the south gate |
| 18 guzma1 | AlolaRoute11 | the way right to AlolaRoute12 | `choke-guzma1` | 3 | the captain's gate, its bar gone |
| 19 mudsdale | AlolaRoute12 | the way left to AlolaRoute13 | `choke-mudsdale` | 3 | loose rubble across the road |
| 19 mudsdale | AlolaRoute12 | the way left to AlolaBlushMountain | `choke-mudsdale-blush` | 3 | the same rubble on the mountain road |
| 20 acerola | AlolaTapuVillage | the way left to AlolaRoute15 | `choke-acerola` | 3 | a trial barrier and a guide on the west path |
| 20 acerola | AlolaRoute13 | the door desert-gate | `choke-acerola-desert` | 2 | a guide in the desert gate |
| 21 plumeria2 | AlolaAetherHouse | the way left to AlolaRoute16 | `choke-plumeria2` | 3 | two grunts on the path behind the house |
| 21 plumeria2 | AlolaRoute15 | the way up to AlolaRoute16 | `choke-plumeria2-raft` | 3 | a grunt on a raft in the only gap of the rocks |
| 22 podoor | AlolaRoute17 | the way up to AlolaPoTown | `choke-podoor` | 2 | the iron door in the wall |
| 23 guzma2 | AlolaAetherHouse_Hall | the door back-room-door | `choke-guzma2` | 1 | the locked door of the back room |
| 25 nanu | AlolaMalieCity_Pier | a link: boat | `choke-nanu` | 2 | the end of the pier |
| 26 faba1 | AlolaAetherParadise_WorksQuay | the door goods-lift | `choke-faba1` | 2 | FABA before the goods lift |
| 26 faba1 | AlolaAetherParadise_WorksQuay | the door shutter | `choke-faba1-shutter` | 3 | the steel shutter to the front dock |
| 26 faba1 | AlolaAetherParadise_FrontDock | the door shutter | `choke-faba1-shutter` | 1 | the same shutter from the front dock |
| 26 faba1 | AlolaAetherParadise_1F | the door lower-lift | `choke-faba1-lift` | 1 | the lift does not go down for you |
| 27 faba2 | AlolaAetherParadise_1F | the door north-door | `choke-faba2` | 2 | the N door of the hall, locked by FABA |
| 27 faba2 | AlolaAetherParadise_1F | the door south-west-door | `choke-faba2-lawn-west` | 1 | the same lock |
| 27 faba2 | AlolaAetherParadise_1F | the door south-east-door | `choke-faba2-lawn-east` | 1 | the same lock |
| 28 guzma3 | AlolaAetherParadise_Court | the door mansion-door | `choke-guzma3` | 1 | GUZMA on the steps |
| 29 squad2 | AlolaAetherParadise_Mansion | the door lusamines-room-door | `choke-squad2` | 1 | the RECON SQUAD before her door |
| 30 lusamine | AlolaAetherParadise_FrontDock | a link: boat, ferry | `choke-lusamine` | 2 | the plank of GLADION's own boat, apart from the ferry's gangway |
| 30 lusamine | AlolaHauoliMarina_FerryTerminal | the list of the ticket desk | `ticket-desk` | list | SEAFOLK is on the list only once GLADION has landed you there |
| 30 lusamine | AlolaHeaheaCity_FerryTerminal | the list of the ticket desk | `ticket-desk` | list | SEAFOLK is on the list only once GLADION has landed you there |
| 30 lusamine | AlolaMalieCity_Pier_FerryTerminal | the list of the ticket desk | `ticket-desk` | list | SEAFOLK is on the list only once GLADION has landed you there |
| 30 lusamine | AlolaAetherParadise_FrontDock | the list of the ticket desk | `ticket-desk` | list | the ferry of the front dock names SEAFOLK only after GLADION's own boat |
| 31 hope | AlolaSeafolkVillage | a link: boat | `choke-hope` | 2 | the steps down to the rowing boat |
| 33 lastgrunts | AlolaAncientPoniPath | the way up to AlolaVastPoniCanyon | `choke-lastgrunts` | 3 | the paved way between two pillars past HAPU's house, grunts before it |
| 35 canyon | AlolaVastPoniCanyon_TrialBowl | the way up to AlolaAltarOfTheSunne | `choke-canyon` | 3 | the trial gate at the foot of the long stair |
| 36 dusk | AlolaAltarOfTheSunne | a link: hole | `choke-dusk` | 1 | the last step before the hole |
| 37 ultra | AlolaSeafolkVillage | the door whiscash-boat-door | `choke-ultra` | 1 | the bolted hatch of MINA's boat |
| 38 mina | AlolaExeggutorIsland | the way up to AlolaExeggutorIsland_Top | `choke-mina` | 2 | the broken steps up to HAPU's trial ground: play the flute at the stand below them, and the necks of the EXEGGUTOR lift you |
| 39 hapu | AlolaTapuVillage | the door lanakila-lift | `choke-hapu` | 2 | the lift cage, shut |
| 41 crater | AlolaMountLanakila_Crater | the door summit-path | `choke-crater` | 3 | NECROZMA across the path |
| 42 league | AlolaAncientPoniPath | the way up to AlolaPoniGrove | `choke-league` | 3 | HAPU's fence at the corner |
| 44 grove | AlolaPoniGrove | the way up to AlolaPoniPlains | `choke-grove` | 3 | a net of light, the squad beside it |
| 45 rrgate | AlolaRocketsCastle_Court | the door castle-door | `choke-rrgate` | 1 | a grunt right before the castle door |
| 46 archie | AlolaRocketsCastle_MainHall | the door right-wing-door | `choke-archie` | 2 | posts standing out of the floor |
| 47 maxie | AlolaRocketsCastle_MainHall | the door stairs | `choke-maxie` | 2 | the card door at the head of the stairs |
| 48 lysandre | AlolaRocketsCastle_UpperHall | the door left-wing-door | `choke-lysandre` | 2 | arrows that run the wrong way |
| 49 cyrus | AlolaRocketsCastle_LusaminesRoom | the door mirror-room-door | `choke-cyrus` | 1 | the mirror that is a door |
| 50 ghetsis | AlolaRocketsCastle_LusaminesRoom_MirrorRoom | the door warp | `choke-ghetsis` | 1 | GHETSIS before the warp |
| 51 giovanni | AlolaPoniPlains | the way left to AlolaPoniMeadow | `choke-giovanni` | 2 | grunts round the leaning tree |
| 55 hunt4 | AlolaPoniMeadow | the door resolution-cave-door | `choke-hunt4` | 2 | the police rope across the mouth |
| 56 guzzlord | AlolaPoniPlains | the way up to AlolaPoniCoast | `choke-guzzlord` | 3 | LOOKER with a rope across the road |

## Shut for want of a ride, or by the story

- AlolaRoute1 and AlolaTenCaratHill, until step 7 hala: TAUROS or ROCK SMASH: rocks before the cave mouth
- AlolaHauoliOutskirts and AlolaMelemeleSea_South, until step 9 lana: LAPRAS or SURF
- AlolaHauoliCity_Beachfront and AlolaMelemeleSea, until step 9 lana: LAPRAS or SURF
- AlolaKalaeBay and AlolaMelemeleSea_East, until step 9 lana: LAPRAS or SURF
- AlolaMelemeleSea and AlolaTenCaratHill_UnderseaCave, until step 20 acerola: SHARPEDO: rocks in the water, all round the door
- AlolaTenCaratHill and AlolaTenCaratHill_WestLedge, until step 30 lusamine: MACHAMP or STRENGTH: a block in the passage
- AlolaPlankBridge and AlolaRuinsOfConflict, until step 42 league: the door of the ruins, shut until the feast
- AlolaLushJungle_Cave and AlolaRoute8, until step 30 lusamine: MACHAMP or STRENGTH: a block in the cave
- AlolaDiglettsTunnel_LowerLoop and AlolaKonikoniCity_LighthousePoint, until step 30 lusamine: MACHAMP or STRENGTH: a block before the west hole
- AlolaHainaDesert_Fourth and AlolaHainaDesert_WestHollow, until step 19 mudsdale: MUDSDALE: rubble
- AlolaHainaDesert_Third and AlolaHainaDesert_SouthHollow, until step 19 mudsdale: MUDSDALE: rubble
- AlolaVastPoniCanyon_UnderTheTree and AlolaVastPoniCanyon_Lake, until step 20 acerola: LAPRAS, and SHARPEDO for its corners
- AlolaVastPoniCanyon_UnderTheTree and AlolaVastPoniCanyon_TrialCorridor, until step 34 squad3: the squad on the bridge

## Links: the story's work, no warps of the ground

- ferry: AlolaHauoliMarina `ferry` to AlolaHeaheaCity `ferry`, after step 7 hala. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHauoliMarina `ferry` to AlolaMalieCity_Pier `ferry`, after step 15 aether1. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHauoliMarina `ferry` to AlolaAetherParadise_FrontDock `ferry`, after step 15 aether1. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHauoliMarina `ferry` to AlolaSeafolkVillage `ferry`, after step 30 lusamine. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHeaheaCity `ferry` to AlolaMalieCity_Pier `ferry`, after step 15 aether1. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHeaheaCity `ferry` to AlolaAetherParadise_FrontDock `ferry`, after step 15 aether1. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaHeaheaCity `ferry` to AlolaSeafolkVillage `ferry`, after step 30 lusamine. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaMalieCity_Pier `ferry` to AlolaAetherParadise_FrontDock `ferry`, after step 15 aether1. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaMalieCity_Pier `ferry` to AlolaSeafolkVillage `ferry`, after step 30 lusamine. the ticket desk names a hall only when the story has taken you there
- ferry: AlolaAetherParadise_FrontDock `ferry` to AlolaSeafolkVillage `ferry`, after step 30 lusamine. the ticket desk names a hall only when the story has taken you there
- boat: AlolaHanoGrandResort `fabas-boat` to AlolaAetherParadise_FrontDock `fabas-boat`, after step 14 olivia. FABA's boat, from the end of the resort's deck
- boat: AlolaMalieCity_Pier `gladions-boat` to AlolaAetherParadise_WorksQuay `gladions-boat`, after step 25 nanu. GLADION's boat by night
- boat: AlolaAetherParadise_FrontDock `gladions-boat` to AlolaSeafolkVillage `ferry`, after step 30 lusamine. GLADION's own boat, once, before any ferry sells the way
- boat: AlolaSeafolkVillage `rowing-boat` to AlolaExeggutorIsland `rowing-boat`, after step 31 hope. the chief of the village stands on the pier beside it, and rows
- mantine: AlolaBigWaveBeach `mantine` to AlolaHeaheaBeach `mantine`, after step 7 hala. and only to a beach you have walked on; HEAHEA's counts from the start
- mantine: AlolaHeaheaBeach `mantine` to AlolaUlaulaBeach `mantine`, after step 18 guzma1. and only to a beach you have walked on; HEAHEA's counts from the start
- mantine: AlolaUlaulaBeach `mantine` to AlolaPoniBeach `mantine`, after step 30 lusamine. and only to a beach you have walked on; HEAHEA's counts from the start
- mantine: AlolaBigWaveBeach `mantine` to AlolaPoniBeach `mantine`, after step 30 lusamine. and only to a beach you have walked on; HEAHEA's counts from the start
- bus: AlolaRoute10 `bus-stop` to AlolaMountHokulani_Top `bus-stop`, from the start. the road on foot is there too
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraMegalopolis `landing`, after step 36 dusk. on SOLGALEO or LUNALA
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraDeepSea `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraJungle `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraDesert `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraPlant `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraForest `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraCrater `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraRuin `landing`, after step 37 ultra. by the flight, which is a game of its own and no map
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraSpace_WaterWilds `landing`, after step 42 league. by the flight
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraSpace_CliffWilds `landing`, after step 42 league. by the flight
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraSpace_ForestWilds `landing`, after step 42 league. by the flight
- hole: AlolaAltarOfTheSunne `hole` to AlolaUltraSpace_CaveWilds `landing`, after step 42 league. by the flight
- hole: AlolaAltarOfTheSunne `hole` to AlolaMirroredAltar `landing`, after step 42 league. by the flight
- change: AlolaAetherParadise_Court `south-gate` to AlolaRocketsCastle_Court `south-gate`, after step 44 grove. from the call of LILLIE and WICKE until GIOVANNI is beaten the N door of the hall leads to the castle court instead
- ship: AlolaHauoliMarina `ss-anne` to KANTO, from the start. the S.S. ANNE, from KANTO and back, at any time

## What each step opens

- from the start: BigWaveBeach, BigWaveBeach_SurfShop, BigWaveBeach_TutorsHut, HauoliCity_Beachfront, HauoliCity_ShoppingDistrict, HauoliCity_ShoppingDistrict_ApparelShop, HauoliCity_ShoppingDistrict_CityHall, HauoliCity_ShoppingDistrict_IlimasHouse, HauoliCity_ShoppingDistrict_MalasadaShop, HauoliCity_ShoppingDistrict_Mall, HauoliCity_ShoppingDistrict_Mall_BattleBuffet, HauoliCity_ShoppingDistrict_PhotoClub, HauoliCity_ShoppingDistrict_PokemonCenter, HauoliCity_ShoppingDistrict_PoliceStation, HauoliCity_ShoppingDistrict_Salon, HauoliCity_ShoppingDistrict_TouristBureau, HauoliMarina, HauoliMarina_FerryTerminal, HauoliOutskirts, HauoliOutskirts_KukuisLab, HauoliOutskirts_KukuisLab_Basement, HauoliOutskirts_KukuisLab_Loft, HauoliOutskirts_Lodgings, HauoliOutskirts_Lodgings_Bedroom, HauoliOutskirts_Lodgings_Garage, IkiTown, IkiTown_EastHouse, IkiTown_HalasHouse, IkiTown_LetterHouse, IkiTown_NorthHouse, MahaloTrail, PlankBridge, Route1, Route1_PokemonCenter, SandyCave, TrainersSchool, TrainersSchool_1F, TrainersSchool_1F_Classroom, TrainersSchool_1F_NursesRoom, TrainersSchool_2F, TrainersSchool_2F_EastClassroom, TrainersSchool_2F_StaffOffice, TrainersSchool_2F_WestClassroom
- after step 4 ilimatest: BerryFields, BerryFields_Farmhouse, HauoliCemetery, Route2, Route2_GolfHouse, Route2_MotelRoom1, Route2_MotelRoom2, Route2_MotelRoom3, Route2_MotelRoom4, Route2_PokemonCenter, VerdantCavern, VerdantCavern_TotemsDen
- after step 5 ilima: KalaeBay, MelemeleMeadow, Route3, Route3_Slope, SeawardCave
- after step 7 hala: BrookletHill, BrookletHill_LowPond, BrookletHill_MiddlePond, BrookletHill_TotemsDen, HeaheaBeach, HeaheaBeach_SurfShop, HeaheaBeach_TutorsHut, HeaheaCity, HeaheaCity_ApparelShop, HeaheaCity_East, HeaheaCity_East_DimensionalResearchLab, HeaheaCity_East_DimensionalResearchLab_3F, HeaheaCity_East_OfficeBlock, HeaheaCity_East_OfficeBlock_2F, HeaheaCity_East_OfficeBlock_3F, HeaheaCity_FerryTerminal, HeaheaCity_HotelGrounds, HeaheaCity_HotelGrounds_TideSongHotel, HeaheaCity_HotelGrounds_TideSongHotel_2F, HeaheaCity_HotelGrounds_TideSongHotel_3F, HeaheaCity_PokemonCenter, HeaheaCity_Salon, HeaheaCity_TouristBureau, PaniolaRanch, PaniolaRanch_Nursery, PaniolaTown, PaniolaTown_KiawesFarmhouse, PaniolaTown_KiawesFarmhouse_2F, PaniolaTown_PokemonCenter, PaniolaTown_Tavern, PikachuValley, PikachuValley_Camper, Route4, Route5, Route5_PokemonCenter, TenCaratHill, TenCaratHill_FarthestHollow
- after step 9 lana: MelemeleSea, MelemeleSea_East, MelemeleSea_South, PaniolaTown_EastYard, Route6, Route7, RoyalAvenue, RoyalAvenue_BattleRoyalDome, RoyalAvenue_BattleRoyalDome_Ring, RoyalAvenue_FanClub, RoyalAvenue_MalasadaShop, RoyalAvenue_PokemonCenter, RoyalAvenue_ThriftyMegamart, WelaVolcanoPark, WelaVolcanoPark_Cave, WelaVolcanoPark_TotemsDen, WelaVolcanoPark_UpperSlope
- after step 11 kiawe: DividingPeakTunnel, LushJungle_Cave, LushJungle_East, LushJungle_North, LushJungle_South, LushJungle_West, Route5_North, Route8, Route8_AetherTrailer, Route8_FossilRestorationCenter, Route8_West, Route8_West_MotelRoom1, Route8_West_MotelRoom2, Route8_West_MotelRoom3, Route8_West_MotelRoom4, Route8_West_PokemonCenter
- after step 12 mallow: AkalaOutskirts, DiglettsTunnel, DiglettsTunnel_LowerLoop, KonikoniCity, KonikoniCity_LanasHouse, KonikoniCity_LighthousePoint, KonikoniCity_LighthousePoint_Lighthouse, KonikoniCity_MachineShop, KonikoniCity_OliviasShop, KonikoniCity_OliviasShop_2F, KonikoniCity_PhotoClub, KonikoniCity_PokemonCenter, KonikoniCity_Restaurant, KonikoniCity_Restaurant_2F, KonikoniCity_Salon, MemorialHill, Route9, Route9_PoliceStation
- after step 13 plumeria1: RuinsOfLife, RuinsOfLife_Altar, RuinsOfLife_Inner
- after step 14 olivia: AetherParadise_1F, AetherParadise_ConservationArea, AetherParadise_FrontDock, HanoBeach, HanoGrandResort, HanoGrandResort_Lobby
- after step 15 aether1: MalieCity, MalieCity_ApparelShop, MalieCity_CommunityCenter, MalieCity_CommunityCenter_BackRoom, MalieCity_KantonianGym, MalieCity_Library, MalieCity_Library_2F, MalieCity_MalasadaShop, MalieCity_Pier, MalieCity_Pier_FerryTerminal, MalieCity_PokemonCenter, MalieCity_Salon, MalieCity_SushiHighRoller, MalieGarden, MalieGarden_TeaHouse, MalieGarden_Tower, OuterCape, OuterCape_RecyclingPlant
- after step 16 garden: HokulaniObservatory, HokulaniObservatory_Corridor, HokulaniObservatory_Corridor_Dome, HokulaniObservatory_Corridor_MachineRoom, HokulaniObservatory_Yard, MountHokulani, MountHokulani_Top, MountHokulani_Top_PokemonCenter, Route10
- after step 17 sophocles: Route11
- after step 18 guzma1: Route12, SecludedShore, UlaulaBeach, UlaulaBeach_SurfShop, UlaulaBeach_TutorsHut
- after step 19 mudsdale: BlushMountain, BlushMountain_PowerStation, Route13, Route13_MotelRoom1, Route13_MotelRoom2, Route13_MotelRoom3, Route13_MotelRoom4, Route14, TapuVillage, TapuVillage_EastHouse, TapuVillage_PokemonCenter, TapuVillage_WestHouse, ThriftyMegamart, ThriftyMegamart_BackRoom
- after step 20 acerola: AetherHouse, AetherHouse_Hall, AetherHouse_Hall_AcerolasRoom, AetherHouse_Hall_Kitchen, HainaDesert, HainaDesert_EastHollow, HainaDesert_Fourth, HainaDesert_Second, HainaDesert_SouthHollow, HainaDesert_Third, HainaDesert_WestHollow, Route15, RuinsOfAbundance, RuinsOfAbundance_Altar, RuinsOfAbundance_Inner, TenCaratHill_UnderseaCave
- after step 21 plumeria2: LakeOfTheMoone, LakeOfTheMoone_Pedestal, LakeOfTheMoone_Temple, LakeOfTheMoone_Temple_UpperRoom, Route16, Route16_AetherTrailer, Route16_PokemonCenter, Route17, Route17_PoliceBox, UlaulaMeadow
- after step 22 podoor: PoTown, PoTown_PokemonCenter, PoTown_WreckedHouse, ShadyHouse, ShadyHouse_2F, ShadyHouse_2F_Balcony, ShadyHouse_2F_Balcony_GuzmasRoom, ShadyHouse_2F_Bedroom, ShadyHouse_2F_MonitorRoom, ShadyHouse_2F_SouthWestRoom, ShadyHouse_Bedroom, ShadyHouse_Kitchen, ShadyHouse_NorthWestRoom
- after step 23 guzma2: AetherHouse_Hall_BackRoom
- after step 25 nanu: AetherParadise_WorksQuay
- after step 26 faba1: AetherParadise_B2F, AetherParadise_B2F_LabA, AetherParadise_B2F_LabB
- after step 27 faba2: AetherParadise_Court, AetherParadise_RearLawns
- after step 28 guzma3: AetherParadise_Mansion
- after step 29 squad2: AetherParadise_Mansion_LusaminesRoom, AetherParadise_Mansion_PreservationRoom
- after step 30 lusamine: AncientPoniPath, AncientPoniPath_HapusHouse, PoniBeach, PoniBeach_SurfHut, PoniBreakerCoast, PoniWilds, RuinsOfHope, RuinsOfHope_Altar, RuinsOfHope_Inner, SeafolkVillage, SeafolkVillage_BoatBuildersWorkshop, SeafolkVillage_HuntailBoat, SeafolkVillage_PokemonCenter, SeafolkVillage_SteelixBoat, SeafolkVillage_SteelixBoat_RearDeck, TenCaratHill_WestLedge
- after step 31 hope: ExeggutorIsland, ExeggutorIsland_RainCave
- after step 33 lastgrunts: VastPoniCanyon, VastPoniCanyon_2F, VastPoniCanyon_2FDeep, VastPoniCanyon_3F, VastPoniCanyon_FirstCave, VastPoniCanyon_Lake, VastPoniCanyon_Shelves, VastPoniCanyon_UnderTheTree
- after step 34 squad3: VastPoniCanyon_TrialBowl, VastPoniCanyon_TrialCorridor
- after step 35 canyon: AltarOfTheSunne
- after step 36 dusk: MegaloTower, UltraMegalopolis
- after step 37 ultra: SeafolkVillage_WhiscashBoat, UltraCrater, UltraDeepSea, UltraDesert, UltraForest, UltraJungle, UltraPlant, UltraRuin
- after step 38 mina: ExeggutorIsland_Top
- after step 39 hapu: MountLanakila, MountLanakila_Cave, MountLanakila_Crater, MountLanakila_MidPoint, MountLanakila_Mountainside, MountLanakila_WestCave
- after step 41 crater: MountLanakila_HighMountainside, MountLanakila_OuterLedge, MountLanakila_Plaza, MountLanakila_Plaza_PokemonCenter, PokemonLeague, PokemonLeague_Hub, PokemonLeague_Hub_FlyingChamber, PokemonLeague_Hub_GhostChamber, PokemonLeague_Hub_RockChamber, PokemonLeague_Hub_SteelChamber, PokemonLeague_Hub_ThroneRoom, PokemonLeague_Hub_ThroneRoom_HallOfFame
- after step 42 league: MirroredAltar, PoniGrove, RuinsOfConflict, RuinsOfConflict_Altar, RuinsOfConflict_Inner, UltraSpace_CaveWilds, UltraSpace_CliffWilds, UltraSpace_ForestWilds, UltraSpace_WaterWilds
- after step 44 grove: PlainsGrotto, PoniPlains, RocketsCastle_Court
- after step 45 rrgate: RocketsCastle_LeftWing, RocketsCastle_LeftWing_ArchiesRoom, RocketsCastle_MainHall
- after step 46 archie: RocketsCastle_RightWing, RocketsCastle_RightWing_MaxiesRoom
- after step 47 maxie: RocketsCastle_LusaminesRoom, RocketsCastle_UpperHall, RocketsCastle_UpperRightWing, RocketsCastle_UpperRightWing_LysandresRoom
- after step 48 lysandre: RocketsCastle_UpperLeftWing, RocketsCastle_UpperLeftWing_CyrussRoom
- after step 49 cyrus: RocketsCastle_LusaminesRoom_MirrorRoom
- after step 50 ghetsis: RocketsCastle_PreservationRoom
- after step 51 giovanni: PoniMeadow
- after step 55 hunt4: ResolutionCave, ResolutionCave_B1F, ResolutionCave_Den
- after step 56 guzzlord: BattleTree, BattleTree_Hall, BattleTree_Hall_Deck, PoniCoast, PoniGauntlet

## The sets, and the maps on each

Every set of open country holds the same warm sand path, lawn and tall grass; the paving of a town ends two tiles before a border, but for
borders between two towns. What a border is made of stands at each join, and both sets hold it. A room is laid on the general set `Building`, open country and caves on the grass and rock of Hoenn.

- **AlolaAether**: AetherParadise_1F, AetherParadise_FrontDock
- **AlolaAetherCourt**: AetherParadise_Court, AetherParadise_RearLawns
- **AlolaAetherHome**: AetherHouse_Hall, AetherHouse_Hall_AcerolasRoom, AetherHouse_Hall_BackRoom, AetherHouse_Hall_Kitchen, Route16_AetherTrailer, Route8_AetherTrailer
- **AlolaAetherLab**: AetherParadise_B2F, AetherParadise_B2F_LabA, AetherParadise_B2F_LabB, AetherParadise_WorksQuay
- **AlolaAltar**: AltarOfTheSunne, LakeOfTheMoone, LakeOfTheMoone_Pedestal
- **AlolaAltarNight**: MirroredAltar
- **AlolaBattletree**: BattleTree_Hall, BattleTree_Hall_Deck
- **AlolaBeachfront**: HauoliCity_Beachfront
- **AlolaBoats**: SeafolkVillage_HuntailBoat, SeafolkVillage_SteelixBoat, SeafolkVillage_WhiscashBoat
- **AlolaBoatyard**: SeafolkVillage_BoatBuildersWorkshop
- **AlolaBreaker**: PoniBreakerCoast, PoniWilds
- **AlolaCanyon**: VastPoniCanyon, VastPoniCanyon_Shelves, VastPoniCanyon_TrialBowl, VastPoniCanyon_TrialCorridor, VastPoniCanyon_UnderTheTree
- **AlolaCanyonPoni**: AncientPoniPath
- **AlolaCape**: Route13
- **AlolaCastleCourt**: RocketsCastle_Court
- **AlolaCave**: LushJungle_Cave, VerdantCavern, VerdantCavern_TotemsDen
- **AlolaCaveDeep**: ResolutionCave, ResolutionCave_B1F, ResolutionCave_Den
- **AlolaCaveGold**: VastPoniCanyon_2F, VastPoniCanyon_2FDeep, VastPoniCanyon_3F, VastPoniCanyon_FirstCave, VastPoniCanyon_Lake
- **AlolaCaveRain**: ExeggutorIsland_RainCave
- **AlolaCaveRib**: PlainsGrotto, TenCaratHill, TenCaratHill_UnderseaCave
- **AlolaCaveSand**: SandyCave
- **AlolaCaveSea**: SeawardCave
- **AlolaCenter**: HauoliCity_ShoppingDistrict_PokemonCenter, HeaheaCity_PokemonCenter, KonikoniCity_PokemonCenter, MalieCity_PokemonCenter, MountHokulani_Top_PokemonCenter, MountLanakila_Plaza_PokemonCenter, PaniolaTown_PokemonCenter, Route16_PokemonCenter, Route1_PokemonCenter, Route2_PokemonCenter, Route5_PokemonCenter, Route8_West_PokemonCenter, RoyalAvenue_PokemonCenter, SeafolkVillage_PokemonCenter, TapuVillage_PokemonCenter
- **AlolaCoastRoad**: Route8, Route8_West
- **AlolaCrag**: HokulaniObservatory_Yard, MountHokulani, MountHokulani_Top, Route10
- **AlolaCragMelemele**: TenCaratHill_FarthestHollow, TenCaratHill_WestLedge
- **AlolaDeadmart**: ThriftyMegamart, ThriftyMegamart_BackRoom
- **AlolaDesert**: HainaDesert, HainaDesert_EastHollow, HainaDesert_Fourth, HainaDesert_Second, HainaDesert_SouthHollow, HainaDesert_Third, HainaDesert_WestHollow
- **AlolaDimensionLab**: HeaheaCity_East_DimensionalResearchLab, HeaheaCity_East_DimensionalResearchLab_3F
- **AlolaEasternRooms**: MalieCity_CommunityCenter, MalieCity_CommunityCenter_BackRoom, MalieCity_Library, MalieCity_Library_2F
- **AlolaFalls**: BrookletHill, BrookletHill_LowPond, BrookletHill_MiddlePond, BrookletHill_TotemsDen
- **AlolaFourhalls**: PokemonLeague_Hub_FlyingChamber, PokemonLeague_Hub_GhostChamber, PokemonLeague_Hub_RockChamber, PokemonLeague_Hub_SteelChamber
- **AlolaGarden**: MalieGarden, Route11
- **AlolaGlassPark**: AetherParadise_ConservationArea
- **AlolaHarbourHall**: HauoliMarina_FerryTerminal, HeaheaCity_FerryTerminal, MalieCity_Pier_FerryTerminal
- **AlolaHauoli**: HauoliCity_ShoppingDistrict
- **AlolaHeadland**: AetherHouse, Route15, Route16
- **AlolaHeahea**: HeaheaCity
- **AlolaHeaheaEast**: HeaheaCity_East, HeaheaCity_HotelGrounds
- **AlolaHomes**: BerryFields, HauoliOutskirts, Route1, Route2
- **AlolaIceCave**: MountLanakila_Cave, MountLanakila_WestCave
- **AlolaIsle**: IkiTown, MahaloTrail, PlankBridge, Route3, Route3_Slope
- **AlolaJungle**: LushJungle_East, LushJungle_North, LushJungle_South, LushJungle_West
- **AlolaJunglePoni**: ExeggutorIsland, ExeggutorIsland_Top, PoniGrove
- **AlolaKantoGym**: MalieCity_KantonianGym
- **AlolaKonikoni**: KonikoniCity
- **AlolaLaboratory**: HauoliOutskirts_KukuisLab, HauoliOutskirts_KukuisLab_Basement, HauoliOutskirts_KukuisLab_Loft
- **AlolaLava**: Route7
- **AlolaLavaAkalaAsh**: MountLanakila_Crater, WelaVolcanoPark, WelaVolcanoPark_Cave, WelaVolcanoPark_TotemsDen, WelaVolcanoPark_UpperSlope
- **AlolaMalie**: MalieCity
- **AlolaMall**: HauoliCity_ShoppingDistrict_Mall, KonikoniCity_MachineShop, KonikoniCity_OliviasShop
- **AlolaMansion**: AetherParadise_Mansion, AetherParadise_Mansion_LusaminesRoom, AetherParadise_Mansion_PreservationRoom, RocketsCastle_LusaminesRoom
- **AlolaMarina**: HauoliMarina
- **AlolaMarinaAkala**: KonikoniCity_LighthousePoint
- **AlolaMarinaUlaula**: MalieCity_Pier
- **AlolaMeadow**: MelemeleMeadow
- **AlolaMeadowAkala**: AkalaOutskirts, PikachuValley, Route4, Route5, Route5_North
- **AlolaMeadowPoni**: PoniMeadow
- **AlolaMeadowUlaula**: UlaulaMeadow
- **AlolaMegalo**: UltraMegalopolis
- **AlolaMegaloHall**: MegaloTower
- **AlolaMegamart**: RoyalAvenue_ThriftyMegamart
- **AlolaMemorial**: HauoliCemetery
- **AlolaMemorialAkala**: MemorialHill
- **AlolaMotel**: HanoGrandResort_Lobby, HeaheaCity_HotelGrounds_TideSongHotel, Route13_MotelRoom1, Route13_MotelRoom2, Route13_MotelRoom3, Route13_MotelRoom4, Route2_MotelRoom1, Route2_MotelRoom2, Route2_MotelRoom3, Route2_MotelRoom4, Route8_West_MotelRoom1, Route8_West_MotelRoom2, Route8_West_MotelRoom3, Route8_West_MotelRoom4
- **AlolaOuterCape**: OuterCape
- **AlolaPaniolaInside**: PaniolaRanch_Nursery, PaniolaTown_Tavern
- **AlolaParlours**: HauoliCity_ShoppingDistrict_ApparelShop, HauoliCity_ShoppingDistrict_Salon, HeaheaCity_ApparelShop, HeaheaCity_Salon, KonikoniCity_Restaurant, KonikoniCity_Salon, MalieCity_ApparelShop, MalieCity_Salon
- **AlolaPeak**: MountLanakila_HighMountainside, MountLanakila_MidPoint, MountLanakila_Mountainside, MountLanakila_OuterLedge, MountLanakila_Plaza
- **AlolaPo**: PoTown, ShadyHouse_2F_Balcony
- **AlolaPoni**: BattleTree, PoniCoast, PoniGauntlet, PoniPlains
- **AlolaRain**: Route17
- **AlolaRanch**: PaniolaRanch, PaniolaTown, PaniolaTown_EastYard, Route6
- **AlolaRecycling**: OuterCape_RecyclingPlant
- **AlolaResort**: HanoGrandResort
- **AlolaRocketcastle**: RocketsCastle_LeftWing, RocketsCastle_PreservationRoom, RocketsCastle_RightWing, RocketsCastle_UpperLeftWing, RocketsCastle_UpperRightWing
- **AlolaRockethalls**: RocketsCastle_MainHall, RocketsCastle_UpperHall
- **AlolaRocketrooms**: RocketsCastle_LeftWing_ArchiesRoom, RocketsCastle_LusaminesRoom_MirrorRoom, RocketsCastle_RightWing_MaxiesRoom, RocketsCastle_UpperLeftWing_CyrussRoom, RocketsCastle_UpperRightWing_LysandresRoom
- **AlolaRooms**: BerryFields_Farmhouse, HauoliOutskirts_Lodgings, HauoliOutskirts_Lodgings_Bedroom, IkiTown_EastHouse, IkiTown_HalasHouse, IkiTown_LetterHouse, IkiTown_NorthHouse, PaniolaTown_KiawesFarmhouse, PaniolaTown_KiawesFarmhouse_2F, PikachuValley_Camper, RoyalAvenue_FanClub
- **AlolaRoomsSea**: AncientPoniPath_HapusHouse, HauoliOutskirts_Lodgings_Garage, KonikoniCity_LanasHouse, KonikoniCity_LighthousePoint_Lighthouse, KonikoniCity_Restaurant_2F, TapuVillage_EastHouse, TapuVillage_WestHouse
- **AlolaRoomsWhite**: HauoliCity_ShoppingDistrict_IlimasHouse, KonikoniCity_OliviasShop_2F, Route2_GolfHouse
- **AlolaRoyal**: RoyalAvenue
- **AlolaRoyaldome**: RoyalAvenue_BattleRoyalDome, RoyalAvenue_BattleRoyalDome_Ring
- **AlolaRuin**: LakeOfTheMoone_Temple, LakeOfTheMoone_Temple_UpperRoom, RuinsOfAbundance, RuinsOfAbundance_Altar, RuinsOfAbundance_Inner, RuinsOfConflict, RuinsOfConflict_Altar, RuinsOfConflict_Inner, RuinsOfHope, RuinsOfHope_Altar, RuinsOfHope_Inner, RuinsOfLife_Altar, RuinsOfLife_Inner
- **AlolaRust**: BlushMountain, Route12
- **AlolaSchool**: TrainersSchool_1F, TrainersSchool_1F_Classroom, TrainersSchool_1F_NursesRoom, TrainersSchool_2F, TrainersSchool_2F_EastClassroom, TrainersSchool_2F_StaffOffice, TrainersSchool_2F_WestClassroom
- **AlolaSeafolk**: SeafolkVillage, SeafolkVillage_SteelixBoat_RearDeck
- **AlolaShadycenter**: PoTown_PokemonCenter
- **AlolaShadyhouse**: PoTown_WreckedHouse, ShadyHouse, ShadyHouse_2F
- **AlolaShadyrooms**: ShadyHouse_2F_Balcony_GuzmasRoom, ShadyHouse_2F_Bedroom, ShadyHouse_2F_MonitorRoom, ShadyHouse_2F_SouthWestRoom, ShadyHouse_Bedroom, ShadyHouse_Kitchen, ShadyHouse_NorthWestRoom
- **AlolaShop**: BigWaveBeach_SurfShop, BigWaveBeach_TutorsHut, HauoliCity_ShoppingDistrict_MalasadaShop, HeaheaBeach_SurfShop, HeaheaBeach_TutorsHut, MalieCity_MalasadaShop, PoniBeach_SurfHut, RoyalAvenue_MalasadaShop, UlaulaBeach_SurfShop, UlaulaBeach_TutorsHut
- **AlolaShore**: BigWaveBeach, KalaeBay, MelemeleSea_South
- **AlolaShoreAkala**: HanoBeach, HeaheaBeach, Route9
- **AlolaShrine**: RuinsOfLife
- **AlolaSkythrone**: PokemonLeague_Hub_ThroneRoom
- **AlolaSlope**: MountLanakila
- **AlolaStardome**: HokulaniObservatory_Corridor_Dome
- **AlolaStargaze**: HokulaniObservatory, HokulaniObservatory_Corridor, HokulaniObservatory_Corridor_MachineRoom
- **AlolaStrand**: SecludedShore, UlaulaBeach
- **AlolaStrandMelemele**: MelemeleSea, MelemeleSea_East
- **AlolaStrandPoni**: PoniBeach
- **AlolaSummit**: PokemonLeague, PokemonLeague_Hub
- **AlolaTeaRooms**: MalieGarden_TeaHouse, MalieGarden_Tower
- **AlolaTownRooms**: HauoliCity_ShoppingDistrict_PhotoClub, HauoliCity_ShoppingDistrict_PoliceStation, HauoliCity_ShoppingDistrict_TouristBureau, HeaheaCity_East_OfficeBlock, HeaheaCity_East_OfficeBlock_3F, HeaheaCity_TouristBureau, KonikoniCity_PhotoClub, Route9_PoliceStation
- **AlolaTunnel**: DiglettsTunnel, DiglettsTunnel_LowerLoop, DividingPeakTunnel
- **AlolaTurbines**: BlushMountain_PowerStation
- **AlolaUltraCrater**: UltraCrater, UltraSpace_CliffWilds
- **AlolaUltraDeep**: UltraDeepSea, UltraSpace_CaveWilds, UltraSpace_WaterWilds
- **AlolaUltraDesert**: UltraDesert
- **AlolaUltraForest**: UltraForest, UltraSpace_ForestWilds
- **AlolaUltraJungle**: UltraJungle
- **AlolaUltraPlant**: UltraPlant
- **AlolaUltraRuin**: UltraRuin
- **AlolaWaste**: Route14, TapuVillage
- **AlolaYard**: TrainersSchool
- **KalosCafe**: HauoliCity_ShoppingDistrict_Mall_BattleBuffet, MalieCity_SushiHighRoller
- **KalosHotel**: HeaheaCity_HotelGrounds_TideSongHotel_2F, HeaheaCity_HotelGrounds_TideSongHotel_3F
- **KalosLaboratory**: Route8_FossilRestorationCenter
- **KalosLeague**: PokemonLeague_Hub_ThroneRoom_HallOfFame
- **KalosOffice**: HauoliCity_ShoppingDistrict_CityHall, HeaheaCity_East_OfficeBlock_2F, Route17_PoliceBox

## What is still missing in the sets

- **AlolaIsle**: stone lamps for the trail, yellow flowers in the tall grass, a plank bridge over the gap of Route 3 (the rope bridge will do). Maps: IkiTown, MahaloTrail, PlankBridge, Route3, Route3_Slope
- **AlolaHomes**: the golf villa of Route 2, a cart with one wheel for the Berry Fields, the striped trial barrier (AlolaYard has one; as a sprite it can go), rocks to smash (a sprite). Maps: HauoliOutskirts, Route1, Route2, BerryFields
- **AlolaShore**: great standing waves for Big Wave Beach (v is one low breaker), an islet of one palm, a cave door in the water; it is full. Maps: KalaeBay, BigWaveBeach, MelemeleSea_South
- **AlolaMarina**: the S.S. ANNE, far larger than the ferry; the boats of KUKUI and GLADION (the fishing boat will do); a bench. Maps: HauoliMarina
- **AlolaHauoli**: red gates before the tall grass (AlolaYard has one), the pool beside ILIMA's villa (AlolaHeahea has one). Maps: HauoliCity_ShoppingDistrict
- **AlolaYard**: the clay-yellow court (the battle court serves). Maps: TrainersSchool
- **AlolaMemorial**: old stone stairs up the hill. Maps: HauoliCemetery
- **AlolaMeadow**: boardwalks on two heights (they are in AlolaMeadowUlaula). Maps: MelemeleMeadow
- **AlolaRanch**: a gate of the yard one cannot climb. Maps: PaniolaTown, PaniolaTown_EastYard, PaniolaRanch, Route6
- **AlolaHeahea**: the hotel, the office block and the second kind of tower: they are in AlolaHeaheaEast. Maps: HeaheaCity
- **AlolaHeaheaEast**: the porter's gate (a pair of posts and a man serve), the ferry (it is in AlolaHeahea). Maps: HeaheaCity_East, HeaheaCity_HotelGrounds
- **AlolaResort**: the porter's gate, FABA's boat (the canoe or the fishing boat of AlolaMarina), a chain of pools on two heights. Maps: HanoGrandResort
- **AlolaKonikoni**: stairs up to the lighthouse. Maps: KonikoniCity
- **AlolaCrag**: long yellow grass for the hollow of Ten Carat Hill, the back of the observatory; it is full. Maps: Route10, MountHokulani, MountHokulani_Top, HokulaniObservatory_Yard
- **AlolaLava**: the islet with a pool inside for Route 7. Maps: Route7
- **AlolaJungle**: EXEGGUTOR palms with a bent neck, the flute stand, broken stone steps, the net of light. Maps: LushJungle_South, LushJungle_North, LushJungle_West, LushJungle_East
- **AlolaRust**: wrecked cars beside the red truck, a ring of rubble. Maps: Route12, BlushMountain
- **AlolaMalie**: fronts of their own for the gym and the community center (they share the hall), palms, a pier; it is full. Maps: MalieCity
- **AlolaGarden**: palms (the bamboo, the pines and the plum tree serve), the white rail of the road. Maps: MalieGarden, Route11
- **AlolaCape**: a raft (a sprite), TAUROS rocks (sprites; road cones are in AlolaCoastRoad), a berry tree (Hoenn's); the swing is in AlolaHeadland. Maps: Route13
- **AlolaWaste**: the lift cage with its crane (a cave mouth serves), trolleys. Maps: TapuVillage, Route14
- **AlolaDesert**: sand that drifts by itself (the drifts are drawn still); it is full. Maps: HainaDesert, HainaDesert_Second, HainaDesert_Third, HainaDesert_Fourth, HainaDesert_WestHollow, HainaDesert_SouthHollow, HainaDesert_EastHollow
- **AlolaPoni**: the front of the guardian's hall (it is in AlolaBreaker), low walls, a gate and a wooden board (they are in AlolaCanyon), dust that moves by itself (the clouds are drawn still); it is full. Maps: PoniPlains, PoniCoast, PoniGauntlet, BattleTree
- **AlolaCanyon**: prayer stones (the stone lanterns serve), the old gate; it is full. Maps: VastPoniCanyon, VastPoniCanyon_Shelves, VastPoniCanyon_UnderTheTree, VastPoniCanyon_TrialCorridor, VastPoniCanyon_TrialBowl
- **AlolaShrine**: violet rock for Poni (its C is grey). Maps: RuinsOfLife
- **AlolaRain**: a berry tree (Hoenn's), a find's lamp that still burns (its lamps are broken). Maps: Route17
- **AlolaStrand**: an islet of one palm, a cave door in the water. Maps: SecludedShore, UlaulaBeach
- **AlolaSeafolk**: woods; it is full. Maps: SeafolkVillage, SeafolkVillage_SteelixBoat_RearDeck

## Batch 1a (24 maps)

### Hau'oli Outskirts
The notes count: 13 items, 3 trainers.
- **AlolaHauoliOutskirts** town 44x34, AlolaHomes: a big patched beach house on stilts, a surfboard nailed to it, alone on yellow sand
  - holds: the road N to Route 1; a path S to the beach, where a CORSOLA waits; a truck by the garage, something behind it; a beach palm with a find under it; a hidden find S of the laboratory
  - up: AlolaRoute1, 11-14 on sand path, offset -14
  - down: AlolaMelemeleSea_South, 12-21 on sea, offset 0
  - doors: `lodgings-door` to AlolaHauoliOutskirts_Lodgings `mat`; `kukuis-lab-door` to AlolaHauoliOutskirts_KukuisLab `mat`
- **AlolaHauoliOutskirts_Lodgings** house 13x10, AlolaRooms: boxes nobody has unpacked, and a MEOWTH asleep on one
  - doors: `mat` to AlolaHauoliOutskirts `lodgings-door`; `bedroom-door` to AlolaHauoliOutskirts_Lodgings_Bedroom `mat`; `garage-door` to AlolaHauoliOutskirts_Lodgings_Garage `mat`
- **AlolaHauoliOutskirts_Lodgings_Bedroom** house 9x8, AlolaRooms: your bed under the window, a globe turned to KANTO
  - doors: `mat` to AlolaHauoliOutskirts_Lodgings `bedroom-door`
- **AlolaHauoliOutskirts_Lodgings_Garage** house 11x8, AlolaRoomsSea: a surfboard on the beams and half a car
  - doors: `mat` to AlolaHauoliOutskirts_Lodgings `garage-door`
- **AlolaHauoliOutskirts_KukuisLab** hall 17x13, AlolaLaboratory: a hole in the roof mended with a net, and a ladder up through it
  - doors: `mat` to AlolaHauoliOutskirts `kukuis-lab-door`; `loft-door` to AlolaHauoliOutskirts_KukuisLab_Loft `mat`; `basement-door` to AlolaHauoliOutskirts_KukuisLab_Basement `mat`
- **AlolaHauoliOutskirts_KukuisLab_Loft** house 11x8, AlolaLaboratory: a sofa made into a bed between towers of books
  - doors: `mat` to AlolaHauoliOutskirts_KukuisLab `loft-door`
- **AlolaHauoliOutskirts_KukuisLab_Basement** hall 15x12, AlolaLaboratory: fish tanks that light the room, five household machines in a row
  - doors: `mat` to AlolaHauoliOutskirts_KukuisLab `basement-door`

### Route 1
The notes count: 9 items, 5 trainers.
- **AlolaRoute1** route 62x46, AlolaHomes: a green slope with a looping path, and the whole bay below it
  - holds: the long E trail with a find at its end; a ball by a palm; a find on a ledge; a find NW of the crossroads; one left of IKI TOWN's stairs; a pocket S of IKI TOWN (T): one ball W, one at its E end past one-way ledges; the rocks before Ten Carat Hill in the S (T); the CENTER just E of the school's gate
  - left: AlolaTrainersSchool, 34-37 on sand path, offset 6
  - down: AlolaHauoliOutskirts, 25-28 on sand path, offset 14
  - up: AlolaIkiTown, 38-41 on sand path, offset 20 (IKI TOWN lies NE of the road: Route 3 comes down W of it, and on one flat grid it cannot cross the Mahalo Trail)
  - up: AlolaRoute3_Slope, 7-9 on sand path, offset -4 (the slope meets Route 1 in its NW, W of IKI TOWN, for the same reason)
  - doors: `pokemon-center-door` to AlolaRoute1_PokemonCenter `mat`; `ten-carat-hill-door` to AlolaTenCaratHill `mouth`
- **AlolaRoute1_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoute1 `pokemon-center-door`

### Trainers' School
The notes count: 14 items, 10 trainers.
- **AlolaTrainersSchool** town 38x40, AlolaYard: a yellow clay court before a long dark roof
  - holds: the gate N of the road; the clay court in the middle; a red gate W to a pen of tall grass with two finds; an incinerator in the NE corner; a bicycle rack SE with a ball; a find by the front door and one SW of the court
  - left: AlolaHauoliCity_Beachfront, 28-31 on sand path, offset 6
  - right: AlolaRoute1, 28-31 on sand path, offset -6
  - doors: `1f-door` to AlolaTrainersSchool_1F `mat`
- **AlolaTrainersSchool_1F** hall 24x14, AlolaSchool: shoe lockers, one of them full of BERRIES
  - doors: `mat` to AlolaTrainersSchool `1f-door`; `nurses-room-door` to AlolaTrainersSchool_1F_NursesRoom `mat`; `classroom-door` to AlolaTrainersSchool_1F_Classroom `mat`; `stairs` to AlolaTrainersSchool_2F `stairs`
- **AlolaTrainersSchool_1F_NursesRoom** house 11x8, AlolaSchool: two white beds and a skeleton with a hat
  - doors: `mat` to AlolaTrainersSchool_1F `nurses-room-door`
- **AlolaTrainersSchool_1F_Classroom** house 13x10, AlolaSchool: a chalk drawing of a type table, with one mistake
  - doors: `mat` to AlolaTrainersSchool_1F `classroom-door`
- **AlolaTrainersSchool_2F** hall 24x12, AlolaSchool: a corridor of windows over the court
  - doors: `stairs` to AlolaTrainersSchool_1F `stairs`; `west-classroom-door` to AlolaTrainersSchool_2F_WestClassroom `mat`; `east-classroom-door` to AlolaTrainersSchool_2F_EastClassroom `mat`; `staff-office-door` to AlolaTrainersSchool_2F_StaffOffice `mat`
- **AlolaTrainersSchool_2F_WestClassroom** house 13x10, AlolaSchool: desks pushed aside for a fight
  - doors: `mat` to AlolaTrainersSchool_2F `west-classroom-door`
- **AlolaTrainersSchool_2F_EastClassroom** house 13x10, AlolaSchool: paper garlands on every chair
  - doors: `mat` to AlolaTrainersSchool_2F `east-classroom-door`
- **AlolaTrainersSchool_2F_StaffOffice** house 13x9, AlolaSchool: EMILY's desk behind a wall of exercise books
  - doors: `mat` to AlolaTrainersSchool_2F `staff-office-door`

### Iki Town
The notes count: 8 items, 3 trainers.
- **AlolaIkiTown** town 40x32, AlolaIsle: a square wooden stage with the guardian's yellow face, torches round it
  - holds: the stage in the middle, a ring of houses round it; HALA's house, the largest; the letter house SW; the N path past the stage to the trail; stairs in the S
  - down: AlolaRoute1, 18-21 on sand path, offset -20 (IKI TOWN lies NE of the road: Route 3 comes down W of it, and on one flat grid it cannot cross the Mahalo Trail)
  - up: AlolaMahaloTrail, 17-19 on sand path, offset 4
  - doors: `halas-house-door` to AlolaIkiTown_HalasHouse `mat`; `letter-house-door` to AlolaIkiTown_LetterHouse `mat`; `east-house-door` to AlolaIkiTown_EastHouse `mat`; `north-house-door` to AlolaIkiTown_NorthHouse `mat`
  - spots: `fly-landing`, `stage`
- **AlolaIkiTown_HalasHouse** house 15x11, AlolaRooms: a wrestling ring of rope in the middle of the living room
  - doors: `mat` to AlolaIkiTown `halas-house-door`
- **AlolaIkiTown_LetterHouse** house 11x9, AlolaRooms, shares `LAYOUT_ALOLA_ROOM_TIMBER_HOUSE`: an empty picture frame by the door
  - doors: `mat` to AlolaIkiTown `letter-house-door`
- **AlolaIkiTown_EastHouse** [ours] house 11x9, AlolaRooms, shares `LAYOUT_ALOLA_ROOM_TIMBER_HOUSE`: a floor of dark boards on posts, a hammock and a rack of fishing rods
  - ours: the notes say "other homes"; how many, and what is in them, is ours
  - doors: `mat` to AlolaIkiTown `east-house-door`
- **AlolaIkiTown_NorthHouse** [ours] house 9x8, AlolaRooms: garlands drying on a string
  - ours: the notes say "other homes"; how many, and what is in them, is ours
  - doors: `mat` to AlolaIkiTown `north-house-door`

### Mahalo Trail and Plank Bridge
The notes count: Plank Bridge 2 items, 0 trainers.
- **AlolaMahaloTrail** wild place 30x34, AlolaIsle: a dark wood where every bend has a stone lamp
  - holds: a path that winds N and NE; a stone lamp at each bend; grass off the path
  - down: AlolaIkiTown, 13-15 on sand path, offset -4
  - right: AlolaPlankBridge, 9-11 on sand path, offset 2
- **AlolaPlankBridge** wild place 34x16, AlolaIsle: one long bridge of planks and rope over nothing
  - holds: the gorge with a waterfall under the bridge; a find far right, past the bridge; the door of the ruins at the far end
  - left: AlolaMahaloTrail, 7-9 on sand path, offset -2
  - doors: `ruins-door` to AlolaRuinsOfConflict `mat`

## Batch 1b (15 maps)

### Hau'oli City
The notes count: 30 items, 19 trainers.
- **AlolaHauoliCity_ShoppingDistrict** city 60x42, AlolaHauoli: pastel shops under palms, and a park of tall grass behind red gates
  - holds: a fenced park of grass behind red gates: a ball opposite the CENTER, one by City Hall, a pen with a disc in its SE; the empty lot where MACHAMP build; the police station with a patrol car; ILIMA's house with a pool on its W side; the mall; hidden finds by the salon, City Hall and the way to Route 2; the TAUROS' neck in the N; a photo spot
  - right: AlolaHauoliCity_Beachfront, 22-26 on a road of asphalt with a pale kerb, offset 4
  - down: AlolaHauoliMarina, 24-27 on pavement of pale slabs, offset 10
  - up: AlolaRoute2, 34-36 on sand path, offset 14
  - doors: `pokemon-center-door` to AlolaHauoliCity_ShoppingDistrict_PokemonCenter `mat`; `tourist-bureau-door` to AlolaHauoliCity_ShoppingDistrict_TouristBureau `mat`; `apparel-shop-door` to AlolaHauoliCity_ShoppingDistrict_ApparelShop `mat`; `salon-door` to AlolaHauoliCity_ShoppingDistrict_Salon `mat`; `malasada-shop-door` to AlolaHauoliCity_ShoppingDistrict_MalasadaShop `mat`; `mall-door` to AlolaHauoliCity_ShoppingDistrict_Mall `mat`; `city-hall-door` to AlolaHauoliCity_ShoppingDistrict_CityHall `mat`; `ilimas-house-door` to AlolaHauoliCity_ShoppingDistrict_IlimasHouse `mat`; `police-station-door` to AlolaHauoliCity_ShoppingDistrict_PoliceStation `mat`; `photo-club-door` to AlolaHauoliCity_ShoppingDistrict_PhotoClub `mat`
  - choke ilimatest: `choke-ilimatest`, 3 wide, at the way up to AlolaRoute2
  - spots: `fly-landing`
- **AlolaHauoliCity_Beachfront** city 48x36, AlolaBeachfront: a promenade with parasols and two ramps down into the sand
  - holds: two stepped ramps with a palm between them; a ball under the first steps; a find at the top of the beach and one on the shore; tall buildings along the N; a photo spot
  - left: AlolaHauoliCity_ShoppingDistrict, 18-22 on a road of asphalt with a pale kerb, offset -4
  - right: AlolaTrainersSchool, 22-25 on sand path, offset -6
  - down: AlolaMelemeleSea, 35-44 on sea, offset 32
- **AlolaHauoliMarina** city 38x28, AlolaMarina: the S.S. ANNE white at the pier, taller than the ferry hall
  - holds: a concrete pier with the blue and white ferry hall; the S.S. ANNE at her own berth; a lower dock E with a find; a vending machine; KUKUI's boat
  - up: AlolaHauoliCity_ShoppingDistrict, 14-17 on pale slabs of a quay or a sea front, offset -10
  - down: AlolaBigWaveBeach, 4-8 on sand path, offset -4
  - doors: `ferry-terminal-door` to AlolaHauoliMarina_FerryTerminal `mat`
  - choke hala: `choke-hala`, 2 wide, at a link: ferry
  - spots: `ferry`, `fly-landing`, `ss-anne`
- **AlolaHauoliMarina_FerryTerminal** hall 15x10, AlolaHarbourHall, shares `LAYOUT_ALOLA_ROOM_FERRY_HALL`: the ticket desk under a painted map of the islands
  - doors: `mat` to AlolaHauoliMarina `ferry-terminal-door`
  - choke aether1: `ticket-desk`, no tile, at the list of the ticket desk
  - choke lusamine: `ticket-desk`, no tile, at the list of the ticket desk
  - spots: `ticket-desk`
- **AlolaHauoliCity_ShoppingDistrict_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `pokemon-center-door`
- **AlolaHauoliCity_ShoppingDistrict_TouristBureau** house 13x9, AlolaTownRooms, shares `LAYOUT_ALOLA_ROOM_BUREAU`: posters of all four islands and a wheel of numbers
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `tourist-bureau-door`
- **AlolaHauoliCity_ShoppingDistrict_ApparelShop** mart 11x9, AlolaParlours, shares `LAYOUT_ALOLA_ROOM_APPAREL`: flowered shirts on the rails, mirrors behind them
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `apparel-shop-door`
- **AlolaHauoliCity_ShoppingDistrict_Salon** mart 11x9, AlolaParlours: a row of dryers and one very green PIKIPEK
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `salon-door`
- **AlolaHauoliCity_ShoppingDistrict_MalasadaShop** mart 12x9, AlolaShop, shares `LAYOUT_ALOLA_ROOM_MALASADA`: a glass counter of round sugared cakes and tables for two
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `malasada-shop-door`
- **AlolaHauoliCity_ShoppingDistrict_Mall** mart 30x20, AlolaMall: a fountain between the shops, a stage for the RIDE show behind it
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `mall-door`; `battle-buffet-door` to AlolaHauoliCity_ShoppingDistrict_Mall_BattleBuffet `mat`
- **AlolaHauoliCity_ShoppingDistrict_Mall_BattleBuffet** hall 20x14, KalosCafe: one table as long as the room, and nobody sharing
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict_Mall `battle-buffet-door`
- **AlolaHauoliCity_ShoppingDistrict_CityHall** hall 17x12, KalosOffice: a DELIBIRD behind the wedding desk
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `city-hall-door`
- **AlolaHauoliCity_ShoppingDistrict_IlimasHouse** house 17x12, AlolaRoomsWhite: everything white, a piano, a door to the pool
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `ilimas-house-door`
- **AlolaHauoliCity_ShoppingDistrict_PoliceStation** house 13x9, AlolaTownRooms, shares `LAYOUT_ALOLA_ROOM_POLICE`: a desk, a wall of notices and two empty cells
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `police-station-door`
- **AlolaHauoliCity_ShoppingDistrict_PhotoClub** house 13x9, AlolaTownRooms: a painted beach on a roller, two lamps before it
  - doors: `mat` to AlolaHauoliCity_ShoppingDistrict `photo-club-door`

## Batch 2 (17 maps)

### Route 2
The notes count: 16 items, 6 trainers.
- **AlolaRoute2** route 44x70, AlolaHomes: a road that climbs in steps, the sea always on its left
  - holds: a ramp in the S; the turning to the Cemetery, a ball on the ledges there; the motel W with a truck behind it and two finds; the golf house opposite; a pocket S of the motel (T); the turning to the Berry Fields half-way; the CENTER near the top, a berry tree NE of it; a ball on the N ledge; the cave door W or NW, opposite the CENTER; the barrier E to Route 3; a palm NE with a find; room for a MEOWTH to run
  - down: AlolaHauoliCity_ShoppingDistrict, 20-22 on sand path, offset -14
  - right: AlolaHauoliCemetery, 56-58 on sand path, offset 46
  - right: AlolaBerryFields, 33-35 on sand path, offset 24
  - right: AlolaRoute3, 10-12 on sand path, offset -8
  - doors: `pokemon-center-door` to AlolaRoute2_PokemonCenter `mat`; `motel-room1-door` to AlolaRoute2_MotelRoom1 `mat`; `motel-room2-door` to AlolaRoute2_MotelRoom2 `mat`; `motel-room3-door` to AlolaRoute2_MotelRoom3 `mat`; `motel-room4-door` to AlolaRoute2_MotelRoom4 `mat`; `golf-house-door` to AlolaRoute2_GolfHouse `mat`; `verdant-cavern-door` to AlolaVerdantCavern `east-mouth`
  - choke ilima: `choke-ilima`, 3 wide, at the way right to AlolaRoute3
  - spots: `fly-landing`
- **AlolaRoute2_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoute2 `pokemon-center-door`
- **AlolaRoute2_MotelRoom1** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute2 `motel-room1-door`
- **AlolaRoute2_MotelRoom2** house 9x8, AlolaMotel: a guest who sells NEST BALLS from his suitcase
  - doors: `mat` to AlolaRoute2 `motel-room2-door`
- **AlolaRoute2_MotelRoom3** house 9x8, AlolaMotel: a table with two cups and a map of the islands
  - doors: `mat` to AlolaRoute2 `motel-room3-door`
- **AlolaRoute2_MotelRoom4** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute2 `motel-room4-door`
- **AlolaRoute2_GolfHouse** house 11x8, AlolaRoomsWhite: golf cups on every shelf, and a photograph turned to the wall
  - doors: `mat` to AlolaRoute2 `golf-house-door`

### Hau'oli Cemetery
The notes count: 10 items, 5 trainers.
- **AlolaHauoliCemetery** wild place 42x24, AlolaMemorial: white stones in rows on a green terrace, each with a garland
  - holds: rows of graves on terraces; one lamp in the middle, a hidden find by it; graves with a find in the SW, NW and NE; an E path with a disc at its end; room for a fight; a photo spot
  - left: AlolaRoute2, 10-12 on sand path, offset -46

### Berry Fields
The notes count: 8 items, 1 trainers.
- **AlolaBerryFields** wild place 36x22, AlolaHomes: six square beds of berries and a cart with one wheel
  - holds: the house with a find behind it; a find in the SW corner; a bucket and pots to look into; six beds; the cart; the great berry tree
  - left: AlolaRoute2, 9-11 on sand path, offset -24
  - doors: `farmhouse-door` to AlolaBerryFields_Farmhouse `mat`
- **AlolaBerryFields_Farmhouse** house 11x9, AlolaRooms, shares `LAYOUT_ALOLA_ROOM_TIMBER_HOUSE`: baskets of berries up to the ceiling
  - doors: `mat` to AlolaBerryFields `farmhouse-door`

### Verdant Cavern
The notes count: Trial Site 6 items, 1 trainers; Totem's Den 3 items, 0 trainers.
- **AlolaVerdantCavern** cave 46x32, AlolaCave: three burrows round a hall with a hole in its roof and grass under it
  - colour: warm brown with ferns and green moss
  - holds: the mouth in the E, the den at the N end; a wooden bridge over the middle; a big rock; ramps and one-way ledges; three burrows; a disc on the SW ledge; a find NW; a pocket with a disc and one more find (T)
  - doors: `east-mouth` to AlolaRoute2 `verdant-cavern-door`; `totems-den-door` to AlolaVerdantCavern_TotemsDen `mat`
- **AlolaVerdantCavern_TotemsDen** cave 18x14, AlolaCave: a stone stand in one beam of sun
  - colour: warm brown with ferns and green moss
  - holds: the stand; room for the totem before it; a way out that opens with the stand
  - doors: `mat` to AlolaVerdantCavern `totems-den-door`
  - spots: `totem-stand`

### Route 3
The notes count: 13 items, 5 trainers.
- **AlolaRoute3** route 84x32, AlolaIsle: a cliff path with ledges, big shadows of birds going over it
  - holds: the barrier W; the turning to the meadow's cave door off the N stretch, where HAU stands; an alcove of birds with two finds; grass N; shadows of birds; a disc in the NE (T)
  - left: AlolaRoute2, 18-20 on sand path, offset 8
  - right: AlolaRoute3_Slope, 16-18 on sand path, offset 6
  - doors: `meadow-cave` to AlolaMelemeleMeadow `east-door`
- **AlolaRoute3_Slope** route 24x64, AlolaIsle: a bridge over a gap at the bend, then stairs down through yellow grass
  - holds: the high bridge over the ravine at the bend; a find S of the bridge; a berry tree in the S with a ball; stairs down, the barrier at their foot
  - left: AlolaRoute3, 10-12 on sand path, offset -6
  - down: AlolaRoute1, 11-13 on sand path, offset 4 (the slope meets Route 1 in its NW, W of IKI TOWN, for the same reason)
  - choke ilima: `choke-ilima-south`, 3 wide, at the way down to AlolaRoute1

### Melemele Meadow
The notes count: 7 items, 1 trainers.
- **AlolaMelemeleMeadow** wild place 40x32, AlolaMeadow: yellow flowers from wall to wall, and ORICORIO dancing in them
  - holds: yellow flowers from wall to wall; a W ledge, NEBBY at its end; a ball on the ledge; a find on the cliff far left; a ball SE; a photo spot SW; the hole in the SW
  - doors: `east-door` to AlolaRoute3 `meadow-cave`; `south-west-hole` to AlolaSeawardCave `north-hole`

### Seaward Cave
The notes count: 9 items, 2 trainers.
- **AlolaSeawardCave** cave 34x26, AlolaCaveSea: ledges going down beside a stream to a bright hole
  - colour: wet blue-grey
  - holds: the N hole; streams; a raised spot; a find on the N path (T); one over the water (L); light of the sea at the lower E mouth; one-way ledges down, and a way round them
  - doors: `north-hole` to AlolaMelemeleMeadow `south-west-hole`; `east-mouth` to AlolaKalaeBay `cave-mouth`

### Kala'e Bay
The notes count: 7 items, 0 trainers.
- **AlolaKalaeBay** coast 36x34, AlolaShore: a white cove nobody can see from the road
  - holds: the cave door; an islet with a find (L); a disc at the S end; a bottle on the sand; a photo spot E; grass for a BAGON
  - down: AlolaMelemeleSea_East, 4-17 on sea, offset 0 (the bay is open to the S, where its water goes round the E end of the island)
  - doors: `cave-mouth` to AlolaSeawardCave `east-mouth`

## Batch 3 (14 maps)

### Big Wave Beach
The notes count: 7 items, 1 trainers.
- **AlolaBigWaveBeach** coast 32x40, AlolaShore: a wave that stands up as high as a house behind two straw huts
  - holds: two huts and a rack of boards; a slope with tents in the NE: a trainer at the top, a find behind the tents; open water for the wave; the cave door; where MANTINE lands
  - up: AlolaHauoliMarina, 8-12 on sand path, offset 4
  - doors: `surf-shop-door` to AlolaBigWaveBeach_SurfShop `mat`; `tutors-hut-door` to AlolaBigWaveBeach_TutorsHut `mat`; `sandy-cave-door` to AlolaSandyCave `north-mouth`
  - spots: `mantine`
- **AlolaBigWaveBeach_SurfShop** mart 9x8, AlolaShop, shares `LAYOUT_ALOLA_ROOM_SURF_HUT`: boards along the wall and wet footprints on the floor
  - doors: `mat` to AlolaBigWaveBeach `surf-shop-door`
- **AlolaBigWaveBeach_TutorsHut** mart 9x8, AlolaShop: a hammock, and a teacher in it
  - doors: `mat` to AlolaBigWaveBeach `tutors-hut-door`

### Sandy Cave
The notes count: 3 items, 0 trainers.
- **AlolaSandyCave** cave 30x22, AlolaCaveSand: a floor of sand with the marks of the tide
  - colour: sand-tan, pale sand and blue pools
  - holds: pools with a first island and its find (L); a find N (M); one SE (S); sand from wall to wall
  - doors: `north-mouth` to AlolaBigWaveBeach `sandy-cave-door`

### Ten Carat Hill
The notes count: Cave 5 items, 0 trainers; Farthest Hollow 7 items, 0 trainers; Undersea Cave 1 items, 0 trainers.
- **AlolaTenCaratHill** cave 38x28, AlolaCaveRib: crystals glinting in grey ribs of rock
  - colour: grey ribs with crystals
  - holds: the mouth; the N door to the hollow; the W passage (M)
  - doors: `mouth` to AlolaRoute1 `ten-carat-hill-door`; `west-passage` to AlolaTenCaratHill_WestLedge `way-in`; `north-door` to AlolaTenCaratHill_FarthestHollow `south-door`
- **AlolaTenCaratHill_WestLedge** wild place 18x14, AlolaCragMelemele: a stand on a ledge, and the sea far below it
  - holds: the pedestal; two finds
  - doors: `way-in` to AlolaTenCaratHill `west-passage`
  - spots: `pedestal`
- **AlolaTenCaratHill_FarthestHollow** wild place 34x28, AlolaCragMelemele: a crater like a bowl of long grass, sun in the middle
  - holds: a bowl of long grass; finds in the middle, SW, NE and NW; a disc on the SE slope
  - doors: `south-door` to AlolaTenCaratHill `north-door`
- **AlolaTenCaratHill_UnderseaCave** cave 16x12, AlolaCaveRib: blue light from the water below
  - colour: grey ribs with crystals
  - holds: a disc; rocks in the water before the door (S)
  - doors: `mouth` to AlolaMelemeleSea `undersea-door`

### Melemele Sea
The notes count: East 3 items, 5 trainers; West 2 items, 2 trainers.
- **AlolaMelemeleSea** coast 68x42, AlolaStrandMelemele: turquoise shallows, and black rocks standing in a ring
  - holds: the ring of rocks round the undersea door (S); swimmers; the W beach with a find
  - up: AlolaHauoliCity_Beachfront, 3-12 on sea, offset -32
  - right: AlolaMelemeleSea_South, 34-39 on sea, offset 32
  - doors: `undersea-door` to AlolaTenCaratHill_UnderseaCave `mouth`
- **AlolaMelemeleSea_South** coast 74x26, AlolaShore: swimmers' ropes with red floats
  - holds: a disc behind the sea rocks S of the laboratory (S); swimmers; a man on the SE sand
  - up: AlolaHauoliOutskirts, 12-21 on sea, offset 0
  - left: AlolaMelemeleSea, 2-7 on sea, offset -32
  - up: AlolaMelemeleSea_East, 52-65 on sea, offset 48
- **AlolaMelemeleSea_East** coast 26x68, AlolaStrandMelemele: two islets, each with a single palm
  - holds: two islets, a find on one; rods' water
  - down: AlolaMelemeleSea_South, 4-17 on sea, offset -48
  - up: AlolaKalaeBay, 4-17 on sea, offset 0 (the bay is open to the S, where its water goes round the E end of the island)

### Ruins of Conflict
The notes count: Main Area 2 items, 0 trainers; Altar 1 items, 0 trainers.
- **AlolaRuinsOfConflict** cave 17x12, AlolaRuin: a yellow line in the floor that follows you in
  - holds: the yellow line in the floor from the mat to the inner door; the inner door N; grey carved stone with yellow trim
  - doors: `mat` to AlolaPlankBridge `ruins-door`; `inner-door` to AlolaRuinsOfConflict_Inner `mat`
- **AlolaRuinsOfConflict_Inner** cave 15x20, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_INNER`: three heavy stones on a floor of old carvings
  - doors: `mat` to AlolaRuinsOfConflict `inner-door`; `altar-door` to AlolaRuinsOfConflict_Altar `mat`
- **AlolaRuinsOfConflict_Altar** cave 15x12, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_ALTAR`: an altar under a crack of daylight
  - doors: `mat` to AlolaRuinsOfConflict_Inner `altar-door`

## Batch 4a (19 maps)

### Heahea City
The notes count: 26 items, 5 trainers.
- **AlolaHeaheaCity** city 56x34, AlolaHeahea: one long white waterfront, a palm in every planter
  - holds: the ferry hall and its gangway; the bureau, the clothes shop, the salon, the CENTER; the tunnel door S or by the water, OLIVIA in it; the sea along the whole S
  - right: AlolaHeaheaCity_East, 14-18 on a road of asphalt with a pale kerb, offset 0
  - up: AlolaHeaheaCity_HotelGrounds, 8-11 on pavement of pale slabs, offset 0
  - up: AlolaRoute4, 40-43 on sand path, offset 22
  - doors: `ferry-terminal-door` to AlolaHeaheaCity_FerryTerminal `mat`; `tourist-bureau-door` to AlolaHeaheaCity_TouristBureau `mat`; `apparel-shop-door` to AlolaHeaheaCity_ApparelShop `mat`; `salon-door` to AlolaHeaheaCity_Salon `mat`; `pokemon-center-door` to AlolaHeaheaCity_PokemonCenter `mat`; `digletts-tunnel-door` to AlolaDiglettsTunnel `north-mouth`
  - choke mallow: `choke-mallow`, 1 wide, at the door digletts-tunnel-door
  - spots: `ferry`, `fly-landing`
- **AlolaHeaheaCity_East** city 60x34, AlolaHeaheaEast: towers of glass, and a white bridge going out over the sea
  - holds: the office block and the laboratory; a find behind the laboratory and one by a lamp post; the street N to Route 6 with a man and his STOUTLAND; the white bridge E with its gate
  - left: AlolaHeaheaCity, 14-18 on a road of asphalt with a pale kerb, offset 0
  - up: AlolaRoute6, 45-47 on sand path, offset 34
  - right: AlolaHanoGrandResort, 14-16 on pavement of pale slabs, offset 2
  - doors: `dimensional-research-lab-door` to AlolaHeaheaCity_East_DimensionalResearchLab `mat`; `office-block-door` to AlolaHeaheaCity_East_OfficeBlock `mat`
  - choke lana: `choke-lana-street`, 3 wide, at the way up to AlolaRoute6
  - choke olivia: `choke-olivia`, 3 wide, at the way right to AlolaHanoGrandResort
- **AlolaHeaheaCity_HotelGrounds** town 22x26, AlolaHeaheaEast: a yellow and white tower round a blue lagoon
  - holds: the hotel tower; the lagoon; the way W to the beach
  - down: AlolaHeaheaCity, 8-11 on pavement of pale slabs, offset 0
  - left: AlolaHeaheaBeach, 18-22 on sand path, offset 0
  - doors: `tide-song-hotel-door` to AlolaHeaheaCity_HotelGrounds_TideSongHotel `mat`
- **AlolaHeaheaCity_FerryTerminal** hall 15x10, AlolaHarbourHall, shares `LAYOUT_ALOLA_ROOM_FERRY_HALL`: the ticket desk under a painted map of the islands
  - doors: `mat` to AlolaHeaheaCity `ferry-terminal-door`
  - choke aether1: `ticket-desk`, no tile, at the list of the ticket desk
  - choke lusamine: `ticket-desk`, no tile, at the list of the ticket desk
  - spots: `ticket-desk`
- **AlolaHeaheaCity_TouristBureau** house 13x9, AlolaTownRooms, shares `LAYOUT_ALOLA_ROOM_BUREAU`: a woman who has a better name for everybody
  - doors: `mat` to AlolaHeaheaCity `tourist-bureau-door`
- **AlolaHeaheaCity_ApparelShop** mart 11x9, AlolaParlours, shares `LAYOUT_ALOLA_ROOM_APPAREL`: flowered shirts on the rails, mirrors behind them
  - doors: `mat` to AlolaHeaheaCity `apparel-shop-door`
- **AlolaHeaheaCity_Salon** mart 11x9, AlolaParlours: three chairs that face the sea
  - doors: `mat` to AlolaHeaheaCity `salon-door`
- **AlolaHeaheaCity_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaHeaheaCity `pokemon-center-door`
- **AlolaHeaheaCity_East_DimensionalResearchLab** hall 17x12, AlolaDimensionLab: a white desk, and a lift with no buttons
  - doors: `mat` to AlolaHeaheaCity_East `dimensional-research-lab-door`; `lift` to AlolaHeaheaCity_East_DimensionalResearchLab_3F `lift`
- **AlolaHeaheaCity_East_DimensionalResearchLab_3F** hall 17x12, AlolaDimensionLab: BURNET's wall of screens, each with the same hole in the sky
  - doors: `lift` to AlolaHeaheaCity_East_DimensionalResearchLab `lift`
- **AlolaHeaheaCity_East_OfficeBlock** [ours] house 15x10, AlolaTownRooms: a board with three names and a surfboard for a bench
  - ours: the notes name the second and third floor; the ground floor under them is ours
  - doors: `mat` to AlolaHeaheaCity_East `office-block-door`; `stairs` to AlolaHeaheaCity_East_OfficeBlock_2F `stairs-down`
- **AlolaHeaheaCity_East_OfficeBlock_2F** house 15x12, KalosOffice: GAME FREAK: more drawings than wall
  - doors: `stairs-down` to AlolaHeaheaCity_East_OfficeBlock `stairs`; `stairs-up` to AlolaHeaheaCity_East_OfficeBlock_3F `stairs`
- **AlolaHeaheaCity_East_OfficeBlock_3F** house 15x12, AlolaTownRooms: AETHER's white desks on the left, the surfing club's sand on the right
  - doors: `stairs` to AlolaHeaheaCity_East_OfficeBlock_2F `stairs-up`
- **AlolaHeaheaCity_HotelGrounds_TideSongHotel** hall 22x14, AlolaMotel: a lobby open to the lagoon, a lift, a bellhop behind a wall of cases
  - doors: `mat` to AlolaHeaheaCity_HotelGrounds `tide-song-hotel-door`; `lift-2f` to AlolaHeaheaCity_HotelGrounds_TideSongHotel_2F `lift`; `lift-3f` to AlolaHeaheaCity_HotelGrounds_TideSongHotel_3F `lift`
- **AlolaHeaheaCity_HotelGrounds_TideSongHotel_2F** house 15x10, KalosHotel, shares `LAYOUT_ALOLA_ROOM_GUEST_FLOOR`: three doors, one with music behind it
  - doors: `lift` to AlolaHeaheaCity_HotelGrounds_TideSongHotel `lift-2f`
- **AlolaHeaheaCity_HotelGrounds_TideSongHotel_3F** house 15x10, KalosHotel, shares `LAYOUT_ALOLA_ROOM_GUEST_FLOOR`: an old man's suite with four chairs
  - doors: `lift` to AlolaHeaheaCity_HotelGrounds_TideSongHotel `lift-3f`

### Heahea Beach
The notes count: 4 items, 0 trainers.
- **AlolaHeaheaBeach** coast 46x28, AlolaShoreAkala: pale sand, two huts, and a rack of boards stuck upright
  - holds: two huts and a rack of boards; where MANTINE lands; room for SAMSON OAK and three old friends; a bottle far left; a find NE and a hidden one in the middle; pink flowers down to the sand
  - right: AlolaHeaheaCity_HotelGrounds, 18-22 on sand path, offset 0
  - doors: `surf-shop-door` to AlolaHeaheaBeach_SurfShop `mat`; `tutors-hut-door` to AlolaHeaheaBeach_TutorsHut `mat`
  - spots: `mantine`
- **AlolaHeaheaBeach_SurfShop** mart 9x8, AlolaShop, shares `LAYOUT_ALOLA_ROOM_SURF_HUT`: boards along the wall and wet footprints on the floor
  - doors: `mat` to AlolaHeaheaBeach `surf-shop-door`
- **AlolaHeaheaBeach_TutorsHut** mart 9x8, AlolaShop: photographs of every wave worth a name
  - doors: `mat` to AlolaHeaheaBeach `tutors-hut-door`

## Batch 4b (11 maps)

### Route 4
The notes count: 15 items, 5 trainers.
- **AlolaRoute4** route 46x44, AlolaMeadowAkala: terraces like a staircase for giants, grass in every hollow
  - holds: terraces with ramps and one-way ledges; hollows of grass SE; two spurs E, a find on each; a berry tree at the N end; a find on the top of the cliff
  - down: AlolaHeaheaCity, 18-21 on sand path, offset -22
  - up: AlolaPikachuValley, 2-4 on sand path, offset -18
  - up: AlolaPaniolaTown, 26-29 on sand path, offset 8

### Pikachu Valley
The notes count: 2 items, 0 trainers.
- **AlolaPikachuValley** wild place 24x22, AlolaMeadowAkala: a camper painted like a PIKACHU, with two ears
  - holds: the camper, a find behind it; a stream with a photo spot; five places for a PIKACHU, one of them furthest E
  - down: AlolaRoute4, 20-22 on sand path, offset 18
  - doors: `camper-door` to AlolaPikachuValley_Camper `mat`
- **AlolaPikachuValley_Camper** house 11x7, AlolaRooms: yellow cushions, and a tail behind one of them
  - doors: `mat` to AlolaPikachuValley `camper-door`

### Paniola Town
The notes count: 8 items, 2 trainers.
- **AlolaPaniolaTown** town 44x30, AlolaRanch: one brown street of false fronts, a hitching rail at each
  - holds: the CENTER, the farmhouse left of it, the tavern; a hay cart NW; a pond W behind a fence; a SW corner free for a scene; a MILTANK and the milk seller in the street
  - down: AlolaRoute4, 18-21 on sand path, offset -8
  - up: AlolaPaniolaRanch, 22-25 on sand path, offset 0
  - doors: `pokemon-center-door` to AlolaPaniolaTown_PokemonCenter `mat`; `tavern-door` to AlolaPaniolaTown_Tavern `mat`; `kiawes-farmhouse-door` to AlolaPaniolaTown_KiawesFarmhouse `mat`
  - spots: `fly-landing`
- **AlolaPaniolaTown_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaPaniolaTown `pokemon-center-door`
- **AlolaPaniolaTown_Tavern** house 17x12, AlolaPaniolaInside: swing doors and a bar as long as the street
  - doors: `mat` to AlolaPaniolaTown `tavern-door`
- **AlolaPaniolaTown_KiawesFarmhouse** house 11x9, AlolaRooms, shares `LAYOUT_ALOLA_ROOM_FARMHOUSE`: milk cans by the door, a big family table
  - doors: `mat` to AlolaPaniolaTown `kiawes-farmhouse-door`; `stairs` to AlolaPaniolaTown_KiawesFarmhouse_2F `stairs`
- **AlolaPaniolaTown_KiawesFarmhouse_2F** house 9x8, AlolaRooms, shares `LAYOUT_ALOLA_ROOM_UPSTAIRS`: a MAGMAR keeping the beds warm
  - doors: `stairs` to AlolaPaniolaTown_KiawesFarmhouse `stairs`
- **AlolaPaniolaTown_EastYard** town 16x16, AlolaRanch: a yard behind a high fence, a hay cart in it
  - holds: a disc; the hay cart; a fence nobody climbs on the town's side
  - right: AlolaRoute6, 6-8 on sand path, offset -6

### Paniola Ranch
The notes count: 18 items, 7 trainers.
- **AlolaPaniolaRanch** wild place 76x40, AlolaRanch: white rails to the horizon, and TAUROS running along them
  - holds: the Nursery in the middle E, a MILTANK outside; a lake W; a red truck E of the Nursery, a pen S of it; three SUDOWOODO on the SE road; grass SW; a ball SE; a track for running TAUROS; a photo spot
  - down: AlolaPaniolaTown, 22-25 on sand path, offset 0
  - up: AlolaRoute5, 30-33 on sand path, offset 4
  - down: AlolaRoute6, 71-73 on sand path, offset 60
  - doors: `nursery-door` to AlolaPaniolaRanch_Nursery `mat`
  - choke lana: `choke-lana`, 3 wide, at the way down to AlolaRoute6
- **AlolaPaniolaRanch_Nursery** house 17x12, AlolaPaniolaInside: a barn full of straw, a glass box with one EGG in it
  - doors: `mat` to AlolaPaniolaRanch `nursery-door`

## Batch 5 (18 maps)

### Route 5
The notes count: 17 items, 11 trainers.
- **AlolaRoute5** route 62x42, AlolaMeadowAkala: ponds under dark trees, a black shelf of old lava on the right
  - holds: the CENTER at the W end, the hill's cave door beside it; ponds; a shelf of rock E with a disc; a spur of grass SW; a berry tree; a trainer at the S end; a cliff to the N half with no way up
  - down: AlolaPaniolaRanch, 26-29 on sand path, offset -4
  - doors: `pokemon-center-door` to AlolaRoute5_PokemonCenter `mat`; `brooklet-hill-door` to AlolaBrookletHill `east-mouth`
  - spots: `fly-landing`
- **AlolaRoute5_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoute5 `pokemon-center-door`
- **AlolaRoute5_North** route 46x30, AlolaMeadowAkala: grey ledges with dens in them, one above another
  - holds: ledges with dens; a narrow ledge with a disc; a rock by the gate with a find; the jungle's gate NE
  - up: AlolaRoute8_West, 16-19 on sand path, offset 0
  - doors: `jungle-gate` to AlolaLushJungle_South `south-gate`

### Brooklet Hill
The notes count: Main Area 7 items, 7 trainers; Totem's Den 4 items, 0 trainers.
- **AlolaBrookletHill** wild place 42x32, AlolaFalls: a wooden bridge over the first pond, rain rings on the water
  - holds: the bridge at the top; a find on the far bank (L), the photo spot by it; one S of the bridge (L); the first pond
  - down: AlolaBrookletHill_MiddlePond, 10-13 on sand path, offset -14
  - doors: `east-mouth` to AlolaRoute5 `brooklet-hill-door`
- **AlolaBrookletHill_MiddlePond** wild place 42x32, AlolaFalls: a long pier, a low waterfall at its end
  - holds: the pier; a disc SE of the pond; a low fall
  - up: AlolaBrookletHill, 24-27 on sand path, offset 14
  - down: AlolaBrookletHill_LowPond, 10-13 on sand path, offset -14
- **AlolaBrookletHill_LowPond** wild place 42x32, AlolaFalls: the widest pond, reeds standing in it like a fence
  - holds: the widest pond; the den's gate, sand W of it; reeds
  - up: AlolaBrookletHill_MiddlePond, 24-27 on sand path, offset 14
  - down: AlolaBrookletHill_TotemsDen, 18-21 on sand path, offset 4
- **AlolaBrookletHill_TotemsDen** wild place 34x28, AlolaFalls: a round pool at the foot of the cliffs, open to the sea
  - holds: a round pool open to the sea, with rocks at its mouth; the stand; room for the totem in the water
  - up: AlolaBrookletHill_LowPond, 14-17 on sand path, offset -4
  - spots: `totem-stand`

### Route 6
The notes count: 4 items, 6 trainers.
- **AlolaRoute6** route 28x74, AlolaRanch: a road drawn with a ruler
  - holds: the road ruled down the middle; grass on both sides in the S; a find behind rocks (T); the yard's opening W; three SUDOWOODO at the ranch's end
  - down: AlolaHeaheaCity_East, 11-13 on sand path, offset -34
  - up: AlolaPaniolaRanch, 11-13 on sand path, offset -60
  - left: AlolaPaniolaTown_EastYard, 12-14 on sand path, offset 6
  - right: AlolaRoyalAvenue, 30-33 on sand path, offset 14

### Royal Avenue
The notes count: 15 items, 7 trainers.
- **AlolaRoyalAvenue** town 72x40, AlolaRoyal: a huge dark dome over a ring of pink flowers
  - holds: the dome on its steps; a ring of flowers with a fountain; a car park; a ball in the NW corner; a find behind the Megamart; the malasada stand and its benches SE; a photo spot
  - left: AlolaRoute6, 16-19 on sand path, offset -14
  - up: AlolaRoute7, 48-51 on sand path, offset 42
  - doors: `pokemon-center-door` to AlolaRoyalAvenue_PokemonCenter `mat`; `battle-royal-dome-door` to AlolaRoyalAvenue_BattleRoyalDome `mat`; `thrifty-megamart-door` to AlolaRoyalAvenue_ThriftyMegamart `mat`; `malasada-shop-door` to AlolaRoyalAvenue_MalasadaShop `mat`; `fan-club-door` to AlolaRoyalAvenue_FanClub `mat`
  - spots: `fly-landing`
- **AlolaRoyalAvenue_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoyalAvenue `pokemon-center-door`
- **AlolaRoyalAvenue_BattleRoyalDome** hall 28x18, AlolaRoyaldome: red carpet, four statues with their fists up
  - doors: `mat` to AlolaRoyalAvenue `battle-royal-dome-door`; `ring-door` to AlolaRoyalAvenue_BattleRoyalDome_Ring `mat`
- **AlolaRoyalAvenue_BattleRoyalDome_Ring** hall 24x20, AlolaRoyaldome: a ring with four corners and lamps the size of cars
  - doors: `mat` to AlolaRoyalAvenue_BattleRoyalDome `ring-door`
- **AlolaRoyalAvenue_ThriftyMegamart** mart 26x18, AlolaMegamart: six aisles and a DRIFLOON tied to the till
  - doors: `mat` to AlolaRoyalAvenue `thrifty-megamart-door`
- **AlolaRoyalAvenue_MalasadaShop** mart 12x9, AlolaShop, shares `LAYOUT_ALOLA_ROOM_MALASADA`: a glass counter of round sugared cakes and tables for two
  - doors: `mat` to AlolaRoyalAvenue `malasada-shop-door`
- **AlolaRoyalAvenue_FanClub** house 11x8, AlolaRooms: a chairman with too many cushions
  - doors: `mat` to AlolaRoyalAvenue `fan-club-door`

### Hano Grand Resort
The notes count: 6 items, 5 trainers.
- **AlolaHanoGrandResort** town 46x34, AlolaResort: white villas on stilts and pools that run into one another
  - holds: villas on stilts; channels and pools; the golf course to be seen beyond the hedge; FABA's boat at the end of the deck
  - left: AlolaHeaheaCity_East, 12-14 on cream marble, offset -2
  - right: AlolaHanoBeach, 16-19 on sand path, offset 2
  - doors: `lobby-door` to AlolaHanoGrandResort_Lobby `mat`
  - spots: `fabas-boat`
- **AlolaHanoGrandResort_Lobby** hall 30x16, AlolaMotel: a round desk in a sea of cream marble
  - doors: `mat` to AlolaHanoGrandResort `lobby-door`

### Hano Beach
The notes count: 11 items, 7 trainers.
- **AlolaHanoBeach** coast 66x44, AlolaShoreAkala: a golden crescent with pink parasols, one islet out in the bay
  - holds: the islet with a find (L); deep water N; the guard's tower; six places for a PYUKUMUKU; sand that rustles; where the resort's path comes in
  - left: AlolaHanoGrandResort, 14-17 on sand path, offset -2

## Batch 6 (20 maps)

### Route 7
The notes count: 6 items, 4 trainers.
- **AlolaRoute7** route 62x46, AlolaLava: steam over black rock, a yellow beach under it, an islet with a pool
  - holds: a steaming rock left; a ramp to the yellow beach; the far beach and its cliff (L); the islet E, its pool and its disc (L); deep water NE; the tunnel and its barrier N
  - down: AlolaRoyalAvenue, 6-9 on sand path, offset -42
  - left: AlolaWelaVolcanoPark, 14-16 on brown dirt, offset -8
  - doors: `tunnel-door` to AlolaDividingPeakTunnel `south-mouth`
  - choke kiawe: `choke-kiawe`, 3 wide, at the door tunnel-door

### Wela Volcano Park
The notes count: Bottom 3 items, 3 trainers; Top 4 items, 0 trainers; Totem's Den 2 items, 1 trainers.
- **AlolaWelaVolcanoPark** wild place 50x40, AlolaLavaAkalaAsh: wooden rails that wind up a black cone
  - holds: rocks at the sign (T); the railed path that winds up; the cave's mouth; a photo spot
  - right: AlolaRoute7, 22-24 on brown dirt, offset 8
  - doors: `cave-mouth` to AlolaWelaVolcanoPark_Cave `lower-mouth`
- **AlolaWelaVolcanoPark_Cave** cave 34x24, AlolaLavaAkalaAsh: cracks in the floor that glow red
  - holds: two guides; glowing cracks; two mouths
  - doors: `lower-mouth` to AlolaWelaVolcanoPark `cave-mouth`; `upper-mouth` to AlolaWelaVolcanoPark_UpperSlope `cave-mouth`
- **AlolaWelaVolcanoPark_UpperSlope** wild place 44x36, AlolaLavaAkalaAsh: red-brown grass, and ledges that run down both sides like a slide
  - holds: the crater's gate; one-way ledges down both sides, a find on the W and one on the S; a disc on the E ledge
  - doors: `cave-mouth` to AlolaWelaVolcanoPark_Cave `upper-mouth`; `crater-gate` to AlolaWelaVolcanoPark_TotemsDen `gate`
- **AlolaWelaVolcanoPark_TotemsDen** wild place 24x20, AlolaLavaAkalaAsh: a stone dance floor above the lava
  - holds: the dance floor over the lava; the stand; room for three dancers and the totem
  - doors: `gate` to AlolaWelaVolcanoPark_UpperSlope `crater-gate`
  - spots: `totem-stand`

### Dividing Peak Tunnel
- **AlolaDividingPeakTunnel** cave 24x36, AlolaTunnel: a straight road through a mountain, lamps on both sides
  - holds: the road with lamps; a door at each end, and nothing between them but a bend or two
  - doors: `south-mouth` to AlolaRoute7 `tunnel-door`; `north-mouth` to AlolaRoute8 `tunnel-door`

### Route 8
The notes count: Main Area 25 items, 11 trainers; Fossil Restoration Center 2 items, 0 trainers.
- **AlolaRoute8** route 78x26, AlolaCoastRoad: a coast road with a white rail, nothing but air beyond it
  - holds: the trailer E, a path behind it with a find; the white caravan behind cones, a stone behind it; a berry tree on the N terrace; the ledge of the jungle's cave with a disc, no way up from the road; grass S; a photo spot
  - left: AlolaRoute8_West, 12-15 on a road of asphalt with a pale kerb, offset 0
  - doors: `tunnel-door` to AlolaDividingPeakTunnel `north-mouth`; `aether-trailer-door` to AlolaRoute8_AetherTrailer `mat`; `fossil-restoration-center-door` to AlolaRoute8_FossilRestorationCenter `mat`; `jungle-ledge` to AlolaLushJungle_Cave `east-mouth`
- **AlolaRoute8_West** route 40x52, AlolaCoastRoad: a headland of black pools where a WIMPOD runs from you
  - holds: the CENTER; the motel in one row, a ball behind it; a headland of rock pools SW, the den of the WIMPOD also open to the water; an islet with a stone (L); grass NW
  - right: AlolaRoute8, 12-15 on a road of asphalt with a pale kerb, offset 0
  - down: AlolaRoute5_North, 16-19 on sand path, offset 0
  - doors: `pokemon-center-door` to AlolaRoute8_West_PokemonCenter `mat`; `motel-room1-door` to AlolaRoute8_West_MotelRoom1 `mat`; `motel-room2-door` to AlolaRoute8_West_MotelRoom2 `mat`; `motel-room3-door` to AlolaRoute8_West_MotelRoom3 `mat`; `motel-room4-door` to AlolaRoute8_West_MotelRoom4 `mat`
  - spots: `fly-landing`
- **AlolaRoute8_West_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoute8_West `pokemon-center-door`
- **AlolaRoute8_AetherTrailer** house 13x7, AlolaAetherHome, shares `LAYOUT_ALOLA_ROOM_TRAILER`: a narrow white room, a bench of instruments, a cage with its door open
  - doors: `mat` to AlolaRoute8 `aether-trailer-door`
- **AlolaRoute8_FossilRestorationCenter** house 13x9, KalosLaboratory: a white caravan, one machine and half a monster
  - doors: `mat` to AlolaRoute8 `fossil-restoration-center-door`
- **AlolaRoute8_West_MotelRoom1** house 9x8, AlolaMotel: GLADION's room: a bed never slept in
  - doors: `mat` to AlolaRoute8_West `motel-room1-door`
- **AlolaRoute8_West_MotelRoom2** house 9x8, AlolaMotel: LOOKER's table: a lamp, a file, cold tea
  - doors: `mat` to AlolaRoute8_West `motel-room2-door`
- **AlolaRoute8_West_MotelRoom3** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute8_West `motel-room3-door`
- **AlolaRoute8_West_MotelRoom4** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute8_West `motel-room4-door`

### Lush Jungle
The notes count: South 7 items, 2 trainers; West 3 items, 0 trainers; North 5 items, 1 trainers; East 2 items, 0 trainers; Cave 2 items, 0 trainers.
- **AlolaLushJungle_South** wild place 36x30, AlolaJungle: a crossing of four paths under leaves as big as doors
  - holds: the crossing and its sign; the captain's gate; a passage of grass on the right
  - up: AlolaLushJungle_North, 16-18 on brown dirt, offset 0
  - left: AlolaLushJungle_West, 10-12 on brown dirt, offset -10
  - right: AlolaLushJungle_East, 12-14 on brown dirt, offset -4
  - doors: `south-gate` to AlolaRoute5_North `jungle-gate`
- **AlolaLushJungle_North** wild place 36x30, AlolaJungle: a mossy rock that smells of spring
  - holds: the mossy rock; the log's E end; a sign
  - down: AlolaLushJungle_South, 16-18 on brown dirt, offset 0
  - doors: `log` to AlolaLushJungle_West `log`
  - spots: `mossy-rock`
- **AlolaLushJungle_West** wild place 34x34, AlolaJungle: a hollow log one can walk through
  - holds: the hollow log; a disc past it; a photo spot
  - right: AlolaLushJungle_South, 20-22 on brown dirt, offset 10
  - doors: `log` to AlolaLushJungle_North `log`
- **AlolaLushJungle_East** wild place 34x34, AlolaJungle: a clearing with a cooking fire and a great pot
  - holds: the cooking place; a find on a ledge; rocks (T); the cave's mouth; room for the totem
  - left: AlolaLushJungle_South, 16-18 on brown dirt, offset 4
  - doors: `cave-mouth` to AlolaLushJungle_Cave `west-mouth`
- **AlolaLushJungle_Cave** cave 18x14, AlolaCave: roots hanging through the roof
  - colour: brown under green moss
  - holds: the block (M) between the two mouths; one find
  - doors: `west-mouth` to AlolaLushJungle_East `cave-mouth`; `east-mouth` to AlolaRoute8 `jungle-ledge`

## Batch 7 (21 maps)

### Diglett's Tunnel
The notes count: 7 items, 6 trainers.
- **AlolaDiglettsTunnel** cave 46x26, AlolaTunnel: props and lamps, and a wheelbarrow with a DIGLETT in it
  - holds: timber props and lamps; a stone behind rocks NW (T); the W loop with a barrow and a find; one-way ledges
  - doors: `north-mouth` to AlolaHeaheaCity `digletts-tunnel-door`; `stairs` to AlolaDiglettsTunnel_LowerLoop `stairs`
- **AlolaDiglettsTunnel_LowerLoop** cave 46x26, AlolaTunnel: thirty holes in one floor
  - holds: a crate near the S end; the W hole behind its block (M); many burrows
  - doors: `stairs` to AlolaDiglettsTunnel `stairs`; `south-mouth` to AlolaRoute9 `tunnel-door`; `west-hole` to AlolaKonikoniCity_LighthousePoint `tunnel-hole`

### Route 9
The notes count: 4 items, 2 trainers.
- **AlolaRoute9** route 36x24, AlolaShoreAkala: a short road, a beach the size of a towel
  - holds: the police post; a rock on the little beach; a place to fish
  - left: AlolaKonikoniCity, 8-10 on sand path, offset -28
  - right: AlolaMemorialHill, 10-12 on sand path, offset -8
  - doors: `tunnel-door` to AlolaDiglettsTunnel_LowerLoop `south-mouth`; `police-station-door` to AlolaRoute9_PoliceStation `mat`
- **AlolaRoute9_PoliceStation** house 13x9, AlolaTownRooms, shares `LAYOUT_ALOLA_ROOM_POLICE`: an officer who is not quite himself
  - doors: `mat` to AlolaRoute9 `police-station-door`

### Konikoni City
The notes count: 14 items, 3 trainers.
- **AlolaKonikoniCity** city 46x46, AlolaKonikoni: lanterns over a market street, red and gold awnings on both sides
  - holds: stalls on both sides of the street; OLIVIA's shop opposite the CENTER; the W pier, a DUGTRIO on it; room for grunts in the street; the lighthouse stairs N
  - right: AlolaRoute9, 36-38 on sand path, offset 28
  - up: AlolaKonikoniCity_LighthousePoint, 14-15 on stone paving of the market, offset 6
  - doors: `pokemon-center-door` to AlolaKonikoniCity_PokemonCenter `mat`; `olivias-shop-door` to AlolaKonikoniCity_OliviasShop `mat`; `restaurant-door` to AlolaKonikoniCity_Restaurant `mat`; `lanas-house-door` to AlolaKonikoniCity_LanasHouse `mat`; `machine-shop-door` to AlolaKonikoniCity_MachineShop `mat`; `salon-door` to AlolaKonikoniCity_Salon `mat`; `photo-club-door` to AlolaKonikoniCity_PhotoClub `mat`
  - spots: `fly-landing`, `pier`
- **AlolaKonikoniCity_LighthousePoint** town 24x16, AlolaMarinaAkala: a white lighthouse on a rock, one bench behind it
  - holds: the bench behind the lighthouse with a find; a pocket round the tunnel's hole that is cut off from the point: a disc and a hidden find in it (M, from the tunnel only)
  - down: AlolaKonikoniCity, 8-9 on pale slabs of a quay or a sea front, offset -6
  - doors: `lighthouse-door` to AlolaKonikoniCity_LighthousePoint_Lighthouse `mat`; `tunnel-hole` to AlolaDiglettsTunnel_LowerLoop `west-hole`
- **AlolaKonikoniCity_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaKonikoniCity `pokemon-center-door`
- **AlolaKonikoniCity_OliviasShop** mart 13x10, AlolaMall: raw stones under glass, a PROBOPASS at the till
  - doors: `mat` to AlolaKonikoniCity `olivias-shop-door`; `2f-door` to AlolaKonikoniCity_OliviasShop_2F `mat`
- **AlolaKonikoniCity_OliviasShop_2F** house 11x8, AlolaRoomsWhite: a bedroom with a bed of pink crystal
  - doors: `mat` to AlolaKonikoniCity_OliviasShop `2f-door`
- **AlolaKonikoniCity_Restaurant** house 17x12, AlolaParlours: an open kitchen, smoke and garlic
  - doors: `mat` to AlolaKonikoniCity `restaurant-door`; `2f-door` to AlolaKonikoniCity_Restaurant_2F `mat`
- **AlolaKonikoniCity_Restaurant_2F** house 11x8, AlolaRoomsSea: the family's room, recipes pinned to the beams
  - doors: `mat` to AlolaKonikoniCity_Restaurant `2f-door`
- **AlolaKonikoniCity_LanasHouse** house 9x8, AlolaRoomsSea: nets, floats, and two small sisters
  - doors: `mat` to AlolaKonikoniCity `lanas-house-door`
- **AlolaKonikoniCity_MachineShop** mart 11x8, AlolaMall: discs in every colour on a string
  - doors: `mat` to AlolaKonikoniCity `machine-shop-door`
- **AlolaKonikoniCity_Salon** mart 11x9, AlolaParlours: incense, and a chair for a DUGTRIO
  - doors: `mat` to AlolaKonikoniCity `salon-door`
- **AlolaKonikoniCity_PhotoClub** house 13x9, AlolaTownRooms: a painted temple on a roller, two lamps before it
  - doors: `mat` to AlolaKonikoniCity `photo-club-door`
- **AlolaKonikoniCity_LighthousePoint_Lighthouse** house 11x10, AlolaRoomsSea: a round room, and a stair that ends at the lamp
  - doors: `mat` to AlolaKonikoniCity_LighthousePoint `lighthouse-door`

### Memorial Hill
The notes count: 8 items, 5 trainers.
- **AlolaMemorialHill** wild place 46x36, AlolaMemorialAkala: mossy stones up a hill in green half light
  - holds: a ball on the ridge far left; a path SE hidden by trees; graves NW and NE; old stone stairs; room for grunts
  - left: AlolaRoute9, 18-20 on sand path, offset 8
  - right: AlolaAkalaOutskirts, 16-18 on sand path, offset -14

### Akala Outskirts
The notes count: 4 items, 3 trainers.
- **AlolaAkalaOutskirts** wild place 34x42, AlolaMeadowAkala: a headland of long grass, two anglers at its edge
  - holds: a find N; grass round a black belt; two places to fish; PLUMERIA's neck N
  - left: AlolaMemorialHill, 30-32 on sand path, offset 14
  - up: AlolaRuinsOfLife, 15-17 on sand path, offset 4
  - choke plumeria1: `choke-plumeria1`, 3 wide, at the way up to AlolaRuinsOfLife

### Ruins of Life
The notes count: Outside 1 items, 1 trainers.
- **AlolaRuinsOfLife** wild place 26x18, AlolaShrine: a flat stone court before a pink door
  - holds: a flat court for the grand trial; the pink door; a guardian's lamp on each side
  - down: AlolaAkalaOutskirts, 11-13 on sand path, offset -4
  - doors: `ruins-door` to AlolaRuinsOfLife_Inner `mat`
- **AlolaRuinsOfLife_Inner** cave 15x20, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_INNER`: blocks to push, and a pink line under them
  - doors: `mat` to AlolaRuinsOfLife `ruins-door`; `altar-door` to AlolaRuinsOfLife_Altar `mat`
- **AlolaRuinsOfLife_Altar** cave 15x12, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_ALTAR`: an altar under a crack of daylight
  - doors: `mat` to AlolaRuinsOfLife_Inner `altar-door`

## Batch 8 (12 maps)

### Aether Paradise
The notes count: Dock 4 items, 1 trainers; Entrance 4 items, 7 trainers; Conservation Area 17 items, 0 trainers; Lab Area 2 items, 0 trainers; Hallway 0 items, 1 trainers; Secret Lab A 4 items, 0 trainers; Secret Lab B 1 items, 2 trainers; Outside 10 items, 6 trainers; Main Building 0 items, 2 trainers; Preservation Room 0 items, 1 trainers.
- **AlolaAetherParadise_FrontDock** hall 45x22, AlolaAether: two white ships inside a building
  - doors: `front-lift` to AlolaAetherParadise_1F `front-lift`; `shutter` to AlolaAetherParadise_WorksQuay `shutter`
  - choke faba1: `choke-faba1-shutter`, 1 wide, at the door shutter
  - choke aether1: `choke-aether1`, 2 wide, at a link: ferry
  - choke lusamine: `choke-lusamine`, 2 wide, at a link: boat, ferry
  - choke lusamine: `ticket-desk`, no tile, at the list of the ticket desk
  - spots: `fabas-boat`, `ferry`, `fly-landing`, `gladions-boat`, `ticket-desk`
- **AlolaAetherParadise_WorksQuay** [ours] hall 34x20, AlolaAetherLab: crates in the dark, yellow stripes round a goods lift
  - ours: the notes mark the quay ours themselves: S/M has no such place, and GLADION's boat must land behind the shutter
  - doors: `shutter` to AlolaAetherParadise_FrontDock `shutter`; `goods-lift` to AlolaAetherParadise_B2F `goods-lift`
  - choke faba1: `choke-faba1`, 2 wide, at the door goods-lift
  - choke faba1: `choke-faba1-shutter`, 3 wide, at the door shutter
  - spots: `gladions-boat`
- **AlolaAetherParadise_1F** hall 45x26, AlolaAether: a round white hall with a lift like a glass flower in the middle
  - doors: `front-lift` to AlolaAetherParadise_FrontDock `front-lift`; `upper-lift` to AlolaAetherParadise_ConservationArea `lift`; `lower-lift` to AlolaAetherParadise_B2F `front-lift`; `north-door` to AlolaAetherParadise_Court `south-gate`; `south-west-door` to AlolaAetherParadise_RearLawns `west-door`; `south-east-door` to AlolaAetherParadise_RearLawns `east-door`
  - choke faba1: `choke-faba1-lift`, 1 wide, at the door lower-lift
  - choke faba2: `choke-faba2`, 2 wide, at the door north-door
  - choke faba2: `choke-faba2-lawn-west`, 1 wide, at the door south-west-door
  - choke faba2: `choke-faba2-lawn-east`, 1 wide, at the door south-east-door
- **AlolaAetherParadise_ConservationArea** hall 45x36, AlolaGlassPark: a park under a glass roof, walkways over a pond
  - doors: `lift` to AlolaAetherParadise_1F `upper-lift`
- **AlolaAetherParadise_B2F** hall 45x12, AlolaAetherLab: a steel corridor, three cameras
  - doors: `lab-a-door` to AlolaAetherParadise_B2F_LabA `mat`; `lab-b-door` to AlolaAetherParadise_B2F_LabB `mat`; `goods-lift` to AlolaAetherParadise_WorksQuay `goods-lift`; `front-lift` to AlolaAetherParadise_1F `lower-lift`
- **AlolaAetherParadise_B2F_LabA** hall 15x12, AlolaAetherLab: a tank with the outline of something that is gone
  - doors: `mat` to AlolaAetherParadise_B2F `lab-a-door`
- **AlolaAetherParadise_B2F_LabB** hall 15x12, AlolaAetherLab: a map of the sky with holes in it
  - doors: `mat` to AlolaAetherParadise_B2F `lab-b-door`
- **AlolaAetherParadise_Court** town 60x44, AlolaAetherCourt: white paving, a pool of light, and a mansion at the end of it
  - holds: raised platforms NW and NE; the pool of light; the mansion's steps; four places for a guard
  - doors: `south-gate` to AlolaAetherParadise_1F `north-door`; `mansion-door` to AlolaAetherParadise_Mansion `mat`
  - choke guzma3: `choke-guzma3`, 1 wide, at the door mansion-door
  - spots: `south-gate`
- **AlolaAetherParadise_RearLawns** town 60x18, AlolaAetherCourt: lawns cut in curves behind a rail, the sea beyond
  - holds: a find SE and a ball SW; the rail over the sea
  - doors: `west-door` to AlolaAetherParadise_1F `south-west-door`; `east-door` to AlolaAetherParadise_1F `south-east-door`
- **AlolaAetherParadise_Mansion** hall 24x14, AlolaMansion: twin stairs, and a portrait with one figure painted out
  - doors: `mat` to AlolaAetherParadise_Court `mansion-door`; `lusamines-room-door` to AlolaAetherParadise_Mansion_LusaminesRoom `mat`
  - choke squad2: `choke-squad2`, 1 wide, at the door lusamines-room-door
- **AlolaAetherParadise_Mansion_LusaminesRoom** house 15x12, AlolaMansion: gold lamps, a bed with curtains, a mirror as big as a door
  - doors: `mat` to AlolaAetherParadise_Mansion `lusamines-room-door`; `warp` to AlolaAetherParadise_Mansion_PreservationRoom `warp`
- **AlolaAetherParadise_Mansion_PreservationRoom** hall 24x20, AlolaMansion: a black cold hall, and clear cases in rows with something in each
  - doors: `warp` to AlolaAetherParadise_Mansion_LusaminesRoom `warp`

## Batch 9a (18 maps)

### Malie City
The notes count: 16 items, 12 trainers.
- **AlolaMalieCity** city 66x44, AlolaMalie: turned-up roofs, paper lanterns, and black and white signs set in the paving
  - holds: the CENTER E, the library NW, the community center SW; the red gate; six blocks of houses; ten street signs: a circle, a triangle and a square, in white and in black; the gym; the barrier S and the bus W
  - right: AlolaMalieCity_Pier, 20-23 on pale flagstones, offset 10
  - up: AlolaMalieGarden, 40-43 on pale flagstones, offset 22
  - up: AlolaOuterCape, 7-9 on sand path, offset -10
  - left: AlolaRoute10, 16-18 on sand path, offset 6
  - down: AlolaRoute11, 30-32 on sand path, offset 0
  - doors: `pokemon-center-door` to AlolaMalieCity_PokemonCenter `mat`; `apparel-shop-door` to AlolaMalieCity_ApparelShop `mat`; `salon-door` to AlolaMalieCity_Salon `mat`; `sushi-high-roller-door` to AlolaMalieCity_SushiHighRoller `mat`; `malasada-shop-door` to AlolaMalieCity_MalasadaShop `mat`; `library-door` to AlolaMalieCity_Library `mat`; `community-center-door` to AlolaMalieCity_CommunityCenter `mat`; `kantonian-gym-door` to AlolaMalieCity_KantonianGym `mat`
  - choke garden: `choke-garden`, 3 wide, at the way left to AlolaRoute10
  - choke sophocles: `choke-sophocles`, 3 wide, at the way down to AlolaRoute11
  - spots: `fly-landing`
- **AlolaMalieCity_Pier** city 38x24, AlolaMarinaUlaula: a causeway out to the ferry, a small boat dark at its end
  - holds: the ferry hall; the end of the pier, GLADION's boat dark beside it
  - left: AlolaMalieCity, 10-13 on pale slabs of a quay or a sea front, offset -10
  - doors: `ferry-terminal-door` to AlolaMalieCity_Pier_FerryTerminal `mat`
  - choke nanu: `choke-nanu`, 2 wide, at a link: boat
  - spots: `ferry`, `gladions-boat`
- **AlolaMalieCity_Pier_FerryTerminal** hall 15x10, AlolaHarbourHall, shares `LAYOUT_ALOLA_ROOM_FERRY_HALL`: the ticket desk under a painted map of the islands
  - doors: `mat` to AlolaMalieCity_Pier `ferry-terminal-door`
  - choke lusamine: `ticket-desk`, no tile, at the list of the ticket desk
  - spots: `ticket-desk`
- **AlolaMalieCity_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaMalieCity `pokemon-center-door`
- **AlolaMalieCity_ApparelShop** mart 11x9, AlolaParlours, shares `LAYOUT_ALOLA_ROOM_APPAREL`: flowered shirts on the rails, mirrors behind them
  - doors: `mat` to AlolaMalieCity `apparel-shop-door`
- **AlolaMalieCity_Salon** mart 11x9, AlolaParlours: fans on the wall, a bowl of combs
  - doors: `mat` to AlolaMalieCity `salon-door`
- **AlolaMalieCity_SushiHighRoller** house 15x10, KalosCafe: plates that go round on a little river
  - doors: `mat` to AlolaMalieCity `sushi-high-roller-door`
- **AlolaMalieCity_MalasadaShop** mart 12x9, AlolaShop, shares `LAYOUT_ALOLA_ROOM_MALASADA`: a glass counter of round sugared cakes and tables for two
  - doors: `mat` to AlolaMalieCity `malasada-shop-door`
- **AlolaMalieCity_Library** hall 22x14, AlolaEasternRooms: shelves so tall that each has its ladder
  - doors: `mat` to AlolaMalieCity `library-door`; `2f-door` to AlolaMalieCity_Library_2F `mat`
- **AlolaMalieCity_Library_2F** hall 22x14, AlolaEasternRooms: one old book in a case of its own
  - doors: `mat` to AlolaMalieCity_Library `2f-door`
- **AlolaMalieCity_CommunityCenter** hall 17x12, AlolaEasternRooms: a drum on a stand, a class of old people around it
  - doors: `mat` to AlolaMalieCity `community-center-door`; `back-room-door` to AlolaMalieCity_CommunityCenter_BackRoom `mat`
- **AlolaMalieCity_CommunityCenter_BackRoom** house 11x8, AlolaEasternRooms: a stall behind a curtain
  - doors: `mat` to AlolaMalieCity_CommunityCenter `back-room-door`
- **AlolaMalieCity_KantonianGym** gym 15x22, AlolaKantoGym: waste bins in rows, a door with two locks
  - doors: `mat` to AlolaMalieCity `kantonian-gym-door`

### Malie Garden
The notes count: 12 items, 13 trainers.
- **AlolaMalieGarden** wild place 48x42, AlolaGarden: red bridges to an island with a pine on it
  - holds: the S gate; bridges to the middle island; one long bridge with a row of trainers; the tea house N; the tower NE, a find by it; grass SW with a ball and a tree; a disc NW; a find SE; a bench under a parasol
  - down: AlolaMalieCity, 18-21 on pale flagstones, offset -22
  - doors: `tea-house-door` to AlolaMalieGarden_TeaHouse `mat`; `tower-door` to AlolaMalieGarden_Tower `mat`
- **AlolaMalieGarden_TeaHouse** house 13x9, AlolaTeaRooms: mats, a paper wall, and the pond behind it
  - doors: `mat` to AlolaMalieGarden `tea-house-door`
- **AlolaMalieGarden_Tower** [ours] house 11x10, AlolaTeaRooms: a stair round a red pillar
  - ours: the notes name the tower; that one can go in is ours
  - doors: `mat` to AlolaMalieGarden `tower-door`

### Outer Cape
The notes count: 6 items, 4 trainers.
- **AlolaOuterCape** wild place 32x32, AlolaOuterCape: bales of crushed scrap on a green cape
  - holds: the plant, a truck behind it; a find SE and one left of the plant; heaps of scrap
  - down: AlolaMalieCity, 17-19 on sand path, offset 10
  - doors: `recycling-plant-door` to AlolaOuterCape_RecyclingPlant `mat`
- **AlolaOuterCape_RecyclingPlant** hall 24x16, AlolaRecycling: a belt that carries rubbish past a row of happy GRIMER
  - doors: `mat` to AlolaOuterCape `recycling-plant-door`

## Batch 9b (13 maps)

### Route 10
The notes count: 12 items, 4 trainers.
- **AlolaRoute10** route 62x26, AlolaCrag: a bus stop with a roof of its own, SKARMORY on it
  - holds: the bus stop; a rock by the way in; a berry tree; trees that shake; eight places for a STUFFUL; grass W
  - right: AlolaMalieCity, 10-12 on sand path, offset -6
  - up: AlolaMountHokulani, 14-17 on sand path, offset 0
  - spots: `bus-stop`

### Mount Hokulani
The notes count: 9 items, 5 trainers.
- **AlolaMountHokulani** route 46x56, AlolaCrag: a road with five hairpins, the last one in the clouds
  - holds: a truck; ledges beside the hairpins, eight finds on and off them; a photo spot over the city
  - down: AlolaRoute10, 14-17 on sand path, offset 0
  - up: AlolaMountHokulani_Top, 22-25 on sand path, offset 6
- **AlolaMountHokulani_Top** town 34x24, AlolaCrag: a blue dome against the stars
  - holds: the CENTER; the dome; the bus stop; MOLAYNE before the door
  - down: AlolaMountHokulani, 16-19 on sand path, offset -6
  - doors: `pokemon-center-door` to AlolaMountHokulani_Top_PokemonCenter `mat`; `observatory-door` to AlolaHokulaniObservatory `mat`
  - spots: `bus-stop`
- **AlolaMountHokulani_Top_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaMountHokulani_Top `pokemon-center-door`

### Hokulani Observatory
The notes count: Entrance 2 items, 0 trainers; Observatory 3 items, 1 trainers; Trial Site 3 items, 0 trainers.
- **AlolaHokulaniObservatory** hall 22x14, AlolaStargaze: a rock from space on a stand
  - doors: `mat` to AlolaMountHokulani_Top `observatory-door`; `corridor-door` to AlolaHokulaniObservatory_Corridor `mat`; `yard-door` to AlolaHokulaniObservatory_Yard `way-in`
- **AlolaHokulaniObservatory_Corridor** hall 22x10, AlolaStargaze: blue lamps in the floor
  - doors: `mat` to AlolaHokulaniObservatory `corridor-door`; `dome-door` to AlolaHokulaniObservatory_Corridor_Dome `mat`; `machine-room-door` to AlolaHokulaniObservatory_Corridor_MachineRoom `mat`
- **AlolaHokulaniObservatory_Corridor_Dome** hall 24x20, AlolaStardome: a telescope one could live in
  - doors: `mat` to AlolaHokulaniObservatory_Corridor `dome-door`
- **AlolaHokulaniObservatory_Corridor_MachineRoom** hall 15x12, AlolaStargaze: a machine made of five other machines
  - doors: `mat` to AlolaHokulaniObservatory_Corridor `machine-room-door`
- **AlolaHokulaniObservatory_Yard** town 24x16, AlolaCrag: a fenced lawn with four puzzles laid in the ground
  - holds: four puzzles in the ground; the fence
  - doors: `way-in` to AlolaHokulaniObservatory `yard-door`

### Route 11
The notes count: 8 items, 5 trainers.
- **AlolaRoute11** route 62x26, AlolaGarden: a tunnel of bamboo, green on both sides
  - holds: a stand of bamboo in the middle, a disc inside it; mushrooms at both ends; the captain's gate E
  - up: AlolaMalieCity, 30-32 on sand path, offset 0
  - right: AlolaRoute12, 11-13 on sand path, offset 4
  - choke guzma1: `choke-guzma1`, 3 wide, at the way right to AlolaRoute12

### Route 12
The notes count: 6 items, 8 trainers.
- **AlolaRoute12** route 46x76, AlolaRust: orange rock and wrecked cars, red dust on all of it
  - holds: strips of rubble (D); a ring of grass SE; a find by the southernmost rock; wrecked cars; two ways S to the beaches
  - left: AlolaRoute11, 7-9 on sand path, offset -4
  - left: AlolaBlushMountain, 32-34 on sand path, offset 22
  - left: AlolaRoute13, 60-62 on sand path, offset 48
  - down: AlolaSecludedShore, 6-9 on sand path, offset -24
  - down: AlolaUlaulaBeach, 30-33 on sand path, offset 20
  - choke mudsdale: `choke-mudsdale`, 3 wide, at the way left to AlolaRoute13
  - choke mudsdale: `choke-mudsdale-blush`, 3 wide, at the way left to AlolaBlushMountain

### Blush Mountain
The notes count: 5 items, 2 trainers.
- **AlolaBlushMountain** wild place 38x26, AlolaRust: pipes and steam on red rock, CHARJABUG on the wires
  - holds: the power station; a truck; pipes and vents; a stone SW; a photo spot
  - right: AlolaRoute12, 10-12 on sand path, offset -22
  - doors: `power-station-door` to AlolaBlushMountain_PowerStation `mat`
- **AlolaBlushMountain_PowerStation** hall 28x18, AlolaTurbines: three turbines that turn by the breath of the mountain
  - doors: `mat` to AlolaBlushMountain `power-station-door`

## Batch 10 (19 maps)

### Secluded Shore
The notes count: 13 items, 2 trainers.
- **AlolaSecludedShore** coast 44x26, AlolaStrand: a pale cove under orange cliffs, a man and his SLOWPOKE the only ones there
  - holds: a berry tree E; the man and his SLOWPOKE
  - up: AlolaRoute12, 30-33 on sand path, offset 24

### Ula'ula Beach
- **AlolaUlaulaBeach** coast 48x26, AlolaStrand: orange cliffs, surf huts and a rack of boards, one wave along the whole of it
  - holds: two huts and the rack; where MANTINE lands; a find W; a bottle
  - up: AlolaRoute12, 10-13 on sand path, offset -20
  - doors: `surf-shop-door` to AlolaUlaulaBeach_SurfShop `mat`; `tutors-hut-door` to AlolaUlaulaBeach_TutorsHut `mat`
  - spots: `mantine`
- **AlolaUlaulaBeach_SurfShop** mart 9x8, AlolaShop, shares `LAYOUT_ALOLA_ROOM_SURF_HUT`: boards along the wall and wet footprints on the floor
  - doors: `mat` to AlolaUlaulaBeach `surf-shop-door`
- **AlolaUlaulaBeach_TutorsHut** mart 9x8, AlolaShop: a wheel of prizes
  - doors: `mat` to AlolaUlaulaBeach `tutors-hut-door`

### Route 13
The notes count: 8 items, 0 trainers.
- **AlolaRoute13** route 74x28, AlolaCape: a cove with one parked truck and a motel sign that buzzes
  - holds: a pool with reeds and a stone; the cove; the motel, four doors; trailers, a man at the northernmost; the desert's gate N; a photo spot
  - right: AlolaRoute12, 12-14 on sand path, offset -48
  - left: AlolaTapuVillage, 12-15 on sand path, offset -2
  - doors: `motel-room1-door` to AlolaRoute13_MotelRoom1 `mat`; `motel-room2-door` to AlolaRoute13_MotelRoom2 `mat`; `motel-room3-door` to AlolaRoute13_MotelRoom3 `mat`; `motel-room4-door` to AlolaRoute13_MotelRoom4 `mat`; `desert-gate` to AlolaHainaDesert `south`
  - choke acerola: `choke-acerola-desert`, 2 wide, at the door desert-gate
- **AlolaRoute13_MotelRoom1** house 9x8, AlolaMotel: LOOKER's last room: string across a map
  - doors: `mat` to AlolaRoute13 `motel-room1-door`
- **AlolaRoute13_MotelRoom2** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute13 `motel-room2-door`
- **AlolaRoute13_MotelRoom3** house 9x8, AlolaMotel: a hiker's boots full of sand
  - doors: `mat` to AlolaRoute13 `motel-room3-door`
- **AlolaRoute13_MotelRoom4** house 9x8, AlolaMotel, shares `LAYOUT_ALOLA_ROOM_MOTEL_ROOM`: a lilac bedspread, a lamp, a rattling cooler
  - doors: `mat` to AlolaRoute13 `motel-room4-door`

### Haina Desert
The notes count: 9 items, 0 trainers.
- **AlolaHainaDesert** wild place 32x24, AlolaDesert: half-buried pillars, and two stones on the north heap
  - holds: stones on their heap at the right side out; a find E; wind that hides the ways; half-buried pillars
  - doors: `south` to AlolaRoute13 `desert-gate`; `north` to AlolaHainaDesert_Second `south`; `east` to AlolaHainaDesert `west`; `west` to AlolaHainaDesert `east`
- **AlolaHainaDesert_Second** wild place 32x24, AlolaDesert: a wind that rubs out your steps, one stone on the east heap
  - holds: stones on their heap at the right side out; a find off the way
  - doors: `south` to AlolaHainaDesert `north`; `east` to AlolaHainaDesert_Third `west`; `north` to AlolaHainaDesert_Second `west`; `west` to AlolaHainaDesert_Second `north`
- **AlolaHainaDesert_Third** wild place 32x24, AlolaDesert: a dune with a doorway in it, four stones on the north heap
  - holds: stones on their heap at the right side out; the S hollow's way (D); a find off the way
  - doors: `west` to AlolaHainaDesert_Second `east`; `north` to AlolaHainaDesert_Fourth `south`; `south` to AlolaHainaDesert_SouthHollow `north`
- **AlolaHainaDesert_Fourth** wild place 32x24, AlolaDesert: a ring of pillars, three stones on the east heap
  - holds: stones on their heap at the right side out; the door of the ruins N; the W hollow's way (D)
  - doors: `south` to AlolaHainaDesert_Third `north`; `east` to AlolaHainaDesert_EastHollow `west`; `west` to AlolaHainaDesert_WestHollow `east`; `north` to AlolaRuinsOfAbundance `mat`
- **AlolaHainaDesert_WestHollow** wild place 20x16, AlolaDesert: something fallen from the sky in a black ring
  - holds: a treasure from the sky
  - doors: `east` to AlolaHainaDesert_Fourth `west`
- **AlolaHainaDesert_SouthHollow** wild place 20x16, AlolaDesert: a caravan the sand has eaten
  - holds: a disc
  - doors: `north` to AlolaHainaDesert_Third `south`
- **AlolaHainaDesert_EastHollow** wild place 22x16, AlolaDesert: a stand of violet stone out of the wind
  - holds: the stand with its crystal
  - doors: `west` to AlolaHainaDesert_Fourth `east`
  - spots: `pedestal`

### Ruins of Abundance
- **AlolaRuinsOfAbundance** cave 22x18, AlolaRuin: a hall half full of sand, a red line under it
  - holds: blocks and holes; sand on half the floor; a carved wall
  - doors: `mat` to AlolaHainaDesert_Fourth `north`; `inner-door` to AlolaRuinsOfAbundance_Inner `mat`
- **AlolaRuinsOfAbundance_Inner** cave 15x20, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_INNER`: three heavy stones on a floor of old carvings
  - doors: `mat` to AlolaRuinsOfAbundance `inner-door`; `altar-door` to AlolaRuinsOfAbundance_Altar `mat`
- **AlolaRuinsOfAbundance_Altar** cave 15x12, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_ALTAR`: an altar under a crack of daylight
  - doors: `mat` to AlolaRuinsOfAbundance_Inner `altar-door`

## Batch 11 (21 maps)

### Tapu Village
The notes count: 3 items, 1 trainers.
- **AlolaTapuVillage** town 46x30, AlolaWaste: square foundations with nothing on them, snow on the mountain behind
  - holds: stone foundations with nothing on them; boulders and the line of snow N; the lift N; the CENTER; the barrier W
  - right: AlolaRoute13, 14-17 on sand path, offset 2
  - down: AlolaRoute14, 18-21 on sand path, offset -4
  - left: AlolaRoute15, 8-10 on sand path, offset -14
  - doors: `pokemon-center-door` to AlolaTapuVillage_PokemonCenter `mat`; `west-house-door` to AlolaTapuVillage_WestHouse `mat`; `east-house-door` to AlolaTapuVillage_EastHouse `mat`; `lanakila-lift` to AlolaMountLanakila `lift`
  - choke acerola: `choke-acerola`, 3 wide, at the way left to AlolaRoute15
  - choke hapu: `choke-hapu`, 2 wide, at the door lanakila-lift
  - spots: `fly-landing`
- **AlolaTapuVillage_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaTapuVillage `pokemon-center-door`
- **AlolaTapuVillage_WestHouse** [ours] house 11x9, AlolaRoomsSea: a map of the village as it was
  - ours: the notes say that a few houses are left; which, and what is in them, is ours
  - doors: `mat` to AlolaTapuVillage `west-house-door`
- **AlolaTapuVillage_EastHouse** [ours] house 9x8, AlolaRoomsSea: straw mats, paper screens and a window full of grey sea
  - ours: the notes say that a few houses are left; which, and what is in them, is ours
  - doors: `mat` to AlolaTapuVillage `east-house-door`

### Route 14
The notes count: 9 items, 4 trainers.
- **AlolaRoute14** route 46x26, AlolaWaste: black sand, grey sea, a trolley on its side
  - holds: sunk walls; a stone platform with a disc; a cracked road up to the shop, a find by it; one more E; wet sand for a SANDYGAST
  - up: AlolaTapuVillage, 22-25 on sand path, offset 4
  - doors: `megamart-door` to AlolaThriftyMegamart `mat`

### Thrifty Megamart ruin
The notes count: 1 items, 0 trainers.
- **AlolaThriftyMegamart** hall 30x20, AlolaDeadmart: six dead aisles, and one trolley that moves
  - holds: shelves in six aisles; the trolley that moves; the door of the back room N; a photo spot
  - doors: `mat` to AlolaRoute14 `megamart-door`; `back-room-door` to AlolaThriftyMegamart_BackRoom `mat`
- **AlolaThriftyMegamart_BackRoom** house 15x11, AlolaDeadmart: pictures of PIKACHU from wall to wall
  - doors: `mat` to AlolaThriftyMegamart `back-room-door`

### Route 15
The notes count: 8 items, 10 trainers.
- **AlolaRoute15** route 80x44, AlolaHeadland: green islets in a ring of rocks, a white house on the far shore
  - holds: the first beach, GRIMSLEY on it; an islet with a surf hut and a disc (L); rocks in the water (S); the raft's gap; a trainer on the far shore
  - right: AlolaTapuVillage, 22-24 on sand path, offset 14
  - up: AlolaAetherHouse, 46-49 on sand path, offset 32
  - up: AlolaRoute16, 10-12 on sea, offset -8
  - choke plumeria2: `choke-plumeria2-raft`, 3 wide, at the way up to AlolaRoute16

### Aether House
The notes count: 4 items, 3 trainers.
- **AlolaAetherHouse** town 34x32, AlolaHeadland: a white house with teal eaves and a swing before it
  - holds: a grassy point; the swing; the path behind the house to N and W
  - down: AlolaRoute15, 14-17 on sand path, offset -32
  - left: AlolaRoute16, 3-5 on sand path, offset -18 (Route 16 lies NW of the house and touches Route 15 as well: the path goes W behind the house, then N on Route 16's own ground)
  - doors: `hall-door` to AlolaAetherHouse_Hall `mat`
  - choke plumeria2: `choke-plumeria2`, 3 wide, at the way left to AlolaRoute16
- **AlolaAetherHouse_Hall** house 22x12, AlolaAetherHome: low tables, crayons, a drawing of ACEROLA with a crown
  - doors: `mat` to AlolaAetherHouse `hall-door`; `kitchen-door` to AlolaAetherHouse_Hall_Kitchen `mat`; `acerolas-room-door` to AlolaAetherHouse_Hall_AcerolasRoom `mat`; `back-room-door` to AlolaAetherHouse_Hall_BackRoom `mat`
  - choke guzma2: `choke-guzma2`, 1 wide, at the door back-room-door
- **AlolaAetherHouse_Hall_Kitchen** house 11x8, AlolaAetherHome: one big pot and nine small bowls
  - doors: `mat` to AlolaAetherHouse_Hall `kitchen-door`
- **AlolaAetherHouse_Hall_AcerolasRoom** house 11x8, AlolaAetherHome: a family tree with its top in gold
  - doors: `mat` to AlolaAetherHouse_Hall `acerolas-room-door`
- **AlolaAetherHouse_Hall_BackRoom** house 11x8, AlolaAetherHome: two small beds and a basket for a YUNGOOS
  - doors: `mat` to AlolaAetherHouse_Hall `back-room-door`

### Route 16
The notes count: 13 items, 4 trainers.
- **AlolaRoute16** route 40x50, AlolaHeadland: a road up out of the rain mist to a white trailer
  - holds: a stair of planks; the CENTER with a berry tree W; the trailer with its wires, a disc behind it; a find E; a place to fish
  - down: AlolaRoute15, 18-20 on sea, offset 8
  - right: AlolaAetherHouse, 21-23 on sand path, offset 18 (Route 16 lies NW of the house and touches Route 15 as well: the path goes W behind the house, then N on Route 16's own ground)
  - up: AlolaUlaulaMeadow, 16-19 on sand path, offset -6
  - doors: `pokemon-center-door` to AlolaRoute16_PokemonCenter `mat`; `aether-trailer-door` to AlolaRoute16_AetherTrailer `mat`
  - spots: `fly-landing`
- **AlolaRoute16_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaRoute16 `pokemon-center-door`
- **AlolaRoute16_AetherTrailer** house 13x7, AlolaAetherHome, shares `LAYOUT_ALOLA_ROOM_TRAILER`: jars and lamps, and a chair for visitors
  - doors: `mat` to AlolaRoute16 `aether-trailer-door`

### Ula'ula Meadow
The notes count: 5 items, 5 trainers.
- **AlolaUlaulaMeadow** wild place 46x34, AlolaMeadowUlaula: boardwalks on two heights over red flowers
  - holds: boardwalks on two heights; red flowers; a find off the upper boards; a photo spot
  - down: AlolaRoute16, 22-25 on sand path, offset 6
  - right: AlolaLakeOfTheMoone, 12-14 on sand path, offset -10
  - up: AlolaRoute17, 16-19 on sand path, offset -4

### The lake of the Sunne or Moone
The notes count: Room 1 1 items, 0 trainers; Pedestal 1 items, 0 trainers.
- **AlolaLakeOfTheMoone** coast 42x40, AlolaAltar: a stone temple in the middle of dark still water
  - holds: the temple in the water and the causeway to it; two beasts of stone; dark still water
  - left: AlolaUlaulaMeadow, 22-24 on sand path, offset 10
  - doors: `temple-door` to AlolaLakeOfTheMoone_Temple `mat`
- **AlolaLakeOfTheMoone_Temple** cave 15x12, AlolaRuin: a tablet about the beast that ate the light
  - holds: a disc NE; the tablet
  - doors: `mat` to AlolaLakeOfTheMoone `temple-door`; `upper-room-door` to AlolaLakeOfTheMoone_Temple_UpperRoom `mat`
- **AlolaLakeOfTheMoone_Temple_UpperRoom** [ours] cave 15x12, AlolaRuin: moon and sun cut into one stone
  - ours: the notes speak of a first room and of the pedestal; the room between them is ours
  - holds: the stone of sun and moon
  - doors: `mat` to AlolaLakeOfTheMoone_Temple `upper-room-door`; `pedestal-door` to AlolaLakeOfTheMoone_Pedestal `way-in`
- **AlolaLakeOfTheMoone_Pedestal** wild place 22x14, AlolaAltar: an open stand with the whole lake under it
  - holds: the pedestal
  - doors: `way-in` to AlolaLakeOfTheMoone_Temple_UpperRoom `pedestal-door`
  - spots: `pedestal`

## Batch 12 (15 maps)

### Route 17
The notes count: 12 items, 1 trainers.
- **AlolaRoute17** route 46x44, AlolaRain: a high painted wall at the end of a road in the rain
  - holds: the police box by the way in; wet cliffs with one-way ledges E; a stream; a find under a lamp; a berry tree past the gate; the wall N and its one door
  - down: AlolaUlaulaMeadow, 20-23 on sand path, offset 4
  - up: AlolaPoTown, 20-21 on dark wet cobbles with a kerb, offset 0
  - doors: `police-box-door` to AlolaRoute17_PoliceBox `mat`
  - choke podoor: `choke-podoor`, 2 wide, at the way up to AlolaPoTown
- **AlolaRoute17_PoliceBox** house 11x9, KalosOffice: a sofa, a television, and more A-MEOWTH than chairs
  - doors: `mat` to AlolaRoute17 `police-box-door`

### Po Town
The notes count: 7 items, 3 trainers.
- **AlolaPoTown** town 46x46, AlolaPo: a rich street gone bad: paint on the walls, junk across the road, no water in the pool
  - holds: three barricades, each with a way round: a hole in the hedge W, the garden E, the wrecked house; the empty pool W of the mansion with a stone in it; a yellow truck; finds SE and in the E garden; the mansion N
  - down: AlolaRoute17, 20-21 on dark wet cobbles with a kerb, offset 0
  - doors: `pokemon-center-door` to AlolaPoTown_PokemonCenter `mat`; `wrecked-house-door` to AlolaPoTown_WreckedHouse `mat`; `shady-house-door` to AlolaShadyHouse `mat`
  - spots: `fly-landing`
- **AlolaPoTown_PokemonCenter** house 15x10, AlolaShadycenter: the nurse's desk, two grunts behind it, no lights
  - doors: `mat` to AlolaPoTown `pokemon-center-door`
- **AlolaPoTown_WreckedHouse** house 11x9, AlolaShadyhouse: a front door and a hole in the wall across from it
  - doors: `mat` to AlolaPoTown `wrecked-house-door`

### Shady House
The notes count: 1F 0 items, 1 trainers; 1F Room 1 1 items, 0 trainers; 1F Room 2 1 items, 0 trainers; 1F Room 3 0 items, 1 trainers; 1F Room 4 1 items, 0 trainers; 2F 0 items, 1 trainers; 2F Room 1 1 items, 0 trainers; 2F Room 2 0 items, 1 trainers; 2F Room 3 1 items, 1 trainers; Balcony 1 items, 1 trainers; Guzma's Room 1 items, 1 trainers.
- **AlolaShadyHouse** hall 30x18, AlolaShadyhouse: a chandelier on the floor and a stair broken in two
  - doors: `mat` to AlolaPoTown `shady-house-door`; `north-west-room-door` to AlolaShadyHouse_NorthWestRoom `mat`; `kitchen-door` to AlolaShadyHouse_Kitchen `mat`; `bedroom-door` to AlolaShadyHouse_Bedroom `mat`; `stairs` to AlolaShadyHouse_2F `stairs`
- **AlolaShadyHouse_NorthWestRoom** house 11x8, AlolaShadyrooms: a note on a dart board
  - doors: `mat` to AlolaShadyHouse `north-west-room-door`
- **AlolaShadyHouse_Kitchen** house 11x8, AlolaShadyrooms: forty empty cans of cocoa
  - doors: `mat` to AlolaShadyHouse `kitchen-door`
- **AlolaShadyHouse_Bedroom** house 11x8, AlolaShadyrooms: three beds and one pillow
  - doors: `mat` to AlolaShadyHouse `bedroom-door`
- **AlolaShadyHouse_2F** hall 30x10, AlolaShadyhouse: a corridor with its carpet torn off
  - doors: `stairs` to AlolaShadyHouse `stairs`; `south-west-room-door` to AlolaShadyHouse_2F_SouthWestRoom `mat`; `bedroom-door` to AlolaShadyHouse_2F_Bedroom `mat`; `monitor-room-door` to AlolaShadyHouse_2F_MonitorRoom `mat`; `balcony-door` to AlolaShadyHouse_2F_Balcony `mat`
- **AlolaShadyHouse_2F_SouthWestRoom** house 11x8, AlolaShadyrooms: a poster with one POKéMON kissed on the nose
  - doors: `mat` to AlolaShadyHouse_2F `south-west-room-door`
- **AlolaShadyHouse_2F_Bedroom** house 11x8, AlolaShadyrooms: a chest under a heap of black shirts
  - doors: `mat` to AlolaShadyHouse_2F `bedroom-door`
- **AlolaShadyHouse_2F_MonitorRoom** house 11x8, AlolaShadyrooms: a wall of televisions, all showing rain
  - doors: `mat` to AlolaShadyHouse_2F `monitor-room-door`
- **AlolaShadyHouse_2F_Balcony** town 20x8, AlolaPo: a grunt with one question, and the street below
  - holds: the grunt with one question; a find; the door to GUZMA
  - doors: `mat` to AlolaShadyHouse_2F `balcony-door`; `guzmas-room-door` to AlolaShadyHouse_2F_Balcony_GuzmasRoom `mat`
- **AlolaShadyHouse_2F_Balcony_GuzmasRoom** house 22x12, AlolaShadyrooms: a throne of junk under purple light
  - doors: `mat` to AlolaShadyHouse_2F_Balcony `guzmas-room-door`

## Batch 13 (19 maps)

### Seafolk Village
The notes count: 13 items, 3 trainers.
- **AlolaSeafolkVillage** town 62x42, AlolaSeafolk: a village of boats shaped like fish, tied to a fan of piers
  - holds: the CENTER's boat at the N end; HUNTAIL SW, STEELIX W with its rear deck, WHISCASH; the ferry; the rowing boat, the chief on the pier beside it; the workshop of MAGEARNA
  - up: AlolaPoniWilds, 26-29 on sand path, offset 0
  - doors: `pokemon-center-door` to AlolaSeafolkVillage_PokemonCenter `mat`; `huntail-boat-door` to AlolaSeafolkVillage_HuntailBoat `mat`; `steelix-boat-door` to AlolaSeafolkVillage_SteelixBoat `mat`; `whiscash-boat-door` to AlolaSeafolkVillage_WhiscashBoat `mat`; `boat-builders-workshop-door` to AlolaSeafolkVillage_BoatBuildersWorkshop `mat`
  - choke ultra: `choke-ultra`, 1 wide, at the door whiscash-boat-door
  - choke hope: `choke-hope`, 2 wide, at a link: boat
  - spots: `ferry`, `fly-landing`, `rowing-boat`
- **AlolaSeafolkVillage_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the same room as everywhere, on purpose: its boat is a thing of the map outside
  - doors: `mat` to AlolaSeafolkVillage `pokemon-center-door`
- **AlolaSeafolkVillage_HuntailBoat** house 13x9, AlolaBoats: a trader's hold, a stone wing hanging from the beams
  - doors: `mat` to AlolaSeafolkVillage `huntail-boat-door`
- **AlolaSeafolkVillage_SteelixBoat** house 17x11, AlolaBoats: noodles by the metre, steam on the round windows
  - doors: `mat` to AlolaSeafolkVillage `steelix-boat-door`; `rear-deck-door` to AlolaSeafolkVillage_SteelixBoat_RearDeck `mat`
- **AlolaSeafolkVillage_SteelixBoat_RearDeck** town 13x9, AlolaSeafolk: a hole in the deck to fish through
  - holds: the hole to fish through
  - doors: `mat` to AlolaSeafolkVillage_SteelixBoat `rear-deck-door`
- **AlolaSeafolkVillage_WhiscashBoat** house 15x11, AlolaBoats: paint on the floor, the walls, the ceiling and MINA
  - doors: `mat` to AlolaSeafolkVillage `whiscash-boat-door`
- **AlolaSeafolkVillage_BoatBuildersWorkshop** [ours] house 13x10, AlolaBoatyard: a hull half built, and something round and small asleep under a sheet
  - ours: the home of MAGEARNA; that it is a workshop here is the choice the notes made, marked ours there
  - doors: `mat` to AlolaSeafolkVillage `boat-builders-workshop-door`

### Poni Wilds
The notes count: 30 items, 7 trainers.
- **AlolaPoniWilds** wild place 88x44, AlolaBreaker: violet rock and a road nobody has mended, the sea below
  - holds: a short ramp, a stone at its end; a couple on the cliff; three berry trees; a find E; sand W; a find over the water (L)
  - down: AlolaSeafolkVillage, 26-29 on sand path, offset 0
  - left: AlolaPoniBeach, 18-22 on sand path, offset 4
  - right: AlolaAncientPoniPath, 24-27 on sand path, offset 2

### Poni Beach
The notes count: 5 items, 0 trainers.
- **AlolaPoniBeach** coast 38x34, AlolaStrandPoni: violet cliffs round a score board for the best wave
  - holds: a board with a find behind it; two rocks; a find at the top of the beach; the hut; where MANTINE lands
  - right: AlolaPoniWilds, 14-18 on sand path, offset -4
  - doors: `surf-hut-door` to AlolaPoniBeach_SurfHut `mat`
  - spots: `mantine`
- **AlolaPoniBeach_SurfHut** [ours] mart 9x8, AlolaShop: nobody at the counter, and the best times of the year on the wall
  - ours: the notes are unsure of this hut themselves and mark it ours
  - doors: `mat` to AlolaPoniBeach `surf-hut-door`

### Ancient Poni Path
The notes count: 28 items, 3 trainers.
- **AlolaAncientPoniPath** wild place 62x44, AlolaCanyonPoni: broken pillars on both sides, a farm with MUDSDALE among them
  - holds: HAPU's farm with yard, well and paddock; a ledge with a disc that only the Breaker Coast's ramp reaches; a find by the NE pillar; grass S; a find over the water (L); the old gate N; HAPU's fence NE
  - left: AlolaPoniWilds, 22-25 on sand path, offset -2
  - right: AlolaPoniBreakerCoast, 33-35 on sand path, offset 16
  - up: AlolaVastPoniCanyon, 24-26 on old paving of great flat stones, offset 8
  - up: AlolaPoniGrove, 54-56 on sand path, offset 44
  - doors: `hapus-house-door` to AlolaAncientPoniPath_HapusHouse `mat`
  - choke lastgrunts: `choke-lastgrunts`, 3 wide, at the way up to AlolaVastPoniCanyon
  - choke league: `choke-league`, 3 wide, at the way up to AlolaPoniGrove
- **AlolaAncientPoniPath_HapusHouse** house 15x10, AlolaRoomsSea: a stable and a kitchen in one room
  - doors: `mat` to AlolaAncientPoniPath `hapus-house-door`

### Poni Breaker Coast
The notes count: 4 items, 4 trainers.
- **AlolaPoniBreakerCoast** coast 50x32, AlolaBreaker: white water on violet rocks, two statues looking at each other
  - holds: the ramp to the Ancient Path's ledge; a rock that spouts; two statues that look at each other, a find between them; a pair of trainers side by side; the door of the ruins
  - left: AlolaAncientPoniPath, 17-19 on sand path, offset -16
  - doors: `ruins-door` to AlolaRuinsOfHope `mat`

### Ruins of Hope
- **AlolaRuinsOfHope** cave 22x20, AlolaRuin: water running down the walls, a violet line under it
  - holds: three blocks and three holes; water on the walls
  - doors: `mat` to AlolaPoniBreakerCoast `ruins-door`; `inner-door` to AlolaRuinsOfHope_Inner `mat`
- **AlolaRuinsOfHope_Inner** cave 15x20, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_INNER`: three heavy stones on a floor of old carvings
  - doors: `mat` to AlolaRuinsOfHope `inner-door`; `altar-door` to AlolaRuinsOfHope_Altar `mat`
- **AlolaRuinsOfHope_Altar** cave 15x12, AlolaRuin, shares `LAYOUT_ALOLA_ROOM_RUIN_ALTAR`: an altar under a crack of daylight
  - doors: `mat` to AlolaRuinsOfHope_Inner `altar-door`

### Exeggutor Island
The notes count: 6 items, 1 trainers.
- **AlolaExeggutorIsland** coast 46x52, AlolaJunglePoni: palms on a hill, and then one of them walks away
  - holds: a find N; the cave of the rain SW; red flowers; a find behind rocks (T); the flute stand at the foot of the broken steps; the broken steps, which only the necks of the EXEGGUTOR reach
  - up: AlolaExeggutorIsland_Top, 14-15 on sand path, offset 4
  - doors: `rain-cave-door` to AlolaExeggutorIsland_RainCave `mat`
  - choke mina: `choke-mina`, 2 wide, at the way up to AlolaExeggutorIsland_Top
  - spots: `flute-stand`, `rowing-boat`
- **AlolaExeggutorIsland_Top** coast 26x22, AlolaJunglePoni: a round lawn high over the sea, necks swaying at its edge: here HAPU tries you
  - holds: a round lawn for HAPU's trial; necks of EXEGGUTOR at the edge; no way down but the necks
  - down: AlolaExeggutorIsland, 10-11 on sand path, offset -4
- **AlolaExeggutorIsland_RainCave** cave 14x11, AlolaCaveRain: a curtain of rain before a dry corner
  - colour: jungle green-grey
  - holds: two places to sit; rain in the door
  - doors: `mat` to AlolaExeggutorIsland `rain-cave-door`

## Batch 14 (14 maps)

### Vast Poni Canyon
The notes count: Main Area 3 items, 2 trainers; Inside 4 items, 4 trainers; Top 8 items, 6 trainers; 2F 2 items, 3 trainers; 2F Deep 1 items, 0 trainers; 3F 3 items, 1 trainers; Under Tree 1 items, 1 trainers; B1F 2 items, 2 trainers; Trial Site 2 items, 0 trainers.
- **AlolaVastPoniCanyon** wild place 36x34, AlolaCanyon: walls of gold so high that the path is dark at noon
  - holds: room for a fight; the way N to the cave
  - down: AlolaAncientPoniPath, 16-18 on old paving of great flat stones, offset -8
  - doors: `cave-mouth` to AlolaVastPoniCanyon_FirstCave `south-mouth`
- **AlolaVastPoniCanyon_FirstCave** cave 46x28, AlolaCaveGold: bridges of thin planks over blue light
  - colour: orange-gold with blue crystals and dark blue water
  - holds: plank bridges; rocks (T); one-way ledges
  - doors: `south-mouth` to AlolaVastPoniCanyon `cave-mouth`; `north-mouth` to AlolaVastPoniCanyon_Shelves `first-shelf`
- **AlolaVastPoniCanyon_Shelves** wild place 70x44, AlolaCanyon: five shelves of gold rock, bridges between some and not between others
  - holds: shelves cut off from each other; a hidden find up the big ramp; a photo spot; where MINA stands; five cave doors
  - doors: `first-shelf` to AlolaVastPoniCanyon_FirstCave `north-mouth`; `second-shelf` to AlolaVastPoniCanyon_2F `south-mouth`; `third-shelf` to AlolaVastPoniCanyon_2F `north-mouth`; `third-shelf-cave` to AlolaVastPoniCanyon_2FDeep `south-mouth`; `fourth-shelf` to AlolaVastPoniCanyon_3F `south-mouth`; `roots` to AlolaVastPoniCanyon_UnderTheTree `roots`
- **AlolaVastPoniCanyon_2F** cave 46x28, AlolaCaveGold: slots so narrow that you go through sideways
  - colour: orange-gold with blue crystals and dark blue water
  - holds: slots one goes through sideways; a pocket with a disc (D)
  - doors: `south-mouth` to AlolaVastPoniCanyon_Shelves `second-shelf`; `north-mouth` to AlolaVastPoniCanyon_Shelves `third-shelf`
- **AlolaVastPoniCanyon_2FDeep** cave 32x24, AlolaCaveGold: holes in the floor, and blocks that fit them
  - colour: orange-gold with blue crystals and dark blue water
  - holds: blocks and their holes (M); a find beside the first block
  - doors: `south-mouth` to AlolaVastPoniCanyon_Shelves `third-shelf-cave`; `stairs` to AlolaVastPoniCanyon_3F `stairs`
- **AlolaVastPoniCanyon_3F** cave 32x24, AlolaCaveGold: crystals that ring when you walk
  - colour: orange-gold with blue crystals and dark blue water
  - holds: crystals; a hollow of vines with a disc; the S mouth, a ball outside it
  - doors: `stairs` to AlolaVastPoniCanyon_2FDeep `stairs`; `south-mouth` to AlolaVastPoniCanyon_Shelves `fourth-shelf`
- **AlolaVastPoniCanyon_UnderTheTree** wild place 34x30, AlolaCanyon: a tree whose roots are the only bridge
  - holds: roots to cross; the hole down to the lake; the bridge W, three of the squad on it; a hidden find above the tree
  - doors: `roots` to AlolaVastPoniCanyon_Shelves `roots`; `lake-hole` to AlolaVastPoniCanyon_Lake `stairs`; `bridge` to AlolaVastPoniCanyon_TrialCorridor `bridge`
- **AlolaVastPoniCanyon_Lake** cave 46x30, AlolaCaveGold: a black lake with an island in two of its corners
  - colour: orange-gold with blue crystals and dark blue water
  - holds: an island NW with a find and one SW with a disc (S); two more finds on the shore
  - doors: `stairs` to AlolaVastPoniCanyon_UnderTheTree `lake-hole`
- **AlolaVastPoniCanyon_TrialCorridor** wild place 18x34, AlolaCanyon: prayer stones on both sides, something moving behind them
  - holds: a first alcove with a disc; prayer stones; four places for what jumps out
  - up: AlolaVastPoniCanyon_TrialBowl, 7-9 on old paving of great flat stones, offset -4
  - doors: `bridge` to AlolaVastPoniCanyon_UnderTheTree `bridge`
- **AlolaVastPoniCanyon_TrialBowl** wild place 26x20, AlolaCanyon: a round floor of rock with one stand
  - holds: the stand; room for the totem; the gate N
  - down: AlolaVastPoniCanyon_TrialCorridor, 11-13 on old paving of great flat stones, offset 4
  - up: AlolaAltarOfTheSunne, 11-13 on old paving of great flat stones, offset 0
  - choke canyon: `choke-canyon`, 3 wide, at the way up to AlolaAltarOfTheSunne
  - spots: `totem-stand`

### Altar
The notes count: Altar 1 items, 0 trainers.
- **AlolaAltarOfTheSunne** wild place 26x30, AlolaAltar: one long white stair up to a disc of the sun, blue water in the lines of the stone
  - holds: the long stair; two flute stands; an open platform that takes a fight; the edge where the hole opens
  - down: AlolaVastPoniCanyon_TrialBowl, 11-13 on white stairs, any width and length, offset 0
  - choke dusk: `choke-dusk`, 1 wide, at a link: hole
  - spots: `flute-stand-moon`, `flute-stand-sun`, `hole`
- **AlolaMirroredAltar** wild place 26x30, AlolaAltarNight: the same stair by night, a disc of the moon, somebody already sitting there
  - holds: the same platform; one flute stand; the hole back; room for the other child of the stars
  - spots: `landing`

### Ultra Megalopolis
- **AlolaUltraMegalopolis** city 24x52, AlolaMegalo: a black city lit in blue-white and violet, slim towers, and one huge tower full of light
  - holds: the road N to the tower; four people of the city beside it; where the hole lets you out
  - doors: `tower-door` to AlolaMegaloTower `mat`
  - spots: `landing`

### Megalo Tower
- **AlolaMegaloTower** hall 24x42, AlolaMegaloHall: ramps up a black tower, a white sky on the roof
  - doors: `mat` to AlolaUltraMegalopolis `tower-door`

## Batch 15 (18 maps)

### Mount Lanakila
The notes count: Main Area 1 items, 1 trainers; Mountainside 3 items, 1 trainers; West Room 3 items, 4 trainers; Outside 1 items, 4 trainers; Crater 4 items, 0 trainers; Cave 3 items, 6 trainers; Mid-Point 1 items, 0 trainers; High Mountainside 3 items, 1 trainers.
- **AlolaMountLanakila** wild place 28x20, AlolaSlope: a crane lift, and the first snow
  - holds: the lift; the first snow; a way up N
  - up: AlolaMountLanakila_Mountainside, 10-13 on trodden snow, offset -10
  - doors: `lift` to AlolaTapuVillage `lanakila-lift`
- **AlolaMountLanakila_Mountainside** wild place 48x34, AlolaPeak: brown rock turning white as you climb
  - holds: a find on each side of the path; ledges down; the cave's mouth; grass poking out of snow
  - down: AlolaMountLanakila, 20-23 on trodden snow, offset 10
  - doors: `cave-mouth` to AlolaMountLanakila_Cave `lower-mouth`
- **AlolaMountLanakila_Cave** cave 76x42, AlolaIceCave: pillars of blue ice, an icy rock among them
  - holds: ice to slide on, with two ways that end wrong; rubble (D) and rocks (T); the pedestal with its crystal; the icy rock; three ways out
  - doors: `lower-mouth` to AlolaMountLanakila_Mountainside `cave-mouth`; `west-hole` to AlolaMountLanakila_WestCave `east-hole`; `upper-mouth` to AlolaMountLanakila_MidPoint `cave-mouth`
  - spots: `icy-rock`, `pedestal`
- **AlolaMountLanakila_WestCave** cave 24x16, AlolaIceCave: a frozen fall one can see the lights through
  - holds: the frozen fall; a trainer and a find
  - doors: `east-hole` to AlolaMountLanakila_Cave `west-hole`
- **AlolaMountLanakila_MidPoint** wild place 32x18, AlolaPeak: a shelf in the wind with all four islands below
  - holds: a view over the islands with the photo spot; the path to the crater; a find
  - doors: `cave-mouth` to AlolaMountLanakila_Cave `upper-mouth`; `crater-path` to AlolaMountLanakila_Crater `way-in`
- **AlolaMountLanakila_Crater** wild place 24x20, AlolaLavaAkalaAsh: a black bowl, and something lying across the path that takes the light
  - holds: the bowl; the way on, closed by one who lies across it
  - doors: `way-in` to AlolaMountLanakila_MidPoint `crater-path`; `summit-path` to AlolaMountLanakila_OuterLedge `crater-path`
  - choke crater: `choke-crater`, 3 wide, at the door summit-path
- **AlolaMountLanakila_OuterLedge** wild place 24x18, AlolaPeak: a ledge behind the mountain where the sun comes back
  - holds: the crater's far side; the way back into the snow
  - left: AlolaMountLanakila_HighMountainside, 6-8 on trodden snow, offset -10
  - doors: `crater-path` to AlolaMountLanakila_Crater `summit-path`
- **AlolaMountLanakila_HighMountainside** wild place 34x30, AlolaPeak: deep snow, and flags beginning
  - holds: deep snow; finds off the path; the first flags
  - right: AlolaMountLanakila_OuterLedge, 16-18 on trodden snow, offset 10
  - up: AlolaMountLanakila_Plaza, 14-17 on trodden snow, offset 0

### Pokemon League
The notes count: League 0 items, 19 trainers.
- **AlolaMountLanakila_Plaza** town 36x26, AlolaPeak: a stair lined with flags up to a white and blue gate
  - holds: the stair with flags; the CENTER beside the League's door; room for GLADION or HAU
  - down: AlolaMountLanakila_HighMountainside, 14-17 on trodden snow, offset 0
  - doors: `pokemon-center-door` to AlolaMountLanakila_Plaza_PokemonCenter `mat`; `league-door` to AlolaPokemonLeague `mat`
  - spots: `fly-landing`
- **AlolaMountLanakila_Plaza_PokemonCenter** center 15x10, AlolaCenter, shares `LAYOUT_ALOLA_ROOM_CENTER`: the nurse in the middle, two shop counters right, the cafe left
  - doors: `mat` to AlolaMountLanakila_Plaza `pokemon-center-door`
- **AlolaPokemonLeague** hall 22x16, AlolaSummit: glass walls with the snow behind them
  - doors: `mat` to AlolaMountLanakila_Plaza `league-door`; `hub-door` to AlolaPokemonLeague_Hub `mat`
- **AlolaPokemonLeague_Hub** hall 24x18, AlolaSummit: a round room, four doors, a disc of light in the middle
  - doors: `mat` to AlolaPokemonLeague `hub-door`; `steel-chamber-door` to AlolaPokemonLeague_Hub_SteelChamber `mat`; `rock-chamber-door` to AlolaPokemonLeague_Hub_RockChamber `mat`; `ghost-chamber-door` to AlolaPokemonLeague_Hub_GhostChamber `mat`; `flying-chamber-door` to AlolaPokemonLeague_Hub_FlyingChamber `mat`; `throne-disc` to AlolaPokemonLeague_Hub_ThroneRoom `mat`
- **AlolaPokemonLeague_Hub_SteelChamber** gym 15x16, AlolaFourhalls: cogs turning behind polished plates
  - doors: `mat` to AlolaPokemonLeague_Hub `steel-chamber-door`
- **AlolaPokemonLeague_Hub_RockChamber** gym 15x16, AlolaFourhalls: a hall of pink crystal
  - doors: `mat` to AlolaPokemonLeague_Hub `rock-chamber-door`
- **AlolaPokemonLeague_Hub_GhostChamber** gym 15x16, AlolaFourhalls: a deep violet hall, candles that burn sideways
  - doors: `mat` to AlolaPokemonLeague_Hub `ghost-chamber-door`
- **AlolaPokemonLeague_Hub_FlyingChamber** gym 15x16, AlolaFourhalls: a platform so high that clouds go by
  - doors: `mat` to AlolaPokemonLeague_Hub `flying-chamber-door`
- **AlolaPokemonLeague_Hub_ThroneRoom** gym 24x22, AlolaSkythrone: five bright lanes that rise to a round dais with a throne, a yellow sky behind it
  - doors: `mat` to AlolaPokemonLeague_Hub `throne-disc`; `hall-of-fame-door` to AlolaPokemonLeague_Hub_ThroneRoom_HallOfFame `mat`
- **AlolaPokemonLeague_Hub_ThroneRoom_HallOfFame** [ours] hall 15x12, KalosLeague: a machine that remembers
  - ours: the notes name no such room; the engine needs one where the winners are written down
  - doors: `mat` to AlolaPokemonLeague_Hub_ThroneRoom `hall-of-fame-door`

## Batch 16 (12 maps)

### Poni Grove
The notes count: 4 items, 2 trainers.
- **AlolaPoniGrove** wild place 50x34, AlolaJunglePoni: a wood of black trunks, golden light between them
  - holds: a brook; stone steps; finds E; the net N or NE
  - down: AlolaAncientPoniPath, 10-12 on sand path, offset -44
  - up: AlolaPoniPlains, 24-26 on sand path, offset 2
  - choke grove: `choke-grove`, 3 wide, at the way up to AlolaPoniPlains

### Poni Plains
The notes count: 16 items, 6 trainers.
- **AlolaPoniPlains** wild place 76x58, AlolaPoni: golden grass over your head in the wind, one tree leaning on a cliff
  - holds: ledges; a sign in the middle; knolls W with a berry tree; the leaning tree W; the grotto in the NW corner; the police rope N
  - down: AlolaPoniGrove, 22-24 on sand path, offset -2
  - left: AlolaPoniMeadow, 18-19 on sand path, offset 0
  - up: AlolaPoniCoast, 40-42 on sand path, offset 16
  - doors: `grotto-door` to AlolaPlainsGrotto `mouth`
  - choke giovanni: `choke-giovanni`, 2 wide, at the way left to AlolaPoniMeadow
  - choke guzzlord: `choke-guzzlord`, 3 wide, at the way up to AlolaPoniCoast

### Poni Meadow
The notes count: 7 items, 1 trainers.
- **AlolaPoniMeadow** wild place 50x34, AlolaMeadowPoni: violet flowers under a purple cliff, wind in all of them
  - holds: brooks with trunks for bridges; violet flowers; a fishing hole; a photo spot; the cave and its rope
  - right: AlolaPoniPlains, 18-19 on sand path, offset 0
  - doors: `resolution-cave-door` to AlolaResolutionCave `east-mouth`
  - choke hunt4: `choke-hunt4`, 2 wide, at the door resolution-cave-door

### Resolution Cave
The notes count: 1F 4 items, 3 trainers; B1F 4 items, 0 trainers.
- **AlolaPlainsGrotto** cave 16x12, AlolaCaveRib: a stone stand in the lamp-dark, waiting for a KOMMO-O
  - colour: plain grey (the notes give no colour)
  - holds: the stand
  - doors: `mouth` to AlolaPoniPlains `grotto-door`
  - spots: `stand`
- **AlolaResolutionCave** cave 46x32, AlolaCaveDeep: green-black rock with great bites out of it
  - colour: dark green-grey, pools and stalagmites
  - holds: a narrow way with a find; boulders before a disc (M); pools; the stairs W
  - doors: `east-mouth` to AlolaPoniMeadow `resolution-cave-door`; `stairs` to AlolaResolutionCave_B1F `stairs`
- **AlolaResolutionCave_B1F** cave 46x24, AlolaCaveDeep: a crossing with a pocket at each corner
  - colour: dark green-grey, pools and stalagmites
  - holds: a pocket in each corner, a find in each; the ramp N
  - doors: `stairs` to AlolaResolutionCave `stairs`; `ramp` to AlolaResolutionCave_Den `ramp`
- **AlolaResolutionCave_Den** cave 24x20, AlolaCaveDeep: a round den, everything in it chewed
  - colour: dark green-grey, pools and stalagmites
  - holds: a round den, big enough for GUZZLORD; a place for LOOKER and ANABEL
  - doors: `ramp` to AlolaResolutionCave_B1F `ramp`

### Poni Coast
The notes count: 3 items, 6 trainers.
- **AlolaPoniCoast** coast 50x32, AlolaPoni: a bare sandy shelf high above the sea, clouds of dust racing over it
  - holds: a ledge with a disc; a ledge with the photo spot; clouds of dust that race over the sand
  - down: AlolaPoniPlains, 24-26 on sand path, offset -16
  - up: AlolaPoniGauntlet, 24-27 on sand path, offset 8

### Poni Gauntlet
The notes count: 6 items, 9 trainers.
- **AlolaPoniGauntlet** wild place 34x76, AlolaPoni: seven bridges, a waterfall beside each
  - holds: seven bridges, a trainer on each who is not walked round; finds off the bridges
  - down: AlolaPoniCoast, 16-19 on sand path, offset -8
  - up: AlolaBattleTree, 16-19 on old paving of great flat stones, offset -2

### Battle Tree
The notes count: 12 items, 2 trainers.
- **AlolaBattleTree** town 38x34, AlolaPoni: a dead tree as big as a castle, lamps in its windows
  - holds: the giant tree with its stairs and banners; a place for RED and one for BLUE; the way in under the roots
  - down: AlolaPoniGauntlet, 18-21 on old paving of great flat stones, offset 2
  - doors: `hall-door` to AlolaBattleTree_Hall `mat`
  - spots: `blue`, `red`
- **AlolaBattleTree_Hall** [ours] hall 22x16, AlolaBattletree: the inside of a trunk, counters round it
  - ours: the notes tell of the hollow tree, its lit windows and its deck; the hall with the counters between door and deck is ours
  - doors: `mat` to AlolaBattleTree `hall-door`; `deck-door` to AlolaBattleTree_Hall_Deck `mat`
- **AlolaBattleTree_Hall_Deck** gym 17x13, AlolaBattletree: a floor among the leaves
  - doors: `mat` to AlolaBattleTree_Hall `deck-door`

## Batch 17 (11 maps)

### Ultra Deep Sea
- **AlolaUltraDeepSea** wild place 46x24, AlolaUltraDeep: a shining shape like a tree among pale growths like coral, NIHILEGO drifting behind it
  - holds: the hole back; the empty chair before the shining shape; NIHILEGO's place at the end
  - spots: `landing`

### Ultra Jungle
- **AlolaUltraJungle** wild place 46x34, AlolaUltraJungle: huge trunks tied together by vines under a red sky, a volcano behind
  - holds: the hole back; a way under the vines; the beast's place at the end
  - spots: `landing`

### Ultra Desert
- **AlolaUltraDesert** wild place 46x34, AlolaUltraDesert: tall rock towers with doors and windows cut in them, pale sand under a hot white sky
  - holds: the hole back; the towers; the beast's place at the end
  - spots: `landing`

### Ultra Plant
The notes count: 6 items, 0 trainers.
- **AlolaUltraPlant** wild place 46x34, AlolaUltraPlant: growths like cables and pylons on black ground, XURKITREE standing far off
  - holds: the hole back; six hidden stones: S of the hole, far E of it, in the middle, and W, N and E of the beast; the beast's place at the end
  - spots: `landing`

### Ultra Forest
The notes count: 0 items, 1 trainers.
- **AlolaUltraForest** wild place 32x34, AlolaUltraForest: a golden autumn wood, its flowers folded like paper
  - holds: the hole back; a way through folded flowers; the beast's place at the end
  - spots: `landing`

### Ultra Crater
- **AlolaUltraCrater** wild place 46x24, AlolaUltraCrater: towers like bamboo on grey-green moon ground, under stars
  - holds: the hole back; craters; the beast's place at the end
  - spots: `landing`

### Ultra Ruin
- **AlolaUltraRuin** wild place 46x34, AlolaUltraRuin: the shopping street of HAU'OLI in some other future: snapped towers, dead lamps, sand
  - holds: the hole back; the shopping street of HAU'OLI, still to be known by its corners; the beast's place at the end
  - spots: `landing`

### The four Wilds
- **AlolaUltraSpace_WaterWilds** wild place 24x18, AlolaUltraDeep: a pool under a waterfall
  - holds: the hole back; the pool; a place for the one who lives there
  - spots: `landing`
- **AlolaUltraSpace_CliffWilds** wild place 24x18, AlolaUltraCrater: a high rock shelf in the wind
  - holds: the hole back; the shelf; a place for the one who lives there
  - spots: `landing`
- **AlolaUltraSpace_ForestWilds** wild place 24x18, AlolaUltraForest: a flower field at the edge of a wood
  - holds: the hole back; the flowers; a place for the one who lives there
  - spots: `landing`
- **AlolaUltraSpace_CaveWilds** wild place 24x18, AlolaUltraDeep: a dim hall of rock
  - holds: the hole back; the hall; a place for the one who lives there
  - spots: `landing`

## Batch 18 (14 maps)

### TEAM ROCKET'S CASTLE
- **AlolaRocketsCastle_Court** town 60x44, AlolaCastleCourt: red light on white paving, a brick castle where the mansion stood
  - holds: the court of the Paradise, stone for stone: platforms, pool of light; the castle's front and its door; grunts before it; HAU and LILLIE's place by the S gate
  - doors: `castle-door` to AlolaRocketsCastle_MainHall `mat`
  - choke rrgate: `choke-rrgate`, 1 wide, at the door castle-door
  - spots: `south-gate`
- **AlolaRocketsCastle_MainHall** hall 26x18, AlolaRockethalls: black floor, thin green lines, a red R as high as the wall
  - doors: `mat` to AlolaRocketsCastle_Court `castle-door`; `left-wing-door` to AlolaRocketsCastle_LeftWing `way-in`; `right-wing-door` to AlolaRocketsCastle_RightWing `way-in`; `stairs` to AlolaRocketsCastle_UpperHall `stairs`
  - choke archie: `choke-archie`, 2 wide, at the door right-wing-door
  - choke maxie: `choke-maxie`, 2 wide, at the door stairs
- **AlolaRocketsCastle_LeftWing** hall 47x37, AlolaRocketcastle: ten rooms and not one door between them, only panels of blue light
  - doors: `way-in` to AlolaRocketsCastle_MainHall `left-wing-door`; `pad-1-north-west` to AlolaRocketsCastle_LeftWing `pad-2-in`; `pad-2-in` to AlolaRocketsCastle_LeftWing `pad-1-north-west`; `pad-2-out` to AlolaRocketsCastle_LeftWing `pad-1-south-east`; `pad-1-south-east` to AlolaRocketsCastle_LeftWing `pad-2-out`; `pad-1-south-west` to AlolaRocketsCastle_LeftWing `pad-3-right-in`; `pad-3-right-in` to AlolaRocketsCastle_LeftWing `pad-1-south-west`; `pad-3-right-north-west` to AlolaRocketsCastle_LeftWing `pad-2-closet`; `pad-2-closet` to AlolaRocketsCastle_LeftWing `pad-3-right-north-west`; `pad-3-right-south-west` to AlolaRocketsCastle_LeftWing `pad-3-middle-in`; `pad-3-middle-in` to AlolaRocketsCastle_LeftWing `pad-3-right-south-west`; `pad-3-middle-north` to AlolaRocketsCastle_LeftWing `pad-4-in`; `pad-4-in` to AlolaRocketsCastle_LeftWing `pad-3-middle-north`; `pad-4-out` to AlolaRocketsCastle_LeftWing `pad-3-middle-back`; `pad-3-middle-back` to AlolaRocketsCastle_LeftWing `pad-4-out`; `pad-3-middle-south` to AlolaRocketsCastle_LeftWing `pad-3-left-in`; `pad-3-left-in` to AlolaRocketsCastle_LeftWing `pad-3-middle-south`; `pad-3-left-south-east` to AlolaRocketsCastle_LeftWing `pad-5-in`; `pad-5-in` to AlolaRocketsCastle_LeftWing `pad-3-left-south-east`; `pad-5-out` to AlolaRocketsCastle_LeftWing `pad-6-in`; `pad-6-in` to AlolaRocketsCastle_LeftWing `pad-5-out`; `pad-6-out` to AlolaRocketsCastle_LeftWing `pad-7-in`; `pad-7-in` to AlolaRocketsCastle_LeftWing `pad-6-out`; `pad-7-out` to AlolaRocketsCastle_LeftWing `pad-8-in`; `pad-8-in` to AlolaRocketsCastle_LeftWing `pad-7-out`; `pad-8-out` to AlolaRocketsCastle_LeftWing `pad-9-in`; `pad-9-in` to AlolaRocketsCastle_LeftWing `pad-8-out`; `pad-9-south` to AlolaRocketsCastle_LeftWing `pad-8-closet`; `pad-8-closet` to AlolaRocketsCastle_LeftWing `pad-9-south`; `pad-9-north` to AlolaRocketsCastle_LeftWing `pad-7-closet`; `pad-7-closet` to AlolaRocketsCastle_LeftWing `pad-9-north`; `pad-9-west` to AlolaRocketsCastle_LeftWing `pad-10-in`; `pad-10-in` to AlolaRocketsCastle_LeftWing `pad-9-west`; `archies-room-door` to AlolaRocketsCastle_LeftWing_ArchiesRoom `mat`
- **AlolaRocketsCastle_LeftWing_ArchiesRoom** gym 15x13, AlolaRocketrooms: a blue edge, a painting of a storm, a switch behind it
  - doors: `mat` to AlolaRocketsCastle_LeftWing `archies-room-door`
- **AlolaRocketsCastle_RightWing** hall 47x26, AlolaRocketcastle: six floors of flowers that light up in an order
  - doors: `way-in` to AlolaRocketsCastle_MainHall `right-wing-door`; `pad-1-out` to AlolaRocketsCastle_RightWing `pad-2-in`; `pad-2-in` to AlolaRocketsCastle_RightWing `pad-1-out`; `pad-2-out` to AlolaRocketsCastle_RightWing `pad-3-in`; `pad-3-in` to AlolaRocketsCastle_RightWing `pad-2-out`; `pad-3-out` to AlolaRocketsCastle_RightWing `pad-4-in`; `pad-4-in` to AlolaRocketsCastle_RightWing `pad-3-out`; `pad-4-out` to AlolaRocketsCastle_RightWing `pad-5-in`; `pad-5-in` to AlolaRocketsCastle_RightWing `pad-4-out`; `pad-5-out` to AlolaRocketsCastle_RightWing `pad-6-in`; `pad-6-in` to AlolaRocketsCastle_RightWing `pad-5-out`; `maxies-room-door` to AlolaRocketsCastle_RightWing_MaxiesRoom `mat`
- **AlolaRocketsCastle_RightWing_MaxiesRoom** gym 15x13, AlolaRocketrooms: a red edge, a painting of a volcano, a switch behind it
  - doors: `mat` to AlolaRocketsCastle_RightWing `maxies-room-door`
- **AlolaRocketsCastle_UpperHall** hall 26x16, AlolaRockethalls: two black doors left and right, one of gold between
  - doors: `stairs` to AlolaRocketsCastle_MainHall `stairs`; `right-wing-door` to AlolaRocketsCastle_UpperRightWing `way-in`; `left-wing-door` to AlolaRocketsCastle_UpperLeftWing `way-in`; `lusamines-room-door` to AlolaRocketsCastle_LusaminesRoom `mat`
  - choke lysandre: `choke-lysandre`, 2 wide, at the door left-wing-door
- **AlolaRocketsCastle_UpperRightWing** hall 47x26, AlolaRocketcastle: red statues of PERSIAN whose eyes throw you out
  - doors: `way-in` to AlolaRocketsCastle_UpperHall `right-wing-door`; `lysandres-room-door` to AlolaRocketsCastle_UpperRightWing_LysandresRoom `mat`
- **AlolaRocketsCastle_UpperRightWing_LysandresRoom** gym 15x13, AlolaRocketrooms: an orange edge, one blue button and one orange
  - doors: `mat` to AlolaRocketsCastle_UpperRightWing `lysandres-room-door`
- **AlolaRocketsCastle_UpperLeftWing** hall 47x26, AlolaRocketcastle: red arrows, and a floor that does what they say
  - doors: `way-in` to AlolaRocketsCastle_UpperHall `left-wing-door`; `cyruss-room-door` to AlolaRocketsCastle_UpperLeftWing_CyrussRoom `mat`
- **AlolaRocketsCastle_UpperLeftWing_CyrussRoom** gym 15x13, AlolaRocketrooms: a grey edge, a yellow G, a panel in the wall
  - doors: `mat` to AlolaRocketsCastle_UpperLeftWing `cyruss-room-door`
- **AlolaRocketsCastle_LusaminesRoom** house 15x12, AlolaMansion: the bed as she left it, and LILLIE on guard
  - doors: `mat` to AlolaRocketsCastle_UpperHall `lusamines-room-door`; `mirror-room-door` to AlolaRocketsCastle_LusaminesRoom_MirrorRoom `mat`
  - choke cyrus: `choke-cyrus`, 1 wide, at the door mirror-room-door
- **AlolaRocketsCastle_LusaminesRoom_MirrorRoom** gym 17x13, AlolaRocketrooms: red curtains, black chairs, the back of a mirror
  - doors: `mat` to AlolaRocketsCastle_LusaminesRoom `mirror-room-door`; `warp` to AlolaRocketsCastle_PreservationRoom `warp`
  - choke ghetsis: `choke-ghetsis`, 1 wide, at the door warp
- **AlolaRocketsCastle_PreservationRoom** hall 24x20, AlolaRocketcastle: a dark hall, and a red wall that is all one R
  - doors: `warp` to AlolaRocketsCastle_LusaminesRoom_MirrorRoom `warp`

## Places inside another map

- Lighthouse Point: AlolaKonikoniCity_LighthousePoint
- Hokulani's yard: AlolaHokulaniObservatory_Yard
- The mirrored world: AlolaMirroredAltar
