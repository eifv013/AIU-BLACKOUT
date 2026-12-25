/*RESEARCH1216 BEGIN — 연구개발 개편(사용자 시안 TEST 반영): 연구/고급 연구/시설 탭, 연구 칩 카드, 시설 오브젝트 그림*/
(()=>{
const PR=window.__R1216P;
const DEP={'전투 연구':'atk','생존 연구':'sur','성장 및 회수':'grw','이상현상 연구':'spc','시설 연구':'tec','전투공학부':'atk','생체공학부':'sur','변칙연구부':'spc','전술분석부':'tec','군수지원부':'grw','차원연구부':'mob','시설관리부':'tec'};
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const rootNow=()=>panel.firstElementChild;
/* 2026-12-25 고급 연구(흑정석): 연구 화면 틀에서 탭 아래를 CSS로 비우고(.awHigh, awaken_1225.py) awaken.js 화면을 붙임 */let hi=false;
function high(root){head(root,'hi');const t=root.querySelector(':scope>.r16Tabs');if(!t)return;root.classList.add('awHigh');aiuAwaken.mount('r',root,t)}
const dot=()=>{if(window.aiuAwaken)setTimeout(()=>{aiuAwaken.dots();if(!dot.d){dot.d=1;aiuAwaken.load().then(()=>aiuAwaken.dots())}},0)};
function tabs(on){const w=$('div','m16Tabs r16Tabs');/* 2026-12-16 위 탭은 연구 / 시설 개발 두 개. 기초, 고급은 아래 '연구 유형'에서 고름 */if(on==='adv')on='res';for(const [k,l,f] of [['res','연구',()=>{hi=false;researchTier='basic';researchMenu()}],['fac','시설 개발',()=>{hi=false;hqMenu(()=>menu())}],...(window.aiuAwaken?[['hi','고급 연구',()=>{hi=true;researchTier='basic';researchMenu()}]]:[])]){const b=$('button',k===on?'on':'');b.type='button';b.textContent=l;if(k==='hi')b.dataset.awt='r';/* 아래 메뉴 화면 틀의 버튼 스타일보다 앞서게 */b.onclick=ev=>{ev.stopPropagation();if(k!==on)f()};w.append(b)}return w}
function head(root,on,title){root.classList.add('r16Root');root.querySelectorAll('.navTitle small').forEach(e=>e.textContent='AIU / RESEARCH');root.querySelectorAll('.navTitle b').forEach(e=>e.textContent='연구개발');
 const ref=root.querySelector(':scope>.resourceMetrics')||root.querySelector(':scope>.navTop');ref&&ref.after(tabs(on));
 root.querySelectorAll(':scope>.uicard.details').forEach(e=>e.classList.add('m16Hide'));
 /* 탭과 겹치는 '고급 전술 연구' 버튼, 긴 안내 문장은 숨김 */
 root.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='고급 전술 연구')b.classList.add('m16Hide')});
 root.querySelectorAll('p,small').forEach(e=>{const t=e.textContent||'';if(t.length>60&&/배속|서버 연구 시간|한도를 공유/.test(t))e.classList.add('m16Hide')})}
/* 2026-12-16 사용자 OK 시안: 칸 줄이기(연구 한 줄, 시설 작은 칸), 서버 연구 동기화/모듈 연구 관리 빼기 */
function slim(root){
 root.querySelectorAll('button').forEach(b=>{const t=b.textContent.trim();if(/^서버 연구 동기화|^전술 모듈 연구 관리/.test(t))b.remove()});
 root.querySelectorAll('small,p,div').forEach(e=>{if(e.children.length)return;const t=(e.textContent||'').trim();if(/^서버 검증 연구|^서버 연구 전환 대기|^모듈 해금 연구 \d+건|^모듈 슬롯 조회 중/.test(t))e.remove()});
 /* 2026-12-17 진행 중 연구 칸을 작게 정리(독립, 통합 같은 모양), 빈 칸은 숨김, 잠긴 슬롯은 다음 한 칸만 '연구 슬롯 확장' 줄로 */
 root.querySelectorAll('section').forEach(s=>{if(!/^(독립|통합) 연구 슬롯/.test((s.querySelector('h3')?.textContent||'').trim()))return;s.classList.add('r16Q');let lockedSeen=false,shown=0;
  s.querySelectorAll('.sectionlist>button').forEach(b=>{if(/미개방 슬롯/.test(b.textContent))b.remove()});
  s.querySelectorAll('.growthWorkCard').forEach(c=>{const stt=c.dataset.workState;
   if(stt==='locked'){if(lockedSeen){c.remove();return}lockedSeen=true;shown++;c.classList.add('r16Up');const sm=c.querySelector(':scope>small'),bt=c.querySelector(':scope>button'),m=/🔒\s*(.+?) 일반 이상 클리어 (✓|미달성) \/ 연구 (\d+)\/(\d+) \/ ([\d,]+) CR \+ 에테르 ([\d,]+)/.exec(sm?.textContent||'');
    c.querySelector(':scope>b').textContent='연구 슬롯 확장';if(m&&sm){sm.innerHTML='<span></span><span></span>';sm.children[0].textContent=m[1]+' 클리어';sm.children[0].className=m[2]==='✓'?'ok':'';sm.children[1].textContent='연구 '+m[3]+' / '+m[4];sm.children[1].className=+m[3]>=+m[4]?'ok':'';const k=$('span','r16UpC',resourceIcon('credits')+'<i>'+Number(String(m[5]).replace(/,/g,'')).toLocaleString('ko-KR')+'</i>'+resourceIcon('cores')+'<i>'+m[6]+'</i>');sm.after(k)}
    if(bt){const bb=bt.querySelector('b');if(bb)bb.textContent='확장'}return}
   if(c.classList.contains('labIdle')||stt==='free'){c.remove();return}shown++;
   const sm=c.querySelectorAll(':scope>small');if(sm[1])sm[1].remove();});
  if(!shown)s.classList.add('m16Hide')})}
const pips=(lv,mx)=>{const w=$('div','r16Pip');for(let i=0;i<mx;i++)w.append($('i',i<lv?'on':''));return w};
const costHtml=t=>{const m=/([\d,]+)\s*(CR|에테르|CORE)/.exec(t||'');return m?resourceIcon(m[2]==='CR'?'credits':'cores')+'<span>'+m[1]+'</span>':null};
function compact(root){root.querySelectorAll('.r16Card').forEach(c=>{if(c.dataset.r16c)return;c.dataset.r16c=1;c.classList.add('r16Row');
  const lv=c.querySelector(':scope>.r16Lv'),b=c.querySelector(':scope>b'),m=/Lv\.(\d+)\s*\/\s*(\d+)/.exec(lv?.textContent||'');
  if(b&&m){const i=$('i','r16LvI');i.textContent='Lv.'+m[1]+'/'+m[2];b.append(i);const sm=c.querySelector(':scope>small:not(.r16Cost)');(sm||b).after(pips(+m[1],+m[2]))}
  const bt=c.querySelector(':scope>button');if(bt&&/최대 강화/.test(bt.textContent)&&b){const mx=$('i','r16Max');mx.textContent='MAX';b.append(mx);bt.remove();c.classList.add('r16Done')}/* 최대는 이름 옆에, 버튼 자리 비움 */else if(bt){const bb=bt.querySelector(':scope>b');const h=costHtml(bb?.textContent);if(bb&&h)bb.innerHTML=h;else if(bb)bb.textContent=bb.textContent.replace(/^연구\s*\/\s*/,'')}
  const ck=c.querySelector(':scope>.r16Cost');if(ck){const h=costHtml(ck.textContent);const pl=$('span','r16Pill',h||ck.textContent);ck.replaceWith(pl)}})}
function facility(root){root.querySelectorAll('.uicard').forEach(c=>{if(c.dataset.r16f)return;const b=c.querySelector(':scope>b');if(!b||!c.querySelector('.r16Art'))return;const m=/^(.*?)\s*\/\s*Lv\.(\d+)\/(\d+)/.exec(b.textContent.trim());if(!m)return;c.dataset.r16f=1;c.classList.add('r16F');
  b.innerHTML='<span></span><em></em>';b.querySelector('span').textContent=m[1];b.querySelector('em').textContent='Lv.'+m[2]+' / '+m[3];if(+m[2]>=+m[3])c.classList.add('max');
  const sm=c.querySelector(':scope>small');if(sm){sm.textContent=sm.textContent.replace(/^[A-Z ]+\/\s*/,'').replace('레벨당 ','');sm.after(pips(+m[2],+m[3]))}
  const bt=c.querySelector(':scope>button');if(bt){const bb=bt.querySelector(':scope>b');if(bb&&/시설 확장/.test(bb.textContent))bb.textContent='확장';const s2=bt.querySelector(':scope>small');if(s2)s2.textContent=s2.textContent.replace(/^건설 시간\s*/,'').replace(/\s*\/\s*빈 슬롯.*$/,'').replace(/(^|\s)0시간\s*/,' ').replace(/\s0초$/,'').trim()}})}
function cards(root,cat){root.querySelectorAll('.uicard, button').forEach(c=>{if(c.tagName==='BUTTON'&&!(c.querySelector(':scope>b')&&c.querySelector(':scope>.progressTrack')))return;const hb=c.querySelector(':scope>b');if(!c.classList.contains('labResearchCompact')&&!(hb&&/ \/ Lv\.\d+\/\d+$/.test(hb.textContent)&&c.querySelector(':scope>.progressTrack')))return;if(c.dataset.r16)return;c.dataset.r16=1;c.classList.add('r16Card');const b=c.querySelector(':scope>b');if(b){const m=b.textContent.match(/^(.*) \/ Lv\.(\d+)\/(\d+)$/);if(m){b.textContent=m[1];const em=$('em','r16Lv');em.textContent='Lv.'+m[2]+' / '+m[3];b.after(em);if(+m[2]>=+m[3])c.classList.add('max')}}
  const im=$('img','r16Chip');im.alt='';im.src=(window.__T1216C||{})[DEP[cat]||'tec']||'';c.prepend(im);
  const d=c.querySelector(':scope>small');if(d){let t=d.textContent.replace(/^레벨당 /,'').replace(/ \/ 예정 .*$/,'');const cm=t.match(/^(.*) \/ ([\d,]+ (?:CR|에테르|CORE))$/);t=(cm?cm[1]:t).replace(/\s*\(.*\)/,'');d.textContent=t;if(cm&&c.tagName==='BUTTON'){const k=$('small','r16Cost');k.textContent=cm[2];c.append(k)}}
  c.parentElement?.classList.add('r16Grid')})}
/* 2026-12-17 시설 확장 슬롯 늘리기(원래 개발 메뉴에만 있던 '추가 슬롯 개방'을 시설 탭 슬롯 칸 아래로) */
function hqSlotUp(root){const strip=root.querySelector('.growthSlotStrip');if(!strip||root.querySelector('.r16Up'))return;const lv=devSlots('hq');if(lv>=3)return;const cr=lv===1?10000:35000,m=lv===1?20:60,sec=lv===1?4:9,open=stageOpen(sec);
 const c=$('div','uicard growthWorkCard r16Up','<b>시설 슬롯 확장</b><small><span></span></small>');c.dataset.workState='locked';const sp=c.querySelector('small span');sp.textContent='SECTOR '+String(sec+1).padStart(2,'0')+' 개방';sp.className=open?'ok':'';
 c.append($('span','r16UpC',resourceIcon('credits')+'<i>'+cr.toLocaleString('ko-KR')+'</i>'+resourceIcon('residualCore')+'<i>'+m+'</i>'));
 const b=$('button','','<b>확장</b>');b.type='button';b.disabled=!open||profile.credits<cr||(progression.residualCore||0)<m;b.onclick=async()=>{if(confirm('시설 슬롯 확장 비용을 사용하시겠습니까?')&&await devUnlock('hq'))hqMenu()};c.append(b);strip.after(c)}
/* 2026-12-17 아래 메뉴 연구개발의 느낌표: 이 버튼으로 가는 연구, 시설만 센다(무기 개조, 특성의 빈 슬롯은 요원 탭 것이라 여기서 빼냄) */
paintLabDock=function(b){const q=sharedLabStatus(),n=(q.known?q.free+q.ready:0)+devAlert('hq');b.querySelectorAll('.rewardDot').forEach(x=>x.remove());b.classList.remove('rewardPending');rewardMark(b,n);const m=b.querySelector('.rewardDot');if(m){m.title='빈 슬롯 또는 완료 작업 '+n+'개';m.setAttribute('aria-label',m.title)}};
const _rm=researchMenu;researchMenu=function(){try{researchShowLocked=true}catch(_){}/* 고급 연구를 보는 중이면 뒤에서 도는 새로 그리기에 화면이 바뀌지 않게 */if(hi&&mode==='research'&&window.aiuAwaken?.on('r'))return;const r=_rm.apply(this,arguments);const root=rootNow();if(root&&mode==='research'&&hi&&window.aiuAwaken){high(root);return r}if(root&&mode==='research'){dot();const adv=typeof researchTier!=='undefined'&&researchTier==='advanced';head(root,adv?'adv':'res');cards(root,adv?(typeof advancedCategory!=='undefined'?advancedCategory:''):researchCategory);slim(root);compact(root)}return r};
const _am=advancedResearchMenu;advancedResearchMenu=function(cat){try{researchShowLocked=true}catch(_){}const r=_am.apply(this,arguments);const root=rootNow();if(root&&mode==='advancedResearch'){head(root,'adv');cards(root,cat||'전투공학부');slim(root);compact(root)}return r};
const _hm=hqMenu;hqMenu=function(ret){const r=_hm.call(this,ret||(()=>menu()));const root=rootNow();if(root&&mode==='hqFacilities'){head(root,'fac');root.classList.add('r16Fac');facility(root);hqSlotUp(root)}return r};
const _ha=hqArt;hqArt=function(id,lv){if(!PR[id])return _ha.apply(this,arguments);const w=$('div','r16Art');const im=$('img');im.alt='';im.src=PR[id];w.append(im);return w};
/* 아래 메뉴 '연구개발'은 바로 연구 탭으로 (특성, 무기 개조는 요원 탭, 시설은 시설 탭) */
developmentMenu=function(){hi=false;researchTier='basic';return researchMenu()};
})();
/*RESEARCH1216 END*/
