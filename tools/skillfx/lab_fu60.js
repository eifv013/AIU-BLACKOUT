/* 융합 60 + 공명/각성 30 연출 확인 페이지(TEST 그대로 + 버튼판). 버튼을 누르면 그 스킬만 들고 2.6초마다 시전, 무적 */
(()=>{let cur=null,aw=false,tab='fu';
const st=document.createElement('style');st.textContent=`#fl{position:fixed;left:0;right:0;bottom:0;z-index:9600;background:linear-gradient(to bottom,rgba(8,6,14,0),rgba(8,6,14,.93) 16px);padding:16px 8px calc(8px + env(safe-area-inset-bottom,0px));font:700 12px -apple-system,"Noto Sans KR",sans-serif;color:#efe7f7}
#fl .hd{font-size:14px;margin:0 2px 6px;color:#ffd27a}#fl .hd small{display:block;color:#b9a6d6;font-size:11px;font-weight:600}
#fl .tb{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:5px}#fl .g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;max-height:22vh;overflow:auto}
#fl button{all:unset;box-sizing:border-box;text-align:center;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:7px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;cursor:pointer}
#fl button.on{background:#c7a0ff;color:#160f22}`;document.head.append(st);
const el=document.createElement('div');el.id='fl';el.innerHTML='<div class="hd"></div><div class="tb"></div><div class="g"></div>';document.body.append(el);
const hd=el.querySelector('.hd'),tb=el.querySelector('.tb'),g=el.querySelector('.g');
const nm=id=>(FUSIONS[id]||{}).name||id;
function mat(id){const t=TRIPLE_FUSIONS[id];if(t)return nm(t.parent)+' + '+nm(t.partner);const f=EXTENDED_FUSIONS[id];if(f)return SKILL_TRAITS[f.a][f.ta][0]+' + '+SKILL_TRAITS[f.b][f.tb][0];const b=FUSIONS[id];return b?WEAPONS[b.a].name+' + '+WEAPONS[b.b].name:''}
function render(){tb.innerHTML='';[['fu','융합 60'],['re','공명 30'],['aw',aw?'각성 켬':'각성 끔']].forEach(([k,t])=>{const b=document.createElement('button');b.textContent=t;if(k===tab||(k==='aw'&&aw))b.className='on';b.onclick=e=>{e.stopPropagation();if(k==='aw'){aw=!aw;if(cur)pick(cur)}else tab=k;render()};tb.append(b)});
 g.innerHTML='';const ids=tab==='fu'?Object.keys(FUSIONS).filter(k=>!TRIPLE_FUSIONS[k]):Object.keys(TRIPLE_FUSIONS);
 for(const id of ids){const b=document.createElement('button');b.textContent=nm(id);if(id===cur)b.className='on';b.onclick=e=>{e.stopPropagation();pick(id)};g.append(b)}
 hd.innerHTML=cur?(aw&&TRIPLE_FUSIONS[cur]?(AWAKENINGS[cur]+' <small>각성 / '+nm(cur)+'</small>'):(nm(cur)+' <small>'+mat(cur)+'</small>')):'스킬을 고르세요'}
function pick(id){cur=id;if(typeof p==='undefined'||!p)return;p.weapons={};p.fusions={[id]:3};p.awakened=(aw&&TRIPLE_FUSIONS[id])?{[id]:1}:{};p.fusionInherited={[id]:{damage:1,range:1,cool:1,extra:0,duration:0,pull:0}};p.fusionMods={[id]:{}};p.cooldowns={[id]:0};render()}
setInterval(()=>{try{if(typeof p==='undefined'||!p||mode!=='play')return;p.hp=p.maxHp;p.xp=0;p.next=1e12;visual.autoLevel=false;while(enemies.length<22&&addEnemy());enemies.forEach((e,i)=>{if(e.type==='boss')return;if(!e._lab){e._lab=1;const a=Math.random()*6.283,d=70+Math.random()*150;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d*.85}if(e.hp<e.maxHp*.5)e.hp=e.maxHp});if(cur&&p.cooldowns)p.cooldowns[cur]=Math.min(p.cooldowns[cur]||0,2.6)}catch(_){}},300);
const go=setInterval(()=>{try{if(typeof AGENTS==='undefined')return;document.getElementById('aiuBoot')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(typeof mode!=='undefined'&&mode==='play'&&p){clearInterval(go);render();return}progression.owned=AGENTS.map(a=>a.id);menu();setup();start()}catch(_){}},400);
render();})();
