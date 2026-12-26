"""One function per picture. Run: python art/scenes.py [name ...]   (all pictures when no name is given)
Writes art/out/<name>.webp, ready to use as a game's kapak.webp."""
from kit import *
from finish import finish
import os, sys, time
def basket():
    reset('#3a1230', .7); floor('#c9702e', .3); lights((0, 0, 1.6), k=1100, r=1700)
    for x in (-3.4, 0, 3.4): box((x, 1, .011), (.07, 9, .01), '#fff2dc', bevel=0)
    crowd(6, -9, 9, .6, 5); sun((-1.2, 13, 5.2), 2.6, '#ff8a2a', 2.2)
    cyl((3.5, 1.4, 2), .12, 4, '#2a2436'); box((3.1, 1.3, 3.75), (.14, 1.9, 1.3), mat('#ffffff', .2, coat=1), bevel=.04); box((3.01, 1.3, 3.55), (.04, .8, .6), '#ff5a1a', bevel=.01)
    ring((2.45, 1.3, 3.3), .5, .055, mat('#ff4a12', .3))
    for i in range(12):
        a = i*math.pi/6; rod((2.45+.5*math.cos(a), 1.3+.5*math.sin(a), 3.3), (2.45+.3*math.cos(a+.5), 1.3+.3*math.sin(a+.5), 2.62), .02, mat('#ffffff', .6))
    kid((-.55, .7, .95), 50, '#ff6a1a', arms=(20, -25), out=(158, 40), legs=(-45, 50), lean=0, band='#ffffff', mouth='open', s=1.12)
    kid((1.35, .5, .15), -50, '#2f7bff', '#9a6644', '#140d0c', arms=(15, 15), out=(150, 150), legs=(25, -30), mouth='open', s=1.12)
    basketball((-1.05, -.1, 4.12), .4); cam((.6, -8.9, 1.8), (.65, .8, 2.25), 48)
def kafa():
    reset('#123a5a', .8); floor('#3fae4a', .7); lights((0, 0, 1.3), rim='#ffc090', k=1300, r=1300)
    for i in range(-6, 7, 2): box((i*1.5, 6, .008), (1.5, 30, .01), mat('#4cc257', .7), bevel=0)
    crowd(7, -9, 9, .8, 4, ('#ff7a2a', '#ffd23a', '#2f7bff', '#ffffff', '#e84a3a'), 3)
    for sx in (-1, 1): rod((sx*3.7, 1.5, 0), (sx*3.7, 1.5, 2.6), .09, '#ffffff'); rod((sx*3.7, -.3, 0), (sx*3.7, -.3, 2.6), .09, '#ffffff'); rod((sx*3.7, 1.5, 2.6), (sx*3.7, -.3, 2.6), .09, '#ffffff')
    kid((-1.75, .4, .25), 58, '#ff6a1a', s=1.3, arms=(50, -40), out=(30, 30), legs=(-30, 45), mouth='open', lean=0)
    kid((1.75, .4, .0), -58, '#7a3cff', '#f7cda8', '#e8a62a', s=1.3, arms=(-40, 50), out=(30, 30), legs=(40, -25), mouth='open')
    soccer((0, .1, 2.75), .5, (20, 30, 10)); cam((0, -8.4, 1.8), (0, .4, 1.62), 50)
def boks():
    reset('#4a0f1a', .7); floor('#e9d3b8', .5, 0, 12); floor('#1a0c18', .8, -.6); lights((0, 0, 1.5), rim='#ffc090', k=1200, r=1900)
    for sx in (-1, 1): box((sx*4, 3.4, 1.2), (.34, .34, 2.9), '#ff6a1a', bevel=.1)
    for z, c in ((.8, '#ffffff'), (1.5, '#ff4a2a'), (2.2, '#ffffff')): rod((-4, 3.4, z), (4, 3.4, z), .065, c)
    crowd(6.5, -9, 9, -.2, 5, ('#7a2030', '#a8341f', '#5a1a3a', '#c8603a'), 5); [sun((x, 12, 5.6), .34, '#ffd9a0', 9) for x in (-4, -1.3, 1.3, 4)]
    kid((-1.15, 0, 0), 64, '#e8301f', gloves='#ff3a22', arms=(100, 60), out=(0, -8), legs=(-18, 28), pants='#e8301f', s=1.3, mouth='open', lean=0)
    kid((1.3, .1, 0), -66, '#2a62ff', '#8a5a3c', '#140d0c', gloves='#2a7bff', arms=(75, 95), out=(-6, 5), legs=(25, -20), pants='#2a62ff', s=1.3)
    ball((.18, -.15, 1.88), .2, mat('#ffd23a', emit=1.1)); [rod((.18+.3*math.cos(a), -.2, 1.88+.3*math.sin(a)), (.18+.56*math.cos(a), -.2, 1.88+.56*math.sin(a)), .045, mat('#ffb02a', emit=1.1)) for a in [i*math.pi/4 for i in range(8)]]
    cam((0, -8.2, 1.9), (0, .3, 1.55), 52)
def tankd():
    reset('#e08a4a', .8); floor('#d9984f', .9); lights((0, 0, 1), rim='#ffd08a', k=1500, r=1300); sun((0, 40, 7), 6, '#ffe0a0', 2.2)
    r = random.Random(4)
    for i in range(16): x = r.uniform(-16, 16); h = r.uniform(1.5, 5); box((x, r.uniform(13, 24), h/2), (r.uniform(2, 4), 2, h), mat(r.choice(['#b8602f', '#a8502a', '#c8763f']), .9), (0, 0, r.uniform(-10, 10)), .15)
    for x, y in ((-4.6, 4), (4.9, 3.2), (.2, 5)): cyl((x, y, .7), .2, 1.4, mat('#3f8f4a', .7), n=16); rod((x, y, .8), (x+.5, y, .8), .13, mat('#3f8f4a', .7)); rod((x+.5, y, .75), (x+.5, y, 1.3), .13, mat('#3f8f4a', .7))
    tank((-1.95, .7, 0), 62, '#3fb85a', '#1f7a3f', 1.0, 10); tank((2.05, .5, 0), -62, '#ff4a2a', '#a8241a', 1.0, 10)
    q = empty((-.1, -.3, 2.05), rot=(0, 96, 0)); cyl((0, 0, 0), .15, .42, mat('#3a3a48', .25, .7), bevel=.03, par=q); ball((0, 0, .2), .15, mat('#ffd23a', .3), (1, 1, 1.5), q)
    [ball((-.42-.24*i, -.3, 2.03-.035*i*i), .16-.02*i, mat('#ffb03a' if i < 2 else '#fff0d8', .9, emit=.6 if i < 2 else .1)) for i in range(5)]
    cam((0, -8.8, 2.7), (0, .5, 1.12), 47)
def track(kerb=True):
    floor('#3f9a4a', .9); box((0, 20, .01), (7.2, 80, .02), mat('#3a3a4a', .7), bevel=0)
    for i in range(-4, 20): box((0, i*2.4, .03), (.16, 1.2, .01), '#ffffff', bevel=0); [box((sx*3.75, i*1.2-3, .05), (.5, 1.2, .1), '#ffffff' if i % 2 else '#ff3a22', bevel=.02) for sx in (-1, 1)]
def pist():
    reset('#ff9a5a', .75); track(); lights((0, 0, .8), rim='#ffc090', k=1300, r=1600); sun((0, 60, 6), 7, '#ffe2a0', 2.4)
    for i in range(9): [tree((sx*(5.4+(i % 3)*.9), 3+i*3.1, 0), 1.5, '#2a7a4a') for sx in (-1, 1)]
    for sx in (-1, 1): cyl((sx*4.3, 9, 2), .14, 4, '#e8e8f0')
    box((0, 9, 3.9), (9, .3, 1.1), '#ff5a1a', bevel=.06); [box((-4+i*.5, 8.82, 4.15-(j*.5)), (.5, .02, .5), '#ffffff' if (i+j) % 2 else '#17171f', bevel=0) for i in range(17) for j in range(2)]
    racer((-1.0, -.3, 0), 14, '#ff4a1a', '#ffd23a', 1.12, (0, -2)); racer((1.95, 3.1, 0), 8, '#2f7bff', '#ffffff', 1.05); racer((-2.2, 6.2, 0), 4, '#ffc02a', '#17171f', 1)
    cam((.5, -6.8, 2.1), (.1, .8, .8), 40)
def dag():
    reset('#ff8a5a', .7); lights((0, 0, 1.5), rim='#ffc090', k=1300, r=1500); sun((3.2, 30, 5.2), 4.2, '#ffe8b0', 2.4)
    f = lambda x: .55*math.sin(x*.55+.4)+.16*x
    for i in range(-30, 31):
        x = i*.42; z = f(x); a = -math.degrees(math.atan(.55*.55*math.cos(x*.55+.4)+.16)); box((x, 0, z-.12), (.5, 3.4, .3), mat('#7ed03a', .7), (0, a, 0), .05); box((x, .05, z-2.4), (.45, 3.2, 4.4), mat('#8a4a2a' if i % 2 else '#7a3f24', .9), bevel=.02)
    for i, (y, c, k) in enumerate(((9, '#a8446a', 1), (15, '#c8605a', 1.5))):
        for j in range(-7, 8): cyl((j*3+i, y, -.5), 2.5*k, 5.5*k*(.7+.3*math.sin(j*2.1+i)), mat(c, 1), n=5, r2=.2, bevel=0)
    e = empty((-.1, 0, f(-.1)+.62), rot=(0, -17, 0)); b = mat('#ff4a1a', .2, coat=1)
    box((0, 0, .42), (2.3, 1.1, .42), b, bevel=.16, par=e); box((-.55, 0, .82), (1.0, 1.06, .5), b, bevel=.16, par=e); box((.78, 0, .68), (.75, .95, .22), mat('#ffd23a', .3), bevel=.08, par=e)
    for y in (-.5, .5): rod((.2, y, .6), (-.05, y, 1.72), .06, mat('#22253a', .4), e); rod((-.05, y, 1.72), (-.95, y, 1.72), .06, mat('#22253a', .4), e); rod((-.95, y, 1.72), (-1.0, y, .9), .06, mat('#22253a', .4), e)
    k = kid((-.32, 0, .3), 90, '#2f7bff', helmet='#ffffff', s=.66, arms=(70, 70)); k.parent = e
    for x in (-.82, .86):
        for y in (-.68, .68): cyl((x, y, .02), .58, .42, mat('#17171d', .75), (90, 0, 0), .1, e); cyl((x, y*1.03, .02), .3, .42, mat('#ffd23a', .3, .3), (90, 0, 0), .03, e); [box((x+.57*math.cos(q), y, .02+.57*math.sin(q)), (.14, .44, .14), mat('#17171d', .75), (0, -math.degrees(q), 0), .03, e) for q in [t*math.pi/6 for t in range(12)]]
    for i, x in enumerate((2.1, 2.8, 3.5)): coin((x, -.3, f(x)+1.25+.1*i), .27, 25)
    r = random.Random(2); [ball((-1.7-r.random()*1.1, -.3+r.random()*.6, f(-2)+.3+r.random()*.7), .1+.16*r.random(), mat('#e8b080', 1)) for _ in range(12)]
    cam((.9, -8.6, 2.5), (.75, 0, 1.0), 48)
def penalti():
    reset('#0f2f5a', .8); floor('#38a848', .8); lights((0, 1, 1.3), rim='#ffc090', k=1500, r=1500)
    for i in range(6): box((0, i*3-1, .008), (40, 1.5, .01), mat('#46bd56', .8), bevel=0)
    crowd(8.2, -10, 10, 1, 5, ('#ff7a2a', '#ffd23a', '#e84a3a', '#ffffff', '#2f7bff'), 8); w = mat('#ffffff', .3)
    rod((-3.5, 4, 0), (-3.5, 4, 2.8), .1, w); rod((3.5, 4, 0), (3.5, 4, 2.8), .1, w); rod((-3.6, 4, 2.8), (3.6, 4, 2.8), .1, w)
    n = mat('#dfe6f5', .8); [rod((-3.5+i*.5, 5.4, 0), (-3.5+i*.5, 5.0, 2.8), .014, n) for i in range(15)]; [rod((-3.5, 5.4-i*.06, i*.47), (3.5, 5.4-i*.06, i*.47), .014, n) for i in range(7)]
    k = kid((1.75, 3.2, .75), 0, '#ffc02a', arms=(10, 10), out=(168, 150), legs=(-10, 25), gloves='#ff5a1a', pants='#17171f', mouth='open', s=1.3, tilt=-52)
    soccer((-1.55, .6, 1.75), .55, (10, 40, 20))
    cam((-.1, -6.4, 1.3), (0, 3, 1.5), 42)
def okcu():
    reset('#2a1a5a', .8); floor('#4a3a8a', .8); lights((0, 0, 1.4), rim='#ffc090', k=1300, r=1700); sun((-4, 28, 7), 3.6, '#ffd9a0', 2.4)
    [tree((x, 8+abs(x)*.5, 0), 2.2, c) for x, c in ((-8, '#4a3aa8'), (-5.4, '#3a2f8a'), (-2.6, '#4a3aa8'), (.6, '#3a2f8a'), (3.4, '#4a3aa8'), (6.4, '#3a2f8a'))]
    e = empty((2.0, .3, 1.6), rot=(0, 0, -58))
    for i, c in enumerate(('#ffffff', '#ff3a22', '#ffffff', '#ff3a22', '#ffd23a')): cyl((0, -.1-.05*i, 0), 1.35-.27*i, .14, mat(c, .4), (90, 0, 0), .02, e)
    [rod((2.0+q, .9, 0), (2.0+q*.4, .5, 1.8), .09, mat('#8a5a34', .7)) for q in (-.8, .8)]
    kid((-2.0, .2, 0), 68, '#2fae5a', hair='#c8601f', arms=(90, 88), out=(0, 0), legs=(-12, 16), pants='#5a3a24', s=1.25)
    o = mat('#c8702a', .4); b = [(-.62+.42*math.cos(t), -.35, 1.42+1.05*math.sin(t)) for t in [(-80+i*16)*math.pi/180 for i in range(11)]]; [rod(b[i], b[i+1], .055, o) for i in range(10)]; rod(b[0], b[-1], .014, '#ffffff')
    for p, q in (((-1.0, -.4, 1.42), (.6, -.4, 1.46)),): rod(p, q, .035, mat('#f0dcc0', .5))
    cyl((.68, -.4, 1.462), .1, .26, mat('#e8e8f0', .2, .7), (0, 90, 0), 0, r2=0); a = empty((1.55, -.1, 1.72), rot=(0, 0, 0)); rod((1.62, -.05, 1.66), (.98, -.75, 1.75), .035, mat('#f0dcc0', .5)); [box((.98, -.75, 1.75), (.26, .02, .16), '#ff5a1a', (90*i, 0, 48), .005) for i in (0, 1)]
    cam((0, -8, 2.0), (0, .3, 1.42), 50)
def golf():
    reset('#1f9ab8', .8); lights((0, 0, .6), rim='#ffd08a', k=1500, r=1100); g = mat('#6fd04a', .8); s = mat('#b8743f', .9)
    for i, (r, h, z) in enumerate(((3.3, .5, -.25), (3.1, .7, -.8), (2.5, .8, -1.5), (1.6, .8, -2.2), (.8, .7, -2.9))): cyl((0, 0, z), r, h, g if i == 0 else s, bevel=.12, n=12)
    cyl((1.35, .5, .001), .3, .04, mat('#0f2a18', .9), bevel=0); rod((1.35, .5, 0), (1.35, .5, 2.2), .045, '#ffffff'); box((1.78, .5, 1.92), (.85, .05, .5), '#ff4a1a', (0, 0, 8), .02)
    ball((-1.05, -1.4, .3), .3, mat('#ffffff', .35, coat=.4)); [ball((-.55+i*.42, -1.05+i*.33, .04), .07, mat('#ffffff', emit=1.2), (1, 1, .3)) for i in range(5)]
    [tree(p, .95, '#2f9a5a') for p in ((-1.9, 1.3, 0), (-1.1, 2.0, 0), (2.4, 1.7, 0))]; box((-.2, 1.0, .2), (1.5, .3, .4), '#ff9a3a', (0, 0, 14), .08)
    [ball((x, y, z), r, mat('#ffffff', 1), (1.6, 1, .8)) for x, y, z, r in ((-4.6, 6, 1.2, .8), (-3.8, 6, 1.4, .6), (4.8, 7, 2.6, .9), (4, 7, 2.4, .6))]
    cam((-.3, -9.2, 4.0), (.05, .1, -.35), 40)
def hokey():
    reset('#0b1236', .6); lights((0, 0, .5), key='#cfe0ff', rim='#ffc090', fill='#5a7bff', k=1000, r=900); floor('#0a0f2a', .4, -2)
    box((0, 1, -.1), (5.4, 8.6, .2), mat('#16286e', .35), bevel=.05); o = mat('#ff7a1c', emit=1.1); b = mat('#2ab8ff', emit=1.1)
    box((0, 1, .012), (5, .07, .012), o, bevel=0); ring((0, 1, .012), .95, .035, o)
    for x in (-2.75, 2.75): box((x, 1, .14), (.22, 8.8, .5), mat('#e8ecff', .2, coat=1), bevel=.09); box((x*.955, 1, .2), (.03, 8.6, .07), b if x < 0 else o, bevel=0)
    box((0, 5.4, .14), (5.7, .22, .5), mat('#e8ecff', .2, coat=1), bevel=.09)
    def mallet(p, c, k=1): e = empty(p, s=k); m = mat(c, .2, coat=1); cyl((0, 0, .14), .56, .26, m, bevel=.08, par=e); cyl((0, 0, .27), .4, .1, mat('#ffffff', .3), bevel=.03, par=e); cyl((0, 0, .5), .2, .55, m, bevel=.1, par=e); ball((0, 0, .8), .25, m, par=e)
    mallet((-1.05, -1.6, 0), '#ff4a1a', 1.35); mallet((1.0, 3.2, 0), '#2a7bff', 1.35); cyl((.35, .25, .1), .42, .16, mat('#ffd23a', emit=.5), bevel=.05); [cyl((.35-.24*i, .25-.33*i, .03), .34-.05*i, .02, mat('#ffa02a', emit=.8-.2*i), bevel=0) for i in range(1, 4)]
    cam((-.2, -6.4, 4.2), (0, .75, .05), 42)
def blok():
    reset('#241a70', .9); floor('#2e2490', .6); lights((0, 0, 1.3), rim='#ffc090', k=1200, r=1500)
    C = {'o': '#ff7a1c', 'b': '#2f8bff', 'g': '#3fc85a', 'y': '#ffc82a', 'p': '#b04aff', 'r': '#ff3a3a'}
    def cube(x, z, c, y=0, r=(0, 0, 0)): box((x, y, z), (.96, .96, .96), mat(C[c], .18, coat=1), r, .13)
    for j, row in enumerate(('bbgyyroo', 'bgg.yrro', '.g...r..')):
        for i, c in enumerate(row): c != '.' and cube(i-3.5, j+.5, c)
    e = [(-.5, 0), (.5, 0), (-.5, 1), (-.5, 2)]
    for x, z in ((0, 0), (1, 0), (2, 0), (1, 1)): cube(-1.45+x*1.0+.15, 3.75+z, 'p', -.1, (0, 0, 0))
    [box((x, .2, 3.3-.35*k), (.06, .05, .5), mat('#d8a8ff', emit=2), bevel=.01) for x in (-1.7, .1, 1.1) for k in (0,)]
    cam((2.6, -11.4, 4.4), (.15, 0, 2.55), 46)
def yilan():
    reset('#0f6a5a', .8); lights((0, 0, .5), rim='#ffc090', k=1200, r=1100)
    for i in range(-7, 8):
        for j in range(-5, 8): box((i*1.0, j*1.0, -.1), (.98, .98, .2), mat('#2fae7a' if (i+j) % 2 else '#28a070', .6), bevel=.04)
    p = [(-3.4+.16*i, .6+1.15*math.sin(i*.17)) for i in range(34)]
    for i, (x, y) in enumerate(p[:-1]): ball((x, y, .4), .42 if i > 6 else .2+.03*i, mat('#ff8a1c' if (i//3) % 2 else '#ffb42a', .25, coat=.8))
    x, y = p[-1]; ball((x+.22, y-.05, .56), .64, mat('#ff7a1c', .25, coat=.8), (1.12, 1, .88))
    for q in (-.3, .3): ball((x+.45, y-.2+q, 1.02), .22, mat('#ffffff', .2, coat=1)); ball((x+.57, y-.31+q, 1.06), .12, mat('#17101a', .1))
    rod((x+.8, y-.1, .42), (x+1.2, y-.2, .4), .05, '#ff2a3a'); ball((2.95+.3, -1.5, .5), .5, mat('#ff2a2a', .15, coat=1), (1, 1, .92)); rod((3.25, -1.5, .9), (3.33, -1.5, 1.2), .05, '#6a4028'); ball((3.5, -1.5, 1.12), .2, mat('#4fd04a', .5), (1.2, .5, .5))
    cam((.2, -8.0, 5.4), (.3, -.05, .1), 43)
def zipla():
    reset('#5a2a9a', .8); lights((0, 0, 1.8), rim='#ffc090', k=1300, r=1700); sun((1.6, 26, 5), 4.4, '#ffb05a', 1.9)
    def isl(x, y, z, w): 
        for i in range(w): box((x+i*.9, y, z), (.9, 1.1, .34), mat('#7ed03a', .7), bevel=.07); box((x+i*.9, y, z-.45), (.88, 1.04, .6), mat('#8a4a2a', .9), bevel=.06)
    isl(-3.4, 0, 0, 3); isl(1.5, 0, 1.2, 3); isl(-2.8, 1.5, 3.3, 2); isl(-6, 9, 3, 3); isl(4.2, 9, 5, 2)
    kid((-.25, -.1, 1.2), 48, '#ff5a1a', hair='#5a2a14', arms=(20, 60), out=(155, 30), legs=(60, -35), mouth='open', s=1.12, band='#ffd23a')
    [coin((x, -.1, z), .32, 20) for x, z in ((1.55, 2.25), (2.4, 2.35), (3.25, 2.25))]; box((-2.4, 0, .58), (.7, .7, .7), '#ffc02a', bevel=.12)
    [cyl((-3.1+i*.0, -.1, .4), .26, .5, mat('#e8e8f0', .2, .7), r2=0, bevel=0) for i in range(1)]
    cam((0, -9, 2.2), (.1, 0, 2.05), 45)
def voley():
    reset('#2ab8d8', .8); floor('#f0cc88', .95); lights((0, 0, 1.4), rim='#ffe0b0', k=1600, r=900)
    box((0, 26, .3), (90, 22, .1), mat('#1f9ad0', .1), bevel=0); sun((4, 60, 13), 5, '#fff0c0', 2.6)
    rod((0, -1.6, 0), (0, -1.6, 2.0), .1, '#ff5a1a'); rod((0, 3, 0), (0, 3, 2.0), .1, '#ff5a1a'); [rod((0, -1.6, z), (0, 3, z), .035 if z in (1.95, 1.0) else .016, '#ffffff') for z in (1.0, 1.24, 1.48, 1.72, 1.95)]; [rod((0, -1.6+.3*i, 1.0), (0, -1.6+.3*i, 1.95), .014, '#ffffff') for i in range(16)]
    kid((-1.85, .3, .9), 50, '#ff6a1a', arms=(15, -20), out=(155, 40), legs=(-40, 35), mouth='open', s=1.2, pants='#ffffff'); kid((1.9, .5, 0), -60, '#1fae8a', '#a8704a', '#1a1010', arms=(15, 15), out=(145, 145), legs=(20, -15), s=1.2, pants='#ffffff')
    ball((-.75, 0, 3.55), .46, mat('#ffffff', .4)); [ring((-.75, 0, 3.55), .455, .05, mat(c, .4), r) for c, r in (('#ff7a1c', (90, 0, 30)), ('#2f7bff', (30, 60, 0)), ('#ffd23a', (60, -50, 0)))]
    for x, y in ((-6.4, 9), (6.6, 10)):
        q = [(x+.12*i*i*.12, y, i*.7) for i in range(8)]; [rod(q[i], q[i+1], .17, mat('#a8703f', .9)) for i in range(7)]; [box((q[-1][0]+.8*math.cos(a), y+.8*math.sin(a), 4.9), (1.9, .45, .1), mat('#2f9a4a', .7), (0, 22, math.degrees(a)), .04) for a in [k*math.pi/3.5 for k in range(7)]]
    cam((-3.4, -8.4, 1.8), (.05, .3, 1.95), 46)
def uzay():
    reset('#0a0820', .5); lights((0, 0, 1), key='#dfe6ff', rim='#ffc090', k=1200, r=1900); r = random.Random(6)
    [ball((r.uniform(-16, 16), 24, r.uniform(-9, 11)), r.uniform(.03, .08), mat('#ffffff', emit=1)) for _ in range(120)]
    ball((5, 18, 6), 4.4, mat('#ff7a2a', .8, emit=.25)); ring((5, 18, 6), 6.3, .25, mat('#ffc88a', .6, emit=.4), (70, 18, 0))
    e = empty((-1.0, 0, .75), rot=(20, 38, -20)); w = mat('#f2f4ff', .2, coat=1); o = mat('#ff5a1a', .2, coat=1)
    ball((0, 0, .3), .72, w, (1, 1, 1.9), e); cyl((0, 0, 1.5), .42, .62, o, r2=.02, bevel=0, par=e); cyl((0, -.62, .55), .3, .2, mat('#ffb02a', .3), (90, 0, 0), .05, e); cyl((0, -.7, .55), .22, .14, mat('#2ab8ff', .05, emit=.6), (90, 0, 0), .03, e)
    [box((.78*math.cos(a), .78*math.sin(a), -.62), (.75, .13, .85), o, (0, 24, math.degrees(a)), .05, e) for a in (0, 2.09, 4.19)]; cyl((0, 0, -1.1), .4, .3, mat('#3a3a4a', .4), bevel=.05, par=e)
    cyl((0, 0, -1.95), .4, 1.5, mat('#ffb02a', emit=1), (180, 0, 0), 0, e, r2=0)
    for x, y, z, s in ((2.1, .5, -.2, .85), (3.0, 2.5, 2.4, .6), (-3.4, 2, 2.2, .7), (.9, 3, -1.5, .6)):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=s, location=(x, y, z)); q = bpy.context.object
        for v in q.data.vertices: v.co *= 1+.16*math.sin(v.co.x*7+x)*math.cos(v.co.y*6+z)+.1*math.sin(v.co.z*9)
        q.data.materials.append(mat('#8a6a8a', .95))
    cam((0, -8.6, .9), (.05, 0, .72), 48)
ALL = dict(basket=basket, kafa=kafa, boks=boks, tank=tankd, pist=pist, dag=dag, penalti=penalti, okcu=okcu, golf=golf, hokey=hokey, blok=blok, yilan=yilan, zipla=zipla, voley=voley, uzay=uzay)
if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out'); os.makedirs(out, exist_ok=True)
    for name in sys.argv[1:] or ALL:
        ALL[name](); png = f'{out}/{name}.png'; shoot(png, scale=2, samples=64); print(name, finish(png, f'{out}/{name}.webp'), 'bytes')
