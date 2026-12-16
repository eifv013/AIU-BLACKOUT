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
  if(done){const im=$('img');im.alt='';disc.append(im);bossArt(s,u=>im.src=u)}
  nd.append(disc);if(s===stageIndex)nd.prepend($('span','m16RTag','현재'));
  const nm=$('span','m16RName','<small>SECTOR '+String(s+1).padStart(2,'0')+'</small><b></b>');nm.querySelector('b').textContent=open?STAGES[s].name:'미확인 구역';nd.append(nm);
  if(done)nd.append($('span','m16RStar','★'.repeat(n)+'<em>'+'★'.repeat(3-n)+'</em>'));
  nd.append($('span',done?'m16RS ok':open?'m16RS go':'m16RS no',done?'격리 완료':open?'격리 진행':'신호 없음'));
  nd.onclick=ev=>{ev.stopPropagation();if(open)roadmap(ch,s)};mp.append(nd)}
 /* 고른 섹터에서 나오는 전술 모듈 3종 (2026-12-16 사용자 OK 시안 B) */
 pn.classList.add('mdB');{const D=window.AIU_SECTOR_MODULES||[],C={'공격':'atk','생존':'sur','기술':'tec','기동':'mob','성장':'grw','특수':'spc'},CAT=Object.fromEntries((typeof MODULE_PREVIEW_CATALOG!=='undefined'?MODULE_PREVIEW_CATALOG:[]).map(r=>[r[0],r])),T=window.__T1216C||{};
  const box=$('div','m16MD','<div class="h"><b></b><small>MODULE DROP</small></div><div class="r"></div>');box.querySelector('b').textContent='SECTOR '+String(sel+1).padStart(2,'0')+' 획득 모듈';
  for(const id of (D[sel]||[])){const r=CAT[id];if(!r)continue;const c=$('div','c','<img alt=""><span><b></b><small></small></span>');c.querySelector('img').src=T[C[r[2]]]||'';c.querySelector('b').textContent=r[1];c.querySelector('small').textContent=r[2];box.querySelector('.r').append(c)}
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
const RT=[['honor','업적',()=>honorMenu(menu)],['records','작전 기록',()=>recordsMenu()],['shop','명예 상점',()=>honorShop(menu)]];
function recTabs(on){return tabsEl(RT.map(([k,l,f])=>[k,l,f,k==='honor'&&honorReady().length>0]),on)}
const _hm=honorMenu;honorMenu=function(returnTo){const r=_hm.call(this,menu);const root=rootNow();if(root&&mode==='honor'){root.classList.add('m16Root','m16Rec');setTitle(root,'AIU / ARCHIVE','기록실');
  if(!root.querySelector(':scope>.resourceMetrics')){const t=document.createElement('div');t.innerHTML=resourceMetrics(['credits','merit','prisms']);root.querySelector(':scope>.navTop')?.after(t.firstElementChild)}
  afterHead(root,recTabs('honor'));
  root.querySelectorAll(':scope>.uicard.details').forEach(e=>e.classList.add('m16Hide'));root.querySelectorAll(':scope>.resourceCard').forEach(e=>e.classList.add('m16Hide'));
  root.querySelectorAll('.honorCard').forEach(c=>{const b=c.querySelector('button');if(!b)return;const t=b.querySelector('b,strong')||b;const s=(b.textContent||'').trim();const nt=s.startsWith('✓')?'장착 중':s==='칭호 장착'?'장착':s==='칭호 수령'?'받기':s==='미달성'?'진행':s;if(t.childNodes.length<=1)t.textContent=nt;else b.firstChild.textContent=nt;if(s==='칭호 수령')b.classList.add('m16Go');const rw=c.querySelector('.honorMeritReward>span:last-child');if(rw){const m=rw.textContent.match(/\+(\d+)/);if(m)rw.textContent=m[1]}});
  [...root.children].forEach(e=>{const tx=e.textContent||'';if(e.tagName!=='NAV'&&!e.classList.contains('resourceMetrics')&&(/^\s*보유 명예 점수/.test(tx)||(e.tagName==='BUTTON'&&/^\s*명예 상점/.test(tx))))e.classList.add('m16Hide')})}
 return r};
const _rm=recordsMenu;recordsMenu=function(){const r=_rm.apply(this,arguments);const root=rootNow();if(root&&mode==='records'){root.classList.add('m16Root');setTitle(root,'AIU / ARCHIVE','기록실');afterHead(root,recTabs('records'))}return r};
const _hs=honorShop;honorShop=function(){const r=_hs.call(this,menu);const root=rootNow();if(root&&mode==='honorShop'){root.classList.add('m16Root');setTitle(root,'AIU / ARCHIVE','기록실');afterHead(root,recTabs('shop'))}return r};

/* ── 4. 요원 상세: 프로필 크게 + 정보 / 특성 / 무기 / 숙련 탭 (전신 일러스트는 판매용이라 넣지 않음) ── */
function agentHead(root,a,on,ret){root.classList.add('m16Root','m16Agent');
 root.querySelectorAll(':scope>select.personnelSelect,:scope>.uicard.details,:scope>.agentSummary').forEach(e=>e.classList.add('m16Hide'));[...root.children].forEach(e=>{if(/ACTIVE AGENT/.test(e.textContent||'')&&e.tagName!=='NAV'&&e.children.length<8)e.classList.add('m16Hide')});
 setTitle(root,'AIU / AGENT','요원');
 const h=$('div','m16Hero');const im=$('img');im.alt='';im.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS[a.id]||'';h.append(im);
 const n=$('div','m16HN','<small></small><b></b>');n.querySelector('small').textContent=traitText(a);n.querySelector('b').textContent=a.name;h.append(n);
 if(currentIdentity()?.representative===a.id)h.append($('span','m16Rep','대표 요원'));
 const tabs=tabsEl([['info','정보',()=>agentRoster(a.id)],['trait','특성',()=>personnelMenu(a,0,ret)],['arm','무기',()=>armoryMenu(a,ret)],['mas','숙련',()=>mPopup130(a,()=>agentRoster(a.id)),masteryRewardCount(a)>0]],on);
 const ref=root.querySelector(':scope>.resourceMetrics')||root.querySelector(':scope>.navTop');ref.after(h);h.after(tabs);
 /* 특성, 무기 탭: 메뉴 머리줄과 재화 줄까지만 고정, 프로필부터 아래는 모두 스크롤 (2026-12-16 사용자 지시). 정보, 숙련은 건드리지 않음 */
 if(on==='trait'||on==='arm'){const nav=root.querySelector(':scope>.navTop'),rm=root.querySelector(':scope>.resourceMetrics');const sc=$('div','m16Scroll');
  [...root.children].filter(e=>e!==nav&&e!==rm&&!e.classList.contains('navOriginalTitle')).forEach(e=>sc.append(e));root.append(sc);root.classList.add('m16Fix');
  const key='m16s_'+mode+'_'+a.id;sc.scrollTop=window[key]||0;sc.addEventListener('scroll',()=>{window[key]=sc.scrollTop},{passive:true});panel.scrollTop=0}
 if(!agentArtPack)void loadAgentArtPack().then(pk=>{const s=pk?.profiles?.[a.id];if(s&&im.isConnected)im.src=s})}
const _pm=personnelMenu;personnelMenu=function(a,branch,ret){const r=_pm.apply(this,arguments);const root=rootNow();a=a||restoreAgent();if(root&&mode==='personnelTree')agentHead(root,a,'trait',ret);return r};
const _am=armoryMenu;armoryMenu=function(a,ret){const r=_am.apply(this,arguments);const root=rootNow();a=a||restoreAgent();if(root&&mode==='armory'){agentHead(root,a,'arm',ret);
  const sc=[...root.querySelectorAll('.uicard')].find(c=>c.querySelector('small')?.textContent.startsWith('SIGNATURE ARMORY'));
  if(sc){const v=armoryState(a),lv=v.selected===null?0:v.levels[v.selected];const w=$('div','m16Wp');const art=$('div','m16WpArt');const g=skillGlyph(a.weapon);const gi=g.querySelector('img');if(gi){const i2=$('img');i2.alt='';i2.src=gi.src;art.append(i2)}else art.append(g);w.append(art);
   const nm=$('div','m16WpN','<b></b><small></small>');nm.querySelector('b').textContent=signatureName(a);nm.querySelector('small').textContent=ARMORY_RANKS[lv]+' / 개조 '+lv+' / 5';w.append(nm);
   const t=$('div','m16Tier');for(let i=1;i<=5;i++)t.append($('i',i<=lv?'on':''));w.append(t);sc.replaceWith(w)}}
 return r};
/* ── 재화 이름(예: 전술 데이터 코어)이 칸에서 두 줄로 꺾이지 않게: 한 줄 고정, 넘치면 글씨를 줄임(최소 9px) ── */
function fitMetricLabels(root){if(!root)return;root.querySelectorAll('.metric small').forEach(el=>{el.style.whiteSpace='nowrap';el.style.fontSize='';el.style.letterSpacing='';let size=parseFloat(getComputedStyle(el).fontSize)||12,g=0;while(el.scrollWidth>el.clientWidth+0.5&&size>9&&g++<10){size-=.5;el.style.fontSize=size+'px'}if(el.scrollWidth>el.clientWidth+0.5)el.style.letterSpacing='-.4px'})}
/* 짧은 이름, 버튼 설명이 좁은 칸에서 두 줄로 꺾이면: 한 줄로 두고 글씨를 줄임(최소 9px), 그래도 안 들어가면 원래대로 */
function fitShort(root){if(!root)return;root.querySelectorAll('.m16Card b, .choicegrid button>small, .choicegrid button>b, button[data-module-state]>small, button[data-module-state]>b').forEach(el=>{if(el.children.length)return;const r=document.createRange();r.selectNodeContents(el);const lines=new Set([...r.getClientRects()].filter(q=>q.width>1).map(q=>Math.round(q.top))).size;if(lines<2&&el.scrollWidth<=el.clientWidth+0.5)return;el.style.whiteSpace='nowrap';let size=parseFloat(getComputedStyle(el).fontSize)||12,g=0;while(el.scrollWidth>el.clientWidth+0.5&&size>9&&g++<12){size-=.5;el.style.fontSize=size+'px'}if(el.scrollWidth>el.clientWidth+0.5){el.style.fontSize='';const t=el.textContent;if(t.includes(' / ')){/* ' / '로 이어진 설명은 그 자리에서 줄을 나눔 */el.textContent='';t.split(' / ').forEach((p,i)=>{const s=document.createElement('span');s.style.cssText='display:block;white-space:nowrap';s.textContent=p;el.append(s)});el.style.whiteSpace=''}else el.style.whiteSpace=''}})}
const _fmn=fitMetricNumbers;fitMetricNumbers=function(root){_fmn.apply(this,arguments);try{fitMetricLabels(root);fitShort(root);requestAnimationFrame(()=>{try{fitShort(root)}catch(_){}})}catch(_){}};
window.fitMetricLabels1216=fitMetricLabels;
})();
/*MENU1216 END*/
