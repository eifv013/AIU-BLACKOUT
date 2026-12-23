/* 2026-12-23 출석체크 (사용자 확정 시안, TEST).
   구조: 서버(aiu_attendance_status / aiu_attendance_claim)가 날짜, 가격, 지급을 모두 판정하고, 여기서는 보여 주고 누르기만 한다.
   로그인하지 않은 로컬 모드만 이 기기에 따로 저장한다(LS). 프리즘을 쓰는 것은 공통 확인 창(aiuPrismAsk)을 거친다. */
(()=>{
const LS='aiu-attend-v1',NM={credits:'크레딧',cores:'에테르',parts:'모듈 부품',ticket8:'8시간 가속권',ticket24:'24시간 가속권',alloy:'변칙 합금',tacticalData:'전술 데이터 코어',residualCore:'잔류핵',moduleTickets:'모듈 뽑기권',prisms:'프리즘'};
const TONE={credits:0,parts:0,alloy:0,cores:1,ticket8:1,tacticalData:1,residualCore:1,prisms:2,ticket24:2,moduleTickets:3};
/* 로컬 모드 보상표(서버 aiu_attendance_rewards와 같은 값) */
const REW=[['credits',10000],['cores',10],['parts',200],['ticket8',1],['alloy',15],['tacticalData',20],['moduleTickets',2],['credits',15000],['cores',15],['parts',250],['ticket8',1],['alloy',20],['residualCore',15],['prisms',50],['credits',20000],['cores',20],['parts',300],['ticket8',2],['alloy',25],['tacticalData',30],['moduleTickets',3],['credits',30000],['cores',30],['parts',500],['ticket24',1],['alloy',30],['residualCore',30],['moduleTickets',10]];
let S=null,who='',mono=0,busy=false,wk=0,loading=null;
const server=()=>{try{return !!cloudUser&&currentCombatServerMode()==='server'}catch(_){return false}};
const fm=n=>Number(n||0).toLocaleString('ko-KR'),src=k=>{const u='ui/res/'+k+'.webp';return window.__uires?window.__uires(u):u};
const img=(k,c)=>'<img class="'+(c||'')+'" alt="" decoding="sync" src="'+src(k)+'">',pz=n=>'<span class="pz">'+img('prisms')+fm(n)+'</span>';
const price=n=>Math.min(50,n*10),total=n=>{let t=0;for(;n>0;n--)t+=price(n);return t};
const kst=()=>new Date(Date.now()+9*3600e3),kday=()=>kst().toISOString().slice(0,10);

/* ── 상태 읽기 ── */
function lread(){let o=null;try{o=JSON.parse(localStorage.getItem(LS))}catch(_){}const t=kday();
 if(!o||!Array.isArray(o.got)||!(Date.parse(o.start)<=Date.parse(t))||(Date.parse(t)-Date.parse(o.start))/864e5>=28)o={start:t,got:[]};return o}
function lwrite(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(_){}}
function lstatus(){const o=lread();lwrite(o);const today=Math.round((Date.parse(kday())-Date.parse(o.start))/864e5)+1,k=kst();let done=0;
 try{periods();const d=progression.daily;done=TASKS.filter(([id,,goal])=>Number(d[id]||0)>=goal||d.claims?.[id]).length}catch(_){}
 return {today,claimed:[...o.got],pass:false,mission_done:done,mission_total:4,left:86400-(k.getUTCHours()*3600+k.getUTCMinutes()*60+k.getUTCSeconds()),rewards:REW}}
function put(d){if(!d||!Number.isInteger(d.today)||!Array.isArray(d.claimed)||!Array.isArray(d.rewards)||d.rewards.length!==28)throw Error('응답 확인 필요');S={...d,got:new Set(d.claimed)};mono=performance.now();who=uid();return S}
/* 계정이 바뀌면 이전 계정 상태를 쓰지 않음 */
const uid=()=>{try{return server()?cloudUser.id:'local'}catch(_){return 'local'}},own=()=>{if(S&&who!==uid())S=null};
function load(){if(loading)return loading;return loading=(async()=>{/* 로컬은 기다림 없이 끝나 loading 정리가 먼저 되므로 한 박자 쉼 */await null;try{if(server()){const q=await cloud.rpc('aiu_attendance_status');if(q.error)throw q.error;return put(q.data)}return put(lstatus())}finally{loading=null}})()}
const left=()=>Math.max(0,S.left-(performance.now()-mono)/1000);
const st=d=>S.got.has(d)?'got':d<S.today?'miss':d===S.today?'now':d===S.today+1&&d<=28&&S.pass&&S.mission_done>=S.mission_total?'early':'';
const miss=()=>{const a=[];for(let i=1;i<S.today;i++)if(!S.got.has(i))a.push(i);return a};
const hot=()=>!!S&&(st(S.today)==='now'||st(S.today+1)==='early'||miss().length>0);

/* ── 받기 ── */
function toast(t){document.querySelector('.ad17Toast')?.remove();const o=document.createElement('div');o.className='ad17Toast';o.textContent=t;document.body.append(o);setTimeout(()=>o.remove(),1800)}
const ERR={'Already claimed':'이미 받은 보상이에요','Save version conflict':'저장 동기화 뒤 다시 눌러 주세요','Insufficient prisms':'프리즘이 부족해요','Season pass required':'작전 패스가 필요해요','Daily missions incomplete':'일일 임무를 모두 완료해 주세요','Price changed':'날짜가 바뀌어 새로 불러왔어요','Invalid day':'날짜가 바뀌어 새로 불러왔어요','combat transaction':'작전이 끝난 뒤 다시 눌러 주세요'};
const errText=e=>{const m=String(e&&e.message||e||'');for(const k in ERR)if(m.includes(k))return ERR[k];return '잠시 뒤 다시 눌러 주세요'};
function lgive(k,n){if(k==='credits')profile.credits=(Number(profile.credits)||0)+n;
 else if(k==='parts'){window.mod2LocalState&&window.mod2LocalState();const m=progression.mod2;if(!m)throw Error('부품 저장 확인 필요');m.parts=(Number(m.parts)||0)+n;m.rev=(m.rev||0)+1}
 else if(k==='ticket8'||k==='ticket24'){const t=devState().tickets,h=k.slice(6);t[h]=(Number(t[h])||0)+n}
 else progression[k]=(Number(progression[k])||0)+n}
async function send(ds,c){
 if(!server()){const o=lread();if(ds.some(d=>o.got.includes(d)))throw Error('Already claimed');if((Number(progression.prisms)||0)<c)throw Error('Insufficient prisms');
  if(c)progression.prisms-=c;for(const d of ds)lgive(...REW[d-1]);o.got.push(...ds);lwrite(o);try{saveProfile();saveProgress()}catch(_){}put(lstatus());return}
 if(cloudBusy||cloudConflict)throw Error('Save version conflict');if(cloudDirty&&!(await flushCloud()))throw Error('Save version conflict');
 cloudBusy=true;try{const q=await cloud.rpc('aiu_attendance_claim',{p_days:ds,p_price:c,p_version:cloudVersion});if(q.error)throw q.error;const d=q.data;
  if(!d||d.success!==true||!validCloudSave(d.save_data)||!Number.isSafeInteger(d.save_version)||d.save_version<cloudVersion)throw Error('응답 확인 필요');
  applySave(d.save_data);cloudVersion=d.save_version;cloudDirty=false;put(d.status)}finally{cloudBusy=false}}
/* 누르는 즉시 받은 표시와 소리를 내고, 서버가 거절하면 되돌리고 이유를 알림 */
async function take(ds,c){if(busy||!S)return false;busy=true;const old=new Set(S.got);ds.forEach(d=>S.got.add(d));draw(ds,c);try{sound('reward')}catch(_){}
 try{await send(ds,c);draw();return true}catch(e){S.got=old;toast(errText(e));try{await load()}catch(_){}draw();return false}finally{busy=false;dot()}}
async function fill(ds){if(busy)return;const n=ds.length,c=n===1?price(miss().length):total(n),r=S.rewards[ds[0]-1],tag=S.today;
 const ok=await window.aiuPrismAsk(n===1?NM[r[0]]+' '+fm(r[1]):'출석 보충 '+n+'일',c,{sub:n===1?ds[0]+'일 출석 보충':ds.join(', ')+'일',...(n===1?{img:src(r[0])}:{img:src('shop_season')})});
 if(!ok)return;if(!S||S.today!==tag){draw();return toast(ERR['Price changed'])}return take(ds,c)}

/* ── 그리기 ── */
const CK='<svg class="ck" viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 6.5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const X='<button type="button" class="cl" data-a="close" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button>';
const tile=(d,x)=>{const s=st(d),[k,n]=S.rewards[d-1];return '<button type="button" class="tl k'+(TONE[k]||0)+' '+s+' '+(x||'')+'" data-d="'+d+'" aria-label="'+d+'일 '+NM[k]+' '+fm(n)+'"><u>'+d+'일</u>'+img(k,'ic')+'<span class="nn">'+NM[k]+'</span><span class="am">'+fm(n)+'</span>'+(s==='miss'?'<span class="pr">'+pz(price(miss().length))+'</span>':'')+(s==='got'?CK:'')+'</button>'};
const hms=s=>[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');
function passRow(){const n=S.today+1,g=st(n)==='got',ok=st(n)==='early';if(n>28)return '';
 return S.pass?'<div class="pass">'+img('shop_season')+'<span>'+(g?'다음날 보상 받음':'일일 임무 '+S.mission_done+' / '+S.mission_total)+'<em class="bar"><i style="width:'+Math.min(100,S.mission_done/S.mission_total*100)+'%"></i></em></span>'+(g?'':ok?'<button type="button" class="btn" data-d="'+n+'">다음날 보상 받기</button>':'<button type="button" class="btn g" data-a="mission">임무</button>')+'</div>'
  :'<div class="pass">'+img('shop_season')+'<span>기밀 작전 패스<small>다음날 보상 먼저 받기</small></span><button type="button" class="btn" data-a="pass">12,900원</button></div>'}
function draw(hit,paid){const ov=document.getElementById('att23');if(!ov||!S)return;const m=miss(),w=wk,box=ov.querySelector('.w'),n=m.length;
 box.innerHTML='<div class="hd"><div class="tp"><span class="pz bal">'+img('prisms')+fm((Number(progression.prisms)||0)-(hit?paid||0:0))+'</span>'+X+'</div><div class="tr"><div><div class="eng">ATTENDANCE</div><div class="h1">출석체크<button type="button" class="inf" data-a="info" aria-label="출석 보충 가격">i</button></div></div><span class="cnt">출석 <b>'+S.got.size+'</b> / 28</span></div></div>'
  +'<div class="wk">'+[0,1,2,3].map(i=>{const c=m.filter(x=>Math.ceil(x/7)-1===i).length;return '<button type="button" class="'+(i===w?'on':'')+'" data-w="'+i+'">'+(i+1)+'주'+(c?'<i>'+c+'</i>':'')+'</button>'}).join('')+'</div>'
  +'<div class="gr">'+[1,2,3,4,5,6].map(i=>tile(w*7+i)).join('')+tile(w*7+7,'d7')+'</div>'
  +'<div class="dn">'+passRow()+'<div class="two">'+(n?'<button type="button" class="btn g" data-a="all">출석 보충 <i class="ct">'+n+'</i>'+pz(total(n))+'</button>':'')
  +(st(S.today)==='got'?'<button type="button" class="btn wait" disabled><span>다음 보상</span><b class="tm">'+hms(left())+'</b></button>':'<button type="button" class="btn" data-d="'+S.today+'">'+S.today+'일 보상 받기</button>')+'</div></div>';
 if(hit){hit.forEach(d=>box.querySelector('.gr [data-d="'+d+'"]')?.classList.add('hit'));if(paid)box.querySelector('.bal').classList.add('pay')}fit()}
/* 화면이 낮으면 창 전체가 보이게 비율대로 줄임(자르지 않음) */
function fit(){const b=document.querySelector('#att23 .w');if(!b)return;b.style.zoom='';const k=(innerHeight-20)/b.offsetHeight;if(k<1)b.style.zoom=Math.max(.6,k)}
function info(){const ov=document.getElementById('att23');const p=document.createElement('div');p.className='inP';p.innerHTML='<div class="bx"><b>출석 보충 가격</b><table>'+[1,2,3,4,5].map(n=>'<tr><td>'+n+'일'+(n===5?' 이상':'')+'</td><td>1일당 '+pz(price(n))+'</td></tr>').join('')+'</table><button type="button" class="btn" data-a="x">확인</button></div>';ov.append(p)}
let tick=0;
function close(){clearInterval(tick);const o=document.getElementById('att23');if(!o)return;o.remove();/* 본부에 보이는 재화 숫자 갱신 */try{if(mode==='menu')menu()}catch(_){}}
async function open(){own();document.getElementById('att23')?.remove();const ov=document.createElement('div');ov.id='att23';ov.innerHTML='<div class="w b in"></div>';ov.querySelector('.w').style.setProperty('--im','url("'+src('attend')+'")');
 ov.addEventListener('click',e=>{e.stopPropagation();if(e.target===ov)return close();if(e.target.classList.contains('inP'))return e.target.remove();const b=e.target.closest('[data-d],[data-a],[data-w]');if(!b||!S)return;const z=b.dataset;
  if(z.w){wk=+z.w;return draw()}
  if(z.d){if(busy)return;const d=+z.d,s=st(d);if(s==='now'||s==='early')return void take([d],0);if(s==='miss')return void fill([d]);return}
  if(z.a==='close')return close();if(z.a==='x')return ov.querySelector('.inP')?.remove();if(z.a==='info')return info();if(z.a==='all')return void fill(miss());
  if(z.a==='pass'){close();return shopMenu('pass')}if(z.a==='mission'){close();return missionMenu()}});
 const show=()=>{if(!ov.isConnected)document.body.append(ov);wk=Math.ceil(S.today/7)-1;draw()};
 if(S)show();try{await load();show()}catch(_){if(!S)return toast('잠시 뒤 다시 눌러 주세요')}
 clearInterval(tick);let again=0;tick=setInterval(()=>{if(!ov.isConnected)return clearInterval(tick);const s=left(),t=ov.querySelector('.tm');if(t)t.textContent=hms(s);
  /* 자정이 지나면 새 날짜를 다시 불러옴 */if(s<=0&&!busy&&performance.now()-again>5000){again=performance.now();load().then(()=>{wk=Math.ceil(S.today/7)-1;draw();dot()}).catch(()=>{})}},1000)}

/* ── 본부 위쪽 아이콘 ── */
const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 2v5M16 2v5M8 14l3 3 5-5"/></svg>';
function dot(){const b=document.querySelector('#panel .at23B');if(!b)return;const h=hot(),d=b.querySelector('.at23D');if(h&&!d)b.insertAdjacentHTML('beforeend','<i class="at23D" title="받을 보상 있음">!</i>');else if(!h&&d)d.remove()}
function icon(){const t=document.querySelector('#panel .hqTools');if(!t||t.querySelector('.at23B'))return;own();const b=document.createElement('button');b.type='button';b.className='hqTool at23B';b.innerHTML=IC;b.title='출석체크';b.setAttribute('aria-label','출석체크');b.onclick=e=>{e.stopPropagation();void open()};t.prepend(b);dot();
 if(!S||performance.now()-mono>60000||left()<=0)load().then(dot).catch(()=>{})}
const _mn=menu;menu=function(){const r=_mn.apply(this,arguments);try{if(mode==='menu')icon()}catch(_){}return r};
/* 프리즘 충전 등으로 보급 화면이 열리면 출석 창이 그 위를 덮지 않게 치움 */
const _sh=shopMenu;shopMenu=function(){document.getElementById('att23')?.remove();return _sh.apply(this,arguments)};
addEventListener('resize',fit);try{if(mode==='menu')icon()}catch(_){}
window.aiuAttend={open,close,load,get:()=>S,price,total,LS};
})();
