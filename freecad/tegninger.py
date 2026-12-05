# -*- coding: utf-8 -*-
"""
2D-konstruktionstegninger ud af en bygget model.

tegn() skriver plan_ovenfra.svg, opstalt_facade.svg, opstalt_gavl.svg og en
tegninger.html der samler dem sammen med et maalskema.

Udsnittet (viewBox) regnes ud af selve projektionen, og maalskemaet laeses ud
af regnearket. Der staar altsaa ingen faste tal i denne fil, og et hus'
tegninger kan ikke komme til at vise andre maal end huset er bygget af.
"""

import os
import re

import Part

import FreeCAD as App
import TechDraw

import ark
import skelet

MARGEN = 150  # mm luft omkring tegningen

# retning er projektionsretningen; drej saetter et rotate(90) uden om
# fragmentet, saa opstalterne staar op og ned i stedet for at ligge ned.
ARK = [
    ("plan_ovenfra", "Plan, set ovenfra", (0, 0, 1), False),
    ("opstalt_facade", "Opstalt, facade (lang vaeg)", (0, -1, 0), True),
    ("opstalt_gavl", "Opstalt, gavl", (-1, 0, 0), True),
]

HTML_HOVED = """<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>%(titel)s - konstruktionstegninger</title>
<style>
 :root{color-scheme:light dark}
 body{font-family:system-ui,sans-serif;margin:2rem auto;max-width:60rem;
      padding:0 1rem;background:#fff;color:#111}
 h1{font-size:1.4rem} h2{font-size:1.1rem;margin-top:2rem}
 /* Arkene har hvid bund og sorte streger og skal blive ved med det ogsaa
    i moerkt tema - en konstruktionstegning laeses som paa papir. */
 .ark{border:1px solid #ccc;padding:1rem;background:#fff;overflow-x:auto}
 .ark svg{width:100%%;max-width:100%%;height:auto;display:block}
 .tabel{overflow-x:auto}
 table{border-collapse:collapse;font-size:.9rem;margin-top:.5rem}
 th,td{border:1px solid #ddd;padding:.25rem .6rem;text-align:left;
       white-space:nowrap}
 td.tal{text-align:right;font-variant-numeric:tabular-nums}
 tr.udregnet{color:#666}
 a{color:inherit}
 @media (prefers-color-scheme:dark){
   body{background:#16181c;color:#e6e6e6}
   h1,h2{color:#f2f2f2}
   .ark{border-color:#333}
   th,td{border-color:#3a3a3a}
   tr.udregnet{color:#9a9a9a}
 }
</style>
<p><a href="../index.html">&larr; Alle huse</a></p>
<h1>%(titel)s</h1>
<p>Genereret ud fra den parametriske model. Maal i mm.</p>
"""

def projicer(form, retning, drej):
    """Projicerer formen og regner udsnittet ud af de faktiske koordinater.

    TechDraw.projectToSVG giver et bart <g>-fragment med
    transform="scale(1, -1)" indbygget, altsaa uden <svg>-rod. Et punkt (x, y)
    i path-data ender derfor paa (x, -y). Drejes fragmentet 90 grader oveni,
    bliver det (y, x).
    """
    fragment = TechDraw.projectToSVG(form, App.Vector(*retning))

    tal = re.findall(
        r"-?\d+\.?\d*(?:[eE][-+]?\d+)?",
        " ".join(re.findall(r'd="([^"]+)"', fragment)),
    )
    raa = [(float(tal[i]), float(tal[i + 1])) for i in range(0, len(tal), 2)]
    punkter = [(y, x) if drej else (x, -y) for x, y in raa]

    xs = [p[0] for p in punkter]
    ys = [p[1] for p in punkter]
    kasse = (
        min(xs) - MARGEN,
        min(ys) - MARGEN,
        max(xs) - min(xs) + 2 * MARGEN,
        max(ys) - min(ys) + 2 * MARGEN,
    )
    return fragment, kasse, (max(xs) - min(xs), max(ys) - min(ys))


def byggetrin_svg(doc, udmappe):
    """Skriver kumulative opstalter for hvert byggetrin.

    Hvert ark indeholder kun emner fra trin der allerede er rejst, taget fra
    FreeCAD-grupperne; geometrien og projiceringen er derfor den faktiske model.
    """
    mappe = os.path.join(udmappe, "trin")
    if not os.path.isdir(mappe):
        os.makedirs(mappe)

    hidtil = []
    resultat = []
    for gruppenavn, titel, objekter, antal in skelet.byggetrin(doc):
        hidtil += [o.Shape for o in objekter]
        if not hidtil:
            continue
        samlet = Part.makeCompound(hidtil)
        # Trin 1 (bundrem) er flad (ca. 218 mm hoej mod 6000 mm lang) og bruger
        # en lidt stejlere vinkel; de oevrige trin projiceres skraat i bredformat
        # uden 90-graders drejning, saa huset staar opret i stedet for hoejkant.
        if gruppenavn == "Trin1_bundrem":
            retning, drej, streg = (1, -1, 0.8), False, 4
        else:
            retning, drej, streg = (1, -1, 0.55), False, 4
        fragment, kasse, (bred, hoej) = projicer(samlet, retning, drej)
        filnavn = gruppenavn.replace("Trin", "trin", 1).lower() + ".svg"
        indhold = ('<g transform="rotate(90)">%s</g>' % fragment
                   if drej else fragment)
        svg = ('<svg viewBox="%.0f %.0f %.0f %.0f" '
               'xmlns="http://www.w3.org/2000/svg">'
               '<style>path{fill:none;stroke:#26352b;stroke-width:%d;'
               'stroke-linejoin:round}</style>%s</svg>'
               % (kasse[0], kasse[1], kasse[2], kasse[3], streg, indhold))
        with open(os.path.join(mappe, filnavn), "w") as f:
            f.write(svg)
        resultat.append((gruppenavn, filnavn, titel, antal))
    return resultat


def skema_html(doc):
    raekker = ['<h2>Maal</h2>\n<div class="tabel">\n<table>\n'
               '<tr><th>Maal</th><th>Vaerdi</th><th>Beskrivelse</th></tr>\n']
    for alias, vaerdi, beskrivelse, slags in skelet.maalskema(doc):
        try:
            tekst = "%.1f" % float(vaerdi)
            tekst = tekst[:-2] if tekst.endswith(".0") else tekst
        except (TypeError, ValueError):
            tekst = str(vaerdi)
        raekker.append(
            '<tr class="%s"><td>%s</td><td class="tal">%s</td><td>%s</td></tr>\n'
            % (slags, alias, tekst, beskrivelse)
        )
    raekker.append("</table>\n</div>\n")
    return "".join(raekker)


def tegn(doc, udmappe, titel):
    """Skriver de tre ark og en tegninger.html til udmappe. Returnerer maal."""
    if not os.path.isdir(udmappe):
        os.makedirs(udmappe)

    former = [o.Shape for o in skelet.emner(doc)]
    samlet = former[0].fuse(former[1:])

    dele = [HTML_HOVED % {"titel": titel}]
    stoerrelser = {}

    for filnavn, overskrift, retning, drej in ARK:
        fragment, kasse, (bred, hoej) = projicer(samlet, retning, drej)
        stoerrelser[filnavn] = (bred, hoej)

        with open(os.path.join(udmappe, filnavn + ".svg"), "w") as f:
            f.write(fragment)

        indhold = ('<g transform="rotate(90)">%s</g>' % fragment
                   if drej else fragment)
        dele.append(
            '<h2>%s - %.0f x %.0f mm</h2>\n'
            '<div class="ark"><svg viewBox="%.0f %.0f %.0f %.0f" '
            'xmlns="http://www.w3.org/2000/svg">%s</svg></div>\n'
            % (overskrift, bred, hoej,
               kasse[0], kasse[1], kasse[2], kasse[3], indhold)
        )

    dele.append(ark.alle(doc, udmappe))
    dele.append(skema_html(doc))

    with open(os.path.join(udmappe, "tegninger.html"), "w") as f:
        f.write("".join(dele))

    return stoerrelser
