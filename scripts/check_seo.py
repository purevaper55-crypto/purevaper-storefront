"""Checks the running copy (port 4331): every sitemap address opens, every old address lands on a real page in one step, and the schema of every product and list page.
Run: python3 scripts/check_seo.py [maps|old|schema]   Three parts, each can run alone."""
import json, re, sys, subprocess, collections, html, openpyxl
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
import http.client, threading
HOST, SITE = ('localhost', 4331), 'https://purevaper.co.uk'; loc = threading.local()
def get(u, body=False):
    for _ in range(3):
        try:
            c = getattr(loc, 'c', None) or http.client.HTTPConnection(*HOST, timeout=40); loc.c = c
            c.request('GET', quote(u, safe='/%?=&-_.~')); r = c.getresponse(); b = r.read(); return r.status, (r.getheader('location') or '').replace('http://localhost:4331', ''), b.decode('utf8', 'replace') if body else ''
        except Exception: loc.c = None
    return 0, '', ''
def run(f, l, n=8):
    with ThreadPoolExecutor(n) as ex: return list(ex.map(f, l))
what = sys.argv[1:] or ['maps', 'old', 'schema']; idx = get('/sitemap_index.xml', True)[2]; maps = [m.replace(SITE, '') for m in re.findall('<loc>(.*?)</loc>', idx)]
urls = {m: [html.unescape(u).replace(SITE, '') for u in re.findall('<loc>(.*?)</loc>', get(m, True)[2])] for m in maps}; every = [u for l in urls.values() for u in l]
if 'maps' in what:
    print('SITEMAPS', {m: len(l) for m, l in urls.items()}, 'addresses', len(every), 'twice', len(every) - len(set(every)))
    bad = [(u, s) for u, s in zip(every, run(lambda u: get(u)[0], every)) if s != 200]; print('  not opening:', bad[:20])
    live = json.load(open('.cache/live-codes.json')); print('  live addresses missing from the new sitemaps:', [u.replace(SITE, '') for u in live if u.replace(SITE, '') not in set(every) and json.load(open('data/redirects.json')).get(u.replace(SITE, '')) is None][:20])
if 'old' in what:
    w = openpyxl.load_workbook('docs/reports/url-review-2026-12-19.xlsx', read_only=True); O = [r[0] for r in list(w['Old addresses Google shows'].iter_rows(values_only=True))[1:]]
    for t in ('Keep (has traffic)', 'No traffic (can change)'): O += [r[1] for r in list(w[t].iter_rows(values_only=True))[1:]]
    O += list(json.load(open('data/redirects.json'))) + ['/' + a + '/' for a, _ in json.load(open('data/shop-redirects.json'))] + ['/product-tag/%s/' % t[0] for t in json.load(open('.cache/tags.json'))] + [u.replace(SITE, '') for u in json.load(open('.cache/live-codes.json'))]
    O = sorted({u for u in O if u.startswith('/') and '/wp-content/' not in u})
    def follow(u):
        n = 0; at = u; s, to, _ = get(at)
        while s in (301, 302, 307, 308) and to.startswith('/') and n < 6: n += 1; at = to; s, to, _ = get(at)
        return u, s, n, at if not to else to
    R = run(follow, O); print('OLD ADDRESSES', len(O), collections.Counter((s, n) for _, s, n, _ in R)); print('  dead:', [(u, s) for u, s, n, a in R if s not in (200, 307)][:40]); print('  more than one step:', [(u, a) for u, s, n, a in R if n > 1][:10]); print('  to WooCommerce:', [(u, a) for u, s, n, a in R if s == 307][:8])
if 'schema' in what:
    pages = [u for m in maps for u in urls[m] if re.search('product', m)]; err = collections.defaultdict(list); T = collections.Counter(); size = []; descs = collections.Counter()
    def look(u):
        s, _, b = get(u, True); g = [n for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', b, re.S) for n in json.loads(x).get('@graph', [])]; return u, b, g
    def offer(u, o, text):
        if o.get('@type') == 'Offer' and not re.fullmatch(r'\d+\.\d\d', o.get('price', '')): err['offer without a price'].append(u)
        if o.get('priceSpecification') and float(o['priceSpecification']['price']) <= float(o['price']): err['old price not higher'].append(u)
    for u, b, g in run(look, pages, 6):
        by = {t if isinstance(t, str) else t[0]: n for n in g for t in [n['@type']]}; T.update(by.keys()); size.append(len(json.dumps(g))); raw = json.dumps(g)
        ids = [n.get('@id') for n in g if n.get('@id')]
        if len(ids) != len(set(ids)): err['same @id twice'].append(u)
        if 'null' in re.findall(r': (null)', raw) or 'undefined' in raw or 'NaN' in raw: err['empty value'].append(u)
        if re.search(r'[–—]', raw): err['dash in text'].append(u)
        need = set(re.findall(r'"@id": "([^"]*/#[^"]*)"', raw)); made = set(); walk = lambda x: ([made.add(x['@id'])] if isinstance(x, dict) and '@id' in x and '@type' in x else []) and None or [walk(y) for y in (x.values() if isinstance(x, dict) else x if isinstance(x, list) else [])]; walk(g); miss = need - made
        miss = {m for m in miss if m.startswith(SITE + '/#') or m.startswith(SITE + u)}
        if miss: err['points at nothing: ' + ', '.join(sorted(miss))].append(u)
        if '&amp;' in raw or '<strong' in raw or '&#' in raw: err['code in text'].append(u)
        if 'BreadcrumbList' not in by: err['no breadcrumb'].append(u)
        if u.startswith('/product/'):
            p = by.get('Product') or by.get('ProductGroup')
            if not p: err['no product'].append(u); continue
            for k in ('name', 'description', 'image', 'brand', 'category'):
                if not p.get(k): err['no ' + k].append(u)
            descs[p.get('description')] += 1; h1 = html.unescape(re.sub('<[^>]+>', '', re.search(r'<h1[^>]*>(.*?)</h1>', b, re.S)[1])).strip()
            if h1 != p['name']: err['name is not the h1'].append(u)
            kids = p.get('hasVariant', []); T['variants'] += len(kids); T['properties'] += len(p.get('additionalProperty', [])); names = [k['name'] for k in kids]
            if len(names) != len(set(names)): err['two variants with one name'].append(u)
            if re.search(r'check (the )?uk sku|supplied (listing|product|information)|competitor|\bvape uk\b', json.dumps([p.get('additionalProperty'), by.get('FAQPage')]), re.I): err['drafting note given to Google'].append(u)
            seen = set(re.findall(r'\d+\.\d\d', re.sub(r'<script.*?</script>|<!-- -->', '', b, flags=re.S))); own = [x['offers']['price'] for x in kids or [p] if x.get('offers')]
            if own and not any(str(float(o)) in {str(float(z)) for z in seen} for o in own): err['price not on the page'].append(u)
            for x in kids or [p]:
                if not x.get('offers'): err['no offer'].append(u); continue
                offer(u, x['offers'], b)
            if by['Product' if 'Product' in by else 'ProductGroup'].get('aggregateRating') and 'id="reviews"' not in b: err['rating without reviews on the page'].append(u)
        else:
            c = by.get('CollectionPage')
            if not c: err['no list'].append(u); continue
            descs[c.get('description')] += 1; it = c['mainEntity']['itemListElement']
            if not it or len(c.get('description', '')) < 40: err['thin list'].append(u)
            for x in it:
                if x.get('item') and not x['item'].get('image'): err['list item without photo'].append(x['item']['url'])
                if x.get('item'): offer(u, x['item']['offers'], b)
    print('SCHEMA', len(pages), 'pages', dict(T), 'average size', sum(size) // len(size), 'largest', max(size)); print('  same description on more than one page:', [(n, d[:70]) for d, n in descs.most_common(6) if n > 1])
    for k, l in err.items(): l = list(dict.fromkeys(l)); print('  ', k, len(l), l[:5])
