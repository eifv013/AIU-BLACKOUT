/* AIU nf32 WOLF PACK / five independent procedural prototypes.
   Lab only. Animated vector wolf anatomy + batched electrical trunks/forks.
   No images, copied slash assets, shadowBlur or per-frame gradients. */
(()=>{
  const PI=Math.PI,TAU=2*PI,C='#e9d570',sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
  const smooth=x=>{x=sat(x);return x*x*(3-2*x)},out=x=>{x=1-sat(x);return 1-x*x*x};
  const rnds=new Float32Array(4096);let rseed=0x41a7d33f;
  for(let i=0;i<rnds.length;i++){rseed^=rseed<<13;rseed^=rseed>>>17;rseed^=rseed<<5;rnds[i]=(rseed>>>0)/4294967296}
  const rnd=n=>rnds[(n*131|0)&4095];
  const noise=(n,t)=>{const i=Math.floor(t),a=(n*131|0)+i*19;return mix(rnds[a&4095],rnds[(a+19)&4095],smooth(t-i))*2-1};
  const flick=(n,t)=>.69+.31*noise(n,t*23);
  const names=['삼각 매복','교차 질주','연쇄 추격','포위 섬멸','낙뢰 분열'];
  const stats=Array.from({length:5},(_,i)=>({id:i+1,name:names[i],casts:0,frames:0,avgDrawMs:0,totalDrawMs:0,maxDrawMs:0,lastDrawMs:0,maxBolts:0,maxPoints:0,dropped:0}));
  const wp={version:1,variants:stats,active:1,gradientsCreated:0};window.__wpGPT=wp;

  // Precomputed world-independent silhouettes: separate shadow limbs, gallop
  // phases, angular muscular shoulders, pointed ears, long muzzle and wispy tail.
  // Curves are vector paths, NOT sprites. Only the charge, gait, turn and position
  // are changed in motion; all paths retain crisp native-resolution edges.
  function poly(q,a){q.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)q.lineTo(a[i],a[i+1]);q.closePath()}
  function leg(q,x,y,ex,ey,kx,ky,w){
    const dx=kx-x,dy=ky-y,l=Math.hypot(dx,dy)||1,nx=-dy/l*w,ny=dx/l*w;
    const dx2=ex-kx,dy2=ey-ky,l2=Math.hypot(dx2,dy2)||1,mx=-dy2/l2*w*.55,my=dx2/l2*w*.55;
    poly(q,[x+nx,y+ny,kx+nx*.72,ky+ny*.72,ex+mx,ey+my,ex+dx2/l2*5,ey+dy2/l2*5,ex-mx,ey-my,kx-mx,ky-my,x-nx,y-ny]);
  }
  const poses=[];
  for(let i=0;i<20;i++){
    const a=i/20*TAU,s=Math.sin(a),ss=Math.sin(a+PI*.76),st=Math.sin(a+PI*.34);
    const body=new Path2D(),near=new Path2D(),far=new Path2D(),edges=new Path2D(),grain=new Path2D(),eyes=new Path2D(),fang=new Path2D();
    // Wolf core deliberately irregular, silhouette recognizably lupine in flight.
    poly(body,[-72,-9+s*3,-61,-17+s*3,-49,-10,-40,-12,-33,-20,-23,-19,-14,-22,-6,-16,3,-20,12,-25,18,-29,20,-41,26,-31,28,-26,35,-36,38,-24,45,-20,54,-18,60,-13,55,-9,45,-8,51,-3,43,0,32,-3,23,2,15,10,3,13,-9,10,-23,7,-33,11,-42,5,-52,-5,-63,-4+s*3]);
    // Hind hocks bend backwards; forelegs alternate reach and tuck in four offsets.
    leg(far,-30,3,-39+ss*11,22-Math.max(0,ss)*8,-46+ss*8,13,4.6);
    leg(far,12,4,26+st*12,20-Math.max(0,st)*9,14+st*7,17,4.5);
    leg(near,-33,5,-49+s*16,26-Math.max(0,s)*12,-43+s*9,17,5.4);
    leg(near,15,7,31-ss*15,26-Math.max(0,-ss)*11,19-ss*8,17,5.0);
    // Selected edge fragments, never a full gold outline.
    poly(edges,[-72,-9+s*3,-61,-17+s*3,-49,-10,-61,-12+s*3,-70,-7+s*3]);
    poly(edges,[-40,-12,-33,-20,-23,-19,-14,-22,-6,-16,-14,-19,-22,-16,-32,-17]);
    poly(edges,[3,-20,12,-25,18,-29,20,-41,22,-36,21,-28,13,-21,7,-17]);
    poly(edges,[28,-26,35,-36,38,-24,45,-20,54,-18,59,-13,54,-15,43,-17,36,-21,34,-29]);
    poly(edges,[55,-9,45,-8,51,-3,43,0,47,-3,41,-9,52,-11]);
    poly(edges,[15,7,19-ss*8,17,31-ss*15,26-Math.max(0,-ss)*11,26-ss*15,23-Math.max(0,-ss)*10,17-ss*8,15]);
    poly(edges,[-33,5,-43+s*9,17,-49+s*16,26-Math.max(0,s)*12,-48+s*16,22-Math.max(0,s)*10,-39+s*9,16]);
    // Striated, fragmented energy marks across neck/back/chest.
    for(let j=0;j<11;j++){
      const x=-45+j*7.5+noise(j+11,i*.43)*4,y=-10+noise(j+47,i*.63)*9,w=5+rnd(j*9+3)*14;
      poly(grain,[x-w,y+4,x-1,y-1,x+w*.48,y-5,x+1,y+1]);
    }
    poly(grain,[12,-16,19,-20,16,-5,5,6,11,-6]);
    poly(grain,[34,-18,47,-15,33,-13,25,-17]);
    poly(eyes,[34,-17,41,-15,35,-13,31,-15]);
    poly(fang,[49,-8,45,-4,45,-8]);poly(fang,[43,-7,40,-3,40,-7]);
    poses.push({body,far,near,edges,grain,eyes,fang});
  }
  const gradientCache=new WeakMap();
  function gradients(c){let g=gradientCache.get(c);if(g)return g;c.save();c.setTransform(1,0,0,1,0,0);
    const radial=(a)=>{const x=c.createRadialGradient(0,0,0,0,0,1);for(const [u,k] of a)x.addColorStop(u,k);return x};
    g={amber:radial([[0,'rgba(224,183,69,.38)'],[.3,'rgba(152,102,21,.17)'],[1,'rgba(110,66,4,0)']]),
       hot:radial([[0,'rgba(255,235,151,.68)'],[.24,'rgba(222,168,50,.40)'],[.65,'rgba(143,88,10,.12)'],[1,'rgba(99,60,0,0)']])};
    c.restore();gradientCache.set(c,g);wp.gradientsCreated+=2;return g;
  }
  function glow(c,x,y,r,a,hot=false,stretch=1){if(a<.02||r<1)return;c.save();c.translate(x,y);c.scale(r,r*stretch);c.globalCompositeOperation='lighter';c.globalAlpha=sat(a);c.fillStyle=hot?gradients(c).hot:gradients(c).amber;c.fillRect(-1,-1,2,2);c.restore()}
  function wolf(c,x,y,a,scale,alpha,age,seed){
    if(alpha<.015||scale<.025)return;const p=poses[(Math.floor(age*31)+seed)%20],g=gradients(c);
    c.save();c.translate(x,y);c.rotate(a>PI/2?a-PI:a<-PI/2?a+PI:a);c.scale(Math.abs(a)>PI/2?-scale:scale,scale*.90);
    c.save();c.translate(-5,-4);c.scale(76,32);c.globalCompositeOperation='lighter';c.globalAlpha=alpha*.67;c.fillStyle=g.amber;c.fillRect(-1,-1,2,2);c.restore();
    c.globalCompositeOperation='source-over';c.globalAlpha=alpha*.73;c.fillStyle='#291f14';c.fill(p.far);
    c.globalAlpha=alpha*.95;c.fillStyle='#100f13';c.fill(p.body);c.fillStyle='#18151a';c.fill(p.near);
    c.globalCompositeOperation='lighter';c.globalAlpha=alpha*.69;c.fillStyle='#b98c31';c.fill(p.edges);
    c.globalAlpha=alpha*(.46+.24*flick(seed,age));c.fillStyle='#8f6b29';c.fill(p.grain);
    c.globalAlpha=alpha*.91;c.fillStyle='#f6dd85';c.fill(p.eyes);c.globalAlpha=alpha*.66;c.fill(p.fang);
    c.restore();
  }

  // Fixed reusable buffers, three tapered electrical layers, and two spark/slash
  // tiers. Branches start at trunk vertices. Maximum 6 strokes + 2 fills / cast.
  const MAX_BOLTS=56,MAX_POINTS=820,MAX_BITS=150;
  const bbuf=Array.from({length:3},()=>new Float32Array(MAX_POINTS*3)),blen=new Int32Array(3);
  const sbuf=Array.from({length:2},()=>new Float32Array(MAX_BITS*8)),slen=new Int32Array(2);
  const widths=[.62,1.12,1.85],cores=['#cba84c','#e8c968','#ffe7a0'],outer=['#8a681e','#a98831','#c8a042'],coreA=[.43,.68,.84],outA=[.14,.18,.22];
  let nBolts=0,nPoints=0,nBits=0,nDrop=0;
  function reset(){blen.fill(0);slen.fill(0);nBolts=nPoints=nBits=nDrop=0}
  function emit(b,x,y,m){if(nPoints>=MAX_POINTS)return;const q=bbuf[b],j=blen[b];if(j+3>q.length)return;q[j]=x;q[j+1]=y;q[j+2]=m?1:0;blen[b]=j+3;nPoints++}
  function bolt(x,y,ex,ey,t,seed,a,K,forks=1){
    if(a<.11)return;if(nBolts>=MAX_BOLTS||nPoints+26>=MAX_POINTS){nDrop++;return}
    const dx=ex-x,dy=ey-y,L=Math.hypot(dx,dy);if(L<3*K)return;
    const ux=dx/L,uy=dy/L,nx=-uy,ny=ux,N=Math.min(13,Math.max(3,Math.ceil(L/(11*K)))),jit=Math.min(10*K,L*.15);
    const j1=Math.max(1,Math.floor(N*.35)),j2=Math.min(N-1,Math.ceil(N*.67));let ax=x,ay=y,bx=x,by=y,hx=x,hy=y,prev=-1;nBolts++;
    for(let j=1;j<=N;j++){
      const u=j/N,v=j===N?0:noise(seed+j*13,t*25)*jit*Math.min(1,u*4,(1-u)*4);
      const xx=x+dx*u+nx*v,yy=y+dy*u+ny*v;
      const brightness=a*(.73+.27*noise(seed+j*37,t*21))*(1-.40*u*u),band=brightness>.58?2:brightness>.28?1:0;
      if(band!==prev){emit(band,hx,hy,true);prev=band}emit(band,xx,yy,false);hx=xx;hy=yy;
      if(j===j1){ax=xx;ay=yy}if(j===j2){bx=xx;by=yy}
    }
    for(let j=0;j<forks;j++){
      const x0=j?bx:ax,y0=j?by:ay,sign=noise(seed+j*33,t*19)>0?1:-1,l=Math.min(19*K,L*.26)*(.53+.47*rnd(seed+j*17));
      if(l<2*K)continue;const vx=ux*.66+nx*sign*.73,vy=uy*.66+ny*sign*.73,k=a>.61?1:0;
      emit(k,x0,y0,true);emit(k,x0+vx*l*.52+nx*sign*l*.13,y0+vy*l*.52+ny*sign*l*.13,false);emit(0,x0+vx*l*.52+nx*sign*l*.13,y0+vy*l*.52+ny*sign*l*.13,true);emit(0,x0+vx*l,y0+vy*l,false)
    }
  }
  function shard(x,y,a,L,w,v){if(v<.10||L<1||nBits>=MAX_BITS)return;const k=v>.58?1:0,q=sbuf[k],j=slen[k],dx=Math.cos(a),dy=Math.sin(a),nx=-dy*w,ny=dx*w;
    q[j]=x-dx*L;q[j+1]=y-dy*L;q[j+2]=x-dx*L*.28+nx;q[j+3]=y-dy*L*.28+ny;q[j+4]=x;q[j+5]=y;q[j+6]=x-dx*L*.28-nx;q[j+7]=y-dy*L*.28-ny;slen[k]+=8;nBits++;
  }
  function flush(c,K){
    c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
    for(let k=0;k<3;k++){const q=bbuf[k],n=blen[k];if(!n)continue;c.beginPath();for(let j=0;j<n;j+=3){q[j+2]?c.moveTo(q[j],q[j+1]):c.lineTo(q[j],q[j+1])}
      c.globalAlpha=outA[k];c.strokeStyle=outer[k];c.lineWidth=widths[k]*K*2.15;c.stroke();c.globalAlpha=coreA[k];c.strokeStyle=cores[k];c.lineWidth=widths[k]*K;c.stroke()}
    for(let k=0;k<2;k++){const q=sbuf[k],n=slen[k];if(!n)continue;c.beginPath();for(let j=0;j<n;j+=8){c.moveTo(q[j],q[j+1]);c.quadraticCurveTo(q[j+2],q[j+3],q[j+4],q[j+5]);c.quadraticCurveTo(q[j+6],q[j+7],q[j],q[j+1]);c.closePath()}c.globalAlpha=k?.73:.39;c.fillStyle=k?'#f8df94':'#be943d';c.fill()}
    c.restore();
  }

  // Each route has independent start/end, time, shape and energy.
  // Wolves gather at their origin, accelerate, then unravel into claw streaks.
  const pt=(x,y)=>({x,y}),polar=(x,y,a,r)=>pt(x+Math.cos(a)*r,y+Math.sin(a)*r*.82);
  const near=(x,y,es,used,limit=300)=>{let best=null,D=limit;for(const e of es){if(used.has(e))continue;const d=Math.hypot(e.x-x,e.y-12-y);if(d<D){D=d;best=e}}return best};
  const targetOf=(e,f)=>e?pt(e.x,e.y-12):f;
  const route=(o,a,b,delay,travel,size,energy,form=.23)=>{
    const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
    o.routes.push({sx:a.x,sy:a.y,ex:b.x,ey:b.y,dx,dy,L,an:Math.atan2(dy,dx),delay,travel,form,size,energy,seed:17+o.routes.length*53});
    return delay+form+travel;
  };
  const pulse=(o,x,y,delay,radius,energy,an,type=0)=>o.pulses.push({x,y,delay,radius,energy,an,seed:391+o.pulses.length*67,type});
  const clampTarget=(o,t,max)=>{const dx=t.x-o.x,dy=t.y-o.y,L=Math.hypot(dx,dy)||1,q=Math.min(1,max/L);return pt(o.x+dx*q,o.y+dy*q)};
  function plan(id){
    const p0=pt(p.x,p.y-18),t=fdT(),K=FK,aa=Math.atan2(Math.sin(t.a)*.82,Math.cos(t.a));
    const es=live().filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<360*K);
    const primary=clampTarget({x:p0.x,y:p0.y},targetOf(t.e,polar(p0.x,p0.y,aa,125*K)),195*K);
    const o={k:'wpGPT',id,x:p0.x,y:p0.y,ex:primary.x,ey:primary.y,K,aa,routes:[],pulses:[],dur:2.44,t:3};
    const used=new Set();
    if(id===1){
      // Ambush: independent flank wolves materialize around the hunted target;
      // staggered converging strikes, then the larger alpha from the agent.
      for(let j=0;j<3;j++){
        const off=[-1.38,1.35,2.82][j],s=polar(primary.x,primary.y,aa+off,(j===2?96:112)*K);
        const h=route(o,s,primary,.05+j*.12,.28+j*.02,.72+j*.05,.58+j*.11,.25);
        pulse(o,primary.x,primary.y,h,32+j*9,.53+j*.12,aa+off+PI,0);
      }
      const h=route(o,p0,primary,.56,.26,1.02,1,.28);
      pulse(o,primary.x,primary.y,h,104*K,1,aa,1);o.dur=h+.66;
    }else if(id===2){
      // Intersecting hunting lanes: two pairs run from opposing sides,
      // crossing the prey field and continuing through to the opposite edges.
      const center=pt(p0.x+Math.cos(aa)*53*K,p0.y+Math.sin(aa)*44*K);
      for(let j=0;j<4;j++){
        const an=aa+[.70,-.72,PI+.70,PI-.72][j],s=polar(center.x,center.y,an+PI,151*K),e=polar(center.x,center.y,an,151*K);
        const h=route(o,s,e,.03+(j%2)*.13+(j>=2?.24:0),.60,.73+(j>=2?.13:0),.73+(j>=2?.18:0),.22);
        pulse(o,e.x,e.y,h,44*K,.55+j*.08,an,0);
      }
      pulse(o,center.x,center.y,1.01,112*K,1,aa,2);o.dur=1.80;
    }else if(id===3){
      // Relay pursuit: each bite is the next wolf's birthplace. Choose actual
      // distinct nearby monsters, then leap sideways to the next one.
      let current=p0,delay=.04;
      for(let j=0;j<4;j++){
        let e=j===0?t.e:near(current.x,current.y,es,used,235*K);if(e)used.add(e);
        let dest=targetOf(e,polar(current.x,current.y,aa+(j%2?1.15:-1.0),100*K));
        dest=clampTarget({x:p0.x,y:p0.y},dest,205*K);
        const h=route(o,current,dest,delay,.27,j===3?.97:.65+j*.09,.55+j*.15,j===0?.24:.12);
        pulse(o,dest.x,dest.y,h,(j===3?96:32+j*14)*K,.55+j*.15,Math.atan2(dest.y-current.y,dest.x-current.x),j===3?1:0);
        current=dest;delay=h-.035;
      }
      o.dur=delay+.70;
    }else if(id===4){
      // Encirclement: independent wolves develop at separated outer positions,
      // then rush inward through the enemy line. No circular boundary or orbit.
      const center=pt(p0.x+Math.cos(aa)*20*K,p0.y+Math.sin(aa)*16*K);
      for(let j=0;j<5;j++){
        const an=aa+j*TAU/5+.10,s=polar(center.x,center.y,an,185*K);
        const e=polar(center.x,center.y,an+PI,14*K),h=route(o,s,e,.06+j*.086,.34,.74+(j===4?.18:0),.62+j*.07,.38-j*.025);
        pulse(o,e.x,e.y,h,37*K,.52+j*.075,an+PI,0);
      }
      pulse(o,center.x,center.y,1.17,122*K,1,aa,3);o.dur=1.84;
    }else{
      // Storm multiplication: vertical lightning hits the first birthplace.
      // One hunter leaps to a fork, two diverge, then four offspring appear at
      // those two impact anchors and clear outward in separate directions.
      const seed=pt(p0.x+Math.cos(aa)*33*K,p0.y+Math.sin(aa)*26*K);
      pulse(o,seed.x,seed.y,.06,36*K,.72,aa,4);
      const h0=route(o,seed,primary,.12,.28,.92,.80,.21);pulse(o,primary.x,primary.y,h0,53*K,.74,aa,0);
      if(t.e)used.add(t.e);
      const forks=[];
      for(let j=0;j<2;j++){
        const f=polar(primary.x,primary.y,aa+PI+(j?1.05:-1.05),110*K),e=near(f.x,f.y,es,used,125*K);if(e)used.add(e);
        const dest=clampTarget({x:p0.x,y:p0.y},targetOf(e,f),199*K);
        const h=route(o,primary,dest,h0-.025+j*.035,.28,.77,.84,.13);
        pulse(o,dest.x,dest.y,h,57*K,.80,Math.atan2(dest.y-primary.y,dest.x-primary.x),0);forks.push({dest,h});
      }
      for(let j=0;j<4;j++){
        const b=forks[j>>1],f=polar(b.dest.x,b.dest.y,aa+(j%2?1.6:-1.6)+(j>=2?PI*.65:0),100*K),e=near(f.x,f.y,es,used,130*K);if(e)used.add(e);
        const dest=clampTarget({x:p0.x,y:p0.y},targetOf(e,f),212*K);
        const h=route(o,b.dest,dest,b.h-.025+(j%2)*.115+(j>=2?.04:0),.30,.70,1,.12);
        pulse(o,dest.x,dest.y,h,76*K,1,Math.atan2(dest.y-b.dest.y,dest.x-b.dest.x),1);
      }
      o.dur=Math.max(...o.routes.map(a=>a.delay+a.form+a.travel))+.60;
    }
    return o;
  }

  function claws(x,y,an,K,energy,t,seed){
    // Three straight tapered tearing marks, non-crescent, unequal lengths.
    const nx=-Math.sin(an),ny=Math.cos(an);
    for(let j=0;j<3;j++){
      const a=an+(.27+(j-1)*.12),L=(28+j*8)*K,dx=Math.cos(a),dy=Math.sin(a),off=(j-1)*9*K;
      shard(x+nx*off+dx*L*.44,y+ny*off+dy*L*.44,a,L,(1.4+j*.32)*K,energy);
      bolt(x+nx*off-dx*L*.52,y+ny*off-dy*L*.52,x+nx*off+dx*L*.45,y+ny*off+dy*L*.45,t,seed+j*19,energy*.65,K,1);
    }
  }
  function drawRoute(c,o,r,t){
    const d=t-r.delay,K=o.K,form=r.form,T=r.travel,hold=.18;
    if(d<0||d>form+T+hold)return;
    const u=sat((d-form)/T),v=u*u*(2-u),grow=smooth(d/form),fade=1-smooth((d-form-T)/hold);
    const x=mix(r.sx,r.ex,v),y=mix(r.sy,r.ey,v),a=r.an,dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
    const alpha=smooth(d/.07)*fade,scale=r.size*K*(.22+.78*grow)*(1-.22*smooth((d-form-T)/hold)),energy=r.energy*alpha;
    // Prey mark: short lightning veins crawl towards the forming wolf from
    // a local crack; no long line outside the assigned route.
    if(d<form+.045){
      const q=1-smooth((d-form*.68)/(.37*form+.05)),rr=(18+32*grow)*K*r.size;
      glow(c,r.sx,r.sy,rr,q*.9*r.energy,true,.63);
      for(let j=0;j<3;j++){const z=a+PI+(j-1)*.80,rr2=rr*(.7+.25*rnd(r.seed+j*9)),ex=r.sx+Math.cos(z)*rr2,ey=r.sy+Math.sin(z)*rr2*.75;
        bolt(ex,ey,r.sx+nx*(j-1)*5*K,r.sy+ny*(j-1)*5*K,t,r.seed+j*29,q*r.energy*(.70+.30*flick(j,t)),K,1)}
    }
    // A wolf silhouette remains visible throughout the pounce, with gallop
    // defined by separate limb poses. Dissolution after its nose reaches prey.
    if(alpha>.02){
      // Offset backward so the snout, not body centre, reaches the route endpoint.
      const cx=x-dx*52*scale,cy=y-dy*52*scale;
      wolf(c,cx,cy,a,scale,alpha,d*1.15,r.seed);
      for(let j=0;j<3;j++){
        const off=(j%2?1:-1)*(8+7*rnd(r.seed+j*7))*scale,pos=(-49+j*27)*scale,end=pos+(24+5*rnd(r.seed+j))*scale;
        bolt(cx+dx*pos+nx*off,cy+dy*pos+ny*off,cx+dx*end-nx*off*.60,cy+dy*end-ny*off*.60,t,r.seed+j*27,energy*(.56+.44*flick(r.seed+j,t)),K,1);
      }
    }
    // Wake is confined to the travelled route. Separate short bolts and forks
    // with advancing bright head, dim residual tail, and fine directional embers.
    if(u>.025){
      const length=r.L*v,F=fade*(1-.19*u);
      for(let j=0;j<3;j++){
        const q=j/3,z=Math.min(1,q+.38),off=(j%2?1:-1)*Math.min(K*7,length*.055);
        bolt(r.sx+r.dx*v*q+nx*off,r.sy+r.dy*v*q+ny*off,r.sx+r.dx*v*z-nx*off*.3,r.sy+r.dy*v*z-ny*off*.3,t,r.seed+j*43+80,F*r.energy*(.40+.14*j)*flick(r.seed+j,t),K,1);
      }
      for(let j=0;j<4;j++){const q=(rnd(r.seed+j*13)+t*.90)%1,off=noise(r.seed+j,t*19)*7*K;
        shard(r.sx+r.dx*v*q+nx*off,r.sy+r.dy*v*q+ny*off,a,(10+18*rnd(r.seed+j*31))*K,.7*K,F*r.energy*(.32+.37*q))}
    }
    if(d>=form+T&&d<form+T+.13)claws(r.ex,r.ey,a,K,fade*r.energy,t,r.seed+112);
  }
  function drawPulse(c,o,p,t){
    const d=t-p.delay,K=o.K,T=p.type===4?.30:p.type===0?.32:.62;
    if(d<0||d>T)return;
    const f=1-smooth(d/T),r=p.radius*out(d/.16),energy=p.energy*f;
    glow(c,p.x,p.y,Math.max(8*K,r*.52),energy*.80,false,.76);
    if(d<.13)glow(c,p.x,p.y,(8+11*p.energy)*K,energy*Math.exp(-d*14)*.82,true,.85);
    if(p.type===4){
      // Lightning strike is directional from the upper atmosphere, rooted in the
      // spawning point; it does not draw a screen-wide flash.
      const v=1-smooth((d-.09)/.18);
      bolt(p.x-15*K,p.y-132*K,p.x,p.y,t,p.seed,p.energy*v,K,2);
      bolt(p.x+23*K,p.y-89*K,p.x,p.y,t,p.seed+31,p.energy*v*.61,K,2);
      return;
    }
    const count=p.type===0?3:p.type===2?9:p.type===3?11:10;
    for(let j=0;j<count;j++){
      const onset=j*.018,dt=d-onset;if(dt<=0)continue;
      const a=p.an+((j+.1+rnd(p.seed+j*13)*.85)/count-.5)*(p.type===0?2.8:5.5),
      strong=p.type!==0&&j%3===0,rr=p.radius*(strong?.74+.26*rnd(j*18+p.seed):.33+.36*rnd(j*31+p.seed))*out(dt/(p.type===0?.10:.19)),
      env=smooth(dt/.047)*(1-smooth((dt-.10)/(p.type===0?.19:.43))),q=strong?1:.72;
      bolt(p.x+Math.cos(a)*5*K,p.y+Math.sin(a)*4*K,p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr*.79,t,p.seed+j*67,energy*env*q,K,strong?2:1);
      if(j%2===0&&rr>6*K)shard(p.x+Math.cos(a)*rr*.72,p.y+Math.sin(a)*rr*.58,a,(7+14*rnd(j+p.seed))*K,.75*K,energy*.72);
    }
    if(p.type===2&&d<.30){
      // The crossing is itself two broken diagonal discharge lanes.
      for(let j=0;j<2;j++){const a=p.an+(j?.72:-.72),dx=Math.cos(a)*r*.64,dy=Math.sin(a)*r*.53;
        bolt(p.x-dx,p.y-dy,p.x+dx,p.y+dy,t,p.seed+83+j*57,energy*.84,K,2)}
    }
  }

  R.wpGPT=(c,o,q,t)=>{
    const start=performance.now(),m=stats[o.id-1];reset();c.save();gradients(c);
    for(let j=0;j<o.routes.length;j++)drawRoute(c,o,o.routes[j],t);
    for(let j=0;j<o.pulses.length;j++)drawPulse(c,o,o.pulses[j],t);
    flush(c,o.K);c.restore();const ms=performance.now()-start;
    m.frames++;m.totalDrawMs+=ms;m.avgDrawMs=m.totalDrawMs/m.frames;m.lastDrawMs=ms;m.maxDrawMs=Math.max(m.maxDrawMs,ms);
    m.maxBolts=Math.max(m.maxBolts,nBolts);m.maxPoints=Math.max(m.maxPoints,nPoints);m.dropped+=nDrop;
  };
  // Lab damage only: swept area slashes and a two-neighbour chain on impact.
  // Delays match motion, power captured at cast time. Final balance after review.
  function hitPlan(o,power){
    const each=24/Math.sqrt(o.routes.length),K=o.K,all=live().slice();
    const hit=(e,amount)=>{if(e.hp>0&&live().includes(e))damage(e,amount*FP*power,C)};
    for(const r of o.routes){
      const L2=r.dx*r.dx+r.dy*r.dy||1;
      for(const e of all){
        const x=e.x-r.sx,y=e.y-12-r.sy,u=(x*r.dx+y*r.dy)/L2;
        if(u<-.05||u>1.05||Math.hypot(x-r.dx*sat(u),y-r.dy*sat(u))>23*K+(e.r||0))continue;
        let lo=0,hi=1;for(let k=0;k<10;k++){const m=(lo+hi)*.5;if(m*m*(2-m)<sat(u))lo=m;else hi=m}
        at(r.delay+r.form+r.travel*(lo+hi)*.5,()=>hit(e,each*r.energy));
      }
      at(r.delay+r.form+r.travel,()=>{
        const e=live().filter(e=>e.hp>0&&Math.hypot(e.x-r.ex,e.y-12-r.ey)<88*K).sort((a,b)=>Math.hypot(a.x-r.ex,a.y-12-r.ey)-Math.hypot(b.x-r.ex,b.y-12-r.ey)).slice(0,3);
        for(let j=0;j<e.length;j++)hit(e[j],each*r.energy*(j?.48:.78));
      });
    }
    for(const b of o.pulses)if(b.type===2||b.type===3)at(b.delay,()=>{for(const e of live())if(Math.hypot(e.x-b.x,e.y-12-b.y)<110*K)hit(e,12)});
  }
  for(let id=1;id<=5;id++)FD['wp'+id]=()=>{
    const o=plan(id),m=stats[id-1];m.casts++;wp.active=id;
    add(o);hitPlan(o,window.__sgPow||1);
  };
})();
