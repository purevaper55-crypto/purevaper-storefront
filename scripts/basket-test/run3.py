from t import *
from concurrent.futures import ThreadPoolExecutor
def two():
    out=['## two deals, full checkout totals']
    code,loc=link([(37308,3),(46543,3)],'k1'); t,h=checkout(loc,'k1'); o,f=lines(t)
    for r in re.findall(r'<tr[^>]*cart_item.*?</tr>',t,re.S): out.append('  '+txt(r)[:260])
    out.append('  '+f[:500]); return out
def oosmsg():
    out=['## sold-out: message shown?']
    code,loc=link([(17260,1),(37307,1)],'k2'); t,h=checkout(loc,'k2')
    out.append('  url '+re.sub(r'session=[^&]*','session=..',loc)); out+=['  notice: '+txt(x)[:250] for x in re.findall(r'<(?:ul|div)[^>]*class="[^"]*(?:woocommerce-(?:error|info|message)|wc-block-components-notice-banner)[^"]*".*?</(?:ul|div)>',h,re.S)][:5]
    return out
def qty():
    out=['## more than is in stock (999)']
    code,loc=link([(46543,999)],'k3'); out.append('  '+code+' '+re.sub(r'session=[^&]*','session=..',html.unescape(loc))[:300]); return out
def corstok():
    tok,_=api_basket([('add',17260,1)]); out=['## cross-domain with a token']
    h=curl('-H','Origin: https://example-front.vercel.app','-H','Cart-Token: '+tok,'-D','-','-o','/dev/null',B+'/cart'); out.append('  GET allow-origin: '+str(re.findall(r'(?i)access-control-allow-origin:\s*(\S+)',h)))
    h=curl('-D','-','-o','/dev/null',S+'/checkout-link/?products=17260:1'); out.append('  link cached? '+' '.join(re.findall(r'(?im)^(?:cf-cache-status|cache-control|x-proxy-cache):.*?$',h)).replace('\r',''))
    p=json.loads(__import__('base64').urlsafe_b64decode(tok.split('.')[1]+'==')); out.append(f"  basket token lasts {(p['exp']-time.time())/3600:.0f} hours"); return out
def bigdeal():
    tok,c=api_basket([('add',37309,10)]); code,loc=link([(37309,10)],'k5'); t,h=checkout(loc,'k5'); return ['## 10 for 25','  API '+str(show(c)[:3]),'  CHK '+lines(t)[1][-120:]]
with ThreadPoolExecutor(3) as ex:
    for f in [ex.submit(x) for x in (two,oosmsg,qty,corstok,bigdeal)]:
        try: print('\n'.join(f.result()),'\n')
        except Exception as e: print('ERR',repr(e))
