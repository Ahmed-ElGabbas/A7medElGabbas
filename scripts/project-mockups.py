"""Draws the project mockups as SVG, in the Marker Signature palette.

Run:  python3 scripts/project-mockups.py public/assets/projects
Every image is 1600x1200 with its content inside the middle band (y 150..1050),
so a 16:9 crop of it loses nothing.
"""
import sys
from html import escape
from pathlib import Path

INK, PAPER, WASH = "#171717", "#fcfcfa", "#f1f0ea"
SOFT, LINE, GREY, DARK, MUTED, MARK = "#e9e8e1", "#dcdbd3", "#cfcec6", "#3a3a38", "#8a8983", "#ffe45c"
SANS = "Geist, Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"
MONO = "'Geist Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"


def t(x, y, s, size=28, weight=600, fill=INK, anchor="start", font=SANS, ls=0):
    return (f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" letter-spacing="{ls}">{escape(s)}</text>')


def r(x, y, w, h, rx=0, fill=PAPER, stroke=None, sw=2, dash=None):
    extra = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    if dash:
        extra += f' stroke-dasharray="{dash}"'
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{extra}/>'


def c(cx, cy, rad, fill=INK, stroke=None, sw=3):
    extra = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<circle cx="{cx}" cy="{cy}" r="{rad}" fill="{fill}"{extra}/>'


def bar(x, y, w, h=12, fill=LINE):
    return r(x, y, w, h, h / 2, fill)


def ln(x1, y1, x2, y2, stroke=LINE, sw=2):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"/>'


def path(d, stroke=INK, sw=3, fill="none", dash=None):
    extra = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" stroke="{stroke}" stroke-width="{sw}" fill="{fill}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'


def g(x, y, body):
    return f'<g transform="translate({x},{y})">{body}</g>'


def caption(number, title):
    return t(800, 1034, f"{number} / {title.upper()} / MOCKUP", 18, 500, MUTED, "middle", MONO, 2)


def heading(eyebrow, title):
    return t(140, 178, eyebrow, 18, 500, MUTED, "start", MONO, 2) + t(140, 228, title, 44, 700)


def doc(body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200" width="1600" height="1200">'
            f'<rect width="1600" height="1200" fill="{WASH}"/>{body}</svg>\n')


# ------------------------------------------------------------------ devices
def phone(x, y, screen):
    """380 x 780. The screen callback draws in a 308 x 660 box."""
    return (r(x, y, 380, 780, 58, INK) + r(x + 12, y + 12, 356, 756, 46, PAPER)
            + r(x + 135, y + 28, 110, 28, 14, INK) + g(x + 36, y + 92, screen))


def browser(x, y, w, h, url, content):
    """Content draws in a w x (h - 58) box under the address bar."""
    return (r(x, y, w, h, 20, PAPER, INK, 3) + ln(x, y + 58, x + w, y + 58)
            + c(x + 30, y + 29, 7, MARK, INK, 2) + c(x + 54, y + 29, 7, LINE) + c(x + 78, y + 29, 7, LINE)
            + r(x + w / 2 - 220, y + 14, 440, 30, 15, SOFT)
            + t(x + w / 2, y + 35, url, 15, 500, MUTED, "middle", MONO)
            + g(x, y + 58, content))


def tablet(x, y, w, h, content):
    return r(x, y, w, h, 36, INK) + r(x + 16, y + 16, w - 32, h - 32, 22, PAPER) + g(x + 16, y + 16, content)


def codewin(x, y, w, h, title, lines, size=24):
    """A dark terminal. Each line is a list of (text, colour) pieces."""
    out = r(x, y, w, h, 20, INK) + c(x + 30, y + 30, 7, MARK) + c(x + 54, y + 30, 7, DARK) + c(x + 78, y + 30, 7, DARK)
    out += t(x + w / 2, y + 36, title, 15, 500, MUTED, "middle", MONO) + ln(x, y + 60, x + w, y + 60, DARK)
    for i, pieces in enumerate(lines):
        spans = "".join(f'<tspan fill="{colour}">{escape(text)}</tspan>' for text, colour in pieces)
        out += (f'<text x="{x + 40}" y="{y + 112 + i * (size + 16)}" font-family="{MONO}" font-size="{size}" '
                f'font-weight="500" xml:space="preserve">{spans}</text>')
    return out


def tabbar(active=0):
    return ln(0, 598, 308, 598) + "".join(c(38 + i * 77, 630, 9, INK if i == active else LINE) for i in range(4))


# ------------------------------------------------------- e-commerce screens
def shop():
    out = t(0, 30, "Shop", 34, 700) + c(290, 18, 18, SOFT) + c(303, 6, 8, MARK, INK, 2)
    out += r(0, 54, 308, 46, 23, SOFT) + c(26, 77, 7, "none", MUTED, 2) + bar(46, 72, 120, 10, GREY)
    out += r(0, 116, 64, 30, 15, INK) + t(32, 136, "All", 14, 600, PAPER, "middle")
    out += r(72, 116, 78, 30, 15, SOFT) + r(158, 116, 70, 30, 15, SOFT)
    for i, (x, y) in enumerate([(0, 162), (162, 162), (0, 374), (162, 374)]):
        out += r(x, y, 146, 118, 16, MARK if i == 0 else SOFT)
        out += bar(x, y + 134, [96, 80, 104, 70][i], 12, DARK) + bar(x, y + 156, 60, 10, LINE)
        out += t(x, y + 192, ["$48", "$32", "$56", "$24"][i], 18, 700) + c(x + 130, y + 184, 13, INK)
        out += ln(x + 124, y + 184, x + 136, y + 184, PAPER) + ln(x + 130, y + 178, x + 130, y + 190, PAPER)
    return out + tabbar(0)


def cart():
    out = t(0, 30, "Cart", 34, 700) + t(308, 30, "3 items", 16, 500, MUTED, "end")
    for i in range(3):
        y = 64 + i * 104
        out += r(0, y, 84, 84, 16, MARK if i == 1 else SOFT)
        out += bar(100, y + 14, [130, 110, 140][i], 12, DARK) + bar(100, y + 38, 80, 10, LINE)
        out += t(100, y + 76, ["$48", "$32", "$56"][i], 18, 700)
        out += r(232, y + 52, 76, 30, 15, SOFT) + t(270, y + 72, "–  1  +", 14, 600, INK, "middle")
    out += ln(0, 384, 308, 384)
    out += t(0, 422, "Subtotal", 16, 500, MUTED) + t(308, 422, "$136", 16, 600, INK, "end")
    out += t(0, 456, "Delivery", 16, 500, MUTED) + t(308, 456, "Free", 16, 600, INK, "end")
    out += t(0, 506, "Total", 24, 700) + t(308, 506, "$136", 24, 700, INK, "end")
    out += r(0, 540, 308, 62, 31, INK) + t(140, 579, "Checkout", 20, 600, PAPER, "middle") + c(272, 571, 17, MARK)
    out += path("M266 571 h12 m-5 -5 l5 5 l-5 5", INK, 2.5)
    return out


def tracking():
    out = t(0, 30, "Order 2041", 30, 700) + r(0, 48, 118, 30, 15, MARK) + t(59, 69, "On the way", 14, 600, INK, "middle")
    out += r(0, 96, 308, 210, 22, SOFT) + path("M0 170 H308 M96 96 V306 M216 96 V306", PAPER, 10)
    out += path("M28 270 C90 210 150 290 214 190 S270 150 284 132", INK, 4, "none", "2 10")
    out += c(28, 270, 8, INK) + c(284, 132, 14, MARK, INK, 3)
    out += ln(14, 352, 14, 544)
    for i, label in enumerate(["Order placed", "Packed", "On the way", "Delivered"]):
        y = 352 + i * 64
        out += c(14, y, 11, MARK, INK, 3) if i == 2 else c(14, y, 9, INK) if i < 2 else c(14, y, 9, PAPER, LINE)
        out += t(40, y + 6, label, 18, 600, MUTED if i == 3 else INK) + bar(40, y + 18, [110, 90, 130, 70][i], 8, LINE)
    out += r(0, 580, 308, 70, 20, SOFT) + c(36, 615, 20, INK) + bar(68, 602, 110, 12, DARK) + bar(68, 624, 70, 9, GREY)
    return out + c(274, 615, 18, PAPER)


# ------------------------------------------------------------- chat screens
def chats():
    out = t(0, 30, "Chats", 34, 700) + c(290, 18, 18, INK) + ln(283, 18, 297, 18, PAPER, 2.5) + ln(290, 11, 290, 25, PAPER, 2.5)
    out += r(0, 54, 308, 46, 23, SOFT) + c(26, 77, 7, "none", MUTED, 2) + bar(46, 72, 100, 10, GREY)
    for i in range(5):
        y = 124 + i * 90
        out += c(28, y + 28, 28, MARK if i == 0 else SOFT)
        out += bar(72, y + 12, [110, 90, 130, 84, 120][i], 12, DARK) + bar(72, y + 36, [170, 140, 180, 120, 160][i], 10, LINE)
        out += t(308, y + 22, ["09:41", "09:12", "Yesterday", "Mon", "Sun"][i], 12, 500, MUTED, "end", MONO)
        if i in (0, 2):
            out += c(296, y + 46, 12, INK) + t(296, y + 51, "2" if i == 0 else "5", 13, 700, PAPER, "middle")
    return out + tabbar(0)


def conversation():
    out = c(22, 22, 22, MARK) + bar(56, 8, 120, 13, DARK) + t(56, 42, "online", 13, 500, MUTED) + ln(0, 60, 308, 60)
    out += t(154, 86, "END-TO-END ENCRYPTED", 11, 500, MUTED, "middle", MONO, 1.5)
    out += r(0, 104, 200, 54, 20, SOFT) + bar(18, 124, 150, 10, GREY)
    out += r(118, 172, 190, 54, 20, INK) + bar(136, 192, 140, 10, "#5a5a57")
    out += r(0, 240, 190, 140, 20, SOFT) + path("M24 350 L78 290 L112 326 L134 306 L168 350 Z", GREY, 0, GREY) + c(140, 276, 14, MARK)
    out += r(88, 394, 220, 74, 20, MARK) + bar(106, 414, 170, 10, DARK) + bar(106, 436, 110, 10, DARK)
    out += r(0, 482, 84, 44, 22, SOFT) + c(26, 504, 5, MUTED) + c(42, 504, 5, MUTED) + c(58, 504, 5, MUTED)
    out += r(0, 596, 244, 50, 25, SOFT) + bar(22, 616, 90, 10, GREY) + c(282, 621, 25, INK)
    return out + path("M274 621 h14 m-6 -6 l6 6 l-6 6", PAPER, 2.5)


def lockscreen():
    out = t(154, 118, "9:41", 84, 700, INK, "middle") + t(154, 156, "Tuesday, 9 June", 16, 500, MUTED, "middle")
    rows = [("Design team", "Sara sent a photo", "now"), ("Omar", "Are we still on for 6?", "2m"), ("Family", "3 new messages", "14m")]
    for i, (name, text, when) in enumerate(rows):
        y = 220 + i * 110
        out += r(0, y, 308, 94, 24, PAPER if i == 0 else SOFT, INK if i == 0 else None)
        out += r(16, y + 18, 36, 36, 11, MARK if i == 0 else INK)
        out += t(64, y + 34, name, 15, 700) + t(64, y + 58, text, 14, 500, MUTED) + t(292, y + 34, when, 12, 500, MUTED, "end", MONO)
    return out + c(40, 606, 24, SOFT) + c(268, 606, 24, SOFT) + r(104, 646, 100, 6, 3, INK)


# ----------------------------------------------------------- task platform
def board():
    ch = 742
    out = r(16, 16, 214, ch - 32, 14, SOFT) + t(36, 58, "WORKSPACES", 12, 600, MUTED, "start", MONO, 1.5)
    for i in range(4):
        y = 88 + i * 46
        if i == 1:
            out += r(28, y - 8, 190, 38, 10, MARK)
        out += c(46, y + 11, 6, INK) + bar(64, y + 5, [90, 110, 80, 100][i], 11, DARK)
    out += c(50, ch - 56, 16, PAPER, INK, 2) + c(76, ch - 56, 16, PAPER, INK, 2) + c(102, ch - 56, 16, MARK, INK, 2)
    out += t(262, 62, "Sprint board", 30, 700)
    out += r(1158, 36, 130, 36, 18, PAPER, INK, 2) + c(1182, 54, 6, MARK, INK, 2) + t(1198, 60, "Live · 4", 15, 600)
    for i, (name, cards) in enumerate([("To do", [110, 96, 110]), ("In progress", [130, 96]), ("Done", [96, 96, 96])]):
        x = 262 + i * 348
        out += t(x, 116, name, 16, 600) + t(x + 328, 116, str(len(cards)), 14, 500, MUTED, "end", MONO)
        out += r(x, 132, 328, ch - 156, 16, SOFT)
        y = 148
        for j, h in enumerate(cards):
            hot = i == 1 and j == 0
            out += r(x + 14, y, 300, h, 12, PAPER, INK if hot else LINE, 2)
            out += r(x + 30, y + 16, 62, 18, 9, MARK if (i + j) % 2 == 0 else LINE)
            out += bar(x + 30, y + 48, [190, 150, 210][j % 3], 12, GREY if i == 2 else DARK) + bar(x + 30, y + 70, 120, 9, LINE)
            out += c(x + 288, y + h - 22, 12, INK if i == 2 else SOFT)
            if i == 2:
                out += path(f"M{x + 282} {y + h - 22} l4 4 l8 -8", PAPER, 2.5)
            y += h + 12
    cx, cy = 262 + 348 + 230, 236
    out += path(f"M{cx} {cy} l0 26 l8 -7 l11 0 Z", INK, 2, INK) + r(cx + 16, cy + 20, 64, 28, 14, INK)
    return out + t(cx + 48, cy + 39, "Sara", 14, 600, PAPER, "middle")


def workspaces():
    out = t(60, 66, "Workspaces", 30, 700) + r(1116, 36, 144, 40, 20, INK) + t(1188, 62, "New", 16, 600, PAPER, "middle")
    for i in range(6):
        x, y = 60 + (i % 3) * 413, 110 + (i // 3) * 300
        if i == 5:
            out += r(x, y, 373, 270, 16, "none", GREY, 2, "8 8") + ln(x + 172, y + 135, x + 200, y + 135, MUTED, 3) + ln(x + 186, y + 121, x + 186, y + 149, MUTED, 3)
            continue
        out += r(x, y, 373, 270, 16, PAPER, LINE, 2) + r(x + 16, y + 16, 341, 100, 12, MARK if i == 0 else SOFT)
        out += bar(x + 20, y + 144, [180, 150, 200, 130, 170][i], 14, DARK) + bar(x + 20, y + 174, 230, 10, LINE)
        out += c(x + 34, y + 228, 14, PAPER, INK, 2) + c(x + 56, y + 228, 14, PAPER, INK, 2) + c(x + 78, y + 228, 14, SOFT, INK, 2)
        out += t(x + 353, y + 234, ["12 tasks", "8 tasks", "21 tasks", "5 tasks", "9 tasks"][i], 14, 500, MUTED, "end", MONO)
    return out


def task_detail():
    out = r(170, 50, 980, 600, 20, PAPER, INK, 2)
    out += r(210, 96, 120, 30, 15, MARK) + t(270, 117, "In progress", 14, 600, INK, "middle")
    out += t(210, 176, "Ship the invite flow", 32, 700) + bar(210, 204, 440, 11, LINE) + bar(210, 228, 400, 11, LINE) + bar(210, 252, 300, 11, LINE)
    out += t(210, 316, "CHECKLIST", 12, 600, MUTED, "start", MONO, 1.5)
    for i in range(3):
        y = 356 + i * 50
        out += c(224, y, 12, INK if i < 2 else PAPER, INK, 2)
        if i < 2:
            out += path(f"M218 {y} l4 4 l8 -8", PAPER, 2.5)
        out += bar(250, y - 6, [220, 260, 180][i], 12, GREY if i < 2 else DARK)
    out += ln(720, 86, 720, 614) + t(750, 118, "Activity", 18, 600) + c(1104, 112, 6, MARK, INK, 2) + t(1094, 118, "Live", 13, 500, MUTED, "end", MONO)
    for i in range(4):
        y = 160 + i * 92
        if i == 0:
            out += r(738, y - 12, 394, 64, 14, MARK)
        out += c(770, y + 20, 18, PAPER if i == 0 else SOFT, INK if i == 0 else None, 2)
        out += bar(800, y + 8, [200, 170, 220, 150][i], 11, DARK) + bar(800, y + 30, [240, 230, 180, 240][i], 9, DARK if i == 0 else LINE)
        out += t(1116, y + 18, ["now", "2m", "9m", "1h"][i], 13, 500, INK if i == 0 else MUTED, "end", MONO)
    return out + r(750, 560, 370, 52, 26, SOFT) + bar(774, 581, 130, 10, GREY)


# ----------------------------------------------------------- restaurant POS
def pos_register():
    out = t(36, 60, "Table 12", 28, 700)
    for i, name in enumerate(["All", "Mains", "Drinks", "Dessert"]):
        x = 220 + i * 118
        out += r(x, 34, 104, 38, 19, INK if i == 0 else SOFT) + t(x + 52, 59, name, 15, 600, PAPER if i == 0 else INK, "middle")
    for i in range(12):
        x, y = 36 + (i % 4) * 192, 110 + (i // 4) * 196
        out += r(x, y, 176, 180, 16, MARK if i in (1, 6) else SOFT)
        out += bar(x + 16, y + 118, [100, 120, 90, 110][i % 4], 11, DARK) + t(x + 16, y + 160, ["$12", "$9", "$14", "$6"][i % 4], 16, 700)
    out += r(832, 24, 432, 700, 20, SOFT) + t(862, 74, "Order 0187", 24, 700) + t(1234, 74, "Dine in", 14, 500, MUTED, "end", MONO)
    for i in range(5):
        y = 118 + i * 62
        out += c(876, y + 14, 14, PAPER) + t(876, y + 19, str([2, 1, 3, 1, 2][i]), 13, 700, INK, "middle")
        out += bar(904, y + 6, [150, 120, 170, 110, 140][i], 12, DARK) + bar(904, y + 28, [80, 60, 90, 70, 50][i], 9, GREY)
        out += t(1234, y + 20, ["$24.00", "$9.00", "$18.00", "$14.00", "$12.00"][i], 15, 600, INK, "end")
    out += ln(862, 444, 1234, 444, GREY)
    out += t(862, 486, "Subtotal", 16, 500, MUTED) + t(1234, 486, "$77.00", 16, 600, INK, "end")
    out += t(862, 522, "Tax", 16, 500, MUTED) + t(1234, 522, "$9.40", 16, 600, INK, "end")
    out += t(862, 580, "Total", 26, 700) + t(1234, 580, "$86.40", 26, 700, INK, "end")
    return out + r(862, 620, 372, 76, 38, INK) + t(1048, 667, "Charge $86.40", 22, 600, PAPER, "middle")


def pos_inventory():
    out = t(60, 66, "Inventory", 30, 700) + r(1080, 36, 180, 40, 20, MARK) + t(1170, 62, "2 running low", 15, 600, INK, "middle")
    for x, name in [(60, "ITEM"), (520, "IN STOCK"), (900, "REORDER AT"), (1120, "STATUS")]:
        out += t(x, 124, name, 12, 600, MUTED, "start", MONO, 1.5)
    out += ln(60, 140, 1260, 140, INK)
    for i in range(6):
        y = 152 + i * 80
        low = i in (2, 5)
        level = [0.8, 0.55, 0.12, 0.7, 0.4, 0.08, 0.62][i]
        out += r(60, y + 12, 44, 44, 12, SOFT) + bar(124, y + 18, [200, 160, 220, 180, 150, 210, 170][i], 13, DARK) + bar(124, y + 42, 110, 9, LINE)
        out += r(520, y + 28, 260, 12, 6, SOFT) + r(520, y + 28, round(260 * level), 12, 6, MARK if low else INK, INK if low else None, 1.5)
        out += t(800, y + 40, str(round(level * 120)), 15, 600, INK, "start", MONO) + t(900, y + 40, "20", 15, 500, MUTED, "start", MONO)
        out += r(1120, y + 18, 84, 32, 16, MARK if low else SOFT) + t(1162, y + 40, "Low" if low else "OK", 14, 600, INK, "middle")
        out += ln(60, y + 74, 1260, y + 74)
    return out


def pos_analytics():
    out = t(60, 66, "Today", 30, 700) + t(1260, 66, "LIVE", 13, 600, MUTED, "end", MONO, 1.5) + c(1196, 61, 6, MARK, INK, 2)
    for i, (label, value) in enumerate([("ORDERS", "184"), ("AVERAGE TICKET", "$23.10"), ("BUSIEST HOUR", "20:00")]):
        x = 60 + i * 413
        out += r(x, 100, 373, 150, 16, MARK if i == 0 else SOFT) + t(x + 24, 142, label, 12, 600, DARK if i == 0 else MUTED, "start", MONO, 1.5)
        out += t(x + 24, 216, value, 56, 700)
    out += r(60, 280, 1200, 384, 16, PAPER, LINE, 2) + t(84, 324, "ORDERS BY HOUR", 12, 600, MUTED, "start", MONO, 1.5)
    heights = [50, 76, 120, 170, 146, 94, 76, 128, 196, 246, 212, 136]
    for i, h in enumerate(heights):
        x = 104 + i * 94
        out += r(x, 610 - h, 56, h, 8, MARK if h == max(heights) else INK, INK if h == max(heights) else None)
        out += t(x + 28, 642, f"{11 + i}", 13, 500, MUTED, "middle", MONO)
    return out + ln(84, 610, 1236, 610, INK)


# ----------------------------------------------------------------- portfolio
def site_hero(w=1320):
    out = c(56, 50, 16, INK) + bar(84, 44, 110, 12, DARK)
    out += "".join(bar(w / 2 - 190 + i * 100, 45, 70, 10, GREY) for i in range(4)) + r(w - 180, 30, 130, 40, 20, INK) + c(w - 76, 50, 12, MARK)
    out += t(56, 250, "Hello, I build", 88, 700, INK, "start", SANS, -4)
    out += r(48, 278, 560, 104, 10, MARK) + t(56, 360, "for the web.", 88, 700, INK, "start", SANS, -4)
    out += bar(56, 430, 520, 13, GREY) + bar(56, 458, 440, 13, GREY)
    out += r(56, 512, 170, 58, 12, INK) + bar(86, 535, 80, 12, PAPER) + r(242, 512, 170, 58, 12, PAPER, INK, 2) + bar(272, 535, 90, 12, DARK)
    out += r(w - 390, 148, 320, 440, 18, MARK) + r(w - 420, 120, 320, 440, 18, SOFT)
    out += c(w - 260, 280, 56, GREY) + path(f"M{w - 370} 560 C{w - 370} 430 {w - 150} 430 {w - 150} 560 Z", GREY, 0, GREY)
    out += ln(56, 640, w - 56, 640, INK)
    for i in range(4):
        out += bar(56 + i * 300, 668, 90, 26, INK) + bar(56 + i * 300, 706, 150, 9, GREY)
    return out


def site_projects():
    out = t(60, 66, "04 / WORK", 13, 600, MUTED, "start", MONO, 1.5) + t(60, 130, "Selected projects", 52, 700, INK, "start", SANS, -2)
    for i, name in enumerate(["All", "Mobile", "Web", "Backend"]):
        x = 800 + i * 116
        out += r(x, 94, 104, 40, 20, MARK if i == 0 else PAPER, INK if i == 0 else LINE, 2) + t(x + 52, 120, name, 15, 600, INK, "middle")
    for i in range(6):
        x, y = 60 + (i % 3) * 413, 170 + (i // 3) * 258
        out += r(x, y, 373, 150, 16, MARK if i == 1 else SOFT) + t(x + 20, y + 126, f"0{i + 1}", 60, 700, INK, "start", SANS, -3)
        out += bar(x, y + 172, [220, 180, 240, 200, 160, 210][i], 14, DARK) + bar(x, y + 200, 300, 9, LINE) + bar(x, y + 218, 240, 9, LINE)
    return out


def site_mobile():
    out = c(16, 16, 14, INK) + bar(40, 10, 90, 11, DARK) + ln(268, 10, 308, 10, INK, 3) + ln(268, 22, 308, 22, INK, 3)
    out += t(0, 120, "Hello,", 60, 700, INK, "start", SANS, -3) + t(0, 184, "I build", 60, 700, INK, "start", SANS, -3)
    out += r(-6, 200, 296, 70, 8, MARK) + t(0, 254, "for the web.", 52, 700, INK, "start", SANS, -3)
    out += bar(0, 300, 280, 11, GREY) + bar(0, 324, 220, 11, GREY) + r(0, 364, 308, 54, 12, INK) + bar(104, 385, 100, 12, PAPER)
    out += r(18, 452, 290, 200, 18, MARK) + r(0, 436, 290, 200, 18, SOFT) + c(145, 510, 34, GREY)
    return out + path("M70 636 C70 560 220 560 220 636 Z", GREY, 0, GREY)


# ------------------------------------------------------------------ blog API
def api_docs():
    out = t(60, 70, "Blog API", 36, 700) + r(226, 42, 50, 30, 15, SOFT) + t(251, 63, "v1", 14, 600, INK, "middle", MONO)
    out += r(1090, 34, 170, 44, 22, PAPER, INK, 2) + t(1175, 62, "Authorize", 16, 600, INK, "middle")
    rows = [("POST", "/api/auth/token", "Log in, get a JWT pair"), ("POST", "/api/auth/token/refresh", "Trade a refresh token"),
            ("GET", "/api/posts", "List posts, paginated"), ("POST", "/api/posts", "Create a post"),
            ("GET", "/api/posts/{id}", "Read one post"), ("PUT", "/api/posts/{id}", "Update a post"),
            ("DELETE", "/api/posts/{id}", "Delete a post"), ("GET", "/api/posts/{id}/comments", "List a post's comments")]
    style = {"GET": (SOFT, INK, None), "POST": (MARK, INK, None), "PUT": (PAPER, INK, INK), "DELETE": (INK, PAPER, None)}
    for i, (method, route, what) in enumerate(rows):
        y = 112 + i * 76
        fill, ink, stroke = style[method]
        out += r(60, y, 1200, 62, 14, PAPER, LINE, 2) + r(74, y + 12, 104, 38, 10, fill, stroke, 2)
        out += t(126, y + 37, method, 15, 700, ink, "middle", MONO) + t(200, y + 38, route, 18, 600, INK, "start", MONO)
        out += t(1190, y + 37, what, 15, 500, MUTED, "end") + path(f"M1222 {y + 25} l8 8 l8 -8", MUTED, 2.5)
    return out


LIGHT, DIM = PAPER, "#a3a29b"
LOGIN_LINES = [
    [("$ ", MARK), ("curl -X POST /api/auth/token \\", LIGHT)],
    [("    -d ", LIGHT), ("'{\"username\": \"ahmed\", \"password\": \"••••••••\"}'", DIM)],
    [],
    [("HTTP/1.1 ", DIM), ("200 OK", MARK)],
    [("{", LIGHT)],
    [("  \"access\":  ", LIGHT), ("\"eyJhbGciOiJIUzI1NiIs…\"", DIM), (",", LIGHT)],
    [("  \"refresh\": ", LIGHT), ("\"eyJ0eXAiOiJKV1QiLCJh…\"", DIM)],
    [("}", LIGHT)],
    [],
    [("$ ", MARK), ("curl /api/posts \\", LIGHT)],
    [("    -H ", LIGHT), ("\"Authorization: Bearer eyJhbGciOi…\"", DIM)],
    [],
    [("HTTP/1.1 ", DIM), ("200 OK", MARK)],
]
PAGE_LINES = [
    [("GET ", MARK), ("/api/posts?page=2", LIGHT)],
    [],
    [("{", LIGHT)],
    [("  \"count\": ", LIGHT), ("48", MARK), (",", LIGHT)],
    [("  \"next\": ", LIGHT), ("\"/api/posts?page=3\"", DIM), (",", LIGHT)],
    [("  \"previous\": ", LIGHT), ("\"/api/posts?page=1\"", DIM), (",", LIGHT)],
    [("  \"results\": [", LIGHT)],
    [("    {", LIGHT)],
    [("      \"id\": ", LIGHT), ("17", MARK), (",", LIGHT)],
    [("      \"title\": ", LIGHT), ("\"Pagination in DRF\"", DIM), (",", LIGHT)],
    [("      \"author\": ", LIGHT), ("\"ahmed\"", DIM), (",", LIGHT)],
    [("      \"published\": ", LIGHT), ("true", MARK)],
    [("    },", LIGHT)],
    [("    …", DIM)],
]

# ------------------------------------------------------------------- images
B = (140, 262, 1320, 748)  # browser box used by gallery images (leaves room for a heading)
IMAGES = {
    "e-commerce-mobile-app": ("01", "E-Commerce Mobile App", [
        phone(170, 215, shop()) + phone(610, 215, cart()) + phone(1050, 215, tracking()),
        t(140, 470, "02 / BROWSE AND BUY", 18, 500, MUTED, "start", MONO, 2) + t(140, 540, "From the shelf", 60, 700, INK, "start", SANS, -2)
        + t(140, 610, "to the cart.", 60, 700, INK, "start", SANS, -2) + phone(690, 215, shop()) + phone(1110, 215, cart()),
        t(140, 470, "03 / AFTER CHECKOUT", 18, 500, MUTED, "start", MONO, 2) + t(140, 540, "Every order,", 60, 700, INK, "start", SANS, -2)
        + r(132, 560, 410, 72, 8, MARK) + t(140, 614, "tracked live.", 60, 700, INK, "start", SANS, -2) + phone(900, 215, tracking()),
    ]),
    "task-management-platform": ("02", "Task Management Platform", [
        browser(140, 200, 1320, 800, "tasks.app/board/sprint-12", board()),
        heading("02 / WORKSPACES", "One space per team") + browser(*B, "tasks.app/workspaces", workspaces()),
        heading("03 / REAL TIME", "Everyone sees the same task") + browser(*B, "tasks.app/board/sprint-12/task/204", task_detail()),
    ]),
    "restaurant-pos-system": ("03", "Restaurant POS System", [
        tablet(140, 210, 1320, 780, pos_register()),
        heading("02 / INVENTORY", "Stock that warns you first") + browser(*B, "pos.local/inventory", pos_inventory()),
        heading("03 / ANALYTICS", "The day at a glance") + browser(*B, "pos.local/analytics", pos_analytics()),
    ]),
    "portfolio-website": ("04", "Portfolio Website", [
        browser(140, 200, 1320, 800, "portfolio.dev", site_hero()),
        heading("02 / WORK", "Projects, filtered by type") + browser(*B, "portfolio.dev/#projects", site_projects()),
        t(140, 470, "03 / RESPONSIVE", 18, 500, MUTED, "start", MONO, 2) + t(140, 540, "The same page,", 60, 700, INK, "start", SANS, -2)
        + t(140, 610, "in a pocket.", 60, 700, INK, "start", SANS, -2) + phone(900, 215, site_mobile()),
    ]),
    "chat-application": ("05", "Chat Application", [
        phone(170, 215, chats()) + phone(610, 215, conversation()) + phone(1050, 215, lockscreen()),
        t(140, 470, "02 / CONVERSATIONS", 18, 500, MUTED, "start", MONO, 2) + t(140, 540, "Groups, photos,", 60, 700, INK, "start", SANS, -2)
        + r(132, 560, 400, 72, 8, MARK) + t(140, 614, "and privacy.", 60, 700, INK, "start", SANS, -2) + phone(690, 215, chats()) + phone(1110, 215, conversation()),
        t(140, 470, "03 / NOTIFICATIONS", 18, 500, MUTED, "start", MONO, 2) + t(140, 540, "A message lands", 60, 700, INK, "start", SANS, -2)
        + t(140, 610, "the moment it is sent.", 60, 700, INK, "start", SANS, -2) + phone(900, 215, lockscreen()),
    ]),
    "blog-api": ("06", "Blog API", [
        browser(140, 200, 1320, 800, "api.blog.local/docs", api_docs()),
        heading("02 / AUTHENTICATION", "Log in once, carry the token") + codewin(*B, "terminal", LOGIN_LINES),
        heading("03 / PAGINATION", "Lists that tell you where you are") + codewin(*B, "GET /api/posts", PAGE_LINES),
    ]),
}

if __name__ == "__main__":
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for slug, (number, title, bodies) in IMAGES.items():
        for name, body in zip(["cover", "1", "2"], bodies):
            (out / f"{slug}-{name}.svg").write_text(doc(body + caption(number, title)), encoding="utf-8")
    print(len(IMAGES) * 3, "files in", out)
