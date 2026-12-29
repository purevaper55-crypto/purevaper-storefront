import sys; sys.argv=['x','none','ts']; exec(open('fresh.py').read())
os.path.exists('jst') and os.remove('jst')
go('staging visit1',[(29945,2,None),(25692,1,None)],'jst'); go('staging visit2 changed',[(33071,1,None)],'jst')
h=curl('-c','jst','-b','jst',S+'/basket/'); print('staging basket page keeps items', 'IVG Beyond' in h)
