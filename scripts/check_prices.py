"""Compares every price, 'was' price and stock state on the new site with the live shop right now. Reads only."""
import json, subprocess
from concurrent.futures import ThreadPoolExecutor
U = 'https://purevaper.co.uk/wp-json/wc/store/v1/products?per_page=100&page='
def page(n):
    r = subprocess.run(['curl', '-s', '--max-time', '60', '-A', 'purevaper-storefront/1.0', U + str(n)], capture_output=True, text=True).stdout
    return [(p['id'], int(p['prices']['price']), int(p['prices']['regular_price']), p['is_in_stock']) for p in json.loads(r)]
with ThreadPoolExecutor(4) as ex: L = {x[0]: x for l in ex.map(page, range(1, 25)) for x in l}
d = json.load(open('data/catalogue.json')); ours = {x['id']: x for x in d}
print('live', len(L), 'ours', len(d), 'missing on live', [x['slug'] for x in d if x['id'] not in L][:5])
print('price differs', [(x['slug'], x['p'], L[x['id']][1]) for x in d if x['id'] in L and x['p'] != L[x['id']][1]][:10])
print('was differs', [(x['slug'], x['w'], L[x['id']][2]) for x in d if x['id'] in L and max(x['w'], x['p']) != max(L[x['id']][2], L[x['id']][1])][:10])
print('stock differs', [x['slug'] for x in d if x['id'] in L and bool(x.get('out')) == L[x['id']][3]][:10])
