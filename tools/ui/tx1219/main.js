/* 2026-12-19 메뉴 전환(사용자 선택 B: 누른 메뉴 방향으로 옆에서 밀려 들어옴). 검은 화면이 비치지 않게 이전 화면을 잠깐 남겨 두고 겹쳐서 넘김(교차). 아래 메뉴 줄은 움직이지 않음 */
(()=>{const panel=document.getElementById('panel');if(!panel)return;
const ORDER=['모듈','요원','본부','연구개발','보급'];let last=null,lastMd=null;
const cur=w=>{const a=w.querySelector(':scope>nav button.active b,:scope>nav button.active');if(a)return a.textContent.trim();if(w.classList.contains('hqRedesign'))return '본부';return null};
const parts=w=>[...w.children].filter(c=>!/^(NAV|FOOTER)$/.test(c.tagName));
const ez='cubic-bezier(.2,.75,.25,1)',DUR=300;
/* d: 1/-1 = 아래 메뉴 칸이 바뀜(옆으로), 0 = 같은 메뉴 안에서 들어가고 나옴(제자리에서 살짝 떠오르며 겹침) */
const STILL='.navTop,.resourceMetrics,.m16Tabs,header';
function play(w,old,d){
 /* 새 화면 */for(const e of parts(w)){if(d===0&&e.matches(STILL))continue;e.animate(d?[{transform:'translateX('+(28*d)+'px)',opacity:0},{transform:'none',opacity:1}]:[{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],{duration:DUR,easing:ez,fill:'backwards'})}
 /* 이전 화면: 반대쪽으로 밀려 나가며 사라짐(새 화면 아래에 깔림) */
 if(old&&old.nodeType===1&&!window.__txOff){try{old.setAttribute('inert','');old.setAttribute('aria-hidden','true');if(getComputedStyle(panel).position==='static')panel.style.position='relative';const r=panel.getBoundingClientRect();old.classList.add('tx19Old');old.style.cssText+=';position:absolute;left:0;top:'+(panel.scrollTop||0)+'px;width:'+r.width+'px;height:'+r.height+'px;overflow:hidden;pointer-events:none;z-index:0';old.querySelectorAll(':scope>nav,:scope>footer').forEach(x=>x.style.visibility='hidden');panel.append(old);/* 맨 뒤에 붙여야 다른 코드가 '#panel .uiwrap'으로 새 화면을 찾음 */w.style.position=w.style.position||'relative';w.style.zIndex='1';
  const a=old.animate([{transform:'none',opacity:1},{transform:d?'translateX('+(-36*d)+'px)':'none',opacity:0}],{duration:DUR*.8,easing:'ease-out',fill:'forwards'});const fin=()=>{old.remove();w.style.zIndex=''};a.onfinish=fin;setTimeout(fin,DUR+120)}catch(_){try{old.remove()}catch(__){}}}}
const ob=new MutationObserver(ms=>{try{if(typeof mode!=='undefined'&&/^(play|level|cine|setup|result)$/.test(mode))return;let w=null,old=null;for(const m of ms){for(const n of m.addedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains('uiwrap')&&!n.classList.contains('tx19Old'))w=n;for(const n of m.removedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains('uiwrap')&&!n.classList.contains('tx19Old'))old=n}
 if(!w)return;const to=cur(w)||last||'본부',md=(typeof mode!=='undefined'?mode:'')+'|'+((w.querySelector(':scope>.navTop h2,:scope h2')||{}).textContent||'');
 /* 같은 화면을 다시 그린 것(분류 버튼 등)은 움직이지 않음 */if(last&&to!==last)play(w,old,ORDER.indexOf(to)>ORDER.indexOf(last)?1:-1);else if(lastMd&&md!==lastMd)play(w,old,0);else if(old&&old.isConnected===false){}
 last=to;lastMd=md;ob.takeRecords()}catch(e){}});ob.observe(panel,{childList:true});
/* 팝업: 뒤는 서서히 어두워지고, 창은 살짝 커지며 나타남 */
const IDS=['gameDlg','ad17Pop','m2Sheet','cvSheet','m16Road','r17Pick','r19Det'];
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1||!(IDS.includes(n.id)||(n.classList&&n.classList.contains('b2Got'))))continue;n.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out'});const box=n.firstElementChild;if(box)box.animate([{opacity:0,transform:'scale(.93)'},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.2,.9,.25,1.12)'})}}).observe(document.body,{childList:true});
})();
