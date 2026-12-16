"""2026-12-16 OK 시안 반영 (멱등, TEST): 챕터 로드맵 팝업, 도감 분류 탭, 기록실 탭, 요원 상세 탭, 명예 칠한 아이콘
소스: tools/ui/menu1216/menu.js, menu.css, 그림 4장(webp). 다시 돌리면 BEGIN~END 사이를 새로 바꿈"""
import sys,base64,os,re,json
D=os.path.join(os.path.dirname(__file__),'menu1216');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
b=lambda f:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,f),'rb').read()).decode()
assets={'sun':b('sun.webp'),'sunlock':b('sunlock.webp'),'mapbg':b('mapbg.webp'),'merit':b('merit96.webp')}
js='<script id="menu1216">window.__M1216A='+json.dumps(assets)+';\n'+open(os.path.join(D,'menu.js'),encoding='utf-8').read()+'</script>'
css='<style id="menu1216css">'+open(os.path.join(D,'menu.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="menu1216">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="menu1216css">.*?</style>','',s,flags=re.S)
i=s.rfind('</head>');s=s[:i]+css+s[i:]
i=s.rfind('</body>');s=s[:i]+js+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok',len(js)//1024,'KB')
