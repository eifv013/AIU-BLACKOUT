"""기록실 개편(업적 조건마다 한 칸, 체크 표시, 대표 칭호 창, 명예 상점, 작전 기록 탭 뺌) 2026-12-17 TEST, 멱등. 소스 tools/ui/rec1217/{rec.js,rec.css}. lv_1217.py 뒤에 돌릴 것."""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'rec1217')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for pat in [r'<script id="rec1217">.*?</script>\n?',r'<style id="rec1217css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="rec1217css">'+open(os.path.join(D,'rec.css'),encoding='utf-8').read()+'</style>\n<script id="rec1217">'+open(os.path.join(D,'rec.js'),encoding='utf-8').read()+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok rec1217')
