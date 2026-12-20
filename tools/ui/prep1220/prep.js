/* 작전 준비: 구역 칸 01~05를 STAGE 1~5로, '별 목표'를 '임무'로 (2026-12-20) */
(()=>{const ROT='<svg class="p20Rot" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5v4.6h-4.6"/><path d="M15.5 12a3.5 3.5 0 1 1-1.2-2.6"/></svg>';
 /* 정규 격리는 구역 이름 옆으로, 요원 변경은 요원 이름 위로 옮김(버튼 그대로 옮겨서 누르는 동작 유지) */
 const mv=p=>{const info=p.querySelector('.b2Info'),row=p.querySelector('.b2Info .b2Row'),op=p.querySelector('.b2Op'),sw=p.querySelector('.b2Swap'),ag=p.querySelector('.b2Ag');if(!info)return;
  const t=info.querySelector(':scope>b');if(t&&op&&op.parentElement!==t){t.classList.add('p20T');t.appendChild(op)}
  const nm=ag&&ag.querySelector(':scope>b');if(nm&&sw&&sw.parentElement!==nm){if(!sw.querySelector('.p20Rot'))sw.insertAdjacentHTML('afterbegin',ROT);sw.setAttribute('aria-label','요원 변경');nm.classList.add('p20N');nm.appendChild(sw)}
  if(nm&&sw&&!nm.dataset.p20){nm.dataset.p20='1';nm.addEventListener('click',e=>{if(e.target.closest('.b2Swap'))return;const b=nm.querySelector('.b2Swap');b&&b.click()})}
  if(row&&!row.children.length)row.style.display='none'};
 const run=()=>{try{const p=document.getElementById('panel');if(!p||!p.querySelector('.b2Diff'))return;
 p.querySelectorAll('.b2Dots .b2Dot>b').forEach(b=>{if(b.querySelector('small'))return;const m=b.textContent.trim().match(/^0?(\d+)$/);if(m)b.innerHTML='<small>STAGE</small>'+m[1]});
 mv(p);
 const h=p.querySelector('.pvHd>span');if(h&&h.textContent.trim()==='별 목표')h.textContent='임무'}catch(e){}};
 let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;run()})}).observe(document.documentElement,{childList:true,subtree:true});run()})();
