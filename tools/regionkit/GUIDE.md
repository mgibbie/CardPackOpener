# The region kit

Write a region in plain text. The kit makes the maps, scripts, teams and names, and refuses what cannot work.

	node tools/regionkit/cli.mjs tools/regions/UNOVA              compile into a temp folder
	node tools/regionkit/cli.mjs tools/regions/UNOVA --check      only look
	node tools/regionkit/cli.mjs tools/regions/UNOVA --release    look, and refuse every todo and stand-in
	node tools/regionkit/cli.mjs tools/regions/UNOVA --write      into overworld/data and the shared tables
	node tools/regionkit/cli.mjs tools/regions/UNOVA "Route 1" --write      only that place
	node tools/regionkit/cli.mjs tools/regions/UNOVA "Route 1" --mine --check   read only that place; the others count as not written
	    --more DIR,DIR     (any command) tilesets/, layouts/ and people/ the game does not have yet
	node tools/regionkit/cli.mjs describe tools/regions/UNOVA "Route 1"
	node tools/regionkit/cli.mjs spots LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	node tools/regionkit/cli.mjs words pictures lass       what there is: pictures music sounds classes items moves species abilities layouts

`spots` draws the ground with its numbers and says what each letter means. A single place is written only when every place it leads to
is in the game already (or is written with it); write a new region whole the first time.

A refusal says `places/Route1.txt:12  G1  what is wrong`. Nothing is written until all is well.
Whole region to copy from: `tools/regionkit/sample/`.

## Files

	tools/regions/UNOVA/region.txt               names, music, pictures, badges, the list of places
	tools/regions/UNOVA/places/Route1.txt        one file for each place, with all its rooms
	tools/regions/UNOVA/ground/layouts/*.json    the ground (made by the map tools), and LAYOUT_X.spots.json with named spots
	tools/regions/UNOVA/names.json               written by --write: every flag and trainer the game has. Never edit it.

Indent with **tabs**. `# ` begins a comment. `;` puts two deeds on one line. A line ending in `,` goes on in the next.
Capitals do not matter, except in names people read. In speech: `{player} {item} {pokemon} {number}`.
Each `"..."` is one page; two lines of 36 letters are cut for you where the words end.

A spot is `@12,3`, a name from the ground `@square`, a mark `@west`, or a step from one `@square+-2,1`. `@3,4..@6,4` is a piece of ground.

## region.txt

	region UNOVA after SINNOH
		arrive Harbour@pier, captain @pier+2,0       where you come ashore, and where the captain who sails you home stands
		badges FIRST BADGE, SECOND BADGE
		music town MUS_A ; route MUS_B               also city sea cave underwater building gym center mart
		music building same                          houses play on what the town around them plays; a building that is a place of its own needs its `music`
		center ground LAYOUT_X nurse @7,2            the ground of every `use center`
		mart ground LAYOUT_Y clerk @1,3              looks over the counter by itself; or say: clerk @1,3, faces right
		picture keeper = policeman                   your own word for a picture
		class keeper = Policeman                     the word before a trainer's name
		cast PIP bug_catcher                         somebody who only comes in scenes
		outside ferry open = FLAG_SOMEWHERE          a flag of another region, to ask about; the game must know it
		event bell rung "note for yourself"          an event with a line here may be asked for before the place that sets it is written
		only one of wet chosen, hot chosen           events of which never two are set; scenes and people on one tile may then ask one each
		retired FLAG_UNOVA_OLD                       gone on purpose (saves may still hold it)
		renamed FLAG_UNOVA_OLD -> FLAG_UNOVA_NEW     the kit keeps using the old name; also VAR_, TRAINER_ and MAP_ names
		places
			Harbour
			Route 1
			Far Moor todo                            named, not written yet

The captain of the S.S. ANNE never moves: give him an open tile of his own, beside the landing and never on it, that shuts no way.

```region
	picture keeper = policeman ; helper = lass
	class keeper = Policeman
	outside ferry open = FLAG_SYS_GAME_CLEAR
	event bell rung "the old bell in the yard"
```

## A place

	place Route 1   kind route, ground LAYOUT_X, music MUS_A, weather rain

`title South Province Area Two` in a place: what the banner says there, where several maps are one country and the place's own name is only ours.
`kind`: town city route sea cave underwater building gym. Without `ground`, Route 1 takes `LAYOUT_UNOVA_ROUTE_1`.

```town
	fly @square
	mark bench @3,14
	weather rain
	door @door3 -> room Shed
	sign @8,11 "YARD. Mind the wet paint."
	room Shed   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
		read @5,4 "A saw, a hat, a very old sandwich."
```

A door is written once if it leads to a room: the kit makes the way back. Between places both sides say it.
Where no door is drawn and you just walk on (a gate, a log, the mouth of a gorge), both sides add `, open ground`: `door @gate -> Moor@south, open ground`.
Edges: `north -> Route 2`, or `north -> Route 2, offset -4`.

A way that is closed for now. The person must stand in sight of it, and says why. The way opens by itself:

	north -> Route 2   closed until FIRST BADGE by OTTO "The bridge is not safe without a badge."
	door @door2 -> Gym@mat   closed until bell rung by OTTO "Nobody is in."

`closed until` stands on the line of the way itself, never on a line under it.

You are stopped on the edge or before the door. When there is no room to stand there, say on which tiles instead:

	north -> Route 2   closed at @10,3..@11,3 until bell rung by OTTO "Not yet."

With nobody at it, the door itself is locked (or the bar across the road says enough). Only doors and `shut` may do without a person:

```town
	door @door4 -> room Attic   closed until bell rung "It is locked."
	room Attic   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	person MAX man @8,13
		before bell rung: "Ding." ; set bell rung
		then: "Try the attic now."
```

To shut a way in the middle of a map, name the whole row and which way you are sent back. One person stands on it or beside it.
The kit warns when there is a way round:

```field
	shut @10,8..@11,8, back up, until bell rung by OTTO "The road is up. Come back later."
	person OTTO man @11,8, until bell rung, "Mind the hole."
	person ANNA lass @13,6
		before bell rung: "Ding." ; set bell rung
		then: "Off you go."
```

A side with two openings has two names, as `cli.mjs spots` shows them: `south-2 -> Route 4` is that opening only, and `south -> Route 3`
is every opening of the side that no other line names (a road and the water beside it may lead to the same place).

`deep snow @a..@b, @c..@d until EVENT` sends you back from the outside until the event is set; from inside you may always walk out.

`use center @door3` and `use mart @door4` make the whole room, with nurse, clerk, door and way back. Under a mart, `sells ...`
gives it goods; people and things under either are added to the room.

Floors and ways inside:

```town
	door @door4 -> floor 1F
	floor 1F   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	floor 2F   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	floor 3F   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	stairs 1F@2,3 <-> 2F@2,3
	hole 2F@8,3 -> 1F@8,4
	warps 2F@9,5 <-> 3F@9,5, 3F@2,2 -> 1F@1,5
	on 1F:
		lift @5,4: 1F@5,3, 2F@5,3, 3F@5,3
	on 2F, 3F:
		read @6,4 "The same cup of tea on every floor."
```

`drop @3,3 -> @3,6` lets you down inside one room (a rope, a slide); `hole` does the same with a fall.

A cave or a tower may be made only of floors: leave out `ground` in the `place` line, and give one to each `floor`.
People and signs then stand under `on 1F:`, and other places say which floor they lead to: `door @cave -> Low Cave 1F@mouth`.

	place Low Cave   kind cave
	floor 1F   ground LAYOUT_X
	floor B1F  ground LAYOUT_Y
	stairs 1F@3,4 <-> B1F@3,4

## People

`person NAME picture @x`, then how they stand and when they are here. No name: `person little_boy @x`. Two alike: `little_boy#two`.

```field
	person ANNA lass @13,12, faces left, "Mind the ledge."
	person MAX man @15,15, looks around, until bell rung, "I heard a bell once."
	person little_boy @13,20, wanders 1, "Round and round!"
	person old_man_1 @8,13, paces 2, from bell rung, "Was that the bell?"
	person woman_1#ringer @5,12
		before bell rung: "Ding dong. There." ; set bell rung
		then: "My ears still sing."
```

`from X` comes when X happens, `until X` goes. `here if X and not Y` for more.

### States

The first true line speaks. One must always be true; `then:` is for all that is left.

```field
	person ANNA lass @13,12
		once: "Welcome! Take this." ; give Potion 2 ; give Pecha Berry
		before STONE BADGE: "ROCCO is hard to beat." "Bring water."
		if Potion and money 500: "You are well prepared."
		after STONE BADGE:
			"You did it!"
			"The whole yard heard."
	person MAX man @15,15
		daily: "One a day." ; give one of Oran Berry, Pecha Berry
		then: "Tomorrow, then."
```

What can be asked: an event (`bell rung`), a badge (`STONE BADGE`, or `badge` for the one of this place), `NELL beaten`,
`scene The bell`, an item (`Potion`, `3 of Potion`), `money 500`, `friendship 200`, `seen 50`, `caught 50`, `SHINX in the party`,
`on Monday:`, `outside ferry open`; and `not`, `and`, `or`, `( )`. With the clock in the engine: `morning`, `day`, `night`.

An **event** is anything you `set`. One nobody sets is refused, one nobody asks about gives a warning.

### Deeds

Under a state, in a sign, or in a scene. On a `person` line a comma stands before the speech; in a scene none: `PIP "Hi."`

```field
	person ANNA lass @13,12
		after bell rung: "Good night."
		if 2 of Potion:
			ask "Two POTIONS for a berry?"
				yes: take Potion 2 ; give Sitrus Berry "It is a good one." ; set bell rung
				no: "Your choice."
		then:
			choose "Where to?" The yard, Nowhere, Tell me more
				The yard: "Hold on!" ; shake ; wait 1 ; warp to Yard@square
				Nowhere: "Fine by me."
				Tell me more: "There is a yard." ; ask again
				leave: "Hey! I was talking."
	person nurse @15,15
		"You look tired." ; heal "Better."
	sign @13,3
		if STONE BADGE:
			"FIELD. Champions walk here."
		else: "FIELD."
```

`give one of A, B` picks one. `unset X` takes an event back. `weather rain` lasts until you leave. `end` stops the talk,
`end for now` stops it without using up a `once`. An item given twice is refused, so a gift stands under `once`, `daily`, a price, or `before X` with `set X`.

### Trades

```field
	person CLIFF hiker @15,15
		trade BIDOOF for BUNEARY named CLOVER, holding Oran Berry
			ask "My BUNEARY for your BIDOOF?"
			no "Another day."
			done "Be good to it."
```

`trade anything for BUNEARY` takes whatever you pick. The three lines beneath are the trader's own words; `{player}` works in them, the other three do not. Without them he says the stock lines.

## Trainers

Only the species, **weakest first**. Levels follow the player and are never written.
In brackets, each part if you want it: `SPECIES (Ability; Move, Move, Move, Move; holding Item; shiny)`. What you leave out the engine picks.
A swimmer with the picture `SWIMMER_F_WATER` or `SWIMMER_M_WATER` stands in the water; nobody else does.

```field
	trainer NELL lass @4,5, faces right, sees 3
		SHINX, BIDOOF (Simple; Tackle, Growl; holding Oran Berry; shiny)
		meet "You looked!"
		beaten "I looked away."
		talk "It is hard not to look."
		won: give Potion "For the road."
		rematch daily, team SHINX, LUXIO or STARLY, STARAVIA
			ask "Again?"
			beaten "Again!"
	trainer AGNES lass @13,12, faces down, class Beauty
		STARLY
		meet "Mind my shoes."
		beaten "My shoes!"
		talk "They will dry."
	trainer IDA & UWE lass & camper @9,17 & @10,17, faces up, sees 2
		SHINX & STARLY
		meet "We walk together," & "so we fight together."
		beaten "You split us up!" & "I ran into her."
		talk "Still together." & "Just slower."
```

A pair fights side by side: whichever of the two sees you, or is spoken to, both step in, and both are beaten together.
`won:` and `rematch` belong to the pair, not to one of them.
A rematch may have several teams, with `or` between them; which one comes is drawn by lot each day.

The word before the name comes from the picture; `class Beauty` on the line, or `class picture = Beauty` in region.txt, sets it. A picture without one gives a warning.

Three things sound alike. `beaten "..."` is what the trainer says when he has lost. `won:` is what happens when **you** win,
`lost:` when you lose; `lost:` only after `may lose` (example under "Fights and parts of their own").

A gym: `badge NAME`, one `leader`, and what opens when.

```gym
	guide @8,14, faces left
		before badge: "ROCCO likes stone. Bring water."
		after badge: "Well done!"
	trainer NORA lass @3,11, faces right, sees 3
		GEODUDE
		meet "Stop!"
		beaten "Oh, go on."
		talk "He is up there."
	opens @1,9..@11,9 when all beaten, shut like @4,9
```

`opens` shuts those tiles until then. Name the whole width: the kit warns when there is a way round.

```leader
	leader ROCCO gentleman @6,3, faces down
		GEODUDE, ONIX
		meet "..."
		beaten "..."
		won: "Take it." ; badge ; give TM Rock Tomb
		talk "..."
```

## Things

```field
	item Poke Ball @20,3
	item 3 of Potion @20,15
	item Potion#second @3,22, from bell rung
	hidden Repel @3,19
	berry Oran @18,13
	cut @16,23, stays
	boulder @7,23
	mark middle @11,23
	mark east @19,23
	reach @east from @middle needs CUT
	sign @13,3
		before bell rung: "The sign swings. Ding." ; set bell rung
		then: "It has stopped."
	standing SHINX @18,19
		"It does not move an inch."
		fight
			gone: "It ran off, happy."
			caught: "The BALL is still warm."
			ran: "It sits down again."
	wild grass: BIDOOF 45, STARLY 45, rare BUNEARY
```

After a wild fight `gone:` is for a POKeMON that was beaten or caught, `ran:` for one that is still there. `caught:` beside them has the caught one to itself;
what `gone:` sets, `caught:` must set too.

`rock @x` is a rock to smash. `reach` is a promise you make: the kit walks it, and refuses if it can be reached without CUT, or not even with it.
A second `item Potion` in the same place needs a `#tag`. Wild lists: `grass floor water rocks old rod good rod super rod rods`; the numbers are weights. At night the engine mixes its own night dwellers into every grass; `only these` keeps them out, once the engine has it.
A place has **one** list for its grass. Where the old game has two patches with different lists, write one list with the shares of both added up.
In a cave say `floor`; `wild cave:` is the same.

## Puzzles

```room
		switch @5,4 "A lever. Pull it?" changes @9,2 to @5,5, sets lamp lit
		person ANNA lass @2,3
			before lamp lit: "It is dark in here."
			then: "Ah, light."
		quiz @6,4 "How many legs has a table?" Three, *Four, Five
			right: "Correct." ; set quiz won
			wrong: "Count again."
		person MAX man @8,3
			before quiz won: "Nobody knows it."
			then: "You knew!"
		order @5,5, @6,5
			done: "Something clicks." ; set order found
			wrong: "It springs back."
		person little_boy @8,6
			before order found: "Press them in the right order."
			then: "Click!"
```

`switch` turns on and off again; `*` marks the right answer; `order` wants its spots pressed from left to right as written.

`opens @x when COND` (under a gym also `when all beaten`) shuts tiles that are drawn open, with the look of a closed one: `, shut like @y`.
A tile drawn **solid** opens the other way about, and may be a door. Say what it looks like then:

```field
	opens @9,1 when bell rung, open like @10,1
	door @9,1 -> room Vault
	room Vault   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1
	person ANNA lass @13,12
		before bell rung: "Ding." ; set bell rung
		then: "The rock moved!"
```

Something solid that only looks different then (a statue that glows): `opens @x when COND, shut tile 9, stays solid`.

`open tile 412` and `shut tile 9` take a number of the tileset. Real doors shut this way too: `opens @door2 when COND, shut like @wall`.

A place that looks different later: another ground of the same size.

```field
	person ANNA lass @13,12
		before bell rung: "Ding." ; set bell rung
		then: "Look at the pocket."
	state after bell rung:
		ground LAYOUT_TRIAL_SHUT
```

## Scenes

`scene TITLE   once, HOW IT STARTS[, after X]`. How: `step on @a..@b` (or `@a, @b, @c`), `on enter`, `on enter by south`, `talk to NAME`.
`every time, step on ...` for one that repeats; it must leave you off the tile. You cannot walk until a scene ends.
Whoever speaks stands at most two squares above you or two below: on a small screen the picture ends there. Nobody who is to be
talked to stands behind the squares of a scene that starts before him: you would never reach him.

```field
	person ANNA lass @13,12, faces left
		"Quiet again."
	scene The bell   once, step on @10,8..@11,8
		PIP enters from north to @10,6
		PIP runs beside you
		PIP "Did you hear that?"
		ANNA !
		ANNA jumps
		ANNA walks to @12,10
		ANNA faces PIP
		ANNA "It was me."
		ask "Were you scared?"
			yes: PIP "Me too!"
			no: PIP "Hm. I was."
		battle PIP (SHINX, BIDOOF)
			beaten "Now I am scared."
		heal
		give Oran Berry 3 "For your team."
		you face ANNA
		PIP leaves north
		ANNA goes home
	scene Two again   once, talk to ANNA, after scene The bell
		ANNA "Watch this."
		ANNA walks slowly to @13,10
		wait 1
		ANNA goes home
		battle wild SHINX
			gone: ANNA "Poor thing."
			ran: ANNA "Run!"
```

`hall of fame`, in the region's last scene: the engine writes the team into the book, makes the player this region's Champion (the badge page, the NEXT line,
a friend's visit and FLY all ask for that; an event of your own does not do it), heals the team and says so.

Also: `NAME jumps`, `you walk to @x`, `you walk down 1`, `NAME appears at @x`, `NAME vanishes`, `NAME stays`, `NAME leaves by @door1`,
`NAME faces you|@x|left`, `everyone leaves south`. Over a head: `NAME !`, `NAME ?`, `NAME heart`, `NAME ...`.

`ANNA and PIP walk to @1,2, @2,2`: they set out together, each to his own place, and the next line waits for the last of them.
Whoever finds his next tile taken stands still for a step.

- The kit walks everybody round closed tiles, people and you, from **every** tile the scene can start on.
- Losing a fight sends you away and the scene starts over next time. So nothing may be given or set before a fight.
- A game closed in the middle of a scene plays it again from the start. What was given or taken is not given or taken twice; the kit
  remembers each thing by its name, so a scene that is in the game already keeps its gifts (or says `renamed`). Write `take` right before
  the `give` it pays for: closed between the two, a scene that waits for the thing you gave away would not start again.
- The same goes for a person: whoever closes the game after `set E` finds the way `before E` shut. So the gifts of such a way stand
  before its `set E` (refusal O8). The kit writes `once`, `daily` and the event a gift belongs to down before it hands the thing over;
  a gift needs no trick of yours to be given once. `overworld/tests/region_close_lib.mjs` closes the game at every box of a region.
- All who came must `leave`, `go home`, or `stay` (then a `person` line `from scene TITLE` must stand on that very tile).

A rival whose team depends on what you chose: one scene for each choice, on the same tiles, and a `#tag` for each team.

```field
	person ANNA lass @13,12
		before water chosen or fire chosen:
			choose "Which one?" Water, Fire
				Water: set water chosen
				Fire: set fire chosen
		then: "Good choice."
	scene Rival wet   once, step on @10,8..@11,8, if water chosen
		PIP enters from north to @10,6
		battle PIP#wet (SHINX)
			beaten "Hm."
		PIP leaves north
	scene Rival hot   once, step on @10,8..@11,8, if fire chosen and not water chosen
		PIP enters from north to @10,6
		battle PIP#hot (BIDOOF)
			beaten "Hm."
		PIP leaves north
```

## Written once, used often

```field
	mould watcher(WHO, AT, LINE)
		person WHO man AT, looks around
			"LINE"
	use watcher(TOM, @13,12, "All quiet.")
	use watcher(TIM, @15,15, "All quiet here too.")
```

A mould in region.txt can be used in every place. `todo "what is missing"` stands anywhere; `--release` refuses it.

## Fights and parts of their own

- `battle PIP (...) with ANNA (...)`: ANNA, who must be there too, fights at your side with her own team, for this one battle.
- `battle NAME (...), may lose`: the story goes on either way, with `won:` and `lost:`.
- `battle wild X, boss` (and `fight, boss` under `standing`): one of a kind; it stands above your own levels as a legend does.
- `no catching` goes behind it in the same way: `battle wild X, boss, no catching`.
- `music NAME` until `music off` or until you leave the map; `sound fanfare badge` once (`words sounds` lists them); `cry SNORLAX` is the voice of a POKéMON.
- `black` shuts the picture, `light` opens it. A scene that ends, or breaks, lets go of it by itself.
- `give pokemon` and `give egg` never have a level: they come at the player's own.

```field
	person ANNA lass @13,12
		"I am good in a fight."
	scene Side by side   once, talk to ANNA
		PIP enters from north to @10,6
		PIP ?
		ANNA ...
		ANNA and PIP walk to @15,11, @11,8
		ANNA heart
		battle PIP (SHINX) with ANNA (STARLY)
			beaten "Two against one!"
		PIP leaves north
		ANNA goes home
	standing SHINX @18,19
		"It looks down on you."
		fight, boss, no catching
			gone: "It bows, and is gone."
```

```field
	person ANNA lass @13,12
		sells Potion, Rare Candy 9000
	person MAX man @15,15
		by night: "Sleep well."
		once: "This one likes you." ; give pokemon SHINX named SPARK, holding Oran Berry
		then: "Now it is yours."
	person woman_1 @8,13
		teaches Thunder Punch for money 2000
	person gentleman @10,15
		name rater
	person old_man_1 @5,16
		day care
	person old_woman @8,16
		move reminder
	person man#two @12,16
		move deleter
	person little_girl @15,19
		once: "Found it!" ; give money 100
		then: "Found nothing."
	person lass#egg @18,19
		once: "Keep it warm." ; give egg SHINX
		then: "Is it warm?"
	scene Rival   once, step on @10,8..@11,8
		music sinnoh_MUS_DPP_LAKE
		black
		wait 1
		light
		PIP enters from north to @10,6
		battle PIP (SHINX), may lose
			beaten "You win."
			won: PIP "Strong!"
			lost: PIP "I win!"
		music off
		PIP leaves north
```

Levels follow the player in every region past Sinnoh (`POSTGAME_REGIONS` in `overworld/ow_scaling.js`): trainers, wild ones, gifts and eggs.
A region with a name that is not in that list stands at levels 1 to 6; add the name there first.

An engine that lacks a part a form needs is refused (R5), or the kit stands in for it and warns; the list is in `features.mjs`.
`--assume shops` compiles as if the part were there.

## The region's row

The kit writes `region.json`: where the ship lands, the badges, the places to fly to. Copy it as a row into `overworld/regions_extra.json`.
That gives the region its page in the badge case, its page on the fly map and its berth on the S.S. ANNE, but only once its `open` says `true`.
It stays `false` until the owner opens the region. What the row knows by itself, shut or open: which region a map is in, and that field moves ask for no badge.
By hand, if you want them: `"gates": { "surf": 6 }` (that move needs six of its badges), `dot` and `px` for each fly place, `image` for the map's picture.
Then `node tools/gen_map_regions.mjs`.

Not built (T4): quests with counters, double and horde fights by a word, photo, haircut and dress desks, `may lose` against two.
What to write instead:

| The old game has | Write |
|---|---|
| a quest that counts | one event for each step, and `if A and B and C:` |
| two trainers who jump in together | `trainer IDA & UWE ...` |
| a horde | a plain wild list |
| a skater, a trainer on wheels | a trainer who `paces` or `looks around` |
| roller skates, another ride | `give BICYCLE` once, or an event people talk about |
| words for a boy and for a girl | the boy's: the player is always RED (`if you are a girl:` compiles, and is never true) |
| two wild lists for one kind of ground | one list, shares added |
| a present picked by the shop, a photo, a haircut | a person with `daily:` and a small gift |
Puzzles tied to one map of the old games (cans, beams, ice, cracked floors: R6) cannot be placed.

## Codes

T text, W a name that does not exist, G ground, D doors and ways, P people, O order of events, S scenes, R region and engine.
Each has a wrong text and a right twin in `refusals.mjs`, and `overworld/tests/region_kit_test.mjs` compiles both.
What the kit asks of the engine is tried in the game by `overworld/tests/region_engine_test.mjs`.
