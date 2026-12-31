"""GalarStadiumStow: lobby and changing room of the stadium of STOW-ON-SIDE; drawn in galar_stadium.py."""
from galar_stadium import build


def make(general):
    del general
    return build('Stadium', 'Stow')
