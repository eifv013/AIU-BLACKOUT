/* AIU nf31 / 시안 8 — GPT procedural escort lance. Injected into the existing
   skill renderer closure ONLY in il_lab8_gpt.html. No texture or offscreen canvas.
   World-space coordinates; one SK effect per cast, deterministic bounded geometry. */
(() => {
  const PI = Math.PI, TAU8 = PI * 2, C = '#ffb44b';
  const sat = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = x => { x=sat(x); return x*x*(3-2*x); };
  const easeOut = x => 1-Math.pow(1-sat(x),3);
  const angleTo = (a,b) => Math.atan2(b.y-a.y,b.x-a.x);
  const turn = (a,b,t) => a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const hash = n => { const x=Math.sin(n*127.1+311.7)*43758.5453123; return x-Math.floor(x); };
  const noise = (n,t) => {const i=Math.floor(t);return mix(hash(n+i*19.7),hash(n+(i+1)*19.7),smooth(t-i))*2-1;};
  const point = (x,y) => ({x,y});
  const timing = [0,.12,.24,.36];
  const fires = [.86,1.035,1.21,1.43];
  const flight = [.22,.22,.22,.23];
  const FINAL = fires[3]+flight[3], END=FINAL+.72;
  const metrics = {casts:0,frames:0,maxDrawMs:0,lastDrawMs:0};
  window.__il8GPT = metrics;

  // A lance is a continuous tapered, ragged shape, not an image. Its black
  // core, heated edge, luminous veins and wispy tail use the SAME changing profile.
  function width(u,t,seed,side) {
    // u=0 tail, u=1 point. Long shaft widens into a spearhead, then a fine point.
    const shaft=.10+.17*Math.sin(PI*sat(u/.60));
    const blade=u<.55?0: Math.pow(Math.sin(PI*sat((u-.55)/.45)),.82)*.75;
    const taper=Math.pow(Math.sin(PI*sat(u)),.43);
    return (shaft+blade)*taper*(1+.065*Math.sin(u*70+t*6+seed+side*4)+.032*Math.sin(u*145-t*8+seed*2+side));
  }
  function bend(u,t,seed,w) {return w*.07*Math.sin(PI*u)*Math.sin(u*9-t*4+seed);}
  function contour(c,L,W,t,seed,scale=1) {
    const N=28; c.beginPath();
    for(let i=0;i<=N;i++){const u=i/N;const x=(u-1)*L,y=bend(u,t,seed,W)+W*width(u,t,seed,1)*scale;i?c.lineTo(x,y):c.moveTo(x,y)}
    for(let i=N;i>=0;i--){const u=i/N;c.lineTo((u-1)*L,bend(u,t,seed,W)-W*width(u,t,seed,-1)*scale)}
    c.closePath();
  }
  function glow(c,x,y,r,a,hot=false,sy=1) {
    if(a<=.005||r<.5)return;
    c.save();c.translate(x,y);c.scale(1,sy);c.globalCompositeOperation='lighter';c.globalAlpha=sat(a);
    const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,hot?'rgba(255,244,199,.88)':'rgba(255,197,90,.48)');g.addColorStop(.22,'rgba(255,161,36,.43)');g.addColorStop(.55,'rgba(190,78,8,.16)');g.addColorStop(1,'rgba(100,40,0,0)');
    c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore();
  }
  function streak(c,x,y,angle,len,w,a,hot=true){
    if(len<.6||a<.006)return;
    c.save();c.translate(x,y);c.rotate(angle);c.globalCompositeOperation='lighter';c.globalAlpha=sat(a);
    const g=c.createLinearGradient(-len,0,0,0);g.addColorStop(0,'rgba(255,128,25,0)');g.addColorStop(.66,'rgba(255,172,54,.55)');g.addColorStop(1,hot?'rgba(255,242,185,.95)':'rgba(255,162,42,.85)');
    c.fillStyle=g;c.beginPath();c.moveTo(-len,0);c.quadraticCurveTo(-len*.26,-w*.65,-w*.25,-w*.36);c.quadraticCurveTo(w*.35,0,-w*.25,w*.36);c.quadraticCurveTo(-len*.25,w*.65,-len,0);c.fill();c.restore();
  }
  // Coherent narrow counter-current, never long curved branches. Each segment
  // moves smoothly across tick boundaries; ends are exactly on their anchors.
  function arc(c,x,y,xx,yy,age,seed,w,a){
    const dx=xx-x,dy=yy-y,L=Math.hypot(dx,dy);if(L<2||a<.008)return;
    const n=Math.min(9,Math.max(3,Math.ceil(L/12))),nx=-dy/L,ny=dx/L;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=sat(a);c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x,y);
    for(let i=1;i<n;i++){const u=i/n,j=noise(seed+i*17.3,age*28)*Math.min(7,L*.11)*Math.sin(PI*u);c.lineTo(x+dx*u+nx*j,y+dy*u+ny*j)}c.lineTo(xx,yy);
    c.strokeStyle='rgba(255,130,22,.28)';c.lineWidth=w*3.2;c.stroke();c.strokeStyle='#ffb74c';c.lineWidth=w*1.4;c.stroke();c.strokeStyle='#fff0c0';c.lineWidth=w*.58;c.stroke();c.restore();
  }
  function lance(c,x,y,an,L,W,a,t,seed,charge=1){
    if(a<.005||L<2)return;
    c.save();c.translate(x,y);c.rotate(an);
    // A soft local halo follows the long axis, eliminating the hard outer sticker edge.
    c.save();c.translate(-L*.44,0);c.scale(L*.59,W*2.25);c.globalCompositeOperation='lighter';c.globalAlpha=a*.36;
    const halo=c.createRadialGradient(0,0,0,0,0,1);halo.addColorStop(0,'rgba(233,103,15,.42)');halo.addColorStop(.55,'rgba(222,89,10,.15)');halo.addColorStop(1,'rgba(222,89,10,0)');c.fillStyle=halo;c.fillRect(-1,-1,2,2);c.restore();
    c.globalCompositeOperation='lighter';c.globalAlpha=a*.33;contour(c,L,W,t,seed,1.14);let rim=c.createLinearGradient(0,-W*1.4,0,W*1.4);rim.addColorStop(0,'rgba(255,147,37,0)');rim.addColorStop(.22,'#f99a2c');rim.addColorStop(.49,'#d67116');rim.addColorStop(.78,'#ffcb69');rim.addColorStop(1,'rgba(255,143,28,0)');c.fillStyle=rim;c.fill();
    // Dense dark matter inside the thin luminous boundary.
    c.globalCompositeOperation='source-over';c.globalAlpha=a*.98;contour(c,L,W,t,seed,.98);const body=c.createLinearGradient(0,-W,0,W);body.addColorStop(0,'#8b4d16');body.addColorStop(.22,'#3a2212');body.addColorStop(.43,'#101012');body.addColorStop(.70,'#281b10');body.addColorStop(1,'#7a4115');c.fillStyle=body;c.fill();
    // Broken brush fibres are born and travel from tail to tip, tapering naturally.
    c.save();contour(c,L,W,t,seed,.99);c.clip();c.globalCompositeOperation='lighter';
    for(let j=0;j<16;j++){
      const f=(hash(seed+j*7)+t*(.33+hash(seed+j*4.9)*.53))%1,u=.05+f*.94,span=(.045+hash(j+seed*5)*.19),v=Math.max(0,u-span),side=hash(j*2.9+seed)>.5?1:-1,eta=.18+hash(j*11.2+seed)*.90;
      const X=(u-1)*L,Y=side*width(u,t,seed,side)*W*eta+bend(u,t,seed,W),X0=(v-1)*L,Y0=side*width(v,t,seed,side)*W*eta+bend(v,t,seed,W);
      const mid=(Y0+Y)*.5+W*.06*Math.sin(j+t*8),w=.55+hash(j*9+seed)*1.35;c.globalAlpha=a*(.34+.65*Math.sin(PI*f));c.fillStyle=j%3===0?'#ffdf8e':j%3===1?'#e99839':'#935218';c.beginPath();c.moveTo(X0,Y0);c.quadraticCurveTo((X0+X)*.5,mid-w,X,Y);c.quadraticCurveTo((X0+X)*.5,mid+w,X0,Y0);c.fill();
    }
    // A single fine core grows toward the tip, interrupted by moving dark grain.
    for(let j=0;j<4;j++){const u=.12+j*.23+noise(seed+j,t*5)*.035,v=Math.min(1,u+.17);c.globalAlpha=a*(.28+.12*j);c.lineWidth=Math.max(.55,W*.045);c.strokeStyle=j===3?'#fff3bc':'#f0a74f';c.beginPath();c.moveTo((u-1)*L,bend(u,t,seed,W));c.quadraticCurveTo(((u+v)*.5-1)*L,W*.04*Math.sin(j+t*5),(v-1)*L,bend(v,t,seed,W));c.stroke()}c.restore();
    // Fragmented edge detail, not an outlined triangle.
    c.globalCompositeOperation='lighter';for(let j=0;j<9;j++){const u=.12+hash(seed+j*31)*.81,side=j%2?1:-1,v=Math.max(.03,u-.055-hash(seed+j*15)*.1);c.globalAlpha=a*(.14+.56*(.5+.5*Math.sin(t*11+j*7)));c.strokeStyle=j%3?'#e98b25':'#ffe9ac';c.lineWidth=.75+j%3*.47;c.lineCap='round';c.beginPath();c.moveTo((v-1)*L,bend(v,t,seed,W)+side*W*width(v,t,seed,side));c.lineTo((u-1)*L,bend(u,t,seed,W)+side*W*width(u,t,seed,side));c.stroke()}
    c.restore();
    glow(c,x,y,W*2.1,a*.32*charge,true);
  }
  function pose(o,i,t){
    const s=o.slots[i],b=timing[i],f=fires[i],h=flight[i],K=o.K,local=t-b;
    const grow=smooth((local-.03)/.32),g=.035+.965*grow,lock=smooth((local-.16)/.30),pull=smooth((t-(f-.13))/.13);
    const an=turn(s.out,s.aim,lock),bob=Math.sin(local*7+i*1.8)*2.4*K*grow*(1-pull),cx=s.x-Math.cos(s.aim)*pull*12*K,cy=s.y-Math.sin(s.aim)*pull*12*K+bob;
    const L=s.L*g,W=s.W*(.12+.88*Math.pow(g,.72)),tx=cx+Math.cos(an)*L*.50,ty=cy+Math.sin(an)*L*.50;
    if(t<f)return {x:tx,y:ty,an,L,W,a:smooth(local/.08),grow,phase:'form',cx,cy};
    const sx=s.x-Math.cos(s.aim)*12*K+Math.cos(s.aim)*s.L*.50,sy=s.y-Math.sin(s.aim)*12*K+Math.sin(s.aim)*s.L*.50;
    if(t<f+h){const u=sat((t-f)/h),v=u*u*(2-u);return {x:mix(sx,o.ex,v),y:mix(sy,o.ey,v),an:s.aim,L:s.L*(1+.10*Math.sin(PI*u)),W:s.W*(1-.13*Math.sin(PI*u)),a:1,grow:1,phase:'fly',sx,sy,u}}
    const hit=t-f-h,hold=i===3?.04:.055,fade=smooth((hit-hold)/.18);
    return {x:o.ex,y:o.ey,an:s.aim,L:s.L*(1-.97*fade),W:s.W*(1-.90*fade),a:1-fade,grow:1,phase:'sink',sx,sy,u:1};
  }
  function chargeSeed(c,o,i,t,p){
    const s=o.slots[i],d=t-timing[i],K=o.K;if(d<0||d>.43)return;
    const u=smooth(d/.12),x=mix(o.x,s.x,u),y=mix(o.y,s.y,u),a=(1-smooth((d-.17)/.24));
    glow(c,x,y,(4+9*u)*K,a*.78,true);
    if(d<.18)arc(c,o.x,o.y,x,y,t,91+i*29,1.15*K,a*.8);
    for(let j=0;j<6;j++){const ph=hash(i*71+j*53)*TAU8,r=(18+hash(j*8+i)*18)*K*(1-smooth(d/.33));const z=ph+d*2;streak(c,s.x+Math.cos(z)*r,s.y+Math.sin(z)*r,ph+PI,6*K,1.15*K,a*.7,j%2===0)}
  }
  function trace(c,o,i,t,p){
    const s=o.slots[i],dt=t-fires[i],h=flight[i],K=o.K;if(dt<0||dt>h+.28)return;
    const u=sat(dt/h),f=1-smooth((dt-h)/.28),v=u*u*(2-u),x=mix(p.sx,o.ex,v),y=mix(p.sy,o.ey,v),dx=x-p.sx,dy=y-p.sy,D=Math.hypot(dx,dy);if(D<1)return;
    const an=s.aim,nx=-Math.sin(an),ny=Math.cos(an);
    c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='lighter';c.globalAlpha=f*.63;const g=c.createLinearGradient(-D,0,0,0);g.addColorStop(0,'rgba(232,104,12,0)');g.addColorStop(.5,'rgba(255,144,32,.24)');g.addColorStop(.86,'rgba(255,181,63,.55)');g.addColorStop(1,'rgba(255,231,141,.82)');c.fillStyle=g;c.beginPath();c.moveTo(-D,0);c.quadraticCurveTo(-D*.22,-(i===3?11:7)*K,0,-K);c.lineTo(0,K);c.quadraticCurveTo(-D*.22,(i===3?11:7)*K,-D,0);c.fill();c.restore();
    for(let j=0;j<5;j++){const q=(hash(s.seed+j*12)+t*.66)%1,xx=p.sx+dx*q,yy=p.sy+dy*q,off=noise(s.seed+j,t*17)*7*K;streak(c,xx+nx*off,yy+ny*off,an,(13+hash(j+s.seed)*26)*K,1.2*K,f*(.38+.3*q))}
    for(let j=0;j<3;j++){const q=(.12+j*.28+hash(s.seed+j)*.12),z=Math.min(1,q+.15),off=noise(s.seed+j*8,t*18)*5*K;arc(c,p.sx+dx*q+nx*off,p.sy+dy*q+ny*off,p.sx+dx*z-nx*off,p.sy+dy*z-ny*off,t,s.seed+j*43,1.05*K,f*.65)}
  }
  function burst(c,o,i,t){
    const d=t-fires[i]-flight[i],K=o.K,last=i===3,T=last?.66:.29;if(d<0||d>=T)return;
    const s=o.slots[i],rise=easeOut(d/.11),fade=1-smooth(d/T),strength=[.43,.58,.72,1][i],radius=(last?83:29+i*12)*K;
    // Core compresses first, then a broad local discharge; no radial ring or star.
    glow(c,o.ex,o.ey,(8*K+radius*.62*rise),fade*strength*.72,false,.8);
    glow(c,o.ex,o.ey,(last?22:12)*K*(1+.5*rise),Math.exp(-d*16)*strength*.92,true);
    const n=last?22:8;for(let j=0;j<n;j++){
      const q=hash(s.seed+j*17.1),an=last?s.aim+(q-.5)*TAU8:s.aim+(q-.5)*2.4,sp=(50+hash(s.seed+j*4.8)*(last?370:210))*K,life=(last?.36:.16)+hash(j*31+i)*(last?.22:.12);if(d>life)continue;
      const dis=sp*(d-d*d/(2*life)),x=o.ex+Math.cos(an)*dis,y=o.ey+Math.sin(an)*dis*.80,alpha=(1-d/life)*strength;streak(c,x,y,an,(5+hash(j*47)*23)*K*(1-d/life*.7),(.65+hash(j+i*17)*1.6)*K,alpha,j%4!==0);
    }
    const count=last?5:2;for(let j=0;j<count;j++){const onset=j*.027,dt=d-onset;if(dt<0)continue;
      const ph=s.aim+(hash(s.seed+j*11.5)-.5)*(last?3.9:2.5),rr=radius*(.24+.63*hash(j*38+i))*easeOut(dt/(last?.22:.13));const jitter=noise(j+s.seed,d*24)*.12,al=Math.sin(PI*sat(dt/(last?.28:.15)))*fade;
      arc(c,o.ex+Math.cos(ph)*rr*.20,o.ey+Math.sin(ph)*rr*.16,o.ex+Math.cos(ph+jitter)*rr,o.ey+Math.sin(ph+jitter)*rr*.78,t,s.seed+j*92,.75*K,al*strength*.85)}
  }
  R.il8GPT=(c,o,q,t)=>{
    const start=performance.now();c.save();
    for(let i=0;i<4;i++){
      const d=t-timing[i];if(d<0)continue;const p=pose(o,i,t);chargeSeed(c,o,i,t,p);if(p.phase!=='form')trace(c,o,i,t,p);
      if(p.a>.005){lance(c,p.x,p.y,p.an,p.L,p.W,p.a,t,o.slots[i].seed,i===3?1.3:1);if(p.grow>.35&&p.phase==='form'){const u=.40+.12*Math.sin(t*15+i),dx=Math.cos(p.an),dy=Math.sin(p.an),x=p.x-dx*p.L*u,y=p.y-dy*p.L*u,nx=-dy,ny=dx;arc(c,x+nx*p.W*.5,y+ny*p.W*.5,x-dx*p.L*.18-nx*p.W*.5,y-dy*p.L*.18-ny*p.W*.5,t,o.slots[i].seed+19,.9*o.K,p.a*.62)}}
      burst(c,o,i,t);
    }
    // The first three impacts leave accumulated energy at the SAME anchor.
    if(t>=fires[0]+flight[0]&&t<FINAL){let count=0;for(let i=0;i<3;i++)if(t>=fires[i]+flight[i])count++;glow(c,o.ex,o.ey,(9+count*5)*o.K,.24+count*.10,true,.85)}
    c.restore();const ms=performance.now()-start;metrics.frames++;metrics.lastDrawMs=ms;metrics.maxDrawMs=Math.max(metrics.maxDrawMs,ms);
  };
  FD.il8=()=>{
    const t=ilT(),K=FK*1.25,P=FP,origin=point(p.x,p.y-18),aa=Math.atan2(Math.sin(t.a)*.85,Math.cos(t.a)),dist=185*K;
    // Aim at the actual dummy's body if present, not an arbitrary empty point.
    const a=t.e?point(t.e.x,t.e.y-12):point(origin.x+Math.cos(aa)*dist,origin.y+Math.sin(aa)*dist),len=Math.hypot(a.x-origin.x,a.y-origin.y)||1,target=point(origin.x+(a.x-origin.x)*Math.min(1,dist/len),origin.y+(a.y-origin.y)*Math.min(1,dist/len));
    const slots=[-1.42,1.42,-.61,.61].map((off,i)=>{
      const out=aa+PI+off,r=(i===3?84:77)*K,x=origin.x+Math.cos(out)*r,y=origin.y+Math.sin(out)*r*.86-8*K;
      return {x,y,out,aim:angleTo({x,y},target),L:(i===3?105:83)*K,W:(i===3?12.5:9.5)*K,seed:21.3+i*59.8};
    });
    metrics.casts++;const power=window.__sgPow||1;
    add({k:'il8GPT',x:origin.x,y:origin.y,ex:target.x,ey:target.y,K,slots,dur:END,t:3});
    // Straight swept hit tests, ordered by travel. Per-cast power is captured
    // before subsequent attacks can overwrite the lab's global multiplier.
    slots.forEach((s,i)=>{
      const sx=s.x-Math.cos(s.aim)*12*K+Math.cos(s.aim)*s.L*.5,sy=s.y-Math.sin(s.aim)*12*K+Math.sin(s.aim)*s.L*.5,dx=target.x-sx,dy=target.y-sy,D2=dx*dx+dy*dy||1;
      for(const e of live()){
        const ex=e.x,ey=e.y-12,u=((ex-sx)*dx+(ey-sy)*dy)/D2;
        if(u<0||u>1||Math.hypot(ex-sx-u*dx,ey-sy-u*dy)>(i===3?23:16)*K+(e.r||0))continue;
        // Inverse of v=u²(2-u), so damage occurs as the rendered tip arrives.
        let lo=0,hi=1;for(let j=0;j<10;j++){const m=(lo+hi)/2;if(m*m*(2-m)<u)lo=m;else hi=m;}
        at(fires[i]+flight[i]*(lo+hi)/2,()=>{if(e.hp<=0||!live().includes(e))return;damage(e,(i===3?12:8)*P*power,C);const mag=(i===3?20:12)*(e.type==='boss'?.1:e.elite?.5:1);e.x+=Math.cos(s.aim)*mag;e.y+=Math.sin(s.aim)*mag});
      }
      at(fires[i]+flight[i],()=>{const last=i===3,near=last?125*K:70*K;for(const e of live()){
        const dx=e.x-target.x,dy=e.y-12-target.y,r=Math.hypot(dx,dy);if(r>near+(e.r||0))continue;damage(e,(last?26:10)*P*power,C);
        if(last){const angle=r>1?Math.atan2(dy,dx):s.aim,mag=56*(e.type==='boss'?.1:e.elite?.5:1);e.x+=Math.cos(angle)*mag;e.y+=Math.sin(angle)*mag;}
      }});
    });
    // No camera shake/hit-stop: the fourth impact supplies the visual emphasis.
  };
})();
