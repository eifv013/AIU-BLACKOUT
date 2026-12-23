/* nf32 / TEST lab. Ghost Legion x Conduct. One cue clock for both damage and ink.
   Axes are relative to the caster. All rig coordinates and paths are original. */
(()=>{
'use strict';
const names=['뇌광 인계','양익 협공','낙뢰 침투','시차 발도','전격 도탄','그림자 역습','쐐기 돌파','틈새 교대','최후 집행'];
const GOLD='#e9d570',RAD=150,DUR=2.42,INK='#090910',BRASS='#ab6b29',EDGE='#f4c25e',HOT='#fff0ad';
const stats=window.__wpGPT={version:10,names,active:1,gradientsCreated:0,variants:names.map((name,i)=>({
  id:i+1,name,casts:0,frames:0,totalDrawMs:0,avgDrawMs:0,maxDrawMs:0,over8:0,maxBuildMs:0
}))};
const {min,max,abs,cos,sin,sqrt,atan2,PI}=Math;
const clamp=v=>v<=0?0:v>=1?1:v,lerp=(a,b,v)=>a+(b-a)*v;
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function gate(u,len,attack,tail){return ease(u/attack)*ease((len-u)/tail)}
const noise=new Float32Array(2048);
let seed=93413;
for(let j=0;j<noise.length;j++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;noise[j]=(seed>>>0)/4294967296}
const rnd=n=>noise[n*113&2047];
let c,clock,flick,light,lit;
const make=d=>new Path2D(d);
function paint(p,col){c.fillStyle=col;c.fill(p)}
// A backlit hood, half mask, high collar, scabbard and split coat. Hip at (0,0).
// The sword hand drives the elbow. Weight shifts between two planted feet.
const body=make('M-39 6L-21 -7 -14 -15 -16 -22 -8 -28 -7 -36 0 -43 9 -45 15 -41 20 -33 17 -32 18 -26 15 -25 14 -21 8 -20 13 -17 10 -7 5 -2 10 8 0 13 -10 8 -25 14 -20 8 -40 15 -28 6 -48 10Z M-10 2L-52 21 -46 21 3 5 11 -1Z M-8 -24L-24 -18 -32 -8 -23 -12 -27 -5 -13 -15 -3 -13Z');
const planes=make('M-8 -28L-3 -38 5 -42 12 -41 16 -34 11 -37 4 -36 0 -29 -4 -27 4 -23 -7 -23 -17 -17 -13 -23Z M-14 -14L-5 -19 7 -18 2 -15 -6 -12 -1 -13 -11 1 -26 5 -19 0 -37 4Z M-9 4L6 0 10 6 0 8Z M4 -28L15 -30 11 -26 13 -22 8 -22Z');
const trims=make('M-49 9L-22 -4 -14 -14 -16 -10 -4 -18 -11 -10 -18 -6 -13 -8 -22 -1Z M-25 1L-36 4 -17 -6Z M-32 -9L-23 -20 -15 -23 -20 -18Z M-17 -22L-7 -30 -7 -36 0 -43 10 -45 16 -40 20 -33 14 -37 10 -42 2 -41 -4 -34 -4 -30Z M-4 -26L3 -35 14 -37 19 -33 9 -34 4 -33Z M-15 -21L-3 -26 -6 -22 9 -20 -5 -19 2 -21Z M8 -20L14 -22 9 -13 8 -7 6 -12Z M-11 1L5 -4 5 -1 -13 4Z M-48 19L-11 4 -18 9Z M-35 14L-10 4 -17 10 -14 8Z M1 -17L-10 -7 -6 -15Z');
const glints=make('M5 -31L17 -33 13 -30 8 -29Z M9 -45L15 -41 19 -34 11 -42 -1 -42Z M-12 1L-3 -2 -7 1Z M4 -3L8 -4 6 1 2 0Z M-13 -23L-4 -27 -7 -24 3 -22Z');
const steel=make('M-18 -2L4 -2 4 -7 7 -8 8 -3 49 -2 67 0 47 3 8 3 6 8 4 7 4 2 -18 2Z');
const bevel=make('M-17 -2L5 -2 5 -7 7 -7 7 -2 53 -2 68 0 14 0 7 2 6 7 5 7 5 1 -17 0Z');
const edge=make('M7 1L69 0 47 2 7 3Z M4 -6L6 -8 6 5Z');
// Faint, displaced contour behind a runner. Its sword still pivots with the wrist.
const wake=make('M-10 3L-35 25 -29 25 -3 12 12 14 17 28 21 29 17 10 6 2Z M-18 -24L-54 -24 -23 -19Z M-30 -3L-72 5 -16 2Z M0 -20L18 -13 4 -10Z');
const ribbons=[];
for(let i=0;i<12;i++){
  const f=sin(i*PI/6)*6,g=cos(i*PI/6)*4;
  ribbons.push(make('M-6 -24Q-22 '+(-32+f)+' -38 '+(-23+g)+'L-66 '+(-18-f)+' -42 '+(-20+g)+' -52 '+(-14+g)+'Q-26 '+(-28+f)+' -12 -20Z'))
}
// Bend a two-bone limb by placing its joint between hip/shoulder and foot/wrist.
function limb(x,y,k,h,u,v,w){
  c.moveTo(x-w,y);c.lineTo(k-w*.83,h);c.lineTo(u-2,v);c.lineTo(u+2,v);
  c.lineTo(k+w*.85,h+1);c.lineTo(x+w,y);c.closePath()
}
function hunter(x,y,dir,size,lean,sweep,angle,phase,alpha,ghost,sign){
  if(alpha<.059)return;
  const a=alpha,lung=ease(sweep),reach=sin(PI*lung),z=sin(phase),bend=4*reach;
  const fx=16+9*reach+z*5,fy=28-bend-6*max(0,z),bx=-27-12*reach+z*6,by=24-bend+5*z;
  const k=15+reach*5+z*4,j=-14-reach*7;
  c.save();c.translate(x,y);c.scale(dir*size,size);c.globalAlpha=a;
  const tilt=lean+.19*reach-.1*lung;
  if(ghost){
    paint(wake,BRASS);c.rotate(tilt);paint(body,INK);paint(trims,EDGE);
    c.translate(12,-16);c.rotate((dir>0?angle:atan2(sin(angle),-cos(angle)))-tilt+(-1.85+3.5*lung)*sign);
    paint(bevel,EDGE);c.restore();return
  }
  c.beginPath();limb(-6,1,j,15,bx,by,6);limb(1,2,k,12,fx,fy,6.8);
  c.moveTo(fx-3,fy-3);c.lineTo(fx+10,fy+2);c.lineTo(fx-3,fy+2);
  c.moveTo(bx-2,by-3);c.lineTo(bx+7,by+1);c.lineTo(bx-4,by+2);
  c.fillStyle=INK;c.fill();
  c.beginPath();c.moveTo(3,4);c.lineTo(k+5,11);c.lineTo(fx+2,fy);c.lineTo(k+1,14);
  c.moveTo(-10,7);c.lineTo(j-3,12);c.lineTo(bx-2,by);c.lineTo(j+1,15);c.fillStyle=EDGE;c.fill();
  c.rotate(tilt);
  paint(ribbons[(clock*28+phase*7|0)%12],'#944226');
  paint(body,INK);
  paint(planes,'#42303a');paint(trims,EDGE);paint(glints,HOT);
  // Rotate through the strike direction, with distinct backswing and recovery.
  const w=dir>0?angle:atan2(sin(angle),-cos(angle)),pivot=w-tilt;
  const r=pivot+(-1.85+3.5*lung)*sign;
  const hx=7+cos(r)*16+reach*8,hy=-15+sin(r)*15;
  c.beginPath();limb(-3,-19,2+hx*.42,hy*.47-2,hx,hy,5.8);
  c.fillStyle=INK;c.fill();c.beginPath();c.moveTo(-9,-17);c.lineTo(-4,-21);c.lineTo(3,-19);c.lineTo(-4,-18);
  c.moveTo(hx,hy);c.lineTo(hx*.43,hy*.48);c.lineTo(4+hx*.42,hy*.46-5);c.fillStyle=EDGE;c.fill();
  c.translate(hx,hy);c.rotate(r);paint(steel,INK);paint(bevel,EDGE);
  paint(edge,HOT);
  bolt(-3,3,69,-2,.79*alpha,((phase*3)|0)+81,.78);
  c.restore()
}
// Generate irregular, pointed conductors once. A varying fork pattern, depth and
// interpolation along a LIVE pair of endpoints give each hop its own flicker.
const wire=[];
function thread(path,x,y,w){
  const n=x.length;
  for(let k=0;k<n;k++){
    const d=sin(PI*k/(n-1))*w*(k%3===1?.68:1);
    if(!k)path.moveTo(x[k],y[k]);else path.lineTo(x[k],y[k]-d)
  }
  for(let k=n-2;k>0;k--)path.lineTo(x[k],y[k]+w*.67*sin(PI*k/(n-1)));
  path.closePath()
}
for(let s=0;s<44;s++){
  const x=[0],y=[0],key=s*61;
  for(let k=1;k<12;k++){
    x.push((k+(rnd(key+k)-.5)*.78)*10);
    y.push((rnd(key+k+12)-.5)*15+sin(k*1.33+s)*3.2)
  }
  x.push(120);y.push(0);
  const main=new Path2D(),rim=new Path2D(),fork=new Path2D();
  thread(main,x,y,1.49);thread(rim,x,y,4.23);
  for(let k=0;k<3;k++){
    const p=2+k*3+(rnd(key+k)*2|0),f=(k%2?-1:1)*(s%2?1:-1),X=x[p],Y=y[p],d=12+rnd(key+k+26)*16;
    thread(fork,[X,X+7,X+11,X+22,X+d+13],[Y,Y+f*8,Y+f*6,Y+f*d*.7,Y+f*d],1.06);
    if(k===1)thread(fork,[X+11,X+16,X+23,X+24],[Y+f*6,Y+f*17,Y+f*15,Y+f*26],.77)
  }
  // Low-power parallel filaments split off and rejoin the main conductor.
  thread(fork,[x[1],x[3],x[5],x[6],x[7],x[8],x[9],x[11]],
    [y[1],y[3]-5,y[5]-7,y[6]-11,y[7]-5,y[8]-8,y[9]-4,y[11]],.89);
  wire.push({main,rim,fork})
}
const tear=make('M-3 0L26 -2 21 -4 70 -2 66 -4 121 0 92 1 96 3 50 2 29 4 41 2Z M3 4L58 2 31 5Z M8 -4L65 -6 41 -4Z M78 4L112 2 93 4Z');
const spine=make('M0 0L46 -1.65 78 -1 120 0 57 1.65Z M23 3L78 1 34 3Z M4 -2L43 -3 29 -2Z');
const filament=make('M4 0L37 -.75 121 0 60 .92Z');
function heat(x,y,w,h,v,r=0){
  if(v<.085)return;
  c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(w,h);c.globalAlpha=clamp(v);c.fillStyle=light;c.fillRect(-1,-1,2,2);c.restore()
}
function bolt(x,y,X,Y,v,key,power=1){
  const dx=X-x,dy=Y-y,len=sqrt(dx*dx+dy*dy);
  if(len<4||v<.065)return;
  const m=wire[(key*13+flick)%44],w=min(1,len/80+.21)*power;
  c.save();c.translate(x,y);c.rotate(atan2(dy,dx));c.scale(len/120,w);
  if(power>.81){c.globalAlpha=clamp(v*.52);paint(m.rim,'#be6e24')}
  c.globalAlpha=clamp(v*(.72+.25*rnd(key+flick)));paint(m.fork,EDGE);
  c.globalAlpha=clamp(v);paint(m.main,power>.82?HOT:GOLD);c.restore()
}
function rip(x,y,X,Y,v,w,key){
  if(v<.046)return;
  const dx=X-x,dy=Y-y,L=sqrt(dx*dx+dy*dy),r=atan2(dy,dx);
  if(L<6)return;
  heat((x+X)*.5,(y+Y)*.5,L*.62,11*w,v*.8,r);
  c.save();c.translate(x,y);c.rotate(r);c.scale(L/120,w);
  c.globalAlpha=clamp(.94*v);paint(tear,INK);paint(spine,EDGE);paint(filament,HOT);c.restore();
  bolt(x,y,X,Y,v*.94,key,1.02+w*.16)
}
function grit(x,y,a,u,key,power){
  if(u<0||u>.42)return;
  const t=u/.42;
  c.save();c.translate(x,y+18*t*t);c.rotate(a);
  c.beginPath();
  for(let i=0;i<15;i++){
    const k=i*11+key,d=(12+68*rnd(k))*t*(i%4===1?-.64:1)*power,h=(rnd(k+2)-.5)*60*t*power;
    c.moveTo(d,h);c.lineTo(d*(1.42-t*.38),h*1.23-.8);c.lineTo(d-1,h+1.1)
  }
  c.globalAlpha=1-t*t;c.fillStyle=EDGE;c.fill();c.restore()
}
// A cast is a short score. Only live endpoints inside the slash may receive
// damage. Search the small local set once; never re-sort it while drawing.
const pt=(x,y)=>({x,y}),origin=pt(0,-4);
const offset=(p,a,d)=>pt(p.x+cos(a)*d,p.y+sin(a)*d);
const bearing=(p,q)=>atan2(q.y-p.y,q.x-p.x);
const side=i=>(i&1)?-1:1;
function build(id){
  const start=performance.now(),x=p.x,y=p.y-13,foes=[],power=FP*(window.__sgPow||1);
  for(const e of live()){
    const dx=e.x-x,dy=e.y-p.y;
    if(e.hp>0&&dx*dx+dy*dy<=(RAD+(e.r||0))**2)foes.push({x:dx,y:dy,e})
  }
  const actors=[],lines=[],slashes=[],bursts=[],score={k:'wpGPT',id,x,y,actors,lines,slashes,bursts,t:3,dur:DUR};
  const zap=(a,b,t,len=.39,w=1,speed=.085)=>lines.push({a,b,t,len,w,speed,key:lines.length*37+id});
  const cut=(a,b,t,len,w,speed=.082)=>slashes.push({a,b,t,len,w,speed,key:slashes.length*41+id});
  const pop=(p,t,a,w)=>bursts.push({p,t,a,w,key:bursts.length*53+id});
  // A runner can wait in guard, change elevation, lunge and carry through.
  function unit(a,b,d,birth,run,impact,death,angle,size=1,lift=0,lean=.2,trace=1){
    actors.push({a,b,d,birth,run,impact,death,angle,size,lift,lean,trace,key:actors.length*7+id})
  }
  function charge(a,b,t,d,w){
    zap(a,b,t,d,w,d*.54);
    zap(origin,b,t+.043,d*.94,w*.83,d*.39);
    zap(offset(a,.7,7),offset(b,-1,10),t+.05,d*.81,w*.63,d*.48)
  }
  function split(b,r,t,w,dist,len=.35){
    cut(offset(b,r,-dist*.52),offset(b,r,dist*.48),t-.042,len,w);
    pop(b,t,r,w)
  }
  function hit(q,t,n){
    if(!q.e)return;
    at(t,()=>{
      const e=q.e;
      if(e.hp>0&&enemies.includes(e)&&(e.x-x)**2+(e.y-y-13)**2<=(RAD+(e.r||0))**2)damage(e,n*power,GOLD)
    })
  }
  // Different search orders express pursuit, two fronts, a sweep, etc.
  // Clockwise slots start east. A missing enemy is skipped, never hit at a fake slot.
  const orders=[
    [6,7,0,2,1,3,4,5],[5,7,3,1,4,0,6,2],[6,4,7,3,0,5,1,2],
    [0,7,5,4,3,1,2,6],[4,7,2,5,0,3,6,1],[2,3,1,0,4,5,7,6],
    [3,4,2,5,1,6,0,7],[4,0,7,3,5,1,2,6],[5,1,3,7,4,6,2,0]
  ];
  const slots=orders[id-1],rank=q=>slots.indexOf((Math.round(atan2(q.y,q.x)*4/PI)+8)%8);
  foes.sort((a,b)=>rank(a)-rank(b));
  const route=foes.length?foes.slice(0,8):slots.map(i=>pt(cos(i*PI/4)*108,sin(i*PI/4)*94));
  const count=route.length,N=8,Q=i=>route[i%count],last=Q(7);
  // Repeated visual beats at low target count do not multiply base damage.

  function contact(i,t,r,weight=1,delay=.07){
    const q=Q(i),next=Q(i+1);
    if(i<count)hit(q,t,16);
    split(q,r,t,weight,74+weight*33);
    if(count>1){
      zap(q,next,t,.401,weight*1.16,delay);
      zap(offset(q,r,14),next,t+.049,.31,weight*.73,delay*1.48);
      if(i<count)hit(next,t+delay,7)
    }else zap(q,offset(q,r,65),t,.32,.95,.065);
  }
  // One marked target takes the finale. Extra enemies still receive the area cut.
  function seal(q,t,r,w=1.8){
    pop(q,t,r,w);hit(q,t,9);
    for(let j=8;j<foes.length;j++)hit(foes[j],t,16);
    for(let k=0;k<3;k++){
      const b=offset(q,r+side(k)*(.24+.22*k),50+19*k);
      zap(q,b,t+.034*k,.42-k*.025,w*(.71-.11*k),.088)
    }
  }
  switch(id){
  case 1:{ // Hand-off. Each outgoing sword leaves the next wielder in its wake.
    const h=pt(-37,-18);charge(origin,h,0,.33,.84);
    for(let i=0;i<N;i++){
      const a=i?Q(i-1):h,b=Q(i),r=bearing(a,b),t=.38+i*.169;
      const c=offset(b,r,-22),d=offset(b,r,22);
      unit(a,c,d,t-.32,t-.185,t,t+.31,r,.79+i*.044,16*side(i),.28,2);
      zap(a,b,t-.16,.32,.74,.17);contact(i,t,r,.83+i*.065)
    }
    for(let k=0;k<4;k++)zap(Q(6-k),last,1.54+k*.054,.38,1.05,.22-k*.04);
    const f=pt(118,95),r=bearing(f,last);
    unit(f,offset(last,r,-24),last,1.48,1.61,1.85,2.28,r,1.29,0,.42,2);
    cut(f,offset(last,r,50),1.693,.57,2.8,.19);seal(last,1.85,r);break
  }
  case 2:{ // Alternating pickets close from two sides, then shear past one another.
    for(let k=0;k<2;k++){
      const s=side(k),u=pt(-144*s,0);charge(origin,u,k*.08,.48,.88);
      for(let j=0;j<4;j++){
        const i=2*j+k,b=Q(i),t=.46+j*.301+k*.121,r=(s>0?0:PI)+.22*side(j);
        const a=pt(-149*s,b.y-23*side(j)),d=pt(b.x*.42+31*s,b.y*.78);
        unit(a,offset(b,r,-25),d,.08+j*.22+k*.076,t-.165,t,t+.3,r,.96,0,.09,1);
        zap(a,b,t-.27,.36,.79,.22);contact(i,t,r,1.04)
      }
      const h=pt(-142*s,76+s*29),r=bearing(h,last),t=1.73+k*.125;
      unit(h,offset(last,r,-26),pt(125*s,111),1.31,1.5+k*.11,t,t+.4,r,1.1,0,.44,2);
      cut(h,pt(155*s,last.y+s*22),t-.083,.43,2.3,.146);
      zap(Q(4+k),last,1.39+k*.14,.48,1.24,.31)
    }
    seal(last,1.855,.12);break
  }
  case 3:{ // The current climbs first. Falling silhouettes follow separate leaders.
    const sky=pt(-17,-174);charge(origin,sky,0,.49,.97);
    for(let i=0;i<N;i++){
      const b=Q(i),a=pt(b.x*.69+side(i)*29,-164-(i%3)*15),r=bearing(a,b),t=.48+i*.146;
      zap(i?Q(i-1):sky,a,t-.405,.335,.89,.179);
      unit(a,offset(b,r,-19),offset(b,r,11),t-.344,t-.216,t,t+.265,r,.86+i*.025,15,.47,1);
      cut(a,offset(b,r,36),t-.105,.28,1.27,.13);contact(i,t,r,1.01)
    }
    for(let k=-2;k<=2;k++){
      const a=pt(k*62,-174+abs(k)*24),b=pt(k*19,last.y+19-abs(k)*13);
      zap(a,b,1.53+.055*(2-abs(k)),.48,1.49,.15);
      cut(a,b,1.61+.075*(2-abs(k)),.44,2.4-abs(k)*.49,.121)
    }
    unit(sky,pt(last.x,last.y-24),last,1.41,1.62,1.86,2.29,1.47,1.34,0,.46,2);
    seal(last,1.86,1.55);break
  }
  case 4:{ // Delayed draw. The scabbards pass silently, stored scores open backwards.
    let a=pt(-41,15);charge(origin,a,0,.37,.92);
    for(let j=0;j<8;j++){
      const i=7-j,b=Q(i),r=side(j)*.66,t=.31+.104*j;
      const h=offset(b,r,-43),d=offset(b,r,22);
      unit(a,h,d,t-.246,t-.173,t,t+.35,r,.88,7,.34,1);
      zap(a,b,t-.12,.36,.78,.12);
      cut(offset(b,r,-32),offset(b,r,35),t,1.24+.078*i-t,.4,.095);
      a=d
    }
    for(let i=0;i<8;i++)contact(i,1.166+i*.084,side(7-i)*.66,1+i*.112,.063);
    const h=pt(-127,-83),r=bearing(h,last);
    unit(h,offset(last,r,-34),offset(last,r,30),1.31,1.62,1.91,2.33,r,1.21,23,.25,2);
    for(let k=0;k<3;k++)zap(Q(k*2),last,1.61+k*.065,.41,1.22,.236-k*.05);
    // Break the held cuts in three quick bands, drawing the last blade across them.
    for(let j=0;j<3;j++){
      const b=Q(5+j),a=side(7-(5+j))*.66;
      split(b,a,1.76+j*.086,1.67+j*.47,167+j*36,.4);
      zap(b,last,1.72+j*.065,.413,1.33,.15)
    }
    seal(last,1.932,.66);break
  }
  case 5:{ // Parry. Three stationary guards take turns redirecting a charged edge.
    const ports=[pt(-118,-68),pt(109,-74),pt(-9,107)];
    for(let j=0;j<3;j++)charge(origin,ports[j],.066*j,.47,.79);
    for(let i=0;i<8;i++){
      const a=ports[i%3],b=Q(i),d=ports[(i+1)%3],r=bearing(a,b),t=.43+.17*i;
      unit(a,offset(a,r,12),a,t-.346,t-.247,t-.107,t+.165,r,1.02,0,.11,0);
      cut(a,b,t-.151,.32,1.32,.15);contact(i,t,r,1.08);
      zap(b,d,t,.243,1.04,.087)
    }
    for(let k=0;k<3;k++){
      const h=ports[k],r=bearing(h,last),t=1.77+.068*k;
      unit(h,offset(h,r,26),h,1.57+k*.045,t-.09,t,t+.31,r,1.16,0,.36,0);
      zap(h,last,t-.12,.41,1.33,.15)
    }
    split(last,-.36,1.934,2.72,244,.45);seal(last,1.934,-.36);break
  }
  case 6:{ // Ambush. Enemies' ground shadows split and throw swordsmen upwards.
    for(let i=0;i<N;i++){
      const b=Q(i),s=side(i),t=.4+i*.17,a=pt(b.x-s*27,b.y+42),r=-PI/2+s*.55;
      const h=pt(b.x-39,b.y+18),l=pt(b.x+40,b.y+12);
      zap(i?Q(i-1):origin,a,t-.4,.39,.77,.21);cut(h,l,t-.276,.47,.79,.131);
      unit(a,offset(b,r,-15),offset(b,r,69),t-.214,t-.158,t,t+.431,r,1,8,-.18,1);
      contact(i,t,r,1.17);zap(a,offset(b,r,84),t-.035,.398,1.08,.164)
    }
    const low=pt(37,146),r=bearing(low,last);
    for(let k=0;k<4;k++)zap(Q(k),low,1.43+k*.054,.36,.96,.17);
    unit(low,offset(last,r,-21),offset(last,r,46),1.5,1.647,1.931,2.31,r,1.39,14,-.18,2);
    cut(low,offset(last,r,52),1.643,.674,2.77,.31);
    for(let k=0;k<2;k++)cut(pt(73*side(k),111),pt(22*side(k),-144),1.795+.09*k,.41,1.46,.143);
    seal(last,1.931,r);break
  }
  case 7:{ // Wedge. One lead separates into two trailing files, then the files peel away.
    const tail=pt(-126,126);charge(origin,tail,0,.43,.94);
    const lead=pt(86,-86);
    unit(tail,origin,lead,.051,.16,.67,1.31,-.79,1.14,18,.38,1);
    for(let i=0;i<N;i++){
      const b=Q(i),s=side(i),j=i>>1,t=.46+j*.291+.115*(i%2);
      const h=pt(-128+49*j+36*s,128-49*j+36*s),d=pt(b.x+40,b.y-33);
      const r=bearing(h,b);
      zap(pt(h.x-32*s,h.y-32*s),h,t-.374,.31,.89,.09);
      unit(h,offset(b,r,-16),d,t-.32,t-.235,t,t+.33,r,.88+.05*j,18,.45,1);
      contact(i,t,r,.94+.097*j);zap(b,lead,t,.35,.78,.18)
    }
    cut(tail,lead,1.381,.55,1.94,.3);
    for(let k=0;k<2;k++){
      const s=side(k),d=pt(16+147*s,-34+154*s),r=bearing(last,d);
      unit(lead,last,d,1.53,1.64,1.773,2.23,r,1.06,7,.23,2);
      cut(last,d,1.668,.62,2.47,.23);zap(d,Q(1+k),1.88,.42,1.53,.16)
    }
    seal(last,1.773,-.81);break
  }
  case 8:{ // Exchange. Two narrow cuts trade a swordsman at alternating depths.
    for(let k=0;k<2;k++){
      const s=side(k),a=pt(s*119,-114),d=pt(s*98,122);
      charge(origin,pt(109*s,0),k*.088,.54,.86);
      cut(a,d,.124+.079*k,1.56,1.1,.38)
    }
    for(let i=0;i<N;i++){
      const s=side(i),t=.48+.158*i,b=Q(i),a=pt(108*s,b.y*.56),r=bearing(a,b),d=pt(-107*s,-a.y);
      unit(a,offset(b,r,-18),d,t-.276,t-.172,t,t+.282,r,1.02,21*side(i>>1),.31,1);
      zap(a,b,t-.17,.282,1.1,.163);contact(i,t,r,1.13);zap(b,d,t,.295,.82,.18)
    }
    for(let k=0;k<2;k++){
      const s=side(k),a=pt(115*s,5),r=bearing(a,last);
      unit(a,offset(last,r,-18),pt(-42*s,-104),1.43,1.597,1.878,2.28,r,1.22,28,.37,2);
      zap(a,last,1.53,.56,1.22,.29)
    }
    seal(last,1.878,-1.54);break
  }
  case 9:{ // Execution. Each runner feeds the raised sword of a single, larger echo.
    const crown=pt(-70,-156),h=pt(-41,-8),r=bearing(h,last);
    charge(origin,h,0,.472,.93);
    unit(h,offset(last,r,-17),offset(last,r,27),.12,1.61,1.896,2.36,r,1.74,28,.03,1);actors[0].key=10;
    for(let i=0;i<8;i++){
      const b=Q(i),t=.41+i*.168,a=pt(-b.x*.48,-b.y*.51),ang=bearing(a,b);
      unit(a,offset(b,ang,-24),b,t-.29,t-.211,t,t+.266,ang,.86,12,.41,1);
      contact(i,t,ang,1.01);zap(b,crown,t,.45,.81+.06*i,.223);
      zap(crown,h,t+.192,.32,.75,.12)
    }
    const a=pt(-106,-143),f=pt(153,24);
    zap(crown,last,1.67,.467,1.79,.202);cut(a,f,1.738,.63,3.73,.187);
    for(let k=0;k<4;k++)zap(Q(k+1),last,1.759+k*.044,.43,1.12,.166-k*.032);
    for(let i=0;i<3;i++){
      const sink=Q(2*i+1);zap(last,sink,1.911+i*.058,.378,1.34,.129)
    }
    seal(last,1.896,.55,2.3);break
  }
  }
  add(score);
  const m=stats.variants[id-1];stats.active=id;m.casts++;m.maxBuildMs=max(m.maxBuildMs,performance.now()-start)
}
function actor(o,t){
  if(t<o.birth||t>o.death)return;
  const v=gate(t-o.birth,o.death-o.birth,.13,.194),r=o.angle,dir=cos(r)<0?-1:1;
  const u=ease((t-o.run)/(o.impact-o.run)),p=ease((t-o.impact)/(o.death-o.impact));
  const x=lerp(lerp(o.a.x,o.b.x,u),o.d.x,p),y=lerp(lerp(o.a.y,o.b.y,u),o.d.y,p)-4*u*(1-u)*o.lift;
  const phase=o.key+u*2.65+p*1.2,sweep=(t-o.impact+.115)/.23;
  const k=o.size*(.68+.32*ease((t-o.birth)/.177))*(1-.14*p),a=o.lean+.07*sin(phase);
  const dx=(o.b.x-o.a.x)*u*(1-u),dy=(o.b.y-o.a.y)*u*(1-u);
  heat(x,y-9,43*k,46*k,.58*v);
  if(o.trace&&dx*dx+dy*dy>180){
    if(o.trace===2)hunter(x-dx*1.38,y-dy*1.38,dir,k*.87,a,sweep-.28,r,phase-.65,.23*v,true,side(o.key));
    hunter(x-dx*.71,y-dy*.71,dir,k*.95,a,sweep-.12,r,phase-.32,.41*v,true,side(o.key))
  }
  hunter(x,y,dir,k,a,sweep,r,phase,v,false,side(o.key));
  bolt(x-37*dir*k,y-12*k,x+12*dir*k,y-25*k,.74*v,o.key,.65)
}
function perform(o,t){
  clock=t;flick=t*21|0;
  for(let i=0;i<o.lines.length;i++){
    const l=o.lines[i],u=t-l.t;if(u<=0||u>=l.len)continue;
    const v=gate(u,l.len,.045,l.len*.66),z=ease(u/l.speed);
    const X=lerp(l.a.x,l.b.x,z),Y=lerp(l.a.y,l.b.y,z);
    bolt(l.a.x,l.a.y,X,Y,v,l.key,l.w);
    if(l.w>.82&&z<1)heat(X,Y,19*l.w,14*l.w,.84*v)
  }
  for(let i=0;i<o.actors.length;i++)actor(o.actors[i],t);
  for(let i=0;i<o.slashes.length;i++){
    const s=o.slashes[i],u=t-s.t;if(u<=0||u>=s.len)continue;
    const v=gate(u,s.len,.031,min(.36,s.len*.79)),z=ease(u/s.speed),w=s.w*(.4+.6*v);
    rip(s.a.x,s.a.y,lerp(s.a.x,s.b.x,z),lerp(s.a.y,s.b.y,z),v,w,s.key)
  }
  if(o.id===8&&t>1.51){
    const z=ease((t-1.51)/.4),v=gate(t-1.51,.74,.11,.33);
    for(let i=0;i<2;i++){
      const x=side(i)*(109-105*z);
      rip(x+10,-134,x-10,136,v,1+z*1.4,52+i);
      if(z<.94)bolt(-x,77*side(i),x,49*side(i),.83*v,i+9,1.2)
    }
  }
  for(let i=0;i<o.bursts.length;i++){
    const b=o.bursts[i],u=t-b.t;if(u<0||u>.425)continue;
    const x=b.p.x,y=b.p.y,v=gate(u,.36,.032,.289);
    heat(x,y,38*b.w,21*b.w,v*.89,b.a);
    grit(x,y,b.a,u,b.key,b.w)
  }
}
// Isolate the small transparent drawing surface from the stage's image-heavy
// command queue. No copy/readback, image scaling or re-rasterized sprite sheet.
let layer,pen,dirty=false,viewW=0,viewH=0,pixel=1,dx=0,dy=0;
function initLayer(){
  const host=document.getElementById('game');if(!host)return;
  layer=document.createElement('canvas');layer.id='wpInk';
  layer.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100dvh;pointer-events:none;background:transparent';
  host.after(layer);pen=layer.getContext('2d');
  const fit=()=>{
    const d=min(2,window.devicePixelRatio||1),w=host.clientWidth,h=host.clientHeight;
    if(!w||!h||(viewW===w&&viewH===h&&pixel===d))return;
    // Reserve only the local combat area. Allocate the backing store and the
    // reusable paint before the cooldown starts. Avoid ResizeObserver's duplicate reset.
    viewW=w;viewH=h;pixel=d;dx=dy=0;
    const lw=min(w,568),lh=min(h,620);
    layer.style.width=lw+'px';layer.style.height=lh+'px';
    layer.style.left=(w-lw)*.5+'px';layer.style.top=(h-lh)*.5+'px';
    layer.style.transform='none';
    layer.width=Math.round(lw*d);layer.height=Math.round(lh*d);
    prepare(pen);pen.fillStyle=light;pen.fillRect(0,0,1,1);pen.clearRect(0,0,1,1)
  };
  fit();window.addEventListener('resize',fit);
  if(typeof ResizeObserver==='function')new ResizeObserver(fit).observe(host);
  const prior=drawFieldActors;
  let stamp=0;
  const draw=R.wpGPT;
  R.wpGPT=(ctx,o,q,t)=>{stamp++;draw(ctx,o,q,t)};
  drawFieldActors=function(){
    const f=stamp,res=prior.apply(this,arguments);
    if(f===stamp&&dirty){pen.clearRect(0,0,layer.width,layer.height);dirty=false}
    return res
  }
}
function prepare(ctx){
  if(ctx===lit)return;
  light=ctx.createRadialGradient(0,0,0,0,0,1);
  light.addColorStop(0,'#ffdf82bb');light.addColorStop(.22,'#ffa7286a');
  light.addColorStop(.54,'#d47b202c');light.addColorStop(1,'#df731300');
  stats.gradientsCreated++;lit=ctx
}
R.wpGPT=(context,o,q,t)=>{
  const begin=performance.now(),m=stats.variants[o.id-1];
  c=pen||context;
  if(pen){
    const a=context.getTransform();
    const sx=viewW*pixel/context.canvas.width,sy=viewH*pixel/context.canvas.height;
    const x=(a.e+a.a*o.x+a.c*o.y)*sx-viewW*pixel*.5;
    const y=(a.f+a.b*o.x+a.d*o.y)*sy-viewH*pixel*.5;
    // Follow only displacement beyond the margin; keep small movements subpixel.
    if(abs(x-dx)>32*pixel||abs(y-dy)>32*pixel){
      dx=x;dy=y;layer.style.transform='translate('+dx/pixel+'px,'+dy/pixel+'px)'
    }
    c.clearRect(0,0,layer.width,layer.height);dirty=true;
    c.save();c.setTransform(a.a*sx,a.b*sy,a.c*sx,a.d*sy,
      a.e*sx-(viewW*pixel-layer.width)*.5-dx,a.f*sy-(viewH*pixel-layer.height)*.5-dy)
  }else c.save();
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.translate(o.x,o.y);
  prepare(c);perform(o,t);c.restore();
  const ms=performance.now()-begin;
  m.totalDrawMs+=ms;m.avgDrawMs=m.totalDrawMs/++m.frames;m.maxDrawMs=max(m.maxDrawMs,ms);if(ms>8)m.over8++
};
stats.initLayer=initLayer;
for(let j=1;j<=9;j++)FD['wp'+j]=()=>build(j);
})();
