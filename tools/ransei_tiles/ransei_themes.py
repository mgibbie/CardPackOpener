"""The colours of RANSEI's kingdoms: for each the land (see hisui.land: lawn, leaves, rock, ways, water) after the picture of its castle and its country, and the
roofs of its houses. AURORA's stand in ransei.py."""
import hisui_houses as houses
from ransei import KIT, SHINGLE, colours


def roofs(roof, cloth='d03c38', stone='a49c96', line='282430', walls=houses.WALLS):
    return ('%s %s%s%s %s' % (line, roof, walls, cloth, stone)).split()


def theme(lawn, leaves, rock, earth, wet, dry, lids, water, stone='fcfaf0 e4e0d4 c0bcb4 908c90 5c5c68', flowers='ffffff f8dc50 e84848', moss='98b858 5c8440', hole='1c1c28', line='34343c', sand=SHINGLE, bark='d8b080 a07850 6c4c38 3c2c30', kit=KIT):
    return colours(lawn, leaves, rock, ' '.join((earth, wet, dry, lids)), water, stone=stone, flowers=flowers, moss=moss, hole=hole, line=line, sand=sand, bark=bark, kit=kit)


GREY_WAY = 'e4dcd4 c8c0b8 a09894 746c70'
T = {
    # dusty pale roads between brown-red cones, olive woods
    'Ignis': theme('d0c478 b4a458 8c7c44 645434', 'b8c060 84903c 54642c 343c24', 'dca884 b87c5c 905844 683c38 4c2c30 341e28', 'ecd8bc d4b894 a88868 785c4c', '886454 684840 4c3434 342428', 'e0b070 c48c50 9c6838 744828', 'dcccc0 ac9c98 786c70',
                   'd8f4f4 78bcd0 4c94b8 346c94 a4dce0 78bcd0', stone='f0e8e0 d4c8c0 aca09c 7c7074 50444c', flowers='fff8e0 f8c040 e85030', moss='b0a050 7c7038', hole='180c14', line='3c2428'),
    # green on green, pale blue flags, pink flowers
    'Greenleaf': theme('a8ec90 7cd06c 50a454 307848', '98e460 50b048 207c48 105044', 'ecf0d8 c8d0b0 9cac8c 70846c 4c6054 34443c', 'ece4bc d0c48c a49864 746c4c', '84805c 686448 4c4c38 303828', 'e8f090 c0d060 90a044 64743c', 'e0e8e0 b0c0b8 7c8c88',
                       'f0fffc 78e0e0 44b4d0 2c80ac a0f0e8 74dce0', stone='f4fcfc d8ecf0 b0ccd8 809cb0 546c80', flowers='ffffff f8d860 f080b0', moss='80c060 488c48', line='2c403c', sand='ffffff d4f4f0 f0e4c0 4c5c54 d0a880 a07854 70503c f8a8c8 90c868 589858 fcfcec f8ecc8 e0d0a0 bca880 b0a898'),
    # white stone in clear water, round trees
    'Fontaine': theme('bce89c 94d078 64a860 407c54', 'b4e880 6cbc5c 388858 1c5450', 'f4ecdc dcccb0 bca48c 94806c 6c5c54 4c4040', 'f0e8d4 d8ccb0 aca084 7c7464', '949480 747464 545450 3c3c40', 'e8e49c ccc470 a09c50 747444', 'ecf0f4 b8c4d0 8490a4',
                      'ffffff a8f0f8 64ccf0 3494d0 c0f8fc 98e4f4', stone='fcfcfc e0ecf0 b8ccd8 8498ac 586880', flowers='ffffff f8e068 f09888', moss='98c070 608c54', line='343c50', sand='ffffff d4f4f8 c0c8d0 4c4c58 d0a880 a07854 70503c f8b8a0 90b868 588858 fcf8ec f0e8d0 dcd0b0 b8a890 98a4b0'),
    # night over asphalt, standing crystals, a shore that glows
    'Violight': theme('648c88 4c7074 385864 284454', '5c9484 386c6c 244c5c 183044', 'a8a0c0 847ca0 645c84 484068 342c50 241c3c', 'a8a4b4 8c889c 68647c 484860', '545468 424458 303248 202438', 'a0a070 7c7c60 5c5c54 404448', 'c8c8d8 8c8ca4 5c5c78',
                      'f0fff8 64e8f0 2c90d0 1c5ca0 84f0f0 54c0e8', stone='d8d8e8 b0b0c8 8888a8 606084 404060', flowers='fcf8d0 f8e050 f090d8', moss='608478 40605c', hole='0c0818', line='1c1830', bark='a89080 786058 503c48 302438',
                      sand='f0fff8 a0f0f0 7c84a8 282840 a89888 786860 504458 e0a8e0 6c9c90 406c70 c4bcd8 a8a0c4 8880a8 64608c 747498', kit='201c30 a8806c 7c5c5c 4c3c4c ecf0f8 c0c4dc 9094b8 606488 54c8f0 3074b8 e04870 f8dc50 fff8b0 8c2854 509c80'),
    # a green meadow, mulberries, white gravel, violet stone
    'Chrysalia': theme('c8f08c a0dc6c 70b050 488048', 'c0e868 78bc4c 40884c 205848', 'ecdcec c8b4d0 a08cb0 786890 544c70 3c3454', 'ecdcb4 d0b884 a48c60 746048', '8c7860 6c5c50 504440 34303c', 'ecec94 ccc860 9c9c48 707044', 'f0ecec c8c0cc 9088a0',
                       'fcfffc 94e0f0 5cb4e4 3c7cc0 b4f0f4 8cd8f0', stone='ffffff ecf0ec ccd0d8 9c9cb0 686484', flowers='ffffff f8dc58 c880e8', moss='a0c860 688c48', line='34304c', bark='d4b090 9c7860 684c50 3c2c40',
                       sand='ffffff d4f4f8 c0b8cc 4c4458 d0a880 a07854 70503c f8b8a0 a0c868 688c48 ffffff f0ecf4 dcd4e4 b4a8c4 a49cb4'),
    # grey-brown peaks, a blue river, blue-green pines
    'Pugilis': theme('c4dc90 9cbc70 6c9058 486c4c', 'a0d088 5c9c6c 2c6c60 184450', 'ecdccc c8b4a4 a08c84 786468 544854 383040', 'ecdcc4 ccb89c a08c78 6c5c58', '8c7c70 6c6060 4c4448 343038', 'e8dc98 c8b46c 9c8850 705c40', 'ece8e4 c0b8b8 888088',
                     'f4ffff 7cccec 4c98dc 3068b0 a8e0f0 78c4e8', stone='fcfcf8 e4e0e0 bcb8c0 8c8898 5c5868', flowers='ffffff f8d858 d84848', moss='98b068 607c48', line='342c38'),
    # sand and red mesas, palms
    'Terrera': theme('e8d898 d4bc74 ac9454 7c6840', 'c4d468 88a848 4c7844 2c4c3c', 'f8c890 e09c64 b87048 884c3c 603438 402430', 'f8e8b8 e8cc8c c09c60 8c6c48', 'b08c60 8c6c50 644c40 443438', 'f4dc8c d8b45c ac8440 7c5c34', 'f0e4d0 c8b49c 948078',
                     'ecfffc 7cdce0 48a8c8 307ca4 a4f0e8 74d4dc', stone='fcf4e0 ecdcb8 ccb48c 9c8468 685850', flowers='ffffff f8d048 f07848', moss='c0b860 888440', line='442c34', sand='ffffff d4f4f8 e0c080 5c4440 d0a880 a07854 70503c f8b8a0 b0a860 788050 fff4d0 f8e4ac ecd090 cca468 b09878'),
    # blue-green firs, white rock with violet veins, a dark blue lake
    'Illusio': theme('b8d8c0 90bca4 648c88 446870', '8cc8b4 4c9094 285c74 183854', 'f4f4fc d4d4e8 a8a8c8 7c7ca4 58587c 3c3c5c', 'e8e0e4 ccc0cc a094a8 706880', '8884a0 68647c 4c485c 343244', 'dce0a8 b8bc84 8c8c6c 646458', 'f4f4fc c4c4dc 8c8cac',
                     'f4fcff 84b8e8 4470c0 2c4890 b0d4f4 7ca8e0', stone='ffffff f0f0fc d0d0e8 9c9cc4 686894', flowers='ffffff f8e890 c078e8', moss='90b8a0 5c8480', line='2c2c48', bark='c8b0a8 907c84 5c4c60 383048'),
    # round pale crags, a stream in a gorge
    'Cragspur': theme('ccd498 a8b478 7c8860 586450', 'b0c474 74904c 48684c 2c443c', 'ece0d0 ccbca8 a49484 7c6c64 584c4c 3c3438', 'ecdcbc d0bc98 a49074 74645c', '948878 746860 544c4c 383438', 'e0d490 c0ac68 94804c 685c40', 'e8e4dc b8b0a8 847c7c',
                      'f4ffff 84d4f0 509cd8 346cac ace8f4 7ccce8', stone='fcf8f0 e4dcd0 c0b8b0 908884 5c585c', flowers='ffffff f8dc60 e86850', moss='a8b070 747c50', line='342c34'),
    # mauve cones, teal thickets, purple pools
    'Viperia': theme('a4bc94 80987c 5c746c 445864', '7cb89c 448478 285864 183848', 'd0b8c8 a88ca4 806884 5c4c68 403450 2c2038', 'd8d8b4 b4b490 888870 5c6058', '807888 605c70 444058 2c2840', 'ccc888 a49c68 787050 50504c', 'd4ccd8 a094b0 6c6080',
                     'f0d8ff b070dc 7c44b0 542c84 c890ec a064d0', stone='ece4f0 c8bcd0 a094b0 746888 484060', flowers='f8f0ff e8d060 b858d8', moss='88a078 587464', hole='140c20', line='2c2038', bark='b89c98 806870 544454 302838'),
    # a forest at night, red lanterns
    'Yaksha': theme('5c8c80 44706c 305458 204048', '4c8c7c 2c6468 1c4454 102c3c', 'b8d0b0 8ca890 648074 485c60 30404c 202c3c', 'a8a898 888c84 64686c 444850', '50585c 3c444c 2c343c 1c242c', '909c70 6c7c5c 505c4c 384040', 'bcc4c0 848c94 545c68',
                    'd0f4f0 509ca8 30708c 204c6c 78b8bc 48909c', stone='d4dcd8 a8b0b4 7c848c 545c6c 343c4c', flowers='e0ecf0 f0d060 e84848', moss='5c8c70 3c6454', hole='080c14', line='141c28', bark='8c7c78 605458 403844 242430'),
    # islets in the air, pale grass, slate roofs
    'Avia': theme('dcf0a0 bcdc7c 8cb064 608450', 'c8e880 88c060 4c8c5c 285c54', 'fcf8e4 e4dcc4 bcb0a0 908480 68606c 484458', 'f4ecd0 dcccac b0a080 7c7468', '9c9888 7c786c 5c5858 403c48', 'f4f09c d8cc6c a89c50 787040', 'fcfcfc ccd8e8 90a0bc',
                  'ffffff bcecfc 88c8f4 5c98d8 d4f4fc a8e0f8', stone='ffffff f0f4fc d0dcec 9cb0cc 687c9c', flowers='ffffff f8e060 f0a0c0', moss='b0cc78 78985c', hole='34507c', line='34405c'),
    # iron and concrete under a dark wood
    'Valora': theme('90b088 6c9070 4c705c 34544c', '70a474 3c7458 1c5048 103438', 'd4c0ac a89480 80706c 5c5058 403848 2c2834', 'ccccd0 acacb4 84848c 5c5c68', '7c7070 5c5458 443c44 2c2830', 'c4bc84 9c9064 746c50 504c44', 'e0e4e8 a8b0bc 707c8c',
                    'f0ffff 64dcec 3098cc 20689c 94ecf4 5ccce4', stone='e8ecf0 c8d0d8 a0a8b4 707c8c 485464', flowers='ffffff f8dc58 5ce0f0', moss='789c70 4c7054', hole='101420', line='242834', bark='a89080 786458 504448 302c38'),
    # magenta dusk
    'Spectra': theme('a088b0 80689c 605080 443864', '9068b0 604890 403070 281c50', 'e0bcd8 b88cb8 8c6498 644878 443058 2c1c40', 'e4ccd4 c4a8bc 94809c 645878', '7c6488 5c4c70 443858 2c2440', 'c8a890 a08080 786070 544860', 'e8dcec b4a4c8 7c6c98',
                     'fce8ff c088e0 8858b8 5c3890 d8a8f0 a878d0', stone='f4ecf8 d0c4dc a898bc 7c6c98 50446c', flowers='fff0fc f8d068 f878b8', moss='8c70a0 604c7c', hole='100820', line='281c3c', bark='b08c9c 785c74 503c58 302440'),
    # snow and blue ice
    'Nixtorm': theme('ffffff e8f4fc c0d8ec 90b0d4', 'ecf8fc b0d4e8 6898bc 385c8c', 'd8f4fc a8d4f0 74a8d8 4c7cb4 345890 243c68', 'dce4ec bcc8d8 90a0b8 607090', '8c9cb4 6c7c98 4c5c78 344058', 'd4dcd0 b0b8b4 848c98 5c6478', 'fcfcfc c8dcec 88a8c8',
                     'ffffff a0ecfc 58b8ec 3880c8 c4f4fc 8cdcf8', stone='ffffff f4fcff d4e8f8 a0c0e0 6c8cb8', flowers='ffffff f8e898 a8c0f8', moss='b0d4dc 7ca0b4', hole='142440', line='283c60', bark='b8b0b8 84808c 585868 343848', sand='ffffff d4f4fc c0d0e0 3c4c6c d0a880 a07854 70503c f8b8a0 90b8a8 588878 f4faff d8e8f8 b8cce4 94acd0 a0b0c8'),
    # a hollow under the mountain: grey spires, dark green, gold
    'Dragnor': theme('8c9484 6c7468 505a54 3a4446', '5c8c54 346444 1c443c 102c30', 'c4b8bc 988c98 706478 504460 382c44 241c30', 'd8c4a4 b4a084 887868 5c5054', '6c6468 504c54 383440 24202c', 'd4bc70 ac9450 80703c 585030', 'dcd4d4 a49ca4 6c6474',
                     'e8e0ff 7c78d0 50489c 342c70 9c98e4 706cc0', stone='ece4dc c4b8b4 988c94 6c6070 443c50', flowers='fff0d0 f8cc50 e04848', moss='74804c 4c5840', hole='080410', line='201828', bark='b09078 7c6058 504048 2c2434'),
}
ROOF = {'Ignis': roofs('f4c070 cc8c44 a06434 6c4028', walls=' f8dcb8 dcb088 a87c60 b07848 804c34 4c2c28 fcf0a0 e89848 '), 'Greenleaf': roofs('c4e88c 84bc60 549050 306448', 'e07898', walls=' f4f4dc d4d8b0 9ca880 b08c58 7c5c3c 4c3828 fcf4b8 b8b060 '), 'Fontaine': roofs('b8dcf4 7cb0dc 5080b8 345888', '3c84d0'), 'Violight': roofs('d4a468 a07848 70503c 483440', 'f0c840', '747090', '181428', walls=' b4b0d0 9088b4 645c8c 8888a8 5c5880 342c50 fcf488 dca848 '),
        'Chrysalia': roofs('d4acf0 a074cc 7450a0 503474', '68b048', walls=' fcf8f0 e4d8e4 b09cb8 b88c64 84583c 503030 fcf4d0 c8a878 '), 'Pugilis': roofs('dc7c68 b04c44 84343c 5c2430', 'd04030', walls=' fcfcf4 e0dcd8 a8a0a4 b07858 7c4838 4c282c fcf0c0 c89868 '), 'Terrera': roofs('f0ac70 d07844 a85434 743830', 'e0a030', 'd0b088', walls=' f8e4ac e0bc7c b08850 b47c48 845034 50302c fcf4b8 d09850 '), 'Illusio': roofs('bcc8f0 8894d4 5c68ac 404880', 'b860c8', walls=' f8f8fc d8dcf0 a0a4c8 9488a8 645c80 3c3858 fcf4d0 b8a4c0 '),
        'Cragspur': roofs('a49ca4 746c78 54505c 383444', 'c43830', 'c0b4a4', walls=' e8dccc c8b8a4 94847c a07c60 70544c 443438 fce8b0 c09c70 '), 'Viperia': roofs('c0a0cc 8c68a0 604878 402c50', '9848b8', '94848c', walls=' ecd8ec c8acc8 90789c a07888 6c5068 402c48 dcf8a0 90b070 '), 'Yaksha': roofs('7ca0a0 4c7478 34545c 203840', 'e04838', '607070', '10181c', walls=' a8b4b0 7c8c90 54646c 6c6468 484450 242430 fcd880 c87c48 '), 'Avia': roofs('c0d0ec 8ca0cc 64789c 445474', '48a0e0', walls=' fcfcfc dce8f8 a4b8dc a8a0a8 74708c 444464 fcf4c8 c0b090 '),
        'Valora': roofs('b4cce0 7c9cb8 54708c 384c64', '48c0d8', '8c94a0', '182030', walls=' c0ccd4 98a8b4 687888 8094a0 566878 2c3848 b4fcfc 58c0d0 '), 'Spectra': roofs('b88cd4 8458a4 5c3c7c 3c2454', 'f880b8', '8c7c9c', '201430', walls=' dcb8dc b08cbc 7c5c90 946c90 644470 382448 fce890 d898a0 '), 'Nixtorm': roofs('ffffff d8ecf8 a4c8e4 6c94c0', '7098e8', 'b8d4e8', '1c3050', walls=' e0f4fc b4dcf4 7cb0dc 90a0bc 607498 384868 fcf4c0 c0b898 '), 'Dragnor': roofs('a884c8 7850a0 503470 342050', 'e8b840', '8c808c', '180c1c', walls=' a498a8 7c7084 504660 806864 54424c 2c2030 fcd870 c88840 ')}
