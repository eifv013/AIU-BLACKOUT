/* 작전 시안 3가지(심층 작전, 침식 저지, 토벌전). 녹화 영상 없이 실제 전투 엔진으로 진행.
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
function squadSpec(lv){return lv<=1?2:lv===2?3:lv===3?4:lv===4?6:8}
function arm(lv){ /* 분대 레벨 → 실제 무기 레벨, 융합(3), 갈래(4), 진화(5) */
 const w=squadSpec(lv),fu=fusOf(SQ.map(m=>m.i));p.weapons={[AGENTS[agentIndex].weapon]:w};p.traitsChosen={};p.evolved={};
 if(lv>=4){for(const m of SQ)p.traitsChosen[AGENTS[m.i].weapon]=0;for(const k of fu){p.traitsChosen[FUSIONS[k].a]=FUSIONS[k].ta;p.traitsChosen[FUSIONS[k].b]=FUSIONS[k].tb}}
 if(lv>=5)for(const m of SQ)p.evolved[AGENTS[m.i].weapon]=true;
 for(const m of SQ)if(m.o)m.o.weapons={[AGENTS[m.i].weapon]:w};
 const old=p.cooldowns||{};p.fusions={};p.fusionMods={};p.fusionInherited={};if(lv>=3)fu.forEach((k,n)=>{p.fusions[k]=Math.min(5,lv-1);p.fusionMods[k]={};p.fusionInherited[k]={damage:1.2,range:1.1,cool:.9,extra:1,duration:1,pull:0,branches:[FUSIONS[k].ta,FUSIONS[k].tb]};old[k]??=.6+n*1.3});
 p.cooldowns=old;for(const m of SQ)p.cooldowns[AGENTS[m.i].weapon]??=.3}
function formation(T,lead=0){SQ=T.filter(x=>x!=null).map((i,n)=>({i,n}));agentIndex=SQ[lead].i;SQ.forEach((m,n)=>{if(n===lead)return;const o=Object.create(p);o.x=p.x+(n%2?-52:52);o.y=p.y-14;o.cooldowns={[AGENTS[m.i].weapon]:.5+n*.45};o.weapons={};m.o=o;sheet(m.i)});sheet(agentIndex)}
function leadOf(){return SQ.find(m=>!m.o)}
function swap(n){const m=SQ[n],l=leadOf();if(!m||m===l||mode!=='play')return;const w=AGENTS[m.i].weapon,o=Object.create(p);o.x=m.o.x;o.y=m.o.y;o.cooldowns={[AGENTS[l.i].weapon]:Math.max(.3,p.cooldowns[AGENTS[l.i].weapon]||0)};o.weapons={...p.weapons};
 burst(p.x,p.y,AGENTS[m.i].color,18,190);burst(o.x,o.y,AGENTS[l.i].color,10,130);l.o=o;delete m.o;agentIndex=m.i;p.cooldowns[w]=0;p.weapons={[w]:Object.values(o.weapons)[0]};snd('shield',.6);paintHud(true)}
function followers(dt){const l=leadOf();if(!l)return;const s=operativePose(),f=s.walkFace||1;let k=0;for(const m of SQ){if(!m.o)continue;const o=m.o,tx=p.x+(k?f*-14+48:-f*50),ty=p.y+(k?30:-26),tx2=k?p.x-f*20+(f>0?-44:44):tx;k++;
  const dx=(k===2?tx2:tx)-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d>420){o.x+=dx;o.y+=dy}m.go=m.go?d>5:d>26;if(m.go){const v=Math.min(d/dt,Math.min(330,90+d*3.2));o.x+=dx/d*v*dt;o.y+=dy/d*v*dt}as(m,()=>settleOperativeStep());sync(m)}}
function clearField(){enemies.length=0;gems.length=0;hazards.length=0;chests.length=0;boss=null;finalKilled=false;bossMarks.length=0;try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{p.breakables=[];p.nextBreakable=1e9}catch(_){}p.wave=null;p.field&&(p.field.officer=null)}
async function deploy(T,stage,df=0){operationMode='rush';stageIndex=stage;diffIndex=df;agentIndex=T[0];progression.selectedAgent=AGENTS[agentIndex].id;visual.autoLevel=false;visual.autoZoom=true;mode='setup';panel.hidden=true;await start();panel.hidden=true;p.next=1e12;p.nextFieldDrop=1e12;p.nextEliteChest=1e12;p.artifacts=[];clearField();time=70;formation(T);hudKey=''}
function toStage(s){stageIndex=s;clearField();p.x=p.y=0;for(const m of SQ)if(m.o){m.o.x=p.x-50;m.o.y=p.y-20}}
function pvStage(on){document.body.classList.toggle('dpPv',on);PV=on;try{resize()}catch(_){}}

/* 게임의 자동 진행(레벨업, 돌발 임무, 습격, 보급관 방문)은 시안 안에서 끔 */
function install(){
 loginMenu=function(){};level=function(){};combatLevelReady=()=>false;tickMassiveWave=function(){};tickFieldOfficer=function(){};captureCombatLocal=function(){};saveCombatCheckpoint=async function(){};massiveWaveActive=()=>false;
 bossSchedule=()=>TK.boss?[TK.bossAt]:[];end=function(){};spawnInterval=()=>TK.gap||1e9;pause=function(){if(!PV&&mode==='play')pauseBox()};
 artifactWeights=function(d){return TK.grade==='elite'?[0,20,50,30]:[15,45,30,10]};openSourceChest=function(){};
 resumeCombatAfterChoice=function(){hide();mode='deep';const f=TK.after;TK.after=null;if(f)f()};
 fieldMotion121.hero=hero;cameraTarget=()=>PV?(W<390?.74:.82):TK.boss?.82:.95;
 const ad=addEnemy;addEnemy=function(o={}){const e=ad(o);if(e&&TK.hpK){e.hp*=TK.hpK;e.maxHp*=TK.hpK;e.shield*=TK.hpK;e.maxShield*=TK.hpK;if(TK.spd&&e.type!=='boss'){e.speed*=TK.spd;e.contactScale=(e.contactScale||1)*TK.con}}return e};
 const pa=paintFieldAgent;paintFieldAgent=function(){const L=SQ.filter(m=>m.o).sort((a,b)=>a.o.y-b.o.y);for(const m of L)if(m.o.y<=p.y)as(m,pa);pa();for(const m of L)if(m.o.y>p.y)as(m,pa);for(const m of L)sync(m)};
 const sm=settleOperativeStep,up=update;let inUp=false;
 update=function(dt){if(!SQ.length)return up(dt);inUp=true;up(dt);inUp=false;if(mode!=='play')return;followers(dt);for(const m of SQ)if(m.o)mateCast(m,dt);TK.tick&&TK.tick(dt)};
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
 hud.querySelectorAll('.tg').forEach((d,n)=>{const m=SQ[n];if(!m)return;const w=AGENTS[m.i].weapon,c=((m.o||p).cooldowns[w]||0)/(m.o?as(m,()=>skillCooldown(w)):skillCooldown(w));if(m.o)sync(m);$('.cd',d).style.setProperty('--k',cl(c,0,1)*100+'%')});
 hud.querySelectorAll('.fu').forEach(d=>{const f=d.dataset.f,c=(p.cooldowns[f]||0)/skillCooldown(f,true);$('.cd',d).style.setProperty('--k',cl(c,0,1)*100+'%')})}
setInterval(()=>{if(!hud.hidden&&mode==='play')try{paintHud()}catch(e){console.warn(e)}},80);
function banner(t,s='',c='#d7bcff'){const b=document.createElement('div');b.className='dpBn';b.style.setProperty('--c',c);b.innerHTML=(s?`<small>${s}</small>`:'')+`<b>${t}</b>`;document.body.append(b);setTimeout(()=>b.remove(),1500)}
function screen(html,cls=''){el.className='fs18x '+cls;el.innerHTML='<div class="wr">'+html+'</div>';el.hidden=false;el.scrollTop=0;hud.hidden=true;window.__dpView=view}
function fight(){pvStage(false);el.hidden=true;hud.hidden=false;hudKey='';touch=null;mode='play';last=performance.now();paintHud(true)}
function halt(){mode='deep';touch=null}
function wipe(f){if(busy)return;busy=true;const w=document.createElement('div');w.className='dpWp';document.body.append(w);setTimeout(async()=>{try{await f()}catch(e){console.error(e)}w.classList.add('o');busy=false;setTimeout(()=>w.remove(),320)},260)}
function pauseBox(){halt();const d=document.createElement('div');d.className='dpPs';d.innerHTML='<div class="btn pri" data-x="1">작전 계속</div><div class="btn" data-x="2">작전 포기</div>';document.body.append(d);d.onclick=e=>{const x=e.target.dataset.x;if(!x)return;d.remove();if(x==='1'){mode='play';last=performance.now()}else wipe(home)}}
/* 전투 공통: 처치 목표 / 정예 / 보스 */
function battle(o){clearField();time=Math.max(time,70)+(R?R.n*14:60);const k0=kills;let wait=0,seq=0;TK={...TK,spd:0,con:1,...o,boss:!!o.boss,bossAt:time+.4,tick:null};TK.hpK=o.hpK;TK.gap=o.boss?1.6:o.gap||.42;p.runGoal=o.need||0;
 if(!o.boss){for(let i=0;i<14;i++)addEnemy({radius:240+Math.random()*90})}
 let made=false,es=[];const isE=o.elites;
 TK.count=()=>o.boss?(o.limit?Math.max(0,Math.ceil(o.limit-(time-TK.t0)))+'초':''):isE?es.filter(e=>e.hp<=0).length+' / '+isE:Math.min(o.need,kills-k0)+' / '+o.need;TK.t0=time;
 TK.tick=dt=>{
  if(wait){wait-=dt;if(wait<=0){TK.tick=null;halt();o.win()}return}
  if(p.hp<=0){p.hp=0;TK.tick=null;halt();banner('작전 실패','OPERATION FAILED','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  if(enemies.length>(o.cap||46))TK.gap=1e9;else TK.gap=o.boss?1.6:o.gap||.42;if(spawn>5)spawn=.2;
  if(isE&&!made){made=true;for(let i=0;i<isE;i++){const e=addEnemy({type:'elite',angle:i/isE*6.28-1.2,radius:280});if(e){e.hp=e.maxHp=e.maxHp*2.2;es.push(e)}}}
  if(o.boss&&boss&&!boss.dp){boss.dp=1;boss.hp=boss.maxHp=o.bossHp;boss.shield=boss.maxShield=0;boss.armor=0}
  if(o.onTick)o.onTick(dt);
  if(o.limit&&time-TK.t0>o.limit){TK.tick=null;halt();banner('시간 종료','TIME OVER','#ff8a96');setTimeout(()=>o.lose(),1100);return}
  const done=o.boss?finalKilled:isE?made&&es.every(e=>e.hp<=0):kills-k0>=o.need;
  if(done){wait=1.25;TK.gap=1e9;spawn=1e9;hazards.length=0;for(const e of enemies)if(e.hp>0){burst(e.x,e.y,'#b98cff',7,150);e.hp=0}shake=8;snd('reward');banner(o.boss?'근원체 격리':'구역 확보',o.boss?'SOURCE CONTAINED':'SECTOR SECURED')}
 };spawn=.3;fight()}
/* 미리보기: 허수아비(움직이지 않는 실제 몬스터)를 두고 고른 분대가 실제로 싸움 */
const SP=[[-120,-34],[-88,62],[-150,24],[118,-40],[92,66],[150,18],[0,-92],[-52,-84],[56,-82]];
async function preview(T,stage,lv,o={}){const seq=preview.s=(preview.s||0)+1;pvStage(true);if(!p||o.fresh||stageIndex!==stage||!SQ.length){await deploy(T,stage)}else{clearField();formation(T)}if(seq!==preview.s)return;p.hp=p.maxHp=1e8;p.cooldowns={};arm(lv);p.damage=CONFIG.damage;TK={hpK:1,gap:1e9,boss:false};spawn=1e9;enemies.length=0;
 const bossy=o.boss;TK.tick=()=>{p.hp=p.maxHp;hazards.length=0;try{AIU_HZ.state.list.length=0}catch(_){}spawn=1e9;if(p.drops)p.drops.length=0;gems.length=0;
  if(bossy){let b=enemies.find(e=>e.dm);if(!b){b=addEnemy({type:'elite',angle:0,radius:120});if(!b)return;Object.assign(b,{dm:1,type:'boss',final:true,r:46,x:p.x+112,y:p.y+4,pattern:0,castUntil:0,weakUntil:0,moveLockUntil:1e9,phaseGate:3,name:'',armor:0,shield:0,maxShield:0})}b.speed=0;b.contactScale=0;b.hp=b.maxHp=1e8;b.x=p.x+112;b.y=p.y+4;return}
  SP.forEach(([x,y],k)=>{let e=enemies.find(q=>q.dm===k+1);if(!e){e=addEnemy({type:k%4===3?'tank':'normal',angle:0,radius:100});if(!e)return;e.dm=k+1;e.x=p.x+x;e.y=p.y+y}e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<5e6)e.hp=1e7;e.shield=0;e.x+=(p.x+x-e.x)*.08;e.y+=(p.y+y-e.y)*.08})};
 hud.hidden=true;cameraZoom=W<390?.74:.82;mode='play';last=performance.now()}

/* ───── 처음 화면 ───── */
function home(){view='home';halt();TK={};SQ=[];R=null;pvStage(false);if(p)clearField();
 const row=(k,n,d,img,c)=>`<div class="md" data-go="${k}" style="--c:${c};background-image:url(${img})"><div class="t"><small>${d}</small><b>${n}</b></div></div>`;
 screen(`<div class="hd"><small>SPECIAL OPERATION</small><h1>특수 작전</h1></div><div class="mds">${row('deep','심층 작전','DEEP DIVE',A('vault.webp'),'#b98cff')}<div class="md" data-go="hold" style="--c:#c03bff;background-image:url(${A('s18.jpg')})"><span class="po" style="background-image:url(${A('p1.webp')})"></span><div class="t"><small>CONTAINMENT</small><b>침식 저지</b></div></div><div class="md" data-go="raid" style="--c:#ff8a6a;background-image:url(${A('s11.jpg')})"><img class="bs" alt="" src="${A('b9.webp')}"><div class="t"><small>SUBJUGATION</small><b>토벌전</b></div></div></div>`)}

/* ───── 요원 편성(공용) ───── */
const LSQ=(()=>{try{return JSON.parse(localStorage.getItem('dp-squad')||'null')}catch(_){return null}})();let team=Array.isArray(LSQ)&&LSQ.length===3?LSQ:[0,22,13],slot=0,chap=2;
function fuTag(k){return `<div class="fu2" style="--c:${FUSIONS[k].color}">${glyph(k,'fusion')}<b>${FUSIONS[k].name}</b></div>`}
function squadScreen(fresh){view='squad';const f=fusOf(team);
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="sh"><div class="chs">${CH.map((n,i)=>`<span data-ch="${i}" class="${i===chap?'on':''}">${n}</span>`).join('')}</div>
 <div class="tm">${team.map((i,n)=>face(i,n===slot?'on':'')).join('')}</div><div class="fur">${f.length?f.map(fuTag).join(''):'<span class="no">융합 조합 없음</span>'}</div>
 <div class="pl">${AGENTS.map((a,i)=>{const o=team.filter((_,n)=>n!==slot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k));return `<div class="mf${team.includes(i)?' us':''}${x&&!team.includes(i)?' fz':''}" data-p="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div>
 <div class="btn pri go" data-go="deepStart">작전 시작</div></div>`,'sq');
 const pl=$('.pl',el);if(TK.sl)pl.scrollLeft=TK.sl;void preview(team,chap*5,4,{fresh})}
function pickAgent(i){const n=team.indexOf(i);if(n>=0){slot=n}else{team[slot]=i;slot=(slot+1)%3}try{localStorage.setItem('dp-squad',JSON.stringify(team))}catch(_){}const sl=$('.pl',el).scrollLeft;squadScreen();$('.pl',el).scrollLeft=sl}

/* ───── 1 심층 작전 ───── */
/* 방 7개: 섹터 1~4에 방 6개, 섹터 5는 근원체. 문마다 받을 보상이 다름 */
const ROOM=[0,1,1,2,2,3,4],NEED=[24,32,38,42,48,52];
const DOOR={relic:['유물','전투','r_damage','#b98cff'],elite:['기밀 유물','정예 전투','r_elite','#f0c463'],train:['훈련','전투','cool','#6fb2ee'],supply:['보급물자','전투','crate_parts','#e7c78a'],shop:['전투 보급관','','officer','#8ff0dc'],heal:['정비','','med','#8ff0dc']};
async function deepStart(){await deploy(team,chap*5);p.maxHp=p.hp=Math.round(p.maxHp*1.5);R={n:0,lv:2,log:[],seen:[]};arm(2);doors()}
function roll(){const n=R.n;if(n===6)return['boss'];const L=n===0?['relic','supply']:['relic','relic','supply',R.lv<5?'train':'supply'].concat(n>1?['elite','elite']:[],n>1&&(p.field?.earned-(p.field?.spent||0)>=10)?['shop','shop']:[],p.hp<p.maxHp*.65?['heal','heal']:[]);const out=n===0?['train']:R.lv<3?['train']:[];while(out.length<3){const k=pk(L);if(!out.includes(k)||new Set(L.concat(out)).size<3)out.push(k)}return out.sort(()=>Math.random()-.5)}
function doors(){view='doors';halt();const st=chap*5+ROOM[R.n];if(stageIndex!==st)toStage(st);R.d=roll();const fu=fusOf(team),b=R.d[0]==='boss';
 const sub=k=>k==='boss'?'근원체 격리':k==='train'?(R.lv===2&&fu.length?FUSIONS[fu[0]].name+' 개방':R.lv===3?'스킬 갈래 개방':R.lv===4?'스킬 진화':'스킬 강화'):k==='heal'?'체력 <i>40%</i> 회복':k==='supply'?'<i>+25</i>':k==='shop'?'유물 구매':k==='elite'?'정예 <i>2</i>체':'<i>3</i>개 중 하나';
 const ic=k=>k==='train'&&R.lv===2&&fu.length?`<div class="gi">${glyph(fu[0],'fusion')}</div>`:k==='train'?`<div class="gi">${glyph(AGENTS[team[0]].weapon,R.lv===4?'evolution':'')}</div>`:k==='shop'?`<div class="gi of" style="background-image:url(${A('officer.webp')})"></div>`:`<img alt="" src="${A(DOOR[k][2]+'.webp')}">`;
 screen(`<div class="bx" style="background-image:url(${A('s'+st+'.jpg')})">${b?`<img class="bs" alt="" src="${A('b'+st+'.webp')}">`:''}<div class="tt"><small>CHAPTER 0${chap+1}</small><h1>${STAGES[st].name}</h1></div></div>
 <div class="pg">${ROOM.map((_,i)=>`<i class="${i<R.n?'d':i===R.n?'n':''}${i===6?' b':''}"></i>`).join('')}</div>
 <div class="hpq"><span class="hb"><i style="transform:scaleX(${p.hp/p.maxHp})"></i></span><b>${Math.ceil(p.hp)}</b><img alt="" src="${A('crate_parts.webp')}"><b>${fieldBalance()}</b></div>
 ${b?`<div class="bgo"><div class="btn red" data-door="0">근원체 격리 시작</div></div>`:`<div class="ds">${R.d.map((k,i)=>`<div class="dr ${i%2?'L':'R'}" data-door="${i}" style="--c:${DOOR[k][3]};animation-delay:${i*.09}s"><div class="cd"></div><div class="gl"></div>${ic(k)}<div class="tx"><b>${DOOR[k][0]}</b><span>${sub(k)}</span></div>${DOOR[k][1]?`<em class="${k==='elite'?'e':''}">${DOOR[k][1]}</em>`:''}</div>`).join('')}</div>`}
 ${p.artifacts.length?`<div class="own">${p.artifacts.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]}">`).join('')}</div>`:''}`,'dsn')}
function next(){R.n++;R.n>6?result(true):doors()}
function enter(i){const k=R.d[i];R.log.push(k);wipe(()=>{
 if(k==='heal'){p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.4);snd('shield');next();return}
 if(k==='shop'){el.hidden=true;hud.hidden=true;p.field.officer={x:p.x,y:p.y,left:99,until:1e9};mode='play';TK.after=next;view='shop';window.__dpView=view;void openFieldShop();return}
 const st=STAGES[stageIndex].scale,n=R.n,base={title:STAGES[stageIndex].name,lv:R.lv,lose:()=>result(false),win:()=>reward(k)};view='fight';window.__dpView=view;
 if(k==='boss')battle({...base,boss:true,bossHp:BHP,hpK:2.6/st,spd:1.45,con:2.6,cap:34,win:()=>result(true)});
 else battle({...base,need:NEED[n],gap:.34-n*.03,cap:42+n*6,elites:k==='elite'?2:0,spd:1+n*.11,con:.55+n*.5,hpK:(1+n*.75)/st})})}
let BHP=20000;
function reward(k){
 if(k==='train'){R.lv++;arm(R.lv);const f=fusOf(team);snd('level');if(R.lv===3&&f.length){fusionReveal(f,next);return}banner(R.lv===4?'스킬 갈래 개방':R.lv===5?'스킬 진화':'스킬 강화','SQUAD LV.'+R.lv,'#9fd0ff');setTimeout(()=>wipe(next),900);return}
 if(k==='supply'){p.field.earned+=25;banner('보급물자 +25','SUPPLY','#e7c78a');setTimeout(()=>wipe(next),900);return}
 TK.grade=k==='elite'?'elite':'';TK.after=()=>wipe(next);view='relic';window.__dpView=view;hud.hidden=true;mode='play';snd('artifact');artifactDraft()}
/* 융합 개방: 두 요원이 부딪히고, 실제 융합이 바로 전장에서 나감 */
function fusionReveal(f,done){view='fuse';window.__dpView=view;const k=f[0],F=FUSIONS[k],ia=team.find(i=>AGENTS[i].weapon===F.a),ib=team.find(i=>AGENTS[i].weapon===F.b);hud.hidden=true;
 const d=document.createElement('div');d.className='dpFu';d.style.setProperty('--c',F.color);d.innerHTML=`<div class="a" style="background-image:url(${A('p'+ia+'.webp')})"></div><div class="b" style="background-image:url(${A('p'+ib+'.webp')})"></div><div class="fl"></div><div class="n"><small>FUSION</small><b>${F.name}</b></div>`;document.body.append(d);setTimeout(()=>{done();d.classList.add('o');setTimeout(()=>d.remove(),320)},2000)}
function result(win){view='result';halt();const n=R.n;R=null;p.drops.length=0;const rel=p.artifacts,rw=win?[['credits','29,640'],['tacticalData','502'],['prisms','34']]:n?[['credits',(2100*n).toLocaleString()],['tacticalData',String(30*n)]]:[];snd(win?'reward':'ui');
 screen(`<div class="bx tall" style="background-image:url(${A('p'+team[0]+'.webp')})"><div class="tt"><small>${win?'OPERATION CLEAR':'OPERATION FAILED'}</small><h1>${win?'작전 성공':'작전 실패'}</h1></div></div><div class="tm sm">${team.map(i=>face(i)).join('')}</div>${rel.length?`<div class="own c">${rel.map(a=>`<img alt="" src="${(window.ARTIFACT_ICONS||{})[a.key]}">`).join('')}</div>`:''}<div class="rw">${rw.map(([k,v])=>`<div><img alt="" src="${A(k+'.webp')}"><b>${v}</b></div>`).join('')}</div><div class="bgo"><div class="btn pri" data-go="squad">${rw.length?'받기':'확인'}</div></div>`,'rs')}

/* ───── 2 침식 저지 ───── */
let H=null;const NB=s=>[s%5?s-1:-1,s%5<4?s+1:-1,s-5,s+5].filter(x=>x>=0&&x<20);
function holdInit(){H={c:Array.from({length:20},(_,s)=>s===19?92:s===18?78:s===14?71:s===17?64:s===13?48:s===9?40:Math.max(4,(s/5|0)*14+s%5*4)),a:{12:22,8:5,17:0},sel:14,cr:3200,t:0};}
const rate=s=>{let v=1.4+(s/5|0)*.7;for(const q of NB(s))if(H.c[q]>=70)v+=1.5;const a=H.a[s];if(a!=null)v-=7+(trait(a).includes(s%8)?4:0);return v};
function holdScreen(){view='hold';halt();pvStage(false);if(!H)holdInit();const stb=Math.round(100-H.c.reduce((a,b)=>a+b)/20);
 screen(`<div class="bk" data-go="home"></div><div class="hd r"><small>CONTAINMENT</small><h1>침식 저지</h1><div class="st"><b>${stb}</b><span>안정도</span></div></div>
 <div class="mp">${[3,2,1,0].map(c=>`<div class="rw5"><em>${CH[c]}</em><div class="cs">${[0,1,2,3,4].map(i=>{const s=c*5+i;return `<div class="ss" data-sc="${s}"><span class="ph" style="background-image:url(${A('s'+s+'.jpg')})"></span><span class="er"></span>${H.a[s]!=null?`<span class="af" style="background-image:url(${A('p'+H.a[s]+'.webp')})"></span>`:''}<b></b></div>`}).join('')}</div></div>`).join('')}</div><div class="hs"></div>`,'hl');holdPaint();holdSheet()}
function holdPaint(){if(view!=='hold')return;el.querySelectorAll('.ss').forEach(d=>{const s=+d.dataset.sc,c=H.c[s];d.style.setProperty('--e',c/100);d.classList.toggle('on',s===H.sel);d.classList.toggle('hot',c>=70&&c<100);d.classList.toggle('dead',c>=100);$('b',d).textContent=c>=100?'함락':Math.round(c)+'%'});const st=$('.st b',el);if(st)st.textContent=Math.round(100-H.c.reduce((a,b)=>a+b)/20);const q=$('.hs .er2 i',el);if(q){q.style.transform=`scaleX(${H.c[H.sel]/100})`;$('.hs .pc',el).textContent=Math.round(H.c[H.sel])+'%'}}
const sortie=s=>{const a=H.a[s]??0,b=partner(a),T=[a,b>=0?b:22];for(const x of [13,5,18])if(!T.includes(x)&&T.length<3)T.push(x);return T};
function holdSheet(pick){const s=H.sel,a=H.a[s],r=rate(s);$('.hs',el).innerHTML=pick?`<div class="pl two">${AGENTS.map((g,i)=>`<div class="mf${Object.values(H.a).includes(i)?' us':''}" data-as="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${g.name}</b></div>`).join('')}</div>`:
 `<div class="in"><div class="big" data-pick="1" ${a!=null?`style="background-image:url(${A('p'+a+'.webp')})"`:''}>${a!=null?`<b>${AGENTS[a].name}</b>`:'<u></u>'}</div><div class="tx"><small>${CH[s/5|0]} ${s%5+1}</small><h2>${STAGES[s].name}</h2><div class="er2"><i></i></div><div class="ln"><b class="pc"></b><span class="${r>0?'up':'dn'}">${r>0?'+':'−'}${Math.abs(r).toFixed(1)}% / 시간</span></div></div></div><div class="btn pri" data-sortie="1">직접 출격</div>`;holdPaint()}
setInterval(()=>{if(view!=='hold'||!H||document.hidden)return;H.t++;const r=H.c.map((_,s)=>rate(s));H.c=H.c.map((c,s)=>c>=100?100:cl(c+r[s]*.12,0,100));holdPaint()},400);
function holdSortie(){const s=H.sel,T=sortie(s);wipe(async()=>{await deploy(T,s);p.maxHp=p.hp=Math.round(p.maxHp*1.5);arm(4);view='fight';window.__dpView=view;const back=ok=>wipe(()=>{if(ok){H.c[s]=Math.max(0,H.c[s]-55);H.cr+=1200}holdScreen();if(ok)banner('침식 −55%',STAGES[s].name,'#9fd0ff')});battle({title:STAGES[s].name,lv:4,need:60,gap:.2,cap:60,spd:1.35,con:2.2,hpK:2.2/STAGES[s].scale,win:()=>back(true),lose:()=>back(false)})})}

/* ───── 3 토벌전 ───── */
const PH=[['장막',1],['장갑',0],['본체',5]];const RB=[4,9,11,19];let rb=1,rd=0,rs=0,rslot=0,rt=[[3,23,18],[0,22,2],[5,1,20]],rpick=false;
const fit=(T,k)=>T.filter(i=>trait(i).includes(PH[k][1])).length;
function raidScreen(fresh){view='raid';const s=RB[rb];
 screen(`<div class="bk" data-go="home"></div><div class="lv2"></div><div class="tt0"><small>SUBJUGATION</small><h1>${STAGES[s].name}</h1></div><div class="nx" data-rb="1"></div><div class="nx p" data-rb="-1"></div><div class="sh rd">
 ${rpick?`<div class="tm">${rt[rs].map((i,n)=>face(i,n===rslot?'on':'')).join('')}</div><div class="fur">${fusOf(rt[rs]).map(fuTag).join('')||'<span class="no">융합 조합 없음</span>'}</div><div class="pl two">${AGENTS.map((a,i)=>{const o=rt[rs].filter((_,n)=>n!==rslot),x=fusOf([...o,i]).some(k=>!fusOf(o).includes(k)),u=rt.some((t,k)=>k!==rs&&t.includes(i));return `<div class="mf${u||rt[rs].includes(i)?' us':''}${x?' fz':''}${trait(i).includes(PH[rs][1])?' wk':''}" data-rp="${i}"><span style="background-image:url(${A('p'+i+'.webp')})"></span><b>${a.name}</b></div>`}).join('')}</div><div class="btn pri go" data-rok="1">확인</div>`
 :`<div class="rows">${rt.map((T,k)=>`<div class="rr${k===rs?' on':''}" data-rs="${k}"><div class="ph"><small>PHASE 0${k+1}</small><b>${PH[k][0]}</b><span style="--c:${TRAIT_COLORS[PH[k][1]]}">${TRAITS[PH[k][1]]} 약점</span></div><div class="ff">${T.map((i,n)=>`<div class="mf${trait(i).includes(PH[k][1])?' wk':''}" data-rf="${k},${n}"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div></div>`).join('')}</div><div class="df">${DIFF.map((d,i)=>`<span data-rd="${i}" class="${i===rd?'on':''}">${d.name}</span>`).join('')}</div><div class="btn red go" data-go="raidStart">토벌 시작</div>`}</div>`,'sq rdv');
 void preview(rt[rs],s,4,{boss:true,fresh})}
async function raidStart(){const s=RB[rb];await deploy(rt[0],s,rd);let k=0;const set=n=>{SQ=[];formation(rt[n]);p.cooldowns={};arm(4);p.damage=CONFIG.damage*(.8+.3*fit(rt[n],n));TK.lv=100+n;TK.title=`PHASE 0${n+1} ${PH[n][0]}`};p.maxHp=p.hp=Math.round(p.maxHp*2.4);set(0);view='fight';window.__dpView=view;
 battle({title:'PHASE 01 '+PH[0][0],lv:100,boss:true,limit:90,bossHp:[24000,34000,46000][rd],hpK:1.4/STAGES[s].scale,spd:1.3,con:2+rd*.6,cap:20,onTick(){if(!boss)return;const q=boss.hp/boss.maxHp,n=q>.667?0:q>.334?1:2;if(n>k){k=n;for(const m of SQ){const o=m.o||p;burst(o.x,o.y,'#d7bcff',14,170)}set(k);banner(PH[k][0],'PHASE 0'+(k+1),TRAIT_COLORS[PH[k][1]]);shake=10;paintHud(true)}},
  win:()=>raidResult(true),lose:()=>raidResult(false)})}
function raidResult(w){view='rres';const s=RB[rb];screen(`<div class="bx tall" style="background-image:url(${A('s'+s+'.jpg')})"><img class="bs${w?' dn':''}" alt="" src="${A('b'+s+'.webp')}"><div class="tt"><small>${w?'SOURCE CONTAINED':'SUBJUGATION FAILED'}</small><h1>${w?'토벌 성공':'토벌 실패'}</h1></div></div><div class="nine">${rt.flat().map(i=>`<div class="mf"><span style="background-image:url(${A('p'+i+'.webp')})"></span></div>`).join('')}</div>${w?`<div class="rw"><div><img alt="" src="${A('residualCore.webp')}"><b>${[2,4,7][rd]}</b></div><div><img alt="" src="${A('credits.webp')}"><b>${[8000,14000,24000][rd].toLocaleString()}</b></div></div>`:''}<div class="bgo"><div class="btn pri" data-go="raid">${w?'받기':'확인'}</div></div>`,'rs')}

/* ───── 입력 ───── */
el.addEventListener('click',e=>{if(busy)return;const t=e.target.closest('[data-go],[data-ch],[data-p],[data-door],[data-sc],[data-pick],[data-as],[data-sortie],[data-rs],[data-rf],[data-rp],[data-rok],[data-rd],[data-rb],.tm .fc');if(!t)return;const d=t.dataset;try{unlockAudio()}catch(_){}
 if(d.go){if(d.go==='home')wipe(home);if(d.go==='deep'||d.go==='squad')wipe(()=>squadScreen(true));if(d.go==='deepStart')wipe(deepStart);if(d.go==='hold')wipe(holdScreen);if(d.go==='raid'){rpick=false;wipe(()=>raidScreen(true))}if(d.go==='raidStart')wipe(raidStart);return}
 if(d.ch){chap=+d.ch;squadScreen(true);return}if(d.p){pickAgent(+d.p);return}if(d.door){enter(+d.door);return}
 if(d.sc){H.sel=+d.sc;holdSheet();return}if(d.pick){holdSheet(true);return}if(d.as){const i=+d.as;for(const k in H.a)if(H.a[k]===i)delete H.a[k];if(H.a[H.sel]!==i&&Object.keys(H.a).length>=6&&H.a[H.sel]==null){delete H.a[Object.keys(H.a)[0]]}H.a[H.sel]=i;holdScreen();return}if(d.sortie){holdSortie();return}
 if(d.rf){const[k,n]=d.rf.split(',').map(Number);rs=k;rslot=n;rpick=true;raidScreen();return}if(d.rs){if(rs!==+d.rs){rs=+d.rs;raidScreen()}return}if(d.rok){rpick=false;raidScreen();return}if(d.rd){rd=+d.rd;raidScreen();return}if(d.rb){rb=(rb+ +d.rb+4)%4;raidScreen(true);return}
 if(d.rp){const i=+d.rp,sl=$('.pl',el).scrollLeft;for(let k=0;k<3;k++){const n=rt[k].indexOf(i);if(n>=0){if(k===rs&&n===rslot)return;rt[k][n]=rt[rs][rslot];break}}rt[rs][rslot]=i;rslot=(rslot+1)%3;raidScreen();$('.pl',el).scrollLeft=sl;return}
 if(t.classList.contains('fc')){const n=[...t.parentNode.children].indexOf(t);const sl=$('.pl',el)?.scrollLeft;if(view==='squad'){slot=n;squadScreen()}else if(view==='raid'){rslot=n;raidScreen()}const q=$('.pl',el);if(q&&sl)q.scrollLeft=sl}});
hud.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-s],[data-a]');if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.a)pauseBox();else swap(+t.dataset.s)});
window.__dp={get s(){return{view,R,lv:R?.lv,busy,mode,hp:p?.hp,max:p?.maxHp,kills,need:p?.runGoal,count:TK.count?.(),boss:boss&&[boss.hp,boss.maxHp],sq:SQ.map(m=>[m.i,!!m.o]),fu:p&&Object.keys(p.fusions||{}),rel:p?.artifacts?.length,en:enemies?.length,H}},go:f=>eval(f)};
const boot=setInterval(()=>{try{if(typeof start!=='function'||typeof AGENTS==='undefined'||!FUSIONS.nf01||typeof agentSpriteRows==='undefined')return;clearInterval(boot);document.getElementById('aiuBoot')?.remove();progression.owned=AGENTS.map(a=>a.id);progression.sectorUnlocked=19;document.body.append(el,hud);document.body.classList.add('dpOn');install();home()}catch(e){console.warn(e)}},200);
})();
