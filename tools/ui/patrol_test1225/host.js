/* 2026-12-25 순찰(TEST): 본부의 요원 칸이 순찰 현장. 시안 patrol1225/r2 그대로.
   - 현장: 이 게임 자신을 작은 창(iframe)으로 한 번 더 열어 실제 전투를 돌리고, 그 화면을 요원 칸에 옮겨 그림. 파일 다듬기는 일꾼(Worker)이 하므로 본부가 멈추지 않음.
   - 본부가 보일 때만 1초에 30번 돌림. 가득 차면 현장을 멈추고 쉼터 그림에서 요원이 쉼. 불러오는 동안에는 바닥 그림 위를 걷는 요원을 보여 줌.
   - 시간과 보상은 서버(aiu_ad_status_r137의 patrol)가 정함. */
(()=>{
if(window.AIU_ZERO||window.aiuPatrol)return;
const KS=['credits','cores','parts','alloy','tacticalData','residualCore'],$=(s,r=document)=>r.querySelector(s),fmt=n=>Math.floor(n||0).toLocaleString('ko-KR'),hm=s=>String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s%3600/60)).padStart(2,'0');
const root=n=>new URL(n,window.AIU_ASSET_ROOT||document.baseURI).href,img=n=>Object.assign(new Image(),{decoding:'async',src:root(n)}),CAP=28800;
const IC=KS.map(k=>img('deep/'+k+'.webp')),ic=k=>`<img alt="" src="${root('deep/'+KS[k]+'.webp')}">`;let CAMP=null;const SH={},GR={};
const sheet=i=>{const r=agentSpriteRows.get(AGENTS[i].id);return SH[r]||(SH[r]=img('fx/r122/a'+String(r).padStart(2,'0')+'.webp'))},ground=n=>GR[n]||(GR[n]=img('map/m/s'+String(n).padStart(2,'0')+'.webp'));
const stage=()=>Math.max(0,Math.min(19,Number(progression.sectorUnlocked)||0)),low=()=>visual.quality==='low';
/* 서버에서 받은 시각부터 이 기기에서 이어서 셈 */
let B=null,rest=0,sw=0,TR={a:0,to:0},CA={t0:0,out:0},cell=null,busy=false,hold=null;
const sec=()=>hold!=null?hold:B?Math.min(CAP,B.sec+(performance.now()-B.at)/1000):0;
const amt=(k,t=sec())=>k===0?Math.floor(t/3600*(B?.rate||0)):k===2?Math.floor(t/600):Math.floor(t/7200);
function put(st){const q=st?.patrol;if(!q)return;B={sec:Number(q.sec)||0,rate:Number(q.rate)||0,at:performance.now(),used:Number(st.counts?.patrol)||0}}
async function sync(force){try{put(await aiuAds1217.load(force));if(cell?.isConnected){const f=sec()>=CAP;if(!sw&&!CA.out&&(f?1:0)!==rest){rest=f?1:0;CA.t0=-99}paint();if(!rest)prep()}}catch(_){}}

/* ── 현장 창 ── */
let fr=null,fk='',making=0,url=null,tries=0;
const live=()=>{try{return fr?.contentWindow?.__ready===1}catch(_){return false}};
function drop(){try{if(fr){fr.src='about:blank';fr.remove()}}catch(_){}fr=null;fk=''}
const vis=()=>mode==='menu'&&cell?.isConnected&&!document.hidden&&!aiuZero.on&&!$('#zsG');
async function prep(){if(making||rest||low()||tries>2||!vis())return;if(fr){aim();return}making=1;try{
  await new Promise(r=>setTimeout(r,1400));/* 본부가 다 그려진 뒤에 */if(!vis()||rest)return;
  if(!url)url=URL.createObjectURL(await aiuZero.blob('patrol'));await new Promise(r=>(window.requestIdleCallback||setTimeout)(r,{timeout:1500}));if(!vis()||rest)return;
  const f=document.createElement('iframe');f.id='ptF';f.title='';f.tabIndex=-1;f.setAttribute('aria-hidden','true');size(f);f.src=url;document.body.append(f);fr=f;let n=0;
  while(fr===f&&n++<300){await new Promise(r=>setTimeout(r,60));const w=f.contentWindow;if(w.__up){aim();return}if(w.__err)throw Error(w.__err)}if(fr===f)throw Error('시간 초과')}
 catch(e){console.warn('patrol',e);tries++;drop()}finally{making=0}}
function aim(){try{const w=fr?.contentWindow;if(!w?.__up)return;const k=agentIndex+'|'+stage();if(k!==fk){fk=k;void w.__field.go(agentIndex,stage())}}catch(e){console.warn('patrol',e)}}
/* 요원이 버튼에 가리지 않는 높이 */
const pad=()=>($('.ptB',cell)?.offsetHeight||90)+17,foot=h=>Math.min(h*.6,(h-pad())*.5+(h<230?20:36));
function size(f){const w=cell.clientWidth,h=cell.clientHeight,y=foot(h);if(f.contentWindow)f.contentWindow.__zf=h<230?.7:.95;const H=Math.round(2*Math.max(y,h-y));if(f._w!==w||f._h!==H){f._w=w;f._h=H;f.style.width=w+'px';f.style.height=H+'px'}}

/* ── 쉼터: 입구로 걸어 들어와 모닥불 옆에 섬. 좌표는 그림(1536x1024) 기준 ── */
const PT=[[742,1010],[716,800],[520,700]],EM=Array.from({length:14},(_,i)=>({o:i*.37%1,x:(i*53%60)-30,v:.35+(i*29%40)/100}));
function where(t,out){const L=[Math.hypot(26,210),Math.hypot(196,100)],v=175,T=(L[0]+L[1])/v;let u=out?T-t:t;if(u>=T)return{x:520,y:700,f:-1,idle:1};u=Math.max(0,u)*v;const s=u<L[0]?0:1,q=(s?u-L[0]:u)/L[s],a=PT[s],b=PT[s+1];return{x:a[0]+(b[0]-a[0])*q,y:a[1]+(b[1]-a[1])*q,s,ds:u,f:out?1:-1,out,end:out&&u<=0}}
function body(c,x,y,u,f,fr){const im=sheet(agentIndex);if(!im.naturalWidth)return;c.fillStyle='rgba(0,0,0,.5)';c.beginPath();c.ellipse(x,y,17*u,6*u,0,0,7);c.fill();c.save();c.translate(x,y);c.scale(f*u,u);c.imageSmoothingQuality='high';c.drawImage(im,fr%8*216,Math.floor(fr/8)*180,216,180,-72,-107,144,120);c.restore()}
function camp(c,w,h,vh,n){CAMP||=img('hud/z/camp.webp');c.fillStyle='#0a0710';c.fillRect(0,0,w,h);if(!CAMP.naturalWidth)return;const k=Math.max(w/1536,(vh+30)/760)*1.03,ox=Math.min(0,Math.max(w-1536*k,w*.5-(w>380?700:690)*k)),oy=Math.min(0,vh-12-700*k),X=x=>ox+x*k,Y=y=>oy+y*k,m=k/.27;c.drawImage(CAMP,ox,oy,1536*k,1024*k);
 const g=(x,y,r,col,a)=>{const G=c.createRadialGradient(X(x),Y(y),0,X(x),Y(y),r*k);G.addColorStop(0,col+a+')');G.addColorStop(1,col+'0)');c.fillStyle=G;c.fillRect(X(x)-r*k,Y(y)-r*k,r*2*k,r*2*k)},fl=.55+.2*Math.sin(n*9.1)*Math.sin(n*5.3)+.16*Math.sin(n*17.7),q=where(n-(CA.out||CA.t0),!!CA.out);
 c.globalCompositeOperation='lighter';g(276,690,430,'rgba(255,130,40,',.17+fl*.17);g(276,650,90,'rgba(255,190,90,',.12+fl*.3);g(1365,150,330,'rgba(150,70,255,',.16+.1*Math.sin(n*1.7));c.globalCompositeOperation='source-over';
 if(!q.end)body(c,X(q.x),Y(q.y),m*.78,q.f,q.idle?64+Math.floor(n*4)%8:q.s===1?Math.floor(q.ds*m/88*32)%32:(q.out?48:32)+Math.floor(q.ds*m/70*16)%16);
 c.globalCompositeOperation='lighter';for(const e of EM){const t=(n*e.v+e.o)%1;c.fillStyle=`rgba(255,${150+60*(1-t)|0},70,${(1-t)*.85})`;c.beginPath();c.arc(X(276+e.x*(1+t)+Math.sin(n*2+e.o*20)*14*t),Y(680-t*230),(1.7-t)*m*.9,0,7);c.fill()}c.globalCompositeOperation='source-over'}
/* 현장을 불러오는 동안: 그 구역 바닥 위를 걸음 */
function walk(c,w,h,y,n){const im=ground(stage());c.fillStyle='#0b0a10';c.fillRect(0,0,w,h);if(im.naturalWidth){const s=900,o=n*46%s,v=(Math.floor(n*46/s)*310+200)%s;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const X=i*s-o+s,Y=j*s-v+s;if(X<w&&X+s>0&&Y<h&&Y+s>0)c.drawImage(im,X,Y,s,s)}}body(c,w*.5,y+12,Math.min(1.18,(y+6)/104),1,Math.floor(n*46/2.9)%32)}

/* ── 그리기: 1초에 30번(낮은 품질은 15번) ── */
let lt=0,fade=0;function tick(now){requestAnimationFrame(tick);if(now-lt<(low()?62:31))return;const w=fr?.contentWindow;if(!vis()){try{if(w)w.__off=1}catch(_){}return}lt=now;
 const cv=$('.ptC',cell);if(!cv)return;const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const D=Math.min(2,devicePixelRatio||1),pw=Math.round(W*D),ph=Math.round(H*D);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}const c=cv.getContext('2d'),n=now/1000;TR.a+=(TR.to-TR.a)*.35;c.setTransform(D,0,0,D,0,0);
 if(rest){try{if(w)w.__off=1}catch(_){}camp(c,W,H,H-pad(),n);fade=0}
 else{const y=foot(H);let on=false;try{if(w){size(fr);w.__off=0;w.__pump?.(now);on=live()}}catch(e){console.warn('patrol',e);tries++;drop()}
  fade=on?Math.min(1,fade+.08):0;if(fade<1)walk(c,W,H,y,n);if(on){const g=fr.contentWindow.__cv,d=g.width/fr._w;c.globalAlpha=fade;c.drawImage(g,0,(fr._h/2-y)*d,W*d,Math.min(g.height-(fr._h/2-y)*d,H*d),0,0,W,Math.min(g.height/d-(fr._h/2-y),H));c.globalAlpha=1}}
 if(TR.a>.01){c.fillStyle=`rgba(6,4,10,${TR.a})`;c.fillRect(0,0,W,H)}
 if(now-pt>500){pt=now;paint()}}
let pt=0,who='';requestAnimationFrame(tick);
/* 어두워진 사이에 장면을 바꿈 */
function scene(to){if(sw||rest===to)return;sw=1;TR.to=1;setTimeout(()=>{rest=to;CA.out=0;CA.t0=performance.now()/1000+.1;TR.to=0;paint();if(!to)prep();setTimeout(()=>sw=0,350)},430)}
function leave(){if(rest!==1||CA.out)return;CA.out=performance.now()/1000;setTimeout(()=>scene(0),1500)}

/* ── 본부 요원 칸 ── */
function paint(){if(!cell?.isConnected)return;const s=sec(),full=s>=CAP;cell.querySelectorAll('[data-n]').forEach(e=>{const v=amt(+e.dataset.n,s),t=fmt(v);if(e.textContent!==t)e.textContent=t;e.parentNode.classList.toggle('z',!v)});const T=$('.ptT b',cell),h=hm(s);if(T.textContent!==h)T.textContent=h;$('.ptT',cell).classList.toggle('full',full);const b=$('.ptP',cell);b.firstChild.style.width=s/CAP*100+'%';b.classList.toggle('full',full);cell.classList.toggle('ful',full);
 const go=$('.ptGo',cell),ad=$('.ptAd',cell);go.disabled=busy||!B||s<600;ad.disabled=busy||!B||B.used>=1;$('.ptN small',cell).textContent=rest?'쉼터 대기':STAGES[stage()].name;if(full&&!rest&&!sw&&!CA.out&&hold==null)scene(1)}
function build(){if(mode!=='menu')return;const h=$('#panel .hqRedesign'),ag=h&&$('.hqAgent',h);if(!ag||ag.classList.contains('ptA'))return;const nm=$('.hqAgentInfo>b',ag)?.textContent||'',swp=$('.hqSwap',ag);h.classList.add('ptH');h.querySelectorAll('.hqCards .hqProgress').forEach(e=>e.remove());ag.classList.add('ptA');
 ag.innerHTML=`<canvas class="ptC" aria-hidden="true"></canvas><div class="ptS"></div><div class="ptN"><div><b></b><small></small></div></div><div class="ptB"><div class="ptR">${KS.map((_,k)=>`<span>${ic(k)}<b data-n="${k}">0</b></span>`).join('')}</div><div class="ptL"><div class="ptW">순찰<span class="ptT"><b>00:00</b> / 08:00</span></div><button type="button" class="ptBt ptAd" aria-label="광고 보고 2시간치 받기">${aiuAds1217.adIc()}<span>2시간</span></button><button type="button" class="ptBt ptGo">받기</button></div></div><div class="ptP"><i></i></div>`;
 $('.ptN b',ag).textContent=nm;if(swp){swp.className='ptBt ptSw';$('.ptN',ag).append(swp)}cell=ag;$('.ptGo',ag).onclick=e=>{e.stopPropagation();void take(0)};$('.ptAd',ag).onclick=e=>{e.stopPropagation();void take(1)};
 /* 계정이 바뀌면 앞 계정의 시간을 버리고 새로 받음 */let u='';try{u=(cloudUser?.id||'')+currentCombatServerMode()+cloudReady}catch(_){}const nw=u!==who;if(nw){who=u;B=null}else if(!B)put(aiuAds1217.get());if(!sw&&!CA.out){rest=B&&sec()>=CAP?1:0;CA.t0=-99}paint();void sync(nw);if(B&&!rest)void prep()}
async function take(ad){if(busy)return;busy=true;const s0=sec(),w0=[Number(profile.credits)||0,Number(progression.cores)||0];hold=s0;paint();try{const r=ad?await aiuAds1217.claim('patrol'):await aiuAds1217.patrolTake();
  if(!r){hold=null;return}const it=r===true?Object.fromEntries(KS.map((k,i)=>[k,amt(i,ad?7200:s0)])):r;hold=null;put(aiuAds1217.get());try{sound('reward')}catch(_){}if(cell?.isConnected)fly(KS.map(k=>Number(it[k])||0),w0);if(!ad)leave()}
 finally{hold=null;busy=false;paint()}}
/* 크레딧과 에테르는 재화 칸으로, 부품은 모듈로, 나머지는 연구개발로 날아감 */
function fly(A,w0){const h=cell.closest('.hqRedesign'),wal=$('.hqWallet',h),dock=[...h.querySelectorAll('.hqDock button')],by=n=>dock.find(b=>b.textContent.includes(n))||dock[0];if(!wal||!dock.length)return;const nums=[...wal.querySelectorAll('.metric strong')].slice(0,2),wi=[...wal.querySelectorAll('.metric')].slice(0,2).map((m,i)=>m.querySelector('img,svg')||nums[i]);if(nums.length<2)return;
 const F=document.createElement('canvas');F.className='ptF';document.body.append(F);const W=innerWidth,H=innerHeight,D=Math.min(2,devicePixelRatio||1);F.width=W*D;F.height=H*D;const c=F.getContext('2d');c.scale(D,D);const ct=e=>{const g=e.getBoundingClientRect();return[g.left+g.width/2,g.top+g.height/2]},R=by('연구'),TO=[wi[0],wi[1],by('모듈'),R,R,R],q=TO.map(ct),sp=[...cell.querySelectorAll('.ptR>span')].map(ct),N=[a=>Math.min(20,7+a/300|0),a=>Math.min(4,a),a=>Math.min(6,1+a/8|0),a=>Math.min(3,a),a=>Math.min(3,a),a=>Math.min(3,a)],T=[];
 A.forEach((a,k)=>{if(a)for(let i=0;i<N[k](a);i++){const an=Math.random()*6.28,s=(k?14:26)+Math.random()*(k?26:56);T.push({k,x:sp[k][0],y:sp[k][1],dx:Math.cos(an)*s,dy:Math.sin(an)*s*.7-24,d:i*.02+k*.05,z:26+Math.random()*9})}});const t0=performance.now(),nk=T.filter(o=>o.k<2).length||1;
 (function go(){const t=(performance.now()-t0)/1000;c.clearRect(0,0,W,H);let on=0,ar=0;if(!cell?.isConnected||mode!=='menu'){F.remove();return}for(const o of T){const u=t-o.d;if(u<0){on=1;continue}const e1=1-(1-Math.min(1,u/.3))**3,v=Math.max(0,Math.min(1,(u-.36)/.46)),g=v*v*(3-2*v);if(v>=1){if(o.k<2)ar++;else if(!o.h){o.h=1;TO[o.k].animate([{transform:'none'},{transform:'scale(1.08)',filter:'brightness(1.5)'},{transform:'none'}],{duration:240})}continue}on=1;const X0=o.x+o.dx*e1,Y0=o.y+o.dy*e1,[tx,ty]=q[o.k],z=o.z*(1-g*.35);if(IC[o.k].naturalWidth)c.drawImage(IC[o.k],X0+(tx-X0)*g-z/2,Y0+(ty-Y0)*g-Math.sin(g*3.14)*30-z/2,z,z)}
  nums.forEach((n,i)=>{n.textContent=fmt(w0[i]+A[i]*ar/nk)});if(on)requestAnimationFrame(go);else{F.remove();nums.forEach((n,i)=>{n.textContent=fmt(i?progression.cores:profile.credits)})}})()}
const m0=menu;menu=function(){const r=m0.apply(this,arguments);try{build()}catch(e){console.warn('patrol',e)}return r};
/* 전투용 창이 따로 열리거나 기억 공간이 작은 기기에서 전투에 들어가면 현장 창을 닫아 둠 */
setInterval(()=>{if(!fr)return;if(aiuZero.on||(mode==='play'&&(navigator.deviceMemory||8)<=4))drop()},1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&vis())void sync(true)});
window.aiuPatrol={sync,drop,get s(){return{rest,sec:sec(),fr:!!fr,live:live(),B,fade,making,tries}},set _b(v){B={...v,at:performance.now()};paint()}};try{build()}catch(_){}
})();
