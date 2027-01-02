/* 헬파이어(레드 카르마 + 몰튼 레이): 화면을 채우는 쇳물 소용돌이 → 불벽이 안에서 밖으로 세 번, 갈수록 높게 → 가운데 거대한 불기둥 → 쇳물 불덩이가 떨어져 둘레가 탐 */
(()=>{const{pay,push,clump,ember}=FD.__mat;
FD.gx_nr_I=()=>{const x=p.x,y=p.y+6,K=FK*1.25,P=pay(),C='#ff3c16',L='#ffd9a0',D=1.5;
  kS('smoke_07','#060102',x,y,620,0,3.3,{ground:1,sy:.62,blend:'source-over',s0:220,a:.9,fin:.35,fout:.9});
  fsFloor(x,y,232,0,3.3,{img:'fl_hell'},0,{fin:.4,fout:.9,s0:.2,spin:-.75,gl:.25});at(D,()=>fsFloor(x,y,270,0,1.7,{img:'fl_hell'},0,{fin:.05,fout:1.1,s0:.62,spin:-1.9,a:.9,gl:.5}));
  for(let i=0;i<22;i++){const a=rnd(0,TAU),r=rnd(150,250);kS('spark_05',i%2?L:C,x+Math.cos(a)*r,y+Math.sin(a)*r*.6,rnd(12,20),i*.018,.42,{vx:-Math.cos(a)*r*2,vy:-Math.sin(a)*r*1.3,a:.95,fout:.06})}
  // 불벽 세 번: 안쪽부터 바깥으로 차례로 일어나 밖으로 기욺
  [[.34,96,128,30,[[50,7],[100,11]]],[.82,160,172,60,[[60,7],[116,12],[172,15]]]].forEach(([d,R,H,cap,rows],w)=>{rows.forEach(([r,n],j)=>{for(let i=0;i<n;i++){const a=(i+j*.5+w*.3)/n*TAU+rnd(-.13,.13),c=Math.cos(a),h=H*(1+.16*j)*rnd(.8,1.25);fsF(x+c*r*.82,y+Math.sin(a)*r*.52,h*.54,h*1.25,d+j*.075+rnd(0,.05),rnd(.6,.85),{sh:'hell',ang:c*.34,vx:c*95,vy:Math.sin(a)*48-16,drag:2,s0:.25,s1:1,fin:.04,fout:.45,shr:1,sp:rnd(26,36),gl:.35})}});
    kS('flare_01',C,x,y-10,R*3.4,d,.5,{s0:R,a:.5,fout:.35});kS('scorch_03',C,x,y,R*2.3,d,.36,{s0:R*.5,sy:.55,core:.3,ease:4,ang:rnd(0,TAU),a:.8,fout:.26});kSpray(x,y-10,14,-Math.PI/2,Math.PI,R*5,L,d,{life:.45,g:500});
    at(d+.1,()=>{fuShake(.6);for(const e of live())if(Math.hypot(e.x-x,(e.y-y)*1.15)<R+18+(e.r||0)){P(e,cap,C);push(e,x,y,8)}})});
  // 눌렸다가
  kS('flare_01',L,x,y-22,70,D-.2,.22,{s0:330,a:.9,fout:.02});
  at(D,()=>{fuShake(1);hitStopFx(110);kS('flare_01','#ffffff',x,y-30,420,0,.13,{s0:120,a:1,fout:.09});kS('star4',L,x,y-34,520,0,.24,{s0:120,ease:6,ang:.3,a:1,fout:.16});kS('flare_01','#ff4a18',x,y-40,820,0,.7,{s0:260,a:.55,fout:.55});
    kS('scorch_03',C,x,y,520,0,.42,{s0:120,sy:.58,core:.35,ease:4,ang:rnd(0,TAU),a:.9,fout:.3});kS('scorch_01','#ffae5a',x,y-16,420,.02,.34,{s0:90,ease:5,ang:rnd(0,TAU),a:.8,fout:.24});
    // 거대한 불기둥: 가운데일수록 높고, 시점이 어긋나며 겹쳐 오름
    for(let i=0;i<9;i++){const k=(i-4)/4,h=(560-270*Math.abs(k))*rnd(.9,1.08);fsF(x+k*84,y+10+rnd(-20,16)-Math.abs(k)*8,h*.5,h,Math.abs(k)*.07+rnd(0,.04),1.25-.25*Math.abs(k),{sh:'hell',ang:k*.3,vx:k*26,vy:-26,s0:.22,s1:1,fin:.03,fout:.6,shr:1,sp:30+i,gl:.42})}
    // 바깥으로 쓸고 나가는 불벽
    for(let i=0;i<16;i++){const a=i/16*TAU+rnd(-.1,.1),c=Math.cos(a),s=Math.sin(a),h=rnd(190,265);fsF(x+c*46,y+s*26,h*.52,h,.03+rnd(0,.07),rnd(.7,.95),{sh:'hell',ang:c*.5,vx:c*560,vy:s*330,drag:2.7,s0:.3,s1:1,fin:.03,fout:.5,shr:1,sp:rnd(28,36),gl:.35})}
    for(let i=0;i<9;i++){const a=i/9*TAU;kS(i%2?'smoke_08':'smoke_07','#200507',x+Math.cos(a)*50,y+8+Math.sin(a)*24,rnd(190,240),.05,1.3,{ground:1,blend:'source-over',vx:Math.cos(a)*560,vy:Math.sin(a)*300,drag:2.8,ang:rnd(0,TAU),a:.6,fin:.04,fout:.85,s0:70})}
    xSplat(x,y+6,430,{dk:'#160203',col:'#8a1006',mid:'#e03a10',lt:L},.03);kSpray(x,y-30,34,-Math.PI/2,Math.PI,1250,L,0,{life:.5,g:520});
    at(.08,()=>{fuShake(1);for(const e of live())if(Math.hypot(e.x-x,(e.y-y)*1.1)<196+(e.r||0)){P(e,100,C);push(e,x,y,40)}})});
  // 솟구친 쇳물이 불꼬리를 끌고 떨어진 자리마다 다시 타오름
  for(let i=0;i<10;i++){const a=i/10*TAU+rnd(-.2,.2),r=rnd(105,205),T=rnd(.5,.72),d=D+.1+rnd(0,.16),X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.72,g=1500,v0=(Y-(y-60)-.5*g*T*T)/T;
    fsF(x,y-60,52,112,d,T,{sh:'hell',face:1,vx:(X-x)/T,vy:v0,g,sp:42,fin:.04,gl:.45});at(d+T,()=>{clump(X,Y,rnd(96,132),0,'hell',{n:3,T:1});kS('flare_01',C,X,Y-10,150,0,.32,{a:.55,fout:.24});kS('scorch_02','#0a0102',X,Y+3,110,0,1.3,{ground:1,blend:'source-over',sy:.5,a:.8,fout:.7});kSpray(X,Y-6,7,-Math.PI/2,1.5,330,L,0,{life:.35,g:460})})}
  ember(x,y-60,26,L,C,D+.25,{w:170,h:110,sp:1});for(let i=0;i<5;i++)kS('smoke_08','#12050a',x+rnd(-150,150),y-70,rnd(190,260),D+.5+i*.08,1.25,{blend:'source-over',vy:-60,ang:rnd(0,TAU),spin:rnd(-.3,.3),a:.55,fin:.3,fout:.75,s0:90})};
})();
