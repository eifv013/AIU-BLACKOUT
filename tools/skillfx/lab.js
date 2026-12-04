/* 스킬 연출 시안 실험실: 무기를 골라 바로 쏴 보고, 기존/신규를 번갈아 비교 */
(()=>{
const SK=window.AIU_SKILL_FX;if(!SK)return;
const ORDER=['rifle','bolt','fire','flame','ice','blade','gravity','shield','halo','scan','break','echo','anchor'];
let cur='rifle',evo=false,lvl=1;
const ALTW={},PICK={};
const vname=id=>SK.v[id]==='off'?'기존 연출':PICK[id]&&SK.v[id]===PICK[id][0]?PICK[id][1]:SK.v[id]==='B'?'1차 시안':ALTW[id]?.[SK.v[id]]||'신규 연출';
const el=document.createElement('div');el.id='skLab';
el.innerHTML=`<style>
#skLab{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9500;background:rgba(10,8,16,.93);border:1px solid #4b3a63;border-radius:14px;padding:8px;color:#efe7f7;font:600 12px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;box-shadow:0 6px 24px #0008}
#skLab .grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
#skLab button{all:unset;box-sizing:border-box;display:block;text-align:center;border:1px solid #3d3150;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:7px 2px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;cursor:pointer}
#skLab button.on{background:#c7a0ff;color:#160f22;border-color:#c7a0ff}
#skLab .row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:6px}
#skLab .row button{background:#2a2140;color:#fff;padding:8px 2px}
#skLab .row button.on{background:#c7a0ff;color:#160f22;border-color:#c7a0ff}
#skLab .hide{position:absolute;right:8px;top:-28px;padding:5px 12px;background:#1c1628}
#skLab.min .body{display:none}
#skLab .cap{color:#b9a6d6;font-size:11px;margin:0 2px 5px}
</style><button class="hide">접기</button><div class="body"></div>`;
document.body.append(el);const body=el.querySelector('.body');
function equip(id){cur=id;if(typeof p==='undefined'||!p)return;p.weapons={[id]:lvl};p.cooldowns={[id]:0};p.evolved=evo?{[id]:true}:{};p.flameStream=null;render()}
function render(){body.innerHTML='';
  const cap=document.createElement('div');cap.className='cap';cap.textContent=`${WEAPONS[cur].name}${cur==='rifle'?'  /  '+RM[rifleMode]:''}  /  ${vname(cur)}  /  ${evo?'진화':'Lv'+lvl}`;body.append(cap);
  const g=document.createElement('div');g.className='grid';
  for(const id of ORDER){const b=document.createElement('button');b.textContent=WEAPONS[id].name;if(id===cur)b.className='on';b.onclick=ev=>{ev.stopPropagation();equip(id)};g.append(b)}
  body.append(g);
  let r=document.createElement('div');r.className='row';
  const mk=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.onclick=ev=>{ev.stopPropagation();fn();render()};(r).append(b)};
  if(ALTW[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('1차',()=>{SK.v[cur]='B'},SK.v[cur]==='B');mk('C안',()=>{SK.v[cur]='C'},SK.v[cur]==='C');mk('D안',()=>{SK.v[cur]='D'},SK.v[cur]==='D');body.append(r);r=document.createElement('div');r.className='row'}
  else if(PICK[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]=PICK[cur][0]},SK.v[cur]===PICK[cur][0])}
  else{mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]='B'},SK.v[cur]!=='off')}
  mk('적 몰려오기',()=>{if(mode!=='play')return;for(let i=0;i<26;i++){try{addEnemy()}catch(_){}}for(const e of enemies.slice(-26)){const a=Math.random()*6.28,d=110+Math.random()*130;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d}});
  if(cur==='rifle'){body.append(r);r=document.createElement('div');r.className='row';for(const m of Object.keys(RM))mk(m==='기존'?'기존 방식':m==='연발'?'연발 저격':m==='도탄'?'도탄':'조준 저격',()=>{SK.rifleMode(m)},rifleMode===m)}
  body.append(r);r=document.createElement('div');r.className='row';for(const[t,l,e]of[['Lv1',1,false],['Lv4',4,false],['Lv8',8,false],['진화',8,true]])mk(t,()=>{lvl=l;evo=e;equip(cur)},lvl===l&&evo===e);body.append(r)}
/* ---------- 정밀 사격 방식 시안 (시안 전용, 게임 본체 규칙은 그대로) ---------- */
let rifleMode='기존',labCd=0;const later=[];
const RM={'기존':'직선 관통 1발','연발':'가까운 적부터 차례로 여러 발','도탄':'적 사이를 튕기는 탄','조준':'가장 센 적을 조준해 한 방'};
function rPower(){try{const lv=p.weapons.rifle,m=modStats('rifle');return (1+(lv-1)*.1)*m.damage*effectiveDamageScale(p.damage/CONFIG.damage)*(p.evolved.rifle?1.5:1)*1.12}catch(_){return 1}}
function shot(x1,y1,e,dmg,col){vfxWeaponContext='rifle';try{const dx=e.x-x1,dy=e.y-y1,l=Math.hypot(dx,dy)||1;damage(e,dmg,col);effect('beam',x1,y1,0,col,{x2:e.x+dx/l*14,y2:e.y+dy/l*14})}finally{vfxWeaponContext=null}}
function fireRifle(){const T=evo?3:lvl>=7?2:lvl>=4?1:0,col=WEAPONS.rifle.color,pw=rPower(),live=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<420).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));if(!live.length)return false;
  try{skillSound('rifle',evo)}catch(_){}
  if(rifleMode==='연발'){const n=[2,3,4,6][T];for(let i=0;i<n;i++){const e=live[i%live.length];later.push({t:i*.09,f:()=>{if(e.hp>0)shot(p.x,p.y,e,34*pw,col)}})}}
  else if(rifleMode==='도탄'){const n=[2,4,6,9][T],seen=new Set();let cur=live[0],x=p.x,y=p.y;for(let i=0;i<=n&&cur;i++){const e=cur,sx=x,sy=y,k=i;later.push({t:k*.06,f:()=>{if(e.hp>0)shot(sx,sy,e,46*pw*Math.pow(.9,k),col)}});seen.add(e);x=e.x;y=e.y;cur=enemies.filter(q=>q.hp>0&&!seen.has(q)&&Math.hypot(q.x-x,q.y-y)<190).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}}
  else if(rifleMode==='조준'){const e=live.slice().sort((a,b)=>(b.type==='boss'?3:b.elite?2:0)-(a.type==='boss'?3:a.elite?2:0)||b.hp-a.hp)[0];SK.add({k:'sight',x:p.x,y:p.y,x2:e.x,y2:e.y,r:0,ref:e,dur:.38,t:T,color:col});
    later.push({t:.4,f:()=>{if(!(e.hp>0))return;shot(p.x,p.y,e,[150,190,240,300][T]*pw,col);shake=Math.max(shake,5+T*2);if(T>=1){vfxWeaponContext='rifle';try{const rad=[0,45,60,85][T];for(const q of enemies)if(q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<rad+q.r)damage(q,60*pw,col);effect('pulse',e.x,e.y,rad,col)}finally{vfxWeaponContext=null}}}})}
  return true}
const labUpdate=update;update=function(step){labUpdate.apply(this,arguments);try{if(mode!=='play'||!p||cur!=='rifle'||rifleMode==='기존'){later.length=0;return}p.cooldowns.rifle=99;
  for(const j of later)j.t-=step;for(let i=later.length-1;i>=0;i--)if(later[i].t<=0){const j=later.splice(i,1)[0];j.f()}
  labCd-=step;if(labCd<=0&&fireRifle())labCd=rifleMode==='조준'?2.2:1.8}catch(err){console.warn('rifle lab',err)}};
SK.rifleMode=m=>{rifleMode=m;labCd=0;if(p)p.cooldowns.rifle=0;render()};
el.querySelector('.hide').onclick=ev=>{ev.stopPropagation();el.classList.toggle('min');ev.target.textContent=el.classList.contains('min')?'펼치기':'접기'};
render();
async function boot(){try{
  agentIndex=Math.max(0,AGENTS.findIndex(a=>a.id==='nightfall'));
  if(!progression.owned.includes(AGENTS[agentIndex].id))progression.owned.push(AGENTS[agentIndex].id);
  stageOpen=()=>true;stageIndex=2;mode='setup';visual.autoLevel=true;
  await start();
  if(p){p.hp=p.maxHp=999999;p.damage*=2.2;p.xp=0;p.next=1e9}
  equip(cur);
}catch(err){console.warn('boot',err)}}
SK.boot=boot;SK.labEquip=(id,e,l)=>{if(e!==undefined)evo=!!e;if(l)lvl=l;equip(id)};
// 레벨업 선택창이 무기를 바꾸지 않게 매 순간 고른 무기로 고정
setInterval(()=>{try{if(SK.labFree)return;if(mode==='play'&&p&&(Object.keys(p.weapons).join()!==cur||p.weapons[cur]!==lvl||Object.keys(p.fusions||{}).length)){p.fusions={};equip(cur)}if(p&&p.next<1e9){p.next=1e9}}catch(_){}},400);
let tries=0;const kick=setInterval(()=>{tries++;if(typeof mode!=='undefined'&&mode==='play'&&p){if(tries>6)clearInterval(kick);return}if(tries>20){clearInterval(kick);return}boot()},900);
})();
