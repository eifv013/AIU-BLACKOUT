"""버튼 공통 규칙과 메뉴 안 느낌표 TEST 반영 (2026-12-18, 멱등). 소스 tools/ui/ui1218/. 다른 패치 스크립트를 모두 돌린 뒤 맨 마지막에 실행."""
import sys,os,re
D=os.path.join(os.path.dirname(__file__),'ui1218');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
js='<script id="ui1218">'+open(os.path.join(D,'ui.js'),encoding='utf-8').read()+'</script>'
css='<style id="ui1218css">'+open(os.path.join(D,'ui.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="ui1218">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="ui1218css">.*?</style>','',s,flags=re.S)
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok ui1218')
