"""요원 변경 창: 큰 미리보기 + 원형 얼굴(2026-12-20 TEST, 멱등). 소스: tools/ui/agdlg1220/{ag.js,ag.css}."""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'agdlg1220')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for pat in [r'<script id="agdlg1220">.*?</script>\n?',r'<style id="agdlg1220css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="agdlg1220css">'+open(os.path.join(D,'ag.css'),encoding='utf-8').read()+'</style>\n<script id="agdlg1220">'+open(os.path.join(D,'ag.js'),encoding='utf-8').read()+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok agdlg1220')
