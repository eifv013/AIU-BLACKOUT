"""2026-12-11 사용자: 보급 상자 먹었을 때 화면 연출이 사라짐.
원인: 12-10 보급 상자 보상을 보급물자로 바꾸면서(apply_supply_rewards.py) crateFx 호출이 빠짐.
수정: 보급물자 보급 상자 전용 연출(금빛 가장자리 빛 + 금빛 알갱이 세 번 퍼짐 + 짧은 진동)을 줍는 순간 띄움. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
a="burst(p.x,p.y,'#e8c783',18,200);crateFloats.push({text:label,t0:performance.now()});p.itemNotice='보급 상자 / '+label;"
b="burst(p.x,p.y,'#e8c783',18,200);try{crateFx('supply')}catch(_){}crateFloats.push({text:label,t0:performance.now()});p.itemNotice='보급 상자 / '+label;"
if b not in s:
    assert s.count(a)==1;s=s.replace(a,b);n+=1
c=" if(k==='heal'){crateFlash("
d=" if(k==='supply'){crateFlash('radial-gradient(ellipse at center,transparent 48%,rgba(255,200,110,.42) 100%)',750);for(let i=0;i<3;i++)setTimeout(()=>{if(p)burst(p.x,p.y,i%2?'#fff1c8':'#ffcf70',18,170+i*80)},i*110);deviceVibrate([25])}\n else if(k==='heal'){crateFlash("
if "k==='supply'" not in s:
    assert s.count(c)==1;s=s.replace(c,d);n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
