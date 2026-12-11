"""2026-12-11 사용자: 회복은 전부 초당 표시(예전 지시). 레벨업 '자가 재생' 비교 '분당 회복', 상태 창 '자연 회복 N / 60 HP/분' → 초당. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
for a,b in [("regen:['분당 회복',p.itemRegen*60,(p.itemRegen+.1)*60,n=>fmt(n)+' HP']","regen:['초당 회복',p.itemRegen,p.itemRegen+.1,n=>(Math.round(n*10)/10).toFixed(1)+' HP']"),
            ("['자연 회복',Math.round(currentRegen()*60)+' / 60 HP/분']","['자연 회복','초당 '+(Math.round(currentRegen()*10)/10).toFixed(1)+' HP']")]:
    if b in s:continue
    assert s.count(a)==1,a[:40];s=s.replace(a,b);n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
