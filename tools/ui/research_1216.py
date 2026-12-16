"""연구개발 개편 TEST 반영 (2026-12-16, 멱등). 소스 tools/ui/research1216/ (research.js, research.css, 시설 오브젝트 그림 8장). 칩 그림은 tactics1216 것을 같이 씀(window.__T1216C)"""
import sys,base64,os,re,json
D=os.path.join(os.path.dirname(__file__),'research1216');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
if 'id="tactics1216"' not in s:sys.exit('tactics1216 먼저 필요(칩 그림)')
pr={k:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,k+'.webp'),'rb').read()).decode() for k in ['command','training','armory','medical','archive','containment','logistics','recycling']}
js='<script id="research1216">window.__R1216P='+json.dumps(pr)+';\n'+open(os.path.join(D,'research.js'),encoding='utf-8').read()+'</script>'
css='<style id="research1216css">'+open(os.path.join(D,'research.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="research1216">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="research1216css">.*?</style>','',s,flags=re.S)
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'  # 닫는 태그가 없으면 파일 끝에 붙임(주석, 문자열 안에 끼지 않게)
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok')
