"""2026-12-11 사용자: 레벨업(갈래 선택) 화면의 '진화 목표: XXX'는 갈래 이름과 같아서 쓸모없음 → 그 자리에
  융합 : XXX (YYY 필요 / 조건 충족)
  공명 : XXX (ZZZ 필요 / 조건 충족)
  각성 : XXX
갈래 선택지, 갈래를 고른 스킬의 레벨업 선택지, 융합 선택지(공명, 각성), 공명 선택지(각성)에 표시. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
a="const note=document.createElement('small');note.className='choicePreview';note.textContent='진화 목표: '+evolutionBranchName(id,i);b.querySelector('.choicePreview')?.remove();b.querySelector('.levelChoiceText').append(note);"
b="b.querySelector('.choicePreview')?.remove();try{window.aiuRouteInfo&&window.aiuRouteInfo(b,id,i)}catch(_){}"
if b not in s:
    assert s.count(a)==1;s=s.replace(a,b);n+=1
code=r"""
<script id="routeInfo1211">
(function(){
 const brName=(w,t)=>{try{return SKILL_TRAITS[w]?.[t]?.[0]||''}catch(_){return ''}};
 const skName=w=>{try{return WEAPONS[w]?.name||w}catch(_){return w}};
 const fusOf=(w,t)=>Object.entries(FUSIONS).filter(([k,f])=>!TRIPLE_FUSIONS[k]&&f.ta!==undefined&&((f.a===w&&f.ta===t)||(f.b===w&&f.tb===t)));
 const resoOf=fk=>Object.entries(TRIPLE_FUSIONS).filter(([k,r])=>r.parent===fk||r.partner===fk);
 const own=(w,t)=>!!(p&&p.weapons&&p.weapons[w]>0&&p.traitsChosen&&p.traitsChosen[w]===t);
 const line=(lab,name,need)=>{const d=document.createElement('small');d.className='routeLine';const L=document.createElement('em');L.textContent=lab+' :';const N=document.createElement('b');N.textContent=name;d.append(L,N);if(need!==undefined){const q=document.createElement('i');q.className=need?'need':'ok';q.textContent=need?'('+need+' 필요)':'(조건 충족)';d.append(q)}return d};
 function linesForFusion(fk){const out=[];const R=resoOf(fk);if(R.length){const [rk,r]=R.find(([k,x])=>p.fusions&&p.fusions[x.parent===fk?x.partner:x.parent])||R[0];const other=r.parent===fk?r.partner:r.parent;out.push(line('공명',r.name,p.fusions&&p.fusions[other]?'':FUSIONS[other]?.name||other));out.push(line('각성',AWAKENINGS[rk]||r.awake||''))}return out}
 function linesForBranch(w,t){const out=[];const F=fusOf(w,t);if(!F.length)return out;const [fk,f]=F.find(([k,x])=>{const [w2,t2]=x.a===w?[x.b,x.tb]:[x.a,x.ta];return own(w2,t2)})||F[0];const [w2,t2]=f.a===w?[f.b,f.tb]:[f.a,f.ta];
  out.push(line('융합',f.name,own(w2,t2)?'':skName(w2)+'의 '+brName(w2,t2)));return out.concat(linesForFusion(fk))}
 function put(b,lines){if(!lines.length)return;const box=b.querySelector('.levelChoiceText')||b;box.querySelector('.routeInfo')?.remove();const wrap=document.createElement('span');wrap.className='routeInfo';lines.forEach(l=>wrap.append(l));box.append(wrap)}
 window.aiuRouteInfo=(b,w,t)=>put(b,linesForBranch(w,t));
 if(typeof decorateLevelChoice==='function'){const base=decorateLevelChoice;decorateLevelChoice=function(b,u){const r=base.apply(this,arguments);try{const kind=u&&u[2],id=u&&u[3];
  if(kind==='skill'&&WEAPONS[id]&&p.traitsChosen&&p.traitsChosen[id]!==undefined)put(b,linesForBranch(id,p.traitsChosen[id]));
  else if((kind==='skill'||kind==='fusion')&&FUSIONS[id]&&!TRIPLE_FUSIONS[id])put(b,linesForFusion(id));
  else if((kind==='skill'||kind==='resonance')&&TRIPLE_FUSIONS[id])put(b,[line('각성',AWAKENINGS[id]||TRIPLE_FUSIONS[id].awake||'')])}catch(_){}return r}}
})();
</script>
<style id="routeInfoCss1211">
html body #panel .routeInfo{display:flex!important;flex-direction:column;gap:2px;margin-top:5px}
html body #panel .routeInfo .routeLine{display:flex!important;align-items:baseline;gap:6px;font-size:11px;line-height:1.35;color:#cfc4e2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
html body #panel .routeInfo .routeLine em{font-style:normal;color:#d9b77a;font-weight:800;flex:none}
html body #panel .routeInfo .routeLine b{font-weight:800!important;color:#f2ecfa!important;font-size:12px!important;line-height:1.35!important;margin:0!important}html body #panel .routeInfo .routeLine em{font-size:11px!important}
html body #panel .routeInfo .routeLine i{font-style:normal;font-size:10.5px;overflow:hidden;text-overflow:ellipsis}
html body #panel .routeInfo .routeLine i.need{color:#9a90ad}html body #panel .routeInfo .routeLine i.ok{color:#6fe39a}
</style>
"""
if 'id="routeInfo1211"' not in s:
    s=s.rstrip()+'\n'+code;n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
