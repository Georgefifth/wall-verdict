#!/usr/bin/env python3
"""Independent spot-check of every public URL the Stage 1 dossier will cite."""
import concurrent.futures as cf
import json
import re
import urllib.parse
import urllib.request

UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")

# (label, url, needle to find in fetched text, kind)
CASES = [
    ("GBA mold in cavity wall", "https://www.greenbuildingadvisor.com/question/mold-inside-cavity-wall", "mold on the plastic", "html"),
    ("GBA brick house insulation", "https://www.greenbuildingadvisor.com/question/brick-house-insulation", "closed cell foam is the recommended", "html"),
    ("GBA condensation calculator", "https://www.greenbuildingadvisor.com/question/condensation-calculator-by-ci-construction-instruction", "set 30% and 70", "html"),
    ("BuildHub psi values", "https://forum.buildhub.org.uk/topic/39826-thermal-bridge-calculations/", "inexpensive service calculate", "html"),
    ("GBF junctions interrogation", "https://www.greenbuildingforum.co.uk/newforum/comments.php?DiscussionID=15263", "further interrogation of my junctions", "html"),
    ("HeatingHelp Manual J", "https://forum.heatinghelp.com/discussion/202627/manual-j-heat-loss-calculation", "make the manual J come out", "html"),
    ("GBA Manual J comical", "https://www.greenbuildingadvisor.com/question/help-me-bust-this-comical-manual-j-calculation", "work backwards through the calculations", "html"),
    ("WUFI products pricing", "https://wufi.de/en/products/", "licence", "html"),
    ("Better Building hygrothermal", "https://betterbuilding.io/hygrothermal-moisture-modelling-better-building", "Login", "html"),
    ("Mosart condensation tool", "https://mosartgroup.com/tools/condensation-dew-point", "Glaser", "html"),
    ("SINFONIA condensation tool", "http://www.sinfonia-smartcities.eu/en/knowledge-center/condensation-tool", "hard to gather", "html"),
    ("LBNL THERM", "https://windows.lbl.gov/software/therm", "THERM", "html"),
    ("UK gov moisture summary", "https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf", "risky", "pdf"),
    ("FEAServices condensation report", "https://www.feaservices.co.uk/app/download/27339754/Example+THERMAL+PERFORMANCE+CALCULATION+condensation.pdf", "ISO 13788", "pdf"),

    ("SE 82562 17 PCR attempts", "https://biology.stackexchange.com/questions/82562", "17", "api"),
    ("SE 866 annealing temp", "https://biology.stackexchange.com/questions/866", "57", "api"),
    ("SE 114209 qPCR efficiency", "https://biology.stackexchange.com/questions/114209", "efficien", "api"),
    ("SE 23818 multiplex", "https://biology.stackexchange.com/questions/23818", "multiplex", "api"),
    ("SE 24019 cmdline cloning", "https://biology.stackexchange.com/questions/24019", "SnapGene", "api"),
    ("Academia SE no admin rights", "https://academia.stackexchange.com/questions/126826", "administrator rights", "api"),
    ("primer3 issue 12 batch ntthal", "https://github.com/primer3-org/primer3/issues/12", "100K", "gh"),
    ("primer3 issue 18 windows build", "https://github.com/primer3-org/primer3/issues/18", "Primer3", "gh"),
    ("SantaLucia 1998 PNAS", "https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/", "nearest neighbor", "html"),
    ("SnapGene pricing", "https://www.snapgene.com/pricing", "Student", "html"),
    ("UNAFold form", "https://www.unafold.org/DNA_form.php", "Sequence", "html"),
    ("Primer3 home", "https://primer3.org/", "primer3", "html"),
    ("Promega Biomath", "https://www.promega.com/resources/tools/biomath/", "Tm", "html"),
    ("IDT OligoAnalyzer", "https://eu.idtdna.com/calc/analyzer", "", "html"),

    ("EEVblog Sallen-Key nuts", "https://www.eevblog.com/forum/projects/sallen-key-hp-filter-driving-me-nuts/", "It's not 80dB", "html"),
    ("EEVblog filter spreadsheets", "https://www.eevblog.com/forum/projects/free-analog-filter-design-tool-spreadsheets-for-sallen-key-and-mfb-filters/", "Excel spreadsheets", "html"),
    ("TI AN-779 Sallen-Key", "https://www.ti.com/lit/an/snoa224b/snoa224b.pdf", "Sallen", "pdf"),
    ("TI AN-1197", "https://www.ti.com/lit/pdf/snva038", "ripple", "pdf"),
    ("TI buck app note", "https://www.ti.com/lit/pdf/slva477", "ripple", "pdf"),
    ("Qucs", "https://qucs.github.io/", "Qucs", "html"),
    ("LTspice", "https://ltspice.analog.com/", "LTspice", "html"),
    ("Webench power designer", "https://webench.ti.com/power-designer/", "power", "html"),

    ("EngSE 45508 Hazen-Williams", "https://engineering.stackexchange.com/questions/45508", "1002", "api"),
    ("EngSE 44765 reservoir", "https://engineering.stackexchange.com/questions/44765", "Hazen", "api"),
    ("EngSE 23953 colebrook", "https://engineering.stackexchange.com/questions/23953", "Colebrook", "api"),
    ("EngSE 28139 NPSH", "https://engineering.stackexchange.com/questions/28139", "Net Positive Suction", "api"),
    ("EngSE 61908 continuous beam", "https://engineering.stackexchange.com/questions/61908", "spreadsheet", "api"),
    ("DIY SE 231378 leach field", "https://diy.stackexchange.com/questions/231378", "code", "api"),
    ("FHWA HY-8", "https://www.fhwa.dot.gov/engineering/hydraulics/software/hy8/", "administrator", "html"),
    ("Engineering Toolbox Colebrook", "https://www.engineeringtoolbox.com/colebrook-equation-d_1031.html", "Colebrook", "html"),
    ("SkyCiv beam calc", "https://skyciv.com/free-beam-calculator/", "beam", "html"),
    ("EPA OSDM", "https://www.epa.gov/sites/default/files/2015-06/documents/2004_07_07_septics_septic_2002_osdm_all.pdf", "on-site", "pdf"),
    ("NPSH PDF pdhonline", "https://pdhonline.com/courses/m124/npsh.pdf", "NPSH", "pdf"),

    ("OpenRocket 2892 GHV", "https://github.com/openrocket/openrocket/issues/2892", "ground hit velocity", "gh"),
    ("OpenRocket 2489 weathercock", "https://github.com/openrocket/openrocket/issues/2489", "weathercock", "gh"),
    ("OpenRocket 3183 seed", "https://github.com/openrocket/openrocket/issues/3183", "apogee", "gh"),
    ("RocketPy 1241 datum", "https://github.com/RocketPy-Team/RocketPy/issues/1241", "zero points", "gh"),
    ("OpenRocket techdoc", "https://openrocket.sourceforge.net/techdoc.pdf", "Runge-Kutta", "pdf"),
    ("NAR safety code", "https://www.nar.org/ModelRocketSafetyCode", "stability", "html"),
    ("Barrowman NARAM-8", "https://www.nakka-rocketry.net/articles/Barrowman.NARAM-8.pdf", "caliber", "pdf"),

    ("PhysSE 457280 average first", "https://physics.stackexchange.com/questions/457280", "average", "api"),
    ("NIST TN 1297", "https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1297.pdf", "uncertainty", "pdf"),
    ("ElecSE 681391 buck ripple", "https://electronics.stackexchange.com/questions/681391", "Webench", "api"),
    ("NEC conductor properties", "https://up.codes/s/conductor-properties", "Table 8", "html"),
]


def norm(url):
    m = re.match(r"https?://([^/]+)/questions/(\d+)", url)
    return (m.group(1), m.group(2)) if m else None


def fetch(url, kind, needle):
    try:
        if kind == "api":
            host, qid = norm(url)
            api = (f"https://api.{host}/questions/{qid}?filter=withbody&site="
                   + {"biology": "biology", "academia": "academia", "diy": "diy",
                      "engineering": "engineering", "physics": "physics",
                      "electronics": "electronics"}.get(host.split(".")[0], "stackexchange"))
            req = urllib.request.Request(api, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=45) as r:
                body = json.load(r)["items"][0]["body"]
                title = json.load(urllib.request.urlopen(urllib.request.Request(api, headers={"User-Agent": UA}), timeout=45))["items"][0]["title"]
                return r.status, f"API 200 | title={title[:70]} | {('NEEDLE-OK' if needle.lower() in body.lower() else 'NEEDLE-MISS')}"
        if kind == "gh":
            m = re.match(r"https://github\.com([^/]+)/([^/]+)/issues/(\d+)", url)
            api = f"https://api.github.com/repos{m.group(1)}/{m.group(2)}/issues/{m.group(3)}"
            req = urllib.request.Request(api, headers={"User-Agent": UA, "Accept": "application/vnd.github+json"})
            with urllib.request.urlopen(req, timeout=45) as r:
                d = json.load(r)
                txt = (d.get("title", "") + " " + (d.get("body") or "")).lower()
                return r.status, f"GH 200 | {d['created_at'][:10]} | comments={d['comments']} | {('NEEDLE-OK' if needle.lower() in txt else 'NEEDLE-MISS')}"
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
        with urllib.request.urlopen(req, timeout=45) as r:
            raw = r.read(1_500_000)
            if kind == "pdf":
                import subprocess
                p = subprocess.run(["pdftotext", "-", "-"], input=raw, capture_output=True)
                txt = (p.stdout.decode("utf8", "ignore") if p.returncode == 0
                       else raw.decode("latin1", "ignore"))
            else:
                txt = re.sub(r"<[^>]+>", " ", raw.decode("utf8", "ignore"))
            txt = re.sub(r"\s+", " ", txt)
            ok = (not needle) or needle.lower() in txt.lower()
            return r.status, f"{r.status} | {'NEEDLE-OK' if ok else 'NEEDLE-MISS'}"
    except Exception as e:
        return 0, f"ERROR {type(e).__name__}: {str(e)[:70]}"


def main():
    with cf.ThreadPoolExecutor(max_workers=10) as ex:
        futs = {ex.submit(fetch, u, k, n): (lab, u) for lab, u, n, k in CASES}
        for f in cf.as_completed(futs):
            lab, u = futs[f]
            code, msg = f.result()
            flag = "OK " if ("NEEDLE-OK" in msg or (code == 200 and "NEEDLE" not in msg)) else "!! "
            print(f"{flag}{lab:38s} {code:3d}  {msg[:110]}  {u}")


main()
