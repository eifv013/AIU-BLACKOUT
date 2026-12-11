"""2026-12-11 사용자: 컴버션 범위 줄이기, 채찍 휘두름에 빛 넣기, 채찍 지나간 바닥 불씨(f9tongue) 다시.
- 컴버션 5차(wCombust) 범위 170/215/265 → 120/150/185
- R.wLash: 휘두르는 궤적을 따라 불빛(앞쪽 끝은 흰 빛)
- 채찍 여파(linger) 바닥 불: f9tongue → window.__fdTongue(fu3_draft.js: 칠한 불꽃 + 바닥 달아오름 + 연기, 불티). 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
def rep(a,b):
    global s,n
    if b in s:return
    assert s.count(a)==1,(s.count(a),a[:60]);s=s.replace(a,b);n+=1
rep("wCombust(170,10,1.35,1)},","wCombust(120,10,1.35,1)},")
rep("wCombust(215,14,1.55,1.1,{span:.5})},","wCombust(150,14,1.55,1.1,{span:.5})},")
rep("const P=wCombust(265,22,1.75,1.25,{span:.6,big:1});","const P=wCombust(185,22,1.75,1.25,{span:.6,big:1});")
rep("if(t<T+.05)drawSlash(c,SQ_W(),x,y,R0*.985,o.ang,kk,(1-clamp((t-T)/.05,0,1))*.32,0,dir)}",
    "if(t<T+.05)drawSlash(c,SQ_W(),x,y,R0*.985,o.ang,kk,(1-clamp((t-T)/.05,0,1))*.32,0,dir);/*WHIPLIGHT1211*/c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const u=(i+.5)/7;if(u>kk)break;const a=o.ang+dir*sp*(u*2-1)*.92;glow(c,FLC.mid,x+Math.cos(a)*R0*.93,y+Math.sin(a)*R0*.93,R0*.34*K,.3*fade)}if(kk<1){const ha=o.ang+dir*sp*(kk*2-1)*.92;glow(c,'#fff0d0',x+Math.cos(ha)*R0*.95,y+Math.sin(ha)*R0*.95,R0*.24*K,.75);glow(c,FLC.mid,x+Math.cos(ha)*R0*.95,y+Math.sin(ha)*R0*.95,R0*.5*K,.4)}}")
rep("for(const f of o.kit.fl)add({k:'f9tongue',x:x+f.x,y:y+f.y+4,h:(22+20*K)*f.s*L,dur:.6+.15*L,delay:T*f.u+.02,seed:f.v,t:3})}",
    "for(const f of o.kit.fl){if(window.__fdTongue)window.__fdTongue(x+f.x,y+f.y+4,(22+20*K)*f.s*L,T*f.u+.02);else add({k:'f9tongue',x:x+f.x,y:y+f.y+4,h:(22+20*K)*f.s*L,dur:.6+.15*L,delay:T*f.u+.02,seed:f.v,t:3})}}")
open(P,'w',encoding='utf-8').write(s);print('ok',n)
