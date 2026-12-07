#!/usr/bin/env python3
"""Verification pass 2: StackExchange API, GitHub issues, full PDF text extraction."""
import concurrent.futures as cf
import json
import re
import subprocess
import urllib.request

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"

SE = [
    ("BIO 82562 17 PCR attempts", "biology", 82562, "17 times"),
    ("BIO 866 annealing vs Tm", "biology", 866, "57"),
    ("BIO 114209 qPCR efficiency", "biology", 114209, "5 months"),
    ("BIO 23818 multiplex guesswork", "biology", 23818, "without doing any empirical"),
    ("BIO 24019 cmdline cloning tools", "biology", 24019, "SnapGene"),
    ("ACAD 126826 no admin rights", "academia", 126826, "administrator rights"),
    ("ENG 45508 HW 1002 m", "engineering", 45508, "1002"),
    ("ENG 44765 reservoir drawdown", "engineering", 44765, "barked up the wrong tree"),
    ("ENG 23953 colebrook unsteady", "engineering", 23953, "Colebrook"),
    ("ENG 28139 NPSH infeasible", "engineering", 28139, "cannot exceed that which is required"),
    ("ENG 61908 continuous beam xl", "engineering", 61908, "irregular shaped bending moment"),
    ("DIY 231378 leach field code", "diy", 231378, "which code"),
    ("PHY 457280 average first", "physics", 457280, "average of distance and time"),
    ("ELE 681391 webench 257%", "electronics", 681391, "257"),
    ("ELE 744339 smith location", "electronics", 744339, "physical location"),
]

GH = [
    ("primer3 #12 batch ntthal", "primer3-org/primer3", 12, "100K"),
    ("primer3 #18 windows build", "primer3-org/primer3", 18, "windows"),
    ("primer3 #94 gcc-15", "primer3-org/primer3", 94, "gcc-15"),
    ("OpenRocket #2892 GHV", "openrocket/openrocket", 2892, "ground hit velocity"),
    ("OpenRocket #2489 weathercock", "openrocket/openrocket", 2489, "weathercock"),
    ("OpenRocket #3183 seed apogee", "openrocket/openrocket", 3183, "turbulence seed"),
    ("RocketPy #1241 datum", "RocketPy-Team/RocketPy", 1241, "zero points"),
]

PDF = [
    ("UK gov IWI moisture summary", "https://assets.publishing.service.gov.uk/media/5d25e1f340f0b612353cfcbf/R1_M10_Research_Summary.pdf", "risky"),
    ("FEAServices condensation", "https://www.feaservices.co.uk/app/download/27339754/Example+THERMAL+PERFORMANCE+CALCULATION+condensation.pdf", "ISO 13788"),
    ("Barrowman NARAM-8", "https://www.nakka-rocketry.net/articles/Barrowman.NARAM-8.pdf", "caliber"),
    ("EPA OSDM 2002", "https://www.epa.gov/sites/default/files/2015-06/documents/2004_07_07_septics_septic_2002_osdm_all.pdf", "On-Site Design"),
    ("SantaLucia PMC19045", "https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/", "nearest neighbor"),
    ("OpenRocket techdoc", "https://openrocket.sourceforge.net/techdoc.pdf", "Runge-Kutta"),
    ("TI snoa224b", "https://www.ti.com/lit/an/snoa224b/snoa224b.pdf", "Sallen"),
]

HTML = [
    ("OR official site (install path)", "https://openrocket.info/", "Download"),
    ("RocketPy install reqs", "https://rocketpy.org/", "pip install"),
    ("mosart fRsi note", "https://mosartgroup.com/tools/condensation-dew-point", "WUFI"),
]


def se(label, site, qid, needle):
    url = f"https://api.stackexchange.com/2.3/questions/{qid}?site={site}&filter=withbody"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=40) as r:
            d = json.load(r)["items"][0]
        body = re.sub(r"<[^>]+>", " ", d["body"]).lower()
        import datetime
        when = datetime.datetime.utcfromtimestamp(d["creation_date"]).strftime("%Y-%m-%d")
        return f"{'OK ' if needle in body else '!! '}{label:34s} 200 | {when} | score={d['score']} answers={d['answer_count']} views={d['view_count']} | needle={'FOUND' if needle in body else 'MISS'}"
    except Exception as e:
        return f"!! {label:34s} ERR {type(e).__name__} {str(e)[:60]}"


def gh(label, repo, num, needle):
    url = f"https://api.github.com/repos/{repo}/issues/{num}"
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=40) as r:
            d = json.load(r)
        txt = (d.get("title", "") + " " + (d.get("body") or "")).lower()
        st = "FOUND" if needle.lower() in txt else "MISS"
        return f"{'OK ' if st=='FOUND' else '!! '}{label:34s} 200 | {d['created_at'][:10]} | state={d['state']} comments={d['comments']} | needle={st}"
    except Exception as e:
        return f"!! {label:34s} ERR {type(e).__name__} {str(e)[:60]}"


def pdf(label, url, needle):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=90) as r:
            raw = r.read()
        if url.lower().endswith(".pdf") or raw[:4] == b"%PDF":
            p = subprocess.run(["pdftotext", "-", "-"], input=raw, capture_output=True)
            txt = p.stdout.decode("utf8", "ignore") if p.returncode == 0 else raw.decode("latin1", "ignore")
        else:
            txt = re.sub(r"<[^>]+>", " ", raw.decode("utf8", "ignore"))
        txt = re.sub(r"\s+", " ", txt).lower()
        st = "FOUND" if needle.lower() in txt else "MISS"
        return f"{'OK ' if st=='FOUND' else '!! '}{label:34s} {len(raw)/1e6:.1f}MB | text={len(txt)}ch | needle={st}"
    except Exception as e:
        return f"!! {label:34s} ERR {type(e).__name__} {str(e)[:60]}"


def html(label, url, needle):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read(900_000)
        txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", raw.decode("utf8", "ignore"))).lower()
        st = "FOUND" if needle.lower() in txt else "MISS"
        return f"{'OK ' if st=='FOUND' else '!! '}{label:34s} {r.status} | {len(raw)/1e3:.0f}kB | needle={st}"
    except Exception as e:
        return f"!! {label:34s} ERR {type(e).__name__} {str(e)[:60]}"


jobs = [lambda a=a: se(*a) for a in SE] + [lambda a=a: gh(*a) for a in GH] + \
       [lambda a=a: pdf(*a) for a in PDF] + [lambda a=a: html(*a) for a in HTML]
with cf.ThreadPoolExecutor(max_workers=8) as ex:
    for line in ex.map(lambda f: f(), jobs):
        print(line)
