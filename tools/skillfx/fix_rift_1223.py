#!/usr/bin/env python3
"""차원 검격(기본, rift) 손질 2026-12-23 — 멱등.
1) 칼날이 요원, 몬스터 아래에 깔려 보이던 것: 칼날(slLine)만 개체 위 차례에 그림(다른 스킬 층은 그대로).
2) 타격감: 베인 적마다 짧고 밝은 칼자국 + 칼날 방향으로 튀는 불티, 시전당 짧은 멈칫 1회.
3) 몬스터 피격 번쩍임이 12-14 새 몬스터 그리기 뒤로 약해진 것(덧칠 62%)을 예전 흰 프레임 수준으로."""
import re, pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'docs/test/index.html'
s = P.read_text(encoding='utf8')
A = 'c.globalAlpha*=hit*.62;fieldMotion121.creature(c,e,s,size,active)'
B = 'c.globalAlpha*=Math.min(1,hit*1.3)/*HITFLASH1223*/;fieldMotion121.creature(c,e,s,size,active)'
if 'HITFLASH1223' not in s:
    assert s.count(A) == 1, s.count(A); s = s.replace(A, B)
JS = r"""(()=>{const SK=window.AIU_SKILL_FX;if(!SK||!SK.R||SK.__rift1223)return;SK.__rift1223=1;const R=SK.R,rnd=(a,b)=>a+Math.random()*(b-a);
// 1) 칼날을 개체 위에: top 표시가 붙은 칼날은 아래 차례에서 건너뛰고, 개체를 다 그린 뒤 같은 좌표로 그림
const sl0=R.slLine;R.slLine=(c,o,q,age)=>{if(o.top&&!SK.__top)return;return sl0(c,o,q,age)};
if(typeof drawFieldActors==='function'){const oa=drawFieldActors;drawFieldActors=function(){const r=oa.apply(this,arguments);try{if(p&&SK.list.some(o=>o.top)){const c=ctx;c.save();SK.__top=1;for(const o of SK.list){if(!o.top)continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||age>o.dur)continue;c.save();try{sl0(c,o,age/o.dur,age)}catch(_){}c.restore()}SK.__top=0;c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore()}}catch(e){SK.__top=0}return r}}
// 2) 타격감
const fx0=window.__fdxRift;if(typeof fx0!=='function')return;let lastStop=0;
window.__fdxRift=o=>{const first=!o._fx,n0=SK.list.length,ret=fx0(o);if(!first)return ret;try{const mine=SK.list.slice(n0).filter(q=>q.k==='slLine');if(!mine.length)return ret;for(const q of mine)q.top=1;
 const Lr=mine[0].L,hit=[];for(let i=0;i<o.cuts.length;i++){const k=o.cuts[i],q=mine[i]||mine[0],ca=Math.cos(k.a),sa=Math.sin(k.a),half=q.len/2;
  for(const e of enemies){if(!(e.hp>0)||hit.length>=12||hit.some(h=>h.e===e))continue;const dx=e.x-q.x,dy=e.y-q.y,al=dx*ca+dy*sa,pr=Math.abs(-dx*sa+dy*ca);if(Math.hypot(e.x-o.x,e.y-o.y)>o.r+(e.r||10))continue;if(o.cuts.length>1&&pr>(e.r||10)+q.th*2.2&&i<o.cuts.length-1)continue;hit.push({e,k,ca,sa,al})}}
 for(const h of hit){const e=h.e,r=e.r||10,dl=(h.k.dl||0)+.03+Math.min(.05,Math.abs(h.al)*.0002),a2=h.k.a+rnd(-.45,.45);
  SK.add({k:'slLine',x:e.x,y:e.y-r*.25,ang:a2,len:r*4.6,th:Math.max(7,r*.55),L:Lr,v:(Math.random()*3)|0,T:.035,hold:.05,fo:.13,dur:.24,delay:dl,t:3,top:1});
  if(R.kStreak){const dir=h.k.a+(Math.random()<.5?0:Math.PI);SK.add({k:'kStreak',x:e.x,y:e.y,ps:Array.from({length:5},()=>{const a=dir+rnd(-.5,.5),s=rnd(140,330);return {x:e.x+rnd(-3,3),y:e.y-r*.25+rnd(-3,3),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.85,d:dl+rnd(0,.02),T:rnd(.12,.24),L:26,k:.06,w:2,col:Math.random()<.4?'#ffffff':'#d9b3ff',g:0,dr:5}}),dur:dl+.4,t:3})}}
 if(hit.length){const F=window.AIU_COMBAT_FX,t=performance.now();if(F&&t-lastStop>450){lastStop=t;F.stopUntil=Math.max(F.stopUntil||0,t+26)}}}catch(_){}return ret}})();"""
TAG = '<script id="rift1223">'
s = re.sub(r'<script id="rift1223">.*?</script>\n?', '', s, flags=re.S)
s = s.rstrip('\n') + '\n' + TAG + JS + '</script>\n'
P.write_text(s, encoding='utf8'); print('ok rift1223')
