/* AIU 스킬 연출 모듈 (2단계: 무기와 대표 스킬 이펙트)
   구조
   - effect(kind,...) 를 감싸서, 무기 컨텍스트(vfxWeaponContext)가 있는 스킬 효과를 이 모듈 목록으로 가져온다.
     데미지/판정은 본체가 이미 끝낸 뒤라 화면 연출만 바뀐다.
   - draw 를 감싸서 본체 그림 위에 월드 좌표로 그린다(빛 번짐은 'lighter' 합성).
   - update 를 감싸서 이 모듈 시계를 게임 시간(히트스톱/슬로모 반영)으로 흘린다.
   - 화염방사(p.flameStream)는 본체가 draw 안에서 직접 그리므로, 본체 draw 동안만 잠시 숨기고 입자 불꽃으로 다시 그린다.
   - SK.v[무기id] = 'B'(신규) / 'off'(기존). 퓨전은 SK.v._fusion.
   무기별 연출
   rifle 예광 관통탄 / shield 육각 방호 충격 / halo 성광 / scan 레이더 탐지 / break 파쇄 강타
   echo 이중 음파 / flame 입자 화염 / anchor 심해 충격 / fire 화염탄 폭발 / bolt 갈래 번개
   ice 서리 폭발 / blade 초승달 참격 / gravity 중력 소용돌이 */
(()=>{
if(typeof effect!=='function'||typeof draw!=='function'||typeof update!=='function')return;
const SK={v:{_fusion:'B'},list:[],parts:[],clock:0,flameAcc:0,stats:{}};
for(const id of Object.keys(typeof WEAPONS==='object'?WEAPONS:{}))SK.v[id]='B';
window.AIU_SKILL_FX=SK;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>1-Math.pow(1-clamp(t,0,1),3);
const easeIn=t=>{t=clamp(t,0,1);return t*t};
const rnd=(a,b)=>a+Math.random()*(b-a);
const high=()=>{try{return visual.quality!=='low'}catch(_){return true}};
function srand(seed){let s=seed>>>0||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}

/* ---------- 색과 빛 번짐 스프라이트 ---------- */
function hex(c){if(typeof c!=='string')return[255,255,255];let h=c.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h.slice(0,6),16);if(!Number.isFinite(n))return[255,255,255];return[(n>>16)&255,(n>>8)&255,n&255]}
const rgba=(c,a)=>{const[r,g,b]=hex(c);return`rgba(${r},${g},${b},${clamp(a,0,1)})`};
const mix=(c1,c2,t)=>{const a=hex(c1),b=hex(c2);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const sprites=new Map();
function sprite(c){let s=sprites.get(c);if(s)return s;s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,rgba(mix(c,'#ffffff',.55),1));gr.addColorStop(.25,rgba(c,.75));gr.addColorStop(.6,rgba(c,.18));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);if(sprites.size>80)sprites.clear();sprites.set(c,s);return s}
function glow(c,col,x,y,rad,a){if(a<=0||rad<=0)return;c.globalAlpha=clamp(a,0,1);c.drawImage(sprite(col),x-rad,y-rad,rad*2,rad*2)}

/* ---------- 입자 ---------- */
function part(o){const cap=high()?700:220;if(SK.parts.length>=cap)return;SK.parts.push({t0:SK.clock,drag:3,grow:0,size:2,add:true,...o})}
function sparks(x,y,col,n,sp,o={}){if(!high())n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=(o.dir??0)+(o.spread??TAU)*(Math.random()-.5),v=sp*rnd(.45,1);part({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.18,.38)*(o.life||1),color:col,size:o.size||1.6,drag:o.drag??4})}}

/* ---------- 무기와 연출 종류 고르기 ---------- */
function weaponOf(id){if(!id)return null;if(WEAPONS[id])return id;const f=(typeof FUSIONS!=='undefined'&&FUSIONS[id])||(typeof EXTENDED_FUSIONS!=='undefined'&&EXTENDED_FUSIONS[id])||(typeof TRIPLE_FUSIONS!=='undefined'&&TRIPLE_FUSIONS[id]);return f&&WEAPONS[f.a]?f.a:null}
function enabled(id){if(!id)return false;if(WEAPONS[id])return SK.v[id]!=='off';return weaponOf(id)?SK.v._fusion!=='off':false}

/* ---------- effect 가로채기 ---------- */
const origEffect=effect;
effect=function(kind,x,y,r,color,extra={}){
  const id=typeof vfxWeaponContext!=='undefined'?vfxWeaponContext:null;
  if(!enabled(id)||!['beam','line','ring','pulse','impact','fire','ice','slash','vortex'].includes(kind))return origEffect.apply(this,arguments);
  try{
    const w=weaponOf(id),evo=!!(p?.evolved?.[id]||p?.awakened?.[id]||(!WEAPONS[id]&&p?.fusions?.[id]));
    spawn(kind,w,{x,y,r:r||0,color:color||WEAPONS[w]?.color||'#ffffff',x2:extra.x2,y2:extra.y2,evo,id,fusion:!WEAPONS[id]});
    if(kind!=='line'&&kind!=='beam')shake=Math.max(shake,Math.min(kind==='impact'||w==='break'||w==='anchor'?9:5,(r||0)/26));
  }catch(err){console.warn('skillfx',err);return origEffect.apply(this,arguments)}
};
function add(o){SK.stats[o.k]=(SK.stats[o.k]||0)+1;if(SK.list.length<220)SK.list.push({t0:SK.clock,seed:(Math.random()*1e9)|0,...o})}

function spawn(kind,w,o){
  const {x,y,r,color:c,evo}=o;
  if(kind==='beam'){add({k:'beam',...o,dur:.38,sx:p.x,sy:p.y});
    const dx=o.x2-x,dy=o.y2-y,a=Math.atan2(dy,dx);
    sparks(o.x2,o.y2,c,8,260,{dir:a+Math.PI,spread:1.9});sparks(x+Math.cos(a)*14,y+Math.sin(a)*14,'#ffffff',4,180,{dir:a,spread:.8,life:.6});
    return}
  if(kind==='line'){
    if(w==='ice'){add({k:'shard',...o,dur:.45});return}
    add({k:'bolt',...o,dur:.42});part({kind:'blob',x:o.x2,y:o.y2,vx:0,vy:0,life:.22,color:c,size:16,grow:30});sparks(o.x2,o.y2,'#ffffff',5,220);return}
  if(kind==='fire'||(kind==='ring'&&w==='fire')){add({k:'boom',...o,dur:.9,sx:p.x,sy:p.y,small:kind==='ring',delay:kind==='ring'?.05:.11});return}
  if(kind==='ice'){add({k:'frost',...o,dur:.75});for(let i=0;i<(high()?18:8);i++){const a=rnd(0,TAU),v=rnd(.3,1)*r*1.6;part({kind:'snow',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.9),color:'#e8fbff',size:rnd(1.2,2.4),drag:3.2,add:true})}return}
  if(kind==='slash'){add({k:'slash',...o,dur:.42,dir:rnd(0,TAU),turn:Math.random()<.5?1:-1});return}
  if(kind==='vortex'){add({k:'vortex',...o,dur:.85});return}
  if(kind==='impact'){add({k:w==='anchor'?'anchor':'slam',...o,dur:.7});slamDebris(o,w==='anchor');return}
  // ring / pulse: 무기별 성격
  const flav=kind==='pulse'?'pulse':(w||'ring');
  if(c==='#ffffff'||c==='#fff0ce'||c==='#e7c8ff'||c==='#d8b4fe'||c==='#f1e6ff'||c==='#e8dbff'){add({k:'echoRing',...o,dur:.55,delay:.08});return}
  if(flav==='shield'){add({k:'guard',...o,dur:.5});sparks(x,y,c,10,r*3,{life:.8});return}
  if(flav==='halo'){add({k:'holy',...o,dur:.75});for(let i=0;i<(high()?14:6);i++){const a=rnd(0,TAU),d=rnd(.2,1)*r;part({kind:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:rnd(-8,8),vy:rnd(-55,-25),life:rnd(.6,1.1),color:mix(c,'#ffffff',.4),size:rnd(1.4,2.6),drag:.6})}return}
  if(flav==='scan'){add({k:'scan',...o,dur:.8,marks:enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r).slice(0,14)});return}
  if(flav==='break'){add({k:'slam',...o,dur:.8,heavy:true});slamDebris(o,false);return}
  if(flav==='echo'){add({k:'echo',...o,dur:.8});return}
  if(flav==='anchor'){add({k:'anchor',...o,dur:.6});return}
  if(flav==='pulse'){add({k:'pulse',...o,dur:.6});return}
  add({k:'ring',...o,dur:.5});
}
function slamDebris(o,water){const n=high()?14:6;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.6,1.3)*o.r*2.2;
  if(water)part({kind:'drop',x:o.x+Math.cos(a)*o.r*.3,y:o.y+Math.sin(a)*o.r*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:mix(o.color,'#bfe8ff',.35),size:rnd(1.6,3),drag:3.5});
  else part({kind:'chunk',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.65),color:mix(o.color,'#2a2230',.25),size:rnd(3,5.5),drag:4,rot:rnd(0,TAU),vr:rnd(-12,12),add:false})}
  for(let i=0;i<(high()?6:3);i++){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*o.r*.55,y:o.y+Math.sin(a)*o.r*.55,vx:Math.cos(a)*24,vy:Math.sin(a)*24-6,life:rnd(.6,.9),color:water?'#2c4356':'#3a3340',size:o.r*.22,grow:o.r*.5,drag:1.5,add:false})}}

/* ---------- 시간 ---------- */
const origUpdate=update;
update=function(step){
  origUpdate.apply(this,arguments);
  try{
    const dt=Number.isFinite(step)?step:0;SK.clock+=dt;
    for(const q of SK.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;const k=Math.exp(-q.drag*dt);q.vx*=k;q.vy*=k;if(q.vr)q.rot+=q.vr*dt}
    SK.parts=SK.parts.filter(q=>SK.clock-q.t0<q.life);
    SK.list=SK.list.filter(o=>SK.clock-o.t0<(o.delay||0)+o.dur);
    tickFlameParts(dt);
  }catch(err){console.warn('skillfx',err)}
};
function flameOn(){return p&&p.flameStream&&SK.v.flame!=='off'}
function tickFlameParts(dt){if(!flameOn()||mode!=='play')return;const f=p.flameStream;SK.flameAcc+=dt*(high()?150:60);
  while(SK.flameAcc>=1){SK.flameAcc-=1;const a=f.angle+(Math.random()-.5)*f.arc*.92,life=rnd(.32,.5),v=f.range/life*rnd(.75,1.05);
    part({kind:'flame',x:p.x+Math.cos(a)*10,y:p.y+Math.sin(a)*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,color:'#ff743d',size:rnd(5,8),grow:rnd(26,40),drag:.9,add:true,seed:Math.random()})}
  if(Math.random()<dt*14){const a=f.angle+(Math.random()-.5)*f.arc,d=rnd(.55,1)*f.range;part({kind:'smoke',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:Math.sin(a)*30-14,life:rnd(.5,.8),color:'#3b2a2a',size:10,grow:26,drag:1.2,add:false})}}

/* ---------- 그리기 ---------- */
const origDraw=draw;
draw=function(){
  let hidden=null;if(flameOn()){hidden=p.flameStream;p.flameStream=null}
  try{origDraw.apply(this,arguments)}finally{if(hidden)p.flameStream=hidden}
  try{if(p&&(SK.list.length||SK.parts.length||flameOn()))drawWorld()}catch(err){console.warn('skillfx draw',err)}
};
function drawWorld(){
  const c=ctx;c.save();c.translate(W/2,H/2);c.scale(cameraZoom,cameraZoom);c.translate(-p.x,-p.y);
  const vw=W/cameraZoom/2+80,vh=H/cameraZoom/2+80;
  if(flameOn())drawFlameCone(c,p.flameStream);
  // 입자: 연기 먼저(일반 합성), 그다음 빛(lighter)
  for(const q of SK.parts)if(!q.add)drawPart(c,q);
  c.globalCompositeOperation='lighter';
  for(const q of SK.parts)if(q.add)drawPart(c,q);
  c.globalCompositeOperation='source-over';
  for(const o of SK.list){
    const age=SK.clock-o.t0-(o.delay||0);if(age<0)continue;const q=age/o.dur;
    const mx=o.x2!=null?Math.min(o.x,o.x2):o.x,my=o.y2!=null?Math.min(o.y,o.y2):o.y,Mx=o.x2!=null?Math.max(o.x,o.x2):o.x,My=o.y2!=null?Math.max(o.y,o.y2):o.y,rr=(o.r||0)*1.6;
    if(Mx+rr<p.x-vw||mx-rr>p.x+vw||My+rr<p.y-vh||my-rr>p.y+vh)continue;
    c.save();try{R[o.k]&&R[o.k](c,o,q,age)}catch(err){console.warn(err)}c.restore();
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore();
}
function drawPart(c,q){const t=(SK.clock-q.t0)/q.life;if(t<0||t>1)return;const a=1-t;
  if(q.kind==='spark'||q.kind==='drop'){const sp=Math.hypot(q.vx,q.vy),len=Math.min(18,sp*.03+2);if(sp<1)return;c.strokeStyle=q.kind==='drop'?q.color:mix(q.color,'#ffffff',.5*a);c.globalAlpha=a;c.lineWidth=q.size*(q.kind==='drop'?1:.8+a*.6);c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.vx/sp*len,q.y-q.vy/sp*len);c.stroke();return}
  if(q.kind==='blob'){glow(c,q.color,q.x,q.y,q.size+q.grow*t,a*.9);return}
  if(q.kind==='mote'||q.kind==='snow'){glow(c,q.color,q.x,q.y,q.size*3.2,a*.9);c.globalAlpha=a;c.fillStyle='#ffffff';c.fillRect(q.x-q.size*.4,q.y-q.size*.4,q.size*.8,q.size*.8);return}
  if(q.kind==='chunk'){c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=Math.min(1,a*1.6);c.fillStyle=q.color;const s=q.size*(1-t*.4);c.fillRect(-s/2,-s/2,s,s*.7);c.restore();return}
  if(q.kind==='smoke'){const s=q.size+q.grow*ease(t);const g=c.createRadialGradient(q.x,q.y,0,q.x,q.y,s);g.addColorStop(0,rgba(q.color,.32*a));g.addColorStop(1,rgba(q.color,0));c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(q.x,q.y,s,0,TAU);c.fill();return}
  if(q.kind==='flame'){c.globalAlpha=1;const col=t<.18?'#fff3c2':t<.45?mix('#ffc46b','#ff6a2a',(t-.18)/.27):mix('#ff5a24','#8a1c12',(t-.45)/.55);glow(c,col,q.x,q.y,q.size+q.grow*t,(t<.12?t/.12:1)*(1-easeIn(t))*.6);return}
}
function drawFlameCone(c,f){c.save();c.translate(p.x,p.y);c.rotate(f.angle);c.globalCompositeOperation='lighter';
  glow(c,'#ffb15a',14,0,22,.8);c.restore()}

/* ---------- 연출별 그리기 ---------- */
const R={};
// 예광 관통탄: 총구 섬광, 앞으로 뻗는 탄도, 꼬리 잔광
R.beam=(c,o,q)=>{const dx=o.x2-o.x,dy=o.y2-o.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,a=Math.atan2(dy,dx);
  const head=ease(q/.22),tail=easeIn(clamp((q-.12)/.88,0,1));
  const hx=o.x+dx*head,hy=o.y+dy*head,tx=o.x+dx*tail,ty=o.y+dy*tail;
  c.globalCompositeOperation='lighter';c.lineCap='round';
  const fade=1-easeIn(q);
  const gr=c.createLinearGradient(tx,ty,hx,hy);gr.addColorStop(0,rgba(o.color,0));gr.addColorStop(1,rgba(o.color,.55*fade));
  c.strokeStyle=gr;c.lineWidth=o.evo?12:9;c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy);c.stroke();
  const g2=c.createLinearGradient(tx,ty,hx,hy);g2.addColorStop(0,rgba(o.color,0));g2.addColorStop(.7,rgba(mix(o.color,'#ffffff',.3),fade));g2.addColorStop(1,rgba('#ffffff',fade));
  c.strokeStyle=g2;c.lineWidth=o.evo?3.4:2.4;c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy);c.stroke();
  if(o.evo){for(const s of[-1,1]){c.strokeStyle=rgba(o.color,.45*fade);c.lineWidth=1;c.beginPath();c.moveTo(tx-uy*6*s,ty+ux*6*s);c.lineTo(hx-uy*6*s,hy+ux*6*s);c.stroke()}}
  // 탄두
  if(head<1)glow(c,'#ffffff',hx,hy,10,1);
  // 총구 섬광(별 모양)
  const mq=q/.25;if(mq<1){const mx=o.x+ux*12,my=o.y+uy*12;glow(c,o.color,mx,my,26*(1-mq*.5),1-mq);c.save();c.translate(mx,my);c.rotate(a);c.fillStyle=rgba('#ffffff',1-mq);for(const[l,w,r]of[[22,3.5,0],[10,2.5,Math.PI/2],[10,2.5,-Math.PI/2]]){c.save();c.rotate(r);c.beginPath();c.moveTo(0,-w);c.lineTo(l*(1-mq*.4),0);c.lineTo(0,w);c.closePath();c.fill();c.restore()}c.restore()}
  // 착탄
  if(q>.15){const iq=(q-.15)/.85;glow(c,o.color,o.x2,o.y2,20+18*iq,(1-iq)*.9);c.strokeStyle=rgba(o.color,(1-iq)*.8);c.lineWidth=1.6;c.beginPath();c.arc(o.x2,o.y2,6+22*ease(iq),0,TAU);c.stroke()}
};
// 갈래 번개: 떨리는 주 줄기 + 곁가지, 50ms마다 모양이 바뀜
function boltPath(x1,y1,x2,y2,seed,rough){const rand=srand(seed),pts=[[x1,y1],[x2,y2]];let disp=Math.hypot(x2-x1,y2-y1)*rough;for(let it=0;it<5;it++){const out=[pts[0]];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,o=(rand()-.5)*disp;out.push([mx-dy/l*o,my+dx/l*o],b)}pts.splice(0,pts.length,...out);disp*=.52}return pts}
function strokePath(c,pts){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke()}
R.bolt=(c,o,q,age)=>{const flick=Math.floor(age/.05),fade=q<.15?1:1-easeIn((q-.15)/.85),seed=o.seed+flick*977;
  const main=boltPath(o.x,o.y,o.x2,o.y2,seed,.22);
  c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=rgba(o.color,.28*fade);c.lineWidth=o.evo?11:8;strokePath(c,main);
  c.strokeStyle=rgba(mix(o.color,'#ffffff',.25),.95*fade);c.lineWidth=2.6;strokePath(c,main);
  c.strokeStyle=rgba('#ffffff',fade);c.lineWidth=1.1;strokePath(c,main);
  const rand=srand(seed^0x9e37),nb=o.evo?3:2;
  for(let i=0;i<nb;i++){const k=Math.floor(rand()*(main.length-4))+2,[bx,by]=main[k],len=Math.hypot(o.x2-o.x,o.y2-o.y)*rnd(.18,.32),ang=Math.atan2(o.y2-o.y,o.x2-o.x)+(rand()<.5?-1:1)*rnd(.5,1.1);
    const br=boltPath(bx,by,bx+Math.cos(ang)*len,by+Math.sin(ang)*len,seed+i*31,.3);c.strokeStyle=rgba(o.color,.7*fade);c.lineWidth=1.3;strokePath(c,br)}
  glow(c,o.color,o.x2,o.y2,24,fade);glow(c,'#ffffff',o.x2,o.y2,9,fade);
};
// 얼음 갈래(빙결 진화 줄기)
R.shard=(c,o,q)=>{const dx=o.x2-o.x,dy=o.y2-o.y,grow=ease(q/.3),fade=1-easeIn(clamp((q-.3)/.7,0,1)),ex=o.x+dx*grow,ey=o.y+dy*grow,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  c.globalCompositeOperation='lighter';c.fillStyle=rgba('#dffaff',.55*fade);c.beginPath();c.moveTo(o.x+nx*5,o.y+ny*5);c.lineTo(ex,ey);c.lineTo(o.x-nx*5,o.y-ny*5);c.closePath();c.fill();
  c.strokeStyle=rgba('#ffffff',.9*fade);c.lineWidth=1.2;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(ex,ey);c.stroke();
  const rand=srand(o.seed);for(let i=1;i<4;i++){const t=i/4*grow,bx=o.x+dx*t,by=o.y+dy*t,s=(rand()<.5?-1:1),bl=12+rand()*10;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+(dx/l*.6+nx*s)*bl,by+(dy/l*.6+ny*s)*bl);c.stroke()}};
// 화염탄: 짧게 날아가 터지는 불덩이, 화구, 충격파, 불씨, 연기
R.boom=(c,o,q,age)=>{const fly=o.small?0:.12,c1=o.color;
  if(age<fly){const t=ease(age/fly),fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t-Math.sin(t*Math.PI)*28;c.globalCompositeOperation='lighter';glow(c,c1,fx,fy,18,1);glow(c,'#fff1c4',fx,fy,7,1);
    for(let i=1;i<5;i++){const tt=Math.max(0,t-i*.07),bx=o.sx+(o.x-o.sx)*tt,by=o.sy+(o.y-o.sy)*tt-Math.sin(tt*Math.PI)*28;glow(c,c1,bx,by,12-i*2,.5-i*.1)}return}
  const e=(age-fly)/(o.dur-fly),r=o.r*(o.small?.75:1);
  if(!o.popped){o.popped=true;const n=high()?16:7;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.5,1.2)*r*3.2;part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.6),color:'#ffb35c',size:1.8,drag:3.2})}
    for(let i=0;i<(high()?5:2);i++){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*r*.3,y:o.y+Math.sin(a)*r*.3,vx:Math.cos(a)*20,vy:-18,life:rnd(.7,1),color:'#3a2a26',size:r*.3,grow:r*.6,drag:1,add:false})}}
  c.globalCompositeOperation='lighter';
  // 섬광
  if(e<.12)glow(c,'#ffe7b0',o.x,o.y,r*(.55+e*2.5),(1-e/.12)*.55);
  // 화구: 여러 덩이가 부풀었다 식음
  const rand=srand(o.seed);for(let i=0;i<(high()?7:4);i++){const a=rand()*TAU,d=r*rand()*.45*ease(e*2),s=r*(.35+rand()*.3)*(.6+ease(e*2.2)*.6),col=e<.3?mix('#ffd27a',c1,e/.3):mix(c1,'#7a1c10',clamp((e-.3)/.5,0,1));glow(c,col,o.x+Math.cos(a)*d,o.y+Math.sin(a)*d-e*8,s*1.4,(1-easeIn(e))*.42)}
  // 충격파 고리
  const sw=ease(e/.45);if(e<.45){c.strokeStyle=rgba(mix(c1,'#ffffff',.4),(1-sw)*.9);c.lineWidth=3*(1-sw)+1;c.beginPath();c.arc(o.x,o.y,r*(.3+sw*.95),0,TAU);c.stroke()}
  if(o.evo&&e<.6){c.strokeStyle=rgba('#ffe3a1',(1-e/.6)*.7);c.lineWidth=1.5;c.beginPath();c.arc(o.x,o.y,r*(.2+ease(e/.6)*1.3),0,TAU);c.stroke()}
};
// 서리 폭발: 바깥으로 뻗는 얼음 결정 고리 + 차가운 안개
R.frost=(c,o,q)=>{const r=o.r,g=ease(q/.35),fade=1-easeIn(clamp((q-.35)/.65,0,1));
  const fog=c.createRadialGradient(o.x,o.y,r*.1,o.x,o.y,r*g);fog.addColorStop(0,rgba('#c9f4ff',.05*fade));fog.addColorStop(.8,rgba(o.color,.16*fade));fog.addColorStop(1,rgba(o.color,0));c.fillStyle=fog;c.beginPath();c.arc(o.x,o.y,r*g,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  c.strokeStyle=rgba('#e9fbff',.85*fade);c.lineWidth=1.8;c.beginPath();c.arc(o.x,o.y,r*g,0,TAU);c.stroke();
  const n=o.evo?22:16,rand=srand(o.seed);
  for(let i=0;i<n;i++){const a=i/n*TAU+rand()*.18,h=r*(.16+rand()*.16)*(o.evo?1.25:1),base=r*g-h*.25,w=h*.22;
    c.save();c.translate(o.x+Math.cos(a)*base,o.y+Math.sin(a)*base);c.rotate(a);
    const gr=c.createLinearGradient(0,0,h,0);gr.addColorStop(0,rgba(o.color,.15*fade));gr.addColorStop(1,rgba('#ffffff',.9*fade));c.fillStyle=gr;c.beginPath();c.moveTo(0,-w);c.lineTo(h,0);c.lineTo(0,w);c.closePath();c.fill();c.restore()}
  if(q<.2)glow(c,'#e9fbff',o.x,o.y,r*.5,(1-q/.2)*.6);
};
// 초승달 참격: 끝이 가늘어지는 칼날 면이 회전하며 지나감
function crescent(c,x,y,R0,a0,a1,th,col,al){if(al<=0)return;const steps=22;c.beginPath();for(let i=0;i<=steps;i++){const t=i/steps,a=a0+(a1-a0)*t,w=Math.sin(t*Math.PI)*th;c.lineTo(x+Math.cos(a)*(R0+w*.5),y+Math.sin(a)*(R0+w*.5))}for(let i=steps;i>=0;i--){const t=i/steps,a=a0+(a1-a0)*t,w=Math.sin(t*Math.PI)*th;c.lineTo(x+Math.cos(a)*(R0-w*.5),y+Math.sin(a)*(R0-w*.5))}c.closePath();c.fillStyle=rgba(col,al);c.fill()}
R.slash=(c,o,q)=>{const sweep=4.0*o.turn,prog=ease(q/.55),fade=1-easeIn(clamp((q-.35)/.65,0,1)),R0=o.r*.86,th=o.r*(o.evo?.34:.26);
  const head=o.dir+sweep*prog,len=1.9;
  c.globalCompositeOperation='lighter';
  for(let k=3;k>=0;k--){const lag=k*.16;crescent(c,o.x,o.y,R0*(1-k*.03),head-len*o.turn-lag*o.turn,head-lag*o.turn,th*(1-k*.18),k?o.color:mix(o.color,'#ffffff',.55),fade*(k?.22:.9))}
  c.strokeStyle=rgba('#ffffff',fade*.9);c.lineWidth=1.4;c.beginPath();c.arc(o.x,o.y,R0+th*.15,Math.min(head,head-len*o.turn*.7),Math.max(head,head-len*o.turn*.7));c.stroke();
  const tx=o.x+Math.cos(head)*R0,ty=o.y+Math.sin(head)*R0;if(q<.55)glow(c,mix(o.color,'#ffffff',.5),tx,ty,16,fade);
  if(q<.5&&Math.random()<.5)part({kind:'spark',x:tx,y:ty,vx:-Math.sin(head)*o.turn*140,vy:Math.cos(head)*o.turn*140,life:.2,color:o.color,size:1.4,drag:5});
};
// 중력 소용돌이: 검은 핵, 감겨 들어가는 나선 팔, 마지막에 터지는 고리
R.vortex=(c,o,q,age)=>{const r=o.r,on=ease(q/.2),fade=q<.8?1:1-(q-.8)/.2,spin=age*7;
  const core=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.55*on);core.addColorStop(0,'rgba(4,2,10,.9)');core.addColorStop(.5,rgba(mix(o.color,'#120a22',.75),.55*fade));core.addColorStop(1,rgba(o.color,0));c.fillStyle=core;c.beginPath();c.arc(o.x,o.y,r*.55*on,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.lineCap='round';
  const arms=o.evo?5:4;for(let i=0;i<arms;i++){const base=i/arms*TAU+spin;c.beginPath();for(let s=0;s<=26;s++){const t=s/26,rr=r*(1-t)*on*.98+r*.06,a=base+t*3.4;const x=o.x+Math.cos(a)*rr,y=o.y+Math.sin(a)*rr;s?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=rgba(mix(o.color,'#ffffff',.2),.55*fade);c.lineWidth=2.2;c.stroke()}
  c.strokeStyle=rgba(o.color,.6*fade);c.lineWidth=1.4;c.beginPath();c.arc(o.x,o.y,r*on,0,TAU);c.stroke();
  if(Math.random()<.7&&q<.75){const a=rnd(0,TAU),d=r*rnd(.75,1.05),tang=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(tang)*.9-Math.cos(a))*d*2.4,vy:(Math.sin(tang)*.9-Math.sin(a))*d*2.4,life:.3,color:mix(o.color,'#ffffff',.3),size:1.3,drag:2})}
  glow(c,'#ffffff',o.x,o.y,6+3*Math.sin(age*30),.5*fade);
  if(q>.8){const e=(q-.8)/.2;c.strokeStyle=rgba('#f1e6ff',1-e);c.lineWidth=2.5*(1-e)+.5;c.beginPath();c.arc(o.x,o.y,r*(.2+e*.7),0,TAU);c.stroke()}
};
// 육각 방호 충격: 여섯 판이 바깥으로 밀려나며 번쩍임
R.guard=(c,o,q)=>{const r=o.r,front=r*(.15+.95*ease(q/.55)),fade=1-easeIn(clamp((q-.25)/.75,0,1)),h=r*.11,hw=h*Math.sqrt(3);
  c.globalCompositeOperation='lighter';c.lineJoin='round';
  // 벌집 방호막: 파면이 지나가는 칸만 밝게
  const cols=Math.ceil(r*1.1/hw)+1,rows=Math.ceil(r*1.1/(h*1.5))+1;
  for(let j=-rows;j<=rows;j++)for(let i=-cols;i<=cols;i++){const cx=o.x+(i+(j&1?.5:0))*hw,cy=o.y+j*h*1.5,d=Math.hypot(cx-o.x,cy-o.y);if(d>front+h)continue;const k=Math.exp(-Math.pow((d-front)/(h*1.6),2)),al=(k*.75+.06)*fade;if(al<.04)continue;
    c.beginPath();for(let v=0;v<6;v++){const a=Math.PI/6+v*TAU/6,px=cx+Math.cos(a)*h*.92,py=cy+Math.sin(a)*h*.92;v?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();
    c.fillStyle=rgba(o.color,al*.35);c.fill();c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),al);c.lineWidth=1.1;c.stroke()}
  c.strokeStyle=rgba(o.color,.3*fade);c.lineWidth=10;c.beginPath();c.arc(o.x,o.y,front,0,TAU);c.stroke();
  c.strokeStyle=rgba('#ffffff',.9*fade);c.lineWidth=2;c.stroke();
  if(o.evo){c.strokeStyle=rgba(o.color,.55*fade);c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,front*.8,0,TAU);c.stroke()}
  if(q<.14)glow(c,mix(o.color,'#ffffff',.4),o.x,o.y,r*.45,(1-q/.14)*.7);
};
// 성광: 부드러운 빛 덩이 + 겹고리 + 천천히 도는 빛살
R.holy=(c,o,q,age)=>{const r=o.r,g=ease(q/.45),fade=1-easeIn(clamp((q-.25)/.75,0,1));
  c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*(.6+.6*g),.5*fade);
  for(const[k,w]of[[1,2],[.86,1]]){c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),.8*fade);c.lineWidth=w;c.beginPath();c.arc(o.x,o.y,r*g*k,0,TAU);c.stroke()}
  const n=12;for(let i=0;i<n;i++){const a=i/n*TAU+age*.8,r1=r*g*.35,r2=r*g*(i%2?.75:.95),wd=.05;c.fillStyle=rgba('#fff6d6',.22*fade);c.beginPath();c.moveTo(o.x+Math.cos(a-wd)*r1,o.y+Math.sin(a-wd)*r1);c.lineTo(o.x+Math.cos(a)*r2,o.y+Math.sin(a)*r2);c.lineTo(o.x+Math.cos(a+wd)*r1,o.y+Math.sin(a+wd)*r1);c.closePath();c.fill()}
  if(o.evo){c.strokeStyle=rgba('#ffe7a6',.7*fade);c.lineWidth=1.2;c.beginPath();for(let i=0;i<=8;i++){const a=i*TAU/8-age*.6,rr=r*g*.62;i?c.lineTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr):c.moveTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr)}c.stroke()}
};
// 레이더 탐지: 회전 스윕 + 동심 눈금 + 적 표식 괄호
R.scan=(c,o,q,age)=>{const r=o.r,g=ease(q/.4),fade=1-easeIn(clamp((q-.4)/.6,0,1)),sw=age*TAU*1.6;
  c.globalCompositeOperation='lighter';
  for(const k of[.33,.66]){c.strokeStyle=rgba(o.color,.25*fade);c.lineWidth=1;c.beginPath();c.arc(o.x,o.y,r*k*g,0,TAU);c.stroke()}
  c.strokeStyle=rgba(o.color,.8*fade);c.lineWidth=1.6;c.beginPath();c.arc(o.x,o.y,r*g,0,TAU);c.stroke();
  for(let i=0;i<24;i++){const a=i/24*TAU,l=i%6?4:9;c.beginPath();c.moveTo(o.x+Math.cos(a)*r*g,o.y+Math.sin(a)*r*g);c.lineTo(o.x+Math.cos(a)*(r*g-l),o.y+Math.sin(a)*(r*g-l));c.stroke()}
  const steps=14;for(let i=0;i<steps;i++){const a0=sw-i*.07,a1=sw-(i+1)*.07;c.fillStyle=rgba(o.color,.22*(1-i/steps)*fade);c.beginPath();c.moveTo(o.x,o.y);c.arc(o.x,o.y,r*g,a1,a0);c.closePath();c.fill()}
  c.strokeStyle=rgba('#ffffff',.9*fade);c.lineWidth=1.4;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+Math.cos(sw)*r*g,o.y+Math.sin(sw)*r*g);c.stroke();
  for(const e of o.marks||[]){if(!e||e.hp<=0)continue;const s=(e.r||10)+5,k=Math.min(1,q*4),b=5;c.strokeStyle=rgba(o.color,fade);c.lineWidth=1.5;c.save();c.translate(e.x,e.y);c.scale(1.3-.3*k,1.3-.3*k);for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.beginPath();c.moveTo(sx*s,sy*(s-b));c.lineTo(sx*s,sy*s);c.lineTo(sx*(s-b),sy*s);c.stroke()}c.restore()}
};
// 파쇄 강타 / 충격: 패인 자국, 흰 섬광, 두 겹 충격파 (땅 갈라짐 선은 쓰지 않음)
R.slam=(c,o,q)=>{const r=o.r,fade=1-easeIn(q);
  const cr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.5);cr.addColorStop(0,`rgba(6,4,10,${.6*fade})`);cr.addColorStop(.7,`rgba(6,4,10,${.25*fade})`);cr.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=cr;c.beginPath();c.ellipse(o.x,o.y,r*.5,r*.42,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  if(q<.2)glow(c,mix(o.color,'#ffffff',.6),o.x,o.y,r*(.4+q*1.5),(1-q/.2)*.8);
  const s1=ease(q/.45);if(q<.45){const rr=r*(.15+.95*s1),al=1-q/.45;c.strokeStyle=rgba(o.color,.35*al);c.lineWidth=(o.heavy?22:16)*al+2;c.beginPath();c.arc(o.x,o.y,rr,0,TAU);c.stroke();c.strokeStyle=rgba(mix(o.color,'#ffffff',.55),al);c.lineWidth=(o.heavy?6:4)*al+1;c.stroke()}
  const s2=ease((q-.1)/.55);if(q>.1&&q<.65){c.strokeStyle=rgba(o.color,(1-(q-.1)/.55)*.7);c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,r*(.15+1.1*s2),0,TAU);c.stroke()}
  // 바닥에 남는 열기 자국
  glow(c,o.color,o.x,o.y,r*.55,.3*fade);
};
// 심해 충격: 깊은 색 파문 두 겹 + 물보라 (입자는 생성 때)
R.anchor=(c,o,q)=>{const r=o.r,fade=1-easeIn(q);
  const dark=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r);dark.addColorStop(0,`rgba(6,18,30,${.5*fade})`);dark.addColorStop(1,'rgba(6,18,30,0)');c.fillStyle=dark;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';if(q<.15)glow(c,'#fff0ce',o.x,o.y,r*.55,(1-q/.15)*.75);
  for(const[d,w,col]of[[0,7,mix(o.color,'#ffffff',.35)],[.12,3.5,'#8fd0ff'],[.24,2,o.color]]){const s=ease((q-d)/.55);if(q<d||s>=1)continue;const al=1-(q-d)/.55;
    const path=()=>{c.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU,rr=r*(.15+s*1)*(1+.02*Math.sin(a*5+q*14));i?c.lineTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr):c.moveTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr)}};
    path();c.strokeStyle=rgba(col,.25*al);c.lineWidth=w*3*al+2;c.stroke();c.strokeStyle=rgba(col,al);c.lineWidth=w*al+.8;c.stroke()}
};
// 반향 파동: 세 겹 음파가 시차를 두고 물결치며 퍼짐
R.echo=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';
  for(let w=0;w<3;w++){const s=ease((q-w*.14)/.6);if(q<w*.14||s>=1)continue;const al=1-(q-w*.14)/.6,rr0=r*(.2+s*.88),col=w===1?mix(o.color,'#ffffff',.45):o.color;
    c.beginPath();for(let i=0;i<=80;i++){const a=i/80*TAU,rr=rr0*(1+.028*al*Math.sin(a*6+age*14+w*2));i?c.lineTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr):c.moveTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr)}
    c.strokeStyle=rgba(col,.22*al);c.lineWidth=12*al+2;c.stroke();c.strokeStyle=rgba(col,.95*al);c.lineWidth=2.2-w*.4;c.stroke()}
  if(q<.15)glow(c,o.color,o.x,o.y,r*.4,(1-q/.15)*.6);
};
R.echoRing=(c,o,q)=>{const s=ease(q),fade=1-s;c.globalCompositeOperation='lighter';c.strokeStyle=rgba(o.color,.6*fade);c.lineWidth=1.4;c.beginPath();c.arc(o.x,o.y,o.r*(.35+.65*s),0,TAU);c.stroke()};
// 대표 스킬/퓨전용 기본 파동
R.pulse=(c,o,q)=>{const r=o.r,g=ease(q/.5),fade=1-easeIn(q);c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*(.5+.6*g),.45*fade);c.strokeStyle=rgba(mix(o.color,'#ffffff',.35),.9*fade);c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,r*g,0,TAU);c.stroke()};
R.ring=(c,o,q)=>{const r=o.r,g=ease(q/.5),fade=1-easeIn(q);c.globalCompositeOperation='lighter';c.strokeStyle=rgba(o.color,.25*fade);c.lineWidth=8;c.beginPath();c.arc(o.x,o.y,r*g,0,TAU);c.stroke();c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),.95*fade);c.lineWidth=1.8;c.stroke()};
})();
