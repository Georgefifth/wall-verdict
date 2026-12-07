"""Direct GET evidence capture, no model services. Usage: fetch.py ID URL."""
import datetime
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent

def fetch(name, url):
    try:
        r = requests.get(url, timeout=75, headers={'User-Agent': 'Mozilla/5.0 (compatible; MaterialSourceAudit/1.0)'})
        is_pdf = r.content.startswith(b'%PDF')
        raw = ROOT / (name + ('.pdf' if is_pdf else '.html'))
        raw.write_bytes(r.content)
        textpath = ROOT / (name + '.txt')
        if is_pdf:
            subprocess.run(['pdftotext', '-layout', str(raw), str(textpath)], check=True)
        else:
            soup = BeautifulSoup(r.content, 'html.parser')
            for element in soup(['script', 'style', 'noscript']):
                element.decompose()
            textpath.write_text(soup.get_text('\n', strip=True), encoding='utf-8')
            links = [{'text': a.get_text(' ', strip=True), 'href': a.get('href')} for a in soup.find_all('a', href=True)]
            (ROOT / (name + '.links.json')).write_text(json.dumps(links, indent=2, ensure_ascii=False))
        record = dict(id=name, url=url, finalUrl=r.url, httpStatus=r.status_code,
                      fetchedAt=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                      bytes=len(r.content), contentType=r.headers.get('Content-Type'),
                      sha256=hashlib.sha256(r.content).hexdigest(), rawFile=str(raw), textFile=str(textpath))
    except Exception as exc:
        record = dict(id=name, url=url, error=str(exc))
    (ROOT / (name + '.http.json')).write_text(json.dumps(record, indent=2, ensure_ascii=False))
    print(json.dumps(record, ensure_ascii=False))
    return record

if __name__ == '__main__':
    fetch(sys.argv[1], sys.argv[2])
