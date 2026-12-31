"""GalarPitchMotostoke: the field and the stands of the stadium of MOTOSTOKE; drawn in galar_stadium.py."""
from galar_stadium import build
from mission_grass import FIRE, brazier


def make(general):
    del general
    s, note = build('Pitch', 'Motostoke', {'fire': FIRE})
    s.put('brazier', brazier(s), ['track'], over=1, shadow=False)
    return s, note + " MOTOSTOKE only: 'brazier' 1x2 on the track."
