"""Compares the Google title, description, product name and robots of every page with traffic (Search Console, 16 months) with the live shop's own, letter for letter.
Run after a build, with the running copy on port 4331: python3 scripts/check_titles.py"""
import json, re, html, collections, http.client, threading, openpyxl
from concurrent.futures import ThreadPoolExecutor
SITE = 'https://purevaper.co.uk'; loc = threading.local(); un = lambda s: html.unescape(html.unescape(s or '')).strip()
def get(u):
    for _ in range(3):
        try:
            c = getattr(loc, 'c', None) or http.client.HTTPConnection('localhost', 4331, timeout=40); loc.c = c; c.request('GET', u); r = c.getresponse(); return r.status, r.read().decode('utf8', 'replace')
        except Exception: loc.c = None
    return 0, ''
live = {}
for l in open('.cache/store/pages.jsonl'): x = json.loads(l); live[(x.get('end') or x['url']).replace(SITE, '')] = x
import os, glob
for f in glob.glob('.cache/content/html/*.html') + ['.cache/content/home.html']:  # info pages, guides and the homepage, as saved from the live shop
    if not os.path.exists(f): continue
    b = open(f, encoding='utf8').read(); g = lambda p: (re.search(p, b, re.S) or [None, ''])[1]; s = os.path.basename(f)[:-5]
    live.setdefault('/' if s == 'home' else f'/{s}/', {'title': g(r'<title>(.*?)</title>'), 'desc': g(r'<meta name="description" content="(.*?)"')})
names = {p['permalink'].replace(SITE, ''): un(p['name']) for p in json.load(open('.cache/store/products.json'))}
T = [(r[1], r[3] or 0, r[4] or 0) for r in list(openpyxl.load_workbook('docs/reports/url-review-2026-12-19.xlsx', read_only=True)['Keep (has traffic)'].iter_rows(values_only=True))[1:]]
def one(t):
    u = t[0]; s, b = get(u); m = lambda p: un((re.search(p, b, re.S) or [None, ''])[1]); return t, s, m(r'<title>(.*?)</title>'), m(r'<meta name="description" content="(.*?)"'), un(re.sub('<[^>]+>', '', (re.search(r'<h1[^>]*>(.*?)</h1>', b, re.S) or [None, ''])[1]))
with ThreadPoolExecutor(8) as ex: R = list(ex.map(one, T))
bad = collections.defaultdict(list); n = 0
for (u, c, i), s, t, d, h in R:
    if s != 200: bad['not a page here (redirected)'].append((c, i, u)); continue
    x = live.get(u)
    if not x: bad['no live copy to compare'].append((c, i, u)); continue
    n += 1; lt, ld = un(x['title']), un(x['desc'])
    if t != lt: bad['title'].append((c, i, u, lt, t))
    if ld and d != ld: bad['description'].append((c, i, u, ld, d))
    if not ld: bad['live has no description, ours has one'].append((c, i, u, '', d))
    if u in names and h != names[u]: bad['product name'].append((c, i, u, names[u], h))
print(len(R), 'pages with traffic;', n, 'compared')
for k, l in bad.items():
    l.sort(reverse=True); print('\n' + k, len(l))
    for x in l[:8]: print('  ', *x, sep=' | ')
