/* nf32 · Ghost Legion × Conduct. Runs in il_lab8's own skill closure.
   No secondary vector renderer. Use the game's walking rig, blade stack,
   HQ discharges, ground paint and hit callbacks with one shared clock. */
(()=>{
'use strict';
const names=['전광 추격','협공 단두대','뇌운 강습','뒤늦은 일섬','튕겨내기','지맥 역습','검은 파도','쌍문 봉쇄','귀환 집행'];
const G='#e9d570',A='#ed9e37',H='#fff2be',B='#15111d',D='#17131f',S='#827485';
const P={col:'#ffad31',mid:'#ffe58a',lt:H},L=bladeL(G).map(t=>t.slice());
L[0][1]='#ffae28';L[0][3]=.88;L[1][1]='#09070e';L[1][3]=.98;L[2][1]='#a46424';
const stats=window.__wpGPT={version:13,names,active:1,poses:0,ready:false,variants:names.map((name,i)=>({
 id:i+1,name,casts:0,frames:0,totalDrawMs:0,avgDrawMs:0,maxDrawMs:0,over8:0,maxBuildMs:0,maxJobs:0
}))};
const {sin,cos,abs,min,max,atan2,hypot,floor,PI}=Math;
const mix1=(a,b,t)=>a+(b-a)*t,clip=x=>clamp(x,0,1),smooth=x=>(x=clip(x),x*x*(3-2*x));
const pos=(x,y)=>({x,y}),move=(p,a,d)=>pos(p.x+cos(a)*d,p.y+sin(a)*d);
const dir=(a,b)=>atan2(b.y-a.y,b.x-a.x),sg=i=>i%2?-1:1;
const bank=[];
function surface(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;return v}
// A genuine running frame from the same 72-frame field rig as drawFieldOperative.
// Preserve the coat folds and the weapon. Tint only the moving echo, never the player.
function pose(j){
  const v=surface(168,148),g=v.getContext('2d'),row=agentSpriteRows.get(AGENTS[agentIndex].id);
  g.setTransform(2,0,0,2,84-2*p.x,82-2*p.y);
  if(!fieldMotion121.hero(g,row,{face:1,walk:1,phase:j/16,dirY:0}))return false;
  g.setTransform(1,0,0,1,0,0);
  const glow=surface(168,148),l=glow.getContext('2d');
  l.drawImage(v,0,0);l.globalCompositeOperation='source-in';l.fillStyle='#ffc45b';l.fillRect(0,0,168,148);
  g.globalCompositeOperation='source-atop';
  const dye=g.createLinearGradient(18,116,135,39);
  dye.addColorStop(0,'rgba(9,6,18,.87)');dye.addColorStop(.5,'rgba(21,14,25,.42)');dye.addColorStop(.83,'rgba(180,100,36,.23)');dye.addColorStop(1,'rgba(255,226,152,.54)');
  g.fillStyle=dye;g.fillRect(0,0,168,148);
  // Light picks up the existing painted folds. No silhouette contour is stroked.
  g.globalCompositeOperation='source-atop';g.globalAlpha=.48;g.filter='sepia(.84) saturate(1.35) brightness(1.31)';
  g.drawImage(v,0,0);g.filter='none';g.globalAlpha=1;
  // Erode the delayed coat with the painted smoke mask. Leave the leading pose intact.
  const wake=surface(168,148),w=wake.getContext('2d');
  w.drawImage(v,0,0);w.globalCompositeOperation='destination-out';
  w.drawImage(KIMG.smoke_07,-59+j%4*8,-23,185,195);
  w.drawImage(KIMG.smoke_03,13,54-j%3*6,124,125);
  w.globalCompositeOperation='source-atop';w.globalAlpha=.4;w.drawImage(glow,0,0);
  bank.push({v,glow,wake});stats.poses=bank.length;return true
}
// Regrade the three multi-strand Tesla impacts once, retaining the dark interstices.
function stormFilm(i){
  const src=KIMG['refbolt'+i],v=surface(src.width,src.height),g=v.getContext('2d');
  g.filter='sepia(1) saturate(2.4) brightness(1.13)';g.drawImage(src,0,0);
  KIMG['wpDischarge'+i]=v
}
// Freeze frequently sampled source canvases once. Avoid re-flushing a canvas
// containing filtered strokes for each individual arc, runner or blade layer.
const paints=new Set();
function prime(tex,col){
 const v=kTint(tex,col);
 if(v)paints.add(tex+col);
 return v
}
// Build a tightly bounded, immutable sample from each approved texture. Work
// in normalized source coordinates so neither the pivot nor reach changes.
// Read only a small coverage map, never the game canvas.
const masks=surface(96,96).getContext('2d',{willReadFrequently:true});
const plates=[],arcs=[],storm=[],inks=new Map(),samples=[];
function trim(src,limit,threshold=6,rgb=false){
 const m=masks;
 m.clearRect(0,0,96,96);m.drawImage(src,0,0,96,96);
 const px=m.getImageData(0,0,96,96).data;
 let l=96,r=0,t=96,b=0,peak=0;
 for(let y=0,i=0;y<96;y++)for(let x=0;x<96;x++,i+=4){
   const a=rgb?max(px[i],px[i+1],px[i+2])*px[i+3]/255:px[i+3];
   peak=max(peak,a);
   if(a<threshold)continue;
   l=min(l,x);r=max(r,x+1);t=min(t,y);b=max(b,y+1)
 }
 if(l>=r||t>=b){l=t=0;r=b=96}
 const w=src.width,h=src.height,k=min(1,limit/max(w,h));
 l=max(0,floor((l-2)*w/96));r=min(w,Math.ceil((r+2)*w/96));
 t=max(0,floor((t-2)*h/96));b=min(h,Math.ceil((b+2)*h/96));
 const img=surface(Math.ceil((r-l)*k),Math.ceil((b-t)*k)),g=img.getContext('2d');
 g.imageSmoothingQuality='high';
 g.drawImage(src,l,t,r-l,b-t,0,0,img.width,img.height);
 const tile={img,l:l/w,t:t/h,w:(r-l)/w,h:(b-t)/h,peak:peak/255};
 samples.push(tile);
 return tile
}
// slLine has an additive halo, two ink passes and three additive edges.
// Fold the halo left visible by the ink into the edges: the opaque scene
// then needs just an ink sample and an additive sample. Keep separate fade
// densities because the black underpainting changes during withdrawal.
function bakeBlade(v,opacity){
 const ink=surface(256,154),glow=surface(256,154);
 const g=glow.getContext('2d'),c=ink.getContext('2d');
 slLineDraw(c,128,77,0,256,154/3.75,L.slice(1,3),1,opacity,v);
 slLineDraw(g,128,77,0,256,154/3.75,L.slice(0,1),1,opacity,v);
 g.globalCompositeOperation='destination-out';g.drawImage(ink,0,0);
 slLineDraw(g,128,77,0,256,154/3.75,L.slice(3),1,opacity,v);
 return {ink:trim(ink,256,3),light:trim(glow,256,4),opacity}
}
async function freezePaint(){
 for(const key of paints){
   if(key.startsWith('blade'))continue;
   const small=key.startsWith('smoke')||key.startsWith('flare');
   inks.set(key,trim(KTINT.get(key),small?96:256,small?10:6))
 }
 for(let v=0;v<3;v++){
   plates.push([.25,.5,.75,1].map(f=>bakeBlade(v,f)));
   storm.push(trim(KIMG['wpDischarge'+v],532,5,true))
 }
 for(const v of zBake2(P))arcs.push(trim(v,1024,4));
 for(const q of bank){
   // Preserve the lead pose. Bake its constant .036 gold edge once.
   const g=q.v.getContext('2d');g.globalCompositeOperation='lighter';
   g.globalAlpha=.036;g.drawImage(q.glow,0,0);
   for(const key of ['v','wake','glow'])q[key]=trim(q[key],168,3)
 }
 if(typeof createImageBitmap==='function'){
   for(const tile of samples)try{tile.img=await createImageBitmap(tile.img)}catch(_){}
   for(let j=0;j<stones.length;j++)try{stones[j]=await createImageBitmap(stones[j])}catch(_){}
   try{spark=await createImageBitmap(spark)}catch(_){}
 }
 // Only these private FX sources are superseded by our crops.
 for(let j=0;j<3;j++)delete KIMG['wpDischarge'+j];
 for(const key of paints)KTINT.delete(key);
 ZB2.delete(P.col+P.mid)
}
function imprint(c,s,x,y,w,h){
 c.drawImage(s.img,x+w*s.l,y+h*s.t,w*s.w,h*s.h)
}
let left,topEdge,right,bottom;
function outside(x,y,pad){
 return x+pad<left||y+pad<topEdge||x-pad>right||y-pad>bottom
}
function brush(c,o,u,t){
 const s=o.tile,alpha=o.a*min(1,t/o.fin)*min(1,(o.dur-t)/o.fout);
 if(alpha*s.peak<.027)return;
 const x=o.x+(o.vx||0)*t,y=o.y+(o.vy||0)*t;
 const d=o.s0===undefined?o.s:o.s+(o.s0-o.s)*Math.pow(1-u,2.2);
 const w=d*(o.sx||1),h=d*(o.sy||1);
 if(outside(x,y,(w+h)*.51))return;
 c.save();c.translate(x,y);c.rotate((o.ang||0)+(o.spin||0)*t);
 c.globalAlpha=alpha;c.globalCompositeOperation=o.blend||'lighter';
 imprint(c,s,-w/2,-h/2,w,h);c.restore()
}
function drawArc(c,o,u,t){
 const f=min(1,t/.02)*min(1,(o.dur-t)/o.fo);
 if(f<.034)return;
 const dx=o.x1-o.x0,dy=o.y1-o.y0,d=hypot(dx,dy);
 if(d<4||outside(o.x0+dx*.5,o.y0+dy*.5,d*.66))return;
 const fl=floor(t/o.fl),s=arcs[(o.seed+fl*3)%arcs.length],k=d/(ZW2-28),h=ZH2*k*o.wk;
 c.save();c.translate(o.x0,o.y0);c.rotate(atan2(dy,dx));c.globalCompositeOperation='lighter';
 c.globalAlpha=f*(.75+.25*(((o.seed>>3)+fl*7)%5)/4);
 imprint(c,s,-14*k,-h/2,ZW2*k,h);c.restore()
}
function discharge(c,o,u,t){
 const alpha=o.a*min(1,t/o.fin)*min(1,(o.dur-t)/o.fout);
 if(alpha<.024||outside(o.x,o.y,o.h*1.1))return;
 c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.globalAlpha=alpha;c.globalCompositeOperation='lighter';
 imprint(c,storm[(floor(t*o.fps)+o.f0)%3],-o.w/2,-o.h*o.anc,o.w,o.h);
 c.restore()
}
function reveal(c,s,w,h,end){
 if(end<=s.l)return;
 const k=min(1,(end-s.l)/s.w);
 if(k>=1)imprint(c,s,-w*.5,-h*.5,w,h);
 else c.drawImage(s.img,0,0,s.img.width*k,s.img.height,w*(s.l-.5),h*(s.t-.5),w*s.w*k,h*s.h)
}
function slash(c,o,u,t){
 const h=min(1,t/o.T),f=min(1,h*3)*min(1,(o.dur-t)/o.fo);
 if(f<.02||outside(o.x,o.y,o.len*.62))return;
 const b=plates[o.v][min(3,floor(f*4))],end=1-Math.pow(1-h,2.2);
 c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.globalAlpha=f/b.opacity;
 c.globalCompositeOperation='source-over';reveal(c,b.ink,o.len,o.th*3.75,end);
 c.globalCompositeOperation='lighter';reveal(c,b.light,o.len,o.th*3.75,end);c.restore()
}
let prepared=false;
function warm(){
  if(!prepared){
    if(!KIMG.smoke_03||!KIMG.smoke_07||!KIMG.flare_01||!KIMG.trace_05||!KIMG.refbolt0||!KIMG.refbolt1||!KIMG.refbolt2)return false;
    for(let i=0;i<3;i++)for(const item of L)if(!prime('blade'+i+item[0],item[1]))return false;
    for(const [tex,cols] of [['smoke_07',[B,D,S,A]],['smoke_03',[D,A]],['smoke_08',[A,B]],['scorch_02',[B]],['scorch_03',[A,G]],['scorch_01',[H]],['trace_05',[A,G]],['trace_01',[G,H]],['flare_01',[G,H,A]],['bolt1',[G]],['dirt_03',[A]]]){
      for(const col of cols)if(!prime(tex,col))return false
    }
    for(let i=0;i<3;i++)stormFilm(i);
    zBake2(P);prepareSparks();
    prepared=true
  }
  while(bank.length<16)if(!pose(bank.length))return false;
  return true
}
// In this lab the eight inner dummies always have the same offsets. Compile
// local-space cues before combat, then bind the living victims at each cast.
// Never invoke kLater, kPush or damage while priming the paint surfaces.
const plans=[];
stats.initLayer=async function init(){
 try{
   if(!warm()){setTimeout(init,80);return}
   await freezePaint();
   const v=surface(128,128),g=v.getContext('2d');
   g.setTransform(.24,0,0,.24,64,64);
   for(let id=1;id<=9;id++){
     const plan=compile(id);
     plans[id]=plan;
     for(const t of [.16,.58,1.18,1.81,2.02])drawScore(g,plan,t);
     if(typeof requestAnimationFrame==='function')await new Promise(resolve=>requestAnimationFrame(()=>resolve()))
   }
   g.getImageData(0,0,1,1);
   stats.ready=true
 }catch(e){console.error('[wp-lab materials]',e);stats.error=e.message}
};
// Translate the rig along a lunge. Previous *poses* lag in space and time.
// Only the wake stretches. The leading face and sword keep their aspect ratio.
function ghost(c,o,t){
  const u=clip(t/o.life),v=smooth(u/.19)*smooth((1-u)/.38),f=o.face;
  if(v<.015||!bank.length)return;
  const wind=o.wind,span=1-wind-.17;
  for(let i=3;i>=0;i--){
    const x=u-i*.064;if(x<0)continue;
    const z=clip((x-wind)/span),d=.12*smooth(x/wind)+.79*smooth(z)+.09*smooth((x-.83)/.17);
    const rush=sin(z*PI),rise=sin(d*PI)*o.lift;
    const X=mix1(o.a.x,o.b.x,d),Y=mix1(o.a.y,o.b.y,d)-rise;
    const k=o.scale*(.77+.23*smooth(x/.26)),q=bank[(o.frame+floor(d*16+x*8))%bank.length];
    const a=v*(i?(.57-i*.124)*(.29+.71*rush):.99);
    if(a<(i?.09:.022)||outside(X,Y,64*k))continue;
    c.save();c.translate(X,Y);c.scale(k*f,k);c.rotate(o.tilt*(.29+.71*rush));
    c.transform(1+(i?.15*i*rush:0),0,-.14-.41*rush,.98-.07*rush,0,0);
    c.globalCompositeOperation='source-over';c.globalAlpha=a;
    imprint(c,i?q.wake:q.v,-42,-41,84,74);
    if(i){c.restore();continue}
    const fade=a*.28*powTail(x);
    if(fade>.018){c.globalCompositeOperation='lighter';c.globalAlpha=fade;imprint(c,q.glow,-42,-41,84,74)}
    c.restore();
    // Arc from the moving sword to the next point, stretching as the wrist accelerates.
    const bolt=o.arc,dx=(16+7*rush)*f*k;
    bolt.x0=X+dx;bolt.y0=Y-6*k;
    bolt.x1=X+(o.b.x-X)*.67-dx*.64;bolt.y1=Y+(o.b.y-Y)*.67+15*k;
    drawArc(c,bolt,u,t)
  }
}
const powTail=x=>smooth((x-.7)*3.33);
// Reuse the approved particle artwork. Bake its gradients only at startup.
let spark;
const stones=[];
function prepareSparks(){
 spark=surface(32,14);
 R.kStreak(spark.getContext('2d'),{ps:[{d:0,T:1,x:28,y:7,vx:400,vy:0,dr:5,L:23,k:.1,g:0,w:5,col:G}]},0,0);
 const out={scratch:[],layers:Array.from({length:7},()=>[])};
 paintBatch(out,()=>kRocks(16,16,7,1,0,{c1:'#996441',c2:D}));
 for(const rock of out.layers[6][0].q.ps){
   const v=surface(32,32);
   R.kRock(v.getContext('2d'),{ps:[{...rock,x:16,y:16,y0:16,d:0,z:0,rot:0,r:13}]},0,0);
   stones.push(v)
 }
}
function debris(c,o,q,t){
 const rock=o.k==='kRock';
 c.save();c.globalCompositeOperation=rock?'source-over':'lighter';
 for(let j=0;j<o.ps.length;j++){
   const s=o.ps[j],a=t-s.d;
   if(a<0||a>(rock?s.T:s.T*.74))continue;
   const vf=rock?1:Math.exp(-s.dr*a),mv=rock?a:(1-vf)/s.dr;
   let x=s.x+s.vx*mv,y=s.y+s.vy*mv+s.g*a*a*.5;
   if(!rock&&outside(x,y,14))continue;
   c.save();
   if(rock){
     const end=s.y0+s.z;
     c.translate(x,min(end,y));c.rotate(s.rot+s.spin*a*(y>=end?.1:1));
     c.globalAlpha=clip((s.T-a)/.25);const d=s.r*1.24;
     c.drawImage(stones[j%stones.length],-d,-d,d*2,d*2)
   }else{
     const u=1-a/s.T,dx=s.vx*vf,dy=s.vy*vf+s.g*a;
     const w=s.w*(1+u)*.7,len=max(4,min(s.L,hypot(dx,dy)*s.k));
     c.translate(x,y);c.rotate(atan2(dy,dx));c.globalAlpha=u*u;
     c.drawImage(spark,-1.22*len,-w,1.4*len,2*w)
   }
   c.restore()
 }
 c.restore()
}
// Capture descriptors from the lab helpers in small synchronous batches.
// Restore the live queue before any callback. Never run a damage callback here.
function paintBatch(score,fn){
 const queue=SK.list,buf=score.scratch;
 try{SK.list=buf;fn()}finally{SK.list=queue}
 if(buf.length>=200)throw Error('nf32 paint batch overflow');
 for(const q of buf){
   if(q.k==='kStreak'||q.k==='kRock'){
     q.delay=min(...q.ps.map(s=>s.d));q.dur-=q.delay;
     for(const s of q.ps)s.d-=q.delay
   }
   const t=q.delay||0;
   const layer=q.k==='kSg'?0:q.k==='lzap2'?2:q.k==='slLine'?4:q.k==='wpRunner'?3:q.k==='kRock'||q.k==='kStreak'?6:q.front?5:1;
   let render;
   if(layer===6)render=debris;
   else if(q.k==='kSg'||q.k==='kS'){
     render=brush;q.tile=inks.get(q.tex+q.col);
     if(!q.tile)throw Error('Missing brush '+q.tex+q.col)
   }else if(q.k==='lzap2')render=drawArc;
   else if(q.k==='slLine')render=slash;
   else if(q.k==='kImg')render=discharge;
   if(!render&&q.k!=='wpRunner')throw Error('Unknown material '+q.k);
   score.layers[layer].push({q,t,end:t+q.dur,render})
 }
 buf.length=0
}
function compile(id){
 const x=0,y=0;
 const o={k:'wpGPT',x,y,r:150,t:3,dur:2.83,id,layers:Array.from({length:7},()=>[]),scratch:[]};
 const pt=(u,v)=>pos(x+u,y-14+v),C=pt(0,0);
 const marks=stats.spots.slice(0,8).map(([a,r],i)=>({
   x:r*cos(a),y:r*.8*sin(a)-14,slot:i
 }));
 const Q=i=>marks[(i+8)%8],batch=fn=>paintBatch(o,fn);
 const contacts=[];
 function fog(a,t,s,life,alpha,ink=B,dx=0,dy=-26,flat=1){
   kS('smoke_07',ink,a.x,a.y,s,t,life,{s0:s*.35,ang:rnd(-.42,.42),sy:flat,a:alpha,fin:min(.14,life*.25),fout:life*.68,spin:rnd(-.42,.42),vx:dx,vy:dy,blend:'source-over',ground:flat<.65})
 }
 function bloom(a,t,w,life=.21,al=.61,col=G,flat=1){
   kS('flare_01',col,a.x,a.y,w,t,life,{s0:w*.36,a:al,sy:flat,fin:min(.043,life*.2),fout:life*.7,front:true})
 }
 function stream(a,b,t,life,w,v,col=A){
   const r=dir(a,b),d=hypot(a.x-b.x,a.y-b.y);if(d<5)return;
   kS('trace_05',col,(a.x+b.x)/2,(a.y+b.y)/2,d*1.36,t,life,{sx:w/d,ang:r+PI/2,a:v,fin:life*.18,fout:life*.72})
 }
 // HQ forks carry the current. The broad light behind the core follows the
 // thunderstorm recipe. High-energy strikes also use the animated Tesla film.
 function zap(a,b,t,life=.245,w=1){
   if(hypot(b.x-a.x,b.y-a.y)<5)return;
   xZap(a,b,6*w,P,t,life,{hq:1,wk:min(1.6,.89+.37*w),fl:w>1?.035:.049,fo:life*.58,light:0});
   if(w>.74)stream(a,b,t,life,59*w,.37*w);
   if(w>1.24){
     const r=dir(a,b);
     xZap(move(a,r+1.57,11),b,4,P,t+.037,life*.75,{hq:1,wk:.92,fl:.056,fo:life*.56,light:0})
   }
 }
 function surge(a,b,t,life,power=1){
   const r=dir(a,b),h=hypot(a.x-b.x,a.y-b.y)/.89;
   zap(a,b,t,life,1.35);
   kImg('wpDischarge',b.x,b.y,h*420/532,h,t,life,{ang:r-PI/2,anc:.9,blend:'lighter',fr:3,fps:22,f0:floor(rnd(0,3)),a:power*.68,fin:.035,fout:life*.44});
   bloom(b,t+.033,148*power,.25,.39)
 }
 function blade(a,b,t,th,T=.078,hold=.055,fo=.185){
   const len=hypot(a.x-b.x,a.y-b.y);if(len<7)return;
   if(th>=18){
     const r=dir(a,b),d=th>35?1.64:1;
     kS('smoke_08',A,(a.x+b.x)/2,(a.y+b.y)/2,len*1.09,t,T+hold+fo+.1,
       {sy:th*3.9/len,ang:r,a:.31*d,fin:T*.68,fout:fo+.11,vy:-13});
     zap(move(a,r+1.57,th*.38),move(b,r+1.57,th*.19),t+T*.68,fo+.124,.69)
   }
   add({k:'slLine',x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,ang:dir(a,b),len,L,th,T,hold,fo,v:(Math.random()*3)|0,dur:T+hold+fo,delay:t,t:3})
 }
 function cleave(b,r,t,len,th,T=.082,hold=.052,fo=.186){
   blade(move(b,r,-len*.51),move(b,r,len*.49),t-T*.4,th,T,hold,fo)
 }
 function run(a,b,t,life,size=1.55,lift=0,wind=.27){
   const face=b.x<a.x?-1:1;
   add({k:'wpRunner',a,b,face,scale:size,lift,wind,tilt:sin(dir(a,b))*.54,arc:{pal:P,wk:1.32,dur:life,fl:.051,fo:life*.32,seed:floor(rnd(1,9999))},dur:life,life,delay:t,frame:floor(rnd(0,16)),t:3});
   fog(a,t,92*size,.45,.62,D,-27*face,-25);
   stream(a,b,t+life*wind,.37,64*size,.34,G);
   const ang=dir(a,b);
   kS('smoke_03',D,(a.x+b.x)/2,(a.y+b.y)/2,117,t+.19*life,life*.98,{ang:ang+PI/2,sy:1.85,a:.75,fin:.11,fout:.33,blend:'source-over'});
   fog(b,t+life*.65,94*size,.47,.57,S,47*face,-44);
   kS('trace_01',G,b.x,b.y,104*size,t+life*.56,.26,{ang:ang+PI/2,sy:.93,sx:.3,a:.49,fin:.04,fout:.2,vx:28*face})
 }
 function charge(a,t,life,K=1){
   fog(a,t,179*K,life+.18,.9);
   kS('smoke_08',A,a.x,a.y,173*K,t,life+.14,{s0:47,spin:1.5,a:.54,fin:.14,fout:.24,vy:-32});
   bloom(a,t,145*K,life,.61,A);
   for(let i=0;i<3;i++){
     const r=i*2.13+.31,spot=move(a,r,(48+i*15)*K);
     zap(spot,a,t+life*.18*i,life*.52,.62+i*.16);
     stream(spot,a,t+.11*i,.24,33,.53,G)
   }
 }
 function wound(b,t,r,k=1){
   const g=pos(b.x,b.y+15);
   kS('scorch_02',B,g.x,g.y,134*k,t,.83,{sy:.46,a:.76,ang:r*.15,blend:'source-over',ground:1,fin:.03,fout:.48});
   kS('scorch_03',A,b.x,b.y,98*k,t,.26,{a:.53,s0:31,ang:r,fin:.036,fout:.17,front:true});
   bloom(b,t,88*k,.165,.76,H);
   kS('dirt_03',A,g.x,g.y,106*k,t,.368,{s0:35,sy:.58,ang:.07,a:.54,fin:.023,fout:.25});
   kSpray(b.x,b.y,6,r,.72,371*k,G,t,{life:.31,L:10,g:399,w:1.56,stag:.036});
   kS('bolt1',G,b.x,b.y,67*k,t+.052,.148,{ang:r,a:.87,fin:.023,fout:.098});
 }
 // The first cut and the following hop share this exact contact time.
 function tag(i,j,t,r,k=1){
   const a=Q(i),b=Q(j);contacts.push({a,b,t,r});
   wound(a,t,r,k);zap(a,b,t,.32,k+.11);bloom(b,t+.07,82*k,.18,.63,G);
   if(k>1)zap(move(a,r,19),b,t+.07,.22,.68)
 }
 function mark(i,j,t,r,k=1){
   cleave(Q(i),r,t,172*k,24*k);tag(i,j,t,r,k)
 }
 // Contact, ground splash, embers and a scorched floor continue past the stop.
 function burst(h,t,r,k=1){
   const g=pos(h.x,h.y+13);
   fog(g,t-.14,246*k,.66,.81,B,0,0,.48);
   kS('scorch_02',B,g.x,g.y,342*k,t,.98,{s0:141,ground:1,blend:'source-over',a:.93,sy:.56,fin:.05,fout:.54});
   kS('scorch_03',A,h.x,h.y,289*k,t,.49,{s0:56,ang:r,fin:.041,fout:.325,a:.8,front:true});
   kS('scorch_01',H,h.x,h.y,192*k,t+.024,.274,{s0:44,ang:r,fin:.025,fout:.208,a:.71,front:true});
   bloom(h,t,254*k,.35,.62,A);bloom(h,t+.02,147*k,.177,.64,H);
   // Ground light blooms sideways, then recedes through the cooling scar.
   bloom(g,t+.053,374*k,.49,.52,A,.33);
   kS('smoke_08',A,g.x,g.y,300*k,t+.071,.71,{s0:87,spin:.8,sy:.69,a:.58,fin:.117,fout:.54,vy:-55});
   kS('dirt_03',A,g.x,g.y,312*k,t+.037,.52,{s0:51,a:.77,sy:.59,fin:.05,fout:.38});
   for(const s of [-1,1]){
     const q=pos(g.x+s*41,g.y);fog(q,t+.04,199*k,.67,.6,S,s*123,-18,.47);
     kSpray(h.x,h.y,12,r+(s<0?PI:0),.77,579*k,G,t,{life:.53,L:10,g:579,stag:.067,w:2});
     kS('smoke_07',A,h.x,h.y,147*k,t+.104,.64,{vx:s*72,vy:-64,spin:s*.84,a:.31,fin:.05,fout:.53})
   }
   kRocks(g.x,g.y,7,217*k,t,{sz:.62,c1:'#996441',c2:D});
   for(let i=0;i<4;i++){const b=move(h,r+i*1.72,85+i*13);zap(h,b,t+.05*i,.26,.84)}
   for(let i=0;i<3;i++)kS('bolt1',G,g.x+(i-1)*47,g.y+3,112,t+.19+i*.11,.23,{sy:.5,a:.67,fin:.021,fout:.18,ang:i*.77});
   o.peak=t;o.target=h
 }
 // Movement, conductor topology, attack rhythm and finishing gesture are per scene.
 switch(id){
 case 1:{ // Leapfrog. The trailing echo inherits the previous victim's current.
   const order=[4,5,6,0,1,2,3,7];
   batch(()=>{charge(C,0,.43);run(C,pt(-83,14),.015,.438,1.47,17)});
   for(let n=0;n<7;n++)batch(()=>{
     const i=order[n],j=order[n+1],a=n?Q(order[n-1]):C,b=Q(i),r=dir(a,b);
     const t=.468+.215*n-.009*n*n;
     run(a,move(b,r,38),t-.302,.509,1.48+n*.081,sg(n)*16,.2);
     zap(a,b,t-.18,.26,.92);mark(i,j,t,r,.85+n*.083)
   });
   batch(()=>{
     const h=Q(7),r=dir(Q(3),h);charge(h,1.43,.402,1.11);
     run(Q(3),move(h,r,46),1.41,.642,2.22,23,.26);
     surge(Q(3),h,1.645,.33);blade(pt(-166,142),pt(166,-146),1.69,54,.11,.146,.31);
     tag(7,6,1.812,r,1.32);burst(h,1.812,r);
     for(let i=0;i<3;i++)zap(h,Q(i+1),1.91+i*.065,.29,1.12)
   });break
 }
 case 2:{ // A high and low flank. Each advance shortens the gap between their blades.
   for(let j=0;j<2;j++)batch(()=>{
     const s=sg(j),home=pt(-156*s,-99*s);charge(home,j*.087,.48);
     const rail=j?[1,0,7,6]:[5,4,3,2];
     for(let n=0;n<3;n++){
       const i=rail[n],b=Q(i),t=.477+n*.346+j*.142,r=(j?PI:0)+s*(.19-.137*n);
       run(pt(-167*s,b.y-C.y-s*43),pt(43*s,b.y-C.y+14*s),t-.308,.551,1.63+n*.095,8*s);
       blade(move(b,r,-81),move(b,r,203),t-.065,25+4*n,.118,.048,.23);
       tag(i,rail[n+1],t,r,1.04+n*.09)
     }
   });
   batch(()=>{
     const q=Q(6);
     run(Q(2),pt(9,-156),1.28,.71,1.83,24);zap(Q(2),q,1.35,.432,1.52);
     mark(2,6,1.47,-PI/2,1.13);
     for(let j=0;j<2;j++){
       const s=sg(j),a=pt(164*s,-156),b=pt(-171*s,-52);
       run(a,b,1.39+.055*j,.584,2.08,9);
       surge(a,q,1.57+.095*j,.33,.79);
       blade(a,b,1.614+.092*j,46,.108,.114,.29)
     }
     tag(6,4,1.775,PI,1.12);burst(q,1.775,0,1.08)
   });break
 }
 case 3:{ // Lift the current into a moving cloud. Runners drop between the strokes.
   batch(()=>{
     for(let j=0;j<3;j++){
       const a=pt((j-1)*95,-169+sg(j)*18);
       fog(a,j*.06,203,.965,.9,D,26,-17);charge(a,.05+j*.066,.41,.88);
       zap(C,a,.075+j*.108,.34,1.02)
     }
   });
   const order=[5,4,7,0,6,3,1,2];
   for(let j=0;j<7;j++)batch(()=>{
     const i=order[j],b=Q(i),a=pt((b.x-C.x)*.67+sg(j)*44,-205),r=dir(a,b),t=.53+j*.145;
     run(a,move(b,r,18),t-.313,.478,1.59,9,.26);
     surge(a,b,t-.054,.282,.65+j*.031);mark(i,order[j+1],t,r,.97+j*.039)
   });
   batch(()=>{
     const q=Q(2);
     for(let n=0;n<3;n++){
       const a=pt((n-1)*122,-203),r=dir(a,q);
       run(a,move(q,r,14),1.233+.077*n,.64,1.75,6,.37);
       surge(a,q,1.553+n*.067,.423,.89)
     }
     cleave(pt(0,-3),PI/2,1.757,401,51,.123,.095,.231);
     tag(2,1,1.791,PI/2,1.25);burst(q,1.791,.045)
   });break
 }
 case 4:{ // Silent passes leave live cuts. Their delayed releases run backwards.
   const order=[5,7,0,4,3,1,2,6];
   batch(()=>charge(C,0,.39));
   for(let n=0;n<4;n++)batch(()=>{
     const a=Q(order[2*n]),b=Q(order[2*n+1]),r=dir(a,b),t=.25+n*.212;
     run(move(a,r,-31),move(b,r,35),t-.165,.593,1.78,sg(n)*29,.18);
     blade(move(a,r,-37),move(b,r,41),t,8,.22,.953-t,.19);
     zap(a,b,t+.123,.53,1.13);zap(b,Q(order[(2*n+2)%8]),t+.222,.336,1.01);bloom(b,t+.225,91,.49,.48)
   });
   for(let n=7;n>=0;n--)batch(()=>{
     const i=order[n],r=sg(n)*.99,t=1.15+(7-n)*.072;
     mark(i,order[(n+7)%8],t,r,.96+(7-n)*.062)
   });
   batch(()=>{
     const h=Q(5);
     surge(Q(1),h,1.63,.392,.94);
     for(let j=0;j<3;j++){
       const a=Q(3-j),r=dir(a,h);
       run(a,move(h,r,13),1.423+j*.037,.461,1.67,0);zap(a,h,1.536+j*.044,.34,1.32)
     }
     for(let j=0;j<3;j++)cleave(pt(-76+j*69,-70+j*37),-.76,1.748+j*.064,260+j*37,36+j*6,.081,.1,.21);
     burst(h,1.777,-.76)
   });break
 }
 case 5:{ // A parry sends a broad returning current out of a different sword.
   const posts=[pt(-146,-46),pt(77,-143),pt(-49,136)],order=[4,7,2,5,0,3,6,1];
   for(let j=0;j<3;j++)batch(()=>{
     const b=posts[j];zap(C,b,.061*j,.331,.87);charge(b,.07*j,.444,.92);
     run(C,b,j*.073,.52,1.65,29)
   });
   for(let j=0;j<7;j++)batch(()=>{
     const a=posts[j%3],b=Q(order[j]),d=posts[(j+1)%3],r=dir(a,b),t=.509+j*.146;
     run(move(a,r,-28),move(a,r,38),t-.243,.447,1.8,19,.22);
     cleave(a,r+sg(j)*1.02,t-.119,137,23);
     surge(a,b,t-.112,.288,.73);tag(order[j],order[j+1],t,r,1.06);
     zap(b,d,t,.233,.91)
   });
   batch(()=>{
     const h=Q(1);
     for(let j=0;j<3;j++){
       const a=posts[j];surge(a,h,1.518+j*.096,.427,.86);
       run(a,move(h,dir(a,h),18),1.343+j*.082,.525,1.8,16)
     }
     tag(1,0,1.845,-.34,1.26);
     for(let j=0;j<3;j++)zap(h,posts[2-j],1.879+j*.056,.345,1.15);
     cleave(pt(30,69),PI+.187,1.854,389,58,.097,.139,.23);
     burst(h,1.854,PI+.187)
   });break
 }
 case 6:{ // The charged fault moves underfoot. Ambushers cut upward from the cracks.
   const order=[2,1,3,0,4,7,5,6];
   batch(()=>{charge(pt(0,42),0,.418);zap(C,Q(2),.118,.381,1.2)});
   for(let j=0;j<7;j++)batch(()=>{
     const i=order[j],b=Q(i),g=pos(b.x,b.y+25),t=.449+j*.164,r=-PI/2+sg(j)*.48;
     fog(g,t-.342,146,.77,.94,B,0,0,.33);cleave(g,-.13,t-.208,125,13,.099,.102,.23);
     run(move(g,r,-20),move(b,r,85),t-.177,.539,1.75,7,.12);
     mark(i,order[j+1],t,r,1.09);zap(g,move(b,r,102),t,.353,.93)
   });
   batch(()=>{
     const h=Q(6);
     for(let j=0;j<3;j++){
       const a=pt(96*sg(j)*(j===2?.19:1),129);
       run(a,h,1.363+j*.051,.659,1.88,25,.27);surge(a,move(h,.08,15*(j-1)),1.54+.079*j,.336,.71)
     }
     tag(6,7,1.779,-1.29,1.24);
     cleave(C,-1.28,1.722,397,55,.156,.13,.29);burst(h,1.779,-1.28)
   });break
 }
 case 7:{ // An echelon descends across three lanes, then cuts back against the flow.
   const rows=[[4,6,7],[5,2,0],[3,1]],order=rows.flat();
   batch(()=>charge(pt(-123,-90),0,.464,1.29));
   for(let j=0;j<3;j++)batch(()=>{
     const a=pt(-178,-145+84*j),b=pt(161,-43+84*j),t=.24+.31*j,r=dir(a,b);
     for(let k=0;k<2;k++){
       const s=pos(a.x+24*k,a.y-31*k),d=pos(b.x-17*k,b.y-28*k);
       run(s,d,t-.18+k*.123,.739,1.62+.21*j,13,.27);
       zap(s,d,t+.068+k*.116,.422,1.07)
     }
     blade(a,b,t+.119,28+j*7,.213,.093,.19);
     rows[j].forEach((i,k)=>{const n=order.indexOf(i);tag(i,order[(n+1)%8],t+.157+k*.104,r,1+j*.09)})
   });
   batch(()=>{
     const h=Q(1);charge(h,1.24,.426,1.21);
     const a=pt(166,142),b=pt(-164,-57);run(a,b,1.38,.784,2.37,47,.22);
     surge(a,h,1.635,.392,.87);zap(h,b,1.735,.34,1.19);blade(a,b,1.619,57,.17,.139,.32);
     for(let j=0;j<3;j++)zap(Q(4+j),h,1.44+j*.075,.38,1.28);
     burst(h,1.771,dir(a,b),1.09)
   });break
 }
 case 8:{ // Twin vertical cuts are entry points. Trade places and pinch them shut.
   batch(()=>{
     for(const s of [-1,1]){
       const a=pt(129*s,-146),b=pt(112*s,136);charge(pt(s*91,-3),0,.383);
       blade(a,b,.124+.08*s,23,.231,.978,.33);zap(a,b,.312,.83,.94)
     }
   });
   const order=[4,0,5,1,3,7,6,2];
   for(let j=0;j<8;j++)batch(()=>{
     const h=Q(order[j]),a=pt(126*sg(j),(h.y-C.y)*-.63),r=dir(a,h),t=.49+j*.141;
     run(a,move(h,r,20),t-.274,.481,1.69,32*sg(j),.22);
     zap(a,h,t-.136,.327,1.14);mark(order[j],order[(j+1)%8],t,r,.94+j*.031)
   });
   batch(()=>{
     const h=Q(2);
     for(let j=0;j<2;j++){
       const s=sg(j),a=pt(124*s,-112);
       run(a,h,1.362+.064*j,.596,1.95,36,.28);surge(a,h,1.553+j*.095,.33,.89)
     }
     for(let j=0;j<4;j++){
       const u=.107*j,d=108-j*32;
       for(const s of [-1,1])blade(pt(s*d,-149),pt(s*d-12,149),1.355+u,18+6*j,.093,.04,.147)
     }
     burst(h,1.808,0,1.06)
   });break
 }
 case 9:{ // Smaller echoes feed a single enlarged executioner. One decisive diagonal.
   const a=pt(-119,-140),h=Q(0),r=dir(a,h),order=[5,1,4,7,3,6,2,0];
   batch(()=>{charge(C,0,.39);fog(a,.091,218,1.54,.91,D,24);});
   for(let j=0;j<7;j++)batch(()=>{
     const i=order[j],b=Q(i),t=.398+j*.158,ang=dir(C,b);
     run(C,move(b,ang,17),t-.296,.47,1.47,15,.19);
     mark(i,order[j+1],t,ang+sg(j)*.68,.94+.045*j);
     run(b,a,t+.018,.47,1.3,23,.11);zap(b,a,t+.099,.39,.88)
   });
   batch(()=>{
     charge(a,1.024,.591,1.43);run(a,move(h,r,21),1.065,1.062,2.88,57,.489);
     surge(a,h,1.626,.458,1.12);tag(0,1,1.828,r,1.29);
     blade(move(a,r,-49),move(h,r,73),1.707,63,.143,.157,.331);
     burst(h,1.827,r,1.08);
     for(let k=0;k<4;k++)zap(h,Q(2+k),1.88+.061*k,.317,1.32)
   });break
 }
 }
 // One ordered event cursor per real cast. The visual warm-up never runs it.
 o.beats=[];
 for(const {a,b,t,r} of contacts){
   o.beats.push({slot:a.slot,t,x:a.x-cos(r)*20,y:a.y-sin(r)*20,power:16*FP});
   o.beats.push({slot:b.slot,t:t+.07,x:a.x,y:a.y,power:7*FP})
 }
 o.beats.sort((a,b)=>a.t-b.t);
 return o
}
function cast(id){
 const start=performance.now(),M=stats.variants[id-1],x=p.x,y=p.y;
 const plan=plans[id];
 if(!plan)return;
 const enemiesBySlot=[];
 for(const e of live())if(e.dummy>0&&e.dummy<=8)enemiesBySlot[e.dummy-1]=e;
 add({...plan,x,y,enemiesBySlot,cursor:0,finished:false});
 stats.active=id;M.casts++;M.maxBuildMs=max(M.maxBuildMs,performance.now()-start)
}
function playHits(o,t){
 while(o.cursor<o.beats.length&&o.beats[o.cursor].t<=t){
   const b=o.beats[o.cursor++],e=o.enemiesBySlot[b.slot];
   if(e&&e.hp>0&&enemies.includes(e)&&(e.x-o.x)**2+(e.y-o.y)**2<=(150+(e.r||0))**2){
     kHitD(e,o.x+b.x,o.y+b.y,0,0,b.power,G)
   }
 }
 if(!o.finished&&t>=o.peak){
   o.finished=true;fdHit(o.x,o.y,150,0,9*FP,G);
   fuShake(1.5);hitStopFx(27)
 }
}
function drawScore(c,o,t){
 const m=c.getTransform();
 left=-m.e/m.a;right=(c.canvas.width-m.e)/m.a;
 topEdge=-m.f/m.d;bottom=(c.canvas.height-m.f)/m.d;
 let n=0;
 for(let h=0;h<o.layers.length;h++){
   const row=o.layers[h];
   for(let j=0;j<row.length;j++){
     const it=row[j];if(t<it.t||t>=it.end)continue;
     const age=t-it.t;n++;
     if(it.render)it.render(c,it.q,age/it.q.dur,age);else ghost(c,it.q,age)
   }
 }
 return n
}
R.wpGPT=(c,o,q,t)=>{
 const start=performance.now(),m=stats.variants[o.id-1];
 playHits(o,t);
 c.save();c.translate(o.x,o.y);
 const n=drawScore(c,o,t);
 c.restore();
 const ms=performance.now()-start;
 m.frames++;m.totalDrawMs+=ms;m.avgDrawMs=m.totalDrawMs/m.frames;m.maxDrawMs=max(m.maxDrawMs,ms);
 m.maxJobs=max(m.maxJobs,n);if(ms>8)m.over8++
};
for(let i=1;i<=9;i++)FD['wp'+i]=()=>cast(i)
})();
