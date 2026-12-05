# -*- coding: utf-8 -*-
"""
Maalsatte detaljeark for hvert emne i huset.

Hvert ark henter konturerne fra modellens faktiske Shapes og sætter kun mål,
der svarer direkte til den viste geometri og regnearkets mål.

Se detaljer.py for selve maalsaetningsvaerktoejet.
"""

import os

import FreeCAD as App

import detaljer
from detaljer import Tegning, kontur, flyt_til_nul, hjoerner, naermeste
import skelet


def lig_ned(pts):
    """Vender emnet en kvart omgang, saa laengden ligger vandret.

    En regel er 145 x 3145 mm. Staaende ville arket blive smalt og
    umuligt at saette maal paa; liggende ser det ud som paa hoevlebaenken.
    """
    return [(z, x) for x, z in pts]


def _ark(t, titel, under=None):
    """Faelles bundtekst paa alle ark."""
    x0 = min(t.xs)
    y1 = max(t.ys)
    t.tekst(x0, -(y1 + t.e * 2.2), titel, "note")
    if under:
        t.tekst(x0, -(y1 + t.e * 3.8), under, "note")
    return t


# ------------------------------------------------------------------- spaer

def spaer(doc):
    """Hele spaeret plus et udsnit af hver sædeudskaering."""
    s = doc.Spreadsheet
    flad = detaljer.spaer_fladt(doc)
    # Spaer ligger nu i arrayets foerste position (x = modul), ikke i x = 0,
    # saa snittet skal tages midt i emnet - ikke ved et fast regel_b / 2.
    pts = flyt_til_nul(kontur(flad, (1, 0, 0),
                              flad.BoundBox.XMin + float(s.regel_b) / 2,
                              ("y", "z")))
    hj = hjoerner(pts)
    L = max(p[0] for p in pts)
    H = max(p[1] for p in pts)

    # Sædets punkter findes paa geometrien: yderste og inderste hjoerne af
    # den vandrette saedeflade i hver ende.
    f_yder = naermeste(hj, x=0, z=H * .25)          # forende, underkant
    f_inder = naermeste(hj, x=float(s.regel_h), z=H * .35)
    b_inder = naermeste(hj, x=L - float(s.regel_h) * 1.05, z=H * .15)
    b_yder = naermeste(hj, x=L, z=H * .25)

    ud = {}

    t = Tegning(enhed=L / 55.0)
    t.polygon(pts)
    t.maal_vandret(0, L, -H * 1.7, hjaelp_fra=0)
    t.maal_lodret(0, H, L * 1.05, hjaelp_fra=L)
    t.note(L * .30, H * 2.4, "Saede front", f_inder[0], f_inder[1])
    t.note(L * .70, H * 2.4, "Saede bag", b_inder[0], b_inder[1])
    ud["spaer"] = _ark(
        t, "SPAER  -  %.0f x %.0f mm" % (s.regel_b, s.spaer_h),
        "Laengde langs taget %.1f mm  -  taghaeldning %.2f grader"
        % (L, s.spaer_vinkel))

    for navn, (yder, inder, vend) in (
            ("spaer_saede_front", (f_yder, f_inder, False)),
            ("spaer_saede_bag", (b_yder, b_inder, True))):
        bred = float(s.regel_h) * 1.7
        x0 = 0 if not vend else L - bred
        d = Tegning(enhed=bred / 24.0)
        d.polygon([p for p in pts if x0 <= p[0] <= x0 + bred]
                  + ([(x0 + bred, 0), (x0 + bred, H)] if not vend
                     else [(x0, H), (x0, 0)]))
        d.maal_vandret(yder[0], inder[0], -H * .6, hjaelp_fra=0)
        d.maal_lodret(0, yder[1], x0 - bred * .13 if not vend
                      else x0 + bred * 1.13, hjaelp_fra=yder[0])
        d.note(x0 + bred * .5, H * 1.5,
               "Vandret saedeflade - hviler paa topskinnen",
               (yder[0] + inder[0]) / 2, (yder[1] + inder[1]) / 2)
        ud[navn] = _ark(
            d, "UDSNIT: saedeudskaering, %s"
            % ("bagende" if vend else "forende"),
            "Dybde ved yderkant %.1f mm, ved inderkant %.1f mm"
            % (yder[1], inder[1]))
    return ud


# ------------------------------------------------------------------ regler

def regel_lang(doc, navn="Regel_front", titel="REGEL, FORVAEG"):
    """Regel i for-/bagvaeg set fra siden, med udskaeringen i bunden."""
    s = doc.Spreadsheet
    sh = doc.getObject(navn).Shape
    bb = sh.BoundBox
    pts = flyt_til_nul(kontur(sh, (1, 0, 0), bb.XMin + float(s.regel_b) / 2,
                              ("y", "z")))
    dybde = max(p[0] for p in pts)
    uh = float(s.udskaering_h)

    # Udskaeringen maales paa konturen, ikke ud fra hvor jeg tror den ligger.
    # Bagvaeggens regel er spejlvendt af forvaeggens, saa udskaeringen ligger
    # i den modsatte ende af profilen - derfor maales det traae der ER
    # tilbage forneden, og udskaeringen er resten.
    forneden = [p[0] for p in pts if p[1] < uh * .5]
    tilbage = max(forneden) - min(forneden)
    udsk_b = dybde - tilbage
    # udskaeringens to hjoerner, uanset hvilken side den sidder i
    spejlet = min(forneden) > dybde - tilbage - 1
    u_x = udsk_b if not spejlet else dybde - udsk_b

    # Liggende: laengden vandret, vaegtykkelsen lodret.
    pts = lig_ned(pts)
    L = max(p[0] for p in pts)

    t = Tegning(enhed=L / 52.0)
    t.polygon(pts)
    t.maal_vandret(0, L, -dybde * 1.5, hjaelp_fra=0)
    t.maal_lodret(0, dybde, L * 1.04, hjaelp_fra=L)
    t.maal_lodret(min(u_x, dybde - udsk_b if spejlet else 0),
                  max(u_x, dybde - udsk_b if spejlet else 0) if spejlet
                  else udsk_b, -L * .055, txt="%.0f" % udsk_b, hjaelp_fra=0)
    t.maal_vandret(0, uh, dybde * 2.1, hjaelp_fra=u_x)
    t.note(L * .30, -dybde * 3.0, "Udskaering - hviler paa bundremmen",
           uh * .5, u_x * .5 if not spejlet else (dybde + u_x) * .5)
    return {navn.lower(): _ark(
        t, "%s  -  %.0f x %.0f mm" % (titel, s.regel_b, s.regel_h),
        "Laengde %.0f mm  -  udskaering %.0f mm bred x %.0f mm hoej"
        % (L, udsk_b, uh))}


# ------------------------------------------------------------- gavlregler

def _gavlregel_kontur(doc, solid, s):
    """Bredsiden: 145 mm bred, viser udskaeringen. Toppen er vandret her.

    Taget falder i Y, og gavlvaeggen loeber i Y, saa hver enkelt gavlregel
    har en flad top set fra denne side. Haeldningen viser sig dels som
    forskel MELLEM reglerne, dels som et lille fald hen over reglens egen
    tykkelse - se _gavlregel_top().

    Snittet ligger taet paa YMin-fladen og ikke midt i tykkelsen. Taget
    falder med voksende Y, saa YMin er emnets lange kant. Et snit midt i
    tykkelsen gav gennemsnittet af lang og kort side - 3113 hvor emnet er
    3115.0 og 3111.2 - og det maal svarer ikke til nogen kant man kan save
    efter. Saver man efter den lange kant, kan resten hoevles af.
    """
    pts = kontur(solid, (0, 1, 0), solid.BoundBox.YMin + 0.5, ("x", "z"))
    return flyt_til_nul(pts)


def _gavlregel_top(doc, solid, s):
    """(lang side, kort side) maalt paa smalsiden, hvor toppen er skraa."""
    pts = kontur(solid, (1, 0, 0), solid.BoundBox.XMin + float(s.regel_h) / 2,
                 ("y", "z"))
    pts = flyt_til_nul(pts)
    top = max(p[1] for p in pts)
    bund = min(p[1] for p in pts)
    # den skraa top: hoejeste og laveste punkt paa overkanten
    oeverst = [p for p in pts if p[1] > top - float(s.regel_b) * 2]
    return (max(p[1] for p in oeverst) - bund,
            min(p[1] for p in oeverst) - bund)


def gavlregler(doc):
    """Samleark med laengdetabel plus ét ark pr. gavlregel."""
    s = doc.Spreadsheet
    arr = doc.getObject("Regel_gavl_venstre")
    solids = sorted(arr.Shape.Solids, key=lambda so: so.BoundBox.YMin)

    raekker = []
    ud = {}
    for i, so in enumerate(solids, start=1):
        pts = _gavlregel_kontur(doc, so, s)
        hj = hjoerner(pts)
        B = max(p[0] for p in pts)
        lang, kort = _gavlregel_top(doc, so, s)
        knae = naermeste(hj, x=float(s.regel_b), z=float(s.udskaering_h))
        y = so.BoundBox.YMin
        raekker.append((i, y, lang, kort, knae[0], knae[1]))

        H = max(p[1] for p in pts)
        lp = lig_ned(pts)
        lknae = (knae[1], knae[0])
        t = Tegning(enhed=H / 52.0)
        t.polygon(lp)
        t.maal_vandret(0, H, -B * 1.5, hjaelp_fra=0)
        t.maal_lodret(0, B, H * 1.04, hjaelp_fra=H)
        t.maal_vandret(0, lknae[0], B * 2.1, hjaelp_fra=lknae[1])
        t.note(H * .34, -B * 3.0,
               "Top falder %.1f mm hen over tykkelsen (%.2f grader)"
               % (lang - kort, s.spaer_vinkel), H, B * .5)
        ud["gavlregel_%02d" % i] = _ark(
            t, "GAVLREGEL NR. %d  -  %.0f x %.0f mm" % (i, s.regel_b,
                                                        s.regel_h),
            "Ved y = %.0f mm  -  lang side %.1f mm, kort side %.1f mm"
            % (y, lang, kort))

    # samleark: den foerste regel tegnet, resten som tabel
    pts = _gavlregel_kontur(doc, solids[0], s)
    B = max(p[0] for p in pts)
    lang = max(p[1] for p in pts)
    hj = hjoerner(pts)
    knae = naermeste(hj, x=float(s.regel_b), z=float(s.udskaering_h))

    H = max(p[1] for p in pts)
    lp = lig_ned(pts)
    lknae = (knae[1], knae[0])
    t = Tegning(enhed=H / 52.0)
    t.polygon(lp)
    t.maal_lodret(0, B, H * 1.04, hjaelp_fra=H)
    t.maal_vandret(0, lknae[0], B * 2.1, hjaelp_fra=lknae[1])
    t.maal_lodret(0, lknae[1], -H * .05, hjaelp_fra=0)
    t.note(H * .30, -B * 3.0, "Alle gavlregler har samme udskaering",
           lknae[0] * .5, lknae[1] * .5)
    t.note(H * .30, -B * 4.6, "Toppen er vandret set herfra \u2013 taget falder "
           "p\u00e5 tv\u00e6rs (fra forv\u00e6g til bagv\u00e6g)", H, B * .5)
    ud["gavlregler"] = _ark(
        t, "GAVLREGLER  -  %.0f x %.0f mm  -  %d stk pr. gavl"
           % (s.regel_b, s.regel_h, len(solids)),
        "Laengder i tabellen; udskaering %.0f x %.0f mm er ens for alle"
        % (knae[0], knae[1]))
    return ud, raekker


# ------------------------------------------------- simple kassefformede emner

def kasse(doc, navn, titel, akse="x"):
    """Ark for et emne uden udskaeringer: en kasse med tre maal."""
    s = doc.Spreadsheet
    bb = doc.getObject(navn).Shape.BoundBox
    a, b, c = sorted([bb.XLength, bb.YLength, bb.ZLength], reverse=True)
    t = Tegning(enhed=a / 46.0)
    t.polygon([(0, 0), (a, 0), (a, b), (0, b)])
    t.maal_vandret(0, a, -b * .7, hjaelp_fra=0)
    t.maal_lodret(0, b, a * 1.06, hjaelp_fra=a)
    return {navn.lower(): _ark(
        t, "%s  -  %.0f x %.0f mm" % (titel, c, b),
        "Laengde %.0f mm" % a)}


# ------------------------------------------------------------------- samlet

def alle(doc, udmappe):
    """Skriver alle detaljeark som SVG og returnerer en HTML-blok.

    Arkene lander i udmappe/detaljer/ som selvstaendige SVG-filer, saa de
    kan bruges enkeltvis paa et website.
    """
    mappe = os.path.join(udmappe, "detaljer")
    if not os.path.isdir(mappe):
        os.makedirs(mappe)

    tegn = {}
    tegn.update(spaer(doc))
    tegn.update(regel_lang(doc))
    tegn.update(regel_lang(doc, "Regel_bag", "REGEL, BAGVAEG"))
    tegn.update(bundrem_ovenfra(doc))
    tegn.update(bundrem_underside(doc))
    tegn.update(bundrem_tvaersnit(doc))
    tegn.update(bundrem_hjoerne(doc))
    tegn.update(vaegramme_front(doc))
    tegn.update(hjoernestolpe_samling(doc))
    tegn.update(spaer_fra_gavl(doc))
    tegn.update(spaer_fra_side(doc))
    tegn.update(gulv_ovenfra(doc))
    tegn.update(gulv_tvaersnit(doc))
    tegn.update(gavl_top(doc))
    tegn.update(kasse(doc, "Hjoernestolpe_front_venstre",
                      "HJOERNESTOLPE, FRONT"))
    tegn.update(kasse(doc, "Hjoernestolpe_bag_venstre",
                      "HJOERNESTOLPE, BAG"))
    tegn.update(kasse(doc, "Stroe", "STROE"))
    tegn.update(kasse(doc, "Bundrem_venstre", "BUNDREM, GAVL"))
    tegn.update(kasse(doc, "Bundrem_front_ydre", "BUNDREM, FRONT/BAG"))
    tegn.update(kasse(doc, "Topskinne_front", "TOPSKINNE"))
    gavl, raekker = gavlregler(doc)
    tegn.update(gavl)

    for navn, t in tegn.items():
        with open(os.path.join(mappe, navn + ".svg"), "w") as f:
            f.write(t.svg())

    # raekkefoelge: oversigt foerst, saa udsnit, saa de enkelte gavlregler
    orden = ["spaer", "spaer_saede_front", "spaer_saede_bag",
             "spaer_fra_gavl", "spaer_fra_side", "vaegramme_front",
             "hjoernestolpe_samling",
             "regel_front", "regel_bag", "hjoernestolpe_front_venstre",
             "hjoernestolpe_bag_venstre", "gavlregler", "gavl_top",
             "bundrem_ovenfra", "bundrem_underside", "bundrem_tvaersnit",
             "bundrem_hjoerne", "gulv_ovenfra", "gulv_tvaersnit"]
    orden += sorted(n for n in tegn if n.startswith("gavlregel_"))
    orden += sorted(n for n in tegn if n not in orden)

    dele = ["<h2>Detaljer</h2>\n"]
    for navn in orden:
        dele.append('<div class="ark">%s</div>\n' % tegn[navn].svg())

    dele.append("<h2>Gavlregler - laengder</h2>\n"
                "<div class=\"tabel\">\n<table>\n"
                "<tr><th>Nr.</th><th>Ved y</th><th>Lang side</th>"
                "<th>Kort side</th><th>Udskaering</th></tr>\n")
    for i, y, lang, kort, ub, uh in raekker:
        dele.append('<tr><td>%d</td><td class="tal">%.0f</td>'
                    '<td class="tal">%.1f</td><td class="tal">%.1f</td>'
                    '<td class="tal">%.0f x %.0f</td></tr>\n'
                    % (i, y, lang, kort, ub, uh))
    dele.append("</table>\n</div>\n")
    return "".join(dele)


# ----------------------------------------------------------- samlingsdetaljer

def _konturer(doc, navne, normal, offset, akser):
    """Konturer for flere emner i samme snit. Emner der ikke rammes springes."""
    ud = []
    for n in navne:
        o = doc.getObject(n)
        if o is None:
            continue
        for solid in (o.Shape.Solids or [o.Shape]):
            try:
                ud.append((n, kontur(solid, normal, offset, akser)))
            except (ValueError, Exception):
                pass
    return ud


def _gruppe_objekter(doc, navne):
    """Alle direkte objektmedlemmer i de navngivne FreeCAD-grupper."""
    ud = []
    for gn in navne:
        g = doc.getObject(gn)
        if g is None:
            continue
        for o in g.Group:
            if not o.isDerivedFrom("App::DocumentObjectGroup"):
                ud.append(o)
    return ud


def _konturer_objekter(objekter, normal, offset, akser):
    """Konturer for alle solids i en liste af FreeCAD-objekter."""
    ud = []
    for o in objekter:
        navn = skelet.logisk_navn(o)
        for solid in (o.Shape.Solids or [o.Shape]):
            try:
                ud.append((navn, kontur(solid, normal, offset, akser)))
            except (ValueError, Exception):
                pass
    return ud


def _klip_boks(pts, x0, x1, z0, z1):
    """Klipper en akseparallel rektangelkontur til vinduet [x0,x1] x [z0,z1]."""
    px0 = max(x0, min(p[0] for p in pts))
    px1 = min(x1, max(p[0] for p in pts))
    pz0 = max(z0, min(p[1] for p in pts))
    pz1 = min(z1, max(p[1] for p in pts))
    if px1 - px0 < 0.5 or pz1 - pz0 < 0.5:
        return None
    return [(px0, pz0), (px1, pz0), (px1, pz1), (px0, pz1)]


def bundrem_ovenfra(doc):
    """Overblik oppefra over bundremmens ramme og stroeer."""
    s = doc.Spreadsheet
    L, B = float(s.laengde), float(s.bredde)
    bb_, rb = float(s.bundrem_b), float(s.regel_b)
    modul = float(s.modul)

    ramme = _gruppe_objekter(doc, ["Trin1_bundrem"])
    stroeer = _gruppe_objekter(doc, ["Trin1_stroe"])
    z_snit = float(s.bundrem_h) / 2
    stk = _konturer_objekter(ramme + stroeer, (0, 0, 1), z_snit, ("x", "y"))

    stroe_xs = sorted({min(p[0] for p in pts)
                       for n, pts in _konturer_objekter(
                           stroeer, (0, 0, 1), z_snit, ("x", "y"))})
    antal_stroe = len(stroe_xs)

    t = Tegning(enhed=L / 42.0)
    for _, pts in stk:
        t.polygon(pts)

    # Ydermaal og indvendig stroelaengde
    t.maal_vandret(0, L, -B * 0.14, hjaelp_fra=0)
    t.maal_lodret(0, B, -L * 0.08, hjaelp_fra=0)
    t.maal_lodret(bb_, B - bb_, L * 1.07, hjaelp_fra=L)

    # Modulmaal mellem de to foerste stroeer
    if len(stroe_xs) >= 2:
        t.maal_vandret(stroe_xs[0], stroe_xs[1], B * 1.11,
                       txt="c/c %.0f" % modul, hjaelp_fra=B - bb_)

    t.note(L * 0.52, B * 1.12,
           "Bagrem %.0f mm (2 x %.0f limet)" % (bb_, rb),
           L * 0.45, B - rb * 0.5)
    t.note(L * 0.66, -B * 0.25,
           "Frontrem %.0f mm (2 x %.0f limet)" % (bb_, rb),
           L * 0.62, rb * 0.5)

    return {"bundrem_ovenfra": _ark(
        t, "OVERBLIK OPPEFRA: bundrem og str\u00f8er",
        "Yderm\u00e5l %.0f x %.0f mm  -  %d str\u00f8er a %.0f mm (c/c %.0f mm), "
        "gavlrem %.0f mm"
        % (L, B, antal_stroe, float(s.stroe_l), modul, rb))}


def bundrem_underside(doc):
    """Overblik over gulvbraedderne paa undersiden af bundremmen."""
    s = doc.Spreadsheet
    L, B = float(s.laengde), float(s.bredde)
    sa, sb = float(s.stoed_a), float(s.stoed_b)
    braet_b, braet_t = float(s.braet_b), float(s.braet_t)
    braet_rest = float(s.braet_rest)

    braedder = _gruppe_objekter(doc, ["Trin1_gulvbraedder"])
    stk = _konturer_objekter(braedder, (0, 0, 1), -braet_t / 2, ("x", "y"))

    t = Tegning(enhed=L / 42.0)
    for _, pts in stk:
        t.polygon(pts)

    # Stiplede midtlinjer over de to stroeer hvor braedderne stoedes
    for sx in (sb, sa):
        t.linje(sx, -B * 0.04, sx, B * 1.06, "midte")

    t.maal_vandret(0, L, -B * 0.14, hjaelp_fra=0)
    t.maal_lodret(0, B, -L * 0.08, hjaelp_fra=0)
    t.maal_vandret(0, sb, B * 1.12, hjaelp_fra=B)
    t.maal_vandret(sb, sa, B * 1.24, hjaelp_fra=B)

    t.note(L * 0.72, B * 1.13,
           "Forskudte st\u00f8d over to nabostr\u00f8er",
           sa, B * 0.92)

    return {"bundrem_underside": _ark(
        t, "UNDERSIDE: gulvbr\u00e6dder  -  %.0f x %.0f mm" % (braet_t, braet_b),
        "L\u00e6gges p\u00e5 tv\u00e6rs af str\u00f8er (langs huset)  -  "
        "st\u00f8d ved %.0f og %.0f mm  -  sidste r\u00e6kke %.0f mm"
        % (sb, sa, braet_rest))}


def bundrem_tvaersnit(doc):
    """Lodret tvaersnit ved frontremmen: dobbelt bundrem, stroe og gulvbraedder."""
    s = doc.Spreadsheet
    rb, bb_ = float(s.regel_b), float(s.bundrem_b)
    bh, bt = float(s.bundrem_h), float(s.braet_t)
    x_snit = float(s.modul) + rb + rb / 2
    vis_y = bb_ * 4.0

    emner = (_gruppe_objekter(doc, ["Trin1_bundrem", "Trin1_stroe",
                                    "Trin1_gulvbraedder"]))
    stk = _konturer_objekter(emner, (1, 0, 0), x_snit, ("y", "z"))

    t = Tegning(enhed=vis_y / 26.0)
    for _, pts in stk:
        klippet = _klip_boks(pts, 0, vis_y, -bt, bh)
        if klippet:
            t.polygon(klippet)

    t.maal_vandret(0, rb, bh + t.e * 2.0, hjaelp_fra=bh)
    t.maal_vandret(rb, bb_, bh + t.e * 3.8, hjaelp_fra=bh)
    t.maal_lodret(0, bh, -t.e * 2.4, hjaelp_fra=0)
    t.linje(-t.e * 2.4, -bt, -t.e * 2.4, 0)
    t.linje(0, -bt, -t.e * 2.8, -bt, "hjaelp")
    t.tekst(-t.e * 3.8, -bt * 0.8, "%.0f" % bt)

    t.note(bb_ * 1.9, bh + t.e * 2.2,
           "Str\u00f8 (%.0f x %.0f mm)" % (rb, bh),
           bb_ * 1.7, bh * 0.72)
    t.note(bb_ * 1.9, -bt - t.e * 2.4,
           "Gulvbr\u00e6t p\u00e5 underside (%.0f mm)" % bt,
           bb_ * 1.4, -bt * 0.5)

    return {"bundrem_tvaersnit": _ark(
        t, "TV\u00c6RSNIT: frontrem, str\u00f8 og gulvbr\u00e6dder",
        "Frontrem %.0f x %.0f mm (2 x %.0f limet)  -  "
        "gulvbr\u00e6dder %.0f mm under rammen" % (bb_, bh, rb, bt))}


def bundrem_hjoerne(doc):
    """Vandret snit gennem bundremmens hjoerne.

    Viser at gavlremmen ligger inde mellem front- og bagremmen, saa
    front/bag er laengde lange, samt limfugen mellem de to laegter i fronten.
    """
    s = doc.Spreadsheet
    rb, bb_ = float(s.regel_b), float(s.bundrem_b)
    vis = rb * 6.5
    stk = _konturer(doc, ["Bundrem_venstre", "Bundrem_front_ydre",
                          "Bundrem_front_indre"],
                    (0, 0, 1), float(s.bundrem_h) / 2, ("x", "y"))

    t = Tegning(enhed=vis / 24.0)
    for _, pts in stk:
        klippet = _klip_boks(pts, 0, vis, 0, vis)
        if klippet:
            t.polygon(klippet)

    t.maal_vandret(0, rb, -rb * 1.1, hjaelp_fra=0)
    t.maal_lodret(0, rb, -rb * 1.1, hjaelp_fra=0)
    t.maal_lodret(rb, bb_, -rb * 2.5, hjaelp_fra=0)
    t.note(rb * 2.2, rb * 5.2, "Gavlrem inde mellem front og bag",
           rb * 0.5, rb * 4.4)
    t.note(rb * 2.8, rb * 3.4, "Limfuge mellem de to l\u00e6gter",
           rb * 2.4, rb)
    return {"bundrem_hjoerne": _ark(
        t, "DETALJE: bundremmens hj\u00f8rne",
        "Gavlrem %.0f mm, front/bag %.0f mm (2 x %.0f limet)"
        % (rb, bb_, rb))}


def gavl_top(doc):
    """Lodret snit gennem gavltoppen: gavlregel og hjoernespaer."""
    s = doc.Spreadsheet
    rb, rh = float(s.regel_b), float(s.regel_h)
    y = float(s.modul) + rb / 2
    stk = _konturer(doc, ["Regel_gavl_venstre", "Spaer_gavl_venstre"],
                    (0, 1, 0), y, ("x", "z"))
    # kun de emner der faktisk ligger i gavlen
    stk = [(n, p) for n, p in stk if min(q[0] for q in p) < rh * 1.5]

    top = max(q[1] for _, p in stk for q in p)
    vis = rh * 4.0
    t = Tegning(enhed=vis / 30.0)
    for navn, pts in stk:
        t.polygon(pts)
    t.maal_vandret(0, rb, top + rh * .55, hjaelp_fra=top)
    t.maal_vandret(0, rh, top - rh * 2.2, hjaelp_fra=top - rh * 1.9)
    t.note(rh * 1.6, top - rh * .55, "Hj\u00f8rnesp\u00e6r", rb / 2, top - rb)
    t.note(rh * 1.6, top - rh * 1.35, "Gavlregel, sk\u00e5ret i tagets plan",
           rh * .75, top - rh * 1.5)
    t.udsnit(-rh * 0.9, top - vis * .72, vis * 1.45, vis)
    return {"gavl_top": _ark(
        t, "DETALJE: gavltop",
        "Hj\u00f8rnesp\u00e6r %.0f x %.0f mm oven p\u00e5 gavlreglerne"
        % (s.regel_b, s.spaer_h))}


def vaegramme_front(doc):
    """Forvaeggens ramme set fladt (som liggende paa gulvet under samling)."""
    s = doc.Spreadsheet
    L = float(s.laengde)
    rb, rh = float(s.regel_b), float(s.regel_h)
    modul = float(s.modul)
    rz = float(s.regel_z)
    oplaeg_f = float(s.oplaeg_front)

    emner = _gruppe_objekter(doc, ["Trin2_vaegregler", "Trin3_topskinner"])
    stk = _konturer_objekter(emner, (0, 1, 0), rh / 2, ("x", "z"))

    regel_xs = sorted({round(min(p[0] for p in pts), 1)
                       for n, pts in stk
                       if "Regel_front" in n and "hjoerne" not in n.lower()
                       and "ende" not in n.lower()})

    t = Tegning(enhed=L / 42.0)
    for _, pts in stk:
        t.polygon(pts)

    t.maal_vandret(0, L, rz - L * 0.08, hjaelp_fra=rz)
    if len(regel_xs) >= 2:
        t.maal_vandret(regel_xs[0], regel_xs[1], oplaeg_f + L * 0.07,
                       txt="c/c %.0f" % modul, hjaelp_fra=oplaeg_f)

    t.note(L * 0.42, oplaeg_f + L * 0.09,
           "Topskinne %.0f x %.0f mm" % (rb, rh),
           L * 0.36, oplaeg_f - rb * 0.5)
    t.note(modul + rb * 0.5 + L * 0.08, rz - L * 0.14,
           "Ingen bundskinne \u2013 regler st\u00e5r p\u00e5 bundrem",
           modul + rb * 0.5, rz + 40)

    return {"vaegramme_front": _ark(
        t, "V\u00c6GRAMME, FORV\u00c6G (liggende)  -  %.0f mm" % L,
        "Regler %.0f x %.0f mm (c/c %.0f mm), hj\u00f8rnestolper og topskinne"
        % (rb, rh, modul))}


def hjoernestolpe_samling(doc):
    """Vandret snit gennem forvaeggens hjoerne: hjoernestolpe og naboregel."""
    s = doc.Spreadsheet
    rb, rh = float(s.regel_b), float(s.regel_h)
    z_snit = float(s.bundrem_h) + 500.0
    vis = rh * 2.4

    stk = _konturer(doc, ["Hjoernestolpe_front_venstre", "Regel_front_hjoerne"],
                    (0, 0, 1), z_snit, ("x", "y"))

    t = Tegning(enhed=vis / 22.0)
    for _, pts in stk:
        t.polygon(pts)

    t.maal_vandret(0, rb, rh + rb * 0.85, hjaelp_fra=rh)
    t.maal_vandret(0, 2 * rb, -rb * 1.1, hjaelp_fra=0)
    t.maal_lodret(0, rh, -rb * 1.1, hjaelp_fra=0)

    t.note(2 * rb + rb * 0.9, rh * 0.85,
           "Hj\u00f8rnestolpe (%.0f x %.0f mm, uden udsk\u00e6ring)" % (rb, rh),
           rb * 0.5, rh * 0.72)
    t.note(2 * rb + rb * 0.9, rh * 0.35,
           "Forv\u00e6gsregel (%.0f x %.0f mm, med udsk\u00e6ring)" % (rb, rh),
           rb * 1.5, rh * 0.35)

    return {"hjoernestolpe_samling": _ark(
        t, "HJ\u00d8RNESAMLING: hj\u00f8rnestolpe og v\u00e6gregel",
        "To %.0f x %.0f mm stolper samlet til %.0f x %.0f mm hj\u00f8rne med "
        "fastg\u00f8relse i begge retninger" % (rb, rh, 2 * rb, rh))}


def spaer_fra_gavl(doc):
    """Tvaersnit set fra gavlen: forvaeg, bagvaeg og skraat spaer."""
    s = doc.Spreadsheet
    B = float(s.bredde)
    rb, rh = float(s.regel_b), float(s.regel_h)
    sh = float(s.spaer_h)
    x_snit = float(s.modul) + rb / 2

    emner = _gruppe_objekter(doc, [
        "Trin1_bundrem", "Trin2_vaegregler", "Trin3_topskinner", "Trin5_spaer",
    ])
    stk = _konturer_objekter(emner, (1, 0, 0), x_snit, ("y", "z"))

    z_min = min(p[1] for _, pts in stk for p in pts)
    z_max = max(p[1] for _, pts in stk for p in pts)
    vf = float(s.vaeg_front)
    vb = float(s.vaeg_bag)

    t = Tegning(enhed=B / 28.0)
    for _, pts in stk:
        t.polygon(pts)

    t.maal_vandret(0, B, z_min - B * 0.12, hjaelp_fra=z_min)
    t.maal_lodret(float(s.regel_z), vf, -B * 0.12, hjaelp_fra=0)
    t.maal_lodret(float(s.regel_z), vb, B * 1.12, hjaelp_fra=B)

    t.note(B * 0.30, z_max + B * 0.08,
           "Sp\u00e6r %.0f x %.0f mm \u2013 fald %.2f\u00b0 (%.1f %%) fra forv\u00e6g til bagv\u00e6g"
           % (rb, sh, float(s.spaer_vinkel), float(s.haeldning_pct)),
           B * 0.25, float(s.oplaeg_front) - (B * 0.25) * float(s.fald) / B + sh * 0.5)
    t.note(B * 0.16, vf * 0.55, "Forv\u00e6g (h\u00f8j side)", rh, vf * 0.55)
    t.note(B * 0.72, vb * 0.45, "Bagv\u00e6g (lav side)", B - rh, vb * 0.45)

    return {"spaer_fra_gavl": _ark(
        t, "SP\u00c6R SET FRA GAVLEN  -  bredde %.0f mm" % B,
        "Ensidigt tagfald fra forv\u00e6g (v\u00e6gtop %.0f mm over terr\u00e6n) til "
        "bagv\u00e6g (v\u00e6gtop %.0f mm over terr\u00e6n)  -  fald %.0f mm over %.0f mm"
        % (vf, vb, float(s.fald), B))}


def spaer_fra_side(doc):
    """Facadesnit set fra forvaeggen: bundrem, regler, topskinne og alle spaer."""
    s = doc.Spreadsheet
    L = float(s.laengde)
    rb, rh, sh = float(s.regel_b), float(s.regel_h), float(s.spaer_h)
    modul = float(s.modul)
    y_snit = rh / 2

    emner = _gruppe_objekter(doc, [
        "Trin1_bundrem", "Trin2_vaegregler", "Trin3_topskinner", "Trin5_spaer",
    ])
    stk = _konturer_objekter(emner, (0, 1, 0), y_snit, ("x", "z"))

    spaer_xs = sorted({round(min(p[0] for p in pts), 1)
                       for n, pts in stk if "Spaer" in n})
    z_min = min(p[1] for _, pts in stk for p in pts)
    z_max = max(p[1] for _, pts in stk for p in pts)

    t = Tegning(enhed=L / 42.0)
    for _, pts in stk:
        t.polygon(pts)

    t.maal_vandret(0, L, z_min - L * 0.08, hjaelp_fra=z_min)
    if len(spaer_xs) >= 3:
        t.maal_vandret(spaer_xs[1], spaer_xs[2], z_max + L * 0.07,
                       txt="c/c %.0f" % modul, hjaelp_fra=z_max)

    mid_spaer = spaer_xs[len(spaer_xs) // 2] + rb * 0.5
    t.note(mid_spaer + L * 0.04, z_max + L * 0.09,
           "Sp\u00e6r %.0f x %.0f mm p\u00e5 topskinne (%d stk)"
           % (rb, sh, len(spaer_xs)),
           mid_spaer, z_max - sh * 0.3)

    return {"spaer_fra_side": _ark(
        t, "SP\u00c6R OG V\u00c6G SET FRA SIDEN (forv\u00e6g)  -  %.0f mm" % L,
        "%d sp\u00e6r (c/c %.0f mm) over topskinne, v\u00e6gregler og bundrem"
        % (len(spaer_xs), modul))}


def gulv_ovenfra(doc):
    """Overblik oppefra over det modellerede gulv, vaeginderside og stroeer."""
    s = doc.Spreadsheet
    L, B = float(s.laengde), float(s.bredde)
    rh = float(s.regel_h)
    bh, gt, gb = float(s.bundrem_h), float(s.gulv_t), float(s.gulv_b)
    luft, modul = float(s.gulv_luft), float(s.modul)
    gulv_rest = float(s.gulv_rest)

    ramme = _gruppe_objekter(doc, ["Trin1_bundrem"])
    stroeer = _gruppe_objekter(doc, ["Trin1_stroe"])
    vaegge = _gruppe_objekter(doc, ["Trin2_vaegregler", "Trin4_gavlregler"])
    gulv = _gruppe_objekter(doc, ["Trin6_gulv"])

    ramme_stk = _konturer_objekter(ramme, (0, 0, 1), bh / 2, ("x", "y"))
    stroe_stk = _konturer_objekter(stroeer, (0, 0, 1), bh / 2, ("x", "y"))
    vaeg_stk = _konturer_objekter(vaegge, (0, 0, 1), bh + gt / 2, ("x", "y"))
    gulv_stk = _konturer_objekter(gulv, (0, 0, 1), bh + gt / 2, ("x", "y"))

    stroe_xs = sorted({(min(p[0] for p in pts) + max(p[0] for p in pts)) / 2
                       for _, pts in stroe_stk})
    gx0 = min(p[0] for _, pts in gulv_stk for p in pts)
    gx1 = max(p[0] for _, pts in gulv_stk for p in pts)
    gy0 = min(p[1] for _, pts in gulv_stk for p in pts)
    gy1 = max(p[1] for _, pts in gulv_stk for p in pts)

    t = Tegning(enhed=L / 42.0)
    for _, pts in ramme_stk:
        t.polygon(pts)
    for _, pts in vaeg_stk:
        t.polygon(pts)
    # Indvendig vaeglinje (regel_h = 145 mm fra yderkant) definerer 2 mm-luften.
    t.linje(rh, rh, L - rh, rh, "notelinje")
    t.linje(L - rh, rh, L - rh, B - rh, "notelinje")
    t.linje(L - rh, B - rh, rh, B - rh, "notelinje")
    t.linje(rh, B - rh, rh, rh, "notelinje")
    for _, pts in gulv_stk:
        t.polygon(pts)
    for sx in stroe_xs:
        t.linje(sx, gy0 - B * 0.02, sx, gy1 + B * 0.02, "midte")

    t.maal_vandret(gx0, gx1, -B * 0.14, hjaelp_fra=0)
    t.maal_lodret(gy0, gy1, -L * 0.08, hjaelp_fra=0)
    if len(stroe_xs) >= 2:
        t.maal_vandret(stroe_xs[0], stroe_xs[1], B * 1.11,
                       txt="c/c %.0f" % modul, hjaelp_fra=B)

    mid_stroe = stroe_xs[len(stroe_xs) // 2]
    t.note(mid_stroe + L * 0.04, B * 1.12,
           "Stiplede linjer: str\u00f8er under gulvet (c/c %.0f mm)" % modul,
           mid_stroe, B * 0.90)
    t.note(L * 0.56, -B * 0.25,
           "%.0f mm luft mellem gulv og v\u00e6ginderside" % luft,
           L - rh - luft * 0.5, gy0)

    return {"gulv_ovenfra": _ark(
        t, "GULV OPPEFRA: %.0f x %.0f mm gulvbr\u00e6dder over str\u00f8er"
        % (gt, gb),
        "Gulvflade %.0f x %.0f mm  -  %d hele br\u00e6dder + sidste r\u00e6kke "
        "%.0f mm  -  %.0f mm luft mod v\u00e6ginderside"
        % (gx1 - gx0, gy1 - gy0, int(s.antal_gulv), gulv_rest, luft))}


def gulv_tvaersnit(doc):
    """Lodret tvaersnit ved forvaeggen: gulvbraedder oven paa stroe med vaeginderside."""
    s = doc.Spreadsheet
    rb, bb_, rh = float(s.regel_b), float(s.bundrem_b), float(s.regel_h)
    bh, bt = float(s.bundrem_h), float(s.braet_t)
    gt, gb, luft = float(s.gulv_t), float(s.gulv_b), float(s.gulv_luft)
    x_snit = float(s.modul) + rb + rb / 2
    vis_y = rh + luft + gb * 2.6

    emner = _gruppe_objekter(doc, [
        "Trin1_bundrem", "Trin1_stroe", "Trin1_gulvbraedder", "Trin6_gulv",
    ])
    stk = _konturer_objekter(emner, (1, 0, 0), x_snit, ("y", "z"))
    vaeg_top = bh + gt + 75.0
    # Vaegreglens inderside (y = regel_h) ligger i nabosnittet ved x = modul + rb/2
    # og er den flade, gulvets 2 mm luft maales ind mod.
    vaeg_stk = _konturer_objekter(
        _gruppe_objekter(doc, ["Trin2_vaegregler"]),
        (1, 0, 0), float(s.modul) + rb / 2, ("y", "z"),
    )

    t = Tegning(enhed=vis_y / 28.0)
    for _, pts in stk:
        klippet = _klip_boks(pts, 0, vis_y, -bt, bh + gt)
        if klippet:
            t.polygon(klippet)
    for _, pts in vaeg_stk:
        klippet = _klip_boks(pts, 0, rh, bh, vaeg_top)
        if klippet:
            t.polygon(klippet)
    t.linje(rh, bh, rh, vaeg_top + t.e * 1.4, "hjaelp")
    t.linje(rh + luft, bh + gt, rh + luft, vaeg_top + t.e * 1.4, "hjaelp")

    gy0 = rh + luft
    t.maal_vandret(gy0, gy0 + gb, bh + gt + t.e * 2.2, hjaelp_fra=bh + gt)
    t.maal_lodret(0, bh, -t.e * 2.4, hjaelp_fra=0)
    t.maal_lodret(bh, bh + gt, -t.e * 2.4, hjaelp_fra=0)

    t.note(gy0 + gb * 1.35, bh + gt + t.e * 2.3,
           "Gulvbr\u00e6t %.0f x %.0f mm (massivt)" % (gt, gb),
           gy0 + gb * 1.25, bh + gt * 0.6)
    t.note(bb_ * 2.1, -bt - t.e * 2.4,
           "Str\u00f8 %.0f x %.0f mm med %.0f mm undersidebr\u00e6t"
           % (rb, bh, bt),
           bb_ * 1.8, bh * 0.45)
    t.note(rh + luft + t.e * 2.2, vaeg_top + t.e * 1.1,
           "%.0f mm luft mellem v\u00e6ginderside og gulvbr\u00e6t" % luft,
           rh + luft * 0.5, vaeg_top + t.e * 0.6)

    return {"gulv_tvaersnit": _ark(
        t, "GULV TV\u00c6RSNIT: gulvbr\u00e6dder p\u00e5 str\u00f8",
        "%.0f x %.0f mm gulvbr\u00e6dder direkte p\u00e5 %.0f x %.0f mm str\u00f8  -  "
        "%.0f mm luft mod v\u00e6ginderside (%.0f mm v\u00e6gregel)"
        % (gt, gb, rb, bh, luft, rh))}
