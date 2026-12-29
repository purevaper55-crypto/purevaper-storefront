"""Sends test baskets through the new site's checkout button and opens WooCommerce's checkout page with each: same items, same total? Temporary baskets only, no order is placed.
python3 scripts/check_checkout.py [http://localhost:4331]"""
import json, re, subprocess, sys, os, html, tempfile, random
from concurrent.futures import ThreadPoolExecutor
B = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4331'; UA = 'purevaper-storefront/1.0'
C = {x['slug']: x for x in json.load(open('data/catalogue.json'))}; P = lambda x: json.load(open(f"data/products/{x['id']}.json"))
def line(p, o, q=1): return {'id': p['id'], 'vid': o['id'] if o else p['id'], 'q': q, 'pick': [a['terms'][(o['v'][i] if o['v'][i] is not None else len(a['terms']) - 1)] for i, a in enumerate(p['axes'])] if o else []}
def cost(items):  # what the site shows: its own basket sum (lib/deal.ts)
    l = [{'id': p['id'], 'price': next((o['price'] for o in p['opts'] if o['id'] == x['vid']), p['price']), 'tiers': p['tiers'], 'q': x['q'], **({'grp': p['grp']} if p.get('grp') else {})} for p, x in items]
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import{{price}}from'./lib/deal.ts';console.log(price({json.dumps(l)}).sum)"], capture_output=True, text=True, check=True).stdout)
def run(c):
    name, items = c; ls = [l for _, l in items]; want = cost(items)
    a = json.loads(subprocess.run(['curl', '-s', '--max-time', '90', '-X', 'POST', '-H', 'content-type: application/json', '--data', json.dumps({'lines': ls}), B + '/api/checkout/'], capture_output=True, text=True).stdout)
    if 'url' not in a: return name, 'FAIL', a
    j = tempfile.mktemp(); h = subprocess.run(['curl', '-s', '-L', '--max-time', '60', '-A', UA, '-c', j, '-b', j, '-w', '\n%{url_effective}', a['url']], capture_output=True, text=True).stdout; os.path.exists(j) and os.remove(j)
    txt = lambda x: html.unescape(re.sub(r'<[^>]+>', ' ', x)); pounds = lambda x: int(round(float(re.findall(r'£\s*([\d,.]+)', txt(x))[-1].replace(',', '')) * 100))
    row = lambda c: (re.search(r'<tr class="[^"]*' + c + r'[^"]*".*?</tr>', h, re.S) or [''])[0]
    ship = row('woocommerce-shipping-totals'); li = [x for x in re.findall(r'<li>.*?</li>', ship, re.S) if 'checked' in x] or ([ship] if ship else []); post = pounds(li[0]) if li and '£' in txt(li[0]) else 0
    tot = row('order-total'); sub = pounds(re.sub(r'<small.*?</small>', '', tot, flags=re.S)) - post if tot else None  # the final total without delivery
    rows = len(re.findall(r'<tr class="[^"]*cart_item', h)); fees = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', f))).strip() for f in re.findall(r'<tr class="fee">.*?</tr>', h, re.S)]
    ok = sub == a['total'] and rows == len(ls) - len(a['gone']); return name, 'ok' if ok and (a['total'] == want or a['gone']) else 'LOOK', f"site {want} basket {a['total']} checkout {sub}, lines {len(ls)}/{rows}", 'gone ' + str([g['why'][:70] for g in a['gone']]) if a['gone'] else '', fees or ''
if __name__ == '__main__':
    random.seed(5); live = [x for x in C.values() if not x.get('out')]; buy = lambda p: [o for o in p['opts'] if o['stock']]
    h = P(C['hayati-pro-ultra-plus-25k']); H = buy(h); cases = [('one kit', [(h, line(h, H[0]))]), ('3 mixed flavours', [(h, line(h, o)) for o in H[:3]]), ('2 + 1', [(h, line(h, H[0], 2)), (h, line(h, H[1]))]), ('10 in 4 flavours', [(h, line(h, H[0], 4))] + [(h, line(h, o, 2)) for o in H[1:4]])]
    simple = [P(x) for x in random.sample([x for x in live if not x.get('fl')], 300)]; simple = [p for p in simple if not p['axes'] and p['stock']]
    cases += [('one simple bottle', [(simple[0], line(simple[0], simple[0]['opts'][0] if simple[0]['opts'] else None))]), ('8 different bottles', [(p, line(p, p['opts'][0] if p['opts'] else None)) for p in simple[1:9]])]
    loose = []; two = None
    for x in live:
        p = P(x); o = next((o for o in p['opts'] if o['stock'] and None in o['v']), None)
        if o: loose.append((p, line(p, o)))
    for k in range(0, len(loose), 17): cases.append((f'any-strength products {k + 1} to {min(k + 17, len(loose))}', loose[k:k + 17]))
    p = loose[0][0]; o = next(o for o in p['opts'] if o['stock'] and None in o['v']); i = o['v'].index(None); T = p['axes'][i]['terms']
    if len(T) > 1:
        a, b = line(p, o), line(p, o); a['pick'][i], b['pick'][i] = T[0], T[1]; cases.append(('one flavour, two strengths', [(p, a), (p, b)]))
    dead = next((P(x), None) for x in C.values() if x.get('out') and P(x)['price'] > 0)[0]; cases.append(('a sold out product with a kit', [(h, line(h, H[0])), (dead, line(dead, dead['opts'][0] if dead['opts'] else None))]))
    many = random.sample([x for x in live if x.get('t')], 12); cases.append(('12 multi-buy products, 3 each', [(P(x), line(P(x), (buy(P(x)) or [None])[0], 3)) for x in many]))
    if len(sys.argv) > 2: cases = [c for c in cases if sys.argv[2] in c[0]]  # only the baskets with this word in their name
    with ThreadPoolExecutor(3) as ex:
        for r in ex.map(run, cases): print(*r, flush=True)
