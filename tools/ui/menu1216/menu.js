/*MENU1216 BEGIN — 2026-12-16 사용자 OK 시안 반영: 챕터 로드맵 팝업, 도감, 기록실, 요원 상세 탭 (TEST)*/
(()=>{
const A=window.__M1216A;const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const rootNow=()=>panel.firstElementChild;
const setTitle=(root,eb,ti)=>{root.querySelectorAll('.navTitle small').forEach(e=>e.textContent=eb);root.querySelectorAll('.navTitle b').forEach(e=>e.textContent=ti)};
const afterHead=(root,node)=>{const m=root.querySelector(':scope>.resourceMetrics');const nav=root.querySelector(':scope>.navTop');const ref=m||nav;if(ref)ref.after(node);else root.prepend(node)};
const tabsEl=(items,on,cls)=>{const w=$('div','m16Tabs '+(cls||''));for(const [k,label,fn,dot] of items){const b=$('button',k===on?'on':'');b.type='button';b.textContent=label;if(dot)b.append($('i','m16Dot'));b.onclick=ev=>{ev.stopPropagation();if(k!==on)fn()};w.append(b)}return w};
/* 명예 아이콘: 선 아이콘 대신 칠한 별 */
const _ri=resourceIcon;resourceIcon=function(k){return k==='merit'?'<span class="resourceIcon m16Paint" aria-hidden="true"><img alt="" src="'+A.merit+'"></span>':_ri.apply(this,arguments)};

/* ── 1. 전투 준비: 챕터, 구역 번호를 누르면 로드맵 팝업 ── */
const CHN=['최초의 블랙아웃','침식의 확산','도시의 종말','현실의 경계'];
const bossCache={};
function bossArt(s,cb){if(bossCache[s])return cb(bossCache[s]);const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=200;c.getContext('2d').drawImage(im,0,768,320,320,0,0,200,200);bossCache[s]=c.toDataURL('image/webp',.85);cb(bossCache[s])};im.src='fx/r125/m'+String(s).padStart(2,'0')+'.webp'}
const cleared=i=>i+1<STAGES.length?stageOpen(i+1):stageStars(i).some(Boolean);
function roadmap(ch,sel){document.getElementById('m16Road')?.remove();ch=Math.max(0,Math.min(3,ch));if(sel==null)sel=stageIndex;
 const ov=$('div','',null);ov.id='m16Road';const pn=$('div','m16RP');ov.append(pn);
 pn.append($('div','m16RBg'));pn.lastChild.style.backgroundImage='url('+A.mapbg+')';
 const x=$('button','m16RX','<svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>');x.setAttribute('aria-label','닫기');x.type='button';x.onclick=()=>ov.remove();pn.append(x);
 const hd=$('div','m16RH','<small>BLACKOUT MAP / CHAPTER '+(ch+1)+'</small><b></b>');hd.querySelector('b').textContent=CHN[ch];pn.append(hd);
 pn.append(tabsEl(CHN.map((n,i)=>['c'+i,'CH.'+(i+1),()=>{if(stageOpen(i*5))roadmap(i,null)}]),'c'+ch,'m16RT'));
 pn.querySelectorAll('.m16RT button').forEach((b,i)=>{if(!stageOpen(i*5))b.classList.add('lk')});
 const mp=$('div','m16RM');pn.append(mp);const pos=[[28,84],[70,67],[30,50],[70,33],[40,16]];
 for(let k=0;k<4;k++){const a=pos[k],b=pos[k+1],lit=cleared(ch*5+k);for(let t=1;t<6;t++){const d=$('i','m16RD'+(lit?'':' dim'));d.style.left=(a[0]+(b[0]-a[0])*t/6)+'%';d.style.top=(a[1]+(b[1]-a[1])*t/6)+'%';mp.append(d)}}
 let total=0;
 for(let k=0;k<5;k++){const s=ch*5+k,open=stageOpen(s),done=cleared(s),n=stageStars(s).filter(Boolean).length;total+=n;
  const nd=$('button','m16RN'+(open?'':' lock')+(done?' done':'')+(s===stageIndex?' cur':'')+(s===sel?' sel':''));nd.type='button';nd.style.left=pos[k][0]+'%';nd.style.top=pos[k][1]+'%';
  const disc=$('span','m16RDisc'+(done?'':' sun'));disc.style.backgroundImage='url('+(done?'map/g/s'+String(s).padStart(2,'0')+'.webp':(open?A.sun:A.sunlock))+')';
  if(done){/* 그림이 다 불러와지기 전에는 빈 네모(깨진 그림 테두리)가 보이지 않게 숨겨 둠 */const im=$('img');im.alt='';im.style.opacity='0';im.onload=()=>{im.style.opacity='1'};bossArt(s,u=>{im.src=u;if(!im.isConnected)disc.append(im)})}
  nd.append(disc);if(s===stageIndex)nd.prepend($('span','m16RTag','현재'));
  const nm=$('span','m16RName','<small>SECTOR '+String(s+1).padStart(2,'0')+'</small><b></b>');nm.querySelector('b').textContent=open?STAGES[s].name:'미확인 구역';nd.append(nm);
  if(done)nd.append($('span','m16RStar','★'.repeat(n)+'<em>'+'★'.repeat(3-n)+'</em>'));
  nd.append($('span',done?'m16RS ok':open?'m16RS go':'m16RS no',done?'격리 완료':open?'격리 진행':'신호 없음'));
  nd.onclick=ev=>{ev.stopPropagation();if(open)roadmap(ch,s)};mp.append(nd)}
 /* 고른 섹터에서 나오는 전술 모듈 3종 (2026-12-16 사용자 OK 시안 B) */
 pn.classList.add('mdB');{const D=window.AIU_SECTOR_MODULES||[],C={'공격':'atk','생존':'sur','기술':'tec','기동':'mob','성장':'grw','특수':'spc'},CAT=Object.fromEntries((typeof MODULE_PREVIEW_CATALOG!=='undefined'?MODULE_PREVIEW_CATALOG:[]).map(r=>[r[0],r])),T=window.__T1216C||{};
  const box=$('div','m16MD','<div class="h"><b></b><small>MODULE DROP</small></div><div class="r"></div>');box.querySelector('b').textContent='SECTOR '+String(sel+1).padStart(2,'0')+' 획득 모듈';
  for(const id of (D[sel]||[])){const r=CAT[id];if(!r)continue;const c=$('div','c','<img alt=""><span><b></b><small></small></span>');{const mi=c.querySelector('img'),u=T[C[r[2]]]||'';if(u)mi.src=u;else mi.remove()}c.querySelector('b').textContent=r[1];c.querySelector('small').textContent=r[2];box.querySelector('.r').append(c)}
  pn.append(box)}
 const ft=$('div','m16RF','<b>★ '+total+' / 15</b>');const go=$('button','m16RGo','이동');go.type='button';go.disabled=!stageOpen(sel)||Math.floor(sel/5)!==ch;
 go.onclick=()=>{ov.remove();if(stageOpen(sel)){stageIndex=sel;chapterIndex=Math.floor(sel/5);setup()}};ft.append(go);pn.append(ft);
 ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov)}
window.aiuRoadmap1216=roadmap;
/* 섹터별 획득 모듈 (20개 섹터, 24종 모두 들어감). 드롭 시스템이 이 표를 같이 쓴다 */
window.AIU_SECTOR_MODULES=[['fire','health','magnet'],['crit','armor','speed'],['range','credit','fire'],['elite','health','crit'],['armor','range','elite'],
 ['critpower','heal','speed'],['cool','duration','magnet'],['xp','core','credit'],['critpower','cool','armor'],['core','heal','elite'],
 ['velocity','evade','crit'],['slowres','mastery','range'],['boss','velocity','cool'],['evade','slowres','xp'],['mastery','boss','critpower'],
 ['pierce','barrier','fire'],['shield','artifact','duration'],['pierce','shield','velocity'],['barrier','artifact','boss'],['pierce','artifact','barrier']];
/* 챕터 이름만 로드맵을 연다. 구역 번호는 원래대로 바로 선택 (2026-12-16 사용자 지시) */
document.addEventListener('click',e=>{if(mode!=='setup')return;const nm=e.target.closest('.b2ChName');if(!nm)return;e.stopPropagation();e.preventDefault();roadmap(Math.floor(stageIndex/5),stageIndex)},true);

/* ── 2. 도감: 분류 탭 한 화면 ── */
const CX=[['agent','요원','agent'],['weapon','무기','tactical'],['skill','스킬','research'],['item','아이템','supply'],['relic','유물','honor'],['anomaly','이상현상','record']];
const cxGo={agent:()=>databaseMenu(),weapon:()=>signatureCodex(),skill:()=>showCodex(false),item:()=>itemCodex(),relic:()=>artifactCodex(),anomaly:()=>anomalyCodex()};
function cxStrip(on){const w=$('div','m16Cat');for(const [k,l,g] of CX){const b=$('button',k===on?'on':'',hqGlyph(g)+'<span>'+l+'</span>');b.type='button';if(k==='agent'&&masteryRewardCount())b.append($('i','m16Dot'));b.onclick=ev=>{ev.stopPropagation();if(k!==on)cxGo[k]()};w.append(b)}return w}
databaseMenu=function(){mode='database';const root=shell('<div class="eyebrow">AIU / ARCHIVE</div><h2>도감</h2>');root.classList.add('m16Root');back(root,menu);
 root.append(cxStrip('agent'));const own=AGENTS.filter(owned).length;
 const col=$('div','m16Col','<div><small>수집</small><b>'+own+' / '+AGENTS.length+'</b><span class="m16Bar"><i style="width:'+(own/AGENTS.length*100)+'%"></i></span></div><div class="m16Bn"><small>수집 보너스</small><b>체력 +'+(progression.codexHp||0)+'</b></div>');root.append(col);
 let team=window.__m16team||0;const TEAMS=[[0,'전체'],[1,'공격'],[2,'방어'],[3,'지원'],[4,'특수']];
 root.append(tabsEl(TEAMS.map(([v,l])=>['t'+v,l,()=>{window.__m16team=v;databaseMenu()}]),'t'+team));
 const g=$('div','m16Grid');const P=agentArtPack?.profiles||{};
 for(const a of AGENTS.filter(a=>!team||a.team===team)){const c=$('button','m16Card'+(owned(a)?'':' lock'));c.type='button';const im=$('img');im.alt='';im.src=P[a.id]||HQ_PORTRAITS[a.id]||'';c.append(im);const n=$('b');n.textContent=a.name;c.append(n);if(owned(a)&&masteryRewardCount(a))c.append($('i','m16Dot'));c.onclick=()=>agentRoster(a.id);g.append(c)}
 root.append(g);requestAnimationFrame(()=>fitShort(root));if(!agentArtPack)void loadAgentArtPack().then(()=>{if(mode==='database')databaseMenu()})};
for(const [fn,key] of [['signatureCodex','weapon'],['itemCodex','item'],['artifactCodex','relic'],['anomalyCodex','anomaly']]){const o=window[fn];window[fn]=function(){const r=o.apply(this,arguments);const root=rootNow();if(root){root.classList.add('m16Root');setTitle(root,'AIU / ARCHIVE','도감');afterHead(root,cxStrip(key))}return r};}
/* 예전 '요원 도감' 목록, 작전 안내도 도감 안에서만 */

/* ── 3. 기록실: 업적 / 작전 기록 / 명예 상점 탭 ── */
/* 2026-12-19 작전 기록은 본부 위 '작전 기록' 버튼으로 따로(사용자 지시), 여기는 업적 / 명예 상점만 */const RT=[['honor','업적',()=>honorMenu(menu)],['shop','명예 상점',()=>honorShop(menu)]];
function recTabs(on){return tabsEl(RT.map(([k,l,f])=>[k,l,f,k==='honor'&&honorReady().length>0]),on)}
const _hm=honorMenu;honorMenu=function(returnTo){const r=_hm.call(this,menu);const root=rootNow();if(root&&mode==='honor'){root.classList.add('m16Root','m16Rec');setTitle(root,'AIU / HONOR','칭호 및 업적');
  if(!root.querySelector(':scope>.resourceMetrics')){const t=document.createElement('div');t.innerHTML=resourceMetrics(['credits','merit','prisms']);root.querySelector(':scope>.navTop')?.after(t.firstElementChild)}
  afterHead(root,recTabs('honor'));
  root.querySelectorAll(':scope>.uicard.details').forEach(e=>e.classList.add('m16Hide'));root.querySelectorAll(':scope>.resourceCard').forEach(e=>e.classList.add('m16Hide'));
  root.querySelectorAll('.honorCard').forEach(c=>{const b=c.querySelector('button');if(!b)return;const t=b.querySelector('b,strong')||b;const s=(b.textContent||'').trim();const nt=s.startsWith('✓')?'장착 중':s==='칭호 장착'?'장착':s==='칭호 수령'?'받기':s==='미달성'?'진행':s;if(t.childNodes.length<=1)t.textContent=nt;else b.firstChild.textContent=nt;if(s==='칭호 수령')b.classList.add('m16Go');const rw=c.querySelector('.honorMeritReward>span:last-child');if(rw){const m=rw.textContent.match(/\+(\d+)/);if(m)rw.textContent=m[1]}});
  [...root.children].forEach(e=>{const tx=e.textContent||'';if(e.tagName!=='NAV'&&!e.classList.contains('resourceMetrics')&&(/^\s*보유 명예 점수/.test(tx)||(e.tagName==='BUTTON'&&/^\s*명예 상점/.test(tx))))e.classList.add('m16Hide')})}
 return r};
const _rm=recordsMenu;recordsMenu=function(){const r=_rm.apply(this,arguments);const root=rootNow();if(root&&mode==='records'){root.classList.add('m16Root');setTitle(root,'AIU / ARCHIVE','작전 기록')}return r};
const _hs=honorShop;honorShop=function(){const r=_hs.call(this,menu);const root=rootNow();if(root&&mode==='honorShop'){root.classList.add('m16Root');setTitle(root,'AIU / HONOR','칭호 및 업적');afterHead(root,recTabs('shop'))}return r};

/* ── 4. 요원 상세: 프로필 크게 + 정보 / 특성 / 무기 / 숙련 탭 (전신 일러스트는 판매용이라 넣지 않음) ── */
function agentHead(root,a,on,ret){root.classList.add('m16Root','m16Agent');
 root.querySelectorAll(':scope>select.personnelSelect,:scope>.uicard.details,:scope>.agentSummary').forEach(e=>e.classList.add('m16Hide'));[...root.children].forEach(e=>{if(/ACTIVE AGENT/.test(e.textContent||'')&&e.tagName!=='NAV'&&e.children.length<8)e.classList.add('m16Hide')});
 setTitle(root,'AIU / AGENT','요원');
 const h=$('div','m16Hero');const im=$('img');im.alt='';im.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS[a.id]||'';h.append(im);
 const n=$('div','m16HN','<small></small><b></b>');n.querySelector('small').textContent=traitText(a);n.querySelector('b').textContent=a.name;h.append(n);
 if(currentIdentity()?.representative===a.id)h.append($('span','m16Rep','대표 요원'));
 const tabs=tabsEl([['info','정보',()=>agentRoster(a.id)],['trait','특성',()=>personnelMenu(a,0,ret),traitTodo17(a)>0],['arm','무기',()=>armoryMenu(a,ret),armTodo17(a)>0],['mas','숙련',()=>masteryTab17(a,ret),masteryRewardCount(a)>0]],on);
 const ref=root.querySelector(':scope>.resourceMetrics')||root.querySelector(':scope>.navTop');ref.after(h);h.after(tabs);
 /* 특성, 무기 탭: 메뉴 머리줄과 재화 줄까지만 고정, 프로필부터 아래는 모두 스크롤 (2026-12-16 사용자 지시). 정보, 숙련은 건드리지 않음 */
 if(on==='trait'||on==='arm'||on==='mas'){const nav=root.querySelector(':scope>.navTop'),rm=root.querySelector(':scope>.resourceMetrics');const sc=$('div','m16Scroll');
  [...root.children].filter(e=>e!==nav&&e!==rm&&!e.classList.contains('navOriginalTitle')).forEach(e=>sc.append(e));root.append(sc);root.classList.add('m16Fix');
  const key='m16s_'+mode+'_'+a.id;sc.scrollTop=window[key]||0;sc.addEventListener('scroll',()=>{window[key]=sc.scrollTop},{passive:true});panel.scrollTop=0}
 if(!agentArtPack)void loadAgentArtPack().then(pk=>{const s=pk?.profiles?.[a.id];if(s&&im.isConnected)im.src=s})}
const _pm=personnelMenu;personnelMenu=function(a,branch,ret){const r=_pm.apply(this,arguments);const root=rootNow();a=a||restoreAgent();if(root&&mode==='personnelTree'){agentHead(root,a,'trait',ret);traitTab17(root,a,branch||0,ret)}return r};
const _am=armoryMenu;armoryMenu=function(a,ret){const r=_am.apply(this,arguments);const root=rootNow();a=a||restoreAgent();if(root&&mode==='armory'){agentHead(root,a,'arm',ret);
  const sc=[...root.querySelectorAll('.uicard')].find(c=>c.querySelector('small')?.textContent.startsWith('SIGNATURE ARMORY'));
  if(sc){const v=armoryState(a),lv=v.selected===null?0:v.levels[v.selected];const w=$('div','m16Wp');const art=$('div','m16WpArt');const g=skillGlyph(a.weapon);const gi=g.querySelector('img');if(gi){const i2=$('img');i2.alt='';i2.src=gi.src;art.append(i2)}else art.append(g);w.append(art);
   const nm=$('div','m16WpN','<b></b><small></small>');nm.querySelector('b').textContent=signatureName(a);nm.querySelector('small').textContent=ARMORY_RANKS[lv]+' / 개조 '+lv+' / 5';w.append(nm);
   const t=$('div','m16Tier');for(let i=1;i<=5;i++)t.append($('i',i<=lv?'on':''));w.append(t);sc.replaceWith(w)}armTab17(root,a,ret)}
 return r};
/* ── 재화 이름(예: 전술 데이터 코어)이 칸에서 두 줄로 꺾이지 않게: 한 줄 고정, 넘치면 글씨를 줄임(최소 9px) ── */
function fitMetricLabels(root){if(!root)return;root.querySelectorAll('.metric small').forEach(el=>{el.style.whiteSpace='nowrap';el.style.fontSize='';el.style.letterSpacing='';let size=parseFloat(getComputedStyle(el).fontSize)||12,g=0;while(el.scrollWidth>el.clientWidth+0.5&&size>9&&g++<10){size-=.5;el.style.fontSize=size+'px'}if(el.scrollWidth>el.clientWidth+0.5)el.style.letterSpacing='-.4px'})}
/* 짧은 이름, 버튼 설명이 좁은 칸에서 두 줄로 꺾이면: 한 줄로 두고 글씨를 줄임(최소 9px), 그래도 안 들어가면 원래대로 */
function fitShort(root){if(!root)return;root.querySelectorAll('.m16Card b, .choicegrid button>small, .choicegrid button>b, button[data-module-state]>small, button[data-module-state]>b').forEach(el=>{if(el.children.length)return;const r=document.createRange();r.selectNodeContents(el);const lines=new Set([...r.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top))).size;if(lines<2&&el.scrollWidth<=el.clientWidth+0.5)return;el.style.whiteSpace='nowrap';let size=parseFloat(getComputedStyle(el).fontSize)||12,g=0;while(el.scrollWidth>el.clientWidth+0.5&&size>9&&g++<12){size-=.5;el.style.fontSize=size+'px'}if(el.scrollWidth>el.clientWidth+0.5){el.style.fontSize='';const t=el.textContent;if(t.includes(' / ')){/* ' / '로 이어진 설명은 그 자리에서 줄을 나눔 */el.textContent='';t.split(' / ').forEach((p,i)=>{const s=document.createElement('span');s.style.cssText='display:block;white-space:nowrap';s.textContent=p;el.append(s)});el.style.whiteSpace=''}else el.style.whiteSpace=''}})}
const _fmn=fitMetricNumbers;fitMetricNumbers=function(root){_fmn.apply(this,arguments);try{fitMetricLabels(root);fitShort(root);requestAnimationFrame(()=>{try{fitShort(root)}catch(_){}})}catch(_){}};
window.fitMetricLabels1216=fitMetricLabels;
/*AG1217 BEGIN — 2026-12-17 요원 특성 / 무기 / 숙련 탭 개편, 할 일 느낌표, 특성·무기 슬롯 확장 */
const TONE17=['#b99aef','#82d8bd','#e4bf7e'];
const num17=n=>Number(n).toLocaleString('ko-KR');
const dur17=m=>m>=1440?(m/1440|0)+'일'+(m%1440?' '+((m%1440)/60|0)+'시간':''):m>=60?(m/60|0)+'시간'+(m%60?' '+(m%60)+'분':''):m+'분';
const cost17=list=>$('span','a17Cost',list.map(([k,v,ok])=>resourceIcon(k)+'<i'+(ok?'':' class="no"')+'>'+num17(v)+'</i>').join(''));
const chip17=(t,ok)=>{const c=$('span','a17Chip'+(ok?' ok':''));c.textContent=t;return c};
const toast17=t=>{document.querySelector('.ad17Toast')?.remove();const o=$('div','ad17Toast');o.textContent=t;document.body.append(o);setTimeout(()=>o.remove(),1800)};
const btn17=(t,cls,fn,dis)=>{const b=$('button','a17Btn '+(cls||''));b.type='button';b.textContent=t;b.disabled=!!dis;b.onclick=ev=>{ev.stopPropagation();fn()};return b};
function traitCan17(a,v,x){return !v.unlocked.includes(x.id)&&!devJob('trait',a.id,x.id)&&masteryLevel(a)>=x.need&&(x.rank===0||v.unlocked.includes(x.branch+'-'+(x.rank-1)))&&profile.credits>=x.cr&&(progression.tacticalData||0)>=x.data}
function armCan17(a,v,o){const lv=v.levels[o.id],c=armoryCost(lv);return lv<5&&!devJob('armory',a.id,o.id)&&masteryLevel(a)>=c.need&&armoryGate(a,c)&&profile.credits>=c.cr&&(progression.alloy||0)>=c.alloy}
const done17=(kind,a)=>clockUsable()?devJobs(kind).filter(j=>j.agent===a.id&&devRemaining(j)<=0).length:0;
/* 느낌표 기준: 다 된 작업 수령, 빈 장착 칸에 넣을 것이 있음, 빈 연구 슬롯이 있고 바로 시작할 수 있는 것이 있음 */
function traitTodo17(a){if(!owned(a))return 0;const v=personnelState(a);let n=done17('trait',a);if(v.equipped.length<trCap()&&v.unlocked.some(id=>!v.equipped.includes(id)))n++;if(devFree('trait')&&personnelNodes(a).some(x=>traitCan17(a,v,x)))n++;return n}
function armTodo17(a){if(!owned(a))return 0;const v=armoryState(a),os=armoryOptions(a);let n=done17('armory',a);if(v.selected===null&&os.some(o=>v.levels[o.id]>0))n++;if(devFree('armory')&&os.some(o=>armCan17(a,v,o)))n++;return n}
function agentTodo17(a){try{return traitTodo17(a)+armTodo17(a)+masteryRewardCount(a)}catch(_){return 0}}
window.__aiuAgentTodo=agentTodo17;window.__aiuTraitTodo=traitTodo17;window.__aiuArmTodo=armTodo17;
/* 슬롯 현황 + 슬롯 확장 줄 (원래 개발 메뉴에만 있던 '추가 슬롯 개방') */
function slots17(kind,label,redo){const w=$('div','a17Slots');growthSlotStrip(w,devSlots(kind),devJobs(kind).length,3,label);const lv=devSlots(kind);if(lv<3){const cr=lv===1?10000:35000,m=lv===1?20:60,sec=lv===1?4:9,open=stageOpen(sec),mk=DEV_MATERIAL[kind];
  const c=$('div','uicard growthWorkCard r16Up','<b>슬롯 확장</b><small><span></span></small>');c.dataset.workState='locked';const sp=c.querySelector('small span');sp.textContent='SECTOR '+String(sec+1).padStart(2,'0')+' 개방';sp.className=open?'ok':'';
  c.append($('span','r16UpC',resourceIcon('credits')+'<i>'+num17(cr)+'</i>'+resourceIcon(mk)+'<i>'+m+'</i>'));
  const b=$('button','','<b>확장</b>');b.type='button';b.disabled=!open||profile.credits<cr||(progression[mk]||0)<m;b.onclick=async()=>{if(confirm('슬롯 확장 비용을 사용하시겠습니까?')&&await devUnlock(kind))redo()};c.append(b);w.append(c)}return w}
function row17(no,name,desc,tone){const r=$('div','a17Row');if(tone)r.style.setProperty('--t',tone);const top=$('div','a17Top');if(no){const ic=$('span','a17Ic');const im=$('img');im.alt='';im.src='ui/trait/'+no+'.webp?v=1217';ic.append(im);top.append(ic)}const tx=$('div','a17Tx','<b></b><small></small>');tx.querySelector('b').textContent=name;tx.querySelector('small').textContent=desc;top.append(tx);r.append(top);r._top=top;r._tx=tx;return r}
function job17(r,j){const w=$('div','a17Job');devJobCard(w,j);r.append(w);r.classList.add('busy')}
/* 특성 탭 */
/* 특성 장착 칸 수: 서버(aiu_personnel_slot_status)의 capacity(기본 2), 3~5번 칸은 연구로 엶. 로컬 시험은 5칸 */
let TRS=null,trAt=0;const trCap=()=>{try{if(currentCombatServerMode()==='server')return TRS?Math.max(2,Math.min(PERSONNEL_CAP,TRS.capacity|0)):2}catch(_){}return PERSONNEL_CAP};
async function trLoad(cb,force){try{if(currentCombatServerMode()!=='server'||!cloud)return;if(!force&&TRS&&Date.now()-trAt<20000)return;trAt=Date.now();const q=await cloud.rpc('aiu_personnel_slot_status');if(q.error)throw q.error;TRS=q.data;cb&&cb()}catch(e){console.warn('trait slots',e)}}
const TR_ERR={'Insufficient materials':'재화가 부족해요','Insufficient prisms':'프리즘이 부족해요','Mastery required':'숙련 레벨이 부족해요','Research already active':'이미 칸 연구를 하고 있어요','Research not complete':'아직 연구가 끝나지 않았어요','Slot unavailable':'지금 열 수 있는 칸이 아니에요','Agent not owned':'보유하지 않은 요원이에요','Save version conflict':'저장 정보가 바뀌었어요, 다시 시도해 주세요'};
function trSlotPop(a){const slot=trCap()+1,T=TRS&&TRS.next_terms,R=TRS&&TRS.research;if(!T){toast17('열 수 있는 칸이 없어요');return}
 document.getElementById('r19Det')?.remove();const ov=$('div','','<div class="bx tr19"><div class="r19H"><b></b></div><div class="kv"></div><div class="bt"></div><button type="button" class="x" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>');ov.id='r19Det';ov.querySelector('.r19H b').textContent='장착 '+slot+'번 칸 열기';
 const kv=ov.querySelector('.kv'),add=(k,html)=>{const d=$('div','','<span></span><b></b>');d.children[0].textContent=k;d.children[1].innerHTML=html;kv.append(d)};
 let lv=1;try{lv=masteryLevel(a)}catch(_){}add('조건',a.name+' 숙련 Lv.'+T.mastery+(lv>=T.mastery?'':' <em class="no">(현재 '+lv+')</em>'));
 const bt=ov.querySelector('.bt'),B=(t,cls,fn,dis)=>{const b=$('button',cls,t);b.type='button';b.disabled=!!dis;b.onclick=async()=>{b.disabled=true;await fn();};bt.append(b);return b};
 const act=async(action)=>{try{const q=await cloud.rpc('aiu_personnel_slot_action',{p_request:crypto.randomUUID(),p_version:cloudVersion,p_action:action,p_slot:slot,p_agent:a.id});if(q.error)throw q.error;const x=q.data;if(!x||x.success!==true)throw Error('응답 오류');if(x.save_data&&Number.isSafeInteger(x.save_version)){applySave(x.save_data);cloudVersion=x.save_version;cloudDirty=false}TRS=x.status||TRS;trAt=Date.now();ov.remove();toast17(action==='start'?'칸 연구를 시작했어요':slot+'번 칸이 열렸어요');try{personnelMenu(a,0)}catch(_){}}catch(e){toast17(TR_ERR[e&&e.message]||'처리하지 못했어요, 잠시 후 다시 시도해 주세요');ov.remove()}};
 const done=R&&new Date(R.completes_at)<=new Date();
 if(R){const left=Math.max(0,new Date(R.completes_at)-Date.now()),h=Math.floor(left/3600000),m=Math.ceil(left%3600000/60000);add('연구',done?'완료':'남은 시간 '+(h?h+'시간 ':'')+m+'분');}
 else add('연구',resourceIcon('credits')+' '+num17(T.credits)+'  '+resourceIcon('tacticalData')+' '+num17(T.tacticalData)+'  / '+(T.minutes>=1440?T.minutes/1440+'일':T.minutes/60+'시간'));
 if(done)B('받기','ok',()=>act('claim'));else if(!R)B('연구 시작','ok',()=>act('start'),lv<T.mastery||profile.credits<T.credits||(progression.tacticalData||0)<T.tacticalData);
 B('<span>즉시 열기</span>'+resourceIcon('prisms')+'<i>'+num17(T.prisms)+'</i>','pr',async()=>{if(await aiuPrismAsk(slot+'번 특성 칸 즉시 열기',T.prisms))return act('purchase');bt.querySelectorAll('button.pr').forEach(b=>b.disabled=false)},lv<T.mastery||(progression.prisms||0)<T.prisms);
 ov.onclick=e=>{if(e.target===ov||e.target.closest('.x'))ov.remove()};document.body.append(ov)}
/* 서버 오류 영어 문장을 한국어로(게임 확인 창) */
const ERR_KO={'Trait equipment limit reached':'장착 칸이 가득 찼어요','Trait not unlocked':'아직 연구하지 않은 특성이에요','Invalid trait equipment request':'장착하지 못했어요, 다시 시도해 주세요','Insufficient credits':'크레딧이 부족해요','Insufficient cores':'에테르가 부족해요','Insufficient merit':'명예 점수가 부족해요',...TR_ERR};
const koFix=(()=>{const d=document.getElementById('gameDlg');if(!d)return;d.querySelectorAll('p,div,b,span').forEach(e=>{if(e.children.length)return;const t=(e.textContent||'').trim();if(ERR_KO[t])e.textContent=ERR_KO[t];else if(/^[A-Z][A-Za-z ,.'-]{8,}$/.test(t))e.textContent='처리하지 못했어요, 잠시 후 다시 시도해 주세요'})});const koOb=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.id==='gameDlg'||n.nodeType===1&&n.querySelector&&n.querySelector('#gameDlg'))koFix()});koOb.observe(document.body,{childList:true});
function traitTab17(root,a,branch,ret){const sc=root.querySelector('.m16Scroll');if(!sc)return;const secs=[...sc.querySelectorAll(':scope>section')];if(secs.length<3)return;const v=personnelState(a),redo=()=>{if(mode==='personnelTree')personnelMenu(a,branch,ret)};
 const h=secs[0].querySelector('h3');if(h){h.textContent='';h.className='a17H';h.append($('b','','장착 특성'),$('span','',v.equipped.length+' / '+trCap()))}

 secs[1].querySelector('h3')?.classList.add('m16Hide');secs[1].querySelectorAll('.selectedMark').forEach(e=>e.remove());secs[1].classList.add('a17Br');
 const list=$('div','a17List');list.append(slots17('trait','특성 연구 슬롯',redo));
 const change=async id=>{if(!v.equipped.includes(id)&&v.equipped.length>=trCap()){toast17('장착 칸이 가득 찼어요');return}await personnelEquip(a,id);redo()};const tree=branch<2?a.traits[branch]:8,all=personnelNodes(a);
 /* 장착 칸: 아이콘 + 이름 한 줄 (요원 이름 접두어는 뺌) */
 const lo=secs[0].querySelector('.traitLoadout');if(lo){lo.textContent='';lo.classList.add('a17Lo');window.__trLo=()=>{try{if(lo.isConnected){lo.dataset.cap=trCap()}}catch(_){}};trLoad(()=>{if(lo.isConnected&&String(trCap())!==lo.dataset.cap)try{redo()}catch(_){}});lo.dataset.cap=trCap();for(let i=0;i<PERSONNEL_CAP;i++){const n=all.find(x=>x.id===v.equipped[i]);if(!n&&i>=trCap()){const c=$(i===trCap()?'button':'div','a17Sl a17Lk'+(i===trCap()?' nx':''),'<i class="a17LkI"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z" fill="currentColor"/></svg></i>'+(i===trCap()?'<small>'+(i+1)+'번 칸</small>':''));if(i===trCap()){c.type='button';c.onclick=ev=>{ev.stopPropagation();trSlotPop(a)}}lo.append(c);continue}const c=$(n?'button':'div','a17Sl'+(n?' on':''));if(n){c.type='button';const im=$('img');im.alt='';im.src='ui/trait/'+(n.branch<2?a.traits[n.branch]:8)+'_'+n.rank+'.webp?v=1217';const nm=$('span');nm.textContent=n.name.replace(a.name+' / ','');c.append(im,nm);c.onclick=ev=>{ev.stopPropagation();change(n.id)}}else{const pl=$('i','a17Plus','<svg viewBox="0 0 24 24" fill="#cdbbe8"><path d="M10.6 3h2.8v7.6H21v2.8h-7.6V21h-2.8v-7.6H3v-2.8h7.6z"/></svg>');c.append(pl)}lo.append(c)}}
 for(const n of personnelNodes(a).filter(x=>x.branch===branch)){const un=v.unlocked.includes(n.id),eq=v.equipped.includes(n.id),lvOk=masteryLevel(a)>=n.need,prevOk=n.rank===0||v.unlocked.includes(n.branch+'-'+(n.rank-1)),job=devJob('trait',a.id,n.id);
  const r=row17(tree+'_'+n.rank,n.name.replace(a.name+' / ',''),n.desc,TONE17[branch]);
  if(job&&!un){job17(r,job)}
  else if(un){r.classList.add('own');if(eq)r.classList.add('eq');/* 장착된 것은 '해제', 칸이 다 차도 장착 버튼은 살려 두고 누르면 알림 */r._top.append(btn17(eq?'해제':'장착',eq?'off':'go',()=>{if(!eq&&v.equipped.length>=PERSONNEL_CAP){toast17('장착 칸이 가득 찼어요');return}change(n.id)}))}
  else{if(!lvOk||!prevOk)r.classList.add('lock');const up=$('div','a17Up');const l=$('div','a17UpL');if(!lvOk)l.append(chip17('숙련 Lv.'+n.need,false));if(!prevOk)l.append(chip17('이전 단계',false));
   l.append(cost17([['credits',n.cr,profile.credits>=n.cr],['tacticalData',n.data,(progression.tacticalData||0)>=n.data]]),$('span','a17Time',dur17(DEV_TIMES.trait[n.rank])));up.append(l);
   /* 재화만 모자라면 버튼을 살려 두고 부족 창(광고 보충)을 띄움 */const lack=lvOk&&prevOk&&devFree('trait')&&window.aiuNeed?(profile.credits<n.cr?['credits',n.cr]:(progression.tacticalData||0)<n.data?['tacticalData',n.data]:null):null;
   up.append(lack?btn17('연구','go',()=>aiuNeed(lack[0],lack[1],redo)):btn17('연구','go',async()=>{if(confirm(n.name+' 연구 비용을 사용하시겠습니까?')&&await personnelBuy(a,n.id))redo()},!traitCan17(a,v,n)||!devFree('trait')));r.append(up)}
  list.append(r)}
 secs[2].replaceWith(list);
 /* 갈래 탭 느낌표: 그 갈래에 장착할 특성이 있거나(빈 칸이 있을 때) 지금 시작할 수 있는 연구가 있으면 */
 secs[1].querySelectorAll('button').forEach((bt,i)=>{bt.querySelector(':scope>.a17Bang')?.remove();const ns=all.filter(x=>x.branch===i);const can=(v.equipped.length<trCap()&&ns.some(x=>v.unlocked.includes(x.id)&&!v.equipped.includes(x.id)))||(devFree('trait')&&ns.some(x=>traitCan17(a,v,x)))||ns.some(x=>{const j=devJob('trait',a.id,x.id);return j&&clockUsable()&&devRemaining(j)<=0});if(can)bt.append($('i','a17Bang','!'))})}
/* 무기 탭 */
function armTab17(root,a,ret){const sc=root.querySelector('.m16Scroll');if(!sc)return;const sec=sc.querySelector(':scope>section');if(!sec)return;const v=armoryState(a),redo=()=>{if(mode==='armory')armoryMenu(a,ret)};
 const list=$('div','a17List');list.append(slots17('armory','무기 개조 슬롯',redo));
 for(const o of armoryOptions(a)){const lv=v.levels[o.id],c=armoryCost(lv),job=devJob('armory',a.id,o.id),sel=v.selected===o.id;
  const r=row17('',o.name,o.desc,ARMORY_TONES[lv]);const pp=$('span','a17Pips');for(let i=1;i<=5;i++)pp.append($('i',i<=lv?'on':''));r._tx.append(pp);
  r._top.append($('span','a17Lv','Lv.'+lv));
  if(lv>0){if(sel)r.classList.add('eq');r._top.append(btn17(sel?'해제':'장착',sel?'off':'go',async()=>{await armoryEquip(a,o.id);redo()}))}
  if(job)job17(r,job);
  else if(lv<5){const up=$('div','a17Up');const l=$('div','a17UpL');const mOk=masteryLevel(a)>=c.need,gOk=armoryGate(a,c);if(!mOk)l.append(chip17('숙련 Lv.'+c.need,false));if(!gOk)l.append(chip17('SECTOR '+String(c.sector+1).padStart(2,'0')+' '+DIFF[c.diff].name+' 클리어',false));
   l.append(cost17([['credits',c.cr,profile.credits>=c.cr],['alloy',c.alloy,(progression.alloy||0)>=c.alloy]]),$('span','a17Time',dur17(DEV_TIMES.armory[lv]||0)));up.append(l);
   const lack=mOk&&gOk&&devFree('armory')&&window.aiuNeed?(profile.credits<c.cr?['credits',c.cr]:(progression.alloy||0)<c.alloy?['alloy',c.alloy]:null):null;
   up.append(lack?btn17('개조','go',()=>aiuNeed(lack[0],lack[1],redo)):btn17('개조','go',async()=>{if(confirm(o.name+' 개조 비용을 사용하시겠습니까?')&&await armoryUpgrade(a,o.id))redo()},!armCan17(a,v,o)||!devFree('armory')));r.append(up)}
  else{const nb=r.querySelector('.a17Tx b');const c=chip17('MAX',true);c.classList.add('a17Max');(nb||r._top).append(c)}/* 최대는 이름 옆에 */
  list.append(r)}
 sec.replaceWith(list)}
/* 숙련 탭 (예전 팝업을 탭 화면으로) */
function masteryTab17(a,ret){a=a||restoreAgent();if(!owned(a))return;ret=ret||(()=>agentRoster(a.id));mode='agentMastery';const root=shell('<div class="eyebrow">AIU / AGENT</div><h2>요원</h2>'+resourceMetrics(['credits','merit','prisms']));back(root,ret);agentHead(root,a,'mas',ret);
 const sc=root.querySelector('.m16Scroll')||root;const lv=masteryLevel(a),worn=mTitle130(a),xp=progression.mastery[a.id]||0,lo=masteryThreshold(lv),hi=masteryThreshold(lv+1);
 const got=M130.reduce((s,n,i)=>s+(progression.masteryClaims[a.id+':'+n]?P130[i]:0),0),all=P130.reduce((s,n)=>s+n,0);
 const hd=$('div','a17Mas','<div class="a17MasL"><small>숙련</small><b>Lv.'+lv+'</b></div><div class="a17MasR"><span class="a17MasX">'+(lv>=100?'MAX':num17(xp-lo)+' / '+num17(hi-lo)+' XP')+'</span><span class="m16Bar"><i style="width:'+(lv>=100?100:Math.max(0,Math.min(100,(xp-lo)/(hi-lo||1)*100)))+'%"></i></span></div><div class="a17MasP">'+resourceIcon('prisms')+'<i>'+got+' / '+all+'</i></div>');sc.append(hd);
 const list=$('div','a17List');let busy=false;
 M130.forEach((n,i)=>{const g=progression.masteryClaims[a.id+':'+n],ready=!g&&lv>=n;const r=$('div','a17Row a17M'+(g?' own':ready?' ready':' lock'));const top=$('div','a17Top');top.append($('span','a17Lv','Lv.'+n));const tx=$('div','a17Tx','<b></b>');tx.querySelector('b').textContent=T130[i];top.append(tx,cost17([['prisms',P130[i],true]]));
  top.append(btn17(g?(worn===n?'장착 중':'장착'):ready?'받기':'미달성',g?(worn===n?'on':'go'):ready?'gold':'',async()=>{if(busy)return;busy=true;try{
    if(g){const t=M130.filter(l=>progression.masteryClaims[a.id+':'+l]).at(-1);localPut(mKey130(a),t+':'+(worn===n?0:n))}
    else if(currentCombatServerMode()==='server'){await agentGrowthRequest('single',a.id,n)}
    else if(masteryClaim(a,n)){saveProfile();saveProgress()}
    if(!g&&progression.masteryClaims[a.id+':'+n])localPut(mKey130(a),M130.filter(l=>progression.masteryClaims[a.id+':'+l]).at(-1)+':'+n);
    if(mode==='agentMastery'||mode==='agentRoster')masteryTab17(a,ret)}finally{busy=false}},!g&&!ready));
  r.append(top);list.append(r)});
 sc.append(list)}
mPopup130=function(a){masteryTab17(a)};
/* 느낌표 칠하기: 아래 메뉴 '요원', 요원 목록 화면의 특성 / 무기 개조 / 숙련 보상 버튼 */
let paint17Busy=false,paint17Q=0;
function mark17(b,n,tip){const has=b.querySelector(':scope>.rewardDot');if(!n){if(has&&has.dataset.a17){has.remove();b.classList.remove('rewardPending')}return}if(has)return;rewardMark(b,n);const m=b.querySelector(':scope>.rewardDot');if(m){m.dataset.a17='1';m.title=tip;m.setAttribute('aria-label',tip)}}
function paint17(){if(paint17Busy)return;paint17Busy=true;try{let total=0;for(const a of AGENTS)if(owned(a))total+=agentTodo17(a);
  document.querySelectorAll('nav.hqDock button,nav.rosterDock button').forEach(b=>{if((b.querySelector('b')?.textContent||'').trim()==='요원')mark17(b,total,'요원 할 일 '+total+'개')});
  if(mode==='agentRoster'){/* 위 칸에 보이는 요원 기준(출격 요원이 아니라 목록에서 고른 요원) */const hero=document.querySelector('#panel .rosterHero');let a=null;if(hero){const names=new Set([...hero.querySelectorAll('b,strong,h2,h3,span,div')].filter(e=>!e.children.length).map(e=>(e.textContent||'').trim()));a=AGENTS.find(x=>names.has(x.name))}a=a||restoreAgent();document.querySelectorAll('#panel button').forEach(b=>{const t=(b.textContent||'').replace('!','').trim();if(t==='특성')mark17(b,traitTodo17(a),'특성');else if(t==='무기 개조')mark17(b,armTodo17(a),'무기 개조')});
   /* 요원 목록 카드: 그 요원에게 할 일이 있으면 느낌표 */
   const byName=new Map(AGENTS.filter(owned).map(x=>[x.name,x]));document.querySelectorAll('#panel button').forEach(c=>{if(c.closest('nav'))return;const nb=c.querySelector(':scope>b,:scope>span>b,:scope>div>b');const x=nb&&byName.get((nb.textContent||'').trim());if(x&&/보유/.test(c.textContent))mark17(c,agentTodo17(x),'할 일')})}
 }catch(_){}finally{paint17Busy=false}}
/* 2026-12-19 깜빡임 방지: 그리기 전에 바로 */const ob17=new MutationObserver(()=>{if(paint17Busy)return;paint17();ob17.takeRecords()});ob17.observe(panel,{childList:true,subtree:true});
/*AG1217 END*/
})();
/*MENU1216 END*/
