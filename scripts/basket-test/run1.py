from t import *
T={
'A one simple item':[('add',17260,1)],
'B 3 mixed flavours, 3 for 8':[('add',37309,1),('add',37308,1),('add',37305,1)],
'C 7 mixed, 5 for 13 + 2 normal':[('add',37309,4),('add',37308,3)],
'D shortfill x3 (3 for 39 category)':[('add',15958,3)],
'E big mixed basket over 30':[('add',37135+29,3),('add',23925,2),('add',17029,2),('add',16397,1)],
}
for n,steps in T.items():
    print('\n###',n); tok,c=api_basket(steps)
    if not c: continue
    it,sub,tot,ship=show(c); print(' API   ',it,'items',sub,'total',tot,ship)
    code,loc=link([(i,q) for _,i,q in steps],'jar.txt'); print(' link  ',code,re.sub(r'(session=.{12})[^&]*',r'\1...',loc))
    t,h=checkout(loc,'jar.txt')
    if t: o,f=lines(t); [print('  CHK  ',x) for x in o]; print('  TOT  ',f[:420])
    else: print('  no review table:',h)
