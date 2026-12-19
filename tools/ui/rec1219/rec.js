/* 2026-12-19 기록 C(사용자 선택): 요약(누적 작전, 성공률, 최장 생존) + 구역 최고 기록 + 날짜별 타임라인. 기록을 누르면 그 작전의 결과 화면 내용을 가운데 창으로 */
(()=>{const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const uid=()=>(typeof cloudUser!=='undefined'&&cloudUser&&cloudUser.id)||'local';
const KD=()=>'aiu-rundet-'+uid(),KI=()=>'aiu-runimg-'+uid();
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(_){return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const hash=s=>{let h=5381;for(let i=0;i<s.length;i+=7)h=(h*33^s.charCodeAt(i))>>>0;return 'i'+h.toString(36)+s.length.toString(36)};
const fmt=n=>Number(n||0).toLocaleString('ko-KR'),ft=s=>{s=Math.max(0,Math.floor(s||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
/* ── 결과 화면 내용 저장(그림은 따로 한 번만 저장) ── */
let saved=null;
function capture(){const k=document.querySelector('#panel .combatResult .rsK');if(!k||!k.querySelector('.top'))return;const R=progression.records&&progression.records[0];if(!R)return;const sig=[R.time,R.kills,R.win,R.diff,R.stage].join('|');if(saved===sig)return;saved=sig;
 try{const c=k.cloneNode(true);c.querySelectorAll('.btm,button.x2,.x2').forEach(x=>x.remove());
  const lg=[...document.querySelectorAll('#panel .combatResult>h3.resultTitle')].find(h=>/전투 분석/.test(h.textContent));let extra='';if(lg&&lg.nextElementSibling)extra='<div class="r19An">'+lg.outerHTML+lg.nextElementSibling.outerHTML+'</div>';
  const imgs=get(KI())||{};const swap=el=>{el.querySelectorAll('img').forEach(i=>{const s=i.getAttribute('src')||'';if(s.startsWith('data:')){const h=hash(s);imgs[h]=s;i.setAttribute('src','');i.setAttribute('data-r19',h)}})};swap(c);
  let ex=$('div');ex.innerHTML=extra;swap(ex);
  const list=(get(KD())||[]).filter(x=>x.sig!==sig);list.unshift({sig,at:Date.now(),h:c.innerHTML,x:ex.innerHTML,stage:k.querySelector('.sec')?.textContent||R.stage});
  const used=new Set();const keep=list.slice(0,30);keep.forEach(d=>{for(const m of (d.h+d.x).matchAll(/data-r19="([^"]+)"/g))used.add(m[1])});for(const h of Object.keys(imgs))if(!used.has(h))delete imgs[h];
  if(!put(KI(),imgs)||!put(KD(),keep)){put(KD(),keep.slice(0,10))}}catch(e){console.warn('rec1219 capture',e)}}
const findDet=r=>{const sig=[r.time,r.kills,r.win,r.diff,r.stage].join('|');return (get(KD())||[]).find(d=>d.sig===sig)};
/* ── 상세 창 ── */
function detail(r){document.getElementById('r19Det')?.remove();const d=findDet(r),imgs=get(KI())||{};const ov=$('div');ov.id='r19Det';const bx=$('div','bx');const x=$('button','x','<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>');x.type='button';x.setAttribute('aria-label','닫기');x.onclick=()=>ov.remove();bx.append(x);
 const inn=$('div','rsK r19In');if(d){inn.innerHTML=d.h+(d.x||'');inn.querySelectorAll('img[data-r19]').forEach(i=>{const s=imgs[i.getAttribute('data-r19')];if(s)i.src=s})}
 else{inn.innerHTML='<div class="r19Old"><b></b><div class="kv"></div></div>';inn.querySelector('b').textContent=r.stage+' '+r.diff+' '+(r.win?'성공':'실패');const kv=inn.querySelector('.kv');for(const [a,b] of [['요원',r.agent],['생존 시간',ft(r.time)],['처치',fmt(r.kills)],['크레딧',fmt(r.earned)]]){const q=$('div','','<span></span><b></b>');q.children[0].textContent=a;q.children[1].textContent=b;kv.append(q)}}
 bx.append(inn);ov.append(bx);ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});document.body.append(ov)}
/* ── 기록 화면 ── */
const face=name=>{try{const a=AGENTS.find(a=>a.name===name);if(!a)return '';let v=hqPortrait(a);if(typeof v!=='string'){const i=v&&v.querySelector&&v.querySelector('img');v=i?i.src:''}return v}catch(_){return ''}};
const dayOf=t=>{if(!t)return '이전 기록';const d=new Date(t),n=new Date();const k=x=>x.getFullYear()+'-'+x.getMonth()+'-'+x.getDate();if(k(d)===k(n))return '오늘';const y=new Date(n-864e5);if(k(d)===k(y))return '어제';return (d.getMonth()+1)+'월 '+d.getDate()+'일'};
function draw(root){const recs=(progression.records||[]).slice(0,30),box=$('div','r19 r19Rec');
 const wins=recs.filter(r=>r.win).length,best=recs.reduce((m,r)=>Math.max(m,r.time||0),0);
 const sum=$('div','r19Sum');for(const [a,b] of [['누적 작전',fmt(progression.runs)],['성공률',recs.length?Math.round(wins*100/recs.length)+'%':'-'],['최장 생존',ft(best)]]){const q=$('div','','<b></b><small></small>');q.children[0].textContent=b;q.children[1].textContent=a;sum.append(q)}box.append(sum);
 /* 구역 최고 기록 */const st=$('div','r19Best');const hd=$('div','r19H','<b>구역 최고 기록</b>');box.append(hd);let n=0;
 for(let i=0;i<STAGES.length;i++){if(typeof stageOpen==='function'&&!stageOpen(i))continue;const rs=recs.filter(r=>r.stage===STAGES[i].name);const top=rs.reduce((m,r)=>Math.max(m,r.kills||0),0);const row=$('div','','<span></span><i></i><b></b>');row.children[0].textContent='SECTOR '+String(i+1).padStart(2,'0');row.children[1].textContent=typeof stageStarText==='function'?stageStarText(i):'';row.children[2].textContent=top?'처치 '+fmt(top):'-';st.append(row);n++}
 if(!n)st.append($('p','none','아직 기록이 없어요'));box.append(st);
 /* 최근 작전 타임라인 */box.append($('div','r19H','<b>최근 작전</b>'));const tl=$('div','r19Tl');let lastDay=null;
 if(!recs.length)tl.append($('p','none','아직 작전 기록이 없어요'));
 for(const r of recs){const d=findDet(r),day=dayOf(d&&d.at);if(day!==lastDay){const dv=$('div','r19Day');dv.textContent=day;tl.append(dv);lastDay=day}
  const it=$('button','r19It'+(r.win?' w':' l'),'<span class="dot"></span><span class="cd"><img alt=""><span class="tx"><b></b><small></small></span><em></em></span>');it.type='button';let f='';if(d){const m=d.h.match(/data-r19="([^"]+)"/);if(m)f=(get(KI())||{})[m[1]]||''}if(!f)f=face(r.agent);const im=it.querySelector('img');if(f)im.src=f;else im.remove();
  const nm=(d&&d.stage)||r.stage;it.querySelector('b').textContent=nm+(d?'':' '+r.diff);it.querySelector('small').textContent=ft(r.time)+' / 처치 '+fmt(r.kills);it.querySelector('em').textContent=r.win?'성공':'실패';it.onclick=()=>detail(r);tl.append(it)}
 box.append(tl);root.append(box)}
if(typeof recordsMenu==='function'){const _r=recordsMenu;recordsMenu=function(){const r=_r.apply(this,arguments);try{const root=document.querySelector('#panel .uiwrap');if(root&&mode==='records'){root.classList.add('m16Rec');if(!root.querySelector(':scope>.resourceMetrics')){const t=document.createElement('div');t.innerHTML=resourceMetrics(['credits','merit','prisms']);(root.querySelector(':scope>.navTop')||root.firstElementChild).after(t.firstElementChild)}
  [...root.children].forEach(e=>{if(e.matches('.navTop,.resourceMetrics,.m16Tabs,nav,footer,header,.r19'))return;e.classList.add('m16Hide')});draw(root)}}catch(e){console.warn('rec1219',e)}return r}}
const P=document.getElementById('panel');if(P){const ob=new MutationObserver(()=>{capture();ob.takeRecords()});ob.observe(P,{childList:true,subtree:true})}
window.__aiuRec19={capture,detail,findDet};})();
