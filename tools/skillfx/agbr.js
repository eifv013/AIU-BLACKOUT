/* ===== 요원 전용 스킬 갈래 연출 시안 1묶음(2026-12-09, 실험실 전용) =====
   베스퍼, 레퀴엠, 저지 갈래 3개씩. 요원 전용 스킬마다 성격이 달라서 갈래도 그 요원 스킬에서 갈라져 나옴(무기 계열 갈래를 같이 쓰지 않음)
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

/* ---------- 베스퍼 황혼의 영역: 특수탄 → 황혼 장막(감속) ---------- */
// 공통: 황혼 장막 한 덩이(장판 + 노을빛과 보랏빛 연기)
const dusk=(x,y,R,dl,T,seed)=>{add({k:'sgField',x,y,r:R,dur:T,delay:dl,seed,c1:'#8a6bd8',c2:'#ffb08a',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3});
  for(let k=0;k<6;k++){const an=k/6*TAU+seed;kS(k%2?'smoke_07':'smoke_08',k%3?'#7a55c8':'#d88a6a',x+Math.cos(an)*R*.45,y+Math.sin(an)*R*.36,R*.95,dl+k*.02,T,{ground:1,a:.45,s0:R*.3,s1:R*.95,spin:.4,ang:an,fin:.25,fout:.6,vx:Math.cos(an+1.57)*16,vy:Math.sin(an+1.57)*12,drag:.5})}};
const star=(x,y,dl,K,P,big)=>{add({k:'kStreak',x,y,ps:[{x:x-70,y:y-230,vx:360,vy:1150,d:dl,T:.2,L:big?120:90,k:.12,w:big?4:3.2,col:'#ffd8f0',g:0,dr:0}],dur:dl+.3,t:3});kS('flare_01','#ffe2c8',x,y,big?120:80,dl+.2,.16,{s0:20});kSpray(x,y,big?14:7,-Math.PI/2,1.4,big?360:260,'#e2ccff',dl+.2,{life:.25,L:18});kAreaHit(x,y,(big?60:36)*K,dl+.2,(big?40:14)*P,'#e2ccff',big?10:0)};
// 1 롱 나이트: 장막이 훨씬 넓고 오래 남고, 머무는 내내 저녁별이 쉬지 않고 쏟아짐(자리 지키기형)
F.v1=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgNear(340,1)[0]||{x:p.x,y:p.y-170,hp:0};const a=Math.atan2(t.y-p.y,t.x-p.x),hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.25,mcol:'#ffc39a',L:130,w:3}),R=(140+12*lv)*K,T=3+.4*lv,tx=t.x,ty=t.y;
  kS('flare_01','#ffffff',tx,ty-6,150,hi,.2,{s0:30});dusk(tx,ty,R,hi+.1,T,1);dusk(tx+R*.35,ty-R*.15,R*.6,hi+.3,T-.3,3);dusk(tx-R*.35,ty+R*.15,R*.6,hi+.4,T-.4,5);
  if(t.hp>0)kDmg(t,hi,60*P,'#e2ccff',p.x,p.y,10);
  for(let k=0;k<6;k++)add({k:'kLater',dur:.05,delay:hi+.3+k*T/6,fn:()=>live().filter(e=>Math.hypot(e.x-tx,e.y-ty)<R).forEach(e=>{try{applySlow(e,1)}catch(_){}}),t:3});
  const n=[10,12,15,18][lv-1];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.8;star(tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.75,hi+.5+k*(T-.9)/n,K,P,false)}};
// 2 더스크폴: 장막이 펼쳐졌다가 가운데로 빨려 들며 적을 끌어모음 → 모인 자리에 큰 저녁별 하나가 떨어져 터짐(모아서 한 방형)
F.v2=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgNear(300,1)[0]||{x:p.x,y:p.y-170,hp:0};const a=Math.atan2(t.y-p.y,t.x-p.x),hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.25,mcol:'#ffc39a',L:130,w:3}),R=(130+10*lv)*K,tx=t.x,ty=t.y,C=hi+.9;
  dusk(tx,ty,R,hi+.05,1.1,2);
  for(let k=0;k<12;k++){const an=k/12*TAU,r=R*.9;kS(k%2?'smoke_07':'smoke_08',k%3?'#7a55c8':'#d88a6a',tx+Math.cos(an)*r,ty+Math.sin(an)*r*.75,R*.7,hi+.25,.75,{ground:1,a:.5,s0:R*.6,s1:R*.2,vx:-Math.cos(an)*r*1.2,vy:-Math.sin(an)*r*.9,drag:0,fin:.2,fout:.3,spin:1.2})}
  for(let k=0;k<14;k++){const an=rnd(0,TAU),r=rnd(.6,1)*R;kS('flare_01','#ffe2c8',tx+Math.cos(an)*r,ty+Math.sin(an)*r*.75-6,18,hi+.3+k*.02,.6,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.2,drag:0,rot:false})}
  add({k:'kLater',dur:.05,delay:hi+.35,fn:()=>live().filter(e=>e.type!=='boss'&&Math.hypot(e.x-tx,e.y-ty)<R*1.05).forEach(e=>{const d=Math.hypot(e.x-tx,e.y-ty);if(d>20)kHitD(e,e.x+(e.x-tx),e.y+(e.y-ty),Math.min(d-18,120),0,0,'#e2ccff')}),t:3});
  star(tx,ty,C-.2,K*1.6,P*2,true);kS('scorch_01','#c9a6ff',tx,ty-6,220*K,C,.5,{core:.55,s0:40});kS('flare_01','#ffffff',tx,ty-6,220,C,.2,{s0:40});kSpray(tx,ty-6,24,0,Math.PI,500,'#ffd8c0',C,{life:.4,L:34});
  dusk(tx,ty,R*.6,C+.05,1.2,4);kAreaHit(tx,ty,R*.7,C,70*P,'#e2ccff',20);add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(42)},t:3})};
// 3 애프터글로우: 특수탄을 여러 적에게 나눠 쏴서 적마다 작은 장막이 피어남 → 장막들이 같이 숨 쉬듯 두 번 빛나며 안의 적을 태움(여럿 묶기형)
F.v3=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),n=[3,4,5,6][lv-1],ts=sgNear(340,n);if(!ts.length)return;const R=(56+5*lv)*K,spots=[];
  ts.forEach((e,i)=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x,e.y-8,'#e2ccff',i*.1,{s:.95,mcol:'#ffc39a',L:110,w:2.6});kS('flare_01','#ffffff',e.x,e.y-6,100,hi,.16,{s0:24});kDmg(e,hi,30*P,'#e2ccff',p.x,p.y,6);dusk(e.x,e.y,R,hi+.05,2.2,i*1.3);spots.push({x:e.x,y:e.y,d:hi})});
  const T0=n*.1+.55;[0,.6].forEach((dd,j)=>spots.forEach((s,i)=>{const d=T0+dd+i*.02;kS('flare_01','#ffc39a',s.x,s.y-4,R*2.2,d,.35,{s0:R*.6,a:.55,fin:.3,fout:.6});for(let k=0;k<6;k++){const an=rnd(0,TAU);kS('flare_01','#ffe2c8',s.x+Math.cos(an)*R*.6,s.y+Math.sin(an)*R*.45,14,d,.45,{vy:-rnd(40,90),drag:1,rot:false})}
    kAreaHit(s.x,s.y,R,d,(j?26:18)*P,'#e2ccff',0);add({k:'kLater',dur:.05,delay:d,fn:()=>{try{live().filter(e=>Math.hypot(e.x-s.x,e.y-s.y)<R).forEach(e=>applySlow(e,1))}catch(_){}},t:3})}));add({k:'kLater',dur:.05,delay:T0+.6,fn:()=>hitStopFx(24),t:3})};

/* ---------- 레퀴엠: 깃털과 관통 빛줄기 ---------- */
// 깃털 흩날림(맞은 자리)
const feathers=(x,y,n,K,dl,ang,spread)=>{const bf=[];for(let k=0;k<n;k++){const an=(ang??-Math.PI/2)+(spread??3.2)*(k/(n-1||1)-.5)+rnd(-.2,.2),v=rnd(100,190);bf.push({x,y:y-20,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7-70,d:dl,T:rnd(1.1,1.7),sz:rnd(20,28)*K,rot:rnd(-1.7,1.7),ph:rnd(0,6)})}add({k:'rqFeather',x,y,ps:bf,dur:dl+1.8,t:3})};
// 4 레이븐: 한 발로 표적을 꿰뚫으면 표식이 터지며 검은 깃털들이 주변 적에게 날아가 꽂힘 → 꽂힌 적마다 다시 터져 깃털이 한 번 더 퍼짐(번지는 표식형)
const featherTo=(x,y,e,dl,T,K)=>add({k:'kFeather',x,y,ps:[{x,y:y-20,tx:e.x,ty:e.y-18,d:dl,T,sz:20*K,rot:Math.atan2(e.y-y,e.x-x)+1.57,spin:0,ph:rnd(0,6)}],dur:dl+T+.05,t:3});
const rqPop=(e,dl,K,P,dmg,big)=>{kS('flare_01','#ffffff',e.x,e.y-12,big?150:110,dl,.16,{s0:26});kS('scorch_01','#9a4aff',e.x,e.y-10,(big?190:130)*K,dl,.45,{core:.65,s0:26,follow:e});kS('smoke_04','#241830',e.x,e.y-8,60,dl+.02,.7,{blend:'source-over',a:.45,s1:big?150:110,vy:-24});feathers(e.x,e.y,big?10:5,K,dl);kDmg(e,dl,dmg,'#d8b0ff',e.x,e.y-40,big?16:8)};
F.r1=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0];if(!t)return;const F0=.3,H=F0+.05;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:58*K,L:Math.hypot(t.x-p.x,t.y-p.y)+60,lv,pierce:[],dur:F0+1.1,t:3});rqPop(t,H,K,P,140*P,true);add({k:'kLater',dur:.05,delay:H,fn:()=>{fuShake(1);hitStopFx(38)},t:3});
  const used=new Set([t]),g1=live().filter(e=>!used.has(e)&&Math.hypot(e.x-t.x,e.y-t.y)<190).sort((a1,b1)=>Math.hypot(a1.x-t.x,a1.y-t.y)-Math.hypot(b1.x-t.x,b1.y-t.y)).slice(0,[3,4,5,6][lv-1]);g1.forEach(e=>used.add(e));
  g1.forEach((e,i)=>{const T=.28+i*.03;featherTo(t.x,t.y,e,H+.04,T,K);rqPop(e,H+.04+T,K,P,60*P,false);
    if(lv>=2){const e2=live().filter(x=>!used.has(x)&&Math.hypot(x.x-e.x,x.y-e.y)<150).sort((a1,b1)=>Math.hypot(a1.x-e.x,a1.y-e.y)-Math.hypot(b1.x-e.x,b1.y-e.y))[0];if(e2){used.add(e2);const d2=H+.04+T+.06;featherTo(e.x,e.y,e2,d2,.26,K*.9);rqPop(e2,d2+.26,K*.9,P,40*P,false)}}})};
// 5 라스트 노트: 가장 센 적 하나를 오래 겨눔(검은 깃털이 표적으로 빨려 들며 표식이 짙어짐) → 굵은 한 발이 화면 끝까지 꿰뚫음 → 표적에서 깃털 폭풍, 줄 위의 적이 차례로 터짐
F.r2=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(360,1)[0];if(!t)return;const F0=.62,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang);
  const line=live().filter(e=>{if(e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<640&&Math.abs(-vx*sa+vy*ca)<(34+6*lv)*K});
  const cf=[];for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(110,170)*K;cf.push({x:t.x+Math.cos(an)*r,y:t.y-20+Math.sin(an)*r*.7,vx:-Math.cos(an)*r*2.1,vy:-Math.sin(an)*r*1.5,d:k*.025,T:F0-k*.02,sz:rnd(16,24)*K,rot:an+1.57,ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:cf,dur:F0+.1,t:3});
  kS('circle_05','#5a1aa0',t.x,t.y,120*K,0,F0+.1,{follow:t,ground:1,sy:.5,a:.55,s0:200*K,s1:60*K,fin:.6,fout:.1});
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K:K*1.35,r:92*K,L:Math.min(1000,Math.hypot(t.x-p.x,t.y-p.y)+640),lv:4,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:.04+Math.hypot(e.x-t.x,e.y-t.y)/3000})),dur:F0+1.3,t:3});
  const H=F0+.05;kDmg(t,H,300*P,'#d8b0ff',p.x,p.y,30);line.forEach(e=>kDmg(e,H+Math.hypot(e.x-t.x,e.y-t.y)/3000,80*P,'#d8b0ff',p.x,p.y,16));
  feathers(t.x,t.y,14,K*1.15,H,ang,3.6);kS('scorch_01','#9a4aff',t.x,t.y-8,260*K,H,.6,{core:.7,s0:40});for(let k=0;k<5;k++){const an=ang+rnd(-.9,.9);kS('smoke_04','#241830',t.x,t.y-8,70,H+k*.02,.9,{blend:'source-over',a:.45,s1:150,vx:Math.cos(an)*120,vy:Math.sin(an)*90-20})}
  add({k:'kLater',dur:.05,delay:H,fn:()=>{fuShake(1);hitStopFx(55)},t:3})};
// 6 엘레지: 한 발로 표적을 꿰뚫은 뒤, 하늘에서 검은 깃털이 장송곡처럼 천천히 쏟아지며 표적 주변을 계속 벰 → 마지막에 깃털이 한데 모여 검게 터짐(장판 지속형)
F.r3=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0];if(!t)return;const F0=.3,H=F0+.05,R=(110+10*lv)*K,T=2+.3*lv,tx=t.x,ty=t.y;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:58*K,L:Math.hypot(t.x-p.x,t.y-p.y)+60,lv,pierce:[],dur:F0+1.1,t:3});kDmg(t,H,120*P,'#d8b0ff',p.x,p.y,14);
  kS('circle_05','#3a1060',tx,ty,R*2.2,H,T,{ground:1,blend:'source-over',a:.35,sy:.55,s0:R,fin:.2,fout:.3});kS('smoke_08','#2a1838',tx,ty,R*2,H+.05,T,{ground:1,blend:'source-over',a:.4,s0:R*.8,spin:.2,fin:.25,fout:.4});
  const n=[40,48,56,66][lv-1],ps=[];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R;ps.push({x:tx+Math.cos(an)*rr+rnd(-30,30),y:ty+Math.sin(an)*rr*.7-rnd(120,200),vx:rnd(-40,40),vy:rnd(200,260),d:H+.05+k*(T-.5)/n,T:rnd(.9,1.2),sz:rnd(26,36)*K,rot:rnd(-1,1),ph:rnd(0,6)})}for(let k=0;k<Math.round(n/3);k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.9,x=tx+Math.cos(an)*rr,y=ty+Math.sin(an)*rr*.65,d=H+.6+k*(T-.6)/(n/3);kS('flare_01','#b07aff',x,y-6,50,d,.18,{s0:14,a:.8});kS('smoke_04','#2a1838',x,y-4,40,d,.5,{blend:'source-over',a:.4,s1:70,vy:-20})}add({k:'rqFeather',x:tx,y:ty,ps,dur:H+T+1.5,t:3});
  const ticks=Math.round(T/.4);for(let k=0;k<ticks;k++){const d=H+.4+k*.4;kAreaHit(tx,ty,R,d,12*P,'#c8a0ff',0);if(k%2===0)kS('flare_01','#9a5cff',tx+rnd(-R*.5,R*.5),ty+rnd(-R*.3,R*.3),60,d,.2,{a:.6,s0:20})}
  const E=H+T;for(let k=0;k<14;k++){const an=k/14*TAU;kS('flare_01','#c8a0ff',tx+Math.cos(an)*R*.9,ty+Math.sin(an)*R*.6,22,E-.25,.25,{vx:-Math.cos(an)*R*3.4,vy:-Math.sin(an)*R*2.2,drag:0,rot:false})}
  kS('flare_01','#ffffff',tx,ty-10,170,E,.18,{s0:40});kS('scorch_01','#9a4aff',tx,ty-8,230*K,E,.5,{core:.65,s0:40});feathers(tx,ty,14,K,E);kAreaHit(tx,ty,R*.8,E,60*P,'#c8a0ff',18);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};

/* ---------- 저지: 금빛 벼락 ---------- */
// 7 센텐스: 연사로 표적들에게 금빛 낙인을 하나씩 쌓음(맞을 때마다 표적 위 낙인 빛이 커짐) → 낙인 3개가 찬 적부터 차례로 판결 벼락(쌓아서 터뜨리는형)
F.j1=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),ts=sgTop(380,[2,3,3,4][lv-1]);if(!ts.length)return;const dt=.08,pts=[],cnt=new Map();let k=0,last=0;
  for(let r=0;r<3;r++)ts.forEach(e=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x+rnd(-4,4),e.y-8,'#ffe2a0',.1+k*dt,{s:.85,mcol:'#ffd27a',L:100,w:2.6});k++;const c=(cnt.get(e)||0)+1;cnt.set(e,c);
    kS('muzzle_02','#ffd27a',e.x,e.y-8,50,hi,.12,{s0:18,ang:a+Math.PI/2,anc:.85,core:.5});kDmg(e,hi,16*P,'#ffe2a0',p.x,p.y,4);
    kS('circle_05','#ffd27a',e.x,e.y-(e.r||10)-26,14+c*7,hi,c<3?.6:.25,{follow:e,a:.75,core:.6,fin:.05,fout:.2});kSpray(e.x,e.y-(e.r||10)-26,4+c*2,-Math.PI/2,Math.PI,200,'#ffe2a0',hi,{life:.25,L:12});
    if(c===3){pts.push({e,x:e.x,y:e.y,t:hi+.12,s:1,br:50*K,big:true});kAreaHit(e.x,e.y,(64+6*lv)*K,hi+.12,56*P,'#ffcf6a',20);last=hi+.12}});
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.1,K,lv,seed:7,dur:last+1.05,t:3})};
// 8 버딕트: 가장 센 적 하나에 선고(금빛 빛줄기가 오래 내려와 짙어지고 빛 티끌이 모임) → 아주 큰 판결 벼락 한 번 → 둘레를 따라 여진 벼락이 차례로 돎
F.j2=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),e=sgNear(320,1)[0];if(!e)return;const C=.7,pts=[];
  kS('trace_05','#ffcf6a',e.x,e.y-6,360*K,0,C+.05,{follow:e,ang:Math.PI,anc:.06,sx:.7,a:.45,fin:.5,fout:.1,s0:140*K});
  for(let k=0;k<14;k++){const an=rnd(0,TAU),r=rnd(60,110)*K;kS('circle_05','#ffe2a0',e.x+Math.cos(an)*r,e.y-10+Math.sin(an)*r*.6,rnd(7,10),k*.04,C-k*.04,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.1,drag:0,core:.6,a:.9,fout:.1})}
  pts.push({e,x:e.x,y:e.y,t:C,s:1.6,br:84*K,big:true});kAreaHit(e.x,e.y,(90+8*lv)*K,C,150*P,'#ffcf6a',28);
  const n=[5,6,7,8][lv-1],R=(78+6*lv)*K;for(let k=0;k<n;k++){const an=k/n*TAU-Math.PI/2,x=e.x+Math.cos(an)*R,y=e.y+Math.sin(an)*R*.7,tt=C+.3+k*.07;pts.push({e:null,x,y,t:tt,s:.7,br:30*K});kAreaHit(x,y,36*K,tt,22*P,'#ffcf6a',8)}
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.3,K,lv,seed:13,dur:C+.3+n*.07+1.05,t:3})};
// 9 둠즈데이: 가장 센 적 자리에 금빛 심판의 장이 열림(바닥이 금빛으로 달아오름) → 장 안에 금빛 벼락이 비처럼 계속 떨어짐 → 마지막 큰 판결 벼락(장판 지속형)
F.j3=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),e0=sgNear(300,1)[0];if(!e0)return;const R=(120+10*lv)*K,T=1.8+.25*lv,tx=e0.x,ty=e0.y,pts=[];
  kS('circle_05','#ffcf6a',tx,ty,R*2.3,0,T+.6,{ground:1,a:.32,sy:.55,s0:R*.6,fin:.25,fout:.3});kS('scorch_02','#ffb43a',tx,ty,R*1.8,.1,T+.4,{ground:1,a:.25,sy:.5,s0:R,fin:.3,fout:.3});
  for(let k=0;k<16;k++)kS('circle_05','#ffe2a0',tx+rnd(-R,R),ty+rnd(-R*.6,R*.6),rnd(6,9),rnd(0,T),.8,{vy:-rnd(30,70),drag:.5,core:.6,a:.8,fin:.2,fout:.4});
  const n=[8,10,12,15][lv-1];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.85,x=tx+Math.cos(an)*rr,y=ty+Math.sin(an)*rr*.65,tt=.3+k*(T-.4)/n;pts.push({e:null,x,y,t:tt,s:.6,br:28*K});kAreaHit(x,y,34*K,tt,16*P,'#ffcf6a',4)}
  const FN=T+.2;pts.push({e:e0,x:tx,y:ty,t:FN,s:1.3,br:70*K,big:true});kAreaHit(tx,ty,R*.75,FN,70*P,'#ffcf6a',24);
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.2,K,lv,seed:21,dur:FN+1.05,t:3})};
window.__agBr=F;
})();
