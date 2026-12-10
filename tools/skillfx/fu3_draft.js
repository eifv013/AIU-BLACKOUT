/* ===== 2026-12-11 새 융합 연출 시안 3종 x 3안 (실험실 전용, TEST에는 넣지 않음) =====
   스칼렛 크레센트(세버 + 블러드 문), 이벤트 호라이즌(레이즈 + 싱귤러), 레이저 윈드(렌드 + 크로스컷)
   재료 두 갈래의 연출 부품으로 장면을 짬. 안마다 순서와 자리가 다름. 피해는 연출 타이밍에 맞춰 들어감 */
const FD={};
const fdT=()=>{const e=sgNear(340,1)[0];return e?{x:e.x,y:e.y,a:Math.atan2(e.y-p.y,e.x-p.x),e}:sgAim()};
const fdPull=(x,y,R,k,dl)=>add({k:'kLater',dur:.05,delay:dl,fn:()=>{for(const e of live()){if(Math.hypot(e.x-x,e.y-y)>R+(e.r||0))continue;const f=k*(e.type==='boss'?.1:e.elite?.55:1);e.x+=(x-e.x)*f;e.y+=(y-e.y)*f}},t:3});
const fdHit=(x,y,R,dl,dmg,col)=>kAH(x,y,R,dl,dmg,col,10);
const fdEnd=(fn,dl)=>add({k:'kLater',dur:.05,delay:dl,fn,t:3});
const FK=1.15,FP=1.9;

// 스칼렛 크레센트 1: 요원 위로 붉은 달이 뜸 → 앞쪽으로 붉은 다섯 번 베기 → 달이 터지며 벤 자리에 붉은 불꽃이 쏟아짐
FD.sc1=()=>{AG('reaper');const t=fdT(),K=FK,P=FP,mx=p.x,my=p.y-170*K,cx=p.x+Math.cos(t.a)*120*K,cy=p.y+Math.sin(t.a)*100*K;
 kS('flare_01','#ff2038',mx,my,230*K,0,1.3,{s0:60,a:.7,fin:.35,fout:.25});kS('circle_05','#ff4050',mx,my,95*K,.05,1.25,{s0:30,a:.85,core:.7,fin:.35,fout:.25});kS('flare_01','#ffd0d6',mx,my,80*K,.05,1.2,{s0:20,a:.8,fin:.35,fout:.25});kSpray(mx,my,10,Math.PI/2,1.2,80,'#ff6070',.2,{life:.9,L:14,g:200});
 add({k:'sever',x:p.x,y:p.y,ang:t.a,r:175*K,dur:1.05,delay:.35,t:3,color:'#ff3048',red:1,hl:'#ff8090',hl2:'#ffd0d6'});
 [0,.07,.14,.2,.25].forEach(d=>fdHit(cx,cy,120*K,.35+d,10*P,'#ff3048'));fdHit(cx,cy,140*K,.7,40*P,'#ff2038');
 const E=1.05;kS('flare_01','#ffffff',mx,my,150*K,E,.18,{s0:40});kSpray(mx,my,24,Math.PI/2,1.3,320,'#ff4050',E,{life:.9,L:22,g:500});
 for(let i=0;i<7;i++)kS('flame_01','#ff2038',cx+rnd(-90,90)*K,cy+rnd(-60,60)*K,56*K,E+.15+i*.05,.5,{anc:.9,core:.5,vy:-70});
 fdHit(cx,cy,150*K,E+.2,30*P,'#ff2038');kS('scorch_02','#2a0006',cx,cy,200*K,E+.15,1.3,{ground:1,blend:'source-over',ang:t.a,sx:1.6,sy:.4,a:.5,fin:.1,fout:.6});
 motes(cx,cy,140*K,20,['#ff2038','#ffd0d6','#ff8090'],E+.2,{T:1.1,v0:40,v1:110});fdEnd(()=>{fuShake(1);hitStopFx(30)},.7)};

// 스칼렛 크레센트 2: 낫이 요원 둘레를 두 바퀴 휘돌아 벰 → 이어서 붉은 초승달 두 개가 앞으로 엇갈려 날아가 다섯 번 가름
FD.sc2=()=>{AG('reaper');const t=fdT(),K=FK,P=FP,L=158*K,dir=Math.cos(t.a)>=0?1:-1,a0=t.a-dir*1.2,S=.6;
 add({k:'kScytheArt',L,a0,a1:a0+dir*TAU*2,T:S,d0:0,dur:S+.2,t:3});
 for(let r=0;r<2;r++){const d=r*S/2;for(let q=0;q<3;q++){const mid=a0+dir*(q+.5)*TAU/3,dq=d+S/2*q/3;kSlashA(p.x,p.y-20,mid,L*1.04,26*K,2.1,dir,'#4a000c',dq,{T:S/6,fo:.24,sy:.86,follow:p});kSlashA(p.x,p.y-20,mid,L*.92,13*K,2.1,dir,'#ff2038',dq,{T:S/6,fo:.2,sy:.86,follow:p})}fdHit(p.x,p.y,L,d+S/4,22*P,'#ff2038')}
 const E=S+.05,cx=p.x+Math.cos(t.a)*130*K,cy=p.y+Math.sin(t.a)*105*K;
 add({k:'sever',x:p.x,y:p.y,ang:t.a-.35,r:165*K,dur:1.05,delay:E,t:3,color:'#ff2038',red:1,hl:'#ff8090',hl2:'#ffd0d6'});add({k:'sever',x:p.x,y:p.y,ang:t.a+.35,r:165*K,dur:1.05,delay:E+.22,t:3,color:'#ff2038',red:1,hl:'#ff8090',hl2:'#ffd0d6'});
 for(let i=0;i<4;i++)fdHit(cx,cy,140*K,E+.1+i*.08,12*P,'#ff3048');fdHit(cx,cy,150*K,E+.45,36*P,'#ff2038');
 kSpray(cx,cy-10,22,t.a,.7,520,'#ff4050',E+.45,{life:.3,L:30});motes(cx,cy,130*K,18,['#ff2038','#ffd0d6'],E+.45,{T:1,v0:40,v1:100});fdEnd(()=>{fuShake(1);hitStopFx(34)},E+.45)};

// 스칼렛 크레센트 3: 표적 위로 붉은 달이 뜸 → 달에서 초승달 칼날이 여섯 번 쏟아져 내려 벰 → 달이 표적 자리로 떨어져 터짐
FD.sc3=()=>{AG('reaper');const t=fdT(),K=FK,P=FP,mx=t.x,my=t.y-190*K;
 kS('flare_01','#ff2038',mx,my,240*K,0,1.1,{s0:60,a:.75,fin:.3,fout:.2});kS('circle_05','#ff4050',mx,my,100*K,.05,1.05,{s0:30,a:.85,core:.7,fin:.3,fout:.2});kS('circle_05','#3a0008',t.x,t.y,260*K,0,1.6,{ground:1,blend:'source-over',sy:.5,a:.4,s0:80,fin:.3,fout:.4});
 for(let i=0;i<6;i++){const d=.3+i*.08,x=t.x+rnd(-70,70)*K,y=t.y+rnd(-40,40)*K,dr=i%2?1:-1,an=dr*.7;kSlashA(x,y-30,an-Math.PI/2,100*K,24*K,1.6,dr,'#4a000c',d,{T:.1,fo:.26,sy:.86});kSlashA(x,y-30,an-Math.PI/2,90*K,13*K,1.6,dr,'#ff2038',d,{T:.1,fo:.22,sy:.86});kSpray(x,y-20,5,Math.PI/2,.8,360,'#ff4050',d,{life:.22,L:22});fdHit(x,y,80*K,d,9*P,'#ff3048')}
 const E=.85;add({k:'sever',x:t.x,y:t.y-40,ang:Math.PI/2,r:200*K,dur:.9,delay:E-.12,t:3,color:'#ff2038',red:1,hl:'#ff8090',hl2:'#ffd0d6'});kS('flare_01','#ffffff',t.x,t.y-10,190*K,E,.2,{s0:40});kS('flare_01','#ff2038',t.x,t.y-10,260*K,E,.45,{s0:60,a:.6});kSpray(t.x,t.y-10,30,-Math.PI/2,1.5,520,'#ff4050',E,{life:.5,L:30,g:600});
 kRocks(t.x,t.y,8,320,E,{c1:'#6a3a40',c2:'#2a0a10'});fdHit(t.x,t.y,170*K,E,42*P,'#ff2038');kS('scorch_02','#2a0006',t.x,t.y,240*K,E,1.4,{ground:1,blend:'source-over',ang:0,sx:1.4,sy:.5,a:.55,fin:.1,fout:.6});
 motes(t.x,t.y,150*K,26,['#ff2038','#ffd0d6','#ff8090'],E,{T:1.2,v0:50,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(40)},E)};

// 이벤트 호라이즌 1: 표적 자리 허공에 칼자국이 벌어져 적을 빨아들임 → 칼자국 안에 검은 중력 구체가 생겨 짓누름 → 칼자국이 닫히며 한 번에 베어 터짐
FD.eh1=()=>{AG('eclipse');const t=fdT(),K=FK,P=FP,R=150*K;
 add({k:'raze',x:t.x,y:t.y,ang:t.a+Math.PI/2,r:R,hold:.9,dur:1.7,t:3,color:'#c58aff'});for(const d of [.2,.35,.5,.65])fdPull(t.x,t.y,R*1.7,.14,d);
 add({k:'singular',x:t.x,y:t.y,r:R*.75,dur:1.15,delay:.3,t:3,color:'#a599ff'});for(let i=0;i<4;i++)fdHit(t.x,t.y,R*.7,.35+i*.12,8*P,'#b48cff');
 const E=.9;fdHit(t.x,t.y,R,E,48*P,'#e6a1ff');kS('flare_01','#ffffff',t.x,t.y-8,170*K,E,.18,{s0:30});kS('flare_01','#9a6aff',t.x,t.y-8,280*K,E,.5,{s0:60,a:.55});kSpray(t.x,t.y-8,30,0,Math.PI,560,'#d8b4fe',E,{life:.35,L:34});
 motes(t.x,t.y,R,26,['#b48cff','#e6d6ff','#6a3aff'],E,{T:1.2,v0:40,v1:120});fdEnd(()=>{fuShake(1);hitStopFx(38)},E)};

// 이벤트 호라이즌 2: 검은 중력 구체가 먼저 적을 한 점으로 모아 짓누름 → 모인 점을 가로지르는 칼자국이 열렸다가 닫히며 위아래로 갈라 터짐
FD.eh2=()=>{AG('eclipse');const t=fdT(),K=FK,P=FP,R=160*K;
 add({k:'singular',x:t.x,y:t.y,r:R*.85,dur:1.15,t:3,color:'#a599ff'});for(const d of [0,.12,.24,.36])fdPull(t.x,t.y,R*1.6,.4,d);fdHit(t.x,t.y,R*.85,.5,26*P,'#b48cff');
 const E=.55;add({k:'raze',x:t.x,y:t.y,ang:t.a+Math.PI/2,r:R*.9,hold:.35,dur:1.1,delay:E,t:3,color:'#e6a1ff'});
 fdHit(t.x,t.y,R,E+.35,44*P,'#e6a1ff');kS('flare_01','#ffffff',t.x,t.y-8,180*K,E+.35,.2,{s0:30});kSpray(t.x,t.y-8,28,t.a+Math.PI/2,.35,620,'#e6d6ff',E+.35,{life:.3,L:40});kSpray(t.x,t.y-8,28,t.a-Math.PI/2,.35,620,'#b48cff',E+.35,{life:.3,L:40});
 motes(t.x,t.y,R,22,['#b48cff','#e6d6ff'],E+.35,{T:1.1,v0:40,v1:110});fdEnd(()=>{fuShake(1);hitStopFx(36)},E+.35)};

// 이벤트 호라이즌 3: 표적 둘레 세 곳에 칼자국이 열려 적을 나눠 빨아들임 → 가운데 중력 구체가 세 칼자국을 한데 삼킴 → 큰 칼자국 하나로 한 번에 벰
FD.eh3=()=>{AG('eclipse');const t=fdT(),K=FK,P=FP,R=170*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.75,y=t.y+Math.sin(an)*R*.6;add({k:'raze',x,y,ang:an,r:R*.45,hold:.5,dur:1,delay:i*.08,t:3,color:'#c58aff'});fdPull(x,y,R*.6,.25,.2+i*.08);fdHit(x,y,R*.4,.5+i*.08,14*P,'#e6a1ff')}
 add({k:'singular',x:t.x,y:t.y,r:R*.8,dur:1.1,delay:.55,t:3,color:'#a599ff'});for(const d of [.6,.72,.84,.96])fdPull(t.x,t.y,R*1.6,.35,d);
 const E=1.1;add({k:'raze',x:t.x,y:t.y,ang:t.a+Math.PI/2,r:R*1.1,hold:.2,dur:.9,delay:E-.2,t:3,color:'#e6a1ff'});fdHit(t.x,t.y,R,E,50*P,'#e6a1ff');kS('flare_01','#ffffff',t.x,t.y-8,200*K,E,.2,{s0:30});kS('flare_01','#7a4aff',t.x,t.y-8,300*K,E,.55,{s0:60,a:.5});
 kRocks(t.x,t.y,8,300,E,{c1:'#4a3a6a',c2:'#1a1028'});motes(t.x,t.y,R,28,['#b48cff','#e6d6ff','#6a3aff'],E,{T:1.2,v0:40,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(40)},E)};

// 레이저 윈드 1: 잔영 둘이 표적 양옆에서 X자로 교차해 벰 → 그 교차점을 요원이 고요 뒤 일섬으로 한 번에 가름
FD.rw1=()=>{const t=fdT(),K=FK,P=FP;F.g1(4);const E=.5;
 add({k:'iai',x:p.x,y:p.y,ang:t.a,r:Math.max(200,Math.hypot(t.x-p.x,t.y-p.y)+120),dir:1,dur:1.2,delay:E,t:3,color:'#dfe6f0'});fdHit(t.x,t.y,150*K,E+.22,40*P,'#ffffff');fdEnd(()=>{fuShake(1);hitStopFx(36)},E+.22)};

// 레이저 윈드 2: 요원의 일섬이 먼저 지나감 → 일섬 자리를 잔영 넷이 엇갈려 꿰뚫고 지나감 → 표적에 큰 X 베기
FD.rw2=()=>{AG('ghost');const t=fdT(),K=FK,P=FP,a=t.a;
 add({k:'iai',x:p.x,y:p.y,ang:a,r:Math.max(200,Math.hypot(t.x-p.x,t.y-p.y)+100),dir:1,dur:1.3,t:3,color:'#dfe6f0'});fdHit(t.x,t.y,120*K,.22,22*P,'#ffffff');
 const pass=(b,dl)=>{const sx=t.x-Math.cos(b)*260*K,sy=t.y-Math.sin(b)*200*K,ex=t.x+Math.cos(b)*200*K,ey=t.y+Math.sin(b)*160*K;gSmoke(sx,sy,4,90,dl,K*.7);gClone(sx,sy,ex,ey,dl,.2,.85,.65,Math.cos(b));gCut((sx+ex)/2,(sy+ey)/2-14,b,Math.hypot(ex-sx,ey-sy)*.6,5*K,'#ffffff',dl+.12)};
 for(let i=0;i<4;i++)pass(a+Math.PI/2+(i-1.5)*.45,.4+i*.07);
 const d=.75;gCut(t.x,t.y-10,a+.78,300*K,13*K,'#ffffff',d);gCut(t.x,t.y-10,a-.78,300*K,13*K,'#ffffff',d+.05);gCut(t.x,t.y-10,a+.78,230*K,6*K,'#ff3040',d+.03);gCut(t.x,t.y-10,a-.78,230*K,6*K,'#ff3040',d+.08);
 kS('flare_01','#ffffff',t.x,t.y-8,210*K,d+.05,.2,{s0:40,a:.8});kSpray(t.x,t.y-10,28,0,Math.PI,620,'#ffffff',d+.05,{life:.34,L:34});gSmoke(t.x,t.y,8,240,d+.06,K*1.2);fdHit(t.x,t.y,140*K,d+.05,40*P,'#ffffff');fdEnd(()=>{fuShake(1);hitStopFx(38)},d+.05)};

// 레이저 윈드 3: 표적 둘레를 잔영들이 돌며 쉬지 않고 베어 칼바람 소용돌이를 만듦 → 끝에 일섬과 큰 X 베기로 마무리
FD.rw3=()=>{AG('ghost');const t=fdT(),K=FK,P=FP,R=150*K;gSmoke(t.x,t.y,10,180,0,K);
 for(let i=0;i<10;i++){const an=i/10*TAU*1.5,d=.08+i*.06,x=t.x+Math.cos(an)*R,y=t.y+Math.sin(an)*R*.75,x2=t.x+Math.cos(an+Math.PI*.8)*R,y2=t.y+Math.sin(an+Math.PI*.8)*R*.75;gClone(x,y,x2,y2,d,.14,.6,.4,Math.cos(an+Math.PI*.8));gCut((x+x2)/2,(y+y2)/2-12,Math.atan2(y2-y,x2-x),R*1.2,5*K,i%3?'#ffffff':'#ff3040',d+.08);if(i%3===2)fdHit(t.x,t.y,R*.9,d+.08,16*P,'#ffffff')}
 const E=.85;add({k:'iai',x:t.x-Math.cos(t.a)*R,y:t.y-Math.sin(t.a)*R*.8,ang:t.a,r:R*1.6,dir:1,dur:1.1,delay:E-.22,t:3,color:'#ffffff'});gCut(t.x,t.y-10,t.a+.78,280*K,12*K,'#ffffff',E);gCut(t.x,t.y-10,t.a-.78,280*K,12*K,'#ffffff',E+.05);
 kS('flare_01','#ffffff',t.x,t.y-8,200*K,E,.2,{s0:40,a:.8});kSpray(t.x,t.y-10,30,0,TAU,560,'#ffffff',E,{life:.35,L:30});gSmoke(t.x,t.y,10,260,E,K*1.2);motes(t.x,t.y,R,20,['#ffffff','#ffd6dc','#ff4050'],E,{T:1,v0:40,v1:110});fdHit(t.x,t.y,R,E,36*P,'#ffffff');fdEnd(()=>{fuShake(1);hitStopFx(38)},E)};
window.__fd3=FD;
