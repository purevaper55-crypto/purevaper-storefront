from t import *
from concurrent.futures import ThreadPoolExecutor
own=set(map(int,json.load(open('offers.json')))); pick={}
for i in (1,2,3):
    for p in json.load(open(f'p{i}.json')):
        if 'disposable' in p['name'].lower() or p['type']!='simple' or p['id'] in own: continue
        for b in p.get('brands',[]) or [{'name':'(no brand)'}]: pick.setdefault(b['name'],p)
print('brands to try',len(pick))
def one(kv):
    b,p=kv
    q=min(12,(p.get('add_to_cart') or {}).get('maximum') or 12)
    try:
        tok,c=api_basket([('add',p['id'],q)])
        if not c: return f'{b}: could not add {q}'
        full=int(p['prices']['price'])*q/100; it,sub,tot,_=show(c)
        if abs(sub-full)<0.005: return None
        code,loc=link([(p['id'],q)],'b_%d'%p['id']); t,h=checkout(loc,'b_%d'%p['id'])
        return f"{b}: {p['id']} {html.unescape(p['name'])[:45]} x{q} normal {full} API {sub} total {tot} | CHECKOUT "+(lines(t)[1][-150:] if t else 'none')
    except Exception as e: return f'{b}: ERR {e!r}'
with ThreadPoolExecutor(3) as ex: r=list(ex.map(one,list(pick.items())[:30]))
print('tried',len(r),'no discount',sum(x is None for x in r)); print('\n'.join(x for x in r if x))
