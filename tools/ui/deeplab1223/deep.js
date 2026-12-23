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
function hero(c,r,s){const im=sheet(agentIndex);if(!im.complete||!im.naturalWidth)return false;const d=Math.abs(s.dirY)>.8,f=s.walk<.12?64+Math.floor(time*4)%8:!d?Math.floor(s.phase*32):(s.dirY<0?32:48)+Math.floor(s.phase*16),u=fieldActorScale*126/99;
 c.save();c.translate(p.x,p.y+15);c.scale(s.face*u,u);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(im,f%8*216,Math.floor(f/8)*180,216,180,-72,-110,144,120);c.restore();return true}
function as(m,f){const sp=p,si=agentIndex;p=m.o;agentIndex=m.i;try{return f()}finally{p=sp;agentIndex=si}}
const KEEP=new Set(['x','y','weapons','cooldowns','flameStream']);
function sync(m){for(const k of Object.keys(m.o))if(!KEEP.has(k)){p[k]=m.o[k];delete m.o[k]}}
function mateCast(m,dt){const rq=rifleQueue.splice(0),sz=skillZones.splice(0),ro=rifleOwner;
 as(m,()=>{rifleOwner=p;let near=null,b=p.range;for(const e of enemies){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<b&&onScreen(e)){b=d;near=e}}if(near)prepareOperative(near);tickWeapons(dt,near)});
 rifleQueue.unshift(...rq);skillZones.unshift(...sz);rifleOwner=ro;sync(m)}
const wlv=l=>l<=2?3:l===3?4:l===4?6:8
/* 요원별 단계 LV[i]={l,b}: 2 기본, 3 강화(융합 조건), 4 갈래, 5 진화. 숫자를 주면 셋 모두 그 단계로 맞춤 */
let LV={};
const defB=i=>{const w=AGENTS[i].weapon;for(const k of fusOf(SQ.map(m=>m.i))){if(FUSIONS[k].a===w)return FUSIONS[k].ta;if(FUSIONS[k].b===w)return FUSIONS[k].tb}return 0};
const fuOpen=()=>fusOf(SQ.map(m=>m.i)).filter(k=>SQ.every(m=>![FUSIONS[k].a,FUSIONS[k].b].includes(AGENTS[m.i].weapon)||LV[m.i].l>=3));
function setWeapons(){for(const m of SQ){const w={[AGENTS[m.i].weapon]:wlv(LV[m.i].l)};if(m.o)m.o.weapons=w;else p.weapons=w}}
function arm(lv){if(lv){LV={};for(const m of SQ)LV[m.i]={l:lv,b:null}}
 p.traitsChosen={};p.evolved={};for(const m of SQ){const L=LV[m.i],w=AGENTS[m.i].weapon;if(L.l>=4)p.traitsChosen[w]=L.b??=defB(m.i);if(L.l>=5)p.evolved[w]=true}
 setWeapons();const cd=p.cooldowns||{};p.fusions={};p.fusionMods={};p.fusionInherited={};TK.g=TK.g||{};
 fuOpen().forEach((k,n)=>{const F=FUSIONS[k],lo=Math.min(...SQ.filter(m=>[F.a,F.b].includes(AGENTS[m.i].weapon)).map(m=>LV[m.i].l));p.fusions[k]=Math.min(5,lo);p.fusionMods[k]={};p.fusionInherited[k]={damage:1.2,range:1.1,cool:.9,extra:1,duration:1,pull:0,branches:[F.ta,F.tb]};cd[k]??=.6+n*1.3;TK.g[k]??=.35});
 p.cooldowns=cd;for(const m of SQ)p.cooldowns[AGENTS[m.i].weapon]??=.3}
function formation(T,lead=0){SQ=T.filter(x=>x!=null).map((i,n)=>({i,n}));agentIndex=SQ[lead].i;SQ.forEach((m,n)=>{if(n===lead)return;const o=Object.create(p);o.x=p.x+(n%2?-52:52);o.y=p.y-14;o.cooldowns={[AGENTS[m.i].weapon]:.5+n*.45};o.weapons={};m.o=o;sheet(m.i)});sheet(agentIndex)}
function leadOf(){return SQ.find(m=>!m.o)}
/* 교대: 준비가 됐으면(5초) 들어오는 요원이 바로 강한 한 방(연계) */
let BQ=[];
function swap(n){const m=SQ[n],l=leadOf();if(!m||m===l||mode!=='play')return;const w=AGENTS[m.i].weapon,lw=AGENTS[l.i].weapon,o=Object.create(p);o.x=m.o.x;o.y=m.o.y;o.cooldowns={[lw]:Math.max(.3,p.cooldowns[lw]||0)};
 burst(p.x,p.y,AGENTS[m.i].color,18,190);burst(o.x,o.y,AGENTS[l.i].color,10,130);const ready=time>=(m.sw||0);l.o=o;delete m.o;agentIndex=m.i;l.sw=time+5;m.sw=1e9;setWeapons();
 if(ready){BQ.push({k:w,mul:2.4,at:time});say(WEAPONS[w].name,AGENTS[m.i].color,'연계')}else p.cooldowns[w]=Math.min(p.cooldowns[w]||0,.6);snd('shield',.6);paintHud(true)}
function say(t,c,s=''){hud.querySelector('.say')?.remove();const d=document.createElement('div');d.className='say';d.style.setProperty('--c',c);d.innerHTML=(s?`<small>${s}</small>`:'')+`<b>${t}</b>`;hud.append(d);setTimeout(()=>d.remove(),1100)}
/* 융합 필살: 게이지가 차면 아이콘을 눌러 발동. 잠깐 멈추고 두 요원 컷인, 이어서 그 융합이 세 번 강하게 나감 */
function ult(k){if(mode!=='play'||!TK.g||(TK.g[k]||0)<1||!p.fusions[k])return;TK.g[k]=0;const F=FUSIONS[k],ia=SQ.find(m=>AGENTS[m.i].weapon===F.a).i,ib=SQ.find(m=>AGENTS[m.i].weapon===F.b).i;halt();TK.cut=1;snd('awaken',.9);
 const d=document.createElement('div');d.className='dpCut';d.style.setProperty('--c',F.color);d.innerHTML=`<div class="bd"><span class="a" style="background-image:url(${A('p'+ia+'.webp')})"></span><span class="b" style="background-image:url(${A('p'+ib+'.webp')})"></span></div><b>${F.name}</b>`;document.body.append(d);
 setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),260);TK.cut=0;if(mode==='deep'&&!hud.hidden&&!$('.dpPs',document)){mode='play';last=performance.now();for(let i=0;i<3;i++)BQ.push({k,mul:2.6,at:time+i*.32});shake=10}},620)}
function followers(dt){const l=leadOf();if(!l)return;const s=operativePose(),f=s.walkFace||1;let k=0;for(const m of SQ){if(!m.o)continue;const o=m.o,tx=p.x+(k?f*-14+48:-f*50),ty=p.y+(k?30:-26),tx2=k?p.x-f*20+(f>0?-44:44):tx;k++;
  const dx=(k===2?tx2:tx)-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d>420){o.x+=dx;o.y+=dy}m.go=m.go?d>5:d>26;if(m.go){const v=Math.min(d/dt,Math.min(330,90+d*3.2));o.x+=dx/d*v*dt;o.y+=dy/d*v*dt}as(m,()=>settleOperativeStep());sync(m)}}
function clearField(){enemies.length=0;gems.length=0;hazards.length=0;chests.length=0;boss=null;finalKilled=false;bossMarks.length=0;try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{p.breakables=[];p.nextBreakable=1e9}catch(_){}p.wave=null;p.field&&(p.field.officer=null)}
async function deploy(T,stage,df=0){operationMode='rush';stageIndex=stage;diffIndex=df;agentIndex=T[0];progression.selectedAgent=AGENTS[agentIndex].id;visual.autoLevel=false;visual.autoZoom=true;mode='setup';panel.hidden=true;await start();panel.hidden=true;p.next=1e12;p.nextFieldDrop=1e12;p.nextEliteChest=1e12;p.artifacts=[];clearField();time=70;await zload();formation(T);hudKey=''}
function toStage(s){stageIndex=s;void zload();clearField();p.x=p.y=0;for(const m of SQ)if(m.o){m.o.x=p.x-50;m.o.y=p.y-20}}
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
function zload(){const l=[0,1,2,3,4,5,6,7,8+(stageIndex/5|0)];return Promise.all(l.map(k=>zimg(k).decode().catch(()=>{})))}
function zpaint(c,k,f,r,lift=0){let im=zimg(ZV(k));if(!im.naturalWidth)im=zimg(k);if(!im.complete||!im.naturalWidth)return false;const[q,h,fl,cx]=ZM[k],d=r*ZH[k]/h;c.imageSmoothingEnabled=true;c.imageSmoothingQuality=k>7?'high':'medium';c.drawImage(im,f%8*q,(f>>3)*q,q,q,-cx*d,-fl*d-lift,d,d);return true}
function zframe(e,k,z){
 const b=e.type==='boss';let near=1e9;for(const m of SQ){const o=m.o||p;near=Math.min(near,Math.hypot(o.x-e.x,o.y-e.y))}
 if(b){if((e.castUntil||0)>time&&z.ce!==e.castUntil){z.ce=e.castUntil;z.cs=time}
  if(z.ce!=null){if(time<z.ce)return 24+Math.min(3,Math.floor((time-z.cs)/Math.max(.2,z.ce-z.cs)*6));if(time<z.ce+.48)return 28+Math.min(3,Math.floor((time-z.ce)/.12))}
  else if(e.dm&&time%3.2>2.4)return 24+Math.min(7,Math.floor((time%3.2-2.4)*10))}
 else{if(near<e.r+(e.type==='elite'?52:26)&&time>(z.at??-9)+1.05&&!(e.lockUntil>time))z.at=time;const a=time-(z.at??-9);if(a>=0&&a<.6)return 24+Math.floor(a/.075)}
 if(!ZS[k])return Math.floor((time*(k===5?1.5:.62)+z.sd)*16)%16;
 return z.mv>.12?Math.floor(z.ph*16)%16:16+Math.floor((time*.8+z.sd)*8)%8}
function zbody(c,e){
 const k=zkind(e),s=creaturePose(e,originForm(e)),r=e.r*(e.artifactGuard?1.15:1),b=k>7;let z=zS.get(e);if(!z)zS.set(e,z={x:e.x,y:e.y,ph:Math.random(),sd:Math.random(),mv:0,t:time});
 const dt=time-z.t;if(dt>0){const q=Math.hypot(e.x-z.x,e.y-z.y);if(q<90){const per=ZS[k]*ZM[k][4]*r*ZH[k]/ZM[k][1]||1;z.ph=(z.ph+Math.min(q/per,dt*(b?1.4:2.3)))%1;z.mv+=((q/dt>7?1:0)-z.mv)*Math.min(1,dt*9)}z.x=e.x;z.y=e.y;z.t=time}
 const f=zframe(e,k,z),hit=motionClamp((e.flash||0)/.13),gy=e.y+r*(b?.92:.77),fly=ZL[k]?(ZL[k]*(b?1.6:1)):0,w=r*ZH[k]*(ZM[k][1]<.62?.62:.4);
 fieldShadow(c,e.x,gy,w,w*.26,fly?.5:.8);
 c.save();c.translate(e.x+(e.hitX||0)*r*.2*hit,gy-(e.gLift||0)+(e.hitY||0)*r*.14*hit);c.scale(s.face,1-hit*.03);c.rotate(-.035*hit);zpaint(c,k,f,r,fly);
 if(hit>.38){c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,hit*1.2);zpaint(c,k,f,r,fly)}c.restore();return true}

/* 게임의 자동 진행(레벨업, 돌발 임무, 습격, 보급관 방문)은 시안 안에서 끔 */
function install(){
 loginMenu=function(){};level=function(){};combatLevelReady=()=>false;tickMassiveWave=function(){};tickFieldOfficer=function(){};opgFinalFlee=()=>false;/* 보스를 빨리 깎으면 반에서 달아나는 규칙은 여기선 끔 */captureCombatLocal=function(){};saveCombatCheckpoint=async function(){};massiveWaveActive=()=>false;
 bossSchedule=()=>TK.boss?[TK.bossAt]:[];end=function(){};spawnInterval=()=>TK.gap||1e9;pause=function(){if(!PV&&mode==='play')pauseBox()};
 artifactWeights=function(d){return TK.grade==='elite'?[0,20,50,30]:[15,45,30,10]};openSourceChest=function(){};
 resumeCombatAfterChoice=function(){hide();mode='deep';const f=TK.after;TK.after=null;if(f)f()};
 drawCreatureBody=zbody;const fs=drawFinalSource;drawFinalSource=(e,b)=>b?0:fs(e,b);/* 몸을 흐리는 붉은 안개 끔 */fieldMotion121.creature=(c,e)=>zpaint(c,zkind(e),16,e.r);fieldMotion121.hero=hero;cameraTarget=()=>PV?(W<390?.74:.82):TK.boss?.82:.95;
 const ad=addEnemy;addEnemy=function(o={}){const e=ad(o);if(e&&e.type==='elite')e.species=sectorPacks[stageIndex][(install.n=(install.n||0)+1)%2];if(e&&TK.hpK){e.hp*=TK.hpK;e.maxHp*=TK.hpK;e.shield*=TK.hpK;e.maxShield*=TK.hpK;if(TK.spd&&e.type!=='boss'){e.speed*=TK.spd;e.contactScale=(e.contactScale||1)*TK.con}}return e};
 const pa=paintFieldAgent;paintFieldAgent=function(){const L=SQ.filter(m=>m.o).sort((a,b)=>a.o.y-b.o.y);for(const m of L)if(m.o.y<=p.y)as(m,pa);pa();for(const m of L)if(m.o.y>p.y)as(m,pa);for(const m of L)sync(m)};
 const sm=settleOperativeStep,up=update;let inUp=false;
 update=function(dt){if(!SQ.length)return up(dt);
  const q=BQ.findIndex(b=>time>=b.at);if(q>=0){const b=BQ.splice(q,1)[0],d=p.damage;p.cooldowns[b.k]=0;p.damage=d*b.mul;try{up(dt)}finally{p.damage=d}}else up(dt);
  if(!PV&&TK.g&&mode==='play'){const kd=kills-(TK.gk??kills);TK.gk=kills;for(const k in p.fusions)TK.g[k]=Math.min(1,(TK.g[k]||0)+dt/20+kd*.008)}if(mode!=='play')return;followers(dt);for(const m of SQ)if(m.o)mateCast(m,dt);TK.tick&&TK.tick(dt)};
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
function screen(html,cls=''){el.className='fs18x '+cls;el.innerHTML='<div class="wr">'+html+'</div>';el.hidden=false;el.scrollTop=0;hud.hidden=true;window.__dpView=view}
function fight(){pvStage(false);el.hidden=true;hud.hidden=false;hudKey='';touch=null;mode='play';last=performance.now();paintHud(true)}
function halt(){mode='deep';touch=null}
function wipe(f){if(busy)return;busy=true;const w=document.createElement('div');w.className='dpWp';document.body.append(w);setTimeout(async()=>{try{await f()}catch(e){console.error(e)}w.classList.add('o');busy=false;setTimeout(()=>w.remove(),320)},260)}
function pauseBox(){if(TK.cut||mode!=='play')return;halt();const d=document.createElement('div');d.className='dpPs';d.innerHTML='<div class="btn pri" data-x="1">작전 계속</div><div class="btn" data-x="2">작전 포기</div>';document.body.append(d);d.onclick=e=>{const x=e.target.dataset.x;if(!x)return;d.remove();if(x==='1'){mode='play';last=performance.now()}else wipe(home)}}
/* 전투 공통: 처치 목표 / 정예 / 보스 */
function battle(o){clearField();time=Math.max(time,70)+(R?R.n*14:60);const k0=kills;BQ=[];TK.gk=kills;for(const m of SQ)m.sw=m.o?0:1e9;let wait=0,seq=0;TK={...TK,spd:0,con:1,...o,boss:!!o.boss,bossAt:time+.4,tick:null};TK.hpK=o.hpK;TK.gap=o.boss?1.6:o.gap||.42;p.runGoal=o.need||0;
 if(!o.boss){for(let i=0;i<14;i++)addEnemy({radius:240+Math.random()*90})}
 let made=false,es=[];const isE=o.elites;
 TK.count=()=>o.boss?(o.limit?(o.gr?GR[gOf(time-TK.t0)][0]+'  ':'')+Math.max(0,Math.ceil(o.limit-(time-TK.t0)))+'초':''):isE?es.filter(e=>e.hp<=0).length+' / '+isE:o.hold?Math.max(0,Math.ceil(o.hold-(time-TK.t0)))+'초':Math.min(o.need,kills-k0)+' / '+o.need;TK.t0=time;
 TK.tick=dt=>{
  if(wait){wait-=dt;if(wait<=0){TK.tick=null;halt();o.win()}return}
  if(p.hp<=0){p.hp=0;TK.tick=null;halt();banner('작전 실패','OPERATION FAILED','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  if(enemies.length>(o.cap||46))TK.gap=1e9;else TK.gap=o.boss?1.6:o.gap||.42;if(spawn>5)spawn=.2;
  if(isE&&!made){made=true;for(let i=0;i<isE;i++){const e=addEnemy({type:'elite',angle:i/isE*6.28-1.2,radius:280});if(e){e.hp=e.maxHp=e.maxHp*.75;es.push(e)}}}
  if(o.boss&&boss&&!boss.dp){boss.dp=1;boss.hp=boss.maxHp=o.bossHp;boss.shield=boss.maxShield=0;boss.armor=0}
  /* 근원체는 화면에서 멀어지면 빠르게 따라붙음(도망만 다니는 판 방지) */
  if(o.boss&&boss&&boss.hp>0&&time>=(boss.weakUntil||0)&&time>=(boss.castUntil||0)){const dx=p.x-boss.x,dy=p.y-boss.y,D=Math.hypot(dx,dy);if(D>230){const v=Math.min(420,(D-230)*2.2+60)*dt;boss.x+=dx/D*v;boss.y+=dy/D*v}}
  /* 정예도 멀어지면 따라붙음(도망만 다니면 방이 끝나지 않던 것) */
  for(const e of es)if(e.hp>0){const dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy);if(D>210){const v=Math.min(360,(D-210)*2.2+70)*dt;e.x+=dx/D*v;e.y+=dy/D*v}}
  if(o.onTick)o.onTick(dt);
  if(o.limit&&time-TK.t0>o.limit){TK.tick=null;halt();banner('시간 종료','TIME OVER','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  const done=o.boss?finalKilled:isE?made&&es.every(e=>e.hp<=0):o.hold?time-TK.t0>=o.hold:kills-k0>=o.need;
  if(done){wait=1.25;TK.gap=1e9;spawn=1e9;hazards.length=0;for(const e of enemies)if(e.hp>0){burst(e.x,e.y,'#b98cff',7,150);e.hp=0}shake=8;snd('reward');banner(o.boss?'근원체 격리':'구역 확보',o.boss?'SOURCE CONTAINED':'SECTOR SECURED')}
 };spawn=.3;fight()}
/* 미리보기: 허수아비(움직이지 않는 실제 몬스터)를 두고 고른 분대가 실제로 싸움 */
const SP=[[-120,-34],[-88,62],[-150,24],[118,-40],[92,66],[150,18],[0,-92],[-52,-84],[56,-82]];
async function preview(T,stage,lv,o={}){const seq=preview.s=(preview.s||0)+1;pvStage(true);if(!p||o.fresh||stageIndex!==stage||!SQ.length){await deploy(T,stage)}else{clearField();formation(T)}if(seq!==preview.s)return;p.hp=p.maxHp=1e8;p.cooldowns={};arm(lv);p.damage=CONFIG.damage;TK={hpK:1,gap:1e9,boss:false};spawn=1e9;enemies.length=0;
 const bossy=o.boss;TK.tick=()=>{p.hp=p.maxHp;hazards.length=0;try{AIU_HZ.state.list.length=0}catch(_){}spawn=1e9;if(p.drops)p.drops.length=0;gems.length=0;
  if(bossy){let b=enemies.find(e=>e.dm);if(!b){b=addEnemy({type:'elite',angle:0,radius:120});if(!b)return;Object.assign(b,{dm:1,type:'boss',final:true,r:46,x:p.x+112,y:p.y+4,pattern:0,castUntil:0,weakUntil:0,moveLockUntil:1e9,phaseGate:3,name:'',armor:0,shield:0,maxShield:0})}b.speed=0;b.contactScale=0;b.hp=b.maxHp=1e8;b.x=p.x+112;b.y=p.y+22;return}
  SP.forEach(([x,y],k)=>{let e=enemies.find(q=>q.dm===k+1);if(!e){e=addEnemy({type:k%4===3?'tank':'normal',angle:0,radius:100});if(!e)return;e.dm=k+1;e.x=p.x+x;e.y=p.y+y}e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<5e6)e.hp=1e7;e.shield=0;e.x+=(p.x+x-e.x)*.08;e.y+=(p.y+y-e.y)*.08})};
 hud.hidden=true;cameraZoom=W<390?.74:.82;mode='play';last=performance.now()}

/* ───── 보상(실제 재화). 기준: 현재 작전 한 판 = 모듈 부품 약 108, 변칙 합금 6, 전술 데이터 10 ───── */
const RN={credits:'크레딧',cores:'에테르',parts:'모듈 부품',alloy:'변칙 합금',tacticalData:'전술 데이터',residualCore:'잔류핵',moduleTickets:'모듈 뽑기권',prisms:'프리즘'};
const add=(b,l)=>{for(const[k,v]of l)b[k]=(b[k]||0)+Math.round(v);return b},ls=b=>Object.keys(RN).filter(k=>b[k]>0).map(k=>[k,b[k]]);
const rwH=(l,c='')=>`<div class="rw ${c}${l.length>4?' g3':''}">${l.map(([k,v],i)=>`<div style="--n:${i}"><img alt="" src="${A(k+'.webp')}"><b>${v.toLocaleString()}</b><span>${RN[k]}</span></div>`).join('')}</div>`;
const ricons=l=>`<div class="ri">${l.map(k=>`<img alt="" src="${A(k+'.webp')}">`).join('')}</div>`;
const LEFT={deep:3,raid:2};
/* 받은 보상 창 */
function got(l,t='보상 획득'){snd('reward');const d=document.createElement('div');d.className='dpGot';d.innerHTML=`<div><h2>${t}</h2>${rwH(l)}</div>`;document.body.append(d);const c=()=>d.remove();d.onclick=c;setTimeout(c,2400)}

/* ───── 처음 화면 ───── */
function home(){view='home';halt();TK={};SQ=[];BQ=[];R=null;pvStage(false);if(p)clearField();
 const c=(k,n,e,l,o,bg,inner)=>`<div class="md" data-go="${k}" style="--c:${o};background-image:url(${A(bg)})">${inner}<div class="t"><small>${e}</small><b>${n}</b></div><div class="rt">${LEFT[k]!=null?`<em>${LEFT[k]}회</em>`:''}${ricons(l)}</div></div>`;
 screen(`<div class="hd"><small>ZERO SECTOR</small><h1>제로 섹터</h1></div><div class="mds">${c('deep','심층 돌입','DEEP RAID',['parts','moduleTickets','credits'],'#b98cff','vault.webp','')}${c('hold','침식 전선','CORROSION FRONT',['credits','cores','prisms'],'#c03bff','s18.jpg',`<span class="po" style="background-image:url(${A('p1.webp')})"></span>`)}${c('raid','근원체 요격','INTERCEPT',['residualCore','alloy','tacticalData'],'#ff8a6a','s11.jpg',`<img class="bs" alt="" src="${A('g11.webp')}">`)}</div>`)}

/* ───── 요원 편성(공용) ───── */
const LSQ=(()=>{try{return JSON.parse(localStorage.getItem('dp-squad')||'null')}catch(_){return null}})();let team=Array.isArray(LSQ)&&LSQ.length===3?LSQ:[0,22,13],slot=0,chap=2;
function fuTag(k){return `<div class="fu2" style="--c:${FUSIONS[k].color}">${glyph(k,'fusion')}<b>${FUSIONS[k].name}</b></div>`}
function squadScreen(fresh){view='squad';const f=fusOf(team);
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="pr"><em>${LEFT.deep}회</em>${ricons(['parts','moduleTickets','credits','alloy','prisms'])}</div><div class="sh"><div class="chs">${CH.map((n,i)=>`<span data-ch="${i}" class="${i===chap?'on':''}">${n}</span>`).join('')}</div>
 <div class="tm">${team.map((i,n)=>face(i,n===slot?'on':'')).join('')}</div><div class="skl" style="--c:${AGENTS[team[slot]].color}">${glyph(AGENTS[team[slot]].weapon)}<b>${WEAPONS[AGENTS[team[slot]].weapon].name}</b><span>${WEAPONS[AGENTS[team[slot]].weapon].desc}</span></div><div class="fur">${f.length?f.map(fuTag).join(''):'<span class="no">융합 조합 없음</span>'}</div>
 <div class="pl">${AGENTS.map((a,i)=>{const o=team.filter((_,n)=>n!==slot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k));return `<div class="mf${team.includes(i)?' us':''}${x&&!team.includes(i)?' fz':''}" data-p="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div>
 <div class="btn pri go" data-go="deepStart">돌입</div></div>`,'sq');
 const pl=$('.pl',el);if(TK.sl)pl.scrollLeft=TK.sl;void preview(team,chap*5,4,{fresh})}
function pickAgent(i){const n=team.indexOf(i);if(n>=0){slot=n}else{team[slot]=i;slot=(slot+1)%3}try{localStorage.setItem('dp-squad',JSON.stringify(team))}catch(_){}const sl=$('.pl',el).scrollLeft;squadScreen();$('.pl',el).scrollLeft=sl}

/* ───── 1 심층 돌입 ───── */
/* 방 7개: 섹터 1~4에 방 6개, 섹터 5는 근원체. 문마다 받을 보상이 다름. 방을 깰 때마다 보상이 쌓이고, 철수하면 전부, 쓰러지면 절반 */
const ROOM=[0,1,1,2,2,3,4],NEED=[24,32,38,42,48,52];
const DOOR={relic:['유물','r_damage','#b98cff'],elite:['기밀 유물','r_elite','#f0c463'],train:['훈련','','#6fb2ee'],supply:['보급물자','crate_parts','#e7c78a'],shop:['전투 보급관','','#8ff0dc'],heal:['정비','med','#8ff0dc']};
const cm=()=>1+chap*.35;
const loot=(n,k)=>[['credits',(500+n*110)*cm()],['parts',(9+n*3)*cm()],...(k==='elite'?[['alloy',2*cm()],['tacticalData',3*cm()]]:[])];
const bossLoot=()=>[['credits',4500*cm()],['parts',55*cm()],['alloy',5*cm()],['tacticalData',6*cm()],['moduleTickets',chap>1?2:1],['prisms',30]];
async function deepStart(){await deploy(team,chap*5);p.maxHp=p.hp=Math.round(p.maxHp*1.5);R={n:0,bag:{},d:[],t:[]};TK={};arm(2);doors()}
function roll(){const n=R.n;if(n===6)return['boss'];const can=team.some(i=>LV[i].l<5),noFu=fusOf(team).length&&!fuOpen().length;
 const L=n===0?['relic','supply']:['relic','relic','supply'].concat(can?['train','train']:[],n>1?['elite','elite']:[],n>1&&fieldBalance()>=10?['shop','shop']:[],p.hp<p.maxHp*.65?['heal','heal']:[]),out=can&&(n===0||noFu)?['train']:[];
 while(out.length<3){const k=pk(L);if(!out.includes(k)||new Set(L.concat(out)).size<3)out.push(k)}return out.sort(()=>Math.random()-.5)}
const relRow=()=>p.artifacts.length?`<div class="own">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]}">`).join('')}</div>`:'';
function doors(){view='doors';halt();const st=chap*5+ROOM[R.n];if(stageIndex!==st)toStage(st);R.d=roll();R.t=R.d.map(k=>k==='elite'?'정예':k==='shop'||k==='heal'?'':R.n>0&&Math.random()<.4?'방어':'전투');const b=R.d[0]==='boss',fu=fusOf(team)[0];
 const sub=k=>k==='train'?'요원 1명 강화':k==='heal'?'체력 <i>40%</i> 회복':k==='supply'?'<i>+25</i>':k==='shop'?'유물 구매':'<i>3</i>개 중 하나';
 const ic=k=>k==='train'?`<div class="gi">${glyph(fu&&!fuOpen().length?fu:AGENTS[team.find(i=>LV[i].l<5)??team[0]].weapon)}</div>`:k==='shop'?`<div class="gi of" style="background-image:url(${A('officer.webp')})"></div>`:`<img alt="" src="${A(DOOR[k][1]+'.webp')}">`;
 screen(`<div class="bx${b?' tall':''}" style="background-image:url(${A('s'+st+'.jpg')})">${b?`<img class="bs" alt="" src="${A('g'+(8+chap)+'.webp')}">`:''}<div class="tt"><small>DEPTH 0${R.n+1}</small><h1>${STAGES[st].name}</h1></div></div>
 <div class="pg">${ROOM.map((_,i)=>`<i class="${i<R.n?'d':i===R.n?'n':''}${i===6?' b':''}"></i>`).join('')}</div>
 <div class="hpq"><span class="hb"><i style="transform:scaleX(${p.hp/p.maxHp})"></i></span><b>${Math.ceil(p.hp)}</b><img alt="" src="${A('crate_parts.webp')}"><b>${fieldBalance()}</b></div>
 ${b?`<div class="bpre">${rwH(ls(add({},bossLoot())),'s')}</div><div class="bgo"><div class="btn red" data-door="0">근원체 격리</div></div>`:`<div class="ds">${R.d.map((k,i)=>`<div class="dr ${i%2?'L':'R'}" data-door="${i}" style="--c:${DOOR[k][2]};animation-delay:${i*.09}s"><div class="cd"></div><div class="gl"></div>${ic(k)}<div class="tx"><b>${DOOR[k][0]}</b><span>${sub(k)}</span></div>${R.t[i]?`<em class="${k==='elite'?'e':R.t[i]==='방어'?'h':''}">${R.t[i]}</em>`:''}</div>`).join('')}</div>`}
 ${relRow()}${R.n?`<div class="bag"><div class="bi">${ls(R.bag).map(([k,v])=>`<span><img alt="" src="${A(k+'.webp')}">${v.toLocaleString()}</span>`).join('')}</div><div class="btn out" data-out="1">철수</div></div>`:''}`,'dsn')}
function outBox(){const d=document.createElement('div');d.className='dpPs';d.innerHTML=`<div class="bxo"><h2>철수</h2>${rwH(ls(R.bag),'s')}<div class="two"><div class="btn" data-x="1">계속 돌입</div><div class="btn pri" data-x="2">받고 철수</div></div></div>`;document.body.append(d);d.onclick=e=>{const x=e.target.dataset.x;if(e.target===d||x==='1')d.remove();if(x==='2'){d.remove();wipe(()=>result('out'))}}}
function next(){R.n++;R.n>6?result('win'):doors()}
function enter(i){const k=R.d[i],hold=R.t[i]==='방어';wipe(()=>{
 if(k==='heal'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.4);snd('shield');next();return}
 if(k==='shop'){el.hidden=true;hud.hidden=true;p.field.officer={x:p.x,y:p.y,left:99,until:1e9};mode='play';TK.after=next;view='shop';window.__dpView=view;void openFieldShop();return}
 const st=STAGES[stageIndex].scale,n=R.n,base={title:STAGES[stageIndex].name,lose:()=>result('fail'),win:()=>{add(R.bag,loot(n,k));reward(k)}};view='fight';window.__dpView=view;
 if(k==='boss')battle({...base,boss:true,bossHp:BHP,hpK:2.6/st,spd:1.45,con:2.6,cap:34,win:()=>result('win')});
 else battle({...base,need:NEED[n],hold:hold?20+n*2:0,gap:(.34-n*.03)*(hold?.75:1),cap:42+n*6,elites:k==='elite'?2:0,spd:1+n*.11,con:.55+n*.5,hpK:HK[n]/st})})}
let BHP=26000,HK=[1,1.7,2.4,3.1,3.8,4.5];
function reward(k){
 if(k==='train'){train();return}
 if(k==='supply'){p.field.earned+=25;banner('보급물자 +25','SUPPLY','#e7c78a');setTimeout(()=>wipe(next),900);return}
 TK.grade=k==='elite'?'elite':'';TK.after=()=>wipe(next);view='relic';window.__dpView=view;hud.hidden=true;mode='play';snd('artifact');artifactDraft()}
/* 훈련: 요원 하나를 골라 강화 → 갈래(3개 중 하나) → 진화 */
const pips=l=>`<span class="pp">${[2,3,4,5].map(n=>`<i class="${l>=n?'d':''}"></i>`).join('')}</span>`;
function train(){view='train';const op=fuOpen();const nx=i=>{const l=LV[i].l,w=AGENTS[i].weapon;if(l>=5)return['MAX',''];if(l===4)return['진화',EVOLUTIONS[w]];if(l===3)return['갈래 선택',SKILL_TRAITS[w].map(t=>t[0]).join(', ')];
  const f=fusOf(team).find(k=>!op.includes(k)&&[FUSIONS[k].a,FUSIONS[k].b].includes(w)&&team.every(j=>j===i||![FUSIONS[k].a,FUSIONS[k].b].includes(AGENTS[j].weapon)||LV[j].l>=3));return f?['융합 개방',FUSIONS[f].name]:['스킬 강화',WEAPONS[w].name]};
 screen(`<div class="hd ct"><small>TRAINING</small><h1>훈련</h1></div><div class="ds tr">${team.map((i,n)=>{const[a,b]=nx(i);return `<div class="dr ${n%2?'L':'R'}${LV[i].l>=5?' mx':''}" data-tr="${i}" style="--c:${AGENTS[i].color};animation-delay:${n*.09}s"><div class="cd"></div><div class="gl"></div><div class="gi pt" style="background-image:url(${A('p'+i+'.webp')})"></div><div class="tx"><b>${AGENTS[i].name}</b><span><i>${a}</i> ${b}</span>${pips(LV[i].l)}</div></div>`}).join('')}</div>`,'dsn')}
function trainPick(i){const L=LV[i];if(L.l>=5)return;if(L.l===3){branch(i);return}trainDone(i)}
function branch(i){view='branch';const w=AGENTS[i].weapon,rec=defB(i);
 screen(`<div class="hd ct"><small>BRANCH</small><h1>${WEAPONS[w].name}</h1></div><div class="ds tr">${SKILL_TRAITS[w].map((t,n)=>`<div class="dr ${n%2?'L':'R'}" data-br="${i},${n}" style="--c:${AGENTS[i].color};animation-delay:${n*.09}s"><div class="cd"></div><div class="gl"></div><div class="gi">${glyph(w)}</div><div class="tx"><b>${t[0]}</b><span>${t[1].split(' / ')[0]}</span></div></div>`).join('')}</div>`,'dsn')}
function trainDone(i,b){const o=fuOpen(),L=LV[i];L.l++;if(b!=null)L.b=b;arm();const nw=fuOpen().filter(k=>!o.includes(k)),w=AGENTS[i].weapon;if(nw.length){fusionReveal(nw,next);return}snd(L.l===5?'awaken':'level');banner(L.l===5?EVOLUTIONS[w]:L.l===4?SKILL_TRAITS[w][L.b][0]:WEAPONS[w].name,L.l===5?'EVOLUTION':L.l===4?'BRANCH':'POWER UP',AGENTS[i].color);setTimeout(()=>wipe(next),1000)}
/* 융합 개방 */
function fusionReveal(f,done){view='fuse';window.__dpView=view;const k=f[0],F=FUSIONS[k],ia=team.find(i=>AGENTS[i].weapon===F.a),ib=team.find(i=>AGENTS[i].weapon===F.b);hud.hidden=true;snd('awaken');
 const d=document.createElement('div');d.className='dpFu';d.style.setProperty('--c',F.color);d.innerHTML=`<div class="a" style="background-image:url(${A('p'+ia+'.webp')})"></div><div class="b" style="background-image:url(${A('p'+ib+'.webp')})"></div><div class="fl"></div><div class="n"><small>FUSION</small><b>${F.name}</b></div>`;document.body.append(d);setTimeout(()=>{done();d.classList.add('o');setTimeout(()=>d.remove(),320)},2000)}
function result(w){view='result';halt();const b={...R.bag},n=R.n;if(w==='win')add(b,bossLoot());if(w==='fail')for(const k in b)b[k]=Math.floor(b[k]/2);const l=ls(b),rr=relRow();if(p.drops)p.drops.length=0;R=null;if(w!=='fail'||l.length)LEFT.deep=Math.max(0,LEFT.deep-1);snd(w==='fail'?'ui':'reward');
 screen(`<div class="bx tall" style="background-image:url(${A('p'+team[0]+'.webp')})"><div class="tt"><small>${w==='win'?'DEPTH 07 CLEAR':w==='out'?'WITHDRAWAL':'OPERATION FAILED'}</small><h1>${w==='win'?'돌입 성공':w==='out'?'철수 완료':'돌입 실패'}</h1></div></div><div class="tm sm">${team.map(i=>face(i)).join('')}</div>${rr?rr.replace('own','own c'):''}${l.length?rwH(l):''}<div class="bgo"><div class="btn pri" data-go="home">${l.length?'받기':'확인'}</div></div>`,'rs')}

/* ───── 2 침식 전선 ───── */
/* 섹터마다 3명 분대(요원은 한 곳에만), 최대 6섹터. 섹터가 요구하는 속성이 맞을수록 빨리 정화. 100%는 함락(탈환은 근원체전). 안정도 단계마다 보상 */
let H=null;const NB=s=>[s%5?s-1:-1,s%5<4?s+1:-1,s-5,s+5].filter(x=>x>=0&&x<20),want=s=>(s*3+1)%8;
const TIER=[[55,'credits',8000],[70,'cores',12],[85,'moduleTickets',2],[95,'prisms',50]];
function holdInit(){H={c:Array.from({length:20},(_,s)=>s===19?100:s===18?84:s===14?72:s===17?66:s===13?48:s===9?40:Math.max(4,(s/5|0)*14+s%5*4)),a:{12:[22,0,2],8:[5,20,26],17:[3,23,18]},sel:18,got:{}}}
const hit=(s,i)=>trait(i).includes(want(s)),rate=s=>{let v=1.4+(s/5|0)*.7;for(const q of NB(s))if(H.c[q]>=70)v+=1.2;for(const i of H.a[s]||[])v-=2.2+(hit(s,i)?1.9:0);return v};
const stab=()=>100-H.c.reduce((a,b)=>a+b)/20,busyAg=()=>new Set(Object.values(H.a).flat());
const sLoot=s=>{const c=1+(s/5|0)*.35;return H.c[s]>=100?[['credits',5000*c],['alloy',6*c],['moduleTickets',1]]:[['credits',2200*c],['alloy',2*c],['parts',25*c]]};
function holdScreen(){view='hold';halt();pvStage(false);if(!H)holdInit();
 screen(`<div class="bk" data-go="home"></div><div class="hd r"><small>CORROSION FRONT</small><h1>침식 전선</h1><div class="st"><b></b><span>안정도</span></div></div>
 <div class="tb"><span class="tl"><i></i></span>${TIER.map((t,n)=>`<div class="tr1" data-ti="${n}" style="left:${t[0]}%"><img alt="" src="${A(t[1]+'.webp')}"><b>${t[2].toLocaleString()}</b></div>`).join('')}</div>
 <div class="mp">${[3,2,1,0].map(c=>`<div class="rw5"><em>${CH[c]}</em><div class="cs">${[0,1,2,3,4].map(i=>{const s=c*5+i,q=H.a[s];return `<div class="ss" data-sc="${s}"><span class="ph" style="background-image:url(${A('s'+s+'.jpg')})"></span><span class="er"></span>${q?.length?`<span class="af" style="background-image:url(${A('p'+q[0]+'.webp')})"></span>`:''}<b></b></div>`}).join('')}</div></div>`).join('')}</div><div class="hs"></div>`,'hl');holdPaint();holdSheet()}
function holdPaint(){if(view!=='hold')return;const st=stab();el.querySelectorAll('.ss').forEach(d=>{const s=+d.dataset.sc,c=H.c[s];d.style.setProperty('--e',c/100);d.classList.toggle('on',s===H.sel);d.classList.toggle('hot',c>=70&&c<100);d.classList.toggle('dead',c>=100);$('b',d).textContent=c>=100?'함락':Math.round(c)+'%'});
 $('.st b',el).textContent=Math.floor(st);$('.tl i',el).style.transform=`scaleX(${st/100})`;el.querySelectorAll('.tr1').forEach((d,n)=>{d.classList.toggle('ok',st>=TIER[n][0]&&!H.got[n]);d.classList.toggle('dn',!!H.got[n])});
 const q=$('.hs .er2 i',el);if(q){q.style.transform=`scaleX(${H.c[H.sel]/100})`;$('.hs .pc',el).textContent=Math.round(H.c[H.sel])+'%'}}
let hslot=0;
function holdSheet(pick){const s=H.sel,q=H.a[s]||[],r=rate(s),dead=H.c[s]>=100,w=want(s),f=fusOf(q),bz=busyAg();$('.hs',el).innerHTML=pick?`<div class="pl two">${AGENTS.map((g,i)=>i).sort((a,b)=>hit(s,b)-hit(s,a)).map(i=>`<div class="mf${bz.has(i)?' us':''}${hit(s,i)?' wk':''}" data-as="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${AGENTS[i].name}</b></div>`).join('')}</div>`:
 `<div class="in"><div class="tx"><h2>${STAGES[s].name}</h2><div class="er2"><i></i></div><div class="ln"><b class="pc"></b>${dead?'':`<span class="${r>0?'up':'dn'}">${r>0?'+':'−'}${Math.abs(r).toFixed(1)}%</span>`}</div><div class="wt" style="--c:${TRAIT_COLORS[w]}">${TRAITS[w]} 유리</div></div>
 <div class="q3">${[0,1,2].map(n=>q[n]!=null?`<div class="mf${hit(s,q[n])?' wk':''}" data-pick="${n}"><span style="background-image:url(${A('p'+q[n]+'.webp')})"></span></div>`:`<div class="mf pls" data-pick="${n}"><span></span></div>`).join('')}</div></div>
 <div class="hb2"><div class="btn" data-auto="1">자동 편성</div><div class="btn ${dead?'red':'pri'}" data-sortie="1">${dead?'탈환':'직접 출격'}<span class="mi">${sLoot(s).slice(0,3).map(([k])=>`<img alt="" src="${A(k+'.webp')}">`).join('')}</span></div></div>`;holdPaint()}
function holdAuto(s){const free=AGENTS.map((_,i)=>i).filter(i=>!busyAg().has(i)||(H.a[s]||[]).includes(i)),sc=t=>t.reduce((a,i)=>a+(hit(s,i)?2:0),0)+fusOf(t).length*1.5;let best=null,bs=-1;for(let a=0;a<free.length;a++)for(let b=a+1;b<free.length;b++)for(let c=b+1;c<free.length;c++){const t=[free[a],free[b],free[c]],v=sc(t);if(v>bs){bs=v;best=t}}return best}
function holdPut(s,q){if(!H.a[s]&&Object.keys(H.a).length>=6){banner('최대 6개 섹터','CORROSION FRONT','#ff9aa4');return false}H.a[s]=q;return true}
setInterval(()=>{if(view!=='hold'||!H||document.hidden)return;const r=H.c.map((_,s)=>rate(s));H.c=H.c.map((c,s)=>c>=100?100:cl(c+r[s]*.1,0,100));holdPaint()},400);
function holdSortie(){const s=H.sel;if(!(H.a[s]||[]).length&&!holdPut(s,holdAuto(s)))return;let T=[...H.a[s]];if(T.length<3){const add3=holdAuto(s).filter(i=>!T.includes(i));while(T.length<3)T.push(add3.shift());H.a[s]=T}const dead=H.c[s]>=100;
 wipe(async()=>{await deploy(T,s);p.maxHp=p.hp=Math.round(p.maxHp*1.5);TK={};arm(4);view='fight';window.__dpView=view;const sc=STAGES[s].scale,back=ok=>wipe(()=>{const l=ls(add({},sLoot(s)));if(ok)H.c[s]=dead?35:Math.max(0,H.c[s]-55);holdScreen();if(ok)got(l,dead?'섹터 탈환':'침식 정화')});
 battle(dead?{title:STAGES[s].name,boss:true,bossHp:32000,hpK:2/sc,spd:1.3,con:2.2,cap:28,win:()=>back(true),lose:()=>back(false)}:{title:STAGES[s].name,need:60,gap:.2,cap:60,spd:1.35,con:2.2,hpK:2.8/sc,elites:0,win:()=>back(true),lose:()=>back(false)})})}

/* ───── 3 근원체 요격 ───── */
const PH=[['장막',1],['장갑',0],['본체',5]];const RB=[4,9,11,19];let rb=1,rd=0,rs=0,rslot=0,rt=[[3,23,18],[0,22,2],[5,1,20]],rpick=false;
/* 등급: 걸린 시간. 보상 배율 S 1.5, A 1.25, B 1, C 0.8 */
const GR=[['S',38,1.5,'#ffd36b'],['A',52,1.25,'#c78bff'],['B',70,1,'#6fb2ee'],['C',999,.8,'#a99fb8']],gOf=t=>GR.findIndex(g=>t<=g[1]);
const raidLoot=(d,g)=>add({},[['credits',[6000,11000,18000][d]*GR[g][2]],['alloy',[6,11,18][d]*GR[g][2]],['tacticalData',[6,11,18][d]*GR[g][2]],['residualCore',[8,15,25][d]*GR[g][2]],...(d===2||g===0?[['moduleTickets',d===2&&g===0?2:1]]:[])]);
const fit=(T,k)=>T.filter(i=>trait(i).includes(PH[k][1])).length;
function raidScreen(fresh){view='raid';const s=RB[rb];
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="pr"><em>${LEFT.raid}회</em>${ricons(ls(raidLoot(rd,0)).map(x=>x[0]))}</div><div class="tt0"><small>INTERCEPT</small><h1>${STAGES[s].name}</h1></div><div class="nx" data-rb="1"></div><div class="nx p" data-rb="-1"></div><div class="sh rd">
 ${rpick?`<div class="tm">${rt[rs].map((i,n)=>face(i,n===rslot?'on':'')).join('')}</div><div class="fur">${fusOf(rt[rs]).map(fuTag).join('')||'<span class="no">융합 조합 없음</span>'}</div><div class="pl two">${AGENTS.map((a,i)=>{const o=rt[rs].filter((_,n)=>n!==rslot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k)),u=rt.some((t,k)=>k!==rs&&t.includes(i));return `<div class="mf${u||rt[rs].includes(i)?' us':''}${x?' fz':''}${trait(i).includes(PH[rs][1])?' wk':''}" data-rp="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div><div class="btn pri go" data-rok="1">확인</div>`
 :`<div class="rows">${rt.map((T,k)=>`<div class="rr${k===rs?' on':''}" data-rs="${k}"><div class="ph"><small>PHASE 0${k+1}</small><b>${PH[k][0]}</b><span style="--c:${TRAIT_COLORS[PH[k][1]]}">${TRAITS[PH[k][1]]} 약점</span></div><div class="ff">${T.map((i,n)=>`<div class="mf${trait(i).includes(PH[k][1])?' wk':''}" data-rf="${k},${n}"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div></div>`).join('')}</div><div class="df">${DIFF.map((d,i)=>`<span data-rd="${i}" class="${i===rd?'on':''}">${d.name}</span>`).join('')}</div><div class="btn red go" data-go="raidStart">요격 시작</div>`}</div>`,'sq rdv');
 void preview(rt[rs],s,4,{boss:true,fresh})}
async function raidStart(){const s=RB[rb];await deploy(rt[0],s,rd);let k=0;const set=n=>{SQ=[];formation(rt[n]);p.cooldowns={};TK.g={};arm(4);for(const m of SQ)m.sw=m.o?time+1:1e9;p.damage=CONFIG.damage*(.8+.3*fit(rt[n],n));TK.title=`PHASE 0${n+1} ${PH[n][0]}`;if(boss&&n){boss.castUntil=time;boss.weakUntil=time+4;hazards.length=0}};p.maxHp=p.hp=Math.round(p.maxHp*2.4);set(0);view='fight';window.__dpView=view;
 battle({title:'PHASE 01 '+PH[0][0],lv:100,boss:true,limit:90,gr:1,bossHp:[34000,50000,68000][rd],hpK:1.4/STAGES[s].scale,spd:1.3,con:2+rd*.6,cap:20,onTick(){if(!boss)return;const q=boss.hp/boss.maxHp,n=q>.667?0:q>.334?1:2;if(n>k){k=n;for(const m of SQ){const o=m.o||p;burst(o.x,o.y,'#d7bcff',14,170)}set(k);banner(PH[k][0],'PHASE 0'+(k+1),TRAIT_COLORS[PH[k][1]]);shake=10;paintHud(true)}},
  win:()=>raidResult(true,time-TK.t0-1.2),lose:()=>raidResult(false)})}
function raidResult(w,t=99){view='rres';const s=RB[rb],g=gOf(t),l=w?ls(raidLoot(rd,g)):[];LEFT.raid=Math.max(0,LEFT.raid-(w?1:0));snd(w?'reward':'ui');screen(`<div class="bx tall" style="background-image:url(${A('s'+s+'.jpg')})"><img class="bs${w?' dn':''}" alt="" src="${A('g'+(8+rb)+'.webp')}"><div class="tt"><small>${w?'SOURCE CONTAINED':'INTERCEPT FAILED'}</small><h1>${w?'요격 성공':'요격 실패'}</h1></div>${w?`<div class="gr" style="--c:${GR[g][3]}">${GR[g][0]}</div>`:''}</div>${w?`<div class="tm2"><b>${t.toFixed(1)}초</b></div>`:''}<div class="nine">${rt.flat().map(i=>`<div class="mf"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div>${w?rwH(l):''}<div class="bgo"><div class="btn pri" data-go="raid">${w?'받기':'확인'}</div></div>`,'rs')}

/* ───── 입력 ───── */
el.addEventListener('click',e=>{if(busy)return;const t=e.target.closest('[data-go],[data-ch],[data-p],[data-door],[data-sc],[data-pick],[data-as],[data-sortie],[data-rs],[data-rf],[data-rp],[data-rok],[data-rd],[data-rb],[data-tr],[data-br],[data-out],[data-ti],[data-auto],.tm .fc');if(!t)return;const d=t.dataset;try{unlockAudio()}catch(_){}
 if(d.go){if(d.go==='home')wipe(home);if(d.go==='deep'||d.go==='squad')wipe(()=>squadScreen(true));if(d.go==='deepStart')wipe(deepStart);if(d.go==='hold')wipe(holdScreen);if(d.go==='raid'){rpick=false;wipe(()=>raidScreen(true))}if(d.go==='raidStart')wipe(raidStart);return}
 if(d.ch){chap=+d.ch;squadScreen(true);return}if(d.p){pickAgent(+d.p);return}if(d.door){enter(+d.door);return}
 if(d.sc){H.sel=+d.sc;holdSheet();return}if(d.tr){trainPick(+d.tr);return}if(d.br){const[a,b]=d.br.split(',').map(Number);trainDone(a,b);return}if(d.out){outBox();return}
 if(d.ti){const n=+d.ti;if(stab()>=TIER[n][0]&&!H.got[n]){H.got[n]=1;got([[TIER[n][1],TIER[n][2]]],'안정도 '+TIER[n][0]+'%');holdPaint()}return}
 if(d.auto){if(holdPut(H.sel,holdAuto(H.sel)))holdScreen();return}
 if(d.pick){hslot=+d.pick;holdSheet(true);return}
 if(d.as){const i=+d.as,s=H.sel,old=(H.a[s]||[])[hslot];for(const k in H.a){const x=H.a[k].indexOf(i);if(x>=0){if(old!=null&&old!==i)H.a[k][x]=old;else if(old!==i)H.a[k].splice(x,1);if(!H.a[k].length)delete H.a[k]}}const q=[...(H.a[s]||[])];if(old!==i){if(q[hslot]!=null)q[hslot]=i;else q.push(i);holdPut(s,[...new Set(q)])}holdScreen();return}
 if(d.sortie){holdSortie();return}
 if(d.rf){const[k,n]=d.rf.split(',').map(Number);rs=k;rslot=n;rpick=true;raidScreen();return}if(d.rs){if(rs!==+d.rs){rs=+d.rs;raidScreen()}return}if(d.rok){rpick=false;raidScreen();return}if(d.rd){rd=+d.rd;raidScreen();return}if(d.rb){rb=(rb+ +d.rb+4)%4;raidScreen(true);return}
 if(d.rp){const i=+d.rp,sl=$('.pl',el).scrollLeft;for(let k=0;k<3;k++){const n=rt[k].indexOf(i);if(n>=0){if(k===rs&&n===rslot)return;rt[k][n]=rt[rs][rslot];break}}rt[rs][rslot]=i;rslot=(rslot+1)%3;raidScreen();$('.pl',el).scrollLeft=sl;return}
 if(t.classList.contains('fc')){const n=[...t.parentNode.children].indexOf(t);const sl=$('.pl',el)?.scrollLeft;if(view==='squad'){slot=n;squadScreen()}else if(view==='raid'){rslot=n;raidScreen()}const q=$('.pl',el);if(q&&sl)q.scrollLeft=sl}});
hud.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-s],[data-a],[data-f]');if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.a)pauseBox();else if(t.dataset.f)ult(t.dataset.f);else swap(+t.dataset.s)});
window.__dp={Z:{zkind,zpaint},get s(){return{view,R,lv:JSON.stringify(LV),busy,mode,hp:p?.hp,max:p?.maxHp,kills,need:p?.runGoal,count:TK.count?.(),boss:boss&&[boss.hp,boss.maxHp],sq:SQ.map(m=>[m.i,!!m.o]),fu:p&&Object.keys(p.fusions||{}),rel:p?.artifacts?.length,en:enemies?.length,H}},go:f=>eval(f)};
const boot=setInterval(()=>{try{if(typeof start!=='function'||typeof AGENTS==='undefined'||!FUSIONS.nf01||typeof agentSpriteRows==='undefined')return;clearInterval(boot);document.getElementById('aiuBoot')?.remove();progression.owned=AGENTS.map(a=>a.id);progression.sectorUnlocked=19;document.body.append(el,hud);document.body.classList.add('dpOn');install();home()}catch(e){console.warn(e)}},200);
})();
