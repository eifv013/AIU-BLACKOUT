/* 몰튼 레이(멜트 + 아이 빔): 쇳물이 손앞에 모임 → 붓질 같은 쇳물 줄기가 뻗어 천천히 쓸림 → 지나간 자리가 앞에서부터 차례로 불길을 뿜음 */
(()=>{const{clump,ember,sat}=FD.__mat,C='#ff6a22',L='#ffe2a8';
FD.gx_nf22=()=>{const{a}=fdT(),x=p.x,y=p.y-12,pw=FP*(window.__sgPow||1),D=.34,T=1.1,sw=t=>a-.15+.3*sat(t/T)**1.3;
  const reach=b=>{const c=Math.abs(Math.cos(b)),s=Math.abs(Math.sin(b));return Math.min(c>.05?186/c:999,s>.05?330/s:999,330)};
  for(let i=0;i<16;i++){const b=rnd(0,TAU),r=rnd(46,86),d=rnd(0,.12),t=rnd(.2,.3);kS('trail0_c',i%3?C:L,x+Math.cos(b)*r,y+Math.sin(b)*r*.8,46,d,t,{ang:b+Math.PI,vx:-Math.cos(b)*r/t*.85,vy:-Math.sin(b)*r*.68/t,a:.95,fin:.05,fout:.06})}
  kS('flare_01',C,x+Math.cos(a)*16,y+Math.sin(a)*16,110,0,D,{s0:24,a:.9,fin:.2,fout:.02});kS('star4',L,x+Math.cos(a)*16,y+Math.sin(a)*16,120,D-.08,.2,{s0:30,ease:5,a:1,fout:.1});
  const fol=t=>{const b=sw(t),g=reach(b)*sat(t/.13)**.6;return{x:x+Math.cos(b)*14,y:y+Math.sin(b)*14,b,L:g-14,w:(33+4*Math.sin(t*33))*sat(t/.08)*(1-.8*sat((t-T+.2)/.2))}};
  add({k:'gx_ray',x,y,r:340,fol,dur:T,delay:D,t:3});
  // 줄기 가장자리에서 뒤로 휘날리는 불, 끝에서 터지는 불
  for(let i=0;i<14;i++)at(D+.08+i*.07,()=>{const q=fol(.08+i*.07),u=rnd(.12,.95),s=i%2?1:-1,X=q.x+Math.cos(q.b)*q.L*u,Y=q.y+Math.sin(q.b)*q.L*u;fsF(X-Math.sin(q.b)*s*12,Y+Math.cos(q.b)*s*12,44,88,0,.34,{sh:'molt',ang:q.b+Math.PI/2+Math.PI+s*.5,vx:Math.cos(q.b)*120,vy:Math.sin(q.b)*120,s0:.4,s1:1,fin:.03,fout:.2,gl:.4});
    const ex=q.x+Math.cos(q.b)*q.L,ey=q.y+Math.sin(q.b)*q.L;if(i%2)clump(ex,ey+6,52,0,'molt',{n:2,T:.5});kS('flare_01',C,ex,ey,130,0,.16,{a:.6,fout:.12});kSpray(ex,ey,5,q.b+Math.PI,.9,420,L,0,{life:.3,g:400})});
  for(let j=0;j<5;j++)at(D+.14+j*.2,()=>{const b=sw(.14+j*.2),c=Math.cos(b),s=Math.sin(b);for(const e of live()){const dx=e.x-x,dy=e.y-y,l=dx*c+dy*s,r=e.r||0;if(l>=-r&&l<=reach(b)+r&&Math.abs(dy*c-dx*s)<=25+r)damage(e,12*pw,C)}});
  const hit=new Set(),N=8,F=D+T-.25;for(let i=0;i<N;i++){const u=i/(N-1),R0=40+(reach(a)-46)*u,b=a+.1*Math.sin(i*2.3),X=x+Math.cos(b)*R0,Y=y+14+Math.sin(b)*R0,d=F+i*.07;
    kS('scorch_02','#120301',X,Y,86+u*30,D+.2+u*.25,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.5,a:.85,fin:.12,fout:.8});kS('circle_05','#ff5a14',X,Y,74+u*26,D+.25+u*.25,F-D+.1,{ground:1,sy:.45,a:.55,fin:.25,fout:.3});
    at(d,()=>{clump(X,Y+3,104+u*44,0,'molt',{n:3,sw:.42,dy:3,T:1.05,ang:Math.cos(b)*.12});kS('scorch_03',C,X,Y-8,120+u*40,0,.28,{s0:34,ease:4,core:.35,ang:rnd(0,TAU),a:.8,fout:.2});kSpray(X,Y-8,7,-Math.PI/2,1.3,420,L,0,{life:.38,g:520});if(i===N-1){fuShake(.8);hitStopFx(50)}for(const e of live())if(!hit.has(e)&&Math.hypot(e.x-X,e.y-Y)<48+u*14+(e.r||0)){hit.add(e);damage(e,40*pw,C)}});kS('smoke_07','#160a06',X,Y-50,96,d+.35,.9,{blend:'source-over',vy:-46,ang:rnd(0,TAU),a:.45,fin:.2,fout:.6,s0:44})}
  ember(x+Math.cos(a)*170,y+Math.sin(a)*170,10,L,C,F+.3,{w:70,h:70})};
})();
