# The atlas of Kalos

Made by `atlas_make.py`; do not edit. 324 maps on 199 layouts, 51 joins, 307 doors, about 1295 screens of ground.

Sizes are in tiles. A join reads: side, neighbour, the opening on this map, and the offset of the neighbour. The lift in a tall building is a
script's work; its floors are also linked by stairs. Pads in one map (LAVERRE's gym, LYSANDRE LABS) are doors that lead to the same map.

The one thing of a map is made of the Kalos set, not of Hoenn's lawn, and fills a third of a screen: 14 tiles of flowers and more, leaning on water, a
wall or trees. It is what a player tells a friend about the place. Up to 6 columns or rows along any side may be solid trees, rock or water: the size
is the outside, not the amount to fill. What lies in a room that several places share says nothing of who lives there.

## The sheets of the rooms

In a plan: `["hoenn", "KalosCafe", "Building"]`.

- `KalosCafe`: a cafe, a restaurant with white cloths, and the same cafe all in red for LYSANDRE
- `KalosBoutique`: a clothes shop, BOUTIQUE COUTURE and the two hairdressers
- `KalosOffice`: offices, a newspaper, the black office, a studio with its stage, the BATTLE INSTITUTE's courts
- `KalosHotel`: a marble lobby, corridors and suites, and the plain hotels of the small towns
- `KalosCourt`: PARFUM PALACE inside: gold and ivory walls, mirrors, chandeliers, a wide stair, a bed with a roof, the garden seen from above
- `KalosKeep`: SHABBONEAU CASTLE in bare stone, and the BATTLE CHATEAU in green and wood
- `KalosLaboratory`: SYCAMORE's laboratory, the FOSSIL LAB, and the light rooms of the HQ
- `KalosLysandre`: LYSANDRE LABS and the HQ's basement, red and black: arrow floors, cells, tubes, the great root
- `KalosStation`: railway and monorail halls: brown brick, ticket gates, a platform edge, trains, the sea behind glass
- `KalosAquarium`: tanks from floor to ceiling, blue light, a glass tunnel, the big golden MAGIKARP
- `KalosPrism`: inside PRISM TOWER: steel, yellow lights, screens, quiz doors
- `KalosGymweb`: SANTALUNE's gym: a gallery of photographs, and the web hall
- `KalosGymrock`: CYLLAGE's gym: a climbing wall with a waterfall
- `KalosGymrink`: SHALOUR's gym: a roller rink with rails
- `KalosGymtree`: COUMARINE's gym: a hollow tree with ropes
- `KalosGymdoll`: LAVERRE's gym: a doll's house grown large
- `KalosGymstars`: ANISTAR's gym: a plain room, and paths of light in the night
- `KalosGymice`: SNOWBELLE's gym: floors of ice that turn
- `KalosPowerhouse`: POWER PLANT and BALL FACTORY inside: belts that carry, pipes, coils, the great core
- `KalosLeague`: the League's castle and the gate before VICTORY ROAD: chambers of fire, water, iron, dragons and light
- `KalosMaison`: BATTLE MAISON: a theatre in purple and gold, its counters and its stage
- `KalosRuin`: LOST HOTEL, the north: torn wallpaper, broken beds, painted walls, a ballroom
- `KalosKitchen`: LOST HOTEL, the south: a dead kitchen and its cellar
- `KalosHaunt`: the SCARY HOUSE of Route 14
- `KalosTower`: TOWER OF MASTERY inside: pale stone, the giant statue, a ramp, the roof in the sky

## Batch 1a

### Vaniville Town
- **KalosVanivilleTown** town 30x24, KalosTown: your new home beside a stable, with a RHYHORN asleep before the door
  - up: KalosRoute1, 13-16 in pale gravel, offset 3
  - doors: `graces-house-door` to KalosVanivilleTown_GracesHouse `mat`; `rivals-house-door` to KalosVanivilleTown_RivalsHouse `mat`; `west-house-door` to KalosVanivilleTown_WestHouse `mat`
- **KalosVanivilleTown_GracesHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_FAMILY_HOUSE`: GRACE's racing cups on the shelf
  - doors: `mat` to KalosVanivilleTown `graces-house-door`; `stairs` to KalosVanivilleTown_GracesHouse_2F `stairs`
- **KalosVanivilleTown_GracesHouse_2F** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_LOFT`: your guest room, the boxes still shut
  - doors: `stairs` to KalosVanivilleTown_GracesHouse `stairs`
- **KalosVanivilleTown_RivalsHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_NEIGHBOURS`: two chairs always pulled out for the neighbours
  - doors: `mat` to KalosVanivilleTown `rivals-house-door`; `stairs` to KalosVanivilleTown_RivalsHouse_2F `stairs`
- **KalosVanivilleTown_RivalsHouse_2F** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_LOFT`: your rival's room under the same slope
  - doors: `stairs` to KalosVanivilleTown_RivalsHouse `stairs`
- **KalosVanivilleTown_WestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosVanivilleTown `west-house-door`

### Route 1
- **KalosRoute1** route 24x22, KalosTown: an avenue of flower beds where the town lets go of you
  - down: KalosVanivilleTown, 10-13 in pale gravel, offset -3
  - up: KalosAquacordeTown, 9-12 in pale gravel, offset -7

### Aquacorde Town
- **KalosAquacordeTown** town 36x28, KalosTown: the terrace cafe above the river and the long stone bridge
  - down: KalosRoute1, 16-19 in pale gravel, offset 7
  - up: KalosRoute2, 14-17 in pale gravel, offset -4
  - doors: `ball-shop-door` to KalosAquacordeTown_BallShop `mat`; `potion-shop-door` to KalosAquacordeTown_PotionShop `mat`; `healers-shop-door` to KalosAquacordeTown_HealersShop `mat`; `stair-house-door` to KalosAquacordeTown_StairHouse `mat`
- **KalosAquacordeTown_BallShop** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: a stand of POKé BALLS right of the door
  - doors: `mat` to KalosAquacordeTown `ball-shop-door`
- **KalosAquacordeTown_PotionShop** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_BOTTLE_SHOP`: a whole wall of bottles, a low rack before it
  - doors: `mat` to KalosAquacordeTown `potion-shop-door`
- **KalosAquacordeTown_HealersShop** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_HEALER`: a healing machine between racks of bottles
  - doors: `mat` to KalosAquacordeTown `healers-shop-door`
- **KalosAquacordeTown_StairHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosAquacordeTown `stair-house-door`

### Route 2
- **KalosRoute2** route 40x26, KalosCity: the first tall grass, in a clearing below the wood's dark edge
  - down: KalosAquacordeTown, 18-21 in pale gravel, offset 4
  - up: KalosSantaluneForest, 19-21 in pale gravel, offset -3

## Batch 1b

### Santalune Forest
- **KalosSantaluneForest** wild place 48x40, KalosForest: shafts of light in a hall of old trees
  - down: KalosRoute2, 22-24 in forest path, offset 3
  - up: KalosRoute3, 8-10 in forest path, offset -16

### Route 3
- **KalosRoute3** route 36x40, KalosCity: a pond with the city's roofs behind it
  - down: KalosSantaluneForest, 24-26 in pale gravel, offset 16
  - up: KalosSantaluneCity, 14-17 in pale gravel, offset -12

### Santalune City
- **KalosSantaluneCity** city 52x44, KalosCity: the fountain with its ROSELIA in the round square
  - down: KalosRoute3, 26-29 in pale gravel, offset 12
  - up: KalosRoute4, 12-15 in pale gravel, offset -8
  - right: KalosRoute22, 20-23 in pale gravel, offset 4
  - doors: `pokemon-center-door` to KalosSantaluneCity_PokemonCenter `mat`; `boutique-door` to KalosSantaluneCity_Boutique `mat`; `cafe-door` to KalosSantaluneCity_Cafe `mat`; `west-house-door` to KalosSantaluneCity_WestHouse `mat`; `fountain-west-house-door` to KalosSantaluneCity_FountainWestHouse `mat`; `fountain-east-house-door` to KalosSantaluneCity_FountainEastHouse `mat`; `school-door` to KalosSantaluneCity_School `mat`; `gym-door` to KalosSantaluneCity_Gym `mat`
- **KalosSantaluneCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosSantaluneCity `pokemon-center-door`
- **KalosSantaluneCity_Boutique** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a mirror taller than you between the clothes rails
  - doors: `mat` to KalosSantaluneCity `boutique-door`
- **KalosSantaluneCity_Cafe** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosSantaluneCity `cafe-door`
- **KalosSantaluneCity_WestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosSantaluneCity `west-house-door`
- **KalosSantaluneCity_FountainWestHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosSantaluneCity `fountain-west-house-door`
- **KalosSantaluneCity_FountainEastHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosSantaluneCity `fountain-east-house-door`
- **KalosSantaluneCity_School** hall 13x11, PokemonSchool: one long blackboard, and eight single desks that face it
  - doors: `mat` to KalosSantaluneCity `school-door`
- **KalosSantaluneCity_Gym** gym 17x12, KalosGymweb: a gallery of photographs, with a pole down through the floor
  - doors: `mat` to KalosSantaluneCity `gym-door`; `pole` to KalosSantaluneCity_GymWebHall `pole`; `photograph` to KalosSantaluneCity_GymWebHall `photograph`
- **KalosSantaluneCity_GymWebHall** gym 23x25, KalosGymweb: a spider's web as big as the hall, walked on its threads
  - doors: `pole` to KalosSantaluneCity_Gym `pole`; `photograph` to KalosSantaluneCity_Gym `photograph`

## Batch 2

### Route 22
- **KalosRoute22** route 75x36, KalosRoutes: steps of ledges beside a waterfall, the League's gate at the end
  - left: KalosSantaluneCity, 16-19 in pale gravel, offset -4
  - doors: `waterfall-cave` to KalosChamberOfEmptiness `mouth`; `victory-road-gate` to KalosVictoryRoad_Gate `west`

### Chamber of Emptiness
- **KalosChamberOfEmptiness** cave 17x24, KalosCrystal: a bare round room with one stone in the exact middle
  - doors: `mouth` to KalosRoute22 `waterfall-cave`

### Route 4
- **KalosRoute4** route 45x60, KalosPalace: clipped gardens in patterns round a great fountain
  - down: KalosSantaluneCity, 20-23 in pale gravel, offset 8
  - doors: `lumiose-gate` to KalosLumioseCity_Route4Gate `south`

### Route 5
- **KalosRoute5** route 75x40, KalosRoutes: a slope of purple flowers under the skaters' ramps
  - left: KalosCamphrierTown, 30-33 in pale gravel, offset 10
  - doors: `lumiose-gate` to KalosLumioseCity_Route5Gate `south`

## Batch 3

### Lumiose City
- **KalosLumioseCityNorthBoulevardWest** city 65x30, KalosLandmarks: the white museum with its columns, and the station's arched door
  - right: KalosLumioseCityRougePlaza, 12-16 in cream slabs, offset 0
  - down: KalosLumioseCityMagentaPlaza, 14-17 in cream slabs, offset 0
  - down: KalosLumioseCityAutumnalAvenue, 48-51 in cream slabs, offset 36
  - doors: `cafe-triste-door` to KalosLumioseCity_CafeTriste `mat`; `battle-institute-door` to KalosLumioseCity_BattleInstitute `mat`; `north-office-door` to KalosLumioseCity_NorthOffice `mat`; `museum-door` to KalosLumioseMuseum_1F `mat`; `station-door` to KalosLumioseStation `mat`
- **KalosLumioseCityRougePlaza** city 36x30, KalosLumiose: the red obelisk before the north gate
  - left: KalosLumioseCityNorthBoulevardWest, 12-16 in cream slabs, offset 0
  - right: KalosLumioseCityNorthBoulevardEast, 12-16 in cream slabs, offset 0
  - doors: `sushi-high-roller-door` to KalosLumioseCity_SushiHighRoller `mat`; `looker-bureau-door` to KalosLumioseCity_LookerBureau `mat`; `route-14-gate` to KalosLumioseCity_Route14Gate `south`
- **KalosLumioseCityNorthBoulevardEast** city 65x30, KalosLumiose: the tall black hotel, a SKIDDO asleep at its door
  - left: KalosLumioseCityRougePlaza, 12-16 in cream slabs, offset 0
  - down: KalosLumioseCityJaunePlaza, 43-46 in cream slabs, offset 29
  - down: KalosLumioseCityHibernalAvenue, 12-15 in cream slabs, offset -1
  - doors: `north-pokemon-center-door` to KalosLumioseCity_NorthPokemonCenter `mat`; `galette-stand-door` to KalosLumioseCity_GaletteStand `mat`; `cafe-action-door` to KalosLumioseCity_CafeAction `mat`; `black-office-door` to KalosLumioseCity_BlackOffice_1F `mat`; `hotel-richissime-door` to KalosHotelRichissime_Lobby `mat`
- **KalosLumioseCityMagentaPlaza** city 36x70, KalosLumiose: the magenta obelisk beside the canal's bridge
  - up: KalosLumioseCityNorthBoulevardWest, 14-17 in cream slabs, offset 0
  - down: KalosLumioseCitySouthBoulevardWest, 14-17 in cream slabs, offset 0
  - right: KalosLumioseCityAutumnalAvenue, 22-23 in cream slabs, offset 0
  - doors: `magenta-pokemon-center-door` to KalosLumioseCity_MagentaPokemonCenter `mat`; `canal-house-door` to KalosLumioseCity_CanalHouse `mat`; `route-13-gate` to KalosLumioseCity_Route13Gate `east`
- **KalosLumioseCityAutumnalAvenue** city 30x30, KalosLumiose: plane trees and the red front of CAFé LYSANDRE down an alley
  - up: KalosLumioseCityNorthBoulevardWest, 12-15 in cream slabs, offset -36
  - right: KalosLumioseCityCentricoPlaza, 15-18 in cream slabs, offset 0
  - left: KalosLumioseCityMagentaPlaza, 22-23 in cream slabs, offset 0
  - doors: `poke-ball-boutique-door` to KalosLumioseCity_PokeBallBoutique `mat`; `juice-shoppe-door` to KalosLumioseCity_JuiceShoppe `mat`; `restaurant-le-yeah-door` to KalosLumioseCity_RestaurantLeYeah `mat`; `cafe-lysandre-door` to KalosLysandreLabs_Cafe `mat`
- **KalosLumioseCityCentricoPlaza** city 34x40, KalosLandmarks: PRISM TOWER over a round of water and light
  - left: KalosLumioseCityAutumnalAvenue, 15-18 in cream slabs, offset 0
  - right: KalosLumioseCityHibernalAvenue, 15-18 in cream slabs, offset 0
  - left: KalosLumioseCityEstivalAvenue, 33-36 in cream slabs, offset 30
  - down: KalosLumioseCityVernalAvenue, 15-18 in cream slabs, offset 0
  - doors: `prism-tower-door` to KalosPrismTower_1F `mat`
- **KalosLumioseCityHibernalAvenue** city 30x40, KalosLumiose: lamps all the way to the tower
  - up: KalosLumioseCityNorthBoulevardEast, 13-16 in cream slabs, offset 1
  - left: KalosLumioseCityCentricoPlaza, 15-18 in cream slabs, offset 0
  - doors: `restaurant-le-wow-door` to KalosLumioseCity_RestaurantLeWow `mat`; `cafe-ultimo-door` to KalosLumioseCity_CafeUltimo `mat`; `cafes-office-door` to KalosLumioseCity_CafesOffice_1F `mat`
- **KalosLumioseCityJaunePlaza** city 36x70, KalosLumiose: the yellow obelisk above the canal's stairs
  - up: KalosLumioseCityNorthBoulevardEast, 14-17 in cream slabs, offset -29
  - down: KalosLumioseCitySouthBoulevardEast, 14-17 in cream slabs, offset -56
  - doors: `terrace-house-door` to KalosLumioseCity_TerraceHouse `mat`; `corner-house-door` to KalosLumioseCity_CornerHouse `mat`; `route-16-gate` to KalosLumioseCity_Route16Gate `west`
- **KalosLumioseCityEstivalAvenue** city 30x40, KalosLumiose: the newspaper's clock over the parasols
  - down: KalosLumioseCitySouthBoulevardWest, 12-15 in cream slabs, offset -36
  - right: KalosLumioseCityCentricoPlaza, 3-6 in cream slabs, offset -30
  - doors: `lumiose-press-door` to KalosLumioseCity_LumiosePress_1F `mat`; `loto-id-center-door` to KalosLumioseCity_LotoIdCenter `mat`; `cafe-rouleau-door` to KalosLumioseCity_CafeRouleau `mat`
- **KalosLumioseCityVernalAvenue** city 34x30, KalosLumiose: shop windows on both sides, the tower at the end
  - down: KalosLumioseCitySouthBoulevardEast, 15-18 in cream slabs, offset 8
  - up: KalosLumioseCityCentricoPlaza, 15-18 in cream slabs, offset 0
  - doors: `stone-emporium-door` to KalosLumioseCity_StoneEmporium `mat`; `herboriste-door` to KalosLumioseCity_Herboriste `mat`; `friseur-furfrou-door` to KalosLumioseCity_FriseurFurfrou `mat`; `boutique-couture-door` to KalosLumioseCity_BoutiqueCouture `mat`
- **KalosLumioseCitySouthBoulevardWest** city 74x30, KalosLumiose: the blue obelisk, and cafes shoulder to shoulder
  - up: KalosLumioseCityMagentaPlaza, 14-17 in cream slabs, offset 0
  - right: KalosLumioseCitySouthBoulevardEast, 12-16 in cream slabs, offset 0
  - up: KalosLumioseCityEstivalAvenue, 48-51 in cream slabs, offset 36
  - doors: `pr-video-studio-door` to KalosLumioseCity_PRVideoStudio `mat`; `restaurant-le-nah-door` to KalosLumioseCity_RestaurantLeNah `mat`; `cafe-introversion-door` to KalosLumioseCity_CafeIntroversion `mat`; `cafe-shutterbug-door` to KalosLumioseCity_CafeShutterbug `mat`; `route-5-gate` to KalosLumioseCity_Route5Gate `north`
- **KalosLumioseCitySouthBoulevardEast** city 84x30, KalosLumiose: the professor's laboratory behind its railing, the green obelisk by the gate
  - up: KalosLumioseCityJaunePlaza, 70-73 in cream slabs, offset 56
  - left: KalosLumioseCitySouthBoulevardWest, 12-16 in cream slabs, offset 0
  - up: KalosLumioseCityVernalAvenue, 7-10 in cream slabs, offset -8
  - doors: `south-pokemon-center-door` to KalosLumioseCity_SouthPokemonCenter `mat`; `sycamores-lab-door` to KalosLumioseCity_SycamoresLab_1F `mat`; `coiffure-clips-door` to KalosLumioseCity_CoiffureClips `mat`; `cafe-soleil-door` to KalosLumioseCity_CafeSoleil `mat`; `route-4-gate` to KalosLumioseCity_Route4Gate `north`
- **KalosLumioseCity_SouthPokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosLumioseCitySouthBoulevardEast `south-pokemon-center-door`
- **KalosLumioseCity_MagentaPokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosLumioseCityMagentaPlaza `magenta-pokemon-center-door`
- **KalosLumioseCity_NorthPokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosLumioseCityNorthBoulevardEast `north-pokemon-center-door`
- **KalosLumioseCity_SycamoresLab_1F** hall 17x12, KalosLaboratory: pictures of every MEGA EVOLUTION known so far
  - doors: `mat` to KalosLumioseCitySouthBoulevardEast `sycamores-lab-door`; `stairs-up` to KalosLumioseCity_SycamoresLab_2F `stairs-down`
- **KalosLumioseCity_SycamoresLab_2F** hall 17x12, KalosLaboratory: machines, and a garden behind glass
  - doors: `stairs-down` to KalosLumioseCity_SycamoresLab_1F `stairs-up`; `stairs-up` to KalosLumioseCity_SycamoresLab_3F `stairs-down`
- **KalosLumioseCity_SycamoresLab_3F** hall 15x11, KalosLaboratory: the professor's desk under the skylight
  - doors: `stairs-down` to KalosLumioseCity_SycamoresLab_2F `stairs-up`
- **KalosLumioseCity_PRVideoStudio** hall 15x10, KalosOffice: a stage with a painted sky and one camera
  - doors: `mat` to KalosLumioseCitySouthBoulevardWest `pr-video-studio-door`
- **KalosLumioseCity_CoiffureClips** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: three barber's chairs in a row
  - doors: `mat` to KalosLumioseCitySouthBoulevardEast `coiffure-clips-door`
- **KalosLumioseCity_RestaurantLeNah** house 15x10, KalosCafe, shares `LAYOUT_KALOS_ROOM_RESTAURANT`: the paint is new, the cloths are not
  - doors: `mat` to KalosLumioseCitySouthBoulevardWest `restaurant-le-nah-door`
- **KalosLumioseCity_CafeIntroversion** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: every table has just one chair
  - doors: `mat` to KalosLumioseCitySouthBoulevardWest `cafe-introversion-door`
- **KalosLumioseCity_CafeSoleil** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: film posters, and DIANTHA's table by the window
  - doors: `mat` to KalosLumioseCitySouthBoulevardEast `cafe-soleil-door`
- **KalosLumioseCity_CafeShutterbug** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: photographs on strings above the tables
  - doors: `mat` to KalosLumioseCitySouthBoulevardWest `cafe-shutterbug-door`
- **KalosLumioseCity_StoneEmporium** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: stones that glow in their cases
  - doors: `mat` to KalosLumioseCityVernalAvenue `stone-emporium-door`
- **KalosLumioseCity_Herboriste** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: bunches of bitter herbs from the beams
  - doors: `mat` to KalosLumioseCityVernalAvenue `herboriste-door`
- **KalosLumioseCity_FriseurFurfrou** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a FURFROU on the table, half done
  - doors: `mat` to KalosLumioseCityVernalAvenue `friseur-furfrou-door`
- **KalosLumioseCity_BoutiqueCouture** mart 17x11, KalosBoutique: a guard at the door and prices nobody says aloud
  - doors: `mat` to KalosLumioseCityVernalAvenue `boutique-couture-door`
- **KalosLumioseCity_LumiosePress_1F** house 15x10, KalosOffice: yesterday's front page, framed
  - doors: `mat` to KalosLumioseCityEstivalAvenue `lumiose-press-door`; `stairs-up` to KalosLumioseCity_LumiosePress_2F `stairs-down`
- **KalosLumioseCity_LumiosePress_2F** house 15x10, KalosOffice: ALEXA's desk under a hill of paper
  - doors: `stairs-down` to KalosLumioseCity_LumiosePress_1F `stairs-up`
- **KalosLumioseCity_LotoIdCenter** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: the wheel with the day's number
  - doors: `mat` to KalosLumioseCityEstivalAvenue `loto-id-center-door`
- **KalosLumioseCity_CafeRouleau** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosLumioseCityEstivalAvenue `cafe-rouleau-door`
- **KalosLumioseCity_PokeBallBoutique** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: one ball to a cushion
  - doors: `mat` to KalosLumioseCityAutumnalAvenue `poke-ball-boutique-door`
- **KalosLumioseCity_JuiceShoppe** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: a press that sings, and berries in baskets
  - doors: `mat` to KalosLumioseCityAutumnalAvenue `juice-shoppe-door`
- **KalosLumioseCity_RestaurantLeYeah** house 15x10, KalosCafe, shares `LAYOUT_KALOS_ROOM_RESTAURANT`: candles, and a waiter for every table
  - doors: `mat` to KalosLumioseCityAutumnalAvenue `restaurant-le-yeah-door`
- **KalosLumioseCity_RestaurantLeWow** house 15x10, KalosCafe, shares `LAYOUT_KALOS_ROOM_RESTAURANT`: a chandelier over the only free table
  - doors: `mat` to KalosLumioseCityHibernalAvenue `restaurant-le-wow-door`
- **KalosLumioseCity_CafeUltimo** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosLumioseCityHibernalAvenue `cafe-ultimo-door`
- **KalosLumioseCity_CafesOffice_1F** house 13x9, KalosOffice: a porter who knows every name
  - doors: `mat` to KalosLumioseCityHibernalAvenue `cafes-office-door`; `stairs-up` to KalosLumioseCity_CafesOffice_4F `stairs-down`
- **KalosLumioseCity_CafesOffice_4F** house 13x9, KalosOffice: a room full of coffee samples
  - doors: `stairs-down` to KalosLumioseCity_CafesOffice_1F `stairs-up`
- **KalosLumioseCity_GaletteStand** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: the hot plate, and a queue marked on the floor
  - doors: `mat` to KalosLumioseCityNorthBoulevardEast `galette-stand-door`
- **KalosLumioseCity_CafeTriste** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: rain painted on the window
  - doors: `mat` to KalosLumioseCityNorthBoulevardWest `cafe-triste-door`
- **KalosLumioseCity_CafeAction** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: fencing swords crossed over the counter
  - doors: `mat` to KalosLumioseCityNorthBoulevardEast `cafe-action-door`
- **KalosLumioseCity_BattleInstitute** hall 17x13, KalosOffice: two halves, single and double, and a scoreboard between
  - doors: `mat` to KalosLumioseCityNorthBoulevardWest `battle-institute-door`
- **KalosLumioseCity_BlackOffice_1F** house 13x9, KalosOffice: black marble and nobody at the desk
  - doors: `mat` to KalosLumioseCityNorthBoulevardEast `black-office-door`; `stairs-up` to KalosLumioseCity_BlackOffice_2F `stairs-down`
- **KalosLumioseCity_BlackOffice_2F** house 13x9, KalosOffice: a light that goes out when you come in
  - doors: `stairs-down` to KalosLumioseCity_BlackOffice_1F `stairs-up`; `stairs-up` to KalosLumioseCity_BlackOffice_3F `stairs-down`
- **KalosLumioseCity_BlackOffice_3F** house 13x9, KalosOffice: one HEX MANIAC and no reason for her
  - doors: `stairs-down` to KalosLumioseCity_BlackOffice_2F `stairs-up`
- **KalosLumioseCity_NorthOffice** house 13x9, KalosOffice, shares `LAYOUT_KALOS_ROOM_OFFICE`: desks in rows and one that is far too tidy
  - doors: `mat` to KalosLumioseCityNorthBoulevardWest `north-office-door`
- **KalosLumioseCity_SushiHighRoller** house 15x10, KalosCafe, shares `LAYOUT_KALOS_ROOM_RESTAURANT`: plates that go round on a little river
  - doors: `mat` to KalosLumioseCityRougePlaza `sushi-high-roller-door`
- **KalosLumioseCity_LookerBureau** house 13x10, KalosRooms: an old sofa, a full board of clues, a bed for ESPURR
  - doors: `mat` to KalosLumioseCityRougePlaza `looker-bureau-door`
- **KalosLumioseCity_CanalHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosLumioseCityMagentaPlaza `canal-house-door`
- **KalosLumioseCity_TerraceHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosLumioseCityJaunePlaza `terrace-house-door`
- **KalosLumioseCity_CornerHouse** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: green stripes, two armchairs on a rug before the fire
  - doors: `mat` to KalosLumioseCityJaunePlaza `corner-house-door`
- **KalosLumioseCity_Route13Gate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosRoute13 `lumiose-gate`; `east` to KalosLumioseCityMagentaPlaza `route-13-gate`
- **KalosLumioseCity_Route14Gate** gate 11x10, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_SN`: a guard behind the counter and a board with the weather
  - doors: `south` to KalosLumioseCityRougePlaza `route-14-gate`; `north` to KalosRoute14 `lumiose-gate`
- **KalosLumioseCity_Route16Gate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosLumioseCityJaunePlaza `route-16-gate`; `east` to KalosRoute16 `lumiose-gate`
- **KalosLumioseCity_Route4Gate** gate 11x10, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_SN`: a guard behind the counter and a board with the weather
  - doors: `south` to KalosRoute4 `lumiose-gate`; `north` to KalosLumioseCitySouthBoulevardEast `route-4-gate`
- **KalosLumioseCity_Route5Gate** gate 11x10, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_SN`: a guard behind the counter and a board with the weather
  - doors: `south` to KalosRoute5 `lumiose-gate`; `north` to KalosLumioseCitySouthBoulevardWest `route-5-gate`

### Prism Tower
- **KalosPrismTower_1F** gym 15x12, KalosPrism: BONNIE before the lift, arms spread
  - doors: `mat` to KalosLumioseCityCentricoPlaza `prism-tower-door`; `stairs-up` to KalosPrismTower_2F `stairs-down`
- **KalosPrismTower_2F** gym 15x14, KalosPrism, shares `LAYOUT_KALOS_ROOM_QUIZ_FLOOR`: three doors under one great screen
  - doors: `stairs-down` to KalosPrismTower_1F `stairs-up`; `stairs-up` to KalosPrismTower_3F `stairs-down`
- **KalosPrismTower_3F** gym 15x14, KalosPrism, shares `LAYOUT_KALOS_ROOM_QUIZ_FLOOR`: three doors under one great screen
  - doors: `stairs-down` to KalosPrismTower_2F `stairs-up`; `stairs-up` to KalosPrismTower_4F `stairs-down`
- **KalosPrismTower_4F** gym 15x14, KalosPrism, shares `LAYOUT_KALOS_ROOM_QUIZ_FLOOR`: three doors under one great screen
  - doors: `stairs-down` to KalosPrismTower_3F `stairs-up`; `stairs-up` to KalosPrismTower_5F `stairs-down`
- **KalosPrismTower_5F** gym 15x14, KalosPrism, shares `LAYOUT_KALOS_ROOM_QUIZ_FLOOR`: three doors under one great screen
  - doors: `stairs-down` to KalosPrismTower_4F `stairs-up`; `stairs-up` to KalosPrismTower_Top `stairs-down`
- **KalosPrismTower_Top** gym 17x16, KalosPrism: CLEMONT's workshop floor with the whole city below the glass
  - doors: `stairs-down` to KalosPrismTower_5F `stairs-up`

### Lumiose Museum
- **KalosLumioseMuseum_1F** hall 30x14, LilycoveMuseum: the desk with the audio guides, and a hall of landscapes
  - doors: `mat` to KalosLumioseCityNorthBoulevardWest `museum-door`; `stairs-up` to KalosLumioseMuseum_2F `stairs-down`
- **KalosLumioseMuseum_2F** hall 30x14, LilycoveMuseum: portraits that all look one way
  - doors: `stairs-down` to KalosLumioseMuseum_1F `stairs-up`; `stairs-up` to KalosLumioseMuseum_3F `stairs-down`
- **KalosLumioseMuseum_3F** hall 30x14, LilycoveMuseum: one very large picture, alone on its wall
  - doors: `stairs-down` to KalosLumioseMuseum_2F `stairs-up`

### Lumiose Station
- **KalosLumioseStation** hall 28x20, KalosStation: the TMV behind the ticket gates
  - doors: `mat` to KalosLumioseCityNorthBoulevardWest `station-door`; `train` to KalosKiloudeCity_Station `train`

### Hotel Richissime
- **KalosHotelRichissime_Lobby** hall 28x13, KalosHotel: a marble floor so clean it shows you
  - doors: `mat` to KalosLumioseCityNorthBoulevardEast `hotel-richissime-door`; `stairs-up` to KalosHotelRichissime_2F `stairs-down`
- **KalosHotelRichissime_2F** hall 28x12, KalosHotel: a long red carpet and doors that all want something
  - doors: `stairs-down` to KalosHotelRichissime_Lobby `stairs-up`; `stairs-up` to KalosHotelRichissime_3F `stairs-down`
- **KalosHotelRichissime_3F** hall 28x12, KalosHotel: a cleaning cart in the middle of the way
  - doors: `stairs-down` to KalosHotelRichissime_2F `stairs-up`; `stairs-up` to KalosHotelRichissime_4F `stairs-down`
- **KalosHotelRichissime_4F** hall 28x12, KalosHotel: a wedding party that lost its rings
  - doors: `stairs-down` to KalosHotelRichissime_3F `stairs-up`; `stairs-up` to KalosHotelRichissime_5F `stairs-down`
- **KalosHotelRichissime_5F** hall 28x12, KalosHotel: the grand suites, and a very quiet corridor
  - doors: `stairs-down` to KalosHotelRichissime_4F `stairs-up`

### Lysandre Café and Lysandre Labs
- **KalosLysandreLabs_Cafe** house 15x10, KalosCafe: everything red, and a bookcase nobody reads
  - doors: `mat` to KalosLumioseCityAutumnalAvenue `cafe-lysandre-door`; `bookcase` to KalosLysandreLabs_B1F `lift`
- **KalosLysandreLabs_B1F** hall 45x36, KalosLysandre: floors of arrows that carry you off
  - doors: `lift` to KalosLysandreLabs_Cafe `bookcase`; `far-lift` to KalosLysandreLabs_B2F `lift`; `locked-lift` to KalosLysandreLabs_HiddenFloor `lift`; `pad-a1` to KalosLysandreLabs_B1F `pad-a2`; `pad-a2` to KalosLysandreLabs_B1F `pad-a1`; `pad-b1` to KalosLysandreLabs_B1F `pad-b2`; `pad-b2` to KalosLysandreLabs_B1F `pad-b1`; `pad-c1` to KalosLysandreLabs_B1F `pad-c2`; `pad-c2` to KalosLysandreLabs_B1F `pad-c1`
- **KalosLysandreLabs_B2F** hall 17x22, KalosLysandre: cells, and somebody very tall in one of them
  - doors: `lift` to KalosLysandreLabs_B1F `far-lift`; `stairs-down` to KalosLysandreLabs_B3F `stairs-up`
- **KalosLysandreLabs_B3F** hall 17x22, KalosLysandre: two buttons, one red, one blue
  - doors: `stairs-up` to KalosLysandreLabs_B2F `stairs-down`
- **KalosLysandreLabs_HiddenFloor** hall 28x20, KalosLysandre: the EXPANSION SUIT's empty stand
  - doors: `lift` to KalosLysandreLabs_B1F `locked-lift`

## Batch 4

### Camphrier Town
- **KalosCamphrierTown** town 45x44, KalosTown: old walls round a town that shrank inside them
  - right: KalosRoute5, 20-23 in pale gravel, offset -10
  - left: KalosRoute7, 22-25 in pale gravel, offset 16
  - up: KalosShabboneauCastle, 20-22 in pale gravel, offset 8
  - doors: `pokemon-center-door` to KalosCamphrierTown_PokemonCenter `mat`; `cassiuss-house-door` to KalosCamphrierTown_CassiussHouse `mat`; `hotel-camphrier-door` to KalosCamphrierTown_HotelCamphrier `mat`; `north-west-house-door` to KalosCamphrierTown_NorthWestHouse `mat`
- **KalosCamphrierTown_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosCamphrierTown `pokemon-center-door`
- **KalosCamphrierTown_CassiussHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: the PC with the whole storage system in it
  - doors: `mat` to KalosCamphrierTown `cassiuss-house-door`
- **KalosCamphrierTown_HotelCamphrier** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosCamphrierTown `hotel-camphrier-door`; `stairs` to KalosCamphrierTown_HotelCamphrier_2F `stairs`
- **KalosCamphrierTown_HotelCamphrier_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosCamphrierTown_HotelCamphrier `stairs`
- **KalosCamphrierTown_NorthWestHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosCamphrierTown `north-west-house-door`

### Shabboneau Castle
- **KalosShabboneauCastle** wild place 30x24, KalosCastle: a small proud castle that has sold its furniture
  - down: KalosCamphrierTown, 12-14 in pale gravel, offset -8
  - doors: `castle-door` to KalosShabboneauCastle_1F `mat`
- **KalosShabboneauCastle_1F** hall 17x12, KalosKeep: light squares on the wall where pictures hung
  - doors: `mat` to KalosShabboneauCastle `castle-door`; `stairs-up` to KalosShabboneauCastle_2F `stairs-down`
- **KalosShabboneauCastle_2F** hall 17x12, KalosKeep: the lord's table, laid for one
  - doors: `stairs-down` to KalosShabboneauCastle_1F `stairs-up`; `bedroom` to KalosShabboneauCastle_Bedroom `mat`
- **KalosShabboneauCastle_Bedroom** house 9x9, KalosKeep: a bed far too big for the room
  - doors: `mat` to KalosShabboneauCastle_2F `bedroom`

### Route 7
- **KalosRoute7** route 90x24, KalosCastle: SNORLAX asleep across the bridge
  - right: KalosCamphrierTown, 6-9 in pale gravel, offset -16
  - up: KalosRoute6, 80-83 in pale gravel, offset 28
  - down: KalosBerryField, 30-32 in pale gravel, offset 17
  - doors: `day-care-door` to KalosDayCare `mat`; `battle-chateau-door` to KalosBattleChateau `mat`; `cave-mouth-south` to KalosConnectingCave `east-mouth-south`; `cave-mouth-north` to KalosConnectingCave `east-mouth-north`

### The Day Care
- **KalosDayCare** house 13x9, KalosRooms: two baskets by the door to the yard
  - doors: `mat` to KalosRoute7 `day-care-door`

### The berry field
- **KalosBerryField** wild place 30x22, KalosCastle: six rows of six soft plots
  - up: KalosRoute7, 13-15 in pale gravel, offset -17
  - doors: `farmhouse-door` to KalosBerryField_Farmhouse `mat`
- **KalosBerryField_Farmhouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosBerryField `farmhouse-door`

### Battle Chateau
- **KalosBattleChateau** hall 45x20, KalosKeep: the round lounge with every rank's colours
  - doors: `mat` to KalosRoute7 `battle-chateau-door`; `west-room` to KalosBattleChateau_WestRoom `mat`; `east-room` to KalosBattleChateau_EastRoom `mat`
- **KalosBattleChateau_WestRoom** hall 15x13, KalosKeep: a carpet that marks where a noble stands
  - doors: `mat` to KalosBattleChateau `west-room`
- **KalosBattleChateau_EastRoom** hall 15x13, KalosKeep: windows on the river, and a carpet for two
  - doors: `mat` to KalosBattleChateau `east-room`

### Route 6
- **KalosRoute6** route 60x44, KalosPalace: an avenue as straight as a ruler, wild grass behind both rows of trees
  - down: KalosRoute7, 52-55 in pale gravel, offset -28
  - up: KalosParfumPalace, 8-11 in pale gravel, offset -8

### Parfum Palace
- **KalosParfumPalace** wild place 36x26, KalosPalace: gilded gates and a front of a hundred windows
  - down: KalosRoute6, 16-19 in pale gravel, offset 8
  - doors: `palace-door` to KalosParfumPalace_1F `mat`
- **KalosParfumPalace_1F** hall 45x24, KalosCourt: the mirror hall
  - doors: `mat` to KalosParfumPalace `palace-door`; `garden-door` to KalosParfumPalaceGarden `palace-back-door`; `stairs-up` to KalosParfumPalace_2F `stairs-down`; `library` to KalosParfumPalace_Library `mat`
- **KalosParfumPalace_2F** hall 45x20, KalosCourt: the balcony over the garden
  - doors: `stairs-down` to KalosParfumPalace_1F `stairs-up`; `bedroom` to KalosParfumPalace_Bedroom `mat`
- **KalosParfumPalace_Library** hall 17x13, KalosCourt: a book about a king from long ago
  - doors: `mat` to KalosParfumPalace_1F `library`
- **KalosParfumPalace_Bedroom** house 13x10, KalosCourt: a bed with a roof and curtains
  - doors: `mat` to KalosParfumPalace_2F `bedroom`
- **KalosParfumPalaceGarden** wild place 45x40, KalosPalace: four hedge mazes round a fountain, and a FURFROU loose in them
  - doors: `palace-back-door` to KalosParfumPalace_1F `garden-door`

## Batch 5

### Connecting Cave
- **KalosConnectingCave** cave 45x26, KalosCrystal: a roof black with ZUBAT over the short way
  - doors: `east-mouth-south` to KalosRoute7 `cave-mouth-south`; `east-mouth-north` to KalosRoute7 `cave-mouth-north`; `west-mouth` to KalosRoute8 `cave-mouth`; `north-west-mouth` to KalosCyllageCity `cave-mouth`

### Route 8
- **KalosRoute8** route 48x52, KalosCoast: one road on the cliff, one on the sand below it
  - up: KalosCyllageCity, 16-19 in pale gravel, offset 2
  - down: KalosAmbretteTown, 30-33 in pale gravel, offset 10
  - doors: `cave-mouth` to KalosConnectingCave `west-mouth`; `aquarium-back-door` to KalosAmbretteAquarium_B1F `back-door`

### Ambrette Town
- **KalosAmbretteTown** town 45x34, KalosCoast: a town on two shelves of a cliff
  - up: KalosRoute8, 20-23 in pale gravel, offset -10
  - doors: `pokemon-center-door` to KalosAmbretteTown_PokemonCenter `mat`; `hotel-ambrette-door` to KalosAmbretteTown_HotelAmbrette `mat`; `west-house-door` to KalosAmbretteTown_WestHouse `mat`; `aquarium-door` to KalosAmbretteAquarium_1F `mat`; `fossil-lab-door` to KalosFossilLab `mat`; `route-9-gate` to KalosAmbretteTown_Route9Gate `west`
- **KalosAmbretteTown_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosAmbretteTown `pokemon-center-door`
- **KalosAmbretteTown_HotelAmbrette** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosAmbretteTown `hotel-ambrette-door`; `stairs` to KalosAmbretteTown_HotelAmbrette_2F `stairs`
- **KalosAmbretteTown_HotelAmbrette_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosAmbretteTown_HotelAmbrette `stairs`
- **KalosAmbretteTown_WestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosAmbretteTown `west-house-door`
- **KalosAmbretteTown_Route9Gate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosAmbretteTown `route-9-gate`; `east` to KalosRoute9 `ambrette-gate`

### Ambrette Aquarium
- **KalosAmbretteAquarium_1F** hall 30x14, KalosAquarium: a golden MAGIKARP as big as a door
  - doors: `mat` to KalosAmbretteTown `aquarium-door`; `stairs-down` to KalosAmbretteAquarium_B1F `stairs-up`
- **KalosAmbretteAquarium_B1F** hall 30x14, KalosAquarium: a tunnel of glass with the sea on both sides
  - doors: `stairs-up` to KalosAmbretteAquarium_1F `stairs-down`; `back-door` to KalosRoute8 `aquarium-back-door`

### Fossil Lab
- **KalosFossilLab** hall 28x13, KalosLaboratory: the machine that wakes old bones
  - doors: `mat` to KalosAmbretteTown `fossil-lab-door`

### Route 9
- **KalosRoute9** route 60x24, KalosCoast: spikes of rock that only a RHYHORN walks over
  - doors: `ambrette-gate` to KalosAmbretteTown_Route9Gate `east`; `cave-mouth` to KalosGlitteringCave_Passages `mouth`

### Glittering Cave
- **KalosGlitteringCave_Passages** cave 40x34, KalosCrystal: a dark passage one step wide, a glint round each corner
  - doors: `mouth` to KalosRoute9 `cave-mouth`; `mine-way` to KalosGlitteringCave_Mine `passages-way`
- **KalosGlitteringCave_Mine** cave 40x26, KalosCrystal: rails, a tipped cart, and blue crystal to the roof
  - doors: `passages-way` to KalosGlitteringCave_Passages `mine-way`

### Cyllage City
- **KalosCyllageCity** city 75x56, KalosCoast: cliffs with doors in them over a harbour of small boats
  - down: KalosRoute8, 14-17 in pale gravel, offset -2
  - up: KalosRoute10, 10-13 in pale gravel, offset -20
  - doors: `pokemon-center-door` to KalosCyllageCity_PokemonCenter `mat`; `bicycle-shop-door` to KalosCyllageCity_BicycleShop `mat`; `quiz-house-door` to KalosCyllageCity_QuizHouse `mat`; `massage-house-door` to KalosCyllageCity_MassageHouse `mat`; `boutique-door` to KalosCyllageCity_Boutique `mat`; `hotel-cyllage-door` to KalosCyllageCity_HotelCyllage `mat`; `healing-cafe-door` to KalosCyllageCity_HealingCafe `mat`; `south-east-house-door` to KalosCyllageCity_SouthEastHouse `mat`; `water-house-door` to KalosCyllageCity_WaterHouse `mat`; `gym-door` to KalosCyllageCity_Gym `mat`; `cave-mouth` to KalosConnectingCave `north-west-mouth`
- **KalosCyllageCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosCyllageCity `pokemon-center-door`
- **KalosCyllageCity_BicycleShop** mart 11x8, KalosShop, shares `LAYOUT_KALOS_ROOM_STORE`: bicycles hung from the ceiling
  - doors: `mat` to KalosCyllageCity `bicycle-shop-door`
- **KalosCyllageCity_QuizHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosCyllageCity `quiz-house-door`
- **KalosCyllageCity_MassageHouse** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: one long couch
  - doors: `mat` to KalosCyllageCity `massage-house-door`
- **KalosCyllageCity_Boutique** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a mirror taller than you between the clothes rails
  - doors: `mat` to KalosCyllageCity `boutique-door`
- **KalosCyllageCity_HotelCyllage** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosCyllageCity `hotel-cyllage-door`; `stairs` to KalosCyllageCity_HotelCyllage_2F `stairs`
- **KalosCyllageCity_HotelCyllage_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosCyllageCity_HotelCyllage `stairs`
- **KalosCyllageCity_HealingCafe** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosCyllageCity `healing-cafe-door`
- **KalosCyllageCity_SouthEastHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosCyllageCity `south-east-house-door`
- **KalosCyllageCity_WaterHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: the sea seen through the floor boards
  - doors: `mat` to KalosCyllageCity `water-house-door`
- **KalosCyllageCity_Gym** gym 25x36, KalosGymrock: a cliff indoors, climbed by its coloured holds
  - doors: `mat` to KalosCyllageCity `gym-door`

## Batch 6

### Route 10
- **KalosRoute10** route 45x60, KalosWood: rows and rows of standing stones, older than anybody can say
  - down: KalosCyllageCity, 30-33 in pale gravel, offset 20
  - up: KalosGeosengeTown, 14-17 in pale gravel, offset -6

### Geosenge Town
- **KalosGeosengeTown** town 45x34, KalosWood: three great stones at the end of the only street
  - down: KalosRoute10, 20-23 in pale gravel, offset 6
  - right: KalosRoute11, 12-14 in pale gravel, offset -6
  - doors: `pokemon-center-door` to KalosGeosengeTown_PokemonCenter `mat`; `hotel-marine-snow-door` to KalosGeosengeTown_HotelMarineSnow `mat`; `west-cabin-door` to KalosGeosengeTown_WestCabin `mat`; `stone-house-door` to KalosGeosengeTown_StoneHouse `mat`; `south-house-door` to KalosGeosengeTown_SouthHouse `mat`; `stone-door` to KalosFlareHQ_Entrance `mat`
- **KalosGeosengeTown_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosGeosengeTown `pokemon-center-door`
- **KalosGeosengeTown_HotelMarineSnow** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosGeosengeTown `hotel-marine-snow-door`; `stairs` to KalosGeosengeTown_HotelMarineSnow_2F `stairs`
- **KalosGeosengeTown_HotelMarineSnow_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosGeosengeTown_HotelMarineSnow `stairs`
- **KalosGeosengeTown_WestCabin** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosGeosengeTown `west-cabin-door`
- **KalosGeosengeTown_StoneHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosGeosengeTown `stone-house-door`
- **KalosGeosengeTown_SouthHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosGeosengeTown `south-house-door`

### Route 11
- **KalosRoute11** route 45x40, KalosHills: ledges down a dry hill, sun on the cave's mirrors above
  - left: KalosGeosengeTown, 18-20 in pale gravel, offset 6
  - doors: `cave-mouth` to KalosReflectionCave_1F `south-mouth`; `slope-mouth` to KalosReflectionCave_B1F `slope-mouth`

### Reflection Cave
- **KalosReflectionCave_1F** cave 60x34, KalosCrystal: walls that show you, a step late
  - doors: `south-mouth` to KalosRoute11 `cave-mouth`; `south-stairs` to KalosReflectionCave_B1F `nook-stairs`; `east-stairs` to KalosReflectionCave_B1F `north-stairs`; `far-stairs` to KalosReflectionCave_B1F `far-stairs-up`; `north-mouth` to KalosShalourCity `cave-mouth`
- **KalosReflectionCave_B1F** cave 45x34, KalosCrystal: crystals that lean over the way
  - doors: `slope-mouth` to KalosRoute11 `slope-mouth`; `nook-stairs` to KalosReflectionCave_1F `south-stairs`; `north-stairs` to KalosReflectionCave_1F `east-stairs`; `south-west-stairs` to KalosReflectionCave_B2F `south-stairs`; `far-stairs` to KalosReflectionCave_B2F `north-stairs`; `far-stairs-up` to KalosReflectionCave_1F `far-stairs`
- **KalosReflectionCave_B2F** cave 40x28, KalosCrystal: a wall of mirrors with a room behind it
  - doors: `south-stairs` to KalosReflectionCave_B1F `south-west-stairs`; `north-stairs` to KalosReflectionCave_B1F `far-stairs`; `deep-stairs` to KalosReflectionCave_B3F `stairs`
- **KalosReflectionCave_B3F** cave 26x20, KalosCrystal: the foot of a shaft of light
  - doors: `stairs` to KalosReflectionCave_B2F `deep-stairs`

### Shalour City
- **KalosShalourCity** city 60x54, KalosIsland: a sandbank the tide gives back, and the tower at its end
  - up: KalosTowerOfMastery, 26-29 in pale gravel, offset 10
  - doors: `pokemon-center-door` to KalosShalourCity_PokemonCenter `mat`; `east-house-door` to KalosShalourCity_EastHouse `mat`; `west-house-door` to KalosShalourCity_WestHouse `mat`; `next-west-house-door` to KalosShalourCity_NextWestHouse `mat`; `berry-traders-house-door` to KalosShalourCity_BerryTradersHouse `mat`; `gym-door` to KalosShalourCity_Gym `mat`; `cave-mouth` to KalosReflectionCave_1F `north-mouth`; `route-12-gate` to KalosRoute12_ShalourGate `west`
- **KalosShalourCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosShalourCity `pokemon-center-door`
- **KalosShalourCity_EastHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosShalourCity `east-house-door`
- **KalosShalourCity_WestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosShalourCity `west-house-door`
- **KalosShalourCity_NextWestHouse** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: green stripes, two armchairs on a rug before the fire
  - doors: `mat` to KalosShalourCity `next-west-house-door`
- **KalosShalourCity_BerryTradersHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: berries in jars from floor to ceiling
  - doors: `mat` to KalosShalourCity `berry-traders-house-door`
- **KalosShalourCity_Gym** gym 27x25, KalosGymrink: a roller rink with rails to ride
  - doors: `mat` to KalosShalourCity `gym-door`

### Tower of Mastery
- **KalosTowerOfMastery** wild place 36x34, KalosIsland: a tower that fills its own island
  - down: KalosShalourCity, 16-19 in pale gravel, offset -10
  - doors: `tower-door` to KalosTowerOfMastery_1F `mat`
- **KalosTowerOfMastery_1F** hall 30x22, KalosTower: a statue of MEGA LUCARIO that reaches the third floor
  - doors: `ramp-up` to KalosTowerOfMastery_2F `ramp-down`; `mat` to KalosTowerOfMastery `tower-door`
- **KalosTowerOfMastery_2F** hall 17x13, KalosTower: old names cut in the wall of the ramp
  - doors: `ramp-down` to KalosTowerOfMastery_1F `ramp-up`; `ramp-up` to KalosTowerOfMastery_3F `ramp-down`
- **KalosTowerOfMastery_3F** hall 17x13, KalosTower: a mat where masters kneel
  - doors: `ramp-down` to KalosTowerOfMastery_2F `ramp-up`; `ramp-up` to KalosTowerOfMastery_4F `ramp-down`
- **KalosTowerOfMastery_4F** hall 17x13, KalosTower: a window on the sandbank
  - doors: `ramp-down` to KalosTowerOfMastery_3F `ramp-up`; `ramp-up` to KalosTowerOfMastery_Roof `ramp-down`
- **KalosTowerOfMastery_Roof** hall 15x13, KalosTower: nothing round you but sky
  - doors: `ramp-down` to KalosTowerOfMastery_4F `ramp-up`

## Batch 7

### Route 12
- **KalosRoute12** route 75x44, KalosHarbour: pasture rails above a white beach
  - up: KalosAzureBay, 34-39 in pale gravel, offset 0
  - right: KalosCoumarineCityCoast, 18-21 in pale gravel, offset 4
  - doors: `shalour-gate` to KalosRoute12_ShalourGate `east`; `farmhouse-door` to KalosRoute12_Farmhouse `mat`
- **KalosRoute12_ShalourGate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosShalourCity `route-12-gate`; `east` to KalosRoute12 `shalour-gate`

### Baa de Mer Ranch
- **KalosRoute12_Farmhouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: a bell for every SKIDDO on the wall
  - doors: `mat` to KalosRoute12 `farmhouse-door`

### Azure Bay
- **KalosAzureBay** route 75x56, KalosHarbour: islets in clear water, one with a cave
  - down: KalosRoute12, 34-39 in pale gravel, offset 0
  - doors: `den-mouth` to KalosSeaSpiritsDen `mouth`

### Sea Spirit's Den
- **KalosSeaSpiritsDen** cave 17x15, KalosCrystal: a pool that glows though no light reaches it
  - doors: `mouth` to KalosAzureBay `den-mouth`

### Coumarine City
- **KalosCoumarineCityCoast** city 45x34, KalosHarbour: market stalls on the quay under the monorail's legs
  - left: KalosRoute12, 14-17 in pale gravel, offset -4
  - doors: `hotel-coumarine-door` to KalosCoumarineCityCoast_HotelCoumarine `mat`; `harbour-house-door` to KalosCoumarineCityCoast_HarbourHouse `mat`; `seaside-station-door` to KalosSeasideStation `mat`
- **KalosCoumarineCityCliff** city 45x36, KalosHarbour: a tree so great that the gym is inside it
  - doors: `pokemon-center-door` to KalosCoumarineCityCliff_PokemonCenter `mat`; `east-house-door` to KalosCoumarineCityCliff_EastHouse `mat`; `west-house-door` to KalosCoumarineCityCliff_WestHouse `mat`; `gym-door` to KalosCoumarineCityCliff_Gym `mat`; `hillcrest-station-door` to KalosHillcrestStation `mat`; `route-13-gate` to KalosRoute13_CoumarineGate `west`
- **KalosCoumarineCityCoast_HotelCoumarine** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosCoumarineCityCoast `hotel-coumarine-door`; `stairs` to KalosCoumarineCityCoast_HotelCoumarine_2F `stairs`
- **KalosCoumarineCityCoast_HotelCoumarine_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosCoumarineCityCoast_HotelCoumarine `stairs`
- **KalosCoumarineCityCoast_HarbourHouse** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: green stripes, two armchairs on a rug before the fire
  - doors: `mat` to KalosCoumarineCityCoast `harbour-house-door`
- **KalosCoumarineCityCliff_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosCoumarineCityCliff `pokemon-center-door`
- **KalosCoumarineCityCliff_EastHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosCoumarineCityCliff `east-house-door`
- **KalosCoumarineCityCliff_WestHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosCoumarineCityCliff `west-house-door`
- **KalosCoumarineCityCliff_Gym** gym 23x40, KalosGymtree: ropes from branch to branch up a hollow tree
  - doors: `mat` to KalosCoumarineCityCliff `gym-door`

### Coumarine's monorail: Seaside Station and Hillcrest Station
- **KalosSeasideStation** hall 17x12, KalosStation: a car waiting with its doors open to the sea wind
  - doors: `mat` to KalosCoumarineCityCoast `seaside-station-door`; `monorail` to KalosHillcrestStation `monorail`
- **KalosHillcrestStation** hall 17x12, KalosStation: the bay behind the platform's glass
  - doors: `mat` to KalosCoumarineCityCliff `hillcrest-station-door`; `monorail` to KalosSeasideStation `monorail`

### Route 13
- **KalosRoute13** route 75x54, KalosWorks: sand that moves toward you, and turbines in the wind
  - doors: `coumarine-gate` to KalosRoute13_CoumarineGate `east`; `lumiose-gate` to KalosLumioseCity_Route13Gate `west`; `power-plant-door` to KalosPowerPlant_Hall `mat`
- **KalosRoute13_CoumarineGate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosCoumarineCityCliff `route-13-gate`; `east` to KalosRoute13 `coumarine-gate`

### Kalos Power Plant
- **KalosPowerPlant_Hall** hall 17x12, KalosPowerhouse: warning lamps, and a key card's slot
  - doors: `mat` to KalosRoute13 `power-plant-door`; `corridor-door` to KalosPowerPlant_Corridor `hall-door`
- **KalosPowerPlant_Corridor** hall 30x12, KalosPowerhouse: pipes along one long wall
  - doors: `hall-door` to KalosPowerPlant_Hall `corridor-door`; `cubicles-door` to KalosPowerPlant_Cubicles `corridor-door`
- **KalosPowerPlant_Cubicles** hall 30x13, KalosPowerhouse: desks left in a hurry
  - doors: `corridor-door` to KalosPowerPlant_Corridor `cubicles-door`; `reactor-door` to KalosPowerPlant_Reactor `cubicles-door`
- **KalosPowerPlant_Reactor** hall 30x22, KalosPowerhouse: a ring of lightning round the great core
  - doors: `cubicles-door` to KalosPowerPlant_Cubicles `reactor-door`

## Batch 8

### Route 14
- **KalosRoute14** route 60x64, KalosWood: boards over a swamp, and a lonely playground
  - up: KalosLaverreCity, 26-29 in pale gravel, offset 2
  - doors: `scary-house-door` to KalosRoute14_ScaryHouse `mat`; `lumiose-gate` to KalosLumioseCity_Route14Gate `north`
- **KalosRoute14_ScaryHouse** house 13x10, KalosHaunt: one chair, facing the wrong way
  - doors: `mat` to KalosRoute14 `scary-house-door`

### Laverre City
- **KalosLaverreCity** city 56x46, KalosWood: the thousand-year tree with the gym in its roots
  - down: KalosRoute14, 24-27 in pale gravel, offset -2
  - up: KalosBallFactory, 25-27 in pale gravel, offset 10
  - doors: `pokemon-center-door` to KalosLaverreCity_PokemonCenter `mat`; `boutique-door` to KalosLaverreCity_Boutique `mat`; `healing-cafe-door` to KalosLaverreCity_HealingCafe `mat`; `ribbon-house-door` to KalosLaverreCity_RibbonHouse `mat`; `east-house-door` to KalosLaverreCity_EastHouse `mat`; `fan-club-door` to KalosLaverreCity_FanClub `mat`; `gym-door` to KalosLaverreCity_Gym `mat`; `route-15-gate` to KalosLaverreCity_Route15Gate `west`
- **KalosLaverreCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosLaverreCity `pokemon-center-door`
- **KalosLaverreCity_Boutique** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a mirror taller than you between the clothes rails
  - doors: `mat` to KalosLaverreCity `boutique-door`
- **KalosLaverreCity_HealingCafe** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosLaverreCity `healing-cafe-door`
- **KalosLaverreCity_RibbonHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: ribbons for effort, in every colour
  - doors: `mat` to KalosLaverreCity `ribbon-house-door`
- **KalosLaverreCity_EastHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosLaverreCity `east-house-door`
- **KalosLaverreCity_FanClub** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: green stripes, two armchairs on a rug before the fire
  - doors: `mat` to KalosLaverreCity `fan-club-door`
- **KalosLaverreCity_Gym** gym 45x36, KalosGymdoll: a dolls' house of nine rooms, grown to your size
  - doors: `mat` to KalosLaverreCity `gym-door`; `pad-a1` to KalosLaverreCity_Gym `pad-a2`; `pad-a2` to KalosLaverreCity_Gym `pad-a1`; `pad-b1` to KalosLaverreCity_Gym `pad-b2`; `pad-b2` to KalosLaverreCity_Gym `pad-b1`; `pad-c1` to KalosLaverreCity_Gym `pad-c2`; `pad-c2` to KalosLaverreCity_Gym `pad-c1`; `pad-d1` to KalosLaverreCity_Gym `pad-d2`; `pad-d2` to KalosLaverreCity_Gym `pad-d1`; `pad-e1` to KalosLaverreCity_Gym `pad-e2`; `pad-e2` to KalosLaverreCity_Gym `pad-e1`; `pad-f1` to KalosLaverreCity_Gym `pad-f2`; `pad-f2` to KalosLaverreCity_Gym `pad-f1`; `pad-g1` to KalosLaverreCity_Gym `pad-g2`; `pad-g2` to KalosLaverreCity_Gym `pad-g1`; `pad-h1` to KalosLaverreCity_Gym `pad-h2`; `pad-h2` to KalosLaverreCity_Gym `pad-h1`
- **KalosLaverreCity_Route15Gate** gate 13x8, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_WE`: a guard behind the counter and a board with the weather
  - doors: `west` to KalosLaverreCity `route-15-gate`; `east` to KalosRoute15 `laverre-gate`

### Poké Ball Factory
- **KalosBallFactory** wild place 34x26, KalosWorks: POKé BALLS as big as houses on the roof
  - down: KalosLaverreCity, 15-17 in pale gravel, offset -10
  - doors: `factory-door` to KalosBallFactory_Hall `mat`
- **KalosBallFactory_Hall** hall 45x30, KalosPowerhouse: belts that carry balls, and you
  - doors: `mat` to KalosBallFactory `factory-door`; `office-door` to KalosBallFactory_Office `mat`
- **KalosBallFactory_Office** house 15x10, KalosOffice: a gold ball under glass
  - doors: `mat` to KalosBallFactory_Hall `office-door`

### Route 15
- **KalosRoute15** route 75x50, KalosWood: red leaves over a road that half fell away
  - right: KalosDendemilleTown, 18-21 in pale gravel, offset 2
  - down: KalosRoute16, 54-56 in pale gravel, offset 10
  - doors: `laverre-gate` to KalosLaverreCity_Route15Gate `east`; `ruin-stairs` to KalosLostHotel_North `stairs`

### Lost Hotel
- **KalosLostHotel_North** hall 45x30, KalosRuin: a ballroom that punks have painted
  - doors: `stairs` to KalosRoute15 `ruin-stairs`
- **KalosLostHotel_South** hall 45x30, KalosKitchen: a kitchen with rubbish that moves
  - doors: `stairs` to KalosRoute16 `ruin-stairs`

### Route 16
- **KalosRoute16** route 56x46, KalosWood: a lake under yellow trees with one fishing hut
  - up: KalosRoute15, 44-46 in pale gravel, offset -10
  - doors: `fishing-hut-door` to KalosRoute16_FishingHut `mat`; `ruin-stairs` to KalosLostHotel_South `stairs`; `lumiose-gate` to KalosLumioseCity_Route16Gate `east`
- **KalosRoute16_FishingHut** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: rods on every wall
  - doors: `mat` to KalosRoute16 `fishing-hut-door`

## Batch 9

### Dendemille Town
- **KalosDendemilleTown** town 45x40, KalosHills: the windmill over a frosted field
  - left: KalosRoute15, 16-19 in pale gravel, offset -2
  - up: KalosFrostCavern, 20-23 in pale gravel, offset 2
  - right: KalosRoute17, 32-35 in pale gravel, offset 22
  - doors: `pokemon-center-door` to KalosDendemilleTown_PokemonCenter `mat`; `move-house-door` to KalosDendemilleTown_MoveHouse `mat`; `north-east-house-door` to KalosDendemilleTown_NorthEastHouse `mat`; `south-west-house-door` to KalosDendemilleTown_SouthWestHouse `mat`; `windmill-door` to KalosDendemilleTown_Windmill `mat`
- **KalosDendemilleTown_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosDendemilleTown `pokemon-center-door`
- **KalosDendemilleTown_MoveHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosDendemilleTown `move-house-door`
- **KalosDendemilleTown_NorthEastHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosDendemilleTown `north-east-house-door`
- **KalosDendemilleTown_SouthWestHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosDendemilleTown `south-west-house-door`
- **KalosDendemilleTown_Windmill** house 13x11, KalosRooms: the great wheel turning in the ceiling
  - doors: `mat` to KalosDendemilleTown `windmill-door`

### Frost Cavern
- **KalosFrostCavern** wild place 45x34, Snowpoint: a waterfall that is half ice
  - down: KalosDendemilleTown, 18-21, offset -2
  - doors: `cave-mouth` to KalosFrostCavern_1F `mouth`
- **KalosFrostCavern_1F** cave 56x40, Cave: a camp fire between two sheets of ice
  - doors: `mouth` to KalosFrostCavern `cave-mouth`; `stairs-up` to KalosFrostCavern_2F `stairs-down`; `west-stairs-up` to KalosFrostCavern_2F `west-stairs-down`; `water-way` to KalosFrostCavern_1FRoom2 `water-way`
- **KalosFrostCavern_1FRoom2** cave 20x16, Cave: the ice rock, so cold the air stands still
  - doors: `water-way` to KalosFrostCavern_1F `water-way`
- **KalosFrostCavern_2F** cave 56x40, Cave: slides that cross over a frozen river
  - doors: `stairs-down` to KalosFrostCavern_1F `stairs-up`; `west-stairs-down` to KalosFrostCavern_1F `west-stairs-up`; `stairs-up` to KalosFrostCavern_3F `stairs-down`
- **KalosFrostCavern_3F** cave 56x40, Cave: ABOMASNOW alone on the last floor
  - doors: `stairs-down` to KalosFrostCavern_2F `stairs-up`

### Route 17
- **KalosRoute17** route 75x28, Snowpoint: snow so deep that only a MAMOSWINE goes through
  - left: KalosDendemilleTown, 10-13, offset -22
  - right: KalosAnistarCity, 12-15, offset -4

### Anistar City
- **KalosAnistarCity** city 60x40, KalosHills: a pink crystal dial turning over the sea
  - left: KalosRoute17, 16-19 in pale gravel, offset 4
  - doors: `pokemon-center-door` to KalosAnistarCity_PokemonCenter `mat`; `boutique-door` to KalosAnistarCity_Boutique `mat`; `healing-cafe-door` to KalosAnistarCity_HealingCafe `mat`; `center-house-door` to KalosAnistarCity_CenterHouse `mat`; `sundial-house-door` to KalosAnistarCity_SundialHouse `mat`; `west-house-door` to KalosAnistarCity_WestHouse `mat`; `gym-door` to KalosAnistarCity_Gym `mat`; `route-18-gate` to KalosAnistarCity_Route18Gate `north`
- **KalosAnistarCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosAnistarCity `pokemon-center-door`
- **KalosAnistarCity_Boutique** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a mirror taller than you between the clothes rails
  - doors: `mat` to KalosAnistarCity `boutique-door`
- **KalosAnistarCity_HealingCafe** house 12x9, KalosCafe, shares `LAYOUT_KALOS_ROOM_CAFE`: a zinc counter and small round tables
  - doors: `mat` to KalosAnistarCity `healing-cafe-door`
- **KalosAnistarCity_CenterHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosAnistarCity `center-house-door`
- **KalosAnistarCity_SundialHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosAnistarCity `sundial-house-door`
- **KalosAnistarCity_WestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosAnistarCity `west-house-door`
- **KalosAnistarCity_Gym** gym 15x12, KalosGymstars: a plain small room with a door full of night
  - doors: `mat` to KalosAnistarCity `gym-door`; `star-door` to KalosAnistarCity_GymStars `star-door`
- **KalosAnistarCity_GymStars** gym 34x34, KalosGymstars: paths of light round a planet
  - doors: `star-door` to KalosAnistarCity_Gym `star-door`; `warp-a1` to KalosAnistarCity_GymStars `warp-a2`; `warp-a2` to KalosAnistarCity_GymStars `warp-a1`; `warp-b1` to KalosAnistarCity_GymStars `warp-b2`; `warp-b2` to KalosAnistarCity_GymStars `warp-b1`; `warp-c1` to KalosAnistarCity_GymStars `warp-c2`; `warp-c2` to KalosAnistarCity_GymStars `warp-c1`; `warp-d1` to KalosAnistarCity_GymStars `warp-d2`; `warp-d2` to KalosAnistarCity_GymStars `warp-d1`
- **KalosAnistarCity_Route18Gate** gate 11x10, Pasos, shares `LAYOUT_KALOS_ROOM_GATE_SN`: a guard behind the counter and a board with the weather
  - doors: `south` to KalosRoute18 `anistar-gate`; `north` to KalosAnistarCity `route-18-gate`

### Team Flare Secret HQ
- **KalosFlareHQ_Entrance** hall 15x12, KalosLaboratory: a lift behind a door that was a rock
  - doors: `mat` to KalosGeosengeTown `stone-door`; `lift` to KalosFlareHQ_Corridor `lift`
- **KalosFlareHQ_Corridor** hall 45x20, KalosLaboratory: a corridor of glass with laboratories on both sides
  - doors: `lift` to KalosFlareHQ_Entrance `lift`; `west-lab` to KalosFlareHQ_WestLab `mat`; `east-lab` to KalosFlareHQ_EastLab `mat`; `stairs-down` to KalosFlareHQ_Basement `stairs-up`
- **KalosFlareHQ_WestLab** hall 13x10, KalosLaboratory: three POKé BALLS on a table, none of them empty
  - doors: `mat` to KalosFlareHQ_Corridor `west-lab`
- **KalosFlareHQ_EastLab** hall 13x10, KalosLaboratory: a map of every stone on Route 10
  - doors: `mat` to KalosFlareHQ_Corridor `east-lab`
- **KalosFlareHQ_Basement** hall 30x30, KalosLysandre: the great flower's root, and the one who sleeps in it
  - doors: `stairs-up` to KalosFlareHQ_Corridor `stairs-down`

## Batch 10

### Route 18
- **KalosRoute18** route 45x56, KalosHills: a gorge with a mine's rails hanging over it
  - down: KalosCouriwayTown, 20-23 in pale gravel, offset -4
  - doors: `anistar-gate` to KalosAnistarCity_Route18Gate `south`; `inverse-house-door` to KalosRoute18_InverseHouse `mat`; `cave-high-door` to KalosTerminusCave_2FRight `high-door`; `cave-low-door` to KalosTerminusCave_2FRight `low-door`
- **KalosRoute18_InverseHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: the furniture stands on the ceiling
  - doors: `mat` to KalosRoute18 `inverse-house-door`

### Terminus Cave
- **KalosTerminusCave_1F** cave 45x44, KalosCrystal: a mine shut in a day, carts still full
  - doors: `high-stairs` to KalosTerminusCave_2FRight `high-stairs`; `low-stairs` to KalosTerminusCave_2FRight `low-stairs`; `left-stairs` to KalosTerminusCave_2FLeft `stairs`; `way-down` to KalosTerminusCave_B1F `way-up`
- **KalosTerminusCave_2FLeft** cave 17x15, KalosCrystal: a miner's lunch box, forgotten
  - doors: `stairs` to KalosTerminusCave_1F `left-stairs`
- **KalosTerminusCave_2FRight** cave 17x17, KalosCrystal: two doors to the gorge, one over the other
  - doors: `high-door` to KalosRoute18 `cave-high-door`; `low-door` to KalosRoute18 `cave-low-door`; `high-stairs` to KalosTerminusCave_1F `high-stairs`; `low-stairs` to KalosTerminusCave_1F `low-stairs`
- **KalosTerminusCave_B1F** cave 45x44, KalosCrystal: plank bridges over a dark drop
  - doors: `way-up` to KalosTerminusCave_1F `way-down`; `way-down` to KalosTerminusCave_B2F `way-up`
- **KalosTerminusCave_B2F** cave 30x24, KalosCrystal: claw marks wider than the way
  - doors: `way-up` to KalosTerminusCave_B1F `way-down`; `way-down` to KalosTerminusCave_B3F `way-up`
- **KalosTerminusCave_B3F** cave 19x17, KalosCrystal: a round platform with grass growing where no sun is
  - doors: `way-up` to KalosTerminusCave_B2F `way-down`

### Couriway Town
- **KalosCouriwayTown** town 48x42, KalosHills: waterfalls behind the arches of a railway
  - up: KalosRoute18, 24-27 in pale gravel, offset 4
  - left: KalosRoute19, 32-35 in pale gravel, offset 24
  - doors: `pokemon-center-door` to KalosCouriwayTown_PokemonCenter `mat`; `hotel-couriway-door` to KalosCouriwayTown_HotelCouriway `mat`; `south-house-door` to KalosCouriwayTown_SouthHouse `mat`; `station-door` to KalosCouriwayStation `mat`
- **KalosCouriwayTown_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosCouriwayTown `pokemon-center-door`
- **KalosCouriwayTown_HotelCouriway** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_LOBBY`: the front desk with its board of keys
  - doors: `mat` to KalosCouriwayTown `hotel-couriway-door`; `stairs` to KalosCouriwayTown_HotelCouriway_2F `stairs`
- **KalosCouriwayTown_HotelCouriway_2F** house 15x10, KalosHotel, shares `LAYOUT_KALOS_ROOM_HOTEL_ROOMS`: a corridor with a carpet and three open rooms
  - doors: `stairs` to KalosCouriwayTown_HotelCouriway `stairs`
- **KalosCouriwayTown_SouthHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosCouriwayTown `south-house-door`

### Couriway Station
- **KalosCouriwayStation** hall 28x13, KalosStation: a clock that is the loudest thing here
  - doors: `mat` to KalosCouriwayTown `station-door`

### Route 19
- **KalosRoute19** route 75x50, KalosWood: a rope bridge over a purple swamp
  - right: KalosCouriwayTown, 8-11 in pale gravel, offset -24
  - left: KalosSnowbelleCity, 38-41 in pale gravel, offset 18

### Snowbelle City
- **KalosSnowbelleCity** city 60x44, Snowpoint: a circle of pale stones in the snow before the gym
  - right: KalosRoute19, 20-23, offset -18
  - down: KalosRoute20, 28-31, offset -2
  - left: KalosRoute21, 18-21, offset 2
  - doors: `pokemon-center-door` to KalosSnowbelleCity_PokemonCenter `mat`; `boutique-door` to KalosSnowbelleCity_Boutique `mat`; `north-house-door` to KalosSnowbelleCity_NorthHouse `mat`; `south-west-house-door` to KalosSnowbelleCity_SouthWestHouse `mat`; `north-west-house-door` to KalosSnowbelleCity_NorthWestHouse `mat`; `gym-door` to KalosSnowbelleCity_Gym `mat`
- **KalosSnowbelleCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosSnowbelleCity `pokemon-center-door`
- **KalosSnowbelleCity_Boutique** mart 11x9, KalosBoutique, shares `LAYOUT_KALOS_ROOM_BOUTIQUE`: a mirror taller than you between the clothes rails
  - doors: `mat` to KalosSnowbelleCity `boutique-door`
- **KalosSnowbelleCity_NorthHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_FAMILY_HOUSE`: racing cups behind glass beside the stairs
  - doors: `mat` to KalosSnowbelleCity `north-house-door`; `stairs` to KalosSnowbelleCity_NorthHouse_2F `stairs`
- **KalosSnowbelleCity_NorthHouse_2F** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_LOFT`: a bed under the slope of the roof
  - doors: `stairs` to KalosSnowbelleCity_NorthHouse `stairs`
- **KalosSnowbelleCity_SouthWestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosSnowbelleCity `south-west-house-door`
- **KalosSnowbelleCity_NorthWestHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosSnowbelleCity `north-west-house-door`
- **KalosSnowbelleCity_Gym** gym 28x30, KalosGymice: floors of ice that turn a quarter when you ask
  - doors: `mat` to KalosSnowbelleCity `gym-door`

### Route 20
- **KalosRoute20** route 60x58, KalosForest: glades that look alike, one of them full of sun
  - up: KalosSnowbelleCity, 30-33 in forest path, offset 2
  - left: KalosPokemonVillage, 44-47 in forest path, offset 34

### Pokémon Village
- **KalosPokemonVillage** wild place 45x36, KalosWorks: huts that no person built
  - right: KalosRoute20, 10-13 in pale gravel, offset -34
  - doors: `hut-door` to KalosPokemonVillage_Hut `mat`; `cave-mouth` to KalosUnknownDungeon `mouth`
- **KalosPokemonVillage_Hut** house 9x8, KalosRooms: a bed of leaves and three round stones
  - doors: `mat` to KalosPokemonVillage `hut-door`

### Unknown Dungeon
- **KalosUnknownDungeon** cave 17x24, KalosCrystal: someone standing with their back to you
  - doors: `mouth` to KalosPokemonVillage `cave-mouth`

## Batch 11

### Route 21
- **KalosRoute21** route 60x40, KalosWood: the last flowers before the League's wall
  - right: KalosSnowbelleCity, 16-19 in pale gravel, offset -2
  - doors: `draco-tutors-house-door` to KalosRoute21_DracoTutorsHouse `mat`; `victory-road-gate` to KalosVictoryRoad_Gate `east`
- **KalosRoute21_DracoTutorsHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: a dragon's tooth over the hearth
  - doors: `mat` to KalosRoute21 `draco-tutors-house-door`

### Victory Road
- **KalosVictoryRoad_Gate** gate 17x14, KalosLeague: a black hall that lights a lamp for each badge
  - doors: `west` to KalosRoute22 `victory-road-gate`; `east` to KalosRoute21 `victory-road-gate`; `north` to KalosVictoryRoad_Room1 `south-door`
- **KalosVictoryRoad_Room1** cave 30x22, Cave: the stairs go up into the dark
  - doors: `south-door` to KalosVictoryRoad_Gate `north`; `west-door` to KalosVictoryRoad_OutsideWest `south-cave`
- **KalosVictoryRoad_OutsideWest** wild place 22x32, KalosHills: a bridge with the whole of Kalos under it
  - doors: `south-cave` to KalosVictoryRoad_Room1 `west-door`; `north-cave` to KalosVictoryRoad_Room2 `west-door`; `ledge-cave` to KalosVictoryRoad_Room2 `strip-door`
- **KalosVictoryRoad_Room2** cave 45x26, Cave: stepping stones over black water
  - doors: `west-door` to KalosVictoryRoad_OutsideWest `north-cave`; `strip-door` to KalosVictoryRoad_OutsideWest `ledge-cave`; `east-door` to KalosVictoryRoad_OutsideEast `west-cave`
- **KalosVictoryRoad_OutsideEast** wild place 32x26, KalosHills: a broken stage of stone where your rival waits
  - doors: `west-cave` to KalosVictoryRoad_Room2 `east-door`; `north-cave` to KalosVictoryRoad_Room3 `south-door`
- **KalosVictoryRoad_Room3** cave 30x28, Cave: ramps that only go one way
  - doors: `south-door` to KalosVictoryRoad_OutsideEast `north-cave`; `east-door` to KalosVictoryRoad_OutsideFarEast `west-cave`
- **KalosVictoryRoad_OutsideFarEast** wild place 22x26, KalosHills: a waterfall beside the last bridge
  - doors: `west-cave` to KalosVictoryRoad_Room3 `east-door`; `north-cave` to KalosVictoryRoad_Room4 `south-door`
- **KalosVictoryRoad_Room4** cave 30x28, Cave: torches down both sides of a river
  - doors: `south-door` to KalosVictoryRoad_OutsideFarEast `north-cave`; `north-door` to KalosPokemonLeague `road-cave`

### Pokémon League
- **KalosPokemonLeague** wild place 45x38, KalosCastle: a cathedral of a castle at the end of a white lawn
  - doors: `pokemon-center-door` to KalosPokemonLeague_PokemonCenter `mat`; `road-cave` to KalosVictoryRoad_Room4 `north-door`; `castle-door` to KalosPokemonLeague_Hall `mat`
- **KalosPokemonLeague_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosPokemonLeague `pokemon-center-door`
- **KalosPokemonLeague_Hall** hall 30x24, KalosLeague: four doors and four statues round one light
  - doors: `mat` to KalosPokemonLeague `castle-door`; `champion-door` to KalosPokemonLeague_RadiantChamber `mat`; `north-east-door` to KalosPokemonLeague_BlazingChamber `mat`; `south-east-door` to KalosPokemonLeague_FloodChamber `mat`; `north-west-door` to KalosPokemonLeague_IronworksChamber `mat`; `south-west-door` to KalosPokemonLeague_DragonmarkChamber `mat`
- **KalosPokemonLeague_BlazingChamber** hall 17x17, KalosLeague: fire that falls like water
  - doors: `mat` to KalosPokemonLeague_Hall `north-east-door`
- **KalosPokemonLeague_FloodChamber** hall 17x17, KalosLeague: water that parts for you
  - doors: `mat` to KalosPokemonLeague_Hall `south-east-door`
- **KalosPokemonLeague_IronworksChamber** hall 17x17, KalosLeague: swords taller than the walls
  - doors: `mat` to KalosPokemonLeague_Hall `north-west-door`
- **KalosPokemonLeague_DragonmarkChamber** hall 17x17, KalosLeague: two stone dragons that breathe
  - doors: `mat` to KalosPokemonLeague_Hall `south-west-door`
- **KalosPokemonLeague_RadiantChamber** hall 19x19, KalosLeague: light through a rose of glass, and DIANTHA in it
  - doors: `mat` to KalosPokemonLeague_Hall `champion-door`; `north-door` to KalosPokemonLeague_HallOfFame `mat`
- **KalosPokemonLeague_HallOfFame** hall 15x12, KalosLeague: the machine that remembers
  - doors: `mat` to KalosPokemonLeague_RadiantChamber `north-door`

### Kiloude City
- **KalosKiloudeCity** city 60x36, KalosHills: a theatre in a small far town that has nothing else
  - doors: `pokemon-center-door` to KalosKiloudeCity_PokemonCenter `mat`; `center-house-door` to KalosKiloudeCity_CenterHouse `mat`; `north-west-house-door` to KalosKiloudeCity_NorthWestHouse `mat`; `south-east-house-door` to KalosKiloudeCity_SouthEastHouse `mat`; `south-house-door` to KalosKiloudeCity_SouthHouse `mat`; `station-door` to KalosKiloudeCity_Station `mat`; `battle-maison-door` to KalosBattleMaison `mat`; `friend-safari-door` to KalosFriendSafari_Hut `mat`
- **KalosKiloudeCity_PokemonCenter** center 15x10, KalosCenter, shares `LAYOUT_KALOS_ROOM_CENTER`: the nurse in the middle, the fitting room left, the shop counters right
  - doors: `mat` to KalosKiloudeCity `pokemon-center-door`
- **KalosKiloudeCity_CenterHouse** house 11x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_HOUSE`: yellow walls, a long table and a wall of books
  - doors: `mat` to KalosKiloudeCity `center-house-door`
- **KalosKiloudeCity_NorthWestHouse** house 9x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_COTTAGE`: white walls with timber, a round table with a red checked cloth by the stove
  - doors: `mat` to KalosKiloudeCity `north-west-house-door`
- **KalosKiloudeCity_SouthEastHouse** house 10x9, KalosRooms, shares `LAYOUT_KALOS_ROOM_STONE_HOUSE`: stone walls, copper pans beside a hearth
  - doors: `mat` to KalosKiloudeCity `south-east-house-door`
- **KalosKiloudeCity_SouthHouse** house 11x8, KalosRooms, shares `LAYOUT_KALOS_ROOM_PARLOUR`: green stripes, two armchairs on a rug before the fire
  - doors: `mat` to KalosKiloudeCity `south-house-door`
- **KalosKiloudeCity_Station** hall 17x12, KalosStation: one platform and the end of the line
  - doors: `mat` to KalosKiloudeCity `station-door`; `train` to KalosLumioseStation `train`

### Battle Maison
- **KalosBattleMaison** hall 30x20, KalosMaison: five counters under a gold ceiling
  - doors: `mat` to KalosKiloudeCity `battle-maison-door`; `stage-door` to KalosBattleMaison_Stage `mat`
- **KalosBattleMaison_Stage** hall 17x13, KalosMaison: a stage with the curtain up
  - doors: `mat` to KalosBattleMaison `stage-door`

### Friend Safari
- **KalosFriendSafari_Hut** hall 23x13, KalosRooms: eighteen small doors, each in its type's colour
  - doors: `mat` to KalosKiloudeCity `friend-safari-door`; `normal-door` to KalosFriendSafari_Normal `way-out`; `fire-door` to KalosFriendSafari_Fire `way-out`; `water-door` to KalosFriendSafari_Water `way-out`; `grass-door` to KalosFriendSafari_Grass `way-out`; `electric-door` to KalosFriendSafari_Electric `way-out`; `ice-door` to KalosFriendSafari_Ice `way-out`; `fighting-door` to KalosFriendSafari_Fighting `way-out`; `poison-door` to KalosFriendSafari_Poison `way-out`; `ground-door` to KalosFriendSafari_Ground `way-out`; `flying-door` to KalosFriendSafari_Flying `way-out`; `psychic-door` to KalosFriendSafari_Psychic `way-out`; `bug-door` to KalosFriendSafari_Bug `way-out`; `rock-door` to KalosFriendSafari_Rock `way-out`; `ghost-door` to KalosFriendSafari_Ghost `way-out`; `dragon-door` to KalosFriendSafari_Dragon `way-out`; `dark-door` to KalosFriendSafari_Dark `way-out`; `steel-door` to KalosFriendSafari_Steel `way-out`; `fairy-door` to KalosFriendSafari_Fairy `way-out`
- **KalosFriendSafari_Normal** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `normal-door`
- **KalosFriendSafari_Fire** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `fire-door`
- **KalosFriendSafari_Water** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `water-door`
- **KalosFriendSafari_Grass** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `grass-door`
- **KalosFriendSafari_Electric** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `electric-door`
- **KalosFriendSafari_Ice** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `ice-door`
- **KalosFriendSafari_Fighting** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `fighting-door`
- **KalosFriendSafari_Poison** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `poison-door`
- **KalosFriendSafari_Ground** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `ground-door`
- **KalosFriendSafari_Flying** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `flying-door`
- **KalosFriendSafari_Psychic** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `psychic-door`
- **KalosFriendSafari_Bug** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `bug-door`
- **KalosFriendSafari_Rock** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `rock-door`
- **KalosFriendSafari_Ghost** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `ghost-door`
- **KalosFriendSafari_Dragon** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `dragon-door`
- **KalosFriendSafari_Dark** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `dark-door`
- **KalosFriendSafari_Steel** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `steel-door`
- **KalosFriendSafari_Fairy** wild place 17x13, KalosTown, shares `LAYOUT_KALOS_ROOM_SAFARI_MEADOW`: a round meadow with one tree in the middle
  - doors: `way-out` to KalosFriendSafari_Hut `fairy-door`

## Places inside another map

- Anistar sundial: a part of KalosAnistarCity
- Small places that change a POKéMON: a part of KalosFrostCavern_1FRoom2
