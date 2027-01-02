"""Easy songs in C for the songs page. All are in the public domain in the US. A note is a letter, an octave mark (' is the C above middle C and up, , is below middle C) and its beats."""
import re

# name, year and writer, beats in a bar, music
RAW = [
    ('Happy Birthday', 3, 'G.5 G.5 | A G C\' | B2 G.5 G.5 | A G D\' | C\'2 G.5 G.5 | G\' E\' C\' | B A F\'.5 F\'.5 | E\' C\' D\' | C\'2'),
    ('Ode to Joy', 4, 'E E F G | G F E D | C C D E | E1.5 D.5 D2 | E E F G | G F E D | C C D E | D1.5 C.5 C2'),
    ('Twinkle, Twinkle, Little Star', 4, 'C C G G | A A G2 | F F E E | D D C2 | G G F F | E E D2 | G G F F | E E D2 | C C G G | A A G2 | F F E E | D D C2'),
    ('Mary Had a Little Lamb', 4, 'E D C D | E E E2 | D D D2 | E G G2 | E D C D | E E E E | D D E D | C4'),
    ('Jingle Bells', 4, 'E E E2 | E E E2 | E G C1.5 D.5 | E4 | F F F1.5 F.5 | F E E E.5 E.5 | E D D E | D2 G2 | E E E2 | E E E2 | E G C1.5 D.5 | E4 | F F F1.5 F.5 | F E E E.5 E.5 | G G F D | C4'),
]


def read(s):
    """[[ [white key counted from C0, beats], ... ], ...] with middle C as 28"""
    out = []
    for bar in s.split('|'):
        out.append([[28 + 'CDEFGAB'.index(l) + (7 if o else 0), float(b or 1)] for l, o, b in re.findall(r"([A-G])('?)([\d.]*)", bar)])
    return [[[n, int(b) if b == int(b) else b] for n, b in bar] for bar in out]


SONGS = [{'name': n, 'beats': t, 'bars': read(m)} for n, t, m in RAW]
for s in SONGS:  # every bar is full, except a pickup and the last bar, which make one bar together
    sums = [sum(b for _, b in bar) for bar in s['bars']]
    assert all(x == s['beats'] for x in sums[1:-1]) and (sums[0] == sums[-1] == s['beats'] or sums[0] + sums[-1] == s['beats']), (s['name'], sums)
