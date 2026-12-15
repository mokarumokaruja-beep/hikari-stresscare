"""Soft-3D kawaii drawing kit (cairo). Original Hikari characters, no outlines, glossy shading."""
import cairocffi as cairo, math
from PIL import Image

def rgb(h):
    if isinstance(h, tuple): return h
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def mix(a, b, t):
    a, b = rgb(a) if isinstance(a, str) else a, rgb(b) if isinstance(b, str) else b
    return tuple(a[i] * (1 - t) + b[i] * t for i in range(3))

SHADOW = '#5b4a78'   # cool lilac shadow like soft 3D renders


class Canvas:
    def __init__(s, W=1000, H=900):
        s.W, s.H = W, H
        s.surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        s.c = cairo.Context(s.surf)
        s.c.set_line_join(cairo.LINE_JOIN_ROUND); s.c.set_line_cap(cairo.LINE_CAP_ROUND)

    # ---------- paths ----------
    def ell(s, cx, cy, rx, ry, rot=0):
        def f(c):
            c.save(); c.translate(cx, cy); c.rotate(math.radians(rot)); c.scale(rx, ry)
            c.new_sub_path(); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
        return f

    def blob(s, pts, tension=1.0):
        """smooth closed curve through pts (Catmull-Rom)."""
        def f(c):
            n = len(pts); c.new_sub_path(); c.move_to(*pts[0])
            for i in range(n):
                p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
                k = tension / 6
                c.curve_to(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k,
                           p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1])
            c.close_path()
        return f

    def tube(s, pts, w0, w1=None):
        """a tapered tube (tail, trunk, leg) along a polyline, as an outline path."""
        w1 = w0 if w1 is None else w1
        L, R = [], []
        n = len(pts)
        for i, p in enumerate(pts):
            a = pts[max(i - 1, 0)]; b = pts[min(i + 1, n - 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1
            nx, ny = -dy / d, dx / d; w = (w0 + (w1 - w0) * i / (n - 1)) / 2
            L.append((p[0] + nx * w, p[1] + ny * w)); R.append((p[0] - nx * w, p[1] - ny * w))
        # round caps: add cap points
        def cap(p, q, w, sgn):
            dx, dy = q[0] - p[0], q[1] - p[1]; d = math.hypot(dx, dy) or 1
            return (p[0] - dx / d * w * 0.9 * sgn, p[1] - dy / d * w * 0.9 * sgn)
        ring = L + [cap(pts[-1], pts[-2], w1 / 2, 1)] + R[::-1] + [cap(pts[0], pts[1], w0 / 2, 1)]
        return s.blob(ring, 0.9)

    @staticmethod
    def group(*fs):
        def f(c):
            for g in fs: g(c)
        return f

    # ---------- painting ----------
    def extents(s, path):
        c = s.c; c.new_path(); path(c); e = c.fill_extents(); c.new_path(); return e

    def part(s, path, color, inner=(), gloss=0.7, shade=0.45, light=(-0.38, -0.55), edge=0.28, ao=True):
        c = s.c
        x0, y0, x1, y1 = s.extents(path)
        w, h = x1 - x0, y1 - y0; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        dark = mix(color, SHADOW, 0.5)
        c.new_path(); path(c); c.set_source_rgb(*rgb(color)); c.fill()
        c.save(); c.new_path(); path(c); c.clip()
        for fn in inner: fn(s)
        # body shading: highlight top-left, cool shadow bottom-right
        r = max(w, h) * 0.66
        g = cairo.RadialGradient(cx + light[0] * w * 0.5, cy + light[1] * h * 0.5, 0, cx, cy, r)
        g.add_color_stop_rgba(0, 1, 1, 1, gloss * 0.75)
        g.add_color_stop_rgba(0.38, 1, 1, 1, 0)
        g.add_color_stop_rgba(0.72, *dark, 0)
        g.add_color_stop_rgba(1.0, *dark, shade)
        c.set_source(g); c.paint()
        if ao:
            lg = cairo.LinearGradient(0, y0 + h * 0.55, 0, y1)
            lg.add_color_stop_rgba(0, *dark, 0); lg.add_color_stop_rgba(1, *dark, shade * 0.55)
            c.set_source(lg); c.paint()
        # cool rim light, right edge
        rg = cairo.RadialGradient(cx - w * 0.25, cy - h * 0.1, max(w, h) * 0.5, cx - w * 0.25, cy - h * 0.1, max(w, h) * 0.8)
        rg.add_color_stop_rgba(0, 0.86, 0.9, 1, 0); rg.add_color_stop_rgba(0.85, 0.86, 0.9, 1, 0.22); rg.add_color_stop_rgba(1, 0.86, 0.9, 1, 0)
        c.set_source(rg); c.paint()
        # soft specular sheen
        sx, sy = cx + light[0] * w * 0.28, cy + light[1] * h * 0.36
        sg = cairo.RadialGradient(sx, sy, 0, sx, sy, min(w, h) * 0.22)
        sg.add_color_stop_rgba(0, 1, 1, 1, gloss * 0.45); sg.add_color_stop_rgba(1, 1, 1, 1, 0)
        c.set_source(sg); c.paint()
        c.restore()
        if edge:
            c.new_path(); path(c); c.set_source_rgba(*dark, edge); c.set_line_width(3); c.stroke()

    def patch(s, path, color, soft=0):
        """flat colored region painted inside the current part's clip (call within inner=)."""
        c = s.c; c.new_path(); path(c); c.set_source_rgb(*rgb(color)); c.fill()

    def softdot(s, cx, cy, rx, ry, color, a):
        c = s.c; c.save(); c.translate(cx, cy); c.scale(rx, ry)
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
        g.add_color_stop_rgba(0, *rgb(color), a); g.add_color_stop_rgba(1, *rgb(color), 0)
        c.set_source(g); c.arc(0, 0, 1, 0, 2 * math.pi); c.fill(); c.restore()

    def ground_shadow(s, cx, cy, rx, ry=None):
        s.softdot(cx, cy, rx, ry or rx * 0.16, '#4a3d5c', 0.28)

    # ---------- face ----------
    def eye(s, cx, cy, rx, ry, iris='#5a3a2a', look=(0, 0)):
        c = s.c
        c.new_path(); s.ell(cx, cy, rx, ry)(c); c.set_source_rgb(*rgb('#2a1f33')); c.fill()
        c.save(); c.new_path(); s.ell(cx, cy, rx, ry)(c); c.clip()
        lg = cairo.LinearGradient(0, cy - ry, 0, cy + ry)
        lg.add_color_stop_rgba(0, *rgb('#1c1426'), 1); lg.add_color_stop_rgba(0.45, *rgb(iris), 0.9)
        lg.add_color_stop_rgba(1, *mix(iris, '#ffffff', 0.45), 1)
        c.new_path(); s.ell(cx + look[0], cy + ry * 0.12 + look[1], rx * 0.82, ry * 0.8)(c); c.set_source(lg); c.fill()
        c.new_path(); s.ell(cx + look[0], cy + ry * 0.1 + look[1], rx * 0.38, ry * 0.4)(c); c.set_source_rgba(*rgb('#120c18'), 0.85); c.fill()
        c.restore()
        c.new_path(); s.ell(cx + rx * 0.32, cy - ry * 0.36, rx * 0.36, ry * 0.3)(c); c.set_source_rgba(1, 1, 1, 0.97); c.fill()
        c.new_path(); s.ell(cx - rx * 0.36, cy + ry * 0.42, rx * 0.17, ry * 0.14)(c); c.set_source_rgba(1, 1, 1, 0.9); c.fill()
        c.new_path(); s.ell(cx + rx * 0.05, cy + ry * 0.6, rx * 0.5, ry * 0.12)(c); c.set_source_rgba(1, 1, 1, 0.18); c.fill()

    def eye_happy(s, cx, cy, r, w=10):
        c = s.c; c.new_path(); c.arc(cx, cy + r * 0.5, r, math.radians(200), math.radians(340))
        c.set_source_rgb(*rgb('#2a1f33')); c.set_line_width(w); c.stroke()

    def eye_closed(s, cx, cy, r, w=8):
        c = s.c; c.new_path(); c.arc(cx, cy - r * 0.55, r, math.radians(25), math.radians(155))
        c.set_source_rgb(*rgb('#2a1f33')); c.set_line_width(w); c.stroke()
        for k in (-1, 1):  # tiny lashes
            a = math.radians(90 + k * 62); px, py = cx + r * math.cos(a), cy - r * 0.55 + r * math.sin(a)
            c.move_to(px, py); c.line_to(px + k * r * 0.28, py + r * 0.12); c.stroke()

    def blush(s, cx, cy, rx, ry=None, a=0.55):
        s.softdot(cx, cy, rx, ry or rx * 0.62, '#ff8fa8', a)

    def nose_cat(s, cx, cy, r=14):
        c = s.c
        s.part(s.blob([(cx - r, cy - r * 0.45), (cx + r, cy - r * 0.45), (cx, cy + r * 0.62)], 0.8), '#ff9aae', gloss=0.8, shade=0.25, edge=0, ao=False)

    def nose_dog(s, cx, cy, r=20):
        s.part(s.blob([(cx - r, cy - r * 0.35), (cx, cy - r * 0.62), (cx + r, cy - r * 0.35), (cx + r * 0.4, cy + r * 0.48), (cx - r * 0.4, cy + r * 0.48)], 0.9),
               '#3a2b33', gloss=1.0, shade=0.2, edge=0, ao=False)

    def mouth_w(s, cx, cy, r=13, w=5):
        c = s.c; c.set_source_rgb(*rgb('#4a2b33')); c.set_line_width(w)
        c.new_path(); c.arc(cx - r, cy, r, math.radians(10), math.radians(170)); c.stroke()
        c.new_path(); c.arc(cx + r, cy, r, math.radians(10), math.radians(170)); c.stroke()

    def mouth_open(s, cx, cy, w=34, h=30, tongue=True):
        c = s.c
        path = s.blob([(cx - w / 2, cy), (cx, cy - 4), (cx + w / 2, cy), (cx + w * 0.3, cy + h * 0.7), (cx, cy + h), (cx - w * 0.3, cy + h * 0.7)], 0.9)
        c.new_path(); path(c); c.set_source_rgb(*rgb('#7a2f45')); c.fill()
        if tongue:
            c.save(); c.new_path(); path(c); c.clip()
            c.new_path(); s.ell(cx, cy + h * 0.85, w * 0.36, h * 0.42)(c); c.set_source_rgb(*rgb('#ff8ea4')); c.fill()
            c.restore()

    def whiskers(s, cx, cy, spread=150, a=0.35):
        c = s.c; c.set_source_rgba(*rgb('#6a5a70'), a); c.set_line_width(3)
        for k in (-1, 1):
            for dy, ang in ((-8, -6), (6, 4)):
                c.new_path(); c.move_to(cx + k * spread * 0.55, cy + dy)
                c.curve_to(cx + k * spread * 0.75, cy + dy + ang - 3, cx + k * spread * 0.9, cy + dy + ang, cx + k * spread, cy + dy + ang * 2); c.stroke()

    def sparkle(s, x, y, r, color='#fff6c8', a=0.95):
        c = s.c; c.new_path()
        for i in range(8):
            ang = i * math.pi / 4; rr = r if i % 2 == 0 else r * 0.28
            p = (x + rr * math.cos(ang), y + rr * math.sin(ang))
            (c.move_to if i == 0 else c.line_to)(*p)
        c.close_path(); c.set_source_rgba(*rgb(color), a); c.fill()

    def save(s, out, maxdim=360):
        buf = s.surf.get_data(); W, H = s.W, s.H
        im = Image.frombuffer('RGBA', (W, H), bytes(buf), 'raw', 'BGRA', 0, 1)
        # cairo is premultiplied: un-premultiply
        import numpy as np
        a = np.asarray(im).astype(np.float32)
        al = a[..., 3:4] / 255.0
        a[..., :3] = np.where(al > 0, a[..., :3] / np.maximum(al, 1e-6), 0)
        im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
        bb = im.getbbox(); im = im.crop(bb)
        sc = maxdim / max(im.size)
        im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
        im.save(out, 'WEBP', quality=90, method=6)
        return im
