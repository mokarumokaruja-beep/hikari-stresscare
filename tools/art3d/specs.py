MEW = dict(base='#b4b1c4', white='#fdfafa', iris='#5b3f2e', pattern='mew', ear_in='#ffb3c6')
PIP = dict(kind='dog', base='#fff7ee', white='#fffaf4', ears='#d69a62', iris='#4a3222', pattern='pip', muzzle='#fffaf4', tail_tip='#fffaf4', tail='#d69a62')
BUNNY = dict(kind='bunny', base='#e8c7a0', white='#fff8f0', ears='#d9ae80', iris='#4a3222', pattern='white_muzzle', tail='#fff8f0')
import math
from kit import rgb
HW, HH = 208, 178
W = '#fdfaf7'
VCAT = {
 'black':        dict(base='#3b3646', iris='#c9a227', ear_in='#d98aa0'),
 'brown-tabby':  dict(base='#b08a68', white=W, stripes='#6e4f39', iris='#6b4a1e', pattern='tabby_white'),
 'calico':       dict(base=W, white=W, p1='#e8964a', p2='#3d3743', iris='#5b3f2e', pattern='calico'),
 'festival':     dict(base='#f2a55a', white=W, stripes='#d98236', iris='#5b3f2e', pattern='white_muzzle'),
 'khao-manee':   dict(base='#fdfbf8', iris2=('#5aa7e8', '#d9a62e'), ear_in='#ffbccb'),
 'korat':        dict(base='#8f97ab', iris='#6fae4e', ear_in='#e8a8b8'),
 'light-grey':   dict(base='#c9cbd4', white=W, stripes='#9a9db0', iris='#6fae4e', pattern='tabby_white'),
 'orange-tabby': dict(base='#f0a05a', stripes='#d47c32', iris='#6b4a1e'),
 'suphalak':     dict(base='#a8673e', iris='#d9a12e', ear_in='#e8a090'),
 'tuxedo':       dict(base='#34303d', white=W, iris='#d9a62e', pattern='tuxedo', ear_in='#d98aa0'),
 'wichienmaat':  dict(base='#f6ecdc', point='#5a4236', ears='#5a4236', tail='#5a4236', iris='#4f9be0', pattern='points'),
}
VDOG = {
 'black-tan': dict(kind='dog', base='#35303b', white='#c98a4e', muzzle='#d89a5c', ears='#35303b', pattern='mask', brows='#d89a5c', iris='#4a3222', tail='#35303b'),
 'corgi':     dict(kind='dog', base='#f0a25a', white=W, muzzle=W, ears='#f0a25a', ears_up=True, ear_in='#ffc2b0', pattern='mask', iris='#4a3222'),
 'cream':     dict(kind='dog', base='#fbf1e2', white=W, muzzle=W, ears='#f2dcc0', iris='#4a3222'),
 'golden':    dict(kind='dog', base='#e8b064', white='#f6d49a', muzzle='#f6d49a', ears='#d8963e', iris='#4a3222'),
 'grey':      dict(kind='dog', base='#8a8798', white='#b9b7c4', muzzle='#c4c2cf', ears='#7a7788', ears_up=True, ear_in='#e8b0bf', iris='#4a3222'),
 'tricolor':  dict(kind='dog', base='#7a5034', white=W, muzzle=W, ears='#3b3036', pattern='mask', brows='#c98a4e', iris='#4a3222'),
}

def flower(s, x, y, r, col='#ff9ec0', mid='#ffd24a'):
    for i in range(5):
        a = i * 2 * math.pi / 5
        s.part(s.ell(x + r * 0.6 * math.cos(a), y + r * 0.6 * math.sin(a), r * 0.52, r * 0.52), col, gloss=0.6, edge=0.12, ao=False)
    s.part(s.ell(x, y, r * 0.34, r * 0.34), mid, gloss=0.8, edge=0, ao=False)

def garland(s):
    cols = ['#ff9ec0', '#ffffff', '#ffb86b', '#ff9ec0', '#ffffff', '#ffb86b', '#ff9ec0']
    for i, t in enumerate(range(-3, 4)):
        x = t * 0.26 * HW; y = 1.0 * HH + 18 - abs(t) * -6 - (t * t) * 3
        s.part(s.ell(x, y + 14, 26, 14), '#6fbf5e', gloss=0.5, edge=0, ao=False)
        flower(s, x, y, 30, cols[i])

def thai_head(s):
    # glasses
    c = s.c; c.set_source_rgb(*rgb('#c99a3c')); c.set_line_width(7)
    for k in (-1, 1):
        c.new_path(); c.arc(k * 0.42 * HW, 0.16 * HH, 56, 0, 2 * math.pi); c.stroke()
    c.new_path(); c.move_to(-0.42 * HW + 56, 0.12 * HH); c.curve_to(-20, 0.02 * HH, 20, 0.02 * HH, 0.42 * HW - 56, 0.12 * HH); c.stroke()
    # knit beanie
    def knit(s):
        c = s.c; c.set_source_rgba(*rgb('#e06d98'), 0.5); c.set_line_width(6)
        for i in range(-6, 7):
            c.new_path(); c.move_to(i * 34, -2.2 * HH); c.line_to(i * 34, -0.5 * HH); c.stroke()
    s.part(s.blob([(-1.0 * HW, -0.42 * HH), (-0.86 * HW, -1.05 * HH), (-0.3 * HW, -1.42 * HH), (0.3 * HW, -1.42 * HH), (0.86 * HW, -1.05 * HH), (1.0 * HW, -0.42 * HH), (0, -0.55 * HH)], 0.9), '#ff9dbd', inner=[knit])
    s.part(s.tube([(-1.0 * HW, -0.48 * HH), (0, -0.62 * HH), (1.0 * HW, -0.48 * HH)], 52), '#ff86ae', gloss=0.5)
    s.part(s.ell(0, -1.48 * HH, 55, 50), '#ffb7cf', gloss=0.6)
    flower(s, 0.62 * HW, -0.82 * HH, 44, '#ffffff', '#ffc93c')

def thai_body(s, pose):
    def plaid(s):
        c = s.c; c.set_line_width(9); c.set_source_rgba(*rgb('#e0507e'), 0.45)
        for i in range(-8, 9):
            c.new_path(); c.move_to(500 + i * 40, 400); c.line_to(500 + i * 40, 900); c.stroke()
            c.new_path(); c.move_to(200, 520 + i * 40); c.line_to(800, 520 + i * 40); c.stroke()
    s.part(s.blob([(380, 520), (500, 500), (620, 520), (680, 640), (660, 760), (500, 790), (340, 760), (320, 640)]), '#ffc0d4', inner=[plaid])
    s.part(s.blob([(450, 540), (500, 640), (550, 540)], 0.8), '#ffe9a8', gloss=0.6)   # collar

FESTIVAL_EXTRAS = dict(head_extras=(garland,))
MEW_THAI = dict(head_extras=(thai_head,), body_extras=(thai_body,))
