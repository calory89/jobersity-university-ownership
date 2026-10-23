#!/usr/bin/env python3
"""Genera las imágenes para compartir (Open Graph, 1200x630) de la portada y de cada página de empleo.

Uso (desde la raíz del repo, una vez o cuando cambie la lista de páginas):
    python3 scripts/og-images.py

Necesita Pillow y la fuente Inter instalada en el sistema (o pasa la ruta con INTER_DIR).
"""
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.environ.get("INTER_DIR", "/usr/share/fonts/opentype/inter")
RED = (232, 25, 44)
INK = (17, 24, 39)
MUTED = (91, 100, 114)
W, H = 1200, 630


def font(weight, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, f"Inter-{weight}.otf"), size)


def logo(d, x, y):
    d.rounded_rectangle([x, y, x + 64, y + 64], radius=18, fill=RED)
    # luna: círculo blanco menos círculo rojo desplazado
    d.ellipse([x + 15, y + 15, x + 49, y + 49], fill="white")
    d.ellipse([x + 27, y + 9, x + 57, y + 39], fill=RED)
    d.text((x + 84, y + 4), "jobersity", font=font("Bold", 44), fill=INK)


def wrap(d, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def card(path, l1, l2, sub, cta):
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 14], fill=RED)
    logo(d, 80, 70)
    size = 84
    while size > 48:
        f = font("ExtraBold", size)
        if max(d.textlength(l1, font=f), d.textlength(l2, font=f)) <= W - 160:
            break
        size -= 4
    f = font("ExtraBold", size)
    y = 200
    d.text((80, y), l1, font=f, fill=INK)
    d.text((80, y + size + 8), l2, font=f, fill=RED)
    fs = font("Regular", 32)
    y2 = y + 2 * (size + 8) + 36
    for i, line in enumerate(wrap(d, sub, fs, 820)[:2]):
        d.text((80, y2 + i * 44), line, font=fs, fill=MUTED)
    fc = font("Bold", 32)
    tw = d.textlength(cta, font=fc)
    d.rounded_rectangle([80, 526, 80 + tw + 56, 590], radius=14, fill=RED)
    d.text((108, 538), cta, font=fc, fill="white")
    fd = font("Bold", 34)
    d.text((W - 80 - d.textlength("jobersity.com", font=fd), 540), "jobersity.com", font=fd, fill=INK)
    im = im.convert("P", palette=Image.ADAPTIVE, colors=64)
    im.save(path, optimize=True)


def main():
    pub = os.path.join(ROOT, "public")
    card(os.path.join(pub, "og-es.png"), "Entrevistas de trabajo", "mientras duermes",
         "Sube tu CV. Tu agente busca ofertas que encajan contigo y prepara cada candidatura.", "Empieza gratis →")
    card(os.path.join(pub, "og-en.png"), "Get job interviews", "while you sleep",
         "Upload your CV. Your agent finds jobs that fit you and prepares every application.", "Start free →")

    src = open(os.path.join(ROOT, "src/lib/seo-pages.ts"), encoding="utf-8").read()
    pages = json.loads(src[src.index("= [") + 2: src.rindex("]") + 1])
    out = os.path.join(pub, "og")
    os.makedirs(out, exist_ok=True)
    for p in pages:
        es = p["l"] == "es"
        role, city = p["role"], p["city"]
        if es:
            l1 = f"Empleo de {role}"
            l2 = f"en {city}" if city else "ofertas de hoy"
            sub = "Tu agente aplica por ti a las que encajan contigo y te avisa de cada entrevista."
            cta = "Ver ofertas →"
        else:
            l1 = f"{role} jobs"
            l2 = f"in {city}" if city else "posted today"
            sub = "Your agent applies for you to the ones that fit and tells you about every interview."
            cta = "See jobs →"
        name = f"{'empleo' if es else 'jobs'}-{p['s']}.png"
        card(os.path.join(out, name), l1, l2, sub, cta)
    print(f"OK: 2 portadas + {len(pages)} páginas de empleo")


if __name__ == "__main__":
    sys.exit(main())
