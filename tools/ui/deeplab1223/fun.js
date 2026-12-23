/* ═════ 재미 요소 시안 5가지 (제로 섹터 엔진 위). deep.js 안에 끼워 넣어 같은 함수를 쓴다 ═════
   계약: 불리한 조건을 골라 배율을 쌓고, 받을지 더 갈지 정함 / 회피: 장판이 터지기 직전에 빠져나오면 느려지고 연계
   파괴: 칠 부위를 골라 부수면 보스 그림과 공격이 바뀜 / 폭주: 처치로 게이지, 누르면 일식 동안 시체 연쇄 폭발
   숙적: 놓치거나 지면 더 강해져 돌아옴, 현상금 누적 */
const FN={pact:['침식 계약','위험을 고를수록 보상 증가','vault.webp','#ff7d8f',''],dodge:['극한 회피','폭발 직전에 빠져나오면 연계 공격','s4.jpg','#7fd3ff','g8.webp'],part:['부위 파괴','부술 부위 선택, 공격 약화','s9.jpg','#c79bff','g9.webp'],ecl:['일식 폭주','처치로 충전, 연쇄 폭발','s19.jpg','#b06bff','d_disk.webp'],nem:['숙적','놓치면 더 강해져서 복수','s13.jpg','#ffb45e','g6.webp']};
const F={k:null,slow:0,combo:0,best:0,ecl:0,g:0,brk:0,foc:0,deb:[],nl:1,nb:0},fb=document.createElement('div');fb.id='fnB';
const FT=[0,22,13];
function funHome(){F.k=null;funOff();halt();view='home';TK={};SQ=[];BQ=[];R=null;pvStage(false);if(p)clearField();
 screen(`<div class="hd"><small>ZERO SECTOR</small><h1>재미 요소</h1></div><div class="mds fn">${Object.entries(FN).map(([k,[n,d,b,c,i]])=>`<div class="md" data-fn="${k}" style="--c:${c};background-image:url(${A(b)})">${i?`<img class="bs" alt="" src="${A(i)}">`:''}<div class="t"><b>${n}</b><small>${d}</small></div></div>`).join('')}</div>`)}
home=funHome;
function funOff(){F.slow=0;F.ecl=0;F.brk=0;F.deb=[];F.dark=0;fb.innerHTML='';document.body.classList.remove('fnSlow','fnEcl','fnDark')}
async function funDeploy(stage,hp=2.4,lv=4,T=FT){KQ=[];funOff();await deploy(T,stage);p.maxHp=p.hp=Math.round(p.maxHp*hp);TK={};arm(lv);view='fight';window.__dpView=view}
/* 끝 화면. big=가운데 큰 글, list=보상 */
function funEnd(ok,title,small,img,list,stat){const k=F.k;funOff();halt();view='result';hud.hidden=true;if(p.drops)p.drops.length=0;snd(ok?'reward':'ui');const b=FN[k];
 screen(`<div class="bx tall" style="background-image:url(${A(b[2].startsWith('s')?b[2]:'s11.jpg')})">${img?`<img class="bs${ok?' dn':''}" alt="" src="${A(img)}">`:''}<div class="tt"><small>${small}</small><h1>${title}</h1></div></div>${stat?`<div class="tm2"><b>${stat}</b></div>`:''}${list&&list.length?rwH(list):''}<div class="bgo two"><div class="btn" data-fn="home">목록</div><div class="btn pri" data-fn="${k}">다시</div></div>`,'rs fnr')}
const hitR=(h,q=0)=>h.kind==='line'?segmentDistance(p.x,p.y,h.x,h.y,h.x2,h.y2)<h.r+10+q:(d=>h.kind==='annulus'?d<h.r+10+q&&d>h.inner-10-q:d<h.r+10+q)(Math.hypot(p.x-h.x,p.y-h.y));

/* ── 1 침식 계약 ── */
const PACT={swarm:['증식','적 2배',.5],rush:['질주','적 이동 속도 증가',.6],blood:['출혈','체력 절반',.8],dark:['암전','시야 축소',.6],bomb:['자폭','적이 죽으면 폭발',1],elite:['난입','정예 2마리 추가',1.2]};
const PI={swarm:'g0.webp',rush:'g5.webp',blood:'med.webp',dark:'d_disk.webp',bomb:'r_boss.webp',elite:'g7.webp'};
async function pactStart(){F.on=[];F.rd=0;F.mul=1;F.bag={};await funDeploy(12,2);pactPick()}
function pactPick(){halt();view='pact';hud.hidden=true;document.body.classList.remove('fnDark');const L=Object.keys(PACT).filter(k=>!F.on.includes(k)).sort(()=>Math.random()-.5).slice(0,3);
 screen(`<div class="hd ct pk"><small>ROUND 0${F.rd+1}</small><h1>침식 계약</h1><div class="ml">×${F.mul.toFixed(1)}</div></div><div class="ds tr">${L.map((k,n)=>`<div class="dr ${n%2?'L':'R'}" data-pc="${k}" style="--c:#ff7d8f;animation-delay:${n*.09}s"><div class="cd"></div><div class="gl"></div><img alt="" src="${A(PI[k])}"><div class="tx"><b>${PACT[k][0]}</b><span>${PACT[k][1]}</span></div><em class="e">+${PACT[k][2]}</em></div>`).join('')}</div>${F.rd?`<div class="bag"><div class="bi">${ls(F.bag).map(([k,v])=>`<span><img alt="" src="${A(k+'.webp')}">${v.toLocaleString()}</span>`).join('')}</div><div class="btn out" data-pc="out">받고 철수</div></div>`:''}`,'dsn')}
function pactGo(k){if(k==='out'){wipe(()=>funEnd(true,'계약 완료','CONTRACT ×'+F.mul.toFixed(1),'g10.webp',ls(F.bag),F.on.length+'개 계약'));return}
 F.on.push(k);F.mul+=PACT[k][2];F.rd++;const h=x=>F.on.includes(x);if(k==='blood'){p.maxHp=Math.round(p.maxHp/2);p.hp=Math.min(p.hp,p.maxHp)}
 wipe(()=>{view='fight';document.body.classList.toggle('fnDark',h('dark'));const sc=STAGES[stageIndex].scale,m=F.mul;
 battle({title:'계약 '+F.on.length+'   ×'+m.toFixed(1),need:h('swarm')?64:34,gap:h('swarm')?.14:.3,cap:h('swarm')?70:42,spd:(h('rush')?1.55:1)+F.rd*.05,con:.9+F.rd*.35,hpK:(1.3+F.rd*.35)/sc,
  onTick(){if(h('elite')&&!TK.ei){TK.ei=1;for(let i=0;i<2;i++){const e=addEnemy({type:'elite',angle:i*3.1+.6,radius:250});if(e)e.hp=e.maxHp*=.6}}
   if(h('bomb'))funDead(e=>{if(hazards.length<14)hazard(e.x,e.y,46,.85,9)})},
  win(){add(F.bag,[['credits',1100*m],['parts',14*m],['alloy',1.5*m]]);F.on.length>=6?pactGo('out'):wipe(pactPick)},lose(){funEnd(false,'계약 파기','CONTRACT BROKEN','g10.webp',[],'보상 전부 잃음')}})})}
/* 이번 순간에 죽은 적 */
let KQ=[];function funDead(f){const q=KQ;KQ=[];q.forEach(f)}

/* ── 2 극한 회피 ── */
async function dodgeStart(){F.combo=F.best=F.tot=0;await funDeploy(4,2.2);let nx=time+2.2;
 battle({title:'극한 회피',boss:true,bossHp:46000,limit:80,hpK:1.6/STAGES[4].scale,spd:1.1,con:1.4,cap:14,onTick(dt){dodgeTick();
   /* 근원체가 발밑을 노리는 공격을 꾸준히 섞음 */
   if(boss&&boss.hp>0&&time>nx&&!F.slow){nx=time+Math.max(1.5,2.7-F.tot*.06);hazard(p.x,p.y,74,1.15,22);if(F.tot>5)hazard(p.x+(Math.random()-.5)*230,p.y+(Math.random()-.5)*200,66,1.4,22);if(boss.castUntil<time)boss.castUntil=time+1.15}},
  win(){funEnd(true,'격리 성공','SOURCE CONTAINED','g8.webp',ls(add({},[['credits',6000+F.tot*400],['residualCore',8+F.best],['alloy',5]])),`회피 ${F.tot}회, 최고 ${F.best}연속`)},lose(){funEnd(false,'격리 실패','OPERATION FAILED','g8.webp',[],`회피 ${F.tot}회`)}})}
function dodgeTick(){for(const h of hazards){if(h.fn)continue;const i=hitR(h);if(i){if(h.t<.72)h.near=1}else if(h.near&&h.t>0&&!F.slow){h.fn=1;perfect();break}}
 if(p.hp<(F.hp0??p.hp)-15)F.combo=0;F.hp0=p.hp}
function perfect(){F.slow=1.25;F.hpk=p.hp;F.combo++;F.tot++;F.best=Math.max(F.best,F.combo);document.body.classList.add('fnSlow');snd('awaken',.9);shake=7;
 const m=2+Math.min(4,F.combo*.5);SQ.forEach((q,i)=>BQ.push({k:AGENTS[q.i].weapon,mul:m,at:time+.05+i*.1}));for(const[i,k]of Object.keys(p.fusions).entries())BQ.push({k,mul:m,at:time+.36+i*.12});
 for(const q of SQ){const o=q.o||p;burst(o.x,o.y,AGENTS[q.i].color,12,220)}for(const h of hazards)if(h.t<.8)h.t+=.25;
 say('극한 회피','#9fe0ff',F.combo>1?F.combo+' 연속':'')}

/* ── 3 부위 파괴 ── */
const PT=[['뼈 칼날','공격 절반','d_blade.webp'],['고리','보상 1.5배','d_halo.webp']];
async function partStart(){F.brk=0;F.foc=0;F.ph=[1,1];await funDeploy(9,2.4);[1,2,3].forEach(i=>zimg('9_'+i));let lh=0;
 battle({title:'부위 파괴',boss:true,bossHp:48000,limit:80,hpK:1.6/STAGES[9].scale,spd:1.15,con:1.6,cap:14,onTick(){if(!boss)return;
   if(!lh)lh=boss.hp;const d=Math.max(0,lh-boss.hp);lh=boss.hp;let f=F.foc;if(F.brk>>f&1)f=F.foc=1-f;
   if(d&&!(F.brk>>f&1)){F.ph[f]=Math.max(0,F.ph[f]-d/(48000*[.24,.2][f]));if(F.ph[f]<=0)partBreak(f)}
   if(F.brk&1)for(let i=hazards.length-1;i>=0;i--){const h=hazards[i];if(h.owner===boss&&!h.fc){h.fc=1;if(Math.random()<.5)hazards.splice(i,1)}}
   partHud()},
  win(){const x=F.brk&2?1.5:1;funEnd(true,'격리 성공','SOURCE CONTAINED','g9.webp',ls(add({},[['credits',8000*x],['residualCore',12*x],['tacticalData',8*x],...(F.brk===3?[['moduleTickets',1]]:[])])),`파괴 ${(F.brk&1)+(F.brk>>1)} / 2`)},lose(){funEnd(false,'격리 실패','OPERATION FAILED','g9.webp',[],`파괴 ${(F.brk&1)+(F.brk>>1)} / 2`)}});
 fb.innerHTML=`<div class="pts">${PT.map((q,i)=>`<div data-pt="${i}"><img alt="" src="${A(q[2])}"><span><b>${q[0]}</b><em>${q[1]}</em><i><u></u></i></span></div>`).join('')}</div>`}
function partHud(){fb.querySelectorAll('[data-pt]').forEach((d,i)=>{const b=F.brk>>i&1;d.className=b?'bk1':F.foc===i?'on':'';$('u',d).style.transform=`scaleX(${F.ph[i]})`;if(b)$('em',d).textContent='파괴'})}
function partBreak(i){F.brk|=1<<i;snd('awaken');shake=16;boss.castUntil=time;boss.weakUntil=time+4;hazards.length=0;banner(PT[i][0]+' 파괴','PART BREAK','#e3ccff');
 const im=new Image();im.src=A(PT[i][2]);const s=boss.x>p.x?1:-1;for(let k=0;k<(i?1:6);k++)F.deb.push({im,x:boss.x+s*(20+k*6),y:boss.y-(i?150:120-k*14),g:boss.y+20+Math.random()*26,vx:s*(60+Math.random()*190),vy:-160-Math.random()*190,a:Math.random()*6,va:(Math.random()-.5)*13,w:i?64:78,t:time});burst(boss.x,boss.y-90,'#d9b8ff',46,330);F.slow=.55;F.hpk=p.hp}
function debris(c){for(let i=F.deb.length-1;i>=0;i--){const q=F.deb[i],a=time-q.t,dt=Math.min(.05,time-(q.l??time));q.l=time;if(a>5){F.deb.splice(i,1);continue}if(q.y<q.g||q.vy<0){q.vy+=620*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.va*dt}if(!q.im.naturalWidth)continue;c.save();c.globalAlpha=Math.min(1,(5-a)*1.2);c.translate(q.x,q.y);c.rotate(q.a);const h=q.w*q.im.naturalHeight/q.im.naturalWidth;c.drawImage(q.im,-q.w/2,-h/2,q.w,h);c.restore()}}

/* ── 4 일식 폭주 ── */
async function eclStart(){F.g=0;F.chain=0;F.bc=0;F.uses=0;await funDeploy(19,2.6);
 battle({title:'일식 폭주',need:420,gap:.085,cap:88,hpK:1.5/STAGES[19].scale,spd:1.15,con:.9,onTick(dt){let n=0;
   funDead(e=>{if(F.ecl>0){F.chain++;F.bc=Math.max(F.bc,F.chain);for(const q of enemies)if(q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<98){q.hp-=q.maxHp*.5+20;q.flash=.13}if(n++<5){try{AIU_SKILL_FX.hzHit({x:e.x,y:e.y,r:52})}catch(_){}}}else F.g=Math.min(1,F.g+1/34)});
   if(n>2)shake=Math.max(shake,5);if(F.ecl>0){F.ecl-=dt;p.hp=Math.min(p.maxHp,p.hp+dt*4);if(F.ecl<=0){F.ecl=0;document.body.classList.remove('fnEcl');if(F.chain)banner(F.chain+' 연쇄','ECLIPSE END','#d9b0ff')}}eclHud()},
  win(){funEnd(true,'구역 확보','SECTOR SECURED','g11.webp',ls(add({},[['credits',5000+F.bc*60],['parts',30+F.bc*.4],['alloy',4]])),`최고 ${F.bc} 연쇄`)},lose(){funEnd(false,'작전 실패','OPERATION FAILED','g11.webp',[],`최고 ${F.bc} 연쇄`)}});
 fb.innerHTML=`<div class="sun"><img alt="" src="${A('d_disk.webp')}"></div><div class="ebt" data-ec="1"><img alt="" src="${A('d_disk.webp')}"><i></i></div><div class="cn"></div>`}
function eclHud(){const b=$('.ebt',fb);if(!b)return;b.classList.toggle('rdy',F.g>=1&&!F.ecl);b.style.setProperty('--k',(F.ecl>0?F.ecl/8:F.g)*100+'%');const c=$('.cn',fb),t=F.ecl>0&&F.chain?F.chain+'':'';if(c.textContent!==t){c.textContent=t;c.classList.remove('po');void c.offsetWidth;c.classList.add('po')}}
function eclGo(){if(F.g<1||F.ecl>0||mode!=='play')return;F.g=0;F.ecl=8;F.chain=0;F.uses++;document.body.classList.add('fnEcl');snd('awaken');shake=14;say('일식 폭주','#d9b0ff');for(const e of enemies)if(e.hp>0&&onScreen(e)&&e.type!=='elite'&&Math.hypot(e.x-p.x,e.y-p.y)<150)e.hp-=e.maxHp*.6}

/* ── 5 숙적 ── */
const BNT=()=>[['credits',2500*F.nl],['alloy',3*F.nl],['residualCore',5*F.nl],...(F.nl>=3?[['moduleTickets',F.nl-2]]:[])];
async function nemStart(){await funDeploy(13,2.3);let e=null,at=time+3.5,end=0,out=0;const lim=30;
 battle({title:'숙적',need:9999,gap:.36,cap:34,hpK:1.5/STAGES[13].scale,spd:1.1,con:1,onTick(dt){
   if(!e&&time>at){e=addEnemy({type:'elite',angle:-.5,radius:210});if(!e)return;e.species=sectorPacks[stageIndex][0];e.nem=1;e.r=17*(1.15+.13*F.nl);e.maxHp=13000*(.8+.3*F.nl);e.hp=e.maxHp*Math.min(1,(F.wd??1)+.35);e.shield=e.maxShield=0;e.armor=0;e.speed=62+F.nl*7;e.contactScale=(e.contactScale||1)*(1.6+.4*F.nl);end=time+lim+.7;nemCut();TK.count=()=>end?Math.max(0,Math.ceil(end-time))+'초':''}
   if(!e)return;const q=$('.nmb u',fb);if(q)q.style.transform=`scaleX(${cl(e.hp/e.maxHp,0,1)})`;
   if(e.hp>0&&!out){const dx=p.x-e.x,dy=p.y-e.y,D=Math.hypot(dx,dy);if(D>190){const v=Math.min(380,(D-190)*2.4+80)*dt;e.x+=dx/D*v;e.y+=dy/D*v}
    if(time>(e.sl??at+3)){e.sl=time+Math.max(2,3.6-F.nl*.25);const a=Math.atan2(dy,dx);hazard(e.x+Math.cos(a)*70,e.y+Math.sin(a)*70,64+F.nl*5,1,14+F.nl*4)}
    if(time>end){out=time;F.nl++;F.wd=e.hp/e.maxHp;F.lost=0;burst(e.x,e.y,'#c79bff',50,300);enemies.splice(enemies.indexOf(e),1);banner('처형자 도주','LV '+(F.nl-1)+' → '+F.nl,'#ff9aa4')}}
   if(out&&time>out+1.4){out=1e9;TK.tick=null;halt();nemEnd(false,'숙적 도주')}
   if(e.hp<=0&&!out&&!F.won){F.won=1;F.bn=BNT();F.wl=F.nl;TK.nemWin=time}
   if(F.won&&time>TK.nemWin+.1){for(const x of enemies)x.hp=Math.min(x.hp,0);TK.tick=null;banner('처형자 격파','LV '+F.nl,'#ffd36b');shake=16;snd('reward');setTimeout(()=>{if(view!=='fight')return;halt();F.won=0;const l=F.bn;F.nl=1;F.wd=1;nemEnd(true,'숙적 격파',l)},1300)}},
  win(){},lose(){F.nl+=2;F.wd=e&&e.hp>0?e.hp/e.maxHp:1;nemEnd(false,'숙적에게 패배')}});TK.count=()=>''}
function nemEnd(ok,t,l){funEnd(ok,t,ok?'BOUNTY CLAIMED':'IT WILL RETURN','g6.webp',ok?ls(add({},l)):[],ok?'':`처형자 LV ${F.nl}`);if(!ok){const d=document.createElement('div');d.className='nb2';d.innerHTML=`<span>현상금</span>${ls(add({},BNT())).map(([k,v])=>`<img alt="" src="${A(k+'.webp')}"><b>${v.toLocaleString()}</b>`).join('')}`;$('.tm2',el).after(d);$('[data-fn="nem"]',el).textContent='복수'}}
function nemCut(){halt();TK.cut=1;snd('awaken');const d=document.createElement('div');d.className='nmc';d.innerHTML=`<div class="bd"><img alt="" src="${A('g6.webp')}"></div><small>LV ${F.nl}</small><b>${F.nl>1?'처형자의 귀환':'처형자'}</b>`;document.body.append(d);
 fb.innerHTML=`<div class="nmb"><b>처형자</b><em>LV ${F.nl}</em><i><u></u></i></div>`;setTimeout(()=>{d.classList.add('o');setTimeout(()=>d.remove(),260);TK.cut=0;if(mode==='deep'&&view==='fight'){mode='play';last=performance.now()}},1150)}

/* ── 엔진 연결 ── */
const i0=install;install=function(){i0();const xk=opgXKill;opgXKill=function(e){KQ.push(e);return xk(e)};const up=update,zb=drawCreatureBody;
 update=function(dt){if(F.slow>0){F.slow-=dt;const h=p.hp;up(dt*.32);if(p.hp>0)p.hp=Math.max(p.hp,h);if(F.slow<=0){F.slow=0;document.body.classList.remove('fnSlow')}}else up(dt)};
 drawCreatureBody=function(c,e){const r=zb(c,e);if(e===boss&&F.deb.length)debris(c);return r};document.body.append(fb)};
el.addEventListener('click',e=>{if(busy)return;const t=e.target.closest('[data-fn],[data-pc]');if(!t)return;try{unlockAudio()}catch(_){}
 if(t.dataset.pc){pactGo(t.dataset.pc);return}const k=t.dataset.fn;if(k==='home'){wipe(funHome);return}F.k=k;F.won=0;F.hp0=undefined;wipe({pact:pactStart,dodge:dodgeStart,part:partStart,ecl:eclStart,nem:nemStart}[k])});
fb.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-pt],[data-ec]');if(!t)return;e.preventDefault();e.stopPropagation();if(t.dataset.ec)eclGo();else{const i=+t.dataset.pt;if(!(F.brk>>i&1)){F.foc=i;snd('ui');partHud()}}});
ZV=k=>k===9&&F.brk?'9_'+F.brk:k;
setInterval(()=>{fb.hidden=hud.hidden},100);
