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
const SK={v:{_fusion:'B'},am:1,list:[],parts:[],clock:0,flameAcc:0,stats:{},lastStop:0};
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
function mk(key,size,fn){let s=cache.get(key);if(s)return s;if(cache.size>600)cache.clear();s=document.createElement('canvas');s.width=s.height=size;fn(s.getContext('2d'),size);cache.set(key,s);return s}
// 빛 번짐(가운데 흰빛)
const sGlow=c=>mk('g'+c,64,(g,S)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(mix(c,'#ffffff',.55),1));r.addColorStop(.25,rgba(c,.75));r.addColorStop(.6,rgba(c,.18));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,S,S)});
// 부드러운 덩이(연기, 그림자용, 흰 핵 없음)
const sSoft=c=>mk('s'+c,64,(g,S)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,1));r.addColorStop(.5,rgba(c,.45));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,S,S)});
function glow(c,col,x,y,rad,a){a*=SK.am;if(a<=.03||rad<=0||(SK.lod&&rad>110&&a<.3))return;c.globalAlpha=clamp(a,0,1);c.drawImage(sGlow(col),x-rad,y-rad,rad*2,rad*2)}
function soft(c,col,x,y,rad,a){a*=SK.am;if(a<=.03||rad<=0||(SK.lod&&rad>160&&a<.3))return;c.globalAlpha=clamp(a,0,1);c.drawImage(sSoft(col),x-rad,y-rad,rad*2,rad*2)}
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
// 스킬 6개가 동시에 돌아도 게임이 뚝뚝 끊기지 않게: 멈칫은 1.5초에 한 번, 최대 30ms (2026-12-06)
function hitStopFx(ms){const F=window.AIU_COMBAT_FX;if(!F)return;const t=performance.now();if(t-SK.lastStop<1500)return;SK.lastStop=t;F.stopUntil=Math.max(F.stopUntil||0,t+Math.min(ms,30))}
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
    if(o.fusion&&FU[id]&&!(o.r>0&&o.r<=40&&!o.sec&&(o.color||'').toLowerCase()!==String((FUSIONS[id]||{}).color||'').toLowerCase())){let q=FQ.get(id);if(!q){q=[];FQ.set(id,q)}q.push({kind,...o});if(!o.sec&&kind!=='line'&&kind!=='beam'&&o.r>0)hitMarks(x,y,o.r,o.color);return}
    spawn(kind,w,o);
    if(!o.sec){
      if(kind==='beam')lineMarks(x,y,o.x2,o.y2,o.color);
      else if(kind==='line'){const e=enemies.find(e=>e.hp>0&&Math.hypot(e.x-o.x2,e.y-o.y2)<(e.r||10)+4);if(e)hitOne(e,o.color)}
      else if(o.r>0&&kind!=='fire')hitMarks(x,y,o.r,o.color);
    }
    if(kind!=='line'&&kind!=='beam')shake=Math.max(shake,Math.min(w==='break'||w==='anchor'||kind==='impact'?10:5,(r||0)/24));
  }catch(err){console.warn('skillfx',err);return origEffect.apply(this,arguments)}
};
function add(o){SK.stats[o.k]=(SK.stats[o.k]||0)+1;/* 2026-12-09: 피해를 넣는 예약(kLater, 피해 있는 kPush)은 연출 개수 제한(200)에 걸려 버려지면 안 됨 */if(SK.list.length<200||((o.k==='kLater'||(o.k==='kPush'&&o.dmg))&&SK.list.length<600))SK.list.push({t0:SK.clock,seed:(Math.random()*1e9)|0,...o})}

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
    tickFlame(dt);SK.flameLive=p?p.flameStream:null;
    if(FQ.size){for(const [id,q] of FQ){try{FU[id](q,{id,awake:!!p?.awakened?.[id],col:(FUSIONS[id]||{}).color||q[0].color})}catch(err){console.warn('skillfx fusion',err)}}FQ.clear()}
  }catch(err){console.warn('skillfx',err)}
};
function flameOn(){return p&&p.flameStream&&SK.v.flame!=='off'}
function tickFlame(){}

/* ---------- 그리기 ---------- */
const origDraw=draw;
draw=function(){
  let hidden=null;if(flameOn()){hidden=p.flameStream;p.flameStream=null}SK.hiddenFlame=hidden;
  try{origDraw.apply(this,arguments)}finally{if(hidden)p.flameStream=hidden}
  // 2026-12-06 가시성: 스킬 연출을 몬스터와 요원 '아래'(drawFieldActors 직전)에 그리고, 보스 공격 예고는 그 위에 그림. 고리가 안 걸린 화면에서만 예전처럼 맨 위에 그림
  try{if(p&&!SK.drewUnder){if(SK.list.length||SK.parts.length||flameOn())drawWorld();if(SK.layerUnder&&typeof hazards!=='undefined'&&hazards.length){const c=ctx;c.save();c.translate(W/2,H/2);c.scale(cameraZoom,cameraZoom);c.translate(-p.x,-p.y);SK.hzNow=true;try{for(const h of hazards)SK.hazard(c,h)}finally{SK.hzNow=false;c.restore()}}}}catch(err){console.warn('skillfx draw',err)}finally{SK.drewUnder=false}
};
// 바닥 층: 장판과 땅의 금은 적과 요원 '아래'에 깔려야 하므로, 게임이 격자 바로 다음(모든 개체보다 먼저)에 부르는 drawEnvironmentAccent 뒤에 그림
// GROUND_LIT: 빛(R)까지 통째로 바닥에 그릴 것. GROUND_SPLIT: 빛 가운데 바닥에 붙은 부분만 아래에(R 안에서 SK.pass로 구분: 'g' 바닥 차례, 't' 위 차례)
const GROUND_LIT={burn:1,tide:1,fuse:1},GROUND_SPLIT={plates:1,crater:1,cryo:1,blizzard:1};
// 게임이 바닥 그리는 함수 이름을 바꾸면 이 고리가 풀려 바닥 연출이 전부 몬스터 위로 올라가므로, 아는 이름을 차례로 찾아 붙임(drawSectorGround: 2026-12-05 지형 개편 뒤의 이름)
const GROUND_HOOK=typeof drawSectorGround==='function'?'drawSectorGround':typeof drawEnvironmentAccent==='function'?'drawEnvironmentAccent':null;
if(GROUND_HOOK){const origEnv=window[GROUND_HOOK]||eval(GROUND_HOOK);const hooked=function(){origEnv.apply(this,arguments);try{if(!p||!SK.list.length)return;const c=ctx,vw=W/cameraZoom/2+80,vh=H/cameraZoom/2+80;SK.pass='g';
    const sm=stackMul();for(const o of SK.list){if(!R0[o.k]&&!GROUND_LIT[o.k]&&!GROUND_SPLIT[o.k])continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;SK.am=(STACK[o.k]?sm:1)*(o.am||1);c.save();try{R0[o.k]&&R0[o.k](c,o,age/o.dur,age);if(GROUND_LIT[o.k]||GROUND_SPLIT[o.k]){c.globalAlpha=1;c.globalCompositeOperation='source-over';R[o.k](c,o,age/o.dur,age)}}catch(err){console.warn(err)}c.restore()}
    c.globalAlpha=1;c.globalCompositeOperation='source-over'}catch(err){console.warn('skillfx ground',err)}finally{SK.pass='t';SK.am=1}};if(GROUND_HOOK==='drawSectorGround')drawSectorGround=hooked;else drawEnvironmentAccent=hooked;SK.groundLayer=true}else console.warn('skillfx: 바닥 층을 붙일 함수를 찾지 못함. 바닥 연출이 개체 위에 그려짐')
function drawWorld(inWorld){SK.pass=SK.groundLayer?'t':'';
  const c=ctx;c.save();if(!inWorld){c.translate(W/2,H/2);c.scale(cameraZoom,cameraZoom);c.translate(-p.x,-p.y)}
  const vw=W/cameraZoom/2+80,vh=H/cameraZoom/2+80;
  // 바닥에 깔리는 것(장판, 연기, 그림자, 바위) 먼저 일반 합성
  const sm=stackMul();
  for(const o of SK.list){if(!R0[o.k]||SK.groundLayer)continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;SK.am=(STACK[o.k]?sm:1)*(o.am||1);c.save();try{R0[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
  // 2026-12-07 발열: 화면 밖 입자는 그리기만 건너뜀(움직임과 수명 계산은 그대로라 화면에 들어오면 제자리에 보임). 여유는 시야(자동 시야 확장 배율 포함)보다 80px + 입자 크기만큼 넓게
  const offP=q=>{const r=((q.size||2)+(q.grow||0))*3.5+20;return Math.abs(q.x-p.x)>vw+r||Math.abs(q.y-p.y)>vh+r};
  for(const q of SK.parts)if(!q.add&&!offP(q))drawPart(c,q);
  if(flameOn())drawFlame(c,p.flameStream);
  c.globalCompositeOperation='lighter';
  for(const q of SK.parts)if(q.add&&!offP(q))drawPart(c,q);
  c.globalCompositeOperation='source-over';
  for(const o of SK.list){if(!R[o.k]||(SK.groundLayer&&GROUND_LIT[o.k]))continue;const age=SK.clock-o.t0-(o.delay||0);if(age<0||!vis(o,vw,vh))continue;SK.am=(STACK[o.k]?sm:1)*(o.am||1);c.save();try{R[o.k](c,o,age/o.dur,age)}catch(err){console.warn(err)}c.restore()}
  SK.am=1;c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore();
}
// 몬스터, 요원 그리기 직전에 스킬 연출과 보스 공격 예고를 그림(연출이 몬스터를 덮지 않고, 보스 예고는 연출에 묻히지 않음)
if(typeof drawFieldActors==='function'){const origActors=drawFieldActors;drawFieldActors=function(){try{if(p){SK.drewUnder=true;const hf=SK.hiddenFlame;if(hf)p.flameStream=hf;try{if(SK.list.length||SK.parts.length||flameOn())drawWorld(true)}finally{if(hf)p.flameStream=null}if(typeof hazards!=='undefined'&&hazards.length){SK.hzNow=true;try{for(const h of hazards)SK.hazard(ctx,h)}finally{SK.hzNow=false}}}}catch(err){console.warn('skillfx under',err)}return origActors.apply(this,arguments)};SK.layerUnder=true}
// 2026-12-06 가시성: 중력 구체(소용돌이)가 여러 개 겹치면 화면이 온통 보라색으로 덮여 몬스터가 안 보임. 3개부터는 하나하나를 조금씩 옅게(합친 진하기가 2개 정도가 되게). 하나, 둘일 때는 그대로
const STACK={maelstrom:1,singular:1,prison:1};SK.am=1;
function stackMul(){let n=0;for(const o of SK.list)if(STACK[o.k]&&SK.clock-o.t0-(o.delay||0)>=0)n++;return n>2?Math.sqrt(2/n):1}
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
function img(c,s,x,y,rad,a,rot=0,sy=1){a*=SK.am;if(a<=.03)return;c.save();c.translate(x,y);if(sy!==1)c.scale(1,sy);if(rot)c.rotate(rot);c.globalAlpha=clamp(a,0,1);c.drawImage(s,-rad,-rad,rad*2,rad*2);c.restore()}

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
function spawnGravity(o){add({k:'grav',...o,dur:N(o,[.8,.9,1,1.1])});for(let i=0;i<N(o,[5,7,9,12]);i++){const a=rnd(0,TAU),d=o.r*rnd(.75,1.05);part({kind:'rock',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)-Math.sin(a)*.6)*d*1.5,vy:(-Math.sin(a)+Math.cos(a)*.6)*d*1.5,life:rnd(.5,.7),size:rnd(1.6,2.8),hmax:rnd(6,14),drag:.3,rot:rnd(0,TAU),vr:rnd(-10,10),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}}
R0.grav=(c,o,q)=>{const pre=.8;if(q>=pre)return;soft(c,'#05020c',o.x,o.y,o.r*.9*ease(q/.2),.55);c.globalCompositeOperation='source-over';img(c,sSpiral(),o.x,o.y,o.r*1.05*ease(q/.2)*(1-.25*q),.4,-q*5);c.globalAlpha=1};
R.grav=(c,o,q,age)=>{const r=o.r,pre=.8,K=N(o,[.72,.84,.95,1.08]),on=ease(q/.2),spin=-age*2.2,D=sDisk();
  if(q<pre){const sh=1-.12*clamp(q/pre,0,1),rd=r*K*on*sh,hole=rd*.25,al=N(o,[.4,.45,.5,.5]);
    c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,rd*1.05,.08);
    img(c,D,o.x,o.y,rd,al,spin);                                         // 위에서 본 소용돌이 원반
    if(o.t>=2)img(c,D,o.x,o.y,rd*.62,al*.6,-spin*1.6+1);                 // 안쪽에서 반대로 도는 빠른 띠
    if(o.t>=3)img(c,D,o.x,o.y,rd*1.22,.13,spin*.5+2);                    // 진화: 바깥으로 넓게 퍼진 옅은 팔
    c.globalCompositeOperation='source-over';soft(c,'#020105',o.x,o.y,hole*1.9,.95);c.globalAlpha=1;c.fillStyle='#020105';c.beginPath();c.arc(o.x,o.y,hole,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';img(c,sRing(),o.x,o.y,hole*1.3,N(o,[.3,.38,.45,.5]));
    if(Math.random()<N(o,[.3,.45,.6,.8])){const a=rnd(0,TAU),d=r*rnd(.85,1.1),tg=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(tg)*.9-Math.cos(a))*d*2.4,vy:(Math.sin(tg)*.9-Math.sin(a))*d*2.4,life:.3,color:'#d9ccff',size:1.1,drag:2})}}
  else{const e=(q-pre)/(1-pre);c.globalCompositeOperation='lighter';if(!o.popped){o.popped=true;o.pf=mkPuffs(srand(o.seed),N(o,[5,6,7,9]),r*.8,{d0:.1,d1:1.05,r:.26,sw:.6});sparks(o.x,o.y,'#e6dcff',N(o,[4,6,10,16]),r*3.2);hitStopFx(N(o,[0,0,20,28]));shake=Math.max(shake,N(o,[1,2,4,6]))}
    if(o.pf){snowDust(c,o.x,o.y,o.pf,e,1.5,6,.45,sDust);c.globalCompositeOperation='lighter'}img(c,D,o.x,o.y,r*K*(1-ease(e))*.9,(1-e)*.6,spin*1.5);glow(c,'#e6dcff',o.x,o.y,(r*.22*(1-e)+3)*K,(1-e)*.7);glow(c,o.color,o.x,o.y,r*.8*K*ease(e),.28*(1-e))}};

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
// 연소 폭발(지속 연소의 마무리): 불이 하얗게 오므라듦(예고) → 터지며 불티와 가는 불빛 줄기(절정) → 그을음과 연기(여운)
R0.combust=(c,o,q,age)=>{if(age<.07)return;const t=(age-.07)/(o.dur-.07);soft(c,'#120705',o.x,o.y,o.r*(.45+.3*ease(Math.min(1,t*3))),.5*(1-easeIn(t)));c.globalCompositeOperation='lighter';glow(c,'#ff5a1a',o.x,o.y,o.r*.7,.28*Math.pow(1-t,2))};
R.combust=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r;if(age<.07){const k=age/.07;glow(c,'#fff4d6',o.x,o.y,r*(.6-.4*k),.4+.6*k);return}
  if(!o.pop){o.pop=true;o.rays=[];for(let i=0;i<N(o,[5,6,7,8]);i++)o.rays.push({a:i/6*TAU+rnd(-.4,.4),l:rnd(.6,1.15)});
    for(let i=0;i<N(o,[5,6,8,10]);i++){const a=rnd(0,TAU),v=r*rnd(1.4,2.8);part({kind:'fire',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-14,life:rnd(.28,.46),size:r*.12,grow:r*.32,drag:5})}
    sparks(o.x,o.y,'#ffc278',N(o,[4,5,7,9]),r*4.5,{life:1,size:1.3});for(let i=0;i<2;i++)part({kind:'smoke',add:false,x:o.x+rnd(-4,4),y:o.y,vx:rnd(-12,12),vy:rnd(-30,-16),life:rnd(.6,.85),color:'#2a1c1c',size:r*.16,grow:r*.45,drag:1});
    shake=Math.max(shake,N(o,[1.5,2,3,4]));hitMarks(o.x,o.y,r,o.color,4)}
  const u=age-.07;if(u<.34){const k=u/.34,L=r*(1.2+1.6*ease(Math.min(1,k*2.2)))*N(o,[.9,1,1.12,1.25]),fr=Math.floor(SK.clock*16)+(o.seed&7);c.save();c.translate(o.x,o.y+r*.15);c.rotate(-Math.PI/2);c.globalAlpha=Math.pow(1-k,1.3);c.drawImage(sFire(fr&7,0),0,-L*.42,L,L*.84);c.globalAlpha=Math.pow(1-k,2)*.8;c.drawImage(sFire((fr+3)&6,1),0,-L*.3,L*.7,L*.6);c.restore()}
  if(u<.16){const k=u/.16,e=ease(k);glow(c,'#ffffff',o.x,o.y,r*(.5+.4*k),(1-k)*.95);glow(c,'#ff8a3a',o.x,o.y,r*1.15,(1-k)*.42);c.lineCap='round';c.globalAlpha=1;c.strokeStyle=rgba('#ffe9b8',(1-k)*.9);c.lineWidth=1.1;c.beginPath();for(const y of o.rays){const a0=r*(.22+.5*e*y.l),a1=r*(.36+.95*e*y.l);c.moveTo(o.x+Math.cos(y.a)*a0,o.y+Math.sin(y.a)*a0);c.lineTo(o.x+Math.cos(y.a)*a1,o.y+Math.sin(y.a)*a1)}c.stroke()}};
// 잔불(지속 연소): 불길이 지나간 자리가 꺼지지 않고 계속 탐. 바닥은 그을리고 달아오르며(바닥 층), 그 위로 작은 불꽃들이 서서 일렁이다가 하나씩 사그라들어 연기가 됨
function burnSpots(o){const rand=srand(o.seed);o.sp=[];const n=Math.round(N(o,[19,22,26,30])*Math.max(1,o.arc/1.6));for(let i=0;i<n;i++){const a=o.ang+(rand()-.5)*o.arc*.92,d=o.r*(.16+.84*Math.sqrt(rand()));o.sp.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,s:.7+rand()*.7,ph:rand()*TAU,die:.5+rand()*.5,fr:(rand()*8)|0,dn:d/o.r})}o.sp.sort((a,b)=>a.y-b.y)}
R0.afterburn=(c,o,q,age)=>{if(!o.sp)burnSpots(o);const fade=1-easeIn(clamp((q-.75)/.25,0,1));for(const sK of o.sp){const k=clamp((age-sK.dn*.12)/.15,0,1);if(k<=0)continue;c.globalCompositeOperation='source-over';soft(c,'#140806',sK.x,sK.y,26*sK.s*k,.5*fade);const hot=clamp(1-(q-sK.die*.8)/.2,0,1);c.globalCompositeOperation='lighter';glow(c,'#ff5a1a',sK.x,sK.y,30*sK.s*k,.2*hot*(.8+.2*Math.sin(age*9+sK.ph)))}};
R.afterburn=(c,o,q,age)=>{if(!o.sp)burnSpots(o);c.globalCompositeOperation='lighter';const fr=Math.floor(SK.clock*13);
  for(const sK of o.sp){const k=clamp((age-sK.dn*.12)/.15,0,1);if(k<=0)continue;const lifeK=clamp(1-(q-sK.die*.82)/.16,0,1);if(lifeK<=0){if(!sK.out){sK.out=true;part({kind:'smoke',add:false,x:sK.x,y:sK.y-6,vx:rnd(-8,8),vy:rnd(-26,-14),life:rnd(.5,.9),color:'#2a1c1c',size:6*sK.s,grow:16*sK.s,drag:1})}continue}
    const L=(38+7*Math.sin(age*7+sK.ph))*sK.s*k*(.45+.55*lifeK)*N(o,[.95,1,1.1,1.2]);c.save();c.translate(sK.x+Math.sin(age*5+sK.ph)*1.2,sK.y+3);c.rotate(-Math.PI/2);c.globalAlpha=.85*lifeK;c.drawImage(sFire((fr+sK.fr)&7,0),0,-L/2,L,L);c.restore();glow(c,'#ffb15a',sK.x,sK.y-L*.2,L*.5,.3*lifeK);
    if(Math.random()<.02)part({kind:'spark',x:sK.x+rnd(-4,4),y:sK.y-L*.4,vx:rnd(-20,20),vy:rnd(-120,-60),life:rnd(.3,.5),color:'#ffc278',size:1.1,drag:1.5})}};
// 도화선(지속 연소): 불씨가 땅을 타고 다음 적에게 달려감. 바닥 층
R.fuse=(c,o,q)=>{c.globalCompositeOperation='lighter';const e=ease(q),x=o.x+(o.x2-o.x)*e,y=o.y+(o.y2-o.y)*e,dx=o.x2-o.x,dy=o.y2-o.y,l=Math.hypot(dx,dy)||1;for(let k=0;k<6;k++){const u=Math.max(0,e-k*.07);glow(c,k?'#ff7a2a':'#fff4cf',o.x+dx*u,o.y+dy*u,(9-k)*(k?1:1.2),(1-k/6)*.8)}if(Math.random()<.6)part({kind:'spark',x,y,vx:-dx/l*60+rnd(-50,50),vy:-dy/l*60+rnd(-70,-10),life:.25,color:'#ffc278',size:1.1,drag:2})};
// 옮겨붙은 불(지속 연소): 적의 발밑은 그을리고(바닥 층), 몸에서 작은 불덩이가 피어올라 식어 감. 방사가 끝나갈수록 커지고 하얘지다가 연소 폭발로 넘어감
function kindleSync(o){const e=o.ref,t=SK.clock;if(!(e.hp>0)){o.dur=0;return 0}o.x=e.x;o.y=e.y;const live=SK.flameLive===o.f;if(!live&&!o.end)o.end=t;
  if(o.end&&!o.gone&&t-o.end>(o.linger||.9)){o.gone=t;for(let i=0;i<2;i++)part({kind:'smoke',add:false,x:e.x+rnd(-3,3),y:e.y-o.r,vx:rnd(-8,8),vy:rnd(-26,-14),life:rnd(.5,.8),color:'#2a1c1c',size:o.r*.5,grow:o.r*1.2,drag:1})}if(o.gone&&t-o.gone>.3){o.dur=0;return 0}
  return Math.min(1,(t-o.t0)/.2)*(o.gone?1-(t-o.gone)/.3:1)}
R0.kindle=(c,o)=>{const k=kindleSync(o);if(k<=0)return;soft(c,'#160a06',o.x,o.y+o.r*.3,o.r*2.2,.42*k);c.globalCompositeOperation='lighter';glow(c,'#ff7a2a',o.x,o.y+o.r*.4,o.r*2.3,.2*k)};
R.kindle=(c,o)=>{const k=kindleSync(o);if(k<=0)return;const e=o.ref,f=o.f,live=SK.flameLive===f,t=SK.clock,er=o.r,sw=live?1.1:1.1-.35*clamp((t-(o.end||t))/(o.linger||1),0,1),H=(er*2.6+12)*sw;c.globalCompositeOperation='lighter';{const L=(er*3.4+18)*sw*(.92+.08*Math.sin(t*17+o.seed)),fr=Math.floor(t*14)+o.seed;c.save();c.translate(e.x+Math.sin(t*5+o.seed)*1.5,e.y+er*.5);c.rotate(-Math.PI/2);c.globalAlpha=.85*k;c.drawImage(sFire(fr&7,0),0,-L/2,L,L);c.restore()}
  glow(c,'#ff9a3a',e.x,e.y,er*2*sw,.3*k);
  for(let j=0;j<7;j++){const u=t*2.3*(.85+.3*hsh(j,o.seed))+hsh(j,o.seed+3)*3,ci=Math.floor(u),ph=u-ci,x=e.x+(hsh(j,ci)-.5)*er*1.3*(1-ph*.7)+Math.sin(t*6+j*2)*1.5,y=e.y+er*.35-ph*H,sz=(er*1.45+5)*(1-ph*.6)*sw,al=(ph<.1?ph/.1:1)*Math.pow(1-ph,1.1)*.6*k;glow(c,FIRE[Math.min(11,ph*12|0)],x,y,sz,al*.7)}
  if(Math.random()<.12*k)part({kind:'spark',x:e.x+rnd(-er,er)*.5,y:e.y-er*.5,vx:rnd(-25,25),vy:rnd(-140,-70),life:rnd(.3,.5),color:'#ffc278',size:1.2,drag:1.5})};
// 가는 빛줄로 그린 닻과 사슬(닻 강타 갈래 공용). 덩어리 도형 대신 빛나는 선으로만 그림
function strokeGlow(c,col,al,w){c.globalAlpha=1;c.strokeStyle=rgba(col,al*.3);c.lineWidth=w*3.4;c.stroke();c.strokeStyle=rgba('#f2fbff',al);c.lineWidth=w;c.stroke()}
function anchorGlyph(c,x,y,s,rot,al){if(al<=.02)return;c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';c.lineJoin='round';c.beginPath();
  c.moveTo(-s,0);c.lineTo(s*.62,0);c.moveTo(-s*.7,-s*.3);c.lineTo(-s*.7,s*.3);
  c.moveTo(-s*.1,-s*.62);c.lineTo(s*.04,-s*.84);c.quadraticCurveTo(s*.82,-s*.7,s*.62,0);c.quadraticCurveTo(s*.82,s*.7,s*.04,s*.84);c.lineTo(-s*.1,s*.62);
  c.moveTo(s*.04,-s*.84);c.lineTo(s*.3,-s*.86);c.moveTo(s*.04,s*.84);c.lineTo(s*.3,s*.86);
  c.moveTo(-s*1.0,0);c.arc(-s*1.14,0,s*.14,0,TAU);
  strokeGlow(c,'#7fc8f0',al,Math.max(1.1,s*.085));c.restore()}
function chainLine(c,x1,y1,x2,y2,al,bend=0){if(al<=.02)return;const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,mx=(x1+x2)/2-dy/l*bend,my=(y1+y2)/2+dx/l*bend;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(mx,my,x2,y2);c.globalAlpha=1;c.lineCap='butt';c.strokeStyle=rgba('#4aa6d8',al*.22);c.lineWidth=5;c.stroke();c.setLineDash([4.5,3]);c.strokeStyle=rgba('#dff3ff',al);c.lineWidth=1.8;c.stroke();c.setLineDash([]);c.lineCap='round'}
// ---- 닻 강타 ----
// 수압 붕괴(닻 강타 갈래 0): 깊은 바다의 압력. 바닥이 검푸르게 물들고 물이 모여 구가 됨(예고) → 구가 오므라들며 적과 물방울이 빨려 듦(쌓기) → 한 점으로 눌렸다가 물기둥이 솟구침(절정) → 기둥이 무너져 비처럼 떨어지고 잔물결(여운)
const IMT=.38;
R0.implode=(c,o,q,age)=>{const r=o.r;if(age<IMT){const k=age/IMT;soft(c,'#03101c',o.x,o.y,r*(.7+.6*k),.55*k);c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const a=(o.seed%7)+i*1.26+age*1.6,d=r*.5*(1-k*.6);glow(c,'#2f7fb8',o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,r*.45,.11*k)}return}
  const t=age-IMT,u=t/(o.dur-IMT);if(t<.25)soft(c,'#02070d',o.x,o.y,r*1.9,.42*(1-t/.25));soft(c,'#04121e',o.x,o.y,r*(.7+.5*ease(Math.min(1,u*3))),.62*(1-easeIn(u)));c.globalCompositeOperation='lighter';
  for(let w=0;w<3;w++){const v=(t-w*.11)/.65;if(v>0&&v<1)band(c,o.x,o.y,r*(.3+1.35*(1-Math.pow(1-v,2))),r*.34,'#4aa6d8',.17*Math.pow(1-v,1.5),0)}
  if(t<.34&&o.rays){const k=t/.34,e=ease(k);c.lineCap='round';c.globalAlpha=1;c.beginPath();for(const y of o.rays){const a0=r*(.22+.3*e),a1=r*(.5+1.25*e*y.l);c.moveTo(o.x+Math.cos(y.a)*a0,o.y+Math.sin(y.a)*a0);c.lineTo(o.x+Math.cos(y.a)*a1,o.y+Math.sin(y.a)*a1)}c.strokeStyle=rgba('#4aa6d8',(1-k)*.3);c.lineWidth=4;c.stroke();c.strokeStyle=rgba('#e8f7ff',(1-k)*.85);c.lineWidth=1;c.stroke()}};
R.implode=(c,o,q,age)=>{const r=o.r;c.lineCap='round';
  if(age<IMT){const k=age/IMT,rr=r*(k<.55?.66*ease(k/.55):.66-.48*easeIn((k-.55)/.45)),al=Math.min(1,k*4);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;let g=c.createRadialGradient(o.x,o.y,rr*.1,o.x,o.y,rr);g.addColorStop(0,rgba('#082a46',.5*al));g.addColorStop(.75,rgba('#0b3a5e',.42*al));g.addColorStop(1,rgba('#0b3a5e',0));c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,rr,0,TAU);c.fill();
    c.globalCompositeOperation='lighter';g=c.createRadialGradient(o.x-rr*.3,o.y-rr*.35,rr*.05,o.x,o.y,rr);g.addColorStop(0,rgba('#cfefff',.5*al));g.addColorStop(.3,rgba('#4aa6d8',.2*al));g.addColorStop(.82,rgba('#2f7fb8',.1*al));g.addColorStop(.95,rgba('#9fdcff',.5*al));g.addColorStop(1,rgba('#9fdcff',0));c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,rr,0,TAU);c.fill();
    c.strokeStyle=rgba('#f2fbff',.8*al);c.lineWidth=1.3;c.beginPath();c.arc(o.x,o.y,rr*.86,-2.5+age*2,-1.2+age*2);c.stroke();c.strokeStyle=rgba('#bfe6ff',.4*al);c.beginPath();c.arc(o.x,o.y,rr*.92,.6-age*1.5,1.5-age*1.5);c.stroke();
    // 안으로 빨려 드는 물줄기와 구 안의 기포
    c.lineWidth=1;for(let i=0;i<N(o,[9,11,13,16]);i++){const ph=(age*3.2+hsh(i,o.seed))%1,a=hsh(i,7)*TAU+ph*.6,d0=r*(1.55-1.05*ph),d1=d0-18-20*k;c.strokeStyle=rgba('#bfe6ff',.7*ph*(1-ph)*3*al);c.beginPath();c.moveTo(o.x+Math.cos(a)*d0,o.y+Math.sin(a)*d0);c.lineTo(o.x+Math.cos(a+.08)*d1,o.y+Math.sin(a+.08)*d1);c.stroke()}
    for(let i=0;i<8;i++){const ph=(age*2.2+hsh(i,o.seed+3))%1,bx=o.x+(hsh(i,5)-.5)*rr*1.3,by=o.y+rr*.6-ph*rr*1.3;if(Math.hypot(bx-o.x,by-o.y)>rr*.9)continue;c.strokeStyle=rgba('#dff3ff',.7*(1-ph)*al);c.beginPath();c.arc(bx,by,1.4+hsh(i,9)*1.8,0,TAU);c.stroke()}
    c.strokeStyle=rgba('#bfe6ff',.5*k);c.beginPath();for(const e of enemies){if(!(e.hp>0))continue;const dx=o.x-e.x,dy=o.y-e.y,d=Math.hypot(dx,dy);if(d>r*1.5||d<8)continue;const er=e.r||10,l=10+22*k;c.moveTo(e.x+dx/d*er,e.y+dy/d*er);c.lineTo(e.x+dx/d*(er+l),e.y+dy/d*(er+l))}c.stroke();
    if(k>.8)glow(c,'#ffffff',o.x,o.y,r*.25*(k-.8)/.2+4,.9*(k-.8)/.2);
    if(Math.random()<.8){const a=rnd(0,TAU),d=r*rnd(1,1.6);part({kind:'drop',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3.2,vy:-Math.sin(a)*d*3.2,life:.22,color:'#bfe6ff',size:1.1,drag:.5})}return}
  c.globalCompositeOperation='lighter';const t=age-IMT,H=N(o,[130,150,175,200]);
  if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,12,15,18]));hitStopFx(N(o,[30,45,60,75]));hitMarks(o.x,o.y,r,o.color);
    o.rays=[];const nr=N(o,[12,14,17,20]);for(let i=0;i<nr;i++)o.rays.push({a:i/nr*TAU+rnd(-.2,.2),l:rnd(.5,1.1)});
    o.col=[];for(let i=0;i<N(o,[22,28,34,42]);i++){const u=rnd(-1,1);o.col.push({x:u*r*.2,h:H*rnd(.45,1)*(1-.5*u*u),dl:rnd(0,.07),ph:rnd(0,TAU)})}
    o.crown=[];const n2=N(o,[16,20,24,28]);for(let i=0;i<n2;i++)o.crown.push({a:i/n2*TAU+rnd(-.12,.12),h:rnd(20,46),d:.55,dl:.05+rnd(0,.04),sp:.36});
    for(let i=0;i<N(o,[18,24,30,36]);i++){const a=-Math.PI/2+rnd(-.7,.7),v=rnd(260,620)*N(o,[.85,.95,1.05,1.2]);part({kind:'drop',x:o.x+rnd(-r,r)*.2,y:o.y-rnd(0,40),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.7),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.4,3),drag:2.2})}
    for(let i=0;i<N(o,[16,20,26,32]);i++){const a=rnd(0,TAU),v=r*rnd(2.2,4);part({kind:'drop',x:o.x+Math.cos(a)*r*.2,y:o.y+Math.sin(a)*r*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.3,.5),color:'#bfe6ff',size:rnd(1.3,2.4),drag:3.4})}
    for(let i=0;i<N(o,[16,20,26,32]);i++){const a=rnd(0,TAU),d=r*rnd(.35,1.45);part({kind:'drop',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:rnd(-12,12),vy:rnd(-260,-120),life:rnd(.22,.4),color:'#e8f7ff',size:rnd(1,1.8),drag:4.5})}
    for(let i=0;i<N(o,[8,10,12,14]);i++){const a=i/10*TAU+rnd(-.3,.3);part({kind:'mist',x:o.x+Math.cos(a)*r*.25,y:o.y+Math.sin(a)*r*.25,vx:Math.cos(a)*r*2.6,vy:Math.sin(a)*r*2.6,life:rnd(.5,.8),color:'#cfefff',size:r*.16,grow:r*.45,drag:3.5})}}
  // 물기둥: 가는 물줄기 다발이 솟구쳤다가 밑동부터 끊기며 흩어짐
  if(t<.6){const cb=1-clamp(t/.45,0,1);c.save();c.translate(o.x,o.y-H*.4);c.scale(.42,1.5);glow(c,'#7fc8f0',0,0,r*.7,.45*cb);c.restore();c.globalAlpha=1;
    for(const sK of o.col){const tt=(t-sK.dl)/.52;if(tt<=0||tt>=1)continue;const rise=tt<.28?ease(tt/.28):1,lift=clamp((tt-.4)/.6,0,1),x=o.x+sK.x*(1+.5*tt)+Math.sin(t*18+sK.ph)*1.5,yt=o.y-sK.h*rise*(1+.15*lift),yb=o.y-sK.h*lift*.9,al=1-easeIn(tt);c.beginPath();c.moveTo(x,yb);c.lineTo(x,yt);c.strokeStyle=rgba('#4aa6d8',.38*al);c.lineWidth=4;c.stroke();c.strokeStyle=rgba('#f2fbff',.9*al);c.lineWidth=1.2;c.stroke();glow(c,'#ffffff',x,yt,3.2,.8*al)}}
  c.globalAlpha=1;for(const w of o.crown){const tt=(t-w.dl)/w.sp;if(tt<=0||tt>=1)continue;const rise=Math.sin(Math.PI*Math.pow(tt,.55)),rad=r*w.d*(1+.5*tt),bx=o.x+Math.cos(w.a)*rad,by=o.y+Math.sin(w.a)*rad*.92,tx=bx+Math.cos(w.a)*w.h*.4*tt,ty=by-w.h*rise+Math.sin(w.a)*w.h*.12*tt,al=1-tt;c.beginPath();c.moveTo(bx,by);c.lineTo(tx,ty);c.strokeStyle=rgba('#4aa6d8',.4*al);c.lineWidth=3;c.stroke();c.strokeStyle=rgba('#f2fbff',.9*al);c.lineWidth=1.1;c.stroke()}
  if(t>.4&&!o.rain){o.rain=true;for(let i=0;i<N(o,[18,24,30,38]);i++){const a=rnd(0,TAU),d=r*rnd(.1,1.3);part({kind:'drop',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d-rnd(50,100),vx:0,vy:rnd(240,340),life:rnd(.2,.32),color:'#bfe6ff',size:rnd(1,1.6),drag:.3})}}
  const fw=1-clamp(t/.14,0,1);if(fw>0){glow(c,'#ffffff',o.x,o.y,r*(.7+.6*(1-fw)),fw*.95);glow(c,'#7fc8f0',o.x,o.y,r*1.8,fw*.5)}
  if(t<.2){const k=t/.2;band(c,o.x,o.y,r*(.3+1.4*ease(k)),r*.2,'#dff3ff',.42*(1-k),0)}};
// 물결 고리: 부드러운 물빛 띠 + 앞머리에 흩어진 흰 물거품
function waterRing(c,o,R,al,seed){if(al<=.02)return;band(c,o.x,o.y,R,Math.max(8,R*.16),'#4aa6d8',.3*al,.04);const rand=srand(seed),n=Math.max(14,Math.round(R*.34));c.fillStyle=rgba('#e8f7ff',.75*al);c.globalAlpha=1;for(let i=0;i<n;i++){const a=i/n*TAU+rand()*.25,rr=R*(1+(rand()-.5)*.07),sz=.9+rand()*2.1;c.beginPath();c.arc(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr*.94,sz,0,TAU);c.fill()}}
// 타이달(심해 파동): 발밑에서 물결이 한 겹씩 밀려 나감. 바닥에 깔리는 연출(바닥 층)
R.tide=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const r=o.r,span=.55;if(age<.1)glow(c,'#bfe6ff',o.x,o.y,r*.3,.6*(1-age/.1));
  for(let w=0;w<o.n;w++){const t=(age-w*o.gap)/span;if(t<=0||t>=1)continue;const e=1-Math.pow(1-t,1.8),R=r*(.12+.95*e),al=(t<.12?t/.12:1)*Math.pow(1-t,1.1);soft(c,'#12405e',o.x,o.y,R,.16*al);waterRing(c,o,R,al,o.seed+w*91);waterRing(c,o,R*.82,al*.45,o.seed+w*91+7);
    if(Math.random()<.5*al){const a=rnd(0,TAU);part({kind:'drop',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R*.94,vx:Math.cos(a)*90,vy:Math.sin(a)*80-70,life:.3,color:'#e8f7ff',size:1.6,drag:2})}}};
// 해일(닻 강타 갈래 2): 큰 물결 하나가 한 방향으로 밀려가며 쓸어 냄. 발밑에서 물이 일어섬(예고) → 물마루가 넓어지고 높아지며 달려감(쌓기) → 끝에서 부서지며 물보라(절정) → 젖은 바닥과 물안개(여운)
const TSP=.55;
function tsuFront(o,age,w){const tt=(age-w*o.gap)/TSP;if(tt<=0||tt>1.45)return null;const m=Math.min(1,tt);return{tt,d:o.r*(.1+.9*(1-Math.pow(1-m,1.6))),hf:o.half*(.5+.5*m),al:(tt<.12?tt/.12:1)*(tt>1?1-(tt-1)/.45:1)}}
function tsuRow(c,o,d,hf,age,fn){const m=Math.max(6,Math.round(2*hf*d/12));for(let i=0;i<=m;i++){const u=i/m*2-1,a=o.ang+u*hf,w=1-Math.pow(Math.abs(u),3),dd=d+Math.sin(u*9+age*9)*5*w-(1-w)*14;fn(o.x+Math.cos(a)*dd,o.y+Math.sin(a)*dd,w,i,a)}}
R0.tsunami=(c,o,q,age)=>{for(let w=0;w<o.n;w++){const F=tsuFront(o,age,w);if(!F)continue;c.globalCompositeOperation='source-over';for(const[bk,al]of[[26,.4],[58,.28],[92,.16]]){if(F.d-bk<12)continue;tsuRow(c,o,F.d-bk,F.hf,age,(x,y,wt)=>soft(c,'#051c30',x,y,30,al*F.al*wt))}}};
R.tsunami=(c,o,q,age)=>{c.globalCompositeOperation='lighter';c.globalAlpha=1;const ca=Math.cos(o.ang),sa=Math.sin(o.ang);
  if(age<.14){glow(c,'#bfe6ff',o.x+ca*14,o.y+sa*14,o.r*.22,.6*(1-age/.14))}
  for(let w=0;w<o.n;w++){const F=tsuFront(o,age,w);if(!F)continue;const{d,hf,al,tt}=F,K=N(o,[.9,1,1.12,1.25]),fq=Math.floor(age*18);
    // 물마루: 짙은 물의 몸통 → 밝은 물빛 → 자잘하게 부서지는 흰 물거품
    tsuRow(c,o,d-26*K,hf,age,(x,y,wt)=>glow(c,'#145a94',x,y,34*K,.34*al*wt));
    tsuRow(c,o,d-12*K,hf,age,(x,y,wt)=>glow(c,'#2f8fd0',x,y,26*K,.42*al*wt));
    tsuRow(c,o,d,hf,age,(x,y,wt)=>glow(c,'#7fc8f0',x,y,15*K,.5*al*wt));
    tsuRow(c,o,d+7*K,hf,age,(x,y,wt,i,a)=>{const h=hsh(i,fq+w*7);if(h<.45)return;const j=(hsh(i,fq+3)-.5)*16;glow(c,'#ffffff',x+Math.cos(a)*j,y+Math.sin(a)*j,(3+9*(h-.45))*K,.85*al*wt)});
    // 물결 뒤로 끌려가는 물살
    c.lineCap='round';c.lineWidth=1;for(let i=0;i<N(o,[8,10,12,14]);i++){const a=o.ang+(hsh(i,w+o.seed)*2-1)*hf*.9,l=14+hsh(i,5)*26,d0=d-36-hsh(i,9)*40;if(d0<12)continue;c.strokeStyle=rgba('#bfe6ff',.3*al);c.beginPath();c.moveTo(o.x+Math.cos(a)*d0,o.y+Math.sin(a)*d0);c.lineTo(o.x+Math.cos(a)*(d0-l),o.y+Math.sin(a)*(d0-l));c.stroke()}
    if(tt<1){for(let i=0;i<3;i++){const a=o.ang+rnd(-1,1)*hf,v=rnd(80,220);part({kind:'drop',x:o.x+Math.cos(a)*(d+6),y:o.y+Math.sin(a)*(d+6),vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(30,110),life:rnd(.18,.34),color:i?'#e8f7ff':'#ffffff',size:rnd(1.1,2.1),drag:2})}
      if(Math.random()<.3){const a=o.ang+rnd(-1,1)*hf;part({kind:'mist',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*60,vy:Math.sin(a)*60-12,life:.45,color:'#cfefff',size:8,grow:22,drag:1.5})}}
    else if(!o['b'+w]){o['b'+w]=1;shake=Math.max(shake,N(o,[4,5,7,9]));for(let i=0;i<N(o,[22,28,36,44]);i++){const a=o.ang+rnd(-1,1)*hf,v=rnd(120,340);part({kind:'drop',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(40,200),life:rnd(.3,.55),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.3,2.8),drag:2.6})}
      for(let i=0;i<7;i++){const a=o.ang+(i/6*2-1)*hf;part({kind:'mist',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*90,vy:Math.sin(a)*90-16,life:rnd(.5,.75),color:'#cfefff',size:12,grow:34,drag:2})}}}};
// ---- 빙결 파동 ----
// ---- 얼음을 '빛'으로 그리는 공용 도구(낙뢰 폭풍과 같은 방식: 넓은 빛무리 → 밝은 띠 → 흰 심지를 겹쳐 긋고, 매 순간 조금씩 다시 그려 살아 있게) ----
const FROST='#6fb8ff';
function line3(c,col,al,K){c.globalAlpha=1;c.strokeStyle=rgba(col,.18*al);c.lineWidth=11*K;c.stroke();c.strokeStyle=rgba('#bfe4ff',.75*al);c.lineWidth=3*K;c.stroke();c.strokeStyle=rgba('#ffffff',al);c.lineWidth=1.2*K;c.stroke()}
// 얼음 결정: 세모 하나가 아니라, 여러 면으로 깎인 수정. 왼쪽 면은 밝고 가운데 면은 푸르고 오른쪽 면은 짙으며, 면 안에 잔 깎임이 있고 모서리가 빛남. 여섯 가지 모양을 한 번씩만 만들어 둠
const GEMS={};
function sGem(i,solid){const key=i+(solid?'s':'f');if(GEMS[key])return GEMS[key];const W=96,H=240,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),rand=srand(977+i*131),cx=W/2,by=H-4,h=H-16,hw=W*.36,Y=f=>by-h*f,j=()=>rand()-.5;
  const x1=cx-hw*(.28+.22*rand()),x2=cx+hw*(.22+.26*rand()),tip=[cx+hw*.5*j(),Y(1)],L=[[cx-hw*.78,Y(0)],[cx-hw*(.94+.1*rand()),Y(.14+.1*rand())],[cx-hw*(.74+.12*rand()),Y(.5+.14*rand())]],R=[[cx+hw*.78,Y(0)],[cx+hw*(.94+.1*rand()),Y(.12+.1*rand())],[cx+hw*(.7+.14*rand()),Y(.42+.16*rand())]],r1=[x1,Y(.82+.09*rand())],r2=[x2,Y(.7+.12*rand())],b1=[x1+hw*.1*j(),Y(0)],b2=[x2+hw*.1*j(),Y(0)];
  const path=pts=>{g.beginPath();pts.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]))},base=solid?.9:0;
  const face=(pts,top,mid,low,xa,xb)=>{path(pts);g.closePath();const gr=g.createLinearGradient(0,Y(1),0,Y(0));gr.addColorStop(0,rgba(top,1));gr.addColorStop(.4,rgba(mid,.95));gr.addColorStop(.78,rgba(low,solid?.9:.55));gr.addColorStop(1,rgba(low,base));g.fillStyle=gr;g.fill();
    g.save();g.clip();for(let k=0;k<5;k++){const fa=.06+rand()*.7,fb=fa+.08+rand()*.2,fc=fa+(rand()-.3)*.25,lt=rand()<.55,al=(lt?.1+rand()*.22:.1+rand()*.2)*(1-fa*.3);g.fillStyle=lt?rgba('#ffffff',al):rgba('#16308c',al);g.beginPath();if(rand()<.5){g.moveTo(xa,Y(fa));g.lineTo(xb,Y(fc));g.lineTo(xa,Y(fb))}else{g.moveTo(xb,Y(fa));g.lineTo(xa,Y(fc));g.lineTo(xb,Y(fb))}g.closePath();g.fill();g.strokeStyle=rgba('#e6f4ff',.28*(1-fa));g.lineWidth=.8;g.stroke()}g.restore()};
  face([L[0],L[1],L[2],r1,b1],'#f6fbff','#a4ccff','#4a82e8',cx-hw,x1);face([b1,r1,tip,r2,b2],'#d2e8ff','#5a90f4','#2c56c8',x1,x2);face([b2,r2,R[2],R[1],R[0]],'#93b6ff','#3458c8','#1c2f8a',x2,cx+hw);
  const sg=g.createLinearGradient(0,Y(1),0,Y(0));sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(.6,'rgba(230,244,255,.8)');sg.addColorStop(1,`rgba(200,228,255,${solid?.6:0})`);g.lineJoin='round';g.lineCap='round';g.shadowColor='#9fd0ff';g.shadowBlur=5;g.strokeStyle=sg;g.lineWidth=1.8;path([L[0],L[1],L[2],r1,tip,r2,R[2],R[1],R[0]]);g.stroke();g.shadowBlur=0;g.lineWidth=1.1;path([b1,r1]);g.stroke();path([b2,r2]);g.stroke();
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;path([[cx-hw*.56,Y(.22)],[cx-hw*.5,Y(.5)]]);g.stroke();return GEMS[key]=cv}
function gem(c,x,y,h,w,lean,al,idx=0,solid=false){if(al<=.02||h<3)return;const im=sGem(((idx%6)+6)%6,solid),dw=w/.72,dh=h*240/224;c.save();c.translate(x,y);c.rotate(lean);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al*.85,0,1);c.drawImage(im,-dw/2,-dh+dh*4/240,dw,dh);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al*.4,0,1);c.drawImage(im,-dw/2,-dh+dh*4/240,dw,dh);c.restore();c.globalCompositeOperation='lighter'}
function shard(c,x,y,h,w,lean,al){gem(c,x,y,h,w,lean,al,(Math.abs(lean*37)+w)|0)}
// 얼음 무더기: 가운데 굵고 큰 결정을 중심으로, 바깥으로 갈수록 눕고 작아지는 결정들이 빽빽이 겹쳐 꽃처럼 벌어짐. 밑동에서 흰 빛이 뿜어져 나옴
function clusterGeo(rand,n,big){const a=[],sp=big?1.2:.75;for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0,au=Math.abs(u);a.push({dx:u*(big?.34:.36)+(rand()-.5)*.06,h:(1-.58*Math.pow(au,1.2))*(.72+rand()*.5)*(au<.15?1.2:1),w:(.2+rand()*.1)*(1-.3*au),lean:u*sp+(rand()-.5)*.2,ph:rand()*TAU,i:(rand()*6)|0,o:au+rand()*.25})}
  if(n>=7)for(let k=0;k<(big?6:3);k++){const u=rand()*2-1;a.push({dx:u*.3,h:.3+rand()*.25,w:.13+rand()*.06,lean:u*1.3+(rand()-.5)*.3,ph:rand()*TAU,i:(rand()*6)|0,o:2})}
  a.sort((p,q)=>q.o-p.o);return a}
// 결정이 자라는 모양: 씨앗에서 쑥 자라고(0~42%) 잠깐 멈췄다가, 한 마디 더(75%), 마지막에 끝이 뾰족하게 뻗음. 얼음이 '생겨나는' 느낌을 주는 계단식 성장
function growK(u){if(u<=0)return 0;if(u<.25)return .42*easeOutBack(u/.25);if(u<.4)return .42;if(u<.6)return .42+.33*ease((u-.4)/.2);if(u<.72)return .75;if(u<1)return .75+.25*easeOutBack((u-.72)/.28);return 1}
// gr를 주면({t:시작 뒤 흐른 시간, dur:결정 하나가 다 자라는 시간, stag:결정 사이 시차}) 가운데 결정부터 바깥으로 하나씩 돋아남. 돋는 자리마다 씨앗 별빛, 마디가 늘 때마다 끝이 반짝임
// 얼음 부품 그림(직접 생성해 온 것: 창 하나, 얼음 무더기, 가시 무더기). 검은 바탕을 뺀 조각이며, 맺힘과 자라남과 꽂힘 같은 움직임은 전부 코드로 붙임
const PICS={};
function pic(name){let i=PICS[name];if(!i){i=PICS[name]=new Image();i.src='fx/'+name+'.webp'}return i.complete&&i.naturalWidth?i:null}
['ice_spear','ice_cluster','ice_cluster2','ice_cluster3'].forEach(n=>setTimeout(()=>pic(n),1500));
// (ax, ay)는 그림 안 기준점(0~1). cut이 1보다 작으면 밑동에서부터 그만큼만 보임(아래에서 위로 자라나는 표현)
function drawPic(c,im,x,y,W,ax,ay,al,sx=1,sy=1,rot=0,shine=.35,cut=1){if(!im||al<=.02)return;const H=W*im.naturalHeight/im.naturalWidth;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(sx,sy);if(cut<1){c.beginPath();c.rect(-W,-H*ay+H*(1-cut)*ay/1,W*2,H*2);c.clip()}c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al,0,1);c.drawImage(im,-W*ax,-H*ay,W,H);if(shine>0){c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al*shine,0,1);c.drawImage(im,-W*ax,-H*ay,W,H)}c.restore();c.globalAlpha=1;c.globalCompositeOperation='lighter'}
// 얼음 무더기: 씨앗 별빛 → 밑동에서 위로 마디마디 자라남(growK) → 다 자라면 끝이 반짝임. geo.spr로 그림 종류, geo.flip으로 좌우, geo.lean으로 기울기
function cluster(c,x,y,H,geo,k,al,t,gr){c.globalCompositeOperation='lighter';const tot=gr?gr.dur+geo.length*gr.stag:1,u=gr?gr.t/tot:1,kk=gr?growK(u):k,spk=false,W=H*(geo.spr==='ice_cluster'||!geo.spr?1.75:1.5);if(geo.flip===undefined){geo.flip=geo[0].ph>Math.PI?-1:1;geo.lean=geo.lean??(geo[0].ph-Math.PI)*.04}
  if(kk<=0)return;glow(c,FROST,x,y-H*.3*kk,H*1.0*kk,.3*al);
  drawPic(c,pic(geo.spr||'ice_cluster'),x,y+H*.06,W*(.55+.45*kk),.5,spk?.97:.9,al,geo.flip,.35+.65*kk,geo.lean,.12+.08*Math.sin(t*7+geo[0].ph),gr?clamp(.25+kk*.9,0,1):1);
  if(gr){if(u<.2)star4(c,x,y,(8+H*.1)*(1-u/.2),al);for(const st of[.25,.6,1]){const d=u-st;if(d>0&&d<.12)star4(c,x+Math.sin(geo.lean)*H*kk,y-H*1.15*kk,(6+H*.1)*(1-d/.12),al)}}
  if(kk>=1)for(let i=0;i<Math.min(3,geo.length);i++){const s=geo[i],tw=Math.max(0,Math.sin(t*5+s.ph));if(tw<.8)continue;star4(c,x+s.dx*H*1.1*geo.flip,y-H*(.5+.6*s.h*.8),(tw-.8)*5*(4+H*.07),al)}}
// 서리 고리: 곧은 마디로 꺾이는 결정 고리가 퍼져 나가며, 마디마다 바깥으로 얼음 바늘이 돋음(전류 고리의 얼음판)
function iceRing(c,o,R,al,seed,K){if(al<=.02||R<4)return;const n=Math.max(14,Math.round(R*.22)),rand=srand(seed),pts=[];for(let i=0;i<n;i++){const a=i/n*TAU+(rand()-.5)*.12,rr=R*(1+(rand()-.5)*.09);pts.push([o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr,a])}c.lineJoin='miter';c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();line3(c,FROST,al,K);
  c.beginPath();for(const q of pts){if(rand()<.35)continue;const l=(6+rand()*18)*K,a=q[2]+(rand()-.5)*.5;c.moveTo(q[0],q[1]);c.lineTo(q[0]+Math.cos(a)*l,q[1]+Math.sin(a)*l)}c.strokeStyle=rgba('#bfe4ff',.5*al);c.lineWidth=2.4*K;c.stroke();c.strokeStyle=rgba('#ffffff',.95*al);c.lineWidth=1*K;c.stroke();c.lineJoin='round'}
function star4(c,x,y,s,al,rot=0){if(al<=.02||s<1)return;c.save();c.translate(x,y);if(rot)c.rotate(rot);c.globalAlpha=1;c.lineCap='round';c.strokeStyle=rgba('#8fdcff',al*.3);c.lineWidth=3;c.beginPath();c.moveTo(-s*.45,0);c.lineTo(s*.45,0);c.moveTo(0,-s);c.lineTo(0,s);c.stroke();c.strokeStyle=rgba('#ffffff',al);c.lineWidth=1;c.stroke();c.restore();glow(c,'#ffffff',x,y,s*.3,al*.8)}
// 서리 낀 바닥: 판이나 금으로 쪼개지 않고, 땅에 서리가 얼룩얼룩 끼어 가장자리로 갈수록 하얗게 피어오른 모습. 잔 결정 알갱이가 반짝임
const sFrost=()=>tex('frostfloor2',224,(u,v,o)=>{const dx=u-.5,dy=v-.5,r=Math.hypot(dx,dy)*2,a=Math.atan2(dy,dx),edge=Math.min(.96,.8+.2*(fbm(Math.cos(a)*2.2+5,Math.sin(a)*2.2+5,3)-.5)*2),m=1-sm(r,edge-.3,edge),cl=fbm(u*5+3,v*5+7,4),cl2=fbm(u*11+9,v*11+2,3),fine=fbm(u*46,v*46,2);
  let I=m*(.16+.5*sm(cl,.38,.72)*(.35+.65*sm(r,.25,.85))+.42*sm(r,.5,.92)*sm(cl2,.35,.7));I+=m*(fine>.7?(fine-.7)*2.2:0)*(.4+.6*cl);I=clamp(I,0,1);ramp(I,[[0,20,50,120],[.4,50,110,210],[.75,140,195,255],[1,235,248,255]],o);o[3]=clamp(I*1.15,0,1)});
// 얼어붙은 바닥(쓰지 않음): 금을 선으로 긋는 게 아니라, 땅이 얼음판 조각들로 갈라지고 조각 사이 틈에서 푸른 빛이 새어 나옴(지면 균열과 같은 판 계산을 얼음 빛깔로)
function icePlates(o,R){if(!o.pg)o.pg=platesGeo({x:o.x,y:o.y,r:R,seed:o.seed,t:o.t});return o.pg}
function iceSlabs(c,o,pg,vis,fade,t){for(const cl of pg.cells){const v=vis(cl)*clamp((1.16-cl.far)/.3,0,1);if(v<=0)continue;cellPath(c,o,cl,.93,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle=rgba(mix('#07162e','#143a72',cl.tone),.5*v*fade);c.fill();c.globalCompositeOperation='lighter';const sh=Math.sin(t*1.8+cl.tone*40);if(sh>.7){c.fillStyle=rgba('#5fa8ff',(sh-.7)*.45*v*fade);c.fill()}c.lineJoin='round';c.strokeStyle=rgba('#3f9ae0',.24*v*fade);c.lineWidth=4.5;c.stroke();c.strokeStyle=rgba('#d6f0ff',.75*v*fade);c.lineWidth=.9;c.stroke()}}
function rimeEdge(c,o,R,g,fade){if(!o.rime){const rand=srand(o.seed+11);o.rime=[];for(let i=0;i<54;i++)o.rime.push([rand()*TAU,.9+rand()*.38,8+rand()*20,rand()])}for(const q of o.rime){if(q[1]>g*1.4)continue;glow(c,q[3]<.3?'#dff3ff':'#7fb4f0',o.x+Math.cos(q[0])*R*q[1],o.y+Math.sin(q[0])*R*q[1],q[2],(q[3]<.3?.22:.12)*fade)}}
// 얼음 창: 위아래가 뾰족한 길쭉한 수정(아래쪽 짧은 날, 위쪽 긴 자루). 뒤로 빛의 꼬리가 길게 남음
function spear(c,x,y,len,w,lean,al,idx=0){if(al<=.02)return;c.save();c.translate(x,y);c.rotate(lean);c.globalCompositeOperation='lighter';
  {const tg=c.createLinearGradient(0,-len*3,0,-len*.9);tg.addColorStop(0,rgba(FROST,0));tg.addColorStop(1,rgba('#bfe0ff',.22*al));c.strokeStyle=tg;c.lineWidth=w*.9;c.lineCap='butt';c.beginPath();c.moveTo(0,-len*3);c.lineTo(0,-len*.9);c.stroke()}c.globalAlpha=1;c.lineCap='round';const g=c.createLinearGradient(0,-len*3.2,0,-len*1.05);g.addColorStop(0,rgba('#ffffff',0));g.addColorStop(1,rgba('#ffffff',.65*al));c.strokeStyle=g;c.lineWidth=1.1;c.beginPath();for(const dx of[-.34,.05,.36]){c.moveTo(w*dx,-len*(3.1-1.2*Math.abs(dx)));c.lineTo(w*dx,-len*1.05)}c.stroke();
  glow(c,FROST,0,-len*.55,len*.6,.22*al);c.restore();drawPic(c,pic('ice_spear'),x,y,len*.56,.5,.965,al,1,1,lean,.1);glow(c,'#ffffff',x,y,w*.4,.7*al)}
function chip(c,x,y,s,rot,al){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1;c.fillStyle=rgba('#9fd0ff',.35*al);c.beginPath();c.moveTo(0,-s);c.lineTo(s*.45,0);c.lineTo(0,s);c.lineTo(-s*.45,0);c.closePath();c.fill();c.strokeStyle=rgba('#ffffff',.9*al);c.lineWidth=.8;c.stroke();c.restore()}
function lightCol(c,x,y0,y1,w,al,col=FROST){if(al<=.02)return;const g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,rgba(col,0));g.addColorStop(.5,rgba('#dff3ff',.34*al));g.addColorStop(1,rgba(col,0));c.globalAlpha=1;c.fillStyle=g;c.fillRect(x-w,y0,w*2,y1-y0)}
// 빙창 낙하(빙결 파동 갈래 0): 얼음 창이 적들 위로 차례로 내리꽂힘. 발밑의 서리 별빛(예고) → 빛기둥을 타고 창이 내리꽂힘(쌓기) → 섬광과 함께 얼음 무더기가 솟고 서리 고리가 퍼짐(절정) → 얼음이 깨지며 빛가루(여운). 마지막 한 발은 크게
const LNT=.3,LNF=.19; // 창이 맺혀 떠 있는 시간(LNF)과 꽂히는 순간(LNT)
function iceCrack(x,y,a,L,rand){const pts=[[x,y]],n=3+(rand()*2|0);for(let i=0;i<n;i++){a+=(rand()-.5)*.9;const l=L/n*(.7+rand()*.6);x+=Math.cos(a)*l;y+=Math.sin(a)*l;pts.push([x,y])}return pts}
// 얼음 창이 쏟아지는 자리: 바닥의 세 겹 고리와 네 방향 마름모(바닥 층), 창이 꽂힌 둘레부터 얼음판이 갈라져 드러남. 위로는 찬바람 고리와 떠다니는 얼음 조각
R0.lancefield=(c,o,q,age)=>{const r=o.r,k=clamp(age/.25,0,1),fade=1-easeIn(clamp((q-.8)/.2,0,1));soft(c,'#051628',o.x,o.y,r*1.2,.5*k*fade);c.globalCompositeOperation='lighter';img(c,sFrost(),o.x,o.y,r*1.3*(.5+.5*ease(k)),.5*k*fade,o.seed%6);
  c.lineCap='round';for(const[rr,lw,al]of[[.9,1.2,.9],[.95,.7,.55],[.84,.7,.45]]){c.beginPath();c.arc(o.x,o.y,r*rr,o.seed%6,o.seed%6+TAU*k);c.globalAlpha=1;c.strokeStyle=rgba('#3f9ae0',.2*al*fade);c.lineWidth=lw*4;c.stroke();c.strokeStyle=rgba('#e6f6ff',al*fade);c.lineWidth=lw;c.stroke()}
  for(let i=0;i<4;i++){const a=o.seed%6+i*TAU/4,kk=clamp(k*1.6-i*.2,0,1),x=o.x+Math.cos(a)*r*.9,y=o.y+Math.sin(a)*r*.9;star4(c,x,y,r*.16*kk,.9*kk*fade,a+Math.PI/2);chip(c,x,y,r*.045*kk,a+Math.PI/2,kk*fade)}};
R.lancefield=(c,o,q,age)=>{const r=o.r,fade=1-easeIn(clamp((q-.8)/.2,0,1)),k=clamp(age/.3,0,1);c.globalCompositeOperation='lighter';
  if(!o.bits){const rand=srand(o.seed+2);o.bits=[];for(let i=0;i<N(o,[12,14,18,22]);i++){const a=rand()*TAU,d=.2+rand()*1.05;o.bits.push({x:Math.cos(a)*d,y:Math.sin(a)*d-rand()*.5,s:3+rand()*4.5,ph:rand()*TAU,sp:.5+rand(),fl:rand()<.4})}}
  c.lineCap='butt';for(let i=0;i<2;i++){const th=o.seed%5+age*(i?-1.6:2.1),up=170+i*26,R=r*(.86-i*.12),n=18,len=2.6;c.save();c.translate(o.x,o.y-up);c.scale(1,.3);for(let j=0;j<n;j++){const u0=j/n,w=Math.sin(Math.PI*u0),aa=th-len*u0,ab=th-len*(j+1.15)/n;c.beginPath();c.moveTo(Math.cos(aa)*R,Math.sin(aa)*R);c.lineTo(Math.cos(ab)*R,Math.sin(ab)*R);c.strokeStyle=rgba('#5f80f0',.26*w*k*fade);c.lineWidth=3+20*w;c.stroke();c.strokeStyle=rgba('#dff3ff',.6*w*w*k*fade);c.lineWidth=.8+1.8*w;c.stroke()}c.restore()}
  for(const b of o.bits){const tw=.5+.5*Math.sin(age*3*b.sp+b.ph),x=o.x+b.x*r,y=o.y+b.y*r-age*10;if(b.fl)flake6(c,x,y,b.s,.8*tw*k*fade,age*b.sp+b.ph);else{chip(c,x,y,b.s,age*b.sp*1.5+b.ph,(.4+.6*tw)*k*fade);glow(c,'#bfe0ff',x,y,b.s*1.8,.3*tw*k*fade)}}};
R0.lance=(c,o,q,age)=>{const r=o.r*(o.big?1.5:1);if(age<LNT){const k=age/LNT;soft(c,'#000000',o.x,o.y,r*(1-.45*k),.2+.35*k);c.globalCompositeOperation='lighter';glow(c,FROST,o.x,o.y,r*.7,.4*k);star4(c,o.x,o.y,r*.6*(1.5-.5*k),.9*k,Math.PI/4);return}
  const t=age-LNT,fade=1-easeIn(t/(o.dur-LNT));c.globalCompositeOperation='lighter';img(c,sFrost(),o.x,o.y,r*2.1*(.5+.5*ease(clamp(t/.15,0,1))),.7*fade,o.seed%6);glow(c,'#3f8fe0',o.x,o.y,r*1.9,.2*fade);if(t<.2)glow(c,'#dff3ff',o.x,o.y,r*1.2,.5*(1-t/.2))};
R.lance=(c,o,q,age)=>{const B=o.big?1.35:(.8+.35*((o.seed%7)/6)),r=o.r*B,K=N(o,[.9,1,1.12,1.25])*B;c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';
  if(!o.top){o.hgt=N(o,[150,160,170,185])*(o.big?1.15:1);o.lean=clamp((o.x-(o.cx??o.x))/420,-.3,.3)+rnd(-.05,.05)}
  const SL=124*K,SW=30*K,bury=SL*.3,sx=Math.sin(o.lean),cy=Math.cos(o.lean);
  if(age<LNT){
    if(age<LNF){// ① 맺힘: 허공에서 찬 기운이 모여 창이 자라남. 다 자라면 살짝 뒤로 당겨짐
      const k=age/LNF,gk=growK(k*1.15),back=10*K*ease(clamp((k-.6)/.4,0,1)),d=o.hgt+back,x=o.x+sx*d,y=o.y-cy*d;
      glow(c,FROST,x,y-SL*.5,SL*.9*gk,.4);spear(c,x,y,SL*gk,SW*(.6+.4*gk),o.lean,Math.min(1,k*3),o.seed%6);star4(c,x,y-SL*.42*gk,SW*1.3*(1-k)+3,1-k*.5,k*2);
      c.globalCompositeOperation='lighter';c.strokeStyle=rgba('#bfe4ff',.12+.2*k);c.lineWidth=1;c.setLineDash([3,6]);c.beginPath();c.moveTo(x,y);c.lineTo(o.x,o.y);c.stroke();c.setLineDash([]);
      for(let i=0;i<2;i++)if(Math.random()<.8){const a=rnd(0,TAU),dd=rnd(26,60)*K;part({kind:'mote',x:x+Math.cos(a)*dd,y:y-SL*.4+Math.sin(a)*dd,vx:-Math.cos(a)*dd*5,vy:-Math.sin(a)*dd*5,life:.18,color:'#dff6ff',size:1.1,drag:.5})}return}
    // ② 내리꽂힘: 한순간에 가속. 창이 길게 늘어나고 뒤로 빛줄이 찢어짐
    const k=(age-LNF)/(LNT-LNF),e=k*k*k,d=(o.hgt+10*K)*(1-e)-bury*e,x=o.x+sx*d,y=o.y-cy*d,st=1+.45*Math.sin(Math.PI*k);
    c.save();c.beginPath();c.rect(o.x-300,o.y-700,600,700);c.clip();for(let g=2;g>=1;g--)spear(c,x+sx*g*22*k,y-cy*g*22*k,SL*st,SW*.8,o.lean,.25/g,o.seed%6);spear(c,x,y,SL*st,SW*(1-.18*Math.sin(Math.PI*k)),o.lean,1,o.seed%6);c.restore();c.globalCompositeOperation='lighter';
    c.strokeStyle=rgba('#ffffff',.8*k);c.lineWidth=1.2;c.beginPath();for(const dx of[-1,-.4,.5,1]){const lx=x+dx*SW*.9,l0=SL*(1.1+.8*Math.abs(dx)),l1=l0+90*k;c.moveTo(lx+sx*l0,y-cy*l0);c.lineTo(lx+sx*l1,y-cy*l1)}c.stroke();return}
  const t=age-LNT;
  if(!o.pop){o.pop=true;const rand=srand(o.seed);o.cg=clusterGeo(rand,o.big?11:8,true);o.sg=[clusterGeo(rand,5),clusterGeo(rand,5)];o.sx=[-(.8+rand()*.4),.8+rand()*.4];o.ry=[];const nr=o.big?12:8;for(let i=0;i<nr;i++)o.ry.push({a:i/nr*TAU+(rand()-.5)*.5,l:.6+rand()*.6});
    shake=Math.max(shake,o.big?N(o,[8,9,11,13]):3.6);hitStopFx(o.big?N(o,[30,38,46,56]):0);hitMarks(o.x,o.y,r,o.color,4);
    for(let i=0;i<(o.big?18:10);i++){const a=-Math.PI/2+(Math.random()-.5)*2.8,v=rnd(140,380)*B;part({kind:'spark',x:o.x+rnd(-5,5),y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.42),color:'#dff3ff',size:1.4,drag:2.2})}
    for(let i=0;i<(o.big?10:6);i++){const a=i/(o.big?10:6)*TAU+rnd(-.3,.3);part({kind:'blob',x:o.x+Math.cos(a)*8,y:o.y+Math.sin(a)*5,vx:Math.cos(a)*rnd(70,150)*B,vy:Math.sin(a)*rnd(40,80)*B-8,life:rnd(.3,.5),color:FROST,size:7,grow:24*K})}
    for(let i=0;i<(o.big?8:4);i++){const a=rnd(0,TAU),v=rnd(80,220);part({kind:'ishard',x:o.x,y:o.y-4,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:rnd(.3,.5),size:rnd(2,3.6)*B,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}}
  const hold=o.big?1.05:.34,dn=1-easeIn(clamp((t-hold)/.14,0,1));
  // ③ 박힘: 창이 땅에 박힌 채 부르르 떨다 멎음
  if(dn>0){const q2=.16*Math.sin(t*70)*Math.exp(-t*13),ln=o.lean+q2;c.save();c.beginPath();c.rect(o.x-300,o.y-700,600,700);c.clip();spear(c,o.x-Math.sin(ln)*(-bury),o.y+Math.cos(ln)*bury,SL*(1+.12*Math.exp(-t*20)),SW,ln,dn*Math.max(.0,1-clamp((t-.05)/.5,0,1)*.25),o.seed%6);c.restore();c.globalCompositeOperation='lighter'}
  // 꽂히는 순간의 섬광과 땅을 타고 번지는 충격
  if(t<.14){const lin=1-t/.14,e=ease(t/.14);glow(c,'#ffffff',o.x,o.y,(26+30*e)*K,lin*.95);glow(c,FROST,o.x,o.y,80*K,lin*.5);c.globalAlpha=1;c.strokeStyle=rgba('#f2fdff',lin*.9);c.lineWidth=1.1;c.beginPath();for(const y2 of o.ry){const a0=r*(.35+.8*e*y2.l),a1=r*(.55+1.7*e*y2.l);c.moveTo(o.x+Math.cos(y2.a)*a0,o.y+Math.sin(y2.a)*a0*.8);c.lineTo(o.x+Math.cos(y2.a)*a1,o.y+Math.sin(y2.a)*a1*.8)}c.stroke()}
  // ④ 박힌 창 둘레로 얼음이 하나씩 돋아남
  if(dn>0){const tg=t-.03;if(tg>0){if(o.big){o.sg[0].flip=-1;o.sg[1].flip=1;for(let i=0;i<2;i++)cluster(c,o.x+o.sx[i]*r*1.05,o.y+6,r*(.75+.2*i),o.sg[i],1,dn*.9,age+i,{t:tg-.1,dur:.26,stag:.035});cluster(c,o.x,o.y+5,r*2,o.cg,1,dn,age,{t:tg,dur:.3,stag:.03})}
      else{if(!o.cg.spr){o.cg.spr=o.seed&1?'ice_cluster2':'ice_cluster3';o.cg.flip=o.seed&2?1:-1}cluster(c,o.x,o.y+4,r*.95,o.cg,1,dn,age,{t:tg,dur:.16,stag:.004})}}}
  // ⑤ 창째 깨져 흩어짐
  else if(!o.brk){o.brk=true;for(let i=0;i<(o.big?18:9);i++){const a=rnd(0,TAU),v=rnd(60,230);part({kind:'ishard',x:o.x+rnd(-r,r)*.6,y:o.y-rnd(4,r*1.6),vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.5),size:rnd(2,4.2)*B,drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}for(let i=0;i<(o.big?10:5);i++)part({kind:'mote',x:o.x+rnd(-r,r)*.8,y:o.y-rnd(0,r*1.6),vx:rnd(-12,12),vy:rnd(8,30),life:rnd(.5,.9),color:'#dff6ff',size:1.1,drag:.6})}
  c.globalCompositeOperation='lighter';
  {const tick=Math.floor(age/.05),nw=o.big?2:1;for(let w=0;w<nw;w++){const u=(t-.01-w*.1)/(o.big?.45:.3);if(u<=0||u>=1)continue;const e=1-Math.pow(1-u,2);iceRing(c,o,r*(.3+(o.big?1.3:.9)*e),(u<.1?u/.1:1)*Math.pow(1-u,1.3)*(w?.7:o.big?1:.7),o.seed+tick*31+w*777,K*.7)}}};
// 서릿발(빙결 파동 갈래 0): 얼음 가시가 땅을 가르며 한 줄로 달려 나감. 발밑에서 냉기가 터짐(예고) → 작은 가시부터 차례로 솟으며 앞으로 달려감, 갈수록 커짐(쌓기) → 맨 끝에서 가장 큰 얼음이 터져 솟음(절정) → 처음 솟은 것부터 차례로 깨져 나감(여운). 하나의 줄, 하나의 방향
function frostlineGeo(o){const rand=srand(o.seed),n=N(o,[7,8,9,10]),ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.2])*(o.main?1:.72);o.sp=[];for(let i=0;i<n;i++){const u=i/(n-1),d=o.len*(.12+.88*u),j=(rand()-.5)*14*(1-u);o.sp.push({x:o.x+ca*d-sa*j,y:o.y+sa*d+ca*j,H:(24+50*Math.pow(u,1.25))*K*(i===n-1?1.45:1),t0:.05+u*.34,out:.66+i*.045,spr:i===n-1?'ice_cluster':(rand()<.7?'ice_spikes':'ice_cluster'),flip:rand()<.5?-1:1,lean:ca*.34+(rand()-.5)*.2,last:i===n-1,i})}o.ord=[...o.sp].sort((a,b)=>a.y-b.y)}
R0.frostline=(c,o,q,age)=>{if(!o.sp)frostlineGeo(o);const fade=1-easeIn(clamp((q-.75)/.25,0,1));for(const sK of o.sp){const k=clamp((age-sK.t0)/.12,0,1);if(k<=0)continue;c.globalCompositeOperation='source-over';soft(c,'#051628',sK.x,sK.y,sK.H*1.3,.45*k*fade);c.globalCompositeOperation='lighter';img(c,sFrost(),sK.x,sK.y,sK.H*1.25*(.6+.4*k),.75*k*fade,sK.i);if(k<1)glow(c,'#dff3ff',sK.x,sK.y,sK.H*1.1,.6*(1-k))}};
R.frostline=(c,o,q,age)=>{if(!o.sp)frostlineGeo(o);c.globalCompositeOperation='lighter';c.lineCap='round';const ca=Math.cos(o.ang),sa=Math.sin(o.ang);
  if(age<.12){const k=age/.12;glow(c,'#ffffff',o.x+ca*14,o.y+sa*14,16+24*k,(1-k)*.9);star4(c,o.x+ca*14,o.y+sa*14,22*(1-k)+6,1-k,o.ang)}
  // 달려 나가는 냉기의 앞머리
  {const u=clamp((age-.05)/.34,0,1);if(u>0&&u<1){const d=o.len*(.12+.88*u),x=o.x+ca*d,y=o.y+sa*d;glow(c,'#ffffff',x,y,18,.9);glow(c,FROST,x,y,44,.5);for(let i=0;i<2;i++){const a=o.ang+rnd(-.5,.5),v=rnd(160,340);part({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.15,.3),color:'#dff3ff',size:1.3,drag:2.5})}}}
  for(const sK of o.ord){const tt=age-sK.t0;if(tt<=0)continue;
    if(!sK.pop){sK.pop=true;if(sK.last){shake=Math.max(shake,N(o,[6,7,9,11])*(o.main?1:.5));if(o.main)hitStopFx(N(o,[24,32,40,50]));for(let i=0;i<16;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=rnd(140,380);part({kind:'spark',x:sK.x+rnd(-6,6),y:sK.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:'#dff3ff',size:1.5,drag:2.2})}for(let i=0;i<7;i++){const a=i/7*TAU;part({kind:'blob',x:sK.x+Math.cos(a)*8,y:sK.y+Math.sin(a)*5,vx:Math.cos(a)*rnd(60,130),vy:Math.sin(a)*rnd(30,70)-8,life:rnd(.35,.55),color:FROST,size:8,grow:26})}}
      else{shake=Math.max(shake,1.3);for(let i=0;i<4;i++){const a=o.ang+rnd(-1.1,1.1),v=rnd(90,230);part({kind:'spark',x:sK.x,y:sK.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50,life:rnd(.18,.34),color:'#dff3ff',size:1.3,drag:2.4})}}}
    const outT=age-sK.out-(sK.last?.25:0);
    if(outT>0){if(!sK.brk){sK.brk=true;const nb=sK.last?12:4;for(let i=0;i<nb;i++){const a=rnd(0,TAU),v=rnd(60,210);part({kind:'ishard',x:sK.x+rnd(-.3,.3)*sK.H,y:sK.y-rnd(.1,1)*sK.H,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.5),size:rnd(2,4.4)*(sK.last?1.3:1),drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}for(let i=0;i<2;i++)part({kind:'mote',x:sK.x+rnd(-10,10),y:sK.y-rnd(0,sK.H),vx:rnd(-12,12),vy:rnd(8,30),life:rnd(.5,.9),color:'#dff6ff',size:1.1,drag:.6})}if(outT>.1)continue}
    const up=tt<.1?easeOutBack(tt/.1):1,al=outT>0?1-outT/.1:1,spk=sK.spr==='ice_spikes',W=sK.H*(spk?1.2:1.5);
    c.globalCompositeOperation='lighter';glow(c,FROST,sK.x,sK.y-sK.H*.3,sK.H*1.05,.4*al);glow(c,'#ffffff',sK.x,sK.y,sK.H*.4,(.5+.5*clamp(1-tt/.15,0,1))*al);
    drawPic(c,pic(sK.spr),sK.x,sK.y+sK.H*.06,W,.5,spk?.97:.9,al,sK.flip*(.7+.3*up),up,sK.lean,.3+.5*clamp(1-tt/.18,0,1));
    if(sK.last&&tt<.16){const k=tt/.16;glow(c,'#ffffff',sK.x,sK.y,sK.H*(.8+.8*k),(1-k)*.9);glow(c,FROST,sK.x,sK.y,sK.H*2.2,(1-k)*.5)}}};
// 한파 방출(빙결 파동 갈래 2): 앞으로 냉기를 길게 내뿜어 닿는 적을 서서히 얼림. 숨을 들이켬(예고) → 희고 푸른 냉기가 부채꼴로 쏟아져 나가며 얼음 알갱이가 섞여 날림(쌓기) → 냉기 속의 적에게 서리가 끼다가 꽁꽁 얼어붙음(절정) → 냉기가 끊기고 바닥에 서리가 남음(여운)
const ICEP=['#ffffff','#f0fbff','#d6f1ff','#b4e2ff','#8fcdff','#6fb4f5','#5a98e0'];
R0.frostbreath=(c,o,q,age)=>{const k=clamp(age/.4,0,1),fade=1-easeIn(clamp((q-.7)/.3,0,1));if(!o.gp){const rand=srand(o.seed);o.gp=[];for(let i=0;i<9;i++){const a=o.ang+(rand()-.5)*o.arc*.8,d=o.r*(.2+.8*Math.sqrt((i+.5)/9));o.gp.push([Math.cos(a)*d,Math.sin(a)*d,o.r*(.2+.16*rand()),d/o.r,i])}o.ox=p.x;o.oy=p.y}
  for(const g of o.gp){const kk=clamp((age-g[3]*.3)/.3,0,1);if(kk<=0)continue;c.globalCompositeOperation='source-over';soft(c,'#051628',o.ox+g[0],o.oy+g[1],g[2]*1.3,.35*kk*fade);c.globalCompositeOperation='lighter';img(c,sFrost(),o.ox+g[0],o.oy+g[1],g[2]*1.5,.32*kk*fade,g[4])}};
R.frostbreath=(c,o,q,age)=>{c.globalCompositeOperation='lighter';const t=SK.clock,T=clamp((o.t||1)-1,0,2),R1=o.r,st=clamp((age-.1)/.18,0,1),cut0=clamp(1-(o.dur-.1-age)/.16,0,1),ca=Math.cos(o.ang),sa=Math.sin(o.ang),x=p.x,y=p.y,dt=Math.min(.05,t-(o.lt||t));o.lt=t;
  if(age<.14){const k=age/.14;for(let i=0;i<2;i++){const a=o.ang+rnd(-1,1),d=rnd(30,70);part({kind:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#dff6ff',size:1.2,drag:.5})}glow(c,'#e9fbff',x+ca*10,y+sa*10,22-10*k,.3+.6*k);return}
  c.save();c.translate(x,y);c.rotate(o.ang);
  puffs(c,t,R1,o.arc*.95,{n:[30,34,38][T],sp:2.2,pal:ICEP,d0:.04,s0:20,s1:[70,76,84][T],al:.6,cut0,cut1:st});
  puffs(c,t+3,R1*.9,o.arc*.5,{n:[20,22,26][T],sp:3.2,pal:ICEP.slice(0,5),d0:.03,s0:14,s1:44,al:.7,cut0,cut1:st});
  puffs(c,t+7,R1*.6,o.arc*.2,{n:12,sp:4,pal:['#ffffff','#ffffff','#eafcff','#cfeeff'],d0:.02,s0:8,s1:20,al:.5,cut0,cut1:st});
  // 바람결: 냉기가 뿜어져 나가는 방향으로 빠르게 스치는 가는 흰 줄
  c.lineCap='round';c.lineWidth=1.1;for(let i=0;i<[14,16,20][T];i++){const u=t*3.4*(.8+.4*hsh(i,15))+hsh(i,19)*5,ci=Math.floor(u),ph=u-ci;if(ph<cut0||ph>st)continue;const a=(hsh(i,ci+3)-.5)*o.arc*.85,d0=R1*(.05+.9*ph),d1=d0+R1*(.1+.1*hsh(ci,i));c.strokeStyle=rgba('#ffffff',Math.sin(Math.PI*ph)*.55);c.beginPath();c.moveTo(Math.cos(a)*d0,Math.sin(a)*d0);c.lineTo(Math.cos(a)*d1,Math.sin(a)*d1);c.stroke()}
  // 냉기에 섞여 날아가는 얼음 알갱이
  for(let i=0;i<[12,14,18][T];i++){const u=t*2.6*(.8+.4*hsh(i,5))+hsh(i,9)*5,ci=Math.floor(u),ph=u-ci;if(ph<cut0||ph>st)continue;const a=(hsh(i,ci)-.5)*o.arc*.9,d=R1*(.06+.95*ph);star4(c,Math.cos(a)*d,Math.sin(a)*d,(3+5*hsh(ci,i))*(1-ph*.4),Math.sin(Math.PI*ph)*.95,t*6+i)}
  c.restore();c.globalCompositeOperation='lighter';glow(c,'#ffffff',x+ca*10,y+sa*10,[14,16,19][T],.85*(1-cut0));glow(c,FROST,x+ca*R1*.35,y+sa*R1*.35,R1*.5*st,.16*(1-cut0));
  if(!o.ex)o.ex=new Map();
  for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy),da=Math.atan2(dy,dx)-o.ang,er=e.r||10,inz=cut0<1&&d<R1*st+er&&Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))<o.arc/2;let ex=o.ex.get(e)||0;if(inz){ex=Math.min(1,ex+dt/.5);o.ex.set(e,ex)}if(ex<=0)continue;
    const fz=ex>=1,al=1-easeIn(clamp((q-.85)/.15,0,1)),gk=growK(ex);glow(c,FROST,e.x,e.y,er*2.3,.45*ex*al);glow(c,'#ffffff',e.x,e.y,er*1.2,.3*ex*al);for(let i=0;i<3;i++){const u=i-1;gem(c,e.x+u*er*.75,e.y+er*.85,(er*1.7+10)*(u?.7:1)*gk,er*.8,u*.6,al*.95,(e.x|0)+i)}c.globalCompositeOperation='lighter';
    if(fz&&!e._fzfx){e._fzfx=o.seed;star4(c,e.x,e.y-er,14,1);sparks(e.x,e.y,'#e9fbff',4,170,{life:.45,size:1.2});shake=Math.max(shake,1.5)}
    if(inz&&Math.random()<.15)part({kind:'mote',x:e.x+rnd(-er,er),y:e.y+rnd(-er,er),vx:ca*40,vy:sa*40-10,life:.4,color:'#ffffff',size:1.1,drag:1})}
  if(q>.96&&!o.done){o.done=true;for(const [e] of o.ex){e._fzfx=0}}};
// 블리자드(서리 확산): 한자리에 눈보라가 몰아침. 바닥은 서리가 끼고(바닥 층), 그 위로 눈발이 한 방향으로 휘몰아침
R0.blizzard=(c,o,q)=>{const f=q<.12?q/.12:q>.82?1-(q-.82)/.18:1;soft(c,'#0c2a44',o.x,o.y,o.r*1.05,.4*f);c.globalCompositeOperation='lighter';img(c,sRime(),o.x,o.y,o.r*(1.0+.06*Math.sin(q*30)),.55*f,o.seed%6)};
R.blizzard=(c,o,q,age)=>{if(SK.pass==='g')return;c.globalCompositeOperation='lighter';const r=o.r,f=q<.12?q/.12:q>.82?1-(q-.82)/.18:1;
  if(!o.w)o.w=rnd(0,TAU);const wa=o.w+Math.sin(age*1.3)*.5,wx=Math.cos(wa),wy=Math.sin(wa),rate=N(o,[2,3,4,5]);
  for(let i=0;i<rate;i++)if(Math.random()<f){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random()),sp=rnd(260,420),ta=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d-wx*30,y:o.y+Math.sin(a)*d-wy*30,vx:wx*sp+Math.cos(ta)*90,vy:wy*sp+Math.sin(ta)*90,life:rnd(.18,.32),color:Math.random()<.5?'#ffffff':'#bfe9ff',size:rnd(1,1.8),drag:.5})}
  if(Math.random()<.35*f){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random())*.9;part({kind:'mist',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:wx*70,vy:wy*70,life:rnd(.5,.8),color:'#cfefff',size:r*.12,grow:r*.3,drag:1})}
  glow(c,'#8fdcff',o.x,o.y,r*1.05,.1*f*(.8+.2*Math.sin(age*9)))};
// 크라이오(극저온 제어): 발밑에 얼음 결계를 펼침. 가운데 별빛과 작은 고리(예고) → 금이 사방으로 뻗고 바닥이 얼어붙으며 바깥 고리가 그려짐(쌓기, 첫 물결) → 고리를 따라 얼음 가시가 왕관처럼 솟고 빛기둥이 오르며 찬바람이 휘돎(절정) → 금을 타고 빛이 한 번 더 흐름(두 번째 물결) → 가시가 깨지고 눈이 흩날림(여운). 고리, 금, 문양은 바닥 층
function domainGeo(o){const rand=srand(o.seed),G={rot:rand()*TAU,cr:[],sp:[],bm:[],fl:[],du:[],rb:[]},nc=N(o,[10,11,13,15]);
  for(let i=0;i<nc;i++){const a=G.rot+i/nc*TAU+(rand()-.5)*.3,pts=[[Math.cos(a)*.3,Math.sin(a)*.3,.3]];let x=pts[0][0],y=pts[0][1],aa=a;for(let k=0;k<5;k++){aa=a+(rand()-.5)*.7;const l=.145*(.8+rand()*.4);x+=Math.cos(aa)*l;y+=Math.sin(aa)*l;pts.push([x,y,Math.hypot(x,y)]);if(k&&rand()<.4){const fa=aa+(rand()<.5?1:-1)*(.5+rand()*.5),fl=.1+rand()*.12;G.cr.push([[x,y,Math.hypot(x,y)],[x+Math.cos(fa)*fl,y+Math.sin(fa)*fl,Math.hypot(x,y)+fl]])}}G.cr.push(pts)}
  const ns=N(o,[7,8,10,12]);for(let i=0;i<ns;i++){const a=G.rot+.2+i/ns*TAU+(rand()-.5)*.25,dl=rand()*.14,m=3+(rand()*2|0);for(let k=0;k<m;k++){const da=(k-(m-1)/2)*.11+(rand()-.5)*.04,d=.9+rand()*.1+(k===((m-1)/2|0)?.02:0);G.sp.push({a:a+da,d,h:(k===((m-1)/2|0)?52+rand()*26:24+rand()*24)*N(o,[.9,1,1.12,1.25]),rot:(rand()-.5)*.5+Math.cos(a+da)*.35,dl:dl+rand()*.05})}}
  G.sp.sort((p1,p2)=>Math.sin(p1.a)-Math.sin(p2.a));
  const nb=N(o,[8,10,12,16]);for(let i=0;i<nb;i++)G.bm.push({a:G.rot+i/nb*TAU+(rand()-.5)*.2,h:80+rand()*90,w:1+rand()*1.6,dl:rand()*.15});
  for(let i=0;i<N(o,[7,8,10,12]);i++){const a=rand()*TAU,d=.25+rand()*.95;G.fl.push({x:Math.cos(a)*d,y:Math.sin(a)*d-.25*rand(),s:3.5+rand()*4,ph:rand()*TAU,sp:.6+rand()})}
  for(let i=0;i<N(o,[30,36,46,58]);i++){const a=rand()*TAU,d=Math.sqrt(rand())*1.05;G.du.push({x:Math.cos(a)*d,y:Math.sin(a)*d,d,ph:rand()*TAU,s:1.4+rand()*2.2,sp:3+rand()*4})}
  for(let i=0;i<3;i++)G.rb.push({r0:.82+i*.16,a0:rand()*TAU,sp:(2.2+rand())*(i%2?-1:1),up:14+i*20,len:1.5+rand()*.6});return G}
function flake6(c,x,y,s,al,rot){c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1;c.strokeStyle=rgba('#eafcff',al);c.lineWidth=.8;c.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6,cx=Math.cos(a),sy=Math.sin(a);c.moveTo(0,0);c.lineTo(cx*s,sy*s);for(const sg of[-1,1]){const b=a+sg*TAU/6;c.moveTo(cx*s*.55,sy*s*.55);c.lineTo(cx*s*.55+Math.cos(b)*s*.3,sy*s*.55+Math.sin(b)*s*.3)}}c.stroke();c.restore()}
function ringSweep(c,x,y,R,rot,k,col,al,lw){if(k<=0||al<=.02)return;c.beginPath();c.arc(x,y,R,rot,rot+TAU*Math.min(1,k));c.globalAlpha=1;c.strokeStyle=rgba(col,al);c.lineWidth=lw;c.stroke()}
R0.cryo=(c,o,q,age)=>{if(!o.geo)o.geo=domainGeo(o);const r=o.r,g=Math.min(1,age/o.span),fade=1-easeIn(clamp((age-(o.dur-.5))/.5,0,1));soft(c,'#051628',o.x,o.y,r*g*1.25,.62*fade);c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=o.geo.rot+i*1.05;glow(c,'#2f7fd8',o.x+Math.cos(a)*r*.5*g,o.y+Math.sin(a)*r*.5*g,r*.6*g,.13*fade)}};
R.cryo=(c,o,q,age)=>{const r=o.r;if(!o.geo)o.geo=domainGeo(o);if(!o.geo.cl){const rand=srand(o.seed+3);for(const sK of o.geo.sp)sK.w=.22+rand()*.12;o.geo.cl=[];const ns=N(o,[6,7,8,9]);for(let i=0;i<ns;i++)o.geo.cl.push({a:o.geo.rot+.2+i/ns*TAU+(rand()-.5)*.25,d:.9+rand()*.08,H:(46+rand()*30)*N(o,[.9,1,1.12,1.25]),dl:i/ns*.55+rand()*.04,geo:clusterGeo(rand,7+(rand()*3|0),rand()<.4)});for(const cl of o.geo.cl){cl.geo.spr=['ice_cluster2','ice_cluster3','ice_cluster'][(rand()*3)|0];cl.geo.lean=Math.cos(cl.a)*.22;cl.geo.flip=rand()<.5?-1:1;cl.H*=.75+rand()*.7}o.geo.cl.sort((a,b)=>Math.sin(a.a)-Math.sin(b.a))}
  // 얼음이 생기기 전: 고리 둘레의 자리마다 찬 기운이 모여들고 씨앗이 반짝임(응결)
  if(SK.pass!=='g'&&age>o.span*.35&&age<o.span+.5)for(const cl of o.geo.cl){const x=o.x+Math.cos(cl.a)*r*cl.d,y=o.y+Math.sin(cl.a)*r*cl.d,pre=age-o.span-cl.dl;if(pre>0)continue;const kk=clamp(1+pre/.35,0,1);c.globalCompositeOperation='lighter';glow(c,FROST,x,y,(10+16*kk),.25+.4*kk);star4(c,x,y-2,(3+7*kk)*(.7+.3*Math.sin(age*30+cl.a*7)),.5+.5*kk,age*3);if(Math.random()<.35*kk){const a=rnd(0,TAU),dd=rnd(20,46);part({kind:'mote',x:x+Math.cos(a)*dd,y:y+Math.sin(a)*dd-6,vx:-Math.cos(a)*dd*4.5,vy:-Math.sin(a)*dd*4.5,life:.2,color:'#dff6ff',size:1.1,drag:.5})}}o.marks=o.marks||[];
  const G=o.geo,g=Math.min(1.06,age/o.span*1.06),fade=1-easeIn(clamp((age-(o.dur-.5))/.5,0,1)),g2=(age-o.gap)/o.span,tE=o.span,te=age-tE,tick=Math.floor(age/.06);
  if(SK.pass==='g'){c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';c.globalAlpha=1;
    // 서리 낀 바닥: 가운데부터 서리가 번져 나가고, 두 번째 물결 때 한 번 더 하얗게 빛남
    c.globalCompositeOperation='lighter';img(c,sFrost(),o.x,o.y,r*1.32*(.25+.75*ease(Math.min(1,g))),(.62+(g2>0&&g2<1.2?.3*Math.sin(Math.PI*g2/1.2):0))*fade,o.geo.rot);if(g<1)band(c,o.x,o.y,r*g,r*.22,'#bfe0ff',.22,0);
    rimeEdge(c,o,r,g,fade);c.lineCap='round';c.lineJoin='round';c.globalAlpha=1;
    // 가운데 문양 자리: 판 위에 어두운 바탕을 깔아 문양이 또렷하게
    c.globalCompositeOperation='source-over';soft(c,'#061630',o.x,o.y,r*.36,.75*fade*Math.min(1,age/.2));c.globalCompositeOperation='lighter';
    // 가운데 고리와 결정 문양
    const ki=age/.2;c.beginPath();c.arc(o.x,o.y,r*.27,G.rot,G.rot+TAU*Math.min(1,ki));line3(c,FROST,fade,.9);if(ki>.3){c.beginPath();c.arc(o.x,o.y,r*.32,G.rot+2,G.rot+2+TAU*Math.min(1,ki-.3));c.strokeStyle=rgba('#bfe9ff',.5*fade);c.lineWidth=.8;c.stroke()}
    const em=clamp((age-.08)/.2,0,1)*fade;if(em>0){c.save();c.translate(o.x,o.y);c.rotate(G.rot);const S=r*.2;c.beginPath();for(let k=0;k<6;k++){const a=k*TAU/6,cx=Math.cos(a),sy=Math.sin(a);c.moveTo(cx*S*.12,sy*S*.12);c.lineTo(cx*S*em,sy*S*em);if(em>.6)for(const sg of[-1,1]){const b=a+sg*TAU/6;for(const f of[.45,.72]){c.moveTo(cx*S*f,sy*S*f);c.lineTo(cx*S*f+Math.cos(b)*S*(.95-f)*.55,sy*S*f+Math.sin(b)*S*(.95-f)*.55)}}}line3(c,FROST,em,.8);c.restore();glow(c,'#bfe9ff',o.x,o.y,r*.3,.45*em*(.85+.15*Math.sin(age*8)))}
    // 바깥 고리: 두 겹의 빛 고리, 그 위를 달리는 빛, 네 방향 별빛
    const ko=(age-o.span*.8)/.22;if(ko>0){const R=r*.93;c.beginPath();c.arc(o.x,o.y,R,G.rot,G.rot+TAU*Math.min(1,ko));line3(c,'#3f9ae0',fade,1.15);c.beginPath();c.arc(o.x,o.y,r*1.0,G.rot,G.rot+TAU*Math.min(1,Math.max(0,ko-.15)));c.strokeStyle=rgba('#bfe9ff',.55*fade);c.lineWidth=.8;c.stroke();
      if(ko>=1){for(let k=0;k<3;k++){const a=G.rot+age*(2.2+k*.5)*(k%2?-1:1)+k*2.1;c.beginPath();c.arc(o.x,o.y,R,a,a+.45);c.strokeStyle=rgba('#ffffff',.95*fade);c.lineWidth=2.6;c.stroke();glow(c,'#ffffff',o.x+Math.cos(a+(k%2?0:.45))*R,o.y+Math.sin(a+(k%2?0:.45))*R,9,.9*fade)}
        for(let i=0;i<12;i++){const a=G.rot+i/12*TAU;glow(c,FROST,o.x+Math.cos(a)*R,o.y+Math.sin(a)*R,r*.12,.22*fade*(.6+.4*Math.sin(age*6+i*1.7)))}}
      for(let i=0;i<4;i++){const a=G.rot+i*TAU/4,kk=clamp(ko-i*.22,0,1);star4(c,o.x+Math.cos(a)*R,o.y+Math.sin(a)*R,r*.2*kk*(.9+.1*Math.sin(age*10+i)),.95*kk*fade,a+Math.PI/2)}}
    // 서리 고리의 물결: 가시가 솟는 순간과 두 번째 물결
    for(const[t0,sd]of[[tE,1],[o.gap+.05,2]]){const u=(age-t0)/.5;if(u<=0||u>=1)continue;const e=1-Math.pow(1-u,2);iceRing(c,o,r*(.25+.72*e),(u<.1?u/.1:1)*Math.pow(1-u,1.2)*.8,o.seed+tick*31+sd*777,1)}
    return}
  c.globalCompositeOperation='lighter';c.lineCap='round';
  if(age<.22){const k=age/.22;star4(c,o.x,o.y-4,r*.4*Math.sin(Math.PI*Math.pow(k,.6)),1-k*.5);glow(c,'#e9fbff',o.x,o.y,r*.34,(1-k)*.6)}
  if(te>0){const endK=1-easeIn(clamp((age-(o.dur-.6))/.3,0,1));
    if(!o.erupt){o.erupt=true;shake=Math.max(shake,N(o,[5,6,8,10]));hitStopFx(N(o,[0,18,26,34]));for(let i=0;i<10;i++){const a=i/10*TAU;part({kind:'blob',x:o.x+Math.cos(a)*r*.88,y:o.y+Math.sin(a)*r*.88,vx:Math.cos(a)*50,vy:Math.sin(a)*50-14,life:rnd(.4,.7),color:FROST,size:8,grow:r*.2})}
      for(const cl of G.cl)for(let i=0;i<3;i++){const a=-Math.PI/2+(Math.random()-.5)*2,v=rnd(100,280);part({kind:'spark',x:o.x+Math.cos(cl.a)*r*cl.d,y:o.y+Math.sin(cl.a)*r*cl.d,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.4),color:'#dff3ff',size:1.3,drag:2.2})}}
    if(te<.18){const k=1-te/.18;glow(c,'#ffffff',o.x,o.y,r*1.3,k*.5);glow(c,FROST,o.x,o.y,r*1.7,k*.35)}
    // 빛기둥: 고리에서 오르는 기둥들과 가운데 높은 한 줄기
    for(const b of G.bm){const k=clamp((te-b.dl)/.14,0,1);if(k<=0)continue;const x=o.x+Math.cos(b.a)*r*.93,y=o.y+Math.sin(b.a)*r*.93,h=b.h*1.5*ease(k),al=endK*(.55+.45*Math.sin(age*11+b.a*5))*.75;for(let sg=0;sg<5;sg++)lightCol(c,x,y-h*(sg+1)/5,y-h*sg/5,5+b.w*4,al*(1-sg/5)*1.2);const gr=c.createLinearGradient(0,y,0,y-h);gr.addColorStop(0,rgba('#ffffff',.8*al));gr.addColorStop(1,rgba(FROST,0));c.globalAlpha=1;c.strokeStyle=gr;c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke()}
    {const k=clamp(te/.2,0,1),h=r*1.5*ease(k),al=endK*(.8+.2*Math.sin(age*13));lightCol(c,o.x,o.y-h,o.y-10,16,al*.7);c.beginPath();c.moveTo(o.x,o.y-14);c.lineTo(o.x,o.y-h);line3(c,FROST,al*.8,.7);star4(c,o.x,o.y-h,r*.2*k,al);c.save();c.translate(o.x,o.y-h*.86);c.scale(1,.3);c.beginPath();c.arc(0,0,r*.26*k,0,TAU);line3(c,FROST,al*.7,.6);c.restore()}
    // 왕관처럼 솟는 얼음 무더기
    for(const cl of G.cl){const tg=te-cl.dl;if(tg<=0)continue;const x=o.x+Math.cos(cl.a)*r*cl.d,y=o.y+Math.sin(cl.a)*r*cl.d;cluster(c,x,y,cl.H*1.15,cl.geo,1,clamp((o.dur-.75+cl.dl*.5-age)/.14,0,1),age,{t:tg,dur:.7,stag:.07});if(!cl.out&&age>o.dur-.75+cl.dl*.5){cl.out=true;for(let i=0;i<5;i++){const a=rnd(0,TAU),v=rnd(50,170);part({kind:'ishard',x:x+rnd(-12,12),y:y-rnd(6,cl.H),vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.3,.55),size:rnd(2,4.4),drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}sparks(x,y-cl.H*.4,'#e9fbff',2,140,{life:.4,size:1.1})}if(!cl.fx){cl.fx=true;part({kind:'blob',x,y,vx:Math.cos(cl.a)*30,vy:Math.sin(cl.a)*30-10,life:.5,color:FROST,size:7,grow:22});sparks(x,y,'#e9fbff',2,120,{life:.4,size:1.1})}}
    c.globalCompositeOperation='lighter';
    if(endK<.5&&!o.crumble){o.crumble=true;for(const cl of G.cl)for(let i=0;i<3;i++){const x=o.x+Math.cos(cl.a)*r*cl.d+rnd(-10,10),y=o.y+Math.sin(cl.a)*r*cl.d-rnd(8,cl.H),a=rnd(0,TAU),v=rnd(40,150);part({kind:'ishard',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.3,.55),size:rnd(2,4.2),drag:3,rot:rnd(0,TAU),vr:rnd(-15,15),add:true})}}
    // 찬바람 띠
    c.lineCap='butt';for(const rb of G.rb){const th=rb.a0+te*rb.sp,dir=Math.sign(rb.sp),a1=clamp(te/.25,0,1)*endK,n=18;c.save();c.translate(o.x,o.y-rb.up);c.scale(1,.42);for(let k=0;k<n;k++){const u0=k/n,w=Math.sin(Math.PI*u0),aa=th-dir*rb.len*1.3*u0,ab=th-dir*rb.len*1.3*(k+1.15)/n,R=r*rb.r0;c.beginPath();c.moveTo(Math.cos(aa)*R,Math.sin(aa)*R);c.lineTo(Math.cos(ab)*R,Math.sin(ab)*R);c.strokeStyle=rgba('#5f90f0',.3*w*a1);c.lineWidth=3+22*w;c.stroke();c.strokeStyle=rgba('#dff3ff',.75*w*w*a1);c.lineWidth=.8+2.2*w;c.stroke()}c.restore()}c.lineCap='round'}
  for(const fK of G.fl){if(Math.hypot(fK.x,fK.y)>g*1.3)continue;const tw=.55+.45*Math.sin(age*3*fK.sp+fK.ph);flake6(c,o.x+fK.x*r,o.y+fK.y*r-age*8,fK.s*1.2,.85*tw*fade,age*fK.sp+fK.ph);glow(c,'#bfe9ff',o.x+fK.x*r,o.y+fK.y*r-age*8,fK.s*2,.3*tw*fade)}
  for(const d of G.du){if(d.d>g)continue;const tw=Math.max(0,Math.sin(age*d.sp+d.ph)),a=(.15+.85*tw*tw)*fade*Math.min(1,(g-d.d)*8);if(a<.05)continue;star4(c,o.x+d.x*r,o.y+d.y*r-12-age*6,d.s*(.6+.9*tw),a)}
  for(const h of o.marks){const e=h.e;if(e.hp<=0)continue;const t=(age-h.d*o.span)/.14;if(t<=0)continue;const life=(age-h.d*o.span)/(o.dur-h.d*o.span),k=Math.min(1,t)*(1-easeIn(clamp((life-.75)/.25,0,1)));if(k<=.02)continue;const er=e.r||10;if(!h.cg)h.cg=clusterGeo(srand(o.seed+(h.x|0)),4);{const gk=growK(clamp((age-h.d*o.span)/.4,0,1));c.globalCompositeOperation='lighter';glow(c,FROST,e.x,e.y,er*2.4,.45*k);glow(c,'#ffffff',e.x,e.y,er*1.1,.25*k);for(let i=0;i<3;i++){const u=i-1;gem(c,e.x+u*er*.7,e.y+er*.85,(er*1.5+8)*(u?.7:1)*gk*h.s,er*.75,u*.6+h.rot*.2,k*.9,(h.x|0)+i)}}c.globalCompositeOperation='lighter';if(!h.fx&&t>=1){h.fx=true;sparks(e.x,e.y,'#e9fbff',3,150,{life:.5,size:1.2})}}};
// ================= 폭발 부품 모음(양식화된 게임 이펙트 방식) =================
// 사용자 참고(밝은 심지, 납작하게 칠한 연기 덩어리, 머리가 빛나는 불티 줄기)와 실무 자료의 규칙을 따름:
// 대비 한 장(어둡게) → 섬광 1~2장 → 심지가 부풂 → 연기가 퍼지며 '투명해지는 게 아니라 파먹히며' 사라짐 → 불티와 조각 → 잔여. 연기는 섬광보다 1.5~2배 오래, 불티는 몇 픽셀로 작게.
const TOON={cv:null,g:null,S:320};
function toonBegin(R){if(!TOON.cv){TOON.cv=document.createElement('canvas');TOON.cv.width=TOON.cv.height=TOON.S;TOON.g=TOON.cv.getContext('2d')}const g=TOON.g,k=TOON.S*.46/R;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,TOON.S,TOON.S);g.setTransform(k,0,0,k,TOON.S/2,TOON.S/2);return g}
function toonEnd(c,x,y,R,al=1){const W=R/.46;c.globalCompositeOperation='source-over';c.globalAlpha=al;c.drawImage(TOON.cv,x-W,y-W,W*2,W*2);c.globalAlpha=1}
function blob(g,x,y,r,col,seed,n=5){g.fillStyle=col;g.beginPath();for(let i=0;i<n;i++){const a=hsh(seed,i)*TAU,d=r*.42*hsh(seed+3,i),rr=r*(.5+.35*hsh(seed+7,i));g.moveTo(x+Math.cos(a)*d+rr,y+Math.sin(a)*d);g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rr,0,TAU)}g.fill()}
// 연기 덩어리들: 두 가지 색으로 납작하게 칠하고(안쪽이 밝음), 퍼지다가 구멍이 나며 초승달로 파먹혀 사라짐
// 울퉁불퉁한 덩어리 윤곽(원을 겹친 비눗방울 모양 대신 부드럽게 이어진 불규칙한 곡선)
function lump(g,x,y,r,seed,rot=0){const n=11;let px=[],py=[];for(let i=0;i<n;i++){const a=rot+i/n*TAU,rr=r*(.76+.36*hsh(seed,i));px.push(x+Math.cos(a)*rr);py.push(y+Math.sin(a)*rr)}g.beginPath();g.moveTo((px[n-1]+px[0])/2,(py[n-1]+py[0])/2);for(let i=0;i<n;i++){const k=(i+1)%n;g.quadraticCurveTo(px[i],py[i],(px[i]+px[k])/2,(py[i]+py[k])/2)}g.closePath();g.fill()}
// 연기 덩어리들: 어두운 몸통 위에 심지 쪽(안쪽) 면이 밝게 물들고, 퍼지다가 안쪽부터 파먹혀 바깥 테두리가 초승달로 남았다 사라짐
function toonSmoke(g,puffs,u,dark,lite,mid='#2a469a'){const A=[];for(const q of puffs){const uu=clamp((u-q.dl)/(1-q.dl),0,1);if(uu<=0||uu>=1)continue;const e=1-Math.pow(1-uu,2.4),d=q.d0+(q.d1-q.d0)*e,a=q.a+q.sw*e,ca=Math.cos(a),sa=Math.sin(a),r=q.r*(.5+.65*e),h0=hsh(q.seed,50)*TAU,h1=h0+2+hsh(q.seed,51)*2;A.push({q,uu,ca,sa,x:ca*d,y:sa*d*q.fy,r,rot:q.seed%7+e*q.sw*2,s:[[Math.cos(h0)*r*.72,Math.sin(h0)*r*.72,.56],[Math.cos(h1)*r*.66,Math.sin(h1)*r*.66,.44]]})}
  g.globalCompositeOperation='source-over';
  // 세 겹으로 칠함: 어두운 테두리 → 가운데 색 → 심지 쪽의 작은 밝은 면. 덩어리마다 작은 덩어리 둘이 붙어 뭉게뭉게한 윤곽이 됨
  g.fillStyle=dark;for(const p of A){lump(g,p.x,p.y,p.r,p.q.seed,p.rot);for(const z of p.s)lump(g,p.x+z[0],p.y+z[1],p.r*z[2],p.q.seed+z[2]*100|0,p.rot)}
  g.fillStyle=mid;for(const p of A){lump(g,p.x-p.ca*p.r*.16,p.y-p.sa*p.r*.16,p.r*.76,p.q.seed+11,p.rot);for(const z of p.s)lump(g,p.x+z[0]*.94-p.ca*p.r*.08,p.y+z[1]*.94-p.sa*p.r*.08,p.r*z[2]*.68,p.q.seed+13,p.rot)}
  g.fillStyle=lite;for(const p of A){lump(g,p.x-p.ca*p.r*.44,p.y-p.sa*p.r*.44,p.r*.3,p.q.seed+17,p.rot);const z=p.s[0];lump(g,p.x+z[0]*.9-p.ca*p.r*.2,p.y+z[1]*.9-p.sa*p.r*.2,p.r*.17,p.q.seed+19,p.rot)}
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';for(const p of A){if(p.uu<=.32)continue;const b=(p.uu-.32)/.68,r=p.r;lump(g,p.x-p.ca*r*(1.05-.95*b),p.y-p.sa*r*(1.05-.95*b),r*(.45+1.15*b),p.q.seed+23,p.rot);const ha=hsh(p.q.seed,40)*TAU;lump(g,p.x+Math.cos(ha)*r*.6,p.y+Math.sin(ha)*r*.6,r*.6*b,p.q.seed+31,p.rot)}
  g.globalCompositeOperation='source-over'}
function mkPuffs(rand,n,R,o={}){const a0=rand()*TAU,P=[];for(let i=0;i<n;i++)P.push({a:a0+i/n*TAU+(rand()-.5)*.5,d0:R*(o.d0??.12),d1:R*(o.d1??.8)*(.75+rand()*.4),r:R*(o.r??.2)*(.5+rand()*.9),sw:(rand()-.5)*.5+(o.sw??.25),fy:o.fy??1,dl:rand()*(o.dl??.12),seed:(rand()*1e5)|0});return P}
// 섬광: 뾰족한 별 모양이 1~2장 동안 번쩍. 그 뒤 흰 심지가 부풀며(줄어들지 않음) 파먹혀 사라짐
function starFlash(c,x,y,R,k,rot,n=6){c.globalCompositeOperation='lighter';c.fillStyle=rgba('#ffffff',1-k*.5);c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i/(n*2)*TAU,r=i%2?R*.22:R*(.75+.3*hsh(i,7))*(.6+.6*k);i?c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();c.fill()}
function toonCore(g,R,u,seed,rim){if(u>=1)return;const e=1-Math.pow(1-u,2),r=R*(.55+.5*e);g.globalCompositeOperation='source-over';g.fillStyle=rim;lump(g,0,0,r*1.2,seed,seed%5);g.fillStyle='#ffffff';lump(g,0,0,r,seed,seed%5);if(u>.25){const b=(u-.25)/.75,ea=hsh(seed,9)*TAU;g.globalCompositeOperation='destination-out';g.fillStyle='#000';lump(g,Math.cos(ea)*r*.9*(1-b),Math.sin(ea)*r*.9*(1-b),r*2.4*b,seed+5,0);g.globalCompositeOperation='source-over'}}
// 불티 줄기: 포물선으로 날아가는 가는 줄과 네모난 밝은 머리
function mkTrails(rand,n,V,o={}){const T=[];for(let i=0;i<n;i++){const a=(o.up?-Math.PI/2+(rand()-.5)*(o.spread??2.6):rand()*TAU);T.push({a,v:V*(.6+rand()*.7),life:(o.life??.5)*(.7+rand()*.6),dl:rand()*.05,g:o.g??420})}return T}
function trailPos(tr,t){const k=1-.35*t/tr.life;return[Math.cos(tr.a)*tr.v*t*k,Math.sin(tr.a)*tr.v*t*k+.5*tr.g*t*t]}
// 2026-12-06: 가는 흰 곡선 줄로 보이던 불티 꼬리를, 서로 겹치는 부드러운 빛 알갱이 꼬리로 바꿈(선 없음, 점이 떨어져 보이지 않게 촘촘히)
function drawTrails(c,x,y,T,t,col='#9fdcff'){c.globalCompositeOperation='lighter';for(const tr of T){const tt=t-tr.dl;if(tt<=0||tt>=tr.life)continue;const al=1-Math.pow(tt/tr.life,2);let q=null;for(let k=0;k<=9;k++){const ts=Math.max(0,tt-.07*(1-k/9));q=trailPos(tr,ts);glow(c,k>6?'#ffffff':col,x+q[0],y+q[1],1.6+3.2*(k/9),al*(.15+.45*(k/9)))}glow(c,col,x+q[0],y+q[1],7,.5*al)}}
// 얼음 조각(납작한 마름모)이 튀어 올랐다 떨어지며 깜빡임
function mkChips(rand,n,V){const C=[];for(let i=0;i<n;i++)C.push({a:-Math.PI/2+(rand()-.5)*3.6,v:V*(.4+rand()*.8),life:.4+rand()*.4,s:2+rand()*3.5,rot:rand()*TAU,vr:(rand()-.5)*14,g:520,lt:rand()<.5});return C}
function drawChips(c,x,y,C,t){c.globalCompositeOperation='source-over';for(const q of C){if(t>=q.life)continue;const px=x+Math.cos(q.a)*q.v*t,py=y+Math.sin(q.a)*q.v*t+.5*q.g*t*t,al=t>q.life*.7?(q.life-t)/(q.life*.3):1,fl=Math.abs(Math.cos(t*14+q.rot));c.save();c.translate(px,py);c.rotate(q.rot+q.vr*t);c.scale(1,.35+.65*fl);c.globalAlpha=al;c.fillStyle=q.lt?'#eafcff':'#7fc0ff';c.beginPath();c.moveTo(0,-q.s);c.lineTo(q.s*.6,0);c.lineTo(0,q.s);c.lineTo(-q.s*.6,0);c.closePath();c.fill();c.restore()}c.globalAlpha=1}
// 얼음 가시 다발(위에서 본 모습): 꽂힌 자리에서 사방으로 납작한 두 색 가시가 튀어나옴. 밝은 면, 그늘진 면, 흰 모서리
function mkSpikes(rand,n,R,fan){const S=[],a0=rand()*TAU;for(let i=0;i<n;i++){const big=fan==null?i%2===0:Math.abs(i-(n-1)/2)<1.1,a=fan==null?a0+i/n*TAU+(rand()-.5)*.7:fan+(i/(n-1)-.5)*2.5+(rand()-.5)*.35;S.push({a,l:R*(big?.75+rand()*.5:.35+rand()*.3),w:R*(big?.2+rand()*.1:.13+rand()*.07),dl:rand()*.05,sh:.22+rand()*.2,rg:(rand()-.5)*.5})}return S}
// 얼음 결정 하나: 어깨가 있는 길쭉한 결정. 밝은 면은 뿌리에서 끝으로 갈수록 희어지고, 능선 너머는 그늘
function drawSpikes(c,x,y,S,k,al,r0=4){if(al<=.02)return;const im=sIce(1),W=im.width,H=im.height;c.globalCompositeOperation='source-over';c.globalAlpha=al;for(const q of S){const kk=clamp(k-q.dl*4,0,1.2);if(kk<=0)continue;const L=q.l*kk+r0,wd=Math.max(5,q.w*1.9);c.save();c.translate(x,y);c.rotate(q.a-Math.PI/2);c.drawImage(im,-wd/2+q.rg*2,r0*.2,wd,L);c.restore()}c.globalAlpha=1}
// 서리 바닥(딱딱한 윤곽 없이 번진 성에 얼룩과 잔 알갱이). 한 번만 만들어 돌려 씀
let HOAR=null;function sHoar(){if(HOAR)return HOAR;const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),rand=srand(77),lim=a=>.6+.16*Math.sin(a*3+1)+.1*Math.sin(a*7+2)+.07*Math.sin(a*13);
  for(let i=0;i<90;i++){const a=rand()*TAU,d=Math.sqrt(rand())*lim(a)*S*.42,x=S/2+Math.cos(a)*d,y=S/2+Math.sin(a)*d,r=10+rand()*26,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(150,205,255,.13)');gr.addColorStop(1,'rgba(150,205,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  g.lineCap='round';for(let i=0;i<340;i++){const a=rand()*TAU,d=Math.pow(rand(),.7)*lim(a)*S*.47,x=S/2+Math.cos(a)*d,y=S/2+Math.sin(a)*d,al=.25+rand()*.5;if(rand()<.6){g.fillStyle=`rgba(232,248,255,${al})`;const z=.6+rand()*1.3;g.fillRect(x,y,z,z)}else{const b=rand()*TAU,l=2+rand()*4;g.strokeStyle=`rgba(210,238,255,${al*.7})`;g.lineWidth=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(b)*l,y+Math.sin(b)*l);g.stroke()}}
  return HOAR=cv}
// 눈가루 연기: 만화처럼 칠한 덩어리 대신, 잡음으로 가장자리가 흩어지는 부드러운 가루 뭉치. 사라질 때는 점점 성기게(세 단계) 바뀌며 흩어짐
function sSnow(v,l){const thr=[.1,.3,.5][l];return tex('snowdust_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.2+v*5.1,w*2.2+3.7,2)-.5)*.5,wy=y+(fbm(u*2.2+9.3,w*2.2+v*4.2,2)-.5)*.5,d=Math.hypot(wx,wy),n=fbm(u*3.2+v*7.3,w*3.2+v*3.1,4),f=fbm(u*9+v*2.7,w*9+1.3,3);let a=clamp(((1-d)*1.25+(n-.5)*1.25+(f-.5)*.45-thr)*2.1,0,1);a=a*a*(3-2*a)*clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const lit=clamp(.55+(n-.5)*1.1+(f-.5)*.5-(x+y)*.16,0,1);o[0]=150+lit*98;o[1]=186+lit*66;o[2]=232+lit*23;o[3]=a*.92})}
function snowDust(c,x,y,puffs,u,sz=1.6,lift=8,al0=.8,spr=sSnow,comp='source-over'){al0*=SK.am;c.globalCompositeOperation=comp;for(const q of puffs){const uu=clamp((u-q.dl)/(1-q.dl),0,1);if(uu<=0||uu>=1)continue;const e=1-Math.pow(1-uu,3),d=q.d0+(q.d1-q.d0)*e,a=q.a+q.sw*e*.5,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*q.fy-lift*uu,r=q.r*(.9+1.3*e)*sz,al=(uu<.08?uu/.08:1)*Math.pow(1-uu,1.25)*al0,f=Math.min(1.999,uu*2.4),l=f|0,fr=f-l,v=q.seed%2,rot=q.seed%6+uu*q.sw*1.5;img(c,spr(v,l),px,py,r,al*(1-fr),rot);if(l<2)img(c,spr(v,l+1),px,py,r,al*fr,rot)}c.globalAlpha=1}
// 얼음 결정 그림: 육각 기둥 결정 여럿이 붙은 덩어리. 면마다 밝기가 다르고, 속에 서리 얼룩과 실금, 가장자리에 밝은 테두리빛, 끝으로 갈수록 맑고 희게
const ICE={};function sIce(kind){if(ICE[kind])return ICE[kind];const big=kind===0,W=big?150:64,H=big?440:200,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),rand=srand(31+kind*7);
  const PR=big?[{cx:44,top:70,bot:300,w:34,rot:-.13,tip:80,cap:26},{cx:108,top:120,bot:322,w:28,rot:.15,tip:70,cap:22},{cx:56,top:190,bot:345,w:18,rot:-.28,tip:50,cap:14},{cx:98,top:215,bot:352,w:15,rot:.3,tip:44,cap:12},{cx:75,top:14,bot:430,w:62,rot:0,tip:190,cap:42}]:[{cx:32,top:5,bot:196,w:44,rot:0,tip:120,cap:26}];
  const B=['#cfeaff','#86bcf2','#3a64c2'],T=['#f6fdff','#c9e9ff','#86b6ee'],C=['#e6f5ff','#9ccaf7','#4d78d2'];g.lineJoin='round';
  for(const P of PR){const hh=(P.bot-P.top)/2,w=P.w,xs=[-w/2,-w*.16,w*.2,w/2],y0=-hh+P.cap,y1=hh-P.tip,t0=[0,-w*.16,-w*.06,w*.1],t1=[0,w*.26,w*.12,-w*.08],at=[-w*.06,-hh],ab=[w*.04,hh];g.save();g.translate(P.cx,(P.top+P.bot)/2);g.rotate(P.rot);
    const poly=(col,pts)=>{g.fillStyle=col;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.strokeStyle=col;g.lineWidth=.6;g.stroke()};
    for(let i=0;i<3;i++){const a=[xs[i],y0+t0[i]],b=[xs[i+1],y0+t0[i+1]],c2=[xs[i+1],y1+t1[i+1]],d=[xs[i],y1+t1[i]];poly(B[i],[a,b,c2,d]);poly(T[i],[d,c2,ab]);poly(C[i],[a,b,at])}
    g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=big?1.2:1;g.beginPath();for(const i of[1,2]){g.moveTo(at[0],at[1]);g.lineTo(xs[i],y0+t0[i]);g.lineTo(xs[i],y1+t1[i]);g.lineTo(ab[0],ab[1])}for(let i=0;i<3;i++){g.moveTo(xs[i],y0+t0[i]);g.lineTo(xs[i+1],y0+t0[i+1]);g.moveTo(xs[i],y1+t1[i]);g.lineTo(xs[i+1],y1+t1[i+1])}g.stroke();
    // 가장자리 테두리빛(안쪽으로만 번짐)
    g.save();g.beginPath();g.moveTo(at[0],at[1]);g.lineTo(xs[3],y0+t0[3]);g.lineTo(xs[3],y1+t1[3]);g.lineTo(ab[0],ab[1]);g.lineTo(xs[0],y1+t1[0]);g.lineTo(xs[0],y0+t0[0]);g.closePath();g.clip();g.shadowColor='#e8f8ff';g.shadowBlur=big?7:5;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=big?2.4:2;g.stroke();g.restore();g.restore()}
  g.globalCompositeOperation='source-atop';
  // 두께에 따른 색: 위쪽(두꺼운 쪽)은 깊은 파랑, 끝은 맑고 흼
  const vg=g.createLinearGradient(0,0,0,H);vg.addColorStop(0,'rgba(24,58,150,.42)');vg.addColorStop(.45,'rgba(40,90,190,.12)');vg.addColorStop(.75,'rgba(255,255,255,.04)');vg.addColorStop(1,'rgba(255,255,255,.32)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  // 속의 서리 얼룩
  const fr=tex('icefrost',128,(u,w,o)=>{const n=fbm(u*5+2,w*11+5,4),m=fbm(u*14,w*20,2);o[0]=o[1]=o[2]=255;o[3]=clamp((n-.47)*3,0,1)*.55+clamp((m-.62)*5,0,1)*.35});g.globalAlpha=.85;g.drawImage(fr,0,0,W,H*.72);g.globalAlpha=.3;g.drawImage(fr,0,H*.55,W,H*.45);g.globalAlpha=1;
  // 실금과 갇힌 공기 방울
  g.lineCap='round';for(let i=0;i<(big?7:3);i++){let x=W*(.25+rand()*.5),y=H*(.1+rand()*.55);g.strokeStyle=`rgba(255,255,255,${.25+rand()*.3})`;g.lineWidth=.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rand()-.5)*W*.16;y+=H*(.02+rand()*.05);g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<(big?26:9);i++){g.fillStyle=`rgba(255,255,255,${.3+rand()*.5})`;g.beginPath();g.arc(W*(.2+rand()*.6),H*(.08+rand()*.7),.6+rand()*1.1,0,TAU);g.fill()}
  // 밝은 면을 타고 흐르는 긴 빛줄기
  const main=PR[PR.length-1],lx=main.cx-main.w*.36,sg=g.createLinearGradient(0,main.top+main.cap,0,main.bot-main.tip*.3);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.3,'rgba(255,255,255,.75)');sg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=sg;g.fillRect(lx,main.top+main.cap,main.w*.07,main.bot-main.tip*.3-main.top-main.cap);
  g.globalCompositeOperation='source-over';cv.tipX=main.cx+main.w*.04;cv.tipY=main.bot;cv.bodyLen=main.bot-main.top;return ICE[kind]=cv}
SK._ice=sIce;SK._snow=sSnow;
// 얼음 폭발 한 번(부품을 이어 붙임). B.t=터진 뒤 흐른 시간, B.R=크기
function mkShards(rand,n,V,sz){const S=[];for(let i=0;i<n;i++){const up=rand()<.7;S.push({a:up?-Math.PI/2+(rand()-.5)*2.9:rand()*TAU,v:V*(.35+rand()*.85),life:.45+rand()*.45,len:sz*(.5+rand()*1.1),w:sz*(.22+rand()*.22),rot:rand()*TAU,vr:(rand()-.5)*16,g:560+rand()*200,dl:rand()*.03})}return S}
function drawShards(c,x,y,S,t,im=sIce(1)){c.globalCompositeOperation='source-over';for(const q of S){const tt=t-q.dl;if(tt<=0||tt>=q.life)continue;const u=tt/q.life,dr=1-.4*u,px=x+Math.cos(q.a)*q.v*tt*dr,py=y+Math.sin(q.a)*q.v*tt*dr+.5*q.g*tt*tt,k=u>.7?(1-u)/.3:1;c.save();c.translate(px,py);c.rotate(q.rot+q.vr*tt);c.globalAlpha=Math.min(1,k*1.4);c.drawImage(im,-q.w*k/2,-q.len*k/2,q.w*k,q.len*k);c.restore()}c.globalAlpha=1}
function mkBlast(seed,R,big){const rand=srand(seed);return{seed,R,big,rot:rand()*TAU,puffs:mkPuffs(rand,big?10:6,R,{d0:.1,d1:big?1.1:.95,r:big?.3:.28}),trails:mkTrails(rand,big?9:4,R*(big?4:3.2),{up:true,life:big?.55:.4}),chips:mkChips(rand,big?16:8,R*3),shards:mkShards(rand,big?16:Math.round(6+R/8),R*(big?4.2:3.8),R*(big?.62:.55))}}
function blastGround(c,x,y,B,t){const R=B.R;if(t<.07)soft(c,'#000000',x,y,R*2.2,.55);const u=clamp(t/1.2,0,1),g=ease(clamp(t/.14,0,1));soft(c,'#040c1c',x,y,R*1.5*g,.35*(1-easeIn(u)));c.globalCompositeOperation='lighter';img(c,sHoar(),x,y,R*1.55*(.6+.4*g),.7*(1-easeIn(u)),B.rot);c.globalCompositeOperation='source-over';c.globalAlpha=1}
function blastDraw(c,x,y,B,t){const R=B.R,sm=clamp(t/(B.big?1.5:1.15),0,1);if(sm<1)snowDust(c,x,y,B.puffs,sm,1.7,B.big?12:8);
  drawShards(c,x,y,B.shards,t);drawTrails(c,x,y,B.trails,t);drawChips(c,x,y,B.chips,t);
  c.globalCompositeOperation='lighter';if(t<.2){const k=t/.2;glow(c,'#ffffff',x,y,R*(.75+.55*k),(1-k)*.95);glow(c,'#5fb0ff',x,y,R*(1.7+.9*k),(1-k)*.5)}c.globalCompositeOperation='source-over'}
// ---- 빙창 낙하(다시 구성): 표식 → 창이 맺힘 → 내리꽂힘 → [대비, 섬광, 심지, 가시 다발, 서리 연기, 불티 줄기, 얼음 조각] → 박힌 창이 깨짐. 고리, 문양, 눈 결정 같은 장식은 쓰지 않음
// 얼음 창: 끝이 길게 빠진 결정. 세 면(밝은 면, 가운데 면, 그늘)과 깨진 듯한 뒤끝, 흰 모서리
// 얼음 창: 결정 그림을 씀. 꼬리의 빛과 은은한 냉기 빛을 더함
function toonSpear(c,x,y,len,w,lean,al){if(al<=.02)return;const im=sIce(0),k=len/im.bodyLen,kx=k*(w/(len*.239));c.save();c.translate(x,y);c.rotate(lean);c.globalCompositeOperation='lighter';const tg=c.createLinearGradient(0,-len*2.4,0,-len*.8);tg.addColorStop(0,rgba('#5fb0ff',0));tg.addColorStop(1,rgba('#bfe6ff',.4*al));c.strokeStyle=tg;c.lineCap='butt';c.lineWidth=w*.42;c.beginPath();c.moveTo(0,-len*2.4);c.lineTo(0,-len*.8);c.stroke();glow(c,'#5fb0ff',0,-len*.5,len*.6,.32*al);
  c.globalCompositeOperation='source-over';c.globalAlpha=al;c.drawImage(im,-im.tipX*kx,-im.tipY*k,im.width*kx,im.height*k);c.globalCompositeOperation='lighter';c.globalAlpha=al*.2;c.drawImage(im,-im.tipX*kx,-im.tipY*k,im.width*kx,im.height*k);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
R0.lancefield=(c,o,q,age)=>{const k=clamp(age/.3,0,1),fade=1-easeIn(clamp((q-.8)/.2,0,1));soft(c,'#040c1c',o.x,o.y,o.r*1.25,.4*k*fade)};
R.lancefield=()=>{};
R0.lance=(c,o,q,age)=>{const B=o.big?1.5:1,r=o.r*B;if(age<LNT){const k=age/LNT;c.globalCompositeOperation='source-over';img(c,sSoft('#000000'),o.x,o.y,r*(1.5-.7*k),.3+.65*k,0,.5);c.globalAlpha=1;return}if(o.bl)blastGround(c,o.x,o.y,o.bl,age-LNT)};
R.lance=(c,o,q,age)=>{const B=o.big?1.6:(.6+.85*((o.seed%13)/12)),r=o.r*B,K=N(o,[.9,1,1.1,1.2])*B;c.lineCap='round';c.lineJoin='round';if(!o.hgt){o.hgt=N(o,[150,160,170,185])*(o.big?1.15:1);o.lean=clamp((o.x-(o.cx??o.x))/420,-.3,.3)+rnd(-.05,.05)}
  const SL=92*K,SW=22*K,bury=SL*.28,sx=Math.sin(o.lean),cy=Math.cos(o.lean);
  if(age<LNT){if(age<LNF){const k=age/LNF,gk=growK(k*1.15),back=10*K*ease(clamp((k-.6)/.4,0,1)),d=o.hgt+back,x=o.x+sx*d,y=o.y-cy*d;toonSpear(c,x,y,SL*gk,SW*(.6+.4*gk),o.lean,Math.min(1,k*3));c.globalCompositeOperation='lighter';star4(c,x,y-SL*.4*gk,SW*1.4*(1-k)+3,1-k*.5,k*2);
      if(Math.random()<.8){const a=rnd(0,TAU),dd=rnd(26,56)*K;part({kind:'mote',x:x+Math.cos(a)*dd,y:y-SL*.4+Math.sin(a)*dd,vx:-Math.cos(a)*dd*5,vy:-Math.sin(a)*dd*5,life:.18,color:'#dff6ff',size:1.1,drag:.5})}return}
    const k=(age-LNF)/(LNT-LNF),e=k*k*k,d=(o.hgt+10*K)*(1-e),x=o.x+sx*d,y=o.y-cy*d,st=1+.5*Math.sin(Math.PI*k);c.save();c.beginPath();c.rect(o.x-300,o.y-700,600,700);c.clip();for(let g=2;g>=1;g--)toonSpear(c,x+sx*g*24*k,y-cy*g*24*k,SL*st,SW*.8,o.lean,.22/g);toonSpear(c,x,y,SL*st,SW*(1-.2*Math.sin(Math.PI*k)),o.lean,1);c.restore();for(let i=0;i<2;i++)part({kind:i?'mote':'ishard',x:x-sx*-SL*.6+rnd(-6,6),y:y-cy*SL*.6+rnd(-6,6),vx:rnd(-40,40),vy:rnd(-60,20),life:rnd(.2,.4),color:'#dff6ff',size:rnd(1,2.2),drag:2});return}
  const t=age-LNT;if(!o.bl){o.bl=mkBlast(o.seed,r*(o.big?1.5:1.15),o.big);for(let i=0;i<(o.big?5:2);i++)part({kind:'mist',x:o.x+rnd(-10,10),y:o.y-rnd(0,14),vx:rnd(-40,40),vy:rnd(-40,-5),life:rnd(.5,.9),color:'#cfe6ff',size:rnd(8,14)*B,grow:16,drag:1.6});shake=Math.max(shake,o.big?N(o,[8,9,11,13]):3.6);hitStopFx(o.big?N(o,[34,42,50,60]):0);hitMarks(o.x,o.y,r,o.color,4);for(let i=0;i<(o.big?16:8);i++){const a=rnd(0,TAU),v=rnd(20,110)*(o.big?1.4:1);part({kind:'mote',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(10,50),life:rnd(.5,1.1),color:'#eef8ff',size:rnd(.8,1.8),drag:2.2})}}
  // 땅에 닿은 창은 멈추지 않고 끝부터 부서져 들어감(0.09초). 그동안 조각, 눈가루, 불티가 터져 나옴
  if(t<.09){const k=t/.09,d=-SL*.9*k;c.save();c.beginPath();c.rect(o.x-300,o.y-700,600,700);c.clip();toonSpear(c,o.x+sx*d,o.y-cy*d,SL,SW,o.lean,1);c.restore()}
  blastDraw(c,o.x,o.y,o.bl,t)};
const SHELL=[];function sIceShell(v=0){if(SHELL[v])return SHELL[v];const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),rand=srand(53+v*19),n=10+v,P=[];for(let i=0;i<n;i++){const a=i/n*TAU+(rand()-.5)*.3,rr=S*.5*(.8+rand()*.18);P.push([S/2+Math.cos(a)*rr,S/2+Math.sin(a)*rr])}
  const path=()=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};g.lineJoin='round';
  const rg=g.createRadialGradient(S*.46,S*.44,S*.08,S/2,S/2,S*.5);rg.addColorStop(0,'rgba(150,200,255,.08)');rg.addColorStop(.5,'rgba(110,170,245,.28)');rg.addColorStop(.85,'rgba(170,215,255,.62)');rg.addColorStop(1,'rgba(235,248,255,.92)');path();g.fillStyle=rg;g.fill();
  g.save();path();g.clip();
  // 깎인 면: 꼭짓점에서 안쪽으로 번갈아 밝고 어두운 면
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],m=[S/2+(a[0]+b[0]-S)*.22+(rand()-.5)*10,S/2+(a[1]+b[1]-S)*.22+(rand()-.5)*10];g.fillStyle=i%3===0?'rgba(255,255,255,.2)':i%3===1?'rgba(40,90,200,.16)':'rgba(255,255,255,.06)';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(m[0],m[1]);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=.8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(m[0],m[1]);g.stroke()}
  const fr=tex('icefrost',128,(u,w,o)=>{const nn=fbm(u*5+2,w*11+5,4),m=fbm(u*14,w*20,2);o[0]=o[1]=o[2]=255;o[3]=clamp((nn-.47)*3,0,1)*.55+clamp((m-.62)*5,0,1)*.35});g.globalAlpha=.32;g.drawImage(fr,0,0,S,S);g.globalAlpha=1;
  g.shadowColor='#e8f8ff';g.shadowBlur=9;g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3;path();g.stroke();g.shadowBlur=0;
  // 왼쪽 위의 매끈한 빛 반사
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(S*.26,S*.34);g.lineTo(S*.4,S*.2);g.lineTo(S*.46,S*.23);g.lineTo(S*.31,S*.4);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.moveTo(S*.24,S*.46);g.lineTo(S*.28,S*.42);g.lineTo(S*.3,S*.5);g.closePath();g.fill();g.restore();return SHELL[v]=cv}
SK._shell=sIceShell;
// ---- 극저온 제어(다시 구성): 숨을 들이켬 → 발밑에서 냉기가 터짐(섬광, 끊긴 충격 고리) → 서리 연기가 사방으로 밀려 나감 → 연기가 닿는 적마다 얼음 가시가 돋으며 얼어붙음 → 두 번째 냉기 → 얼음이 차례로 깨짐
R0.cryo=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/(o.span+.2),0,1)),fade=1-easeIn(clamp((age-(o.dur-.7))/.7,0,1));if(age<.08)soft(c,'#000000',o.x,o.y,r*.7,.45);soft(c,'#040c1c',o.x,o.y,r*1.15*g,.4*fade);c.globalCompositeOperation='lighter';img(c,sHoar(),o.x,o.y,r*1.15*(.25+.75*g),.42*fade,o.seed%6);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.cryo=(c,o,q,age)=>{if(SK.pass==='g')return;const r=o.r;o.marks=o.marks||[];if(!o.kit){const rand=srand(o.seed);o.kit={rot:rand()*TAU,p1:mkPuffs(rand,N(o,[9,10,11,13]),r,{d0:.2,d1:.62,r:.1,dl:.1,sw:.4}),p2:mkPuffs(rand,N(o,[6,7,8,9]),r,{d0:.16,d1:.5,r:.075,dl:.1,sw:-.35}),tr:mkTrails(rand,N(o,[8,10,12,14]),r*2.2,{up:true,life:.55,spread:3.4}),ch:mkChips(rand,N(o,[10,12,14,18]),r*1.6)}}const K=o.kit,T0=.12,t=age-T0;
  if(age<T0){const k=age/T0;c.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.3,.6);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*7,vy:-Math.sin(a)*d*7,life:.12,color:'#dff6ff',size:1.2,drag:.5})}glow(c,'#e9fbff',o.x,o.y,r*(.3-.16*k),.3+.6*k);return}
  if(!o.boom){o.boom=true;shake=Math.max(shake,N(o,[6,7,9,11]));hitStopFx(N(o,[20,30,40,50]))}
  // 서리 연기 두 물결(첫 물결, 그리고 gap 뒤의 두 번째)
  for(const[P,t0,al]of[[K.p1,0,1],[K.p2,o.gap,.85]]){const u=(t-t0)/(o.span*2.6);if(u<=0||u>=1)continue;snowDust(c,o.x,o.y,P,u,1.9,10,.55*al);}
  c.globalCompositeOperation='lighter';
  if(t<.25){const k=t/.25;glow(c,'#ffffff',o.x,o.y,r*(.2+.15*k),(1-k)*.8);glow(c,'#5fb0ff',o.x,o.y,r*(.5+.35*k),(1-k)*.45)}
  for(const t0 of[0,o.gap]){const k=(t-t0)/(o.span+.1);if(k<=0||k>=1)continue;glow(c,'#9fd8ff',o.x,o.y,r*(.2+.9*ease(k)),(1-k)*.16)}
  drawTrails(c,o.x,o.y,K.tr,t);drawChips(c,o.x,o.y,K.ch,t);
  // 냉기가 닿은 적: 얼음 가시가 돋아 얼어붙고, 끝날 때 가까운 적부터 차례로 깨짐
  for(const h of o.marks){const e=h.e;if(e.hp<=0)continue;const tt=t-h.d*o.span;if(tt<=0)continue;const er=e.r||10;
    if(h.out==null){h.out=o.dur-T0-.75+h.d*.35;h.v=Math.abs(h.x|0)%3;h.sx=.95+.1*hsh(h.x|0,3);const rd=srand(o.seed+3+(h.x|0));h.cr=[];for(let i=0;i<3;i++){let a=rd()*TAU,px=(rd()-.5)*.4,py=(rd()-.5)*.4;const L=[[px,py]];for(let k=0;k<3;k++){a+=(rd()-.5)*1.3;px+=Math.cos(a)*.34;py+=Math.sin(a)*.34;L.push([px,py])}h.cr.push(L)}}
    const outT=t-h.out;if(outT>.7)continue;
    // 몬스터 몸 그림의 실제 크기에 맞춤(몸 전체가 얼음 속에 들어가게). 몸 그림이 없으면 원 크기
    const bx=iceBox(e),Rw=er*bx[0]*1.08*h.sx,Rh=er*bx[1]*1.08*(2-h.sx),cy=e.y-er*bx[2],feet=e.y+er*bx[3];
    if(outT>0&&!h.ch){const rd=srand(o.seed+7+(h.x|0));h.ch=mkChips(rd,8,150);h.shd=mkShards(rd,7,190,Rw*.75);sparks(e.x,cy,'#e9fbff',2,140,{life:.4,size:1.1})}
    const gk=clamp(tt/.36,0,1),ge=ease(gk),al=outT>0?1-clamp(outT/.05,0,1):1,im=sIceShell(h.v);
    // 얼어붙는 순간 발치에서 눈가루가 한 번 피어오름
    if(tt<.42){c.globalCompositeOperation='source-over';img(c,sSnow(h.v%2,1),e.x,feet-er*.3,Rw*(.7+.9*tt/.42),(1-tt/.42)*.42,h.v)}
    if(al>0){
      // 발밑에 성에가 번지고, 몸이 희푸르게 질림
      c.globalCompositeOperation='lighter';img(c,sHoar(),e.x,feet,Rw*1.5*ge,.4*al,h.v*2,.6);glow(c,'#5fb0ff',e.x,cy,Rh*1.3,.16*al*ge);
      // 얼음이 발치에서 위로 차오름(한꺼번에 튀어나오지 않음)
      const top=cy+Rh-2*Rh*ge;c.save();c.beginPath();c.rect(e.x-Rw*1.3,top,Rw*2.6,2*Rh*ge+2);c.clip();c.globalCompositeOperation='source-over';img(c,sSoft('#cfe6ff'),e.x,cy,Math.max(Rw,Rh)*.85,.2*al);c.globalAlpha=al*.74;c.drawImage(im,e.x-Rw,cy-Rh,Rw*2,Rh*2);c.restore();c.globalAlpha=1;
      c.globalCompositeOperation='lighter';if(gk<1){glow(c,'#ffffff',e.x,top,Rw*.9,.7*(1-gk));glow(c,'#9fd8ff',e.x,top,Rw*1.5,.4*(1-gk))}
      // 다 얼고 나면 빛이 한 번 훑고 지나감
      const sw=(tt-.38)/.34;if(sw>0&&sw<1){c.save();c.beginPath();c.ellipse(e.x,cy,Rw*.8,Rh*.82,0,0,TAU);c.clip();const b0=e.x-Rw*1.6+Rw*3.2*sw;c.globalAlpha=.42*Math.sin(Math.PI*sw)*al;c.fillStyle='#ffffff';c.beginPath();c.moveTo(b0-Rw*.2,cy+Rh);c.lineTo(b0+Rw*.5,cy-Rh);c.lineTo(b0+Rw*.82,cy-Rh);c.lineTo(b0+Rw*.12,cy+Rh);c.closePath();c.fill();c.restore();c.globalAlpha=1}
      // 깨지기 직전 실금이 번짐
      const ck=clamp((outT+.24)/.2,0,1);if(ck>0){c.globalCompositeOperation='source-over';c.strokeStyle=rgba('#ffffff',.9*al);c.lineWidth=1.2;c.lineCap='round';c.lineJoin='round';c.beginPath();const nn=Math.min(3,1+Math.floor(ck*3));for(const L of h.cr){c.moveTo(e.x+L[0][0]*Rw,cy+L[0][1]*Rh);for(let i=1;i<=nn;i++)c.lineTo(e.x+L[i][0]*Rw,cy+L[i][1]*Rh)}c.stroke()}
      if(gk>=1&&Math.random()<.04)part({kind:'mist',x:e.x+rnd(-Rw,Rw)*.6,y:cy-Rh*.5,vx:rnd(-8,8),vy:rnd(-22,-8),life:rnd(.5,.9),color:'#cfe6ff',size:rnd(4,7),grow:8,drag:1})}
    // 풀릴 때: 얼음덩이가 조각으로 깨지며 눈가루가 흩어짐
    if(h.ch){c.globalCompositeOperation='source-over';if(outT<.5)img(c,sSnow(h.v%2,1),e.x,cy,Rw*(1+1.2*outT/.5),(1-outT/.5)*.5,h.v+1);drawShards(c,e.x,cy,h.shd,outT);drawChips(c,e.x,cy,h.ch,outT)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 얼음덩이 크기: 게임의 몬스터 몸 그림(종류별 실제 그림 범위, 반지름 단위)에 맞춤. [반폭, 반높이, 중심이 발 기준점보다 위로 올라간 정도, 발까지 내려간 정도]
const ICEBOX={normal:[1.55,2.45],runner:[2.1,2.6],tank:[1.6,1.95],ward:[1.3,2.2],shade:[1.55,2.45],elite:[1.45,2.05],boss:[1.45,1.8],final:[1.3,1.65]};
function iceBox(e){let ok=false;try{ok=typeof creatureAtlasReady==='function'&&creatureAtlasReady()}catch(_){ }if(!ok)return[1.45,1.45,0,.7];const b=ICEBOX[e.final&&e.type==='boss'?'final':e.type]||ICEBOX.normal;return[b[0],b[1],.85,.7]}
// ---- 서리 확산(다시 구성): 발밑에서 성에가 바닥을 타고 번져 나감 → 번지는 앞머리를 따라 눈가루가 밀려 나감 → 범위 안에 눈보라(낮게 떠도는 눈가루 구름과 바람에 휩쓸리는 눈)가 휘돎 → 성에가 걷힘. 빛살 무늬 바닥과 곧은 흰 줄은 쓰지 않음
R0.blizzard=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.6,0,1)),fade=q>.85?1-(q-.85)/.15:1;soft(c,'#040c1c',o.x,o.y,r*1.2*g,.4*fade);c.globalCompositeOperation='lighter';img(c,sHoar(),o.x,o.y,r*1.15*(.15+.85*g),.55*fade,o.seed%6);img(c,sHoar(),o.x,o.y,r*.8*(.15+.85*g),.32*fade,o.seed%6+2.1);if(g<1)glow(c,'#9fd8ff',o.x,o.y,r*1.1*g,.18*(1-g));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.blizzard=(c,o,q,age)=>{if(SK.pass==='g')return;const r=o.r,f=q<.1?q/.1:q>.82?1-(q-.82)/.18:1;
  if(!o.kit){const rand=srand(o.seed),cl=[];for(let i=0;i<N(o,[7,8,9,11]);i++)cl.push({a:rand()*TAU,d:.25+rand()*.7,sp:(.35+rand()*.5),r:r*(.24+rand()*.18),ph:rand(),v:i%2,cy:.3+rand()*.25});const tw=[];for(let i=0;i<12;i++){const a=rand()*TAU,d=Math.sqrt(rand())*.95;tw.push([Math.cos(a)*d,Math.sin(a)*d,rand()*TAU,3+rand()*3])}o.kit={cl,tw,burst:mkPuffs(rand,N(o,[9,10,12,14]),r,{d0:.12,d1:.98,r:.15,dl:.12,sw:.5})}}const K=o.kit;
  // 번지는 앞머리의 눈가루
  if(age<1)snowDust(c,o.x,o.y,K.burst,age,1.6,6,.4);
  // 낮게 떠도는 눈가루 구름: 한쪽으로 천천히 휘돌며 생겼다 흩어지기를 되풀이
  c.globalCompositeOperation='source-over';for(const q2 of K.cl){const u=(age*q2.cy+q2.ph)%1,ang=q2.a+age*q2.sp,dd=q2.d*r*(.9+.1*Math.sin(age*1.3+q2.ph*6)),x=o.x+Math.cos(ang)*dd,y=o.y+Math.sin(ang)*dd,al=Math.sin(Math.PI*u)*.2*f,l=u<.4?0:u<.7?1:2;img(c,sSnow(q2.v,l),x,y,q2.r*(.8+.5*u),al,q2.ph*6+age*.25)}
  // 바람에 휩쓸리는 눈: 둥근 알갱이가 소용돌이 방향으로 날림(곧은 줄 대신)
  const rate=N(o,[2,3,3,4]);for(let i=0;i<rate;i++)if(Math.random()<f){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random()),ta=a+Math.PI/2,sp=rnd(110,230);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(ta)*sp+Math.cos(a)*30,vy:Math.sin(ta)*sp+Math.sin(a)*30-12,life:rnd(.35,.7),color:Math.random()<.6?'#ffffff':'#cfe9ff',size:rnd(.9,2.1),drag:.8})}
  // 성에 위의 잔 반짝임
  c.globalCompositeOperation='lighter';for(const w of K.tw){const k=Math.sin(age*4+w[2]);if(k>.75)glow(c,'#ffffff',o.x+w[0]*r,o.y+w[1]*r,w[3]*(k-.75)*4,(k-.75)*3*f)}
  glow(c,'#8fdcff',o.x,o.y,r*1.05,.06*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 물보라: 눈가루보다 결이 잘고 푸른 기가 도는 흰 물안개. 성긴 정도 3단계
function sSpray(v,l){const thr=[.12,.32,.52][l];return tex('spray_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.6+v*4.1,w*2.6+1.7,2)-.5)*.6,wy=y+(fbm(u*2.6+7.3,w*2.6+v*3.2,2)-.5)*.6,d=Math.hypot(wx,wy),n=fbm(u*4.2+v*6.3,w*4.2+v*2.1,4),f=fbm(u*13+v*1.7,w*13+2.3,3);let a=clamp(((1-d)*1.2+(n-.5)*1.4+(f-.5)*.7-thr)*2.2,0,1);a=a*a*(3-2*a)*clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const lit=clamp(.5+(n-.5)*1.2+(f-.5)*.7-(x+y)*.14,0,1);o[0]=120+lit*130;o[1]=190+lit*62;o[2]=236+lit*19;o[3]=a*.9})}
// ---- 수압 붕괴(다시 구성): 바닥이 깊은 물빛으로 물듦 → 물안개와 물방울이 소용돌이치며 한 점으로 빨려 듦 → 눌린 점이 번쩍 → 물기둥이 물보라 덩어리로 솟구침, 물방울이 포물선으로 튀고 바닥으로 물보라가 번짐 → 기둥이 주저앉으며 흩어지고 잔물결. 유리구슬 같은 구와 곧은 줄 다발은 쓰지 않음
function implodeKit(o){if(o.kit)return o.kit;const rand=srand(o.seed),r=o.r,sw=[];for(let i=0;i<N(o,[9,10,12,14]);i++)sw.push({a:rand()*TAU,d:.55+rand()*.75,r:r*(.2+rand()*.14),v:i%2,sp:5+rand()*3});const col=[];for(let i=0;i<N(o,[9,10,12,14]);i++)col.push({h:(i+1)/12,x:(rand()-.5)*.16,r:.3+rand()*.12,v:i%2,dl:rand()*.03,rot:rand()*TAU});return o.kit={sw,col,ring:mkPuffs(rand,N(o,[10,12,14,16]),r,{d0:.2,d1:1.3,r:.2,dl:.08,sw:.3}),tr:mkTrails(rand,N(o,[12,14,17,20]),r*3.1,{up:true,life:.75,spread:2.5,g:560}),tr2:mkTrails(rand,N(o,[6,7,9,11]),r*4.3,{up:true,life:.9,spread:1.1,g:560})}}
R0.implode=(c,o,q,age)=>{const r=o.r,K=implodeKit(o);if(age<IMT){const k=age/IMT;soft(c,'#03101c',o.x,o.y,r*(.8+.6*k),.6*k);c.globalCompositeOperation='lighter';glow(c,'#2f7fb8',o.x,o.y,r*(1.1-.5*k),.16*k);c.globalCompositeOperation='source-over';return}
  const t=age-IMT,u=t/(o.dur-IMT);if(t<.2)soft(c,'#02070d',o.x,o.y,r*1.9,.45*(1-t/.2));soft(c,'#04121e',o.x,o.y,r*(.8+.5*ease(Math.min(1,u*3))),.6*(1-easeIn(u)));
  // 바닥으로 번지는 물보라와 잔물결
  snowDust(c,o.x,o.y,K.ring,clamp(t/.8,0,1),1.5,0,.6,sSpray);c.globalCompositeOperation='lighter';for(let w=0;w<3;w++){const v=(t-w*.13)/.7;if(v>0&&v<1)band(c,o.x,o.y,r*(.3+1.4*(1-Math.pow(1-v,2))),r*.3,'#4aa6d8',.15*Math.pow(1-v,1.5),0)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.implode=(c,o,q,age)=>{const r=o.r,K=implodeKit(o);
  if(age<IMT){const k=age/IMT,al=Math.min(1,k*3);
    // 물안개가 소용돌이치며 오므라듦
    c.globalCompositeOperation='source-over';for(const w of K.sw){const d=r*w.d*(1.15-1.05*easeIn(k)),a=w.a+age*w.sp*(.6+k);img(c,sSpray(w.v,k>.7?0:1),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,w.r*(1.15-.6*k),.5*al,a)}
    for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.9,1.6),ta=a+Math.PI/2;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3+Math.cos(ta)*90,vy:-Math.sin(a)*d*3+Math.sin(ta)*90,life:.24,color:'#cfeaff',size:rnd(1,1.8),drag:.5})}
    c.globalCompositeOperation='lighter';glow(c,'#4aa6d8',o.x,o.y,r*(.9-.6*k),.3*k);if(k>.75)glow(c,'#ffffff',o.x,o.y,r*.3*(k-.75)/.25+4,.95*(k-.75)/.25);c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-IMT,H=N(o,[120,140,160,185]);
  if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,12,15,18]));hitStopFx(N(o,[30,45,60,75]));hitMarks(o.x,o.y,r,o.color);for(let i=0;i<N(o,[10,12,16,20]);i++){const a=rnd(0,TAU),v=rnd(40,170);part({kind:'drop',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-rnd(20,90),life:rnd(.4,.8),color:'#dff3ff',size:rnd(1,2),drag:1.6})}}
  // 물기둥: 물보라 덩어리들이 솟구쳤다가 주저앉으며 성기게 흩어짐
  const rise=t<.16?1-Math.pow(1-t/.16,3):1-.3*clamp((t-.3)/.5,0,1),fall=clamp((t-.32)/.5,0,1),al=1-fall;
  c.globalCompositeOperation='lighter';if(al>0)img(c,sGlow('#4aa6d8'),o.x,o.y-H*.45*rise,r*.5,.35*al,0,2.6*rise+.2);
  c.globalCompositeOperation='source-over';if(al>0)for(const b of K.col){const tt=t-b.dl;if(tt<=0)continue;const y=o.y-H*b.h*rise+fall*fall*30*b.h,x=o.x+b.x*r*(1+fall*2.5*b.h),rr=r*b.r*(1.25-.55*b.h)*(1+.5*fall),l=fall<.3?0:fall<.65?1:2;img(c,sSpray(b.v,l),x,y,rr,.85*al,b.rot+t*.6,1.35)}
  // 번쩍임과 튀는 물방울
  c.globalCompositeOperation='lighter';if(t<.2){const k=t/.2;glow(c,'#ffffff',o.x,o.y,r*(.5+.5*k),(1-k)*.95);glow(c,'#4aa6d8',o.x,o.y,r*(1.3+.7*k),(1-k)*.5)}
  drawTrails(c,o.x,o.y,K.tr,t,'#8fd0ff');drawTrails(c,o.x,o.y-H*.5*rise,K.tr2,t-.05,'#bfe6ff');
  // 무너진 기둥이 비처럼 떨어짐
  if(t>.3&&t<.8&&Math.random()<.7)part({kind:'drop',x:o.x+rnd(-r,r)*.6,y:o.y-rnd(.2,.9)*H,vx:rnd(-20,20),vy:rnd(120,220),life:rnd(.25,.45),color:'#cfeaff',size:rnd(1,1.7),drag:.3});
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 불덩이와 그을음 연기 그림(눈가루와 같은 방식으로 구움). 불덩이는 짙을수록 희고 노랗고 가장자리는 붉음, 연기는 어둡게
function sFlameP(v,l){const thr=[.08,.3,.52][l];return tex('flamep2_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.4+v*4.7,w*2.4+2.9,2)-.5)*.6,wy=y+(fbm(u*2.4+8.1,w*2.4+v*3.6,2)-.5)*.6,d=Math.hypot(wx,wy),n=fbm(u*3.6+v*6.9,w*3.6+v*2.7,4),f=fbm(u*10+v*1.9,w*10+3.1,3);let a=clamp(((1-d)*1.3+(n-.5)*1.3+(f-.5)*.5-thr)*1.9,0,1);a*=clamp((1-d)*4,0,1);const h=a*a*a;o[0]=255;o[1]=60+h*170;o[2]=14+h*h*150;o[3]=a*(l?.8:.95)})}
function sSoot(v,l){const thr=[.1,.3,.5][l];return tex('soot_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.2+v*5.1,w*2.2+3.7,2)-.5)*.5,wy=y+(fbm(u*2.2+9.3,w*2.2+v*4.2,2)-.5)*.5,d=Math.hypot(wx,wy),n=fbm(u*3.2+v*7.3,w*3.2+v*3.1,4),f=fbm(u*9+v*2.7,w*9+1.3,3);let a=clamp(((1-d)*1.25+(n-.5)*1.25+(f-.5)*.45-thr)*2.1,0,1);a=a*a*(3-2*a)*clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const lit=clamp(.5+(n-.5)*1.1+(f-.5)*.5-(x+y)*.16,0,1);o[0]=34+lit*70;o[1]=28+lit*58;o[2]=30+lit*54;o[3]=a*.85})}
// ---- 불 폭발 한 번(부품을 이어 붙임): 흰 섬광 → 불덩이가 부풀며 붉어짐 → 충격의 띠 → 불티가 포물선으로 튐 → 그을음 연기가 위로 피어오르며 흩어짐 → 바닥의 그을음
R0.fireblast=(c,o,q,age)=>{const r=o.r,f=1-easeIn(q);soft(c,'#0c0605',o.x,o.y,r*(.8+.5*ease(Math.min(1,q*4))),.6*f);c.globalCompositeOperation='lighter';glow(c,'#ff5a1a',o.x,o.y,r*1.3,.3*Math.pow(1-q,3));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.fireblast=(c,o,q,age)=>{const r=o.r,big=o.big;if(!o.kit){const rand=srand(o.seed);o.kit={fire:mkPuffs(rand,big?10:6,r,{d0:.08,d1:.78,r:.3,dl:.06,sw:.3}),smoke:mkPuffs(rand,big?9:5,r,{d0:.15,d1:1.05,r:.32,dl:.15,sw:.4}),tr:mkTrails(rand,big?14:6,r*(big?4.4:3.8),{up:true,life:big?.65:.5,spread:3,g:480})};
    if(big){shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[24,32,40,50]))}else shake=Math.max(shake,3.5);
    for(let i=0;i<(big?14:6);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.25,.5),color:Math.random()<.5?'#ffd27a':'#ff8a3a',size:rnd(1,1.8),drag:1.6})}}
  const K=o.kit,t=age;
  snowDust(c,o.x,o.y,K.smoke,clamp((t-.06)/(o.dur-.06),0,1),1.75,big?34:22,.6,sSoot);
  snowDust(c,o.x,o.y,K.fire,clamp(t/(big?.5:.4),0,1),1.7,big?14:8,1,sFlameP,'lighter');
  c.globalCompositeOperation='lighter';if(t<.22){const k=t/.22;glow(c,'#ffffff',o.x,o.y,r*(.55+.5*k),(1-k)*.95);glow(c,'#ffb14a',o.x,o.y,r*(1.2+.6*k),(1-k)*.7);glow(c,'#ff5a1a',o.x,o.y,r*(1.9+.8*k),(1-k)*.4)}
  if(t<.3){const k=t/.3;band(c,o.x,o.y,r*(.3+1.25*ease(k)),r*.22,'#ffb14a',.35*(1-k),0)}
  drawTrails(c,o.x,o.y,K.tr,t,'#ffa23a');c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 분열 폭탄의 작은 폭탄: 불꼬리를 끌고 높이 튀어 올랐다 떨어짐
R.bomblet=(c,o,q)=>{const hgt=N(o,[34,40,46,54]),x=o.x+(o.x2-o.x)*q,y=o.y+(o.y2-o.y)*q-Math.sin(q*Math.PI)*hgt;c.globalCompositeOperation='lighter';for(let i=1;i<=4;i++){const qq=Math.max(0,q-i*.05),tx=o.x+(o.x2-o.x)*qq,ty=o.y+(o.y2-o.y)*qq-Math.sin(qq*Math.PI)*hgt;glow(c,'#ff7a2a',tx,ty,8-i*1.2,.4/i)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#2a1c18';c.beginPath();c.arc(x,y,4.6,0,TAU);c.fill();c.globalCompositeOperation='lighter';glow(c,'#ff7a2a',x,y,14,.9);glow(c,'#fff4d6',x-1,y-2,5,.95*(.6+.4*Math.sin(q*50)));
  for(let i=0;i<2;i++)part({kind:i?'spark':'fire',x,y,vx:rnd(-20,20),vy:rnd(-20,20),life:rnd(.14,.26),color:'#ffb14a',size:i?1.1:2.4,grow:4,drag:2});c.globalCompositeOperation='source-over'};
// ---- 전도 확장(다시 구성): 굵은 번개가 가지를 치며 적에게 꽂힘 → 꽂힌 자리에서 번쩍, 전류 고리가 퍼지고 주변 적들에게 잔 번개가 갈라져 닿음 → 자리에 잔 전기가 지직거림. 사슬이 끝나면 전체 사슬을 따라 전류가 한 번 되돌아 흐름(chainflash)
function bolt3(c,pts,col,al,K){for(const[w,cl,a]of[[9*K,col,.22],[4*K,col,.6],[1.6*K,'#fffbe6',.95]]){c.globalAlpha=1;c.strokeStyle=rgba(cl,a*al);c.lineWidth=w;strokePath(c,pts)}}
R0.conduct=(c,o,q,age)=>{soft(c,'#07060c',o.x2,o.y2,o.r*.75,.5*(1-easeIn(q)));c.globalCompositeOperation='lighter';glow(c,o.color,o.x2,o.y2,o.r*1.1,.22*Math.pow(1-q,2));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.conduct=(c,o,q,age)=>{c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';const K=N(o,[.85,1,1.15,1.3]),tick=Math.floor(age/.03),x2=o.x2,y2=o.y2,r=o.r;
  if(!o.init){o.init=true;shake=Math.max(shake,2.6);sparks(x2,y2,'#fffbe6',N(o,[6,8,10,12]),260,{life:.8,size:1.4});sparks(x2,y2,o.color,4,150,{life:1,size:1.2})}
  // 꽂히는 굵은 번개와 곁가지
  if(age<.17){const al=1-Math.pow(age/.17,2),pts=boltPath(o.x,o.y,x2,y2,o.seed+tick*13,.13);bolt3(c,pts,o.color,al,K);const rand=srand(o.seed+tick*7);for(let b=0;b<2;b++){const pi=pts[2+Math.floor(rand()*(pts.length-4))],a=Math.atan2(y2-o.y,x2-o.x)+(rand()<.5?1:-1)*(.5+rand()*.7),l=(26+rand()*34)*K;c.globalAlpha=1;c.strokeStyle=rgba('#fffbe6',.8*al);c.lineWidth=1.1*K;strokePath(c,boltPath(pi[0],pi[1],pi[0]+Math.cos(a)*l,pi[1]+Math.sin(a)*l,o.seed+b+tick*5,.22))}}
  // 꽂힌 자리의 섬광과 퍼지는 전류 고리
  if(age<.16){const k=age/.16;glow(c,'#ffffff',x2,y2,r*(.35+.4*k),(1-k)*.95);glow(c,o.color,x2,y2,r*(.9+.6*k),(1-k)*.55)}
  const e=1-Math.pow(1-q,2.2);elecRing(c,{x:x2,y:y2},r*(.18+.95*e),Math.pow(1-q,1.2),o.seed+tick*31,K,o.color,'#fffbe6');if(q>.12)elecRing(c,{x:x2,y:y2},r*(.1+.6*e),Math.pow(1-q,1.6)*.7,o.seed+tick*17+5,K*.8,o.color,'#fffbe6');
  // 주변 적에게 갈라져 닿는 잔 번개
  if(o.tg&&age>.03&&age<.24){const al=1-(age-.03)/.21;for(let i=0;i<o.tg.length;i++){const g=o.tg[i];c.globalAlpha=1;c.strokeStyle=rgba(o.color,.5*al);c.lineWidth=3*K;const pts=boltPath(x2,y2,g[0],g[1],o.seed+i*9+tick*11,.2);strokePath(c,pts);c.strokeStyle=rgba('#fffbe6',.95*al);c.lineWidth=1.1*K;strokePath(c,pts);glow(c,'#ffffff',g[0],g[1],9*K,.8*al);glow(c,o.color,g[0],g[1],18*K,.4*al)}}
  // 남은 전기가 지직거림
  if(age>.12){const rand=srand(o.seed+tick*3),al=(1-q)*.9;for(let i=0;i<3;i++){const a=rand()*TAU,d=r*(.15+rand()*.5),a2=a+(rand()-.5)*2,l=10+rand()*16;c.globalAlpha=1;c.strokeStyle=rgba('#fffbe6',al);c.lineWidth=1;const sx=x2+Math.cos(a)*d,sy=y2+Math.sin(a)*d;strokePath(c,boltPath(sx,sy,sx+Math.cos(a2)*l,sy+Math.sin(a2)*l,o.seed+i+tick,.3))}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.chainflash=(c,o,q,age)=>{const P=o.pts;if(!P||P.length<2)return;c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';const K=N(o,[.85,1,1.15,1.3]),tick=Math.floor(age/.03),al=Math.pow(1-q,1.4);let all=[];for(let i=0;i<P.length-1;i++){const seg=boltPath(P[i][0],P[i][1],P[i+1][0],P[i+1][1],o.seed+i*7+tick*13,.09);all=all.concat(i?seg.slice(1):seg)}bolt3(c,all,o.color,al*.9,K*1.15);
  // 끝에서 처음으로 되돌아 흐르는 밝은 전류
  const u=1-Math.min(1,age/(o.dur*.7)),fi=u*(all.length-1),i0=Math.floor(fi),fr=fi-i0,a=all[i0],b=all[Math.min(all.length-1,i0+1)],hx=a[0]+(b[0]-a[0])*fr,hy=a[1]+(b[1]-a[1])*fr;glow(c,'#ffffff',hx,hy,16*K,.95*al);glow(c,o.color,hx,hy,34*K,.6*al);
  for(const pt of P.slice(1)){glow(c,'#ffffff',pt[0],pt[1],10*K,.6*al)}if(!o.init){o.init=true;shake=Math.max(shake,4);for(const pt of P.slice(1))sparks(pt[0],pt[1],'#fffbe6',3,200,{life:.7,size:1.3})}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 정밀 사격의 한 발(shot): 총구 섬광 → 빠르게 날아가는 예광탄(머무는 광선이 아님) → 맞는 순간의 섬광, 사방으로 뻗는 짧은 빛살, 진행 방향으로 튀는 불티, 작은 충격 고리. kind: 'rapid'(연발), 'ric'(도탄: 튕길 때마다 노란 불티와 핑 소리 같은 고리), 'snipe'(저격: 굵은 탄, 지나간 자리에 공기 고리, 큰 착탄과 먼지, 화면 멈춤)
R0.shot=(c,o,q,age)=>{if(o.kind!=='snipe')return;const tv=.05;if(age<tv)return;const u=(age-tv)/(o.dur-tv);soft(c,'#07060c',o.x2,o.y2,46,.5*(1-easeIn(u)))};
R.shot=(c,o,q,age)=>{c.globalCompositeOperation='lighter';c.lineCap='round';const sn=o.kind==='snipe',ric=o.kind==='ric',dx=o.x2-o.x,dy=o.y2-o.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,ang=Math.atan2(dy,dx),tv=sn?.05:.06,K=sn?N(o,[1,1.1,1.25,1.4]):1,col=o.color,W=sn?2.8*K:2.3;
  // 총구 섬광(도탄이 튕긴 뒤에는 없음)
  if(o.muz!==false&&age<.075){const k=age/.075,a=1-k;c.save();c.translate(o.x+ux*13,o.y+uy*13);c.rotate(ang);c.save();c.scale(sn?3.4:2.6,.5);glow(c,'#fff6d8',sn?10:7,0,sn?20:13,a);c.restore();c.save();c.scale(.42,sn?2.2:1.7);glow(c,'#ffd27a',0,0,sn?16:11,a*.8);c.restore();glow(c,'#ffffff',0,0,sn?12:8,a);c.restore()}
  // 예광탄
  const hd=Math.min(1,age/tv)*l,tail=Math.max(0,hd-l*(sn?.85:.45));if(age<tv+.02){const g=c.createLinearGradient(o.x+ux*tail,o.y+uy*tail,o.x+ux*hd,o.y+uy*hd);g.addColorStop(0,rgba(col,0));g.addColorStop(1,rgba(col,.75));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=W*3.2;c.beginPath();c.moveTo(o.x+ux*tail,o.y+uy*tail);c.lineTo(o.x+ux*hd,o.y+uy*hd);c.stroke();const g2=c.createLinearGradient(o.x+ux*tail,o.y+uy*tail,o.x+ux*hd,o.y+uy*hd);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(1,'rgba(255,255,255,1)');c.strokeStyle=g2;c.lineWidth=W;c.stroke();glow(c,'#ffffff',o.x+ux*hd,o.y+uy*hd,W*3.2,1)}
  // 지나간 자리의 옅은 빛줄기
  {const la=sn?.14:.12,k=clamp((age-tv)/la,0,1);if(age>=tv*.5&&k<1){c.globalAlpha=1;c.strokeStyle=rgba(sn?'#ffffff':col,(sn?.45:.28)*(1-k));c.lineWidth=(sn?1.3:W*1.1)*(1-k*.6);c.beginPath();c.moveTo(o.x+ux*14,o.y+uy*14);c.lineTo(o.x2,o.y2);c.stroke()}}
  if(age<tv){c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  // 착탄
  const t=age-tv,R=sn?34*K:ric?16:14;
  if(!o.hit){o.hit=true;const sc=ric?'#ffe08a':mix(col,'#ffffff',.55);sparks(o.x2,o.y2,sc,sn?14:6,sn?420:300,{dir:ang,spread:1.15,life:sn?1:.75,size:sn?1.8:1.4,drag:3});sparks(o.x2,o.y2,'#ffffff',sn?6:3,sn?260:190,{dir:ang+Math.PI,spread:2.2,life:.6,size:1.2});
    if(sn){hitStopFx(N(o,[40,48,56,66]));o.dust=mkPuffs(srand(o.seed),6,40*K,{d0:.1,d1:.95,r:.34});sparks(o.x2+ux*18,o.y2+uy*18,'#ffffff',10,520,{dir:ang,spread:.5,life:.9,size:1.6,drag:3.4});for(let i=0;i<4;i++){const f=.2+.2*i;part({kind:'smoke',add:false,x:o.x+dx*f,y:o.y+dy*f,vx:rnd(-8,8),vy:rnd(-16,-4),life:rnd(.3,.5),color:'#8f9aa8',size:2.5,grow:7,drag:1.2})}}else shake=Math.max(shake,ric?2.4:2);
    o.rays=[];const rand=srand(o.seed+3);for(let i=0;i<(sn?9:6);i++)o.rays.push([rand()*TAU,.55+rand()*.7])}
  if(o.dust)snowDust(c,o.x2,o.y2,o.dust,clamp(t/.5,0,1),1.5,8,.4,sSoot);c.globalCompositeOperation='lighter';
  // 저격: 과녁을 꿰뚫고 뒤로 빠져나가는 짧은 빛살
  if(sn&&t<.12){const k=t/.12,l0=20*K,l1=(60+70*ease(k))*K,g=c.createLinearGradient(o.x2+ux*l0,o.y2+uy*l0,o.x2+ux*l1,o.y2+uy*l1);g.addColorStop(0,rgba('#ffffff',.95*(1-k)));g.addColorStop(1,rgba(col,0));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=3*(1-k)+.8;c.beginPath();c.moveTo(o.x2+ux*l0,o.y2+uy*l0);c.lineTo(o.x2+ux*l1,o.y2+uy*l1);c.stroke()}
  if(t<.13){const k=t/.13;glow(c,'#ffffff',o.x2,o.y2,R*(.7+.5*k),(1-k)*1);glow(c,ric?'#ffd27a':col,o.x2,o.y2,R*(1.5+.8*k),(1-k)*.6)}
  if(t<.1&&o.rays){const k=t/.1;c.globalAlpha=1;c.strokeStyle=rgba('#ffffff',(1-k)*.95);c.lineWidth=sn?2:1.4;c.beginPath();for(const y of o.rays){const r0=R*(.35+.5*k),r1=R*(.9+1.5*k)*y[1];c.moveTo(o.x2+Math.cos(y[0])*r0,o.y2+Math.sin(y[0])*r0);c.lineTo(o.x2+Math.cos(y[0])*r1,o.y2+Math.sin(y[0])*r1)}c.stroke()}
  {const la=sn?.3:.2;if(t<la){const k=t/la;band(c,o.x2,o.y2,R*(.5+(sn?2:1.5)*ease(k)),R*.3,ric?'#ffd27a':col,.4*(1-k),0)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 3차 묶음: 차원 검격, 중력구체, 방패 충격의 진화 갈래 =================
// 베기 자국 그림(초승달): 바깥 날은 희고 날카롭고, 안쪽으로 결을 따라 옅어짐. 색만 바꿔 여러 스킬이 씀
function sSlash(key,R,G,B,span=1.3){return tex('slash_'+key+span,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(ta>=1)return;const ro=.94-.05*ta*ta,th=.24*(1-Math.pow(ta,1.7))+.005,v=(r-(ro-th))/th;if(v<0||v>1.06)return;const edge=v>1?1-(v-1)/.06:1,b=Math.pow(v,2.4),st=.6+.75*fbm(a*7+3,r*16,3),wh=Math.pow(Math.min(1,v),6);o[0]=R+(255-R)*wh;o[1]=G+(255-G)*wh;o[2]=B+(255-B)*wh;o[3]=clamp(b*st,0,1)*edge*(1-Math.pow(ta,4))})}
const SL_V=()=>sSlash('violet',176,120,255),SL_S=()=>sSlash('steel',150,190,230),SL_W=()=>sSlash('white',225,235,255),SL_V2=()=>sSlash('violet',176,120,255,.78),SL_S2=()=>sSlash('steel',150,190,230,.78),SL_W2=()=>sSlash('white',225,235,255,.78);
function drawSlash(c,spr,x,y,R,ang,k,al,ghost=2,dir=1,sq=1){al*=SK.am;if(al<=.02)return;c.globalCompositeOperation='lighter';for(let g=ghost;g>=0;g--){const kk=clamp(k-g*.14,0,1);if(kk<=0)continue;c.save();c.translate(x,y);c.rotate(ang-dir*(1-ease(kk))*1.15);if(dir<0)c.scale(1,-1);if(sq!==1)c.scale(sq,1);c.globalAlpha=clamp(al*(g?.3/g:1),0,1);c.drawImage(spr,-R,-R,R*2,R*2);c.restore()}c.globalAlpha=1}
// 흙먼지(그을음보다 밝은 회색). 베기와 충격이 일으키는 먼지에 씀
function sDust(v,l){const thr=[.1,.3,.5][l];return tex('dust_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.2+v*3.1,w*2.2+1.7,2)-.5)*.5,wy=y+(fbm(u*2.2+6.3,w*2.2+v*2.2,2)-.5)*.5,d=Math.hypot(wx,wy),n=fbm(u*3.2+v*5.3,w*3.2+v*1.1,4),f=fbm(u*9+v*2.2,w*9+4.3,3);let a=clamp(((1-d)*1.25+(n-.5)*1.25+(f-.5)*.45-thr)*2.1,0,1);a=a*a*(3-2*a)*clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const lit=clamp(.5+(n-.5)*1.1+(f-.5)*.5-(x+y)*.16,0,1);o[0]=96+lit*90;o[1]=92+lit*88;o[2]=104+lit*92;o[3]=a*.8})}
// ---- 섬멸 검격: 숨을 고르며 칼끝에 빛이 맺힘 → 앞을 크게 한 번 가름(큰 초승달) → 베인 자리를 따라 흰 금이 한 줄 → 금이 벌어지며 터지고 먼지가 일어남 → 바닥의 칼자국
const SVT=.12;
R0.sever=(c,o,q,age)=>{if(age<SVT)return;const t=age-SVT,u=t/(o.dur-SVT),ca=Math.cos(o.ang),sa=Math.sin(o.ang),d=o.r*.62;c.save();c.translate(o.x+ca*d,o.y+sa*d);c.rotate(o.ang+Math.PI/2);c.scale(1,.1);soft(c,'#050308',0,0,o.r*1.05,.75*(1-easeIn(u)));c.restore();c.globalAlpha=1};
R.sever=(c,o,q,age)=>{const r=o.r,ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]);c.lineCap='round';
  if(age<SVT){const k=age/SVT;c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x+ca*14,o.y+sa*14,(4+10*k)*K,.4+.6*k);glow(c,o.color,o.x+ca*14,o.y+sa*14,(26-8*k)*K,.5*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(30,60);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*7,vy:-Math.sin(a)*d*7,life:.11,color:(o.hl2||'#e7d6ff'),size:1.2,drag:.5})}c.globalCompositeOperation='source-over';return}
  const t=age-SVT;if(!o.init){o.init=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[36,44,52,62]));hitMarks(o.x,o.y,r,o.color,8);o.dust=mkPuffs(srand(o.seed),N(o,[7,8,9,11]),r*.55,{d0:.2,d1:1.1,r:.3,sw:.2});const d=r*.62;for(let i=0;i<N(o,[10,12,14,18]);i++){const w=rnd(-1,1)*r*.9,a=o.ang+rnd(-.5,.5),v=rnd(120,380);part({kind:'spark',x:o.x+ca*d-sa*w,y:o.y+sa*d+ca*w,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':(o.hl||'#d9b8ff'),size:rnd(1,1.8),drag:2.6})}}
  // 큰 초승달 한 번
  drawSlash(c,o.ice?sSlash('ice',80,185,255):SL_V(),o.x,o.y,r*1.02,o.ang,clamp(t/.09,0,1),1-easeIn(clamp((t-.1)/.2,0,1)),2);if(t<.2)drawSlash(c,SL_W(),o.x,o.y,r*.96,o.ang,clamp(t/.07,0,1),(1-t/.2)*.8,0);
  // 베인 자리의 흰 금: 한 줄로 번쩍였다가 위아래로 벌어지며 사라짐
  {const d=r*.62,cx=o.x+ca*d,cy=o.y+sa*d,L=r*1.02*clamp(t/.05,0,1),k=clamp((t-.06)/.22,0,1),gap=10*K*ease(k);c.globalCompositeOperation='lighter';if(k<1)for(const sg of[-1,1]){const ox=ca*gap*sg*.5,oy=sa*gap*sg*.5;c.globalAlpha=1;c.strokeStyle=rgba(o.color,.5*(1-k));c.lineWidth=6*K*(1-k)+1;c.beginPath();c.moveTo(cx-sa*L+ox,cy+ca*L+oy);c.lineTo(cx+sa*L+ox,cy-ca*L+oy);c.stroke();c.strokeStyle=rgba('#ffffff',1-k);c.lineWidth=1.8*K*(1-k)+.4;c.stroke()}
    if(t<.14){const f=1-t/.14;glow(c,'#ffffff',cx,cy,r*.5,f*.7);glow(c,o.color,cx,cy,r*.95,f*.4)}
    if(o.dust)snowDust(c,cx,cy,o.dust,clamp((t-.04)/.7,0,1),1.5,8,.5,sDust)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 차원 검격: 칼끝으로 허공을 그음 → 그은 자리가 찢어져 틈이 벌어짐(검은 속, 빛나는 가장자리) → 틈이 주변의 먼지와 빛을 빨아들임 → 틈이 탁 닫히며 그 줄을 따라 터짐
function riftPath(c,o,w,jit){const L=o.len,n=14,ca=Math.cos(o.ang),sa=Math.sin(o.ang);c.beginPath();for(let s2=0;s2<2;s2++)for(let i=0;i<=n;i++){const u=s2?1-i/n:i/n,x=(u-.5)*2*L,hw=w*Math.pow(Math.sin(Math.PI*u),.7)*(1+jit*(hsh(i+s2*31,o.seed%97)-.5))*(s2?-1:1),px=o.x+ca*x-sa*hw,py=o.y+sa*x+ca*hw;(i||s2)?c.lineTo(px,py):c.moveTo(px,py)}c.closePath()}
R0.riftold=(c,o,q,age)=>{const f=1-easeIn(q);c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.scale(1,.34);soft(c,(o.dk||'#050209'),0,0,o.len*1.15,.6*f);c.restore();c.globalAlpha=1};
R.riftold=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),ca=Math.cos(o.ang),sa=Math.sin(o.ang),H=o.hold,W0=(15+4*(o.t||1))*K;c.lineJoin='round';c.lineCap='round';
  if(!o.init){o.init=true;shake=Math.max(shake,4);for(let i=0;i<8;i++){const u=rnd(-1,1)*o.len,a=o.ang+Math.PI/2*(Math.random()<.5?1:-1)+rnd(-.5,.5),v=rnd(80,220);part({kind:'spark',x:o.x+ca*u,y:o.y+sa*u,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.4),color:'#e7d6ff',size:1.3,drag:3})}}
  // 허공을 긋는 칼자국
  if(age<.16){const k=age/.16;c.globalCompositeOperation='lighter';c.globalAlpha=1;const L=o.len*ease(clamp(age/.07,0,1));c.strokeStyle=rgba('#ffffff',1-k);c.lineWidth=2.4*K*(1-k)+.5;c.beginPath();c.moveTo(o.x-ca*L,o.y-sa*L);c.lineTo(o.x+ca*L,o.y+sa*L);c.stroke();drawSlash(c,SL_V(),o.x,o.y,o.len*.9,o.ang-Math.PI/2,clamp(age/.08,0,1),(1-k)*.8,1)}
  if(age<H+.07){const open=age<.16?easeOutBack(clamp((age-.04)/.12,0,1)):age<H?1+.08*Math.sin(age*18):1-easeIn((age-H)/.07),w=W0*Math.max(0,open);
    if(w>.6){c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#07020f';riftPath(c,o,w,.5);c.fill();
      // 틈 속의 먼 빛
      c.save();riftPath(c,o,w,.5);c.clip();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const u=(hsh(i,3)-.5)*2*o.len*.85,tw=.4+.6*Math.abs(Math.sin(age*5+i*2.1));glow(c,i%3?'#b48cff':'#ffffff',o.x+ca*u-sa*(hsh(i,5)-.5)*w,o.y+sa*u+ca*(hsh(i,5)-.5)*w,2.5+3*hsh(i,7),tw*.8)}glow(c,'#5a2ea8',o.x,o.y,o.len*.9,.25);c.restore();
      c.globalCompositeOperation='lighter';c.globalAlpha=1;c.strokeStyle=rgba(o.color,.45);c.lineWidth=5*K;riftPath(c,o,w,.5);c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.3*K;c.stroke()}
    // 빨려 드는 먼지와 빛
    if(age>.16&&age<H){for(let i=0;i<2;i++){const u=rnd(-1,1)*o.len*.9,sd=Math.random()<.5?1:-1,d=rnd(40,90)*K,px=o.x+ca*u-sa*d*sd,py=o.y+sa*u+ca*d*sd;part({kind:'mote',x:px,y:py,vx:sa*sd*d*4.5,vy:-ca*sd*d*4.5,life:.2,color:Math.random()<.5?'#e7d6ff':'#b48cff',size:rnd(1,1.7),drag:.6})}c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,o.len*.8,.1+.05*Math.sin(age*20))}}
  // 닫히며 터짐
  if(age>=H){const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[6,8,10,12]));hitStopFx(N(o,[28,36,44,54]));o.dust=[];for(let i=0;i<3;i++){const u=(i-1)*o.len*.6;o.dust.push([o.x+ca*u,o.y+sa*u,mkPuffs(srand(o.seed+i),5,o.len*.32,{d0:.15,d1:1,r:.34})])}o.tr=mkTrails(srand(o.seed+5),N(o,[8,10,12,14]),260,{up:true,life:.5,spread:3.2});for(let i=0;i<N(o,[10,12,16,20]);i++){const u=rnd(-1,1)*o.len,a=o.ang+Math.PI/2*(Math.random()<.5?1:-1)+rnd(-.7,.7),v=rnd(140,420);part({kind:'spark',x:o.x+ca*u,y:o.y+sa*u,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.5),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.6})}}
    for(const d of o.dust)snowDust(c,d[0],d[1],d[2],clamp(t/.6,0,1),1.5,8,.45,sDust);c.globalCompositeOperation='lighter';
    if(t<.2){const k=t/.2;c.globalAlpha=1;c.strokeStyle=rgba('#ffffff',1-k);c.lineWidth=(7*(1-k)+1)*K;c.beginPath();c.moveTo(o.x-ca*o.len*1.05,o.y-sa*o.len*1.05);c.lineTo(o.x+ca*o.len*1.05,o.y+sa*o.len*1.05);c.stroke();c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.scale(1,.42+.3*k);glow(c,'#ffffff',0,0,o.len*(.9+.3*k),(1-k)*.8);glow(c,o.color,0,0,o.len*(1.3+.4*k),(1-k)*.5);c.restore()}
    drawTrails(c,o.x,o.y,o.tr,t,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 잔영 검격: 벨 때마다 잔영이 반 박자 늦게 같은 자리를 다시 벰. 마지막은 두 줄이 엇갈리는 큰 베기
R.afterslash=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]),last=o.last;if(!o.init){o.init=true;if(last){shake=Math.max(shake,N(o,[5,6,8,10]));hitStopFx(N(o,[20,26,32,40]))}else shake=Math.max(shake,2.2);sparks(o.x+Math.cos(o.ang)*r*.8,o.y+Math.sin(o.ang)*r*.8,'#e7d6ff',last?8:3,260,{dir:o.ang,spread:1.6,life:.7,size:1.3})}
  const k=clamp(age/.07,0,1),f=1-easeIn(clamp((age-.07)/(o.dur-.07),0,1));const bx=o.x-Math.cos(o.ang)*r*.12,by=o.y-Math.sin(o.ang)*r*.12;drawSlash(c,SL_V2(),bx,by,r,o.ang,k,f,1,o.dir,.62);
  // 잔영: 색이 식은 같은 베기가 반 박자 늦게 따라옴
  if(age>.06){const a2=age-.06,k2=clamp(a2/.08,0,1),f2=1-easeIn(clamp((a2-.08)/(o.dur-.14),0,1));drawSlash(c,SL_S2(),bx-Math.cos(o.ang)*10,by-Math.sin(o.ang)*10,r*.93,o.ang-.14*o.dir,k2,f2*.6,1,o.dir,.62)}
  if(last){drawSlash(c,SL_W2(),o.x-Math.cos(o.ang+Math.PI*.55)*r*.12,o.y-Math.sin(o.ang+Math.PI*.55)*r*.12,r*1.1,o.ang+Math.PI*.55,k,f*.95,1,-o.dir,.62);if(age<.16){const g=1-age/.16;c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x,o.y,r*.5,g*.5);glow(c,o.color,o.x,o.y,r*1.1,g*.3)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 압축: 바닥이 어둡게 가라앉고 먼지가 소용돌이치며 한 점으로 끌려감 → 검은 점이 생기고 둘레로 빛이 휨 → 한 점으로 짓눌린 순간 번쩍 → 눌렸던 것이 터져 나가며 먼지와 돌 부스러기
const SGT=.5;
R0.singular=(c,o,q,age)=>{const r=o.r,k=clamp(age/SGT,0,1),f=1-easeIn(clamp((age-SGT)/(o.dur-SGT),0,1));soft(c,'#030207',o.x,o.y,r*(1.5-.5*k),.7*k*f);c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*1.2,.14*k*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.singular=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]);if(!o.kit){const rand=srand(o.seed),sw=[];for(let i=0;i<N(o,[10,12,14,16]);i++)sw.push({a:rand()*TAU,d:.6+rand()*.8,r:r*(.2+rand()*.14),v:i%2,sp:4+rand()*3});o.kit={sw,out:mkPuffs(rand,N(o,[8,9,10,12]),r,{d0:.1,d1:1.25,r:.26,sw:.5}),tr:mkTrails(rand,N(o,[10,12,14,18]),r*3.4,{up:true,life:.6,spread:3.6})}}const Kt=o.kit;
  if(age<SGT){const k=age/SGT,al=Math.min(1,k*3);c.globalCompositeOperation='source-over';for(const w of Kt.sw){const d=r*w.d*(1.2-1.12*easeIn(k)),a=w.a+age*w.sp*(.5+1.4*k);img(c,sDust(w.v,k>.65?0:1),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,w.r*(1.2-.75*k),.5*al,a)}
    // 검은 점과 둘레로 휘는 빛
    const cr=r*(.07+.2*k)*(1-.5*clamp((k-.8)/.2,0,1));c.globalCompositeOperation='lighter';band(c,o.x,o.y,cr*1.9,cr*.9,o.color,.5*al,0);band(c,o.x,o.y,cr*1.35,cr*.3,'#ffffff',.55*al,0);c.globalCompositeOperation='source-over';soft(c,'#000000',o.x,o.y,cr*1.5,1);soft(c,'#000000',o.x,o.y,cr*1.15,1);
    for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.8,1.5),ta=a+Math.PI/2;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*2.6+Math.cos(ta)*120,vy:-Math.sin(a)*d*2.6+Math.sin(ta)*120,life:.26,color:Math.random()<.6?'#d9d0ff':'#ffffff',size:rnd(1,1.7),drag:.5})}c.globalAlpha=1;return}
  const t=age-SGT;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,14,17]));hitStopFx(N(o,[40,50,60,72]));hitMarks(o.x,o.y,r,o.color);for(let i=0;i<N(o,[12,14,18,22]);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4.5);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.5),color:Math.random()<.5?'#ffffff':'#c9bcff',size:rnd(1,1.8),drag:2.2})}}
  snowDust(c,o.x,o.y,Kt.out,clamp(t/.65,0,1),1.6,10,.55,sDust);c.globalCompositeOperation='lighter';
  if(t<.16){const k=t/.16;glow(c,'#ffffff',o.x,o.y,r*(.25+.4*k),(1-k)*.85);glow(c,o.color,o.x,o.y,r*(.8+.7*k),(1-k)*.45)}
  for(let w=0;w<2;w++){const v=(t-w*.09)/.4;if(v>0&&v<1)band(c,o.x,o.y,r*(.2+1.35*(1-Math.pow(1-v,2.4))),r*.3,w?o.color:'#e9e2ff',.42*Math.pow(1-v,1.4),0)}
  drawTrails(c,o.x,o.y,Kt.tr,t,'#b9a8ff');c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 확장: 넓은 바닥에 소용돌이가 깔려 오래 돎. 먼지의 나선 팔이 천천히 감기고(바닥), 그 위로 돌 부스러기와 빛 알갱이가 궤도를 그리며 안쪽으로 감겨 듦
function sSpiral(){return tex('gspiral',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x);o[0]=150;o[1]=135;o[2]=235;o[3]=0;if(r>=1)return;const arm=Math.sin(a*3+Math.log(r+.04)*5.2),n=fbm(u*5+1,w*5+7,4),f=fbm(u*13,w*13+2,2);let al=clamp((arm*.5+.5)*1.15+(n-.5)*1.1-.55,0,1)*(.6+.8*f);al*=clamp((1-r)*3.2,0,1)*clamp(r*5,0,1);const lit=clamp(.3+n*.9,0,1);o[0]=96+lit*110;o[1]=84+lit*100;o[2]=170+lit*80;o[3]=al*.75})}
R0.maelstrom=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.5,0,1)),f=q>.86?1-(q-.86)/.14:1;soft(c,'#030207',o.x,o.y,r*1.2*g,.4*f);c.globalCompositeOperation='source-over';img(c,sSpiral(),o.x,o.y,r*1.08*(.3+.7*g),.5*f,-age*.9);c.globalCompositeOperation='lighter';img(c,sSpiral(),o.x,o.y,r*.72*(.3+.7*g),.2*f,-age*1.7+2);glow(c,o.color,o.x,o.y,r*.4,.08*f);c.globalCompositeOperation='source-over';soft(c,'#000000',o.x,o.y,r*.2*g,.85*f);c.globalAlpha=1};
R.maelstrom=(c,o,q,age)=>{const r=o.r,f=q<.08?q/.08:q>.86?1-(q-.86)/.14:1;if(!o.kit){const rand=srand(o.seed),ob=[];for(let i=0;i<N(o,[14,16,20,24]);i++)ob.push({a:rand()*TAU,ph:rand(),sp:.25+rand()*.2,s:1+rand()*1.8,w:rand()<.35});o.kit={ob,burst:mkPuffs(rand,N(o,[8,9,10,12]),r,{d0:.2,d1:1,r:.16,sw:.8})}}
  if(age<.9)snowDust(c,o.x,o.y,o.kit.burst,age/.9,1.6,4,.4,sDust);
  // 궤도를 돌며 안으로 감겨 드는 알갱이(끌려갈수록 빨라지고 밝아짐)
  c.globalCompositeOperation='lighter';for(const b of o.kit.ob){const u=(age*b.sp+b.ph)%1,d=r*(1.02-.9*u),a=b.a-age*(1.2+2.6*u),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d,al=Math.sin(Math.PI*Math.min(1,u*1.15))*f;glow(c,b.w?'#ffffff':o.color,x,y,b.s*(1.6+1.6*u),.75*al)}
  glow(c,'#ffffff',o.x,o.y,r*.07,.5*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 구속: 발밑이 어두워지며 적들이 붙들림(몸 주위로 돌 부스러기가 떠서 돎, 아래에서 위로 빛 알갱이가 떠오름) → 한순간 위로 들렸다가 → 한꺼번에 내리꽂히며 먼지와 충격
R0.prison=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.25,0,1)),f=1-easeIn(clamp((age-o.hold-.2)/(o.dur-o.hold-.2),0,1));soft(c,'#030207',o.x,o.y,r*1.2*g,.6*f);c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*1.1,.12*g*f);if(age>=o.hold){const v=(age-o.hold)/.4;if(v<1)band(c,o.x,o.y,r*(.3+.85*(1-Math.pow(1-v,2))),r*.28,o.color,.32*(1-v),0);c.globalCompositeOperation='source-over';for(const h of o.marks||[])if(v<1.6)soft(c,'#030207',h.e.x,h.e.y+(h.e.r||10)*.6,(h.e.r||10)*2.2,.5*(1-v/1.6));c.globalCompositeOperation='lighter'}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.prison=(c,o,q,age)=>{const r=o.r,H=o.hold,held=age<H;c.globalCompositeOperation='lighter';
  // 아래에서 위로 떠오르는 빛 알갱이(무게가 사라진 느낌)
  if(held&&Math.random()<.9){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random());part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:rnd(-6,6),vy:rnd(-70,-25),life:rnd(.4,.7),color:Math.random()<.6?'#c9bcff':'#ffffff',size:rnd(.9,1.6),drag:.4})}
  for(const h of o.marks||[]){const e=h.e;if(!(e.hp>0))continue;const er=e.r||10,bx=iceBox(e),cy=e.y-er*bx[2],Rw=er*bx[0],Rh=er*bx[1];
    if(held){const k=clamp(age/.2,0,1),lift=clamp((age-(H-.22))/.22,0,1);glow(c,o.color,e.x,cy-6*lift,Rh*1.25,.42*k);glow(c,'#ffffff',e.x,cy-Rh*.5,Rw*.5,.18*k*(.6+.4*Math.sin(age*14+h.ph)));c.save();c.translate(e.x,e.y+er*.7);c.scale(1,.34);glow(c,o.color,0,0,Rw*(1.5-.4*lift),.5*k);c.restore();
      // 몸 주위를 도는 돌 부스러기
      for(let i=0;i<3;i++){const a=age*(4+i)+h.ph+i*2.1,ox=Math.cos(a)*Rw*1.15,oy=Math.sin(a)*Rh*.38-Rh*.2*lift;c.globalCompositeOperation='source-over';c.globalAlpha=k*(Math.sin(a)>0?1:.45);c.fillStyle='#8f86b8';c.fillRect(e.x+ox-1.6,cy+oy-1.6,3.2,3.2);c.globalAlpha=1;c.globalCompositeOperation='lighter'}
      }
    else{const t=age-H;if(!h.dn){h.dn=true;h.dust=mkPuffs(srand(o.seed+(h.x|0)),5,er*2.2,{d0:.2,d1:1.1,r:.36});sparks(e.x,e.y+er*.6,'#e9e2ff',3,180,{dir:-Math.PI/2,spread:2.4,life:.6,size:1.2})}
      if(t<.12){const k=t/.12;c.globalAlpha=1;const g=c.createLinearGradient(e.x,cy-Rh-70,e.x,e.y);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba('#ffffff',.9*(1-k)));c.strokeStyle=g;c.lineWidth=Rw*.9*(1-k)+1;c.beginPath();c.moveTo(e.x,cy-Rh-70);c.lineTo(e.x,e.y);c.stroke();glow(c,'#ffffff',e.x,e.y+er*.5,Rw*1.4,(1-k)*.8)}
      snowDust(c,e.x,e.y+er*.6,h.dust,clamp(t/.5,0,1),1.5,5,.5,sDust);c.globalCompositeOperation='lighter'}}
  if(!held&&!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,15]));hitStopFx(N(o,[30,38,46,56]))}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 충격 방패: 방패를 당겼다가 앞으로 밀어붙임. 빛나는 방패 면이 앞으로 밀려 나가며 커지고, 뒤로 바람 줄기가 끌리고, 닿는 자리마다 먼지가 일어남. 바닥에는 밀린 자국
const CRSH=.1;
R0.crush=(c,o,q,age)=>{if(age<CRSH)return;const t=age-CRSH,u=t/(o.dur-CRSH),ca=Math.cos(o.ang),sa=Math.sin(o.ang),d=o.r*.55;c.save();c.translate(o.x+ca*d,o.y+sa*d);c.rotate(o.ang);c.scale(1,.72);soft(c,'#050608',0,0,o.r*.7,.5*(1-easeIn(u)));c.restore();c.globalAlpha=1};
R.crush=(c,o,q,age)=>{const r=o.r,ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]);c.lineCap='round';
  if(age<CRSH){const k=age/CRSH;c.globalCompositeOperation='lighter';c.save();c.translate(o.x+ca*(16-8*k),o.y+sa*(16-8*k));c.rotate(o.ang);c.scale(.5,1.6);glow(c,'#e6f1fb',0,0,(10+8*k)*K,.4+.5*k);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-CRSH,tv=.15,k=clamp(t/tv,0,1),e=1-Math.pow(1-k,2.2),d=r*(.12+.78*e),f=1-easeIn(clamp((t-tv)/.22,0,1));
  if(!o.init){o.init=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[30,38,46,56]));o.dust=[];for(let i=0;i<N(o,[4,5,5,6]);i++){const n=N(o,[4,5,5,6]),a=o.ang+((i+.5)/n-.5)*1.7;o.dust.push([Math.cos(a),Math.sin(a),mkPuffs(srand(o.seed+i),4,r*.3,{d0:.15,d1:1,r:.4})])}}
  // 밀려 나가는 방패 면
  drawSlash(c,SL_S(),o.x+ca*(d-r*(.42+.4*e)),o.y+sa*(d-r*(.42+.4*e)),r*(.45+.55*e),o.ang,1,f*.95,0);drawSlash(c,SL_W(),o.x+ca*(d-r*(.38+.36*e)),o.y+sa*(d-r*(.38+.36*e)),r*(.4+.5*e),o.ang,1,f*(1-k*.6)*.9,0);
  // 뒤로 끌리는 바람 줄기
  c.globalCompositeOperation='lighter';if(t<tv+.12){const al=1-clamp((t-tv)/.12,0,1);c.globalAlpha=1;for(let i=0;i<N(o,[7,8,9,11]);i++){const w=(hsh(i,o.seed%89)-.5)*r*1.3*(.3+.7*e),l=r*(.2+.3*hsh(i,5))*k,x1=o.x+ca*d-sa*w,y1=o.y+sa*d+ca*w;c.strokeStyle=rgba('#e6f1fb',.5*al*(1-Math.abs(w)/(r*.7)));c.lineWidth=1.2;c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-ca*l,y1-sa*l);c.stroke()}}
  if(t<.14){const g=1-t/.14;glow(c,'#ffffff',o.x+ca*20,o.y+sa*20,r*.3,g*.7)}
  // 닿은 자리의 먼지
  if(t>tv*.7)for(const q2 of o.dust)snowDust(c,o.x+q2[0]*r*.92,o.y+q2[1]*r*.92,q2[2],clamp((t-tv*.7)/.6,0,1),1.5,6,.45,sDust);
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 방호 진형: 방패 판들이 차례로 솟아 둘레를 에워쌈 → 판들이 한꺼번에 빛나며 바깥으로 밀어내는 물결(여러 번) → 판들이 흩어져 사라짐
function plate(c,x,y,a,w,h,al,hot){if(al<=.02)return;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.globalCompositeOperation='source-over';c.globalAlpha=al*.4;c.fillStyle='#1c2836';c.beginPath();c.moveTo(-w/2,h*.5);c.lineTo(-w*.42,-h*.38);c.lineTo(0,-h*.5);c.lineTo(w*.42,-h*.38);c.lineTo(w/2,h*.5);c.closePath();c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=al;c.fillStyle=rgba('#b1c6d7',.1+.4*hot);c.fill();c.strokeStyle=rgba('#e6f1fb',.5+.5*hot);c.lineWidth=1.1;c.lineJoin='round';c.stroke();c.fillStyle=rgba('#ffffff',.14+.5*hot);c.beginPath();c.moveTo(-w*.3,-h*.26);c.lineTo(-w*.08,-h*.36);c.lineTo(-w*.2,h*.3);c.closePath();c.fill();c.restore();c.globalAlpha=1}
R0.fortress=(c,o,q,age)=>{const r=o.r,f=1-easeIn(clamp((q-.8)/.2,0,1));soft(c,'#050608',o.x,o.y,r*.6,.45*f);c.globalCompositeOperation='lighter';for(let w=0;w<o.n;w++){const v=(age-.22-w*o.gap)/.42;if(v>0&&v<1)band(c,o.x,o.y,r*(.28+.8*(1-Math.pow(1-v,2))),r*.24,'#b1c6d7',.4*Math.pow(1-v,1.3),0)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.fortress=(c,o,q,age)=>{const r=o.r,np=N(o,[6,6,7,8]),pr=r*.4,end=o.dur-.3;if(!o.kit){o.kit={rot:(o.seed%100)/100*TAU,ws:[]};for(let w=0;w<o.n;w++)o.kit.ws.push(mkPuffs(srand(o.seed+w),N(o,[8,9,10,12]),r,{d0:.3,d1:1.02,r:.15,sw:.3}))}
  let hot=0;for(let w=0;w<o.n;w++){const v=(age-.22-w*o.gap)/.22;if(v>0&&v<1){hot=Math.max(hot,1-v);if(!o['w'+w]){o['w'+w]=1;shake=Math.max(shake,N(o,[4,5,6,8]));for(let i=0;i<np;i++){const a=o.kit.rot+i/np*TAU;sparks(o.x+Math.cos(a)*pr*1.2,o.y+Math.sin(a)*pr*1.2,'#e6f1fb',2,240,{dir:a,spread:.9,life:.6,size:1.2})}}}const u=(age-.22-w*o.gap)/.7;if(u>0&&u<1)snowDust(c,o.x,o.y,o.kit.ws[w],u,1.5,5,.4,sDust)}
  for(let i=0;i<np;i++){const a=o.kit.rot+i/np*TAU,ti=age-i*.025,up=easeOutBack(clamp(ti/.14,0,1)),out=clamp((age-end-i*.02)/.2,0,1),d=pr*(.6+.4*up)+hot*6+out*22;plate(c,o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,a,pr*.62,pr*.56*up,(1-out)*Math.min(1,ti*12),hot)}
  c.globalCompositeOperation='lighter';if(hot>0)glow(c,'#e6f1fb',o.x,o.y,r*.5,hot*.35);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 반격 전술: 방패를 세워 받아 냄(앞에서 불티가 튀고 빛이 방패로 빨려 듦) → 한 박자 뒤 크게 되받아침(둘레를 한 바퀴 쓸어 버리는 흰 베기, 충격, 먼지)
R0.revenge=(c,o,q,age)=>{if(age<o.hold)return;const u=(age-o.hold)/(o.dur-o.hold);soft(c,'#050608',o.x,o.y,o.r*.9,.5*(1-easeIn(u)));c.globalCompositeOperation='lighter';const v=(age-o.hold)/.4;if(v<1)band(c,o.x,o.y,o.r*(.3+.85*(1-Math.pow(1-v,2))),o.r*.34,'#b1c6d7',.22*(1-v),0);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.revenge=(c,o,q,age)=>{const r=o.r,H=o.hold,ca=Math.cos(o.ang),sa=Math.sin(o.ang);
  if(age<H){const k=age/H;plate(c,o.x+ca*18,o.y+sa*18,o.ang,30,34,Math.min(1,k*5),.3+.7*Math.abs(Math.sin(age*26)));c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',o.x+ca*18,o.y+sa*18,22+10*k,.3+.5*k);
    if(Math.random()<.9){const a=o.ang+rnd(-1.3,1.3),d=rnd(40,85);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#e6f1fb',size:1.2,drag:.5})}
    if(!o.g1){o.g1=true;sparks(o.x+ca*24,o.y+sa*24,'#ffffff',5,220,{dir:o.ang,spread:2.2,life:.5,size:1.2})}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,14]));hitStopFx(N(o,[34,42,50,60]));hitMarks(o.x,o.y,r,o.color,8);o.dust=mkPuffs(srand(o.seed),N(o,[9,10,12,14]),r,{d0:.3,d1:1.08,r:.2,sw:.9});for(let i=0;i<N(o,[12,14,18,22]);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4);part({kind:'spark',x:o.x+Math.cos(a)*r*.4,y:o.y+Math.sin(a)*r*.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.45),color:Math.random()<.5?'#ffffff':'#cfe0ee',size:rnd(1,1.7),drag:2.4})}}
  snowDust(c,o.x,o.y,o.dust,clamp(t/.65,0,1),1.5,7,.5,sDust);
  // 한 바퀴 도는 베기: 초승달 셋이 이어 돌며 원을 그림
  // 한 바퀴 도는 베기: 좁은 초승달 하나가 빠르게 한 바퀴 돌고, 지나간 자리에 잔상이 옅게 끌림(고리로 굳지 않음)
  {const sw=clamp(t/.2,0,1),a0=o.ang-.6+TAU*1.05*(1-Math.pow(1-sw,2)),f=1-easeIn(clamp((t-.16)/.14,0,1));for(let g=5;g>=0;g--){const ag=a0-g*.42*(1-sw*.5),al=f*(g?.5/g:1);if(sw<=0)continue;c.globalCompositeOperation='lighter';c.save();c.translate(o.x,o.y);c.rotate(ag);c.globalAlpha=clamp(al,0,1);const sp=g?SL_S2():SL_W2();c.drawImage(sp,-r,-r,r*2,r*2);c.restore()}c.globalAlpha=1}
  c.globalCompositeOperation='lighter';if(t<.16){const g=1-t/.16;glow(c,'#ffffff',o.x,o.y,r*.45,g*.7);glow(c,'#b1c6d7',o.x,o.y,r*1.05,g*.4)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 3차 묶음 다시 만들기 =================
// 차원 검격의 말투는 기본 스킬과 같음: 허공에 가는 금이 그어지고, 그 금이 벌어져 검은 틈이 됐다가 닫힘. 갈래는 여기에 살을 붙임
// 2026-12-07: 불꽃 참격(o.fire)용. sFlameV와 같은 모양, 색만 주황
function sFlameF(v,l){const thr=[.08,.3,.52][l];return tex('flamef_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.4+v*4.7,w*2.4+2.9,2)-.5)*.6,wy=y+(fbm(u*2.4+8.1,w*2.4+v*3.6,2)-.5)*.6,d=Math.hypot(wx,wy),n=fbm(u*3.6+v*6.9,w*3.6+v*2.7,4),f=fbm(u*10+v*1.9,w*10+3.1,3);let a=clamp(((1-d)*1.3+(n-.5)*1.3+(f-.5)*.5-thr)*1.9,0,1);a*=clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const h=a*a;o[0]=255;o[1]=90+h*160;o[2]=30+h*150;o[3]=a*(l?.75:.9)})}
function sFlameV(v,l){const thr=[.08,.3,.52][l];return tex('flamev_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.4+v*4.7,w*2.4+2.9,2)-.5)*.6,wy=y+(fbm(u*2.4+8.1,w*2.4+v*3.6,2)-.5)*.6,d=Math.hypot(wx,wy),n=fbm(u*3.6+v*6.9,w*3.6+v*2.7,4),f=fbm(u*10+v*1.9,w*10+3.1,3);let a=clamp(((1-d)*1.3+(n-.5)*1.3+(f-.5)*.5-thr)*1.9,0,1);a*=clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const h=a*a;o[0]=120+h*135;o[1]=60+h*190;o[2]=255;o[3]=a*(l?.75:.9)})}
// 깨진 공간의 조각(유리처럼 비치는 파편)
let GLASS=null;function sGlass(){if(GLASS)return GLASS;const cv=document.createElement('canvas');cv.width=44;cv.height=72;const g=cv.getContext('2d'),P=[[20,2],[40,26],[30,70],[6,50],[2,22]];const path=()=>{g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};const gr=g.createLinearGradient(0,0,44,72);gr.addColorStop(0,'rgba(245,238,255,.95)');gr.addColorStop(.45,'rgba(150,110,240,.55)');gr.addColorStop(1,'rgba(40,20,90,.75)');path();g.fillStyle=gr;g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(20,2);g.lineTo(26,34);g.lineTo(6,50);g.lineTo(2,22);g.closePath();g.fill();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.6;g.lineJoin='round';path();g.stroke();return GLASS=cv}
function slitPath(c,x1,y1,x2,y2,w,seed){const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,n=12;c.moveTo(x1,y1);for(let s2=0;s2<2;s2++)for(let i=1;i<=n;i++){const u=s2?1-i/n:i/n,hw=w*Math.pow(Math.sin(Math.PI*u),.7)*(1+.4*(hsh(i+s2*17,seed%89)-.5))*(s2?-1:1);c.lineTo(x1+dx*u+nx*hw,y1+dy*u+ny*hw)}c.closePath()}
// 금 하나: draw(0~1) 그어지는 정도, open(0~1) 벌어진 정도
function cutLine(c,x1,y1,x2,y2,draw,open,W,al,seed,col='#c58aff'){if(al<=.02||draw<=0)return;const ex=x1+(x2-x1)*draw,ey=y1+(y2-y1)*draw;c.lineCap='round';c.lineJoin='round';
  if(open<=.03){c.globalCompositeOperation='lighter';c.globalAlpha=1;c.strokeStyle=rgba(col,.4*al);c.lineWidth=5;c.beginPath();c.moveTo(x1,y1);c.lineTo(ex,ey);c.stroke();c.strokeStyle=rgba('#ffffff',.95*al);c.lineWidth=1.5;c.stroke();if(draw<1)glow(c,'#ffffff',ex,ey,10,al);return}
  const w=W*open;c.globalCompositeOperation='lighter';c.globalAlpha=1;c.beginPath();slitPath(c,x1,y1,x2,y2,w,seed);c.strokeStyle=rgba(col,.5*al);c.lineWidth=5;c.stroke();c.strokeStyle=rgba('#ffffff',.95*al);c.lineWidth=1.4;c.stroke();
  c.globalCompositeOperation='source-over';c.globalAlpha=al;c.fillStyle='#06020d';c.beginPath();slitPath(c,x1,y1,x2,y2,w*.92,seed);c.fill();c.globalAlpha=1;
  c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const u=.15+.7*hsh(i,seed%71),tw=.4+.6*Math.abs(Math.sin(SK.clock*6+i*2.3));glow(c,i%2?'#b48cff':'#ffffff',x1+(x2-x1)*u,y1+(y2-y1)*u,1.6+2.2*hsh(i,5),tw*al*Math.min(1,open*2))}}
// ---- 섬멸 검격: 칼끝에 빛이 맺힘 → 크게 휘두름 → 앞을 가로지르는 긴 금이 한 줄(잠깐의 정적) → 금이 크게 벌어지며 보랏빛 기운이 새어 나옴 → 닫히는 순간 그 줄을 따라 터지고 깨진 공간 조각이 튐
R0.sever=(c,o,q,age)=>{if(age<SVT)return;const t=age-SVT,u=t/(o.dur-SVT),ca=Math.cos(o.ang),sa=Math.sin(o.ang),d=o.r*.62;c.save();c.translate(o.x+ca*d,o.y+sa*d);c.rotate(o.ang+Math.PI/2);c.scale(1,.16);soft(c,'#050308',0,0,o.r*1.1,.8*(1-easeIn(u)));c.restore();c.globalAlpha=1};
R.sever=(c,o,q,age)=>{const r=o.r,ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]);
  if(age<SVT){const k=age/SVT;c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x+ca*14,o.y+sa*14,(4+10*k)*K,.4+.6*k);glow(c,o.color,o.x+ca*14,o.y+sa*14,(26-8*k)*K,.5*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(30,60);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*7,vy:-Math.sin(a)*d*7,life:.11,color:'#e7d6ff',size:1.2,drag:.5})}c.globalCompositeOperation='source-over';return}
  const t=age-SVT,d=r*.62,cx=o.x+ca*d,cy=o.y+sa*d,Lh=r*1.06,x1=cx-sa*Lh,y1=cy+ca*Lh,x2=cx+sa*Lh,y2=cy-ca*Lh,OP=.15,CL=.36,END=.44;
  if(!o.init){o.init=true;shake=Math.max(shake,4);hitMarks(o.x,o.y,r,o.color,8);const rand=srand(o.seed);o.fl=[];for(let i=0;i<5;i++){const u=(i+.5)/5;o.fl.push([x1+(x2-x1)*u,y1+(y2-y1)*u,mkPuffs(rand,4,r*.2,{d0:.1,d1:1,r:.5})])}o.gl=mkShards(rand,N(o,[10,12,14,18]),r*2.6,13*K);o.gl2=mkShards(rand,N(o,[6,8,9,12]),r*2.2,10*K);o.tr=mkTrails(rand,N(o,[8,10,12,14]),r*2.6,{up:true,life:.5,spread:3.4});o.du=mkPuffs(rand,N(o,[6,7,8,10]),r*.6,{d0:.2,d1:1.1,r:.3})}
  // 크게 휘두르는 칼
  if(t<.3){drawSlash(c,SL_V(),o.x,o.y,r*.98,o.ang,clamp(t/.08,0,1),1-easeIn(clamp((t-.08)/.2,0,1)),2);if(t<.16)drawSlash(c,SL_W(),o.x,o.y,r*.93,o.ang,clamp(t/.06,0,1),(1-t/.16)*.8,0)}
  // 긴 금: 그어짐 → 정적 → 벌어짐 → 닫힘
  if(t<END){const open=t<OP?0:t<OP+.1?easeOutBack((t-OP)/.1):t<CL?1+.06*Math.sin(t*40):1-easeIn((t-CL)/(END-CL));cutLine(c,x1,y1,x2,y2,clamp(t/.05,0,1),Math.max(0,open),26*K,1,o.seed,o.color)}
  if(t>=OP&&!o.op){o.op=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[36,44,52,62]));for(let i=0;i<N(o,[10,12,14,18]);i++){const u=rnd(0,1),a=o.ang+(Math.random()<.5?0:Math.PI)+rnd(-.6,.6),v=rnd(140,400);part({kind:'spark',x:x1+(x2-x1)*u,y:y1+(y2-y1)*u,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.6})}}
  // 틈에서 새어 나오는 보랏빛 기운
  if(t>=OP)for(const f of o.fl)snowDust(c,f[0],f[1],f[2],clamp((t-OP)/.5,0,1),1.5,10,.75,sFlameV,'lighter');
  // 닫히며 터짐
  if(t>=CL){const b=t-CL;if(!o.cl){o.cl=true;shake=Math.max(shake,N(o,[5,6,8,10]))}snowDust(c,cx,cy,o.du,clamp(b/.6,0,1),1.5,8,.45,sDust);drawShards(c,cx-ca*4,cy-sa*4,o.gl,b,sGlass());drawShards(c,cx,cy,o.gl2,b-.03,sGlass());c.globalCompositeOperation='lighter';
    if(b<.18){const k=b/.18;c.globalAlpha=1;c.strokeStyle=rgba('#ffffff',1-k);c.lineWidth=(8*(1-k)+1)*K;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.save();c.translate(cx,cy);c.rotate(o.ang+Math.PI/2);c.scale(1,.4+.3*k);glow(c,'#ffffff',0,0,Lh*(.9+.3*k),(1-k)*.8);glow(c,o.color,0,0,Lh*(1.3+.4*k),(1-k)*.5);c.restore()}
    drawTrails(c,cx,cy,o.tr,b,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 차원 검격: 금 셋이 한 점에서 엇갈림 → 엇갈린 자리가 찢어져 구멍이 열림(속에 다른 공간이 돌고 있음, 가장자리에서 기운이 튐) → 구멍이 주변을 빨아들임 → 닫히며 무너져 터지고 공간 조각이 흩어짐
R0.raze=(c,o,q,age)=>{const f=1-easeIn(q),g=ease(clamp(age/.3,0,1));soft(c,'#050209',o.x,o.y,o.r*1.25*g,.62*f);c.globalAlpha=1};
R.raze=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]),H=o.hold;c.lineCap='round';c.lineJoin='round';
  if(!o.kit){const rand=srand(o.seed),cuts=[];const AA=[0,.95,2.25],LL=[1.05,.62,.8];for(let i=0;i<3;i++){const a=o.ang+AA[i]+(rand()-.5)*.2,L=r*LL[i]*(.92+rand()*.16),sh=(rand()-.5)*r*.3;cuts.push({a,L,dl:i*.05,ox:Math.cos(a)*sh,oy:Math.sin(a)*sh})}o.kit={cuts,gl:mkShards(rand,N(o,[12,14,16,20]),r*3,13*K),tr:mkTrails(rand,N(o,[10,12,14,18]),r*3,{up:true,life:.55,spread:3.6}),du:mkPuffs(rand,N(o,[7,8,9,11]),r*.8,{d0:.15,d1:1.1,r:.28,sw:.5})}}const Kt=o.kit;
  if(age<H+.1){const open=age<.2?0:age<.34?easeOutBack((age-.2)/.14):age<H?1+.05*Math.sin(age*16):Math.max(0,1-easeIn((age-H)/.1)),hr=r*.42*open;
    const whole=()=>{c.beginPath();for(const k of Kt.cuts){const dx=Math.cos(k.a)*k.L,dy=Math.sin(k.a)*k.L;slitPath(c,o.x+k.ox-dx,o.y+k.oy-dy,o.x+k.ox+dx,o.y+k.oy+dy,r*.12*open,o.seed+k.dl*100)}if(hr>1){c.moveTo(o.x+hr,o.y);for(let i=1;i<=14;i++){const a=-i/14*TAU,rr=hr*(.7+.6*hsh(i,o.seed%83));c.lineTo(o.x+Math.cos(a)*rr,o.y+Math.sin(a)*rr)}c.closePath()}};
    if(open<=.03){for(const k of Kt.cuts){const dx=Math.cos(k.a)*k.L,dy=Math.sin(k.a)*k.L;cutLine(c,o.x+k.ox-dx,o.y+k.oy-dy,o.x+k.ox+dx,o.y+k.oy+dy,clamp((age-k.dl)/.08,0,1),0,1,1,o.seed,o.color)}}
    else{c.globalCompositeOperation='lighter';c.globalAlpha=1;whole();c.strokeStyle=rgba(o.color,.55);c.lineWidth=6*K;c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.5*K;c.stroke();
      c.globalCompositeOperation='source-over';c.fillStyle='#06020d';whole();c.fill();
      // 틈 속: 천천히 도는 다른 공간과 먼 빛
      c.save();whole();c.clip();c.globalCompositeOperation='lighter';img(c,sSpiral(),o.x,o.y,r*.95,.6*Math.min(1,open),age*1.4);img(c,sDisk(),o.x,o.y,r*.5,.35*Math.min(1,open),-age*2.2);for(let i=0;i<10;i++){const a=hsh(i,3)*TAU+age*.3,d=r*.8*hsh(i,7),tw=.4+.6*Math.abs(Math.sin(age*5+i*2.1));glow(c,i%3?'#b48cff':'#ffffff',o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,1.8+2.4*hsh(i,9),tw*.9)}c.restore();
      // 가장자리에서 튀는 기운
      c.globalCompositeOperation='lighter';const tick=Math.floor(age/.04),rand=srand(o.seed+tick*7);for(let i=0;i<4;i++){const a=rand()*TAU,d0=hr*(.9+rand()*.2),l=(12+rand()*18)*K,a2=a+(rand()-.5)*1.2;c.globalAlpha=1;c.strokeStyle=rgba('#f1e6ff',.85);c.lineWidth=1;strokePath(c,boltPath(o.x+Math.cos(a)*d0,o.y+Math.sin(a)*d0,o.x+Math.cos(a)*d0+Math.cos(a2)*l,o.y+Math.sin(a)*d0+Math.sin(a2)*l,o.seed+i+tick,.3))}
      glow(c,o.color,o.x,o.y,r*.9,.1+.04*Math.sin(age*18))}
    if(age>.3&&age<H)for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.9,1.6),ta=a+Math.PI/2;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3.4+Math.cos(ta)*70,vy:-Math.sin(a)*d*3.4+Math.sin(ta)*70,life:.24,color:Math.random()<.5?'#e7d6ff':'#b48cff',size:rnd(1,1.7),drag:.5})}}
  if(age>=H){const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,15]));hitStopFx(N(o,[34,42,50,62]));for(let i=0;i<N(o,[12,14,18,22]);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4.5);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.5),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.4})}}
    snowDust(c,o.x,o.y,Kt.du,clamp(t/.65,0,1),1.5,9,.5,sDust);drawShards(c,o.x,o.y,Kt.gl,t,sGlass());c.globalCompositeOperation='lighter';
    if(t<.18){const k=t/.18;glow(c,'#ffffff',o.x,o.y,r*(.3+.5*k),(1-k)*.9);glow(c,o.color,o.x,o.y,r*(.9+.8*k),(1-k)*.5);for(const kk of Kt.cuts){const dx=Math.cos(kk.a)*kk.L,dy=Math.sin(kk.a)*kk.L;c.globalAlpha=1;c.strokeStyle=rgba('#ffffff',1-k);c.lineWidth=(5*(1-k)+.6)*K;c.beginPath();c.moveTo(o.x+kk.ox-dx,o.y+kk.oy-dy);c.lineTo(o.x+kk.ox+dx,o.y+kk.oy+dy);c.stroke()}}
    {const v=t/.4;if(v<1)band(c,o.x,o.y,r*(.2+1.2*(1-Math.pow(1-v,2.2))),r*.3,'#f1e6ff',.2*Math.pow(1-v,1.4),0)}
    drawTrails(c,o.x,o.y,Kt.tr,t,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 잔영 검격: 벨 때마다 금이 그어지고, 금은 사라지지 않고 옅은 잔영으로 남음(반 박자 늦게 한 줄 더) → 마지막에 남아 있던 잔영이 전부 한꺼번에 다시 베며 벌어졌다 터짐
const rendOff=(a,r)=>Math.sin(a*7.3+1)*r*.42;
R.rend=(c,o,q,age)=>{const r=o.r,ca=Math.cos(o.ang),sa=Math.sin(o.ang),of=rendOff(o.ang,r),Lr=Math.sqrt(Math.max(.2,1-Math.pow(of/r,2)))*r,bx0=o.x-sa*of,by0=o.y+ca*of,x1=bx0-ca*Lr,y1=by0-sa*Lr,x2=bx0+ca*Lr,y2=by0+sa*Lr;if(!o.init){o.init=true;shake=Math.max(shake,2.4);sparks(x2,y2,'#e7d6ff',4,280,{dir:o.ang,spread:1.2,life:.7,size:1.3});sparks(x1,y1,'#e7d6ff',2,160,{dir:o.ang+Math.PI,spread:1.4,life:.5,size:1.1})}
  const dw=clamp(age/.05,0,1),hot=1-clamp((age-.05)/.14,0,1),end=1-clamp((age-(o.dur-.08))/.08,0,1);
  if(age<.2)drawSlash(c,SL_V2(),o.x,o.y,r*.9,o.ang+Math.PI/2*o.dir,clamp(age/.06,0,1),(1-age/.2)*.85,1,o.dir,.5);
  cutLine(c,x1,y1,x2,y2,dw,0,1,(.3+.7*hot)*end,o.seed,o.color);
  // 잔영: 반 박자 늦게, 살짝 비켜서 한 줄 더
  if(age>.07){const d2=clamp((age-.07)/.06,0,1),h2=1-clamp((age-.13)/.16,0,1),ox=-sa*7*o.dir,oy=ca*7*o.dir;cutLine(c,x1+ox,y1+oy,x2+ox,y2+oy,d2,0,1,(.22+.5*h2)*end,o.seed+3,'#8fa4ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.rendfin=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]);if(!o.init){o.init=true;shake=Math.max(shake,N(o,[7,8,10,12]));hitStopFx(N(o,[28,36,44,54]));const rand=srand(o.seed);o.gl=mkShards(rand,N(o,[12,14,16,20]),r*2.8,12*K);o.du=mkPuffs(rand,N(o,[7,8,9,11]),r*.8,{d0:.2,d1:1.1,r:.26,sw:.6});o.tr=mkTrails(rand,N(o,[8,10,12,14]),r*2.6,{up:true,life:.5,spread:3.4});for(let i=0;i<N(o,[12,14,18,22]);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.45),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.4})}}
  const open=age<.04?0:age<.12?easeOutBack((age-.04)/.08):age<.22?1:Math.max(0,1-easeIn((age-.22)/.08));
  if(age<.3)for(let i=0;i<o.angs.length;i++){const a=o.angs[i],ca=Math.cos(a),sa=Math.sin(a),rr=o.r0||r,of=rendOff(a,rr),Lr=Math.sqrt(Math.max(.2,1-Math.pow(of/rr,2)))*rr,bx0=o.x-sa*of,by0=o.y+ca*of;cutLine(c,bx0-ca*Lr,by0-sa*Lr,bx0+ca*Lr,by0+sa*Lr,1,open,12*K,1,o.seed+i*5,o.color)}
  snowDust(c,o.x,o.y,o.du,clamp((age-.1)/.6,0,1),1.5,8,.45,sDust);if(age>.22)drawShards(c,o.x,o.y,o.gl,age-.22,sGlass());
  c.globalCompositeOperation='lighter';if(age<.14){const k=age/.14;glow(c,'#ffffff',o.x,o.y,r*(.4+.3*k),(1-k)*.7);glow(c,o.color,o.x,o.y,r*(1+.4*k),(1-k)*.4)}
  if(age>.22){const v=(age-.22)/.38;if(v<1)band(c,o.x,o.y,r*(.25+1.05*(1-Math.pow(1-v,2.2))),r*.3,'#f1e6ff',.18*Math.pow(1-v,1.4),0);drawTrails(c,o.x,o.y,o.tr,age-.22,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 압축(다시): 블랙홀 원반이 돌며 오므라들고 돌 부스러기가 빨려 듦 → 검은 구가 커졌다가 한 점으로 무너짐 → 번쩍하며 터져 돌과 먼지가 사방으로
R0.singular=(c,o,q,age)=>{const r=o.r,k=clamp(age/SGT,0,1),f=1-easeIn(clamp((age-SGT)/(o.dur-SGT),0,1));soft(c,'#030207',o.x,o.y,r*(1.5-.4*k),.7*Math.min(1,k*2)*f);if(age<SGT){c.globalCompositeOperation='source-over';img(c,sSpiral(),o.x,o.y,r*(1.35-.55*k),.45*Math.min(1,k*3),-age*(2+5*k))}c.globalAlpha=1};
R.singular=(c,o,q,age)=>{const r=o.r,K=N(o,[.85,.95,1.05,1.2]),D=sDisk();if(!o.kit){const rand=srand(o.seed);o.kit={out:mkPuffs(rand,N(o,[8,9,10,12]),r,{d0:.1,d1:1.25,r:.26,sw:.5}),tr:mkTrails(rand,N(o,[10,12,14,18]),r*3.4,{up:true,life:.6,spread:3.6})}}
  if(age<SGT){const k=age/SGT,on=Math.min(1,k*4),rd=r*K*(1.3-.85*easeIn(k)),hole=r*K*(.1+.16*k)*(1-.7*clamp((k-.85)/.15,0,1)),spin=-age*(2.4+9*k);
    c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,rd*1.1,.1*on);img(c,D,o.x,o.y,rd,.55*on,spin);img(c,D,o.x,o.y,rd*.62,.4*on,-spin*1.5+1);
    c.globalCompositeOperation='source-over';soft(c,'#020105',o.x,o.y,hole*1.9,.95*on);c.globalAlpha=on;c.fillStyle='#020105';c.beginPath();c.arc(o.x,o.y,hole,0,TAU);c.fill();c.globalAlpha=1;
    c.globalCompositeOperation='lighter';img(c,sRing(),o.x,o.y,hole*1.32,.5*on);
    if(Math.random()<.55){const a=rnd(0,TAU),d=r*rnd(.95,1.5);part({kind:'rock',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)-Math.sin(a)*.7)*d*2.2,vy:(-Math.sin(a)+Math.cos(a)*.7)*d*2.2,life:rnd(.3,.42),size:rnd(1.6,3),hmax:rnd(6,14),drag:.3,rot:rnd(0,TAU),vr:rnd(-10,10),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}
    for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.8,1.5),ta=a+Math.PI/2;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(Math.cos(ta)*.9-Math.cos(a))*d*2.6,vy:(Math.sin(ta)*.9-Math.sin(a))*d*2.6,life:.28,color:'#d9ccff',size:1.1,drag:2})}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-SGT;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,14,17]));hitStopFx(N(o,[40,50,60,72]));hitMarks(o.x,o.y,r,o.color);rocks(o.x,o.y,r*.5,mix(o.color,'#1a1428',.5),N(o,[6,8,10,14]),N(o,[.8,.9,1,1.1]));dust(o.x,o.y,r*.8,N(o,[5,6,8,10]),'#4a4458');sparks(o.x,o.y,'#e6dcff',N(o,[10,12,16,20]),r*3.6,{life:.9,size:1.5})}
  snowDust(c,o.x,o.y,o.kit.out,clamp(t/.65,0,1),1.6,10,.5,sDust);c.globalCompositeOperation='lighter';
  if(t<.1){const k=t/.1;img(c,D,o.x,o.y,r*K*.45*(1-k),.8*(1-k),-age*14)}
  if(t<.16){const k=t/.16;glow(c,'#ffffff',o.x,o.y,r*(.2+.4*k),(1-k)*.9);glow(c,o.color,o.x,o.y,r*(.8+.7*k),(1-k)*.45)}
  for(let w=0;w<2;w++){const v=(t-w*.09)/.42;if(v>0&&v<1)band(c,o.x,o.y,r*(.2+1.35*(1-Math.pow(1-v,2.4))),r*.3,w?o.color:'#e9e2ff',.2*Math.pow(1-v,1.4),0)}
  drawTrails(c,o.x,o.y,o.kit.tr,t,'#b9a8ff');c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 확장(다시): 바닥의 먼지 소용돌이 위로 넓고 옅은 원반이 천천히 돌고, 가운데 작은 검은 구로 빛 알갱이와 돌이 감겨 듦
R0.maelstrom=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.5,0,1)),f=q>.86?1-(q-.86)/.14:1;/* 소용돌이가 겹치면 바닥 어둠은 새것 하나만 칠한다(두 번 어두워지는 것과 칠하는 양을 함께 줄임) */if(!SK.list.some(z=>z!==o&&z.k==='maelstrom'&&z.t0>o.t0&&SK.clock-z.t0>.5&&SK.clock-z.t0<z.dur*.86&&Math.hypot(z.x-o.x,z.y-o.y)<r*.5))soft(c,'#030207',o.x,o.y,r*1.15*g,.42*f);c.globalCompositeOperation='source-over';img(c,sSpiral(),o.x,o.y,r*1.08*(.3+.7*g),.5*f,-age*.9);c.globalAlpha=1};
R.maelstrom=(c,o,q,age)=>{const r=o.r,f=q<.08?q/.08:q>.86?1-(q-.86)/.14:1,g=ease(clamp(age/.5,0,1));if(!o.kit){const rand=srand(o.seed),ob=[];for(let i=0;i<N(o,[14,16,20,24]);i++)ob.push({a:rand()*TAU,ph:rand(),sp:.25+rand()*.2,s:1+rand()*1.8,w:rand()<.4});o.kit={ob,burst:mkPuffs(rand,N(o,[8,9,10,12]),r,{d0:.2,d1:1,r:.16,sw:.8})}}
  if(age<.9)snowDust(c,o.x,o.y,o.kit.burst,age/.9,1.6,4,.4,sDust);
  c.globalCompositeOperation='lighter';img(c,sDisk(),o.x,o.y,r*.8*g,.2*f,-age*1.3);img(c,sDisk(),o.x,o.y,r*.42*g,.3*f,age*2.4+1);
  const hole=r*.085*g;c.globalCompositeOperation='source-over';soft(c,'#020105',o.x,o.y,hole*2,.9*f);c.globalAlpha=f;c.fillStyle='#020105';c.beginPath();c.arc(o.x,o.y,hole,0,TAU);c.fill();c.globalAlpha=1;c.globalCompositeOperation='lighter';img(c,sRing(),o.x,o.y,hole*1.35,.45*f);
  for(const b of o.kit.ob){const u=(age*b.sp+b.ph)%1,d=r*(1.02-.9*u),a=b.a-age*(1.2+2.6*u),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d,al=Math.sin(Math.PI*Math.min(1,u*1.15))*f;if(b.w){c.globalAlpha=1;c.strokeStyle=rgba('#e9e2ff',.55*al);c.lineWidth=1;c.beginPath();c.arc(o.x,o.y,d,a,a+.16+.3*u);c.stroke()}glow(c,b.w?'#ffffff':o.color,x,y,b.s*(1.6+1.6*u),.75*al)}
  if(Math.random()<.2*f){const a=rnd(0,TAU),d=r*rnd(.7,1);part({kind:'rock',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:(-Math.cos(a)*.6-Math.sin(a))*d*1.3,vy:(-Math.sin(a)*.6+Math.cos(a))*d*1.3,life:rnd(.5,.7),size:rnd(1.6,2.6),hmax:rnd(5,10),drag:.3,rot:rnd(0,TAU),vr:rnd(-8,8),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 구속(다시): 발밑의 무게가 사라져 적들이 실제로 떠오름(몸 그림이 들림, 그림자는 바닥에 남음) → 몸 주위로 돌 부스러기가 같이 떠서 돎 → 한꺼번에 내리꽂히며 먼지와 돌이 튐
R0.prison=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.25,0,1)),f=1-easeIn(clamp((age-o.hold-.2)/(o.dur-o.hold-.2),0,1));soft(c,'#030207',o.x,o.y,r*1.2*g,.55*f);c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*1.05,.13*g*f*(age<o.hold?1+.3*Math.sin(age*9):1));if(age<o.hold)for(const h of o.marks||[]){const e=h.e;if(!(e.hp>0))continue;c.save();c.translate(e.x,e.y+(e.r||10)*.7);c.scale(1,.34);glow(c,o.color,0,0,(e.r||10)*2.6,.55*g);c.restore()}
  if(age>=o.hold){const v=(age-o.hold)/.4;if(v<1)band(c,o.x,o.y,r*(.3+.85*(1-Math.pow(1-v,2))),r*.28,o.color,.18*(1-v),0)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.prison=(c,o,q,age)=>{const r=o.r,H=o.hold,held=age<H;c.globalCompositeOperation='lighter';
  if(held&&Math.random()<.9){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random());part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:rnd(-6,6),vy:rnd(-70,-25),life:rnd(.4,.7),color:Math.random()<.6?'#c9bcff':'#ffffff',size:rnd(.9,1.6),drag:.4})}
  for(const h of o.marks||[]){const e=h.e;if(!(e.hp>0)){e.gLift=0;continue}const er=e.r||10,bx=iceBox(e),Rw=er*bx[0],Rh=er*bx[1];
    if(held){const k=ease(clamp(age/.28,0,1)),last=clamp((age-(H-.14))/.14,0,1),lift=(15*k+2.5*Math.sin(age*7+h.ph)+9*last)*(e.type==='boss'?.4:1);e.gLift=lift;const cy=e.y-er*bx[2]-lift;
      glow(c,o.color,e.x,cy,Rh*1.2,.3*k);
      for(let i=0;i<4;i++){const a=age*(3+i*.7)+h.ph+i*1.7,ox=Math.cos(a)*Rw*1.2,oy=Math.sin(a)*Rh*.34+Rh*(.5-.35*i);c.globalCompositeOperation='source-over';c.globalAlpha=k*(Math.sin(a)>0?1:.4);c.fillStyle=i%2?'#8f86b8':'#5f5888';const z=2.2+i*.5;c.save();c.translate(e.x+ox,cy+oy);c.rotate(a*1.3);c.fillRect(-z/2,-z/2,z,z*.8);c.restore();c.globalAlpha=1;c.globalCompositeOperation='lighter'}}
    else{const t=age-H;e.gLift=t<.05?(h.top??24)*(1-t/.05):0;if(!h.dn){h.dn=true;h.top=24;h.dust=mkPuffs(srand(o.seed+(h.x|0)),5,er*2.2,{d0:.2,d1:1.1,r:.36});sparks(e.x,e.y+er*.6,'#e9e2ff',4,200,{dir:-Math.PI/2,spread:2.6,life:.6,size:1.2});rocks(e.x,e.y+er*.5,er*.9,'#5d5a70',3,.5)}
      if(t<.12){const k=t/.12,cy=e.y-er*bx[2];c.globalAlpha=1;const g=c.createLinearGradient(e.x,cy-Rh-60,e.x,e.y);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba('#ffffff',.85*(1-k)));c.strokeStyle=g;c.lineWidth=Rw*.8*(1-k)+1;c.lineCap='round';c.beginPath();c.moveTo(e.x,cy-Rh-60);c.lineTo(e.x,e.y);c.stroke();glow(c,'#ffffff',e.x,e.y+er*.5,Rw*1.4,(1-k)*.8)}
      snowDust(c,e.x,e.y+er*.6,h.dust,clamp(t/.5,0,1),1.5,5,.5,sDust);c.globalCompositeOperation='lighter'}}
  if(!held&&!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,15]));hitStopFx(N(o,[30,38,46,56]))}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 충격 방패(다시): 방패를 던짐. 방패가 돌며 날아가 적을 치고, 그 충격으로 다음 적에게 튕겨 가기를 되풀이한 뒤 손으로 돌아옴. 칠 때마다 번쩍임, 불티, 충격의 띠, 먼지
R.toss=(c,o,q,age)=>{const P=o.pts,n=P.length,hop=o.hop,E=(19+2*(o.t||1)),S=sShield(o.t>=3?1:0);if(!o.hits){o.hits=[];o.seg=0}
  const total=n*hop,ret=age>=(n-1)*hop,seg=Math.min(n-1,Math.floor(age/hop)),f=clamp(age/hop-seg,0,1);
  // 지나온 마디마다 충격
  while(o.seg<Math.min(seg,n-1)){o.seg++;const pt=P[o.seg];o.hits.push({x:pt[0],y:pt[1],t:age,du:mkPuffs(srand(o.seed+o.seg),4,26,{d0:.2,d1:1,r:.42})});shake=Math.max(shake,N(o,[3,3.6,4.4,5.4]));const pv=P[o.seg-1],a=Math.atan2(pt[1]-pv[1],pt[0]-pv[0]);sparks(pt[0],pt[1],'#ffffff',N(o,[5,6,8,10]),300,{dir:a,spread:1.6,life:.7,size:1.4});sparks(pt[0],pt[1],'#cfe0ee',3,180,{dir:a+Math.PI,spread:2,life:.5,size:1.2});if(o.seg===n-1)hitStopFx(N(o,[18,22,28,34]))}
  for(const h of o.hits){const t=age-h.t;if(t>.6)continue;snowDust(c,h.x,h.y,h.du,clamp(t/.5,0,1),1.4,5,.4,sDust);c.globalCompositeOperation='lighter';if(t<.12){const k=t/.12;glow(c,'#ffffff',h.x,h.y,20+14*k,(1-k)*.95);glow(c,'#b1c6d7',h.x,h.y,40+20*k,(1-k)*.5)}if(t<.26){const k=t/.26;band(c,h.x,h.y,14+44*ease(k),14,'#e6f1fb',.2*(1-k),0)}}
  if(age<total){const a=seg<n-1?P[seg]:P[n-1],b=seg<n-1?P[seg+1]:[p.x,p.y],e=f*f*(3-2*f),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e,spin=age*30;
    c.globalCompositeOperation='lighter';for(let g=3;g>=1;g--){const ee=Math.max(0,e-g*.14),gx=a[0]+(b[0]-a[0])*ee,gy=a[1]+(b[1]-a[1])*ee;img(c,S,gx,gy,E*(1-.06*g),.22/g,spin-g*.8)}
    c.globalAlpha=1;const g2=c.createLinearGradient(a[0],a[1],x,y);g2.addColorStop(0,'rgba(230,241,251,0)');g2.addColorStop(1,'rgba(230,241,251,.6)');c.strokeStyle=g2;c.lineWidth=E*.55;c.lineCap='round';c.beginPath();c.moveTo(a[0]+(x-a[0])*.35,a[1]+(y-a[1])*.35);c.lineTo(x,y);c.stroke();
    glow(c,'#e6f1fb',x,y,E*1.5,.45);c.globalCompositeOperation='source-over';img(c,S,x,y,E,1,spin);c.globalCompositeOperation='lighter';img(c,S,x,y,E,.35,spin)}
  else if(!o.back){o.back=true;sparks(p.x,p.y,'#e6f1fb',4,160,{life:.5,size:1.2})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 방호 진형(다시): 방패 여러 장이 요원 둘레를 돌며 지킴. 닿는 적을 쳐내고, 칠 때마다 불티. 요원을 따라다님
R0.orbit=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const f=q<.08?q/.08:q>.9?1-(q-.9)/.1:1;soft(c,'#050608',o.x,o.y,o.R*1.25,.3*f);c.globalAlpha=1};
R.orbit=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const n=o.n,S=sShield(o.t>=3?1:0),E=17+2*(o.t||1),f=q>.9?1-(q-.9)/.1:1;if(!o.sp)o.sp=new Array(n).fill(-9);
  for(let i=0;i<n;i++){const up=easeOutBack(clamp((age-i*.05)/.22,0,1)),a=o.a0+o.w*age+i*TAU/n,R=o.R*(.35+.65*up),x=o.x+Math.cos(a)*R,y=o.y+Math.sin(a)*R;if(up<=0)continue;
    c.globalCompositeOperation='lighter';for(let g=4;g>=1;g--){const ag=a-g*.13,gx=o.x+Math.cos(ag)*R,gy=o.y+Math.sin(ag)*R;img(c,S,gx,gy,E*(1-.05*g),.2*f/g,ag+Math.PI/2)}
    glow(c,'#b1c6d7',x,y,E*1.6,.3*f);c.globalCompositeOperation='source-over';img(c,S,x,y,E*up,f,a+Math.PI/2);c.globalCompositeOperation='lighter';img(c,S,x,y,E*up,.25*f*(.6+.4*Math.sin(age*9+i)),a+Math.PI/2);
    if(age-o.sp[i]>.14)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-x,e.y-y)>E+(e.r||10))continue;o.sp[i]=age;sparks(x,y,'#ffffff',3,220,{dir:a,spread:1.8,life:.5,size:1.3});glow(c,'#ffffff',x,y,E*1.4,.8);break}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 반격 전술(품질 올림): 큰 방패 문장을 앞에 세워 받아 냄(문장이 번쩍이고 빛이 빨려 듦) → 문장이 터지듯 커지며 → 초승달이 한 바퀴 돌아 둘레를 쓸어 버림. 바람 줄기, 불티, 먼지, 충격의 띠
R.revenge=(c,o,q,age)=>{const r=o.r,H=o.hold,ca=Math.cos(o.ang),sa=Math.sin(o.ang),S=sShield(o.t>=3?1:0),K=N(o,[.9,1,1.1,1.25]);
  if(age<H){const k=age/H,fl=.5+.5*Math.abs(Math.sin(age*30)),gx=o.x+ca*20,gy=o.y+sa*20;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',gx,gy,30*K+10*k,.3+.5*k);c.globalCompositeOperation='source-over';img(c,S,gx,gy,26*K*(1+.06*Math.sin(age*40)),Math.min(1,k*5));c.globalCompositeOperation='lighter';img(c,S,gx,gy,26*K,.5*fl);
    for(let i=0;i<2;i++){const a=o.ang+rnd(-1.4,1.4),d=rnd(45,95);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#e6f1fb',size:1.3,drag:.5})}
    if(!o.g1){o.g1=true;sparks(gx,gy,'#ffffff',6,240,{dir:o.ang,spread:2.2,life:.5,size:1.3})}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,14]));hitStopFx(N(o,[34,42,50,60]));hitMarks(o.x,o.y,r,o.color,8);const rand=srand(o.seed);o.dust=mkPuffs(rand,N(o,[9,10,12,14]),r,{d0:.3,d1:1.08,r:.2,sw:.9});o.tr=mkTrails(rand,N(o,[8,10,12,14]),r*2.6,{up:true,life:.5,spread:3.6});o.ln=[];for(let i=0;i<N(o,[12,14,16,20]);i++)o.ln.push([rand()*TAU,.5+rand()*.5]);for(let i=0;i<N(o,[14,16,20,24]);i++){const a=rnd(0,TAU),v=r*rnd(1.5,4);part({kind:'spark',x:o.x+Math.cos(a)*r*.4,y:o.y+Math.sin(a)*r*.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.45),color:Math.random()<.5?'#ffffff':'#cfe0ee',size:rnd(1,1.7),drag:2.4})}}
  snowDust(c,o.x,o.y,o.dust,clamp(t/.65,0,1),1.5,7,.5,sDust);c.globalCompositeOperation='lighter';
  // 터지듯 커지는 문장
  if(t<.2){const k=t/.2;img(c,S,o.x+ca*20*(1-k),o.y+sa*20*(1-k),26*K*(1+3.2*ease(k)),(1-k)*.7)}
  {const sw=clamp(t/.2,0,1),a0=o.ang-.6+TAU*1.05*(1-Math.pow(1-sw,2)),f=1-easeIn(clamp((t-.16)/.14,0,1));for(let g=2;g>=0;g--){const ag=a0-g*.2*(1-sw*.5),al=f*(g?.4/g:1);if(sw<=0)continue;c.save();c.translate(o.x,o.y);c.rotate(ag);c.globalAlpha=clamp(al,0,1);c.drawImage(g?SL_S2():SL_W2(),-r,-r,r*2,r*2);if(!g){c.globalAlpha=clamp(al*.6,0,1);c.drawImage(SL_S(),-r*.9,-r*.9,r*1.8,r*1.8)}c.restore()}c.globalAlpha=1}
  if(t<.16){const g=1-t/.16;glow(c,'#ffffff',o.x,o.y,r*.45,g*.7);glow(c,'#b1c6d7',o.x,o.y,r*1.05,g*.4)}drawTrails(c,o.x,o.y,o.tr,t,'#e6f1fb');c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 3차 묶음 세 번째 손질: 화면에 녹아들게 =================
// 딱딱한 윤곽선과 납작한 검은 칠을 버리고, 가장자리가 부드럽게 번지는 그림으로 바꿈
// 베기 자국: 날 선 밝은 심지 한 줄, 그 안쪽으로 결을 따라 흩어지는 몸통, 바깥으로 옅게 번지는 빛
function sSlash2(key,R,G,B,span=1){return tex('slashq_'+key+span,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(ta>=1||r>1)return;const ro=.86-.06*ta*ta,th=.3*(1-Math.pow(ta,1.5))+.01,v=(r-(ro-th))/th;if(v<-.1)return;const core=Math.exp(-Math.pow((v-.9)/.075,2)),body=v>0&&v<=1?Math.pow(v,1.7)*(.45+.95*fbm(a*9+2,r*22,3)):0,halo=v>1?Math.exp(-(v-1)*9)*.45:0,tp=Math.pow(1-ta*ta,1.6),al=clamp(core+body*.6+halo,0,1)*tp*clamp((1-r)*14,0,1);o[0]=R+(255-R)*core;o[1]=G+(255-G)*core;o[2]=B+(255-B)*core;o[3]=al})}
const SQ_V=()=>sSlash2('v',170,110,255),SQ_W=()=>sSlash2('w',235,226,255),SQ_B=()=>sSlash2('b',120,150,255),SQ_S=()=>sSlash2('s',170,200,232);
// 빠른 베기 한 줄: 양 끝이 가늘어지는 빛줄기
function sStreak(key,R,G,B,WC=1){return tex('streak_'+key,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,hw=Math.pow(Math.max(0,1-Math.pow(Math.abs(x),1.6)),1.1)+.001,d=Math.abs(y)/hw,core=Math.exp(-Math.pow(d*3.4,2)),gl=Math.exp(-d*2.4)*.5*(.65+.6*fbm(u*13,w*3+1,2)),al=clamp(core+gl,0,1)*(1-Math.pow(Math.abs(x),6))*clamp((1-Math.abs(y))*8,0,1);const cw=core*WC;o[0]=R+(255-R)*cw;o[1]=G+(255-G)*cw;o[2]=B+(255-B)*cw;o[3]=al})}
const ST_V=()=>sStreak('v3',150,70,255,.35),ST_W=()=>sStreak('w',240,232,255);
function drawStreak(c,spr,x,y,ang,L,T,al,k=1){al*=SK.am;if(al<=.02||k<=0)return;const S=spr.width;c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al,0,1);c.drawImage(spr,0,0,S*k,S,-L,-T,2*L*k,2*T);c.restore();c.globalAlpha=1}
// 차원의 틈: 속은 깊은 어둠과 먼 성운, 가장자리는 부드럽게 번지는 보랏빛. 세로로 눌러 그리면 가는 금이 되고, 풀어 주면 스르륵 벌어짐
function sRift(){return tex('riftsoft3',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,ax=Math.abs(x);o[0]=o[1]=o[2]=0;o[3]=0;if(ax>=1)return;const rag=1+.5*(fbm(u*7+3,w*2+1,3)-.5)+.25*(fbm(u*19,5,2)-.5),hw=.55*Math.pow(1-Math.pow(ax,1.5),.85)*rag,d=Math.abs(y)/Math.max(.004,hw);
  if(d<1){const neb=fbm(u*4+9,w*4+2,4),hx=Math.sin(Math.floor(u*90)*12.9898+Math.floor(w*90)*78.233)*43758.5453,st=(hx-Math.floor(hx))>.992?1:0,dk=Math.pow(1-d,.6),eg=Math.pow(d,7);o[0]=6+34*neb*neb*dk+150*eg+220*st*dk;o[1]=2+12*neb*neb*dk+100*eg+210*st*dk;o[2]=14+70*neb*neb*dk+235*eg+255*st*dk;o[3]=clamp(.97*Math.pow(1-Math.pow(d,10),.6)+eg,0,1)}
  else{const g=Math.exp(-(d-1)*4.2);o[0]=205;o[1]=160;o[2]=255;o[3]=g*.85}
  o[3]*=clamp((1-ax)*9,0,1)*clamp((1-Math.abs(y))*8,0,1)})}
function drawRift(c,x,y,ang,L,open,al){if(al<=.02||open<=.004)return;const S=sRift(),hh=L*open;c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al,0,1);c.drawImage(S,-L,-hh,L*2,hh*2);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al*.28,0,1);c.drawImage(S,-L,-hh*1.15,L*2,hh*2.3);c.restore();c.globalAlpha=1}
// ---- 차원 검격 기본: 한 번 벤 자리에 틈이 스르륵 벌어졌다 닫힘. 선으로 긋지 않음
R.rift=(c,o,q,age)=>{const r=o.r,W=N(o,[.5,.6,.72,.9]);if(!o.a0)o.a0=rnd(0,TAU);if(age<.24)drawSlash(c,SQ_V(),o.x,o.y,r*.98,o.a0,clamp(age/.07,0,1),(1-age/.24)*.9,1);
  for(const k of o.cuts||[]){const t=(age-k.dl)/.5;if(t<0||t>1)continue;const nx=-Math.sin(k.a),ny=Math.cos(k.a),cx=o.x+nx*k.off,cy=o.y+ny*k.off,grow=clamp(t/.14,0,1),open=t<.14?.035:t<.4?.035+.965*ease((t-.14)/.26):1-easeIn((t-.4)/.6),al=t<.8?1:1-(t-.8)/.2;
    drawRift(c,cx,cy,k.a,k.L*(.25+.75*ease(grow)),open*.15*W,al);if(t<.16){const f=1-t/.16;drawStreak(c,ST_W(),cx,cy,k.a,k.L,5,f,grow)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 섬멸 검격: 차원은 나오지 않음. 보랏빛 베기가 슉슉슉슈슉 다섯 번 쏟아지고, 마지막에 크게 한 번 가름
const SV_T=[0,.07,.14,.2,.25],SV_END=.34;
R0.sever=(c,o,q,age)=>{const f=1-easeIn(q),ca=Math.cos(o.ang),sa=Math.sin(o.ang);soft(c,(o.ice?'#020810':'#030206'),o.x+ca*o.r*.55,o.y+sa*o.r*.55,o.r*1.05,.62*f*Math.min(1,age*8));if(o.kit){for(const k of o.kit.cu){const tt=age-k.t0;if(tt<0||tt>.5)continue;drawStreak(c,(o.ice?sStreak('ic3',70,180,255,.35):ST_V()),o.x+k.x,o.y+k.y+5,k.a,k.L*1.1,30,.22*(1-tt/.5),clamp(tt/.035,0,1))}if(age>=SV_END){const t=age-SV_END;if(t<.5)drawSlash(c,(o.ice?sSlash2('ic',90,190,255):SQ_V()),o.x,o.y+6,o.r*1.1,o.ang,1,.3*(1-t/.5),0,1)}}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 불꽃 참격용 불티: 가는 줄 대신 부드러운 불씨 알갱이(선 없음)
function emberBurst(x,y,col,n,sp,o={}){for(let i=0;i<n;i++){const a=(o.dir??0)+(o.spread??TAU)*(Math.random()-.5),v=sp*rnd(.35,.8);part({kind:'mote',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:rnd(.3,.6),color:Math.random()<.5?'#ffb066':'#ffd9a0',size:rnd(1.2,2),drag:2.5})}}
R.sever=(c,o,q,age)=>{const r=o.r,ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]);
  if(!o.kit){const rand=srand(o.seed),cu=[];for(let i=0;i<9;i++){const sg=i%2?1:-1,a=o.ang+Math.PI/2+sg*(.2+rand()*.7),d=r*(.28+rand()*.5),w=(rand()-.5)*r*.6;const L=r*(.55+rand()*.35);cu.push({a,x:ca*d-sa*w,y:sa*d+ca*w,L,t0:i*.034,pf:mkPuffs(rand,3,L*.7,{d0:.1,d1:1,r:.5})})}o.kit={cu,fl:mkPuffs(rand,N(o,[5,6,7,8]),r*.6,{d0:.3,d1:1,r:.3}),du:mkPuffs(rand,N(o,[6,7,8,10]),r*.55,{d0:.2,d1:1.1,r:.3}),tr:mkTrails(rand,N(o,[8,10,12,14]),r*2.6,{up:true,life:.5,spread:3.4})}}
  c.globalCompositeOperation='lighter';if(age<.08)glow(c,'#ffffff',o.x+ca*14,o.y+sa*14,12*K,1-age/.08);
  for(const k of o.kit.cu){const tt=age-k.t0;if(tt<0)continue;const x=o.x+k.x,y=o.y+k.y;if(!k.on){k.on=true;shake=Math.max(shake,2.6);(o.fire?emberBurst:sparks)(x+Math.cos(k.a)*k.L,y+Math.sin(k.a)*k.L,(o.ice?'#dff6ff':o.fire?'#ffe2b0':'#e7d6ff'),4,300,{dir:k.a,spread:.9,life:.7,size:1.3});(o.fire?emberBurst:sparks)(x,y,(o.ice?'#9fdcff':o.fire?'#ffb066':'#c9a2ff'),3,200,{dir:k.a+Math.PI,spread:1.4,life:.6,size:1.2})}
    if(tt<.45)snowDust(c,x,y,k.pf,tt/.45,.7,7,.16,(o.fire?sFlameF:sFlameV),'lighter');c.globalCompositeOperation='lighter';if(tt<.6&&!o.fire)drawStreak(c,(o.ice?sStreak('ic3',70,180,255,.35):o.fire?sStreak('fi3',255,120,40,.35):ST_V()),x,y,k.a,k.L*1.02,3,.6*(1-tt/.6),clamp(tt/.035,0,1));
    const dr=clamp(tt/.035,0,1);if(tt<.4)drawStreak(c,(o.ice?sStreak('ic3',70,180,255,.35):o.fire?sStreak('fi3',255,120,40,.35):ST_V()),x,y,k.a,k.L*1.08,14*K,.8*(1-tt/.4),dr);if(tt<.2)drawStreak(c,(o.ice?sStreak('ic3',70,180,255,.35):o.fire?sStreak('fi3',255,120,40,.35):ST_V()),x,y,k.a,k.L,8*K,.9*(1-tt/.2),dr);if(tt<.05&&!o.fire)drawStreak(c,(o.fire?sStreak('fi3',255,120,40,.35):ST_W()),x,y,k.a,k.L,1.8*K,.55*(1-tt/.05),dr);if(tt<.3)glow(c,o.color,x,y,k.L*.6,.07*(1-tt/.3))}
  // 마지막 한 번: 남아 있던 자국이 한꺼번에 번쩍인 뒤 크게 가름
  if(age>=SV_END){const t=age-SV_END,cx=o.x+ca*r*.5,cy=o.y+sa*r*.5;if(t<.12)for(const k of o.kit.cu){if(!o.fire)drawStreak(c,(o.fire?sStreak('fi3',255,120,40,.35):ST_W()),o.x+k.x,o.y+k.y,k.a,k.L*1.1,2.6*K,(1-t/.12)*.6);drawStreak(c,(o.ice?sStreak('ic3',70,180,255,.35):o.fire?sStreak('fi3',255,120,40,.35):ST_V()),o.x+k.x,o.y+k.y,k.a,k.L*1.15,11*K,(1-t/.12)*.42);glow(c,o.color,o.x+k.x,o.y+k.y,k.L*.6,(1-t/.12)*.07)}if(t<.3)drawSlash(c,(o.ice?sSlash2('ic',90,190,255):o.fire?sSlash2('fi',255,130,50):SQ_V()),o.x+ca*r*.12,o.y+sa*r*.12,r*.8,o.ang+.22,clamp(t/.06,0,1),.8*(1-t/.3),1);if(t<.14)drawSlash(c,SQ_W(),o.x+ca*r*.12,o.y+sa*r*.12,r*.78,o.ang+.22,clamp(t/.05,0,1),(1-t/.14)*.7,0);if(!o.fin){o.fin=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[36,44,52,62]));hitMarks(o.x,o.y,r,o.color,8);for(let i=0;i<N(o,[12,14,18,22]);i++){const a=o.ang+rnd(-1.2,1.2),v=rnd(160,440);part({kind:'spark',x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.48),color:Math.random()<.5?'#ffffff':(o.ice?'#bfeaff':'#d9b8ff'),size:rnd(1,1.8),drag:2.6})}}
    snowDust(c,cx,cy,o.kit.du,clamp(t/.6,0,1),1.5,8,.42,sDust);snowDust(c,cx,cy,o.kit.fl,clamp(t/.55,0,1),1.1,10,.26,(o.fire?sFlameF:sFlameV),'lighter');if(t<.3)drawSlash(c,(o.ice?sSlash2('ic',90,190,255):o.fire?sSlash2('fi',255,130,50):SQ_V()),o.x+ca*18*t/.3,o.y+sa*18*t/.3,r*(1.06+.22*t/.3),o.ang,1,.4*(1-t/.3),0);drawSlash(c,(o.ice?sSlash2('ic',90,190,255):o.fire?sSlash2('fi',255,130,50):SQ_V()),o.x,o.y,r*1.04,o.ang,clamp(t/.07,0,1),1-easeIn(clamp((t-.08)/.38,0,1)),2);if(t<.18)drawSlash(c,SQ_W(),o.x,o.y,r*1.0,o.ang,clamp(t/.05,0,1),(1-t/.18)*.9,0);
    c.globalCompositeOperation='lighter';if(t<.16){const g=1-t/.16;glow(c,'#ffffff',cx,cy,r*.45,g*.6);glow(c,o.color,cx,cy,r*.95,g*.4)}drawTrails(c,cx,cy,o.kit.tr,t,(o.ice?'#9fdcff':o.fire?'#ffb066':'#c9a2ff'))}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 차원 검격 갈래: 차원이 스르륵 열림 → 틈이 주변의 빛과 먼지를 빨아들임 → 촹, 그 틈을 한 번에 벰 → 베인 틈이 닫히며 보랏빛 기운이 터져 나옴
// 참고 그림(보랏빛 불꽃 칼자국)의 구성: 한쪽 끝은 날카롭고 반대쪽으로 갈수록 불꽃처럼 일렁이며 퍼지는 보랏빛 플라스마, 속은 희고 겉은 짙은 보라
function sVFlame(){return tex('vflame4',256,(u,w,o)=>{const y=w*2-1,n=fbm(u*5+2,y*2.5+7,3),hw=(Math.pow(u,.75)*(1-Math.pow(u,7))*.8+.012)*(1-.5*u+u*n*1.1);o[0]=140;o[1]=30;o[2]=220;o[3]=0;const d=Math.abs(y+.12*u*(fbm(u*3,1,2)-.5))/Math.max(.004,hw);if(d>=1)return;const f=fbm(u*10+3,y*5+1,3),it=Math.pow(1-d,1.1),core=clamp(Math.pow(1-d,3.4)*(.4+.7*f)*(1.1-.5*u),0,1),mid=clamp(it*(.35+.8*f),0,1);o[0]=120+125*mid;o[1]=24+50*mid+150*core;o[2]=200+55*mid;o[3]=clamp(it*(.45+.9*f)*clamp(u*40,0,1)*clamp((1-u)*6,0,1),0,1)})}
function drawVFlame(c,x,y,ang,L,W,al,age){if(al<=.02||L<2)return;const S=sVFlame(),fl=1+.06*Math.sin(age*31),f2=1+.08*Math.sin(age*23+1);c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al*.34,0,1);c.drawImage(sGlow('#8a2be2'),-L*1.05,-W*1.8,L*2.1,W*3.6);c.globalAlpha=clamp(al*.82,0,1);c.drawImage(S,-L,-W*fl,L*2,W*2*fl);c.scale(1,-1);c.globalAlpha=clamp(al*.22,0,1);c.drawImage(S,-L,-W*.6*f2,L*2.06,W*1.2*f2);c.restore();c.globalAlpha=1}
R0.raze=(c,o,q,age)=>{const f=1-easeIn(q),g=ease(clamp(age/.4,0,1));c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.scale(1,.6);soft(c,'#050209',0,0,o.r*1.3*g,.6*f);c.restore();c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,o.r*1.2,.1*g*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.raze=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]),H=o.hold,ca=Math.cos(o.ang),sa=Math.sin(o.ang),ca2=Math.cos(o.ang+.55),sa2=Math.sin(o.ang+.55);
  if(!o.kit){const rand=srand(o.seed);o.kit={fl:[-.6,-.2,.2,.6].map(u=>[o.x+ca*r*u,o.y+sa*r*u,mkPuffs(rand,4,r*.26,{d0:.1,d1:1,r:.5})]),tr:mkTrails(rand,N(o,[10,12,14,18]),r*3,{up:true,life:.55,spread:3.6}),du:mkPuffs(rand,N(o,[7,8,9,11]),r*.8,{d0:.15,d1:1.1,r:.28,sw:.5}),gl:mkShards(rand,N(o,[6,7,8,10]),r*2.6,9*K)}}const Kt=o.kit;
  // 스르륵 열림: 가는 금에서 천천히 벌어짐
  const k0=clamp(age/.45,0,1),sm=k0*k0*(3-2*k0),open=age<H?(.03+.97*sm)*(1+.04*Math.sin(age*9)):Math.max(0,1-easeIn((age-H)/.14)),grow=ease(clamp(age/.2,0,1));
  if(age<H+.14){const off=age>=H?r*.2*ease((age-H)/.14):0;if(off>0){drawRift(c,o.x+ca2*off,o.y+sa2*off,o.ang,r*1.05,open*.15,.85);drawRift(c,o.x-ca2*off,o.y-sa2*off,o.ang,r*1.05,open*.15,.85)}else{drawVFlame(c,o.x,o.y,o.ang,r*1.15*(.3+.7*grow),r*.5*(.35+.65*sm),1,age);if(age<H&&Math.random()<.8){const u=rnd(-.9,.9)*r,sd=Math.random()<.5?1:-1;part({kind:'spark',x:o.x+ca*u,y:o.y+sa*u,vx:-sa*sd*rnd(60,220)+ca*rnd(-60,60),vy:ca*sd*rnd(60,220)-rnd(40,160),life:rnd(.25,.5),color:Math.random()<.6?'#ffb060':'#ffd9a0',size:rnd(1,1.7),drag:1.8})}}c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*.9,.13*sm*(1+.3*Math.sin(age*11)));
    if(age<H)for(let i=0;i<9;i++){const u=((age*2.4+hsh(i,o.seed%53))%1),sd=i%2?1:-1,al=(hsh(i,o.seed%29)-.5)*1.6*r,D=(30+70*hsh(i,9))*K*(1-u)+r*.15*open*.5,px=o.x+ca*al-sa*D*sd,py=o.y+sa*al+ca*D*sd;drawStreak(c,ST_V(),px,py,o.ang+Math.PI/2,7+9*u,1.6,.7*Math.sin(Math.PI*u)*sm)}for(let i=0;i<7;i++){const u=(hsh(i,o.seed%61)-.5)*1.7,tw=Math.max(0,Math.sin(age*5+i*2.2));if(tw>.5)glow(c,'#ffffff',o.x+ca*r*u-sa*r*.3*open*(hsh(i,4)-.5),o.y+sa*r*u+ca*r*.3*open*(hsh(i,4)-.5),3+3*hsh(i,7),(tw-.5)*1.6*sm)}
    if(age>.2&&age<H)for(let i=0;i<2;i++){const u=rnd(-1,1)*r*.8,sd=Math.random()<.5?1:-1,d=rnd(40,95)*K,px=o.x+ca*u-sa*d*sd,py=o.y+sa*u+ca*d*sd;part({kind:'mote',x:px,y:py,vx:sa*sd*d*4,vy:-ca*sd*d*4,life:.22,color:Math.random()<.5?'#e7d6ff':'#b48cff',size:rnd(1,1.7),drag:.6})}}
  // 촹: 틈을 가로질러 한 번에 벰
  if(age>=H){const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,15]));hitStopFx(N(o,[36,44,52,64]));for(let i=0;i<N(o,[12,14,18,22]);i++){const sg=Math.random()<.5?1:-1,a=o.ang+.55+(sg>0?0:Math.PI)+rnd(-.5,.5),v=rnd(160,460);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.5),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.5})}}
    for(const f of Kt.fl)snowDust(c,f[0],f[1],f[2],clamp(t/.5,0,1),1.3,10,.32,sFlameV,'lighter');snowDust(c,o.x,o.y,Kt.du,clamp(t/.65,0,1),1.5,9,.45,sDust);drawShards(c,o.x,o.y,Kt.gl,t-.04,sGlass());
    const dr=clamp(t/.04,0,1);if(t<.85)drawStreak(c,ST_V(),o.x,o.y,o.ang+.55,r*1.7,3.5*K,.65*(1-t/.85),dr);if(t<.5)drawStreak(c,ST_V(),o.x,o.y,o.ang+.55,r*1.75,22*K,.75*(1-t/.5),dr);if(t<.26)drawStreak(c,ST_V(),o.x,o.y,o.ang+.55,r*1.7,9*K,1-t/.26,dr);if(t<.14)drawStreak(c,ST_W(),o.x,o.y,o.ang+.55,r*1.7,6*K,1-t/.14,dr);
    if(t<.22)drawSlash(c,SQ_W(),o.x-ca2*r*.5,o.y-sa2*r*.5,r*1.25,o.ang+.55,clamp(t/.05,0,1),(1-t/.22)*.8,1);
    c.globalCompositeOperation='lighter';if(t<.18){const g=1-t/.18;glow(c,'#ffffff',o.x,o.y,r*.3,g*.6);glow(c,o.color,o.x,o.y,r*1.3,g*.65)}drawTrails(c,o.x,o.y,Kt.tr,t,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 잔영 검격: 한 번 벨 때마다, 방금 벤 궤적이 식은 빛의 잔영으로 남아 한 박자 뒤 같은 자리를 다시 벰. 마지막은 두 궤적이 엇갈리는 큰 베기
R.echoslash=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]),ca=Math.cos(o.ang),sa=Math.sin(o.ang),bx=o.x+ca*r*.4,by=o.y+sa*r*.4,G=.2,r0=r;
  if(!o.init){o.init=true;shake=Math.max(shake,o.last?N(o,[6,7,9,11]):2.4);if(o.last)hitStopFx(N(o,[24,30,38,46]));sparks(o.x+ca*r*.8,o.y+sa*r*.8,'#e7d6ff',o.last?9:4,280,{dir:o.ang+o.dir*1.2,spread:1.3,life:.7,size:1.3});if(o.last)o.du=mkPuffs(srand(o.seed),N(o,[6,7,8,10]),r*.7,{d0:.2,d1:1.1,r:.28,sw:.6})}
  // 실제 베기
  if(age<.3){const u=age/.3;for(let j=3;j>=1;j--)drawSlash(c,SQ_V(),bx+ca*j*7*u,by+sa*j*7*u,r*(.64+.05*j*u),o.ang,clamp(age/.07,0,1),.3/j*(1-u),0,o.dir);if(age<.07){c.globalCompositeOperation='lighter';glow(c,'#ffffff',bx+Math.cos(o.ang-o.dir*.8)*r*.55,by+Math.sin(o.ang-o.dir*.8)*r*.55,10*K,1-age/.07)}drawSlash(c,SQ_V(),bx,by,r*.64,o.ang,clamp(age/.07,0,1),1-easeIn(clamp((age-.06)/.24,0,1)),2,o.dir);if(age<.14)drawSlash(c,SQ_W(),bx,by,r*.62,o.ang,clamp(age/.05,0,1),(1-age/.14)*.9,0,o.dir)}
  // 잔영: 그 사이 옅게 남아 있다가(식은 빛), 한 박자 뒤 다시 벰
  if(age>.08&&age<G)drawSlash(c,SQ_B(),bx,by,r*.65,o.ang,1,.16,0,o.dir);
  if(age>=G){const t=age-G;if(!o.g2){o.g2=true;sparks(o.x+ca*r*.85,o.y+sa*r*.85,'#b9c6ff',o.last?6:3,220,{dir:o.ang+o.dir*1.2,spread:1.3,life:.6,size:1.2})}const fz=1-easeIn(clamp((t-.05)/(o.dur-G-.05),0,1));drawSlash(c,SQ_B(),bx+ca*(12+30*t),by+sa*(12+30*t),r*(.7+.1*t),o.ang-.06*o.dir,clamp(t/.07,0,1),.85*fz,2,o.dir);if(t<.1)drawSlash(c,SQ_W(),bx+ca*12,by+sa*12,r*.68,o.ang-.06*o.dir,clamp(t/.05,0,1),(1-t/.1)*.6,0,o.dir);if(!o.pf2)o.pf2=mkPuffs(srand(o.seed+7),3,r*.3,{d0:.1,d1:1,r:.5});snowDust(c,o.x+ca*r*.95,o.y+sa*r*.95,o.pf2,clamp(t/.4,0,1),.8,7,.18,sFlameV,'lighter')}
  if(o.last){if(age<.32){const a2=o.ang-.7*o.dir,x2=o.x+Math.cos(a2)*r*.4,y2=o.y+Math.sin(a2)*r*.4;drawSlash(c,SQ_V(),x2,y2,r*.66,a2,clamp(age/.07,0,1),1-easeIn(clamp((age-.06)/.26,0,1)),2,-o.dir);if(age>=G)drawSlash(c,SQ_B(),x2,y2,r*.7,a2,clamp((age-G)/.07,0,1),.6*(1-clamp((age-G)/.12,0,1)),1,-o.dir)}
    snowDust(c,o.x,o.y,o.du,clamp(age/.6,0,1),1.5,7,.42,sDust);c.globalCompositeOperation='lighter';if(age<.16){const g=1-age/.16;glow(c,'#ffffff',o.x,o.y,r*.4,g*.5);glow(c,o.color,o.x,o.y,r*1.05,g*.3)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 중력 구속(스킬을 쓰는 것이 보이게): 범위 한가운데 위에 작은 중력구체가 떠오름 → 바닥에서 그쪽으로 빛과 돌이 끌려 올라가고, 적들도 떠오름 → 구체가 바닥으로 떨어지며 전부 내리꽂힘
const PR_H=62;
R0.prison=(c,o,q,age)=>{const r=o.r,g=ease(clamp(age/.25,0,1)),held=age<o.hold,f=1-easeIn(clamp((age-o.hold-.2)/(o.dur-o.hold-.2),0,1));soft(c,'#030207',o.x,o.y,r*1.2*g,.58*f);c.globalCompositeOperation='source-over';if(held)img(c,sSpiral(),o.x,o.y,r*1.05*g,.36,age*1.6);c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,r*1.05,.14*g*f*(held?1+.3*Math.sin(age*9):1));
  if(held)for(const h of o.marks||[]){const e=h.e;if(!(e.hp>0))continue;c.save();c.translate(e.x,e.y+(e.r||10)*.7);c.scale(1,.34);glow(c,o.color,0,0,(e.r||10)*2.6,.55*g);c.restore()}
  else{const v=(age-o.hold)/.4;if(v<1)band(c,o.x,o.y,r*(.3+.85*(1-Math.pow(1-v,2))),r*.3,o.color,.18*(1-v),0)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.prison=(c,o,q,age)=>{const r=o.r,H=o.hold,held=age<H,D=sDisk();c.globalCompositeOperation='lighter';
  // 떠 있는 중력구체와, 바닥에서 그리로 빨려 올라가는 빛
  {const up=easeOutBack(clamp(age/.22,0,1)),t=age-H,fall=held?0:clamp(t/.07,0,1),oy=o.y-PR_H*up*(1-fall*fall),rd=r*.3*up,al=held?1:1-clamp((t-.07)/.12,0,1);
    if(al>0){if(held){const g=c.createLinearGradient(o.x,oy,o.x,o.y);g.addColorStop(0,rgba(o.color,.22));g.addColorStop(1,rgba(o.color,0));c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.moveTo(o.x-rd*.5,oy);c.lineTo(o.x+rd*.5,oy);c.lineTo(o.x+r*.85,o.y);c.lineTo(o.x-r*.85,o.y);c.closePath();c.fill()}
      glow(c,o.color,o.x,oy,rd*1.4,.25*al);img(c,D,o.x,oy,rd,.6*al,-age*5);img(c,D,o.x,oy,rd*.6,.45*al,age*8);c.globalCompositeOperation='source-over';soft(c,'#020105',o.x,oy,rd*.5,.95*al);c.globalAlpha=al;c.fillStyle='#020105';c.beginPath();c.arc(o.x,oy,rd*.26,0,TAU);c.fill();c.globalAlpha=1;c.globalCompositeOperation='lighter';img(c,sRing(),o.x,oy,rd*.36,.5*al)}
    if(held){for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*Math.sqrt(Math.random()),sx=o.x+Math.cos(a)*d,sy=o.y+Math.sin(a)*d*.8;part({kind:'mote',x:sx,y:sy,vx:(o.x-sx)*1.6,vy:(oy-sy)*1.6,life:rnd(.4,.6),color:Math.random()<.6?'#c9bcff':'#ffffff',size:rnd(.9,1.7),drag:.3})}
      if(Math.random()<.25){const a=rnd(0,TAU),d=r*rnd(.3,.9),sx=o.x+Math.cos(a)*d,sy=o.y+Math.sin(a)*d*.8;part({kind:'rock',x:sx,y:sy,vx:(o.x-sx)*1.2,vy:(oy-sy)*1.2,life:rnd(.5,.7),size:rnd(1.6,2.8),hmax:rnd(8,16),drag:.3,rot:rnd(0,TAU),vr:rnd(-8,8),shape:rockShape(),color:mix(o.color,'#1a1428',.55),add:false})}}
    else if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,13,16]));hitStopFx(N(o,[34,42,50,60]));o.cd=mkPuffs(srand(o.seed),N(o,[8,9,10,12]),r,{d0:.15,d1:1.1,r:.24,sw:.5});sparks(o.x,o.y,'#e6dcff',N(o,[10,12,16,20]),r*3.2,{life:.9,size:1.5});rocks(o.x,o.y,r*.5,mix(o.color,'#1a1428',.5),N(o,[4,6,8,10]),.8)}
    if(o.cd){snowDust(c,o.x,o.y,o.cd,clamp((t-.05)/.65,0,1),1.5,8,.5,sDust);c.globalCompositeOperation='lighter';if(t>.05&&t<.23){const k=(t-.05)/.18;glow(c,'#ffffff',o.x,o.y,r*(.25+.35*k),(1-k)*.85);glow(c,o.color,o.x,o.y,r*(.8+.6*k),(1-k)*.45)}}}
  for(const h of o.marks||[]){const e=h.e;if(!(e.hp>0)){e.gLift=0;continue}const er=e.r||10,bx=iceBox(e),Rw=er*bx[0],Rh=er*bx[1];
    if(held){const k=ease(clamp(age/.28,0,1)),last=clamp((age-(H-.14))/.14,0,1),lift=(15*k+2.5*Math.sin(age*7+h.ph)+9*last)*(e.type==='boss'?.4:1);e.gLift=lift;const cy=e.y-er*bx[2]-lift;glow(c,o.color,e.x,cy,Rh*1.2,.3*k);
      for(let i=0;i<4;i++){const a=age*(3+i*.7)+h.ph+i*1.7,ox=Math.cos(a)*Rw*1.2,oy=Math.sin(a)*Rh*.34+Rh*(.5-.35*i);c.globalCompositeOperation='source-over';c.globalAlpha=k*(Math.sin(a)>0?1:.4);c.fillStyle=i%2?'#8f86b8':'#5f5888';const z=2.2+i*.5;c.save();c.translate(e.x+ox,cy+oy);c.rotate(a*1.3);c.fillRect(-z/2,-z/2,z,z*.8);c.restore();c.globalAlpha=1;c.globalCompositeOperation='lighter'}}
    else{const t=age-H;e.gLift=t<.07?24*(1-t/.07):0;if(t>=.05&&!h.dn){h.dn=true;h.dust=mkPuffs(srand(o.seed+(h.x|0)),5,er*2.2,{d0:.2,d1:1.1,r:.36});sparks(e.x,e.y+er*.6,'#e9e2ff',4,200,{dir:-Math.PI/2,spread:2.6,life:.6,size:1.2});rocks(e.x,e.y+er*.5,er*.9,'#5d5a70',3,.5)}
      if(h.dust){snowDust(c,e.x,e.y+er*.6,h.dust,clamp((t-.05)/.5,0,1),1.5,5,.5,sDust);c.globalCompositeOperation='lighter';if(t<.17){const k=(t-.05)/.12;if(k>0)glow(c,'#ffffff',e.x,e.y+er*.5,Rw*1.4,(1-k)*.8)}}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 방패 돌격(충격 방패를 대신함): 앞에 큰 빛의 방패가 맺힘 → 방패가 앞으로 밀고 나가며 길 위의 적을 쓸어 담음(양옆으로 흙먼지, 앞머리에 밀리는 바람) → 끝에서 쾅 부딪혀 터짐
const RM_T=.1;
R0.ram=(c,o,q,age)=>{if(age<RM_T)return;const ca=Math.cos(o.ang),sa=Math.sin(o.ang),t=clamp((age-RM_T)/o.tv,0,1),d=o.dist*Math.pow(t,1.5),f=age>RM_T+o.tv?1-easeIn(clamp((age-RM_T-o.tv)/(o.dur-RM_T-o.tv),0,1)):1;
  for(const sd of[-1,1]){c.save();c.translate(o.x+ca*d*.5-sa*o.W*.42*sd,o.y+sa*d*.5+ca*o.W*.42*sd);c.rotate(o.ang);c.scale(1,.1);soft(c,'#050608',0,0,d*.55+8,.55*f);c.restore()}
  c.save();c.translate(o.x+ca*d,o.y+sa*d+6);c.scale(1,.5);soft(c,'#020306',0,0,o.W*.6,.5*f);c.restore();c.globalAlpha=1};
R.ram=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),S=sShield(o.t>=3?1:0),E=o.W*.52,K=N(o,[.9,1,1.1,1.25]);
  if(age<RM_T){const k=age/RM_T,x=o.x+ca*18,y=o.y+sa*18;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',x,y,E*(.6+.6*k),.3+.5*k);c.globalCompositeOperation='source-over';img(c,S,x,y,E*easeOutBack(k),Math.min(1,k*3),o.ang+Math.PI/2);c.globalAlpha=1;return}
  const tm=age-RM_T,t=clamp(tm/o.tv,0,1),d=18+(o.dist-18)*Math.pow(t,1.5),x=o.x+ca*d,y=o.y+sa*d;
  if(tm<o.tv){c.globalCompositeOperation='lighter';for(let g=4;g>=1;g--){const dg=Math.max(18,d-g*o.dist*.07);img(c,S,o.x+ca*dg,o.y+sa*dg,E*(1-.04*g),.2/g,o.ang+Math.PI/2)}
    // 앞머리에 밀리는 바람과 방패
    drawSlash(c,SQ_S(),x-ca*E*.75,y-sa*E*.75,E*1.5,o.ang,1,.55+.25*Math.sin(age*40),0);glow(c,'#e6f1fb',x,y,E*1.5,.35);c.globalCompositeOperation='source-over';img(c,S,x,y,E,1,o.ang+Math.PI/2);c.globalCompositeOperation='lighter';img(c,S,x,y,E,.35,o.ang+Math.PI/2);
    for(const sd of[-1,1])part({kind:'smoke',add:false,x:x-sa*o.W*.45*sd,y:y+ca*o.W*.45*sd,vx:-ca*60-sa*sd*50+rnd(-20,20),vy:-sa*60+ca*sd*50+rnd(-20,20),life:rnd(.35,.6),color:'#6a6a78',size:5,grow:16,drag:1.6});
    if(Math.random()<.6){const w=rnd(-1,1)*o.W*.45;part({kind:'spark',x:x-sa*w,y:y+ca*w,vx:ca*rnd(60,220)+rnd(-80,80),vy:sa*rnd(60,220)+rnd(-80,80),life:rnd(.15,.3),color:'#ffffff',size:1.3,drag:3})}}
  else{const b=tm-o.tv,ex=o.x+ca*o.dist,ey=o.y+sa*o.dist;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,14]));hitStopFx(N(o,[34,42,50,60]));const rand=srand(o.seed);o.du=mkPuffs(rand,N(o,[8,9,10,12]),o.W*.7,{d0:.2,d1:1.1,r:.28,sw:.4});o.tr=mkTrails(rand,N(o,[8,10,12,14]),o.W*2.2,{up:true,life:.5,spread:3.2});sparks(ex,ey,'#ffffff',N(o,[12,14,18,22]),420,{dir:o.ang,spread:2.2,life:.9,size:1.6});rocks(ex,ey,o.W*.4,'#5d5a66',N(o,[3,4,6,8]),.8)}
    snowDust(c,ex,ey,o.du,clamp(b/.65,0,1),1.5,8,.5,sDust);c.globalCompositeOperation='lighter';if(b<.24){const k=b/.24;img(c,S,ex,ey,E*(1+.9*ease(k)),(1-k)*.9,o.ang+Math.PI/2);drawSlash(c,SQ_W(),ex-ca*E*.8,ey-sa*E*.8,E*(1.6+1.2*k),o.ang,1,(1-k)*.8,0)}
    if(b<.16){const g=1-b/.16;glow(c,'#ffffff',ex,ey,o.W*.5,g*.8);glow(c,'#b1c6d7',ex,ey,o.W*1.05,g*.45)}drawTrails(c,ex,ey,o.tr,b,'#e6f1fb')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 방호 진형(품질): 방패들이 기울어진 궤도로 요원 둘레를 돎. 뒤쪽을 지날 때는 요원 뒤로 가려지고 작고 어두워짐, 앞쪽을 지날 때는 크고 밝음. 방패마다 바닥에 비치는 빛과 뒤로 끌리는 빛 자국
const OB_Y=.62;
function orbShield(c,o,age,q,front){const n=o.n,S=sShield(o.t>=3?1:0),E0=21+2*(o.t||1),out=clamp((q-.9)/.1,0,1),f=1-out;if(!o.sp)o.sp=new Array(n).fill(-9);
  for(let i=0;i<n;i++){const up=easeOutBack(clamp((age-i*.05)/.24,0,1));if(up<=0)continue;const a=o.a0+o.w*age+i*TAU/n,z=Math.sin(a);if((z>=0)!==front)continue;const R=o.R*(.4+.6*up)*(1+.5*out),x=o.x+Math.cos(a)*R,y=o.y+z*R*OB_Y,dp=.5+.5*z,E=E0*(.82+.3*dp)*up,br=.62+.38*dp;
    if(!front){c.save();c.translate(x,y+E*1.05);c.scale(1,.34);c.globalCompositeOperation='lighter';glow(c,'#b1c6d7',0,0,E*1.5,.3*f);c.restore()}
    c.globalCompositeOperation='lighter';for(let g=5;g>=1;g--){const ag=a-g*.11,zg=Math.sin(ag);img(c,S,o.x+Math.cos(ag)*R,o.y+zg*R*OB_Y,E*(1-.06*g),.34*f*br/g)}
    glow(c,'#b1c6d7',x,y,E*1.7,.28*f*br);c.globalCompositeOperation='source-over';img(c,S,x,y-(1-up)*10,E,f*br);c.globalCompositeOperation='lighter';img(c,S,x,y,E,.3*f*br*(.6+.4*Math.sin(age*9+i)));
    if(front||true){if(age-o.sp[i]>.14)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-x,e.y-y)>E+(e.r||10))continue;o.sp[i]=age;sparks(x,y,'#ffffff',4,240,{dir:Math.atan2(e.y-o.y,e.x-o.x),spread:1.8,life:.5,size:1.3});glow(c,'#ffffff',x,y,E*1.6,.9);break}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}
R0.orbit=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const f=q<.08?q/.08:q>.9?1-(q-.9)/.1:1;c.save();c.translate(o.x,o.y);c.scale(1,OB_Y);soft(c,'#050608',0,0,o.R*1.3,.32*f);c.restore();c.globalAlpha=1;orbShield(c,o,age,q,false)};
R.orbit=(c,o,q,age)=>{o.x=p.x;o.y=p.y;orbShield(c,o,age,q,true)};
// ================= 방패 갈래 다시: 빛으로 된 방패(부드럽게 번지는 가장자리) =================
function sShieldE(){return tex('shieldE3',192,(u,w,o)=>{const x=u*2-1,y=w*2-1,ax=Math.abs(x);o[0]=150;o[1]=195;o[2]=240;o[3]=0;const yy=(y+.02)/.9,wd=yy<0?.7*(1-.07*yy*yy):.7*Math.pow(Math.max(0,1-Math.pow(yy,2.2)),.62),ytop=-.8-.05*(1-Math.pow(ax/.7,2)),d=Math.max(ax-wd,ytop-y);
  if(d<0){const e=-d,rim=Math.exp(-e*15),body=.2+.3*fbm(u*5,w*5+3,3),ridge=Math.exp(-Math.pow(x*7,2))*.22,cy=-.12+ax*.6,ch=ax<.44?Math.exp(-Math.pow((y-cy)*13,2))*.4:0,gr=.7+.3*(1-w),m=clamp(rim+ch*.8+ridge*.5,0,1);o[0]=95+160*m;o[1]=150+105*m;o[2]=228+27*m;o[3]=clamp(rim*.95+(body+ridge+ch)*gr,0,1)}
  else{o[3]=Math.exp(-d*11)*.5}
  o[3]*=clamp((1-Math.max(ax,Math.abs(y)))*10,0,1)})}
const ST_S=()=>sStreak('s2',150,195,240,.6);
function vsPane(c,S,x,y,E,al){if(al<=.02)return;c.save();c.translate(x,y);c.scale(.5,1);c.globalAlpha=clamp(al,0,1);c.drawImage(S,-E,-E,2*E,2*E);c.restore();c.globalAlpha=1}
// ---- 압살 방벽(방패 돌격을 버리고 새로): 표적 무리 양옆에 빛의 방벽 두 장이 맺힘 → 서로를 향해 닫히며 사이의 적을 가운데로 몰아넣음 → 쾅, 맞부딪힘 → 먼지와 불티
const VS_A=.14;
R0.vise=(c,o,q,age)=>{const f=1-easeIn(q);c.save();c.translate(o.x,o.y+o.H*.5);c.scale(1.6,.5);soft(c,'#04060a',0,0,o.R*.7,.55*f*Math.min(1,age*8));c.restore();c.globalAlpha=1};
R.vise=(c,o,q,age)=>{const S=sShieldE(),E=o.H*1.15,K=N(o,[.9,1,1.1,1.25]),T=VS_A+o.tv,tm=age-VS_A,k=clamp(tm/o.tv,0,1),gap=E*.2,d=gap+(o.R-gap)*(1-Math.pow(k,2.4));
  if(age<T){const ap=clamp(age/VS_A,0,1),sc=age<VS_A?easeOutBack(ap):1;for(const sd of[-1,1]){const x=o.x+sd*d;c.globalCompositeOperation='lighter';if(tm>0)for(let g=3;g>=1;g--)vsPane(c,S,o.x+sd*Math.min(o.R,d+g*o.R*.1*k),o.y,E,.18/g);glow(c,'#cfe4f8',x,o.y,E*.8,.22*ap);c.globalCompositeOperation='source-over';vsPane(c,S,x,o.y,E*sc,ap);c.globalCompositeOperation='lighter';vsPane(c,S,x,o.y,E*sc,.3*ap);
      if(tm>0){part({kind:'smoke',add:false,x:x+sd*8,y:o.y+E*.7+rnd(-4,4),vx:sd*rnd(20,70),vy:rnd(-25,5),life:rnd(.35,.6),color:'#6a6a78',size:4,grow:14,drag:1.6});if(Math.random()<.5)part({kind:'spark',x,y:o.y+rnd(-1,1)*E*.7,vx:sd*rnd(60,200),vy:rnd(-60,60),life:rnd(.15,.3),color:'#ffffff',size:1.2,drag:3})}}}
  else{const b=age-T;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,13,15]));hitStopFx(N(o,[40,48,56,66]));const rand=srand(o.seed);o.du=mkPuffs(rand,N(o,[9,10,12,14]),o.H*1.1,{d0:.15,d1:1.1,r:.3,sw:.4});o.tr=mkTrails(rand,N(o,[8,10,12,14]),o.H*3,{up:true,life:.5,spread:3.4});for(const dr of[-1,1])sparks(o.x,o.y,'#ffffff',N(o,[8,10,12,15]),460,{dir:dr*Math.PI/2,spread:1.3,life:.8,size:1.6});rocks(o.x,o.y+E*.5,o.H*.5,'#5d5a66',N(o,[3,4,5,7]),1)}
    snowDust(c,o.x,o.y+E*.25,o.du,clamp(b/.65,0,1),1.6,9,.55,sDust);c.globalCompositeOperation='lighter';
    if(b<.26){const al=1-easeIn(b/.26),u=b/.26;for(const sd of[-1,1]){c.globalCompositeOperation='source-over';vsPane(c,S,o.x+sd*gap*(1+2.2*ease(u)),o.y,E*(1+.1*u),al*.9);c.globalCompositeOperation='lighter';vsPane(c,S,o.x+sd*gap*(1+2.2*ease(u)),o.y,E*(1+.3*u),al*.5)}}
    c.globalCompositeOperation='lighter';if(b<.4)drawStreak(c,ST_S(),o.x,o.y,Math.PI/2,E*1.5,24*K,.6*(1-b/.4));if(b<.12)drawStreak(c,ST_W(),o.x,o.y,Math.PI/2,E*.95,7*K,(1-b/.12)*.9);
    if(b<.16){const g=1-b/.16;glow(c,'#b1c6d7',o.x,o.y,E*1.2,g*.35)}drawTrails(c,o.x,o.y,o.tr,b,'#e6f1fb')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 방호 진형(다시): 방패가 요원 곁에 떠서 지키다가, 다가오는 적에게 쏜살같이 날아가 들이받고 제자리로 돌아옴
function gdSlot(i,n,tt){const a=i*TAU/n+.6+.35*Math.sin(tt*.9+i*1.7);return[Math.cos(a)*50,Math.sin(a)*50*.62-8+2.5*Math.sin(tt*3+i*2.1),Math.sin(a)]}
function gdDraw(c,o,age,q,front){const S=sShieldE(),n=o.n,K=N(o,[.9,1,1.1,1.2]),ap=easeOutBack(clamp(age/.22,0,1)),f=1-clamp((q-.93)/.07,0,1),tt=SK.clock,B=SK.gbusy||(SK.gbusy={});
  for(let i=0;i<n;i++){if((B[i]||0)>tt)continue;const s=gdSlot(i,n,tt);if((s[2]>=0)!==front)continue;const dp=.84+.16*(s[2]*.5+.5),x=p.x+s[0],y=p.y+s[1],E=22*K*dp*ap;c.globalCompositeOperation='lighter';glow(c,'#cfe4f8',x,y,E*1.1,.14*f);c.globalCompositeOperation='source-over';img(c,S,x,y,E,f*(front?1:.75));c.globalCompositeOperation='lighter';img(c,S,x,y,E,.2*f*(.6+.4*Math.sin(tt*5+i)))}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}
R0.guard=(c,o,q,age)=>{o.x=p.x;o.y=p.y;c.globalCompositeOperation='lighter';glow(c,o.color,p.x,p.y+8,54,.1*Math.min(1,age*4)*(1-clamp((q-.9)/.1,0,1)));gdDraw(c,o,age,q,false)};
R.guard=(c,o,q,age)=>{gdDraw(c,o,age,q,true)};
const GJ_T=.11;
R.guardjab=(c,o,q,age)=>{const S=sShieldE(),K=N(o,[.9,1,1.1,1.2]),tt=SK.clock,B=SK.gbusy||(SK.gbusy={});B[o.i]=tt+.06;const s=gdSlot(o.i,o.n,tt),sx=p.x+s[0],sy=p.y+s[1],e=o.ref;if(age<GJ_T&&e&&e.hp>0){o.tx=e.x;o.ty=e.y-(e.r||10)*.4}
  const tx=o.tx,ty=o.ty,k=age<GJ_T?Math.pow(age/GJ_T,2):1-ease(clamp((age-GJ_T-.05)/(o.dur-GJ_T-.05),0,1)),x=sx+(tx-sx)*k,y=sy+(ty-sy)*k,a=Math.atan2(ty-sy,tx-sx),L=Math.hypot(x-sx,y-sy)/2;
  if(age<GJ_T+.14&&L>4)drawStreak(c,ST_S(),(sx+x)/2,(sy+y)/2,a,L,10*K,.65*(1-clamp((age-GJ_T)/.14,0,1)));
  if(age>=GJ_T){const b=age-GJ_T;if(!o.pop){o.pop=true;shake=Math.max(shake,3.2);o.du=mkPuffs(srand(o.seed),4,26,{d0:.2,d1:1,r:.4});sparks(tx,ty,'#ffffff',6,300,{dir:a,spread:1.6,life:.6,size:1.3})}
    snowDust(c,tx,ty,o.du,clamp(b/.4,0,1),1.3,6,.4,sDust);c.globalCompositeOperation='lighter';if(b<.1){glow(c,'#ffffff',tx,ty,24*K,(1-b/.1)*.75);drawSlash(c,SQ_S(),tx-Math.cos(a)*16,ty-Math.sin(a)*16,32*K,a,1,(1-b/.1)*.8,0)}}
  const E=22*K*(1+.35*Math.sin(Math.PI*clamp(age/(GJ_T+.12),0,1)));c.globalCompositeOperation='source-over';img(c,S,x,y,E,1);c.globalCompositeOperation='lighter';img(c,S,x,y,E,.3);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 구성 자체를 바꾼 세 갈래 (방패 그림을 띄우지 않음, 초승달을 둘레에 늘어놓지 않음) =================
// ---- 검기 방출(잔영 검격을 대신함): 벨 때마다 보랏빛 검기가 앞으로 날아가 적을 꿰뚫고, 끝에서 흩어짐
R0.swave=(c,o,q,age)=>{const u=clamp(age/o.tv,0,1),d=o.dist*(1-Math.pow(1-u,1.8)),ca=Math.cos(o.ang),sa=Math.sin(o.ang),f=1-easeIn(clamp((age-o.tv*.8)/(o.dur-o.tv*.8),0,1));c.globalCompositeOperation='lighter';glow(c,o.color,o.x+ca*d,o.y+sa*d+6,o.r*1.25,.17*f);if(d>8)drawStreak(c,ST_V(),o.x+ca*d*.5,o.y+sa*d*.5+5,o.ang,d*.5,o.r*.55,.13*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.swave=(c,o,q,age)=>{const r=o.r,u=clamp(age/o.tv,0,1),d=o.dist*(1-Math.pow(1-u,1.8)),ca=Math.cos(o.ang),sa=Math.sin(o.ang),f=1-easeIn(clamp((age-o.tv*.8)/(o.dur-o.tv*.8),0,1)),R=r*(1+.3*u),cd=d-R*.8,fx=o.x+ca*d,fy=o.y+sa*d;
  if(!o.init){o.init=true;shake=Math.max(shake,o.big?N(o,[6,7,9,11]):2.4);if(o.big)hitStopFx(N(o,[22,28,34,42]));sparks(o.x+ca*14,o.y+sa*14,'#e7d6ff',o.big?8:4,300,{dir:o.ang,spread:1.2,life:.6,size:1.3})}
  for(let g=3;g>=1;g--){const dg=Math.max(0,d-g*r*.4*(1-u*.6))-R*.8;drawSlash(c,SQ_V(),o.x+ca*dg,o.y+sa*dg,R*(1-.06*g),o.ang,1,.24/g*f,0,o.dir)}
  drawSlash(c,SQ_V(),o.x+ca*cd,o.y+sa*cd,R,o.ang,clamp(age/.05,0,1),f,1,o.dir);if(age<o.tv+.06)drawSlash(c,SQ_W(),o.x+ca*cd,o.y+sa*cd,R*.97,o.ang,clamp(age/.04,0,1),.85*f,0,o.dir);
  if(u<1)for(let i=0;i<2;i++){const a=o.ang+rnd(-.8,.8);part({kind:'spark',x:o.x+ca*cd+Math.cos(a)*R*.86,y:o.y+sa*cd+Math.sin(a)*R*.86,vx:-ca*rnd(30,120)+rnd(-30,30),vy:-sa*rnd(30,120)+rnd(-30,30),life:rnd(.14,.3),color:Math.random()<.5?'#ffffff':'#c9a2ff',size:rnd(.9,1.5),drag:2})}
  if(age>=o.tv){const t=age-o.tv;if(!o.end){o.end=true;o.pf=mkPuffs(srand(o.seed),4,r*.7,{d0:.2,d1:1,r:.4});sparks(fx,fy,'#e7d6ff',o.big?10:5,280,{dir:o.ang,spread:1.7,life:.6,size:1.3})}snowDust(c,fx,fy,o.pf,clamp(t/.4,0,1),.9,7,o.big?.3:.2,sFlameV,'lighter')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 파쇄 강타(압살 방벽을 대신함): 앞쪽 한 점에 힘이 모임 → 쾅, 땅이 꺼지며 먼지와 돌이 솟고 적들이 튕겨 오름 → 떨어지며 한 번 더 부딪힘
R0.uplift=(c,o,q,age)=>{const H=o.hold;if(age<H){const g=age/H;soft(c,'#020306',o.x,o.y,o.r*(.3+.5*g),.3+.3*g);c.globalAlpha=1;return}const t=age-H,f=1-easeIn(clamp(t/(o.dur-H),0,1));if(t<.07)soft(c,'#000000',o.x,o.y,o.r*1.7,.4);soft(c,'#020306',o.x,o.y,o.r*.95,.62*f);c.globalAlpha=1};
R.uplift=(c,o,q,age)=>{const r=o.r,H=o.hold,K=N(o,[.9,1,1.1,1.25]);
  if(age<H){const k=age/H;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',o.x,o.y,r*(.55-.35*k),.2+.45*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=r*rnd(.5,.95);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#e6f1fb',size:1.3,drag:.5})}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,13,16]));hitStopFx(N(o,[40,48,56,66]));const rand=srand(o.seed);o.du=mkPuffs(rand,N(o,[7,8,9,10]),r,{d0:.35,d1:1.1,r:.22,sw:.5});o.sk=mkPuffs(rand,N(o,[8,9,10,12]),r*1.25,{d0:.6,d1:1.1,r:.15,sw:.9});o.tr=mkTrails(rand,N(o,[10,12,14,18]),r*3.2,{up:true,life:.6,spread:3.8});rocks(o.x,o.y,r*.7,'#5d5a66',N(o,[6,8,11,14]),1.25);sparks(o.x,o.y,'#ffffff',N(o,[10,13,16,20]),r*3.4,{life:.9,size:1.7})}
  snowDust(c,o.x,o.y,o.sk,clamp(t/.7,0,1),1.3,4,.4,sDust);snowDust(c,o.x,o.y,o.du,clamp(t/.6,0,1),1.35,12,.46,sDust);
  c.globalCompositeOperation='lighter';if(t<.14){const g=1-t/.14;glow(c,'#ffffff',o.x,o.y,r*.4*(1+t*3),g*.75);glow(c,'#b1c6d7',o.x,o.y,r*1.15,g*.4)}drawTrails(c,o.x,o.y,o.tr,t,'#e6f1fb');
  for(const h of o.marks||[]){const e=h.e,er=e.r||10;if(!(e.hp>0)){e.gLift=0;continue}if(!h.top){h.top=(44+26*hsh(h.i||0,o.seed%47))*K*(e.type==='boss'?.3:1);h.air=o.air*(.86+.14*hsh(h.i||0,5))}const u=clamp(t/h.air,0,1);
    if(u<1)e.gLift=h.top*4*u*(1-u);else{e.gLift=0;if(!h.dn){h.dn=true;h.tl=t;h.x=e.x;h.y=e.y;h.pf=mkPuffs(srand(o.seed+(h.i||0)*7+1),4,er*2,{d0:.2,d1:1.1,r:.4});shake=Math.max(shake,1);sparks(e.x,e.y+er*.6,'#eaf2ff',3,180,{dir:-Math.PI/2,spread:2.4,life:.5})}}
    if(h.dn&&t-h.tl<.45)snowDust(c,h.x,h.y+er*.5,h.pf,(t-h.tl)/.45,1.2,5,.45,sDust)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 진압 태세(방호 진형을 대신함): 발을 구를 때마다 흙먼지 물결이 바닥을 타고 퍼져 나가고, 물결이 지나는 자리의 적들이 차례로 들썩이며 밀려남
R0.tremor=(c,o,q,age)=>{const u=clamp(age/.5,0,1),g=1-Math.pow(1-u,2);soft(c,'#020306',o.x,o.y,o.r*(.35+.75*g),.45*(1-u));band(c,o.x,o.y,o.r*(.15+.95*g),o.r*.32,'#020306',.3*(1-u),0);c.globalCompositeOperation='lighter';band(c,o.x,o.y,o.r*(.2+.95*g),o.r*.24,'#b1c6d7',.1*(1-u),0);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.tremor=(c,o,q,age)=>{const r=o.r;if(!o.init){o.init=true;shake=Math.max(shake,o.first?6.5:3.5);if(o.first)hitStopFx(N(o,[20,26,32,40]));const rand=srand(o.seed);o.du=mkPuffs(rand,N(o,[18,20,22,26]),r,{d0:.3,d1:1.05,r:.15,sw:.8});o.ct=mkPuffs(rand,3,r*.22,{d0:.1,d1:1,r:.45});rocks(o.x,o.y,r*.5,'#5d5a66',N(o,[2,3,4,5]),.8);sparks(o.x,o.y,'#eaf2ff',o.first?8:4,r*2.4,{life:.6,size:1.3})}
  snowDust(c,o.x,o.y,o.du,clamp(age/.55,0,1),1.25,5,.4,sDust);snowDust(c,o.x,o.y,o.ct,clamp(age/.4,0,1),1,8,.22,sDust);
  for(const e of enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-o.x,e.y-o.y);if(d>r+(e.r||10))continue;const tw=age-d/r*.3;if(tw>0&&tw<.22)e.gLift=(e.type==='boss'?4:11)*Math.sin(Math.PI*tw/.22);else if(tw>=.22&&tw<.32)e.gLift=0}
  c.globalCompositeOperation='lighter';if(age<.1)glow(c,'#ffffff',o.x,o.y,r*.2,(1-age/.1)*.5);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 2026-12-05 다섯 번째 손질 =================
// 차원문: 허공에 금이 가고, 이빨처럼 들쭉날쭉한 위아래 가장자리가 벌어지는 틈. 속은 칠흑, 가장자리만 날 선 보랏빛
function sGate(){return tex('gate2',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,ax=Math.abs(x);o[0]=o[1]=o[2]=0;o[3]=0;if(ax>=1)return;const tri=v=>Math.abs(2*(v-Math.floor(v+.5))),h0=.62*Math.pow(1-Math.pow(ax,1.7),.9),hw=h0*(y<0?1-.34*tri(u*9+.3)-.14*fbm(u*23,1,2):1-.34*tri(u*7+.65)-.14*fbm(u*19,4,2)),dy=Math.abs(y)-hw;
  if(dy<0){const eg=Math.pow(clamp(1+dy/Math.max(.02,hw),0,1),10);o[0]=5+185*eg;o[1]=2+140*eg;o[2]=10+245*eg;o[3]=1}
  else{const rim=Math.exp(-dy*70),gl=Math.exp(-dy*10)*.34;o[0]=150+105*rim;o[1]=90+150*rim;o[2]=255;o[3]=clamp(rim+gl,0,1)}
  o[3]*=clamp((1-ax)*10,0,1)*clamp((1-Math.abs(y))*8,0,1)})}
function drawGate(c,x,y,ang,L,open,al){if(al<=.02||open<=.004)return;const S=sGate(),hh=L*open;c.save();c.translate(x,y);c.rotate(ang);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al,0,1);c.drawImage(S,-L,-hh,L*2,hh*2);c.restore();c.globalAlpha=1}
// ---- 차원 검격(작게, 허공에 뜬 문): 허공에 금이 감 → 위아래로 벌어지며 주변의 빛을 빨아들임 → 촹, 문을 비스듬히 벰 → 둘로 어긋나며 닫히고 조각이 흩어짐
R0.razegate=(c,o,q,age)=>{const f=1-easeIn(q),g=ease(clamp(age/.4,0,1)),L=o.r*.55;c.save();c.translate(o.x,o.y);c.scale(1,.42);soft(c,'#040208',0,0,L*1.5*g,.6*f);c.restore();c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,L*1.3,.1*g*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.razegate=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]),H=o.hold,A=-.1,L=r*.55,gx=o.x,gy=o.y-24*K,B=A+.62,cb=Math.cos(B),sb=Math.sin(B);
  if(!o.kit){const rand=srand(o.seed);o.kit={tr:mkTrails(rand,N(o,[10,12,14,18]),r*2.6,{up:true,life:.55,spread:3.6}),du:mkPuffs(rand,N(o,[6,7,8,9]),r*.6,{d0:.15,d1:1.1,r:.26,sw:.5}),fl:mkPuffs(rand,N(o,[4,5,6,7]),L*.9,{d0:.1,d1:1,r:.35}),gl:mkShards(rand,N(o,[7,8,10,12]),r*2.4,8*K)}}const Kt=o.kit;
  const k1=clamp(age/.12,0,1),k2=clamp((age-.12)/.34,0,1),ob=k2<1?easeOutBack(k2):1,open=(.03+.5*ob)*(1+.03*Math.sin(age*11));
  if(age<H){drawGate(c,gx,gy,A,L*(.2+.8*ease(k1)),open,1);c.globalCompositeOperation='lighter';if(age<.22)drawStreak(c,ST_W(),gx,gy,A,L*1.05,2.2*K,1-age/.22,k1);glow(c,o.color,gx,gy,L*1.1,.12*k2*(1+.3*Math.sin(age*13)));
    if(k2>0)for(let i=0;i<10;i++){const u=((age*2.2+hsh(i,o.seed%53))%1),a=hsh(i,o.seed%29)*TAU,D=(L*.5+90*K*hsh(i,9))*(1-u)+L*.12,px=gx+Math.cos(a)*D*1.25,py=gy+Math.sin(a)*D*.75;drawStreak(c,ST_V(),px,py,Math.atan2(gy-py,gx-px),6+10*u,1.5,.75*Math.sin(Math.PI*u)*k2)}
    if(age>.25&&Math.random()<.6){const a=rnd(0,TAU),d=rnd(50,100)*K;part({kind:'mote',x:gx+Math.cos(a)*d,y:gy+Math.sin(a)*d*.7,vx:-Math.cos(a)*d*4,vy:-Math.sin(a)*d*2.8,life:.22,color:Math.random()<.5?'#e7d6ff':'#b48cff',size:rnd(1,1.6),drag:.6})}}
  else{const t=age-H;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,15]));hitStopFx(N(o,[36,44,52,64]));for(let i=0;i<N(o,[12,14,18,22]);i++){const a=B+(Math.random()<.5?0:Math.PI)+rnd(-.5,.5),v=rnd(160,460);part({kind:'spark',x:gx,y:gy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.22,.5),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.5})}}
    if(t<.16){const u=t/.16,off=L*.28*ease(u),op=.53*(1-easeIn(u));drawGate(c,gx+cb*off,gy+sb*off,A,L,op,1-u*.3);drawGate(c,gx-cb*off,gy-sb*off,A,L,op,1-u*.3)}
    snowDust(c,gx,gy,Kt.fl,clamp(t/.5,0,1),1.2,9,.3,sFlameV,'lighter');snowDust(c,o.x,o.y,Kt.du,clamp(t/.6,0,1),1.3,7,.38,sDust);drawShards(c,gx,gy,Kt.gl,t-.03,sGlass());
    const dr=clamp(t/.04,0,1);if(t<.8)drawStreak(c,ST_V(),gx,gy,B,L*2.3,3*K,.6*(1-t/.8),dr);if(t<.45)drawStreak(c,ST_V(),gx,gy,B,L*2.4,18*K,.75*(1-t/.45),dr);if(t<.12)drawStreak(c,ST_W(),gx,gy,B,L*2.3,5*K,1-t/.12,dr);
    c.globalCompositeOperation='lighter';if(t<.16){const g=1-t/.16;glow(c,'#ffffff',gx,gy,L*.45,g*.55);glow(c,o.color,gx,gy,L*1.8,g*.6)}drawTrails(c,gx,gy,Kt.tr,t,'#c9a2ff')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 발도 일섬(검기 방출을 대신함): 기를 모음 → 눈 깜짝할 새 긋는 한 줄 → 한 박자 뒤, 베인 자리가 벌어지며 터짐
const IA_H0=.22,IA_B0=.16;
R0.iaiold=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),L=o.L,mx=o.x+ca*L/2,my=o.y+sa*L/2,f=1-easeIn(q);c.save();c.translate(mx,my);c.rotate(o.ang);c.scale(1,.16);soft(c,'#040208',0,0,L*.62,.55*f*Math.min(1,age*7));c.restore();if(age>=IA_H0){const t=age-IA_H0;c.globalCompositeOperation='lighter';drawStreak(c,ST_V(),mx,my+5,o.ang,L/2,34,.2*(1-clamp(t/.6,0,1)))}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.iaiold=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),ca=Math.cos(o.ang),sa=Math.sin(o.ang),L=o.L,mx=o.x+ca*L/2,my=o.y+sa*L/2;
  if(age<IA_H0){const k=age/IA_H0;c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,20+14*k,.2+.5*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(40,80);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#d9b8ff',size:1.3,drag:.5})}if(k>.65){const g=(k-.65)/.35;drawStreak(c,ST_W(),o.x+ca*12,o.y+sa*12,o.ang+Math.PI/2,12*g,1.8,g)}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-IA_H0;if(!o.cut){o.cut=true;shake=Math.max(shake,N(o,[5,6,8,10]));hitStopFx(N(o,[18,24,30,38]));sparks(o.x+ca*L,o.y+sa*L,'#e7d6ff',6,340,{dir:o.ang,spread:.8,life:.6,size:1.3})}
  const dr=clamp(t/.045,0,1);if(t<IA_B0+.5)drawStreak(c,ST_V(),mx,my,o.ang,L/2,2.4*K,.8*(t<IA_B0?1:1-(t-IA_B0)/.5),dr);if(t<.3)drawStreak(c,ST_V(),mx,my,o.ang,L/2,15*K,.6*(1-t/.3),dr);if(t<.14)drawStreak(c,ST_W(),mx,my,o.ang,L/2,5*K,1-t/.14,dr);
  if(t>=IA_B0){const b=t-IA_B0;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[30,38,46,56]));const rand=srand(o.seed);o.pf=[.2,.5,.8].map(u=>[o.x+ca*L*u,o.y+sa*L*u,mkPuffs(rand,3,L*.12,{d0:.1,d1:1,r:.5})]);o.du=mkPuffs(rand,N(o,[5,6,7,8]),L*.3,{d0:.2,d1:1.1,r:.3});
      for(let i=0;i<N(o,[12,14,18,22]);i++){const u=Math.random(),a=o.ang+(Math.random()<.5?1:-1)*Math.PI/2+rnd(-.5,.5),v=rnd(120,380);part({kind:'spark',x:o.x+ca*L*u,y:o.y+sa*L*u,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.7),drag:2.6})}
      o.hits=enemies.filter(e=>{if(!(e.hp>0))return false;const dx=e.x-o.x,dy=e.y-o.y,f=dx*ca+dy*sa,l=Math.abs(-dx*sa+dy*ca);return f>0&&f<L&&l<(e.r||10)+o.r*.12}).slice(0,10).map(e=>({x:e.x,y:e.y-(e.r||10)*.4,a:o.ang+rnd(-1,1),r:(e.r||10)*1.7}))}
    if(b<.3)drawRift(c,mx,my,o.ang,L/2,.035*Math.sin(Math.PI*clamp(b/.3,0,1)),1);
    if(b<.28)drawStreak(c,ST_V(),mx,my,o.ang,L/2*1.04,30*K,.75*(1-b/.28));if(b<.1)drawStreak(c,ST_W(),mx,my,o.ang,L/2,9*K,1-b/.1);
    if(b<.2)for(const h of o.hits)drawSlash(c,SQ_V(),h.x-Math.cos(h.a)*h.r*.5,h.y-Math.sin(h.a)*h.r*.5,h.r,h.a,clamp(b/.05,0,1),1-b/.2,0);
    for(const f of o.pf)snowDust(c,f[0],f[1],f[2],clamp(b/.45,0,1),.8,8,.2,sFlameV,'lighter');snowDust(c,mx,my,o.du,clamp(b/.6,0,1),1.2,7,.3,sDust)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 섬광 강타(파쇄 강타를 대신함): 방패가 번쩍 → 앞쪽 부채꼴로 빛의 충격이 터져 나감 → 충격의 앞머리가 밀려가며 먼지가 일어남
function sCone(){return tex('cone2',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a)/.75;o[0]=170;o[1]=205;o[2]=245;o[3]=0;if(ta>=1||r>=1)return;const af=Math.pow(1-ta*ta,1.2),rf=Math.pow(1-r,.55)*clamp(r*7,0,1),rays=.45+.85*fbm(a*9+3,r*1.5,3),wh=Math.pow(1-r,3);o[0]=170+85*wh;o[1]=205+50*wh;o[2]=245+10*wh;o[3]=clamp(af*rf*rays,0,1)})}
R0.flare=(c,o,q,age)=>{if(age<.1)return;const t=age-.1,f=1-clamp(t/.5,0,1);c.globalCompositeOperation='lighter';c.save();c.translate(o.x,o.y+5);c.rotate(o.ang);c.globalAlpha=.3*f;c.drawImage(sCone(),-o.r,-o.r,o.r*2,o.r*2);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.flare=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]),S=sShieldE(),hx=o.x+ca*20,hy=o.y+sa*20-4,R=o.r;
  if(age<.1){const k=age/.1;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',hx,hy,26*K*(1.4-.6*k),.2+.5*k);c.globalCompositeOperation='source-over';img(c,S,hx,hy,18*K*easeOutBack(k),k);c.globalAlpha=1;return}
  const t=age-.1;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[8,10,12,14]));hitStopFx(N(o,[34,42,50,60]));const rand=srand(o.seed);o.du=mkPuffs(rand,30,R,{d0:.2,d1:1.05,r:.15,sw:.3}).filter(pf=>Math.abs(Math.atan2(Math.sin(pf.a-o.ang),Math.cos(pf.a-o.ang)))<.7);for(let i=0;i<N(o,[14,16,20,24]);i++){const a=o.ang+rnd(-.7,.7),v=rnd(200,520);part({kind:'spark',x:hx,y:hy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.4})}}
  snowDust(c,o.x,o.y,o.du,clamp(t/.6,0,1),1.3,7,.42,sDust);c.globalCompositeOperation='lighter';
  if(t<.4){const al=t<.05?t/.05:1-(t-.05)/.35,sc=.6+.4*ease(clamp(t/.08,0,1));c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.globalAlpha=clamp(al,0,1);c.drawImage(sCone(),-R*sc,-R*sc,R*2*sc,R*2*sc);c.restore();c.globalAlpha=1}
  if(t<.22){const u=t/.22,d=R*(.25+.75*ease(u)),rr=R*.5*(1+.6*u);drawSlash(c,SQ_S(),o.x+ca*(d-rr*.86),o.y+sa*(d-rr*.86),rr,o.ang,1,(1-u)*.8,0)}
  if(t<.25){c.globalCompositeOperation='source-over';img(c,S,hx,hy,18*K*(1+.5*t/.25),1-t/.25);c.globalCompositeOperation='lighter';img(c,S,hx,hy,18*K*(1+.5*t/.25),.5*(1-t/.25))}
  c.globalCompositeOperation='lighter';if(t<.12)glow(c,'#ffffff',hx,hy,30*K,(1-t/.12)*.8);c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 수호 장벽(진압 태세를 대신함): 앞에 빛의 장벽이 바닥에서 솟음 → 닿는 적은 번쩍이며 튕겨 남 → 사라질 때 조각나며 앞으로 터짐
function sCurtain(){return tex('curtain3',256,(u,w,o)=>{const x=u*2-1,v=1-w,base=Math.pow(1-v,.75),st=.55+.75*fbm(u*22,v*2.2,3),bl=Math.exp(-v*22),ex=clamp((1-Math.abs(x))*7,0,1);o[0]=140+115*bl;o[1]=190+65*bl;o[2]=245+10*bl;o[3]=clamp(base*st*.95+bl,0,1)*ex*clamp((1-v)*4,0,1)})}
function wallDraw(c,S,cx,cy,dx,dy,W,Hh,al){if(al<=.02||Hh<1)return;const lean=-.62*(1-Math.abs(dx));c.save();c.translate(cx,cy);c.transform(dx,dy,lean,1,0,0);c.globalAlpha=clamp(al,0,1);c.drawImage(S,-W,-Hh,2*W,Hh);c.restore();c.globalAlpha=1}
R0.bulwark=(c,o,q,age)=>{const wa=o.ang+Math.PI/2,f=Math.min(1,age*6)*(1-clamp((age-(o.dur-.28))/.28,0,1));c.save();c.translate(o.x,o.y);c.rotate(wa);c.scale(1,.25);soft(c,'#030509',0,0,o.W*1.1,.5*f);c.restore();c.globalCompositeOperation='lighter';drawStreak(c,ST_S(),o.x,o.y,wa,o.W,9,.55*f*(.8+.2*Math.sin(age*9)));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.bulwark=(c,o,q,age)=>{const wa=o.ang+Math.PI/2,dx=Math.cos(wa),dy=Math.sin(wa),ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]),S=sCurtain(),E=o.dur-.28,Hh=70*K;c.globalCompositeOperation='lighter';
  if(age<E){const up=easeOutBack(clamp(age/.22,0,1));if(!o.init){o.init=true;shake=Math.max(shake,4);for(let i=0;i<8;i++){const u=rnd(-1,1)*o.W;part({kind:'spark',x:o.x+dx*u,y:o.y+dy*u,vx:rnd(-30,30),vy:rnd(-220,-80),life:rnd(.2,.4),color:'#ffffff',size:1.3,drag:2})}}
    wallDraw(c,S,o.x,o.y,dx,dy,o.W,Hh*up,.7+.12*Math.sin(age*7));wallDraw(c,S,o.x+dx*3,o.y+dy*3,dx,dy,o.W*.96,Hh*up*.8,.3+.1*Math.sin(age*11+1));
    for(const e of enemies){if(!(e.hp>0))continue;const ex=e.x-o.x,ey=e.y-o.y,al=ex*dx+ey*dy,fr=ex*ca+ey*sa;if(Math.abs(al)>o.W||Math.abs(fr)>(e.r||10)+14)continue;if(Math.random()<.14){c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x+dx*al,o.y+dy*al-12,14,.7);part({kind:'spark',x:o.x+dx*al,y:o.y+dy*al-10,vx:ca*(fr>=0?1:-1)*rnd(60,160)+rnd(-40,40),vy:sa*(fr>=0?1:-1)*rnd(60,160)+rnd(-60,10),life:rnd(.15,.3),color:'#eaf2ff',size:1.3,drag:2.4})}}
    if(Math.random()<.35){const u=rnd(-1,1)*o.W;part({kind:'mote',x:o.x+dx*u,y:o.y+dy*u-rnd(0,10),vx:rnd(-6,6),vy:rnd(-70,-30),life:rnd(.4,.7),color:Math.random()<.6?'#cfe4f8':'#ffffff',size:rnd(.9,1.5),drag:.4})}}
  else{const t=age-E;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[7,9,11,13]));hitStopFx(N(o,[28,34,42,50]));const rand=srand(o.seed);o.gl=mkShards(rand,N(o,[8,10,12,14]),o.W*2.2,9*K);o.du=mkPuffs(rand,N(o,[6,7,8,9]),o.W*.7,{d0:.2,d1:1.1,r:.28,sw:.4});for(let i=0;i<N(o,[14,16,20,24]);i++){const u=rnd(-1,1)*o.W,a=o.ang+rnd(-.6,.6),v=rnd(160,460);part({kind:'spark',x:o.x+dx*u,y:o.y+dy*u-rnd(0,24),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.4})}}
    if(t<.12)wallDraw(c,S,o.x,o.y,dx,dy,o.W,Hh*(1+.5*t/.12),1-t/.12);drawShards(c,o.x+ca*8,o.y+sa*8-20,o.gl,t,sGlass());snowDust(c,o.x+ca*24,o.y+sa*24,o.du,clamp(t/.28,0,1),1.3,7,.4,sDust);
    c.globalCompositeOperation='lighter';if(t<.25){const u=t/.25,rr=o.W*(.9+.5*u);drawSlash(c,SQ_S(),o.x+ca*(o.W*.2+o.W*.5*u-rr*.86),o.y+sa*(o.W*.2+o.W*.5*u-rr*.86),rr,o.ang,1,(1-u)*.8,0)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 2026-12-05 여섯 번째 손질: 굵은 붓결의 베기(안쪽은 먹빛, 바깥 날은 흰빛) =================
function sSlashInk(span=1.35){return tex('slashink3_'+span,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=o[1]=o[2]=0;o[3]=0;if(ta>=1||r>1)return;const ro=.9-.08*ta*ta,th=.42*Math.pow(1-Math.pow(ta,1.3),.8)+.01,v=(r-(ro-th))/th;if(v<0||v>1.06)return;
  const br=fbm(a*14+2,r*5,3),streak=fbm(a*40,r*2,2),body=clamp(v*1.25+(br-.5)*.9,0,1),core=Math.exp(-Math.pow((v-.9)/.09,2));let R,G,B;if(v<.4){const k=v/.4;R=18+60*k;G=6+20*k;B=38+110*k}else{const k=(v-.4)/.6;R=78+110*k;G=26+90*k;B=148+107*k}
  o[0]=R+(255-R)*core;o[1]=G+(255-G)*core;o[2]=B+(255-B)*core;o[3]=clamp(body*1.1+core,0,1)*Math.pow(1-Math.pow(ta,2.2),1.2)*clamp((1.06-v)*14,0,1)*clamp((1-r)*14,0,1)*(.75+.25*streak)})}
function drawInk(c,spr,x,y,R,ang,k,al,dir=1){if(al<=.02||k<=0)return;c.save();c.translate(x,y);c.rotate(ang-dir*(1-ease(clamp(k,0,1)))*1.25);if(dir<0)c.scale(1,-1);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al,0,1);c.drawImage(spr,-R,-R,R*2,R*2);c.restore();c.globalAlpha=1}
// 반월 모양으로 벌어진 차원의 틈(속은 칠흑, 양 가장자리는 보랏빛)
function sRiftArc(span=1.35,TH=.2){return tex('riftarc3_'+span+'_'+TH,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=o[1]=o[2]=0;o[3]=0;if(ta>=1||r>1)return;const ro=.86-.08*ta*ta,th=(TH*Math.pow(1-Math.pow(ta,1.6),.9)+.004)*(1+.3*(fbm(a*8,3,2)-.5)),dv=Math.abs(r-(ro-th/2))/(th/2);
  if(dv<1){const eg=Math.pow(dv,6);o[0]=6+190*eg;o[1]=2+140*eg;o[2]=14+241*eg;o[3]=1}else{o[0]=190;o[1]=140;o[2]=255;o[3]=Math.exp(-(dv-1)*3.2)*.8}
  o[3]*=(1-Math.pow(ta,3))*clamp((1-r)*14,0,1)})}
// ---- 차원 발도: 자세를 낮추고 기를 모음(주변이 어두워짐) → 발도, 앞을 크게 가르는 굵은 반월 → 한 박자 뒤 맞은 적마다 잔 베기 세 번 → 터짐
// 가는 호 한 줄(칭 하는 섬광)
function sArcLine(key,R,G,B,span=1.35){return tex('arcline_'+key+span,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(ta>=1||r>1)return;const ro=.76-.08*ta*ta,d=Math.abs(r-ro),core=Math.exp(-Math.pow(d/.012,2)),gl=Math.exp(-d/.05)*.45,tp=Math.pow(1-Math.pow(ta,2.4),1.1);o[0]=R+(255-R)*core;o[1]=G+(255-G)*core;o[2]=B+(255-B)*core;o[3]=clamp(core+gl,0,1)*tp*clamp((1-r)*14,0,1)})}
const AL_W=()=>sArcLine('w',245,240,255),AL_V=()=>sArcLine('v',165,95,255);
const IA_H=.22,IA_B=.34,IA_F=.14;
R0.iaiarc=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),R=o.r,f=1-easeIn(q),dim=age<IA_H+.3?Math.min(1,age*7)*(age<IA_H?1:1-(age-IA_H)/.3):0;if(dim>0)soft(c,'#020106',o.x+ca*R*.4,o.y+sa*R*.4,R*1.9,.62*dim);soft(c,'#040208',o.x+ca*R*.5,o.y+sa*R*.5,R*.9,.4*f);
  if(age>=IA_H){const t=age-IA_H;c.globalCompositeOperation='lighter';if(t<.5)drawSlash(c,SQ_V(),o.x-ca*R*.12,o.y-sa*R*.12+6,R*1.02,o.ang,1,.3*(1-t/.5),0,o.dir||1)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.iaiarc=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),ca=Math.cos(o.ang),sa=Math.sin(o.ang),R=o.r,dir=o.dir||1,bx=o.x-ca*R*.12,by=o.y-sa*R*.12;
  if(age<IA_H){const k=age/IA_H;c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,18+16*k,.25+.5*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(40,85);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#d9b8ff',size:1.3,drag:.5})}if(k>.6){const g=(k-.6)/.4;drawStreak(c,ST_W(),o.x+ca*12,o.y+sa*12,o.ang+Math.PI/2,14*g,2,g)}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-IA_H;if(!o.cut){o.cut=true;shake=Math.max(shake,N(o,[8,10,12,14]));hitStopFx(N(o,[40,48,56,66]));for(let i=0;i<N(o,[12,14,18,22]);i++){const a=o.ang+rnd(-1.2,1.2),v=rnd(200,520);part({kind:'spark',x:o.x+Math.cos(a)*R*.8,y:o.y+Math.sin(a)*R*.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.6})}
    o.hits=enemies.filter(e=>{if(!(e.hp>0))return false;const r=e.r||10,dx=e.x-cx,dy=e.y-cy,al=dx*ux+dy*uy,pp=Math.abs(-dx*uy+dy*ux);return Math.hypot(e.x-o.x,e.y-o.y)<r+26||(Math.abs(al)<=HL+r&&pp<=46+r)}).slice(0,10).map((e,i)=>({e,x:e.x,y:e.y-(e.r||10)*.4,r:(e.r||10)*1.8,a:[rnd(0,TAU),rnd(0,TAU),rnd(0,TAU)]}));o.du=mkPuffs(srand(o.seed),N(o,[6,7,8,10]),R*.7,{d0:.3,d1:1.1,r:.26,sw:.5})}
  // 칭: 가늘고 새하얀 섬광 한 줄 → 보랏빛으로 물듦 → 그 선을 따라 차원이 갈라져 벌어짐 → 닫히며 터짐
  const k=clamp(t/.05,0,1),RT=IA_B+IA_F,wv=clamp((t-.1)/.12,0,1),lv=t<.16?-1:Math.min(3,Math.floor((t-.16)/.05));
  if(lv>=0&&t<RT+.14){const ro=t<RT?1:1-(t-RT)/.14;drawInk(c,sRiftArc(1.35,[.05,.1,.16,.2][lv]),bx,by,R*(.985+.01*Math.sin(t*38)),o.ang,1,ro,dir);c.globalCompositeOperation='lighter';drawSlash(c,SQ_V(),bx,by,R*.99,o.ang,1,.3*ro*(.8+.2*Math.sin(t*26)),0,dir);
    if(t<RT)for(let i=0;i<2;i++){const a=o.ang+rnd(-1.2,1.2),sd=Math.random()<.5?1:-1,d0=R*.76+sd*rnd(30,70);part({kind:'mote',x:bx+Math.cos(a)*d0,y:by+Math.sin(a)*d0,vx:-Math.cos(a)*sd*rnd(180,300),vy:-Math.sin(a)*sd*rnd(180,300),life:.16,color:Math.random()<.5?'#e7d6ff':'#b48cff',size:rnd(1,1.6),drag:.6})}}
  c.globalCompositeOperation='lighter';
  if(t<.3){const fo=t<.22?1:1-(t-.22)/.08;drawSlash(c,AL_W(),bx,by,R*1.13,o.ang,k,(1-wv)*fo,0,dir);drawSlash(c,AL_W(),bx,by,R*1.13,o.ang,k,(1-wv)*fo*.7,0,dir);drawSlash(c,AL_V(),bx,by,R*1.13,o.ang,k,wv*fo,0,dir);drawSlash(c,AL_V(),bx,by,R*1.135,o.ang,k,wv*fo*.8,0,dir)}
  if(t<.14){const g=1-t/.14,ea=o.ang+dir*1.15*ease(k),ex=bx+Math.cos(ea)*R*.86,ey=by+Math.sin(ea)*R*.86;glow(c,'#ffffff',ex,ey,16*K,g);drawStreak(c,ST_W(),ex,ey,ea+Math.PI/2,26*K,1.6,g)}
  if(t>=RT&&t<RT+.14){drawSlash(c,SQ_W(),bx,by,R*.97,o.ang,1,(1-(t-RT)/.14)*.9,0,dir);drawSlash(c,SQ_V(),bx,by,R*1.02,o.ang,1,(1-(t-RT)/.14)*.6,0,dir)}
  if(t<.1){const g=1-t/.1;glow(c,'#ffffff',o.x+ca*R*.55,o.y+sa*R*.55,R*.3,g*.35)}if(t>.12&&t<.4){const g=Math.sin(Math.PI*(t-.12)/.28);glow(c,o.color,o.x+ca*R*.5,o.y+sa*R*.5,R*1.1,g*.3)}
  snowDust(c,o.x+ca*R*.5,o.y+sa*R*.5,o.du,clamp(t/.6,0,1),1.3,7,.36,sDust);
  // 한 박자 뒤: 맞은 적마다 잔 베기 세 번, 그리고 터짐
  if(t>=IA_B)for(const h of o.hits){const hx=h.e.hp>0?h.e.x:h.x,hy=h.e.hp>0?h.e.y-(h.e.r||10)*.4:h.y;for(let j=0;j<3;j++){const tj=t-IA_B-j*.045;if(tj<0||tj>.22)continue;const aj=h.a[0]+(j-1)*.16,ox=-Math.sin(h.a[0])*(j-1)*h.r*.34,oy=Math.cos(h.a[0])*(j-1)*h.r*.34;drawStreak(c,ST_W(),hx+ox,hy+oy,aj,h.r,2.2*K,(1-tj/.22)*.95,clamp(tj/.03,0,1));drawStreak(c,ST_V(),hx+ox,hy+oy,aj,h.r*1.1,7*K,(1-tj/.22)*.6,clamp(tj/.03,0,1))}
    const tf=t-IA_B-IA_F;if(tf>=0){if(!h.pop){h.pop=true;shake=Math.max(shake,3.5);sparks(hx,hy,'#e7d6ff',5,260,{life:.6,size:1.3});h.pf=mkPuffs(srand(o.seed+h.r*7|0),3,h.r*.8,{d0:.1,d1:1,r:.5})}c.globalCompositeOperation='lighter';if(tf<.12){glow(c,'#ffffff',hx,hy,h.r*.7,(1-tf/.12)*.8);glow(c,o.color,hx,hy,h.r*1.5,(1-tf/.12)*.5)}if(tf<.4)snowDust(c,hx,hy,h.pf,tf/.4,.8,8,.22,sFlameV,'lighter')}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 섬광 강타(연출 보강): 주변이 순간 어두워짐 → 방패가 번쩍 → 빛의 부채꼴과 겹겹이 밀려 나가는 충격의 앞머리, 빛살이 달려 나감 → 맞은 적이 하얗게 번쩍 → 바닥에 남는 빛
R0.flare=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),R=o.r;if(age>=.1&&age<.2){c.globalCompositeOperation='lighter';glow(c,'#eaf2ff',o.x+ca*R*.45,o.y+sa*R*.45,R*1.5,.3*(1-(age-.1)/.1));c.globalCompositeOperation='source-over'}if(age<.1+.25){const dm=age<.1?age/.1:1-(age-.1)/.25;soft(c,'#010205',o.x+ca*R*.4,o.y+sa*R*.4,R*1.8,.66*dm)}if(age<.1){c.globalAlpha=1;return}const t=age-.1,f=1-clamp(t/.7,0,1);c.globalCompositeOperation='lighter';c.save();c.translate(o.x,o.y+5);c.rotate(o.ang);c.globalAlpha=.4*f;c.drawImage(sCone(),-R,-R,R*2,R*2);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.flare=(c,o,q,age)=>{const ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]),S=sShieldE(),hx=o.x+ca*22,hy=o.y+sa*22-4,R=o.r;
  if(age<.1){const k=age/.1;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',hx,hy,30*K*(1.5-.7*k),.2+.6*k);for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(40,90);part({kind:'mote',x:hx+Math.cos(a)*d,y:hy+Math.sin(a)*d,vx:-Math.cos(a)*d*9,vy:-Math.sin(a)*d*9,life:.1,color:'#e6f1fb',size:1.4,drag:.5})}c.globalCompositeOperation='source-over';img(c,S,hx,hy,24*K*easeOutBack(k),k);c.globalAlpha=1;return}
  const t=age-.1;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[10,12,14,17]));hitStopFx(N(o,[44,52,60,72]));const rand=srand(o.seed);o.du=mkPuffs(rand,34,R,{d0:.2,d1:1.05,r:.15,sw:.3}).filter(pf=>Math.abs(Math.atan2(Math.sin(pf.a-o.ang),Math.cos(pf.a-o.ang)))<.7);o.rays=[];for(let i=0;i<N(o,[9,10,12,14]);i++)o.rays.push([o.ang+(rand()-.5)*1.3,.6+rand()*.4,rand()*.06]);
    for(let i=0;i<N(o,[18,22,26,32]);i++){const a=o.ang+rnd(-.7,.7),v=rnd(240,620);part({kind:'spark',x:hx,y:hy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.5),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.9),drag:2.3})}
    o.hits=enemies.filter(e=>{if(!(e.hp>0))return false;const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy);return d<R+(e.r||10)&&Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-o.ang),Math.cos(Math.atan2(dy,dx)-o.ang)))<.72}).slice(0,12).map((e,i)=>{const d=Math.hypot(e.x-o.x,e.y-o.y);return {0:e.x,1:e.y-(e.r||10)*.4,2:(e.r||10),e,dl:.2+d/R*.18,i}})}
  snowDust(c,o.x,o.y,o.du,clamp(t/.6,0,1),1.35,7,.46,sDust);c.globalCompositeOperation='lighter';
  if(t<.45){const al=t<.04?t/.04:1-(t-.04)/.41,sc=.55+.45*ease(clamp(t/.07,0,1));c.save();c.translate(o.x,o.y);c.rotate(o.ang);c.globalAlpha=clamp(al,0,1);c.drawImage(sCone(),-R*sc,-R*sc,R*2*sc,R*2*sc);c.rotate(.12*Math.sin(t*30));c.globalAlpha=clamp(al*.6,0,1);c.drawImage(sCone(),-R*sc*1.08,-R*sc*1.08,R*2.16*sc,R*2.16*sc);if(t<.1){c.globalAlpha=clamp(1-t/.1,0,1)*.8;c.drawImage(sCone(),-R*sc*.7,-R*sc*.7,R*1.4*sc,R*1.4*sc)}c.restore();c.globalAlpha=1}
  for(let j=0;j<3;j++){const tj=t-j*.055;if(tj<0||tj>.26)continue;const u=tj/.26,d=R*(.22+.82*ease(u)),rr=R*(.42+.12*j)*(1+.5*u);drawSlash(c,j?SQ_S():SQ_W(),o.x+ca*(d-rr*.86),o.y+sa*(d-rr*.86),rr,o.ang,1,(1-u)*(j?.6:.9),0)}
  for(const ry of o.rays){const tr=t-ry[2];if(tr<0||tr>.24)continue;const u=tr/.24,d=R*(.15+.95*ease(u))*ry[1];drawStreak(c,ST_W(),o.x+Math.cos(ry[0])*d,o.y+Math.sin(ry[0])*d,ry[0],R*.14,2*K,(1-u)*.9)}
  if(t<.16)for(const h of o.hits){const g=1-t/.16;glow(c,'#ffffff',h[0],h[1],h[2]*1.6,g*.85)}
  // 빛이 맺힌 적들이 가까운 순서로 연달아 터짐
  for(const h of o.hits){const hx=h.e.hp>0?h.e.x:h[0],hy=h.e.hp>0?h.e.y-h[2]*.4:h[1],tp=t-h.dl;if(tp<-.14||tp>.45)continue;c.globalCompositeOperation='lighter';if(tp<0){const g=1+tp/.14;glow(c,'#ffffff',hx,hy,h[2]*(.5+.5*g),.7*g);continue}if(!h.pop){h.pop=true;shake=Math.max(shake,4.5);h.pf=mkPuffs(srand(o.seed+h.i*13+3),5,h[2]*2.4,{d0:.15,d1:1.1,r:.36});for(let i=0;i<8;i++){const a=rnd(0,TAU),v=rnd(160,420);part({kind:'spark',x:hx,y:hy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.42),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.5})}}
    if(tp<.16){const g=1-tp/.16;glow(c,'#ffffff',hx,hy,h[2]*(1.6+2.2*tp/.16),g*.95);glow(c,'#cfe4f8',hx,hy,h[2]*(3+3*tp/.16),g*.5)}snowDust(c,hx,hy,h.pf,clamp(tp/.45,0,1),1.2,9,.42,sSnow,'lighter')}
  if(t<.28){c.globalCompositeOperation='source-over';img(c,S,hx,hy,24*K*(1+.6*t/.28),1-t/.28);c.globalCompositeOperation='lighter';img(c,S,hx,hy,24*K*(1+.6*t/.28),.6*(1-t/.28))}
  c.globalCompositeOperation='lighter';if(t<.14){glow(c,'#ffffff',hx,hy,40*K,(1-t/.14)*.9);drawStreak(c,ST_W(),hx+ca*R*.2,hy+sa*R*.2,o.ang,R*.3,12*K,(1-t/.14)*.8)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 수호 장벽(구조 변경): 앞에 빛의 장벽이 솟아 버팀 → 장벽이 앞으로 밀려 나가며 길 위의 적을 쓸어 감 → 끝에서 조각나며 터짐
const bwPos=(o,age)=>age<o.hold?0:o.dist*easeIn(clamp((age-o.hold)/o.tv,0,1));
R0.bulwark=(c,o,q,age)=>{const wa=o.ang+Math.PI/2,ca=Math.cos(o.ang),sa=Math.sin(o.ang),d=bwPos(o,age),x=o.x+ca*d,y=o.y+sa*d,E=o.hold+o.tv,f=Math.min(1,age*6)*(1-clamp((age-E)/.2,0,1));c.save();c.translate(x,y);c.rotate(wa);c.scale(1,.25);soft(c,'#030509',0,0,o.W*1.1,.5*f);c.restore();c.globalCompositeOperation='lighter';drawStreak(c,ST_S(),x,y,wa,o.W,9,.55*f*(.8+.2*Math.sin(age*9)));
  if(age>o.hold&&d>6){const g=1-clamp((age-E)/.5,0,1);for(const sd of[-.7,0,.7])drawStreak(c,ST_S(),o.x+ca*d*.5+Math.cos(wa)*o.W*sd,o.y+sa*d*.5+Math.sin(wa)*o.W*sd,o.ang,d*.5,14,.22*g)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.bulwark=(c,o,q,age)=>{const wa=o.ang+Math.PI/2,dx=Math.cos(wa),dy=Math.sin(wa),ca=Math.cos(o.ang),sa=Math.sin(o.ang),K=N(o,[.9,1,1.1,1.25]),S=sCurtain(),E=o.hold+o.tv,Hh=70*K,d=bwPos(o,age),x=o.x+ca*d,y=o.y+sa*d,moving=age>=o.hold;c.globalCompositeOperation='lighter';
  if(age<E){const up=easeOutBack(clamp(age/.22,0,1));if(!o.init){o.init=true;shake=Math.max(shake,4);for(let i=0;i<8;i++){const u=rnd(-1,1)*o.W;part({kind:'spark',x:o.x+dx*u,y:o.y+dy*u,vx:rnd(-30,30),vy:rnd(-220,-80),life:rnd(.2,.4),color:'#ffffff',size:1.3,drag:2})}}
    if(moving){if(!o.go){o.go=true;shake=Math.max(shake,6);hitStopFx(N(o,[16,20,26,32]))}const u=(age-o.hold)/o.tv;for(let g=4;g>=1;g--){const dg=Math.max(0,d-g*o.dist*.06*u);wallDraw(c,S,o.x+ca*dg,o.y+sa*dg,dx,dy,o.W,Hh*(1-.05*g),.22/g)}
      drawSlash(c,SQ_S(),x-ca*o.W*.86+ca*14,y-sa*o.W*.86+sa*14,o.W,o.ang,1,.5+.2*Math.sin(age*40),0);for(let i=0;i<2;i++){const w=rnd(-1,1)*o.W;part({kind:'spark',x:x+dx*w,y:y+dy*w-rnd(0,30),vx:ca*rnd(80,260)+rnd(-60,60),vy:sa*rnd(80,260)+rnd(-60,60),life:rnd(.15,.3),color:'#ffffff',size:1.3,drag:3})}
      for(const sd of[-1,1])part({kind:'smoke',add:false,x:x+dx*o.W*sd,y:y+dy*o.W*sd,vx:-ca*50+rnd(-20,20),vy:-sa*50+rnd(-20,20),life:rnd(.3,.5),color:'#6a6a78',size:4,grow:14,drag:1.6})}
    wallDraw(c,S,x,y,dx,dy,o.W,Hh*up*(moving?1.12:1),(moving?.95:.7)+.12*Math.sin(age*7));wallDraw(c,S,x+dx*3,y+dy*3,dx,dy,o.W*.96,Hh*up*.8,.3+.1*Math.sin(age*11+1));
    for(const e of enemies){if(!(e.hp>0))continue;const ex=e.x-x,ey=e.y-y,al=ex*dx+ey*dy,fr=ex*ca+ey*sa;if(Math.abs(al)>o.W||Math.abs(fr)>(e.r||10)+14)continue;if(Math.random()<(moving?.4:.14)){c.globalCompositeOperation='lighter';glow(c,'#ffffff',x+dx*al,y+dy*al-12,14,.7);part({kind:'spark',x:x+dx*al,y:y+dy*al-10,vx:ca*rnd(60,160)+rnd(-40,40),vy:sa*rnd(60,160)+rnd(-60,10),life:rnd(.15,.3),color:'#eaf2ff',size:1.3,drag:2.4})}}
    if(!moving&&Math.random()<.35){const u=rnd(-1,1)*o.W;part({kind:'mote',x:o.x+dx*u,y:o.y+dy*u-rnd(0,10),vx:rnd(-6,6),vy:rnd(-70,-30),life:rnd(.4,.7),color:Math.random()<.6?'#cfe4f8':'#ffffff',size:rnd(.9,1.5),drag:.4})}}
  else{const t=age-E;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[9,11,13,15]));hitStopFx(N(o,[34,42,50,60]));const rand=srand(o.seed);o.gl=mkShards(rand,N(o,[10,12,14,16]),o.W*2.4,9*K);o.du=mkPuffs(rand,N(o,[7,8,9,10]),o.W*.8,{d0:.2,d1:1.1,r:.28,sw:.4});o.tr=mkTrails(rand,N(o,[8,10,12,14]),o.W*2.4,{up:true,life:.5,spread:3.2});for(let i=0;i<N(o,[16,18,22,26]);i++){const u=rnd(-1,1)*o.W,a=o.ang+rnd(-.7,.7),v=rnd(160,480);part({kind:'spark',x:x+dx*u,y:y+dy*u-rnd(0,24),vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.2,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.4})}}
    if(t<.12)wallDraw(c,S,x,y,dx,dy,o.W,Hh*(1+.5*t/.12),1-t/.12);drawShards(c,x+ca*8,y+sa*8-20,o.gl,t,sGlass());snowDust(c,x+ca*20,y+sa*20,o.du,clamp(t/.5,0,1),1.4,8,.45,sDust);
    c.globalCompositeOperation='lighter';if(t<.25){const u=t/.25,rr=o.W*(.9+.5*u);drawSlash(c,SQ_S(),x+ca*(o.W*.2+o.W*.5*u-rr*.86),y+sa*(o.W*.2+o.W*.5*u-rr*.86),rr,o.ang,1,(1-u)*.8,0)}if(t<.14){glow(c,'#ffffff',x,y-16,o.W*.5,(1-t/.14)*.6)}drawTrails(c,x,y-10,o.tr,t,'#e6f1fb')}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ================= 2026-12-05 일곱 번째 손질 =================
// ---- 심판의 빛(섬광 강타를 대신함): 방패에 빛이 모임 → 굵은 빛줄기가 뻗어 앞쪽을 부채꼴로 훑음 → 훑고 간 바닥이 달아올랐다가 한꺼번에 터짐
const SW_H_OLD=.12,SW_P_OLD=.25;
const swAold=(o,t)=>o.ang-o.span+2*o.span*clamp(t/o.tv,0,1);
R0.sweepold=(c,o,q,age)=>{const L=o.L,t=age-SW_H_OLD,ca=Math.cos(o.ang),sa=Math.sin(o.ang);if(age<SW_H_OLD+o.tv){const dm=Math.min(1,age/SW_H_OLD);soft(c,'#010205',o.x+ca*L*.45,o.y+sa*L*.45,L*1.2,.6*dm)}if(t<0){c.globalAlpha=1;return}
  const td=t-o.tv,heat=td<0?.16:td<SW_P_OLD?.16+.3*(td/SW_P_OLD):Math.max(0,.9*(1-(td-SW_P_OLD)/.3));c.globalCompositeOperation='lighter';if(heat>0)for(let i=0;i<=12;i++){const u=i/12;if(u*o.tv>t)break;const a=swAold(o,u*o.tv);drawStreak(c,td>=SW_P_OLD?ST_W():ST_S(),o.x+Math.cos(a)*L*.5,o.y+Math.sin(a)*L*.5+4,a,L*.5,(td>=SW_P_OLD?12:18),heat)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sweepold=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),S=sShieldE(),L=o.L,ca=Math.cos(o.ang),sa=Math.sin(o.ang),hx=o.x+ca*20,hy=o.y+sa*20-4;
  if(age<SW_H_OLD){const k=age/SW_H_OLD;c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',hx,hy,30*K*(1.5-.7*k),.2+.6*k);for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(40,90);part({kind:'mote',x:hx+Math.cos(a)*d,y:hy+Math.sin(a)*d,vx:-Math.cos(a)*d*8,vy:-Math.sin(a)*d*8,life:.11,color:'#e6f1fb',size:1.4,drag:.5})}c.globalCompositeOperation='source-over';img(c,S,hx,hy,22*K*easeOutBack(k),k);c.globalAlpha=1;return}
  const t=age-SW_H_OLD,td=t-o.tv;
  if(t<o.tv){if(!o.on){o.on=true;shake=Math.max(shake,N(o,[7,8,10,12]));hitStopFx(N(o,[20,26,32,40]))}shake=Math.max(shake,3);const a=swAold(o,t),bx=Math.cos(a),by=Math.sin(a),ox=o.x+bx*18,oy=o.y+by*18-4,mx=ox+bx*L*.5,my=oy+by*L*.5,fl=.85+.15*Math.sin(age*70),inn=clamp(t/.05,0,1);
    c.globalCompositeOperation='lighter';drawStreak(c,ST_S(),mx,my,a,L*.5*inn,36*K,.5*fl);drawStreak(c,ST_W(),mx,my,a,L*.5*inn,15*K,.9*fl);drawStreak(c,ST_W(),mx,my,a,L*.5*inn,5*K,1);glow(c,'#ffffff',ox,oy,34*K,.85);glow(c,'#cfe4f8',ox+bx*L*inn,oy+by*L*inn,30*K,.7*fl);
    for(let i=0;i<3;i++){const d=rnd(.1,1)*L;part({kind:'spark',x:ox+bx*d,y:oy+by*d,vx:-by*rnd(-220,220)+bx*rnd(0,120),vy:bx*rnd(-220,220)+by*rnd(0,120),life:rnd(.15,.32),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.7),drag:2.6})}
    for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-o.x,dy=e.y-o.y,al=dx*bx+dy*by,pp=Math.abs(-dx*by+dy*bx);if(al<0||al>L+(e.r||10)||pp>(e.r||10)+20)continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.4,(e.r||10)*1.7,.85)}
    c.globalCompositeOperation='source-over';img(c,S,hx,hy,22*K,1);c.globalCompositeOperation='lighter';img(c,S,hx,hy,22*K,.5)}
  else if(td>=SW_P_OLD){const b=td-SW_P_OLD;if(!o.pop){o.pop=true;shake=Math.max(shake,N(o,[10,12,14,17]));hitStopFx(N(o,[40,48,56,68]));const rand=srand(o.seed);const inS=pf=>Math.abs(Math.atan2(Math.sin(pf.a-o.ang),Math.cos(pf.a-o.ang)))<o.span+.05;o.du=mkPuffs(rand,36,L,{d0:.25,d1:1.02,r:.14,sw:.3}).filter(inS);o.wh=mkPuffs(rand,30,L,{d0:.3,d1:.95,r:.12,sw:.2}).filter(inS);for(let i=0;i<N(o,[22,26,30,36]);i++){const a=o.ang+rnd(-o.span,o.span),d=rnd(.2,1)*L,v=rnd(120,420);part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:Math.cos(a)*v*.5+rnd(-60,60),vy:Math.sin(a)*v*.5-rnd(40,260),life:rnd(.25,.55),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.9),drag:2.2})}}
    snowDust(c,o.x,o.y,o.du,clamp(b/.6,0,1),1.3,8,.44,sDust);snowDust(c,o.x,o.y,o.wh,clamp(b/.4,0,1),1.2,12,.5,sSnow,'lighter');c.globalCompositeOperation='lighter';
    if(b<.25){const u=b/.25;for(let j=0;j<2;j++){const rr=L*(.5+.22*j)*(1+.12*u);drawSlash(c,j?SQ_S():SQ_W(),o.x+ca*(L*(.5+.4*j)-rr*.86),o.y+sa*(L*(.5+.4*j)-rr*.86),rr,o.ang,1,(1-u)*(j?.55:.8),0)}}
    if(b<.14)glow(c,'#ffffff',o.x+ca*L*.5,o.y+sa*L*.5,L*.6,(1-b/.14)*.5)}
  if(t>=o.tv&&td<.2){c.globalCompositeOperation='source-over';img(c,S,hx,hy,22*K*(1+.4*td/.2),1-td/.2)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 수호 장벽(둥근 꼴): 촹, 빛의 장벽이 요원 둘레에 둥글게 솟음 → 점점 넓어지며 적을 밀어냄 → 스르륵 사라짐
function ringWall(c,S,cx,cy,rad,Hh,al,front){if(al<=.02||Hh<1)return;const n=Math.max(44,Math.round(rad/2.4)),sw=S.width/48;c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=(i+.5)/n*TAU,sy=Math.sin(a);if((sy>=0)!==front)continue;const px=cx+Math.cos(a)*rad,py=cy+sy*rad,w=Math.max(5,Math.abs(sy)*TAU*rad/n*2.2+3);c.globalAlpha=clamp(al*(front?.5:.28),0,1);c.drawImage(S,((i*7)%40)*sw+sw*4,0,sw,S.height,px-w/2,py-Hh*(front?1:.9),w,Hh*(front?1:.9))}c.globalAlpha=1}
const agRold=(o,age)=>o.r0+(o.r1-o.r0)*Math.pow(clamp(age/o.T,0,1),.8),agAold=(o,age)=>1;
R0.aegisring=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const R=agRold(o,age),al=agAold(o,age),K=N(o,[.9,1,1.1,1.25]),up=easeOutBack(clamp(age/.16,0,1));band(c,o.x,o.y,R,R*.3,'#020306',.3*al,0);c.globalCompositeOperation='lighter';band(c,o.x,o.y,R,16,'#b1c6d7',.34*al*(.85+.15*Math.sin(age*8)),0);if(age<.2)band(c,o.x,o.y,R,40,'#ffffff',.5*(1-age/.2),0);ringWall(c,sCurtain(),o.x,o.y,R,58*K*up,al*(.75+.1*Math.sin(age*7)),false);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.aegisring=(c,o,q,age)=>{const R=agRold(o,age),al=agAold(o,age),K=N(o,[.9,1,1.1,1.25]),up=easeOutBack(clamp(age/.16,0,1));
  if(!o.init){o.init=true;shake=Math.max(shake,N(o,[7,8,10,12]));hitStopFx(N(o,[24,30,36,44]));for(let i=0;i<N(o,[16,20,24,28]);i++){const a=rnd(0,TAU);part({kind:'spark',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R,vx:Math.cos(a)*rnd(40,160),vy:Math.sin(a)*rnd(40,160)-rnd(60,220),life:rnd(.22,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.2})}}
  ringWall(c,sCurtain(),o.x,o.y,R,58*K*up,al*(.8+.1*Math.sin(age*7)),true);c.globalCompositeOperation='lighter';if(age<.14)glow(c,'#ffffff',o.x,o.y,R*1.2,(1-age/.14)*.35);
  if(al>.3){for(let i=0;i<2;i++){if(Math.random()>.6*al)continue;const a=rnd(0,TAU);part({kind:'mote',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R-rnd(0,10),vx:rnd(-6,6),vy:rnd(-70,-30),life:rnd(.4,.7),color:Math.random()<.6?'#cfe4f8':'#ffffff',size:rnd(.9,1.5),drag:.4})}
    for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy)||1;if(Math.abs(d-R)>(e.r||10)+12||Math.random()>.16)continue;const cxp=o.x+dx/d*R,cyp=o.y+dy/d*R;glow(c,'#ffffff',cxp,cyp-12,14,.7);part({kind:'spark',x:cxp,y:cyp-10,vx:dx/d*rnd(60,160)+rnd(-40,40),vy:dy/d*rnd(60,160)+rnd(-60,10),life:rnd(.15,.3),color:'#eaf2ff',size:1.3,drag:2.4})}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 3차: 차원 발도(곧은 일섬), 수호 장벽(돔), 심판의 빛(방패를 들어 올림) ====
// 선 양쪽 화면을 선 방향으로 서로 어긋나게 밀어 "세상이 베여 어긋난" 모습을 만든다. 화면을 제 자신에게 다시 그리므로 짧은 순간에만 쓴다
function splitShift(c,x,y,la,HL,W,px){if(px<.5||!c.getTransform)return;const cv=c.canvas;if(!cv)return;try{const M=c.getTransform(),ux=Math.cos(la),uy=Math.sin(la),nx=-uy,ny=ux;
  for(const sd of [1,-1])for(let j=0;j<2;j++){const w0=W*j/2*sd,w1=W*(j+1)/2*sd,sh=px*(1-j*.5)*sd;c.save();c.beginPath();c.moveTo(x-ux*HL+nx*w0,y-uy*HL+ny*w0);c.lineTo(x+ux*HL+nx*w0,y+uy*HL+ny*w0);c.lineTo(x+ux*HL+nx*w1,y+uy*HL+ny*w1);c.lineTo(x-ux*HL+nx*w1,y-uy*HL+ny*w1);c.closePath();c.clip();c.setTransform(1,0,0,1,(M.a*ux+M.c*uy)*sh,(M.b*ux+M.d*uy)*sh);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(cv,0,0);c.restore()}}catch(err){}}
// ---- 차원 발도: 고요(화면이 어두워짐) → 칭, 곧고 가는 새하얀 일섬이 앞을 가로지름 → 선이 보랏빛으로 물듦 → 선을 따라 세상이 어긋나며 차원의 틈이 벌어짐 → 납도, 틈이 닫히며 터짐 → 맞은 적마다 잔 베기
const IB_TILT=.2;
function iaiGeo(o){const dir=o.dir||1,ca=Math.cos(o.ang),sa=Math.sin(o.ang),R=o.r,la=o.ang+dir*(Math.PI/2+IB_TILT);return{dir,ca,sa,R,la,ux:Math.cos(la),uy:Math.sin(la),cx:o.x+ca*R*.4,cy:o.y+sa*R*.4,HL:R*.82}}
R0.iai=(c,o,q,age)=>{const G=iaiGeo(o),R=G.R,dim=age<IA_H+.4?Math.min(1,age*7)*(age<IA_H+.24?1:1-(age-IA_H-.24)/.16):0;if(dim>0)soft(c,'#020106',G.cx,G.cy,R*1.7,.5*dim);
  if(age>=IA_H){const t=age-IA_H,f=t<.5?clamp((t-.08)/.12,0,1):Math.max(0,1-(t-.5)/.3);c.globalCompositeOperation='lighter';drawStreak(c,ST_V(),G.cx,G.cy+6,G.la,G.HL,58,.24*f)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.iai=(c,o,q,age)=>{SK.am=.62;try{  // 2026-12-07 사용자: 렌드 정신없음 → 밝기 낮춤, 먼지와 파편 줄임, 흔들림 1, 어두운 틈 층 옅게
  const K=N(o,[.9,1,1.1,1.25]),G=iaiGeo(o),{ca,sa,R,la,ux,uy,cx,cy,HL}=G,nx=-uy,ny=ux;
  if(age<IA_H){const k=age/IA_H;c.globalCompositeOperation='lighter';glow(c,o.color,o.x,o.y,36-22*k,.2+.55*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(40,85);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#d9b8ff',size:1.3,drag:.5})}if(k>.6){const g=(k-.6)/.4;drawStreak(c,ST_W(),o.x+ca*12,o.y+sa*12,la,16*g,2,g)}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-IA_H,RT=IA_B+IA_F;
  if(!o.cut){o.cut=true;shake=Math.max(shake,1);hitStopFx(N(o,[36,42,48,56]));
    o.hits=enemies.filter(e=>{if(!(e.hp>0))return false;const r=e.r||10,dx=e.x-cx,dy=e.y-cy,al=dx*ux+dy*uy,pp=Math.abs(-dx*uy+dy*ux);return Math.hypot(e.x-o.x,e.y-o.y)<r+26||(Math.abs(al)<=HL+r&&pp<=46+r)}).slice(0,10).map(e=>({e,x:e.x,y:e.y-(e.r||10)*.4,r:(e.r||10)*1.8,a:[la+rnd(-.3,.3)]}));
    o.du=mkPuffs(srand(o.seed),N(o,[2,2,3,3]),R*.45,{d0:.3,d1:1.1,r:.22,sw:.5});o.sh=mkShards(srand(o.seed+3),N(o,[3,3,4,5]),200,10)}
  const k=clamp(t/.045,0,1),wv=clamp((t-.08)/.12,0,1),op=t<.16?0:t<RT?easeOutBack(clamp((t-.16)/.1,0,1))*(.92+.08*Math.sin(t*34)):Math.max(0,1-(t-RT)/.07);
  // 세상이 어긋남 + 차원의 틈
  if(op>0){c.globalCompositeOperation='lighter';drawStreak(c,ST_V(),cx,cy,la,HL,(R*.075*op+5)*K,.75);drawRift(c,cx,cy,la,HL*.97,.05*op*K,.35);
}
  c.globalCompositeOperation='lighter';
  // 일섬: 흰 선 → 보랏빛
  if(t<RT){const lf=op>0?.55:1;drawStreak(c,ST_W(),cx,cy,la,HL*1.1,1.6,(1-wv)*lf,k);drawStreak(c,ST_W(),cx,cy,la,HL*1.1,1.6,(1-wv)*lf*.8,k);drawStreak(c,ST_W(),cx,cy,la,HL*1.1,8,(1-wv)*.4,k);drawStreak(c,ST_V(),cx,cy,la,HL*1.1,2.6,wv*lf,k);drawStreak(c,ST_V(),cx,cy,la,HL*1.1,10,wv*.45,k)}
  if(t<.09){const g=1-t/.09;drawStreak(c,ST_W(),cx,cy,la,HL*1.15,(3+46*g*g)*K,g,k);drawStreak(c,ST_V(),cx,cy,la,HL*1.2,90*K*g,g*.5,k)}
  if(t>.1&&t<.44){const g=Math.sin(Math.PI*(t-.1)/.34);glow(c,o.color,cx,cy,R*1.1,g*.14)}
  // 납도: 틈이 닫히며 선을 따라 터짐
  if(t>=RT){const b=t-RT;if(!o.shut){o.shut=true;shake=Math.max(shake,1);for(let i=0;i<N(o,[8,9,10,12]);i++){const s=rnd(-1,1)*HL,sd=Math.random()<.5?1:-1,v=rnd(160,480);part({kind:'spark',x:cx+ux*s,y:cy+uy*s,vx:nx*sd*v+ux*rnd(-90,90),vy:ny*sd*v+uy*rnd(-90,90),life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#d9b8ff',size:rnd(1,1.8),drag:2.6})}}
    if(b<.18){const g=1-b/.18;drawStreak(c,ST_W(),cx,cy,la,HL*1.2,(4+44*g*g)*K,g);drawStreak(c,ST_V(),cx,cy,la,HL*1.25,(20+80*g)*K,g*.75);glow(c,o.color,cx,cy,R*1.2,g*.22)}
    if(b<.7)for(const f of [0])drawShards(c,cx+ux*HL*f,cy+uy*HL*f,o.sh,b+(f?.0:.015),sGlass());c.globalCompositeOperation='lighter'}
  snowDust(c,cx,cy,o.du,clamp(t/.6,0,1),.75,7,.12,sDust);c.globalCompositeOperation='lighter';
  // 한 박자 뒤: 맞은 적마다 잔 베기 세 번, 그리고 터짐
  if(t>=IA_B)for(const h of o.hits){const hx=h.e.hp>0?h.e.x:h.x,hy=h.e.hp>0?h.e.y-(h.e.r||10)*.4:h.y;for(let j=1;j<2;j++){const tj=t-IA_B-j*.045;if(tj<0||tj>.22)continue;const aj=h.a[0]+(j-1)*.16,ox=-Math.sin(h.a[0])*(j-1)*h.r*.34,oy=Math.cos(h.a[0])*(j-1)*h.r*.34;drawStreak(c,ST_W(),hx+ox,hy+oy,aj,h.r*1.5,3*K,(1-tj/.22)*.95,clamp(tj/.03,0,1));drawStreak(c,ST_V(),hx+ox,hy+oy,aj,h.r*1.6,10*K,(1-tj/.22)*.6,clamp(tj/.03,0,1))}
    const tf=t-IA_B-IA_F;if(tf>=0){if(!h.pop){h.pop=true;sparks(hx,hy,'#e7d6ff',2,240,{life:.5,size:1.2});h.pf=mkPuffs(srand(o.seed+h.r*7|0),2,h.r*.8,{d0:.1,d1:1,r:.5})}c.globalCompositeOperation='lighter';if(tf<.12){glow(c,'#ffffff',hx,hy,h.r*.7,(1-tf/.12)*.45);glow(c,o.color,hx,hy,h.r*1.5,(1-tf/.12)*.3)}if(tf<.4)snowDust(c,hx,hy,h.pf,tf/.4,.8,8,.22,sFlameV,'lighter')}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}finally{SK.am=1}};
// ---- 심판의 빛: 방패를 머리 위로 들어 올림(하늘빛이 방패로 모임) → 들어 올린 방패에서 빛이 쏟아져 앞쪽 부채꼴을 훑음 → 훑고 간 바닥이 달아올랐다 터짐
const SW_H=.3,SW_P=.25,SW_UP=46;
const swA=(o,t)=>o.ang-o.span+2*o.span*clamp(t/o.tv,0,1);
function sShaft(){return tex('shaft2',256,(u,w,o)=>{const y=w*2-1,hw=.07+.93*u,d=Math.abs(y)/hw;o[0]=214;o[1]=232;o[2]=250;o[3]=0;if(d>=1)return;const core=Math.exp(-d*d*3),rays=.7+.6*(fbm(y/hw*4+3,u*1.2+2,3)-.5)+.25*(fbm(y/hw*13,u*.6,2)-.5),a=core*Math.pow(1-d,.6)*rays*clamp((1-u)*4,0,1)*clamp(u*40,0,1)*(.22+.78*Math.pow(1-u,1.7)),wt=clamp(core*Math.pow(1-u,2.2)*1.2,0,1);o[0]=214+41*wt;o[1]=232+23*wt;o[2]=250+5*wt;o[3]=clamp(a,0,1)})}
function drawShaft(c,x0,y0,x1,y1,W,al){if(al<=.02)return;const d=Math.hypot(x1-x0,y1-y0);c.save();c.translate(x0,y0);c.rotate(Math.atan2(y1-y0,x1-x0));c.globalAlpha=clamp(al,0,1);c.drawImage(sShaft(),0,-W,d,W*2);c.restore();c.globalAlpha=1}
R0.sweep=(c,o,q,age)=>{const L=o.L,t=age-SW_H,end=SW_H+o.tv;if(age<end+.2){const dm=Math.min(1,age/.14)*clamp((end+.2-age)/.4,0,1);soft(c,'#010205',o.x,o.y,L*1.35,.55*dm)}
  if(t<0){c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',o.x,o.y+4,70*(age/SW_H),.4*(age/SW_H));c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  if(t<o.tv){const fl=clamp(t/.1,0,1)*clamp((o.tv-t)/.3,0,1),a=swA(o,t);c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',o.x,o.y+4,70,.35*fl);
    // 빛이 떨어진 바닥: 방패에서 멀어질수록 넓게 번지는 빛 띠
    c.save();c.translate(o.x+Math.cos(a)*L*.62,o.y+Math.sin(a)*L*.62+4);c.rotate(a);c.scale(1,.24);glow(c,'#e6f1fb',0,0,L*.5,.5*fl);glow(c,'#ffffff',L*.1,0,L*.3,.3*fl);c.restore()}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sweep=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),S=sShield(o.t>=3?1:0),L=o.L,UP=SW_UP*K;
  if(age<SW_H){const k=age/SW_H,up=easeOutBack(clamp(k/.75,0,1)),sx=o.x,sy=o.y-8-UP*up,g=clamp((k-.25)/.75,0,1);c.globalCompositeOperation='lighter';
    drawStreak(c,ST_W(),sx,sy-80*K,Math.PI/2,80*K,(4+10*g)*K,.5*g);drawStreak(c,ST_S(),sx,sy-80*K,Math.PI/2,80*K,30*K,.35*g);glow(c,'#e6f1fb',sx,sy,(26+16*g)*K,.25+.6*g);
    for(let i=0;i<2;i++){const dx=rnd(-26,26)*K;part({kind:'mote',x:sx+dx,y:sy-rnd(60,150)*K,vx:-dx*5,vy:rnd(500,800),life:.12,color:'#e6f1fb',size:1.4,drag:.4})}
    c.globalCompositeOperation='source-over';img(c,S,sx,sy,27*K*(.75+.3*up),Math.min(1,k*4));c.globalCompositeOperation='lighter';img(c,S,sx,sy,27*K*(.75+.3*up),.6*g);c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-SW_H,td=t-o.tv,sx=o.x,sy=o.y-8-UP;
  if(t<o.tv){if(!o.on){o.on=true;shake=Math.max(shake,N(o,[2,2.5,3,3.5]))}const a=swA(o,t),bx=Math.cos(a),by=Math.sin(a),fl=clamp(t/.1,0,1)*clamp((o.tv-t)/.3,0,1);
    c.globalCompositeOperation='lighter';
    // 머리 위 방패에서 바닥으로 비스듬히 내리쏘는 빛: 방패 쪽은 좁고 밝게, 바닥 쪽은 넓고 옅게
    const fx=o.x+bx*L,fy=o.y+by*L;
    drawShaft(c,sx,sy,fx,fy,70*K,.62*fl);drawShaft(c,sx,sy,fx,fy,30*K,.5*fl);glow(c,'#ffffff',sx,sy,60*K,.35*fl);
    for(let i=0;i<2;i++){const d=rnd(.2,1)*L,sp=rnd(-26,26)*d/L;part({kind:'mote',x:o.x+bx*d-by*sp,y:o.y+by*d+bx*sp,vx:rnd(-14,14),vy:rnd(-90,-40),life:rnd(.35,.7),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.6),drag:.5})}
    for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-o.x,dy=e.y-o.y,al=dx*bx+dy*by,pp=Math.abs(-dx*by+dy*bx);if(al<0||al>L+(e.r||10)||pp>(e.r||10)+20)continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.4,(e.r||10)*1.6,.6*fl)}
    glow(c,'#ffffff',sx,sy,(30+14*fl)*K,.5+.4*fl);c.globalCompositeOperation='source-over';img(c,S,sx,sy,28*K,1);c.globalCompositeOperation='lighter';img(c,S,sx,sy,28*K,.6*fl)}
  // 다 돌린 뒤: 방패를 내리며 빛이 잦아듦
  if(t>=o.tv&&td<.3){const u=td/.3;c.globalCompositeOperation='source-over';img(c,S,sx,sy+UP*ease(u),28*K,1-u);c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',sx,sy+UP*ease(u),30*K,(1-u)*.4)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 수호 장벽(돔): 촹, 요원을 감싼 빛의 돔이 솟음 → 돔이 점점 넓어지며 적을 밀어냄 → 스르륵 사라짐
function sDomeE(){return tex("domeE3",256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y);o[0]=150;o[1]=200;o[2]=245;o[3]=0;if(r>=1)return;const fr=Math.pow(r,3.4),edge=clamp((1-r)*9,0,1),cl=fbm(x*2.6+7,y*2.6+3,3),dn=Math.max(0,(-y*.85-x*.5)/Math.max(r,.01)),hl=Math.exp(-Math.pow((r-.76)/.08,2))*Math.pow(dn,3),top=Math.exp(-(Math.pow((x+.2)/.3,2)+Math.pow((y+.34)/.16,2)))*.3,a=(.06+.5*fr+.2*(cl-.4)*(.4+r)+.5*hl+top)*edge,wt=clamp(fr*.85+hl+top,0,1);o[0]=150+105*wt;o[1]=200+55*wt;o[2]=245+10*wt;o[3]=clamp(a,0,1)})}
function sDomeFlow(){return tex('domeflow3',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y);o[0]=185;o[1]=222;o[2]=252;o[3]=0;if(r>=1)return;const a=Math.atan2(y,x),z=Math.sqrt(1-r*r),n=fbm(Math.cos(a)*2.2+5+z*1.6,Math.sin(a)*2.2+z*2.4,3),bd=Math.pow(clamp(1-Math.abs(n-.5)*7,0,1),2);o[3]=bd*.42*clamp((1-r)*9,0,1)*(.2+.8*r)})}
// 참고: 에너지 방어막의 기본 문법은 "가장자리 테두리 빛 + 표면의 옅은 육각 무늬 + 바닥과 맞닿는 선의 빛 + 맞은 자리의 번쩍임"
// 비스듬히 내려다본 반구(폭 2, 높이 1: 윗윤곽은 반원, 앞쪽 바닥 테두리 .3). 그림의 y=DH_C 줄이 요원의 발밑
const DH_C=.35,DH_T=1,DH_B=.3;
function hexEdge(px,py){const sy=1.7320508,m=(v,s)=>((v%s)+s)%s,ax=m(px,1)-.5,ay=m(py,sy)-sy/2,bx=m(px-.5,1)-.5,by=m(py-sy/2,sy)-sy/2,ua=ax*ax+ay*ay<bx*bx+by*by,gx=Math.abs(ua?ax:bx),gy=Math.abs(ua?ay:by);return .5-Math.max(gx*.5+gy*.8660254,gx)}
function sDomeHex(){return tex('domehex6',384,(u,w,o)=>{const x=u*2-1,y=w*2-1,yy=y-DH_C,up=yy<0,v=up?-yy/DH_T:-yy/DH_B,r=Math.hypot(x,v);o[0]=120;o[1]=178;o[2]=240;o[3]=0;if(r>=1)return;const edge=Math.pow(clamp((1-r)*7,0,1),1.4),z=Math.sqrt(1-r*r),lon=Math.atan2(x,z),lat=Math.asin(clamp(v,-1,1)),hd=hexEdge(lon*Math.cos(lat*.7)*3.1,lat*(up?3.1:1.2)+.4),hx=Math.exp(-Math.pow(hd/.07,2)),cl=fbm(lon*1.6+4,lat*2.2+1,3),hv=clamp((cl-.3)*2.2,0,1),
    rim=Math.pow(r,3.6)*(up?.62:.4),gnd=up?0:Math.pow(r,6)*.28,spec=up?Math.exp(-(Math.pow((x+.4)/.26,2)+Math.pow((v-.6)/.13,2)))*.3:0,body=.05+.07*(1-z)+.09*(cl-.4),a=(body+rim+gnd+hx*(.03+.2*r*r)*(.35+.65*hv)+spec)*edge,wt=clamp(rim*.9+gnd+hx*.12+spec,0,1);o[0]=120+125*wt;o[1]=178+72*wt;o[2]=240+15*wt;o[3]=clamp(a,0,1)})}
function domeDraw(c,x,y,R,al,sc=1){if(al<=.02)return;c.globalAlpha=clamp(al,0,1);const r=R*sc;c.drawImage(sDomeHex(),x-r,y-r*(1+DH_C),r*2,r*2)}
const agR=(o,age)=>o.r0+(o.r1-o.r0)*Math.pow(clamp(age/o.T,0,1),.8),agA=(o,age)=>age<o.T?1:Math.pow(Math.max(0,1-(age-o.T)/(o.dur-o.T)),1.5);
R0.aegis=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const up=easeOutBack(clamp(age/.16,0,1)),R=agR(o,age)*up,al=agA(o,age);c.save();c.translate(o.x,o.y);c.scale(1,DH_B);soft(c,'#020306',0,0,R*1.25,.4*al);c.globalCompositeOperation='lighter';glow(c,'#b1c6d7',0,0,R*1.3,.42*al);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.aegis=(c,o,q,age)=>{const up=easeOutBack(clamp(age/.16,0,1)),al=agA(o,age),R=agR(o,age)*up*(1+.05*(1-al));
  if(!o.init){o.init=true;shake=Math.max(shake,N(o,[2.5,3,3.5,4]));for(let i=0;i<N(o,[14,16,20,24]);i++){const a=rnd(0,TAU);part({kind:'spark',x:o.x+Math.cos(a)*o.r0,y:o.y+Math.sin(a)*o.r0*DH_B,vx:Math.cos(a)*rnd(60,220),vy:Math.sin(a)*rnd(30,110)-rnd(40,160),life:rnd(.22,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.8),drag:2.2})}}
  c.globalCompositeOperation='lighter';const pu=.9+.1*Math.sin(age*10);domeDraw(c,o.x,o.y,R,al*pu);domeDraw(c,o.x,o.y,R,al*.35*(.5+.5*Math.sin(age*5)));if(age<.22){const g=1-age/.22;domeDraw(c,o.x,o.y,R,g);domeDraw(c,o.x,o.y,R,g*.6,1.04)}
  if(al>.3){if(Math.random()<.6*al){const dx=rnd(-.8,.8)*R;part({kind:'mote',x:o.x+dx,y:o.y+rnd(-.6,.3)*R,vx:rnd(-6,6),vy:rnd(-80,-40),life:rnd(.3,.55),color:Math.random()<.6?'#cfe4f8':'#ffffff',size:rnd(.9,1.5),drag:.4})}
    for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy)||1;if(Math.abs(d-R)>(e.r||10)+14)continue;const cxp=o.x+dx/d*R,cyp=o.y+dy/d*R*(dy>0?DH_B:DH_T);glow(c,'#eaf2ff',cxp,cyp-6,(e.r||10)*1.4,.45*al);if(Math.random()<.2)part({kind:'spark',x:cxp,y:cyp-6,vx:dx/d*rnd(60,160)+rnd(-40,40),vy:dy/d*rnd(60,160)+rnd(-60,10),life:rnd(.15,.3),color:'#eaf2ff',size:1.3,drag:2.4})}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05: 빛 방패 그림(품질 보강)과 방패 투척 ====
// 빛 방패: 은빛 테두리(왼쪽 위에서 빛을 받는 모서리), 안쪽 홈, 푸른 유리 면, 가운데 등줄과 빛나는 보석, 비스듬한 반사광
function sShieldQ(){return tex('shieldQ2',320,(u,w,o)=>{const x=u*2-1,y=w*2-1,ax=Math.abs(x);o[0]=170;o[1]=210;o[2]=250;o[3]=0;const yy=(y+.04)/.86,wd=yy<0?.66*(1-.1*yy*yy):.66*Math.pow(Math.max(0,1-Math.pow(yy,2.1)),.6),ytop=-.76-.07*(1-Math.pow(ax/.66,2)),d=Math.max(ax-wd,ytop-y);
  if(d>=0){o[3]=Math.exp(-d*13)*.3;return}const e=-d,lit=clamp(.62-x*.3-y*.34,0,1),sp=Math.exp(-Math.pow((x+y*.55+.3)/.11,2));let R,G,B,A=1;
  if(e<.085){const bv=Math.sin(Math.PI*e/.085),m=clamp(.5*lit+.55*bv*lit+.15,0,1);R=120+135*m;G=150+105*m;B=195+60*m}
  else if(e<.115){R=22;G=40;B=92}
  else{const dp=clamp((e-.115)/.3,0,1),v=(y+.8)/1.6,nz=fbm(u*6,w*6+2,3)-.5,ridge=Math.exp(-Math.pow(x/.035,2))*.5+Math.exp(-Math.pow((ax-.012)/.1,2))*.16,gy=-.08,gd=Math.abs(x)*1.25+Math.abs(y-gy)*.8,gem=clamp((.2-gd)/.04,0,1),halo=Math.exp(-Math.pow(gd/.3,2))*.5,ch1=ax<.42?Math.exp(-Math.pow((y-(-.36+ax*.55))/.035,2))*.5:0,ch2=ax<.3?Math.exp(-Math.pow((y-(.3-ax*.7))/.03,2))*.35:0,k=clamp(.34*(1-v)+.2*lit+.12*nz+ridge*.5+halo*.6+ch1+ch2+sp*.4+.1*(1-dp),0,1);
    R=26+150*k;G=64+150*k;B=150+100*k;if(gem>0){const gl=.75+.25*clamp(1-gd/.2,0,1);R+=(255*gl-R)*gem;G+=(255*gl-G)*gem;B+=(255-B)*gem}A=.93}
  o[0]=clamp(R,0,255);o[1]=clamp(G,0,255);o[2]=clamp(B,0,255);o[3]=A*clamp(e*60,0,1)})}
// ==== 2026-12-05: 방패 갈래 1번 성역 선포 ====
// ---- 성역 선포(와우 성기사 '신성화' 구조): 방패를 땅에 내리찍음 → 발밑에서 빛이 바닥을 타고 번져 성역이 됨 → 성역 위의 적이 계속 타오름 → 스르륵 꺼짐
function sHoly(){return tex('holy4',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y);o[0]=205;o[1]=228;o[2]=250;o[3]=0;if(r>=1)return;const n=fbm(x*3.2+3,y*3.2+5,3),n2=fbm(x*7+9,y*7+1,3),vein=Math.pow(clamp(1-Math.abs(n-.5)*9,0,1),2)*.7+Math.pow(clamp(1-Math.abs(n2-.5)*10,0,1),2)*.35,cl=fbm(x*2.2+1,y*2.2+7,3),ed=Math.pow(clamp((1-r)*(1.8+3*cl),0,1),1.4);o[3]=clamp((.14+.26*cl+vein*.55)*ed,0,1);const wt=clamp(vein,0,1);o[0]=205+50*wt;o[1]=228+27*wt;o[2]=250+5*wt})}
const hoA=(o,age)=>clamp(age/.25,0,1)*(age<o.T?1:Math.max(0,1-(age-o.T)/(o.dur-o.T)));
R0.sanct=(c,o,q,age)=>{const al=hoA(o,age),R=o.r*(.3+.7*ease(clamp(age/.3,0,1)));soft(c,'#010205',o.x,o.y,R*1.3,.4*al);c.globalCompositeOperation='lighter';glow(c,'#b1c6d7',o.x,o.y,R*1.05,.3*al);img(c,sHoly(),o.x,o.y,R,al*(.75+.15*Math.sin(age*6)));img(c,sHoly(),o.x,o.y,R*.96,al*.45*(.5+.5*Math.sin(age*3.3)),2.1);if(age<.25)glow(c,'#ffffff',o.x,o.y,R*1.1,.6*(1-age/.25));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sanct=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),S=sShield(o.t>=3?1:0),al=hoA(o,age),R=o.r;if(!o.init){o.init=true;shake=Math.max(shake,N(o,[3,3.5,4,5]));hitStopFx(N(o,[24,28,32,38]));sparks(o.x,o.y,'#e6f1fb',14,300,{life:.5,size:1.4})}
  c.globalCompositeOperation='lighter';if(al>.2){for(let i=0;i<3;i++){if(Math.random()>al)continue;const a=rnd(0,TAU),d=Math.sqrt(Math.random())*R;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:rnd(-8,8),vy:rnd(-110,-50),life:rnd(.4,.8),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,1.7),drag:.4})}
    for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.x,e.y-o.y)>R+(e.r||10))continue;const fl=.5+.5*Math.sin(age*18+e.x);glow(c,'#ffffff',e.x,e.y,(e.r||10)*1.5,.3*al*fl);drawStreak(c,ST_S(),e.x,e.y-(e.r||10)*1.2,Math.PI/2,(e.r||10)*1.6,(e.r||10)*.9,.3*al)}}
  // 내리찍은 방패(잠깐 서 있다 사라짐)
  if(age<.6){const k=clamp(age/.1,0,1),fo=age<.4?1:1-(age-.4)/.2;c.globalCompositeOperation='source-over';img(c,S,o.x,o.y-36*K+20*(1-easeOutBack(k)),36*K,fo);c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.x,o.y-20,44*K,fo*.5)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05: 방패 그림을 선과 면으로 다시 그림(전술 에너지 방패), 심판의 빛(빛 벼락이 쏟아짐) ====
// 건메탈 테두리(모서리 빛), 안쪽 홈, 빛나는 에너지 면(가로 주사선, 비스듬한 반사광), 금속 등줄과 갈매기 판, 가운데 빛나는 핵
let SHV=null;function sShieldV(){if(SHV)return SHV;const S=256,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),P=[[-60,-94],[60,-94],[82,-70],[82,8],[0,106],[-82,8],[-82,-70]],path=k=>{g.beginPath();P.forEach((q,i)=>{const x=128+q[0]*k,y=124+q[1]*k;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()};g.lineJoin='round';
  g.save();g.shadowColor='rgba(150,205,255,.95)';g.shadowBlur=20;path(1);g.fillStyle='#0b1526';g.fill();g.restore();
  let gr=g.createLinearGradient(40,20,216,230);gr.addColorStop(0,'#f4f8ff');gr.addColorStop(.22,'#a5b9d3');gr.addColorStop(.5,'#46587a');gr.addColorStop(.74,'#93a8c4');gr.addColorStop(1,'#263450');path(1);g.fillStyle=gr;g.fill();g.lineWidth=2;g.strokeStyle='rgba(6,12,26,.95)';path(1);g.stroke();
  g.globalAlpha=.75;g.strokeStyle='#ffffff';g.lineWidth=1.3;path(.955);g.stroke();g.globalAlpha=1;
  path(.87);g.fillStyle='#081020';g.fill();
  gr=g.createRadialGradient(128,92,4,128,112,124);gr.addColorStop(0,'#f1f9ff');gr.addColorStop(.22,'#9ad6ff');gr.addColorStop(.58,'#2f80e4');gr.addColorStop(1,'#0f2a66');path(.82);g.fillStyle=gr;g.fill();
  g.save();path(.82);g.clip();g.globalAlpha=.14;g.strokeStyle='#e4f3ff';g.lineWidth=1;for(let y=36;y<232;y+=8){g.beginPath();g.moveTo(40,y);g.lineTo(216,y);g.stroke()}g.globalAlpha=1;
  gr=g.createLinearGradient(56,36,176,156);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.42,'rgba(255,255,255,.55)');gr.addColorStop(.52,'rgba(255,255,255,.1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,S,S);
  gr=g.createLinearGradient(0,118,0,232);gr.addColorStop(0,'rgba(4,10,36,0)');gr.addColorStop(1,'rgba(4,10,36,.6)');g.fillStyle=gr;g.fillRect(0,0,S,S);g.restore();
  const metal=()=>{const m=g.createLinearGradient(96,30,164,220);m.addColorStop(0,'#ffffff');m.addColorStop(.38,'#b0c3da');m.addColorStop(1,'#3e506c');return m},plate=pts=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.save();g.shadowColor='rgba(0,8,30,.7)';g.shadowBlur=5;g.shadowOffsetY=2;g.fillStyle=metal();g.fill();g.restore();g.lineWidth=1.4;g.strokeStyle='rgba(6,12,26,.9)';g.stroke()};
  plate([[122,40],[134,40],[132,204],[128,214],[124,204]]);plate([[64,64],[128,100],[192,64],[192,82],[128,120],[64,82]]);
  g.save();g.shadowColor='#c9ecff';g.shadowBlur=18;g.beginPath();g.moveTo(128,82);g.lineTo(146,109);g.lineTo(128,138);g.lineTo(110,109);g.closePath();const cg=g.createLinearGradient(110,82,146,138);cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#86d4ff');g.fillStyle=cg;g.fill();g.fill();g.restore();g.lineWidth=1.3;g.strokeStyle='rgba(6,12,26,.85)';g.stroke();g.globalAlpha=.9;g.fillStyle='#ffffff';g.beginPath();g.moveTo(128,88);g.lineTo(136,108);g.lineTo(128,112);g.lineTo(120,108);g.closePath();g.fill();g.globalAlpha=1;
  for(const[x,y]of[[74,42],[182,42],[56,128],[200,128]]){const rg=g.createRadialGradient(x-1,y-1,0,x,y,4);rg.addColorStop(0,'#ffffff');rg.addColorStop(1,'#3b4c68');g.fillStyle=rg;g.beginPath();g.arc(x,y,3.4,0,TAU);g.fill();g.lineWidth=1;g.strokeStyle='rgba(6,12,26,.8)';g.stroke()}
  return SHV=cv}
// ---- 심판의 빛: 방패를 머리 위로 들어 올림 → 하늘에서 빛 벼락이 후두두둑 쏟아짐 → 떨어진 자리마다 터짐 → 방패를 내림
// 참고 그림(하늘에서 내리꽂히는 빛기둥)에서 가져온 구성: 양옆이 밝고 속은 비치는 빛기둥 + 기둥을 두른 빛 고리 + 바닥에서 왕관처럼 튀는 빛 물보라
function sPillarJ(){return tex('pillarJ7',256,(u,w,o)=>{const x=u*2-1,ax=Math.abs(x);o[0]=214;o[1]=232;o[2]=250;o[3]=0;if(ax>=1)return;const core=Math.exp(-Math.pow(ax/.2,2)),halo=Math.exp(-Math.pow(ax/.55,2))*.45,flow=.9+.2*(fbm(u*3+3,w*1.1,2)-.5),a=(core+halo)*flow*clamp(w*3,0,1)*clamp((1-ax)*4,0,1);o[0]=214+41*core;o[1]=232+23*core;o[2]=250+5*core;o[3]=clamp(a,0,1)})}
function sHaloR(){return tex('halor6',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),n=fbm(Math.cos(a)*1.6+4,Math.sin(a)*1.6+9,2),d=Math.abs(r-.8);o[0]=225;o[1]=240;o[2]=255;o[3]=clamp(Math.exp(-Math.pow(d/(.03+.03*n),2))+Math.exp(-d/.1)*.3,0,1)*(.7+.3*n)*clamp((1-r)*12,0,1)})}
function sCrown(){return tex('crown7',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x);o[0]=220;o[1]=236;o[2]=252;o[3]=0;if(r>=1)return;const len=.45+.55*Math.pow(fbm(Math.cos(a)*3+7,Math.sin(a)*3+2,2),1.2),ray=Math.pow(fbm(Math.cos(a)*7+1,Math.sin(a)*7+5,2),2)*1.9,t=r/len;if(t>=1)return;const al=Math.pow(1-t,.8)*(.3+ray)*clamp(r*6,0,1);o[3]=clamp(al,0,1);const wt=clamp(ray*(1-t),0,1);o[0]=220+35*wt;o[1]=236+19*wt;o[2]=252+3*wt})}
function haloAt(c,x,y,rad,al,rot=0){if(al<=.02)return;c.save();c.translate(x,y);c.scale(1,.3);if(rot)c.rotate(rot);c.globalAlpha=clamp(al,0,1);c.drawImage(sHaloR(),-rad,-rad,rad*2,rad*2);c.restore();c.globalAlpha=1}
R0.judge=(c,o,q,age)=>{const end=o.pts[o.pts.length-1].t+.3;if(age<end+.3)soft(c,'#010205',o.x,o.y,o.r*1.4,.55*Math.min(1,age/.14)*clamp((end+.3-age)/.4,0,1));c.globalCompositeOperation='lighter';if(age<end)glow(c,'#e6f1fb',o.x,o.y+4,70,.35*Math.min(1,age/o.hold));
  for(const P of o.pts){const b=age-P.t;if(b<0||b>=.5)continue;const px=P.e&&P.e.hp>0?P.e.x:P.hx??P.x,py=P.e&&P.e.hp>0?P.e.y:P.hy??P.y;c.save();c.translate(px,py+4);c.scale(1,.6);glow(c,'#e6f1fb',0,0,o.br*(.8+.6*ease(b/.5)),.6*(1-b/.5));c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.judge=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),S=sShield(o.t>=3?1:0),UP=SW_UP*K,H=o.hold,end=o.pts[o.pts.length-1].t+.12;
  if(age<H){const k=age/H,up=easeOutBack(clamp(k/.75,0,1)),sx=o.x,sy=o.y-8-UP*up,g=clamp((k-.25)/.75,0,1);c.globalCompositeOperation='lighter';drawStreak(c,ST_W(),sx,sy-80*K,Math.PI/2,80*K,(4+10*g)*K,.5*g);drawStreak(c,ST_S(),sx,sy-80*K,Math.PI/2,80*K,30*K,.35*g);glow(c,'#e6f1fb',sx,sy,(26+16*g)*K,.25+.6*g);
    for(let i=0;i<2;i++){const dx=rnd(-26,26)*K;part({kind:'mote',x:sx+dx,y:sy-rnd(60,150)*K,vx:-dx*5,vy:rnd(500,800),life:.12,color:'#e6f1fb',size:1.4,drag:.4})}
    c.globalCompositeOperation='source-over';img(c,S,sx,sy,30*K*(.75+.3*up),Math.min(1,k*4));c.globalCompositeOperation='lighter';img(c,S,sx,sy,30*K*(.75+.3*up),.5*g);c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const sx=o.x,sy=o.y-8-UP;c.globalCompositeOperation='lighter';
  o.pts.forEach((P,i)=>{const b=age-P.t;if(b<-.1||b>.5)return;if(P.e&&P.e.hp>0){P.hx=P.e.x;P.hy=P.e.y}const px=P.hx??P.x,py=P.hy??P.y;
    const Hh=330*K;
    // 빛 고리: 벼락과 함께 위에서 차례로 내려옴(지이잉)
    {const ur=(b+.1)/.3;if(ur>0&&ur<1)haloAt(c,px,py-Hh*(.9-.84*ur),o.br*(.45+.4*ur),Math.sin(Math.PI*ur)*.9,i*1.7)}
    if(b<0){const k=(b+.1)/.1,y=py-560*(1-k);drawStreak(c,ST_S(),px,y-70,Math.PI/2,80,14*K,.7);return}
    if(!P.on){P.on=true;shake=Math.max(shake,N(o,[1.4,1.6,1.8,2.2]));if(i===0)hitStopFx(N(o,[16,20,24,28]));P.pf=mkPuffs(srand(o.seed+i*13),6,o.br,{d0:.15,d1:1.1,r:.5});for(let j=0;j<12;j++){const a=rnd(0,TAU),v=rnd(160,460);part({kind:'spark',x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-rnd(40,240),life:rnd(.2,.45),color:Math.random()<.6?'#ffffff':'#cfe4f8',size:rnd(1,2),drag:2.4})}}
    if(b<.26){const u=b/.26,g=1-u,W=o.br*.42*(.55+.45*g);c.globalAlpha=clamp(g*1.1,0,1);c.drawImage(sPillarJ(),px-W,py-Hh,W*2,Hh);c.globalAlpha=1}
    // 바닥 폭발: 번쩍 → 뾰족한 빛 물보라가 두 겹으로 터져 나감
    if(b<.34){const u=b/.34,g=1-u;c.save();c.translate(px,py);c.scale(1,.52);const cr=o.br*(.8+1.5*ease(u));c.globalAlpha=clamp(g*1.1,0,1);c.drawImage(sCrown(),-cr,-cr,cr*2,cr*2);c.restore();c.globalAlpha=1;
      if(b<.14){const f=1-b/.14;glow(c,'#ffffff',px,py-8,o.br*(.6+.6*(1-f)),f);c.save();c.translate(px,py);c.scale(1,.5);glow(c,'#ffffff',0,0,o.br*(1+.8*(1-f)),f*.8);c.restore()}}
    if(b<.45&&P.pf){snowDust(c,px,py,P.pf,b/.45,.9,8,.3,sDust);c.globalCompositeOperation='lighter'}});
  if(age<end){const pu=.75+.25*Math.sin(age*40),hr=(age-H)%0.5/.5;glow(c,'#ffffff',sx,sy,44*K,.7*pu);drawStreak(c,ST_S(),sx,sy-90*K,Math.PI/2,90*K,26*K,.4*pu);c.globalCompositeOperation='source-over';img(c,S,sx,sy,31*K,1);c.globalCompositeOperation='lighter';img(c,S,sx,sy,31*K,.45*pu)}
  else if(age<end+.3){const u=(age-end)/.3;c.globalCompositeOperation='source-over';img(c,S,sx,sy+UP*ease(u),31*K,1-u);c.globalCompositeOperation='lighter';glow(c,'#e6f1fb',sx,sy+UP*ease(u),30*K,(1-u)*.4)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 마지막 묶음: 광휘 파동, 탐지 파동, 반향 파동의 진화 갈래 ====
// 참고(검색으로 본 그림): 성스러운 광역기는 "바닥의 밝은 핵 + 꽃잎처럼 퍼지는 빛살 + 위로 감아 오르는 빛 리본 + 반짝이", 탐지는 "밝은 앞머리와 옅은 꼬리를 가진 파면 + 지나간 대상의 강조", 충격파는 "가장자리가 일렁이는 고리 + 겹겹의 잔물결"
function sShockR(key,R,G,B){return tex('shockr4_'+key,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),n=fbm(Math.cos(a)*3+4,Math.sin(a)*3+9,3),n2=fbm(Math.cos(a)*9+1,Math.sin(a)*9+3,2),edge=.84-.06*n;o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(r>=1)return;const d=edge-r,front=d>=0?Math.exp(-d/.022):Math.exp(d/.014),tail=d>=0?Math.exp(-d/(.05+.13*n2))*.2*(.4+n2):0,wt=clamp(front*.85,0,1);o[0]=R+(255-R)*wt;o[1]=G+(255-G)*wt;o[2]=B+(255-B)*wt;o[3]=clamp(front*(.75+.35*n2)+tail,0,1)*clamp((1-r)*14,0,1)})}
const SR_G=()=>sShockR('g',231,216,157),SR_T=()=>sShockR('t',123,223,217),SR_E=()=>sShockSoft('e3',120,132,255),ST_G=()=>sStreak('gold',231,216,157,.6),ST_T=()=>sStreak('teal',123,223,217,.6),ST_E=()=>sStreak('peri',170,180,255,.6);
function shockAt(c,S,x,y,rad,al,rot=0){if(al<=.02||rad<2)return;img(c,S,x,y,rad/.82,al,rot)}
function sparkle(x,y,R,col,n=1){for(let i=0;i<n;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*R;part({kind:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:rnd(-8,8),vy:rnd(-110,-50),life:rnd(.4,.8),color:Math.random()<.5?'#ffffff':col,size:rnd(1,1.7),drag:.4})}}
// ---- 정화 광휘: 빛이 요원에게 모임 → 발밑 핵이 번쩍 → 꽃잎 같은 빛살과 빛의 물결이 한 번에 크게 퍼짐 → 반짝이가 떠오름
const HN_H=.32;
R0.hnova=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';if(age<HN_H){const k=age/HN_H;glow(c,'#e7d89d',o.x,o.y+4,r*(.9-.6*k),.15+.35*k)}else{const t=age-HN_H,u=clamp(t/.5,0,1),g=1-u;glow(c,'#e7d89d',o.x,o.y,r*1.1,.45*g);c.save();c.translate(o.x,o.y);c.scale(1,.62);const cr=r*(.45+.75*ease(u));c.globalAlpha=clamp(g*1.1,0,1);c.drawImage(sCrown(),-cr,-cr,cr*2,cr*2);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hnova=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]);c.globalCompositeOperation='lighter';
  if(age<HN_H){const k=age/HN_H;for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(.5,1)*r;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3.4,vy:-Math.sin(a)*d*3.4,life:.26,color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.7),drag:.3})}glow(c,'#ffffff',o.x,o.y-8,(10+16*k)*K,.4+.5*k);c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-HN_H;if(!o.on){o.on=true;shake=Math.max(shake,N(o,[2.5,3,3.5,4]));hitStopFx(N(o,[30,36,42,50]));sparkle(o.x,o.y,r,'#e7d89d',N(o,[18,22,26,32]))}
  if(t<.4){const u=t/.4,g=1-u;shockAt(c,SR_G(),o.x,o.y,r*(.25+.8*ease(u)),g,o.seed%7);shockAt(c,SR_G(),o.x,o.y,r*(.15+.6*ease(u)),g*.5,2)}
  if(t<.22){const g=1-t/.22,W=r*.34*(.5+.5*g),Hh=260*K;c.globalAlpha=g;c.drawImage(sPillarJ(),o.x-W,o.y-Hh,W*2,Hh);c.globalAlpha=1;glow(c,'#ffffff',o.x,o.y-6,r*.5,g*.9)}
  if(t<.6&&Math.random()<.6)sparkle(o.x,o.y,r,'#e7d89d');c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 확산 광휘: 빛의 물결이 세 겹, 한 겹씩 더 멀리 퍼져 나감
R0.hwave=(c,o,q,age)=>{o.x=p.x;o.y=p.y;c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0||t>.55)continue;const u=t/.55;band(c,o.x,o.y,o.r*(.6+.2*i)*(.2+.85*ease(u)),o.r*.22,'#e7d89d',.22*(1-u),0)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hwave=(c,o,q,age)=>{c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0)continue;if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.6);sparkle(o.x,o.y,o.r*.5,'#e7d89d',8)}if(t>.5)continue;const u=t/.5,g=1-u,R=o.r*(.6+.2*i)*(.2+.85*ease(u));shockAt(c,SR_G(),o.x,o.y,R,g*.95,i*2.1);if(t<.12)glow(c,'#ffffff',o.x,o.y-6,30,(1-t/.12)*.7);if(Math.random()<.5){const a=rnd(0,TAU);sparkle(o.x+Math.cos(a)*R,o.y+Math.sin(a)*R,8,'#e7d89d')}}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 신속 축복: 빛 리본 셋이 요원 둘레를 감아 돌며 주변을 계속 태움 → 스르륵 풀림
const hrA=(o,age)=>clamp(age/.2,0,1)*(age<o.T?1:Math.max(0,1-(age-o.T)/(o.dur-o.T)));
R0.hribbon=(c,o,q,age)=>{o.x=p.x;o.y=p.y;const al=hrA(o,age);c.globalCompositeOperation='lighter';glow(c,'#e7d89d',o.x,o.y,o.r*1.1,.28*al*(.85+.15*Math.sin(age*9)));c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hribbon=(c,o,q,age)=>{const al=hrA(o,age),r=o.r,K=N(o,[.9,1,1.1,1.25]);c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const th=age*6.4+i*TAU/3;for(let j=0;j<9;j++){const a=th-j*.17,rr=r*(.82-.012*j),x=o.x+Math.cos(a)*rr,y=o.y+Math.sin(a)*rr*.62-10-18*Math.sin(a*.5+i),f=1-j/9;drawStreak(c,j<2?ST_W():ST_G(),x,y,Math.atan2(Math.cos(a)*.62,-Math.sin(a)),rr*.1,(7-.5*j)*K*f,al*f*.85)}const hx=o.x+Math.cos(th)*r*.82,hy=o.y+Math.sin(th)*r*.82*.62-10-18*Math.sin(th*.5+i);glow(c,'#ffffff',hx,hy,12*K,al*.9);if(Math.random()<.5*al)sparkle(hx,hy,6,'#e7d89d')}
  if(al>.3)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.x,e.y-o.y)>r+(e.r||10))continue;glow(c,'#fff6d0',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.4,.25*al*(.5+.5*Math.sin(age*20+e.x)))}c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 약점 분석: 탐지 빛줄이 가까운 적의 몸을 위에서 아래로 훑음 → 다 훑으면 약점이 번쩍 터짐
R.sanalyze=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]);c.globalCompositeOperation='lighter';if(age<.2){const u=age/.2;shockAt(c,SR_T(),o.x,o.y,o.r*.5*ease(u),(1-u)*.6)}
  o.tg.forEach((e,i)=>{if(e.hp>0){e._ax=e.x;e._ay=e.y}const x=e._ax??e.x,y=e._ay??e.y,er=(e.r||10),t=age-i*.02;if(t<0)return;if(t<.46){const k=t/.46,sy=y-er*1.5+er*2.4*k;glow(c,'#7bdfd9',x,y-er*.3,er*1.5,.22+.2*k);drawStreak(c,ST_T(),x,sy,0,er*1.5,3*K,.95);drawStreak(c,ST_W(),x,sy,0,er*1.1,1.2*K,.9);drawStreak(c,ST_T(),x-er*1.35,y-er*.3,Math.PI/2,er*1.2,1.6*K,.5);drawStreak(c,ST_T(),x+er*1.35,y-er*.3,Math.PI/2,er*1.2,1.6*K,.5)}
    else{const b=t-.46;if(!e._ap||e._ap!==o.seed){e._ap=o.seed;shake=Math.max(shake,1.6);for(let j=0;j<7;j++){const a=rnd(0,TAU),v=rnd(120,340);part({kind:'spark',x,y:y-er*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,80),life:rnd(.18,.38),color:Math.random()<.5?'#ffffff':'#7bdfd9',size:rnd(1,1.7),drag:2.5})}}
      if(b<.2){const g=1-b/.2;glow(c,'#ffffff',x,y-er*.3,er*(1.2+1.2*(1-g)),g);shockAt(c,SR_T(),x,y-er*.3,er*(1+2.4*(1-g)),g*.9,i);drawStreak(c,ST_W(),x,y-er*.3,-.6,er*2.4,2.4*K*g,g)}}});
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 광역 탐지: 넓은 탐지 파면이 천천히 퍼져 나감 → 파면이 지나간 적이 청록빛으로 드러남
R0.swide=(c,o,q,age)=>{const u=clamp(age/o.tv,0,1),f=age<o.tv?1:Math.max(0,1-(age-o.tv)/.4);c.globalCompositeOperation='lighter';band(c,o.x,o.y,o.r*u,o.r*.3,'#7bdfd9',.2*f,0);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.swide=(c,o,q,age)=>{const u=clamp(age/o.tv,0,1),f=age<o.tv?1:Math.max(0,1-(age-o.tv)/.3),R=o.r*u;c.globalCompositeOperation='lighter';shockAt(c,SR_T(),o.x,o.y,R,f*.95,1);shockAt(c,SR_T(),o.x,o.y,R*.82,f*.35,3);if(age<.14)glow(c,'#ffffff',o.x,o.y-6,34,(1-age/.14)*.7);
  for(const e of enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-o.x,e.y-o.y);if(d>R)continue;const since=(R-d)/(o.r/o.tv);if(since>.5)continue;const g=1-since/.5,er=e.r||10;glow(c,'#7bdfd9',e.x,e.y-er*.3,er*1.7,.6*g*f);drawStreak(c,ST_T(),e.x,e.y-er*1.9,Math.PI/2,er*.7,1.6,g*f)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 교란 신호: 요원 둘레에 지지직거리는 교란 장이 깔림 → 안의 적 몸에 잡음 줄이 튐 → 스르륵 꺼짐
const sjA=(o,age)=>clamp(age/.15,0,1)*(age<o.T?1:Math.max(0,1-(age-o.T)/(o.dur-o.T)));
R0.sjam=(c,o,q,age)=>{const al=sjA(o,age),r=o.r,fr=Math.floor(age/.07);soft(c,'#020807',o.x,o.y,r*1.15,.35*al);c.globalCompositeOperation='lighter';glow(c,'#7bdfd9',o.x,o.y,r*1.05,.16*al);for(let i=0;i<N(o,[9,10,12,14]);i++){const a=hsh(i,fr)*TAU,d=Math.sqrt(hsh(i+31,fr))*r*.95,L=(14+46*hsh(i+7,fr))*.5;drawStreak(c,hsh(i,fr+3)<.25?ST_W():ST_T(),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,0,L,1.4+2*hsh(i+3,fr),al*(.35+.5*hsh(i+5,fr)))}band(c,o.x,o.y,r,r*.14,'#7bdfd9',.2*al*(.6+.4*hsh(1,fr)),0);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sjam=(c,o,q,age)=>{const al=sjA(o,age),r=o.r,fr=Math.floor(age/.06);if(!o.on){o.on=true;shake=Math.max(shake,2)}c.globalCompositeOperation='lighter';if(age<.2){const u=age/.2;shockAt(c,SR_T(),o.x,o.y,r*ease(u),(1-u)*.8)}
  if(al>.2)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.x,e.y-o.y)>r+(e.r||10))continue;const er=e.r||10,k=(e.x*7+e.y*3)|0;for(let j=0;j<2;j++){if(hsh(k+j,fr)>.6)continue;drawStreak(c,j?ST_W():ST_T(),e.x+(hsh(k+j,fr+9)-.5)*er*1.2,e.y-er*.3+(hsh(k+j,fr+5)-.5)*er*1.8,0,er*(.7+.8*hsh(k,fr+j)),1.6,al*.85)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 증폭 반향: 파동이 퍼져 나감 → 가장자리에서 되튕겨 돌아옴 → 요원에게 모이며 더 세게 터짐
R0.eback=(c,o,q,age)=>{c.globalCompositeOperation='lighter';if(age>=.62&&age<1){const g=1-(age-.62)/.38;glow(c,'#aab4ff',o.x,o.y,o.r*1.1,.4*g);c.save();c.translate(o.x,o.y);c.scale(1,.62);const cr=o.r*(.5+.6*(1-g));c.globalAlpha=g;c.drawImage(sCrown(),-cr,-cr,cr*2,cr*2);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.eback=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';if(age<.32){const u=age/.32;shockAt(c,SR_E(),o.x,o.y,r*(.15+.85*ease(u)),.75*(1-.3*u),1);if(age<.1)glow(c,'#ffffff',o.x,o.y-6,28,(1-age/.1)*.7)}
  else if(age<.62){const u=(age-.32)/.3;shockAt(c,SR_E(),o.x,o.y,r*(1-.82*easeIn(u)),.6+.4*u,2);shockAt(c,SR_E(),o.x,o.y,r*(1-.82*easeIn(u))*1.08,.35,4);if(Math.random()<.8){const a=rnd(0,TAU),d=r*(1-.8*u);part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:-Math.cos(a)*d*3,vy:-Math.sin(a)*d*3,life:.2,color:'#d5dbff',size:1.4,drag:.4})}}
  else{const b=age-.62;if(!o.on){o.on=true;shake=Math.max(shake,N(o,[3,3.5,4,5]));hitStopFx(N(o,[30,36,42,50]));for(let j=0;j<N(o,[14,16,20,24]);j++){const a=rnd(0,TAU),v=rnd(160,460);part({kind:'spark',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-rnd(0,120),life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#aab4ff',size:rnd(1,1.9),drag:2.4})}}
    if(b<.3){const u=b/.3,g=1-u;shockAt(c,SR_E(),o.x,o.y,r*(.2+.9*ease(u)),g,5);glow(c,'#ffffff',o.x,o.y-6,r*.45*(.6+.4*u),g*.9)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 광역 공명: 파동이 퍼져 나감 → 맞은 적마다 몸이 울리며 작은 파동이 다시 번짐
R.ereson=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';if(age<.38){const u=age/.38;shockAt(c,SR_E(),o.x,o.y,r*(.15+.85*ease(u)),(1-u*.6)*.85,1);if(age<.1)glow(c,'#ffffff',o.x,o.y-6,28,(1-age/.1)*.7)}
  o.src.forEach((s,i)=>{if(s.e.hp>0){s.x=s.e.x;s.y=s.e.y}const er=s.e.r||10,t=age-.15;if(t>=0&&t<.27)glow(c,'#aab4ff',s.x,s.y-er*.3,er*(1.3+.3*Math.sin(age*50+i)),.5);const b=age-.42;if(b<0||b>.34)return;if(!s.on){s.on=true;shake=Math.max(shake,1.5)}const u=b/.34,g=1-u;shockAt(c,SR_E(),s.x,s.y,o.br*(.2+.85*ease(u)),g*.9,i);if(b<.1)glow(c,'#ffffff',s.x,s.y-er*.3,er*1.6,(1-b/.1)*.8)});
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 잔향 교란: 파동이 세 번 울림 → 바닥에 잔물결이 겹겹이 남아 떨림 → 스르륵 잦아듦
R0.elinger=(c,o,q,age)=>{const f=clamp(age/.2,0,1)*(age<1.25?1:Math.max(0,1-(age-1.25)/.45));c.globalCompositeOperation='lighter';for(let j=0;j<3;j++){const ph=((age*.55+j/3)%1);band(c,o.x,o.y,o.r*(.25+.75*ph),o.r*.1,'#aab4ff',.2*f*Math.sin(Math.PI*ph),0)}glow(c,'#aab4ff',o.x,o.y,o.r,.1*f);c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.elinger=(c,o,q,age)=>{const r=o.r;c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.42;if(t<0)continue;if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.8)}if(t>.4)continue;const u=t/.4,g=1-u;shockAt(c,SR_E(),o.x,o.y,r*(.15+.87*ease(u)),g*.9,i*2);if(t<.1)glow(c,'#ffffff',o.x,o.y-6,26,(1-t/.1)*.7)}
  const f=age<1.25?1:Math.max(0,1-(age-1.25)/.45);for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.x,e.y-o.y)>r+(e.r||10))continue;const er=e.r||10;drawStreak(c,ST_E(),e.x+Math.sin(age*60+e.y)*2.5,e.y-er*.3,Math.PI/2,er*1.2,er*.5,.22*f)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 마지막 묶음 2차: 사용자 지시 반영 ====
function ribbonsAt(c,x,y,rr,th,al,K,n=3){if(al<=.02)return;for(let i=0;i<n;i++){for(let j=0;j<10;j++){const a=th+i*TAU/n-j*.16,f=1-j/10;drawStreak(c,j<2?ST_W():ST_G(),x+Math.cos(a)*rr,y+Math.sin(a)*rr*.62-10,Math.atan2(Math.cos(a)*.62,-Math.sin(a)),rr*.1+5,(11-.9*j)*K*f,al*f*.9)}const a=th+i*TAU/n;glow(c,'#ffffff',x+Math.cos(a)*rr,y+Math.sin(a)*rr*.62-10,13*K,al*.9)}}
function frontFlash(c,x,y,R,col,al,w=18){for(const e of enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-x,e.y-y);if(Math.abs(d-R)>w+(e.r||10))continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.7*al);glow(c,col,e.x,e.y-(e.r||10)*.3,(e.r||10)*2.2,.4*al)}}
function spikesOld(){}
function crownAt(c,x,y,rad,al,rot=0){if(al<=.02)return;c.save();c.translate(x,y);c.scale(1,.6);if(rot)c.rotate(rot);c.globalAlpha=clamp(al,0,1);c.drawImage(sCrown(),-rad,-rad,rad*2,rad*2);c.restore();c.globalAlpha=1}
// 정화 광휘 + 빛 리본: 모일 때 리본이 감겨 들어오고, 터질 때 리본이 풀려 나감
{const _r=R.hnova;R.hnova=(c,o,q,age)=>{_r(c,o,q,age);const K=N(o,[.9,1,1.1,1.25]),r=o.r;c.globalCompositeOperation='lighter';if(age<HN_H){const k=age/HN_H;ribbonsAt(c,o.x,o.y,r*(1-.72*k),age*15,.3+.7*k,K)}else{const t=age-HN_H;if(t<.5){const u=t/.5;ribbonsAt(c,o.x,o.y,r*(.28+.85*ease(u)),HN_H*15+t*8,1-u,K);frontFlash(c,o.x,o.y,r*(.25+.8*ease(Math.min(1,t/.4))),'#e7d89d',1-u)}}c.globalCompositeOperation='source-over';c.globalAlpha=1}}
// 확산 광휘: 물결마다 바닥에 빛살이 번지고, 물결이 닿는 적이 번쩍이며 반짝이가 튐
{const _r0=R0.hwave,_r=R.hwave;R0.hwave=(c,o,q,age)=>{_r0(c,o,q,age);c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0||t>.5)continue;const u=t/.5;crownAt(c,o.x,o.y,o.r*(.6+.2*i)*(.25+.85*ease(u)),(1-u)*.55,i*1.3)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
 R.hwave=(c,o,q,age)=>{_r(c,o,q,age);c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0||t>.5)continue;const u=t/.5,R=o.r*(.6+.2*i)*(.2+.85*ease(u));frontFlash(c,o.x,o.y,R,'#e7d89d',1-u);for(let j=0;j<2;j++){const a=rnd(0,TAU);sparkle(o.x+Math.cos(a)*R,o.y+Math.sin(a)*R,10,'#e7d89d')}if(t<.14){const g=1-t/.14,W=22,Hh=150;c.globalAlpha=g*.8;c.drawImage(sPillarJ(),o.x-W,o.y-Hh,W*2,Hh);c.globalAlpha=1}}c.globalCompositeOperation='source-over';c.globalAlpha=1}}
// 광역 탐지 + 약점 분석: 파면이 지나간 적을 빛줄이 훑고, 다 훑으면 약점이 터짐
{const _r=R.swide;R.swide=(c,o,q,age)=>{_r(c,o,q,age);const K=N(o,[.9,1,1.1,1.25]),R=o.r*clamp(age/o.tv,0,1);if(!o.seen)o.seen=new Map();c.globalCompositeOperation='lighter';for(const e of enemies){if(e.hp>0&&!o.seen.has(e)&&Math.hypot(e.x-o.x,e.y-o.y)<R)o.seen.set(e,{t:age,x:e.x,y:e.y})}
  o.seen.forEach((s,e)=>{if(e.hp>0){s.x=e.x;s.y=e.y}const ts=age-s.t,er=e.r||10,x=s.x,y=s.y;if(ts<.3){const k=ts/.3,sy=y-er*1.5+er*2.4*k;drawStreak(c,ST_T(),x,sy,0,er*1.6,3.4*K,.95);drawStreak(c,ST_W(),x,sy,0,er*1.2,1.3*K,.9);drawStreak(c,ST_T(),x-er*1.4,y-er*.3,Math.PI/2,er*1.2,1.6*K,.5);drawStreak(c,ST_T(),x+er*1.4,y-er*.3,Math.PI/2,er*1.2,1.6*K,.5)}
    else if(ts<.52){const b=ts-.3,g=1-b/.22;if(!s.on){s.on=true;shake=Math.max(shake,1.4);for(let j=0;j<6;j++){const a=rnd(0,TAU),v=rnd(120,340);part({kind:'spark',x,y:y-er*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,80),life:rnd(.18,.38),color:Math.random()<.5?'#ffffff':'#7bdfd9',size:rnd(1,1.7),drag:2.5})}}glow(c,'#ffffff',x,y-er*.3,er*(1.2+1.2*(1-g)),g);shockAt(c,SR_T(),x,y-er*.3,er*(1+2.4*(1-g)),g*.9);crownAt(c,x,y,er*(1.6+1.6*(1-g)),g*.6)}});
  c.globalCompositeOperation='source-over';c.globalAlpha=1}}
// 교란 신호 효과 보강: 일정하게 울리는 잡음 파, 세로로 찢기는 잡음 줄, 튀는 불티
{const _r=R.sjam;R.sjam=(c,o,q,age)=>{_r(c,o,q,age);const al=sjA(o,age),r=o.r,fr=Math.floor(age/.06);c.globalCompositeOperation='lighter';const ph=(age%.5)/.5;shockAt(c,SR_T(),o.x,o.y,r*(.15+.85*ease(ph)),(1-ph)*.55*al,Math.floor(age/.5));
  for(let i=0;i<5;i++){if(hsh(i+40,fr)>.5)continue;const a=hsh(i+50,fr)*TAU,d=Math.sqrt(hsh(i+60,fr))*r*.9;drawStreak(c,ST_T(),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d,Math.PI/2,10+26*hsh(i+70,fr),1.5,al*.7)}
  if(al>.3&&Math.random()<.6){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*r;part({kind:'spark',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d,vx:rnd(-160,160),vy:rnd(-160,40),life:rnd(.12,.26),color:Math.random()<.5?'#ffffff':'#7bdfd9',size:rnd(1,1.5),drag:3})}
  if(al>.2)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.x,e.y-o.y)>r+(e.r||10))continue;if(hsh((e.x*3+e.y)|0,fr)<.3)glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.5*al)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}}
// 반향 세 갈래 효과 보강: 파면에 음파 같은 가시가 떨리고, 닿는 적이 번쩍이며, 터질 때 먼지가 인다
{const _r=R.eback;R.eback=(c,o,q,age)=>{_r(c,o,q,age);const r=o.r,fr=Math.floor(age/.05);c.globalCompositeOperation='lighter';if(age<.32){const u=age/.32,R=r*(.15+.85*ease(u));spikes(c,ST_E(),o.x,o.y,R,.8*(1-.3*u),fr);frontFlash(c,o.x,o.y,R,'#aab4ff',.8)}else if(age<.62){const u=(age-.32)/.3,R=r*(1-.82*easeIn(u));spikes(c,ST_W(),o.x,o.y,R,.6+.4*u,fr);frontFlash(c,o.x,o.y,R,'#aab4ff',1)}
  else{const b=age-.62;if(!o.du)o.du=mkPuffs(srand(o.seed),N(o,[10,12,14,16]),r,{d0:.2,d1:1.05,r:.2,sw:.4});snowDust(c,o.x,o.y,o.du,clamp(b/.5,0,1),1.2,8,.34,sDust);c.globalCompositeOperation='lighter';if(b<.3){spikes(c,ST_W(),o.x,o.y,r*(.2+.9*ease(b/.3)),1-b/.3,fr,40);frontFlash(c,o.x,o.y,r*(.2+.9*ease(b/.3)),'#aab4ff',1-b/.3,26)}}c.globalCompositeOperation='source-over';c.globalAlpha=1}}
{const _r=R.ereson;R.ereson=(c,o,q,age)=>{_r(c,o,q,age);const r=o.r,fr=Math.floor(age/.05);c.globalCompositeOperation='lighter';if(age<.38){const u=age/.38,R=r*(.15+.85*ease(u));spikes(c,ST_E(),o.x,o.y,R,(1-u*.6)*.85,fr);frontFlash(c,o.x,o.y,R,'#aab4ff',.9)}
  o.src.forEach((s,i)=>{const b=age-.42;if(b<0||b>.34)return;const u=b/.34,g=1-u;if(!s.sp){s.sp=true;for(let j=0;j<6;j++){const a=rnd(0,TAU),v=rnd(100,300);part({kind:'spark',x:s.x,y:s.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,80),life:rnd(.18,.36),color:Math.random()<.5?'#ffffff':'#aab4ff',size:rnd(1,1.6),drag:2.5})}}spikes(c,ST_E(),s.x,s.y,o.br*(.2+.85*ease(u)),g*.8,fr+i,16);crownAt(c,s.x,s.y+4,o.br*(.4+.7*ease(u)),g*.5,i)});c.globalCompositeOperation='source-over';c.globalAlpha=1}}
{const _r=R.elinger;R.elinger=(c,o,q,age)=>{_r(c,o,q,age);const r=o.r,fr=Math.floor(age/.05);for(let i=0;i<3;i++){const t=age-.12-i*.42;if(t<0||t>.5)continue;if(!o.dz)o.dz=[];if(!o.dz[i])o.dz[i]=mkPuffs(srand(o.seed+i*9),8,r,{d0:.3,d1:1.05,r:.18,sw:.4});snowDust(c,o.x,o.y,o.dz[i],t/.5,1.1,7,.22,sDust);c.globalCompositeOperation='lighter';if(t<.4){const u=t/.4,R=r*(.15+.87*ease(u));spikes(c,ST_E(),o.x,o.y,R,(1-u)*.9,fr+i);frontFlash(c,o.x,o.y,R,'#aab4ff',1-u)}}c.globalCompositeOperation='source-over';c.globalAlpha=1}}
function sShockSoft(key,R,G,B){return tex('shocksoft_'+key,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),n=fbm(Math.cos(a)*2.4+4,Math.sin(a)*2.4+9,3),edge=.8-.05*n;o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(r>=1)return;const d=edge-r,front=d>=0?Math.exp(-Math.pow(d/.11,2)):Math.exp(-Math.pow(d/.07,2)),wt=clamp(Math.pow(front,3)*.7,0,1);o[0]=R+(255-R)*wt;o[1]=G+(255-G)*wt;o[2]=B+(255-B)*wt;o[3]=clamp(front*(.8+.3*n),0,1)*clamp((1-r)*8,0,1)})}
// ==== 2026-12-05: 광휘 갈래 3번 후보 시안 3종(window.__hbCand: 0 광휘 보주 / 1 빛의 깃 / 2 광휘 기둥) ====
// ---- 후보 A 광휘 보주: 빛 구슬이 요원 둘레에 맺혀 돌다가 → 바깥으로 흩어져 날아가 → 닿은 자리에서 터짐
R0.horb=(c,o,q,age)=>{c.globalCompositeOperation='lighter';glow(c,'#e7d89d',p.x,p.y+4,o.r*.5,.25*clamp(1-age/o.T1,0,1));const b=age-o.T1-o.T2;if(b>=0&&b<.4)for(let i=0;i<o.n;i++){const P=hoPos(o,i,age);crownAt(c,P.x,P.y+4,o.br*(.7+.9*ease(b/.4)),(1-b/.4)*.6,i)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.horb=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),b=age-o.T1-o.T2;c.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const P=hoPos(o,i,age);if(b<0){const sz=(9+5*Math.sin(age*20+i))*K;drawStreak(c,ST_G(),P.x-Math.cos(P.a)*14,P.y-Math.sin(P.a)*14*(P.out?1:.62),P.out?P.a:Math.atan2(Math.sin(P.a)*.62,Math.cos(P.a)),22*K,7*K,.7);glow(c,'#e7d89d',P.x,P.y,sz*2.4,.7);glow(c,'#ffffff',P.x,P.y,sz,1);if(Math.random()<.5)sparkle(P.x,P.y,5,'#e7d89d')}
    else{if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.8);if(i===0)hitStopFx(N(o,[20,24,28,34]));sparkle(P.x,P.y,o.br*.7,'#e7d89d',6);for(let j=0;j<8;j++){const a=rnd(0,TAU),v=rnd(140,400);part({kind:'spark',x:P.x,y:P.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,90),life:rnd(.18,.4),color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.8),drag:2.5})}}
      if(b<.3){const u=b/.3,g=1-u;glow(c,'#f3ead6',P.x,P.y,o.br*(.5+.5*u),g*.55);glow(c,'#e7d89d',P.x,P.y,o.br*1.3,g*.35);shockAt(c,SR_G(),P.x,P.y,o.br*(.3+.8*ease(u)),g*.8,i)}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 후보 C 광휘 기둥: 발밑에 빛이 고임 → 굵은 빛기둥이 솟아 한동안 버티며 주변을 태움 → 기둥이 꺼지며 한 번 더 터짐
R0.hpillar=(c,o,q,age)=>{const H=o.H,T=o.T;c.globalCompositeOperation='lighter';if(age<H)glow(c,'#e7d89d',p.x,p.y+4,o.r*(.3+.5*age/H),.5*age/H);else if(age<H+T+.4){const f=age<H+T?1:1-(age-H-T)/.4;glow(c,'#e7d89d',p.x,p.y,o.r*1.1,.35*f);crownAt(c,p.x,p.y+4,o.r*(.75+.1*Math.sin(age*12)),.45*f,age*.6);if(age>=H+T)crownAt(c,p.x,p.y+4,o.r*(.8+.6*(1-f)),f*.8,2)}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hpillar=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),H=o.H,T=o.T,r=o.r;c.globalCompositeOperation='lighter';if(age<H){const k=age/H;for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(.4,1)*r;part({kind:'mote',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:-Math.cos(a)*d*4,vy:-Math.sin(a)*d*4,life:.2,color:'#fff6d0',size:1.5,drag:.3})}glow(c,'#ffffff',p.x,p.y-6,(8+14*k)*K,.4+.5*k)}
  else if(age<H+T+.25){const t=age-H,f=t<T?clamp(t/.08,0,1):1-(t-T)/.25,W=r*.36*(t<T?.75+.25*Math.sin(age*18)*.3+.25:1+.6*(t-T)/.25),Hh=420*K;if(!o.on){o.on=true;shake=Math.max(shake,N(o,[3,3.5,4,5]));hitStopFx(N(o,[30,36,42,50]));sparkle(p.x,p.y,r,'#e7d89d',14)}
    c.globalAlpha=clamp(f,0,1);c.drawImage(sPillarJ(),p.x-W,p.y-Hh,W*2,Hh);c.globalAlpha=clamp(f*.6,0,1);c.drawImage(sPillarJ(),p.x-W*.5,p.y-Hh,W,Hh);c.globalAlpha=1;for(let h=0;h<3;h++){const ph=((age*1.3+h/3)%1);ribbonsAt(c,p.x,p.y-ph*150*K,r*(.34-.12*ph),age*9+h*2,f*Math.sin(Math.PI*ph)*.9,K*.8,2)}
    glow(c,'#ffffff',p.x,p.y-8,r*.4,f*.8);if(Math.random()<.8)sparkle(p.x,p.y,r*.9,'#e7d89d');for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-p.x,e.y-p.y)>r+(e.r||10))continue;glow(c,'#fff6d0',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.35*f*(.5+.5*Math.sin(age*22+e.x)))}
    if(t>=T){const u=(t-T)/.25;if(!o.end){o.end=true;shake=Math.max(shake,3)}shockAt(c,SR_G(),p.x,p.y,r*(.3+.8*ease(u)),(1-u)*.9,1)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 마지막 묶음 3차 ====
// 반향의 몸통: 선이 아니라 색이 진한 물결 띠(임팩트 보강). spikes라는 이름은 옛 호출을 살리려고 남김
function spikes(c,S,x,y,R,al){if(al<=.02)return;band(c,x,y,R,Math.max(20,R*.26),'#6f7dff',.42*al,0);band(c,x,y,R,Math.max(10,R*.1),'#dfe3ff',.5*al,0);glow(c,'#6f7dff',x,y,R*1.1,.14*al)}
// ---- 확산 광휘(효과 보강): 물결이 세 겹으로 퍼짐 + 물결 몸통이 금빛으로 번짐 + 물결이 닿는 적마다 빛이 솟고 반짝이가 터짐 + 물결 앞머리를 따라 빛 가루가 피어오름 + 마지막에 빛 가루가 내려앉음
R0.hwave=(c,o,q,age)=>{o.x=p.x;o.y=p.y;c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0||t>.55)continue;const u=t/.55,R=o.r*(.6+.2*i)*(.2+.85*ease(u));band(c,o.x,o.y,R,Math.max(22,R*.3),'#e7c96a',.4*(1-u),0);glow(c,'#e7d89d',o.x,o.y,R*1.05,.16*(1-u))}
  if(o.hits)for(const h of o.hits){const b=age-h.t;if(b<0||b>.2)continue;const g=1-b/.2;c.save();c.translate(h.x,h.y-26);c.scale(.6,1.6);glow(c,'#e7c96a',0,0,30,g*.7);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hwave=(c,o,q,age)=>{if(!o.hits){o.hits=[];o.hs=[new Set(),new Set(),new Set()]}c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-.12-i*.26;if(t<0)continue;if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.8);sparkle(o.x,o.y,o.r*.4,'#e7d89d',10)}if(t>.5)continue;const u=t/.5,g=1-u,R=o.r*(.6+.2*i)*(.2+.85*ease(u));shockAt(c,SR_G(),o.x,o.y,R,g*.95,i*2.1);if(t<.14)glow(c,'#ffffff',o.x,o.y-6,36,(1-t/.14)*.8);
    for(let j=0;j<4;j++){const a=rnd(0,TAU);part({kind:'mote',x:o.x+Math.cos(a)*R,y:o.y+Math.sin(a)*R,vx:Math.cos(a)*40,vy:Math.sin(a)*40-rnd(40,120),life:rnd(.3,.6),color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.8),drag:.6})}
    for(const e of enemies){if(!(e.hp>0)||o.hs[i].has(e)||Math.hypot(e.x-o.x,e.y-o.y)>R)continue;o.hs[i].add(e);o.hits.push({x:e.x,y:e.y,t:age,r:e.r||10});sparkle(e.x,e.y-(e.r||10)*.3,(e.r||10),'#e7d89d',4)}}
  for(const h of o.hits){const b=age-h.t;if(b<0||b>.22)continue;const g=1-b/.22;glow(c,'#ffffff',h.x,h.y-h.r*.3,h.r*(1.2+1*(1-g)),g*.9);glow(c,'#e7c96a',h.x,h.y-h.r*.3,h.r*2.6,g*.5)}
  if(age>.75&&age<1.25&&Math.random()<.9){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*o.r;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d-rnd(40,90),vx:rnd(-6,6),vy:rnd(40,90),life:rnd(.4,.7),color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.7),drag:.3})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 광휘 강림: 발밑에 빛이 고임 → 요원 뒤로 굵은 빛기둥이 내려와 버티며 주변을 태움, 그 둘레를 빛 구슬이 돎 → 기둥이 꺼지며 구슬이 흩어져 날아가 터짐
R0.hpillar=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),H=o.H,T=o.T,r=o.r;c.globalCompositeOperation='lighter';if(age<H)glow(c,'#e7d89d',p.x,p.y+4,r*(.3+.5*age/H),.5*age/H);else if(age<H+T+.3){const t=age-H,f=t<T?clamp(t/.08,0,1):1-(t-T)/.3,W=r*.4*(t<T?1+.06*Math.sin(age*18):1+.5*(t-T)/.3),Hh=440*K;glow(c,'#e7d89d',p.x,p.y,r*1.1,.4*f);
    c.globalAlpha=clamp(f,0,1);c.drawImage(sPillarJ(),p.x-W,p.y+6-Hh,W*2,Hh);c.globalAlpha=clamp(f*.6,0,1);c.drawImage(sPillarJ(),p.x-W*.5,p.y+6-Hh,W,Hh);c.globalAlpha=1;c.save();c.translate(p.x,p.y+6);c.scale(1,.5);glow(c,'#ffffff',0,0,r*.6,f*.8);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hpillar=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),H=o.H,T=o.T,r=o.r;c.globalCompositeOperation='lighter';if(age<H){const k=age/H;for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(.4,1)*r;part({kind:'mote',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:-Math.cos(a)*d*4,vy:-Math.sin(a)*d*4,life:.2,color:'#fff6d0',size:1.5,drag:.3})}glow(c,'#ffffff',p.x,p.y-6,(8+14*k)*K,.4+.5*k)}
  else if(age<H+T+.3){const t=age-H,f=t<T?1:1-(t-T)/.3;if(!o.on){o.on=true;shake=Math.max(shake,N(o,[3,3.5,4,5]));hitStopFx(N(o,[30,36,42,50]));sparkle(p.x,p.y,r,'#e7d89d',14)}
    if(Math.random()<.8)sparkle(p.x,p.y,r*.9,'#e7d89d');for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-p.x,e.y-p.y)>r+(e.r||10))continue;glow(c,'#fff6d0',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.35*f*(.5+.5*Math.sin(age*22+e.x)))}
    if(t>=T&&!o.end){o.end=true;shake=Math.max(shake,3)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 광휘 보주(강림에 합침): 터질 때 둥근 선 대신 번쩍임, 작은 빛기둥, 빛 가루, 먼지
R.horb=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),b=age-o.T1-o.T2;c.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const P=hoPos(o,i,age);if(b<0){const sz=(10+5*Math.sin(age*20+i))*K;glow(c,'#e7c96a',P.x-Math.cos(P.a)*10,P.y-Math.sin(P.a)*6,sz*1.8,.4);glow(c,'#e7d89d',P.x,P.y,sz*2.6,.7);glow(c,'#ffffff',P.x,P.y,sz,1);if(Math.random()<.5)sparkle(P.x,P.y,5,'#e7d89d')}
    else{if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.8);if(i===0)hitStopFx(N(o,[20,24,28,34]));sparkle(P.x,P.y,o.br*.8,'#e7d89d',10);(o.pf||(o.pf=[]))[i]=mkPuffs(srand(o.seed+i*5),5,o.br,{d0:.15,d1:1,r:.5});for(let j=0;j<10;j++){const a=rnd(0,TAU),v=rnd(160,440);part({kind:'spark',x:P.x,y:P.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-rnd(20,160),life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.9),drag:2.4})}}
      if(b<.3){const u=b/.3,g=1-u,W=o.br*.3*(.5+.5*g),Hh=170*K;c.globalAlpha=g*.85;c.drawImage(sPillarJ(),P.x-W,P.y-Hh,W*2,Hh);c.globalAlpha=1;glow(c,'#f3ead6',P.x,P.y,o.br*(.6+.6*u),g*.5);glow(c,'#e7c96a',P.x,P.y,o.br*1.5,g*.38);c.save();c.translate(P.x,P.y+6);c.scale(1,.5);glow(c,'#f3ead6',0,0,o.br*(1+.8*u),g*.42);c.restore()/* 2026-12-06 밝기 기준: 하얗게 타던 밑동 빛을 낮추고 순백 대신 옅은 금빛 */}
      if(b<.45&&o.pf&&o.pf[i]){snowDust(c,P.x,P.y,o.pf[i],b/.45,.9,8,.3,sSnow,'lighter');c.globalCompositeOperation='lighter'}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 마지막 묶음 4차 ====
// ---- 광휘 강림(순서 바로잡음): 빛기둥이 내려오며 빛 구슬이 기둥을 타고 감겨 내려옴 → 구슬이 둘레를 돌며 점점 퍼짐(뒤에 옅은 꼬리가 따라옴) → 다 퍼지면 터짐
const hoPos=(o,i,age)=>{const T=o.T1+o.T2,ag=Math.min(age,T),a=i/o.n*TAU+(o.seed%7)+ag*8.5;if(age>=T&&o.cx===undefined){o.cx=p.x;o.cy=p.y}const cx=o.cx??p.x,cy=o.cy??p.y;if(ag<o.T1){const k=ag/o.T1,d=o.r*.44;return{x:cx+Math.cos(a)*d,y:cy-12+Math.sin(a)*d*.62-(1-ease(k))*300,a}}const u=(ag-o.T1)/o.T2,d=o.r*(.44+.46*u*u);return{x:cx+Math.cos(a)*d,y:cy-12*(1-u)+Math.sin(a)*d*(.62+.38*u),a}};
R0.horb=(c,o,q,age)=>{c.globalAlpha=1};
R.horb=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),b=age-o.T1-o.T2;c.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const P=hoPos(o,i,age);if(b<0){{let pv=P;for(let j=1;j<=12;j++){const Q=hoPos(o,i,Math.max(0,age-j*.014)),d=Math.hypot(pv.x-Q.x,pv.y-Q.y),g=1-j/13;if(d>.5)drawStreak(c,ST_G(),(pv.x+Q.x)/2,(pv.y+Q.y)/2,Math.atan2(pv.y-Q.y,pv.x-Q.x),d*.8,(3+13*g)*K,.36*g);pv=Q}}const sz=(12+3*Math.sin(age*20+i))*K;glow(c,'#e7b84a',P.x,P.y,sz*3,.55);glow(c,'#e7d89d',P.x,P.y,sz*2,.8);glow(c,'#ffffff',P.x,P.y,sz,1);if(Math.random()<.4)sparkle(P.x,P.y,5,'#e7d89d')}
    else{if(!(o.on>i)){o.on=i+1;shake=Math.max(shake,1.8);if(i===0)hitStopFx(N(o,[20,24,28,34]));sparkle(P.x,P.y,o.br*.8,'#e7d89d',10);(o.pf||(o.pf=[]))[i]=mkPuffs(srand(o.seed+i*5),5,o.br,{d0:.15,d1:1,r:.5});for(let j=0;j<10;j++){const a=rnd(0,TAU),v=rnd(160,440);part({kind:'spark',x:P.x,y:P.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-rnd(20,160),life:rnd(.2,.45),color:Math.random()<.5?'#ffffff':'#e7d89d',size:rnd(1,1.9),drag:2.4})}}
      if(b<.3){const u=b/.3,g=1-u,W=o.br*.3*(.5+.5*g),Hh=170*K;c.globalAlpha=g*.85;c.drawImage(sPillarJ(),P.x-W,P.y-Hh,W*2,Hh);c.globalAlpha=1;glow(c,'#f3ead6',P.x,P.y,o.br*(.6+.6*u),g*.5);glow(c,'#e7c96a',P.x,P.y,o.br*1.5,g*.38);c.save();c.translate(P.x,P.y+6);c.scale(1,.5);glow(c,'#f3ead6',0,0,o.br*(1+.8*u),g*.42);c.restore()/* 2026-12-06 밝기 기준: 하얗게 타던 밑동 빛을 낮추고 순백 대신 옅은 금빛 */}
      if(b<.45&&o.pf&&o.pf[i]){snowDust(c,P.x,P.y,o.pf[i],b/.45,.9,8,.3,sSnow,'lighter');c.globalCompositeOperation='lighter'}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 탐지 갈래 1번 후보 시안 3종(window.__scCand: 0 전방 탐지 / 1 탐지 비콘 / 2 탐지 선회) ====
const SR_TS=()=>sShockSoft('t3',70,215,205);
// ---- 후보 C 탐지 선회: 탐지 구체가 요원 둘레를 크게 한 바퀴 돎 → 지나간 자리의 적이 드러나며 느려짐
const soP=(o,i,age)=>{const u=clamp((age-o.fl)/o.T,0,1),a=o.a0+i/o.n*TAU+u*TAU*1.25,rr=o.r*(1-.9*Math.pow(u,1.4));return{x:o.tx+Math.cos(a)*rr,y:o.ty+Math.sin(a)*rr,a}};
R0.sorbit=(c,o,q,age)=>{const f=clamp(age/.1,0,1)*clamp((o.T+.15-age)/.15,0,1);c.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const P=soP(o,i,age);c.save();c.translate(P.x,P.y+6);c.scale(1,.6);glow(c,'#3fd6cc',0,0,o.br*1.6,.4*f);c.restore()}c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sorbit=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),f=clamp(age/.1,0,1)*clamp((o.T+.15-age)/.15,0,1);c.globalCompositeOperation='lighter';for(let i=0;i<o.n;i++){const P=soP(o,i,age);let pv=P;for(let j=1;j<=8;j++){const Q=soP(o,i,Math.max(0,age-j*.022)),d=Math.hypot(pv.x-Q.x,pv.y-Q.y);if(d>.5)drawStreak(c,ST_T(),(pv.x+Q.x)/2,(pv.y+Q.y)/2,Math.atan2(pv.y-Q.y,pv.x-Q.x),d*.75,(9-.9*j)*K,.4*f*(1-j/9));pv=Q}glow(c,'#3fd6cc',P.x,P.y,26*K,.7*f);glow(c,'#ffffff',P.x,P.y,10*K,f);if(Math.random()<.5)part({kind:'mote',x:P.x,y:P.y,vx:rnd(-20,20),vy:rnd(-60,-10),life:.35,color:'#bff5f1',size:1.4,drag:.5});
    for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-P.x,e.y-P.y)>o.br+(e.r||10))continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.8*f);glow(c,'#3fd6cc',e.x,e.y-(e.r||10)*.3,(e.r||10)*2.4,.5*f)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05 마지막 묶음 5차 ====
// ---- 탐지 선회(비콘과 섞음): 탐지 구체가 요원 둘레를 한 바퀴 돎 → 돈 자리에 비콘으로 꽂힘 → 비콘이 두 번 울리며 주변을 드러내고 느리게 함
R0.sorbit=(c,o,q,age)=>{c.globalCompositeOperation='lighter';if(age<o.T){const f=clamp(age/.1,0,1);for(let i=0;i<o.n;i++){const P=soP(o,i,age);c.save();c.translate(P.x,P.y+6);c.scale(1,.6);glow(c,'#3fd6cc',0,0,o.br*1.6,.4*f);c.restore()}}
  else{if(!o.bp.length)for(let i=0;i<o.n;i++){const P=soP(o,i,o.T);o.bp.push({x:P.x,y:P.y})}const t=age-o.T,f=t<.7?1:Math.max(0,1-(t-.7)/.25);for(const B of o.bp){glow(c,'#3fd6cc',B.x,B.y,o.pr*1.05,.2*f);for(let k=0;k<2;k++){const b=t-.05-k*.28;if(b<0||b>.4)continue;band(c,B.x,B.y,o.pr*(.1+.92*ease(b/.4)),Math.max(16,o.pr*.24),'#3fd6cc',.34*(1-b/.4),0)}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sorbit=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]);c.globalCompositeOperation='lighter';if(age<o.T){const f=clamp(age/.1,0,1);for(let i=0;i<o.n;i++){const P=soP(o,i,age);for(let j=1;j<=6;j++){const Q=soP(o,i,Math.max(0,age-j*.03)),g=1-j/7;glow(c,'#3fd6cc',Q.x,Q.y,(15-1.8*j)*K,.34*f*g);if(j%2&&Math.random()<.35)part({kind:'mote',x:Q.x+rnd(-4,4),y:Q.y+rnd(-4,4),vx:rnd(-10,10),vy:rnd(-30,0),life:rnd(.2,.4),color:Math.random()<.5?'#ffffff':'#3fd6cc',size:rnd(.9,1.5),drag:.5})}glow(c,'#3fd6cc',P.x,P.y,26*K,.7*f);glow(c,'#ffffff',P.x,P.y,10*K,f);if(Math.random()<.5)part({kind:'mote',x:P.x,y:P.y,vx:rnd(-20,20),vy:rnd(-60,-10),life:.35,color:'#bff5f1',size:1.4,drag:.5});
      for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-P.x,e.y-P.y)>o.br+(e.r||10))continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.8*f);glow(c,'#3fd6cc',e.x,e.y-(e.r||10)*.3,(e.r||10)*2.4,.5*f)}}}
  else if(o.bp.length){const t=age-o.T,f=t<.7?1:Math.max(0,1-(t-.7)/.25);if(!o.land){o.land=true;shake=Math.max(shake,2);for(const B of o.bp)sparks(B.x,B.y,'#bff5f1',7,240,{life:.4,size:1.4})}
    for(const B of o.bp){c.save();c.translate(B.x,B.y-22*K);c.scale(.55,1.5);glow(c,'#3fd6cc',0,0,26*K*(.9+.1*Math.sin(age*14)),f*.6);c.restore();glow(c,'#3fd6cc',B.x,B.y-8,20*K,f*.9);glow(c,'#ffffff',B.x,B.y-8,8*K,f);
      for(let k=0;k<2;k++){const b=t-.05-k*.28;if(b<0||b>.4)continue;const u=b/.4,R=o.pr*(.1+.92*ease(u));shockAt(c,SR_TS(),B.x,B.y,R,1-u*.7,k*2);if(b<.1)glow(c,'#ffffff',B.x,B.y-8,32*K,(1-b/.1)*.8);frontFlash(c,B.x,B.y,R,'#3fd6cc',1-u)}}
    for(let k=0;k<2;k++){const b=t-.05-k*.28;if(b>=0&&!(o.pon>k)){o.pon=k+1;shake=Math.max(shake,1.6)}}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ---- 광역 공명(보강): 파동이 퍼져 나감 → 맞은 적의 몸이 떨리며 빛이 차오름 → 적마다 터지며 파동이 다시 번짐(먼지, 불티, 바닥의 빛) → 한 박자 뒤 여진이 한 번 더 울림
R0.ereson=(c,o,q,age)=>{c.globalCompositeOperation='lighter';if(age<.38){const u=age/.38;band(c,o.x,o.y,o.r*(.15+.85*ease(u)),Math.max(20,o.r*.24),'#6f7dff',.36*(1-u*.6),0)}
  for(const s of o.src){const t=age-.15;if(t>=0&&t<.27){c.save();c.translate(s.x,s.y+6);c.scale(1,.55);glow(c,'#6f7dff',0,0,o.br*.7*(t/.27),.5);c.restore()}for(const t0 of [.42,.62]){const b=age-t0;if(b<0||b>.36)continue;const u=b/.36,k=t0>.5?.7:1;c.save();c.translate(s.x,s.y+6);c.scale(1,.55);glow(c,'#8f9bff',0,0,o.br*(.5+.8*ease(u))*k,.6*(1-u)*k);c.restore();band(c,s.x,s.y,o.br*(.15+.9*ease(u))*k,Math.max(14,o.br*.3),'#6f7dff',.4*(1-u)*k,0)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.ereson=(c,o,q,age)=>{const r=o.r,K=N(o,[.9,1,1.1,1.25]);c.globalCompositeOperation='lighter';if(age<.38){const u=age/.38,R=r*(.15+.85*ease(u));shockAt(c,SR_E(),o.x,o.y,R,(1-u*.5),1);frontFlash(c,o.x,o.y,R,'#8f9bff',.9);if(age<.1)glow(c,'#ffffff',o.x,o.y-6,34,(1-age/.1)*.8)}
  o.src.forEach((s,i)=>{if(s.e.hp>0){s.x=s.e.x;s.y=s.e.y}const er=s.e.r||10,t=age-.15,cy=s.y-er*.3;
    if(t>=0&&t<.27){const k=t/.27,j=Math.sin(age*90+i)*3*k;glow(c,'#8f9bff',s.x+j,cy,er*(1.2+.8*k),.35+.45*k);glow(c,'#ffffff',s.x+j,cy,er*(.4+.5*k),.5*k);if(Math.random()<.5)part({kind:'mote',x:s.x+rnd(-1,1)*er*2,y:cy+rnd(-1,1)*er*2,vx:0,vy:0,life:.14,color:'#d5dbff',size:1.4,drag:.5})}
    for(const t0 of [.42,.62]){const b=age-t0,k=t0>.5?.7:1,key=t0>.5?'on2':'on1';if(b<0)continue;if(!s[key]){s[key]=true;shake=Math.max(shake,k*2);if(k===1&&i===0)hitStopFx(N(o,[18,22,26,32]));if(k===1)s.pf=mkPuffs(srand(o.seed+i*7),5,o.br,{d0:.15,d1:1,r:.5});for(let j=0;j<(k===1?9:4);j++){const a=rnd(0,TAU),v=rnd(140,400)*k;part({kind:'spark',x:s.x,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,90),life:rnd(.18,.4),color:Math.random()<.5?'#ffffff':'#8f9bff',size:rnd(1,1.8),drag:2.5})}}
      if(b<.34){const u=b/.34,g=1-u;shockAt(c,SR_E(),s.x,s.y,o.br*(.15+.9*ease(u))*k,g*.95,i+k);if(b<.14){const f=1-b/.14;glow(c,'#ffffff',s.x,cy,er*(1.4+1.4*(1-f))*k,f);glow(c,'#6f7dff',s.x,cy,o.br*.9*k,f*.6)}frontFlash(c,s.x,s.y,o.br*(.15+.9*ease(u))*k,'#8f9bff',g*.8,14)}}
    const bd=age-.42;if(bd>=0&&bd<.45&&s.pf){snowDust(c,s.x,s.y,s.pf,bd/.45,.9,7,.28,sDust);c.globalCompositeOperation='lighter'}});
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ==== 2026-12-05: 탐지 선회(비콘을 중심축으로 다시 짬). 참고: 양식화된 에너지 구체(밝은 핵과 감도는 겉빛), 양식화된 폭발(밝은 핵, 뭉게 연기, 불티)
// 비콘을 적 무리 한가운데로 던져 꽂음 → 탐지 구체들이 비콘 둘레를 돌며 점점 조여 듦(지나간 적이 드러남) → 비콘에 모여 한 번에 터짐
R0.sorbit=(c,o,q,age)=>{const t=age-o.fl;if(t<0){c.globalAlpha=1;return}const u=clamp(t/o.T,0,1),b=t-o.T;c.globalCompositeOperation='lighter';c.save();c.translate(o.tx,o.ty+6);c.scale(1,.6);if(b<0){glow(c,'#3fd6cc',0,0,o.r*(1.05-.5*u),.22+.2*u);for(let i=0;i<o.n;i++){const P=soP(o,i,age);glow(c,'#3fd6cc',P.x-o.tx,(P.y-o.ty)/.6,o.br*1.5,.35)}}else if(b<.45){const g=1-b/.45;glow(c,'#3fd6cc',0,0,o.er*(1+.5*(1-g)),.7*g);glow(c,'#ffffff',0,0,o.er*.6,.6*g)}c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.sorbit=(c,o,q,age)=>{const K=N(o,[.9,1,1.1,1.25]),t=age-o.fl;c.globalCompositeOperation='lighter';
  if(t<0){const u=age/o.fl,x=o.x+(o.tx-o.x)*u,y=o.y+(o.ty-o.y)*u-Math.sin(Math.PI*u)*70;glow(c,'#3fd6cc',x,y,16*K,.8);glow(c,'#ffffff',x,y,6*K,1);if(Math.random()<.6)part({kind:'mote',x,y,vx:rnd(-20,20),vy:rnd(-20,20),life:.3,color:'#bff5f1',size:1.4,drag:.5});c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const u=clamp(t/o.T,0,1),b=t-o.T;if(!o.land){o.land=true;shake=Math.max(shake,1.6);sparks(o.tx,o.ty,'#bff5f1',7,220,{life:.4,size:1.4})}
  if(b<0){// 비콘(에너지 핵): 구체가 조여 들수록 밝아지고 떨림
    const pu=1+.12*Math.sin(age*(18+30*u)),cy=o.ty-10;glow(c,'#1fb8ae',o.tx,cy,(26+22*u)*K*pu,.5+.3*u);glow(c,'#7bdfd9',o.tx,cy,(15+10*u)*K*pu,.8);glow(c,'#ffffff',o.tx,cy,(6+6*u)*K,1);
    for(let i=0;i<o.n;i++){const P=soP(o,i,age);{let pv=P;for(let j=1;j<=12;j++){const Q=soP(o,i,Math.max(o.fl,age-j*.014)),d=Math.hypot(pv.x-Q.x,pv.y-Q.y),g=1-j/13;if(d>.5)drawStreak(c,ST_T(),(pv.x+Q.x)/2,(pv.y+Q.y)/2,Math.atan2(pv.y-Q.y,pv.x-Q.x),d*.8,(3+13*g)*K,.36*g);pv=Q}}glow(c,'#3fd6cc',P.x,P.y,26*K,.7);glow(c,'#ffffff',P.x,P.y,10*K,1);if(Math.random()<.5)part({kind:'mote',x:P.x,y:P.y,vx:(o.tx-P.x)*1.5,vy:(o.ty-P.y)*1.5,life:.3,color:'#bff5f1',size:1.4,drag:.5});
      for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-P.x,e.y-P.y)>o.br+(e.r||10))continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.5,.8);glow(c,'#3fd6cc',e.x,e.y-(e.r||10)*.3,(e.r||10)*2.4,.5)}}}
  else{// 모여서 터짐: 밝은 핵, 뭉게 연기, 불티(둥근 선 없음)
    if(!o.boom){o.boom=true;shake=Math.max(shake,N(o,[3,3.5,4,5]));hitStopFx(N(o,[30,36,42,50]));o.du=mkPuffs(srand(o.seed),N(o,[10,12,14,16]),o.er,{d0:.15,d1:1.05,r:.34,sw:.4});o.wh=mkPuffs(srand(o.seed+3),8,o.er*.8,{d0:.1,d1:.9,r:.3});for(let j=0;j<N(o,[16,20,24,28]);j++){const a=rnd(0,TAU),v=rnd(180,520);part({kind:'spark',x:o.tx,y:o.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-rnd(20,200),life:rnd(.22,.5),color:Math.random()<.5?'#ffffff':'#7bdfd9',size:rnd(1,2),drag:2.3})}}
    snowDust(c,o.tx,o.ty,o.du,clamp(b/.6,0,1),1.2,9,.4,sDust);snowDust(c,o.tx,o.ty,o.wh,clamp(b/.4,0,1),1.1,12,.5,sSnow,'lighter');c.globalCompositeOperation='lighter';
    if(b<.2){const g=1-b/.2;glow(c,'#ffffff',o.tx,o.ty-8,o.er*(.5+.5*(1-g)),g);glow(c,'#3fd6cc',o.tx,o.ty-8,o.er*1.3,g*.7)}
    if(b<.3)for(const e of enemies){if(!(e.hp>0)||Math.hypot(e.x-o.tx,e.y-o.ty)>o.er+(e.r||10))continue;glow(c,'#ffffff',e.x,e.y-(e.r||10)*.3,(e.r||10)*1.6,(1-b/.3)*.8)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// ===== 몬스터 스킬 연출 시안 3종 (위험 구역 예고 + 터지는 순간). 선과 테두리는 쓰지 않고 빛과 안개, 먼지로만 그림 =====
// SK.hzStyle: 0 차오르는 붉은 장판 / 1 끓어오르는 안개와 분출 / 2 떨어지는 불덩이
SK.hzStyle=SK.hzStyle??-1; // -1이면 스테이지 표(HZ_STAGE)를 따름. 0~5는 시안 확인용 강제 모양
const HZC={r:[255,34,62,'#ff2a4a','#ffbf8a'],o:[255,84,30,'#ff541e','#ffd9a0'],m:[255,61,176,'#ff3db0','#ffd0ee'],v:[255,61,176,'#ff3db0','#ffd0ee'],
 g:[70,230,90,'#46e65a','#e0ffb0'],t:[40,210,180,'#28d2b4','#c8fff0'],l:[170,235,50,'#aaeb32','#f4ffc0'],b:[70,170,255,'#4aa8ff','#cfeaff'],x:[190,110,255,'#be6eff','#d8ffc0'],
 p:[190,70,255,'#be46ff','#ecd0ff'],f:[255,122,30,'#ff7a1e','#ffe2a0'],y:[255,200,40,'#ffc828','#fff4c0'],w:[170,210,255,'#aad2ff','#ffffff'],
 i:[110,200,255,'#6ec8ff','#e8f8ff'],n:[60,90,255,'#3c5aff','#c0d0ff'],z:[215,190,255,'#d7beff','#ffffff']};
// 스테이지 20개의 몬스터 스킬: 챕터(5개씩)마다 계열을 정하고, 스테이지마다 모양(0~5)과 색을 달리함
// CH.01 붉은 이상 에너지 / CH.02 침식(독 안개, 물) / CH.03 불과 낙하 / CH.04 공허와 수정
// [스킬 묶음, 색]. 스테이지마다 새 스킬이 하나씩 등장(묶음의 맨 앞)하고, 뒤로 갈수록 앞 스테이지 스킬이 섞여 종류가 늘어남(1 → 2 → 2 → 3 → 5종).
// 보스가 공격할 때마다 묶음에서 무작위로 고르되 절반은 그 스테이지의 새 스킬.
// CH.01 0 장판 / 1 안개 분출 / 6 수렴 구체 / 13 낙하 파편 / 12 맥동 핵,  CH.02 7 끓는 웅덩이 / 8 포자 비 / 15 날벌레 떼 / 11 점액 방울 / 14 포자 꽃
// CH.03 5 화염 / 9 연쇄 분출 / 2 불덩이 낙하 / 17 혼불 / 16 화염 회오리,  CH.04 4 수정 가시 / 3 공허 구체 / 10 차원 와류 / 18 수정 꽃 / 19 별무리
const HZ_STAGE=[[[0],'r'],[[1,0],'o'],[[6,1],'r'],[[13,6,0],'o'],[[12,13,6,1,0],'m'], [[7],'g'],[[8,7],'t'],[[15,8],'l'],[[11,15,7],'b'],[[14,11,15,8,7],'x'], [[5],'p'],[[9,5],'f'],[[2,9],'y'],[[17,2,5],'w'],[[16,17,2,9,5],'o'], [[4],'i'],[[3,4],'n'],[[10,3],'m'],[[18,10,4],'r'],[[19,18,10,3,4],'z']];
// 테두리 없이 가장자리로 갈수록 스르륵 옅어지는 판
function sHzDisc(key){const C=HZC[key];return tex('hzD3_'+key,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.hypot(x,y);o[0]=C[0];o[1]=C[1];o[2]=C[2];const e=clamp((1-d)*3.4,0,1);o[3]=e*e*(3-2*e)*(.5+.22*d)*(.82+.36*(fbm(u*5,w*5,3)-.5))})}
function sHzRing(key){const C=HZC[key];return tex('hzR3_'+key,160,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.hypot(x,y);o[0]=C[0];o[1]=C[1];o[2]=C[2];const e=clamp((1-d)*6,0,1)*clamp((d-.46)*6,0,1);o[3]=e*e*(3-2*e)*.62*(.82+.36*(fbm(u*6,w*6,3)-.5))})}
function sHzLane(key){const C=HZC[key];return tex('hzL3_'+key,128,(u,w,o)=>{const y=Math.abs(w*2-1);o[0]=C[0];o[1]=C[1];o[2]=C[2];const e=clamp((1-y)*2.6,0,1),ends=clamp(u*8,0,1)*clamp((1-u)*8,0,1);o[3]=e*e*(3-2*e)*ends*.6*(.85+.3*(fbm(u*8,w*3,2)-.5))})}
function sHzCloud(key,ring){const C=HZC[key];return tex('hzC3_'+key+(ring?'r':''),176,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.hypot(x,y),n=fbm(u*3.2+4,w*3.2+9,4),f=fbm(u*7+1,w*7+3,3);let m=clamp((1-d)*3.2,0,1);if(ring)m*=clamp((d-.44)*5,0,1);const a=clamp((n-.34)*2.7,0,1)*(.7+.6*f)*m;o[0]=C[0]*(.6+.4*f);o[1]=C[1]+(150-C[1])*f*f*.6;o[2]=C[2]*(.75+.25*f);o[3]=a})}
function sHzPillar(key){const C=HZC[key];return tex('hzP5_'+key,128,(u,w,o)=>{const x=Math.abs(u*2-1),wob=(fbm(u*3+2,w*2.2,3)-.5)*.4,ax=x*(1+wob)/(.55+.45*w),core=Math.exp(-Math.pow(ax/.34,2)),halo=Math.exp(-Math.pow(ax/.8,2))*.55;const H=[parseInt(C[4].slice(1,3),16),parseInt(C[4].slice(3,5),16),parseInt(C[4].slice(5,7),16)];o[0]=C[0]+(H[0]-C[0])*core;o[1]=C[1]+(H[1]-C[1])*core;o[2]=C[2]+(H[2]-C[2])*core;o[3]=clamp((core+halo)*clamp(w*2.2,0,1)*clamp((1-w)*5,0,1),0,1)})}
const ST_HZK=key=>{const C=HZC[key];return sStreak('hzk_'+key,C[0],C[1],C[2],.35)};
function hzPts(o){if(o.pts)return o.pts;const P=[];if(o.hk==='line'){const dx=o.x2-o.x,dy=o.y2-o.y,L=Math.hypot(dx,dy)||1,n=Math.max(2,Math.ceil(L/(o.r*1.7)));for(let i=0;i<n;i++){const u=(i+.5)/n;P.push({x:o.x+dx*u,y:o.y+dy*u,r:o.r*1.2,dl:u*.1})}}else if(o.hk==='annulus'){const m=(o.r+o.inner)/2,w=(o.r-o.inner)/2;for(let i=0;i<8;i++){const a=i/8*TAU+.3;P.push({x:o.x+Math.cos(a)*m,y:o.y+Math.sin(a)*m,r:w*1.2,dl:0})}}else P.push({x:o.x,y:o.y,r:o.r,dl:0});return o.pts=P}
// 떨어지는 불덩이: 머리는 굵고 뒤로 갈수록 옅어지는 짧은 빛줄기
function hzOrb(c,x,y,r,k,key,sd){if(k<.28)return;const u=(k-.28)/.72,off=(1-u*u)*340,lean=.2*(sd%2?1:-1),ox=x+off*lean,oy=y-off,C=HZC[key],R=r*.4+7;c.globalCompositeOperation='lighter';const L=R*1.9,ang=Math.atan2(-1,lean),al=clamp(u*3,0,1);drawStreak(c,ST_HZK(key),ox+Math.cos(ang)*L*.75,oy+Math.sin(ang)*L*.75,ang,L,R*1.7,.7*al);glow(c,C[3],ox,oy,R*1.5,.85*al);glow(c,C[4],ox,oy,R*.75,.9*al)}
// 추가 3종: 3 공허 구체(검은 구체가 부풀다 터짐) / 4 수정 가시(붉은 수정이 땅에서 솟음) / 5 화염(불길이 일다 폭발)
function sHzShard(key){const C=HZC[key];return tex('hzShard3_'+key,96,(u,w,o)=>{const x=u*2-1,hw=(.1+.9*Math.pow(w,.85))*.82,ax=Math.abs(x);o[3]=0;if(ax>=hw)return;const tip=1-w,sh=x<0?.72:1,ed=clamp((hw-ax)*18,0,1);const q=tip*tip*.75;o[0]=(C[0]*.78+(255-C[0]*.78)*q)*sh;o[1]=(C[1]*.6+(255-C[1]*.6)*q)*sh;o[2]=(C[2]*.78+(255-C[2]*.78)*q)*sh;o[3]=ed*clamp((1-w)*5,0,1)*clamp(w*14,0,1)})}
function sHzFlame(key){const C=HZC[key];return tex('hzFlame3_'+key,96,(u,w,o)=>{const x=u*2-1+(fbm(u*2+3,w*3,2)-.5)*.5*(1-w),prof=Math.sin(Math.PI*Math.pow(w,.62))*.62*(.75+.5*fbm(u*4,w*4+2,2)),d=Math.abs(x)/Math.max(.001,prof);o[3]=0;if(d>=1)return;const core=Math.pow(1-d,1.4)*w;o[0]=C[0]+(255-C[0])*core;o[1]=C[1]+(250-C[1])*core;o[2]=C[2]+(225-C[2])*core*core;o[3]=clamp((1-d)*2.2,0,1)*clamp((1-w)*7,0,1)*clamp(w*5,0,1)})}
function hzShard(c,key,x,y,hh,tilt,al){if(hh<2||al<=.02)return;c.save();c.translate(x,y);c.rotate(tilt);c.globalAlpha=clamp(al,0,1);c.drawImage(sHzShard(key),-hh*.2,-hh,hh*.4,hh);c.restore()}
function hzFlame(c,key,x,y,hh,al){if(hh<2||al<=.02)return;c.globalAlpha=clamp(al,0,1);c.drawImage(sHzFlame(key),x-hh*.34,y-hh,hh*.68,hh)}
function sHzSpiral(key){const C=HZC[key];return tex('hzSp_'+key,160,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.hypot(x,y),a=Math.atan2(y,x),arm=.5+.5*Math.cos(3*a+9*d),q=arm*arm;o[0]=C[0]+(255-C[0])*q*.5;o[1]=C[1]+(255-C[1])*q*.5;o[2]=C[2]+(255-C[2])*q*.5;o[3]=q*clamp((1-d)*3,0,1)*clamp(d*4,0,1)*.85*(.8+.4*(fbm(u*5,w*5,2)))})}
function sHzBlob(key){const C=HZC[key];return tex('hzBl_'+key,96,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.hypot(x,y);o[3]=0;if(d>=1)return;const sh=1-d*.55,hl=Math.exp(-((x+.34)*(x+.34)+(y+.36)*(y+.36))/.045),rim=Math.pow(d,5)*.5;o[0]=Math.min(255,C[0]*.78*sh+255*hl+C[0]*rim);o[1]=Math.min(255,C[1]*.78*sh+255*hl+C[1]*rim);o[2]=Math.min(255,C[2]*.78*sh+255*hl+C[2]*rim);o[3]=clamp((1-d)*9,0,1)*.93})}
// 포물선으로 튀는 방울(선 없이 빛 알갱이로). big이면 떨어진 자리에 작은 웅덩이가 남음
function hzDrops(c,key,x,y,r,t,seed,n,big){const C=HZC[key],rd=srand(seed),g=r*24+300;for(let j=0;j<n;j++){const an=rd()*TAU,sp=r*(1.1+1.7*rd()),vz=(r*(5+3*rd())+90),Tf=2*vz/g,sz=(big?r*.13:r*.07)+2*(.6+.8*rd()),gx=x+Math.cos(an)*sp*Math.min(t,Tf),gy=y+Math.sin(an)*sp*Math.min(t,Tf)*.7;if(t<Tf){const hh=vz*t-g*t*t/2;c.globalCompositeOperation='source-over';soft(c,'#05020a',gx,gy,sz*1.6,.3);if(big)img(c,sHzBlob(key),gx,gy-hh,sz*1.3,.95);else{c.globalCompositeOperation='lighter';glow(c,C[3],gx,gy-hh,sz*2.2,.8);glow(c,C[4],gx,gy-hh,sz,.8)}}else if(big){const f=1-clamp((t-Tf)/.7,0,1);c.globalCompositeOperation='source-over';img(c,sHzDisc(key),gx,gy,sz*2.6,.75*f)}}c.globalCompositeOperation='source-over';c.globalAlpha=1}
function sHzRock(key){const C=HZC[key];return tex('hzRk2_'+key,64,(u,w,o)=>{const x=u*2-1,y=w*2-1,d=Math.pow(Math.abs(x*.95+y*.25),3.6)+Math.pow(Math.abs(y*.95-x*.25),3.6)+(fbm(u*3+1,w*3+5,3)-.5)*.5;o[3]=0;if(d>=1)return;const li=clamp(.5-(x+y)*.55,0,1),fc=(fbm(u*6,w*6,2)>.5?1:.82),g=(.35+1.5*li*li)*fc;o[0]=Math.min(255,44*g+C[0]*.05);o[1]=Math.min(255,42*g+C[1]*.04);o[2]=Math.min(255,54*g+C[2]*.05);o[3]=clamp((1-d)*10,0,1)})}
function hzPetal(c,spr,x,y,ang,len,wid,al,sy=.82){if(len<2||al<=.02)return;c.save();c.translate(x,y);c.scale(1,sy);c.rotate(ang+Math.PI/2);c.globalAlpha=clamp(al,0,1);c.drawImage(spr,-wid/2,-len,wid,len);c.restore()}
function hzDecor(c,h,O,k,st,T,key){const P=hzPts(O),rand=srand(h.fxSeed),C=HZC[key],col=C[3],hot=C[4];
 for(const s of P){
  if(st===3){const R=s.r*(.2+.5*ease(k))*(1+.04*Math.sin(T*12+s.x)),ly=s.y-s.r*.2;c.globalCompositeOperation='lighter';glow(c,col,s.x,ly,R*2.1,.4+.3*k);c.globalCompositeOperation='source-over';soft(c,'#020006',s.x,ly,R*1.3,1);soft(c,'#020006',s.x,ly,R*.95,1);if(Math.random()<.55*k){const a=rnd(0,TAU),d=s.r*1.1;part({kind:'mote',x:s.x+Math.cos(a)*d,y:ly+Math.sin(a)*d,vx:-Math.cos(a)*d*2.3,vy:-Math.sin(a)*d*2.3,life:.38,color:col,size:rnd(1.2,2.1),drag:.2})}}
  else if(st===4){c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*.7,.2+.3*k);c.globalCompositeOperation='source-over';const A=[];for(let i=0;i<6;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.72;A.push([s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8,(rand()-.5)*.8,s.r*(.4+.5*rand())*(.3+.7*k)*(1+.05*Math.sin(T*15+i))])}A.sort((p,q)=>p[1]-q[1]);for(const a of A)hzShard(c,key,a[0],a[1],a[3],a[2],.9)}
  else if(st===5){c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*(.7+.3*k),.3+.3*k);for(let i=0;i<6;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.75,ph=rand()*9,sz=.7+.6*rand();hzFlame(c,key,s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8,s.r*(.4+.6*k)*sz*(.75+.25*Math.sin(T*11+ph)),.85)}if(Math.random()<.5*k){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*s.r*.8;part({kind:'mote',x:s.x+Math.cos(a)*d,y:s.y+Math.sin(a)*d,vx:rnd(-12,12),vy:rnd(-130,-60),life:rnd(.4,.7),color:Math.random()<.5?hot:col,size:rnd(1.2,2),drag:.5})}}
  else if(st===6){/* 수렴 구체: 빛 구슬들이 둘레를 돌며 가운데로 모여듦 */c.globalCompositeOperation='lighter';const rr=s.r*(1.02-.9*ease(k)),sp=T*3.2+k*5,osz=s.r*.13+3;glow(c,col,s.x,s.y,s.r*(.25+.5*k),.25+.5*k);glow(c,hot,s.x,s.y,s.r*.3*k,.7*k);for(let i=0;i<5;i++){const a0=sp+i/5*TAU;for(let j=5;j>=0;j--){const a=a0-j*.11,g=1-j/6;glow(c,j?col:hot,s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr*.82,osz*(.6+.6*g)*(j?1.3:1),(j?.28:.95)*g)}}}
  else if(st===7){/* 끓는 웅덩이: 방울이 부풀다 터지기를 되풀이, 갈수록 많아짐 */c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*.9,.15+.2*k);c.globalCompositeOperation='source-over';const n=3+Math.round(6*k);for(let i=0;i<9;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.8,per=.42+.3*rand(),ph=rand();if(i>=n)continue;const cy=((T/per+ph)%1),bs=s.r*(.1+.14*rand())*Math.pow(cy,.6);img(c,sHzBlob(key),s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8-bs*.3,bs,cy>.9?(1-cy)*10*.9:.9);if(cy>.92&&Math.random()<.3)part({kind:'mote',x:s.x+Math.cos(a)*d,y:s.y+Math.sin(a)*d*.8,vx:rnd(-40,40),vy:rnd(-120,-50),life:.3,color:hot,size:1.6,drag:1})}}
  else if(st===8){/* 포자 비: 작은 포자가 구역 안으로 계속 떨어져 쌓임 */const n=4+Math.round(8*k);for(let i=0;i<12;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.85,per=.4+.25*rand(),ph=rand(),px=s.x+Math.cos(a)*d,py=s.y+Math.sin(a)*d*.8;if(i>=n)continue;const cy=((T/per+ph)%1),hh=(1-cy*cy)*150;c.globalCompositeOperation='source-over';soft(c,'#05020a',px,py,5+5*cy,.25*cy);c.globalCompositeOperation='lighter';glow(c,col,px+hh*.12,py-hh,5.5,.85);glow(c,col,px+hh*.12+1.6,py-hh-9,4,.4);glow(c,col,px+hh*.12+3,py-hh-17,3,.2);if(cy>.9)glow(c,hot,px,py,10,(1-cy)*8)}c.globalCompositeOperation='lighter';img(c,sHzCloud(key),s.x,s.y,s.r*.95,.15+.35*k,T*.3)}
  else if(st===9){/* 연쇄 분출: 땅 곳곳이 달아오르며 불씨가 튐 */c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.75,ph=rand()*7,pu=.5+.5*Math.sin(T*(7+3*rand())+ph),px=s.x+Math.cos(a)*d,py=s.y+Math.sin(a)*d*.8;glow(c,col,px,py,s.r*(.18+.2*k)*(.7+.5*pu),(.25+.5*k)*(.5+.5*pu));glow(c,hot,px,py,s.r*.09*(.5+k),.6*k*pu);if(i<2)hzFlame(c,key,px,py,s.r*(.25+.35*k)*(.7+.3*pu),.8);if(Math.random()<.06*k)part({kind:'spark',x:px,y:py,vx:rnd(-50,50),vy:rnd(-220,-90),life:rnd(.25,.45),color:hot,size:1.7,drag:2})}}
  else if(st===10){/* 차원 와류: 소용돌이가 점점 빨리 돌며 가운데가 검게 꺼짐 */c.globalCompositeOperation='lighter';const SP=sHzSpiral(key),ang=T*(1.5+5*k)+s.x*.01;img(c,SP,s.x,s.y,s.r*1.05,.35+.5*k,ang,.82);img(c,SP,s.x,s.y,s.r*.7,.3+.5*k,-ang*1.4,.82);c.globalCompositeOperation='source-over';soft(c,'#020006',s.x,s.y,s.r*(.2+.4*k),.95);if(Math.random()<.5*k){const a=rnd(0,TAU),d=s.r;part({kind:'mote',x:s.x+Math.cos(a)*d,y:s.y+Math.sin(a)*d*.8,vx:-Math.cos(a)*d*2-Math.sin(a)*d,vy:-Math.sin(a)*d*1.6+Math.cos(a)*d,life:.4,color:col,size:rnd(1.2,2),drag:.2})}}
  else if(st===11){/* 점액 방울: 큰 방울이 꿈틀대며 부풀어 오름 */c.globalCompositeOperation='source-over';const A=[];for(let i=0;i<4;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.6,ph=rand()*6;A.push([s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8,s.r*(.2+.16*rand())*(.35+.75*k)*(1+.07*Math.sin(T*9+ph)),ph])}A.sort((p,q)=>p[1]-q[1]);for(const b of A){soft(c,'#05020a',b[0],b[1]+b[2]*.5,b[2]*1.2,.4);const sq=1+.06*Math.sin(T*9+b[3]+1.5);c.save();c.translate(b[0],b[1]-b[2]*.55);c.scale(sq,1/sq);c.globalAlpha=.95;c.drawImage(sHzBlob(key),-b[2],-b[2],b[2]*2,b[2]*2);c.restore()}}
  else if(st===12){/* 맥동 핵: 붉은 핵이 심장처럼 뛰며 점점 빨라짐 */const b=(T*(1.4+2.6*k)+s.x*.01)%1,pu=Math.exp(-b*7)+.6*Math.exp(-Math.pow(b-.24,2)/.004),R=s.r*(.2+.14*k)*(1+.2*pu);c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y-R*.6,s.r*(.6+.5*pu),.25+.45*pu);c.globalCompositeOperation='source-over';soft(c,'#05020a',s.x,s.y,R*1.3,.45);img(c,sHzBlob(key),s.x,s.y-R*.7,R,.97);c.globalCompositeOperation='lighter';glow(c,hot,s.x,s.y-R*.7,R*.7,.5*pu)}
  else if(st===13){/* 낙하 파편: 그림자가 짙어지며 돌덩이들이 떨어져 내림 */const A=[];for(let i=0;i<5;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.65,dl=rand()*.25,sz=s.r*(.16+.16*rand()),rot=rand()*6,kk=clamp((k-dl)/(1-dl),0,1);A.push([s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8,sz,rot,kk])}A.sort((p,q)=>p[1]-q[1]);c.globalCompositeOperation='source-over';for(const b of A){soft(c,'#030108',b[0],b[1],b[2]*(.6+1.2*b[4]),.25+.4*b[4]);if(b[4]<=.02)continue;const hh=Math.pow(1-b[4],1.5)*320;img(c,sHzRock(key),b[0]+hh*.1,b[1]-hh-b[2]*.5,b[2],1,b[3]+T*2*(1-b[4]))}}
  else if(st===14){/* 포자 꽃: 꽃망울이 부풀며 꽃잎이 조금씩 벌어짐 */const FL=sHzFlame(key),n=7,len=s.r*(.28+.4*k),sw=.06*Math.sin(T*5+s.x);c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*.8,.15+.25*k);for(let i=0;i<n;i++)hzPetal(c,FL,s.x,s.y,i/n*TAU+sw+T*.25,len,len*.62,.85);c.globalCompositeOperation='source-over';const R=s.r*(.14+.12*k)*(1+.06*Math.sin(T*8));img(c,sHzBlob(key),s.x,s.y-R*.5,R,.97)}
  else if(st===15){/* 날벌레 떼: 구역 안을 어지럽게 날다가 가운데로 몰려듦 */const RR=s.r*(.95-.55*k),sp=1+1.6*k;c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*.5,.1+.25*k);for(let i=0;i<14;i++){const f1=2.2+2.5*rand(),f2=2.6+2.5*rand(),p1=rand()*7,p2=rand()*7,rr=RR*(.5+.5*rand()),px=s.x+Math.cos(T*f1*sp+p1)*rr,py=s.y+Math.sin(T*f2*sp+p2)*rr*.8;c.globalCompositeOperation='source-over';soft(c,'#05020a',px,py+7,5,.3);c.globalCompositeOperation='lighter';glow(c,col,px,py,6.5,.9);glow(c,hot,px,py,3,.9)}}
  else if(st===16){/* 화염 회오리: 불길이 감겨 돌며 점점 높이 솟음 */c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*(.6+.3*k),.3+.3*k);for(let j=0;j<10;j++){const hgt=j/9,ang=T*(5+5*k)+hgt*7+s.x*.02,rad=s.r*(.5-.28*hgt)*(.55+.45*k),px=s.x+Math.cos(ang)*rad,py=s.y-hgt*s.r*(.5+1.3*k)+Math.sin(ang)*rad*.3;hzFlame(c,key,px,py,s.r*(.55-.25*hgt)*(.6+.4*k),.8)}c.globalAlpha=1}
  else if(st===17){/* 혼불: 흔들리며 떠 있던 불덩이들이 가운데로 모여듦 */c.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const a=rand()*TAU,d=s.r*(.45+.45*rand())*(1-.8*ease(clamp((k-.55)/.45,0,1))),ph=rand()*7,px=s.x+Math.cos(a+T*.6)*d,py=s.y+Math.sin(a+T*.6)*d*.8-s.r*.25-Math.sin(T*3+ph)*5,R=s.r*.14+4;c.globalCompositeOperation='source-over';soft(c,'#05020a',px,py+s.r*.25+6,R*1.2,.3);c.globalCompositeOperation='lighter';hzFlame(c,key,px,py+R*.4,R*3.2*(.85+.15*Math.sin(T*12+ph)),.75);c.globalAlpha=1;glow(c,col,px,py,R*2.2,.6);glow(c,hot,px,py,R,.95)}}
  else if(st===18){/* 수정 꽃: 수정이 꽃처럼 바닥에서 사방으로 자라남 */const SH=sHzShard(key),n=6,len=s.r*(.2+.72*k);c.globalCompositeOperation='lighter';glow(c,col,s.x,s.y,s.r*.7,.2+.3*k);c.globalCompositeOperation='source-over';for(let i=0;i<n;i++){const l2=len*(.7+.5*rand());hzPetal(c,SH,s.x,s.y,i/n*TAU+.2,l2,l2*.62,.92)}c.globalCompositeOperation='lighter';glow(c,hot,s.x,s.y,s.r*.2,.5+.4*k)}
  else if(st===19){/* 별무리: 별이 하나둘 켜지며 성운이 짙어짐 */c.globalCompositeOperation='lighter';img(c,sHzCloud(key),s.x,s.y,s.r,.12+.35*k,T*.25);const n=3+Math.round(8*k);for(let i=0;i<11;i++){const a=rand()*TAU,d=Math.sqrt(rand())*s.r*.85,ph=rand()*7;if(i>=n)continue;const tw=.5+.5*Math.sin(T*8+ph),px=s.x+Math.cos(a)*d,py=s.y+Math.sin(a)*d*.8;glow(c,col,px,py,6+9*tw,.5+.3*tw);glow(c,'#ffffff',px,py,2.5+3*tw,.95)}}
 }c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const HZ_DEFKEY=['r','r','r','m','r','f','r','g','g','f','m','g','r','o','x','l','f','w','r','z'];
// 2026-12-07: 지역 위험 지대(env)는 보스 공격과 헷갈리지 않게 종류마다 고정 모양과 색
const HZ_ENV={water:[7,'b'],ice:[4,'i'],curse:[10,'p'],fire:[5,'f'],fall:[13,'o'],pressure:[7,'t'],rift:[10,'n']},HZ_ENV_LAB={water:'감속 수역',ice:'빙결 지대',curse:'저주 폭발',fire:'화염 지대',fall:'낙하 범위',pressure:'압력 충격파',rift:'공간 균열'};
function hzPick(h){if(h.fxSt!==undefined)return h.fxSt;let st,key;if(h.env&&HZ_ENV[h.env]&&!(SK.hzStyle>=0)){h.fxSeed=(Math.random()*1e9)|0;h.fxKey=HZ_ENV[h.env][1];return h.fxSt=HZ_ENV[h.env][0]}if(SK.hzStyle>=0){st=SK.hzStyle|0;key=SK.hzKey||HZ_DEFKEY[st]||'r'}else{const si=SK.hzStage??(typeof stageIndex==='number'?stageIndex:0),e=HZ_STAGE[((si%HZ_STAGE.length)+HZ_STAGE.length)%HZ_STAGE.length],set=e[0];key=e[1];if(h.owner&&h.group!==undefined){h.owner.fxSeed??=(Math.random()*997)|0;st=hsh(h.group*3+1,h.owner.fxSeed)<.5?set[0]:set[Math.floor(hsh(h.group*7+5,h.owner.fxSeed)*set.length)%set.length]}else st=Math.random()<.5?set[0]:set[(Math.random()*set.length)|0];if(h.slowZone){if(key==='i')st=4;else{key='b';st=7}}}h.fxSeed=(Math.random()*1e9)|0;h.fxKey=key;return h.fxSt=st}
// 지역 위험 지대 시인성: 터지는 순간까지 안쪽에서 바깥으로 차오르는 빛(테두리 없음) + 위에 이름표
function hzEnvCue(c,h,k,key){const C=HZC[key],e=k*k*(3-2*k);c.save();c.globalCompositeOperation='lighter';
 if(h.kind==='annulus'){const w=h.r-h.inner,R=h.inner+w*e;band(c,h.x,h.y,R,w*.55,C[3],.35+.35*e)}
 else{img(c,sHzDisc(key),h.x,h.y,h.r*Math.max(.08,e),.38+.42*e);glow(c,C[4],h.x,h.y,h.r*.5*e,.25*e)}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function hzEnvLabel(c,h,k,key){const lab=HZ_ENV_LAB[h.env];if(!lab||h.noLab)return;const z=typeof cameraZoom==='number'&&cameraZoom>0?cameraZoom:1,C=HZC[key],al=clamp(k*6,0,1)*(k>.92?clamp((1-k)/.08,0,1):1);if(al<=.02)return;
 c.save();c.globalAlpha=al;c.font='800 '+(14/z)+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='bottom';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=6/z;c.fillStyle=C[4];c.fillText(lab,h.x,h.y-h.r-8/z);c.restore()}
SK.hazard=(c,h)=>{if(SK.layerUnder&&!SK.hzNow)return;  // 보스 예고는 스킬 연출 위에서 한 번만 그림
const k=clamp(1-h.t/h.max,0,1),st=hzPick(h),key=h.fxKey,C=HZC[key],col=C[3],hot=C[4],kind=h.kind||'circle',T=SK.clock,pul=.9+.1*Math.sin(T*9+h.x*.05),late=clamp((k-.8)/.2,0,1),sd=((h.x*7+h.y*13)|0)&255,mote=(x,y)=>part({kind:'mote',x,y,vx:rnd(-10,10),vy:rnd(-100,-45),life:rnd(.4,.75),color:Math.random()<.3?hot:col,size:rnd(1.3,2.2),drag:.6});
 if(st>=3){const O=(h.track||!h.fxO)?(h.fxO={hk:kind,x:h.x,y:h.y,r:h.r,x2:h.x2,y2:h.y2,inner:h.inner}):h.fxO;c.save();c.globalCompositeOperation='source-over';
  if(kind==='line'){const dx=h.x2-h.x,dy=h.y2-h.y,L=Math.hypot(dx,dy)||1,W=L+2*h.r,HH=h.r*1.25,LN=sHzLane(key);c.translate(h.x,h.y);c.rotate(Math.atan2(dy,dx));c.globalAlpha=.42;c.drawImage(sSoft('#08020a'),-h.r*1.5,-HH*1.3,W+h.r,HH*2.6);c.globalAlpha=.55*pul;c.drawImage(LN,-h.r,-HH,W,HH*2);if(late>0){c.globalCompositeOperation='lighter';c.globalAlpha=.6*late;c.drawImage(LN,-h.r,-HH,W,HH*2)}}
  else if(kind==='annulus'){const w=h.r-h.inner;band(c,h.x,h.y,h.r+w*.25,w*1.5,'#08020a',.5,.6);img(c,sHzRing(key),h.x,h.y,h.r,.6*pul);if(late>0){c.globalCompositeOperation='lighter';img(c,sHzRing(key),h.x,h.y,h.r,.6*late)}}
  else{soft(c,'#08020a',h.x,h.y,h.r*1.3,.5);img(c,sHzDisc(key),h.x,h.y,h.r,.6*pul);if(late>0){c.globalCompositeOperation='lighter';img(c,sHzDisc(key),h.x,h.y,h.r,.5*late)}}
  c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';if(h.env)hzEnvCue(c,h,k,key);hzDecor(c,h,O,k,st,T,key);if(h.env)hzEnvLabel(c,h,k,key);return}
 c.save();c.globalCompositeOperation='source-over';
 if(kind==='line'){const dx=h.x2-h.x,dy=h.y2-h.y,L=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx),LN=sHzLane(key),W=L+2*h.r,HH=h.r*1.25;
  c.save();c.translate(h.x,h.y);c.rotate(ang);
  c.globalAlpha=.42;c.drawImage(sSoft('#08020a'),-h.r*1.5,-HH*1.3,W+h.r,HH*2.6);
  c.globalAlpha=(st===0?.75:.55)*pul;c.drawImage(LN,-h.r,-HH,W,HH*2);c.globalCompositeOperation='lighter';
  if(st===0){c.globalAlpha=.8;c.drawImage(LN,0,0,128*k,128,-h.r,-HH,W*k,HH*2);glow(c,hot,W*k-h.r,0,h.r*1.1,.5)}
  else if(st===1){c.globalAlpha=.3+.5*k;c.drawImage(sHzCloud(key),-h.r,-HH,W,HH*2)}
  else{const hx=L*ease(k);glow(c,col,hx,0,h.r*1.7,.5+.3*k);glow(c,hot,hx,0,h.r*.8,.7*k)}
  if(late>0){c.globalAlpha=.6*late;c.drawImage(LN,-h.r,-HH,W,HH*2)}
  c.restore();
  if(st===1&&Math.random()<.6*k){const u=Math.random(),v=(Math.random()-.5)*h.r*1.4;mote(h.x+dx*u-dy/L*v,h.y+dy*u+dx/L*v)}
 }else if(kind==='annulus'){const w=h.r-h.inner,RG=sHzRing(key),m=(h.r+h.inner)/2;
  band(c,h.x,h.y,h.r+w*.25,w*1.5,'#08020a',.5,.6);
  img(c,RG,h.x,h.y,h.r,(st===0?.85:.6)*pul);c.globalCompositeOperation='lighter';
  if(st===0){band(c,h.x,h.y,h.inner+w*ease(k),w*ease(k)+2,col,.5,.5);img(c,RG,h.x,h.y,h.r,.35*k)}
  else if(st===1){const CL=sHzCloud(key,1);img(c,CL,h.x,h.y,h.r*1.02,.35+.5*k,T*.5+sd);img(c,CL,h.x,h.y,h.r*1.02,.25+.4*k,-T*.8+sd*2);if(Math.random()<.8*k){const a=rnd(0,TAU),d=h.inner+Math.random()*w;mote(h.x+Math.cos(a)*d,h.y+Math.sin(a)*d)}}
  else{img(c,RG,h.x,h.y,h.r,.3*k);for(let i=0;i<8;i++){const a=i/8*TAU+.3;hzOrb(c,h.x+Math.cos(a)*m,h.y+Math.sin(a)*m,w*.6,k,key,i)}}
  if(late>0){c.globalCompositeOperation='lighter';img(c,RG,h.x,h.y,h.r,.6*late)}
 }else{const D=sHzDisc(key);
  soft(c,'#08020a',h.x,h.y,h.r*1.3,.5);
  img(c,D,h.x,h.y,h.r,(st===0?.85:.6)*pul);c.globalCompositeOperation='lighter';
  if(st===0){const rr=h.r*ease(k);img(c,D,h.x,h.y,rr,.85);glow(c,hot,h.x,h.y,rr*.55,.35+.25*k)}
  else if(st===1){const CL=sHzCloud(key);img(c,CL,h.x,h.y,h.r*1.04,.35+.5*k,T*.7+sd);img(c,CL,h.x,h.y,h.r*.82,.3+.45*k,-T*1.1+sd*2);glow(c,hot,h.x,h.y,h.r*.5*(.5+.5*k),.2+.5*k);if(Math.random()<.7*k){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*h.r*.9;mote(h.x+Math.cos(a)*d,h.y+Math.sin(a)*d)}}
  else{glow(c,col,h.x,h.y,h.r*(.35+.5*k),.3+.4*k);hzOrb(c,h.x,h.y,h.r,k,key,sd)}
  if(late>0){c.globalCompositeOperation='lighter';img(c,D,h.x,h.y,h.r,.5*late);glow(c,hot,h.x,h.y,h.r*.9,.35*late)}
 }
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
SK.hzHit=h=>{const st=hzPick(h);add({k:'mhit',x:h.x,y:h.y,r:h.r,x2:h.x2,y2:h.y2,hk:h.kind||'circle',inner:h.inner,st,key:h.fxKey,dur:st===9||st===11||st===12||st===17?1.35:st>=3?1.1:.95})};
R0.mhit=(c,o,q,age)=>{const P=hzPts(o),C=HZC[o.key];for(const s of P){const a=age-s.dl;if(a<0)continue;const u=clamp(a/(o.dur-s.dl),0,1),f=1-u;soft(c,'#07020a',s.x,s.y,s.r*1.35,.6*f);c.globalCompositeOperation='lighter';glow(c,C[3],s.x,s.y,s.r*.9,.45*f);glow(c,C[4],s.x,s.y,s.r*.45,.3*f*(.7+.3*Math.sin(age*18+s.x)));glow(c,C[3],s.x,s.y,s.r*(1.1+1.1*ease(Math.min(1,u*1.6))),.32*f*f);c.globalCompositeOperation='source-over'}c.globalAlpha=1};
R.mhit=(c,o,q,age)=>{const P=hzPts(o),C=HZC[o.key];
 if(!o.kit){const rand=srand(o.seed);o.kit=P.map(s=>({pf:mkPuffs(rand,o.st===2?11:8,s.r,{d0:.25,d1:1.2,r:.32}),on:0}))}
 if(o.hk==='line'){const dx=o.x2-o.x,dy=o.y2-o.y,L=Math.hypot(dx,dy)||1,f=clamp(1-age/.3,0,1);if(f>0)drawStreak(c,ST_HZK(o.key),(o.x+o.x2)/2,(o.y+o.y2)/2,Math.atan2(dy,dx),L*.62,o.r*1.7,.85*f,clamp(age/.08,0,1))}
 P.forEach((s,i)=>{const a=age-s.dl;if(a<0)return;const K=o.kit[i],u=clamp(a/(o.dur-s.dl),0,1);
  if(!K.on){K.on=1;sparks(s.x,s.y,C[3],o.st===2?16:10,s.r*4.6,{life:1.4,size:2});sparks(s.x,s.y,C[4],5,s.r*3,{life:1.1});for(let j=0;j<(o.st===1?9:5);j++)part({kind:'mote',x:s.x+rnd(-.6,.6)*s.r,y:s.y,vx:rnd(-30,30),vy:rnd(-280,-110),life:rnd(.45,.9),color:Math.random()<.4?C[4]:C[3],size:rnd(1.5,2.8),drag:1.2})}
  if(o.st===3){const g=1-u;for(let j=0;j<6;j++){const an=j/6*TAU+i,dd=s.r*(.3+1.1*ease(u));soft(c,'#040008',s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.8-s.r*.2,s.r*(.5+.5*u),.75*g)}if(a<.1){const R=s.r*.7*(1-a/.1);soft(c,'#020006',s.x,s.y-s.r*.2,R*1.3,1)}}
  else snowDust(c,s.x,s.y,K.pf,u,1.6,12,o.st===5||o.st===7||o.st===11||o.st===8?.3:.6,sDust,'source-over');
  if(o.st===7||o.st===11)hzDrops(c,o.key,s.x,s.y,s.r,a,o.seed+i*13,o.st===11?7:11,o.st===11);
  if(o.st===10){if(a<.14){const q=1-a/.14;c.globalCompositeOperation='lighter';img(c,sHzSpiral(o.key),s.x,s.y,s.r*1.05*q,.9,a*40,.82);c.globalCompositeOperation='source-over'}soft(c,'#020006',s.x,s.y,s.r*.6*(1-clamp(a/.3,0,1)),.95)}
  if(o.st===4){const rd=srand(o.seed+i*31),A=[],grow=easeOutBack(Math.min(1,a/.13)),al=a<.5?1:clamp(1-(a-.5)/.35,0,1);for(let j=0;j<8;j++){const an=rd()*TAU,dd=Math.sqrt(rd())*s.r*.8;A.push([s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.8,(rd()-.5)*1.0,s.r*(.9+1.0*rd())*grow])}A.sort((p,q)=>p[1]-q[1]);for(const t of A)hzShard(c,o.key,t[0],t[1],t[3],t[2],al)}
  c.globalCompositeOperation='lighter';
  if(o.st===5){const rd=srand(o.seed+i*17),g=Math.pow(1-clamp(a/.6,0,1),1.4),up=ease(Math.min(1,a/.16));for(let j=0;j<9;j++){const an=rd()*TAU,dd=Math.sqrt(rd())*s.r*.9;hzFlame(c,o.key,s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.8,s.r*(1.3+1.3*rd())*up,.72*g)}c.globalAlpha=1}
  glow(c,C[3],s.x,s.y,s.r*1.5,.3*(1-u));
  {const pb=(o.key==='w'||o.key==='z'||o.key==='i')?.55:1;glow(c,'#ffffff',s.x,s.y,s.r*1.0,.95*pb*clamp(1-a/.12,0,1));glow(c,C[4],s.x,s.y,s.r*1.6,.9*pb*clamp(1-a/.22,0,1));glow(c,C[3],s.x,s.y,s.r*2.3,.6*pb*clamp(1-a/.4,0,1))}
  if(o.st===0){const v=clamp(a/.3,0,1);img(c,sHzDisc(o.key),s.x,s.y,s.r*(1+.4*ease(v)),.9*(1-v))}
  if(o.st===1){const v=clamp(a/.5,0,1),hh=s.r*3.1*easeOutBack(Math.min(1,v*2.4));c.globalAlpha=(1-v)*(1-v);c.drawImage(sHzPillar(o.key),s.x-s.r*1.05,s.y-hh,s.r*2.1,hh);c.globalAlpha=1}
  if(o.st===6){const v=clamp(a/.4,0,1);img(c,sHzDisc(o.key),s.x,s.y,s.r*(.4+1.2*ease(v)),.9*(1-v));for(let j=0;j<6;j++){const an=j/6*TAU+i,dd=s.r*(.2+1.7*ease(v));glow(c,C[3],s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.82,(s.r*.16+3)*(1-v*.5),.9*(1-v));glow(c,C[4],s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.82,(s.r*.08+2),.9*(1-v))}}
  if(o.st===7){const v=clamp(a/.45,0,1),hh=s.r*2.0*easeOutBack(Math.min(1,v*2.2));c.globalAlpha=(1-v);c.drawImage(sHzPillar(o.key),s.x-s.r*.8,s.y-hh,s.r*1.6,hh);c.globalAlpha=1;c.globalCompositeOperation='source-over';img(c,sHzDisc(o.key),s.x,s.y,s.r*(1+.25*u),.6*(1-u));c.globalCompositeOperation='lighter'}
  if(o.st===8){const CL=sHzCloud(o.key),v=clamp(a/.9,0,1),up=s.r*.9*ease(v);img(c,CL,s.x,s.y-up,s.r*(.7+1.0*ease(v)),.95*(1-v),a*.8+i);img(c,CL,s.x,s.y-up*.5,s.r*(.9+.7*ease(v)),.7*(1-v),-a*.6+i*2);img(c,CL,s.x,s.y-up*1.5,s.r*(.5+.6*ease(v)),.8*(1-v),a*1.2)}
  if(o.st===9){const rd=srand(o.seed+i*7);for(let j=0;j<4;j++){const an=rd()*TAU,dd=Math.sqrt(rd())*s.r*.7,px=s.x+Math.cos(an)*dd,py=s.y+Math.sin(an)*dd*.8,b=a-j*.12-.02;if(b<0)continue;const v=clamp(b/.42,0,1),hh=s.r*(1.3+.8*rd())*easeOutBack(Math.min(1,v*2.4));glow(c,'#ffffff',px,py,s.r*.6,.9*clamp(1-b/.1,0,1));glow(c,C[3],px,py,s.r*1.1,.6*(1-v));c.globalAlpha=(1-v)*(1-v);c.drawImage(sHzPillar(o.key),px-s.r*.75,py-hh,s.r*1.5,hh);c.globalAlpha=1;hzFlame(c,o.key,px,py,s.r*1.3*(1-v*.6),.85*(1-v));c.globalAlpha=1}}
  if(o.st===10&&a>.1){const b=a-.1,v=clamp(b/.55,0,1),SP=sHzSpiral(o.key);img(c,SP,s.x,s.y,s.r*(.3+1.5*ease(v)),.95*(1-v),-b*9+i,.82);img(c,SP,s.x,s.y,s.r*(.2+1.0*ease(v)),.8*(1-v),b*13+i*2,.82);img(c,sHzDisc(o.key),s.x,s.y,s.r*(.5+.9*ease(v)),.6*(1-v));glow(c,'#ffffff',s.x,s.y,s.r*1.3,.9*clamp(1-b/.15,0,1));if(!K.sp&&b>0){K.sp=1;for(let j=0;j<10;j++){const an=rnd(0,TAU),sp=s.r*rnd(2,4.5);part({kind:'mote',x:s.x,y:s.y,vx:Math.cos(an)*sp-Math.sin(an)*sp*.6,vy:Math.sin(an)*sp*.8+Math.cos(an)*sp*.6,life:rnd(.35,.6),color:Math.random()<.4?C[4]:C[3],size:rnd(1.6,2.8),drag:2.2})}}}
  if(o.st===12){const v=clamp(a/.4,0,1);img(c,sHzDisc(o.key),s.x,s.y,s.r*(.5+1.1*ease(v)),.9*(1-v));c.globalCompositeOperation='source-over';hzDrops(c,o.key,s.x,s.y,s.r,a,o.seed+i*5,8,true);c.globalCompositeOperation='lighter'}
  if(o.st===13){const rd=srand(o.seed+i*3),g=s.r*24+300;c.globalCompositeOperation='source-over';for(let j=0;j<7;j++){const an=rd()*TAU,sp=s.r*(1+1.6*rd()),vz=s.r*(4+3*rd())+80,Tf=2*vz/g,sz=s.r*(.07+.08*rd())+2,t=Math.min(a,Tf),hh=Math.max(0,vz*t-g*t*t/2),al=a<Tf?1:1-clamp((a-Tf)/.5,0,1);img(c,sHzRock(o.key),s.x+Math.cos(an)*sp*t,s.y+Math.sin(an)*sp*t*.7-hh,sz,al,a*8+j)}c.globalCompositeOperation='lighter'}
  if(o.st===14){const FL=sHzFlame(o.key),v=clamp(a/.75,0,1),len=s.r*(.6+.95*easeOutBack(Math.min(1,a/.18)));for(let j=0;j<9;j++)hzPetal(c,FL,s.x,s.y,j/9*TAU+a*.6,len,len*.6,.95*(1-v));img(c,sHzCloud(o.key),s.x,s.y-s.r*.3*v,s.r*(.6+.8*v),.6*(1-v),a);if(!K.sp){K.sp=1;for(let j=0;j<10;j++)part({kind:'mote',x:s.x+rnd(-.5,.5)*s.r,y:s.y+rnd(-.4,.4)*s.r,vx:rnd(-30,30),vy:rnd(-150,-50),life:rnd(.5,.9),color:Math.random()<.5?C[4]:C[3],size:rnd(1.4,2.4),drag:.8})}}
  if(o.st===15){const rd=srand(o.seed+i*9),v=clamp(a/.5,0,1);for(let j=0;j<14;j++){const an=rd()*TAU,dd=s.r*(.2+2.4*rd())*ease(v),px=s.x+Math.cos(an)*dd,py=s.y+Math.sin(an)*dd*.8-40*v*rd();glow(c,C[3],px,py,7,.9*(1-v));glow(c,C[4],px,py,3,.9*(1-v))}img(c,sHzCloud(o.key),s.x,s.y,s.r*(.5+.7*v),.5*(1-v),a)}
  if(o.st===16){const v=clamp(a/.7,0,1),g=Math.pow(1-v,1.3);for(let j=0;j<14;j++){const hgt=j/13,ang=a*14+hgt*8+i,rad=s.r*(.35+.55*hgt)*(.6+.6*ease(v)),px=s.x+Math.cos(ang)*rad,py=s.y-hgt*s.r*3.1*ease(Math.min(1,a/.2))+Math.sin(ang)*rad*.3;hzFlame(c,o.key,px,py,s.r*(.9-.3*hgt),.85*g)}c.globalAlpha=1}
  if(o.st===17){const rd=srand(o.seed+i*11),v=clamp(a/1.0,0,1);for(let j=0;j<6;j++){const ox=(rd()-.5)*s.r*1.4,sp=.7+.6*rd(),ph=rd()*7,px=s.x+ox+Math.sin(a*5+ph)*8,py=s.y-s.r*(.2+2.2*v*sp),R=s.r*.12+4;hzFlame(c,o.key,px,py+R,R*3*(1-v*.5),.42*(1-v));c.globalAlpha=1;glow(c,C[3],px,py,R*2,.7*(1-v));glow(c,C[4],px,py,R*.9,.9*(1-v))}img(c,sHzCloud(o.key),s.x,s.y,s.r*(.6+.6*v),.45*(1-v),a*.6)}
  if(o.st===18){const SH=sHzShard(o.key),rd=srand(o.seed+i*13),v=clamp((a-.22)/.5,0,1),len=s.r*1.25*easeOutBack(Math.min(1,a/.12));c.globalCompositeOperation='source-over';if(a<.3)for(let j=0;j<6;j++){const l2=len*(.7+.5*rd());hzPetal(c,SH,s.x,s.y,j/6*TAU+.2,l2,l2*.62,a<.22?1:1-(a-.22)/.08)}if(a>=.2){const t=a-.2,g=s.r*20+260;for(let j=0;j<10;j++){const an=rd()*TAU,sp=s.r*(1.4+1.8*rd()),vz=s.r*(3+3*rd())+70,Tf=2*vz/g,tt=Math.min(t,Tf),hh=Math.max(0,vz*tt-g*tt*tt/2),sz=s.r*(.22+.2*rd());hzShard(c,o.key,s.x+Math.cos(an)*sp*tt,s.y+Math.sin(an)*sp*tt*.7-hh,sz,t*9+j,(1-v))}}c.globalCompositeOperation='lighter'}
  if(o.st===19){const v=clamp(a/.8,0,1),CL=sHzCloud(o.key);img(c,CL,s.x,s.y,s.r*(.5+1.2*ease(v)),.6*(1-v),a*1.2+i);img(c,CL,s.x,s.y,s.r*(.3+.9*ease(v)),.45*(1-v),-a*1.6);glow(c,'#ffffff',s.x,s.y,s.r*(1.0+.4*v),.7*clamp(1-a/.18,0,1));for(let j=0;j<10;j++){const an=j/10*TAU+i,dd=s.r*(.3+1.6*ease(v)),tw=.5+.5*Math.sin(a*22+j);glow(c,C[3],s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.8,5+8*tw,.8*(1-v));glow(c,'#ffffff',s.x+Math.cos(an)*dd,s.y+Math.sin(an)*dd*.8,2+3*tw,.95*(1-v))}}
  if(o.st===2){const v=clamp(a/.35,0,1);c.globalAlpha=(1-v);const hh=s.r*1.5*ease(v);c.drawImage(sHzPillar(o.key),s.x-s.r*1.1,s.y-hh,s.r*2.2,hh);c.globalAlpha=1}
  c.globalCompositeOperation='source-over'});
 c.globalAlpha=1};
// 시안 확인용: 고른 스테이지의 실제 보스 공격을 한 번 쏘게 함(n번째 공격, ph는 2페이즈)
SK.labBoss=(si,n=1,ph=false)=>{try{const keep=stageIndex;stageIndex=si;SK.hzStage=si;SK.hzStyle=-1;const b={x:p.x-80,y:p.y-230,hp:1,maxHp:1,pattern:Math.min(4,si%5),attackCount:n-1,phase2:ph,final:false,r:30};hazards.length=0;try{bossPattern(b)}finally{stageIndex=keep}return b.attackLabel}catch(e){console.warn(e)}};
// 시안 확인용: 보스 패턴 모양 그대로 위험 구역을 깔아 봄(피해 0)
SK.labHazard=t=>{try{const x=p.x,y=p.y,H=(a,b,r,d,e)=>hazard(a,b,r,1.15+(d||0),0,e||{});
 if(t==='dash'){H(x-150,y-210,27,0,{kind:'line',x2:x+70,y2:y+150})}
 else if(t==='cross'){H(x,y-10,48);for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;H(x+Math.cos(a)*105,y-10+Math.sin(a)*105,41,.35)}}
 else if(t==='armor'){H(x-40,y-170,135);H(x,y,52,.4)}
 else if(t==='ring'){H(x,y,150,.2,{kind:'annulus',inner:72});H(x,y,52,.95)}
 else if(t==='ice'){H(x,y,60,.45,{slowZone:true})}
 else{H(x,y,68);H(x+100,y-30,48,.45);H(x-100,y+30,48,.8)}}catch(e){console.warn(e)}};
// 그림 미리 굽기: 스킬을 처음 쓸 때 그림을 굽느라 화면이 멈칫하던 것(최대 0.05초)을 없애려고, 한가할 때 하나씩 미리 구워 둔다
SK.lod=0;setTimeout(()=>{const L=[()=>ST_V(),()=>ST_W(),()=>ST_S(),()=>ST_G(),()=>ST_T(),()=>ST_E(),()=>SR_G(),()=>SR_T(),()=>SR_E(),()=>SR_TS(),()=>sPillarJ(),()=>sHaloR(),()=>sCrown(),()=>sVFlame(),()=>sHoly(),()=>sRift(),()=>sDust,()=>sSnow];let i=0;const step=()=>{if(i>=L.length)return;try{L[i++]()}catch(e){}setTimeout(step,140)};step()},3500);
SK.R=R;SK.R0=R0;// 성능 측정용으로 그리기 함수 표를 내보냄
// 조준선(정밀 사격 조준 저격 시안용): 가늘게 깜빡이는 선과 표적 위 조준 표식

/* ---------- 융합 스킬(2026-12-06): 두 재료 스킬의 진화 연출을 한 장면으로 엮음 ----------
   게임이 한 번 쏠 때 부르는 effect 묶음을 모아(FQ) 다음 갱신에서 FU[id]가 한 장면으로 그림.
   원칙: 선(실선 고리, 테두리) 없이 빛, 연기, 입자로. 융합은 진화보다 크게, 각성은 그보다 조금 더. 흔들림은 약하게. */
const FQ=new Map(),FU={};
const fuAdd=(o)=>add({...o,t:o.t||3});
const fuNear=(x,y,R,n)=>enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<R+(e.r||10)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
const fuLine=(x1,y1,x2,y2,w,n)=>{const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1;return enemies.filter(e=>{if(!(e.hp>0))return false;const t=clamp(((e.x-x1)*dx+(e.y-y1)*dy)/L2,0,1);return Math.hypot(e.x-(x1+dx*t),e.y-(y1+dy*t))<w+(e.r||10)}).slice(0,n)};
const fuShake=v=>{shake=Math.max(shake,v)};
// 레일건(정밀 사격+연쇄 번개): 총구에 전기가 모였다가(0.14초) 굵은 전류 줄기와 저격 예광탄이 한 번에 꿰뚫고, 맞은 적마다 작은 벼락
FU.rail=(q,s)=>{const b=q.find(c=>c.kind==='beam')||q[0],x=b.x,y=b.y,x2=b.x2??b.x,y2=b.y2??b.y,K=s.awake?1.15:1;
  fuAdd({k:'surge',x,y,x2,y2,r:44*K,dur:.78,color:'#e9f6ff'});
  fuAdd({k:'shot',x,y,x2,y2,kind:'snipe',muz:true,r:20,dur:.62,delay:.14,color:s.col});
  fuLine(x,y,x2,y2,26,s.awake?6:4).forEach((e,i)=>fuAdd({k:'thunder',x:e.x,y:e.y,r:34*K,dur:.4,mini:true,delay:.18+i*.04,color:'#e9f6ff'}));
  hitStopFx(s.awake?40:30);fuShake(1)};
// 바스티온(방패 충격+반향 파동): 방패를 내리찍어 빛의 성역이 깔리고, 그 위로 잔향이 세 번 울려 퍼짐
FU.bulwark=(q,s)=>{const c=q[0],K=s.awake?1.15:1;
  fuAdd({k:'sanct',x:c.x,y:c.y,r:c.r*.72*K,T:.8,dur:1.3,color:'#b1c6d7'});
  fuAdd({k:'elinger',x:c.x,y:c.y,r:c.r*K,dur:1.7,delay:.12,color:'#aab4ff'})};
// 파이로클라스트(화염방사+중력구체): 검은 중력 구체가 적을 빨아들인 뒤 그 자리에서 불기둥처럼 터지고 바닥이 끓어오름
FU.furnace=(q,s)=>{const c=q[0],K=s.awake?1.15:1;
  fuAdd({k:'singular',x:c.x,y:c.y,r:c.r*.5*K,dur:.75,color:'#e6a1ff'});
  fuAdd({k:'fireblast',x:c.x,y:c.y,r:c.r*.5*K,big:true,dur:1.2,delay:.42,color:'#ff8749'});
  fuAdd({k:'burn',x:c.x,y:c.y,r:c.r*.6*K,dur:1.8,delay:.5,color:'#ff8749'});
  setTimeout(()=>{fuShake(1);hitStopFx(30)},420)};
// 생추어리(광휘 파동+탐지 파동): 빛의 물결이 세 겹으로 번지고, 탐지 파면이 뒤따라 적을 붙잡아 느리게 함
FU.sanctum=(q,s)=>{const c=q[0],K=s.awake?1.15:1;
  fuAdd({k:'hwave',x:c.x,y:c.y,r:c.r*.95*K,dur:1.3,color:'#e7d89d'});
  fuAdd({k:'swide',x:c.x,y:c.y,r:c.r*.85*K,tv:.5,dur:1.4,delay:.08,color:'#7bdfd9'})};
// 텀블러(닻 강타+파쇄 강타): 땅이 깨져 파이고 돌 파편이 튀는 동시에 물결이 두 번 밀려 나가 적을 밀어냄
FU.quake=(q,s)=>{const c=q[0],K=s.awake?1.15:1;
  fuAdd({k:'crater',x:c.x,y:c.y,r:c.r*.62*K,dur:1.5,color:'#d7a1a1'});
  rocks(c.x,c.y,c.r*.3,'#6e6474',s.awake?16:12,1.1);dust(c.x,c.y,c.r*.5,10);
  fuAdd({k:'tide',x:c.x,y:c.y,r:c.r*K,n:2,gap:.22,dur:.82,delay:.06,color:'#d8b48b'});
  hitStopFx(34);fuShake(1)};
// 오버로드(화염탄+연쇄 번개): 표적에서 큰 폭발, 그 위로 벼락이 내리꽂히고 전류가 주변 적에게 사슬처럼 번짐. 멀리 있는 적은 작은 폭발
FU.storm=(q,s)=>{const c=q[0],K=s.awake?1.15:1,lines=q.filter(v=>v.kind==='line'),extra=q.slice(1).filter(v=>v.kind==='ring');
  fuAdd({k:'fireblast',x:c.x,y:c.y,r:c.r*.42*K,dur:1.1,color:'#ff914d'});
  fuAdd({k:'thunder',x:c.x,y:c.y,r:c.r*.6*K,dur:.72,delay:.1,color:'#e9d570'});
  if(lines.length)fuAdd({k:'chainflash',x:c.x,y:c.y,pts:[[c.x,c.y],...lines.map(v=>[v.x2,v.y2])],r:300,dur:.34,delay:.14,color:'#e9d570'});
  extra.forEach((v,i)=>fuAdd({k:'fireblast',x:v.x,y:v.y,r:v.r*.3,dur:.95,delay:.2+i*.06,color:'#ff914d'}));
  hitStopFx(34);fuShake(1)};
// 제로(빙결 파동+중력구체): 중력 구체가 적을 끌어당기는 동안 그 둘레로 눈보라가 휘몰아침
FU.zero=(q,s)=>{const c=q[0],K=s.awake?1.15:1;
  fuAdd({k:'singular',x:c.x,y:c.y,r:c.r*.42*K,dur:1.15,color:'#88eaff'});
  fuAdd({k:'blizzard',x:c.x,y:c.y,r:c.r*.85*K,dur:1.5,color:'#88eaff'})};
// 리프트(차원 검격+중력구체): 요원 둘레를 보랏빛 참격이 휩쓸고, 표적 자리에 검은 중력 구체가 열림
FU.rift=(q,s)=>{const sl=q.find(v=>v.kind==='slash'),rg=q.find(v=>v.kind==='ring'),K=s.awake?1.15:1;
  if(sl){const tg=rg||sl;fuAdd({t:2,k:'sever',x:sl.x,y:sl.y,ang:Math.atan2(tg.y-sl.y,tg.x-sl.x),r:sl.r*.7*K,dur:1.05,color:'#e6a1ff'})}
  if(rg)fuAdd({k:'singular',x:rg.x,y:rg.y,r:rg.r*.8*K,dur:1,delay:.1,color:'#e6a1ff'})};
// 아이스릿(빙결 파동+차원 검격): 얼음빛 참격이 요원 둘레를 베고, 베인 자리에 눈보라가 잠깐 남아 적을 얼림
FU.shatter=(q,s)=>{const c=q.find(v=>v.kind==='slash')||q[0],K=s.awake?1.15:1,ne=fuNear(c.x,c.y,c.r,1)[0];
  fuAdd({t:2,k:'sever',x:c.x,y:c.y,ang:ne?Math.atan2(ne.y-c.y,ne.x-c.x):rnd(0,TAU),r:c.r*.72*K,dur:1.05,color:'#9fe6ff',hl:'#cdf4ff',hl2:'#e6fbff',dk:'#020a12',ice:1});
  fuNear(c.x,c.y,c.r*.72,s.awake?8:6).forEach((e,i)=>setTimeout(()=>{if(e.hp>0){sparks(e.x,e.y,'#dffaff',6,230,{life:.8,size:1.6});part({kind:'blob',x:e.x,y:e.y,vx:0,vy:0,life:.22,color:'#9fe6ff',size:8,grow:22})}},360+i*30));
  fuAdd({k:'blizzard',x:c.x,y:c.y,r:c.r*.8*K,dur:1.1,delay:.15,color:'#b7f4ff'})};
SK.FU=FU;
SK.add=add;
R.sight=(c,o,q)=>{const e=o.ref,x2=e&&e.hp>0?e.x:o.x2,y2=e&&e.hp>0?e.y:o.y2;c.globalCompositeOperation='lighter';c.globalAlpha=1;const g=c.createLinearGradient(p.x,p.y,x2,y2);g.addColorStop(0,'rgba(255,90,90,0)');g.addColorStop(1,`rgba(255,90,90,${.35+.4*q})`);c.strokeStyle=g;c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x2,y2);c.stroke();
  const s=(26-14*ease(q));c.strokeStyle=`rgba(255,120,120,${.5+.5*q})`;c.lineWidth=1.3;c.save();c.translate(x2,y2);c.rotate(q*1.6);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(s,0);c.lineTo(s-6,0);c.stroke()}c.restore();glow(c,'#ff6a6a',x2,y2,6+6*q,.6)};
// 화염방사: 잡음으로 만든 불길 장면을 돌려 가며 찍는다. 0 불길 / 1 불티와 연기 / 2 흰 불심 / 진화 푸른 불심과 넓은 불길
// 푸른 불길 결: 불길 결의 밝기를 푸른 빛깔(짙은 파랑 → 하늘빛 → 흰빛)로 옮겨 칠한 것. 처음 쓸 때 한 번만 만든다
const BLUE_FIRE={};
function sFireBlue(f){if(BLUE_FIRE[f])return BLUE_FIRE[f];const src=sFire(f,0),w=src.width,h=src.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(src,0,0);try{const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const t=Math.max(d[i],d[i+1],d[i+2])/255;let r,gg,b;if(t<.7){const k=t/.7;r=30+(70-30)*k;gg=50+(130-50)*k;b=190+(255-190)*k}else{const k=(t-.7)/.3;r=70+(215-70)*k;gg=130+(235-130)*k;b=255}d[i]=r;d[i+1]=gg;d[i+2]=b}g.putImageData(im,0,0)}catch(_){}return BLUE_FIRE[f]=cv}
// 불길 흐름: 작은 불덩이 여러 개가 주둥이에서 나와 커지며 식어 가는 것을 시간으로 계산해 그림(입자를 쌓아 두지 않음)
const BLUEF=['#ffffff','#eaf6ff','#cfe6ff','#a8d2ff','#86b8ff','#6d98ff','#6478f0','#6a58d8','#5a3cb0'];
function hsh(i,j){let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function puffs(c,t,L,arc,o){const pal=o.pal,pn=pal.length;for(let i=0;i<o.n;i++){const u=t*o.sp*(.8+.4*hsh(i,7))+hsh(i,3)*7,ci=Math.floor(u),ph=u-ci;if(ph<o.cut0||ph>o.cut1)continue;const a=(hsh(i,ci)-.5)*arc,d=L*(o.d0+(1-o.d0)*Math.pow(ph,.8))*(.88+.24*hsh(ci,i+11)),sz=o.s0+(o.s1-o.s0)*ph,al=(ph<.08?ph/.08:1)*Math.pow(1-ph,1.15)*o.al;glow(c,pal[Math.min(pn-1,ph*pn|0)],Math.cos(a)*d,Math.sin(a)*d,sz,al)}}
// 화염방사 진화 갈래. 0 고열 방사: 압력으로 뿜는 좁고 푸른 불줄기 / 1 확산 화염: 넓은 부채꼴로 불 물결이 훅훅 밀려 나감 / 2 지속 연소: 불붙은 기름 방울을 뿌려 적에게 불이 옮겨붙음
// 불길 줄기: 네모난 불 그림을 겹치는 대신, 불덩이들이 주둥이에서 끝으로 흘러가며 커지고 붉어지다 흩어짐(진짜 화염방사기처럼). 주둥이 쪽은 짙고 희고, 끝은 성기고 붉음
function sFlameB(v,l){const thr=[.08,.3,.52][l];return tex('flameb_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.4+v*4.7,w*2.4+2.9,2)-.5)*.6,wy=y+(fbm(u*2.4+8.1,w*2.4+v*3.6,2)-.5)*.6,d=Math.hypot(wx,wy),n=fbm(u*3.6+v*6.9,w*3.6+v*2.7,4),f=fbm(u*10+v*1.9,w*10+3.1,3);let a=clamp(((1-d)*1.3+(n-.5)*1.3+(f-.5)*.5-thr)*1.9,0,1);a*=clamp((1-d)*4,0,1);const h=a*a;o[0]=60+h*195;o[1]=120+h*135;o[2]=255;o[3]=a*(l?.8:.95)})}
function flameStream(c,t,L,arc,o){if(L<6)return;c.globalCompositeOperation='lighter';const cut=o.cut||0;for(let i=0;i<o.n;i++){const u=(t*o.sp*(.8+.4*hsh(i,o.seed+3))+hsh(i,o.seed))%1;if(u<cut)continue;const a=(hsh(i,o.seed+5)-.5)*arc*(.2+.8*u)+Math.sin(t*6+i)*.03,d=L*(.03+.97*u),sz=o.s0+(o.s1-o.s0)*Math.pow(u,.8),l=o.hot?(u<.7?0:1):(u<.4?0:u<.72?1:2),al=o.al*(u<.07?u/.07:1)*(1-.9*u*u);img(c,o.spr(i%2,l),Math.cos(a)*d,Math.sin(a)*d,sz,al,i*1.7+u*2.5)}c.globalAlpha=1}
function drawFlameBranch(c,f){const t=SK.clock,T=f.T||0;if(f!==SK.flameObj){SK.flameObj=f;SK.flameT0=t;f._wk=-1}
  const el=t-SK.flameT0,st=clamp(el/.16,0,1),cut0=clamp(1-f.left/.14,0,1),R1=f.range,ca=Math.cos(f.angle),sa=Math.sin(f.angle),play=mode==='play';
  c.save();c.translate(p.x+(f.ox||0),p.y+(f.oy||0));c.rotate(f.angle);c.globalCompositeOperation='lighter';c.lineCap='round';
  if(f.br===0){// 고열 방사: 더 뜨거워 푸르게 타는 불길. 줄기가 아니라 불길 몸통이 통째로 푸르고, 가운데로 흰 고압 심지가 지나가며 가장자리와 끝은 식어서 주황으로 갈라짐
    const fr=Math.floor(t*16),n=Math.max(2,Math.ceil(f.arc/(HALF*.62))),L0=R1*st;if(el<.1)glow(c,'#ffffff',10,0,8+30*(el/.1),(1-el/.1)*.9);
    puffs(c,t+5,R1*1.08,f.arc*.95,{n:[12,14,16][T],sp:2.5,pal:FIRE.slice(2,9),d0:.45,s0:14,s1:32,al:.26,cut0:0,cut1:st>=1&&cut0<=0?1:0});
    flameStream(c,t+3,L0*1.1,f.arc*1.3,{n:[10,12,14][T],sp:1.9,s0:8,s1:R1*.17,al:.2,seed:9,spr:sFlameP,cut:cut0});flameStream(c,t,L0*1.02,f.arc*.9,{n:[26,30,36][T],sp:2.6,s0:9,s1:R1*.2,al:.3,seed:3,spr:sFlameB,cut:cut0});
    // 줄기를 타고 밀려 나가는 열의 고리
    for(let k=0;k<3;k++){const u=(t*2.2+k/3)%1;if(u<cut0||u>st)continue;const x=L0*u,ry=(6+R1*.17*u)*(1+.15*Math.sin(t*20+k));c.globalAlpha=1;c.strokeStyle=rgba('#cfe6ff',.75*(1-u));c.lineWidth=2.4*(1-u)+.6;c.beginPath();c.ellipse(x,0,ry*.3,ry,0,0,TAU);c.stroke()}
    puffs(c,t,R1,.07,{n:[22,26,30][T],sp:3.4,pal:BLUEF,d0:.03,s0:[10,11,12][T],s1:[21,23,26][T],al:.5,cut0,cut1:st});
    const x0=8+R1*.9*cut0,fl=1+.03*Math.sin(t*47);
    if(L0*.9*fl>x0+2){for(const[k,w,col,al]of[[.6,12,'#6d98ff',.3],[.8,5,'#cfe6ff',.6],[.9,2,'#ffffff',.95]]){const x1=Math.max(x0+1,L0*k*fl),g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,rgba(col,al));g.addColorStop(.7,rgba(col,al*.8));g.addColorStop(1,rgba(col,0));c.globalAlpha=1;c.strokeStyle=g;c.lineWidth=w;c.beginPath();c.moveTo(x0,0);c.lineTo(x1,0);c.stroke()}
      for(let k=0;k<[3,4,5][T];k++){const x=R1*(.1+.115*k);if(x<x0||x>L0)continue;c.save();c.translate(x,0);c.scale(1.9,.75);glow(c,'#ffffff',0,0,(9-k)*(.85+.15*Math.sin(t*38+k*2)),.7-.1*k);c.restore()}}
    c.restore();c.globalCompositeOperation='lighter';glow(c,'#cfe6ff',p.x+ca*10,p.y+sa*10,[17,19,23][T],.85*(1-cut0));glow(c,'#6d98ff',p.x+ca*R1*.3,p.y+sa*R1*.3,R1*.4*st,.22*(1-cut0));
    // 줄기 끝에서 터지는 불꽃과 주둥이의 십자 섬광
    if(st>=1&&cut0<=0){const ex=p.x+ca*R1*.96,ey=p.y+sa*R1*.96,pl=.8+.2*Math.sin(t*26);glow(c,'#ffffff',ex,ey,R1*.1*pl,.85);glow(c,'#6d98ff',ex,ey,R1*.26*pl,.42);glow(c,'#ffb45a',ex,ey,R1*.36,.18);if(play&&Math.random()<.7){const a=f.angle+rnd(-1.2,1.2),v=rnd(120,300);part({kind:'spark',x:ex,y:ey,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:rnd(.2,.45),color:Math.random()<.5?'#cfe6ff':'#ffc278',size:rnd(1,1.8),drag:2})}}
    {const mx=p.x+ca*12,my=p.y+sa*12,pl=.7+.3*Math.sin(t*31);c.save();c.translate(mx,my);c.rotate(f.angle);for(const[sx,sy]of[[3.2,.28],[.28,2.2]]){c.save();c.scale(sx,sy);glow(c,'#cfe6ff',0,0,[13,15,18][T]*pl,.7*(1-cut0));c.restore()}c.restore()}
    if(play){for(const e of enemies){if(!(e.hp>0))continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),er=e.r||10,da=Math.atan2(dy,dx)-f.angle;if(d>R1*st+er||Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))>f.arc/2)continue;glow(c,'#ffd9a0',e.x,e.y,er*1.6,.4+.15*Math.sin(t*30+e.x));glow(c,'#ffffff',e.x-dx/d*er*.6,e.y-dy/d*er*.6,er*.7,.65);if(Math.random()<.25){const a=Math.atan2(dy,dx)+Math.PI+rnd(-1.3,1.3),v=rnd(120,260);part({kind:'spark',x:e.x-dx/d*er*.6,y:e.y-dy/d*er*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.18,.34),color:'#cfe6ff',size:1.3,drag:3})}}
      if(st>=1&&Math.random()<.5){const a=f.angle+rnd(-.5,.5)*f.arc,d=R1*rnd(.85,1.05);part({kind:'spark',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*rnd(60,180),vy:Math.sin(a)*rnd(60,180)-20,life:rnd(.2,.4),color:'#ffc278',size:1.2,drag:2})}}
    return}
  if(f.br===1){// 확산 화염: 좁은 불줄기가 조금 앞 바닥에 닿아, 거기서부터 사방으로 굴러 번지는 불. 불줄기(목) → 닿은 자리의 밝은 불씨 → 넓게 번지는 불길과 굴러 나가는 불머리 → 가장자리의 불티와 연기
    const fr=Math.floor(t*14),bx=R1*.26,bl=clamp((el-.08)/.3,0,1),Lb=R1*.8*ease(bl)*(1-cut0*.5),half=Math.min(1.5,f.arc*.62),nb=Math.max(7,Math.round(half*2/.19)),per=.2,life=.5,endT=t+f.left,k1=Math.floor(el/per);
    {const L=R1*.5*st;c.save();c.scale(1,.55);c.globalAlpha=.75*(1-cut0);c.drawImage(sFire(fr&7,0),0,-L/2,L,L);c.restore()}
    c.save();c.translate(bx,0);
    for(let i=0;i<nb;i++){const a=((i+.5)/nb-.5)*half*2+Math.sin(t*4+i*2.3)*.07,L=Lb*(1-.22*Math.pow(Math.abs(a)/half,2))*(1+.1*Math.sin(t*6+i*1.9));c.save();c.rotate(a);c.globalAlpha=.21*(1-cut0);c.drawImage(sFire((fr+i*3)&7,0),0,-L/2,L,L);c.restore()}
    const m=Math.round(half*2*[9,10,11][T]);
    for(let k=Math.max(0,k1-3);k<=k1;k++){const born=SK.flameT0+.1+k*per;if(born>endT-life*.7)continue;const ph=(t-born)/life;if(ph<0||ph>=1)continue;
      for(let i=0;i<m;i++){const h1=hsh(i,k),h2=hsh(k+3,i+5),a=((i+.5)/m-.5)*half*1.9+(h1-.5)*.12,pp=clamp(ph*(.85+.3*h2),0,1),d=R1*.8*(.1+.84*(1-Math.pow(1-pp,1.6)))*(1-.2*Math.pow(Math.abs(a)/half,2)),sz=(20+30*pp)*(.8+.4*h1),al=Math.sin(Math.PI*Math.pow(pp,.7))*.17;glow(c,FIRE[Math.min(6,1+pp*6|0)],Math.cos(a)*d,Math.sin(a)*d,sz,al)}
      if(play&&ph>.78&&f._wk<k){f._wk=k;const cb=p.x+ca*bx,sb=p.y+sa*bx;for(let i=0;i<Math.round(half*6);i++){const a=f.angle+(Math.random()-.5)*half*2,d=R1*.8*rnd(.85,1),v=rnd(50,150);part({kind:'spark',x:cb+Math.cos(a)*d,y:sb+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,life:rnd(.3,.5),color:'#ffc278',size:1.2,drag:2})}
        for(let i=0;i<2;i++){const a=f.angle+(Math.random()-.5)*half*2,d=R1*.8*rnd(.8,.95);part({kind:'smoke',add:false,x:cb+Math.cos(a)*d,y:sb+Math.sin(a)*d,vx:Math.cos(a)*26,vy:Math.sin(a)*26-14,life:rnd(.5,.75),color:'#2e2020',size:8,grow:18,drag:1.2})}}}
    glow(c,'#ffb45a',R1*.06,0,R1*.36*ease(bl),.62*(1-cut0));glow(c,'#fff4cf',0,0,R1*.13*(1+.12*Math.sin(t*30)),.85*bl*(1-cut0));
    c.restore();c.restore();c.globalCompositeOperation='lighter';glow(c,'#ffe2a8',p.x+ca*10,p.y+sa*10,[15,17,20][T],.8*(1-cut0));return}
  // 지속 연소: 오래 뿜을수록 불이 거세짐. 처음엔 보통 불길(1단) → 숨을 들이켜듯 한 번 움찔한 뒤 더 길고 넓게(2단) → 한 번 더 솟구쳐 흰빛이 도는 불기둥(3단). 단이 오를 때마다 주둥이에서 불이 훅 터져 나가고 불티가 쏟아짐
  {const ramp=1.5,hr=clamp(el/ramp,0,1),stg=Math.min(2,Math.floor(hr*3+.001)),sinceUp=el-stg*ramp/3,pulse=stg>0?clamp(1-sinceUp/.3,0,1):0,H=Math.min(1,(stg+ease(clamp(sinceUp/.25,0,1))*(stg<2?0:0))/2+0)*1,Hs=stg/2,surge=1+.16*pulse,fr=Math.floor(t*(14+4*Hs)),arcV=f.arc*(1+.18*Hs),n=Math.max(2,Math.ceil(arcV/(HALF*(1.1-.25*Hs)))),LB=R1*st*(1.1+.22*Hs)*surge;
    flameStream(c,t,LB,arcV*.95,{n:[24,30,38][stg],sp:1.9+.5*Hs,s0:9+3*Hs,s1:R1*(.2+.05*Hs),al:.24+.05*Hs,seed:5,spr:sFlameP,cut:cut0});
    if(stg>=1)flameStream(c,t+7,LB*(.7+.08*stg),arcV*.45,{n:stg>=2?16:10,sp:2.6+.5*Hs,s0:8,s1:R1*.13,al:.16+.08*Hs,seed:11,spr:sFlameP,cut:cut0,hot:1});
    if(stg>=2)puffs(c,t,LB*.8,arcV*.3,{n:14,sp:3,pal:['#ffffff','#fff8dc','#ffeaa8','#ffd36e','#ffb24a'],d0:.04,s0:12,s1:30,al:.34,cut0,cut1:st});
    if(pulse>0){const k=1-pulse;glow(c,'#fff4cf',LB*.25*k,0,R1*(.2+.5*k),pulse*.8);c.save();c.scale(1,.6);glow(c,'#ffb45a',LB*.5*k,0,R1*(.3+.6*k),pulse*.5);c.restore()}
    c.restore();c.globalCompositeOperation='lighter';glow(c,stg>=2?'#fff4cf':'#ffb15a',p.x+ca*10,p.y+sa*10,[13,15,18][T]*(1+.5*Hs),.8*(1-cut0));glow(c,'#ff7a2a',p.x+ca*R1*.4,p.y+sa*R1*.4,R1*.5*st,.12+.14*Hs);
    if(play){if(stg>0&&f._stg!==stg){f._stg=stg;shake=Math.max(shake,2+stg*1.5);for(let i=0;i<10+stg*8;i++){const a=f.angle+(Math.random()-.5)*arcV,v=R1*rnd(1.6,3.2);part({kind:'spark',x:p.x+ca*12,y:p.y+sa*12,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.25,.45),color:stg>=2?'#fff0c0':'#ffc278',size:1.4,drag:2.2})}}
      if(stg>=2)shake=Math.max(shake,.9);
      for(let i=0;i<1+stg;i++)if(Math.random()<.35){const a=f.angle+(Math.random()-.5)*arcV*.9,d=rnd(.5,1.05)*LB;part({kind:'spark',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*rnd(40,140),vy:Math.sin(a)*rnd(40,140)-rnd(20,80),life:rnd(.3,.5),color:'#ffc278',size:1.2,drag:1.8})}
      if(Math.random()<.12+.1*stg){const a=f.angle+(Math.random()-.5)*arcV,d=rnd(.75,1.05)*LB;part({kind:'smoke',add:false,x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:Math.sin(a)*30-14,life:rnd(.5,.8),color:'#2e2020',size:9,grow:20,drag:1.2})}
      for(const e of enemies){if(!(e.hp>0)||stg<1)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy),da=Math.atan2(dy,dx)-f.angle;if(d>R1*st+(e.r||10)||Math.abs(Math.atan2(Math.sin(da),Math.cos(da)))>f.arc/2)continue;glow(c,stg>=2?'#fff0c0':'#ffb15a',e.x,e.y,(e.r||10)*1.7,.3+.2*Hs)}}}}
function drawFlame(c,f){if(f.br!==undefined){drawFlameBranch(c,f);return}const t=SK.clock,lv=p.weapons?.flame||1,T=p.evolved?.flame?3:lv>=7?2:lv>=4?1:0;
  if(f!==SK.flameObj){SK.flameObj=f;SK.flameT0=t}const grow=ease((t-SK.flameT0)/.18),R1=f.range*grow*[1.12,1.16,1.2,1.25][T],fr=Math.floor(t*14),n=Math.max(2,Math.ceil(f.arc/(HALF*1.25)));
  c.save();c.translate(p.x+(f.ox||0),p.y+(f.oy||0));c.rotate(f.angle);c.globalCompositeOperation='lighter';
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
