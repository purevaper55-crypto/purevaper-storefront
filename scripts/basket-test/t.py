import json,subprocess,re,html,time,os,sys
UA='storefront-basket-test/1.0'; S='https://purevaper.co.uk'; B=S+'/wp-json/wc/store/v1'
def curl(*a):
    time.sleep(0.7)
    return subprocess.run(['curl','-s','-A',UA,*a],capture_output=True,text=True).stdout
def api_basket(steps):
    h=curl('-D','-','-o','/dev/null',B+'/cart'); tok=re.search(r'(?im)^cart-token:\s*(\S+)',h).group(1)
    c=None
    for op,i,q in steps:
        if op=='add': c=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'id':i,'quantity':q}),B+'/cart/add-item'))
        else:
            key=[x['key'] for x in c['items'] if x['id']==i][0]
            c=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'key':key,'quantity':q}),B+'/cart/update-item'))
        if 'items' not in c: print('  API error',json.dumps(c)[:300]); return tok,None
    return tok,c
def show(c):
    t=c['totals']; items=[(x['id'],x['quantity'],int(x['totals']['line_total'])/100) for x in c['items']]
    ship=[(r['name'],int(r['price'])/100,r['selected']) for p in c['shipping_rates'] for r in p['shipping_rates']]
    return items,int(t['total_items'])/100,int(t['total_price'])/100,ship
def link(items,jar,extra=''):
    if os.path.exists(jar): os.remove(jar)
    u=S+'/checkout-link/?products='+','.join(f'{i}:{q}' for i,q in items)+extra
    h=curl('-c',jar,'-b',jar,'-D','-','-o','/dev/null',u)
    return h.split()[1],(re.search(r'(?im)^location:\s*(\S+)',h) or [0,''])[1]
def txt(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
def checkout(url,jar):
    h=curl('-L','-c',jar,'-b',jar,url)
    m=re.search(r'<table[^>]*woocommerce-checkout-review-order-table.*?</table>',h,re.S)
    if not m: return None,txt(re.search(r'<title>(.*?)</title>',h,re.S).group(1)) if '<title>' in h else h[:200]
    return m.group(0),h
def lines(t):
    out=[]
    for r in re.findall(r'<tr[^>]*cart_item.*?</tr>',t,re.S):
        q=re.search(r'product-quantity[^>]*>(.*?)</strong>',r,re.S); tot=re.search(r'product-total[^>]*>(.*?)</td>',r,re.S)
        out.append((txt(re.search(r'product-name[^>]*>(.*?)</td>',r,re.S).group(1))[:60],txt(q.group(1)) if q else '?',re.findall(r'£[\d,.]+',txt(tot.group(1)))))
    foot=re.search(r'<tfoot.*?</tfoot>',t,re.S); 
    return out,txt(foot.group(0)) if foot else ''
