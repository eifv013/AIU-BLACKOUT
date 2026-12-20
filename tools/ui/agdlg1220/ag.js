/* 요원 변경 창: 큰 미리보기 + 원형 얼굴 (2026-12-20). 원래 버튼(.gdAg, 요원 탭, 닫기)은 숨기고 그대로 눌러서 동작은 게임 코드가 처리 */
(()=>{const ROLE={nightfall:'근접 광역 피해',vesper:'표적 범위 감속, 표식',blaze:'표적 범위 폭발',longshot:'직선 관통 피해',rampart:'근접 피해, 넉백',halo:'광역 피해, 회복',scanner:'광역 피해, 감속',breaker:'근접 광역 피해, 넉백',echo:'광역 피해 2회',inferno:'전방 부채꼴 화염 피해',frost:'광역 피해, 긴 감속',anchor:'광역 피해, 넉백',thunder:'연쇄 피해',vortex:'흡인, 범위 피해',requiem:'직선 관통 저격',ironside:'광역 피해, 넉백, 보호막',blackbox:'흡인, 감속',ghost:'단일 적 대량 피해',judge:'정예 우선 단일 사격',aegis:'광역 감속, 넉백, 보호막',oracle:'표적 범위 감속, 표식',eclipse:'흡인 후 2회 피해',reaper:'저체력 적 추가 피해',bolt:'표적 주변 연쇄 피해',phantom:'표적 범위 감속',titan:'넉백, 장갑 일부 무시',exorcist:'보호막 추가 피해, 회복'};
 const IG='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg>',IX='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 const build=box=>{try{box.classList.add('ag20');const src=[...box.querySelectorAll('.gdAgGrid .gdAg')];if(!src.length){box.classList.remove('ag20');return}
  const L=src.map(b=>{const sm=b.querySelectorAll('small');const on=b.classList.contains('on');const ph=b.querySelector('.ph');return {b,id:b.dataset.id,on,n:(b.querySelector('b')||{}).textContent||'',r:on?(ROLE[b.dataset.id]||''):((sm[0]||{}).textContent||''),p:(b.querySelector('small.ps')||{}).textContent||'',img:ph?ph.style.backgroundImage:''}});
  let F=Math.max(0,L.findIndex(x=>x.on));
  const w=document.createElement('div');w.className='a2W';w.style.cssText='display:contents';
  w.innerHTML='<div class="a2Hd"><div class="tt">요원 변경</div><div class="a2B a2All" role="button">'+IG+'요원 탭</div><div class="a2B x a2X" role="button" aria-label="닫기">'+IX+'</div></div><div class="a2Pv"><div class="a2In"></div><div class="a2Go" role="button"></div></div><div class="a2Gr">'+L.map((x,i)=>'<div class="a2C" role="button" data-i="'+i+'"><i>'+(x.on?'<u></u>':'')+'</i><em>'+esc(x.n)+'</em></div>').join('')+'</div>';
  box.appendChild(w);
  const pv=w.querySelector('.a2Pv'),inf=w.querySelector('.a2In'),go=w.querySelector('.a2Go'),cs=[...w.querySelectorAll('.a2C')];cs.forEach((c,i)=>{c.querySelector('i').style.backgroundImage=L[i].img});
  const show=()=>{const x=L[F];pv.style.backgroundImage=x.img;pv.classList.remove('fd');void pv.offsetWidth;pv.classList.add('fd');inf.innerHTML='<b>'+esc(x.n)+'</b><span>'+esc(x.r)+'</span><span class="ps">'+esc(x.p)+'</span>';go.textContent=x.on?'출격 중':'선택';go.classList.toggle('dis',x.on);cs.forEach((c,i)=>c.classList.toggle('f',i===F))};
  cs.forEach((c,i)=>c.onclick=e=>{e.stopPropagation();F=i;show()});
  go.onclick=e=>{e.stopPropagation();const x=L[F];if(x.on)return;go.classList.add('wait');x.b.click()};
  w.querySelector('.a2All').onclick=e=>{e.stopPropagation();const b=box.querySelector('.gdBtns .gdAll');b&&b.click()};
  w.querySelector('.a2X').onclick=e=>{e.stopPropagation();const b=[...box.querySelectorAll('.gdBtns button')].find(b=>!b.classList.contains('gdAll'));b&&b.click()};
  show();const fc=cs[F];if(fc){const g=w.querySelector('.a2Gr');g.scrollTop=Math.max(0,fc.offsetTop-g.offsetTop-8)}
 }catch(e){box.classList.remove('ag20');box.querySelector('.a2W')?.remove()}};
 const run=()=>{const box=document.querySelector('#gameDlg .gdAgents');if(box&&!box.classList.contains('ag20'))build(box)};
 let q=0;new MutationObserver(()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;run()})}).observe(document.documentElement,{childList:true,subtree:true});run()})();
