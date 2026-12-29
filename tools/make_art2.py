"""Pixel art for the redesign. Run from the project root: python3 tools/make_art2.py"""
import math, random
from PIL import Image, ImageDraw
OUT = "public/img/"
def hx(s): return tuple(int(s[i:i+2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
def lt(c, t): return mix(c, (255,255,255), t)
def dk(c, t): return mix(c, (12,12,30), t)
INK, GOLD, COB, TUR, RED = map(hx, ("#1d1d21","#fed83d","#1e3f8a","#2b8f95","#a5342a"))
WHITE, WOOD, STONE, SAND = map(hx, ("#f4f6f5","#7a5330","#74787c","#d8cba4"))
flag = Image.open(OUT+"flag.png").convert("RGB").resize((20, 40), Image.NEAREST)
flag.save(OUT+"flag-px.png")
tile = Image.open(OUT+"tile.png").convert("RGB")

class C:
    """A small drawing surface with the few shapes every scene needs."""
    def __init__(s, w, h, bg=None):
        s.im = Image.new("RGBA", (w, h), (bg+(255,)) if bg else (0,0,0,0)); s.d = ImageDraw.Draw(s.im); s.w, s.h = w, h
    def r(s, x, y, w, h, c): s.d.rectangle([x, y, x+w-1, y+h-1], fill=c)
    def p(s, x, y, c): 
        if 0 <= x < s.w and 0 <= y < s.h: s.im.putpixel((int(x), int(y)), c+(255,))
    def block(s, x, y, w, h, c, brick=True, seed=1):
        """A wall lit from the left: light edge, shaded right side, scattered bricks."""
        s.r(x, y, w, h, c); s.r(x+w-max(2, w//6), y, max(2, w//6), h, dk(c, .16)); s.r(x, y, 1, h, lt(c, .3)); s.r(x, y, w, 1, lt(c, .3))
        if brick:
            rn = random.Random(seed*97+x+y)
            for _ in range(w*h//34):
                a, b = x+rn.randrange(1, max(2, w-4)), y+rn.randrange(2, max(3, h-1)); s.r(a, b, 3, 1, dk(c, .11) if rn.random() < .6 else lt(c, .16))
    def arch(s, x, y, w, h, c, frame=None):
        """A pointed Ottoman arch filled with c."""
        if frame: s.arch(x-1, y-2, w+2, h+2, frame)
        rise = w*.62
        for i in range(w):
            t = abs((i+.5)-w/2)/(w/2); o = int(rise*(1-math.sqrt(max(0, 1-t)))); s.d.line([(x+i, y+o), (x+i, y+h-1)], fill=c)
    def dome(s, cx, base, r, c, sq=.82, fin=True):
        for x in range(-r, r+1):
            h = int(math.sqrt(max(r*r-x*x, 0))*sq); col = lt(c, .28) if x < -r*.35 else dk(c, .24) if x > r*.45 else c
            s.d.line([(cx+x, base-h), (cx+x, base)], fill=col)
        if fin: s.fin(cx, base-int(r*sq))
    def fin(s, x, y, n=5): s.d.line([(x, y-n+2), (x, y)], fill=GOLD); [s.p(a, b, GOLD) for a in (x-1, x+1) for b in (y-n, y-n+1)]
    def cren(s, x, y, w, c, step=6):
        for i in range(x, x+w-2, step): s.r(i, y-3, min(4, x+w-i), 3, c); s.r(i, y-3, min(4, x+w-i), 1, lt(c, .3))
    def roof(s, x, y, w, h, c):
        for i in range(h):
            q = int(i*(w/2-2)/h); s.d.line([(x+q, y-i), (x+w-1-q, y-i)], fill=dk(c, .18) if i % 3 == 0 else c)
    def win(s, x, y, w=3, h=6, lit=True): s.arch(x, y, w+1, h, GOLD if lit else dk(COB, .45)); 
    def tile(s, x, y, w, h):
        for i in range(w):
            for j in range(h): s.p(x+i, y+j, tile.getpixel(((i*2) % 32, (j*2) % 32)))
    def banner(s, x, y): 
        f = flag.resize((10, 20), Image.BOX); s.r(x-1, y-1, 12, 1, GOLD); s.im.paste(f, (x, y))
    def lamp(s, x, y, n): s.d.line([(x, y), (x, y+n)], fill=dk(GOLD, .4)); s.r(x-2, y+n, 5, 1, dk(GOLD, .2)); s.r(x-2, y+n+1, 5, 4, hx("#ffe88a")); s.r(x-1, y+n+5, 3, 1, dk(GOLD, .2))
    def save(s, n): s.im.save(OUT+n+".png", optimize=True)

# ---------- street: one building for each page, 84 x 96, standing on the bottom row ----------
W, H = 84, 96
def b(): return C(W, H)
s = b()                                                               # palace (leaders)
s.block(4, 52, 76, 44, WHITE); s.block(20, 40, 44, 14, WHITE); s.r(4, 52, 76, 2, TUR); s.r(20, 40, 44, 2, TUR)
s.dome(42, 39, 17, TUR); s.dome(12, 51, 7, TUR); s.dome(72, 51, 7, TUR); s.tile(6, 58, 70, 6)
for x in (9, 20, 58, 69): s.win(x, 70, 5, 12)
s.arch(33, 62, 18, 34, INK, GOLD); s.r(35, 90, 14, 6, RED); s.win(27, 44, 3, 7); s.win(53, 44, 3, 7); s.win(40, 44, 3, 7); s.save("b-leaders")
s = b()                                                               # great tower (hierarchy)
s.block(26, 28, 32, 68, STONE); s.r(22, 26, 40, 4, lt(STONE, .2)); s.cren(22, 26, 40, STONE); s.block(31, 14, 22, 12, STONE); s.roof(28, 13, 28, 12, RED); s.fin(42, 3, 4)
for i, y in enumerate((36, 50, 64)): s.win(33, y); s.win(47, y); s.r(26, y+10, 32, 1, dk(STONE, .3))
s.arch(36, 78, 12, 18, dk(WOOD, .4), GOLD); s.banner(37, 34); s.save("b-hierarchy")
s = b()                                                               # hall of law (constitution)
s.block(8, 50, 68, 46, SAND); s.dome(42, 40, 20, COB); s.block(18, 38, 48, 12, SAND); s.r(8, 50, 68, 3, lt(SAND, .4)); s.r(4, 92, 76, 4, lt(SAND, .3))
for x in range(12, 74, 10): s.r(x, 55, 5, 38, lt(SAND, .45)); s.r(x+4, 55, 1, 38, dk(SAND, .3)); s.r(x-1, 54, 7, 2, WHITE)
s.arch(36, 62, 12, 31, INK, GOLD); [s.win(x, 41, 3, 7) for x in (24, 40, 56)]; s.save("b-constitution")
s = b()                                                               # embassy (diplomacy)
s.block(10, 46, 64, 50, hx("#c98f6a")); s.roof(6, 45, 72, 10, RED); [s.win(x, 54, 5, 10) for x in (18, 32, 46, 60)]
s.r(10, 68, 64, 2, WHITE); s.arch(36, 76, 13, 20, dk(WOOD, .3), WHITE); s.r(16, 74, 9, 14, WHITE); s.r(58, 74, 9, 14, WHITE); s.win(18, 77, 4, 9); s.win(60, 77, 4, 9)
for x, a, c in ((14, hx("#007a3d"), hx("#1d1d21")), (32, hx("#165d31"), hx("#165d31")), (50, hx("#ce1126"), hx("#1d1d21")), (68, hx("#c1272d"), hx("#c1272d"))): s.d.line([(x, 14), (x, 38)], fill=lt(STONE, .3)); s.r(x+1, 14, 11, 7, WHITE); s.r(x+1, 14, 11, 2, a); s.r(x+1, 19, 11, 2, c)
s.save("b-diplomacy")
s = b()                                                               # mapmaker (map)
s.block(12, 44, 60, 52, hx("#3f6f8f")); s.roof(8, 43, 68, 16, hx("#2a3d63")); s.r(50, 24, 7, 12, STONE)
s.r(18, 62, 48, 4, WHITE)
for i in range(18, 66, 8): s.r(i, 62, 4, 8, GOLD); s.r(i+4, 62, 4, 8, WHITE)
s.r(20, 72, 20, 16, hx("#ffe88a")); s.r(22, 74, 16, 12, hx("#6fa03c")); s.r(28, 74, 4, 12, hx("#3a66bd")); s.r(34, 78, 3, 3, RED); s.arch(48, 72, 12, 24, dk(WOOD, .3), WOOD); s.win(24, 49, 5, 9); s.win(50, 49, 5, 9); s.r(36, 48, 10, 10, WOOD); s.r(37, 49, 8, 8, WHITE); s.r(40, 50, 2, 6, RED); s.save("b-map")
s = b()                                                               # crier's square (news)
s.r(14, 40, 4, 56, WOOD); s.r(66, 40, 4, 56, WOOD); s.roof(6, 39, 72, 12, RED); s.r(18, 46, 48, 30, WOOD); s.r(20, 48, 44, 26, hx("#c39a62"))
for x, y, w, h, c in ((23, 51, 13, 17, WHITE), (39, 50, 11, 11, hx("#eadfbd")), (52, 54, 10, 15, WHITE), (39, 64, 10, 8, hx("#eadfbd"))): s.r(x+1, y+1, w, h, dk(hx("#c39a62"), .4)); s.r(x, y, w, h, c); [s.r(x+2, q, w-4, 1, STONE) for q in range(y+3, y+h-1, 3)]; s.p(x+w//2, y, RED)
s.r(30, 86, 24, 3, WOOD); s.r(32, 89, 3, 7, WOOD); s.r(49, 89, 3, 7, WOOD); s.save("b-news")
s = b()                                                               # library (archive)
s.block(14, 34, 56, 62, hx("#8a4a3a")); s.cren(14, 34, 56, hx("#8a4a3a")); s.dome(42, 30, 12, hx("#5a4a7a")); s.arch(24, 42, 36, 32, INK, SAND)
for y in (52, 60, 68):
    s.r(25, y+6, 34, 1, WOOD); rn = random.Random(y); x = 26
    while x < 57: q = rn.choice((RED, COB, TUR, GOLD, SAND)); h = rn.randint(4, 6); s.r(x, y+6-h, 2, h, q); x += rn.choice((2, 2, 3))
s.arch(36, 78, 12, 18, dk(WOOD, .3), SAND); s.win(19, 80, 4, 9); s.win(60, 80, 4, 9); s.save("b-archive")
s = b()                                                               # gallery (capital)
s.block(6, 56, 72, 40, hx("#d9d2c0")); s.r(6, 54, 72, 3, WHITE); s.block(28, 36, 28, 20, hx("#d9d2c0")); s.dome(42, 35, 13, hx("#b45f3a"))
for x in (11, 56): s.r(x, 64, 18, 15, WOOD); s.r(x+2, 66, 14, 11, hx("#3f92a8")); s.r(x+2, 73, 14, 4, hx("#28497a")); s.dome(x+9, 73, 4, WHITE, fin=False); s.r(x+12, 67, 2, 2, GOLD)
s.arch(35, 66, 14, 30, INK, GOLD); s.win(33, 42, 4, 9); s.win(46, 42, 4, 9); s.save("b-capital")
s = b()                                                               # city gate (server)
s.block(2, 40, 80, 56, STONE); s.block(6, 26, 22, 70, lt(STONE, .1)); s.block(56, 26, 22, 70, lt(STONE, .1)); s.cren(2, 40, 80, STONE); s.cren(6, 26, 22, STONE); s.cren(56, 26, 22, STONE)
s.arch(30, 52, 24, 44, hx("#8fc0ae"), SAND); s.r(30, 88, 24, 8, hx("#6fa03c"))
for x in range(32, 54, 5): s.r(x, 56, 1, 14, INK)
for y in (60, 66): s.r(31, y, 22, 1, INK)
s.banner(12, 42); s.banner(62, 42); s.save("b-server")

# street ground, 64 x 16
rn = random.Random(4); s = C(64, 20, hx("#8e8876"))
for y in range(0, 20, 5):
    for x in range(-(y % 2)*4, 64, 9): c = mix(hx("#a29b87"), hx("#827c6b"), rn.random()); s.r(x, y, 8, 4, c); s.r(x, y, 8, 1, lt(c, .2))
s.r(0, 0, 64, 2, hx("#c9c2ac")); s.save("ground")

# ---------- walls and floors (tile across the page) ----------
def texture(name, w, h, fn): s = C(w, h); fn(s); s.save(name)
def stonewall(base):
    def f(s):
        s.r(0, 0, 64, 48, dk(base, .35)); rn = random.Random(3)
        for j in range(4):
            for i in range(-1, 4):
                x, y = i*20+(j % 2)*10, j*12; c = mix(base, dk(base, .18), rn.random()) if i not in (-1, 3) else base
                s.r(x, y, 19, 11, c); s.r(x, y, 19, 1, lt(c, .14)); s.r(x+18, y, 1, 11, dk(c, .16))
                if 0 <= i < 3: [s.p(x+rn.randrange(2, 17), y+rn.randrange(2, 10), dk(c, .14)) for _ in range(4)]
    return f
texture("wall-stone", 60, 48, stonewall(hx("#4d5360")))
texture("wall-night", 60, 48, stonewall(hx("#23294a")))
def planks(base, seed):
    def f(s):
        rn = random.Random(seed)
        for j in range(4):
            c = mix(base, dk(base, .2), rn.random()*.8); s.r(0, j*16, 96, 16, c); s.r(0, j*16, 96, 1, lt(c, .12)); s.r(0, j*16+15, 96, 1, dk(c, .45)); q = rn.randrange(10, 86); s.r(q, j*16, 1, 16, dk(c, .45))
            for _ in range(13): x = rn.randrange(0, 82); s.r(x, j*16+rn.randrange(3, 13), rn.randint(4, 13), 1, dk(c, .13))
            s.p(q-3, j*16+3, dk(c, .5)); s.p(q+3, j*16+12, dk(c, .5))
    return f
texture("planks", 96, 64, planks(hx("#5e3f27"), 2))
def shelves(s):
    rn = random.Random(8); wood = hx("#4b3220"); s.r(0, 0, 96, 72, hx("#1b1310"))
    for j in range(3):
        y = j*24; x = 3
        while x < 92:
            w = rn.randint(3, 6); h = rn.randint(12, 18); c = dk(rn.choice((RED, COB, TUR, hx("#7a6a3a"), hx("#5a4a7a"), hx("#6b4a30"))), .34); w = min(w, 93-x)
            if rn.random() < .1: x += 4; continue
            s.r(x, y+20-h, w, h, c); s.r(x, y+20-h, 1, h, lt(c, .16)); s.r(x, y+23-h, w, 1, dk(GOLD, .42)); s.r(x, y+17, w, 1, dk(GOLD, .5)); x += w
        s.r(0, y+20, 96, 4, wood); s.r(0, y+20, 96, 1, lt(wood, .14)); s.r(0, y+23, 96, 1, dk(wood, .5))
    s.r(0, 0, 3, 72, wood); s.r(93, 0, 3, 72, wood)
texture("shelves", 96, 72, shelves)
def cork(s):
    rn = random.Random(5); c = hx("#b98d55"); s.r(0, 0, 64, 64, c)
    for _ in range(420): s.p(rn.randrange(64), rn.randrange(64), dk(c, .13) if rn.random() < .6 else lt(c, .14))
texture("cork", 64, 64, cork)
def dado(s):                                                          # palace wall: a carved rail over full-size tiles
    s.im.paste(tile, (0, 6)); s.r(0, 0, 32, 6, WHITE); s.r(0, 0, 32, 1, hx("#c3c9c8")); s.r(0, 4, 32, 2, GOLD); s.r(0, 38, 32, 4, WHITE); s.r(0, 38, 32, 1, GOLD)
texture("dado", 32, 42, dado)
def soil(s):
    rn = random.Random(6)
    for y in range(40):
        for x in range(48): s.p(x, y, mix(hx("#7a5538"), hx("#5b3d27"), rn.random()))
    for x in range(48): h = rn.choice((4, 5, 5, 6, 7)); [s.p(x, y, mix(hx("#6fa03c"), hx("#4e7d2f"), rn.random()*.8)) for y in range(h)]
texture("soil", 48, 40, soil)

# ---------- throne and niches ----------
s = C(150, 128)
s.arch(5, 8, 140, 120, GOLD); s.arch(8, 11, 134, 117, WHITE)
for x in range(8, 142):
    for y in range(11, 128):
        if s.im.getpixel((x, y))[:3] == WHITE and s.im.getpixel((x, y))[3]: s.p(x, y, tile.getpixel(((x-11) % 32, y % 32)))
s.arch(27, 30, 96, 98, GOLD); s.arch(29, 32, 92, 96, dk(COB, .5))
rn = random.Random(9)
for _ in range(60): x, y = rn.randrange(34, 116), rn.randrange(46, 120); s.p(x, y, dk(COB, .3))
s.r(47, 60, 56, 60, dk(GOLD, .35)); s.r(49, 62, 52, 58, RED); s.r(49, 62, 52, 1, lt(RED, .2)); [s.dome(x, 60, 4, GOLD, fin=False) for x in (47, 102)]; s.dome(75, 59, 9, GOLD)
s.r(17, 120, 116, 4, lt(STONE, .55)); s.r(7, 124, 136, 4, lt(STONE, .4)); s.r(55, 120, 40, 8, RED); s.r(55, 120, 2, 8, GOLD); s.r(93, 120, 2, 8, GOLD); s.save("throne")
s = C(76, 92)
s.arch(2, 2, 72, 90, GOLD); s.arch(4, 4, 68, 88, COB); s.arch(7, 8, 62, 84, TUR); s.arch(11, 14, 54, 78, WHITE); s.arch(13, 16, 50, 76, dk(COB, .55)); s.lamp(38, 16, 5)
s.r(8, 88, 60, 4, lt(STONE, .5)); s.r(8, 88, 60, 1, WHITE); s.save("niche")

# ---------- frames, cut into nine pieces by CSS. Drawn at three times size ----------
def frame(name, n, fn): s = C(n, n); fn(s); s.im.resize((n*3, n*3), Image.NEAREST).save(OUT+name+".png", optimize=True)
def fr_gold(s):
    s.r(0, 0, 24, 24, INK); s.r(1, 1, 22, 22, GOLD); s.r(1, 22, 22, 1, dk(GOLD, .35)); s.r(22, 1, 1, 22, dk(GOLD, .35)); s.r(3, 3, 18, 18, INK); s.r(4, 4, 16, 16, COB); s.r(6, 6, 12, 12, GOLD); s.r(7, 7, 10, 10, WHITE)
    for a, c in ((1, 1), (17, 1), (1, 17), (17, 17)): s.r(a, c, 6, 6, INK); s.r(a+1, c, 4, 6, GOLD); s.r(a, c+1, 6, 4, GOLD); s.r(a+2, c+2, 2, 2, RED)
frame("frame-gold", 24, fr_gold)
def fr_wood(s):
    s.r(0, 0, 24, 24, hx("#2b1a0a")); s.r(1, 1, 22, 22, WOOD); s.r(1, 1, 22, 1, lt(WOOD, .35)); s.r(1, 1, 1, 22, lt(WOOD, .2)); s.r(1, 21, 22, 2, dk(WOOD, .3)); s.r(21, 1, 2, 22, dk(WOOD, .3)); s.r(6, 6, 12, 12, hx("#2b1a0a")); s.r(7, 7, 10, 10, hx("#c39a62"))
frame("frame-wood", 24, fr_wood)
def fr_paper(s):
    P = hx("#efe6c9"); s.r(1, 1, 22, 22, P); s.r(0, 2, 24, 20, P); s.r(2, 0, 20, 24, P); rn = random.Random(1)
    for i in range(2, 22):
        for x, y in ((i, 0), (0, i), (i, 23), (23, i)): s.p(x, y, dk(P, .28))
        for x, y in ((i, 22), (22, i)): s.p(x, y, dk(P, .12))
    for x, y in ((1, 1), (22, 1), (1, 22), (22, 22)): s.p(x, y, dk(P, .28))
frame("frame-paper", 24, fr_paper)

# ---------- small things ----------
s = C(9, 18); s.r(3, 7, 3, 11, WOOD); s.r(3, 7, 1, 11, lt(WOOD, .3)); s.r(3, 4, 3, 3, hx("#ffe88a")); s.r(3, 2, 3, 2, hx("#ff9a3a")); s.p(4, 1, hx("#ffcf5a")); s.save("torch")
for k, c in {"Treaty": COB, "War": RED, "Accession": hx("#b8860b"), "Ceasefire": hx("#5b6470"), "Declaration": hx("#5a4a8a")}.items():
    s = C(24, 24); s.r(5, 10, 5, 14, dk(c, .3)); s.r(14, 10, 5, 14, dk(c, .3))
    for y in range(18):
        for x in range(18):
            e = (x-8.5)**2+(y-8.5)**2
            if e < 74: s.p(x+3, y+1, lt(c, .22) if e > 52 and x+y < 15 else dk(c, .22) if e > 52 else c)
    for x, y in [(8, 3), (8, 4), (8, 5), (7, 6), (8, 6), (9, 6), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7), (4, 8), (5, 8), (6, 8), (7, 8), (8, 8), (9, 8), (10, 8), (11, 8), (12, 8), (6, 9), (7, 9), (8, 9), (9, 9), (10, 9), (7, 10), (8, 10), (9, 10), (8, 11), (8, 12), (8, 13)]: s.p(x+3, y+2, lt(c, .5))
    s.save("seal-"+k.lower())
s = C(24, 14)                                                         # walking body, two frames of 12
for f in range(2):
    o = f*12; s.r(o+3, 0, 6, 8, COB); s.r(o+5, 0, 2, 8, GOLD); s.r(o+2, 1, 1, 6, dk(COB, .2)); s.r(o+9, 1, 1, 6, dk(COB, .3))
    (s.r(o+3, 8, 3, 6, INK), s.r(o+6, 8, 3, 6, hx("#33333a"))) if f == 0 else (s.r(o+2, 8, 3, 5, INK), s.r(o+7, 8, 3, 5, hx("#33333a")))
s.save("walker")

# ---------- the gate on the Join page: wall with a hole, plus the portcullis that lifts ----------
s = C(220, 150); wall = hx("#59606e")
s.block(0, 40, 220, 110, wall, seed=2); s.cren(0, 40, 220, wall, 8); s.block(20, 14, 46, 136, lt(wall, .08), seed=3); s.block(154, 14, 46, 136, lt(wall, .08), seed=4); s.cren(20, 14, 46, wall, 8); s.cren(154, 14, 46, wall, 8); s.r(16, 14, 54, 3, lt(wall, .25)); s.r(150, 14, 54, 3, lt(wall, .25))
for x in (32, 48, 166, 182): s.win(x, 26, 5, 12)
s.arch(70, 50, 80, 100, GOLD); s.arch(72, 52, 76, 98, WHITE)
for x in range(72, 148):
    for y in range(52, 150):
        if s.im.getpixel((x, y))[:3] == WHITE: s.p(x, y, tile.getpixel(((x-10) % 32, y % 32)))
s.arch(80, 64, 60, 86, GOLD); hole = Image.new("L", (220, 150), 0); h = C(220, 150); h.arch(82, 66, 56, 84, (255, 255, 255)); s.im.paste((0, 0, 0, 0), (0, 0), h.im.getchannel("A"))
s.im.paste(flag, (33, 50)); s.im.paste(flag, (167, 50)); s.r(31, 48, 24, 2, GOLD); s.r(165, 48, 24, 2, GOLD); s.save("gate")
s = C(56, 84); iron = hx("#3a3f49")
for x in range(2, 56, 9): s.r(x, 0, 4, 80, iron); s.r(x, 0, 1, 80, lt(iron, .35)); s.r(x+1, 80, 2, 3, iron)
for y in range(6, 80, 14): s.r(0, y, 56, 4, iron); s.r(0, y, 56, 1, lt(iron, .35)); [s.p(x+1, y+1, lt(iron, .6)) for x in range(2, 56, 9)]
s.save("portcullis")
