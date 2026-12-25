# Outlines of the headline font, for the cut-paper letters on the walls (src/Experience/words).
#   uv run --no-project --with fonttools --with brotli --with uharfbuzz python scripts/letters.py
# Writes src/Experience/words/amara.json: advance widths, kerning and outlines, in thousandths of an em.
import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import uharfbuzz as hb, io

CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&+%.,!?'’-–:/()"
f = TTFont("public/fonts/Amara-Black.woff2")
f.flavor = None
raw = io.BytesIO(); f.save(raw)
em = f["head"].unitsPerEm
k = 1000 / em
cmap, gs = f.getBestCmap(), f.getGlyphSet()
chars = [c for c in CHARS if ord(c) in cmap]
print("missing:", "".join(c for c in CHARS if ord(c) not in cmap) or "none")
r = lambda p: [round(p[0] * k), round(p[1] * k)]
glyphs = {}
for c in chars:
    pen = DecomposingRecordingPen(gs); gs[cmap[ord(c)]].draw(pen)
    d = []
    for op, a in pen.value:
        if op == "moveTo": d.append(["M", *r(a[0])])
        elif op == "lineTo": d.append(["L", *r(a[0])])
        elif op == "curveTo": d.append(["C", *r(a[0]), *r(a[1]), *r(a[2])])
        elif op == "qCurveTo":
            pts = list(a)
            for i in range(len(pts) - 1):
                end = pts[-1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                d.append(["Q", *r(pts[i]), *r(end)])
    glyphs[c] = {"w": round(gs[cmap[ord(c)]].width * k), "d": [x for s in d for x in s]}
face = hb.Face(raw.getvalue()); font = hb.Font(face)
def width(t):
    b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(font, b, {"kern": True, "liga": False})
    return sum(p.x_advance for p in b.glyph_positions) * 1000 / face.upem
one = {c: width(c) for c in chars}
kern = {}
for a in chars:
    for b in chars:
        v = round(width(a + b) - one[a] - one[b])
        if abs(v) > 4: kern[a + b] = v
os2 = f["OS/2"]
json.dump({"cap": round(getattr(os2, "sCapHeight", 700) * k), "x": round(getattr(os2, "sxHeight", 500) * k), "kern": kern, "glyphs": glyphs}, open("src/Experience/words/amara.json", "w"), separators=(",", ":"))
print(len(glyphs), "letters,", len(kern), "kerned pairs, cap", os2.sCapHeight * k)
