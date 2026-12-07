// ===== 14차(2026-12-08): 저지, 레퀴엠은 총을 화면에 그리지 않음(코드로 그린 총이 장난감 같고, 요원 몸 그림에는 겨누는 자세가 없어 어디서 쏴도 어색함). 원화의 모티프로 연출 =====
// 저지 원화: 흰 코트, 금빛 세로 빛줄기 → 하늘에서 금빛 탄이 내리꽂히는 심판 사격
// 레퀴엠 원화: 검은 깃털, 보랏빛 연기 → 화면 밖 저격수의 관통 한 발, 깃털로 표식과 마무리
// 금빛 탄 한 발: 화면 위쪽에서 표적으로 비스듬히 내리꽂힘(빛줄기 그림 + 흰 심) → 탄착 번쩍, 불티, 그을음, 피해
const jShot=(e,dl,dmg,o={})=>{const sx=e.x+(o.sx??rnd(-70,70)),sy=e.y-(o.h||420),tx=e.x+rnd(-5,5),ty=e.y-8+rnd(-4,4),T=o.T||.07;
  kTr('trace_02','#ffcf6a',sx,sy,tx,ty,dl,T,o.w||22,o.L||150);kTr('trace_07','#fff2cc',sx,sy,tx,ty,dl,T,(o.w||22)*.45,(o.L||150)*.8);
  const d=dl+T;kS('flare_01','#ffffff',tx,ty,o.hs||70,d,.1,{s0:18});kS('spark_05','#ffd27a',tx,ty,(o.hs||70)*1.2,d,.18,{s0:20,ang:rnd(0,TAU),core:.4});
  kSpray(tx,ty,o.sn||9,Math.atan2(ty-sy,tx-sx)+Math.PI,1.1,420,'#ffd27a',d,{life:.24,L:24,w:1.6});kEmit('smoke_04','#5a4630',tx,ty+4,2,d,{v:40,life:.5,s:34,blend:'source-over',a:.32,dir:-Math.PI/2,spread:1.2});
  if(dmg)kDmg(e,d,dmg,o.dcol||'#ffe2a0',sx,sy,o.push||5)};
Object.assign(KG,{
 // 저지 심판(14차): 표적(정예 우선) 머리 위로 금빛 빛줄기가 희미하게 내려와 선고 → 금빛 탄이 하늘에서 표적들에 번갈아 빠르게 내리꽂힘(리볼버 연사 박자) → 마지막 판결: 굵은 금빛 기둥이 내리꽂히며 주변까지 터짐
 judge:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgTop(400,[2,3,4,5][lv-1]);if(!ts.length)return;const nS=[6,6,8,10][lv-1],S0=.3,dt=.07,FN=S0+nS*dt+.1;
   // 선고: 세로 빛줄기(원화의 금빛 줄기)가 내려오고, 금빛 티끌이 표적 위로 내려앉음
   ts.forEach((e,i)=>{const d=i*.04;kS('trace_05','#ffcf6a',e.x,e.y-6,300*K,d,FN-d+.05,{follow:e,ang:Math.PI,anc:.06,sx:.55,a:.38,fin:.18,fout:.2,s0:120*K});
     kS('light_02','#ffcf6a',e.x,e.y-10,60*K,d,FN-d,{follow:e,a:.35,fin:.2,fout:.15});
     for(let k=0;k<6;k++)kS('spark_06','#ffe2a0',e.x+rnd(-20,20),e.y-rnd(90,170),rnd(10,16),d+rnd(0,.2),.5,{vy:260,drag:1.5,fout:.2,core:.5,a:.9})});
   // 연사: 표적마다 번갈아 내리꽂힘(무기 소리 박자에 맞춘 빠른 6~10발)
   for(let k=0;k<nS;k++){const e=ts[k%ts.length];jShot(e,S0+k*dt,24*P,{sx:(k%2?1:-1)*rnd(40,90)})}
   // 판결: 1~3단계는 가장 센 표적 하나, 4단계는 모든 표적에 금빛 기둥
   (lv>=4?ts:[ts[0]]).forEach((e,i)=>{const H=FN+i*.06,R=(80+8*lv)*K;
     kS('trace_05','#ffd27a',e.x,e.y-4,560*K,H,.42,{follow:e,ang:Math.PI,anc:.05,sx:1.7,core:.55,a:.95,fin:.03,fout:.32,s0:300*K});
     kS('flare_01','#ffffff',e.x,e.y-10,200*K,H,.16,{s0:40});kS('scorch_02','#ffcf6a',e.x,e.y-6,210*K,H,.5,{core:.6,s0:50,a:.85,sy:.6});
     kS('light_02','#ffe2a0',e.x,e.y-8,R*2.2,H,.35,{s0:R*.6,a:.55});kSpray(e.x,e.y-8,26,-Math.PI/2,Math.PI,560,'#ffd27a',H,{life:.42,L:40,w:2.2});
     for(let k=0;k<10;k++)kS('spark_06','#fff2cc',e.x+rnd(-R*.5,R*.5),e.y-rnd(0,30),rnd(10,16),H+rnd(0,.08),.7,{vy:-rnd(120,260),drag:2,fout:.4,core:.5});
     kEmit('smoke_07','#6a5636',e.x,e.y,5,H+.03,{v:90,life:.8,s:70,blend:'source-over',a:.3,dir:-Math.PI/2,spread:Math.PI});kAreaHit(e.x,e.y,R,H,64*P,'#ffcf6a',26)});
   add({k:'kLater',dur:.05,delay:FN,fn:()=>{fuShake(1);hitStopFx(40)},t:3})},
 // 레퀴엠 진혼(14차): 화면 밖 저격수. 검은 깃털이 표적 둘레로 휘감겨 모이며 표식 → 요원 뒤쪽 화면 밖에서 굵은 탄 한 발이 요원 위를 지나 표적을 꿰뚫음(줄 위의 적 차례로 관통) → 맞은 자리마다 깃털이 흩날리며 터짐. 3, 4단계는 다른 표적에 한 발씩 더
 requiem:lv=>{const K=SG_K[lv-1],P=KP(lv),pool=sgTop(520,[1,1,2,3][lv-1]);if(!pool.length)return;const F0=.55;
   pool.forEach((t,si)=>{const F=F0+si*.32,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang),dl0=si*.32;
     const line=enemies.filter(e=>{if(e.hp<=0)return false;const vx=e.x-p.x,vy=e.y-p.y,al=vx*ca+vy*sa;return al>0&&al<620&&Math.abs(-vx*sa+vy*ca)<(24+6*lv)*K}).sort((a1,b1)=>Math.hypot(a1.x-p.x,a1.y-p.y)-Math.hypot(b1.x-p.x,b1.y-p.y)).slice(0,[3,4,6,8][lv-1]);
     if(!line.includes(t))line.unshift(t);
     // 표식: 깃털이 표적 둘레를 돌며 모여들고 보랏빛 연기가 빨려 듦
     const fs=[];for(let k=0;k<14;k++){const an=k/14*TAU+rnd(-.2,.2),r=rnd(70,110)*K;fs.push({x:t.x+Math.cos(an)*r,y:t.y-14+Math.sin(an)*r*.7,tx:t.x+rnd(-6,6),ty:t.y-14+rnd(-6,6),d:dl0+rnd(0,.22),T:F-dl0-.18,sz:rnd(14,20)*K,rot:an+1.6,spin:rnd(-2,2),ph:rnd(0,6)})}add({k:'kFeather',x:t.x,y:t.y,ps:fs,dur:F+.2,t:3});
     for(let k=0;k<6;k++){const an=rnd(0,TAU),r=rnd(60,90)*K;kS('smoke_03','#3a2050',t.x+Math.cos(an)*r,t.y-12+Math.sin(an)*r*.7,60*K,dl0+rnd(0,.15),F-dl0,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.1,drag:1.2,s1:24*K,blend:'source-over',a:.45,fout:.2,spin:2})}
     kS('light_02','#9a50ff',t.x,t.y-12,70*K,dl0+.1,F-dl0-.05,{follow:t,a:.4,fin:.3,s1:30*K});
     // 탄: 요원 뒤쪽 화면 밖 → 요원 머리 위 → 표적 → 줄 끝
     const sx=p.x-ca*520,sy=p.y-40-sa*520*.82,ex=p.x+ca*700,ey=p.y-20+sa*700*.82,T=.12;
     kTr('trace_01','#a070ff',sx,sy,ex,ey,F-T*.45,T,30*K,420);kTr('trace_07','#f0e6ff',sx,sy,ex,ey,F-T*.45,T,12*K,340);
     add({k:'kLater',dur:.05,delay:F,fn:()=>{fuShake(1);hitStopFx(50)},t:3});
     // 지나간 자리: 탄 뒤로 깃털이 길게 흩날리고 공기가 갈라진 듯 연기가 양옆으로 밀려남
     const tf=[];for(let k=0;k<22;k++){const u=k/22,x=p.x+ca*(u*600),y=p.y-30+sa*(u*600)*.82;tf.push({x,y,vx:-sa*rnd(-60,60),vy:ca*rnd(-50,50)-20,d:F+u*.06,T:rnd(.6,1),sz:rnd(11,16)*K,rot:ang+1.57+rnd(-.4,.4),spin:rnd(-3,3),ph:rnd(0,6)})}add({k:'kFeather',x:p.x,y:p.y,ps:tf,dur:F+1.2,t:3});
     for(let k=0;k<6;k++){const u=(k+.5)/6,x=p.x+ca*u*560,y=p.y-30+sa*u*560*.82;[1,-1].forEach(sd=>kS('smoke_04','#2a1c36',x,y,40*K,F+u*.05,.6,{vx:-sa*sd*120,vy:ca*sd*90,drag:3,s1:90*K,blend:'source-over',a:.32,fout:.4}))}
     // 관통: 줄 위의 적이 탄이 닿는 순서대로 터짐(첫 표적이 가장 큰 피해)
     line.forEach((e,i)=>{const dd=Math.hypot(e.x-p.x,e.y-p.y),d=F+dd/600*.06,mk=e===t;kS('flare_01','#ffffff',e.x,e.y-10,(mk?190:130)*K,d,.16,{s0:30});kS('scorch_01','#9a4aff',e.x,e.y-8,(mk?230:160)*K,d,.5,{follow:e,core:.6,s0:30});
       kS('slash_03','#c8a0ff',e.x,e.y-10,(mk?150:100)*K,d,.22,{ang,core:.6,s0:40,sy:.5});kSpray(e.x,e.y-8,mk?18:10,ang,.7,560,'#c8a0ff',d,{life:.32,L:40,w:2});
       const bf=[];for(let k=0;k<(mk?18:9);k++){const an=ang+rnd(-1.2,1.2),v=rnd(90,230);bf.push({x:e.x,y:e.y-10,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8-40,d,T:rnd(.7,1.2),sz:rnd(14,22)*K,rot:rnd(0,6),spin:rnd(-4,4),ph:rnd(0,6)})}add({k:'kFeather',x:e.x,y:e.y,ps:bf,dur:d+1.4,t:3});
       kDmg(e,d,(mk?150:90)*P,'#d8b0ff',p.x,p.y,mk?26:14)})});
   // 4단계 진혼곡: 마지막 탄 뒤 첫 표적 자리에 깃털 비가 1초 남짓 내리며 주변을 계속 베어냄
   if(lv>=4){const t=pool[0],x=t.x,y=t.y,R=110*K,H=F0+(pool.length-1)*.32+.25;const rf=[];for(let k=0;k<40;k++)rf.push({x:x+rnd(-R,R),y:y-rnd(140,260),tx:x+rnd(-R,R),ty:y+rnd(-R*.5,R*.5),d:H+rnd(0,1),T:rnd(.35,.5),sz:rnd(14,20)*K,rot:rnd(-.4,.4)+Math.PI,spin:0,ph:rnd(0,6)});add({k:'kFeather',x,y,ps:rf,dur:H+1.6,t:3});
     kS('light_02','#7a3ad0',x,y,R*2.2,H,1.2,{a:.35,fin:.2,fout:.4,sy:.6});for(let k=0;k<5;k++)kAreaHit(x,y,R,H+.15+k*.2,30*P,'#c8a0ff',4)}},
});
