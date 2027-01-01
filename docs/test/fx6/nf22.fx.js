/* 몰튼 레이: 쇳물이 모임 → 굵은 줄기가 밀고 나가 천천히 쓸림 → 지나간 바닥이 부글거리다 앞에서부터 터짐 */
(()=>{const{load,sim,lit,embers,sat}=FD.__sim;load('beam');load('melt');const C='#ff743d';
FD.gx_nf22=()=>{const{a}=fdT(),x=p.x,y=p.y-10,pw=FP*(window.__sgPow||1),D=.34,T=1.2,sw=t=>a-.16+.32*sat(t/T)**1.2;
  const reach=b=>{const c=Math.abs(Math.cos(b)),s=Math.abs(Math.sin(b));return Math.min(c>.05?188/c:999,s>.05?335/s:999,335)};
  lit(x,y,120,'#ff8a3a',0,.5,.6,{sy:.9,fin:.3,fout:.15});for(let i=0;i<12;i++){const b=rnd(0,TAU),r=rnd(40,75),t=rnd(.2,.34);kS('fire_01',i%3?C:'#ffd27a',x+Math.cos(b)*r,y+Math.sin(b)*r*.8,13,rnd(0,.1),t,{vx:-Math.cos(b)*r/t,vy:-Math.sin(b)*r*.8/t,s0:5,fin:.06,fout:.05})}
  const fol=t=>{const b=sw(t),L=reach(b)*sat(t/.16)**.7,k=(.55+.45*sat(t/.12))*(1-.75*sat((t-T+.25)/.25));return{x:x+Math.cos(b)*12,y:y+Math.sin(b)*12,x2:x+Math.cos(b)*L,y2:y+Math.sin(b)*L,k}};
  add({k:'gx_str',s:'beam',x,y,x2:x+Math.cos(a)*330,y2:y+Math.sin(a)*330,r:200,h:150,loop:1,fps:26,delay:D,dur:T,fin:.05,fout:.18,follow:fol,t:3});
  lit(x,y,190,'#ff6a24',D,T,.42,{sy:.9,fin:.05,fout:.25,fl:1});
  for(let i=0;i<9;i++)at(D+.12+i*.115,()=>{const q=fol(.12+i*.115),u=rnd(.3,1);embers(q.x+(q.x2-q.x)*u,q.y+(q.y2-q.y)*u,6,C,0,{p:170,up:120,l:.6,g:300,w:6});lit(q.x2,q.y2,190,'#ff6a24',0,.22,.6,{fin:.04})});
  const five=new Set();for(let j=0;j<5;j++)at(D+.14+j*.2,()=>{const b=sw(.14+j*.2),c=Math.cos(b),s=Math.sin(b);for(const e of live()){const dx=e.x-x,dy=e.y-y,l=dx*c+dy*s,r=e.r||0;if(l>=-r&&l<=reach(b)+r&&Math.abs(dy*c-dx*s)<=25+r)damage(e,12*pw,C)}});
  const hit=new Set(),N=7;for(let i=0;i<N;i++){const u=i/(N-1),R0=42+(reach(a)-52)*u,b=a+.07*Math.sin(i*2.3),X=x+Math.cos(b)*R0,Y=y+12+Math.sin(b)*R0,d=D+.3+.1*i;
    sim('melt',X,Y,128+u*46,d,{flip:i%2,fps:19});lit(X,Y,150,'#ff4a14',d,1,.5,{fin:.3});
    at(d+.66,()=>{if(!i)fuShake(.7);lit(X,Y,210,'#ff6a24',0,.3,.5,{fin:.03});embers(X,Y-8,9,C,0,{p:230,up:240,l:.9});for(const e of live())if(!hit.has(e)&&Math.hypot(e.x-X,e.y-Y)<46+u*14+(e.r||0)){hit.add(e);damage(e,40*pw,C)}})}};
})();
