/* ===== 요원 전용 스킬 갈래 연출 시안 1묶음(2026-12-09, 실험실 전용) =====
   베스퍼, 레퀴엠, 저지 갈래 3개씩. 요원 전용 스킬마다 성격이 달라서 갈래도 그 요원 스킬에서 갈라져 나옴(무기 계열 갈래를 같이 쓰지 않음)
   원칙
   - 같은 요원의 기본 스킬 부품(승인된 그림)을 쓰되, 갈래의 동작(튕김 / 모아서 한 발 / 연사)이 연출의 뼈대가 되게
   - 같은 갈래라도 요원마다 생김새가 다르게(베스퍼 황혼 장막, 레퀴엠 깃털과 관통 빛줄기, 저지 금빛 벼락)
   - 선 고리, 화면 어둡게 하기 없음. 흔들림 1 이하
   - 피해는 시안 확인용(기본 스킬과 같은 크기) */
(function(){
const AG=id=>{try{const i=AGENTS.findIndex(a=>a.id===id);if(i>=0)agentIndex=i}catch(_){}};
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
  if(age<T){const u=easeIn(age/T),hx=sx+(o.x-sx)*u,hy=sy+(o.y-sy)*u,tl=Math.min(150*S,L*u+20);drawStreak(c,sVsStreak(),hx-Math.cos(ang)*tl/2,hy-Math.sin(ang)*tl/2,ang,tl,16*S,.9);glow(c,'#ffffff',hx,hy,9*S,1);glow(c,'#ff9fd6',hx,hy,30*S,.7);c.globalCompositeOperation='source-over';return}
  const u=age-T;if(!o.hit){o.hit=1;sparks(o.x,o.y-4,'#ffe0f0',o.big?18:9,o.big?420:300,{dir:-Math.PI/2,spread:Math.PI*1.2,life:1});for(let i=0;i<(o.big?10:4);i++)part({kind:'mote',x:o.x+rnd(-20,20)*S,y:o.y-rnd(0,10),vx:rnd(-20,20),vy:-rnd(40,120),life:rnd(.6,1.1),color:'#ffc8e8',size:rnd(1.2,2),drag:.8});o.pf=mkPuffs(srand(o.seed||7),o.big?7:4,50*S,{d0:.1,d1:1,r:.4});if(o.big){hitStopFx(36);shake=Math.max(shake,1)}}
  if(u<.12){const k=1-u/.12;glow(c,'#ffffff',o.x,o.y-6,(18+20*(1-k))*S,.8*k)}
  if(u<.5){const k=1-u/.5;glow(c,'#ff8fd0',o.x,o.y-6,(34+40*u*2)*S,.4*k);c.save();c.translate(o.x,o.y);c.scale(1,.45);glow(c,'#ffae84',0,0,(60+50*u*2)*S,.3*k);c.restore()}
  if(u<.7&&o.pf){c.globalCompositeOperation='source-over';snowDust(c,o.x,o.y,o.pf,u/.7,1,10,.4,sRqSmoke)}c.globalCompositeOperation='source-over'};
const vMeteor=(x,y,dl,K,P,big)=>{add({k:'vsMeteor',x,y,S:(big?1.5:.9)*K,big,ang:1.2+rnd(-.12,.12),seed:(Math.random()*999)|0,T:.2,delay:dl,dur:.95,t:3});kAreaHit(x,y,(big?70:34)*K,dl+.2,(big?44:14)*P,'#e2ccff',big?14:0)};
// 레퀴엠 터짐: 흰 심 → 보랏빛 꽃피움 → 검은 보랏빛 연기 덩이가 부풀며 퍼짐(기본 스킬 레일건 착탄과 같은 결)
R.rqBloom=(c,o,q,age)=>{const r=o.r;if(!o.pf){o.pf=mkPuffs(srand(o.seed||3),o.big?8:5,r*1.5,{d0:.1,d1:1.05,r:.3,sw:.5,fy:.7});sparks(o.x,o.y-10,'#d8c0ff',o.big?14:7,o.big?420:300,{life:1});if(o.big)hitStopFx(30)}
  c.globalCompositeOperation='lighter';if(age<.12){const k=1-age/.12;glow(c,'#ffffff',o.x,o.y-10,r*(.35+.4*(1-k)),k)}if(age<.5){const k=1-easeIn(age/.5);glow(c,'#a86aff',o.x,o.y-10,r*(.8+age*1.6),.5*k)}
  c.globalCompositeOperation='source-over';snowDust(c,o.x,o.y-10,o.pf,clamp(age/o.dur,0,1),o.big?1.2:.9,12,.7,sRqSmoke);c.globalCompositeOperation='source-over'};
const rqB=(x,y,r,dl,big)=>add({k:'rqBloom',x,y,r,big,seed:(Math.random()*999)|0,delay:dl,dur:big?1.1:.8,t:3});
// 깃털 혼: 검은 깃털 하나가 보랏빛 꼬리를 끌며 휘어 날아가 꽂힘
R.rqWisp=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);if(age>o.T+.05)return;const e=o.e;if(e&&e.hp>0){o.tx=e.x;o.ty=e.y-18}const bend=o.bend,mx=(o.x+o.tx)/2-(o.ty-o.y)*bend,my=(o.y+o.ty)/2+(o.tx-o.x)*bend,
  P=t=>{const a=1-t;return [a*a*o.x+2*a*t*mx+t*t*o.tx,a*a*o.y+2*a*t*my+t*t*o.ty]},ee=1-Math.pow(1-u,2),[x,y]=P(ee),[x0,y0]=P(Math.max(0,ee-.18));c.globalCompositeOperation='lighter';
  const ang=Math.atan2(y-y0,x-x0),tl=Math.hypot(x-x0,y-y0)+6;drawStreak(c,sRqStreak(),(x+x0)/2,(y+y0)/2,ang,tl,10,.85);glow(c,'#9a5cff',x,y,22,.6);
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
  vMeteor(tx,ty,hi+T-.55,K,P*1.3,true)};
// 2 더스크폴: 장막이 펼쳐졌다가 가운데로 빨려 들며 적을 끌어모음(노을빛이 한 점으로 짙어짐) → 모인 자리에 큰 저녁별이 떨어져 터짐
F.v2=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),t=sgNear(300,1)[0]||{x:p.x,y:p.y-170,hp:0};const a=Math.atan2(t.y-p.y,t.x-p.x),hi=kShot(a,t.x,t.y-8,'#e2ccff',0,{s:1.25,mcol:'#ffc39a',L:130,w:3}),R=(140+10*lv)*K,tx=t.x,ty=t.y,C=hi+.95;
  vHit(tx,ty,hi,K);vDusk(tx,ty,R,hi+.05,.75,4,14);
  vDusk(tx,ty,R*.55,hi+.5,.55,5,6);
  for(let k=0;k<16;k++){const an=rnd(0,TAU),r=rnd(.7,1)*R;kS('flare_01',k%2?'#ffe2c8':'#c9a6ff',tx+Math.cos(an)*r,ty+Math.sin(an)*r*.62-6,16,hi+.35+k*.015,.6,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1,drag:0,rot:false})}
  kS('flare_01','#ffd0b0',tx,ty-6,40,hi+.4,.55,{s0:20,s1:120*K,fin:.9,fout:.1});
  add({k:'kLater',dur:.05,delay:hi+.4,fn:()=>live().filter(e=>e.type!=='boss'&&Math.hypot(e.x-tx,e.y-ty)<R*1.05).forEach(e=>{const d=Math.hypot(e.x-tx,e.y-ty);if(d>20)kHitD(e,e.x+(e.x-tx),e.y+(e.y-ty),Math.min(d-18,120),0,0,'#e2ccff')}),t:3});
  vMeteor(tx,ty,C-.2,K*1.2,P*2,true);vDusk(tx,ty,R*.7,C,1.3,9,10);kAreaHit(tx,ty,R*.7,C,60*P,'#e2ccff',20)};
// 3 애프터글로우: 특수탄을 여러 적에게 나눠 쏴서 적마다 작은 장막이 피어남 → 장막들이 함께 두 번 크게 빛나며 안의 적을 태움 → 장막마다 작은 별이 떨어져 마무리
F.v3=lv=>{AG('vesper');const K=SG_K[lv-1],P=KP(lv),n=[3,4,5,6][lv-1],ts=sgNear(340,n);if(!ts.length)return;const R=(62+5*lv)*K,spots=[];
  ts.forEach((e,i)=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x,e.y-8,'#e2ccff',i*.1,{s:.95,mcol:'#ffc39a',L:110,w:2.6});vHit(e.x,e.y,hi,K*.8);kDmg(e,hi,30*P,'#e2ccff',p.x,p.y,6);vDusk(e.x,e.y,R,hi+.04,2.3,10+i,9);spots.push({x:e.x,y:e.y})});
  const T0=n*.1+.6;[0,.55].forEach((dd,j)=>spots.forEach((s2,i)=>{const d=T0+dd+i*.02;kS('flare_01','#ffc39a',s2.x,s2.y-6,R*1.4,d,.35,{s0:R*.4,a:.45,fin:.25,fout:.6});kS('flare_01','#c9a6ff',s2.x,s2.y-6,R*1.9,d+.04,.4,{s0:R*.6,a:.3,fin:.3,fout:.6});kSpray(s2.x,s2.y-6,8,-Math.PI/2,Math.PI,240,'#ffd8c0',d,{life:.3,L:16});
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
    c.globalCompositeOperation='lighter';glow(c,'#8a4aff',x,y,L*.7,.42*Math.min(1,a/.15));const tx2=o.x+Math.cos(th-.25)*rr,ty2=o.y-20+Math.sin(th-.25)*rr*.55;drawStreak(c,sRqStreak(),(x+tx2)/2,(y+ty2)/2,Math.atan2(y-ty2,x-tx2),Math.hypot(x-tx2,y-ty2)+8,7,.45*(1-sk));c.globalCompositeOperation='source-over';c.save();c.translate(x,y);c.rotate(th+Math.PI*(s2.w>0?1:0));c.globalAlpha=Math.min(1,a/.15)*(1-sk*.6)*SK.am;c.drawImage(rqF(s2.n),-W/2,-L/2,W,L);c.restore()}c.globalAlpha=1};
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
  const nE=[4,5,6,7][lv-1],step=Math.min(110,(Lb-Math.hypot(t.x-p.x,t.y-p.y))/(nE+.5));for(let k=1;k<=nE;k++){const x=t.x+ca*step*k,y=t.y+sa*step*k,d=H+.12+k*.07,r=(54-k*3)*K;rqB(x,y,r,d,false);kS('flare_01','#ffffff',x,y-8,90*K,d,.14,{s0:20});kS('flare_01','#b07aff',x,y-8,160*K,d,.35,{s0:30,a:.7});kS('scorch_01','#9a4aff',x,y-8,140*K,d,.4,{core:.6,s0:24});feathers(x,y,4,K*.9,d,ang,2.4);kAreaHit(x,y,r*.9,d,40*P,'#c8a0ff',8)}
  const bk=[];for(let k=0;k<24;k++){const u=rnd(-.15,1),x=p.x+ca*Lb*u*.98+rnd(-20,20),y=p.y+sa*Lb*u*.98+rnd(-20,20);bk.push({x,y:y-10,vx:rnd(-50,50),vy:rnd(-90,-20),d:H+.05+u*.3,T:rnd(1,1.5),sz:rnd(16,24)*K,rot:rnd(-1.5,1.5),ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:bk,dur:H+2,t:3})};
// 6 엘레지: 한 발로 표적을 꿰뚫은 뒤 검은 깃털이 쏟아지며 표적 둘레를 회오리처럼 돎(안의 적을 계속 벰) → 끝에 깃털이 가운데로 휘감겨 빨려 들어 → 크게 검게 터지며 깃털 기둥이 위로 솟음
F.r3=lv=>{AG('requiem');const T=1.8+.25*lv;if(!sgNear(460,1)[0]||!lock('r3',T+1.2))return;const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0],F0=.3,H=F0+.05,R=(110+10*lv)*K,tx=t.x,ty=t.y;
  add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F:F0,K,r:58*K,L:Math.hypot(t.x-p.x,t.y-p.y)+60,lv,pierce:[],dur:F0+1.1,t:3});kDmg(t,H,120*P,'#d8b0ff',p.x,p.y,14);rqB(tx,ty,70*K,H,false);
  kS('smoke_08','#2a1838',tx,ty,R*2,H+.05,T,{ground:1,blend:'source-over',a:.42,s0:R*.8,spin:.25,fin:.25,fout:.4});
  const n=[22,26,30,36][lv-1],ps=[];for(let k=0;k<n;k++)ps.push({a:rnd(0,TAU),r:rnd(.35,1)*R,w:(k%2?1:-1)*rnd(1.6,2.6)*(k%3?1:-1)*-1,d:k*.03,sz:rnd(22,32)*K,n:k%6,ph:rnd(0,6)});ps.forEach(q=>q.w=Math.abs(q.w));
  add({k:'rqOrbit',x:tx,y:ty,R,T,ps,delay:H+.05,dur:T,t:3});
  const fall=[];for(let k=0;k<Math.round(n*.6);k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R;fall.push({x:tx+Math.cos(an)*rr,y:ty+Math.sin(an)*rr*.6-rnd(140,200),vx:rnd(-30,30),vy:rnd(200,260),d:H+.05+k*.05,T:rnd(.8,1.1),sz:rnd(24,32)*K,rot:rnd(-1,1),ph:rnd(0,6)})}add({k:'rqFeather',x:tx,y:ty,ps:fall,dur:H+2.4,t:3});
  const ticks=Math.round(T/.35);for(let k=0;k<ticks;k++){const d=H+.35+k*.35;kAreaHit(tx,ty,R,d,12*P,'#c8a0ff',0);const an=rnd(0,TAU),rr=rnd(.3,.9)*R;rqB(tx+Math.cos(an)*rr,ty+Math.sin(an)*rr*.55,24*K,d,false)}
  const E=H+.05+T;rqB(tx,ty,R*.9,E,true);kS('scorch_01','#9a4aff',tx,ty-8,250*K,E,.55,{core:.65,s0:40});kAreaHit(tx,ty,R*.85,E,70*P,'#c8a0ff',18);add({k:'kLater',dur:.05,delay:E,fn:()=>{fuShake(1);hitStopFx(44)},t:3});
  const up=[];for(let k=0;k<20;k++)up.push({x:tx+rnd(-18,18),y:ty-10,vx:rnd(-70,70),vy:-rnd(260,420),d:E+k*.01,T:rnd(1,1.4),sz:rnd(22,30)*K,rot:rnd(-1,1),ph:rnd(0,6)});add({k:'rqFeather',x:tx,y:ty,ps:up,dur:E+1.6,t:3});
  kS('trace_05','#9a5cff',tx,ty-6,320*K,E,.5,{ang:Math.PI,anc:.06,sx:.55,a:.55,fin:.05,fout:.6,s0:120*K})};

/* ---------- 저지: 금빛 벼락 ---------- */
// 7 센텐스: 연사로 표적들에게 금빛 낙인을 하나씩 쌓음(맞을 때마다 표적 위 낙인 빛이 커짐) → 낙인 3개가 찬 적부터 차례로 판결 벼락(쌓아서 터뜨리는형)
F.j1=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),ts=sgTop(380,[2,3,3,4][lv-1]);if(!ts.length)return;const dt=.08,pts=[],cnt=new Map(),brands=new Map();let k=0,last=0;
  for(let r=0;r<3;r++)ts.forEach(e=>{const a=Math.atan2(e.y-p.y,e.x-p.x),hi=kShot(a,e.x+rnd(-4,4),e.y-8,'#ffe2a0',.1+k*dt,{s:.85,mcol:'#ffd27a',L:100,w:2.6});k++;const c=(cnt.get(e)||0)+1;cnt.set(e,c);
    kS('muzzle_02','#ffd27a',e.x,e.y-8,50,hi,.12,{s0:18,ang:a+Math.PI/2,anc:.85,core:.5});kDmg(e,hi,16*P,'#ffe2a0',p.x,p.y,4);
    (brands.get(e)||brands.set(e,[]).get(e)).push(hi);kSpray(e.x,e.y-(e.r||10)-30,4+c*2,-Math.PI/2,Math.PI,200,'#ffe2a0',hi,{life:.25,L:12});
    if(c===3){pts.push({e,x:e.x,y:e.y,t:hi+.12,s:1,br:50*K,big:true});kAreaHit(e.x,e.y,(64+6*lv)*K,hi+.12,56*P,'#ffcf6a',20);last=hi+.12}});
  brands.forEach((hs,e)=>add({k:'jBrand',e,x:e.x,y:e.y,hits:hs,dur:hs[hs.length-1]+.2,t:3}));
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.1,K,lv,seed:7,dur:last+1.05,t:3})};
// 8 버딕트: 가장 센 적 하나에 선고(금빛 빛줄기가 오래 내려와 짙어지고 빛 티끌이 모임) → 아주 큰 판결 벼락 한 번 → 둘레를 따라 여진 벼락이 차례로 돎
F.j2=lv=>{AG('judge');const K=SG_K[lv-1],P=KP(lv),e=sgNear(320,1)[0];if(!e)return;const C=.7,pts=[];
  kS('trace_05','#ffcf6a',e.x,e.y-6,360*K,0,C+.05,{follow:e,ang:Math.PI,anc:.06,sx:.7,a:.45,fin:.5,fout:.1,s0:140*K});
  for(let k=0;k<14;k++){const an=rnd(0,TAU),r=rnd(60,110)*K;kS('circle_05','#ffe2a0',e.x+Math.cos(an)*r,e.y-10+Math.sin(an)*r*.6,rnd(7,10),k*.04,C-k*.04,{vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*1.1,drag:0,core:.6,a:.9,fout:.1})}
  pts.push({e,x:e.x,y:e.y,t:C,s:1.6,br:84*K,big:true});kAreaHit(e.x,e.y,(90+8*lv)*K,C,150*P,'#ffcf6a',28);
  const n=[5,6,7,8][lv-1],R=(78+6*lv)*K;for(let k=0;k<n;k++){const an=k/n*TAU-Math.PI/2,x=e.x+Math.cos(an)*R,y=e.y+Math.sin(an)*R*.7,tt=C+.3+k*.07;pts.push({e:null,x,y,t:tt,s:.7,br:30*K});kAreaHit(x,y,36*K,tt,22*P,'#ffcf6a',8)}
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.3,K,lv,seed:13,dur:C+.3+n*.07+1.05,t:3})};
// 9 둠즈데이: 가장 센 적 자리에 금빛 심판의 장이 열림(바닥이 금빛으로 달아오름) → 장 안에 금빛 벼락이 비처럼 계속 떨어짐 → 마지막 큰 판결 벼락(장판 지속형)
F.j3=lv=>{AG('judge');const T=1.6+.2*lv;if(!sgNear(300,1)[0]||!lock('j3',T+1.4))return;const K=SG_K[lv-1],P=KP(lv),e0=sgNear(300,1)[0];const R=(120+10*lv)*K,tx=e0.x,ty=e0.y,pts=[];
  kS('circle_05','#ffcf6a',tx,ty,R*2.3,0,T+.6,{ground:1,a:.32,sy:.55,s0:R*.6,fin:.25,fout:.3});kS('scorch_02','#ffb43a',tx,ty,R*1.8,.1,T+.4,{ground:1,a:.25,sy:.5,s0:R,fin:.3,fout:.3});
  for(let k=0;k<16;k++)kS('circle_05','#ffe2a0',tx+rnd(-R,R),ty+rnd(-R*.6,R*.6),rnd(6,9),rnd(0,T),.8,{vy:-rnd(30,70),drag:.5,core:.6,a:.8,fin:.2,fout:.4});
  const n=[8,10,12,15][lv-1];for(let k=0;k<n;k++){const an=rnd(0,TAU),rr=Math.sqrt(Math.random())*R*.85,x=tx+Math.cos(an)*rr,y=ty+Math.sin(an)*rr*.65,tt=.3+k*(T-.4)/n;pts.push({e:null,x,y,t:tt,s:.6,br:28*K});kAreaHit(x,y,34*K,tt,16*P,'#ffcf6a',4)}
  const FN=T+.2;pts.push({e:e0,x:tx,y:ty,t:FN,s:1.3,br:70*K,big:true});kAreaHit(tx,ty,R*.75,FN,70*P,'#ffcf6a',24);
  add({k:'jSmite',x:p.x,y:p.y,pts,c0:.2,K,lv,seed:21,dur:FN+1.05,t:3})};

/* ===================== 2묶음(2026-12-09): 아이언사이드, 이지스, 블랙박스 ===================== */
R.kHexPanel2=(c,o,q,age)=>{const a=o.a,cx=Math.cos(a),cy=Math.sin(a),px=-cy,py=cx,rc=o.rc,W=rc*1.74,Hh=rc*1.5,f=clamp((o.dur-age)/.25,0,1),pu=clamp((age-o.T)/.16,0,1),push=o.D*(1-Math.pow(1-pu,3)),br=age-(o.T+.16);c.save();c.globalCompositeOperation='lighter';
  for(const h of o.cells){const lat=(h.col+(h.row%2?.5:0))*W,ht=(h.row-(o.rows-1)/2)*Hh,dist=Math.hypot(lat,ht),grow=clamp((age-dist/o.gv)/.12,0,1);if(grow<=0)continue;const bend=o.R-lat*lat*.004;
    let x=(o.ox??p.x)+cx*(bend+push)+px*lat,y=(o.oy??p.y)-30+(cy*(bend+push)+py*lat)*.82+ht*.9,rot=0,al=f*grow*(.6+.25*Math.sin(age*7+h.r*6));if(br>0){const v=1-Math.exp(-3*br);x+=h.vx*v/3;y+=h.vy*v/3+260*br*br;rot=h.sp*br;al*=clamp(1-br/.55,0,1)}if(al<=.01)continue;
    let rp=0;for(const t of o.hits){const dt=age-t.t;if(dt>0&&dt<.4){const d=Math.hypot(lat-t.u,ht-t.v),w=Math.abs(d-dt*260);if(w<22)rp=Math.max(rp,(1-w/22)*(1-dt/.4))}}
    const rr=rc*.86*grow,g=c.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(${150+100*rp|0},255,250,${al*(.35+.6*rp)})`);g.addColorStop(.7,`rgba(50,210,230,${al*.5})`);g.addColorStop(1,`rgba(120,250,255,${al*.85})`);c.fillStyle=g;c.save();c.translate(x,y);c.rotate(rot);c.beginPath();for(let k=0;k<6;k++){const an=Math.PI/6+k*Math.PI/3;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.92)}c.closePath();c.fill();c.restore()}
  if(br<0&&age>.1)glow(c,'#5ff0ff',(o.ox??p.x)+cx*(o.R+push),(o.oy??p.y)-30+cy*(o.R+push)*.82,o.rows*Hh*1.3,f*.3);c.restore()};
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
// 2 파일 벙커: 판이 한 줄로 접혀 길쭉한 육각 쐐기가 됨 → 쐐기가 앞으로 길게 박혀 나가며 줄 위의 적을 꿰뚫고 밀어붙임 → 끝에서 쐐기가 터지며 육각 파편 폭발
F.i2=lv=>{AG('ironside');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),a=t.a,cx=Math.cos(a),cy=Math.sin(a),n=[5,6,7,8][lv-1],rc=12*K,T=.32,step=(34+3*lv)*K,R0=40*K,Lw=R0+step*n;
  // 손 앞에 판이 짜였다가 한 칸씩 앞으로 이어 붙으며 쐐기가 길게 뻗음(뒤에서 앞으로)
  for(let k=0;k<n;k++){const d=T*.4+k*.045,ox=p.x+cx*(R0+step*k),oy=p.y+cy*(R0+step*k)*.82,sz=1-k/(n*1.6);
    add({k:'kHexPanel2',ox,oy,a,R:0,rc:rc*sz,rows:k<n-1?2:1,cells:hexCells(a,1,k<n-1?2:1),gv:600,T:T+.18-d+.04*k,D:24*K,hits:[{t:.05,u:0,v:0}],delay:d,dur:T+.6-d+.05*k,t:3});
    kS('flare_01','#9ff8ff',ox,oy-30,60*K*sz,d,.3,{s0:20,a:.6})}
  kS('trace_01','#5ff0ff',p.x+cx*Lw/2,p.y-30+cy*Lw/2*.82,Lw*1.9,T*.4,.5,{ang:a+Math.PI/2,sx:.35,core:.6,a:.7,fout:.4});
  live().filter(e=>{const vx=e.x-p.x,vy=e.y-p.y,al=vx*cx+vy*cy;return al>0&&al<Lw+40&&Math.abs(-vx*cy+vy*cx)<rc*2.4+(e.r||0)}).forEach(e=>{const al=(e.x-p.x)*cx+(e.y-p.y)*cy,h=T*.4+clamp((al-R0)/step,0,n)*.045+.05;add({k:'kPush',e,x:e.x,y:e.y,dx:cx,dy:cy,dist:60,T:.16,dur:.2,delay:h,dmg:110*P,col:'#bff8ff',t:3});kS('flare_01','#ffffff',e.x,e.y-10,80,h,.12,{s0:18});kSpray(e.x,e.y-10,8,a,.5,380,'#9ff8ff',h,{life:.22,L:26})});
  const ex=p.x+cx*Lw,ey=p.y-30+cy*Lw*.82,B=T*.4+n*.045+.3;hexShatter(ex,ey,K*1.4,B,18,true);for(let k=0;k<n;k+=2)hexShatter(p.x+cx*(R0+step*k),p.y-30+cy*(R0+step*k)*.82,K*.7,B+.04+k*.02,4,false);
  kS('scorch_03','#3fe0d0',ex,ey+20,200*K,B,.45,{core:.6,s0:40});kAreaHit(ex,ey+30,(70+8*lv)*K,B,50*P,'#bff8ff',30);add({k:'kLater',dur:.05,delay:B,fn:()=>{fuShake(1);hitStopFx(44)},t:3})};
// 3 미러 셀: 벌집 판이 작은 판 여러 장으로 갈라져 가까운 적마다 하나씩 날아가 앞을 막아섬 → 판마다 동시에 반격 충격을 터뜨려 적을 튕겨 냄 → 작은 판들이 각각 깨짐
F.i3=lv=>{AG('ironside');const K=SG_K[lv-1],P=KP(lv),ts=sgNear(260,[3,4,5,6][lv-1]);if(!ts.length)return;const rc=10*K,T=.5;
  ts.forEach((e,i)=>{const a=Math.atan2(e.y-p.y,e.x-p.x),d=Math.hypot(e.x-p.x,e.y-p.y),ox=e.x-Math.cos(a)*50*K,oy=e.y+30-Math.sin(a)*50*K*.82,dl=i*.04;
    kS('circle_05','#9ff8ff',p.x,p.y-30,14*K,dl,.25,{vx:(ox-p.x)/.25,vy:(oy-30-p.y+30)/.25,drag:0,core:.6,a:.9});
    add({k:'kHexPanel2',ox,oy,a,R:20*K,rc,rows:3,cells:hexCells(a,1,3),gv:300,T:T-dl,D:40*K,hits:[{t:.3,u:0,v:0}],delay:dl,dur:T+.7,t:3});
    const h=T+.1;add({k:'kPush',e,x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a),dist:70,T:.2,dur:.25,delay:h,dmg:70*P,col:'#bff8ff',t:3});kS('flare_01','#e0ffff',e.x,e.y-14,110*K,h,.16,{s0:24});kSpray(e.x,e.y-14,10,a,.8,380,'#9ff8ff',h,{life:.25,L:24});hexShatter(e.x-Math.cos(a)*20,e.y-14,K*.8,T+.2,5,false)});
  add({k:'kLater',dur:.05,delay:T+.1,fn:()=>{fuShake(1);hitStopFx(30)},t:3})};

// --- 이지스 수호 방벽: 일러스트 방패 + 푸른 번개 ---
const aegisDrop=(x,y,K,P,T1,R,h,pulses,D)=>{add({k:'kShieldArt',x,y,h,H:420,T1,pulses,dur:D,t:3});kS('flare_01','#ffffff',x,y-30,240*h/(150*K),T1,.2,{s0:50});kS('scorch_02','#9fc8ff',x,y-10,R*2,T1,.4,{core:.6,s0:50,sy:.7});kRocks(x,y,10,420,T1,{c1:'#8a90a8',c2:'#2a2e40'});kSpray(x,y-10,26,0,Math.PI,520,'#cfe6ff',T1,{life:.35,L:34});
  for(let k=0;k<10;k++){const an=k/10*TAU;kS('smoke_07','#8a90a8',x,y,R,T1+.02,.8,{ground:1,blend:'source-over',a:.4,vx:Math.cos(an)*240,vy:Math.sin(an)*190,drag:3,s0:40,ang:an})}kAreaHit(x,y,R,T1,60*P,'#cfe6ff',60);add({k:'kLater',dur:.05,delay:T1,fn:()=>{fuShake(1);hitStopFx(40)},t:3})};
const bolt=(x1,y1,x2,y2,dl,w)=>add({k:'kStreak',x:x2,y:y2,ps:[{x:x1,y:y1,vx:(x2-x1)/.06,vy:(y2-y1)/.06,d:dl,T:.06,L:Math.hypot(x2-x1,y2-y1),k:.2,w:w||3,col:'#cfe6ff',g:0,dr:0}],dur:dl+.25,t:3});
const zap=(x,y,e,dl,P,dmg)=>{kArc(x,y-60,e.x,e.y-14,'#cfe6ff',dl,.08);kArc(x,y-60,e.x,e.y-14,'#9fd0ff',dl+.04,.08);kS('flare_01','#e6f2ff',e.x,e.y-10,70,dl,.14,{s0:20});kSpray(e.x,e.y-10,6,Math.atan2(e.y-y,e.x-x),.6,320,'#cfe6ff',dl,{life:.22,L:22});kHitD(e,x,y,18,dl,dmg,'#cfe6ff')};
// 4 트리니티: 방패 셋이 삼각형으로 차례로 떨어져 꽂힘 → 방패끼리 푸른 번개가 이어져 삼각 안을 가두고 → 안의 적을 번개가 계속 지짐 → 마지막에 셋이 함께 번개를 터뜨림
F.a1=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),cx0=p.x+Math.cos(t.a)*110,cy0=p.y+Math.sin(t.a)*90,R=(90+8*lv)*K,D=2.2;if(!lock('a1',D+.6))return;
  const sh=[0,1,2].map(k=>{const an=t.a+k/3*TAU;return {x:cx0+Math.cos(an)*R,y:cy0+Math.sin(an)*R*.75,T1:.3+k*.14}});
  sh.forEach(s2=>aegisDrop(s2.x,s2.y,K,P*.6,s2.T1,60*K,110*K,[1.2,1.7],D));
  const L0=.75;for(let r=0;r<5;r++)sh.forEach((s2,k)=>{const o=sh[(k+1)%3],d=L0+r*.28;kArc(s2.x,s2.y-70*K,o.x,o.y-70*K,r%2?'#9fd0ff':'#e6f2ff',d,.1);});
  for(let r=0;r<4;r++)add({k:'kLater',dur:.05,delay:L0+.1+r*.32,fn:()=>{live().filter(e=>Math.hypot(e.x-cx0,e.y-cy0)<R*.9).slice(0,8).forEach(e=>zap(cx0,cy0,e,0,P,14*P))},t:3});
  sh.forEach(s2=>{kS('flare_01','#bfe0ff',s2.x,s2.y-80*K,200,D-.4,.22,{s0:40});kSpray(s2.x,s2.y-80*K,16,0,Math.PI,420,'#cfe6ff',D-.4,{life:.3,L:26})});kAreaHit(cx0,cy0,R,D-.4,40*P,'#cfe6ff',30);add({k:'kLater',dur:.05,delay:D-.4,fn:()=>{fuShake(1);hitStopFx(34)},t:3})};
// 5 헤븐폴: 앞쪽 하늘에서 아주 큰 방패 하나가 천천히 커지며 내려오다(그림자가 먼저 깔림) → 쾅 하고 꽂히며 큰 충격, 흙먼지, 둘레 적을 멀리 날림 → 방패에서 번개가 사방으로 한 번에 뻗음
F.a2=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),x=p.x+Math.cos(t.a)*120,y=p.y+Math.sin(t.a)*95,T1=.6,R=(150+14*lv)*K;
  kS('circle_05','#000000',x,y,R*1.4,0,T1+.1,{ground:1,blend:'source-over',sy:.4,a:.5,s0:R*.3,fin:.9,fout:.1});
  aegisDrop(x,y,K,P*1.6,T1,R,230*K,[T1+.45],T1+1.4);
  live().filter(e=>Math.hypot(e.x-x,e.y-y)<R*1.2).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y)||1;add({k:'kPush',e,x:e.x,y:e.y,dx:(e.x-x)/r,dy:(e.y-y)/r,dist:Math.max(40,R*1.3-r),T:.25,dur:.3,delay:T1,noflash:1,t:3})});
  live().filter(e=>Math.hypot(e.x-x,e.y-y)<R*1.8).slice(0,10).forEach((e,i)=>zap(x,y,e,T1+.45+i*.02,P,30*P));kS('flare_01','#bfe0ff',x,y-120*K,300,T1+.45,.25,{s0:60})};
// 6 스톰 가드: 방패가 요원 앞에 꽂혀 오래 섬 → 서 있는 동안 다가오는 적에게 번개를 쉬지 않고 뿜음(점점 빨라짐) → 끝에 방패가 빛으로 흩어지며 마지막 번개
F.a3=lv=>{AG('aegis');const t=sgAim(),K=SG_K[lv-1],P=KP(lv),D=2.4+.3*lv;if(!lock('a3',D+1.2))return;const x=p.x+Math.cos(t.a)*80,y=p.y+Math.sin(t.a)*64,R=(160+12*lv)*K,T1=.3;
  const ps=[];let tt=T1+.35,g=.42;while(tt<D-.3){ps.push(tt);tt+=g;g=Math.max(.18,g*.88)}
  aegisDrop(x,y,K,P*.7,T1,80*K,140*K,ps,D);
  ps.forEach((pt,i)=>add({k:'kLater',dur:.05,delay:pt,fn:()=>{const es=live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).sort((a1,b1)=>Math.hypot(a1.x-x,a1.y-y)-Math.hypot(b1.x-x,b1.y-y)).slice(0,2+(i>4?1:0));es.forEach(e=>zap(x,y,e,0,P,18*P));kS('flare_01','#bfe0ff',x,y-80*K,140,0,.16,{s0:30})},t:3}));
  live().filter(e=>Math.hypot(e.x-x,e.y-y)<R*1.3).slice(0,12).forEach((e,i)=>zap(x,y,e,D-.3+i*.015,P,30*P));kS('flare_01','#e6f2ff',x,y-60*K,260,D-.3,.25,{s0:50})};

// --- 블랙박스 봉인 상자: 데이터 큐브 + 청록 화소 ---
const cube=(x,y,S,Hh,A,H,EX,dl,dur)=>add({k:'kCube',x,y,s:S,h:Hh,A,H,EX,dur,fin:.05,fout:.22,delay:dl,seed:(Math.random()*1e5)|0,t:3});
// 7 테서랙트: 큰 큐브가 적 무리를 가둔 뒤, 큐브가 세 번 철컥철컥 작아지며 안을 짓누름(줄 때마다 화소가 튀고 피해) → 손톱만 해진 큐브가 화소로 크게 터짐
F.b1=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),t=sgNear(320,1)[0]||sgAim(),x=t.x,y=t.y,R=150*K,A=.45;
  kPixTo(Array.from({length:40},()=>{const a=rnd(0,TAU),r=rnd(60,140)*K;return [x+Math.cos(a)*r,y-64+Math.sin(a)*r*.8]}),x,y-64,0,.45,'#3fe0d0');
  sgNear(900,40).filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,10).forEach(e=>{const r=Math.hypot(e.x-x,e.y-y)||1;if(r>14)add({k:'kPush',e,x:e.x,y:e.y,dx:(x-e.x)/r,dy:(y-e.y)/r/.82,dist:r*.6,T:.5,dur:.55,delay:A,noflash:1,t:3})});
  const sz=[58,44,30,16].map(v=>v*K),st=[0,.55,.9,1.2];sz.forEach((S,k)=>{const d=st[k],nx=k<3?st[k+1]:1.45;cube(x,y,S,64-k*8,k?.06:A,nx-d-(k?.06:A),0,d,nx-d+.05);
    if(k){kS('flare_01','#7ff8ec',x,y-64+k*8,120*K,d,.14,{s0:30});kPixOut(x,y-64+k*8,16,160*K,d,'#3fe0d0');kAreaHit(x,y,R*.7,d,22*P,'#7ff8ec',0);add({k:'kLater',dur:.05,delay:d,fn:()=>hitStopFx(20),t:3})}});
  const C=1.45;kS('flare_01','#ffffff',x,y-40,200,C,.2,{s0:40});kS('scorch_03','#3fe0d0',x,y-30,240*K,C,.45,{core:.6,s0:50});kPixOut(x,y-40,60,320*K,C,'#3fe0d0');kPixOut(x,y-40,30,120*K,C+.25,'#3fe0d0');kAreaHit(x,y,R*.8,C,70*P,'#7ff8ec',26);add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(40)},t:3})};
// 8 그리드락: 화소 줄이 가까운 적들에게 동시에 뻗어 → 적마다 작은 큐브가 짜여 하나씩 가둠 → 차례로 철컥 닫히며 터짐(연쇄)
F.b2=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),ts=sgNear(300,[4,5,6,8][lv-1]);if(!ts.length)return;
  ts.forEach((e,i)=>{kPixTo(Array.from({length:10},()=>[p.x+rnd(-14,14),p.y-30+rnd(-14,14)]),e.x,e.y-20,0,.3,'#3fe0d0');const d=.3,C=.75+i*.09;
    add({k:'kCube',x:e.x,y:e.y+6,s:20*K,h:24,A:.25,H:C-d-.25,EX:.18,dur:C-d+.15,fin:.02,fout:.1,delay:d,seed:(Math.random()*1e5)|0,t:3});add({k:'kPush',e,x:e.x,y:e.y,dx:0,dy:0,dist:0,T:C-d,dur:C-d,delay:d,noflash:1,t:3});
    kS('flare_01','#e6fffb',e.x,e.y-16,110*K,C,.16,{s0:24});kPixOut(e.x,e.y-16,18,180*K,C,'#3fe0d0');kDmg(e,C,60*P,'#7ff8ec',e.x,e.y,0);add({k:'kLater',dur:.05,delay:C,fn:()=>hitStopFx(14),t:3})})};
// 9 오버플로: 큐브가 짜인 뒤 뚜껑이 열리며 안에 쌓인 화소가 넘쳐 흘러 사방으로 쏟아짐(바닥을 따라 청록 화소 물결이 번짐) → 물결에 닿은 적마다 화소가 튀며 피해 → 큐브가 닫히며 마지막 충격
F.b3=lv=>{AG('blackbox');const K=SG_K[lv-1],P=KP(lv),t=sgNear(300,1)[0]||sgAim(),x=t.x,y=t.y,A=.45,EXT=.9,R=(170+14*lv)*K;
  kPixTo(Array.from({length:36},()=>{const a=rnd(0,TAU),r=rnd(60,130)*K;return [x+Math.cos(a)*r,y-64+Math.sin(a)*r*.8]}),x,y-64,0,.45,'#3fe0d0');
  cube(x,y,44*K,64,A,EXT,.55,0,A+EXT+.4);
  for(let w=0;w<3;w++){const d=A+.25+w*.22;for(let k=0;k<16;k++){const an=k/16*TAU+w*.2,v=R*rnd(.8,1.1)/.7;add({k:'kPix',x,y,col:'#3fe0d0',ps:[{x:x,y:y-50,x2:x+Math.cos(an)*v*.7,y2:y+Math.sin(an)*v*.7*.6,d,T:.7,z:rnd(4,7),col:k%4?'#3fe0d0':'#e6fffb'}],dur:d+1,t:3})}
    kS('circle_05','#2fd8c8',x,y,R*2*(.5+w*.25),d,.6,{ground:1,sy:.5,a:.3,s0:R*.4,fin:.2,fout:.6});kAreaHit(x,y,R*(.5+w*.25),d+.3,22*P,'#7ff8ec',8)}
  const C=A+EXT;kS('flare_01','#ffffff',x,y-50,180,C,.2,{s0:40});kPixOut(x,y-50,30,200*K,C,'#3fe0d0');kAreaHit(x,y,R*.5,C,50*P,'#7ff8ec',20);add({k:'kLater',dur:.05,delay:C,fn:()=>{fuShake(1);hitStopFx(36)},t:3})};
window.__agBr=F;
})();
