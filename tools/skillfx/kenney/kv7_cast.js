Object.assign(KG,{
 // 저지 심판 사격(7차, 일러스트: 흰 코트 + 금빛 권총 + 금빛 빛줄기): 하늘에서 금빛 빛줄기가 표적에 내려앉고 판결 문장이 돌며 내려옴 → 권총 패닝 연사(총구 불꽃, 금빛 예광, 탄착마다 피해) → 문장이 꽂히며 금빛 낙인 폭발과 빛살
 judge:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgTop(380,[1,1,2,3][lv-1]),sh=[4,5,6,7][lv-1];ts.forEach((e,i)=>{const d=i*.62,a=Math.atan2(e.y-p.y,e.x-p.x),TS=d+.42+sh*.075+.05;
   kS('trace_05','#ffd27a',e.x,e.y,360*K,d,TS-d+.45,{follow:e,ang:Math.PI,anc:.18,sx:.9,core:.45,fin:.12,fout:.3,a:.8});
   add({k:'kSeal',follow:e,x:e.x,y:e.y,r:26*K,oy:46,H:120,T0:.35,TS:TS-d,spin:2.2,col:'#ffcf6a',dur:TS-d+.3,delay:d,t:3});
   kEmit('flare_01','#ffe7a0',e.x,e.y-80,6,d,{dir:Math.PI/2,spread:.4,v:90,life:.5,s:16,rot:false,drag:1,stag:.2});
   for(let k=0;k<sh;k++){const dd=d+.42+k*.075,m=mz(a);kS('muzzle_05','#ffe2a0',m.x,m.y,46,dd,.06,{ang:a+Math.PI/2,anc:.92,core:.9});kTr('trace_04','#fff0c0',m.x,m.y,e.x+rnd(-6,6),e.y-6+rnd(-6,6),dd,.05,12,90);kS('flare_01','#fff2c8',e.x+rnd(-8,8),e.y-8+rnd(-8,8),44,dd+.05,.08);kEmit('spark_01','#ffcf6a',e.x,e.y-6,1,dd+.05,{v:110,life:.2,s:30});kDmg(e,dd+.05,20*P,'#ffe2a0',p.x,p.y,4)}
   kS('flare_01','#ffffff',e.x,e.y-10,170,TS,.22,{s0:40});kS('scorch_02','#ffcf6a',e.x,e.y-6,170*K,TS,.45,{core:.7,s0:40});kS('circle_05','#ffcf6a',e.x,e.y,150*K,TS,.6,{ground:1,sy:.55,a:.5,s0:40});
   for(let k=0;k<8;k++){const an=k/8*TAU;kS('trace_04','#ffe2a0',e.x+Math.cos(an)*30,e.y-6+Math.sin(an)*24,90*K,TS+.02,.25,{ang:an+Math.PI/2,sx:.5,core:.6,vx:Math.cos(an)*160,vy:Math.sin(an)*130,drag:4})}
   kAreaHit(e.x,e.y,70*K,TS,55*P,'#ffcf6a',18);add({k:'kLater',dur:.05,delay:TS,fn:()=>{fuShake(1);hitStopFx(40)},t:3})})},
 // 아이언사이드 철갑 반격(7차, 일러스트: 손에 든 청록 육각 방벽): 육각 칸이 가운데부터 차례로 맞물려 방벽이 섬 → 받아 낼 때마다 칸이 하얗게 번쩍, 쇳불꽃 → 방벽 칸이 앞으로 쏟아지며 반격 충격
 ironside:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,cols=lv>=3?3:2,rows=lv>=4?4:3,rc=13*K,cells=[];for(let r=0;r<rows;r++)for(let ci=-cols;ci<=cols;ci++){if(r%2&&ci===cols)continue;cells.push({col:ci,row:r,d:(Math.abs(ci)+r)*.025,r:Math.random()})}
   const T=.62,cx=Math.cos(a),cy=Math.sin(a),fx=p.x+cx*44,fy=p.y-14+cy*36,hs=[.2,.32,.44];add({k:'kHexWall',a,R:40,rc,cells,hits:hs.map(t=>({t,s:rnd(-cols,cols)})),T,v:340*K,dur:T+.5,t:3});
   for(const ht of hs){const o=rnd(-30,30)*K,hx=fx-cy*o,hy=fy+cx*o*.82-rnd(0,24);kS('flare_01','#ffffff',hx,hy,60,ht,.12,{s0:20});kEmit('spark_02','#bff8ff',hx,hy,1,ht,{dir:a+Math.PI,spread:.8,v:120,life:.2,s:30})}
   kS('circle_05','#3fd8e8',fx,fy,150*K,0,T,{a:.25,sy:.8,s0:60});
   kS('flare_01','#e0ffff',fx,fy-10,160,T,.2,{s0:40});kEmit('smoke_07','#7fa8b0',fx+cx*40,fy+cy*30+16,6,T,{dir:a,spread:.7,v:240,life:.7,s:60,blend:'source-over',a:.4,ground:1});
   kAreaHit(p.x,p.y,(200+10*lv)*K,T+.08,60*P,'#bff8ff',44,e=>Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)>.4);add({k:'kLater',dur:.05,delay:T+.08,fn:()=>{fuShake(1);hitStopFx(40)},t:3})},
 // 이지스 수호 방벽(7차, 일러스트: 별 문장 원형 방패 + 푸른 전기): 별 문장 방패가 요원 위로 솟아오르며 푸른 전기가 튐 → 앞에 내리꽂혀 바닥에 눕는 순간 섬광과 바닥을 타고 퍼지는 번개, 적이 밀려남 → 요원 둘레에 푸른 보호 빛
 aegis:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,ix=p.x+Math.cos(a)*62,iy=p.y-6+Math.sin(a)*50,R=[115,128,140,155][lv-1]*K,T1=.3,T2=.42,L=T2+.12;
   add({k:'kAegis',r:46*K,ix,iy,T1,T2,dur:1.1,t:3});for(let k=0;k<5;k++)kArc(p.x+rnd(-30,30),p.y-60+rnd(-30,20),p.x+rnd(-50,50),p.y-60+rnd(-50,40),'#9fc8ff',k*.06,.06);
   kS('flare_01','#ffffff',ix,iy,190,L,.2,{s0:50});kS('scorch_02','#9fc8ff',ix,iy,180*K,L,.4,{core:.5,s0:40,sy:.7});for(let k=0;k<9;k++){const an=k/9*TAU+rnd(-.2,.2),r=R*rnd(.7,1);kArc(ix,iy,ix+Math.cos(an)*r,iy+Math.sin(an)*r*.8,'#bfe0ff',L+rnd(0,.08),.1)}
   kEmit('spark_02','#bfe0ff',ix,iy,5,L,{v:200,life:.35,s:40});kAreaHit(ix,iy,R,L,45*P,'#cfe6ff',38);
   kS('circle_05','#6fa8ff',p.x,p.y,110*K,L,1.2,{follow:p,ground:1,sy:.55,a:.5,fin:.1,fout:.5});kEmit('flare_01','#cfe6ff',p.x,p.y-20,8,L+.1,{dir:-Math.PI/2,spread:.5,v:50,life:.8,s:14,rot:false,stag:.8,jit:30});
   add({k:'kLater',dur:.05,delay:L,fn:()=>{fuShake(1);hitStopFx(40)},t:3})},
 // 베스퍼 황혼의 영역(7차, 일러스트: 라벤더 장교복 + 리볼버): 리볼버 한 발(노을빛 총구 불꽃, 라벤더 탄) → 박힌 자리 별빛 문장 + 황혼 장막(보라와 노을빛 연기), 가장자리를 도는 별빛 알갱이, 안의 적은 느려지고 계속 피해 → 장막이 접히며 별빛 폭발
 vesper:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgNear(340,lv>=4?2:1);(ts.length?ts:[{x:p.x,y:p.y-170,hp:0}]).forEach((t,i)=>{const d=i*.32,a=Math.atan2(t.y-p.y,t.x-p.x),m=mz(a),R=(90+10*lv)*K,T=1.5+.3*lv,tx=t.x,ty=t.y,E=d+.2+T-.25;
   kS('muzzle_02','#ffc39a',m.x,m.y,62,d,.08,{ang:a+Math.PI/2,anc:.92,core:.9,s0:30});kS('smoke_03','#6a5a76',m.x,m.y,30,d+.04,.5,{blend:'source-over',a:.45,s1:56,vy:-24});kTr('trace_02','#e2ccff',m.x,m.y,tx,ty-8,d+.02,.08,20,150);
   kS('flare_01','#ffffff',tx,ty-6,120,d+.1,.2,{s0:30});add({k:'kSeal',x:tx,y:ty,r:22*K,oy:6,H:0,T0:.01,TS:0,spin:1.4,col:'#c9a6ff',dur:.5,delay:d+.1,t:3});kS('scorch_02','#b48cff',tx,ty-6,110*K,d+.1,.35,{s0:30,core:.4});
   for(let k=0;k<8;k++){const an=k/8*TAU;kS(k%2?'smoke_07':'smoke_08',k%3?'#7a55c8':'#d88a6a',tx+Math.cos(an)*R*.45,ty+Math.sin(an)*R*.36,R*.95,d+.14+k*.02,T,{ground:1,a:.5,s0:R*.3,s1:R*.95,spin:.4,ang:an,fin:.25,fout:.6,vx:Math.cos(an+1.57)*18,vy:Math.sin(an+1.57)*14,drag:.5})}
   const ns=10+lv*2;for(let k=0;k<ns;k++){const an=k/ns*TAU;kS('flare_01','#ffe2c8',tx+Math.cos(an)*R*.9,ty+Math.sin(an)*R*.72-6,18,d+.3+k*.02,T-.4,{fin:.2,fout:.4,vx:Math.cos(an+1.57)*30,vy:Math.sin(an+1.57)*24,drag:0,rot:false})}
   kEmit('flare_01','#ffe2c8',tx,ty-40,6+lv*2,d+.3,{dir:Math.PI/2,spread:.6,v:24,life:T*.7,s:20,g1:.6,stag:T*.5,jit:R*.6,rot:false,drag:.4});
   add({k:'sgField',x:tx,y:ty,r:R*.85,dur:T,delay:d+.2,seed:3,c1:'#8a6bd8',c2:'#c9a6ff',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3});
   if(t.hp>0)kDmg(t,d+.1,60*P,'#e2ccff',p.x,p.y,10);for(let k=0;k<4;k++)kAreaHit(tx,ty,R*.85,d+.45+k*(T-.5)/4,12*P,'#b48cff',0);
   add({k:'kLater',dur:.05,delay:d+.45,fn:()=>enemies.filter(e=>e.hp>0&&Math.hypot(e.x-tx,e.y-ty)<R*.85).forEach(e=>{try{applySlow(e,T)}catch(_){}}),t:3});
   for(let k=0;k<12;k++){const an=k/12*TAU;kS('flare_01','#e2ccff',tx+Math.cos(an)*R*.85,ty+Math.sin(an)*R*.68-6,26,E,.25,{vx:-Math.cos(an)*R*3.4,vy:-Math.sin(an)*R*2.72,drag:0,rot:false})}
   kS('flare_01','#ffffff',tx,ty-6,150,E+.25,.2,{s0:40});kS('scorch_01','#c9a6ff',tx,ty-6,150*K,E+.25,.4,{core:.5,s0:30});kAreaHit(tx,ty,R*.85,E+.25,30*P,'#e2ccff',16);add({k:'kLater',dur:.05,delay:E+.25,fn:()=>fuShake(1),t:3})})},
 // 레퀴엠 진혼(7차, 일러스트: 대형 저격총 + 검은 깃털): 표적마다 하늘에서 검은 깃털이 내려와 꽂히며 보랏빛 록온 → 대물 저격(굵은 총구 불꽃, 관통 빔, 빔을 따라 흩날리는 깃털) → 표식이 일제히 검은 깃털과 보랏빛으로 터짐
 requiem:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgNear(440,[2,3,4,5][lv-1]);if(!ts.length)return;const a=Math.atan2(ts[0].y-p.y,ts[0].x-p.x),F=.3+.12*ts.length,m=mz(a),Lb=460;
   const fs=[];ts.forEach((e,i)=>{const d=.04+i*.12;fs.push({x:e.x+rnd(-30,30),y:e.y-110,tx:e.x,ty:e.y-20,d,T:.28,sz:22*K,rot:rnd(-.3,.3),spin:0,ph:rnd(0,6)});kS('flare_01','#c070ff',e.x,e.y-14,60,d+.26,F-d+.05,{follow:e,s0:20,a:.9,core:.4});kS('circle_05','#7a2ad0',e.x,e.y,70*K,d+.26,F-d+.05,{follow:e,ground:1,sy:.55,a:.6,s0:20})});
   add({k:'kFeather',ps:fs,dur:F+.3,t:3});
   kS('muzzle_04','#e6dcff',m.x,m.y,130,F,.1,{ang:a+Math.PI/2,anc:.92,core:.95,s0:70});kS('flare_01','#ffffff',m.x,m.y,110,F,.12,{s0:30});kEmit('smoke_04','#2c2434',m.x,m.y,4,F+.03,{dir:a,spread:.5,v:80,life:.9,s:46,blend:'source-over',a:.6});
   const ex=m.x+Math.cos(a)*Lb,ey=m.y+Math.sin(a)*Lb*.82;kTr('trace_01','#f0e6ff',m.x,m.y,ex,ey,F,.1,36,400);kS('trace_01','#a070ff',(m.x+ex)/2,(m.y+ey)/2,Lb*1.8,F+.02,.45,{ang:a+Math.PI/2,sx:.4,core:.5,fout:.35});
   const tf=[];for(let k=0;k<14;k++){const u=k/14;tf.push({x:m.x+(ex-m.x)*u,y:m.y+(ey-m.y)*u,vx:rnd(-40,40),vy:rnd(-60,-10),d:F+.03+u*.08,T:rnd(.6,1),sz:rnd(12,18)*K,rot:rnd(0,6),spin:rnd(-3,3),ph:rnd(0,6)})}add({k:'kFeather',ps:tf,dur:F+1.3,t:3});
   ts.forEach((e,i)=>{const d=F+.12+i*.04;kS('flare_01','#ffffff',e.x,e.y-10,120,d,.18,{s0:30});kS('scorch_01','#9a4aff',e.x,e.y-8,150*K,d,.45,{follow:e,core:.6,s0:30});kS('smoke_04','#140a1a',e.x,e.y-8,130*K,d+.06,.8,{blend:'source-over',a:.6,s0:40});
     const bf=[];for(let k=0;k<10;k++){const an=rnd(0,TAU),v=rnd(80,180);bf.push({x:e.x,y:e.y-10,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8-40,d,T:rnd(.7,1.1),sz:rnd(14,22)*K,rot:rnd(0,6),spin:rnd(-4,4),ph:rnd(0,6)})}add({k:'kFeather',ps:bf,dur:d+1.3,t:3});kDmg(e,d,110*P,'#d8b0ff',e.x-Math.cos(a),e.y-Math.sin(a),18)});
   add({k:'kLater',dur:.05,delay:F,fn:()=>{fuShake(1);hitStopFx(40)},t:3})},
 // 타이탄 거신 강타(7차, 일러스트: 주황 기계 거인 + 드릴 팔 + 불과 연기): 바닥에 그림자 → 하늘에서 기계 거인의 드릴 팔이 내리꽂힘 → 주황 폭발, 녹은 바닥, 드릴이 도는 동안 불꽃이 계속 튐, 흙먼지와 파편 → 드릴이 다시 올라감
 titan:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),x=p.x+Math.cos(t.a)*80,y=p.y+Math.sin(t.a)*64,T1=.32,T2=.75,R=(115+10*lv)*K;
   add({k:'kDrill',x,y,W:46*K,L:120*K,H:520,T1,T2,dur:1.05,t:3});
   kS('flare_01','#fff0d0',x,y,200,T1,.2,{s0:50});kS('scorch_03','#ff8a2a',x,y-6,220*K,T1,.45,{core:.6,s0:60});kS('scorch_01','#3a1a0a',x,y,200*K,T1,1.4,{ground:1,blend:'source-over',a:.75,sy:.55,s0:80,fout:.6});kS('circle_05','#ff6a1a',x,y,170*K,T1,1.2,{ground:1,sy:.5,a:.6,fout:.8});
   for(let k=0;k<12;k++){const an=k/12*TAU;kS(k%2?'smoke_08':'smoke_10','#6a5444',x,y,130*K,T1+.02,1,{ground:1,blend:'source-over',a:.55,vx:Math.cos(an)*240,vy:Math.sin(an)*190,drag:2.8,s0:50,ang:an})}
   kEmit('dirt_03','#5e4838',x,y,10,T1,{dir:-Math.PI/2,spread:1.4,v:300,life:.85,s:40,g:620,blend:'source-over',spin:5});for(let k=0;k<6;k++)kEmit('spark_01','#ffb060',x,y-4,2,T1+.05+k*.07,{dir:-Math.PI/2,spread:1.6,v:240,life:.3,s:34,g:300});
   kEmit('flame_02','#ff7a2a',x,y,6,T1+.04,{dir:-Math.PI/2,spread:.9,v:90,life:.6,s:60,rot:false,ang:0});
   kAreaHit(x,y,R,T1,70*P,'#ffc080',36);for(let k=0;k<3;k++)kAreaHit(x,y,R*.6,T1+.12+k*.12,15*P,'#ffb060',0);add({k:'kLater',dur:.05,delay:T1,fn:()=>{fuShake(1);hitStopFx(45)},t:3})},
 // 엑소시스트 정화 파동(7차, 일러스트: 방울 + 부적 + 보랏빛 불꽃): 머리 위 방울이 울리고 부적이 요원 둘레를 돎 → 부적이 날아가 적마다 붙음 → 방울이 다시 울리면 붙은 부적이 일제히 보랏빛 불꽃으로 타오름
 exorcist:lv=>{const K=SG_K[lv-1],P=KP(lv),n=[5,6,8,10][lv-1],tg=sgNear(260*K,n),T1=.42,T2=.72,TB=1.02;
   add({k:'kBell',s:16,per:.6,rings:[0,TB],dur:TB+.4,t:3});for(let k=0;k<tg.length;k++){const e=tg[k];add({k:'kCharm',e,x:e.x,y:e.y,ang:k/Math.max(1,tg.length)*TAU,s:1.15*K,T1:T1+k*.02,T2:T2+k*.03,TB,dur:TB+.35,t:3})}
   kEmit('flame_04','#b36bff',p.x,p.y,6,0,{dir:-Math.PI/2,spread:1.4,v:60,life:.6,s:50,rot:false,ang:0,jit:20});
   tg.forEach((e,i)=>{const d=TB+i*.015;kS('flame_02','#c87bff',e.x,e.y,90*K,d,.55,{follow:e,anc:.91,core:.4});kS('flare_01','#f0d8ff',e.x,e.y-16,80,d,.16,{s0:20});kS('scorch_02','#b36bff',e.x,e.y-12,90*K,d,.35,{s0:20});kDmg(e,d,65*P,'#e0c0ff',p.x,p.y,16)});
   kS('circle_05','#b36bff',p.x,p.y,150*K,TB,.6,{ground:1,sy:.55,a:.5,s0:40});kS('flame_04','#e0c0ff',p.x,p.y,110,TB,.7,{follow:p,anc:.91,a:.6});add({k:'kLater',dur:.05,delay:TB,fn:()=>{fuShake(1);hitStopFx(36)},t:3})},
 // 볼트 폭주 전격(7차, 일러스트: 노란 옷 + 금빛 개틀링): 총열 예열(총구에 금빛 전기) → 여러 적에게 금빛 전기탄 난사 → 과부하 마지막 한 발이 금빛 번개로 터지며 가까운 적에게 연쇄
 bolt:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a0=t.a,N=[12,16,20,24][lv-1],tg=sgNear(320,6),S0=.22,dt=.035;
   for(let k=0;k<6;k++){const m=mz(a0);kS(['spark_01','spark_02','spark_03'][k%3],'#ffe066',m.x+rnd(-6,6),m.y+rnd(-6,6),40,k*.035,.06,{ang:rnd(0,TAU),core:.6})}kS('circle_05','#ffd84a',p.x,p.y-14,60,0,S0,{follow:p,a:.5,s0:20});
   for(let k=0;k<N;k++){const e=tg.length?tg[k%tg.length]:null,dd=S0+k*dt,tx=e?e.x+rnd(-8,8):p.x+Math.cos(a0)*260,ty=e?e.y-8+rnd(-8,8):p.y+Math.sin(a0)*210,a=Math.atan2(ty-p.y,tx-p.x),m=mz(a);
     if(k%2===0)kS('muzzle_01','#ffe48a',m.x,m.y,42,dd,.04,{ang:a+Math.PI/2+rnd(-.1,.1),anc:.92,core:.9});kTr('trace_04','#fff2a0',m.x,m.y,tx,ty,dd,.06,10,70);kS('spark_02','#ffe066',tx,ty,34,dd+.06,.07,{ang:rnd(0,TAU),core:.6});if(e)kDmg(e,dd+.06,9*P,'#ffe48a',p.x,p.y,3)}
   const B=S0+N*dt+.08,c0=tg[0]||{x:p.x+Math.cos(a0)*200,y:p.y+Math.sin(a0)*160,hp:0},ac=Math.atan2(c0.y-p.y,c0.x-p.x),m=mz(ac);kS('muzzle_04','#fff2a0',m.x,m.y,90,B,.08,{ang:ac+Math.PI/2,anc:.92,core:.9});kTr('trace_01','#fff2a0',m.x,m.y,c0.x,c0.y,B,.07,28,200);
   kS('flare_01','#ffffff',c0.x,c0.y,200,B+.07,.2,{s0:40});kS('scorch_01','#ffd84a',c0.x,c0.y,200*K,B+.07,.35,{core:.6,s0:40});
   sgNear(900,40).filter(e=>Math.hypot(e.x-c0.x,e.y-c0.y)<170*K&&e!==c0).slice(0,[3,4,5,6][lv-1]).forEach(e=>{for(let f=0;f<3;f++)kArc(c0.x,c0.y,e.x,e.y,f%2?'#ffd84a':'#fff6c8',B+.07+f*.05,.08);kS('flare_01','#fff2a0',e.x,e.y,60,B+.09,.14);kDmg(e,B+.09,35*P,'#ffe48a',c0.x,c0.y,14)});if(c0.hp>0)kDmg(c0,B+.07,60*P,'#fff2a0',p.x,p.y,16);
   add({k:'kLater',dur:.05,delay:B+.07,fn:()=>{fuShake(1);hitStopFx(36)},t:3})},
 // 리퍼 수확 검격(7차, 일러스트: 진홍 코트 + 붉은 목도리 + 낫): 진홍 낫이 앞쪽을 크게 휩쓸고(칼날 + 지나간 자리 진홍 잔광) → 베인 적마다 붉은 베임 → 체력 낮은 적에게서 붉은 넋 불길이 솟아 요원에게 빨려 듦 → 요원 둘레 진홍 불길
 reaper:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),R=(150+12*lv)*K,a=t.a,dir=Math.random()<.5?1:-1,a0=a-dir*1.9,a1=a+dir*1.6,T=.28;
   add({k:'kScythe',R,a0,a1,T,dur:T+.45,t:3});kS('smoke_03','#5a0a14',p.x,p.y-10,R*1.4,.05,.7,{blend:'source-over',a:.35,s0:R*.6});
   const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<R+(e.r||0)&&Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)>-.35);
   hit.forEach(e=>{const an=Math.atan2(e.y-p.y,e.x-p.x);let df=Math.atan2(Math.sin(an-a0),Math.cos(an-a0))*dir;if(df<0)df+=TAU;const d=T*clamp(df/3.5,0,1);kS('slash_04','#ff3a4a',e.x,e.y-8,70*K,d,.2,{ang:an,sy:.5,core:.6});kDmg(e,d,50*P,'#ff8a9a',p.x,p.y,22)});
   const low=hit.slice().sort((x,y)=>(x.hp/x.maxHp)-(y.hp/y.maxHp)).slice(0,[2,3,4,5][lv-1]);low.forEach((e,i)=>{const d=T+.1+i*.05;kS('flame_01','#ff2a3a',e.x,e.y,70,d,.45,{follow:e,anc:.91,core:.4});kDmg(e,d,40*P,'#ff5a6a',p.x,p.y,0);kS('flare_01','#ff5a6a',e.x,e.y-20,40,d+.15,.4,{vx:(p.x-e.x)*2.4,vy:(p.y-30-e.y)*2.4,drag:0,rot:false})});
   if(low.length){kS('flame_04','#ff2a3a',p.x,p.y,90+14*low.length,T+.5,.7,{follow:p,anc:.91,a:.8});kS('flare_01','#ffffff',p.x,p.y-20,110,T+.5,.18,{s0:30})}
   kS('circle_05','#8a0a18',p.x,p.y,R*1.6,T,.6,{ground:1,sy:.55,a:.35,s0:R});add({k:'kLater',dur:.05,delay:T*.6,fn:()=>{fuShake(1);hitStopFx(36)},t:3})},
 // 오라클 예지 파동(7차, 일러스트: 둘레를 도는 타로 카드): 타로 카드가 요원 둘레를 돎 → 표적 무리 위로 날아가 둥글게 자리 잡고 뒤집혀 금빛 눈이 드러남 → 카드마다 한가운데로 빛을 쏘아 금보라 예언 폭발, 맞은 적 머리 위 표식
 oracle:lv=>{const K=SG_K[lv-1],P=KP(lv),t=uTarget(400),n=[3,4,5,6][lv-1],T1=.38,T2=.7,T3=.92,R=(110+10*lv)*K;
   for(let k=0;k<n;k++)add({k:'kTarot',ang:k/n*TAU,slot:-Math.PI/2+k/n*TAU,rr:58*K,tx:t.x,ty:t.y,s:1.05*K,T1:T1+k*.03,T2:T2+k*.03,T3,dur:T3+.45,t:3});
   kS('circle_05','#8a5ad8',t.x,t.y,R*2.2,0,T3+.5,{ground:1,sy:.55,a:.45,s0:R,fin:.3,fout:.4});
   for(let k=0;k<n;k++){const sl=-Math.PI/2+k/n*TAU,cx=t.x+Math.cos(sl)*58*K,cy=t.y-70+Math.sin(sl)*58*K*.55;kTr('trace_01','#ffe2a0',cx,cy,t.x,t.y-6,T3+k*.02,.08,18,120)}
   kS('flare_01','#ffffff',t.x,t.y-6,180,T3+.09,.22,{s0:40});kS('scorch_02','#b07aff',t.x,t.y-6,200*K,T3+.09,.45,{core:.6,s0:40});kS('scorch_01','#ffd27a',t.x,t.y-6,130*K,T3+.12,.35,{s0:30});
   for(let k=0;k<7;k++){const an=k/7*TAU;kS('smoke_07','#7a4ac8',t.x,t.y,110*K,T3+.12,.8,{ground:1,a:.45,vx:Math.cos(an)*130,vy:Math.sin(an)*104,drag:2.5,s0:40,ang:an})}
   kAreaHit(t.x,t.y,R,T3+.09,70*P,'#e0c8ff',14);add({k:'kLater',dur:.05,delay:T3+.09,fn:()=>{fuShake(1);hitStopFx(36);enemies.filter(e=>e.hp>0&&Math.hypot(e.x-t.x,e.y-t.y)<R).slice(0,8).forEach(e=>{e.markUntil=Math.max(e.markUntil||0,time+2);kS('flare_01','#ffd27a',e.x,e.y,30,0,1.2,{follow:e,oy:-(e.r||10)-16,fin:.1,fout:.4})})},t:3})},
 // 고스트 잔영 일섬(7차, 일러스트: 흰 후드 + 붉은 가면 + 단검 + 연기): 흰 잔상이 표적을 꿰뚫고 지나간 자리에 연기와 함께 줄줄이 남음 + 흰 일섬 줄 → 길 위의 적이 흰빛과 붉은빛으로 베임 → 끝 자리 잔영이 단검을 부채꼴로 던져 표적 둘레에 꽂음, X자 베임
 ghost:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),C=.48;
   const dash=(sx,sy,a,dl)=>{const cx=Math.cos(a),cy=Math.sin(a),L=Math.hypot(t.x-sx,t.y-sy)+90,ex=sx+cx*L,ey=sy+cy*L,N=6;
     for(let k=0;k<=N;k++){const u=k/N,x=sx+(ex-sx)*u,y=sy+(ey-sy)*u;add({k:'kClone',col:'#dfe6f0',x,y,dur:.6,delay:dl+k*.025,fin:.02,fout:.35,a:.2+.55*u,tint:.85,face:cx,t:3});kS('smoke_03','#8a8f98',x,y-20,50,dl+k*.025,.6,{blend:'source-over',a:.35,s1:80,vy:-20})}
     kS('trace_01','#ffffff',(sx+ex)/2,(sy+ey)/2-14,L*1.9,dl+.12,.45,{ang:a+Math.PI/2,sx:.2,core:.8,s0:L*1.2,fout:.3});
     sgNear(900,40).filter(e=>{const vx=e.x-sx,vy=e.y-sy,al=vx*cx+vy*cy;return al>0&&al<L&&Math.abs(-vx*cy+vy*cx)<36*K}).forEach(e=>{kS('slash_04','#ffffff',e.x,e.y-8,90*K,dl+C,.2,{ang:a,sy:.45,core:.8});kS('slash_04','#ff3040',e.x,e.y-8,70*K,dl+C+.02,.2,{ang:a,sy:.3});kDmg(e,dl+C,55*P,'#ffffff',e.x-cy*9,e.y+cx*9,12)});return {ex,ey}};
   let tail=dash(p.x,p.y,t.a,0);if(lv>=3){const b=t.a+Math.PI/2;tail=dash(t.x-Math.cos(b)*130,t.y-Math.sin(b)*104,b,.2)}
   const X=C+(lv>=3?.2:0),kn=[],nk=[5,6,8,10][lv-1],tg=sgNear(900,40).filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<130*K);for(let k=0;k<nk;k++){const e=tg[k%Math.max(1,tg.length)]||{x:t.x+rnd(-40,40),y:t.y+rnd(-30,30),hp:0},dl=X+.12+k*.03;kn.push({x:tail.ex,y:tail.ey-20,tx:e.x+rnd(-6,6),ty:e.y-10+rnd(-6,6),d:dl,T:.14,L:20*K});if(e.hp>0)kDmg(e,dl+.14,18*P,'#e6eef8',tail.ex,tail.ey,6)}add({k:'kKnife',x:t.x,y:t.y,ps:kn,dur:X+1.2,t:3});
   for(const da of [.78,-.78])kS('trace_02','#ffffff',t.x,t.y-8,220*K,X+(da>0?0:.05),.3,{ang:t.a+Math.PI/2+da,sx:.35,core:.8,s0:60*K,ease:4});kS('flare_01','#ffffff',t.x,t.y-6,150,X,.2,{s0:40});kS('smoke_04','#9aa0aa',t.x,t.y-10,140*K,X+.04,.7,{blend:'source-over',a:.4,s0:40});
   add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(36)},t:3})},
 // 팬텀 환영 타격(7차, 일러스트: 보랏빛 마술사 + 흰 장갑 + 카드): 손에서 카드가 쏟아져 표적 둘레를 빙글빙글 감쌈 → 카드 소용돌이에서 팬텀의 보랏빛 분신이 솟아 동시에 덤벼듦 → 카드가 한꺼번에 보랏빛으로 터지며 흩어짐
 phantom:lv=>{const t=sgAim(),K=SG_K[lv-1],P=KP(lv),n=lv>=4?3:2,x=t.x,y=t.y,H=.42,I=H+.16,E=I+.25,nc=14+lv*2;
   const cs=[],m=mz(t.a);for(let k=0;k<nc;k++){cs.push({x:m.x,y:m.y,tx:x+rnd(-50,50),ty:y-10+rnd(-40,30),arc:rnd(20,70),d:k*.015,T:.3,sz:16*K,rot:rnd(0,6),spin:rnd(14,22)});cs.push({orb:1,cx:x,cy:y-14,ang:k/nc*TAU,r:80*K,w:7,d:.3+k*.01,T:E-(.3+k*.01),sz:15*K,rot:rnd(0,6),spin:rnd(14,22)})}add({k:'kPCard',x,y,ps:cs,dur:E+.1,t:3});
   for(let k=0;k<n;k++){const an=t.a+Math.PI+(k-(n-1)/2)*(TAU/(n+1.2)),sx=x+Math.cos(an)*95,sy=y+Math.sin(an)*76,hx=x+Math.cos(an)*24,hy=y+Math.sin(an)*19;add({k:'kClone',col:'#b07aff',x:sx,y:sy,x2:hx,y2:hy,m0:H,mv:.16,dur:.9,fin:.15,fout:.3,a:.95,face:x-sx,delay:.25,t:3});
     kS('trace_02','#e0c0ff',(sx+hx)/2,(sy+hy)/2-16,Math.hypot(hx-sx,hy-sy)*2.2,H+.29,.2,{ang:Math.atan2(hy-sy,hx-sx)+Math.PI/2,sx:.4,core:.5,fout:.15});kS('trace_02','#ffffff',x,y-10,170*K,E+k*.02,.22,{ang:an,sx:.35,core:.8,s0:60*K,ease:4})}
   kS('flare_01','#ffffff',x,y-10,170,E,.2,{s0:40});kS('scorch_01','#9a4aff',x,y-10,240*K,E,.45,{core:.5,s0:40});
   const ex=[];for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(80,150)*K;ex.push({x,y:y-10,tx:x+Math.cos(an)*r,ty:y-10+Math.sin(an)*r*.8,arc:rnd(-10,30),d:E,T:rnd(.4,.6),sz:14*K,rot:rnd(0,6),spin:rnd(16,24)})}add({k:'kPCard',x,y,ps:ex,dur:E+.7,t:3});
   kAreaHit(x,y,95*K,E,(lv>=4?75:60)*P,'#e0c0ff',26);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(36)},t:3})},
 // 이클립스 월식 구체(7차, 일러스트: 머리 뒤 검은 태양 + 주황 코로나): 표적 위 하늘에 검은 태양이 떠오르고 주황 코로나가 타오르며 주변 적을 끌어당김 → 코로나가 모여 아래로 태양 불꽃 기둥 → 주황 폭발, 검은 연기, 불티
 eclipse:lv=>{const t=uTarget(340),K=SG_K[lv-1],P=KP(lv),x=t.x,y=t.y,sy=y-110,R=(110+10*lv)*K,T1=.55,T2=.75,E=T1+.08;
   add({k:'sgCore',x,y:sy,r:30*K,dur:T2+.1,t:3});for(let k=0;k<8;k++)kS(k%2?'flame_04':'fire_01','#ff8a2a',x,sy,120*K,k*.03,T2,{ang:k/8*TAU,spin:2.6,anc:.91,core:.35,s0:70*K,s1:110*K,fin:.15,fout:.1,a:.85});
   kS('circle_05','#ff7a1a',x,sy,190*K,0,T2,{a:.45,s0:60,fin:.2});kS('circle_05','#2a0a00',x,y,R*1.8,.1,T2+.3,{ground:1,blend:'source-over',sy:.5,a:.45,s0:R,fin:.3});
   enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<R*1.3&&Math.hypot(e.x-x,e.y-y)>12).slice(0,10).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y);add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.4,T:T1,dur:T1+.05,delay:.15,noflash:1,t:3})});
   kS('trace_05','#ffb060',x,y,420,T1,.35,{ang:Math.PI,anc:.18,sx:1.4,core:.7,fin:.04,fout:.2});
   kS('flare_01','#ffffff',x,y-8,220,E,.22,{s0:50});kS('scorch_02','#ffb060',x,y-8,280*K,E,.5,{core:.7,s0:50});kS('smoke_04','#1a0a04',x,y-8,220*K,E+.06,.8,{blend:'source-over',a:.55,s0:60});
   kEmit('spark_01','#ffcf6a',x,y-8,8,E,{v:220,life:.4,s:44});kEmit('flame_02','#ff7a2a',x,y,8,E,{v:150,life:.5,s:50,rot:false,ang:0,dir:-Math.PI/2,spread:1.4});
   kAreaHit(x,y,R,E,85*P,'#ffd0a0',28);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(40)},t:3})},
 // 블랙박스 봉인 상자(7차): 큐브를 더 작게(40), 블록이 곡선으로 날아와 맞물림, 면에 은은한 모서리 밝기, 둘레에 데이터 판, 적에게 청록 빛 표시
 blackbox:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgNear(320,lv>=4?2:1);(ts.length?ts:[sgAim()]).forEach((t,i)=>{const d=i*.3,x=t.x,y=t.y,S=40*K,Hh=64,cx=x,cy=y-Hh,A=.5,H=.75,C=d+A+H,R=150*K;
   kPixTo(Array.from({length:40},()=>{const a=rnd(0,TAU),r=rnd(60,140)*K;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8]}),cx,cy,d,.45,'#3fe0d0');
   add({k:'kPanel',x:cx,y:cy,ps:Array.from({length:12},()=>({x:cx+rnd(-80,80)*K,y:cy+rnd(-30,50),w:rnd(4,10),h:rnd(18,44),v:rnd(10,30),d:d+rnd(.1,.8),T:rnd(.6,1),ph:rnd(0,6)})),dur:C+.6,t:3});
   kS('circle_05','#2fd8c8',x,y,R*1.1,d+.1,C-d+.5,{ground:1,sy:.5,a:.4,s0:30,fin:.3,fout:.3});add({k:'kCube',x,y,s:S,h:Hh,A,H,EX:.3,dur:C-d+.4,fin:.05,fout:.22,delay:d,seed:(Math.random()*1e5)|0,t:3});
   for(let k=0;k<4;k++)kPixTo(Array.from({length:10},()=>{const an=rnd(0,TAU),r=rnd(110,170)*K;return [cx+Math.cos(an)*r,cy+Math.sin(an)*r*.7]}),cx,cy,d+A+.05+k*.16,.45,'#3fe0d0');
   sgNear(900,40).filter(e=>{const r=Math.hypot(e.x-x,e.y-y);return r<R&&r>14}).slice(0,8).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y);add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.5,T:H,dur:H+.05,delay:d+A+.05,noflash:1,t:3});kPixTo(Array.from({length:6},()=>[e.x+rnd(-10,10),e.y-rnd(4,24)]),cx,cy,d+A+.1,.5,'#3fe0d0');kS('flare_01','#5ff2e2',e.x,e.y-10,40,d+A+.08,H*.8,{follow:e,a:.6})});
   for(let k=0;k<3;k++)kAreaHit(x,y,R,d+A+.15+k*.22,10*P,'#5ff2e2',0);
   kS('flare_01','#ffffff',cx,cy,170,C,.2,{s0:40});kS('scorch_03','#3fe0d0',cx,cy,200*K,C,.4,{core:.6,s0:50});kPixOut(cx,cy,44,260*K,C,'#3fe0d0');kAreaHit(x,y,R*.8,C,80*P,'#7ff8ec',26);kPixOut(cx,cy,28,90*K,C+.3,'#3fe0d0');
   add({k:'kLater',dur:.05,delay:d+A,fn:()=>fuShake(1),t:3});add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(36)},t:3})})}
});
