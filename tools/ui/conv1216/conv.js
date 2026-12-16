/*CONV1216 BEGIN — 2026-12-16 사용자 OK 시안: 작전 준비 아래 칸 편의 / MAP / 출격, 편의 창, 냉각 장치 지원 (TEST)*/
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
/* 냉각 장치 지원: 칠한 쿨타임 아이콘, 스킬 쿨타임 -5% */
const _ri=resourceIcon;resourceIcon=function(k){if(k==='cool'&&typeof PASSIVE_ICONS!=='undefined'&&PASSIVE_ICONS.cool)return '<span class="resourceIcon m16Paint" aria-hidden="true"><img alt="" src="'+PASSIVE_ICONS.cool+'"></span>';return _ri.apply(this,arguments)};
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
 rd[0].replaceWith(conv);rd[1].replaceWith(map)}catch(e){console.warn('conv1216',e)}return r}}
/* 아이언사이드 영입 조건: 쓴 크레딧은 서버 표에서 읽음 */
async function spent(){try{if(!cloudUser||!cloud)return;const q=await cloud.rpc('aiu_credits_spent_r131');if(!q.error&&Number.isFinite(Number(q.data))){const v=Number(q.data);const ch=v!==window.__r131spent;window.__r131spent=v;return ch}}catch(_){}return false}
/* 화면을 다시 그리지 않고 값만 미리 받아 둠 (요원 탭 두 번 그리기 = 깜빡임 방지) */
if(typeof menu==='function'){const mn=menu;menu=function(){const r=mn.apply(this,arguments);spent();return r}}
})();
/* 메뉴 전환 깜빡임: 새로 들어온 그림은 그릴 때 바로 풀어서(동기 디코딩) 빈 칸이 한 프레임 보이지 않게 */
(()=>{const fix=n=>{if(!n||n.nodeType!==1)return;if(n.tagName==='IMG'){n.decoding='sync';return}if(n.firstElementChild)n.querySelectorAll('img').forEach(i=>{i.decoding='sync'})};
 const pn=document.getElementById('panel');const ob=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)fix(n)});
 if(pn){ob.observe(pn,{childList:true,subtree:true});fix(pn)}ob.observe(document.body,{childList:true})})();
/*CONV1216 END*/
