"""모듈 부품 상자 TEST 반영 (2026-12-19, 멱등). 소스 tools/ui/crate1219/. result_1217 뒤, ui_1218 앞에 실행."""
import sys,os,re
D=os.path.join(os.path.dirname(__file__),'crate1219');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=re.sub(r'<script id="crate1219">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="crate1219css">.*?</style>','',s,flags=re.S)
js='<script id="crate1219">'+open(os.path.join(D,'crate.js'),encoding='utf-8').read()+'</script>';css='<style id="crate1219css">'+open(os.path.join(D,'crate.css'),encoding='utf-8').read()+'</style>'
i=s.rfind('</head>');s=s[:i]+css+s[i:];i=s.rfind('</body>');s=s[:i]+js+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok crate1219')
