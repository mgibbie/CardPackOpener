// bubblebop_mods.js: up to three cards of each of Bubblebop's mods, for the tiles of the wiki's Mods page: a mod's own cards are
// only known once the mod is loaded (megabytes for all nineteen), and a list of mods needs only a picture of each. A card is
// [its name, then its layers from the bottom: [sheet under /micatro/mods/, x, y]]; every cell is 142 x 190.
// The keys and cells are those of designwiki/data/micatro_mods/<id>.json (the test checks that each sheet is there).
export const SHEETS = '/micatro/mods/';
export const MOD_FACES = {
  pokermon: [['Mega Charizard X', ['pokermon/assets/2x/Basic%20Series/AtlasJokersBasicGen01-391.png', 852, 0], ['pokermon/assets/2x/Basic%20Series/AtlasJokersBasicGen01-391.png', 994, 0]], ['Rage Candy Bar', ['pokermon/assets/2x/rage_candy_bar.png', 0, 0]], ['Capture Disc', ['pokermon/assets/2x/capture_disc.png', 0, 0]]],
  nacho: [['Hisuian Sneasel', ['pokermon/assets/2x/Basic%20Series/AtlasJokersBasicGen02-391.png', 568, 950]], ['Excavator', ['nacho/assets/2x/excavator-179.png', 0, 0]], ['Palafin', ['pokermon/assets/2x/Basic%20Series/AtlasJokersBasicGen09-391.png', 852, 190]]],
  pokermonplus: [['Mega Darkrai', ['pokermonplus/assets/2x/other-120.png', 0, 0], ['pokermonplus/assets/2x/other-120.png', 142, 0]], ['Member Card', ['pokermonplus/assets/2x/other-120.png', 142, 190]], ['Mystery Box', ['pokermonplus/assets/2x/other-120.png', 284, 190]]],
  riskofjesters: [['Bustling Fungus', ['riskofjesters/assets/2x/j_bungus.png', 0, 0]], ['Snake Eyes', ['riskofjesters/assets/2x/j_snake_eyes.png', 0, 0]], ['Lepton Daisy', ['riskofjesters/assets/2x/j_daisy.png', 0, 0]]],
  sylviesilly: [['Bloom', ['sylviesilly/assets/2x/sylvie_spectrals.png', 0, 0]], ['Stamper', ['sylviesilly/assets/2x/sylvie_vouchers.png', 0, 0]], ['Seal the Deal', ['sylviesilly/assets/2x/sylvie_vouchers.png', 142, 0]]],
  milatro: [['Humble Joker', ['milatro/assets/2x/MilatroJokers.png', 0, 0]], ['Circle Joker', ['milatro/assets/2x/MilatroJokers.png', 142, 0]], ['Bad Omen', ['milatro/assets/2x/MilatroJokers.png', 284, 0]]],
  mikas: [['Prime Time', ['mikas/assets/2x/mikas.png', 0, 0]], ['Straight Nate', ['mikas/assets/2x/mikas.png', 142, 0]], ['The Fisherman', ['mikas/assets/2x/mikas.png', 284, 0]]],
  olympus: [['Artemis', ['olympus/assets/2x/j_artemis.png', 0, 0]], ['Apollo', ['olympus/assets/2x/j_apollo.png', 0, 0]], ['Hephaestus', ['olympus/assets/2x/j_hephaestus.png', 0, 0]]],
  inscrybed: [['Beastly Joker', ['inscrybed/assets/2x/j_beast.png', 0, 0]], ['Deathly Joker', ['inscrybed/assets/2x/j_deathly.png', 0, 0]], ['Techno Joker', ['inscrybed/assets/2x/j_techno.png', 0, 0]]],
  tagteam: [['Tag Team', ['tagteam/assets/2x/j_snoresville_tag_team.png', 0, 0]]],
  smirkeo: [['Smirkeo', ['smirkeo/assets/2x/j_smirkeo_micatro.png', 0, 0]]],
  altavista: [['AltaVista', ['altavista/assets/2x/j_micatro_altavista.png', 0, 0]]],
  omertadeck: [['Omerta Deck', ['omertadeck/assets/2x/Enhancers.png', 710, 950]]],
  morefluff: [['Aura Farm', ['morefluff/assets/2x/1.9.9999/mf_purple.png', 0, 0]], ['crad shuffler', ['morefluff/assets/2x/1.9.9999/mf_purple.png', 142, 0]], ['Purple Economy Joker', ['morefluff/assets/2x/1.9.9999/mf_purple.png', 284, 0]]],
  betmma: [['JJookkeerr', ['betmma/assets/2x/betmma.png', 284, 1520]], ['Ascension', ['betmma/assets/2x/betmma.png', 426, 1520]], ['Hasty Joker', ['betmma/assets/2x/betmma.png', 568, 1520]]],
  bunco: [['Rigoletto', ['bunco/assets/2x/Jokers/JokersLegendary.png', 0, 0], ['bunco/assets/2x/Jokers/JokersLegendary.png', 142, 0]], ['Mosaic Joker', ['bunco/assets/2x/Jokers/Jokers.png', 284, 0]], ['The Joker', ['bunco/assets/2x/Jokers/JokerBlind.png', 0, 0]]],
  reverie: [['Dynamic Film', ['reverie/assets/2x/jokers.png', 0, 0]], ['Filmstrip Deck', ['reverie/assets/2x/backs.png', 0, 0]], ['Stamp Deck', ['reverie/assets/2x/backs.png', 142, 0]]],
  autumnmood: [['Oddity Pack', ['autumnmood/assets/2x/Oddity.png', 142, 0]], ['Oddity Pack', ['autumnmood/assets/2x/Oddity.png', 284, 0]], ['Oddity Pack', ['autumnmood/assets/2x/Oddity.png', 426, 0]]],
  autumncircus: [['Option Select', ['autumncircus/assets/2x/TransGirlsWhoBooster.png', 0, 0]], ['Star Card', ['autumncircus/assets/2x/Enhancable.png', 426, 0]], ['Transfusion', ['autumncircus/assets/2x/LooksLikeTheJokers.png', 568, 0]]],
};
