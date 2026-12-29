# Sprites made with Gemini: who is drawn and who is left

Owner, 2026-12-29: "make me a list of missing gym leader sprites so we can make them with Gemini later also", and "figuring out who should be the gym leader in each Ransei city". Then: spend what is left of the $100 on them, gym leaders first, and stop at the cap.

## Where it stands (2026-12-29)

- **51 of 96 people have a sheet: all 25 gym leaders and 26 others.** 45 are left (42 needed, 3 optional).
- **The Google account is out of credit again** (its answer: HTTP 402): it took ten more people, then stopped. Nobody else can be drawn until the owner adds some in Google AI Studio, under Billing.
- **Money:** $96.73 of the $100 cap is spent, **$3.27 is left**. The last ten people cost 34 cents, so the other 45 need about $1.60 and the cap is enough, with some over to redraw Brassius and Iono.
- The sheets are **not in the game yet**. They have been looked at enlarged, front, back, side and every step, but not on a map in the running game.

| | Good | Fair |
|---|---|---|
| Ransei leaders (17) | Oichi, Hideyoshi, Motonari, Motochika, Ginchiyo, Shingen, Kenshin, Ujiyasu, Masamune, Nene, Kotaro, Ieyasu, Mitsuhide, No, Nobunaga | Yoshimoto, Yoshihiro |
| Paldea leaders (8) | Katy, Kofu, Larry, Ryme, Tulip, Grusha | Brassius, Iono |
| Others (26) | Rika, Poppy, Hassel, Geeta, Crispin, Lacey, Drayton, Okuni, Hanzo, Tadakatsu, Morgan, Sordward, Shielbert, Honey, Giacomo, Mela, Atticus, Eri, Nemona | Amarys, Keiji, Plumeria, Nita, Evelyn, Dana, Ortega |

Weak in all of them: the arms do not swing, and from the side Drayton, Katy, Kotaro, Lacey, Larry, Mitsuhide, Okuni and Poppy take very small steps.

**Left, in the order to draw them** (the names are the ones the tool knows):

1. Paldea's story: `penny,arven,clavell,clive,sada,turo,jacq,raifort,tyme,salvatore,saguaro,dendra,miriam,kieran,kieran_champion,carmine,perrin,briar,ogre_clan_a,ogre_clan_b,muramasa,cyrano`
2. Ransei's rivals and villains: `ranmaru,yukimura,hero,heroine,mitsunari,kiyomasa,masanori`
3. Story people, Alola to Hisui: `wicke,dulse,zossie,phyco,soliera,sina,dexio,emma,peonia,ball_guy,ginter,vessa`
4. `az`, alone and last: he gets a frame 32 wide, still 32 tall (the tool makes that; the game has not been tried with it)
5. Optional: `snacksworth,kieran_festival,carmine_festival`

**How to go on:** `node tools/sprites/people.mjs --names penny,arven,clavell,clive`. It draws two people a picture, writes every call in the ledger, skips whoever is drawn, and stops at the cap. The top of that file says how it works, where things go and how to mend a sheet for free. Point `SPRITE_SPEND` at the real ledger and `PEOPLE_WORK` / `PEOPLE_REFS` at the folder with the earlier answers and the reference pictures. They are not in git; without a ledger the tool refuses to draw.

## About the list

- Every gym leader of Kanto, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola (captains and kahunas) and Galar, and every clan leader and warden of Hisui, already had a usable sheet. See "Free".
- No trainer in the overworld game has a separate battle portrait. If you want those too, that is a second list as long as this one.

**What one sheet is:** the walking sheet the overworld uses: nine 16x32 frames in one row (standing and two steps, facing down, up and left; right is left mirrored). 16 colours at most, drawn like Emerald's people. AZ needs a taller frame. Colours below were judged by eye from art, so check each result against official pictures.

**Shared bodies, to pay less:** the four Battle Chatelaines, the two royal brothers, the Ultra Recon Squad, and the Ogre Clan (two looks for seven people).

## Who leads each Ransei kingdom

Ransei is played as a gym region, so each of the 17 kingdoms gets one leader. The rule: whoever rules it in Pokémon Conquest's main story.

| # | Kingdom | Type | Leader | Why |
|---|---|---|---|---|
| 1 | Aurora | Normal | Oichi | The player rules Aurora in the main story, so the seat is open. Normal is her first speciality, she is the companion from the start, and she commands Aurora in several other episode sets. Runner-up Muneshige. |
| 2 | Ignis | Fire | Hideyoshi | Main-story ruler, Fire first. Runner-up Yukimura. |
| 3 | Greenleaf | Grass | Motonari | Main-story ruler, Grass only. Runner-up Magoichi. |
| 4 | Fontaine | Water | Motochika | Main-story ruler, Water only. Runner-up Ina. |
| 5 | Violight | Electric | Ginchiyo | Main-story ruler, Electric only. Holds Violight in every episode set that includes it except Kenshin versus Shingen, where it is on Shingen's side. Runner-up Hanbei. |
| 6 | Chrysalia | Bug | Yoshimoto | Main-story ruler, Bug first. Runner-up Okuni. |
| 7 | Pugilis | Fighting | Yoshihiro | Main-story ruler, Fighting only. Runner-up Ranmaru. |
| 8 | Terrera | Ground | Shingen | Main-story ruler, Ground first. Joins without a fight if the player picks Illusio instead of Terrera. Runner-up Masanori. |
| 9 | Illusio | Psychic | Kenshin | Main-story ruler, Psychic first. The player chooses Terrera or Illusio: he is fought if Illusio is chosen and hands it over if Terrera is. Runner-up Kanetsugu. |
| 10 | Cragspur | Rock | Ujiyasu | Main-story ruler, Rock only. Runner-up Keiji. |
| 11 | Avia | Flying | Masamune | Main-story ruler, Flying only. Runner-up Muneshige. |
| 12 | Viperia | Poison | Nene | Main-story ruler, Poison first. Runner-up Hanzo. |
| 13 | Yaksha | Dark | Kotaro | Main-story ruler, Dark only. Runner-up Kunoichi. |
| 14 | Valora | Steel | Ieyasu | Main-story ruler, Steel first. Runner-up Tadakatsu. |
| 15 | Nixtorm | Ice | Mitsuhide | Main-story ruler, Ice first. Runner-up Aya. |
| 16 | Spectra | Ghost | No | Main-story ruler, Ghost first. Runner-up Kanbei. |
| 17 | Dragnor | Dragon | Nobunaga | Main-story ruler and final opponent, Dragon first. Fights once for the last badge and again after the Arceus scene. Runner-up for the gym: Kiyomasa by type, Ranmaru by story. |

**Elite Four:** Okuni (Bug/Fire), Hanzo (Ghost/Poison), Keiji (Rock/Fighting), Tadakatsu (Steel/Dragon). **Champion:** Nobunaga again, in the Infinite Tower.

Two of these are design choices, easy to change: Aurora has no ruler of its own in the story (the player holds it), so it goes to Oichi; and Nobunaga is both the last gym and the Champion. If you would rather not meet him twice, Ranmaru can lead Dragnor.

## The people

Marked (DRAWN, ...) = has a sheet. No mark = still to draw. "Look" is what the drawing was asked for; if a picture and the text differ, the picture is right.

### 1. Ransei gym leaders (17)

- **Oichi** (DRAWN, good): Gym leader 1, Normal. Aurora. Partner: Jigglypuff, ace Wigglytuff. 
  Look: Draw Rank I. Adult, young, slim, fair skin. Dark red-brown hair in one long side ponytail, magenta bow with gold flower. Short pink shoulder cape with gold crests over white long-sleeved kimono top, navy and gold sash; pink skirt, white socks, sandals (skirt length and shoes suggested). Stands out: long red ponytail behind a pink cape. #8A3A40 #F1699E #F4F2F1 #3A4A8C #E3C361. Rank II: hair in two big loops, gold tiara, big pink chest bow, ribbon arch over head.
- **Hideyoshi** (DRAWN, good): Gym leader 2, Fire. Ignis. Partner: Monferno, ace Infernape; rematch Reshiram. 
  Look: Draw Rank II. Adult, short and wiry, tan, big grin, thin moustache. Black-and-gold helmet with a fan of gold spikes like sun rays, short dark hair. Red-orange scarf, cream armour, purple and bronze sleeves; dark trousers, brown boots (suggested). Stands out: gold sunburst helmet, 5 rays. #E0A642 #C53602 #FDF2CC #1A1311 #D99A66. Rank I: gold helmet with curled monkey-ear sides, mustard scarf, orange striped vest, flame-like cloth tail.
- **Motonari** (DRAWN, good): Gym leader 3, Grass. Greenleaf. Partner: Servine, ace Serperior. 
  Look: Draw Rank II. Adult, average build, tan, light stubble. Messy dark green hair, white peaked hat with gold and orange plume. Huge pointed yellow collar, green cape-coat, gold epaulettes, cream double-breasted front; cream trousers, black boots (suggested). Stands out: yellow collar wider than his head. #43673A #FEEA38 #FDFDE7 #2F4A2C #C79A2E. Rank I: tall black court cap, white-to-navy coat with orange and black panels.
- **Motochika** (DRAWN, good): Gym leader 4, Water. Fontaine. Partner: Dewott, ace Samurott. 
  Look: Draw Rank II. Adult, tall, lean, pale, green face mark. Blond fringe over one eye, royal-blue spiky hair behind. White and blue long coat open on bare chest, gold chain, gold spiked gauntlet on one arm; black trousers, black boots (suggested). Stands out: blond front, blue back hair. #376CC4 #E0C878 #F5F4EF #1D1C1E #D0B048. Rank I: white fringe, dark spikes, white fur collar, teal and gold sash, chains.
- **Ginchiyo** (DRAWN, good): Gym leader 5, Electric. Violight. Partner: Luxio, ace Luxray. 
  Look: Draw Rank I. Adult, slim, upright, light tan skin. Short dark brown hair flicking out, white and gold headpiece with two tall ear points. White and pale-lilac plate armour with gold lightning stars, black undersleeves, white cape, dark red sash; white armoured boots (suggested). Stands out: two white points and white cape. #FBFAFB #B7A0B8 #F7C610 (shadow #AD7B10) #4A2E30 #6A2434. Rank II: gold crown with tall blades, gold and white armour, navy cape.
- **Yoshimoto** (DRAWN, fair: the side hair is a tall dark mass): Gym leader 6, Bug. Chrysalia. Partner: Pineco, ace Forretress. 
  Look: Draw Rank I. Adult, plump. White-painted round face, red cheek dots, dot eyebrows, tiny moustache; tall black court hat with red cord. Lilac robe, wide green and white sleeves, red-orange bow at waist, gold and orange fan; dark green wide trousers, black shoes (shoes suggested). Stands out: white face under tall black hat. #C8A3D5 #FBFAF8 #232124 #2F5040 #E86A40. Rank II: curled hat with gold crown, high purple collar, two big red-gold fans.
- **Yoshihiro** (DRAWN, fair: the body is muddled from the side): Gym leader 7, Fighting. Pugilis. Partner: Gurdurr, ace Conkeldurr. 
  Look: Draw Rank I. Large, very broad old man, brown skin. White hair, big white moustache and sideburns, red headband with gold medal. Cream-white barrel armour, one bare shoulder, red chain across body, big pink-mauve metal gauntlets, olive sash; grey armour skirt, dark boots (suggested). Stands out: wide block shape, fill the 16 px width. #E8E0E4 #BB98AB #923F44 #A56B43 #6A5A24. Rank II: huge round white and red shoulder and gauntlets with gold rings.
- **Shingen** (DRAWN, good): Gym leader 8, Ground. Terrera. Partner: Rhyperior (partner and ace); rematch Groudon. 
  Look: Draw Rank I. Large, heavy, tan skin. Enormous shaggy white mane, two gold horns, red mask over upper face, white moustache. Red sleeveless robe over dark red armour, gold armband, red gourd-shaped war fan with four white squares; dark red trousers, brown boots (suggested). Stands out: white mane, gold horns, red face. #982013 #3B1511 #EFF9E4 #C79A3A #463423. Rank II: red mane with white streaks, white horns, gold flame crown.
- **Kenshin** (DRAWN, good): Gym leader 9, Psychic. Illusio. Partner: Gallade (partner and ace); rematch Mewtwo. 
  Look: Draw Rank II. Adult, tall, stern, pale. White hood hiding hair, two small wing-like tufts, black and gold visor band. Big purple mantle with gold fringe, white armour, purple and gold bracers, red sash; white armour skirt, dark boots (boots suggested). Stands out: white hood over purple mantle. #F6F6FA #6B4A7B (light #8C69AA) #C7A36A #B02A30 #1C1719. Rank I: plain white hood and scarf, silver brow band, white plate armour, black sleeves, teal-blue sash.
- **Ujiyasu** (DRAWN, good): Gym leader 10, Rock. Cragspur. Partner: Boldore, ace Gigalith. 
  Look: Draw Rank I. Adult, tall, broad shoulders, tan, chin stubble. Neck-length swept-back brown hair, black headband with gold plate. Open bright red coat with black and gold shoulder guard, black mesh shirt, black gloves, sword-cane; black trousers and boots (suggested). Stands out: red coat with one big black-gold shoulder block. #B81414 #1A1718 #C79A5A #5A3E24 #C08A5A. Rank II: orange scarf, bronze-black shoulder plates with gold wings, blue hexagon lining.
- **Masamune** (DRAWN, good): Gym leader 11, Flying. Avia. Partner: Rufflet, ace Braviary. 
  Look: Draw Rank I. Adult, young, slim, light tan, smirk, thin black beard along jaw and chin. Black samurai helmet with big lopsided gold crescent, dark brown hair over one eye. Black coat with gold piping and green collar, grey-white front; black trousers, black boots (suggested). Stands out: gold crescent touching both frame edges. #1C1718 #C59C41 #698E44 #C2B6A8 #5A3428. Rank II: crescent with white and red feathers, white plume, green cape with gold eagle shoulder.
- **Nene** (DRAWN, good): Gym leader 12, Poison. Viperia. Partner: Golbat, ace Crobat. 
  Look: Draw Rank II. Adult, slim, light skin, brown eyes. Short auburn bob, two very long bat ears. Blue scarf, white shoulder plates, orange-gold wrap top, purple and teal sash, large blue bat-wing cape; blue skirt over dark leggings, tan boots (suggested). Stands out: bat ears and bat-wing cape. #6471B8 #CC944E #BA633D #5A3A78 #F0F1F1. Rank I: one small bat-ear ornament, gold bodice, navy sleeves, no wings.
- **Kotaro** (DRAWN, good): Gym leader 13, Dark. Yaksha. Partner: Zorua, ace Zoroark. 
  Look: Draw Rank I. Adult, tall, thin, grey-white skin, red face marks. Huge flame-red ponytail with teal bead, black and red forehead guard. Mint-green scarf, black mesh ninja suit, striped armour on one arm, metal claws, mint sash; black trousers, split-toe boots (suggested). Stands out: crimson hair against mint scarf. #980D24 #1E181C #ADDEC6 #B8B0B8 #686A65. Rank II: larger mane, fox-ear mask, white fur collar, black and red spiked shoulders.
- **Ieyasu** (DRAWN, good): Gym leader 14, Steel. Valora. Partner: Aggron (partner and ace); rematch Registeel. 
  Look: Draw Rank I. Large, sturdy, tan, black goatee. Silver helmet with one tall central blade, side wings, gold laurel ring. Dark grey chest plate with gold circles and yellow band, white and blue shoulder guards, black gloves; grey armour skirt, metal boots (suggested). Stands out: tall silver blade, 4-5 px. #E0BC34 #BFB7AA #43383C #404F9A #1E171A. Rank II: white armour with cyan glow, huge gold laurel leaves behind back, blue scarf and cape.
- **Mitsuhide** (DRAWN, good): Gym leader 15, Ice. Nixtorm. Partner: Lapras (partner and ace); rematch Articuno. 
  Look: Draw Rank II. Adult, tall, slim, very pale. Long dark purple hair, topknot with cyan ice-crystal spikes. One huge gold and white shoulder guard with cyan snowflake, purple coat, white ribbed front, white glove, slate-blue cape with lilac lining; indigo-blue trousers and dark boots (suggested, a sliver of blue shows at the waist). Stands out: cyan ice spikes and one huge shoulder plate. #34253A #693C98 #E0BD5B #52C8DC #F3F1EE. Rank I: hair tied back, one huge blue shoulder guard with cyan ring, dark coat with gold trim.
- **No** (DRAWN, good): Gym leader 16, Ghost. Spectra. Partner: Misdreavus, ace Mismagius. 
  Look: Draw Rank II. Adult, tall, slim, very pale, dark mauve-brown hair. Wide purple witch hat with red-gold ornament and gold ribbon. Purple high-necked dress, large gold bow, white-to-purple draped sleeves, long black gloves; long purple skirt, black shoes (skirt and shoes suggested). Stands out: witch hat, same outline as Mismagius. #975D9E #3C213B #CA8F26 #F3EAE9 #A01838. Rank I: spiky updo with side curl, magenta and black kimono, purple sash, gold rope.
- **Nobunaga** (DRAWN, good): Gym leader 17 and Champion, Dragon. Dragnor (Champion battle in the Infinite Tower). Partner: Hydreigon (gym ace); Champion ace shiny Rayquaza; rematch Zekrom. 
  Look: Draw Rank II. Adult, tall, broad, light tan, moustache and small goatee. Black hair in high spiky topknot with a gold tie. High purple and gold collar lined red, black armour with gold edges, purple coat with two gold bands and gold chest medal; black trousers and boots (suggested). Stands out: topknot above tall red-purple collar. #5E3290 #1D1920 #C1A063 #A82A10 #E0A878. Rank I: clean-shaven, red cord with tassel, open black vest, purple, gold and cream robe off one shoulder.

### 2. Paldea gym leaders (8)

- **Katy** (DRAWN, good): Gym leader, Bug. Cortondo. Partner: Teddiursa (Bug Tera); Ursaring in the rematch. 
  Look: Adult, soft rounded build, fair skin. Huge puffy cream baker's hat almost shoulder-wide, pale mint hair under it with one small side braid. White puff-sleeve blouse, long pale gloves, long brown apron-skirt, white shoes. Colours: hat #FDFCFA / #C8C2B5, hair #7BB594, skirt #714A3C / #46362F, skin #FEDED4.
- **Brassius** (DRAWN, fair: young and round, not gaunt; the first to draw again): Gym leader, Grass. Artazon. Partner: Sudowoodo (Grass Tera). 
  Look: Thin gaunt adult, pale skin, tired eyes. Messy olive-green bush of hair. Tight high-necked wine-red top with yellow-green thorns, one loose grey-white sleeve, high-waisted brown-black trousers, olive-brown shoes, coiled grey thorny whip at the hip. Colours: hair #828238 / #4A4F35, top #620838 / #9D4373, trousers #554540 / #342732, whip #B5B9BC, skin #FFE6DE.
- **Iono** (DRAWN, fair: the long sleeves are missing): Gym leader and streamer, Electric. Levincia. Partner: Mismagius (Electric Tera) is the ace; Bellibolt is her signature Pokémon. 
  Look: Small, teen-sized, fair skin. Waist-long hair, pink on one side and pale blue on the other, round Magnemite clip each side. Oversized bright yellow coat hiding her hands, dark grey tights and boots. Colours: pink #E69BCD, blue #8BBECA / #B1EFED, coat #FFE552 / #D18E2A, tights #50475C, skin #FFE6D6.
- **Kofu** (DRAWN, good): Gym leader and chef, Water. Cascarrafa. Partner: Crabominable (Water Tera); also Veluza. 
  Look: Large, broad older man, warm fair skin. Bald, no glasses, thick dark-blue eyebrows, blue forehead mark, short white beard edged blue. White short-sleeve chef top, long bright blue apron with white wave-frill hem and rope straps, white shoes. Colours: apron #0059B6 / #00366C, wave #36C1FF, white #E8F9FF, skin #FFD6BD / #D6A57B.
- **Larry** (DRAWN, good): Gym leader (Normal) and Elite Four (Flying), Normal / Flying. Medali; Pokémon League. Partner: Staraptor (Normal Tera) at the gym; Flamigo at the League. 
  Look: Average adult office worker, fair skin, tired eyes. Black hair combed up and back with grey streaks. Charcoal suit, pale grey-blue shirt, pale blue tie, black shoes, dark briefcase. One sprite covers both jobs. Colours: suit #384040 / #585868, shadow #202828, tie and streak #B5C7D2, skin #F8D0B8 / #D8A078.
- **Ryme** (DRAWN, good): Gym leader and rapper, Ghost. Montenevera. Partner: Toxtricity (Ghost Tera); also Houndstone. 
  Look: Older adult, dark brown skin. Half black hair, the other half one huge silver braid down one side to the waist, tiny rimless glasses. Black jacket over a short black dress and leggings, gold trim, big gold shoes, microphone at her mouth. Colours: black #2F2F2F / #505050, hair #E4E1DE / #897C70, gold #FFDE6B / #CDA467, skin #9C6B63 / #634242.
- **Tulip** (DRAWN, good): Gym leader and make-up artist, Psychic. Alfornada. Partner: Florges (Psychic Tera). 
  Look: Tall, very slim adult, brown skin. Purple hair with a blunt fringe, rounded buns behind and a thin braid. Short lilac dress with pale puffed sleeves, long bare legs, light heels, one hand near her face. Colours: hair #8B66C5 / #703B97, dress #FFFFFF / #E9D4F8 / #CA99F3, heels #FCF6E9, skin #C88A75 / #7B4A5A.
- **Grusha** (DRAWN, good): Gym leader, former pro snowboarder, Ice. Glaseado Mountain. Partner: Altaria (Ice Tera); also Cetitan. 
  Look: Slim young man, fair skin. Pale ice-blue hair, partly tied up. Thick blue scarf with pink-red stripes over his mouth. Puffy cream-yellow jacket, dark blue mittens, pale ice-blue snow trousers, chunky navy boots with cream cuffs. Colours: hair and trousers #A7D9E3 / #77A1A9, jacket #E1E49E / #C3C580, stripe #D46477, scarf and boots #3A559C / #27466B.

### 3. Elite Fours and Champions (12)

- **Rika** (DRAWN, good): Elite Four, Ground. Pokémon League. Partner: Clodsire. 
  Look: Slim adult woman, boyish, fair skin. Dark green hair in one big side fringe with a feeler-like tuft, long thin low ponytail past the waist. Light grey shirt with rolled sleeves, black braces, tie, gloves and trousers, brown shoes. Colours: hair #57987D / #1C5C42, shirt about #C8C8C8, black #261D2B / #463C4D, shoes #884C2A, skin #FFD5BD.
- **Poppy** (DRAWN, good): Elite Four, Steel. Pokémon League. Partner: Tinkaton. 
  Look: Very small child, shortest sprite of the set. Glossy black bob with straight fringe, cream hat with blue band hanging behind her head. Lilac-blue smock dress with pale metal-grey bib, oversized dark metal gloves, cream leggings, pale-blue shoes. Colours: dress #CEDFFF / #8E96DC, bib #B8CDD9, hat #FBF8C6, gloves #4E5F6C / #2F3437, skin #FFD7BE.
- **Hassel** (DRAWN, good): Elite Four and academy art teacher, Dragon. Pokémon League; Mesagoza academy. Partner: Baxcalibur. 
  Look: Tall older man, fair skin. Long wavy blond hair swept back with a small topknot. Teal-green jacket worn like a short cape, dark red patterned waistcoat, red tie, light grey trousers, dark shoes. Colours: hair #F1E18C / #C59C4A, jacket #6DA58B / #2E4C46, tie #B03D41, trousers #8D91A0 / #5C6170, skin #FFD6BD.
- **Geeta** (DRAWN, good): Top Champion, head of the league. Pokémon League. Partner: Glimmora (Rock Tera); also Kingambit. 
  Look: Tall upright adult, brown skin. Enormous black hair to the hips, as wide as the sprite, with royal-blue patches near the top, blue-grey streaks and gold strands. Dark navy-violet trouser suit with blue collar, violet-navy gloves, dark heels. Colours: hair #212121 / #383838, blue #3C45A5, streak #667C93, suit #443871 / #1D134E, gold #FFDE6B, skin #DEA980.
- **Crispin** (DRAWN, good): Blueberry Elite Four; loves cooking, Fire. Savanna Biome, Terarium. Partner: Blaziken; also Magmortar. 
  Look: Energetic teen boy, fair skin. Short spiky pink-red hair with orange tips. Long white chef's tunic flaring over the hips with a red hem, yellow scarf across the chest, short white and blue shorts, red and orange shoes, frying pan over the shoulder. Colours: hair #E3475B / #CC4464, tips #FE9128, white #FFFFFF / #D6D6E6, yellow #F8D968, skin #FCCFB5.
- **Amarys** (DRAWN, fair: the glasses are soft): Blueberry Elite Four, Steel. Canyon Biome, Terarium. Partner: Metagross. 
  Look: Slim teen girl, very straight posture, brown skin. Dark hair in two tight round buns with silver ornaments, glasses. Fitted royal-blue flight suit with silver plates at shoulders, forearms and lower legs, silver boots. Colours: suit #3652BE / #23358B / #162256, silver #B7BDC2 / #838D96, hair #384040, skin #AE796D.
- **Lacey** (DRAWN, good): Blueberry Elite Four, Fairy. Coastal Biome, Terarium. Partner: Excadrill (Fairy Tera). 
  Look: Small prim teen girl, fair skin. Shoulder-length pink hair with side locks and bows. Very long loose pale pink cardigan to the shins, dark pink bow at the neck, slim navy trousers, white shoes. Colours: hair #CF7698 / #914360, cardigan #FCDAF9 / #D1A6D4 / #A176B3, trousers #3652BE / #23358B, skin #FFD6BD.
- **Drayton** (DRAWN, good): Blueberry Elite Four, former champion, Dragon. Polar Biome, Terarium. Partner: Archaludon. 
  Look: Tall relaxed older teen, tan skin. Short messy silver-white hair with one long violet-streaked lock like a feeler. Open black jacket with yellow lines, white T-shirt with blue print, very wide purple trousers with yellow stripes, white and red trainers. Colours: trousers #916BFB / #5C40BF, jacket #302D2B, yellow #F7E073, hair #FFFFFF / #C1C1C1, skin #FCCEAC.
- **Okuni** (DRAWN, good): Elite Four 1, Bug/Fire. Beyond Dragnor (from Spectra). Partner: Larvesta, ace Volcarona. 
  Look: Draw Rank I. Small, slim, youthful, light skin. Dark brown bob, black hairband with blue flower. White bare-shouldered shrine dress with red ribbons; red skirt, sandals (suggested). Prop: big open parasol over one shoulder, white with red patches outside, red with pale spots underneath, white scalloped edge; from the front it reads as a red spotted disc with a white rim. #F9F7F3 #C54643 #4D343B #FEDFC3 #FB684E. Rank II: gold parasol, red and white cloak, gold crown.
- **Hanzo** (DRAWN, good): Elite Four 2, Ghost/Poison. Beyond Dragnor (from Viperia). Partner: Haunter, ace Gengar. 
  Look: Draw Rank I. Adult, lean. Gold beaked mask over the upper face, dark cloth over the mouth, navy-purple hood, high purple ponytail. Black ninja suit, gold shoulder caps, blue sash; black trousers, split-toe boots (suggested). Stands out: gold mask in a dark hood. #1F1924 #3F3445 #D2B961 #3C4A93 #9C9498. Rank II: taller horned gold mask, purple-to-red scarf-cape.
- **Keiji** (DRAWN, fair: crowded): Elite Four 3, Rock/Fighting. Beyond Dragnor (no home kingdom). Partner: Bastiodon (partner and ace); rematch Terrakion. 
  Look: Draw Rank I. Very tall adult, tan, red eye paint, bare midriff. Huge swept-back blond mane. Red and black shoulder armour, white fur collar, lilac sash with white fur, thick straw-gold rope belt, small gold bell on the chest; purple and black trousers, dark boots (both suggested). #E7C087 #C02020 #BF926D #ECEBEC #9B9ACB. Rank II: dark horned headpiece, orange and white rope, open red coat, black gloves.
- **Tadakatsu** (DRAWN, good): Elite Four 4, Steel/Dragon. Beyond Dragnor (from Valora). Partner: Metagross (partner and ace); rematch Dialga. 
  Look: Draw Rank I. Very large adult, tan. Silver helmet with gold antlers and dark blue plume. Grey steel armour with a big gold X or chevron, necklace of giant gold beads; dark grey armour legs and boots (suggested). Stands out: gold antlers. #6A656A #C1BDBE #E3BC32 #404A5F #3E3A43. Rank II: white armour with glowing cyan, red gem on the chest, taller antlers.

### 4. Battle bosses with no sheet anywhere (Kalos, Alola, Galar) (9)

- **Plumeria** (DRAWN, fair: big bare head, plain side): Team Skull admin; title challenger at the League, Poison. Akala Outskirts by the Ruins of Life; Route 15 outside the Aether House, Ula'ula; Pokémon League title defence (Sun/Moon and Ultra Sun/Moon); Battle Tree. Team base: Po Town. Partner: Salazzle. 
  Look: Adult, slim, tan. Hair flat on the skull, split into very long thin ribbons to about the hip on both sides, each side pink AND yellow, tied high with grey skull-shaped rings. Black strappy white-edged crop top with crossed straps over a bare belly, fairly large pink Skull-logo tattoo there, skull pendant. Baggy charcoal trousers, white waistband, white zigzag down her left leg only; grey-brown trainers with white toe caps; black wristband on her left wrist. Standout: the four long pink/yellow ribbons. Colours: pink #E8408F, yellow #F2E04A, skin #C08A62, charcoal #403C3E, white #F0EEEA.
- **Nita** (DRAWN, fair: small soft face): Battle Chatelaine, singles; youngest sister. Battle Maison, Kiloude City. 
  Look: Teenager, short, slim, fair. Short puffy scalloped golden-orange curls to the jaw, amber eyes. Tall rose-shaped flared top hat, cream-yellow brim, orange crown. Strapless bodice with black corset, bell skirt with pale gold and olive-bronze vertical stripes and white wavy trim. Short black gloves that stop at the wrist with orange frills, BARE arms; black stockings, yellow heels. Colours: #F0B030, #E07820, #D8C870, #7A6A30, skin #F6DCC4.
- **Evelyn** (DRAWN, fair: small soft face): Battle Chatelaine, doubles; third sister. Battle Maison, Kiloude City. 
  Look: Teenager or young adult, timid stance, slim, fair. Smooth navy chin-length bob with a pale blue streak at the fringe. Rose-shaped top hat, light blue brim, slate-blue crown. Strapless bodice with black corset, bell skirt with mid and navy blue vertical stripes and white wavy trim. Black gloves to just past the elbow, black stockings, pale blue heels. Colours: #2E3A60, #6A7CB0, #7CB8D8, #3C6A98, skin #F6DED0.
- **Dana** (DRAWN, fair: small soft face): Battle Chatelaine, triples; second eldest sister. Battle Maison, Kiloude City. 
  Look: Young adult, bold pose, slim, fair. Rose-pink hair with a sharp cheek-length fringe and two thin tails ending in big curls beside the shoulders. Coral rose-shaped top hat. Strapless bodice with black corset, bell skirt with salmon and wine-red vertical stripes and white wavy trim. Black gloves to the middle of the upper arm, black stockings, pink heels. Colours: #D06070, #E88088, #F0A8A0, #6A2838, skin #F6DCD0.
- **Morgan** (DRAWN, good): Battle Chatelaine, rotation; eldest sister. Battle Maison, Kiloude City. 
  Look: Adult, tallest of the four, poised, hands folded, fair. Dark teal-green hair pulled to ONE side into a big sideways corkscrew drill. Rose-shaped top hat, dark green with a mint brim. Strapless bodice with black corset, bell skirt with mint and deep green vertical stripes and white wavy trim. Black gloves up to the armpit, black stockings, pale green heels. Colours: #2C6458, #5AA888, #A8D8B0, #1E4038, skin #F4E0D4.
- **Sordward** (DRAWN, good): Post-game boss, self-styled royal brother. Slumbering Weald (Sword), joint fight at Wedgehurst, stadiums and the Energy Plant, later the Star Tournament at Wyndon. Partner: Sirfetch'd (also Golisopod, Doublade, Bisharp). 
  Look: Slim adult man, pale, blond. Hair swept UP into one tall slanting blade with small side flicks as the sword guard (about 8 px high). Royal blue tail coat with matching waistcoat and trousers, white frilled shirt, dark bow tie. Colours: hair #E8CC60, shade #B89838, suit #2C3C80, shirt #F4F0EC, skin #F4D8C0.
- **Shielbert** (DRAWN, good): Post-game boss, self-styled royal brother. Slumbering Weald (Shield), joint fight at Wedgehurst, stadiums and the Energy Plant, later the Star Tournament at Wyndon. Partner: Sirfetch'd (also Bronzong, Falinks, Klinklang). 
  Look: Slim adult man, pale, blond. Hair spread WIDE, low peak in the middle and points out to both sides, like a shield. Same tail coat, waistcoat and trousers as Sordward in bright red, white frilled shirt, dark bow tie. Colours: hair #E8CC60, shade #B89838, suit #D02428, shirt #F4F0EC, skin #F4D8C0.
- **Honey** (DRAWN, good): Matron of the Master Dojo, optional boss. Master Dojo, Isle of Armor (opens by donating Watts to the dojo). Partner: Team: Blissey, Galarian Darmanitan, Salazzle, Gallade, Togekiss, and Gigantamax Venusaur or Blastoise. 
  Look: Adult, tall and curvy, fair skin. Chestnut hair to the shoulder flipped out at the ends, teal eyeshadow, green leaf earrings. Leaf-green knit top to the hip, shoulders cut open plus a round hole at the side of the waist, loose three-quarter sleeves; dark brown braided belt with a gold ring buckle. Long white trousers, green shoes with a little purple. Standout: leaf-green top against white trousers. Colours: hair #9A5A34, green #6CBC28, dark green #3C7C20, white #F0F2F6, belt #4A3028.
- **AZ**: 3,000-year-old wandering king, last battle after the League. Route 13, Geosenge Town, Lysandre Labs; battle in Lumiose City after the League. Partner: Team: Torkoal, Golurk, Sigilyph; his Floette is a companion, not in the team. 
  Look: GIANT, about 3 m, near twice a normal adult (32x48 or taller frame), thin and stooped. White hair to the hips hiding his eyes, rust-brown knit cap, long green scarf. Tattered dark brown coat, big backpack, key on a chain at his neck. Fingerless gloves, grey-blue trousers, mismatched heavy brown boots, one with a grey metal brace at the knee. Standout: white hair curtain and height. Colours: hair #E8E8EC, cap #A05038, scarf #4A8468, coat #463C38, trousers #6A7088.

### 5. Team Star bosses (5)

- **Giacomo** (DRAWN, good): Team Star boss, Segin Squad, Dark. West Province (Area One). Partner: Pawniard; Segin Starmobile. 
  Look: Teen boy, fair skin, dark eye make-up. Black hair in big side points, white-grey cap with dark red and green patches, large grey headphones round the neck. Baggy black jacket over gold-yellow top, black trousers, white shoes with green toes, grey laptop. Colours: black #202020, pale #F2F2F2 / #B8B8B8, gold #B69D40 / #EDCC52, skin #ECCCAF.
- **Mela** (DRAWN, good): Team Star boss, Schedar Squad, Fire. East Province (Area One). Partner: Torkoal; Schedar Starmobile. 
  Look: Short slight teen girl, fair skin. Bright red hair with a pale cream-blond tuft on top. White cropped top, black spiked sleeves, giant red armoured boots with black soles, wider than her shoulders. Colours: red #DD3C44 / #A22D32 / #5E1E21, tuft #F6EABA, black #2D2F2C, white #E0ECF8, skin #F9DFC8.
- **Atticus** (DRAWN, good): Team Star boss, Navi Squad, Poison. Tagtree Thicket. Partner: Revavroom; Navi Starmobile. 
  Look: Slim teen in a ninja costume, only a strip of face showing. Purple hood and mask, dark green sleeves and leg wraps, near-black undersuit, pale split-toe sandals. Colours: purple #8B0E83 / #720F6B / #41123E, green #1B6E42 / #165935, black #2A2C3B.
- **Ortega** (DRAWN, fair: his long coat hides his legs and his hair is too pale): Team Star boss, Ruchbah Squad, Fairy. North Province (Area Three). Partner: Dachsbun; Ruchbah Starmobile. 
  Look: Small short teen boy, fair skin. Rounded pale pink-lilac hair, small red bow tie. Fancy long dusty-pink and pearl-grey coat with wide flared sleeves, flared trousers, pale blue-grey shoes, tall gold star-topped staff. Colours: hair #F8DAE4 / #D3ABB6, coat #F0E5E3 / #948887, lining #AD8792, staff #F1DE8F / #8B7E48, skin #FFE9DB.
- **Eri** (DRAWN, good): Team Star boss, Caph Squad, Fighting. North Province (Area Two). Partner: Annihilape; Caph Starmobile. 
  Look: Tall athletic teen girl, tan skin. Long pale ash-green hair in wavy tails, black pointed crown band, grey-blue wrestler face paint with pink and black marks. Silver-white armoured outfit with spiked shoulders, bare midriff, white boots. Colours: silver #F9F9F9 / #C6C6C6 / #868686, hair #DBDBD1, paint #86B8CF, black #201E21, skin #DCB69F.

### 6. Rivals and main story, Paldea and its two extra areas (23)

- **Nemona** (DRAWN, good): Rival and friend, Champion-ranked trainer. Mesagoza and across Paldea. Partner: Final starter weak to yours; also Lycanroc and Pawmot. 
  Look: Slim teen girl, tan skin, freckles. Black hair in a high ponytail with one curling green front lock. White shirt, tie and shorts orange (Scarlet) or purple (Violet), black leggings, white and red-pink trainers, black and crimson brace on one forearm. Colours: hair #202828, lock #499C6D, shorts #E45B32 or #6B57B5, shirt #D8EDF9, skin #EDBA96.
- **Penny**: Classmate; secretly Cassiopeia, founder of Team Star, Eevee forms (Fairy Tera ace). Mesagoza academy. Partner: Sylveon (Fairy Tera). 
  Look: Small slouched teen girl, fair skin. Short bob, red over the fringe and light blue behind, big round glasses. Oversized dark grey hoodie with small yellow print, pale grey patched jeans, dark grey boots, brown Eevee backpack with thick cream fluff round her shoulders. Colours: red #C34B52, blue #9DC8E9, hoodie #656565 / #464646, fluff #F4EFD5, bag #7A6252.
- **Arven**: Friend, Path of Legends story; the professor's son. Mesagoza and across Paldea. Partner: Mabosstiff. 
  Look: Tall teen boy, fair skin. Long shaggy sandy-grey hair, darker lock over one eye. White shirt, huge yellow-green camping backpack. Scarlet: blue waistcoat, orange tie and trousers. Violet: yellow waistcoat, purple trousers. Colours: hair #D6C6B2 / #7E7375, waistcoat #3E71B5 / #2A4C7A (S) or #E5C640 (V), trousers #E45B32 (S) or #4E4281 (V), skin #F8D0B8.
- **Clavell**: Academy director. Mesagoza academy. Partner: Final form of the starter nobody chose; also Oranguru, Abomasnow, Polteageist. 
  Look: Tall thin older man, fair skin. White slicked-back hair, thick pale clear-grey glasses, white beard like a string of beads. Red-orange suit jacket with white lapels (purple in Violet), dark shirt, white trousers, pale grey shoes. Colours: white #F2F1FA / #ABAAB8, jacket #E45B32 / #A03934, shirt #313949, skin #FFD5BD.
- **Clive (Clavell in disguise)**: Fake student in the Team Star story. Mesagoza and near the Team Star bases. Partner: None as Clive; he battles as Clavell. 
  Look: Thin older man with a giant blond pompadour jutting past his forehead, coloured glasses, his beaded white beard showing. Black school jacket open, uniform shorts (purple in Violet; orange in Scarlet inferred), bare legs, dark socks, brown shoes. Colours: hair #FAEDCF / #E2C4A2 / #AA8569, jacket #353535, shorts #6B57B5 or #E45B32, shoes #B86947, skin #FFD5BD.
- **Professor Sada**: Professor (Scarlet); Arven's mother; final battle is against her AI copy, Paradox (ancient). Area Zero (Zero Lab). Partner: AI copy: Roaring Moon, then Koraidon. 
  Look: Tall adult woman, tan skin. Big swept-back sandy-grey hair, long down one side. White lab coat with fluffy collar, tooth necklace, rough orange-brown wrap outfit, bare legs, wrapped boots. Colours: hair #AC9888 / #504047, coat #FFF4E9 / #A897AE, outfit #F59069 / #95564C, skin #F1C2A2. Optional AI look: dark red coat, icy-white glowing lower legs.
- **Professor Turo**: Professor (Violet); Arven's father; final battle is against his AI copy, Paradox (future). Area Zero (Zero Lab). Partner: AI copy: Iron Valiant, then Miraidon. 
  Look: Tall adult man, tan skin. Dark brown swept-up hair shaved at the sides, trimmed beard. Long white lab coat over a dark navy high-necked bodysuit with thin glowing purple lines, dark boots. Colours: hair #4F474D / #7F7472, coat #F4F5F7 / #B0A7C5, suit #2F2F46 / #2E4178, glow about #C060E0, skin #F6C7A9. Optional AI look: purple coat, icy-white glowing lower legs.
- **Jacq**: Biology and homeroom teacher; made the Pokédex app. Mesagoza academy. Partner: Farigiraf. 
  Look: Lanky slouched adult man, light brown skin. Messy lilac and dark purple hair, thick black hexagonal glasses. Long pale-blue lab coat, bright purple shirt, dark indigo trousers, purple sandals. Colours: hair #CAB4E2 / #695784, coat #C8D8F1 / #9BAFD6, trousers #485792 / #3D2569, shirt #B92EF0, skin #F9BBA6 / #C88A75.
- **Raifort**: History teacher. Mesagoza academy. Partner: Gengar. 
  Look: Tall slim adult woman, brown skin. Long thick curly blue-violet hair, small thin glasses. Light and mid blue denim top with a pinkish-red band across the chest, flared denim trousers, dark red shoes. Colours: hair #665E9B / #48436D, denim #3E7EBB / #284E70, light #9FD8FA, accent #FA7D75, skin #9B5E53.
- **Tyme**: Maths teacher; Ryme's elder sister; former Montenevera gym leader, Rock (former gym type). Mesagoza academy. Partner: Garganacl. 
  Look: Older woman, dark brown skin. Silver-white bun with thick blocky braids at both sides. Pale grey shawl-cardigan over a dark top, long mauve-grey skirt, yellow-gold shoes, hands together. Colours: hair #E4E1DE / #897C70, shawl #D5C5C6 / #988A8C, skirt #6A596B / #4A374B, skin #B47867.
- **Salvatore**: Languages teacher. Mesagoza academy. Partner: Raichu. 
  Look: Slim adult man, brown skin, one hand waving. Short dark slicked hair with a shaved side line, small goatee. Dark charcoal suit, grey waistcoat, white open-neck shirt, dark shoes. Colours: suit #2D2B38 / #4B4F5B, waistcoat #868995, shirt #F0F0F0, skin #CB9084 / #9C5C51.
- **Saguaro**: Home economics teacher. Mesagoza academy. Partner: Hatterene. 
  Look: Large, very muscular man, tan skin. Tall swept-up black hair, thick black moustache joined to a chin beard. Pink striped shirt with rolled sleeves, purple braces, purple flowered apron, dark red trousers. Colours: apron #796491 / #544266, shirt #FF97B8 / #D56681, trousers #B0606E / #6C3238, hair #2D2B38, skin #F2BA9C.
- **Dendra**: Battle studies teacher, Fighting. Mesagoza academy. Partner: Hariyama. 
  Look: Fit adult woman, light tan skin, fists up. Long straight black-navy hair to the chest with a big upswept tuft. Dark navy tracksuit with yellow stripes, unzipped over a bare midriff, gold hand wraps, calf-length trousers, light trainers. Colours: hair #2C2838, suit #545268 / #2F2D43, yellow #FFDE6B / #CDA467, skin #F8D0B8.
- **Miriam**: School nurse. Mesagoza academy. Partner: Toxapex. 
  Look: Slim adult woman, fair skin. Long hair, lavender on top and pink in the lengths, two bow-like loops on top. White medical coat, green top, short purple skirt with a bright violet panel, bare legs, light shoes with green. Colours: hair #AE8DF0 / #E078AB, coat #F7FFFF / #BABED1, skirt #7256B3 / #B92EF0, green #378A6E, skin #FEDED4.
- **Kieran (first look)**: Rival. Mossui Town. Partner: Dipplin (signature); Poliwrath is his highest level in the last Kitakami fight. 
  Look: Small thin shy teen boy, fair skin. Black hair with a heavy fringe over the eyes, purple-pink inner ends, yellow-streaked tuft on top. White zip sports top with navy-blue collar and red at the neck, yellow bag strap, one red glove, white shorts with blue trim, blue socks, white and red trainers. Colours: hair #1A1A1A / #384040, yellow #F8E080, white #E2EDFF, blue #2249E5 / #15297C, red #D63330.
- **Kieran (champion look)**: Champion of the Blueberry League. Blueberry Academy. Partner: Hydrapple (Fighting Tera). 
  Look: Same boy, harder posture. Purple hair tied up off the forehead in a spiky tuft with a small yellow tie, one long dark side lock, thick brows, yellow eyes. Red vest edged blue, white jacket with blue hood slipping off his shoulders, white shorts, red glove, white and red trainers. Colours: hair #8F497C / #612951 / #39072B, blue #3652BE, white #E2EDFF, red #9C3A3D, skin #F9D8C7.
- **Carmine**: Kieran's older sister and rival. Mossui Town; later Blueberry Academy. Partner: Sinistcha (Poltchageist earlier). 
  Look: Taller proud teen girl, fair skin. Long black hair with red-orange lower inner lengths, wide yellow headband. Fitted navy to royal-blue track top and trousers, pale side panels, yellow belt bag on a white belt, red gloves, white high-tops with red. Colours: hair #1A1A1A, inner #CE452C, yellow #F8E080, blue #3652BE / #23358B, white #C2CBE7.
- **Perrin**: Travelling photographer from Sinnoh; Bloodmoon Beast quest; battles once. Mossui Town and Timeless Wood; later Blueberry Academy. Partner: Hisuian Growlithe (companion); battles with Noctowl 68 and Leafeon 70. 
  Look: Slim adult woman, fair skin. Short blue-black bob with yellow-green tips, black choker. Cropped grey top over pale off-shoulder sleeves, dark chest strap, arm bands, bare midriff, light blue ripped jeans, pale grey trainers, camera in both hands. Colours: hair #2E3E97 (darker in game), tips #D1D693 / #3D7B8A, jeans #9FC2F2 / #5F81BB, top #45485C / #7B808C, camera #2F3B3B.
- **Briar**: Teacher and Area Zero researcher; leads the DLC story; does not battle. Mossui Town, Blueberry Academy, Area Zero. Partner: None. 
  Look: Adult woman, average build, fair skin. Short full wavy golden hair curling out at the ears, large pale-teal earrings. Cropped violet-blue jacket with gold trim over a black high-necked top, crimson high-waisted trousers, black shoes, arms folded; book optional. Colours: hair #E9C048 / #A38200, jacket #6E6CF0 / #251F71, earrings #B5EFF7, trousers #CD4254 / #7D1D33, skin #FFD6BD.
- **Ogre Clan member, look A (Masamune, Kunitsuna, Munechika)**: Optional tough trainers sharing one sprite, Masamune Fairy; Kunitsuna Rock and Ice; Munechika Normal. Mossfell Confluence (Masamune); Oni Mountain (Kunitsuna, Munechika). Partner: Clefable; Mamoswine; Snorlax (all 77). 
  Look: Adult man, tan skin, brawler stance. Big ogre mask over the face: green sides, blue crest, yellow horns, red mouth. Purple T-shirt with big white panel, purple trousers with pale side stripe, dark and white trainers. Colours: mask #45AA3B / #45C4DC / #F5DC95 / #F05C8C, clothes #775CB1 / #473470, white #FFFFFF, skin #DFA696.
- **Ogre Clan member, look B (Hasebe, Raikiri, Kanemitsu, Kotetsu)**: Optional tough trainers sharing one sprite, Hasebe Water; Raikiri Electric; Kanemitsu Fire and Grass; Kotetsu Fighting. Fellhorn Gorge (Hasebe); Apple Hills (Raikiri); Paradise Barrens (Kanemitsu); Oni Mountain (Kotetsu). Partner: Basculegion; Vikavolt; Lilligant; Kommo-o (all 77). 
  Look: Adult woman with the same ogre mask, her hair showing behind it. Open black jacket with yellow trim and three-quarter sleeves, red cropped top, bare midriff, black trousers, white trainers. Colours (estimated): mask #45AA3B / #45C4DC / #F5DC95, jacket #24222C / #3E3B48, trim #E8C840, top #C03840, skin #DFA696.
- **Muramasa**: Leader of the Ogre Clan; appears after the other seven are beaten, Ghost and Dark. Outside Kitakami Hall (Serebii: Reveler's Road). Partner: Kingambit (80). 
  Look: Sturdy adult man, dark brown skin. Dark cap with a pale brim, thick pale silver chain, near-black T-shirt with small gold crest, long dark basketball shorts with yellow side stripe, white and dark-red high-tops. No mask seen. Colours (estimated): clothes #1E2030 / #3A3C50, chain #D8D8E0, gold #E0B840, shoes #E8E8F0 / #B03848, skin #6E4434.
- **Cyrano**: Director of Blueberry Academy; optional post-story boss (double battle). Blueberry Academy, League Club Room. Partner: No ace named; Serperior (Rock Tera), Emboar and Samurott are his highest at 87. 
  Look: Tall slim adult man, brown skin, friendly wave. Wide-brimmed white hat with blue band. Long white coat with royal-blue lining open to the knees, blue collar, small red tie, dark open waistcoat, white to pale-lilac trousers, dark shoes. Colours: white #F2F1FA / #A9A0B9, blue #3652BE / #23358B, dark #322D3A, red #9C3A3D, skin #D09386.

### 7. Ransei: rivals, villains and the three boys (7)

- **Ranmaru**: Villain group second-in-command (fallback Dragnor leader), Fighting/Steel. Dragnor. Partner: Riolu, ace Lucario. 
  Look: Draw Rank I. Slim teen, fair skin. Dark indigo bobbed hair with high ponytail. White tabard with blue cords, indigo sleeves with gold diamonds; white wide trousers, dark shoes (suggested). Stands out: white tabard against indigo sleeves. #F2EEF7 #4B3B6B #70609A #FFE4B7 #C8A050. Rank II: purple Riolu ears, winged purple and gold shoulders.
- **Yukimura**: Rival, Fire/Flying. Terrera. Partner: Charmeleon, ace Charizard. 
  Look: Draw Rank I. Young adult, light tan. Messy dark brown hair, red brow band. White one-shoulder tunic with red stripes over red armour, red gauntlets, dark blue sash; white trousers, red shin guards (suggested). #C63411 #F9F7F7 #201A1C #41505E #F3CD94. Rank II: flame-pattern armour, orange Charizard wing on one shoulder.
- **Hero**: Rival (if the player picks the Heroine), Normal. Aurora. Partner: Eevee and its evolutions. 
  Look: Draw Rank I. Teen, fair skin, blue eyes. Spiky brown hair, cream-gold horned headband. Red scarf, white chest plate, black and gold shoulder guards, purple sash; dark trousers, boots (suggested). #6B4028 #E8D8A0 #D83020 #F0EEF2 #6A50A0.
- **Heroine**: Rival (if the player picks the Hero), Normal. Aurora. Partner: Eevee and its evolutions. 
  Look: Draw Rank I. Teen, fair skin, teal eyes. Long dark brown ponytail, straight fringe, two cream ear-horns. Pink-red shoulder cloth, black-brown shoulder guards, white armoured dress, bright pink waist bow with a purple band; white skirt, boots (suggested). #5A4040 #FF6384 (shadow #B51839) #F4F2F6 #EF63C6 #E8D8B0.
- **Mitsunari**: Mini-boss trio, Steel/Dark. First routes (Ignis). Partner: Pawniard, ace Bisharp. 
  Look: Child, fair skin, frown. Huge shaggy mane fading white to red, two tan horns, brown fringe under it. Red and white robe; white trousers, dark shoes (suggested). #F3F4F8 #9D3C3E #D3BEE4 #BB2526 #97664E.
- **Kiyomasa**: Mini-boss trio, Dragon/Ground. First routes (Greenleaf). Partner: Fraxure, ace Haxorus. 
  Look: Child, brown-tan skin. Spiky silver hair. Black armour, green one-shoulder cape, wrist wraps; dark trousers and boots (suggested). #DFD5D2 #CD8C65 #617448 #201B1F #A3989D.
- **Masanori**: Mini-boss trio, Ground/Dark. First routes (Fontaine). Partner: Krokorok, ace Krookodile. 
  Look: Child, stocky, light skin, jutting scowl. Black pompadour. Black sleeveless jacket edged in gold with a red lining, silver spiked shoulders, pale grey shirt front, black elbow bands; black trousers and shoes (suggested). #231F22 #C5C1BE #F7CA97 #9B9699 #372223. Rank II: sunglasses, gold and red.

### 8. Story people, Kalos to Hisui (12)

- **Wicke**: Aether Foundation assistant branch chief. Aether Paradise. 
  Look: Adult, curvy, pale, green eyes. Large rounded dark-plum hair, swept high at the front and curling out at the jaw; big pink glasses. Ribbed pink turtleneck under a tight knee-length white coat-dress with short cape-like sleeves and gold buckles; high white boots, gold heels. Colours: hair #3C2840, pink #D08CA0, white #F2F2F6, shade #B8B8D0, gold #C8A040.
- **Dulse**: Ultra Recon Squad; the battler in Ultra Sun, Normal/Poison. Seaward Cave, Paniola Ranch, Aether Paradise, Vast Poni Canyon, Ultra Megalopolis. Partner: Poipole (Furfrou in the first fight). 
  Look: Adult man, slim and upright, pale blue skin. Big white and teal helmet flaring at the sides with a white visor slit; magenta-pink spike of hair over the visor. Off-white bodysuit with teal side panels, ringed teal sleeves and shins, teal knee pads, white boots with teal soles, round belt buckle. Colours: white #ECEAE8, teal #2C6078, dark teal #1C4458, skin #C8E4EC, shade #8888C0, hair #C850A0.
- **Zossie**: Ultra Recon Squad, seen mostly in Ultra Sun; does not battle. Seen with Dulse around the islands; Ultra Megalopolis. 
  Look: Child, short, pale blue skin. Same squad helmet and kit, with puffy white bloomer-like trousers; one thick orange plait hanging over the shoulder. Colours: white #ECEAE8, teal #2C6078, dark teal #1C4458, skin #C8E4EC, hair #E87850.
- **Phyco**: Ultra Recon Squad captain, seen mostly in Ultra Moon; no battle found. Seen with Soliera around the islands; Ultra Megalopolis. 
  Look: Large, heavy man with very wide thighs, pale blue skin. Same squad helmet and kit; long blue handlebar moustache and small beard, no other hair showing. Colours: white #ECEAE8, teal #2C6078, dark teal #1C4458, skin #C8E4EC, hair #5060B0.
- **Soliera**: Ultra Recon Squad; the battler in Ultra Moon, Normal/Poison. Seaward Cave, Paniola Ranch, Aether Paradise, Vast Poni Canyon, Ultra Megalopolis. Partner: Poipole (Furfrou in the first fight). 
  Look: Adult woman, slim, arms folded, pale blue skin. Same squad helmet and kit, with heels; wavy blue-violet hair falling down the front of one shoulder. Colours: white #ECEAE8, teal #2C6078, dark teal #1C4458, skin #C8E4EC, hair #5868C0.
- **Sina**: Professor Sycamore's assistant, Ice. X/Y: Kalos story helper. Battles: Heahea City (Moon/Ultra Moon) and the Battle Tree. Partner: Glaceon. 
  Look: Teenager, light-tan skin. Deep violet hair in two low round puffs beside the face, grey-blue eyes; short white jacket, red bow at the neck, white skirt, bare shins, short cream ankle boots. Alola outfit: dark cap, pink sunglasses, white vest top, denim shorts, sandals. Colours: hair #40386C, white #F0F0EE, bow #D84030, skin #E0B498.
- **Dexio**: Professor Sycamore's assistant, Psychic. X/Y: Kalos story helper. Battles: Heahea City (Sun/Ultra Sun), Ancient Poni Path (Sun/Moon), Poni Plains and Route 16 (Ultra Sun/Moon), Battle Tree. Partner: Espeon. 
  Look: Teenager, fair. Short neat ash-blond bowl cut; short white jacket, blue bow, off-white long trousers, khaki-tan shoes. Alola outfit: straw hat with dark band, blue sunglasses, yellow tee with a tropical print, rolled jeans, teal shoes. Colours: hair #C0A060, white #F0F0EA, bow #2C78C0, skin #F4DCC8.
- **Emma**: Post-game Looker Bureau lead, also battled as Essentia. Looker Bureau, Lumiose City. Partner: Rematch team: Crobat, Malamar. 
  Look: Teenager (16), tan. Huge fluffy black hair in two low bushy tails, fringe over one eye, blue eyes. Lavender-blue jumper with white collar and a yellow patch at the hip, pleated orange skirt, worn black tights, orange shoes. Colours: hair #343438, jumper #7C88BC, orange #E08828, patch #E8C850, skin #D89870. Optional Essentia sheet: black armoured suit, round black helmet with a glowing gold-orange front, small orange shoulder marks; #26282E, #40444C, #F0A828.
- **Peonia**: Peony's daughter, raid helper (not a boss), Dragon (by her partner). Freezington and the Max Lair. Partner: Tyrantrum. 
  Look: Teenager, brown skin. Short round puffy cream-blond hair, pink-lilac underneath, sky-blue headband, green eyes, green earrings. Navy blazer with a small Poké Ball emblem, white shirt, red tie with white stripes, navy pleated skirt over slim full-length near-black leg wear, brown shoes. Colours: hair #F4E8C8, lilac #D088C0, band #40A8E0, navy #28304C, tie #D02838, skin #B87850.
- **Ball Guy**: Stadium mascot. Lobby of every gym stadium. 
  Look: Adult body, oversized Poké Ball head: red top, black band, white bottom, round black-ringed eyes on the band, red smile, grey ball on the back of the crown. Red short-sleeved polo, dark grey shorts, plain white arms and legs, huge round grey shoes. Colours: red #E04838, white #F0F0F0, grey #585860, black #202024.
- **Ginter**: Head of the Ginkgo Guild. Jubilife Village front gate. 
  Look: Older adult, solid, fair. Shaggy grey-white hair and short beard under a yellow and blue peaked cap with the guild badge. Blue long shirt with fluffy yellow collar and cuffs, white apron with a yellow emblem, blue trousers, tall dark brown boots. Standout: tall brown backpack with a yellow-and-white striped bedroll on top. Colours: blue #2C6890, yellow #E8A830, white #ECE8E0, brown #4C3834, hair #C8C8C8.
- **Vessa**: The girl behind the 107 wisps; the last soul of Spiritomb, Ghost/Dark (Spiritomb quest). Jubilife Village, Shrouded Ruins. Partner: Spiritomb. 
  Look: Child, small, tan skin. Black-brown hair, short straight fringe, tied low into loops beside the neck. Dusty plum-pink kimono, darker red-brown wide sash. Standout: old-fashioned kimono silhouette; could be drawn slightly see-through. True kimono colour and footwear UNCONFIRMED (straw sandals would fit). Colours: hair #28202C, kimono #A05068, shade #703048, sash #7C2030, skin #B07858.

### Optional (3)

- **Snacksworth**: Optional: quest giver after the DLC story, hands out legendary treats; does not battle. Blueberry Academy entrance. Partner: Arbok (search summary only). 
  Look: Middle-aged or elderly man in a navy business suit. Hair, face and shoes UNCONFIRMED: find a picture before drawing. Colours: suit about #2A3458 / #1A2038 (estimated).
- **Kieran (festival clothes)**: Optional extra outfit for the mask festival. Kitakami Hall festival. Partner: Dipplin. 
  Look: Same boy as the first look in a pale loose jinbei top and shorts, mask on his head, sandals. Colours: #F6FBFF / #9BA4BC, hair #1A1A1A, skin #F9D8C7.
- **Carmine (festival clothes)**: Optional extra outfit for the mask festival. Kitakami Hall festival. Partner: Sinistcha line. 
  Look: Same girl in a blue-violet yukata with a lighter blue pattern, black hair pinned up, sandals. Colours: #4145B2 / #2B2B82, pattern #649FC9, hair #1A1A1A.

Also optional: Violet-coloured versions of the Paldea students, the two professors' AI doubles, Emma's Essentia suit, and the ten strongest trainers under Ransei's leaders (no look notes written yet).

## Free: Fire Ash already has them

Fire Ash's walking sheets, used with credit (owner: "Import and credit them"). Nothing to pay for.

- **In the live game today, but shown as a generic person:** all eight Johto leaders, Will, Karen, Janine, Sidney, Phoebe, Glacia, Drake, Maxie, Archie, Wally. These get fixed from Fire Ash's sheets.
- **Kalos:** the eight leaders, the Elite Four, Diantha, Calem, Serena, Shauna, Tierno, Trevor, Sycamore, Lysandre, the four Flare scientists and Xerosic.
- **Alola:** all captains and kahunas, Kahili, Molayne, Kukui, Ryuki, Hau, Gladion, Lillie, Guzma, Lusamine, Faba, Professor Burnet, Samson Oak.
- **Galar:** all leaders, Leon, Hop, Bede, Marnie, Magnolia, Sonia, Rose, Oleana, Mustard, Klara, Avery, Peony.
- **Hisui:** Adaman, Irida, all ten wardens, Kamado, Cyllene, Laventon, Zisu, Beni, Rei, Akari, Volo, Cogita, Charm, Clover, Coin.

Left out on purpose: Rhi (only in Pokémon GO), the cast of Legends: Z-A, and small walk-on parts such as Bonnie and Mohn.
