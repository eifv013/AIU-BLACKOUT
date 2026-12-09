/* ===== 요원 전용 스킬 갈래 연출 시안 1묶음(2026-12-09, 실험실 전용) =====
   베스퍼, 레퀴엠, 저지 x 정밀 사격 계열 갈래 3개(도탄 사격, 조준 저격, 연발 저격)
   원칙
   - 같은 요원의 기본 스킬 부품(승인된 그림)을 쓰되, 갈래의 동작(튕김 / 모아서 한 발 / 연사)이 연출의 뼈대가 되게
   - 같은 갈래라도 요원마다 생김새가 다르게(베스퍼 황혼 장막, 레퀴엠 깃털과 관통 빛줄기, 저지 금빛 벼락)
   - 선 고리, 화면 어둡게 하기 없음. 흔들림 1 이하
   - 피해는 시안 확인용(기본 스킬과 같은 크기) */
(function(){
const AG=id=>{try{const i=AGENTS.findIndex(a=>a.id===id);if(i>=0)agentIndex=i}catch(_){}};
const live=()=>enemies.filter(e=>e.hp>0);
// 튕길 다음 적: 아직 안 맞은 적 중 가장 가까운 적(범위 R)
function hops(first,n,R){const out=[first],used=new Set([first]);let cur=first;for(let i=1;i<n;i++){const nx=live().filter(e=>!used.has(e)&&Math.hypot(e.x-cur.x,e.y-cur.y)<R).sort((a,b)=>Math.hypot(a.x-cur.x,a.y-cur.y)-Math.hypot(b.x-cur.x,b.y-cur.y))[0];if(!nx)break;out.push(nx);used.add(nx);cur=nx}return out}
const fanTargets=(n,R)=>sgNear(R,n);
const F={};

/* ---------- 베스퍼: 황혼 장막 ---------- */
// 1 도탄 사격(황혼 도탄): 노을빛 특수탄이 적에서 적으로 튐 → 맞은 자리마다 작은 황혼 장막이 깔려 감속 → 마지막 적에서 저녁별이 터짐
F.v1=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgNear(340,1)[0];if(!t)return;const hs=hops(t,[3,4,5,6][lv-1],170),a=Math.atan2(t.y-p.y,t.x-p.x);
  let hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.15,mcol:'#ffc39a',L:120,w:3});let px=t.x,py=t.y-8,T=hi;
  hs.forEach((e,i)=>{if(i){const d=Math.hypot(e.x-px,e.y-py),dt=Math.max(.06,d/2400);add({k:'kBullet',x:px,y:py,x2:e.x,y2:e.y-8,T:dt,L:90,w:3,col:'#ffc8a8',fo:.16,delay:T,t:3});T+=dt}
    const R=(40+4*lv)*K;kS('flare_01','#ffffff',e.x,e.y-8,90,T,.16,{s0:24});kSpray(e.x,e.y-8,10,0,Math.PI,320,'#e2ccff',T,{life:.28,L:22});
    add({k:'sgField',x:e.x,y:e.y,r:R,dur:1.3,delay:T,seed:5+i,c1:'#8a6bd8',c2:'#ffb08a',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3});
    for(let k=0;k<4;k++){const an=k/4*TAU+i;kS('smoke_07',k%2?'#7a55c8':'#d88a6a',e.x+Math.cos(an)*R*.4,e.y+Math.sin(an)*R*.3,R*1.1,T+.03,1.2,{ground:1,a:.42,s0:R*.3,s1:R,spin:.4,ang:an,fin:.2,fout:.6})}
    kDmg(e,T,(i?34:46)*P,'#e2ccff',px,py,6);add({k:'kLater',dur:.05,delay:T+.05,fn:()=>{try{if(e.hp>0)applySlow(e,1.3)}catch(_){}},t:3});px=e.x;py=e.y-8});
  const L=hs[hs.length-1],E=T+.12,R2=(80+8*lv)*K;
  for(let k=0;k<10;k++){const an=k/10*TAU;kS('flare_01','#ffe2c8',L.x+Math.cos(an)*R2*.8,L.y+Math.sin(an)*R2*.6-6,22,E-.05,.22,{vx:-Math.cos(an)*R2*3,vy:-Math.sin(an)*R2*2.4,drag:0,rot:false})}
  kS('flare_01','#ffffff',L.x,L.y-6,170,E+.18,.2,{s0:40});kS('scorch_01','#c9a6ff',L.x,L.y-6,160*K,E+.18,.4,{core:.5,s0:30});kSpray(L.x,L.y-6,20,0,Math.PI,440,'#ffd8c0',E+.18,{life:.4,L:30});
  kAreaHit(L.x,L.y,R2,E+.18,30*P,'#e2ccff',14);add({k:'kLater',dur:.05,delay:E+.18,fn:()=>{fuShake(1);hitStopFx(30)},t:3})};
// 2 조준 저격(이브닝 스타): 총구에 노을빛과 별빛이 모임 → 굵은 저녁별 탄 한 발이 줄을 꿰뚫음 → 탄이 지나간 길을 따라 황혼 장막 띠가 깔리고 별빛이 내려앉음
F.v2=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgTop(420,1)[0];if(!t)return;const a=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(a),sa=Math.sin(a),m=mz(a),C=.5,Lb=520;
  for(let k=0;k<10;k++){const an=rnd(0,TAU),r=rnd(40,70);kS('flare_01',k%2?'#ffc39a':'#e2ccff',m.x+Math.cos(an)*r,m.y+Math.sin(an)*r*.8,16,k*.03,C-k*.03,{vx:-Math.cos(an)*r*2.2,vy:-Math.sin(an)*r*1.8,drag:0,rot:false,fin:.3})}
  kS('flare_01','#ffd0b0',m.x,m.y,40,0,C,{s0:10,s1:70,fin:.8,fout:.1});
  const ex=m.x+ca*Lb,ey=m.y+sa*Lb*.85;add({k:'kMuzzle',x:m.x,y:m.y,a,s:60,sp:[[0,2.4],[.45,.9],[-.45,.9]],col:'#ffe2cc',dur:.1,delay:C,t:3});add({k:'kBullet',x:m.x,y:m.y,x2:ex,y2:ey,T:.08,L:420,w:7,col:'#f0d0ff',fo:.3,delay:C,t:3});
  kS('trace_01','#c9a6ff',(m.x+ex)/2,(m.y+ey)/2,Lb*1.9,C+.02,.55,{ang:a+Math.PI/2,sx:.5,core:.5,fout:.4,a:.8});kSpray(m.x,m.y,14,a,.45,600,'#ffd8c0',C,{life:.3,L:40});
  add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(42)},t:3});
  const line=live().filter(e=>{const vx=e.x-p.x,vy=e.y-p.y,al=vx*ca+vy*sa;return al>0&&al<Lb&&Math.abs(-vx*sa+vy*ca)<(30+5*lv)*K});
  line.forEach(e=>{const d=C+Math.hypot(e.x-p.x,e.y-p.y)/6500;kS('flare_01','#ffffff',e.x,e.y-8,110,d,.16,{s0:24});kDmg(e,d,(e===t?150:70)*P,'#e2ccff',p.x,p.y,16)});
  const n=[3,4,5,6][lv-1],R=(56+5*lv)*K;for(let k=0;k<n;k++){const u=(k+.7)/(n+.2),x=m.x+ca*Lb*u,y=m.y+sa*Lb*u*.85+14,d=C+.06+k*.05;
    add({k:'sgField',x,y,r:R,dur:1.8,delay:d,seed:11+k,c1:'#8a6bd8',c2:'#ffb08a',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3});kS('smoke_08',k%2?'#7a55c8':'#d88a6a',x,y,R*1.6,d,1.7,{ground:1,a:.4,s0:R*.4,s1:R*1.5,spin:.3,fin:.2,fout:.6});
    add({k:'kLater',dur:.05,delay:d+.1,fn:()=>live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).forEach(e=>{try{applySlow(e,1.8)}catch(_){}}),t:3});
    for(let j=0;j<2;j++){const dl=d+.35+j*.4+rnd(0,.15),sx=x+rnd(-R*.6,R*.6),sy=y+rnd(-R*.4,R*.4);add({k:'kStreak',x:sx,y:sy,ps:[{x:sx-60,y:sy-200,vx:300,vy:1000,d:dl,T:.2,L:80,k:.12,w:3,col:'#ffd8f0',g:0,dr:0}],dur:dl+.3,t:3});kS('flare_01','#ffe2c8',sx,sy,70,dl+.2,.14,{s0:18});kAreaHit(sx,sy,30*K,dl+.2,12*P,'#e2ccff',0)}}};
// 3 연발 저격(황혼 난사): 리볼버 패닝으로 부채꼴 적들에게 빠르게 연사(맞은 자리 별빛 낙인) → 낙인마다 저녁별이 한꺼번에 내리꽂힘
F.v3=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),n=[5,6,7,8][lv-1],ts=fanTargets(n,320);if(!ts.length)return;const dt=.065,marks=[];
  for(let k=0;k<n;k++){const e=ts[k%ts.length],a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x+rnd(-6,6),e.y-8,'#e2ccff',k*dt,{s:.8,mcol:'#ffc39a',L:80,w:2.4});
    kS('circle_05','#ffb08a',e.x,e.y-8,34*K,hi,n*dt-k*dt+.35,{follow:e,a:.6,core:.6,fin:.05,fout:.2});kSpray(e.x,e.y-8,6,0,Math.PI,260,'#ffd8c0',hi,{life:.2,L:16});kDmg(e,hi,16*P,'#e2ccff',p.x,p.y,4);marks.push(e)}
  const S=n*dt+.28;[...new Set(marks)].forEach((e,i)=>{const dl=S+i*.03,x=e.x,y=e.y;add({k:'kStreak',x,y,ps:[{x:x-80,y:y-260,vx:420,vy:1300,d:dl,T:.18,L:110,k:.12,w:3.6,col:'#ffd8f0',g:0,dr:0}],dur:dl+.3,t:3});
    kS('flare_01','#ffffff',x,y-6,160,dl+.18,.18,{s0:40});kS('scorch_01','#c9a6ff',x,y-6,150*K,dl+.18,.45,{core:.55,s0:30});kS('flare_01','#ffc39a',x,y-6,110*K,dl+.16,.3,{s0:20});kSpray(x,y-6,12,-Math.PI/2,Math.PI*.8,380,'#ffd8c0',dl+.18,{life:.3,L:24});
    for(let k=0;k<3;k++){const an=rnd(0,TAU);kS('smoke_07',k%2?'#7a55c8':'#d88a6a',x+Math.cos(an)*14,y+Math.sin(an)*10,70*K,dl+.2,.9,{ground:1,a:.38,s0:20,s1:70*K,fin:.2,fout:.6})}
    kAreaHit(x,y,(40+4*lv)*K,dl+.18,24*P,'#e2ccff',8)});add({k:'kLater',dur:.05,delay:S+.18,fn:()=>{fuShake(1);hitStopFx(28)},t:3})};

/* ---------- 레퀴엠: 깃털과 관통 빛줄기 ---------- */
// 깃털 흩날림(맞은 자리)
const feathers=(x,y,n,K,dl,ang,spread)=>{const bf=[];for(let k=0;k<n;k++){const an=(ang??-Math.PI/2)+(spread??3.2)*(k/(n-1||1)-.5)+rnd(-.2,.2),v=rnd(100,190);bf.push({x,y:y-20,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7-70,d:dl,T:rnd(1.1,1.7),sz:rnd(20,28)*K,rot:rnd(-1.7,1.7),ph:rnd(0,6)})}add({k:'rqFeather',x,y,ps:bf,dur:dl+1.8,t:3})};
// 4 도탄 사격(깃털 도탄): 관통탄이 첫 표적을 뚫고 꺾여 다음 적으로, 또 꺾여 다음 적으로 → 꺾일 때마다 깃털과 보랏빛 연기가 터짐 → 마지막 적에서 깃털 소용돌이
F.r1=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0];if(!t)return;const hs=hops(t,[3,4,5,6][lv-1],230),F0=.3;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:54*K,L:Math.hypot(t.x-p.x,t.y-p.y)+40,lv,pierce:[],dur:F0+1.1,t:3});let T=F0+.05,px=t.x,py=t.y-10;
  kDmg(t,T,120*P,'#d8b0ff',p.x,p.y,18);feathers(t.x,t.y,6,K,T,Math.atan2(t.y-p.y,t.x-p.x),1.6);
  hs.slice(1).forEach((e,i)=>{const d=Math.hypot(e.x-px,e.y-py),dt=Math.max(.05,d/3000),a=Math.atan2(e.y-10-py,e.x-px);add({k:'kBullet',x:px,y:py,x2:e.x,y2:e.y-10,T:dt,L:160,w:5,col:'#c8a0ff',fo:.25,delay:T,t:3});
    kS('trace_01','#9a5cff',(px+e.x)/2,(py+e.y-10)/2,d*1.9,T+.01,.35,{ang:a+Math.PI/2,sx:.16,core:.5,fout:.35,a:.6});T+=dt;
    kS('flare_01','#ffffff',e.x,e.y-10,130,T,.16,{s0:26});kS('scorch_01','#9a4aff',e.x,e.y-8,150*K,T,.45,{follow:e,core:.7,s0:26});kS('smoke_04','#2a1c3a',e.x,e.y-8,60,T,.6,{blend:'source-over',a:.45,s1:110,vx:Math.cos(a)*50,vy:Math.sin(a)*40-20});
    feathers(e.x,e.y,5,K,T,a,1.4);kDmg(e,T,(90-8*i)*P,'#d8b0ff',px,py,12);add({k:'kLater',dur:.05,delay:T,fn:()=>hitStopFx(14),t:3});px=e.x;py=e.y-10});
  const L=hs[hs.length-1],E=T+.1,ps=[];for(let k=0;k<14;k++){const an=k/14*TAU,r=rnd(70,100)*K;ps.push({x:L.x+Math.cos(an)*r,y:L.y-20+Math.sin(an)*r*.6,vx:-Math.cos(an+1.2)*160,vy:-Math.sin(an+1.2)*110-30,d:E+k*.015,T:rnd(.9,1.3),sz:rnd(18,26)*K,rot:an,ph:rnd(0,6)})}add({k:'rqFeather',x:L.x,y:L.y,ps,dur:E+1.5,t:3});
  kS('scorch_01','#7a2ad0',L.x,L.y-6,190*K,E+.1,.5,{core:.6,s0:40});kAreaHit(L.x,L.y,(70+6*lv)*K,E+.1,40*P,'#c8a0ff',16);add({k:'kLater',dur:.05,delay:E+.1,fn:()=>{fuShake(1);hitStopFx(34)},t:3})};
// 5 조준 저격(진혼 표적): 가장 센 적 하나를 오래 겨눔(검은 깃털이 표적으로 빨려 들며 표식이 짙어짐) → 굵은 한 발이 화면 끝까지 꿰뚫음 → 표적에서 깃털 폭풍, 줄 위의 적이 차례로 터짐
F.r2=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgTop(520,1)[0];if(!t)return;const F0=.62,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang);
  const line=live().filter(e=>{if(e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<640&&Math.abs(-vx*sa+vy*ca)<(34+6*lv)*K});
  const cf=[];for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(110,170)*K;cf.push({x:t.x+Math.cos(an)*r,y:t.y-20+Math.sin(an)*r*.7,vx:-Math.cos(an)*r*2.1,vy:-Math.sin(an)*r*1.5,d:k*.025,T:F0-k*.02,sz:rnd(16,24)*K,rot:an+1.57,ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:cf,dur:F0+.1,t:3});
  kS('circle_05','#5a1aa0',t.x,t.y,120*K,0,F0+.1,{follow:t,ground:1,sy:.5,a:.55,s0:200*K,s1:60*K,fin:.6,fout:.1});
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K:K*1.35,r:92*K,L:Math.min(1000,Math.hypot(t.x-p.x,t.y-p.y)+640),lv:4,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:.04+Math.hypot(e.x-t.x,e.y-t.y)/3000})),dur:F0+1.3,t:3});
  const H=F0+.05;kDmg(t,H,300*P,'#d8b0ff',p.x,p.y,30);line.forEach(e=>kDmg(e,H+Math.hypot(e.x-t.x,e.y-t.y)/3000,80*P,'#d8b0ff',p.x,p.y,16));
  feathers(t.x,t.y,14,K*1.15,H,ang,3.6);kS('scorch_01','#9a4aff',t.x,t.y-8,260*K,H,.6,{core:.7,s0:40});for(let k=0;k<5;k++){const an=ang+rnd(-.9,.9);kS('smoke_04','#241830',t.x,t.y-8,70,H+k*.02,.9,{blend:'source-over',a:.45,s1:150,vx:Math.cos(an)*120,vy:Math.sin(an)*90-20})}
  add({k:'kLater',dur:.05,delay:H,fn:()=>{fuShake(1);hitStopFx(55)},t:3})};
// 6 연발 저격(장송 연발): 노리쇠를 당기며 서로 다른 적에게 짧게 세 발(네 발) → 발마다 탄피가 튀고, 맞은 적에게 깃털이 꽂혀 남았다가 → 마지막 발 뒤 꽂힌 깃털들이 한꺼번에 검게 터짐
F.r3=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),n=[3,3,4,4][lv-1],ts=sgNear(460,n);if(!ts.length)return;const F0=.14,gap=.24,stuck=[];
  for(let k=0;k<n;k++){const t=ts[k%ts.length],d0=k*gap,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang);
    const line=live().filter(e=>{if(e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<300&&Math.abs(-vx*sa+vy*ca)<(18+4*lv)*K}).slice(0,3);
    add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K:K*.8,r:40*K,L:Math.min(700,Math.hypot(t.x-p.x,t.y-p.y)+300),lv:1,delay:d0,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:.04})),dur:F0+.9,t:3});
    const H=d0+F0+.04;kDmg(t,H,60*P,'#d8b0ff',p.x,p.y,12);line.forEach(e=>kDmg(e,H+.04,30*P,'#d8b0ff',p.x,p.y,8));
    add({k:'kLater',dur:.05,delay:H,fn:()=>{try{const m=mz(ang);add({k:'kShell',x:m.x,y:m.y,vx:(ca>0?-1:1)*90,vy:-220,rot:0,spin:22,y0:p.y+6,dur:.6,t:3})}catch(_){}},t:3});
    if(!stuck.includes(t)){stuck.push(t);kS('circle_05','#c070ff',t.x,t.y-20,30*K,H,(n-k)*gap+.4,{follow:t,a:.7,core:.6,fin:.05,fout:.1});kS('circle_05','#7a2ad0',t.x,t.y,70*K,H,(n-k)*gap+.4,{follow:t,ground:1,sy:.5,a:.55,s0:20})}}
  const E=n*gap+F0+.35;[...new Set(stuck)].forEach((e,i)=>{const d=E+i*.05;kS('flare_01','#ffffff',e.x,e.y-12,120,d,.16,{s0:24});kS('scorch_01','#9a4aff',e.x,e.y-10,140*K,d,.4,{core:.6,s0:30,follow:e});
    feathers(e.x,e.y,8,K,d);kAreaHit(e.x,e.y,(50+5*lv)*K,d,36*P,'#c8a0ff',10)});add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(32)},t:3})};

/* ---------- 저지: 금빛 벼락 ---------- */
// 7 도탄 사격(판결 도탄): 금빛 탄이 적에서 적으로 튀며 지나간 적마다 작은 금빛 벼락이 뒤따라 내리꽂힘 → 마지막 적에게 판결 벼락
F.j1=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),t=sgTop(380,1)[0];if(!t)return;const hs=hops(t,[4,5,6,7][lv-1],180),a=Math.atan2(t.y-p.y,t.x-p.x),pts=[];
  let hi=kShot(a,t.x,t.y-8,'#ffe2a0',.12,{s:1,mcol:'#ffd27a',L:110,w:3});let T=hi,px=t.x,py=t.y-8;
  hs.forEach((e,i)=>{if(i){const d=Math.hypot(e.x-px,e.y-py),dt=Math.max(.05,d/2600);add({k:'kBullet',x:px,y:py,x2:e.x,y2:e.y-8,T:dt,L:90,w:3,col:'#ffe2a0',fo:.14,delay:T,t:3});T+=dt}
    kS('flare_01','#ffffff',e.x,e.y-8,80,T,.12,{s0:20});kSpray(e.x,e.y-8,8,0,Math.PI,300,'#ffd27a',T,{life:.22,L:16});kDmg(e,T,24*P,'#ffe2a0',px,py,4);
    pts.push({e,x:e.x,y:e.y,t:T+.14,s:.62,br:30*K});kDmg(e,T+.14,26*P,'#ffe2a0',e.x,e.y-200,4);px=e.x;py=e.y-8});
  const L=hs[hs.length-1],FN=T+.34;pts.push({e:L,x:L.x,y:L.y,t:FN,s:1.15,br:58*K,big:true});kAreaHit(L.x,L.y,(70+8*lv)*K,FN,60*P,'#ffcf6a',22);
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.12,K,lv,seed:7,dur:FN+1.05,t:3})};
// 8 조준 저격(최후 판결): 가장 센 적 하나에 선고(금빛 빛줄기가 오래 내려와 짙어지고 빛 티끌이 모임) → 아주 큰 판결 벼락 한 번 → 둘레를 따라 여진 벼락이 차례로 돎
F.j2=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),e=sgTop(420,1)[0];if(!e)return;const C=.7,pts=[];
  kS('trace_05','#ffcf6a',e.x,e.y-6,360*K,0,C+.05,{follow:e,ang:Math.PI,anc:.06,sx:.7,a:.45,fin:.5,fout:.1,s0:140*K});
  for(let k=0;k<14;k++){const an=rnd(0,TAU),r=rnd(60,110)*K;kS('circle_05','#ffe2a0',e.x+Math.cos(an)*r,e.y-10+Math.sin(an)*r*.6,rnd(7,10),k*.04,C-k*.04,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.1,drag:0,core:.6,a:.9,fout:.1})}
  pts.push({e,x:e.x,y:e.y,t:C,s:1.6,br:84*K,big:true});kAreaHit(e.x,e.y,(90+8*lv)*K,C,150*P,'#ffcf6a',28);
  const n=[5,6,7,8][lv-1],R=(78+6*lv)*K;for(let k=0;k<n;k++){const an=k/n*TAU-Math.PI/2,x=e.x+Math.cos(an)*R,y=e.y+Math.sin(an)*R*.7,tt=C+.3+k*.07;pts.push({e:null,x,y,t:tt,s:.7,br:30*K});kAreaHit(x,y,36*K,tt,22*P,'#ffcf6a',8)}
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.3,K,lv,seed:13,dur:C+.3+n*.07+1.05,t:3})};
// 9 연발 저격(심판 난사): 리볼버를 돌리며 사방의 적들에게 금빛 탄을 빠르게 쏨(하늘 벼락 없이 가로로) → 맞은 자리마다 금빛 십자 낙인이 남았다가 → 마지막 발과 함께 낙인이 한꺼번에 금빛으로 터짐
F.j3=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),n=[6,7,8,10][lv-1],ts=sgNear(330,n);if(!ts.length)return;const order=ts.slice().sort((a,b)=>Math.atan2(a.y-p.y,a.x-p.x)-Math.atan2(b.y-p.y,b.x-p.x)),dt=.06,marks=[];
  for(let k=0;k<n;k++){const e=order[k%order.length],a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x+rnd(-5,5),e.y-8,'#ffe2a0',k*dt,{s:.85,mcol:'#ffd27a',L:100,w:2.6});
    kS('muzzle_02','#ffd27a',e.x,e.y-8,60,hi,.14,{s0:20,ang:a+Math.PI/2,anc:.85,core:.5});kSpray(e.x,e.y-8,6,a,.9,300,'#ffd27a',hi,{life:.2,L:14});kDmg(e,hi,18*P,'#ffe2a0',p.x,p.y,5);
    if(!marks.includes(e)){marks.push(e);kS('scorch_03','#ffcf6a',e.x,e.y-2,46*K,hi,n*dt-k*dt+.35,{follow:e,ground:1,a:.7,sy:.55,fin:.05,fout:.15,ang:Math.PI/4})}}
  const E=n*dt+.3;marks.forEach((e,i)=>{const d=E+i*.02;kS('flare_01','#ffffff',e.x,e.y-8,130,d,.15,{s0:30});kS('scorch_02','#ffcf6a',e.x,e.y-6,130*K,d,.4,{core:.5,s0:30,a:.85});kSpray(e.x,e.y-8,14,-Math.PI/2,Math.PI,420,'#ffd27a',d,{life:.3,L:18,w:2});
    for(let k=0;k<4;k++)kS('circle_05','#ffd27a',e.x+rnd(-20,20),e.y-rnd(0,16),rnd(7,10),d+rnd(0,.06),.5,{vy:-rnd(80,160),drag:2,fout:.35,core:.6});kAreaHit(e.x,e.y,(46+4*lv)*K,d,30*P,'#ffcf6a',10)});
  add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(34)},t:3})};
window.__agBr=F;
})();
