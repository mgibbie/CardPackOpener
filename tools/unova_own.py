# unova_own.py - what UNOVA says and does our way, laid over its converted scripts by tools/import_unova_scripts.py.
#
# The source's story is about a child who leaves home. Ours comes by ship from KANTO as a visiting CHAMPION, with a whole team.
#   tools/unova_lines.json   the lines that do not fit that visitor, in our own words: text label -> its pages
#   lay_over(...)            the scenes: the captain who takes you home, the host, the present, and the mends of the story
#   unova_own_legends.py     how the thirteen legendaries are met, in the source's maps and in our eight rooms
# The lines and the ops are ours. The labels and flags are the source's (its own flag names, with UNOVA put in).
import json
import os

import unova_own_legends as LEGENDS

with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'unova_lines.json'), encoding='utf-8') as f:
    LINES = {k: '\n\n'.join(v) for k, v in json.load(f).items()}

LEAGUE = 'EVENT_UNOVA_BEAT_POKEMON_LEAGUE'
CHOSEN = 'EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM'   # the starter is yours and MARLON's wife has said where to go
STARTERS = ('SNIVY', 'TEPIG', 'OSHAWOTT')
# scene vars of ours that are no map's
SCENES = {'VAR_SCENE_UnovaAshore'} | LEGENDS.SCENES
# labels no person, sign or scene names: the engine calls them. The captain is a sailings.js row, not one of the map's people
CALLED = {'HumilauCity': ['Un_HumilauCaptainScript'], **LEGENDS.CALLED}
# scene tiles we add to the source's
TILES = {'PlayersHouse1F': 2}
# people who hand a thing over, then walk away for good: closed in between, they are still there, but give no second one
ONCE = {'AccumulaTown': ['Un_AccumulaTownRyokuScript'], 'VirbankComplexOutside': ['Un_VirbankComplexOutsideCherenScript']}
# words the source misspells. The word that is wrong and the one meant, by the text's label; no line of the source is written here
WORDS = {'DragonspiralTower1FDraydenText': ('PLAMSA', 'PLASMA'), 'BiancaPhoneP2LabText': ('om', 'on'), 'CasteliaCherenIntroText': ('TRANSCIEVER', 'TRANSCEIVER'),
         'CasteliaCherenNimbasaText': ('knowledgable', 'knowledgeable'), 'RoxieTMVenoshockText': ('aready', 'already'), 'PwtDriftveilGateOfficerText': ('TOUNAMENT', 'TOURNAMENT'),
         'NimbasaR4SignText': ('contruction', 'construction'), 'DriftveilPokecenterYoungsterText': ('EMPOREUM', 'EMPORIUM'), 'ChampionsRoomEntranceShadowsPlanText': ('artifical', 'artificial'),
         'CasteliaPlazaRestaurantBeautyGotTMText': ('irresistable', 'irresistible'), 'EliteFourElesaIntroText': ('renowed', 'renowned'), 'Rt19AspertiaGateYoungsterText': ('FLOCESSY', 'FLOCCESY'),
         'BikerR4BeatenText': ('comptible', 'compatible'), 'HarlequinR7NorthBeatenText': ('clowining', 'clowning')}
# what a visitor from KANTO may have in the BAG already: here it counts once UNOVA has given its own. Item -> the flag of that
HANDED = {'ITEM_S_S_TICKET': 'EVENT_UNOVA_VIRBANK_COMPLEX_OUTSIDE_FERRY_TICKET', 'ITEM_PASS': 'EVENT_UNOVA_GIVEN_NIMBASA_PARK_OUTSIDE_PASS',
          'ITEM_LIFT_KEY': 'EVENT_UNOVA_GIVEN_VIRBANK_COMPLEX_OUTSIDE_LIFT_KEY', 'ITEM_MEMBERS_CARD': 'EVENT_UNOVA_GOT_MEMBERS_CARD'}

END = {'op': 'end'}


def msg(label): return {'op': 'msg', 'text': 'Un_Text_' + label}
def go(label): return {'op': 'goto', 'label': label}
def run(label): return {'op': 'call', 'label': label}
def setflag(f): return {'op': 'setflag', 'flag': f}
def setvar(v, n): return {'op': 'setvar', 'var': v, 'value': n}
def face(who, d): return {'op': 'face', 'who': who, 'dir': d}
def special(name, **k): return dict({'op': 'special', 'name': name}, **k)
def if_flag(f, state, label, kind='goto'): return {'op': 'branch', 'kind': kind, 'cond': {'flag': f, 'state': state}, 'label': label}
def if_var(v, how, n, label, kind='goto'): return {'op': 'branch', 'kind': kind, 'cond': {'var': v, 'cmp': how, 'value': n}, 'label': label}
def walk(who, *steps): return {'op': 'move', 'who': who, 'steps': [{'dir': d, 'mode': 'walk'} for d in steps]}
def badge(b): return f'ENGINE_UNOVA_{b}BADGE'


def hands(name, W, say):
    """how a place is changed: `at` finds the op that we change, `write` adds a script of ours with its lines"""
    S = W.scripts

    def at(label, test, what):
        """where in a script the op stands that we change"""
        found = [i for i, o in enumerate(S.get(label) or []) if test(o)]
        if len(found) != 1: say('own scenes: not as it was', f'{name}: {label}: {what} ({len(found)})')
        return found[0] if found else 0

    def write(label, *ops):
        if label in S: say('own scenes: a label of the source', label)
        S[label] = list(ops)
        for o in ops:
            if o['op'] == 'msg' and o['text'] not in W.strings: W.strings[o['text']] = LINES[o['text']]
    return at, write


def lay_over(name, mp, head, W, scene, say):
    """the scenes of map `name`, once they are written; `scene` = the map's scene variable, `say` reports what is not as it was"""
    todo = {'HumilauCity': humilau, 'MarlonsHouse': starter, 'PlayersHouse1F': host, 'ChampionsRoom': champion,
            'AspertiaCity': aspertia, 'MembersRoom': caitlin, 'NacreneMuseum': fossils, 'StrangeHouseRooms': ghost,
            'VirbankComplexOutside': complex_, 'VirbankComplexB1F': bronius, 'AspertiaGym': aspertia_gym, 'CasteliaBridgeGate': bridge, 'OpelucidCity': opelucid}.get(name)
    legend = LEGENDS.MAPS.get(name)
    if not todo and not legend: return
    S = W.scripts
    at, write = hands(name, W, say)

    def setup(*ops):
        """also done each time the map is entered"""
        l = f'Un_{name[5:] if name in LEGENDS.ROOMS else name}.__setup'
        if l not in S: S[l] = [dict(END)]
        head['onTransition'] = l
        S[l][-1:-1] = list(ops)
    if todo: todo(S, write, setup, at, mp, head, scene)
    if legend: legend(LEGENDS.Place(S, write, setup, at, mp, head, W.strings, LINES))


def lay_over_calls(W, say):
    """what is said over the phone, which is no map"""
    calls(W.scripts, *hands('Calls', W, say))


# ---------- the way in ----------
def humilau(S, write, setup, at, mp, head, scene):
    # the first step ashore: the captain says who expects you. Not for a save that has had its starter already
    # (named as a scene var: only those start at 0 in a save that has never written them, ow_story.js checkOnFrame)
    head.setdefault('onFrame', []).append({'var': 'VAR_SCENE_UnovaAshore', 'value': 0, 'label': 'Un_HumilauAshoreScript'})
    write('Un_HumilauAshoreScript', face('PLAYER', 'down'), msg('HumilauCaptainArrivalText'), setvar('VAR_SCENE_UnovaAshore', 1), END)
    write('Un_HumilauAshore.Been', setvar('VAR_SCENE_UnovaAshore', 1), END)
    # the captain, whenever you speak to them (ow_input.js runs this label for the ferry's own menu)
    write('Un_HumilauCaptainScript', if_flag(LEAGUE, True, 'Un_HumilauCaptainScript.Champion'), msg('HumilauCaptainText'), go('Un_HumilauCaptainScript.Ask'))
    write('Un_HumilauCaptainScript.Champion', msg('HumilauCaptainChampionText'), go('Un_HumilauCaptainScript.Ask'))
    write('Un_HumilauCaptainScript.Ask', {'op': 'prompt'}, if_var('VAR_RESULT', 'eq', 0, 'Un_HumilauCaptainScript.No'),
          msg('HumilauCaptainYesText'), special('UnovaSailHome'), END)
    write('Un_HumilauCaptainScript.No', msg('HumilauCaptainNoText'), END)
    # with no room anywhere for the present, the way to the POKeMON CENTER's PC must be open
    write('Un_HumilauNoRoom', special('UnovaRoomForMon'), if_var('VAR_RESULT', 'ne', 0, 'Un_HumilauNoRoom.Done'), {'op': 'hideobj', 'who': 'HUMILAUCITY_PC_BLOCKER'}, END)
    write('Un_HumilauNoRoom.Done', END)
    setup(if_flag(CHOSEN, True, 'Un_HumilauAshore.Been', 'call'), run('Un_HumilauNoRoom'))


def host(S, write, setup, at, mp, head, scene):
    # the source's child comes down the stairs. A visitor comes in at the door, and is met there too
    MOM = 'PLAYERSHOUSE1F_MOM1'
    for x, side, there, back in ((6, 'Left', ('down', 'left'), ('right', 'up')), (7, 'Right', ('down',), ('up',))):
        l = f'Un_MeetHostAtDoor{side}Script'
        mp['coord_events'].append({'x': x, 'y': 6, 'elevation': 0, 'var': scene, 'var_value': '0', 'script': l})
        write(l, {'op': 'wait', 'frames': 15}, face('PLAYER', 'up'), walk(MOM, *there), face(MOM, 'down'),
              setflag('EVENT_TEMPORARY_UNTIL_MAP_RELOAD_2'), run('Un_MeetMomScript'), walk(MOM, *back), face(MOM, 'left'), END)
    # the morning after the League, once
    write('Un_HostChampionDue', if_var('VAR_UNOVA_HOST_CHAMPION', 'ne', 0, 'Un_HostChampionDue.Done'), if_var(scene, 'ne', 1, 'Un_HostChampionDue.Done'),
          setvar('VAR_UNOVA_HOST_CHAMPION', 1), END)
    write('Un_HostChampionDue.Done', END)
    setup(if_flag(LEAGUE, True, 'Un_HostChampionDue', 'call'))
    head.setdefault('onFrame', []).append({'var': 'VAR_UNOVA_HOST_CHAMPION', 'value': 1, 'label': 'Un_HostChampionScript'})
    write('Un_HostChampionScript', {'op': 'wait', 'frames': 15}, msg('HostChampionText'), setvar('VAR_UNOVA_HOST_CHAMPION', 2), END)


# ---------- the present: a starter as strong as your team, once, in the BOX when the team is full ----------
def starter(S, write, setup, at, mp, head, scene):
    TOLD, had = 'Un_WifeDirectionsScript', [if_flag(f'EVENT_UNOVA_GOT_{m}', True, 'Un_WifeDirectionsScript') for m in STARTERS]
    for n, mon in enumerate(STARTERS):
        l = f'Un_{mon.capitalize()}PokeBallScript'
        ops, ball = S[l], f'MARLONS_HOUSE_POKE_BALL{n + 1}'
        gone = {'hideobj': None, 'setflag': None, 'givemon': None, 'buffer': None}
        for k in gone: gone[k] = ops.pop(at(l, lambda o, k=k: o['op'] == k, k))
        if gone['hideobj'].get('who') != ball or gone['setflag'].get('flag') != f'EVENT_UNOVA_GOT_{mon}': raise SystemExit(f'{l} is not as it was')
        gone['givemon']['level'] = 0   # (as strong as wild POKeMON are here for this team: ow_cutscenes.js giveMon)
        # room first; then the POKeMON, its flag and its ball in one breath, before a word is said: a game closed at any line
        # after that has given one, and a second ball gives none
        i = at(l, lambda o: o.get('label') == 'Un_DidntChooseStarterScript1', 'the refusal') + 1
        ops[i:i] = [special('UnovaRoomForMon'), if_var('VAR_RESULT', 'eq', 0, 'Un_StarterNoRoomScript'), gone['buffer'], gone['givemon'], gone['setflag'], gone['hideobj']]
        i = at(l, lambda o: o.get('text') == 'Un_Text_ReceivedStarterText1', 'the line') + 1
        ops[i:i] = [if_var('VAR_RESULT', 'eq', 1, 'Un_StarterToBoxScript', 'call')]
        i = at(l, lambda o: o.get('label') == 'Un_LookAtPokeBallScript', 'the look') + 1
        ops[i:i] = [dict(o) for o in had]
    write('Un_StarterNoRoomScript', msg('StarterBoxesFullText'), END)
    write('Un_StarterToBoxScript', msg('StarterToBoxText'), {'op': 'return'})
    # the story moves on before the last words, not after them
    ops = S[TOLD]
    first = at(TOLD, lambda o: o['op'] == 'give', 'the map') + 1
    moved = [o for o in ops if o['op'] in ('setflag', 'setvar')]
    if len(moved) != 3: raise SystemExit(TOLD + ' is not as it was')
    rest = [o for o in ops[first:] if o not in moved]
    S[TOLD] = ops[:first] + moved + rest
    # chosen, and closed before the directions: whoever you turn to next goes on from there
    i = at('Un_WifeScript', lambda o: o.get('label') == 'Un_WifeFindMarlonScript', 'the way') + 1
    S['Un_WifeScript'][i:i] = [dict(o) for o in had]
    # with no room for it anywhere nobody keeps you in the house
    S['Un_MarlonsHouseTryToLeaveScript'][0:0] = [dict(o) for o in had] + [special('UnovaRoomForMon'), if_var('VAR_RESULT', 'eq', 0, 'Un_StarterNoRoomScript')]


# ---------- mends of the story ----------
def champion(S, write, setup, at, mp, head, scene):
    # JUNIPER leads you to the HALL OF FAME. The first time they stand beside you, later in front of you: which way your first
    # step goes hangs on that. And a door by name: a step that ends beside it can then never lose the ending
    battles, DONE = [l for l in S if '.start_battle__' in l], 'Un_ChampionBeatenScript'
    tails = {json.dumps(S[l][1:]) for l in battles}
    if len(battles) != 3 or len(tails) != 1: raise SystemExit('the CHAMPION is not as they were')
    ops = json.loads(tails.pop())
    first = next(o for o in ops if o['op'] == 'move' and o['who'] == 'PLAYER')
    if ops[-2]['op'] != 'warpcheck' or first['steps'][0]['dir'] != 'up': raise SystemExit('the CHAMPION is not as they were')
    ops[-2:] = [{'op': 'warpxy', 'map': 'MAP_UNOVA_HALL_OF_FAME', 'x': 4, 'y': 13}]
    beside = json.loads(json.dumps(ops))
    next(o for o in beside if o['op'] == 'move' and o['who'] == 'PLAYER')['steps'][0]['dir'] = 'right'
    write(DONE, *ops)
    write(DONE + '.Beside', *beside)
    for l in battles: S[l][1:] = [if_var(scene, 'eq', 2, DONE), go(DONE + '.Beside')]
    # what is shown after the credits is shown once: next time it is JUNIPER who waits there (the source leaves it on for good)
    l = 'Un_ChampionsRoom_MapScripts.PostCreditsSceneScript'
    i = at(l, lambda o: o['op'] == 'warpxy', 'the way home')
    S[l][i:i] = [{'op': 'setvar', 'var': scene, 'value': 2}]


def aspertia(S, write, setup, at, mp, head, scene):
    # the child before CHEREN's gym goes when BRONIUS is beaten, and two later scenes bring them back: not before the badge
    write('Un_AspertiaGymOpen', if_flag('EVENT_UNOVA_BEAT_VIRBANK_COMPLEX_BRONIUS', False, 'Un_AspertiaGymOpen.Done'), if_flag('ENGINE_UNOVA_BASICBADGE', True, 'Un_AspertiaGymOpen.Done'),
          setflag('EVENT_UNOVA_ASPERTIA_CITY_BLOCKER'), {'op': 'hideobj', 'who': 'ASPERTIACITY_BLOCKER'}, END)
    write('Un_AspertiaGymOpen.Done', END)
    setup(run('Un_AspertiaGymOpen'))


def caitlin(S, write, setup, at, mp, head, scene):
    # the source asks nothing before it chooses between MARLON and CAITLIN, so CAITLIN never comes. CYNTHIA, met in the same
    # house after CAITLIN, has to be beaten first
    l = 'Un_MembersRoom_MapScripts.Sunday'
    S[l][at(l, lambda o: o['op'] == 'branch', 'the question')]['cond'] = {'flag': 'EVENT_UNOVA_BEAT_CYNTHIA', 'state': True}


def fossils(S, write, setup, at, mp, head, scene):
    # the fossil goes when its POKeMON comes, not two lines earlier: a game closed in between would have neither
    for which in ('Cover', 'Plume'):
        l = f'Un_NacreneMuseumLenoraScript.Choose{which}'
        ops = S[l]
        fossil = ops.pop(at(l, lambda o: o['op'] == 'takeitem', 'the fossil'))
        ops.insert(at(l, lambda o: o['op'] == 'givemon', 'the POKeMON'), fossil)


def ghost(S, write, setup, at, mp, head, scene):
    # the HM is what the house waited for: that it is yours, and that the ghost is gone again, is kept before the ghost speaks
    l = 'Un_StrangeHouseHMCut'
    ops = S[l]
    done = ops.pop(at(l, lambda o: o['op'] == 'setvar', 'the end'))
    ops.insert(at(l, lambda o: o['op'] == 'give', 'the HM') + 1, done)
    ops.insert(at(l, lambda o: o['op'] == 'showobj', 'the ghost') + 1, setflag('EVENT_UNOVA_STRANGE_HOUSE_GHOST'))


# ---------- every leader holds a way that stays shut without their badge (Plans/regions/UNOVA.md, `Choke points`) ----------
def complex_(S, write, setup, at, mp, head, scene):
    # the key to the lift is ROXIE's to open: CHEREN gives it to who has the TOXICBADGE. (Closed after the key, before CHEREN has
    # walked off: they still go, badge or no badge)
    l = 'Un_VirbankComplexOutsideCherenScript'
    i = at(l, lambda o: o['op'] == 'faceplayer', 'the greeting') + 1
    rest = S[l][i:]
    S[l][i:] = [if_flag(HANDED['ITEM_LIFT_KEY'], True, l + '.Key'), if_flag(badge('TOXIC'), False, l + '.BadgeFirst'), go(l + '.Key')]
    write(l + '.Key', *rest)
    write(l + '.BadgeFirst', msg('ComplexCherenBadgeFirstText'), END)


def bronius(S, write, setup, at, mp, head, scene):
    # SKYARROW BRIDGE is not BRONIUS's to open any more
    l = 'Un_VirbankComplexBroniusScript.DoorOpened'
    S[l].pop(at(l, lambda o: o.get('call') == 'BIANCA_VIRBANK', 'the call'))


def aspertia_gym(S, write, setup, at, mp, head, scene):
    # it is CHEREN's: BIANCA rings with the news right after the badge, and both are kept before a word is said
    l = 'Un_AspertiaGymCherenScript'
    won = S[l].pop(at(l, lambda o: o.get('flag') == badge('BASIC'), 'the badge'))
    i = at(l, lambda o: o == setflag('EVENT_UNOVA_BEAT_CHEREN'), 'the win') + 1
    S[l][i:i] = [won, special('UnovaCall', call='BIANCA_VIRBANK')]


def bridge(S, write, setup, at, mp, head, scene):
    # the badge is enough, whatever became of the call
    write('Un_CasteliaBridgeOpen', if_flag(badge('BASIC'), False, 'Un_CasteliaBridgeOpen.Done'), setvar(scene, 1), END)
    write('Un_CasteliaBridgeOpen.Done', END)
    setup(run('Un_CasteliaBridgeOpen'))


def calls(S, at, write):
    # between BRONIUS and the badge BIANCA sends you to CHEREN, not to the bridge
    l = 'Un_BiancaPhoneCalleeScript'
    i = at(l, lambda o: o.get('label') == l + '.nuvema', 'the bridge') + 1
    S[l][i:i] = [if_flag('EVENT_UNOVA_BEAT_VIRBANK_COMPLEX_BRONIUS', True, l + '.aspertia_gym')]
    write(l + '.aspertia_gym', msg('BiancaPhoneAspertiaGymText'), go(l + '.done'))


def opelucid(S, write, setup, at, mp, head, scene):
    # IRIS stands before DRAYDEN's gym until the tower is done, and never after it. The source puts IRIS there at the line of the welcome,
    # which FLY passes over: then the gym stood open too early, or the welcome came after the tower and shut it for good
    IRIS = 'EVENT_UNOVA_OPELUCID_CITY_IRIS'
    write('Un_OpelucidIris', if_flag('EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER', True, 'Un_OpelucidIris.Back'), {'op': 'clearflag', 'flag': IRIS}, END)
    write('Un_OpelucidIris.Back', setflag(IRIS), setvar(scene, 1), END)
    setup(run('Un_OpelucidIris'))
