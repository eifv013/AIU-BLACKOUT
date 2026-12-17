"""광고 보는 곳 TEST 반영 (2026-12-17, 멱등). 소스 tools/ui/ads1217/ (ads.js, ads.css). menu1216, shop1216, mod2 뒤에 돌릴 것"""
import sys,os,re
D=os.path.join(os.path.dirname(__file__),'ads1217');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
js='<script id="ads1217">'+open(os.path.join(D,'ads.js'),encoding='utf-8').read()+'</script>'
css='<style id="ads1217css">'+open(os.path.join(D,'ads.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="ads1217">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="ads1217css">.*?</style>','',s,flags=re.S)
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok')
