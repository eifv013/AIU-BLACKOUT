"""작전 준비 위험도 탭 + 임무 판(현재 칸 스타일), STAGE 1~5 표기 (2026-12-20 TEST, 멱등). 소스: tools/ui/prep1220/{prep.js,prep.css}."""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'prep1220')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for pat in [r'<script id="prep1220">.*?</script>\n?',r'<style id="prep1220css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="prep1220css">'+open(os.path.join(D,'prep.css'),encoding='utf-8').read()+'</style>\n<script id="prep1220">'+open(os.path.join(D,'prep.js'),encoding='utf-8').read()+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok prep1220')
