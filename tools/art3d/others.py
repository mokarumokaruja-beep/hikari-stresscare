"""Bird, elephant, turtle and the Hikari light spirit, soft-3D kawaii."""
import math, cairocffi as cairo
from kit import Canvas, rgb, mix

def face(s, x, y, sc, expr, mouth='w', iris='#4a3222', gap=70, beak=None):
    for k in (-1, 1):
        ex = x + k * gap * sc
        if expr == 'open': s.eye(ex, y, 30 * sc, 37 * sc, iris)
        elif expr == 'happy': s.eye_happy(ex, y + 6 * sc, 22 * sc, 9 * sc)
        else: s.eye_closed(ex, y + 6 * sc, 22 * sc, 7 * sc)
        s.blush(x + k * (gap + 48) * sc, y + 40 * sc, 30 * sc)
    if beak:
        s.part(s.blob([(x - 24 * sc, y + 22 * sc), (x + 24 * sc, y + 22 * sc), (x, y + 52 * sc)], 0.8), beak, gloss=0.8, edge=0.2)
    elif mouth == 'open': s.mouth_open(x, y + 42 * sc, 34 * sc, 28 * sc)
    else: s.mouth_w(x, y + 44 * sc, 10 * sc, 4.5 * sc)

def zzz(s, x, y):
    c = s.c; c.select_font_face('sans-serif', 0, 1); c.set_source_rgba(*rgb('#8a7aa8'), 0.8)
    for i, (dx, dy, z) in enumerate(((0, 0, 40), (50, -50, 32), (90, -92, 26))):
        c.set_font_size(z); c.move_to(x + dx, y + dy); c.show_text('z')

# ---------------- bird ----------------
def bird(s, sleep=False):
    s.ground_shadow(500, 820, 200)
    for k in (-1, 1):
        s.part(s.ell(500 + k * 55, 805, 30, 14), '#f2a65a', gloss=0.6)
    top, belly = '#86b7f2', '#ffe9a8'
    def b_in(s):
        s.patch(s.ell(500, 700, 170, 140), belly)
    body = s.blob([(500, 420), (650, 470), (720, 600), (700, 740), (600, 810), (500, 818), (400, 810), (300, 740), (280, 600), (350, 470)])
    if sleep:
        body = s.blob([(500, 500), (680, 530), (760, 640), (720, 770), (560, 815), (420, 815), (280, 770), (240, 640), (320, 530)])
    s.part(body, top, inner=[b_in])
    for k in (-1, 1):  # wings
        wx = 500 + k * (205 if not sleep else 230)
        s.part(s.ell(wx, 640, 52, 95, k * -18), mix(top, '#5a7fd0', 0.25), gloss=0.5)
    # head tuft
    ty = 0 if not sleep else 80
    s.part(s.blob([(480, 430 + ty), (470, 370 + ty), (510, 395 + ty), (530, 360 + ty), (530, 430 + ty)], 0.8), top, gloss=0.5)
    face(s, 500, 560 if not sleep else 620, 1.15, 'closed' if sleep else 'open', beak='#f6a24a')

# ---------------- elephant ----------------
def elephant(s, sleep=False):
    g = '#a9aec4'
    if sleep:
        s.ground_shadow(500, 818, 330)
        s.part(s.blob([(300, 640), (520, 560), (760, 600), (840, 720), (780, 810), (500, 818), (260, 800), (220, 720)]), g)
        for k in (-1, 1): s.part(s.ell(330 + k * 120, 600, 105, 120, k * 20), g, inner=[lambda s, k=k: s.softdot(330 + k * 110, 610, 70, 85, '#ffb8c6', 0.8)])
        s.part(s.ell(330, 640, 150, 130), g)
        s.part(s.tube([(330, 690), (330, 770), (390, 805), (450, 800)], 54, 36), g)
        face(s, 330, 620, 1.0, 'closed'); zzz(s, 560, 470); return
    s.ground_shadow(500, 818, 230)
    s.part(s.blob([(500, 520), (640, 560), (690, 700), (650, 810), (500, 822), (350, 810), (310, 700), (360, 560)]), g)
    for k in (-1, 1):
        s.part(s.ell(500 + k * 120, 790, 62, 40), g); s.part(s.ell(500 + k * 120, 802, 44, 18), '#e9e6f0', edge=0, ao=False)
    for k in (-1, 1):  # big ears
        s.part(s.ell(500 + k * 205, 380, 130, 150, k * 15), g, inner=[lambda s, k=k: s.softdot(500 + k * 200, 385, 90, 110, '#ffb8c6', 0.85)])
    s.part(s.ell(500, 400, 185, 165), g)
    s.part(s.tube([(500, 450), (500, 540), (470, 610), (420, 625)], 70, 44), g)
    face(s, 500, 380, 1.05, 'open', gap=82)

# ---------------- turtle ----------------
def turtle(s, sleep=False):
    sk, shell = '#9fd68a', '#6fae63'
    s.ground_shadow(500, 818, 300)
    for x in (300, 700):
        s.part(s.ell(x, 790, 62, 36), sk)
    def hexes(s):
        c = s.c; c.set_source_rgba(*rgb('#4e8a4a'), 0.55); c.set_line_width(7)
        for cx, cy in ((500, 590), (380, 640), (620, 640), (440, 720), (560, 720)):
            c.new_path()
            for i in range(6):
                a = math.pi / 6 + i * math.pi / 3; (c.move_to if i == 0 else c.line_to)(cx + 55 * math.cos(a), cy + 48 * math.sin(a))
            c.close_path(); c.stroke()
    s.part(s.blob([(240, 760), (300, 600), (420, 510), (580, 510), (700, 600), (760, 760), (500, 790)]), shell, inner=[hexes])
    s.part(s.ell(500, 772, 270, 38), '#e8d79a', gloss=0.5)
    hx, hy = (500, 520) if not sleep else (250, 700)
    if sleep:
        s.part(s.ell(hx, hy, 110, 95), sk); face(s, hx, hy - 5, 0.8, 'closed'); zzz(s, 380, 520); return
    s.part(s.ell(hx, hy - 60, 160, 135), sk)
    face(s, hx, hy - 60, 1.0, 'open', 'open', gap=72)

# ---------------- Hikari light spirit ----------------
def glow(s, x, y, r, a=0.6):
    s.softdot(x, y, r, r, '#fff3a6', a)

def hikari(s, mode='idle'):
    x, y = 500, 520
    if mode == 'sleep': y = 600
    glow(s, x, y, 330, 0.75)
    if mode == 'float':
        c = s.c; c.set_line_width(22)
        g = cairo.LinearGradient(180, 0, 820, 0)
        g.add_color_stop_rgba(0, 1, 0.93, 0.55, 0); g.add_color_stop_rgba(0.5, 1, 0.9, 0.5, 0.7); g.add_color_stop_rgba(1, 1, 0.93, 0.55, 0)
        c.set_source(g); c.new_path(); c.save(); c.translate(x, y + 30); c.scale(1, 0.32); c.arc(0, 0, 300, math.radians(10), math.radians(330)); c.restore(); c.stroke()
    shape = s.ell(x, y, 205, 190) if mode != 'sleep' else s.ell(x, y, 230, 165)
    s.part(shape, '#ffe27a', gloss=0.95, shade=0.3, edge=0.18)
    s.softdot(x - 60, y - 70, 120, 90, '#ffffff', 0.45)
    # sprout
    sy = y - (190 if mode != 'sleep' else 165)
    c = s.c; c.set_source_rgb(*rgb('#7cc46a')); c.set_line_width(10); c.new_path(); c.move_to(x, sy + 10); c.curve_to(x, sy - 20, x + 5, sy - 35, x + 5, sy - 45); c.stroke()
    for k in (-1, 1):
        s.part(s.ell(x + k * 50, sy - 55, 52, 26, k * -25), '#9ad77f', gloss=0.7, edge=0.15)
    expr = {'idle': 'open', 'float': 'open', 'happy': 'happy', 'sleep': 'closed'}[mode]
    face(s, x, y + 10, 1.25, expr, 'open' if mode == 'happy' else 'w', iris='#6b4a1e', gap=68)
    for (sx, sy2, r) in ((250, 330, 26), (760, 300, 20), (800, 620, 16), (200, 640, 14)):
        s.sparkle(sx, sy2, r * (1.5 if mode == 'happy' else 1.2), '#ffc93c')
    if mode == 'sleep': zzz(s, 680, 400)

ALL = {
    'bird_idle': lambda s: bird(s), 'bird_sleep': lambda s: bird(s, True),
    'elephant_idle': lambda s: elephant(s), 'elephant_sleep': lambda s: elephant(s, True),
    'turtle_idle': lambda s: turtle(s), 'turtle_sleep': lambda s: turtle(s, True),
    'hikari_idle': lambda s: hikari(s, 'idle'), 'hikari_float': lambda s: hikari(s, 'float'),
    'hikari_happy': lambda s: hikari(s, 'happy'), 'hikari_sleep': lambda s: hikari(s, 'sleep'),
}

def render(name, out, maxdim=360):
    s = Canvas(1000, 900); ALL[name](s); return s.save(out, maxdim)
