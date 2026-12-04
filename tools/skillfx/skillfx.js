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
    const sec=['#ffffff','#fff0ce','#e7c8ff','#d8b4fe','#f1e6ff','#e8dbff','#dffaff'].includes(color);if(!sec&&typeof SK.marks==='function')SK.marks(kind,w,{x,y,r:r||0,color:color||'#ffffff',x2:extra.x2,y2:extra.y2});
    if(kind!=='line'&&kind!=='beam')shake=Math.max(shake,Math.min(kind==='impact'||w==='break'||w==='anchor'?9:5,(r||0)/26));
  }catch(err){console.warn('skillfx',err);return origEffect.apply(this,arguments)}
};
function add(o){SK.stats[o.k]=(SK.stats[o.k]||0)+1;if(SK.list.length<220)SK.list.push({t0:SK.clock,seed:(Math.random()*1e9)|0,...o})}

function spawn(kind,w,o){
  const {x,y,r,color:c,evo}=o;
  {const V=w&&WEAPONS[o.id]?SK.v[w]:'B';if(V!=='B'&&V!=='off'){const h=ALT[w+V];if(h&&h(kind,o))return}}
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
  if(q.kind==='fire2'){c.globalAlpha=1;glow(c,fireCol(t),q.x,q.y,q.size+q.grow*ease(t),(t<.08?t/.08:1)*(1-easeIn(t))*.42);return}
  if(q.kind==='ishard'){c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=a;c.fillStyle='#effcff';c.beginPath();c.moveTo(0,-q.size);c.lineTo(q.size*.5,q.size*.6);c.lineTo(-q.size*.5,q.size*.6);c.closePath();c.fill();c.restore();return}
  if(q.kind==='wind'){const sp=Math.hypot(q.vx,q.vy);if(sp<1)return;const len=Math.min(22,sp*.06+3);c.strokeStyle=q.color;c.globalAlpha=a*.8;c.lineWidth=q.size;c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.vx/sp*len,q.y-q.vy/sp*len);c.stroke();return}
  if(q.kind==='flake'){c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=a*(t<.15?t/.15:1);c.strokeStyle=q.color;c.lineWidth=1.1;const s=q.size;for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(s,0);c.moveTo(s*.55,0);c.lineTo(s*.8,-s*.22);c.moveTo(s*.55,0);c.lineTo(s*.8,s*.22);c.stroke()}c.restore();return}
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
/* ---------- 2차 시안: 무기별 C안 / D안 ---------- */
const ALT={};
const TRIG=(c,o,w)=>{};
// 공통: 색 단계(흰색→노랑→주황→검붉음)
function fireCol(t){return t<.12?'#fff4cf':t<.35?mix('#ffd36e','#ff7a2a',(t-.12)/.23):mix('#ff6a24','#5a1a12',clamp((t-.35)/.65,0,1))}
// 화염탄 C: 화구 확산 (불덩이 입자가 부풀며 퍼지고, 그을음 자국이 남음)
ALT.fireC=(kind,o)=>{if(kind!=='fire'&&kind!=='ring')return false;add({k:'fireC',...o,dur:1.4,sx:p.x,sy:p.y,small:kind==='ring'});return true};
R.fireC=(c,o,q,age)=>{const fly=o.small?0:.13,r=o.r*(o.small?.75:1);
  if(age<fly){const t=age/fly,fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t;c.globalCompositeOperation='lighter';glow(c,'#ff9a4a',fx,fy,14,1);glow(c,'#fff1c4',fx,fy,5,1);if(Math.random()<.8)part({kind:'smoke',x:fx,y:fy,vx:0,vy:-6,life:.35,color:'#4a3a36',size:3,grow:8,drag:1,add:false});return}
  const e=age-fly;
  if(!o.popped){o.popped=true;const n=high()?26:12;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=r*rnd(1.6,3.6);part({kind:'fire2',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.45,.8),size:r*.12,grow:r*rnd(.25,.4),drag:5.5,add:true})}
    for(let i=0;i<(high()?14:6);i++){const a=rnd(0,TAU),v=r*rnd(3,5);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.55),color:'#ffc278',size:1.6,drag:3})}
    for(let i=0;i<(high()?7:3);i++){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*r*.4,y:o.y+Math.sin(a)*r*.4,vx:Math.cos(a)*18,vy:-14,life:rnd(.9,1.3),color:'#2e2422',size:r*.25,grow:r*.55,drag:.9,add:false,t0:SK.clock+.15})}}
  // 그을음 자국
  const sc=1-clamp((e-.5)/.8,0,1);const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.7);g.addColorStop(0,`rgba(20,10,8,${.45*sc})`);g.addColorStop(1,'rgba(20,10,8,0)');c.fillStyle=g;c.beginPath();c.ellipse(o.x,o.y,r*.7,r*.6,0,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  if(e<.08)glow(c,'#ffe2a8',o.x,o.y,r*.6,(1-e/.08)*.7);
  if(e<.22){const s=ease(e/.22);c.strokeStyle=rgba('#ffd9a0',(1-e/.22)*.8);c.lineWidth=2.2;c.beginPath();c.arc(o.x,o.y,r*(.2+s*.95),0,TAU);c.stroke()}
  const rand=srand(o.seed);for(let i=0;i<6;i++){const a=rand()*TAU,d=r*rand()*.5,em=sc*(.5+.5*Math.sin(age*9+i*2));glow(c,'#ff7a2a',o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,3.5,em*.7*clamp((e-.3)/.2,0,1))}
};
// 화염탄 D: 고폭 탄두 (연기 꼬리 탄두 + 날카로운 집중선 폭발)
ALT.fireD=(kind,o)=>{if(kind!=='fire'&&kind!=='ring')return false;add({k:'fireD',...o,dur:.75,sx:p.x,sy:p.y,small:kind==='ring'});return true};
R.fireD=(c,o,q,age)=>{const fly=o.small?0:.16,r=o.r*(o.small?.75:1);
  if(age<fly){const t=age/fly,fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t,a=Math.atan2(o.y-o.sy,o.x-o.sx);part({kind:'smoke',x:fx,y:fy,vx:0,vy:0,life:.4,color:'#8a7f86',size:2,grow:7,drag:1,add:false});c.save();c.translate(fx,fy);c.rotate(a);c.fillStyle='#fff4dc';c.beginPath();c.moveTo(7,0);c.lineTo(-5,-3);c.lineTo(-5,3);c.closePath();c.fill();c.restore();c.globalCompositeOperation='lighter';glow(c,'#ffb15c',fx-Math.cos(a)*7,fy-Math.sin(a)*7,9,1);return}
  const e=(age-fly)/(o.dur-fly);
  if(!o.popped){o.popped=true;for(let i=0;i<(high()?10:5);i++){const a=rnd(0,TAU),v=r*rnd(2,3.4);part({kind:'chunk',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:'#3b2b28',size:rnd(2.5,4.5),drag:4,rot:rnd(0,TAU),vr:rnd(-14,14),add:false})}}
  c.globalCompositeOperation='lighter';
  if(e<.06){c.fillStyle=rgba('#ffffff',.85*(1-e/.06));c.beginPath();c.arc(o.x,o.y,r*.5,0,TAU);c.fill()}
  // 집중선: 짧고 가늘게 바깥으로 튀어나감
  const rand=srand(o.seed),n=14;for(let i=0;i<n;i++){const a=i/n*TAU+rand()*.3,st=r*(.25+ease(e/.35)*.7),ln=r*(.18+rand()*.22)*(1-clamp(e/.4,0,1));if(ln<=1)continue;const w=2.4*(1-e);c.strokeStyle=rgba(i%2?'#ffd08a':'#fff3dc',1-e/.4);c.lineWidth=w;c.beginPath();c.moveTo(o.x+Math.cos(a)*st,o.y+Math.sin(a)*st);c.lineTo(o.x+Math.cos(a)*(st+ln),o.y+Math.sin(a)*(st+ln));c.stroke()}
  // 두꺼운 주황 고리
  if(e<.5){const s=ease(e/.5);c.strokeStyle=rgba(o.color,(1-e/.5)*.45);c.lineWidth=16*(1-s)+2;c.beginPath();c.arc(o.x,o.y,r*(.2+s*.85),0,TAU);c.stroke();c.strokeStyle=rgba('#ffe0b0',(1-e/.5));c.lineWidth=2;c.stroke()}
  glow(c,o.color,o.x,o.y,r*.45,.5*(1-e));
};
// 빙결 C: 결정 성장 (적과 바닥에 얼음 결정이 솟았다가 산산조각)
ALT.iceC=(kind,o)=>{if(kind==='line')return true;if(kind!=='ice')return false;
  const pts=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,10).map(e=>({x:e.x,y:e.y,s:1.15}));
  while(pts.length<(o.evo?16:12)){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*o.r*.95;pts.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,s:rnd(.6,.95)})}
  add({k:'iceC',...o,dur:.9,pts:pts.map(q=>({...q,rot:rnd(-.5,.5),d:Math.hypot(q.x-o.x,q.y-o.y)/o.r}))});return true};
function crystal(c,x,y,h,rot,al){c.save();c.translate(x,y);for(const[k,a,sc]of[[0,rot,1],[1,rot-.55,.7],[2,rot+.5,.6]]){c.save();c.rotate(a);const H=h*sc,W=H*.24;const g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,rgba('#5fc6e8',.55*al));g.addColorStop(1,rgba('#f2fdff',.95*al));c.fillStyle=g;c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H*.72);c.lineTo(0,-H);c.lineTo(W,-H*.72);c.lineTo(W,0);c.closePath();c.fill();c.strokeStyle=rgba('#ffffff',.9*al);c.lineWidth=1;c.stroke();c.strokeStyle=rgba('#ffffff',.6*al);c.beginPath();c.moveTo(0,-2);c.lineTo(0,-H*.95);c.stroke();c.restore()}c.restore()}
R.iceC=(c,o,q,age)=>{const r=o.r,fade=1-clamp((q-.7)/.3,0,1);
  const fr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r);fr.addColorStop(0,rgba('#d8f7ff',.14*fade));fr.addColorStop(.85,rgba(o.color,.1*fade));fr.addColorStop(1,rgba(o.color,0));c.fillStyle=fr;c.beginPath();c.arc(o.x,o.y,r*ease(q/.25),0,TAU);c.fill();
  for(const pt of o.pts){const t0=pt.d*.18,lt=(age-t0)/.16;if(lt<0)continue;const break_=age>.55+pt.d*.08;
    if(break_){if(!pt.done){pt.done=true;for(let i=0;i<(high()?6:3);i++){const a=rnd(0,TAU),v=rnd(40,110);part({kind:'ishard',x:pt.x,y:pt.y-8*pt.s,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.5),color:'#e8fbff',size:rnd(2.5,4.5)*pt.s,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}}continue}
    const grow=lt<1?ease(lt)*1.12-(lt>.8?(lt-.8)*.6:0):1;crystal(c,pt.x,pt.y,26*pt.s*Math.min(1.12,grow),pt.rot,1)}
  c.globalCompositeOperation='lighter';if(q<.15)glow(c,'#e9fbff',o.x,o.y,r*.4,(1-q/.15)*.5);
};
// 빙결 D: 냉기 폭풍 (회오리치며 퍼지는 냉기 바람 + 눈 결정)
ALT.iceD=(kind,o)=>{if(kind==='line')return true;if(kind!=='ice')return false;add({k:'iceD',...o,dur:.85});
  const n=high()?54:24;for(let i=0;i<n;i++){const a=rnd(0,TAU),d=rnd(.05,.3)*o.r,sp=o.r*rnd(1.6,2.6);part({kind:'wind',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*sp-Math.sin(a)*sp*.8,vy:Math.sin(a)*sp+Math.cos(a)*sp*.8,life:rnd(.4,.7),color:i%3?'#d9f7ff':'#ffffff',size:1.4,drag:2.6})}
  for(let i=0;i<(o.evo?9:6);i++){const a=rnd(0,TAU),d=rnd(.35,.9)*o.r;part({kind:'flake',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*14,vy:Math.sin(a)*14,life:rnd(.6,.85),color:'#eafcff',size:rnd(5,8),drag:1,rot:rnd(0,TAU),vr:rnd(-2,2),add:true})}return true};
R.iceD=(c,o,q)=>{const r=o.r,s=ease(q/.5),fade=1-easeIn(clamp((q-.3)/.7,0,1));c.globalCompositeOperation='lighter';
  const band=c.createRadialGradient(o.x,o.y,r*s*.7,o.x,o.y,r*s);band.addColorStop(0,rgba(o.color,0));band.addColorStop(.8,rgba('#dff8ff',.3*fade));band.addColorStop(1,rgba(o.color,0));c.fillStyle=band;c.beginPath();c.arc(o.x,o.y,r*s,0,TAU);c.fill();
  c.strokeStyle=rgba('#ffffff',.55*fade);c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,r*s*.97,0,TAU);c.stroke();
  if(q<.2)glow(c,'#e9fbff',o.x,o.y,r*.45,(1-q/.2)*.55)};
// 중력 C: 블랙홀 (검은 원판, 빛나는 고리, 기울어진 원반, 빨려드는 빛줄기)
ALT.gravityC=(kind,o)=>{if(kind==='ring')return true;if(kind!=='vortex')return false;add({k:'gravC',...o,dur:.95});return true};
R.gravC=(c,o,q,age)=>{const r=o.r,on=ease(q/.18),col=q>.82?1-(q-.82)/.18:1,core=r*.22*on*(q>.82?1-ease((q-.82)/.18):1);
  c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*.75*on,.35*col);
  // 기울어진 원반 (뒤쪽 절반)
  const rx=r*.62*on,ry=r*.18*on,tilt=-.35;c.save();c.translate(o.x,o.y);c.rotate(tilt);
  for(let k=0;k<3;k++){c.strokeStyle=rgba(k?o.color:mix(o.color,'#ffffff',.5),(.7-k*.2)*col);c.lineWidth=3-k;c.beginPath();c.ellipse(0,0,rx*(1-k*.18),ry*(1-k*.18),0,Math.PI,TAU);c.stroke()}c.restore();
  // 검은 핵 + 빛 고리
  c.globalCompositeOperation='source-over';c.fillStyle='#030207';c.beginPath();c.arc(o.x,o.y,core,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#f4ecff',.95*col);c.lineWidth=1.8;c.beginPath();c.arc(o.x,o.y,core*1.06,0,TAU);c.stroke();
  // 원반 앞쪽 절반 (핵 위로 지나감)
  c.save();c.translate(o.x,o.y);c.rotate(tilt);const sp=age*5;for(let k=0;k<3;k++){c.strokeStyle=rgba(k?o.color:mix(o.color,'#ffffff',.5),(.8-k*.2)*col);c.lineWidth=3-k;c.beginPath();c.ellipse(0,0,rx*(1-k*.18),ry*(1-k*.18),0,0,Math.PI);c.stroke()}
  for(let i=0;i<5;i++){const a=sp+i*TAU/5;c.fillStyle=rgba('#ffffff',.8*col);c.beginPath();c.arc(Math.cos(a)*rx,Math.sin(a)*ry,1.6,0,TAU);c.fill()}c.restore();
  // 빨려드는 빛줄기
  if(q<.8&&Math.random()<.9){const a=rnd(0,TAU),d=r*rnd(.85,1.05);part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3.2,vy:-Math.sin(a)*d*3.2,life:.28,color:mix(o.color,'#ffffff',.4),size:1.3,drag:.5})}
  if(q>.82){const e=(q-.82)/.18;glow(c,'#ffffff',o.x,o.y,r*.3*(1-e)+4,1-e);c.strokeStyle=rgba('#e9dcff',1-e);c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,r*(.1+e*.8),0,TAU);c.stroke()}
};
// 중력 D: 압축장 (고리들이 안쪽으로 오그라들고, 마지막에 안으로 터짐)
ALT.gravityD=(kind,o)=>{if(kind==='ring')return true;if(kind!=='vortex')return false;add({k:'gravD',...o,dur:.9});
  for(let i=0;i<(high()?18:8);i++){const a=rnd(0,TAU),d=o.r*rnd(.7,1.05);part({kind:'chunk',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*1.6,vy:-Math.sin(a)*d*1.6,life:rnd(.5,.7),color:mix(o.color,'#1a1428',.4),size:rnd(2,3.5),drag:.2,rot:rnd(0,TAU),vr:rnd(-10,10),add:false})}return true};
R.gravD=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';const pre=.78;
  if(q<pre){for(let i=0;i<4;i++){const t=((age*1.6+i/4)%1),rr=r*(1-ease(t))*.98+r*.06;c.strokeStyle=rgba(i%2?o.color:mix(o.color,'#ffffff',.35),(t*.8)*(q<.1?q/.1:1));c.lineWidth=1+t*2.5;c.beginPath();c.arc(o.x,o.y,rr,0,TAU);c.stroke()}
    const k=q/pre;glow(c,o.color,o.x,o.y,r*(.15+k*.2),.5+k*.4);glow(c,'#ffffff',o.x,o.y,r*.06+k*6,.5+k*.4);
    c.strokeStyle=rgba(o.color,.35);c.lineWidth=1;c.setLineDash([]);c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.stroke()}
  else{const e=(q-pre)/(1-pre);glow(c,'#ffffff',o.x,o.y,r*.5*(1-e)+6,1-e);c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),1-e);c.lineWidth=5*(1-e)+1;c.beginPath();c.arc(o.x,o.y,r*(.1+ease(e)*1),0,TAU);c.stroke();
    if(!o.popped){o.popped=true;sparks(o.x,o.y,mix(o.color,'#ffffff',.3),14,r*3)}}
};
// 닻 C: 사슬 투척 (사방으로 사슬이 뻗었다가 감겨 돌아옴 + 깊은 파문)
ALT.anchorC=(kind,o)=>{if(kind==='ring')return true;if(kind!=='impact')return false;add({k:'anchC',...o,dur:.65,rot:rnd(0,TAU)});slamDebris(o,true);return true};
R.anchC=(c,o,q)=>{const r=o.r,n=o.evo?8:6,ext=q<.3?ease(q/.3):1-easeIn((q-.3)/.7),fade=1-clamp((q-.6)/.4,0,1);
  const dk=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r);dk.addColorStop(0,`rgba(6,18,30,${.4*fade})`);dk.addColorStop(1,'rgba(6,18,30,0)');c.fillStyle=dk;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.fill();
  for(let i=0;i<n;i++){const a=o.rot+i/n*TAU,len=r*.95*ext,links=Math.floor(len/9);c.save();c.translate(o.x,o.y);c.rotate(a);
    for(let k=1;k<=links;k++){const x=k*9;c.strokeStyle=rgba(k%2?'#d8b48b':'#f0dcc0',.95*fade);c.lineWidth=2;c.beginPath();if(k%2)c.ellipse(x,0,5,2.6,0,0,TAU);else{c.moveTo(x-4,0);c.lineTo(x+4,0)}c.stroke()}
    if(len>8){c.fillStyle=rgba('#f0dcc0',fade);c.beginPath();c.moveTo(len+6,0);c.lineTo(len-2,-5);c.lineTo(len,0);c.lineTo(len-2,5);c.closePath();c.fill()}c.restore()}
  c.globalCompositeOperation='lighter';if(q<.15)glow(c,'#fff0ce',o.x,o.y,r*.45,(1-q/.15)*.7);
  if(q>.15&&q<.7){const s=ease((q-.15)/.55);c.strokeStyle=rgba('#8fd0ff',(1-s)*.8);c.lineWidth=4*(1-s)+1;c.beginPath();c.arc(o.x,o.y,r*(.3+s*.8),0,TAU);c.stroke()}
};
// 닻 D: 수압 폭발 (짙은 물기둥이 터지며 거품 고리와 물보라)
ALT.anchorD=(kind,o)=>{if(kind==='ring')return true;if(kind!=='impact')return false;add({k:'anchD',...o,dur:.8});
  const n=high()?30:12;for(let i=0;i<n;i++){const a=rnd(0,TAU),v=o.r*rnd(1.8,3.2);part({kind:'drop',x:o.x+Math.cos(a)*o.r*.2,y:o.y+Math.sin(a)*o.r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.6,3),drag:3.2})}return true};
R.anchD=(c,o,q,age)=>{const r=o.r,s=ease(q/.5),fade=1-easeIn(clamp((q-.25)/.75,0,1));
  const w=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*s);w.addColorStop(0,`rgba(20,60,90,${.35*fade})`);w.addColorStop(.8,`rgba(30,90,130,${.25*fade})`);w.addColorStop(1,'rgba(30,90,130,0)');c.fillStyle=w;c.beginPath();c.arc(o.x,o.y,r*s,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  // 물빛 일렁임
  const rand=srand(o.seed);c.strokeStyle=rgba('#9fdcff',.28*fade);c.lineWidth=1.2;for(let i=0;i<6;i++){const rr=r*s*(.25+rand()*.6),a0=rand()*TAU;c.beginPath();for(let k=0;k<=16;k++){const a=a0+k*.12,rad=rr*(1+.06*Math.sin(k*1.3+age*10));k?c.lineTo(o.x+Math.cos(a)*rad,o.y+Math.sin(a)*rad):c.moveTo(o.x+Math.cos(a)*rad,o.y+Math.sin(a)*rad)}c.stroke()}
  // 거품 고리: 작은 원들이 고리를 이룸
  const fr=r*s,cnt=high()?40:22;for(let i=0;i<cnt;i++){const a=i/cnt*TAU+rand()*.1,rr=fr*(1+(rand()-.5)*.06),sz=(1.5+rand()*3)*fade;c.fillStyle=rgba('#e8f7ff',.75*fade);c.beginPath();c.arc(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr,sz,0,TAU);c.fill()}
  if(q<.12)glow(c,'#dff4ff',o.x,o.y,r*.5,(1-q/.12)*.8);
};
// 파쇄 C: 암석 융기 (충격 지점 둘레로 바위 조각이 솟았다 가라앉음)
ALT.breakC=(kind,o)=>{if(kind!=='ring')return false;if(o.color==='#ffffff')return true;const rocks=[];const n=o.evo?14:11;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.15,.15),d=o.r*rnd(.45,.85);rocks.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,a,s:rnd(.8,1.3),dl:d/o.r*.12,pts:Array.from({length:5},(_,k)=>[Math.cos(k/5*TAU+rnd(-.3,.3))*rnd(.7,1),Math.sin(k/5*TAU+rnd(-.3,.3))*rnd(.7,1)])})}
  add({k:'breakC',...o,dur:.85,rocks});slamDebris(o,false);return true};
R.breakC=(c,o,q,age)=>{const r=o.r;
  const cr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.45);cr.addColorStop(0,`rgba(6,4,10,${.5*(1-q)})`);cr.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=cr;c.beginPath();c.arc(o.x,o.y,r*.45,0,TAU);c.fill();
  for(const rk of o.rocks){const t=age-rk.dl;if(t<0)continue;if(!rk.dust){rk.dust=true;part({kind:'smoke',x:rk.x,y:rk.y,vx:Math.cos(rk.a)*20,vy:Math.sin(rk.a)*20,life:.6,color:'#4a3e44',size:o.r*.06,grow:o.r*.14,drag:2,add:false})}const up=t<.1?ease(t/.1)*1.15:t<.18?1.15-(t-.1)/.08*.15:1,sink=clamp((t-.45)/.3,0,1),sc=up*(1-sink*.6)*rk.s*r*.14,al=1-sink;if(al<=0)continue;
    c.save();c.translate(rk.x,rk.y);c.rotate(rk.a);c.beginPath();rk.pts.forEach(([x,y],k)=>{k?c.lineTo(x*sc,y*sc*1.3):c.moveTo(x*sc,y*sc*1.3)});c.closePath();
    const rg=c.createLinearGradient(0,-sc,0,sc);rg.addColorStop(0,`rgba(92,82,94,${al})`);rg.addColorStop(1,`rgba(30,24,34,${al})`);c.fillStyle=rg;c.fill();c.strokeStyle=rgba(mix(o.color,'#ffffff',.3),.9*al);c.lineWidth=1.3;c.stroke();
    c.fillStyle=rgba(o.color,.35*al);c.beginPath();c.moveTo(rk.pts[0][0]*sc,rk.pts[0][1]*sc*1.3);c.lineTo(rk.pts[1][0]*sc,rk.pts[1][1]*sc*1.3);c.lineTo(0,0);c.closePath();c.fill();c.restore()}
  c.globalCompositeOperation='lighter';if(q<.1)glow(c,'#ffffff',o.x,o.y,r*.4,(1-q/.1)*.8);
  if(q<.35){const s=ease(q/.35);c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),1-q/.35);c.lineWidth=5*(1-s)+1;c.beginPath();c.arc(o.x,o.y,r*(.2+s*.9),0,TAU);c.stroke()}
};
// 파쇄 D: 중량 낙하 (위에서 내리꽂는 섬광 기둥 + 압축 고리 + 흙먼지 원)
ALT.breakD=(kind,o)=>{if(kind!=='ring')return false;if(o.color==='#ffffff')return true;add({k:'breakD',...o,dur:.8});return true};
R.breakD=(c,o,q,age)=>{const r=o.r,hit=.09;
  if(age<hit){const t=age/hit;c.globalCompositeOperation='lighter';const sz=r*(.9-t*.65);c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),.4+t*.6);c.lineWidth=2+t*2;c.beginPath();c.arc(o.x,o.y,sz,0,TAU);c.stroke();return}
  const e=(age-hit)/(o.dur-hit);
  if(!o.popped){o.popped=true;slamDebris(o,false);shake=Math.max(shake,11);for(let i=0;i<(high()?16:8);i++){const a=i/16*TAU;part({kind:'smoke',x:o.x+Math.cos(a)*r*.3,y:o.y+Math.sin(a)*r*.3,vx:Math.cos(a)*r*1.8,vy:Math.sin(a)*r*1.8,life:rnd(.55,.8),color:'#4a3e44',size:r*.12,grow:r*.3,drag:3.5,add:false})}}
  const cr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.5);cr.addColorStop(0,`rgba(6,4,10,${.55*(1-e)})`);cr.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=cr;c.beginPath();c.arc(o.x,o.y,r*.5,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';if(e<.12)glow(c,'#ffffff',o.x,o.y,r*.55,(1-e/.12));
  if(e<.45){const s=ease(e/.45);c.strokeStyle=rgba(o.color,(1-e/.45)*.4);c.lineWidth=24*(1-s)+2;c.beginPath();c.arc(o.x,o.y,r*(.15+s),0,TAU);c.stroke();c.strokeStyle=rgba('#ffffff',(1-e/.45));c.lineWidth=2.5;c.stroke()}
};
// 차원 검격 C: 회전검 (세 자루 칼날이 한 바퀴 돌며 원형 잔상)
ALT.bladeC=(kind,o)=>{if(kind!=='slash')return false;add({k:'bladeC',...o,dur:.45,dir:rnd(0,TAU),turn:Math.random()<.5?1:-1});return true};
R.bladeC=(c,o,q)=>{const r=o.r*.9,sp=ease(q/.7)*TAU*1.15*o.turn,fade=1-easeIn(clamp((q-.55)/.45,0,1));c.globalCompositeOperation='lighter';
  const disc=c.createRadialGradient(o.x,o.y,r*.5,o.x,o.y,r);disc.addColorStop(0,rgba(o.color,0));disc.addColorStop(.85,rgba(o.color,.14*fade));disc.addColorStop(1,rgba(o.color,0));c.fillStyle=disc;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.fill();
  for(let b=0;b<3;b++){const a=o.dir+sp+b*TAU/3;crescent(c,o.x,o.y,r*.74,a-1.1*o.turn,a,r*.42,o.color,.3*fade);for(let k=5;k>=0;k--){const aa=a-k*.09*o.turn;c.save();c.translate(o.x,o.y);c.rotate(aa);const al=(k?.16:.95)*fade;const g=c.createLinearGradient(r*.35,0,r,0);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba(k?o.color:mix(o.color,'#ffffff',.6),al));c.fillStyle=g;c.beginPath();c.moveTo(r*.3,-2.5);c.lineTo(r*.94,-6);c.lineTo(r*1.06,0);c.lineTo(r*.94,6);c.lineTo(r*.3,2.5);c.closePath();c.fill();c.restore()}}
  c.strokeStyle=rgba('#ffffff',.5*fade);c.lineWidth=1;c.beginPath();c.arc(o.x,o.y,r,0,TAU);c.stroke()};
// 차원 검격 D: 차원 균열 (영역을 가로지르는 직선 참격이 균열로 벌어졌다 닫힘)
ALT.bladeD=(kind,o)=>{if(kind!=='slash')return false;const n=o.evo?6:4,cuts=[];const base=rnd(0,Math.PI);for(let i=0;i<n;i++){const a=base+i*Math.PI/n+rnd(-.2,.2),off=rnd(-.35,.35)*o.r,L=Math.sqrt(Math.max(0,o.r*o.r-off*off))*1.05;cuts.push({a,off,L,dl:i*.035})}add({k:'bladeD',...o,dur:.55,cuts});return true};
R.bladeD=(c,o,q,age)=>{for(const k of o.cuts){const t=(age-k.dl)/(o.dur-.12);if(t<0||t>1)continue;const nx=-Math.sin(k.a),ny=Math.cos(k.a),cx=o.x+nx*k.off,cy=o.y+ny*k.off,dx=Math.cos(k.a),dy=Math.sin(k.a);
    const draw=ease(t/.16),L=k.L*draw,open=t<.16?0:t<.4?ease((t-.16)/.24):1-easeIn((t-.4)/.6),W=(o.r*.09)*open,fade=t<.8?1:1-(t-.8)/.2;
    const x1=cx-dx*k.L,y1=cy-dy*k.L,x2=x1+dx*2*L,y2=y1+dy*2*L;
    // 균열 내부(어두운 틈)
    if(W>.3){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(6,2,14,${.9*fade})`;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2+nx*W,(y1+y2)/2+ny*W,x2,y2);c.quadraticCurveTo((x1+x2)/2-nx*W,(y1+y2)/2-ny*W,x1,y1);c.fill()}
    c.globalCompositeOperation='lighter';c.strokeStyle=rgba(o.color,.35*fade);c.lineWidth=6+W;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.strokeStyle=rgba(mix(o.color,'#ffffff',.7),fade);c.lineWidth=1.4;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo((x1+x2)/2+nx*W,(y1+y2)/2+ny*W,x2,y2);c.quadraticCurveTo((x1+x2)/2-nx*W,(y1+y2)/2-ny*W,x1,y1);c.stroke();
    if(t<.2)glow(c,'#ffffff',x2,y2,8,1)}};

/* ---------- 3차 손질 (사용자 선택 반영 + 타격감) ---------- */
// 짧은 멈춤: 무거운 타격에만, 0.45초에 한 번 이하
function hitStopFx(ms){const F=window.AIU_COMBAT_FX;if(!F)return;const t=performance.now();if(t-(SK.lastStop||0)<450)return;SK.lastStop=t;F.stopUntil=Math.max(F.stopUntil||0,t+ms)}
// 맞은 적 표시: 흰 번쩍임 + 작은 고리 + 튀는 불꽃
function hitOne(e,col){add({k:'hit',x:e.x,y:e.y,r:e.r||10,color:col,dur:.18,ref:e});if(high())sparks(e.x,e.y,mix(col,'#ffffff',.45),3,170,{life:.7,size:1.4})}
function hitMarks(x,y,r,col,max=12){let n=0;for(const e of enemies){if(n>=max)break;if(!(e.hp>0))continue;if(Math.hypot(e.x-x,e.y-y)<r+(e.r||10)){n++;hitOne(e,col)}}}
function lineMarks(x1,y1,x2,y2,col,w=18,max=8){const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;let n=0;for(const e of enemies){if(n>=max)break;if(!(e.hp>0))continue;const t=clamp(((e.x-x1)*dx+(e.y-y1)*dy)/L2,0,1),px=x1+dx*t,py=y1+dy*t;if(Math.hypot(e.x-px,e.y-py)<w+(e.r||10)){n++;hitOne(e,col)}}}
R.hit=(c,o,q)=>{const e=o.ref,x=e&&e.hp>0?e.x:o.x,y=e&&e.hp>0?e.y:o.y;c.globalCompositeOperation='lighter';glow(c,'#ffffff',x,y,o.r*1.8,(1-q)*.8);c.strokeStyle=rgba(mix(o.color,'#ffffff',.3),1-q);c.lineWidth=1.6;c.beginPath();c.arc(x,y,o.r*(1+q),0,TAU);c.stroke()};
SK.marks=(kind,w,o)=>{const col=o.color;
  if(kind==='beam'){lineMarks(o.x,o.y,o.x2,o.y2,col);return}
  if(kind==='line'){const e=enemies.find(e=>e.hp>0&&Math.hypot(e.x-o.x2,e.y-o.y2)<(e.r||10)+4);if(e)hitOne(e,col);return}
  if(['ring','pulse','impact','ice','slash','vortex','fire'].includes(kind)&&o.r>0)hitMarks(o.x,o.y,o.r,col);
  if(w==='break'||kind==='impact')hitStopFx(38);else if(w==='anchor')hitStopFx(30)};

// 화염탄 C: 날아가는 불덩이 (포물선, 일렁이는 불꽃 핵, 불꼬리, 발사 섬광)
R.fireC=((orig)=>(c,o,q,age)=>{const fly=o.small?0:.17;
  if(age<fly){const t=age/fly,arc=Math.sin(t*Math.PI)*Math.min(26,Math.hypot(o.x-o.sx,o.y-o.sy)*.18),fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t-arc;
    if(!o.launched){o.launched=true;part({kind:'blob',x:o.sx,y:o.sy,vx:0,vy:0,life:.14,color:'#ffb35c',size:8,grow:14});sparks(o.sx,o.sy,'#ffc278',4,140,{dir:Math.atan2(o.y-o.sy,o.x-o.sx),spread:.9,life:.6})}
    const n=high()?3:1;for(let i=0;i<n;i++)part({kind:'fire2',x:fx+rnd(-2,2),y:fy+rnd(-2,2),vx:rnd(-12,12),vy:rnd(-22,-6),life:rnd(.18,.3),size:3,grow:7,drag:2,add:true});
    if(Math.random()<.35)part({kind:'smoke',x:fx,y:fy,vx:0,vy:-10,life:.4,color:'#3a2c2a',size:3,grow:9,drag:1,add:false});
    c.globalCompositeOperation='lighter';for(let i=0;i<3;i++)glow(c,i?'#ff7a2a':'#ffc46b',fx+rnd(-1.5,1.5),fy+rnd(-1.5,1.5),(i?12:9)*(1+.15*Math.sin(age*60+i)),.9);glow(c,'#fff4d6',fx,fy,4.5,1);return}
  if(!o.hitDone){o.hitDone=true;hitStopFx(20)}
  return orig(c,o,q,age-(fly-.13>0?fly-.13:0))})(R.fireC);

// 빙결 C 개선: 바닥은 D안의 냉기 띠, 결정은 두 면 음영과 반짝임, 부서질 때 안개와 파편
R.iceC=(c,o,q,age)=>{const r=o.r,s=ease(q/.45),fade=1-easeIn(clamp((q-.35)/.65,0,1));
  c.globalCompositeOperation='lighter';
  const band=c.createRadialGradient(o.x,o.y,r*s*.65,o.x,o.y,r*s);band.addColorStop(0,rgba(o.color,0));band.addColorStop(.8,rgba('#dff8ff',.3*fade));band.addColorStop(1,rgba(o.color,0));c.fillStyle=band;c.beginPath();c.arc(o.x,o.y,r*s,0,TAU);c.fill();
  c.strokeStyle=rgba('#ffffff',.55*fade);c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,r*s*.97,0,TAU);c.stroke();
  if(q<.2)glow(c,'#e9fbff',o.x,o.y,r*.45,(1-q/.2)*.55);
  c.globalCompositeOperation='source-over';
  for(const pt of o.pts){const t0=pt.d*.16,lt=(age-t0)/.14;if(lt<0)continue;const brk=.55+pt.d*.1;
    if(age>brk){if(!pt.done){pt.done=true;for(let i=0;i<(high()?8:3);i++){const a=rnd(0,TAU),v=rnd(50,130);part({kind:'ishard',x:pt.x,y:pt.y-10*pt.s,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,life:rnd(.3,.55),color:'#e8fbff',size:rnd(2.5,4.5)*pt.s,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}
        part({kind:'smoke',x:pt.x,y:pt.y-6,vx:0,vy:-12,life:.5,color:'#cfefff',size:6*pt.s,grow:16*pt.s,drag:1,add:true});part({kind:'blob',x:pt.x,y:pt.y-8,vx:0,vy:0,life:.12,color:'#e9fbff',size:8,grow:10})}continue}
    const grow=lt<1?ease(lt)*1.15:lt<1.6?1.15-(lt-1)/.6*.15:1;
    // 바닥 서리 자국
    const bg=c.createRadialGradient(pt.x,pt.y,0,pt.x,pt.y,14*pt.s);bg.addColorStop(0,'rgba(220,248,255,.35)');bg.addColorStop(1,'rgba(220,248,255,0)');c.fillStyle=bg;c.beginPath();c.ellipse(pt.x,pt.y,14*pt.s,7*pt.s,0,0,TAU);c.fill();
    crystal2(c,pt.x,pt.y,26*pt.s*grow,pt.rot);
    if(lt>1&&((age*7+pt.d*5)%1)<.12){c.globalCompositeOperation='lighter';star(c,pt.x+4*pt.s,pt.y-22*pt.s*grow,5,'#ffffff',.9);c.globalCompositeOperation='source-over'}}
};
function star(c,x,y,s,col,a){c.fillStyle=rgba(col,a);c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.18,y-s*.18);c.lineTo(x+s,y);c.lineTo(x+s*.18,y+s*.18);c.lineTo(x,y+s);c.lineTo(x-s*.18,y+s*.18);c.lineTo(x-s,y);c.lineTo(x-s*.18,y-s*.18);c.closePath();c.fill()}
function crystal2(c,x,y,h,rot){c.save();c.translate(x,y);for(const[a,sc]of[[rot-.5,.62],[rot+.55,.55],[rot,1]]){c.save();c.rotate(a);const H=h*sc,W=H*.22;
  // 왼쪽 면(어두움)
  let g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,'rgba(40,120,160,.85)');g.addColorStop(1,'rgba(170,230,250,.9)');c.fillStyle=g;c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H*.72);c.lineTo(0,-H);c.lineTo(0,0);c.closePath();c.fill();
  // 오른쪽 면(밝음)
  g=c.createLinearGradient(0,0,0,-H);g.addColorStop(0,'rgba(120,210,240,.85)');g.addColorStop(1,'rgba(245,253,255,.98)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(0,-H);c.lineTo(W,-H*.72);c.lineTo(W,0);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.9;c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H*.72);c.lineTo(0,-H);c.lineTo(W,-H*.72);c.lineTo(W,0);c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.beginPath();c.moveTo(W*.45,-H*.1);c.lineTo(W*.45,-H*.7);c.stroke();c.restore()}c.restore()}

// 중력 합본: 1차의 검은 핵과 나선 팔 + D안의 오그라드는 고리, 마지막에 안으로 터짐
ALT.gravityM=(kind,o)=>{if(kind==='ring')return true;if(kind!=='vortex')return false;add({k:'gravM',...o,dur:.95});
  for(let i=0;i<(high()?16:7);i++){const a=rnd(0,TAU),d=o.r*rnd(.75,1.05);part({kind:'chunk',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)-Math.sin(a)*.6)*d*1.5,vy:(-Math.sin(a)+Math.cos(a)*.6)*d*1.5,life:rnd(.5,.7),color:mix(o.color,'#1a1428',.4),size:rnd(2,3.5),drag:.3,rot:rnd(0,TAU),vr:rnd(-10,10),add:false})}return true};
R.gravM=(c,o,q,age)=>{const r=o.r,pre=.78,on=ease(q/.18),k=clamp(q/pre,0,1),spin=age*6.5;
  if(q<pre){const coreR=r*(.5-.18*k)*on;const core=c.createRadialGradient(o.x,o.y,0,o.x,o.y,coreR);core.addColorStop(0,'rgba(3,1,8,.92)');core.addColorStop(.55,rgba(mix(o.color,'#120a22',.75),.6));core.addColorStop(1,rgba(o.color,0));c.fillStyle=core;c.beginPath();c.arc(o.x,o.y,coreR,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';c.lineCap='round';
    const arms=o.evo?5:4;for(let i=0;i<arms;i++){const base=i/arms*TAU+spin;c.beginPath();for(let s=0;s<=24;s++){const t=s/24,rr=r*(1-t)*on*(1-.25*k)+r*.05,a=base+t*3.2;const x=o.x+Math.cos(a)*rr,y=o.y+Math.sin(a)*rr;s?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=rgba(mix(o.color,'#ffffff',.2),.5);c.lineWidth=2;c.stroke()}
    for(let i=0;i<3;i++){const t=((age*1.5+i/3)%1),rr=r*(1-ease(t))*.98+r*.05;c.strokeStyle=rgba(i%2?o.color:mix(o.color,'#ffffff',.4),t*.75*on);c.lineWidth=1+t*2.2;c.beginPath();c.arc(o.x,o.y,rr,0,TAU);c.stroke()}
    glow(c,'#ffffff',o.x,o.y,4+k*7,.4+k*.5);
    if(Math.random()<.7){const a=rnd(0,TAU),d=r*rnd(.8,1.05),tg=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(tg)*.8-Math.cos(a))*d*2.6,vy:(Math.sin(tg)*.8-Math.sin(a))*d*2.6,life:.28,color:mix(o.color,'#ffffff',.3),size:1.3,drag:2})}}
  else{const e=(q-pre)/(1-pre);if(!o.popped){o.popped=true;sparks(o.x,o.y,mix(o.color,'#ffffff',.3),16,r*3.2);hitStopFx(28);shake=Math.max(shake,7)}
    c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x,o.y,r*.45*(1-e)+5,1-e);glow(c,o.color,o.x,o.y,r*.8*(1-e),.5*(1-e));
    c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),1-e);c.lineWidth=5*(1-e)+1;c.beginPath();c.arc(o.x,o.y,r*(.1+ease(e)*1.05),0,TAU);c.stroke()}
};

// 파쇄 D 강화: 내리꽂는 압력선 + 섬광 + 세 겹 충격파 + 그림자 파문 + 바위 파편 + 흙먼지 + 남는 열기
R.breakD=(c,o,q,age)=>{const r=o.r,hit=.1;c.lineCap='round';
  if(age<hit){const t=age/hit;c.globalCompositeOperation='lighter';const sz=r*(.9-t*.65);c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),.4+t*.6);c.lineWidth=2+t*2;c.beginPath();c.arc(o.x,o.y,sz,0,TAU);c.stroke();
    for(let i=0;i<10;i++){const a=i/10*TAU+o.seed%7,r1=r*(1.1-t*.8),r2=r1-r*.22*(1-t*.4);c.strokeStyle=rgba('#ffffff',.25+t*.6);c.lineWidth=1.4;c.beginPath();c.moveTo(o.x+Math.cos(a)*r1,o.y+Math.sin(a)*r1);c.lineTo(o.x+Math.cos(a)*Math.max(4,r2),o.y+Math.sin(a)*Math.max(4,r2));c.stroke()}return}
  const e=(age-hit)/(o.dur-hit);
  if(!o.popped){o.popped=true;slamDebris(o,false);slamDebris(o,false);shake=Math.max(shake,13);hitStopFx(45);
    for(let i=0;i<(high()?18:8);i++){const a=i/18*TAU+rnd(-.1,.1);part({kind:'smoke',x:o.x+Math.cos(a)*r*.3,y:o.y+Math.sin(a)*r*.3,vx:Math.cos(a)*r*2,vy:Math.sin(a)*r*2,life:rnd(.6,.9),color:'#4a3e44',size:r*.12,grow:r*.32,drag:3.5,add:false})}
    sparks(o.x,o.y,'#fff0e0',14,r*4,{life:.8,size:1.8})}
  // 그림자 파문 (어두운 띠가 천천히 번짐)
  const sh=ease(e/.8),sr=r*(.3+sh*1.05);const sg=c.createRadialGradient(o.x,o.y,sr*.8,o.x,o.y,sr);sg.addColorStop(0,'rgba(6,4,10,0)');sg.addColorStop(.7,`rgba(6,4,10,${.35*(1-e)})`);sg.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=sg;c.beginPath();c.arc(o.x,o.y,sr,0,TAU);c.fill();
  const cr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*.5);cr.addColorStop(0,`rgba(6,4,10,${.6*(1-e)})`);cr.addColorStop(1,'rgba(6,4,10,0)');c.fillStyle=cr;c.beginPath();c.arc(o.x,o.y,r*.5,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';
  if(e<.12)glow(c,'#ffffff',o.x,o.y,r*.65,(1-e/.12));
  if(e<.45){const s=ease(e/.45);c.strokeStyle=rgba(o.color,(1-e/.45)*.45);c.lineWidth=26*(1-s)+2;c.beginPath();c.arc(o.x,o.y,r*(.15+s),0,TAU);c.stroke();c.strokeStyle=rgba('#ffffff',(1-e/.45));c.lineWidth=2.6;c.stroke()}
  for(const[d,w]of[[.08,2],[.18,1.2]]){if(e<d||e>d+.5)continue;const s=ease((e-d)/.5);c.strokeStyle=rgba(mix(o.color,'#ffffff',.3),(1-(e-d)/.5)*.7);c.lineWidth=w;c.beginPath();c.arc(o.x,o.y,r*(.15+s*1.15),0,TAU);c.stroke()}
  // 패인 자리의 열기
  const rand=srand(o.seed);for(let i=0;i<7;i++){const a=rand()*TAU,d=r*rand()*.35;glow(c,mix(o.color,'#ff8a5a',.5),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,5,.6*(1-e)*(.6+.4*Math.sin(age*10+i)))}
};

// 차원 검격 D 다듬기: 살짝 휜 렌즈 모양 균열이 차례로 열렸다 닫히고, 닫힌 자리엔 빛 가루
ALT.bladeD=(kind,o)=>{if(kind!=='slash')return false;const n=o.evo?5:3,cuts=[],base=rnd(0,Math.PI),offs=[-.42,0,.42,-.2,.2].slice(0,n).sort(()=>Math.random()-.5);for(let i=0;i<n;i++){const a=base+i*.55+rnd(-.12,.12),off=offs[i]*o.r,L=Math.sqrt(Math.max(0,o.r*o.r-off*off))*rnd(.8,1),bend=rnd(-.12,.12)*L;cuts.push({a,off,L,bend,dl:i*.05})}add({k:'bladeD',...o,dur:.6,cuts});return true};
R.bladeD=(c,o,q,age)=>{for(const k of o.cuts){const t=(age-k.dl)/.48;if(t<0||t>1)continue;const nx=-Math.sin(k.a),ny=Math.cos(k.a),dx=Math.cos(k.a),dy=Math.sin(k.a),cx=o.x+nx*k.off,cy=o.y+ny*k.off;
    const x1=cx-dx*k.L,y1=cy-dy*k.L,x2=cx+dx*k.L,y2=cy+dy*k.L,mx=cx+nx*k.bend,my=cy+ny*k.bend;
    const draw=ease(t/.14),open=t<.14?0:t<.38?ease((t-.14)/.24):1-easeIn((t-.38)/.62),W=o.r*.045*open,fade=t<.75?1:1-(t-.75)/.25;
    if(t<.14){// 그어지는 순간: 끝을 따라가는 빛
      const ex=x1+(x2-x1)*draw,ey=y1+(y2-y1)*draw;c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',.95);c.lineWidth=1.6;c.beginPath();c.moveTo(x1,y1);c.lineTo(ex,ey);c.stroke();glow(c,'#ffffff',ex,ey,10,1);continue}
    if(!k.burst){k.burst=true;for(let i=0;i<(high()?8:3);i++){const s=Math.random(),px=x1+(x2-x1)*s,py=y1+(y2-y1)*s,sg=Math.random()<.5?1:-1;part({kind:'spark',x:px,y:py,vx:nx*sg*rnd(60,140),vy:ny*sg*rnd(60,140),life:.3,color:mix(o.color,'#ffffff',.4),size:1.3,drag:4})}}
    const lens=(w)=>{c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(mx+nx*w*2,my+ny*w*2,x2,y2);c.quadraticCurveTo(mx-nx*w*2,my-ny*w*2,x1,y1);c.closePath()};
    if(W>.4){c.globalCompositeOperation='source-over';const g=c.createLinearGradient(mx+nx*W*2,my+ny*W*2,mx-nx*W*2,my-ny*W*2);g.addColorStop(0,`rgba(40,14,70,${.9*fade})`);g.addColorStop(.5,`rgba(4,1,10,${.95*fade})`);g.addColorStop(1,`rgba(40,14,70,${.9*fade})`);lens(W);c.fillStyle=g;c.fill()}
    c.globalCompositeOperation='lighter';lens(W+2);c.strokeStyle=rgba(o.color,.4*fade);c.lineWidth=5;c.stroke();lens(W);c.strokeStyle=rgba(mix(o.color,'#ffffff',.65),.95*fade);c.lineWidth=1.3;c.stroke();
    if(open<.3&&t>.5&&Math.random()<.35){const s=Math.random();part({kind:'mote',x:x1+(x2-x1)*s,y:y1+(y2-y1)*s,vx:rnd(-6,6),vy:rnd(-20,-6),life:.5,color:o.color,size:1.4,drag:1})}}};

// 광휘 C: 새벽빛 파동 (선명한 앞머리와 부드러운 꼬리, 바깥으로 쓸려 가는 빛 먼지, 중심의 회복 빛)
ALT.haloC=(kind,o)=>{if(kind!=='ring')return false;if(o.color==='#ffffff')return true;add({k:'haloC',...o,dur:.8});
  for(let i=0;i<(high()?22:9);i++){const a=rnd(0,TAU),d=rnd(.1,.4)*o.r,v=o.r*rnd(1.4,2.2);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.45,.7),color:'#ffe9b0',size:rnd(1.2,2.2),drag:3})}
  for(let i=0;i<(high()?8:4);i++)part({kind:'mote',x:o.x+rnd(-10,10),y:o.y+rnd(-6,10),vx:rnd(-6,6),vy:rnd(-60,-30),life:rnd(.6,.9),color:'#d9ffcf',size:rnd(1.4,2.2),drag:.8});return true};
R.haloC=(c,o,q,age)=>{const r=o.r,s=ease(q/.55),fade=1-easeIn(clamp((q-.3)/.7,0,1)),R0=r*s;c.globalCompositeOperation='lighter';
  const band=c.createRadialGradient(o.x,o.y,R0*.45,o.x,o.y,R0);band.addColorStop(0,'rgba(255,230,170,0)');band.addColorStop(.85,`rgba(255,226,150,${.28*fade})`);band.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=band;c.beginPath();c.arc(o.x,o.y,R0,0,TAU);c.fill();
  c.strokeStyle=rgba('#fff6dc',.95*fade);c.lineWidth=2.2;c.beginPath();c.arc(o.x,o.y,R0*.97,0,TAU);c.stroke();
  glow(c,'#ffe7a6',o.x,o.y,r*.35*(1-q*.5),.5*fade);glow(c,'#c9ffd0',o.x,o.y-4,14,.5*fade)};
// 광휘 D: 광륜 (태양 같은 중심 빛, 두 겹 금빛 고리, 바깥으로 도는 별빛 섬광)
ALT.haloD=(kind,o)=>{if(kind!=='ring')return false;if(o.color==='#ffffff')return true;add({k:'haloD',...o,dur:.85,rot:rnd(0,TAU)});return true};
R.haloD=(c,o,q,age)=>{const r=o.r,fade=1-easeIn(clamp((q-.35)/.65,0,1));c.globalCompositeOperation='lighter';
  glow(c,'#ffe7a6',o.x,o.y,r*(.3+.2*ease(q/.3)),.6*fade);glow(c,'#ffffff',o.x,o.y,10,.8*fade);
  for(let i=0;i<16;i++){const a=o.rot+i/16*TAU+age*.6,l=r*(.18+.1*(i%2))*(1+.3*ease(q/.3));c.strokeStyle=rgba('#fff1c8',.35*fade);c.lineWidth=1.2;c.beginPath();c.moveTo(o.x+Math.cos(a)*10,o.y+Math.sin(a)*10);c.lineTo(o.x+Math.cos(a)*l,o.y+Math.sin(a)*l);c.stroke()}
  for(const[sp,w,al]of[[.45,2.2,.9],[.65,1.2,.6]]){const s=ease(q/sp);c.strokeStyle=rgba('#ffe39a',al*fade);c.lineWidth=w;c.beginPath();c.arc(o.x,o.y,r*s,0,TAU);c.stroke()}
  for(let i=0;i<6;i++){const a=o.rot+i/6*TAU+age*1.4,d=r*ease(q/.55)*.92;star(c,o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,7+3*Math.sin(age*20+i),'#fff7e0',.95*fade)}};

})();
