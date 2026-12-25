/* 2026-12-24 제로 섹터 (TEST). 하강, 봉쇄, 격전, 추격.
   구조: 본 게임 안에 창(iframe)을 하나 띄우고, 그 안에서 이 게임 자신의 파일을 전투 전용으로 한 번 더 연다.
   - 전투용 창은 요원, 성장, 모듈 값을 복사본으로만 받는다. 저장, 로그인, 서버에는 손댈 수 없고 본 게임의 전역 함수도 바뀌지 않는다.
   - 횟수, 침식, 처형자 레벨, 보상은 서버(aiu_zero_*)가 정하고, 지갑 반영은 여기(본 게임)에서만 한다.
   - 결과는 보내기 전에 이 기기에 적어 두므로(PK) 도중에 끊겨도 다음에 들어올 때 다시 보낸다. 서버는 같은 번호를 두 번 지급하지 않는다. */
(()=>{
if(window.AIU_ZERO)return;/* 전투용 창 안에서는 아무것도 하지 않음 */
const $=(s,r=document)=>r.querySelector(s),hz=n=>new URL('hud/z/'+n+'.webp',window.AIU_ASSET_ROOT||document.baseURI).href;
/* 문과 잠금 고리 그림 주소: CSS에서 쓰고, 앱에서도 같은 서버 주소로 찾게 함 */for(const n of['gl','gr','lo','li'])document.documentElement.style.setProperty('--z-'+n,'url("'+hz(n)+'")');
const server=()=>{try{return !!cloudUser&&cloudReady&&currentCombatServerMode()==='server'}catch(_){return false}};
function toast(t){$('.ad17Toast')?.remove();const o=document.createElement('div');o.className='ad17Toast';o.textContent=t;document.body.append(o);setTimeout(()=>o.remove(),1800)}
const PK=()=>'aiu-zero-pending:'+(cloudUser?.id||''),plist=()=>{try{const a=JSON.parse(localStorage.getItem(PK())||'[]');return Array.isArray(a)?a:[]}catch(_){return[]}},pset=a=>{try{a.length?localStorage.setItem(PK(),JSON.stringify(a)):localStorage.removeItem(PK())}catch(_){}};
let chain=Promise.resolve();
/* 서버 호출은 한 번에 하나씩. 지갑이 든 응답이면 본 게임 저장에 반영 */
function rpc(name,args){const uid=cloudUser?.id,run=async()=>{if(!server()||cloudUser?.id!==uid)throw Error('연결 확인 필요');for(let i=0;cloudBusy&&i<50;i++)await new Promise(r=>setTimeout(r,100));
  if(cloudBusy)throw Error('연결 확인 필요');cloudBusy=true;try{const q=await Promise.race([cloud.rpc(name,args||{}),new Promise((_,j)=>setTimeout(()=>j(Error('시간 초과')),12000))]);if(cloudUser?.id!==uid)throw Error('계정 변경');if(q.error)throw q.error;const d=q.data;if(!d||d.success!==true)throw Error('응답 확인 필요');
   if(d.save_data){if(!validCloudSave(d.save_data)||!Number.isSafeInteger(d.save_version))throw Error('응답 확인 필요');if(d.save_version>=cloudVersion){applySave(d.save_data);cloudVersion=d.save_version;cloudDirty=false}}return d}finally{cloudBusy=false}};
 const p=chain.then(run,run);chain=p.catch(()=>{});return p}
/* 서버가 분명히 거절한 경우만 기록을 지움. 연결 문제면 남겨 둠 */
const refused=e=>!!e&&typeof e.code==='string'&&/^(P\d{4}|[0-9]{5}|2\w{4})$/.test(e.code)&&!/combat transaction/.test(e.message||'');
async function finish(run,pay){const a=plist().filter(x=>x.run!==run);a.push({run,pay,at:Date.now()});pset(a.slice(-8));
 try{const z=await rpc('aiu_zero_finish',{p_run:run,p:pay});pset(plist().filter(x=>x.run!==run));return z}catch(e){if(refused(e)){pset(plist().filter(x=>x.run!==run));const q=Error(e.message);q.final=true;throw q}throw e}}
async function flush(){for(const x of plist())try{const z=await finish(x.run,x.pay);const n=Object.values(z.rewards||{}).some(v=>v>0);if(n&&!z.duplicate)toast('지난 제로 섹터 보상을 받았어요')}catch(e){if(!e.final)break}}

/* ── 전투용 창 만들기 ── */
let bg=null;
function BUILD(s,E){const zd0=E.kind;/* '' 제로 섹터, 'patrol' 순찰 현장 */
 const cut=(a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('파일 형식 '+a);s=s.slice(0,i)+s.slice(j+b.length)},once=(a,b)=>{if(s.split(a).length!==2)throw Error('파일 형식 '+a.slice(0,40));s=s.replace(a,()=>b)};
 const grab=id=>{const a='<script type="text/plain" id="'+id+'">',i=s.indexOf(a),j=s.indexOf('<\/script>',i);if(i<0||j<0)throw Error('파일 형식 '+id);return s.slice(i+a.length,j)};
 const js=grab('zsJs'),css=grab('zsCss'),zd=grab('zsMap'),grab0=zd0?grab('ptJs'):'';cut('<'+'!--ZERO24 BEGIN--'+'>','<'+'!--ZERO24 END--'+'>');cut('/*ONLINE_ONLY BEGIN*/','/*ONLINE_ONLY END*/');cut('/*MENUPATCH1211*/','setInterval(tick,5000);\n})();');
 once('\nbootCloud();requestAnimationFrame(frame);\n','\nrequestAnimationFrame(frame);\n');
 if(!zd0){/* 제로 섹터 전용 맵 4종 */
 once("const IM={};\n  function im(key,url)","const ZD="+zd+";for(let i=0;i<20;i++)for(const k of ['props','extra','scene'])D[k][i]=ZD[k][i/5|0];const zc=si=>'z/#0'+(si/5|0)+'.webp';\n  const IM={};\n  function im(key,url)");
 once("'p'+two(si)+'.webp?v=4'","zc(si).replace('#','p')");once("'x'+two(si)+'.webp'","zc(si).replace('#','x')");once("'m/s'+two(si)+'.webp'","zc(si).replace('#','m')");once("im('g'+si,'g/s'+two(si)+'.webp')","im('g'+si,zc(si).replace('#','g'))");}
 s=s.split('(map|hud|fx)').join('(map|hud|fx|deep)');
 const vis=E.vis;
 /* 저장소는 복사본: 설정만 읽고, dp- 로 시작하는 편성만 실제로 저장 */
 const shim='<base href="'+E.base+'"><script>window.AIU_ZERO=1;'+(E.app?'window.AIU_FORCE_APP=1;':'')+'(function(){var m={},R=null;try{R=window.parent.localStorage}catch(e){}var v='+vis+';if(v)m["aiu-vfx"]=v;var d=function(k){return String(k).indexOf("dp-")===0&&R};var S={getItem:function(k){if(d(k))return R.getItem("aiu-zero:"+k);return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,x){if(d(k))R.setItem("aiu-zero:"+k,String(x));else m[k]=String(x)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}};try{Object.defineProperty(window,"localStorage",{configurable:true,value:S})}catch(e){}})();<\/script>';
 if(zd0){const pt=grab0;/* 2026-12-26 순찰 현장은 눈으로만 보는 화면: 앱의 진동과 메인 음악 기능을 이름부터 끊어 둠(안쪽 화면이 메인 음악을 끄고 진동을 울리던 문제) */s=s.split('window.AIUHaptics').join('window.__noHaptic').split('window.AIUTitleAudio').join('window.__noTitle');s=s.replace(/(<(script|style)[^>]*>)([\s\S]*?)(<\/\2>)/g,(m,a,k,c,z)=>/id="(skillFxModule|combatFxModule)"/.test(a)||(!/id=/.test(a)&&k==='script')?m:/id="font1219"/.test(a)?'':a+c.replace(/data:[a-z]+\/[\w.+-]+;base64,[A-Za-z0-9+\/=]{400,}/g,'data:image/gif;base64,R0lGODlhAQABAAAAACw=')+z);
  const un=t=>t.split('<\\/script').join('</'+'script'),cl='<\/script>';
  return shim+'<script>(function(){try{Object.defineProperty(Navigator.prototype,"vibrate",{configurable:true,value:function(){return false}})}catch(e){}try{window.AudioContext=window.webkitAudioContext=undefined}catch(e){}var Q=new Map,n=0,si=window.setInterval;window.requestAnimationFrame=function(f){Q.set(++n,f);return n};window.cancelAnimationFrame=function(i){Q.delete(i)};window.__pump=function(t){var q=Array.from(Q.values());Q.clear();q.forEach(function(f){try{f(performance.now())}catch(e){console.warn(e)}})};window.setInterval=function(f,t){var a=[].slice.call(arguments,2);return si(function(){if(!window.__off)f.apply(null,a)},t)};var c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d){if(d instanceof AudioDestinationNode)return d;return c.apply(this,arguments)};HTMLMediaElement.prototype.play=function(){return Promise.resolve()};Object.defineProperty(HTMLMediaElement.prototype,"src",{configurable:true,set:function(){},get:function(){return""}});var ft=window.fetch;window.fetch=function(u){return /audio\\//.test(String(u))?Promise.reject(Error("mute")):ft.apply(this,arguments)}})();'+cl+s+'\n<style>'+css+'</style><script>window.__o={dcb:drawCreatureBody,mo:fieldMotion121.creature,fs:drawFinalSource};\n'+un(js)+'\n'+cl+'<script>(function(){var t=setInterval(function(){if(!window.__dp||!document.querySelector("#dp .md"))return;clearInterval(t);__dp.go('+JSON.stringify(pt).split('</').join('<\\/')+')},50)})();'+cl}
 return shim+s+'\n<style>#aiuStatus{display:none!important}/* 시계와 배터리는 본 게임 것 하나만 */'+css+'</style><script>\n'+js.split('<\\/script').join('</'+'script')+'\n<\/script>'}
const ENV=k=>{let v='null';try{v=JSON.stringify(localStorage.getItem('aiu-vfx'))}catch(_){}return{kind:k||'',vis:v,base:String(window.AIU_ASSET_ROOT||document.baseURI),app:!!window.AIU_IN_APP}},SRC=()=>location.href.split('#')[0];
async function page(k){const r=await fetch(SRC(),{cache:'force-cache'});if(!r.ok)throw Error('파일');return BUILD(await r.text(),ENV(k))}
/* 15MB 파일을 다듬는 일은 일꾼(Worker)이 함. 안 되면 여기서 직접 */
function blob(k){const mk=t=>new Blob([t],{type:'text/html;charset=utf-8'});return new Promise((ok,no)=>{let w=null,u='',tm=0;const end=()=>{clearTimeout(tm);try{w?.terminate();URL.revokeObjectURL(u)}catch(_){}},self=()=>{end();page(k).then(t=>ok(mk(t)),no)};
 try{u=URL.createObjectURL(new Blob(['const BUILD='+BUILD.toString()+';onmessage=async e=>{try{const r=await fetch(e.data.u,{cache:"force-cache"});if(!r.ok)throw Error("파일");postMessage({b:new Blob([BUILD(await r.text(),e.data.E)],{type:"text/html;charset=utf-8"})})}catch(x){postMessage({x:String(x)})}}'],{type:'text/javascript'}));w=new Worker(u);w.onmessage=e=>{if(e.data.b){end();ok(e.data.b)}else{console.warn('zero worker',e.data.x);self()}};w.onerror=()=>self();tm=setTimeout(self,20000);w.postMessage({u:SRC(),E:ENV(k)})}catch(_){self()}})}
let ov=null,fr=null,tm=0,audioWas=null,gate=null,lift=null;/* gate: 닫혀 있는 격리문, lift: 문을 여는 함수 */
function quiet(on){try{if(on){window.AIUTitleAudio?.update?.(false,0);music?.player?.pause?.();audioWas=audio&&audio.state==='running';if(audio)void audio.suspend()}else{if(audio&&audioWas)void audio.resume();nativeTitleScene=null;bgmTick()}}catch(_){}}
const bt=bgmTick;bgmTick=function(){if(ov)return;return bt.apply(this,arguments)};
function close(msg){if(!ov)return;clearTimeout(tm);const o=ov;ov=null;fr=null;try{const f=$('iframe',o);if(f){f.src='about:blank';f.remove()}}catch(_){}o.remove();window.aiuZeroHost=null;quiet(false);if(mode==='zero')menu();if(lift)lift();if(msg)toast(msg)}
async function open(){if(ov||gate)return;if(!server()){toast('연결을 확인해 주세요');return}if(mode!=='menu'||cloudDirty||combatFinishPending||serverRecoveryBlocked){toast('잠시 뒤 다시 눌러 주세요');return}
 if((progression.owned||[]).length<3){toast('요원 3명부터 들어갈 수 있어요');return}
 try{sound('ui')}catch(_){}
 const o=ov=document.createElement('div');o.id='zs24';document.body.append(o);mode='zero';quiet(true);
 /* 격리문이 닫힌 뒤에 창을 만들고, 준비되면(ready) 또는 실패하면(close) 문이 열림 */
 const g=gate=document.createElement('div');g.id='zsG';document.body.append(g);let shut;const closed=new Promise(r=>shut=r),up=new Promise(r=>lift=r);
 aiuZeroGate(-1,null,()=>{o.classList.add('on');shut();return up},g,{}).catch(e=>{console.warn('zero gate',e);o.classList.add('on');shut()}).finally(()=>{g.remove();if(gate===g){gate=null;lift=null}});
 const uid=cloudUser.id,fail=m=>{if(ov===o)close(m||'들어가지 못했어요. 다시 눌러 주세요')};tm=setTimeout(()=>fail(),45000);
 try{await flush();const[first,html]=await Promise.all([rpc('aiu_zero_status'),blob(),closed]);if(ov!==o)return;
  window.aiuZeroHost={owned:[...progression.owned],unlocked:Math.max(0,Math.min(19,Number(progression.sectorUnlocked)||0)),save:JSON.parse(JSON.stringify({profile,progression})),first,
   status:()=>rpc('aiu_zero_status'),assign:a=>rpc('aiu_zero_assign',{p_assign:a}),begin:(k,a)=>rpc('aiu_zero_begin',{p_kind:k,p_arg:a}),finish,tier:n=>rpc('aiu_zero_tier',{p_tier:n}),
   ready(){if(ov!==o)return;clearTimeout(tm);setTimeout(()=>lift?.(),120)},exit(){setTimeout(()=>{if(ov===o)close()},0)}};
  const f=fr=document.createElement('iframe');f.title='제로 섹터';f.allow='autoplay';bg=URL.createObjectURL(html);f.onload=()=>{if(bg){URL.revokeObjectURL(bg);bg=null}};f.src=bg;o.prepend(f)
 }catch(e){console.warn('zero',e);fail(/Authentication|연결|시간/.test(String(e?.message))?'연결을 확인해 주세요':'')}
 /* 로그아웃이나 계정이 바뀌면 닫음 */const w=setInterval(()=>{if(ov!==o){clearInterval(w);return}if(cloudUser?.id!==uid)close()},2000)}
/* 휴대폰 뒤로가기 */
const nb=window.aiuNativeBack;window.aiuNativeBack=function(){if(ov){try{const b=fr?.contentWindow?.aiuZeroBack;if(b)b();else close()}catch(_){close()}return 'handled'}return nb.apply(this,arguments)};
/* ── 본부: 작전 시작 옆 입구 ── */
function door(){if(mode!=='menu')return;const b=$('#panel .hqRedesign button.hqOperation');if(!b||$('#panel .zsB'))return;const r=document.createElement('div');r.className='zsRow';b.before(r);r.append(b);const z=document.createElement('button');z.type='button';z.className='zsB'+((progression.owned||[]).length<3?' lk':'');z.innerHTML='<span class="zbg"><i class="l"></i><i class="r"></i></span><span class="zlk"><i class="in"></i><i class="ot"></i></span><b>제로 섹터</b>';z.setAttribute('aria-label','제로 섹터');z.onclick=e=>{e.stopPropagation();void open()};r.append(z)}
const m0=menu;menu=function(){const r=m0.apply(this,arguments);try{door()}catch(_){}return r};try{door()}catch(_){}
window.aiuZero={open,close,page,blob,plist,get on(){return !!ov}};
})();
