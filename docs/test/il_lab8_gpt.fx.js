/* AIU nf31 / GPT escort lance v2 — live vector geometry, batched lightning.
   Lab only. No bitmap, offscreen canvas, shadowBlur or per-bolt gradients. */
(() => {
  const PI=Math.PI, TAU8=PI*2, C='#ffb44b';
  const sat=x=>Math.max(0,Math.min(1,x)), mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
  const easeOut=x=>{x=1-sat(x);return 1-x*x*x};
  const angleTo=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const point=(x,y)=>({x,y});
  const timing=[0,.12,.24,.36],fires=[.86,1.035,1.21,1.43],flight=[.22,.22,.22,.23];
  const FINAL=fires[3]+flight[3],END=FINAL+.72;
  const metrics={version:2,casts:0,frames:0,totalDrawMs:0,avgDrawMs:0,maxDrawMs:0,lastDrawMs:0,
    gradientsCreated:0,maxBolts:0,maxSegments:0,maxSparkCount:0,skippedBolts:0};
  window.__il8GPT=metrics;
  // Diagnostic view is opt-in: same lab URL with ?perf=1. No DOM work while
  // rendering, and no overlay at all during the normal creator review.
  if(typeof location!=='undefined'&&typeof document!=='undefined'&&new URLSearchParams(location.search).get('perf')==='1'){
    const show=()=>{
      const el=document.createElement('div');el.id='il8gptPerf';
      el.style.cssText='position:fixed;left:8px;top:170px;z-index:10000;pointer-events:none;background:#151016d9;color:#f3d49c;font:12px/1.5 monospace;padding:7px 10px;border-radius:6px;white-space:pre';
      document.body.appendChild(el);
      const update=()=>{const m=metrics;el.textContent='IL8 GPT v2 · draw CPU\nAvg '+m.avgDrawMs.toFixed(3)+' ms | Max '+m.maxDrawMs.toFixed(3)+' ms\n'+m.frames+' frames | '+m.casts+' casts\nBolts '+m.maxBolts+' | gradients '+m.gradientsCreated};
      update();setInterval(update,1000);
    };
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
  }

  // Fixed noise table. Coherent jitter between 24 Hz samples, alternating
  // hot/cool branches: no random objects, trigonometric hash or allocation per point.
  const RAND=new Float32Array(4096);
  let rng=0x9e3779b9;
  for(let j=0;j<RAND.length;j++){rng^=rng<<13;rng^=rng>>>17;rng^=rng<<5;RAND[j]=(rng>>>0)/4294967296}
  const hash=n=>RAND[(n*131|0)&4095];
  const noise=(n,t)=>{const i=Math.floor(t),a=(n*131|0)+i*19;return mix(RAND[a&4095],RAND[(a+19)&4095],smooth(t-i))*2-1};
  const flick=(seed,t)=>.66+.34*noise(seed,t*23);
  const gCache=new WeakMap();
  function gradients(c){
    let g=gCache.get(c);if(g)return g;
    c.save();c.setTransform(1,0,0,1,0,0);
    const radial=(stops)=>{const q=c.createRadialGradient(0,0,0,0,0,1);for(const [u,col] of stops)q.addColorStop(u,col);return q};
    const linear=(stops)=>{const q=c.createLinearGradient(0,-1,0,1);for(const [u,col] of stops)q.addColorStop(u,col);return q};
    g={halo:radial([[0,'rgba(255,188,79,.38)'],[.37,'rgba(202,95,13,.19)'],[1,'rgba(164,60,4,0)']]),
      hot:radial([[0,'rgba(255,230,157,.75)'],[.26,'rgba(255,167,43,.44)'],[.65,'rgba(184,81,12,.13)'],[1,'rgba(100,45,0,0)']]),
      body:linear([[0,'#99602d'],[.22,'#432717'],[.48,'#101013'],[.70,'#332314'],[1,'#885023']]),
      rim:linear([[0,'#e4a153'],[.32,'#ad6426'],[.57,'#efb566'],[1,'#bc6929']])};
    c.restore();gCache.set(c,g);metrics.gradientsCreated+=4;return g;
  }
  function glow(c,x,y,r,a,hot=false,sy=1){
    if(a<.015||r<1)return;
    c.save();c.translate(x,y);c.scale(r,r*sy);c.globalCompositeOperation='lighter';c.globalAlpha=sat(a);
    c.fillStyle=hot?gradients(c).hot:gradients(c).halo;c.fillRect(-1,-1,2,2);c.restore();
  }

  // A small bank of evolving normalized vector paths, computed once.
  // All outlines and brush fibres are paths (not raster frames); world position,
  // orientation, length, growth, absorption and electricity are live.
  const SHAPES=20;
  const profile=(u,t,seed,side)=>{
    const shaft=.10+.17*Math.sin(PI*sat(u/.60));
    const blade=u<.55?0:Math.pow(Math.sin(PI*sat((u-.55)/.45)),.82)*.75;
    return (shaft+blade)*Math.pow(Math.sin(PI*sat(u)),.43)*
      (1+.074*Math.sin(u*64+t+seed+side*4)+.035*Math.sin(u*139-t*2+seed*2+side));
  };
  const bend=(u,t)=>.05*Math.sin(PI*u)*Math.sin(u*9-t);
  function contour(t,seed,scale){
    const q=new Path2D(),N=25;
    for(let j=0;j<=N;j++){const u=j/N,x=u-1,y=bend(u,t)+profile(u,t,seed,1)*scale;j?q.lineTo(x,y):q.moveTo(x,y)}
    for(let j=N;j>=0;j--){const u=j/N;q.lineTo(u-1,bend(u,t)-profile(u,t,seed,-1)*scale)}
    q.closePath();return q;
  }
  function fibre(q,u,v,y,z,w){
    const mx=(u+v)*.5-1,my=(y+z)*.5;
    q.moveTo(v-1,z);q.quadraticCurveTo(mx,my-w,u-1,y);q.quadraticCurveTo(mx,my+w,v-1,z);q.closePath();
  }
  const shapes=[];
  for(let k=0;k<SHAPES;k++){
    const t=k/SHAPES*TAU8,seed=21.3;
    const rim=contour(t,seed,1.13),body=contour(t,seed,.94),dim=new Path2D(),hot=new Path2D();
    for(let j=0;j<18;j++){
      const f=(hash(j*7+21)+k/SHAPES*(j%3+1))%1,u=.05+f*.93,v=Math.max(.02,u-.05-hash(j*13+2)*.19);
      const side=j%2?1:-1,eta=.22+hash(j*15+5)*.63;
      const y=bend(u,t)+side*profile(u,t,seed,side)*eta,z=bend(v,t)+side*profile(v,t,seed,side)*eta;
      fibre(j%4===0?hot:dim,u,v,y,z,.035+hash(j*9+7)*.06);
    }
    for(let j=0;j<8;j++){
      const u=.16+hash(j*31+2)*.80,v=Math.max(.03,u-.07-hash(j*19+4)*.10),side=j%2?1:-1;
      fibre(j%3===0?hot:dim,u,v,bend(u,t)+side*profile(u,t,seed,side)*.99,bend(v,t)+side*profile(v,t,seed,side)*.99,.044);
    }
    shapes.push({rim,body,dim,hot});
  }
  function lance(c,p,t,i){
    if(p.a<.005||p.L<2)return;
    const s=shapes[(Math.floor(t*25)+i*5)%SHAPES],g=gradients(c);
    c.save();c.translate(p.x,p.y);c.rotate(p.an);c.scale(p.L,p.W);
    c.save();c.translate(-.46,0);c.scale(.64,2.40);c.globalCompositeOperation='lighter';c.globalAlpha=p.a*.72;
    c.fillStyle=g.halo;c.fillRect(-1,-1,2,2);c.restore();
    c.globalCompositeOperation='lighter';c.globalAlpha=p.a*.62;c.fillStyle=g.rim;c.fill(s.rim);
    c.globalCompositeOperation='source-over';c.globalAlpha=p.a*.97;c.fillStyle=g.body;c.fill(s.body);
    c.globalCompositeOperation='lighter';c.globalAlpha=p.a*.67;c.fillStyle='#e69a47';c.fill(s.dim);
    c.globalAlpha=p.a*(.60+.20*flick(i*7,t));c.fillStyle='#ffdb92';c.fill(s.hot);c.restore();
  }

  // Three lightning intensity tiers. Each one is a reusable command buffer
  // (x,y,move/line); each rendered at most twice. Every fork starts at an
  // actual vertex of its trunk. Staggered jagged short branches, not tentacles.
  const MAX_BOLTS=48,MAX_SEGMENTS=640,MAX_SPARKS=104;
  const bolts=Array.from({length:3},()=>new Float32Array(MAX_SEGMENTS*3));
  const lengths=new Int32Array(3);
  const sparks=Array.from({length:2},()=>new Float32Array(MAX_SPARKS*8));
  const sparkLengths=new Int32Array(2);
  let boltCount=0,segmentCount=0,sparkCount=0;
  function resetBatch(){lengths.fill(0);sparkLengths.fill(0);boltCount=segmentCount=sparkCount=0}
  function emit(tier,x,y,move){
    const a=bolts[tier],j=lengths[tier];if(j+3>a.length||segmentCount>=MAX_SEGMENTS)return;
    a[j]=x;a[j+1]=y;a[j+2]=move?1:0;lengths[tier]=j+3;segmentCount++;
  }
  function bolt(x,y,ex,ey,t,seed,intensity,K,forks=1){
    if(intensity<.105)return;
    if(boltCount>=MAX_BOLTS||segmentCount+20>=MAX_SEGMENTS){metrics.skippedBolts++;return}
    const dx=ex-x,dy=ey-y,L=Math.hypot(dx,dy);if(L<3*K)return;
    const tier=intensity>.70?2:intensity>.36?1:0,ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
    const n=Math.min(12,Math.max(3,Math.ceil(L/(11*K)))),jit=Math.min(9*K,L*.14);
    let bx=x,by=y,active=-1;boltCount++;
    // Taper/brightness changes along the trunk. Adjacent segments stay joined
    // inside each tier, with dim tips rather than a uniform thick neon outline.
    let fx=x,fy=y,gx=x,gy=y;
    const b1=Math.max(1,Math.floor(n*.34)),b2=Math.min(n-1,Math.ceil(n*.67));
    const maxAlong=Math.min(2.4*K,L/n*.22);
    for(let j=1;j<=n;j++){
      const u=j/n,off=j===n?0:noise(seed+j*13,t*25)*jit*Math.min(1,u*4,(1-u)*4);
      const along=j===n?0:noise(seed+j*29,t*18)*maxAlong;
      const xx=x+dx*u+nx*off+ux*along,yy=y+dy*u+ny*off+uy*along;
      const f=intensity*(.70+.30*noise(seed+j*37,t*20))*(1-.52*u*u);
      const band=f>.57?2:f>.28?1:0;
      if(band!==active){emit(band,bx,by,true);active=band}
      emit(band,xx,yy,false);bx=xx;by=yy;
      if(j===b1){fx=bx;fy=by}if(j===b2){gx=bx;gy=by}
    }
    for(let j=0;j<forks;j++){
      const ox=j?gx:fx,oy=j?gy:fy,side=noise(seed+j*34+6,t*20)>=0?1:-1,fr=.50+.50*hash(seed+j*47+3),fl=Math.min(L*.25,19*K)*fr;
      if(fl<2*K)continue;
      const z=side*(.53+.33*hash(seed+j*19)),vx=ux*.62+nx*z,vy=uy*.62+ny*z,ft=Math.max(0,tier-1);
      emit(ft,ox,oy,true);emit(ft,ox+vx*fl*.46+nx*side*fl*.18,oy+vy*fl*.46+ny*side*fl*.18,false);
      emit(ft,ox+vx*fl,oy+vy*fl,false);
    }
  }
  function spark(x,y,an,len,w,a){
    if(a<.12||len<1||sparkCount>=MAX_SPARKS)return;
    const tier=a>.55?1:0,buf=sparks[tier],j=sparkLengths[tier];if(j+8>buf.length)return;
    const dx=Math.cos(an),dy=Math.sin(an),nx=-dy*w,ny=dx*w;
    buf[j]=x-dx*len;buf[j+1]=y-dy*len;buf[j+2]=x-dx*len*.28+nx;buf[j+3]=y-dy*len*.28+ny;
    buf[j+4]=x;buf[j+5]=y;buf[j+6]=x-dx*len*.28-nx;buf[j+7]=y-dy*len*.28-ny;
    sparkLengths[tier]+=8;sparkCount++;
  }
  const widths=[.54,1.02,1.61],outer=['#86481e','#b66b29','#e59d4c'],cores=['#d49b56','#edb76a','#ffe2a6'];
  const outerAlpha=[.15,.20,.24],coreAlpha=[.42,.70,.86],strengths=[.48,.64,.80,1],radii=[38,53,70,110],counts=[3,4,5,10];
  const POSES=Array.from({length:4},()=>({}));
  function flush(c,K){
    c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
    for(let i=0;i<3;i++){
      const b=bolts[i],n=lengths[i];if(!n)continue;c.beginPath();
      for(let j=0;j<n;j+=3){b[j+2]?c.moveTo(b[j],b[j+1]):c.lineTo(b[j],b[j+1])}
      c.globalAlpha=outerAlpha[i];c.strokeStyle=outer[i];c.lineWidth=widths[i]*K*2.15;c.stroke();
      c.globalAlpha=coreAlpha[i];c.strokeStyle=cores[i];c.lineWidth=widths[i]*K;c.stroke();
    }
    for(let i=0;i<2;i++){
      const b=sparks[i],n=sparkLengths[i];if(!n)continue;c.beginPath();
      for(let j=0;j<n;j+=8){c.moveTo(b[j],b[j+1]);c.quadraticCurveTo(b[j+2],b[j+3],b[j+4],b[j+5]);c.quadraticCurveTo(b[j+6],b[j+7],b[j],b[j+1]);c.closePath()}
      c.globalAlpha=i?.77:.37;c.fillStyle=i?'#ffd791':'#e58b38';c.fill();
    }
    c.restore();
  }

  function pose(o,i,t){
    const s=o.slots[i],b=timing[i],f=fires[i],h=flight[i],K=o.K,local=t-b,p=POSES[i];
    const grow=smooth((local-.03)/.32),g=.035+.965*grow,lock=smooth((local-.16)/.30),pull=smooth((t-(f-.13))/.13);
    const an=turn(s.out,s.aim,lock),bob=Math.sin(local*7+i*1.8)*2.4*K*grow*(1-pull),cx=s.x-Math.cos(s.aim)*pull*12*K,cy=s.y-Math.sin(s.aim)*pull*12*K+bob;
    const L=s.L*g,W=s.W*(.12+.88*Math.pow(g,.72)),tx=cx+Math.cos(an)*L*.50,ty=cy+Math.sin(an)*L*.50;
    if(t<f){p.x=tx;p.y=ty;p.an=an;p.L=L;p.W=W;p.a=smooth(local/.08);p.grow=grow;p.phase=0;p.cx=cx;p.cy=cy;return p}
    const sx=s.x-Math.cos(s.aim)*12*K+Math.cos(s.aim)*s.L*.50,sy=s.y-Math.sin(s.aim)*12*K+Math.sin(s.aim)*s.L*.50;
    if(t<f+h){const u=sat((t-f)/h),v=u*u*(2-u),sn=Math.sin(PI*u);p.x=mix(sx,o.ex,v);p.y=mix(sy,o.ey,v);p.an=s.aim;p.L=s.L*(1+.10*sn);p.W=s.W*(1-.13*sn);p.a=1;p.grow=1;p.phase=1;p.sx=sx;p.sy=sy;p.u=u;return p}
    const hit=t-f-h,hold=i===3?.04:.055,fade=smooth((hit-hold)/.18);
    p.x=o.ex;p.y=o.ey;p.an=s.aim;p.L=s.L*(1-.97*fade);p.W=s.W*(1-.90*fade);p.a=1-fade;p.grow=1;p.phase=2;p.sx=sx;p.sy=sy;p.u=1;return p;
  }
  function chargeSeed(c,o,i,t,p){
    const s=o.slots[i],d=t-timing[i],K=o.K;if(d<0||d>.42)return;
    const u=smooth(d/.13),x=mix(o.x,s.x,u),y=mix(o.y,s.y,u),a=1-smooth((d-.16)/.26);
    glow(c,x,y,(6+12*u)*K,a*.94,true);
    // Moving transfer front, main current with actual forks and two shorter
    // offset after-currents. Endpoints stay on the player and seed.
    if(d<.24){
      const Q=smooth(d/.095)*(1-smooth((d-.12)/.12));
      bolt(o.x,o.y,x,y,t,91+i*29,.92*Q,K,2);
      const dx=x-o.x,dy=y-o.y,r=Math.hypot(dx,dy)||1,nx=-dy/r,ny=dx/r;
      for(let j=0;j<2;j++){
        const u=.13+j*.23,v=Math.min(1,u+.47),off=(j?1:-1)*5*K;
        bolt(o.x+dx*u+nx*off,o.y+dy*u+ny*off,o.x+dx*v-nx*off*.35,o.y+dy*v-ny*off*.35,t,213+i*47+j*13,Q*.57*flick(j+i,t),K,1);
      }
    }
    for(let j=0;j<5;j++){const ph=hash(i*71+j*53)*TAU8,r=(18+hash(j*8+i)*18)*K*(1-smooth(d/.33));const z=ph+d*2;spark(s.x+Math.cos(z)*r,s.y+Math.sin(z)*r,ph+PI,7*K,.9*K,a*.7)}
  }
  function hovering(o,i,t,p){
    if(p.phase!==0||p.grow<.24||p.a<.08)return;
    const K=o.K,dx=Math.cos(p.an),dy=Math.sin(p.an),nx=-dy,ny=dx,seed=o.slots[i].seed;
    // Crawling segments along the shaft, not independent long ribbons.
    // Endpoints hug alternating sides. Short side-branches change rhythm.
    const strength=p.a*smooth((p.grow-.24)/.57);
    for(let j=0;j<4;j++){
      const u=.12+j*.20+.085*noise(seed+j*9,t*9),v=Math.min(.98,u+.19+.05*hash(seed+j));
      const side=(j+i)%2?1:-1,off=p.W*(.48+.25*flick(seed+j,t));
      const x=p.x-dx*p.L*u,y=p.y-dy*p.L*u,ex=p.x-dx*p.L*v,ey=p.y-dy*p.L*v;
      const pulse=.53+.47*flick(seed+j*41,t+u);
      bolt(x+nx*side*off,y+ny*side*off,ex-nx*side*off*.72,ey-ny*side*off*.72,t,seed+j*23,strength*pulse*.85,K,1);
    }
    // Small crackling corona runs from shoulder to tip before launch.
    const ready=smooth((t-(fires[i]-.19))/.19);
    if(ready>.08)bolt(p.x-dx*p.L*.52+nx*p.W*.3,p.y-dy*p.L*.52+ny*p.W*.3,p.x+dx*3*K,p.y+dy*3*K,t,seed+77,ready*.91,K,2);
  }
  function trace(o,i,t,p){
    const s=o.slots[i],dt=t-fires[i],h=flight[i],K=o.K;if(dt<0||dt>h+.34)return;
    const u=sat(dt/h),fade=1-smooth((dt-h)/.34),v=u*u*(2-u),x=mix(p.sx,o.ex,v),y=mix(p.sy,o.ey,v),dx=x-p.sx,dy=y-p.sy,D=Math.hypot(dx,dy);
    if(D<3*K)return;
    const nx=-dy/D,ny=dx/D,an=s.aim;
    // Continuous rear-to-tip current across the actual travelled distance,
    // broken into short timed segments so the head is hot and tail decays.
    for(let j=0;j<4;j++){
      const q=j*.25,z=Math.min(1,q+.29),a=fade*(.47+.13*j)*(.64+.36*flick(s.seed+j*29,t));
      const off=(j%2?1:-1)*Math.min(5*K,D*.04);
      bolt(p.sx+dx*q+nx*off,p.sy+dy*q+ny*off,p.sx+dx*z-nx*off*.34,p.sy+dy*z-ny*off*.34,t,s.seed+j*37,a,K,2);
    }
    // A second, finer intermittent string along the wake.
    for(let j=0;j<3;j++){
      const q=.11+j*.27,z=Math.min(1,q+.19),off=noise(s.seed+j*8,t*18)*7*K;
      bolt(p.sx+dx*q+nx*off,p.sy+dy*q+ny*off,p.sx+dx*z-nx*off,p.sy+dy*z-ny*off,t,s.seed+j*43+308,fade*.49*flick(s.seed+j,t),K,1);
    }
    for(let j=0;j<7;j++){
      const q=(hash(s.seed+j*12)+t*.66)%1,off=noise(s.seed+j,t*17)*6*K;
      spark(p.sx+dx*q+nx*off,p.sy+dy*q+ny*off,an,(9+hash(j+s.seed)*27)*K,.85*K,fade*(.34+.48*q));
    }
  }
  function burst(c,o,i,t){
    const d=t-fires[i]-flight[i],K=o.K,last=i===3,T=last?.72:.31;if(d<0||d>=T)return;
    const s=o.slots[i],rise=easeOut(d/.12),fade=1-smooth(d/T),strength=strengths[i],radius=radii[i]*K;
    // Local restrained bloom; the lightning itself supplies the impact.
    glow(c,o.ex,o.ey,(7*K+radius*.65*rise),fade*strength*.85,false,.78);
    if(d<.16)glow(c,o.ex,o.ey,(last?20:10)*K*(1+.4*rise),Math.exp(-d*17)*strength*.75,true);
    const n=last?24:9;
    for(let j=0;j<n;j++){
      const q=hash(s.seed+j*17.1),an=s.aim+(q-.5)*(last?TAU8:2.8),sp=(50+hash(s.seed+j*4.8)*(last?280:190))*K,life=(last?.33:.15)+hash(j*31+i)*(last?.22:.13);
      if(d>life)continue;const dis=sp*(d-d*d/(2*life));
      spark(o.ex+Math.cos(an)*dis,o.ey+Math.sin(an)*dis*.80,an,(5+hash(j*47)*19)*K*(1-d/life*.7),(.55+hash(j+i*17)*.9)*K,(1-d/life)*strength);
    }
    // Each impact is larger. Staggered, unequal, forward-biased discharge
    // roots emerge from the compressed hit area, not a symmetric star.
    const count=counts[i];
    for(let j=0;j<count;j++){
      const onset=j*(last?.020:.018),dt=d-onset;if(dt<=0)continue;
      const env=smooth(dt/.045)*(1-smooth((dt-(last?.14:.09))/(last?.40:.20)));
      const ph=s.aim+((j+.08+hash(s.seed+j*11.5)*.92)/count-.5)*(last?5.1:3.3);
      const main=!last||j%3===0,rr=radius*(main?(.73+.27*hash(j*38+i+8)):(.29+.41*hash(j*38+i+8)))*easeOut(dt/(last?.19:.12));
      const off=(4+hash(j*13+2)*9)*K,px=o.ex+Math.cos(ph)*off,py=o.ey+Math.sin(ph)*off*.72;
      bolt(px,py,o.ex+Math.cos(ph)*rr,o.ey+Math.sin(ph)*rr*.78,t,s.seed+j*92,strength*env*(main?.98:.66)*(.78+.22*flick(s.seed+j,t)),K,last?2:1);
      if(last&&j%2===0&&dt>.052){
        const q=ph+(j%4?-.32:.32);
        bolt(o.ex+Math.cos(ph)*rr*.42,o.ey+Math.sin(ph)*rr*.32,o.ex+Math.cos(q)*rr*.76,o.ey+Math.sin(q)*rr*.60,t,s.seed+j*92+812,.56*env*flick(j,t),K,1);
      }
    }
  }
  R.il8GPT=(c,o,q,t)=>{
    const start=performance.now();resetBatch();c.save();gradients(c);
    for(let i=0;i<4;i++){
      if(t<timing[i])continue;
      const p=pose(o,i,t);chargeSeed(c,o,i,t,p);
      if(p.phase!==0)trace(o,i,t,p);
      if(p.a>.005){lance(c,p,t,i);hovering(o,i,t,p)}
      burst(c,o,i,t);
    }
    if(t>=fires[0]+flight[0]&&t<FINAL){
      let count=0;for(let i=0;i<3;i++)if(t>=fires[i]+flight[i])count++;
      glow(c,o.ex,o.ey,(10+count*5)*o.K,.27+count*.10,true,.83);
      // Charge remains at the common impact point between shots.
      for(let j=0;j<count+1;j++){
        const a=hash(j*39+3)*TAU8,r=(10+5*count)*o.K;
        bolt(o.ex+Math.cos(a)*r*.23,o.ey+Math.sin(a)*r*.23,o.ex+Math.cos(a+.2)*r,o.ey+Math.sin(a+.2)*r*.76,t,379+j*13,(.40+.12*count)*flick(j*4,t),o.K,1);
      }
    }
    flush(c,o.K);c.restore();const ms=performance.now()-start;
    metrics.frames++;metrics.lastDrawMs=ms;metrics.totalDrawMs+=ms;metrics.avgDrawMs=metrics.totalDrawMs/metrics.frames;metrics.maxDrawMs=Math.max(metrics.maxDrawMs,ms);
    metrics.maxBolts=Math.max(metrics.maxBolts,boltCount);metrics.maxSegments=Math.max(metrics.maxSegments,segmentCount);metrics.maxSparkCount=Math.max(metrics.maxSparkCount,sparkCount);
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
