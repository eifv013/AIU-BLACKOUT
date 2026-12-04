/* 스킬 연출 시안 실험실: 무기를 골라 바로 쏴 보고, 기존/신규를 번갈아 비교 */
(()=>{
const SK=window.AIU_SKILL_FX;if(!SK)return;
const ORDER=['rifle','bolt','fire','flame','ice','blade','gravity','shield','halo','scan','break','echo','anchor'];
let cur='shield',evo=false,lvl=1;
const ALTW={},PICK={};SK.v.shield='S4';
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
function equip(id){cur=id;if(typeof p==='undefined'||!p)return;p.weapons={[id]:lvl};p.cooldowns={[id]:0};p.evolved=evo?{[id]:true}:{};p.flameStream=null;p.traitsChosen=p.traitsChosen||{};if(rifleTrait>=0)p.traitsChosen.rifle=rifleTrait;else delete p.traitsChosen.rifle;render()}
function render(){body.innerHTML='';
  const cap=document.createElement('div');cap.className='cap';cap.textContent=`${WEAPONS[cur].name}${cur==='rifle'&&rifleTrait>=0?'  /  '+RT[rifleTrait]:''}  /  ${vname(cur)}  /  ${evo?'진화':'Lv'+lvl}`;body.append(cap);
  const g=document.createElement('div');g.className='grid';
  for(const id of ORDER){const b=document.createElement('button');b.textContent=WEAPONS[id].name;if(id===cur)b.className='on';b.onclick=ev=>{ev.stopPropagation();equip(id)};g.append(b)}
  body.append(g);
  let r=document.createElement('div');r.className='row';
  const mk=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.onclick=ev=>{ev.stopPropagation();fn();render()};(r).append(b)};
  if(ALTW[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('1차',()=>{SK.v[cur]='B'},SK.v[cur]==='B');mk('C안',()=>{SK.v[cur]='C'},SK.v[cur]==='C');mk('D안',()=>{SK.v[cur]='D'},SK.v[cur]==='D');body.append(r);r=document.createElement('div');r.className='row'}
  else if(PICK[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]=PICK[cur][0]},SK.v[cur]===PICK[cur][0])}
  else{mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]='B'},SK.v[cur]!=='off')}
  mk('적 몰려오기',()=>{if(mode!=='play')return;for(let i=0;i<26;i++){try{addEnemy()}catch(_){}}for(const e of enemies.slice(-26)){const a=Math.random()*6.28,d=110+Math.random()*130;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d}});
  if(cur==='shield'){body.append(r);r=document.createElement('div');r.className='row';for(const[t,v]of[['합본','S4'],['1 돌출','S1'],['2 문장','S2'],['3 파쇄','S3']])mk(t,()=>{SK.v.shield=v},SK.v.shield===v)}
  if(cur==='rifle'){body.append(r);r=document.createElement('div');r.className='row';mk('특성 없음',()=>SK.rifleTrait(-1),rifleTrait<0);RT.forEach((t,i)=>mk(t,()=>SK.rifleTrait(i),rifleTrait===i))}
  body.append(r);r=document.createElement('div');r.className='row';for(const[t,l,e]of[['Lv1',1,false],['Lv5',5,false],['Lv8',8,false],['진화',8,true]])mk(t,()=>{lvl=l;evo=e;equip(cur)},lvl===l&&evo===e);body.append(r)}
/* 정밀 사격: 전술 특성(도탄, 조준, 연발) 고르기. Lv5부터 적용되는 실제 게임 규칙 */
let rifleTrait=-1;const RT=['도탄 사격','조준 저격','연발 저격'];
SK.rifleTrait=i=>{rifleTrait=i;if(p){p.traitsChosen=p.traitsChosen||{};if(i<0)delete p.traitsChosen.rifle;else{p.traitsChosen.rifle=i;if(lvl<5){lvl=5}}}equip(cur)};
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
