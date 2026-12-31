/*REC1217 BEGIN — 2026-12-17 기록실 개편(사용자 OK 시안 A): 탭은 업적 / 명예 상점, 업적은 조건마다 한 칸(현재 단계), 받은 것은 체크 표시, 대표 칭호 창, 명예 상점 정리 (TEST)*/
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const CK='<svg class="r17Ck" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#7fe3a4"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#0e2a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LK='<svg class="r17Lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="#8f86a6"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="#8f86a6" stroke-width="2.4"/></svg>';
const fmt=n=>Number(n).toLocaleString('ko-KR');
let cat='전체',fcat='all';
const rootNow=()=>document.querySelector('#panel .uiwrap');
const btn=(c,h)=>{const b=$('button',c,h);b.type='button';return b};
function fixTabs(root){const t=root.querySelector(':scope>.m16Tabs');if(!t)return;t.classList.add('r17Tabs')}
function hideOld(root){[...root.children].forEach(e=>{if(e.matches('.navTop,.resourceMetrics,.m16Tabs,.navOriginalTitle,.r17'))return;e.classList.add('m16Hide')})}
/* 재화 줄의 명예 점수가 늘 0으로 나오던 버그: 실제 잔액으로 */
if(typeof resourceMetrics==='function'){const _rm=resourceMetrics;resourceMetrics=function(keys){let s=_rm.apply(this,arguments);try{if(s.includes('data-resource="merit"'))s=s.replace(/(data-resource="merit"[\s\S]*?<strong[^>]*>)[^<]*(<\/strong>)/,(m,x,y)=>x+resourceNumber(meritBalance())+y)}catch(_){}return s}}
/* ── 업적 ── */
function pick(){document.getElementById('r17Pick')?.remove();const h=honorState();const ov=$('div');ov.id='r17Pick';const bx=$('div','r17Pk','<div class="r17PkH"><b>대표 칭호</b><span></span></div><div class="r17PkL"></div>');
 const own=HONOR_TITLES.filter(t=>h.claimed.includes(t[0])).sort((a,b)=>b[3]-a[3]);bx.querySelector('span').textContent='받은 칭호 '+own.length;const L=bx.querySelector('.r17PkL');const cur=own.some(t=>t[0]===h.selected)?h.selected:null;
 const row=(name,color,on,fn)=>{const b=btn(on?'on':'');const n=$('b');n.textContent=name;n.style.color=color;b.append(n);if(on)b.insertAdjacentHTML('beforeend',CK);b.onclick=async()=>{ov.remove();if(!on)await fn();honorMenu(menu)};L.append(b)};
 row('칭호 없음','#a99fc0',!cur,async()=>{if(cur)await honorEquip(cur)});
 for(const t of own)row(t[1],HONOR_COLORS[t[3]],cur===t[0],async()=>{await honorEquip(t[0])});
 ov.append(bx);ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});document.body.append(ov)}
function drawHonor(root){const h=honorState(),m=(currentCombatServerMode()==='server'&&currentHonorSnapshot()?.metrics)||honorMetrics(),ready=new Set(honorReady().map(t=>t[0]));
 const box=$('div','r17 r17Honor');
 const sel=honorSelected(),rep=btn('r17Rep','<small>대표 칭호</small><b></b><span>변경</span>'),rb=rep.querySelector('b');rb.textContent=sel?sel[1]:'칭호 없음';rb.style.color=sel?HONOR_COLORS[sel[3]]:'#a99fc0';rep.onclick=pick;box.append(rep);
 const chips=$('div','r17Chips');for(const c of ['전체','작전','육성','발견','특수']){const b=btn(c===cat?'on':'');b.textContent=c;if(c!=='전체'&&HONOR_TITLES.some(t=>t[2]===c&&ready.has(t[0])))b.append($('i'));b.onclick=()=>{cat=c;honorMenu(menu)};chips.append(b)}box.append(chips);
 if(ready.size){const tot=[...ready].reduce((n,id)=>n+(Number(honorReward(HONOR_TITLES.find(t=>t[0]===id)))||0),0);const all=btn('r17All','<b>모두 받기</b>'+resourceIcon('merit')+'<em></em>');all.querySelector('em').textContent=tot;
  all.onclick=()=>{const o=[...root.children].find(e=>e.tagName==='BUTTON'&&/달성 칭호 모두 수령/.test(e.textContent));if(o){all.disabled=true;o.click()}};box._all=all}
 const chains={};for(const t of HONOR_TITLES)(chains[t[6]]=chains[t[6]]||[]).push(t);
 const list=$('div','r17List'),cards=[];
 for(const [key,ts0] of Object.entries(chains)){const ts=[...ts0].sort((a,b)=>a[5]-b[5]);if(cat!=='전체'&&ts[0][2]!==cat)continue;
  const cur=ts.find(t=>!h.claimed.includes(t[0])),done=!cur,t=cur||ts[ts.length-1],can=!done&&ready.has(t[0]),v=Math.min(t[5],Number(m[key])||0);
  const c=$('div','r17Cd'+(can?' ready':done?' done':'')),L=$('div','r17L'),n=$('div','r17N');n.textContent=t[1];n.style.color=HONOR_COLORS[t[3]];
  const g=$('div','r17G','<span></span><em></em>');g.children[0].textContent=t[4];g.children[1].textContent=fmt(v)+' / '+fmt(t[5]);
  const bar=$('div','r17Bar','<i></i>');bar.firstChild.style.cssText='width:'+Math.min(100,v/t[5]*100)+'%;background:'+HONOR_COLORS[t[3]];
  const pip=$('div','r17Pip');for(const x of ts){const i=$('i');if(h.claimed.includes(x[0]))i.style.background=HONOR_COLORS[x[3]];pip.append(i)}L.append(n,g,bar,pip);
  const R=$('div','r17R');if(done)R.innerHTML=CK;else{R.innerHTML='<span class="r17Rw">'+resourceIcon('merit')+'<em></em></span>';R.querySelector('em').textContent=honorReward(t);
   if(can){const b=btn('r17Bt');b.textContent='받기';b.onclick=async()=>{b.disabled=true;if(await honorClaim(t[0]))honorReveal(t,1,()=>honorMenu(menu));else honorMenu(menu)};R.append(b)}}
  c.append(L,R);cards.push([can?0:done?2:1,-(v/t[5]),c])}
 cards.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 /* 2026-12-19 업적 C(사용자 선택): 받을 수 있는 것 먼저 크게 + 모두 받기, 진행 중은 한 줄씩, 완료는 맨 아래 */
 for(const [k,tt] of [[0,'받을 수 있음'],[1,'진행 중'],[2,'완료']]){const xs=cards.filter(x=>x[0]===k);if(!xs.length)continue;const hh=$('div','r19H'),hb=$('b');hb.textContent=tt+' '+xs.length;hh.append(hb);if(k===0&&box._all)hh.append(box._all);list.append(hh);for(const x of xs){x[2].classList.add(k===0?'r19Big':'r19Thin');list.append(x[2])}}
 box.append(list);root.append(box)}
if(typeof honorMenu==='function'){const _h=honorMenu;honorMenu=function(){try{honorCategory='전체';honorFilter='all';honorPage=0}catch(_){}const r=_h.apply(this,arguments);
 try{const root=rootNow();if(root&&mode==='honor'){fixTabs(root);if(root.querySelector('.honorCard')){hideOld(root);drawHonor(root)}}}catch(e){console.warn('rec1217 honor',e)}return r}}
/* ── 명예 상점 ── */
function drawShop(root){const h=frameState(),bal=Number(meritBalance())||0,box=$('div','r17 r17Shop');
 const pv=$('div','r17Pv'),fr=applyProfileFrame($('div','r17Fr')),nm=$('b');nm.textContent=currentIdentity()?.nickname||'AIU 요원';fr.append(nm);pv.append(fr);const sel=honorSelected();if(sel){const s=$('small');s.textContent=sel[1];s.style.color=HONOR_COLORS[sel[3]];pv.append(s)}box.append(pv);
 const chips=$('div','r17Chips c3');for(const [id,name] of [['all','전체'],['owned','보유'],['available','교환 가능']]){const b=btn(id===fcat?'on':'');b.textContent=name;b.onclick=()=>{fcat=id;honorShop(menu)};chips.append(b)}box.append(chips);
 const grid=$('div','r17Fg');
 for(const f of HONOR_FRAMES){const [id,name,rank,cost,req]=f,has=h.frames.includes(id),allowed=frameAllowed(f,h),eq=h.frameSelected===id;
  if(fcat==='owned'&&!has||fcat==='available'&&(has||!allowed||bal<cost))continue;
  const t=$('div','r17Ft'+(eq?' eq':!has&&!allowed?' lk':'')),p=applyProfileFrame($('div','r17Fr'),f),b0=$('b');b0.textContent=name;p.append(b0);t.append(p);
  if(eq)t.append($('div','r17Bn on',CK+'<span>장착 중</span>'));
  else if(has){const b=btn('r17Bn use');b.textContent='장착';b.onclick=async()=>{b.disabled=true;await frameEquip(id);honorShop(menu)};t.append(b)}
  else if(!allowed){const d=$('div','r17Bn no',LK+'<span></span>');d.querySelector('span').textContent=HONOR_TITLES.find(x=>x[0]===req)?.[1]||'';t.append(d)}
  else{const b=btn('r17Bn buy',resourceIcon('merit')+'<em></em>');b.querySelector('em').textContent=cost;b.disabled=bal<cost;b.onclick=async()=>{if(!confirm(name+' 프레임을 교환하시겠습니까?\n비용: 명예 '+cost+'점\n교환 후 잔액: '+(bal-cost)+'점'))return;b.disabled=true;if(await framePurchase(id))frameReveal(f,()=>honorShop(menu));else{honorShop(menu);/* 이유 없이 끝나지 않게 */if(!document.getElementById('gameDlg'))alert('저장 처리 중이라 교환하지 못했어요. 잠시 뒤 다시 눌러 주세요.')}};t.append(b)}
  grid.append(t)}
 box.append(grid);root.append(box)}
if(typeof honorShop==='function'){const _s=honorShop;honorShop=function(){try{frameFilter='all';framePage=0}catch(_){}const r=_s.apply(this,arguments);
 try{const root=rootNow();if(root&&mode==='honorShop'){root.classList.add('m16Rec');if(!root.querySelector(':scope>.resourceMetrics')){const t=document.createElement('div');t.innerHTML=resourceMetrics(['credits','merit','prisms']);root.querySelector(':scope>.navTop')?.after(t.firstElementChild)}
  fixTabs(root);if(root.querySelector('.honorFrameGrid')){hideOld(root);drawShop(root)}}}catch(e){console.warn('rec1217 shop',e)}return r}}
})();
/*REC1217 END*/
