"""2026-12-16 OK 시안 반영 (멱등, TEST): 챕터 로드맵 팝업, 도감 분류 탭, 기록실 탭, 요원 상세 탭, 명예 칠한 아이콘
소스: tools/ui/menu1216/menu.js, menu.css, 그림 4장(webp). 다시 돌리면 BEGIN~END 사이를 새로 바꿈"""
import sys,base64,os,re,json
D=os.path.join(os.path.dirname(__file__),'menu1216');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
b=lambda f:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,f),'rb').read()).decode()
assets={'sun':b('sun.webp'),'sunlock':b('sunlock.webp'),'mapbg':b('mapbg.webp'),'merit':b('merit96.webp')}
js='<script id="menu1216">window.__M1216A='+json.dumps(assets)+';\n'+open(os.path.join(D,'menu.js'),encoding='utf-8').read()+'</script>'
css='<style id="menu1216css">'+open(os.path.join(D,'menu.css'),encoding='utf-8').read()+'</style>'
# 기존 블록이 있으면 그 자리에서 바꿈(문서에 </head>, </body>가 없을 수 있어 rfind 쓰지 않음)
def put(s,pat,new,tag):
    m=re.search(pat,s,flags=re.S)
    if m:return s[:m.start()]+new+s[m.end():]
    i=s.rfind(tag);return s[:i]+new+s[i:] if i>=0 else s+new
s=put(s,r'<style id="menu1216css">.*?</style>',css,'</head>')
s=put(s,r'<script id="menu1216">.*?</script>',js,'</body>')
open(P,'w',encoding='utf-8').write(s);print('ok',len(js)//1024,'KB')
