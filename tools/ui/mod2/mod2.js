/*MOD2 BEGIN — 전술 모듈 v2(2026-12-16): 아이템 단위 모듈(등급 5단계, 강화 +0~15, 부옵션, 초월 ★), 보급(뽑기), 합성, 강화, 분해, 전투 드롭.
  서버: aiu_module_v2_* (TEST Supabase). 로컬 작전은 progression.mod2 에 같은 규칙으로 저장. 아이콘은 사용자 그림 받기 전까지 분류 칩 그림 사용.*/
(()=>{
const CH=Object.assign({},window.__T1216C||{},(window.__M2A||{}).chips||{});
const CATN={atk:'공격',sur:'생존',tec:'기술',mob:'기동',grw:'성장',spc:'특수'},CATK=Object.fromEntries(Object.entries(CATN).map(([k,v])=>[v,k]));
const DEF={fire:['atk',.18],crit:['atk',.09],critpower:['atk',.27],pierce:['atk',.20],health:['sur',.22],armor:['sur',.08],heal:['sur',.20],barrier:['sur',.25],cool:['tec',.09],range:['tec',.18],duration:['tec',.20],velocity:['tec',.30],speed:['mob',.12],magnet:['mob',.35],evade:['mob',.08],slowres:['mob',.30],xp:['grw',.20],credit:['grw',.30],core:['grw',.20],mastery:['grw',.30],boss:['spc',.25],elite:['spc',.25],shield:['spc',.30],artifact:['spc',.08]};
const NAME=Object.fromEntries(MODULE_PREVIEW_CATALOG.map(m=>[m[0],m[1]]));
const STAT=id=>MODULE_PREVIEW_STATS[id]?.[0]||id;
const GN=['일반','고급','희귀','기밀','Ω'],GC=['#aab4c4','#72b5ed','#c59afa','#e8c783','#ff6a5c'];
const MULT=[.4,.55,.7,.85,1];
/* 2026-12-19 종류마다 2세트, 4세트(사용자 지시). 4세트는 2세트보다 크게 */const SETS={atk:['섬멸',['fire',.06],['critpower',.25]],sur:['철벽',['health',.08],['armor',.10]],tec:['전술',['cool',.04],['range',.20]],mob:['질주',['speed',.06],['magnet',.50]],grw:['보급',['xp',.08],['credit',.25]],spc:['사냥',['elite',.08],['boss',.25]]};
const SUBS=[['fire',1,3],['crit',1,2],['critpower',2,5],['pierce',1,3],['health',1,3],['cool',1,2],['range',1,3],['speed',1,2],['xp',1,3],['boss',2,4],['elite',2,4]];
const ENH=[100,100,100,85,70,60,50,40,30,25,20,15,10,8,5];
const CAP={fire:.40,crit:.20,critpower:.65,pierce:.40,boss:.50};const capOf=k=>CAP[k]??Math.round(DEF[k][1]*1.25*2*100)/100;
const BAG=500;
const r4=v=>Math.round(v*10000)/10000;const r2=v=>Math.round(v*100)/100;/* 2026-12-16 수치 정수화 */
const pct=v=>Math.round(v*100)+'%';
const cat=id=>DEF[id][0];
/* ── 규칙(서버 함수와 같은 수식) ── */
const M={DEF,GN,GC,
 value:(id,g,p,s)=>r2(DEF[id][1]*MULT[g]*(.3+.7*p/15)*(1+.05*(s||0))),
 rate:(g,to,id)=>{const b=ENH[to-1];if(b>=100)return 100;return Math.max(1,b-[0,0,2,4,6][g]-(cat(id)==='spc'?3:0))},
 cost:(g,p)=>(p+1)*[1,2,3,4,6][g],
 salvage:(g,p)=>[5,12,30,80,200][g]+Math.floor([1,2,3,4,6][g]*p*(p+1)/2*.5),
 fuseRate:(g,same,id)=>[80,55,30,10][g]+(same?10:0)-(cat(id)==='spc'?5:0),
 fuseCost:g=>[10,25,60,150][g],refund:g=>[5,12,30,80][g],
 effects(st){const e={},add=(k,v)=>e[k]=(e[k]||0)+v;const seen=new Set();const eq=st.items.filter(i=>i.slot&&i.slot<=st.slots).sort((a,b)=>a.slot-b.slot).filter(i=>!seen.has(i.m)&&seen.add(i.m));
  for(const i of eq){add(i.m,M.value(i.m,i.g,i.p,i.s));for(const [k,v] of i.subs)add(k,v)}
  const cnt={};for(const i of eq)cnt[cat(i.m)]=(cnt[cat(i.m)]||0)+1;
  for(const [c,n] of Object.entries(cnt)){if(n>=2)add(SETS[c][1][0],SETS[c][1][1]);if(n>=4)add(SETS[c][2][0],SETS[c][2][1])}
  for(const k in e)e[k]=r4(Math.min(capOf(k),e[k]));
  /* 2026-12-25 각성: 상한과 따로 더함(서버 aiu_module_v2_effects와 같은 식) */const aw=(k,v)=>e[k]=r4((e[k]||0)+v);for(const i of eq){const a=i.aw||[];if(a.length>0){if(a[0]===0)aw(i.m,.03);else for(const [k] of i.subs)aw(k,.01)}if(a.length>1)aw(a[1]===0?'range':'cool',a[1]===0?.05:.04);if(a.length>2)aw('aw_'+cat(i.m)+a[2],.1)}return e},cap:capOf};
window.MOD2=M;
/* ── 로컬 작전용 저장 ── */
const lsave=()=>{try{localPut('aiu-progression-v2',JSON.stringify(progression))}catch(_){}};
function lstate(){let s=progression.mod2;if(!s||!Array.isArray(s.items)){s=progression.mod2={rev:0,parts:0,pity:0,mileage:0,auto:false,slots:3,next:1,items:[]};
  const eq=(Array.isArray(progression.localModuleLoadout)?progression.localModuleLoadout:['fire','health','magnet']).filter(id=>DEF[id]);
  ['fire','health','magnet'].forEach(id=>{const it=lnew(s,id,0);const k=eq.indexOf(id);it.slot=k>=0&&k<3?k+1:null});lsave()}
 if(!s.int1){for(const it of s.items)for(const q of it.subs||[])q[1]=Math.max(.01,r2(q[1]));s.int1=1;lsave()}
 return s}
window.mod2LocalState=()=>{const s=lstate();return {v2:true,slots:s.slots,items:s.items}};
function rsub(ex,g){const c=SUBS.filter(x=>!ex.includes(x[0]));if(!c.length)return null;const q=c[Math.floor(Math.random()*c.length)];const lo=q[1]+(g===4?1:0),hi=q[2]+(g===4?1:0);const v=lo+Math.floor(Math.random()*(hi-lo+1));return [q[0],r2(v/100)]}
function subUp(k){const q=SUBS.find(x=>x[0]===k);const mx=Math.ceil((q?q[2]:2)/2);return r2((1+Math.floor(Math.random()*mx))/100)}
function rmod(){const ks=Object.keys(DEF).sort();let tot=0;ks.forEach(k=>tot+=cat(k)==='spc'?.5:1);let r=Math.random()*tot;for(const k of ks){const w=cat(k)==='spc'?.5:1;if(r<w)return k;r-=w}return 'fire'}
function rgrade(p){let r=Math.random()*100;for(let i=0;i<5;i++){if(r<p[i])return i;r-=p[i]}return 0}
function lnew(s,m,g){const subs=[],ex=[m];for(let i=0;i<g;i++){const q=rsub(ex,g);if(!q)break;subs.push(q);ex.push(q[0])}const it={id:s.next++,m,g,p:0,s:0,subs,fb:0,slot:null,lk:false};s.items.push(it);return it}
const need=(c,t)=>{if(!c)throw Error(t)};
const LOCAL={
 equip(s,id,slot){need(slot>=1&&slot<=s.slots,'slot');if(id){const it=s.items.find(i=>i.id===id);need(it,'item');need(!s.items.some(i=>i.m===it.m&&i.id!==id&&i.slot&&i.slot!==slot),'Same module equipped')}for(const i of s.items)if(i.slot===slot||i.id===id)i.slot=null;if(id){const it=s.items.find(i=>i.id===id);need(it,'item');it.slot=slot}return {}},
 lock(s,id,v){const it=s.items.find(i=>i.id===id);need(it,'item');it.lk=!!v;return {}},
 settings(s,v){s.auto=!!v;return {}},
 gacha(s,n){const price=n===1?30:270;const tk=Math.floor(Number(progression.moduleTickets)||0);need(tk>=n||(progression.prisms||0)>=price,'Insufficient prisms');need(s.items.length+n<=BAG,'Module bag full');if(tk>=n)progression.moduleTickets=tk-n;else progression.prisms-=price;const res=[];let gained=0;
  const gs=[];for(let i=0;i<n;i++){s.pity=(s.pity||0)+1;const g=s.pity>=100?4:rgrade([55,30,11.5,3,.5]);if(g===4)s.pity=0;gs.push(g)}if(n===10&&Math.max(...gs)<2)gs[9]=2;s.mileage=(s.mileage||0)+gs.reduce((t,g)=>t+REM[g],0);
  for(const g of gs){const m=rmod();if(s.auto&&g===0){gained+=M.salvage(0,0);res.push({m,g,auto:true})}else{const it=lnew(s,m,g);res.push({id:it.id,m,g})}}
  s.glog=res.map(r=>({t:Date.now(),m:r.m,g:r.g,auto:!!r.auto})).reverse().concat(s.glog||[]).slice(0,300);
  s.parts+=gained;return {results:res,parts_gained:gained}},
 enhance(s,id){const it=s.items.find(i=>i.id===id);need(it&&it.p<15,'Module max level');const cost=M.cost(it.g,it.p);need(s.parts>=cost,'Insufficient parts');const rate=M.rate(it.g,it.p+1,it.m);const ok=Math.random()*100<rate;let sub=null;
  if(ok){if((it.p+1)%3===0){if(it.subs.length<4){const q=rsub([it.m,...it.subs.map(x=>x[0])],it.g);if(q){it.subs.push(q);sub='add:'+q[0]}}else{const k=Math.floor(Math.random()*it.subs.length);it.subs[k][1]=r2(it.subs[k][1]+subUp(it.subs[k][0]));sub='up:'+it.subs[k][0]}}it.p++}
  s.parts-=cost;return {ok,rate,cost,sub,item_id:it.id,plus:it.p}},
 fuse(s,ids){const its=ids.map(id=>s.items.find(i=>i.id===id));need(its.length===3&&its.every(i=>i&&!i.slot&&!i.lk)&&new Set(its.map(i=>i.g)).size===1,'Invalid fusion materials');const g=its[0].g;need(g<4,'Max grade');const cost=M.fuseCost(g);need(s.parts>=cost,'Insufficient parts');
  const same=new Set(its.map(i=>i.m)).size===1,m=its[Math.floor(Math.random()*3)].m,rate=M.fuseRate(g,same,m),ok=Math.random()*100<rate;let nid,refund=0;
  if(ok){s.items=s.items.filter(i=>!ids.includes(i.id));nid=lnew(s,m,g+1).id}else{const keep=its.slice().sort((a,b)=>b.p-a.p||a.id-b.id)[0];s.items=s.items.filter(i=>!ids.includes(i.id)||i.id===keep.id);nid=keep.id;refund=M.refund(g)}
  s.parts+=refund-cost;return {ok,rate,cost,refund,item_id:nid,module:m,grade:ok?g+1:g}},
 dismantle(s,ids){const its=s.items.filter(i=>ids.includes(i.id)&&!i.slot&&!i.lk);need(its.length===new Set(ids).size,'Invalid dismantle materials');const gained=its.reduce((a,i)=>a+M.salvage(i.g,i.p),0);s.items=s.items.filter(i=>!ids.includes(i.id));s.parts+=gained;return {count:its.length,parts_gained:gained}},
 transcend(s,id,mid,take,rep){const t=s.items.find(i=>i.id===id),m=s.items.find(i=>i.id===mid);need(t&&m&&t!==m&&t.g===4&&m.g===4&&t.m===m.m&&t.s<5&&!m.slot&&!m.lk,'Invalid transcend');
  if(take!=null){const sub=m.subs[take];need(sub&&sub[0]!==t.m&&rep>=0&&rep<=Math.min(3,t.subs.length),'Invalid sub');need(!t.subs.some((x,i)=>x[0]===sub[0]&&i!==rep),'Same sub type');t.subs[rep]=[sub[0],sub[1]]}
  s.items=s.items.filter(i=>i!==m);t.s++;return {item_id:t.id,stars:t.s}},
 mileage(s,mid){need(DEF[mid],'Invalid module');need((s.mileage||0)>=200,'Insufficient mileage');need(s.items.length<BAG,'Module bag full');s.mileage-=200;const it=lnew(s,mid,4);return {item_id:it.id}},
 mbuy(s,id){const g=MGOODS.find(x=>x[0]===id);need(g,'Invalid item');const ms=lmshop(s);const bk=g[6]==='m'?ms.bm:ms.bw;const used=bk[id]||0;need(g[6]==='u'||used<g[3],g[6]==='m'?'Monthly limit':'Weekly limit');need((s.mileage||0)>=g[2],'Insufficient mileage');
  s.mileage-=g[2];if(g[6]!=='u')bk[id]=used+1;const wk=ms.wk;const q=g[5];if(g[4]==='parts')s.parts+=q;else if(g[4]==='moduleTickets')progression.moduleTickets=Math.floor(Number(progression.moduleTickets)||0)+q;else if(g[4]==='cores')progression.cores=(progression.cores||0)+q;else if(g[4]==='credits')profile.credits=(profile.credits||0)+q;else if(g[4]==='ticket8'||g[4]==='ticket24'){const t=devState().tickets;const h=g[4].slice(6);t[h]=(t[h]||0)+q}
  try{saveProfile()}catch(_){}return {shop:{bought:Object.assign({},ms.bw,ms.bm),ad_used:s.adDay===kstDay(),week:wk}}},
 ad(s){need(s.adDay!==kstDay(),'Ad used');s.adDay=kstDay();const tk=progression.moduleTickets;progression.moduleTickets=0;progression.prisms=(progression.prisms||0)+30;try{return LOCAL.gacha(s,1)}finally{progression.moduleTickets=tk}},
 expand(s){const slot=s.slots+1,price=MODULE_PREVIEW_SLOT_COSTS[slot-1];need(slot<=8,'max');need((progression.prisms||0)>=price,'Insufficient prisms');progression.prisms-=price;s.slots=slot;return {}}};
/* ── 상태 ── */
let st=null,busy=false,tab='all',selMode='',sel=new Set(),pend=null,msgText='',sheetId=null;
const sv=()=>currentCombatServerMode()==='server';
const blocked=()=>busy||(typeof serverRecoveryBusy!=='undefined'&&serverRecoveryBusy)||(typeof serverRecoveryBlocked!=='undefined'&&serverRecoveryBlocked)||runAudit?.serverManaged||(typeof combatFinishPending!=='undefined'&&combatFinishPending)||(typeof combatFinishSending!=='undefined'&&combatFinishSending);
function norm(d,kind){const items=(d.items||[]).map(i=>({id:i.id,m:i.m,g:i.g,p:i.p,s:i.s||0,subs:(i.subs||[]).map(x=>[x[0],Number(x[1])]),fb:i.fb||0,slot:i.slot||null,lk:!!i.lk,aw:Array.isArray(i.aw)?i.aw.map(Number):[]})).filter(i=>DEF[i.m]);
 return {kind,slots:d.slots,revision:d.revision??d.rev??0,parts:Number(d.parts)||0,pity:d.pity||0,mileage:d.mileage||0,auto:!!(d.auto_dismantle??d.auto),items}}
async function load(){if(sv()){const q=await cloud.rpc('aiu_module_v2_status');if(q.error)throw q.error;st=norm(q.data,'server')}else if(currentCombatServerMode()==='local'){st=norm(lstate(),'local')}else st=norm({slots:3,items:[{id:1,m:'fire',g:0,p:0,slot:1},{id:2,m:'health',g:0,p:0,slot:2},{id:3,m:'magnet',g:0,p:0,slot:3}]},'preview');return st}
const ERR={'Ad used':'오늘은 이미 받았어요','Weekly limit':'이번 주 한도예요','Monthly limit':'이번 달 한도예요','Insufficient mileage':'잔재가 부족해요','Same module equipped':'같은 모듈은 1개만 장착할 수 있어요','Same sub type':'같은 부옵션은 그 칸에만 넣을 수 있어요','Insufficient prisms':'프리즘이 부족해요','Insufficient parts':'모듈 부품이 부족해요','Module bag full':'가방이 가득 찼어요','Module max level':'최대 강화예요','Max grade':'최고 등급이에요','HQ level insufficient':'본부 성장이 부족해요','Awakened module':'각성한 모듈은 잠금을 풀 수 없어요'};
function errText(e){const m=String(e?.message||e||'');for(const k in ERR)if(m.includes(k))return ERR[k];if(m.includes('revision conflict')||m.includes('version conflict')||m.includes('Module version'))return '정보를 새로 불러왔어요';return '서버 확인이 필요해요'}
const RPC={equip:['aiu_module_v2_equip',(id,slot)=>({p_item:id,p_slot:slot})],lock:['aiu_module_v2_lock',(id,v)=>({p_item:id,p_locked:v})],settings:['aiu_module_v2_settings',v=>({p_auto:v})],
 gacha:['aiu_module_v2_gacha',n=>({p_count:n,p_expected_version:cloudVersion})],enhance:['aiu_module_v2_enhance',id=>({p_item:id})],fuse:['aiu_module_v2_fuse',ids=>({p_items:ids})],
 dismantle:['aiu_module_v2_dismantle',ids=>({p_items:ids})],transcend:['aiu_module_v2_transcend',(id,mid,take,rep)=>({p_item:id,p_material:mid,p_take:take??null,p_replace:take==null?null:rep})],mileage:['aiu_module_v2_mileage_claim',mid=>({p_module:mid})],
 mbuy:['aiu_module_mileage_buy_r133',id=>({p_item:id,p_expected_version:cloudVersion})],ad:['aiu_module_ad_gacha_r133',()=>({p_expected_version:cloudVersion})]};
async function act(op,...a){if(blocked()||!st||st.kind==='preview')return null;busy=true;
 try{if(st.kind==='local'){const s=lstate();const r=LOCAL[op](s,...a);s.rev=(s.rev||0)+1;lsave();st=norm(s,'local');return r}
  if((op==='gacha'||op==='expand'||op==='ad'||op==='mbuy')&&(cloudBusy||cloudDirty||cloudConflict)){msgText='저장 동기화 뒤 다시 눌러 주세요';return null}
  let q;if(op==='expand'){const slot=st.slots+1,hq=HQ_FACILITIES.reduce((n,v)=>n+hqLevel(v[0]),0),method=hq>=(slot-3)*5?'hq':'prism',price=method==='hq'?0:MODULE_PREVIEW_SLOT_COSTS[slot-1];
   cloudBusy=true;try{q=await cloud.rpc('aiu_tactical_module_expand',{p_slot:slot,p_method:method,p_expected_version:cloudVersion,p_revision:st.revision,p_expected_price:price})}finally{cloudBusy=false}}
  else{let [fn,mk]=RPC[op];/* 2026-12-16 모듈 뽑기권이 있으면 뽑기권으로 보급 */if(op==='gacha'&&Math.floor(Number(progression.moduleTickets)||0)>=a[0])fn='aiu_module_ticket_gacha_r132';const args={...mk(...a),p_revision:st.revision};const cb=op==='gacha'||op==='ad'||op==='mbuy';if(cb)cloudBusy=true;try{q=await cloud.rpc(fn,args)}finally{if(cb)cloudBusy=false}}
  if(q.error)throw q.error;const d=q.data;if(!d||d.success!==true)throw Error('응답 확인 필요');
  if(d.save_data){if(!validCloudSave(d.save_data)||!Number.isSafeInteger(d.save_version)||d.save_version<cloudVersion)throw Error('저장 응답 확인 필요');applySave(d.save_data);cloudVersion=d.save_version;cloudDirty=false}
  if(op==='expand')await load();else st=norm(d.status,'server');return d}
 catch(e){msgText=errText(e);if(st.kind==='server'){try{await load()}catch(_){}}return null}
 finally{busy=false}}
/* ── 그림 조각 ── */
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const PARTS_IMG='ui/res/parts.webp?v=1216b';
const partsIcon=()=>'<img class="m2Pi" alt="" src="'+PARTS_IMG+'">';
function chipEl(it,cls){const d=$('div','m2Chip '+(cls||''));d.style.setProperty('--gc',GC[it.g]);const im=$('img');im.alt='';im.src='ui/mod/'+cat(it.m)+'_'+(it.g|0)+'.webp?v=1216m'/* 2026-12-16 등급별 완성 아이콘(틀이 등급마다 다름) */;d.append(im);if(it.p)d.append($('span','pl','+'+it.p));if(it.s)d.append($('span','st','★'+it.s));if(it.aw&&it.aw.length)d.append($('span','aw','<i></i>'.repeat(it.aw.length)));return d}
const stars=n=>n?' ★'+n:'';
/* ── 화면 ── */
window.tactics1216=async function(keep){if(!keep){pend=null}
 const prevSc=document.querySelector('#panel .t16Root')?.scrollTop||0;
 /* 2026-12-16 검은 화면 깜빡임 수정: 모듈 정보를 먼저 받고 화면을 갈아 끼움(받는 동안 이전 화면 유지). 연달아 누르면 마지막 것만 */
 let loadErr=null;if(!keep||!st){const tk=window.__m2tk=(window.__m2tk||0)+1,m0=mode;try{await load()}catch(e){loadErr=e||1}if(tk!==window.__m2tk||(mode!==m0&&mode!=='tactics1216'))return}
 mode='tactics1216';const wrap=shell('');wrap.dataset.tabAgent='tactical';wrap.classList.add('tabAgent','t16Wrap','m2Wrap');
 const head=$('header','rosterHead rosterBrand tabHead','<div><div class="eyebrow">AIU : BLACKOUT / SURVIVORS</div><h2>모듈 <small>MODULE</small></h2></div>');
 const root=$('div','tabBody t16Root m2Root');wrap.append(head,root);
 const dock=$('nav','rosterDock');dock.setAttribute('aria-label','주요 메뉴');const later=[];
 for(const [key,label,fn] of hqPrimaryRoutes()){const b=uiButton(dock,label,'',fn,key==='tactical'?'active':'');b.insertAdjacentHTML('afterbegin',hqGlyph(key));if(key==='tactical')b.setAttribute('aria-current','page');if(key==='research')later.push(b);if(key==='supply')try{rewardMark(b,clockUsable()&&!shopState().daily.free?1:0)}catch(_){}}
 wrap.append(dock);for(const b of later)try{watchLabDock(b)}catch(_){}const ft=$('footer');ft.textContent='AIU : BLACKOUT v'+(typeof DISPLAY_VERSION!=='undefined'?DISPLAY_VERSION:'');wrap.append(ft);
 if(loadErr||!st){root.append($('p','t16Msg','모듈 정보를 불러오지 못했어요'));return}
 draw(root);root.scrollTop=prevSc;if(sheetId!=null&&st.items.some(i=>i.id===sheetId))sheet(sheetId)};
function rerender(){window.tactics1216(true)}
/* 탭 화면 */
let page='equip',bagSort='grade';
const PAGES=[['equip','장착'],['bag','가방'],['fuse','합성'],['dis','분해'],['gacha','각인']];
window.aiuM2x={get st(){return st},NAME,STAT:k=>STAT(k),cat,load,set:d=>{st=norm(d,'server')},ready:()=>!blocked()&&!!st&&st.kind==='server',go:k=>go2(k)};
function go2(k){page=k;selMode=k==='fuse'?'fuse':k==='dis'?'dis':'';sel.clear();pend=null;const r=document.querySelector('#panel .t16Root');if(r)r.scrollTop=0;rerender()}
function draw(root){
 if(hubV())return drawHub(root);
 if(pend)page='equip';selMode=page==='fuse'?'fuse':page==='dis'?'dis':'';
 const top=$('div','m2Top');
 const met=$('div','resourceMetrics m2Met');met.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
 met.innerHTML='<div class="metric resourceMetric" data-resource="prisms">'+resourceIcon('prisms')+'<div style="min-width:0"><small>프리즘</small><strong style="color:#c9a3ff">'+resourceNumber(progression.prisms||0)+'</strong></div></div>'
  +'<div class="metric resourceMetric m2PartsM">'+partsIcon()+'<div style="min-width:0"><small>모듈 부품</small><strong style="color:#9cc0ff">'+resourceNumber(st.parts)+'</strong></div></div>';top.append(met);
 const pt=$('div','m2Pg');for(const [k,l] of PAGES){const b=$('button',k===page?'on':'');b.type='button';b.textContent=l;b.onclick=()=>{if(k!==page)go2(k)};pt.append(b)}top.append(pt);root.append(top);
 const msg=$('p','t16Msg');msg.textContent=msgText;msgText='';root.append(msg);
 ({equip:pgEquip,bag:pgBag,fuse:pgFuse,dis:pgDis,gacha:pgGacha})[page](root);
 if(st.kind==='preview')root.append($('p','t16Msg','로그인하면 모듈을 모을 수 있어요'));
 try{blackLabEntry(root)}catch(_){}
 if(typeof fitShort==='function')fitShort(root)}
/*HUB BEGIN*/
/* 2026-12-17 모듈 탭 개편 시안(허브). 켜기: 주소 ?hub=a 또는 ?hub=b (localStorage m2hub). 탭 5개 → 장착과 가방을 한 화면에, 합성과 분해는 가방 안 버튼, 각인은 크게.
   참고: 탕탕특공대(캐릭터와 장비 칸 위, 가방 아래, 가방 머리의 합성 버튼), 젠레스 존 제로(칸 고리 옆에 가방 목록) */
function hubV(){/* 2026-12-17 시안 A 확정: 기본 화면 */return 'a'}
const XI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const BAN='ui/res/gacha_ban.webp?v=1217';
function drawHub(root){
 const v=hubV();if(pend||page==='bag'||(page==='awaken'&&!window.aiuAwaken))page='equip';const awk=page==='awaken';selMode=page==='fuse'?'fuse':page==='dis'?'dis':'';root.classList.add('m2Hub');
 const adFree=st.kind!=='preview'&&!mshop.ad_used;
 const tkN=Math.floor(Number(progression.moduleTickets)||0),canGa=st.kind!=='preview'&&(adFree||tkN>=1);/* 무료(광고)나 뽑기권으로 각인할 수 있을 때만 느낌표. 프리즘은 넣지 않음(항상 떠 있게 됨) */
 const top=$('div','m2Top');const met=$('div','resourceMetrics m2Met');if(awk)met.style.display='none';met.style.gridTemplateColumns='repeat('+(page==='gacha'?3:2)+',minmax(0,1fr))';
 met.innerHTML='<div class="metric resourceMetric" data-resource="prisms">'+resourceIcon('prisms')+'<div style="min-width:0"><small>프리즘</small><strong style="color:#c9a3ff">'+resourceNumber(progression.prisms||0)+'</strong></div></div>'
  +(page==='gacha'?'<div class="metric resourceMetric" data-resource="moduleTickets">'+resourceIcon('moduleTickets')+'<div style="min-width:0"><small>모듈 뽑기권</small><strong style="color:#c9a3ff">'+resourceNumber(tkN)+'</strong></div></div>':'')
  +'<div class="metric resourceMetric m2PartsM">'+partsIcon()+'<div style="min-width:0"><small>모듈 부품</small><strong style="color:#9cc0ff">'+resourceNumber(st.parts)+'</strong></div></div>';top.append(met);
 if(v==='a'){const pt=$('div','m2Pg m2Pg2 m2Pg3');const b1=$('button',page!=='gacha'&&!awk?'on':'','<b>모듈</b>');b1.type='button';b1.onclick=()=>{if(page==='gacha'||awk)go2('equip')};const b3=$('button',awk?'on':'','<b>각성</b>');b3.type='button';b3.dataset.awt='m';b3.onclick=()=>{if(!awk)go2('awaken')};
  const b2=$('button','ga'+(page==='gacha'?' on':''),'<img alt=""><b>각인</b>');b2.type='button';b2.querySelector('img').src=BAN;if(adFree)b2.append($('span','fr','무료'));if(canGa&&page!=='gacha')b2.append($('i','m2Bang','!'));b2.onclick=()=>{if(page!=='gacha')go2('gacha')};pt.append(b1,b3,b2);top.append(pt)}
 root.append(top);
 /* 2026-12-25 각성 화면은 awaken.js가 그림 */if(awk){const w=root.closest('.t16Wrap'),dk=w.querySelector('.rosterDock');aiuAwaken.mount('m',w,top,dk);return}
 if(window.aiuAwaken)setTimeout(()=>{aiuAwaken.dots();if(!drawHub.aw&&st.kind==='server'){drawHub.aw=1;aiuAwaken.load().then(()=>aiuAwaken.dots())}},0);
 const msg=$('p','t16Msg');msg.textContent=msgText;msgText='';root.append(msg);
 if(page==='gacha'){if(v!=='a')hubBar(root,'각인');pgGacha(root)}
 else if(page==='fuse'){hubBar(root,'합성');hubFuse(root)}
 else if(page==='dis'){hubBar(root,'분해');hubDis(root)}
 else hubMain(root,v,adFree);
 if(st.kind==='preview')root.append($('p','t16Msg','로그인하면 모듈을 모을 수 있어요'));
 try{blackLabEntry(root)}catch(_){}
 if(!drawHub.loaded&&st.kind!=='preview'){drawHub.loaded=1;loadShop().then(()=>{if(document.querySelector('#panel .m2Hub'))rerender()})}}
function hubBar(root,t){const b=$('div','m2HBar','<b></b>');b.querySelector('b').textContent=t;const x=$('button','x',XI);x.type='button';x.onclick=()=>go2('equip');b.append(x);root.append(b)}
function hubMain(root,v,adFree){
 if(v!=='a'){const g=$('button','m2HGa','<img alt=""><b>모듈 각인</b><span class="rm"></span>');g.type='button';g.querySelector('img').src=BAN;g.querySelector('.rm').innerHTML=sunIcon()+'<i></i>';g.querySelector('.rm i').textContent=(st.mileage||0).toLocaleString('ko-KR');if(adFree)g.append($('span','fr','무료 1회'));g.onclick=()=>go2('gacha');root.append(g)}
 /* 2026-12-19 A안: 요원 그림 옆 장착 8칸(4×2), 아래 세트 효과, 전체 효과는 한 줄 버튼(누르면 목록 창) */
 const row=$('div','m2A19');const a=restoreAgent();const ag=$('div','pf');const ai=$('img');ai.alt='';ai.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS?.[a.id]||'';ag.append(ai);ag.append($('span','nm',a.name||''));
 const gs=$('div','g8');const bySlot={};for(const i of st.items)if(i.slot)bySlot[i.slot]=i;
 for(let i=0;i<8;i++){const n=i+1,open=n<=st.slots,it=bySlot[n];
  const s=$('button','m2S19'+(open?'':' lk')+(open&&!it?' em':'')+(pend&&open?' pick':''));s.type='button';if(it&&open)s.style.setProperty('--gc',GC[it.g]);
  if(it&&open){s.append(chipEl(it));s.onclick=()=>{if(pend)return doEquip(pend,n);sheet(it.id)}}
  else if(open){s.innerHTML='<span class="pl">+</span>';s.onclick=()=>{if(pend)doEquip(pend,n);else document.querySelector('#panel .m2HBh')?.scrollIntoView({block:'start',behavior:'smooth'})}}
  else{s.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';if(n===st.slots+1){const hq=HQ_FACILITIES.reduce((m,v)=>m+hqLevel(v[0]),0),free=st.kind==='server'&&hq>=(n-3)*5;s.classList.add('nx');s.insertAdjacentHTML('beforeend','<small>'+(free?'개방':resourceIcon('prisms')+MODULE_PREVIEW_SLOT_COSTS[n-1])+'</small>');s.onclick=()=>expandSheet(n,free)}}
  gs.append(s)}
 row.append(ag,gs);root.append(row);
 root.append(setChips());
 const e=M.effects(st),ks=Object.keys(e).sort((x,y)=>e[y]-e[x]);const sum=$('button','m2All19','<b>전체 효과</b><span class="ls"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg>');sum.type='button';
 const ls=sum.querySelector('.ls');if(!ks.length)ls.textContent='없음';else ls.textContent=ks.length+'개 능력치';sum.onclick=effSheet;root.append(sum);
 /* 가방: 정렬, 개수, 합성, 분해 */
 const bh=$('div','m2HBh m2Fl');sortBar(bh);bh.append($('span','n',st.items.length+' / '+BAG));
 const bf=$('button','act','합성');bf.type='button';bf.onclick=()=>go2('fuse');const bd=$('button','act','분해');bd.type='button';bd.onclick=()=>go2('dis');bh.append(bf,bd);root.append(bh);
 root.append(grid5(sortList(st.items),it=>sheet(it.id)))}
function hubFuse(root){
 const its=[...sel].map(id=>st.items.find(i=>i.id===id)).filter(Boolean);const g0=its[0]?.g;
 const stg=$('div','m2HFu');const sl=$('div','sl');
 for(let i=0;i<3;i++){const it=its[i];const b=$('button','m2HFs'+(it?'':' em'));b.type='button';if(it){b.style.setProperty('--gc',GC[it.g]);b.append(chipEl(it));b.onclick=()=>{sel.delete(it.id);rerender()}}else b.innerHTML='<span class="pl">+</span>';sl.append(b)}
 const res=$('div','res','<i>?</i><b></b>');if(g0!=null){res.style.setProperty('--gc',GC[g0+1]);res.classList.add('on');res.querySelector('b').textContent=GN[g0+1]+' 등급'}else res.querySelector('b').textContent='같은 등급 3개';
 stg.append(sl,res);root.append(stg);
 const need=g0!=null?M.fuseCost(g0):0;const inf=$('div','m2HInf');
 const r1=$('div','','<span>성공 확률</span><b>-</b>');if(its.length===3){const same=new Set(its.map(i=>i.m)).size===1;const rs=its.map(i=>M.fuseRate(g0,same,i.m));const lo=Math.min(...rs),hi=Math.max(...rs);r1.querySelector('b').textContent=(lo===hi?lo:lo+'~'+hi)+'%'}
 const r2=$('div','',partsIcon()+'<b class="'+(st.parts<need?'no':'')+'"></b>');r2.querySelector('b').textContent=resourceNumber(st.parts)+' / '+need;inf.append(r1,r2);root.append(inf);
 const bt=$('div','m2Bt');const af=$('button','sub','자동 채우기');af.type='button';af.disabled=st.kind==='preview';af.onclick=()=>{if(!fuseAuto())msgText='합성할 모듈이 부족해요';rerender()};
 const goB=$('button','m2Go','합성');goB.type='button';goB.disabled=st.kind==='preview'||its.length!==3||st.parts<need;goB.onclick=doFuse;bt.append(af,goB);root.append(bt);
 const list=st.items.slice().sort((x,y)=>(!!x.slot-!!y.slot)||(!!x.lk-!!y.lk)||x.g-y.g||x.m.localeCompare(y.m)||x.p-y.p||x.id-y.id);
 root.append(grid5(list,it=>{if(sel.has(it.id))sel.delete(it.id);else if(canPick(it)&&sel.size<3)sel.add(it.id);else return;rerender()},true))}
function hubDis(root){
 const its=[...sel].map(id=>st.items.find(i=>i.id===id)).filter(Boolean);
 const gain=its.reduce((n,i)=>n+M.salvage(i.g,i.p),0);const bar=$('div','m2HDis');const gb=$('div','gain',partsIcon()+'<b></b><small></small>');gb.querySelector('b').textContent='+'+gain;gb.querySelector('small').textContent='선택 '+its.length+'개';
 const goB=$('button','m2Go','분해');goB.type='button';goB.disabled=st.kind==='preview'||!its.length;goB.onclick=doDis;bar.append(gb,goB);root.append(bar);
 const h=$('div','m2Fl');const q=[[GN[0]+' 전부',i=>i.g===0],[GN[1]+' 전부',i=>i.g===1],['강화 0만',i=>i.p===0]];
 for(const [l,f] of q){const pick=st.items.filter(i=>f(i)&&canPick(i));const all=pick.length&&pick.every(i=>sel.has(i.id));const b=$('button',all?'on':'');b.type='button';b.textContent=l;b.onclick=()=>{pick.forEach(i=>all?sel.delete(i.id):sel.add(i.id));rerender()};h.append(b)}root.append(h);
 const list=st.items.slice().sort((x,y)=>(!!x.slot-!!y.slot)||(!!x.lk-!!y.lk)||x.g-y.g||x.p-y.p||x.id-y.id);
 root.append(grid5(list,it=>{if(!canPick(it))return;if(sel.has(it.id))sel.delete(it.id);else sel.add(it.id);rerender()},true));
 const au=$('button','m2Tg'+(st.auto?' on':''),'<span>일반 등급 자동 분해</span><i></i>');au.type='button';au.disabled=st.kind==='preview';au.onclick=async()=>{if(await act('settings',!st.auto))sound('equip');rerender()};root.append(au)}
/*HUB END*/
/* 장착 */
function pgEquip(root){
 const a=restoreAgent();const rig=$('div','t16Rig');const ag=$('div','t16Ag');const ai=$('img');ai.alt='';ai.src=agentArtPack?.profiles?.[a.id]||HQ_PORTRAITS?.[a.id]||'';ag.append(ai);rig.append(ag);
 const bySlot={};for(const i of st.items)if(i.slot)bySlot[i.slot]=i;
 for(let i=0;i<8;i++){const an=-Math.PI/2+i*Math.PI/4,x=50+Math.cos(an)*36,y=50+Math.sin(an)*40,n=i+1,open=n<=st.slots,it=bySlot[n];
  const s=$('button','t16Sl m2Sl'+(open?'':' lk')+(open&&!it?' em':'')+(pend&&open?' pick':''));s.type='button';s.style.left=x+'%';s.style.top=y+'%';
  if(it&&open){s.append(chipEl(it));s.onclick=()=>{if(pend)return doEquip(pend,n);sheet(it.id)}}
  else if(open){s.innerHTML='<span class="pl">+</span>';s.onclick=()=>{if(pend)doEquip(pend,n);else go2('bag')}}
  else{s.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';if(n===st.slots+1){const hq=HQ_FACILITIES.reduce((m,v)=>m+hqLevel(v[0]),0),free=st.kind==='server'&&hq>=(n-3)*5;s.insertAdjacentHTML('beforeend','<small>'+(free?'개방':resourceIcon('prisms')+MODULE_PREVIEW_SLOT_COSTS[n-1])+'</small>');s.onclick=()=>expandSheet(n,free)}}
  rig.append(s)}
 root.append(rig);
 /* 세트 카드 2개 */
 const eq=st.items.filter(i=>i.slot&&i.slot<=st.slots),cnt={};for(const i of eq)cnt[cat(i.m)]=(cnt[cat(i.m)]||0)+1;
 const order=Object.keys(SETS).sort((x,y)=>(cnt[y]||0)-(cnt[x]||0)).slice(0,2);const sc=$('div','m2SetC');
 for(const c of order){const n=cnt[c]||0,[nm,a2,a4]=SETS[c],on=n>=2,b=n>=4?a4:a2;const d=$('div',on?'on':'','<small></small><b></b>');d.querySelector('small').textContent=nm+(n>=4?' 4세트':n>=2?' 2세트':' '+n+' / 2');d.querySelector('b').textContent=STAT(b[0])+' +'+pct(b[1]);sc.append(d)}
 root.append(sc);
 /* 모듈 효과 합계 */
 const e=M.effects(st),ks=Object.keys(e).sort((x,y)=>e[y]-e[x]);
 const sum=$('button','m2Sum','<span>모듈 효과 합계</span><b></b>');sum.type='button';sum.querySelector('b').textContent=ks.length?STAT(ks[0])+' +'+pct(e[ks[0]]):'없음';sum.onclick=effSheet;root.append(sum);
 if(ks.length>1){const l=$('p','m2SumL');l.textContent=ks.slice(1,4).map(k=>STAT(k)+' +'+pct(e[k])).join(', ');root.append(l)}}
/* 가방 */
function pgBag(root){
 const h=$('div','m2Fl');sortBar(h);h.append($('span','n',st.items.length+' / '+BAG));root.append(h);
 root.append(grid5(sortList(st.items),it=>sheet(it.id)));
 const au=$('button','m2Tg'+(st.auto?' on':''),'<span>일반 등급 자동 분해</span><i></i>');au.type='button';au.disabled=st.kind==='preview';au.onclick=async()=>{if(await act('settings',!st.auto))sound('equip');rerender()};root.append(au)}
/* 정렬: 기본 등급 높은 순 */const SORTS=[['grade','등급순'],['plus','강화순'],['cat','분류순'],['new','최신순']];
function sortList(list){const co=Object.keys(CATN);const f={grade:(x,y)=>y.g-x.g||y.p-x.p||y.s-x.s||x.id-y.id,plus:(x,y)=>y.p-x.p||y.g-x.g||x.id-y.id,cat:(x,y)=>co.indexOf(cat(x.m))-co.indexOf(cat(y.m))||y.g-x.g||y.p-x.p||x.id-y.id,new:(x,y)=>y.id-x.id}[bagSort]||((x,y)=>y.g-x.g||y.p-x.p||x.id-y.id);return list.slice().sort(f)}
function sortBar(h){const cur=SORTS.find(x=>x[0]===bagSort)||SORTS[0];const b=$('button','srt','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg><span></span>');b.type='button';b.querySelector('span').textContent=cur[1];const w=$('div','srtW');w.append(b);b.onclick=ev=>{ev.stopPropagation();const old=w.querySelector('.srtM');if(old){old.remove();return}const m=$('div','srtM');for(const [k,l] of SORTS){const o=$('button',k===bagSort?'on':'');o.type='button';o.textContent=l;o.onclick=e2=>{e2.stopPropagation();bagSort=k;rerender()};m.append(o)}w.append(m);setTimeout(()=>document.addEventListener('click',()=>m.remove(),{once:true}),0)};h.append(w)}
/* 세트 효과 칸: 장착한 종류마다 2세트, 4세트 줄과 n / 4 */
function setBox(){const eq=st.items.filter(i=>i.slot&&i.slot<=st.slots);const seen=new Set();const u=eq.filter(i=>!seen.has(i.m)&&seen.add(i.m));const cnt={};for(const i of u)cnt[cat(i.m)]=(cnt[cat(i.m)]||0)+1;
 const box=$('div','m2Set19','<div class="hd"><b>세트 효과</b></div>');const ks=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]);
 if(!ks.length)box.append($('p','emp','같은 종류 모듈을 2개, 4개 장착하면 세트 효과가 켜져요'));
 for(const c of ks){const n=cnt[c],[nm,a2,a4]=SETS[c];const r=$('div','r','<div class="t"><img alt=""><b></b><span class="pp"></span></div><div class="l"><i>2세트</i><span></span></div><div class="l"><i>4세트</i><span></span></div>');
  r.querySelector('img').src='ui/mod/'+c+'_2.webp?v=1216m';r.querySelector('.t b').textContent=nm;const pp=r.querySelector('.pp');for(let k=0;k<4;k++)pp.append($('i',k<n?'on':''));pp.append($('em','',n+' / 4'));
  const ls=r.querySelectorAll('.l');ls[0].classList.toggle('on',n>=2);ls[1].classList.toggle('on',n>=4);ls[0].querySelector('span').textContent=STAT(a2[0])+' +'+pct(a2[1]);ls[1].querySelector('span').textContent=STAT(a4[0])+' +'+pct(a4[1]);box.append(r)}
 return box}
/* 화면에는 세트 이름과 개수만(효과는 전체 효과 창에서) */function setChips(){const eq=st.items.filter(i=>i.slot&&i.slot<=st.slots);const seen=new Set();const u=eq.filter(i=>!seen.has(i.m)&&seen.add(i.m));const cnt={};for(const i of u)cnt[cat(i.m)]=(cnt[cat(i.m)]||0)+1;
 const box=$('div','m2SetC19');const ks=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]);if(!ks.length)return box;
 for(const c of ks){const n=cnt[c];const d=$('button','c'+(n>=4?' s4':n>=2?' s2':''),'<img alt=""><b></b><em></em>');d.type='button';d.querySelector('img').src='ui/mod/'+c+'_2.webp?v=1216m';d.querySelector('b').textContent=SETS[c][0];d.querySelector('em').textContent=n+' / 4';d.onclick=effSheet;box.append(d)}return box}
function grid5(list,click,pick){const g=$('div','m2G5');
 for(const it of list){const c=$('button','m2C5'+(it.slot?' eq':'')+(pick&&sel.has(it.id)?' sel':'')+(pick&&!canPick(it)?' dim':''));c.type='button';c.style.setProperty('--gc',GC[it.g]);c.append(chipEl(it));
  if(it.slot)c.append($('span','tg','장착'));if(it.lk)c.append($('span','lkI','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'));
  c.onclick=()=>click(it);g.append(c)}
 if(!list.length)g.append($('p','m2Empty','모듈이 없어요'));return g}
/* 합성 */
function fuseAuto(){sel.clear();for(let g=0;g<4;g++){const ok=st.items.filter(i=>i.g===g&&!i.slot&&!i.lk);if(ok.length<3)continue;const by={};for(const i of ok)(by[i.m]=by[i.m]||[]).push(i);const same=Object.values(by).find(v=>v.length>=3);const pick=(same||ok).slice().sort((a,b)=>a.p-b.p||a.id-b.id).slice(0,3);pick.forEach(i=>sel.add(i.id));return true}return false}
function pgFuse(root){
 const its=[...sel].map(id=>st.items.find(i=>i.id===id)).filter(Boolean);const g0=its[0]?.g;
 const ring=$('div','m2Fu');const mid=$('div','q','?');ring.append(mid);
 for(let i=0;i<3;i++){const it=its[i];const b=$('button','m2FuS s'+i+(it?'':' em'));b.type='button';if(it){b.append(chipEl(it));b.onclick=()=>{sel.delete(it.id);rerender()}}else{b.innerHTML='<span class="pl">+</span>';b.onclick=fusePick}ring.append(b)}
 const lb=$('p','m2FuL');if(g0!=null){lb.textContent=GN[g0+1]+' 등급 1개';lb.style.color=GC[g0+1]}else lb.textContent='같은 등급 3개';ring.append(lb);root.append(ring);
 const rows=$('div','m2Rows');
 const r1=$('div','','<span>재료</span><b></b>');r1.querySelector('b').textContent=g0!=null?GN[g0]+' '+its.length+'개':its.length+' / 3';rows.append(r1);
 if(its.length===3){const same=new Set(its.map(i=>i.m)).size===1;const rs=its.map(i=>M.fuseRate(g0,same,i.m));const lo=Math.min(...rs),hi=Math.max(...rs);const r2=$('div','','<span>성공 확률</span><b></b>');r2.querySelector('b').textContent=(lo===hi?lo:lo+'~'+hi)+'%';rows.append(r2)}
 rows.append($('div','note','<span>결과 분류는 재료 중 하나, 강화 수치는 0부터</span>'));root.append(rows);
 const need=g0!=null?M.fuseCost(g0):0;const cost=$('p','m2Cost');cost.innerHTML=partsIcon()+'<b class="'+(st.parts<need?'no':'')+'">'+resourceNumber(st.parts)+' / '+need+'</b>';root.append(cost);
 const bt=$('div','m2Bt');const af=$('button','sub','자동 채우기');af.type='button';af.disabled=st.kind==='preview';af.onclick=()=>{if(!fuseAuto())msgText='합성할 모듈이 부족해요';rerender()};
 const goB=$('button','m2Go','합성');goB.type='button';goB.disabled=st.kind==='preview'||its.length!==3||st.parts<need;goB.onclick=doFuse;bt.append(af,goB);root.append(bt)}
function fusePick(){document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in');ov.append(inn);
 const top=$('div','top','<div class="tx"><b>재료 고르기</b></div>');const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 const list=st.items.filter(i=>canPick(i)&&!sel.has(i.id)).sort((a,b)=>a.g-b.g||a.m.localeCompare(b.m)||a.p-b.p);
 const g=grid5(list,it=>{sel.add(it.id);closeSheet();rerender()});g.classList.add('m2PickG');inn.append(g);ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov)}
/* 분해 */
function pgDis(root){
 const its=[...sel].map(id=>st.items.find(i=>i.id===id)).filter(Boolean);
 const h=$('div','m2Fl');const q=[[GN[0]+' 전부',i=>i.g===0],[GN[1]+' 전부',i=>i.g===1],['강화 0만',i=>i.p===0]];
 for(const [l,f] of q){const pick=st.items.filter(i=>f(i)&&canPick(i));const all=pick.length&&pick.every(i=>sel.has(i.id));const b=$('button',all?'on':'');b.type='button';b.textContent=l;b.onclick=()=>{pick.forEach(i=>all?sel.delete(i.id):sel.add(i.id));rerender()};h.append(b)}
 h.append($('span','n','선택 '+its.length+'개'));root.append(h);
 const list=st.items.slice().sort((x,y)=>(!!x.slot-!!y.slot)||(!!x.lk-!!y.lk)||x.g-y.g||x.p-y.p||x.id-y.id);
 root.append(grid5(list,it=>{if(!canPick(it))return;if(sel.has(it.id))sel.delete(it.id);else sel.add(it.id);rerender()},true));
 const gain=its.reduce((n,i)=>n+M.salvage(i.g,i.p),0);const gb=$('div','m2Gain');gb.innerHTML=partsIcon()+'<b>+'+gain+'</b>';root.append(gb);
 const bt=$('div','m2Bt');const goB=$('button','m2Go','분해');goB.type='button';goB.disabled=st.kind==='preview'||!its.length;goB.onclick=doDis;bt.append(goB);root.append(bt)}
/* 보급: 2026-12-16 개편 — 칸 줄이기, 확률표, 흑점(마일리지) 상점, 하루 1회 광고 뽑기 */
const MN='잔재';/* 2026-12-17 뽑기 이름 각인, 마일리지 잔재 */
/* 2026-12-17 잔재 상점: 주간, 월간, 무제한 (스타레일 잔화 월 5장, 원신 스타더스트 월 5장 + 스타글리터 무제한 비교) [id,이름,값,한도,종류,수량,기간] */const MGOODS=[['tk_w','모듈 뽑기권',12,10,'moduleTickets',1,'w'],['parts_w','모듈 부품',5,10,'parts',100,'w'],['cred_w','크레딧',5,5,'credits',10000,'w'],['dev8_w','8시간 가속권',15,3,'ticket8',1,'w'],['tk_m','모듈 뽑기권',15,10,'moduleTickets',1,'m'],['cores_m','에테르',30,5,'cores',50,'m'],['dev24_m','24시간 가속권',40,3,'ticket24',1,'m'],['parts_m','모듈 부품',40,5,'parts',1000,'m'],['tk_u','모듈 뽑기권',40,0,'moduleTickets',1,'u'],['parts_u','모듈 부품',5,0,'parts',50,'u'],['cred_u','크레딧',3,0,'credits',5000,'u']];const MPER={w:'주간',m:'월간',u:'상시'};/* 잔재 지급: 등급별 (일반 1, 고급 2, 희귀 5, 기밀 15, Ω 40) 1회 평균 약 2.4 */const REM=[1,2,5,15,40];window.__aiuREM=REM;const kstMonth=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,7);function mLeft(g,used){return g[6]==='u'?'':(g[6]==='m'?'이번 달 ':'이번 주 ')+(g[3]-used)+' / '+g[3]}function mOut(g,used){return g[6]!=='u'&&used>=g[3]}window.__aiuMLeft=mLeft;window.__aiuMOut=mOut;window.__aiuMPer=MPER;
let mshop={bought:{},ad_used:false,wk:''};
const kstDay=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const kstWeek=()=>{const t=new Date(Date.now()+9*3600e3);const d=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-d);return t.toISOString().slice(0,10)};
function lmshop(s){const wk=kstWeek(),mo=kstMonth();let m=s.mshop2;if(!m)m=s.mshop2={wk,mo,bw:{},bm:{}};if(m.wk!==wk){m.wk=wk;m.bw={}}if(m.mo!==mo){m.mo=mo;m.bm={}}return m}async function loadShop(){if(st&&st.kind==='server'){try{const q=await cloud.rpc('aiu_module_mileage_shop_r133');if(!q.error&&q.data)mshop={bought:q.data.bought||{},ad_used:!!q.data.ad_used,wk:q.data.week||''}}catch(_){}}
 else if(st&&st.kind==='local'){const s=lstate();const ms=lmshop(s);mshop={bought:Object.assign({},ms.bw,ms.bm),ad_used:s.adDay===kstDay(),wk:ms.wk}}return mshop}
const sunIcon=()=>'<img class="m2Sun" alt="" src="ui/res/remnant.webp?v=1217">';
const goodIcon=k=>k==='parts'?partsIcon():resourceIcon(k);
function pgGacha(root){
 const A=window.__M2A||{};const bn=$('div','m2Ban m2Ban2');const s0=$('img','art');s0.alt='';s0.decoding='sync';s0.src='ui/res/gacha_ban.webp?v=1217';bn.append(s0);
 const ml=$('button','m2MlChip',sunIcon()+'<span></span><b></b>');ml.type='button';ml.querySelector('span').textContent=MN;ml.querySelector('b').textContent=(st.mileage||0).toLocaleString('ko-KR');ml.onclick=()=>mileSheet();bn.append(ml);
 const tt=$('div','tt','<b></b>');tt.querySelector('b').textContent='모듈 '+(PAGES.find(p=>p[0]==='gacha')||[0,'각인'])[1];bn.append(tt);
 const pb=$('button','m2ProbB','확률 보기');pb.type='button';pb.onclick=()=>probSheet('grade');const hb=$('button','m2ProbB m2LogB','각인 내역');hb.type='button';hb.onclick=()=>logSheet();/* 제목 바로 옆에 붙임 */tt.append(hb,pb);tt.classList.add('ttRow');root.append(bn);
 const py=$('div','m2Pity m2Pity2','<span><em>Ω 모듈</em> 확정까지 <b></b> / 100</span><div class="bar"><i></i></div>');py.querySelector('b').textContent=st.pity||0;py.querySelector('i').style.width=Math.min(100,st.pity||0)+'%';root.append(py);
 const tk=Math.floor(Number(progression.moduleTickets)||0);const cost=n=>tk>=n?resourceIcon('moduleTickets')+'<i>'+n+'</i>':resourceIcon('prisms')+'<i>'+(n===1?30:270)+'</i>';
 const bt=$('div','m2Bt m2GaB m2GaB2');
 /* 2026-12-16 하루 1회 광고: 1회 칸이 먼저 광고(무료), 본 뒤에는 원래 1회. 남은 시간은 한국 자정 기준 */
 const adOn=st.kind!=='preview'&&!mshop.ad_used;
 const p1=$('button','one'+(adOn?' adOn':''),adOn?'<b>1회 각인</b><span class="adF">광고 보고 무료</span>':'<b>1회 각인</b><span>'+cost(1)+'</span>');p1.type='button';p1.disabled=st.kind==='preview';p1.onclick=()=>adOn?doAd():doGacha(1);
 if(!adOn&&st.kind!=='preview'){const tm=$('em','m2AdT');p1.append(tm);let iv=0;const f=()=>{if(iv&&!tm.isConnected)return clearInterval(iv);const l=window.aiuDayLeft?aiuDayLeft():'';tm.textContent='다음 무료 '+l;if(l==='00:00:00'){clearInterval(iv);mshop.ad_used=false;setTimeout(rerender,1200)}};f();iv=setInterval(f,1000)}
 const p10=$('button','ten','<b>10회 각인</b><span>'+cost(10)+'</span>');p10.type='button';p10.disabled=st.kind==='preview';p10.onclick=()=>doGacha(10);bt.append(p1,p10);root.append(bt);
 /* 2026-12-17 각인 화면은 스크롤 없이 한 화면: 넘치는 만큼 그림 높이를 줄이고, 남으면 그만큼 키움 */
 const fitGa=()=>{const sc=document.querySelector('#panel .t16Root'),ban=root.querySelector('.m2Ban2');if(!sc||!ban||!ban.isConnected)return;ban.style.height='';const last=root.lastElementChild;let over=sc.scrollHeight-sc.clientHeight;if(over<=0){const lr=bt.getBoundingClientRect(),sr=sc.getBoundingClientRect();over=-Math.max(0,sr.bottom-lr.bottom-22)}const h=Math.max(130,Math.min(460,ban.offsetHeight-over));ban.style.setProperty('height',h+'px','important');sc.scrollTop=0};
 requestAnimationFrame(fitGa);setTimeout(fitGa,120);setTimeout(fitGa,500);if(!pgGacha.rs){pgGacha.rs=1;addEventListener('resize',()=>{if(page==='gacha')requestAnimationFrame(()=>{const b=document.querySelector('#panel .m2GaB2');if(b)pgGacha.fit&&pgGacha.fit()})})}pgGacha.fit=fitGa;
 if(!pgGacha.loaded&&st.kind!=='preview'){pgGacha.loaded=1;loadShop().then(()=>{if(page==='gacha'&&document.querySelector('#panel .m2GaB3'))rerender()})}}
/* 2026-12-17 각인 내역: 최근 100개 (서버 aiu_module_gacha_log_r136) */
async function logSheet(){document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in m2Prob m2Log');ov.append(inn);
 const top=$('div','top','<div class="tx"><b>각인 내역</b></div>');const x=$('button','x',XI);x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 const box=$('div','m2LogL');inn.append(box);ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov);
 let rows=[];if(st.kind==='server'){try{const q=await cloud.rpc('aiu_module_gacha_log_r136');if(!q.error&&Array.isArray(q.data))rows=q.data}catch(_){}}else if(st.kind==='local')rows=(lstate().glog||[]).slice(0,100);
 if(!box.isConnected)return;if(!rows.length){box.append($('p','m2Empty','각인 내역이 없어요'));return}
 const p2=n=>String(n).padStart(2,'0');let day='';
 for(const r of rows){const d=new Date(Number(r.t)+9*3600e3),dk=d.getUTCFullYear()+'.'+p2(d.getUTCMonth()+1)+'.'+p2(d.getUTCDate());if(dk!==day){day=dk;box.append($('h5','',dk))}
  const g=Math.max(0,Math.min(4,r.g|0));const row=$('div','r','<span class="ic"></span><b></b><i></i><small></small>');row.querySelector('.ic').append(chipEl({m:r.m,g,p:0,s:0}));row.querySelector('b').textContent=NAME[r.m]||r.m;const gi=row.querySelector('i');gi.textContent=GN[g]+(r.auto?' (자동 분해)':'');gi.style.color=GC[g];row.querySelector('small').textContent=p2(d.getUTCHours())+':'+p2(d.getUTCMinutes());box.append(row)}}
/* 확률표: 등급별 / 모듈별(서버 aiu_module_v2_roll_module과 같은 가중치: 특수 0.5, 나머지 1) */
function probSheet(kind){document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in m2Prob');ov.append(inn);
 const top=$('div','top','<div class="tx"><b>확률 정보</b></div>');const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 const tb=$('div','m2PTab');for(const [k,l] of [['grade','등급별'],['mod','모듈별']]){const b=$('button',k===kind?'on':'');b.type='button';b.textContent=l;b.onclick=()=>probSheet(k);tb.append(b)}inn.append(tb);
 const P=[55,30,11.5,3,.5];const ks=Object.keys(DEF);const tot=ks.reduce((n,k)=>n+(cat(k)==='spc'?.5:1),0);const fmt0=v=>(Math.round(v*1000)/1000).toLocaleString('ko-KR',{maximumFractionDigits:3}),fmt=v=>fmt0(v)+'%';
 const t=$('table','m2PT');
 if(kind==='grade'){t.innerHTML='<thead><tr><th>등급</th><th>확률</th></tr></thead>';const bd=$('tbody');P.forEach((p,g)=>{const r=$('tr','','<td></td><td></td>');r.children[0].textContent=GN[g]+(g===4?' 모듈':'');r.children[0].style.color=GC[g];r.children[1].textContent=fmt(p);bd.append(r)});t.append(bd);inn.append(t);
  const nt=$('div','m2PNote');for(const s of ['10회 각인 시 희귀 이상 1개 확정','100회째 각인에서 Ω 모듈 확정 (Ω가 나오면 처음부터 다시 셈)','잔재: 일반 1, 고급 2, 희귀 5, 기밀 15, Ω 40','모듈 종류별 확률은 모듈별 탭'])nt.append($('p','',s));inn.append(nt)}
 else{t.classList.add('mod');t.innerHTML='<thead><tr><th>모듈 (%)</th>'+GN.map((n,g)=>'<th style="color:'+GC[g]+'">'+n+'</th>').join('')+'<th>합계</th></tr></thead>';const bd=$('tbody');
  for(const c of Object.keys(CATN)){const hr=$('tr','cat','<td colspan="7"></td>');hr.firstChild.textContent=CATN[c];bd.append(hr);
   for(const k of ks.filter(k=>cat(k)===c)){const w=(cat(k)==='spc'?.5:1)/tot*100;const r=$('tr');const n=$('td');n.textContent=NAME[k]||k;r.append(n);P.forEach(p=>{const d=$('td');d.textContent=fmt0(p*w/100);r.append(d)});const s=$('td','sum');s.textContent=fmt0(w);r.append(s);bd.append(r)}}
  t.append(bd);const wr=$('div','m2PWrap');wr.append(t);inn.append(wr)}
 ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov)}
/* 흑점 상점: Ω 대신 다른 재화(주간 한도) */
async function mileSheet(){document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in m2MShop');ov.append(inn);
 const top=$('div','top','<div class="tx"><b></b></div><div class="m2MBal">'+sunIcon()+'<b></b></div>');top.querySelector('.tx b').textContent=MN+' 상점';top.querySelector('.m2MBal b').textContent=(st.mileage||0).toLocaleString('ko-KR');
 const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 if(msgText){inn.append($('p','m2MMsg',msgText));msgText=''}
 const l=$('div','m2MList');let per='';for(const g of MGOODS){const [id,name,c,lim,k,q]=g;if(g[6]!==per){per=g[6];l.append($('h5','m2MSec',MPER[per]))}const used=Number(mshop.bought[id])||0;const out=mOut(g,used);const r=$('div','m2MRow'+(out?' out':''),'<div class="ic">'+goodIcon(k)+'</div><div class="tx"><b></b><small></small></div>');
  r.querySelector('b').textContent=name+' '+q.toLocaleString('ko-KR')+(k==='moduleTickets'||k==='ticket8'||k==='ticket24'?'장':k==='parts'||k==='cores'?'개':'');r.querySelector('small').textContent=mLeft(g,used);
  const b=$('button','m2MBuy',sunIcon()+'<i></i>');b.type='button';b.querySelector('i').textContent=c;b.disabled=st.kind==='preview'||out||(st.mileage||0)<c;b.onclick=()=>mileBuy(id);r.append(b);l.append(r)}
 inn.append(l);ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov)}
async function mileBuy(id){if(busy)return;const r=await act('mbuy',id);if(r){if(r.shop)mshop={bought:r.shop.bought||{},ad_used:!!r.shop.ad_used,wk:r.shop.week||''};else await loadShop();try{sound('ui-reward')}catch(_){}const g=MGOODS.find(x=>x[0]===id);msgText=g[1]+' 받았어요'}mileSheet();if(window.__svMileRefresh)window.__svMileRefresh()}
window.aiuMileage={name:MN,goods:MGOODS,sun:sunIcon,icon:goodIcon,get:()=>({st,mshop}),load:async()=>{if(!st)await load();await loadShop();return {st,mshop}},buy:async id=>{const r=await act('mbuy',id);if(r){if(r.shop)mshop={bought:r.shop.bought||{},ad_used:!!r.shop.ad_used,wk:r.shop.week||''};else await loadShop()}const m=msgText;msgText='';return {ok:!!r,msg:m}},open:()=>{if(!st)return load().then(loadShop).then(mileSheet);return loadShop().then(mileSheet)}};
/* 하루 1회 광고 뽑기: 광고 자리는 3, 2, 1 뒤에 보급 */
function countdown(){return new Promise(res=>{const o=$('div','m2Cd','<b>3</b>');document.body.append(o);let n=3;const t=setInterval(()=>{n--;if(n<=0){clearInterval(t);o.remove();res()}else o.querySelector('b').textContent=n},1000)})}
async function doAd(){if(busy||mshop.ad_used||st.kind==='preview')return;await countdown();const r=await act('ad');if(!r){await loadShop();rerender();return}mshop.ad_used=true;closeSheet();await fx('gacha',true,{items:r.results.map(q=>({k:cat(q.m),g:q.g}))});rerender()}

function canPick(it){if(it.slot||it.lk)return false;if(selMode==='fuse'){if(it.g>=4)return false;const f=[...sel][0];if(f!=null&&!sel.has(it.id)){const fi=st.items.find(i=>i.id===f);if(fi&&fi.g!==it.g)return false}}return true}
/* ── 상세 창 ── */
function closeSheet(){document.getElementById('m2Sheet')?.remove();sheetId=null}
function sheet(id){const it=st.items.find(i=>i.id===id);if(!it)return closeSheet();sheetId=id;document.getElementById('m2Sheet')?.remove();
 const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in');ov.append(inn);inn.style.setProperty('--gc',GC[it.g]);
 const top=$('div','top');top.append(chipEl(it,'big'));const tx=$('div','tx','<small></small><b></b><span class="gd"></span>');tx.querySelector('small').textContent=CATN[cat(it.m)]+' 모듈';tx.querySelector('b').textContent=NAME[it.m]+(it.p?' +'+it.p:'');const gd=tx.querySelector('.gd');gd.textContent=GN[it.g]+stars(it.s);gd.style.color=GC[it.g];top.append(tx);
 const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);
 if(st.kind!=='preview'){const lk=$('button','lk'+(it.lk?' on':''),'<svg viewBox="0 0 24 24" fill="currentColor"><path d="'+(it.lk?'M7 10V7a5 5 0 0110 0v3h1a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2h1zm2 0h6V7a3 3 0 00-6 0v3zm3 3.5a1.6 1.6 0 00-.8 3V18h1.6v-1.5a1.6 1.6 0 00-.8-3z':'M9 10h9a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7a2 2 0 012-2h1V7a5 5 0 019.6-2l-1.9.7A3 3 0 009 7v3zm3 3.5a1.6 1.6 0 00-.8 3V18h1.6v-1.5a1.6 1.6 0 00-.8-3z')+'"/></svg>');lk.type='button';lk.title=it.lk?'잠금 해제':'잠금';lk.setAttribute('aria-label',lk.title);if(it.aw.length)lk.disabled=true;lk.onclick=async()=>{await act('lock',it.id,!it.lk);rerender()};top.append(lk)}
 inn.append(top);
 const main=$('div','m2Main');const cur=M.value(it.m,it.g,it.p,it.s);main.innerHTML='<span></span><b>+'+pct(cur)+'</b>'+(it.p<15?'<i>+'+pct(M.value(it.m,it.g,it.p+1,it.s))+'</i>':'');main.querySelector('span').textContent=STAT(it.m);inn.append(main);
 const subs=$('div','m2Subs');for(const [k,v] of it.subs){const r=$('div','','<span></span><b>+'+pct(v)+'</b>');r.querySelector('span').textContent=STAT(k);subs.append(r)}
 it.aw.forEach((v,i)=>{const o=window.aiuAwaken?.opts({k:it.m,c:cat(it.m)})[i][v];if(!o)return;const r=$('div','awR','<span></span><b></b>');r.querySelector('span').textContent=o[0];r.querySelector('b').textContent=o[1];subs.append(r)});
 {const em=$('div','empRow');for(let i=it.subs.length;i<4;i++){if(it.p<[3,6,9,12][Math.min(3,i)]){const r=$('span','','+'+[3,6,9,12][Math.min(3,i)]);em.append(r)}}if(em.children.length)subs.append(em)}inn.append(subs);
 if(st.kind!=='preview'&&it.p<15){const en=$('div','m2En');const rate=M.rate(it.g,it.p+1,it.m,it.fb),cost=M.cost(it.g,it.p);
  en.innerHTML='<div><small>강화</small><b>+'+it.p+' → +'+(it.p+1)+'</b></div><div><small>성공 확률</small><b>'+rate+'%</b></div><div><small>부품</small><b class="'+(st.parts<cost?'no':'')+'">'+partsIcon()+cost+'</b></div>';
  const eb=$('button','m2Go','강화');eb.type='button';eb.disabled=st.parts<cost;eb.onclick=()=>doEnhance(it.id);en.append(eb);inn.append(en)}
 const bt=$('div','bt');
 if(st.kind!=='preview'){const b1=$('button','',it.slot?'해제':'장착');b1.type='button';b1.onclick=()=>{if(it.slot)return doEquip(null,it.slot);const dup=st.items.find(q=>q.m===it.m&&q.slot&&q.id!==it.id);if(dup)return doEquip(it.id,dup.slot);const free=[...Array(st.slots)].map((_,i)=>i+1).find(n=>!st.items.some(q=>q.slot===n));if(free)return doEquip(it.id,free);pend=it.id;closeSheet();msgText='바꿀 장착 칸을 누르세요';rerender()};bt.append(b1);

  if(it.g===4&&it.s<5){const mats=st.items.filter(q=>q.id!==it.id&&q.g===4&&q.m===it.m&&!q.slot&&!q.lk);const b3=$('button','',  '초월');b3.type='button';b3.disabled=!mats.length;b3.onclick=()=>transSheet(it.id);bt.append(b3)}
  if(!it.slot&&!it.lk){const b4=$('button','dz','분해');b4.type='button';b4.onclick=()=>{sel=new Set([it.id]);closeSheet();doDis()};bt.append(b4)}}
 inn.append(bt);ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov)}
function effSheet(){document.getElementById('m2Sheet')?.remove();const e=M.effects(st);const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in');ov.append(inn);
 const top=$('div','top','<div class="tx"><b>전체 효과</b></div>');const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 const l=$('div','m2Subs');const ks=Object.keys(e).sort((a,b)=>e[b]-e[a]);for(const k of ks){const w=/^aw_([a-z]{3})([01])$/.exec(k),o=w&&window.aiuAwaken?.AB[w[1]][+w[2]],r=$('div',w?'awR':'','<span></span><b>+'+pct(e[k])+'</b>');if(w&&!o)continue;r.querySelector('span').textContent=o?o[0]+(e[k]>.15?' x'+Math.round(e[k]*10):''):STAT(k);if(o)r.querySelector('b').textContent=o[1];l.append(r)}if(!ks.length)l.append($('div','emp','<span>장착한 모듈이 없어요</span>'));inn.append(l);
 inn.append(setBox());
 ov.onclick=ev=>{if(ev.target===ov)closeSheet()};document.body.append(ov)}
function expandSheet(n,free){document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in');ov.append(inn);
 const top=$('div','top','<div class="tx"><b>'+n+'번 칸 개방</b></div>');const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 const price=MODULE_PREVIEW_SLOT_COSTS[n-1],hq=HQ_FACILITIES.reduce((m,v)=>m+hqLevel(v[0]),0);const info=$('div','m2Subs');
 info.innerHTML='<div><span>본부 시설 합계</span><b>Lv.'+hq+' / '+((n-3)*5)+'</b></div><div><span>프리즘</span><b>'+(free?'0':price)+'</b></div>';inn.append(info);
 const bt=$('div','bt');const b=$('button','m2Go',free?'개방':'프리즘으로 개방');b.type='button';b.disabled=st.kind==='preview';b.onclick=async()=>{if(!free&&(progression.prisms||0)<price){closeSheet();window.aiuNeedPrisms&&aiuNeedPrisms();return}closeSheet();if(await act('expand')){sound('reward')}rerender()};bt.append(b);inn.append(bt);
 ov.onclick=ev=>{if(ev.target===ov)closeSheet()};document.body.append(ov)}
/* ── 동작 ── */
const fx=(k,ok,o)=>window.M2FX?window.M2FX.play(k,ok,o):Promise.resolve();
async function doEquip(id,slot){pend=null;const r=await act('equip',id,slot);if(r)sound('equip');closeSheet();rerender()}
async function doGacha(n){if(busy)return;if(st&&st.kind!=='preview'&&Math.floor(Number(progression.moduleTickets)||0)<n&&(progression.prisms||0)<(n===1?30:270)){window.aiuNeedPrisms&&aiuNeedPrisms();return}/* 2026-12-23 뽑기권이 모자라 프리즘으로 각인할 때만 확인 */if(st&&st.kind!=='preview'&&Math.floor(Number(progression.moduleTickets)||0)<n&&!await aiuPrismAsk('모듈 각인 '+n+'회',n===1?30:270,{icon:'moduleTickets'}))return;const r=await act('gacha',n);if(!r){rerender();return}closeSheet();await fx('gacha',true,{items:r.results.map(q=>({k:cat(q.m),g:q.g}))});
 const auto=r.results.filter(q=>q.auto).length;msgText=auto?'일반 '+auto+'개 자동 분해, 부품 +'+r.parts_gained:'';rerender()}
async function doEnhance(id){const it=st.items.find(i=>i.id===id);if(!it||busy)return;const from=it.p,g=it.g,m=it.m,s=it.s;const r=await act('enhance',id);if(!r){rerender();return}
 document.getElementById('m2Sheet')?.remove();await fx('enhance',r.ok,{k:cat(m),g,from,line:STAT(m)+' +'+pct(M.value(m,g,from,s))+' → +'+pct(M.value(m,g,r.ok?from+1:from,s))});
 if(r.sub){const [t,k]=r.sub.split(':');msgText='부옵션 '+STAT(k)+(t==='add'?' 추가':' 상승')}sheetId=id;rerender()}
async function doFuse(){const ids=[...sel];if(ids.length!==3||busy)return;const its=ids.map(id=>st.items.find(i=>i.id===id));const g0=its[0].g;const r=await act('fuse',ids);if(!r){rerender();return}
 selMode='';sel.clear();await fx('fuse',r.ok,{mats:its.map(i=>cat(i.m)),g0,res:cat(r.module),refund:r.refund});sheetId=r.item_id;rerender()}
async function doDis(){const ids=[...sel];if(!ids.length||busy)return;const its=ids.map(id=>st.items.find(i=>i.id===id)).filter(Boolean);
 if(its.some(i=>i.g>=2)&&!confirm('희귀 이상 모듈이 들어 있어요. 분해할까요?'))return;
 const r=await act('dismantle',ids);if(!r){rerender();return}selMode='';sel.clear();await fx('dismantle',true,{items:its.sort((a,b)=>b.g-a.g).map(i=>({k:cat(i.m),g:i.g})),total:r.parts_gained});rerender()}
async function doTrans(id,mid,take,rep){const it=st.items.find(i=>i.id===id);const r=await act('transcend',id,mid,take,rep);if(!r){rerender();return}
 closeSheet();await fx('fuse',true,{mats:[cat(it.m),cat(it.m),cat(it.m)],g0:3,res:cat(it.m),refund:0});sheetId=id;rerender()}
/* 초월 창: 재료 Ω 고르기 → 재료 부옵션 1개 고르기(안 가져와도 됨) → 바꿀 메인 칸 고르기 */
function transSheet(id,mid,take){const it=st.items.find(i=>i.id===id);if(!it)return;const mats=st.items.filter(q=>q.id!==id&&q.g===4&&q.m===it.m&&!q.slot&&!q.lk).sort((a,b)=>a.p-b.p||a.s-b.s);if(!mats.length)return;
 mid=mid??mats[0].id;const mt=st.items.find(q=>q.id===mid);document.getElementById('m2Sheet')?.remove();const ov=$('div','');ov.id='m2Sheet';const inn=$('div','in m2Tr');ov.append(inn);inn.style.setProperty('--gc',GC[4]);
 const top=$('div','top');top.append(chipEl(it,'big'));const tx=$('div','tx','<small>초월</small><b></b><span class="gd"></span>');tx.querySelector('b').textContent=NAME[it.m]+(it.p?' +'+it.p:'');const gd=tx.querySelector('.gd');gd.textContent='★'+it.s+' → ★'+(it.s+1);gd.style.color=GC[4];top.append(tx);
 const x=$('button','x','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg>');x.type='button';x.onclick=closeSheet;top.append(x);inn.append(top);
 inn.append($('h4','','재료'));const ml=$('div','m2Mats');for(const q of mats){const b=$('button','m2Mat'+(q.id===mid?' on':''));b.type='button';b.append(chipEl(q));b.onclick=()=>transSheet(id,q.id,null);ml.append(b)}inn.append(ml);
 inn.append($('h4','','가져올 부옵션'));const sl=$('div','m2Pick');const none=$('button','m2Opt'+(take==null?' on':''),'<span>가져오지 않음</span>');none.type='button';none.onclick=()=>transSheet(id,mid,null);sl.append(none);
 mt.subs.forEach(([k,v],i)=>{const ok=k!==it.m;const b=$('button','m2Opt'+(take===i?' on':''),'<span></span><b>+'+pct(v)+'</b>');b.querySelector('span').textContent=STAT(k);b.type='button';b.disabled=!ok;b.onclick=()=>transSheet(id,mid,i);sl.append(b)});inn.append(sl);
 let rep=null;const bt=$('div','bt');const go=$('button','m2Go','초월');go.type='button';
 if(take!=null){const sub=mt.subs[take];inn.append($('h4','','바꿀 칸'));const rl=$('div','m2Pick');const same=it.subs.findIndex(x=>x[0]===sub[0]);
  const slots=Math.min(4,it.subs.length+1);for(let i=0;i<slots;i++){const cur=it.subs[i];const b=$('button','m2Opt','<span></span><b></b>');b.type='button';b.querySelector('span').textContent=cur?STAT(cur[0]):'빈 칸';b.querySelector('b').textContent=cur?'+'+pct(cur[1]):'';b.disabled=same>=0&&same!==i;
   b.onclick=()=>{rep=i;rl.querySelectorAll('.m2Opt').forEach(e=>e.classList.remove('on'));b.classList.add('on');go.disabled=false};rl.append(b)}
  inn.append(rl);go.disabled=true;if(same>=0){rep=same;rl.children[same].classList.add('on');go.disabled=false}}
 go.onclick=()=>{if(take!=null&&rep==null)return;doTrans(id,mid,take,rep)};bt.append(go);inn.append(bt);ov.onclick=e=>{if(e.target===ov)closeSheet()};document.body.append(ov)}
/* ── 옛 모듈 화면은 새 화면으로 ── */
try{serverModuleMenu=function(){return window.tactics1216()}}catch(_){}
try{localModuleMenu=function(){return window.tactics1216()}}catch(_){}
try{modulePreviewMenu=function(){return window.tactics1216()}}catch(_){}
try{const _r=hqPrimaryRoutes;hqPrimaryRoutes=function(){return _r.apply(this,arguments).map(x=>x[0]==='tactical'?[x[0],'모듈',x[2]]:x)}}catch(_){}
const _hub=hqHub;hqHub=function(kind){if(kind==='tactical')return window.tactics1216();return _hub.apply(this,arguments)};
/* ── 전투: v2 스냅샷(수치 그대로)과 상한 ── */
const _smcs=serverModuleCombatSnapshot;serverModuleCombatSnapshot=function(l){if(l&&typeof l==='object'&&!Array.isArray(l)&&l._v2===1){const e=l.e&&typeof l.e==='object'?l.e:{};const ent=Object.entries(e);if(ent.length>40||ent.some(([k,v])=>!(Object.hasOwn(MODULE_PREVIEW_STATS,k)||/^aw_[a-z]{3}[01]$/.test(k))||typeof v!=='number'||!Number.isFinite(v)||v<0||v>1))throw Error('Invalid module snapshot');return Object.freeze(Object.fromEntries(ent))}return _smcs(l)};
const _mcs=moduleCombatSnapshot;moduleCombatSnapshot=function(s){if(s&&s.v2)return Object.freeze(M.effects(s));return _mcs(s)};
moduleDuration=function(seconds,mods){return Math.max(0,seconds)*(1+Math.max(0,Math.min(capOf('duration')+.03,Number(mods?.duration)||0)))};
moduleIncomingDamage=function(amount,taken,mods){return Math.max(0,amount)*taken*(1-Math.max(0,Math.min(capOf('evade')+.03,Number(mods?.evade)||0)))};
moduleFusionPower=function(mods){return 1+Math.max(0,Math.min(capOf('velocity')+.03,Number(mods?.velocity)||0))};
/* ── 전투 드롭 ── */
function dropSection(results,parts){const root=document.querySelector('#panel .combatResult');if(!root||!results)return;document.getElementById('m2Drop')?.remove();
 const box=$('section','m2Drop');box.id='m2Drop';box.innerHTML='<h3 class="resultTitle">획득 모듈</h3>';const row=$('div','row');
 if(!results.length)row.append($('p','m2Empty','이번 작전에서는 모듈이 나오지 않았어요'));
 for(const q of results){const c=$('div','m2DropIt');c.style.setProperty('--gc',GC[q.g]);c.append(chipEl({m:q.m,g:q.g,p:0,s:0}));const n=$('b');n.textContent=NAME[q.m];c.append(n);const s=$('small');s.textContent=q.auto?'자동 분해':GN[q.g];s.style.color=GC[q.g];c.append(s);row.append(c)}
 box.append(row);if(parts)box.append($('p','m2DropP','모듈 부품 +'+parts));const anchor=root.querySelector('.resultGrid')?.nextSibling;if(anchor)root.insertBefore(box,anchor);else root.append(box)}
if(typeof renderServerCombatResult==='function'){const _rs=renderServerCombatResult;renderServerCombatResult=function(pending,a){const out=_rs.apply(this,arguments);const run=pending?.payload?.p_run;
 if(run)(async()=>{try{const q=await cloud.rpc('aiu_module_v2_claim_drops',{p_run:run});if(q.error)throw q.error;if(q.data?.status)st=norm(q.data.status,'server');dropSection(q.data?.results||[],q.data?.parts_gained||0)}catch(e){console.warn('module drop',e)}})();return out}}
function localDrops(win){const s=lstate();const bosses=Math.min(3,Number(runBosses)||0),k=Number(kills)||0,d=Number(diffIndex)||0;let n=bosses;for(let i=0;i<Math.min(2,Math.floor(k/500));i++)if(Math.random()<.04)n++;
 const probs=d===2?[40,33,20,6.5,.5]:d===1?[55,30,12,3,0]:[75,22,3,0,0];if((Number(stageIndex)||0)>=10&&(Number(stageIndex)||0)<=19){probs[0]-=2;probs[3]+=2}
 const res=[];let gained=0;for(let i=1;i<=n;i++){let g=rgrade(probs);if(win&&i===n&&bosses>0&&g<2)g=2;const pool=(window.AIU_SECTOR_MODULES||[])[Math.max(0,Math.min(19,Number(stageIndex)||0))];const m=pool&&pool.length?pool[Math.floor(Math.random()*pool.length)]:rmod();if((s.auto&&g===0)||s.items.length>=BAG){gained+=M.salvage(g,0);res.push({m,g,auto:true})}else{lnew(s,m,g);res.push({m,g})}}
 s.parts+=gained;s.rev=(s.rev||0)+1;lsave();return [res,gained]}
let dropArmed=false;
if(typeof end==='function'){const _end=end;end=function(win){const was=mode;const out=_end.apply(this,arguments);
 /* 로컬 작전 끝: 결과 화면이 뜰 때까지 기다렸다가 한 번만 드롭 */
 try{if(was==='play'&&!dropArmed&&currentCombatServerMode()==='local'){dropArmed=true;const t0=Date.now();const w=()=>{if(mode==='end'&&document.querySelector('#panel .combatResult')){dropArmed=false;const [res,g]=localDrops(!!win);dropSection(res,g);return}if(Date.now()-t0>15000){dropArmed=false;return}setTimeout(w,200)};setTimeout(w,200)}}catch(e){dropArmed=false;console.warn('module drop',e)}return out}}
})();
/*MOD2 END*/
