from t import *
for i,q in [(17260,999),(37302,5000),(37302,0),(37302,-1),(99999999,1),(37301,1)]:
    tok=re.search(r'(?im)^cart-token:\s*(\S+)',curl('-D','-','-o','/dev/null',B+'/cart')).group(1)
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'id':i,'quantity':q}),B+'/cart/add-item'))
    print('LIMIT',i,q,(show(r)[:3],[x['quantity_limits'] for x in r['items']]) if 'items' in r else (r.get('code'),txt(r.get('message',''))[:160]))
