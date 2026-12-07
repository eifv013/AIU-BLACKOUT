 // 블랙박스 봉인 상자(6차, 일러스트의 데이터 큐브): 청록 화소 조각이 표적 위로 모여 검은 블록 큐브가 맞물리며 짜임 → 큐브가 떠서 블록이 벌어지고 빠르게 돌며 청록 띠가 감싸고, 주변 적이 끌려오며 적에게서 화소가 빨려 듦 → 블록이 철컥 맞물려 닫히는 순간 틈새로 청록 섬광과 화소 폭발, 적이 튕겨 나감 → 큐브가 화소로 흩어짐
 blackbox:lv=>{const K=SG_K[lv-1],ts=sgNear(320,lv>=4?2:1);(ts.length?ts:[sgAim()]).forEach((t,i)=>{const d=i*.3,x=t.x,y=t.y,S=54*K,Hh=70,cx=x,cy=y-Hh,A=.45,H=.7,C=d+A+H;
   kPixTo(Array.from({length:34},()=>{const a=rnd(0,TAU),r=rnd(70,150)*K;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8]}),cx,cy,d,.4,'#3fe0d0');
   kS('circle_05','#2fd8c8',x,y,150*K,d+.1,C-d+.5,{ground:1,sy:.55,a:.45,s0:40,fin:.3,fout:.3});
   add({k:'kCube',x,y,s:S,h:Hh,A,H,EX:.32,dur:C-d+.45,fin:.05,fout:.25,delay:d,seed:(Math.random()*1e5)|0,t:3});
   for(let k=0;k<3;k++)kS(['twirl_01','twirl_02','twirl_03'][k],'#3fe0d0',cx,cy+10,(190-k*30)*K,d+A+.05+k*.05,H,{sy:.55,spin:-6-k,ang:k*2.1,s0:240*K,s1:110*K,ease:1.4,a:.7,fin:.12,fout:.15});
   sgNear(900,40).filter(e=>{const r=Math.hypot(e.x-x,e.y-y);return r<170*K&&r>14}).slice(0,8).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y);add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.5,T:H,dur:H+.05,delay:d+A+.05,noflash:1,t:3});kPixTo(Array.from({length:6},()=>[e.x+rnd(-10,10),e.y-rnd(4,24)]),cx,cy,d+A+.1,.5,'#3fe0d0')});
   kS('flare_01','#ffffff',cx,cy,170,C,.2,{s0:40});kS('scorch_03','#3fe0d0',cx,cy,210*K,C,.4,{core:.6,s0:50});kPixOut(cx,cy,40,260*K,C,'#3fe0d0');
   add({k:'kLater',dur:.05,delay:C,fn:()=>sgNear(900,40).filter(e=>Math.hypot(e.x-x,e.y-y)<120*K).forEach(e=>kHit(e,cx,cy+40,24,0)),t:3});
   kPixOut(cx,cy,26,90*K,C+.3,'#3fe0d0');
   setTimeout(()=>{fuShake(1);hitStopFx(36)},C*1000)})},
