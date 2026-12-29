"""Light copies of the photos in the blog and info pages: public/w/<name>-1200.webp and -640.webp (the shop's own files are up to 1.7 MB each). Photos already done are skipped.
Run after scripts/sync/5-content.ts: python3 scripts/photos/words.py"""
import glob, json, re, subprocess, hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[2]; RAW, OUT = R / '.cache/words', R / 'public/w'; RAW.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
S = {}
for f in glob.glob(str(R / 'data/content/*.json')):
    t = open(f).read(); S.update({u: None for u in re.findall(r'https://purevaper\.co\.uk/wp-content/uploads/[^"\\ ]+\.(?:png|jpe?g|webp)', t)})
def key(u): return re.sub(r'[^a-z0-9]+', '-', u.split('/')[-1].rsplit('.', 1)[0].lower()).strip('-')[:60] + '-' + hashlib.md5(u.encode()).hexdigest()[:4]
def get(u):
    f = RAW / key(u)
    if not (f.exists() and f.stat().st_size): subprocess.run(['curl', '-sS', '--fail', '-L', '--retry', '3', '--max-time', '60', '-A', 'purevaper-storefront/1.0', '-o', str(f), u])
    if not (f.exists() and f.stat().st_size): return u, None
    im = Image.open(f); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB'); w, h = im.size; out = []
    for m in (1200, 640):
        n = OUT / f'{key(u)}-{m}.webp'
        if not n.exists(): (im.resize((m, round(h * m / w)), Image.LANCZOS) if w > m else im).save(n, 'WEBP', quality=80, method=5)
    return u, [f'/w/{key(u)}', w, h]
with ThreadPoolExecutor(4) as ex: done = dict(ex.map(get, S))
(R / 'data/word-photos.json').write_text(json.dumps({u: v for u, v in done.items() if v}))
print(len(done), 'photos,', sum(1 for v in done.values() if not v), 'missed,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1024, 'KB instead of', sum((RAW / key(u)).stat().st_size for u in done if done[u]) // 1024, 'KB')
