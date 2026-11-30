"""Builds the HALA DNA Corporate card art from the Figma card design (320 × 202 frame).

Outputs, all on the 336 × 212 chassis (ISO/IEC 7810 ID-1, 1.586):
  media/cards/backgrounds/{green,lime,navy}.svg   background and H pattern only
  media/cards/{corporate,corporate-mada,corporate-platinum}.svg
                                                  in-app art: background, Hala logo, product line.
                                                  The network mark, last 4 and card type are live (payment-cards.js).
  media/cards/wallet/*.svg                        1536 × 969 file for Apple Pay, Google Pay and network review:
                                                  square corners, network mark and product identifier included.
  media/networks/mada-black.svg                   mada single colour, for light card art.

Text is outlined from Hala DS Font so the files render without the font.
Run: python3 media/cards/source/build.py   (needs fonttools)
"""
import os
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
CARDS = os.path.join(ROOT, "media", "cards")
NETWORKS = os.path.join(ROOT, "media", "networks")
FONT = os.path.expanduser("~/Library/Fonts/HalaDSFont-Medium.ttf")

W, H = 336, 212
SCALE = W / 320
EDGE = 21
CORNER = "M0 12.48C0 5.588 5.588 0 12.48 0H323.52C330.412 0 336 5.588 336 12.48V199.52C336 206.412 330.412 212 323.52 212H12.48C5.588 212 0 206.412 0 199.52V12.48Z"

BACKGROUNDS = {"green": "#1A4623", "lime": "#66B147", "navy": "#121B24"}

# Pattern centre lines in the 320 × 202 Figma frame: (points, fillet radius). Stroke 7, white at 5 %.
PATTERN = [
    ([(-20, -23.52), (143.32, 56.41), (143.32, -20)], 28),
    ([(-20, 160.26), (165.94, 81.13), (340, 154.88)], 27),
    ([(-20, 227.21), (135.1, 168.12), (135.1, 230)], 6),
    ([(196.25, 230), (196.25, 167.92), (340, 222.43)], 6),
]

CARDS_SPEC = {
    "corporate": {"bg": "green", "ink": "#5FB23C", "network": ("visa-white.svg", 23), "tier": "Business", "tier_ink": "#FFFFFF"},
    "corporate-mada": {"bg": "lime", "ink": "#000000", "network": ("mada-black.svg", 23), "tier": None, "tier_ink": None},
    "corporate-platinum": {"bg": "navy", "ink": "#A3A3A3", "network": ("visa-white.svg", 23), "tier": "Platinum Business", "tier_ink": "#FFFFFF"},
}
PRODUCT_LINE = "CORPORATE CARD"


def fillet_path(points, radius):
    import math
    out = [f"M{points[0][0]:.2f} {points[0][1]:.2f}"]
    for i in range(1, len(points) - 1):
        p0, p1, p2 = points[i - 1], points[i], points[i + 1]
        a = (p0[0] - p1[0], p0[1] - p1[1])
        b = (p2[0] - p1[0], p2[1] - p1[1])
        la, lb = math.hypot(*a), math.hypot(*b)
        ua, ub = (a[0] / la, a[1] / la), (b[0] / lb, b[1] / lb)
        angle = math.acos(max(-1, min(1, ua[0] * ub[0] + ua[1] * ub[1])))
        t = radius / math.tan(angle / 2)
        s = (p1[0] + ua[0] * t, p1[1] + ua[1] * t)
        e = (p1[0] + ub[0] * t, p1[1] + ub[1] * t)
        sweep = 1 if (ua[0] * ub[1] - ua[1] * ub[0]) < 0 else 0
        out.append(f"L{s[0]:.2f} {s[1]:.2f}A{radius} {radius} 0 0 {sweep} {e[0]:.2f} {e[1]:.2f}")
    out.append(f"L{points[-1][0]:.2f} {points[-1][1]:.2f}")
    return "".join(out)


def pattern():
    paths = "".join(f'<path d="{fillet_path(p, r)}"/>' for p, r in PATTERN)
    return (f'<g id="Pattern" transform="scale({SCALE})" stroke="#FFFFFF" stroke-opacity="0.05" '
            f'stroke-width="7" fill="none">{paths}</g>')


class Text:
    def __init__(self, path):
        self.font = TTFont(path)
        self.glyphs = self.font.getGlyphSet()
        self.cmap = self.font.getBestCmap()
        self.upm = self.font["head"].unitsPerEm
        self.cap = self.font["OS/2"].sCapHeight

    def width(self, text, cap, tracking=0):
        k = cap / self.cap
        return sum(self.glyphs[self.cmap[ord(c)]].width * k for c in text) + tracking * (len(text) - 1)

    def outline(self, text, cap, x, top, tracking=0, align="start"):
        k = cap / self.cap
        if align == "end":
            x -= self.width(text, cap, tracking)
        pen = SVGPathPen(self.glyphs)
        cursor = x
        for c in text:
            name = self.cmap[ord(c)]
            glyph = self.glyphs[name]
            glyph.draw(TransformPen(pen, (k, 0, 0, -k, cursor, top + cap)))
            cursor += glyph.width * k + tracking
        return pen.getCommands()


def wordmark(ink):
    d = open(os.path.join(CARDS, "source", "hala-wordmark.path")).read()
    width = 94.5
    k = width / 80.8
    x = W - EDGE - width
    return (f'<path id="Hala logo" transform="translate({x:.2f} {EDGE}) scale({k:.4f}) translate(-235.2 -16)" '
            f'fill="{ink}" d="{d}"/>')


def product_line(text, ink):
    cap = 8 * SCALE
    right = 299 * SCALE
    left = 205 * SCALE
    tracking = (right - left - text.width(PRODUCT_LINE, cap)) / (len(PRODUCT_LINE) - 1)
    d = text.outline(PRODUCT_LINE, cap, right, 71 * SCALE, tracking, align="end")
    return f'<path id="Product line" fill="{ink}" d="{d}"/>'


def network_block(text, spec):
    file, height = spec["network"]
    src = open(os.path.join(NETWORKS, file)).read()
    view = re.search(r'viewBox="([^"]+)"', src).group(1)
    vx, vy, vw, vh = map(float, view.split())
    width = height * vw / vh
    inner = re.sub(r"^<svg[^>]*>|</svg>\s*$", "", src.strip())
    parts = [f'<svg id="Network mark" x="{EDGE}" y="{EDGE}" width="{width:.2f}" height="{height}" viewBox="{view}">{inner}</svg>']
    if spec["tier"]:
        cap = 8 * SCALE
        d = text.outline(spec["tier"], cap, EDGE, EDGE + height + 6, 0.2)
        parts.append(f'<path id="Product identifier" fill="{spec["tier_ink"]}" d="{d}"/>')
    return "".join(parts)


def svg(body, clip=True, size=(W, H), title=""):
    attrs = f'width="{size[0]}" height="{size[1]}" viewBox="0 0 {W} {H}" fill="none" xmlns="http://www.w3.org/2000/svg"'
    label = f'<title>{title}</title>' if title else ""
    if clip:
        return (f'<svg {attrs}>{label}<defs><clipPath id="card"><path d="{CORNER}"/></clipPath></defs>'
                f'<g clip-path="url(#card)">{body}</g></svg>\n')
    return f'<svg {attrs}>{label}<defs><clipPath id="card"><rect width="{W}" height="{H}"/></clipPath></defs><g clip-path="url(#card)">{body}</g></svg>\n'


def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write(content)
    print("wrote", os.path.relpath(path, ROOT))


def main():
    mada = open(os.path.join(NETWORKS, "mada.svg")).read()
    mono = re.sub(r'fill="#[0-9A-Fa-f]{6}"', 'fill="#000000"', mada)
    write(os.path.join(NETWORKS, "mada-black.svg"), mono)

    text = Text(FONT)
    for name, color in BACKGROUNDS.items():
        write(os.path.join(CARDS, "backgrounds", f"{name}.svg"),
              svg(f'<rect width="{W}" height="{H}" fill="{color}"/>{pattern()}'))
    for product, spec in CARDS_SPEC.items():
        base = f'<rect width="{W}" height="{H}" fill="{BACKGROUNDS[spec["bg"]]}"/>{pattern()}'
        art = base + wordmark(spec["ink"]) + product_line(text, spec["ink"])
        write(os.path.join(CARDS, f"{product}.svg"), svg(art))
        write(os.path.join(CARDS, "wallet", f"{product}.svg"),
              svg(art + network_block(text, spec), clip=False, size=(1536, 969), title=f"Hala {product} card art"))


if __name__ == "__main__":
    main()
