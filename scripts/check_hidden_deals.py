"""Finds deals the basket gives but the product page does not show: puts 10 of every product without a multi-buy into temporary baskets, 12 at a time.
python3 scripts/check_hidden_deals.py [--all]   Without --all it tests a different tenth of the products each day (about a minute)."""
import json, re, subprocess, sys, datetime
from concurrent.futures import ThreadPoolExecutor
A = 'https://purevaper.co.uk/wp-json/wc/store/v1'; UA = 'purevaper-storefront/1.0'
def call(path, tok=None, body=None):
    for n in range(1 if body else 3):
        a = ['curl', '-s', '-D', '-', '--max-time', '90', '-A', UA, '-H', 'content-type: application/json'] + (['-H', 'Cart-Token: ' + tok] if tok else []) + (['-X', 'POST', '--data', json.dumps(body)] if body else []) + [A + path]
        r = subprocess.run(a, capture_output=True, text=True).stdout; h, _, b = r.partition('\n\n')
        try: return json.loads(b), (re.search(r'(?i)cart-token: (\S+)', h) or [0, None])[1]
        except ValueError: pass
    raise RuntimeError('no answer ' + path)
def basket(items):  # [(id, qty, variation)] -> the basket, and what was refused
    _, t = call('/cart'); bad = []
    for i in range(0, len(items), 20):
        part = items[i:i + 20]; r, _ = call('/batch', t, {'requests': [{'path': '/wc/store/v1/cart/add-item', 'method': 'POST', 'headers': {'Cart-Token': t}, 'body': {'id': a, 'quantity': q, **({'variation': v} if v else {})}} for a, q, v in part]})
        bad += [(p[0], x['body'].get('message', '')[:90]) for p, x in zip(part, r['responses']) if x['status'] >= 300]
    return call('/cart', t)[0], bad
if __name__ == '__main__':
    C = [x for x in json.load(open('data/catalogue.json')) if not x.get('out') and not x.get('t')]; jobs = []; who = {}
    for x in C:
        p = json.load(open(f"data/products/{x['id']}.json")); o = next((o for o in p['opts'] if o['stock'] and None not in o['v']), None)
        if p['axes'] and not o: continue
        i = o['id'] if o else p['id']; jobs.append((i, 10, None)); who[i] = (x['slug'], o['price'] if o else p['price'])
    if '--all' not in sys.argv: jobs = jobs[datetime.date.today().toordinal() % 10::10]
    def run(k):
        try: c, bad = basket(jobs[k:k + 12])
        except Exception as e: return k, str(e), [], []
        return k, None, [(who[i['id']][0], who[i['id']][1], int(i['totals']['line_total']) + int(i['totals']['line_total_tax'])) for i in c['items'] if i['id'] in who and int(i['totals']['line_total']) + int(i['totals']['line_total_tax']) != 10 * who[i['id']][1]], bad
    n = 0; b = 0
    with ThreadPoolExecutor(3) as ex:
        for k, err, hits, bad in ex.map(run, range(0, len(jobs), 12)):
            if err: print('basket', k, 'failed:', err)
            for h in hits: n += 1; print('deal', *h, 'instead of', 10 * h[1])
            b += len(bad); [print('  not tested', who.get(i, i)[0], m) for i, m in bad[:2]]
    print(len(jobs), 'products,', n, 'with a hidden deal,', b, 'not tested')
