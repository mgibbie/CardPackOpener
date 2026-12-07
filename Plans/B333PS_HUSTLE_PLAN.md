# b333ps simulator: the hustle, the studio and the music (plan)

Owner, 2026-12-05: "We need to make it more like Schedule 1. Beeps needs an inventory and NPCs with dialog trees that
let him grow & sell various strains of weed. Research how it works in Schedule 1 so we can replicate it. We also need
a studio minigame that represents recording raps. It will be Tetris based and you need to clear 24 lines before losing
to make a song. We are also going to have to pull every song by b333ps from YouTube to use a few as the standard
music in the game and have the rest be unlockable from this Tetris rap studio game."

**Status: plan only. Nothing here is built.** Section 9 lists what I need from the owner before each stage.

## 1. How Schedule I does it (research)

From guides and the Steam page (sources at the end). Where a line says *(from memory)* I did not find a source for it
in this pass and it should be checked before we lean on it.

- **Growing.** You buy seeds, soil and pots (a hardware store sells the gear; a supplier sells seeds). Better gear
  grows faster: a grow tent is about 15% faster, a better pot another 15%, and an additive speeds it further. The
  plant is planted, watered, left to grow and harvested, then packed for sale *(steps from memory)*.
- **Strains.** Four base strains, each with one effect and a base price: about $30 Calming, $35 Refreshing, $40
  Energizing, $45 Sedating. Dearer strains unlock later.
- **Mixing.** At a mixing station you add everyday ingredients one at a time. **Order matters.** Each ingredient
  adds an effect, and some change an effect already there into a different one. More and better effects raise the
  price. The player names the result.
- **Customers.** People around town are possible customers. You win one by giving a **free sample**; that also
  shows what they like. Each customer has effects they prefer and a standard of quality, and standards rise in
  later regions. Customers then **order by text message**: what, how much, for how much, and a time window. You can
  **counter-offer**. Night deliveries pay a bonus. A higher price means fewer people can afford the product.
- **Packaging.** Small orders want baggies; jars hold more. A customer will not always take a jar for a small order.
- **Growth.** Ranks (11, in tiers) unlock gear and regions. One **dealer** per region can be hired; he serves up to
  eight customers for a 20% cut. **Suppliers** unlock with regions. The end state is a chain that runs itself.
- **Police.** Being found with product, or out after curfew, is the risk. (We do not take this: section 9, answer 3.)

## 2. What we take, and what we do not

We take the **systems**: grow, mix, sample, text orders, counter-offers, dealers. We do **not** take Schedule I's
names, characters, town, recipes, effect names or art. Ours are written for Rhode Island and for Beeps. That is
both the house rule and the safer course.

The same goes for the studio game: it is a **falling-block puzzle of our own**, with the same idea the owner asked
for (clear 24 lines before the board fills). It will not be called Tetris, and it will not copy Tetris's look, its
piece colours or its exact rules for rotation and scoring. The Tetris Company enforces its name and its look
actively, and the game is public.

## 3. Inventory

- Beeps carries **8 slots**; the car's boot holds **12 more** (only reachable beside the car). Stacks: seeds 10,
  soil 5, baggies 20, jars 5, ingredients 10.
- One screen, opened from the phone or with a button (keyboard, controller and touch): what he carries, what is in
  the boot, move, drop.
- The delivery bag stays what it is: an order in hand is not an inventory item.
- **Save:** new fields only (`inv`, `boot`, `grow`, `strains`, `met`, `songs`). An old save reads as "empty" for
  each. Nothing existing is changed, so no migration; the save reader cleans and caps every field as it does now.

## 4. Growing

- **Where:** home on Cross Street. No interiors exist in the game today, so the grow room is a **screen** (as the
  garage is), not a room you walk round. A 3D interior is a later upgrade (section 9).
- **Gear:** pots (start with 2, buy up to 8), soil, seeds, a watering can, later a tent and a lamp. Bought from a
  hardware shop on the map, by talking to its clerk.
- **Steps:** soil in a pot, a seed in the soil, water. It grows on **the day's own clock** (the game has no wall
  clock, by the owner's earlier decision), so a plant takes about a day and a half of play, less with better gear.
  It wants water twice; a dry plant loses quality, not life.
- **Harvest:** each plant gives buds at a **quality** (Poor, OK, Good, Top) set by its gear and its watering.
- **Packing:** baggies (1) and jars (5).

## 5. Strains and mixing

- **Six base strains**, our own names, each with one effect and a base price. Two to start; the rest by rank or
  from a supplier. Names are RI jokes (drafts: Bucket Haze, Blackstone Kush, Quahog Purple, Coffee Milk, Gansett
  Gold, Hope Street Diesel). The owner edits the list.
- **Effects:** about 16 of our own (drafts: Mellow, Giggly, Focused, Hungry, Sleepy, Chatty, Zooted...). Each has
  a value.
- **Mixing:** a mixing table at home. Add kitchen ingredients one at a time (drafts: coffee syrup, hot sauce, a
  clam cake). Each adds an effect; some turn one effect into another, so order matters. Our own table, generated
  from a small rule set and pinned by a test. Beeps names the result.

## 6. People: dialog trees, customers, selling

- **A dialog engine** (`talk.js`, no drawing): a tree of nodes, each with a line and choices; a choice can need
  something (an item, a rank, a mood) and do something (give, take, pay, unlock, set a flag). One on-screen box,
  worked by keyboard, controller and touch. A test walks every tree and fails on a dead end or a missing node.
- **Who talks:** the hardware clerk, a seed supplier, a studio engineer, Maggie, and the customers.
- **Customers:** the 60 named people already in the game are the pool (their addresses, looks and happiness are
  there). Each gets two liked effects, a standard, and a budget. Not everyone is a prospect.
- **Winning one:** talk to them at their door and offer a sample. A good match makes them a customer.
- **Orders:** by text, in a new Messages screen on the phone: what, how many, how much, by when. Accept, counter
  or refuse. Deliver by hand at their door, as an Uber Eats order is.
- **Reward:** dollars and rank experience; a good deal raises their happiness (the meter that exists), a late or
  poor one lowers it.
- **Later:** one dealer per map who serves up to eight customers for a cut; suppliers who leave seeds to collect.

## 7. The studio

- **Where:** a studio on the Pawtucket map with an engineer at the desk. A session costs studio time (dollars).
- **The game ("The Booth", working title):** a falling-block puzzle on a 10 by 20 board. **Clear 24 lines before
  the board fills and the song is recorded.** Fill up first and the take is scrapped (the money is gone).
  It gets faster as the lines add up. The lines are the bars of the song: the counter reads "bar 7 of 24".
- **Controls:** keyboard, controller (Nintendo layout) and touch, as everywhere.
- **Each win** unlocks one song the player does not have, and says its name.
- The rules are a module with no drawing, with a seeded piece order, so a test can play a whole session.

## 8. The music

- **A player in the car:** songs play while driving, next / previous / off on the phone and on a button. It is
  its own switch, apart from the sound-effects switch, and it stops when the page is hidden.
- **Starter songs:** a few are there from the first day. The rest are locked, shown as "???" in the list, and
  come from the studio.
- **Files:** one audio file a song (about 3 to 4 MB), streamed, not loaded up front. They go in their own
  deployed asset folder, as the other games' big assets do, with a small list in the repo (title, file, length,
  starter or not).
- **This breaks a house rule on purpose:** the site's kit says button sounds and no music. This game gets music
  because the owner asked for it; I will record that as the owner's exception.
- **Where the files come from:** the owner's own YouTube channel (section 9, answer 1). Nothing is downloaded yet.

## 9. Decisions

**Answered (owner, 2026-12-06):**
1. **The songs are all the owner's** (recordings, beats, samples), and they are to be taken from his own YouTube
   channel. I said that YouTube's terms forbid downloading even one's own uploads and that the audio is
   recompressed; this was the answer. I still need the channel's address.
2. **A side hustle.** Deliveries stay the main loop; weed is a second income run from home, with the same
   customers, phone and day.
3. **Police: nothing new.** Tickets only, as now. Carrying product adds no risk.
4. **The grow room is a screen first**, like the garage. A 3D room may replace it later.

**Answered (owner, 2026-12-06, second round): "Build".**
5. **Real brands: "keep them".** Not to be raised again.
6. **Strain names: "sounds good also include all the classic names as well the real ones".** Six of ours and the
   classics by their real names (`b333ps/js/items.js`). Two of the classics are written as they are sold today
   (GSC, GG4), since their longer names are other companies' trademarks.
7. **The channel:** https://youtube.com/channel/UC8w5PNaLvLYSA6zzGe_cAkA

**Answered (owner, 2026-12-06, third round):**
8. **Starters: the YARYAR album** (its seven songs). **Everything else is unlocked in the studio game.**
9. **Songs with featured artists: the friend has to be picked up and brought to the studio**, and the game played, to
   unlock that song. A song with several friends on it wants all of them in the car (three fit). The owner will send
   pictures of the friends for their models; until then they are stand-in figures.

**What the channel is:** an auto-generated topic channel, with no upload list. Its tracks were found by search: 127
songs (`b333ps/data/songs.json`), 44 of them with friends on them (ten friends). The search may have missed some. Owner, 2026-12-07: six of the ten (Pro_fess0r, JD1, Ani Morrissey, Nuly, YBJ, The Hair Plug) are not in the game; `SOLO_ONLY` in songs.js takes them off every song as the list is read, so their songs are his own to record (Nate@Nite too, the same day: "get rid of him too". 84 solo, 36 with the three friends who are in it: Hearteyez, Hiker, Nel Fuoco).

10. **Where the audio is kept: its own Pages project** (owner, 2026-12-06: "Yes"). `magepunk-b333ps-audio`, one `<id>.m4a` a song; `npm run deploy-b333ps-audio` from the git-ignored `b333ps/audio/`.

**Built:** stage 11 (inventory, the boot, the save fields: `items.js`, `inventory.js`, `backpack.js`). Stage 12 (the dialog engine `talk.js` and its box `talkbox.js`; Gus at Bucket Hardware and Ray-Ray with the seeds, `shops.js`; what is spent comes off the day on sleeping). Stage 13 (growing: `grow.js`, the grow room screen `growroom.js` at his own door; pots, soil, seeds, water, harvest, baggies and jars; plants grow on the day's clock and overnight). Stage 14 (selling: `deals.js`, the door `knock.js`, the phone's Messages `messages.js`; a free sample wins a customer, they text, he answers or counters, and hands it over at their door). Stage 16 (the studio: Dez at The Booth, `booth.js` and its screen `boothbox.js`; a falling-block game of our own with nine pieces, 24 bars to a song; the save counts songs recorded as `cut`, which stage 17 turns into unlocked songs). Stage 17, first half (the songs told apart: `songs.js`, `data/songs.json`; the friends, `friends.js`; the phone's Music list, `musiclist.js`; Dez names the song a session records). Second half: the car's music (`radio.js`), with its switch, Back and Next on the Music screen.

## 10. Stages (one PR each, each with tests)

| # | Stage | Needs from the owner |
|---|---|---|
| 11 | Inventory, the boot, the save fields | nothing |
| 12 | Dialog engine; the hardware clerk and the supplier | nothing |
| 13 | Growing: pots, water, harvest, packing | nothing (a screen) |
| 14 | Customers: samples, Messages, orders, counter-offers | question 5 |
| 15 | Strains, effects and mixing | built 2026-12-07 (below) |
| 16 | The studio game | nothing |
| 17 | The music player and unlocks | question 7 |
| 18 | Dealers, suppliers, tuning from play | play |

Stages 11, 12, 13 and 16 need no more answers and can start when the owner says build.

## 11. Risks

- **Size.** This is about as much again as the game so far. Stages keep each piece shippable.
- **Rights:** the songs (question 1), the brands (question 5), the Tetris name and look (section 2).
- **A public page with drug dealing in it.** It is a cartoon, and it never shows how anything is really done;
  an age note on the title screen is cheap if wanted.
- **Phones.** New screens are plain panels; the studio game is a small canvas. The music is streamed.
- **Nobody has played any of it.** Every number will be a first guess, as before.

## Sources

- Mixing and base strains: https://www.pcgamer.com/games/sim/best-schedule-1-mixing-recipes-guide ,
  https://dotesports.com/indies/news/schedule-1-mixing-guide-10-best-mixes ,
  https://steamcommunity.com/app/3164500/discussions/1/599648491836279795
- Ranks, dealers, customers, suppliers: https://dotesports.com/indies/news/schedule-1-ranks-in-order-all-ranks-listed ,
  https://gameranx.com/features/id/534387/article/schedule-1-how-to-get-dealers/ ,
  https://gameranx.com/features/id/533782/article/schedule-1-how-to-get-customers/ ,
  https://www.destructoid.com/how-to-get-more-dealers-in-schedule-1/
- Growing speed and gear: https://sportskeeda.com/esports/how-grow-plants-faster-schedule-1 ,
  https://www.sportskeeda.com/esports/top-10-tips-beginners-schedule-1
- Deals and counter-offers: https://gamerblurb.com/articles/schedule-1-counter-offer-guide ,
  https://www.pcgamer.com/games/sim/you-may-act-like-walter-white-and-look-like-rick-and-morty-but-this-drug-dealer-sim-blowing-up-on-steam-isnt-just-a-goofy-meme-game
- The game's own page: https://store.steampowered.com/app/3164500/Schedule_I/

## 19. The operation: the idle phase (owner, 2026-12-07)

Owner: "once you have growers & dealers I want to transition into almost like an idle game post game phase where you
keep working to upgrade your idle earnings from the growing/dealing". Built in one go (rules `b333ps/js/ops.js`,
screen `opsbox.js`, tests `b333ps_ops_test`, `b333ps_hustlepage_test`). This replaces the old stage 18 (dealers).

- **When it opens:** after 10 sales made by hand (`OPS.UNLOCK`). Then "Operation" is on the phone.
- **Growers** fill a stash with bags (each: 2 pots, a quarter of a bag a minute per pot). They grow the dearest strain
  his rank can grow, so delivering (which raises rank) still raises what the operation earns.
- **Dealers** sell from the stash (half a bag a minute each) and put the money, less their cut (30%), in a safe.
- **The real clock:** it runs whether the game is open or not, up to 12 hours at a go. A full safe stops the dealers;
  a full stash stops the growers. So the loop is: come back, collect, spend it on the next upgrade.
- **Seven upgrades**, each dearer than the last: hire a grower (12), more pots (6), train the growers (3: better
  bags, dearer), hire a dealer (12), more customers per dealer (8), better terms (5: the cut falls 4% each), a bigger
  safe (10: doubles).
- The screen says which side holds the other back ("More is grown than your dealers can sell").
- Money collected counts as the day's hustle money (in his pocket at once, banked on sleeping). No experience for it.
- Kept in the save (`ops`), in the kept day, and across maps.

Not built: named growers and dealers (they are numbers), anything that can go wrong (a bust, a thief: the owner said
police stay tickets only), prestige. Every number is a first guess.

**Towns (2026-12-07, second pass).** The part with no top: after Pawtucket the operation moves into Rhode Island's
other 38 cities and towns, in order (`TOWNS` in ops.js), Central Falls first for $3,000, each 1.4 times dearer. Each
town makes the whole operation a quarter bigger (grown, sold, stash, safe), so the safe takes as long to fill as
before. Needs one grower and one dealer. The phone's button reads "Operation (safe full)" when the dealers have
stopped, and the game says so once when it happens during play. His pocket tops out just under a billion (a save holds
no more): the safe keeps what he cannot carry. Money from the operation banks no stars (stars come from deliveries).

**The buzz (2026-12-07, third pass).** His own work speeds theirs: each order he delivers adds 3 minutes of buzz and
each sale by hand 2, up to 30 minutes ahead. While there is buzz the growers and dealers work at double speed (the
stash and the safe hold what they did). So playing the game is the fastest way to grow the idle earnings. Kept in the
save (`ops.buzz`, the time it ends).

## 20. Effects and mixing (stage 15, built 2026-12-07)

Owner: "Continue improving the game". This was the one stage of the plan left unbuilt. `b333ps/js/mix.js` has the rules; `items.js` the twelve effects (`EFFECTS`) and the six things to mix in; the grow room screen has the mixing under the packing.

- **Effects:** Mellow, Giggly, Locked In, Hungry, Sleepy, Chatty, Zooted, Wired, Cozy, Zesty, Dreamy, Bold. Each has a worth (8% to 30% of a bag's price). Every strain has one of its own in it.
- **Things to mix in** (Gus's snack shelf, $3 to $6): coffee syrup, hot sauce, a clam cake, frozen lemonade, honey, a johnnycake. Each adds one effect and turns three others into something else, so the order matters. The table is hand-written, ours, and pinned by `b333ps_mix_test`. The dearest effects (Zooted, Dreamy, Locked In) are only reached by a turn or by the strain.
- **A mixed bag** is `bag:<strain>:<quality>:<effects>` (letters in order, four at most). Unmixed bags are as they were, and pay as they did.
- **What it pays:** at the door, the agreed money and, for each mixed bag, its price times the worth of what is in it. Each person likes two effects (`tasteOf().fx`, shown in their text): one of those counts twice. A sample with a liked effect in it is taken a grade worse.
- **Not done:** the operation's growers and dealers do not mix. Jars cannot be mixed. Beeps does not name a mix. Every number is a first guess.

## 21. Buying from the phone, and the box (owner, 2026-12-07)

Owner: "be able to buy anything from my phone and it arrives in a box instantly outside beeps house for him to go pick up. the phone needs to be able to access all buying of things so i would like additional focus on improving the phone".

- **The phone's Shop** (`store.js` rules, `storebox.js` screen, a tile on the phone): six shelves. Growing gear, bags and jars, things to mix in and seeds are the shops' own stock at the shops' own prices (a test walks every shop's tree and compares). Vehicles and delivery gear are the garage's.
- **The box:** a hold of its own (`INV.BOX` 24 slots, the save's `box`). What he buys is in it at once, wherever he is; it stands by his door on the home map while there is anything in it. On foot beside it, Act empties it into his backpack; what does not fit stays.
- **Vehicles and gear** are not boxed. They are his at once (`bought`, kept with the day until he sleeps on it); gear works from then, a vehicle is chosen in the garage that night as before.
- **Same price as the shops, no delivery charge:** my choice, not the owner's. The shops' use is that the thing is in his hands there and then.
- **Not on the phone:** a studio session (it is an hour at The Booth, not a thing).
- Also fixed: an offer that came or went while the phone was out moved the focus to another button.

**Shops spread over the maps (owner, same message: "a bunch of shops spread out over the map").** `shops.js planStores`: five more on each of the three maps (two variety stores, a garden supply, a hardware store, a seed seller on a triple-decker's steps), placed as far from each other and from the first three as the map allows, the same every time. Each sells what the phone has on those shelves at the same price (a test compares). Names and people are made up. Their figures and name boards are only drawn from within 160 m.

## 22. His things on the account: traded, bet, sold (owner, 2026-12-07)

Owner: "i want all of the items synced with the overall inventory of the game and made to be tradeable and bettable". Asked which should be worth stars, since the Operation makes money without limit and money buys shop goods: **"Only what he grew"**.

- **The save is the device's** (it reaches the account when a day is slept on), so the server never takes a thing out of a save. The account's own hold is **the locker**, on the save's row (`server/b3locker.mjs`), so a save and what left it are one guarded write.
- **Out of the game:** the phone's Inventory app (`locker.js`, `lockerbox.js`). Send puts a thing in a parcel (`send`); the parcel leaves with the day he sleeps on (`posted`, with an id) and is put in the locker once. Until the account says it has it, it stays posted and goes again with each save.
- **Into the game:** Bring to my door asks the account (`b333ps-locker-take`); the things are set aside (`out[id]`) and put in the box at his door at once. `took` remembers the parcels in his box; the next save slept on tells the account, which lets them go. A parcel set aside that the game does not remember is put in the box when it next looks.
- **On the account** they are a kind of the trade system (`offer.b3`), held as every kind is, and can be bet and sold the same way.
- **Worth** (`site/values.js b3Value`): buds, bags and jars, plain or mixed, at $100 of what a bag sells for = 1 star. Everything a shop sells has no star value: it can be traded, not bet or sold. Vehicles and gear are not things and stay his.
- **Why at the day's end, not at once:** the account's copy of a save is a day behind the device. A thing taken out of the game in the middle of a day would still be in the account's copy, and a second device that took that copy up would have it again. Leaving with the save closes that.
- **The Inventory page** (inventory/inventory.js): a b333ps section with what is on the account (each with its worth, or "trade only"), what is held, and what is still in the game on this device (read from the day in hand, shown only: the game sends it). The trade window has a b333ps tab; the sell ribbon and a stake's picker take what he grew.
