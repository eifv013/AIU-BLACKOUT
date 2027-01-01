/* 융합 4, 각성 2 시안 실험실(2027-01-01). 버튼을 누르면 그 스킬만 가진 채 다시 출격해 쿨타임마다 시전 */
(()=>{/* 연출 파일은 docs/test/fx6/<id>.fx.js, 진입 함수는 FD.gx_<id> */
const L=[['nf22','몰튼 레이','융합, 멜트 + 아이 빔'],['nf27','보일링 시','융합, 쓰나미 + 스팀 버스트'],['nf37','소울 이터','융합, 마엘스트롬 + 하베스트'],['nf41','뉴트론 코어','융합, 플라즈마 + 프레셔'],['nr_I','헬파이어','각성, 레드 카르마 + 몰튼 레이'],['nr_G','아마겟돈','각성, 폴링 스카이 + 헤븐스 래스']].map(x=>[...x,'gx_'+x[0]]);let cur=null;
const st=document.createElement('style');st.textContent=`#fl{position:fixed;left:0;right:0;bottom:0;z-index:9600;background:linear-gradient(to bottom,rgba(8,6,14,0),rgba(8,6,14,.93) 16px);padding:16px 8px calc(8px + env(safe-area-inset-bottom,0px));font:700 13px -apple-system,"Noto Sans KR",sans-serif;color:#efe7f7}#fl .hd{font-size:15px;margin:0 2px 6px;color:#ffd27a}#fl .hd small{display:block;color:#b9a6d6;font-size:11px;font-weight:600}#fl .t{font-size:11px;color:#b9a6d6;margin:6px 2px 4px}#fl .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}#fl button{all:unset;box-sizing:border-box;text-align:center;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:10px 2px;cursor:pointer}#fl button.on{background:#c7a0ff;color:#160f22}`;document.head.append(st);
const el=document.createElement('div');el.id='fl';document.body.append(el);
function render(){el.innerHTML='<div class="hd">'+(cur?L[cur[0]][1]+'<small>'+L[cur[0]][2]+'</small>':'')+'</div>';const g=document.createElement('div');g.className='g';L.forEach((f,fi)=>{const b=document.createElement('button');b.textContent=f[1];if(cur&&cur[0]===fi)b.className='on';b.onclick=e=>{e.stopPropagation();pick(fi)};g.append(b)});el.append(g)}
function arm(){const id=L[cur[0]][0],f=FUSIONS[id];if(p.fusions&&p.fusions[id]&&p.hp>=1e8)return;p.weapons={};p.mods={};p.cooldowns={[id]:.5};p.traitsChosen={};p.evolved={};p.fusions={[id]:3};p.awakened=id.startsWith('nr_')?{[id]:1}:{};p.fusionMods={[id]:{}};p.fusionInherited={[id]:{damage:1.2,range:1.1,cool:.9,extra:1,duration:1,pull:0,branches:[f.ta,f.tb]}};p.level=40;p.next=1e12;p.hp=p.maxHp=1e9;visual.autoLevel=false}
function pick(fi){cur=[fi];window.__fdSel={id:L[fi][0],fn:L[fi][3]};render();try{const id='nightfall';progression.owned=AGENTS.map(a=>a.id);progression.selectedAgent=id;agentIndex=AGENTS.findIndex(a=>a.id===id);menu();setup();agentIndex=AGENTS.findIndex(a=>a.id===id);start();setTimeout(()=>{try{arm()}catch(_){}},600)}catch(e){console.warn(e)}}
const _efa=extendedFusionAttack;extendedFusionAttack=function(id,f,m,target,power){const s=window.__fdSel;if(s&&s.id===id&&window.__fd3&&window.__fd3[s.fn]){window.__sgPow=power/1.9;try{window.__fd3[s.fn]()}catch(e){console.warn(e)}return true}return _efa.apply(this,arguments)};
setInterval(()=>{try{if(typeof p==='undefined'||!p||mode!=='play')return;p.hp=p.maxHp;if(cur&&!p.fusions[L[cur[0]][0]])arm()}catch(_){}},500);
/* 허수아비: 요원 둘레에 멈춰 선 적 12마리(안 움직임, 공격 안 함, 안 죽음). 다른 적과 바닥 위험 지역은 치움. 끌려간 적은 제자리로 천천히 돌아감 */
const SPOTS=[...Array(8)].map((_,i)=>[i/8*Math.PI*2,150]).concat([...Array(4)].map((_,i)=>[-Math.PI/2+(i-1.5)*.45,270]));
setInterval(()=>{try{if(typeof p==='undefined'||!p||mode!=='play'||!cur)return;
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].dummy)enemies.splice(i,1);try{if(Array.isArray(hazards))hazards.length=0}catch(_){}try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{boss=null}catch(_){}
 SPOTS.forEach(([a,r],k)=>{let e=enemies.find(q=>q.dummy===k+1);const ax=p.x+Math.cos(a)*r,ay=p.y+Math.sin(a)*r*.8;if(!e){e=addEnemy({type:k%4===3?'tank':'normal',angle:a,radius:r});if(!e)return;e.dummy=k+1;e.x=ax;e.y=ay}
  e.ax=ax;e.ay=ay;e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<1e7*.5||e.hp<=0)e.hp=1e7;e.shield=0;e.x+=(ax-e.x)*.06;e.y+=(ay-e.y)*.06})}catch(_){}},100);
render();
/* 실험실: 로그인 화면 없이 바로 게임 시작(첫 시안 자동 선택) */
try{loginMenu=function(){}}catch(_){}
const boot=setInterval(()=>{try{if(typeof start!=='function'||typeof AGENTS==='undefined'||typeof FUSIONS==='undefined'||!FUSIONS.nf01)return;const b=document.getElementById('aiuBoot');if(b)b.remove();clearInterval(boot);if(!cur)pick(Math.max(0,L.findIndex(x=>x[0]===new URLSearchParams(location.search).get('id'))))}catch(_){}},300);
})();
