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
 if(L&&!fail){const g=$('div','goal');[['정화 완료',L.got[0]],[L.goals[0],L.got[1]],[L.goals[1],L.got[2]]].forEach(([t,ok])=>{const r=$('div',ok?'':'no','<i>★</i><span></span><em></em>');r.querySelector('span').textContent=t;r.querySelector('em').textContent=ok?'달성':'미달성';g.append(r)});body.append(g)}
 const drop=[...root.querySelectorAll('#m2Drop .m2DropIt')];
 if(drop.length){const s=$('div','sec2','<div class="hd"><b>획득 모듈</b></div><div class="mods"></div>');const row=s.querySelector('.mods');drop.slice(0,6).forEach(d=>{const c=d.cloneNode(true);c.className='md';c.style.cssText=d.style.cssText;row.append(c)});if(drop.length>3)row.classList.add('many');body.append(s)}
 const rs=RES.filter(([k])=>C[k]!=null&&!/^\+?0$/.test(C[k]));
 {const s=$('div','sec2','<div class="hd"><b>획득 재화</b></div><div class="res"></div>');const row=s.querySelector('.res');if(!rs.length)row.append($('p','none','획득한 재화가 없어요'));for(const [k,key] of rs){const c=$('div','',resourceIcon(key)+'<b></b>');c.querySelector('b').textContent=C[k];row.append(c)}body.append(s)}
 v.querySelector('.btm .p').onclick=ev=>{ev.stopPropagation();menu()};
 v.querySelector('.btm .lg').onclick=ev=>{ev.stopPropagation();root.classList.add('rsKLog');root.scrollTop=0;try{panel.scrollTop=0}catch(_){}};
 let bk=root.querySelector(':scope>.rsKBack');if(!bk){bk=$('button','rsKBack','결과로 돌아가기');bk.type='button';bk.onclick=ev=>{ev.stopPropagation();root.classList.remove('rsKLog')};root.append(bk)}
 /* 기록 화면에서 안 보일 것 표시: 머리, 기록, 재화, 성장, 모듈, 별 목표, 버튼 */
 [...root.children].forEach(e=>{if(e===v||e===bk)return;const t=(e.textContent||'').trim();const hide=e.classList.contains('resultHero')||e.id==='m2Drop'||e.classList.contains('rcStars')||e.classList.contains('rcActions')||(e.tagName==='BUTTON')||(e.classList.contains('resultTitle')&&/^(작전 기록|획득 재화|요원 성장|OPERATION RECORD|SETTLEMENT REWARDS|AGENT GROWTH)/.test(t))||(e.classList.contains('resultGrid')&&e.previousElementSibling&&/^(작전 기록|획득 재화|요원 성장|OPERATION RECORD|SETTLEMENT REWARDS|AGENT GROWTH)/.test((e.previousElementSibling.textContent||'').trim()));e.classList.toggle('rsKHide',!!hide)})}
let q=0,busy=false;
function scan(){q=0;if(busy)return;const root=document.querySelector('#panel .combatResult');if(!root||!root.querySelector('.resultCell'))return;busy=true;try{build(root)}catch(e){console.warn('result1217',e)}finally{setTimeout(()=>{busy=false},0)}}
new MutationObserver(ms=>{if(busy)return;for(const m of ms){const t=m.target;if(t&&t.closest&&t.closest('.rsK'))continue;if(!q)q=setTimeout(scan,120);return}}).observe(panel,{childList:true,subtree:true});
window.aiuResult1217=scan;
})();
/*RESULT1217 END*/
