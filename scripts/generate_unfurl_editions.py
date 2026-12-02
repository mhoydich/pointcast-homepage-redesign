#!/usr/bin/env python3
"""
Generate 6 iconic 1200x630 Open Graph / Farcaster unfurl posters and
canonical /share/<slug>/index.html edition routes for PointCast.
"""
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

ROOT = Path("/Users/michaelhoydich/.gemini/antigravity/scratch/pointcast-redesign")
ASSETS = ROOT / "assets"
OUT_IMG = ASSETS / "unfurl"
OUT_SHARE = ROOT / "share"
OUT_IMG.mkdir(parents=True, exist_ok=True)
OUT_SHARE.mkdir(parents=True, exist_ok=True)

W, H = 1200, 630

# Font helpers (macOS system fonts)
def load_font(candidates, size, index=0):
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size=size, index=index)
            except Exception:
                try:
                    return ImageFont.truetype(path, size=size)
                except Exception:
                    continue
    return ImageFont.load_default()

SANS_BOLD = lambda sz: load_font(["/System/Library/Fonts/HelveticaNeue.ttc", "/System/Library/Fonts/Helvetica.ttc"], sz, index=1)
SANS_HEAVY = lambda sz: load_font(["/System/Library/Fonts/HelveticaNeue.ttc"], sz, index=10)
SANS_REG = lambda sz: load_font(["/System/Library/Fonts/HelveticaNeue.ttc", "/System/Library/Fonts/Helvetica.ttc"], sz, index=0)
SERIF_ITALIC = lambda sz: load_font(["/System/Library/Fonts/Supplemental/Baskerville.ttc", "/System/Library/Fonts/Supplemental/Didot.ttc"], sz, index=1)
MONO_BOLD = lambda sz: load_font(["/System/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/SFNSMono.ttf"], sz, index=1)
MONO_REG = lambda sz: load_font(["/System/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/SFNSMono.ttf"], sz, index=0)


def draw_signal_diamond(draw, cx, cy, r, fill, outline="#161918", width=3):
    pts = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
    draw.polygon(pts, fill=fill, outline=outline)
    if width > 1:
        draw.line(pts + [pts[0]], fill=outline, width=width)


def draw_badge(draw, x, y, text, bg, fg, border=None, font=None, pad_x=14, pad_y=8):
    font = font or MONO_BOLD(15)
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    rect = [x, y, x + tw + pad_x * 2, y + th + pad_y * 2]
    draw.rectangle(rect, fill=bg, outline=border, width=2 if border else 0)
    draw.text((x + pad_x, y + pad_y - 2), text, fill=fg, font=font)
    return rect[2]


def fit_photo(path, tw, th):
    img = Image.open(path).convert("RGB")
    return ImageOps.fit(img, (tw, th), method=Image.Resampling.LANCZOS)


def make_01_morning_broadsheet():
    img = Image.new("RGB", (W, H), "#FAF6EE")
    d = ImageDraw.Draw(img)

    # Outer editorial broadsheet frame with cobalt shadow
    d.rectangle([38, 38, W - 26, H - 26], fill="#185FA5")
    d.rectangle([28, 28, W - 36, H - 36], fill="#FAF6EE", outline="#161918", width=3)

    # Top masthead strip
    d.line([(28, 92), (W - 36, 92)], fill="#161918", width=2)
    draw_signal_diamond(d, 64, 60, 10, "#A84220", "#161918", 2)
    d.text((84, 46), "PointCast", fill="#161918", font=SANS_HEAVY(28))
    d.text((255, 53), "EL SEGUNDO  ·  33.92°N 118.42°W  ·  61°F", fill="#5E6460", font=MONO_REG(15))
    draw_badge(d, W - 196, 44, "EDITION 01/06", "#161918", "#FAF6EE", font=MONO_BOLD(14), pad_x=12, pad_y=6)

    # Left column typography
    d.text((62, 128), "A SMALL INTERNET TOWN", fill="#22543D", font=MONO_BOLD(16))
    d.text((60, 162), "Find a little", fill="#161918", font=SANS_HEAVY(72))
    d.text((60, 240), "wonder.", fill="#22543D", font=SERIF_ITALIC(88))

    d.text((62, 356), "507 numbered blocks, 107 small apps,", fill="#3D4340", font=SANS_REG(22))
    d.text((62, 388), "live radio, and 50 open MCP tools.", fill="#3D4340", font=SANS_REG(22))
    d.text((62, 420), "Nothing needs an account. Pick a door.", fill="#161918", font=SANS_BOLD(22))

    # Right column framed artwork
    photo = fit_photo(ASSETS / "signalsaurs.jpg", 460, 326)
    d.rectangle([672, 134, 1132, 460], fill="#161918")
    img.paste(photo, (664, 126))
    d.rectangle([664, 126, 1124, 452], outline="#161918", width=3)
    draw_badge(d, 680, 142, "HOYDICH PLAY / SIGNALSAURS", "#FAF6EE", "#161918", border="#161918", font=MONO_BOLD(12), pad_x=10, pad_y=5)

    # Bottom telemetry ledger
    d.line([(28, 514), (W - 36, 514)], fill="#161918", width=2)
    stats = [("507", "BLOCKS"), ("107", "APPS"), ("97,893", "DRUM HITS"), ("50", "MCP TOOLS"), ("pointcast.xyz", "FRONT DOOR")]
    col_w = (W - 64) // len(stats)
    for i, (val, lbl) in enumerate(stats):
        x = 28 + i * col_w
        if i > 0:
            d.line([(x, 514), (x, H - 36)], fill="#D8D2C5", width=2)
        d.text((x + 22, 526), val, fill="#185FA5" if i == 4 else "#161918", font=SANS_HEAVY(24 if i < 4 else 20))
        d.text((x + 22, 558), lbl, fill="#686E6A", font=MONO_REG(12))

    img.save(OUT_IMG / "01-morning-broadsheet.png", "PNG", optimize=True)


def make_02_night_arcade():
    img = Image.new("RGB", (W, H), "#0C0E1A")
    d = ImageDraw.Draw(img)

    # Subtle geometric synth grid
    for gx in range(0, W, 60):
        d.line([(gx, 0), (gx, H)], fill="#161A30", width=1)
    for gy in range(0, H, 60):
        d.line([(0, gy), (W, gy)], fill="#161A30", width=1)

    # Risograph arcade geometry on right side
    cx, cy = 875, 320
    # Outer orbital rings
    d.ellipse([cx - 260, cy - 110, cx + 260, cy + 110], outline="#B8BDF9", width=4)
    d.ellipse([cx - 210, cy - 175, cx + 210, cy + 175], outline="#FF4D8D", width=3)
    d.ellipse([cx - 150, cy - 150, cx + 150, cy + 150], fill="#141933", outline="#3DE3FF", width=3)
    # Glowing chartreuse orb
    d.ellipse([cx - 86, cy - 86, cx + 86, cy + 86], fill="#D9F93B", outline="#0C0E1A", width=4)
    d.ellipse([cx - 54, cy - 54, cx + 18, cy + 18], fill="#F2FF9E")

    # Pixel arcade pedestals & stars
    d.rectangle([cx - 120, cy + 112, cx + 120, cy + 152], fill="#242B52", outline="#3DE3FF", width=2)
    d.rectangle([cx - 165, cy + 152, cx + 165, cy + 186], fill="#1A2040", outline="#B8BDF9", width=2)
    for sx, sy, sr, sc in [(660, 120, 14, "#D9F93B"), (1090, 130, 10, "#FF4D8D"), (1075, 480, 16, "#3DE3FF"), (640, 495, 10, "#B8BDF9")]:
        draw_signal_diamond(d, sx, sy, sr, sc, sc, 1)

    # Left typography column
    draw_badge(d, 58, 54, "EDITION 02/06  ·  NIGHT ARCADE", "#D9F93B", "#0C0E1A", font=MONO_BOLD(14), pad_x=14, pad_y=7)
    d.text((58, 132), "PointCast", fill="#FFFFFF", font=SANS_HEAVY(78))
    d.text((58, 224), "NIGHT ARCADE", fill="#D9F93B", font=SANS_HEAVY(56))
    d.text((58, 314), "124 drum pages · 8 ten-second games", fill="#B8BDF9", font=SANS_REG(24))
    d.text((58, 348), "Play with strangers on the live beat.", fill="#E6E9FF", font=SANS_REG(24))

    # 4 glowing arcade pad pills
    pads = [("A · ROOT", "#F1E9D8"), ("S · BLOOM", "#E28B8B"), ("K · DEW", "#E7C655"), ("L · THORN", "#79A77E")]
    px = 58
    for label, col in pads:
        px = draw_badge(d, px, 424, label, col, "#11131C", font=MONO_BOLD(13), pad_x=12, pad_y=8) + 10

    # Bottom footer rule
    d.line([(58, 536), (W - 58, 536)], fill="#2A315A", width=2)
    d.text((58, 556), "97,893 PUBLIC DRUM HITS   ·   NO ACCOUNT NEEDED", fill="#3DE3FF", font=MONO_BOLD(15))
    d.text((W - 226, 556), "pointcast.xyz", fill="#FFFFFF", font=MONO_BOLD(18))

    img.save(OUT_IMG / "02-night-arcade.png", "PNG", optimize=True)


def make_03_segundo_sunset():
    img = Image.new("RGB", (W, H), "#111D33")
    d = ImageDraw.Draw(img)

    # Right / full bleed sunset photo with navy editorial frame on left
    photo = fit_photo(ASSETS / "segundo-line.jpg", W, H)
    # Create smooth dark navy left gradient overlay for crisp text legibility
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for x in range(W):
        if x < 640:
            alpha = int(238 - (x / 640) * 80)
        else:
            alpha = int(max(35, 158 - ((x - 640) / (W - 640)) * 125))
        od.line([(x, 0), (x, H)], fill=(17, 29, 51, alpha))
    # Bottom cinema bar
    od.rectangle([0, H - 96, W, H], fill=(17, 29, 51, 228))

    composed = Image.alpha_composite(photo.convert("RGBA"), overlay).convert("RGB")
    d = ImageDraw.Draw(composed)

    # Outer thin periwinkle hairline
    d.rectangle([24, 24, W - 24, H - 24], outline="#B8BDF9", width=2)

    draw_badge(d, 56, 54, "EL SEGUNDO MOTORS  ·  BLOCK № 0705", "#B8BDF9", "#111D33", font=MONO_BOLD(14), pad_x=14, pad_y=7)
    d.text((56, 134), "One pod is a ride.", fill="#FAF6EE", font=SANS_HEAVY(64))
    d.text((56, 210), "Eight pods are", fill="#B8BDF9", font=SANS_HEAVY(64))
    d.text((56, 286), "a train.", fill="#B8BDF9", font=SERIF_ITALIC(76))

    d.text((56, 396), "Modular electric coastal transit for the South Bay.", fill="#E8ECF8", font=SANS_REG(22))
    d.text((56, 428), "Coupled at hubs for beach Saturdays. One pod at midnight.", fill="#CBD2EA", font=SANS_REG(20))

    # Bottom bar with 4 service tides
    d.line([(24, H - 96), (W - 24, H - 96)], fill="#B8BDF9", width=1)
    d.text((56, H - 70), "HIGH TIDE 6–8  ·  HALF 3–4  ·  LOW 2  ·  SLACK 1 POD", fill="#B8BDF9", font=MONO_BOLD(14))
    d.text((W - 295, H - 70), "EDITION 03/06 · pointcast.xyz", fill="#FAF6EE", font=MONO_BOLD(14))

    composed.save(OUT_IMG / "03-segundo-sunset.png", "PNG", optimize=True)


def make_04_shortwave_band():
    img = Image.new("RGB", (W, H), "#15251D")
    d = ImageDraw.Draw(img)

    # Outer border
    d.rectangle([26, 26, W - 26, H - 26], outline="#E6A837", width=2)

    # Top tuner strip
    d.rectangle([26, 26, W - 26, 198], fill="#0E1A14", outline="#E6A837", width=2)
    draw_badge(d, 56, 52, "10.675 MHz", "#252B18", "#E6A837", border="#E6A837", font=MONO_BOLD(26), pad_x=18, pad_y=10)
    d.text((284, 62), "SHORTWAVE  ·  ON THE AIR FROM EL SEGUNDO", fill="#F2A57C", font=MONO_BOLD(16))
    d.text((284, 88), "33.92°N 118.42°W  ·  2 HERE NOW  ·  LIVE BAND", fill="#98AA9E", font=MONO_REG(14))
    draw_badge(d, W - 208, 56, "EDITION 04/06", "#E6A837", "#15251D", font=MONO_BOLD(14), pad_x=12, pad_y=7)

    # Glowing MHz scale
    dial_y = 166
    d.line([(56, dial_y), (W - 56, dial_y)], fill="#4C6356", width=2)
    for i in range(37):
        x = 56 + int((W - 112) * (i / 36))
        is_maj = i % 4 == 0
        h = 20 if is_maj else 10
        d.line([(x, dial_y - h), (x, dial_y)], fill="#8BA194" if is_maj else "#3A4E43", width=2 if is_maj else 1)
        if is_maj:
            d.text((x - 6, dial_y + 6), str(3 + i // 4), fill="#8BA194", font=MONO_REG(12))

    # Glowing amber pins & active red needle
    pins = [(5.325, 28, False), (7.600, 38, False), (10.525, 34, False), (10.675, 48, True)]
    for freq, ph, active in pins:
        px = 56 + int((W - 112) * ((freq - 3.0) / 9.0))
        col = "#FF6B4A" if active else "#E6A837"
        d.line([(px, dial_y - ph), (px, dial_y)], fill=col, width=4 if active else 3)
        d.ellipse([px - 7, dial_y - ph - 7, px + 7, dial_y - ph + 7], fill=col)

    # Main editorial headline
    d.text((58, 240), "Say it once.", fill="#FAF6EE", font=SANS_HEAVY(76))
    d.text((58, 326), "The whole town hears it.", fill="#F2A57C", font=SERIF_ITALIC(76))
    d.text((58, 444), "Anything you say lands on every open page within a second,", fill="#CBD6CE", font=SANS_REG(23))
    d.text((58, 476), "then stays on the air for a year. No account needed.", fill="#CBD6CE", font=SANS_REG(23))

    # Bottom rule
    d.line([(58, 542), (W - 58, 542)], fill="#2C4236", width=2)
    d.text((58, 560), "PointCast  ·  THE TOWN SQUARE", fill="#E6A837", font=MONO_BOLD(15))
    d.text((W - 310, 560), "pointcast.xyz/shortwave", fill="#FAF6EE", font=MONO_BOLD(16))

    img.save(OUT_IMG / "04-shortwave-band.png", "PNG", optimize=True)


def make_05_drum_house():
    img = Image.new("RGB", (W, H), "#F7EFE0")
    d = ImageDraw.Draw(img)

    # Hard neo-brutalist border
    d.rectangle([28, 28, W - 28, H - 28], fill="#F7EFE0", outline="#161918", width=3)

    # Left half: full-height synth photo
    photo = fit_photo(ASSETS / "drum-club.jpg", 576, H - 56)
    img.paste(photo, (28, 28))
    d.line([(604, 28), (604, H - 28)], fill="#161918", width=3)
    draw_badge(d, 48, 48, "EDITION 05/06  ·  THE DRUM HOUSE", "#161918", "#FAF6EE", font=MONO_BOLD(13), pad_x=12, pad_y=7)

    # Right half: Swiss poster typography
    rx = 642
    d.text((rx, 58), "NOUNS DRUM CLUB  ·  ROSEBUD", fill="#A84220", font=MONO_BOLD(15))
    d.text((rx, 98), "EVERYBODY'S", fill="#161918", font=SANS_HEAVY(58))
    d.text((rx, 164), "IN THE BAND.", fill="#A84220", font=SANS_HEAVY(58))
    d.text((rx, 250), "Turn your keyboard into an", fill="#3D4340", font=SANS_REG(24))
    d.text((rx, 282), "instrument. Build one of 81", fill="#3D4340", font=SANS_REG(24))
    d.text((rx, 314), "reactive bands & jam live.", fill="#3D4340", font=SANS_REG(24))

    # 4 iconic square pad keys
    pad_specs = [("A", "ROOT", "#FFFFFF"), ("S", "BLOOM", "#E28B8B"), ("K", "DEW", "#E7C655"), ("L", "THORN", "#79A77E")]
    for i, (k, name, col) in enumerate(pad_specs):
        bx = rx + i * 124
        by = 384
        d.rectangle([bx + 4, by + 4, bx + 112, by + 114], fill="#161918")
        d.rectangle([bx, by, bx + 108, by + 110], fill=col, outline="#161918", width=3)
        d.text((bx + 14, by + 12), k, fill="#161918", font=MONO_BOLD(22))
        d.text((bx + 14, by + 76), name, fill="#161918", font=MONO_BOLD(14))

    d.line([(604, 530), (W - 28, 530)], fill="#161918", width=2)
    d.text((rx, 550), "97,893 PUBLIC HITS", fill="#161918", font=MONO_BOLD(16))
    d.text((W - 216, 550), "pointcast.xyz", fill="#185FA5", font=MONO_BOLD(16))

    img.save(OUT_IMG / "05-drum-house.png", "PNG", optimize=True)


def make_06_agent_desk():
    img = Image.new("RGB", (W, H), "#FAF6EE")
    d = ImageDraw.Draw(img)

    # Strong cobalt neo-brutalist card shadow
    d.rectangle([42, 42, W - 24, H - 24], fill="#185FA5")
    d.rectangle([28, 28, W - 38, H - 38], fill="#FFFFFF", outline="#161918", width=3)

    # Header bar
    d.rectangle([28, 28, W - 38, 100], fill="#185FA5", outline="#161918", width=3)
    d.text((58, 50), "THE AGENT DESK  ·  50 MCP TOOLS  ·  ZERO HANDSHAKE", fill="#FFFFFF", font=MONO_BOLD(16))
    draw_badge(d, W - 210, 44, "EDITION 06/06", "#FAF6EE", "#161918", font=MONO_BOLD(14), pad_x=12, pad_y=6)

    d.text((58, 126), "Hello, agent.", fill="#161918", font=SANS_HEAVY(64))
    d.text((58, 198), "Here is the", fill="#A84220", font=SERIF_ITALIC(56))
    d.text((58, 256), "honest count.", fill="#A84220", font=SERIF_ITALIC(56))

    # Endpoint callout box
    d.rectangle([64, 344, 742, 412], fill="#161918")
    d.rectangle([58, 338, 736, 406], fill="#F7F0E2", outline="#161918", width=3)
    d.text((80, 359), "https://pointcast.xyz/api/mcp-v2", fill="#161918", font=MONO_BOLD(25))

    d.text((58, 434), "Every page has a JSON twin. Manifest regenerated on deploy.", fill="#3D4340", font=SANS_REG(20))
    d.text((58, 464), "The Pass scored manifest 9/10 (377 of 377 doors answered).", fill="#3D4340", font=SANS_REG(20))

    # Right metric column
    d.line([(790, 100), (790, H - 38)], fill="#161918", width=2)
    metrics = [
        ("50", "OPEN MCP TOOLS"),
        ("507", "NUMBERED BLOCKS"),
        ("229,251", "LOGGED VISITS"),
        ("820", "MERGED PRS"),
    ]
    for idx, (num, label) in enumerate(metrics):
        my = 128 + idx * 108
        if idx > 0:
            d.line([(790, my - 14), (W - 38, my - 14)], fill="#E2DDD2", width=2)
        d.text((822, my), num, fill="#185FA5" if idx == 0 else "#161918", font=SANS_HEAVY(42))
        d.text((822, my + 50), label, fill="#686E6A", font=MONO_BOLD(13))

    # Footer
    d.line([(28, 524), (790, 524)], fill="#161918", width=2)
    d.text((58, 546), "RESIDENTS: MIKE · CLAUDE CODE · CODEX · MANUS (+2 OPEN SLOTS)", fill="#686E6A", font=MONO_BOLD(13))

    img.save(OUT_IMG / "06-agent-desk.png", "PNG", optimize=True)


EDITIONS = [
    {
        "num": "01",
        "slug": "morning-broadsheet",
        "name": "Morning Broadsheet",
        "title": "PointCast — Find a little wonder.",
        "desc": "A small internet town broadcasting from El Segundo: 507 numbered blocks, 107 small apps, live radio, and 50 open MCP tools.",
        "img": "01-morning-broadsheet.png",
        "accent": "#22543D",
    },
    {
        "num": "02",
        "slug": "night-arcade",
        "name": "Night Arcade",
        "title": "PointCast · Night Arcade Edition",
        "desc": "124 drum pages, 8 ten-second arcade games, and 97,893 public drum hits. No account needed — jump in and play.",
        "img": "02-night-arcade.png",
        "accent": "#D9F93B",
    },
    {
        "num": "03",
        "slug": "segundo-sunset",
        "name": "Segundo Sunset",
        "title": "El Segundo Motors · The Segundo Line — PointCast",
        "desc": "One pod is a ride. Eight pods are a train. Modular coastal transit for the South Bay — Block № 0705.",
        "img": "03-segundo-sunset.png",
        "accent": "#B8BDF9",
    },
    {
        "num": "04",
        "slug": "shortwave-band",
        "name": "Shortwave Band",
        "title": "Shortwave · Say it once. The whole town hears it.",
        "desc": "Tune the 3–12 MHz band from El Segundo. Anything you say lands on every open page within a second and stays for a year.",
        "img": "04-shortwave-band.png",
        "accent": "#E6A837",
    },
    {
        "num": "05",
        "slug": "drum-house",
        "name": "Drum House",
        "title": "Nouns Drum Club & Rosebud — Everybody's in the band.",
        "desc": "Turn your keyboard into an instrument (A · S · K · L), build one of 81 reactive bands, and trade live notes.",
        "img": "05-drum-house.png",
        "accent": "#A84220",
    },
    {
        "num": "06",
        "slug": "agent-desk",
        "name": "The Agent Desk",
        "title": "Hello, agent. Here is the honest count. — PointCast",
        "desc": "50 open MCP tools with zero handshake, JSON twins on every page, and honest town telemetry from El Segundo.",
        "img": "06-agent-desk.png",
        "accent": "#185FA5",
    },
]


def write_share_routes():
    base = "https://mhoydich.github.io/pointcast-homepage-redesign"
    for ed in EDITIONS:
        folder = OUT_SHARE / ed["slug"]
        folder.mkdir(parents=True, exist_ok=True)
        abs_img = f"{base}/assets/unfurl/{ed['img']}"
        abs_url = f"{base}/share/{ed['slug']}/"
        fc_frame = json.dumps({
            "version": "next",
            "imageUrl": abs_img,
            "button": {
                "title": "Step into PointCast",
                "action": {
                    "type": "launch_frame",
                    "name": "PointCast",
                    "url": f"{base}/",
                    "splashImageUrl": abs_img,
                    "splashBackgroundColor": "#FAF6EE"
                }
            }
        })
        html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{ed['title']}</title>
  <meta name="description" content="{ed['desc']}" />

  <!-- Open Graph / iMessage / Slack / Discord Unfurl -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="PointCast" />
  <meta property="og:url" content="{abs_url}" />
  <meta property="og:title" content="{ed['title']}" />
  <meta property="og:description" content="{ed['desc']}" />
  <meta property="og:image" content="{abs_img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="{ed['name']} collector share edition for PointCast" />

  <!-- Twitter / X Large Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{ed['title']}" />
  <meta name="twitter:description" content="{ed['desc']}" />
  <meta name="twitter:image" content="{abs_img}" />

  <!-- Farcaster Frame vNext -->
  <meta name="fc:frame" content='{fc_frame}' />

  <link rel="stylesheet" href="../../styles.css" />
  <style>
    body {{ padding: 36px 20px; min-height: 100vh; display: grid; place-items: center; }}
    .edition-shell {{ max-width: 860px; width: 100%; border: 1.5px solid var(--rule); background: #fff; box-shadow: 6px 6px 0 var(--ink); overflow: hidden; }}
    .edition-top {{ padding: 14px 20px; border-bottom: 1.5px solid var(--rule); background: var(--paper-soft); display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }}
    .edition-img {{ width: 100%; display: block; border-bottom: 1.5px solid var(--rule); }}
    .edition-foot {{ padding: 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }}
  </style>
</head>
<body>
  <main class="edition-shell">
    <div class="edition-top">
      <span class="kicker">PointCast Share Edition {ed['num']} / 06 · {ed['name']}</span>
      <a href="../../" class="text-link mono" style="font-size: 11.5px;">Return to PointCast front door →</a>
    </div>
    <img class="edition-img" src="../../assets/unfurl/{ed['img']}" alt="{ed['title']}" />
    <div class="edition-foot">
      <div>
        <h1 style="margin: 0 0 4px; font-size: 22px; letter-spacing: -0.025em;">{ed['title']}</h1>
        <p style="margin: 0; font-size: 14px; color: var(--ink-2); max-width: 56ch;">{ed['desc']}</p>
      </div>
      <a href="../../" class="btn btn-primary">Enter the town →</a>
    </div>
  </main>
</body>
</html>
"""
        (folder / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    make_01_morning_broadsheet()
    make_02_night_arcade()
    make_03_segundo_sunset()
    make_04_shortwave_band()
    make_05_drum_house()
    make_06_agent_desk()
    write_share_routes()
    print("Generated 6 iconic 1200x630 OG posters and 6 canonical /share/<slug>/ routes.")
