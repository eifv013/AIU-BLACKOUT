/* ===== 요원 전용 스킬 갈래 연출 시안 1묶음(2026-12-09, 실험실 전용) =====
   베스퍼, 레퀴엠, 저지 갈래 3개씩. 요원 전용 스킬마다 성격이 달라서 갈래도 그 요원 스킬에서 갈라져 나옴(무기 계열 갈래를 같이 쓰지 않음)
   원칙
   - 같은 요원의 기본 스킬 부품(승인된 그림)을 쓰되, 갈래의 동작(튕김 / 모아서 한 발 / 연사)이 연출의 뼈대가 되게
   - 같은 갈래라도 요원마다 생김새가 다르게(베스퍼 황혼 장막, 레퀴엠 깃털과 관통 빛줄기, 저지 금빛 벼락)
   - 선 고리, 화면 어둡게 하기 없음. 흔들림 1 이하
   - 피해는 시안 확인용(기본 스킬과 같은 크기) */
(function(){
const PAL={vesper:['#ffb08a','#c9a6ff','#ffe2c8'],requiem:['#9a4aff','#c8a0ff','#e6d6ff'],judge:['#ffcf6a','#ffe2a0','#fff2d0'],ironside:['#3fe0d0','#9ff8ff','#e0ffff'],aegis:['#7fb0ff','#cfe6ff','#ffffff'],blackbox:['#3fe0d0','#7ff8ec','#e6fffb']};
let PC=PAL.vesper,FL=0;
const AG=id=>{try{const i=AGENTS.findIndex(a=>a.id===id);if(i>=0)agentIndex=i}catch(_){}PC=PAL[id]||PC};
/* 2026-12-09 사용자: 모든 스킬 연출 효과 더. 피해가 들어가는 자리마다 공통으로 한 겹 더 쌓음: 바닥에 잠깐 남는 빛 자국, 튀어 오르는 불티, 천천히 떠오르는 빛 알갱이(요원 색). 너무 잦으면 0.05초에 한 번만 */
// (SK.list는 200개까지만 담겨서, 공통 연출은 한 개 항목으로 그림)
R.flr=(c,o,q,age)=>{const u=age/o.dur;c.save();c.translate(o.x,o.y);c.scale(1,.5);c.globalCompositeOperation='lighter';glow(c,o.c0,0,0,o.R*(.6+.5*Math.min(1,age/.15)),.35*(1-u));if(age<.3)glow(c,o.c1,0,-8,o.R*.7,.6*(1-age/.3));c.restore();c.globalCompositeOperation='lighter';
  for(const m of o.ms){const a=age-m.d;if(a<0||a>m.T)continue;const v=a/m.T,al=Math.min(1,a/.12)*(1-v);glow(c,m.c,o.x+m.x+Math.sin(a*3+m.ph)*4,o.y+m.y-m.vy*a,m.s*2.2,.5*al);glow(c,'#ffffff',o.x+m.x+Math.sin(a*3+m.ph)*4,o.y+m.y-m.vy*a,m.s*.7,.8*al)}c.globalCompositeOperation='source-over'};
const flourish=(x,y,r,dl)=>{const now=performance.now()/1000+dl;if(now-FL<.05&&r<60)return;FL=now;const R=Math.max(26,r),ms=[];for(let k=0;k<Math.min(6,2+R/25|0);k++){const an=rnd(0,TAU),rr=rnd(.2,.8)*R;ms.push({x:Math.cos(an)*rr,y:Math.sin(an)*rr*.5-6,vy:rnd(40,90),d:rnd(.05,.25),T:rnd(.6,1),s:rnd(3,5),c:k%2?PC[1]:PC[2],ph:rnd(0,6)})}
  add({k:'flr',x,y,R,c0:PC[0],c1:PC[1],ms,delay:dl,dur:1.1,t:3});kSpray(x,y-6,Math.min(14,6+R/10|0),-Math.PI/2,1.6,220+R*2,PC[2],dl,{life:.35,L:14})};
const kAH=(x,y,r,dl,dmg,col,push)=>{kAreaHit(x,y,r,dl,dmg,col,push);flourish(x,y,r,dl)};
const live=()=>enemies.filter(e=>e.hp>0);
// 튕길 다음 적: 아직 안 맞은 적 중 가장 가까운 적(범위 R)
function hops(first,n,R){const out=[first],used=new Set([first]);let cur=first;for(let i=1;i<n;i++){const nx=live().filter(e=>!used.has(e)&&Math.hypot(e.x-cur.x,e.y-cur.y)<R).sort((a,b)=>Math.hypot(a.x-cur.x,a.y-cur.y)-Math.hypot(b.x-cur.x,b.y-cur.y))[0];if(!nx)break;out.push(nx);used.add(nx);cur=nx}return out}
const fanTargets=(n,R)=>sgNear(R,n);
const F={};F._l={};const lock=(k,cd)=>{const now=performance.now()/1000;if((F._l[k]||0)>now)return false;F._l[k]=now+cd;return true};
/* ===== 2차 품질(2026-12-09): 작은 것에서 큰 것으로 겹쳐 쌓는 전용 그리기 ===== */
const sVsStreak=()=>sStreak('vspink16',255,206,236,.6),sRqStreak=()=>sStreak('rqvio16',196,150,255,.55);
// 황혼 장막: 노을빛 심(가운데) → 보랏빛 가장자리, 안개가 천천히 돌며 번지고 별빛이 깜빡임. 선, 테두리 없음
R.vsDusk=(c,o,q,age)=>{const T=o.T,R=o.R,fi=clamp(age/.35,0,1),fo=clamp((T-age)/.5,0,1),f=Math.min(ease(fi),fo);if(f<=.01)return;const g0=.85+.15*Math.sin(age*3+o.seed);
  if(!o.pf){const r=srand(o.seed*97+11);o.pf=mkPuffs(r,10,R,{d0:.15,d1:.95,r:.34});o.st=Array.from({length:o.ns||14},()=>({a:r()*TAU,d:Math.sqrt(r())*R*.85,ph:r()*6,s:2+r()*3}))}
  c.save();c.translate(o.x,o.y);c.scale(1,.62);c.globalCompositeOperation='lighter';
  c.globalCompositeOperation='source-over';snowDust(c,0,0,o.pf,clamp(age/(T*.7),0,1),1.5,0,.32*f,sRqSmoke);c.globalCompositeOperation='lighter';
  glow(c,'#6a3cc8',0,0,R*1.25*(.7+.3*fi),.28*f);glow(c,'#ff8a68',0,0,R*.8*(.6+.4*fi),.16*f*g0);glow(c,'#ffd0b4',0,0,R*.3,.1*f*g0);
  for(const t of o.st){const tw=.5+.5*Math.sin(age*7+t.ph),x=Math.cos(t.a+age*.25)*t.d,y=Math.sin(t.a+age*.25)*t.d;glow(c,'#ffffff',x,y,t.s*(.8+tw*.6),.75*f*tw);glow(c,'#ffc0e6',x,y,t.s*3,.25*f*tw)}
  c.restore();c.globalCompositeOperation='source-over'};
// 저녁별: 꼬리 달린 빛덩이가 비스듬히 내리꽂힘 → 흰 번쩍, 분홍 꽃피움, 바닥 노을빛 번짐, 불티, 먼지
R.vsMeteor=(c,o,q,age)=>{const T=o.T||.2,S=o.S||1,ang=o.ang??1.25,L=260*S,sx=o.x-Math.cos(ang)*L,sy=o.y-Math.sin(ang)*L;c.globalCompositeOperation='lighter';
  if(age<T){const u=easeIn(age/T),hx=sx+(o.x-sx)*u,hy=sy+(o.y-sy)*u,tl=Math.min(150*S,L*u+20);drawStreak(c,sVsStreak(),hx-Math.cos(ang)*tl/2,hy-Math.sin(ang)*tl/2,ang,tl/2,16*S,.9);glow(c,'#ffffff',hx,hy,9*S,1);glow(c,'#ff9fd6',hx,hy,30*S,.7);c.globalCompositeOperation='source-over';return}
  const u=age-T;if(!o.hit){o.hit=1;sparks(o.x,o.y-4,'#ffe0f0',o.big?18:9,o.big?420:300,{dir:-Math.PI/2,spread:Math.PI*1.2,life:1});for(let i=0;i<(o.big?10:4);i++)part({kind:'mote',x:o.x+rnd(-20,20)*S,y:o.y-rnd(0,10),vx:rnd(-20,20),vy:-rnd(40,120),life:rnd(.6,1.1),color:'#ffc8e8',size:rnd(1.2,2),drag:.8});o.pf=mkPuffs(srand(o.seed||7),o.big?7:4,50*S,{d0:.1,d1:1,r:.4});if(o.big){hitStopFx(36);shake=Math.max(shake,1)}}
  if(u<.12){const k=1-u/.12;glow(c,'#ffffff',o.x,o.y-6,(18+20*(1-k))*S,.8*k)}
  if(u<.5){const k=1-u/.5;glow(c,'#ff8fd0',o.x,o.y-6,(34+40*u*2)*S,.4*k);c.save();c.translate(o.x,o.y);c.scale(1,.45);glow(c,'#ffae84',0,0,(60+50*u*2)*S,.3*k);c.restore()}
  if(u<.7&&o.pf){c.globalCompositeOperation='source-over';snowDust(c,o.x,o.y,o.pf,u/.7,1,10,.4,sRqSmoke)}c.globalCompositeOperation='source-over'};
const vMeteor=(x,y,dl,K,P,big)=>{add({k:'vsMeteor',x,y,S:(big?1.5:.9)*K,big,ang:1.2+rnd(-.12,.12),seed:(Math.random()*999)|0,T:.2,delay:dl,dur:.95,t:3});kAH(x,y,(big?70:34)*K,dl+.2,(big?44:14)*P,'#e2ccff',big?14:0)};
// 레퀴엠 터짐: 흰 심 → 보랏빛 꽃피움 → 검은 보랏빛 연기 덩이가 부풀며 퍼짐(기본 스킬 레일건 착탄과 같은 결)
R.rqBloom=(c,o,q,age)=>{const r=o.r;if(!o.pf){o.pf=mkPuffs(srand(o.seed||3),o.big?8:5,r*1.5,{d0:.1,d1:1.05,r:.3,sw:.5,fy:.7});sparks(o.x,o.y-10,'#d8c0ff',o.big?14:7,o.big?420:300,{life:1});if(o.big)hitStopFx(30)}
  c.globalCompositeOperation='lighter';if(age<.12){const k=1-age/.12;glow(c,'#ffffff',o.x,o.y-10,r*(.35+.4*(1-k)),k)}if(age<.5){const k=1-easeIn(age/.5);glow(c,'#a86aff',o.x,o.y-10,r*(.8+age*1.6),.5*k)}
  c.globalCompositeOperation='source-over';snowDust(c,o.x,o.y-10,o.pf,clamp(age/o.dur,0,1),o.big?1.2:.9,12,.7,sRqSmoke);c.globalCompositeOperation='source-over'};
const rqB=(x,y,r,dl,big)=>add({k:'rqBloom',x,y,r,big,seed:(Math.random()*999)|0,delay:dl,dur:big?1.1:.8,t:3});
// 깃털 혼: 검은 깃털 하나가 보랏빛 꼬리를 끌며 휘어 날아가 꽂힘
R.rqWisp=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);if(age>o.T+.05)return;const e=o.e;if(e&&e.hp>0){o.tx=e.x;o.ty=e.y-18}const bend=o.bend,mx=(o.x+o.tx)/2-(o.ty-o.y)*bend,my=(o.y+o.ty)/2+(o.tx-o.x)*bend,
  P=t=>{const a=1-t;return [a*a*o.x+2*a*t*mx+t*t*o.tx,a*a*o.y+2*a*t*my+t*t*o.ty]},ee=1-Math.pow(1-u,2),[x,y]=P(ee),[x0,y0]=P(Math.max(0,ee-.18));c.globalCompositeOperation='lighter';
  const ang=Math.atan2(y-y0,x-x0),tl=Math.hypot(x-x0,y-y0)+6;drawStreak(c,sRqStreak(),(x+x0)/2,(y+y0)/2,ang,tl/2,10,.85);glow(c,'#9a5cff',x,y,22,.6);
  c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(ang+Math.PI/2);const L=o.sz*1.2,W=L*.78;c.globalAlpha=SK.am;c.drawImage(rqF(o.n%6),-W/2,-L/2,W,L);c.restore();c.globalAlpha=1};
const rqW=(x,y,e,dl,T,K)=>add({k:'rqWisp',x,y:y-20,tx:e.x,ty:e.y-18,e,T,sz:22*K,n:(Math.random()*6)|0,bend:rnd(-.35,.35),delay:dl,dur:T+.06,t:3});
// 저지 낙인: 맞을 때마다 표적 머리 위 금빛 낙인이 한 겹씩 짙어짐(번짐 + 짧은 십자 빛). 테두리 없음
R.jBrand=(c,o,q,age)=>{const e=o.e;if(e&&e.hp>0){o.x=e.x;o.y=e.y-(e.r||10)-30}const f=clamp((o.dur-age)/.15,0,1);let n=0;for(const t of o.hits)if(age>=t)n++;if(!n)return;
  const pulse=o.hits.some(t=>age>=t&&age<t+.12)?1.4:1,R=(10+n*7)*pulse;c.globalCompositeOperation='lighter';glow(c,'#ffb43a',o.x,o.y,R*2,.3*f);glow(c,'#ffe2a0',o.x,o.y,R*.9,.65*f);glow(c,'#ffffff',o.x,o.y,R*.3,.75*f);
  c.globalCompositeOperation='source-over'};


/* ---------- 베스퍼 황혼의 영역: 특수탄 → 황혼 장막(감속) ---------- */
const vHit=(x,y,dl,K)=>{kS('flare_01','#ffffff',x,y-6,130*K,dl,.16,{s0:30});kS('flare_01','#ffc39a',x,y-6,90*K,dl,.3,{s0:20});kSpray(x,y-6,12,0,Math.PI,360,'#ffd8c0',dl,{life:.3,L:22})};
const vDusk=(x,y,R,dl,T,seed,ns)=>add({k:'vsDusk',x,y,R,T,seed,ns,delay:dl,dur:T,t:3});
// 1 롱 나이트: 특수탄이 박힌 자리에서 황혼 장막이 크게 펼쳐져 오래 머묾 → 장막 위로 저녁별이 쉬지 않고 쏟아짐 → 마지막 큰 별 하나
F.v1=lv=>{AG('vesper');const T=2.6+.3*lv;if(!lock('v1',T+1.4))return;const K=SG_K[lv-1],P=KP(lv),t=sgNear(340,1)[0]||{x:p.x,y:p.y-170,hp:0};const a=Math.atan2(t.y-p.y,t.x-p.x),hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.25,mcol:'#ffc39a',L:130,w:3}),R=(150+12*lv)*K,tx=t.x,ty=t.y;
  vHit(tx,ty,hi,K);vDusk(tx,ty,R*.5,hi,.5,1,6);vDusk(tx,ty,R,hi+.12,T,2,18);if(t.hp>0)kDmg(t,hi,60*P,'#e2ccff',p.x,p.y,10);
  add({k:'sgField',x:tx,y:ty,r:R*.85,dur:T,delay:hi+.12,seed:3,c1:'#8a6bd8',c2:'#c9a6ff',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3});
  for(let k=0;k<6;k++)add({k:'kLater',dur:.05,delay:hi+.3+k*T/6,fn:()=>live().filter(e=>Math.hypot(e.x-tx,e.y-ty)<R).forEach(e=>{try{applySlow(e,1)}catch(_){}}),t:3});
  const n=[9,11,13,16][lv-1];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.8;vMeteor(tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.62,hi+.45+k*(T-1.2)/n,K,P,false)}
  for(let k=0;k<26;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.9;kS('circle_05',k%3?'#ffc0e6':'#c9a6ff',tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.62,rnd(4,7),hi+.2+k*(T-.4)/26,rnd(.9,1.4),{vy:-rnd(30,60),vx:rnd(-10,10),drag:.3,core:.7,a:.85,fin:.2,fout:.5})}
  vMeteor(tx,ty,hi+T-.55,K,P*1.3,true)};
// 2 더스크폴: 장막이 펼쳐졌다가 가운데로 빨려 들며 적을 끌어모음(노을빛이 한 점으로 짙어짐) → 모인 자리에 큰 저녁별이 떨어져 터짐
F.v2=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgNear(300,1)[0]||{x:p.x,y:p.y-170,hp:0};const a=Math.atan2(t.y-p.y,t.x-p.x),hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.25,mcol:'#ffc39a',L:130,w:3}),R=(140+10*lv)*K,tx=t.x,ty=t.y,C=hi+.95;
  vHit(tx,ty,hi,K);vDusk(tx,ty,R,hi+.05,.75,4,14);
  vDusk(tx,ty,R*.55,hi+.5,.55,5,6);
  for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(.7,1)*R;kS('flare_01',k%2?'#ffe2c8':'#c9a6ff',tx+Math.cos(an)*r,ty+Math.sin(an)*r*.62-6,16,hi+.35+k*.015,.6,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1,drag:0,rot:false})}
  kS('flare_01','#ffd0b0',tx,ty-6,40,hi+.4,.55,{s0:20,s1:120*K,fin:.9,fout:.1});
  add({k:'kLater',dur:.05,delay:hi+.4,fn:()=>live().filter(e=>e.type!=='boss'&&Math.hypot(e.x-tx,e.y-ty)<R*1.05).forEach(e=>{const d=Math.hypot(e.x-tx,e.y-ty);if(d>20)kHitD(e,e.x+(e.x-tx),e.y+(e.y-ty),Math.min(d-18,120),0,0,'#e2ccff')}),t:3});
  vMeteor(tx,ty,C-.2,K*1.2,P*2,true);vDusk(tx,ty,R*.7,C,1.3,9,10);kAH(tx,ty,R*.7,C,60*P,'#e2ccff',20)};
// 3 애프터글로우: 특수탄을 여러 적에게 나눠 쏴서 적마다 작은 장막이 피어남 → 장막들이 함께 두 번 크게 빛나며 안의 적을 태움 → 장막마다 작은 별이 떨어져 마무리
F.v3=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),n=[3,4,5,6][lv-1],ts=sgNear(340,n);if(!ts.length)return;const R=(62+5*lv)*K,spots=[];
  ts.forEach((e,i)=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x,e.y-8,'#e2ccff',i*.1,{s:.95,mcol:'#ffc39a',L:110,w:2.6});vHit(e.x,e.y,hi,K*.8);kDmg(e,hi,30*P,'#e2ccff',p.x,p.y,6);vDusk(e.x,e.y,R,hi+.04,2.3,10+i,9);spots.push({x:e.x,y:e.y})});
  const T0=n*.1+.6;[0,.55].forEach((dd,j)=>spots.forEach((s2,i)=>{const d=T0+dd+i*.02;kS('flare_01','#ffc39a',s2.x,s2.y-6,R*1.6,d,.38,{s0:R*.4,a:.45,fin:.25,fout:.6});if(j)kSpray(s2.x,s2.y-6,8,-Math.PI/2,Math.PI,240,'#ffd8c0',d,{life:.3,L:16});
    kAreaHit(s2.x,s2.y,R,d,(j?26:18)*P,'#e2ccff',0);add({k:'kLater',dur:.05,delay:d,fn:()=>{try{live().filter(e=>Math.hypot(e.x-s2.x,e.y-s2.y)<R).forEach(e=>applySlow(e,1))}catch(_){}},t:3})}));
  spots.forEach((s2,i)=>vMeteor(s2.x,s2.y,T0+1.05+i*.06,K*.8,P,false));add({k:'kLater',dur:.05,delay:T0+.55,fn:()=>hitStopFx(24),t:3})};

/* ---------- 레퀴엠: 깃털과 관통 빛줄기 ---------- */
// 깃털 흩날림(맞은 자리)
const feathers=(x,y,n,K,dl,ang,spread)=>{const bf=[];for(let k=0;k<n;k++){const an=(ang??-Math.PI/2)+(spread??3.2)*(k/(n-1||1)-.5)+rnd(-.2,.2),v=rnd(100,190);bf.push({x,y:y-20,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7-70,d:dl,T:rnd(1.1,1.7),sz:rnd(20,28)*K,rot:rnd(-1.7,1.7),ph:rnd(0,6)})}add({k:'rqFeather',x,y,ps:bf,dur:dl+1.8,t:3})};
// ===== 레퀴엠 3차(2026-12-09, 사용자: 밋밋함, 특히 레퀴엠) =====
// 깃털 날개: 터진 자리 양옆으로 검은 깃털이 부채처럼 한 장씩 펼쳐지며(날개) 잠깐 머묾 → 깃털이 하나씩 떨어져 나가 날아감
R.rqWing=(c,o,q,age)=>{const n=o.n,sp=o.sp;c.globalCompositeOperation='lighter';const gl=clamp(1-age/o.dur,0,1);glow(c,'#7a3ad0',o.x,o.y-30,o.R*1.1,.35*gl*Math.min(1,age/.1));c.globalCompositeOperation='source-over';
  for(let s2=-1;s2<=1;s2+=2)for(let i=0;i<n;i++){const id=(s2<0?0:n)+i,lv=o.lv?.[id];if(lv!==undefined&&age>lv)continue;const u=clamp((age-i*sp)/.14,0,1);if(u<=0)continue;
    const an=-Math.PI/2+s2*(.35+i/(n-1)*1.25),rr=o.R*(.45+.55*ease(u))*(1-.15*Math.abs(i/(n-1)-.5)),x=o.x+Math.cos(an)*rr,y=o.y-30+Math.sin(an)*rr*.8,L=o.sz*(1.1+.4*Math.sin(i/(n-1)*Math.PI)),W=L*.78;
    c.globalCompositeOperation='lighter';glow(c,'#8a4aff',x,y,L*.75,.5*u);c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(an+Math.PI/2+Math.sin(age*6+i)*.05);c.globalAlpha=u*SK.am;c.drawImage(rqF((i+(s2>0?3:0))%6),-W/2,-L/2,W,L);c.restore()}c.globalAlpha=1};
// 깃털 회오리: 검은 깃털이 원을 그리며 돌다가 끝에 가운데로 휘감겨 빨려 듦
R.rqOrbit=(c,o,q,age)=>{const T=o.T,f=clamp(age/.3,0,1);c.globalCompositeOperation='lighter';glow(c,'#5a1aa0',o.x,o.y,o.R*1.3,.3*f*clamp((T-age)/.3+.3,0,1));c.globalCompositeOperation='source-over';
  for(const s2 of o.ps){const a=age-s2.d;if(a<0)continue;const sk=clamp((age-(T-.45))/.45,0,1),rr=s2.r*(1-easeIn(sk)*.95)*(.8+.2*Math.min(1,a*3)),th=s2.a+a*s2.w*(1+sk*3),x=o.x+Math.cos(th)*rr,y=o.y-20+Math.sin(th)*rr*.55+Math.sin(a*3+s2.ph)*6,L=s2.sz,W=L*.78;
    c.globalCompositeOperation='lighter';glow(c,'#8a4aff',x,y,L*.7,.42*Math.min(1,a/.15));const tx2=o.x+Math.cos(th-.25)*rr,ty2=o.y-20+Math.sin(th-.25)*rr*.55;drawStreak(c,sRqStreak(),(x+tx2)/2,(y+ty2)/2,Math.atan2(y-ty2,x-tx2),(Math.hypot(x-tx2,y-ty2)+8)/2,7,.45*(1-sk));c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(th+Math.PI*(s2.w>0?1:0));c.globalAlpha=Math.min(1,a/.15)*(1-sk*.6)*SK.am;c.drawImage(rqF(s2.n),-W/2,-L/2,W,L);c.restore()}c.globalAlpha=1};
const rqPop=(e,dl,K,P,dmg,big)=>{rqB(e.x,e.y,(big?78:48)*K,dl,big);kS('scorch_01','#9a4aff',e.x,e.y-10,(big?180:115)*K,dl,.42,{core:.65,s0:26,follow:e,a:.85});feathers(e.x,e.y,big?10:5,K,dl);kDmg(e,dl,dmg,'#d8b0ff',e.x,e.y-40,big?16:8)};
// 4 레이븐: 관통탄이 표적을 꿰뚫음 → 표적에서 검은 깃털 날개가 양옆으로 펼쳐짐 → 날개 깃털이 하나씩 떨어져 나가 주변 적에게 휘어 날아가 꽂히며 터짐 → 꽂힌 적에서 한 번 더 번짐
F.r1=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0];if(!t)return;const F0=.3,H=F0+.05,n=[3,4,4,5][lv-1],sp=.045,W0=H+.05,Lch=W0+n*sp+.22;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:58*K,L:Math.hypot(t.x-p.x,t.y-p.y)+60,lv,pierce:[],dur:F0+1.1,t:3});rqPop(t,H,K,P,140*P,true);add({k:'kLater',dur:.05,delay:H,fn:()=>{fuShake(1);hitStopFx(40)},t:3});
  const wing={k:'rqWing',x:t.x,y:t.y,R:(70+6*lv)*K,n,sp,sz:26*K,lv:{},delay:W0,dur:Lch-W0+n*2*.05+.3,t:3};add(wing);
  const used=new Set([t]),g1=live().filter(e=>!used.has(e)&&Math.hypot(e.x-t.x,e.y-t.y)<230).sort((a1,b1)=>Math.hypot(a1.x-t.x,a1.y-t.y)-Math.hypot(b1.x-t.x,b1.y-t.y)).slice(0,n*2);g1.forEach(e=>used.add(e));
  g1.forEach((e,i)=>{const side=e.x<t.x?0:1,slot=Math.min(n-1,(i>>1));const id=side*n+slot;const d=Lch+i*.05;wing.lv[id]=d-W0;
    const an=-Math.PI/2+(side?1:-1)*(.35+slot/(n-1||1)*1.25),rr=wing.R,sx=t.x+Math.cos(an)*rr,sy=t.y-30+Math.sin(an)*rr*.8;
    rqW(sx,sy+20,e,d,.3,K*1.15);rqPop(e,d+.3,K,P,70*P,false);
    if(lv>=2){const e2=live().filter(x=>!used.has(x)&&Math.hypot(x.x-e.x,x.y-e.y)<160).sort((a1,b1)=>Math.hypot(a1.x-e.x,a1.y-e.y)-Math.hypot(b1.x-e.x,b1.y-e.y))[0];if(e2){used.add(e2);rqW(e.x,e.y,e2,d+.38,.28,K);rqPop(e2,d+.66,K*.9,P,45*P,false)}}});
  if(!g1.length)rqB(t.x,t.y,90*K,Lch,true)};
// 5 라스트 노트: 가장 센 적 하나를 오래 겨눔(검은 깃털이 표적으로 빨려 들며 표식이 짙어짐) → 굵은 한 발이 화면 끝까지 꿰뚫음 → 탄이 지나간 줄을 따라 보랏빛 폭발이 차례로 이어지고 깃털이 줄 전체에서 흩날림(마지막 음이 울려 퍼지듯)
F.r2=lv=>{AG('requiem');const K=SG_K[lv-1],P=KP(lv),t=sgNear(360,1)[0];if(!t)return;const F0=.62,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang),Lb=Math.min(1000,Math.hypot(t.x-p.x,t.y-p.y)+640);
  const line=live().filter(e=>{if(e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<640&&Math.abs(-vx*sa+vy*ca)<(34+6*lv)*K});
  const cf=[];for(let k=0;k<18;k++){const an=rnd(0,TAU),r=rnd(120,180)*K;cf.push({x:t.x+Math.cos(an)*r,y:t.y-20+Math.sin(an)*r*.7,vx:-Math.cos(an)*r*2.1,vy:-Math.sin(an)*r*1.5,d:k*.022,T:F0-k*.018,sz:rnd(18,26)*K,rot:an+1.57,ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:cf,dur:F0+.1,t:3});
  kS('circle_05','#5a1aa0',t.x,t.y,120*K,0,F0+.1,{follow:t,ground:1,sy:.5,a:.55,s0:200*K,s1:60*K,fin:.6,fout:.1});
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K:K*1.35,r:92*K,L:Lb,lv:4,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:.04+Math.hypot(e.x-t.x,e.y-t.y)/3000})),dur:F0+1.3,t:3});
  const H=F0+.05;kDmg(t,H,300*P,'#d8b0ff',p.x,p.y,30);line.forEach(e=>kDmg(e,H+Math.hypot(e.x-t.x,e.y-t.y)/3000,80*P,'#d8b0ff',p.x,p.y,16));
  feathers(t.x,t.y,16,K*1.2,H,ang,3.6);rqB(t.x,t.y,110*K,H,true);kS('scorch_01','#9a4aff',t.x,t.y-8,280*K,H,.6,{core:.7,s0:40});add({k:'kLater',dur:.05,delay:H,fn:()=>{fuShake(1);hitStopFx(60)},t:3});
  const nE=[4,5,6,7][lv-1],step=Math.min(110,(Lb-Math.hypot(t.x-p.x,t.y-p.y))/(nE+.5));for(let k=1;k<=nE;k++){const x=t.x+ca*step*k,y=t.y+sa*step*k,d=H+.12+k*.07,r=(54-k*3)*K;rqB(x,y,r,d,false);kS('flare_01','#ffffff',x,y-8,90*K,d,.14,{s0:20});kS('flare_01','#b07aff',x,y-8,160*K,d,.35,{s0:30,a:.7});kS('scorch_01','#9a4aff',x,y-8,140*K,d,.4,{core:.6,s0:24});feathers(x,y,4,K*.9,d,ang,2.4);kAH(x,y,r*.9,d,40*P,'#c8a0ff',8)}
  const bk=[];for(let k=0;k<24;k++){const u=rnd(-.15,1),x=p.x+ca*Lb*u*.98+rnd(-20,20),y=p.y+sa*Lb*u*.98+rnd(-20,20);bk.push({x,y:y-10,vx:rnd(-50,50),vy:rnd(-90,-20),d:H+.05+u*.3,T:rnd(1,1.5),sz:rnd(16,24)*K,rot:rnd(-1.5,1.5),ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:bk,dur:H+2,t:3})};
// 6 엘레지: 한 발로 표적을 꿰뚫은 뒤 검은 깃털이 쏟아지며 표적 둘레를 회오리처럼 돎(안의 적을 계속 벰) → 끝에 깃털이 가운데로 휘감겨 빨려 들어 → 크게 검게 터지며 깃털 기둥이 위로 솟음
F.r3=lv=>{AG('requiem');const T=1.8+.25*lv;if(!sgNear(460,1)[0]||!lock('r3',T+1.2))return;const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0],F0=.3,H=F0+.05,R=(110+10*lv)*K,tx=t.x,ty=t.y;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:58*K,L:Math.hypot(t.x-p.x,t.y-p.y)+60,lv,pierce:[],dur:F0+1.1,t:3});kDmg(t,H,120*P,'#d8b0ff',p.x,p.y,14);rqB(tx,ty,70*K,H,false);
  kS('smoke_08','#2a1838',tx,ty,R*2,H+.05,T,{ground:1,blend:'source-over',a:.42,s0:R*.8,spin:.25,fin:.25,fout:.4});
  const n=[22,26,30,36][lv-1],ps=[];for(let k=0;k<n;k++)ps.push({a:rnd(0,TAU),r:rnd(.35,1)*R,w:(k%2?1:-1)*rnd(1.6,2.6)*(k%3?1:-1)*-1,d:k*.03,sz:rnd(22,32)*K,n:k%6,ph:rnd(0,6)});ps.forEach(q=>q.w=Math.abs(q.w));
  add({k:'rqOrbit',x:tx,y:ty,R,T,ps,delay:H+.05,dur:T,t:3});
  const fall=[];for(let k=0;k<Math.round(n*.6);k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R;fall.push({x:tx+Math.cos(an)*rr,y:ty+Math.sin(an)*rr*.6-rnd(140,200),vx:rnd(-30,30),vy:rnd(200,260),d:H+.05+k*.05,T:rnd(.8,1.1),sz:rnd(24,32)*K,rot:rnd(-1,1),ph:rnd(0,6)})}add({k:'rqFeather',x:tx,y:ty,ps:fall,dur:H+2.4,t:3});
  const ticks=Math.round(T/.35);for(let k=0;k<ticks;k++){const d=H+.35+k*.35;kAH(tx,ty,R,d,12*P,'#c8a0ff',0);const an=rnd(0,TAU),rr=rnd(.3,.9)*R;rqB(tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.55,24*K,d,false)}
  const E=H+.05+T;rqB(tx,ty,R*.9,E,true);kS('scorch_01','#9a4aff',tx,ty-8,250*K,E,.55,{core:.65,s0:40});kAH(tx,ty,R*.85,E,70*P,'#c8a0ff',18);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(44)},t:3});
  const up=[];for(let k=0;k<20;k++)up.push({x:tx+rnd(-18,18),y:ty-10,vx:rnd(-70,70),vy:-rnd(260,420),d:E+k*.01,T:rnd(1,1.4),sz:rnd(22,30)*K,rot:rnd(-1,1),ph:rnd(0,6)});add({k:'rqFeather',x:tx,y:ty,ps:up,dur:E+1.6,t:3});
  kS('trace_05','#9a5cff',tx,ty-6,320*K,E,.5,{ang:Math.PI,anc:.06,sx:.55,a:.55,fin:.05,fout:.6,s0:120*K})};

/* ---------- 저지: 금빛 벼락 ---------- */
// 7 센텐스: 연사로 표적들에게 금빛 낙인을 하나씩 쌓음(맞을 때마다 표적 위 낙인 빛이 커짐) → 낙인 3개가 찬 적부터 차례로 판결 벼락(쌓아서 터뜨리는형)
F.j1=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),ts=sgTop(380,[2,3,3,4][lv-1]);if(!ts.length)return;const dt=.08,pts=[],cnt=new Map(),brands=new Map();let k=0,last=0;
  for(let r=0;r<3;r++)ts.forEach(e=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x+rnd(-4,4),e.y-8,'#ffe2a0',.1+k*dt,{s:.85,mcol:'#ffd27a',L:100,w:2.6});k++;const c=(cnt.get(e)||0)+1;cnt.set(e,c);
    kS('muzzle_02','#ffd27a',e.x,e.y-8,50,hi,.12,{s0:18,ang:a+Math.PI/2,anc:.85,core:.5});kDmg(e,hi,16*P,'#ffe2a0',p.x,p.y,4);
    (brands.get(e)||brands.set(e,[]).get(e)).push(hi);kSpray(e.x,e.y-(e.r||10)-30,4+c*2,-Math.PI/2,Math.PI,200,'#ffe2a0',hi,{life:.25,L:12});
    if(c===3){pts.push({e,x:e.x,y:e.y,t:hi+.12,s:1,br:50*K,big:true});kAH(e.x,e.y,(64+6*lv)*K,hi+.12,56*P,'#ffcf6a',20);last=hi+.12}});
  brands.forEach((hs,e)=>add({k:'jBrand',e,x:e.x,y:e.y,hits:hs,dur:hs[hs.length-1]+.2,t:3}));
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.1,K,lv,seed:7,dur:last+1.05,t:3})};
// 8 버딕트: 가장 센 적 하나에 선고(금빛 빛줄기가 오래 내려와 짙어지고 빛 티끌이 모임) → 아주 큰 판결 벼락 한 번 → 둘레를 따라 여진 벼락이 차례로 돎
F.j2=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),e=sgNear(320,1)[0];if(!e)return;const C=.7,pts=[];
  kS('trace_05','#ffcf6a',e.x,e.y-6,360*K,0,C+.05,{follow:e,ang:Math.PI,anc:.06,sx:.7,a:.45,fin:.5,fout:.1,s0:140*K});
  for(let k=0;k<14;k++){const an=rnd(0,TAU),r=rnd(60,110)*K;kS('circle_05','#ffe2a0',e.x+Math.cos(an)*r,e.y-10+Math.sin(an)*r*.6,rnd(7,10),k*.04,C-k*.04,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.1,drag:0,core:.6,a:.9,fout:.1})}
  pts.push({e,x:e.x,y:e.y,t:C,s:1.6,br:84*K,big:true});kAH(e.x,e.y,(90+8*lv)*K,C,150*P,'#ffcf6a',28);
  const n=[5,6,7,8][lv-1],R=(78+6*lv)*K;for(let k=0;k<n;k++){const an=k/n*TAU-Math.PI/2,x=e.x+Math.cos(an)*R,y=e.y+Math.sin(an)*R*.7,tt=C+.3+k*.07;pts.push({e:null,x,y,t:tt,s:.7,br:30*K});kAH(x,y,36*K,tt,22*P,'#ffcf6a',8)}
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.3,K,lv,seed:13,dur:C+.3+n*.07+1.05,t:3})};
// 9 둠즈데이: 가장 센 적 자리에 금빛 심판의 장이 열림(바닥이 금빛으로 달아오름) → 장 안에 금빛 벼락이 비처럼 계속 떨어짐 → 마지막 큰 판결 벼락(장판 지속형)
F.j3=lv=>{AG('judge');const T=1.6+.2*lv;if(!sgNear(300,1)[0]||!lock('j3',T+1.4))return;const K=SG_K[lv-1],P=KP(lv),e0=sgNear(300,1)[0];const R=(120+10*lv)*K,tx=e0.x,ty=e0.y,pts=[];
  kS('circle_05','#ffcf6a',tx,ty,R*2.3,0,T+.6,{ground:1,a:.32,sy:.55,s0:R*.6,fin:.25,fout:.3});kS('scorch_02','#ffb43a',tx,ty,R*1.8,.1,T+.4,{ground:1,a:.25,sy:.5,s0:R,fin:.3,fout:.3});
  for(let k=0;k<16;k++)kS('circle_05','#ffe2a0',tx+rnd(-R,R),ty+rnd(-R*.6,R*.6),rnd(6,9),rnd(0,T),.8,{vy:-rnd(30,70),drag:.5,core:.6,a:.8,fin:.2,fout:.4});
  const n=[8,10,12,15][lv-1];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.85,x=tx+Math.cos(an)*rr,y=ty+Math.sin(an)*rr*.65,tt=.3+k*(T-.4)/n;pts.push({e:null,x,y,t:tt,s:.6,br:28*K});kAH(x,y,34*K,tt,16*P,'#ffcf6a',4)}
  const FN=T+.2;pts.push({e:e0,x:tx,y:ty,t:FN,s:1.3,br:70*K,big:true});kAH(tx,ty,R*.75,FN,70*P,'#ffcf6a',24);
  for(let k=0;k<20;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R;kS('circle_05',k%2?'#ffe2a0':'#ffcf6a',tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.6,rnd(4,7),.2+k*T/20,1,{vy:-rnd(40,80),drag:.4,core:.7,a:.9,fin:.2,fout:.5})}
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.2,K,lv,seed:21,dur:FN+1.05,t:3})};

/* ===================== 2묶음(2026-12-09): 아이언사이드, 이지스, 블랙박스 ===================== */
R.kHexPanel2=(c,o,q,age)=>{const a=o.a,cx=Math.cos(a),cy=Math.sin(a),px=-cy,py=cx,rc=o.rc,W=rc*1.74,Hh=rc*1.5,f=clamp((o.dur-age)/.25,0,1),pu=clamp((age-o.T)/.16,0,1),push=o.D*(1-Math.pow(1-pu,3)),br=age-(o.T+.16);c.save();c.globalCompositeOperation='lighter';
  for(const h of o.cells){const lat=(h.col+(h.row%2?.5:0))*W,ht=(h.row-(o.rows-1)/2)*Hh,dist=Math.hypot(lat,ht),grow=clamp((age-dist/o.gv)/.12,0,1);if(grow<=0)continue;const bend=o.R-lat*lat*.004;
    let x=(o.ox??p.x)+cx*(bend+push)+px*lat,y=(o.oy??p.y)-30+(cy*(bend+push)+py*lat)*.82+ht*.9,rot=0,al=f*grow*(.6+.25*Math.sin(age*7+h.r*6));if(br>0){const v=1-Math.exp(-3*br);x+=h.vx*v/3;y+=h.vy*v/3+260*br*br;rot=h.sp*br;al*=clamp(1-br/.55,0,1)}if(al<=.01)continue;
    let rp=0;for(const t of o.hits){const dt=age-t.t;if(dt>0&&dt<.4){const d=Math.hypot(lat-t.u,ht-t.v),w=Math.abs(d-dt*260);if(w<22)rp=Math.max(rp,(1-w/22)*(1-dt/.4))}}
    const rr=rc*.86*grow,g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(${150+100*rp|0},255,250,${al*(.35+.6*rp)})`);g.addColorStop(.7,`rgba(50,210,230,${al*.5})`);g.addColorStop(1,`rgba(120,250,255,${al*.85})`);c.fillStyle=g;c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let k=0;k<6;k++){const an=Math.PI/6+k*Math.PI/3;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.92)}c.closePath();c.fill();c.restore()}
  if(br<0&&age>.1)glow(c,'#5ff0ff',(o.ox??p.x)+cx*(o.R+push),(o.oy??p.y)-30+cy*(o.R+push)*.82,o.rows*Hh*1.3,f*.3);c.restore()};

// 빛 구가 날아감(카운터 노바): 흰 심 + 청록 번짐 + 뒤로 꼬리(빛 결) + 떨어지는 알갱이
const sIsStreak=()=>sStreak('iscyan16',150,250,255,.6),sAgStreak=()=>sStreak('agblue16',190,220,255,.6);
R.isOrb=(c,o,q,age)=>{const u=clamp(age/o.T,0,1),e=u*u,x=o.x+(o.x2-o.x)*e,y=o.y+(o.y2-o.y)*e,ang=Math.atan2(o.y2-o.y,o.x2-o.x),tl=Math.min(o.L*e+20,160*o.S);if(age>o.T)return;c.globalCompositeOperation='lighter';
  drawStreak(c,sIsStreak(),x-Math.cos(ang)*tl/2,y-Math.sin(ang)*tl/2,ang,tl/2,26*o.S,.9);glow(c,'#5ff0ff',x,y,46*o.S,.8);glow(c,'#e0ffff',x,y,22*o.S,1);glow(c,'#ffffff',x,y,9*o.S,1);c.globalCompositeOperation='source-over'};
// 전격포(오버차지): 굵은 빛줄기가 뿜어져 나왔다 가늘어지며 사라짐, 빛줄기 따라 번짐
R.agBeam=(c,o,q,age)=>{const SP=o._c?sIsStreak:sAgStreak;const f=age<.08?age/.08:clamp(1-(age-.08)/(o.dur-.08),0,1);if(f<=0)return;const L=o.L,ang=o.a,mx=o.x+Math.cos(ang)*L/2,my=o.y+Math.sin(ang)*L/2*.82,an2=Math.atan2(Math.sin(ang)*.82,Math.cos(ang)),W=o.W*(.4+.6*f);c.globalCompositeOperation='lighter';
  drawStreak(c,SP(),mx,my,an2,L/2,W*2.2,.55*f);drawStreak(c,SP(),mx,my,an2,L/2,W,.95*f);drawStreak(c,SP(),mx,my,an2,L/2,W*.35,1*f);for(let k=0;k<6;k++){const u=(k+.5)/6;glow(c,o._c?'#3fe0d0':'#7fb0ff',o.x+Math.cos(ang)*L*u,o.y+Math.sin(ang)*L*u*.82,W*1.4,.3*f)}glow(c,'#ffffff',o.x,o.y,W*1.2,.8*f);c.globalCompositeOperation='source-over'};
const hexCells=(a,cols,rows)=>{const cells=[];for(let r=0;r<rows;r++)for(let ci=-cols;ci<=cols;ci++){if(r%2&&ci===cols)continue;const an=rnd(0,TAU),v=rnd(120,320);cells.push({col:ci,row:r,r:Math.random(),vx:Math.cos(a)*v*.6+Math.cos(an)*v,vy:Math.sin(a)*v*.5+Math.sin(an)*v*.6-120,sp:rnd(-9,9)})}return cells};
const hexShatter=(x,y,K,dl,n,big)=>{for(let k=0;k<n;k++){const an=rnd(0,TAU),v=rnd(160,big?460:320);kS('circle_05','#9ff8ff',x,y,rnd(8,14)*K,dl,rnd(.35,.6),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7-80,drag:2.5,core:.6,a:.85,fout:.4})}kS('flare_01','#e0ffff',x,y,(big?200:120)*K,dl,.18,{s0:30});kSpray(x,y,big?22:10,0,TAU,big?480:320,'#9ff8ff',dl,{life:.3,L:24})};
// --- 아이언사이드 철갑 반격: 청록 벌집 판 ---
// 1 하이브: 벌집 판 여섯 장이 요원을 빙 둘러 돔처럼 짜임(받아 낼 때 물결) → 돔이 한꺼번에 바깥으로 부풀며 둘레 적을 전부 밀어냄 → 판이 깨져 육각 조각이 사방으로
F.i1=lv=>{AG('ironside');const K=SG_K[lv-1],P=KP(lv),n=6,T=.6,D=(80+12*lv)*K,R0=40*K,rc=11*K;
  for(let k=0;k<n;k++){const a=k/n*TAU+.26,hs=[.28,.42].map(tt=>({t:tt,u:rnd(-2,2)*rc*1.5,v:rnd(-1,1)*rc}));add({k:'kHexPanel',a,R:R0,rc,rows:3,cells:hexCells(a,2,3),gv:260,T,D,hits:hs,dur:T+.8,t:3})}
  kS('flare_01','#5ff0ff',p.x,p.y-30,160*K,0,T,{s0:60,a:.35,fin:.5,fout:.1});
  live().filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<R0+D+50).forEach(e=>{const r=Math.hypot(e.x-p.x,e.y-p.y)||1,h=T+.12*clamp(r/(R0+D),0,1);add({k:'kPush',e,x:e.x,y:e.y,dx:(e.x-p.x)/r,dy:(e.y-p.y)/r,dist:Math.max(20,R0+D+40-r),T:.2,dur:.25,delay:h,dmg:55*P,col:'#bff8ff',t:3});kSpray(e.x,e.y-10,5,Math.atan2(e.y-p.y,e.x-p.x),.6,300,'#9ff8ff',h,{life:.2,L:20})});
  for(let k=0;k<n;k++){const a=k/n*TAU+.26;hexShatter(p.x+Math.cos(a)*(R0+D),p.y-30+Math.sin(a)*(R0+D)*.82,K,T+.18,6,false)}
  add({k:'kLater',dur:.05,delay:T+.16,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};
// 부드러운 빛 물결(테두리 선 없이 안쪽이 비고 바깥으로 번지는 띠): 헥사 레인 고리마다, 마지막 노바
R.isWave=(c,o,q,age)=>{const u=clamp(age/o.T,0,1),e=1-Math.pow(1-u,3),r=o.r0+(o.R-o.r0)*e,w=o.w*(1-u*.5),f=(1-u)*o.a;if(f<=.01)return;c.save();c.translate(o.x,o.y);c.scale(1,.6);c.globalCompositeOperation='lighter';
  const g=c.createRadialGradient(0,0,Math.max(0,r-w),0,0,r+w);g.addColorStop(0,'rgba(63,224,208,0)');g.addColorStop(.5,`rgba(95,240,255,${.5*f})`);g.addColorStop(1,'rgba(63,224,208,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r+w,0,TAU);c.fill();c.restore();c.globalCompositeOperation='source-over'};
R.isRain=(c,o,q,age)=>{c.globalCompositeOperation='lighter';for(const s2 of o.ps){const a=age-s2.d;if(a<0)continue;if(a<s2.T){const u=a/s2.T,e=u*u,x=s2.x+(s2.tx-s2.x)*e,y=s2.y+(s2.ty-s2.y)*e,ang=Math.atan2(s2.ty-s2.y,s2.tx-s2.x),tl=Math.min(70,Math.hypot(s2.tx-s2.x,s2.ty-s2.y)*e+10);drawStreak(c,sIsStreak(),x-Math.cos(ang)*tl/2,y-Math.sin(ang)*tl/2,ang,tl/2,9*o.S,.85);glow(c,'#5ff0ff',x,y,16*o.S,.7);glow(c,'#ffffff',x,y,6*o.S,1)}else{const b=a-s2.T;if(b<.45){const f=1-b/.45;if(b<.12)glow(c,'#ffffff',s2.tx,s2.ty-6,(18+40*b)*o.S,1-b/.12);c.save();c.translate(s2.tx,s2.ty);c.scale(1,.5);glow(c,'#3fe0d0',0,0,26*o.S,.45*f);c.restore()}}}c.globalCompositeOperation='source-over'};
const isWave=(x,y,r0,R,w,dl,T,a)=>add({k:'isWave',x,y,r0,R,w,T,a:a||1,delay:dl,dur:T,t:3});
// 2 헥사 레인(3차, 사용자: 제일 밋밋함): 요원 발밑에서 청록 알갱이가 솟아 머리 위 벌집 판으로 모여 짜임(판이 점점 밝아짐) → 발밑 가까운 고리부터 바깥 고리로 육각 조각이 빛 꼬리를 끌고 비처럼 내리꽂힘(고리마다 바닥에 빛 물결과 흙먼지, 꽂힌 자리마다 육각 빛 자국과 파편) → 마지막에 판이 통째로 발밑에 내려앉으며 크게 번쩍, 빛 물결이 바깥까지 한 번에 퍼져 적을 밀어내고 조각이 사방으로 튐
F.i2=lv=>{AG('ironside');const K=SG_K[lv-1],P=KP(lv),R=(86+8*lv)*K,H=170,rings=[3,4,4,5][lv-1],T=.42,ST=.17;
  for(let k=0;k<10;k++){const an=rnd(0,TAU),r=rnd(10,60)*K;kS('circle_05',k%3?'#5ff0ff':'#e0ffff',p.x+Math.cos(an)*r,p.y-10+Math.sin(an)*r*.5,rnd(5,8),k*.02,T-k*.015,{vx:rnd(-20,20),vy:-(H-20)/(T-k*.01),drag:0,core:.7,a:.9,fout:.2})}
  add({k:'kHexPanel2',ox:p.x,oy:p.y-H+30,a:Math.PI/2,R:0,rc:12*K,rows:4,cells:hexCells(Math.PI/2,3,4),gv:300,T:T+.1+rings*ST,D:0,hits:[{t:T*.6,u:0,v:0},{t:T*.9,u:0,v:0}],dur:T+.25+rings*ST,t:3});
  kS('flare_01','#5ff0ff',p.x,p.y-H,60*K,0,T,{s0:30,s1:240*K,a:.45,fin:.9,fout:.05});kS('flare_01','#5ff0ff',p.x,p.y-H,240*K,T,rings*ST+.1,{s0:200*K,a:.4,fin:.1,fout:.3});kS('circle_05','#0a2a30',p.x,p.y,R*2.4,0,T+rings*ST+.6,{ground:1,blend:'source-over',sy:.45,a:.4,s0:R*.6,fin:.3,fout:.3});
  const ps=[],rain=[];for(let r=0;r<rings;r++){const rr=(34+(R-34)*r/(rings-1||1)),n=6+r*4,d=T+r*ST;isWave(p.x,p.y,rr*.5,rr*1.05,48*K,d+.24,.5,.45);
    for(let k=0;k<n;k++){const an=k/n*TAU+r*.4+rnd(-.1,.1),tx=p.x+Math.cos(an)*rr,ty=p.y+Math.sin(an)*rr*.62,sx=p.x+rnd(-50,50)*K,sy=p.y-H+rnd(-10,20),dd=d+rnd(0,.05);
      ps.push({x:sx,y:sy,cx:(sx+tx)/2,cy:sy,e:null,tx,ty,d:dd,T:.22,r:(15-r)*K});rain.push({x:sx,y:sy,tx,ty:ty-6,d:dd,T:.22})}
    kSpray(p.x,p.y-6,10+r*3,0,TAU,200+rr,'#9ff8ff',d+.24,{life:.3,L:16});
    for(let k=0;k<4;k++){const an=k/4*TAU+r;kS('smoke_07','#3a6a70',p.x+Math.cos(an)*rr,p.y+Math.sin(an)*rr*.62,70*K,d+.26,.7,{ground:1,blend:'source-over',a:.32,vx:Math.cos(an)*70,vy:Math.sin(an)*46,s0:24})}
    kAH(p.x,p.y,rr+20*K,d+.25,22*P,'#bff8ff',10);add({k:'kLater',dur:.05,delay:d+.25,fn:()=>hitStopFx(10),t:3})}
  add({k:'kHexShot',ps,dur:T+rings*ST+.5,t:3});add({k:'isRain',ps:rain,S:K,dur:T+rings*ST+.8,t:3});
  // 마무리: 판이 발밑으로 내려앉음 → 번쩍 + 빛 물결 한 번에 바깥까지 + 밀어냄 + 조각 사방
  const B=T+rings*ST+.2;add({k:'kHexPanel2',ox:p.x,oy:p.y+20,a:Math.PI/2,R:0,rc:14*K,rows:3,cells:hexCells(Math.PI/2,2,3),gv:999,T:.18,D:0,hits:[{t:0,u:0,v:0}],delay:B-.12,dur:.7,t:3});
  kS('flare_01','#ffffff',p.x,p.y-20,260*K,B,.22,{s0:60});kS('flare_01','#5ff0ff',p.x,p.y-10,380*K,B,.4,{s0:100,a:.6});isWave(p.x,p.y,30*K,R*1.35,70*K,B,.6,.7);isWave(p.x,p.y,20*K,R*.9,50*K,B+.08,.55,.45);
  for(let k=0;k<5;k++){const an=k/5*TAU;hexShatter(p.x+Math.cos(an)*R*.95,p.y+Math.sin(an)*R*.6-10,K*.8,B+.12+k*.01,2,false)}
  live().filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<R*1.2).slice(0,14).forEach(e=>{const r=Math.hypot(e.x-p.x,e.y-p.y)||1;add({k:'kPush',e,x:e.x,y:e.y,dx:(e.x-p.x)/r,dy:(e.y-p.y)/r,dist:60,T:.2,dur:.25,delay:B+.05+.25*r/R,dmg:40*P,col:'#bff8ff',t:3})});
  add({k:'kLater',dur:.05,delay:B,fn:()=>{fuShake(1);hitStopFx(46)},t:3})};
// 3 카운터 노바(2차, 사용자: 범위가 좁음): 벌집 판으로 받아 내며 충격을 모음 → 판이 접혀 큰 빛 구가 됨 → 빛 구가 굵은 길로 앞을 쓸며 날아가고(길 위 적 모두 피해, 날아가는 동안 육각 조각을 양옆으로 흘림) → 끝에서 크게 터지며 육각 조각 여섯 갈래가 둘레 적에게 다시 날아가 꽂혀 한 번 더 터짐
F.i3=lv=>{AG('ironside');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,cx=Math.cos(a),cy=Math.sin(a),rc=13*K,T=.7,R0=46*K;
  const hs=[.2,.32,.44,.56].map(tt=>({t:tt,u:rnd(-3,3)*rc*1.5,v:rnd(-1,1)*rc}));add({k:'kHexPanel',a,R:R0,rc,rows:4,cells:hexCells(a,3,4),gv:300,T:9,D:0,hits:hs,dur:T+.05,t:3});
  const mx=p.x+cx*R0,my=p.y-30+cy*R0*.82;hs.forEach(h=>{kS('flare_01','#ffffff',mx-cy*h.u,my+cx*h.u*.82,60,h.t,.12,{s0:18});kSpray(mx-cy*h.u,my+cx*h.u*.82,6,a+Math.PI,.7,320,'#ffd9b0',h.t,{life:.22,L:20});for(let k=0;k<6;k++){const an=rnd(0,TAU),r=rnd(30,80)*K;kS('circle_05','#9ff8ff',mx+Math.cos(an)*r,my+Math.sin(an)*r*.8,7*K,h.t,.3,{vx:-Math.cos(an)*r/.3,vy:-Math.sin(an)*r*.8/.3,drag:0,core:.6})}});
  kS('flare_01','#bff8ff',mx,my,30*K,.2,T-.15,{s0:10,s1:130*K,fin:.9,fout:.05});kS('flare_01','#ffffff',mx,my,20*K,T-.2,.25,{s0:10,s1:80*K});
  const L=(300+30*lv)*K,W=(46+5*lv)*K,ex=mx+cx*L,ey=my+cy*L*.82,TF=.38;add({k:'isOrb',x:mx,y:my,x2:ex,y2:ey,T:TF,L,S:K*1.8,delay:T,dur:TF+.02,t:3});
  add({k:'agBeam',x:mx,y:my,a,L,W:W*.55,delay:T+TF*.5,dur:.5,t:3,_c:1});
  for(let k=0;k<12;k++){const u=(k+.5)/12,side=k%2?1:-1,bx=mx+cx*L*u,by=my+cy*L*u*.82;kS('circle_05','#9ff8ff',bx,by,11*K,T+TF*u*u,.5,{vx:-cy*side*rnd(120,200),vy:cx*side*rnd(90,150),drag:2.5,core:.6,a:.9,fout:.5})}
  live().filter(e=>{const vx=e.x-p.x,vy=e.y-p.y,al=vx*cx+vy*cy;return al>0&&al<L+R0&&Math.abs(-vx*cy+vy*cx)<W+(e.r||0)}).forEach(e=>{const al=(e.x-p.x)*cx+(e.y-p.y)*cy,u=clamp(al/L,0,1),h=T+TF*u*u;add({k:'kPush',e,x:e.x,y:e.y,dx:-cy*(((e.x-p.x)*-cy+(e.y-p.y)*cx)>0?1:-1)*-1,dy:cx*(((e.x-p.x)*-cy+(e.y-p.y)*cx)>0?1:-1),dist:40,T:.15,dur:.2,delay:h,dmg:70*P,col:'#bff8ff',t:3});kS('flare_01','#e0ffff',e.x,e.y-10,70,h,.12,{s0:18})});
  const B=T+TF,RB=(120+12*lv)*K;hexShatter(ex,ey,K*2,B,26,true);kS('scorch_03','#3fe0d0',ex,ey+20,RB*2.2,B,.55,{core:.6,s0:50});kAH(ex,ey+30,RB,B,90*P,'#bff8ff',40);add({k:'kLater',dur:.05,delay:B,fn:()=>{fuShake(1);hitStopFx(55)},t:3});
  const ts=live().filter(e=>Math.hypot(e.x-ex,e.y-ey-30)<RB*2.4).sort((a1,b1)=>Math.hypot(a1.x-ex,a1.y-ey)-Math.hypot(b1.x-ex,b1.y-ey)).slice(0,6),ps=[];
  for(let k=0;k<6;k++){const e=ts[k]||null,an=k/6*TAU,tx=e?e.x:ex+Math.cos(an)*RB*1.6,ty=e?e.y:ey+30+Math.sin(an)*RB;ps.push({x:ex,y:ey,cx:ex+Math.cos(an)*80,cy:ey-60,e,tx,ty,d:B+.12,T:.28,r:14*K});add({k:'kLater',dur:.05,delay:B+.4,fn:()=>{const X=e&&e.hp>0?e.x:tx,Y=e&&e.hp>0?e.y:ty;hexShatter(X,Y-10,K,0,8,false);kAH(X,Y,(50+5*lv)*K,0,40*P,'#bff8ff',14)},t:3})}
  add({k:'kHexShot',ps,dur:B+.5,t:3})};

// --- 이지스 수호 방벽: 일러스트 방패 + 푸른 번개 ---
const aegisDrop=(x,y,K,P,T1,R,h,pulses,D)=>{add({k:'kShieldArt',x,y,h,H:420,T1,pulses,dur:D,t:3});kS('flare_01','#ffffff',x,y-30,240*h/(150*K),T1,.2,{s0:50});kS('scorch_02','#9fc8ff',x,y-10,R*2,T1,.4,{core:.6,s0:50,sy:.7});kRocks(x,y,10,420,T1,{c1:'#8a90a8',c2:'#2a2e40'});kSpray(x,y-10,26,0,Math.PI,520,'#cfe6ff',T1,{life:.35,L:34});
  for(let k=0;k<10;k++){const an=k/10*TAU;kS('smoke_07','#8a90a8',x,y,R,T1+.02,.8,{ground:1,blend:'source-over',a:.4,vx:Math.cos(an)*240,vy:Math.sin(an)*190,drag:3,s0:40,ang:an})}kAH(x,y,R,T1,60*P,'#cfe6ff',60);add({k:'kLater',dur:.05,delay:T1,fn:()=>{fuShake(1);hitStopFx(40)},t:3})};
const bolt=(x1,y1,x2,y2,dl,w)=>add({k:'kStreak',x:x2,y:y2,ps:[{x:x1,y:y1,vx:(x2-x1)/.06,vy:(y2-y1)/.06,d:dl,T:.06,L:Math.hypot(x2-x1,y2-y1),k:.2,w:w||3,col:'#cfe6ff',g:0,dr:0}],dur:dl+.25,t:3});
const zap=(x,y,e,dl,P,dmg)=>{kArc(x,y-60,e.x,e.y-14,'#cfe6ff',dl,.08);kArc(x,y-60,e.x,e.y-14,'#9fd0ff',dl+.04,.08);kS('flare_01','#e6f2ff',e.x,e.y-10,70,dl,.14,{s0:20});kSpray(e.x,e.y-10,6,Math.atan2(e.y-y,e.x-x),.6,320,'#cfe6ff',dl,{life:.22,L:22});kHitD(e,x,y,18,dl,dmg,'#cfe6ff')};
const ablue='#cfe6ff',adeep='#7fb0ff';
const dustRing=(x,y,R,dl,col)=>{for(let k=0;k<14;k++){const an=k/14*TAU;kS('smoke_07',col||'#8a90a8',x+Math.cos(an)*R*.3,y+Math.sin(an)*R*.2,R*.6,dl,.9,{ground:1,blend:'source-over',a:.38,vx:Math.cos(an)*R*1.8,vy:Math.sin(an)*R*1.2,drag:3,s0:R*.2,ang:an})}};

const pillar=(x,y,dl,sc,K,P,dm)=>{for(let f=0;f<(sc>1.2?3:2);f++)kArc(x+rnd(-12,12),y-6,x+rnd(-24,24),y-(200+rnd(0,80))*sc,f%2?adeep:ablue,dl+f*.03,.12);kS('trace_05',ablue,x,y-4,260*sc*K,dl,.35,{ang:Math.PI,anc:.04,sx:.5,core:.7,fin:.03,fout:.6});kS('flare_01','#ffffff',x,y-8,120*sc,dl,.16,{s0:24});kS('scorch_02','#5a80c0',x,y,120*K*sc,dl,.6,{ground:1,sy:.5,a:.5,s0:30});kSpray(x,y-8,10,-Math.PI/2,1.2,380*sc,ablue,dl,{life:.28,L:24});if(sc>1.2){kRocks(x,y,6,320,dl,{c1:'#8a90a8',c2:'#2a2e40'});kAH(x,y,34*K*sc,dl,dm,ablue,10)}else kAreaHit(x,y,34*K*sc,dl,dm,ablue,10)};
// 4 썬더 월: 방패를 앞에 쾅 내려찍음 → 방패 앞에서부터 번개 기둥이 부채꼴로 한 줄씩 차례로 솟구치며 앞으로 밀려 나감(줄마다 더 넓게) → 마지막 줄에서 큰 번개 기둥
F.a1=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,x0=p.x+Math.cos(a)*60,y0=p.y+Math.sin(a)*48,T1=.24,rows=[3,4,4,5][lv-1];
  add({k:'kShieldArt',x:x0,y:y0,h:120*K,H:140,T1,pulses:[T1+.05],dur:T1+1.1,t:3});kS('flare_01','#ffffff',x0,y0-30,180,T1,.18,{s0:40});kRocks(x0,y0,8,360,T1,{c1:'#8a90a8',c2:'#2a2e40'});dustRing(x0,y0,90*K,T1);add({k:'kLater',dur:.05,delay:T1,fn:()=>{fuShake(1);hitStopFx(30)},t:3});
  for(let r=0;r<rows;r++){const d=T1+.08+r*.12,dist=(80+r*58)*K,n=3+Math.round(r*.6),spr=.35+r*.06;for(let k=0;k<n;k++){const an=a+(k/(n-1)-.5)*2*spr,x=x0+Math.cos(an)*dist,y=y0+Math.sin(an)*dist*.8,big=r===rows-1&&k===(n>>1);pillar(x,y,d+rnd(0,.03),big?1.5:.85,K,P,(big?60:26)*P)}}
  add({k:'kLater',dur:.05,delay:T1+.08+(rows-1)*.12,fn:()=>{fuShake(1);hitStopFx(34)},t:3})};
// 5 오버차지: 방패가 앞에 서서 번개를 빨아들이며 충전(푸른 알갱이가 몰려들고 방패가 점점 밝게 떨림) → 방패에서 굵은 전격포가 앞으로 뿜어져 줄 위를 태움(빛줄기 둘레로 번개가 휘감김) → 끝에서 번개 폭발
F.a2=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,cx=Math.cos(a),cy=Math.sin(a),x0=p.x+cx*70,y0=p.y+cy*56,C=.75,L=(420+30*lv)*K,W=(34+4*lv)*K;
  add({k:'kShieldArt',x:x0,y:y0,h:130*K,H:60,T1:.18,pulses:[.35,.5,.62,.7],dur:C+.75,t:3});
  for(let k=0;k<22;k++){const an=rnd(0,TAU),r=rnd(70,130)*K;kS('flare_01',k%2?ablue:adeep,x0+Math.cos(an)*r,y0-60*K+Math.sin(an)*r*.8,14,.15+k*.025,C-.15-k*.025,{vx:-Math.cos(an)*r/(C-.15-k*.025),vy:-Math.sin(an)*r*.8/(C-.15-k*.025),drag:0,rot:false})}
  for(let k=0;k<6;k++){const an=rnd(0,TAU);kArc(x0+Math.cos(an)*60*K,y0-60*K+Math.sin(an)*50*K,x0,y0-60*K,ablue,.25+k*.08,.08)}kS('flare_01',ablue,x0,y0-60*K,40,.2,C-.2,{s0:20,s1:140*K,fin:.9,fout:.05});
  const sx=x0+cx*30,sy=y0-60*K+cy*24,ex=sx+cx*L,ey=sy+cy*L*.82;add({k:'agBeam',x:sx,y:sy,a,L,W:W*1.2,delay:C,dur:.6,t:3});for(let k=0;k<8;k++){const u=(k+.5)/8;kS('flare_01',ablue,sx+cx*L*u,sy+cy*L*u*.82,90*K,C+k*.015,.3,{s0:30,a:.7})}
  for(let k=0;k<5;k++){const u0=k/5,u1=(k+1)/5;kArc(sx+cx*L*u0-cy*W*.6,sy+cy*L*u0*.82+cx*W*.5,sx+cx*L*u1+cy*W*.6,sy+cy*L*u1*.82-cx*W*.5,k%2?adeep:ablue,C+k*.03,.18);kArc(sx+cx*L*u0+cy*W*.6,sy+cy*L*u0*.82-cx*W*.5,sx+cx*L*u1-cy*W*.6,sy+cy*L*u1*.82+cx*W*.5,ablue,C+.1+k*.03,.16)}
  add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(48)},t:3});
  live().filter(e=>{const vx=e.x-sx,vy=e.y-(sy+60*K),al=vx*cx+vy*cy;return al>-20&&al<L&&Math.abs(-vx*cy+vy*cx)<W+(e.r||0)}).forEach(e=>{const h=C+.02;add({k:'kPush',e,x:e.x,y:e.y,dx:cx,dy:cy,dist:50,T:.2,dur:.25,delay:h,dmg:120*P,col:ablue,t:3});kS('flare_01','#e6f2ff',e.x,e.y-10,70,h,.14,{s0:20})});
  for(let k=0;k<14;k++){const u=rnd(0,1),u2=Math.min(1,u+rnd(.05,.12)),d=C+.15+rnd(0,.6);kArc(sx+cx*L*u+rnd(-14,14),sy+cy*L*u*.82+rnd(-14,14),sx+cx*L*u2+rnd(-14,14),sy+cy*L*u2*.82+rnd(-14,14),k%2?adeep:ablue,d,.08)}kS('scorch_02','#3a5a90',(sx+ex)/2,(sy+ey)/2+50*K,L*1.1,C+.05,1.2,{ground:1,blend:'source-over',ang:a,sx:2.4,sy:.35,a:.4,fin:.1,fout:.6});
  pillar(ex,ey+40,C+.12,1.6,K,P,70*P)};
// 6 매그넷: 방패가 앞에 서며 둘레 적에게 푸른 전기 끈을 걸어 방패 앞으로 끌어모음 → 모인 순간 방패를 크게 휘둘러 앞쪽으로 한꺼번에 쳐냄(번개 섬광, 쇳불꽃, 흙먼지) → 쳐낸 적들이 떨어진 자리마다 번개가 튐
F.a3=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,cx=Math.cos(a),cy=Math.sin(a),x0=p.x+cx*80,y0=p.y+cy*64,R=(200+14*lv)*K,G=.7,B=1;
  add({k:'kShieldArt',x:x0,y:y0,h:130*K,H:120,T1:.22,pulses:[.4,.55,B],dur:B+.6,t:3});kS('flare_01',adeep,x0,y0-50*K,R*1.2,.2,G,{a:.25,s0:R*.6,fin:.3,fout:.2});
  const es=live().filter(e=>e.type!=='boss'&&Math.hypot(e.x-x0,e.y-y0)<R).slice(0,[8,10,12,14][lv-1]);
  es.forEach((e,i)=>{const d=.25+i*.02,r=Math.hypot(e.x-x0,e.y-y0)||1;for(let k=0;k<3;k++)add({k:'kLater',dur:.05,delay:d+k*.14,fn:()=>{if(e.hp>0)kArc(x0,y0-50*K,e.x,e.y-14,k%2?adeep:ablue,0,.1)},t:3});add({k:'kPush',e,x:e.x,y:e.y,dx:(x0-e.x)/r,dy:(y0-e.y)/r,dist:Math.max(0,r-40*K),T:G-d,dur:G-d+.05,delay:d,noflash:1,t:3})});
  kS('flare_01','#ffffff',x0+cx*30,y0-20,220,B,.2,{s0:50});kS('trace_02',ablue,x0+cx*50,y0-20,260*K,B,.3,{ang:a,sx:1.2,core:.6,a:.85,fout:.5});kSpray(x0+cx*40,y0-20,26,a,1.2,560,ablue,B,{life:.35,L:34});kRocks(x0+cx*40,y0,10,460,B,{c1:'#8a90a8',c2:'#2a2e40'});dustRing(x0+cx*40,y0,120*K,B);for(let k=0;k<5;k++)kArc(x0+rnd(-40,40),y0-rnd(60,110)*K,x0+cx*rnd(60,140)+rnd(-30,30),y0+cy*rnd(40,110),ablue,B+k*.04,.1);
  es.forEach((e,i)=>{add({k:'kPush',e,x:e.x,y:e.y,dx:cx+rnd(-.3,.3),dy:cy+rnd(-.3,.3),dist:(170+10*lv)*K,T:.28,dur:.3,delay:B,dmg:90*P,col:ablue,t:3});add({k:'kLater',dur:.05,delay:B+.3,fn:()=>{if(e.hp>0){kS('flare_01','#e6f2ff',e.x,e.y-10,90,0,.14,{s0:20});for(let k=0;k<2;k++)kArc(e.x+rnd(-30,30),e.y-rnd(40,70),e.x,e.y-6,ablue,k*.04,.1);kHitD(e,e.x,e.y-40,0,0,25*P,ablue)}},t:3})});
  add({k:'kLater',dur:.05,delay:B,fn:()=>{fuShake(1);hitStopFx(52)},t:3})};

// --- 블랙박스 봉인 상자: 데이터 큐브 + 청록 화소 ---

// 블랙박스 공통 연출 더하기(2026-12-09 사용자: 연출 좀 더): 바닥에 청록 데이터 빛 웅덩이, 큐브 둘레를 도는 화소 띠, 닫힐 때 위로 솟는 화소 기둥과 떨어지는 화소 비
const bbPool=(x,y,R,dl,T)=>{kS('circle_05','#1fb8a8',x,y,R*2.2,dl,T,{ground:1,sy:.45,a:.35,s0:R*.5,fin:.2,fout:.3});kS('scorch_02','#0a3a38',x,y,R*1.6,dl,T,{ground:1,blend:'source-over',sy:.45,a:.4,s0:R*.5,fin:.2,fout:.3})};
const bbOrbit=(x,y,R,dl,T,n)=>{for(let k=0;k<n;k++){const an=k/n*TAU,sp=rnd(2.2,3.2),rr=R*rnd(.8,1.1);for(let j=0;j<3;j++){const tt=dl+j*(T/3),a2=an+sp*j*(T/3);kS('circle_05',k%3?'#3fe0d0':'#e6fffb',x+Math.cos(a2)*rr,y-50+Math.sin(a2)*rr*.45,6,tt,T/3+.05,{core:.7,a:.9,fin:.2,fout:.3})}}};
const bbColumn=(x,y,K,dl)=>{add({k:'kPix',x,y,col:'#3fe0d0',ps:Array.from({length:26},(_,k)=>({x:x+rnd(-18,18)*K,y:y-40,x2:x+rnd(-40,40)*K,y2:y-rnd(160,300)*K,d:dl+rnd(0,.15),T:rnd(.4,.7),z:rnd(3,6),col:k%3?'#3fe0d0':'#e6fffb'})),dur:dl+1,t:3});for(let k=0;k<10;k++){const an=rnd(0,TAU),r=rnd(30,140)*K;kS('circle_05',k%3?'#3fe0d0':'#e6fffb',x+Math.cos(an)*r,y-rnd(200,280)*K,rnd(3,5),dl+.45+rnd(0,.3),.6,{vy:rnd(220,320),drag:0,core:.8,fout:.3})}kS('trace_05','#5ff2e2',x,y-10,300*K,dl,.45,{ang:Math.PI,anc:.04,sx:.6,a:.6,core:.6,fin:.03,fout:.6})};
const cube=(x,y,S,Hh,A,H,EX,dl,dur)=>add({k:'kCube',x,y,s:S,h:Hh,A,H,EX,dur,fin:.05,fout:.22,delay:dl,seed:(Math.random()*1e5)|0,t:3});
// 7 테서랙트: 큰 큐브가 적 무리를 가둔 뒤, 큐브가 세 번 철컥철컥 작아지며 안을 짓누름(줄 때마다 화소가 튀고 피해) → 손톱만 해진 큐브가 화소로 크게 터짐
F.b1=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),t=sgNear(320,1)[0]||sgAim(),x=t.x,y=t.y,R=150*K,A=.45;
  kPixTo(Array.from({length:40},()=>{const a=rnd(0,TAU),r=rnd(60,140)*K;return [x+Math.cos(a)*r,y-64+Math.sin(a)*r*.8]}),x,y-64,0,.45,'#3fe0d0');
  sgNear(900,40).filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,10).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y)||1;if(r>14)add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.6,T:.5,dur:.55,delay:A,noflash:1,t:3})});
  const sz=[58,44,30,16].map(v=>v*K),st=[0,.55,.9,1.2];sz.forEach((S,k)=>{const d=st[k],nx=k<3?st[k+1]:1.45;cube(x,y,S,64-k*8,k?.06:A,nx-d-(k?.06:A),0,d,nx-d+.05);
    if(k){kS('flare_01','#7ff8ec',x,y-64+k*8,120*K,d,.14,{s0:30});kPixOut(x,y-64+k*8,16,160*K,d,'#3fe0d0');kAH(x,y,R*.7,d,22*P,'#7ff8ec',0);add({k:'kLater',dur:.05,delay:d,fn:()=>hitStopFx(20),t:3})}});
  bbPool(x,y,R*.8,0,1.9);bbOrbit(x,y,70*K,.4,1,8);bbColumn(x,y,K,1.45);
  const C=1.45;kS('flare_01','#ffffff',x,y-40,200,C,.2,{s0:40});kS('scorch_03','#3fe0d0',x,y-30,240*K,C,.45,{core:.6,s0:50});kPixOut(x,y-40,60,320*K,C,'#3fe0d0');kPixOut(x,y-40,30,120*K,C+.25,'#3fe0d0');kAH(x,y,R*.8,C,70*P,'#7ff8ec',26);add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(40)},t:3})};
// 8 그리드락: 화소 줄이 가까운 적들에게 동시에 뻗어 → 적마다 작은 큐브가 짜여 하나씩 가둠 → 차례로 철컥 닫히며 터짐(연쇄)
F.b2=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),ts=sgNear(300,[4,5,6,8][lv-1]);if(!ts.length)return;
  ts.forEach((e,i)=>{kPixTo(Array.from({length:10},()=>[p.x+rnd(-14,14),p.y-30+rnd(-14,14)]),e.x,e.y-20,0,.3,'#3fe0d0');const d=.3,C=.75+i*.09;
    add({k:'kCube',x:e.x,y:e.y+6,s:20*K,h:24,A:.25,H:C-d-.25,EX:.18,dur:C-d+.15,fin:.02,fout:.1,delay:d,seed:(Math.random()*1e5)|0,t:3});add({k:'kPush',e,x:e.x,y:e.y,dx:0,dy:0,dist:0,T:C-d,dur:C-d,delay:d,noflash:1,t:3});
    bbPool(e.x,e.y,30*K,d,C-d+.3);for(let j=0;j<3;j++)kPixTo(Array.from({length:6},()=>[e.x+rnd(-26,26),e.y-rnd(0,40)]),e.x,e.y-16,d+.1+j*.1,.25,'#3fe0d0');if(i>0){const o2=ts[i-1];kPixTo(Array.from({length:8},(_,k)=>[o2.x+(e.x-o2.x)*k/8,o2.y-16+(e.y-o2.y)*k/8]),e.x,e.y-16,C-.12,.12,'#e6fffb')}
    kS('flare_01','#e6fffb',e.x,e.y-16,110*K,C,.16,{s0:24});kPixOut(e.x,e.y-16,18,180*K,C,'#3fe0d0');if(i===ts.length-1)bbColumn(e.x,e.y,K*.8,C);kDmg(e,C,60*P,'#7ff8ec',e.x,e.y,0);add({k:'kLater',dur:.05,delay:C,fn:()=>hitStopFx(14),t:3})})};
// 9 오버플로: 큐브가 짜인 뒤 뚜껑이 열리며 안에 쌓인 화소가 넘쳐 흘러 사방으로 쏟아짐(바닥을 따라 청록 화소 물결이 번짐) → 물결에 닿은 적마다 화소가 튀며 피해 → 큐브가 닫히며 마지막 충격
F.b3=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),t=sgNear(300,1)[0]||sgAim(),x=t.x,y=t.y,A=.45,EXT=.9,R=(170+14*lv)*K;
  kPixTo(Array.from({length:36},()=>{const a=rnd(0,TAU),r=rnd(60,130)*K;return [x+Math.cos(a)*r,y-64+Math.sin(a)*r*.8]}),x,y-64,0,.45,'#3fe0d0');
  cube(x,y,44*K,64,A,EXT,.55,0,A+EXT+.4);
  for(let w=0;w<3;w++){const d=A+.25+w*.22;add({k:'kPix',x,y,col:'#3fe0d0',ps:Array.from({length:16},(_,k)=>{const an=k/16*TAU+w*.2,v=R*rnd(.8,1.1)/.7;return {x:x,y:y-50,x2:x+Math.cos(an)*v*.7,y2:y+Math.sin(an)*v*.7*.6,d,T:.7,z:rnd(4,7),col:k%4?'#3fe0d0':'#e6fffb'}}),dur:d+1,t:3});
    kS('circle_05','#2fd8c8',x,y,R*2*(.5+w*.25),d,.6,{ground:1,sy:.5,a:.3,s0:R*.4,fin:.2,fout:.6});kAH(x,y,R*(.5+w*.25),d+.3,22*P,'#7ff8ec',8)}
  bbPool(x,y,R*.6,0,A+EXT+.6);bbOrbit(x,y,60*K,.1,A+.3,6);add({k:'kPix',x,y,col:'#3fe0d0',ps:Array.from({length:20},(_,k)=>({x,y:y-60,x2:x+rnd(-30,30),y2:y-rnd(120,220),d:A+.2+k*.03,T:.4,z:rnd(3,6),col:k%3?'#3fe0d0':'#e6fffb'})),dur:A+1.4,t:3});
  const C=A+EXT;kS('flare_01','#ffffff',x,y-50,180,C,.2,{s0:40});bbColumn(x,y,K,C);kPixOut(x,y-50,30,200*K,C,'#3fe0d0');kAH(x,y,R*.5,C,50*P,'#7ff8ec',20);add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};
/* ===================== 3묶음(2026-12-09): 고스트, 리퍼, 오라클 =====================
   고스트 잔영 일섬: 회색 연기, 흰 잔영, 흰 칼날에 붉은 결
   리퍼 데스 사이드: 일러스트 낫, 핏빛 붉은 불꽃, 체력 낮은 적 처형
   오라클 예지 파동: 금빛 보랏빛 카드, 보랏빛 꽃피움, 위에서 내리꽂는 빛 */
PAL.ghost=['#dfe6f0','#ffffff','#ffd6dc'];PAL.reaper=['#ff2038','#ff8090','#ffd0d6'];PAL.oracle=['#b07aff','#ffe2a0','#e8d0ff'];

/* 3묶음 연출 추가(2026-12-09 사용자: 전부 연출 추가): 떠오르는 재, 빛 알갱이를 한 항목으로 그림 */
R.mote=(c,o,q,age)=>{c.globalCompositeOperation=o.add?'lighter':'source-over';for(const m of o.ms){const a=age-m.d;if(a<0||a>m.T)continue;const v=a/m.T,al=Math.min(1,a/.12)*(1-v),x=o.x+m.x+Math.sin(a*m.w+m.ph)*m.sw+m.vx*a,y=o.y+m.y-m.vy*a+m.g*a*a;if(o.add){glow(c,m.c,x,y,m.s*2.4,.45*al);glow(c,'#ffffff',x,y,m.s*.7,.7*al)}else{c.globalAlpha=al*.7;c.fillStyle=m.c;c.beginPath();c.arc(x,y,m.s,0,TAU);c.fill();c.globalAlpha=1}}c.globalCompositeOperation='source-over'};
const motes=(x,y,R,n,cols,dl,o={})=>add({k:'mote',x,y,add:o.add!==false,delay:dl,dur:(o.T||1.2)+.4,ms:Array.from({length:n},(_,k)=>{const an=rnd(0,TAU),r=Math.sqrt(Math.random())*R;return {x:Math.cos(an)*r,y:Math.sin(an)*r*.55-(o.h||6),vx:(o.vx||0)*rnd(-1,1),vy:rnd(o.v0||30,o.v1||90),g:o.g||0,d:rnd(0,o.spread||.3),T:rnd(.6,1)*(o.T||1.2),s:rnd(o.s0||2,o.s1||4),c:cols[k%cols.length],w:rnd(2,4),ph:rnd(0,6),sw:o.sw??5}}),t:3});
const gCut=(x,y,ang,len,th,col,dl)=>{const R=len*3,nd=ang+Math.PI/2;kSlashA(x-Math.cos(nd)*R,y-Math.sin(nd)*R,nd,R,th,len/R,1,col,dl,{T:.09,fo:.16,sy:1})};
const gSmoke=(x,y,n,v,dl,K)=>{for(let k=0;k<n;k++){const an=k/n*TAU+rnd(-.2,.2);kS('smoke_07','#9aa0aa',x,y,60*K,dl,.7,{ground:1,blend:'source-over',a:.45,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.75,drag:3,s0:26})}kS('smoke_03','#c8ccd4',x,y-20,80*K,dl,.5,{blend:'source-over',a:.45,s1:130*K,vy:-30})};
const gClone=(x,y,x2,y2,dl,mv,a,dur,face)=>add({k:'kClone',col:'#dfe6f0',x,y,x2,y2,m0:0,mv,dur,delay:dl,fin:.03,fout:.25,a,tint:.85,face,t:3});
// 1 크로스컷: 잔영 둘이 표적 양옆에서 동시에 파고들어 X자로 교차 → 교차점에서 큰 흰 X 베기와 붉은 결, 지나간 길의 적도 베임
F.g1=lv=>{AG('ghost');const t0=sgNear(300,1)[0],t=t0?{x:t0.x,y:t0.y,a:Math.atan2(t0.y-p.y,t0.x-p.x)}:sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,T0=.1,M=.2,X=T0+M;gSmoke(p.x,p.y,7,130,0,K);
  const pass=(b,dl)=>{const sx=t.x-Math.cos(b)*280*K,sy=t.y-Math.sin(b)*220*K,ex=t.x+Math.cos(b)*210*K,ey=t.y+Math.sin(b)*165*K,cx=Math.cos(b),cy=Math.sin(b),L=Math.hypot(ex-sx,ey-sy);
    gSmoke(sx,sy,4,90,dl,K*.7);gClone(sx,sy,ex,ey,dl,M,.85,M+.45,cx);for(let k=1;k<=2;k++){const u=k/3;gClone(sx+(ex-sx)*u,sy+(ey-sy)*u,null,null,dl+M*u,0,.25+.15*k,.4,cx)}kS('smoke_03','#8a8f98',(sx+ex)/2,(sy+ey)/2-20,L*.7,dl+M*.5,.5,{blend:'source-over',a:.3,ang:b,sx:2.2,sy:.5,s1:L*.9});
    gCut((sx+ex)/2,(sy+ey)/2-14,b,L*.6,5*K,'#ffffff',dl+M*.6);
    live().filter(e=>{const vx=e.x-sx,vy=e.y-sy,al=vx*cx+vy*cy;return al>0&&al<L&&Math.abs(-vx*cy+vy*cx)<56*K}).slice(0,14).forEach((e,i)=>{const al=((e.x-sx)*cx+(e.y-sy)*cy)/L,d=dl+M*al;if(i<7){gCut(e.x,e.y-10,b+rnd(-.5,.5),60*K,5*K,i%2?'#ff3040':'#ffffff',d);kSpray(e.x,e.y-10,5,b,.6,360,'#ffffff',d,{life:.2,L:22})}kDmg(e,d,30*P,'#ffffff',sx,sy,10)})};
  const cross=(b,dl)=>{pass(b+.85,dl);pass(b-.85,dl);const d=dl+X;gCut(t.x,t.y-10,b+.78,290*K,13*K,'#ffffff',d);gCut(t.x,t.y-10,b-.78,290*K,13*K,'#ffffff',d+.05);gCut(t.x,t.y-10,b+.78,220*K,6*K,'#ff3040',d+.03);gCut(t.x,t.y-10,b-.78,220*K,6*K,'#ff3040',d+.08);
    kS('flare_01','#ffffff',t.x,t.y-8,200*K,d+.05,.2,{s0:40,a:.8});kSpray(t.x,t.y-10,26,0,Math.PI,600,'#ffffff',d+.05,{life:.34,L:34});kSpray(t.x,t.y-10,14,0,Math.PI,460,'#ff4050',d+.08,{life:.3,L:24});gSmoke(t.x,t.y,8,240,d+.06,K*1.2);
    kAH(t.x,t.y,135*K,d+.05,60*P,'#ffffff',22);add({k:'kLater',dur:.05,delay:d+.05,fn:()=>{fuShake(1);hitStopFx(38)},t:3})};
  cross(a,0);if(lv>=3)cross(a+Math.PI/2,.32);
  const XE=X+(lv>=3?.32:0)+.05;kS('scorch_02','#1a1418',t.x,t.y,240*K,XE,1.2,{ground:1,blend:'source-over',ang:a+.78,sx:1.8,sy:.3,a:.5,fin:.05,fout:.6});kS('scorch_02','#1a1418',t.x,t.y,240*K,XE+.04,1.2,{ground:1,blend:'source-over',ang:a-.78,sx:1.8,sy:.3,a:.5,fin:.05,fout:.6});
  kS('flare_01','#ff3040',t.x,t.y-10,120*K,XE+.02,.4,{s0:30,a:.3});motes(t.x,t.y,120*K,24,['#ff4050','#ffd6dc','#ffffff'],XE,{T:1,v0:40,v1:110,sw:8});motes(t.x,t.y,90*K,14,['#5a5e66','#8a8f98'],XE+.1,{add:false,T:1.4,v0:20,v1:60,s0:2,s1:4});
  for(let k=0;k<3;k++){const an=a+Math.PI+(k-1)*.5;gClone(t.x+Math.cos(an)*40,t.y+Math.sin(an)*30,t.x+Math.cos(an)*110,t.y+Math.sin(an)*80,XE+.08,.5,.35,.6,Math.cos(an))}};
// 2 베니시: 요원 자리에 연기만 남기고 사라짐 → 적 무리 한가운데 연기를 뚫고 나타나 한 바퀴 크게 휘둘러 벰(둘레에 잔영이 차례로 남음) → 연기가 사방으로 터지며 잔영이 흩어짐
F.g2=lv=>{AG('ghost');const t=uTarget(260),K=SG_K[lv-1],P=KP(lv),R=(100+10*lv)*K,T=.3;
  gSmoke(p.x,p.y,8,150,0,K);gClone(p.x,p.y,p.x,p.y-30,0,.25,.9,.3,1);kS('flare_01','#e6eef8',p.x,p.y-24,90*K,.02,.18,{s0:30,a:.6});
  gSmoke(t.x,t.y,10,200,T-.08,K);gClone(t.x,t.y-24,t.x,t.y,T-.05,.12,.95,.9,Math.cos(sgAim().a));kS('flare_01','#ffffff',t.x,t.y-20,110*K,T,.16,{s0:30,a:.7});
  const spin=(dl,dir)=>{kSlashA(t.x,t.y-16,0,R,16*K,TAU*.95,dir,'#ffffff',dl,{T:.18,fo:.3,sy:.62});kSlashA(t.x,t.y-16,.4,R*.78,6*K,TAU*.9,dir,'#ff3040',dl+.03,{T:.18,fo:.25,sy:.62});
    for(let k=0;k<6;k++){const an=k/6*TAU*dir+.3,x=t.x+Math.cos(an)*R*.7,y=t.y+Math.sin(an)*R*.7*.62;gClone(x,y,x+Math.cos(an)*30,y+Math.sin(an)*20,dl+k*.03,.4,.4,.5,-Math.sin(an)*dir)}
    live().filter(e=>Math.hypot(e.x-t.x,(e.y-t.y)/.62)<R+(e.r||0)).slice(0,14).forEach(e=>{const an=Math.atan2(e.y-t.y,e.x-t.x),df=((an*dir)%TAU+TAU)%TAU,d=dl+.18*df/TAU;gCut(e.x,e.y-10,an+Math.PI/2+rnd(-.4,.4),52*K,4*K,'#ff3040',d+.02);kSpray(e.x,e.y-10,6,an,.5,380,'#ffffff',d,{life:.22,L:24});kDmg(e,d,45*P,'#ffffff',t.x,t.y,26)});
    kSpray(t.x,t.y-14,22,0,TAU,520,'#ffffff',dl+.1,{life:.3,L:26});add({k:'kLater',dur:.05,delay:dl+.08,fn:()=>{fuShake(1);hitStopFx(34)},t:3});flourish(t.x,t.y,R,dl+.1)};
  spin(T+.06,1);if(lv>=3)spin(T+.42,-1);const E=T+(lv>=3?.8:.45);gSmoke(t.x,t.y,10,260,E,K*1.2);kS('flare_01','#ffd6dc',t.x,t.y-14,R*1.6,E,.3,{s0:R*.4,a:.35});motes(t.x,t.y,R,22,['#8a8f98','#5a5e66'],E,{add:false,T:1.5,v0:20,v1:70,s0:2,s1:4.5});motes(t.x,t.y,R*.8,16,['#ffffff','#ffd6dc','#ff4050'],T+.1,{T:1.1,v0:40,v1:120,spread:.6});kS('circle_05','#14101a',t.x,t.y,R*2.2,T-.1,E-T+1,{ground:1,blend:'source-over',sy:.5,a:.5,s0:R*.6,fin:.2,fout:.5});for(let k=0;k<10;k++){const an=k/10*TAU,r=R*1.5,life=T-.02;kS('smoke_07','#6a6e78',t.x+Math.cos(an)*r,t.y+Math.sin(an)*r*.6,60*K,0,life+.1,{ground:1,blend:'source-over',a:.4,vx:-Math.cos(an)*r/life,vy:-Math.sin(an)*r*.6/life,drag:0,s0:40})}kSpray(t.x,t.y-16,14,0,TAU,420,'#ff4050',T+.12,{life:.4,L:20});kS('trace_05','#e6eef8',t.x,t.y,260*K,T-.04,.3,{ang:Math.PI,anc:.18,sx:.9,a:.55,fin:.03,fout:.2});kS('scorch_02','#1a1418',t.x,t.y,R*1.4,T+.1,1.4,{ground:1,blend:'source-over',sy:.45,a:.5,fin:.1,fout:.6});for(let k=0;k<8;k++){const an=k/8*TAU;gClone(t.x+Math.cos(an)*20,t.y+Math.sin(an)*14,t.x+Math.cos(an)*R*1.1,t.y+Math.sin(an)*R*.7,E,.35,.3,.45,Math.cos(an))}kSpray(t.x,t.y-20,20,Math.PI/2,1.2,160,'#ff4050',E,{life:1,L:10,g:500,stag:.2})};
// 3 레기온(핀드롭을 바꿈, 사용자: 다른 걸로): 요원 몸에서 잔영 분신이 연기를 뿜으며 하나씩 떨어져 나옴 → 분신마다 서로 다른 적에게 번개처럼 파고들어 X로 베고 붉은 피가 튐(지나간 자리에 연기 꼬리) → 모든 분신이 한꺼번에 요원에게 되돌아와 합쳐지며 둘레를 크게 한 번 벰
F.g3=lv=>{AG('ghost');const K=SG_K[lv-1],P=KP(lv),n=[4,5,6,7][lv-1],ts0=sgNear(300,n),a=sgAim(),ts=ts0.length?ts0:[{x:a.x,y:a.y,hp:0}],R=(110+10*lv)*K;
  gSmoke(p.x,p.y,8,160,0,K);kS('flare_01','#e6eef8',p.x,p.y-24,110*K,0,.2,{s0:30,a:.6});motes(p.x,p.y-20,40*K,12,['#ffffff','#ffd6dc'],0,{T:.6,v0:40,v1:110});
  const back=[];for(let k=0;k<n;k++){const e=ts[k%ts.length],an0=k/n*TAU,ox=p.x+Math.cos(an0)*44*K,oy=p.y+Math.sin(an0)*30*K,d0=.04+k*.05,d1=.3+k*.07,tx=e.x-Math.cos(an0)*10,ty=e.y-Math.sin(an0)*8;
    gClone(p.x,p.y,ox,oy,d0,.16,.75,d1-d0+.02,Math.cos(an0));kS('smoke_07','#8a8f98',ox,oy,46*K,d0+.1,.5,{ground:1,blend:'source-over',a:.4,s0:20,s1:70*K});
    gClone(ox,oy,tx,ty,d1,.1,.9,.42,Math.sign(tx-ox)||1);kS('smoke_03','#8a8f98',(ox+tx)/2,(oy+ty)/2-20,Math.hypot(tx-ox,ty-oy)*.8,d1+.05,.45,{blend:'source-over',a:.3,ang:Math.atan2(ty-oy,tx-ox),sx:2,sy:.45});
    const d=d1+.1,b=Math.atan2(ty-oy,tx-ox);gCut(e.x,e.y-12,b+.7,90*K,7*K,'#ffffff',d);gCut(e.x,e.y-12,b-.7,90*K,7*K,'#ffffff',d+.04);gCut(e.x,e.y-12,b+.7,64*K,3*K,'#ff3040',d+.02);
    kS('flare_01','#ffffff',e.x,e.y-10,100*K,d,.14,{s0:20,a:.8});kSpray(e.x,e.y-10,12,b,.7,480,'#ff4050',d,{life:.3,L:26});kSpray(e.x,e.y-10,6,b+Math.PI,.5,300,'#ffffff',d,{life:.2,L:18});kS('scorch_01','#2a0006',e.x,e.y+4,56*K,d,1,{ground:1,blend:'source-over',a:.4,sy:.5,s0:20,fout:.6});
    if(e.hp>0)kDmg(e,d,42*P,'#e6eef8',ox,oy,16);back.push([tx,ty])}
  const B=.3+n*.07+.42;back.forEach(([x,y])=>gClone(x,y,p.x,p.y,B,.16,.55,.2,Math.sign(p.x-x)||1));add({k:'kLater',dur:.05,delay:.4,fn:()=>{fuShake(1);hitStopFx(26)},t:3});
  const E=B+.16;kS('flare_01','#ffffff',p.x,p.y-24,140*K,E,.18,{s0:40,a:.8});kSlashA(p.x,p.y-16,0,R,18*K,TAU*.95,1,'#ffffff',E,{T:.16,fo:.28,sy:.62,follow:p});kSlashA(p.x,p.y-16,.5,R*.8,7*K,TAU*.9,1,'#ff3040',E+.03,{T:.16,fo:.24,sy:.62,follow:p});
  kSpray(p.x,p.y-16,24,0,TAU,560,'#ffffff',E+.06,{life:.3,L:26});gSmoke(p.x,p.y,10,260,E+.06,K*1.2);motes(p.x,p.y,R*.8,20,['#ff4050','#ffffff','#ffd6dc'],E+.06,{T:1,v0:40,v1:130});
  kAH(p.x,p.y,R,E+.08,40*P,'#ffffff',24);add({k:'kLater',dur:.05,delay:E+.08,fn:()=>{fuShake(1);hitStopFx(32)},t:3})};
// --- 리퍼 데스 사이드 ---
const sRpStreak=()=>sStreak('rpred16',255,70,90,.6);
// 붉은 혼: 적에게서 빠져나온 붉은 빛덩이가 휘어 날아와 요원에게 빨려 듦
R.rpSoul=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);if(age>o.T)return;const tx=p.x,ty=p.y-24,mx=(o.x+tx)/2+o.bx,my=Math.min(o.y,ty)-60,e=u*u,v=1-e,x=v*v*o.x+2*v*e*mx+e*e*tx,y=v*v*o.y+2*v*e*my+e*e*ty,e0=Math.max(0,e-.12),v0=1-e0,x0=v0*v0*o.x+2*v0*e0*mx+e0*e0*tx,y0=v0*v0*o.y+2*v0*e0*my+e0*e0*ty;
  c.globalCompositeOperation='lighter';const ang=Math.atan2(y-y0,x-x0),tl=Math.hypot(x-x0,y-y0)+4;drawStreak(c,sRpStreak(),(x+x0)/2,(y+y0)/2,ang,tl/2,10,.8);glow(c,'#ff2038',x,y,20,.6);glow(c,'#ffd0d6',x,y,7,.9);c.globalCompositeOperation='source-over'};
// 떨어지는 낫 날(길로틴): 일러스트 낫을 그 자리에 그림, 날 끝이 아래를 향하도록 내려찍음
R.rpBlade=(c,o,q,age)=>{const im=typeof KART!=='undefined'&&KART.scythe;if(!im)return;const u=clamp((age-o.d0)/o.T,0,1),e=u*u*u,y=o.y0+(o.y1-o.y0)*e,ph=o.p0+(o.p1-o.p0)*e,f=clamp(age/.1,0,1)*clamp((o.dur-age)/.2,0,1),s=o.L/890,base=Math.atan2(841,-286);
  const at=(yy,pp,al,tint)=>{c.save();c.translate(o.x,yy);c.rotate(pp-base);c.globalAlpha=al;c.drawImage(im,-600*s,-30*s,647*s,880*s);if(tint){c.globalCompositeOperation='lighter';c.globalAlpha=al*tint;c.drawImage(im,-600*s,-30*s,647*s,880*s)}c.restore()};
  if(u>0&&u<1)for(let k=3;k>0;k--){const e2=Math.max(0,e-k*.1);at(o.y0+(o.y1-o.y0)*e2,o.p0+(o.p1-o.p0)*e2,f*.12*(4-k),1.2)}at(y,ph,f,u>0&&u<1?.6:.2);c.save();c.globalCompositeOperation='lighter';glow(c,'#ff2040',o.x,y+o.L*.6,o.L*.3,f*.45);c.restore();c.globalAlpha=1};
// 4 블러드 문: 요원 위로 붉은 달이 떠오름 → 낫이 요원 둘레를 두 바퀴 크게 휘돌며(둘레에 붉은 불꽃이 차례로 피어남) 두 번 벰 → 달이 터지며 붉은 불티가 쏟아짐
F.k1=lv=>{AG('reaper');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),L=(118+10*lv)*K,dir=Math.cos(t.a)>=0?1:-1,a0=t.a-dir*1.2,T0=.18,S=.7,mx=p.x,my=p.y-170*K;
  kS('flare_01','#ff2038',mx,my,220*K,0,T0+S+.35,{s0:60,a:.7,fin:.4,fout:.2});kS('circle_05','#ff4050',mx,my,90*K,.05,T0+S+.3,{s0:30,a:.8,core:.7,fin:.4,fout:.2});kS('flare_01','#ffd0d6',mx,my,80*K,.05,T0+S+.25,{s0:20,a:.8,fin:.4,fout:.2});kSpray(mx,my,10,Math.PI/2,1.2,80,'#ff6070',.2,{life:.9,L:14,g:200});kS('circle_05','#3a0008',p.x,p.y,L*2.4,0,T0+S+.6,{ground:1,blend:'source-over',sy:.5,a:.45,s0:L,fin:.3,fout:.4});
  add({k:'kScytheArt',L,a0,a1:a0+dir*TAU*2,T:S,d0:T0,dur:T0+S+.2,t:3});
  for(let r=0;r<2;r++){const d=T0+r*S/2;for(let q=0;q<3;q++){const mid=a0+dir*(q+.5)*TAU/3,dq=d+S/2*q/3;kSlashA(p.x,p.y-20,mid,L*1.04,24*K,2.1,dir,'#4a000c',dq,{T:S/6,fo:.24,sy:.86,follow:p});kSlashA(p.x,p.y-20,mid,L*.92,12*K,2.1,dir,'#ff2038',dq,{T:S/6,fo:.2,sy:.86,follow:p})}
    for(let i=0;i<8;i++){const an=a0+dir*TAU*i/8,dl=d+S/2*i/8,x=p.x+Math.cos(an)*L*.95,y=p.y-20+Math.sin(an)*L*.82;kS('flame_01','#ff2038',x,y,44*K,dl,.45,{anc:.9,core:.45,vy:-40});kSpray(x,y,3,an+dir*Math.PI/2,.6,340,'#ff6070',dl,{life:.22,L:18})}
    const hd=d+S/4;add({k:'kLater',dur:.05,delay:hd,fn:()=>{live().filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<L+(e.r||0)+8).slice(0,16).forEach(e=>{const low=e.maxHp>0&&e.hp<=e.maxHp*.35;kDmg(e,0,(low?60:38)*P,'#ff3048',p.x,p.y,20);kSpray(e.x,e.y-10,6,Math.atan2(e.y-p.y,e.x-p.x),.6,420,'#ff3048',0,{life:.24,L:26});if(low)kS('flame_01','#ff2038',e.x,e.y-14,64*K,0,.5,{anc:.9,core:.5,vy:-70})});fuShake(1);hitStopFx(30)},t:3});flourish(p.x,p.y,L,hd)}
  const E=T0+S+.08;kS('flare_01','#ffffff',mx,my,150*K,E,.18,{s0:40});kSpray(mx,my,26,Math.PI/2,1.4,300,'#ff4050',E,{life:.9,L:22,g:500});kSpray(mx,my,16,0,TAU,380,'#ffd0d6',E,{life:.4,L:20});motes(mx,my,60*K,14,['#ff2038','#ff8090'],.1,{T:T0+S+.2,v0:-60,v1:-20,g:40,sw:3});motes(p.x,p.y,L,24,['#ff2038','#ffd0d6','#ff8090'],T0+.1,{T:1.2,v0:40,v1:120,spread:S});kS('circle_05','#5a0010',p.x,p.y,L*2,T0,S+.6,{ground:1,blend:'source-over',sy:.5,a:.35,s0:L,fin:.3,fout:.4});kSpray(mx,my,30,Math.PI/2,1,140,'#ff2038',E+.05,{life:1.2,L:10,g:600,stag:.3});for(let q=0;q<4;q++){const an=a0+dir*q*TAU/4;kS('scorch_02','#2a0006',p.x+Math.cos(an)*L*.6,p.y+Math.sin(an)*L*.45,L*.9,T0+S*.5,1.2,{ground:1,blend:'source-over',ang:an,sx:1.8,sy:.3,a:.45,fin:.1,fout:.6})}kS('trace_05','#ff2038',p.x,p.y,300*K,E-.06,.3,{ang:Math.PI,anc:.18,sx:1,a:.5,fin:.05,fout:.2});kS('flare_01','#ff2038',p.x,p.y-20,L*1.5,E,.4,{s0:L*.5,a:.4});kRocks(p.x,p.y,8,300,E,{c1:'#6a3a40',c2:'#2a0a10'})};
// 5 하베스트: 둘레 적 머리 위에 붉은 혼불이 켜짐 → 체력이 낮은 적부터 차례로 낫 그림자가 나타나 벰(처형은 크게) → 빠져나온 붉은 혼이 휘어 날아와 요원에게 빨려 듦
F.k2=lv=>{AG('reaper');const K=SG_K[lv-1],P=KP(lv),n=[4,5,6,8][lv-1],ts=sgNear(300,n).sort((a,b)=>a.hp/(a.maxHp||1)-b.hp/(b.maxHp||1));if(!ts.length)return;
  kS('flare_01','#ff2038',p.x,p.y-24,120*K,0,.25,{s0:30,a:.6});
  ts.forEach((e,k)=>{const d=.35+k*.09,low=e.maxHp>0&&e.hp<=e.maxHp*.35,an=Math.atan2(e.y-p.y,e.x-p.x),dir=k%2?1:-1;
    kS('flame_01','#ff2038',e.x,e.y-46,30*K,.04+k*.03,d-.04-k*.03+.05,{anc:.9,core:.5,vy:-8,fin:.3});kS('flare_01','#ff4050',e.x,e.y-46,40*K,.04+k*.03,d-k*.03,{s0:10,a:.4,fin:.4});
    kSlashA(e.x,e.y-14,an,(low?78:58)*K,(low?18:12)*K,2.4,dir,'#4a000c',d,{T:.1,fo:.3,sy:.86});kSlashA(e.x,e.y-14,an,(low?70:52)*K,(low?10:7)*K,2.4,dir,'#ff2038',d,{T:.1,fo:.25,sy:.86});kSlashA(e.x,e.y-14,an,(low?52:40)*K,3*K,2.2,dir,'#ffb0bc',d+.02,{T:.1,fo:.2,sy:.86});
    kSpray(e.x,e.y-12,low?16:9,an,.6,low?520:400,'#ff3048',d+.04,{life:.3,L:30});kS('flare_01','#ffd0d6',e.x,e.y-12,low?120:70,d+.04,.14,{s0:20});if(low){kS('flame_01','#ff2038',e.x,e.y-14,80*K,d+.06,.6,{anc:.9,core:.5,vy:-80});kS('scorch_01','#2a0006',e.x,e.y,70*K,d+.06,1,{ground:1,blend:'source-over',a:.5,sy:.5,s0:30,fout:.6})}
    kDmg(e,d+.04,(low?130:60)*P,'#ff3048',p.x,p.y,low?24:12);add({k:'rpSoul',x:e.x,y:e.y-20,bx:rnd(-60,60),T:.42,delay:d+.12,dur:.44,t:3});flourish(e.x,e.y,30,d+.04)});
  const E=.35+n*.09+.5;kS('flare_01','#ff2038',p.x,p.y-24,150*K,E,.3,{s0:40,a:.55});kS('flare_01','#ffd0d6',p.x,p.y-24,60*K,E,.2,{s0:20,a:.8});kSpray(p.x,p.y-24,12,-Math.PI/2,1.4,240,'#ff8090',E,{life:.4,L:16});add({k:'kLater',dur:.05,delay:.35+.04,fn:()=>{fuShake(1);hitStopFx(26)},t:3});ts.forEach((e,k)=>{kS('circle_05','#5a0010',e.x,e.y,70*K,.04+k*.03,.35+k*.09+.3,{ground:1,blend:'source-over',sy:.5,a:.4,s0:20,fin:.3,fout:.3})});motes(p.x,p.y,40*K,18,['#ff2038','#ffd0d6'],E,{T:.9,v0:60,v1:140});kS('circle_05','#ff2038',p.x,p.y,90*K,E,.5,{ground:1,sy:.5,a:.35,s0:30});ts.forEach((e,k)=>{const d=.35+k*.09+.04;kS('smoke_07','#3a0a12',e.x,e.y-6,70*K,d,.8,{blend:'source-over',a:.45,s0:20,s1:110*K,vy:-30});kSpray(e.x,e.y-30,10,Math.PI/2,1.1,120,'#ff2038',d,{life:.8,L:8,g:600});motes(e.x,e.y,30*K,6,['#ff2038','#ff8090'],d,{T:.8,v0:50,v1:120})})};
// 갈라지는 바닥(2026-12-10 사용자: 어비스 갈라지는 선이 안 보임): 가운데서 바깥으로 들쭉날쭉한 균열이 자라 나가고 곁가지가 갈라짐. 검은 틈 위에 붉게 타오르는 빛
R0.rpCrack=(c,o,q,age)=>{const g=clamp(age/o.T,0,1),f=clamp((o.dur-age)/.4,0,1);if(f<=0)return;const pul=.75+.25*Math.sin(age*14);c.save();c.lineCap='round';c.lineJoin='round';
  for(const cr of o.cs){const n=Math.max(1,Math.ceil(cr.pts.length*g));const path=()=>{c.beginPath();c.moveTo(o.x+cr.pts[0][0],o.y+cr.pts[0][1]);for(let i=1;i<n;i++)c.lineTo(o.x+cr.pts[i][0],o.y+cr.pts[i][1])};
    c.globalCompositeOperation='source-over';c.globalAlpha=.55*f;c.strokeStyle='#0a0004';c.lineWidth=cr.w*1.6;path();c.stroke();
    c.globalCompositeOperation='lighter';c.globalAlpha=.14*f*pul*(o.gm||1);c.strokeStyle=o.c1||'#c01028';c.lineWidth=cr.w*2.4;path();c.stroke();c.globalAlpha=.38*f*pul*(o.gm||1);c.strokeStyle=o.c2||'#a00c22';c.lineWidth=cr.w*.55;path();c.stroke()}
  c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const mkCracks=(R,n)=>{const cs=[];for(let k=0;k<n;k++){let an=k/n*TAU+rnd(-.25,.25),x=0,y=0;const pts=[[0,0]],steps=8,len=R*rnd(.75,1.05);for(let i=0;i<steps;i++){an+=rnd(-.7,.7);x+=Math.cos(an)*len/steps;y+=Math.sin(an)*len/steps*.55;pts.push([x,y]);if(i===3&&Math.random()<.8){let bx=x,by=y,ba=an+(Math.random()<.5?.9:-.9);const bp=[[bx,by]];for(let j=0;j<3;j++){ba+=rnd(-.4,.4);bx+=Math.cos(ba)*len/steps*.8;by+=Math.sin(ba)*len/steps*.8*.55;bp.push([bx,by])}cs.push({pts:bp,w:1.3})}}cs.push({pts,w:2.2})}return cs};
// 6 어비스(길로틴을 바꿈, 사용자: 다른 걸로): 표적 바닥이 붉게 갈라지며 어둠의 구덩이가 열림 → 붉은 혼과 연기가 소용돌이치며 빨려 들고 둘레 적도 끌려 들어가며 깎임 → 구덩이에서 핏빛 불기둥이 솟구쳐 터지고 붉은 불티가 쏟아짐
F.k3=lv=>{AG('reaper');const K=SG_K[lv-1],P=KP(lv),t=uTarget(260),R=(120+10*lv)*K,O=.15,E=.95;
  kS('scorch_02','#2a0006',t.x,t.y,R*1.7,0,E+1,{ground:1,blend:'source-over',sy:.5,a:.65,s0:30,fin:.2,fout:.5});/* 2026-12-10 사용자: 어둠 구덩이 색이 보이게, 범위 넓게 → 바깥에 넓은 핏빛 번짐, 가운데 검붉은 구덩이, 안쪽에서 붉게 타오르는 빛 */kS('circle_05','#ff2038',t.x,t.y,R*3.2,O-.05,E-O+.4,{ground:1,sy:.5,a:.55,s0:R,fin:.3,fout:.35});kS('circle_05','#5a0010',t.x,t.y,R*2.6,O,E-O+.35,{ground:1,blend:'source-over',sy:.5,a:.8,s0:R*.6,fin:.3,fout:.3});kS('circle_05','#14000a',t.x,t.y,R*1.7,O+.05,E-O+.3,{ground:1,blend:'source-over',sy:.5,a:.9,s0:20,fin:.3,fout:.3});kS('circle_05','#ff3050',t.x,t.y,R*1.1,O+.15,E-O+.1,{ground:1,sy:.5,a:.5,s0:20,fin:.5,fout:.2});kS('flare_01','#8a0018',t.x,t.y-6,R*.8,O+.1,E-O,{s0:20,a:.5,fin:.6,fout:.1});
  add({k:'rpCrack',x:t.x,y:t.y,cs:mkCracks(R*1.15,lv>=3?8:7),T:O+.25,dur:E+.9,t:3});
  for(let k=0;k<30;k++){const an=k/30*TAU,r=R*rnd(1,1.5),dl=O+(k%10)*.05,life=E-dl,sw=1.6;kS('flare_01',k%3?'#ff2038':'#ffd0d6',t.x+Math.cos(an)*r,t.y+Math.sin(an)*r*.55-10,24,dl,life,{vx:-Math.cos(an+sw*.35)*r/life,vy:-Math.sin(an+sw*.35)*r*.55/life,drag:0,a:.8})}
  for(let k=0;k<8;k++){const an=k/8*TAU,r=R*1.3,life=E-O;kS('smoke_07','#3a0a12',t.x+Math.cos(an)*r,t.y+Math.sin(an)*r*.55,70*K,O,life,{ground:1,blend:'source-over',a:.45,vx:-Math.cos(an+.5)*r/life,vy:-Math.sin(an+.5)*r*.55/life,drag:0,s0:50})}
  live().filter(e=>Math.hypot(e.x-t.x,(e.y-t.y)/.6)<R*1.4).slice(0,16).forEach(e=>{const dx=t.x-e.x,dy=t.y-e.y,dd=Math.hypot(dx,dy)||1;add({k:'kPush',e,dx:dx/dd,dy:dy/dd/.82,dist:Math.max(0,dd-24*K),T:E-O-.1,delay:O,dur:E-O,noflash:1,t:3});for(let i=0;i<3;i++)kDmg(e,O+.2+i*.22,16*P,'#ff3048',t.x,t.y,0)});
  // 분출
  kS('trace_05','#ff2038',t.x,t.y,380*K,E,.5,{ang:Math.PI,anc:.18,sx:2.4,a:.6,fin:.03,fout:.3});kS('trace_05','#ffd0d6',t.x,t.y,340*K,E+.02,.4,{ang:Math.PI,anc:.18,sx:1,core:.5,a:.7,fin:.03,fout:.25});
  for(let k=0;k<7;k++){const an=k/7*TAU;kS('flame_01','#ff2038',t.x+Math.cos(an)*R*.35,t.y+Math.sin(an)*R*.2,(90+rnd(0,40))*K,E+k*.02,.7,{anc:.9,core:.5,vy:-140})}
  kS('flare_01','#ffffff',t.x,t.y-20,120*K,E,.14,{s0:40,a:.6});kS('flare_01','#ff2038',t.x,t.y-30,230*K,E,.45,{s0:60,a:.4});kSpray(t.x,t.y-40,30,-Math.PI/2,.9,620,'#ff4050',E,{life:1,L:16,g:700});kSpray(t.x,t.y-10,18,0,Math.PI,460,'#ffd0d6',E,{life:.35,L:26});
  kRocks(t.x,t.y,12,420,E,{c1:'#6a3a40',c2:'#2a0a10'});kS('smoke_07','#3a1a1e',t.x,t.y,160*K,E+.05,1,{ground:1,blend:'source-over',a:.5,s0:60,s1:R*2.2});motes(t.x,t.y,R*.7,26,['#ff2038','#ff8090','#ffd0d6'],E+.05,{T:1.3,v0:60,v1:160,spread:.4});
  kAH(t.x,t.y,R,E,95*P,'#ff3048',30);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(44);live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R&&e.maxHp>0&&e.hp<=e.maxHp*.35).slice(0,6).forEach(e=>{kDmg(e,.05,60*P,'#ff3048',t.x,t.y,10);kS('flame_01','#ff2038',e.x,e.y-14,70*K,.05,.6,{anc:.9,core:.5,vy:-90})})},t:3});flourish(t.x,t.y,R,E+.1)};
// --- 오라클 예지 파동: 카드 ---
// 예언 카드: 금빛에서 보랏빛으로 물든 카드(테두리 없음). m='orb' 요원 둘레를 돌다 바깥으로 날아감, m='big' 표적 위에서 커지며 빙글 돌다 뒤집힘
R.orCard=(c,o,q,age)=>{const f=clamp(age/.1,0,1)*clamp((o.dur-age)/.15,0,1);if(f<=.01)return;let x,y,rot=0,fx=1,sc=o.s,pl=0;
  if(o.m==='orb'){const tt=Math.min(age,o.T),an=o.a0+tt*o.w,r=o.r*Math.min(1,age/.25),px=p.x+Math.cos(an)*r,py=p.y-30+Math.sin(an)*r*.55;x=px;y=py;rot=an*.6;if(age>o.T){if(o.rx==null){o.rx=px;o.ry=py}const u=clamp((age-o.T)/.22,0,1),e=1-(1-u)*(1-u);x=o.rx+(o.tx-o.rx)*e;y=o.ry+(o.ty-o.ry)*e;rot+=u*6}}
  else{const g=clamp(age/.3,0,1),ee=1-(1-g)**3;x=o.x;y=o.y-Math.sin(age*3)*4;sc=o.s*(.3+.7*ee);const ft=age<o.T?age*age*o.w:o.T*o.T*o.w;fx=Math.cos(ft);rot=Math.sin(age*2)*.08;pl=age>o.T?Math.max(0,1-(age-o.T)/.35):0}
  const w=16*sc,h=26*sc,ww=Math.max(.06,Math.abs(fx))*w;c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';glow(c,'#b07aff',0,0,h*(1.1+pl*2),f*(.3+pl*.7));
  const back=fx<0,g2=c.createLinearGradient(0,-h/2,0,h/2);if(back){g2.addColorStop(0,`rgba(120,70,220,${.75*f})`);g2.addColorStop(.5,`rgba(60,30,140,${.6*f})`);g2.addColorStop(1,`rgba(120,70,220,${.75*f})`)}else{g2.addColorStop(0,`rgba(255,226,150,${.75*f})`);g2.addColorStop(.5,`rgba(170,110,255,${.5*f})`);g2.addColorStop(1,`rgba(255,226,150,${.75*f})`)}
  c.fillStyle=g2;c.fillRect(-ww/2,-h/2,ww,h);glow(c,back?'#d8b8ff':'#fff2d0',0,0,h*.3*Math.abs(fx),f*.8);glow(c,'#ffffff',0,0,h*.1*Math.abs(fx),f);c.restore();c.globalCompositeOperation='source-over'};
// 별빛 씨앗: 적 머리 위에 작은 보랏빛 빛이 켜져 점점 커지며 맥동(별 모양 아님)
R.orMote=(c,o,q,age)=>{const e=o.e;if(e&&e.hp>0){o.x=e.x;o.y=e.y-(e.r||10)-26}const f=clamp(age/.15,0,1)*clamp((o.dur-age)/.08,0,1),g=Math.min(1,age/o.dur),pu=1+.25*Math.sin(age*18);c.globalCompositeOperation='lighter';glow(c,'#b07aff',o.x,o.y,(20+34*g)*pu,.5*f);glow(c,'#e8d0ff',o.x,o.y,(8+12*g)*pu,.85*f);glow(c,'#ffffff',o.x,o.y,4+4*g,f);c.globalCompositeOperation='source-over'};
const oBloom=(x,y,s,dl)=>{kS('flare_01','#ffffff',x,y-6,90*s,dl,.14,{s0:20});kS('flare_01','#b07aff',x,y-6,170*s,dl,.42,{s0:30,a:.5});kS('scorch_02','#b07aff',x,y-6,110*s,dl,.35,{core:.5,s0:20,a:.6});kSpray(x,y-6,10,0,Math.PI,340*s,'#e8d0ff',dl,{life:.32,L:22})};
// 7 포춘 휠: 카드가 요원 둘레에 펼쳐져 빠르게 돌며 닿는 적을 벰(카드 뒤로 보랏빛 잔광) → 카드가 바깥으로 흩날려 날아가 적 자리에서 꽃피듯 터짐
F.o1=lv=>{AG('oracle');const K=SG_K[lv-1],P=KP(lv),n=[5,6,7,8][lv-1],R=(104+8*lv)*K,T=1.05,w=8.4;
  for(let k=0;k<n;k++){const a0=k/n*TAU,tg=sgNear(360,n)[k],an=a0+T*w,tx=tg?tg.x:p.x+Math.cos(an)*R*2.2,ty=tg?tg.y-14:p.y+Math.sin(an)*R*1.3;add({k:'orCard',m:'orb',a0,w,r:R,T,tx,ty,s:1.25*K,dur:T+.24,t:3});
    oBloom(tx,ty+14,K,T+.22);if(tg)kDmg(tg,T+.22,40*P,'#e0c8ff',p.x,p.y,16)}
  for(let i=0;i<5;i++){const d=.2+i*.2;add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>{const dd=Math.hypot(e.x-p.x,(e.y-p.y)/.55);return dd<R+24+(e.r||0)&&dd>R-40}).slice(0,14).forEach(e=>{kDmg(e,0,16*P,'#e0c8ff',p.x,p.y,6);kS('flare_01','#e8d0ff',e.x,e.y-10,46,0,.12,{s0:10})})},t:3})}
  kS('circle_05','#5a2aa0',p.x,p.y,R*2.4,0,T+.3,{ground:1,sy:.5,a:.3,s0:R,fin:.2,fout:.3});add({k:'kLater',dur:.05,delay:T+.22,fn:()=>{fuShake(1);hitStopFx(24)},t:3});flourish(p.x,p.y,R,T+.2);motes(p.x,p.y-20,R,26,['#b07aff','#ffe2a0','#e8d0ff'],.1,{T:1,v0:10,v1:50,spread:T-.2,sw:10});kS('flare_01','#b07aff',p.x,p.y-30,90*K,0,T,{s0:40,a:.35,fin:.3,fout:.3});for(let k=0;k<n;k++){const tg=sgNear(360,n)[k];if(tg)kSpray(tg.x,tg.y-10,10,0,TAU,300,'#ffe2a0',T+.22,{life:.5,L:14,g:300})};motes(p.x,p.y-20,R*1.1,30,['#b07aff','#e8d0ff'],.15,{T:.8,v0:-10,v1:20,spread:T-.3,sw:18});for(let k=0;k<n;k++){const tg=sgNear(360,n)[k];if(tg){kS('circle_05','#3a1a6a',tg.x,tg.y,70*K,T+.22,.8,{ground:1,blend:'source-over',sy:.5,a:.4,s0:20,fout:.5});motes(tg.x,tg.y,30*K,6,['#ffe2a0','#e8d0ff'],T+.24,{T:.8,v0:40,v1:110})}}kS('flare_01','#ffe2a0',p.x,p.y-30,60*K,.05,T-.05,{s0:30,a:.5,fin:.3,fout:.3})};
// 8 컨스텔레이션: 둘레 적 머리 위마다 작은 보랏빛이 켜짐 → 차례로 빠르게 번쩍이며 연쇄로 터짐 → 마지막에 위에서 빛줄기가 한꺼번에 내리꽂혀 다시 터짐
F.o2=lv=>{AG('oracle');const K=SG_K[lv-1],P=KP(lv),n=[5,6,8,10][lv-1],ts=sgNear(320,n);if(!ts.length)return;const C=.5,st=[];
  kS('flare_01','#b07aff',p.x,p.y-30,90*K,0,.3,{s0:20,a:.5});kSpray(p.x,p.y-30,12,-Math.PI/2,1.2,300,'#e8d0ff',0,{life:.3,L:18});
  ts.forEach((e,k)=>{const d=C+k*.07;add({k:'orMote',e,x:e.x,y:e.y-36,delay:k*.04,dur:d-k*.04,t:3});add({k:'kLater',dur:.05,delay:d,fn:()=>{if(e.hp>0){oBloom(e.x,e.y-20,K,0);kDmg(e,0,32*P,'#e0c8ff',e.x,e.y-40,8)}},t:3})});
  const E=C+ts.length*.07+.2;ts.forEach((e,k)=>{const d=E+k*.03;st.push({x:e.x+50,y:e.y-260,vx:-250,vy:1250,d,T:.2,L:130,k:.12,w:6,col:'#e0c0ff',g:0,dr:0});add({k:'kLater',dur:.05,delay:d+.2,fn:()=>{if(e.hp>0){oBloom(e.x,e.y,K*1.2,0);kDmg(e,0,30*P,'#e0c8ff',e.x,e.y-60,10)}},t:3})});
  add({k:'kStreak',x:p.x,y:p.y,ps:st,dur:E+ts.length*.03+.3,t:3});add({k:'kLater',dur:.05,delay:E+.2,fn:()=>{fuShake(1);hitStopFx(28)},t:3});const fly=[];ts.forEach((e,k)=>{const d=C+k*.07,dx=e.x-p.x,dy=e.y-36-(p.y-30);fly.push({x:p.x,y:p.y-30,vx:dx/.3,vy:dy/.3,d:k*.04,T:.3,L:40,k:.1,w:3,col:'#d8b8ff',g:0,dr:0});kS('circle_05','#3a1a6a',e.x,e.y,60*K,k*.04,d-k*.04+.3,{ground:1,blend:'source-over',sy:.5,a:.35,s0:20,fin:.4,fout:.3})});add({k:'kStreak',x:p.x,y:p.y,ps:fly,dur:.4+ts.length*.04,t:3});motes(p.x,p.y,140*K,20,['#e8d0ff','#ffe2a0'],E+.2,{T:1,v0:30,v1:90,spread:.4});ts.forEach((e,k)=>{const d=E+k*.03+.2;kS('circle_05','#3a1a6a',e.x,e.y,70*K,d,.9,{ground:1,blend:'source-over',sy:.5,a:.45,s0:20,fout:.6});motes(e.x,e.y,30*K,7,['#e8d0ff','#ffe2a0','#b07aff'],d,{T:.9,v0:40,v1:120});kSpray(e.x,e.y-20,8,0,TAU,260,'#ffe2a0',C+k*.07,{life:.3,L:14})})};
// 9 디스티니: 표적 위에 큰 예언 카드 한 장이 떠올라 빙글빙글 돌며 커짐(둘레로 빛 알갱이가 빨려 듦) → 카드가 앞면으로 뒤집히는 순간 위에서 굵은 빛 기둥이 내리꽂힘 → 카드가 금빛 조각으로 흩어지며 큰 폭발
F.o3=lv=>{AG('oracle');const K=SG_K[lv-1],P=KP(lv),t0=sgNear(240,1)[0],t=t0?{x:t0.x,y:t0.y}:uTarget(200),R=(110+10*lv)*K,T=.85,cy=t.y-120*K;
  add({k:'orCard',m:'big',x:t.x,y:cy,s:3.4*K,T,w:22,dur:T+.4,t:3});kS('circle_05','#5a2aa0',t.x,t.y,R*2.2,0,T+.7,{ground:1,sy:.5,a:.35,s0:R*.5,fin:.3,fout:.3});
  for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(90,150)*K,dl=.1+k*.035,life=T-dl;kS('flare_01',k%2?'#e8d0ff':'#ffe2a0',t.x+Math.cos(an)*r,cy+Math.sin(an)*r*.7,12,dl,life,{vx:-Math.cos(an)*r/life,vy:-Math.sin(an)*r*.7/life,drag:0,a:.8})}
  kS('trace_05','#e8d0ff',t.x,t.y,420*K,T,.42,{ang:Math.PI,anc:.18,sx:1.2,core:.5,a:.7,fin:.03,fout:.25});kS('trace_05','#b07aff',t.x,t.y,460*K,T+.02,.5,{ang:Math.PI,anc:.18,sx:2.2,a:.45,fin:.03,fout:.3});
  kS('flare_01','#fff2d0',t.x,cy,140*K,T,.18,{s0:30,a:.7});kSpray(t.x,cy,24,0,TAU,420,'#ffe2a0',T,{life:.5,L:22,g:300});
  kS('flare_01','#ffffff',t.x,t.y-6,130*K,T+.1,.16,{s0:40,a:.7});kS('scorch_02','#b07aff',t.x,t.y-6,200*K,T+.1,.5,{core:.5,s0:50,a:.7});kSpray(t.x,t.y-6,26,0,Math.PI,480,'#e8d0ff',T+.1,{life:.4,L:32});
  for(let k=0;k<5;k++){const an=k/5*TAU+rnd(-.3,.3);oBloom(t.x+Math.cos(an)*R*.65,t.y+Math.sin(an)*R*.5,K,T+.3+k*.06)}
  kAH(t.x,t.y,R,T+.1,90*P,'#e0c8ff',24);kAH(t.x,t.y,R*.7,T+.4,30*P,'#e0c8ff',0);add({k:'kLater',dur:.05,delay:T+.1,fn:()=>{fuShake(1);hitStopFx(44);live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R).slice(0,8).forEach(e=>{e.markUntil=Math.max(e.markUntil||0,time+2)})},t:3});motes(t.x,cy,90*K,20,['#ffe2a0','#e8d0ff'],.1,{T:T-.1,v0:-20,v1:20,sw:14,spread:.3});motes(t.x,t.y,R,30,['#b07aff','#e8d0ff','#ffe2a0'],T+.15,{T:1.4,v0:30,v1:100,spread:.5});kS('circle_05','#3a1a6a',t.x,t.y,R*2,T+.1,1.4,{ground:1,blend:'source-over',sy:.5,a:.4,s0:R,fin:.1,fout:.6});kSpray(t.x,cy,18,Math.PI/2,1.4,200,'#ffe2a0',T,{life:1,L:10,g:500});for(let k=0;k<4;k++){add({k:'orCard',m:'big',x:t.x+Math.cos(k/4*TAU)*90*K,y:cy+20*K+Math.sin(k/4*TAU)*36*K,s:1.2*K,T:T-.15+k*.03,w:30,dur:T+.05,t:3})}motes(t.x,t.y,R*.5,22,['#ffe2a0','#e8d0ff','#ffffff'],T+.1,{T:.9,v0:120,v1:260,spread:.3,sw:4});kRocks(t.x,t.y,10,360,T+.1,{c1:'#5a4a7a',c2:'#1a1030'});kS('smoke_07','#3a2a5a',t.x,t.y,160*K,T+.12,.9,{ground:1,blend:'source-over',a:.5,s0:40,s1:R*2})};

/* ===================== 4묶음(2026-12-10): 이클립스, 볼트, 팬텀 =====================
   이클립스 월식 구체: 일러스트 검은 태양(KART.sun), 주황 코로나, 검은 연기
   볼트 폭주 전격: 금빛 번개, 과충전, 노란 전기
   팬텀 환영 타격: 보랏빛 마술사, 흰 장갑, 실크햇, 비둘기, 꽃가루 */
PAL.eclipse=['#ff7a1a','#ffb060','#ffe2b0'];PAL.bolt=['#ffd84a','#fff6c8','#ffe066'];PAL.phantom=['#b07aff','#f3a6ff','#ffffff'];
// 움직이는 검은 태양: kSunArt를 경로를 따라 옮기며 그림
R.ecSunMove=(c,o,q,age)=>{const u=clamp((age-(o.m0||0))/o.mv,0,1),e=o.ease?u*u*(3-2*u):u;o.x=o.x0+(o.x1-o.x0)*e;o.y=o.y0+(o.y1-o.y0)*e-(o.hop||0)*Math.abs(Math.sin(u*Math.PI*(o.hops||1)));R.kSunArt(c,o,q,age)};
const eFire=(x,y,s,dl,K)=>{kS('flame_02','#ff7a1a',x,y,70*s*K,dl,.5,{anc:.9,core:.5,vy:-80});kS('flare_01','#ffb060',x,y-8,90*s*K,dl,.25,{s0:20,a:.5});kSpray(x,y-6,6,-Math.PI/2,1.2,320,'#ffb060',dl,{life:.3,L:16})};
/* 2026-12-10 사용자: 이클립스 터지는 연기가 부자연스러움 → 검은 얼룩 한 장 대신 옅고 따뜻한 회색 연기 몇 덩이가 흩어지며 천천히 피어오름 */
/* 2026-12-10 사용자: 연기 그림이 너무 이상함 → 연기, 불기둥을 그림 조각(스프라이트) 대신 부드러운 둥근 번짐으로 직접 그림. 뜨거울 땐 주황으로 빛나다 식으며 회색 연기로 바뀌고 커지며 흩어짐 */
R.ePuff=(c,o,q,age)=>{for(const b of o.ps){const a=age-b.d;if(a<0||a>b.T)continue;const u=a/b.T,e=1-Math.pow(1-u,2.2),x=o.x+b.x+b.vx*e*b.T*.6+Math.sin(a*2+b.ph)*3,y=o.y+b.y+b.vy*e*b.T*.6,r=b.r0+(b.r1-b.r0)*e,heat=clamp(1-u/b.hot,0,1),al=Math.min(1,a/.12)*Math.pow(1-u,1.6);
    /* 2차(사용자: 아직 부자연스러움): 공 하나 대신 작은 덩이 여럿이 뭉친 꽃양배추 모양, 위는 밝고 아래는 어둡게 음영, 덩이마다 천천히 굴러 모양이 바뀜, 가장자리 아주 옅게 */
    if(heat>0){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y+r*.15,0,x,y+r*.15,r*.9);g.addColorStop(0,`rgba(${b.g1||'255,200,120'},${.4*heat*al})`);g.addColorStop(.5,`rgba(${b.g2||'255,110,30'},${.22*heat*al})`);g.addColorStop(1,`rgba(${b.g2||'255,80,0'},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y+r*.15,r*.9,0,TAU);c.fill()}
    c.globalCompositeOperation='source-over';const sa=b.sa*al*(1-heat*.75);if(sa<.01)continue;for(let k=0;k<3;k++){const an=b.ph+k*2.1+a*(k%2?.6:-.5),d=r*(k?.42:0),bx=x+Math.cos(an)*d,by=y+Math.sin(an)*d*.7,br=r*(k?.55+.1*Math.sin(b.ph+k):.7);const g2=c.createRadialGradient(bx-br*.3,by-br*.35,br*.05,bx,by,br);g2.addColorStop(0,`rgba(${b.hc||'120,104,96'},${sa*.9})`);g2.addColorStop(.45,`rgba(${b.sc},${sa*.7})`);g2.addColorStop(.8,`rgba(${b.sc},${sa*.25})`);g2.addColorStop(1,`rgba(${b.sc},0)`);c.fillStyle=g2;c.beginPath();c.arc(bx,by,br,0,TAU);c.fill()}}c.globalCompositeOperation='source-over'};
const ePlume=(x,y,s,dl,K,o={})=>{const n=o.n||7,ps=[];for(let k=0;k<n;k++)ps.push({x:rnd(-10,10)*s,y:-6,vx:rnd(-18,18),vy:-(o.v||150)*rnd(.7,1.2)*s,d:dl+k*.035,T:rnd(.7,1)*(o.T||1),r0:(10+k*1.5)*s*K,r1:(34+k*4)*s*K,hot:o.hot??.45,sa:.2,sc:k%2?'58,50,48':'66,56,52',hc:'118,104,98',ph:rnd(0,6)});add({k:'ePuff',x,y,ps,dur:dl+n*.035+(o.T||1)+.1,t:3})};
const eSmoke=(x,y,s,dl,K)=>{const ps=[];for(let k=0;k<6;k++){const an=rnd(0,TAU),r=rnd(4,22)*s;ps.push({x:Math.cos(an)*r,y:-6+Math.sin(an)*r*.5,vx:Math.cos(an)*rnd(10,30),vy:-rnd(30,60),d:dl+k*.03,T:rnd(1,1.4),r0:14*s*K,r1:rnd(40,58)*s*K,hot:.25,sa:.18,sc:k%2?'58,50,48':'68,58,54',hc:'120,106,100',ph:rnd(0,6)})}add({k:'ePuff',x,y,ps,dur:dl+1.7,t:3})};
const eBoom=(x,y,s,dl,K)=>{kS('flare_01','#ffe2b0',x,y-8,110*s*K,dl,.16,{s0:30,a:.7});kS('scorch_02','#ff7a1a',x,y-6,150*s*K,dl,.4,{core:.5,s0:30,a:.8});eSmoke(x,y,s,dl+.05,K);motes(x,y-6,30*K,6,['#ffb060','#ffe2b0'],dl,{T:1,v0:-60,v1:10,g:70,sw:6,spread:.2})};
// 1 코로나 블룸(3차, 사용자: 이걸로는 안 됨 다시): 요원 머리 위 검은 태양이 낮게 내려와 코로나가 부풀어 오름 → 태양이 숨을 내쉬듯 오므라들며 바닥을 따라 불길의 물결이 사방으로 번져 나감(불꽃이 바깥으로 차례로 일어섰다 사그라짐) → 물결 끝에서 불티가 피어오르고 검은 연기가 깔림
F.e1=lv=>{AG('eclipse');const K=SG_K[lv-1],P=KP(lv),R=(100+8*lv)*K,S=.42,W=.38,sy=p.y-60*K;
  add({k:'kSunArt',x:p.x,y:sy,r:24*K,shrink:S-.08,dur:S+.06,t:3});kSpray(p.x,sy,18,0,TAU,-130,'#ffb060',0,{life:.4,L:18,stag:.3,dr:0});kS('flare_01','#ff7a1a',p.x,sy,110*K,0,S,{s0:40,a:.45,fin:.5});
  kS('flare_01','#ffe2b0',p.x,p.y-20,120*K,S,.16,{s0:30,a:.6});kS('circle_05','#ff6a10',p.x,p.y,R*2.4,S,W+.8,{ground:1,sy:.5,a:.4,s0:R*.3,fin:.15,fout:.5});
  const rings=4;for(let r=0;r<rings;r++){const u=(r+1)/rings,rr=R*u,n=8+r*4,d=S+W*u*.9;const ps=[];for(let k=0;k<n;k++){const an=k/n*TAU+r*.3+rnd(-.1,.1);ps.push({x:Math.cos(an)*rr,y:Math.sin(an)*rr*.55,vx:Math.cos(an)*30,vy:-rnd(40,70),d:d+rnd(0,.05),T:rnd(.55,.75),r0:(12+8*(1-u))*K,r1:(26+12*(1-u))*K,hot:.6,sa:.22,sc:'80,64,54',ph:rnd(0,6)})}add({k:'ePuff',x:p.x,y:p.y,ps,dur:d+1,t:3})
    kS('scorch_02','#2a1208',p.x,p.y,rr*2.1,d,1.2,{ground:1,blend:'source-over',sy:.5,a:.18,s0:rr*1.6,fin:.05,fout:.6})}
  for(let k=0;k<5;k++){const an=k/5*TAU+.3;eSmoke(p.x+Math.cos(an)*R*.85,p.y+Math.sin(an)*R*.47,.7,S+W,K)}
  motes(p.x,p.y,R,26,['#ff7a1a','#ffb060','#ffe2b0'],S+W*.6,{T:1.2,v0:40,v1:110,spread:.4});
  live().filter(e=>Math.hypot(e.x-p.x,(e.y-p.y)/.55)<R+(e.r||0)).slice(0,16).forEach(e=>{const u=Math.hypot(e.x-p.x,(e.y-p.y)/.55)/R,d=S+W*clamp(u,0,1)*.9;kDmg(e,d,55*P,'#ffb060',p.x,p.y,14);kS('flare_01','#ffb060',e.x,e.y-14,50*K,d,.14,{s0:20,a:.6})});
  add({k:'kLater',dur:.05,delay:S,fn:()=>{fuShake(1);hitStopFx(22)},t:3})};
// 2 선스팟(솔라 플레어를 바꿈): 적들 발밑에 검은 흑점이 차례로 번지고 가장자리가 주황으로 달아오름 → 잠깐 고요 → 흑점마다 주황 불기둥이 솟구쳐 터지고 검은 연기와 불티가 피어오름
R0.ecSpot=(c,o,q,age)=>{const g=clamp((age-o.d0)/.25,0,1),f=clamp((o.dur-age)/.35,0,1);if(age<o.d0||f<=0)return;const r=o.r*(1-Math.pow(1-g,3)),pul=.8+.2*Math.sin(age*16);c.save();c.translate(o.x,o.y);c.scale(1,.5);c.globalAlpha=.85*f;const gr=c.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(.65,'rgba(20,4,0,.9)');gr.addColorStop(1,'rgba(20,4,0,0)');c.fillStyle=gr;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=f*pul;const g2=c.createRadialGradient(0,0,r*.55,0,0,r*1.15);g2.addColorStop(0,'rgba(255,90,0,0)');g2.addColorStop(.6,'rgba(255,110,20,.45)');g2.addColorStop(1,'rgba(255,110,20,0)');c.fillStyle=g2;c.beginPath();c.arc(0,0,r*1.15,0,TAU);c.fill();c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
F.e2=lv=>{AG('eclipse');const K=SG_K[lv-1],P=KP(lv),n=[4,5,6,7][lv-1],ts0=sgNear(300,n),a=sgAim(),ts=ts0.length?ts0:[{x:a.x,y:a.y,hp:0}],B=.75;
  kS('flare_01','#ff7a1a',p.x,p.y-30,90*K,0,.3,{s0:30,a:.5});kSpray(p.x,p.y-30,12,0,TAU,-120,'#ffb060',0,{life:.35,L:14,stag:.2,dr:0});
  ts.forEach((e,k)=>{const x=e.x,y=e.y,d0=.05+k*.06,r=46*K,d=B+k*.06;add({k:'ecSpot',x,y,r,d0,dur:d+.9,t:3});
    kS('trace_05','#ff8a2a',x,y,230*K,d,.4,{ang:Math.PI,anc:.18,sx:1.3,a:.6,core:.4,fin:.04,fout:.3});ePlume(x,y,1,d,K,{n:5,v:170,T:.9});
    kS('flare_01','#ffe2b0',x,y-20,90*K,d,.16,{s0:30,a:.6});eSmoke(x,y-20,.8,d+.08,K);motes(x,y-20,30*K,6,['#ffb060','#ffe2b0'],d,{T:1,v0:-60,v1:10,g:70,sw:6,spread:.2});
    if(e.hp>0)kDmg(e,d,70*P,'#ffb060',x,y+20,0);kAreaHit(x,y,40*K,d,25*P,'#ffb060',8)});
  motes(ts[0].x,ts[0].y,140*K,20,['#ff7a1a','#ffb060'],B,{T:1.2,v0:50,v1:130,spread:n*.06});add({k:'kLater',dur:.05,delay:B,fn:()=>{fuShake(1);hitStopFx(26)},t:3});ts.forEach((e,k)=>{const x=e.x,y=e.y,d0=.05+k*.06,d=B+k*.06;motes(x,y,30*K,8,['#ff7a1a','#ffb060'],d0+.1,{T:d-d0,v0:20,v1:60,sw:4});kS('flare_01','#ff6a10',x,y-10,60*K,d0+.2,d-d0-.2,{s0:20,a:.25,fin:.6,fout:.1});kS('flare_01','#ff7a1a',x,y-60*K,120*K,d+.12,.4,{s0:30,a:.35});motes(x,y-120*K,30*K,6,['#ffb060','#ffe2b0'],d+.3,{T:1,v0:-60,v1:10,g:70,sw:6,spread:.2});0})};
// 3 선 오빗(블랙 선을 바꿈): 요원 둘레에 작은 검은 태양 셋이 떠올라 코로나를 두르고 빙글빙글 공전하며 닿는 적을 태움(지나간 자리 불티) → 셋이 표적 위로 날아가 하나로 합쳐지며 커졌다가 주황으로 크게 터짐
R.ecOrbit=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);for(let k=0;k<o.n;k++){const an=o.a0+k/o.n*TAU+age*o.w;let x,y;if(age<o.T){x=p.x+Math.cos(an)*o.R;y=p.y-20+Math.sin(an)*o.R*.6}else{const v=clamp((age-o.T)/o.M,0,1),e=v*v*(3-2*v),a1=o.a0+k/o.n*TAU+o.T*o.w,sx=p.x+Math.cos(a1)*o.R,sy=p.y-20+Math.sin(a1)*o.R*.6;x=sx+(o.tx-sx)*e;y=sy+(o.ty-sy)*e-Math.sin(v*Math.PI)*60}
    o.x=x;o.y=y;c.save();c.globalCompositeOperation='lighter';for(let j=1;j<=6;j++){const ta=age-j*.025;let tx2,ty2;if(ta<0)break;if(ta<o.T){const a2=o.a0+k/o.n*TAU+ta*o.w;tx2=p.x+Math.cos(a2)*o.R;ty2=p.y-20+Math.sin(a2)*o.R*.6}else{const v=clamp((ta-o.T)/o.M,0,1),e2=v*v*(3-2*v),a1=o.a0+k/o.n*TAU+o.T*o.w,sx=p.x+Math.cos(a1)*o.R,sy=p.y-20+Math.sin(a1)*o.R*.6;tx2=sx+(o.tx-sx)*e2;ty2=sy+(o.ty-sy)*e2-Math.sin(v*Math.PI)*60}glow(c,j<3?'#ffb060':'#ff5a00',tx2,ty2,o.r*(1.6-j*.18),.35*(1-j/7))}c.restore();R.kSunArt(c,{x,y,r:o.r*(age>o.T?1+.4*clamp((age-o.T)/o.M,0,1):1),shrink:99,dur:o.dur},q,age)}};
F.e3=lv=>{AG('eclipse');const K=SG_K[lv-1],P=KP(lv),n=3,Ro=(78+6*lv)*K,T=1.1,M=.4,w=6.2,t=uTarget(240),a0=rnd(0,TAU),r=15*K;
  add({k:'ecOrbit',n,a0,R:Ro,T,M,w,tx:t.x,ty:t.y-60*K,r,dur:T+M+.02,t:3});kS('circle_05','#ff6a10',p.x,p.y,Ro*2.4,0,T,{ground:1,sy:.5,a:.3,s0:Ro,fin:.2,fout:.3,follow:p});
  for(let i=0;i<6;i++){const d=.15+i*.16;add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>{const dd=Math.hypot(e.x-p.x,(e.y-p.y)/.6);return dd<Ro+22*K&&dd>Ro-30*K}).slice(0,10).forEach(e=>{kDmg(e,0,14*P,'#ffb060',p.x,p.y,6);ePlume(e.x,e.y,.45,0,K,{n:3,v:90,T:.6})})},t:3})}
  motes(p.x,p.y,Ro,22,['#ff7a1a','#ffb060'],.1,{T:.8,v0:20,v1:60,spread:T-.3,sw:12});
  const E=T+M;add({k:'kSunArt',x:t.x,y:t.y-60*K,r:38*K,shrink:.22,dur:.34,delay:E-.02,t:3});kSpray(t.x,t.y-60*K,24,0,TAU,-160,'#ffb060',E,{life:.3,L:24,stag:.2,dr:0});kS('flare_01','#ff7a1a',t.x,t.y-60*K,160*K,E,.32,{s0:40,a:.5});kS('trace_05','#ffb060',t.x,t.y,240*K,E+.3,.3,{ang:Math.PI,anc:.18,sx:1.4,core:.5,a:.6,fin:.03,fout:.25});eBoom(t.x,t.y,1.7,E+.3,K);for(let k=0;k<8;k++){const an=k/8*TAU;ePlume(t.x+Math.cos(an)*60*K,t.y+Math.sin(an)*34*K,.7,E+.32+k*.015,K,{n:3,v:110,T:.7})}eSmoke(t.x,t.y,1.4,E+.34,K);motes(t.x,t.y-40,30*K,13,['#ffb060','#ffe2b0'],E+.3,{T:1,v0:-60,v1:10,g:70,sw:6,spread:.2});
  kAH(t.x,t.y,100*K,E+.3,80*P,'#ffb060',22);motes(t.x,t.y,100*K,22,['#ff7a1a','#ffb060','#ffe2b0'],E+.3,{T:1.2,v0:50,v1:140});add({k:'kLater',dur:.05,delay:E+.3,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};

// --- 볼트 폭주 전격: 금빛 번개 ---
const uStrike=(x,y,dl,sc,K)=>{for(let f=0;f<3;f++)kArc(x+rnd(-14,14),y-320*sc,x,y-6,f%2?'#ffd84a':'#fff6c8',dl+f*.035,.09);kS('trace_05','#fff6c8',x,y,300*sc*K,dl,.14,{ang:Math.PI,anc:.18,sx:.6*sc,core:.8,a:.8,fin:.02,fout:.12});kS('flare_01','#fff6c8',x,y-6,150*sc*K,dl,.16,{s0:30,a:.85});kS('flare_01','#ffb000',x,y-6,220*sc*K,dl+.02,.3,{s0:50,a:.35});kS('scorch_01','#ffd84a',x,y-6,130*sc*K,dl,.3,{core:.5,s0:30,a:.8});kS('scorch_02','#3a2e08',x,y,110*sc*K,dl,1,{ground:1,blend:'source-over',a:.45,sy:.5,fin:.05,fout:.6});kSpray(x,y-6,10,-Math.PI/2,1.4,420,'#ffe066',dl,{life:.3,L:20})};
// 4 그라운드 쇼크(체인 서지를 바꿈): 요원 발밑에 금빛 전기가 모여 지직거림 → 바닥을 내리찍자 금빛 전류가 바닥을 타고 여러 갈래로 기어 나감(바닥 그을림을 남김) → 전류가 닿은 적은 발밑에서 위로 번개가 솟고, 끝에서 작게 터짐
R0.uCrawl=(c,o,q,age)=>{const g=clamp((age-o.d0)/o.T,0,1),f=clamp((o.dur-age)/.4,0,1);if(age<o.d0||f<=0)return;c.save();c.lineCap='round';c.lineJoin='round';
  for(const cr of o.cs){const n=Math.max(2,Math.ceil(cr.pts.length*g)),jit=()=>rnd(-4,4);const path=(j)=>{c.beginPath();c.moveTo(o.x+cr.pts[0][0],o.y+cr.pts[0][1]);for(let i=1;i<n;i++)c.lineTo(o.x+cr.pts[i][0]+(j?jit():0),o.y+cr.pts[i][1]+(j?jit():0))};
    c.globalCompositeOperation='source-over';c.globalAlpha=.45*f;c.strokeStyle='#14100a';c.lineWidth=cr.w*1.6;path(0);c.stroke();c.globalCompositeOperation='lighter';const live2=age-o.d0<o.T+.25,fk=.6+.4*Math.random();c.globalAlpha=(live2?.22:.08)*f*fk;c.strokeStyle='#ffb000';c.lineWidth=cr.w*3.2;path(1);c.stroke();c.globalAlpha=(live2?.75:.18)*f*fk;c.strokeStyle='#fff3b0';c.lineWidth=cr.w*.45;path(1);c.stroke();if(g<1||live2){const tp=cr.pts[n-1];glow(c,'#ffe066',o.x+tp[0],o.y+tp[1],cr.w*7,.5*f*fk);glow(c,'#ffffff',o.x+tp[0],o.y+tp[1],cr.w*2.2,.8*f*fk)}}/* 2026-12-10 사용자: 바닥 선에도 파직파직 → 자라난 전류 길 곳곳에서 짧게 갈라지는 잔전기가 매 순간 새로 튀며 깜박임 */
  {const live3=age-o.d0<o.T+.45;c.globalCompositeOperation='lighter';c.lineCap='round';const N=live3?22:7;for(let k=0;k<N;k++){const cr=o.cs[(Math.random()*o.cs.length)|0],n2=Math.max(2,Math.ceil(cr.pts.length*g)),pi=(Math.random()*(n2-1))|0,p0=cr.pts[pi],p1=cr.pts[pi+1]||p0,t=Math.random();let x=o.x+p0[0]+(p1[0]-p0[0])*t,y=o.y+p0[1]+(p1[1]-p0[1])*t;const x0=x,y0=y;let an=rnd(0,TAU);const L=rnd(10,28)*(live3?1:.6);c.strokeStyle=Math.random()<.5?'#ffffff':'#ffe066';c.lineWidth=rnd(.8,1.8);c.globalAlpha=f*rnd(.5,1)*(live3?1:.5);c.beginPath();c.moveTo(x,y);for(let m=0;m<3;m++){an+=rnd(-1.1,1.1);x+=Math.cos(an)*L/3;y+=Math.sin(an)*L/3*.6;c.lineTo(x,y)}c.stroke();glow(c,'#ffd84a',x0,y0,9,.45*f)}}
  c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
F.u1=lv=>{AG('bolt');const K=SG_K[lv-1],P=KP(lv),R=(130+12*lv)*K,C=.45,T=.4;/* 2026-12-10 사용자: 두 배속 같음 → 모은 뒤 쾅, 전류가 천천히 기어 나감 */
  kS('circle_05','#ffd84a',p.x,p.y,90*K,0,C,{ground:1,sy:.5,a:.5,s0:20,fin:.5});kSpray(p.x,p.y-20,14,0,TAU,-140,'#ffe066',0,{life:.3,L:14,stag:.25,dr:0});for(let k=0;k<4;k++){const an=rnd(0,TAU);kArc(p.x+Math.cos(an)*24,p.y-18+Math.sin(an)*14,p.x+Math.cos(an+.8)*10,p.y-20,'#fff6c8',.05+k*.07,.05)}
  uStrike(p.x,p.y,C-.02,1.4,K);kS('scorch_01','#ffd84a',p.x,p.y,170*K,C,.35,{ground:1,core:.5,s0:30,a:.85});kSpray(p.x,p.y-10,22,0,TAU,520,'#ffe066',C,{life:.35,L:22});kRocks(p.x,p.y,6,260,C,{c1:'#6a6040',c2:'#2a2410'});
  add({k:'uCrawl',x:p.x,y:p.y,cs:mkCracks(R*.9,lv>=3?8:7),d0:C,T,dur:C+T+.8,t:3});
  live().filter(e=>Math.hypot(e.x-p.x,(e.y-p.y)/.6)<R+(e.r||0)).slice(0,14).forEach((e,i)=>{const dd=Math.hypot(e.x-p.x,(e.y-p.y)/.6),d=C+T*dd/R;if(i<8){uStrike(e.x,e.y,d,.7,K)}else kArc(e.x,e.y-70*K,e.x,e.y-6,'#fff6c8',d,.08);kS('scorch_01','#ffd84a',e.x,e.y-14,80*K,d,.22,{core:.5,s0:20,a:.8});kSpray(e.x,e.y-10,6,-Math.PI/2,1,300,'#ffe066',d,{life:.25,L:14});kDmg(e,d,55*P,'#ffe066',p.x,p.y,8)});
  motes(p.x,p.y,R*.8,18,['#ffd84a','#fff6c8'],C+.1,{T:.8,v0:30,v1:100,spread:T});add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(40)},t:3});for(let k=0;k<10;k++){const an=k/10*TAU+rnd(-.2,.2),rr=R*rnd(.5,.9),x=p.x+Math.cos(an)*rr,y=p.y+Math.sin(an)*rr*.55,d=C+T*rr/R;kS(['spark_01','spark_02','spark_03'][k%3],'#ffe066',x,y-4,46*K,d,.12,{ang:rnd(0,TAU),core:.6});kS('flare_01','#ffd84a',x,y-4,40*K,d,.16,{s0:10,a:.5})}kS('scorch_02','#2a2008',p.x,p.y,R*2,C,1.4,{ground:1,blend:'source-over',sy:.5,a:.35,fin:.1,fout:.6})};
// 5 볼트 러시(2차, 자연스럽게): 요원이 금빛 섬광 덩어리가 되어 적들 사이를 빠르게 꺾여 지나감, 지나간 길에 지글거리는 금빛 꼬리가 남았다 사그라짐 → 닿은 적마다 불꽃 → 제자리에 돌아와 둘레로 전기가 퍼짐
R.uDash=(c,o,q,age)=>{const P=o.pts,segT=o.st,tot=(P.length-1)*segT,u=clamp(age/tot,0,1),pos=t=>{const s=Math.min(P.length-2,Math.floor(t/segT)),v=clamp((t-s*segT)/segT,0,1);return [P[s].x+(P[s+1].x-P[s].x)*v,P[s].y-20+(P[s+1].y-P[s].y)*v]};
  c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';const tl=.22,steps=26;for(const [w,col,al] of [[14,'#ffb000',.25],[6,'#ffe066',.55],[2,'#ffffff',.9]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();let first=1;for(let i=0;i<=steps;i++){const tt=Math.min(age,tot)-tl*(1-i/steps);if(tt<0)continue;const [x,y]=pos(tt),j=i<steps?rnd(-6,6)*(w<10?1:.4):0;if(first){c.moveTo(x+j,y+j);first=0}else c.lineTo(x+j,y+j)}const fa=age>tot?clamp(1-(age-tot)/.3,0,1):1;c.globalAlpha=al*fa;c.stroke()}
  /* 2026-12-10 사용자: 중간 선에 파직파직 느낌 → 지나간 길 곳곳에서 짧게 갈라지는 잔전기가 매 순간 새로 튀고 깜박이며 꺼져 감 */
  const tEnd=Math.min(age,tot),life=.45;for(let k=0;k<18;k++){const tt=tEnd-Math.random()*Math.min(life,tEnd);if(tt<0)continue;const fade=1-(age-tt)/(life+.15);if(fade<=0||Math.random()>.9)continue;const [x0,y0]=pos(tt);let x=x0,y=y0,an=rnd(0,TAU);const L=rnd(16,36);c.strokeStyle=Math.random()<.5?'#ffffff':'#ffe066';c.lineWidth=rnd(1,2);c.globalAlpha=fade*rnd(.6,1);c.beginPath();c.moveTo(x,y);for(let j=0;j<3;j++){an+=rnd(-1,1);x+=Math.cos(an)*L/3;y+=Math.sin(an)*L/3;c.lineTo(x,y)}c.stroke();glow(c,'#ffd84a',x0,y0,10,.5*fade)}
  if(age<tot){const [x,y]=pos(age);c.globalAlpha=1;glow(c,'#ffd84a',x,y,34,.7);glow(c,'#ffffff',x,y,12,1)}c.restore();c.globalAlpha=1};
F.u2=lv=>{AG('bolt');const K=SG_K[lv-1],P=KP(lv),n=[4,5,6,7][lv-1],ts=sgNear(260,n),R=(90+8*lv)*K;if(!ts.length)return;const pts=[{x:p.x,y:p.y}].concat(ts.map(e=>({x:e.x,y:e.y,e})),[{x:p.x,y:p.y}]),st=.1,tot=(pts.length-1)*st;
  kS('flare_01','#fff6c8',p.x,p.y-20,90*K,0,.14,{s0:30,a:.7});add({k:'uDash',pts,st,dur:tot+.4,t:3});add({k:'kClone',col:'#ffe066',x:p.x,y:p.y,x2:p.x,y2:p.y,m0:0,mv:.01,dur:tot+.1,fin:.02,fout:.02,a:.25,tint:1,face:1,t:3});
  pts.forEach((q,k)=>{if(!q.e)return;const d=k*st;/* 2026-12-10 사용자: 맞을 때 팡팡 터지게 */kS('flare_01','#fff6c8',q.x,q.y-14,110*K,d,.14,{s0:20,a:.85});kS('scorch_01','#ffd84a',q.x,q.y-14,120*K,d,.26,{core:.55,s0:20,a:.85});kS('flare_01','#ffb000',q.x,q.y-14,170*K,d+.02,.3,{s0:40,a:.35});kSpray(q.x,q.y-14,16,0,TAU,520,'#ffe066',d,{life:.3,L:20});kS('smoke_03','#6a5a2a',q.x,q.y-10,80*K,d+.03,.5,{blend:'source-over',a:.35,s0:30,s1:120*K});uStrike(q.x,q.y,d+.02,.6,K);add({k:'kLater',dur:.05,delay:d,fn:()=>hitStopFx(16),t:3});kS('scorch_01','#3a2e08',q.x,q.y,50*K,d,.8,{ground:1,blend:'source-over',a:.4,sy:.5,fout:.6});kDmg(q.e,d,55*P,'#ffe066',p.x,p.y,10);kAreaHit(q.x,q.y,40*K,d,18*P,'#ffe066',6)});
  const E=tot;uStrike(p.x,p.y,E,1.3,K);for(let k=0;k<6;k++){const an=k/6*TAU;kArc(p.x,p.y-16,p.x+Math.cos(an)*R*.9,p.y+Math.sin(an)*R*.5-8,k%2?'#fff6c8':'#ffd84a',E+.02,.09)}kS('flare_01','#fff6c8',p.x,p.y-20,140*K,E,.16,{s0:30,a:.8});kS('circle_05','#ffd84a',p.x,p.y,R*2,E,.5,{ground:1,sy:.5,a:.4,s0:R*.4,fout:.6});kSpray(p.x,p.y-16,18,0,TAU,420,'#ffe066',E,{life:.3,L:16});motes(p.x,p.y,R*.8,16,['#ffd84a','#fff6c8'],E,{T:.8,v0:40,v1:110});
  kAH(p.x,p.y,R,E,35*P,'#ffe066',16);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};
// 6 플라즈마(2차, 자연스럽게): 표적 위 금빛 전기 구체가 안쪽에서 지직거리며 천천히 부풀고 둘레 불티가 빨려 듦 → 가까운 적에게 짧게 번개를 튕김 → 한계에서 하얗게 오므라들었다가 부드럽게 크게 터지며 금빛 연기와 불티가 퍼짐
R.uOrb=(c,o,q,age)=>{const g=clamp(age/o.T,0,1),f=clamp(age/.15,0,1)*clamp((o.dur-age)/.06,0,1),pre=age>o.T-.12?1-(age-(o.T-.12))/.12*.5:1,r=o.r*(.4+.6*g*g)*pre*(1+.05*Math.sin(age*30));c.save();c.globalCompositeOperation='lighter';glow(c,'#ff9a00',o.x,o.y,r*2.6,.3*f);glow(c,'#ffd84a',o.x,o.y,r*1.4,.55*f);glow(c,'#fff6c8',o.x,o.y,r*.7,.9*f);
  c.lineCap='round';c.strokeStyle='#fffbe0';c.lineWidth=1.6;for(let k=0;k<4;k++){const an=rnd(0,TAU);let x=o.x,y=o.y;c.globalAlpha=.7*f;c.beginPath();c.moveTo(x,y);for(let j=0;j<4;j++){x+=Math.cos(an+rnd(-.9,.9))*r*.28;y+=Math.sin(an+rnd(-.9,.9))*r*.28;c.lineTo(x,y)}c.stroke()}c.restore();c.globalAlpha=1};
F.u3=lv=>{AG('bolt');const K=SG_K[lv-1],P=KP(lv),t=uTarget(260),R=(105+10*lv)*K,T=1.2,cy=t.y-70*K;
  add({k:'uOrb',x:t.x,y:cy,r:50*K,T,dur:T+.05,t:3});kS('circle_05','#ffd84a',t.x,t.y,R*1.8,0,T+.5,{ground:1,sy:.5,a:.3,s0:R*.4,fin:.4,fout:.4});
  for(let k=0;k<18;k++){const an=rnd(0,TAU),r=rnd(80,130)*K,dl=.05+k*.045,life=T-dl;kS('flare_01',k%2?'#ffe066':'#fff6c8',t.x+Math.cos(an)*r,cy+Math.sin(an)*r*.7,12,dl,life,{vx:-Math.cos(an)*r/life,vy:-Math.sin(an)*r*.7/life,drag:0,a:.8})}
  [.25,.45,.65,.85,1.02].forEach((d,i)=>add({k:'kLater',dur:.05,delay:d,fn:()=>{const e=live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R).sort(()=>Math.random()-.5)[0];if(!e)return;kArc(t.x,cy,e.x,e.y-12,'#fff6c8',0,.08);kArc(t.x,cy,e.x,e.y-12,'#ffd84a',.03,.08);kS('flare_01','#fff6c8',e.x,e.y-12,80*K,0,.12,{s0:20,a:.8});kSpray(e.x,e.y-12,8,0,TAU,340,'#ffe066',0,{life:.25,L:14});kDmg(e,0,16*P,'#ffe066',t.x,cy,4)},t:3}));
  const E=T;uStrike(t.x,t.y,E,1.6,K);kS('flare_01','#fff6c8',t.x,cy,200*K,E,.2,{s0:40,a:.7});kS('flare_01','#ffd84a',t.x,cy+20,320*K,E,.5,{s0:60,a:.45});kS('scorch_01','#ffd84a',t.x,t.y-20,240*K,E,.35,{core:.5,s0:40,a:.8});add({k:'kLater',dur:.05,delay:E,fn:()=>{live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R*1.2).slice(0,6).forEach(e=>{kArc(t.x,t.y-20,e.x,e.y-12,'#fff6c8',0,.1);kS('flare_01','#fff6c8',e.x,e.y-12,70*K,0,.12,{s0:20,a:.8})})},t:3});kS('smoke_07','#5a4a1a',t.x,t.y-10,140*K,E+.05,1,{ground:1,blend:'source-over',a:.45,s0:40,s1:R*2.2});kS('scorch_02','#3a2e08',t.x,t.y,R*1.4,E,1.3,{ground:1,blend:'source-over',sy:.5,a:.5,fin:.05,fout:.6});
  kSpray(t.x,cy,30,0,TAU,460,'#ffe066',E,{life:.6,L:16,g:200});motes(t.x,t.y,R*.9,24,['#ffd84a','#fff6c8'],E,{T:1.2,v0:40,v1:120});kAH(t.x,t.y,R,E,95*P,'#ffe066',26);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(46)},t:3})};

// --- 팬텀 환영 타격: 마술사 ---
// 7 로즈 스톰(실크햇을 바꿈, 사용자: 조잡함 다른 걸로): 흰 장갑 손끝에서 보랏빛 장미 꽃잎이 흩날려 나와 요원 둘레를 휘감아 돎 → 꽃잎 폭풍이 표적 무리로 몰려가 휘몰아치며 벰(꽃잎이 적을 스칠 때마다 작은 보랏빛 꽃핌) → 한가운데서 큰 장미가 피듯 꽃잎이 활짝 터져 흩어짐
R.phPetal=(c,o,q,age)=>{for(const b of o.bs){const a=age-b.d;if(a<0||a>b.T)continue;const u=a/b.T;let x,y;if(b.sw<.01){const gx=1-Math.exp(-2.2*a),rr=b.r1+90*b.v*gx;x=o.cx+Math.cos(b.a1)*rr+Math.sin(a*2.4+b.ph)*10;y=o.cy-14+Math.sin(b.a1)*rr*.6+38*a*a+Math.cos(a*1.8+b.ph)*4}else if(u<b.sw){const v=u/b.sw,an=b.a0+v*TAU*1.1,r=b.r0*(.4+.6*v);x=p.x+Math.cos(an)*r;y=p.y-24+Math.sin(an)*r*.6}else{const v=(u-b.sw)/(1-b.sw),an=b.a1+v*TAU*1.4,r=b.r1*(1-v*.35);x=o.cx+Math.cos(an)*r;y=o.cy-14+Math.sin(an)*r*.6;if(v<.25){const w=v/.25,a0=b.a0+TAU*1.1,sx=p.x+Math.cos(a0)*b.r0,sy=p.y-24+Math.sin(a0)*b.r0*.6,e=w*w*(3-2*w);x=sx+(x-sx)*e;y=sy+(y-sy)*e}}x+=Math.sin(a*3.1+b.ph)*5;y+=Math.cos(a*2.3+b.ph)*3;
    /* 꽃잎(2차, 사용자: 더 자연스럽게): 작고 얇게, 한쪽이 말린 비대칭 모양, 천천히 뒤집히며 하늘거림, 가장자리로 갈수록 투명 */
    const al=Math.min(1,a/.15)*(u>.75?(1-u)/.25:1)*.9,sz=b.s,rot=b.rot+a*b.spin*.5+Math.sin(a*2+b.ph)*.6,fl=Math.cos(a*b.flip*.55+b.ph);c.save();c.translate(x,y);c.rotate(rot);c.scale(.6+.4*Math.abs(Math.sin(a*1.3+b.ph)),Math.max(.12,Math.abs(fl)));c.globalAlpha=al;
    const g=c.createRadialGradient(-sz*.15,sz*.25,0,0,0,sz*.9);g.addColorStop(0,b.hi);g.addColorStop(.6,b.mid);g.addColorStop(1,b.lo+'00');c.fillStyle=g;c.beginPath();c.moveTo(0,sz*.5);c.bezierCurveTo(sz*.62,sz*.32,sz*.5,-sz*.42,sz*.05,-sz*.5);c.quadraticCurveTo(-sz*.12,-sz*.34,-sz*.2,-sz*.44);c.bezierCurveTo(-sz*.52,-sz*.2,-sz*.5,sz*.3,0,sz*.5);c.fill();
    c.globalAlpha=al*.3;c.fillStyle=fl>0?'#ffffff':'#1a0628';c.beginPath();c.ellipse(sz*.08,0,sz*.07,sz*.28,.2,0,TAU);c.fill();c.restore()}c.globalAlpha=1};
F.h1=lv=>{AG('phantom');const K=SG_K[lv-1],P=KP(lv),t=uTarget(240),n=[44,52,60,70][lv-1],R=(80+8*lv)*K,T=1.1,sw=.16,bs=[],cols=[['#f3c6ff','#9a3ad8','#3a0e5a'],['#ffd6f0','#c04aa8','#4a0e3a'],['#e8d0ff','#7a3ad0','#2a0e4a']];
  kS('flare_01','#ffffff',p.x+14,p.y-30,50*K,0,.14,{s0:10,a:.7});kS('smoke_03','#7a3ad0',p.x,p.y-24,90*K,0,.5,{a:.35,s1:150*K});
  for(let k=0;k<n;k++){const cc=cols[k%3];bs.push({d:k*.012,T:T-k*.012,sw,a0:rnd(0,TAU),r0:rnd(40,70)*K,a1:rnd(0,TAU),r1:R*rnd(.3,1),s:rnd(5,9)*K,ph:rnd(0,6),v:1,rot:rnd(0,6),spin:rnd(-8,8),flip:rnd(6,12),hi:cc[0],mid:cc[1],lo:cc[2]})}
  add({k:'phPetal',cx:t.x,cy:t.y,bs,dur:T+.1,t:3});kS('circle_05','#5a1a8a',t.x,t.y,R*2.4,T*sw,T*(1-sw)+.4,{ground:1,sy:.5,a:.4,s0:R*.6,fin:.2,fout:.4});
  for(let i=0;i<5;i++){const d=T*sw+.15+i*.15;add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>Math.hypot(e.x-t.x,(e.y-t.y)/.6)<R+(e.r||0)).slice(0,12).forEach(e=>{kDmg(e,0,15*P,'#d8b0ff',t.x,t.y,4);kS('flare_01','#f3a6ff',e.x+rnd(-8,8),e.y-14+rnd(-8,8),40*K,0,.14,{s0:10,a:.6})})},t:3})}
  const E=T*.88;kS('flare_01','#ffd6f0',t.x,t.y-16,150*K,E,.2,{s0:30,a:.6});kS('flare_01','#9a3ad8',t.x,t.y-16,260*K,E,.5,{s0:60,a:.4});kS('scorch_02','#c04aa8',t.x,t.y-14,190*K,E,.4,{core:.4,s0:40,a:.6});
  const bp=[];for(let k=0;k<26;k++){const cc=cols[k%3],an=k/26*TAU;bp.push({d:E,T:1.4,sw:0,a0:0,r0:0,a1:an+rnd(-.2,.2),r1:rnd(10,30)*K,s:rnd(6,10)*K,ph:rnd(0,6),v:rnd(.6,1.3),rot:rnd(0,6),spin:rnd(-10,10),flip:rnd(6,12),hi:cc[0],mid:cc[1],lo:cc[2]})}add({k:'phPetal',cx:t.x,cy:t.y,bs:bp,dur:E+1.5,t:3});
  kSpray(t.x,t.y-16,24,0,TAU,420,'#f3a6ff',E,{life:.5,L:14,g:160});motes(t.x,t.y,R,24,['#f3a6ff','#ffd6f0','#b07aff'],E,{T:1.3,v0:20,v1:80,sw:12});kAH(t.x,t.y,R*1.1,E,60*P,'#d8b0ff',18);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(30)},t:3})};
// 8 셔플: 표적 둘레에 보랏빛 안개와 함께 팬텀 환영 넷이 나타나 빙글빙글 자리를 바꿈 → 흰 장갑 손가락을 튕기는 섬광 → 환영들이 동시에 안쪽으로 덤벼 베고 보랏빛으로 터지며 꽃가루처럼 흩어짐
F.h2=lv=>{AG('phantom');const K=SG_K[lv-1],P=KP(lv),t=uTarget(240),n=lv>=3?5:4,R=(80+8*lv)*K,S=.65,X=S+.12;
  kS('smoke_03','#b07aff',t.x,t.y-20,R*2.4,0,S+.3,{a:.45,s0:R});kS('circle_05','#3a1a6a',t.x,t.y,R*2.6,0,X+.8,{ground:1,blend:'source-over',sy:.5,a:.5,s0:R,fin:.2,fout:.5});
  for(let k=0;k<n;k++){const a0=k/n*TAU,steps=4;for(let j=0;j<steps;j++){const aa=a0+j*TAU/n*1.0,ab=a0+(j+1)*TAU/n*1.0,d=.05+j*(S/steps);add({k:'kClone',col:'#b07aff',x:t.x+Math.cos(aa)*R,y:t.y+Math.sin(aa)*R*.6,x2:t.x+Math.cos(ab)*R,y2:t.y+Math.sin(ab)*R*.6,m0:0,mv:S/steps,delay:d,dur:S/steps+.02,fin:j?0:.12,fout:0,a:.85,face:-Math.sin(ab),t:3})}
    const fa=a0+steps*TAU/n,fx=t.x+Math.cos(fa)*R,fy=t.y+Math.sin(fa)*R*.6;add({k:'kClone',col:'#f3a6ff',x:fx,y:fy,x2:t.x+Math.cos(fa)*16,y2:t.y+Math.sin(fa)*10,m0:X-.06,mv:.1,delay:.05+S,dur:X-S+.35,fin:0,fout:.3,a:.95,face:t.x-fx,t:3});kS('trace_02','#f3a6ff',t.x,t.y-12,R*1.4,X,.22,{ang:fa+Math.PI/2,sx:.35,core:.7,s0:R*.4,ease:4})}
  kS('flare_01','#ffffff',t.x,t.y-60*K,90*K,S,.12,{s0:20,a:.9});kSpray(t.x,t.y-60*K,10,0,TAU,300,'#ffffff',S,{life:.2,L:14});
  kS('flare_01','#f3a6ff',t.x,t.y-12,180*K,X+.04,.3,{s0:40,a:.6});kS('scorch_02','#b07aff',t.x,t.y-12,200*K,X+.04,.4,{core:.5,s0:40,a:.7});kSpray(t.x,t.y-12,28,0,TAU,500,'#f3a6ff',X+.06,{life:.5,L:18,g:180});motes(t.x,t.y,R*1.2,28,['#f3a6ff','#b07aff','#ffffff'],X+.08,{T:1.2,v0:30,v1:110,sw:10});
  kAH(t.x,t.y,R*1.2,X+.04,90*P,'#d8b0ff',22);add({k:'kLater',dur:.05,delay:X+.04,fn:()=>{fuShake(1);hitStopFx(38)},t:3})};
// 9 피날레: 적 무리 위로 보랏빛 무대 조명이 차례로 켜짐 → 조명마다 보랏빛 꽃불(폭죽)이 하늘로 솟아 터지며 꽃가루와 별빛 알갱이가 쏟아짐 → 마지막 가장 큰 꽃불이 가운데서 터지고 요원이 인사하듯 흰 섬광
F.h3=lv=>{AG('phantom');const K=SG_K[lv-1],P=KP(lv),n=[4,5,6,7][lv-1],ts=sgNear(320,n),c0=uTarget(260);
  const spots=(ts.length?ts:[c0]).slice(0,n);spots.forEach((e,k)=>{const d=k*.12,b=d+.3,x=e.x,y=e.y,hy=y-150*K;
    kS('trace_05','#c890ff',x,y,320*K,d,.6,{ang:Math.PI,anc:.18,sx:1.6,a:.6,core:.3,fin:.2,fout:.3});kS('circle_05','#7a3ad0',x,y,110*K,d,.9,{ground:1,sy:.5,a:.45,s0:30,fin:.2,fout:.4});
    add({k:'kStreak',x,y,ps:[{x,y:y-10,vx:rnd(-20,20),vy:-560*K,d:b-.25,T:.25,L:40,k:.15,w:4,col:'#f3a6ff',g:0,dr:0}],dur:b+.05,t:3});
    kS('flare_01','#ffffff',x,hy,110*K,b,.14,{s0:20,a:.8});kS('flare_01','#b07aff',x,hy,250*K,b,.5,{s0:40,a:.5});kS('scorch_02','#f3a6ff',x,hy,150*K,b,.35,{core:.4,s0:30,a:.7});kSpray(x,hy,34,0,TAU,460,k%2?'#f3a6ff':'#ffe2ff',b,{life:.9,L:14,g:380});motes(x,hy,60*K,12,['#f3a6ff','#ffffff','#b07aff'],b,{T:1.1,v0:-80,v1:-20,g:60,sw:8});
    add({k:'kLater',dur:.05,delay:b+.1,fn:()=>{live().filter(q=>Math.hypot(q.x-x,q.y-y)<70*K).slice(0,6).forEach(q=>kDmg(q,0,40*P,'#d8b0ff',x,hy,6))},t:3})});
  const E=spots.length*.12+.55,cx=spots.reduce((s,e)=>s+e.x,0)/spots.length,cy=spots.reduce((s,e)=>s+e.y,0)/spots.length,hy=cy-170*K;
  add({k:'kStreak',x:cx,y:cy,ps:[{x:cx,y:cy,vx:0,vy:-680*K,d:E-.25,T:.25,L:60,k:.15,w:7,col:'#ffffff',g:0,dr:0}],dur:E+.05,t:3});kS('flare_01','#ffffff',cx,hy,150*K,E,.18,{s0:40,a:.8});kS('flare_01','#b07aff',cx,hy,320*K,E,.6,{s0:60,a:.45});kSpray(cx,hy,40,0,TAU,520,'#f3a6ff',E,{life:1.2,L:16,g:420});kSpray(cx,hy,20,0,TAU,360,'#ffffff',E,{life:.8,L:12,g:300});motes(cx,hy,120*K,30,['#f3a6ff','#ffffff','#ffe2ff','#b07aff'],E,{T:1.5,v0:-90,v1:-20,g:50,sw:12});
  kS('flare_01','#f3a6ff',p.x,p.y-30,90*K,E+.1,.3,{s0:30,a:.6});kAH(cx,cy,130*K,E+.25,60*P,'#d8b0ff',16);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(34)},t:3})};

/* ===================== 5묶음(2026-12-10): 타이탄, 엑소시스트 =====================
   타이탄 거신 강타: 기계 거인, 드릴 팔, 주황 열기, 흙과 바위
   엑소시스트 정화 파동: 금빛 방울, 보랏빛 혼불, 타는 부적 */
PAL.titan=['#ff8a2a','#ffd0a0','#c8a070'];PAL.exorcist=['#b36bff','#ffe7a0','#e8d0ff'];
// 흙먼지: 둥근 번짐(ePuff)으로 갈색 먼지가 낮게 퍼짐
const tDust=(x,y,s,dl,K,n=6)=>{const ps=[];for(let k=0;k<n;k++){const an=k/n*TAU+rnd(-.3,.3);ps.push({x:Math.cos(an)*8*s,y:Math.sin(an)*4*s,vx:Math.cos(an)*rnd(60,110)*s,vy:Math.sin(an)*rnd(25,45)*s-10,d:dl+rnd(0,.05),T:rnd(.8,1.1),r0:14*s*K,r1:rnd(40,56)*s*K,hot:.15,sa:.24,sc:k%2?'92,76,58':'108,90,70',hc:'150,128,104',ph:rnd(0,6)})}add({k:'ePuff',x,y,ps,dur:dl+1.3,t:3})};
// 바위 기둥: 바닥에서 들쭉날쭉한 바위가 솟았다 부서져 가라앉음
R.tiSpike=(c,o,q,age)=>{for(const b of o.bs){const a=age-b.d;if(a<0||a>b.T)continue;const up=a<.08?a/.08:1,down=a>b.T-.3?(b.T-a)/.3:1,h=b.h*up*Math.max(0,down),w=b.w;c.save();c.translate(b.x,b.y);c.rotate(b.tilt);const g=c.createLinearGradient(-w,0,w,0);g.addColorStop(0,'#2a1e16');g.addColorStop(.45,'#6a5240');g.addColorStop(.55,'#8a6a50');g.addColorStop(1,'#1e1610');c.fillStyle=g;c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.55,-h*.55);c.lineTo(-w*.2,-h*.82);c.lineTo(w*.05,-h);c.lineTo(w*.35,-h*.7);c.lineTo(w*.6,-h*.42);c.lineTo(w,0);c.closePath();c.fill();
    c.globalCompositeOperation='lighter';c.globalAlpha=up*.3*Math.max(0,down)*(a<.3?1-a/.3:0);const g2=c.createLinearGradient(0,0,0,-h*.25);g2.addColorStop(0,'rgba(255,120,30,.8)');g2.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g2;c.fillRect(-w*.7,-h*.25,w*1.4,h*.25);c.restore()}c.globalAlpha=1;c.globalCompositeOperation='source-over'};
// 1 퀘이크 라인: 요원이 바닥을 내리찍자 앞쪽으로 땅이 갈라지며 바위 기둥이 가까운 곳부터 먼 곳까지 차례로 솟구침(솟을 때 주황 열기, 흙먼지) → 끝에서 가장 큰 바위가 솟았다 부서짐
F.w1=lv=>{AG('titan');const K=SG_K[lv-1],P=KP(lv),t=sgAim(),a=t.a,cx=Math.cos(a),cy=Math.sin(a)*.82,L=(260+20*lv)*K,N=8,bs=[],C=.15,st=.06;
  kS('flare_01','#ffd0a0',p.x,p.y-6,110*K,0,.16,{s0:30,a:.6});tDust(p.x,p.y,1,0,K,6);add({k:'kLater',dur:.05,delay:0,fn:()=>{fuShake(1);hitStopFx(20)},t:3});
  add({k:'rpCrack',x:p.x,y:p.y,cs:[{pts:Array.from({length:12},(_,i)=>{const u=i/11;return [cx*L*u+rnd(-8,8)*(i?1:0),cy*L*u+rnd(-6,6)*(i?1:0)]}),w:3}],T:C+N*st,dur:C+N*st+1,c1:'#ff6a10',c2:'#ff8a2a',gm:1.6,t:3});
  for(let k=0;k<N;k++){const u=(k+1)/N,x=p.x+cx*L*u,y=p.y+cy*L*u,d=C+k*st,big=k===N-1,sc=big?1.8:1+u*.4;for(let j=0;j<(big?3:2);j++)bs.push({x:x+rnd(-14,14)*sc-cy*(j-.5)*18,y:y+rnd(-6,6),d:d+j*.02,T:.75,h:rnd(40,60)*sc*K,w:rnd(12,18)*sc*K,tilt:rnd(-.25,.25)});
    kS('flare_01','#ff8a2a',x,y-10,(70+30*u)*K*(big?1.6:1),d,.2,{s0:20,a:.5});tDust(x,y,.6*sc,d,K,big?6:3);kAH(x,y,(40+10*u)*K*(big?1.6:1),d,(big?60:32)*P,'#ffb060',big?20:10)}
  add({k:'tiSpike',bs,dur:C+N*st+.8,t:3});const E=C+(N-1)*st;kRocks(p.x+cx*L,p.y+cy*L,10,380,E+.55,{c1:'#6a5240',c2:'#2a1e16'});tDust(p.x+cx*L,p.y+cy*L,1.6,E+.55,K,7);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(30)},t:3})};
// 2 피스톤 슬램: 표적 위 바닥이 주황으로 달아오름 → 기계 주먹이 세 번 연달아 내리찍힘, 찍을 때마다 섬광, 바닥 균열이 커지고 흙먼지와 파편이 더 크게 튐 → 세 번째에 가장 크게 폭발
F.w2=lv=>{AG('titan');const K=SG_K[lv-1],P=KP(lv),t=uTarget(240),R=(90+10*lv)*K,hits=[.32,.58,.86];
  kS('circle_05','#ff6a10',t.x,t.y,R*2,0,1.3,{ground:1,sy:.5,a:.45,s0:R*.5,fin:.25,fout:.4});kS('circle_05','#2a1408',t.x,t.y,R*1.2,.05,.3,{ground:1,blend:'source-over',sy:.5,a:.5,s0:20,s1:R*1.2,fin:.8});
  hits.forEach((d,i)=>{const sc=1+i*.35,pv=i?hits[i-1]+.08:0;add({k:'kDrillArt',x:t.x,y:t.y,L:(170+20*i)*K,H:380,ang:-.32,T1:d-pv,T2:d-pv+.06,delay:pv,dur:d-pv+(i===2?.35:.12),t:3});
    kS('flare_01','#fff0d8',t.x,t.y-10,(110+40*i)*K,d,.14,{s0:30,a:.8});kS('scorch_01','#ff8a2a',t.x,t.y-6,(120+40*i)*K,d,.3,{core:.5,s0:30,a:.8});kRocks(t.x,t.y,5+i*3,300+80*i,d,{c1:'#6a5240',c2:'#2a1e16'});tDust(t.x,t.y,.9*sc,d,K,5+i);
    add({k:'rpCrack',x:t.x,y:t.y,cs:mkCracks(R*(.6+.3*i),5+i),T:.12,dur:1.4-d+.4,c1:'#ff6a10',c2:'#ffa040',gm:1.4,delay:d,t:3});kAH(t.x,t.y,R*(.8+.15*i),d,(i===2?70:35)*P,'#ffb060',10+i*8);add({k:'kLater',dur:.05,delay:d,fn:()=>{fuShake(1);hitStopFx(22+i*10)},t:3})});
  motes(t.x,t.y,R,20,['#ff8a2a','#ffd0a0'],.9,{T:1,v0:40,v1:120})};
// 3 멜트다운: 표적 바닥이 녹아 시뻘건 쇳물 웅덩이가 번지며 부글부글 끓음(표면에 검은 딱지, 터지는 거품, 피어오르는 열기) → 둘레 적이 계속 타들어감 → 마지막에 웅덩이가 분화하듯 솟구쳐 터짐
R0.tiLava=(c,o,q,age)=>{const g=clamp(age/.35,0,1),f=clamp((o.dur-age)/.4,0,1);if(f<=0)return;const R=o.R*(1-Math.pow(1-g,3));c.save();c.translate(o.x,o.y);c.scale(1,.5);c.globalAlpha=f;const gr=c.createRadialGradient(0,0,0,0,0,R);gr.addColorStop(0,'rgba(255,200,90,.95)');gr.addColorStop(.45,'rgba(255,110,20,.9)');gr.addColorStop(.8,'rgba(150,30,0,.85)');gr.addColorStop(1,'rgba(40,10,0,0)');c.fillStyle=gr;c.beginPath();for(let k=0;k<=24;k++){const an=k/24*TAU,rr=R*(.88+.12*Math.sin(an*5+o.ph+age*2));k?c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr):c.moveTo(Math.cos(an)*rr,Math.sin(an)*rr)}c.fill();
  c.fillStyle='rgba(30,12,6,.7)';for(const cr of o.crust){const x=cr[0]*R,y=cr[1]*R,r=cr[2]*R*(1+.1*Math.sin(age*3+cr[3]));c.beginPath();c.ellipse(x,y,r,r*.7,cr[3],0,TAU);c.fill()}
  c.globalCompositeOperation='lighter';for(let k=0;k<4;k++){const ph=(age*1.6+k*.27)%1,an=k*1.7+o.ph,rr=R*.55*((k*.37)%1),x=Math.cos(an)*rr,y=Math.sin(an)*rr,br=R*.12*Math.sin(ph*Math.PI);c.globalAlpha=f*.7*Math.sin(ph*Math.PI);c.fillStyle='#ffe0a0';c.beginPath();c.arc(x,y,br,0,TAU);c.fill()}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
F.w3=lv=>{AG('titan');const K=SG_K[lv-1],P=KP(lv),t=uTarget(240),R=(85+8*lv)*K,T=1.4;
  add({k:'tiLava',x:t.x,y:t.y,R,ph:rnd(0,6),crust:Array.from({length:6},()=>[rnd(-.6,.6),rnd(-.6,.6),rnd(.08,.16),rnd(0,6)]),dur:T+.6,t:3});
  for(let k=0;k<10;k++){const d=.2+k*.11;const an=rnd(0,TAU),rr=rnd(0,R*.7);ePlume(t.x+Math.cos(an)*rr,t.y+Math.sin(an)*rr*.5,.35,d,K,{n:2,v:90,T:.7,hot:.7})}
  for(let i=0;i<5;i++){const d=.3+i*.2;add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>Math.hypot(e.x-t.x,(e.y-t.y)/.5)<R+(e.r||0)).slice(0,12).forEach(e=>{kDmg(e,0,14*P,'#ffb060',t.x,t.y,0);kS('flare_01','#ff8a2a',e.x,e.y-10,40*K,0,.14,{s0:10,a:.5})})},t:3})}
  const E=T;kS('flare_01','#fff0d8',t.x,t.y-14,150*K,E,.16,{s0:40,a:.7});ePlume(t.x,t.y,1.4,E,K,{n:7,v:220,T:1.1,hot:.55});for(let k=0;k<6;k++){const an=k/6*TAU;ePlume(t.x+Math.cos(an)*R*.6,t.y+Math.sin(an)*R*.3,.6,E+.04+k*.02,K,{n:3,v:150,T:.8,hot:.6})}
  kRocks(t.x,t.y,10,420,E,{c1:'#8a4a20',c2:'#2a1206'});motes(t.x,t.y,R,24,['#ff8a2a','#ffd0a0','#ffe0a0'],E,{T:1.2,v0:60,v1:160});kAH(t.x,t.y,R*1.2,E,85*P,'#ffb060',24);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(38)},t:3})};

// --- 엑소시스트 ---
// 부적: 누런 종이에 붉은 글씨 획, 날아와 붙었다가 가장자리부터 보랏빛 불로 타들어감
R.exTalis=(c,o,q,age)=>{for(const b of o.bs){const a=age-b.d;if(a<0||a>b.T)continue;const u=a/b.T;let x,y,rot;if(a<b.f){const v=a/b.f,e=v*v;x=b.x+(b.tx-b.x)*e+Math.sin(v*6+b.ph)*12*(1-v);y=b.y+(b.ty-b.y)*e;rot=b.r0+Math.sin(a*8+b.ph)*.5*(1-v)}else{x=b.tx;y=b.ty;rot=b.r0*.3}const burn=a>b.f+b.hold?clamp((a-b.f-b.hold)/(b.T-b.f-b.hold),0,1):0,w=b.s*.55,h=b.s;
    c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=1-burn*.6;const hh=h*(1-burn);c.fillStyle='#e8d6a0';c.fillRect(-w/2,-h/2+h*burn,w,hh);c.fillStyle='#a8241c';if(hh>h*.3){c.fillRect(-w*.08,-h*.38+h*burn,w*.16,hh*.7);c.fillRect(-w*.3,-h*.2+h*burn,w*.6,h*.07)}
    if(burn>0){c.globalCompositeOperation='lighter';glow(c,'#b36bff',0,-h/2+h*burn,w*1.2,.8);glow(c,'#ffe7a0',0,-h/2+h*burn,w*.4,.9)}c.restore()}c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const xFire=(x,y,s,dl,K)=>{const ps=[];for(let k=0;k<5;k++)ps.push({x:rnd(-8,8)*s,y:-4,vx:rnd(-14,14),vy:-rnd(110,170)*s,d:dl+k*.03,T:rnd(.5,.75),r0:10*s*K,r1:(24+k*3)*s*K,hot:.8,sa:.12,sc:'60,40,90',hc:'110,90,140',g1:'230,200,255',g2:'170,90,255',ph:rnd(0,6)});add({k:'ePuff',x,y,ps,dur:dl+1,t:3})};
// 4 탈리스만: 하늘에서 부적이 하늘하늘 떨어져 적마다 달라붙음 → 잠깐 뒤 부적이 가장자리부터 보랏빛 불로 타들어가며 적이 보랏빛 불길에 휩싸여 터짐, 타고 남은 불티가 날림
F.x1=lv=>{AG('exorcist');const K=SG_K[lv-1],P=KP(lv),n=[5,6,8,10][lv-1],ts0=sgNear(320,n),a=sgAim(),ts=ts0.length?ts0:[{x:a.x,y:a.y,hp:0}],bs=[];
  const m=mz(-Math.PI/2);kS('flare_01','#ffe7a0',m.x,m.y-6,80*K,0,.16,{s0:20,a:.7});
  ts.forEach((e,k)=>{const d=k*.05,f=.42,hold=.25,T=f+hold+.35;bs.push({x:e.x+rnd(-40,40),y:e.y-220*K,tx:e.x,ty:e.y-18,d,f,hold,T,s:26*K,r0:rnd(-.4,.4),ph:rnd(0,6)});const b=d+f+hold;
    xFire(e.x,e.y,1,b,K);kS('flare_01','#e8d0ff',e.x,e.y-16,80*K,b,.16,{s0:20,a:.7});kS('scorch_02','#b36bff',e.x,e.y-10,100*K,b,.35,{core:.4,s0:20,a:.7});motes(e.x,e.y-14,26*K,8,['#b36bff','#ffe7a0','#e8d0ff'],b,{T:.9,v0:50,v1:130,sw:8});if(e.hp>0)kDmg(e,b,60*P,'#d8b0ff',e.x,e.y-40,6);kAreaHit(e.x,e.y,36*K,b,18*P,'#d8b0ff',4)});
  add({k:'exTalis',bs,dur:ts.length*.05+1.1,t:3});add({k:'kLater',dur:.05,delay:.67,fn:()=>{fuShake(1);hitStopFx(26)},t:3})};
// 5 벨 톨: 표적 위에 큰 금빛 방울이 나타나 흔들리며 세 번 울림 → 울릴 때마다 금빛과 보랏빛 떨림이 둥글게 번지고 둘레 적에게서 보랏빛 혼불이 튀어나옴 → 세 번째 울림이 가장 크게 퍼짐
R.exBell=(c,o,q,age)=>{const f=clamp(age/.15,0,1)*clamp((o.dur-age)/.2,0,1);if(f<=0)return;const sw=o.hits.reduce((acc,h)=>acc+(age>h&&age<h+.5?Math.sin((age-h)*28)*Math.exp(-(age-h)*6)*.35:0),0),s=o.s;c.save();c.translate(o.x,o.y);c.rotate(sw);c.globalAlpha=f;c.globalCompositeOperation='lighter';glow(c,'#ffe7a0',0,s*.2,s*1.3,.35);c.globalCompositeOperation='source-over';
  const g=c.createLinearGradient(-s*.5,0,s*.5,0);g.addColorStop(0,'#5a3a10');g.addColorStop(.35,'#d8a840');g.addColorStop(.5,'#fff0b0');g.addColorStop(.7,'#b88a30');g.addColorStop(1,'#4a300c');c.fillStyle=g;c.beginPath();c.moveTo(-s*.18,-s*.45);c.quadraticCurveTo(-s*.3,-s*.1,-s*.32,s*.25);c.quadraticCurveTo(-s*.4,s*.42,-s*.5,s*.48);c.lineTo(s*.5,s*.48);c.quadraticCurveTo(s*.4,s*.42,s*.32,s*.25);c.quadraticCurveTo(s*.3,-s*.1,s*.18,-s*.45);c.quadraticCurveTo(0,-s*.55,-s*.18,-s*.45);c.fill();
  c.fillStyle='#3a2408';c.beginPath();c.ellipse(0,s*.48,s*.5,s*.07,0,0,TAU);c.fill();c.fillStyle='#d8a840';c.beginPath();c.arc(0,s*.56+Math.sin(sw*3)*s*.05,s*.07,0,TAU);c.fill();c.fillStyle='#8a5a18';c.fillRect(-s*.05,-s*.62,s*.1,s*.18);c.restore();c.globalAlpha=1};
F.x2=lv=>{AG('exorcist');const K=SG_K[lv-1],P=KP(lv),t0=uTarget(240),t={x:clamp(t0.x,p.x-140,p.x+140),y:Math.max(t0.y,p.y-120)},R=(100+10*lv)*K,hits=[.35,.7,1.05],by=t.y-120*K;
  add({k:'exBell',x:t.x,y:by,s:64*K,hits,dur:1.45,t:3});kS('circle_05','#5a2a8a',t.x,t.y,R*2.2,.2,1.3,{ground:1,sy:.5,a:.4,s0:R*.6,fin:.2,fout:.4});
  hits.forEach((d,i)=>{const sc=1+i*.3;kS('flare_01','#ffe7a0',t.x,by+20*K,(110+40*i)*K,d,.2,{s0:30,a:.7});kS('circle_05','#b36bff',t.x,t.y,R*2*sc,d,.5,{ground:1,sy:.5,a:.45,s0:R*.3,fin:.05,fout:.7});kS('flare_01','#b36bff',t.x,t.y-20,R*1.6*sc,d+.02,.4,{s0:R*.4,a:.3});
    add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R*sc).slice(0,10).forEach(e=>{kDmg(e,.04,(i===2?55:25)*P,'#d8b0ff',t.x,t.y,8+i*6);xFire(e.x,e.y,.6+.2*i,.04,K)});fuShake(1);hitStopFx(18+i*10)},t:3});motes(t.x,t.y,R*.8*sc,12,['#ffe7a0','#b36bff'],d,{T:.8,v0:30,v1:90})})};
// 6 퍼지 플레임: 요원 손끝에서 보랏빛 혼불 불길이 부채꼴로 쏟아져 앞을 휩쓸며 지나감(불길은 뜨거운 흰 보라에서 식으며 어두운 보랏빛 연기로) → 불길에 닿은 적은 보랏빛 불이 붙어 타오르고, 끝에 부적 조각이 타며 흩날림
F.x3=lv=>{AG('exorcist');const K=SG_K[lv-1],P=KP(lv),t=sgAim(),a=t.a,L=(200+16*lv)*K,spread=.55,D=.7,ps=[];
  const m=mz(a);kS('flare_01','#e8d0ff',m.x,m.y,90*K,0,D,{s0:30,a:.5,fin:.2,fout:.3});
  for(let k=0;k<46;k++){const d=k/46*D,an=a+rnd(-spread,spread)*.8+Math.sin(d*9)*.2,v=L/.55*rnd(.85,1.1);ps.push({x:m.x-p.x+rnd(-4,4),y:m.y-p.y+rnd(-4,4),vx:Math.cos(an)*v,vy:Math.sin(an)*v*.82,d,T:rnd(.5,.65),r0:10*K,r1:rnd(32,48)*K,hot:.8,sa:.2,sc:'54,34,84',hc:'110,86,140',g1:'245,225,255',g2:'180,100,255',ph:rnd(0,6)})}
  add({k:'ePuff',x:p.x,y:p.y,ps,dur:D+.8,t:3});
  for(let i=0;i<6;i++){const d=.12+i*.11;add({k:'kLater',dur:.05,delay:d,fn:()=>{live().filter(e=>{const dx=e.x-p.x,dy=(e.y-p.y)/.82,r=Math.hypot(dx,dy),da=Math.abs(((Math.atan2(dy,dx)-a+Math.PI*3)%TAU)-Math.PI);return r<L+(e.r||0)&&da<spread}).slice(0,12).forEach(e=>{kDmg(e,0,16*P,'#d8b0ff',p.x,p.y,4);if(i%2===0)xFire(e.x,e.y,.5,0,K)})},t:3})}
  const bs=[];for(let k=0;k<8;k++){const an=a+rnd(-spread,spread),r=L*rnd(.4,.9),tx=p.x+Math.cos(an)*r,ty=p.y+Math.sin(an)*r*.82;bs.push({x:tx,y:ty-60,tx,ty:ty-10,d:D*.5+k*.04,f:.3,hold:.05,T:.75,s:18*K,r0:rnd(-1,1),ph:rnd(0,6)})}add({k:'exTalis',bs,dur:D+1,t:3});
  motes(p.x+Math.cos(a)*L*.6,p.y+Math.sin(a)*L*.5,L*.5,20,['#b36bff','#e8d0ff','#ffe7a0'],D*.5,{T:1,v0:30,v1:100,spread:D});add({k:'kLater',dur:.05,delay:.2,fn:()=>{fuShake(1);hitStopFx(16)},t:3})};

window.__agBr=F;window.__skLen=()=>SK.list.length;
})();
