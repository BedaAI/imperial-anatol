"""Draws the site's pixel art. Run from the project root: python3 tools/make_art.py"""
import math, random
from PIL import Image, ImageDraw
OUT = "public/img/"
def hx(s): return tuple(int(s[i:i+2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(round(a[i] + (b[i]-a[i])*t) for i in range(3))
BAYER = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]

# ---------- skyline ----------
W, H, SEA = 480, 230, 188
random.seed(7)
im = Image.new("RGB", (W, H)); px = im.load()
sky = [hx(c) for c in ("#15172b","#1a2450","#1f3b7c","#2a5f9c","#3f92a8","#8fc0ae","#f1d58a")]
for y in range(SEA):
    p = (y/SEA)**1.15*(len(sky)-1)
    for x in range(W):
        i = min(int(p + (BAYER[y%4][x%4]/16-.5)*.9 + .5) if p > 0 else 0, len(sky)-1)
        px[x, y] = sky[max(i, 0)]
for _ in range(110):
    x, y = random.randrange(W), random.randrange(int(SEA*.5))
    px[x, y] = random.choice([hx("#c9d6ea"), hx("#7f93c4"), hx("#fed83d")])
d = ImageDraw.Draw(im)

def dome(cx, base, r, c, hi, sh, squash=.82):
    for x in range(-r, r+1):
        h = int(math.sqrt(max(r*r-x*x, 0))*squash)
        col = hi if x < -r*.35 else sh if x > r*.4 else c
        d.line([(cx+x, base-h), (cx+x, base)], fill=col)
def finial(cx, y, g, n=5):
    # a crescent, open to the sky
    d.line([(cx, y-n+2), (cx, y)], fill=g); d.point([(cx-1, y-n), (cx-1, y-n+1), (cx+1, y-n), (cx+1, y-n+1)], fill=g)
def minaret(x, base, top, c, hi, sh, g, w=4):
    d.rectangle([x, top, x+w-1, base], fill=c); d.line([(x, top), (x, base)], fill=hi); d.line([(x+w-1, top), (x+w-1, base)], fill=sh)
    for k in (.18, .42):
        y = int(top+(base-top)*k); d.rectangle([x-1, y, x+w, y+1], fill=hi); d.line([(x-1, y+2), (x+w, y+2)], fill=sh)
    for i in range(11):
        half = (w/2)*(1-i/11); d.line([(round(x+w/2-half), top-i), (round(x+w/2+half-1), top-i)], fill=sh)
    finial(x+w//2, top-10, g, 4)
def mosque(cx, base, s, P):
    c, hi, sh, g, win = P
    R = int(26*s)
    for sx in (-1, 1):
        minaret(cx+sx*int(50*s)-2, base, base-int(98*s), c, hi, sh, g)
        minaret(cx+sx*int(33*s)-2, base, base-int(80*s), c, hi, sh, g, 3)
    d.rectangle([cx-int(44*s), base-int(22*s), cx+int(44*s), base], fill=c)
    d.rectangle([cx+int(20*s), base-int(22*s), cx+int(44*s), base], fill=sh)
    for k in (-34, -20, 20, 34): dome(cx+int(k*s), base-int(22*s), int(8*s), c, hi, sh)
    d.rectangle([cx-int(30*s), base-int(36*s), cx+int(30*s), base-int(20*s)], fill=c)
    d.rectangle([cx+int(12*s), base-int(36*s), cx+int(30*s), base-int(20*s)], fill=sh)
    for k in (-20, 20): dome(cx+int(k*s), base-int(36*s), int(12*s), c, hi, sh)
    d.rectangle([cx-R+3, base-int(48*s), cx+R-3, base-int(34*s)], fill=c)
    dome(cx, base-int(48*s), R-2, c, hi, sh); finial(cx, base-int(48*s)-int((R-2)*.82), g, 7)
    for x in range(cx-R+6, cx+R-5, 5): d.rectangle([x, base-int(46*s), x+1, base-int(42*s)], fill=win)
    for x in range(cx-int(40*s), cx+int(40*s), 7): d.rectangle([x, base-int(15*s), x+2, base-int(6*s)], fill=win); d.point((x+1, base-int(15*s)-1), fill=win)
def houses(x0, x1, base, lo, hi_, cols, roof, win, seed):
    r = random.Random(seed); x = x0
    while x < x1:
        w, h = r.randint(9, 17), r.randint(lo, hi_); c = r.choice(cols)
        d.rectangle([x, base-h, x+w, base], fill=c)
        for i in range(4): d.line([(x-1+i*2, base-h-i), (x+w+1-i*2, base-h-i)], fill=roof if i else mix(roof, (0,0,0), .25))
        for wx in range(x+2, x+w-1, 4):
            for wy in range(base-h+4, base-3, 7):
                if r.random() < .55: d.rectangle([wx, wy, wx+1, wy+2], fill=win)
        x += w+r.randint(0, 2)

gold = hx("#fed83d")
far = (hx("#4d83a3"), hx("#5f97b0"), hx("#437394"), hx("#8fc0ae"), hx("#8fc0ae"))
for x in range(W):                                   # far hills
    h = int(20+9*math.sin(x/43)+5*math.sin(x/17+1)); d.line([(x, SEA-h), (x, SEA)], fill=hx("#4a7f9f"))
mosque(70, SEA-24, .55, far); mosque(420, SEA-22, .5, far)
for x in range(W):                                   # middle hill
    h = int(30*math.exp(-((x-300)/120)**2)+8+3*math.sin(x/11)); d.line([(x, SEA-h), (x, SEA)], fill=hx("#28497a"))
houses(0, 200, SEA-8, 10, 20, [hx("#2c4d80"), hx("#325689")], hx("#253f6e"), hx("#e8c86a"), 3)
near = (hx("#2b3a63"), hx("#4a5f92"), hx("#1d2747"), gold, hx("#ffe88a"))
mosque(300, SEA-22, 1.12, near)
houses(172, 246, SEA-6, 12, 24, [hx("#27355c"), hx("#2e3f6b")], hx("#7c3330"), hx("#fed83d"), 5)
houses(362, 480, SEA-6, 12, 26, [hx("#27355c"), hx("#2e3f6b")], hx("#7c3330"), hx("#fed83d"), 9)
# Galata-like round tower
d.rectangle([128, SEA-70, 146, SEA], fill=hx("#2b3a63")); d.rectangle([140, SEA-70, 146, SEA], fill=hx("#1d2747")); d.line([(128, SEA-70), (128, SEA)], fill=hx("#4a5f92"))
d.rectangle([126, SEA-72, 148, SEA-68], fill=hx("#4a5f92"))
for i in range(20): d.line([(127+i*.5, SEA-73-i), (147-i*.5, SEA-73-i)], fill=hx("#7c3330") if i < 19 else gold)
finial(137, SEA-92, gold, 5)
for y in (SEA-60, SEA-44, SEA-28): [d.rectangle([x, y, x+1, y+4], fill=gold) for x in (132, 137)]
# sea walls
wall, wl, ws = hx("#1b2138"), hx("#39456d"), hx("#12162a")
d.rectangle([0, SEA-13, W, SEA+1], fill=wall); d.line([(0, SEA-13), (W, SEA-13)], fill=wl)
for x in range(0, W, 6): d.rectangle([x, SEA-16, x+3, SEA-13], fill=wall); d.line([(x, SEA-16), (x+3, SEA-16)], fill=wl)
for x in range(18, W, 58):
    d.rectangle([x, SEA-27, x+15, SEA+1], fill=wall); d.rectangle([x+11, SEA-27, x+15, SEA+1], fill=ws)
    for k in range(x-1, x+16, 5): d.rectangle([k, SEA-30, k+2, SEA-27], fill=wall)
    d.line([(x, SEA-27), (x+15, SEA-27)], fill=wl); d.rectangle([x+6, SEA-20, x+7, SEA-15], fill=gold)
# water: flipped city, darkened and broken up
px = im.load(); src = im.copy().load()
for y in range(SEA+2, H):
    k = y-SEA-2
    for x in range(W):
        sx = min(max(x+int(2*math.sin(y*1.7+x/19)), 0), W-1)
        c = src[sx, max(SEA-1-int(k*3.6), 0)]
        px[x, y] = mix(c, hx("#152a55"), .62 if (y+int(3*math.sin(x/23))) % 5 else .42)
r = random.Random(2)
for _ in range(150):
    y = r.randrange(SEA+4, H); x = r.randrange(W); l = r.randint(2, 8); d.line([(x, y), (x+l, y)], fill=r.choice([hx("#4f8fae"), hx("#33639a"), hx("#d9b84f")]))
def ship(x, y, s=1):
    hull, sail, sh = hx("#0f1222"), hx("#e9e6dc"), hx("#b5b9bd")
    for i in range(6*s): d.line([(x+i, y+i), (x+34*s-int(i*1.5), y+i)], fill=hull)
    for m, h in ((9*s, 20*s), (22*s, 26*s)):
        d.line([(x+m, y-h-3), (x+m, y)], fill=hull)
        for i in range(h): d.line([(x+m+1, y-h+i), (x+m+1+int(i*.45), y-h+i)], fill=sail if i % 6 else sh)
    d.rectangle([x+22*s-6, y-26*s-3, x+22*s-1, y-26*s], fill=gold)
ship(196, 209); ship(398, 204)
im.save(OUT+"skyline.png", optimize=True)

# ---------- tile (the flag's star, set in Iznik blue) ----------
T = 32; t = Image.new("RGB", (T, T), hx("#f4f6f5")); q = t.load()
cob, tur, red = hx("#1e3f8a"), hx("#2b8f95"), hx("#b23a2e")
for y in range(T):
    for x in range(T):
        a, b = abs(x-15.5), abs(y-15.5); ea, eb = 15.5-a, 15.5-b
        if a*b < 14 and a+b < 14.5: q[x, y] = cob
        if a+b < 5: q[x, y] = gold
        if ea*eb < 8 and ea+eb < 10: q[x, y] = tur
        if ea+eb < 3: q[x, y] = red
        if 15 < a+b < 17: q[x, y] = cob
t.save(OUT+"tile.png")

# ---------- vacant seat face and favicon ----------
v = Image.new("RGB", (8, 8), hx("#9d9d97")); u = v.load()
for i, row in enumerate(["33333333","32222223","32222223","20022002","22222222","22211222","22000022","12222221"]):
    for j, ch in enumerate(row): u[j, i] = [hx("#474f52"), hx("#7f827e"), hx("#a9aaa4"), hx("#5d6365")][int(ch)]
v.resize((128, 128), Image.NEAREST).save(OUT+"vacant.png")
f = Image.open(OUT+"flag.png").convert("RGB").resize((20, 40), Image.NEAREST)
c = Image.new("RGB", (40, 40), hx("#1d1d21")); c.paste(f, (10, 0)); c.resize((160, 160), Image.NEAREST).save(OUT+"icon.png")

# ---------- sample map: 512 x 512, one pixel per block ----------
N = 512; rnd = random.Random(11); g = [[rnd.random() for _ in range(66)] for _ in range(66)]
def noise(x, y, s):
    x, y = x/s, y/s; i, j = int(x), int(y); a, b = x-i, y-j; a, b = a*a*(3-2*a), b*b*(3-2*b)
    G = lambda m, n: g[n % 66][m % 66]
    return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
m = Image.new("RGB", (N, N)); p = m.load()
def height(x, y):
    strait = 372+34*math.sin(y/70)+10*math.sin(y/23)
    return min(abs(x-strait)-34, 452+16*math.sin(x/40)-y)/40 + (noise(x, y, 60)-.5)*.7 + (noise(x, y, 17)-.5)*.3
hgt = [[height(x, y) for x in range(N)] for y in range(N)]
for y in range(N):
    for x in range(N):
        e = hgt[y][x]; n = noise(x, y, 5)
        if e < 0: c = hx("#2c4fa3") if e < -.35 else hx("#3a66bd") if e < -.12 else hx("#4d80d0")
        elif e < .13: c = hx("#e3d79f")
        else:
            c = hx("#6fa03c") if noise(x+300, y, 40) < .62 else hx("#4e7d2f")
            if n > .78 and noise(x, y+200, 40) > .5: c = hx("#2f5a22")
        up = hgt[y-1][x] if y else e
        p[x, y] = mix(c, (255,255,255), .1) if e-up > .012 else mix(c, (0,0,0), .13) if e-up < -.012 else c
dm = ImageDraw.Draw(m); road = hx("#a89f8c")
for a in ([(0,250),(300,250)], [(170,70),(170,420)], [(80,150),(300,150)], [(80,350),(300,350)], [(300,150),(300,350)]): dm.line(a, fill=road, width=6)
def block(x0, y0, x1, y1, roof):
    dm.rectangle([x0+2, y0+2, x1+3, y1+3], fill=hx("#33432a")); dm.rectangle([x0, y0, x1, y1], fill=roof)
    dm.line([(x0, (y0+y1)//2), (x1, (y0+y1)//2)], fill=mix(roof, (255,255,255), .35)); dm.rectangle([x0, (y0+y1)//2+1, x1, y1], fill=mix(roof, (0,0,0), .18))
stone = hx("#8c8f92")
for a in ([(70,62),(306,62)], [(70,62),(70,428)], [(70,428),(306,428)]): dm.line(a, fill=hx("#4a4d50"), width=9); dm.line(a, fill=stone, width=6)
for x, y in [(70,62),(188,62),(306,62),(70,160),(70,330),(70,428),(188,428),(306,428)]: dm.rectangle([x-8,y-8,x+8,y+8], fill=hx("#4a4d50")); dm.rectangle([x-6,y-6,x+6,y+6], fill=stone)
block(192, 84, 282, 134, hx("#c9cdd0")); dm.ellipse([218,90,256,128], fill=hx("#2b8f95")); dm.ellipse([224,94,244,114], fill=hx("#55b4b8"))
block(92, 84, 148, 132, hx("#b23a2e")); block(196, 172, 284, 232, hx("#d9b84f"))
for x in range(200, 282, 14): dm.line([(x,172),(x,232)], fill=hx("#b23a2e"), width=5)
for y in (170, 204): [block(x, y, x+18, y+16, hx("#9c5a3c")) for x in (90, 118, 142)]
for y in (272, 306): [block(x, y, x+20, y+18, hx("#8a4a34")) for x in (90, 122)]
block(194, 274, 280, 330, hx("#6b7075")); dm.rectangle([210,286,264,318], fill=hx("#c4b48b"))
dm.rectangle([92,370,150,414], fill=hx("#c9a83a")); [dm.line([(92,y),(150,y)], fill=hx("#7f8f35")) for y in range(372, 414, 4)]
for y in (384, 404): dm.rectangle([300,y,352,y+6], fill=hx("#8a6a42"))
block(200, 372, 284, 408, hx("#7a5b3a"))
m.save(OUT+"sample-map.png", optimize=True)
