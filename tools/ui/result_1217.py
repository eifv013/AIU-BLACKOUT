"""작전 결과 화면 K안 TEST 반영 (2026-12-17, 멱등). 소스 tools/ui/result1217/"""
import sys,os,re
D=os.path.join(os.path.dirname(__file__),'result1217');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
js='<script id="result1217">'+open(os.path.join(D,'result.js'),encoding='utf-8').read()+'</script>'
css='<style id="result1217css">'+open(os.path.join(D,'result.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="result1217">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="result1217css">.*?</style>','',s,flags=re.S)
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok')
