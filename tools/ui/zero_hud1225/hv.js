/* 제로 섹터 전투 화면 시안 4종. deep.js 안쪽 값(TK, SQ, p 등)을 쓰려고 __dp.go로 그 안에서 실행됨 */
var HV=1,SC=0,hvK='',cdMax={};
/* 위쪽에 보일 줄: 목표, 침식, 적 체력. 값은 모두 실제 전투 값 */
function hvRows(){const c=TK.count?String(TK.count()):'',L=[];const n=TK.nem?.e;
 if(TK.boss)L.push({k:'foe',l:'근원체',v:c.trim(),f:boss?boss.hp/boss.maxHp:1,i:A('g10.webp')});
 else if(!TK.nem?.chase){const m=c.match(/^(\d+) \/ (\d+)/),q=c.match(/(\d+)%/),s=c.match(/(\d+)초/);if(s)cdMax.v=Math.max(cdMax.v||1,+s[1]);
  L.push({k:'goal',l:TK.goal==='seal'?'오벨리스크':TK.goal==='zone'?'점거':TK.hold?'방어':TK.elites?'정예':'섬멸',v:c,f:m?m[1]/m[2]:q?q[1]/100:s?s[1]/cdMax.v:0,i:TK.goal==='seal'?'map/z/o6.webp':TK.goal==='zone'?'map/z/o0.webp':A('g0.webp'),n:m?+m[2]:0})}
 if(TK.cv!=null)L.push({k:'cor',l:'침식',v:Math.floor(Math.min(100,TK.cv))+'%',f:TK.cv/100,hot:TK.cv>=75});
 if(n&&!TK.nem.end)L.push({k:'foe',l:'처형자 LV '+N.lv,v:$('.nmb s',fb)?.textContent?$('.nmb s',fb).textContent+'초':'',f:n.hp/n.maxHp,i:A('g6.webp')});
 return L}
const hvRow=r=>`<div class="hvr ${r.k}"><b>${r.l}</b><s></s><div class="br"><u></u></div></div>`;
const hvTg=(m,n,sk=1)=>`<div class="tg${m.o?'':' on'}" data-s="${n}" style="--c:${AGENTS[m.i].color}"><span class="im" style="background-image:url(${A('p'+m.i+'.webp')})"></span><i class="cd"></i>${sk?`<span class="sk">${glyph(AGENTS[m.i].weapon)}</span>`:''}</div>`;
const hvFu=()=>Object.keys(p.fusions).map(id=>`<div class="fu" data-f="${id}" style="--c:${FUSIONS[id].color}">${glyph(id,'fusion')}<i class="cd"></i></div>`).join('');
const hvRl=()=>`<div class="rl">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]||''}">`).join('')}</div>`;
const PZ='<div class="pz" data-a="pause"><i></i><i></i></div>',HPB='<div class="hp"><div class="br"><u></u></div><span></span></div>';
paintHud=function(force){if(!p||!SQ.length)return;const L=hvRows(),k=HV+'|'+SQ.map(m=>m.i+(m.o?'':'*'))+Object.keys(p.fusions)+p.artifacts.map(a=>a.key)+L.map(r=>r.k+r.l);
 const me=SQ.findIndex(m=>!m.o),mt=SQ.map((m,n)=>[m,n]).filter(([m])=>m.o);
 if(force||k!==hvK||!$('.hp',hud)){hvK=k;hud.className='hv'+HV;document.body.dataset.hv=HV;const rows=`<div class="rws">${L.map(hvRow).join('')}</div>`;
  if(HV===1)hud.innerHTML=`<div class="tp">${rows}${PZ}</div>${hvRl()}<div class="dk"><div class="fz">${hvFu()}</div>${HPB}<div class="ag">${SQ.map((m,n)=>hvTg(m,n)).join('')}</div></div>`;
  if(HV===2)hud.innerHTML=`<div class="me">${hvTg(SQ[me],me,0)}${HPB}</div>${hvRl()}${PZ}${rows}<div class="sd">${mt.map(([m,n])=>hvTg(m,n)).join('')}${hvFu()}</div>`;
  if(HV===3)hud.innerHTML=`${rows}${PZ}${hvRl()}<div class="cx">${mt[0]?hvTg(...mt[0]):''}<div class="mm">${hvTg(SQ[me],me)}</div>${mt[1]?hvTg(...mt[1]):''}<div class="fz">${hvFu()}</div>${HPB}</div>`;
  if(HV===4){const r=L.find(r=>r.k==='foe')||L.find(r=>r.k==='goal')||L[0]||{};hud.innerHTML=`<div class="vs"><div class="a">${hvTg(SQ[me],me,0)}${HPB}</div>${PZ}<div class="b ${r.k}"><span class="pt"><img alt="" src="${r.i||''}"></span><div class="rws">${hvRow(r)}</div></div></div><div class="ex">${L.filter(x=>x!==r).map(hvRow).join('')}</div>${hvRl()}<div class="cn l">${mt[0]?hvTg(...mt[0]):''}</div><div class="fz">${hvFu()}</div><div class="cn r">${mt[1]?hvTg(...mt[1]):''}</div>`}}
 const v=f=>(3+94*cl(f,0,1)).toFixed(1);
 hud.style.setProperty('--hp',v(p.hp/p.maxHp));const h=$('.hp',hud);h.classList.toggle('low',p.hp/p.maxHp<.3);$('span',h).textContent=Math.ceil(cl(p.hp,0,1e6))+' / '+Math.round(p.maxHp);
 L.forEach(r=>{const d=$('.hvr.'+r.k,hud);if(!d)return;d.style.setProperty('--v',v(r.f));const s=$('s',d);if(s.textContent!==r.v)s.textContent=r.v;d.classList.toggle('hot',!!r.hot)});
 hud.querySelectorAll('.tg').forEach(d=>{const m=SQ[+d.dataset.s];if(!m)return;const w=AGENTS[m.i].weapon,c=((m.o||p).cooldowns[w]||0)/(m.o?as(m,()=>skillCooldown(w)):skillCooldown(w));if(m.o)sync(m);$('.cd',d).style.setProperty('--k',cl(c,0,1)*100+'%');d.classList.toggle('lk',!!m.o&&time>=(m.sw||0))});
 hud.querySelectorAll('.fu').forEach(d=>{const g=TK.g?.[d.dataset.f]||0;$('.cd',d).style.setProperty('--k',(1-g)*100+'%');d.classList.toggle('rdy',g>=1)})};
/* 시안용 상황: 끝나면 같은 상황을 다시 시작 */
async function hvScene(k){SC=k;hvK='';cdMax={};document.querySelectorAll('.dpPs,.dpBn,.nmc').forEach(e=>e.remove());R=null;const T=[0,22,13],S0=[2,8,12,13][k],sc=STAGES[S0].scale,ag=()=>wipe(()=>hvScene(k));halt();TK.tick=null;
 await deploy(T,S0);TK={};arm(3);p.maxHp=p.hp=Math.round(p.maxHp*1.6);try{const Q=Object.keys(window.ARTIFACT_ICONS||{}).slice(3,6);p.artifacts=Q.map(q=>({key:q,id:q}))}catch(_){}
 view='fight';window.__dpView=view;const w={win:ag,lose:ag};
 if(k===0)battle({title:'',need:60,gap:.3,cap:40,hpK:2/sc,spd:1.1,con:.7,...w});
 if(k===1)battle({title:'',goal:'seal',obs:3,obh:1.4,sgap:2.1,cor:{v0:42,up:.22,cut:12},gap:.42,cap:40,hpK:2/sc,spd:1.1,con:.7,...w,lost:ag});
 if(k===2)battle({title:'',boss:true,bossHp:60000,limit:90,hpK:2/sc,spd:1.1,con:.8,cap:26,...w});
 if(k===3){const S={k:17,chase:1};let f=0;battle({title:'',need:9999,gap:.3,cap:34,hpK:1.5/sc,spd:1.1,con:.7,nem:S,onTick(){if(S.end&&!f){f=1;TK.tick=null;ag()}},...w});TK.count=()=>'';p.runGoal=0}
 fight()}
for(const n of['bar_track','bar_hp','bar_exp','mis2_track','mis2_full','raid_track','raid_full']){const i=new Image();i.src='hud/'+n+'.webp';(window.__hvI??=[]).push(i)}
window.hvSet=n=>{HV=n;hvK='';paintHud(true)};window.hvGo=k=>{if(!busy)wipe(()=>hvScene(k))};
setInterval(()=>{if(mode==='play'&&p&&p.hp>0&&p.hp<p.maxHp*.25)p.hp=p.maxHp*.8},300);/* 시안에서는 쓰러지지 않게 */
hvScene(0);
