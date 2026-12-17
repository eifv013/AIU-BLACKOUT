"""추가 타격 표시(보조 고리)의 흰 끊긴 고리 무늬를 뺌 → 스킬 색의 옅은 띠만 (2026-12-17 TEST, 멱등). 사용자: 탐지 파동 쓰면 가운데에 흰색이 자꾸 나옴"""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
O="R.echo2=(c,o,q)=>{c.globalCompositeOperation='lighter';img(c,sRipple('#aab4ff'),o.x,o.y,o.r*(.4+.7*ease(q)),.35*(1-q),q*2)};"
N="R.echo2=(c,o,q)=>{/*SECRING1217 흰 고리 무늬 뺌*/c.globalCompositeOperation='lighter';band(c,o.x,o.y,o.r*(.4+.7*ease(q)),o.r*.2,o.color||'#aab4ff',.12*(1-q),0)};"
if N in s:print('already')
else:
    assert s.count(O)==1;s=s.replace(O,N);open(P,'w',encoding='utf-8').write(s);print('ok secring')
