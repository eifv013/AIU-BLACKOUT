/* 아마겟돈(폴링 스카이 + 썬더): 녹빛 하늘이 덮이고 안에서 번개 → 거대한 불덩이 낙하 → 대폭발과 벼락 → 번개가 적을 타고 번진 자리마다 불덩이와 벼락 → 벼락 다섯 줄이 둘러치며 마무리 */
(()=>{const{pay,push,clump,ember}=FD.__mat,O='#ff9a2a',I='#9fd4ff';
FD.gx_nr_G=()=>{const t=fdT(),px=p.x,py=p.y,x=px+clamp(t.x-px,-105,105),y=py+clamp(t.y-py,-110,165),top=py-312,K=FK*1.25,P=pay(),sd=x>=px?-1:1,IM=1.02;
  const hit=(X,Y,r,cap,c,k)=>{for(const e of live())if(Math.hypot(e.x-X,(e.y-Y)*1.1)<r+(e.r||0)){P(e,cap,c);if(k)push(e,X,Y,k)}};
  const bolt=(X,Y,H,d,big)=>{add({k:'refBolt',x:X,y:Y+4,H,dur:big?.5:.34,delay:d,seed:(Math.random()*99)|0,t:3});kS('flare_01','#4f8cff',X,Y-10,H*.62,d,.34,{s0:H*.2,a:.6,fout:.26});kS('circle_05','#5f9cff',X,Y+5,H*.55,d,.7,{ground:1,sy:.45,a:.45,fin:.02,fout:.55})};
  add({k:'gx_sky',x:px,y:top-8,r:600,dur:3.9,delay:0,t:3});
  // 구름 속 번개
  for(let i=0;i<8;i++){const d=.12+i*.3+rnd(0,.1),X=px+rnd(-160,160),Y=top+rnd(40,110);kS('flare_01',i%2?'#6f9cff':'#ff7a3a',X,Y,rnd(200,300),d,.26,{sy:.5,a:.75,fin:.02,fout:.2});if(i%2===0)at(d,()=>xZap({x:X-rnd(50,90),y:Y-10},{x:X+rnd(50,90),y:Y+rnd(-5,35)},4*K,PE2,0,.16,{n:2,br:2,light:0,hq:1}))}
  // 떨어질 자리가 달아오름
  kS('circle_05','#ff6a1a',x,y+5,300,.3,IM-.3,{ground:1,sy:.45,s0:60,a:.55,fin:.5,fout:.04});kS('scorch_02','#140602',x,y+5,360,.3,2.4,{ground:1,blend:'source-over',sy:.45,s0:90,a:.85,fin:.5,fout:.9});
  fsFall(x+sd*190,top-30,x,y-14,158,IM-.62,.62,PFS);
  fsBlast(x,y,205,IM,PFS);bolt(x,y,430,IM+.02,1);
  at(IM,()=>{for(let i=0;i<14;i++){const a=i/14*TAU+rnd(-.1,.1),c=Math.cos(a),s=Math.sin(a),h=rnd(150,215);fsF(x+c*40,y+s*22,h*.52,h,.04+rnd(0,.06),rnd(.65,.9),{ang:c*.5,vx:c*520,vy:s*290,drag:2.9,s0:.3,s1:1,fin:.03,fout:.48,shr:1,sp:rnd(28,36),gl:.35})}
    xSplat(x,y+6,380,{dk:'#140803',col:'#7a3208',mid:'#ff9a2a',lt:'#fff0d8'},.02);for(let i=0;i<6;i++){const a=i/6*TAU+rnd(-.2,.2);xZap({x,y:y-8},{x:x+Math.cos(a)*190,y:y+Math.sin(a)*112},6*K,PE2,.05+i*.02,.3,{n:2,br:3,light:0,hq:1})}hit(x,y,172*FK,60,O,26)});
  // 번개가 적을 타고 번지고, 옮겨간 자리마다 벼락과 불덩이
  const used=new Set([t.e]);let L={x,y};for(let i=0;i<7;i++)at(IM+.32+i*.155,()=>{let b=null,m=340;for(const e of live()){if(used.has(e)||Math.abs(e.x-px)>185||Math.abs(e.y-py)>300)continue;const d=Math.hypot(e.x-L.x,e.y-L.y);if(d>20&&d<m){b=e;m=d}}if(!b)return;used.add(b);const X=b.x,Y=b.y;xZap({x:L.x,y:L.y-10},{x:X,y:Y-10},7*K,PE2,0,.26,{n:3,br:3,light:0,hq:1});L={x:X,y:Y};zHit(X,Y-10,K,.55);hit(X,Y,46,70,I);
    fsFall(X+sd*rnd(90,140),top,X,Y-8,58,.04,.34,PFS);at(.38,()=>{fsBoomF(X,Y,86,0,PFS);if(i%2===0)bolt(X,Y,270,.03);hit(X,Y,88,84,O,9)})});
  // 마무리: 둘레를 벼락이 차례로 내리치고 가운데 가장 굵은 벼락
  at(IM+1.66,()=>{const{x:X,y:Y}=L,cx=(X+px)/2,cy=(Y+py)/2;for(let i=0;i<6;i++){const a=i/6*TAU+.5;bolt(cx+Math.cos(a)*138,cy+Math.sin(a)*96,300,i*.05)}
    at(.34,()=>{fuShake(1);hitStopFx(80);bolt(cx,cy,560,0,1);add({k:'refBolt',x:cx,y:cy+4,H:500,dur:.5,delay:.04,seed:7,t:3});kS('flare_01','#ffffff',cx,cy-20,420,0,.12,{s0:120,a:1,fout:.08});kS('star4','#eaf6ff',cx,cy-20,480,0,.22,{s0:100,ease:6,a:1,fout:.14});kS('scorch_03','#5f9cff',cx,cy,460,0,.4,{s0:110,sy:.6,core:.3,ease:4,ang:rnd(0,TAU),a:.85,fout:.3});
      for(let i=0;i<8;i++){const a=i/8*TAU;xZap({x:cx,y:cy-4},{x:cx+Math.cos(a)*185,y:cy+Math.sin(a)*110},6*K,PE2,.02+i*.012,.34,{n:2,br:3,light:0,hq:1})}clump(cx,cy,130,.06,undefined,{n:4,T:1});kSpray(cx,cy-14,26,-Math.PI/2,Math.PI,1000,'#dff0ff',0,{life:.45,g:420});ember(cx,cy-30,16,'#fff0d8',O,.2,{w:130,h:60});hit(cx,cy,205*FK,100,I,18)})})};
})();
