from t import *
from concurrent.futures import ThreadPoolExecutor
def brief(t,h):
    if not t: return 'NO TABLE: '+str(h)[:120]
    o,f=lines(t); n=[q for _,q,_ in o]; return f"{len(o)} lines {n} | "+' '.join(re.findall(r'(?:Subtotal|Saving -|Total) £ [\d.,]+',f))
def sess(tok): return S+'/checkout/?session='+tok
def lock():
    out=['## two deals: 46543 locks first, then 37308 raised to 3']
    st=[('add',37308,2),('add',46543,3),('upd',37308,3)]
    tok,c=api_basket(st); out.append(' API      '+str(show(c)[:3]))
    code,loc=link([(37308,3),(46543,3)],'j_lock1'); out.append(' by link  '+brief(*checkout(loc,'j_lock1')))
    if os.path.exists('j_lock2'): os.remove('j_lock2')
    out.append(' by token '+brief(*checkout(sess(tok),'j_lock2')))
    return out
def token_sync():
    out=['## token handoff, then basket changed on the new site, then checkout again']
    tok,c=api_basket([('add',37309,1),('add',37308,1),('add',37305,1)]); out.append(' API 1    '+str(show(c)[1:3]))
    if os.path.exists('j_sync'): os.remove('j_sync')
    out.append(' token 1  '+brief(*checkout(sess(tok),'j_sync')))
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'id':17260,'quantity':2}),B+'/cart/add-item')); out.append(' API 2    '+str(show(r)[:3]))
    out.append(' token 2  '+brief(*checkout(sess(tok),'j_sync')))
    out.append(' API still has it: '+str(show(json.loads(curl('-H','Cart-Token: '+tok,B+'/cart')))[:3]))
    return out
def oos():
    v=[x for x in json.load(open('v37301.json')) if not x['is_in_stock']][0]['id']
    out=[f'## sold-out flavour {v} plus one good item']
    r=curl('-X','POST','-H','Content-Type: application/json','-H','Cart-Token: '+api_basket([('add',17260,1)])[0],'--data',json.dumps({'id':v,'quantity':1}),B+'/cart/add-item'); out.append(' API says '+r[:170])
    code,loc=link([(17260,1),(v,1)],'j_oos'); out.append(' link '+code+' '+re.sub(r'session=[^&]*','session=..',loc)[:250]); out.append(' '+brief(*checkout(loc,'j_oos')))
    return out
def replace():
    out=['## second link in the same browser: replaces or adds?']
    link([(17260,1)],'j_rep'); 
    h=curl('-c','j_rep','-b','j_rep','-D','-','-o','/dev/null',S+'/checkout-link/?products=37309:1'); loc=re.search(r'(?im)^location:\s*(\S+)',h).group(1)
    out.append(' '+brief(*checkout(loc,'j_rep'))); return out
def cors():
    out=['## calls from another domain (Origin: https://example-front.vercel.app)']
    o='https://example-front.vercel.app'
    h=curl('-H','Origin: '+o,'-D','-','-o','/dev/null',B+'/cart'); out.append(' GET  '+' | '.join(l.strip()[:150] for l in h.splitlines() if re.match(r'(?i)access-control-(allow-origin|allow-cred|expose)',l)))
    h=curl('-X','OPTIONS','-H','Origin: '+o,'-H','Access-Control-Request-Method: POST','-H','Access-Control-Request-Headers: cart-token,content-type','-D','-','-o','/dev/null',B+'/cart/add-item'); out.append(' OPTIONS '+h.split()[1]+' '+' | '.join(l.strip()[:170] for l in h.splitlines() if re.match(r'(?i)access-control-allow',l)))
    return out
with ThreadPoolExecutor(3) as ex:
    fs=[ex.submit(f) for f in (lock,token_sync,oos,replace,cors)]
    for f in fs:
        try: print('\n'.join(f.result()),'\n')
        except Exception as e: print('ERR',repr(e))
