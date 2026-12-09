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
F.i2=lv=>{AG('ironside');const K=SG_K[lv-1],P=KP(lv),R=(170+14*lv)*K,H=170,rings=[3,4,4,5][lv-1],T=.42,ST=.17;
  for(let k=0;k<10;k++){const an=rnd(0,TAU),r=rnd(10,60)*K;kS('circle_05',k%3?'#5ff0ff':'#e0ffff',p.x+Math.cos(an)*r,p.y-10+Math.sin(an)*r*.5,rnd(5,8),k*.02,T-k*.015,{vx:rnd(-20,20),vy:-(H-20)/(T-k*.01),drag:0,core:.7,a:.9,fout:.2})}
  add({k:'kHexPanel2',ox:p.x,oy:p.y-H+30,a:Math.PI/2,R:0,rc:12*K,rows:4,cells:hexCells(Math.PI/2,3,4),gv:300,T:T+.1+rings*ST,D:0,hits:[{t:T*.6,u:0,v:0},{t:T*.9,u:0,v:0}],dur:T+.25+rings*ST,t:3});
  kS('flare_01','#5ff0ff',p.x,p.y-H,60*K,0,T,{s0:30,s1:240*K,a:.45,fin:.9,fout:.05});kS('flare_01','#5ff0ff',p.x,p.y-H,240*K,T,rings*ST+.1,{s0:200*K,a:.4,fin:.1,fout:.3});kS('circle_05','#0a2a30',p.x,p.y,R*2.4,0,T+rings*ST+.6,{ground:1,blend:'source-over',sy:.45,a:.4,s0:R*.6,fin:.3,fout:.3});
  const ps=[],rain=[];for(let r=0;r<rings;r++){const rr=(50+(R-50)*r/(rings-1||1)),n=6+r*4,d=T+r*ST;isWave(p.x,p.y,rr*.5,rr*1.05,48*K,d+.24,.5,.45);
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
window.__agBr=F;window.__skLen=()=>SK.list.length;
})();
