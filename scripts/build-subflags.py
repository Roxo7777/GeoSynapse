#!/usr/bin/env python3
"""Build data/subflags.js for state/province flag quizzes.

Sources and attribution/licensing notes are recorded in data/SUBFLAGS_CREDITS.md:
- U.S. states, Australian states, Canadian provinces and most Mexican states:
  https://github.com/hayleox/flags
- Brazilian states and remaining Mexican states: Wikimedia Commons.
- Russian federal subjects: https://github.com/russian-flags/regions
  (each flag keeps its original license).

Run with: python3 scripts/build-subflags.py
"""
import hashlib
import json
import os
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GEO = ROOT / "data/geo.js"
OUT = ROOT / "data/subflags.js"
CACHE = Path(os.environ.get("TMPDIR", "/tmp")) / "subflags-cache"
UA = {"User-Agent": "GeoSynapse/1.0 (educational flag quiz)"}

COMMONS = {
    "BR-RS": "Bandeira_do_Rio_Grande_do_Sul.svg",
    "BR-RR": "Bandeira_de_Roraima.svg",
    "BR-PA": "Bandeira_do_Pará.svg",
    "BR-AC": "Bandeira_do_Acre.svg",
    "BR-AP": "Bandeira_do_Amapá.svg",
    "BR-MS": "Bandeira_de_Mato_Grosso_do_Sul.svg",
    "BR-PR": "Bandeira_do_Paraná.svg",
    "BR-SC": "Bandeira_de_Santa_Catarina.svg",
    "BR-AM": "Bandeira_do_Amazonas.svg",
    "BR-RO": "Bandeira_de_Rondônia.svg",
    "BR-MT": "Bandeira_de_Mato_Grosso.svg",
    "BR-MA": "Bandeira_do_Maranhão.svg",
    "BR-PI": "Bandeira_do_Piauí.svg",
    "BR-CE": "Bandeira_do_Ceará.svg",
    "BR-RN": "Bandeira_do_Rio_Grande_do_Norte.svg",
    "BR-PB": "Bandeira_da_Paraíba.svg",
    "BR-PE": "Bandeira_de_Pernambuco.svg",
    "BR-AL": "Bandeira_de_Alagoas.svg",
    "BR-SE": "Bandeira_de_Sergipe.svg",
    "BR-BA": "Bandeira_da_Bahia.svg",
    "BR-ES": "Bandeira_do_Espírito_Santo.svg",
    "BR-RJ": "Bandeira_do_estado_do_Rio_de_Janeiro.svg",
    "BR-SP": "Bandeira_do_estado_de_São_Paulo.svg",
    "BR-GO": "Flag_of_Goiás.svg",
    "BR-DF": "Bandeira_do_Distrito_Federal_(Brasil).svg",
    "BR-MG": "Bandeira_de_Minas_Gerais.svg",
    "BR-TO": "Bandeira_do_Tocantins.svg",
    "MX-BCN": "Flag_of_Baja_California.svg",
    "MX-CAM": "Flag_of_Campeche.svg",
    "MX-HID": "Flag_of_Hidalgo.svg",
    "MX-MIC": "Flag_of_Michoacan.svg",
    "MX-NLE": "Flag_of_Nuevo_Leon.svg",
    "MX-QUE": "Flag_of_Queretaro.svg",
    "MX-SLP": "Flag_of_San_Luis_Potosi.svg",
    "MX-TLA": "Flag_of_Tlaxcala.svg",
    "MX-VER": "Flag_of_Veracruz.svg",
    "MX-YUC": "Flag_of_Yucatan.svg",
}

HAYLEOX = {
    "US": "us",
    "AU": "au",
    "CA": "ca",
    "MX": "mx",
}
HAYLEOX_CODE = {"MX-DIF": "dfe"}


def fetch(url):
    CACHE.mkdir(parents=True, exist_ok=True)
    key = CACHE / (hashlib.sha256(url.encode("utf-8")).hexdigest() + ".svg")
    if key.exists() and key.stat().st_size > 100:
        return key.read_text("utf-8")
    for attempt in range(6):
        try:
            raw = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
            text = raw.decode("utf-8", "replace")
            if "<svg" not in text:
                raise ValueError("not SVG: " + url)
            key.write_text(text, "utf-8")
            return text
        except Exception as e:
            if attempt == 5:
                raise
            time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(url)


def source_for(code):
    if code in COMMONS:
        return "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + urllib.parse.quote(
            COMMONS[code].replace(" ", "_")
        )
    a3, sub = code.split("-", 1)
    if a3 == "RU":
        return "https://raw.githubusercontent.com/russian-flags/regions/main/assets/" + sub.lower() + "/index.svg"
    if a3 in HAYLEOX:
        suffix = HAYLEOX_CODE.get(code, sub.lower())
        return "https://raw.githubusercontent.com/hayleox/flags/master/svg/" + HAYLEOX[a3] + "/" + suffix + ".svg"
    return None


def normalize(s, code):
    s = s[s.find("<svg") :]
    s = s[: s.rfind("</svg>") + 6]
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    s = re.sub(r"<!DOCTYPE[^>]*>", "", s, flags=re.I)
    s = re.sub(r"<metadata\b[^>]*/>", "", s, flags=re.I)
    s = re.sub(r"<metadata\b.*?</metadata>|<sodipodi:namedview\b[^>]*/>", "", s, flags=re.S | re.I)
    s = re.sub(r"<script\b.*?</script>|<foreignObject\b.*?</foreignObject>", "", s, flags=re.S | re.I)
    s = re.sub(r"\son[a-z]+\s*=\s*(?:\"[^\"]*\"|'[^']*')", "", s, flags=re.I)
    tag = s[: s.find(">") + 1]
    if "viewBox=" not in tag:
        w = re.search(r'\bwidth="([\d.]+)', tag)
        h = re.search(r'\bheight="([\d.]+)', tag)
        if w and h:
            tag = tag.replace("<svg", '<svg viewBox="0 0 %s %s"' % (w.group(1), h.group(1)), 1)
    tag = re.sub(r'\s(?:width|height)="[^"]*"', "", tag)
    s = tag + s[s.find(">") + 1 :]
    pre = "f" + code.lower().replace("-", "")
    ids = set(re.findall(r'\bid="([^"]+)"', s))
    for i in ids:
        if i.startswith(pre + "-"):
            continue
        new = pre + "-" + i
        s = s.replace('id="' + i + '"', 'id="' + new + '"')
        s = s.replace("url(#" + i + ")", "url(#" + new + ")")
        s = s.replace('href="#' + i + '"', 'href="#' + new + '"')
    return re.sub(r"\s+", " ", s).strip()


def main():
    text = GEO.read_text("utf-8")
    geo = json.loads(text[text.index("=") + 1 : text.rfind(";")])
    out = {}
    countries = ["USA", "AUS", "CAN", "MEX", "BRA", "RUS", "IND", "CHN", "DEU", "ARG", "BOL", "COL", "IDN", "JPN", "GBR"]
    countries = [a3 for a3 in countries if a3 in geo.get("sub", {})]
    for a3 in countries:
        for m in geo["sub"][a3]["meta"]:
            code = m["id"]
            url = source_for(code)
            if not url:
                continue
            try:
                out[code] = normalize(fetch(url), code)
            except Exception as e:
                print("FAILED", code, e)
    OUT.write_text("window.GEO.subflags=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf-8")
    print("wrote", len(out), "state flags,", round(OUT.stat().st_size / 1024), "KB")


if __name__ == "__main__":
    main()
