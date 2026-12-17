"""작전 준비 별 목표 표시를 체크에서 별로, MAP 획득 모듈을 누르면 주 옵션 창 (2026-12-18 TEST, 멱등). 소스: tools/ui/prep1218/{prep.js,prep.css}."""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'prep1218')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for pat in [r'<script id="prep1218">.*?</script>\n?',r'<style id="prep1218css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="prep1218css">'+open(os.path.join(D,'prep.css'),encoding='utf-8').read()+'</style>\n<script id="prep1218">'+open(os.path.join(D,'prep.js'),encoding='utf-8').read()+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok prep1218')
