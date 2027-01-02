"""The places of legend: old pale stone half sunk, white fire, black glass with lightning in it, machines in a hollow rock, bones over lava, seven dots of cold light"""
import hisui_fire as fire
import ransei_caves as caves
import ransei_legend as legend
import ransei_volt as volt


def make_sunkenruins(general):
    s = caves.cave('SunkenRuins', 'dcc8a0 bca480 98805c 6c5844 4c4034', 'f0c8a0 d09870 a87050 7c5040 543838 382830', 'fff4c8', banks={'legend': legend.colours('f4ecd4 d4c4a4 a08c74 645448')}, general=general, line='2c2020', hole='18100c', light=((5, 4), (3, 3)), moss='8cb850 5c8838')
    s.squeeze(3)
    legend.put(s, 'worn sign A', 'worn sign B', 'worn sign C', 'worn sign D', 'altar')
    s.squeeze(3)
    legend.put(s, 'pale pillar with ivy', 'broken pale pillar', 'stump of a pale pillar')
    return s, 'the mysterious ruins: pillars half sunk, seventeen worn signs in a ring, ivy'


def make_whiteshrine(general):
    s = caves.cave('WhiteShrine', 'f4f0ec d8d0d0 b4a8b0 887c8c 645868', 'fcfcfc e4dce0 b8acb8 8c8094 645870 443c50', 'ffffff', banks={'legend': legend.colours('fcfcfc e0dce4 a8a0b4 6c6480', gold='f8dc78 b88838')}, general=general, line='302838', hole='1c1424', water=False, light=((5, 4), (3, 3)), moss='d8d0d0 a89cac')
    s.squeeze(3)
    legend.put(s, 'white fire', 'door with a ring', 'door with a bar', 'pale pillar', 'altar')
    return s, 'the shrine of truth: white stone, white fire that does not burn, doors with a ring and doors with a bar'


def make_blackglass(general):
    s = caves.cave('BlackGlass', '4c5470 384060 2c3450 20283c 181c30', '7080a8 506088 3c4870 2c3458 202440 141830', 'a8ecff', banks={'legend': legend.colours('a8b4cc 7884a4 505c80 30385c'), 'volt': volt.VOLT_COLOURS}, general=general, line='0c1020', hole='080a18', water=False, light=((5, 4), (3, 3)), moss='5078b0 385888')
    s.squeeze(3)
    volt.put(s, 'pillar of lightning')
    legend.put(s, 'rod for the lightning', 'crack full of light', 'long crack full of light', 'broken pale pillar')
    return s, 'the expanse of ideals: a plain of black glass, light in its cracks, rods for the lightning'


def make_machinerock(general):
    s = caves.cave('MachineRock', 'c4b8dc a498c4 8078a4 5c5480 403c60', 'e8d0f8 c0a0e0 9070b8 644c8c 443468 2c2048', 'f8d8ff', banks={'legend': legend.colours('e8e8f4 b8bcd0 8088a4 4c5070')}, general=general, line='1c1430', hole='100a20', water=False, light=((5, 4),), moss='d8a8f0 9c70c0')
    s.squeeze(3)
    legend.put(s, 'tank with a light', 'empty tank', 'machine with a screen', 'cables on the floor', 'line of cold light', 'line of cold light, N to S')
    return s, 'the inside of the mystery rock: tanks, screens that still change, cables, a cold light'


def make_bonecave(general):
    s = caves.cave('BoneCave', 'd8a07c b87c5c 945c48 6c4038 4c2c2c', 'e8b084 c48058 98583c 703c30 4c2828 301820', 'ff9c4c', banks={'lava': fire.FIRE, 'legend': legend.colours('fcf0d4 dcc8a4 a48c70 644c44')}, general=general, line='28141c', hole='14080c', water=False,
                   before=lambda s: fire.lava(s, 'l', on='floor'), light_name='glow of the fire on the floor', moss='d88c50 a05c34')
    s.letters['l']['joins'] = 'CKWX'
    s.squeeze(3)
    fire.put_fires(s, fall=False)
    legend.put(s, 'great skull, steps down in its mouth', 'ribs of something great', 'pit for a boulder')
    return s, 'the ancient cave: red rock over lava, a horned skull with steps down in its mouth, ribs, three pits'


def make_sevenlights(general):
    s = caves.cave('SevenLights', 'b8c4cc 949ca8 747c8c 545c6c 3c4450', 'dce4e8 a8b4c0 788494 545e70 3c4454 282c3c', 'b0f8ff', banks={'legend': legend.colours('dce8ec a8b4c0 707c90 404858')}, general=general, line='181c28', hole='0c1018', water=False, light=((5, 4),), moss='80d8ec 4898b4')
    s.squeeze(3)
    legend.put(s, 'door with seven dots', 'dot in the floor', 'line of cold light', 'line of cold light, N to S', 'pale pillar', 'altar')
    return s, 'the shrine of resolve: steel, lines of cold light, a door with seven dots'
