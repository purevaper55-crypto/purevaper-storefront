import sys
from ts import *
g=lambda q:json.loads(curl(B+'/products?per_page=40&stock_status=instock&'+q))
s=[p for p in g('type=simple') if p['is_purchasable'] and int(p['prices']['price'])>0][:4]
vv=[p for p in g('type=variation') if p['is_purchasable'] and int(p['prices']['price'])>0 and all(a.get('value',1) for a in [])==True or p['is_purchasable'] and int(p['prices']['price'])>0][:3]
print('simple',[(p['id'],p['name'][:30],p['prices']['price']) for p in s],'var',[(p['id'],p['name'][:30],p['prices']['price']) for p in vv])
def one(name,items):
    tok,c=api_basket([('add',i,q) for i,q in items]); 
    if not c: print(name,'api fail'); return
    st,loc=link(items,'js_'+name); tab,h=checkout(loc,'js_'+name) if loc else (None,'no redirect')
    print(name,'API',show(c)[:3],'| CHECKOUT',st,loc[:70],lines(tab) if tab else h)
    if tab: open('stcheckout.html','w').write(h)
one('a',[(s[0]['id'],2),(s[1]['id'],1)]); one('b',[(p['id'],1) for p in vv]); one('c',[(p['id'],3) for p in s])
