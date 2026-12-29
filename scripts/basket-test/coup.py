import sys
from t import *
from urllib.parse import quote
def run(name,items,code):
    tok,c=api_basket([('add',i,q) for i,q in items]); before=show(c)[2]
    r=json.loads(curl('-X','POST','-H','Cart-Token: '+tok,'-H','Content-Type: application/json','--data',json.dumps({'code':code}),B+'/cart/apply-coupon'))
    api=(show(r)[2],int(r['totals']['total_discount'])/100,[s for s in show(r)[3] if s[2]]) if 'totals' in r else (r.get('code'),txt(r.get('message','')))
    jar='jc_'+name; st,loc=link(items,jar,'&coupon='+quote(code,safe='')); tab,h=checkout(loc,jar)
    f=lines(tab)[1][-230:] if tab else h
    msg=[txt(m) for m in re.findall(r'<(?:ul|div)[^>]*woocommerce-(?:error|message|info)[^>]*>(.*?)</(?:ul|div)>',h or '',re.S)][:3]
    print(name,'| before',before,'| API',api,'| CHECKOUT',st,f,'| msgs',msg,flush=True)
CID=int(open('cid.json').read()) if open('cid.json').read()!='null' else 17260
T={'pct_ok':([(CID,3)],'#purevaper10'),'pct_plus_deal':([(CID,2),(37303,3)],'#purevaper10'),'welcome2_deal':([(37303,20)],'welcome2'),'welcome5':([(37303,45)],'welcome5')}
run(sys.argv[1],*T[sys.argv[1]])
