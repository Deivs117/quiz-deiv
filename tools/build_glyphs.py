"""Convierte los glifos SVG de la identidad visual en glyphs.js para la web del quiz.

Uso: python3 tools/build_glyphs.py
Lee de ../Identidad_Visual y escribe glyphs.js junto a index.html.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IV = ROOT.parent / "Identidad_Visual"
UNI = IV / "02_tipografia/sistema_unificado/glifos"
NUE = IV / "02_tipografia/boceto_digitalizado/nuevas"
MONO = IV / "01_identidad/monograma_D/final/D_silueta.svg"

# letra -> archivo
SRC = {
    "a": UNI / "a.svg", "b": UNI / "b.svg", "d": UNI / "d.svg", "D": UNI / "D.svg",
    "E": UNI / "E.svg", "v": UNI / "v.svg", "Z": UNI / "Z.svg",
    "e": NUE / "e.svg",  # la e dibujada por Deiv
    "!": NUE / "exclamacion.svg", "?": NUE / "interrogacion.svg", "/": NUE / "barra.svg",
    "0": NUE / "num_0.svg", "1": NUE / "num_1.svg", "2": NUE / "num_2.svg",
}
for ch in "cfghjkLmnopqrstuwxy":
    SRC[ch] = NUE / f"{ch}.svg"

XH = {"a", "c", "e", "m", "n", "o", "r", "s", "u", "v", "w", "x"}  # altura de x -> 450
DESC = {"g", "j", "p", "q", "y"}  # cuelgan por debajo de la línea base


def parse(path):
    t = path.read_text()
    vb = [float(x) for x in re.search(r'viewBox="([^"]+)"', t).group(1).split()]
    tr = re.search(r'<g transform="([^"]+)"', t).group(1)
    ds = re.findall(r'<path[^>]*\sd="([^"]+)"', t, re.S)
    inner = "".join(f'<path d="{" ".join(d.split())}"/>' for d in ds)
    return vb[2], vb[3], f'<g transform="{tr}">{inner}</g>'


out = {}
for ch, p in SRC.items():
    w, h, svg = parse(p)
    kind = "x" if ch in XH else "d" if ch in DESC else "b"
    out[ch] = {"w": w, "h": h, "k": kind, "s": svg}

# i = cuerpo + punto
wc, hc, sc = parse(UNI / "i_cuerpo.svg")
wp, hp, sp = parse(UNI / "i_punto.svg")
gap = 70
out["i"] = {"w": wc, "h": hc + hp + gap, "k": "b",
            "s": f'<g transform="translate({(wc - wp) / 2:.1f},0)">{sp}</g>'
                 f'<g transform="translate(0,{hp + gap})">{sc}</g>'}

mono = MONO.read_text()
d_path = re.search(r'\sd="([^"]+)"', mono).group(1)

js = ("// Generado por tools/build_glyphs.py a partir de Identidad_Visual. No editar a mano.\n"
      "window.GLYPHS=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "window.MONO_D={w:690,h:750,d:" + json.dumps(" ".join(d_path.split())) + "};\n")
(ROOT / "glyphs.js").write_text(js)
print(f"{len(out)} glifos, {len(js) // 1024} KB")
