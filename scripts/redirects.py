"""Old addresses -> where they go on the new site. Writes data/redirects.json (read by next.config.ts) and data/instead.json (read by the search).
Sources: the shop's own Rank Math redirects (data/shop-redirects.json, read 2026-12-25), the Search Console address
list (docs/reports/url-review-2026-12-19.xlsx) and the disposables that are not sold here (data/meta.json "left").
Run: python3 scripts/redirects.py      (asks the live shop, one address at a time, only for targets it cannot place)"""
import json, re, subprocess, time, sys, os, openpyxl
J = lambda f: json.load(open('data/' + f))
C = {i['slug']: i for i in J('catalogue.json')}; meta = J('meta.json'); moved = {k: v for k, v in J('moved.json').items() if v and v != k}
cats = {c['path']: c for c in J('categories.json')}; brands = {b['path']: b for b in J('brands.json')}
alive = {'/', '/shop/', '/brands/', '/blog/', '/wishlist/', '/basket/'} | {f'/product/{s}/' for s in C} | set(cats) | set(brands) | {p[0] if isinstance(p, list) else p for p in meta['pages']}
alive -= {p for p, c in {**brands, **cats}.items() if not c['items']}
alive -= {'/product-category/uncategorised/', '/product-category/disposable-vapes/'}
P, K, B = '/product/', '/product-category/', '/brand/'
BIG, PRE = K + 'vape-kits/big-puff-vape-kits/', K + 'vape-kits/prefilled-pod-kits/'; SF = K + 'e-liquids/shortfills-e-liquids/'

# The closest thing the shop still sells. First match wins. Same model first, then same brand, then the same kind of kit.
SOLD = [
 (r'hayati-pro-max-4000', P+'hayati-pro-max-plus-6000-prefilled-pod-kit/'), (r'hayati-pro-ultra-15000', P+'hayati-pro-ultra-plus-25000-prefilled-pod-kit/'), (r'^hayati', K+'vape-brands/hayati/'),
 (r'al-fakher-hypermax', P+'al-fakher-hypermax-30k-vape/'), (r'al-fakher-(crown-bar-(8000|15000)|supermax)', P+'al-fakher-crown-bar-pro-max-12k/'), (r'^al-fakher', K+'vape-brands/al-fakher/'),
 (r'^ghost-pro', B+'vapes-bars/'), (r'^lost-mary-combo', P+'lost-mary-nera-30k-fullview-pod-kit/'), (r'^lost-mary', K+'vape-brands/lost-mary/'),
 (r'crystal-prime', P+'crystal-prime-10000-puffs/'), (r'^crystal-pro-boost', P+'crystal-pro-switch-30k-prefilled-pod-kit/'), (r'crystal-pro-twist', P+'crystal-pro-cp-15k-prefilled-vape-kit/'), (r'^(the-)?crystal-pro', P+'crystal-pro-cp-10k-prefilled-pod-kit/'),
 (r'^mk-bling', P+'crystal-bling-ultra-plus-30k/'), (r'^pyne-pod-boost', P+'pyne-pod-click-s-30k-kit-30k-pod/'), (r'pyne-pod', K+'vape-brands/pyne-pod/'),
 (r'tornado-9000', P+'randm-tornado-9000-pro-max/'), (r'^randm|^r-and-m', K+'randm/'), (r'^elux-legend-cyberover-15000', P+'elux-ene-legend-15k-kit/'), (r'^elux-(legend-)?cyberover', P+'buy-elux-cyberover-6000-puffs-vape-kit/'), (r'^elux', K+'vape-brands/elux/'),
 (r'^ivg-smart', P+'ivg-smart-max-vape-kit/'), (r'^ivg-(air-)?2400', P+'ivg-2400-4-in-1-prefilled-pod-kit/'), (r'^ivg', K+'vape-brands/ivg/'), (r'dovpo-ayce', P+'dovpo-ayce-pro-pod-kit/'), (r'^feoba', P+'feoba-pro-6000-prefilled-pod-kit/'),
 (r'^ske-crystal-2400', P+'ske-cl2000-puffs-pod-kit/'), (r'^ske', K+'ske/'), (r'^vaporesso', K+'vape-brands/vaporesso/'), (r'^hyola', P+'hyola-pro-max-8000-prefilled-pod-kit/'), (r'^fisco', BIG),
 (r'^elf-bar-af5000', K+'vape-brands/elf-bar/'), (r'^elf-?bar', P+'elf-bar-600-prefilled-pod-kit/'),
 (r'^nasty.*(slow-blow)', P+'nastyjuice-salt-slowblow/'), (r'^nasty.*wicked-haze', P+'nastyjuice-salt-wickedhaze/'), (r'^nasty.*double-apple', P+'nastyjuice-salt-doubleapple/'), (r'^nasty.*sicko', P+'nastyjuice-salt-sickoblue/'), (r'^nasty.*cushman', P+'nasty-salt-cushman-10ml/'), (r'^nasty', P+'nasty-salt-nic-salts-10ml/'),
 (r'^ultimate-bar', P+'ultimate-bar-salts-10ml-box-of-10/'), (r'^kingston', B+'kingston/'), (r'^moreish', B+'moreish-puff/'), (r'^just-juice', B+'just-juice/'),
 (r'(1[05]|20|25|30)(000|k)|[5-9](000|500|k)', BIG), (r'.', PRE)]
sold = lambda s: next(t for r, t in SOLD if re.search(r, s))

# Chosen by hand: old addresses that are already broken on the live shop, and old brand pages.
HAND = {'/elementor-15208/': '/', B+'kingston-kbar/': B+'kingston/', B+'mk/': B+'crystal-bling/', B+'nasty-fix/': B+'nasty-salt/', K+'vape-brands/r-m/': K+'randm/', B+'wga/': BIG, B+'titan/': BIG, B+'fusion/': BIG, B+'insta-max/': BIG, B+'bloody-bar/': BIG, B+'nexay/': BIG, P+'bazooka-shortfill-mangotango-100ml-0mg/': B+'bazooka-sour-straws/', P+'bazooka-sour-straws-mango-tango/': B+'bazooka-sour-straws/', P+'hayati-x4-refillable-pod-system-kit/': P+'hayati-x4-refillable-pod-vape-kit/', P+'hayati-pro-max-nic-salt-10ml/': P+'hayati-pro-max-nic-salts/', P+'vaporesso-armour-gs2-pod-vape-kit/': P+'vaporesso-armour-gs2-pod-mod-kit/',
 P+'ivg-2400-disposable-vape-pod-puff-bar-device-kit/': P+'ivg-2400-4-in-1-prefilled-pod-kit/', K+'shortfills/': SF, K+'shortfills/3-for-33-shortfills/': SF+'3-for-33-shortfills-e-liquids/', K+'hayati-pro-max/': K+'vape-kits/hayati-pro-max/', K+'hayati/': K+'vape-brands/hayati/', K+'vape-brands/hayati/hayati-pods/': K+'vape-brands/hayati-vapes/hayati-pods/',
 K+'crystal-pro-twist/': B+'crystal-pro/', K+'ske-crystal-bar/': K+'vape-brands/ske-crystal/', K+'elux/': K+'vape-brands/elux/', K+'revol/': PRE, K+'vapes-bars/': K+'vape-brands/vapes-bars/', K+'doozy-vape-co/': K+'vape-brands/doozy-vape-co/', K+'ultimate-juice/': K+'vape-brands/ultimate-juice/', K+'accessories/': K+'vape-accessories/accessories/', K+'10ml-e-liquids/': K+'e-liquids/10ml-e-liquids/',
 K+'disposable-vape/': PRE, K+'disposable-vapes/': PRE, K+'disposable/': PRE, K+'disposable-vape/crystal-prime/': K+'crystal-prime/', K+'uncategorised/': '/shop/', '/category/uncategorised/': '/blog/', '/category/posts/': '/blog/', '/category/vape/': '/blog/', '/hello-world/': '/blog/', '/cart/': '/basket/',
 B+'just-juice-bar/': B+'just-juice/', B+'just-juice/just-juice-bar/': B+'just-juice/', B+'doozy-vape/': B+'doozy/', B+'cookie-king/': SF, B+'fruit-monster/': SF}
for n in (27, 30, 33, 36, 39, 42): HAND[K+f'shortfills/3-for-{n}/'] = SF + f'3-for-{n}-shortfills-e-liquids/'
for p, c in {**brands, **cats}.items():          # brands that only had disposables
    if not c['items'] and p not in HAND: HAND[p] = PRE

w = openpyxl.load_workbook('docs/reports/url-review-2026-12-19.xlsx', read_only=True); R = {}
slash = lambda u: re.sub(r'^https?://(www\.)?purevaper\.co\.uk', '', u).rstrip('/') + '/'
for r in list(w['Old addresses Google shows'].iter_rows(values_only=True))[1:]:
    if r[4]: R[slash(r[0])] = slash(r[4])
for a, b in J('shop-redirects.json'): R.setdefault(slash('/' + a), slash(b))
for p in brands:                                   # /brand/child/ also opens on the live shop, the full address is /brand/parent/child/
    if p.count('/') == 4: R.setdefault(B + p.split('/')[3] + '/', p)
for s in meta['left']: R[f'{P}{s}/'] = sold(s)
R.update(moved); R.update(HAND)

cache_f = '.cache/live-hops.json'; hops = json.load(open(cache_f)) if os.path.exists(cache_f) else {}
def hop(u):                                        # what the live shop does with an address the lists do not explain
    if u not in hops:
        o = subprocess.run(['curl', '-s', '-o', '/dev/null', '-A', 'purevaper-storefront/1.0', '-w', '%{http_code} %{redirect_url}', 'https://purevaper.co.uk' + u], capture_output=True, text=True).stdout.split(' ', 1)
        hops[u] = slash(o[1]) if o[0][0] == '3' and o[1] else ''; time.sleep(.3)
    return hops[u]
out, lost = {}, []
for a in R:
    if a in alive and a not in HAND: continue
    b, seen = R[a], {a}
    while b not in alive and b not in seen:
        seen.add(b); b = R.get(b) or hop(b) or (sold(b.split('/')[2]) if b.startswith(P) and re.search('disposable|bar-device|puff-bar', b) else b)
    if b in alive and b != a: out[a] = b
    else: lost.append((a, R[a]))
json.dump(hops, open(cache_f, 'w')); json.dump(dict(sorted(out.items())), open('data/redirects.json', 'w'), indent=0)
# The same list for the site's own search: what to offer when someone looks for one of these.
name = lambda p: C[p.split('/')[2]]['n'].split(',')[0] if p.startswith(P) else {**cats, **brands}[p]['name']
json.dump([[s.replace('-', ' '), name(out[f'{P}{s}/']), out[f'{P}{s}/']] for s in meta['left'] if f'{P}{s}/' in out], open('data/instead.json', 'w'), indent=0)
print(len(out), 'redirects;', 'not placed:', len(lost)); [print('  ', *x) for x in lost]
low = [t for t in set(out.values()) if t.startswith(P) and C[t.split('/')[2]].get('out')]; print('targets out of stock:', low)
