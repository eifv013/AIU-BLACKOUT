/* 헬파이어: 바닥이 타들어 감 → 세 번 솟구침(매번 더 높고 넓게) → 둘레에 불기둥이 줄지어 터짐 → 검은 연기와 불티 */
(()=>{const{load,sim,lit,embers,push,payer}=FD.__sim;load('hell');load('melt');
FD.gx_nr_I=()=>{const x=p.x,y=p.y+4,pay=payer(FP*(window.__sgPow||1)),red='#ff3a1c';
  kS('scorch_02','#050204',x,y,560,0,3.5,{ground:1,sy:.5,blend:'source-over',s0:60,a:.9,fin:.4,fout:1.1});
  sim('hell',x,y-8,470);
  lit(x,y,620,'#d81c0a',.15,2.9,.4,{fin:.5,fout:1,fl:1});
  [[.38,70,24,0],[.86,120,54,0],[1.36,185,100,1]].forEach(([d,r,cap,last])=>at(d,()=>{
    if(last){fuShake(1);hitStopFx(60)}
    lit(x,y-20,last?760:420+r,'#ff4a16',0,.45,last?.5:.35,{sy:.62,fin:.05});embers(x,y-30,last?46:20,'#ff6a22',.04,{p:last?520:330,up:last?420:300,l:last?1.5:1.1,w:40});
    at(.1,()=>{for(const e of live())if(Math.hypot(e.x-x,(e.y-y)*1.15)<r+(e.r||0)){pay(e,cap,red);push(e,x,y,last?40:7)}})}));
  // 셋째 분출이 바깥으로 번지며 둘레에서 불기둥이 차례로 터짐(장면 가운데부터 틀어 바로 솟음)
  for(let j=0;j<2;j++){const n=j?9:6,R0=j?178:112;for(let i=0;i<n;i++){const a=(i+(j?.5:0)+rnd(-.16,.16))/n*TAU,X=x+Math.cos(a)*R0*rnd(.9,1.1),Y=y+Math.sin(a)*R0*.72*rnd(.9,1.1),d=1.36+j*.2+rnd(0,.13);
    sim('melt',X,Y,rnd(120,165)*(j?1.12:1),d,{f0:9,fps:20,flip:rnd(0,1)<.5});lit(X,Y,170,'#ff5a1c',d+.1,.6,.5)}}
  embers(x,y-120,60,'#ff5418',1.7,{p:260,up:120,g:150,k:1,l:1.7,sp:.5,w:150,s:.9})};
})();
