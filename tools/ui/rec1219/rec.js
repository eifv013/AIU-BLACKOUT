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
 else build19(inn,r,DET[r.runId]||null);
 bx.append(inn);ov.append(bx);ov.addEventListener('click',e=>{if(e.target===ov)ov.remove()});document.body.append(ov)}
/* 저장된 결과 화면이 없는 기록: 서버 기록(r142)으로 작전 결과 화면과 같은 모양을 만듦 */
function build19(inn,r,D){const ag=agentOf((D&&D.agent)||r.agent),rep=(D&&D.report)||{},st=(D&&D.stats)||{},rw=(D&&D.rewards)||{credits:r.earned||0},stars=Array.isArray(D&&D.stars)?D.stars:null;
 const kv=[['생존 시간',ft(rep.seconds!=null?rep.seconds:r.time)],['처치',fmt(rep.kills!=null?rep.kills:r.kills)]];if(rep.level)kv.push(['최종 레벨','Lv.'+rep.level]);
 inn.innerHTML='<div class="top"><div class="pf"><img alt=""><span></span></div><div class="rt"><div><small class="sec"></small><b class="tt"></b>'+(stars&&r.win?'<div class="stars">'+stars.map(x=>x?'★':'<i>★</i>').join('')+'</div>':'')+'</div><div class="kv">'+kv.map(()=>'<div><span></span><b></b></div>').join('')+'</div></div></div><div class="body"></div>';
 const pf=ag?face(ag.id):'';const im=inn.querySelector('.pf img');if(pf)im.src=pf;else im.remove();inn.querySelector('.pf span').textContent=ag?ag.name:String(r.agent||'');
 inn.querySelector('.sec').textContent=secName(r)+' / '+r.diff;inn.querySelector('.tt').textContent=r.win?'격리 성공':'작전 실패';
 inn.querySelectorAll('.kv>div').forEach((d,i)=>{d.querySelector('span').textContent=kv[i][0];d.querySelector('b').textContent=kv[i][1]});
 const body=inn.querySelector('.body');const RS=[['credits'],['cores'],['alloy'],['tacticalData'],['residualCore'],['prisms']].filter(([k])=>Number(rw[k])>0);
 {const s2=$('div','sec2','<div class="hd"><b>획득 재화</b></div><div class="res"></div>');const row=s2.querySelector('.res');if(!RS.length)row.append($('p','none','획득한 재화가 없어요'));for(const [k] of RS){const c=$('div','',resourceIcon(k)+'<b></b>');c.querySelector('b').textContent='+'+fmt(rw[k]);row.append(c)}body.append(s2)}
 const an=[['보스 처치',rep.bosses],['정예 처치',st.elites],['최대 연속 처치',st.combo],['진화',st.evo],['융합',st.fusion],['남은 체력',st.hp!=null?st.hp+'%':null],['보스전 시간',st.bossTime!=null?ft(st.bossTime):null],['부활',st.revived]].filter(x=>x[1]!=null);
 if(an.length){const w=$('div','r19An','<div class="resultTitle">전투 분석</div><div class="resultGrid"></div>');const g=w.querySelector('.resultGrid');for(const [a,b] of an){const c=$('div','','<b></b><span></span>');c.children[0].textContent=typeof b==='number'?fmt(b):b;c.children[1].textContent=a;g.append(c)}inn.append(w)}}
/* ── 기록 화면 ── */
const agentOf=k=>{try{return AGENTS.find(a=>a.id===k||a.name===k)||null}catch(_){return null}};const face=name=>{try{const a=agentOf(name);if(!a)return '';return (typeof agentArtPack!=='undefined'&&agentArtPack&&agentArtPack.profiles&&agentArtPack.profiles[a.id])||(typeof HQ_PORTRAITS!=='undefined'&&HQ_PORTRAITS[a.id])||''}catch(_){return ''}};
/* 서버 기록은 구역이 'SECTOR 00'(0부터)으로 와서 화면 번호(1부터)로 바꿈 */const secIdx=r=>{const m=typeof r.stage==='string'&&r.stage.match(/^SECTOR (\d{2})$/);if(m&&r.serverManaged===true)return Number(m[1]);if(m)return Number(m[1])-1;const i=STAGES.findIndex(s=>s.name===r.stage);return i};
const secName=r=>{const i=secIdx(r);return i>=0?'SECTOR '+String(i+1).padStart(2,'0'):String(r.stage||'')};
const dayOf=t=>{if(!t)return '';const d=new Date(t);if(isNaN(d))return '';return d.getFullYear()+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')};
/* 서버 작전 끝난 시각(r141) — 한 번 받아 두고 기록 화면을 다시 그림 */const DATES={};let datesAsked='';const dateOf=r=>{const d=findDet(r);return (d&&d.at)||(r.runId&&DATES[r.runId])||r.at||null};
const DET={};async function loadDates(recs){try{if(typeof cloud==='undefined'||!cloud||!cloud.rpc)return;const ids=recs.map(r=>r.runId).filter(x=>x&&!DET[x]);const key=ids.join(',');if(!ids.length||key===datesAsked)return;datesAsked=key;const q=await cloud.rpc('aiu_run_details_r142',{p_ids:ids});if(q.error)throw q.error;let n=0;for(const x of q.data||[]){DATES[x.run_id]=x.at;DET[x.run_id]=x;n++}if(n&&mode==='records'&&document.querySelector('#panel .r19Rec'))recordsMenu()}catch(e){console.warn('rec19 dates',e)}}
function bestAll(rows){document.getElementById('r19Det')?.remove();const ov=$('div','','<div class="bx"><div class="r19H"><b>구역 최고 기록</b></div><div class="r19Best r19BestAll"></div><button type="button" class="x" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>');ov.id='r19Det';const g=ov.querySelector('.r19Best');rows.forEach(r=>g.append(r));ov.onclick=e=>{if(e.target===ov||e.target.closest('.x'))ov.remove()};document.body.append(ov)}
function runList(list,tl,days){let lastDay=null;for(const r of list){const d=findDet(r),day=dayOf(dateOf(r));if(days&&day&&day!==lastDay){const dv=$('div','r19Day');dv.textContent=day;tl.append(dv);lastDay=day}
  const it=$('button','r19It'+(r.win?' w':' l'),'<span class="dot"></span><span class="cd"><img alt=""><span class="tx"><b></b><small></small></span><em></em></span>');it.type='button';let f='';if(d){const m=d.h.match(/data-r19="([^"]+)"/);if(m)f=(get(KI())||{})[m[1]]||''}if(!f)f=face(r.agent);const im=it.querySelector('img');if(f)im.src=f;else im.remove();
  it.querySelector('b').textContent=secName(r)+' / '+r.diff;it.querySelector('small').textContent=(!days&&day?day+' / ':'')+ft(r.time)+' / 처치 '+fmt(r.kills);it.querySelector('em').textContent=r.win?'성공':'실패';it.onclick=()=>{document.getElementById('r19Det')?.remove();detail(r)};tl.append(it)}}
function draw(root){const recs=(progression.records||[]).slice(0,30),box=$('div','r19 r19Rec');
 const wins=recs.filter(r=>r.win).length,best=recs.reduce((m,r)=>Math.max(m,r.time||0),0);
 const sum=$('div','r19Sum');for(const [a,b] of [['누적 작전',fmt(progression.runs)],['성공률',recs.length?Math.round(wins*100/recs.length)+'%':'-'],['최장 생존',ft(best)]]){const q=$('div','','<b></b><small></small>');q.children[0].textContent=b;q.children[1].textContent=a;sum.append(q)}box.append(sum);
 /* 구역 최고 기록 */const st=$('div','r19Best');const hd=$('div','r19H','<b>구역 최고 기록</b>');box.append(hd);let n=0;const rows=[];
 for(let i=0;i<STAGES.length;i++){if(typeof stageOpen==='function'&&!stageOpen(i))continue;const rs=recs.filter(r=>secIdx(r)===i);const top=rs.reduce((m,r)=>Math.max(m,r.kills||0),0);const stars=typeof stageStars==='function'?stageStars(i).filter(Boolean).length:0;if(!rs.length&&!stars)continue;const row=$('div','','<span></span><i></i><b></b>');row.children[0].textContent='SECTOR '+String(i+1).padStart(2,'0');{let g=[false,false,false];try{g=stageStars(i).slice()}catch(_){}for(const r of rs){const D=r.runId&&DET[r.runId];if(D&&Array.isArray(D.stars))D.stars.forEach((x,j)=>{if(x)g[j]=true})}row.children[1].innerHTML=g.map(x=>x?'★':'<u>★</u>').join('')}row.children[2].textContent=top?'처치 '+fmt(top):'-';rows.push([i,row]);n++}
 /* 최근 구역부터 3개만, 나머지는 ALL */rows.reverse();rows.slice(0,3).forEach(x=>st.append(x[1]));
 if(rows.length>3){const al=$('button','r19All','ALL');al.type='button';al.onclick=()=>bestAll(rows.map(x=>x[1].cloneNode(true)));hd.append(al)}
 if(!n)st.append($('p','none','아직 기록이 없어요'));box.append(st);
 /* 최근 작전: 3개만, 나머지는 LIST 창(날짜별) */const th=$('div','r19H','<b>최근 작전</b>');box.append(th);const tl=$('div','r19Tl');
 if(!recs.length)tl.append($('p','none','아직 작전 기록이 없어요'));
 runList(recs.slice(0,3),tl);
 if(recs.length>3){const al=$('button','r19All','LIST');al.type='button';al.onclick=()=>{document.getElementById('r19Det')?.remove();const ov=$('div','','<div class="bx"><div class="r19H"><b>작전 기록 '+recs.length+'</b></div><div class="r19Tl r19TlAll"></div><button type="button" class="x" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button></div>');ov.id='r19Det';runList(recs,ov.querySelector('.r19Tl'),true);ov.onclick=e=>{if(e.target===ov||e.target.closest('.x'))ov.remove()};document.body.append(ov)};th.append(al)}
 loadDates(recs);
 box.append(tl);root.append(box)}
if(typeof recordsMenu==='function'){const _r=recordsMenu;recordsMenu=function(){const r=_r.apply(this,arguments);try{const root=document.querySelector('#panel .uiwrap');if(root&&mode==='records'){root.classList.add('m16Rec');if(!root.querySelector(':scope>.resourceMetrics')){const t=document.createElement('div');t.innerHTML=resourceMetrics(['credits','merit','prisms']);(root.querySelector(':scope>.navTop')||root.firstElementChild).after(t.firstElementChild)}
  [...root.children].forEach(e=>{if(e.matches('.navTop,.resourceMetrics,.m16Tabs,nav,footer,header,.r19'))return;e.classList.add('m16Hide')});draw(root)}}catch(e){console.warn('rec1219',e)}return r}}
const P=document.getElementById('panel');if(P){const ob=new MutationObserver(()=>{capture();ob.takeRecords()});ob.observe(P,{childList:true,subtree:true})}
window.__aiuRec19={capture,detail,findDet};})();
