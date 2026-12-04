/* AIU 스킬 연출 모듈 v4 (2단계 확정본)
   구조
   - effect(kind,...) 를 감싸서, 무기 컨텍스트(vfxWeaponContext)가 있는 스킬 효과만 이 모듈이 그린다.
     데미지/판정은 본체가 이미 끝낸 뒤라 화면 연출만 바뀐다. 실패하면 본체 연출로 되돌린다.
   - draw 를 감싸서 본체 그림 위에 월드 좌표로 그린다. update 를 감싸서 게임 시간(히트스톱 반영)으로 흐른다.
   - 화염방사(p.flameStream)는 본체 draw 동안만 숨기고 입자 불꽃으로 다시 그린다.
   원칙 (2026-12-04 사용자 피드백)
   - 원형 테두리 선을 쓰지 않는다. 퍼지는 느낌은 부드러운 빛 띠, 입자, 바닥 질감으로 낸다.
   - 파동 스킬(빙결, 광휘, 탐지, 반향)은 물결처럼 번지는 띠로, 강타 스킬(파쇄, 닻, 방패)은 부서지며 튀는 파편으로.
   - 휴대폰 성능: 입자마다 그라데이션을 새로 만들지 않고 미리 만든 그림(스프라이트)만 찍는다.
   SK.v[무기id] = 'B'(신규) / 'off'(기존). 퓨전은 SK.v._fusion. */
(()=>{
if(typeof effect!=='function'||typeof draw!=='function'||typeof update!=='function')return;
const SK={v:{_fusion:'B'},list:[],parts:[],clock:0,flameAcc:0,stats:{},lastStop:0};
for(const id of Object.keys(typeof WEAPONS==='object'?WEAPONS:{}))SK.v[id]='B';
window.AIU_SKILL_FX=SK;
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>1-Math.pow(1-clamp(t,0,1),3);
const easeIn=t=>{t=clamp(t,0,1);return t*t};
const rnd=(a,b)=>a+Math.random()*(b-a);
const high=()=>{try{return visual.quality!=='low'}catch(_){return true}};
function srand(seed){let s=seed>>>0||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}

/* ---------- 색과 미리 만든 그림 ---------- */
function hex(c){if(typeof c!=='string')return[255,255,255];let h=c.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h.slice(0,6),16);if(!Number.isFinite(n))return[255,255,255];return[(n>>16)&255,(n>>8)&255,n&255]}
const rgba=(c,a)=>{const[r,g,b]=hex(c);return`rgba(${r},${g},${b},${clamp(a,0,1)})`};
const mix=(c1,c2,t)=>{const a=hex(c1),b=hex(c2);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const cache=new Map();
function mk(key,size,fn){let s=cache.get(key);if(s)return s;if(cache.size>120)cache.clear();s=document.createElement('canvas');s.width=s.height=size;fn(s.getContext('2d'),size);cache.set(key,s);return s}
// 빛 번짐(가운데 흰빛)
const sGlow=c=>mk('g'+c,64,(g,S)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(mix(c,'#ffffff',.55),1));r.addColorStop(.25,rgba(c,.75));r.addColorStop(.6,rgba(c,.18));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,S,S)});
// 부드러운 덩이(연기, 그림자용, 흰 핵 없음)
const sSoft=c=>mk('s'+c,64,(g,S)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,1));r.addColorStop(.5,rgba(c,.45));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,S,S)});
function glow(c,col,x,y,rad,a){if(a<=.01||rad<=0)return;c.globalAlpha=clamp(a,0,1);c.drawImage(sGlow(col),x-rad,y-rad,rad*2,rad*2)}
function soft(c,col,x,y,rad,a){if(a<=.01||rad<=0)return;c.globalAlpha=clamp(a,0,1);c.drawImage(sSoft(col),x-rad,y-rad,rad*2,rad*2)}
// 물결 띠: 선 없이 바깥쪽이 밝고 안쪽으로 흐려지는 고리 (R 반지름, w 두께)
function band(c,x,y,R,w,col,a,inner=0){if(a<=.01||R<=1)return;const r0=Math.max(0,R-w);const g=c.createRadialGradient(x,y,r0,x,y,R+w*.25);g.addColorStop(0,rgba(col,inner*a));g.addColorStop(.72,rgba(col,a));g.addColorStop(1,rgba(col,0));c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(x,y,R+w*.25,0,TAU);c.fill()}
// 서리 무늬(가운데서 바깥으로 뻗는 얼음 가지), 가장자리는 부드럽게 사라짐
const sFrost=()=>mk('frost',256,(g,S)=>{const C=S/2,rand=srand(7);g.lineCap='round';
  for(let i=0;i<30;i++){let a=i/30*TAU+rand()*.12,x=C+Math.cos(a)*6,y=C+Math.sin(a)*6,len=C*(.55+rand()*.42),step=6;g.strokeStyle=`rgba(235,250,255,${.3+rand()*.25})`;g.lineWidth=.6+rand()*.6;g.beginPath();g.moveTo(x,y);
    for(let d=0;d<len;d+=step){a+=(rand()-.5)*.25;x+=Math.cos(a)*step;y+=Math.sin(a)*step;g.lineTo(x,y);if(rand()<.35){const s=rand()<.5?1:-1,bl=4+rand()*9;g.moveTo(x,y);g.lineTo(x+Math.cos(a+s*.9)*bl,y+Math.sin(a+s*.9)*bl);g.moveTo(x,y)}}g.stroke()}
  for(let i=0;i<140;i++){const a=rand()*TAU,d=rand()*C*.95;g.fillStyle=`rgba(255,255,255,${.2+rand()*.5})`;g.fillRect(C+Math.cos(a)*d,C+Math.sin(a)*d,1.2,1.2)}
  g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(C,C,0,C,C,C);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.7,'rgba(0,0,0,.85)');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,S,S)});

// 첫 사용 때 끊기지 않게 서리 무늬와 자주 쓰는 빛을 미리 만들어 둔다
setTimeout(()=>{try{sFrost();sTongue(0);sTongue(1);['#ffffff','#ff7a2a','#ffc46b','#e9fbff','#ffe7a6'].forEach(sGlow);['#050308','#4a4048','#2e2422'].forEach(sSoft)}catch(_){}},1500);

/* ---------- 입자 ---------- */
function part(o){const cap=high()?520:180;if(SK.parts.length>=cap)return;SK.parts.push({t0:SK.clock,drag:3,grow:0,size:2,add:true,...o})}
function sparks(x,y,col,n,sp,o={}){if(!high())n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=(o.dir??0)+(o.spread??TAU)*(Math.random()-.5),v=sp*rnd(.45,1);part({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.18,.38)*(o.life||1),color:col,size:o.size||1.6,drag:o.drag??4})}}
function rockShape(){return Array.from({length:6},(_,k)=>{const a=k/6*TAU+rnd(-.25,.25),d=rnd(.65,1);return[Math.cos(a)*d,Math.sin(a)*d]})}
// 바위 파편: 공중으로 솟았다 떨어지는 느낌(그림자 + 높이), 회전
function rocks(x,y,r,col,n,power=1){if(!high())n=Math.ceil(n*.5);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=r*rnd(1.2,2.6)*power;part({kind:'rock',x:x+Math.cos(a)*r*.15,y:y+Math.sin(a)*r*.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.8),size:rnd(4.5,9)*power,hmax:rnd(18,40)*power,drag:2.4,rot:rnd(0,TAU),vr:rnd(-12,12),shape:rockShape(),color:col,add:false})}}
function dust(x,y,r,n,col='#4a4048'){if(!high())n=Math.ceil(n*.5);for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.2,.2);part({kind:'smoke',x:x+Math.cos(a)*r*.3,y:y+Math.sin(a)*r*.3,vx:Math.cos(a)*r*rnd(1.4,2.2),vy:Math.sin(a)*r*rnd(1.4,2.2),life:rnd(.6,.9),color:col,size:r*.1,grow:r*.28,drag:3.2,add:false})}}

/* ---------- 무기 고르기 ---------- */
function weaponOf(id){if(!id)return null;if(WEAPONS[id])return id;const f=(typeof FUSIONS!=='undefined'&&FUSIONS[id])||(typeof EXTENDED_FUSIONS!=='undefined'&&EXTENDED_FUSIONS[id])||(typeof TRIPLE_FUSIONS!=='undefined'&&TRIPLE_FUSIONS[id]);return f&&WEAPONS[f.a]?f.a:null}
function enabled(id){if(!id)return false;if(WEAPONS[id])return SK.v[id]!=='off';return weaponOf(id)?SK.v._fusion!=='off':false}
const SECONDARY=['#ffffff','#fff0ce','#e7c8ff','#d8b4fe','#f1e6ff','#e8dbff','#dffaff'];

/* ---------- 타격감 ---------- */
function hitStopFx(ms){const F=window.AIU_COMBAT_FX;if(!F)return;const t=performance.now();if(t-SK.lastStop<450)return;SK.lastStop=t;F.stopUntil=Math.max(F.stopUntil||0,t+ms)}
function hitOne(e,col){add({k:'hit',x:e.x,y:e.y,r:e.r||10,color:col,dur:.16,ref:e});if(high())sparks(e.x,e.y,mix(col,'#ffffff',.45),2,160,{life:.7,size:1.3})}
function hitMarks(x,y,r,col,max=10){let n=0;for(const e of enemies){if(n>=max)break;if(!(e.hp>0))continue;if(Math.hypot(e.x-x,e.y-y)<r+(e.r||10)){n++;hitOne(e,col)}}}
function lineMarks(x1,y1,x2,y2,col,w=18,max=8){const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;let n=0;for(const e of enemies){if(n>=max)break;if(!(e.hp>0))continue;const t=clamp(((e.x-x1)*dx+(e.y-y1)*dy)/L2,0,1);if(Math.hypot(e.x-(x1+dx*t),e.y-(y1+dy*t))<w+(e.r||10)){n++;hitOne(e,col)}}}

/* ---------- effect 가로채기 ---------- */
const origEffect=effect;
effect=function(kind,x,y,r,color,extra={}){
  const id=typeof vfxWeaponContext!=='undefined'?vfxWeaponContext:null;
  if(!enabled(id)||!['beam','line','ring','pulse','impact','fire','ice','slash','vortex'].includes(kind))return origEffect.apply(this,arguments);
  try{
    const w=weaponOf(id),evo=!!(p?.evolved?.[id]||p?.awakened?.[id]||(!WEAPONS[id]&&p?.fusions?.[id]));
    const lv=p?.weapons?.[id]||p?.fusions?.[id]||1,t=evo&&(WEAPONS[id]?true:!!p?.awakened?.[id])?3:!WEAPONS[id]?2:lv>=7?2:lv>=4?1:0;
    const o={t,x,y,r:r||0,color:color||WEAPONS[w]?.color||'#ffffff',x2:extra.x2,y2:extra.y2,evo,id,fusion:!WEAPONS[id],sec:SECONDARY.includes(color)};
    spawn(kind,w,o);
    if(!o.sec){
      if(kind==='beam')lineMarks(x,y,o.x2,o.y2,o.color);
      else if(kind==='line'){const e=enemies.find(e=>e.hp>0&&Math.hypot(e.x-o.x2,e.y-o.y2)<(e.r||10)+4);if(e)hitOne(e,o.color)}
      else if(o.r>0&&kind!=='fire')hitMarks(x,y,o.r,o.color);
    }
    if(kind!=='line'&&kind!=='beam')shake=Math.max(shake,Math.min(w==='break'||w==='anchor'||kind==='impact'?10:5,(r||0)/24));
  }catch(err){console.warn('skillfx',err);return origEffect.apply(this,arguments)}
};
function add(o){SK.stats[o.k]=(SK.stats[o.k]||0)+1;if(SK.list.length<200)SK.list.push({t0:SK.clock,seed:(Math.random()*1e9)|0,...o})}

function spawn(kind,w,o){
  const {x,y,r,color:c}=o;
  if(o.sec){ // 보조 흰 고리(추가 타격 표시): 얇은 띠로만
    if(w==='gravity')return; add({k:'echo2',...o,dur:.5,delay:.06});return}
  if(kind==='beam'){add({k:'beam',...o,dur:.38});const a=Math.atan2(o.y2-y,o.x2-x);sparks(o.x2,o.y2,c,[2,4,7,10][o.t],240,{dir:a+Math.PI,spread:1.9});if(o.t>=2)sparks(x+Math.cos(a)*14,y+Math.sin(a)*14,'#ffffff',3,170,{dir:a,spread:.8,life:.6});return}
  if(kind==='line'){if(w==='ice')return; add({k:'bolt',...o,dur:.42});if(o.t>=1)part({kind:'blob',x:o.x2,y:o.y2,vx:0,vy:0,life:.2,color:c,size:10+o.t*2,grow:14+o.t*4});sparks(o.x2,o.y2,'#ffffff',[1,2,4,6][o.t],210);return}
  if(kind==='fire'||(kind==='ring'&&w==='fire')){add({k:'fireball',...o,dur:1.25,sx:p.x,sy:p.y,small:kind==='ring'});return}
  if(kind==='ice'){spawnFrost(o);return}
  if(kind==='slash'){spawnRift(o);return}
  if(kind==='vortex'){spawnGravity(o);return}
  if(kind==='impact'){if(w==='anchor')spawnWater(o);else spawnSmash(o,.8);return}
  if(kind==='pulse'){add({k:'wave',...o,dur:.7,tone:mix(c,'#ffffff',.3),rip:2});return}
  // ring: 무기별 성격
  if(w==='shield'){add({k:'guard',...o,dur:o.t>=3?.7:.55});if(o.t>=2)rocks(x,y,r*.6,'#5d5a66',o.t>=3?9:6,.7);return}
  if(w==='halo'){spawnDawn(o);return}
  if(w==='scan'){add({k:'scan',...o,dur:.85,marks:enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r).slice(0,14)});return}
  if(w==='break'){spawnSmash(o,1.15);return}
  if(w==='echo'){add({k:'sound',...o,dur:.85});return}
  if(w==='anchor'){spawnWater(o);return}
  add({k:'wave',...o,dur:.6,tone:mix(c,'#ffffff',.3),rip:1});
}

/* ---------- 시간 ---------- */
const origUpdate=update;
update=function(step){
  origUpdate.apply(this,arguments);
  try{
    const dt=Number.isFinite(step)?step:0;SK.clock+=dt;
    for(const q of SK.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;const k=Math.exp(-q.drag*dt);q.vx*=k;q.vy*=k;if(q.vr)q.rot+=q.vr*dt}
    SK.parts=SK.parts.filter(q=>SK.clock-q.t0<q.life);
    SK.list=SK.list.filter(o=>SK.clock-o.t0<(o.delay||0)+o.dur);
    tickFlame(dt);
  }catch(err){console.warn('skillfx',err)}
};
function flameOn(){return p&&p.flameStream&&SK.v.flame!=='off'}
function tickFlame(){}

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
  // 바닥에 깔리는 것(장판, 연기, 그림자, 바위) 먼저 일반 합성
  for(const o of SK.list){if(!R0[o.k])continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;c.save();try{R0[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
  for(const q of SK.parts)if(!q.add)drawPart(c,q);
  if(flameOn())drawFlame(c,p.flameStream);
  c.globalCompositeOperation='lighter';
  for(const q of SK.parts)if(q.add)drawPart(c,q);
  c.globalCompositeOperation='source-over';
  for(const o of SK.list){if(!R[o.k])continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;c.save();try{R[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore();
}
function vis(o,vw,vh){const rr=(o.r||0)*1.6+40,x2=o.x2??o.x,y2=o.y2??o.y;return !(Math.max(o.x,x2)+rr<p.x-vw||Math.min(o.x,x2)-rr>p.x+vw||Math.max(o.y,y2)+rr<p.y-vh||Math.min(o.y,y2)-rr>p.y+vh)}
function fireCol(t){return t<.12?'#fff4cf':t<.35?mix('#ffd36e','#ff7a2a',(t-.12)/.23):mix('#ff6a24','#5a1a12',clamp((t-.35)/.65,0,1))}
const FLAME=Array.from({length:12},(_,i)=>{const t=i/11;return t<.18?'#fff3c2':t<.45?mix('#ffc46b','#ff6a2a',(t-.18)/.27):mix('#ff5a24','#8a1c12',(t-.45)/.55)});
const FIRE=Array.from({length:12},(_,i)=>fireCol(i/11));
function drawPart(c,q){const t=(SK.clock-q.t0)/q.life;if(t<0||t>1)return;const a=1-t;
  switch(q.kind){
  case'spark':case'drop':{const sp=Math.hypot(q.vx,q.vy);if(sp<1)return;const len=Math.min(18,sp*.03+2);c.strokeStyle=q.kind==='drop'?q.color:mix(q.color,'#ffffff',.5*a);c.globalAlpha=a;c.lineWidth=q.size*(q.kind==='drop'?1:.8+a*.6);c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-q.vx/sp*len,q.y-q.vy/sp*len);c.stroke();return}
  case'blob':glow(c,q.color,q.x,q.y,q.size+q.grow*t,a*.85);return;
  case'mote':glow(c,q.color,q.x,q.y,q.size*3.2,a*.9);return;
  case'smoke':soft(c,q.color,q.x,q.y,q.size+q.grow*ease(t),.38*a);return;
  case'mist':glow(c,q.color,q.x,q.y,q.size+q.grow*ease(t),.22*a);return;
  case'flame':glow(c,FLAME[Math.min(11,t*12|0)],q.x,q.y,q.size+q.grow*t,(t<.12?t/.12:1)*(1-easeIn(t))*.68);return;
  case'fire':glow(c,FIRE[Math.min(11,t*12|0)],q.x,q.y,q.size+q.grow*ease(t),(t<.08?t/.08:1)*(1-easeIn(t))*.5);return;
  case'ishard':{c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=a;c.fillStyle='#effcff';c.beginPath();c.moveTo(0,-q.size);c.lineTo(q.size*.5,q.size*.6);c.lineTo(-q.size*.5,q.size*.6);c.closePath();c.fill();c.restore();return}
  case'rock':{const h=Math.sin(t*Math.PI)*q.hmax,s=q.size*(1+h/q.hmax*.35),al=t>.8?(1-t)/.2:1;
    c.globalAlpha=.35*al;c.fillStyle='#000';c.beginPath();c.ellipse(q.x,q.y,s*.9,s*.45,0,0,TAU);c.fill();
    c.save();c.translate(q.x,q.y-h);c.rotate(q.rot);c.globalAlpha=al;c.beginPath();q.shape.forEach(([x,y],k)=>k?c.lineTo(x*s,y*s):c.moveTo(x*s,y*s));c.closePath();c.fillStyle=q.color;c.fill();
    c.strokeStyle='rgba(20,14,24,.8)';c.lineWidth=1;c.stroke();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(q.shape[0][0]*s,q.shape[0][1]*s);c.lineTo(q.shape[1][0]*s,q.shape[1][1]*s);c.lineTo(q.shape[2][0]*s,q.shape[2][1]*s);c.lineTo(0,0);c.closePath();c.fill();c.restore();return}
  }
}

/* ---------- 연출 ----------
   단계(o.t): 0 = Lv1~3, 1 = Lv4~6, 2 = Lv7~8, 3 = 진화. 단계가 오를수록 요소가 하나씩 늘어난다.
   선은 얇고 옅게, 덩어리감은 빛과 입자로. */
const R={},R0={};
const N=(o,a)=>a[o.t];
R.hit=(c,o,q)=>{const e=o.ref,x=e&&e.hp>0?e.x:o.x,y=e&&e.hp>0?e.y:o.y;c.globalCompositeOperation='lighter';glow(c,'#ffffff',x,y,o.r*1.7,(1-q)*.7);glow(c,o.color,x,y,o.r*2.3,(1-q)*.3)};

// 정밀 사격: 0 가는 예광탄 / 1 총구 섬광 / 2 굵은 탄도와 착탄 불꽃 / 진화 관통 충격 띠
R.beam=(c,o,q)=>{const dx=o.x2-o.x,dy=o.y2-o.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,a=Math.atan2(dy,dx);
  const head=ease(q/.22),tail=easeIn(clamp((q-.12)/.88,0,1)),hx=o.x+dx*head,hy=o.y+dy*head,tx=o.x+dx*tail,ty=o.y+dy*tail,fade=1-easeIn(q);
  c.globalCompositeOperation='lighter';c.lineCap='round';c.globalAlpha=1;
  let g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba(o.color,.38*fade));c.strokeStyle=g;c.lineWidth=N(o,[5,7,9,11]);c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy);c.stroke();
  g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(o.color,0));g.addColorStop(.7,rgba(mix(o.color,'#ffffff',.3),fade));g.addColorStop(1,rgba('#ffffff',fade));c.strokeStyle=g;c.lineWidth=N(o,[1.4,1.8,2.2,2.8]);c.stroke();
  if(head<1)glow(c,'#ffffff',hx,hy,N(o,[6,8,10,12]),1);
  const mq=q/.25;if(mq<1){const mx=o.x+ux*12,my=o.y+uy*12;glow(c,o.color,mx,my,N(o,[12,18,24,28])*(1-mq*.5),1-mq);
    if(o.t>=1){const k=N(o,[0,.7,1,1.2]);c.save();c.translate(mx,my);c.rotate(a);c.globalAlpha=1;c.fillStyle=rgba('#ffffff',1-mq);for(const[l,w,r]of[[22*k,3.2*k,0],[10*k,2.2*k,Math.PI/2],[10*k,2.2*k,-Math.PI/2]]){c.save();c.rotate(r);c.beginPath();c.moveTo(0,-w);c.lineTo(l*(1-mq*.4),0);c.lineTo(0,w);c.closePath();c.fill();c.restore()}c.restore()}}
  if(q>.15){const iq=(q-.15)/.85;glow(c,o.color,o.x2,o.y2,N(o,[10,14,18,22])+16*iq,(1-iq)*.8);if(o.t>=3)band(c,o.x2,o.y2,10+34*ease(iq),12,mix(o.color,'#ffffff',.3),.4*(1-iq))}};

// 연쇄 번개: 0 한 줄기 / 1 곁가지 1 / 2 곁가지 2와 밝은 마디 / 진화 굵은 빛과 곁가지 3
function boltPath(x1,y1,x2,y2,seed,rough){const rand=srand(seed),pts=[[x1,y1],[x2,y2]];let disp=Math.hypot(x2-x1,y2-y1)*rough;for(let it=0;it<5;it++){const out=[pts[0]];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,o=(rand()-.5)*disp;out.push([mx-dy/l*o,my+dx/l*o],b)}pts.splice(0,pts.length,...out);disp*=.52}return pts}
function strokePath(c,pts){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke()}
R.bolt=(c,o,q,age)=>{const flick=Math.floor(age/.05),fade=q<.15?1:1-easeIn((q-.15)/.85),seed=o.seed+flick*977,main=boltPath(o.x,o.y,o.x2,o.y2,seed,.22);
  c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';c.globalAlpha=1;
  c.strokeStyle=rgba(o.color,.18*fade);c.lineWidth=N(o,[4,6,7,10]);strokePath(c,main);
  c.strokeStyle=rgba(mix(o.color,'#ffffff',.3),.9*fade);c.lineWidth=N(o,[1.3,1.6,2,2.4]);strokePath(c,main);
  if(o.t>=2){c.strokeStyle=rgba('#ffffff',fade);c.lineWidth=.9;strokePath(c,main)}
  const rand=srand(seed^0x9e37);for(let i=0;i<o.t;i++){const k=Math.floor(rand()*(main.length-4))+2,[bx,by]=main[k],len=Math.hypot(o.x2-o.x,o.y2-o.y)*rnd(.18,.32),ang=Math.atan2(o.y2-o.y,o.x2-o.x)+(rand()<.5?-1:1)*rnd(.5,1.1);c.strokeStyle=rgba(o.color,.55*fade);c.lineWidth=1;strokePath(c,boltPath(bx,by,bx+Math.cos(ang)*len,by+Math.sin(ang)*len,seed+i*31,.3))}
  glow(c,o.color,o.x2,o.y2,N(o,[12,16,22,28]),fade);if(o.t>=2)glow(c,'#ffffff',o.x2,o.y2,8,fade)};

// 화염탄: 0 작은 불덩이 / 1 불씨와 연기, 열기 띠 / 2 그을음과 남는 불씨 / 진화 큰 화구와 두 번째 열기 띠
R0.fireball=(c,o,q,age)=>{if(o.t<2)return;const fly=o.small?0:.17;if(age<fly)return;const e=age-fly,r=o.r*(o.small?.75:1),sc=1-clamp((e-.5)/.6,0,1);soft(c,'#140806',o.x,o.y,r*.7,.5*sc)};
R.fireball=(c,o,q,age)=>{const fly=o.small?0:.17,r=o.r*(o.small?.75:1),k=N(o,[.7,.85,1,1.15]);c.globalCompositeOperation='lighter';
  if(age<fly){const t=age/fly,arc=Math.sin(t*Math.PI)*Math.min(26,Math.hypot(o.x-o.sx,o.y-o.sy)*.18),fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t-arc;
    if(!o.launched){o.launched=true;part({kind:'blob',x:o.sx,y:o.sy,vx:0,vy:0,life:.14,color:'#ffb35c',size:7*k,grow:10*k})}
    if(o.t>=1||Math.random()<.5)part({kind:'fire',x:fx+rnd(-2,2),y:fy+rnd(-2,2),vx:rnd(-12,12),vy:rnd(-22,-6),life:rnd(.18,.28),size:3*k,grow:7*k,drag:2});
    glow(c,'#ff7a2a',fx,fy,12*k*(1+.12*Math.sin(age*60)),.9);glow(c,'#ffc46b',fx,fy,7*k,.9);glow(c,'#fff4d6',fx,fy,3.5*k,1);return}
  const e=age-fly;
  if(!o.popped){o.popped=true;if(o.t>=2)hitStopFx(20);hitMarks(o.x,o.y,r,o.color);
    const n=N(o,[5,7,10,14]);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=r*rnd(1.6,3.2)*k;part({kind:'fire',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.4,.7),size:r*.14,grow:r*rnd(.24,.34)*k,drag:5.5})}
    if(o.t>=1){sparks(o.x,o.y,'#ffc278',N(o,[0,6,10,14]),r*4,{life:1.3});for(let i=0;i<N(o,[0,2,4,5]);i++){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*r*.4,y:o.y+Math.sin(a)*r*.4,vx:Math.cos(a)*18,vy:-14,life:rnd(.9,1.2),color:'#2e2422',size:r*.25,grow:r*.5,drag:.9,add:false,t0:SK.clock+.12})}}}
  if(e<.08)glow(c,'#ffe2a8',o.x,o.y,r*.55*k,(1-e/.08)*.65);
  if(o.t>=1&&e<.3)band(c,o.x,o.y,r*(.3+ease(e/.3)*.9),r*.26,'#ff9a50',.26*(1-e/.3));
  if(o.t>=3&&e>.1&&e<.5)band(c,o.x,o.y,r*(.3+ease((e-.1)/.4)*1.15),r*.2,'#ffd08a',.22*(1-(e-.1)/.4));
  if(o.t>=2){const sc=1-clamp((e-.5)/.6,0,1),rand=srand(o.seed);for(let i=0;i<5;i++){const a=rand()*TAU,d=r*rand()*.45;glow(c,'#ff7a2a',o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,3.5,sc*(.5+.5*Math.sin(age*9+i*2))*.7*clamp((e-.3)/.2,0,1))}}};

// 빙결 파동: 0 옅은 서리와 냉기 / 1 맞은 적 몇에게 작은 결정 / 2 맞은 적 모두 결정 / 진화 큰 결정, 바닥 결정, 반짝임, 두 번째 냉기
function spawnFrost(o){const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,N(o,[0,4,8,9])).map(e=>({x:e.x,y:e.y,s:N(o,[0,.7,.85,1.1])}));
  if(o.t>=3)for(let i=0;i<5;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*o.r*.9;hit.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,s:rnd(.55,.8)})}
  add({k:'frost',...o,dur:N(o,[.7,.85,.95,1.05]),rot:rnd(0,TAU),pts:hit.map(q=>({...q,rot:rnd(-.5,.5),d:Math.hypot(q.x-o.x,q.y-o.y)/o.r}))});
  for(let i=0;i<N(o,[5,8,11,14]);i++){const a=rnd(0,TAU),v=o.r*rnd(1.5,2.2);part({kind:'mist',x:o.x+Math.cos(a)*o.r*.2,y:o.y+Math.sin(a)*o.r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.7),color:'#cdefff',size:o.r*.08,grow:o.r*.2,drag:3})}}
R0.frost=(c,o,q)=>{const r=o.r,s=ease(q/.4),fade=1-easeIn(clamp((q-.4)/.6,0,1)),R1=r*(.15+.9*s);
  soft(c,'#3f9fcf',o.x,o.y,R1*1.25,N(o,[.14,.17,.2,.24])*fade);
  c.save();c.translate(o.x,o.y);c.rotate(o.rot);c.globalAlpha=N(o,[.28,.38,.48,.62])*fade;c.drawImage(sFrost(),-R1,-R1,R1*2,R1*2);c.restore()};
function crystal(c,x,y,h,rot){c.save();c.translate(x,y);c.globalAlpha=1;for(const[a,sc]of[[rot-.5,.62],[rot+.55,.55],[rot,1]]){c.save();c.rotate(a);const H=h*sc,W=H*.22;
  c.fillStyle='rgba(54,138,178,.85)';c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H*.72);c.lineTo(0,-H);c.lineTo(0,0);c.closePath();c.fill();
  c.fillStyle='rgba(190,238,252,.92)';c.beginPath();c.moveTo(0,0);c.lineTo(0,-H);c.lineTo(W,-H*.72);c.lineTo(W,0);c.closePath();c.fill();
  c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=.7;c.beginPath();c.moveTo(-W,0);c.lineTo(-W,-H*.72);c.lineTo(0,-H);c.lineTo(W,-H*.72);c.lineTo(W,0);c.stroke();c.restore()}c.restore()}
function star(c,x,y,s,col,a){c.globalAlpha=1;c.fillStyle=rgba(col,a);c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.18,y-s*.18);c.lineTo(x+s,y);c.lineTo(x+s*.18,y+s*.18);c.lineTo(x,y+s);c.lineTo(x-s*.18,y+s*.18);c.lineTo(x-s,y);c.lineTo(x-s*.18,y-s*.18);c.closePath();c.fill()}
R.frost=(c,o,q,age)=>{const r=o.r,s=ease(q/.4),fade=1-easeIn(clamp((q-.3)/.7,0,1));
  c.globalCompositeOperation='lighter';band(c,o.x,o.y,r*(.15+.9*s),r*.4,'#9fe4ff',N(o,[.07,.09,.11,.13])*fade);
  if(o.t>=3&&q>.18){const t=clamp((q-.18)/.5,0,1);band(c,o.x,o.y,r*(.15+.9*ease(t)),r*.35,'#dff6ff',.12*(1-t))}
  if(q<.15)glow(c,'#e9fbff',o.x,o.y,r*.35,(1-q/.15)*.4);
  c.globalCompositeOperation='source-over';
  for(const pt of o.pts){const lt=(age-pt.d*.16)/.14;if(lt<0)continue;const brk=o.dur*.6+pt.d*.08;
    if(age>brk){if(!pt.done){pt.done=true;for(let i=0;i<N(o,[0,3,5,7]);i++){const a=rnd(0,TAU),v=rnd(50,130);part({kind:'ishard',x:pt.x,y:pt.y-10*pt.s,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,life:rnd(.3,.5),size:rnd(2.5,4.5)*pt.s,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}
        if(o.t>=2)part({kind:'mist',x:pt.x,y:pt.y-6,vx:0,vy:-12,life:.5,color:'#cfefff',size:6*pt.s,grow:14*pt.s,drag:1})}continue}
    const grow=lt<1?ease(lt)*1.15:lt<1.6?1.15-(lt-1)/.6*.15:1;crystal(c,pt.x,pt.y,24*pt.s*grow,pt.rot);
    if(o.t>=3&&lt>1&&((age*7+pt.d*5)%1)<.12){c.globalCompositeOperation='lighter';star(c,pt.x+4*pt.s,pt.y-20*pt.s*grow,5,'#ffffff',.9);c.globalCompositeOperation='source-over'}}};

// 차원 검격: 균열 수 1 / 2 / 3 / 진화 5와 빛 가루
function spawnRift(o){const n=N(o,[1,2,3,5]),cuts=[],base=rnd(0,Math.PI),offs=(n===1?[0]:n===2?[-.25,.25]:[-.42,0,.42,-.2,.2].slice(0,n)).sort(()=>Math.random()-.5);for(let i=0;i<n;i++){const a=base+i*.55+rnd(-.12,.12),off=offs[i]*o.r,L=Math.sqrt(Math.max(0,o.r*o.r-off*off))*rnd(.8,1),bend=rnd(-.12,.12)*L;cuts.push({a,off,L,bend,dl:i*.05})}add({k:'rift',...o,dur:.6,cuts})}
R.rift=(c,o,q,age)=>{for(const k of o.cuts){const t=(age-k.dl)/.48;if(t<0||t>1)continue;const nx=-Math.sin(k.a),ny=Math.cos(k.a),dx=Math.cos(k.a),dy=Math.sin(k.a),cx=o.x+nx*k.off,cy=o.y+ny*k.off,x1=cx-dx*k.L,y1=cy-dy*k.L,x2=cx+dx*k.L,y2=cy+dy*k.L,mx=cx+nx*k.bend,my=cy+ny*k.bend;
    const draw=ease(t/.14),open=t<.14?0:t<.38?ease((t-.14)/.24):1-easeIn((t-.38)/.62),Wd=o.r*N(o,[.03,.036,.042,.05])*open,fade=t<.75?1:1-(t-.75)/.25;
    if(t<.14){const ex=x1+(x2-x1)*draw,ey=y1+(y2-y1)*draw;c.globalCompositeOperation='lighter';c.globalAlpha=1;c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.3;c.beginPath();c.moveTo(x1,y1);c.lineTo(ex,ey);c.stroke();glow(c,'#ffffff',ex,ey,9,1);continue}
    if(!k.burst){k.burst=true;for(let i=0;i<N(o,[3,4,6,8]);i++){const s=Math.random(),sg=Math.random()<.5?1:-1;part({kind:'spark',x:x1+(x2-x1)*s,y:y1+(y2-y1)*s,vx:nx*sg*rnd(60,140),vy:ny*sg*rnd(60,140),life:.3,color:mix(o.color,'#ffffff',.4),size:1.3,drag:4})}}
    const lens=w=>{c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(mx+nx*w*2,my+ny*w*2,x2,y2);c.quadraticCurveTo(mx-nx*w*2,my-ny*w*2,x1,y1);c.closePath()};
    c.globalAlpha=1;if(Wd>.4){c.globalCompositeOperation='source-over';c.fillStyle=`rgba(8,2,18,${.9*fade})`;lens(Wd);c.fill()}
    c.globalCompositeOperation='lighter';lens(Wd+2);c.strokeStyle=rgba(o.color,.28*fade);c.lineWidth=4;c.stroke();lens(Wd);c.strokeStyle=rgba(mix(o.color,'#ffffff',.65),.85*fade);c.lineWidth=1.1;c.stroke();
    if(o.t>=3&&open<.3&&t>.5&&Math.random()<.35){const s=Math.random();part({kind:'mote',x:x1+(x2-x1)*s,y:y1+(y2-y1)*s,vx:rnd(-6,6),vy:rnd(-20,-6),life:.5,color:o.color,size:1.4,drag:1})}}};

// 중력구체: 선 대신 소용돌이치는 빛 안개. 0 검은 핵과 안개 팔 2 / 1 팔 3과 빨려드는 띠 / 2 끌려오는 파편과 안으로 터짐 / 진화 팔 4, 강착 빛, 큰 붕괴
function spawnGravity(o){add({k:'grav',...o,dur:N(o,[.75,.85,.95,1])});for(let i=0;i<N(o,[0,0,10,14]);i++){const a=rnd(0,TAU),d=o.r*rnd(.75,1.05);part({kind:'rock',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)-Math.sin(a)*.6)*d*1.5,vy:(-Math.sin(a)+Math.cos(a)*.6)*d*1.5,life:rnd(.5,.7),size:rnd(1.6,2.8),hmax:rnd(6,14),drag:.3,rot:rnd(0,TAU),vr:rnd(-10,10),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}}
R0.grav=(c,o,q)=>{const r=o.r,pre=.78;if(q>=pre)return;const on=ease(q/.18),k=q/pre,cr=r*(.42-.14*k)*on;soft(c,'#030108',o.x,o.y,cr,.85);soft(c,mix(o.color,'#120a22',.6),o.x,o.y,cr*1.5,.35)};
R.grav=(c,o,q,age)=>{const r=o.r,pre=.78,on=ease(q/.18),k=clamp(q/pre,0,1),spin=age*5.5;c.globalCompositeOperation='lighter';
  if(q<pre){const arms=N(o,[2,3,3,4]),col=mix(o.color,'#ffffff',.15);
    for(let i=0;i<arms;i++){const base=i/arms*TAU+spin;for(let s=0;s<20;s++){const t=s/20,rr=r*(1-t)*on*(1-.25*k)*.92+r*.06,a=base+t*2.9;glow(c,col,o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr,r*(.2-.12*t),(.07+.06*t)*on)}}
    if(o.t>=1){const t=((age*1.4)%1);band(c,o.x,o.y,r*(1-ease(t))*.95+r*.08,r*.14,o.color,t*.22*on)}
    if(o.t>=3)glow(c,'#d8b4fe',o.x,o.y,r*(.5-.12*k),.3*on);
    glow(c,'#ffffff',o.x,o.y,3+k*N(o,[3,4,6,8]),.35+k*.45);
    if(Math.random()<N(o,[.25,.4,.55,.7])){const a=rnd(0,TAU),d=r*rnd(.8,1.05),tg=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(tg)*.8-Math.cos(a))*d*2.6,vy:(Math.sin(tg)*.8-Math.sin(a))*d*2.6,life:.28,color:mix(o.color,'#ffffff',.3),size:1.1,drag:2})}}
  else{const e=(q-pre)/(1-pre),K=N(o,[.5,.7,1,1.3]);if(!o.popped){o.popped=true;if(o.t>=2){sparks(o.x,o.y,mix(o.color,'#ffffff',.3),N(o,[0,0,10,16]),r*3.2);hitStopFx(N(o,[0,0,24,34]));shake=Math.max(shake,5*K)}}
    glow(c,'#ffffff',o.x,o.y,(r*.35*(1-e)+4)*K,1-e);glow(c,o.color,o.x,o.y,r*.7*(1-e)*K,.45*(1-e));if(o.t>=2)band(c,o.x,o.y,r*(.15+ease(e)*1.05),r*.22,mix(o.color,'#ffffff',.3),.4*(1-e))}};

// 방패 충격: 0 빛 띠와 옅은 벌집 / 1 선명한 벌집 물결 / 2 튀는 파편 / 진화 두 번째 벌집 물결
R.guard=(c,o,q)=>{const r=o.r,h=r*.11,hw=h*Math.sqrt(3),cols=Math.ceil(r*1.1/hw)+1,rows=Math.ceil(r*1.1/(h*1.5))+1,A=N(o,[.35,.55,.65,.7]);
  c.globalCompositeOperation='lighter';c.lineJoin='round';c.globalAlpha=1;
  for(const dl of o.t>=3?[0,.16]:[0]){const qq=(q-dl)/(1-dl);if(qq<0)continue;const front=r*(.15+.95*ease(qq/.55)),fade=1-easeIn(clamp((qq-.25)/.75,0,1));
    for(let j=-rows;j<=rows;j++)for(let i=-cols;i<=cols;i++){const cx=o.x+(i+(j&1?.5:0))*hw,cy=o.y+j*h*1.5,d=Math.hypot(cx-o.x,cy-o.y);if(d>front+h||d<front-h*2.6)continue;const k=Math.exp(-Math.pow((d-front)/(h*1.3),2)),al=k*A*fade*(dl?.6:1);if(al<.05)continue;
      c.beginPath();for(let v=0;v<6;v++){const a=Math.PI/6+v*TAU/6,px=cx+Math.cos(a)*h*.9,py=cy+Math.sin(a)*h*.9;v?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fillStyle=rgba(o.color,al*.4);c.fill();c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),al*.8);c.lineWidth=.9;c.stroke()}
    band(c,o.x,o.y,front,r*.2,mix(o.color,'#ffffff',.4),.24*fade*(dl?.6:1))}
  if(q<.14)glow(c,mix(o.color,'#ffffff',.4),o.x,o.y,r*.4,(1-q/.14)*.6)};

// 광휘 파동: 0 빛 물결 1 / 1 물결 2와 빛 먼지 / 2 회복 빛 / 진화 물결 3과 은은한 빛살
function spawnDawn(o){add({k:'dawn',...o,dur:N(o,[.75,.85,.95,1.05]),rot:rnd(0,TAU)});
  for(let i=0;i<N(o,[5,10,16,22]);i++){const a=rnd(0,TAU),d=rnd(.1,.4)*o.r,v=o.r*rnd(1.3,2.1);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.75),color:'#ffe9b0',size:rnd(1.2,2.2),drag:3})}
  for(let i=0;i<N(o,[0,0,5,8]);i++)part({kind:'mote',x:o.x+rnd(-10,10),y:o.y+rnd(-6,10),vx:rnd(-6,6),vy:rnd(-60,-30),life:rnd(.6,.9),color:'#d9ffcf',size:rnd(1.4,2.2),drag:.8})}
R.dawn=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';
  const rip=[[0,.34,.36],[.16,.22,.24],[.3,.16,.18]].slice(0,N(o,[1,2,2,3]));
  for(const[d,w,a]of rip){const t=clamp((q-d)/.68,0,1);if(q<d||t>=1)continue;band(c,o.x,o.y,r*(.12+ease(t)*.95),r*w,'#ffe2a0',a*(1-easeIn(t)),.15)}
  const f=1-easeIn(q);
  if(o.t>=3){c.globalAlpha=1;for(let i=0;i<10;i++){const a=o.rot+i/10*TAU+age*.5,r1=r*.12,r2=r*(i%2?.55:.75)*ease(q/.4),wd=.045;c.fillStyle=rgba('#fff3cf',.12*f);c.beginPath();c.moveTo(o.x+Math.cos(a-wd)*r1,o.y+Math.sin(a-wd)*r1);c.lineTo(o.x+Math.cos(a)*r2,o.y+Math.sin(a)*r2);c.lineTo(o.x+Math.cos(a+wd)*r1,o.y+Math.sin(a+wd)*r1);c.closePath();c.fill()}}
  glow(c,'#ffe7a6',o.x,o.y,r*N(o,[.26,.32,.36,.42]),.4*f);if(o.t>=2)glow(c,'#c9ffd0',o.x,o.y-4,14,.45*f)};

// 탐지 파동: 0 탐지 띠와 표식 / 1 회전 스윕 / 2 스윕 빛줄기 / 진화 두 번째 띠
R.scan=(c,o,q,age)=>{const r=o.r,s=ease(q/.45),fade=1-easeIn(clamp((q-.4)/.6,0,1)),sw=age*TAU*1.5;c.globalCompositeOperation='lighter';c.globalAlpha=1;
  band(c,o.x,o.y,r*(.1+s*.92),r*.22,o.color,.32*fade,.05);
  if(o.t>=3&&q>.2){const t=clamp((q-.2)/.55,0,1);band(c,o.x,o.y,r*(.1+ease(t)*.92),r*.16,mix(o.color,'#ffffff',.3),.24*(1-t))}
  if(o.t>=1)for(let i=0;i<12;i++){const a0=sw-i*.075,a1=sw-(i+1)*.075;c.fillStyle=rgba(o.color,.15*(1-i/12)*fade);c.beginPath();c.moveTo(o.x,o.y);c.arc(o.x,o.y,r*s,a1,a0);c.closePath();c.fill()}
  if(o.t>=2){const ex=o.x+Math.cos(sw)*r*s,ey=o.y+Math.sin(sw)*r*s,g=c.createLinearGradient(o.x,o.y,ex,ey);g.addColorStop(0,rgba('#ffffff',0));g.addColorStop(1,rgba('#ffffff',.6*fade));c.strokeStyle=g;c.lineWidth=1.1;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(ex,ey);c.stroke()}
  for(const e of o.marks||[]){if(!e||e.hp<=0)continue;const sz=(e.r||10)+5,k=Math.min(1,q*4),b=5;c.strokeStyle=rgba(o.color,.85*fade);c.lineWidth=1.2;c.save();c.translate(e.x,e.y);c.scale(1.3-.3*k,1.3-.3*k);for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.beginPath();c.moveTo(sx*sz,sy*(sz-b));c.lineTo(sx*sz,sy*sz);c.lineTo(sx*(sz-b),sy*sz);c.stroke()}c.restore()}};

// 반향 파동: 울림 1 / 2 / 3 / 진화 4
R.sound=(c,o,q,age)=>{const r=o.r,n=N(o,[1,2,3,4]),gap=n>3?.12:.15;c.globalCompositeOperation='lighter';
  for(let w=0;w<n;w++){const d=w*gap,t=clamp((q-d)/.6,0,1);if(q<d||t>=1)continue;if(!o['w'+w]){o['w'+w]=1;for(let i=0;i<N(o,[4,6,8,10]);i++){const a=rnd(0,TAU),v=r*rnd(1.3,1.7);part({kind:'mote',x:o.x+Math.cos(a)*r*.15,y:o.y+Math.sin(a)*r*.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,color:mix(o.color,'#ffffff',.3),size:1.3,drag:2.4})}}
    band(c,o.x,o.y,r*(.15+ease(t)*.9),r*(.2-w*.025),w%2?mix(o.color,'#ffffff',.4):o.color,.34*(1-t),.08)}
  if(q<.12)glow(c,o.color,o.x,o.y,r*.3,(1-q/.12)*.45)};
R.echo2=(c,o,q)=>{c.globalCompositeOperation='lighter';band(c,o.x,o.y,o.r*(.35+.65*ease(q)),o.r*.14,o.color,.22*(1-q))};

// 강타(파쇄 강타, 대표 스킬 충격): 0 파편 몇 개와 짧은 충격 / 1 압력 모으기와 흙먼지 / 2 많은 파편, 패인 자국과 열기 / 진화 큰 바위가 한 번 더 솟음
function spawnSmash(o,power){add({k:'smash',...o,dur:N(o,[.6,.7,.8,.9]),power})}
R0.smash=(c,o,q,age)=>{const hit=o.t>=1?.1:0;if(age<hit)return;const e=(age-hit)/(o.dur-hit),r=o.r;soft(c,'#050308',o.x,o.y,r*N(o,[.35,.45,.55,.6]),.55*(1-e));if(o.t>=2)band(c,o.x,o.y,r*(.3+ease(e/.8)*1.05),r*.3,'#050308',.28*(1-e))};
R.smash=(c,o,q,age)=>{const r=o.r,hit=o.t>=1?.1:0,P=o.power*N(o,[.75,.9,1,1.2]);c.globalCompositeOperation='lighter';
  if(age<hit){const t=age/hit;band(c,o.x,o.y,r*(.95-t*.7),r*.16,mix(o.color,'#ffffff',.4),.2+t*.3);return}
  const e=(age-hit)/(o.dur-hit);
  if(!o.popped){o.popped=true;shake=Math.max(shake,N(o,[6,9,12,14])*o.power);hitStopFx(N(o,[0,25,40,55]));rocks(o.x,o.y,r,'#6e6474',Math.round(N(o,[7,11,16,18])*o.power),P);if(o.t>=2)rocks(o.x,o.y,r*.5,'#857a8a',Math.round(5*o.power),P*1.3);if(o.t>=1)dust(o.x,o.y,r,N(o,[0,8,12,16]));sparks(o.x,o.y,'#fff0e0',N(o,[4,6,9,12]),r*4,{life:.8,size:1.6})}
  if(o.t>=3&&!o.pop2&&e>.22){o.pop2=true;rocks(o.x,o.y,r*1.1,'#857a8a',8,1.7);shake=Math.max(shake,10);dust(o.x,o.y,r*1.2,10)}
  if(e<.1)glow(c,'#fff2e0',o.x,o.y,r*N(o,[.28,.34,.4,.46]),(1-e/.1)*.7);
  if(e<.4)band(c,o.x,o.y,r*(.15+ease(e/.4)),r*.3,mix(o.color,'#ffffff',.35),N(o,[.25,.32,.4,.46])*(1-e/.4),.05);
  if(o.t>=2){const rand=srand(o.seed);for(let i=0;i<6;i++){const a=rand()*TAU,d=r*rand()*.35;glow(c,mix(o.color,'#ff8a5a',.5),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,5,.5*(1-e)*(.6+.4*Math.sin(age*10+i)))}}};

// 닻 강타: 0 물보라와 작은 거품 / 1 바닥 파편 / 2 물빛 일렁임과 큰 거품 / 진화 두 번째 물결
function spawnWater(o){add({k:'water',...o,dur:N(o,[.65,.75,.85,.95])});for(let i=0;i<N(o,[9,14,20,26]);i++){const a=rnd(0,TAU),v=o.r*rnd(1.8,3.2);part({kind:'drop',x:o.x+Math.cos(a)*o.r*.2,y:o.y+Math.sin(a)*o.r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.4,2.6),drag:3.2})}
  if(o.t>=1)rocks(o.x,o.y,o.r*.8,'#4a4652',N(o,[0,5,8,11]),N(o,[0,.7,.85,1]));hitStopFx(N(o,[0,18,28,36]))}
R0.water=(c,o,q)=>{const r=o.r,s=ease(q/.5),fade=1-easeIn(clamp((q-.25)/.75,0,1));soft(c,'#143c5a',o.x,o.y,r*s,N(o,[.3,.38,.45,.5])*fade);band(c,o.x,o.y,r*s,r*.3,'#1e5a82',.28*fade)};
R.water=(c,o,q,age)=>{const r=o.r,fadeAll=1-easeIn(clamp((q-.25)/.75,0,1));c.globalCompositeOperation='lighter';c.globalAlpha=1;const rand=srand(o.seed);
  if(o.t>=2){const s=ease(q/.5);c.strokeStyle=rgba('#9fdcff',.16*fadeAll);c.lineWidth=1;for(let i=0;i<4;i++){const rr=r*s*(.25+rand()*.55),a0=rand()*TAU;c.beginPath();for(let k=0;k<=14;k++){const a=a0+k*.12,rad=rr*(1+.06*Math.sin(k*1.3+age*10));k?c.lineTo(o.x+Math.cos(a)*rad,o.y+Math.sin(a)*rad):c.moveTo(o.x+Math.cos(a)*rad,o.y+Math.sin(a)*rad)}c.stroke()}}
  for(const dl of o.t>=3?[0,.2]:[0]){const qq=(q-dl)/(1-dl);if(qq<0)continue;const s=ease(qq/.5),fade=1-easeIn(clamp((qq-.25)/.75,0,1)),fr=r*s*(dl?.7:1),cnt=N(o,[12,18,26,30]);c.fillStyle=rgba('#e8f7ff',.65*fade);for(let i=0;i<cnt;i++){const a=i/cnt*TAU+rand()*.12,rr=fr*(1+(rand()-.5)*.08),sz=(1.2+rand()*N(o,[1.6,2.2,2.8,3]))*fade;c.beginPath();c.arc(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr,sz,0,TAU);c.fill()}}
  if(q<.12)glow(c,'#dff4ff',o.x,o.y,r*N(o,[.3,.38,.45,.5]),(1-q/.12)*.7)};

// 기본 파동(대표 스킬, 퓨전): 선 없이 띠
R.wave=(c,o,q)=>{const r=o.r;c.globalCompositeOperation='lighter';for(let i=0;i<Math.min(o.rip||1,1+o.t);i++){const d=i*.15,t=clamp((q-d)/.7,0,1);if(q<d||t>=1)continue;band(c,o.x,o.y,r*(.12+ease(t)*.92),r*.24,i?o.tone:o.color,.34*(1-t),.08)}if(q<.15)glow(c,o.color,o.x,o.y,r*.35,(1-q/.15)*.45)};

// 화염방사: 일렁이는 불길 혀로 그린다(입자 덩이 아님). 0 불길 5갈래 / 1 7갈래와 불티 / 2 흰 불심 / 진화 푸른 불심, 9갈래, 열기
const sTongue=hot=>mk('tongue'+hot,192,(g,S)=>{g.globalCompositeOperation='lighter';const H=S/2;
  for(let i=0;i<70;i++){const x=i/69,rad=H*.9*Math.pow(Math.sin(Math.PI*Math.pow(x,.6)),.9)*(1-x*.25)+2,px=x*(S-rad*.6)+rad*.3,
    col=x<.12?(hot?'#cfe6ff':'#fff1c8'):x<.4?mix(hot?'#fff1c8':'#ffc66e','#ff7a2e',(x-.12)/.28):mix('#ff6a28','#7a1a10',(x-.4)/.6),al=(.11*(1-x*.75));
    const r=g.createRadialGradient(px,H,0,px,H,rad);r.addColorStop(0,rgba(col,al));r.addColorStop(.6,rgba(col,al*.45));r.addColorStop(1,rgba(col,0));g.fillStyle=r;g.fillRect(px-rad,H-rad,rad*2,rad*2)}});
function drawFlame(c,f){const t=SK.clock,lv=p.weapons?.flame||1,T=p.evolved?.flame?3:lv>=7?2:lv>=4?1:0;
  if(f!==SK.flameObj){SK.flameObj=f;SK.flameT0=t}const grow=ease((t-SK.flameT0)/.16),R1=f.range*grow*1.05,n=[7,9,11,13][T],img=sTongue(0),hot=sTongue(1);
  c.save();c.translate(p.x,p.y);c.rotate(f.angle);c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){const u=(i+.5)/n-.5,a=u*f.arc*.85+Math.sin(t*4.3+i*1.9)*.07,len=R1*(.68+.32*(.5+.5*Math.sin(t*(7+i%3*2.5)+i*2.3))),wd=len*(.34+.06*Math.sin(t*9+i))*Math.min(1.6,f.arc/n*3.2);
    c.save();c.rotate(a+Math.sin(t*6+i*1.3)*.04);c.globalAlpha=[.5,.55,.6,.62][T];c.drawImage(img,0,-wd/2,len,wd);c.restore()}
  if(T>=2){const len=R1*(.62+.05*Math.sin(t*13)),wd=len*.3;c.globalAlpha=.6;c.drawImage(T>=3?hot:img,0,-wd/2,len,wd);if(T>=3){c.rotate(.18);c.drawImage(hot,0,-wd/2,len*.85,wd);c.rotate(-.36);c.drawImage(hot,0,-wd/2,len*.85,wd)}}
  c.restore();c.globalCompositeOperation='lighter';glow(c,T>=3?'#cfe6ff':'#ffb15a',p.x+Math.cos(f.angle)*12,p.y+Math.sin(f.angle)*12,[12,15,18,22][T],.7);
  if(mode==='play'){const rate=[0,6,10,16][T];if(Math.random()<rate/60){const a=f.angle+(Math.random()-.5)*f.arc*.8,v=f.range*rnd(1.8,2.6);part({kind:'spark',x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.45),color:'#ffc278',size:1.3,drag:2})}
    if(T>=1&&Math.random()<5/60){const a=f.angle+(Math.random()-.5)*f.arc,d=rnd(.7,1)*f.range;part({kind:'smoke',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:Math.sin(a)*30-14,life:rnd(.5,.8),color:'#3b2a2a',size:9,grow:20,drag:1.2,add:false})}}}
})();
