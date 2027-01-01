#!/usr/bin/env python3
"""Writes NoteGold's home page, the practice and guide pages, sitemap.xml and robots.txt.
Run: pip install qrcode && python3 tools/build.py   (then commit what changed)
privacy.html, terms.html and the other apps' folders are written by hand and not touched."""
import io, json, re, pathlib, datetime
import qrcode, qrcode.image.svg
from looks import THEMES

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://notegold.app/'  # also in the CNAME file, which points GitHub Pages at the domain
# Apple counts installs per campaign only when pt (our provider number, from App Store Connect > Analytics > Campaigns) is there.
PT = ''
APP = 'https://apps.apple.com/app/apple-store/id6847222001?' + (f'pt={PT}&' if PT else '') + 'ct=website&mt=8'
APPH = APP.replace('&', '&amp;')
TODAY = datetime.date.today().isoformat()

js = (ROOT / 'practice.js').read_text()
CLEF = dict(re.findall(r"(treble|bass): '(M[^']+)'", js))
HEAD = re.search(r"const HEAD = '([^']+)'", js)[1]
INK, GOLD, MUTED = '#14141A', '#9A6B00', '#5A6472'
LET = 'CDEFGAB'
TREBLE, BASS = 30, 18  # white keys counted from C0: E4 and G2, the bottom lines


def note(x, y):
    return f'<path fill="{INK}" transform="translate({x - 16.9:.1f} {y})" d="{HEAD}"/>'


def chart(clef, notes, label):
    """One staff with each of these notes above its letter."""
    bottom, step = (TREBLE if clef == 'treble' else BASS), 52
    w = 84 + step * len(notes)
    ys = [150 - 10 * (n - bottom) for n in notes]
    top, low = min(min(ys) - 24, 22), max(max(ys) + 24, 190)
    s = [f'<path stroke="{INK}" stroke-width="1.8" d="' + ''.join(f'M0 {y}H{w}' for y in range(70, 151, 20)) + '"/>',
         f'<path fill="{INK}" transform="translate(12 {130 if clef == "treble" else 90})" d="{CLEF[clef]}"/>']
    for i, n in enumerate(notes):
        x, y = 84 + step * (i + .5), ys[i]
        led = [l for l in range(170, 300, 20) if l <= y] + [l for l in range(50, -100, -20) if l >= y]
        if led:
            s.append(f'<path stroke="{INK}" stroke-width="2.4" d="' + ''.join(f'M{x - 25:.0f} {l}h50' for l in led) + '"/>')
        s.append(note(x, y) + f'<text x="{x:.0f}" y="{low + 26}">{LET[n % 7]}</text>')
    return f'<div class="wide" tabindex="0" role="region" aria-label="{label}"><svg class="chart" style="min-width:{min(w, 560) if len(notes) > 5 else 0}px;max-width:{w * 1.25:.0f}px" viewBox="0 {top} {w} {low + 38 - top}" role="img" aria-label="{label}">{"".join(s)}</svg></div>'


def keyboard_chart():
    """C2 to C6: every note on the grand staff stands right above its own key."""
    k, first, last, left = 34, 14, 42, 76
    w = left + k * (last - first + 1) + 2
    # two staves: F5 at 60 down to E4 at 140, A3 at 220 down to G2 at 300; middle C is one ledger line under the treble
    y = lambda n: 140 - 10 * (n - TREBLE) if n >= 28 else 300 - 10 * (n - BASS)
    s = [f'<path stroke="{INK}" stroke-width="1.8" d="M1 60V300' + ''.join(f'M0 {l}H{w}' for l in [*range(60, 141, 20), *range(220, 301, 20)]) + '"/>',
         f'<path fill="{INK}" transform="translate(12 120)" d="{CLEF["treble"]}"/><path fill="{INK}" transform="translate(12 240)" d="{CLEF["bass"]}"/>']
    ky, kh = 372, 130
    for n in range(first, last + 1):
        x, yy, c = left + k * (n - first) + k / 2, y(n), GOLD if n % 7 == 0 else INK
        led = {28: [160], 41: [40], 42: [40, 20], 40: [40], 16: [320], 15: [320], 14: [320, 340]}.get(n, [])
        led = [l for l in led if (l <= yy if l > 300 or l == 160 else l >= yy)]
        if led:
            s.append(f'<path stroke="{INK}" stroke-width="2.4" d="' + ''.join(f'M{x - 15:.0f} {l}h30' for l in led) + '"/>')
        s.append(f'<path fill="{c}" transform="translate({x - 11:.1f} {yy}) scale(.65 .9)" d="{HEAD}"/>')
        s.append(f'<path fill="{"#FFEDB3" if n == 28 else "#fff"}" stroke="#8A97A8" stroke-width="1.2" d="M{x - k / 2:.0f} {ky}h{k}v{kh - 6}q0 6-6 6h-{k - 12}q-6 0-6-6z"/><text x="{x:.0f}" y="{ky + kh - 14}" fill="{c}">{LET[n % 7]}</text>')
    for n in range(first, last):
        if n % 7 not in (2, 6):
            s.append(f'<path fill="{INK}" d="M{left + k * (n - first + 1) - 10} {ky}h20v76q0 4-4 4h-12q-4 0-4-4z"/>')
    mid = left + k * (28 - first) + k / 2
    s.append(f'<text x="{mid:.0f}" y="{ky + kh + 26}" fill="{GOLD}">Middle C</text>')
    t = 'Piano notes chart: every white key from C2 to C6 with its note on the grand staff above it'
    return f'<div class="wide" tabindex="0" role="region" aria-label="{t}"><svg class="chart" style="min-width:660px" viewBox="0 8 {w} {ky + kh + 28}" role="img" aria-label="{t}">{"".join(s)}</svg></div>'


G = dict(re.findall(r"const (QUARTER|HALF|FOUR) = '([^']+)'", js))
FLAG = 'M19 63.2C19 63.2 21.1 55.6 21.1 49.4C21.1 39.4 17 29.9 11.9 21.9C7.8 15.6 4.5 8.7 3.2 1C3 -0.2 2.3 -0.7 1.5 -0.7C0.6 -0.7 0 -0.5 0 0.5V19.6C5.3 20.6 12.9 31.4 15.8 38.2C17 41 17.7 45.5 17.7 50.2C17.7 53.8 17.1 57.6 15.8 61.2C15.6 61.7 15.5 62.1 15.5 62.4C15.5 63.7 16.3 64.4 16.8 64.7C16.9 64.8 17 64.8 17.2 64.8C17.8 64.8 18.7 64.3 19 63.2Z'  # Bravura, the flag of an eighth note with its stem up


def chord():
    """The C chord on the treble staff, next to the F chord in the spaces."""
    w, s = 420, [f'<path stroke="{INK}" stroke-width="1.8" d="' + ''.join(f'M0 {y}H420' for y in range(60, 141, 20)) + f'"/><path fill="{INK}" transform="translate(12 120)" d="{CLEF["treble"]}"/>']
    for x, notes, name in ((160, (28, 30, 32), 'C chord'), (320, (31, 33, 35), 'F chord')):
        if notes[0] == 28:
            s.append(f'<path stroke="{INK}" stroke-width="2.4" d="M{x - 25} 160h50"/>')
        s += [note(x, 140 - 10 * (n - TREBLE)) for n in notes] + [f'<text x="{x}" y="204">{name}</text>']
    label = 'C chord: middle C, E and G on three lines. F chord: F, A and C in three spaces.'
    return f'<div class="wide"><svg class="chart" style="max-width:520px" viewBox="0 30 {w} 186" role="img" aria-label="{label}">{"".join(s)}</svg></div>'


def ode(bars, cls='', letters=False):
    """Ode to Joy, the first 2 or 4 bars, with the letters written over the notes if asked."""
    song = [30, 30, 31, 32, 32, 31, 30, 29, 28, 28, 29, 30, 30, 29, 29][:{2: 8, 4: 15}[bars]]
    w, s, beat = 126 + 232 * bars, [], 0
    for i, n in enumerate(song):
        long = {12: 1.5, 13: .5, 14: 2}.get(i, 1)
        x, y = 150 + 232 * (beat // 4) + 52 * {13: 1.5, 14: 2.7}.get(i, beat % 4), 140 - 10 * (n - TREBLE)
        if y >= 160:
            s.append(f'<path stroke="{INK}" stroke-width="2.4" d="M{x - 20} 160h40"/>')
        s.append(f'<path fill="{INK}" transform="translate({x - 11.8:.1f} {y})" d="{G["HALF" if long == 2 else "QUARTER"]}"/><path stroke="{INK}" stroke-width="2.4" d="M{x + 10.6:.1f} {y}v-62"/>')
        if letters:
            s.append(f'<text x="{x}" y="{44 + i % 3 * 2}">{LET[n % 7]}</text>')
        if long == 1.5:
            s.append(f'<circle cx="{x + 22}" cy="{y - 10 if (n - TREBLE) % 2 == 0 else y}" r="4"/>')
        if long == .5:
            s.append(f'<path fill="{INK}" transform="translate({x + 9.4:.1f} {y - 62})" d="{FLAG}"/>')
        beat += long
    lines = ''.join(f'M0 {y}H{w}' for y in range(60, 141, 20)) + ''.join(f'M{126 + 232 * b - (1 if b == bars else 0)} 60v80' for b in range(1, bars + 1))
    return (f'<svg class="ode {cls}" viewBox="0 20 {w} 160" role="img" aria-label="Ode to Joy, {bars} bars of sheet music"><path stroke="{INK}" stroke-width="1.8" d="{lines}"/>'
            f'<path fill="{INK}" transform="translate(12 120)" d="{CLEF["treble"]}"/><path fill="{INK}" transform="translate(78 80)" d="{G["FOUR"]}"/><path fill="{INK}" transform="translate(78 120)" d="{G["FOUR"]}"/>{"".join(s)}</svg>')


def qr():
    b = io.BytesIO()
    qrcode.make(APP, image_factory=qrcode.image.svg.SvgPathImage, border=0, box_size=10).save(b)
    svg = re.sub(r'<\?xml.*?\?>\s*', '', b.getvalue().decode())
    return svg.replace('<svg ', '<svg role="img" aria-label="QR code that opens NoteGold in the App Store" ', 1)


# One request shows the whole page: styles and the game are written into it.
CSS = re.sub(r'\s*\n\s*', '', (ROOT / 'style.css').read_text() + (ROOT / 'guides.css').read_text())
HOME = re.sub(r'\s*\n\s*', '', (ROOT / 'home.css').read_text())
JS = (ROOT / 'practice.js').read_text() + (ROOT / 'effects.js').read_text()
FONTS = ''.join(f'<link rel="preload" href="fonts/{f}.woff2" as="font" type="font/woff2" crossorigin>' for f in ('Fraunces-Bold', 'Nunito-SemiBold', 'Nunito-ExtraBold'))
# Only our own scripts run. Keeps out the visitor counter Cloudflare adds by itself.
OWN = '''<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-inline'">'''
# Chrome and Edge get the next page ready when a link is pointed at. Others ignore it.
NEXT = '<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>'


def trainer(clef, notes, fixed=False):
    return (f'<div class="trainer" data-clef="{clef}" data-notes="{notes}"{" data-fixed" if fixed else ""} data-app="{APPH}">'
            '<noscript>The practice needs JavaScript. The charts on this site work without it.</noscript></div>'
            # right here, so the game is drawn with the page and nothing jumps
            '<script>trainer(document.currentScript.previousElementSibling)</script>')


def tool(cls, file):
    return f'<div class="trainer {cls}" data-app="{APPH}"><noscript>This needs JavaScript.</noscript></div><script>{(ROOT / file).read_text()}</script>'


KICK = 'https://www.kickstarter.com/projects/notegold/notegold-for-android-learn-to-read-sheet-music'
# Goes away by itself when the Kickstarter ends, Feb 28 2027, 11:09 AM Pacific.
ANDROID = f'''<p class="android" id="android">On Android? NoteGold for Android is <a href="{KICK}">on Kickstarter</a> until February 28.</p><script>if(Date.now()>1803841740000)document.getElementById('android').remove()</script>'''


def get(line='Keep going in the app'):
    return f'''<section class="get"><div><h2>{line}</h2><p>NoteGold starts with one note, remembers the ones you miss and brings them back until you know them. Lessons and practice in every key are free.</p><a class="button" href="{APPH}">Get NoteGold for iPhone and iPad</a></div><div class="qr">{QR}<span>Scan with your iPhone</span></div></section>{ANDROID}'''


QR = qr()
PAGES = {
    'sight-reading-trainer.html': 'Sight reading trainer',
    'note-reading-practice.html': 'Note reading practice',
    'how-to-read-sheet-music.html': 'How to read sheet music',
    'read-sheet-music-faster.html': 'Read sheet music faster',
    'play-piano-but-cant-read-music.html': 'Play piano but can’t read music',
    'piano-notes-chart.html': 'Piano notes chart',
    'treble-clef-notes.html': 'Treble clef notes',
    'bass-clef-notes.html': 'Bass clef notes',
    'ledger-line-notes.html': 'Ledger line notes',
    'note-naming-worksheets.html': 'Note naming worksheets',
    'piano-apps-compared.html': 'Piano apps compared',
}


def page(file, title, desc, body, data=None, script=False, hero=''):
    url = BASE + ('' if file == 'index.html' else file)
    home = file == 'index.html'
    links = ''.join(f'<li><a href="{f}">{t}</a></li>' for f, t in PAGES.items() if f != file)
    ld = f'<script type="application/ld+json">{json.dumps(data, separators=(",", ":"))}</script>' if data else ''
    logo = '<img class="logo" src="logo.svg" width="176" height="42" alt="NoteGold">'
    top = f'''<div class="top">{logo if home else f'<a class="home" href="./">{logo}</a>'}<details class="daily"></details><script>daily(document.currentScript.previousElementSibling)</script><a href="{APPH}">Get the app</a></div>'''
    jump = '<script>hammers(document.querySelector("h1"))</script>'
    head = f'<header class="hero">{hero.replace("TOP", top).replace("JUMP", jump)}</header><main>' if home else '<main>' + top
    html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">{OWN}<meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title>
<meta name="description" content="{desc}"><link rel="canonical" href="{url}"><meta name="theme-color" content="#F2F7FD"><meta name="apple-itunes-app" content="app-id=6847222001">
<meta property="og:type" content="{'website' if home else 'article'}"><meta property="og:site_name" content="NoteGold"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}media/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">{FONTS}<style>{CSS}{HOME if home else ''}</style>{ld}{NEXT}</head><body class="site{' making' if 'maker' in body else ''}"><script>{JS}</script>{head}
{body if home else body.replace('</h1>', '</h1>' + jump, 1)}
<nav aria-label="Guides"><h2 class="small">Learn and practice</h2><ul class="links">{links}</ul></nav>
<footer><p><a href="./">NoteGold</a> · <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Use</a> · <a href="mailto:notegoldapp@gmail.com">notegoldapp@gmail.com</a></p>{'<p>Piano sound made from Salamander Grand Piano by Alexander Holm, <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, shortened.</p>' if script else ''}</footer>
</main></body></html>
'''
    (ROOT / file).write_text(html)


def article(file, title, desc):
    return {'@context': 'https://schema.org', '@type': 'Article', 'headline': title, 'description': desc, 'mainEntityOfPage': BASE + file,
            'image': BASE + 'media/share.png', 'dateModified': TODAY, 'publisher': {'@type': 'Organization', 'name': 'Wolfe Devs', 'url': BASE}}


def guide(file, title, desc, body):
    page(file, title, desc, body, article(file, title, desc), 'class="trainer' in body)


# ---------------------------------------------------------------- home
PREMIUM = [('Your own sheet music', ['Add a PDF, a picture, or a MusicXML or MIDI file', 'Take a picture of a sheet, then change any note', 'Change the key, or make a hard song easier', 'Write on your sheets with a pen and text', 'Turn guitar and bass tabs into sheet music']),
           ('Your real piano', ['Play on a MIDI keyboard, or let the mic listen', 'Play in time, or let the music wait for you', 'Practice with a drum beat']),
           ('More to play', ['A piano course of 72 short lessons', 'Full pieces by Bach, Mozart, Chopin and Joplin', 'New music to read every day, at your level', 'Fresh practice sheets in any key', '12 packs of scales, from blues to jazz', 'Ear training across all 88 keys']),
           ('Your app', ['See how well you read every note', '13 color themes, light and dark', 'No ads'])]
VARS = 'bg top topLine block ink muted line soft accentSoft onSoft accent button onButton energy'.split()


MOCK = re.sub('#14141A', 'currentColor', ode(2))


def looks():
    """A small screen in the app's own colors. Press a theme and it changes."""
    white = ''.join(f'<svg viewBox="0 0 50 150"><rect class="w" width="50" height="150"/><text x="25" y="137">{LET[i]}</text></svg>' for i in range(7))
    black = ''.join(f'<svg class="b" viewBox="0 0 28 100" style="left:{(i + 1) / 7 * 100:.2f}%"><rect class="k" width="28" height="100"/></svg>' for i in (0, 1, 3, 4, 5))
    css = lambda c: ';'.join(f'--{k}:{v}' for k, v in zip(VARS, c))
    themes = ''.join(f'<label><input type="radio" name="theme" value="{css(c)}"{"" if i else " checked"}><i style="background:linear-gradient(135deg,{c[1]} 50%,{c[11]} 50%)"></i><span>{n}</span></label>' for i, (n, d, c) in enumerate(THEMES))
    return f"""<div class="looks full" style="{css(THEMES[0][2])}"><div class="mock" aria-hidden="true"><div class="mtop"><b>Practice</b><span>C major</span></div><div class="mcard">{MOCK}</div><div class="mrow"><i></i><i></i><i></i><i></i></div><div class="mbtn">Play</div><div class="mkeys">{white}{black}</div></div>
<div class="pickers"><fieldset><legend>13 color themes</legend>{themes}</fieldset></div></div>"""


LOUD = 'Start quiet, one hand, then both hands, then the whole song'.split()
FAQ = [('Do I need a piano?', 'No. You can start on the keys on your screen.'),
       ('I’m 40. Too late?', 'No. You can learn to read music at any age.'),
       ('How long a day?', 'Five minutes is enough to keep going.'),
       ('Will I play songs?', 'Yes. The music waits until you press the right key.')]
page('index.html', 'NoteGold: Learn to Read Sheet Music for Piano',
     'Learn to read sheet music one note at a time. Try free note reading practice here, then keep going with NoteGold on iPhone and iPad.',
     f'''<h2 id="try">Find this note on the keys</h2>
{trainer('treble', 'staff')}
<section class="rhyme full"><h2><s>Every Good Boy Does Fine<svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 34C90 8 180 52 290 26s200 20 306-4" fill="none" stroke="#D93B30" stroke-width="9" stroke-linecap="round" pathLength="1" stroke-dasharray="1"/></svg></s> <span>Just know it’s a G</span></h2><p>Rhymes make you count lines. Practice makes you see the note.</p>
<button type="button" class="g" aria-label="Play the G"><svg viewBox="0 20 440 160" aria-hidden="true"><path stroke="{INK}" stroke-width="1.8" d="{''.join(f'M0 {y}H440' for y in range(60, 141, 20))}"/><path fill="{INK}" transform="translate(12 120)" d="{CLEF['treble']}"/><path class="note" fill="{GOLD}" transform="translate(243 120)" d="{HEAD}"/></svg></button>
<button type="button" class="again">Cross it out again</button></section>
<h2>Learn the side that works on any piano</h2>
<p>Falling notes only work inside an app. Sheet music works wherever there is a piano. Drag the line: both sides are Ode to Joy.</p>
<div class="sides full"><canvas aria-hidden="true"></canvas><div class="paper">{ode(4, 'long')}{ode(2, 'short')}</div><div class="bar"><svg viewBox="0 0 56 56" fill="none" stroke="{INK}" stroke-width="3" aria-hidden="true"><path d="m22 20-8 8 8 8M34 20l8 8-8 8"/></svg></div><input type="range" min="4" max="96" value="50" aria-label="Move the line between falling notes and sheet music"></div>
<div class="louder full"><p role="img" aria-label="{' '.join(LOUD)}">{''.join(f'<span aria-hidden="true" style="font-size:{.55 + .6 * i / (len(LOUD) - 1):.2f}em">{w}</span> ' for i, w in enumerate(LOUD))}</p><svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path fill="none" stroke="#9A6B00" stroke-width="2.5" vector-effect="non-scaling-stroke" d="M298 2 2 15 298 28"/></svg></div>
<h2>See it in the app</h2>
<div class="screens">
<figure><video class="screen" muted loop playsinline preload="none" width="600" height="1192" data-poster="media/practice.jpg" aria-label="NoteGold practice: a note appears on the staff and the matching piano key is pressed"><source src="media/practice.mp4" type="video/mp4"></video><figcaption>Practice in A flat major</figcaption></figure>
<figure><video class="screen" muted loop playsinline preload="none" width="600" height="1192" data-poster="media/sheet.jpg" aria-label="NoteGold sheet music: Ode to Joy, waiting for each note"><source src="media/sheet.mp4" type="video/mp4"></video><figcaption>Ode to Joy, one note at a time</figcaption></figure>
</div>
<h2>Make it look like yours</h2>
<p>Press a color and the app changes. The color themes come with Premium.</p>
{looks()}
<section class="story"><h2>Why I made NoteGold</h2>
{ode(4, 'long', True)}{ode(2, 'short', True)}
<p>In high school my family couldn’t afford a piano teacher anymore, so I taught myself to read music, and for a long time I wrote the letter name over every note just to get through a page.</p>
<p>I made NoteGold so you can skip that part.</p>
<p class="sign">Aaron</p></section>
<h2>What you get</h2>
<div class="book full"><div><h3>Free</h3><ul><li>The core lessons, from middle C</li><li>Practice in every key</li><li>Missed notes come back until you know them</li></ul></div><div><h3>Premium</h3><div class="groups">{''.join(f'<section><h4>{t}</h4><ul>{"".join(f"<li>{x}</li>" for x in l)}</ul></section>' for t, l in PREMIUM)}</div></div></div>
<h2>Common questions</h2>
<div class="margin">{ode(2)}{''.join(f'<details name="faq"{"" if i else " open"}><summary>{q}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(FAQ))}</div>
<section class="end full"><div class="pianokeys"><a href="{APPH}">Get the app</a><a href="sight-reading-trainer.html">Practice</a><a href="note-naming-worksheets.html">Worksheets</a></div>
<div><h2 aria-label="NoteGold">Note<span class="leaf">Gold</span></h2><p>For iPhone and iPad. The core lessons and practice in every key are free.</p></div>
<div class="side"><button type="button" class="fermata" data-app="{APPH}" aria-label="Or hold the fermata to open the App Store"><svg viewBox="-70 -62 140 84" aria-hidden="true"><path fill="none" stroke="#4A4A55" stroke-width="13" stroke-linecap="round" d="M-54 10A54 54 0 0 1 54 10"/><path class="fill" fill="none" stroke="#F5C94E" stroke-width="13" stroke-linecap="round" pathLength="100" style="stroke-dasharray:0 200;opacity:0" d="M-54 10A54 54 0 0 1 54 10"/><circle r="11" cy="4" fill="#FFF3D6"/></svg><span>Or hold the fermata</span></button><div class="qr">{QR}<span>Scan with your iPhone</span></div></div></section>
{ANDROID}
<h2 class="small">Support</h2>
<p>Questions, bugs or ideas? Email <a href="mailto:notegoldapp@gmail.com">notegoldapp@gmail.com</a> and we'll get back to you.</p>
<p>Restore Premium: open NoteGold, tap the profile button at the top right, then "Restore purchases" at the bottom.</p>
<script>{(ROOT / 'home.js').read_text()}</script>''',
     {'@context': 'https://schema.org', '@type': 'MobileApplication', 'name': 'NoteGold: Learn to Read Music', 'operatingSystem': 'iOS, iPadOS',
      'applicationCategory': 'EducationalApplication', 'url': BASE, 'installUrl': 'https://apps.apple.com/app/id6847222001', 'image': BASE + 'icon.png',
      'description': 'Sight reading practice for piano: guided lessons, note drills in every key, ear training and play-along sheet music.',
      'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}, 'publisher': {'@type': 'Organization', 'name': 'Wolfe Devs'}}, True,
     f'''<div>TOP<h1 data-hit="#F5C94E">Learn to read music, one note at a time</h1>JUMP<p>NoteGold teaches sight reading for piano. Run your finger across the keys, then try your first note.</p><div class="go"><a class="button" href="{APPH}">Get NoteGold for iPhone and iPad</a><a href="#try">Try it here first</a></div></div><canvas class="wave" aria-hidden="true"></canvas>''')

# ---------------------------------------------------------------- practice
guide('note-reading-practice.html', 'Note Reading Practice: Free Treble and Bass Clef Trainer',
      'Free online note reading practice for piano. See a note, press the key and hear it. Treble clef, bass clef, both, or only ledger lines. No sign-up.',
      f'''<h1>Note reading practice</h1>
<p class="muted">See a note, press its key. Ten notes a round, free, no sign-up. On a computer you can also type the letters A to G.</p>
{trainer('both', 'staff')}
<h2>Where to start</h2>
<p>If you are new, pick Treble and Lines. Play until you get ten out of ten, then switch to Spaces, then mix them. Do the same with Bass. Leave Both and Ledger lines for last.</p>
<p>When the keys feel easy, turn off the letters. That is closer to a real piano, where nothing is written on the keys.</p>
<h2>How to get faster</h2>
<ul class="rows">
<li><b>Find a landmark first.</b> Know three notes cold: middle C, the G that the treble clef curls around, and the F between the two dots of the bass clef. Count up or down from the closest one.</li>
<li><b>Look at the shape.</b> From a line to the next space is one step on the keyboard. From a line to the next line skips one white key.</li>
<li><b>Slow and right beats fast and wrong.</b> Speed comes by itself once you stop guessing.</li>
<li><b>Little and often.</b> A few minutes every day does more than one long session a week.</li>
</ul>
{get()}''')

# ---------------------------------------------------------------- sight reading
guide('sight-reading-trainer.html', 'Sight Reading Trainer: Free Online Piano Practice',
      'Free sight reading trainer for piano. Get four new bars every time and play them in order. Treble or bass clef, three levels, no sign-up.',
      f'''<h1>Sight reading trainer</h1>
<p class="muted">Four bars you have never seen. Play them in order, and the music waits for you. On a computer you can also type the letters A to G.</p>
{tool('reading', 'reading.js')}
<h2>How to use it</h2>
<ul class="rows">
<li><b>Look before you play.</b> Find the first note, then see where the line goes up, where it goes down and where it repeats.</li>
<li><b>Read the distance, not every letter.</b> Once you have the first note, the next one is often a step or a skip away.</li>
<li><b>Look one note ahead.</b> Play this note while your eyes are already on the next.</li>
<li><b>Ask for new music often.</b> After a few tries your fingers remember the tune, and then you are no longer reading.</li>
</ul>
<h2>Which level to pick</h2>
<p>Start with five notes in the treble clef, C to G. Your hand stays in one place, so you can keep your eyes on the page. When you get through four bars without a miss, try one octave, then the whole staff. Then do the same in the bass clef.</p>
<p>If single notes still take you a while to name, spend a few days on <a href="note-reading-practice.html">note reading practice</a> first.</p>
<h2>What sight reading means</h2>
<p>Sight reading is playing a piece from the page the first time you see it. It is its own skill. Plenty of people can play hard pieces they have memorized and still read slowly, because they seldom read anything new.</p>
<h2>How long should you practice?</h2>
<p>Short and daily works better than long and rare. Five minutes of music you have not seen before is a good start.</p>
{get('Read whole songs in the app')}''')

# ---------------------------------------------------------------- worksheets
guide('note-naming-worksheets.html', 'Note Naming Worksheets: Free Printable Maker With Answers',
      'Make free printable note naming worksheets for treble clef, bass clef or both. New notes every time, an answer key, and your studio name on top.',
      f'''<h1>Note naming worksheets</h1>
<p class="muted">Pick the clef and the notes, then print. Every sheet is new, and the answers come with it. Free for teachers, students and parents, with no sign-up.</p>
{tool('maker', 'worksheet.js')}
<h2>Ideas for lessons</h2>
<ul class="rows">
<li><b>One set at a time.</b> Lines only, then spaces only, then both together.</li>
<li><b>Against the clock.</b> Use one sheet at the start of each lesson and write down the time. Students see themselves get faster.</li>
<li><b>Swap and check.</b> Students trade sheets and correct them with the answer page.</li>
<li><b>Play it too.</b> After naming a row, play it on the piano.</li>
</ul>
<h2>Can I hand these out?</h2>
<p>Yes. Print as many as you like for your students. To share the maker with other teachers, send them the link to this page.</p>
<h2>Practice on the screen</h2>
<p>For home practice, students can use the free <a href="note-reading-practice.html">note reading practice</a> or play through new bars in the <a href="sight-reading-trainer.html">sight reading trainer</a>.</p>
{get('Practice between lessons')}''')

# ---------------------------------------------------------------- treble
guide('treble-clef-notes.html', 'Treble Clef Notes: Chart of Lines and Spaces, With Practice',
      'All the treble clef notes on one chart. The lines are E G B D F and the spaces are F A C E. Learn an easy way to remember them, then practice free.',
      f'''<h1>Treble clef notes</h1>
<p class="muted">The lines, from the bottom up, are E, G, B, D and F. The spaces are F, A, C and E.</p>
{chart('treble', range(28, 41), 'Treble clef notes from middle C to A5 with their letters')}
<h2>The lines: E G B D F</h2>
{chart('treble', range(30, 39, 2), 'The treble clef lines from the bottom up: E G B D F')}
<p>Count from the bottom line up. Many people remember them with the sentence "Every Good Boy Does Fine".</p>
<h2>The spaces: F A C E</h2>
{chart('treble', range(31, 38, 2), 'The treble clef spaces from the bottom up: F A C E')}
<p>From the bottom space up they spell the word FACE.</p>
<h2>Why it is also called the G clef</h2>
<p>The curl of the clef wraps around the second line, and the note on that line is G, the first G above middle C. Find that G and you can count to any other note: each step up from a line to a space, or a space to a line, is the next letter.</p>
<h2>Middle C in the treble clef</h2>
<p>Middle C sits below the staff on its own short line, called a ledger line. The D next to it hangs just under the bottom line.</p>
<h2>Practice the treble clef</h2>
{trainer('treble', 'lines', True)}
<h2>Which hand plays the treble clef?</h2>
<p>In piano music the top staff is usually the right hand and has a treble clef. The left hand usually reads the <a href="bass-clef-notes.html">bass clef</a>. Either hand can cross over, and then the clef may change too.</p>
{get()}''')

# ---------------------------------------------------------------- bass
guide('bass-clef-notes.html', 'Bass Clef Notes: Chart of Lines and Spaces, With Practice',
      'All the bass clef notes on one chart. The lines are G B D F A and the spaces are A C E G. Learn an easy way to remember them, then practice free.',
      f'''<h1>Bass clef notes</h1>
<p class="muted">The lines, from the bottom up, are G, B, D, F and A. The spaces are A, C, E and G.</p>
{chart('bass', range(16, 29), 'Bass clef notes from E2 to middle C with their letters')}
<h2>The lines: G B D F A</h2>
{chart('bass', range(18, 27, 2), 'The bass clef lines from the bottom up: G B D F A')}
<p>From the bottom line up: "Good Boys Do Fine Always".</p>
<h2>The spaces: A C E G</h2>
{chart('bass', range(19, 26, 2), 'The bass clef spaces from the bottom up: A C E G')}
<p>From the bottom space up: "All Cows Eat Grass".</p>
<h2>Why it is also called the F clef</h2>
<p>The two dots sit on either side of the fourth line, and the note on that line is F, the first F below middle C. Use it as your landmark and count from there.</p>
<h2>Middle C in the bass clef</h2>
<p>Middle C is on a short line of its own just above the staff. It is the same key as the middle C below the treble staff.</p>
<h2>Practice the bass clef</h2>
{trainer('bass', 'lines', True)}
<h2>If you already read treble clef</h2>
<p>The letters move: a note in the same place on the bass staff is named two letters later. The bottom line is E in treble and G in bass. That trick helps at first, but the bass clef gets quick only when you know its notes by themselves, so give it its own practice time.</p>
{get()}''')

# ---------------------------------------------------------------- ledger
guide('ledger-line-notes.html', 'Ledger Line Notes: How to Read Notes Above and Below the Staff',
      'How to read ledger line notes in treble and bass clef, with charts for the notes above and below the staff and free practice for only those notes.',
      f'''<h1>Ledger line notes</h1>
<p class="muted">Ledger lines are short lines that carry the staff higher or lower. The letters go on in the same order.</p>
<h2>Above the treble staff</h2>
{chart('treble', range(38, 43), 'Notes above the treble staff: F on the top line, then G, A, B and C')}
<p>The top line is F. G sits on top of it, A is on the first ledger line, B sits above that, and C is on the second.</p>
<h2>Below the treble staff</h2>
{chart('treble', range(26, 31), 'Notes below the treble staff: A, B, middle C, D, then E on the bottom line')}
<p>The bottom line is E. D hangs under it, middle C is on the first ledger line, B hangs under that, and A is on the second.</p>
<h2>Above the bass staff</h2>
{chart('bass', range(26, 31), 'Notes above the bass staff: A on the top line, then B, middle C, D and E')}
<p>The top line is A. B sits on top of it, middle C is on the first ledger line, then D, and E is on the second.</p>
<h2>Below the bass staff</h2>
{chart('bass', range(14, 19), 'Notes below the bass staff: C, D, E, F, then G on the bottom line')}
<p>The bottom line is G. F hangs under it, E is on the first ledger line, then D, and the low C is on the second.</p>
<h2>Learn the C's first</h2>
<p>A quick way in: the second ledger line above the treble staff and the second one below the bass staff are both C, and the first ledger line between the two staves is middle C. Count from the closest C.</p>
<h2>Practice only ledger lines</h2>
{trainer('both', 'ledger')}
{get()}''')

# ---------------------------------------------------------------- chart
guide('piano-notes-chart.html', 'Piano Notes Chart: Every Staff Note and Its Key (Printable)',
      'A piano notes chart you can print: treble and bass clef notes lined up above the piano keys they belong to, from low C to high C.',
      f'''<h1>Piano notes chart</h1>
<p class="muted">Each note stands right above its own key. Every C is gold.</p>
{keyboard_chart()}
<p class="noprint"><button type="button" class="again" onclick="print()">Print this chart</button></p>
<h2>How to use the chart</h2>
<p>Find middle C first. It is the C closest to the middle of a full piano, just left of a pair of black keys. On the staff it sits between the two sets of lines. Notes to the right of it are usually written in the treble clef, and notes to the left in the bass clef.</p>
<p>Each move from a line to the next space is one white key. So you never have to learn all 29 notes at once: know a few and count from the nearest.</p>
<h2>Where the letters are on the piano</h2>
<ul class="rows">
<li><b>C</b> is just left of every group of two black keys.</li>
<li><b>F</b> is just left of every group of three black keys.</li>
<li><b>The pattern repeats.</b> White keys go A, B, C, D, E, F, G, then start again at A.</li>
</ul>
<h2>What about the black keys?</h2>
<p>A sharp (♯) means the very next key to the right, and a flat (♭) the very next key to the left. So the black key between C and D is C sharp, and it is also D flat.</p>
<h2>Put the chart away</h2>
<p>A chart is good for looking notes up. To read without it, you need to recall them yourself. Try a round of <a href="note-reading-practice.html">note reading practice</a> with the letters off and check the chart only when you are stuck.</p>
{get()}''')

# ---------------------------------------------------------------- beginner guide
guide('how-to-read-sheet-music.html', "How to Read Sheet Music for Piano: A Beginner's Guide",
      'Learn how to read sheet music for piano step by step: the staff, both clefs, note lengths, sharps and flats, and a simple way to practice each day.',
      f'''<h1>How to read sheet music for piano</h1>
<p class="muted">Sheet music tells you two things: which key to press and how long to hold it. Start with the keys.</p>
<h2>The staff is a ladder</h2>
<p>Music is written on five lines called a staff. Notes sit on the lines and in the spaces between them. Higher on the staff means further right on the piano. Notes are named A to G, then the letters start over.</p>
{chart('treble', range(28, 36), 'The C major scale from middle C on the treble staff')}
<h2>Two staves, two hands</h2>
<p>Piano music joins two staves. The top one usually has a treble clef and is for the right hand. The bottom one usually has a bass clef and is for the left. Middle C sits between them.</p>
<p>Learn one clef at a time. The guides for <a href="treble-clef-notes.html">treble clef notes</a> and <a href="bass-clef-notes.html">bass clef notes</a> each have a chart, and the <a href="piano-notes-chart.html">piano notes chart</a> shows both above the keys.</p>
<h2>Try your first notes</h2>
{trainer('treble', 'lines', True)}
<h2>How long to hold each note</h2>
<ul class="rows">
<li><b>Whole note:</b> an open oval with no stem, 4 beats.</li>
<li><b>Half note:</b> an open oval with a stem, 2 beats.</li>
<li><b>Quarter note:</b> a filled oval with a stem, 1 beat.</li>
<li><b>Eighth note:</b> a filled oval with a stem and a flag, half a beat. Two in a row are often joined by a beam.</li>
</ul>
<p>These counts are for music where the quarter note is the beat, which covers most beginner pieces. A dot after a note makes it half as long again, so a dotted half note is 3 beats.</p>
<h2>The two numbers at the start</h2>
<p>That is the time signature. The top number is how many beats are in each bar, the space between two vertical lines. The bottom one is the kind of note that gets a beat: 4 means a quarter note. So 3/4 is three quarter-note beats in every bar, the feel of a waltz.</p>
<h2>Sharps, flats and the key signature</h2>
<p>A sharp (♯) raises a note to the next key on the right. A flat (♭) lowers it to the next key on the left. Sharps or flats written right after the clef are the key signature, and they count for the whole piece. One sharp there means every F is played as F sharp. A natural sign (♮) cancels a sharp or flat for the rest of that bar.</p>
<h2>A simple daily plan</h2>
<ul class="rows">
<li><b>Two minutes of single notes.</b> One clef, until you get ten out of ten.</li>
<li><b>Five minutes of an easy piece.</b> Say the note, then play it. Keep a slow, steady beat.</li>
<li><b>Something new each day.</b> If you play a piece until your fingers know it, you stop reading it. Short new pieces keep you reading.</li>
</ul>
<h2>Should you write the letters in?</h2>
<p>Write in the ones you keep missing, not all of them. When every note has a letter, your eyes read the letters and skip the notes.</p>
{get()}''')

# ---------------------------------------------------------------- faster
guide('read-sheet-music-faster.html', 'How to Read Sheet Music Faster: Free One-Minute Test',
      'How to read sheet music faster on piano: take a free one-minute note reading test, then learn a few landmark notes, read the distance and look ahead.',
      f'''<h1>How to read sheet music faster</h1>
<p class="muted">You get faster when you stop naming every note. Know a few notes cold, read the distance to the next one, and read something new each day. First, see how fast you are now.</p>
{tool('speed', 'speed.js')}
<h2>Know four notes without counting</h2>
<p>If you count up from the bottom line each time, every note costs you a second or two. Pick a few notes you know at once and start from the closest one: middle C, the G the treble clef curls around, the F between the bass clef’s dots, and the C in the third space of the treble staff.</p>
{chart('treble', [28, 32, 35], 'Middle C, G and the next C on the treble staff')}
<h2>Read the distance, not the letter</h2>
<p>Once your hand is on the first note, you seldom need the name of the next one. From a line to the next space is the very next white key. From a line to the next line skips one key. So three notes on three lines in a row are play one, skip one, each time.</p>
{chart('treble', [30, 31, 32, 34, 36], 'E to F to G are steps, then G to B to D are skips')}
<p>Here E, F and G are steps. Then B and D are skips.</p>
<h2>Keep your eyes on the page</h2>
<p>Each time you look down at your hands, you have to find your place again. Use easy music where your hand stays put, and feel for the groups of two and three black keys. Good sight readers also <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8612695/" rel="nofollow">look further ahead</a> of the note they are playing. Start with one note ahead.</p>
<h2>Don’t stop to fix mistakes</h2>
<p>When you read, keep a slow beat and go on, even after a wrong note. Going back trains you to go back. If you have to stop often, the piece is too hard for reading practice. Save it for when you learn a piece properly.</p>
<h2>Read something new every day</h2>
<p>After a few tries your fingers know a tune and you are no longer reading it. Use short, easy pieces and play each one only two or three times. The <a href="sight-reading-trainer.html">sight reading trainer</a> writes four new bars whenever you ask.</p>
<h2>Ten minutes a day</h2>
<ul class="rows">
<li><b>Two minutes:</b> the test above, once in each clef.</li>
<li><b>Three minutes:</b> only the notes you missed, in <a href="note-reading-practice.html">note reading practice</a>.</li>
<li><b>Five minutes:</b> easy music you have never played, slowly and without stopping.</li>
</ul>
<h2>How long does it take?</h2>
<p>That depends on where you start and how often you read, so nobody can give you an honest number. Take the test on the same day each week and write down your score. If it stops going up, look at which notes you still miss. Often it’s just two or three of them.</p>
{get('Get faster a few minutes a day')}''')

# ---------------------------------------------------------------- plays already
guide('play-piano-but-cant-read-music.html', "Play Piano but Can't Read Music? Here Is How to Start",
      'You play piano by ear, from chords or from videos, but can’t read sheet music? Use what your hands already know and learn to read with songs you can play.',
      f'''<h1>You play piano but can’t read music</h1>
<p class="muted">You have a head start. Your hands know the keys, and your ears tell you when a note is wrong. All that’s missing is the link between the page and the keys.</p>
<h2>Start with a tune you know</h2>
<p>Look at the music for a tune you can already play. This is Ode to Joy. Play it, and watch the notes go up when your hand goes up and stay level when you repeat a key.</p>
<div class="wide">{ode(2)}</div>
<p>It starts on E, the bottom line. Because you know how it should sound, you can check yourself without a teacher.</p>
<h2>If you know chords, you know shapes</h2>
<p>A C chord is C, E and G: play one, skip one, play one. On the page it looks the same. The three notes stack up on neighboring lines, or on neighboring spaces, with none left out between them.</p>
{chord()}
<p>So when you see three notes stacked like this, find the bottom one and let your hand make the shape it already knows.</p>
<h2>Match notes to keys</h2>
<p>Begin with the lines of one clef. Press the key for each note, and turn off the letters as soon as you can.</p>
{trainer('treble', 'lines')}
<h2>Don’t write in every letter</h2>
<p>When each note has its letter above it, you read the letters. Write in only the ones you keep missing, and erase them after a few days.</p>
<h2>A plan for four weeks</h2>
<ul class="rows">
<li><b>Week 1:</b> <a href="treble-clef-notes.html">treble clef</a> lines, then spaces. Right hand only.</li>
<li><b>Week 2:</b> <a href="bass-clef-notes.html">bass clef</a> lines, then spaces. Left hand only.</li>
<li><b>Week 3:</b> both clefs, and the music for two songs you can already play.</li>
<li><b>Week 4:</b> one short, easy piece each day that you have never heard.</li>
</ul>
<p>The early pieces will feel far too easy for your hands. That’s right, because this time you are training your eyes. If a week isn’t enough, stay on it a little longer.</p>
<h2>Do you have to learn to read?</h2>
<p>No. Plenty of good players go by ear or from chords, and you can keep doing that. Reading lets you play a piece you have never heard, learn from any songbook, and play with people who hand you a page.</p>
{get('Learn to read from the first note')}''')

# ---------------------------------------------------------------- other apps
# Every fact about another app comes from its own App Store page or website. Check them all again before changing CHECKED.
CHECKED = 'January 1, 2027'
# The yearly price goes up on Jan 18 2027, midnight Pacific. After that, write the new price here and drop the script.
PRICE = """<span id="price">$4.99 a year until January 17, then $24.99</span><script>if(Date.now()>=1800259200000)document.getElementById('price').textContent='$24.99 a year'</script>"""
APPS = [('NoteGold', 'Notes on the staff. The ones you miss come back until you know them.', 'PDF, picture, MusicXML or MIDI, with Premium', 'iPhone and iPad', f'Core lessons and practice in every key are free. Premium is {PRICE}, or one payment for good.'),
        ('Simply Piano', 'Courses and a song library. Reading sheet music is part of the lessons.', 'Not listed', 'iPhone, iPad and Android', 'Two free courses. 12-month plans are listed from $95.99 to $149.99.'),
        ('flowkey', 'Video of a pianist, with the sheet music. The full page shows on a tablet.', 'Not listed', 'iPhone, iPad, Android and the web', 'Some lessons and classical songs are free. The rest is a monthly or yearly plan.'),
        ('Synthesia', 'Falling notes, sheet music or both.', 'MIDI, after you unlock it', 'iPad, Android tablets, Windows and Mac', 'More than 20 songs are free. Its website lists one payment of $39.'),
        ('Piano Marvel', 'Reading lessons, more than 25,000 songs and a sight reading test.', 'MusicXML, MIDI or audio', 'iPhone, iPad, Android, Windows and Mac', 'A free plan with limited lessons and songs. Premium is $129.99 a year.'),
        ('Note Rush', 'Note flash cards. It listens while you play each one.', 'Not listed. You can make your own note sets.', 'iPhone, iPad and Android', '$8.99 once.')]


def two_views():
    """The first two bars of Ode to Joy as falling notes and as sheet music."""
    steps = [2, 2, 3, 4, 4, 3, 2, 1]
    blocks = ''.join(f'<rect x="{s * 40 + 5}" y="{174 - 24 * i}" width="30" height="20" rx="4" fill="{"#F5C94E" if s % 2 == 0 else "#8FC7C2"}"/>' for i, s in enumerate(steps))
    white = ''.join(f'<rect x="{i * 40 + .5}" y="200" width="39" height="60" fill="#fff"/>' for i in range(7))
    black = ''.join(f'<rect x="{x * 40 - 12}" y="200" width="24" height="36" fill="{INK}"/>' for x in (1, 2, 4, 5, 6))
    return (f'<div class="views"><figure><svg viewBox="0 0 280 260" role="img" aria-label="Ode to Joy as colored blocks that fall onto piano keys"><rect width="280" height="260" fill="{INK}"/>{blocks}{white}{black}</svg><figcaption>Falling notes</figcaption></figure>'
            f'<figure><div class="paper">{ode(2)}</div><figcaption>Sheet music</figcaption></figure></div>')


HEADS = ['App', 'How you learn', 'Your own sheet music', 'Where it runs', 'What it costs']
guide('piano-apps-compared.html', 'Piano Apps Compared: Simply Piano, flowkey and Alternatives',
      'Looking for an alternative to Simply Piano, flowkey or Synthesia? See how six piano apps teach reading, what you can add and what they cost.',
      f'''<h1>The piano app for reading real sheet music</h1>
<p class="muted">NoteGold teaches you to read, so you can play from any book, on any piano. Here is how it compares with five other piano apps.</p>
<table class="apps full"><thead><tr>{''.join(f'<th scope="col">{h}</th>' for h in HEADS)}</tr></thead><tbody>{''.join('<tr><th scope="row">' + a[0] + '</th>' + ''.join(f'<td data-h="{h}">{c}</td>' for h, c in zip(HEADS[1:], a[1:])) + '</tr>' for a in APPS)}</tbody></table>
<p class="muted small">US prices, checked {CHECKED}. “Not listed” means we didn’t find it on the app’s own page.</p>
<h2>What NoteGold does for you</h2>
<div class="why"><img src="media/sheet.jpg" width="600" height="1192" loading="lazy" alt="Ode to Joy in NoteGold, with the next note marked on the staff and on the piano"><ul class="rows">
<li><b>It knows which notes you miss.</b> Those come back more often until you have them.</li>
<li><b>Your music goes in.</b> Add a PDF, take a picture of a page, or open a MusicXML or MIDI file.</li>
<li><b>It waits for you.</b> Play on your own piano, and the music moves on when you press the right key.</li>
<li><b>Hard songs get easier.</b> Change the key or simplify the piece, then work up to the real one.</li>
<li><b>It costs less.</b> The core lessons are free. A year of Premium costs less than any other yearly price shown in this table.</li>
</ul></div>
<h2>Falling notes or sheet music</h2>
<p>Here is the start of Ode to Joy twice. Falling notes show you which key comes next, so you can play something right away. Sheet music takes longer to learn, but then you can play from any book, on any piano, with no app.</p>
{two_views()}
<h2>NoteGold or Simply Piano?</h2>
<p>NoteGold is the better pick if reading is what holds you back, or if you want to practice from your own sheets. Simply Piano is built around its courses and its library of popular songs, so choose it if those songs are what keep you going.</p>
<h2>NoteGold or flowkey?</h2>
<p>With NoteGold you read the notes yourself, and you can add the pieces you already have. flowkey shows a pianist’s hands next to the music and has its own song library, so it suits people who learn by watching.</p>
<h2>NoteGold or Synthesia?</h2>
<p>NoteGold has lessons that teach you the staff one note at a time, and it takes music on paper or in a PDF. Synthesia is known for falling notes. It can show sheet music too, and it’s a good fit if you have a lot of MIDI files.</p>
<h2>NoteGold or Piano Marvel?</h2>
<p>Both apps take reading seriously. NoteGold costs less, and you can take a picture of a sheet and play it. Piano Marvel has a much bigger library and a sight reading test, and it has plans for schools.</p>
<h2>NoteGold or Note Rush?</h2>
<p>Note Rush is a good flash card game for single notes, and teachers can send note sets to students. NoteGold drills single notes too, then goes on to lessons and whole pieces.</p>
<h2>Where the others are ahead</h2>
<ul class="rows">
<li><b>Android.</b> All five run on Android, Synthesia on tablets only. NoteGold is only for iPhone and iPad so far.</li>
<li><b>Popular songs.</b> Simply Piano and flowkey have hit songs inside. Ours are mostly classical, and for pop you add sheets you own.</li>
<li><b>Video.</b> flowkey films a pianist’s hands for its songs. We don’t.</li>
<li><b>Your real piano.</b> In NoteGold, playing by MIDI or mic is part of Premium. Note Rush includes both in its one price.</li>
<li><b>Ads.</b> The free version of NoteGold has them. Premium takes them away.</li>
</ul>
<h2>Try reading a few notes</h2>
{trainer('treble', 'lines', True)}
{get('Start with one note')}
<p class="muted small">Facts from {', '.join(f'<a href="{u}" rel="nofollow">{n}</a>' for n, u in [('Simply Piano', 'https://apps.apple.com/us/app/id1019442026'), ('flowkey', 'https://apps.apple.com/us/app/id1020357408'), ('Synthesia', 'https://synthesia.app/'), ('Piano Marvel', 'https://pianomarvel.com/pricing'), ('Note Rush', 'https://apps.apple.com/us/app/id1083801827')])}. The names belong to their owners, who have nothing to do with this page. We make NoteGold.</p>''')

# ---------------------------------------------------------------- for Google
urls = ['', *PAGES, 'privacy.html', 'terms.html']
(ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'<url><loc>{BASE}{u}</loc></url>\n' for u in urls) + '</urlset>\n')
(ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
