/*RESEARCH1216 BEGIN — 연구개발 개편(사용자 시안 TEST 반영): 연구/고급 연구/시설 탭, 연구 칩 카드, 시설 오브젝트 그림*/
(()=>{
const PR=window.__R1216P;
const DEP={'전투 연구':'atk','생존 연구':'sur','성장 및 회수':'grw','이상현상 연구':'spc','시설 연구':'tec','전투공학부':'atk','생체공학부':'sur','변칙연구부':'spc','전술분석부':'tec','군수지원부':'grw','차원연구부':'mob','시설관리부':'tec'};
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const rootNow=()=>panel.firstElementChild;
function tabs(on){const w=$('div','m16Tabs r16Tabs');/* 2026-12-16 위 탭은 연구 / 시설 개발 두 개. 기초, 고급은 아래 '연구 유형'에서 고름 */if(on==='adv')on='res';for(const [k,l,f] of [['res','연구',()=>{researchTier='basic';researchMenu()}],['fac','시설 개발',()=>hqMenu(()=>menu())]]){const b=$('button',k===on?'on':'');b.type='button';b.textContent=l;/* 아래 메뉴 화면 틀의 버튼 스타일보다 앞서게 */b.style.setProperty('background',k===on?'linear-gradient(180deg,#5b3591,#3a2160)':'#1a1226','important');b.style.setProperty('color',k===on?'#fff':'#9b8fb3','important');b.onclick=ev=>{ev.stopPropagation();if(k!==on)f()};w.append(b)}return w}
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
 root.querySelectorAll('section').forEach(s=>{if(/^독립 연구 슬롯/.test((s.querySelector('h3')?.textContent||'').trim()))s.classList.add('m16Hide')})}
const pips=(lv,mx)=>{const w=$('div','r16Pip');for(let i=0;i<mx;i++)w.append($('i',i<lv?'on':''));return w};
const costHtml=t=>{const m=/([\d,]+)\s*(CR|에테르|CORE)/.exec(t||'');return m?resourceIcon(m[2]==='CR'?'credits':'cores')+'<span>'+m[1]+'</span>':null};
function compact(root){root.querySelectorAll('.r16Card').forEach(c=>{if(c.dataset.r16c)return;c.dataset.r16c=1;c.classList.add('r16Row');
  const lv=c.querySelector(':scope>.r16Lv'),b=c.querySelector(':scope>b'),m=/Lv\.(\d+)\s*\/\s*(\d+)/.exec(lv?.textContent||'');
  if(b&&m){const i=$('i','r16LvI');i.textContent='Lv.'+m[1]+'/'+m[2];b.append(i);const sm=c.querySelector(':scope>small:not(.r16Cost)');(sm||b).after(pips(+m[1],+m[2]))}
  const bt=c.querySelector(':scope>button');if(bt){const bb=bt.querySelector(':scope>b');const h=costHtml(bb?.textContent);if(bb&&h)bb.innerHTML=h;else if(bb)bb.textContent=bb.textContent.replace(/^연구\s*\/\s*/,'')}
  const ck=c.querySelector(':scope>.r16Cost');if(ck){const h=costHtml(ck.textContent);const pl=$('span','r16Pill',h||ck.textContent);ck.replaceWith(pl)}})}
function facility(root){root.querySelectorAll('.uicard').forEach(c=>{if(c.dataset.r16f)return;const b=c.querySelector(':scope>b');if(!b||!c.querySelector('.r16Art'))return;const m=/^(.*?)\s*\/\s*Lv\.(\d+)\/(\d+)/.exec(b.textContent.trim());if(!m)return;c.dataset.r16f=1;c.classList.add('r16F');
  b.innerHTML='<span></span><em></em>';b.querySelector('span').textContent=m[1];b.querySelector('em').textContent='Lv.'+m[2]+' / '+m[3];if(+m[2]>=+m[3])c.classList.add('max');
  const sm=c.querySelector(':scope>small');if(sm){sm.textContent=sm.textContent.replace(/^[A-Z ]+\/\s*/,'').replace('레벨당 ','');sm.after(pips(+m[2],+m[3]))}
  const bt=c.querySelector(':scope>button');if(bt){const bb=bt.querySelector(':scope>b');if(bb&&/시설 확장/.test(bb.textContent))bb.textContent='확장';const s2=bt.querySelector(':scope>small');if(s2)s2.textContent=s2.textContent.replace(/^건설 시간\s*/,'').replace(/\s*\/\s*빈 슬롯.*$/,'').replace(/(^|\s)0시간\s*/,' ').replace(/\s0초$/,'').trim()}})}
function cards(root,cat){root.querySelectorAll('.uicard, button').forEach(c=>{if(c.tagName==='BUTTON'&&!(c.querySelector(':scope>b')&&c.querySelector(':scope>.progressTrack')))return;const hb=c.querySelector(':scope>b');if(!c.classList.contains('labResearchCompact')&&!(hb&&/ \/ Lv\.\d+\/\d+$/.test(hb.textContent)&&c.querySelector(':scope>.progressTrack')))return;if(c.dataset.r16)return;c.dataset.r16=1;c.classList.add('r16Card');const b=c.querySelector(':scope>b');if(b){const m=b.textContent.match(/^(.*) \/ Lv\.(\d+)\/(\d+)$/);if(m){b.textContent=m[1];const em=$('em','r16Lv');em.textContent='Lv.'+m[2]+' / '+m[3];b.after(em);if(+m[2]>=+m[3])c.classList.add('max')}}
  const im=$('img','r16Chip');im.alt='';im.src=(window.__T1216C||{})[DEP[cat]||'tec']||'';c.prepend(im);
  const d=c.querySelector(':scope>small');if(d){let t=d.textContent.replace(/^레벨당 /,'').replace(/ \/ 예정 .*$/,'');const cm=t.match(/^(.*) \/ ([\d,]+ (?:CR|에테르|CORE))$/);t=(cm?cm[1]:t).replace(/\s*\(.*\)/,'');d.textContent=t;if(cm&&c.tagName==='BUTTON'){const k=$('small','r16Cost');k.textContent=cm[2];c.append(k)}}
  c.parentElement?.classList.add('r16Grid')})}
const _rm=researchMenu;researchMenu=function(){const r=_rm.apply(this,arguments);const root=rootNow();if(root&&mode==='research'){const adv=typeof researchTier!=='undefined'&&researchTier==='advanced';head(root,adv?'adv':'res');cards(root,adv?(typeof advancedCategory!=='undefined'?advancedCategory:''):researchCategory);slim(root);compact(root)}return r};
const _am=advancedResearchMenu;advancedResearchMenu=function(cat){const r=_am.apply(this,arguments);const root=rootNow();if(root&&mode==='advancedResearch'){head(root,'adv');cards(root,cat||'전투공학부');slim(root);compact(root)}return r};
const _hm=hqMenu;hqMenu=function(ret){const r=_hm.call(this,ret||(()=>menu()));const root=rootNow();if(root&&mode==='hqFacilities'){head(root,'fac');root.classList.add('r16Fac');facility(root)}return r};
const _ha=hqArt;hqArt=function(id,lv){if(!PR[id])return _ha.apply(this,arguments);const w=$('div','r16Art');const im=$('img');im.alt='';im.src=PR[id];w.append(im);return w};
/* 아래 메뉴 '연구개발'은 바로 연구 탭으로 (특성, 무기 개조는 요원 탭, 시설은 시설 탭) */
developmentMenu=function(){researchTier='basic';return researchMenu()};
})();
/*RESEARCH1216 END*/
