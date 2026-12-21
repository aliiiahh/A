#!/usr/bin/env python3
"""Builds fonts/*.woff2: the game's two Arabic faces with BIGGER dots under ي (yeh), self-hosted.

Why: under the heavy ي bowl the two dots look tiny (Tajawal 800/900, what iPhones show) and in the pixel
face (Handjet, what Android and desktop Chrome show) each dot is a single pixel. Both fonts are SIL OFL 1.1;
the patched copies get their own family name ("FZ ...") as the licence asks for modified versions.

Usage: pip install fonttools brotli; python3 scripts/fonts/patch-fonts.py <dir with handjet.ttf taj500.ttf taj800.ttf taj900.ttf>
Sources: fonts.gstatic.com (Handjet v23 Bold, Tajawal v12 500/800/900)."""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import ttProgram
from fontTools.subset import Subsetter, Options

src = sys.argv[1] if len(sys.argv) > 1 else "."
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "fonts")
os.makedirs(out, exist_ok=True)

def rename(f, fam, style):
    full = fam + " " + style
    ps = (fam + "-" + style).replace(" ", "")
    for r in f["name"].names:
        if r.nameID in (1, 16): r.string = fam
        elif r.nameID == 2: r.string = style
        elif r.nameID in (4,): r.string = full
        elif r.nameID == 6: r.string = ps
        elif r.nameID == 3: r.string = ps + ";fz"
    f["name"].removeNames(nameID=16); f["name"].removeNames(nameID=17)

def contours(g, gl):
    coords, ends, flags = g.getCoordinates(gl); st = 0; out = []
    for e in ends: out.append(list(range(st, e + 1))); st = e + 1
    return coords, out

def save(f, name, ranges):
    opt = Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]; opt.notdef_outline = True; opt.hinting = True
    s = Subsetter(opt); s.populate(unicodes=ranges); s.subset(f)
    f.flavor = "woff2"; p = os.path.join(out, name); f.save(p); print(name, os.path.getsize(p), "bytes")

ARABIC = list(range(0x0600, 0x0700)) + list(range(0xFB50, 0xFE00)) + list(range(0xFE70, 0xFF00))
LATIN = list(range(0x20, 0x100)) + list(range(0x2000, 0x2070)) + [0x20AC] + list(range(0x2190, 0x2200)) + list(range(0x25A0, 0x2600))

# ---- Tajawal: scale the two dots under every yeh form, spread them so they never merge, drop the bowl's dots a little lower ----
def taj(fn, weight, outname):
    f = TTFont(os.path.join(src, fn)); gl = f["glyf"]
    for gname, k, dy in (("uni064A", 1.4, -26), ("uniFEF2", 1.4, -26), ("uniFEF3", 1.25, -8), ("uniFEF4", 1.25, -8)):
        g = gl[gname]; coords, cs = contours(g, gl)
        dots = []
        for idx in cs:
            xs = [coords[i][0] for i in idx]; ys = [coords[i][1] for i in idx]
            w, h = max(xs) - min(xs), max(ys) - min(ys)
            if w < 300 and h < 300 and max(ys) < 0: dots.append((idx, (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, w))
        assert len(dots) == 2, (fn, gname, len(dots))
        dots.sort(key=lambda d: d[1]); gap = dots[1][1] - dots[0][1]; need = dots[0][3] * k + 42; spread = max(0, (need - gap) / 2)
        for j, (idx, cx, cy, w) in enumerate(dots):
            ncx = cx + (-spread if j == 0 else spread)
            for i in idx:
                x, y = coords[i]; coords[i] = (round(ncx + (x - cx) * k), round(cy + dy + (y - cy) * k))
        g.coordinates = coords; g.program = ttProgram.Program(); g.program.fromBytecode(b""); g.recalcBounds(gl)
    rename(f, "FZ Tajawal", {500: "Medium", 800: "ExtraBold", 900: "Black"}[weight]); f["OS/2"].usWeightClass = weight
    save(f, outname, ARABIC + LATIN)

# ---- Handjet: the two-dots-below part is two "pixel" components: make each one 1.5x and space them ----
def handjet(s, spread, fam, outname):
    f = TTFont(os.path.join(src, "handjet.ttf")); gl = f["glyf"]
    from fontTools.ttLib.tables._g_l_y_f import GlyphComponent
    part = gl["_part.arTwodotshorizontalbelow"]; assert part.isComposite() and len(part.components) == 2
    for c, tx in zip(sorted(part.components, key=lambda c: c.x), (-spread, spread)):
        # pixel spans -144..624 (centre 240): offset so the scaled square is centred on (tx, -860)
        c.transform = [[s, 0], [0, s]]; c.x = round(tx - s * 240); c.y = round(-900 - s * 240)
        c.flags = (c.flags | 0x8) & ~0x40 & ~0x80   # WE_HAVE_A_SCALE, not x/y scale or 2x2
    rename(f, fam, "Bold")
    save(f, outname, ARABIC + LATIN)

handjet(1.25, 640, "FZ Pixel", "fz-pixel.woff2")           # everywhere: modest dots
handjet(1.99, 780, "FZ Pixel Name", "fz-pixel-name.woff2")   # player names: big square dots
taj("taj500.ttf", 500, "fz-tajawal-500.woff2")
taj("taj800.ttf", 800, "fz-tajawal-800.woff2")
taj("taj900.ttf", 900, "fz-tajawal-900.woff2")
