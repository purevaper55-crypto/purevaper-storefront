"""Checks the multi-buy prices the new site shows against real WooCommerce baskets (temporary ones: nothing is ordered).
python3 scripts/check_deals.py [how many products, default 60]"""
import json, re, subprocess, sys, random
from concurrent.futures import ThreadPoolExecutor
B = 'https://purevaper.co.uk/wp-json/wc/store/v1'; UA = 'purevaper-storefront/1.0'
def curl(*a): return subprocess.run(['curl', '-s', '--max-time', '40', '-A', UA, *a], capture_output=True, text=True).stdout
def post(tok, path, body): return json.loads(curl('-X', 'POST', '-H', 'Cart-Token: ' + tok, '-H', 'Content-Type: application/json', '--data', json.dumps(body), B + path))
def lines(c): return sum(int(i['totals']['line_total']) + int(i['totals']['line_total_tax']) for i in c['items'])
def one(x):
    try:
        p = json.load(open(f"data/products/{x['id']}.json")); o = [v for v in p['opts'] if v.get('stock', v.get('s', True))]
        tok = re.search(r'(?im)^cart-token:\s*(\S+)', curl('-D', '-', '-o', '/dev/null', B + '/cart')).group(1)
        vid = o[0]['id'] if o else x['id']; c = post(tok, '/cart/add-item', {'id': vid, 'quantity': 1})
        if 'items' not in c: return x['slug'], 'cannot add', c.get('code')
        out = [] if lines(c) == x['p'] or x.get('from') else [f"1: shown {x['p']} basket {lines(c)}"]; key = c['items'][0]['key']
        for q, want in x['t']:
            c = post(tok, '/cart/update-item', {'key': key, 'quantity': q}); got = lines(c); fees = sum(int(f['totals']['total']) + int(f['totals']['total_tax']) for f in c.get('fees', [])); got += fees
            if got != want: out.append(f"{q}: shown {want} basket {got}")
        return x['slug'], 'ok' if not out else 'differs', out
    except Exception as e: return x['slug'], 'error', repr(e)[:120]
if __name__ == '__main__':
    d = [x for x in json.load(open('data/catalogue.json')) if x.get('t') and not x.get('out')]; random.seed(24); s = random.sample(d, min(int(sys.argv[1]) if len(sys.argv) > 1 else 60, len(d)))
    with ThreadPoolExecutor(4) as ex: r = list(ex.map(one, s))
    for k in ('ok', 'differs', 'cannot add', 'error'): print(k, sum(x[1] == k for x in r))
    for x in r:
        if x[1] != 'ok': print(*x)
