/* 보일링 시(메일스트롬 + 펄스): 발밑에 검푸른 소용돌이 → 붓질 물결이 세 번, 갈수록 크게 앞으로 밀려감 → 물마루마다 물보라와 김 */
(()=>{const{sat}=FD.__mat,C='#6fd0d2',F='#e6fbf6';
FD.gx_nf27=()=>{const{a}=fdT(),x=p.x,y=p.y+6,pw=FP*(window.__sgPow||1),c=Math.cos(a),s=Math.sin(a),far=Math.min(Math.abs(c)>.05?175/Math.abs(c):999,Math.abs(s)>.05?265/Math.abs(s):999,265);
  fsFloor(x,y,92,0,1.7,{img:'fl_sea'},0,{fin:.14,fout:.6,s0:.25,spin:-2.6,gl:.3});
  for(let i=0;i<12;i++){const b=a+rnd(-.5,.5),r=far*rnd(.15,1);kS(i%2?'smoke_08':'smoke_07',i%3?'#04222b':'#0a3a46',x+Math.cos(b)*r,y+Math.sin(b)*r,rnd(150,210),.06+r/far*.7,1.2,{ground:1,sy:.6,blend:'source-over',vx:c*50,vy:s*36,ang:rnd(0,TAU),a:.8,fin:.14,fout:.75,s0:60})}
  for(let j=0;j<3;j++){const d=.18+j*.34,T=.5+j*.05,r1=far*(.62+.19*j),w=250+j*75,hit=new Set();
    // 한 번의 물결 = 뒤의 어두운 물 + 앞의 밝은 물마루
    add({k:'gx_sea',x,y,r:400,a,r0:4,r1:r1*.86,w:w*.94,T,dur:T+.5,delay:d,f0:j*5+2,flip:1,hk:1.15,al:.8,t:3});add({k:'gx_sea',x,y,r:400,a,r0:16,r1,w,T,dur:T+.42,delay:d+.04,f0:j*6,flip:j%2,hk:1+.12*j,t:3});
    for(let k=0;k<7;k++){const q=k/6,tt=d+T*(.25+.75*q),e=1-Math.pow(1-(.25+.75*q),1.7),r=16+(r1-16)*e+18,u=rnd(-.42,.42)*w*.8,X=x+c*r-s*u,Y=y+s*r+c*u;kSpray(X,Y-6,5,Math.atan2(s-.9,c),.7,330,k%2?F:C,tt,{life:.42,g:620});if(k%2)kS('splat'+k%4%2,F,X,Y-4,70+j*12,tt,.34,{s0:18,ease:5,ang:rnd(0,TAU),a:.75,fout:.26})}
    at(d+.06,()=>{let n=0;const go=()=>{const q=Math.min(1,++n/6),r=16+(r1-16)*(1-Math.pow(1-q,1.7));for(const e of live()){if(hit.has(e))continue;const dx=e.x-x,dy=e.y-y,l=dx*c+dy*s,v=Math.abs(dy*c-dx*s);if(l<-14||l>r+34+(e.r||0)||v>w*.4+(e.r||0))continue;hit.add(e);damage(e,(j===2?40:30)*pw,C);const k=(j===2?34:16)*(e.type==='boss'?.1:e.elite?.5:1);e.x+=c*k;e.y+=s*k;zHitSea(e.x,e.y)}if(n<6)at(T/6,go)};go()});
    at(d+T,()=>{const X=x+c*r1,Y=y+s*r1;if(j===2){fuShake(.9);hitStopFx(50)}for(let k=0;k<5+j*2;k++){const u=(k/(4+j*2)-.5)*w*.78;kSpray(X-s*u+c*14,Y+c*u+s*14,6,-Math.PI/2+c*.5,.8,380+j*60,k%2?F:C,0,{life:.5,g:700});kS('smoke_0'+(k%2?7:8),'#8fb4b6',X-s*u,Y+c*u-20,rnd(80,120),.1+rnd(0,.15),1.1,{blend:'source-over',vy:-rnd(44,80),vx:rnd(-14,14),ang:rnd(0,TAU),spin:rnd(-.5,.5),a:.34,fin:.22,fout:.75,s0:40})}kS('flare_01','#2fa9b4',X,Y,w*.8,0,.34,{a:.42,fout:.26})})}};
const zHitSea=(x,y)=>{kS('splat'+(Math.random()<.5?0:1),F,x,y-8,84,0,.3,{s0:20,ease:6,ang:rnd(0,TAU),a:.85,fout:.22});kS('flare_01',C,x,y-8,90,0,.2,{a:.6,fout:.15})};
})();
