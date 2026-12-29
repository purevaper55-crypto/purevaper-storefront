import sys,importlib
from concurrent.futures import ThreadPoolExecutor as TP
M=importlib.import_module(sys.argv[2] if len(sys.argv)>2 else 't'); globals().update({k:getattr(M,k) for k in dir(M) if not k.startswith('__')})
def build(items,coupon=None):
    """items: (id,qty,[(attr,value)...]) -> fresh token + API basket"""
    t0=time.time()
    tok=re.search(r'(?im)^cart-token:\s*(\S+)',curl('-D','-','-o','/dev/null',B+'/cart')).group(1)
    reqs=[{'path':'/wc/store/v1/cart/add-item','method':'POST','headers':{'Cart-Token':tok},'body':{'id':i,'quantity':q,**({'variation':[{'attribute':a,'value':v} for a,v in va]} if va else {})}} for i,q,va in items]
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'requests':reqs}),B+'/batch'))
    bad=[(x['status'],x['body'].get('code')) for x in r['responses'] if x['status']>=300]
    if coupon: curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'code':coupon}),B+'/cart/apply-coupon')
    c=json.loads(curl('-H','Cart-Token: '+tok,B+'/cart')); return tok,c,bad,time.time()-t0
def go(name,items,jar,coupon=None):
    tok,c,bad,dt=build(items,coupon); s=show(c)
    tab,h=checkout(S+'/checkout/?session='+tok,jar)
    if not tab: print(name,'FAIL',h,bad); return
    L,f=lines(tab); tot=re.findall(r'Total £ ([\d,.]+)',f)[-1]; ok=float(tot.replace(',',''))==s[2] and len(L)==len(s[0])
    print(name,'PASS' if ok else 'FAIL','api',s[2],'checkout',tot,'build %.1fs'%dt,bad,[l[0]+l[1] for l in L][:4],f[-90:] if coupon else '',flush=True)
def anyitems(n):
    P=json.load(open('all.json')); V={v['id']:v for v in json.load(open('allvar.json'))}; out=[]
    for p in P:
        T={k['name']:[t['name'] for t in k['terms']] for k in p['attributes']}
        for x in p['variations']:
            if any(not k['value'] for k in x['attributes']) and V[x['id']]['is_in_stock'] and V[x['id']]['is_purchasable']:
                e=lambda n,v:(n,html.unescape(v)); out.append((x['id'],1,[e(k['name'],k['value'] or T[k['name']][-1]) for k in x['attributes']],p['slug'])); break
    return out[n:]
w=sys.argv[1]
if w=='same':   # one browser, three different baskets in a row, then back to first
    j='jf_same'; os.path.exists(j) and os.remove(j)
    go('visit1',[(17260,1,None)],j); go('visit2 changed',[(37303,3,None),(17260,2,None)],j); go('visit3 fewer',[(37303,1,None)],j); go('visit4 = visit1',[(17260,1,None)],j)
elif w=='deal':
    j='jf_deal'; os.path.exists(j) and os.remove(j)
    go('3for8',[(37303,2,None),(37304,1,None)],j); go('10for25 coupon',[(37303,20,None)],j,'welcome2')
elif w=='mix': 
    j='jf_mix'; os.path.exists(j) and os.remove(j); A=anyitems(0)
    go('same id, 2 strengths',[(49037,1,[('Flavours','Apple Pear'),('Nicotine Strength','10mg')]),(49037,2,[('Flavours','Apple Pear'),('Nicotine Strength','20mg')]),(17260,1,None)],j)
elif w.startswith('any'):
    A=anyitems(0); k=int(w[3:]); chunk=A[k::4]
    j='jf_'+w; os.path.exists(j) and os.remove(j)
    print(w,len(chunk),'products'); go(w,[a[:3] for a in chunk],j)
