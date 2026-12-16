"""숙련 보상 팝업: 빈 화면(팝업 바깥 어디든) 누르면 닫힘 (2026-12-16, 멱등, TEST). 예전엔 왼쪽 바깥만 닫혔음"""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
a="pop.onclick=e=>{if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left)pop.close()};"
b="pop.onclick=e=>{if(e.target!==pop)return;const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()};/*MCLOSE1216*/"
if a in s:s=s.replace(a,b)
elif 'MCLOSE1216' not in s:sys.exit('못 찾음')
open(P,'w',encoding='utf-8').write(s);print('ok')
