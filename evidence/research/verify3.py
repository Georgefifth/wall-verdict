#!/usr/bin/env python3
"""Pass 3: extract the exact sentences we intend to quote (entities decoded)."""
import html as H
import json
import re
import urllib.request

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"

def get(url, binary=False):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()

def text_of(url, strip=True):
    raw = get(url)
    t = raw.decode("utf8", "ignore")
    if strip:
        t = re.sub(r"(?is)<(script|style).*?</\1>", " ", t)
        t = H.unescape(re.sub(r"<[^>]+>", " ", t))
    return re.sub(r"\s+", " ", t)

def sentences(t, needle, n=1, ctx=190):
    out = []
    for m in re.finditer(re.escape(needle), t, re.I):
        a = max(0, m.start() - ctx)
        out.append("…" + t[a:m.end() + ctx].strip() + "…")
        if len(out) >= n:
            break
    return out or [f"[needle {needle!r} NOT FOUND]"]

def se_body(site, qid):
    url = f"https://api.stackexchange.com/2.3/questions/{qid}?site={site}&filter=withbody"
    d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=40))["items"][0]
    body = H.unescape(re.sub(r"<[^>]+>", " ", d["body"]))
    return d["title"], re.sub(r"\s+", " ", body)

TARGETS_HTML = [
    ("GBA mold", "https://www.greenbuildingadvisor.com/question/mold-inside-cavity-wall", "mold on the plastic"),
    ("GBA CI calc", "https://www.greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction", "interior RH and Temp is set"),
    ("BuildHub psi", "https://forum.buildhub.org.uk/topic/39826-thermal-bridge-calculations/", "inexpensive service"),
    ("HeatingHelp", "https://forum.heatinghelp.com/discussion/202627/manual-j-heat-loss-calculation", "come out to the BTU"),
    ("EEVblog SK", "https://www.eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/", "80dB"),
    ("EEVblog xl", "https://www.eevblog.com/forum/projects/free-analog-filter-design-tool-spreadsheets-for-sallen-key-and-mfb-filters/", "Excel spreadsheets"),
    ("WUFI pricing", "https://wufi.de/en/products/", "license fee"),
    ("Mosart glaser", "https://mosartgroup.com/tools/condensation-dew-point", "run it in WUFI"),
    ("FHWA HY-8", "https://www.fhwa.dot.gov/engineering/hydraulics/software/hy8/", "administrator permissions"),
    ("openrocket.info", "https://openrocket.info/", "JAR"),
    ("SINFONIA", "http://www.sinfonia-smartcities.eu/en/knowledge-center/condensation-tool", "hard to gather"),
]

for lab, url, needle in TARGETS_HTML:
    try:
        print(f"\n### {lab} :: {needle}\n" + "\n".join(sentences(text_of(url), needle, 1)))
    except Exception as e:
        print(f"\n### {lab}  ERROR {type(e).__name__} {e}")

for lab, site, qid, needle in [
    ("BIO 866", "biology", 866, "still below"),
    ("BIO 82562", "biology", 82562, "17 times"),
    ("ENG 45508", "engineering", 45508, "1002"),
    ("ENG 45508-answer", "engineering", 45508, "1002"),
    ("ACAD 126826", "academia", 126826, "administrator rights"),
    ("PHY 457280", "physics", 457280, "average of distance"),
    ("ELE 681391", "electronics", 681391, "257"),
    ("ENG 28139", "engineering", 28139, "cannot exceed"),
]:
    try:
        title, body = se_body(site, qid)
        print(f"\n### {lab} :: TITLE: {title}\n" + "\n".join(sentences(body, needle, 1)))
    except Exception as e:
        print(f"\n### {lab} ERROR {type(e).__name__} {e}")

for lab, repo, num, needle in [
    ("primer3#12", "primer3-org/primer3", 12, "100K"),
    ("OpenRocket#3183", "openrocket/openrocket", 3183, "turbulence seed"),
    ("RocketPy#1241", "RocketPy-Team/RocketPy", 1241, "zero points"),
    ("OpenRocket#2892", "openrocket/openrocket", 2892, "ground hit velocity"),
]:
    try:
        d = json.load(urllib.request.urlopen(urllib.request.Request(
            f"https://api.github.com/repos/{repo}/issues/{num}",
            headers={"User-Agent": UA}), timeout=40))
        txt = re.sub(r"\s+", " ", d["title"] + " | " + (d["body"] or ""))
        print(f"\n### {lab}\n" + "\n".join(sentences(txt, needle, 1)))
    except Exception as e:
        print(f"\n### {lab} ERROR {type(e).__name__} {e}")

import subprocess
for lab, url, needle in [
    ("EPA OSDM", "https://www.epa.gov/sites/default/files/2015-06/documents/2004_07_07_septics_septic_2002_osdm_all.pdf", "Design"),
    ("UK gov IWI", "https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf", "risky"),
    ("UK gov IWI 1D", "https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf", "one-dimension"),
]:
    try:
        t = re.sub(r"\s+", " ", subprocess.run(["pdftotext", "-", "-"], input=get(url),
                  capture_output=True).stdout.decode("utf8", "ignore"))
        print(f"\n### PDF {lab} first 200: {t[:200]}")
        print("\n".join(sentences(t, needle, 2, 170)))
    except Exception as e:
        print(f"\n### PDF {lab} ERROR {type(e).__name__} {e}")
