/*ADS1217 BEGIN — 2026-12-17 광고 보는 곳: 일일 광고 보급, 광고 누적 보상, 재화 부족 보충, 순찰 (TEST)
 실제 광고 연결은 맨 마지막 단계. 현재는 각인과 같은 3, 2, 1 뒤에 보상. 서버 r137 */
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const num=n=>Number(n||0).toLocaleString('ko-KR');
const adIc=()=>'<img class="ad17I" alt="" decoding="sync" src="ui/res/ad.webp?v=1217">';
const CAP={prism:1,credit:3,core:2,topup:3,patrol:1};
const SUP=[['prism','프리즘','10','prisms'],['credit','크레딧','1,000','credits'],['core','에테르','5','cores']];
const STEP=[[3,'credits','1,000'],[6,'moduleTickets','1'],[10,'prisms','20']];
const TOP={credits:['크레딧',1000],cores:['에테르',3],alloy:['변칙 합금',3],tacticalData:['전술 데이터 코어',3],residualCore:['잔류핵',3]};
let S=null,at=0,busy=false;
const server=()=>{try{return !!cloudUser&&currentCombatServerMode()==='server'}catch(_){return false}};
const kday=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
function L(){const o=progression.ads1217||{};if(o.day!==kday()){o.day=kday();o.counts={};o.steps=[]}if(!o.since)o.since=Date.now();progression.ads1217=o;return o}
function lstatus(){const a=L(),unl=Math.max(0,Math.floor(Number(progression.sectorUnlocked)||0)),rate=200+60*unl,sec=Math.min(28800,Math.max(0,Math.floor((Date.now()-a.since)/1000)));
 return {counts:{...a.counts},total:Object.values(a.counts).reduce((x,y)=>x+y,0),steps:[...a.steps],patrol:{sec,cap:28800,rate,credits:Math.floor(sec/3600*rate),cores:Math.floor(sec/3600*.5)}}}
function toast(t){document.querySelector('.ad17Toast')?.remove();const o=$('div','ad17Toast');o.textContent=t;document.body.append(o);setTimeout(()=>o.remove(),1800)}
const ERR={'Already doubled':'이미 2배로 받았어요','Run expired':'받을 수 있는 시간이 지났어요','Run not settled':'정산이 끝난 뒤 다시 눌러 주세요','Unknown run':'이 작전은 2배를 받을 수 없어요','Ad limit reached':'오늘 횟수를 다 썼어요','Save version conflict':'저장 동기화 뒤 다시 눌러 주세요','Step not reached':'아직 받을 수 없어요','Step claimed':'이미 받았어요','Patrol not ready':'10분 뒤부터 받을 수 있어요'};
const errText=e=>{const m=String(e&&e.message||e||'');for(const k in ERR)if(m.includes(k))return ERR[k];return '잠시 뒤 다시 눌러 주세요'};
async function load(force){if(!force&&S&&performance.now()-at<20000)return S;if(server()){const q=await cloud.rpc('aiu_ad_status_r137');if(q.error)throw q.error;S=q.data}else S=lstatus();at=performance.now();return S}
function take(d){if(d.save_data){if(!validCloudSave(d.save_data)||!Number.isSafeInteger(d.save_version)||d.save_version<cloudVersion)throw Error('저장 응답 확인 필요');applySave(d.save_data);cloudVersion=d.save_version;cloudDirty=false}if(d.status){S=d.status;at=performance.now()}}
async function rpc(fn,args){if(cloudBusy||cloudConflict){toast(ERR['Save version conflict']);return null}try{if(cloudDirty&&!(await flushCloud())){toast(ERR['Save version conflict']);return null}}catch(_){}
 cloudBusy=true;try{const q=await cloud.rpc(fn,{...args,p_version:cloudVersion});if(q.error)throw q.error;if(!q.data||q.data.success!==true)throw Error('응답 확인 필요');take(q.data);return q.data}catch(e){toast(errText(e));try{await load(true)}catch(_){}return null}finally{cloudBusy=false}}
function countdown(){return new Promise(res=>{const o=$('div','m2Cd','<b>3</b>');document.body.append(o);let n=3;const t=setInterval(()=>{n--;if(n<=0){clearInterval(t);o.remove();res()}else o.querySelector('b').textContent=n},1000)})}
function give(k,n){if(k==='credits')profile.credits=(profile.credits||0)+n;else progression[k]=(progression[k]||0)+n}
function lsave(){try{saveProfile();saveProgress()}catch(_){}S=lstatus();at=performance.now()}
/* 광고 한 번 보고 보상 받기 */
async function claim(kind,arg){if(busy)return false;busy=true;try{const st=await load();if(((st.counts||{})[kind]||0)>=CAP[kind]){toast(ERR['Ad limit reached']);return false}
  await countdown();
  if(server())return !!(await rpc('aiu_ad_claim_r137',{p_kind:kind,p_arg:arg||''}));
  const a=L();a.counts[kind]=(a.counts[kind]||0)+1;
  if(kind==='prism')give('prisms',10);else if(kind==='credit')give('credits',1000);else if(kind==='core')give('cores',5);
  else if(kind==='topup')give(arg,TOP[arg][1]);else if(kind==='patrol'){give('credits',2*lstatus().patrol.rate);give('cores',1)}
  lsave();return true}catch(e){toast(errText(e));return false}finally{busy=false}}
async function step(n){if(busy)return false;busy=true;try{if(server())return !!(await rpc('aiu_ad_step_r137',{p_step:n}));const a=L(),st=lstatus();if(st.total<n||a.steps.includes(n))return false;a.steps.push(n);const r=STEP.find(x=>x[0]===n);give(r[1],Number(r[2].replace(/,/g,'')));lsave();return true}finally{busy=false}}
async function patrolTake(){if(busy)return false;busy=true;try{if(server())return !!(await rpc('aiu_patrol_claim_r137',{}));const st=lstatus();if(st.patrol.sec<600){toast(ERR['Patrol not ready']);return false}give('credits',st.patrol.credits);give('cores',st.patrol.cores);L().since=Date.now();lsave();return true}finally{busy=false}}

/* ── 1. 보급 > 일일: 광고 보급 3종 + 광고 누적 보상 ── */
function shopAds(root){const g=root.querySelector('.svGrid');if(!g||root.querySelector('.ad17Steps'))return;const again=()=>{if(mode==='shop')shopMenu('daily')};
 const draw=st=>{if(!root.isConnected||root.querySelector('.ad17Steps'))return;let anchor=g.children[0]||null;/* 무료 보급 바로 뒤에 광고 보급 */
  /* 크레딧 칸은 하나만: 무료를 받기 전엔 무료 칸, 받고 나면 그 자리가 광고 칸으로 바뀜 */
  const freeT=[...g.children].find(x=>(x.querySelector('b')?.textContent||'').trim()==='일일 무료 보급'),freeDone=!freeT||freeT.classList.contains('out');let credT=null;
  for(const [k,name,amt,icon] of SUP){if(k==='credit'&&!freeDone)continue;const used=(st.counts||{})[k]||0,left=Math.max(0,CAP[k]-used);const t=$('div','svT'+(left?'':' out'),'<span class="lim"></span><div class="ic">'+resourceIcon(icon)+'</div><b></b><small></small>');t.querySelector('.lim').textContent=left+'/'+CAP[k];t.querySelector('b').textContent=name+' 보급';t.querySelector('small').textContent=amt+' '+name;
   const b=$('button','pr free',left?adIc()+'<span>광고</span>':'<span>완료</span>');b.type='button';b.disabled=!left;b.onclick=async ev=>{ev.stopPropagation();if(b.disabled)return;b.disabled=true;if(await claim(k)){try{sound('reward')}catch(_){}}again()};t.append(b);if(k==='credit'&&freeT){credT=t;continue}(anchor=anchor?(anchor.after(t),t):(g.append(t),t))}
  if(credT&&freeT){freeT.replaceWith(credT)}
  const s=$('div','ad17Steps','<div class="h"><b>광고 누적 보상</b><span></span></div><div class="bar"><i></i></div><div class="r"></div>');s.querySelector('.h span').textContent=Math.min(10,st.total)+' / 10';s.querySelector('.bar i').style.width=Math.min(100,st.total*10)+'%';
  for(const [n,icon,amt] of STEP){const got=(st.steps||[]).includes(n),ready=!got&&st.total>=n;const c=$('button','n'+(got?' got':ready?' rdy':''),'<small></small>'+resourceIcon(icon)+'<b></b>');c.type='button';c.querySelector('small').textContent=n+'회';c.querySelector('b').textContent=got?'완료':amt;c.disabled=!ready;c.onclick=async ev=>{ev.stopPropagation();if(await step(n)){try{sound('reward')}catch(_){}}again()};s.querySelector('.r').append(c)}
  g.before(s);const rb=root.querySelector('.svRail button');if(rb&&!rb.querySelector('i')&&canSupply())rb.append($('i'));};
 if(S&&performance.now()-at<20000)draw(S);else load().then(draw).catch(()=>{})}
const _sm=shopMenu;shopMenu=function(tab){const r=_sm.apply(this,arguments);try{if((tab||'daily')==='daily'&&mode==='shop'){const root=panel.firstElementChild;if(root)shopAds(root)}}catch(_){}return r};

/* ── 2. 본부: 순찰 ── */
const hms=s=>String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0');
function patrolPop(){document.getElementById('ad17Pop')?.remove();const ov=$('div');ov.id='ad17Pop';const p=$('div','ad17P');ov.append(p);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov);
 const draw=st=>{if(!ov.isConnected)return;const pt=st.patrol,used=(st.counts||{}).patrol||0;p.innerHTML='<div class="t"><b>순찰</b><span></span></div><div class="bar"><i></i></div><div class="rw">'+resourceIcon('credits')+'<b class="c"></b>'+resourceIcon('cores')+'<b class="e"></b></div><div class="bt"></div>';
  p.querySelector('.t span').textContent=hms(pt.sec)+' / '+hms(pt.cap);p.querySelector('.bar i').style.width=Math.min(100,pt.sec/pt.cap*100)+'%';p.querySelector('.c').textContent=num(pt.credits);p.querySelector('.e').textContent=num(pt.cores);
  const a=$('button','go','받기');a.type='button';a.disabled=pt.sec<600;a.onclick=async()=>{a.disabled=true;if(await patrolTake()){try{sound('reward')}catch(_){}toast('순찰 보상을 받았어요')}draw(S||st);paintMenu()};
  const q=$('button','ad',adIc()+'<span>2시간</span><em></em>');q.type='button';q.querySelector('em').textContent=(CAP.patrol-used)+'/'+CAP.patrol;q.disabled=used>=CAP.patrol;q.onclick=async()=>{q.disabled=true;if(await claim('patrol')){try{sound('reward')}catch(_){}toast('크레딧 '+num(2*pt.rate)+', 에테르 1 받았어요')}draw(S||st);paintMenu()};
  p.querySelector('.bt').append(a,q)};
 p.innerHTML='<div class="t"><b>순찰</b><span></span></div>';load(true).then(draw).catch(()=>{toast('잠시 뒤 다시 눌러 주세요');ov.remove()})}
function paintMenu(){try{if(mode!=='menu')return;const row=document.querySelector('#panel .hqCards');if(!row)return;let c=row.querySelector('.ad17Card');if(!c){const src=row.children[1];if(!src)return;c=src.cloneNode(true);c.classList.add('ad17Card');c.querySelectorAll('.rewardDot').forEach(e=>e.remove());c.classList.remove('rewardPending');
   const leaf=[...c.querySelectorAll('*')].filter(e=>!e.children.length&&(e.textContent||'').trim());if(leaf[0])leaf[0].textContent='순찰';if(leaf[1]){leaf[1].textContent='';leaf[1].classList.add('ad17Sub')}leaf.slice(2).forEach(e=>e.textContent='');
   c.onclick=ev=>{ev.stopPropagation();patrolPop()};row.append(c);row.classList.add('ad17Row')}
  const sub=c.querySelector('.ad17Sub');const put=st=>{if(sub&&c.isConnected)sub.textContent=hms(st.patrol.sec)+' / '+hms(st.patrol.cap);c.querySelector('.rewardDot')?.remove();if((st.patrol.sec>=st.patrol.cap||((st.counts||{}).patrol||0)<CAP.patrol)&&c.isConnected)try{rewardMark(c,1)}catch(_){}};
  if(S)put(S);load().then(put).catch(()=>{})}catch(_){}}
const _mn=menu;menu=function(){const r=_mn.apply(this,arguments);try{requestAnimationFrame(paintMenu)}catch(_){}return r};

/* ── 3. 재화 부족 보충 (특성, 무기 개조 버튼에서 부름) ── */
/* ── 아래 메뉴 '모듈': 각인할 수 있으면 느낌표 (오늘 광고 각인이 남았거나, 뽑기권 1장 이상, 프리즘 30 이상) ── */
function canSupply(){try{if(!S)return false;const c=S.counts||{};return SUP.some(([k])=>(c[k]||0)<CAP[k])||STEP.some(([n])=>S.total>=n&&!(S.steps||[]).includes(n))}catch(_){return false}}
function canGacha(){try{const adLeft=!!(S&&!((S.counts||{}).gacha));return adLeft||Math.floor(Number(progression.moduleTickets)||0)>=1||(Number(progression.prisms)||0)>=30}catch(_){return false}}
let dq=0,dbusy=false;
function paintDock(){dq=0;if(dbusy)return;dbusy=true;try{const onG=canGacha();document.querySelectorAll('nav.hqDock button,nav.rosterDock button').forEach(b=>{const nm=(b.querySelector('b')?.textContent||'').trim();if(nm!=='모듈'&&nm!=='보급')return;const on=nm==='모듈'?onG:canSupply(),tip=nm==='모듈'?'각인 가능':'광고 보급 가능';const has=b.querySelector(':scope>.rewardDot');
   if(on&&!has){rewardMark(b,1);const m=b.querySelector(':scope>.rewardDot');if(m){m.dataset.ad17='1';m.title=tip;m.setAttribute('aria-label',tip)}}else if(!on&&has&&has.dataset.ad17){has.remove();b.classList.remove('rewardPending')}})}catch(_){}finally{dbusy=false}}
/* 늦게 붙이면 느낌표가 깜빡이므로 그리기 전에 바로(관찰 콜백 안에서) 붙이고, 내가 만든 변화는 버림 */const dob=new MutationObserver(()=>{if(dbusy)return;paintDock();dob.takeRecords()});dob.observe(panel,{childList:true,subtree:true});
load().then(paintDock).catch(()=>{});
window.aiuNeed=function(key,need,redo){const T=TOP[key];if(!T)return;document.getElementById('ad17Pop')?.remove();const ov=$('div');ov.id='ad17Pop';const p=$('div','ad17P');ov.append(p);ov.onclick=e=>{if(e.target===ov)ov.remove()};document.body.append(ov);
 const have=()=>key==='credits'?(profile.credits||0):(progression[key]||0);
 const draw=st=>{if(!ov.isConnected)return;const used=(st.counts||{}).topup||0;p.innerHTML='<div class="t"><b></b></div><div class="rw lack">'+resourceIcon(key)+'<b class="c"></b></div><div class="bt one"></div>';p.querySelector('.t b').textContent=T[0]+' 부족';p.querySelector('.c').textContent=num(have())+' / '+num(need);
  const q=$('button','ad',adIc()+'<span></span><em></em>');q.type='button';q.querySelector('span').textContent=T[0]+' '+num(T[1]);q.querySelector('em').textContent=(CAP.topup-used)+'/'+CAP.topup;q.disabled=used>=CAP.topup;
  q.onclick=async()=>{q.disabled=true;if(await claim('topup',key)){try{sound('reward')}catch(_){}ov.remove();redo&&redo()}else draw(S||st)};
  const x=$('button','','닫기');x.type='button';x.onclick=()=>ov.remove();p.querySelector('.bt').append(q,x)};
 load().then(draw).catch(()=>ov.remove())};
/* 작전 보상 2배: 서버는 작전 번호로 한 번만, 로컬은 화면에 나온 수량을 한 번 더 */
async function dbl(run,amts){if(busy)return false;busy=true;try{const st=await load();if(((st.counts||{}).double||0)>=3){toast(ERR['Ad limit reached']);return false}await countdown();
  if(server())return !!(await rpc('aiu_ad_double_r138',{p_run:run}));const a=L();a.counts.double=(a.counts.double||0)+1;for(const k in (amts||{}))give(k,amts[k]);lsave();return true}catch(e){toast(errText(e));return false}finally{busy=false}}
window.aiuAds1217={load,claim,step,patrolTake,dbl,adIc,get:()=>S};
})();
/*ADS1217 END*/
