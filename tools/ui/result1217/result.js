/*RESULT1217 BEGIN — 2026-12-17 작전 결과 화면 K안(요원 카드 + 기록 옆줄, 별 목표, 획득 모듈, 획득 재화). 아래 버튼은 전투 기록 / 본부 복귀 (재도전 없음, 사용자 지시)
 원래 결과 칸들은 지우지 않고 숨겨 두고 값을 읽어 다시 그림. '전투 기록'을 누르면 원래 전투 분석, 근원체 분석, 전투 기록을 보여 줌 */
(()=>{
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const RES=[['크레딧','credits'],['에테르','cores'],['변칙 합금','alloy'],['전술 데이터 코어','tacticalData'],['잔류핵','residualCore'],['프리즘','prisms']];
function cells(root){const m={};root.querySelectorAll('.resultCell').forEach(c=>{const k=(c.querySelector('small')?.textContent||'').trim(),v=(c.querySelector('strong')?.textContent||'').trim();if(k&&!(k in m))m[k]=v});return m}
function build(root){const st=root.dataset.resultState||'success';if(st==='pending'||st==='error')return;const C=cells(root);if(!('생존 시간' in C)&&!('적 처치' in C))return;
 const fail=st==='failure',a=restoreAgent(),title=(root.querySelector('.resultHero h1')?.textContent||'').trim()||(fail?'작전 실패':'격리 성공');
 let v=root.querySelector(':scope>.rsK');if(!v){v=$('div','rsK');root.prepend(v)}root.classList.add('rsKOn');root.classList.toggle('rsKFail',fail);
 const pf=(typeof agentArtPack!=='undefined'&&agentArtPack&&agentArtPack.profiles&&agentArtPack.profiles[a.id])||HQ_PORTRAITS[a.id]||'';
 let dn='';try{dn=DIFF[typeof diffIndex==='number'?diffIndex:0].name}catch(_){}
 const L=(()=>{try{return window.__AIU_LAST_STARS&&window.__AIU_LAST_STARS()}catch(_){return null}})();
 const lv=masteryLevel(a),xp=progression.mastery[a.id]||0,lo=masteryThreshold(lv),hi=masteryThreshold(lv+1),pct=lv>=100?100:Math.max(0,Math.min(100,(xp-lo)/((hi-lo)||1)*100));
 const kv=[['생존 시간',C['생존 시간']],['처치',C['적 처치']],['근원체',C['근원체']]].filter(x=>x[1]!=null);
 let h='<div class="top"><div class="pf"><img alt=""><span></span></div><div class="rt"><div><small class="sec"></small><b class="tt"></b>'+(L&&!fail?'<div class="stars">'+L.got.map(x=>x?'★':'<i>★</i>').join('')+'</div>':'')+'</div><div class="kv">'+kv.map(()=>'<div><span></span><b></b></div>').join('')+'<div class="ms"><span></span><b></b></div><div class="mb"><i></i></div></div></div></div><div class="body"></div><div class="btm"><button type="button" class="lg">전투 기록</button><button type="button" class="p">본부 복귀</button></div>';
 v.innerHTML=h;v.querySelector('.pf img').src=pf;v.querySelector('.pf span').textContent=a.name;v.querySelector('.sec').textContent='SECTOR '+String(stageIndex+1).padStart(2,'0')+(dn?' / '+dn:'');v.querySelector('.tt').textContent=title;
 v.querySelectorAll('.kv>div:not(.ms):not(.mb)').forEach((d,i)=>{d.querySelector('span').textContent=kv[i][0];d.querySelector('b').textContent=kv[i][1]});
 v.querySelector('.ms span').textContent='숙련 Lv.'+lv;v.querySelector('.ms b').textContent=C['숙련 XP']||'';v.querySelector('.mb i').style.width=pct+'%';
 const body=v.querySelector('.body');
 if(L&&!fail){const g=$('div','goal');[['정화 완료',L.got[0]],[L.goals[0],L.got[1]],[L.goals[1],L.got[2]]].forEach(([t,ok])=>{const r=$('div',ok?'':'no','<i>★</i><span></span><em></em>');r.querySelector('span').textContent=t;const em=r.querySelector('em');let rw=null;try{rw=stageStarReward(L.stage,L.diff!=null?L.diff:diffIndex,g.children.length+1)}catch(_){}
   if(rw&&typeof rw==='object'&&Object.keys(rw).length){em.className='rw';em.innerHTML=Object.entries(rw).map(([k,n])=>resourceIcon(k)+'<u></u>').join('');[...em.querySelectorAll('u')].forEach((u,i)=>u.textContent=Number(Object.values(rw)[i]).toLocaleString('ko-KR'))}else em.textContent=ok?'달성':'미달성';g.append(r)});body.append(g)}
 /* 실패: 정화 진행 막대 */
 if(fail){let pc=null;try{if(gaugeMode()&&p)pc=Math.max(0,Math.min(100,Math.floor(opg().g*100)))}catch(_){}if(pc!=null){const pr=$('div','prog','<span></span><div class="bar"><i></i></div>');pr.querySelector('span').textContent='정화 '+pc+'%';pr.querySelector('i').style.width=pc+'%';body.append(pr)}}
 const drop=[...root.querySelectorAll('#m2Drop .m2DropIt')];
 if(drop.length){const s=$('div','sec2','<div class="hd"><b>획득 모듈</b></div><div class="mods"></div>');const row=s.querySelector('.mods');drop.slice(0,6).forEach(d=>{const c=d.cloneNode(true);c.className='md';c.style.cssText=d.style.cssText;row.append(c)});if(drop.length>3)row.classList.add('many');body.append(s)}
 const rs=RES.filter(([k])=>C[k]!=null&&!/^\+?0$/.test(C[k]));
 {const s=$('div','sec2','<div class="hd"><b>획득 재화</b></div><div class="res"></div>');const row=s.querySelector('.res');if(!rs.length)row.append($('p','none','획득한 재화가 없어요'));
  const done=root.dataset.x2==='1',val=k=>{const n=Number(String(C[k]).replace(/[^0-9]/g,''))||0;return '+'+(done&&k!=='프리즘'?n*2:n).toLocaleString('ko-KR')};
  for(const [k,key] of rs){const c=$('div','',resourceIcon(key)+'<b></b>');c.querySelector('b').textContent=val(k);row.append(c)}
  /* 광고 2배: 받을 재화(프리즘 말고)가 있고, 서버 작전이면 작전 번호가 있을 때만 */
  const A=window.aiuAds1217,srv=currentCombatServerMode()==='server',R=window.__rsRun||{},amts={};for(const [k,key] of rs)if(k!=='프리즘')amts[key]=Number(String(C[k]).replace(/[^0-9]/g,''))||0;
  if(A&&Object.keys(amts).length&&(!srv||(R.run&&!R.dup))){const b=$('button','x2');b.type='button';const paint=st=>{const used=((st&&st.counts)||{}).double||0;if(root.dataset.x2==='1'){b.innerHTML='<span>2배 완료</span>';b.disabled=true}else{b.innerHTML=A.adIc()+'<span>2배</span><em></em>';b.querySelector('em').textContent=(3-used)+'/3';b.disabled=used>=3}};
   paint(A.get());A.load().then(st=>{if(b.isConnected)paint(st)}).catch(()=>{});
   b.onclick=async ev=>{ev.stopPropagation();if(b.disabled)return;b.disabled=true;if(await A.dbl(R.run,amts)){root.dataset.x2='1';try{sound('reward')}catch(_){}build(root)}else paint(A.get())};s.querySelector('.hd').append(b)}
  body.append(s)}
 v.querySelector('.btm .p').onclick=ev=>{ev.stopPropagation();menu()};
 v.querySelector('.btm .lg').onclick=ev=>{ev.stopPropagation();root.classList.add('rsKLog');root.scrollTop=0;try{panel.scrollTop=0}catch(_){}};
 let bk=root.querySelector(':scope>.rsKBack');if(!bk){bk=$('button','rsKBack','결과로 돌아가기');bk.type='button';bk.onclick=ev=>{ev.stopPropagation();root.classList.remove('rsKLog')};root.append(bk)}
 /* 기록 화면에서 안 보일 것 표시: 머리, 기록, 재화, 성장, 모듈, 별 목표, 버튼 */
 [...root.children].forEach(e=>{if(e===v||e===bk)return;const t=(e.textContent||'').trim();const hide=e.classList.contains('resultHero')||e.id==='m2Drop'||e.classList.contains('rcStars')||e.classList.contains('rcActions')||(e.tagName==='BUTTON')||(e.classList.contains('resultTitle')&&/^(작전 기록|획득 재화|요원 성장|OPERATION RECORD|SETTLEMENT REWARDS|AGENT GROWTH)/.test(t))||(e.classList.contains('resultGrid')&&e.previousElementSibling&&/^(작전 기록|획득 재화|요원 성장|OPERATION RECORD|SETTLEMENT REWARDS|AGENT GROWTH)/.test((e.previousElementSibling.textContent||'').trim()));e.classList.toggle('rsKHide',!!hide)})}
/* 서버 작전 번호 잡아 두기(2배용) */
try{if(typeof renderServerCombatResult==='function'){const _r=renderServerCombatResult;renderServerCombatResult=function(pending,a){window.__rsRun={run:pending&&pending.payload&&pending.payload.p_run,dup:!!(a&&a.duplicate===true)};return _r.apply(this,arguments)}}}catch(_){}
let q=0,busy=false;
function scan(){q=0;if(busy)return;const root=document.querySelector('#panel .combatResult');if(!root||!root.querySelector('.resultCell'))return;busy=true;try{build(root)}catch(e){console.warn('result1217',e)}finally{setTimeout(()=>{busy=false},0)}}
/* 2026-12-19 깜빡임 방지: 원래 결과 화면이 잠깐 보이지 않게 바로 */const obr=new MutationObserver(ms=>{if(busy)return;for(const m of ms){const t=m.target;if(t&&t.closest&&t.closest('.rsK'))continue;scan();obr.takeRecords();return}});obr.observe(panel,{childList:true,subtree:true});
window.aiuResult1217=scan;
})();
/*RESULT1217 END*/
