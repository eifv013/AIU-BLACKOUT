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
  if(w==='shield'){if(SK.v.shield==='dome')spawnGuard(o);else spawnDrop(o);return}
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
// 바닥 층: 장판과 땅의 금은 적과 요원 '아래'에 깔려야 하므로, 게임이 격자 바로 다음(모든 개체보다 먼저)에 부르는 drawEnvironmentAccent 뒤에 그림
// GROUND_LIT: 빛(R)까지 통째로 바닥에 그릴 것. GROUND_SPLIT: 빛 가운데 바닥에 붙은 부분만 아래에(R 안에서 SK.pass로 구분: 'g' 바닥 차례, 't' 위 차례)
const GROUND_LIT={burn:1,tide:1},GROUND_SPLIT={plates:1,crater:1,cryo:1,blizzard:1};
if(typeof drawEnvironmentAccent==='function'){const origEnv=drawEnvironmentAccent;drawEnvironmentAccent=function(){origEnv.apply(this,arguments);try{if(!p||!SK.list.length)return;const c=ctx,vw=W/cameraZoom/2+80,vh=H/cameraZoom/2+80;SK.pass='g';
    for(const o of SK.list){if(!R0[o.k]&&!GROUND_LIT[o.k]&&!GROUND_SPLIT[o.k])continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;c.save();try{R0[o.k]&&R0[o.k](c,o,age/o.dur,age);if(GROUND_LIT[o.k]||GROUND_SPLIT[o.k]){c.globalAlpha=1;c.globalCompositeOperation='source-over';R[o.k](c,o,age/o.dur,age)}}catch(err){console.warn(err)}c.restore()}
    c.globalAlpha=1;c.globalCompositeOperation='source-over'}catch(err){console.warn('skillfx ground',err)}finally{SK.pass='t'}};SK.groundLayer=true}
function drawWorld(){SK.pass=SK.groundLayer?'t':'';
  const c=ctx;c.save();c.translate(W/2,H/2);c.scale(cameraZoom,cameraZoom);c.translate(-p.x,-p.y);
  const vw=W/cameraZoom/2+80,vh=H/cameraZoom/2+80;
  // 바닥에 깔리는 것(장판, 연기, 그림자, 바위) 먼저 일반 합성
  for(const o of SK.list){if(!R0[o.k]||SK.groundLayer)continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;c.save();try{R0[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
  for(const q of SK.parts)if(!q.add)drawPart(c,q);
  if(flameOn())drawFlame(c,p.flameStream);
  c.globalCompositeOperation='lighter';
  for(const q of SK.parts)if(q.add)drawPart(c,q);
  c.globalCompositeOperation='source-over';
  for(const o of SK.list){if(!R[o.k]||(SK.groundLayer&&GROUND_LIT[o.k]))continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;c.save();try{R[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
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
  case'shard':{const h=Math.sin(Math.min(1,t*1.15)*Math.PI)*q.hmax,fl=Math.cos(q.ph+t*q.flip),al=(t>.7?(1-t)/.3:1);c.save();c.translate(q.x,q.y-h);c.rotate(q.rot);c.scale(1,.25+.75*Math.abs(fl));c.globalAlpha=al*(.55+.45*Math.abs(fl));c.beginPath();q.shape.forEach(([x,y],k)=>k?c.lineTo(x*q.size,y*q.size):c.moveTo(x*q.size,y*q.size));c.closePath();c.fillStyle=rgba(fl>.7?'#ffffff':q.color,.5);c.fill();c.strokeStyle=rgba('#ffffff',.8);c.lineWidth=.8;c.stroke();c.restore();return}
  case'hexshard':{c.save();c.translate(q.x,q.y);c.rotate(q.rot);c.globalAlpha=a;c.beginPath();for(let v=0;v<6;v++){const an=v*TAU/6,rr=q.size*(v%2?.7:1);v?c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):c.moveTo(Math.cos(an)*rr,Math.sin(an)*rr)}c.closePath();c.fillStyle=rgba(q.color,.3);c.fill();c.strokeStyle=q.color;c.lineWidth=1.2;c.stroke();c.restore();return}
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

// 연쇄 번개: 0 한 줄기 / 1 곁가지 1 / 2 곁가지 2와 밝은 마디 / 진화 굵은 빛과 곁가지 3
function easeOutBack(t){const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)}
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
R0.fireball=(c,o,q,age)=>{if(o.t<2)return;const fly=o.small?0:.1;if(age<fly)return;const e=age-fly,r=o.r*(o.small?.75:1),sc=1-clamp((e-.5)/.6,0,1);soft(c,'#140806',o.x,o.y,r*.7,.5*sc)};
R.fireball=(c,o,q,age)=>{const fly=o.small?0:.1,r=o.r*(o.small?.75:1),k=N(o,[.7,.85,1,1.15]);c.globalCompositeOperation='lighter';
  if(age<fly){const t=age/fly,arc=Math.sin(t*Math.PI)*Math.min(26,Math.hypot(o.x-o.sx,o.y-o.sy)*.18),fx=o.sx+(o.x-o.sx)*t,fy=o.sy+(o.y-o.sy)*t-arc;
    if(!o.launched){o.launched=true;part({kind:'blob',x:o.sx,y:o.sy,vx:0,vy:0,life:.14,color:'#ffb35c',size:7*k,grow:10*k})}
    if(o.t>=1||Math.random()<.5)part({kind:'fire',x:fx+rnd(-2,2),y:fy+rnd(-2,2),vx:rnd(-12,12),vy:rnd(-22,-6),life:rnd(.18,.28),size:3*k,grow:7*k,drag:2});
    glow(c,'#ff7a2a',fx,fy,12*k*(1+.12*Math.sin(age*60)),.9);glow(c,'#ffc46b',fx,fy,7*k,.9);glow(c,'#fff4d6',fx,fy,3.5*k,1);return}
  const e=age-fly;
  if(!o.popped){o.popped=true;if(o.t>=2)hitStopFx(20);hitMarks(o.x,o.y,r,o.color);
    const n=N(o,[5,7,10,14]);for(let i=0;i<n;i++){const a=rnd(0,TAU),v=r*rnd(1.6,3.2)*k;part({kind:'fire',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.4,.7),size:r*.14,grow:r*rnd(.24,.34)*k,drag:5.5})}
    if(o.t>=1){sparks(o.x,o.y,'#ffc278',N(o,[0,6,10,14]),r*4,{life:1.3});for(let i=0;i<N(o,[0,2,4,5]);i++){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*r*.4,y:o.y+Math.sin(a)*r*.4,vx:Math.cos(a)*18,vy:-14,life:rnd(.9,1.2),color:'#2e2422',size:r*.25,grow:r*.5,drag:.9,add:false,t0:SK.clock+.12})}}}
  if(e<.08)glow(c,'#ffe2a8',o.x,o.y,r*.55*k,(1-e/.08)*.65);
  if(o.t>=1&&e<.3)band(c,o.x,o.y,r*(.3+ease(e/.3)*.8),r*.5,'#ff9a50',.12*(1-e/.3));
  if(o.t>=3&&e>.1&&e<.5)band(c,o.x,o.y,r*(.3+ease((e-.1)/.4)*1.05),r*.45,'#ffd08a',.1*(1-(e-.1)/.4));
  if(o.t>=2){const sc=1-clamp((e-.5)/.6,0,1),rand=srand(o.seed);for(let i=0;i<5;i++){const a=rand()*TAU,d=r*rand()*.45;glow(c,'#ff7a2a',o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,3.5,sc*(.5+.5*Math.sin(age*9+i*2))*.7*clamp((e-.3)/.2,0,1))}}};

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

// 방패 충격: 벌집 방호막이 순간 펼쳐지며 밀어냄. 0 방호막과 충격 / 1 밀려나는 먼지, 적 충돌 불꽃 / 2 튀는 파편 / 진화 금빛 테두리와 두 번째 충격
const sDome=(gold)=>tex('dome'+gold,224,(u,v,o)=>{const x=(u-.5)*2,y=(v-.5)*2,r=Math.hypot(x,y),S=.105,q=(Math.sqrt(3)/3*x-y/3)/S,rr=(2/3*y)/S;let cx=Math.round(q),cz=Math.round(rr),cy=Math.round(-q-rr);const dq=Math.abs(cx-q),dr=Math.abs(cz-rr),ds=Math.abs(cy+q+rr);if(dq>dr&&dq>ds)cx=-cy-cz;else if(dr>ds)cz=-cx-cy;
  const hx=S*Math.sqrt(3)*(cx+cz/2),hy=S*1.5*cz,ax=Math.abs(x-hx),ay=Math.abs(y-hy),d=Math.max(ax*.866+ay*.5,ay)/(S*.866),edge=sm(d,.8,.98),rim=sm(r,.55,.95),body=1-sm(r,.93,1),cell=.5+.5*fbm(cx*1.7+9,cz*1.7+4,1);
  const I=(edge*(.35+.65*rim)+(1-edge)*(.05+.3*rim*rim)*cell)*body;if(gold){o[0]=255;o[1]=225+20*edge;o[2]=170+60*edge}else{o[0]=185+70*edge;o[1]=205+50*edge;o[2]=235+20*edge}o[3]=clamp(I,0,1)});
function spawnGuard(o){add({k:'guard',...o,dur:N(o,[.5,.55,.6,.75]),rot:rnd(0,TAU)});const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,10);
  if(o.t>=1){dust(o.x,o.y,o.r,N(o,[0,8,10,12]),'#565a6a');for(const e of hit){const a=Math.atan2(e.y-o.y,e.x-o.x);sparks(e.x-Math.cos(a)*(e.r||10),e.y-Math.sin(a)*(e.r||10),'#eaf2ff',o.t>=3?5:3,220,{dir:a,spread:1.4,life:.8})}}
  if(o.t>=2)rocks(o.x,o.y,o.r*.7,'#5d5a66',o.t>=3?9:6,.75);hitStopFx(N(o,[0,14,22,30]))}
R.guard=(c,o,q)=>{const r=o.r;c.globalCompositeOperation='lighter';
  const pop=q<.22?.55+.5*ease(q/.22)*1.06:1.03+.12*(q-.22),al=q<.1?q/.1:1-easeIn((q-.1)/.9);
  img(c,sDome(0),o.x,o.y,r*pop,al*N(o,[.42,.48,.54,.58]),Math.PI/6);
  if(o.t>=3){img(c,sDome(1),o.x,o.y,r*pop*1.04,al*.28,Math.PI/6);const t2=clamp((q-.25)/.6,0,1);if(q>.25)band(c,o.x,o.y,r*(.3+ease(t2)*.95),r*.28,'#ffe6b0',.3*(1-t2))}
  const t=clamp(q/.5,0,1);band(c,o.x,o.y,r*(.25+ease(t)*.9),r*.3,mix(o.color,'#ffffff',.4),N(o,[.22,.26,.3,.34])*(1-t));
  if(q<.12)glow(c,'#ffffff',o.x,o.y,r*.4,(1-q/.12)*.6)};

// ---- 방패 충격 확정본에 쓰는 방패 문장 그림 (SK.v.shield='dome' 이면 예전 벌집 방호막)
const sShield=(gold)=>mk('shield2'+gold,128,(g,S)=>{const path=k=>{g.beginPath();g.moveTo(64-44*k,64-46*k);g.quadraticCurveTo(64,64-58*k,64+44*k,64-46*k);g.quadraticCurveTo(64+48*k,64+10*k,64,64+56*k);g.quadraticCurveTo(64-48*k,64+10*k,64-44*k,64-46*k);g.closePath()};
  const c1=gold?'255,226,160':'190,214,245',c2=gold?'255,244,214':'240,248,255';const gr=g.createLinearGradient(0,10,0,120);gr.addColorStop(0,`rgba(${c1},.5)`);gr.addColorStop(1,`rgba(${c1},.12)`);path(1);g.fillStyle=gr;g.fill();
  g.lineJoin='round';g.strokeStyle=`rgba(${c1},.35)`;g.lineWidth=9;g.stroke();g.strokeStyle=`rgba(${c2},.95)`;g.lineWidth=2.5;g.stroke();path(.72);g.strokeStyle=`rgba(${c2},.5)`;g.lineWidth=1.5;g.stroke();
  g.strokeStyle=`rgba(${c2},.7)`;g.lineWidth=3;g.beginPath();g.moveTo(44,50);g.lineTo(64,68);g.lineTo(84,50);g.moveTo(44,66);g.lineTo(64,84);g.lineTo(84,66);g.stroke()});
function guardHits(o){const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,10);if(o.t>=1)for(const e of hit){const a=Math.atan2(e.y-o.y,e.x-o.x);sparks(e.x-Math.cos(a)*(e.r||10),e.y-Math.sin(a)*(e.r||10),'#eaf2ff',o.t>=3?5:3,220,{dir:a,spread:1.4,life:.8})}hitStopFx(N(o,[0,14,22,30]))}
// S5: 방패 문장이 위에서 쿵 떨어지고 → 벌집 물결이 촥 퍼진 뒤 → 챙 하고 깨짐
const h2=(i,j,k)=>{let n=(i*374761393+j*668265263+k*2147483647)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296};
function spawnDrop(o){add({k:'drop',...o,dur:N(o,[.75,.8,.85,.95])});}
R0.drop=(c,o,q)=>{const hitT=.17,t=clamp(q/hitT,0,1);if(q<hitT){soft(c,'#020306',o.x,o.y,o.r*(.12+.3*t),.25+.4*t);return}const e=(q-hitT)/(1-hitT);soft(c,'#020306',o.x,o.y,o.r*.55,.6*(1-e));if(o.t>=2)band(c,o.x,o.y,o.r*(.3+ease(e/.5)*.9),o.r*.35,'#020306',N(o,[0,0,.12,.2])*(1-clamp(e/.5,0,1)))};
R.drop=(c,o,q,age)=>{const r=o.r,gold=o.t>=3?1:0,S=sShield(gold),hitT=.17,E=Math.min(62,r*N(o,[.4,.44,.48,.52]));c.globalCompositeOperation='lighter';
  // 1) 낙하: 위에서 빠르게 내려꽂힘(잔상과 속도선)
  if(q<hitT){const t=q/hitT,k=easeIn(t),y=o.y-(1-k)*110;for(let g=N(o,[1,2,3,3]);g>=0;g--){const kk=Math.max(0,k-g*.09);img(c,S,o.x,o.y-(1-kk)*110,E*(1.9-.9*kk),(g?.14:.3+.7*k))}
    c.globalAlpha=1;c.strokeStyle=`rgba(255,255,255,${.35*k})`;c.lineWidth=1.2;c.beginPath();for(const dx of[-.7,-.3,.3,.7]){c.moveTo(o.x+dx*E,y-E*.6);c.lineTo(o.x+dx*E,y-E*.6-40*k)}c.stroke();return}
  if(!o.hit){o.hit=true;shake=Math.max(shake,N(o,[1.5,3,5,8]));hitStopFx(N(o,[0,0,14,26]));
    const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<r+e.r).slice(0,10);for(const e of hit){const a=Math.atan2(e.y-o.y,e.x-o.x);sparks(e.x-Math.cos(a)*(e.r||10),e.y-Math.sin(a)*(e.r||10),'#eaf2ff',N(o,[2,3,4,5]),220,{dir:a,spread:1.4,life:.8})}
    dust(o.x,o.y,r*.9,N(o,[3,6,10,14]),'#565a6a');if(o.t>=1)rocks(o.x,o.y,r*.6,'#5d5a66',N(o,[0,4,8,13]),N(o,[.8,.9,1,1.1]));sparks(o.x,o.y,'#ffffff',N(o,[4,7,11,16]),r*3.2,{life:.9,size:1.7})}
  const e=(q-hitT)/(1-hitT);
  // 충격: 강한 섬광, 두꺼운 충격 띠, 찍힌 문장이 눌렸다 튐
  if(e<.16){glow(c,'#ffffff',o.x,o.y,Math.min(78,r*.55)*N(o,[.6,.75,.9,1])*(1+e*1.2),(1-e/.16)*N(o,[.3,.4,.5,.6]));glow(c,gold?'#ffe6b0':o.color,o.x,o.y,r*.8,(1-e/.16)*N(o,[.1,.16,.22,.3]))}
  if(e<.38){const t=e/.38;band(c,o.x,o.y,r*(.15+ease(t)*.95),r*.4,'#ffffff',N(o,[0,.06,.12,.2])*(1-t),.02)}
  {const sq=e<.16?1+N(o,[.03,.06,.1,.14])*Math.sin(e/.16*Math.PI):1;img(c,S,o.x,o.y,E*sq,(1-easeIn(clamp(e/.75,0,1)))*.9)}
  // 2) 벌집 물결: 칸마다 켜지는 때와 밝기, 남는 시간이 조금씩 달라 살아 움직이는 막처럼 보임
  const brk=.62,h=r*.105,hw=h*Math.sqrt(3),cols=Math.ceil(r*1.1/hw)+1,rows=Math.ceil(r*1.1/(h*1.5))+1,A=N(o,[.55,.62,.7,.78]),sd=o.seed&1023;c.lineJoin='round';
  if(e<1){const waves=o.t>=3?[0,.14]:[0];
    for(let j=-rows;j<=rows;j++)for(let i=-cols;i<=cols;i++){const cx=o.x+(i+(j&1?.5:0))*hw,cy=o.y+j*h*1.5,d=Math.hypot(cx-o.x,cy-o.y);if(d>r*1.02||d<r*.14)continue;const n1=h2(i,j,sd),n2=h2(i,j,sd+7),n3=h2(i,j,sd+13);if(n3<.12)continue;
      let al=0;for(const dl of waves){const t=clamp((e-dl)/(brk-dl),0,1.6),front=r*(.16+.9*ease(t))+(n1-.5)*h*2.2,x=front-d;if(x<-h*.6)continue;const lead=x<0?1+x/(h*.6):Math.exp(-x/(h*(1.4+3*n2)));al=Math.max(al,lead*(dl?.6:1))}
      al*=A*(.55+.6*n2);if(al<.05)continue;const sc=.62+.34*Math.min(1,al*1.6),fl=.85+.15*Math.sin(age*40+n1*30);
      c.globalAlpha=1;c.beginPath();for(let v=0;v<6;v++){const a=Math.PI/6+v*TAU/6,px=cx+Math.cos(a)*h*.92*sc,py=cy+Math.sin(a)*h*.92*sc;v?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();
      c.fillStyle=rgba(gold?'#ffe6b0':mix(o.color,'#ffffff',.25),al*.5*fl);c.fill();c.strokeStyle=rgba(gold?'#fff3d6':'#ffffff',al*.55*fl);c.lineWidth=.8;c.stroke()}
    const t=clamp(e/brk,0,1);band(c,o.x,o.y,r*(.16+.9*ease(t)),r*.3,mix(o.color,'#ffffff',.4),.14*(1-t*.6))}
  // 3) 파쇄: 물결 뒤쪽에서부터 칸이 깨져 파편이 계속 흘러나옴(멈췄다가 한꺼번에 터지지 않음)
  {const dt=Math.max(0,age-(o.last??age));o.last=age;const t=clamp(e/brk,0,1.3),front=r*(.16+.9*ease(Math.min(1,t)));
    if(e>.18&&e<brk*1.25){o.acc=(o.acc||0)+dt*N(o,[26,36,48,66])*(t>.8?1.8:1);while(o.acc>=1){o.acc-=1;const a=rnd(0,TAU),d=Math.max(r*.2,front-h*rnd(1.5,4.5)),big=Math.random()<.22,v=r*rnd(.4,1.5)*(big?.7:1),sz=h*(big?rnd(.7,1.15):rnd(.28,.6)),k=3+((Math.random()*3)|0);
      part({kind:'shard',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a+rnd(-.5,.5))*v,vy:Math.sin(a+rnd(-.5,.5))*v,life:rnd(.4,.8),size:sz,hmax:rnd(8,26),drag:rnd(1.6,2.6),rot:rnd(0,TAU),vr:rnd(-7,7),flip:rnd(8,18),ph:rnd(0,TAU),shape:Array.from({length:k},(_,m)=>{const an=m/k*TAU+rnd(-.4,.4),rr=rnd(.5,1);return[Math.cos(an)*rr,Math.sin(an)*rr]}),color:gold&&Math.random()<.5?'#ffe6b0':'#dcebff',add:true})}}}};

// 강타(파쇄 강타, 대표 스킬 충격): 0 파편 몇 개와 짧은 충격 / 1 압력 모으기와 흙먼지 / 2 많은 파편, 패인 자국과 열기 / 진화 큰 바위가 한 번 더 솟음
function spawnSmash(o,power){add({k:'smash',...o,dur:N(o,[.6,.7,.8,.9]),power})}
R0.smash=(c,o,q,age)=>{const hit=o.t>=1?.05:0;if(age<hit)return;const e=(age-hit)/(o.dur-hit),r=o.r;soft(c,'#050308',o.x,o.y,r*N(o,[.35,.45,.55,.6]),.55*(1-e));if(o.t>=2)band(c,o.x,o.y,r*(.3+ease(e/.8)*1.05),r*.3,'#050308',.28*(1-e))};
R.smash=(c,o,q,age)=>{const r=o.r,hit=o.t>=1?.05:0,P=o.power*N(o,[.75,.9,1,1.2]);c.globalCompositeOperation='lighter';
  if(age<hit){const t=age/hit;if(!o.quiet)band(c,o.x,o.y,r*(.95-t*.7),r*.16,mix(o.color,'#ffffff',.4),.2+t*.3);return}
  const e=(age-hit)/(o.dur-hit);
  if(!o.popped){o.popped=true;shake=Math.max(shake,N(o,[6,9,12,14])*o.power*(o.quiet?.3:1));if(!o.quiet)hitStopFx(N(o,[0,25,40,55]));rocks(o.x,o.y,r,'#6e6474',Math.round(N(o,[7,11,16,18])*o.power),P);if(o.t>=2)rocks(o.x,o.y,r*.5,'#857a8a',Math.round(5*o.power),P*1.3);if(o.t>=1)dust(o.x,o.y,r,N(o,[0,8,12,16]));sparks(o.x,o.y,'#fff0e0',N(o,[4,6,9,12]),r*4,{life:.8,size:1.6})}
  if(o.t>=3&&!o.pop2&&e>.22){o.pop2=true;rocks(o.x,o.y,r*1.1,'#857a8a',8,1.7);shake=Math.max(shake,10);dust(o.x,o.y,r*1.2,10)}
  if(e<.1)glow(c,'#fff2e0',o.x,o.y,r*N(o,[.28,.34,.4,.46]),(1-e/.1)*.7);
  if(e<.4)band(c,o.x,o.y,r*(.15+ease(e/.4)),r*.3,mix(o.color,'#ffffff',.35),N(o,[.25,.32,.4,.46])*(1-e/.4)*(o.quiet?.3:1),.05);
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

/* ---------- v6: 질감 기반 연출 ----------
   도형 대신 잡음(노이즈)으로 미리 만든 질감 그림을 쓴다: 불길, 얼음 바닥, 강착 원반, 빛살, 울림 무늬.
   모든 질감은 게임 시작 뒤 한가할 때 한 번만 만들어 두고, 전투 중에는 찍기만 한다. */
const PM=new Uint8Array(512);(()=>{const r=srand(1234),a=[...Array(256).keys()];for(let i=255;i>0;i--){const j=(r()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}for(let i=0;i<512;i++)PM[i]=a[i&255]})();
function vn(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),h=(i,j)=>PM[(PM[(xi+i)&255]+yi+j)&255]/255;return(h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
function fbm(x,y,o=3){let s=0,a=.5,f=1,n=0;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f);n+=a;a*=.5;f*=2}return s/n}
const sm=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function tex(key,S,fn){return mk(key,S,g=>{const im=g.createImageData(S,S),d=im.data,o=[0,0,0,0];for(let y=0;y<S;y++)for(let x=0;x<S;x++){fn((x+.5)/S,(y+.5)/S,o);const i=(y*S+x)*4;d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2];d[i+3]=o[3]*255}g.putImageData(im,0,0)})}
function ramp(t,stops,o){t=clamp(t,0,1);for(let i=1;i<stops.length;i++){if(t<=stops[i][0]){const a=stops[i-1],b=stops[i],k=(t-a[0])/(b[0]-a[0]||1);o[0]=a[1]+(b[1]-a[1])*k;o[1]=a[2]+(b[2]-a[2])*k;o[2]=a[3]+(b[3]-a[3])*k;return}}const z=stops[stops.length-1];o[0]=z[1];o[1]=z[2];o[2]=z[3]}
// 불길(오른쪽으로 뻗는 부채 한 조각) 8장면
const FIRE_R=[[0,90,14,8],[.3,200,50,18],[.55,255,120,40],[.8,255,200,110],[1,255,246,214]],FIRE_B=[[0,90,14,8],[.3,200,50,18],[.5,255,130,50],[.75,255,230,170],[1,200,228,255]];
const HALF=.46;
const sFire=(f,hot)=>tex('fire'+f+hot,112,(u,v,o)=>{const dx=u,dy=v-.5,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx),e=Math.abs(a)/HALF;
  const n=fbm(r*5.5-f*.55,a*5+f*.13+7,3),n2=fbm(r*11-f*1.1+3,a*9,2);
  let I=(1-sm(r,.15,.9))*(1-Math.pow(clamp(e,0,1.4),2))*1.0+(n-.5)*1.5*(r*.9+.12)+(n2-.5)*.35;I*=sm(r,0,.06)*(1-sm(r,.7,.97))*(1-sm(e,.72,1.05));I=clamp(I,0,1);
  ramp(I,hot?FIRE_B:FIRE_R,o);o[3]=sm(I,.08,.5)*.95});
// 강착 원반: 나선으로 감긴 빛줄기(가운데는 비어 있음)
const sDisk=()=>tex('disk',224,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx)+r*4.2,n=fbm(Math.cos(a)*2.6+9,Math.sin(a)*2.6+9+r*1.3,4),n2=fbm(Math.cos(a*2)*3+2,Math.sin(a*2)*3+r*5,2);
  const prof=sm(r,.2,.32)*(1-sm(r,.55,1)),I=clamp(prof*(.25+1.7*n*n+.5*n2*n2),0,1),heat=clamp(1.35-r*1.5,0,1);
  o[0]=120+70*heat*I+20*heat;o[1]=95+70*heat*I;o[2]=225;o[3]=I*.8});
// 빛살: 가운데서 뻗는 금빛 줄기
const sRays=()=>tex('rays',192,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),n=fbm(Math.cos(a)*5+4,Math.sin(a)*5+4,3),ray=Math.pow(sm(n,.42,.75),1.4);
  o[0]=255;o[1]=226+20*ray;o[2]=150+60*ray;o[3]=ray*sm(r,.04,.2)*Math.pow(clamp(1-r,0,1),1.1)*.95});
// 울림 무늬: 물결 세 겹이 한 장에(둘레 밝기가 고르지 않아 선처럼 안 보임)
const sRipple=(col)=>tex('rip'+col,192,(()=>{const[R_,G_,B_]=hex(col);return(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),n=fbm(Math.cos(a)*3+1,Math.sin(a)*3+1,2);
  let I=0;for(const[c0,w,k]of[[.9,.07,1],[.66,.05,.6],[.45,.04,.35]])I+=Math.exp(-Math.pow((r-c0)/w,2))*k;I*=sm(n,.38,.66)*1.5;o[0]=R_+(255-R_)*.35*I;o[1]=G_+(255-G_)*.35*I;o[2]=B_+(255-B_)*.35*I;o[3]=clamp(I,0,1)*(r<1?1:0)}})());
// 빛기둥(세로)
const sPillar=()=>tex('pillar',64,(u,v,o)=>{const x=Math.abs(u-.5)*2,I=Math.pow(clamp(1-x,0,1),2.2)*sm(v,0,.35)*(1-sm(v,.8,1)*.6);o[0]=255;o[1]=236;o[2]=180;o[3]=I});
// 부드러운 고리(광자 고리)
const sRing=()=>tex('ring',128,(u,v,o)=>{const r=Math.hypot(u-.5,v-.5)*2,I=Math.exp(-Math.pow((r-.8)/.07,2));o[0]=255;o[1]=240;o[2]=255;o[3]=I});
// 한가할 때 차례로 미리 만들기
(()=>{const jobs=[()=>sDome(0),()=>sDome(1),()=>sCrystal(),()=>sRime(),()=>sCold(),sDisk,sRays,sPillar,sRing,()=>sRipple('#aab4ff'),()=>sRipple('#7bdfd9')];for(let f=0;f<8;f++){jobs.push(()=>sFire(f,0))}for(let f=0;f<8;f+=2)jobs.push(()=>sFire(f,1));let i=0;const run=()=>{if(i>=jobs.length)return;try{jobs[i++]()}catch(_){}setTimeout(run,60)};setTimeout(run,1800)})();
function star(c,x,y,s,col,a){c.globalAlpha=1;c.fillStyle=rgba(col,a);c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.18,y-s*.18);c.lineTo(x+s,y);c.lineTo(x+s*.18,y+s*.18);c.lineTo(x,y+s);c.lineTo(x-s*.18,y+s*.18);c.lineTo(x-s,y);c.lineTo(x-s*.18,y-s*.18);c.closePath();c.fill()}
function img(c,s,x,y,rad,a,rot=0,sy=1){if(a<=.01)return;c.save();c.translate(x,y);if(sy!==1)c.scale(1,sy);if(rot)c.rotate(rot);c.globalAlpha=clamp(a,0,1);c.drawImage(s,-rad,-rad,rad*2,rad*2);c.restore()}

// 정밀 사격: 관통한 적마다 뒤로 터지는 파편, 탄피, 연기 꼬리. 0 가는 예광탄 / 1 총구 화염과 탄피 / 2 굵은 탄도와 연기 / 진화 쌍줄 섬광과 끝 폭발
R.beam=(c,o,q)=>{const dx=o.x2-o.x,dy=o.y2-o.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,a=Math.atan2(dy,dx);
  if(!o.init){o.init=true;const L2=len*len;let n=0;for(const e of enemies){if(n>=6||!(e.hp>0))continue;const t=clamp(((e.x-o.x)*dx+(e.y-o.y)*dy)/L2,0,1);if(Math.hypot(e.x-(o.x+dx*t),e.y-(o.y+dy*t))<16+(e.r||10)){n++;sparks(e.x+ux*8,e.y+uy*8,mix(o.color,'#ffffff',.3),N(o,[3,4,6,8]),260,{dir:a,spread:.9,life:.9});part({kind:'blob',x:e.x,y:e.y,vx:0,vy:0,life:.14,color:'#ffffff',size:8,grow:10})}}
    if(o.t>=1)part({kind:'rock',x:o.x,y:o.y,vx:-uy*70-ux*20,vy:ux*70-uy*20,life:.5,size:1.6,hmax:14,drag:2,rot:0,vr:20,shape:[[-1,-.5],[1,-.5],[1,.5],[-1,.5],[-1,0],[-1,-.2]],color:'#d9b25a',add:false});
    if(o.t>=2)for(let i=1;i<6;i++)part({kind:'smoke',x:o.x+dx*i/6,y:o.y+dy*i/6,vx:-uy*rnd(-8,8),vy:ux*rnd(-8,8)-6,life:rnd(.4,.6),color:'#6b7a74',size:3,grow:9,drag:1,add:false,t0:SK.clock+i*.012});
    if(o.t>=3){part({kind:'blob',x:o.x2,y:o.y2,vx:0,vy:0,life:.25,color:o.color,size:14,grow:30});sparks(o.x2,o.y2,'#ffffff',10,320)}}
  const head=ease(q/.2),tail=easeIn(clamp((q-.1)/.9,0,1)),hx=o.x+dx*head,hy=o.y+dy*head,tx=o.x+dx*tail,ty=o.y+dy*tail,fade=1-easeIn(q);
  c.globalCompositeOperation='lighter';c.lineCap='round';c.globalAlpha=1;
  let g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba(o.color,.34*fade));c.strokeStyle=g;c.lineWidth=N(o,[5,7,9,12]);c.beginPath();c.moveTo(tx,ty);c.lineTo(hx,hy);c.stroke();
  g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(o.color,0));g.addColorStop(.7,rgba(mix(o.color,'#ffffff',.3),fade));g.addColorStop(1,rgba('#ffffff',fade));c.strokeStyle=g;c.lineWidth=N(o,[1.4,1.8,2.2,2.6]);c.stroke();
  if(o.t>=3)for(const s of[-1,1]){const w=Math.sin(q*9)*5*s;c.strokeStyle=rgba(mix(o.color,'#ffffff',.5),.5*fade);c.lineWidth=1;c.beginPath();c.moveTo(tx-uy*w,ty+ux*w);c.quadraticCurveTo((tx+hx)/2+uy*w*2,(ty+hy)/2-ux*w*2,hx,hy);c.stroke()}
  if(head<1)glow(c,'#ffffff',hx,hy,N(o,[6,8,10,13]),1);
  const mq=q/.22;if(mq<1){const mx=o.x+ux*12,my=o.y+uy*12;glow(c,'#ffd9a0',mx,my,N(o,[12,18,24,30])*(1-mq*.5),1-mq);
    if(o.t>=1){const k=N(o,[0,.8,1,1.25]);c.save();c.translate(mx,my);c.rotate(a);c.globalAlpha=1;c.fillStyle=rgba('#fff3d6',1-mq);for(const[l,w,r]of[[24*k,3.4*k,0],[11*k,2.4*k,1.1],[11*k,2.4*k,-1.1]]){c.save();c.rotate(r);c.beginPath();c.moveTo(0,-w);c.lineTo(l*(1-mq*.4),0);c.lineTo(0,w);c.closePath();c.fill();c.restore()}c.restore()}}};

// 빙결 파동: 얼음 가시가 안에서 바깥으로 차례로 솟는 물결 + 금 간 얼음 바닥. 0 가시 한 겹 / 1 두 겹 / 2 세 겹과 얼어붙는 적 / 진화 큰 가시, 산산조각, 반짝임
const sCrystal=()=>mk('crystal',96,g=>{drawCrystal(g,48,92,84,0)});
function crystal(c,x,y,h,rot){const k=h/84;c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1;c.drawImage(sCrystal(),-48*k,-92*k,96*k,96*k);c.restore()}
function drawCrystal(c,x,y,h,rot){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1;for(const[a,sc]of[[-.42,.6],[.45,.52],[0,1]]){c.save();c.rotate(a);const H=h*sc,W=H*.2;
  c.fillStyle='rgba(44,128,172,.9)';c.beginPath();c.moveTo(-W,0);c.lineTo(-W*.8,-H*.7);c.lineTo(0,-H);c.lineTo(0,0);c.closePath();c.fill();
  c.fillStyle='rgba(176,232,250,.95)';c.beginPath();c.moveTo(0,0);c.lineTo(0,-H);c.lineTo(W*.8,-H*.7);c.lineTo(W,0);c.closePath();c.fill();
  c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(0,-H);c.lineTo(W*.8,-H*.7);c.lineTo(W*.25,-H*.55);c.closePath();c.fill();c.restore()}c.restore()}
// 서리 바닥: 잡음으로 만든 성에(금이나 테두리 없음), 군데군데 반짝이는 얼음 알갱이
const sRime=()=>tex('rime',192,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),body=1-sm(r,.35,.98),streak=fbm(Math.cos(a)*10+r*1.5,Math.sin(a)*10+r*1.5,3),soft2=fbm(u*5,v*5,2);
  o[0]=90+60*streak;o[1]=185+40*streak;o[2]=255;o[3]=clamp(body*(.2+.4*streak*streak+.15*soft2),0,1)});
// 냉기 앞머리: 넓고 흐린 띠가 잡음으로 흩어짐
const sCold=()=>tex('cold',192,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),n=fbm(Math.cos(a)*7+r*6,Math.sin(a)*7+r*6,3),I=Math.exp(-Math.pow((r-.78)/.13,2))*(.15+1.1*n*n);o[0]=200;o[1]=236;o[2]=255;o[3]=clamp(I*.7,0,1)*(r<1?1:0)});
function spawnFrost(o){const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,12).map(e=>({e,x:e.x,y:e.y,d:Math.hypot(e.x-o.x,e.y-o.y)/o.r,s:N(o,[0,.75,1,1.25])*(.85+.3*Math.random()),rot:rnd(-.35,.35)}));
  add({k:'frost',...o,dur:N(o,[.85,1,1.1,1.25]),rot:rnd(0,TAU),hit});
  for(let i=0;i<N(o,[8,12,16,22]);i++){const a=rnd(0,TAU),v=o.r*rnd(1.7,2.4);part({kind:'mist',x:o.x+Math.cos(a)*o.r*.15,y:o.y+Math.sin(a)*o.r*.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.75),color:'#d7f3ff',size:o.r*.1,grow:o.r*.24,drag:3})}
  for(let i=0;i<N(o,[6,10,14,20]);i++){const a=rnd(0,TAU),v=o.r*rnd(1.2,2.6);part({kind:'mote',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.9),color:'#ffffff',size:rnd(1,1.8),drag:2.6})}}
R0.frost=(c,o,q)=>{const s=ease(q/.4),fade=1-easeIn(clamp((q-.55)/.45,0,1));soft(c,'#0c2a44',o.x,o.y,o.r*(.15+1.0*s),.4*fade);c.globalCompositeOperation='lighter';img(c,sRime(),o.x,o.y,o.r*(.15+1.05*s),N(o,[.5,.6,.7,.8])*fade,o.rot)};
R.frost=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';
  for(const dl of o.t>=3?[0,.2]:[0]){const qq=(q-dl)/(1-dl);if(qq<0||qq>.6)continue;const t=qq/.6;img(c,sCold(),o.x,o.y,r*(.15+1.05*ease(t))/.78,(1-easeIn(t))*N(o,[.4,.48,.55,.62])*(dl?.7:1),o.rot+dl*9)}
  if(q<.15)glow(c,'#e9fbff',o.x,o.y,r*.35,(1-q/.15)*.45);
  const brk=o.dur*.72;
  for(const h of o.hit){const t0=h.d*.26,lt=(age-t0)/.12;if(lt<0)continue;const alive=h.e.hp>0,x=alive?h.e.x:h.x,y=alive?h.e.y:h.y,er=h.e.r||10;
    if(age>brk){if(!h.done){h.done=true;if(o.t>=1){for(let i=0;i<N(o,[0,3,5,8]);i++){const a=rnd(0,TAU),v=rnd(60,150);part({kind:'ishard',x,y:y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,life:rnd(.3,.5),size:rnd(2.5,4.5)*h.s,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}part({kind:'mist',x,y:y-4,vx:0,vy:-12,life:.5,color:'#cfefff',size:6,grow:14,drag:1})}}continue}
    const f=Math.min(1,lt);c.globalCompositeOperation='lighter';glow(c,'#8fdcff',x,y,er*2.3,.55*f);
    if(o.t>=1){c.globalCompositeOperation='source-over';const g=lt<1?ease(lt)*1.15:lt<1.7?1.15-(lt-1)/.7*.15:1,H=(er+12)*h.s*g;crystal(c,x-er*.5,y+er*.5,H*.8,h.rot-.5);crystal(c,x+er*.55,y+er*.5,H*.7,h.rot+.55);crystal(c,x,y+er*.7,H,h.rot);
      if(o.t>=2&&lt>1&&((age*6+h.d*7)%1)<.12){c.globalCompositeOperation='lighter';star(c,x+3,y-H*.7,5,'#ffffff',.9)}}
    c.globalCompositeOperation='lighter'}};

// 중력구체: 블랙홀. 기울어진 강착 원반이 돌고, 검은 구와 빛 고리, 빨려드는 빛. 0 작은 구와 옅은 원반 / 1 밝은 원반 / 2 뒤로 휘어 보이는 빛 고리와 파편 / 진화 위아래 분출과 큰 붕괴
function spawnGravity(o){add({k:'grav',...o,dur:N(o,[.8,.9,1,1.1])});for(let i=0;i<N(o,[0,0,8,12]);i++){const a=rnd(0,TAU),d=o.r*rnd(.75,1.05);part({kind:'rock',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)-Math.sin(a)*.6)*d*1.5,vy:(-Math.sin(a)+Math.cos(a)*.6)*d*1.5,life:rnd(.5,.7),size:rnd(1.6,2.8),hmax:rnd(6,14),drag:.3,rot:rnd(0,TAU),vr:rnd(-10,10),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}}
R0.grav=(c,o,q)=>{const pre=.8;if(q>=pre)return;soft(c,'#05020c',o.x,o.y,o.r*.9*ease(q/.2),.55)};
R.grav=(c,o,q,age)=>{const r=o.r,pre=.8,K=N(o,[.72,.84,.95,1.08]),on=ease(q/.2),spin=-age*2.2,D=sDisk();
  if(q<pre){const sh=1-.12*clamp(q/pre,0,1),rd=r*K*on*sh,hole=rd*.25,al=N(o,[.4,.45,.5,.5]);
    c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,rd*1.05,.08);
    img(c,D,o.x,o.y,rd,al,spin);                                         // 위에서 본 소용돌이 원반
    if(o.t>=2)img(c,D,o.x,o.y,rd*.62,al*.6,-spin*1.6+1);                 // 안쪽에서 반대로 도는 빠른 띠
    if(o.t>=3)img(c,D,o.x,o.y,rd*1.22,.13,spin*.5+2);                    // 진화: 바깥으로 넓게 퍼진 옅은 팔
    c.globalCompositeOperation='source-over';soft(c,'#020105',o.x,o.y,hole*1.9,.95);c.globalAlpha=1;c.fillStyle='#020105';c.beginPath();c.arc(o.x,o.y,hole,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';img(c,sRing(),o.x,o.y,hole*1.3,N(o,[.3,.38,.45,.5]));
    if(Math.random()<N(o,[.3,.45,.6,.8])){const a=rnd(0,TAU),d=r*rnd(.85,1.1),tg=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(tg)*.9-Math.cos(a))*d*2.4,vy:(Math.sin(tg)*.9-Math.sin(a))*d*2.4,life:.3,color:'#d9ccff',size:1.1,drag:2})}}
  else{const e=(q-pre)/(1-pre);c.globalCompositeOperation='lighter';if(!o.popped){o.popped=true;if(o.t>=1)sparks(o.x,o.y,'#e6dcff',N(o,[0,6,10,16]),r*3.2);hitStopFx(N(o,[0,0,20,28]));shake=Math.max(shake,N(o,[1,2,4,6]))}
    img(c,D,o.x,o.y,r*K*(1-ease(e))*.9,(1-e)*.6,spin*1.5);glow(c,'#e6dcff',o.x,o.y,(r*.22*(1-e)+3)*K,(1-e)*.7);glow(c,o.color,o.x,o.y,r*.8*K*ease(e),.28*(1-e))}};

// 광휘 파동: 금빛 빛살이 퍼지며 돌고, 맞은 적 위로 빛기둥이 내리꽂힘. 0 빛살과 물결 / 1 빛기둥 몇 개 / 2 모든 적에 빛기둥, 회복 빛 / 진화 겹빛살, 큰 빛기둥, 두 번째 물결
function spawnDawn(o){const hit=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.r+e.r).slice(0,N(o,[0,4,10,12]));
  add({k:'dawn',...o,dur:N(o,[.8,.9,1,1.1]),rot:rnd(0,TAU),hit:hit.map((e,i)=>({e,x:e.x,y:e.y,dl:.08+i*.025}))});
  for(let i=0;i<N(o,[6,10,16,22]);i++){const a=rnd(0,TAU),d=rnd(.1,.4)*o.r,v=o.r*rnd(1.3,2.1);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.5,.75),color:'#ffe9b0',size:rnd(1.2,2.2),drag:3})}
  for(let i=0;i<N(o,[0,0,5,8]);i++)part({kind:'mote',x:o.x+rnd(-10,10),y:o.y+rnd(-6,10),vx:rnd(-6,6),vy:rnd(-60,-30),life:rnd(.6,.9),color:'#d9ffcf',size:rnd(1.4,2.2),drag:.8})}
R.dawn=(c,o,q,age)=>{const r=o.r,s=ease(q/.4),f=1-easeIn(clamp((q-.3)/.7,0,1));c.globalCompositeOperation='lighter';
  img(c,sRays(),o.x,o.y,r*(.3+.85*s),N(o,[.55,.7,.8,.9])*f,o.rot+age*.5);
  if(o.t>=3)img(c,sRays(),o.x,o.y,r*(.2+.7*s),.6*f,-o.rot-age*.8);
  for(const[d,w,a]of[[0,.36,.34],[.18,.24,.22]].slice(0,o.t>=3?2:1)){const t=clamp((q-d)/.65,0,1);if(q<d||t>=1)continue;band(c,o.x,o.y,r*(.12+ease(t)*.95),r*w,'#ffe2a0',a*(1-easeIn(t)),.12)}
  glow(c,'#fff0c4',o.x,o.y,r*N(o,[.22,.28,.32,.38]),.6*f);if(o.t>=2)glow(c,'#c9ffd0',o.x,o.y-4,14,.5*f);
  const P=sPillar(),H=N(o,[0,54,70,96]),Wd=N(o,[0,14,18,24]);
  for(const h of o.hit){const t=(age-h.dl)/.42;if(t<0||t>1)continue;const x=h.e.hp>0?h.e.x:h.x,y=h.e.hp>0?h.e.y:h.y,w=Wd*(t<.2?t/.2:1-(t-.2)/.8*.7),al=t<.15?t/.15:1-easeIn((t-.15)/.85);
    c.globalAlpha=al;c.drawImage(P,x-w/2,y-H,w,H+6);glow(c,'#fff3cf',x,y,Wd*1.1,al*.8);if(!h.fx&&t>.1){h.fx=true;sparks(x,y,'#ffe9b0',o.t>=3?5:3,150,{life:.8})}}};

// 탐지 파동: 전파가 지나가는 자리에 격자가 켜지고, 적은 조준 표식에 잠김. 0 전파와 격자 / 1 회전 탐지 / 2 적 위 정보 빛줄기 / 진화 두 번째 전파, 큰 표식
R.scan=(c,o,q,age)=>{const r=o.r,fadeA=1-easeIn(clamp((q-.45)/.55,0,1)),sw=age*TAU*1.4;c.globalCompositeOperation='lighter';c.globalAlpha=1;
  for(const dl of o.t>=3?[0,.22]:[0]){const qq=(q-dl)/(1-dl);if(qq<0)continue;const s=ease(qq/.5),front=r*(.1+s*.92),fade=1-easeIn(clamp((qq-.4)/.6,0,1));
    band(c,o.x,o.y,front,r*.34,o.color,.16*fade*(dl?.7:1),.03);
    const g=r*.13,n=Math.ceil(r/g)+1;c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),.9*fade);c.lineWidth=1.3;c.beginPath();
    for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const cx=o.x+i*g,cy=o.y+j*g,d=Math.hypot(cx-o.x,cy-o.y);if(Math.abs(d-front)>g*1.3)continue;const k=4.5*(1-Math.abs(d-front)/(g*1.3));c.moveTo(cx-k,cy);c.lineTo(cx+k,cy);c.moveTo(cx,cy-k);c.lineTo(cx,cy+k)}c.stroke()}
  const s0=ease(q/.5);
  if(o.t>=1){for(let i=0;i<12;i++){const a0=sw-i*.075,a1=sw-(i+1)*.075;c.fillStyle=rgba(o.color,.13*(1-i/12)*fadeA);c.beginPath();c.moveTo(o.x,o.y);c.arc(o.x,o.y,r*s0,a1,a0);c.closePath();c.fill()}}
  const P=o.t>=2?sPillar():null;
  for(const e of o.marks||[]){if(!e||e.hp<=0)continue;const sz=((e.r||10)+5)*(o.t>=3?1.2:1),k=Math.min(1,q*4),b=5;
    if(P){c.globalAlpha=.35*fadeA;c.drawImage(P,e.x-5,e.y-46,10,48)}
    c.globalAlpha=1;c.strokeStyle=rgba(o.color,.9*fadeA);c.lineWidth=1.2;c.save();c.translate(e.x,e.y);c.rotate((1-k)*.8);c.scale(1.5-.5*k,1.5-.5*k);for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.beginPath();c.moveTo(sx*sz,sy*(sz-b));c.lineTo(sx*sz,sy*sz);c.lineTo(sx*(sz-b),sy*sz);c.stroke()}
    if(o.t>=1){c.fillStyle=rgba('#ffffff',.9*fadeA*(.5+.5*Math.sin(age*18)));c.fillRect(-1.5,-sz-5,3,3)}c.restore()}};

// 반향 파동: 공기가 떨리듯 겹쳐 번지는 울림 무늬, 바닥 먼지가 밀려남. 울림 1 / 2 / 3 / 진화 4와 가운데 충격
R.sound=(c,o,q,age)=>{const r=o.r,n=N(o,[1,2,3,4]),gap=.14,S=sRipple('#aab4ff');c.globalCompositeOperation='lighter';
  for(let w=0;w<n;w++){const d=w*gap,t=clamp((q-d)/.55,0,1);if(q<d||t>=1)continue;
    if(!o['w'+w]){o['w'+w]=1;shake=Math.max(shake,2+o.t);if(o.t>=1)dust(o.x,o.y,r*.9,N(o,[0,5,7,9]),'#55507a');for(let i=0;i<N(o,[4,6,8,10]);i++){const a=rnd(0,TAU),v=r*rnd(1.3,1.8);part({kind:'mote',x:o.x+Math.cos(a)*r*.15,y:o.y+Math.sin(a)*r*.15,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,color:'#d5dbff',size:1.3,drag:2.4})}}
    const rad=r*(.2+ease(t)*.95)/.9,al=(1-t)*N(o,[.5,.55,.6,.66]),j=Math.sin(age*70+w)*1.5;
    img(c,S,o.x+j,o.y,rad,al,w*1.3+age*.6);img(c,S,o.x-j,o.y,rad*.985,al*.5,w*1.3-age*.4+1)}
  if(q<.14)glow(c,'#d5dbff',o.x,o.y,r*N(o,[.25,.3,.36,.45]),(1-q/.14)*.6)};
R.echo2=(c,o,q)=>{c.globalCompositeOperation='lighter';img(c,sRipple('#aab4ff'),o.x,o.y,o.r*(.4+.7*ease(q)),.35*(1-q),q*2)};

// 불바다: 바닥에 남아 일렁이는 불길 (화염탄 고폭 탄두 갈래의 지속 구역)
// 불장판(고폭 탄두): 불구름이 아니라 바닥 자체가 달궈져 지글지글 끓는 것. 그을린 바닥에 달아오른 금이 깔리고,
// 여기저기서 작은 기포가 부풀었다 톡 터지며 짧은 불꽃과 불티가 튐. 모두 바닥에 낮게 붙어 있어 위의 적이 그대로 보임
const sScorch=f=>tex('scorch2'+f,160,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),edge=.8+.14*(fbm(Math.cos(a)*1.8+3,Math.sin(a)*1.8+3,2)-.5)*2,m=1-sm(r,edge-.22,edge);
  const n=fbm(dx*7+f*2.3,dy*7+11,3),vein=Math.pow(1-Math.abs(n-.5)*2,22),n2=fbm(dx*15+5,dy*15+f*3.1,2),hot=clamp(vein*1.1+Math.pow(1-Math.abs(n2-.5)*2,30)*.5,0,1)*m;
  if(hot>.1){ramp(.22+hot*.55,FIRE_R,o);o[3]=sm(hot,.1,.6)*.85}else{o[0]=14;o[1]=7;o[2]=6;o[3]=.42*m}});
R0.burn=(c,o,q,age)=>{const r=o.r,ig=clamp(age/.3,0,1),end=1-clamp((q-.72)/.28,0,1),al=ig*end,S=r*2.3*(.6+.4*ease(ig));
  soft(c,'#0c0504',o.x,o.y,r*1.05,.45*al);const k=.5+.5*Math.sin(age*2.2);c.globalAlpha=al*(1-k*.6);c.drawImage(sScorch(0),o.x-S/2,o.y-S/2,S,S);c.globalAlpha=al*k*.6;c.drawImage(sScorch(1),o.x-S/2,o.y-S/2,S,S)};
R.burn=(c,o,q,age)=>{const r=o.r,ig=clamp(age/.3,0,1),end=1-clamp((q-.72)/.28,0,1),al=ig*end;c.globalCompositeOperation='lighter';
  if(!o.bub){const rand=srand(o.seed);o.bub=[];for(let i=0;i<N(o,[12,15,18,22]);i++)o.bub.push({a:rand()*TAU,d:Math.sqrt(rand())*.8,per:.45+rand()*.5,ph:rand(),n:-1,s:.7+rand()*.7})}
  // 달아오른 금이 숨 쉬듯 밝아졌다 어두워짐
  const S=r*2.3*(.6+.4*ease(ig));glow(c,'#ff5a1e',o.x,o.y,r*.95,.06*al*(.7+.3*Math.sin(age*13)));
  // 기포: 부풀다가 톡 터짐
  for(const b of o.bub){const u=(age/b.per+b.ph),n=Math.floor(u),t=u-n,x=o.x+Math.cos(b.a+n*2.4)*b.d*r*(.6+.4*ease(ig)),y=o.y+Math.sin(b.a+n*2.4)*b.d*r*(.6+.4*ease(ig))*.95;
    if(t<.8){const k=t/.8;glow(c,'#ff7a2a',x,y,(3+7*k)*b.s,.55*al*k);glow(c,'#ffd27a',x,y,(1.2+3*k)*b.s,.8*al*k)}
    else{const k=(t-.8)/.2;glow(c,'#fff4d6',x,y,(10+8*k)*b.s,.7*al*(1-k));if(b.n!==n&&al>.2){b.n=n;part({kind:'fire',x,y,vx:rnd(-6,6),vy:rnd(-55,-28),life:rnd(.18,.3),size:3*b.s,grow:6*b.s,drag:2});if(Math.random()<.6)part({kind:'spark',x,y,vx:rnd(-40,40),vy:rnd(-110,-50),life:rnd(.25,.45),color:'#ffc278',size:1.2,drag:1})}}}
  if(Math.random()<.05*al+(1-end)*.12)part({kind:'smoke',x:o.x+rnd(-r,r)*.6,y:o.y+rnd(-r,r)*.5,vx:rnd(-5,5),vy:-20,life:rnd(.6,.9),color:'#2e2422',size:6,grow:14,drag:1,add:false})};
// 조명탄처럼 한 발이 올라가 공중에서 갈라져 여러 곳에 차례로 떨어짐(확산 폭발). o.pts=[[x,y,착탄 시각]]
R.flare=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const UP=o.up,ax=o.ax,ay=o.ay;
  if(age<UP){const t=1-Math.pow(1-age/UP,2),x=o.x+(ax-o.x)*t,y=o.y+(ay-o.y)*t;glow(c,'#ff7a2a',x,y,11,.9);glow(c,'#fff4d6',x,y,4.5,1);if(Math.random()<.7)part({kind:'fire',x,y,vx:rnd(-8,8),vy:rnd(6,22),life:.2,size:2.5,grow:6,drag:2});return}
  if(!o.split){o.split=true;sparks(ax,ay,'#ffc278',N(o,[10,13,16,20]),240,{life:.9,size:1.6});part({kind:'blob',x:ax,y:ay,vx:0,vy:0,life:.2,color:'#ffd27a',size:12,grow:46});for(let i=0;i<6;i++){const a=rnd(0,TAU);part({kind:'fire',x:ax,y:ay,vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:rnd(.25,.4),size:6,grow:16,drag:4})}shake=Math.max(shake,2)}
  if(age-UP<.12)glow(c,'#fff4d6',ax,ay,40*(1+(age-UP)*5),.8*(1-(age-UP)/.12));
  for(const pt of o.pts){const t=clamp((age-UP)/(pt[2]-UP),0,1);if(t>=1){if(!pt[3]){pt[3]=1;const R=o.r;for(let i=0;i<N(o,[6,8,10,12]);i++){const a=rnd(0,TAU),v=R*rnd(1.4,2.6);part({kind:'fire',x:pt[0],y:pt[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.35,.6),size:R*.12,grow:R*.3,drag:5})}sparks(pt[0],pt[1],'#ffc278',N(o,[5,7,9,11]),R*4,{life:1.1,size:1.5});part({kind:'blob',x:pt[0],y:pt[1],vx:0,vy:0,life:.14,color:'#fff4d6',size:R*.3,grow:R*.7});shake=Math.max(shake,N(o,[2,3,4,5]))}continue}
    if(Math.random()<.8){const e1=t*t;part({kind:'fire',x:ax+(pt[0]-ax)*e1,y:ay+(pt[1]-ay)*e1,vx:rnd(-8,8),vy:rnd(-14,6),life:.22,size:3,grow:8,drag:2})}const e=t*t,x=ax+(pt[0]-ax)*e,y=ay+(pt[1]-ay)*e,e0=Math.max(0,t-.14)**2,x0=ax+(pt[0]-ax)*e0,y0=ay+(pt[1]-ay)*e0,g=c.createLinearGradient(x0,y0,x,y);g.addColorStop(0,rgba('#ff7a2a',0));g.addColorStop(1,rgba('#ffd27a',.9));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=4.5;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x,y);c.stroke();glow(c,'#ff7a2a',x,y,14,.9);glow(c,'#fff4d6',x,y,5.5,1)}};
// 분열 폭탄의 작은 폭탄: 터진 자리에서 통통 튀어 나가 떨어짐
R0.bomblet=(c,o,q)=>{const x=o.x+(o.x2-o.x)*q,y=o.y+(o.y2-o.y)*q;c.globalAlpha=.35;c.fillStyle='#000';c.beginPath();c.ellipse(x,y+2,5,2.5,0,0,TAU);c.fill()};
R.bomblet=(c,o,q)=>{const x=o.x+(o.x2-o.x)*q,y=o.y+(o.y2-o.y)*q-Math.sin(q*Math.PI)*N(o,[20,24,28,32]);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#2a1c18';c.beginPath();c.arc(x,y,4.2,0,TAU);c.fill();c.globalCompositeOperation='lighter';glow(c,'#ff7a2a',x,y,9,.85);glow(c,'#fff4d6',x-1,y-2,3,.9*(.6+.4*Math.sin(q*40)));if(Math.random()<.5)part({kind:'fire',x,y,vx:rnd(-6,6),vy:rnd(-10,4),life:.16,size:2,grow:4,drag:2})};
// 고전압: ① 주변의 전기가 손끝으로 빨려 들며 빛 구슬이 커짐(예고) → ② 가는 선행 방전이 표적을 더듬음 → ③ 굵은 줄기가 가지를 치며 번쩍(절정)
// → ④ 표적에서 전기가 터지고 전류 고리 두 겹이 퍼짐 → 줄기 자리에 불티만 떨어지고 끝. 줄기는 남기지 않음
R0.surge=(c,o,q,age)=>{if(age<.2)return;const f=1-easeIn(clamp((age-.2)/(o.dur-.2),0,1));soft(c,'#08060c',o.x2,o.y2,o.r*.8,.6*f)};
R.surge=(c,o,q,age)=>{c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';const CH=.15,LD=.2,ST=.4,K=N(o,[1,1.12,1.28,1.5]),core='#fffbe6',nx=-(o.y2-o.y),ny=o.x2-o.x,l=Math.hypot(nx,ny)||1;
  if(age<LD){const k=clamp(age/CH,0,1),tick=Math.floor(age/.03),rand=srand(o.seed+tick*7);
    // 빨려 드는 띠와 잔 번개, 커지는 구슬
    band(c,o.x,o.y,(46-34*k)*K,10*K,o.color,.3*k);glow(c,o.color,o.x,o.y,(10+22*k)*K,.45+.4*k);glow(c,'#ffffff',o.x,o.y,(3+7*k)*K,.95);
    for(let i=0;i<3+Math.round(4*k);i++){const a=rand()*TAU,d=(44-22*k)*K*(.7+rand()*.5);c.globalAlpha=1;c.strokeStyle=rgba(core,.9);c.lineWidth=1.1;strokePath(c,boltPath(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,o.x,o.y,o.seed+i*13+tick*5,.4))}
    if(Math.random()<.6){const a=rnd(0,TAU),d=40*K;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*220,vy:-Math.sin(a)*220,life:.16,color:core,size:1.3,drag:0})}
    if(age>=CH){c.strokeStyle=rgba(core,.6);c.lineWidth=1.1;strokePath(c,boltPath(o.x,o.y,o.x2,o.y2,o.seed+tick*11,.22))}return}
  if(!o.hit){o.hit=true;shake=Math.max(shake,N(o,[6,7,9,11]));hitStopFx(N(o,[0,24,34,44]));sparks(o.x2,o.y2,core,N(o,[14,17,21,26]),380,{life:1,size:1.8});rocks(o.x2,o.y2,o.r*.3,'#4a4652',N(o,[2,3,5,6]),.7);
    for(let i=0;i<N(o,[5,6,8,10]);i++){const t=Math.random();part({kind:'spark',x:o.x+(o.x2-o.x)*t,y:o.y+(o.y2-o.y)*t,vx:rnd(-40,40),vy:rnd(20,90),life:rnd(.3,.5),color:core,size:1.3,drag:1,t0:SK.clock+.12})}}
  if(age<ST){const u=(age-LD)/(ST-LD),lin=u<.35?1:1-Math.pow((u-.35)/.65,1.6),seed=o.seed+Math.floor(age/.03)*977,main=boltPath(o.x,o.y,o.x2,o.y2,seed,.12);
    c.globalAlpha=1;c.strokeStyle=rgba(o.color,.14*lin);c.lineWidth=34*K;strokePath(c,main);
    for(const[d,wk]of[[0,1],[-6,.65],[6,.65],[-12,.35],[12,.35]].slice(0,o.t>=2?5:3)){const path=d?boltPath(o.x+nx/l*d,o.y+ny/l*d,o.x2,o.y2,seed+d*31,.14):main;c.strokeStyle=rgba(o.color,.24*lin*wk);c.lineWidth=18*K;strokePath(c,path);c.strokeStyle=rgba(mix(o.color,'#ffffff',.45),.92*lin*wk);c.lineWidth=6.5*K*wk;strokePath(c,path);c.strokeStyle=rgba('#ffffff',lin*wk);c.lineWidth=2.6*K*wk;strokePath(c,path)}
    // 줄기에서 뻗는 가지
    const rand=srand(seed+3);for(let i=0;i<N(o,[4,5,7,9]);i++){const j=Math.floor(main.length*(.12+rand()*.72)),sd=rand()<.5?1:-1,ba=Math.atan2(o.y2-o.y,o.x2-o.x)+sd*(.5+rand()*.7),len=(24+rand()*44)*K;c.strokeStyle=rgba(core,.8*lin);c.lineWidth=1.3*K;strokePath(c,boltPath(main[j][0],main[j][1],main[j][0]+Math.cos(ba)*len,main[j][1]+Math.sin(ba)*len,seed+i*71,.28))}
    glow(c,'#ffffff',o.x2,o.y2,52*K,lin);glow(c,o.color,o.x2,o.y2,o.r*1.2,lin*.55);glow(c,o.color,o.x,o.y,26*K,lin*.7);
    // 표적에서 터지는 전기
    const rb=srand(seed+9);for(let i=0;i<N(o,[6,7,9,11]);i++){const a=rb()*TAU,d=o.r*(.45+rb()*.55)*Math.min(1,u*3+.3);c.strokeStyle=rgba(core,.9*lin);c.lineWidth=1.5*K;strokePath(c,boltPath(o.x2,o.y2,o.x2+Math.cos(a)*d,o.y2+Math.sin(a)*d,seed+i*19,.25))}}
  for(let w=0;w<2;w++){const st=LD+.02+w*.1,rt=(age-st)/(o.dur-st);if(rt<=0||rt>=1)continue;const e=1-Math.pow(1-rt,2.2);c.globalAlpha=1;elecRing(c,{x:o.x2,y:o.y2},o.r*(.15+1.05*e),Math.pow(1-rt,1.2)*(w?.6:1),o.seed+Math.floor(age/.04)*31+w*77,K*(w?1:1.5),o.color,core)}};
// 전도 확장: 맞은 적에서 작은 전류 고리가 퍼져 주변으로 옮겨붙음
R.ripple=(c,o,q,age)=>{c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';if(!o.init){o.init=true;sparks(o.x,o.y,'#fffbe6',3,170,{life:.6,size:1.3})}const e=1-Math.pow(1-q,2);c.globalAlpha=1;elecRing(c,o,o.r*(.15+.9*e),Math.pow(1-q,1.3),o.seed+Math.floor(age/.04)*31,N(o,[.7,.8,.9,1]),o.color,'#fffbe6');glow(c,'#ffffff',o.x,o.y,o.r*.3,(1-q)*.6)};
R.zap=(c,o,q)=>{c.globalCompositeOperation='lighter';if(!o.init){o.init=true;sparks(o.x,o.y,'#fff6c8',4,o.r*5,{life:.7,size:1.2})}glow(c,o.color,o.x,o.y,o.r*(.7+.5*ease(q)),(1-q)*.4);glow(c,'#ffffff',o.x,o.y,o.r*.3,(1-q)*.5)};
// 집중 파쇄(파쇄 강타 갈래): 한 점에 모든 힘을 꽂는 일격. 유리에 망치를 내리친 자국처럼, 좁은 자리에 방사형 금과 동심원 금이 겹겹이 생김.
// 지면 균열(판이 넓게 갈라짐)과 같은 '가는 빛나는 금' 계열이지만 모양과 움직임이 다름: 좁고, 둥글게 겹치고, 한 번에 찍힘.
// ① 위에서 빛줄기가 내리꽂힘(예고) → ② 찍힘: 섬광과 사방으로 뻗는 가는 충격선 → ③ 금이 가운데서 바깥으로 겹겹이 번지며 하얗게 달아오름, 흙기둥과 파편, 먼지 고리(절정) → ④ 금이 식어 사라짐
const CRT=.1;
function craterGeo(o){if(o.geo)return o.geo;const rand=srand(o.seed),R=o.r,n=N(o,[7,8,9,11]),rad=[],arcs=[],a0=rand()*TAU,angs=[];for(let i=0;i<n;i++)angs.push(a0+i/n*TAU+(rand()-.5)*.35);
  for(const a of angs){const L=R*(.7+rand()*.4);rad.push(boltPath(o.x+Math.cos(a)*R*.06,o.y+Math.sin(a)*R*.055,o.x+Math.cos(a)*L,o.y+Math.sin(a)*L*.92,o.seed+rad.length*17,.07))}
  // 동심원 금: 이웃한 방사형 금 사이를 잇는 짧은 호. 안쪽일수록 촘촘
  for(const rr of[.17,.3]){for(let i=0;i<n;i++){if(rand()<(rr>.25?.55:.3))continue;const a=angs[i],b=angs[(i+1)%n]+(i===n-1?TAU:0),r1=R*rr*(.9+rand()*.2),r2=R*rr*(.9+rand()*.2);arcs.push({d:rr,p:boltPath(o.x+Math.cos(a)*r1,o.y+Math.sin(a)*r1*.92,o.x+Math.cos(b)*r2,o.y+Math.sin(b)*r2*.92,o.seed+arcs.length*13,.1)})}}
  for(let i=0;i<n;i++){if(rand()<.15)continue;const p=rad[i],j=Math.floor(p.length*(.3+rand()*.4)),a=angs[i]+(rand()<.5?1:-1)*(.45+rand()*.5),l=R*(.14+rand()*.2);const bp=boltPath(p[j][0],p[j][1],p[j][0]+Math.cos(a)*l,p[j][1]+Math.sin(a)*l,o.seed+i*41,.14);arcs.push({d:.3+j/p.length*.6,p:bp});if(rand()<.6){const q2=bp[16],a2=a+(rand()<.5?1:-1)*(.5+rand()*.4),l2=l*.55;arcs.push({d:.45+j/p.length*.6,p:boltPath(q2[0],q2[1],q2[0]+Math.cos(a2)*l2,q2[1]+Math.sin(a2)*l2,o.seed+i*43,.16)})}}
  const emb=[];for(let i=0;i<N(o,[8,10,13,16]);i++){const p=rad[Math.floor(rand()*n)],j=Math.floor(p.length*rand()*.8);emb.push([p[j][0],p[j][1],rand()*TAU])}
  const lines=[];for(let i=0;i<N(o,[16,19,23,28]);i++)lines.push({a:rand()*TAU,l:R*(1+rand()*1.6),w:.5+rand()*1.5});return o.geo={rad,arcs,lines,emb}}
function crackSet(c,o,g,reach){const W=c.lineWidth;for(let seg=0;seg<3;seg++){c.lineWidth=W*[2.3,1.4,.75][seg];c.beginPath();for(const p of g.rad){const m=Math.max(2,Math.ceil(p.length*clamp(reach/1.05,0,1))),i0=Math.floor(p.length*seg/3),i1=Math.min(m,Math.floor(p.length*(seg+1)/3)+1);if(i0>=i1-1)continue;c.moveTo(p[i0][0],p[i0][1]);for(let i=i0+1;i<i1;i++)c.lineTo(p[i][0],p[i][1])}c.stroke()}c.lineWidth=W*.8;c.beginPath();for(const k of g.arcs){if(k.d>reach)continue;c.moveTo(k.p[0][0],k.p[0][1]);for(let i=1;i<k.p.length;i++)c.lineTo(k.p[i][0],k.p[i][1])}c.stroke();c.lineWidth=W}
R0.crater=(c,o,q,age)=>{if(age<CRT)return;const g=craterGeo(o),t=age-CRT,f=q<.7?1:1-ease((q-.7)/.3),reach=1.1*ease(clamp(t/.12,0,1));
  soft(c,'#050308',o.x,o.y,o.r*.5,.6*f*clamp(t/.05,0,1));c.lineCap='round';c.lineJoin='round';c.globalAlpha=.3*f;c.strokeStyle='#050308';c.lineWidth=5;crackSet(c,o,g,reach);c.globalAlpha=.95*f;c.strokeStyle='#040206';c.lineWidth=1.6;crackSet(c,o,g,reach)};
R.crater=(c,o,q,age)=>{const r=o.r,g=craterGeo(o),hot=mix(o.color,'#ff9a50',.6);c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  if(age<CRT){if(SK.pass==='g')return;const k=age/CRT,top=o.y-N(o,[220,240,260,280]),y=top+(o.y-top)*k*k,gr=c.createLinearGradient(0,y-120,0,y);gr.addColorStop(0,rgba(o.color,0));gr.addColorStop(1,rgba('#fff4e6',.95));c.globalAlpha=1;c.strokeStyle=gr;c.lineWidth=r*.18;c.beginPath();c.moveTo(o.x,y-120);c.lineTo(o.x,y);c.stroke();glow(c,'#ffffff',o.x,y,r*.25,.9);glow(c,o.color,o.x,o.y,r*(.6-.35*k),.2+.3*k);return}
  const t=age-CRT;if(SK.pass==='g'){const heat=1-easeIn(clamp(t/.85,0,1)),fw=1-clamp(t/.14,0,1),reach=1.1*ease(clamp(t/.12,0,1));if(heat>.01){c.globalAlpha=1;for(const[w,al]of[[14,.06],[7,.12],[3,.25],[1.2,.9]]){c.lineWidth=w;c.strokeStyle=rgba(w<2?mix(hot,'#ffffff',.3+.7*fw):hot,al*heat);crackSet(c,o,g,reach)}}return}
  if(!o.popped){o.popped=true;shake=Math.max(shake,N(o,[7,9,12,14]));hitStopFx(N(o,[0,30,44,58]));
    const nd=N(o,[10,13,16,20]);for(let i=0;i<nd;i++){const a=i/nd*TAU+rnd(-.15,.15),v=r*rnd(2.2,3.2);part({kind:'smoke',x:o.x+Math.cos(a)*r*.3,y:o.y+Math.sin(a)*r*.27,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.85-8,life:rnd(.5,.8),color:'#51465a',size:r*.1,grow:r*.36,drag:3.2,add:false})}
    for(let i=0;i<N(o,[13,17,21,26]);i++){const a=rnd(0,TAU),v=r*rnd(.5,2.2),big=Math.random()<.25;part({kind:'rock',x:o.x+Math.cos(a)*r*.2,y:o.y+Math.sin(a)*r*.18,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.55,1),size:big?rnd(7,10.5):rnd(2.5,6),hmax:rnd(45,125)*N(o,[.8,.9,1,1.15]),drag:2,rot:rnd(0,TAU),vr:rnd(-12,12),shape:rockShape(),color:Math.random()<.5?'#6e6474':'#857a8a',add:false})}
    for(let i=0;i<N(o,[4,5,7,9]);i++)part({kind:'smoke',x:o.x+rnd(-r,r)*.15,y:o.y,vx:rnd(-14,14),vy:rnd(-170,-80),life:rnd(.45,.75),color:'#4a4048',size:7,grow:24,drag:2.6,add:false});
    sparks(o.x,o.y,'#fff0e0',N(o,[10,13,16,20]),r*5.5,{life:.9,size:1.7})}
  const heat=1-easeIn(clamp(t/.85,0,1)),fw=1-clamp(t/.14,0,1),reach=1.1*ease(clamp(t/.12,0,1));
  // 충격선: 찍힌 순간 사방으로 뻗었다 바로 사라지는 가는 빛줄기
  if(t<.16){const k=t/.16;c.globalAlpha=1;for(const ln of g.lines){const r0=r*(.25+.9*k),r1=Math.min(ln.l,r0+ln.l*.55*(1-k));c.strokeStyle=rgba('#fff4e6',.85*(1-k));c.lineWidth=ln.w;c.beginPath();c.moveTo(o.x+Math.cos(ln.a)*r0,o.y+Math.sin(ln.a)*r0);c.lineTo(o.x+Math.cos(ln.a)*(r0+r1*.5),o.y+Math.sin(ln.a)*(r0+r1*.5));c.stroke()}}
  // 달아오른 금(넓고 옅은 선 위에 가늘고 밝은 선)

  if(heat>.05&&t>.12){for(const e of g.emb){const k=heat*(.5+.5*Math.sin(age*17+e[2]));glow(c,'#ffb070',e[0],e[1],5,.55*k);glow(c,'#fff0e0',e[0],e[1],1.8,.8*k)}if(Math.random()<.25*heat)part({kind:'spark',x:o.x+rnd(-r,r)*.4,y:o.y+rnd(-r,r)*.35,vx:rnd(-10,10),vy:rnd(-90,-40),life:rnd(.4,.7),color:'#ffb070',size:1.3,drag:.8});if(Math.random()<.12)part({kind:'smoke',x:o.x+rnd(-r,r)*.2,y:o.y+rnd(-r,r)*.15,vx:rnd(-5,5),vy:-26,life:rnd(.6,.9),color:'#3a3140',size:6,grow:16,drag:1,add:false})}
  if(!o.ring2&&t>.09){o.ring2=true;const nd=N(o,[8,10,12,14]);for(let i=0;i<nd;i++){const a=i/nd*TAU+rnd(-.2,.2),v=r*rnd(1.2,1.8);part({kind:'smoke',x:o.x+Math.cos(a)*r*.5,y:o.y+Math.sin(a)*r*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.85-6,life:rnd(.6,.9),color:'#3f3647',size:r*.08,grow:r*.3,drag:2.6,add:false})}}
  if(fw>0){const fl=c.createLinearGradient(o.x-r*2.4,0,o.x+r*2.4,0);fl.addColorStop(0,rgba(hot,0));fl.addColorStop(.5,rgba('#ffffff',.85*fw));fl.addColorStop(1,rgba(hot,0));c.globalAlpha=1;c.fillStyle=fl;c.fillRect(o.x-r*2.4,o.y-r*.05*fw-1,r*4.8,r*.1*fw+2);
    glow(c,'#ffffff',o.x,o.y,r*.9,fw);glow(c,hot,o.x,o.y,r*1.6,fw*.5);const gr=c.createLinearGradient(0,o.y,0,o.y-r*2.8);gr.addColorStop(0,rgba('#fff4e6',.7*fw));gr.addColorStop(1,rgba(hot,0));c.globalAlpha=1;c.fillStyle=gr;c.beginPath();c.moveTo(o.x-r*.28,o.y);c.lineTo(o.x-r*.06,o.y-r*2.8);c.lineTo(o.x+r*.06,o.y-r*2.8);c.lineTo(o.x+r*.28,o.y);c.closePath();c.fill()}
  glow(c,hot,o.x,o.y,r*.6,.4*heat);const bt=clamp(t/.28,0,1);if(bt<1)band(c,o.x,o.y,r*(.3+1.25*ease(bt)),r*.45,mix(o.color,'#ffffff',.3),.2*(1-bt),.05)};
// 파편 사출(파쇄 강타 갈래): 내리찍은 자리에서 땅이 터지며 수많은 돌 부스러기가 한꺼번에 바깥으로 휩쓸려 나감(파편의 물결).
// 낱개 조각을 하나씩 쏘는 게 아니라, 크고 작은 돌과 흙먼지가 고리 모양 전선을 이루어 퍼져 나가고 그 전선이 닿는 적이 차례로 맞음
R.debris=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r;
  if(!o.init){o.init=true;const n=N(o,[34,44,56,70]);for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.12,.12),v=r*rnd(1.5,2.5)/o.dur*.62,big=Math.random()<.22;part({kind:'rock',x:o.x+Math.cos(a)*10,y:o.y+Math.sin(a)*9,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.92,life:o.dur*rnd(.75,1.2),size:big?rnd(6.5,10.5):rnd(2,4.5),hmax:rnd(8,26),drag:1.1,rot:rnd(0,TAU),vr:rnd(-14,14),shape:rockShape(),color:Math.random()<.5?'#6e6474':'#857a8a',add:false})}
    const nd=N(o,[12,15,18,22]);for(let i=0;i<nd;i++){const a=i/nd*TAU+rnd(-.2,.2),v=r*rnd(1.3,1.9)/o.dur*.6;part({kind:'smoke',x:o.x+Math.cos(a)*14,y:o.y+Math.sin(a)*12,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.9-6,life:o.dur*rnd(.9,1.3),color:'#51465a',size:r*.05,grow:r*.2,drag:1.3,add:false})}
    sparks(o.x,o.y,'#fff0e0',N(o,[8,10,13,16]),r*3,{life:.9,size:1.5})}
  // 전선을 따라 옅은 빛(돌이 땅을 긁으며 튀기는 불티)
  const e=1-Math.pow(1-q,1.6),R=r*(.1+.95*e),al=Math.pow(1-q,1.2);band(c,o.x,o.y,R,r*.22,mix(o.color,'#ffffff',.25),.16*al,.02);
  if(!o.sc){const rand=srand(o.seed);o.sc=[];for(let i=0;i<N(o,[14,18,22,28]);i++)o.sc.push({a:rand()*TAU,l:14+rand()*26,w:.7+rand()*1.3,k:.85+rand()*.3})}
  c.lineCap='round';for(const sc of o.sc){const rr=R*sc.k,x1=o.x+Math.cos(sc.a)*rr,y1=o.y+Math.sin(sc.a)*rr*.92,x0=o.x+Math.cos(sc.a)*(rr-sc.l),y0=o.y+Math.sin(sc.a)*(rr-sc.l)*.92,g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,rgba('#efe8f5',0));g.addColorStop(1,rgba('#fff4e6',.7*al));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=sc.w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()}
  for(let i=0;i<2;i++)if(Math.random()<.7*al){const a=rnd(0,TAU);part({kind:'smoke',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R*.92,vx:Math.cos(a)*40,vy:Math.sin(a)*36-10,life:rnd(.3,.5),color:'#51465a',size:5,grow:15,drag:2,add:false})}
  if(q<.12){glow(c,'#ffffff',o.x,o.y,r*.3,(1-q/.12)*.8)}
  if(Math.random()<.8*al){const a=rnd(0,TAU);part({kind:'spark',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R*.92,vx:Math.cos(a)*120,vy:Math.sin(a)*110-30,life:.22,color:'#fff0e0',size:1.2,drag:2})}};
// 파편이 적을 뚫고 지나갈 때의 돌 부스러기
R.chip=(c,o,q)=>{c.globalCompositeOperation='lighter';if(!o.init){o.init=true;rocks(o.x,o.y,8,'#857a8a',3,.6);sparks(o.x,o.y,'#fff0e0',3,200,{dir:o.a,spread:1.4,life:.7,size:1.4})}glow(c,'#ffffff',o.x,o.y,o.r*1.8,(1-q)*.7)};
// 낙뢰(연쇄 번개 갈래): ① 벼락이 내리꽂히고 바로 사라짐 → ② 착지점에서 전기가 파앙 하고 방출됨(사용자 참고 그림: 전기 막이 부풀며 번개 갈래가 사방으로 뻗는 폭발)
// 낙뢰 폭풍(사용자 참고 영상 기준): ① 푸른 벼락 두세 줄기가 안개 낀 빛기둥과 함께 내리꽂힘 → ② 착지점에서 물보라처럼 불티가 튀고
// ③ 바닥을 따라 전류의 물결(지직거리는 고리)이 물에 돌 던진 것처럼 바깥으로 퍼져 나가며 옅어짐. 고리는 달려 나가고 사라질 뿐 남지 않음
const STORM='#8fd4ff';
function elecRing(c,o,R,al,seed,K,col=STORM,core='#dff3ff'){if(al<=.02||R<3)return;const n=Math.max(30,Math.round(R*.95)),rand=srand(seed),pts=[];let slow=0;for(let i=0;i<n;i++){if(i%5===0)slow=(rand()-.5)*.09;const a=i/n*TAU,rr=R*(1+slow+(rand()-.5)*.05);pts.push([o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr])}pts.push(pts[0]);c.globalAlpha=1;
  c.strokeStyle=rgba(col,.2*al);c.lineWidth=9*K;strokePath(c,pts);c.strokeStyle=rgba(core,.95*al);c.lineWidth=1.7*K;strokePath(c,pts);
  // 고리에서 앞뒤로 튀는 잔 전류
  const m=Math.round(n*.22);for(let k=0;k<m;k++){const i=Math.floor(rand()*n),[x,y]=pts[i],a=Math.atan2(y-o.y,x-o.x)+(rand()-.5)*1.6,len=(8+rand()*16)*K*(rand()<.5?1:-1);c.strokeStyle=rgba(core,.8*al);c.lineWidth=1*K;strokePath(c,boltPath(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len,seed+k*17,.3))}}
R.thunder=(c,o,q,age)=>{const r=o.r,K=N(o,[1,1.1,1.25,1.45])*(o.mini?.6:1);c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
  if(!o.init){o.init=true;o.top=o.y-N(o,[250,270,290,310]);o.ox=rnd(-30,30)*(o.mini?1.6:1);
    // 착지 물보라: 위로 튀는 불티와 낮게 깔리는 안개
    const ns=o.mini?5:N(o,[10,13,17,22]);for(let i=0;i<ns;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=rnd(120,330)*(o.mini?.7:1);part({kind:'spark',x:o.x+rnd(-6,6),y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.42),color:'#cfeaff',size:1.5,drag:2.2})}
    for(let i=0;i<(o.mini?2:N(o,[4,5,7,9]));i++){const a=rnd(0,TAU);part({kind:'blob',x:o.x+Math.cos(a)*8,y:o.y+Math.sin(a)*5,vx:Math.cos(a)*rnd(30,70),vy:Math.sin(a)*rnd(14,34)-10,life:rnd(.35,.6),color:STORM,size:8,grow:26*K})}
    if(o.mini)shake=Math.max(shake,1.5);else{shake=Math.max(shake,N(o,[4,6,8,10]));hitStopFx(N(o,[0,16,26,36]))}
    for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<r+(e.r||10))hitOne(e,STORM)}
  // ① 벼락 줄기와 빛기둥
  const BL=o.mini?.16:.24;if(age<BL){const lin=age<.09?1:1-(age-.09)/(BL-.09),seed=o.seed+Math.floor(age/.035)*977;
    const cw=(o.mini?26:46)*K,cx=o.x+o.ox*.5,g=c.createLinearGradient(cx-cw,0,cx+cw,0);g.addColorStop(0,rgba(STORM,0));g.addColorStop(.5,rgba('#cfeaff',.3*lin));g.addColorStop(1,rgba(STORM,0));c.globalAlpha=1;c.fillStyle=g;c.fillRect(cx-cw,o.top,cw*2,o.y-o.top);
    for(const[d,wk]of[[0,1],[-9,.7],[10,.6]].slice(0,o.mini?1:o.t>=2?3:2)){const path=boltPath(o.x+o.ox+d*1.6,o.top,o.x+d*.5,o.y,seed+d*13,.15);c.strokeStyle=rgba(STORM,.2*lin*wk);c.lineWidth=13*K;strokePath(c,path);c.strokeStyle=rgba('#cfeaff',.9*lin*wk);c.lineWidth=3.6*K*wk;strokePath(c,path);c.strokeStyle=rgba('#ffffff',lin*wk);c.lineWidth=1.6*K;strokePath(c,path)}
    glow(c,'#ffffff',o.x,o.y,(o.mini?18:34)*K,lin*.95);glow(c,STORM,o.x,o.y,(o.mini?36:70)*K,lin*.5)}
  // ③ 전류의 물결
  const T0=.04,rings=o.mini?1:N(o,[2,2,3,3]),tick=Math.floor(age/.04);
  for(let w=0;w<rings;w++){const st=T0+w*.11,span=o.dur-st,t=(age-st)/span;if(t<=0||t>=1)continue;const e=1-Math.pow(1-t,2),R=r*(.1+1.02*e),al=(t<.08?t/.08:1)*Math.pow(1-t,1.3)*(w?.75-.15*w:1);
    glow(c,STORM,o.x,o.y,R*1.05,.07*al);elecRing(c,o,R,al,o.seed+tick*31+w*777,K*(w?.85:1))}};
// 지면 균열(파쇄 강타 갈래). 사용자 참고 그림 두 장을 보고 구성: 땅이 조각조각 판으로 갈라지고(판 사이 틈에서 빛이 새어 나옴),
// 가운데 판일수록 작고 많이 들뜨며, 중심에서 빛줄기가 솟고, 바깥으로는 그을린 실금이 뻗음. 그림을 붙이는 게 아니라 판을 직접 계산해서 움직임.
// 작은 것에서 큰 것으로: 1 떨림(가운데 실금, 잔돌) → 2 금이 바깥으로 번짐 → 3 틈이 달아오름 → 4 터짐(틈이 벌어지고 판이 들뜸, 빛줄기, 파편) → 5 식으며 가라앉음
const CK={P1:.16,P2:.42,TB:.5};
function clipHalf(poly,mx,my,nx,ny){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[0]-mx)*nx+(a[1]-my)*ny,db=(b[0]-mx)*nx+(b[1]-my)*ny;if(da<=0)out.push(a);if((da<0&&db>0)||(da>0&&db<0)){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
function platesGeo(o){if(o.geo)return o.geo;const rand=srand(o.seed),R=o.r,seeds=[],n=N(o,[46,54,62,72]);
  for(let i=0;i<n;i++){const a=rand()*TAU,d=R*Math.pow(rand(),1.1)*1.02;seeds.push([Math.cos(a)*d,Math.sin(a)*d])}const extra=N(o,[8,10,12,14]);for(let i=0;i<extra;i++){const a=rand()*TAU,d=R*.26*Math.sqrt(rand());seeds.push([Math.cos(a)*d,Math.sin(a)*d])}const nIn=seeds.length;for(let i=0;i<14;i++){const a=i/14*TAU+rand()*.3;seeds.push([Math.cos(a)*R*1.45,Math.sin(a)*R*1.45])}
  const jag=(a,b)=>{const fl=a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]),p=fl?a:b,q2=fl?b:a,dx=q2[0]-p[0],dy=q2[1]-p[1],l=Math.hypot(dx,dy);if(l<9)return[];const h=k=>{const v=Math.sin((p[0]+q2[0])*12.9898*k+(p[1]+q2[1])*78.233+o.seed%97)*43758.5453;return v-Math.floor(v)-.5},nx=-dy/l,ny=dx/l,m=l>26?3:2,out=[];for(let k=1;k<=m;k++){const t=k/(m+1)+h(k)*.12,dsp=h(k+7)*Math.min(9,l*.2);out.push([p[0]+dx*t+nx*dsp,p[1]+dy*t+ny*dsp])}return fl?out:out.reverse()};
  const cells=[];for(let i=0;i<nIn;i++){let poly=[[-R*2,-R*2],[R*2,-R*2],[R*2,R*2],[-R*2,R*2]];const s=seeds[i];for(let j=0;j<seeds.length&&poly.length>2;j++){if(j===i)continue;const t=seeds[j];poly=clipHalf(poly,(s[0]+t[0])/2,(s[1]+t[1])/2,t[0]-s[0],t[1]-s[1])}if(poly.length<3)continue;
    let cx=0,cy=0;for(const v of poly){cx+=v[0];cy+=v[1]}cx/=poly.length;cy/=poly.length;const d=Math.hypot(cx,cy)/R;if(d>1.12)continue;
    // 판 표면의 잔금 한두 줄
    const cr=[];for(let k=0;k<(rand()<.6?1:2);k++){const v1=poly[Math.floor(rand()*poly.length)],v2=poly[Math.floor(rand()*poly.length)];if(v1!==v2)cr.push([cx+(v1[0]-cx)*.75,cy+(v1[1]-cy)*.75,cx+(v2[0]-cx)*(rand()*.5),cy+(v2[1]-cy)*(rand()*.5)])}
    const jp=[];for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length];jp.push(a,...jag(a,b))}let far=0;for(const v of jp)far=Math.max(far,Math.hypot(v[0],v[1])/R);cells.push({poly:jp,cx,cy,d,far,tone:rand(),cr,ang:Math.atan2(cy,cx)})}
  const hair=[];for(let k=0;k<N(o,[9,11,14,17]);k++){const a=rand()*TAU,r0=R*(.92+rand()*.12),len=R*(.18+rand()*.3);hair.push(boltPath(o.x+Math.cos(a)*r0,o.y+Math.sin(a)*r0,o.x+Math.cos(a+(rand()-.5)*.5)*(r0+len),o.y+Math.sin(a+(rand()-.5)*.5)*(r0+len),o.seed+k*23,.16))}
  const rays=[];for(let k=0;k<N(o,[7,9,11,14]);k++){const a=-Math.PI/2+(rand()-.5)*2.6;rays.push({a,l:R*(.5+rand()*.75)*(1-Math.abs(a+Math.PI/2)*.22),w:3+rand()*6,ph:rand()*TAU})}
  return o.geo={cells,hair,rays,R}}
function platesReveal(age,steps=5){if(age<CK.P1)return .28*ease(age/CK.P1);const u=clamp((age-CK.P1)/(CK.P2-CK.P1),0,1)*steps,k=Math.floor(u),f=u-k;return .28+.9*clamp((k+Math.min(1,f/.35))/steps,0,1)}
function cellPath(c,o,cl,shrink,ox,oy){c.beginPath();for(let i=0;i<cl.poly.length;i++){const v=cl.poly[i],x=o.x+cl.cx+(v[0]-cl.cx)*shrink+ox,y=o.y+cl.cy+(v[1]-cl.cy)*shrink+oy;i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
function cellEdges(c,o,cl,R){c.beginPath();const P=cl.poly;for(let i=0;i<P.length;i++){const v=P[i],w=P[(i+1)%P.length],mx=(v[0]+w[0])/2,my=(v[1]+w[1])/2,a=Math.atan2(my,mx),lim=R*(.74+.13*Math.sin(a*3+o.seed%7)+.08*Math.sin(a*7+o.seed%5));if(Math.hypot(mx,my)>lim)continue;c.moveTo(o.x+v[0],o.y+v[1]);c.lineTo(o.x+w[0],o.y+w[1])}}
R0.plates=(c,o,q,age)=>{age*=o.ts||1;const g=platesGeo(o),R=g.R,rev=platesReveal(age),burst=age>=CK.TB,f=q<.7?1:1-easeIn((q-.7)/.3),settle=q<.55?1:1-.55*ease((q-.55)/.45),hot=mix(o.color,'#ff4a34',.8);
  const heatPre=age<CK.P2?.3:age<CK.TB?.3+.7*ease((age-CK.P2)/(CK.TB-CK.P2)):0,heatPost=burst?1-easeIn(clamp((age-CK.TB-.1)/.75,0,1)):0;
  c.lineJoin='round';c.lineCap='round';
  if(burst){// 판 아래에서 올라오는 빛(틈으로 보임)
    for(const cl of g.cells){const t=clamp((age-CK.TB-cl.d*.1)/.1,0,1),ka=Math.pow(clamp(1-(cl.far-.22)/.42,0,1),.8);if(t<=0||ka<=.02)continue;c.globalAlpha=f*ka;c.fillStyle=mix('#12060a',mix(hot,'#ffe2c0',.35*(1-cl.d)),heatPost*(1-.45*cl.d));cellPath(c,o,cl,1.02,0,0);c.fill()}
    for(const cl of g.cells){const t=clamp((age-CK.TB-cl.d*.1)/.1,0,1),ka=Math.pow(clamp(1-(cl.far-.22)/.42,0,1),.8);if(t<=0||ka<=.02)continue;const op=(t<1?easeOutBack(t):1)*settle,gap=(.05+.17*Math.pow(1-Math.min(1,cl.d),1.6))*op,lift=(1-Math.min(1,cl.d))*N(o,[5,6,8,10])*op,px=Math.cos(cl.ang)*lift*.7,py=Math.sin(cl.ang)*lift*.7-lift*.9,th=2+lift*.55,sh=1-gap;
      c.globalAlpha=.45*f*ka;c.fillStyle='#000';cellPath(c,o,cl,sh,px+2,py+th+3);c.fill();                       // 그림자
      c.globalAlpha=f*ka;c.fillStyle='#120e17';cellPath(c,o,cl,sh,px,py+th);c.fill();                             // 옆면(두께)
      c.fillStyle=mix('#2a2632','#443f4f',cl.tone*.7+.3*(1-cl.d));cellPath(c,o,cl,sh,px,py);c.fill();          // 윗면
      c.globalAlpha=.45*f*ka;c.strokeStyle='#8f879b';c.lineWidth=1;c.beginPath();for(let i=0;i<cl.poly.length;i++){const v=cl.poly[i],w=cl.poly[(i+1)%cl.poly.length];if((v[1]+w[1])/2-cl.cy>0)continue;c.moveTo(o.x+cl.cx+(v[0]-cl.cx)*sh+px,o.y+cl.cy+(v[1]-cl.cy)*sh+py);c.lineTo(o.x+cl.cx+(w[0]-cl.cx)*sh+px,o.y+cl.cy+(w[1]-cl.cy)*sh+py)}c.stroke(); // 위쪽 모서리 밝게
      c.globalAlpha=.5*f*ka;c.strokeStyle='#15111a';c.lineWidth=.9;for(const k of cl.cr){c.beginPath();c.moveTo(o.x+px+k[0]*sh+cl.cx*(1-sh),o.y+py+k[1]*sh+cl.cy*(1-sh));c.lineTo(o.x+px+k[2]*sh+cl.cx*(1-sh),o.y+py+k[3]*sh+cl.cy*(1-sh));c.stroke()}}
    c.globalAlpha=.7*f;c.strokeStyle='#0a070d';c.lineWidth=1.1;for(const h of g.hair)strokePath(c,h);c.lineWidth=1.6;for(const cl of g.cells){if(cl.d<.45)continue;cellEdges(c,o,cl,R);c.stroke()}}
  else{// 터지기 전: 판 경계가 가는 금으로만 보임
    c.strokeStyle='#07050a';c.lineWidth=1.2;c.globalAlpha=.9;for(const cl of g.cells){if(cl.d>rev)continue;cellEdges(c,o,cl,R);c.stroke()}}
  if(age<CK.P1&&(o.peb||0)<3&&age>(o.peb||0)*.05){o.peb=(o.peb||0)+1;const a=rnd(0,TAU);part({kind:'rock',x:o.x+Math.cos(a)*rnd(6,18),y:o.y+Math.sin(a)*rnd(6,18),vx:Math.cos(a)*20,vy:Math.sin(a)*20,life:.3,size:rnd(2,3.2),hmax:rnd(6,11),drag:2,rot:rnd(0,TAU),vr:rnd(-10,10),shape:rockShape(),color:'#857a8a',add:false});shake=Math.max(shake,1)}
  if(age>=CK.P1&&age<CK.TB){const st=Math.min(5,Math.floor(clamp((age-CK.P1)/(CK.P2-CK.P1),0,1)*5)+1);if((o.st||0)<st){o.st=st;const a=rnd(0,TAU),d=R*(.28+.14*st);sparks(o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,'#ffd9b0',2+Math.min(3,st),150+st*20,{life:.6,size:1.2});shake=Math.max(shake,1+st*.3)}}
  if(burst&&!o.popped){o.popped=true;shake=Math.max(shake,N(o,[5,6,8,10]));hitStopFx(N(o,[0,18,28,38]));dust(o.x,o.y,R*.4,N(o,[5,6,8,10]));rocks(o.x,o.y,R*.45,'#6e6474',N(o,[5,7,9,12]),.9);for(let i=0;i<N(o,[10,13,16,20]);i++)part({kind:'spark',x:o.x+rnd(-R,R)*.35,y:o.y+rnd(-R,R)*.25,vx:rnd(-10,10),vy:rnd(-420,-180),life:rnd(.3,.6),color:hot,size:1.5,drag:.6})}};
R.plates=(c,o,q,age)=>{age*=o.ts||1;const g=platesGeo(o),R=g.R,rev=platesReveal(age),burst=age>=CK.TB,hot=mix(o.color,'#ff4a34',.8),fl=.86+.14*Math.sin(age*34+o.seed);c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
  const pre=age<CK.P2?.22:age<CK.TB?.22+.78*ease((age-CK.P2)/(CK.TB-CK.P2)):0,post=burst?1-easeIn(clamp((age-CK.TB-.08)/.7,0,1)):0,heat=Math.max(pre,post);if(heat<=.01)return;
  // 틈에서 번지는 빛: 넓고 옅은 선 위에 가늘고 밝은 선을 겹쳐 번짐(블룸)을 만듦. 가운데일수록 밝음
  if(SK.pass!=='t')for(const[w,al]of burst?[[18,.05],[9,.1],[4,.2],[1.3,.8]]:[[6,.1],[1.1,.7]]){c.lineWidth=w;for(const cl of g.cells){if(cl.d>rev)continue;const k=heat*fl*(1-.6*Math.min(1,cl.d));c.strokeStyle=rgba(w<2?mix(hot,'#fff0e0',.55*(1-cl.d)*heat):hot,al*k);c.globalAlpha=1;cellEdges(c,o,cl,R);c.stroke()}}
  if(SK.pass==='g')return;
  if(burst){const fw=1-clamp((age-CK.TB)/.22,0,1);glow(c,hot,o.x,o.y,R*1.05,.3*post*fl);glow(c,mix(hot,'#ffffff',.5),o.x,o.y,R*.45,.5*post*fl);if(fw>.01)glow(c,'#ffffff',o.x,o.y,R*.5,.85*fw);
    // 중심에서 솟는 빛줄기
    const rt=clamp((age-CK.TB)/.5,0,1);if(rt<1)for(const ry of g.rays){const len=ry.l*(rt<.25?easeOutBack(rt/.25):1)*(1-.3*rt),al=(1-rt)*(.6+.4*Math.sin(age*40+ry.ph)),ex=o.x+Math.cos(ry.a)*len,ey=o.y+Math.sin(ry.a)*len,nx=-Math.sin(ry.a)*ry.w,ny=Math.cos(ry.a)*ry.w,gr=c.createLinearGradient(o.x,o.y,ex,ey);gr.addColorStop(0,rgba('#fff4e6',.85*al));gr.addColorStop(.4,rgba(hot,.5*al));gr.addColorStop(1,rgba(hot,0));c.globalAlpha=1;c.fillStyle=gr;c.beginPath();c.moveTo(o.x+nx,o.y+ny);c.lineTo(ex,ey);c.lineTo(o.x-nx,o.y-ny);c.closePath();c.fill()}
    if(post>.3&&Math.random()<.5)part({kind:'spark',x:o.x+rnd(-R,R)*.5,y:o.y+rnd(-R,R)*.4,vx:rnd(-12,12),vy:rnd(-150,-60),life:rnd(.4,.7),color:hot,size:1.3,drag:.8})}
  else if(age>=CK.P2)glow(c,hot,o.x,o.y,R*.6,.25*pre*fl)};
// ---- 화염방사: 연소 폭발(지속 연소). 붙어 있던 불이 부풀었다가 펑 터짐 ----
R.combust=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r;if(age<.07){const k=age/.07;glow(c,'#fff4d6',o.x,o.y,r*(.2+.3*k),.9);return}
  if(!o.pop){o.pop=true;for(let i=0;i<N(o,[5,6,8,10]);i++){const a=rnd(0,TAU),v=r*rnd(1.6,3);part({kind:'fire',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-16,life:rnd(.3,.5),size:r*.14,grow:r*.36,drag:5})}sparks(o.x,o.y,'#ffc278',N(o,[4,5,7,9]),r*4.5,{life:1,size:1.4});shake=Math.max(shake,N(o,[1.5,2,3,4]));hitMarks(o.x,o.y,r,o.color,4)}
  const t=(age-.07)/(o.dur-.07);glow(c,'#ffffff',o.x,o.y,r*.7,(1-t)*(1-t)*.9);glow(c,'#ff7a2a',o.x,o.y,r*1.3,(1-t)*.4)};
// ---- 닻 강타 ----
// 그래비톤(중량 충격): 하늘에서 무거운 것이 떨어짐. 그림자가 좁혀 듦(예고) → 물기둥과 섬광(절정) → 물결 고리가 퍼지며 잦아듦
const ADT=.28;
R0.anchordrop=(c,o,q,age)=>{if(age<ADT){const k=age/ADT;c.globalAlpha=.15+.4*k;c.fillStyle='#000';c.beginPath();c.ellipse(o.x,o.y,o.r*(1.1-.6*k),o.r*(.55-.3*k),0,0,TAU);c.fill();return}const t=(age-ADT)/(o.dur-ADT);soft(c,'#0d2c44',o.x,o.y,o.r*(.5+.6*ease(Math.min(1,t*2))),.5*(1-easeIn(t)))};
R.anchordrop=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';
  if(age<ADT){const k=age/ADT,top=o.y-N(o,[240,260,280,300]),y=top+(o.y-top)*k*k,g=c.createLinearGradient(0,y-150,0,y);g.addColorStop(0,rgba('#9fdcff',0));g.addColorStop(1,rgba('#e8f7ff',.9));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=r*.26;c.lineCap='round';c.beginPath();c.moveTo(o.x,y-150);c.lineTo(o.x,y);c.stroke();glow(c,'#ffffff',o.x,y,r*.3,.8);band(c,o.x,o.y,r*(1.7-1.2*k),r*.45,'#7fc8f0',.05+.08*k);return}
  const t=age-ADT;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[7,9,12,14]));hitStopFx(N(o,[0,28,40,54]));hitMarks(o.x,o.y,r,o.color);
    // 물기둥: 위로 솟는 물방울과 물안개
    for(let i=0;i<N(o,[16,20,26,32]);i++){const a=-Math.PI/2+rnd(-1.1,1.1),v=rnd(160,420)*N(o,[.85,.95,1.05,1.2]);part({kind:'drop',x:o.x+rnd(-r,r)*.25,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.65),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.5,3),drag:2.2})}
    for(let i=0;i<N(o,[10,13,16,20]);i++){const a=rnd(0,TAU),v=r*rnd(1.8,3.2);part({kind:'drop',x:o.x+Math.cos(a)*r*.2,y:o.y+Math.sin(a)*r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:'#bfe6ff',size:rnd(1.4,2.4),drag:3.2})}
    for(let i=0;i<N(o,[4,5,6,8]);i++)part({kind:'mist',x:o.x+rnd(-r,r)*.3,y:o.y+rnd(-r,r)*.2,vx:rnd(-20,20),vy:rnd(-50,-20),life:rnd(.5,.8),color:'#cfefff',size:r*.2,grow:r*.5,drag:1.5})}
  const fw=1-clamp(t/.14,0,1);if(fw>0){glow(c,'#ffffff',o.x,o.y,r*.9,fw*.95);glow(c,'#7fc8f0',o.x,o.y,r*1.5,fw*.5);const g=c.createLinearGradient(0,o.y,0,o.y-r*2.6);g.addColorStop(0,rgba('#e8f7ff',.7*fw));g.addColorStop(1,rgba('#7fc8f0',0));c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.moveTo(o.x-r*.34,o.y);c.lineTo(o.x-r*.08,o.y-r*2.6);c.lineTo(o.x+r*.08,o.y-r*2.6);c.lineTo(o.x+r*.34,o.y);c.closePath();c.fill()}
  // 물결 고리 세 겹(파장)
  for(let w=0;w<3;w++){const u=(t-w*.1)/(o.dur-ADT-w*.1);if(u<=0||u>=1)continue;const e=1-Math.pow(1-u,2.2);waterRing(c,o,r*(.2+1.25*e),Math.pow(1-u,1.3)*(1-w*.25),o.seed+w*91)}};
// 물결 고리: 부드러운 물빛 띠 + 앞머리에 흩어진 흰 물거품
function waterRing(c,o,R,al,seed){if(al<=.02)return;band(c,o.x,o.y,R,Math.max(8,R*.16),'#4aa6d8',.3*al,.04);const rand=srand(seed),n=Math.max(14,Math.round(R*.34));c.fillStyle=rgba('#e8f7ff',.75*al);c.globalAlpha=1;for(let i=0;i<n;i++){const a=i/n*TAU+rand()*.25,rr=R*(1+(rand()-.5)*.07),sz=.9+rand()*2.1;c.beginPath();c.arc(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr*.94,sz,0,TAU);c.fill()}}
// 타이달(심해 파동): 발밑에서 물결이 한 겹씩 밀려 나감. 바닥에 깔리는 연출(바닥 층)
R.tide=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r,span=.55;if(age<.1)glow(c,'#bfe6ff',o.x,o.y,r*.3,.6*(1-age/.1));
  for(let w=0;w<o.n;w++){const t=(age-w*o.gap)/span;if(t<=0||t>=1)continue;const e=1-Math.pow(1-t,1.8),R=r*(.12+.95*e),al=(t<.12?t/.12:1)*Math.pow(1-t,1.1);soft(c,'#12405e',o.x,o.y,R,.16*al);waterRing(c,o,R,al,o.seed+w*91);waterRing(c,o,R*.82,al*.45,o.seed+w*91+7);
    if(Math.random()<.5*al){const a=rnd(0,TAU);part({kind:'drop',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R*.94,vx:Math.cos(a)*90,vy:Math.sin(a)*80-70,life:.3,color:'#e8f7ff',size:1.6,drag:2})}}};
// 사이클론(회전 사슬): 발밑에 소용돌이가 생겨 물줄기가 감겨 돌며 적을 끌어들이다가, 마지막에 터지며 튕겨 냄
R0.whirl=(c,o,q)=>{const f=q<.12?q/.12:q>.85?1-(q-.85)/.15:1;soft(c,'#0d2c44',p.x,p.y,o.r*.95,.42*f)};
R.whirl=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r,x=p.x,y=p.y,f=q<.15?q/.15:q>.85?1-(q-.85)/.15:1,spin=age*(7+5*q);c.lineCap='round';
  if(!o.arms){const rand=srand(o.seed);o.arms=[];for(let i=0;i<N(o,[7,8,10,12]);i++)o.arms.push({a:rand()*TAU,r0:.35+rand()*.6,len:.7+rand()*.9,w:.8+rand()*1.6})}
  for(const m of o.arms){c.beginPath();for(let k=0;k<=10;k++){const u=k/10,a=m.a+spin-u*m.len,rr=r*m.r0*(1-.35*u)*(1-.25*q);k?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.94):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.94)}c.strokeStyle=rgba('#4aa6d8',.2*f);c.lineWidth=m.w*5;c.stroke();c.strokeStyle=rgba('#e8f7ff',.7*f);c.lineWidth=m.w;c.stroke();const ha=m.a+spin;glow(c,'#ffffff',x+Math.cos(ha)*r*m.r0*(1-.25*q),y+Math.sin(ha)*r*m.r0*(1-.25*q)*.94,3.5,.8*f)}
  glow(c,'#7fc8f0',x,y,r*.5,.2*f);if(Math.random()<.6*f){const a=rnd(0,TAU),d=r*rnd(.4,.95);part({kind:'drop',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.sin(a)*160-Math.cos(a)*50,vy:Math.cos(a)*160-Math.sin(a)*50,life:.3,color:'#e8f7ff',size:1.5,drag:1.5})}
  if(q>.88&&!o.pop){o.pop=true;shake=Math.max(shake,N(o,[4,5,7,9]));for(let i=0;i<N(o,[14,18,22,28]);i++){const a=rnd(0,TAU),v=r*rnd(2,3.4);part({kind:'drop',x:x+Math.cos(a)*r*.3,y:y+Math.sin(a)*r*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.55),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.5,2.8),drag:3})}}
  if(q>.88){const u=(q-.88)/.12;waterRing(c,{x,y},r*(.4+.9*ease(u)),1-u,o.seed);glow(c,'#ffffff',x,y,r*.5,(1-u)*.7)}};
// ---- 빙결 파동 ----
// 프랙처(빙점 파쇄): 냉기가 퍼지며 적이 얼어붙음(작게) → 얼음에 금이 가며 하얗게 번쩍(조임) → 한꺼번에 깨져 흩어짐(절정)
const FRT=.55;
R0.fracture=(c,o,q,age)=>{const s=ease(clamp(age/.25,0,1)),fade=1-easeIn(clamp((q-.6)/.4,0,1));soft(c,'#0c2a44',o.x,o.y,o.r*(.15+s),.38*fade);c.globalCompositeOperation='lighter';img(c,sRime(),o.x,o.y,o.r*(.15+1.05*s),.65*fade,o.rot||0)};
R.fracture=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';if(age<.3){const t=age/.3;img(c,sCold(),o.x,o.y,r*(.15+1.05*ease(t))/.78,(1-easeIn(t))*.55,0);if(age<.1)glow(c,'#e9fbff',o.x,o.y,r*.35,(1-age/.1)*.45)}
  for(const h of o.marks){const e=h.e,alive=e.hp>0,x=alive?e.x:h.x,y=alive?e.y:h.y,er=e.r||10,t0=h.d*.18,lt=(age-t0)/.14;if(lt<0)continue;
    if(age>=FRT){if(!h.done){h.done=true;for(let i=0;i<N(o,[5,7,9,12]);i++){const a=rnd(0,TAU),v=rnd(90,230);part({kind:'ishard',x,y:y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.55),size:rnd(2.5,5)*h.s,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}part({kind:'mist',x,y:y-4,vx:0,vy:-12,life:.5,color:'#cfefff',size:8,grow:20,drag:1});sparks(x,y,'#e9fbff',3,180,{life:.6,size:1.3})}
      const u=(age-FRT)/.16;if(u<1){glow(c,'#ffffff',x,y,er*2.4,(1-u)*.55)}continue}
    const g=lt<1?ease(lt)*1.15:lt<1.7?1.15-(lt-1)/.7*.15:1,H=(er+13)*h.s*g,pre=clamp((age-(FRT-.16))/.16,0,1);c.globalCompositeOperation='lighter';glow(c,'#8fdcff',x,y,er*2.3,.5*Math.min(1,lt)+.4*pre);
    c.globalCompositeOperation='source-over';crystal(c,x-er*.5,y+er*.5,H*.8,h.rot-.5);crystal(c,x+er*.55,y+er*.5,H*.7,h.rot+.55);crystal(c,x,y+er*.7,H,h.rot);
    if(pre>0){c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#ffffff',.9*pre);c.lineWidth=1.1;c.lineCap='round';const rand=srand(o.seed+(x|0));for(let k=0;k<3;k++){const a=-Math.PI/2+(rand()-.5)*1.6;strokePath(c,boltPath(x,y+er*.5,x+Math.cos(a)*H*.8*pre,y+er*.5+Math.sin(a)*H*.8*pre,o.seed+k*7,.25))}}}
  if(age>=FRT&&!o.pop){o.pop=true;shake=Math.max(shake,N(o,[4,5,7,9]));hitStopFx(N(o,[0,18,26,34]))}};
// 블리자드(서리 확산): 한자리에 눈보라가 몰아침. 바닥은 서리가 끼고(바닥 층), 그 위로 눈발이 한 방향으로 휘몰아침
R0.blizzard=(c,o,q)=>{const f=q<.12?q/.12:q>.82?1-(q-.82)/.18:1;soft(c,'#0c2a44',o.x,o.y,o.r*1.05,.4*f);c.globalCompositeOperation='lighter';img(c,sRime(),o.x,o.y,o.r*(1.0+.06*Math.sin(q*30)),.55*f,o.seed%6)};
R.blizzard=(c,o,q,age)=>{if(SK.pass==='g')return;c.globalCompositeOperation='lighter';const r=o.r,f=q<.12?q/.12:q>.82?1-(q-.82)/.18:1;
  if(!o.w)o.w=rnd(0,TAU);const wa=o.w+Math.sin(age*1.3)*.5,wx=Math.cos(wa),wy=Math.sin(wa),rate=N(o,[2,3,4,5]);
  for(let i=0;i<rate;i++)if(Math.random()<f){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random()),sp=rnd(260,420),ta=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d-wx*30,y:o.y+Math.sin(a)*d-wy*30,vx:wx*sp+Math.cos(ta)*90,vy:wy*sp+Math.sin(ta)*90,life:rnd(.18,.32),color:Math.random()<.5?'#ffffff':'#bfe9ff',size:rnd(1,1.8),drag:.5})}
  if(Math.random()<.35*f){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random())*.9;part({kind:'mist',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:wx*70,vy:wy*70,life:rnd(.5,.8),color:'#cfefff',size:r*.12,grow:r*.3,drag:1})}
  glow(c,'#8fdcff',o.x,o.y,r*1.05,.1*f*(.8+.2*Math.sin(age*9)))};
// 크라이오(극저온 제어): 서리의 물결이 천천히 퍼지며 지나간 땅이 얼어붙고, 물결 앞머리에서 얼음 가시가 돋았다 스러짐. 닿은 적은 꽁꽁 얾
R0.cryo=(c,o,q,age)=>{const reach=Math.min(1,age/o.span),fade=1-easeIn(clamp((q-.7)/.3,0,1));soft(c,'#0c2a44',o.x,o.y,o.r*reach*1.05,.4*fade);c.globalCompositeOperation='lighter';img(c,sRime(),o.x,o.y,o.r*(.1+1.0*reach),.7*fade,o.seed%6)};
R.cryo=(c,o,q,age)=>{const r=o.r;if(!o.sp){const rand=srand(o.seed);o.sp=[];for(const lv of[.3,.48,.66,.84,1]){const n=Math.round(10*lv+4);for(let i=0;i<n;i++)o.sp.push({a:i/n*TAU+rand()*.5,d:lv*(.93+rand()*.12),h:6+rand()*9,dl:lv})}o.marks=o.marks||[]}
  if(SK.pass==='g'){// 물결 앞머리의 차가운 띠와 얼음 가시(바닥)
    c.globalCompositeOperation='lighter';for(let w=0;w<2;w++){const t=(age-w*o.gap)/o.span;if(t<=0||t>=1.15)continue;const R=r*Math.min(1,t),al=t<1?1:1-(t-1)/.15;band(c,o.x,o.y,R,r*.28,'#8fdcff',.15*al,0)}
    c.globalCompositeOperation='source-over';for(const s of o.sp){const t=(age-s.dl*o.span)/.12;if(t<=0)continue;const life=(age-s.dl*o.span)/.7;if(life>=1)continue;const k=(t<1?easeOutBack(t):1)*(1-easeIn(clamp((life-.5)/.5,0,1))),x=o.x+Math.cos(s.a)*r*s.d,y=o.y+Math.sin(s.a)*r*s.d*.94,h=s.h*k*N(o,[.85,1,1.15,1.3]),w=h*.28,tx=x+Math.cos(s.a)*h*.35,ty=y-h;c.globalAlpha=.9*k;c.fillStyle='#bfe9ff';c.beginPath();c.moveTo(x-w,y);c.lineTo(tx,ty);c.lineTo(x+w,y);c.closePath();c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(x-w,y);c.lineTo(tx,ty);c.lineTo(x-w*.2,y);c.closePath();c.fill()}return}
  c.globalCompositeOperation='lighter';if(age<.12)glow(c,'#e9fbff',o.x,o.y,r*.35,(1-age/.12)*.5);
  // 얼어붙은 적: 물결이 닿으면 푸른 빛과 서리 결정
  for(const h of o.marks){const e=h.e;if(e.hp<=0)continue;const t=(age-h.d*o.span)/.14;if(t<=0)continue;const life=(age-h.d*o.span)/(o.dur-h.d*o.span),k=Math.min(1,t)*(1-easeIn(clamp((life-.7)/.3,0,1)));if(k<=.02)continue;const er=e.r||10;c.globalCompositeOperation='lighter';glow(c,'#8fdcff',e.x,e.y,er*2.4,.55*k);c.globalCompositeOperation='source-over';const H=(er+11)*h.s*k;crystal(c,e.x-er*.5,e.y+er*.5,H*.75,h.rot-.5);crystal(c,e.x+er*.5,e.y+er*.55,H*.8,h.rot+.5);if(!h.fx&&t>=1){h.fx=true;sparks(e.x,e.y,'#e9fbff',2,140,{life:.5,size:1.2})}}
  if(Math.random()<.4*(1-q)){const a=rnd(0,TAU),R=r*Math.min(1,age/o.span);part({kind:'mist',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R*.94,vx:Math.cos(a)*30,vy:Math.sin(a)*30-10,life:.5,color:'#cfefff',size:6,grow:16,drag:1})}};
// 조준선(정밀 사격 조준 저격 시안용): 가늘게 깜빡이는 선과 표적 위 조준 표식
SK.add=add;
R.sight=(c,o,q)=>{const e=o.ref,x2=e&&e.hp>0?e.x:o.x2,y2=e&&e.hp>0?e.y:o.y2;c.globalCompositeOperation='lighter';c.globalAlpha=1;const g=c.createLinearGradient(p.x,p.y,x2,y2);g.addColorStop(0,'rgba(255,90,90,0)');g.addColorStop(1,`rgba(255,90,90,${.35+.4*q})`);c.strokeStyle=g;c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x2,y2);c.stroke();
  const s=(26-14*ease(q));c.strokeStyle=`rgba(255,120,120,${.5+.5*q})`;c.lineWidth=1.3;c.save();c.translate(x2,y2);c.rotate(q*1.6);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(s,0);c.lineTo(s-6,0);c.stroke()}c.restore();glow(c,'#ff6a6a',x2,y2,6+6*q,.6)};
// 화염방사: 잡음으로 만든 불길 장면을 돌려 가며 찍는다. 0 불길 / 1 불티와 연기 / 2 흰 불심 / 진화 푸른 불심과 넓은 불길
function drawFlame(c,f){const t=SK.clock,lv=p.weapons?.flame||1,T=p.evolved?.flame?3:lv>=7?2:lv>=4?1:0;
  if(f!==SK.flameObj){SK.flameObj=f;SK.flameT0=t}const grow=ease((t-SK.flameT0)/.18),R1=f.range*grow*[1.12,1.16,1.2,1.25][T],fr=Math.floor(t*14),n=Math.max(2,Math.ceil(f.arc/(HALF*1.25)));
  c.save();c.translate(p.x,p.y);c.rotate(f.angle);c.globalCompositeOperation='lighter';
  const hotJet=f.br===0;
  if(f.spin){// 선회 화염: 지나온 쪽으로 옅은 잔불이 끌려옴
    for(const[da,al]of[[-.22,.3],[-.45,.16]]){c.save();c.rotate(da*Math.sign(f.spin));for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*(f.arc-HALF*.9),L=R1*.92;c.save();c.rotate(a);c.globalAlpha=al;c.drawImage(sFire((fr+i*3+2)&7,0),0,-L/2,L,L);c.restore()}c.restore()}}
  for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*(f.arc-HALF*.9)+Math.sin(t*3+i*2)*.04,L=R1*(.9+.1*Math.sin(t*6+i*1.7));c.save();c.rotate(a);c.globalAlpha=hotJet?.85:[.6,.66,.72,.78][T];c.drawImage(sFire((fr+i*3)&7,hotJet?1:0),0,-L*(hotJet?.3:.5),L,L*(hotJet?.6:1));c.restore()}
  if(hotJet){// 고열 줄기: 가운데 흰 심지와 푸른 빛, 끝에서 튀는 불티
    const L=R1*.86,g=c.createLinearGradient(0,0,L,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(190,225,255,.7)');g.addColorStop(1,'rgba(120,180,255,0)');c.globalAlpha=1;c.strokeStyle=g;c.lineCap='round';c.lineWidth=5+2*Math.sin(t*40);c.beginPath();c.moveTo(8,0);c.lineTo(L,0);c.stroke();c.lineWidth=14;c.globalAlpha=.25;c.stroke();
    if(mode==='play'&&Math.random()<.5){const d=R1*rnd(.75,.95),ca=Math.cos(f.angle),sa=Math.sin(f.angle);part({kind:'spark',x:p.x+ca*d,y:p.y+sa*d,vx:ca*rnd(80,200)+rnd(-90,90),vy:sa*rnd(80,200)+rnd(-90,90),life:rnd(.2,.4),color:'#cfe6ff',size:1.4,drag:2})}}
  if(T>=2){const L=R1*.72;for(let i=0;i<(T>=3?2:1);i++){c.save();c.rotate((i?.5:-.5)*(T>=3?f.arc*.3:0));c.globalAlpha=.55;c.drawImage(sFire(((fr>>0)+i*2)&6,T>=3?1:0),0,-L/2,L,L);c.restore()}}
  c.restore();c.globalCompositeOperation='lighter';glow(c,T>=3||hotJet?'#cfe6ff':'#ffb15a',p.x+Math.cos(f.angle)*12,p.y+Math.sin(f.angle)*12,[12,15,18,22][T],.7);
  if(f.lit){// 지속 연소: 불이 옮겨붙은 적 위에서 작은 불꽃이 타오르다가, 방사가 끝나갈수록 커짐
    const sw=1+.8*clamp(1-f.left/.5,0,1);for(const e of f.lit){if(e.hp<=0)continue;const L=((e.r||10)*1.9+8)*sw*(.9+.1*Math.sin(t*14+e.x));c.save();c.translate(e.x+Math.sin(t*6+e.y)*1.2,e.y+(e.r||10)*.4-L*.92);c.rotate(Math.PI/2);c.globalAlpha=.85;c.drawImage(sFire((fr+((e.x|0)&7))&7,0),0,-L/2,L,L);c.restore();glow(c,'#ffb15a',e.x,e.y,(e.r||10)*1.7,.3*sw)}}
  if(mode==='play'){const rate=[2,6,10,16][T];if(Math.random()<rate/60){const a=f.angle+(Math.random()-.5)*f.arc*.8,v=f.range*rnd(1.8,2.6);part({kind:'spark',x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.45),color:'#ffc278',size:1.3,drag:2})}
    if(T>=1&&Math.random()<5/60){const a=f.angle+(Math.random()-.5)*f.arc,d=rnd(.75,1)*f.range;part({kind:'smoke',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:Math.sin(a)*30-14,life:rnd(.5,.8),color:'#3b2a2a',size:9,grow:20,drag:1.2,add:false})}}}
})();
