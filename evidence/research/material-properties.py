#!/usr/bin/env python3
"""
Wall Verdict - Stage 1 kill-criterion verification for the lambda + mu material table.

Re-runnable. For every URL cited in evidence/research/material-properties.md this script
obtains the bytes and checks that the quoted fragment really is in them, so no table row
can rest on a source that was not read.

Two kinds of check:
  text   - pdftotext the bytes and look for the needle (works when the table is real text)
  digest - the table is a raster image inside the PDF, so text grep is impossible. Pin the
           sha256 of the bytes and record how to render the page so a reviewer can read the
           table by eye (that is exactly how these rows were sourced).

Usage:
    python3 evidence/research/material-properties.py            # use bytes already read, else fetch
    python3 evidence/research/material-properties.py --offline  # cache only, no network
    WV_CACHE=/tmp/fresh python3 evidence/research/material-properties.py   # force a live re-fetch

Exit 0 only if every check passed.
"""

import hashlib
import os
import shutil
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
# deliberately outside the repo: the fetched PDFs are evidence bytes, not source
CACHE = os.environ.get("WV_CACHE", "/tmp/wv")
SEED = "/tmp/wv"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120 Safari/537.36")

# tag, seed filename, url, needle (text check, may be None), sha256 prefix (digest check),
# render hint for raster tables
CHECKS = [
    # Physibel knowledge base - mu values, restated from EN 12524. Tables are raster.
    ("physibel_A13_mu", "physibel.pdf",
     "https://www.physibel.be/uploads/knowledge_bases/document/124/"
     "A13-Vapour_resistance_factor.pdf?t=1694080428",
     None, "57465d00", "pdftoppm -r 200 -png  pages 1-5 (Tables 1, 2, 3)"),

    # Physibel knowledge base - lambda values from EN ISO 10456 / Colour database. Real text.
    ("physibel_A12_lambda", "pb_A12.pdf",
     "https://www.physibel.be/uploads/knowledge_bases/document/72/"
     "A12-%20MATERIAL%20PROPERTIES%20-%20BOUNDARY%20CONDITIONS_052025.pdf?t=1747819426",
     "Gypsum plasterboard", "e77b5520", None),

    # Physibel knowledge base - EN ISO 13788 Annex C worked examples, GLASTA.
    # Layer d/lambda/mu/sd and the monthly Psat table are in raster Figures 3, 7, 8.
    ("physibel_A10_glasta", "pb_A10.pdf",
     "https://www.physibel.be/uploads/knowledge_bases/document/71/"
     "A10_Validation_GLASTA_13788.pdf?t=1764682551",
     "Annex C of the standard EN ISO 13788", "e551008b",
     "pdftoppm -r 170 -png -f 2 -l 2  and  -f 4 -l 5  (Figures 3, 7, 8, 9)"),

    # Physibel knowledge base - same Annex C examples via TRISCO, text tables of monthly
    # condensation rate + accumulation compared against "table C.3 EN 13788".
    ("physibel_A11_trisco", "pb_A11.pdf",
     "https://www.physibel.be/uploads/knowledge_bases/document/123/"
     "A11_Validation_TRISCO_13788.pdf?t=1736774112",
     "table C.3 EN 13788", "9b3ded88", None),

    # BBA Agrement certificates - lambdaD and mu in the same public document
    ("bba_rockwool_fullfill_94_3079", "bba_rw_fullfill.pdf",
     "https://www.rockwool.com/siteassets/rw-uk/downloads/certificates/"
     "full-fill-cavity-batt-bba-certificate-94-3079-full-fill-cavity-wall-insulation.pdf",
     "water vapour resistance factor (µ) may be taken as 1", "83acf135", None),
    ("bba_rockwool_duo_17_5402", "bba_rw_duo.pdf",
     "https://www.rockwool.com/siteassets/rw-uk/downloads/certificates/"
     "rockwool-rainscreen-duo-slab-bba-certificate-17-5402-rainscreen-cladding-systems.pdf",
     "The insulation water vapour resistance factor (µ) may be taken as 1", "b6738d17", None),
    ("bba_wetherby_25_7419", "bba_wetherby.pdf",
     "https://www.wall-systems.co.uk/wp-content/uploads/2025/06/"
     "BBA-Certificate-25-7419-PS2-Wetherby-Stone-Wool-Systems-WS.pdf",
     "Water vapour resistance factor and equivalent air layer thickness", "ed9629f9", None),
    ("bba_ursa_cavity_batt35_09_4624", "ursa.pdf",
     "https://www.insulationshop.co/image/catalog/pdf/Ursa/new/"
     "Ursa-Cavity-Batt35-BBA-Certificate.pdf",
     "Plasterboard thermal conductivity 0.25", "09d6ecea", None),
    ("bba_kingspan_k107_16_5299", "k107.pdf",
     "https://xamyxyg7fn.filerobot.com/1fih4zA7d8yo2npjrwodhvC7j_sZjJiYjI1ZmRiNmM1Mjky/"
     "kingspan-kooltherm-k107-certification-label-bba-en-gb-ie.pdf",
     "Table 4 Water vapour resistivity / resistance", "255915ae", None),
    ("bba_ecotherm_ecoversal_24_7114", "eco_versal.pdf",
     "https://xamyxyg7fn.filerobot.com/ecotherm/products/eco-versal/"
     "ecotherm-eco-versal-floors-certification-label-bba-en-gb.pdf?vh=6fe2c2&func=proxy",
     "PIR insulation core", "a790a7da", None),
    ("bba_sandbeps_eps_02_3943", "eps_bba.pdf",
     "https://sandbeps.com/wp-content/uploads/BBA-Flooring-Certificate-02-3943-Issue-5-2025.pdf",
     "Table 5 Thermal conductivity", "0c0f4b3f", None),
    ("bba_kingspan_gg300_xps", "gg300.pdf",
     "https://www.epdinsulationgroup.co.uk/wp-content/uploads/2024/06/"
     "bba-greenguard-gg300-insulation-for-basements-29.03.22.pdf",
     "400 MN·s·g-1·m-1", "924e8164", None),
    ("bba_polyfoam_xps_17_5454", "polyfoam.pdf",
     "https://polyfoamxps.co.uk/wp-content/uploads/BBA-Certificate-5454-PS2-Polyfoam-Roofboard.pdf",
     "Table 5 Water vapour resistivity/resistance", "4430a56b", None),
    ("bba_kingspan_tek_sip_02_s029", "bba_02s029.pdf",
     "https://timberinnovations.co.uk/wp-content/uploads/2022/10/BBA-2018.pdf",
     "KINGSPAN STRUCTURAL INSULATED PANEL (SIP) SYSTEMS", "af1748ed", None),

    # Manufacturer Declaration of Performance (Warmcel, CIUR a.s.) - scanned, raster only.
    ("warmcel_cellulose_dop", "warmcel_dop.pdf",
     "https://www.warmcel.co.uk/wp-content/uploads/2018/05/Warmcel-Declaration-of-Performance.pdf",
     None, "58180a66", "pdftoppm -r 150 -png  page 2 (lambda 0,038 / mu 2.0)"),

    # Xella EPD for Ytong autoclaved aerated concrete - lambda and mu in one table.
    ("xella_ytong_aac_epd", "xella_epd.pdf",
     "https://storefrontapi.commerce.xella.com/occ/v2/pl/catalogs/plContentCatalog/"
     "versions/Online/xellamedia/EPD_Ytong_AAC_EnergoUltra+_PP2.20.3_PL.pdf",
     "Water vapour diffusion resistance factor acc.", "a34a5c54", None),

    # Open-access (CC-BY) papers carrying lambda + mu pairs.
    ("mdpi_energies_2019_12_3895", "mdpi_3895.pdf",
     "https://www.mdpi.com/1996-1073/12/20/3895/pdf",
     "Physical parameters of wall materials accepted for numerical analysis", "605e5269", None),
    ("mdpi_buildings_2021_11_410", "mdpi_410.pdf",
     "https://www.mdpi.com/2075-5309/11/9/410/pdf",
     "Basic material data used for the developed model", "85ef0270", None),

    # sd = mu * d definition used by the calculator
    ("builddesk_sd_definition", "builddesk.pdf",
     "https://builddesk.co.uk/wp-content/uploads/2013/01/vapourResistances.pdf",
     "Multiply by thickness in metres", None, None),
]

# Bytes obtained this session that a reviewer cannot re-drive; recorded so the failure is
# visible rather than silent.
NOT_REDRIABLE = [
    ("EN 12524:2000 free upload", "b1ddad48",
     "https://nobelcert.com/DataFiles/FreeUpload/EN%2012524-2000.pdf",
     "200 OK, readable, but an unlicensed copy of a paywalled BSI/CEN standard - NOT cited"),
    ("Andersen 'Moisture in Buildings'", "72d10f95",
     "http://sva.ict-engineering.dk/Course/Moisture/Documents/Moisture_in_Buildings.pdf",
     "200 OK 1.6 MB but pdftotext AND Ghostscript fail to parse (broken xref) - NOT used"),
    ("Physibel .zip attachments", None,
     "https://www.physibel.be/uploads/knowledge_bases/document/{71,117,123}/*.zip",
     "404 for every zip id tried, so Glaser_method.xlsx / EN13788_RESULTS.xlsx were NOT read"),
]


def get_bytes(tag, seedname, url, mode):
    path = os.path.join(CACHE, tag + ".pdf")
    seedpath = os.path.join(SEED, seedname)
    if not os.path.exists(path) and os.path.exists(seedpath):
        path = seedpath                      # bytes already read this session
    if os.path.exists(path):
        with open(path, "rb") as fh:
            return fh.read(), "cache"
    if mode == "offline":
        return None, "MISSING (offline, not cached)"
    os.makedirs(CACHE, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=180) as r:
        data = r.read()
    with open(path, "wb") as fh:
        fh.write(data)
    return data, "fetched"


def to_text(data):
    tmp = "/tmp/_wv_verify.pdf"
    with open(tmp, "wb") as fh:
        fh.write(data)
    try:
        subprocess.run(["pdftotext", "-layout", tmp, "/tmp/_wv_verify.txt"],
                       check=True, capture_output=True)
        with open("/tmp/_wv_verify.txt", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except Exception as exc:  # noqa: BLE001
        return "<<pdftotext failed: %s>>" % exc


def main():
    mode = "offline" if "--offline" in sys.argv else "net"
    if not shutil.which("pdftotext"):
        print("pdftotext (poppler) is required")
        return 2
    fails = 0
    print("Wall Verdict material-properties verification   mode=%s   cache=%s" % (mode, CACHE))
    print("=" * 100)
    for tag, seedname, url, needle, sha, hint in CHECKS:
        data, src = get_bytes(tag, seedname, url, mode)
        if data is None:
            print("%-34s FAIL   no bytes (%s)" % (tag, src))
            fails += 1
            continue
        digest = hashlib.sha256(data).hexdigest()
        results = []
        if sha:
            results.append(("sha256", digest.startswith(sha)))
        if needle:
            results.append(("needle", needle in to_text(data)))
        ok = all(r[1] for r in results)
        label = " ".join("%s%s" % (k, "" if v else "=NO") for k, v in results)
        print("%-34s %-5s %-8s sha256=%s  [%s]" % (tag, "PASS" if ok else "FAIL", src,
                                                   digest[:16], label))
        if hint:
            print("      raster table, read by eye with: %s" % hint)
        if not ok:
            fails += 1
    print("=" * 100)
    print("Obtained but deliberately NOT cited / not re-drivable:")
    for name, pre, url, note in NOT_REDRIABLE:
        print("   %-34s %s\n       %s\n       %s" % (name, ("sha256 " + pre) if pre else "", url, note))
    print("-" * 100)
    print("RESULT: %d sources checked, %d failures" % (len(CHECKS), fails))
    return 0 if fails == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
