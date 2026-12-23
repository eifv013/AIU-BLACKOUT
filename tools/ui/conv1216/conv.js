/*CONV1216 BEGIN — 2026-12-16 사용자 OK 시안: 작전 준비 아래 칸 편의 / MAP / 출격, 편의 창, 냉각 장치 지원 (TEST)*/
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
/* 냉각 장치 지원: 칠한 쿨타임 아이콘, 스킬 쿨타임 -5% */
/* 2026-12-16 재화 아이콘을 선 도형 대신 그림으로 통일(ChatGPT 그림 ui/res/*.webp, 냉각/탄약/회수는 출격 장비 그림) */
const RES_IMG=['credits','cores','prisms','supplyPass','moduleTickets','artifact','ticket1','ticket3','ticket8','ticket24','alloy','tacticalData','residualCore','boost','merit'];
const RES_PASS={cool:'cool',ammo:'power',scan:'magnet'};
const _ri=resourceIcon;resourceIcon=function(k){let src='';if(RES_PASS[k]&&typeof PASSIVE_ICONS!=='undefined'&&PASSIVE_ICONS[RES_PASS[k]])src=PASSIVE_ICONS[RES_PASS[k]];else if(RES_IMG.includes(k))src='ui/res/'+k+'.webp?v=1216b';
 if(src)return '<span class="resourceIcon m16Paint resPaint" aria-hidden="true"><img alt="" decoding="async" src="'+src+'"></span>';return _ri.apply(this,arguments)};
if(typeof skillCooldown==='function'){const _sc=skillCooldown;skillCooldown=function(){const v=_sc.apply(this,arguments);const c=(typeof p!=='undefined'&&p&&p.supplyCool)||0;return c>0?v*(1-c):v}}
/* 장비 그림: 칠한 패시브 아이콘이 있으면 그걸 씀 */
const PIC={cool:'cool',ammo:'power',scan:'magnet'};
const supIcon=k=>{const n=PIC[k];if(n&&typeof PASSIVE_ICONS!=='undefined'&&PASSIVE_ICONS[n])return '<span class="cvPic"><img alt="" src="'+PASSIVE_ICONS[n]+'"></span>';return resourceIcon(k)};
const EFF={cool:'쿨타임 -5%',ammo:'기본 피해 +5%',scan:'회수 범위 +25',artifact:'첫 유물 새로고침'};
const INFO='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7.4" r="1.4" fill="currentColor"/><path d="M12 10.6v7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const X='<svg viewBox="0 0 24 24"><path d="M5 5 19 19M19 5 5 19" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>';
const SUPHELP=[['냉각 장치 지원','다음 출격에서 스킬 쿨타임이 5% 줄어요.'],['전술 탄약 지원','다음 출격에서 기본 피해가 5% 늘어나요.'],['회수 장비 지원','다음 출격에서 경험치석과 아이템을 줍는 범위가 25 넓어져요.'],['유물 탐지권','다음 출격에서 처음 고르는 유물 목록을 한 번 새로 뽑을 수 있어요.'],['얻는 곳','보급 탭의 작전 지원에서 크레딧으로 사요. 종류마다 10개까지 가질 수 있어요.'],['쓰는 법','쓸 장비를 골라 두면 출격할 때 종류마다 1개씩 쓰여요. 작전에 실패하거나 포기해도 돌려받지 못해요.']];
const AUTOHELP=[['레벨업 자동 선택','켜면 레벨업할 때 아래에서 고른 방식대로 알아서 골라 줘요. 끄면 직접 골라요.'],['균형','공격과 생존을 고르게 골라요.'],['공격','공격력, 치명타, 사거리, 관통, 쿨타임처럼 적을 빨리 잡는 능력을 먼저 골라요.'],['생존','체력, 방어, 회복, 이동 속도처럼 오래 버티는 능력을 먼저 골라요.'],['융합','융합 재료가 되는 스킬을 먼저 모아서 융합을 빨리 노려요.']];
function help(title,rows){document.getElementById('gameDlg')?.remove();const o=$('div','','<div class="gdBox gdHelp"><div class="gdTitle"></div><div class="gdHelpList"></div><div class="gdBtns"><button type="button" class="gdOk">확인</button></div></div>');o.id='gameDlg';o.querySelector('.gdTitle').textContent=title;const L=o.querySelector('.gdHelpList');for(const [n,d] of rows){const r=$('div','gdHelpRow','<b></b><span></span>');r.querySelector('b').textContent=n;r.querySelector('span').textContent=d;L.append(r)}const close=()=>o.remove();o.querySelector('.gdOk').onclick=ev=>{ev.stopPropagation();close()};o.addEventListener('click',ev=>{ev.stopPropagation();if(ev.target===o)close()});document.body.append(o)}
/* 편의 창 */
function convSheet(){document.getElementById('cvSheet')?.remove();
 const server=currentCombatServerMode()==='server';const stock=progression.shop?.stock||{};
 for(const k of [...selectedSupplies])if(!SUPPLY_IDS.includes(k)||!Number.isSafeInteger(stock[k])||stock[k]<1)selectedSupplies.delete(k);
 const ov=$('div','','<div class="in"><div class="hd"><b>편의</b><button type="button" class="x" aria-label="닫기">'+X+'</button></div>'
  +'<div class="sec"><b>출격 장비<button type="button" class="cvI" data-h="s" aria-label="출격 장비 도움말">'+INFO+'</button></b><span><em></em> / '+SUPPLY_IDS.length+' 장착</span></div><div class="gr"></div>'
  +'<div class="sec"><b>자동 성장<button type="button" class="cvI" data-h="a" aria-label="자동 성장 도움말">'+INFO+'</button></b></div>'
  +'<button type="button" class="row"><b>레벨업 자동 선택</b><span class="tg"></span></button><div class="lb">성장 방향</div><div class="seg"></div></div>');ov.id='cvSheet';
 const close=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)close()};ov.querySelector('.x').onclick=close;
 ov.querySelectorAll('.cvI').forEach(b=>b.onclick=ev=>{ev.stopPropagation();b.dataset.h==='s'?help('출격 장비 도움말',SUPHELP):help('자동 성장 도움말',AUTOHELP)});
 ov.querySelector('.sec em').textContent=selectedSupplies.size;
 const gr=ov.querySelector('.gr');
 for(const k of SUPPLY_IDS){const it=SHOP_GOODS.find(v=>v[0]===k);if(!it)continue;const n=Number.isSafeInteger(stock[k])?stock[k]:0,on=selectedSupplies.has(k),dis=!server||n<1;
  const b=$('button','it'+(on?' on':'')+(dis?' no':''),supIcon(k)+'<b></b><small></small><i></i>');b.type='button';b.disabled=dis;b.querySelector('b').textContent=it[1];b.querySelector('small').textContent=EFF[k]||it[2];b.querySelector('i').textContent='보유 '+n;
  b.onclick=ev=>{ev.stopPropagation();if(typeof runAuditStarting!=='undefined'&&runAuditStarting)return;if(on)selectedSupplies.delete(k);else selectedSupplies.add(k);refresh()};gr.append(b)}
 const tg=ov.querySelector('.tg');if(visual.autoLevel)tg.classList.add('on');ov.querySelector('.row').onclick=ev=>{ev.stopPropagation();visual.autoLevel=!visual.autoLevel;saveVisual();refresh()};
 const seg=ov.querySelector('.seg');for(const [id,label] of Object.entries(BUILD_PROFILES)){const s=$('button',buildProfile()===id?'on':'');s.type='button';s.textContent=label;s.onclick=ev=>{ev.stopPropagation();setGrowthProfile(id,visual);saveVisual();refresh()};seg.append(s)}
 document.body.append(ov)}
function refresh(){if(mode==='setup')setup();convSheet()}
window.aiuConvSheet=convSheet;
/* 아래 칸: 장비 + 자동 → 편의, 그리고 MAP */
if(typeof setup==='function'){const base=setup;setup=function(){const r=base.apply(this,arguments);try{const pn=document.getElementById('panel');const bar=pn&&pn.classList.contains('bf2')&&pn.querySelector('.b2Bar');if(!bar||bar.querySelector('.cvBtn'))return r;
 const rd=[...bar.querySelectorAll(':scope>.b2Rd')];if(rd.length<2)return r;const ico=rd[0].querySelector('img')?.src;
 const mk=(cls,src,label)=>{const b=$('button','b2Rd cvBtn '+cls,'<img class="b2Ico" alt=""><small></small>');b.type='button';b.querySelector('img').src=src||'';b.querySelector('small').textContent=label;return b};
 const n=selectedSupplies.size;const conv=mk((n||visual.autoLevel)?'on':'',ico,'편의');if(n)conv.append($('span','cvBadge',String(n)));conv.onclick=ev=>{ev.stopPropagation();convSheet()};
 const map=mk('cvMap',window.__M1216A?.sun,'MAP');map.onclick=ev=>{ev.stopPropagation();if(typeof window.aiuRoadmap1216==='function')window.aiuRoadmap1216(Math.floor(stageIndex/5),stageIndex)};
 rd[0].replaceWith(conv);rd[1].replaceWith(map);prepStars(pn)}catch(e){console.warn('conv1216',e)}return r}}
/* 작전 준비 별 정리 (2026-12-16 사용자 OK 시안 B) */
const DCOL=['#f0c766','#ff8a5c','#c48bff'];
function prepStars(pn){const b2=pn.querySelector('.b2');if(!b2||b2.dataset.pv)return;b2.dataset.pv='1';const dc=DCOL[diffIndex]||DCOL[0];pn.style.setProperty('--pvc',dc);
 pn.querySelector('.b2St')?.remove();
 const c0=Math.floor(stageIndex/5)*5;pn.querySelectorAll('.b2Dot').forEach((d,k)=>{const i=c0+k;d.querySelector('small')?.remove();if(d.classList.contains('lock'))return;const n=stageStars(i).filter(Boolean).length;const bar=$('span','pvBar');for(let j=0;j<3;j++)bar.append($('i',j<n?'on':''));d.append(bar);if(n>=3)d.classList.add('pvFull')});
 pn.querySelectorAll('.b2D small').forEach(x=>x.remove());
 const box=pn.querySelector('.b2Goals'),cw=pn.querySelector('.b2Chests');if(!box||!cw)return;
 const goals=[...box.querySelectorAll('.b2G')],chests=[...cw.querySelectorAll('.b2C')];const have=goals.filter(g=>g.classList.contains('ok')).length;
 const hd=$('div','pvHd','<span>별 목표</span><span><em></em> / 3</span>');hd.querySelector('em').textContent=have;const list=$('div','pvGl');
 /* 별 상자는 '별 N개' 순서라서, 달성한 목표 줄부터 차례로 1번, 2번 상자를 붙이고 남은 줄에 나머지 상자를 붙임(받음이 미달성 줄에 뜨던 버그) */
 const okIdx=goals.map((g,k)=>g.classList.contains('ok')?k:-1).filter(k=>k>=0),noIdx=goals.map((g,k)=>g.classList.contains('ok')?-1:k).filter(k=>k>=0),map={};[...okIdx,...noIdx].forEach((gk,j)=>map[gk]=chests[j]);
 goals.forEach((g,k)=>{const c=map[k];const state=c?(c.classList.contains('open')?'open':c.classList.contains('ready')?'ready':'shut'):'shut';const ok=g.classList.contains('ok');
  const row=$('button','pvR '+state+(ok?' done':''),'<b class="ck"></b><span></span><div class="rw"></div>');row.type='button';row.querySelector('span').textContent=g.querySelector('span')?.textContent||'';
  if(ok)row.querySelector('.ck').innerHTML='<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10" fill="none" stroke="#2a1606" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const rw=row.querySelector('.rw');const src=c&&c.querySelector('.b2Rw');if(src)rw.innerHTML=src.innerHTML;
  if(state==='ready')rw.append($('em','pvGet','받기'));else if(state==='open')rw.append($('em','pvGot','받음'));
  if(state==='ready')row.onclick=ev=>{ev.stopPropagation();c.click()};else row.disabled=true;list.append(row)});
 box.replaceWith(hd);hd.after(list);cw.style.display='none';list.after(cw)}
/* 아이언사이드 영입 조건: 쓴 크레딧은 서버 표에서 읽음 */
async function spent(){try{if(!cloudUser||!cloud)return;const q=await cloud.rpc('aiu_credits_spent_r131');if(!q.error&&Number.isFinite(Number(q.data))){const v=Number(q.data);const ch=v!==window.__r131spent;window.__r131spent=v;return ch}}catch(_){}return false}
/* 화면을 다시 그리지 않고 값만 미리 받아 둠 (요원 탭 두 번 그리기 = 깜빡임 방지) */
if(typeof menu==='function'){const mn=menu;menu=function(){const r=mn.apply(this,arguments);spent();return r}}
})();
/* 메뉴 전환 깜빡임: 새로 들어온 그림은 그릴 때 바로 풀어서(동기 디코딩) 빈 칸이 한 프레임 보이지 않게 */
(()=>{const fix=n=>{if(!n||n.nodeType!==1)return;if(n.tagName==='IMG'){n.decoding='sync';return}if(n.firstElementChild)n.querySelectorAll('img').forEach(i=>{i.decoding='sync'})};
 const pn=document.getElementById('panel');const ob=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)fix(n)});
 if(pn){ob.observe(pn,{childList:true,subtree:true});fix(pn)}ob.observe(document.body,{childList:true})})();

/* ── 2026-12-16 모듈 뽑기권, 쿠폰, 고객센터 (서버: supabase/test/r132_coupon_support_tickets.sql) ── */
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
if(typeof RESOURCE_UI!=='undefined')RESOURCE_UI.moduleTickets=['모듈 뽑기권','#c48bff','<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4Z"/><path d="m12 8.5 2.6 3.5-2.6 3.5-2.6-3.5Z"/>'];
const tickets=()=>Math.max(0,Math.floor(Number(progression.moduleTickets)||0));window.aiuModuleTickets=tickets;
const server=()=>!!(typeof cloudUser!=='undefined'&&cloudUser&&cloud&&currentCombatServerMode()==='server');
const busyCloud=()=>typeof cloudBusy!=='undefined'&&(cloudBusy||cloudDirty||cloudConflict);
const ERRK={'Insufficient prisms':'프리즘이 부족해요','Save version conflict':'정보를 새로 불러온 뒤 다시 눌러 주세요','Coupon try limit':'잠시 뒤 다시 입력해 주세요','Support daily limit':'오늘은 더 보낼 수 없어요 (하루 5건)','Ticket limit':'더 가질 수 없어요','Authentication required':'로그인이 필요해요'};
const errText=e=>{const m=String(e?.message||e||'');for(const [k,v] of Object.entries(ERRK))if(m.includes(k))return v;return '잠시 뒤 다시 시도해 주세요'};
async function rpc(fn,args){if(busyCloud())throw Error('sync');cloudBusy=true;try{const q=await cloud.rpc(fn,args);if(q.error)throw q.error;return q.data}finally{cloudBusy=false}}
function takeSave(d){if(d&&d.save_data&&Number.isSafeInteger(d.save_version)&&d.save_version>=cloudVersion&&validCloudSave(d.save_data)){applySave(d.save_data);cloudVersion=d.save_version}}
function dlg(title,body,btns){document.getElementById('gameDlg')?.remove();const o=$('div','','<div class="gdBox gdHelp cvDlg"><div class="gdTitle"></div><div class="csIn"></div><div class="gdBtns'+(btns.length>1?' two':'')+'"></div></div>');o.id='gameDlg';o.querySelector('.gdTitle').textContent=title;o.querySelector('.csIn').append(body);
 const bx=o.querySelector('.gdBtns');for(const [t,f,dark] of btns){const b=$('button','gdOk'+(dark?' cvDark':''));b.type='button';b.textContent=t;b.onclick=ev=>{ev.stopPropagation();f(o)};bx.append(b)}
 o.addEventListener('click',ev=>{ev.stopPropagation();if(ev.target===o)o.remove()});document.body.append(o);return o}
const fmtDate=t=>{try{const d=new Date(t);return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')}catch(_){return ''}};
/* 프리즘이 부족하면 프리즘 충전 화면으로 */
window.aiuNeedPrisms=function(){const w=$('div','csWrap');const r=$('div','cvNeed',resourceIcon('prisms')+'<span>보유</span><b></b>');r.querySelector('b').textContent=(Number(progression.prisms)||0).toLocaleString('ko-KR');w.append(r);
 dlg('프리즘 부족',w,[['닫기',o=>o.remove(),1],['프리즘 충전',o=>{o.remove();document.getElementById('cvSheet')?.remove();document.getElementById('m16Road')?.remove();document.querySelectorAll('.m2Sheet,.m2Ov').forEach(e=>e.remove());premiumSupplyMenu(()=>shopMenu());setTimeout(()=>{const h=[...document.querySelectorAll('#panel section h3')].find(x=>x.textContent.trim()==='프리즘 충전');h&&h.scrollIntoView({block:'start'})},60)}]])};
/* 쿠폰 입력 */
/* 쿠폰 보상 칸: 아이콘, 이름, 수량 (2026-12-17 수정: 수량 글자가 아이콘 칸을 덮어써 아이콘이 안 보이던 버그) */
window.__cpShow=function(rw,rewards){rw.innerHTML='';for(const [k,v] of Object.entries(rewards)){const i=$('i','',resourceIcon(k)+'<em class="nm"></em><b class="n"></b>');i.querySelector('.nm').textContent=(typeof RESOURCE_UI!=='undefined'&&RESOURCE_UI[k]&&RESOURCE_UI[k][0])||k;i.querySelector('.n').textContent=Number(v).toLocaleString('ko-KR');rw.append(i)}};
window.aiuCoupon1216=function(){const w=$('div','csWrap');const inp=$('input','csCode');inp.maxLength=16;inp.placeholder='쿠폰 번호 입력';inp.autocomplete='off';inp.spellcheck=false;inp.oninput=()=>{inp.value=inp.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
 const msg=$('div','csMsg');const rw=$('div','csRw');const hl=$('div','csLb','등록 내역');const hist=$('div','csHist');w.append(inp,msg,rw,hl,hist);
 const loadHist=async()=>{hist.innerHTML='';if(!server()){hl.hidden=true;return}try{const q=await cloud.rpc('aiu_coupon_history_r132');const a=Array.isArray(q.data)?q.data:[];hl.hidden=!a.length;for(const x of a){const r=$('div','','<b></b><span></span>');r.querySelector('b').textContent=x.code;r.querySelector('span').textContent=fmtDate(x.at);hist.append(r)}}catch(_){hl.hidden=true}};
 const go=async(o)=>{const code=inp.value.trim();msg.className='csMsg';rw.innerHTML='';if(code.length<4){msg.classList.add('err');msg.textContent='쿠폰 번호를 확인해 주세요';return}
  if(!server()){msg.classList.add('err');msg.textContent='로그인한 계정에서만 쓸 수 있어요';return}
  try{const d=await rpc('aiu_coupon_redeem_r132',{p_code:code,p_expected_version:cloudVersion});
   if(!d||d.success!==true){msg.classList.add('err');msg.textContent=({used:'이미 사용한 쿠폰이에요',expired:'기간이 끝난 쿠폰이에요',soldout:'모두 소진된 쿠폰이에요'})[d?.reason]||'없는 쿠폰 번호예요';return}
   takeSave(d);try{saveProfile();saveProgress()}catch(_){}msg.classList.add('ok');msg.textContent='등록 완료! 보상이 지급됐어요.';
   window.__cpShow(rw,d.rewards||{});
   try{sound('ui-reward')}catch(_){}inp.value='';loadHist()}catch(e){msg.classList.add('err');msg.textContent=String(e?.message)==='sync'?'저장 동기화 뒤 다시 눌러 주세요':errText(e)}};
 dlg('쿠폰 입력',w,[['닫기',o=>o.remove(),1],['등록',go]]);loadHist();setTimeout(()=>inp.focus(),60)};
/* 고객센터 */
const CAT=[['bug','버그 신고'],['idea','건의'],['account','계정'],['payment','결제'],['balance','밸런스'],['etc','기타']];
const STATUS={open:['접수','w'],checking:['확인 중','w'],answered:['답변 완료','a'],closed:['종료','w']};
function shrink(file){return new Promise((res,rej)=>{const im=new Image();const u=URL.createObjectURL(file);im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(Error('img')),'image/jpeg',.82)};im.onerror=()=>{URL.revokeObjectURL(u);rej(Error('img'))};im.src=u})}
window.aiuSupport1216=function(tab){tab=tab||'write';const w=$('div','csWrap');const tabs=$('div','csTabs');for(const [k,l] of [['write','문의하기'],['list','내 문의']]){const b=$('button',k===tab?'on':'');b.type='button';b.textContent=l;b.onclick=ev=>{ev.stopPropagation();if(k!==tab)aiuSupport1216(k)};tabs.append(b)}w.append(tabs);
 if(tab==='list'){const box=$('div','csQ');w.append(box);if(!server()){box.append($('p','csEmpty','로그인한 계정에서만 볼 수 있어요'))}else{box.append($('p','csEmpty','불러오는 중'));cloud.rpc('aiu_support_list_r132').then(q=>{box.innerHTML='';const a=Array.isArray(q.data)?q.data:[];if(!a.length){box.append($('p','csEmpty','보낸 문의가 없어요'));return}
   for(const x of a){const [sl,sc]=STATUS[x.status]||STATUS.open;const c=$('div','','<div class="t"><b></b><em></em></div><small></small>');c.querySelector('b').textContent=(CAT.find(v=>v[0]===x.category)||CAT[5])[1]+' / '+String(x.body||'').slice(0,40);const em=c.querySelector('em');em.className=sc;em.textContent=sl;c.querySelector('small').textContent=fmtDate(x.at);if(x.answer){const pa=$('p');pa.textContent=x.answer;c.append(pa)}box.append(c)}}).catch(()=>{box.innerHTML='';box.append($('p','csEmpty','불러오지 못했어요'))})}
  dlg('고객센터',w,[['확인',o=>o.remove()]]);return}
 let cat='bug';const files=[];const lb1=$('div','csLb','문의 유형');const chips=$('div','csChips');for(const [k,l] of CAT){const b=$('button',k===cat?'on':'');b.type='button';b.textContent=l;b.onclick=ev=>{ev.stopPropagation();cat=k;chips.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};chips.append(b)}
 const lb2=$('div','csLb','내용');const ta=$('textarea','csTa');ta.maxLength=1000;ta.placeholder='어떤 일이 있었는지 알려 주세요';const cnt=$('div','csCnt','0 / 1000');ta.oninput=()=>{cnt.textContent=ta.value.length+' / 1000'};
 const att=$('div','csAtt');const fi=$('input');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.hidden=true;const add=$('button','csAdd','+');add.type='button';add.onclick=ev=>{ev.stopPropagation();fi.click()};const hint=$('small','','스크린샷 최대 3장');
 const thumbs=$('div','csThumbs');const drawThumbs=()=>{thumbs.innerHTML='';files.forEach((f,i)=>{const t=$('span','csTh');const im=$('img');im.alt='';im.src=URL.createObjectURL(f);const x=$('button','csX','×');x.type='button';x.onclick=ev=>{ev.stopPropagation();files.splice(i,1);drawThumbs()};t.append(im,x);thumbs.append(t)});add.hidden=files.length>=3;hint.hidden=files.length>0};
 fi.onchange=()=>{for(const f of fi.files)if(files.length<3&&/^image\//.test(f.type))files.push(f);fi.value='';drawThumbs()};att.append(add,thumbs,hint,fi);
 const msg=$('div','csMsg');w.append(lb1,chips,lb2,ta,cnt,att,msg);
 const send=async(o)=>{msg.className='csMsg';const body=ta.value.trim();if(body.length<5){msg.classList.add('err');msg.textContent='내용을 5자 이상 적어 주세요';return}if(!server()){msg.classList.add('err');msg.textContent='로그인한 계정에서만 보낼 수 있어요';return}
  const btn=o.querySelectorAll('.gdOk')[1];if(btn.disabled)return;btn.disabled=true;msg.textContent='보내는 중';
  try{const uid=cloudUser.id,paths=[];for(const f of files){const b=await shrink(f);const p=uid+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.jpg';const up=await cloud.storage.from('aiu-support').upload(p,b,{contentType:'image/jpeg',upsert:false});if(up.error)throw up.error;paths.push(p)}
   const meta={v:typeof DISPLAY_VERSION!=='undefined'?String(DISPLAY_VERSION):'',build:'TEST',agent:String(AGENTS?.[agentIndex]?.id||''),ua:String(navigator.userAgent||'').slice(0,160)};
   const q=await cloud.rpc('aiu_support_submit_r132',{p_category:cat,p_body:body,p_images:paths,p_meta:meta});if(q.error)throw q.error;try{sound('ui-reward')}catch(_){}aiuSupport1216('list')}
  catch(e){btn.disabled=false;msg.classList.add('err');msg.textContent=errText(e)}};
 dlg('고객센터',w,[['닫기',o=>o.remove(),1],['보내기',send]])};
/* 특별 보급관: 모듈 뽑기권 상품 */
window.__svBuyTickets=(n,again)=>buyTickets(n,again);
async function buyTickets(n,again){const price=n===1?30:n*27;/* 2026-12-23 프리즘 사용 확인 */if(!await aiuPrismAsk('모듈 뽑기권 '+n+'장',price,{icon:'moduleTickets'}))return;
 if(server()){try{if((Number(progression.prisms)||0)<price){aiuNeedPrisms();return}const d=await rpc('aiu_module_ticket_buy_r132',{p_count:n,p_expected_version:cloudVersion});takeSave(d);try{sound('ui-reward')}catch(_){}window.__cvShopMsg='모듈 뽑기권 '+n+'장을 샀어요'}catch(e){window.__cvShopMsg=String(e?.message)==='sync'?'저장 동기화 뒤 다시 눌러 주세요':errText(e)}}
 else{if((Number(progression.prisms)||0)<price){aiuNeedPrisms();return}else if(typeof localGrowthAllowed==='function'&&!localGrowthAllowed()){window.__cvShopMsg='잠시 뒤 다시 시도해 주세요'}else{progression.prisms-=price;progression.moduleTickets=tickets()+n;try{saveProgress()}catch(_){}try{sound('ui-reward')}catch(_){}window.__cvShopMsg='모듈 뽑기권 '+n+'장을 샀어요'}}
 again()}
if(typeof premiumSupplyMenu==='function'){const pm=premiumSupplyMenu;premiumSupplyMenu=function(returnTo){const r=pm.apply(this,arguments);try{const root=panel.firstElementChild;const again=()=>premiumSupplyMenu(returnTo);
  const g=uiSection(root,'모듈 뽑기권','cvTk');const sec=g.parentElement;const ref=root.querySelector('.rewardNotice');if(ref)ref.after(sec);else{const s0=root.querySelector('section');s0&&s0.before(sec)}
  const own=$('div','cvTkOwn',resourceIcon('moduleTickets')+'<span>보유</span><b></b>');own.querySelector('b').textContent=tickets().toLocaleString('ko-KR')+'장';g.append(own);
  for(const n of [1,10]){const b=$('button','cvTkBuy','<b></b><span>'+resourceIcon('prisms')+'<i></i></span>');b.type='button';b.querySelector('b').textContent='모듈 뽑기권 '+n+'장';b.querySelector('i').textContent=n===1?'30':'270';b.onclick=ev=>{ev.stopPropagation();buyTickets(n,again)};g.append(b)}
  if(window.__cvShopMsg){const m=$('p','cvTkMsg');m.textContent=window.__cvShopMsg;window.__cvShopMsg='';g.append(m)}}catch(e){console.warn('ticket shop',e)}return r}}
})();
/* 2026-12-16 같은 메뉴 안에서 탭(분류, 유형, 표시 조건 등)을 눌러 다시 그릴 때 스크롤이 맨 위로 튀던 것: 같은 메뉴면 위치 유지 */
(()=>{if(typeof shell!=='function')return;const GRP={advancedResearch:'research',database:'db',codex:'db',artifactCodex:'db',agentCodex:'db',anomalyCodex:'db',itemCodex:'db',signatureCodex:'db'};const key=()=>GRP[mode]||mode;let lastKey=null,lastRoot=null;
 const sc=()=>{const pn=document.getElementById('panel');return {pn:pn?pn.scrollTop:0,tb:pn?.querySelector('.tabBody')?.scrollTop||0}};
 const put=v=>{const pn=document.getElementById('panel');if(!pn)return;const tb=pn.querySelector('.tabBody');if(tb&&v.tb)tb.scrollTop=v.tb;if(v.pn)pn.scrollTop=v.pn};
 const _sh=shell;shell=function(){const k=key();const pn=document.getElementById('panel');const same=k===lastKey&&lastRoot&&pn&&pn.firstElementChild===lastRoot&&lastRoot.isConnected;const v=same?sc():null;const r=_sh.apply(this,arguments);lastKey=k;lastRoot=r;
  if(v&&(v.pn||v.tb)){queueMicrotask(()=>put(v));requestAnimationFrame(()=>{if(lastRoot===r)put(v)})}return r}})();
/*CONV1216 END*/
