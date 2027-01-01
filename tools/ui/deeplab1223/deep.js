/* 새 콘텐츠 '제로 섹터' 시안(심층 돌입, 침식 전선, 근원체 요격). 녹화 영상 없이 실제 전투 엔진으로 진행.
   구조
   - 분대(SQ): 조작 요원은 게임의 p 그대로. 동료 둘은 p를 물려받은 객체(o)로 만들어, 위치, 자세, 쿨타임만 따로 가진다.
     동료 차례에 전역 p를 잠깐 o로 바꿔 게임의 tickWeapons를 그대로 부르므로 스킬, 피해, 연출이 전부 실제 것이다.
   - 융합: 분대 안의 무기 조합이 FUSIONS와 맞으면 p.fusions에 넣는다(tickFusions가 발동).
   - 유물 발견, 전투 보급관은 게임 화면(artifactDraft, openFieldShop)을 그대로 연다. */
(()=>{
'use strict';
const A=n=>'deep/'+n,$=(s,r=document)=>r.querySelector(s),pk=a=>a[Math.random()*a.length|0],cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const el=document.createElement('div');el.id='dp';el.className='fs18x';const hud=document.createElement('div');hud.id='dpHud';hud.hidden=true;
const CH=['최초의 블랙아웃','침식의 확산','도시의 종말','현실의 경계'];
/* 전용 연출이 완성된 융합만 */
const FUS=['nf01','nf02','nf03','nf04','nf05','nf06','nf07','nf08','nf09','nf10','nf11','nf12','nf13','nf14','nf31'];
let R=null,SQ=[],PV=false,TK={},view='home',busy=false;
/* 본 게임에서 열렸을 때(HOST)는 보유 요원, 횟수, 침식, 처형자 레벨, 보상을 모두 본 게임과 서버(aiu_zero_*)에서 받음. 시안으로 열면 HOST가 없어 이 파일 안의 값으로 동작 */
const HOST=(()=>{try{return window.parent!==window&&window.parent.aiuZeroHost||null}catch(_){return null}})();
let ZT=null,RUN=null,NR=null;const own=i=>!HOST||HOST.owned.includes(AGENTS[i].id),ownL=()=>AGENTS.map((_,i)=>i).filter(own),unl=c=>!HOST||c*5<=HOST.unlocked,idx=id=>AGENTS.findIndex(a=>a.id===id),aid=i=>AGENTS[i].id;
/* 서버 상태를 화면 값으로 */
function applyZ(z){if(!z||!z.left)return;ZT=z;Object.assign(LEFT,z.left);N.lv=z.nem.lv;N.wd=Number(z.nem.wd);N.met=z.nem.met?1:0;const o=H||{sel:null};H={c:z.corr.map(Number),a:Object.fromEntries(Object.entries(z.assign||{}).map(([k,v])=>[k,v.map(idx).filter(i=>i>=0)])),got:Object.fromEntries((z.got||[]).map(n=>[n,1])),sel:o.sel??z.corr.reduce((b,v,i)=>v<100&&v>(b<0?-1:z.corr[b])?i:b,-1)}}
const zerr=e=>{const m=String(e?.message||e||'');return m.includes('Daily limit')?['오늘 횟수를 모두 썼어요','']:m.includes('combat transaction')?['진행 중인 작전이 있어요','']:m.includes('locked')?['아직 열리지 않은 챕터','']:['연결을 확인해 주세요','']};
let zb=0;const spin=on=>{document.querySelector('.dpSp')?.remove();if(on){const d=document.createElement('div');d.className='dpSp';d.innerHTML='<i></i>';document.body.append(d)}};
/* 출격 승인. 실패하면 이유를 알리고 그 화면에 그대로 있음 */
async function zbegin(kind,arg){NR=null;RUN=null;if(!HOST)return true;if(zb)return false;zb=1;spin(1);try{const z=await HOST.begin(kind,arg);applyZ(z);RUN={id:z.run,kind};return true}catch(e){banner(...zerr(e),'#ff9aa4');return false}finally{zb=0;spin(0)}}
/* 결과 정산. 연결이 끊기면 다시 시도할 수 있고, 결과는 본 게임이 보관했다가 다음에 다시 보냄 */
function zfinish(pay,local,cb){if(NR)pay.nem=NR;NR=null;if(!HOST){cb(local);return}const run=RUN;RUN=null;if(!run){cb([]);return}spin(1);
 const go=async()=>{try{const z=await HOST.finish(run.id,pay);spin(0);applyZ(z);cb(ls(z.rewards||{}))}catch(e){spin(0);if(e?.final){cb([]);banner('정산할 수 없는 기록','','#ff9aa4');return}
  const d=document.createElement('div');d.className='dpPs';d.innerHTML='<div class="bxo"><h2>연결이 불안정합니다</h2><div class="two"><div class="btn" data-x="1">나중에</div><div class="btn pri" data-x="2">다시 시도</div></div></div>';document.body.append(d);d.onclick=ev=>{const x=ev.target.dataset.x;if(!x)return;d.remove();if(x==='2'){spin(1);void go()}else cb([],1)}}};void go()}
async function zsync(){if(!HOST)return;try{applyZ(await HOST.status());if(view==='home')homePaint();if(view==='hold')holdScreen()}catch(_){}}
const sendA=()=>{if(HOST)HOST.assign(Object.fromEntries(Object.entries(H.a).map(([k,v])=>[k,v.map(aid)]))).then(z=>{if(view==='hold'){const s=H.sel;applyZ(z);H.sel=s;holdPaint()}}).catch(e=>{banner(...zerr(e),'#ff9aa4');void zsync()})};
/* 고급 연구 레벨(서버 research): 0 피해, 1 처형자, 2 받는 피해, 3 격전 시간, 4 하강 피해 */const ZR=i=>Math.max(0,Math.min(10,Number(ZT?.research?.[i])||0));
const orig={};
const trait=i=>TRAIT_MAP[AGENTS[i].id]||[];
const fusOf=T=>{const w=T.filter(x=>x!=null).map(i=>AGENTS[i].weapon);return FUS.filter(k=>w.includes(FUSIONS[k].a)&&w.includes(FUSIONS[k].b))};
const partner=(i,used=[])=>{const w=AGENTS[i].weapon;for(const k of FUS){const f=FUSIONS[k],o=f.a===w?f.b:f.b===w?f.a:null;if(!o)continue;const j=AGENTS.findIndex(a=>a.weapon===o);if(j>=0&&!used.includes(j))return j}return -1};
const wic=w=>{const a=AGENTS.find(a=>a.weapon===w);return (a&&typeof AGENT_ICONS!=='undefined'&&AGENT_ICONS[a.id])||WEAPON_ICONS[w]||''};
const glyph=id=>{const f=FUSIONS[id];return f?`<span class="gy two"><img alt="" src="${wic(f.a)}"><img alt="" src="${wic(f.b)}"></span>`:`<span class="gy"><img alt="" src="${wic(id)}"></span>`};
const face=(i,c='')=>`<div class="fc ${c}" data-i="${i}" style="background-image:url(${A('p'+i+'.webp')})"><b>${AGENTS[i].name}</b></div>`;
const snd=(k,v)=>{try{sound(k,v)}catch(_){}};

/* ───── 엔진 연결 ───── */
const imgs={};const sheet=i=>{const r=agentSpriteRows.get(AGENTS[i].id);return imgs[r]||(imgs[r]=Object.assign(new Image(),{src:'fx/r122/a'+String(r).padStart(2,'0')+'.webp'}))};
/* 큰 시트에서 한 칸씩 잘라 그리면 그릴 때마다 시트 전체 크기로 계산되어(크롬은 한 장에 64MB가 넘으면 그 자리에서 강제로 그림) 마리 수만큼 끊김.
   그래서 화면에 나올 가장 큰 크기(q배)로 줄인 뒤 칸마다 따로 떼어 두고 한 장씩 찍음. 뒤에서 만들고, 준비 전에는 원래 그림 */
const CT=new WeakMap();
function bake(im,cw,ch,q){let e=CT.get(im);if(e)return e.p;const w=Math.ceil(cw*q),h=Math.ceil(ch*q);CT.set(im,e={l:null});
 return e.p=(async()=>{try{await im.decode()}catch(_){}if(!im.naturalWidth){CT.delete(im);return}const n=Math.round(im.naturalWidth/cw),m=Math.round(im.naturalHeight/ch),o={resizeWidth:n*w,resizeHeight:m*h,resizeQuality:'high'};
  try{let b;try{b=await createImageBitmap(await(await fetch(im.src)).blob(),o)}catch(_){b=await createImageBitmap(im,o)}
   const l=[];for(let j=0;j<m;j++){l.push(...await Promise.all(Array.from({length:n},(_,i)=>createImageBitmap(b,i*w,j*h,w,h))))}b.close();e.l=l}catch(x){console.warn('시트 준비',x)}})()}
function cut(c,im,cw,ch,cols,f,x,y,w,h){const b=CT.get(im)?.l?.[f];c.imageSmoothingEnabled=true;c.imageSmoothingQuality=b?'low':'medium';if(b)c.drawImage(b,x,y,w,h);else c.drawImage(im,f%cols*cw,Math.floor(f/cols)*ch,cw,ch,x,y,w,h)}
function hero(c,r,s){const im=sheet(agentIndex);if(!im.complete||!im.naturalWidth)return false;const d=Math.abs(s.dirY)>.8,f=s.walk<.12?64+Math.floor(time*4)%8:!d?Math.floor(s.phase*32):(s.dirY<0?32:48)+Math.floor(s.phase*16),u=fieldActorScale*126/99;
 c.save();c.translate(p.x,p.y+15);c.scale(s.face*u,u);cut(c,im,216,180,8,f,-72,-110,144,120);c.restore();return true}
function as(m,f){const sp=p,si=agentIndex;p=m.o;agentIndex=m.i;try{return f()}finally{p=sp;agentIndex=si}}
const KEEP=new Set(['x','y','weapons','cooldowns','flameStream']);
function sync(m){for(const k of Object.keys(m.o))if(!KEEP.has(k)){p[k]=m.o[k];delete m.o[k]}}
function mateCast(m,dt){const rq=rifleQueue.splice(0),sz=skillZones.splice(0),ro=rifleOwner;
 as(m,()=>{rifleOwner=p;let near=null,b=p.range;for(const e of enemies){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<b&&onScreen(e)){b=d;near=e}}if(near)prepareOperative(near);tickWeapons(dt,near)});
 rifleQueue.unshift(...rq);skillZones.unshift(...sz);rifleOwner=ro;sync(m)}
const wlv=l=>l<=2?3:l===3?4:l===4?6:8
/* 요원별 기본 스킬 단계 LV[i]={l,b}: 2 기본, 3 강화(융합 조건), 4 갈래, 5 진화. 숫자를 주면 셋 모두 그 단계로 맞춤.
   하강에서는 여기에 주워서 끼운 스킬 EX[i]=[{w,t,b}...]이 더해짐(t 1~4 = 단계 2~5) */
let LV={},EX={};
const defW=(w,all)=>{for(const k of FUS){const F=FUSIONS[k];if(F.a===w&&all.includes(F.b))return F.ta;if(F.b===w&&all.includes(F.a))return F.tb}return 0};
const defB=i=>defW(AGENTS[i].weapon,SQ.map(m=>AGENTS[m.i].weapon));
/* 분대가 쓰는 스킬 전부 */
const skAll=()=>SQ.flatMap(m=>[{i:m.i,w:AGENTS[m.i].weapon,l:LV[m.i].l,o:LV[m.i],own:1},...(EX[m.i]||[]).filter(Boolean).map(q=>({i:m.i,w:q.w,l:q.t+1,o:q}))]);
/* 둘 다 강화 이상이면 융합. 단계 높은 것부터 최대 2개 */
const fuOpen=()=>{const L={};for(const q of skAll())L[q.w]=q.l;return FUS.filter(k=>L[FUSIONS[k].a]>=3&&L[FUSIONS[k].b]>=3).map(k=>[k,Math.min(L[FUSIONS[k].a],L[FUSIONS[k].b])]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])};
function setWeapons(){const A_=skAll();for(const m of SQ){const w={};for(const q of A_)if(q.i===m.i)w[q.w]=wlv(q.l);if(m.o)m.o.weapons=w;else p.weapons=w}}
function arm(lv){if(lv){LV={};EX={};for(const m of SQ)LV[m.i]={l:lv,b:null}}
 const A_=skAll(),W_=A_.map(q=>q.w),lo={};p.traitsChosen={};p.evolved={};for(const q of A_){lo[q.w]=q.l;if(q.l>=4)p.traitsChosen[q.w]=q.o.b??=defW(q.w,W_);if(q.l>=5)p.evolved[q.w]=true}
 setWeapons();const cd=p.cooldowns||{};p.fusions={};p.fusionMods={};p.fusionInherited={};TK.g=TK.g||{};
 fuOpen().forEach((k,n)=>{const F=FUSIONS[k];p.fusions[k]=Math.min(5,lo[F.a],lo[F.b]);p.fusionMods[k]={};p.fusionInherited[k]={damage:1.2,range:1.1,cool:.9,extra:1,duration:1,pull:0,branches:[F.ta,F.tb]};cd[k]??=.6+n*1.3;TK.g[k]??=.35});
 p.cooldowns=cd;A_.forEach((q,n)=>{const m=SQ.find(x=>x.i===q.i);(m.o||p).cooldowns[q.w]??=.3+(q.own?0:.5+n*.23);p.cooldowns[q.w]??=.3})}
function formation(T,lead=0){SQ=T.filter(x=>x!=null).map((i,n)=>({i,n}));agentIndex=SQ[lead].i;SQ.forEach((m,n)=>{if(n===lead)return;const o=Object.create(p);o.x=p.x+(n%2?-52:52);o.y=p.y-14;o.cooldowns={[AGENTS[m.i].weapon]:.5+n*.45};o.weapons={};m.o=o;sheet(m.i)});sheet(agentIndex)}
function leadOf(){return SQ.find(m=>!m.o)}
/* 교대: 준비가 됐으면(5초) 들어오는 요원이 바로 강한 한 방(연계) */
let BQ=[];
function swap(n){const m=SQ[n],l=leadOf();if(!m||m===l||mode!=='play')return;const w=AGENTS[m.i].weapon,lw=AGENTS[l.i].weapon,o=Object.create(p);o.x=m.o.x;o.y=m.o.y;const mc={...m.o.cooldowns};o.cooldowns={...p.cooldowns,[lw]:Math.max(.3,p.cooldowns[lw]||0)};for(const k in m.o.weapons)if(Number.isFinite(mc[k]))p.cooldowns[k]=mc[k];
 burst(p.x,p.y,AGENTS[m.i].color,18,190);burst(o.x,o.y,AGENTS[l.i].color,10,130);const ready=time>=(m.sw||0);l.o=o;delete m.o;agentIndex=m.i;l.sw=time+5;m.sw=1e9;setWeapons();
 if(ready){BQ.push({k:w,mul:2.4,at:time});say(WEAPONS[w].name,AGENTS[m.i].color,'연계')}else p.cooldowns[w]=Math.min(p.cooldowns[w]||0,.6);snd('shield',.6);paintHud(true)}
function say(t,c,s=''){hud.querySelector('.say')?.remove();const d=document.createElement('div');d.className='say';d.style.setProperty('--c',c);d.innerHTML=(s?`<small>${s}</small>`:'')+`<b>${t}</b>`;hud.append(d);setTimeout(()=>d.remove(),1100)}
/* 융합 필살: 게이지가 차면 아이콘을 눌러 발동. 잠깐 멈추고 두 요원 컷인, 이어서 그 융합이 세 번 강하게 나감 */
function ult(k){if(mode!=='play'||!TK.g||(TK.g[k]||0)<1||!p.fusions[k])return;TK.g[k]=0;const F=FUSIONS[k],ia=AGENTS.findIndex(a=>a.weapon===F.a),ib=AGENTS.findIndex(a=>a.weapon===F.b);halt();TK.cut=1;snd('awaken',.9);
 const d=document.createElement('div');d.className='dpCut';d.style.setProperty('--c',F.color);d.innerHTML=`<div class="bd"><span class="a" style="background-image:url(${A('p'+ia+'.webp')})"></span><span class="b" style="background-image:url(${A('p'+ib+'.webp')})"></span></div><b>${F.name}</b>`;document.body.append(d);
 setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),260);TK.cut=0;if(mode==='deep'&&!hud.hidden&&!$('.dpPs',document)){mode='play';last=performance.now();for(let i=0;i<3;i++)BQ.push({k,mul:2.6,at:time+i*.32});shake=10}},620)}
function followers(dt){const l=leadOf();if(!l)return;const s=operativePose(),f=s.walkFace||1;let k=0;for(const m of SQ){if(!m.o)continue;const o=m.o,tx=p.x+(k?f*-14+48:-f*50),ty=p.y+(k?30:-26),tx2=k?p.x-f*20+(f>0?-44:44):tx;k++;
  const dx=(k===2?tx2:tx)-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d>420){o.x+=dx;o.y+=dy}m.go=m.go?d>5:d>26;if(m.go){const v=Math.min(d/dt,Math.min(330,90+d*3.2));o.x+=dx/d*v*dt;o.y+=dy/d*v*dt}as(m,()=>settleOperativeStep());sync(m)}}
function clearField(){enemies.length=0;gems.length=0;hazards.length=0;chests.length=0;boss=null;finalKilled=false;bossMarks.length=0;try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{p.breakables=[];p.nextBreakable=1e9}catch(_){}p.wave=null;p.field&&(p.field.officer=null)}
async function deploy(T,stage,df=0){operationMode='rush';stageIndex=stage;diffIndex=df;agentIndex=T[0];progression.selectedAgent=AGENTS[agentIndex].id;visual.autoLevel=false;visual.autoZoom=true;mode='setup';panel.hidden=true;await start();panel.hidden=true;p.next=1e12;p.nextFieldDrop=1e12;p.nextEliteChest=1e12;p.artifacts=[];clearField();time=70;await zload();await mapReady();cameraZoom=cameraTarget();await Promise.all(T.map(i=>bake(sheet(i),216,180,.75)));formation(T);hudKey=''}
function toStage(s){stageIndex=s;void zload();clearField();p.x=p.y=0;void mapReady();for(const m of SQ)if(m.o){m.o.x=p.x-50;m.o.y=p.y-20}}
function pvStage(on){document.body.classList.toggle('dpPv',on);PV=on;try{resize()}catch(_){}}

/* ───── 제로 섹터 전용 몬스터 12종 ─────
   fx/zero/zNN.webp = 부위별 그림을 관절 뼈대로 움직여 구운 시트(tools/ui/zero1224/rig.py). 8칸 x 4줄: 0~15 걷기, 16~23 대기, 24~31 공격.
   걷기 프레임은 실제로 움직인 거리로 넘긴다. ZM=[칸 크기, 키, 바닥, 중심, 원본 1px의 칸 비율], ZH=키(반지름의 배수), ZS=한 걸음 주기 거리(0이면 떠다님) */
const ZM=[[256,0.6547,0.9554,0.5307,0.001653],[256,0.6767,0.9844,0.3906,0.000987],[256,0.607,0.9866,0.4407,0.001386],[256,0.8179,0.9844,0.4239,0.0013],[256,0.9505,0.9883,0.4194,0.002031],[256,0.6829,0.9475,0.548,0.000976],[384,0.766,0.9885,0.4787,0.001128],[384,0.4821,0.9921,0.5198,0.000881],[384,0.7673,0.9886,0.5258,0.001605],[384,0.8831,0.9896,0.469,0.001334],[384,0.5833,0.991,0.5403,0.001109],[384,0.7449,0.9896,0.386,0.000933]];
const ZH=[4.9,5.5,3.7,5,3.2,6,4.8,3.1,4,3.9,3.2,4],ZS=[227,293,135,0,210,0,250,180,144,0,234,0],ZL=[0,0,0,5,0,20,0,0,0,10,0,10];
let ZV=k=>k;/* 부위 파괴 등으로 그림을 바꿀 때 */
const zI={},zimg=k=>zI[k]||(zI[k]=Object.assign(new Image(),{src:'fx/zero/z'+String(k).padStart(2,'0')+'.webp'})),zS=new WeakMap();
/* 종류: 질주형 사냥개, 중장형 거구, 방호형 망령, 기습형 비행체, 일반형 추적자와 거미(섹터마다 비율이 바뀜), 정예 기사와 지네, 챕터별 근원체 */
const zkind=e=>{const n=Math.max(0,sectorPacks[stageIndex].indexOf(e.species)),o=stageIndex%2;return e.type==='boss'||e.type==='final'?8+(stageIndex/5|0):e.type==='elite'?(n===1?7:6):e.type==='tank'?4:e.type==='runner'?0:e.type==='ward'?3:e.type==='shade'?5:n===0?1+o:n===1?2-o:3};
function zload(){const l=[0,1,2,3,4,5,6,7,8+(stageIndex/5|0)];return Promise.all(l.map(k=>bake(zimg(k),ZM[k][0],ZM[k][0],k>7?1:.62)))}
function zpaint(c,k,f,r,lift=0){let im=zimg(ZV(k));if(!im.naturalWidth)im=zimg(k);if(!im.complete||!im.naturalWidth)return false;const[q,h,fl,cx]=ZM[k],d=r*ZH[k]/h;cut(c,im,q,q,8,f,-cx*d,-fl*d-lift,d,d);return true}
function zframe(e,k,z){
 const b=e.type==='boss';let near=1e9;for(const m of SQ){const o=m.o||p;near=Math.min(near,Math.hypot(o.x-e.x,o.y-e.y))}
 if(b){if((e.castUntil||0)>time&&z.ce!==e.castUntil){z.ce=e.castUntil;z.cs=time}
  if(z.ce!=null){if(time<z.ce)return 24+Math.min(3,Math.floor((time-z.cs)/Math.max(.2,z.ce-z.cs)*6));if(time<z.ce+.48)return 28+Math.min(3,Math.floor((time-z.ce)/.12))}
  else if(e.dm&&time%3.2>2.4)return 24+Math.min(7,Math.floor((time%3.2-2.4)*10))}
 else{if(near<e.r+(e.type==='elite'?52:26)&&time>(z.at??-9)+1.05&&!(e.lockUntil>time))z.at=time;const a=time-(z.at??-9);if(a>=0&&a<.6)return 24+Math.floor(a/.075)}
 if(!ZS[k])return Math.floor((time*(k===5?1.5:.62)+z.sd)*16)%16;
 return z.mv>.12?Math.floor(z.ph*16)%16:16+Math.floor((time*.8+z.sd)*8)%8}
function zbody(c,e){
 if(e.obk){drawOb(c,e);return true}
 const k=zkind(e),s=creaturePose(e,originForm(e)),r=e.r*(e.artifactGuard?1.15:1),b=k>7;let z=zS.get(e);if(!z)zS.set(e,z={x:e.x,y:e.y,ph:Math.random(),sd:Math.random(),mv:0,t:time});
 const dt=time-z.t;if(dt>0){const q=Math.hypot(e.x-z.x,e.y-z.y);if(q<90){const per=ZS[k]*ZM[k][4]*r*ZH[k]/ZM[k][1]||1;z.ph=(z.ph+Math.min(q/per,dt*(b?1.4:2.3)))%1;z.mv+=((q/dt>7?1:0)-z.mv)*Math.min(1,dt*9)}z.x=e.x;z.y=e.y;z.t=time}
 const f=zframe(e,k,z),hit=motionClamp((e.flash||0)/.13),gy=e.y+r*(b?.92:.77),fly=ZL[k]?(ZL[k]*(b?1.6:1)):0,w=r*ZH[k]*(ZM[k][1]<.62?.62:.4);
 fieldShadow(c,e.x,gy,w,w*.26,fly?.5:.8);
 c.save();c.translate(e.x+(e.hitX||0)*r*.2*hit,gy-(e.gLift||0)+(e.hitY||0)*r*.14*hit);c.scale(s.face,1-hit*.03);c.rotate(-.035*hit);zpaint(c,k,f,r,fly);
 if(hit>.38){c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,hit*1.2);zpaint(c,k,f,r,fly)}c.restore();if(e===boss&&X.deb.length)debris(c);return true}


/* ───── 전장 물건(map/z/o0~7): 0 계약 제단 1 닫힌 상자 2 열린 상자 3 관문 4 샘 5 처형검 6 침식 오벨리스크 7 부서진 오벨리스크 ───── */
const OZ=[[287,325],[269,245],[266,282],[288,288],[270,277],[260,365],[212,353],[225,321]],OH=[92,58,58,118,84,96,122,104],oI=[],oimg=k=>oI[k]||(oI[k]=Object.assign(new Image(),{src:'map/z/o'+k+'.webp'}));let FO=[];
const eo=u=>1-Math.pow(1-cl(u,0,1),3);
function putObj(k,x,y,o={}){const q={k,x,y,t:time,...o};oimg(k);if(k===1)oimg(2);if(k===6)oimg(7);FO.push(q);return q}
function drawObj(q){const c=ctx,a=time-q.t,im=oimg(q.k);if(a<0||!im.naturalWidth)return;const L=q.life?cl((q.life-a)/.35,0,1):1;if(L<=0)return;const h=OH[q.k],w=h*OZ[q.k][0]/OZ[q.k][1];let dy=0,sx=1,sy=1,al=L;
 if(q.drop){const u=a/.34;if(u<1){dy=-260*(1-u*u);sy=1.12;sx=.92}else{const v=cl((a-.34)/.22,0,1),b=Math.sin(v*Math.PI)*(1-v*.3);sy=1-.2*b;sx=1+.14*b;if(!q.l){q.l=1;shake=Math.max(shake,6);burst(q.x,q.y,'#cfc4e6',18,190);snd('chest')}}}
 else if(q.k===3){const u=eo(a/.45);sx=.3+.7*u;sy=u;al*=u}else{al*=cl(a/.4,0,1);dy=(1-eo(a/.4))*14}
 fieldShadow(c,q.x,q.y,w*.62*sx,w*.18,.8*al);c.save();c.globalAlpha*=al;c.translate(q.x,q.y+dy);c.scale(sx,sy);c.imageSmoothingQuality='medium';c.drawImage(im,-w/2,-h*.94,w,h);
 if(q.k===6||q.k===3||q.k===2){c.globalCompositeOperation='lighter';c.globalAlpha*=.16+.12*Math.sin(time*4);c.drawImage(im,-w/2,-h*.94,w,h)}c.restore()}

/* ───── 부위 파괴(근원체 공통): 누른 부위에 피해가 쌓임. 0=공격 부위(장판 절반), 1=보상 부위(보상 1.5배) ───── */
const X={brk:0,foc:0,ph:[1,1],slow:0,deb:[],lh:0},PT=[['뿔','꼬리'],['뼈 칼날','고리'],['등판','꼬리'],['팔','고리']],bch=()=>stageIndex/5|0,PB=()=>X.brk&2?1.5:1,PC=()=>(X.brk&1)+(X.brk>>1&1);
const fb=document.createElement('div');fb.id='fnB';ZV=k=>k>7&&X.brk?k+'_'+X.brk:k;
function partInit(){Object.assign(X,{brk:0,foc:0,ph:[1,1],slow:0,deb:[],lh:0});const c=bch();[1,2,3].forEach(i=>bake(zimg((8+c)+'_'+i),384,384,1));fb.innerHTML=`<div class="pts">${PT[c].map((n,i)=>`<div data-pt="${i}"><img alt="" src="${A('d_'+c+'_'+i+'.webp')}"><span><b>${n}</b><em>${i?'보상 1.5배':'공격 절반'}</em><i><u></u></i></span></div>`).join('')}</div>`;partHud()}
function partHud(){fb.querySelectorAll('[data-pt]').forEach((d,i)=>{const b=X.brk>>i&1;d.className=b?'bk1':X.foc===i?'on':'';$('u',d).style.transform=`scaleX(${X.ph[i]})`;if(b)$('em',d).textContent='파괴'})}
function partTick(o){if(!boss||!boss.dp)return;if(!X.lh)X.lh=boss.hp;const d=Math.max(0,X.lh-boss.hp);X.lh=boss.hp;let f=X.foc;if(X.brk>>f&1)f=X.foc=1-f;
 if(d&&!(X.brk>>f&1)&&boss.hp>0){X.ph[f]=Math.max(0,X.ph[f]-d/(o.bossHp*[.26,.22][f]));if(X.ph[f]<=0)partBreak(f)}
 if(X.brk&1)for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];if(h.owner===boss&&!h.fc){h.fc=1;if(Math.random()<.5)hazards.splice(i,1)}}partHud()}
function partBreak(i){const c=bch();X.brk|=1<<i;snd('awaken');shake=16;boss.castUntil=time;boss.weakUntil=time+4;hazards.length=0;banner(PT[c][i]+' 파괴','PART BREAK','#e3ccff');
 const im=new Image();im.src=A('d_'+c+'_'+i+'.webp');const s=boss.x>p.x?1:-1,n=c===1&&!i?6:1,H=[[150,96],[120,150],[110,70],[120,160]][c][i],w=[[104,92],[78,64],[150,150],[34,92]][c][i];
 for(let k=0;k<n;k++)X.deb.push({im,x:boss.x+(n>1?s*(20+k*6):0),y:boss.y-H+k*14,g:boss.y+18+Math.random()*26,vx:s*(60+Math.random()*150),vy:-170-Math.random()*150,a:n>1?Math.random()*6:0,va:(Math.random()-.5)*(n>1?13:7),w,t:time});burst(boss.x,boss.y-H*.7,'#d9b8ff',46,330);X.slow=.55;X.hp=p.hp}
function debris(c){for(let i=X.deb.length-1;i>=0;i--){const q=X.deb[i],a=time-q.t,dt=Math.min(.05,time-(q.l??time));q.l=time;if(a>5){X.deb.splice(i,1);continue}if(q.y<q.g||q.vy<0){q.vy+=620*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.va*dt}if(!q.im.naturalWidth)continue;c.save();c.globalAlpha=Math.min(1,(5-a)*1.2);c.translate(q.x,q.y);c.rotate(q.a);const h=q.w*q.im.naturalHeight/q.im.naturalWidth;c.drawImage(q.im,-q.w/2,-h/2,q.w,h);c.restore()}}

/* ───── 침식 계약(심층 돌입): 층마다 한 번, 불리한 조건을 걸고 보상 배율을 올림. 계약이 있으면 실패 때 전부 잃음 ───── */
const PACT={swarm:['증식','적 증가',.5,'g0.webp'],rush:['질주','적 이동 속도 증가',.6,'g5.webp'],blood:['출혈','체력 절반',.8,'med.webp'],dark:['암전','시야 축소',.6,'d_disk.webp'],bomb:['자폭','적이 죽으면 폭발',1,'g2.webp'],elite:['난입','정예 2마리 추가',1.2,'g7.webp']};
let KQ=[];const on=k=>!!(R&&R.on&&R.on.includes(k)),flat=k=>k==='prisms'||k==='moduleTickets',mulL=l=>l.map(([k,v])=>[k,flat(k)?v:v*(R?R.mul:1)]);
const pactOk=()=>R.n>0&&R.n<6&&R.pc!==R.n&&R.on.length<6;
function pact(){view='pact';if(R.po?.n!==R.n)R.po={n:R.n,l:Object.keys(PACT).filter(k=>!R.on.includes(k)).sort(()=>Math.random()-.5).slice(0,3)};
 screen(`<div class="hd ct pk"><img class="alI" alt="" src="${A('o0.webp')}"><h1>침식 계약</h1><div class="ml">×${R.mul.toFixed(1)}</div></div><div class="ds tr">${R.po.l.map((k,n)=>`<div class="dr ${n%2?'L':'R'}" data-pc="${k}" style="--c:#ff7d8f;animation-delay:${n*.09}s"><div class="cd"></div><div class="gl"></div><img alt="" src="${A(PACT[k][3])}"><div class="tx"><b>${PACT[k][0]}</b><span>${PACT[k][1]}</span></div><em class="e">+${PACT[k][2]}</em></div>`).join('')}</div><div class="pf">실패하면 모은 보상 전부 잃음</div><div class="bgo"><div class="btn" data-pc="back">돌아가기</div></div>`,'dsn')}
function pactGo(k){if(view!=='pact')return;view='wait';if(k==='back'){wipe(doors);return}R.on.push(k);R.px.push([R.n,k]);R.mul+=PACT[k][2];R.pc=R.n;if(k==='blood'){p.maxHp=Math.round(p.maxHp/2);p.hp=Math.min(p.hp,p.maxHp)}snd('awaken');banner(PACT[k][0],'×'+R.mul.toFixed(1),'#ff9aa8');setTimeout(()=>wipe(doors),700)}
/* 계약이 전투에 미치는 영향 */
function pactMod(b){if(!R)return b;const o={...b};if(on('swarm')){o.gap=(o.gap||.42)*.58;o.cap=Math.round((o.cap||46)*1.35);if(o.need)o.need=Math.round(o.need*1.5)}if(on('rush'))o.spd=(o.spd||1)*1.45;const t0=o.onTick;let md=0;
 o.onTick=dt=>{if(on('elite')&&!md&&time-TK.t0>1){md=1;for(let i=0;i<2;i++){const e=addEnemy({type:'elite',angle:i*3.1+.6,radius:250});if(e){e.hp=e.maxHp*=.6;e.keep=1}}}if(on('bomb')){for(const e of KQ)if(hazards.length<14)hazard(e.x,e.y,46,.85,9)}KQ=[];t0&&t0(dt)};return o}

/* ───── 숙적(제로 섹터 공통): 전투 중 난입. 놓치거나 지면 레벨과 현상금이 오르고 입힌 상처는 일부 남음 ───── */
const N=(()=>{if(HOST)return{lv:1,wd:1};try{return JSON.parse(localStorage.getItem('dp-nem')||'null')||{lv:1,wd:1}}catch(_){return{lv:1,wd:1}}})(),nSave=()=>{if(HOST)return;try{localStorage.setItem('dp-nem',JSON.stringify({lv:N.lv,wd:N.wd,met:N.met}))}catch(_){}};
const BNT=l=>[['credits',2500*l],['alloy',3*l],['residualCore',5*l],...(l>=3?[['moduleTickets',l-2]]:[])];
const nemStat=(e,S,x,y)=>{e.species=sectorPacks[stageIndex][0];e.x=x;e.y=y;e.nem=1;e.r=17*(1.12+.09*Math.min(N.lv,6));e.maxHp=e.maxHp*(S.k||2.2)*(.8+.3*N.lv);e.hp=e.maxHp*Math.min(1,N.wd+.35);e.shield=e.maxShield=0;e.armor=0;e.speed=60+N.lv*6;e.contactScale=(e.contactScale||1)*(1.2+.25*N.lv)};
function nemWin(S,e){S.end='win';NR={r:'win',wd:0};S.lv=N.lv;S.l=BNT(N.lv);N.lv=1;N.wd=1;nSave();fb.innerHTML='';TK.mk=null;shake=16;snd('reward');banner('처형자 격파','현상금 획득','#ffd36b');putObj(1,e.x,e.y,{drop:1,open:.55,life:4})}
function nemRun(S,e){S.end='run';N.wd=e.hp/e.maxHp;NR={r:'run',wd:N.wd};N.lv=Math.min(10,N.lv+1);nSave();fb.innerHTML='';TK.mk=null;burst(e.x,e.y,'#c79bff',50,300);const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1);banner('처형자 놓침','LV '+Math.max(1,N.lv-1)+' → '+N.lv,'#ff9aa4')}
function nemTick(o,dt){const S=o.nem;if(S.end)return;const T=time-TK.t0;
 if(!S.sw&&T>2.2){S.sw=1;const a=Math.random()*6.28;S.x=p.x+Math.cos(a)*120;S.y=p.y+Math.sin(a)*90-20;S.ob=putObj(5,S.x,S.y,{drop:1});banner('처형자 접근','WARNING','#ffb45e')}
 if(S.sw&&!S.e&&T>4){const e=addEnemy({type:'elite',angle:0,radius:200});if(!e)return;S.e=e;S.ob.life=time-S.ob.t+.35;nemStat(e,S,S.x,S.y);S.lim=time+32.2;N.met=1;nSave();nemCut();return}
 const e=S.e;if(!e)return;const u=$('.nmb u',fb);if(u)u.style.transform=`scaleX(${cl(e.hp/e.maxHp,0,1)})`;const tm=$('.nmb s',fb);if(tm)tm.textContent=Math.max(0,Math.ceil(S.lim-time));
 if(e.hp<=0){nemWin(S,e);return}
 const dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy);if(D>190){const v=Math.min(380,(D-190)*2.4+80)*dt;e.x+=dx/D*v;e.y+=dy/D*v}
 if(time>(S.sl??S.lim-29)){S.sl=time+Math.max(2,3.6-N.lv*.25);const a=Math.atan2(dy,dx);hazard(e.x+Math.cos(a)*70,e.y+Math.sin(a)*70,64+N.lv*4,1,11+N.lv*3)}
 if(time>S.lim)nemRun(S,e)}
function nemLose(o){const S=o.nem;if(!S||!S.e||S.end)return;S.end='lose';N.wd=Math.max(0,S.e.hp/S.e.maxHp);NR={r:'lose',wd:N.wd};N.lv=Math.min(10,N.lv+2);nSave();N.by=1}
const nemLine=()=>N.by?`<div class="nb2"><span>처형자 LV ${N.lv} 현상금</span>${ls(add({},BNT(N.lv))).map(([k,v])=>`<i><img alt="" src="${A(k+'.webp')}"><b>${v.toLocaleString()}</b></i>`).join('')}</div>`:'';
function nemCut(){halt();TK.cut=1;snd('awaken');const d=document.createElement('div');d.className='nmc';d.innerHTML=`<div class="bd"><img alt="" src="${A('g6.webp')}"></div><small>LV ${N.lv}</small><b>${N.lv>1?'처형자의 귀환':'처형자'}</b>`;document.body.append(d);
 fb.innerHTML=`<div class="nmb"><b>처형자</b><em>LV ${N.lv}</em><s></s><i><u></u></i></div>`;setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),260);TK.cut=0;if(mode==='deep'&&view==='fight'){mode='play';last=performance.now()}},1150)}

/* 게임의 자동 진행(레벨업, 돌발 임무, 습격, 보급관 방문)은 시안 안에서 끔 */
function install(){
 const as0=audioScene;audioScene=function(){return R||view==='fight'?(boss?.hp>0?'boss':combatChapterCue()):as0()};
 loginMenu=function(){};level=function(){};combatLevelReady=()=>false;tickMassiveWave=function(){};tickFieldOfficer=function(){};opgFinalFlee=()=>false;/* 보스를 빨리 깎으면 반에서 달아나는 규칙은 여기선 끔 */captureCombatLocal=function(){};saveCombatCheckpoint=async function(){};massiveWaveActive=()=>false;
 bossSchedule=()=>TK.boss?[TK.bossAt]:[];end=function(){};spawnInterval=()=>TK.gap||1e9;pause=function(){if(!PV&&mode==='play')pauseBox()};
 artifactWeights=function(d){return TK.grade==='elite'?[0,20,50,30]:[15,45,30,10]};openSourceChest=function(){};
 resumeCombatAfterChoice=function(){hide();mode='deep';const f=TK.after;TK.after=null;if(f)f()};
 {/* 목표(오벨리스크, 정예) 곁에 서면 잔챙이보다 목표를 먼저 침 */const st0=screenTarget;screenTarget=function(n){if(R&&view==='fight'&&!TK.boss){let b=175,t=null;for(const e of TK.obs||enemies.filter(e=>e.elite))if(e.hp>0){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<b){b=d;t=e}}if(t&&onScreen(t))return t}return st0(n)}}drawCreatureBody=zbody;const fs=drawFinalSource;drawFinalSource=(e,b)=>b?0:fs(e,b);/* 몸을 흐리는 붉은 안개 끔 */fieldMotion121.creature=(c,e)=>zpaint(c,zkind(e),16,e.r);fieldMotion121.hero=hero;cameraTarget=()=>PV?(W<390?.74:.82):TK.boss?.82:.95;
 const ad=addEnemy;addEnemy=function(o={}){let e=ad(o);/* 저절로 나오는 정예는 한 번에 3마리까지 */if(e&&e.type==='elite'&&!o.type&&TK.hpK&&enemies.filter(x=>x.elite&&!x.obk&&x.hp>0).length>3){enemies.splice(enemies.indexOf(e),1);e=ad({...o,type:'normal'})}if(e&&e.type==='elite')e.species=sectorPacks[stageIndex][(install.n=(install.n||0)+1)%2];if(e&&TK.hpK){e.hp*=TK.hpK;e.maxHp*=TK.hpK;e.shield*=TK.hpK;e.maxShield*=TK.hpK;if(TK.spd&&e.type!=='boss'){e.speed*=TK.spd;e.contactScale=(e.contactScale||1)*TK.con}}return e};
 const pa=paintFieldAgent;paintFieldAgent=function(){const L=SQ.filter(m=>m.o).sort((a,b)=>a.o.y-b.o.y);for(const m of L)if(m.o.y<=p.y)as(m,pa);pa();for(const m of L)if(m.o.y>p.y)as(m,pa);for(const m of L)sync(m)};
 const ma=AIU_MAPX.actors;AIU_MAPX.actors=l=>{ma(l);if(!PV){for(const q of FO)l.push({ob:1,depth:q.y,mxf:()=>drawObj(q)});if(TK.zn)l.push({ob:1,depth:-1e9,mxf:drawZone});if(TK.sg)l.push({ob:1,depth:1e9,mxf:drawStg});if(R?.g)for(const q of GD)l.push({ob:1,depth:q.y,mxf:()=>drawFrag(q)})}};const xk=opgXKill;opgXKill=function(e){KQ.push(e);if(R?.g&&view==='fight')gDrop(e);return xk(e)};
 const sm=settleOperativeStep,u0=update,up=dt=>{if(X.slow>0){X.slow-=dt;const h=p.hp;u0(dt*.32);if(p.hp>0)p.hp=Math.max(p.hp,h)}else u0(dt)};let inUp=false;document.body.append(fb);
 update=function(dt){if(!SQ.length)return up(dt);
  const q=BQ.findIndex(b=>time>=b.at);if(q>=0){const b=BQ.splice(q,1)[0],d=p.damage;p.cooldowns[b.k]=0;p.damage=d*b.mul;try{up(dt)}finally{p.damage=d}}else up(dt);
  if(!PV&&TK.g&&mode==='play'){const kd=kills-(TK.gk??kills);TK.gk=kills;for(const k in p.fusions)TK.g[k]=Math.min(1,(TK.g[k]||0)+dt/20+kd*.008)}if(mode!=='play')return;followers(dt);for(const m of SQ)if(m.o)mateCast(m,dt);TK.tick&&TK.tick(dt);if(R?.g&&view==='fight')gTick(dt)};
 const sk0=skillCooldown;skillCooldown=function(k){return sk0.apply(this,arguments)*(R?.g&&!SQ.some(m=>AGENTS[m.i].weapon===k)&&WEAPONS[k]?1.5:1)};/* 주워 끼운 스킬은 쿨타임 1.5배(요원 기본 스킬이 중심) */
}

/* ───── 전투 화면 표시 ───── */
let hudKey='';
function paintHud(force){if(!p||!SQ.length)return;const k=SQ.map(m=>m.i+(m.o?'':'*')).join()+Object.keys(p.fusions).join()+p.artifacts.map(a=>a.id||a.key).join()+(TK.lv||0);
 if(force||k!==hudKey){hudKey=k;hud.innerHTML=`<div class="top"><div class="r"><span class="nm">${TK.title||''}</span><span class="ct"></span></div><div class="bb"${TK.boss?'':' hidden'}><i></i></div></div>
 <div class="rl">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]||''}">`).join('')}</div><div class="pz" data-a="pause"><i></i><i></i></div>
 <div class="bt"><div class="fz">${Object.keys(p.fusions).map(id=>`<div class="fu" data-f="${id}" style="--c:${FUSIONS[id].color}">${glyph(id,'fusion')}<b>${FUSIONS[id].name}</b><i class="cd"></i></div>`).join('')}</div>
 <div class="hp"><i></i><span></span></div><div class="ag">${SQ.map((m,n)=>`<div class="tg${m.o?'':' on'}" data-s="${n}" style="--c:${AGENTS[m.i].color}"><span class="im" style="background-image:url(${A('p'+m.i+'.webp')})"></span><i class="cd"></i><span class="sk">${glyph(AGENTS[m.i].weapon)}</span></div>`).join('')}</div></div>`}
 const h=$('.hp i',hud);if(!h)return;h.style.transform=`scaleX(${cl(p.hp/p.maxHp,0,1)})`;$('.hp span',hud).textContent=Math.ceil(cl(p.hp,0,1e6))+' / '+Math.round(p.maxHp);$('.ct',hud).textContent=TK.count?TK.count():'';
 if(TK.boss&&boss)$('.bb i',hud).style.transform=`scaleX(${cl(boss.hp/boss.maxHp,0,1)})`;
 hud.querySelectorAll('.tg').forEach((d,n)=>{const m=SQ[n];if(!m)return;const w=AGENTS[m.i].weapon,c=((m.o||p).cooldowns[w]||0)/(m.o?as(m,()=>skillCooldown(w)):skillCooldown(w));if(m.o)sync(m);$('.cd',d).style.setProperty('--k',cl(c,0,1)*100+'%');d.classList.toggle('lk',!!m.o&&time>=(m.sw||0))});
 hud.querySelectorAll('.fu').forEach(d=>{const f=d.dataset.f,g=TK.g?.[f]||0;$('.cd',d).style.setProperty('--k',(1-g)*100+'%');d.classList.toggle('rdy',g>=1)})}
setInterval(()=>{if(!hud.hidden&&mode==='play')try{paintHud()}catch(e){console.warn(e)}},80);
function banner(t,s='',c='#d7bcff'){const b=document.createElement('div');b.className='dpBn';b.style.setProperty('--c',c);b.innerHTML=(s?`<small>${s}</small>`:'')+`<b>${t}</b>`;document.body.append(b);setTimeout(()=>b.remove(),1500)}
function screen(html,cls=''){el.className='fs18x '+cls;el.innerHTML='<div class="wr">'+html+'</div>';el.hidden=false;el.scrollTop=0;hud.hidden=true;fb.innerHTML='';gbOff();document.body.classList.remove('fnDark');window.__dpView=view}
function fight(){pvStage(false);cameraZoom=cameraTarget();el.hidden=true;hud.hidden=false;hudKey='';touch=null;mode='play';last=performance.now();paintHud(true)}
function halt(){mode='deep';touch=null}
function wipe(f){if(busy)return;busy=true;const w=document.createElement('div');w.className='dpWp';document.body.append(w);setTimeout(async()=>{try{await f()}catch(e){console.error(e)}w.classList.add('o');busy=false;setTimeout(()=>w.remove(),320)},260)}
function pauseBox(){if(TK.cut||mode!=='play')return;halt();const d=document.createElement('div');d.className='dpPs';d.innerHTML='<div class="btn pri" data-x="1">작전 계속</div><div class="btn" data-x="2">작전 포기</div>';document.body.append(d);d.onclick=e=>{const x=e.target.dataset.x;if(!x)return;d.remove();if(x==='1'){mode='play';last=performance.now()}else{const q=TK.quit;TK.quit=null;TK.tick=null;if(q)q();else wipe(home)}}}
/* ───── 전투 목표 ─────
   seal  봉인: 오벨리스크를 모두 부숨. 살아 있는 동안 그 자리에서 몬스터가 나옴
   zone  점거: 제단 둘레 안에 서 있어야 게이지가 참
   hold  방어: 정해진 시간 버팀 / 그 외 섬멸, 정예
   cor   봉쇄 전용. 오벨리스크가 살아 있는 만큼 섹터 침식이 차오름. 부술 때마다 내려가고 100%면 함락
   저지  근원체가 대기술을 모을 때 6초 안에 피해를 채우면 끊고 빈틈을 만듦. 못 끊으면 큰 피해 */
const gb=document.createElement('div');gb.id='dpG';gb.hidden=true;document.body.append(gb);
const GN={seal:'오벨리스크 파괴',zone:'제단 점거',hold:'구역 방어',elite:'정예 격파'};
function mkOb(x,y,m){const e=addEnemy({type:'tank',angle:0,radius:220});if(!e)return null;Object.assign(e,{obk:1,x,y,ox:x,oy:y,r:25,speed:0,contactScale:1e-6,armor:0,shield:0,maxShield:0,specialCd:1e9,born:time,sp:time+1.5+Math.random()*2});e.hp=e.maxHp=e.maxHp*m;return e}
function drawOb(c,e){const im=oimg(6);if(!im.naturalWidth)return;const h=OH[6]*1.15,w=h*OZ[6][0]/OZ[6][1],u=eo((time-e.born)/.5),hit=cl((e.flash||0)/.13,0,1),gy=e.oy+20,sx=hit*Math.sin(time*70)*2.4;fieldShadow(c,e.ox,gy,w*.66,w*.2,.85*u);
 c.save();c.translate(e.ox+sx,gy);c.scale(1,u);c.imageSmoothingQuality='medium';c.drawImage(im,-w/2,-h*.94,w,h);c.globalCompositeOperation='lighter';c.globalAlpha=.14+.12*Math.sin(time*4+e.ox)+hit*.45;c.drawImage(im,-w/2,-h*.94,w,h);c.restore();
 if(e.hp<e.maxHp){c.fillStyle='rgba(10,6,16,.85)';c.fillRect(e.ox-27,gy+8,54,6);c.fillStyle='#b98cff';c.fillRect(e.ox-26,gy+9,52*cl(e.hp/e.maxHp,0,1),4)}}
/* 점거 자리: 바닥에 번지는 빛. 찬 만큼 안쪽부터 밝아짐 */
const zGl={},zglow=k=>{if(zGl[k])return zGl[k];const v=document.createElement('canvas');v.width=v.height=256;const c=v.getContext('2d'),q=c.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,`rgba(${k},1)`);q.addColorStop(.72,`rgba(${k},.62)`);q.addColorStop(1,`rgba(${k},0)`);c.fillStyle=q;c.fillRect(0,0,256,256);return zGl[k]=v};
function drawZone(){const z=TK.zn;if(!z)return;const c=ctx,u=eo((time-z.t)/.5),g=(r,a,k)=>{c.globalAlpha=a;c.drawImage(zglow(k),-r,-r,r*2,r*2)};
 c.save();c.translate(z.x,z.y);c.scale(u,u*.62);c.globalCompositeOperation='lighter';g(z.r*1.14,z.in?.32:.27,'126,72,214');if(z.v>0)g(z.r*Math.sqrt(z.v)*1.1,.42,'196,150,255');c.restore()}
/* 화면 밖 목표: 가장자리에 그 물건 그림과 남은 거리 */
function marks(L){while(gb.querySelectorAll('.mk').length<L.length){const d=document.createElement('div');d.className='mk';d.innerHTML='<img alt=""><b></b>';gb.append(d)}
 gb.querySelectorAll('.mk').forEach((d,i)=>{const q=L[i];if(!q){d.hidden=true;return}const dx=(q.x-p.x)*cameraZoom,dy=(q.y-p.y-30)*cameraZoom,T=-H_()/2+Math.min(262,H_()*.405),B=H_()/2-214,R_=W/2-(dx>0?112:30);if(Math.abs(dx)<W/2-6&&dy>T-20&&dy<B+90){d.hidden=true;return}d.hidden=false;
  const k=Math.min(1,R_/Math.max(1,Math.abs(dx)),dy<0?T/Math.min(-1,dy):B/Math.max(1,dy)),im=d.firstChild;if(d.dataset.i!==q.i){d.dataset.i=q.i;im.src=q.i}d.style.transform=`translate(${W/2+dx*k}px,${H_()/2+dy*k}px)`;d.lastChild.textContent=Math.round(Math.hypot(q.x-p.x,q.y-p.y)/10)+'m'})}
const H_=()=>canvas.height/Math.max(.1,canvas.width/Math.max(1,W));
function goalInit(o){gb.innerHTML='';gb.hidden=false;TK.zn=null;TK.obs=null;TK.lx=TK.ly=TK.la=undefined;TK.rc=0;TK.cv=null;TK.sg=null;TK.mk=null;TK.sn=TK.sa=0;TK.fcv=null;TK.st=[];document.body.classList.toggle('dpCor',!!o.cor);
 if(o.goal==='zone'){const a=Math.random()<.5?-1:1;TK.zn={x:p.x+a*70,y:p.y-190,r:126,v:0,t:time+.3,need:o.zone||11};putObj(0,TK.zn.x,TK.zn.y+16)}
 if(o.cor)gb.insertAdjacentHTML('beforeend','<div class="cor"><b>침식</b><i><u></u></i><s></s></div>');
 if(o.boss)TK.st=(o.stg||[.66,.3]).slice();
 const n=o.goal||(o.hold?'hold':o.elites?'elite':'');if(GN[n]&&!o.boss)setTimeout(()=>{if(view==='fight')banner(GN[n],n==='hold'?o.hold+'초':n==='seal'?o.obs+'개':n==='elite'?o.elites+'마리':'','#d7bcff')},420)}
const goalDone=o=>o.goal==='seal'?!!TK.obs&&TK.obs.every(e=>e.hp<=0):!!TK.zn&&TK.zn.v>=1;
const goalCount=o=>o.goal==='seal'?(TK.obs?TK.obs.filter(e=>e.hp<=0).length:0)+' / '+o.obs:Math.floor(cl(TK.zn?.v||0,0,1)*100)+'%';
function goalTick(o,dt){const T=time-TK.t0,M=[];
 if(o.goal==='seal'){
  if(!TK.obs){TK.obs=[];const a0=Math.random()*6.28;for(let i=0;i<o.obs;i++){const a=a0+i/o.obs*6.28+(Math.random()-.5)*.5,d=(i?300:190)+Math.random()*50,e=mkOb(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*1.1,o.obh||1.5);if(e)TK.obs.push(e)}if(o.cor)TK.cv=o.cor.v0}
  for(const e of TK.obs){if(e.hp<=0){if(!e.bk){e.bk=1;const q=putObj(7,e.ox,e.oy+20);q.t=time-1;burst(e.ox,e.oy-50,'#c79bff',44,320);shake=Math.max(shake,11);snd('chest');if(TK.cv!=null){TK.cv=Math.max(0,TK.cv-o.cor.cut);say('−'+o.cor.cut+'%','#8ff0dc','침식')}}continue}
   e.x=e.ox;e.y=e.oy;if(T>1&&time>e.sp&&enemies.length<(o.cap||46)){e.sp=time+(o.sgap||2.6);burst(e.ox,e.oy-30,'#8f5be0',8,120);const m=addEnemy({type:Math.random()<.3?'runner':'normal',angle:0,radius:200});if(m){m.x=e.ox+(Math.random()-.5)*50;m.y=e.oy+30}}
   M.push({x:e.ox,y:e.oy,i:'map/z/o6.webp'})}
  if(o.cor&&TK.cv!=null){const n=TK.obs.filter(e=>e.hp>0).length;TK.cv+=o.cor.up*n*dt;const d=$('.cor',gb);if(d){$('u',d).style.transform=`scaleX(${cl(TK.cv/100,0,1)})`;$('s',d).textContent=Math.floor(Math.min(100,TK.cv))+'%';d.classList.toggle('hot',TK.cv>=75)}
   if(TK.cv>=100&&n){TK.tick=null;halt();shake=14;banner('섹터 함락','SECTOR LOST','#ff8a96');setTimeout(()=>(o.lost||o.lose)(),1200);return true}}}
 if(TK.zn){const z=TK.zn;z.in=((p.x-z.x)/z.r)**2+((p.y-z.y)/(z.r*.62))**2<1;if(T>.8&&z.v<1){z.v=cl(z.v+(z.in?dt/z.need:-dt*.025),0,1);if(z.v>=1){burst(z.x,z.y-40,'#d7bcff',60,360);shake=10}}if(!z.in&&z.v<1)M.push({x:z.x,y:z.y,i:'map/z/o0.webp'})}
 if(TK.mk)M.push(TK.mk);marks(M);return false}
/* 저지 */
function stgTick(o,dt){const S=TK.sg;if(!boss||!boss.dp||boss.hp<=0)return;
 if(!S){if(TK.st.length&&boss.hp/boss.maxHp<=TK.st[0]&&time-TK.t0>3&&time>=(boss.phaseGateUntil||0)){TK.st.shift();TK.sg={t:time,hp:o.bossHp*(o.stgk||.06),d:0,l:boss.hp};boss.castUntil=time+6;boss.weakUntil=time+6;boss.moveLockUntil=time+6;hazards.length=0;snd('awaken',.8);document.body.classList.add('dpSt');gb.insertAdjacentHTML('beforeend','<div class="stg"><b>저지</b><s>6</s><i><u></u></i></div>')}return}
 const T=time-S.t,d=$('.stg',gb);
 if(S.end){if(time>S.end+.7)TK.sg=null;return}
 S.d+=Math.max(0,S.l-boss.hp);S.l=boss.hp;const k=cl(1-S.d/S.hp,0,1);S.k=k;if(d){$('u',d).style.transform=`scaleX(${k})`;$('s',d).textContent=Math.max(0,Math.ceil(6-T))}
 hazards.length=0;{const bx=p.x+(boss.x>p.x?112:-112),by=p.y+6,q=Math.min(1,dt*3.4);boss.x+=(bx-boss.x)*q;boss.y+=(by-boss.y)*q}
 if(k<=0||T>=6){const ok=k<=0;S.end=time;S.ok=ok;d?.remove();document.body.classList.remove('dpSt');boss.castUntil=time;boss.moveLockUntil=time+(ok?5:.6);boss.weakUntil=time+(ok?5:0);TK.sn=(TK.sn||0)+(ok?1:0);TK.sa=(TK.sa||0)+1;
  if(ok){snd('reward');shake=14;burst(boss.x,boss.y-112,'#e3ccff',70,420);X.slow=.6;banner('저지 성공','빈틈 5초','#ffd36b')}
  else{snd('awaken');shake=24;const f=document.createElement('div');f.className='dpFl';document.body.append(f);setTimeout(()=>f.remove(),700);p.hp-=p.maxHp*.3;burst(p.x,p.y,'#9a4bff',60,420);banner('저지 실패','−30%','#ff8a96')}}}
function drawStg(){const S=TK.sg;if(!S||!boss)return;const c=ctx,im=imgD,T=time-S.t;if(!im.naturalWidth)return;let r=34+96*eo(T/6)*(.55+.45*(S.k??1)),al=1,x=boss.x,y=boss.y-112;
 if(S.end){const a=time-S.end;al=cl(1-a/.45,0,1);if(S.ok)r*=1-.5*eo(a/.4);else{r+=1100*Math.pow(a/.45,2);y+=(p.y-y)*cl(a/.3,0,1);x+=(p.x-x)*cl(a/.3,0,1)}}
 const j=S.end?0:(1-(S.k??1))*5;c.save();c.globalAlpha=al*cl(T/.3,0,1);c.translate(x+Math.sin(time*61)*j,y+Math.cos(time*53)*j);c.rotate(-time*.35);c.imageSmoothingQuality='medium';c.drawImage(im,-r,-r,r*2,r*2);c.globalCompositeOperation='lighter';c.globalAlpha*=.25+.2*Math.sin(time*9);c.drawImage(im,-r*1.06,-r*1.06,r*2.12,r*2.12);c.restore()}
const imgD=Object.assign(new Image(),{src:A('d_disk.webp')});
function gbOff(){gb.hidden=true;gb.innerHTML='';document.body.classList.remove('dpCor','dpSt')}
/* 층 이동: 확대 연출 없음(2027-01-01 사용자 지시). 어두운 화면에서 층 숫자만 넘어감 */
function plunge(n){document.querySelector('.dpPl')?.remove();const d=document.createElement('div');d.className='dpPl';d.innerHTML=`<div class="fl">${[n-1,n].map(x=>`<b>${x>0?x+'층':''}</b>`).join('')}</div>`;document.body.append(d);snd('shield',.7);setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),260)},620)}

/* 전투 공통: 처치 목표 / 정예 / 보스 */
/* 시작하자마자 바닥이 비어 보이지 않게, 맵 그림을 기다렸다가 화면만큼 미리 구움 */
async function mapReady(){for(let i=0;i<60&&!AIU_MAPX.on(stageIndex);i++){AIU_MAPX.ground();await new Promise(r=>setTimeout(r,60))}prebake()}
function prebake(){if(!AIU_MAPX.on(stageIndex))return;const z=cameraZoom;cameraZoom=Math.min(z,.8);ctx.save();try{for(let i=0;i<18;i++){AIU_MAPX.ground();fieldDecor.length=0}}catch(_){}ctx.restore();cameraZoom=z}
function battle(o){o=pactMod(o);clearField();FO=[];KQ=[];GD=[];TK.dn=0;if(R?.g)R.g.k=0,R.g.q=0,R.g.ev=Math.max(2,Math.floor((o.need||(o.goal==='zone'?24:44))/GQ[Math.min(5,R.n)]));X.brk=0;X.slow=0;fb.innerHTML='';document.body.classList.toggle('fnDark',on('dark'));time=Math.max(time,70)+(R?R.n*14:60);const k0=kills;BQ=[];TK.gk=kills;for(const m of SQ)m.sw=m.o?0:1e9;let wait=0,seq=0;TK={...TK,spd:0,con:1,...o,boss:!!o.boss,bossAt:time+.4,tick:null};TK.hpK=o.hpK;TK.gap=o.boss?1.6:o.gap||.42;p.runGoal=o.need||0;
 if(!o.boss){for(let i=0;i<14;i++)addEnemy({radius:240+Math.random()*90})}
 let made=false,es=[];const isE=o.elites;goalInit(o);
 TK.count=()=>o.boss?(o.limit?(o.gr?GR[gOf(time-TK.t0)][0]+'  ':'')+Math.max(0,Math.ceil(o.limit-(time-TK.t0)))+'초':''):isE?es.filter(e=>e.hp<=0).length+' / '+isE:o.goal?goalCount(o):o.hold?Math.max(0,Math.ceil(o.hold-(time-TK.t0)))+'초':Math.min(o.need,kills-k0)+' / '+o.need;TK.t0=time;TK.quit=()=>{nemLose(o);o.lose()};
 TK.tick=dt=>{
  if(wait){wait-=dt;if(wait<=0){TK.tick=null;halt();o.win()}return}
  if(p.hp<=0){p.hp=0;nemLose(o);TK.tick=null;halt();banner('작전 실패',o.nem?.end==='lose'?'처형자 LV '+N.lv:'OPERATION FAILED','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  /* 화면 몬스터 수 제한. 넘으면 다음 출현을 미룸 */if(enemies.length>(o.cap||46)){TK.gap=1e9;spawn=Math.max(spawn,.4)}else{TK.gap=o.boss?1.6:o.gap||.42;if(spawn>5)spawn=.2}
  /* 뒤로 처진 몬스터는 나아가는 쪽 앞에서 다시 나오게 함(계속 걸으면 떼가 뒤에만 몰려 방이 끝나지 않던 것) */
  {const mv=Math.hypot(p.x-(TK.lx??p.x),p.y-(TK.ly??p.y));if(mv>.2)TK.la=Math.atan2(p.y-TK.ly,p.x-TK.lx);TK.lx=p.x;TK.ly=p.y;if(!o.boss&&time>(TK.rc||0)&&enemies.length>(o.cap||46)*.5){TK.rc=time+.3;let f=null,d=400;for(const e of enemies){if(e.hp<=0||e.keep||es.includes(e)||e.obk||e.nem||e.type==='boss')continue;const q=Math.hypot(e.x-p.x,e.y-p.y);if(q>d){d=q;f=e}}if(f?.elite)enemies.splice(enemies.indexOf(f),1);/* 저절로 나온 정예가 뒤에 쌓여 자리를 다 차지하던 것 */else if(f){const a=(TK.la??Math.random()*6.28)+(Math.random()-.5)*2.2,q=290+Math.random()*50;f.x=p.x+Math.cos(a)*q;f.y=p.y+Math.sin(a)*q}}}
  if(isE&&!made){made=true;for(let i=0;i<isE;i++){const e=addEnemy({type:'elite',angle:i/isE*6.28-1.2,radius:280});if(e){e.hp=e.maxHp=e.maxHp*.75;es.push(e)}}}
  if(o.boss&&boss&&!boss.dp){boss.dp=1;boss.hp=boss.maxHp=o.bossHp;boss.shield=boss.maxShield=0;boss.armor=0}
  /* 근원체는 화면에서 멀어지면 빠르게 따라붙음(도망만 다니는 판 방지) */
  if(o.boss&&boss&&boss.hp>0&&time>=(boss.weakUntil||0)&&time>=(boss.castUntil||0)){const dx=p.x-boss.x,dy=p.y-boss.y,D=Math.hypot(dx,dy);if(D>230){const v=Math.min(420,(D-230)*2.2+60)*dt;boss.x+=dx/D*v;boss.y+=dy/D*v}}
  /* 정예도 멀어지면 따라붙음(도망만 다니면 방이 끝나지 않던 것) */
  for(const e of es)if(e.hp>0){const dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy);if(D>140){const v=Math.min(360,(D-140)*2.2+70)*dt;e.x+=dx/D*v;e.y+=dy/D*v}}
  if(o.onTick)o.onTick(dt);if(mode!=='play')return;if(goalTick(o,dt))return;if(o.boss){partTick(o);stgTick(o,dt)}if(o.nem)(o.nem.chase?chaseTick:nemTick)(o,dt);if(mode!=='play')return;
  for(const q of FO)if(q.open&&q.k===1&&time-q.t>q.open){q.k=2;burst(q.x,q.y-30,'#c79bff',30,240);snd('reward')}
  if(o.limit&&time-TK.t0>o.limit){TK.tick=null;halt();banner('시간 종료','TIME OVER','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  const done=o.boss?finalKilled:isE?made&&es.every(e=>e.hp<=0):o.goal?goalDone(o):o.hold?time-TK.t0>=o.hold:kills-k0>=o.need;
  if(done&&!(o.nem&&!o.nem.end)){wait=2;TK.dn=1;TK.fcv=TK.cv;marks([]);$('.stg',gb)?.remove();document.body.classList.remove('dpSt');TK.sg=null;if(o.obq){o.obq.k=7;burst(o.obq.x,o.obq.y-60,'#c79bff',40,300)}{const a=boss&&o.boss?{x:p.x+(boss.x>p.x?74:-74),y:p.y+34}:{x:p.x+74,y:p.y+30};putObj(1,a.x,a.y,{drop:1,open:.75})}TK.gap=1e9;spawn=1e9;hazards.length=0;for(const e of enemies)if(e.hp>0){burst(e.x,e.y,'#b98cff',7,150);e.hp=0}shake=8;snd('reward');fb.innerHTML='';banner(o.boss?'근원체 격리':'구역 확보',o.boss?'SOURCE CONTAINED':'SECTOR SECURED')}
 };spawn=.3;putObj(3,p.x,p.y-26,{life:1.9});if(o.ob)o.obq=putObj(6,p.x+(Math.random()<.5?-1:1)*96,p.y-70);if(o.boss)partInit();fight()}
/* 미리보기: 허수아비(움직이지 않는 실제 몬스터)를 두고 고른 분대가 실제로 싸움 */
const SP=[[-120,-34],[-88,62],[-150,24],[118,-40],[92,66],[150,18],[0,-92],[-52,-84],[56,-82]];
async function preview(T,stage,lv,o={}){const seq=preview.s=(preview.s||0)+1;pvStage(true);if(!p||o.fresh||stageIndex!==stage||!SQ.length){await deploy(T,stage)}else{clearField();formation(T)}if(seq!==preview.s)return;p.hp=p.maxHp=1e8;p.cooldowns={};arm(lv);p.damage=CONFIG.damage;TK={hpK:1,gap:1e9,boss:false};spawn=1e9;enemies.length=0;
 const bossy=o.boss;TK.tick=()=>{p.hp=p.maxHp;hazards.length=0;try{AIU_HZ.state.list.length=0}catch(_){}spawn=1e9;if(p.drops)p.drops.length=0;gems.length=0;
  if(bossy){let b=enemies.find(e=>e.dm);if(!b){b=addEnemy({type:'elite',angle:0,radius:120});if(!b)return;Object.assign(b,{dm:1,type:'boss',final:true,r:46,x:p.x+112,y:p.y+4,pattern:0,castUntil:0,weakUntil:0,moveLockUntil:1e9,phaseGate:3,name:'',armor:0,shield:0,maxShield:0})}b.speed=0;b.contactScale=0;b.hp=b.maxHp=1e8;b.x=p.x+112;b.y=p.y+22;return}
  SP.forEach(([x,y],k)=>{let e=enemies.find(q=>q.dm===k+1);if(!e){e=addEnemy({type:k%4===3?'tank':'normal',angle:0,radius:100});if(!e)return;e.dm=k+1;e.x=p.x+x;e.y=p.y+y}e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<5e6)e.hp=1e7;e.shield=0;e.x+=(p.x+x-e.x)*.08;e.y+=(p.y+y-e.y)*.08})};
 hud.hidden=true;cameraZoom=W<390?.74:.82;mode='play';last=performance.now()}

/* ───── 보상(실제 재화). 기준: 현재 작전 한 판 = 모듈 부품 약 108, 변칙 합금 6, 전술 데이터 10 ───── */
const RN={blackstone:'흑정석',credits:'크레딧',cores:'에테르',parts:'모듈 부품',alloy:'변칙 합금',tacticalData:'전술 데이터',residualCore:'잔류핵',moduleTickets:'모듈 뽑기권',prisms:'프리즘'};
const add=(b,l)=>{for(const[k,v]of l)b[k]=(b[k]||0)+Math.round(v);return b},ls=b=>Object.keys(RN).filter(k=>b[k]>0).map(k=>[k,b[k]]);
const rwH=(l,c='')=>`<div class="rw ${c}${l.length>4?' g3':''}">${l.map(([k,v],i)=>`<div style="--n:${i}"><img alt="" src="${A(k+'.webp')}"><b>${v.toLocaleString()}</b><span>${RN[k]}</span></div>`).join('')}</div>`;
const ricons=l=>`<div class="ri">${l.map(k=>`<img alt="" src="${A(k+'.webp')}">`).join('')}</div>`;
/* 횟수는 항상 남은 횟수/하루 횟수로 적음. 하루 횟수는 서버 aiu_zero_limit과 같음(서버가 max를 주면 그 값) */const LMAX={deep:3,hold:5,raid:2,nem:3},LEFT={...LMAX},cnt=k=>LEFT[k]+'/'+Math.max(LEFT[k],ZT?.max?.[k]||LMAX[k])+'회',spent=k=>LEFT[k]<=0;
/* 받은 보상 창 */
function got(l,t='보상 획득'){snd('reward');const d=document.createElement('div');d.className='dpGot';d.innerHTML=`<div><h2>${t}</h2>${rwH(l)}</div>`;document.body.append(d);const c=()=>d.remove();d.onclick=c;setTimeout(c,2400)}

/* ───── 처음 화면 ───── */
/* ───── 콘텐츠 이름(2026-12-24 확정): 여기만 고치면 첫 화면, 도움말, 화면 제목이 모두 바뀜 ───── */
const NM=['하강','봉쇄','격전','추격'],NE=['DEEP RAID','CORROSION FRONT','INTERCEPT','NEMESIS'],nm=i=>NM[i],KY=[74,40,36,8],kbg=i=>`background-image:url(${A('k'+i+'.webp')});background-position:50% ${KY[i]}%`;

/* ───── 도움말(제로 섹터 이름 옆 i) ─────
   보상 숫자는 실제 지급 함수(loot, bossLoot, sLoot, raidLoot, TIER, BNT)를 그대로 불러 만들어서 값이 바뀌어도 어긋나지 않음 */
const RCL={blackstone:'#8a4be0',credits:'#c98f2e',cores:'#1fae8f',parts:'#7d63c9',alloy:'#7f8aa3',tacticalData:'#2c93ad',residualCore:'#c93a4a',moduleTickets:'#9a4be0',prisms:'#7a4dff'};
const slot1=([k,v],t)=>`<div class="sl1" style="--c:${RCL[k]}"><span><img alt="" src="${A(k+'.webp')}">${t?`<em>${t}</em>`:''}</span><b>${Math.round(v).toLocaleString()}</b><small>${RN[k]}</small></div>`,
 slots=(l,t)=>`<div class="sls">${l.filter(x=>x[1]).map((x,i)=>slot1(x,t?t[i]:'')).join('')}</div>`,
 seg=(k,l,v)=>`<div class="sg">${l.map((n,i)=>`<div data-hs="${k},${i}" class="${i===v?'on':''}">${n}</div>`).join('')}</div>`,
 rule=(i,n,d,c='')=>`<div class="ru ${c}"><span><img alt="" src="${A(i)}"></span><div><b>${n}</b><small>${d}</small></div></div>`,
 withV=(c,f)=>{const o=chap;chap=c;try{return f()}finally{chap=o}};
const HV={c:0,d:0,g:0,l:0},NL=[1,3,5,7,10];
const HELP=[()=>rule('o3.webp','층마다 갈림길','보상과 목표(섬멸, 봉인, 점거, 방어)를 보고 선택')+rule('g10.webp','마지막 7층은 근원체','요원 3명으로 6층까지 돌파')+rule('crate_parts.webp','스킬을 주워서 장착','같은 스킬 3개를 합치면 다음 단계, 문에 보이는 스킬이 많이 나옴')+rule('o0.webp','침식 계약','불리한 조건을 걸수록 크레딧, 부품, 합금, 데이터 증가')+rule('o1.webp','철수하면 전부, 실패하면 절반','계약 중에 실패하면 전부 잃음','bad')
  +seg('c',CH,HV.c)+'<h3>근원체 격리</h3>'+slots([['blackstone',HV.c===3?3:0],...withV(HV.c,bossLoot)])+`<div class="two2"><div><h3>전투마다</h3>${slots(withV(HV.c,()=>loot(0,'')))}</div><div><h3>정예 방 추가</h3>${slots(withV(HV.c,()=>loot(0,'elite').slice(2)))}</div></div>`,
 ()=>rule('p1.webp','섹터마다 요원 3명 배치','유리한 속성이면 더 빠르게 정화')+rule('g0.webp','침식 70%부터 확산','옆 섹터의 침식도 빨라짐')+rule('o6.webp','직접 출격','오벨리스크 3개를 부숴 침식 감소')+rule('g11.webp','침식 100%면 함락','전투 중에도 차오름, 근원체를 격리해야 탈환','bad')
  +'<h3>안정도 달성</h3>'+slots(TIER.map(t=>[t[1],t[2]]),TIER.map(t=>t[0]+'%'))+seg('c',CH,HV.c)+(()=>{const o=H,f=v=>{H={c:Array(20).fill(v)};const l=sLoot(HV.c*5);H=o;return l};return`<div class="two2"><div><h3>출격</h3>${slots(f(0))}</div><div><h3>탈환</h3>${slots([['blackstone',2],...f(100)])}</div></div>`})(),
 ()=>rule('p2.webp','분대 3개, 요원 9명','단계마다 교대, 약점 속성이면 피해 증가')+rule('d_1_1.webp','부위 파괴','공격 부위는 공격 절반, 보상 부위는 보상 1.5배')+rule('d_disk.webp','저지','6초 안에 피해를 채우면 빈틈 5초, 실패하면 체력 30% 피해')+rule('g8.webp','제한 시간 '+(90+2*ZR(3))+'초','시간 초과나 전멸이면 보상 없음','bad')
  +seg('d',DIFF.slice(0,3).map(d=>d.name),HV.d)+`<div class="sg gg">${GR.map((g,i)=>`<div data-hs="g,${i}" class="${i===HV.g?'on':''}" style="--c:${g[3]}"><b>${g[0]}</b>${g[1]>90?'그 외':g[1]+'초'}</div>`).join('')}</div>`+slots([['blackstone',HV.d===2&&HV.g===0?4:0],...ls(raidLoot(HV.d,HV.g))]),
 ()=>rule('g6.webp','처형자 난입',`${nm(0)}, ${nm(1)} 전투 중에도 등장`)+rule('o5.webp','두 번 달아남','쫓아가 붙잡고 세 번째 자리에서 격파')+rule('g7.webp','입힌 상처는 남음','다음에 만나면 체력이 줄어든 채로 등장')+rule('g9.webp','놓치면 LV +1, 지면 LV +2','더 강해지고 현상금 증가','bad')
  +seg('l',NL.map(n=>'LV '+n),HV.l)+'<h3>현상금</h3>'+slots([['blackstone',NL[HV.l]>=10?3:0],...BNT(NL[HV.l])])];
function helpBox(i0=0){snd('ui');let cur=i0;const d=document.createElement('div');d.className='dpPs dpHp';d.innerHTML=`<div class="hb"><div class="hx" data-hx="1"></div><div class="hro"><div class="im"></div><div class="tt"><small></small><h2></h2></div></div><div class="hts">${[0,1,2,3].map(i=>`<div data-ht="${i}" style="background-image:url(${A('k'+i+'.webp')});background-position:${[70,82,72,78][i]}% ${[60,30,34,12][i]}%"><b>${nm(i)}</b></div>`).join('')}</div><div class="hc"></div></div>`;document.body.append(d);
 const set=(i,k)=>{cur=i;d.querySelectorAll('[data-ht]').forEach((t,n)=>t.classList.toggle('on',n===i));if(!k){const m=$('.hro .im',d);m.style.cssText=kbg(i);m.style.animation='none';void m.offsetWidth;m.style.animation='';$('.hro small',d).textContent=NE[i];$('.hro h2',d).textContent=nm(i)}const c=$('.hc',d);c.innerHTML=HELP[i]();c.classList.toggle('st',!!k);if(!k)c.scrollTop=0};HV.c=chap;HV.d=rd;HV.l=Math.max(0,NL.filter(n=>n<=N.lv).length-1);set(cur);
 d.addEventListener('click',e=>{const t=e.target.closest('[data-ht]'),h=e.target.closest('[data-hs]');if(t){snd('ui');set(+t.dataset.ht);return}if(h){snd('ui');const[k,v]=h.dataset.hs.split(',');HV[k]=+v;set(cur,1);return}if(e.target===d||e.target.closest('[data-hx]'))d.remove()})}

/* ───── 처음 화면 ───── */
function home(){view='home';N.by=0;halt();TK={};SQ=[];BQ=[];R=null;pvStage(false);if(p)clearField();homePaint();if(HOST)void zsync()}
function homePaint(){const c=(k,i,l,o,x='')=>`<div class="md kv" data-go="${k}" style="--c:${o}"><span class="kb" style="${kbg(i)}"></span><div class="t"><small>${NE[i]}</small><b>${nm(i)}</b>${x}</div><div class="rt"><em class="${spent(k)?'z':''}">${cnt(k)}</em>${ricons(l)}</div></div>`;
 screen(`${HOST?'<div class="bk" data-exit="1"></div>':''}<div class="hd${HOST?' ex':''}"><small>ZERO SECTOR</small><h1>제로 섹터<span class="hi" data-hlp="1" role="button" aria-label="제로 섹터 도움말">i</span></h1></div><div class="mds">${c('deep',0,unl(3)?['blackstone','parts','moduleTickets']:['parts','moduleTickets','credits'],'#b98cff')}${c('hold',1,['credits','cores','prisms'],'#8fc7ff')}${c('raid',2,unl(3)?['blackstone','residualCore','alloy']:['residualCore','alloy','tacticalData'],'#ff5d6c')}${c('nem',3,[...(N.lv>=10?['blackstone']:[]),...ls(add({},BNT(N.lv))).map(x=>x[0])].slice(0,3),'#ffb45e',`<i class="lvb">처형자 LV ${N.lv}</i>`)}</div>`)}

/* ───── 4 숙적 추적: 처형자를 바로 찾아가 싸움. 레벨과 상처는 난입과 같이 씀 ───── */
function nemScreen(){view='nem';halt();pvStage(false);const hp=Math.min(1,N.wd+.35),f=fusOf(team);
 screen(`<div class="bk" data-go="home"></div><div class="nmx" style="background-image:url(${A('k3.webp')})"></div><div class="nmt"><small>NEMESIS</small><h1>처형자<em>LV ${N.lv}</em></h1><div class="nhp"><i style="transform:scaleX(${hp})"></i></div><span>${hp<1?`상처 ${Math.round((1-hp)*100)}%`:'상처 없음'}</span></div><h3 class="cth">현상금</h3>${slots(BNT(N.lv))}<div class="tm ntm">${team.map(i=>face(i,'')).join('')}</div><div class="fur">${f.map(fuTag).join('')}</div><div class="bgo"><div class="btn red${spent('nem')?' off':''}" data-go="nemGo">추적</div></div>`,'nmS')}
/* 추격 전용: 처형자가 두 번 달아남. 쫓아가 붙잡아야 다시 싸우고, 멀어진 채 시간이 지나면 놓침. 세 번째 자리에서 최후의 저항 */
function chaseTick(o,dt){const S=o.nem;if(S.end)return;let e=S.e;
 if(!e){if(time-TK.t0<.5)return;e=addEnemy({type:'elite',angle:-1.57,radius:210});if(!e)return;S.e=e;nemStat(e,S,p.x,p.y-190);S.h0=e.hp;S.leg=0;S.st='fight';S.lim=time+17;N.met=1;nSave();nemCut();return}
 const B=$('.nmb',fb),tm=B&&$('s',B),u=B&&$('u',B);if(u)u.style.transform=`scaleX(${cl(e.hp/e.maxHp,0,1)})`;
 if(e.hp<=0){nemWin(S,e);return}
 const dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy);
 if(S.st==='fight'){TK.mk=null;if(tm)tm.textContent=Math.max(0,Math.ceil(S.lim-time));B?.classList.remove('esc');
  if(D>170){const v=Math.min(380,(D-170)*2.4+80)*dt;e.x+=dx/D*v;e.y+=dy/D*v}
  if(time>(S.sl??time+1.2)){S.sl=time+Math.max(1.5,3.2-N.lv*.25)*(S.leg===2?.62:1);const a=Math.atan2(dy,dx);hazard(e.x+Math.cos(a)*70,e.y+Math.sin(a)*70,66+N.lv*5,.95,18+N.lv*6);if(S.leg===2)hazard(p.x,p.y,62,1.1,16+N.lv*6)}else S.sl??=time+1.2;
  if(S.leg<2&&(e.hp<=S.h0*[.68,.36][S.leg]||time>S.lim)){S.leg++;S.st='run';S.t=time;const a=Math.atan2(-dy,-dx)+(Math.random()-.5)*1.2;S.tx=e.x+Math.cos(a)*860;S.ty=e.y+Math.sin(a)*860;S.esc=time+11.5;burst(e.x,e.y,'#c79bff',40,300);shake=9;snd('shield');hazards.length=0;banner('처형자 도주',S.leg+' / 2','#ffb45e');
   for(let i=0;i<9;i++){const m=addEnemy({type:i%3?'normal':'runner',angle:0,radius:200});if(m){const q=.3+i*.07;m.x=e.x+(S.tx-e.x)*q+(Math.random()-.5)*150;m.y=e.y+(S.ty-e.y)*q+(Math.random()-.5)*150}}return}
  if(S.leg===2&&time>S.lim)nemRun(S,e);return}
 /* 달아나는 중: 목적지까지 빠르게 이동하며 먼지를 남기고, 도착하면 숨을 고름 */
 const mx=S.tx-e.x,my=S.ty-e.y,m=Math.hypot(mx,my);if(m>8){const v=Math.min(m,470*dt);e.x+=mx/m*v;e.y+=my/m*v;if(time>(S.du||0)){S.du=time+.07;burst(e.x,e.y+14,'#8d7ba8',5,90)}}
 TK.mk={x:e.x,y:e.y,i:A('g6.webp')};if(B){B.classList.add('esc');tm.textContent=Math.max(0,Math.ceil(S.esc-time))}
 if(m<=60&&D<185){S.st='fight';S.lim=time+(S.leg===2?22:16);S.sl=time+1;S.h0=Math.max(S.h0,1);TK.mk=null;putObj(5,e.x+(dx>0?-60:60),e.y+10,{drop:1,life:5});banner(S.leg===2?'최후의 저항':'추격 성공',S.leg===2?'FINAL STAND':'','#ffb45e');if(S.leg===2){e.speed*=1.25;e.contactScale*=1.25}return}
 if(time>S.esc)nemRun(S,e)}
async function nemHunt(){R=null;if(!await zbegin('nem',{team:team.map(aid)}))return nemScreen();await deploy(team,13);p.maxHp=p.hp=Math.round(p.maxHp*2.3);TK={};arm(4);view='fight';window.__dpView=view;const S={k:17,chase:1};let fin=0;
 battle({title:nm(3),need:9999,gap:.26,cap:38,hpK:1.5/STAGES[13].scale,spd:1.1,con:1,nem:S,onTick(){if(!S.end)return;if(!fin){fin=time;TK.gap=1e9;hazards.length=0;for(const e of enemies)if(e.hp>0){burst(e.x,e.y,'#b98cff',5,130);e.hp=0}}spawn=1e9;if(time>fin+1.9){TK.tick=null;halt();nemRes(S)}},win(){},lose(){nemRes(S)}});TK.count=()=>'';p.runGoal=0}
function nemRes(S){view='nres';halt();if(!S.end){RUN=null;home();return}zfinish({},S.end==='win'?S.l:[],(l,late)=>nemRes2(S,l,late))}
function nemRes2(S,l,late){const w=S.end==='win';if(!HOST&&w)LEFT.nem=Math.max(0,LEFT.nem-1);snd(w?'reward':'ui');if(p.drops)p.drops.length=0;screen(`<div class="nmx${w?' dn':''}" style="background-image:url(${A('k3.webp')})"></div><div class="nmt"><small>${w?'BOUNTY CLAIMED':'IT WILL RETURN'}</small><h1>${w?'처형자 격파':S.end==='run'?'처형자 놓침':'작전 실패'}${w?'':`<em>LV ${N.lv}</em>`}</h1></div><h3 class="cth">${w?'획득한 현상금':'다음 현상금'}</h3>${late?'<div class="pf">연결되면 보상이 들어옵니다</div>':slots(w?l:BNT(N.lv))}<div class="bgo"><div class="btn pri" data-go="nem">${w?'받기':'확인'}</div></div>`,'nmS')}

/* ───── 요원 편성(공용) ───── */
const LSQ=(()=>{try{return JSON.parse(localStorage.getItem('dp-squad')||'null')}catch(_){return null}})();let team=Array.isArray(LSQ)&&LSQ.length===3?LSQ:[0,22,13],slot=0,chap=2;
/* 본 게임에서는 가진 요원으로 채움. 격전은 가진 요원을 분대 셋에 약점 속성 우선으로 나눔(3명이면 한 명씩) */
function ownTeams(){if(!HOST)return;const o=ownL();team=[...new Set(team)].filter(i=>AGENTS[i]&&own(i));for(const i of o)if(team.length<3&&!team.includes(i))team.push(i);chap=Math.min(3,HOST.unlocked/5|0);rb=chap;const T=[[],[],[]],u=new Set();for(let n=0;n<3;n++)for(let k=0;k<3;k++){const f=o.filter(i=>!u.has(i));if(!f.length)break;const b=f.sort((x,y)=>(trait(y).includes(PH[k][1])?1:0)-(trait(x).includes(PH[k][1])?1:0))[0];u.add(b);T[k].push(b)}rt=T}
function fuTag(k){return `<div class="fu2" style="--c:${FUSIONS[k].color}">${glyph(k,'fusion')}<b>${FUSIONS[k].name}</b></div>`}
function squadScreen(fresh){view='squad';const f=fusOf(team);
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="pr"><em>${cnt('deep')}</em>${ricons([...(chap===3?['blackstone']:[]),'parts','moduleTickets','credits','alloy','prisms'])}</div><div class="sh"><div class="chs">${CH.map((n,i)=>`<span data-ch="${i}" class="${i===chap?'on':unl(i)?'':'lk'}">${n}</span>`).join('')}</div>
 <div class="tm">${team.map((i,n)=>face(i,n===slot?'on':'')).join('')}</div><div class="skl" style="--c:${AGENTS[team[slot]].color}">${glyph(AGENTS[team[slot]].weapon)}<b>${WEAPONS[AGENTS[team[slot]].weapon].name}</b><span>${WEAPONS[AGENTS[team[slot]].weapon].desc}</span></div><div class="fur">${f.length?f.map(fuTag).join(''):'<span class="no">융합 조합 없음</span>'}</div>
 <div class="pl">${ownL().map(i=>{const a=AGENTS[i],o=team.filter((_,n)=>n!==slot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k));return `<div class="mf${team.includes(i)?' us':''}${x&&!team.includes(i)?' fz':''}" data-p="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div>
 <div class="btn pri go${spent('deep')?' off':''}" data-go="deepStart">출격</div></div>`,'sq');
 const pl=$('.pl',el);if(TK.sl)pl.scrollLeft=TK.sl;preview.p=preview(team,chap*5,4,{fresh})}
function pickAgent(i){const n=team.indexOf(i);if(n>=0){slot=n}else{team[slot]=i;slot=(slot+1)%3}try{localStorage.setItem('dp-squad',JSON.stringify(team))}catch(_){}const sl=$('.pl',el).scrollLeft;squadScreen();$('.pl',el).scrollLeft=sl}

/* ───── 1 심층 돌입 ───── */
/* 방 7개: 섹터 1~4에 방 6개, 섹터 5는 근원체. 문마다 받을 보상이 다름. 방을 깰 때마다 보상이 쌓이고, 철수하면 전부, 쓰러지면 절반 */
const ROOM=[0,1,1,2,2,3,4],NEED=[24,32,38,42,48,52];
const DOOR={relic:['유물','r_damage','#b98cff'],elite:['기밀 유물','r_elite','#f0c463'],train:['스킬 상자','','#6fb2ee'],supply:['보급물자','crate_parts','#e7c78a'],shop:['전투 보급관','','#8ff0dc'],heal:['정비','o4','#c9b8ff']};
const cm=()=>1+chap*.35;
const loot=(n,k)=>[['credits',(500+n*110)*cm()],['parts',(9+n*3)*cm()],...(k==='elite'?[['alloy',2*cm()],['tacticalData',3*cm()]]:[])];
const bossLoot=()=>[['credits',4500*cm()],['parts',55*cm()],['alloy',5*cm()],['tacticalData',6*cm()],['moduleTickets',chap>1?2:1],...(ZT&&!ZT.prism?[]:[['prisms',10]])];
async function deepStart(){if(!await zbegin('deep',{chap,team:team.map(aid)}))return squadScreen(true);await deploy(team,chap*5);p.maxHp=p.hp=Math.round(p.maxHp*1.5);R={n:0,bag:{},d:[],t:[],on:[],px:[],rm:[],mul:1,nm:1+Math.floor(Math.random()*3)};TK={};arm(2);gInit();plunge(1);doors()}
function roll(){const n=R.n;if(n===6)return['boss'];
 const L=n===0?['relic','supply','train']:['relic','relic','supply','train','train'].concat(n>1?['elite','elite']:[],n>1&&fieldBalance()>=10?['shop','shop']:[],p.hp<p.maxHp*.65?['heal','heal']:[]),out=[];
 while(out.length<3){const k=pk(L);if(!out.includes(k)||new Set(L.concat(out)).size<3)out.push(k)}return out.sort(()=>Math.random()-.5)}
const relRow=()=>p.artifacts.length?`<div class="own">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]}">`).join('')}</div>`:'';
function doors(){view='doors';halt();const st=chap*5+ROOM[R.n];if(stageIndex!==st)toStage(st);R.d=roll();{const G4=(R.n?['섬멸','봉인','점거','방어']:['섬멸','봉인','점거']).sort(()=>Math.random()-.5);R.t=R.d.map((k,i)=>k==='elite'?'정예':k==='shop'||k==='heal'?'':G4[i%G4.length])}const b=R.d[0]==='boss';R.f=R.d.map(()=>null);if(!b){const u=[];R.f=R.d.map(k=>{if(k==='heal'||k==='shop')return null;const w=gFeat(u);u.push(w);return w})}
 const sub=k=>k==='train'?'<i>3</i>개 획득':k==='heal'?'체력 <i>40%</i> 회복':k==='supply'?'<i>+25</i>':k==='shop'?'유물 구매':'<i>3</i>개 중 하나';
 const ic=(k,i)=>k==='train'?`<div class="gi"><span class="gy"><img alt="" src="${gic(R.f[i])}"></span></div>`:k==='shop'?`<div class="gi of" style="background-image:url(${A('officer.webp')})"></div>`:`<img alt="" src="${A(DOOR[k][1]+'.webp')}">`;
 screen(`<div class="bx${b?' tall':''}" style="background-image:url(${A('s'+st+'.jpg')})">${b?`<img class="bs" alt="" src="${A('g'+(8+chap)+'.webp')}">`:''}<div class="tt"><small>DEPTH 0${R.n+1}</small><h1>${STAGES[st].name}</h1></div>${pactOk()?`<div class="alt" data-alt="1"><img alt="" src="${A('o0.webp')}"><b>침식 계약</b></div>`:''}${R.on.length?`<div class="mul">×${R.mul.toFixed(1)}</div>`:''}</div>
 <div class="pg">${ROOM.map((_,i)=>`<i class="${i<R.n?'d':i===R.n?'n':''}${i===6?' b':''}"></i>`).join('')}</div>
 <div class="hpq"><span class="hb"><i style="transform:scaleX(${p.hp/p.maxHp})"></i></span><b>${Math.ceil(p.hp)}</b><img alt="" src="${A('crate_parts.webp')}"><b>${fieldBalance()}</b></div>
 ${b?`<div class="bpre">${rwH(ls(add({},mulL(bossLoot()))),'s')}</div><div class="bgo"><div class="btn red" data-door="0">근원체 격리</div></div>`:`<div class="ds">${R.d.map((k,i)=>`<div class="dr ${i%2?'L':'R'}" data-door="${i}" style="--c:${DOOR[k][2]};animation-delay:${i*.09}s"><div class="cd"></div><div class="gl"></div>${ic(k,i)}${R.f[i]&&k!=='train'?`<div class="fw" style="background-image:url(${gic(R.f[i])})"></div>`:''}<div class="tx"><b>${DOOR[k][0]}</b><span>${sub(k)}</span></div>${R.t[i]?`<em class="${{정예:'e',방어:'h',봉인:'v',점거:'z'}[R.t[i]]||''}">${R.t[i]}</em>`:''}</div>`).join('')}</div>`}
 ${relRow()}${R.n?`<div class="bag"><div class="bi">${ls(R.bag).map(([k,v])=>`<span><img alt="" src="${A(k+'.webp')}">${v.toLocaleString()}</span>`).join('')}</div><div class="btn out" data-out="1">철수</div></div>`:''}`,'dsn')}
function outBox(){const d=document.createElement('div');d.className='dpPs';d.innerHTML=`<div class="bxo"><h2>철수</h2>${rwH(ls(R.bag),'s')}<div class="two"><div class="btn" data-x="1">계속 진행</div><div class="btn pri" data-x="2">받고 철수</div></div></div>`;document.body.append(d);d.onclick=e=>{const x=e.target.dataset.x;if(e.target===d||x==='1')d.remove();if(x==='2'){d.remove();wipe(()=>result('out'))}}}
function next(){R.n++;if(R.n>6){result('win');return}plunge(R.n+1);doors()}
function enter(i){R.fw=R.f?.[i]||null;const k=R.d[i],gt=R.t[i],hold=gt==='방어',goal={봉인:'seal',점거:'zone'}[gt];wipe(()=>{
 if(k==='heal'){R.rm.push(k);p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.4);snd('shield');next();return}
 if(k==='shop'){R.rm.push(k);el.hidden=true;hud.hidden=true;p.field.officer={x:p.x,y:p.y,left:99,until:1e9};mode='play';TK.after=next;view='shop';window.__dpView=view;void openFieldShop();return}
 const st=STAGES[stageIndex].scale,n=R.n,base={title:STAGES[stageIndex].name,lose:()=>result('fail'),win:()=>{R.rm.push(k);add(R.bag,mulL(loot(n,k)));if(nem?.end==='win')add(R.bag,nem.l);reward(k)}},nem=k!=='boss'&&k!=='elite'&&!hold&&!goal&&n>=R.nm&&!R.nd?{k:2}:null;if(nem)R.nd=1;view='fight';window.__dpView=view;
 if(k==='boss')battle({...base,boss:true,bossHp:BHP,hpK:2.6/st,spd:1.45,con:2.6,cap:34,win:()=>result('win')});
 else battle({...base,nem,ob:hold,goal,obs:n<3?2:3,obh:[1,1.1,1.2,1.4,1.6,1.6][n],zone:8.5+n*.4,need:NEED[n],hold:hold?20+n*2:0,gap:(.34-n*.03)*(hold?.75:goal==='zone'?2.1:goal==='seal'?1.45:1),cap:goal==='zone'?20+n*2:goal==='seal'?34+n*4:42+n*6,elites:k==='elite'?2:0,spd:1+n*(goal==='zone'?.05:.11),con:(.55+n*.24)*(goal==='zone'?.36:goal==='seal'?.72:1),hpK:HK[n]/st})})}
let BHP=26000,HK=[1,1.7,2.4,3.1,3.8,4.5];
function reward(k){const go=()=>wipe(gear);
 if(k==='train'){for(let n=0;n<3;n++)gAdd({w:n<2?R.fw:gRoll(),t:Math.min(3,gTier()+(n?0:R.n>1?1:0)),b:null});snd('artifact');banner('스킬 3개 획득','','#9fd0ff');setTimeout(go,900);return}
 if(k==='supply'){p.field.earned+=25;banner('보급물자 +25','SUPPLY','#e7c78a');setTimeout(go,900);return}
 TK.grade=k==='elite'?'elite':'';TK.after=go;view='relic';window.__dpView=view;hud.hidden=true;mode='play';snd('artifact');artifactDraft()}

/* ───── 스킬 줍기, 장착, 합치기(하강 전용, 2027-01-01 사용자 선택 4번) ─────
   본 게임은 레벨업으로 고르지만, 하강은 몬스터가 떨어뜨린 스킬을 주워 요원 칸에 끼우고 같은 것 3개를 합쳐 단계를 올림.
   R.g={pool 이번 판에 나오는 스킬, bag 보관}. 요원 기본 스킬은 LV, 끼운 스킬은 EX가 들고 있음.
   같은 단계 아무거나 3개를 고르면 다음 단계 스킬 하나가 무작위로 나옴(남는 것 처리) */
const GQ=[6,8,9,10,11,12],GB=18;let GD=[],GS={bag:[],eq:null};
const gU={},gic=w=>{if(gU[w])return gU[w];const d=wic(w);if(!d.startsWith('data:'))return gU[w]=d;const[h,b]=d.split(','),n=atob(b),u=new Uint8Array(n.length);for(let i=0;i<n.length;i++)u[i]=n.charCodeAt(i);return gU[w]=URL.createObjectURL(new Blob([u],{type:h.slice(5).split(';')[0]}))};
const gcol=w=>AGENTS.find(a=>a.weapon===w)?.color||WEAPONS[w]?.color||'#b98cff',ownW=()=>team.map(i=>AGENTS[i].weapon),gName=q=>q.t>=4?EVOLUTIONS[q.w]:q.t===3&&q.b!=null?SKILL_TRAITS[q.w][q.b][0]:WEAPONS[q.w].name,
 gDesc=q=>(q.t>=3&&q.b!=null?SKILL_TRAITS[q.w][q.b][1]:WEAPONS[q.w].desc).split(' / ')[0];
/* 이번 판에 나오는 스킬: 분대 3개 + 분대와 융합되는 것 최대 3개 + 나머지 무작위, 모두 11개 */
function gInit(){const own=ownW(),pool=[...own],sh=a=>a.sort(()=>Math.random()-.5),ps=sh(FUS.flatMap(k=>{const F=FUSIONS[k];return own.includes(F.a)?[F.b]:own.includes(F.b)?[F.a]:[]}));
 for(const w of ps)if(pool.length<6&&!pool.includes(w))pool.push(w);for(const a of sh([...AGENTS]))if(pool.length<11&&!pool.includes(a.weapon))pool.push(a.weapon);R.g={pool,bag:[]};EX={};for(const i of team)EX[i]=[null,null,null];GD=[];GS={bag:[],eq:null}}
const gOpen=()=>1+(R.n>=1)+(R.n>=3),gTier=()=>{const n=Math.min(5,R.n),x=Math.random();return x<[0,0,0,.05,.1,.16][n]?3:x<[0,.12,.28,.5,.7,.88][n]?2:1},
 gRoll=()=>{const x=Math.random();return x<.45&&R.fw?R.fw:x<.72?pk(ownW()):pk(R.g.pool)};
/* 문에 보이는 스킬: 그 방에서 많이 나옴. 이미 키우는 것이 자주 나오게 */
function gFeat(used){const have=[...ownW(),...skAll().filter(q=>!q.own).map(q=>q.w),...R.g.bag.map(q=>q.w)],c=R.g.pool.filter(w=>!used.includes(w));const h=c.filter(w=>have.includes(w));return pk(h.length&&Math.random()<.6?h:c)}
function gAdd(q){if(R.g.bag.length>=GB)return false;R.g.bag.push(q);return true}
function gDrop(e){if(e.obk||e.type==='boss'||TK.dn||TK.boss)return;const g=R.g,n=Math.min(5,R.n),put=(t,k)=>{const a=Math.random()*6.28;GD.push({w:gRoll(),t,x:e.x,y:e.y,vx:Math.cos(a)*(40+k*30),vy:Math.sin(a)*(30+k*20),t0:time})};
 if(e.nem){for(let i=0;i<3;i++)put(Math.min(3,gTier()+1),i);return}
 if(e.type==='elite'&&e.maxHp){put(Math.min(3,gTier()+1),0);return}
 if(++g.k%g.ev===0&&g.q<GQ[n]){g.q++;put(gTier(),0)}}
function gTick(dt){const M=TK.dn?1e9:120+(p.magnet||0)*.5;for(let i=GD.length-1;i>=0;i--){const q=GD[i],a=time-q.t0,k=Math.exp(-4*dt);q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=k;q.vy*=k;if(a<.45)continue;const dx=p.x-q.x,dy=p.y-q.y,D=Math.hypot(dx,dy);
  if(D<M&&R.g.bag.length<GB){q.v=Math.min(900,(q.v||120)+1400*dt);const m=Math.min(D,q.v*dt);q.x+=dx/(D||1)*m;q.y+=dy/(D||1)*m}
  if(D<26&&gAdd({w:q.w,t:q.t,b:null})){GD.splice(i,1);burst(p.x,p.y-20,gcol(q.w),7,130);snd('equip',.5);const d=$('.gc',hud);if(d){$('b',d).textContent=R.g.bag.length;$('span',d).style.backgroundImage=`url(${gic(q.w)})`;d.classList.remove('hit');void d.offsetWidth;d.classList.add('hit')}}}}
const gC={};/* 땅에 떨어진 스킬: 작은 판을 한 번 그려 두고 찍음 */
function fragArt(w,t){const k=w+t;if(gC[k])return gC[k];const im=gC['i'+w]||(gC['i'+w]=Object.assign(new Image(),{src:gic(w)}));if(!im.complete||!im.naturalWidth)return null;const v=document.createElement('canvas');v.width=v.height=128;const c=v.getContext('2d'),g=c.createRadialGradient(64,64,18,64,64,64);g.addColorStop(0,gcol(w));g.addColorStop(1,gcol(w)+'00');c.globalAlpha=.3+.16*t;c.fillStyle=g;c.fillRect(0,0,128,128);c.globalAlpha=1;c.beginPath();c.roundRect(30,30,68,68,17);c.save();c.clip();c.imageSmoothingQuality='high';c.drawImage(im,30,30,68,68);c.restore();
 if(t>1){c.fillStyle='#0a0612';c.beginPath();c.roundRect(76,76,30,28,9);c.fill();c.fillStyle='#ffd36b';c.font='900 22px "Titillium Web",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,91,91)}return gC[k]=v}
function drawFrag(q){const im=fragArt(q.w,q.t);if(!im)return;const a=time-q.t0,u=eo(a/.3),y=q.y-16-(a<.45?Math.sin(a/.45*Math.PI)*34:0)-Math.sin(time*3+q.x)*3,S=(54+q.t*5)*u;fieldShadow(ctx,q.x,q.y,26*u,9*u,.5);ctx.save();ctx.imageSmoothingQuality='medium';ctx.drawImage(im,q.x-S/2,y-S/2,S,S);ctx.restore()}

/* 장착 화면 */
const gTile=(q,at,c='')=>`<div class="gs ${c}" ${at} style="--c:${gcol(q.w)}"><div class="gt" style="background-image:url(${gic(q.w)})"></div><em>${q.t}</em></div>`;
const gEq=(i,s)=>s<0?{w:AGENTS[i].weapon,t:LV[i].l-1,b:LV[i].b}:EX[i][s];
function gSet(i,s,q){if(s<0)LV[i]={l:q.t+1,b:q.b};else EX[i][s]=q}
/* 같은 스킬 같은 단계 모으기: 끼운 것 먼저 */
function gSame(w,t){const L=[];for(const i of team)for(let s=-1;s<3;s++){const q=gEq(i,s);if(q&&q.w===w&&q.t===t)L.push({i,s})}R.g.bag.forEach((q,n)=>{if(q.w===w&&q.t===t)L.push({n})});return L}
function gPlan(){const B=R.g.bag,S=GS.bag;if(S.length===3)return{l:S.map(n=>({n})),w:S.every(n=>B[n].w===B[S[0]].w)?B[S[0]].w:null,t:B[S[0]].t};
 const one=(w,t)=>{if(t>=4)return null;const L=gSame(w,t);return L.length>=3&&L.some(x=>x.n!=null)?{l:L.slice(0,3),w,t}:null};
 if(S.length===1)return one(B[S[0]].w,B[S[0]].t);if(S.length===2)return null;if(GS.eq){const q=gEq(GS.eq.i,GS.eq.s);return q?one(q.w,q.t):null}
 const seen=new Set();let best=null;for(const q of B){const k=q.w+q.t;if(seen.has(k))continue;seen.add(k);const o=one(q.w,q.t);if(o&&(!best||o.t>best.t))best=o}return best}
function gear(){view='gear';window.__dpView=view;halt();hud.hidden=true;GS={bag:[],eq:null};R.g.bag.sort((x,y)=>y.t-x.t||R.g.pool.indexOf(x.w)-R.g.pool.indexOf(y.w));/* 높은 단계부터, 같은 것끼리 모음 */if(!R.g.fu)R.g.fu=[];gPaint()}
function gPaint(fx){const B=R.g.bag,op=gOpen(),pl=gPlan(),sq=GS.bag.length?B[GS.bag[GS.bag.length-1]]:GS.eq?gEq(GS.eq.i,GS.eq.s):null,own=ownW(),hl=new Set(pl&&(GS.bag.length===1||GS.eq)?pl.l.map(x=>x.n??'e'+x.i+','+x.s):[]),
  can=(i,s)=>sq&&GS.bag.length&&(own.includes(sq.w)?s<0&&AGENTS[i].weapon===sq.w&&sq.t>LV[i].l-1:s>=0&&s<op),fu=sq&&FUS.find(k=>{const F=FUSIONS[k],o=F.a===sq.w?F.b:F.b===sq.w?F.a:null;return o&&(skAll().some(q=>q.w===o))});
 const top=el.classList.contains('gx')?$('.bxg',el)?.scrollTop||0:0;
 screen(`<div class="gh">스킬 장착</div><div class="ga">${team.map(i=>`<div class="gr1" style="--c:${AGENTS[i].color}"><div class="gf" style="background-image:url(${A('p'+i+'.webp')})"></div><div class="g4">${[-1,0,1,2].map(s=>{const q=gEq(i,s),at=`data-gq="${i},${s}"`,c=(can(i,s)?'ok ':'')+(GS.eq&&GS.eq.i===i&&GS.eq.s===s||hl.has('e'+i+','+s)?'on ':'')+(fx===i+','+s?'fx ':'');return q?gTile(q,at,c):`<div class="gs e ${c}${s>=op?'lk':''}" ${at}></div>`}).join('')}</div></div>`).join('')}</div>
 <div class="bxg"><div class="gbh"><b>보관<i>${B.length} / ${GB}</i></b>${fuOpen().map(k=>`<span style="--c:${FUSIONS[k].color}">${FUSIONS[k].name}</span>`).join('')}</div><div class="gi2">${sq?`<b style="--c:${gcol(sq.w)}">${gName(sq)}</b><span>${fu?'융합 '+FUSIONS[fu].name:gDesc(sq)}</span>`:''}</div>
 <div class="gg5">${B.map((q,n)=>gTile(q,`data-gb="${n}"`,(GS.bag.includes(n)||hl.has(n)?'on ':'')+(fx===n?'fx':''))).join('')}${'<div class="gs e"></div>'.repeat(Math.max(0,GB-B.length))}</div></div>
 <div class="ggo"><div class="btn${pl?' rdy':' off'}" data-gm="1">3개 합치기</div><div class="btn pri" data-gn="1">${R.n+2}층으로</div></div>`,'gx');const b=$('.bxg',el);if(b)b.scrollTop=top}
/* 누르기: 보관 칸(최대 3개까지 고름), 요원 칸(끼우기, 빼기) */
function gTap(d){if(view!=='gear')return;const B=R.g.bag;
 if(d.gb!=null){const n=+d.gb,S=GS.bag;snd('ui');GS.eq=null;const k=S.indexOf(n);if(k>=0)S.splice(k,1);else if(S.length&&S.length<3&&B[S[0]].t===B[n].t&&B[n].t<4)S.push(n);else GS.bag=[n];gPaint();return}
 if(d.gq){const[i,s]=d.gq.split(',').map(Number),op=gOpen();
  if(GS.bag.length){const n=GS.bag[GS.bag.length-1],q=B[n],own=ownW().includes(q.w);
   if(own?(s>=0||AGENTS[i].weapon!==q.w||q.t<=LV[i].l-1):(s<0||s>=op)){snd('ui');if(s>=op)banner((s===1?'2층':'4층')+' 돌파 후 열림','','#ff9aa4');else if(own)banner(s<0&&AGENTS[i].weapon===q.w?'현재 단계가 더 높아요':'기본 스킬 칸에 끼우는 스킬','','#ff9aa4');return}
   B.splice(n,1);const old=gEq(i,s);/* 다른 요원이 같은 스킬을 쓰고 있으면 그것은 보관으로 */if(!own)for(const j of team)EX[j].forEach((x,k)=>{if(x&&x.w===q.w&&!(j===i&&k===s)){B.push(x);EX[j][k]=null}});
   if(old&&!(own&&old.t<1))B.push({...old});gSet(i,s,q);GS={bag:[],eq:null};snd('level',.7);gBranch(q,()=>{if(own)LV[i].b=q.b;gPaint(i+','+s)});return}
  const q=gEq(i,s);snd('ui');if(!q){if(s>=op)banner((s===1?'2층':'4층')+' 돌파 후 열림','','#ff9aa4');GS.eq=null;gPaint();return}
  if(GS.eq&&GS.eq.i===i&&GS.eq.s===s){if(s>=0&&B.length<GB){B.push(q);EX[i][s]=null}GS.eq=null}else GS.eq={i,s};gPaint();return}
 if(d.gm){const pl=gPlan();if(!pl)return;const at=pl.l.find(x=>x.n==null),q={w:pl.w||pk(R.g.pool),t:pl.t+1,b:at?gEq(at.i,at.s).b??null:null};
  const rm=pl.l.filter(x=>x.n!=null).map(x=>x.n).sort((a,b)=>b-a);for(const n of rm)B.splice(n,1);let fx;for(const x of pl.l)if(x.n==null&&x!==at)EX[x.i][x.s]=null;
  if(at){gSet(at.i,at.s,q);fx=at.i+','+at.s}else{B.push(q);fx=B.length-1}GS={bag:[],eq:null};snd(q.t>=4?'awaken':'level');gBranch(q,()=>{if(at&&at.s<0)LV[at.i].b=q.b;gPaint(fx)});return}
 if(d.gn){view='wait';arm();const nw=fuOpen().filter(k=>!R.g.fu.includes(k));R.g.fu.push(...nw);if(nw.length)fusionReveal(nw,next);else wipe(next)}}
/* 3단계가 되면 갈래를 고름 */
function gBranch(q,done){if(q.t<3||q.b!=null){done();return}const d=document.createElement('div');d.className='fs18x gxB';d.innerHTML=`<div class="wr"><div class="hd ct"><small>BRANCH</small><h1>${WEAPONS[q.w].name}</h1></div><div class="ds tr">${SKILL_TRAITS[q.w].map((t,n)=>`<div class="dr ${n%2?'L':'R'}" data-gx="${n}" style="--c:${gcol(q.w)};animation-delay:${n*.07}s"><div class="cd"></div><div class="gl"></div><div class="gi"><span class="gy"><img alt="" src="${gic(q.w)}"></span></div><div class="tx"><b>${t[0]}</b><span>${t[1].split(' / ')[0]}</span></div></div>`).join('')}</div></div>`;document.body.append(d);
 d.onclick=e=>{const t=e.target.closest('[data-gx]');if(!t)return;q.b=+t.dataset.gx;d.remove();snd('level');done()}}
/* 융합 개방 */
function fusionReveal(f,done){view='fuse';window.__dpView=view;const k=f[0],F=FUSIONS[k],ia=AGENTS.findIndex(a=>a.weapon===F.a),ib=AGENTS.findIndex(a=>a.weapon===F.b);hud.hidden=true;snd('awaken');
 const d=document.createElement('div');d.className='dpFu';d.style.setProperty('--c',F.color);d.innerHTML=`<div class="a" style="background-image:url(${A('p'+ia+'.webp')})"></div><div class="b" style="background-image:url(${A('p'+ib+'.webp')})"></div><div class="fl"></div><div class="n"><small>FUSION</small><b>${F.name}</b></div>`;document.body.append(d);setTimeout(()=>{done();d.classList.add('o');setTimeout(()=>d.remove(),320)},2000)}
function result(w){view='result';halt();const b={...R.bag},n=R.n;if(w==='win')add(b,mulL(bossLoot()).map(([k,v])=>[k,flat(k)?v:v*PB()]));if(w==='fail')for(const k in b)b[k]=R.on.length?0:Math.floor(b[k]/2);const rr=relRow(),pay={w,rooms:R.rm,pacts:R.px,brk:w==='win'?X.brk:0};if(p.drops)p.drops.length=0;R=null;if(!HOST&&(w!=='fail'||ls(b).length))LEFT.deep=Math.max(0,LEFT.deep-1);
 zfinish(pay,ls(b),(l,late)=>{snd(w==='fail'?'ui':'reward');
 screen(`<div class="bx tall" style="background-image:url(${A('p'+team[0]+'.webp')})"><div class="tt"><small>${w==='win'?'DEPTH 07 CLEAR':w==='out'?'WITHDRAWAL':'OPERATION FAILED'}</small><h1>${w==='win'?'작전 성공':w==='out'?'철수 완료':'작전 실패'}</h1></div></div><div class="tm sm">${team.map(i=>face(i)).join('')}</div>${w==='win'&&PC()?`<div class="tm2"><b>부위 파괴 ${PC()} / 2</b></div>`:''}${rr?rr.replace('own','own c'):''}${w==='fail'?nemLine():''}${late?'<div class="pf">연결되면 보상이 들어옵니다</div>':l.length?rwH(l):''}<div class="bgo"><div class="btn pri" data-go="home">${l.length?'받기':'확인'}</div></div>`,'rs')})}

/* ───── 2 침식 전선 ───── */
/* 섹터마다 3명 분대(요원은 한 곳에만), 최대 6섹터. 섹터가 요구하는 속성이 맞을수록 빨리 정화. 100%는 함락(탈환은 근원체전). 안정도 단계마다 보상 */
let H=null;const NB=s=>[s%5?s-1:-1,s%5<4?s+1:-1,s-5,s+5].filter(x=>x>=0&&x<20),want=s=>(s*3+1)%8;
const TIER=[[55,'credits',8000],[70,'cores',12],[85,'moduleTickets',2],[95,'prisms',50]];
function holdInit(){H={c:Array.from({length:20},(_,s)=>s===19?100:s===18?84:s===14?72:s===17?66:s===13?48:s===9?40:Math.max(4,(s/5|0)*14+s%5*4)),a:{12:[22,0,2],8:[5,20,26],17:[3,23,18]},sel:18,got:{}}}
const hit=(s,i)=>trait(i).includes(want(s)),rate=s=>{let v=1.4+(s/5|0)*.7;for(const q of NB(s))if(H.c[q]>=70)v+=1.2;for(const i of H.a[s]||[])v-=2.2+(hit(s,i)?1.9:0);return v};
const stab=()=>100-H.c.reduce((a,b)=>a+b)/20,busyAg=()=>new Set(Object.values(H.a).flat());
const sLoot=s=>{const c=1+(s/5|0)*.35;return H.c[s]>=100?[['credits',5000*c],['alloy',6*c],['moduleTickets',1]]:[['credits',2200*c],['alloy',2*c],['parts',25*c]]};
function holdScreen(){view='hold';halt();pvStage(false);if(!H)holdInit();
 screen(`<div class="bk" data-go="home"></div><div class="hd r"><small>CORROSION FRONT</small><h1>${nm(1)}<em class="lfh">${cnt('hold')}</em></h1><div class="st"><b></b><span>안정도</span></div></div>
 <div class="tb"><span class="tl"><i></i></span>${TIER.map((t,n)=>`<div class="tr1" data-ti="${n}" style="left:${t[0]}%"><img alt="" src="${A(t[1]+'.webp')}"><b>${t[2].toLocaleString()}</b></div>`).join('')}</div>
 <div class="mp">${[3,2,1,0].map(c=>`<div class="rw5"><em>${CH[c]}</em><div class="cs">${[0,1,2,3,4].map(i=>{const s=c*5+i,q=H.a[s];return `<div class="ss" data-sc="${s}"><span class="ph" style="background-image:url(${A('s'+s+'.jpg')})"></span><span class="er"></span>${q?.length?`<span class="af" style="background-image:url(${A('p'+q[0]+'.webp')})"></span>`:''}<b></b></div>`}).join('')}</div></div>`).join('')}</div><div class="hs"></div>`,'hl');holdPaint();holdSheet()}
function holdPaint(){if(view!=='hold')return;const st=stab();el.querySelectorAll('.ss').forEach(d=>{const s=+d.dataset.sc,c=H.c[s];d.style.setProperty('--e',c/100);d.classList.toggle('on',s===H.sel);d.classList.toggle('hot',c>=70&&c<100);d.classList.toggle('dead',c>=100);$('b',d).textContent=c>=100?'함락':Math.round(c)+'%'});
 $('.st b',el).textContent=Math.floor(st);$('.tl i',el).style.transform=`scaleX(${st/100})`;el.querySelectorAll('.tr1').forEach((d,n)=>{d.classList.toggle('ok',st>=TIER[n][0]&&!H.got[n]);d.classList.toggle('dn',!!H.got[n])});
 const q=$('.hs .er2 i',el);if(q){q.style.transform=`scaleX(${H.c[H.sel]/100})`;$('.hs .pc',el).textContent=Math.round(H.c[H.sel])+'%'}}
let hslot=0;
function holdSheet(pick){const s=H.sel,q=H.a[s]||[],r=rate(s),dead=H.c[s]>=100,w=want(s),f=fusOf(q),bz=busyAg();$('.hs',el).innerHTML=pick?`<div class="pl two">${ownL().sort((a,b)=>hit(s,b)-hit(s,a)).map(i=>`<div class="mf${bz.has(i)?' us':''}${hit(s,i)?' wk':''}" data-as="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${AGENTS[i].name}</b></div>`).join('')}</div>`:
 `<div class="in"><div class="tx"><h2>${STAGES[s].name}</h2><div class="er2"><i></i></div><div class="ln"><b class="pc"></b>${dead?'':`<span class="${r>0?'up':'dn'}">하루 ${r>0?'+':'−'}${Math.abs(r*3.6).toFixed(0)}%</span>`}</div><div class="wt" style="--c:${TRAIT_COLORS[w]}">${TRAITS[w]} 유리</div></div>
 <div class="q3">${[0,1,2].map(n=>q[n]!=null?`<div class="mf${hit(s,q[n])?' wk':''}" data-pick="${n}"><span style="background-image:url(${A('p'+q[n]+'.webp')})"></span></div>`:`<div class="mf pls" data-pick="${n}"><span></span></div>`).join('')}</div></div>
 <div class="hb2"><div class="btn" data-auto="1">자동 편성</div><div class="btn ${dead?'red':'pri'}${spent('hold')?' off':''}" data-sortie="1">${dead?'탈환':'직접 출격'}<span class="mi">${sLoot(s).slice(0,3).map(([k])=>`<img alt="" src="${A(k+'.webp')}">`).join('')}</span></div></div>`;holdPaint()}
function holdAuto(s){const free=ownL().filter(i=>!busyAg().has(i)||(H.a[s]||[]).includes(i)),sc=t=>t.reduce((a,i)=>a+(hit(s,i)?2:0),0)+fusOf(t).length*1.5;if(free.length<3)return free;let best=null,bs=-1;for(let a=0;a<free.length;a++)for(let b=a+1;b<free.length;b++)for(let c=b+1;c<free.length;c++){const t=[free[a],free[b],free[c]],v=sc(t);if(v>bs){bs=v;best=t}}return best}
function holdPut(s,q){if(!q?.length){banner('배치할 요원 없음','CORROSION FRONT','#ff9aa4');return false}if(!H.a[s]&&Object.keys(H.a).length>=6){banner('최대 6개 섹터','CORROSION FRONT','#ff9aa4');return false}H.a[s]=q;sendA();return true}
setInterval(()=>{if(view!=='hold'||!H||document.hidden)return;const r=H.c.map((_,s)=>rate(s));H.c=H.c.map((c,s)=>c>=100?100:cl(c+r[s]*(HOST?.15*.4/3600:.1),0,100));holdPaint()},400);
function holdSortie(){const s=H.sel;if(!(H.a[s]||[]).length&&!holdPut(s,holdAuto(s)))return;let T=[...H.a[s]];if(T.length<3){for(const i of holdAuto(s)||[])if(T.length<3&&!T.includes(i))T.push(i);H.a[s]=T}
 wipe(async()=>{if(HOST){spin(1);try{applyZ(await HOST.assign(Object.fromEntries(Object.entries(H.a).map(([k,v])=>[k,v.map(aid)]))));H.sel=s}catch(e){spin(0);banner(...zerr(e),'#ff9aa4');void zsync();return}}if(!await zbegin('hold',{s})){H.sel=s;holdScreen();return}H.sel=s;const dead=H.c[s]>=100;await deploy(T,s);p.maxHp=p.hp=Math.round(p.maxHp*1.5);TK={};arm(4);view='fight';window.__dpView=view;const sc=STAGES[s].scale,nem=!dead&&H.c[s]<60&&(N.lv>1||!N.met||Math.random()<.45)?{k:2.4}:null,back=(ok,lost)=>wipe(()=>{const l=ls(add(add({},sLoot(s).map(([k,v])=>[k,v*(dead&&!flat(k)?PB():1)])),nem?.end==='win'?nem.l:[])),cv=TK.fcv??H.c[s];if(!HOST){if(ok){H.c[s]=dead?35:Math.max(0,Math.round(cv-40));LEFT.hold=Math.max(0,LEFT.hold-1)}else if(lost){H.c[s]=100;delete H.a[s]}}halt();
  zfinish({w:ok?'win':lost?'lost':'fail',cv:Math.round(cv*100)/100,brk:dead?X.brk:0},l,(r,late)=>{H.sel=s;holdScreen();if(late)banner('연결되면 보상이 들어옵니다','','#d7bcff');else if(ok&&r.length)got(r,dead?'섹터 탈환':'침식 정화')})});
 battle(dead?{title:STAGES[s].name,boss:true,bossHp:32000,hpK:2/sc,spd:1.3,con:2.2,cap:28,win:()=>back(true),lose:()=>back(false)}:{title:STAGES[s].name,nem,goal:'seal',obs:3,obh:1,sgap:2.1,cor:{v0:H.c[s],up:(100-H.c[s])/200+.07,cut:Math.round(8+H.c[s]*.12)},lost:()=>back(false,true),gap:.42,cap:46,spd:1.3,con:1.25,hpK:2.3/sc,elites:0,win:()=>back(true),lose:()=>back(false)})})}

/* ───── 3 근원체 요격 ───── */
const PH=[['장막',1],['장갑',0],['본체',5]];const RB=[4,9,11,19];let rb=1,rd=0,rs=0,rslot=0,rt=[[3,23,18],[0,22,2],[5,1,20]],rpick=false;
/* 등급: 걸린 시간. 보상 배율 S 1.5, A 1.25, B 1, C 0.8 */
const GR=[['S',38,1.5,'#ffd36b'],['A',52,1.25,'#c78bff'],['B',70,1,'#6fb2ee'],['C',999,.8,'#a99fb8']],gOf=t=>GR.findIndex(g=>t<=g[1]);
const raidLoot=(d,g)=>add({},[['credits',[6000,11000,18000][d]*GR[g][2]],['alloy',[6,11,18][d]*GR[g][2]],['tacticalData',[6,11,18][d]*GR[g][2]],['residualCore',[8,15,25][d]*GR[g][2]],...(d===2||g===0?[['moduleTickets',d===2&&g===0?2:1]]:[])]);
const fit=(T,k)=>T.filter(i=>trait(i).includes(PH[k][1])).length;
function raidScreen(fresh){view='raid';const s=RB[rb];
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="pr"><em>${cnt('raid')}</em>${ricons([...(rd===2?['blackstone']:[]),...ls(raidLoot(rd,0)).map(x=>x[0])])}</div><div class="tt0"><small>INTERCEPT</small><h1>${STAGES[s].name}</h1></div><div class="nx" data-rb="1"></div><div class="nx p" data-rb="-1"></div><div class="sh rd">
 ${rpick?`<div class="tm">${rt[rs].map((i,n)=>face(i,n===rslot?'on':'')).join('')}</div><div class="fur">${fusOf(rt[rs]).map(fuTag).join('')||'<span class="no">융합 조합 없음</span>'}</div><div class="pl two">${ownL().map(i=>{const a=AGENTS[i],o=rt[rs].filter((_,n)=>n!==rslot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k)),u=rt.some((t,k)=>k!==rs&&t.includes(i));return `<div class="mf${u||rt[rs].includes(i)?' us':''}${x?' fz':''}${trait(i).includes(PH[rs][1])?' wk':''}" data-rp="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div><div class="btn pri go" data-rok="1">확인</div>`
 :`<div class="rows">${rt.map((T,k)=>`<div class="rr${k===rs?' on':''}" data-rs="${k}"><div class="ph"><small>PHASE 0${k+1}</small><b>${PH[k][0]}</b><span style="--c:${TRAIT_COLORS[PH[k][1]]}">${TRAITS[PH[k][1]]} 약점</span></div><div class="ff">${T.map((i,n)=>`<div class="mf${trait(i).includes(PH[k][1])?' wk':''}" data-rf="${k},${n}"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div></div>`).join('')}</div><div class="df">${DIFF.map((d,i)=>`<span data-rd="${i}" class="${i===rd?'on':''}">${d.name}</span>`).join('')}</div><div class="btn red go${spent('raid')?' off':''}" data-go="raidStart">출격</div>`}</div>`,'sq rdv');
 preview.p=preview(rt[rs],s,4,{boss:true,fresh})}
async function raidStart(){const s=RB[rb];if(!await zbegin('raid',{rb,rd,squads:rt.map(t=>t.map(aid))}))return raidScreen(true);await deploy(rt[0],s,rd);const D0=p.damage;let k=0;const set=n=>{SQ=[];formation(rt[n]);p.cooldowns={};TK.g={};arm(4);for(const m of SQ)m.sw=m.o?time+1:1e9;p.damage=D0*(.8+.3*fit(rt[n],n));TK.title=`PHASE 0${n+1} ${PH[n][0]}`;if(boss&&n){boss.castUntil=time;boss.weakUntil=time+4;hazards.length=0}};p.maxHp=p.hp=Math.round(p.maxHp*2.4);set(0);view='fight';window.__dpView=view;
 battle({title:'PHASE 01 '+PH[0][0],lv:100,boss:true,limit:90+2*ZR(3),gr:1,stg:[.9,.56,.24],stgk:[.1,.082,.068][rd],bossHp:[34000,50000,68000][rd],hpK:1.4/STAGES[s].scale,spd:1.3,con:2+rd*.6,cap:20,onTick(){if(!boss)return;const q=boss.hp/boss.maxHp,n=q>.667?0:q>.334?1:2;if(n>k){k=n;for(const m of SQ){const o=m.o||p;burst(o.x,o.y,'#d7bcff',14,170)}set(k);banner(PH[k][0],'PHASE 0'+(k+1),TRAIT_COLORS[PH[k][1]]);shake=10;paintHud(true)}},
  win:()=>raidResult(true,time-TK.t0-1.2),lose:()=>raidResult(false)})}
function raidResult(w,t=99){view='rres';halt();const g=gOf(t),pc=PC(),sn=TK.sn||0,sa=TK.sa||0;zfinish(w?{w:'win',t:Math.round(t*10)/10,brk:X.brk}:{w:'fail'},w?ls(Object.fromEntries(Object.entries(raidLoot(rd,g)).map(([k,v])=>[k,flat(k)?v:Math.round(v*PB())]))):[],(l,late)=>raidRes2(w,t,g,l,late,pc,sn,sa))}
function raidRes2(w,t,g,l,late,pc,sn,sa){const s=RB[rb];if(!HOST)LEFT.raid=Math.max(0,LEFT.raid-(w?1:0));snd(w?'reward':'ui');screen(`<div class="bx tall" style="background-image:url(${A('s'+s+'.jpg')})"><img class="bs${w?' dn':''}" alt="" src="${A('g'+(8+rb)+'.webp')}"><div class="tt"><small>${w?'SOURCE CONTAINED':'INTERCEPT FAILED'}</small><h1>${w?'격리 성공':'격리 실패'}</h1></div>${w?`<div class="gr" style="--c:${GR[g][3]}">${GR[g][0]}</div>`:''}</div>${w?`<div class="tm2"><b>${t.toFixed(1)}초</b><b>파괴 ${pc} / 2</b><b>저지 ${sn} / ${sa}</b></div>`:''}<div class="nine">${rt.flat().map(i=>`<div class="mf"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div>${late?'<div class="pf">연결되면 보상이 들어옵니다</div>':w?rwH(l):''}<div class="bgo"><div class="btn pri" data-go="raid">${w?'받기':'확인'}</div></div>`,'rs')}

/* ───── 입력 ───── */
el.addEventListener('click',e=>{if(busy)return;const t=e.target.closest('[data-go],[data-ch],[data-p],[data-door],[data-sc],[data-pick],[data-as],[data-sortie],[data-rs],[data-rf],[data-rp],[data-rok],[data-rd],[data-rb],[data-gb],[data-gq],[data-gm],[data-gn],[data-out],[data-ti],[data-auto],[data-alt],[data-pc],[data-hlp],[data-exit],.tm .fc');if(!t)return;const d=t.dataset;try{unlockAudio()}catch(_){}
 if(d.hlp){helpBox();return}if(d.exit){HOST?.exit();return}if(d.gm&&t.classList.contains('off'))return;if(t.classList.contains('off')){snd('ui');banner('오늘 횟수를 모두 썼어요','','#ff9aa4');return}

 if(d.go==='nem'){wipe(nemScreen);return}if(d.go==='nemGo'){wipe(nemHunt);return}
 if(d.go){if(d.go==='home')wipe(home);if(d.go==='deep'||d.go==='squad')wipe(()=>squadScreen(true));if(d.go==='deepStart')wipe(deepStart);if(d.go==='hold')wipe(async()=>{if(HOST){spin(1);try{applyZ(await HOST.status())}catch(e){banner(...zerr(e),'#ff9aa4');return}finally{spin(0)}}holdScreen()});if(d.go==='raid'){rpick=false;wipe(()=>raidScreen(true))}if(d.go==='raidStart')wipe(raidStart);return}
 if(d.ch){if(!unl(+d.ch)){snd('ui');banner('아직 열리지 않은 챕터','','#ff9aa4');return}chap=+d.ch;squadScreen(true);return}if(d.p){pickAgent(+d.p);return}if(d.door){enter(+d.door);return}
 if(d.sc){H.sel=+d.sc;holdSheet();return}if(d.gb!=null||d.gq||d.gm||d.gn){gTap(d);return}if(d.out){outBox();return}if(d.alt){wipe(pact);return}if(d.pc){pactGo(d.pc);return}
 if(d.ti){const n=+d.ti;if(stab()>=TIER[n][0]&&!H.got[n]){H.got[n]=1;if(HOST){holdPaint();HOST.tier(n).then(z=>{const q=H.sel;applyZ(z);H.sel=q;got(ls(z.rewards),'안정도 '+TIER[n][0]+'%');holdPaint()}).catch(()=>void zsync());return}got([[TIER[n][1],TIER[n][2]]],'안정도 '+TIER[n][0]+'%');holdPaint()}return}
 if(d.auto){if(holdPut(H.sel,holdAuto(H.sel)))holdScreen();return}
 if(d.pick){hslot=+d.pick;holdSheet(true);return}
 if(d.as){const i=+d.as,s=H.sel,old=(H.a[s]||[])[hslot];for(const k in H.a){const x=H.a[k].indexOf(i);if(x>=0){if(old!=null&&old!==i)H.a[k][x]=old;else if(old!==i)H.a[k].splice(x,1);if(!H.a[k].length)delete H.a[k]}}const q=[...(H.a[s]||[])];if(old!==i){if(q[hslot]!=null)q[hslot]=i;else q.push(i);holdPut(s,[...new Set(q)])}else sendA();holdScreen();return}
 if(d.sortie){holdSortie();return}
 if(d.rf){const[k,n]=d.rf.split(',').map(Number);rs=k;rslot=n;rpick=true;raidScreen();return}if(d.rs){if(rs!==+d.rs){rs=+d.rs;raidScreen()}return}if(d.rok){rpick=false;raidScreen();return}if(d.rd){rd=+d.rd;raidScreen();return}if(d.rb){do rb=(rb+ +d.rb+4)%4;while(!unl(rb));raidScreen(true);return}
 if(d.rp){const i=+d.rp,sl=$('.pl',el).scrollLeft;for(let k=0;k<3;k++){const n=rt[k].indexOf(i);if(n>=0){if(k===rs&&n===rslot)return;rt[k][n]=rt[rs][rslot];break}}rt[rs][rslot]=i;rslot=(rslot+1)%3;raidScreen();$('.pl',el).scrollLeft=sl;return}
 if(t.classList.contains('fc')){const n=[...t.parentNode.children].indexOf(t);const sl=$('.pl',el)?.scrollLeft;if(view==='squad'){slot=n;squadScreen()}else if(view==='raid'){rslot=n;raidScreen()}const q=$('.pl',el);if(q&&sl)q.scrollLeft=sl}});
hud.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-s],[data-a],[data-f]');if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.a)pauseBox();else if(t.dataset.f)ult(t.dataset.f);else swap(+t.dataset.s)});
fb.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-pt]');if(!t)return;e.preventDefault();e.stopPropagation();const i=+t.dataset.pt;if(!(X.brk>>i&1)){X.foc=i;snd('ui');partHud()}});
setInterval(()=>{fb.hidden=hud.hidden},100);
window.__dp={X,N,Z:{zkind,zpaint},get s(){return{view,R,lv:JSON.stringify(LV),busy,mode,hp:p?.hp,max:p?.maxHp,kills,need:p?.runGoal,count:TK.count?.(),boss:boss&&[boss.hp,boss.maxHp],sq:SQ.map(m=>[m.i,!!m.o]),fu:p&&Object.keys(p.fusions||{}),rel:p?.artifacts?.length,en:enemies?.length,H}},go:f=>eval(f)};
const boot=setInterval(()=>{try{if(HOST&&!document.querySelector('#panel'))return;if(typeof start!=='function'||typeof AGENTS==='undefined'||!FUSIONS.nf01||typeof agentSpriteRows==='undefined')return;clearInterval(boot);try{window.aiuBoot?.finish()}catch(_){}document.getElementById('aiuBoot')?.remove();{/* 근원체 등장 띠(맨 위 캔버스)가 창과 결과 화면을 덮지 않게 */const q=()=>document.body.classList.toggle('dpQt',hud.hidden||!!document.querySelector('.dpPs,.dpGot'));new MutationObserver(q).observe(document.body,{childList:true});new MutationObserver(q).observe(hud,{attributes:true,attributeFilter:['hidden']});q()}if(HOST){Object.assign(profile,HOST.save.profile);Object.assign(progression,HOST.save.progression);progression.shop={...(progression.shop||{}),stock:{}};applyZ(HOST.first);ownTeams();saveProgress=saveProfile=queueCloud=function(){};const ms=moduleCombatSnapshot;moduleCombatSnapshot=function(x){try{return serverModuleCombatSnapshot(ZT.module)}catch(e){console.warn(e);return ms(x)}}}else{progression.owned=AGENTS.map(a=>a.id)}if(HOST){const rd0=damage,rt0=currentDamageTaken;damage=function(e,n,...r){if(e&&typeof n==='number')n*=(1+.02*ZR(0))*(e.nem?1+.03*ZR(1):1)*(RUN?.kind==='deep'?1+.03*ZR(4):1);return rd0.call(this,e,n,...r)};currentDamageTaken=function(){return rt0.apply(this,arguments)*(1-.02*ZR(2))}}progression.sectorUnlocked=19;document.body.append(el,hud);document.body.classList.add('dpOn');install();home();HOST?.ready()}catch(e){console.warn(e)}},HOST?60:200);
/* 휴대폰 뒤로가기: 창 닫기, 전투 중이면 일시정지, 첫 화면이면 본부로 */
if(HOST)window.aiuZeroBack=()=>{if(busy||zb||TK.cut||$('.dpSp',document))return;const d=$('.dpHp',document)||$('.dpGot',document);if(d){d.remove();return}const q=$('.dpPs',document);if(q){q.querySelector('[data-x="1"]')?.click();return}if(view==='fight'){pauseBox();return}if(view==='home'){HOST.exit();return}if(view==='pact'){pactGo('back');return}const b=$('.bk',el);if(b&&!el.hidden){b.click();return}if(view==='doors'&&R?.n)outBox()};
/* ───── 전투 화면(2026-12-25 시안 2번), 융합 등장, 처형자 정면 등장, 콘텐츠 진입 격리문 ─────
   원본 tools/ui/zero_hud1225/r5. 앞에서 만든 paintHud, partInit, partHud, nemCut, ult, wipe를 새 것으로 바꿈 */
(()=>{
/* 융합 등장과 콘텐츠 진입. 연기, 빛, 그림이 빨려드는 움직임을 WebGL로 실시간으로 그림 */
const ZFX=(()=>{
const NO=`precision highp float;uniform vec2 R;uniform float t,q;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
/* 융합: 두 속성의 연기가 양쪽에서 밀려와 가운데서 부딪힘 */
const FUSE=NO+`uniform vec3 A,B;uniform float Y,Hh;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2((u.x-.5)*as,u.y-Y);float s=sign(p.x),ax=abs(p.x);
 float in_=smoothstep(0.,.30,q),out_=smoothstep(.80,1.,q),hit=smoothstep(.27,.33,q);
 /* 가운데로 흐름 */
 float d,d2;{float sx=p.x-(F(vec2(p.y*7.,t*2.2))-.5)*.16;float mx=smoothstep(-.05,.05,sx);vec2 f=vec2(p.x*2.3-t*1.9,p.y*5.2);vec2 w=vec2(F(f*1.1+t*.35),F(f*1.1+9.1-t*.3))-.5;float a1=F(f+w*2.1),a2=F(f*2.3+w*3.2+a1);f=vec2(p.x*2.3+t*1.9+40.,p.y*5.2+7.);w=vec2(F(f*1.1+t*.35),F(f*1.1+9.1-t*.3))-.5;float b1=F(f+w*2.1),b2=F(f*2.3+w*3.2+b1);d=mix(a1,b1,mx);d2=mix(a2,b2,mx);}
 float seam=p.x-(F(vec2(p.y*7.,t*2.2))-.5)*.16*hit;
 /* 찢긴 위아래 가장자리: 가로로 쓸린 붓 자국 */
 float tear=(F(vec2(p.x*3.2,p.y*2.+t*.6))-.5)*.17+(n(vec2(p.x*7.,p.y*46.+t))-.5)*.05;
 float hh=Hh*(1.-out_*out_*.93);float band=1.-smoothstep(hh-.055,hh+.03,abs(p.y)+tear);
 float front=1.-smoothstep(-.05,.10,(1.-in_)*as*.62-ax+(d-.5)*.34);
 float al=band*front*(1.-smoothstep(.93,1.,q));
 al*=1.-smoothstep(as*.5*(1.-out_)+.02,as*.5*(1.-out_)+.22,ax)*step(.001,out_);
 vec3 c=mix(A,B,smoothstep(-.09,.09,seam));
 float body=pow(clamp(d*1.25-.12,0.,1.),2.3),hot=pow(clamp(d2*1.5-.42,0.,1.),3.);
 vec3 o=c*(.07+body*1.75)+mix(c,vec3(1),.3)*hot*1.25;
 o*=mix(.42,1.,smoothstep(hh,.0,abs(p.y)));
 /* 부딪히는 자리 */
 float k=hit*(1.-out_*.2);float fl=smoothstep(.27,.32,q)*(1.-smoothstep(.32,.55,q));float r=length(vec2(seam,p.y*.5));
 vec3 m=mix(A,B,.5)*.75+.25;o+=m*exp(-abs(seam)*mix(34.,15.,fl))*(.3+d2*.8)*k*.75;o+=m*exp(-r*r*mix(60.,17.,fl))*(fl*.62+k*.12);float rr=dot(p,p);o+=m*exp(-rr*mix(150.,34.,smoothstep(.80,.93,q)))*out_*.95;
 al=max(al,min(1.,exp(-rr*34.)*out_*1.1)*(1.-smoothstep(.94,1.,q)));
 gl_FragColor=vec4(min(o,1.)*al,al);}`;
/* 문: 닫힐 때 이는 먼지와 틈에서 새는 빛. q 부딪힌 뒤 시간, op 열린 정도, lk 잠금 풀림 */
const DUST=NO+`uniform vec3 C;uniform float op,lk;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2((u.x-.5)*as,u.y-.5);float ax=abs(p.x);vec3 o=vec3(0.);float al=0.;
 if(q>0.){float w=.05+.42*(1.-exp(-q*3.2));vec2 f=vec2(ax*4.2-q*1.5,p.y*4.6+sign(p.x)*9.);float d=F(f+F(f*1.7-q)*1.4);float e=smoothstep(w,w*.12,ax+(d-.5)*.22)*smoothstep(.36,.72,d+.12)*exp(-q*2.3)*smoothstep(0.,.03,q);o+=vec3(.30,.27,.34)*e*.95+C*e*.22;al+=e*.85;}
 float gap=op*as*.54;float in_=smoothstep(gap+.004,gap-.004,ax)*step(.0005,op);
 float ray=pow(F(vec2(p.y*3.2+p.x*1.5,t*.8)),2.)*F(vec2(p.y*7.-ax*5.,-t*1.6)+4.);float k=lk*(1.-smoothstep(.35,1.,op));
 float sx=abs(ax-gap);float wd=.35+1.3*F(vec2(p.y*4.5,t*1.3));float fl=smoothstep(.30,.62,F(vec2(p.x*7.+p.y*2.,p.y*7.-t*1.1)));float g=exp(-sx*mix(60.,15.,lk)/wd)*(.15+fl*1.0+ray*.9)*k*(1.-op*.8);o+=(C*.95+.10)*g;al+=g*.55;
 float fg=F(vec2(p.x*4.,p.y*4.-t*1.2)+F(p*7.+t)*.9);float s=in_*(1.-smoothstep(.02,.62,op))*(.18+smoothstep(.35,.8,fg)*.8);o+=mix(vec3(.05,.03,.08),C*.75+.08,smoothstep(.4,.85,fg))*s;al+=s;
 gl_FragColor=vec4(min(o,1.),clamp(al,0.,1.));}`;
let cv,gl,PR={},TX={},IM={},raf=0,ok=null;
function init(){if(ok!=null)return ok;try{cv=document.createElement('canvas');cv.className='zfxC';gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return ok=false;const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 for(const [k,f] of[['fuse',FUSE],['dust',DUST]]){const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));PR[k]={P,u:{}}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=null;PR={};TX={}});return ok=true}catch(e){console.warn('zfx',e);return ok=false}}
const U=(k,n)=>PR[k].u[n]??=gl.getUniformLocation(PR[k].P,n),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function use(k,w,h){cv.width=Math.round(w);cv.height=Math.round(h);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PR[k].P);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniform2f(U(k,'R'),cv.width,cv.height)}
function load(src){return IM[src]??=new Promise((r,j)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IM[src];j(Error('image'))};i.src=src})}
function tex(src,i){if(TX[src]){gl.bindTexture(gl.TEXTURE_2D,TX[src]);return}const x=TX[src]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
/* f(지난 초)가 false면 끝 */
function run(f){cancelAnimationFrame(raf);const t0=performance.now();const go=()=>{let r=false;try{r=f((performance.now()-t0)/1000)}catch(e){console.warn(e)}if(r!==false)raf=requestAnimationFrame(go)};go()}
const draw=()=>gl.drawArrays(gl.TRIANGLES,0,3);
return{init,U,rgb,use,load,tex,run,draw,get cv(){return cv},get gl(){return gl}}})();

/* ── 융합 등장 ── a, b: {img, c}. at초에 부딪히고 dur초에 끝. go는 연출이 스킬로 넘어가는 순간 */
function zFuse(a,b,name,host,go,{dur=1.55,hold=1.2}={}){
 const d=document.createElement('div');d.className='zfuse';const n=[...name].length;d.style.cssText=`--a:${a.c};--b:${b.c};--d:${dur}s;--fs:${n>9?10.4:n>7?12.2:14}`;
 d.innerHTML=`<div class="st"><div class="p b"><i style="background-image:url(${b.img})"></i></div><div class="p a"><i style="background-image:url(${a.img})"></i></div><div class="nm" data-t="${name}">${name}</div></div>`;host.append(d);
 if(ZFX.init()){const c=ZFX.cv,k=Math.min(1,900/Math.max(innerWidth,innerHeight));d.prepend(c);const H=host.clientHeight||innerHeight,W=host.clientWidth||innerWidth;ZFX.use('fuse',W*k,H*k);const g=ZFX.gl;g.uniform3fv(ZFX.U('fuse','A'),ZFX.rgb(a.c));g.uniform3fv(ZFX.U('fuse','B'),ZFX.rgb(b.c));g.uniform1f(ZFX.U('fuse','Y'),.56);g.uniform1f(ZFX.U('fuse','Hh'),.205);
  ZFX.run(t=>{if(t>dur||!d.isConnected){return false}g.uniform1f(ZFX.U('fuse','t'),t+3);g.uniform1f(ZFX.U('fuse','q'),t/dur);ZFX.draw()})}else d.classList.add('nogl');
 setTimeout(go,hold*1000);setTimeout(()=>d.remove(),dur*1000);return d}

/* ── 콘텐츠 진입 ── 그림을 키우지 않음. kind 0 하강 1 봉쇄 2 격전 3 추격, -1 제로 섹터. f: 새 화면으로 바꾸는 함수 */
const ZC=['#9a4dff','#a98bff','#ff2a3a','#ff7a2a'],zcol=k=>ZC[k]||ZC[0],zw=s=>new Promise(r=>setTimeout(r,s*1000));
const box=h=>[h.clientWidth||innerWidth,h.clientHeight||innerHeight];
/* 1 격리문: 양쪽 문이 닫히고, 잠금이 돌아 풀리면 새 화면으로 열림 */
async function zGate(kind,r,f,host,P){const[W,H]=box(host),gh=Math.max(H,W*1.5),gw=gh*2/3,D=gw*.672,cy=H/2+(757/1536-.5)*gh,d=document.createElement('div');d.className='zgate';
 d.style.cssText=`--c:${zcol(kind)};--gh:${gh}px;--gw:${gw}px;--D:${D}px;--cy:${cy}px`;const lock=`<div class="lk"><i class="in"></i><i class="ot"></i>${P.icon?`<img alt="" src="${P.icon}">`:''}</div>`;
 d.innerHTML=`<div class="lf l"><b></b>${lock}</div><div class="lf r"><b></b>${lock}</div>`;host.append(d);const L=[...d.querySelectorAll('.lf')],A=(e,k,o)=>e.animate(k,{fill:'both',...o});
 const gl=ZFX.init();let ti=0,op=0,lk=0,t9=0;if(gl){const c=ZFX.cv,k=Math.min(1,560/Math.max(W,H));d.append(c);c.style.display='';ZFX.use('dust',W*k,H*k);const g=ZFX.gl;g.uniform3fv(ZFX.U('dust','C'),ZFX.rgb(zcol(kind)));ZFX.run(t=>{if(!d.isConnected)return false;const n=performance.now()/1000;/* 먼지가 가라앉은 뒤 기다리는 동안은 그리지 않음 */if(ti&&!lk&&n-ti>2.2){if(c.style.display!=='none')c.style.display='none';return}if(lk&&c.style.display)c.style.display='';g.uniform1f(ZFX.U('dust','t'),t+3);g.uniform1f(ZFX.U('dust','q'),ti?n-ti:0);g.uniform1f(ZFX.U('dust','op'),t9?op=Math.min(1,(e=>e*e*(3-2*e))(Math.min(1,(n-t9)/.5))):0);g.uniform1f(ZFX.U('dust','lk'),lk?Math.min(1,(n-lk)/.3):0);ZFX.draw()})}
 L.forEach((e,i)=>A(e,[{transform:`translateX(${i?104:-104}%)`},{transform:'none'}],{duration:250,easing:'cubic-bezier(.6,0,.95,.55)'}));await zw(.25);P.snd?.(0);ti=performance.now()/1000;
 A(d,[{transform:'none'},{transform:'translate(-2px,1px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:170});
 const ot=d.querySelectorAll('.ot'),inn=d.querySelectorAll('.in');ot.forEach(e=>A(e,[{transform:'rotate(-46deg) scale(1.32)',opacity:0},{transform:'rotate(-4deg) scale(1)',opacity:1,offset:.75},{transform:'rotate(0) scale(1)',opacity:1}],{duration:270,easing:'cubic-bezier(.2,.8,.3,1)'}));inn.forEach(e=>A(e,[{transform:'rotate(60deg)',opacity:0},{transform:'none',opacity:1}],{duration:270,easing:'ease-out'}));
 let ok=false;const job=(async()=>{await zw(.06);await f()})().finally(()=>ok=true);await zw(.33);
 /* 불러오는 중이면 안쪽 고리가 계속 돎 */if(!ok){const sp=[...inn].map(e=>e.animate([{transform:'none'},{transform:'rotate(360deg)'}],{duration:2600,iterations:Infinity}));await job.catch(()=>{});sp.forEach(a=>a.cancel())}
 lk=performance.now()/1000;P.snd?.(1);ot.forEach(e=>A(e,[{transform:'none'},{transform:'rotate(67.5deg)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));inn.forEach(e=>A(e,[{transform:'none',filter:'none'},{transform:'rotate(-90deg)',filter:'brightness(1.5)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));await zw(.31);
 t9=performance.now()/1000;L.forEach((e,i)=>A(e,[{transform:'none'},{transform:`translateX(${i?3:-3}%)`,offset:.16},{transform:`translateX(${i?108:-108}%)`}],{duration:500,easing:'cubic-bezier(.5,0,.35,1)'}));await zw(.52);d.remove();await job}
const PI={},pre=n=>{if(!PI[n]){PI[n]=new Image();PI[n].src=H(n)}};/* 미리 받아 두기 */
const H=n=>(window.AIU_ASSET_ROOT||'')+'hud/z/'+n+'.webp';/* 앱에서는 서버 그림 주소 */
let hvK='',cdMax={},tk0=null;
/* 위쪽에 보일 줄: 목표, 침식, 적 체력. 값은 모두 실제 전투 값 */
function hvRows(){const c=TK.count?String(TK.count()):'',L=[];const n=TK.nem?.e;
 if(TK.boss)L.push({k:'foe',l:'근원체',v:c.trim(),f:boss?boss.hp/boss.maxHp:1,i:H('eli')});
 else if(!TK.nem?.chase){const m=c.match(/^(\d+) \/ (\d+)/),q=c.match(/(\d+)%/),s=c.match(/(\d+)초/);if(s)cdMax.v=Math.max(cdMax.v||1,+s[1]);
  L.push({k:'goal',l:TK.goal==='seal'?'오벨리스크':TK.goal==='zone'?'점거':TK.hold?'방어':TK.elites?'정예':'섬멸',v:c,f:m?m[1]/m[2]:q?q[1]/100:s?s[1]/cdMax.v:0,i:TK.goal==='seal'?H('obe'):TK.goal==='zone'?H('alt'):H(TK.hold?'def':TK.elites?'eli':'sum'),n:m?+m[2]:0})}
 if(TK.cv!=null)L.push({k:'cor',l:'침식',v:Math.floor(Math.min(100,TK.cv))+'%',f:TK.cv/100,hot:TK.cv>=75});
 if(n&&!TK.nem.end)L.push({k:'foe',l:'처형자 LV '+N.lv,v:$('.nmb s',fb)?.textContent?$('.nmb s',fb).textContent+'초':'',f:n.hp/n.maxHp,i:H('exe')});
 return L}
const hvRow=r=>`<div class="hvr ${r.k}"><i class="g e"></i><i class="g f"></i>${r.k==='cor'?'':`<img class="ic" alt="" src="${r.i}">`}<div class="tx"><b>${r.l}</b><s></s></div></div>`;
const hvTg=(m,n,sk=1)=>`<div class="tg${m.o?'':' on'}" data-s="${n}" style="--c:${AGENTS[m.i].color}"><span class="im" style="background-image:url(${A('p'+m.i+'.webp')})"></span>${sk?`<i class="lkd"></i><em class="ls"></em><span class="sk">${glyph(AGENTS[m.i].weapon)}<i class="cd"></i></span>`:''}${(EX[m.i]||[]).some(Boolean)?`<span class="xs">${EX[m.i].filter(Boolean).map(q=>`<i style="background-image:url(${gic(q.w)})"></i>`).join('')}</span>`:''}</div>`;
const hvFu=(q=()=>1)=>Object.keys(p.fusions).filter((_,i)=>q(i)).map(id=>`<div class="fu" data-f="${id}" style="--c:${FUSIONS[id].color}">${glyph(id,'fusion')}<i class="cd"></i></div>`).join('');
const hvRl=()=>`<div class="rl">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]||''}">`).join('')}</div>`;
const PZ='<div class="pz" data-a="pause"><i></i><i></i></div>',HPB='<div class="hp"><div class="br"><u></u></div><span></span></div>';
paintHud=function(force){if(!p||!SQ.length)return;if(TK!==tk0){tk0=TK;cdMax={}}const L=hvRows(),k=SQ.map(m=>m.i+(m.o?'':'*'))+Object.keys(p.fusions)+p.artifacts.map(a=>a.key)+L.map(r=>r.k+r.l)+(R?.fw||'')+Object.values(EX).map(l=>l.map(q=>q?q.w:'')).join();
 const me=SQ.findIndex(m=>!m.o),mt=SQ.map((m,n)=>[m,n]).filter(([m])=>m.o);
 if(force||k!==hvK||!$('.hp',hud)){const gc=R?.g?`<div class="gc"><span style="background-image:url(${gic(R.fw||R.g.pool[0])})"></span><b>${R.g.bag.length}</b></div>`:'';hvK=k;hud.className='hv2';for(const m of SQ)pre('b/'+AGENTS[m.i].id);const rows=`<div class="rws">${L.map(hvRow).join('')}</div>`;
  hud.innerHTML=`<div class="me">${hvTg(SQ[me],me,0)}${HPB}</div>${hvRl()}${PZ}${gc}${rows}<div class="sd">${mt.map(([m,n])=>hvTg(m,n)).join('')}<div class="fz">${hvFu()}</div></div>`;}
 const v=f=>(3+94*cl(f,0,1)).toFixed(1);
 hud.style.setProperty('--hp',v(p.hp/p.maxHp));const h=$('.hp',hud);h.classList.toggle('low',p.hp/p.maxHp<.3);$('span',h).textContent=Math.ceil(cl(p.hp,0,1e6))+' / '+Math.round(p.maxHp);
 L.forEach(r=>{const d=$('.hvr.'+r.k,hud);if(!d)return;{const q=r.k==='foe'?[14.6,96.1]:[21.1,94.4];d.style.setProperty('--v',(q[0]+(q[1]-q[0])*cl(r.f,0,1)).toFixed(2)+'%')}const s=$('s',d);if(s.textContent!==r.v)s.textContent=r.v;d.classList.toggle('hot',!!r.hot)});
 /* 초상화의 어두움과 숫자 = 교대할 수 있을 때까지 남은 시간, 스킬 아이콘의 어두움 = 스킬 대기 */
 hud.querySelectorAll('.tg').forEach(d=>{const m=SQ[+d.dataset.s];if(!m||!m.o||!$('.sk',d))return;const w=AGENTS[m.i].weapon,c=(m.o.cooldowns[w]||0)/as(m,()=>skillCooldown(w)),lf=Math.max(0,(m.sw||0)-time);sync(m);if(m.sw!==m.sw0){m.sw0=m.sw;m.swm=Math.max(.1,lf)}
  $('.cd',d).style.setProperty('--k',cl(c,0,1)*100+'%');$('.lkd',d).style.setProperty('--k',cl(lf/m.swm,0,1)*100+'%');const t=lf>0?String(Math.ceil(lf)):'',e=$('.ls',d);if(e.textContent!==t)e.textContent=t;d.classList.toggle('lk',lf<=0)});
 hud.querySelectorAll('.fu').forEach(d=>{const g=TK.g?.[d.dataset.f]||0;$('.cd',d).style.setProperty('--k',(1-g)*100+'%');d.classList.toggle('rdy',g>=1)})};
/* 근원체 부위: 새 부위 그림과 작은 칸. 부수면 어둡게 */
const pi0=partInit;partInit=function(){pi0();const c=bch();fb.querySelectorAll('.pts>div').forEach((d,i)=>{const n=PT[c][i];d.innerHTML=`<i class="g e"></i><i class="g f"></i><img alt="" src="${H('p'+c+i)}"><b>${n}</b><em hidden></em><u hidden></u>`});partHud()};
const ph0=partHud;partHud=function(){ph0();fb.querySelectorAll('.pts>div').forEach((d,i)=>d.style.setProperty('--v',(85*cl(X.brk>>i&1?0:X.ph[i],0,1)).toFixed(1)+'%'))};
/* 처형자 등장: 정면 그림이 화면을 채움 */
nemCut=function(){halt();TK.cut=1;snd('awaken');const d=document.createElement('div');d.className='nmc exeC';d.innerHTML=`<div class="pic"></div><div class="glow"></div><div class="sm a"></div><div class="sm b"></div>${Array.from({length:16},(_,i)=>`<i style="left:${(i*37+11)%100}%;--d:${(i*.13%1.1).toFixed(2)}s;--s:${(3+i*7%5)}px;--x:${(i*53%80)-40}px"></i>`).join('')}<div class="nn"><small>LV ${N.lv}</small><b${N.lv>1?' style="--fz:13vw"':''}>${N.lv>1?'처형자의 귀환':'처형자'}</b></div>`;document.body.append(d);
 fb.innerHTML=`<div class="nmb"><b>처형자</b><em>LV ${N.lv}</em><s></s><i><u></u></i></div>`;setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),380);TK.cut=0;if(mode==='deep'&&view==='fight'){mode='play';last=performance.now()}},1900)};
/* 융합 등장 */
const zp=i=>({img:H('b/'+AGENTS[i].id),c:AGENTS[i].color});
ult=function(k){if(mode!=='play'||!TK.g||(TK.g[k]||0)<1||!p.fusions[k])return;TK.g[k]=0;const F=FUSIONS[k],ia=SQ.find(m=>AGENTS[m.i].weapon===F.a).i,ib=SQ.find(m=>AGENTS[m.i].weapon===F.b).i,tk=TK;halt();TK.cut=1;snd('awaken',.9);
 zFuse(zp(ia),zp(ib),F.name,document.body,()=>{if(TK!==tk)return;TK.cut=0;if(view!=='fight')return;for(let i=0;i<3;i++)BQ.push({k,mul:2.6,at:time+i*.32});/* 연출 중에 일시정지를 눌렀으면 이어서 할 때 나감 */if(mode==='deep'&&!hud.hidden&&!$('.dpPs',document)){mode='play';last=performance.now()}})};
/* 콘텐츠 진입: 첫 화면 카드에서 들어갈 때만 */
let PEND=null;const wipe0=wipe;el.addEventListener('click',e=>{const t=e.target.closest('.md[data-go]');PEND=view==='home'&&t&&!t.classList.contains('off')?{k:['deep','hold','raid','nem'].indexOf(t.dataset.go),r:t.getBoundingClientRect()}:null},true);
let cold=0;{const dr=draw;draw=function(){if(cold)return;/* 숨겨 둔 원래 전투 표시는 갱신하지 않음 */hudAt=last;if(p&&p.hp>p.maxHp)p.hp=p.maxHp;return dr.apply(this,arguments)};updateXpVisual=()=>{};syncHudCover=()=>0}
wipe=function(f){const P=PEND;PEND=null;if(!P||P.k<0)return wipe0(f);if(busy)return;busy=true;zGate(P.k,P.r,async()=>{preview.p=null;/* 문에 완전히 가려진 동안 뒤 화면은 합성에서 뺌 */document.body.classList.add('zHid');try{await f();if(preview.p){await Promise.race([preview.p,new Promise(q=>setTimeout(q,7000))]);await calm(1600)}}catch(e){console.error(e)}
  /* 문이 열리는 0.5초 동안은 뒤의 전투를 멈춰 둠 */if(PV&&mode==='play'){mode='setup';cold=1}document.body.classList.remove('zHid');await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)))},document.body,{icon:H(['sum','obe','eli','exe'][P.k]),snd:i=>snd(i?'shield':'awaken',i?.5:.8)}).catch(e=>console.warn(e)).finally(()=>{busy=false;if(cold){cold=0;if(PV&&mode==='setup'){mode='play';last=performance.now()}}})};
/* 문 뒤에서 첫 스킬 그림까지 만들어지고 화면이 고르게 나올 때까지 기다림(최대 ms) */
const calm=ms=>new Promise(q=>{const t0=performance.now();let l=t0,n=0;const g=()=>{const t=performance.now();n=t-l<26?n+1:0;l=t;if((n>=14&&t-t0>650)||t-t0>ms)q();else requestAnimationFrame(g)};requestAnimationFrame(g)});
/* 첫 화면에 있는 동안 편성 요원과 몬스터 그림을 미리 풀어 둠 */
const hp0=homePaint;homePaint=function(){hp0();setTimeout(()=>{if(view!=='home')return;for(const i of team)if(i!=null)void bake(sheet(i),216,180,.75);for(const k of[0,1,2,3,4,5,6,7])void bake(zimg(k),256+128*(k>5),256+128*(k>5),.62)},700)};
for(const n of['gl','gr','lo','li','sum','def','eli','exe','obe','alt','nx','tx',...['g_goal','g_cor','g_foe','g_part'].flatMap(x=>[x,x+'_e'])])pre(n);
/* 버튼에서 손가락을 끌면 이동으로 바뀜. 그대로 떼면 교대, 융합 */
let HD=null;hud.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-s],[data-f]');if(!t||mode!=='play')return;e.preventDefault();e.stopImmediatePropagation();if(HD)return;HD={id:e.pointerId,x:e.clientX,y:e.clientY,s:t.dataset.s,f:t.dataset.f,d:0};t.classList.add('dn');HD.t=t;try{hud.setPointerCapture(e.pointerId)}catch(_){}},true);
hud.addEventListener('pointermove',e=>{if(!HD||HD.id!==e.pointerId)return;const dx=e.clientX-HD.x,dy=e.clientY-HD.y;if(!HD.d&&!touch&&Math.hypot(dx,dy)>12){HD.d=1;HD.t.classList.remove('dn')}if(HD.d&&mode==='play')touch={id:HD.id,x:HD.x,y:HD.y,dx,dy}});
const hdUp=e=>{if(!HD||HD.id!==e.pointerId)return;const h=HD;HD=null;h.t.classList.remove('dn');if(h.d){if(touch?.id===h.id)touch=null}else if(e.type==='pointerup'){if(h.f)ult(h.f);else swap(+h.s)}};for(const n of['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(n,hdUp);
})();
})();
