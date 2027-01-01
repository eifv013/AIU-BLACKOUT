/* 아마겟돈: 먹구름이 하늘을 덮음 → 거대한 운석 → 대폭발 → 번개가 적을 타고 번지며 운석비 → 구름까지 치솟는 벼락 */
(()=>{const{load,sim,lit,embers,push,payer,sat}=FD.__sim;['cloud','meteor','boom'].forEach(load);const ice='#9fd0ff',org='#ff7a2c';
// 번개 줄기: 통과한 이온 랜스의 번개 그림을 두 점 사이에 맞춤
R.gx_arc=(c,o,q,t)=>{const u=sat(t/.06),X=o.x+(o.x2-o.x)*u,Y=o.y+(o.y2-o.y)*u,dx=X-o.x,dy=Y-o.y,L=Math.hypot(dx,dy);if(L<4)return;const f=sat((o.dur-t)/(o.dur*.6));c.translate((o.x+X)/2,(o.y+Y)/2);c.rotate(Math.atan2(dy,dx)-Math.PI/2);c.globalCompositeOperation='lighter';
  for(let i=0;i<3;i++){const z=Math.floor(t*(i?24:16))+o.v+i,im=kTint('bolt'+z%3,i===1?'#e4f3ff':'#5f9bff');if(!im)continue;const w=Math.min(o.big?210:130,L*.9)*(i===2?-1.25:1)*(z%2?-1:1);c.save();c.scale(w,L*1.03);c.globalAlpha=f*(i===2?.5:.95);c.drawImage(im,-.5,-.5,1,1);c.restore()}};
const arc=(x,y,x2,y2,d,dur,big)=>add({k:'gx_arc',x,y,x2,y2,r:200,delay:d,dur,v:(Math.random()*9)|0,big,t:3});
// 떨어지는 운석: 불꼬리까지 한 장면. 가까워질수록 빨라지고 커짐
R.gx_met=(c,o,q,t)=>{const k=q*(.35+.65*q),x=o.x+(o.x2-o.x)*k,y=o.y+(o.y2-o.y)*k,w=o.w*(.6+.4*q);c.translate(x,y);c.rotate(Math.atan2(o.y2-o.y,o.x2-o.x)-Math.PI/2);R.gx_sim(c,{s:'meteor',x:0,y:0,w,sy:1.2,loop:1,fps:26,dur:9,f0:o.f0,a:sat(t/.1)},0,t)};
const fall=(x0,y0,x,y,w,d,T)=>{add({k:'gx_met',x:x0,y:y0,x2:x,y2:y,w,r:w,delay:d,dur:T,f0:rnd(0,16),t:3})};
FD.gx_nr_G=()=>{const t=fdT(),px=p.x,py=p.y,x=px+clamp(t.x-px,-110,110),y=py+clamp(t.y-py,-120,170),top=py-292,pay=payer(FP*(window.__sgPow||1)),side=x>px?-1:1,IM=1.06;
  const strike=(X,Y,r,cap,col,k)=>{for(const e of live())if(Math.hypot(e.x-X,(e.y-Y)*1.1)<r+(e.r||0)){pay(e,cap,col);if(k)push(e,X,Y,k)}};
  // 하늘: 구름 두 겹 + 안쪽 번쩍임
  sim('cloud',px,top+62,640,0,{fps:11,a:.96});sim('cloud',px+20,top+128,540,.12,{fps:10.5,flip:1,a:.8});
  for(let i=0;i<9;i++){const d=.16+i*.27+rnd(0,.1),X=px+rnd(-170,170);lit(X,top+rnd(10,60),300,'#5d8dff',d,.24,.95,{sy:.45,fin:.02,fout:.2});if(i%2===0)arc(X-rnd(40,90),top+rnd(0,40),X+rnd(40,90),top+rnd(20,80),d,.2)}
  // 떨어질 자리가 먼저 달아오름
  lit(x,y+4,330,'#ff5a1a',.45,.68,.6,{fin:.55,fout:.1});
  fall(x+side*150,top-40,x,y-26,265,.42,IM-.42);for(let i=0;i<5;i++)embers(x+side*150*(1-i/5),top+(y-top)*i/5,7,org,.5+i*.11,{p:110,up:60,l:.8,g:60});
  at(IM,()=>{fuShake(1);hitStopFx(90);kS('scorch_02','#070406',x,y+6,430,0,2.6,{ground:1,sy:.5,blend:'source-over',s0:200,a:.95,fout:.9});
    sim('boom',x,y,560,0,{fps:19});lit(x,y-10,820,'#ff7a30',0,.5,.6,{sy:.7,fin:.03});lit(x,y,420,'#ff4a14',.2,1.5,.5,{fl:1});embers(x,y-20,64,org,0,{p:760,up:520,l:1.5,g:620,w:30,s:1.15});
    for(let i=0;i<7;i++){const a=i/7*TAU+rnd(-.2,.2);arc(x,y-10,x+Math.cos(a)*rnd(130,200),y+Math.sin(a)*rnd(70,120),.03+i*.02,.34)}strike(x,y,172*FK,60,org,26)});
  // 번개가 적에서 적으로, 옮겨간 자리마다 운석
  const used=new Set([t.e]);let L={x,y};for(let i=0;i<7;i++)at(IM+.3+i*.15,()=>{let b=null,m=330;for(const e of live()){if(used.has(e)||Math.abs(e.x-px)>190||Math.abs(e.y-py)>300)continue;const d=Math.hypot(e.x-L.x,e.y-L.y);if(d>20&&d<m){b=e;m=d}}
    if(!b)return;used.add(b);const X=b.x,Y=b.y;arc(L.x,L.y-12,X,Y-12,0,.42);lit(X,Y,150,'#5d9bff',.04,.35,.8);L={x:X,y:Y};strike(X,Y,46,70,ice);
    fall(X+side*rnd(60,100),top-20,X,Y-10,112,.05,.3);at(.35,()=>{sim('boom',X,Y,rnd(215,260),0,{fps:24,flip:i%2});lit(X,Y,260,'#ff8a3a',0,.4,.7);embers(X,Y-8,14,org,0,{p:360,up:260,l:.9});strike(X,Y,84,84,org,8)})});
  // 마지막: 구름과 땅을 잇는 벼락
  at(IM+1.62,()=>{const{x:X,y:Y}=L;fuShake(.8);lit(px,top+50,760,'#6a98f0',0,.6,.7,{sy:.5,fin:.03});lit(X,Y,460,'#6aa0ff',0,.6,.7,{sy:.5,fin:.03});
    for(let i=0;i<5;i++)arc(X+(i-2)*9,Y,X+(i-2)*46,top+40,i*.05,.62-i*.05,1);for(let i=0;i<6;i++){const a=i/6*TAU;arc(X,Y-6,X+Math.cos(a)*150,Y+Math.sin(a)*82,.05+i*.02,.4)}
    sim('boom',X,Y,330,.02,{fps:22,f0:1,a:.9});embers(X,Y-10,40,ice,0,{p:520,up:460,l:1.2});strike(X,Y,190*FK,100,ice,18)})};
})();
