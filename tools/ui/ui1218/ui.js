/* 2026-12-18 메뉴 안 느낌표(아래 메뉴에 느낌표가 있으면 화면 안에도 어디를 눌러야 하는지 표시), 재화 부족 버튼 표시 */
(()=>{const panel=document.getElementById('panel');if(!panel)return;
const bang=(el,cls)=>{if(!el||el.querySelector(':scope>.u18Bang'))return;const i=document.createElement('i');i.className='u18Bang'+(cls?' '+cls:'');i.textContent='!';if(!cls&&getComputedStyle(el).position==='static')el.style.position='relative';el.append(i)};
const unbang=el=>el&&el.querySelectorAll(':scope>.u18Bang').forEach(x=>x.remove());
let busy=false,q=0;
function paint(){q=0;if(busy)return;busy=true;try{
 const tabs=panel.querySelector('.m16Tabs.r16Tabs');
 if(tabs){let lab={free:0,ready:0,known:false},hq=0;try{lab=sharedLabStatus()}catch(_){}try{hq=devAlert('hq')}catch(_){}
  const n1=lab.known?lab.free+lab.ready:0;const [t1,t2]=tabs.querySelectorAll('button');
  n1>0?bang(t1):unbang(t1);hq>0?bang(t2):unbang(t2);
  /* 빈 슬롯 줄 */
  panel.querySelectorAll('.growthSlotStrip .growthSlotHead').forEach(h=>{const free=h.parentElement.querySelector('.growthSlotCells span[data-state=free]');const b=h.querySelector('b');if(!b)return;free?bang(b,'in'):unbang(b)});
  /* 완료된 작업 */
  panel.querySelectorAll('.tabBody .growthWorkCard[data-work-state=ready] button,.tabBody .growthWorkCard[data-work-state=done] button').forEach(b=>bang(b));
  /* 재화가 모자란 연구 줄 */
  panel.querySelectorAll('.r16Row>button').forEach(b=>{const lack=/재화 부족/.test(b.textContent)||(b.disabled&&b.querySelector('.resourceIcon')&&b.title&&/부족/.test(b.title));b.classList.toggle('u18Lack',!!lack)})}
}catch(_){}finally{setTimeout(()=>{busy=false},0)}}
new MutationObserver(()=>{if(busy||q)return;q=setTimeout(paint,120)}).observe(panel,{childList:true,subtree:true});paint()})();
/* 2026-12-18 마지막으로 고른(플레이한) 구역과 위험도를 기억했다가 다음 접속 때 그대로 보여 줌. 계정별로 이 기기에 저장 + 저장 데이터(progression.lastPick)에도 함께 */
(()=>{const key=()=>'aiu-lastpick-'+((typeof cloudUser!=='undefined'&&cloudUser&&cloudUser.id)||'local');
const read=()=>{let v=null;try{v=JSON.parse(localStorage.getItem(key())||'null')}catch(_){}const q=(typeof progression!=='undefined'&&progression&&progression.lastPick)||null;if(q&&(!v||(q.t||0)>(v.t||0)))v=q;return v};
const save=()=>{try{if(typeof operationMode!=='undefined'&&operationMode!=='campaign')return;const v={s:stageIndex,d:diffIndex,t:Date.now()};localStorage.setItem(key(),JSON.stringify(v));if(progression)progression.lastPick=v}catch(_){}};
const restore=()=>{try{const v=read();if(!v||typeof v.s!=='number')return;if(typeof stageOpen==='function'&&!stageOpen(v.s))return;stageIndex=v.s;chapterIndex=Math.floor(v.s/5);if(typeof v.d==='number'&&v.d>=0&&v.d<DIFF.length)diffIndex=v.d}catch(_){}};
if(typeof setup==='function'){const o=setup;setup=function(){const r=o.apply(this,arguments);save();return r}}
if(typeof applySave==='function'){const o=applySave;applySave=function(){const r=o.apply(this,arguments);restore();return r}}
if(typeof start==='function'){const o=start;start=function(){save();return o.apply(this,arguments)}}
window.__aiuLastPick={save,restore,read};restore()})();
/* 2026-12-19 마지막 보스 뒤 탈출 연출 중에 경험치석이 다 들어오면 레벨업은 되게(스킬 선택 창은 띄우지 않음). 예전엔 경험치가 100%에서 멈춤 */
(()=>{if(typeof window.aiuCineTick!=='function')return;const o=window.aiuCineTick;window.aiuCineTick=function(dt){const r=o.apply(this,arguments);try{if(p&&p.extract&&typeof combatLevelReady==='function'){let n=0;while(combatLevelReady(p)&&n<20){p.xp-=p.next;p.level++;p.next=xpRequired(p.level);n++}if(n){try{sound('level')}catch(_){}try{deviceVibrate?.(20)}catch(_){}p.cineLevelUps=(p.cineLevelUps||0)+n}}}catch(_){}return r}})();
