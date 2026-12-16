"""전술 탭 개편 TEST 반영 (2026-12-16, 멱등). 소스: tools/ui/tactics1216/tactics.js, tactics.css, 칠한 칩 그림 6장"""
import sys,base64,os,re,json
D=os.path.join(os.path.dirname(__file__),'tactics1216');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
chips={k:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,f'chip_{k}.webp'),'rb').read()).decode() for k in ['atk','sur','tec','mob','grw','spc']}
js='<script id="tactics1216">window.__T1216C='+json.dumps(chips)+';\n'+open(os.path.join(D,'tactics.js'),encoding='utf-8').read()+'</script>'
css='<style id="tactics1216css">'+open(os.path.join(D,'tactics.css'),encoding='utf-8').read()+'</style>'
s=re.sub(r'<script id="tactics1216">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="tactics1216css">.*?</style>','',s,flags=re.S)
def put(s,tag,chunk):
    i=s.rfind(tag)
    return s[:i]+chunk+s[i:] if i>=0 else s.rstrip('\n')+'\n'+chunk+'\n'  # 닫는 태그가 없으면 파일 끝에 붙임(주석, 문자열 안에 끼지 않게)
s=put(s,'</head>',css);s=put(s,'</body>',js)
open(P,'w',encoding='utf-8').write(s);print('ok')
