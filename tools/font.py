"""Draws the heading typeface of the site, Latin and Cyrillic capitals cut from paper, and writes web/cut.ttf.

Every letter is a list of outlines on a 720-unit cap height. An outline in `cut()` is a hole.
Run: python3 tools/font.py
"""
import random
import struct
from pathlib import Path

UP, GAP = 720, 34


def r(x0, y0, x1, y1):
    return [(x0, y0), (x0, y1), (x1, y1), (x1, y0)]


def cut(shape):
    return ("hole", shape)


def flip(shapes, width, down=False):
    turn = lambda s: [(width - x, UP - y if down else y) for x, y in s]
    return [("hole", turn(s[1])) if s[0] == "hole" else turn(s) for s in shapes]


def move(shapes, dx):
    go = lambda s: [(x + dx, y) for x, y in s]
    return [("hole", go(s[1])) if s[0] == "hole" else go(s) for s in shapes]


STEM = r(0, 0, 150, UP)
ROUND = [[(70, 0), (0, 70), (0, 650), (70, 720), (370, 720), (440, 650), (440, 70), (370, 0)], cut(r(150, 125, 290, 595))]
C = [[(70, 0), (0, 70), (0, 650), (70, 720), (370, 720), (440, 650), (440, 480), (290, 480), (290, 595), (150, 595), (150, 125), (290, 125), (290, 240), (440, 240), (440, 70), (370, 0)]]
P = [[(0, 0), (0, 720), (360, 720), (430, 650), (430, 330), (360, 260), (150, 260), (150, 0)], cut(r(150, 380, 285, 600))]
R = P + [[(170, 270), (335, 280), (455, 0), (285, 0)]]
N = [[(0, 0), (0, 720), (150, 720), (315, 330), (315, 720), (460, 720), (460, 0), (310, 0), (145, 390), (145, 0)]]
E = [STEM, r(0, 595, 390, 720), r(0, 300, 350, 420), r(0, 0, 390, 125)]
SIX = [[(70, 0), (0, 70), (0, 650), (70, 720), (350, 720), (420, 650), (420, 520), (275, 520), (275, 600), (145, 600), (145, 445), (350, 445), (420, 375), (420, 70), (350, 0)], cut(r(145, 120, 275, 325))]
SOFT = [[(0, 0), (0, 720), (150, 720), (150, 445), (350, 445), (420, 375), (420, 70), (350, 0)], cut(r(150, 120, 275, 325))]
ARMS = [(395, 270), (395, 450), (500, 720), (665, 720), (530, 365), (675, 0), (505, 0)]
SHA = [STEM, r(245, 0, 395, UP), r(490, 0, 640, UP), r(0, 0, 640, 125)]
THREE = [[(70, 0), (0, 70), (0, 215), (145, 215), (145, 120), (275, 120), (275, 300), (130, 300), (130, 415), (270, 415), (270, 600), (145, 600), (145, 505), (0, 505), (0, 650), (70, 720), (345, 720), (415, 650), (415, 420), (365, 360), (420, 300), (420, 70), (350, 0)]]

GLYPHS = {
    "AА": [[(0, 0), (110, 720), (330, 720), (440, 0), (295, 0), (275, 130), (165, 130), (145, 0)], cut([(182, 250), (205, 520), (235, 520), (258, 250)])],
    "BВ": [[(0, 0), (0, 720), (350, 720), (415, 655), (415, 425), (375, 365), (430, 300), (430, 65), (365, 0)], cut(r(150, 425, 275, 605)), cut(r(150, 115, 285, 305))],
    "CС": C,
    "D": [[(0, 0), (0, 720), (350, 720), (440, 630), (440, 90), (350, 0)], cut(r(150, 125, 290, 595))],
    "EЕ": E,
    "F": E[:3],
    "G": [[(70, 0), (0, 70), (0, 650), (70, 720), (370, 720), (440, 650), (440, 500), (290, 500), (290, 595), (150, 595), (150, 125), (290, 125), (290, 270), (225, 270), (225, 385), (440, 385), (440, 70), (370, 0)]],
    "HН": [STEM, r(290, 0, 440, UP), r(0, 300, 440, 420)],
    "I": [STEM],
    "J": [[(70, 0), (0, 70), (0, 230), (150, 230), (150, 125), (250, 125), (250, 720), (400, 720), (400, 70), (330, 0)]],
    "KК": [STEM, [(140, 270), (140, 450), (270, 720), (440, 720), (285, 365), (450, 0), (275, 0)]],
    "L": [STEM, r(0, 0, 380, 125)],
    "MМ": [[(0, 0), (0, 720), (170, 720), (290, 430), (410, 720), (580, 720), (580, 0), (435, 0), (435, 400), (340, 180), (240, 180), (145, 400), (145, 0)]],
    "N": N,
    "OО0": ROUND,
    "PР": P,
    "Q": ROUND + [[(240, 180), (340, 200), (480, -50), (350, -80)]],
    "R": R,
    "S": [[(65, 0), (0, 65), (0, 215), (145, 215), (145, 120), (285, 120), (285, 290), (65, 300), (0, 365), (0, 655), (65, 720), (365, 720), (430, 655), (430, 505), (285, 505), (285, 600), (145, 600), (145, 425), (365, 415), (430, 350), (430, 65), (365, 0)]],
    "TТ": [r(0, 595, 420, 720), r(135, 0, 285, UP)],
    "U": [[(70, 0), (0, 70), (0, 720), (150, 720), (150, 125), (290, 125), (290, 720), (440, 720), (440, 70), (370, 0)]],
    "V": [[(130, 0), (0, 720), (155, 720), (220, 250), (285, 720), (440, 720), (310, 0)]],
    "W": [[(100, 0), (0, 720), (150, 720), (190, 280), (255, 620), (385, 620), (450, 280), (490, 720), (640, 720), (540, 0), (375, 0), (320, 300), (265, 0)]],
    "XХ": [[(0, 0), (135, 365), (5, 720), (165, 720), (220, 530), (275, 720), (435, 720), (305, 365), (440, 0), (280, 0), (220, 200), (160, 0)]],
    "Y": [[(145, 0), (145, 270), (0, 720), (160, 720), (220, 455), (280, 720), (440, 720), (295, 270), (295, 0)]],
    "Z": [[(0, 0), (0, 120), (230, 600), (15, 600), (15, 720), (400, 720), (400, 605), (175, 120), (400, 120), (400, 0)]],
    "1": [[(60, 0), (60, 560), (0, 530), (0, 640), (110, 720), (210, 720), (210, 0)]],
    "2": [[(0, 0), (0, 130), (270, 440), (270, 600), (145, 600), (145, 490), (0, 490), (0, 650), (70, 720), (345, 720), (415, 650), (415, 410), (180, 120), (415, 120), (415, 0)]],
    "3З": THREE,
    "4": [[(240, 0), (240, 130), (0, 130), (0, 250), (190, 720), (340, 720), (150, 250), (240, 250), (240, 400), (385, 400), (385, 250), (440, 250), (440, 130), (385, 130), (385, 0)]],
    "5": [[(70, 0), (0, 70), (0, 215), (145, 215), (145, 120), (275, 120), (275, 330), (0, 330), (15, 720), (390, 720), (390, 595), (150, 595), (145, 450), (350, 450), (420, 380), (420, 70), (350, 0)]],
    "6": SIX,
    "7": [[(90, 0), (250, 595), (0, 595), (0, 720), (400, 720), (400, 590), (245, 0)]],
    "8": [[(70, 0), (0, 70), (0, 310), (50, 365), (5, 420), (5, 650), (70, 720), (350, 720), (415, 650), (415, 420), (370, 365), (420, 310), (420, 70), (350, 0)], cut(r(145, 425, 275, 605)), cut(r(145, 115, 275, 310))],
    "9": flip(SIX, 420, True),
    "Б": [[(0, 0), (0, 720), (390, 720), (390, 595), (150, 595), (150, 445), (360, 445), (430, 375), (430, 70), (360, 0)], cut(r(150, 120, 285, 325))],
    "Г": [STEM, r(0, 595, 370, 720)],
    "Д": [[(0, -120), (0, 125), (55, 125), (95, 720), (430, 720), (430, 125), (490, 125), (490, -120), (360, -120), (360, 0), (130, 0), (130, -120)], cut([(200, 125), (225, 600), (285, 600), (285, 125)])],
    "Ё": E + [r(50, 765, 165, 870), r(225, 765, 340, 870)],
    "Ж": [r(255, 0, 405, UP), ARMS] + flip([ARMS], 660),
    "И": flip(N, 460),
    "Й": flip(N, 460) + [[(105, 870), (105, 820), (165, 765), (295, 765), (355, 820), (355, 870), (265, 870), (265, 845), (195, 845), (195, 870)]],
    "Л": [[(0, 0), (95, 720), (430, 720), (430, 0), (280, 0), (280, 595), (225, 595), (150, 0)]],
    "П": [STEM, r(290, 0, 440, UP), r(0, 595, 440, 720)],
    "У": [[(60, 0), (60, 125), (165, 125), (180, 200), (0, 720), (160, 720), (235, 420), (290, 720), (440, 720), (300, 60), (250, 0)]],
    "Ф": [r(225, 0, 375, UP), [(70, 110), (0, 180), (0, 540), (70, 610), (530, 610), (600, 540), (600, 180), (530, 110)], cut(r(145, 225, 225, 495)), cut(r(375, 225, 455, 495))],
    "Ц": [[(0, 0), (0, 720), (150, 720), (150, 125), (290, 125), (290, 720), (440, 720), (440, 125), (500, 125), (500, -120), (370, -120), (370, 0)]],
    "Ч": [[(0, 720), (150, 720), (150, 410), (280, 410), (280, 720), (430, 720), (430, 0), (280, 0), (280, 285), (70, 285), (0, 355)]],
    "Ш": SHA,
    "Щ": SHA + [r(570, -120, 705, 125)],
    "Ъ": [r(0, 595, 200, 720)] + move(SOFT, 90),
    "Ы": SOFT + [r(465, 0, 615, UP)],
    "Ь": SOFT,
    "Э": flip(C, 440) + [r(150, 300, 320, 420)],
    "Ю": [STEM, r(100, 300, 280, 420)] + move(ROUND, 240),
    "Я": flip(R, 455),
    ".…": [r(0, 0, 140, 140)],
    ",": [[(0, 0), (0, 140), (140, 140), (140, 0), (70, -125), (0, -125), (45, 0)]],
    ":": [r(0, 60, 140, 200), r(0, 400, 140, 540)],
    "!": [[(0, 720), (150, 720), (125, 230), (25, 230)], r(5, 0, 145, 140)],
    "?": [[(130, 220), (130, 380), (270, 470), (270, 600), (145, 600), (145, 490), (0, 490), (0, 650), (70, 720), (345, 720), (415, 650), (415, 410), (275, 310), (275, 220)], r(130, 0, 275, 140)],
    "-": [r(0, 290, 220, 410)],
    "–—": [r(0, 290, 360, 410)],
    "'’": [[(0, 720), (130, 720), (100, 480), (30, 480)]],
    " \u00a0": [],
}


def outline(shapes, seed):
    """Scissors are never exact: every corner is off by a few units. Solid parts run clockwise, holes the other way."""
    shake, out = random.Random(seed), []
    for s in shapes:
        hole, s = (True, s[1]) if s[0] == "hole" else (False, s)
        s = [(round(x + shake.uniform(-7, 7)) + GAP, round(y + shake.uniform(-7, 7))) for x, y in s]
        area = sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(s, s[1:] + s[:1]))
        out.append(s if (area < 0) != hole else s[::-1])
    return out


def glyf(contours):
    if not contours:
        return b"", (0, 0, 0, 0)
    points = [p for c in contours for p in c]
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    box, ends, n = (min(xs), min(ys), max(xs), max(ys)), [], -1
    for c in contours:
        ends.append(n := n + len(c))
    data = struct.pack(">hhhhh", len(contours), *box) + struct.pack(f">{len(ends)}HH", *ends, 0)
    data += bytes([0x41] + [1] * (len(points) - 1))  # on-curve points; the first one also says that outlines overlap
    for axis in (xs, ys):
        data += struct.pack(f">{len(axis)}h", *(b - a for a, b in zip([0] + axis, axis)))
    return data + b"\0" * (-len(data) % 4), box


def build():
    names, shapes, widths, cmap = [".notdef"], [[r(40, 0, 400, UP)]], [440 + GAP], {}
    for chars, parts in GLYPHS.items():
        flat = [p for s in parts for p in (s[1] if s[0] == "hole" else s)]
        for ch in chars:
            for c in {ch, ch.lower()}:
                cmap[ord(c)] = len(names)
        names.append(chars[0])
        shapes.append(outline(parts, chars[0]))
        widths.append(max((x for x, _ in flat), default=150) + 2 * GAP if flat else 210)
    glyphs = [glyf(s) for s in shapes]
    loca = [0]
    for data, _ in glyphs:
        loca.append(loca[-1] + len(data))
    count, boxes = len(glyphs), [b for d, b in glyphs if d]
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    runs = []  # cmap format 4: one segment per run of code points whose glyph numbers also run on
    for code, gid in sorted(cmap.items()):
        if runs and code == runs[-1][1] + 1 and gid - code == runs[-1][2]:
            runs[-1][1] = code
        else:
            runs.append([code, code, gid - code])
    runs.append([0xFFFF, 0xFFFF, 1])
    n = len(runs)
    power = 2 ** (n.bit_length() - 1)
    body = struct.pack(">HHHH", n * 2, power * 2, n.bit_length() - 1, (n - power) * 2)
    body += struct.pack(f">{n}HH{n}H", *(x[1] for x in runs), 0, *(x[0] for x in runs))
    body += struct.pack(f">{n}H{n}H", *(x[2] & 0xFFFF for x in runs), *[0] * n)
    table4 = struct.pack(">HHH", 4, len(body) + 6, 0) + body
    text = {1: "Shielded Mafia Cut", 2: "Regular", 3: "Shielded Mafia Cut 1", 4: "Shielded Mafia Cut", 5: "Version 1.0", 6: "ShieldedMafiaCut", 13: "MIT"}
    strings, records = b"", b""
    for key, value in text.items():
        raw = value.encode("utf-16-be")
        records += struct.pack(">HHHHHH", 3, 1, 0x409, key, len(raw), len(strings))
        strings += raw
    high, low = 900, -150
    tables = {
        "OS/2": struct.pack(">HhHHHhhhhhhhhhhh10sIIII4sHHHhhhHHIIhhHHH", 4, 480, 900, 5, 0, 600, 600, 0, 75, 600, 600, 0, 350, 100, 300, 0, bytes(10), 0x203, 0, 0, 0, b"SMFA", 0x40, min(cmap), 0xFFFF, high, low, 0, high, -low, 5, 0, 720, 720, 0, 32, 1),
        "cmap": struct.pack(">HHHHI", 0, 1, 3, 1, 12) + table4,
        "glyf": b"".join(d for d, _ in glyphs),
        "head": struct.pack(">IIIIHHQQhhhhHHhhh", 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 0, 0, *box, 0, 8, 2, 1, 0),
        "hhea": struct.pack(">IhhhHhhhhhhhhhhhH", 0x10000, high, low, 0, max(widths), box[0], 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, count),
        "hmtx": b"".join(struct.pack(">Hh", w, g[1][0]) for w, g in zip(widths, glyphs)),
        "loca": struct.pack(f">{count + 1}I", *loca),
        "maxp": struct.pack(">IHHHHHHHHHHHHHH", 0x10000, count, max(sum(map(len, s)) for s in shapes), max(map(len, shapes)), 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0),
        "name": struct.pack(">HHH", 0, len(text), 6 + len(records)) + records + strings,
        "post": struct.pack(">IIhhIIIII", 0x30000, 0, -100, 50, 0, 0, 0, 0, 0),
    }
    check = lambda d: sum(struct.unpack(f">{len(d) // 4}I", d)) & 0xFFFFFFFF
    offset, power = 12 + 16 * len(tables), 2 ** (len(tables).bit_length() - 1)
    head = struct.pack(">IHHHH", 0x10000, len(tables), power * 16, len(tables).bit_length() - 1, (len(tables) - power) * 16)
    data = b""
    for tag, raw in tables.items():
        padded = raw + b"\0" * (-len(raw) % 4)
        head += struct.pack(">4sIII", tag.encode(), check(padded), offset + len(data), len(raw))
        data += padded
    font = bytearray(head + data)
    at = struct.unpack(">I", next(head[i + 8 : i + 12] for i in range(12, len(head), 16) if head[i : i + 4] == b"head"))[0]
    font[at + 8 : at + 12] = struct.pack(">I", (0xB1B0AFBA - check(bytes(font))) & 0xFFFFFFFF)
    return bytes(font)


if __name__ == "__main__":
    path = Path(__file__).resolve().parent.parent / "web" / "cut.ttf"
    path.write_bytes(build())
    print(path.name, path.stat().st_size, "bytes")
