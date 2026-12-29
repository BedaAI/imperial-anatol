"""Skyline layers for the living hero. Each pixel's red value is an index into the colour tables in js/scene.js."""
import math, random
from PIL import Image, ImageDraw
W, H = 640, 170; K = lambda n: (n, 0, 0, 255)
w1,w2,w3,d1,d2,d3,h1,h2,r1,r2,v1,v2,v3,hill,gold,win,f1,f2,f3,fw,fh = map(K, range(1, 22))
def layer(): im = Image.new("RGBA", (W, H)); return im, ImageDraw.Draw(im)
B = H-1
def dome(d, cx, base, r, P):
    for x in range(-r, r+1):
        h = int(math.sqrt(max(r*r-x*x, 0))*.82); d.line([(cx+x, base-h), (cx+x, base)], fill=P[1] if x < -r*.35 else P[2] if x > r*.4 else P[0])
def fin(d, cx, y, c, n): d.line([(cx, y-n+2), (cx, y)], fill=c); d.point([(cx-1, y-n), (cx-1, y-n+1), (cx+1, y-n), (cx+1, y-n+1)], fill=c)
def minaret(d, x, base, top, w, WL, D, g):
    d.rectangle([x, top, x+w-1, base], fill=WL[0]); d.line([(x, top), (x, base)], fill=WL[1]); d.line([(x+w-1, top), (x+w-1, base)], fill=WL[2])
    for k in (.18, .42): y = int(top+(base-top)*k); d.rectangle([x-1, y, x+w, y+1], fill=WL[1]); d.line([(x-1, y+2), (x+w, y+2)], fill=WL[2])
    for i in range(11): q = (w/2)*(1-i/11); d.line([(round(x+w/2-q), top-i), (round(x+w/2+q-1), top-i)], fill=D[2])
    fin(d, x+w//2, top-10, g, 4)
def mosque(d, cx, base, s, WL, D, g, wn):
    R = int(26*s); I = lambda v: int(v*s)
    for q in (-1, 1): minaret(d, cx+q*I(50)-2, base, base-I(98), 4, WL, D, g); minaret(d, cx+q*I(33)-2, base, base-I(80), 3, WL, D, g)
    d.rectangle([cx-I(44), base-I(22), cx+I(44), base], fill=WL[0]); d.rectangle([cx+I(20), base-I(22), cx+I(44), base], fill=WL[2]); d.line([(cx-I(44), base-I(22)), (cx+I(44), base-I(22))], fill=WL[1])
    for k in (-34, -20, 20, 34): dome(d, cx+I(k), base-I(22), I(8), D)
    d.rectangle([cx-I(30), base-I(36), cx+I(30), base-I(20)], fill=WL[0]); d.rectangle([cx+I(12), base-I(36), cx+I(30), base-I(20)], fill=WL[2])
    for k in (-20, 20): dome(d, cx+I(k), base-I(36), I(12), D)
    d.rectangle([cx-R+3, base-I(48), cx+R-3, base-I(34)], fill=WL[0]); dome(d, cx, base-I(48), R-2, D); fin(d, cx, base-I(48)-int((R-2)*.82), g, 7)
    for x in range(cx-R+6, cx+R-5, 5): d.rectangle([x, base-I(46), x+1, base-I(42)], fill=wn)
    for x in range(cx-I(40), cx+I(40), 7): d.rectangle([x, base-I(15), x+2, base-I(6)], fill=wn); d.point((x+1, base-I(15)-1), fill=wn)
def houses(d, x0, x1, base, lo, hi, seed):
    r = random.Random(seed); x = x0
    while x < x1:
        w, h = r.randint(9, 17), r.randint(lo, hi); d.rectangle([x, base-h, x+w, base], fill=r.choice((h1, h2)))
        for i in range(4): d.line([(x-1+i*2, base-h-i), (x+w+1-i*2, base-h-i)], fill=r1 if i else r2)
        for a in range(x+2, x+w-1, 4):
            for y in range(base-h+4, base-3, 7):
                if r.random() < .55: d.rectangle([a, y, a+1, y+2], fill=win)
        x += w+r.randint(0, 2)
im, d = layer(); FW, FD = (f1, f2, f3), (f1, f2, f3)
for x in range(W): d.line([(x, B-int(20+9*math.sin(x/43)+5*math.sin(x/17+1))), (x, B)], fill=fh)
for cx, y, s in ((60, 24, .5), (180, 24, .55), (510, 22, .5), (596, 25, .4)): mosque(d, cx, B-y, s, FW, FD, f2, fw)
im.save("public/img/sky-far.png", optimize=True)
im, d = layer()
for x in range(W): d.line([(x, B-int(30*math.exp(-((x-380)/120)**2)+8+3*math.sin(x/11))), (x, B)], fill=hill)
houses(d, 0, 200, B-8, 10, 20, 3); mosque(d, 380, B-22, 1.12, (w1, w2, w3), (d1, d2, d3), gold, win); houses(d, 236, 326, B-6, 12, 24, 5); houses(d, 442, 640, B-6, 12, 26, 9)
d.rectangle([208, B-70, 226, B], fill=w1); d.rectangle([220, B-70, 226, B], fill=w3); d.line([(208, B-70), (208, B)], fill=w2); d.rectangle([206, B-72, 228, B-68], fill=w2)
for i in range(20): d.line([(207+i*.5, B-73-i), (227-i*.5, B-73-i)], fill=r1)
for y in (60, 44, 28): [d.rectangle([x, B-y, x+1, B-y+4], fill=win) for x in (212, 217)]
d.rectangle([0, B-13, W, B], fill=v1); d.line([(0, B-13), (W, B-13)], fill=v2)
for x in range(0, W, 6): d.rectangle([x, B-16, x+3, B-13], fill=v1); d.line([(x, B-16), (x+3, B-16)], fill=v2)
for x in range(18, W, 58):
    d.rectangle([x, B-27, x+15, B], fill=v1); d.rectangle([x+11, B-27, x+15, B], fill=v3)
    for k in range(x-1, x+16, 5): d.rectangle([k, B-30, k+2, B-27], fill=v1)
    d.line([(x, B-27), (x+15, B-27)], fill=v2); d.rectangle([x+6, B-20, x+7, B-15], fill=win)
im.save("public/img/sky-city.png", optimize=True)
# the hierarchy tower's roof, and a drifting cloud
import sys; sys.argv = ["x"]; src = open("tools/make_art2.py").read().split("# ---------- street")[0]; exec(src)
s = C(200, 70); s.d.line([(100, 0), (100, 24)], fill=WOOD); s.r(101, 0, 26, 13, INK); s.r(127, 3, 5, 10, INK); [s.r(114-(5-abs(i)), 6+i, 11-2*abs(i), 1, GOLD) for i in range(-5, 6)]; s.dome(100, 62, 44, TUR, fin=False); s.r(56, 60, 88, 4, GOLD); s.r(100, 20, 1, 6, GOLD)
for x in (30, 170): s.dome(x, 63, 14, TUR); 
s.r(4, 64, 192, 6, lt(STONE, .3)); s.save("tower-top")
s = C(44, 16)
for x, y, w, h in ((4, 8, 36, 6), (10, 4, 18, 6), (22, 1, 10, 6), (0, 10, 44, 4)): s.r(x, y, w, h, (255, 255, 255))
for x, y, w, h in ((0, 13, 44, 1), (4, 14, 36, 1)): s.r(x, y, w, h, hx("#d4dee6"))
s.save("cloud")
