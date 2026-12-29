import sys
from t import *
P=json.load(open('all.json')); V={v['id']:v for v in json.load(open('allvar.json'))}
R=[]
for p in P:
    a=[x for x in p['variations'] if any(not k['value'] for k in x['attributes'])]
    if a: R.append((p,a))
live=[(p,[x for x in a if V[x['id']]['is_in_stock'] and V[x['id']]['is_purchasable']]) for p,a in R]; live=[(p,a) for p,a in live if a]
if sys.argv[1]=='info':
    print('products with any-options',len(R),'buyable now',len(live)); import collections
    print(collections.Counter(tuple(k['name'] for k in x['attributes'] if not k['value']) for p,a in live for x in a).most_common(8))
    print([p['slug'] for p,a in live][:40]); sys.exit()
p,a=live[int(sys.argv[1])]; x=a[0]
terms={k['name']:[t['name'] for t in k['terms']] for k in p['attributes']}
var=[{'attribute':k['name'],'value':k['value'] or terms[k['name']][-1]} for k in x['attributes']]
tok=re.search(r'(?im)^cart-token:\s*(\S+)',curl('-D','-','-o','/dev/null',B+'/cart')).group(1)
def add(body): 
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps(body),B+'/cart/add-item')); return [(i['id'],i['variation'],i['totals']['line_total']) for i in r['items']] if 'items' in r else (r['code'],txt(r['message'])[:120])
print('\n',p['slug'],x['id'],'want',var); print(' API id only:',add({'id':x['id'],'quantity':1})); print(' API with choice:',add({'id':x['id'],'quantity':1,'variation':var}))
st,loc=link([(x['id'],1)],'jany'+sys.argv[1]); tab,h=checkout(loc,'jany'+sys.argv[1]); print(' LINK:',st,lines(tab)[0] if tab else h, [txt(m)[:150] for m in re.findall(r'woocommerce-error[^>]*>(.*?)</ul>',h or '',re.S)])
