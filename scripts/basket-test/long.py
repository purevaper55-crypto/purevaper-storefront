import json,sys,re
from t import *
from concurrent.futures import ThreadPoolExecutor as T
P=json.load(open('all.json')); n=int(sys.argv[1])
S=[p for p in P if p['type']=='simple' and p['is_in_stock'] and p['is_purchasable']]
# spread over categories
step=max(1,len(S)//n); items=[(p['id'],1+(i%3)) for i,p in enumerate(S[::step][:n])]
h=curl('-D','-','-o','/dev/null',B+'/cart'); tok=re.search(r'(?im)^cart-token:\s*(\S+)',h).group(1)
t0=time.time(); errs=[]
for i in range(0,len(items),25):
    body={'requests':[{'path':'/wc/store/v1/cart/add-item','method':'POST','headers':{'Cart-Token':tok},'body':{'id':a,'quantity':q}} for a,q in items[i:i+25]]}
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps(body),B+'/batch'))
    for (a,q),x in zip(items[i:i+25],r.get('responses',[{'status':0,'body':r}])):
        if x['status']>=300: errs.append((a,q,x['status'],str(x['body'].get('code'))))
tb=time.time()-t0
c=json.loads(curl('-H','Cart-Token: '+tok,B+'/cart')); s=show(c)
got={i:q for i,q,_ in s[0]}
jar=f'jl{n}'; t0=time.time(); code,loc=link(sorted(got.items()),jar); tl=time.time()-t0
tab,h=checkout(loc,jar)
if tab is None: print(n,'CHECKOUT FAIL',code,loc[:200],h); sys.exit()
L,f=lines(tab); print(f"{n} lines: api {len(got)} lines batch {tb:.1f}s total {s[2]} | link {code} {tl:.1f}s url {len(','.join(f'{a}:{b}' for a,b in got.items()))} chars | checkout {len(L)} lines qty {sum(int(re.sub(chr(92)+'D','',l[1]) or 0) for l in L)}/{sum(got.values())} | {f[-160:]} | rejected {errs[:5]}")
