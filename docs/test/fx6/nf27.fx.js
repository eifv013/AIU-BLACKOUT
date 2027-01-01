/* 보일링 시: 발밑이 끓어오름 → 끓는 물기둥이 세 줄로 앞으로 밀려가며 솟고 무너짐 → 김이 남음 */
(()=>{const{load,sim,lit,push}=FD.__sim;load('geyser');const C='#5fc8d0';
FD.gx_nf27=()=>{const{a}=fdT(),x=p.x,y=p.y+6,pw=FP*(window.__sgPow||1),c=Math.cos(a),s=Math.sin(a),far=Math.abs(c)>.75?172:250;
  sim('geyser',x+c*26,y+s*26,120,0,{f0:2,fps:22});lit(x,y,240,'#15505e',0,1,.35,{fin:.2});
  // 물기둥 사이를 잇는 검푸른 물: 발밑에서 앞으로 밀려가며 넓어짐
  for(let i=0;i<9;i++){const u=i/8,r=far*(.12+.95*u),b=a+rnd(-.5,.5)*(.5+.6*u),d=.04+u*.72;kS(i%2?'smoke_07':'smoke_08',i%3?'#062a34':'#0d4653',x+Math.cos(b)*r,y+Math.sin(b)*r,rnd(200,290),d,1.35,{ground:1,sy:.5,blend:'source-over',s0:50,vx:c*60,vy:s*44,drag:1.6,spin:rnd(-.5,.5),a:.82,fin:.16,fout:.8})}
  for(let j=0;j<3;j++){const n=3+j,d=.22+j*.27,R0=far*(.36+.32*j),hit=new Set(),L=[];
    for(let i=0;i<n;i++){const u=(i-(n-1)/2),b=a+u*.33,r=R0*(1-.05*Math.abs(u))+rnd(-9,9);L.push([x+Math.cos(b)*r,y+Math.sin(b)*r*.96,d+Math.abs(u)*.045+rnd(0,.04)])}
    L.sort((m,o)=>m[1]-o[1]).forEach(([X,Y,t],i)=>{sim('geyser',X,Y,(235+j*32)*rnd(.88,1.15),t,{f0:2,fps:20,nb:1,flip:rnd(0,1)<.5,vx:c*26,vy:s*20});lit(X,Y,190,'#1d6a78',t,.8,.25,{fin:.15})});
    at(d+.17,()=>{if(j===2)fuShake(.7);for(const e of live()){if(hit.has(e))continue;const dx=e.x-x,dy=e.y-y,l=Math.hypot(dx,dy),g=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-a),Math.cos(Math.atan2(dy,dx)-a)));if(g>.95||Math.abs(l-R0)>62+(e.r||0))continue;hit.add(e);damage(e,(j===2?40:30)*pw,C);const k=(j===2?32:16)*(e.type==='boss'?.1:e.elite?.5:1);e.x+=c*k;e.y+=s*k}})}};
})();
