/* nf32 — Nine original Wolf Pack studies. Installed inside the FU3 lab.
   World positions below are relative to the caster's chest. Time in seconds.
   The silhouettes are articulated ink paths, never textures or frame images. */
(()=>{
'use strict';
const names=['천둥 합창','송곳니 덫','검은 쇄도','거신의 발톱','지하 사냥','밤의 눈','벼락 도약','뇌전의 올가미','폭풍의 숨결'];
const RADIUS=150, GOLD='#e9d570', DURATION=2.32;
const report=window.__wpGPT={version:9,revision:2,names,gradientsCreated:0,active:1,
  variants:names.map((name,i)=>({name,id:i+1,casts:0,frames:0,avgDrawMs:0,maxDrawMs:0,totalDrawMs:0,maxBolts:0,maxPoints:0,dropped:0}))};
const {sin,cos,abs,min,max,sqrt,floor,PI}=Math;
const clamp=x=>min(1,max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),rise=(t,a,b)=>ease((t-a)/(b-a));
const gate=(t,a,b,up=.18,down=.27)=>rise(t,a,a+up)*(1-rise(t,b-down,b));
const noise=new Float32Array(8192);let state=0x518abd;
for(let k=0;k<noise.length;k++){state^=state<<13;state^=state>>>17;state^=state<<5;noise[k]=(state>>>0)/4294967296}
const hash=k=>noise[(k*173|0)&8191];
function vary(k,t){const u=floor(t),a=hash(k+u*13);return a+(hash(k+(u+1)*13)-a)*ease(t-u)}
const ink='#0c0b12',shade='#29222a',bronze='#85552a',honey='#db9d46',pale='#ffeeab';
// Keep subpaths disjoint even on renderers that connect addPath endpoints.
const firstPoints=new WeakMap();
function path(s){
  const q=new Path2D(s),m=/^M(-?[0-9.]+) (-?[0-9.]+)/.exec(s);
  firstPoints.set(q,[+m[1],+m[2]]);return q
}
function append(q,shape,M){
  const [x,y]=firstPoints.get(shape);
  q.moveTo(M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f);
  q.addPath(shape,M)
}
// Long skull, sloping stop, black nose, split lips. Each lower jaw pivots
// independently of the ear, cranium and nape. Local hinge at (0,0).
const muzzle=path('M-45 34 Q-42 17 -53 18 L-43 8 -58 13 -43 -6 -55 -4 Q-48 -13 -34 -21 L-44 -19 -24 -36 -29 -35 -26 -43 Q-28 -58 -23 -69 L-1 -45 9 -41 Q25 -38 31 -24 L47 -20 63 -19 70 -15 69 -7 63 -2 43 1 22 -3 6 4 -4 18 -17 34 -17 26 -34 43 -30 30Z');
const crown=path('M-22 -43 L7 -66 12 -43 21 -37 4 -35Z M-51 17 L-30 -13 -40 -11 -17 -35 -21 -23 -7 -29 -19 -7 6 -17 -2 -4 -31 21 -26 8Z M-21 -62 L-4 -41 -18 -34Z M0 -34 Q19 -39 29 -23 L14 -25 3 -17 8 -28Z M20 -12 L33 -19 55 -16 57 -11 38 -9 27 -5Z');
const ruff=path('M-52 12 Q-38 -1 -27 -21 L-35 -16 -17 -32 -21 -23 -5 -31 -20 -10 -15 -13 -35 5 -28 -5Z M-37 33 L-22 12 -25 22 4 -5 -1 6 -15 22 -10 13Z M-18 -56 L-6 -42 -14 -45 -15 -38Z M6 -9 Q17 -21 26 -18 L41 -17 31 -13 23 -14 16 -7 9 -4 13 -10Z M30 -6 Q49 -9 55 -13 L62 -5 45 -2Z');
const rim=path('M-51 -7 L-32 -23 -39 -21 -23 -36 -24 -45 -14 -35 -24 -32 -23 -29Z M-26 -47 Q-27 -61 -23 -69 L-3 -47 -21 -61Z M-5 -42 L7 -66 11 -43 7 -56Z M-1 -44 Q22 -43 31 -24 L23 -29 27 -23 17 -32 6 -34 11 -36Z M27 -24 L47 -20 63 -19 69 -15 55 -16 52 -13 45 -17 32 -18Z M-37 27 L-9 1 -17 14 -14 12 -31 32 -21 17Z M22 -4 L47 -3 63 -6 60 -2 43 1Z M-50 15 L-23 -8 -28 2 -24 1 -44 18 -37 8Z');
const teeth=path('M55 -3 Q55 7 49 11 L49 -3 M44 -2 L41 5 39 -3 M35 -3 L32 2 30 -4 M25 -4 L22 0 20 -4 M14 -22 L27 -23 20 -18 15 -19Z M29 -21 L54 -18 40 -17Z M-23 -67 L-10 -53 -21 -60Z');
const black=path('M57 -17 L69 -17 71 -12 67 -6 60 -8Z M7 -27 L29 -22 16 -15 11 -19 -1 -19Z M-14 -33 L-20 -53 -8 -41Z M24 -12 L31 -10 28 -8Z');
const mandible=path('M-17 4 Q1 -4 24 0 L47 3 60 1 57 9 Q49 15 30 15 L7 20 -14 31 -9 21 -25 30Z');
const lip=path('M-12 22 L8 14 21 10 54 7 60 2 58 10 Q43 16 26 15 L12 19 17 14Z M19 5 L23 0 25 5 32 6 35 -1 37 5 44 5 49 -5 51 6Z');
const throat=path('M-5 -6 L46 0 35 5 16 6 2 18 -7 20Z');
// Face seen head on. The dark stripe down the bridge and pale tear tracks
// separate the fierce, recessed eyes from the flared cheeks at small scales.
const fSkull=path('M0 -50 L15 -48 26 -44 Q38 -61 49 -66 L47 -35 43 -22 54 -10 47 -13 63 8 52 4 66 25 49 17 54 29 35 25 32 37 22 43 17 54 0 65Z');
const fPlane=path('M0 -42 L20 -41 33 -31 36 -42 45 -57 41 -25 32 -20 49 -8 43 -6 56 11 34 -2 33 7 46 21 25 12 18 26 8 22 5 3 10 -11 6 -30Z M0 32 L17 26 14 43 0 48Z');
const fFur=path('M10 -21 L25 -32 21 -22 37 -25 26 -17 33 -18 19 -10 12 -10Z M29 -4 L41 -8 37 -3 56 14 34 4 37 12 29 7 24 15 17 11Z M5 6 L14 0 12 7 20 6 25 19 13 25 0 21 0 13Z M47 -61 L44 -39 38 -27 39 -45Z M4 -40 L12 -33 7 -35 10 -18Z');
const fLight=path('M0 -50 L14 -50 27 -44 34 -54 49 -67 46 -42 44 -58 37 -50 29 -33 27 -40 13 -44 17 -41 0 -47Z M43 -26 L56 -9 47 -14 63 8 47 -5 51 2 38 -13 45 -12Z M27 6 L42 14 38 9 59 22 43 18 48 23 33 19 33 28 28 24 21 40Z M8 -13 L20 -22 18 -17 35 -21 26 -14 18 -13Z M2 6 L7 -4 6 7 15 14 8 13 4 11Z M0 28 L7 21 16 19 19 16 18 25 9 27 4 26Z');
const fShadow=path('M4 -14 L18 -11 34 -15 24 -4 10 -1Z M0 14 L10 14 13 17 7 23 0 25Z M0 28 L11 29 21 24 14 45 0 53Z');
const fBright=path('M10 -10 L26 -12 19 -6 14 -6Z M11 28 L19 26 14 39Z M3 30 L8 30 6 35Z M0 14 L10 14 4 16 0 16Z M35 -50 L49 -67 43 -55Z');
const fChin=path('M-16 44 L-13 35 -10 44 -4 45 -2 41 0 45 9 45 14 35 15 44 9 50 0 51 -10 49Z');
// The haunch, chest, abdominal tuck and brush tail move on separate axes.
const torso=path('M-71 -12 Q-56 -30 -30 -23 Q-7 -19 17 -30 L10 -31 37 -40 30 -41 59 -52 54 -40 74 -41 64 -23 60 2 Q54 30 28 25 L15 18 Q-5 5 -28 9 L-54 22 -70 12Z');
const muscle=path('M-67 -10 Q-54 -25 -34 -20 L-20 -14 -43 -12 -57 4 -50 0 -62 13Z M-37 4 Q-17 -6 10 4 L21 13 10 10 19 18 1 9Z M-3 -16 L27 -30 19 -23 49 -41 37 -25 64 -36 37 -9 22 -7 34 -23Z M26 -3 L50 -14 39 7 52 -3 39 17 32 20Z');
const back=path('M-70 -11 Q-58 -30 -31 -24 L-9 -24 18 -32 12 -34 36 -40 30 -43 61 -54 49 -42 29 -33 35 -34 8 -22 15 -26 -8 -19 -29 -20 -24 -16 -45 -20 -37 -17 -56 -17Z M-32 10 Q-10 3 4 9 L28 24 42 22 34 27 23 24 1 12 6 16 -12 9Z M34 9 L60 -16 53 2 56 1 45 17 47 9 34 22Z');
const tail=path('M-52 -18 Q-73 -21 -94 -5 L-91 -11 Q-119 4 -151 -2 L-136 6 -149 7 Q-119 22 -94 14 L-100 20 Q-71 13 -54 -3Z');
const plume=path('M-57 -17 Q-76 -22 -94 -6 L-92 -12 Q-118 4 -152 -3 L-137 4 -115 5 -123 8 -93 4 -101 9 -79 0 -85 6 -62 -9 -81 -6Z M-99 17 L-71 3 -84 13Z');
const limb=path('M-10 -5 Q-15 13 -5 26 L-4 35 5 35 Q12 10 10 -2Z');
const shin=path('M-5 -3 L-5 30 -8 35 -7 40 9 40 10 37 4 31 5 -2Z');
const shinRim=path('M4 3 L5 30 11 37 9 39 2 36 1 32Z M-8 37 L-5 33 -4 38Z');
const talon=path('M-20 -53 L-5 -37 12 -51 18 -27 26 -13 29 4 23 26 13 37 14 19 6 45 -2 31 -5 42 -16 31 -20 16 -26 25 -29 0 -22 -14Z');
const talonGold=path('M-21 -51 L-10 -29 -19 -34 -13 -9 -21 4 -24 23 -30 0 -21 -23Z M8 -38 L21 -28 18 -23 28 -8 30 5 24 26 22 3 15 -7 20 -6Z M-19 3 L-12 0 -14 20 -5 32 -5 43 -18 31Z M-6 6 L4 -1 10 10 8 32 5 46 -1 28 2 11Z M15 1 L21 12 15 38 11 28Z');
const nails=path('M-23 14 Q-27 38 -15 53 L-18 28Z M-11 23 Q-8 56 -2 65 L-5 33Z M6 28 L11 63 13 33Z M23 14 Q24 39 19 51 L29 25Z');
// Fine dry-brush scratches in clumps, all generated once in local coordinates.
function comb(x,y,dx,dy,len,count,seed){
  const q=new Path2D();
  for(let i=0;i<count;i++){
    const u=hash(seed+i),X=x+dx*u,Y=y+dy*u+hash(seed+61+i)*6,L=len*(.3+.75*hash(seed+i+32)),v=L*(.13+.31*hash(i+81));
    q.moveTo(X,Y);q.quadraticCurveTo(X-L*.46,Y+v*.65,X-L,Y+v);q.lineTo(X-L*.16,Y+1.1);q.closePath();
  }return q
}
const hairs=comb(-12,-29,8,44,43,19,12),flank=comb(38,-27,-46,28,64,22,804);
// Vary the grain direction along the animal's actual fur tracts. Both the
// strokes and their broken highlights are made at load, not per draw call.
function pelt(spec,seed){
  const q=new Path2D();
  for(const [x,y,w,h,dx,dy,n] of spec){
    for(let i=0;i<n;i++){
      const k=seed++*11,u=hash(k),X=x+w*u,Y=y+h*u+6*(hash(k+1)-.5);
      const l=.37+.96*hash(k+2),ex=X+dx*l,ey=Y+dy*l+(hash(k+3)-.5)*7;
      const mx=(X+ex)*.5,my=(Y+ey)*.5+hash(k+4)*3;
      if(!firstPoints.has(q))firstPoints.set(q,[X,Y]);
      q.moveTo(X,Y);q.quadraticCurveTo(mx,my,ex,ey);q.quadraticCurveTo(mx,my-.35-hash(k+5)*1.35,X,Y);
    }
  }return q
}
const cheek=pelt([[19,-18,14,4,11,-5,7],[27,-9,7,18,21,10,16],[9,5,8,7,8,11,6],[13,-41,10,4,8,-6,4],[26,11,8,12,5,18,7]],425);
const maskShade=pelt([[4,-46,18,5,7,15,9],[14,-14,20,-8,-9,7,7],[26,-6,9,19,18,9,14],[14,20,9,-5,-8,9,7]],84);
const neckLine=pelt([[-15,-31,-14,29,-28,17,18],[-10,-9,5,23,-25,25,13],[-8,-42,22,7,-11,6,8],[13,-15,23,1,-9,8,7]],911);
const neckShade=pelt([[-15,-31,-15,35,-18,12,15],[-13,-19,11,32,-23,23,11],[16,-24,11,3,-16,-6,6]],97);
const cheekWhites=path('M13 -3 Q18 -2 26 -6 L19 0 22 1 14 8 16 2Z M5 16 L11 14 14 12 15 17 22 12 18 21 12 21 15 17 9 22Z M13 -12 L24 -14 17 -11Z M30 -28 L39 -42 35 -29Z M2 -33 L7 -24 7 -12 4 -24Z');
const palate=path('M-2 0 L29 -3 43 1 36 8 48 2 37 15 35 12 26 20 29 26 20 29 10 25 -3 15Z');
const gum=path('M2 7 Q13 3 32 12 L21 12 30 16 24 18 12 13 16 16Z');
const nose=path('M57 -16 L67 -16 64 -14 61 -14 62 -10Z M55 -12 L45 -10 48 -13Z M-19 -45 L-21 -56 -12 -42Z M31 -4 L38 -5 33 -2Z');
const frontGum=path('M-13 39 Q-3 32 12 38 L8 44 5 42 4 46 -6 46 -9 42Z');
const thigh=path('M-15 -12 Q-20 0 -5 24 L0 31 9 29 Q18 13 13 -3 L12 -12Z');
const legGold=path('M-15 -9 Q-17 7 -4 24 L-8 12 -5 13 -12 -3Z M12 -8 L12 6 5 17 8 2 4 7Z');

// Assemble the two halves per pigment once. One fill per layer for both
// eyes/cheeks; keep the animated jaw, pelt and eye glints independent.
function twins(source){
  const q=new Path2D(source);
  append(q,source,{a:-1,b:0,c:0,d:1,e:0,f:0});return q
}
const maskBase=twins(fSkull),maskPlane=twins(fPlane),maskOchre=twins(fFur),
  maskRim=twins(fLight),maskHatch=twins(maskShade),maskBlack=twins(fShadow),
  maskIvory=twins(cheekWhites),maskShine=twins(fBright),maskTufts=twins(cheek);
let c,time,frame,haze,hot;
const paints=new WeakMap();
function prepare(ctx){
  let g=paints.get(ctx);if(!g){
    const a=ctx.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,'#cf8d2bb0');a.addColorStop(.38,'#b36c1f55');a.addColorStop(1,'#7f3a0000');
    const b=ctx.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,'#ffeda9f0');b.addColorStop(.19,'#f4bf55a0');b.addColorStop(1,'#d6780a00');
    g={a,b};paints.set(ctx,g);report.gradientsCreated+=2;
  }haze=g.a;hot=g.b
}
function pool(x,y,w,h,opacity,lit=false,angle=0){
  if(opacity<.015)return;
  c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(w,h);
  if(lit)c.globalCompositeOperation='lighter';
  c.globalAlpha=clamp(opacity);c.fillStyle=lit?hot:haze;c.fillRect(-1,-1,2,2);c.restore();
}
function fill(q,color){c.fillStyle=color;c.fill(q)}
function sideHead(x,y,s,dir,rot,jaw,alpha){
  if(alpha<.01)return;
  c.save();c.translate(x,y);c.scale(dir*s,s);c.rotate(rot);c.globalAlpha=alpha;
  fill(throat,'#431f18');
  if(jaw>.15){
    c.save();c.scale(1,jaw*1.17);fill(palate,'#251319');fill(gum,'#8a421d');c.restore()
  }
  c.save();c.rotate(jaw);fill(mandible,ink);fill(lip,GOLD);c.restore();
  fill(muzzle,ink);fill(crown,shade);fill(ruff,bronze);fill(rim,honey);fill(hairs,'#bf833d');fill(neckShade,'#332026');fill(black,ink);fill(nose,'#ae773d');fill(teeth,pale);
  c.save();c.rotate(.032*sin(time*24+x*.24));c.globalAlpha=.65*alpha;fill(neckLine,'#e6b759');c.restore();
  pool(20,-21,15,6,alpha*.86,true,-.17);c.restore();
}
function front(x,y,s,jaw,alpha,tilt=0,eyes=0){
  if(alpha<.008)return;
  if(eyes<1)pool(x,y-3*s,98*s,79*s,alpha*.56);
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);c.globalAlpha=alpha;

  fill(maskBase,ink);fill(maskPlane,shade);fill(maskOchre,bronze);
  fill(maskRim,honey);fill(maskHatch,'#361f1b');fill(maskBlack,ink);
  fill(maskIvory,'#cf9556');fill(maskShine,pale);
  c.save();c.scale(1+.028*cos(x+time*22),1);c.globalAlpha=alpha*.69;
  fill(maskTufts,'#e8ae54');c.restore();
  if(eyes<1){
    pool(18,-9,18+eyes*19,7+eyes*4,alpha*(.65+.33*eyes),true,-.28);
    pool(-18,-9,18+eyes*19,7+eyes*4,alpha*(.65+.33*eyes),true,.28)
  }
  c.save();c.translate(0,4*jaw);c.scale(1,.83+jaw*.24);
  fill(frontGum,'#7d3b20');fill(fChin,GOLD);c.restore();c.restore()
}
function paw(x,y,s,a,v){
  if(v<.01)return;c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.globalAlpha=v;
  fill(talon,ink);fill(talonGold,honey);fill(nails,pale);c.restore()
}
// Four articulated legs, stored in three paint layers per phase so rAF does
// not have to rebuild the joints or save/restore all eight bone transforms.
function legsAt(k,l){
  const far=new Path2D(),near=new Path2D(),edge=new Path2D();
  function leg(x,y,a,b,hind,q){
    const A={a:cos(a),b:sin(a),c:-sin(a),d:cos(a),e:x,f:y},sy=hind?.91:1;
    const B={a:cos(b),b:sin(b),c:-sin(b)*sy,d:cos(b)*sy,e:x-30*sin(a),f:y+30*cos(a)};
    append(q,hind?thigh:limb,A);append(q,shin,B);
    if(q===near){append(edge,shinRim,B);append(edge,legGold,A)}
  }
  leg(-48,0,-.1-.66*l,.38+.78*k,true,far);
  leg(39,1,.19+.89*l,-.24-1.06*k,false,far);
  leg(-52,-3,-.32-.87*k,.70+.81*l,true,near);
  leg(31,1,-.28+.98*k,.12+1.23*l,false,near);
  return {far,near,edge}
}
const stance=legsAt(0,0),stride=Array.from({length:28},(_,j)=>legsAt(sin(j*PI/14),cos(j*PI/14)));
function beast(x,y,s,d,tilt,neck,jaw,cycle,run,v){
  if(v<.01)return;
  pool(x,y,124*s,62*s,v*.59,false,tilt*d);
  c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(tilt);c.globalAlpha=v;
  const legs=run?stride[floor(cycle*14/PI)%28]:stance,l=cos(cycle)*run;
  c.save();c.translate(-54,-12);c.rotate(-.18+.29*l-.42*(1-run));c.translate(54,12);fill(tail,ink);fill(plume,honey);c.restore();
  fill(legs.far,'#332329');
  fill(torso,ink);fill(muscle,shade);fill(back,honey);fill(flank,'#84542c');
  fill(legs.near,ink);fill(legs.edge,honey);
  sideHead(56,-32-7*sin(-neck),.91,1,neck,jaw,v);c.restore()
}

// Fixed line buffers. One path per luminance level, not one per branch.
// The solid slash silhouette, glints and filaments have independent lifetimes.
const channels=Array.from({length:4},()=>new Float32Array(4096)),sizes=new Uint16Array(4);
const width=[.67,1.14,1.92,2.82],col=['#cc873e','#efb958','#ffe094','#fff1bd'],strength=[.48,.68,.78,.83];
const flecks=new Float32Array(2048),slits=new Float32Array(512);
let arcs,points,fl,sl,lost;
function wire(k,x,y,X,Y){
  const q=channels[k],i=sizes[k];if(i>=q.length){lost++;return}
  q[i]=x;q[i+1]=y;q[i+2]=X;q[i+3]=Y;sizes[k]+=4;points+=2
}
function brush(q,i,x,y,X,Y,w){
  if(i+8>q.length){lost++;return i}
  const dx=X-x,dy=Y-y,r=w/(sqrt(dx*dx+dy*dy)||1),a=dy*r,b=-dx*r;
  q[i]=x;q[i+1]=y;q[i+2]=x+dx*.38+a;q[i+3]=y+dy*.38+b;
  q[i+4]=X;q[i+5]=Y;q[i+6]=x+dx*.69-a*.7;q[i+7]=y+dy*.69-b*.7;
  return i+8
}
function arc(x,y,X,Y,pwr,seed,forks=2){
  if(pwr<.10)return;
  const dx=X-x,dy=Y-y,len=sqrt(dx*dx+dy*dy);
  if(len<3)return;
  const n=min(19,3+floor(len/12)),nx=-dy/len,ny=dx/len,h=min(15,len*.162),tick=time*21+hash(seed);
  arcs++;
  let px=x,py=y;
  for(let i=1;i<=n;i++){
    const z=i/n,amp=min(1,z*4,(1-z)*4)*h,id=seed+i*23;
    const a=amp*((vary(id,tick)-.5)*1.55+(hash(id+frame)-.5)*.57),b=(hash(id+401)-.5)*.52/n;
    const u=i===n?1:z+b,xx=x+dx*u+nx*a,yy=y+dy*u+ny*a;
    const f=pwr*(.72+.55*hash(frame+id+9))*(1-.36*z*z);
    const k=f>1.14?3:f>.71?2:f>.38?1:0;
    if(f>.18||hash(id)<f*5)wire(k,px,py,xx,yy);
    if(forks&&i<n-1&&(i===floor(n*.32)||(forks>1&&i===floor(n*.65))||(forks>2&&i===floor(n*.82)))){
      const h0=(hash(id+floor(frame*.5))>.5?1:-1)*min(30,len*.32)*(.44+.82*hash(id+16));
      const a1=xx+dx*.08+nx*h0*.49,b1=yy+dy*.08+ny*h0*.49;
      const a2=xx+dx*.135+nx*h0*.4,b2=yy+dy*.135+ny*h0*.4;
      wire(k>1?1:0,xx,yy,a1,b1);wire(0,a1,b1,a2,b2);wire(0,a2,b2,xx+dx*.18+nx*h0,yy+dy*.18+ny*h0);
    }
    px=xx;py=yy
  }
}
function current(x,y,X,Y,amp,seed){
  if(amp<.09)return;
  arc(x,y,X,Y,amp*1.22,seed,3);
  const m=.45+.2*vary(seed+107,time*13),mx=x+(X-x)*m+8*sin(time*23+seed),my=y+(Y-y)*m+8*cos(seed+time*18);
  arc(x,y,mx,my,amp*.57,seed+31,1);arc(mx,my,X,Y,amp*.7,seed+73,1)
}
function staticFur(x,y,r,v,id,n=5){
  if(v<.05)return;
  const a=frame*.34;
  for(let i=0;i<n;i++){
    const m=id+i*7,sign=i%2?1:-1,u=(hash(m)+time*(.45+.43*hash(m+1)))%1;
    const px=x+r*(u*2-1),py=y+sign*r*(.25+.3*vary(m,a));
    arc(px,py,px-r*(.21+.5*hash(m+2)),py+sign*(vary(m+9,time*19)-.45)*r*.52,v*(.41+.6*hash(m+frame)),m,1);
    if(v>.28)fl=brush(flecks,fl,px,py,px-r*.32,py+r*.08,.55+hash(m)*.5);
  }
}
function scatter(x,y,angle,v,seed,reach=86){
  if(v<=0||v>=1)return;
  const p=1-(1-v)*(1-v);
  for(let j=0;j<19;j++){
    const id=seed+j*31,a=angle+(hash(id)-.5)*1.49,dx=cos(a),dy=sin(a),q=reach*(.29+.83*hash(id+9)),len=(1-v)*(4+22*hash(id+45));
    const xx=x+dx*q*p,yy=y+dy*q*p+v*v*15;
    if(v<.42+.56*hash(id+14))fl=brush(flecks,fl,xx,yy,xx-dx*len,yy-dy*len,(1-v)*(.48+1.2*hash(id+18)));
  }
}
// An edge opens from the hilt, leaving a torn, dark trough under the gold.
// Three uneven, oblique cuts are used only where the animation calls for claws.
function cut(x,y,X,Y,t,life,w,id,teeth=1){
  if(t<0||t>life)return;
  const k=t/life,v=1-rise(k,.21,1),dx=X-x,dy=Y-y,l=sqrt(dx*dx+dy*dy)||1,nx=-dy/l,ny=dx/l,z=1-Math.pow(1-clamp(k*3.8),3),u=rise(k,.52,1)*.86;
  for(let j=0;j<teeth;j++){
    const o=(j-(teeth-1)/2)*w*1.62,xx=x+dx*u+nx*o,yy=y+dy*u+ny*o;
    const ex=x+dx*z*(1-j*.057)+nx*o*1.54,ey=y+dy*z*(1-j*.057)+ny*o*1.54;
    sl=brush(slits,sl,xx,yy,ex,ey,w*v);
    fl=brush(flecks,fl,xx+nx*w*.28,yy+ny*w*.28,ex,ey,w*v*.28);
    arc(xx,yy,ex,ey,v*(j===0?1.15:.73),id+j*39,2);
    if(!j){pool((xx+ex)*.5,(yy+ey)*.5,l*.68*z,18*v,v*.68,true,Math.atan2(dy,dx));scatter(ex,ey,Math.atan2(dy,dx),k,id,w*6)}
  }
}
function paintStrips(q,n,color,alpha){
  if(!n)return;c.beginPath();for(let i=0;i<n;i+=8){
    c.moveTo(q[i],q[i+1]);c.lineTo(q[i+2],q[i+3]);c.lineTo(q[i+4],q[i+5]);c.lineTo(q[i+6],q[i+7]);c.closePath()
  }c.globalAlpha=alpha;c.fillStyle=color;c.fill()
}
function renderLines(){
  c.globalCompositeOperation='source-over';paintStrips(slits,sl,'#110e17',.95);
  c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  for(let k=0;k<4;k++){
    const q=channels[k],n=sizes[k];if(!n)continue;
    c.beginPath();for(let i=0;i<n;i+=4){if(!i||q[i]!==q[i-2]||q[i+1]!==q[i-1])c.moveTo(q[i],q[i+1]);c.lineTo(q[i+2],q[i+3])}
    if(k>0){c.strokeStyle='#dd881d';c.globalAlpha=.16;c.lineWidth=width[k]*3.5;c.stroke()}
    c.strokeStyle=col[k];c.globalAlpha=strength[k];c.lineWidth=width[k];c.stroke()
  }
  paintStrips(flecks,fl,'#ffdb7c',.82)
}

// Nine different compositions. A common physical size keeps attack anchors
// within the 150-unit arena. No dark screen pass, camera move or time stop.
function chorus(t){
  const a=gate(t,.01,1.68,.57,.45);
  for(let i=0;i<3;i++){
    const d=i===0?-1:1,x=(i-1)*104,y=i===1?-61:30,u=t-(i===1?.16:i*.04);
    const v=gate(u,0,1.5,.4,.39),howl=rise(u,.26,.78),s=(i===1?.85:.57)*(.64+.36*rise(u,.02,.46));
    const h=y+26*(1-v)-13*howl;
    beast(x-d*14,h,s,d,-.08,-.11-howl*1.02,.07+.5*howl,0,0,v);
    staticFur(x,h-6,43*s,v*(1-.76*howl),97+i*41);
    const X=x-d*14+d*s*(56+58*cos(-.11-howl*1.02)),Y=h+s*(-49-56*howl);
    if(i===1)current(X,Y,11,-174,v*howl,311+i*13);
    else arc(X,Y,11+56*(i-1),-187,v*howl*1.22,311+i*13,3);
    cut(x-d*72,y+45,x+d*60,y+34,u-.16,.76,7,88+i)
  }
  current(-105,-181,110,-197,a,115);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*76,u=t-1.02-j*.15,v=gate(u,0,.62,.056,.34);
    current(x*.62,-185,x,82+j*9,v*(.87+j*.14),45+j*28);
    cut(x+19,-121,x-25,121,u-.065,.66,7+j*1.6,801+j,2);
  }
}
function jaws(t){
  for(let i=0;i<2;i++){
    const d=i?-1:1,u=t-i*.14,v=gate(u,.015,1.98,.42,.42);
    const open=rise(u,.22,.73),snap=rise(u,.89,1.06),release=rise(u,1.24,1.8);
    const x=d*(-106+14*open+37*snap-29*release),y=i?43:-55,s=(1.02+.37*open)*(.67+.33*v);
    pool(x,y,104,87,v*.8);
    sideHead(x,y,s,d,-.12-.34*open+.37*snap,.15+.73*open-.82*snap+.11*release,v);
    staticFur(x,y,65,v,172+i*51);
    for(let j=0;j<3;j++){
      const xx=x+d*s*(29+11*j),h=(9+j*4)*(1+1.15*open)*(1-snap);
      arc(xx,y-h,xx+3*d,y+h+5,v*(.55+.23*j),161+j+71*i,1)
    }
    cut(-157*d,y-26,158*d,y+20,u-.94,.81,15,120+i,2);
    scatter(x+d*78,y,d>0?0:PI,(u-1.03)/.62,439+i,102);
  }
  const v=gate(t,.36,1.81,.31,.32);
  for(let j=0;j<4;j++){const x=(j-1.5)*(14+21*rise(t,1.08,1.61));arc(x-24,-65,x+26,57,v,809+j*41,2)}
  cut(130,-55,-132,59,t-1.42,.73,16,908)
}
function stampede(t){
  for(let j=0;j<4;j++){
    const u=t-.19*j,v=gate(u,0,1.08,.22,.21),z=clamp(u/1.08),x=-238+501*z,y=-108+j*61,s=.54+.061*j,ph=u*17+j*2.1;
    if(v>.01){
      beast(x,y+sin(ph*2)*4,s,1,-.07+.05*sin(ph),.045+.09*cos(ph),.16+.11*sin(ph),ph,1,v);
      staticFur(x-11,y-7,s*68,v,539+j*121);
      current(max(-179,x-153),y+13,x-18,y-15,v*.79,122+j*43);
      arc(x-28,y+35,x+28,y+31,v*.81,j*151,2)
    }
    cut(-165,y+28,164,y+11,u-.39,.96,8+j,671+j);
    const back=gate(u,1.06,1.64,.12,.29);
    current(158,y+18,158-301*rise(u,1.04,1.45),y+27,back,1102+j*27);
  }
}
function colossus(t){
  for(let j=-1;j<=1;j+=2){
    const v=gate(t,.02+(j+1)*.095,1.55,.39,.46),x=j*(88+21*rise(t,.3,.88)),y=-61+14*(1-v);
    front(x,y,.73*v,.49,v,-j*.21,.57);staticFur(x,y,49,v,j+292);
    current(x,y+33,0,-76,v*.68,180+j*4)
  }
  const v=gate(t,.27,1.99,.53,.53),jaw=gate(t,.61,1.72,.34,.16);
  front(0,-75-29*v+29*rise(t,1.27,1.49),1.29*v,jaw,v,0,jaw);
  for(let j=0;j<2;j++){
    const d=j?1:-1,u=t-.45-j*.28,v=gate(u,0,.98,.25,.3),z=rise(u,.34,.56);
    const x=d*(128-82*z),y=-83+143*z-22*sin(z*PI);
    paw(x,y,.97*v,d*.46,v);current(d*41,-91,x,y,v*.76,418+j*113);
    cut(d*128,-68,d*11,149,u-.362,.83,10.5,815+j*33,3)
  }
  const b=gate(t,1.22,2.14,.23,.43);
  current(0,-74,-15,116,b*1.41,921);cut(21,-94,-31,145,t-1.43,.79,18,93,2)
}
function burrow(t){
  for(let i=0;i<3;i++){
    const u=t-.28*i,v=gate(u,.22,1.31,.22,.34),x=pitX[i],y=pitY[i],
      z=rise(u,.22,.54)*(1-rise(u,.86,1.27)),s=(.68+i*.125)*(.66+.34*z),dir=i===1?-1:1;
    cut(x-77,y+15,x+78,y-11,u,1.52,16,65+i*433);
    const g=gate(u,.02,1.43,.12,.39);
    current(x-62,y+5,x+63,y-9,g,754+i*113);
    if(v>.01){
      c.save();c.beginPath();c.moveTo(x-135,y+24);c.lineTo(x+135,y-21);c.lineTo(x+138,y-212);c.lineTo(x-136,y-214);c.closePath();c.clip();
      sideHead(x,y+34-z*81,s*1.3,dir,-1.23+.22*z,.65-.59*rise(u,.6,.71),v);c.restore();
      staticFur(x,y-21,62,v,77+i*88);
      arc(x+dir*25,y-z*90,x-dir*15,y+7,v*1.2,107+i*45,2)
    }
    scatter(x,y,-1.42,(u-.25)/.69,i*87+63,101);
  }
  cut(-165,122,137,-121,t-1.44,.82,15,321,2);
  current(-137,104,118,-118,gate(t,1.48,2.21,.14,.34)*1.43,664)
}
function gaze(t,o){
  // Darkness is local to the animals. Pairs of eyes predate the muzzles.
  for(let j=0;j<5;j++){
    const x=(j-2)*65,y=-63-(j%2)*73-7*sin(t*5+j*.64),u=t-.052*j,v=gate(u,.03,1.47,.15,.32),
      reveal=gate(u,.29,1.36,.41,.34),s=.49+reveal*.22;
    front(x,y,s,.1,reveal*.92,0,1);staticFur(x,y-8,30,v*.7,180+j*35,3);
    for(let n=-1;n<=1;n+=2){
      const px=x+18*s*n,py=y-9*s;
      pool(px,py,23*max(v,.01),5,v,true,-n*.28);
      if(v>.16)fl=brush(flecks,fl,px-n*8,py+1,px+n*8,py-2,2.3*v)
    }
    const dst=o.focus[j],beam=gate(u,.47,1.35,.18,.21),z=rise(u,.47,.8);
    arc(x,y-4,x+(dst.x-x)*z,y-4+(dst.y-y+4)*z,beam*1.1,j*67+201,3);
    if(j%2===0)arc(x+5,y,x+(dst.x-x)*z,y+(dst.y-y)*z,beam*.42,j*67+235,1);
    const q=u-1.01-j*.071;
    cut(dst.x-55,dst.y+63,dst.x+50,dst.y-49,q,.66,9,910+j*3,2);
    scatter(dst.x,dst.y,-.66,q/.5,j*43,76)
  }
  const b=gate(t,1.44,2.14,.13,.34);
  current(-145,67,138,48,b,890);cut(-157,89,157,16,t-1.6,.68,13,611)
}
function vault(t){
  for(let i=0;i<3;i++){
    const u=t-i*.26,d=i===1?-1:1,v=gate(u,0,1.12,.24,.23),z=rise(u,.22,.94);
    const x=d*(-109+202*z),h=112+i*18,y=69-i*46-4*z*(1-z)*h;
    const s=.56+.16*sin(PI*z),lean=(z-.5)*1.19;
    beast(x,y,s,d,lean,.03-lean*.35,.3,3.2+5.35*z,.95,v);
    staticFur(x,y-6,52,v,72+i*53);
    const land=gate(u,.82,1.67,.12,.35);
    const px=d*113,py=103-i*46;
    current(x-d*35,y,px,py,v*sin(PI*z)*.7,190+i*29);
    cut(px-d*33,py-107,px+d*26,py+16,u-.75,.59,9,135+i*19,3);
    scatter(px,py,-1.5,(u-.9)/.53,120+i*97,84);
    current(px,py,px*(1-rise(u,.97,1.31)),py-74*rise(u,.97,1.31),land*1.1,613+i*39);
  }
  for(let i=-1;i<=1;i++){
    const u=t-1.55-.065*i;
    cut(46*i,92,i*113,-154,u,.62,10,821+i*43);
    const a=gate(u,0,.62,.14,.27);
    current(46*i,92,i*113,-154+210*(1-rise(u,0,.22)),a,1490+i*43)
  }
}
function loom(t){
  const v=gate(t,.01,1.96,.47,.43),tight=rise(t,1.02,1.47);
  for(let j=0;j<4;j++){
    const d=j%2?-1:1,k=j<2?-1:1,u=t-.066*j,
      a=gate(u,0,1.78,.26,.31),x=-d*(140-14*rise(u,.1,.63)),y=k*(68-24*tight);
    sideHead(x,y,.72*a,d,-k*.23,.12+.44*(1-tight),a);
    staticFur(x,y,39,a,493+j*41,3);
    const endX=x+42*d, endY=y-k*3;
    const lane=(j-1.5)*(43-34*tight),l=rise(u,.33,.76),z=gate(u,.33,1.65,.18,.29);
    arc(endX,endY,endX+(d*94-endX)*l,endY+(lane-endY)*l,z*1.35,591+j*93,3);
    arc(d*94,lane,d*127,k*68,z*.7,293+j*49);
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*(70-47*tight),u=t-.56-.106*i;
    arc(x,-64,x,64,gate(u,.01,1,.19,.28)*v,898+i*51,3);
  }
  // The threads snap perpendicular to the weave and recoil out of frame.
  cut(-154,-5,155,5,t-1.29,.7,15,356,3);
  for(let i=-1;i<=1;i+=2){cut(4,0,i*104,i*137,t-1.53,.68,12,452+i*7,2);scatter(3,0,i>0?.9:-2.24,(t-1.52)/.64,931+i,149)}
}
function breath(t){
  const pivot=rise(t,.75,1.61),tx=141-29*pivot,ty=-114+222*pivot,base=-51,y=-28;
  for(let j=0;j<3;j++){
    const u=t-j*.108,v=gate(u,0,1.64,.39,.4),x=-124+16*(j%2),h=-114+j*82;
    const a=Math.atan2(y-h,base-x)*.73-.32+.26*pivot+.04*sin(19*u);
    sideHead(x,h,.84*v,1,a,gate(u,.27,1.53,.29,.31)*.61,v);
    staticFur(x,h,45,v,721+j*43);
    current(x+42*cos(a+.23),h+42*sin(a+.23),base,y,v*rise(u,.19,.54),774+j*67);
  }
  const g=gate(t,.57,1.91,.31,.29),z=rise(t,.58,.83);
  const x=base+(tx-base)*z,h=y+(ty-y)*z;
  pool(base,y,38,31,g*.9,true);
  current(base,y,x,h,g*1.39,187);
  for(let i=-1;i<=1;i+=2)arc(base,y+i*9,x-8,h+i*19,g*.84,265+i*57,3);
  if(g>.1){
    sl=brush(slits,sl,base,y,x,h,18*g);fl=brush(flecks,fl,base,y,x,h,4*g);
    scatter(x,h,Math.atan2(h-y,x-base),.19+.61*((t*3)%1),312,59)
  }
  for(let j=0;j<4;j++){
    const Y=-109+68*j;cut(139,Y,-128,Y+20,t-1.08-j*.173,.61,9+j,911+j*63)
  }
}
const pitX=[-99,98,-7],pitY=[-49,38,85];
const shows=[chorus,jaws,stampede,colossus,burrow,gaze,vault,loom,breath];
// Score the actual slash hits in the same order as their visual contacts.
// The first cut chooses a nearby victim and later pulses follow living enemies.
// Only the battle engine handles cooldowns. Progress and damage use game time.
const beats=[
 [1.13,1.28,1.43,1.58],[1.01,1.17,1.55],[.52,.71,.9,1.09],
 [.93,1.21,1.57],[.52,.8,1.08,1.59],[1.07,1.19,1.31,1.43,1.55],
 [.89,1.15,1.41,1.71],[1.35,1.49,1.68],[1.03,1.22,1.41,1.60]
];
function create(id){
  const x=p.x,y=p.y-13,all=live(),targets=[];
  for(const e of all){
    if(e.hp<=0)continue;const dx=e.x-x,dy=e.y-13-y;
    if(dx*dx+dy*dy<=(RADIUS+(e.r||0))**2)targets.push({e,x:dx,y:dy})
  }
  const order=id===1||id===8||id===4?((a,b)=>a.x-b.x):id===7?((a,b)=>b.y-a.y):
    id===2?((a,b)=>abs(a.x)-abs(b.x)):id===6?((a,b)=>b.x-a.x):((a,b)=>a.y-b.y);
  targets.sort(order);
  const focus=[],chain=[],count=targets.length,score=beats[id-1],power=(window.__sgPow||1)*FP;
  for(let j=0;j<5;j++)focus.push(targets[j%count]||{x:(2-j)*57,y:63-27*(j%2)});
  const o={k:'wpGPT',x,y,id,dur:DURATION,t:3,chain,focus};
  add(o);
  function hit(target,amount){
    const e=target.e;
    if(e.hp>0&&live().includes(e)&&Math.hypot(e.x-x,e.y-13-y)<=RADIUS+(e.r||0))damage(e,amount*power,GOLD)
  }
  for(let j=0;j<count;j++){
    const a=targets[j],n=floor(j*score.length/count),start=id===6?score[j%score.length]:score[n];
    at(start,()=>hit(a,16));
    if(count<2)continue;
    let b=null,best=Infinity;
    for(let i=0;i<count;i++){
      if(i===j)continue;const other=targets[i],dist=(a.x-other.x)**2+(a.y-other.y)**2;
      const value=dist*(i<j?.97:1);
      if(value<best){best=value;b=other}
    }
    const delay=start+.035+.037*(j%2);
    chain.push({a,b,delay});at(delay+.093,()=>hit(b,7));
  }
  report.active=id;report.variants[id-1].casts++
}
R.wpGPT=(ctx,o,q,t)=>{
  const start=performance.now(),m=report.variants[o.id-1];
  c=ctx;time=t;frame=floor(t*24);arcs=points=fl=sl=lost=0;sizes.fill(0);prepare(c);
  c.save();c.translate(o.x,o.y);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  shows[o.id-1](t,o);
  for(let i=0;i<o.chain.length;i++){
    const e=o.chain[i],u=t-e.delay;if(u<0||u>.43)continue;
    const z=rise(u,0,.093),amp=gate(u,0,.43,.046,.27),a=e.a,b=e.b;
    arc(a.x,a.y,a.x+(b.x-a.x)*z,a.y+(b.y-a.y)*z,amp*1.15,1719+i*37,3);
    pool(b.x,b.y,24,12,amp*z*.69,true,.4);
  }
  renderLines();c.restore();c=null;
  const ms=performance.now()-start;
  m.frames++;m.totalDrawMs+=ms;m.avgDrawMs=m.totalDrawMs/m.frames;m.maxDrawMs=max(m.maxDrawMs,ms);
  m.maxBolts=max(m.maxBolts,arcs);m.maxPoints=max(m.maxPoints,points);m.dropped+=lost
};
for(let id=1;id<=9;id++)FD['wp'+id]=()=>create(id);
})();
