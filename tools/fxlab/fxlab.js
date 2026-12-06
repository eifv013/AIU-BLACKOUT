/* AIU 연출 시안 실험실: 처치 / 보스 등장 / 게임 종료
   게임 본체 함수(update, draw, end, fieldKillPoints)를 감싸서 후보 연출을 얹는다.
   본체 로직(데미지, 보상, 판정)은 건드리지 않고 화면 연출과 시간 흐름만 바꾼다. */
(()=>{
const FX={v:{kill:'B',boss:'B',end:'C'},list:[],clock:0,stopUntil:0,slowUntil:0,slowScale:1,lastBoss:null,ending:false,overlay:[],cam:null};
window.FXLAB=FX;
const now=()=>performance.now();
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ENEMY_COLOR=e=>e.type==='boss'?'#ed496d':e.type==='elite'?'#a64a84':e.type==='tank'?'#8b8063':e.type==='runner'?'#d27a5b':e.type==='ward'?'#477f9b':e.type==='shade'?'#7061ac':'#783b55';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>1-Math.pow(1-clamp(t,0,1),3);
const safeSound=(k,s)=>{try{sound(k,s)}catch(_){}};
const vib=(p)=>{try{deviceVibrate(p)}catch(_){}};

/* ---------- 화면 고정 오버레이 캔버스 ---------- */
const ov=document.createElement('canvas');ov.id='fxOverlay';
ov.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9000';
document.body.append(ov);const oc=ov.getContext('2d');
function sizeOv(){const d=Math.min(devicePixelRatio||1,2);ov.width=innerWidth*d;ov.height=innerHeight*d;oc.setTransform(d,0,0,d,0,0)}
addEventListener('resize',sizeOv);sizeOv();

/* ---------- 시간 흐름: 히트스톱과 슬로모션 ---------- */
function scaleNow(){const t=now();if(t<FX.stopUntil)return 0;if(t<FX.slowUntil)return FX.slowScale;return 1}
function hitStop(ms){if(reduced)return;FX.stopUntil=Math.max(FX.stopUntil,now()+ms)}
function slowMo(ms,scale){FX.slowUntil=now()+ms;FX.slowScale=scale}

const origUpdate=update;
update=function(step){
  const s=scaleNow();
  FX.clock+=step*(FX.ending?1:s);
  if(s>0)origUpdate(step*s);
  try{if(s>0&&mode==='play')tickArtifactFx()}catch(_){}
  // 보스 등장 감지: 새 보스 객체가 생기면 등장 연출
  try{if(typeof boss!=='undefined'&&boss&&boss!==FX.lastBoss){FX.lastBoss=boss;bossIntro(boss)}}catch(_){}
};

/* ---------- 처치 연출 ---------- */
const origKill=fieldKillPoints;
fieldKillPoints=function(e){
  try{if(e&&e.type!=='boss')killFx(e);else if(e)bossDeathFx(e);if(e&&e.artifactGuard)artifactKillFx(e)}catch(_){}
  return origKill.apply(this,arguments);
};
function add(o){if(FX.list.length<500)FX.list.push({t0:FX.clock,...o})}
function killFx(e,force){
  const v=force||FX.v.kill,c=ENEMY_COLOR(e),r=e.r||10,big=!!e.elite;
  if(v==='off')return;
  if(v==='A'){ // 파편 섬광
    add({k:'flash',x:e.x,y:e.y,r:r*1.35,dur:.08});
    add({k:'ring',x:e.x,y:e.y,r0:r,r1:r*(big?3.2:2.2),dur:.28,c:'#ffd9e6',w:2});
    const n=big?12:6;
    for(let i=0;i<n;i++){const a=Math.PI*2*i/n+Math.random()*.6,sp=(big?240:170)*(.6+Math.random()*.6);
      add({k:'shard',x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,rot:Math.random()*6,vr:(Math.random()-.5)*18,s:(big?6:4)+Math.random()*3,c:i%3?c:'#ffffff',dur:.38+Math.random()*.12})}
    if(big){hitStop(45);shake=Math.max(shake,6)}
  }else if(v==='B'){ // 글리치 소멸: 흰 실루엣 → 색 분리 + 가로 조각 어긋남 → 픽셀 조각 흩어짐 → 가로선으로 꺼짐
    const low=typeof visual!=='undefined'&&visual.quality==='low';
    add({k:'glitch',x:e.x,y:e.y,r,c,dur:big?.55:.38,seed:Math.random()*999,big});
    const n=low?(big?6:3):(big?18:10),cols=[c,c,'#ff4d6d','#5ff2ff','#ffffff'];
    for(let i=0;i<n;i++){const side=Math.random()<.5?-1:1;add({k:'block',x:e.x+(Math.random()-.5)*r*1.4,y:e.y+(Math.random()-.5)*r*1.4,vx:side*(40+Math.random()*150),vy:-15-Math.random()*55,s:Math.random()<.3?4:3,c:cols[i%cols.length],dur:.32+Math.random()*.3,flick:Math.random()*10})}
    if(big){add({k:'ring',x:e.x,y:e.y,r0:r,r1:r*3,dur:.32,c:'#ff4d6d',w:2});add({k:'ring',x:e.x+2,y:e.y,r0:r,r1:r*2.6,dur:.32,c:'#5ff2ff',w:1.5});shake=Math.max(shake,4)}
  }else if(v==='C'){ // 충격파와 흔적
    add({k:'scorch',x:e.x,y:e.y,r:r*1.15,c,dur:1.4});
    add({k:'core',x:e.x,y:e.y,r:r*(big?2.4:1.8),dur:.16});
    add({k:'ring',x:e.x,y:e.y,r0:r*.6,r1:r*(big?3.6:2.6),dur:.3,c:'#ffffff',w:2.5});
    add({k:'ring',x:e.x,y:e.y,r0:r*.4,r1:r*(big?2.6:1.8),dur:.36,c,w:4});
    if(big){hitStop(70);shake=Math.max(shake,8)}
  }
}
function bossDeathFx(e){
  if(FX.v.kill==='off')return;
  hitStop(160);shake=Math.max(shake,14);vib([40,30,80]);
  add({k:'flash',x:e.x,y:e.y,r:(e.r||40)*2.4,dur:.18});
  for(let i=0;i<3;i++)add({k:'ring',x:e.x,y:e.y,r0:e.r,r1:e.r*(4+i*2),dur:.45+i*.15,c:i===1?'#ffd27a':'#ff6d8f',w:4-i});
  for(let i=0;i<22;i++){const a=Math.random()*6.28,sp=200+Math.random()*260;add({k:'shard',x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,rot:0,vr:(Math.random()-.5)*14,s:7+Math.random()*6,c:i%2?'#ed496d':'#ffe3ea',dur:.7})}
}

/* ---------- 보스 등장 연출 ---------- */
// 보스 별칭: 등장할 때마다 무작위 (형용 + 존재 두 단어, 한 작전 안에서는 겹치지 않음)
const ALIAS_A=['강철의','거꾸로 선','검은','굶주린','깨진','끝나지 않는','녹슨','녹아내린','눈먼','멈춘','붉은','속삭이는','얼어붙은','울부짖는','웃는','이름 없는','잊혀진','잠든','잿빛','차가운','타버린','텅 빈','흐느끼는'];
const ALIAS_B=['거울','관객','그림자','등대지기','목격자','목소리','문지기','방랑자','사냥꾼','사서','설교자','성가대','수집가','순례자','시계탑','심판자','오르골','인형','재단사','정원사','조각상','지휘자','파수꾼'];
function bossAlias(){const used=(p&&(p.bossAliasUsed||(p.bossAliasUsed=[])))||[];let n='';for(let k=0;k<30;k++){n=ALIAS_A[Math.floor(Math.random()*ALIAS_A.length)]+' '+ALIAS_B[Math.floor(Math.random()*ALIAS_B.length)];if(!used.includes(n))break}used.push(n);return n}
function stageBossInfo(b){let desc='';try{desc=SOURCE_TYPES[stageIndex].desc}catch(_){}const alias=b.alias||(b.alias=bossAlias());return {name:'근원체 “'+alias+'”',alias,type:b.name||'근원체',desc,idx:(runBosses||0)+1}}
function bossIntro(b){
  const v=FX.v.boss;if(v==='off')return;const info=stageBossInfo(b),t=now();
  if(v==='A'){ // WARNING 경보
    b.moveLockUntil=Math.max(b.moveLockUntil||0,time+1.6);
    FX.overlay.push({k:'warning',t0:t,dur:2000,info});
    safeSound('error',.9);setTimeout(()=>safeSound('error',.9),520);setTimeout(()=>safeSound('error',.9),1040);
    setTimeout(()=>{add({k:'ring',x:b.x,y:b.y,r0:b.r,r1:b.r*5,dur:.5,c:'#ff526e',w:5});add({k:'flash',x:b.x,y:b.y,r:b.r*1.8,dur:.12});shake=Math.max(shake,10);vib([30,40,70]);safeSound('crush',1)},1550);
  }else if(v==='B'){ // 착지 예고: 조준 원 + 낙하 그림자 → 착지 충격파, 파편, 균열 → 하단 이름표
    {const a=Math.random()*6.28,d=210;b.x=p.x+Math.cos(a)*d;b.y=p.y+Math.sin(a)*d*.8}
    b.moveLockUntil=Math.max(b.moveLockUntil||0,time+1.6);b.introHide={until:FX.clock+1.2};
    add({k:'reticle',x:b.x,y:b.y,r:b.r*3.2,dur:1.2,b});
    safeSound('error',.7);
    setTimeout(()=>{const R=b.r;
      add({k:'flash',x:b.x,y:b.y,r:R*2.2,dur:.12});
      add({k:'wave',x:b.x,y:b.y,r0:R,r1:R*9,dur:.62,c:'255,140,90'});
      add({k:'wave',x:b.x,y:b.y,r0:R*.8,r1:R*6,dur:.5,c:'255,236,210',delay:.07});
      add({k:'crater',x:b.x,y:b.y,r:R*2.4,dur:2.6});
      for(let i=0;i<22;i++)add({k:'streak',x:b.x,y:b.y,a:Math.random()*6.28,r0:R*.9,len:R*(1.8+Math.random()*2.6),wd:4+Math.random()*6,dur:.26+Math.random()*.12});
      for(let i=0;i<8;i++){const a=Math.random()*6.28;add({k:'ember',x:b.x+Math.cos(a)*R*1.6,y:b.y+Math.sin(a)*R*1.6,vx:Math.cos(a)*14,vy:-30-Math.random()*40,s:2+Math.random()*2,c:i%2?'#ffb36b':'#ff6d5c',dur:1+Math.random()*.6,delay:.1+Math.random()*.3})}
      for(let i=0;i<18;i++){const a=Math.random()*6.28,sp=180+Math.random()*320;add({k:'debris',x:b.x+Math.cos(a)*R*.6,y:b.y+Math.sin(a)*R*.6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:3+Math.random()*5,rot:Math.random()*6,vr:(Math.random()-.5)*16,c:i%3?'#5b4652':'#ff7a5c',dur:.55+Math.random()*.35})}
      for(let i=0;i<14;i++){const a=i/14*6.28;add({k:'dust',x:b.x+Math.cos(a)*R,y:b.y+Math.sin(a)*R,vx:Math.cos(a)*120,vy:Math.sin(a)*120,s:R*.5,dur:.7})}
      FX.overlay.push({k:'tint',t0:now(),dur:200});
      FX.cam={from:cameraZoom,to:cameraZoom*1.07,t0:now(),dur:380};
      hitStop(90);shake=Math.max(shake,16);vib([40,30,90]);safeSound('crush',1)},1200);
    FX.overlay.push({k:'plate2',t0:t+1380,dur:2800,info});
  }else if(v==='C'){ // 시네마틱 컷
    b.moveLockUntil=Math.max(b.moveLockUntil||0,time+1);
    slowMo(1700,.25);
    FX.cam={from:cameraZoom,to:Math.max(.62,cameraZoom*.72),t0:t,dur:2000,b};
    FX.overlay.push({k:'cine',t0:t,dur:2200,info,b});
    safeSound('crush',.8);vib([20,60,20]);
  }
}

// 결과 연출 소리: 통신이 끊기는 듯한 지지직(잡음)만. 타격음이나 효과음 묶음은 쓰지 않음
function staticSound(seconds,level){
  try{
    if(typeof audio==='undefined'||!audio||audio.state!=='running'||visual.sound===false||!volumeValue(visual.sfxVolume)||document.hidden)return;
    const sr=audio.sampleRate,n=Math.floor(sr*seconds),buf=audio.createBuffer(1,n,sr),d=buf.getChannelData(0);
    let gate=0,hold=0;
    for(let i=0;i<n;i++){if(hold<=0){gate=Math.random()<.62?(.35+.65*Math.random()):0;hold=Math.floor(sr*(.004+.03*Math.random()))}hold--;const env=Math.min(1,i/(sr*.01))*Math.min(1,(n-i)/(sr*.12));d[i]=(Math.random()*2-1)*gate*env}
    const src=audio.createBufferSource();src.buffer=buf;
    const hp=audio.createBiquadFilter();hp.type='highpass';hp.frequency.value=1400;
    const bp=audio.createBiquadFilter();bp.type='bandpass';bp.frequency.value=3200;bp.Q.value=.6;
    const g=audio.createGain();g.gain.value=.16*level;
    src.connect(hp);hp.connect(bp);bp.connect(g);g.connect(typeof sfxBus!=='undefined'&&sfxBus?sfxBus:audio.destination);src.start();
  }catch(_){}
}
/* ---------- 게임 종료 연출 ---------- */
const origEnd=end;
end=function(win){
  const v=FX.v.end;
  if(v==='off'||mode!=='play')return origEnd.apply(this,arguments);
  if(FX.ending)return;
  FX.ending=true;const t=now();let dur=1500;
  const stats={time:Math.floor(time),kills,win};
  try{Object.assign(stats,{bosses:runBosses||0,level:p.level,agent:AGENTS[agentIndex].name,stage:STAGES[stageIndex].name,diff:DIFF[diffIndex].name,total:operationMode==='endless'?0:missionDuration(),combo:p.comboBest||0})}catch(_){}
  if(v==='A'){ // 슬로모 피니시
    slowMo(1300,.18);dur=1500;
    FX.overlay.push({k:'finish',t0:t,dur,win});
    if(win){const gone=enemies.filter(e=>e.hp>0&&e.type!=='boss'&&visible(e.x,e.y,40));for(const e of gone)killFx({...e,elite:false});enemies=enemies.filter(e=>!gone.includes(e));safeSound('level',1)}
    else{safeSound('hurt',1);vib([60,40,90])}
    shake=Math.max(shake,win?6:10);
  }else if(v==='B'){ // 결과 도장
    FX.stopUntil=t+1700;dur=1700;
    FX.overlay.push({k:'stamp',t0:t,dur,win,stats});
    setTimeout(()=>{shake=10;vib(win?[30,30,60]:[70,40,70]);safeSound(win?'reward':'error',1)},260);
  }else if(v==='C'){ // 신호 연출
    dur=win?2300:2400;FX.stopUntil=t+dur;
    // 제목이 나온 뒤에는 화면을 눌러야 결과 화면으로 넘어감 (정산은 연출이 끝나는 즉시 진행, 결과 화면은 제목 화면 아래에서 미리 준비)
    var holdItem={k:win?'contain':'signal',t0:t,dur:1e9,anim:dur,stats,hold:true};FX.overlay.push(holdItem);
    if(win){
      // 격리 고리가 퍼지며 지나가는 적을 글리치로 지움 (보상 계산과 무관, 화면 정리용)
      const speed=.95; // 화면 px / ms
      for(const e of enemies){if(!(e.hp>0)||e.type==='boss'||!visible(e.x,e.y,40))continue;
        const d=Math.hypot(e.x-p.x,e.y-p.y)*cameraZoom;
        setTimeout(()=>{if(!FX.ending)return;killFx({...e,elite:false},'B');const i=enemies.indexOf(e);if(i>=0)enemies.splice(i,1)},d/speed)}
      staticSound(.45,.8);vib([20,40,20,40,60]);
    }else{staticSound(.9,1);vib([90,30,90])}
  }
  setTimeout(()=>{FX.ending=false;FX.stopUntil=0;FX.slowUntil=0;FX.cam=null;
    origEnd.call(this,win);
    if(v==='B')revealResults();
    if(v==='C'&&holdItem)waitTap(holdItem);
  },dur);
};
// 제목 화면 유지 → 화면을 누르면 0.3초 동안 걷히며 결과 화면이 보임
function waitTap(item){
  item.tapReady=now();
  const catcher=document.createElement('div');catcher.style.cssText='position:fixed;inset:0;z-index:9001;background:transparent;cursor:pointer;touch-action:manipulation';
  const go=ev=>{ev.preventDefault();ev.stopPropagation();if(item.closeAt)return;item.closeAt=now();catcher.remove();setTimeout(()=>{item.dur=0},320)};
  catcher.addEventListener('pointerdown',go);catcher.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation()});
  document.body.append(catcher);
}
// 결과 화면: 항목이 차례로 나타나고 숫자가 올라감 (B 후보)
function revealResults(){
  const root=document.querySelector('#panel .combatResult');if(!root)return;
  const cells=[...root.querySelectorAll('.resultGrid > *')];
  cells.forEach((el,i)=>{el.style.opacity='0';el.style.transform='translateY(10px)';el.style.transition='opacity .25s ease, transform .25s ease';
    setTimeout(()=>{el.style.opacity='1';el.style.transform='none';
      for(const leaf of el.querySelectorAll('*'))if(!leaf.children.length){const m=leaf.textContent.trim().match(/^(\+?)([\d,]+)$/);if(m){const target=Number(m[2].replace(/,/g,''));if(target>0){const t0=now();const tick=()=>{const q=ease((now()-t0)/600);leaf.textContent=m[1]+Math.round(target*q).toLocaleString('en-US');if(q<1)requestAnimationFrame(tick)};tick()}}}
    },120+i*55)});
}

/* ---------- 그리기 ---------- */
const origDraw=draw;
draw=function(){
  // 시네마틱 카메라: 줌을 잠시 바꿨다가 되돌림
  let saved=null;
  if(FX.cam&&typeof cameraZoom!=='undefined'){const q=(now()-FX.cam.t0)/FX.cam.dur;if(q>=1)FX.cam=null;else{saved=cameraZoom;const k=q<.25?ease(q/.25):q>.75?1-ease((q-.75)/.25):1;cameraZoom=FX.cam.from+(FX.cam.to-FX.cam.from)*k}}
  origDraw.apply(this,arguments);
  if(saved!==null)cameraZoom=saved;
  try{drawWorld();drawOverlay()}catch(err){console.warn(err)}
};
function drawWorld(){
  if(!p)return;const c=ctx;c.save();
  const z=(FX.cam?cameraZoom:cameraZoom);
  c.translate(W/2,H/2);c.scale(z,z);c.translate(-p.x,-p.y);
  try{drawArtifactWorld(c)}catch(_){}
  FX.list=FX.list.filter(o=>FX.clock-o.t0<o.dur+(o.delay||0));
  // 바닥 흔적을 먼저
  for(const o of FX.list){if(o.k!=='scorch')continue;const q=(FX.clock-o.t0)/o.dur;c.save();c.translate(o.x,o.y);c.globalAlpha=(1-q)*.5;c.fillStyle='#07040a';c.beginPath();c.ellipse(0,0,o.r*1.2,o.r*.8,0,0,7);c.fill();c.globalAlpha=(1-q)*.7;c.strokeStyle=o.c;c.lineWidth=1.5;c.beginPath();for(let i=0;i<5;i++){const a=i*1.26+.4;c.moveTo(Math.cos(a)*o.r*.3,Math.sin(a)*o.r*.2);c.lineTo(Math.cos(a)*o.r*1.15,Math.sin(a)*o.r*.75)}c.stroke();c.restore()}
  for(const o of FX.list){const dt=FX.clock-o.t0-(o.delay||0);if(dt<0)continue;const q=dt/o.dur;c.globalAlpha=1;
    if(o.k==='flash'){c.globalAlpha=1-q;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,o.r*(1+q*.3),0,7);c.fill()}
    else if(o.k==='ring'){c.globalAlpha=(1-q)*.95;c.strokeStyle=o.c;c.lineWidth=o.w*(1-q*.6);c.beginPath();c.arc(o.x,o.y,o.r0+(o.r1-o.r0)*ease(q),0,7);c.stroke()}
    else if(o.k==='shard'){const x=o.x+o.vx*dt*(1-q*.45),y=o.y+o.vy*dt*(1-q*.45);c.globalAlpha=1-q*q;c.fillStyle=o.c;c.save();c.translate(x,y);c.rotate(o.rot+o.vr*dt);const s=o.s*(1-q*.5);c.beginPath();c.moveTo(0,-s);c.lineTo(s*.7,s*.6);c.lineTo(-s*.7,s*.6);c.closePath();c.fill();c.restore()}
    else if(o.k==='dissolve'){const r=o.r*(1-q*.35),slices=6;for(let i=0;i<slices;i++){const y0=o.y-r+i*(2*r/slices),off=Math.sin(o.seed+i*2.1+dt*40)*q*o.r*1.2;c.globalAlpha=(1-q)*(i%2?.9:.7);c.fillStyle=i%2?o.c:'#ff9db8';c.save();c.beginPath();c.rect(o.x-r*1.5,y0,r*3,2*r/slices-1);c.clip();c.beginPath();c.arc(o.x+off,o.y,r,0,7);c.fill();c.restore()}}
    else if(o.k==='ember'){c.globalAlpha=1-q;c.fillStyle=o.c;c.fillRect(o.x+o.vx*dt-o.s/2,o.y+o.vy*dt-o.s/2,o.s,o.s)}
    else if(o.k==='core'){const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);g.addColorStop(0,'rgba(255,255,255,'+(1-q)+')');g.addColorStop(.5,'rgba(255,190,215,'+(.6*(1-q))+')');g.addColorStop(1,'rgba(255,120,160,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.fill()}
    else if(o.k==='glitch'){const H=(i,j)=>{const x=Math.sin(o.seed*12.9898+i*78.233+j*37.719)*43758.5453;return x-Math.floor(x)},step=Math.floor(dt*28),r=o.r;
      if(q<.14){c.globalAlpha=1;c.fillStyle='#ffffff';c.beginPath();c.arc(o.x,o.y,r*(1+q*1.2),0,7);c.fill()}
      if(q<.7){const off=r*(.25+.6*q)*(H(step,1)>.5?1:-1);c.globalCompositeOperation='lighter';c.globalAlpha=.55*(1-q);c.fillStyle='#ff2d55';c.beginPath();c.arc(o.x-off,o.y,r,0,7);c.fill();c.fillStyle='#22e4ff';c.beginPath();c.arc(o.x+off,o.y,r,0,7);c.fill();c.globalCompositeOperation='source-over';
        const n=7,band=2*r/n;for(let i=0;i<n;i++){const y0=o.y-r+i*band,sh=(H(i,step)-.5)*r*2.6*q,hh=band*(1-q*.7);c.save();c.beginPath();c.rect(o.x-r*3,y0+(band-hh)/2,r*6,hh);c.clip();c.globalAlpha=1-q*.8;c.fillStyle=H(i,step+7)>.8?'#ffffff':o.c;c.beginPath();c.arc(o.x+sh,o.y,r,0,7);c.fill();c.restore()}}
      else{const k=(q-.7)/.3,lw=r*2.2*(1-k);c.globalAlpha=1-k*.5;c.fillStyle='#ffffff';c.fillRect(o.x-lw/2,o.y-1,lw,2);c.globalAlpha=(1-k)*.6;c.fillStyle='#5ff2ff';c.fillRect(o.x-lw/2+2,o.y+1,lw,1)}}
    else if(o.k==='block'){if((Math.floor(dt*30)+Math.floor(o.flick))%5===0)continue;const x=Math.round((o.x+o.vx*dt*(1-q*.4))/2)*2,y=Math.round((o.y+o.vy*dt)/2)*2;c.globalAlpha=1-q*q;c.fillStyle=o.c;c.fillRect(x,y,o.s,o.s)}
    else if(o.k==='reticle'){const R=o.r,rot=dt*1.8;
      const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,R);g.addColorStop(0,'rgba(255,60,90,'+(.10+.18*q)+')');g.addColorStop(1,'rgba(255,60,90,'+(.05+.10*Math.abs(Math.sin(dt*12)))+')');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,R,0,7);c.fill();
      c.globalAlpha=.9;c.strokeStyle='#ff526e';c.lineWidth=1.5;c.setLineDash([6,10]);c.lineDashOffset=-dt*40;c.beginPath();c.arc(o.x,o.y,R,0,7);c.stroke();c.setLineDash([]);
      c.save();c.translate(o.x,o.y);c.rotate(-rot);c.lineWidth=3;for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,R+7,-.22,.22);c.stroke()}c.restore();
      c.lineWidth=4;c.strokeStyle='#ff8a5c';c.beginPath();c.arc(o.x,o.y,R-6,-Math.PI/2,-Math.PI/2+Math.PI*2*q);c.stroke();
      const ir=R*(1-ease(q)*.72);c.lineWidth=2;c.strokeStyle='#ffd0d8';c.beginPath();c.arc(o.x,o.y,ir,0,7);c.stroke();
      c.globalAlpha=.6;c.lineWidth=1;c.beginPath();c.moveTo(o.x-R*.35,o.y);c.lineTo(o.x-ir*.35,o.y);c.moveTo(o.x+ir*.35,o.y);c.lineTo(o.x+R*.35,o.y);c.moveTo(o.x,o.y-R*.35);c.lineTo(o.x,o.y-ir*.35);c.moveTo(o.x,o.y+ir*.35);c.lineTo(o.x,o.y+R*.35);c.stroke();
      if(o.b&&o.b.introHide){c.globalAlpha=1;c.fillStyle=STAGES[stageIndex].bg;c.beginPath();c.arc(o.b.x,o.b.y,o.b.r+3,0,7);c.fill()}
      c.globalAlpha=.55*q;c.fillStyle='#000';c.beginPath();c.ellipse(o.x,o.y,o.b.r*(.3+.9*q),o.b.r*(.2+.6*q),0,0,7);c.fill()}
    else if(o.k==='wave'){const R=o.r0+(o.r1-o.r0)*ease(q),wd=Math.max(4,22*(1-q));const g=c.createRadialGradient(o.x,o.y,Math.max(0,R-wd),o.x,o.y,R+2);g.addColorStop(0,'rgba('+o.c+',0)');g.addColorStop(.7,'rgba('+o.c+','+(.55*(1-q))+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,R+2,0,7);c.fill();c.globalAlpha=1-q;c.strokeStyle='rgba(255,245,235,.9)';c.lineWidth=2*(1-q)+.5;c.beginPath();c.arc(o.x,o.y,R,0,7);c.stroke()}
    else if(o.k==='cracks'){const H=(i,j)=>{const x=Math.sin(o.seed*9.1+i*41.3+j*7.7)*1e4;return x-Math.floor(x)};const grow=ease(Math.min(1,dt/.18));c.globalAlpha=(1-Math.max(0,(q-.6)/.4));c.lineCap='round';
      for(let i=0;i<8;i++){let a=i/8*6.28+H(i,0)*.5,x=o.x,y=o.y;c.beginPath();c.moveTo(x,y);const seg=4;for(let j=1;j<=seg;j++){const L=o.r*(.55+H(i,9)*.6)*grow/seg;a+=(H(i,j)-.5)*.7;x+=Math.cos(a)*L;y+=Math.sin(a)*L;c.lineTo(x,y)}c.strokeStyle='rgba(10,4,8,.85)';c.lineWidth=4;c.stroke();c.strokeStyle='rgba(255,110,80,'+(.8*(1-q))+')';c.lineWidth=1.3;c.stroke()}}
    else if(o.k==='crater'){const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r);g.addColorStop(0,'rgba(0,0,0,'+(.62*(1-q*q))+')');g.addColorStop(.62,'rgba(18,4,10,'+(.38*(1-q))+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.fill();
      const heat=Math.min(1,q*1.6),col='rgb(255,'+Math.round(205-145*heat)+','+Math.round(150-70*heat)+')';c.globalAlpha=Math.pow(1-q,1.5);c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=14;c.lineWidth=2.5;c.beginPath();c.arc(o.x,o.y,o.r*.42,0,7);c.stroke();c.lineWidth=1;c.globalAlpha*=.5;c.beginPath();c.arc(o.x,o.y,o.r*.58,0,7);c.stroke();c.shadowBlur=0}
    else if(o.k==='streak'){const k=ease(q),r1=o.r0+o.len*k,r0=o.r0+o.len*Math.max(0,k-.45),ca=Math.cos(o.a),sa=Math.sin(o.a),px=-sa,py=ca,wd=o.wd*(1-q*.6);c.globalAlpha=.75*(1-q);c.fillStyle='#fff0e4';c.beginPath();c.moveTo(o.x+ca*r0+px*wd/2,o.y+sa*r0+py*wd/2);c.lineTo(o.x+ca*r1,o.y+sa*r1);c.lineTo(o.x+ca*r0-px*wd/2,o.y+sa*r0-py*wd/2);c.closePath();c.fill()}
    else if(o.k==='seal'){c.globalAlpha=1-q*.6;c.strokeStyle='#d6aaff';c.lineWidth=3;c.shadowColor='#c48aff';c.shadowBlur=14;c.beginPath();c.arc(o.x,o.y,o.r*ease(Math.min(1,q*2)),0,7);c.stroke();c.shadowBlur=0}
    else if(o.k==='pillar'){const hgt=320,a=q<.2?q/.2:1-(q-.2)/.8,wd=o.r*(1-q*.4);const g=c.createLinearGradient(0,o.y,0,o.y-hgt);g.addColorStop(0,'rgba('+o.c+','+(.75*a)+')');g.addColorStop(1,'rgba('+o.c+',0)');c.fillStyle=g;c.shadowColor='rgba('+o.c+','+(.8*a)+')';c.shadowBlur=26;c.beginPath();c.moveTo(o.x-wd,o.y);c.lineTo(o.x+wd,o.y);c.lineTo(o.x+wd*.35,o.y-hgt);c.lineTo(o.x-wd*.35,o.y-hgt);c.closePath();c.fill();c.shadowBlur=0;const cg=c.createLinearGradient(0,o.y,0,o.y-hgt);cg.addColorStop(0,'rgba(255,255,255,'+(.75*a)+')');cg.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=cg;c.beginPath();c.moveTo(o.x-wd*.2,o.y);c.lineTo(o.x+wd*.2,o.y);c.lineTo(o.x+wd*.06,o.y-hgt);c.lineTo(o.x-wd*.06,o.y-hgt);c.closePath();c.fill();const gg=c.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r*1.6);gg.addColorStop(0,'rgba('+o.c+','+(.6*a)+')');gg.addColorStop(1,'rgba('+o.c+',0)');c.fillStyle=gg;c.beginPath();c.ellipse(o.x,o.y,o.r*1.6,o.r*.7,0,0,7);c.fill()}
    else if(o.k==='snap'){const k=Math.min(1,q*1.6);c.globalAlpha=1-q;c.strokeStyle='#f1e2ff';c.lineWidth=2.5*(1-q)+.5;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+(o.x2-o.x)*(.5-k*.5),o.y+(o.y2-o.y)*(.5-k*.5));c.moveTo(o.x2,o.y2);c.lineTo(o.x2+(o.x-o.x2)*(.5-k*.5),o.y2+(o.y-o.y2)*(.5-k*.5));c.stroke()}
    else if(o.k==='alert'){c.globalAlpha=1-q*q;c.fillStyle='#ff6d8a';c.font='900 16px -apple-system,sans-serif';c.textAlign='center';c.fillText('!',o.x,o.y-q*14)}
    else if(o.k==='implode'){const R=o.r*(1-ease(q)*.93);c.globalAlpha=.4+.6*q;c.strokeStyle='#cfa2ff';c.lineWidth=2+q*4;c.shadowColor='#9b5cff';c.shadowBlur=16;c.beginPath();c.arc(o.x,o.y,R,0,7);c.stroke();c.shadowBlur=0;c.globalAlpha=.5*(1-q);c.strokeStyle='#c48aff';c.lineWidth=1;c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.stroke()}
    else if(o.k==='arcShard'){const k=1-Math.pow(1-q,2.2),R=o.r0+o.sp*1.1*k,a=o.a+o.vr*q;c.globalAlpha=1-q;c.strokeStyle='rgba('+o.c+',1)';c.lineWidth=3.5*(1-q)+.8;c.lineCap='round';c.shadowColor='rgba('+o.c+',1)';c.shadowBlur=10;c.beginPath();c.arc(o.x,o.y,R,a,a+o.len*(1-q*.5));c.stroke();c.shadowBlur=0}
    else if(o.k==='mote'){const x=o.x+o.vx*dt,y=o.y+o.vy*dt,a=q<.2?q/.2:1-(q-.2)/.8,rr=o.s*3;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba('+o.c+','+a+')');g.addColorStop(.35,'rgba('+o.c+','+(a*.5)+')');g.addColorStop(1,'rgba('+o.c+',0)');c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,7);c.fill()}
    else if(o.k==='bloom'){const k=q<.22?ease(q/.22)*1.7:1.7-0.7*ease((q-.22)/.78);drawRadiance(c,o.x,o.y,Math.max(0,q<.22?k:k-1),FX.clock);}
    else if(o.k==='glint'){const sc=Math.sin(q*Math.PI),L=o.s*sc;c.save();c.globalCompositeOperation='lighter';c.translate(o.x,o.y);c.rotate(.3);for(let r=0;r<2;r++){c.rotate(Math.PI/2);const lg=c.createLinearGradient(-L,0,L,0);lg.addColorStop(0,'rgba(255,240,200,0)');lg.addColorStop(.5,'rgba(255,250,235,'+sc+')');lg.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=lg;c.beginPath();c.moveTo(-L,0);c.lineTo(0,-1.3);c.lineTo(L,0);c.lineTo(0,1.3);c.closePath();c.fill()}const d=c.createRadialGradient(0,0,0,0,0,L*.5);d.addColorStop(0,'rgba(255,255,255,'+sc+')');d.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=d;c.beginPath();c.arc(0,0,L*.5,0,7);c.fill();c.restore()}
    else if(o.k==='smoke'){const k=ease(q),x=o.x+o.vx*1.3*k,y=o.y+o.vy*1.3*k,rr=o.r*(.6+q*1.4),a=(q<.15?q/.15:1-(q-.15)/.85)*.5;const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(46,20,72,'+a+')');g.addColorStop(.6,'rgba(70,34,110,'+(a*.5)+')');g.addColorStop(1,'rgba(40,16,70,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,7);c.fill()}
    else if(o.k==='hexfrag'){const H=Math.sin(o.seed+Math.floor(dt*20)*1.7)*1e4,jit=(H-Math.floor(H)-.5)*4*(q>.5?1:0);if((Math.floor(dt*24)+Math.floor(o.seed))%7===0&&q>.4)continue;const x=o.x+o.vx*dt+jit,y=o.y+o.vy*dt;c.save();c.translate(x,y);c.rotate(o.rot+o.vr*dt);c.globalAlpha=(1-q)*.9;c.strokeStyle=q>.5&&H%2>1?'#5ff2ff':'#d6aaff';c.lineWidth=1.4;c.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k,X=Math.cos(a)*o.s,Y=Math.sin(a)*o.s;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath();c.stroke();c.restore()}
    else if(o.k==='chestGlitch'){const st=Math.floor(dt*30),off=(st%2?1:-1)*(3+5*(1-q));c.globalCompositeOperation='lighter';c.globalAlpha=.55*(1-q);c.fillStyle='#ff2d6a';c.fillRect(o.x-15-off,o.y-11,30,22);c.fillStyle='#22d4ff';c.fillRect(o.x-15+off,o.y-11,30,22);c.globalCompositeOperation='source-over';if(st%3===0){c.globalAlpha=.7*(1-q);c.fillStyle='#0b0812';c.fillRect(o.x-24,o.y-3+((st*7)%10)-5,48,3)}}
    else if(o.k==='sealCharge'){const R=o.r+Math.sin(dt*70)*2.5*q,gap=.07;c.save();c.lineCap='round';c.shadowColor='#b07aff';c.shadowBlur=10+14*q;for(let i=0;i<o.n;i++){const a0=-Math.PI/2+i*Math.PI*2/o.n+gap,a1=a0+Math.PI*2/o.n-gap*2;c.globalAlpha=.5+.5*q;c.strokeStyle='#dcbcff';c.lineWidth=3+2.5*q;c.beginPath();c.arc(o.x,o.y,R,a0,a1);c.stroke()}c.restore()}
    else if(o.k==='spiral'){const gap=.07,seg=Math.PI*2/o.n-gap*2;c.save();c.lineCap='round';
      for(let t=5;t>=0;t--){const qq=Math.max(0,q-t*.035),ein=Math.pow(qq,2.1),R=o.r*(1-ein)*.97+4,rot=ein*5.2,len=seg*(1-qq*.55);c.globalAlpha=(t?(.35*(1-t/6)):1)*(1-Math.max(0,q-.92)/.08);c.strokeStyle=t?'#8a52e0':'#ead6ff';c.lineWidth=(t?2:3.5)*(1-qq*.5)+.5;if(!t){c.shadowColor='#b07aff';c.shadowBlur=14}
        for(let i=0;i<o.n;i++){const a0=-Math.PI/2+i*Math.PI*2/o.n+gap+rot;c.beginPath();c.arc(o.x,o.y,R,a0,a0+len);c.stroke()}c.shadowBlur=0}
      if(q>.6){const k=(q-.6)/.4,rr=3+8*k+Math.sin(dt*50)*1.2*k;c.globalAlpha=1;const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,rr*2.6);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.38,'rgba(6,0,14,.95)');g.addColorStop(.55,'rgba(176,122,255,.75)');g.addColorStop(1,'rgba(120,60,220,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,rr*2.6,0,7);c.fill()}
      c.restore()}
    else if(o.k==='suck'){const ein=Math.pow(q,2.4),d=o.d*(1-ein),x=o.x+Math.cos(o.a)*d,y=o.y+Math.sin(o.a)*d,L=6+26*ein;c.globalAlpha=Math.min(1,q*3)*(1-Math.max(0,q-.9)/.1);c.strokeStyle=q>.5?'#e6d0ff':'#9f6cf0';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(o.a)*L,y+Math.sin(o.a)*L);c.stroke()}
    else if(o.k==='rippleIn'){const R=o.r*(1-ease(q))+10;c.globalAlpha=.45*Math.sin(q*Math.PI);c.strokeStyle='#a374ff';c.lineWidth=1.2;c.beginPath();c.arc(o.x,o.y,R,0,7);c.stroke()}
    else if(o.k==='darkpop'){const R=8+70*ease(q);c.globalAlpha=1-q;const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,R);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.75,'rgba(10,2,22,.8)');g.addColorStop(.92,'rgba(190,140,255,.9)');g.addColorStop(1,'rgba(190,140,255,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,R,0,7);c.fill()}
    else if(o.k==='sigil'){const H=(i)=>{const x=Math.sin(o.seed+i*12.7)*1e4;return x-Math.floor(x)},inA=Math.min(1,dt/.18),crack=Math.max(0,(q-.45)/.55),R=o.r*(.92+.08*inA);c.save();c.translate(o.x,o.y);c.rotate(dt*.35);c.lineCap='round';
      const seg=[];const N=48;for(let i=0;i<N;i++)seg.push(i);
      c.strokeStyle='rgba(176,122,255,'+(.55*inA*(1-crack))+')';c.lineWidth=1.4;
      for(const i of seg){if(H(i)<crack*1.05)continue;const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2;c.beginPath();c.arc(0,0,R,a0,a1);c.stroke();c.beginPath();c.arc(0,0,R*.8,a0,a1);c.stroke()}
      for(let t=0;t<2;t++){c.beginPath();for(let k=0;k<3;k++){const a=-Math.PI/2+t*Math.PI/3*1+k*Math.PI*2/3,X=Math.cos(a)*R*.8,Y=Math.sin(a)*R*.8;k?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath();if(H(60+t)>crack)c.stroke()}
      for(let k=0;k<12;k++){if(H(80+k)<crack)continue;const a=k/12*Math.PI*2;c.beginPath();c.moveTo(Math.cos(a)*R*.84,Math.sin(a)*R*.84);c.lineTo(Math.cos(a)*R*.96,Math.sin(a)*R*.96);c.stroke()}
      c.restore()}
    else if(o.k==='tiles'){ // 격리실 바닥 격자: 물결 앞쪽은 조금 더 밝게, 칸마다 부드럽게 켜지고 천천히 사그라듦(일부 칸은 청록으로 은은히 깜빡)
      const S=22,H=(i,j)=>{const x=Math.sin(o.seed+i*12.99+j*78.23)*43758.5;return x-Math.floor(x)},x0=Math.floor((o.x-o.r)/S),x1=Math.ceil((o.x+o.r)/S),y0=Math.floor((o.y-o.r)/S),y1=Math.ceil((o.y+o.r)/S),fade=q>.6?1-ease((q-.6)/.4):1,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
      c.save();for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){const cx=i*S+S/2,cy=j*S+S/2,d=Math.hypot(cx-o.x,cy-o.y);if(d>o.r)continue;const tt=dt-d/300;if(tt<=0)continue;
        const h=H(i,j),life=.55+h*.9,kin=sm(tt/.12),kout=1-sm((tt-(life-.35))/.35),edge=1-Math.pow(d/o.r,2),front=Math.exp(-tt*9)*.7,k=(Math.exp(-tt*1.4)*.75+front)*kin*kout*edge*fade;if(k<=.01)continue;
        const cy2=h<.1?.5+.5*Math.sin(dt*9+h*40):0,inset=2.5;
        c.globalAlpha=k*.30;c.fillStyle=cy2>.6?'#3fd6ff':'#8a58ea';c.fillRect(i*S+inset,j*S+inset,S-inset*2,S-inset*2);
        c.globalAlpha=k*.55;c.strokeStyle=cy2>.6?'#a6f1ff':'#c7a2ff';c.lineWidth=.9;c.strokeRect(i*S+inset,j*S+inset,S-inset*2,S-inset*2)}
      c.restore()}
    else if(o.k==='debris'){const k=1-Math.pow(1-q,2),x=o.x+o.vx*.35*k,y=o.y+o.vy*.35*k;c.globalAlpha=1-q*q;c.fillStyle=o.c;c.save();c.translate(x,y);c.rotate(o.rot+o.vr*dt);c.fillRect(-o.s/2,-o.s/2,o.s,o.s*.7);c.restore()}
    else if(o.k==='dust'){const k=ease(q),x=o.x+o.vx*.5*k,y=o.y+o.vy*.5*k,rr=o.s*(.8+q*1.4);const g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,'rgba(185,167,176,'+(.22*(1-q))+')');g.addColorStop(1,'rgba(185,167,176,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,7);c.fill()}
    else if(o.k==='telegraph'){const r=o.r*(1-ease(q)*.7);c.globalAlpha=.35+.35*Math.abs(Math.sin(dt*14));c.fillStyle='rgba(255,60,90,.22)';c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.fill();c.globalAlpha=1;c.strokeStyle='#ff526e';c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,r,0,7);c.stroke();c.setLineDash([10,8]);c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,o.r,0,7);c.stroke();c.setLineDash([]);
      // 보스 몸을 어둡게 덮어 "아직 내려오는 중"으로 보이게
      if(o.b&&o.b.introHide){c.globalAlpha=1-q*.4;c.fillStyle=STAGES[stageIndex].bg;c.beginPath();c.arc(o.b.x,o.b.y,o.b.r+3,0,7);c.fill()}}
  }
  c.restore();c.globalAlpha=1;
}
function txt(s,x,y,size,color,weight='800',align='center',spacing=0){oc.font=weight+' '+size+'px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';oc.textAlign=align;oc.textBaseline='middle';oc.fillStyle=color;if(spacing&&'letterSpacing' in oc)oc.letterSpacing=spacing+'px';oc.fillText(s,x,y);if('letterSpacing' in oc)oc.letterSpacing='0px'}
function drawOverlay(){
  const w=innerWidth,h=innerHeight,t=now();oc.clearRect(0,0,w,h);
  FX.overlay=FX.overlay.filter(o=>t-o.t0<o.dur);
  for(const o of FX.overlay){const e=t-o.t0;if(e<0)continue;const q=e/o.dur;oc.save();
    if(o.k==='warning'){
      const pulse=Math.max(0,Math.sin(e/1000*Math.PI*3.1));const fade=q>.82?1-(q-.82)/.18:1;
      const g=oc.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,'rgba(255,40,70,0)');g.addColorStop(1,'rgba(255,40,70,'+(.55*pulse*fade)+')');oc.fillStyle=g;oc.fillRect(0,0,w,h);
      const cy=h*.5,bh=86,slide=ease(e/260)*(q>.85?1-(q-.85)/.15:1);
      oc.globalAlpha=slide;oc.fillStyle='rgba(20,4,10,.82)';oc.fillRect(0,cy-bh/2,w,bh);
      // 경고 줄무늬 띠
      oc.save();oc.beginPath();oc.rect(0,cy-bh/2-12,w,10);oc.rect(0,cy+bh/2+2,w,10);oc.clip();oc.fillStyle='#2a0710';oc.fillRect(0,0,w,h);oc.fillStyle='#ff3d5f';const off=(e/14)%28;for(let x=-40;x<w+40;x+=28){oc.beginPath();oc.moveTo(x+off,cy-bh/2-12);oc.lineTo(x+off+14,cy-bh/2-12);oc.lineTo(x+off+4,cy+bh/2+12);oc.lineTo(x+off-10,cy+bh/2+12);oc.fill()}oc.restore();
      txt('WARNING',w/2,cy-14,38,pulse>.3?'#ff4d6b':'#ffb2c0','900','center',6);
      txt('근원체 출현  '+o.info.name,w/2,cy+24,15,'#ffe1e7','700');
    }else if(o.k==='tint'){oc.fillStyle='rgba(255,170,120,'+(.28*(1-q))+')';oc.fillRect(0,0,w,h);
    }else if(o.k==='goldTint'){const g=oc.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,'rgba(255,230,170,'+(.22*(1-q))+')');g.addColorStop(1,'rgba(255,200,120,'+(.10*(1-q))+')');oc.fillStyle=g;oc.fillRect(0,0,w,h);
    }else if(o.k==='blackout'){
      // 정전처럼 화면이 꺼졌다가 돌아옴. 상자 주변만 보랏빛으로 남김
      const sx=W/2+(o.x-p.x)*cameraZoom,sy=H/2+(o.y-p.y)*cameraZoom,a=q<.18?ease(q/.18):1-ease((q-.18)/.82),rr=90+40*q;
      const g=oc.createRadialGradient(sx,sy,rr*.3,sx,sy,rr*2.2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.35,'rgba(3,1,8,'+(.55*a)+')');g.addColorStop(1,'rgba(3,1,8,'+(.82*a)+')');oc.fillStyle=g;oc.fillRect(0,0,w,h);
      const v=oc.createRadialGradient(sx,sy,0,sx,sy,rr);v.addColorStop(0,'rgba(150,90,240,'+(.32*a)+')');v.addColorStop(1,'rgba(150,90,240,0)');oc.fillStyle=v;oc.beginPath();oc.arc(sx,sy,rr,0,7);oc.fill();
    }else if(o.k==='artPlate'){
      const y=h*.64,inq=ease(e/320),outq=q>.82?ease((q-.82)/.18):0,cx=w/2;oc.globalAlpha=1-outq;oc.translate(0,-outq*8);
      const bg=oc.createLinearGradient(0,0,w,0);bg.addColorStop(0,'rgba(12,6,20,0)');bg.addColorStop(.2,'rgba(12,6,20,.8)');bg.addColorStop(.8,'rgba(12,6,20,.8)');bg.addColorStop(1,'rgba(12,6,20,0)');oc.fillStyle=bg;const bh=84*inq;oc.fillRect(0,y-bh/2,w,bh);
      oc.globalAlpha=(1-outq)*clamp((e-100)/250,0,1);txt(o.eyebrow,cx,y-24,11,'rgb('+o.rgb+')','800','center',3);
      oc.shadowColor='rgba('+o.rgb+',.6)';oc.shadowBlur=12;txt(o.title,cx,y,23,'#ffffff','900','center',Math.round(8-6*inq));oc.shadowBlur=0;
      const lw=Math.min(220,w*.56)*ease(clamp((e-250)/350,0,1));oc.fillStyle='rgba('+o.rgb+',.8)';oc.fillRect(cx-lw/2,y+16,lw,1.5);
      oc.globalAlpha=(1-outq)*clamp((e-380)/300,0,1);txt(o.sub,cx,y+30,12,'#e3d6ef','600');
    }else if(o.k==='plate2'){
      // 하단 이름표: 띠 배경 → 눈썹 글 → 이름이 왼쪽부터 드러남 → 밑줄이 가운데서 퍼짐 → 설명
      const y=h*.64,inq=ease(e/380),outq=q>.84?ease((q-.84)/.16):0,cx=w/2;
      oc.globalAlpha=1-outq;oc.translate(0,-outq*10);
      const bg=oc.createLinearGradient(0,0,w,0);bg.addColorStop(0,'rgba(10,4,8,0)');bg.addColorStop(.18,'rgba(10,4,8,.78)');bg.addColorStop(.82,'rgba(10,4,8,.78)');bg.addColorStop(1,'rgba(10,4,8,0)');oc.fillStyle=bg;const bh=104*inq;oc.fillRect(0,y-bh/2,w,bh);
      const eq=clamp((e-120)/260,0,1);oc.globalAlpha=(1-outq)*eq;
      if(Math.floor(e/260)%2===0){oc.fillStyle='#ff4d6b';oc.fillRect(cx-58,y-36,6,6)}
      txt('SOURCE ENTITY '+String(o.info.idx).padStart(2,'0'),cx+6,y-33,11,'#ff9a7a','800','center',3);
      const F='-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif',big='“'+o.info.alias+'”';let fs=30;oc.font='900 '+fs+'px '+F;while(fs>20&&oc.measureText(big).width+56>w-40){fs-=1;oc.font='900 '+fs+'px '+F}
      const bw=oc.measureText(big).width;oc.font='800 15px '+F;const sw=oc.measureText('근원체').width,gap=8,tw=sw+gap+bw+20,x0=cx-tw/2+10,rq=ease(clamp((e-220)/420,0,1));
      oc.globalAlpha=1-outq;oc.save();oc.beginPath();oc.rect(cx-tw/2,y-22,tw*rq,44);oc.clip();txt('근원체',x0,y+3,15,'#ffb3c0','800','left');oc.shadowColor='rgba(255,80,100,.6)';oc.shadowBlur=14;txt(big,x0+sw+gap,y,fs,'#ffffff','900','left');oc.restore();
      if(rq>0&&rq<1){oc.fillStyle='#ffd6dc';oc.fillRect(cx-tw/2+tw*rq-2,y-18,3,36)}
      const lq=ease(clamp((e-520)/380,0,1)),lw=Math.min(260,w*.66)*lq;const lg=oc.createLinearGradient(cx-lw/2,0,cx+lw/2,0);lg.addColorStop(0,'rgba(255,82,110,0)');lg.addColorStop(.5,'#ff526e');lg.addColorStop(1,'rgba(255,82,110,0)');oc.fillStyle=lg;oc.fillRect(cx-lw/2,y+24,lw,2);
      oc.globalAlpha=(1-outq)*clamp((e-700)/300,0,1);txt(o.info.type+'  /  '+o.info.desc,cx,y+40,12,'#e9cfd6','600');
    }else if(o.k==='plate'){
      const inq=ease(e/300),out=q>.82?ease((q-.82)/.18):0,y=h*.62;
      oc.globalAlpha=inq*(1-out);const x=w/2+(1-inq)*60-out*60;
      oc.fillStyle='rgba(14,8,16,.88)';oc.strokeStyle='#ffb36b';oc.lineWidth=1.5;const bw=Math.min(330,w-30),bh=74;oc.beginPath();oc.roundRect?oc.roundRect(x-bw/2,y-bh/2,bw,bh,12):oc.rect(x-bw/2,y-bh/2,bw,bh);oc.fill();oc.stroke();
      oc.fillStyle='#ffb36b';oc.fillRect(x-bw/2,y-bh/2+12,4,bh-24);
      txt('근원체 '+String(o.info.idx).padStart(2,'0')+' 출현',x-bw/2+20,y-16,12,'#ffb36b','700','left',1);
      txt(o.info.name,x-bw/2+20,y+5,21,'#ffffff','900','left');
      txt(o.info.desc,x-bw/2+20,y+26,12,'#d9c3cc','600','left');
    }else if(o.k==='cine'){
      const k=q<.15?ease(q/.15):q>.85?1-ease((q-.85)/.15):1,bar=h*.13*k;
      oc.fillStyle='#000';oc.fillRect(0,0,w,bar);oc.fillRect(0,h-bar,w,bar);
      const tq=clamp((q-.12)/.2,0,1),fade=q>.8?1-(q-.8)/.2:1;oc.globalAlpha=tq*fade;
      txt('SOURCE ENTITY '+String(o.info.idx).padStart(2,'0'),w/2,h*.27,12,'#ff8aa0','700','center',4);
      txt(o.info.name,w/2,h*.27+34,32,'#ffffff','900');
      oc.fillStyle='#ff526e';const lw=Math.min(220,w*.6)*ease(tq);oc.fillRect(w/2-lw/2,h*.27+58,lw,2);
      txt(o.info.desc,w/2,h*.27+78,13,'#e8cdd5','600');
      // 화면 밖이면 보스 방향 화살표
      try{const b=o.b,sx=W/2+(b.x-p.x)*cameraZoom,sy=H/2+(b.y-p.y)*cameraZoom;if(sx<20||sx>W-20||sy<20||sy>H-20){const a=Math.atan2(sy-H/2,sx-W/2),ax=w/2+Math.cos(a)*Math.min(w,h)*.38,ay=h/2+Math.sin(a)*Math.min(w,h)*.38;oc.globalAlpha=k;oc.translate(ax,ay);oc.rotate(a);oc.fillStyle='#ff526e';oc.beginPath();oc.moveTo(14,0);oc.lineTo(-8,-10);oc.lineTo(-8,10);oc.fill()}}catch(_){}
    }else if(o.k==='finish'){
      if(o.win){const f=Math.max(0,1-e/220);oc.fillStyle='rgba(255,255,255,'+f*.85+')';oc.fillRect(0,0,w,h)}
      else{oc.fillStyle='rgba(120,0,20,'+Math.min(.45,e/700)+')';oc.fillRect(0,0,w,h)}
      const d=clamp((q-.7)/.3,0,1);oc.fillStyle='rgba(6,4,10,'+d+')';oc.fillRect(0,0,w,h);
      const tq=clamp((q-.15)/.2,0,1)*(1-d);oc.globalAlpha=tq;
      txt(o.win?'격리 성공':'작전 실패',w/2,h*.33,34,o.win?'#ffe7a3':'#ff7b92','900');
    }else if(o.k==='stamp'){
      oc.fillStyle='rgba(5,4,9,'+Math.min(.62,e/250)+')';oc.fillRect(0,0,w,h);
      const s=e<260?2.3-1.3*ease(e/260):1,a=Math.min(1,e/180),col=o.win?'#ffd77a':'#ff5d7a';
      oc.globalAlpha=a*(q>.88?1-(q-.88)/.12:1);oc.translate(w/2,h*.34);oc.rotate(-.06);oc.scale(s,s);
      oc.strokeStyle=col;oc.lineWidth=4;const bw=232,bh=86;oc.strokeRect(-bw/2,-bh/2,bw,bh);oc.lineWidth=1.5;oc.strokeRect(-bw/2+6,-bh/2+6,bw-12,bh-12);
      txt(o.win?'격리 성공':'작전 실패',0,-6,36,col,'900');
      txt(o.win?'CONTAINED':'MISSION FAILED',0,26,11,col,'700','center',4);
      oc.setTransform(Math.min(devicePixelRatio||1,2),0,0,Math.min(devicePixelRatio||1,2),0,0);
      const sq=clamp((e-420)/250,0,1);oc.globalAlpha=sq*(q>.88?1-(q-.88)/.12:1);
      txt('작전 시간 '+fmt(o.stats.time)+'   처치 '+o.stats.kills.toLocaleString('en-US'),w/2,h*.34+78,14,'#e9e2ee','700');
    }else if(o.k==='signal'){
      // 신호 소실: 실제 게임 화면이 찢어지며 흔들림(색 번짐, 잡음, 주사선) → 옛 TV처럼 가로선, 점으로 꺼짐 → 검은 화면에 제목 정돈
      const cx=w/2,cy=h/2,step=Math.floor(e/60),R=(a,b)=>{const x=Math.sin(step*12.9898+a*78.233+b*3.1)*43758.5453;return x-Math.floor(x)};
      const T1=950,T2=1350,out=o.closeAt?clamp((t-o.closeAt)/300,0,1):0;oc.globalAlpha=1-out;
      if(!FX.noise){const n=document.createElement('canvas');n.width=n.height=96;const g=n.getContext('2d'),d=g.createImageData(96,96);for(let k=0;k<d.data.length;k+=4){const v=Math.random()*255;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=Math.random()*70}g.putImageData(d,0,0);FX.noise=n}
      if(e<T1){
        // 차분하게 가라앉음: 붉은 톤 + 가장자리 어둡게. 찢김은 짧게 두 번만(어지럽지 않게)
        const inten=ease(clamp(e/800,0,1));
        oc.fillStyle='rgba(40,0,12,'+(.42*inten)+')';oc.fillRect(0,0,w,h);
        const hit=(e<110)||(e>420&&e<500);
        if(hit){const st=Math.floor(e/45);for(let k=0;k<3;k++){const y=R(k+st,1)*h,bh=10+R(k+st,2)*h*.05,dx=(R(k+st,3)-.5)*36;try{oc.drawImage(canvas,0,y*D,canvas.width,bh*D,dx,y,w,bh)}catch(_){}oc.fillStyle='rgba(255,70,105,.35)';oc.fillRect(dx,y,w,1)}}
        oc.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<h;y+=3)oc.fillRect(0,y,w,1);
        const vg=oc.createRadialGradient(cx,cy,Math.min(w,h)*.3,cx,cy,Math.max(w,h)*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,'+(.6*inten)+')');oc.fillStyle=vg;oc.fillRect(0,0,w,h);
      }else if(e<T2){
        // 옛 TV 꺼짐: 화면이 세로로 눌려 밝은 가로선 → 가로선이 점으로
        const k=(e-T1)/(T2-T1);oc.fillStyle='#000';oc.fillRect(0,0,w,h);
        if(k<.55){const kk=ease(k/.55),hh=Math.max(2,h*(1-kk));try{oc.globalAlpha=1-kk*.3;oc.drawImage(canvas,0,0,canvas.width,canvas.height,0,cy-hh/2,w,hh)}catch(_){}oc.globalAlpha=kk;oc.fillStyle='#ffe9ee';oc.fillRect(0,cy-1.5,w,3)}
        else{const kk=ease((k-.55)/.45),lw=Math.max(3,w*(1-kk));oc.fillStyle='#fff3f5';oc.shadowColor='#ff5c7a';oc.shadowBlur=16;oc.fillRect(cx-lw/2,cy-1.5,lw,3);oc.shadowBlur=0}
      }else{
        oc.fillStyle='#000';oc.fillRect(0,0,w,h);
        const dk=clamp((e-T2)/260,0,1);if(dk<1){oc.globalAlpha=1-dk;oc.fillStyle='#fff3f5';oc.shadowColor='#ff5c7a';oc.shadowBlur=20;oc.beginPath();oc.arc(cx,cy,3*(1-dk)+1,0,7);oc.fill();oc.shadowBlur=0;oc.globalAlpha=1}
        // 약한 잔상 주사선
        
        const ty=h*.31,tq=ease(clamp((e-T2-150)/450,0,1)),fade=1-out;
        oc.globalAlpha=fade*Math.min(1,tq*3);const lw=Math.min(150,w*.36)*tq;oc.fillStyle='rgba(255,92,122,.85)';oc.fillRect(cx-28-lw,ty-1,lw,2);oc.fillRect(cx+28,ty-1,lw,2);
        oc.fillStyle='#ff5c7a';oc.beginPath();oc.moveTo(cx,ty-5);oc.lineTo(cx+5,ty);oc.lineTo(cx,ty+5);oc.lineTo(cx-5,ty);oc.fill();
        // SIGNAL LOST: 색 분리가 조금씩 떨림
        const ca=clamp((e-T2-80)/300,0,1),j=0;oc.globalAlpha=fade*ca*.45;
        oc.globalCompositeOperation='lighter';txt('SIGNAL LOST',cx-1,ty-26,11,'#ff2d55','800','center',4);txt('SIGNAL LOST',cx+1,ty-26,11,'#22e4ff','800','center',4);oc.globalCompositeOperation='source-over';
        oc.globalAlpha=fade*ca;txt('SIGNAL LOST',cx,ty-26,11,'#ffd9e0','800','center',4);
        oc.globalAlpha=fade*tq;oc.shadowColor='rgba(255,60,95,.55)';oc.shadowBlur=18;txt('작전 실패',cx,ty+34,36,'#ffffff','900','center',Math.round(14-10*tq));oc.shadowBlur=0;
        operationLine(o,ty,fade*tq);statBlock(o,ty,fade,clamp((e-T2-500)/300,0,1),'255,92,122');


      }
    }else if(o.k==='contain'){
      // 격리 완료: 플레이어에서 격리 고리가 퍼지고 육각 격자가 잠깐 드러난 뒤, 가는 선 사이로 제목이 정돈되어 들어옴
      const D=Math.hypot(w,h),R=e*.95,cx=w/2,cy=h/2,out=o.closeAt?clamp((t-o.closeAt)/300,0,1):0;oc.globalAlpha=1-out;
      oc.fillStyle='rgba(6,6,12,'+(Math.min(.5,e/600)+.5*clamp((e-o.anim+400)/400,0,1))+')';oc.fillRect(0,0,w,h);
      if(R<D+60){
        const gridA=.16*(1-clamp((e-500)/700,0,1));
        if(gridA>0){oc.save();oc.beginPath();oc.arc(cx,cy,Math.min(R,D),0,7);oc.clip();oc.strokeStyle='rgba(255,231,163,'+gridA+')';oc.lineWidth=1;oc.beginPath();
          const S=22,hw=S*Math.sqrt(3);for(let row=-1;row*S*1.5<h+S;row++)for(let col=-1;col*hw<w+hw;col++){const x=col*hw+(row%2?hw/2:0),y=row*S*1.5;for(let k=0;k<6;k++){const a=Math.PI/3*k+Math.PI/6,X=x+Math.cos(a)*S,Y=y+Math.sin(a)*S;k?oc.lineTo(X,Y):oc.moveTo(X,Y)}oc.closePath()}oc.stroke();oc.restore()}
        const ringA=1-clamp(R/D,0,1)*.6;
        const g=oc.createRadialGradient(cx,cy,Math.max(0,R-26),cx,cy,R+2);g.addColorStop(0,'rgba(255,231,163,0)');g.addColorStop(.85,'rgba(255,231,163,'+(.22*ringA)+')');g.addColorStop(1,'rgba(255,255,255,0)');oc.fillStyle=g;oc.beginPath();oc.arc(cx,cy,R+2,0,7);oc.fill();
        oc.strokeStyle='rgba(255,246,220,'+ringA+')';oc.lineWidth=2;oc.beginPath();oc.arc(cx,cy,R,0,7);oc.stroke();
        if(R>40){oc.strokeStyle='rgba(255,231,163,'+(ringA*.5)+')';oc.lineWidth=1;oc.beginPath();oc.arc(cx,cy,R*.82,0,7);oc.stroke()}
      }
      // 제목 블록
      const ty=h*.31,tq=ease(clamp((e-450)/450,0,1)),fade=1-out;
      oc.globalAlpha=fade;
      const lw=Math.min(150,w*.36)*tq;oc.fillStyle='rgba(255,231,163,.85)';oc.fillRect(cx-28-lw,ty-1,lw,2);oc.fillRect(cx+28,ty-1,lw,2);
      oc.fillStyle='#ffe7a3';oc.beginPath();oc.moveTo(cx,ty-5);oc.lineTo(cx+5,ty);oc.lineTo(cx,ty+5);oc.lineTo(cx-5,ty);oc.fill();
      oc.globalAlpha=fade*clamp((e-520)/300,0,1);txt('CONTAINMENT COMPLETE',cx,ty-26,11,'#ffe7a3','700','center',4);
      oc.globalAlpha=fade*tq;oc.shadowColor='rgba(255,215,130,.55)';oc.shadowBlur=18;
      txt('격리 성공',cx,ty+34,36,'#ffffff','900','center',Math.round(14-10*tq));oc.shadowBlur=0;
      operationLine(o,ty,fade*tq);statBlock(o,ty,fade,clamp((e-950)/300,0,1),'255,231,163');


    }
    if(o.hold&&o.tapReady){const a=clamp((t-o.tapReady)/400,0,1)*(o.closeAt?1-clamp((t-o.closeAt)/200,0,1):1);oc.setTransform(Math.min(devicePixelRatio||1,2),0,0,Math.min(devicePixelRatio||1,2),0,0);oc.globalCompositeOperation='source-over';oc.globalAlpha=a*(.55+.3*Math.sin((t-o.tapReady)/420));txt('화면을 눌러 계속',w/2,h*.31+200,13,'#cfc6d8','700','center',2)}
    oc.restore();
  }
}
// 종료 제목 화면: 작전 정보 한 줄 (제목 위)
function operationLine(o,ty,a){const st=o.stats;if(!st.stage)return;oc.save();oc.globalAlpha=a;txt(st.stage+'  /  '+st.diff,innerWidth/2,ty-54,12,'#b9adc6','700','center',1);oc.restore()}
// 종료 제목 화면: 시간 / 처치 / 근원체 3칸 + (패배) 작전 진행 막대, (승리) 요원 줄
function statBlock(o,ty,fade,sq,rgb){if(sq<=0)return;const st=o.stats,w=innerWidth,cx=w/2,bw=Math.min(320,w-48),x0=cx-bw/2,y0=ty+84+(1-sq)*6;
  oc.save();oc.globalAlpha=fade*sq;
  oc.fillStyle='rgba('+rgb+',.07)';oc.strokeStyle='rgba('+rgb+',.35)';oc.lineWidth=1;oc.beginPath();oc.roundRect?oc.roundRect(x0,y0-26,bw,56,12):oc.rect(x0,y0-26,bw,56);oc.fill();oc.stroke();
  const cells=[[st.win?'작전 시간':'생존 시간',fmt(st.time)],['처치',(st.kills||0).toLocaleString('ko-KR')],['근원체',String(st.bosses||0)]];
  cells.forEach((c,i)=>{const x=x0+bw*(i+.5)/3;txt(c[0],x,y0-10,11,'#a99bb6','700');txt(c[1],x,y0+12,19,'#ffffff','800');if(i){oc.fillStyle='rgba('+rgb+',.25)';oc.fillRect(x0+bw*i/3,y0-16,1,36)}});
  const y1=y0+52;
  if(!st.win&&st.total>0){const r=clamp(st.time/st.total,0,1);txt('작전 진행',x0,y1-10,11,'#a99bb6','700','left');txt(fmt(st.time)+' / '+fmt(st.total)+'   '+Math.floor(r*100)+'%',x0+bw,y1-10,11,'#e7d6dc','700','right');
    oc.fillStyle='rgba(255,255,255,.10)';oc.fillRect(x0,y1,bw,4);oc.fillStyle='rgb('+rgb+')';oc.fillRect(x0,y1,bw*r*ease(sq),4)}
  else if(st.agent){txt(st.agent+'  /  작전 레벨 '+(st.level||1)+'  /  최대 콤보 '+(st.combo||0).toLocaleString('ko-KR'),cx,y1-2,12,'#e8dfcc','700')}
  oc.restore()}
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');

/* ---------- 유물 구역 연출 + 가는 길 적 배치 ----------
   1) 유물 상자가 생기면 플레이어와 상자 사이 길목에 잠든 적 무리 5개를 깔아 둔다(가까이 가거나 맞으면 깨어나 덤빔).
   2) 경계 구역 진입: 보라색 봉인 고리 + 수호체가 빛기둥에서 솟아오름 + 하단 알림판.
   3) 수호체: 보라 기운, 회전 문양, 상자와 이어진 봉인 줄. 처치하면 줄이 끊기며 봉인 조각 하나가 꺼짐.
   4) 전멸: 봉인 고리가 깨져 흩어지고 빛기둥 + 알림판. 판정과 보상은 기존 코드 그대로. */
const ART={seeded:new WeakSet(),state:new WeakMap()};window.AIU_FX_ARTIFACT_RING=true;
function artChest(id){try{return chests.find(c=>c.artifact&&c.guardId===id)}catch(_){return null}}
function seedArtifactPath(c){
  if(ART.seeded.has(c))return;ART.seeded.add(c);
  const dx=c.x-p.x,dy=c.y-p.y,L=Math.hypot(dx,dy);if(L<700)return;
  const ux=dx/L,uy=dy/L,nx=-uy,ny=ux,packs=5;
  for(let k=0;k<packs;k++){const f=.22+k*(.62/(packs-1)),side=(k%2?1:-1)*(40+Math.random()*90),cx=p.x+ux*L*f+nx*side,cy=p.y+uy*L*f+ny*side,n=4+Math.floor(Math.random()*2);
    for(let j=0;j<n;j++){const e=addEnemy({type:j===0&&k>=3?'tank':Math.random()<.35?'runner':undefined});if(!e)return;const a=Math.random()*6.28,r=18+Math.random()*48;e.x=cx+Math.cos(a)*r;e.y=cy+Math.sin(a)*r;e.dormant=true;e.lockUntil=1e9;e.packId=c.guardId+'-'+k}}
}
function tickArtifactFx(){
  if(!p||!chests)return;
  for(const c of chests){if(!c.artifact)continue;
    if(c.guardState===0)seedArtifactPath(c);
    const prev=ART.state.get(c);
    if(prev!==c.guardState){ART.state.set(c,c.guardState);
      if(prev===0&&c.guardState===1){ // 경계 구역 진입
        add({k:'seal',x:c.x,y:c.y,r:150,dur:1.2});add({k:'wave',x:c.x,y:c.y,r0:40,r1:330,dur:.7,c:'196,138,255'});
        FX.overlay.push({k:'artPlate',t0:now(),dur:2600,eyebrow:'ARTIFACT ZONE',title:'유물 경계 구역',sub:'수호체 '+ARTIFACT_GUARD_COUNTS[diffIndex]+'체를 모두 처치하면 봉인 해제',rgb:'196,138,255'});
        shake=Math.max(shake,6);vib([20,40,20]);/* 제작자 요청: 수호체 등장 효과음 없음 */}
      if(prev===1&&c.guardState===2){ // 봉인 해제(블랙아웃 분위기)
        // 1) 충전: 봉인 고리 조각이 한꺼번에 켜지며 떨림, 주변 보라 입자와 역방향 파문이 상자로 빨려 듦
        // 2) 붕괴: 고리 조각들이 잔상을 남기며 소용돌이처럼 안으로 말려 들어가 검은 점(특이점)으로 모임
        // 3) 터짐: 검은 섬광 → 정전 → 바닥에 봉인 문양이 찍혔다가 금 가며 사라짐, 검보라 연기, 육각 조각, 상자 글리치
        const n=ARTIFACT_GUARD_COUNTS[diffIndex]||6;c.unsealAt=FX.clock+.98;
        add({k:'sealCharge',x:c.x,y:c.y,r:150,n,dur:.22});safeSound('fxhold',.8);vib([10,20,10,20,10]);
        for(let i=0;i<40;i++){const a=Math.random()*6.28,d=170+Math.random()*110;add({k:'suck',x:c.x,y:c.y,a,d,dur:.42+Math.random()*.2,delay:.05+Math.random()*.45})}
        for(let i=0;i<4;i++)add({k:'rippleIn',x:c.x,y:c.y,r:230,dur:.45,delay:i*.14});
        add({k:'spiral',x:c.x,y:c.y,r:150,n,dur:.72,delay:.2});
        setTimeout(()=>{
          hitStop(90);
          add({k:'darkpop',x:c.x,y:c.y,dur:.4});
          add({k:'wave',x:c.x,y:c.y,r0:16,r1:250,dur:.75,c:'170,110,255'});add({k:'wave',x:c.x,y:c.y,r0:10,r1:150,dur:.55,c:'90,40,160',delay:.05});
          add({k:'tiles',x:c.x,y:c.y,r:170,dur:1.7,seed:Math.random()*99});
          FX.overlay.push({k:'blackout',t0:now(),dur:950,x:c.x,y:c.y});
          add({k:'chestGlitch',x:c.x,y:c.y,dur:.55});
          for(let i=0;i<14;i++){const a=i/14*6.28+Math.random()*.3,sp=50+Math.random()*60;add({k:'smoke',x:c.x,y:c.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7-10,r:22+Math.random()*16,dur:1.2+Math.random()*.5,delay:.05})}
          for(let i=0;i<10;i++){const a=Math.random()*6.28,d=20+Math.random()*60;add({k:'hexfrag',x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d,vx:Math.cos(a)*30,vy:-30-Math.random()*40,s:6+Math.random()*6,rot:Math.random()*6,vr:(Math.random()-.5)*3,dur:1+Math.random()*.6,seed:Math.random()*99})}
          FX.overlay.push({k:'artPlate',t0:now()+300,dur:2400,eyebrow:'SEAL BROKEN',title:'유물 봉인 해제',sub:'상자에 다가가 유물을 고르세요',rgb:'196,138,255'});
          shake=Math.max(shake,8);vib([50,30,80]);safeSound('artifact',.9);safeSound('crush',.6)},950)}
    }}
  for(const e of enemies){
    if(e.artifactGuard&&!e._fxRise){e._fxRise=true;add({k:'core',x:e.x,y:e.y,r:e.r*2.6,dur:.35});add({k:'wave',x:e.x,y:e.y,r0:e.r,r1:e.r*4,dur:.5,c:'196,138,255'});add({k:'ring',x:e.x,y:e.y,r0:4,r1:e.r*2.6,dur:.45,c:'#c48aff',w:2})}
    if(e.dormant&&(Math.hypot(e.x-p.x,e.y-p.y)<360||e.hp<e.maxHp)){for(const f of enemies){if(!f.dormant||f.packId!==e.packId)continue;f.dormant=false;f.lockUntil=0;add({k:'ring',x:f.x,y:f.y,r0:f.r,r1:f.r*2.4,dur:.3,c:'#ff6d8a',w:2});add({k:'alert',x:f.x,y:f.y-f.r-10,dur:.6})}}
  }
}

// 금빛 광원: 부드러운 빛 덩어리 + 천천히 도는 가는 빛살(가산 혼합) — 기둥 없이 둥근 빛
function drawRadiance(c2,x,y,k,T){if(k<=0)return;c2.save();c2.globalCompositeOperation='lighter';
  const R=70+40*k,g=c2.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(255,246,220,'+Math.min(1,.55*k)+')');g.addColorStop(.25,'rgba(255,214,140,'+(.32*k)+')');g.addColorStop(.6,'rgba(230,170,90,'+(.10*k)+')');g.addColorStop(1,'rgba(200,140,80,0)');c2.fillStyle=g;c2.beginPath();c2.arc(x,y,R,0,7);c2.fill();
  const n=18;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+T*.25*(i%2?1:-.6),flick=.6+.4*Math.sin(T*2.3+i*1.7),L=(60+50*((i*37)%7)/7)*(.7+.5*k)*flick,wd=2.2+((i*13)%5)*.5;
    const lg=c2.createLinearGradient(x,y,x+Math.cos(a)*L,y+Math.sin(a)*L);lg.addColorStop(0,'rgba(255,240,200,'+(.30*k)+')');lg.addColorStop(1,'rgba(255,220,150,0)');c2.fillStyle=lg;const px=-Math.sin(a),py=Math.cos(a);
    c2.beginPath();c2.moveTo(x+px*wd,y+py*wd);c2.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c2.lineTo(x-px*wd,y-py*wd);c2.closePath();c2.fill()}
  const cg=c2.createRadialGradient(x,y,0,x,y,16+6*k);cg.addColorStop(0,'rgba(255,255,255,'+Math.min(1,.8*k)+')');cg.addColorStop(1,'rgba(255,240,210,0)');c2.fillStyle=cg;c2.beginPath();c2.arc(x,y,16+6*k,0,7);c2.fill();
  c2.restore()}
function artifactKillFx(e){const c=artChest(e.artifactGuard);if(!c)return;add({k:'snap',x:e.x,y:e.y,x2:c.x,y2:c.y,dur:.35});add({k:'ring',x:c.x,y:c.y,r0:140,r1:165,dur:.3,c:'#e4c4ff',w:3})}
function drawArtifactWorld(c2){
  if(!chests)return;const T=FX.clock;
  for(const c of chests){if(!c.artifact||c.guardState!==1)continue;
    const target=ARTIFACT_GUARD_COUNTS[diffIndex],guards=enemies.filter(e=>e.artifactGuard===c.guardId&&e.hp>0),left=Math.max(guards.length,target-c.guardSpawned+guards.length);
    // 봉인 구역: 가운데 광원 + 부드럽게 도는 고리. 조각(남은 수호체 수)은 고리를 따라 천천히 돌고, 처치할 때마다 하나씩 꺼짐
    const R=150,seg=target,gap=.07,rot=T*.35,pulse=.5+.5*Math.sin(T*2.2);c2.save();c2.lineCap='round';
    const glow=c2.createRadialGradient(c.x,c.y,0,c.x,c.y,R*1.25);glow.addColorStop(0,'rgba(214,170,255,'+(.30+.10*pulse)+')');glow.addColorStop(.35,'rgba(170,110,255,.12)');glow.addColorStop(.85,'rgba(150,90,240,.05)');glow.addColorStop(1,'rgba(150,90,240,0)');c2.fillStyle=glow;c2.beginPath();c2.arc(c.x,c.y,R*1.25,0,7);c2.fill();
    const core=c2.createRadialGradient(c.x,c.y-6,0,c.x,c.y-6,46);core.addColorStop(0,'rgba(255,245,255,'+(.55+.2*pulse)+')');core.addColorStop(1,'rgba(220,180,255,0)');c2.fillStyle=core;c2.beginPath();c2.arc(c.x,c.y-6,46,0,7);c2.fill();
    c2.strokeStyle='rgba(196,138,255,.22)';c2.lineWidth=1.2;c2.beginPath();c2.arc(c.x,c.y,R,0,7);c2.stroke();
    for(let i=0;i<seg;i++){const a0=rot-Math.PI/2+i*Math.PI*2/seg+gap,a1=a0+Math.PI*2/seg-gap*2,on=i<left;if(!on)continue;c2.strokeStyle='rgba(206,156,255,.9)';c2.lineWidth=4;c2.shadowColor='#c48aff';c2.shadowBlur=12;c2.beginPath();c2.arc(c.x,c.y,R,a0,a1);c2.stroke();c2.shadowBlur=0}
    // 고리를 따라 흐르는 빛
    const head=-T*1.4;for(let k=0;k<10;k++){c2.strokeStyle='rgba(255,240,255,'+(.55*(1-k/10))+')';c2.lineWidth=2.4-k*.15;c2.beginPath();c2.arc(c.x,c.y,R,head+k*.06,head+(k+1)*.06);c2.stroke()}
    c2.strokeStyle='rgba(196,138,255,.16)';c2.lineWidth=1;c2.beginPath();c2.arc(c.x,c.y,R*.86,0,7);c2.stroke();
    const h2=T*.9;c2.strokeStyle='rgba(228,196,255,.35)';c2.lineWidth=1.5;c2.beginPath();c2.arc(c.x,c.y,R*.86,h2,h2+.9);c2.stroke();
    c2.restore();
    // 봉인 줄 + 수호체 기운
    for(const e of guards){const pul=.5+.5*Math.sin(T*6+e.x*.01);c2.save();
      const g=c2.createLinearGradient(e.x,e.y,c.x,c.y);g.addColorStop(0,'rgba(196,138,255,'+(.55*pul+.15)+')');g.addColorStop(1,'rgba(196,138,255,.05)');c2.strokeStyle=g;c2.lineWidth=1.6;c2.beginPath();c2.moveTo(e.x,e.y);c2.lineTo(c.x,c.y);c2.stroke();{const f=(T*.8+((e.x*7+e.y*3)%100)/100)%1,fx2=e.x+(c.x-e.x)*f,fy2=e.y+(c.y-e.y)*f,gl=c2.createRadialGradient(fx2,fy2,0,fx2,fy2,9);gl.addColorStop(0,'rgba(245,225,255,.9)');gl.addColorStop(1,'rgba(196,138,255,0)');c2.fillStyle=gl;c2.beginPath();c2.arc(fx2,fy2,9,0,7);c2.fill()}
      const a=c2.createRadialGradient(e.x,e.y,e.r*.6,e.x,e.y,e.r*2.2);a.addColorStop(0,'rgba(196,138,255,.35)');a.addColorStop(1,'rgba(196,138,255,0)');c2.fillStyle=a;c2.beginPath();c2.arc(e.x,e.y,e.r*2.2,0,7);c2.fill();
      c2.translate(e.x,e.y);c2.rotate(T*2);c2.strokeStyle='rgba(228,196,255,.8)';c2.lineWidth=1.5;for(let k=0;k<3;k++){c2.rotate(Math.PI*2/3);c2.beginPath();c2.arc(0,0,e.r+7,0,.8);c2.stroke()}
      c2.restore()}
  }
  // 봉인이 풀린 유물 상자: 은은한 보랏빛 + 천천히 도는 가는 호 2개 + 가끔 피어오르는 보라 입자 (밝게 빛나지 않음)
  for(const c of chests){if(!c.artifact||c.guardState!==2)continue;const on=c.unsealAt===undefined?1:clamp((T-c.unsealAt-.3)/.6,0,1);if(on<=0)continue;const pu=.5+.5*Math.sin(T*1.8);c2.save();c2.globalAlpha=on;
    const g=c2.createRadialGradient(c.x,c.y,0,c.x,c.y,78);g.addColorStop(0,'rgba(190,130,255,'+(.28+.08*pu)+')');g.addColorStop(.5,'rgba(120,70,200,.12)');g.addColorStop(1,'rgba(80,40,150,0)');c2.fillStyle=g;c2.beginPath();c2.arc(c.x,c.y,78,0,7);c2.fill();
    c2.lineCap='round';c2.strokeStyle='rgba(214,176,255,.55)';c2.lineWidth=1.6;c2.beginPath();c2.arc(c.x,c.y,34,T*.8,T*.8+1.3);c2.stroke();c2.beginPath();c2.arc(c.x,c.y,34,T*.8+Math.PI,T*.8+Math.PI+1.3);c2.stroke();
    c2.strokeStyle='rgba(170,120,255,.3)';c2.lineWidth=1;c2.beginPath();c2.arc(c.x,c.y,48,-T*.5,-T*.5+2.2);c2.stroke();
    if(Math.random()<.06)add({k:'mote',x:c.x+(Math.random()-.5)*50,y:c.y+(Math.random()-.5)*20,vx:0,vy:-22-Math.random()*20,s:1.4+Math.random()*1.4,c:'200,150,255',dur:1.2});
    c2.restore()}
  // 잠든 적: 어둡게 덮고 천천히 숨쉬는 테두리
  for(const e of enemies){if(!e.dormant)continue;c2.save();c2.globalAlpha=.5;c2.fillStyle='#0b0812';c2.beginPath();c2.arc(e.x,e.y,e.r+1,0,7);c2.fill();c2.globalAlpha=.35+.25*Math.sin(T*2+e.x);c2.strokeStyle='#ff6d8a';c2.lineWidth=1;c2.beginPath();c2.arc(e.x,e.y,e.r+5,0,7);c2.stroke();c2.restore()}
}

/* ---------- 전투 기록: 스킬별 피해와 DPS ---------- */
// damage()를 감싸 실제로 깎인 체력(+보호막)을 그 순간 발동 중인 스킬(vfxWeaponContext) 기준으로 누적한다.
// 화면 표시용 기록일 뿐 보상, 판정, 서버 보고에는 쓰지 않는다.
const DMG={run:null,src:{},buckets:[],total:0};
function dmgRun(){if(DMG.run!==p){DMG.run=p;DMG.src={};DMG.buckets=[];DMG.total=0}return DMG}
if(typeof damage==='function'){
  const origDamage=damage;
  damage=function(e,n,color,opts){
    const hp0=e&&e.hp,sh0=(e&&e.shield)||0,isBreak=!!(p&&(p.breakables||[]).includes(e)),src=(typeof vfxWeaponContext!=='undefined'&&vfxWeaponContext)||'_other';
    const r=origDamage.apply(this,arguments);
    try{if(!isBreak&&hp0>0&&p){const dealt=Math.max(0,Math.min(hp0,hp0-e.hp))+Math.max(0,sh0-((e&&e.shield)||0));
      if(dealt>0){const d=dmgRun(),a=d.src[src]||(d.src[src]={total:0,hits:0,kills:0,first:time});a.total+=dealt;a.hits++;a.last=time;if(e.hp<=0)a.kills++;d.total+=dealt;const b=Math.floor(time/5);d.buckets[b]=(d.buckets[b]||0)+dealt}}}catch(_){}
    return r};
}
function dmgName(id){try{if(id==='_other')return '기타 (아이템, 장비, 환경)';if(WEAPONS[id])return weaponName(id);if(FUSIONS[id])return (p.awakened&&p.awakened[id]&&typeof AWAKENINGS!=='undefined'&&AWAKENINGS[id])?AWAKENINGS[id]:FUSIONS[id].name}catch(_){}return id}
const nfmt=v=>Math.round(v||0).toLocaleString('ko-KR');
function openDpsPopup(){
  if(document.querySelector('.dpsPop'))return;
  const d=DMG,dur=Math.max(1,time||1),rows=Object.entries(d.src).sort((a,b)=>b[1].total-a[1].total),peak=Math.max(0,...d.buckets.map(x=>x||0))/5;
  const wrap=document.createElement('div');wrap.className='dpsPop';
  wrap.innerHTML=`<style>
.dpsPop{position:fixed;inset:0;z-index:9600;background:rgba(4,3,8,.72);display:flex;align-items:flex-end;justify-content:center;font-family:-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;animation:dpsFade .2s ease}
@keyframes dpsFade{from{opacity:0}to{opacity:1}}@keyframes dpsUp{from{transform:translateY(24px)}to{transform:none}}
.dpsPop .sheet{width:min(440px,100%);max-height:86vh;overflow:auto;background:#120f1a;border:1px solid #3d3150;border-bottom:0;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));color:#efe7f7;animation:dpsUp .25s ease;box-sizing:border-box}
.dpsPop .hd{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:12px}
.dpsPop .hd small{display:block;color:#9f90b5;font-size:11px;letter-spacing:.12em;font-weight:700}.dpsPop .hd b{font-size:19px}
.dpsPop .x{all:unset;cursor:pointer;padding:8px 14px;border-radius:10px;background:#231c31;color:#e5dcf2;font-size:13px;font-weight:700}
.dpsPop .sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:12px}
.dpsPop .sum div{background:#1a1525;border:1px solid #2e2540;border-radius:10px;padding:8px 4px;text-align:center}
.dpsPop .sum small{display:block;font-size:11px;color:#a99bb6;font-weight:700;margin-bottom:2px}.dpsPop .sum strong{font-size:16px;color:#fff}
.dpsPop .chart{display:flex;align-items:flex-end;gap:2px;height:54px;padding:6px;background:#1a1525;border:1px solid #2e2540;border-radius:10px;margin-bottom:4px}
.dpsPop .chart i{flex:1;min-width:2px;background:linear-gradient(#c7a0ff,#7d5bc4);border-radius:2px 2px 0 0}
.dpsPop .cap{display:flex;justify-content:space-between;font-size:10px;color:#8e80a3;margin:0 2px 12px}
.dpsPop .row{display:grid;grid-template-columns:34px minmax(0,1fr);gap:10px;align-items:center;padding:10px 4px;border-top:1px solid #241d33}
.dpsPop .row .g{width:34px;height:34px;display:grid;place-items:center}
.dpsPop .row .t{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:800}
.dpsPop .row .t span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dpsPop .row .t span:last-child{flex:none}
.dpsPop .row .bar{height:6px;border-radius:3px;background:#251e34;margin:6px 0 5px;overflow:hidden}.dpsPop .row .bar i{display:block;height:100%;background:linear-gradient(90deg,#8d6bd8,#c7a0ff)}
.dpsPop .row .m{display:flex;gap:12px;font-size:11px;color:#a99bb6;font-weight:700}.dpsPop .row .m b{color:#efe7f7}
.dpsPop .empty{padding:24px 0;text-align:center;color:#a99bb6;font-size:13px}
</style><div class="sheet"><div class="hd"><div><small>COMBAT RECORD</small><b>전투 기록</b></div><button class="x" type="button">닫기</button></div>
<div class="sum"><div><small>총 피해</small><strong>${nfmt(d.total)}</strong></div><div><small>평균 DPS</small><strong>${nfmt(d.total/dur)}</strong></div><div><small>최고 DPS</small><strong>${nfmt(peak)}</strong></div></div>
<div class="chart"></div><div class="cap"><span>00:00</span><span>시간별 피해</span><span>${fmt(Math.floor(dur))}</span></div><div class="list"></div></div>`;
  const chart=wrap.querySelector('.chart'),list=wrap.querySelector('.list');
  const n=Math.max(1,Math.ceil(dur/5)),step=Math.max(1,Math.ceil(n/60)),vals=[];for(let i=0;i<n;i+=step){let v=0;for(let k=i;k<Math.min(n,i+step);k++)v+=d.buckets[k]||0;vals.push(v)}
  const mx=Math.max(1,...vals);vals.forEach(v=>{const b=document.createElement('i');b.style.height=Math.max(2,v/mx*100)+'%';chart.append(b)});
  if(!rows.length)list.innerHTML='<div class="empty">기록된 피해가 없습니다</div>';
  const top=rows.length?rows[0][1].total:1;
  for(const [id,a] of rows){const row=document.createElement('div');row.className='row';const g=document.createElement('div');g.className='g';try{if(id!=='_other')g.append(skillGlyph(id))}catch(_){}
    const active=Math.max(1,dur-(a.first||0)),pct=d.total?a.total/d.total*100:0;
    const body=document.createElement('div');body.innerHTML=`<div class="t"><span></span><span>${nfmt(a.total)}  ${pct.toFixed(1)}%</span></div><div class="bar"><i style="width:${a.total/top*100}%"></i></div><div class="m"><span>DPS <b>${nfmt(a.total/active)}</b></span><span>처치 <b>${nfmt(a.kills)}</b></span><span>타격 <b>${nfmt(a.hits)}</b></span></div>`;
    body.querySelector('.t span').textContent=dmgName(id);row.append(g,body);list.append(row)}
  const close=()=>wrap.remove();wrap.querySelector('.x').onclick=close;wrap.addEventListener('click',ev=>{if(ev.target===wrap)close()});
  document.body.append(wrap);
}
/* ---------- 결과 화면 개편 ----------
   기존 결과 화면(로컬, 서버 정산 모두)의 3칸 격자를 읽어 다시 배치한다. 값과 계산은 그대로, 보여 주는 모양만 바꾼다.
   순서: 제목 카드(작게) → 작전 기록 한 줄(아이콘) → 획득 재화(재화 아이콘 칩) → 요원 성장 한 줄 → 전투 분석 목록(+ 전투 기록 버튼) → 근원체 보고 → 버튼 */
const RC_ICON={
  time:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
  kill:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  level:'<path d="m6 14 6-6 6 6M6 19l6-6 6 6"/>',
  boss:'<path d="m12 3 8 4.6v8.8L12 21l-8-4.6V7.6Z"/><circle cx="12" cy="12" r="3"/>',
  xp:'<path d="M12 3v18M5 10l7-7 7 7"/>'};
const rcSvg=(k,tone)=>'<span class="rcIco" style="color:'+tone+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+RC_ICON[k]+'</svg></span>';
const RC_RES={'크레딧':'credits','에테르':'cores','변칙 합금':'alloy','전술 데이터 코어':'tacticalData','잔류핵':'residualCore','프리즘':'prisms'};
const RC_REC={'생존 시간':['time','생존'],'작전 시간':['time','작전 시간'],'적 처치':['kill','처치'],'작전 레벨':['level','작전 레벨'],'근원체':['boss','근원체']};
function rcStyle(){if(document.getElementById('rcStyle'))return;const st=document.createElement('style');st.id='rcStyle';st.textContent=`
#panel .combatResult.rc{gap:10px}
#panel .combatResult.rc .resultHero{padding:12px 12px 11px}
#panel .combatResult.rc .resultHero h1{margin:4px 0 3px;font-size:28px}
#panel .combatResult.rc .rcHead{display:flex;align-items:center;justify-content:space-between;margin:4px 2px -2px}
#panel .combatResult.rc .rcHead b{font-size:12px;letter-spacing:.08em;color:#c6aa76}
#panel .combatResult.rc .rcIco{display:inline-grid;place-items:center;width:20px;height:20px}#panel .combatResult.rc .rcIco svg{width:20px;height:20px}
#panel .combatResult.rc .rcRecord{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:#151b27;border:1px solid #3b4355;border-radius:12px;padding:9px 2px}
#panel .combatResult.rc .rcRecord .it{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;border-left:1px solid #2c3445}
#panel .combatResult.rc .rcRecord .it:first-child{border-left:0}
#panel .combatResult.rc .rcRecord strong{font-size:17px;color:#f3ead6;font-variant-numeric:tabular-nums;line-height:1.25}
#panel .combatResult.rc .rcRecord small{font-size:10.5px;color:#9ea6b6}
#panel .combatResult.rc .rcGrow strong{color:#dfc58e}
#panel .combatResult.rc .rcRewards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#panel .combatResult.rc .rcChip{display:flex;align-items:center;gap:9px;padding:7px 10px;border:1px solid #2f3747;background:#1a2231;border-radius:10px;min-width:0}
#panel .combatResult.rc .rcChip.zero{opacity:.42}
#panel .combatResult.rc .rcChip .resourceIcon{flex:none}
#panel .combatResult.rc .rcChip div{min-width:0}
#panel .combatResult.rc .rcChip div{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex:1}
#panel .combatResult.rc .rcChip strong{order:2;font-size:16px;line-height:1.2;font-variant-numeric:tabular-nums}
#panel .combatResult.rc .rcChip small{order:1;font-size:12px;color:#b3bac7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .combatResult.rc .rcLine{display:flex;align-items:center;gap:10px;background:#151b27;border:1px solid #3b4355;border-radius:12px;padding:10px 12px}
#panel .combatResult.rc .rcLine .pair{display:flex;align-items:baseline;gap:6px;min-width:0}
#panel .combatResult.rc .rcLine .pair small{font-size:11px;color:#9ea6b6}#panel .combatResult.rc .rcLine .pair strong{font-size:16px;color:#dfc58e;font-variant-numeric:tabular-nums}
#panel .combatResult.rc .rcLine .sep{width:1px;align-self:stretch;background:#2c3445}
#panel .combatResult.rc .rcStats{display:grid;grid-template-columns:1fr 1fr;column-gap:16px;background:#151b27;border:1px solid #3b4355;border-radius:12px;padding:4px 12px}
#panel .combatResult.rc .rcStats div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:7px 0;border-bottom:1px solid #242b39;font-size:12.5px;color:#aeb5c3;min-width:0}
#panel .combatResult.rc .rcStats div span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#panel .combatResult.rc .rcStats div strong{color:#efe7d6;font-variant-numeric:tabular-nums}
#panel .combatResult.rc .rcStats div:nth-last-child(-n+2){border-bottom:0}
#panel .combatResult.rc .rcActions{position:sticky;bottom:0;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:8px;padding:10px 0 calc(4px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(10,11,18,0),#0a0b12 30%)}
#panel .combatResult.rc .rcActions button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:50px;padding:0 10px;margin:0;border-radius:12px;text-align:center}
#panel .combatResult.rc .rcActions button small{display:none}
#panel .combatResult.rc .rcActions button b{font-size:15px;white-space:nowrap}
#panel .combatResult.rc .rcActions button svg{width:18px;height:18px;flex:none}
#panel .combatResult.rc .rcDps{all:unset;cursor:pointer;font-size:12px;font-weight:700;color:#e4d6ff;padding:5px 11px;border:1px solid #6b55a0;border-radius:999px;background:#241c38}
`;document.head.append(st)}
function rcCells(grid){return [...grid.querySelectorAll('.resultCell')].map(c=>[c.querySelector('small')?.textContent||'',c.querySelector('strong')?.textContent||'',c.style.getPropertyValue('--result-tone')||''])}
function rcHead(title,extra){const h=document.createElement('div');h.className='rcHead';const b=document.createElement('b');b.textContent=title;h.append(b);if(extra)h.append(extra);return h}
function rebuildResult(root){
  if(!root||root.classList.contains('rc'))return;
  const titles=[...root.querySelectorAll(':scope > .resultTitle')];if(!titles.length)return;
  rcStyle();root.classList.add('rc');
  const byNo={};for(const h of titles){const g=h.nextElementSibling;if(g&&g.classList.contains('resultGrid'))byNo[h.textContent.trim().slice(0,2)]={h,g,cells:rcCells(g)}}
  const frag=[];
  // 01 작전 기록: 아이콘 한 줄
  const rec=byNo['01'];if(rec){const box=document.createElement('div');box.className='rcRecord';
    const failure=root.dataset.resultState==='failure';for(const [label,value] of rec.cells){let m=RC_REC[label]||['level',label];if(label==='생존 시간'&&!failure)m=['time','작전 시간'];const it=document.createElement('div');it.className='it';it.innerHTML=rcSvg(m[0],'#c6aa76')+'<strong></strong><small></small>';it.querySelector('strong').textContent=value;it.querySelector('small').textContent=m[1];box.append(it)}
    frag.push([rec,[box]])}
  // 02 획득 재화: 재화 아이콘 칩
  const rw=byNo['02'];if(rw){const box=document.createElement('div');box.className='rcRewards';
    for(const [label,value,tone] of rw.cells){const key=RC_RES[label];const c=document.createElement('div');c.className='rcChip'+(/^\+?0$/.test(value.trim())?' zero':'');c.innerHTML=(key?resourceIcon(key):'')+'<div><strong></strong><small></small></div>';const sEl=c.querySelector('strong');sEl.textContent=value;sEl.style.color=(key&&RESOURCE_UI[key]?RESOURCE_UI[key][1]:tone)||'#dfc58e';c.querySelector('small').textContent=label;box.append(c)}
    frag.push([rw,[rcHead('획득 재화'),box]])}
  // 03 요원 성장: 한 줄
  const gr=byNo['03'];if(gr){const box=document.createElement('div');box.className='rcRecord rcGrow';
    gr.cells.forEach(([label,value])=>{const it=document.createElement('div');it.className='it';it.innerHTML='<strong></strong><small></small>';it.querySelector('strong').textContent=value;it.querySelector('small').textContent=label;box.append(it)});
    frag.push([gr,[rcHead('요원 성장'),box]])}
  // 04 전투 분석: 2열 목록 + 전투 기록 버튼
  const an=byNo['04'];{const btn=document.createElement('button');btn.type='button';btn.className='rcDps';btn.textContent='전투 기록 보기';btn.onclick=()=>openDpsPopup();
    if(an){const box=document.createElement('div');box.className='rcStats';for(const [label,value] of an.cells){const r=document.createElement('div');r.innerHTML='<span></span><strong></strong>';r.querySelector('span').textContent=label;r.querySelector('strong').textContent=value;box.append(r)}frag.push([an,[rcHead('전투 분석',btn),box]])}
    else if(gr){gr._dps=btn}}
  for(const [sec,nodes] of frag){sec.h.replaceWith(...nodes);sec.g.remove()}
  // 서버 결과처럼 전투 분석이 없으면 요원 성장 제목 옆에 버튼
  if(!an&&gr&&gr._dps&&DMG.run){const head=[...root.querySelectorAll('.rcHead')].find(h=>h.textContent.includes('요원 성장'));if(head)head.append(gr._dps)}
  root.querySelector('.dpsOpen')?.remove();
  // 하단 버튼: 세로 큰 칸 2개 → 한 줄 두 버튼(본부 복귀 작게, 재도전 크게), 화면 아래에 붙음
  const btns=[...root.querySelectorAll(':scope > button')];
  if(btns.length>=2){const bar=document.createElement('div');bar.className='rcActions';
    const ico={home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-7 9 7"/><path d="M6 10v10h12V10"/></svg>',again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>'};
    const primary=btns.filter(b=>b.classList.contains('primary')),rest=btns.filter(b=>!b.classList.contains('primary'));
    for(const b of [...rest,...primary]){const t=b.querySelector('b')?.textContent||'';b.insertAdjacentHTML('afterbegin',/복귀|종료/.test(t)?ico.home:ico.again);bar.append(b)}
    if(primary.length!==1||btns.length!==2)bar.style.gridTemplateColumns='repeat('+btns.length+',minmax(0,1fr))';
    root.append(bar)}
}

// 결과 화면이 그려지면 바로 개편 (로컬, 서버 정산 모두). 개편이 안 되는 화면이면 첫 버튼 앞에 '전투 기록' 버튼만 넣는다
function rcTick(){try{const root=document.querySelector('#panel .combatResult');if(!root)return;rebuildResult(root);if(!DMG.run||root.querySelector('.rcDps,.dpsOpen'))return;const first=root.querySelector(':scope > button');const box=document.createElement('div');box.className='dpsOpen';box.style.display='contents';if(first)root.insertBefore(box,first);else root.append(box);uiButton(box,'전투 기록','스킬별 피해와 DPS 보기',openDpsPopup)}catch(err){console.warn(err)}}
{const pn=document.querySelector('#panel');if(pn&&window.MutationObserver)new MutationObserver(()=>rcTick()).observe(pn,{childList:true,subtree:false});setInterval(rcTick,500)}

/* ---------- 시안 고르기 패널 ---------- */
const NAMES={kill:{off:'현재',A:'A 파편 섬광',B:'B 글리치 소멸',C:'C 충격파 흔적'},boss:{off:'현재',A:'A 경보',B:'B 착지 예고',C:'C 시네마틱'},end:{off:'현재',A:'A 슬로모',B:'B 결과 도장',C:'C 신호 연출'}};
const LABEL={kill:'처치',boss:'보스',end:'종료'};
const panelEl=document.createElement('div');panelEl.id='fxLab';
panelEl.innerHTML=`<style>
#fxLab{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9500;background:rgba(10,8,16,.93);border:1px solid #4b3a63;border-radius:14px;padding:8px;color:#efe7f7;font:600 12px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;box-shadow:0 6px 24px #0008}
#fxLab .row{display:flex;align-items:center;gap:5px;margin:3px 0}
#fxLab .lab{width:28px;color:#b9a6d6;flex:none;font-size:11px}
#fxLab .opts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;flex:1;min-width:0}
#fxLab button{all:unset;box-sizing:border-box;display:block;text-align:center;border:1px solid #3d3150;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:7px 2px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;cursor:pointer}
#fxLab button.on{background:#c7a0ff;color:#160f22;border-color:#c7a0ff}
#fxLab .acts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin-top:6px}
#fxLab .acts button{background:#2a2140;color:#fff;padding:8px 2px}
#fxLab .acts button.danger{background:#5a2232}
#fxLab .hide{position:absolute;right:8px;top:-28px;padding:5px 12px;background:#1c1628}
#fxLab.min .body{display:none}
</style><button class="hide">접기</button><div class="body"></div>`;
document.body.append(panelEl);
const body=panelEl.querySelector('.body');
function render(){body.innerHTML='';
  for(const cat of ['kill','boss','end']){const row=document.createElement('div');row.className='row';row.innerHTML=`<span class="lab">${LABEL[cat]}</span>`;const opts=document.createElement('div');opts.className='opts';
    for(const v of ['off','A','B','C']){const b=document.createElement('button');b.textContent=NAMES[cat][v];if(FX.v[cat]===v)b.className='on';b.onclick=ev=>{ev.stopPropagation();FX.v[cat]=v;render()};opts.append(b)}
    row.append(opts);body.append(row)}
  const acts=document.createElement('div');acts.className='acts';
  const mk=(t,fn,cls='')=>{const b=document.createElement('button');b.textContent=t;b.className=cls;b.onclick=ev=>{ev.stopPropagation();fn()};acts.append(b)};
  mk('적 몰려오기',()=>{if(mode!=='play')return;for(let i=0;i<30;i++){try{addEnemy()}catch(_){}}for(const e of enemies.slice(-30)){const a=Math.random()*6.28,r=150+Math.random()*120;e.x=p.x+Math.cos(a)*r;e.y=p.y+Math.sin(a)*r}});
  mk('보스 부르기',()=>{if(mode!=='play'||boss)return;const m=bossSchedule();const i=m.findIndex((x,j)=>!bossMarks.includes(j));if(i>=0)time=Math.max(time,m[i]+.05)});
  mk('승리 종료',()=>{if(mode==='play')end(true)});
  mk('패배 종료',()=>{if(mode==='play'){p.hp=0;end(false)}},'danger');
  mk('유물 상자',()=>{if(mode!=='play')return;try{spawnArtifactChest('lab-'+Date.now())}catch(_){}});
  body.append(acts);
  if(document.querySelector('#panel .combatResult')){const again=document.createElement('div');again.className='acts';const b=document.createElement('button');b.textContent='다시 출격';b.style.gridColumn='1 / -1';b.onclick=ev=>{ev.stopPropagation();boot()};again.append(b);body.append(again)}
}
panelEl.querySelector('.hide').onclick=ev=>{ev.stopPropagation();panelEl.classList.toggle('min');ev.target.textContent=panelEl.classList.contains('min')?'펼치기':'접기'};
setInterval(()=>{const want=!!document.querySelector('#panel .combatResult');if(!!body.querySelector('.acts + .acts')!==want)render()},500);
render();

/* ---------- 자동 출격 ---------- */
async function boot(){
  try{
    agentIndex=Math.max(0,AGENTS.findIndex(a=>a.id==='nightfall'));
    if(!progression.owned.includes(AGENTS[agentIndex].id))progression.owned.push(AGENTS[agentIndex].id);
    stageOpen=()=>true;stageIndex=2;mode='setup';visual.autoLevel=true;
    await start();
    if(p){p.hp=p.maxHp=999999;p.damage*=3;p.range=(p.range||1);}
    FX.lastBoss=null;
    render();
  }catch(err){console.warn('boot',err)}
}
window.FXLAB.boot=boot;
// 로그인/메뉴 화면이 뜬 뒤 출격 (늦게 뜨는 화면이 덮어쓰면 다시 시도)
let tries=0;const kick=setInterval(()=>{tries++;if(typeof mode!=='undefined'&&mode==='play'&&p){if(tries>6)clearInterval(kick);return}if(tries>20){clearInterval(kick);return}boot()},900);
})();
