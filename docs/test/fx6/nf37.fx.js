/* 소울 이터(블랙홀 + 리퍼): 잿빛 보라 소용돌이와 검은 입이 열림 → 적마다 넋(불꼬리)이 뜯겨 빨려 듦 → 삼킨 만큼 커지다 토해 냄 */
(()=>{const{clump,ember,sat}=FD.__mat,V='#a48cf0',L='#efeaff';
FD.gx_nf37=()=>{const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-150,170),cy=y-34,r=205*FK,B=1.62;
  kS('smoke_07','#05020c',x,y,430,0,B+1,{ground:1,sy:.6,blend:'source-over',s0:110,a:.9,fin:.3,fout:.7});
  fsFloor(x,y,172,0,B+.15,{img:'fl_wra'},0,{fin:.3,fout:.12,s0:.3,spin:-3.2,gl:.2});
  add({k:'fdCore',x,y:cy+8,R:62,C:B-.2,dur:B+.02,delay:.12,sy:.8,t:3});
  // 입 둘레를 감아 도는 넋 불꽃: 점점 좁아지고 빨라짐
  for(let i=0;i<14;i++){const d=.16+i*.055;fsF(x,cy,40,92,d,B-d-.04,{sh:'wra',orb:1,cx:x,cy:cy+16,r:88-i%3*12,r1:.42,a0:i*1.37,om:6.4+i%3*1.3,rise:6,fin:.12,fout:.06,gl:.35,ph:i*5})}
  for(let i=0;i<9;i++){const a=i/9*TAU;kS('trail'+i%3+'_b',i%2?V:'#4a3a86',x+Math.cos(a)*165,y+Math.sin(a)*100,130,.2+i*.11,.46,{ang:a+Math.PI+.55,vx:-Math.cos(a)*270+Math.sin(a)*120,vy:-Math.sin(a)*165-Math.cos(a)*80,a:.75,fin:.1,fout:.14,s0:150})}
  // 넋 뜯기: 몸이 하얗게 떨리고, 굵은 것 하나와 잔 것 둘이 휘며 빨려 감
  const prey=live().filter(e=>Math.hypot(e.x-x,e.y-y)<r+(e.r||0)).slice(0,10);prey.forEach((e,i)=>{for(let w=0;w<2;w++)at(.32+w*.52+i*.045,()=>{const X=e.x,Y=e.y-12;kS('flare_01',L,X,Y,76,0,.2,{a:.85,fout:.14});kS('star4',L,X,Y,70,0,.16,{s0:16,ease:5,a:.9,fout:.1});
    for(let q=0;q<2;q++){const T=.42+q*.1,bx=(q?-1:1)*rnd(50,120),by=rnd(-110,-50),vx=(x-X)/T-bx*.5,gx=bx;add({k:'gx_soul',x:X,y:Y,x1:x,y1:cy,bx,by,r:260,w:q?24:38,h:q?60:98,dur:T,delay:q*.05,ph:Math.random()*48,t:3})}})});
  for(let i=0;i<8;i++)fdPull(x,y,r,.07,.35+i*.15);fdHit(x,y,r,1.05,16*FP,V);
  kS('flare_01',V,x,cy,250,.5,B-.5,{s0:60,a:.6,fin:.6,fout:.03});kS('flare_01','#ffffff',x,cy,46,B-.24,.26,{s0:190,a:1,fout:.02});
  at(B,()=>{fuShake(1);hitStopFx(90);kS('flare_01','#ffffff',x,cy,330,0,.12,{s0:90,a:1,fout:.08});kS('star4',L,x,cy,430,0,.24,{s0:90,ease:6,ang:.4,a:1,fout:.15});kS('scorch_03',V,x,cy+14,410,0,.4,{s0:90,sy:.7,core:.35,ease:4,ang:rnd(0,TAU),a:.9,fout:.3});kS('flare_01','#7a5fe0',x,cy,620,0,.6,{s0:190,a:.5,fout:.5});
    fsFloor(x,y,205,0,1.1,{img:'fl_wra'},0,{fin:.03,fout:.85,s0:.5,spin:2.6,gl:.4});
    for(let i=0;i<13;i++){const a=i/13*TAU+rnd(-.12,.12),v=rnd(430,620);fsF(x+Math.cos(a)*16,cy+14+Math.sin(a)*10,rnd(44,60),rnd(105,150),rnd(0,.05),rnd(.5,.72),{sh:'wra',face:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.66,drag:2.5,s0:.45,s1:1,fout:.34,shr:1,gl:.4})}
    clump(x,y+4,150,0,'wra',{n:5,T:1});for(let i=0;i<7;i++){const a=i/7*TAU;kS('smoke_07','#140c26',x+Math.cos(a)*36,y+6+Math.sin(a)*18,rnd(150,190),.04,1.05,{ground:1,blend:'source-over',vx:Math.cos(a)*420,vy:Math.sin(a)*220,drag:3,ang:rnd(0,TAU),a:.55,fin:.03,fout:.7,s0:60})}kSpray(x,cy,26,0,Math.PI,1000,L,0,{life:.42});ember(x,cy,14,L,V,.15,{w:90,h:50})});fdHit(x,y,r,B+.04,84*FP,V)};
// 넋: 불꼬리를 끌며 휘어 들어감
R.gx_soul=(c,o,q,t)=>{const u=q*q*(1.6-.6*q),m=1-u,f=2*u*m,x=o.x*m+o.x1*u+o.bx*f,y=o.y*m+o.y1*u+o.by*f,u2=Math.max(0,u-.05),m2=1-u2,f2=2*u2*m2,dx=x-(o.x*m2+o.x1*u2+o.bx*f2),dy=y-(o.y*m2+o.y1*u2+o.by*f2);R.fsFire(c,{sh:'wra',x,y,w:o.w,h:o.h*(.7+.6*q),dur:1,ang:Math.atan2(dy,dx)-Math.PI/2,ph:o.ph,sp:38,gl:.5,a:sat(t/.06)*sat((1-q)/.1)},0,t)};
})();
