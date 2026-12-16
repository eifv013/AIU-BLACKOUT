/*TACTICS1216 BEGIN — 전술 탭 개편(사용자 시안 13 TEST 반영): 요원 둘레 장착 칸 8개 + 분류별 모듈 + 모듈 상세 창*/
(()=>{
const CH=window.__T1216C,CAT={'공격':'atk','생존':'sur','기술':'tec','기동':'mob','성장':'grw','특수':'spc'};
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
let tab='공격',busy=false,pend=null;
const sv=()=>currentCombatServerMode()==='server';
const blocked=()=>busy||(typeof serverRecoveryBusy!=='undefined'&&serverRecoveryBusy)||(typeof serverRecoveryBlocked!=='undefined'&&serverRecoveryBlocked)||runAudit?.serverManaged||(typeof combatFinishPending!=='undefined'&&combatFinishPending)||(typeof combatFinishSending!=='undefined'&&combatFinishSending);
async function getState(){
 if(sv()){const q=await cloud.rpc('aiu_tactical_module_status');if(q.error)throw q.error;const s=normalizeModuleStatus(q.data);return {...s,kind:'server'}}
 if(currentCombatServerMode()==='local'){const s=localModuleState();const slots=[0,1,2].map(i=>s.equipped[i]||null);return {slots,equipped:s.equipped,owned:s.owned,levels:{},kind:'local'}}
 const s=starterModuleState();return {slots:s.equipped.slice(),equipped:s.equipped,owned:s.owned,levels:{},kind:'preview'}}
const lvOf=(st,id)=>Math.max(1,st.levels?.[id]||1);
function research(){if(sv())return serverModuleMenu(()=>tactics1216());if(currentCombatServerMode()==='local')return localModuleMenu(()=>tactics1216());return modulePreviewMenu(undefined,0,'','','',()=>tactics1216())}
async function equip(st,id,slot){/* slot: 0부터. id=null 이면 해제 */
 if(blocked())return;busy=true;
 try{if(st.kind==='server'){const q=await cloud.rpc('aiu_tactical_module_equip',{p_module:id,p_slot:slot+1,p_revision:st.revision});if(q.error)throw q.error;sound('equip')}
  else if(st.kind==='local'){const s=localModuleState();const cur=st.slots.slice();cur[slot]=id;progression.localModuleLoadout=cur.filter(Boolean);localPut('aiu-progression-v2',JSON.stringify(progression));sound('equip')}
 }catch(e){window.__t16msg='서버 장착 확인 필요'}finally{busy=false}
 document.getElementById('t16Sheet')?.remove();pend=null;tactics1216()}
function sheet(st,id){document.getElementById('t16Sheet')?.remove();const m=MODULE_PREVIEW_CATALOG.find(x=>x[0]===id);if(!m)return;
 const own=st.owned.includes(id),slot=st.slots.indexOf(id),lv=lvOf(st,id),max=10;
 const ov=$('div','');ov.id='t16Sheet';const inn=$('div','in');ov.append(inn);
 const top=$('div','top');const im=$('img');im.alt='';im.src=CH[CAT[m[2]]];top.append(im);const tx=$('div','','<small></small><b></b><span></span>');tx.querySelector('small').textContent=m[2]+' 모듈';tx.querySelector('b').textContent=m[1];tx.querySelector('span').textContent=own?'Lv.'+lv+' / '+max:'미개방';top.append(tx);inn.append(top);
 const stt=$('div','st');const c1=$('div','','<small>현재</small><b></b>');c1.querySelector('b').textContent=own?modulePreviewEffect(id,lv):'-';stt.append(c1);
 if(lv<max){const c2=$('div','nx','<small>다음</small><b></b>');c2.querySelector('b').textContent=modulePreviewEffect(id,own?lv+1:1);stt.append(c2)}inn.append(stt);
 const bt=$('div','bt');
 const b1=$('button','',slot>=0?'해제':'장착');b1.type='button';b1.disabled=!own||st.kind==='preview';
 b1.onclick=()=>{if(slot>=0)return equip(st,null,slot);const e=st.slots.indexOf(null);if(e>=0)return equip(st,id,e);pend=id;ov.remove();window.__t16msg='바꿀 장착 칸을 누르세요';tactics1216(true)};
 const b2=$('button','go',own?'강화':'개방');b2.type='button';b2.onclick=()=>{ov.remove();research()};
 if(st.kind==='local'){bt.append(b1);bt.classList.add('one')}else bt.append(b1,b2);inn.append(bt);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}
window.tactics1216=async function(keepPend){if(!keepPend)pend=null;const prevSc=document.querySelector('#panel .t16Root')?.scrollTop||0;mode='tactics1216';const wrap=shell('');wrap.dataset.tabAgent='tactical';wrap.classList.add('tabAgent','t16Wrap');
 /* 요원 탭과 같은 틀: 위 제목 + 가운데 스크롤 + 아래 메뉴(뒤로가기·홈 버튼 없음) */
 const head=$('header','rosterHead rosterBrand tabHead','<div><div class="eyebrow">AIU : BLACKOUT / SURVIVORS</div><h2>전술 <small>TACTICS</small></h2></div>');
 const root=$('div','tabBody t16Root');root.insertAdjacentHTML('beforeend',resourceMetrics(['credits','tacticalData','prisms']));wrap.append(head,root);
 const dock=$('nav','rosterDock');dock.setAttribute('aria-label','주요 메뉴');const later=[];
 for(const [key,label,fn] of hqPrimaryRoutes()){const b=uiButton(dock,label,'',fn,key==='tactical'?'active':'');b.insertAdjacentHTML('afterbegin',hqGlyph(key));if(key==='tactical')b.setAttribute('aria-current','page');if(key==='research')later.push(b);if(key==='supply')try{rewardMark(b,clockUsable()&&!shopState().daily.free?1:0)}catch(_){}}
 wrap.append(dock);for(const b of later)try{watchLabDock(b)}catch(_){}const ft=$('footer');ft.textContent='AIU : BLACKOUT v'+(typeof DISPLAY_VERSION!=='undefined'?DISPLAY_VERSION:'');wrap.append(ft);try{fitMetricNumbers(wrap)}catch(_){}
 const msg=$('p','t16Msg');msg.textContent=window.__t16msg||'';window.__t16msg='';root.append(msg);
 let st;try{st=await getState()}catch(e){msg.textContent='서버 모듈 조회 실패';return}
 if(mode!=='tactics1216'||!root.isConnected)return;
 const a=restoreAgent();const rig=$('div','t16Rig');const ag=$('div','t16Ag');const ai=$('img');ai.alt='';ai.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS[a.id]||'';ag.append(ai);rig.append(ag);
 for(let i=0;i<8;i++){const an=-Math.PI/2+i*Math.PI/4,x=50+Math.cos(an)*36,y=50+Math.sin(an)*40;const open=i<st.slots.length,id=open?st.slots[i]:null;
  const s=$('button','t16Sl'+(open?'':' lk')+(open&&!id?' em':'')+(pend&&open?' pick':''));s.type='button';s.style.left=x+'%';s.style.top=y+'%';
  if(id){const m=MODULE_PREVIEW_CATALOG.find(c=>c[0]===id);const im=$('img');im.alt='';im.src=CH[CAT[m[2]]];s.append(im);s.onclick=()=>{if(pend)return equip(st,pend,i);sheet(st,id)}}
  else if(open){s.innerHTML='<span class="pl">+</span>';s.onclick=()=>{if(pend)return equip(st,pend,i)}}
  else{s.innerHTML=LOCK;if(st.kind==='server'&&i===st.slots.length&&typeof MODULE_PREVIEW_SLOT_COSTS!=='undefined'&&MODULE_PREVIEW_SLOT_COSTS[i])s.insertAdjacentHTML('beforeend','<small>'+resourceIcon('prisms')+MODULE_PREVIEW_SLOT_COSTS[i]+'</small>');s.onclick=()=>{if(st.kind==='server')research()}}
  rig.append(s)}
 root.append(rig);const cnt=$('div','t16Cnt');cnt.innerHTML='장착 <b>'+st.equipped.length+' / '+st.slots.length+'</b>';root.append(cnt);
 const tb=$('div','m16Tabs t16Cat');for(const k of Object.keys(CAT)){const b=$('button',k===tab?'on':'');b.type='button';b.textContent=k;b.onclick=()=>{tab=k;tactics1216(!!pend)};tb.append(b)}root.append(tb);
 const g=$('div','t16Grid');for(const [id,name,c] of MODULE_PREVIEW_CATALOG.filter(x=>x[2]===tab)){const own=st.owned.includes(id),eq=st.equipped.includes(id);const card=$('button','t16M'+(own?'':' lock')+(pend===id?' sel':''));card.type='button';
  if(eq)card.append($('span','tg','장착'));const im=$('img');im.alt='';im.src=CH[CAT[c]];card.append(im);const n=$('b');n.textContent=name;card.append(n);const l=$('small');l.textContent=own?'Lv.'+lvOf(st,id):'잠김';card.append(l);card.onclick=()=>sheet(st,id);g.append(card)}
 root.append(g);
 if(st.kind!=='local'){const rb=$('button','t16Res','모듈 연구');rb.type='button';rb.onclick=()=>research();root.append(rb)}
 try{blackLabEntry(root)}catch(_){}
 if(typeof fitShort==='function')fitShort(root);root.scrollTop=prevSc};
/* 전술 탭(아래 메뉴, 본부의 전술 버튼)은 새 화면으로. 고유 무기 개조는 요원 탭 무기 탭에 있음 */
const _hub=hqHub;hqHub=function(kind){if(kind==='tactical')return tactics1216();return _hub.apply(this,arguments)};
})();
/*TACTICS1216 END*/
