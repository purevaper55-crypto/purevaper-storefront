"""Cuts every product's main photo out of its white background for the cards (public/p/<id>.webp) and reads its colour (data/cutouts.json).
Uses design/navigation/cutout.py: the colours inside the product are never touched. Photos already done are skipped.
Run: python3 scripts/photos/cut_all.py   (needs Pillow, numpy, scipy)"""
import json, sys, time, subprocess, urllib.parse, multiprocessing
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy import ndimage as nd
from PIL import Image
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'design/navigation')); import cutout
RAW, OUT = R / '.cache/photos', R / 'public/p'; RAW.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True); UP = 'https://purevaper.co.uk/wp-content/uploads/'
def url(p):
    i = p['images'][0]; s = i['s']; return UP + urllib.parse.quote(s[:s.rfind('.')] + i['m'] if 'm' in i else s)
def get_all(P):
    """Copies the photos not here yet, four at a time (curl: it uses the computer's own certificates)."""
    todo = [p for p in P if not ((f := RAW / f"{p['id']}.img").exists() and f.stat().st_size)]
    if todo:
        c = RAW / 'list.txt'; c.write_text('\n'.join(f'url = "{url(p)}"\noutput = "{RAW / (str(p["id"]) + ".img")}"' for p in todo))
        subprocess.run(['curl', '-sS', '--fail', '-L', '--retry', '3', '--max-time', '60', '-A', 'purevaper-storefront/1.0', '--parallel', '--parallel-max', '4', '-K', str(c)], stderr=subprocess.DEVNULL)
    return [p['slug'] for p in todo if not ((f := RAW / f"{p['id']}.img").exists() and f.stat().st_size)]
def tint(r):
    """The tile colour: the product's own strongest colour, never red (the client). Black, white and grey products get the brand blue."""
    a = np.asarray(r.resize((120, 120))).reshape(-1, 4) / 255.; c = a[a[:, 3] > .8][:, :3]
    if not len(c): return 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92); l = np.cbrt(c @ np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]).T)
    x, y = l @ [1.9779984951, -2.428592205, .4505937099], l @ [.0259040371, .7827717662, -.808675766]; C, H = np.hypot(x, y), np.degrees(np.arctan2(y, x)) % 360
    w = np.where((C > .05) & (H > 58) & (H < 338), C ** 1.6, 0); g = np.histogram(H, 36, (0, 360), weights=w)[0]; g = g + .7 * (np.roll(g, 1) + np.roll(g, -1)); return int(g.argmax() * 10 + 5) if (w > 0).mean() > .06 else 255
def cut(i):
    """A photo with no white background, or one that loses its edges, keeps its own background (soft)."""
    f = RAW / f'{i}.img'
    try:
        im = Image.open(f); r = cutout.cut(im, 460); a = np.asarray(r)[..., 3]; full = np.asarray(im.convert('RGB').resize((60, 60))).astype(int); edge = np.concatenate([full[0], full[-1], full[:, 0], full[:, -1]]); white = (edge.min(1) > 224).mean()
        op = a > 128; m = np.pad(op, 1); rim = (m & ~nd.binary_erosion(m, iterations=3))[1:-1, 1:-1]; c = np.asarray(r)[..., :3][rim].astype(int); halo = ((c.min(1) > 236) & (c.max(1) - c.min(1) < 14)).mean() if len(c) else 1  # a white patch left behind
        frame = np.concatenate([op[0], op[-1], op[:, 0], op[:, -1]]).mean()  # its own coloured background
        soft = halo > .42 or frame > .6 or white < .7 or a.size == 0 or (a > 128).mean() < .16 or min(r.size) < 40
        if soft:
            bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im.convert('RGBA')); r = bg.convert('RGB'); r.thumbnail((460, 460), Image.LANCZOS)
        r.save(OUT / f'{i}.webp', quality=82, method=5); return i, [r.width, r.height, tint(r.convert('RGBA'))] + ([1] if soft else [])
    except Exception as e: return i, str(e)[:80]
if __name__ == '__main__':
    P = [p for f in (R / 'data/products').glob('*.json') if (p := json.loads(f.read_text())) and p['images']]; t = time.time(); dst = R / 'data/cutouts.json'; done = json.loads(dst.read_text()) if dst.exists() else {}
    miss = get_all(P)
    print('photos copied', int(time.time() - t), 's; missed', len(miss), miss[:8], flush=True); again = '--again' in sys.argv; todo = [p['id'] for p in P if (again or str(p['id']) not in done) and (RAW / f"{p['id']}.img").exists()]
    with ProcessPoolExecutor(max(2, multiprocessing.cpu_count() - 2)) as ex:
        for i, r in ex.map(cut, todo, chunksize=8):
            if isinstance(r, list): done[str(i)] = r
            else: print('could not cut', i, r)
    dst.write_text(json.dumps(done, separators=(',', ':'))); print(len(done), 'photos,', sum(len(v) > 3 for v in done.values()), 'keep their background,', sum(f.stat().st_size for f in OUT.glob('*.webp')) // 1048576, 'MB,', int(time.time() - t), 's')
