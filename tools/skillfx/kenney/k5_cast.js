 // 아이언사이드 철갑 반격(5차): 강철 반달 세 겹이 앞에 맞물려 방패가 섬 → 받아 낼 때마다 쇳불꽃 → 방패를 앞으로 밀어 강철 충격파, 바닥이 패이고 흙먼지, 앞쪽 적이 번쩍이며 밀려남
 ironside:lv=>{const t=sgAim(),K=SG_K[lv-1],a=t.a,cx=Math.cos(a),cy=Math.sin(a),fx=p.x+cx*34,fy=p.y-16+cy*28,T=.42;
   for(let k=0;k<3;k++)kS('slash_04',k?'#8fa6c0':'#e6eef8',fx+cx*k*4,fy+cy*k*3,(130-k*12)*K,k*.03,T+.02,{ang:a+Math.PI/2,s0:40*K,ease:3,fin:.05,fout:.08,core:k?0:.35,sy:1.5});
   kS('light_02','#a9c8ff',fx,fy,120*K,0,T,{a:.35,sy:.9,s0:60});
   for(let k=0;k<3;k++){const d=.12+k*.08,o=rnd(-1,1)*30*K,hx=fx-cy*o,hy=fy+cx*o*.82;kS('flare_01','#ffffff',hx,hy,70,d,.12,{s0:30});kEmit('spark_01','#ffd0a0',hx,hy,2,d,{dir:a+Math.PI,spread:.9,v:150,life:.22,s:34})}
   kS('slash_04','#eef4ff',fx,fy,170*K,T,.32,{ang:a+Math.PI/2,core:.6,s0:120*K,s1:250*K,vx:cx*320,vy:cy*262,drag:5,sy:1.4,fout:.18});
   for(let w=0;w<(lv>=3?2:1);w++)kS('slash_04','#8fa6c0',fx,fy,210*K,T+.05+w*.12,.35,{ang:a+Math.PI/2,s0:120*K,s1:300*K,vx:cx*420,vy:cy*344,drag:4,a:.7,fout:.2});
   kS('scorch_03','#2e2a34',fx+cx*70*K,fy+cy*56*K+14,150*K,T+.02,1,{ground:1,blend:'source-over',a:.7,sy:.6,ang:a,s0:60,fout:.5});
   kEmit('smoke_07','#9a948c',fx+cx*60,fy+cy*50+10,7,T,{dir:a,spread:.8,v:220,life:.8,s:70,blend:'source-over',a:.5,ground:1});kEmit('dirt_03','#6b6670',fx+cx*60,fy+cy*50,6,T,{dir:a,spread:.7,v:260,life:.6,s:32,blend:'source-over',g:420,spin:5});
   sgNear(210*K,10).filter(e=>Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)>.45).forEach(e=>{kHit(e,p.x,p.y,42*K,T+.04);kS('flare_01','#e6f0ff',e.x,e.y,60,T+.04,.14)});
   setTimeout(()=>{fuShake(1);hitStopFx(40)},T*1000)},
 // 블랙박스 봉인 상자(5차): 떨어질 자리에 청록 빛이 먼저 깔림 → 공중에서 빛 조각이 모여 큐브가 짜임 → 쿵 착지(섬광, 먼지 고리, 파편) → 뚜껑 위로 청록 빛기둥, 소용돌이가 주변 적을 실제로 끌어당김 → 닫히며 청록 폭발, 안쪽 적이 튕겨 나감
 blackbox:lv=>{const K=SG_K[lv-1],ts=sgNear(320,lv>=4?2:1);(ts.length?ts:[sgAim()]).forEach((t,i)=>{const d=i*.3,x=t.x,y=t.y,S=40*K,L=d+.54;
   kS('circle_05','#5fe0d0',x,y,130*K,d,.62,{ground:1,sy:.6,a:.55,s0:30,fin:.3});kS('light_02','#5fe0d0',x,y-110-S*.5,150*K,d,.42,{a:.6,s0:220*K,s1:60*K,spin:-4});kEmit('flare_01','#79e3d6',x,y-110,10,d,{v:-160,life:.38,s:24,rot:false,drag:0,jit:10});
   add({k:'sgCube',x,y,s:S,H:110,F0:.38,dur:1.75,delay:d,t:3});
   kS('flare_01','#ffffff',x,y-S*.5,150,L,.18,{s0:40});kS('smoke_10','#4a5254',x,y,180*K,L,.7,{ground:1,blend:'source-over',a:.6,sy:.6,s0:60});kEmit('dirt_01','#2a3234',x,y,7,L,{v:170,life:.5,s:24,g:300,blend:'source-over'});
   kS('trace_05','#79e3d6',x,y-S*.6,320*K,L+.2,.75,{ang:Math.PI,anc:.18,sx:1.2,core:.6,fin:.08,fout:.2});
   for(let k=0;k<3;k++)kS(['twirl_01','twirl_02','twirl_03'][k],'#5fe0d0',x,y,(250-k*40)*K,L+.15+k*.04,.75,{ground:1,sy:.8,spin:-7,ang:k*2,s0:290*K,s1:60*K,ease:1.4,a:.75,fin:.1});
   sgNear(900,40).filter(e=>{const r=Math.hypot(e.x-x,e.y-y);return r<160*K&&r>12}).slice(0,8).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y);add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.55,T:.6,dur:.65,delay:L+.2,noflash:1,t:3});kS('smoke_03','#5fe0d0',e.x,e.y,44,L+.2,.55,{follow:e,a:.5})});
   kS('scorch_03','#79e3d6',x,y-S*.5,200*K,d+1.3,.45,{core:.6,s0:40});kS('flare_01','#ffffff',x,y-S*.5,160,d+1.3,.2,{s0:40});kEmit('spark_02','#9ff0e6',x,y-S*.5,4,d+1.3,{v:140,life:.3,s:40});
   add({k:'kLater',dur:.05,delay:d+1.3,fn:()=>sgNear(900,40).filter(e=>Math.hypot(e.x-x,e.y-y)<110*K).forEach(e=>kHit(e,x,y,22,0)),t:3});
   setTimeout(()=>{fuShake(1);hitStopFx(36)},L*1000)})},
 // 고스트 잔영 일섬(5차): 요원의 푸른 잔상이 표적을 꿰뚫고 지나간 길에 줄줄이 남음 + 빛 한 줄 → 한 박자 뒤 길 위의 적이 일제히 베이고 표적 자리에 X자가 터짐. Lv3부터 수직으로 한 번 더
 ghost:lv=>{const t=sgAim(),K=SG_K[lv-1],C=.45;
   const dash=(sx,sy,a,dl)=>{const cx=Math.cos(a),cy=Math.sin(a),L=Math.hypot(t.x-sx,t.y-sy)+90,ex=sx+cx*L,ey=sy+cy*L,N=6;
     for(let k=0;k<=N;k++){const u=k/N,x=sx+(ex-sx)*u,y=sy+(ey-sy)*u;add({k:'kClone',col:'#6fc4ff',x,y,dur:.6,delay:dl+k*.025,fin:.02,fout:.35,a:.25+.6*u,face:cx,t:3})}
     kS('trace_01','#e6f6ff',(sx+ex)/2,(sy+ey)/2-14,L*1.9,dl+.12,.5,{ang:a+Math.PI/2,sx:.22,core:.7,s0:L*1.2,fout:.35});
     sgNear(900,40).filter(e=>{const vx=e.x-sx,vy=e.y-sy,al=vx*cx+vy*cy;return al>0&&al<L&&Math.abs(-vx*cy+vy*cx)<34*K}).forEach(e=>{kS('slash_04','#cfeeff',e.x,e.y,90*K,dl+C,.2,{ang:a,sy:.5,core:.7});kHit(e,e.x-cy*9,e.y+cx*9,10,dl+C);kEmit('spark_01','#bfe6ff',e.x,e.y,1,dl+C,{v:90,life:.2,s:30})})};
   dash(p.x,p.y,t.a,0);if(lv>=3){const b=t.a+Math.PI/2;dash(t.x-Math.cos(b)*130,t.y-Math.sin(b)*104,b,.2)}
   for(const da of [.78,-.78])kS('trace_02','#ffffff',t.x,t.y-8,220*K,C+(da>0?0:.05)+(lv>=3?.2:0),.3,{ang:t.a+Math.PI/2+da,sx:.35,core:.8,s0:60*K,ease:4});
   kS('flare_01','#ffffff',t.x,t.y,150,C+(lv>=3?.2:0),.2,{s0:40});kS('scorch_02','#8fd4ff',t.x,t.y,140*K,C+(lv>=3?.2:0),.35,{s0:30,core:.4});
   setTimeout(()=>{fuShake(1);hitStopFx(36)},C*1000)},
 // 볼트 폭주 전격(5차): 표적에 푸른 빛이 맥동하며 커지고 지직거림(과충전) → 폭주: 가까운 적마다 실제로 번개가 뻗어 꽂힘, 맞은 적 번쩍 → Lv3부터 맞은 적에서 한 번 더 튐
 bolt:lv=>{const t=sgAim(),K=SG_K[lv-1],x=t.x,y=t.y,B=.4;
   for(let k=0;k<7;k++){const d=k*.055;kS('light_02','#7fb8ff',x,y,(60+k*14)*K,d,.09,{a:.5+k*.06});kS(['spark_01','spark_02','spark_03','spark_04'][k%4],'#bfe0ff',x+rnd(-8,8),y+rnd(-8,8),(50+k*10)*K,d,.07,{ang:rnd(0,TAU),core:.5})}
   kS('circle_05','#a8d4ff',x,y,70*K,0,.4,{s0:20,core:.6});
   const ns=sgNear(900,40).filter(e=>{const r=Math.hypot(e.x-x,e.y-y);return r<210*K&&r>8}).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,[4,5,6,7][lv-1]);
   kS('flare_01','#ffffff',x,y,170,B,.2,{s0:40});kS('scorch_01','#7fb8ff',x,y,190*K,B,.35,{s0:40,core:.6});kS('light_02','#9fd2ff',x,y,260*K,B,.4,{s0:80,a:.6});
   ns.forEach(e=>{for(let f=0;f<3;f++)kArc(x,y,e.x,e.y,'#cfe6ff',B+f*.06,.07);kS('flare_01','#dff0ff',e.x,e.y,70,B+.02,.15,{s0:20});kEmit('spark_02','#bfe0ff',e.x,e.y,1,B+.02,{v:60,life:.2,s:40});kHit(e,x,y,14,B+.02)});
   if(ns.length<3)for(let k=0;k<5;k++){const an=k/5*TAU+rnd(-.3,.3),r=rnd(90,150)*K;kArc(x,y,x+Math.cos(an)*r,y+Math.sin(an)*r*.82,'#cfe6ff',B,.12)}
   if(lv>=3){const used=new Set(ns);ns.forEach(e=>{const n2=sgNear(900,40).find(o=>!used.has(o)&&Math.hypot(o.x-e.x,o.y-e.y)<150);if(n2){used.add(n2);for(let f=0;f<2;f++)kArc(e.x,e.y,n2.x,n2.y,'#9fd2ff',B+.2+f*.06,.07);kS('flare_01','#dff0ff',n2.x,n2.y,55,B+.22,.14);kHit(n2,e.x,e.y,10,B+.22)}})}
   setTimeout(()=>fuShake(1),B*1000)},
 // 팬텀 환영 타격(5차): 분홍 안개에서 요원의 환영(분신)이 표적 둘레에 솟음 → 환영들이 동시에 덤벼들어 벰(잔상 줄) → 겹친 분홍 충격, 둘레 적이 밀려남 → 환영이 안개로 흩어짐. Lv4 환영 셋
 phantom:lv=>{const t=sgAim(),K=SG_K[lv-1],n=lv>=4?3:2,x=t.x,y=t.y,H=.32,I=H+.16;
   for(let k=0;k<n;k++){const an=t.a+Math.PI+(k-(n-1)/2)*(TAU/(n+1.2)),sx=x+Math.cos(an)*95,sy=y+Math.sin(an)*76,hx=x+Math.cos(an)*24,hy=y+Math.sin(an)*19;
     kS('smoke_03','#e7a1ff',sx,sy-20,100,0,.45,{a:.6,fout:.3,sy:1.3});
     add({k:'kClone',col:'#f3a6ff',x:sx,y:sy,x2:hx,y2:hy,m0:H,mv:.16,dur:.85,fin:.12,fout:.3,a:.9,face:x-sx,t:3});
     kS('trace_02','#f3a6ff',(sx+hx)/2,(sy+hy)/2-16,Math.hypot(hx-sx,hy-sy)*2.2,H+.04,.2,{ang:Math.atan2(hy-sy,hx-sx)+Math.PI/2,sx:.4,core:.5,fout:.15});
     kS('slash_02','#ffd6f5',x,y-10,150*K,I,.22,{ang:an+Math.PI/2,core:.6,s0:90*K});
     kS('smoke_03','#c070d0',hx,hy-20,90,I+.3,.5,{a:.5,s0:50,vy:-30})}
   kS('flare_01','#ffffff',x,y,160,I,.2,{s0:40});kS('scorch_01','#e7a1ff',x,y,240*K,I,.45,{core:.5,s0:40});kS('scorch_02','#ffd6f5',x,y,150*K,I+.04,.4,{s0:30});kEmit('smoke_07','#c070d0',x,y,6,I+.02,{v:130,life:.6,s:55,a:.5,ground:1});
   add({k:'kLater',dur:.05,delay:I,fn:()=>sgNear(900,40).filter(e=>Math.hypot(e.x-x,e.y-y)<90*K).forEach(e=>kHit(e,x,y,26,0)),t:3});
   setTimeout(()=>{fuShake(1);hitStopFx(36)},I*1000)},
