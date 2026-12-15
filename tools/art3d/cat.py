"""Cats (Mew + visitor cats) in soft-3D kawaii style."""
import math
from kit import Canvas, rgb, mix

HW, HH = 208, 178   # head half-size

def head_path(s):
    P = [(-0.98, -0.05), (-0.84, -0.6), (-0.48, -0.93), (0, -1.02), (0.48, -0.93), (0.84, -0.6), (0.98, -0.05),
         (1.04, 0.36), (0.84, 0.76), (0.42, 0.97), (0, 1.0), (-0.42, 0.97), (-0.84, 0.76), (-1.04, 0.36)]
    return s.blob([(x * HW, y * HH) for x, y in P])

def ear_paths(s, k, droop=0):
    # k=-1 left, 1 right
    base_out = (k * 0.9 * HW, -0.45 * HH); base_in = (k * 0.2 * HW, -0.92 * HH); tip = (k * 0.78 * HW, (-1.36 + droop) * HH)
    outer = s.blob([base_out, (k * 0.93 * HW, (-0.95 + droop / 2) * HH), tip, (k * 0.48 * HW, (-1.16 + droop / 2) * HH), base_in, (k * 0.55 * HW, -0.66 * HH)], 0.75)
    ib_out = (k * 0.8 * HW, -0.62 * HH); ib_in = (k * 0.34 * HW, -0.9 * HH); itip = (k * 0.75 * HW, (-1.22 + droop) * HH)
    inner = s.blob([ib_out, (k * 0.84 * HW, (-0.95 + droop / 2) * HH), itip, (k * 0.54 * HW, (-1.07 + droop / 2) * HH), ib_in, (k * 0.58 * HW, -0.76 * HH)], 0.75)
    return outer, inner

def draw_head(s, sp, expr='open', mouth='w', tilt=0, x=500, y=400, k=1.0):
    c = s.c; c.save(); c.translate(x, y); c.rotate(math.radians(tilt)); c.scale(k, k)
    kind = sp.get('kind', 'cat')
    if kind == 'cat' or sp.get('ears_up') and kind == 'dog':
        for side in (-1, 1):
            outer, inner = ear_paths(s, side)
            ec = sp.get('ears', sp['base'])
            s.part(outer, ec, inner=[lambda s, inner=inner: s.patch(inner, sp.get('ear_in', '#ffb3c4'))], gloss=0.45)
    if kind == 'bunny' and sp.get('ears_up'):
        for side in (-1, 1):
            s.part(s.ell(side * 0.42 * HW, -1.45 * HH, 52, 130, side * 12), sp.get('ears', sp['base']),
                   inner=[lambda s, side=side: s.patch(s.ell(side * 0.42 * HW, -1.4 * HH, 26, 100, side * 12), '#ffb9c8')])
    hp = head_path(s)
    inner = []
    pat = sp.get('pattern')
    if pat == 'mew':
        inner.append(lambda s: s.patch(s.blob([(-0.62 * HW, 0.25 * HH), (-0.22 * HW, -0.05 * HH), (0, -0.42 * HH), (0.22 * HW, -0.05 * HH), (0.62 * HW, 0.25 * HH), (0.8 * HW, 0.9 * HH), (0, 1.15 * HH), (-0.8 * HW, 0.9 * HH)], 0.9), sp['white']))
    if pat in ('tuxedo',):
        inner.append(lambda s: s.patch(s.blob([(-0.5 * HW, 0.35 * HH), (-0.12 * HW, 0.1 * HH), (0, -0.2 * HH), (0.12 * HW, 0.1 * HH), (0.5 * HW, 0.35 * HH), (0.7 * HW, 0.95 * HH), (0, 1.1 * HH), (-0.7 * HW, 0.95 * HH)], 0.9), sp['white']))
    if pat in ('white_muzzle', 'calico', 'tabby_white'):
        inner.append(lambda s: s.patch(s.blob([(-0.55 * HW, 0.42 * HH), (0, 0.12 * HH), (0.55 * HW, 0.42 * HH), (0.6 * HW, 0.95 * HH), (0, 1.1 * HH), (-0.6 * HW, 0.95 * HH)], 0.9), sp['white']))
    if pat == 'pip':
        inner.append(lambda s: s.patch(s.ell(0, -1.0 * HH, 0.2 * HW, 0.22 * HH), sp['ears']))
    if pat == 'mask':   # black-tan, tricolor, corgi: colored top, light lower face
        inner.append(lambda s: s.patch(s.blob([(-0.5 * HW, 0.5 * HH), (-0.18 * HW, -0.1 * HH), (0, -0.55 * HH), (0.18 * HW, -0.1 * HH), (0.5 * HW, 0.5 * HH), (0.7 * HW, 1.1 * HH), (-0.7 * HW, 1.1 * HH)], 0.9), sp['white']))
        if sp.get('brows'):
            for k in (-1, 1): inner.append(lambda s, k=k: s.patch(s.ell(k * 0.42 * HW, -0.22 * HH, 22, 14), sp['brows']))
    if pat == 'calico':
        inner.append(lambda s: s.patch(s.blob([(-1.1 * HW, -1.1 * HH), (-0.1 * HW, -1.1 * HH), (-0.18 * HW, -0.5 * HH), (-0.45 * HW, 0.05 * HH), (-1.1 * HW, 0.2 * HH)], 0.8), sp['p1']))
        inner.append(lambda s: s.patch(s.blob([(0.25 * HW, -1.1 * HH), (1.1 * HW, -1.1 * HH), (1.1 * HW, 0.1 * HH), (0.55 * HW, -0.2 * HH), (0.3 * HW, -0.6 * HH)], 0.8), sp['p2']))
    if pat == 'points':
        s_ = sp['point']
        inner.append(lambda s: s.softdot(0, 0.5 * HH, 0.62 * HW, 0.58 * HH, s_, 0.95))
        inner.append(lambda s: s.softdot(0, 0.45 * HH, 0.42 * HW, 0.42 * HH, s_, 0.9))
    if sp.get('stripes'):
        st = sp['stripes']
        def fore(s):
            for dx, h in ((-0.2, 0.42), (0, 0.5), (0.2, 0.42)):
                s.patch(s.blob([(dx * HW - 9, -1.05 * HH), (dx * HW + 9, -1.05 * HH), (dx * HW + 4, (-1.05 + h) * HH), (dx * HW - 4, (-1.05 + h) * HH)], 0.8), st)
            for k in (-1, 1):
                for dy in (0.05, 0.28):
                    s.patch(s.blob([(k * 1.08 * HW, (dy - 0.07) * HH), (k * 0.78 * HW, dy * HH), (k * 1.08 * HW, (dy + 0.07) * HH)], 0.8), st)
        inner.append(fore)
    s.part(hp, sp['base'], inner=inner)
    # face
    ex, ey, erx, ery = 0.42 * HW, 0.16 * HH, 37, 46
    irises = sp.get('iris2', (sp.get('iris', '#6b4a32'),) * 2)
    for i, kx in enumerate((-1, 1)):
        if expr == 'open': s.eye(kx * ex, ey, erx, ery, irises[i])
        elif expr == 'happy': s.eye_happy(kx * ex, ey + 6, 26)
        elif expr == 'closed': s.eye_closed(kx * ex, ey + 6, 26)
        elif expr == 'wink' and kx == 1: s.eye_happy(kx * ex, ey + 6, 26)
        elif expr == 'wink': s.eye(kx * ex, ey, erx, ery, irises[i])
    s.blush(-0.66 * HW, 0.42 * HH, 34); s.blush(0.66 * HW, 0.42 * HH, 34)
    if kind == 'dog':
        s.part(s.ell(0, 0.5 * HH, 0.38 * HW, 0.3 * HH), sp.get('muzzle', sp.get('white', '#fff8f0')), gloss=0.6, edge=0.15)
        s.nose_dog(0, 0.38 * HH, 19)
        if mouth == 'open': s.mouth_open(0, 0.56 * HH, 44, 40)
        else: s.mouth_w(0, 0.52 * HH, 11)
    else:
        s.nose_cat(0, 0.4 * HH, 13)
        if mouth == 'w': s.mouth_w(0, 0.52 * HH, 12)
        elif mouth == 'open': s.mouth_open(0, 0.54 * HH, 40, 34)
        elif mouth == 'small': s.mouth_w(0, 0.52 * HH, 8, 4)
    if kind == 'cat': s.whiskers(0, 0.44 * HH, 1.12 * HW, 0.2)
    if (kind == 'dog' and not sp.get('ears_up')) or (kind == 'bunny' and not sp.get('ears_up')):
        for side in (-1, 1):   # floppy ears over the sides
            ec = sp.get('ears', sp['base'])
            if kind == 'dog':
                ear = s.blob([(side * 0.5 * HW, -0.92 * HH), (side * 0.95 * HW, -0.78 * HH), (side * 1.18 * HW, -0.2 * HH), (side * 1.12 * HW, 0.45 * HH), (side * 0.9 * HW, 0.55 * HH), (side * 0.78 * HW, -0.1 * HH), (side * 0.6 * HW, -0.6 * HH)], 0.9)
            else:
                ear = s.blob([(side * 0.45 * HW, -0.95 * HH), (side * 0.92 * HW, -0.8 * HH), (side * 1.2 * HW, 0.0 * HH), (side * 1.18 * HW, 0.95 * HH), (side * 0.96 * HW, 1.12 * HH), (side * 0.8 * HW, 0.6 * HH), (side * 0.75 * HW, -0.2 * HH), (side * 0.56 * HW, -0.62 * HH)], 0.9)
            inner = []
            if kind == 'bunny':
                inner.append(lambda s, side=side: s.softdot(side * 0.98 * HW, 0.4 * HH, 0.13 * HW, 0.55 * HH, '#ffb3c4', 0.8))
            s.part(ear, ec, inner=inner, gloss=0.5)
    for fn in sp.get('head_extras', ()): fn(s)
    c.restore()

# ---------- body pieces ----------
def body_inner(sp, cx, cy, belly=(0, 0, 0, 0)):
    out = []
    pat = sp.get('pattern')
    bx, by, brx, bry = belly
    if pat in ('mew', 'tuxedo', 'white_muzzle', 'calico', 'tabby_white', 'mask') and brx:
        out.append(lambda s: s.patch(s.ell(bx, by, brx, bry), sp['white']))
    if pat == 'pip':
        out.append(lambda s: s.patch(s.ell(cx + 140, cy - 30, 95, 80, -15), sp['ears']))
    if pat == 'calico':
        out.append(lambda s: s.patch(s.ell(cx - 120, cy - 40, 90, 80, 20), sp['p1']))
        out.append(lambda s: s.patch(s.ell(cx + 130, cy + 10, 80, 95, -10), sp['p2']))
    if sp.get('stripes'):
        st = sp['stripes']
        def stripes(s):
            for k in (-1, 1):
                for i in range(3):
                    yy = cy - 70 + i * 55
                    s.patch(s.blob([(cx + k * 175, yy - 12), (cx + k * 95, yy + 6), (cx + k * 175, yy + 20)], 0.8), st)
        out.append(stripes)
    return out

def tail(s, sp, pts, w0=48, w1=40):
    tc = sp.get('tail', sp['base'])
    if sp.get('kind') == 'bunny':
        x, y = pts[0]; s.part(s.ell(x + 40, y - 40, 52, 48), sp.get('tail', sp.get('white', sp['base'])), gloss=0.6); return
    if sp.get('kind') == 'dog':
        pts = pts[:4]; w0, w1 = 46, 56
    inner = []
    if sp.get('tail_tip'):
        tip = pts[-1]; inner.append(lambda s: s.patch(s.ell(tip[0], tip[1], 45, 45), sp['tail_tip']))
    if sp.get('stripes'):
        st = sp['stripes']
        def rings(s):
            for i in range(1, len(pts) - 1):
                x, y = pts[i]; s.patch(s.ell(x, y, 30, 10, 60), st)
        inner.append(rings)
    s.part(s.tube(pts, w0, w1), tc, inner=inner, gloss=0.45)

def paw(s, sp, x, y, rx=40, ry=30, rot=0, beans=False):
    pc = sp.get('paw', sp.get('white', sp['base']) if sp.get('pattern') in ('mew', 'tuxedo', 'white_muzzle', 'calico', 'tabby_white', 'mask') else sp['base'])
    s.part(s.ell(x, y, rx, ry, rot), pc, gloss=0.5)
    if beans:
        s.part(s.ell(x, y + 4, rx * 0.36, ry * 0.32), '#ffa9bd', gloss=0.6, edge=0, ao=False)
        for dx in (-0.48, 0, 0.48):
            s.part(s.ell(x + dx * rx, y - ry * 0.48, rx * 0.15, ry * 0.15), '#ffa9bd', gloss=0.6, edge=0, ao=False)

def leg(s, sp, a, b, w=62):
    pc = sp.get('leg', sp.get('white') if sp.get('pattern') in ('mew', 'tuxedo', 'white_muzzle', 'calico') else sp['base'])
    s.part(s.tube([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b], w, w * 0.95), pc, gloss=0.4)

# ---------- poses ----------
def pose_sit(s, sp, expr='open', mouth='w', tilt=0, wave=False):
    s.ground_shadow(500, 818, 230)
    tail(s, sp, [(600, 790), (720, 780), (790, 700), (785, 600), (745, 545)])
    body = s.blob([(500, 470), (620, 510), (680, 630), (690, 760), (610, 818), (500, 824), (390, 818), (310, 760), (320, 630), (380, 510)])
    s.part(body, sp['base'], inner=body_inner(sp, 500, 650, (500, 690, 115, 140)))
    for k in (-1, 1):   # haunches
        s.part(s.ell(500 + k * 150, 770, 74, 56, k * -10), sp['base'], inner=body_inner(sp, 500, 650))
    if sp.get('pattern') == 'points':
        pass
    for k in (-1, 1):
        if wave and k == 1:
            leg(s, sp, (555, 590), (640, 470), 56); paw(s, sp, 648, 455, 38, 34, beans=True)
        else:
            paw(s, sp, 500 + k * 56, 788, 52, 38)
    for fn in sp.get('body_extras', ()): fn(s, 'sit')
    draw_head(s, sp, expr, mouth, tilt, 500, 380)

def pose_loaf(s, sp, expr='closed', mouth='small'):
    s.ground_shadow(500, 815, 330)
    tail(s, sp, [(760, 760), (800, 800), (720, 830), (560, 832), (420, 826)], 44, 38)
    body = s.blob([(330, 620), (500, 560), (700, 580), (820, 680), (800, 790), (600, 815), (380, 812), (260, 770), (250, 680)])
    s.part(body, sp['base'], inner=body_inner(sp, 560, 700, (450, 780, 170, 60)))
    paw(s, sp, 330, 800, 48, 28); paw(s, sp, 420, 806, 48, 28)
    for fn in sp.get('body_extras', ()): fn(s, 'loaf')
    draw_head(s, sp, expr, mouth, -10, 360, 600, 0.9)
    if expr == 'closed':
        c = s.c; c.select_font_face('sans-serif', 0, 1); c.set_source_rgba(*rgb('#8a7aa8'), 0.8)
        for i, (x, y, z) in enumerate(((560, 410, 40), (610, 360, 32), (650, 318, 26))):
            c.set_font_size(z); c.move_to(x, y); c.show_text('z')

def pose_bellyup(s, sp):
    s.ground_shadow(500, 820, 330)
    tail(s, sp, [(730, 760), (820, 740), (880, 690), (900, 630)], 44, 36)
    body = s.blob([(330, 690), (450, 600), (620, 590), (760, 650), (790, 760), (640, 815), (430, 815), (300, 780)])
    s.part(body, sp['base'], inner=body_inner(sp, 560, 710, (560, 680, 170, 80)))
    for x, y, r in ((470, 560, -20), (560, 545, 10), (680, 575, 25), (745, 610, 40)):
        paw(s, sp, x, y, 40, 34, r, beans=True)
    draw_head(s, sp, 'happy', 'open', -28, 330, 640, 0.86)

def pose_play(s, sp):
    s.ground_shadow(500, 818, 300)
    tail(s, sp, [(640, 700), (740, 640), (800, 540), (780, 450)], 46, 38)
    body = s.blob([(380, 600), (520, 560), (680, 600), (720, 720), (650, 810), (480, 818), (330, 800), (300, 700)])
    s.part(body, sp['base'], inner=body_inner(sp, 500, 700, (460, 720, 110, 90)))
    leg(s, sp, (380, 700), (330, 790), 58); paw(s, sp, 322, 800, 44, 28)
    leg(s, sp, (470, 660), (560, 520), 54); paw(s, sp, 570, 505, 38, 34, -20, beans=True)
    if sp.get('kind') == 'dog':
        def stripe(s): s.patch(s.ell(640, 500, 70, 18, -25), '#ffffff')
        s.part(s.ell(640, 500, 62, 62), '#7cb8ff', inner=[stripe], gloss=0.8)
        draw_head(s, sp, 'happy', 'open', -8, 420, 470, 0.95); return
    # yarn ball
    def yarn(s):
        c = s.c; c.set_source_rgba(*rgb('#d96a8c'), 0.55); c.set_line_width(4)
        for i in range(5):
            c.new_path(); c.arc(680, 455, 45 - i * 2, math.radians(200 + i * 30), math.radians(340 + i * 30)); c.stroke()
    s.part(s.ell(680, 455, 50, 50), '#ff9fba', inner=[yarn], gloss=0.6)
    draw_head(s, sp, 'open', 'open', -8, 420, 470, 0.95)

def pose_stretch(s, sp):
    s.ground_shadow(500, 820, 360)
    tail(s, sp, [(740, 560), (820, 470), (850, 380), (820, 320)], 44, 36)
    body = s.blob([(330, 720), (470, 650), (640, 560), (760, 540), (800, 640), (760, 760), (600, 730), (420, 790), (300, 800)])
    s.part(body, sp['base'], inner=body_inner(sp, 560, 650, (470, 750, 130, 45)))
    leg(s, sp, (720, 690), (720, 800), 62); paw(s, sp, 725, 808, 44, 26)
    leg(s, sp, (360, 780), (180, 800), 50); paw(s, sp, 165, 800, 42, 26)
    leg(s, sp, (420, 790), (260, 808), 50); paw(s, sp, 245, 808, 42, 26)
    draw_head(s, sp, 'happy', 'w', 8, 340, 640, 0.8)

def pose_walk(s, sp):
    s.ground_shadow(520, 815, 330)
    tail(s, sp, [(760, 600), (830, 540), (850, 460), (830, 400)], 44, 36)
    for x in (700, 760):
        leg(s, sp, (x, 660), (x + (x - 730) * 0.6, 790), 58); paw(s, sp, x + (x - 730) * 0.6 + 4, 800, 40, 24)
    body = s.blob([(380, 560), (560, 530), (760, 560), (820, 640), (770, 720), (560, 730), (390, 710), (330, 640)])
    s.part(body, sp['base'], inner=body_inner(sp, 580, 640, (500, 700, 150, 45)))
    for x in (440, 520):
        leg(s, sp, (x, 680), (x - 20 + (x - 480) * 0.8, 790), 58); paw(s, sp, x - 20 + (x - 480) * 0.8 - 6, 800, 42, 25)
    draw_head(s, sp, 'open', 'open', -6, 400, 450, 0.92)

POSES = {'sit': lambda s, sp: pose_sit(s, sp), 'happy': lambda s, sp: pose_sit(s, sp, 'happy', 'open', -6, wave=True),
         'sleep': pose_loaf, 'belly-up': pose_bellyup, 'play': pose_play, 'stretch': pose_stretch,
         'play-ball': pose_play, 'walk': pose_walk, 'idle': lambda s, sp: pose_sit(s, sp, 'open', 'open' if sp.get('kind') == 'dog' else 'w')}

def render(sp, pose, out, maxdim=360):
    s = Canvas(1000, 900)
    POSES[pose](s, sp)
    return s.save(out, maxdim)
