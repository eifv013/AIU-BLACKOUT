/*LV1217 BEGIN — 2026-12-17 사용자 OK 시안: 특수 전술 30 → 12종 + 아이콘, 유물 아이콘 20종, 정화 폭탄 줍는 보급품, 정예 보급품 드랍 15% (TEST)*/
(()=>{
const TI=__TI__,RI=__RI__,BOMB=__BOMB__,ELITE_SUPPLY=.15,GEAR_GAP=20,SUPPLY_GAP=30;
window.PROTOCOL_ICONS=TI;window.ARTIFACT_ICONS=RI;
/* 1. 특수 전술: 12종만 남김. 뺀 18종은 이름 조회만 되게(저장된 작전 복구용) 목록에서 숨김 */
const KEEP={healthy:'체력 90% 이상 피해 +20%',combo:'콤보 20 이상 피해 +20%',close:'거리 90 이내 피해 +25%',far:'거리 180 이상 피해 +25%',crowd:'주변 적 5체 이상 피해 +20%',weak:'보스 약점 노출 시 피해 +30%',
 guard:'체력 40% 이하 보호막 최대 체력 20%, 20초 간격',heal:'체력 50% 이하 회복 최대 체력 10%, 15초 간격',killheal:'25처치마다 회복 최대 체력 3%, 12초 간격',resist:'체력 35% 이하 피해 감소 25%',evade:'체력 35% 이하 이동 속도 +25%',collector:'콤보 20 이상 경험치 +20%'};
try{for(const id of Object.keys(PROTOCOLS)){if(KEEP[id])PROTOCOLS[id][1]=KEEP[id];else{const v=PROTOCOLS[id];delete PROTOCOLS[id];Object.defineProperty(PROTOCOLS,id,{value:v,enumerable:false,configurable:true})}}}catch(e){console.warn('lv1217 protocols',e)}
/* 회복, 보호막: 스킬용 상한(회복 2.5%, 보호막 15%/25)에 걸리지 않게 따로 */
window.protoHeal1217=function(f){if(!p||p.hp>=p.maxHp)return;p.hp=Math.min(p.maxHp,p.hp+p.maxHp*f*(1+(p.modules?.heal||0)));p.nextSkillHeal=time+6;try{effect('pulse',p.x,p.y,40,'#7fe3a4')}catch(_){}};
window.protoBarrier1217=function(){if(!p||time<(p.nextAnyBarrier||0)||time<p.nextSkillBarrier||p.barrier>0)return false;p.barrier=p.maxHp*.20*(1+(p.modules?.barrier||0));p.barrierTime=3;p.nextSkillBarrier=time+6;p.nextAnyBarrier=time+5;return true};
/* 아이콘: 레벨업 카드, 도감 등 skillGlyph를 쓰는 모든 곳 */
if(typeof skillGlyph==='function'){const g0=skillGlyph;skillGlyph=function(id,kind){if((kind==='protocol'||kind==='tactical')&&TI[id]){const el=document.createElement('span');el.className='skillGlyph art';el.dataset.stage='protocol';el.setAttribute('aria-hidden','true');el.innerHTML='<span class="skillArt"><img src="'+TI[id]+'" alt=""></span>';return el}return g0.apply(this,arguments)}}
if(typeof decorateLevelChoice==='function'){const d0=decorateLevelChoice;decorateLevelChoice=function(b,u){const r=d0.apply(this,arguments);try{if(u&&u[2]==='protocol'){const body=b.querySelector('.levelChoiceText');if(body&&!body.querySelector('.growthCardMeter')){const m=document.createElement('span');m.className='growthCardMeter lv17M';m.innerHTML='<i class="lv17Tag">특수 전술</i><em></em>';m.querySelector('em').textContent=(Object.keys(p.protocols).length+1)+' / 3';body.append(m)}}}catch(_){}return r}}
/* 2. 유물 아이콘: 유물 이름이 제목인 칸(선택, 보유 목록, 보급관, 도감)에 등급 색 틀 아이콘 */
const BY={},FAM={},PBY={},PAS={};try{for(const [id,v] of Object.entries(PASSIVES))if(PASSIVE_ICONS[id])PAS[v[0]]=id}catch(_){}try{for(const id of Object.keys(KEEP))PBY[PROTOCOLS[id][0]]=id}catch(_){}try{for(const a of ARTIFACTS){BY[a.name]=a;if(a.t===1)FAM[a.name.replace('잔류 ','')]=a}}catch(_){}
const aIcon=a=>{const s=document.createElement('span');s.className='a17Ic';s.setAttribute('aria-hidden','true');s.style.setProperty('--c',ARTIFACT_COLORS[a.t-1]||'#aab4c4');const i=document.createElement('img');i.alt='';i.src=RI[a.key];s.append(i);return s};
window.artifactIcon1217=aIcon;
function deco(){const P=document.getElementById('panel');if(!P)return;P.querySelectorAll('button,.uicard,summary').forEach(el=>{if(el.dataset.a17)return;const t=el.querySelector(':scope>b');let name='',plain=false;if(t)name=t.textContent.trim();else if(!el.childElementCount){name=el.textContent.split(' / ')[0].trim();plain=true}const a=BY[name]||(el.tagName==='SUMMARY'?FAM[name]:null);if(!a||!RI[a.key]){const pid=PBY[name],sum=el.tagName==='SUMMARY',src=pid?TI[pid]:(sum&&PAS[name]?PASSIVE_ICONS[PAS[name]]:null);if(src&&!plain&&!el.querySelector('.skillGlyph')){el.dataset.a17='1';const s=document.createElement('span');s.className='a17Ic a17T';s.setAttribute('aria-hidden','true');const i=document.createElement('img');i.alt='';i.src=src;s.append(i);el.prepend(s);el.classList.add(sum?'a17Sum':'a17Btn');return}if(name)el.dataset.a17='0';return}el.dataset.a17='1';
  if(plain){const sp=document.createElement('span');sp.className='a17Tx';sp.textContent=el.textContent;el.textContent='';el.append(aIcon(a),sp);el.classList.add('a17Row')}else{el.prepend(aIcon(a));el.classList.add('a17Btn')}})}
try{const P=document.getElementById('panel');let q=0;if(P)new MutationObserver(()=>{if(q||(typeof mode!=='undefined'&&mode==='play'))return;q=1;requestAnimationFrame(()=>{q=0;try{deco()}catch(e){console.warn('lv1217 deco',e)}})}).observe(P,{childList:true,subtree:true})}catch(_){}
/* 3. 전투 보급품: 정화 폭탄을 줍는 보급품으로, 정예는 장비와 따로 보급품 15% */
try{FIELD_ITEMS.bomb={name:'정화 폭탄',kind:'소모품',color:'#ffe2a8',symbol:'*',desc:'화면 안 일반 적 처치, 정예 최대 체력 35% 피해',apply:()=>{const prev=vfxWeaponContext;try{vfxWeaponContext='_other';for(const e of enemies.slice()){if(e.hp<=0||e.type==='boss'||!onScreen(e))continue;damage(e,e.elite?e.maxHp*.35:e.maxHp*3,'#e8c783')}}finally{vfxWeaponContext=prev}burst(p.x,p.y,'#ffe2a8',36,420);try{crateFx('bomb')}catch(_){}}}}catch(e){console.warn('lv1217 bomb',e)}
/* 2026-12-17 조정(사용자 OK, 추천안 A + 간격 분리): 보급품은 흔한 것 / 귀한 것 가중치와 등장 레벨, 장비와 보급품은 간격을 따로 */
const SUP_W=[['med',12,1],['credit',10,1],['barrier',4,1],['overdrive',3,5],['magnet',2,12],['bomb',3,8]];
if(typeof pickFieldSupply==='function'){pickFieldSupply=function(){const pool=SUP_W.filter(([id,w,lv])=>p.level>=lv&&!p.drops.some(d=>d.id===id)&&(id!=='barrier'||(!p.barrier&&time>=p.nextItemBarrier))&&(id!=='overdrive'||!(p.overdrive>0)));if(!pool.length)return null;/* 정화 폭탄 보장: 레벨 8 뒤 보급품 4개가 나올 때까지 한 번도 안 나왔으면 다음은 정화 폭탄 */if(p.level>=8){if(!p.bomb17&&(p.supN17||0)>=4&&pool.some(a=>a[0]==='bomb')){p.bomb17=true;return 'bomb'}p.supN17=(p.supN17||0)+1}let roll=Math.random()*pool.reduce((n,a)=>n+a[1],0);for(const [id,w] of pool){roll-=w;if(roll<0){if(id==='bomb')p.bomb17=true;return id}}return null}}
if(typeof dropFieldItem==='function'){dropFieldItem=function(e){if(e.type==='boss'||p.drops.length>=FIELD_DROP_CAP)return;const dc=e.dropClass||(e.elite?'elite':e.type==='tank'||e.type==='ward'?'heavy':'normal');if(dc==='none')return;const policy=fieldDropPolicy(),chance=dc==='elite'?policy.elite:dc==='heavy'?policy.heavy:policy.normal,g=policy.gear[dc==='elite'?1:0];
 const put=id=>p.drops.push({id,x:e.x,y:e.y,left:FIELD_DROP_LIFE});let sup=chance*(1-g)+(dc==='elite'?ELITE_SUPPLY:0);
 if(time>=(p.nextGearDrop||0)&&Math.random()<chance*g){const id=pickFieldGear(policy);if(id){put(id);p.nextGearDrop=time+GEAR_GAP;return}sup=1}
 if(time>=(p.nextSupplyDrop||0)&&Math.random()<sup){const id=pickFieldSupply();if(id){put(id);p.nextSupplyDrop=time+SUPPLY_GAP}}}}
const bombImg=new Image();bombImg.src=BOMB;
if(typeof drawFieldPickup==='function'){const _p=drawFieldPickup;drawFieldPickup=function(d,item){if(d&&d.id==='bomb'&&bombImg.naturalWidth){const bob=visual.reducedUnlock?0:-3+Math.sin(time*3+d.x*.04)*3;drawFieldArt(bombImg,0,1,0,-2+bob,28,1,bob);if(!visual.reducedUnlock)drawFieldArtGlint(bombImg,0,1,0,-2+bob,28,.5*Math.pow(Math.max(0,Math.sin(time*2.2+d.x*.03+d.y*.02)),6));return}return _p.apply(this,arguments)}}
/* 4. 업적 발견 기록(융합, 각성, 유물, 유물 시너지, 최고 콤보)을 작전 뒤 서버에 보냄 (서버 r139). 전에는 서버가 0으로 고정해 12종이 '수령 준비 중'이었음 */
try{HONOR_PENDING_METRICS.clear()}catch(_){}
const HK17=()=>'aiu-honor-disc:'+(cloudUser?.id||'');
function honorCapture17(){try{if(typeof runAudit==='undefined'||!runAudit?.serverManaged||!runAudit.id||!p)return;
 const F=[...new Set([...Object.keys(p.fusions||{}),...Object.keys(p.fusionInherited||{})])].filter(k=>FUSIONS[k]&&!(p.awakened&&p.awakened[k]));
 const st={fusion:F.slice(0,6),awake:Object.keys(p.awakened||{}).filter(k=>p.awakened[k]).slice(0,6),artifact:[...new Set((p.artifacts||[]).map(a=>a.id))].slice(0,80),synergy:artifactSynergies().map(a=>a.a+':'+a.b).slice(0,20),combo:Math.max(0,Math.floor(p.comboBest||0))};
 localStorage.setItem(HK17(),JSON.stringify({run:runAudit.id,stats:st,at:Date.now()}))}catch(_){}}
window.honorCapture17=honorCapture17;
if(typeof finishServerCombat==='function'){const _f=finishServerCombat;finishServerCombat=function(){honorCapture17();return _f.apply(this,arguments)}}
let hb17=false;async function honorSend17(){if(hb17||typeof cloud==='undefined'||!cloudUser||currentCombatServerMode()!=='server'||mode==='play')return;let pend=null;try{pend=JSON.parse(localStorage.getItem(HK17())||'null')}catch(_){}if(!pend||!pend.run)return;hb17=true;
 try{const q=await cloud.rpc('aiu_honor_discover_r139',{p_run:pend.run,p_stats:pend.stats});if(q.error){const m=String(q.error.message||'');if(!/not reported/i.test(m)||Date.now()-(pend.at||0)>36e5)localStorage.removeItem(HK17());return}localStorage.removeItem(HK17());try{honorServerSnapshot=null}catch(_){}}catch(_){}finally{hb17=false}}
window.honorSend17=honorSend17;setInterval(()=>{void honorSend17()},5000);
})();
/*LV1217 END*/
