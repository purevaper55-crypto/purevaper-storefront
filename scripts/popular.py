"""Which pages people already find on Google -> data/popular.json, read by lib/store/index.ts to choose which products get the extra links.
Source: .cache/gsc/pages.json, the page list of Search Console (16 months, read 2026-12-25): {address: [clicks, impressions, position]}.
Run: python3 scripts/popular.py"""
import json
G = json.load(open('.cache/gsc/pages.json')); C = {i['slug']: i for i in json.load(open('data/catalogue.json'))}; out = {}
for u, (c, i, pos) in G.items():
    s = u.split('/')[2] if u.startswith('/product/') else ''
    if s in C and (c or i >= 100): out[C[s]['id']] = round(c * 100 + i / 10)
top = sorted(out, key=lambda k: -out[k]); json.dump({k: len(top) - n for n, k in enumerate(top)}, open('data/popular.json', 'w'))  # the order only, never the real numbers
print(len(out), 'products with clicks or 100+ impressions')
