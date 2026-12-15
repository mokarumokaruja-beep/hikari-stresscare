import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import cat, others, specs
from PIL import Image
IMG = sys.argv[1]
def md(name):
    p = os.path.join(IMG, name + '.webp'); return max(Image.open(p).size) if os.path.exists(p) else 360
jobs = []
for p in ('belly-up', 'happy', 'play', 'sit', 'sleep', 'stretch'): jobs.append(('mew_' + p, specs.MEW, p))
mt = dict(specs.MEW); mt.update(specs.MEW_THAI); jobs.append(('mew_thai-outfit', mt, 'sit'))
for p in ('belly-up', 'happy', 'play-ball', 'sit', 'sleep', 'walk'): jobs.append(('pip_' + p, specs.PIP, p))
jobs += [('bunny_idle', specs.BUNNY, 'idle'), ('bunny_sleep', specs.BUNNY, 'sleep')]
for k, v in specs.VCAT.items():
    sp = dict(v); sp.setdefault('white', specs.W)
    if k == 'festival': sp.update(specs.FESTIVAL_EXTRAS)
    jobs.append(('vcat_' + k, sp, 'sit'))
for k, v in specs.VDOG.items(): jobs.append(('vdog_' + k, v, 'idle'))
for name, sp, pose in jobs:
    cat.render(sp, pose, os.path.join(IMG, name + '.webp'), md(name))
for name in others.ALL:
    others.render(name, os.path.join(IMG, name + '.webp'), md(name))
print(len(jobs) + len(others.ALL), 'sprites')
