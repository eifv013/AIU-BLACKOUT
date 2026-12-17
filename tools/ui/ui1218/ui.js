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
