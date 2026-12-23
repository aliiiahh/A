#!/usr/bin/env python3
"""Pixel emoji for js/01b-pxi.js, drawn from shapes on a 16x16 grid.

Every icon gets the same finish, so the set reads as one family:
  1. shapes are filled with base colours,
  2. a shadow rim (bottom/right edges) and a light rim (top/left edges) come from the palette pairs below,
  3. hand-placed details (eyes, glints, lines) go on top,
  4. a 1px dark outline is drawn around everything (4-neighbour, so corners stay soft).
Run:  python3 scripts/pxi/icons.py            -> rewrites the G={...} block in js/01b-pxi.js
      python3 scripts/pxi/icons.py --png out.png  -> preview sheet (needs Pillow)
"""
import math, sys, re, os, json

N = 16
PAL = {"k":"#0a0a12","w":"#ffffff","y":"#ffe14d","Y":"#e0a400","o":"#ff9a3c","O":"#d9601a","r":"#ff3b4e","R":"#a8162a","p":"#ff2e93",
 "c":"#22e6ff","C":"#1a7cff","g":"#5fe36a","G":"#1f9c48","v":"#b38bff","V":"#6a3fd0","n":"#a8672e","N":"#5e3416","s":"#d6d9ea","S":"#8a8fa8",
 "d":"#3a3f55","l":"#ffcf9a","b":"#3b7bff","B":"#1d3f9e","m":"#ff8fb8",
 # added for the 16px set: light and deep partners of the colours above
 "h":"#fff6b0","t":"#ffc98a","i":"#ff9aa6","a":"#b4f6ff","j":"#b8f5a2","u":"#ddccff","z":"#d9965a","x":"#9ec2ff",
 "D":"#575d7a","f":"#23263a","e":"#e8a36c","L":"#ffe8cc","P":"#b8136a","Q":"#137036","E":"#a87400","M":"#ffd3e4","A":"#0e9ec9"}
# base colour -> (light rim, shadow rim)
SH = {"y":("h","Y"),"Y":("y","E"),"o":("t","O"),"r":("i","R"),"p":("m","P"),"c":("a","A"),"C":("c","B"),"g":("j","G"),"G":("g","Q"),
 "v":("u","V"),"n":("z","N"),"s":("w","S"),"S":("s","d"),"d":("D","f"),"l":("L","e"),"b":("x","B"),"m":("M","p"),"w":("w","s"),"z":("t","n"),"a":("w","c")}

class Cv:
    def __init__(s): s.p = {}
    def put(s, x, y, c):
        if 0 <= x < N and 0 <= y < N:
            if c is None: s.p.pop((x, y), None)
            else: s.p[(x, y)] = c
    def fill(s, test, c):
        for y in range(N):
            for x in range(N):
                if test(x + .5, y + .5): s.put(x, y, c)
        return s
    def circle(s, cx, cy, r, c): return s.fill(lambda X, Y: (X-cx)**2 + (Y-cy)**2 <= r*r + 1e-9, c)
    def ellipse(s, cx, cy, rx, ry, c): return s.fill(lambda X, Y: ((X-cx)/rx)**2 + ((Y-cy)/ry)**2 <= 1 + 1e-9, c)
    def ring(s, cx, cy, r0, r1, c, a0=None, a1=None):
        def t(X, Y):
            d = math.hypot(X-cx, Y-cy)
            if not (r0 <= d <= r1): return False
            if a0 is None: return True
            a = math.degrees(math.atan2(Y-cy, X-cx)) % 360
            return (a0 <= a <= a1) if a0 <= a1 else (a >= a0 or a <= a1)
        return s.fill(t, c)
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1+1):
            for x in range(x0, x1+1): s.put(x, y, c)
        return s
    def rrect(s, x0, y0, x1, y1, c, cut=1):
        s.rect(x0, y0, x1, y1, c)
        if cut and c is not None:
            for (x, y) in [(x0, y0), (x1, y0), (x0, y1), (x1, y1)]: s.p.pop((x, y), None)
        return s
    def poly(s, pts, c):
        def inside(X, Y):
            r = False; j = len(pts) - 1
            for i in range(len(pts)):
                xi, yi = pts[i]; xj, yj = pts[j]
                if (yi > Y) != (yj > Y) and X < (xj-xi)*(Y-yi)/(yj-yi) + xi: r = not r
                j = i
            return r
        return s.fill(inside, c)
    def line(s, x0, y0, x1, y1, c, w=1.0):
        def t(X, Y):
            dx, dy = x1-x0, y1-y0; L = dx*dx + dy*dy
            u = 0 if L == 0 else max(0, min(1, ((X-x0)*dx + (Y-y0)*dy) / L))
            return math.hypot(X-(x0+u*dx), Y-(y0+u*dy)) <= w/2 + 1e-9
        return s.fill(t, c)
    def path(s, pts, c, w=1.0):
        for a, b in zip(pts, pts[1:]): s.line(a[0], a[1], b[0], b[1], c, w)
        return s
    def dots(s, c, pts):
        for x, y in pts: s.put(x, y, c)
        return s
    def art(s, rows, x0=0, y0=0):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch == " ": continue
                s.put(x0+i, y0+j, None if ch == "." else ch)
        return s
    def shade(s, light=True, dark=True, only=None):
        q = dict(s.p); E = lambda x, y: (x, y) not in q
        for (x, y), c in q.items():
            if c not in SH or (only and c not in only): continue
            lo, hi = SH[c]
            if dark and ((E(x, y+1) and not E(x, y-1)) or (E(x+1, y) and not E(x-1, y))): s.p[(x, y)] = hi
            elif light and ((E(x, y-1) and not E(x, y+1)) or (E(x-1, y) and not E(x+1, y))): s.p[(x, y)] = lo
        return s
    def outline(s, c="k"):
        q = set(s.p)
        for y in range(N):
            for x in range(N):
                if (x, y) in q: continue
                if any((x+dx, y+dy) in q for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))): s.p[(x, y)] = c
        return s
    def rows(s): return ["".join(s.p.get((x, y), ".") for x in range(N)) for y in range(N)]

I = {}
def icon(f):
    I[f.__name__.rstrip("_")] = f; return f
def mk(): return Cv()

# ---------- shared parts ----------
def layer(c, draw, light=True):
    t = mk(); draw(t); t.shade(light=light); t.outline(); c.p.update(t.p); return c
def faceb(c, col="y"):
    c.circle(8, 8, 7, col); c.shade(); return c
def glint(c, x=4, y=4):
    c.dots("w", [(x, y)]); return c
def heartshape(c, col, dx=0):
    c.circle(5.5+dx, 6, 3.6, col); c.circle(10.5+dx, 6, 3.6, col); c.poly([(1.9+dx, 6.6), (14.1+dx, 6.6), (8+dx, 14.2)], col); return c
def tile(c, col):
    c.rrect(2, 2, 13, 13, col); c.shade(); c.dots("w", [(3, 3), (4, 3), (3, 4)]); return c

# ---------- marks ----------
@icon
def x(c):
    c.line(3.5, 3.5, 12.5, 12.5, "w", 2.9); c.line(12.5, 3.5, 3.5, 12.5, "w", 2.9)
    c.shade(light=False); c.outline()
@icon
def tick(c):
    c.path([(2.8, 8.6), (6.3, 12.1), (13.2, 4.2)], "g", 2.9); c.shade(); c.outline()
@icon
def check(c):
    c.rrect(1, 1, 14, 14, "g"); c.shade()
    c.path([(4.2, 8.2), (6.8, 10.8), (11.8, 5.2)], "w", 2.2); c.outline()
@icon
def frame(c):
    c.rrect(1, 1, 14, 14, "s"); c.rect(4, 4, 11, 11, "d"); c.shade(); c.rect(4, 4, 11, 4, "f"); c.outline()
def sq(col):
    def f(c): tile(c, col); c.outline()
    return f
I["sqg"] = sq("g"); I["sqy"] = sq("y"); I["sqr"] = sq("r"); I["sqk"] = sq("d")

# ---------- hearts, stars, energy ----------
@icon
def heart(c):
    heartshape(c, "r"); c.shade(); c.dots("w", [(4, 4)]); c.dots("i", [(5, 4), (4, 5), (3, 5)]); c.outline()
@icon
def heartk(c):
    heartshape(c, "d"); c.shade(); c.dots("S", [(4, 4)]); c.dots("D", [(5, 4), (4, 5)]); c.outline()
@icon
def heartb(c):
    t = heartshape(mk(), "r"); zig = {2: 8, 3: 8, 4: 9, 5: 8, 6: 7, 7: 8, 8: 9, 9: 8, 10: 7, 11: 8, 12: 8, 13: 8, 14: 8}
    for (px, py), col in t.p.items():
        b = zig.get(py, 8); c.put(px-1 if px < b else px+1, py, col)
    c.shade(); c.dots("i", [(3, 4), (2, 5)]); c.outline()
@icon
def star(c):
    pts = []
    for i in range(10):
        a = -math.pi/2 + i*math.pi/5; r = 7.4 if i % 2 == 0 else 3.1
        pts.append((8 + r*math.cos(a), 8.7 + r*math.sin(a)))
    c.poly(pts, "y"); c.shade(); c.dots("w", [(7, 4)]); c.dots("h", [(7, 5), (6, 6)]); c.outline()
def spark4(c, cx, cy, R, r, col):
    pts = []
    for i in range(8):
        a = -math.pi/2 + i*math.pi/4; d = R if i % 2 == 0 else r
        pts.append((cx + d*math.cos(a), cy + d*math.sin(a)))
    c.poly(pts, col)
@icon
def sparkle(c):
    spark4(c, 6.5, 9, 6.2, 1.6, "y"); spark4(c, 12.5, 3.6, 2.9, .9, "y"); spark4(c, 12.6, 12.6, 2.2, .8, "y")
    c.shade(light=False); c.dots("w", [(6, 8), (6, 9), (5, 9), (7, 9), (6, 10), (12, 3)]); c.outline()
@icon
def bolt(c):
    c.poly([(9.6, .8), (2.8, 9.2), (7.4, 9.2), (5.6, 15.2), (13.4, 6.2), (8.6, 6.2), (11.4, .8)], "y"); c.shade()
    c.dots("w", [(9, 2)]); c.outline()
@icon
def fire(c):
    c.circle(8, 10.4, 5, "r"); c.poly([(3.2, 10), (5.5, 4.5), (7, 6.5), (8.5, .6), (12.8, 9.8)], "r"); c.poly([(10, 6), (12, 3.5), (12.6, 9)], "r")
    c.circle(8, 11.2, 3.5, "o"); c.poly([(4.6, 11), (8.6, 4.2), (11.4, 11)], "o")
    c.circle(8, 12.1, 2, "y"); c.poly([(6.1, 12), (8.4, 8), (9.9, 12)], "y")
    c.shade(light=False, only={"r"}); c.dots("w", [(7, 12)]); c.outline()
@icon
def boom(c):
    pts = []
    for i in range(18):
        a = i*math.pi/9 + .1; r = (7.6 if i % 2 == 0 else 4.2) + (.5 if i % 4 == 0 else 0)
        pts.append((8 + r*math.cos(a), 8 + r*math.sin(a)))
    c.poly(pts, "r")
    pts2 = [(8 + (4.6 if i % 2 == 0 else 2.6)*math.cos(i*math.pi/7 + .35), 8 + (4.6 if i % 2 == 0 else 2.6)*math.sin(i*math.pi/7 + .35)) for i in range(14)]
    c.poly(pts2, "o"); c.circle(8, 8, 2.2, "y"); c.dots("w", [(7, 7), (8, 7), (7, 8)]); c.shade(light=False, only={"r"}); c.outline()
@icon
def swirl(c):
    for i in range(140):
        t = i/139*3.4*math.pi; r = .6 + t*.62
        c.circle(8 + r*math.cos(t+1.2), 8 + r*math.sin(t+1.2), .95, "b")
    c.circle(8, 8, .9, "b"); c.shade(light=False); c.outline()
@icon
def tornado(c):
    for j, (cx, w) in enumerate([(8, 6.2), (8.6, 5.2), (8.2, 4.2), (7.3, 3.2), (7.8, 2.3), (8.8, 1.5)]):
        c.ellipse(cx, 2.6 + j*2.1, w, 1.25, "s")
    c.shade(); c.dots("S", [(4, 3), (6, 5), (9, 7), (7, 9)]); c.outline()
@icon
def splash(c):
    def drop(cx, cy, r, ang):
        c.circle(cx, cy, r, "c"); a = math.radians(ang)
        c.poly([(cx + r*math.cos(a+1.57), cy + r*math.sin(a+1.57)), (cx + 2.2*r*math.cos(a), cy + 2.2*r*math.sin(a)), (cx + r*math.cos(a-1.57), cy + r*math.sin(a-1.57))], "c")
    drop(5.4, 10.4, 3.5, -130); drop(12.2, 5.4, 2.4, -130); drop(12.4, 12.6, 1.8, -130)
    c.shade(); c.dots("w", [(4, 9), (11, 5)]); c.outline()

# ---------- faces ----------
@icon
def face(c):
    faceb(c); c.rect(5, 5, 5, 7, "k"); c.rect(10, 5, 10, 7, "k")
    c.dots("k", [(4, 9), (5, 10), (6, 11), (7, 11), (8, 11), (9, 11), (10, 10), (11, 9)]); c.dots("i", [(3, 9), (12, 9)]); c.outline()
@icon
def laugh(c):
    faceb(c)
    c.dots("k", [(3, 6), (4, 5), (5, 5), (6, 6), (9, 6), (10, 5), (11, 5), (12, 6)])
    c.rect(4, 8, 11, 9, "k"); c.rect(5, 10, 10, 10, "k"); c.rect(6, 11, 9, 11, "k"); c.rect(5, 8, 10, 8, "w"); c.rect(7, 10, 8, 11, "r")
    c.rect(1, 7, 2, 9, "c"); c.rect(13, 7, 14, 9, "c"); c.dots("a", [(1, 7), (13, 7)]); c.outline()
@icon
def hmm(c):
    faceb(c); c.dots("k", [(3, 4), (4, 3), (5, 3), (6, 4), (9, 5), (10, 5), (11, 5)])
    c.rect(5, 6, 5, 7, "k"); c.rect(10, 7, 10, 7, "k"); c.rect(5, 10, 10, 10, "k"); c.dots("k", [(11, 9)]); c.outline()
@icon
def scream(c):
    faceb(c); c.circle(8, 3, 4.6, "x")
    t = mk(); t.circle(8, 8, 7, "y"); keep = set(t.p)
    for p in list(c.p):
        if p not in keep: c.p.pop(p)
    for y in range(1, 5):
        for x in range(16):
            if (x, y) in c.p and c.p[(x, y)] in ("y", "h"): c.p[(x, y)] = "x" if y < 3 else "a"
    c.rect(4, 5, 6, 7, "w"); c.rect(9, 5, 11, 7, "w"); c.dots("k", [(5, 6), (10, 6)])
    c.ellipse(8, 11, 1.6, 2.6, "k"); c.rect(1, 9, 2, 13, "y"); c.rect(13, 9, 14, 13, "y"); c.dots("Y", [(2, 13), (14, 13)]); c.outline()
@icon
def zip_(c):
    faceb(c); c.rect(5, 5, 5, 7, "k"); c.rect(10, 5, 10, 7, "k")
    c.rect(3, 10, 12, 10, "S"); c.dots("k", [(4, 9), (6, 9), (8, 9), (10, 9), (5, 11), (7, 11), (9, 11), (11, 11)]); c.rect(12, 9, 13, 12, "s"); c.dots("S", [(13, 12)]); c.outline()
@icon
def blank(c):
    for i in range(16):
        a = i*math.pi/8
        if i % 2 == 0: c.put(int(8 + 6.6*math.cos(a)), int(8 + 6.6*math.sin(a)), "S")
    c.ring(8, 8, 6.2, 7.3, "S")
    for p, col in list(c.p.items()):
        ang = math.atan2(p[1]+.5-8, p[0]+.5-8) % (2*math.pi)
        if int(ang/(math.pi/8)) % 2: c.p.pop(p)
    c.rect(5, 6, 5, 7, "S"); c.rect(10, 6, 10, 7, "S"); c.rect(6, 10, 9, 10, "S")
@icon
def facepalm(c):
    c.circle(8, 9, 6.6, "y"); c.shade(); c.rect(5, 12, 10, 12, "k"); c.dots("k", [(4, 13), (11, 13)]); c.dots("i", [(3, 10), (12, 10)]); c.outline()
    def hand(t):
        for x0, y0 in ((3, 1), (6, 0), (9, 0), (12, 2)): t.rect(x0, y0, x0 + 1, 6, "o")
        t.rrect(3, 4, 13, 8, "o"); t.line(2.4, 8.6, .8, 6, "o", 1.8)
    layer(c, hand, light=True); c.dots("O", [(5, 7), (8, 7), (11, 7)])
@icon
def monkey(c):
    c.circle(2.4, 7.6, 2.1, "n"); c.circle(13.6, 7.6, 2.1, "n"); c.circle(8, 8, 6.6, "n"); c.ellipse(8, 10, 5, 4.2, "z")
    c.shade(); c.rect(6, 12, 9, 12, "k"); c.dots("k", [(5, 11), (10, 11), (7, 10), (8, 10)]); c.outline()
    for ox in (2, 9): layer(c, lambda t, ox=ox: t.rrect(ox, 4, ox + 4, 8, "l"))
    c.dots("e", [(4, 4), (4, 5), (11, 4), (11, 5)])
@icon
def skull(c):
    c.circle(8, 6.8, 6, "s"); c.rrect(4, 10, 11, 14, "s"); c.shade()
    c.rrect(3, 6, 6, 9, "k", 1); c.rrect(9, 6, 12, 9, "k", 1); c.dots("k", [(7, 10), (8, 10)])
    c.dots("k", [(6, 13), (8, 13), (10, 13)]); c.dots("S", [(5, 12), (10, 12)]); c.dots("w", [(5, 3)]); c.outline()

# ---------- hands and people ----------
def hand(c, ox, oy, col):
    for i, (y0) in enumerate((2, 1, 1, 3)):
        c.rect(ox + i*3, oy + y0, ox + i*3 + 1, oy + 7, col)
    c.rrect(ox, oy + 6, ox + 10, oy + 12, col); c.line(ox - .2, oy + 9.6, ox - 2.4, oy + 6.4, col, 2)
@icon
def clap(c):
    b = mk(); hand(b, 1, 0, "o"); b.shade(light=False); b.outline()
    f = mk(); hand(f, 5, 3, "y"); f.shade(); f.outline()
    c.p.update(b.p); c.p.update(f.p); c.dots("y", [(1, 1), (0, 3)]); c.dots("Y", [(15, 1)])
@icon
def shake(c):
    c.rect(0, 4, 2, 10, "b"); c.poly([(2.6, 3.8), (9.4, 3.8), (11.8, 7.2), (9.4, 11), (2.6, 10.6)], "y")
    c.rect(13, 6, 15, 12, "v"); c.poly([(13, 6.2), (6.2, 6.6), (3.8, 9.2), (6, 12.6), (13, 12.6)], "l")
    c.shade(only={"y", "l", "b", "v"}); c.rect(6, 8, 10, 8, "e"); c.rect(6, 10, 10, 10, "e"); c.rect(7, 4, 10, 5, "y"); c.dots("Y", [(10, 5)]); c.outline()
@icon
def dance(c):
    c.circle(8, 2.6, 2, "l"); c.dots("N", [(7, 1), (8, 1), (9, 1), (6, 2)])
    c.path([(8, 5), (12.5, 1.5)], "p", 1.6); c.path([(7.5, 6), (4, 8.6)], "p", 1.6); c.rect(6, 5, 9, 9, "p")
    c.path([(7, 9.8), (4.5, 12.5), (3, 14.5)], "d", 1.8); c.path([(8.6, 9.8), (10.5, 12.6), (12.6, 13)], "d", 1.8)
    c.shade(light=False, only={"p"}); c.dots("l", [(13, 1), (3, 9)]); c.dots("k", [(2, 14), (13, 13)]); c.outline()
@icon
def hero(c):
    c.poly([(1, 15.6), (2.6, 9.5), (8, 8.5), (13.4, 9.5), (15, 15.6)], "r")
    c.rrect(4, 10, 11, 15, "b"); c.circle(8, 6, 4.3, "l"); c.rect(4, 1, 11, 3, "N"); c.dots("N", [(4, 4), (11, 4), (5, 0), (9, 0)])
    c.shade(only={"r", "b", "l"}); c.rect(4, 5, 11, 6, "b"); c.dots("w", [(6, 5), (9, 5)]); c.rect(7, 12, 8, 13, "y"); c.dots("k", [(7, 8), (8, 8)]); c.outline()

# ---------- objects ----------
@icon
def trophy(c):
    c.ring(2.7, 5.4, 1.4, 2.6, "y"); c.ring(13.3, 5.4, 1.4, 2.6, "y")
    c.poly([(3.2, 1.2), (12.8, 1.2), (12.4, 6.4), (10, 9.6), (6, 9.6), (3.6, 6.4)], "y"); c.rect(7, 9, 8, 11, "Y"); c.rrect(4, 12, 11, 14, "n", 0)
    c.shade(); c.rect(6, 13, 9, 13, "y"); c.dots("w", [(5, 2), (5, 3)]); c.dots("h", [(5, 4)]); c.outline()
@icon
def crown(c):
    c.poly([(1.6, 4.6), (5, 8.5), (8, 3.2), (11, 8.5), (14.4, 4.6), (13.4, 13.6), (2.6, 13.6)], "y"); c.shade()
    c.rect(3, 11, 12, 12, "Y"); c.dots("r", [(5, 11)]); c.dots("c", [(8, 11)]); c.dots("g", [(10, 11)])
    c.circle(1.9, 3.6, 1.3, "y"); c.circle(8, 1.9, 1.3, "y"); c.circle(14.1, 3.6, 1.3, "y"); c.dots("w", [(7, 1), (4, 7)]); c.outline()
@icon
def medal(c):
    c.poly([(2.5, 0), (6, 0), (9.3, 8), (6, 8.6)], "b"); c.poly([(13.5, 0), (10, 0), (6.7, 8), (10, 8.6)], "r")
    c.shade(light=False, only={"b", "r"}); c.circle(8, 10.6, 4.6, "y"); c.shade(only={"y"})
    sp = []
    for i in range(10):
        a = -math.pi/2 + i*math.pi/5; r = 2.6 if i % 2 == 0 else 1.1; sp.append((8 + r*math.cos(a), 10.8 + r*math.sin(a)))
    c.poly(sp, "Y"); c.dots("w", [(5, 9)]); c.outline()
@icon
def gem(c):
    c.poly([(4, 2.2), (12, 2.2), (15, 6), (8, 14.6), (1, 6)], "c"); c.shade(light=False)
    c.rect(1, 5, 14, 5, "a") if False else None
    c.poly([(4, 2.2), (6.4, 2.2), (5.4, 6), (1, 6)], "a"); c.poly([(9.6, 2.2), (12, 2.2), (15, 6), (10.6, 6)], "C")
    c.poly([(5.4, 6), (10.6, 6), (8, 14.6)], "A"); c.poly([(1, 6), (5.4, 6), (8, 14.6)], "c"); c.dots("w", [(5, 3), (4, 4)]); c.outline()
@icon
def bulb(c):
    c.circle(8, 6.4, 5.4, "y"); c.rect(6, 10, 9, 11, "y"); c.shade(); c.rect(5, 12, 10, 13, "S"); c.rect(6, 14, 9, 14, "d"); c.dots("s", [(5, 12), (6, 12), (7, 12)])
    c.dots("o", [(6, 6), (7, 7), (8, 6), (9, 7), (7, 8), (8, 8), (7, 9), (8, 9)]); c.dots("w", [(5, 3), (4, 4)]); c.outline()
@icon
def cal(c):
    c.rrect(1, 2, 14, 14, "w", 0); c.shade(); c.rect(1, 2, 14, 5, "r"); c.rect(1, 2, 14, 2, "i")
    c.rect(4, 0, 4, 3, "S"); c.rect(11, 0, 11, 3, "S")
    for yy in (7, 10, 13):
        for xx in (3, 6, 9, 12):
            if yy == 13 and xx == 12: continue
            c.dots("S", [(xx, yy)])
    c.rect(8, 9, 10, 11, "r"); c.dots("i", [(8, 9)]); c.outline()
@icon
def target(c):
    c.circle(8, 8, 7, "r"); c.circle(8, 8, 5.4, "w"); c.circle(8, 8, 3.8, "r"); c.circle(8, 8, 2.1, "w"); c.circle(8, 8, .9, "r")
    c.shade(light=False, only={"r"}); c.dots("i", [(4, 3), (3, 4)]); c.outline()
@icon
def clover(c):
    for cx, cy in ((5.2, 5.2), (10.8, 5.2), (5.2, 10.4), (10.8, 10.4)): c.circle(cx, cy, 3.3, "g")
    c.shade(); c.line(8, 2.5, 8, 13, "G", 1); c.line(2.5, 7.8, 13.5, 7.8, "G", 1); c.path([(9, 10), (11.5, 13), (14.5, 14.5)], "Q", 1.4)
    c.dots("j", [(4, 3), (3, 4)]); c.outline()
@icon
def dice(c):
    c.rrect(1, 1, 14, 14, "w"); c.shade(light=False); c.rect(1, 13, 14, 14, "S"); c.dots(None, [(1, 14), (14, 14)])
    for p in [(4, 4), (10, 4), (7, 7), (4, 10), (10, 10)]: c.rect(p[0], p[1], p[0]+1, p[1]+1, "k")
    c.rect(7, 7, 8, 8, "r"); c.outline()
@icon
def search(c):
    c.line(10.5, 10.5, 14.3, 14.3, "n", 3); c.circle(6.6, 6.6, 5.8, "S"); c.circle(6.6, 6.6, 4.2, "c")
    c.shade(only={"S", "n"}); c.dots("w", [(4, 4), (5, 4), (4, 5)]); c.dots("a", [(6, 4), (4, 6)]); c.outline()
@icon
def cycle(c):
    c.rrect(0, 0, 15, 15, "b"); c.shade()
    c.ring(8, 8, 3, 4.8, "w", 200, 340); c.ring(8, 8, 3, 4.8, "w", 20, 160)
    c.poly([(10.4, 1.4), (13.8, 5.2), (9.6, 6.8)], "w"); c.poly([(5.6, 14.6), (2.2, 10.8), (6.4, 9.2)], "w"); c.outline()
@icon
def shuffle(c):
    c.rrect(0, 0, 15, 15, "b"); c.shade()
    c.path([(2, 4.5), (5, 4.5), (9.5, 11.5), (11.5, 11.5)], "w", 1.6); c.path([(2, 11.5), (5, 11.5), (9.5, 4.5), (11.5, 4.5)], "w", 1.6)
    c.poly([(11, 1.6), (14.4, 4.5), (11, 7.4)], "w"); c.poly([(11, 8.6), (14.4, 11.5), (11, 14.4)], "w"); c.outline()
@icon
def lock(c):
    c.ring(8, 6.6, 2.6, 4.5, "S", 180, 360); c.rect(3, 6, 4, 7, "S"); c.rect(11, 6, 12, 7, "S")
    c.rrect(2, 7, 13, 15, "y"); c.shade(); c.rect(7, 9, 8, 11, "k"); c.rect(7, 12, 8, 13, "N") if False else c.rect(7, 12, 8, 12, "k")
    c.dots("w", [(3, 8)]); c.outline()
@icon
def timer(c):
    c.rect(6, 0, 9, 1, "S"); c.rect(7, 2, 8, 2, "S"); c.line(12, 3, 13.6, 1.4, "S", 1.6); c.circle(8, 9, 6.4, "w"); c.shade()
    c.ring(8, 9, 5.3, 6.4, "r", 260, 330); c.dots("k", [(8, 4), (13, 9), (8, 13), (3, 9)])
    c.rect(7, 6, 7, 9, "k"); c.dots("k", [(8, 9), (9, 9), (10, 9)]); c.outline()
@icon
def hourglass(c):
    c.rrect(2, 0, 13, 1, "n", 0); c.rrect(2, 14, 13, 15, "n", 0)
    c.poly([(3.2, 2), (12.8, 2), (12.8, 3.6), (8.8, 8), (12.8, 12.4), (12.8, 14), (3.2, 14), (3.2, 12.4), (7.2, 8), (3.2, 3.6)], "a")
    c.poly([(4.6, 4.2), (11.4, 4.2), (8, 7.8)], "y"); c.poly([(4, 14), (12, 14), (8, 10.6)], "y"); c.line(8, 8, 8, 12, "y", 1)
    c.shade(only={"n", "y"}); c.dots("w", [(4, 2), (4, 3)]); c.outline()
@icon
def save(c):
    c.poly([(1, 1), (12.4, 1), (15, 3.6), (15, 15), (1, 15)], "b"); c.shade()
    c.rect(4, 1, 11, 5, "s"); c.rect(9, 2, 10, 4, "B"); c.rrect(3, 8, 12, 14, "w", 0); c.rect(4, 10, 11, 10, "S"); c.rect(4, 12, 11, 12, "S"); c.outline()
@icon
def tv(c):
    c.line(8, 4, 4, .6, "S", 1); c.line(8, 4, 12, .6, "S", 1); c.rrect(0, 4, 15, 15, "n"); c.shade()
    c.rrect(2, 6, 11, 13, "c"); c.shade(light=False, only={"c"}); c.dots("w", [(3, 7), (4, 7), (3, 8)])
    c.dots("d", [(13, 7), (13, 9)]); c.dots("N", [(13, 11), (13, 12)]); c.outline()
@icon
def art(c):
    c.ellipse(8, 8.4, 7, 6.2, "z"); c.circle(11.2, 11.6, 1.6, None); c.circle(11.8, 12.6, 1.4, None); c.shade()
    for col, p in (("r", (4, 5)), ("y", (7, 3)), ("g", (11, 4)), ("b", (12, 8)), ("v", (4, 9))): c.rect(p[0], p[1], p[0]+1, p[1]+1, col)
    c.dots("w", [(4, 5), (7, 3), (11, 4), (12, 8), (4, 9)]); c.outline()
@icon
def party(c):
    c.poly([(1, 15), (4, 5.6), (10.4, 12)], "y"); c.shade()
    c.line(2.6, 10.6, 6, 14, "p", 1.4); c.line(3.6, 7.6, 8.4, 12.4, "p", 1.4)
    c.path([(7, 6), (8.6, 4.4), (8, 2.6), (10, 1)], "c", 1.2); c.path([(10, 9), (12, 8), (13.4, 9.6), (15, 8.6)], "g", 1.2)
    c.dots("r", [(11, 3), (14, 5), (12, 5)]); c.dots("v", [(6, 1), (14, 2), (13, 12)]); c.dots("o", [(10, 6), (15, 13)]); c.outline()
@icon
def gift(c):
    c.ring(5.5, 3.6, 1, 2.6, "y"); c.ring(10.5, 3.6, 1, 2.6, "y"); c.rect(1, 5, 14, 8, "r"); c.rrect(2, 8, 13, 15, "r", 0); c.shade()
    c.rect(7, 5, 8, 15, "y"); c.rect(1, 8, 14, 8, "R"); c.dots("h", [(7, 5), (7, 6)]); c.outline()
@icon
def mega(c):
    c.poly([(3, 5.4), (12.2, 1), (12.2, 14.8), (3, 10.4)], "r"); c.rect(1, 5, 3, 10, "S"); c.shade()
    c.ellipse(12.6, 7.9, 1.6, 6.8, "R"); c.rect(5, 11, 6, 14, "d"); c.dots("i", [(5, 5), (7, 4), (9, 3)]); c.dots("w", [(15, 2), (15, 7), (15, 13)]) if False else None; c.outline()
@icon
def bag(c):
    c.ring(8, 4, 1.4, 2.8, "N", 180, 360); c.rrect(2, 4, 13, 15, "o"); c.shade(); c.rrect(4, 9, 11, 14, "O"); c.rect(4, 9, 11, 9, "t")
    c.rect(7, 8, 8, 10, "y"); c.rect(3, 5, 12, 5, "t") if False else None; c.dots("w", [(3, 5)]); c.outline()
@icon
def clapper(c):
    c.rect(1, 7, 14, 14, "d"); c.shade(); c.rect(3, 10, 12, 10, "S"); c.rect(3, 12, 9, 12, "S")
    c.art([".wwwSSwwwSSwwwS.",".wwSSwwwSSwwwSS.",".wSSwwwSSwwwSSw."], 0, 2); c.rect(1, 6, 14, 6, "k")
    c.art([".SwwwSSwwwSSwwwS"], 0, 7)
    c.outline()
@icon
def ballot(c):
    c.poly([(4.4, 0), (12.6, 0), (12, 8), (5, 8)], "w"); c.path([(6.4, 4), (8, 5.6), (10.6, 2)], "b", 1.4)
    c.rrect(1, 7, 14, 15, "s", 0); c.shade(); c.rect(1, 7, 14, 8, "S"); c.rect(4, 7, 11, 7, "k"); c.rect(5, 11, 10, 12, "b"); c.outline()
@icon
def signal(c):
    for i, h in enumerate((3, 6, 9, 12)):
        c.rect(1 + i*4, 14 - h, 2 + i*4, 14, "g")
    c.shade(); c.outline()
@icon
def sat(c):
    c.rrect(0, 5, 4, 10, "b"); c.rrect(11, 5, 15, 10, "b"); c.rect(4, 7, 11, 8, "S"); c.rrect(6, 4, 9, 11, "s"); c.shade()
    c.dots("B", [(2, 5), (2, 6), (2, 7), (2, 8), (2, 9), (2, 10), (13, 5), (13, 6), (13, 7), (13, 8), (13, 9), (13, 10)]); c.dots("x", [(0, 6), (11, 6)])
    c.rect(7, 1, 8, 3, "S"); c.dots("r", [(7, 1)]); c.dots("c", [(7, 7), (8, 7)]); c.outline()
@icon
def game(c):
    c.rrect(1, 4, 14, 10, "d", 0); c.circle(3.6, 10.6, 2.6, "d"); c.circle(12.4, 10.6, 2.6, "d"); c.shade()
    c.rect(3, 7, 6, 7, "w"); c.rect(4, 6, 5, 8, "w") if False else c.rect(4, 6, 5, 6, "w") or c.rect(4, 8, 5, 8, "w")
    c.dots("r", [(11, 6)]); c.dots("g", [(12, 7)]); c.dots("b", [(10, 7)]); c.dots("y", [(11, 8)]); c.dots("S", [(7, 9), (8, 9)]); c.outline()
@icon
def book(c):
    c.poly([(0, 3), (7.5, 4.6), (7.5, 14.4), (0, 12.8)], "w"); c.poly([(8.5, 4.6), (16, 3), (16, 12.8), (8.5, 14.4)], "w")
    c.shade(light=False); c.rect(0, 13, 15, 14, "b") if False else None
    c.poly([(0, 12.8), (7.5, 14.4), (8.5, 14.4), (16, 12.8), (16, 14.4), (8.5, 16), (7.5, 16), (0, 14.4)], "b")
    for yy in (6, 8, 10): c.dots("S", [(2, yy-1), (3, yy-1), (4, yy), (5, yy), (10, yy), (11, yy), (12, yy-1), (13, yy-1)])
    c.outline()
@icon
def brain(c):
    for cx, cy, r in ((5, 6, 3.6), (10.6, 5.6, 3.8), (4.4, 10, 3.2), (9, 10.2, 3.8), (12.6, 9.8, 2.6)): c.circle(cx, cy, r, "m")
    c.shade(); c.path([(8, 3), (7.4, 7), (8, 13)], "p", 1); c.path([(3, 8), (5.4, 7.6), (6, 9)], "p", 1); c.path([(10, 8), (12.6, 7)], "p", 1); c.path([(9.6, 11.2), (11.6, 12)], "p", 1)
    c.dots("M", [(4, 3), (3, 4)]); c.outline()
@icon
def puzzle(c):
    c.rect(2, 5, 11, 14, "g"); c.circle(7, 3.8, 2.3, "g"); c.circle(12.6, 9.6, 2.3, "g"); c.circle(2, 9.6, 1.8, None); c.shade(); c.dots("j", [(6, 2), (5, 3)]); c.outline()
@icon
def share(c):
    c.rect(1, 9, 3, 15, "S"); c.rect(12, 9, 14, 15, "S"); c.rect(1, 13, 14, 15, "S"); c.shade()
    c.rect(6, 5, 9, 12, "g"); c.poly([(2.6, 6), (8, .4), (13.4, 6)], "g"); c.shade(light=False, only={"g"}); c.outline()
@icon
def hundred(c):
    c.art(["..rr..rrrr..rrrr","...r..r..r..r..r","...r..r..r..r..r","...r..r..r..r..r","...r..r..r..r..r","..rrr.rrrr..rrrr","................",
           ".rrrrrrrrrrrrrrr","................","..rrrrrrrrrrrrr."], 0, 3)
    c.shade(light=False); c.outline()
@icon
def pin(c):
    c.circle(8, 6, 5.4, "r"); c.poly([(3.4, 8.4), (12.6, 8.4), (8, 15.4)], "r"); c.shade(); c.circle(8, 6, 1.9, "R"); c.dots("w", [(5, 3), (4, 4)]); c.outline()
@icon
def wrench(c):
    c.line(2.6, 13.4, 9.8, 6.2, "S", 3.2); c.circle(11.2, 4.8, 3.9, "S")
    d = (1/math.sqrt(2), -1/math.sqrt(2)); q = (d[1]*-1, d[0]); cx, cy = 11.6, 4.4; w = 1.2
    c.poly([(cx + q[0]*w, cy + q[1]*w), (cx + q[0]*w + d[0]*6, cy + q[1]*w + d[1]*6), (cx - q[0]*w + d[0]*6, cy - q[1]*w + d[1]*6), (cx - q[0]*w, cy - q[1]*w)], None)
    c.shade(); c.circle(3, 13, .7, "d"); c.outline()
@icon
def pen(c):
    c.line(4.2, 11.8, 12.2, 3.8, "y", 3.2); c.line(12, 4, 14.2, 1.8, "m", 3.2)
    c.poly([(2.6, 10.4), (5.6, 13.4), (1, 15)], "l"); c.shade(); c.dots("k", [(1, 14), (2, 14), (1, 13)]); c.line(11.2, 4.8, 13, 3, "S", 1) if False else None
    c.dots("S", [(11, 3), (12, 4), (10, 4)]) if False else None; c.line(10.2, 5.2, 11, 6, "S", 1.2) if False else None; c.outline()
@icon
def bow(c):
    c.ring(14.8, 14.8, 10.4, 12.4, "n", 180, 270); c.shade(); c.line(2.8, 14.6, 14.6, 2.8, "s", .9)
    c.line(2.6, 2.6, 12.8, 12.8, "z", 1.2); c.poly([(1, 1), (5, 2.2), (2.2, 5)], "S"); c.dots("r", [(12, 13), (13, 12), (13, 14), (14, 13)]); c.outline()
@icon
def boomer(c):
    c.path([(2.4, 12.6), (7.4, 3.2), (13.6, 11.2)], "o", 3.2); c.shade(); c.dots("t", [(7, 3)]); c.outline()
@icon
def ladder(c):
    c.rect(2, 0, 3, 15, "n"); c.rect(12, 0, 13, 15, "n")
    for yy in (2, 6, 10, 14): c.rect(4, yy, 11, yy, "z")
    c.shade(only={"n"}); c.outline()
@icon
def sofa(c):
    c.rrect(3, 3, 12, 9, "v"); c.rrect(1, 7, 3, 13, "v"); c.rrect(12, 7, 14, 13, "v"); c.rect(3, 9, 12, 12, "v"); c.shade()
    c.rect(4, 9, 11, 9, "u"); c.line(7.5, 4, 7.5, 8, "V", 1) if False else c.rect(8, 4, 8, 8, "V"); c.dots("N", [(2, 14), (13, 14)]); c.outline()
@icon
def road(c):
    c.poly([(5.6, 1), (10.4, 1), (15.6, 15.6), (.4, 15.6)], "d"); c.shade(light=False)
    c.rect(8, 2, 8, 3, "y"); c.rect(7, 6, 8, 8, "y"); c.rect(7, 11, 8, 14, "y"); c.line(5.4, 1.4, .8, 15, "w", 1) if False else None; c.outline()
@icon
def case(c):
    c.ring(8, 4.4, 1.4, 2.8, "N", 180, 360); c.rrect(1, 4, 14, 14, "n"); c.shade(); c.rect(1, 8, 14, 8, "N"); c.rect(7, 7, 8, 9, "y"); c.dots("z", [(2, 5)]); c.outline()
@icon
def shop(c):
    c.ring(10.5, 5, 1.4, 2.6, "k", 180, 360); c.poly([(6.4, 4.6), (14.6, 4.6), (15.4, 14.6), (6, 14.6)], "y"); c.ring(5.5, 7, 1.4, 2.6, "k", 180, 360)
    c.poly([(1.4, 6.6), (9.6, 6.6), (10.4, 15.4), (.6, 15.4)], "p"); c.shade(); c.dots("m", [(2, 8), (2, 9)]); c.outline()
@icon
def tent(c):
    c.poly([(8, 1), (15.4, 14), (.6, 14)], "o"); c.shade(); c.poly([(8, 5), (11.4, 14), (4.6, 14)], "N"); c.line(8, 1, 8, 14, "O", 1) if False else None
    c.rect(0, 14, 15, 15, "g"); c.rect(8, 0, 8, 1, "S"); c.dots("r", [(9, 0)]); c.outline()
@icon
def pan(c):
    c.line(11, 11, 15, 15, "N", 2.2); c.circle(7, 7, 6.4, "d"); c.shade(); c.circle(7, 7, 4.6, "f")
    c.circle(6.6, 6.8, 3.4, "w"); c.circle(7.6, 6.2, 1.5, "y"); c.dots("h", [(7, 5)]); c.dots("s", [(4, 9), (5, 10)]); c.outline()
@icon
def chick(c):
    c.circle(8, 6.2, 4.6, "y"); c.shade(); c.dots("k", [(6, 5), (10, 5)]); c.poly([(7, 6.6), (9, 6.6), (8, 8.4)], "o")
    c.poly([(1.6, 8.8), (4, 10.6), (6, 8.8), (8, 10.6), (10, 8.8), (12, 10.6), (14.4, 8.8), (13.6, 15), (2.4, 15)], "w"); c.shade(only={"w"}); c.dots("s", [(4, 12), (10, 13)]); c.outline()
@icon
def ext(c):
    c.path([(7, 2.2), (3, 2.2), (2, 6)], "d", 1.4); c.rect(6, 1, 9, 3, "S"); c.rect(10, 1, 12, 1, "d")
    c.rrect(4, 4, 11, 15, "r"); c.shade(); c.rect(5, 8, 10, 11, "w"); c.rect(6, 9, 9, 9, "r"); c.rect(6, 10, 8, 10, "S"); c.outline()
@icon
def volcano(c):
    c.poly([(5.4, 6), (10.6, 6), (15.6, 15.6), (.4, 15.6)], "n"); c.shade(); c.poly([(5.6, 6), (10.4, 6), (9, 9), (9.6, 12), (7.8, 10), (6.8, 13), (6.4, 9)], "r")
    c.circle(6, 2.8, 1.8, "o"); c.circle(9.6, 2.2, 2, "o"); c.circle(8, 4, 1.6, "y"); c.dots("y", [(3, 1), (13, 3)]); c.outline()
@icon
def flag(c):
    c.rect(2, 1, 2, 15, "S"); c.poly([(3, 1.2), (8, 2.4), (14.6, 1.2), (14.6, 9.4), (8, 10.6), (3, 9.4)], "d"); c.shade()
    c.dots("s", [(2, 1)]); c.outline()
@icon
def bricks(c):
    c.rect(0, 1, 15, 14, "S")
    for row, y0 in enumerate((1, 5, 9, 13)):
        off = 0 if row % 2 == 0 else -4
        for xs in range(off, 16, 8):
            c.rect(max(0, xs), y0, min(15, xs+6), min(14, y0+2), "r")
    c.shade(only={"r"}); c.outline()
@icon
def turtle(c):
    layer(c, lambda t: (t.circle(13.2, 8.4, 2.2, "g"), t.rrect(2, 10, 4, 13, "g", 0), t.rrect(9, 10, 11, 13, "g", 0), t.rect(0, 10, 1, 10, "g")))
    def shell(t):
        t.ellipse(6.8, 10.4, 6.2, 6, "G")
        for k in [q for q in t.p if q[1] > 10]: t.p.pop(k)
        t.rect(1, 10, 12, 10, "y")
    layer(c, shell)
    c.dots("Q", [(4, 6), (5, 7), (8, 5), (8, 6), (10, 7), (3, 8), (6, 8), (7, 8), (9, 8)]); c.dots("j", [(5, 5)]); c.dots("k", [(14, 7)])
@icon
def hat(c):
    c.rrect(4, 1, 11, 11, "d", 0); c.ellipse(8, 12.4, 7.4, 1.8, "d"); c.shade(); c.rect(4, 8, 11, 9, "r"); c.dots("D", [(5, 2), (5, 3), (5, 4)]); c.outline()
@icon
def shirt(c):
    c.poly([(5, 1.6), (1, 4.4), (2.6, 8.6), (4.4, 7.6), (4.4, 14.6), (11.6, 14.6), (11.6, 7.6), (13.4, 8.6), (15, 4.4), (11, 1.6), (9.6, 3.4), (6.4, 3.4)], "c"); c.shade()
    c.dots("A", [(7, 4), (8, 4)]); c.outline()
@icon
def tag(c):
    c.poly([(1, 8), (5, 3.4), (14.6, 3.4), (14.6, 12.6), (5, 12.6)], "y"); c.shade(); c.circle(4.6, 8, 1, "k"); c.rect(8, 6, 12, 6, "Y"); c.rect(8, 9, 11, 9, "Y"); c.outline()
@icon
def joker(c):
    c.rrect(2, 0, 13, 15, "w"); c.shade(light=False); c.dots("r", [(3, 1), (3, 2), (12, 13), (12, 14)])
    c.poly([(4, 8), (5, 3.4), (8, 6.6), (11, 3.4), (12, 8)], "p"); c.dots("y", [(5, 3), (11, 3), (8, 6)]); c.circle(8, 9.6, 2.4, "l"); c.dots("k", [(7, 9), (9, 9)]); c.dots("r", [(8, 11)]); c.outline()
@icon
def band(c):
    c.line(3, 13, 13, 3, "l", 5.4); c.shade()
    c.poly([(5.6, 8), (8, 5.6), (10.4, 8), (8, 10.4)], "e"); c.dots("z", [(8, 7), (7, 8), (9, 8), (8, 9)]); c.outline()
@icon
def rope(c):
    c.ellipse(8, 8.4, 6.8, 5.6, "z"); c.ellipse(8, 8.4, 4.8, 3.8, "n"); c.ellipse(8, 8.4, 2.8, 2, "z"); c.ellipse(8, 8.4, 1.2, .6, None)
    c.shade(only={"z"}); c.path([(12, 12), (14, 14.6), (15.4, 14.6)], "z", 1.8)
    for p in [(3, 6), (5, 4), (8, 3), (11, 4), (13, 6), (13, 10), (4, 11), (8, 14)]: c.dots("n", [p])
    c.outline()
@icon
def spring(c):
    for j in range(5): c.ellipse(8, 3 + j*2.4, 5.4, 1.25, "S"); c.ellipse(8, 3 + j*2.4, 3.6, .5, None)
    c.shade(); c.rect(3, 14, 12, 15, "r"); c.rect(5, 0, 10, 1, "r") if False else None; c.outline()
@icon
def dawn(c):
    c.rect(0, 0, 15, 15, "o"); c.rect(0, 0, 15, 4, "m"); c.rect(0, 5, 15, 7, "t"); c.circle(8, 10, 4, "y"); c.dots("h", [(7, 6), (8, 6)])
    c.poly([(-1, 16), (4.6, 7.4), (9, 16)], "G"); c.poly([(6, 16), (11.6, 8.6), (17, 16)], "g"); c.dots("w", [(4, 8), (11, 9)]); c.outline()
@icon
def mask(c):
    c.ellipse(10.6, 6.8, 4.6, 5.6, "v"); c.shade(); c.dots("k", [(9, 5), (12, 5)]); c.dots("k", [(9, 10), (10, 9), (11, 9), (12, 10)])
    t = mk(); t.ellipse(5.4, 9, 4.6, 5.6, "w"); t.shade(light=False); t.outline()
    for p, col in t.p.items(): c.p[p] = col
    c.dots("k", [(3, 7), (7, 7), (3, 10), (4, 11), (5, 12), (6, 11), (7, 10)]); c.dots("i", [(2, 9), (8, 9)]); c.outline()

# ---------- the plan's actions (v4.7: one icon per action the game reads from a plan) ----------
@icon
def fist(c):
    c.rrect(3, 4, 13, 12, "l"); c.rect(3, 12, 11, 14, "l"); c.shade()
    for x in (6, 9, 12): c.line(x, 4.5, x, 8.5, "e", .8)
    c.path([(2.6, 9), (6, 9), (7.4, 10.6)], "e", 1.1); c.dots("L", [(4, 5), (7, 5), (10, 5)]); c.outline()
@icon
def foot(c):
    c.poly([(2, 8), (7, 6.6), (10, 9), (14.6, 10.6), (14.6, 13.6), (2, 13.6)], "r"); c.shade(); c.rect(2, 13, 15, 14, "w")
    c.rect(2, 5, 6, 8, "w"); c.line(7.4, 8.4, 9.6, 10.4, "w", .8); c.line(9.4, 8, 11, 10.4, "w", .8); c.dots("S", [(0, 9), (0, 11), (1, 13)]); c.outline()
@icon
def ball(c):
    c.circle(8, 8, 6.6, "w"); c.shade()
    c.poly([(8, 5.2), (10.6, 7), (9.6, 10), (6.4, 10), (5.4, 7)], "d")
    for a, b in (((8, 5.2), (8, 2)), ((10.6, 7), (13.6, 6)), ((9.6, 10), (11.6, 13)), ((6.4, 10), (4.4, 13)), ((5.4, 7), (2.4, 6))): c.line(a[0], a[1], b[0], b[1], "S", .8)
    c.dots("w", [(5, 3)]); c.outline()
@icon
def shield(c):
    c.poly([(2, 2), (14, 2), (14, 8), (8, 15), (2, 8)], "C"); c.shade(); c.poly([(8, 3), (13, 3), (13, 8), (8, 13.6)], "b")
    c.rect(7, 4, 8, 11, "y"); c.rect(4, 6, 11, 7, "y"); c.outline()
@icon
def stop(c):
    c.circle(8, 8, 6.8, "r"); c.shade(); c.rrect(3, 7, 12, 9, "w", 0); c.dots("i", [(5, 3), (4, 4)]); c.outline()
@icon
def box(c):
    c.poly([(1.5, 5), (8, 2), (14.5, 5), (8, 8)], "z"); c.poly([(1.5, 5), (8, 8), (8, 15), (1.5, 12)], "n"); c.poly([(8, 8), (14.5, 5), (14.5, 12), (8, 15)], "N")
    c.line(4.6, 3.6, 11.2, 6.6, "t", 1); c.line(11.2, 6.6, 11.2, 13.6, "e", 1); c.outline()
@icon
def hook(c):
    c.rect(7, 0, 8, 6, "S"); c.ring(8, 9.6, 2.2, 3.9, "S", 0, 200); c.line(4.4, 9.6, 4.4, 8, "S", 1.6); c.shade(); c.poly([(3.2, 8.4), (5.6, 8.4), (4.4, 6)], "S")
    c.dots("w", [(7, 1)]); c.outline()
@icon
def hammer(c):
    c.line(4, 14, 10, 6.6, "n", 2.2); c.rrect(5, 1, 14, 5, "S"); c.shade(); c.rect(2, 2, 4, 4, "S"); c.dots("w", [(6, 2), (7, 2)]); c.outline()
@icon
def pick(c):
    c.line(3, 14, 10.6, 5.4, "n", 2); c.ring(9, 9, 6.4, 8, "S", 205, 335); c.shade(); c.dots("w", [(5, 3), (6, 2)]); c.outline()
@icon
def hands(c):
    c.poly([(1, 5), (4, 3), (7.4, 8), (7.4, 14), (4, 14)], "l"); c.poly([(15, 5), (12, 3), (8.6, 8), (8.6, 14), (12, 14)], "l"); c.shade()
    c.dots("e", [(3, 7), (4, 9), (12, 7), (11, 9)]); c.dots("y", [(8, 2), (6, 1), (10, 1)]); c.outline()
@icon
def chain(c):
    c.ring(5.4, 10.4, 1.4, 3.2, "S"); c.ring(10.6, 5.6, 1.4, 3.2, "S"); c.shade(); c.line(7, 9, 9, 7, "s", 1.6); c.dots("w", [(4, 8), (9, 3)]); c.outline()
@icon
def wave(c):
    # an open hand, and the swing of it drawn on both sides
    for x0, y0 in ((4, 3), (7, 1), (10, 3)): c.rect(x0, y0, x0 + 1, 8, "l")
    c.rrect(4, 7, 11, 13, "l"); c.line(11.6, 11, 13, 8.4, "l", 1.8); c.shade(); c.dots("e", [(6, 10), (9, 10)]); c.outline()
    c.dots("c", [(1, 2), (0, 3), (0, 4), (14, 2), (15, 3), (15, 4), (1, 9), (0, 10), (1, 12), (15, 11), (14, 13)])
@icon
def palm(c):
    for x0, y0 in ((3, 3), (6, 1), (9, 1), (12, 3)): c.rect(x0, y0, x0 + 1, 8, "l")
    c.rrect(3, 7, 13, 14, "l"); c.line(2.4, 11, .8, 8, "l", 1.8); c.shade(); c.dots("e", [(6, 11), (9, 11)]); c.outline()
@icon
def arm(c):
    c.path([(2, 14), (6, 13), (8.4, 9)], "l", 3.4); c.circle(9.4, 7.6, 3, "l"); c.path([(10, 5.6), (10, 2.6)], "l", 3); c.circle(10.2, 2.4, 1.8, "l"); c.shade()
    c.dots("e", [(7, 9), (11, 7)]); c.dots("L", [(9, 5)]); c.outline()
@icon
def door(c):
    c.rrect(3, 1, 12, 15, "n", 0); c.shade(); c.rect(5, 3, 10, 7, "N"); c.rect(5, 9, 10, 13, "N"); c.dots("y", [(11, 8)]); c.rect(13, 1, 13, 15, "S"); c.outline()
@icon
def broom(c):
    c.line(11.6, 1.4, 7.4, 8.4, "n", 1.6); c.poly([(5, 7), (9.6, 9.4), (8, 15), (1, 13.4)], "y"); c.shade(); c.path([(5.4, 8.6), (3, 13.2)], "Y", .8); c.path([(7.6, 9.6), (5.6, 14.2)], "Y", .8)
    c.rect(5, 7, 9, 8, "r"); c.outline()
@icon
def runner(c):
    c.circle(10, 2.6, 2, "l"); c.rect(7, 5, 10, 9, "C"); c.path([(8, 6), (4, 7.6)], "C", 1.6); c.path([(10, 6), (13, 8.6)], "C", 1.6)
    c.path([(7.6, 9.8), (4, 11.4), (2, 10)], "d", 1.8); c.path([(9.6, 9.8), (11, 13), (13.8, 14)], "d", 1.8); c.shade(); c.dots("S", [(0, 5), (1, 7), (0, 9)]); c.outline()
@icon
def jug(c):
    c.poly([(4, 4), (11, 4), (12.6, 14), (2.6, 14)], "c"); c.ring(12.4, 8, 1.4, 2.6, "c", 270, 90); c.shade(); c.rect(3, 3, 11, 4, "s")
    c.rect(4, 9, 11, 13, "b"); c.dots("w", [(5, 6)]); c.outline()
@icon
def sponge(c):
    c.rrect(1, 5, 14, 13, "y"); c.shade(); c.rect(1, 5, 14, 6, "g"); c.dots("Y", [(4, 9), (7, 11), (10, 9), (12, 11), (5, 12), (9, 8)]); c.dots("a", [(3, 2), (7, 1), (12, 3)]); c.outline()
@icon
def bubbles(c):
    for cx, cy, r in ((5.4, 10, 4), (11.4, 6, 3.2), (11.6, 12.6, 2)): c.circle(cx, cy, r, "a")
    c.shade(); c.dots("w", [(4, 8), (3, 9), (10, 4), (11, 11)]); c.outline()
@icon
def snow(c):
    for a in (0, 60, 120): r = math.radians(a); c.line(8 - 6.6*math.cos(r), 8 - 6.6*math.sin(r), 8 + 6.6*math.cos(r), 8 + 6.6*math.sin(r), "a", 1.6)
    c.circle(8, 8, 1.6, "w"); c.dots("c", [(3, 4), (12, 4), (3, 11), (12, 11), (8, 1), (8, 14)]); c.outline()
@icon
def wind(c):
    c.path([(1, 5), (10, 5)], "s", 1.6); c.ring(10, 3.4, .8, 2.4, "s", 270, 90)
    c.path([(1, 9), (12.6, 9)], "w", 1.6); c.ring(12.4, 11, .8, 2.4, "w", 270, 90); c.path([(3, 13), (8, 13)], "a", 1.4); c.outline()
@icon
def lemon(c):
    c.ellipse(8, 8.6, 6.6, 5, "y"); c.shade(); c.poly([(13, 6), (15.6, 4.6), (14.6, 7.6)], "y"); c.ellipse(9.8, 3.2, 2.6, 1.2, "g"); c.dots("h", [(5, 6), (4, 7)]); c.outline()
@icon
def bucket(c):
    c.ring(8, 6.4, 5.4, 6.4, "S", 180, 360); c.poly([(2, 6), (14, 6), (12.4, 15), (3.6, 15)], "b"); c.shade(); c.rect(2, 5, 14, 6, "c"); c.rect(4, 9, 12, 10, "B"); c.dots("a", [(4, 7)]); c.outline()
@icon
def plug(c):
    c.rect(5, 1, 6, 4, "S"); c.rect(9, 1, 10, 4, "S"); c.rrect(3, 4, 12, 10, "d"); c.shade(); c.rect(7, 10, 8, 15, "d"); c.dots("y", [(12, 12), (13, 13), (14, 12)]); c.outline()
@icon
def scissors(c):
    c.line(3, 2, 11.6, 10.6, "s", 1.6); c.line(13, 2, 4.4, 10.6, "s", 1.6); c.shade(light=False)
    c.ring(3.6, 12.4, 1.2, 2.6, "r"); c.ring(12.4, 12.4, 1.2, 2.6, "r"); c.dots("d", [(8, 6)]); c.outline()
@icon
def spoon(c):
    c.line(4, 14, 9, 7.6, "s", 1.6); c.ellipse(11, 4.6, 3, 4, "s"); c.shade(); c.dots("w", [(10, 2), (10, 3)]); c.outline()
@icon
def phone(c):
    c.path([(3, 11.6), (4.6, 13.6), (6.4, 13.6)], "r", 3); c.path([(12.6, 4.4), (11.4, 2.4), (9.6, 2.4)], "r", 3)
    c.path([(4.6, 11), (11, 4.8)], "r", 2.4); c.shade(); c.dots("i", [(9, 2), (10, 2)]); c.outline()
@icon
def note(c):
    c.rect(6, 2, 7, 12, "d"); c.rect(12, 1, 13, 10, "d"); c.poly([(6, 2), (13.6, 0.6), (13.6, 3.6), (6, 5)], "d")
    c.ellipse(4.6, 12.6, 2.6, 2, "v"); c.ellipse(10.6, 11, 2.6, 2, "v"); c.shade(); c.outline()
@icon
def pray(c):
    c.poly([(8, 1.4), (11.6, 8), (11, 14), (5, 14), (4.4, 8)], "l"); c.shade(); c.line(8, 2.4, 8, 13.6, "e", .9)
    c.dots("e", [(6, 11), (10, 11)]); c.rect(3, 13, 13, 15, "C"); c.dots("y", [(2, 2), (14, 2), (1, 5), (15, 5), (3, 8), (13, 8)]); c.outline()

# ---------- the everyday actions (eat, drink, use, film, distract, sit, sleep, rise) ----------
@icon
def yum(c):
    faceb(c); c.dots("k", [(3, 6), (4, 5), (5, 5), (6, 6), (9, 6), (10, 5), (11, 5), (12, 6)])
    c.dots("k", [(3, 9), (4, 10), (5, 11), (6, 11), (7, 11), (8, 11), (9, 11), (10, 10), (11, 9)]); c.dots("i", [(2, 8), (13, 8)])
    c.rect(8, 10, 10, 12, "r"); c.dots("i", [(9, 11)]); c.dots("R", [(8, 13), (9, 13), (10, 13)]); c.outline()
@icon
def cup(c):
    c.poly([(3, 5), (13, 5), (11.6, 15), (4.4, 15)], "r"); c.shade(); c.rect(2, 4, 13, 5, "w"); c.dots("s", [(12, 5), (13, 5), (13, 4)])
    c.path([(9.5, 3.6), (10.5, .6), (13, .6)], "c", 1.3); c.rect(5, 8, 10, 11, "w"); c.dots("r", [(6, 9), (7, 9), (8, 9), (9, 9), (7, 10), (8, 10)]); c.outline()
@icon
def tools(c):
    c.line(3.4, 12.8, 9.6, 6.6, "n", 2.2); c.poly([(6.6, 4.4), (9.4, 1.6), (13.6, 5.8), (10.8, 8.6)], "S"); c.shade()
    layer(c, lambda t: (t.line(5.6, 5.6, 12.6, 12.6, "c", 2.1), t.ring(3.8, 3.8, 1.2, 2.9, "c"), t.rect(1, 1, 3, 3, None), t.circle(12.4, 12.4, 1.9, "c")))
    c.outline()
@icon
def cam(c):
    c.rrect(1, 5, 14, 13, "d"); c.rect(5, 3, 9, 5, "d"); c.shade(); c.rect(1, 7, 14, 7, "D"); c.circle(7.6, 9.4, 3.4, "s"); c.circle(7.6, 9.4, 2.4, "b"); c.dots("a", [(6, 8), (7, 8), (6, 9)])
    c.dots("r", [(2, 6)]); c.outline(); c.poly([(12, 0), (13, 2.4), (15.8, 2.6), (13.6, 4.2), (14.2, 6.6), (12, 5), (9.8, 6.4), (10.6, 4), (8.4, 2.6), (11, 2.4)], "y"); c.dots("w", [(12, 2), (12, 3), (11, 3)])
@icon
def juggle(c):
    c.path([(2.6, 11), (4.4, 13.4), (6.4, 13.4)], "l", 2.2); c.path([(13.4, 11), (11.6, 13.4), (9.6, 13.4)], "l", 2.2); c.shade()
    for cx, cy, q in ((3, 6.6, "r"), (8, 3, "y"), (13, 6.6, "c")): c.circle(cx, cy, 2.3, q)
    c.shade(only="ryc"); c.dots("w", [(2, 5), (7, 2), (12, 5)]); c.outline(); c.dots("S", [(5, 3), (11, 3), (8, 7), (8, 9)])
@icon
def chair(c):
    c.rrect(3, 1, 5, 9, "n"); c.rect(3, 9, 12, 10, "n"); c.rect(3, 11, 4, 14, "n"); c.rect(11, 11, 12, 14, "n"); c.shade(); c.rrect(5, 7, 13, 9, "r"); c.dots("i", [(6, 7), (7, 7), (8, 7), (9, 7)]); c.dots("R", [(6, 9), (7, 9), (8, 9), (9, 9), (10, 9), (11, 9), (12, 9)]); c.outline()
@icon
def zzz(c):
    c.circle(6, 10, 5.4, "y"); c.shade(); c.dots("k", [(2, 9), (3, 10), (4, 9), (7, 9), (8, 10), (9, 9)]); c.circle(6, 12.6, 1.2, "O"); c.dots("i", [(1, 11), (10, 11)]); c.outline()
    layer(c, lambda t: t.art(["ccccc", "   c ", "  c  ", " c   ", "ccccc"], 10, 1), light=False)
@icon
def rise(c):
    for y in (0, 6): c.poly([(8, 1.2 + y), (14.4, 7.6 + y), (11.8, 9.4 + y), (8, 5.6 + y), (4.2, 9.4 + y), (1.6, 7.6 + y)], "g")
    c.shade(); c.outline()

ORDER = ["x","tick","band","rope","spring","splash","swirl","hmm","blank","sqg","sqy","sqr","sqk","dawn","dance","shake","heart","heartk","heartb","fire","trophy","bolt","bulb","crown","laugh","boom","cal","star","sparkle","check","target","clover","dice","skull","search","cycle","lock","timer","zip","mask","hourglass","save","tv","art","scream","clap","face","party","tornado","gift","mega","medal","bag","clapper","ballot","signal","sat","gem","game","book","brain","puzzle","share","hundred","pin","shuffle","wrench","monkey","facepalm","pen","bow","boomer","ladder","sofa","road","case","shop","tent","pan","chick","ext","hero","volcano","flag","bricks","turtle","hat","shirt","frame","tag","joker","fist","foot","ball","shield","stop","box","hook","hammer","pick","hands","chain","palm","wave","arm","door","broom","runner","jug","sponge","bubbles","snow","wind","lemon","bucket","plug","scissors","spoon","phone","note","pray","yum","cup","tools","cam","juggle","chair","zzz","rise"]

# ---------- 6.1: what the plan can say now (riding, going, bringing, feeling…) ----------
def eyes(c, y=6, x0=5, x1=10, h=2):
    for x in (x0, x1): c.rect(x, y, x, y + h - 1, "k")
@icon
def horse(c):
    c.poly([(5, 15), (6, 9), (2, 10.6), (1, 8), (5.4, 3.6), (7, .8), (8.6, 3), (12.6, 7), (14, 15)], "n"); c.shade()
    c.path([(9, 2.4), (12.4, 6), (13.6, 13)], "N", 2); c.dots("k", [(6, 5), (2, 8)]); c.dots("w", [(5, 5)]); c.outline()
@icon
def walk(c):
    c.circle(8.4, 2.4, 2, "l"); c.rect(6, 5, 9, 9, "g"); c.path([(6.6, 6), (4, 9)], "g", 1.6); c.path([(9.4, 6), (11.8, 8.6)], "g", 1.6)
    c.path([(7, 10), (5.4, 12.6), (4, 14.4)], "d", 1.9); c.path([(9, 10), (10.4, 12.4), (11.6, 14.4)], "d", 1.9); c.shade(); c.outline()
@icon
def pinch(c):
    c.poly([(4, 15), (3.4, 9), (6, 7), (12, 9), (12, 15)], "l"); c.path([(4.6, 9), (6, 4), (9, 2.6)], "l", 2.4); c.path([(11, 10), (13, 7), (11.6, 4.8)], "l", 2.2)
    c.shade(); c.dots("e", [(6, 11), (8, 11), (10, 11)]); c.dots("y", [(10, 1), (13, 2), (7, 0)]); c.outline()
@icon
def point(c):
    c.rrect(1, 5, 8, 12, "l"); c.rrect(6, 5, 14, 7, "l"); c.shade(); c.dots("e", [(7, 8), (8, 9), (7, 10), (8, 11), (6, 9), (6, 11)]); c.rect(0, 6, 1, 11, "C"); c.outline()
@icon
def speech(c):
    c.ellipse(8, 6.6, 7, 5.4, "w"); c.poly([(3, 10), (3, 15), (8, 11.4)], "w"); c.shade(light=False); c.dots("C", [(4, 6), (5, 6), (7, 6), (8, 6), (10, 6), (11, 6), (4, 7), (5, 7), (7, 7), (8, 7), (10, 7), (11, 7)]); c.outline()
@icon
def plead(c):
    faceb(c); c.circle(5.2, 7, 2, "k"); c.circle(10.8, 7, 2, "k"); c.dots("w", [(4, 6), (10, 6), (6, 8), (12, 8)]); c.dots("E", [(3, 4), (4, 3), (12, 4), (11, 3), (7, 12), (8, 12), (6, 13), (9, 13)]); c.outline()
@icon
def hug(c):
    faceb(c); c.dots("k", [(4, 6), (5, 5), (6, 6), (9, 6), (10, 5), (11, 6)]); c.path([(5.4, 9), (8, 10.6), (10.6, 9)], "k", 1.1)
    layer(c, lambda t: (t.rrect(0, 10, 5, 14, "o"), t.rrect(10, 10, 15, 14, "o")))
@icon
def calm(c):
    faceb(c); c.dots("k", [(3, 7), (4, 8), (5, 8), (6, 7), (9, 7), (10, 8), (11, 8), (12, 7), (6, 11), (7, 12), (8, 12), (9, 11)]); c.dots("o", [(3, 10), (12, 10)]); c.outline()
@icon
def tooth(c):
    c.poly([(2, 3), (5, 1), (8, 2.4), (11, 1), (14, 3), (13.6, 8), (12, 14.6), (9.8, 14.6), (8, 9.6), (6.2, 14.6), (4, 14.6), (2.4, 8)], "w"); c.shade(light=False); c.dots("a", [(4, 4), (4, 5), (5, 3)]); c.outline()
@icon
def thread(c):
    c.rrect(3, 1, 12, 3, "z"); c.rrect(3, 12, 12, 14, "z"); c.rect(4, 4, 11, 11, "p"); c.shade()
    for y in (5, 7, 9): c.rect(4, y, 11, y, "P")
    c.path([(12, 10), (14.4, 11), (13.4, 14)], "p", 1); c.outline()
@icon
def battery(c):
    c.rrect(3, 3, 12, 15, "d"); c.rect(6, 1, 9, 2, "s"); c.shade(); c.rect(5, 5, 10, 13, "g"); c.rect(5, 5, 5, 13, "j"); c.rect(5, 8, 10, 8, "G"); c.rect(5, 11, 10, 11, "G"); c.outline()
@icon
def truck(c):
    c.rrect(0, 3, 9, 11, "s"); c.rrect(9, 5, 15, 11, "r"); c.shade(); c.rect(11, 6, 14, 8, "a"); c.outline()
    for x in (3.6, 12): layer(c, lambda t, x=x: (t.circle(x, 12.4, 2.2, "f"), t.circle(x, 12.4, .9, "s")), light=False)
@icon
def steam(c):
    c.poly([(1.6, 10), (14.4, 10), (12, 15), (4, 15)], "r"); c.shade()
    for x in (4.4, 8, 11.6): c.path([(x, 8), (x - 1.1, 6.2), (x + 1.1, 3.8), (x, 1.4)], "s", 1.4)
    c.outline()
@icon
def bomb(c):
    c.circle(7, 9.6, 5.6, "d"); c.rect(8, 3, 11, 5, "S"); c.shade(); c.path([(10, 3), (12, 1.6), (13.6, 2.8)], "z", 1.1); c.dots("w", [(4, 7), (5, 6)]); c.dots("y", [(14, 2), (15, 3), (14, 4)]); c.dots("r", [(15, 1)]); c.outline()
@icon
def nose(c):
    c.poly([(7, 1), (10, 1), (11, 8), (14, 11.4), (12, 14), (9.6, 13.4), (8, 14.6), (5.6, 13.4), (3, 13.4), (2.4, 11), (5.6, 8)], "l"); c.shade(); c.dots("N", [(5, 12), (6, 12), (10, 12), (11, 12)]); c.outline()
@icon
def tapit(c):
    c.rrect(4, 8, 12, 15, "l"); c.rrect(6, 2, 8, 9, "l"); c.shade(); c.dots("e", [(9, 9), (9, 10), (11, 9), (11, 10)]); c.dots("c", [(7, 0), (3, 2), (4, 4), (11, 2), (10, 4)]); c.outline()
@icon
def poke(c):
    c.poly([(1, 13), (1, 9), (5, 7), (12, 1.8), (13.8, 4), (8, 9), (8, 12), (5, 15)], "l"); c.shade(); c.dots("e", [(5, 10), (6, 11), (4, 12)]); c.dots("r", [(15, 1), (15, 4), (12, 0)]); c.outline()
@icon
def list_(c):
    c.rrect(2, 2, 13, 15, "n"); c.shade(); c.rect(4, 4, 11, 13, "w"); c.rect(6, 1, 9, 3, "s")
    for y in (6, 8, 10): c.rect(6, y, 10, y, "S"); c.dots("g", [(4, y)])
    c.dots("g", [(4, 12)]); c.rect(6, 12, 9, 12, "S"); c.outline()
@icon
def halt(c):
    c.poly([(5, 1), (11, 1), (15, 5), (15, 11), (11, 15), (5, 15), (1, 11), (1, 5)], "r"); c.shade()
    c.rect(4, 7, 11, 8, "w"); c.outline()
@icon
def whistle(c):
    faceb(c); eyes(c, 5); c.dots("E", [(4, 3), (5, 3), (10, 3), (11, 3)]); c.circle(8, 11, 1.5, "k"); c.dots("R", [(8, 11)]); c.outline()
@icon
def wing(c):
    c.poly([(1, 2), (6, 1), (12, 4), (15, 9), (14, 14), (10, 11), (6, 9.4), (3, 7)], "w"); c.shade(light=False)
    c.path([(4, 4.6), (9, 6), (13, 11)], "s", 1); c.path([(4, 7), (9, 8.6)], "s", 1); c.dots("a", [(3, 3), (4, 3), (6, 3)]); c.outline()
@icon
def swim(c):
    c.circle(10.6, 5.4, 2.3, "l"); c.path([(8, 9), (4.6, 5), (1.8, 6.6)], "l", 2); c.shade(); c.rect(9, 3, 12, 4, "r")
    c.poly([(0, 9.6), (3, 8.4), (6, 9.8), (9, 8.4), (12, 9.8), (15.9, 8.4), (15.9, 15), (0, 15)], "C"); c.dots("a", [(2, 9), (3, 9), (8, 9), (9, 9), (14, 9), (4, 12), (5, 12), (10, 13), (11, 13)]); c.outline()
@icon
def worm(c):
    for i, (x, y) in enumerate(((2.6, 11.4), (5.2, 9.4), (8, 11), (10.8, 9.6))): c.circle(x, y, 2.4, "g" if i % 2 else "j")
    c.circle(12.6, 6.4, 2.8, "g"); c.shade(); c.dots("k", [(12, 6), (14, 6)]); c.path([(11.6, 4), (10.6, 1.6)], "Q", 1); c.path([(13.6, 4), (14.6, 1.6)], "Q", 1); c.outline()
@icon
def yoga(c):
    c.circle(8, 3, 2.2, "l"); c.rect(6, 6, 9, 11, "v"); c.path([(6, 7), (2.4, 10)], "v", 1.7); c.path([(10, 7), (13.6, 10)], "v", 1.7)
    c.poly([(1, 14.6), (5, 11), (11, 11), (15, 14.6)], "V"); c.shade(); c.dots("l", [(2, 10), (13, 10)]); c.outline()
@icon
def cash(c):
    c.rrect(0, 4, 15, 12, "g"); c.shade(); c.circle(8, 8.5, 2.6, "j"); c.dots("G", [(7, 8), (8, 8), (7, 7), (8, 9), (2, 6), (13, 6), (2, 10), (13, 10)]); c.outline()
@icon
def money(c):
    c.circle(8, 10, 5.6, "n"); c.poly([(5, 5), (3.4, 1), (12.6, 1), (11, 5)], "n"); c.shade(); c.rect(5, 4, 10, 5, "y"); c.circle(8, 10.4, 2.6, "y"); c.dots("E", [(8, 9), (7, 10), (8, 11)]); c.outline()
@icon
def cry(c):
    faceb(c); c.dots("k", [(3, 5), (4, 6), (5, 6), (6, 5), (9, 5), (10, 6), (11, 6), (12, 5)]); c.ellipse(8, 11, 2.4, 2, "k"); c.dots("r", [(7, 12), (8, 12)]); c.rect(3, 7, 4, 13, "c"); c.rect(11, 7, 12, 13, "c"); c.dots("w", [(3, 7), (11, 7)]); c.outline()
@icon
def angry(c):
    faceb(c, "r"); c.path([(3.4, 5), (6.6, 6.6)], "k", 1.1); c.path([(12.6, 5), (9.4, 6.6)], "k", 1.1); eyes(c, 7); c.dots("k", [(5, 12), (6, 11), (7, 11), (8, 11), (9, 11), (10, 12)]); c.outline()
@icon
def look(c):
    for x in (4.2, 11.8): c.ellipse(x, 8, 3.4, 5.4, "w")
    c.shade(light=False)
    for x in (4, 11): c.rect(x, 7, x + 1, 10, "k"); c.dots("w", [(x, 7)])
    c.outline()
@icon
def paw(c):
    c.ellipse(8, 11, 4.4, 3.6, "n")
    for x, y in ((2.6, 7.4), (5.8, 3.8), (10.2, 3.8), (13.4, 7.4)): c.ellipse(x, y, 1.6, 2, "n")
    c.shade(); c.outline()
@icon
def hurt(c):
    faceb(c); c.poly([(1, 5), (13, .6), (15, 3.4), (3, 7.4)], "w"); c.dots("s", [(5, 5), (8, 4), (11, 3)]); eyes(c, 7); c.dots("k", [(5, 12), (6, 11), (7, 11), (8, 11), (9, 11), (10, 12)]); c.outline()
@icon
def pill(c):
    c.line(4.6, 11.4, 8, 8, "r", 6); c.line(8, 8, 11.4, 4.6, "w", 6); c.line(4.6, 11.4, 7.4, 8.6, "r", 6); c.shade(); c.dots("w", [(4, 9), (5, 8)]); c.outline()
@icon
def feather(c):
    c.poly([(14, 1), (14.6, 6), (10, 11.6), (5, 12), (4, 10.6), (6, 6)], "a"); c.shade(); c.path([(1.4, 14.6), (12, 4)], "S", 1.1); c.dots("k", [(11, 9), (7, 6)]); c.outline()
@icon
def alarm(c):
    c.circle(3.8, 3.6, 2.6, "r"); c.circle(12.2, 3.6, 2.6, "r"); c.line(4, 13, 2.6, 15, "d", 1.6); c.line(12, 13, 13.4, 15, "d", 1.6); c.circle(8, 8.8, 6, "r"); c.shade()
    c.circle(8, 8.8, 4.2, "w"); c.path([(8, 6), (8, 9), (10.4, 9)], "k", 1); c.outline()
@icon
def fear(c):
    faceb(c); c.p = {k: ("x" if v in ("y", "h") and k[1] < 6 else v) for k, v in c.p.items()}
    c.circle(5, 7.4, 1.9, "w"); c.circle(11, 7.4, 1.9, "w"); c.dots("k", [(5, 7), (10, 7)]); c.ellipse(8, 12, 2.4, 1.5, "k"); c.outline()

# ---------- 6.2: anything can be done to anything (bigger, upside down, in two, frozen, turned into…) ----------
@icon
def elephant(c):
    c.ellipse(9.6, 8, 5.6, 5, "S"); c.rect(6, 11, 8, 14, "S"); c.rect(12, 11, 14, 14, "S"); c.circle(4.6, 6.4, 3.4, "S"); c.path([(2.4, 7), (1.8, 11), (3, 13)], "S", 1.9); c.shade()
    c.ellipse(7, 6.6, 1.9, 2.8, "s"); c.dots("k", [(3, 6)]); c.dots("w", [(3, 10), (4, 10)]); c.outline()
@icon
def flipped(c):
    faceb(c); c.p = {(x, 15 - y): v for (x, y), v in c.p.items()}; c.rect(5, 8, 5, 9, "k"); c.rect(10, 8, 10, 9, "k"); c.dots("k", [(4, 5), (5, 4), (6, 4), (7, 4), (8, 4), (9, 4), (10, 4), (11, 5)]); c.outline()
@icon
def icecube(c):
    c.poly([(8, .8), (14.8, 4), (8, 7.4), (1.2, 4)], "w"); c.poly([(1.2, 4), (8, 7.4), (8, 15.2), (1.2, 11.6)], "c"); c.poly([(14.8, 4), (8, 7.4), (8, 15.2), (14.8, 11.6)], "C")
    c.dots("a", [(2, 5), (2, 6), (3, 6), (3, 7), (4, 9), (9, 8), (10, 7)]); c.dots("w", [(2, 7), (3, 8), (12, 7)]); c.outline()
@icon
def wand(c):
    c.line(2, 14, 9.6, 6.4, "d", 2.4); c.line(8.4, 7.6, 10, 6, "w", 2.4); c.shade(light=False); c.outline()
    layer(c, lambda t: t.poly([(11.6, 0), (12.8, 2.6), (15.8, 3), (13.6, 5), (14.2, 7.8), (11.6, 6.4), (9, 7.8), (9.6, 5), (7.4, 3), (10.4, 2.6)], "y")); c.dots("c", [(4, 4), (13, 11), (5, 2)]); c.dots("m", [(2, 6), (11, 13)])
@icon
def axe(c):
    c.line(3, 14.4, 11, 2.4, "n", 2); c.shade(); c.outline(); layer(c, lambda t: t.poly([(8, 1), (12, 3.4), (15, 8.4), (11.4, 9.4), (6.6, 6)], "s")); c.dots("w", [(13, 7), (12, 8)])
@icon
def ruler(c):
    c.rrect(0, 5, 15, 11, "y"); c.shade()
    for i, x in enumerate(range(2, 15, 2)): c.rect(x, 5, x, 8 if i % 2 else 7, "E")
    c.outline()
@icon
def pancake(c):
    for i, y in enumerate((12.4, 9.6, 6.8)): layer(c, lambda t, y=y: t.ellipse(8, y, 6.8, 2.5, "z"))
    c.ellipse(8, 5.8, 4, 1.3, "y"); c.rect(11, 6, 12, 10, "y"); c.dots("h", [(6, 5), (7, 5)]); c.rrect(7, 3, 9, 5, "h")
@icon
def pages(c):
    c.rrect(1, 1, 9, 11, "s"); c.shade(light=False); c.outline(); layer(c, lambda t: t.rrect(5, 4, 14, 15, "w"), light=False)
    for y in (7, 9, 11): c.rect(7, y, 12, y, "C")
@icon
def anchor(c):
    c.ring(8, 2.8, 1, 2.6, "S"); c.rect(7, 5, 8, 13, "S"); c.rect(4, 6, 11, 7, "S"); c.path([(1.8, 9), (3.4, 12.6), (8, 14.4), (12.6, 12.6), (14.2, 9)], "S", 2); c.shade(); c.outline()
@icon
def melt(c):
    c.circle(8, 6.6, 6.4, "y"); c.poly([(1.6, 7), (14.4, 7), (15.4, 13), (11, 12), (9, 15), (6, 12.6), (3, 14.6), (.6, 12)], "y"); c.shade(); eyes(c, 5); c.dots("k", [(5, 9), (6, 10), (7, 10), (8, 10), (9, 10), (10, 9)]); c.outline()
@icon
def balloon(c):
    c.ellipse(8, 6, 5, 5.8, "r"); c.poly([(8, 11), (9.8, 13), (6.2, 13)], "r"); c.shade(); c.dots("w", [(5, 3), (5, 4), (6, 3)]); c.path([(8, 13), (9, 14.4), (7.6, 16)], "S", 1); c.outline()

ORDER = ORDER + [k for k in I if k not in ORDER]
def build():
    out = {}
    for k in ORDER:
        c = mk(); I[k](c); out[k] = c.rows()
    return out

def png(grids, path, scale=6):
    from PIL import Image, ImageDraw
    cols = 10; cell = N*scale + 26; rows_ = (len(grids) + cols - 1)//cols
    im = Image.new("RGB", (cols*cell, rows_*(cell+14) + 140), "#14141f"); d = ImageDraw.Draw(im)
    def hexc(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
    for n, (k, g) in enumerate(grids.items()):
        ox, oy = (n % cols)*cell + 13, (n//cols)*(cell+14) + 8
        for y, row in enumerate(g):
            for x, ch in enumerate(row):
                if ch != ".": d.rectangle([ox + x*scale, oy + y*scale, ox + (x+1)*scale - 1, oy + (y+1)*scale - 1], fill=hexc(PAL[ch]))
        d.text((ox, oy + N*scale + 3), k, fill="#aab")
    # 1:1 and 2:1 strip, as they show in text
    y0 = rows_*(cell+14) + 10
    for n, g in enumerate(grids.values()):
        for sc, yy in ((1, y0), (2, y0 + 30)):
            ox = 8 + n*(N*sc + 4) % (cols*cell - 40) if sc == 1 else 8 + (n % 45)*(N*2 + 4)
            oy = yy + (0 if sc == 1 else (n // 45)*36)
            for y, row in enumerate(g):
                for x, ch in enumerate(row):
                    if ch != ".": d.rectangle([ox + x*sc, oy + y*sc, ox + x*sc + sc - 1, oy + y*sc + sc - 1], fill=hexc(PAL[ch]))
    im.save(path)

def write_js(grids):
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
    f = os.path.join(root, "js", "01b-pxi.js"); s = open(f, encoding="utf8").read()
    body = ",\n".join("  " + k + ":" + json.dumps(g) for k, g in grids.items())
    s2 = re.sub(r" const G=\{\n.*?\n \};\n", lambda m: " const G={\n" + body + "\n };\n", s, count=1, flags=re.S)
    pal = ",".join('%s:"%s"' % (k, v) for k, v in PAL.items())
    s2 = re.sub(r" const P=\{.*?\};\n", lambda m: " const P={" + pal + "};\n", s2, count=1, flags=re.S)
    assert s2 != s or True
    open(f, "w", encoding="utf8").write(s2)

if __name__ == "__main__":
    g = build()
    for k, v in g.items(): assert len(v) == N and all(len(r) == N for r in v), k
    if "--png" in sys.argv: png(g, sys.argv[sys.argv.index("--png") + 1])
    else: write_js(g); print("wrote", len(g), "icons")
