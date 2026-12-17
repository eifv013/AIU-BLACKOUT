"""전투 일시정지 화면 개편 (2026-12-18 TEST, 멱등). 소스: tools/ui/pz1218/{pz.js,pz.css}. lv_1217.py 뒤에 실행."""
import sys,os,re
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'pz1218')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for pat in [r'<script id="pz1218">.*?</script>\n?',r'<style id="pz1218css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
js=open(os.path.join(D,'pz.js'),encoding='utf-8').read()
s=s.rstrip('\n')+'\n<style id="pz1218css">'+open(os.path.join(D,'pz.css'),encoding='utf-8').read()+'</style>\n<script id="pz1218">'+js+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok pz1218',len(js))
