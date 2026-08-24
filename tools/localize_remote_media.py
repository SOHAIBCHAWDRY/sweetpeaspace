#!/usr/bin/env python3
"""Optional: download remote images referenced by index.html and rewrite them locally.
Run on a computer with internet access:
    python tools/localize_remote_media.py
"""
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from bs4 import BeautifulSoup
import hashlib, mimetypes, re

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / "index.html"
IMG_DIR = ROOT / "assets" / "images" / "remote"
IMG_DIR.mkdir(parents=True, exist_ok=True)

soup = BeautifulSoup(HTML.read_text("utf-8"), "html.parser")
cache = {}

def slug(s):
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s or "image").strip("-").lower()
    return s[:60] or "image"

for i, img in enumerate(soup.find_all("img"), 1):
    src = img.get("src", "")
    if not src.startswith(("http://", "https://")):
        continue
    if src in cache:
        img["src"] = cache[src]
        continue
    req = Request(src, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(req, timeout=30) as r:
        data = r.read()
        ctype = (r.headers.get_content_type() or "image/jpeg").lower()
    ext = mimetypes.guess_extension(ctype) or Path(urlparse(src).path).suffix or ".jpg"
    if ext == ".jpe": ext = ".jpg"
    base = slug(img.get("alt") or f"remote-image-{i}")
    name = f"{base}-{hashlib.sha1(src.encode()).hexdigest()[:7]}{ext}"
    path = IMG_DIR / name
    path.write_bytes(data)
    rel = f"assets/images/remote/{name}"
    img["src"] = rel
    cache[src] = rel

HTML.write_text(str(soup), "utf-8")
print(f"Localized {len(cache)} unique remote images.")
