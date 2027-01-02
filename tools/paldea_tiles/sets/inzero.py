import paldea_inside as inside
import paldea_zero as zero


def make(general):
    s = inside.room('Zero', inside.STEEL, 'slabs', 'steel', {'zero': zero.ROOM})
    R = inside.R
    s.put('instruments', zero.machine(), R, 2)
    s.put('pipe along the wall', zero.pipe(), R, 2)
    s.put('crystals', zero.cluster(2), R, 0, over=1)
    s.put('small crystals', zero.cluster(1), R, 0)
    s.put('plate of light', zero.panel(), R, 0, solid=[[0, 0], [0, 0]])
    s.put('round lift', zero.pad(), R, 0, solid=[[0] * 3] * 3)
    s.put('time machine', zero.heart(), R, 0, over=4)
    inside.put_all(s, ['bookcase', 'bookcase with things', 'console', 'desk with papers', 'chair', 'bed', 'standing lamp', 'dead screen'])
    inside.more(s, ['door', 'computer'])
    return inside.end(s), 'the white rooms of AREA ZERO: steel, instruments, plates of light, crystal that comes through the floor'
