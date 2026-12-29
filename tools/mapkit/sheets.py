"""The sheet tables: which tiles a letter of the plan is drawn with, for one primary tileset and one secondary.

Tables are JSON files in sheets/. Each names its tileset ("set") and its game, and holds "letters" and "things".
A table of a secondary tileset adds letters to the primary's, or takes their place. README.md explains every rule.
"""
import glob
import json
import os
from functools import lru_cache

import gamedata

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sheets')

# When a secondary tileset takes a letter, the primary's own tiles for it stay to be had under a digit.
ASIDE = {'s': '1', 'l': '2', 'd': '3', 'r': '4', '#': '5', '=': '6', 'h': '7', 'C': '8', '.': '9', 'o': '0'}


@lru_cache(None)
def tables():
    """{(game, tileset): table}, every file of sheets/ merged. A file holds one table or a list of them. The secondary_*.json
    files are read first, so that a table written by hand has the last word on a letter."""
    out, found = {}, []
    for path in sorted(glob.glob(os.path.join(HERE, '*.json')), key=lambda p: (not os.path.basename(p).startswith('secondary_'), p)):
        with open(path, encoding='utf8') as f:
            t = json.load(f)
        found += t if isinstance(t, list) else [t]
    for t, game in ((t, game) for t in found for game in _listed(t.get('game', 'emerald'))):
        have = out.setdefault((game, t['set']), {'letters': {}, 'things': {}, 'colours': {}, 'same': [], 'with': {}})
        for part in ('letters', 'things', 'colours', 'with'):
            for k, v in t.get(part, {}).items():
                have[part][k] = v
        have['same'] += t.get('same', [])
        have['walls'] = t.get('walls', have.get('walls', False))
        have['border'] = t.get('border', have.get('border'))
    return out


def _listed(v):
    return v if isinstance(v, list) else [v]


def _numbers(rule):
    """every tile number that a rule names, but not its crowns (those belong to the ground they stand over)"""
    out = []

    def walk(v, key=None):
        if key in ('crown', 'solid', 'level', 'on', 'strict'):
            return
        if isinstance(v, bool):
            return
        if isinstance(v, int):
            out.append(v)
        elif isinstance(v, dict):
            for k, x in v.items():
                walk(x, k)
        elif isinstance(v, (list, tuple)):
            for x in v:
                walk(x)
    walk(rule)
    return out


def _side_by_side(rule, other):
    """(tile, tile) for every place that two rules of the same build both fill"""
    if isinstance(rule, int) and isinstance(other, int):
        yield rule, other
    elif isinstance(rule, list) and isinstance(other, list):
        for a, b in zip(rule, other):
            yield from _side_by_side(a, b)
    elif isinstance(rule, dict) and isinstance(other, dict):
        for k in rule:             # in the rule's own order: the first pair counts, and a set's order changes from run to run
            if k in other and k not in ('also', 'level'):
                yield from _side_by_side(rule[k], other[k])


class Sheet:
    def __init__(self, game, secondary, colour=None):
        self.game, self.secondary, self.split = game, secondary, gamedata.PRIMARY_TILES[game]
        first = tables().get((game, 'gTileset_General'), {'letters': {}, 'things': {}, 'same': [], 'colours': {}})
        second = tables().get((game, secondary), {'letters': {}, 'things': {}, 'same': [], 'colours': {}})
        self.letters, self.things = dict(first['letters']), dict(first['things'])
        taken = {}
        for c, rule in second['letters'].items():
            if 'more' not in rule and c in self.letters and c in ASIDE:
                taken[c] = ASIDE[c]
                self.letters[ASIDE[c]] = self.letters[c]
            # A secondary's rule with "more" is added to the primary's rule and does not take its place.
            if 'more' in rule:
                rest = {k: {**self.letters[c][k], **v} if isinstance(v, dict) and k in self.letters[c] else v for k, v in rule.items() if k != 'more'}
                rule = {**self.letters[c], **rest, 'also': self.letters[c].get('also', []) + rule['more']}
            self.letters[c] = rule
        for c, digit in taken.items():     # the two grounds run into each other without an edge
            for a, b in ((c, digit), (digit, c)):
                self.letters[a] = {**self.letters[a], 'joins': self.letters[a].get('joins', '') + b}
        self.things.update(second['things'])
        self.border = second.get('border') or first.get('border')
        self.walls = second.get('walls', False)       # a cave: its rock goes on above every floor
        self.known = bool(first['letters'])
        if colour and colour not in second['colours']:
            raise ValueError('%s has no colour "%s"; it has: %s' % (secondary, colour, ', '.join(second['colours']) or 'none'))
        # the same letters in another colour: each takes another letter's rule, or a few numbers of its own
        plain = dict(self.letters)
        for c, other in (second['colours'][colour] if colour else {}).items():
            self.letters[c] = plain[other] if isinstance(other, str) else {**plain.get(c, {}), 'also': [], **other}
        self.plain = {}                # {tile of the colour: the tile the plain sheet has in its place}
        for c in second['colours'][colour] if colour else ():
            if c in plain:
                for i, j in _side_by_side(self.letters[c], plain[c]):
                    self.plain.setdefault(i, j)
        for c, rule in list(self.letters.items()):
            if 'like' in rule:
                self.letters[c] = {**{k: v for k, v in self.letters[rule['like']].items() if k not in ('solid', 'level')}, **rule}
        self.rocks = ''.join(c for c, rule in self.letters.items() if 'rock' in rule)
        for c, rule in list(self.letters.items()):
            wide = {k: ''.join(self._wider(x, taken) for x in rule[k]) for k in ('joins',) if k in rule}
            widen = lambda groups: {''.join(self._wider(x, taken) for x in group): v for group, v in groups.items()}
            if 'against' in rule:
                wide['against'] = widen(rule['against'])
            if 'against' in rule.get('rock', {}):
                wide['rock'] = {**rule['rock'], 'against': widen(rule['rock']['against'])}
            if wide:
                self.letters[c] = {**rule, **wide}
        self._reading = self._read_table()
        self.pictures = gamedata.doubles('gTileset_General', game)
        for c, ids in second.get('with', {}).items():      # grounds of the town's own that run into one another without an edge
            if c in self.letters and c not in self.rocks:
                more = ''.join(sorted({self._reading.get(i, c) for i in ids} - {c}))
                self.letters[c] = {**self.letters[c], 'joins': self.letters[c].get('joins', '') + more}
        self.twin = {}
        for group in first['same'] + second['same']:
            for a in group:
                self.twin.setdefault(a, set()).update(group)

    def _wider(self, letter, taken):
        """a letter named by a rule stands for its digit too, and C for every kind of rock"""
        return (self.rocks if letter == 'C' and self.rocks else letter) + taken.get(letter, '')

    def _read_table(self):
        who = {}
        for c, rule in sorted(self.letters.items(), key=lambda p: p[0].isdigit()):   # a secondary's own letters speak first
            if 'like' not in rule:
                for i in _numbers(rule):
                    who.setdefault(i, c)
        crowns = {}
        for c, rule in self.letters.items():
            for spec in (rule.get('trees'), rule.get('narrow')):
                if spec:
                    for ground, ids in spec['crown'].items():
                        for i in ids:
                            crowns.setdefault(i, '.' if ground == 'shore' else ground)
        return {**who, **crowns}

    def read(self, tile, solid=False):
        """the letter a real map's tile stands for, or ? for a building, a sign or anything without a letter"""
        c = self._reading.get(tile, '?')
        if c == 'C' and not solid and 'm' in self.letters and tile == self.letters['C'].get('rock', {}).get('flat'):
            return 'm'
        return c

    @lru_cache(None)
    def tiles_of(self, letter):
        """the tiles a letter is drawn with, those that are read back as the same letter"""
        return tuple(dict.fromkeys(i for i in _numbers(self.letters.get(letter, {})) if self._reading.get(i) == letter))

    def same(self, a, b):
        """the same tile, or one of a few that only vary the look"""
        return a == b or b in self.twin.get(a, ())
