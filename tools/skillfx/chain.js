
/* ---------- 정밀 사격 계열 단계 견본(실험실 전용, 허락 전에는 TEST에 넣지 않음) ----------
   진화(조준 저격: 저격탄 한 발) → 이중 융합 레일건 → 삼중 융합 퀘이사 → 각성 라그나로크.
   단계마다 모양이 확 달라짐: 한 발 → 굵은 전류 포격과 갈라지는 번개 → 세 줄기가 한 점에 모여 중력 특이점 폭발 → 하늘에서 벼락 포격이 화면 전체에.
   부품은 다듬어 둔 것(고전압, 낙뢰, 번개 사슬, 검은 별)을 쓰되 배치와 크기를 단계마다 새로 짬. */
R.f3dark=(c,o,q,age)=>{const a=age<.15?age/.15:fad3(age,o.dur-.35,o.dur);c.globalCompositeOperation='source-over';soft(c,'#000000',o.x,o.y,o.r,.8*a);c.globalAlpha=1};
// 포격이 지나간 자리에 남는 푸른 잔광(약 0.8초에 걸쳐 가늘어지며 사라짐)
R.f3trail=(c,o,q,age)=>{const dx=o.x2-o.x,dy=o.y2-o.y,L=Math.hypot(dx,dy)||1,n=Math.ceil(L/9),f=Math.pow(1-q,1.5);c.globalCompositeOperation='lighter';for(let i=0;i<=n;i++){const u=i/n,w=Math.pow(Math.sin(Math.PI*Math.min(1,u*1.1)),.4),x=o.x+dx*u,y=o.y+dy*u;glow(c,'#4fb4f0',x,y,(26*f+8)*w,.6*f*w);glow(c,'#dff6ff',x,y,(7*f+2)*w,.8*f*w)}c.globalAlpha=1};
function fad3(t,a,b){return clamp(1-(t-a)/(b-a),0,1)}
// 레일건: 굵은 전류 포격이 화면을 가로지르고, 포격 줄기에서 번개가 옆의 적들에게 갈라져 뻗음
function chainRail(q,s){const b=q.find(c=>c.kind==='beam')||q[0],x=b.x,y=b.y,x2=b.x2??b.x,y2=b.y2??b.y,dx=x2-x,dy=y2-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  add({k:'surge',x,y,x2,y2,r:56,dur:.95,t:3,color:'#bfe6ff'});add({k:'surge',x:x-uy*12,y:y+ux*12,x2:x2+uy*18,y2:y2-ux*18,r:38,dur:1,delay:.16,t:3,color:'#5fb4f0'});add({k:'surge',x:x+uy*12,y:y-ux*12,x2:x2-uy*18,y2:y2+ux*18,r:38,dur:1,delay:.3,t:3,color:'#5fb4f0'});
  add({k:'shot',x,y,x2,y2,kind:'snipe',muz:true,r:24,dur:.7,delay:.15,t:3,color:'#b5edff'});
  // 포격 줄기 옆의 적들(줄기에서 40~170 떨어진)에게 번개가 갈라짐
  const side=enemies.filter(e=>{if(!(e.hp>0))return false;const t=(e.x-x)*ux+(e.y-y)*uy,d=Math.abs((e.x-x)*uy-(e.y-y)*ux);return t>40&&t<L&&d>30&&d<170}).slice(0,9);
  side.forEach((e,i)=>{const t=(e.x-x)*ux+(e.y-y)*uy;add({k:'chainflash',x:x+ux*t,y:y+uy*t,pts:[[x+ux*t*.92,y+uy*t*.92],[e.x,e.y]],r:300,dur:.36,delay:.2+i*.04,t:3,color:'#e9f6ff'});add({k:'thunder',x:e.x,y:e.y,r:30,dur:.4,mini:true,delay:.22+i*.04,t:3,color:'#e9f6ff'})});
  add({k:'thunder',x:x2,y:y2,r:44,dur:.45,mini:true,delay:.18,t:3,color:'#e9f6ff'});hitStopFx(36);shake=Math.max(shake,1)}
// 레일건 한 발(레일건 설계 그대로): 겹친 전류 포격 셋 + 줄기에서 옆 적들로 갈라지는 번개 + 끝점 작은 벼락 + 푸른 잔광. K=크기, dl=지연
function railShot(x,y,x2,y2,K=1,dl=0,side=6){const dx=x2-x,dy=y2-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  add({k:'surge',x,y,x2,y2,r:56*K,dur:.95,delay:dl,t:3,color:'#bfe6ff'});
  add({k:'surge',x:x-uy*12*K,y:y+ux*12*K,x2:x2+uy*18*K,y2:y2-ux*18*K,r:38*K,dur:1,delay:dl+.16,t:3,color:'#5fb4f0'});
  add({k:'surge',x:x+uy*12*K,y:y-ux*12*K,x2:x2-uy*18*K,y2:y2+ux*18*K,r:38*K,dur:1,delay:dl+.3,t:3,color:'#5fb4f0'});
  const sd=enemies.filter(e=>{if(!(e.hp>0))return false;const t=(e.x-x)*ux+(e.y-y)*uy,d=Math.abs((e.x-x)*uy-(e.y-y)*ux);return t>40&&t<L&&d>30&&d<170*K}).slice(0,side);
  sd.forEach((e,i)=>{const t=(e.x-x)*ux+(e.y-y)*uy;add({k:'chainflash',x:x+ux*t,y:y+uy*t,pts:[[x+ux*t*.92,y+uy*t*.92],[e.x,e.y]],r:300,dur:.36,delay:dl+.2+i*.04,t:3,color:'#e9f6ff'});add({k:'thunder',x:e.x,y:e.y,r:30*K,dur:.4,mini:true,delay:dl+.22+i*.04,t:3,color:'#e9f6ff'})});
  add({k:'thunder',x:x2,y:y2,r:44*K,dur:.45,mini:true,delay:dl+.18,t:3,color:'#e9f6ff'})}
const crowd=()=>{const pool=enemies.filter(e=>e.hp>0&&onScreen(e));let best=null,bn=-1;for(const e of pool){const n=pool.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<120).length;if(n>bn){bn=n;best=e}}return best};
// 퀘이사(삼중 융합): 레일건 설계를 셋으로 키움. 부채꼴로 레일건 세 발(중력에 휘듯 가운데로 모이는 각도)이 나간 뒤, 가운데로 한 번 더 두 배 굵기 레일건
function chainQuasar(q,s){const b=q.find(c=>c.kind==='beam')||q[0],c0=crowd(),X=c0?c0.x:(b.x2??b.x),Y=c0?c0.y:(b.y2??b.y),a0=Math.atan2(Y-p.y,X-p.x),L=Math.max(520,Math.hypot(X-p.x,Y-p.y)*1.6);
  [-.32,.32,0].forEach((d,i)=>{const a=a0+d,x2=p.x+Math.cos(a)*L,y2=p.y+Math.sin(a)*L;railShot(p.x,p.y,x2,y2,1,i*.12,4)});
  railShot(p.x,p.y,p.x+Math.cos(a0)*L*1.1,p.y+Math.sin(a0)*L*1.1,1.9,.62,8);
  setTimeout(()=>{shake=Math.max(shake,1);hitStopFx(36)},40);setTimeout(()=>{shake=Math.max(shake,1);hitStopFx(36)},620)}
// 라그나로크(각성): 레일건 설계를 화면 전체로. 화면이 어두워지고 화면 가장자리 여섯 곳에서 레일건이 몰린 적 쪽으로 차례로 교차 사격 → 하늘에서 세 배 굵기 레일건이 내리꽂힘
function chainRagnarok(q,s){const c0=crowd(),X=c0?c0.x:p.x,Y=c0?c0.y:p.y-200;
  for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.55+(i%2?Math.PI:0),sx=X+Math.cos(a)*560,sy=Y+Math.sin(a)*560;{const ox=(i-2.5)*26;railShot(sx+ox,sy,X+ox-Math.cos(a)*420,Y-Math.sin(a)*420,.85,.12+i*.13,3)}}
  railShot(X,Y-760,X,Y+40,2.1,1.05,10);
  setTimeout(()=>{shake=Math.max(shake,1);hitStopFx(34)},150);setTimeout(()=>{shake=Math.max(shake,1);hitStopFx(36)},1060)}
FU.rail=(q,s)=>s.awake?chainRagnarok(q,s):chainRail(q,s);
FU.quasar=(q,s)=>s.awake?chainRagnarok(q,s):chainQuasar(q,s);

/* ---------- 방패 충격 계열 단계 견본(실험실 전용, 4차): 바스티온(이중) → 생텀(삼중) → 이터널(각성) ----------
   참고: 성기사 빛기둥 이펙트(하늘에서 내리꽂는 부드러운 빛기둥, 바닥에서 튀는 빛 물보라), 성역 바닥의 빛 안개.
   하지 말 것 대조: 방패 투척 없음 / 방패 그림 자체를 새로 그리지 않음 / 둥근 선 없음(바닥은 면으로 된 빛 안개) / 화면 어둡게 없음 / 흔들림 1 / 점선 없음.
   단계: 바스티온 = 진화의 빛 안개 바닥이 더 넓게 깔리고 가장자리에서 빛기둥들이 빽빽하게 솟아 성벽이 됨.
         생텀 = 거기에 하늘에서 거대한 빛기둥이 요원 자리로 내리꽂히고, 빛 안개가 더 넓게 퍼짐.
         이터널 = 빛 안개가 화면 끝까지 퍼지면서 성벽이 세 겹으로 솟고, 거대 빛기둥 + 적마다 빛기둥이 내리꽂힘. */
// 밝기(3차): 빛이 머무는 시간을 약 30% 줄여 짧게 번쩍이고 빨리 사라지게.
// 눈 피로 줄이기: 깜빡임과 떨림 없앰, 순백 대신 옅은 푸른빛, 섬광은 갑자기 켜지지 않고 부드럽게 올랐다 내려감, 기둥마다 터지던 작은 섬광 없앰.
// 빛 밝기: 전체를 일괄로 낮추면 빛기둥의 자연스러움이 사라져(사용자 지적) 원래대로 두고, 화면을 하얗게 덮는 큰 섬광만 낮춤
// 밝기 문제(눈 아픔): 빛을 더하기(lighter)로 겹치면 겹친 곳이 새하얗게 타 버림 → 화면 전체를 덮는 빛 안개만 화면 겹치기(screen)로 바꿔 겹쳐도 하얗게 타지 않게(빛기둥은 더하기 그대로 두어 자연스러움 유지). 빛 안개 .9→.8(screen), 성벽 기둥 수는 약 25% 줄임.
const F6A=1;let F6K=1;function g6(c,col,x,y,r,a){glow(c,col,x,y,r,a*F6A*F6K)}function gG(c,col,x,y,r,a){glow(c,col,x,y,r,a*F6A*.78)}  // gG: 금빛은 이터널 밝기 낮춤(F6K)에서 빼서 금색이 남게  // F6K: 효과마다 따로 낮춤(이터널은 생텀 밝기에 맞춤)
function sMist6(){return tex('mist6d',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y);o[0]=222;o[1]=236;o[2]=252;o[3]=0;if(r>=1)return;const n=fbm(u*3.5+11,w*3.5+3,4),hi=clamp((fbm(u*5+5,w*5+9,3)-.55)*3,0,1),edge=clamp((1-r)*2.5,0,1);o[3]=clamp(((.3+.55*n)*(1-r*.4)+hi*.35)*edge,0,1);o[0]=222+33*hi;o[1]=236+19*hi})}
// 눈 피로 줄이기: 가운데가 칼날처럼 하얗던 빛기둥 대신, 속을 넓고 부드럽게 퍼뜨리고 순백을 뺀 빛기둥
function sPillarS(){return tex('pillarS1',256,(u,w,o)=>{const x=u*2-1,ax=Math.abs(x);o[3]=0;if(ax>=1)return;const core=Math.exp(-Math.pow(ax/.32,2))*.8,halo=Math.exp(-Math.pow(ax/.62,2))*.42,flow=.92+.16*(fbm(u*3+3,w*1.1,2)-.5),a=(core+halo)*flow*clamp(w*3,0,1)*clamp((1-ax)*4,0,1);o[0]=208+32*core;o[1]=224+22*core;o[2]=248;o[3]=clamp(a,0,1)})}
function f6pil(c,x,y,w,H,al){if(al<=.02||H<4)return;c.globalAlpha=clamp(al*F6A*F6K,0,1);c.drawImage(sPillarS(),x-w*.55,y-H,w*1.1,H);c.globalAlpha=1}
// 빛 안개 바닥(면): 진화의 성역 바닥을 넓힌 것
R.f6mist=(c,o,q,age)=>{F6K=o.dim||1;const up=1-Math.pow(1-clamp(age/.3,0,1),3),al=age<o.dur-.45?1:clamp((o.dur-age)/.45,0,1),r=o.r*(.35+.65*up);c.globalCompositeOperation='screen';c.save();c.translate(o.x,o.y);c.scale(1,.82);c.rotate(age*.15);c.globalAlpha=.8*al*(o.a||1)*F6A*F6K;c.drawImage(sMist6(),-r,-r,r*2,r*2);if(o.gold){c.globalAlpha=.3*al*F6A;c.drawImage(sSoft('#ffb43c'),-r,-r,r*2,r*2)}c.restore();
  if(age<.26)g6(c,'#dfe9fb',o.x,o.y,Math.min(160,o.r*.55),Math.sin(Math.PI*age/.26)*.28);
  if(al>.3&&Math.random()<.9){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*r;part({kind:'mote',x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d*.82,vx:0,vy:rnd(-120,-60),life:rnd(.5,.9),color:'#eaf3ff',size:rnd(1,1.8),drag:.4})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 빛의 성벽: 가장자리에서 넓고 부드러운 빛기둥들이 서로 겹쳐 솟음(기둥끼리 겹쳐 한 장의 장막처럼)
R.f6wall=(c,o,q,age)=>{F6K=o.dim||1;const n=o.n,H0=o.H;c.globalCompositeOperation='lighter';const L=[];
  // mode: 기본(바스티온, 한꺼번에 솟음) / spiral(생텀: 한 바퀴 돌며 차례로 솟았다가 가운데 빛기둥으로 빨려 들어감) / march(이터널: 금빛 성벽이 바깥으로 밀고 나감)
  const md=o.mode||'',mk=md==='march'?1-Math.pow(1-clamp(age/(o.dur*.8),0,1),2):0,rr=o.r*(md==='march'?(.7+.3*mk):1);
  for(let i=0;i<n;i++){const a=(o.a0||0)+i*TAU/n;let jr=rr*(.95+.1*((i*7.13)%1));const dl=md==='spiral'?(i/n)*.35:(i%3)*.03,t=age-dl;
    let conv=0;if(md==='spiral'&&t>.5)conv=clamp((t-.5)/.25,0,1);jr*=1-.85*conv*conv;
    L.push([o.y+Math.sin(a)*jr*.82,o.x+Math.cos(a)*jr,i,t,conv])}L.sort((p,q)=>p[0]-q[0]);
  for(const[y,x,i,t,conv]of L){if(t<0)continue;const up=1-Math.pow(1-clamp(t/.18,0,1),3),al=(t<o.dur-.5?1:clamp((o.dur-t)/.5,0,1))*(1-conv)*(md==='march'?clamp(t/.25,0,1):1),H=H0*(.7+.3*((i*3.7)%1))*up*(1-conv*.6),fl=1;  /* 눈 피로: 깜빡임 없앰 */
    if(al<=.02)continue;f6pil(c,x,y,o.w,H,.75*al*fl);if(md!=='march')g6(c,o.color||'#d6e6ff',x,y,o.w*.9,.35*al);
    if(o.gold){gG(c,'#ffb43c',x,y,o.w*1.1,.5*al);gG(c,'#ffb43c',x,y-H*.25,o.w*.9,.5*al);gG(c,'#ffa830',x,y-H*.5,o.w*.75,.42*al);gG(c,'#ffa830',x,y-H*.75,o.w*.55,.3*al)}
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 거대 빛기둥: 하늘에서 내리꽂혀 땅에 박힘, 바닥에서 빛 물보라
R.f6beam=(c,o,q,age)=>{F6K=o.dim||1;const D=.12,W=o.w;c.globalCompositeOperation='lighter';
  if(age<D){const k=age/D;f6pil(c,o.x,o.y-(1-k)*200,W*.5,900,.5+.5*k);c.globalCompositeOperation='source-over';return}
  const t=age-D,al=t<o.dur-D-.5?1:clamp((o.dur-D-t)/.5,0,1),wv=1;  /* 눈 피로: 굵기 떨림 없앰 */f6pil(c,o.x,o.y+6,W*wv,1000,.6*al);f6pil(c,o.x,o.y+6,W*.4,1000,.38*al);g6(c,'#dfe9fb',o.x,o.y,W*.8,.32*al);if(o.gold){gG(c,'#ffb43c',o.x,o.y,W*1.2,.55*al);for(let k=0;k<8;k++)gG(c,'#ffb43c',o.x,o.y-k*80,W*.75,.26*al)}
  if(t<.35){const k=t/.35;c.save();c.translate(o.x,o.y);c.scale(1,.5);c.globalAlpha=(1-k)*.5*F6A*F6K;const rr=W*(1+2.2*k);c.drawImage(sCrown(),-rr,-rr,rr*2,rr*2);c.restore();c.globalAlpha=1}
  if(t<.24)g6(c,'#efe6d2',o.x,o.y,W*2.2,Math.sin(Math.PI*t/.24)*.18);
  if(!o.done){o.done=1;sparks(o.x,o.y,'#e6eefb',16,420,{life:.8,size:1.7})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 적마다 내리꽂는 빛기둥(빛 고리, 어둡게 없음)
R.f6strike=(c,o,q,age)=>{F6K=o.dim||1;c.globalCompositeOperation='lighter';for(const P of o.pts){const b=age-P.t;if(b<0||b>.4)continue;const x=P.e&&P.e.hp>0?P.e.x:P.x,y=P.e&&P.e.hp>0?P.e.y:P.y;if(!P.hx){P.hx=x;P.hy=y}
    if(b<.06){f6pil(c,P.hx,P.hy-(1-b/.06)*120,o.w*.5,700,.6);continue}const k=(b-.06)/.34;f6pil(c,P.hx,P.hy+4,o.w*(1-k*.5),700,(1-k)*.75);g6(c,'#dfe9fb',P.hx,P.hy,o.w*.9,(1-k)*.45);gG(c,'#ffb43c',P.hx,P.hy,o.w*1.1,(1-k)*.38);gG(c,'#ffa830',P.hx,P.hy-50,o.w*.7,(1-k)*.32);gG(c,'#ffa830',P.hx,P.hy-120,o.w*.55,(1-k)*.24);
    if(k<.5){c.save();c.translate(P.hx,P.hy);c.scale(1,.5);c.globalAlpha=(1-k*2)*.55*F6A*F6K;const rr=o.w*(.8+1.6*k);c.drawImage(sCrown(),-rr,-rr,rr*2,rr*2);c.restore();c.globalAlpha=1}
    if(!P.sp){P.sp=1;sparks(P.hx,P.hy,'#fff4d6',6,240,{life:.6,size:1.4})}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function f6R(q,d){return (q.find(v=>v.r)||{}).r||d}
function chainBastion(q,s){const R=f6R(q,190)*1.15;add({k:'f6mist',x:p.x,y:p.y,r:R,dur:.95,t:3});add({k:'f6wall',x:p.x,y:p.y,r:R,n:22,w:36,H:120,a0:rnd(0,TAU),dur:.85,delay:.08,t:3});shake=Math.max(shake,1)}
function chainSanctum3(q,s){const R=f6R(q,200)*1.35;add({k:'f6mist',x:p.x,y:p.y,r:R,dur:1.05,t:3});add({k:'f6wall',x:p.x,y:p.y,r:R,n:27,w:38,H:135,a0:rnd(0,TAU),dur:1.0,delay:.2,t:3,color:'#e4ecff',mode:'spiral'});
  add({k:'f6beam',x:p.x,y:p.y,w:96,dur:.85,t:3});add({k:'f6beam',x:p.x,y:p.y,w:150,dur:.45,delay:.8,t:3});shake=Math.max(shake,1)}
function chainEternal(q,s){const R=f6R(q,200);add({k:'f6mist',x:p.x,y:p.y,r:R*2.4,dur:1.25,t:3,dim:.82,a:.4,gold:1});add({k:'f6beam',x:p.x,y:p.y,w:112,dur:1.0,t:3,dim:.82,gold:1});
  [[1.1,22,.12],[1.6,30,.42]].forEach(([m,n,d])=>add({k:'f6wall',x:p.x,y:p.y,r:R*m*1.4,n,w:38,H:150,a0:rnd(0,TAU),dur:.95,delay:d,t:3,dim:.82,color:'#ffe2a6',gold:1,mode:'march'}));
  {const ts=enemies.filter(e=>e.hp>0&&onScreen(e)).sort(()=>Math.random()-.5).slice(0,9);if(ts.length)add({k:'f6strike',x:p.x,y:p.y,w:56,pts:ts.map((e,i)=>({t:.5+i*.05,x:e.x,y:e.y,e})),dur:.5+ts.length*.05+.45,t:3,dim:.82})}
  shake=Math.max(shake,1)}
FU.bulwark=(q,s)=>s.awake?chainEternal(q,s):chainBastion(q,s);
FU.sanctum3=(q,s)=>s.awake?chainEternal(q,s):chainSanctum3(q,s);
/* ---------- 제로 계열 단계 견본(실험실 전용, 2차): 제로(이중) → 크라이오스(삼중) → 엔트로피(각성) ----------
   공통 뼈대: 검은 중력 구체 + 얼음. 단계마다 얼음을 다루는 방식이 다름(같은 계열이면서 다른 스킬).
   제로 = 중력 구체가 적을 끌어당기면 끌려온 적이 얼음 결정에 갇히고, 구체가 꺼지는 순간 한꺼번에 깨짐(끌어당겨 얼림).
   크라이오스 = 중력 구체가 얼음 창을 세 갈래 나선팔로 돌리며 바깥으로 흩뿌려 벰(돌려서 흩뿌림).
   엔트로피 = 화면의 적이 모두 얼어붙음 → 얼음 창들이 나선을 거꾸로 그리며 구체로 빨려 들어가 거대한 얼음 별이 됨 → 별이 터지며 창이 사방으로 곧게 날아가 언 적을 차례로 깸(모아서 터뜨림).
   참고: 던파 소울브링어 냉기 계열, 검귀 각성기의 회오리 검기, 블랙홀 흡인 뒤 동결.
   하지 말 것 대조: 둥근 선 없음 / 점선 없음 / 화면 어둡게 없음 / 흔들림 1 / 밝기는 방패 충격 계열 기준. */
function f7shard(c,x,y,len,dir,al){if(al<=.02)return;const im=sIce(0),k=len/im.bodyLen;c.save();c.translate(x,y);c.rotate(dir-Math.PI/2);c.globalAlpha=al;c.drawImage(im,-im.tipX*k,-im.tipY*k,im.width*k,im.height*k);c.globalCompositeOperation='lighter';c.globalAlpha=al*.18;c.drawImage(im,-im.tipX*k,-im.tipY*k,im.width*k,im.height*k);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
function f7h(i,sd){const v=Math.sin(i*12.9898+sd*78.233)*43758.5453;return v-Math.floor(v)}  // 자연스럽게: 조각마다 고정된 난수(크기, 각도, 늦음)
function f7cut(o,R){o.cut=o.cut||new Set();for(const en of enemies){if(!(en.hp>0)||o.cut.has(en))continue;if(Math.hypot(en.x-o.x,(en.y-o.y)/.82)<R){o.cut.add(en);sparks(en.x,en.y,'#dff6ff',4,200,{life:.6,size:1.4})}}}
// 얼음 나선팔: 바깥으로 퍼짐(크라이오스) 또는 거꾸로 빨려 듦(엔트로피, inward)
R.f7arms=(c,o,q,age)=>{const T=o.T,sd=o.sd??(o.sd=Math.random()*99);const rfAt=e=>o.inward?o.r1+(o.r0-o.r1)*e:o.r0+(o.r1-o.r0)*e;let rmax=0;
  for(let a=0;a<o.arms;a++)for(let j=0;j<o.per;j++){const id=a*31+j,h1=f7h(id,sd),h2=f7h(id+.5,sd),h3=f7h(id+.25,sd),dl=(j/(o.per-1))*.06+h1*.03,tt=age-dl;if(tt<0)continue;
    const k=clamp(tt/T,0,1),e=o.inward?Math.pow(k,1.8):1-Math.pow(1-k,2.2),u=j/(o.per-1),rf=rfAt(e)*(1+(h2-.5)*.07),rr=o.R*rf*(.35+.65*u),th=o.a0+a*TAU/o.arms+o.spin*e+u*1.1+(h3-.5)*.08,
      x=o.x+Math.cos(th)*rr,y=o.y+Math.sin(th)*rr*.82,wob=Math.sin(tt*9+id)*.12,dir=(o.inward?th+Math.PI-.5:th+Math.PI/2+.35)+wob,
      bi=Math.min(1,tt/.1),out=tt<T?1:clamp(1-(tt-T)/(.15+h2*.2),0,1),al=bi*out*(.55+.45*u),ln=o.len*(.65+.55*u)*(.8+.4*h1)*(.6+.4*bi);
    if(al<=.02)continue;f7shard(c,x,y,ln,dir,al);if(tt<T&&Math.random()<.08)part({kind:'mote',x,y,vx:-Math.cos(dir)*40,vy:-Math.sin(dir)*40,life:.35,color:'#dff6ff',size:1.1,drag:.8});if(rf>rmax)rmax=rf}
  if(!o.inward)f7cut(o,o.R*rmax)};
// 동결: 적 위에 각진 얼음 결정이 돋고, 정해진 때에 깨짐
R.f7freeze=(c,o,q,age)=>{const sd=o.sd??(o.sd=Math.random()*99);for(const [n,P] of o.pts.entries()){const b=age-P.t;if(b<0)continue;const x=P.e&&P.e.hp>0?P.e.x:P.x,y=P.e&&P.e.hp>0?P.e.y:P.y;
    if(age<P.brk){const g0=Math.min(1,b/.16),g=g0<1?easeOutBack(g0):1,s=(P.s||16),cnt=2+Math.floor(f7h(n,sd)*3),tilt=(f7h(n+.3,sd)-.5)*.5;
      for(let i=0;i<cnt;i++){const m=cnt>1?i/(cnt-1)-.5:0,tl=tilt+m*.9+(f7h(n*7+i,sd)-.5)*.2,L=s*(1.5+1.1*f7h(n*5+i,sd))*(1-Math.abs(m)*.4)*g;f7shard(c,x+m*s*.9+Math.cos(-Math.PI/2+tl)*L*.6,y+8+Math.sin(-Math.PI/2+tl)*L*.6,L*.6,-Math.PI/2+tl,.95*Math.min(1,g0*1.5))}
      c.globalCompositeOperation='lighter';glow(c,'#bfefff',x,y,s*1.1,.2*g0);c.globalCompositeOperation='source-over'}
    else if(!P.done){P.done=1;const s=(P.s||16);sparks(x,y,'#e6fbff',8,240,{life:.8,size:1.5});
      for(let i=0;i<6;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=rnd(120,260);add({k:'f7chip',x,y:y-s*.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rnd(0,TAU),vr:rnd(-12,12),len:s*rnd(.5,.9),dur:rnd(.35,.55),t:3})}}}};
// 깨진 얼음 조각: 튀어 올랐다 떨어지며 돌다가 사라짐(자연스러운 파쇄)
R.f7chip=(c,o,q,age)=>{const x=o.x+o.vx*age,y=o.y+o.vy*age+260*age*age,al=1-q;f7shard(c,x,y,o.len*(1-q*.4),o.rot+o.vr*age,al*.9)};
// 거대한 얼음 별: 창들이 가운데에서 바깥을 향해 돋아 커짐(엔트로피)
R.f7star=(c,o,q,age)=>{const sd=o.sd??(o.sd=Math.random()*99),n=o.n,al=age<o.dur-.06?1:0;if(al<=0)return;c.globalCompositeOperation='lighter';glow(c,'#bfefff',o.x,o.y,o.L*1.1*Math.min(1,age/.3),.26);c.globalCompositeOperation='source-over';
  for(let i=0;i<n;i++){const h=f7h(i,sd),g0=clamp((age-h*.12)/.26,0,1),g=g0<1?easeOutBack(g0):1;if(g0<=0)continue;const a=o.a0+i*TAU/n+(f7h(i+.4,sd)-.5)*.35+age*.5,L=o.L*g*(.55+.5*f7h(i+.7,sd)),tx=o.x+Math.cos(a)*L,ty=o.y+Math.sin(a)*L*.82;f7shard(c,tx,ty,L*.9,a,.95*Math.min(1,g0*2))}};
// 별이 터짐: 창들이 사방으로 곧게 날아감
R.f7burst=(c,o,q,age)=>{const sd=o.sd??(o.sd=Math.random()*99);let dmax=0;
  for(let i=0;i<o.n;i++){const h1=f7h(i,sd),h2=f7h(i+.5,sd),sp=.65+.5*h1,k=clamp(age*sp/o.T,0,1),d=o.R*(.1+o.r1*(1-Math.pow(1-k,1.7))),a=o.a0+i*TAU/o.n+(h2-.5)*.3,x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.82,al=k<.75?1:1-(k-.75)/.25;
    if(al<=.02)continue;f7shard(c,x,y,o.len*(.7+.5*h2),a+Math.sin(age*7+i)*.06,al);if(Math.random()<.1)part({kind:'mote',x,y,vx:-Math.cos(a)*50,vy:-Math.sin(a)*50,life:.3,color:'#dff6ff',size:1.1,drag:.8});if(d>dmax)dmax=d}
  if(age<.14){c.globalCompositeOperation='lighter';glow(c,'#dcefff',o.x,o.y,o.R*.5,Math.sin(Math.PI*age/.14)*.28);c.globalCompositeOperation='source-over'}
  f7cut(o,dmax)};
const FU_zero0=FU.zero;
function chainZero(q,s){const c=q[0],R=c.r||170;FU_zero0(q,s);
  // 끌려온 적이 얼음 결정에 갇혔다가, 구체가 꺼지는 순간(약 1초) 한꺼번에 깨짐
  const ts=fuNear(c.x,c.y,R*.9,12);if(ts.length)add({k:'f7freeze',x:c.x,y:c.y,pts:ts.map((e,i)=>({e,x:e.x,y:e.y,s:(e.r||10)*1.9,t:.35+i*.025,brk:1.0+i*.01})),dur:1.4,t:3})}
function chainCryos(q,s){const c=q[0]||p,R=Math.max(150,(c.r||170));
  fuAdd({k:'singular',x:c.x,y:c.y,r:R*.42,dur:1.0,color:'#88eaff'});fuAdd({k:'blizzard',x:c.x,y:c.y,r:R*.95,dur:1.15,delay:.25,color:'#88eaff'});
  add({k:'f7arms',x:c.x,y:c.y,R,r0:.15,r1:1.35,arms:3,per:8,len:56,a0:rnd(0,TAU),spin:2.4,T:.7,dur:.95,delay:.32,t:3});shake=Math.max(shake,1)}
function chainEntropy(q,s){const c=q[0]||p,R=Math.max(160,(c.r||180)),TB=1.05,BT=.5,r1=3.2;
  fuAdd({k:'singular',x:c.x,y:c.y,r:R*.55,dur:1.05,color:'#88eaff'});fuAdd({k:'blizzard',x:c.x,y:c.y,r:R*1.5,dur:1.5,delay:.2,color:'#9fe6ff'});
  // 1) 화면의 적이 모두 얼어붙음
  const ts=enemies.filter(e=>e.hp>0&&onScreen(e)).slice(0,22);
  if(ts.length)add({k:'f7freeze',x:c.x,y:c.y,pts:ts.map((e,i)=>{const d=Math.hypot(e.x-c.x,(e.y-c.y)/.82)/R,u=clamp((d-.1)/r1,0,1),bk=1-Math.pow(1-u,1/1.6);return{e,x:e.x,y:e.y,s:(e.r||10)*1.5,t:.12+i*.015,brk:TB+BT*bk}}),dur:TB+BT+.5,t:3});
  // 2) 얼음 창들이 나선을 거꾸로 그리며 구체로 빨려 듦
  add({k:'f7arms',x:c.x,y:c.y,R,r0:.05,r1:2.2,arms:5,per:8,len:54,a0:rnd(0,TAU),spin:-2.6,T:.55,dur:.6,delay:.25,inward:1,t:3});
  // 3) 거대한 얼음 별 → 4) 터지며 창이 사방으로 곧게 날아감
  add({k:'f7star',x:c.x,y:c.y,n:12,L:R*.5,a0:rnd(0,TAU),dur:TB-.75,delay:.75,t:3});
  add({k:'f7burst',x:c.x,y:c.y,R,r1,n:30,len:62,a0:rnd(0,TAU),T:BT,dur:BT+.1,delay:TB,t:3});shake=Math.max(shake,1)}
FU.zero=(q,s)=>s.awake?FU_zero0(q,s):chainZero(q,s);
FU.cryos=(q,s)=>s.awake?chainEntropy(q,s):chainCryos(q,s);
/* ---------- 헬파이어 계열 단계 견본(실험실 전용): 헬파이어(이중) → 테르미트(삼중) → 아포칼립스(각성) ----------
   공통 뼈대: 불꽃 참격 + 타오르는 땅. 단계마다 '베고 난 뒤'가 다름.
   헬파이어 = 불꽃 초승달 참격 한 번, 베인 자리에 불길이 남고 끝에서 터짐(베고 태움).
   테르미트 = 불꽃 참격 세 번이 부채꼴로 이어지고, 베인 줄이 쇳물처럼 녹은 균열이 됐다가 전류가 흐르며 줄을 따라 차례로 터짐(베고 녹이고 터뜨림).
   아포칼립스 = 하늘에서 세로로 거대한 불꽃 참격이 내리꽂혀 땅이 네 갈래로 갈라지고, 갈라진 틈을 따라 화면 끝까지 불기둥이 차례로 솟음(가르고 분출).
   참고: 던파 버서커(불꽃 참격), 웨펀마스터 각성(연속 참격), 검귀 각성기(검기가 땅을 가름).
   하지 말 것 대조: 둥근 선 없음 / 점선 없음(균열은 겹치는 불빛 덩어리로 이어 그림) / 화면 어둡게 없음 / 흔들림 1 / 밝기 기준. */
// 녹은 균열: 겹치는 불빛 덩어리를 줄지어 이어 굵은 띠로(가는 선이 아님), 끝으로 갈수록 가늘고 살짝 꺾임
R.f8crack=(c,o,q,age)=>{const T=o.T||.18,g=1-Math.pow(1-clamp(age/T,0,1),2),L=o.len*g,end=o.dur,al=age<end-.35?1:clamp((end-age)/.35,0,1);if(al<=0||L<4)return;
  const ca=Math.cos(o.ang),sa=Math.sin(o.ang),n=Math.max(3,Math.ceil(L/(o.w*.22)))  /* 촘촘히: 알갱이가 떨어져 점선처럼 보이지 않게 */;c.globalCompositeOperation='lighter';
  for(let i=0;i<=n;i++){const u=i/n,d=L*u,off=Math.sin(u*9+o.seed)*o.w*.5+Math.sin(u*23+o.seed*2)*o.w*.2,x=o.x+ca*d-sa*off,y=o.y+(sa*d+ca*off)*.82,wd=o.w*(1-u*.55),fl=.8+.2*Math.sin(age*18+i);
    glow(c,'#ff5a1e',x,y,wd*1.5,.32*al*fl);glow(c,'#ffb04a',x,y,wd*.8,.42*al*fl);if(o.hot)glow(c,'#fff0c8',x,y,wd*.35,.4*al)}
  if(o.zap&&age>o.zap&&age<o.zap+.3){const k=(age-o.zap)/.3,d=L*k,x=o.x+ca*d,y=o.y+sa*d*.82;glow(c,'#bfe4ff',x,y,o.w*1.6,.55*(1-k*.3));glow(c,'#ffffff',x,y,o.w*.6,.6)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function f8burstAlong(x,y,ang,len,n,t0,dt,r,big){for(let i=1;i<=n;i++){const d=len*i/n,px=x+Math.cos(ang)*d,py=y+Math.sin(ang)*d*.82;add({k:'fireblast',x:px,y:py,r:r*(1-.25*i/n),big:big&&i===n,dur:.9,delay:t0+i*dt,t:3,color:'#ff8749'})}}
function f8aim(c){const ne=fuNear(c.x,c.y,(c.r||150)*1.4,1)[0];return ne?Math.atan2(ne.y-c.y,ne.x-c.x):rnd(0,TAU)}
const FIREC={color:'#ff7a2a',hl:'#ffd27a',hl2:'#fff1d0',dk:'#1a0603',fire:1,am:.6};  // am: 밝기 기준(하얗게 타지 않게)
function chainHell(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(120,c.r||140),a=f8aim(c);
  fuAdd({t:2,k:'sever',x:c.x,y:c.y,ang:a,r:R*.8,dur:1.0,...FIREC});
  fuAdd({k:'burn',x:c.x+Math.cos(a)*R*.45,y:c.y+Math.sin(a)*R*.45*.82,r:R*.5,dur:1.4,delay:.3,color:'#ff8749'});
  fuAdd({k:'fireblast',x:c.x+Math.cos(a)*R*.85,y:c.y+Math.sin(a)*R*.85*.82,r:R*.32,dur:.9,delay:.42,color:'#ff8749'});shake=Math.max(shake,1)}
function chainThermite(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(140,c.r||160),a=f8aim(c);
  [-.55,0,.55].forEach((da,i)=>{fuAdd({t:2,k:'sever',x:c.x,y:c.y,ang:a+da,r:R*.85,dur:.9,delay:i*.12,...FIREC,am:.42});
    add({k:'f8crack',x:c.x,y:c.y,x2:c.x+Math.cos(a+da)*R*1.15,y2:c.y+Math.sin(a+da)*R*1.15*.82,ang:a+da,len:R*1.15,w:16,T:.16,hot:1,zap:.55+i*.05,seed:rnd(0,9),dur:1.25,delay:.18+i*.12,t:3});
    f8burstAlong(c.x,c.y,a+da,R*1.15,3,.7+i*.05,.09,R*.22,false)});
  fuAdd({k:'burn',x:c.x+Math.cos(a)*R*.5,y:c.y+Math.sin(a)*R*.5*.82,r:R*.6,dur:1.5,delay:.35,color:'#ff8749'});shake=Math.max(shake,1)}
function chainApoc(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(160,c.r||180),a0=rnd(0,TAU);
  // 1) 하늘에서 세로로 거대한 불꽃 검기가 내리꽂힘(둥근 참격 대신 굵은 불기둥 띠)
  add({k:'f8crack',x:c.x,y:c.y-R*2.6/.82,x2:c.x,y2:c.y,ang:Math.PI/2,len:R*2.6/.82,w:30,T:.12,hot:1,seed:1,dur:.55,t:3});
  // 2) 땅이 네 갈래로 화면 끝까지 갈라짐 → 3) 틈을 따라 불기둥이 차례로 솟음
  for(let i=0;i<4;i++){const a=a0+i*Math.PI/2+rnd(-.15,.15),len=R*3;add({k:'f8crack',x:c.x,y:c.y,x2:c.x+Math.cos(a)*len,y2:c.y+Math.sin(a)*len*.82,ang:a,len,w:22,T:.35,hot:1,seed:rnd(0,9),dur:1.7,delay:.3,t:3});f8burstAlong(c.x,c.y,a,len,5,.55,.1,R*.3,true)}
  fuAdd({k:'burn',x:c.x,y:c.y,r:R*1.1,dur:1.9,delay:.35,color:'#ff8749'});
  fuAdd({k:'fireblast',x:c.x,y:c.y,r:R*.42,big:true,dur:1.1,delay:.14,color:'#ff8749',am:.7});shake=Math.max(shake,1)}
FU.infernalblade=(q,s)=>s.awake?chainApoc(q,s):chainHell(q,s);
FU.thermite=(q,s)=>s.awake?chainApoc(q,s):chainThermite(q,s);
