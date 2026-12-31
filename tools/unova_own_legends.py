# unova_own_legends.py - how UNOVA's thirteen legendaries are met: the scenes, for tools/unova_own.py to lay over the map scripts.
#
# The POKeMON themselves are rows of overworld/ow_unova_legends.js. A scene only makes one appear, and every scene keeps to this:
#   its row's flag (EVENT_UNOVA_LEGEND_<NAME>) is set before the first word, so a game closed in the middle finds the POKeMON there
#   it does nothing for one that is caught, in one of HOOPA's rings too, or has fainted here (`gone`)
#   `special UnovaLegend` begins the battle once the script is over
# The eight rooms are tools/unova_rooms.py's. The words are in tools/unova_lines.json. Plans/regions/UNOVA.md, `Legendaries`.
ROOMS = ['UnovaLibertyGarden', 'UnovaLibertyLighthouse', 'UnovaLibertyCellar', 'UnovaGuidanceChamber', 'UnovaTrialChamber',
         'UnovaRuminationField', 'UnovaPledgeGrove', 'UnovaAbundantShrine']
# what we add to the source's own maps: people, scene tiles, doors, signs
ADDED = {'MistraltonCave3F': {'warp_event': 1}, 'VictoryRoadCave3F': {'warp_event': 1, 'object_event': 1, 'bg_event': 2},
         'PinwheelForest': {'warp_event': 2, 'object_event': 1}, 'FloccesyTown': {'coord_event': 2}, 'Rt7': {'coord_event': 6},
         'Rt7House': {'object_event': 1}, 'Rt14': {'coord_event': 2, 'bg_event': 1}, 'DragonspiralTowerRoof': {'coord_event': 2}}
SCENES = {'VAR_SCENE_UnovaRunwaySong', 'VAR_SCENE_UnovaLibertyCellar', 'VAR_SCENE_UnovaRuminationField'}
# labels the engine calls (the row's `scene`), and the old meeting: a battle saved in it goes on in that script, by its place there
CALLED = {'TwistMountainGenesectRoom': ['Un_TwistMountainGenesectMeet', 'Un_TwistMountainGenesectScript']}

LEAGUE = 'EVENT_UNOVA_BEAT_POKEMON_LEAGUE'
STONES = 'EVENT_UNOVA_GOT_DRAGON_STONES'
STORM = 'EVENT_UNOVA_STORM_SEEN'
SKYLA = 'EVENT_UNOVA_SKYLA_RETURNED'
WATCHERS = 'EVENT_UNOVA_PLEDGE_WATCHERS'
RET = {'op': 'return'}
DONE = ('return', 'end')   # (the importer makes every `end` a `return` when all is written)
ASK = {'op': 'prompt'}


def msg(label): return {'op': 'msg', 'text': 'Un_Text_' + label}
def go(label): return {'op': 'goto', 'label': label}
def run(label): return {'op': 'call', 'label': label}
def setflag(f): return {'op': 'setflag', 'flag': f}
def setvar(v, n): return {'op': 'setvar', 'var': v, 'value': n}
def wait(n): return {'op': 'wait', 'frames': n}
def quake(n): return {'op': 'special', 'name': 'UnovaQuake', 'frames': n}
def sky(w): return {'op': 'setweather', 'weather': w}
def block(x, y, *cells): return {'op': 'changeblock', 'x': x, 'y': y, 'cells': list(cells)}
def warp(m, x, y): return {'op': 'warpxy', 'map': 'MAP_UNOVA_' + m, 'x': x, 'y': y}
def shown(who): return 'EVENT_UNOVA_LEGEND_' + who
def fight(who): return {'op': 'special', 'name': 'UnovaLegend', 'species': who}


def when(what, label, kind='goto'):
    """go to `label` when `what` holds, or with ! in front when it does not: a flag, `gone X` (caught, or fainted here) or `met X`"""
    no = what[0] == '!'
    what = what.lstrip('!')
    if ' ' not in what: return [{'op': 'branch', 'kind': kind, 'cond': {'flag': what, 'state': not no}, 'label': label}]
    how, who = what.split()
    return [{'op': 'special', 'name': {'gone': 'UnovaLegendGone', 'met': 'UnovaLegendMet'}[how], 'species': who},
            {'op': 'branch', 'kind': kind, 'cond': {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': 0 if no else 1}, 'label': label}]


def answer(n, label): return {'op': 'branch', 'kind': 'goto', 'cond': {'var': 'VAR_RESULT', 'cmp': 'eq', 'value': n}, 'label': label}


class Place:
    """one map, while its scenes are laid"""
    def __init__(self, S, write, setup, at, mp, head, strings, lines):
        self.S, self.write, self.setup, self.at, self.mp, self.head, self.strings, self.lines = S, write, setup, at, mp, head, strings, lines

    def only(self, label, conds, *ops):
        """a script that does `ops` when all of `conds` hold, and nothing at all otherwise"""
        no = label + '.No'
        self.write(label, *[op for c in conds for op in when(c[1:] if c[0] == '!' else '!' + c, no)], *ops, *([] if ops[-1]['op'] in ('goto', 'warpxy') else [RET]))
        self.write(no, RET)

    def each_time(self, label, conds, *ops):
        """the same, whenever the map is entered"""
        self.only(label, conds, *ops)
        self.setup(run(label))

    def starts_itself(self, label, var, conds, *ops):
        """a scene that begins as you come in, once: __setup arms it, the scene puts that away before its first word"""
        self.each_time(label + '.Due', conds, setvar(var, 1))
        self.head.setdefault('onFrame', []).append({'var': var, 'value': 1, 'label': label})
        self.write(label, setvar(var, 2), *ops, RET)

    def first(self, label, *ops):
        """before what somebody says already (they have turned to you)"""
        i = self.at(label, lambda o: o['op'] == 'faceplayer', 'the greeting') + 1
        self.S[label][i:i] = list(ops)

    def step(self, x, y, label): self.mp['coord_events'].append({'x': x, 'y': y, 'elevation': 0, 'var': '0', 'script': label})
    def sign(self, x, y, label): self.mp['bg_events'].append({'elevation': 0, 'player_facing_dir': 'BG_EVENT_PLAYER_FACING_ANY', 'script': label, 'type': 'sign', 'x': x, 'y': y})

    def door(self, x, y, to, n, on, nth):
        if len(self.mp['warp_events']) != nth: raise SystemExit(f"{self.mp['name']}: door {nth} is not the next one")
        self.mp['warp_events'].append({'x': x, 'y': y, 'elevation': 0, 'dest_map': 'MAP_UNOVA_' + to, 'dest_warp_id': str(n), 'on': [on]})

    def person(self, who, gfx, x, y, way, label):
        self.mp['object_events'].append({'local_id': who, 'type': 'object', 'graphics_id': 'OBJ_EVENT_GFX_' + gfx, 'x': x, 'y': y, 'elevation': 3,
                                         'movement_type': 'MOVEMENT_TYPE_FACE_' + way, 'movement_range_x': 0, 'movement_range_y': 0, 'trainer_type': 'TRAINER_TYPE_NONE',
                                         'trainer_sight_or_berry_tree_id': '0', 'script': label, 'flag': '0'})

    def menu(self, *texts):
        """the answer is in VAR_RESULT: 1, 2..., and 0 for B"""
        for t in texts: self.strings['Un_Text_' + t] = self.lines['Un_Text_' + t]
        return [{'op': 'menupush', 'text': 'Un_Text_' + t, 'id': n + 1} for n, t in enumerate(texts)] + [{'op': 'menu', 'b': 0}]


# ---------- VICTINI: the boat, and hide and seek ----------
def castelia_south(P):
    l = 'Un_CasteliaSouthSailorTextScript'
    P.first(l, *when('ENGINE_UNOVA_INSECTBADGE', l + '.Boat'))
    P.write(l + '.Boat', *when('gone VICTINI', l + '.Quiet'), msg('CasteliaBoatAskText'), go(l + '.Ask'))
    P.write(l + '.Quiet', msg('CasteliaBoatQuietText'), go(l + '.Ask'))
    P.write(l + '.Ask', ASK, answer(0, l + '.NotNow'), msg('CasteliaBoatYesText'), warp('LIBERTY_GARDEN', 4, 14))
    P.write(l + '.NotNow', msg('CasteliaBoatNoText'), RET)


def garden(P):
    P.write('Un_LibertySailorScript', {'op': 'faceplayer'}, msg('LibertySailorText'), ASK, answer(0, 'Un_LibertySailorScript.Stay'), msg('LibertySailorYesText'), warp('CASTELIA_CITY_SOUTH', 51, 16))
    P.write('Un_LibertySailorScript.Stay', msg('LibertySailorNoText'), RET)
    P.write('Un_LibertySign', msg('LibertySignText'), RET)


def lighthouse(P):
    P.write('Un_LibertyWall', msg('LibertyWallText'), RET)


def cellar(P):
    V, tried = shown('VICTINI'), 'EVENT_TEMPORARY_UNTIL_MAP_RELOAD_%d'
    P.only('Un_LibertyGiggle', ['!' + V, '!gone VICTINI'], setvar('VAR_SCENE_UnovaLibertyCellar', 1), msg('LibertyGiggleText'))
    # the third different place is the right one, whichever it is; out of the room, and it hides anew
    for n, spot in enumerate(('ToyBox', 'Bed', 'Plant'), 1):
        l = 'Un_Liberty' + spot
        P.write(l, *when(V, l + '.Quiet'), *when('gone VICTINI', l + '.Quiet'), setflag(tried % n),
                *[op for k in (1, 2, 3) if k != n for op in when('!' + tried % k, l + '.Look')], go('Un_LibertyFound'))
        P.write(l + '.Look', msg(f'Liberty{spot}Text'), RET)
        P.write(l + '.Quiet', msg(f'Liberty{spot}QuietText'), RET)
    P.write('Un_LibertyFound', setflag(V), msg('LibertyFoundText'), fight('VICTINI'), RET)


# ---------- COBALION: it looks at your team first (`refuse` in its row) ----------
def mistralton(P):
    P.setup(block(4, 0, 5, 5, 3083, 17))
    P.door(5, 1, 'GUIDANCE_CHAMBER', 0, 17, 3)


def guidance(P):
    l = 'Un_GuidanceOldManScript'
    P.write(l, {'op': 'faceplayer'}, *when('met COBALION', l + '.Met'), msg('GuidanceOldManText'), RET)
    P.write(l + '.Met', msg('GuidanceOldManMetText'), RET)
    P.each_time('Un_GuidanceLedge', ['gone COBALION'], block(6, 2, 5, 5, 5, 5))   # the square it stood on, open to walk


# ---------- TERRAKION: through the wall ----------
def victory_road(P):
    T, l, opened = shown('TERRAKION'), 'Un_TrialWall', block(8, 14, 3083, 88, 1, 1)
    P.person('VICTORYROADCAVE3F_HIKER', 'FISHER', 11, 15, 'LEFT', 'Un_TrialHikerScript')
    P.write('Un_TrialHikerScript', {'op': 'faceplayer'}, *when(T, 'Un_TrialHikerScript.Open'), msg('TrialHikerText'), RET)
    P.write('Un_TrialHikerScript.Open', msg('TrialHikerOpenText'), RET)
    for x in (8, 9): P.sign(x, 14, l)
    P.write(l, *when(T, l + '.Open'), *when('gone TERRAKION', l + '.Still'), *when('met COBALION', l + '.Gives'), msg('TrialWallText'), RET)
    P.write(l + '.Open', msg('TrialWallOpenText'), RET)
    P.write(l + '.Still', msg('TrialWallStillText'), RET)
    P.write(l + '.Gives', setflag(T), quake(20), msg('TrialWallThud1Text'), quake(30), msg('TrialWallThud2Text'), quake(45), dict(opened), msg('TrialWallGivesText'), RET)
    P.each_time('Un_TrialDoor', [T], dict(opened))
    P.door(9, 14, 'TRIAL_CHAMBER', 0, 88, 4)


# ---------- VIRIZION: stand still ----------
def pinwheel(P):
    P.person('PINWHEELFOREST_DEER_WOMAN', 'WOMAN_2', 17, 6, 'UP', 'Un_RuminationWomanScript')
    P.write('Un_RuminationWomanScript', {'op': 'faceplayer'}, *when('met COBALION', 'Un_RuminationWomanScript.Open'), msg('RuminationWomanText'), RET)
    P.write('Un_RuminationWomanScript.Open', msg('RuminationWomanOpenText'), RET)
    P.each_time('Un_RuminationGap', ['met COBALION'], block(14, 4, 3174, 3212, 3084, 141), block(16, 4, 3214, 3175, 141, 3084))
    P.door(15, 5, 'RUMINATION_FIELD', 0, 141, 3)
    P.door(16, 5, 'RUMINATION_FIELD', 1, 141, 4)


def rumination(P):
    V, var = shown('VIRIZION'), 'VAR_SCENE_UnovaRuminationField'
    for n in (1, 2): P.only(f'Un_RuminationGlimpse{n}', ['!' + V, '!gone VIRIZION'], setvar(var, n), msg(f'RuminationGlimpse{n}Text'))
    P.only('Un_RuminationStill', ['!' + V, '!gone VIRIZION'], msg('RuminationAskText'), ASK, answer(0, 'Un_RuminationStill.No'), go('Un_RuminationStill.Yes'))
    P.write('Un_RuminationStill.Yes', msg('RuminationStill1Text'), wait(60), msg('RuminationStill2Text'), wait(60), setflag(V), msg('RuminationComesText'), fight('VIRIZION'), RET)


# ---------- KELDEO: a duel, with three to watch it ----------
def floccesy(P):
    for y in (0, 2, 4): P.setup(block(24, y, 2, 2, 2, 2))
    for x, to in ((24, 8), (25, 9)):
        l = f'Un_ToPledgeGrove{"W" if x == 24 else "E"}'
        P.step(x, 0, l)
        P.write(l, warp('PLEDGE_GROVE', to, 18))


def alder(P):
    l = 'Un_AldersHouseAlderScript.AlreadyBeaten'
    i = P.at(l, lambda o: o['op'] in DONE, 'the end')
    P.S[l][i:i] = [run('Un_AlderKeldeo')]
    P.only('Un_AlderKeldeo', ['!gone KELDEO'], msg('AlderKeldeoText'))


def grove(P):
    K, THREE = shown('KELDEO'), ('COBALION', 'TERRAKION', 'VIRIZION')
    P.setup(setflag(WATCHERS))   # nobody stands at the trees when you come in
    P.write('Un_PledgeRock', *when('gone KELDEO', 'Un_PledgeRock.Done'), msg('PledgeRockText'), *[op for m in THREE for op in when('!met ' + m, 'Un_PledgeRock.Away')],
            *when(K, 'Un_PledgeRock.Done2'), msg('PledgeRockNearText'), RET)
    P.write('Un_PledgeRock.Away', msg('PledgeRockAwayText'), RET)
    P.write('Un_PledgeRock.Done', msg('PledgeRockDoneText'), RET)
    P.write('Un_PledgeRock.Done2', RET)
    P.only('Un_PledgeDuel', ['!' + K, '!gone KELDEO'] + ['met ' + m for m in THREE], setflag(K), {'op': 'clearflag', 'flag': WATCHERS},
           *[{'op': 'showobj', 'who': 'PLEDGE_' + m} for m in THREE], wait(30), msg('PledgeDuelText'), fight('KELDEO'))
    P.write('Un_PledgeWatcher', msg('PledgeWatcherText'), RET)
    P.write('Un_PledgeLeaveW', warp('FLOCCESY_TOWN', 24, 1))
    P.write('Un_PledgeLeaveE', warp('FLOCCESY_TOWN', 25, 1))


# ---------- TORNADUS and THUNDURUS: one storm, then the roads (ow_features.js) ----------
def one_of_them(P, label, both_gone, else_):
    """`else_` unless both of the brothers are gone"""
    P.write(label, *when('!gone TORNADUS', else_), *when('!gone THUNDURUS', else_), *both_gone)


def route7(P):
    P.only('Un_StormOverRoute7', [SKYLA, '!' + STORM], go('Un_StormOverRoute7.Who'))
    one_of_them(P, 'Un_StormOverRoute7.Who', [RET], 'Un_StormOverRoute7.Breaks')
    P.write('Un_StormOverRoute7.Breaks', sky('RAIN_THUNDERSTORM'), RET)
    P.setup(run('Un_StormOverRoute7'))
    l = 'Un_StormFirstSight'
    for x in range(14, 20): P.step(x, 24, l)
    P.only(l, [SKYLA, '!' + STORM], go(l + '.Who'))
    one_of_them(P, l + '.Who', [RET], l + '.Seen')
    P.write(l + '.Seen', setflag(STORM), quake(30), *when('gone TORNADUS', l + '.One'), *when('gone THUNDURUS', l + '.One'), msg('StormTwoText'), sky('SUNNY'), msg('StormTwoGoText'), RET)
    P.write(l + '.One', msg('StormOneText'), sky('SUNNY'), msg('StormOneGoText'), RET)


def route7house(P):
    l = 'Un_StormWomanScript'
    P.person('R7HOUSE_WOMAN', 'WOMAN_2', 1, 2, 'UP', l)
    P.write(l, {'op': 'faceplayer'}, go(l + '.Who'))
    one_of_them(P, l + '.Who', [msg('StormWomanQuietText'), RET], l + '.Weather')
    P.write(l + '.Weather', *when(STORM, l + '.After'), *when(SKYLA, l + '.Storm'), msg('StormWomanBeforeText'), RET)
    P.write(l + '.Storm', msg('StormWomanStormText'), RET)
    P.write(l + '.After', msg('StormWomanAfterText'), RET)


# ---------- LANDORUS: whom the brothers obey ----------
def route14(P):
    # (the gap in the trees: the shrine's own white path runs out of it, and a sign stands beside it)
    P.setup(block(0, 22, 1, 1, 1, 1), block(2, 22, 1, 1, 1, 1), block(4, 24, 3185, 2, 2, 2))
    P.sign(4, 24, 'Un_AbundantShrineSign')
    P.write('Un_AbundantShrineSign', msg('AbundantShrineSignText'), RET)
    for y, to, l in ((22, 10, 'Un_ToAbundantShrineN'), (23, 11, 'Un_ToAbundantShrineS')):
        P.step(0, y, l)
        P.write(l, warp('ABUNDANT_SHRINE', 18, to))


def shrine(P):
    L, l = shown('LANDORUS'), 'Un_AbundantShrineTouch'
    dark = [block(x, y, *([229, 230, 233, 234] if x in (4, 12) else [231, 232, 235, 236])) for y in (8, 12) for x in (4, 6, 12, 14)]
    P.write(l, *when(L, l + '.Full'), *when('gone LANDORUS', l + '.Full'), *when('!met TORNADUS', l + '.Dry'), *when('!met THUNDURUS', l + '.Dry'),
            setflag(L), msg('AbundantShrineClapText'), sky('RAIN_THUNDERSTORM'), quake(40), msg('AbundantShrineStopText'), sky('SUNNY'), *[dict(o) for o in dark], wait(30),
            msg('AbundantShrineComesText'), fight('LANDORUS'), RET)
    P.write(l + '.Dry', msg('AbundantShrineText'), *when('met TORNADUS', l + '.Wet'), *when('met THUNDURUS', l + '.Wet'), RET)
    P.write(l + '.Wet', msg('AbundantShrineOneText'), RET)
    P.write(l + '.Full', msg('AbundantShrineFullText'), RET)
    P.each_time('Un_AbundantPlots', [L], *dark)
    P.write('Un_AbundantGirlScript', {'op': 'faceplayer'}, *when('met LANDORUS', 'Un_AbundantGirlScript.Three'), msg('AbundantGirlText'), RET)
    P.write('Un_AbundantGirlScript.Three', msg('AbundantGirlMetText'), RET)
    P.write('Un_AbundantLeaveN', warp('ROUTE_14', 1, 22))
    P.write('Un_AbundantLeaveS', warp('ROUTE_14', 1, 23))


# ---------- RESHIRAM and ZEKROM: two stones, one question ----------
def museum(P):
    l = 'Un_NacreneMuseumLenoraScript'
    i = P.at(l, lambda o: o['op'] == 'faceplayer', 'the greeting') + 1
    P.write(l + '.HerWork', *P.S[l][i:])
    P.S[l][i:] = [*when('!' + STONES, 'Un_LenoraStones'), go(l + '.HerWork')]
    P.write('Un_LenoraStones', *when('!' + LEAGUE, l + '.HerWork'), *when('!gone RESHIRAM', 'Un_LenoraStones.Give'), *when('!gone ZEKROM', 'Un_LenoraStones.Give'), go(l + '.HerWork'))
    P.write('Un_LenoraStones.Give', setflag(STONES), msg('LenoraStonesText'), RET)


def roof(P):
    R, Z, l = shown('RESHIRAM'), shown('ZEKROM'), 'Un_RoofStones'
    for x in (8, 9): P.step(x, 14, l)   # (the source's own scene is first on these two squares, and is over for good once it has played)
    P.only(l, [STONES], *when('gone RESHIRAM', l + '.AfterReshiram'), *when('gone ZEKROM', l + '.AfterZekrom'), *when(R, l + '.No'), *when(Z, l + '.No'),
           msg('RoofStonesAskText'), *P.menu('RoofStonesSoText', 'RoofStonesShouldText'), answer(1, l + '.Reshiram'), answer(2, l + '.Zekrom'))
    P.write(l + '.AfterReshiram', *when('gone ZEKROM', l + '.No'), *when(Z, l + '.No'), setflag(Z), msg('RoofOtherText'), go(l + '.ZekromComes'))
    P.write(l + '.AfterZekrom', *when(R, l + '.No'), setflag(R), msg('RoofOtherText'), go(l + '.ReshiramComes'))
    P.write(l + '.Reshiram', setflag(R), go(l + '.ReshiramComes'))
    P.write(l + '.Zekrom', setflag(Z), go(l + '.ZekromComes'))
    P.write(l + '.ReshiramComes', wait(20), msg('RoofReshiramText'), RET)
    P.write(l + '.ZekromComes', sky('RAIN_THUNDERSTORM'), quake(30), msg('RoofZekromText'), RET)
    P.each_time('Un_RoofStorm', [Z, '!gone ZEKROM'], sky('RAIN_THUNDERSTORM'))


# ---------- KYUREM: the snow ----------
def chasm(P):
    K = shown('KYUREM')
    P.each_time('Un_ChasmCold', [K, '!gone KYUREM'], sky('SNOW'))
    P.starts_itself('Un_ChasmSnow', 'VAR_SCENE_UnovaGiantChasmB1F', [LEAGUE, '!' + K, '!gone KYUREM'], setflag(K), quake(30), sky('SNOW'), wait(40), msg('ChasmSnowText'))


def chasm_rooms(P):
    P.each_time('Un_ChasmCold', [shown('KYUREM'), '!gone KYUREM'], sky('SNOW'))


def lacunosa(P):
    l = 'Un_LacunosaTownTeacherTextScript'
    P.first(l, *when(LEAGUE, l + '.Cold'))
    P.write(l + '.Cold', *when('gone KYUREM', l + '.Warm'), msg('LacunosaColdText'), RET)
    P.write(l + '.Warm', *[dict(o) for o in P.S[l] if o['op'] in ('msg', *DONE)])


# ---------- MELOETTA: a song with three bars missing ----------
SONG = 'EVENT_UNOVA_SONG_'


def cafe(P):
    l = 'Un_NacreneCafeMusicianScript'
    i = P.at(l, lambda o: o['op'] in DONE, 'the end')
    P.S[l][i] = go(l + '.Ask')   # after his own words, the first time
    P.write(l + '.Ask', setflag(SONG + 'ASKED'), msg('SongAskText'), RET)
    P.first(l, *when(SONG + 'WHOLE', l + '.Whole'), *when(SONG + 'ASKED', l + '.Bars'))
    P.write(l + '.Bars', *[op for n in (1, 2, 3) for op in when(f'!{SONG}{n}', l + '.Missing')], setflag(SONG + 'WHOLE'), *when('gone MELOETTA', l + '.Yours'),
            msg('SongWholeText'), msg('SongGoText'), RET)
    P.write(l + '.Yours', msg('SongYoursText'), RET)
    P.write(l + '.Missing', msg('SongMissingText'), *[op for n in (1, 2, 3) for op in when(f'!{SONG}{n}', f'{l}.Missing{n}', 'call')], RET)
    for n in (1, 2, 3): P.write(f'{l}.Missing{n}', msg(f'SongMissing{n}Text'), RET)
    P.write(l + '.Whole', *when('gone MELOETTA', l + '.Sang'), msg('SongGoText'), RET)
    P.write(l + '.Sang', msg('SongDoneText'), RET)


def hums(label, n):
    def lay(P):
        P.first(label, *when(SONG + 'ASKED', label + '.Hum'))
        P.write(label + '.Hum', *when(f'{SONG}{n}', label + '.Said'), setflag(f'{SONG}{n}'), msg(f'SongHum{n}Text'), RET)
        P.write(label + '.Said', *[dict(o) for o in P.S[label] if o['op'] in ('msg', *DONE)])
    return lay


def runway(P):
    M = shown('MELOETTA')
    # (CHEREN stands on her square until the stairs behind the stage are open)
    P.starts_itself('Un_RunwaySong', 'VAR_SCENE_UnovaRunwaySong', [SONG + 'WHOLE', 'EVENT_UNOVA_OPENED_NIMBASA_RUNWAY', '!' + M, '!gone MELOETTA'], setflag(M), wait(30), msg('RunwaySongText'))


# ---------- GENESECT: it lowers its gun ----------
def genesect(P):
    l = 'Un_TwistMountainGenesectMeet'
    P.write(l, msg('GenesectAimsText'), *P.menu('GenesectWaitText', 'GenesectCloserText'), answer(2, l + '.Closer'), msg('GenesectWaitedText'), go(l + '.Hunter'))
    P.write(l + '.Closer', msg('GenesectSteppedText'), go(l + '.Hunter'))
    P.write(l + '.Hunter', msg('GenesectHunterText'), fight('GENESECT'), RET)


# the source's maps by its name for them, our eight rooms by ours
MAPS = {'CasteliaCitySouth': castelia_south, 'UnovaLibertyGarden': garden, 'UnovaLibertyLighthouse': lighthouse, 'UnovaLibertyCellar': cellar,
        'MistraltonCave3F': mistralton, 'UnovaGuidanceChamber': guidance, 'VictoryRoadCave3F': victory_road, 'PinwheelForest': pinwheel,
        'UnovaRuminationField': rumination, 'FloccesyTown': floccesy, 'AldersHouse': alder, 'UnovaPledgeGrove': grove, 'Rt7': route7, 'Rt7House': route7house,
        'Rt14': route14, 'UnovaAbundantShrine': shrine, 'NacreneMuseum': museum, 'DragonspiralTowerRoof': roof, 'GiantChasmB1F': chasm,
        'GiantChasmRooms': chasm_rooms, 'LacunosaTown': lacunosa, 'NacreneCafe': cafe, 'StriatonCity': hums('Un_StriatonCityLassScript', 1),
        'CasteliaCityNorth': hums('Un_CasteliaNorthLass2TextScript', 2), 'NimbasaCity': hums('Un_NimbasaCityLassTextScript', 3),
        'NimbasaParkRunway': runway, 'TwistMountainGenesectRoom': genesect}
