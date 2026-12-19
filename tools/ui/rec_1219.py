"""기록 C(요약, 구역 최고 기록, 타임라인, 상세 창) TEST 반영 (2026-12-19, 멱등). 소스 tools/ui/rec1219. rec_1217 뒤."""
import sys,os,re
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'rec1219');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=re.sub(r'<script id="rec1219">.*?</script>','',s,flags=re.S);s=re.sub(r'<style id="rec1219css">.*?</style>','',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="rec1219css">'+open(os.path.join(D,'rec.css'),encoding='utf-8').read()+'</style>\n<script id="rec1219">'+open(os.path.join(D,'rec.js'),encoding='utf-8').read()+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok rec1219')
