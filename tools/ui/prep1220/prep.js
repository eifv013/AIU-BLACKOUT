/* 작전 준비: 구역 칸 01~05를 STAGE 1~5로, '별 목표'를 '임무'로 (2026-12-20) */
(()=>{const run=()=>{try{const p=document.getElementById('panel');if(!p||!p.querySelector('.b2Diff'))return;
 p.querySelectorAll('.b2Dots .b2Dot>b').forEach(b=>{if(b.querySelector('small'))return;const m=b.textContent.trim().match(/^0?(\d+)$/);if(m)b.innerHTML='<small>STAGE</small>'+m[1]});
 const h=p.querySelector('.pvHd>span');if(h&&h.textContent.trim()==='별 목표')h.textContent='임무'}catch(e){}};
 let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;run()})}).observe(document.documentElement,{childList:true,subtree:true});run()})();
