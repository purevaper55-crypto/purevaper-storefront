"""Mixed baskets: two or three different products with offers, odd amounts. Compares the site's basket sum (lib/deal.ts) with temporary baskets on the live shop. python3 scripts/check_mixed.py [how many] [seed]"""
import json, os, random, subprocess, sys
sys.path.insert(0, 'scripts')
from check_hidden_deals import basket
from concurrent.futures import ThreadPoolExecutor
n, seed = int(sys.argv[1]) if len(sys.argv) > 1 else 30, int(sys.argv[2]) if len(sys.argv) > 2 else 1; random.seed(seed)
C = [x for x in json.load(open('data/catalogue.json')) if not x.get('out')]; T = [x for x in C if x.get('t')]; G = [x for x in T if json.load(open(f"data/products/{x['id']}.json")).get('grp')]; cases = []
def pick(x):
    p = json.load(open(f"data/products/{x['id']}.json")); o = [o for o in p['opts'] if o['stock'] and None not in o['v']]
    if p['axes'] and not o: return None
    o = random.choice(o) if o else None; return p, (o['id'] if o else p['id']), (o.get('price') if o else None) or p['price']
while len(cases) < n:
    k = random.choice([2, 2, 3]); xs = random.sample(T, k); xs[random.randrange(k)] = random.choice(G) if len(cases) % 2 else xs[0]; xs = list({x['id']: x for x in xs}.values()); r = [pick(x) for x in xs]
    if all(r): cases.append([(p, i, c, random.choice([1, 2, 3, 3, 4, 5, 6, 10, 11])) for p, i, c in r])
def run(c):
    try: b, gone = basket([(i, q, None) for _, i, _, q in c]); return sum(int(i['totals']['line_total']) + int(i['totals']['line_total_tax']) for i in b['items']) if not gone and sum(x['quantity'] for x in b['items']) == sum(q for *_, q in c) else None, b
    except Exception as e: return None, str(e)
with ThreadPoolExecutor(3) as ex: live = list(ex.map(run, cases))
ours = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import{price}from'./lib/deal.ts';let s='';for await(const c of process.stdin)s+=c;console.log(JSON.stringify(JSON.parse(s).map(l=>price(l))))"], input=json.dumps([[{'id': p['id'], 'price': c, 'tiers': p['tiers'], 'q': q, **({'grp': p['grp']} if p.get('grp') else {})} for p, _, c, q in k] for k in cases]), capture_output=True, text=True, check=True).stdout)
good = skip = 0
for c, (t, b), o in zip(cases, live, ours):
    if t is None: skip += 1; continue
    if t == o['sum']: good += 1; continue
    print('DIFFERENT site', o['sum'], 'shop', t, '|', '; '.join(f"{q} x {p['name'][:38]} @{pr} {p['tiers']} -> {[int(i['totals']['line_total']) + int(i['totals']['line_total_tax']) for i in b['items'] if i['id'] == v]}" for p, v, pr, q in c))
print(f'{good} of {n - skip} mixed baskets the same, {skip} could not be built')
