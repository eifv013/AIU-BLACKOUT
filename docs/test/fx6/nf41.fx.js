/* 뉴트론 코어: 먼지가 사방에서 쏠려 한 점으로 눌림 → 멈춤 → 납작한 열폭풍 */
(()=>{const{load,sim,lit,embers}=FD.__sim;load('neutron');const C='#eed690';
FD.gx_nf41=()=>{const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-130,180),r=190*FK,B=1.35;
  kS('scorch_02','#070503',x,y,400,0,B+1.2,{ground:1,sy:.45,blend:'source-over',s0:420,a:.85,fin:.5,fout:.8});
  sim('neutron',x,y,500);lit(x,y-22,90,'#ffe9a8',.3,B-.3,.9,{sy:1,fin:B-.5,fout:.05,fl:1});lit(x,y,420,'#6a5020',.2,B-.2,.28,{fin:.6,fout:.2});
  for(let i=0;i<34;i++){const a=i*2.4,R0=rnd(120,230),d=rnd(0,.6),T=Math.min(.75,B-.15-d);kS(i%3?'dirt_01':'fire_01',i%3?'#8d7850':C,x+Math.cos(a)*R0,y+Math.sin(a)*R0*.6,rnd(8,20),d,T,{vx:-Math.cos(a)*R0/T,vy:-Math.sin(a)*R0*.6/T-10,s0:rnd(6,16),ang:a,fin:.15,fout:.08,blend:i%3?'source-over':'lighter'})}
  for(let i=0;i<8;i++)fdPull(x,y,r,.03+.018*i,.15+i*.13);fdHit(x,y,r,B-.35,12*FP,C);
  at(B,()=>{fuShake(1);hitStopFx(85);lit(x,y,800,'#ffd98a',0,.42,.6,{sy:.5,fin:.03});lit(x,y,520,'#a86a24',.1,1.1,.3);embers(x,y-8,54,'#ffd27a',0,{p:820,up:150,g:260,l:1.2,k:2.6})});fdHit(x,y,r,B+.08,88*FP,C)};
})();
