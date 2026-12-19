"""메뉴 전환 B, 팝업 3, 탭 3 TEST 반영 (2026-12-19, 멱등). 소스 tools/ui/tx1219/main.{js,css}. ui_1218 뒤 맨 마지막."""
import sys,os,re
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tx1219');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=re.sub(r'<script id="tx1219">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="tx1219css">.*?</style>','',s,flags=re.S)
i=s.rfind('</head>');s=s[:i]+'<style id="tx1219css">'+open(os.path.join(D,'main.css'),encoding='utf-8').read()+'</style>'+s[i:]
i=s.rfind('</body>');s=s[:i]+'<script id="tx1219">'+open(os.path.join(D,'main.js'),encoding='utf-8').read()+'</script>'+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok tx1219')
