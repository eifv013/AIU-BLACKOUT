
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
let crowd=()=>{const pool=enemies.filter(e=>e.hp>0&&onScreen(e));let best=null,bn=-1;for(const e of pool){const n=pool.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<120).length;if(n>bn){bn=n;best=e}}return best};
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

/* ---------- 헬파이어 계열 B안(2026-12-07): 참격 선과 균열 대신 '솟는 불길'로 다시 짬 ----------
   참고: 버서커 불꽃 연출(땅을 타고 번지는 불길), 소울브링어 화염 웅덩이, 웨펀마스터 각성의 낙하 연출.
   공통 뼈대: 땅에서 솟는 불길(불꽃 혀) + 타는 바닥. 단계 차이: 번져 나감 → 쇳물 웅덩이에서 끓어 터짐 → 하늘에서 불덩이 낙하.
   선, 원 테두리, 점선 없음. 밝기는 방패 계열 기준(am .6). */
const F9AM=.6;
// 땅에서 솟는 불꽃 혀: 불 텍스처 두 장을 겹쳐 위로 세움, 커졌다가 가라앉음
R.f9tongue=(c,o,q,age)=>{const up=clamp(age/(o.T||.14),0,1),dn=clamp((o.dur-age)/.35,0,1),k=ease(up)*dn;if(k<=.02)return;SK.am=F9AM*(o.am||1);
  const t=SK.clock,H=o.h*(.55+.45*ease(up))*(.94+.06*Math.sin(t*15+o.seed)),Wd=H*(o.wr||.9);c.globalCompositeOperation='lighter';
  soft(c,'#ff6a24',o.x,o.y,o.h*.55,.35*k);glow(c,'#ffb04a',o.x,o.y-H*.12,o.h*.3,.35*k);
  for(let j=0;j<2;j++){const fr=(Math.floor(t*14)+o.seed*3+j*4)&7;c.save();c.translate(o.x+Math.sin(t*6+o.seed+j)*1.5,o.y+H*.08);c.rotate(-Math.PI/2+(j?.12:-.1)*Math.sin(t*3+o.seed));c.scale(1,Wd/H);c.globalAlpha=clamp((j?.55:.8)*k*SK.am*1.4,0,1);c.drawImage(sFire(fr,0),0,-H/2,H,H);c.restore()}
  if(!o.em&&age>.05){o.em=1;for(let i=0;i<3;i++)part({kind:'mote',x:o.x+rnd(-6,6),y:o.y-H*.3,vx:rnd(-18,18),vy:rnd(-90,-50),life:rnd(.4,.7),color:Math.random()<.5?'#ffb066':'#ffd9a0',size:rnd(1.2,2),drag:2})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 쇳물 웅덩이: 납작한 덩어리 불빛이 끓다가 사그라듦(테두리 선 없음)
R.f9pool=(c,o,q,age)=>{const a=clamp(age/.2,0,1)*clamp((o.dur-age)/.4,0,1);if(a<=.02)return;SK.am=F9AM;const r=o.r,t=SK.clock;c.globalCompositeOperation='lighter';
  if(!o.bl){const rand=srand(o.seed);o.bl=[];for(let i=0;i<9;i++){const an=rand()*TAU,d=r*Math.sqrt(rand())*.75;o.bl.push({x:Math.cos(an)*d,y:Math.sin(an)*d*.45,s:.45+rand()*.4,ph:rand()*TAU})}}
  const heat=clamp((age-.1)/(o.boil||.5),0,1);
  for(const b of o.bl){const w=1+.12*Math.sin(t*7+b.ph);glow(c,'#ff5a1e',o.x+b.x,o.y+b.y,r*b.s*w,.5*a);glow(c,'#ffc060',o.x+b.x,o.y+b.y,r*b.s*.55*w,.55*a)}
  glow(c,'#fff0c8',o.x,o.y,r*.35*(.6+.4*heat),.24*a*heat);
  if(heat>.3&&Math.random()<.35*heat){const b=o.bl[(Math.random()*o.bl.length)|0];part({kind:'mote',x:o.x+b.x,y:o.y+b.y,vx:rnd(-30,30),vy:rnd(-120,-60),life:rnd(.25,.45),color:'#ffd9a0',size:rnd(1.4,2.2),drag:3})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 하늘에서 떨어지는 불덩이: 머리 불빛 + 겹쳐 이어진 꼬리(점선 안 되게 촘촘히), 닿으면 끝
R.f9meteor=(c,o,q,age)=>{const T=o.T||.32,u=clamp(age/T,0,1);if(age>T+.15)return;SK.am=F9AM;c.globalCompositeOperation='lighter';
  const sx=o.x+o.dx,sy=o.y-o.H,hx=sx+(o.x-sx)*u*u,hy=sy+(o.y-sy)*u*u,tl=Math.min(1,u*1.6),n=16,fa=age>T?clamp(1-(age-T)/.15,0,1):1;
  for(let i=n;i>=0;i--){const v=i/n,x=hx+(sx-hx)*v*tl*.5,y=hy+(sy-hy)*v*tl*.5,w=o.w*(1-v*.7);glow(c,'#ff5a1e',x,y,w*1.3,.3*fa*(1-v));glow(c,'#ffb04a',x,y,w*.7,.35*fa*(1-v))}
  if(age<=T){glow(c,'#ffd27a',hx,hy,o.w*1.1,.6);glow(c,'#fff1d0',hx,hy,o.w*.45,.6);if(Math.random()<.6)part({kind:'fire',x:hx,y:hy,vx:rnd(-15,15),vy:rnd(-30,-5),life:rnd(.18,.3),size:o.w*.3,grow:o.w*.6,drag:2})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 불길 폭발(B안 전용): 기존 불꽃 폭발에서 퍼지는 고리, 하얀 섬광, 큰 흔들림을 뺌. 불꽃 덩이와 그을음, 위로 튀는 불티만
R.f9burst=(c,o,q,age)=>{const r=o.r,big=o.big;if(!o.kit){const rand=srand(o.seed||((Math.random()*999)|0));o.kit={fire:mkPuffs(rand,big?10:6,r,{d0:.08,d1:.78,r:.3,dl:.06,sw:.3}),smoke:mkPuffs(rand,big?8:5,r,{d0:.15,d1:1.0,r:.3,dl:.15,sw:.4}),tr:mkTrails(rand,big?10:5,r*(big?4:3.4),{up:true,life:big?.6:.45,spread:3,g:480})}}
  const K=o.kit,t=age;SK.am=F9AM*(o.am||1);
  snowDust(c,o.x,o.y,K.smoke,clamp((t-.06)/(o.dur-.06),0,1),1.75,big?30:20,.55,sSoot);
  snowDust(c,o.x,o.y,K.fire,clamp(t/(big?.5:.4),0,1),1.7,big?14:8,1,sFlameP,'lighter');
  c.globalCompositeOperation='lighter';if(t<.3){const k=t/.3;soft(c,'#ffb14a',o.x,o.y,r*(1+.5*k),(1-k)*.45);soft(c,'#ff5a1a',o.x,o.y,r*(1.6+.6*k),(1-k)*.3)}
  drawTrails(c,o.x,o.y,K.tr,t,'#ffa23a');SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 서로 떨어진 목표 n개(같은 자리에 겹치지 않게 최소 간격)
function f9spread(c,R,n,gap,pool){const P=(pool||enemies.filter(e=>e.hp>0&&Math.hypot(e.x-c.x,e.y-c.y)<R*1.9)).slice().sort(()=>Math.random()-.5),out=[];for(const e of P){if(out.every(o=>Math.hypot(o.x-e.x,o.y-e.y)>gap))out.push({x:e.x,y:e.y});if(out.length>=n)break}
  let a=rnd(0,TAU);while(out.length<n){a+=TAU/n;out.push({x:c.x+Math.cos(a)*R,y:c.y+Math.sin(a)*R*.82})}return out}
// 불길이 땅을 타고 번짐: 시작점에서 목표까지 불꽃 혀가 차례로 솟음
function f9crawl(x,y,x2,y2,n,t0,dt,h0,h1){for(let i=1;i<=n;i++){const u=i/n;add({k:'f9tongue',x:x+(x2-x)*u+rnd(-5,5),y:y+(y2-y)*u+rnd(-3,3),h:h0+(h1-h0)*u,dur:.75,delay:t0+i*dt,seed:(Math.random()*9)|0,t:3})}}
// 한 점에서 불꽃 혀 여러 개가 무더기로 솟음
function f9cluster(x,y,r,n,h,t0){for(let i=0;i<n;i++){const an=i/n*TAU+rnd(-.3,.3),d=i?r*rnd(.4,1):0;add({k:'f9tongue',x:x+Math.cos(an)*d,y:y+Math.sin(an)*d*.5,h:i?h*rnd(.6,.85):h,dur:.85,delay:t0+i*.035,seed:(Math.random()*9)|0,t:3})}}
function f9tg(c,R){const ne=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-c.x,e.y-c.y)>R*.7&&Math.hypot(e.x-c.x,e.y-c.y)<R*1.7)[0];if(ne)return{x:ne.x,y:ne.y};const a=rnd(0,TAU);return{x:c.x+Math.cos(a)*R,y:c.y+Math.sin(a)*R*.82}}
// 헬파이어: 앞쪽 적까지 불길이 땅을 타고 번지고, 끝에서 불길 무더기 + 작은 폭발
function chainHell9(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),g=f9tg(c,R);
  f9crawl(c.x,c.y,g.x,g.y,7,0,.055,44,70);f9cluster(g.x,g.y,26,5,92,.4);
  fuAdd({k:'burn',x:g.x,y:g.y,r:R*.45,dur:1.4,delay:.34,color:'#ff8749'});
  add({t:3,k:'f9burst',x:g.x,y:g.y,r:R*.3,dur:.9,delay:.4,color:'#ff8749',am:.6});shake=Math.max(shake,1)}
// 테르미트: 불길이 세 적에게 번져 가고, 닿은 자리가 하얗게 달군 쇳물 웅덩이로 끓다가 불길과 함께 터짐
function chainThermite9(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(150,c.r||170);const ts=f9spread(c,R,3,R*.75);
  ts.forEach((g,i)=>{const d0=i*.12;f9crawl(c.x,c.y,g.x,g.y,5,d0,.05,38,50);
    add({k:'f9pool',x:g.x,y:g.y,r:R*.36,boil:.45,dur:1.5,delay:d0+.22,seed:(Math.random()*99)|0,t:3});
    f9cluster(g.x,g.y,R*.18,6,100,d0+.72);add({t:3,k:'f9burst',x:g.x,y:g.y,r:R*.26,dur:.9,delay:d0+.74,color:'#ff8749',am:.55});
    fuAdd({k:'burn',x:g.x,y:g.y,r:R*.32,dur:1.3,delay:d0+.74,color:'#ff8749'})});shake=Math.max(shake,1)}
// 아포칼립스: 하늘에서 불덩이가 적 무리에 차례로 떨어지고, 떨어진 자리마다 불길 무더기, 마지막에 가운데 큰 불길 기둥
function chainApoc9(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190);
  const ts=f9spread(c,R*1.3,7,R*.55,enemies.filter(e=>e.hp>0&&onScreen(e)&&Math.hypot(e.x-c.x,e.y-c.y)>R*.5));const cw=crowd()||{x:c.x+rnd(-1,1)*R*.6,y:c.y-R*.6},CX=cw.x,CY=cw.y;
  ts.forEach((g,i)=>{const dl=i*.11;add({k:'f9meteor',x:g.x,y:g.y,dx:120,H:420,w:22,T:.4,dur:.5,delay:dl,t:3});
    f9cluster(g.x,g.y,24,4,80,dl+.4);add({t:3,k:'f9burst',x:g.x,y:g.y,r:R*.22,dur:.85,delay:dl+.4,color:'#ff8749',am:.55});fuAdd({k:'burn',x:g.x,y:g.y,r:R*.26,dur:1.4,delay:dl+.4,color:'#ff8749'})});
  const fd=7*.11+.25;add({k:'f9meteor',x:CX,y:CY,dx:150,H:520,w:32,T:.42,dur:.5,delay:fd,t:3});
  add({k:'f9pool',x:CX,y:CY,r:R*.42,boil:.2,dur:1.6,delay:fd+.42,seed:7,t:3});f9cluster(CX,CY,R*.3,9,140,fd+.42);
  add({t:3,k:'f9burst',x:CX,y:CY,r:R*.4,big:true,dur:1.1,delay:fd+.44,color:'#ff8749',am:.65});fuAdd({k:'burn',x:CX,y:CY,r:R*.9,dur:1.8,delay:fd+.44,color:'#ff8749'});shake=Math.max(shake,1)}
FU.infernalblade=(q,s)=>s.awake?chainApoc9(q,s):chainHell9(q,s);
FU.thermite=(q,s)=>s.awake?chainApoc9(q,s):chainThermite9(q,s);

/* ---------- 헬파이어 개념 후보 3종(2026-12-07): '지옥에서 올라온 불' ----------
   찾은 참고: 디아블로4 흑마법사 '지옥 균열(Hell Fracture)'(땅을 갈라 지옥불을 불러냄), 파이널판타지 이프리트 '헬파이어'(땅 아래에서 솟는 업화),
   엘든링 '메스메르의 불꽃'(검붉은 불, 뱀처럼 꿈틀거리는 검은 불티), 나루토 '아마테라스'와 엘든링 '검은 불꽃'(검은 불),
   디아블로4 '블레이징 스크림'(불타는 악마 해골이 날아감). 공통: 보통 불(주황)과 다른 검붉은 색 + 검은 연기, 땅 밑(지옥)에서 오는 느낌.
   후보 A 지옥 아가리 / B 검붉은 불꽃 참격 / C 불타는 해골. 선, 원 테두리, 점선 없음. */
const HELLC={};
function hellTex(src,key,g0=40){if(HELLC[key])return HELLC[key];const w=src.width,h=src.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(src,0,0);
  try{const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const t=clamp((d[i+1]-g0)/(250-g0),0,1);let r,gg,b;if(t<.6){const k=t/.6;r=55+125*k;gg=3+12*k;b=8+10*k}else{const k=(t-.6)/.4;r=180+60*k;gg=15+60*k;b=18+18*k}d[i]=r;d[i+1]=gg;d[i+2]=b}g.putImageData(im,0,0)}catch(_){}return HELLC[key]=cv}
const sFireH=f=>hellTex(sFire(f,0),'f'+f),sFlamePH=(v,l)=>hellTex(sFlameP(v,l),'p'+v+'_'+l,95);
const HAM=.85;
function hSmoke(x,y,n,sz,vy=-30,sp=20){for(let i=0;i<n;i++)part({kind:'smoke',x:x+rnd(-sp,sp)*.5,y:y+rnd(-4,4),vx:rnd(-sp,sp),vy:vy*rnd(.6,1.2),life:rnd(.8,1.3),color:'#120306',size:sz*rnd(.6,1),grow:sz*1.4,drag:1.2,add:false})}
function hEmbers(x,y,n,sp=60){for(let i=0;i<n;i++){const a=rnd(-Math.PI*.9,-Math.PI*.1),v=sp*rnd(.5,1);part({kind:'smoke',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.6,1),color:'#0a0204',size:rnd(1.4,2.4),grow:0,drag:1.5,add:false});if(i%2)part({kind:'mote',x,y,vx:Math.cos(a)*v*.8,vy:Math.sin(a)*v*.8,life:rnd(.35,.6),color:'#ff5a3a',size:rnd(1,1.6),drag:2})}}
// 검붉은 불꽃 혀(위로)
R.hTongue=(c,o,q,age)=>{const up=clamp(age/(o.T||.12),0,1),dn=clamp((o.dur-age)/.4,0,1),k=ease(up)*dn;if(k<=.02)return;const t=SK.clock,H=o.h*(.5+.5*ease(up))*(.93+.07*Math.sin(t*14+o.seed)),Wd=H*(o.wr||.85),ang=o.ang??-Math.PI/2;
  c.globalCompositeOperation='source-over';soft(c,'#12030a',o.x,o.y-H*.25,H*.5,.32*k);SK.am=HAM;c.globalCompositeOperation='lighter';glow(c,'#8a0e16',o.x,o.y,o.h*.4,.4*k);
  for(let j=0;j<2;j++){const fr=(Math.floor(t*14)+o.seed*3+j*4)&7;c.save();c.translate(o.x+Math.sin(t*6+o.seed+j)*1.4,o.y);c.rotate(ang+(j?.12:-.1)*Math.sin(t*3+o.seed));c.scale(1,Wd/H);c.globalCompositeOperation=j?'lighter':'source-over';c.globalAlpha=clamp((j?.35:.95)*k,0,1);c.drawImage(sFireH(fr),0,-H/2,H,H);c.restore()}c.globalCompositeOperation='lighter';
  if(!o.em&&age>.04){o.em=1;hEmbers(o.x,o.y-H*.3,o.ne??2,70)}SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// A: 지옥 아가리 — 땅이 렌즈 모양으로 벌어지고(속은 검고, 가장자리 아래에서 붉게 비침) 그 틈에서 검붉은 불길이 차례로 뿜어져 나옴
R.hMaw=(c,o,q,age)=>{const op=ease(clamp(age/(o.T||.22),0,1)),cl=clamp((o.dur-age)/.45,0,1),k=op*cl;if(k<=.02)return;const ca=Math.cos(o.ang),sa=Math.sin(o.ang),L=o.len,n=Math.ceil(L/5);
  if(!o.j){const rand=srand(o.seed);o.j=[];for(let i=0;i<=n;i++)o.j.push((rand()-.5)*2)}
  const P=i=>{const u=i/n,d=L*u,wv=Math.sin(u*Math.PI),off=o.j[i]*o.w*.35*wv+Math.sin(u*7+o.seed)*o.w*.3;return[o.x+ca*d-sa*off,o.y+(sa*d+ca*off)*.82,wv]};
  c.globalCompositeOperation='lighter';SK.am=HAM*Math.min(1,Math.sqrt(26/o.w));for(let i=0;i<=n;i+=1){const[x,y,wv]=P(i),w=o.w*wv*op;if(w<1)continue;glow(c,'#4a060c',x,y,w*2.2,.5*k);glow(c,'#8a1016',x,y,w*1.15,.42*k*(.85+.15*Math.sin(SK.clock*12+i)))}
  SK.am=1;c.globalCompositeOperation='source-over';for(let i=0;i<=n;i++){const[x,y,wv]=P(i),w=o.w*wv*op*.7;if(w<1)continue;soft(c,'#030001',x,y,w,.9*k)}
  c.globalAlpha=1};
// B: 검붉은 불꽃 참격 — 반달 자리를 따라 불꽃 혀가 바깥쪽으로 핥아 오르며 잠시 남음(그은 선 없이 불꽃만)
R.hArc=(c,o,q,age)=>{const sw=ease(clamp(age/(o.T||.16),0,1)),cl=clamp((o.dur-age)/.4,0,1);if(cl<=0)return;const n=o.n||14,t=SK.clock;
  for(let i=0;i<n;i++){const u=i/(n-1);if(u>sw)break;const a=o.ang-o.arc/2+o.arc*u,wv=Math.sin(u*Math.PI),rr=o.r*(1-.1*(1-wv)),x=o.x+Math.cos(a)*rr,y=o.y+Math.sin(a)*rr*.82,H=(o.h*.45+o.h*.55*wv)*(.92+.08*Math.sin(t*13+i)),fresh=clamp((age-(o.T||.16)*u)/.12,0,1),k=fresh*cl;if(k<=.02)continue;
    c.globalCompositeOperation='source-over';soft(c,'#12030a',x,y,H*.45,.3*k);SK.am=HAM;c.globalCompositeOperation='lighter';glow(c,'#8a0e16',x,y,H*.38,.38*k);
    SK.am=1;c.globalCompositeOperation='source-over';img(c,sFlamePH((i+Math.floor(t*8))%6,0),x,y-H*.15,H*.42,.7*k,0,1);c.globalCompositeOperation='lighter';img(c,sFlamePH((i+3)%6,1),x+Math.cos(a)*H*.12,y-H*.35,H*.3,.25*k,0,1)}
  if(!o.em&&age>.12){o.em=1;for(let i=0;i<6;i++){const a=o.ang-o.arc/2+o.arc*Math.random();hEmbers(o.x+Math.cos(a)*o.r,o.y+Math.sin(a)*o.r*.82,2,80)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// C: 불타는 해골 — 속이 검붉은 해골이 불길을 뒤로 끌며 적을 꿰뚫고 날아가 끝에서 터짐
function hSkullShape(c,s){c.beginPath();c.moveTo(-s*.95,-s*.15);c.bezierCurveTo(-s*.95,-s*1.05,s*.95,-s*1.05,s*.95,-s*.15);c.bezierCurveTo(s*.95,s*.3,s*.6,s*.42,s*.55,s*.62);c.lineTo(s*.32,s*.95);c.lineTo(-s*.32,s*.95);c.lineTo(-s*.55,s*.62);c.bezierCurveTo(-s*.6,s*.42,-s*.95,s*.3,-s*.95,-s*.15);c.closePath()}
R.hSkull=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1);if(age>T)return;const e=1-Math.pow(1-u,1.6),x=o.x+(o.x2-o.x)*e,y=o.y+(o.y2-o.y)*e,ang=Math.atan2((o.y2-o.y),(o.x2-o.x)),s=o.s,t=SK.clock,bob=Math.sin(t*20)*1.2;
  SK.am=HAM;c.globalCompositeOperation='lighter';for(let j=0;j<3;j++){const fr=(Math.floor(t*16)+j*3)&7,L=s*(4.2-j*.9);c.save();c.translate(x,y+bob);c.rotate(ang+Math.PI+(j-1)*.18);c.globalCompositeOperation=j===1?'source-over':'lighter';c.globalAlpha=clamp(j===1?.9:(.4-j*.08),0,1);c.drawImage(sFireH(fr),-s*.3,-L*.32,L,L*.64);c.restore()}
  glow(c,'#8a0e16',x,y+bob,s*2.4,.5);SK.am=1;
  c.save();c.translate(x,y+bob);c.globalCompositeOperation='source-over';c.globalAlpha=.95;hSkullShape(c,s);const gr=c.createRadialGradient(0,-s*.3,s*.1,0,0,s*1.1);gr.addColorStop(0,'#5a1418');gr.addColorStop(1,'#1a0406');c.fillStyle=gr;c.fill();
  c.globalCompositeOperation='lighter';for(const ex of[-1,1]){glow(c,'#ff3a20',ex*s*.38,-s*.12,s*.42,.85);glow(c,'#ffb070',ex*s*.38,-s*.12,s*.16,.8)}glow(c,'#c0201e',0,s*.35,s*.18,.6);
  c.globalCompositeOperation='source-over';c.fillStyle='#0a0204';for(const tx of[-.2,0,.2]){c.fillRect(tx*s-s*.05,s*.66,s*.1,s*.24)}c.restore();
  if(Math.hypot(x-(o.lx??-1e4),y-(o.ly??-1e4))>5){o.lx=x;o.ly=y;for(let m=0;m<2;m++)part({kind:'smoke',x:x-Math.cos(ang)*s*rnd(1.2,2),y:y-Math.sin(ang)*s*rnd(1.2,2),vx:rnd(-10,10),vy:rnd(-25,-10),life:rnd(.35,.55),color:'#120306',size:s*.35,grow:s*.5,drag:1.5,add:false})}
  
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 검붉은 폭발: 검붉은 불꽃 덩이 + 검은 연기(고리, 하얀 섬광 없음)
R.hBurst=(c,o,q,age)=>{const r=o.r,big=o.big;if(!o.kit){const rand=srand((Math.random()*999)|0);o.kit={fire:mkPuffs(rand,big?10:6,r,{d0:.08,d1:.8,r:.32,dl:.06,sw:.3}),smoke:mkPuffs(rand,big?9:6,r,{d0:.15,d1:1.05,r:.34,dl:.12,sw:.4})};hEmbers(o.x,o.y,big?10:5,120)}
  const K=o.kit,t=age;snowDust(c,o.x,o.y,K.smoke,clamp((t-.04)/(o.dur-.04),0,1),1.8,big?30:20,.75,sSoot);SK.am=HAM;
  snowDust(c,o.x,o.y,K.fire,clamp(t/(big?.5:.42),0,1),1.7,big?14:8,.9,sFlamePH,'source-over');c.globalCompositeOperation='lighter';if(t<.3){const k=t/.3;soft(c,'#8a1016',o.x,o.y,r*(1.1+.5*k),(1-k)*.25)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellA(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),g=f9tg(c,R),a=Math.atan2(g.y-c.y,g.x-c.x),L=clamp(Math.hypot(g.x-c.x,(g.y-c.y)/.82)+R*.2,R*.9,R*1.4),sx=c.x+Math.cos(a)*18,sy=c.y+Math.sin(a)*18*.82;
  add({k:'hMaw',x:sx,y:sy,ang:a,len:L,w:30,T:.22,seed:rnd(0,9),dur:1.5,t:3});
  for(let i=1;i<=9;i++){const u=i/10,d=L*u,wv=Math.sin(u*Math.PI);add({k:'hTongue',x:sx+Math.cos(a)*d+rnd(-4,4),y:sy+Math.sin(a)*d*.82,h:52+64*wv,wr:1.1,dur:.85,delay:.2+i*.04,seed:i,ne:2,t:3})}
  add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.3,dur:1,delay:.42});hSmoke(g.x,g.y,4,10);shake=Math.max(shake,1)}
function hellB(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),a=f8aim(c);
  add({k:'hArc',x:c.x,y:c.y,ang:a,arc:2.3,r:R*.62,h:64,n:24,T:.16,dur:1.05,t:3});
  add({k:'hArc',x:c.x,y:c.y,ang:a+.15,arc:1.9,r:R*.42,h:44,n:16,T:.14,dur:.9,delay:.08,t:3});
  add({t:3,k:'hBurst',x:c.x+Math.cos(a)*R*.62,y:c.y+Math.sin(a)*R*.62*.82,r:R*.26,dur:.95,delay:.2});shake=Math.max(shake,1)}
function hellC(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),g=f9tg(c,R),a=Math.atan2(g.y-c.y,g.x-c.x),L=R*1.9,x2=c.x+Math.cos(a)*L,y2=c.y+Math.sin(a)*L*.82,T=1.0;
  add({k:'hSkull',x:c.x,y:c.y-6,x2,y2:y2-6,s:19,T,dur:T+.05,t:3});
  enemies.filter(e=>{if(!(e.hp>0))return false;const tt=((e.x-c.x)*Math.cos(a)+(e.y-c.y)*Math.sin(a));const d=Math.abs((e.x-c.x)*Math.sin(a)-(e.y-c.y)*Math.cos(a));return tt>10&&tt<L&&d<30}).slice(0,6).forEach(e=>{const tt=((e.x-c.x)*Math.cos(a)+(e.y-c.y)*Math.sin(a))/L,dl=T*(1-Math.pow(1-tt,1/1.6));add({k:'hTongue',x:e.x,y:e.y+6,h:66,dur:.8,delay:dl,seed:(Math.random()*9)|0,t:3})});
  add({t:3,k:'hBurst',x:x2,y:y2,r:R*.32,dur:1,delay:T});hSmoke(x2,y2,5,11);shake=Math.max(shake,1)}
window.HELLV=window.HELLV||'A';
FU.infernalblade=(q,s)=>s.awake?chainApoc9(q,s):(window.HELLV==='B'?hellB:window.HELLV==='C'?hellC:hellA)(q,s);

/* ---------- 헬파이어 A 계열, B 계열(2026-12-07, 사용자 "a,b 계열로") ----------
   A 계열(지옥 아가리): 헬파이어 틈 하나 → 테르미트 틈 셋이 부채꼴로 차례로 벌어져 불을 뿜고 끝에서 터짐 → 아포칼립스 적 무리 밑에 거대한 아가리 + 사방으로 갈라지는 틈.
   B 계열(검붉은 불꽃 참격): 헬파이어 두 겹 반달 → 테르미트 방향을 바꿔 가며 세 번 베는 연속 참격 → 아포칼립스 화면 곳곳에 큰 반달이 차례로 내려 베고 마지막 거대한 반달. */
function hMawFlames(sx,sy,a,L,t0,n,h0,h1){for(let i=1;i<=n;i++){const u=i/(n+1),d=L*u,wv=Math.sin(u*Math.PI);add({k:'hTongue',x:sx+Math.cos(a)*d+rnd(-4,4),y:sy+Math.sin(a)*d*.82,h:h0+(h1-h0)*wv,wr:1.1,dur:.85,delay:t0+i*.035,seed:i,ne:2,t:3})}}
function hellAT(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(150,c.r||170),ts=f9spread(c,R*1.1,3,R*.8);
  ts.forEach((g,i)=>{const a=Math.atan2(g.y-c.y,g.x-c.x),L=clamp(Math.hypot(g.x-c.x,(g.y-c.y)/.82)+R*.2,R*.8,R*1.4),sx=c.x+Math.cos(a)*16,sy=c.y+Math.sin(a)*16*.82,d0=i*.14;
    add({k:'hMaw',x:sx,y:sy,ang:a,len:L,w:26,T:.2,seed:rnd(0,9),dur:1.5,delay:d0,t:3});hMawFlames(sx,sy,a,L,d0+.18,7,46,96);
    const ex=sx+Math.cos(a)*L,ey=sy+Math.sin(a)*L*.82;add({t:3,k:'hBurst',x:ex,y:ey,r:R*.28,dur:1,delay:d0+.5});hSmoke(ex,ey,3,10)});shake=Math.max(shake,1)}
function hellAA(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190),cw=crowd()||{x:c.x,y:c.y-R*.6},CX=cw.x,CY=cw.y,a0=rnd(-.4,.4),L=R*2.2;
  const sx=CX-Math.cos(a0)*L/2,sy=CY-Math.sin(a0)*L/2*.82;add({k:'hMaw',x:sx,y:sy,ang:a0,len:L,w:58,T:.32,seed:3,dur:2,t:3});
  for(let i=0;i<4;i++){const a=a0+Math.PI/4+i*Math.PI/2+rnd(-.2,.2),l=R*2.4,bx=CX+Math.cos(a)*R*.3,by=CY+Math.sin(a)*R*.3*.82;add({k:'hMaw',x:bx,y:by,ang:a,len:l,w:24,T:.3,seed:rnd(0,9),dur:1.7,delay:.35,t:3});hMawFlames(bx,by,a,l,.6,7,40,70)}
  hMawFlames(sx,sy,a0,L,.3,13,70,150);
  for(let i=0;i<3;i++){const u=(i+1)/4;add({t:3,k:'hBurst',x:sx+Math.cos(a0)*L*u,y:sy+Math.sin(a0)*L*u*.82,r:R*.3,big:i===1,dur:1.1,delay:.55+i*.08})}
  hSmoke(CX,CY,8,16,-40,60);shake=Math.max(shake,1)}
function hellBT(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(150,c.r||170),a=f8aim(c);
  [[-.5,R*.66,0],[.55,R*.74,.2],[0,R*.86,.42]].forEach(([da,r,dl],i)=>{add({k:'hArc',x:c.x,y:c.y,ang:a+da,arc:2.1,r,h:60+i*8,n:22,T:.14,dur:1,delay:dl,t:3});
    add({t:3,k:'hBurst',x:c.x+Math.cos(a+da)*r,y:c.y+Math.sin(a+da)*r*.82,r:R*.24,dur:.95,delay:dl+.12})});
  add({t:3,k:'hBurst',x:c.x+Math.cos(a)*R*.9,y:c.y+Math.sin(a)*R*.9*.82,r:R*.34,dur:1.1,delay:.6});shake=Math.max(shake,1)}
function hellBA(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190),ts=f9spread(c,R*1.3,5,R*.6,enemies.filter(e=>e.hp>0&&onScreen(e)));
  ts.forEach((g,i)=>{const dl=i*.12,a=rnd(0,TAU);add({k:'hArc',x:g.x-Math.cos(a)*R*.4,y:g.y-Math.sin(a)*R*.4*.82,ang:a,arc:1.9,r:R*.4,h:56,n:18,T:.12,dur:.95,delay:dl,t:3});add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.22,dur:.9,delay:dl+.1})});
  const cw=crowd()||{x:c.x,y:c.y-R*.5},fd=.75,a=Math.atan2(cw.y-c.y,cw.x-c.x);
  add({k:'hArc',x:c.x,y:c.y,ang:a,arc:2.6,r:Math.max(R*1.1,Math.hypot(cw.x-c.x,cw.y-c.y)),h:96,n:32,T:.2,dur:1.3,delay:fd,t:3});
  add({k:'hArc',x:c.x,y:c.y,ang:a+.2,arc:2.2,r:Math.max(R*.8,Math.hypot(cw.x-c.x,cw.y-c.y)*.7),h:70,n:24,T:.18,dur:1.1,delay:fd+.1,t:3});
  add({t:3,k:'hBurst',x:cw.x,y:cw.y,r:R*.4,big:true,dur:1.2,delay:fd+.2});hSmoke(cw.x,cw.y,8,16,-40,60);shake=Math.max(shake,1)}
FU.infernalblade=(q,s)=>window.HELLV==='B'?(s.awake?hellBA:hellB)(q,s):window.HELLV==='C'?(s.awake?chainApoc9:hellC)(q,s):(s.awake?hellAA:hellA)(q,s);
FU.thermite=(q,s)=>window.HELLV==='B'?(s.awake?hellBA:hellBT)(q,s):(s.awake?hellAA:hellAT)(q,s);

/* ---------- 헬파이어 개념 후보 추가 4종(2026-12-07, 사용자 "A, B처럼 신박한 것 더 찾아와") ----------
   C 지옥의 손아귀: 디아블로4 흑마법사 '폭군의 손아귀'(땅에서 악마 손이 솟아 적을 잡아당김). 땅에서 검붉은 불 손가락 다섯이 솟아 안쪽으로 오므리며 움켜쥐고 터짐.
   D 검은 불꽃: 나루토 '아마테라스', 엘든링 '검은 불꽃'. 몸통이 검고 가장자리만 붉은 불이 적에게 옮겨 붙으며 번짐.
   E 악마 숨결: 디아블로4 '지옥의 숨결'(악마 머리가 불을 뿜음). 뿔 달린 검붉은 악마 머리가 떠올라 앞쪽으로 검붉은 불을 뿜음.
   F 피의 불꽃: 엘든링 '피의 불꽃'. 검붉은 핏방울이 부채꼴로 튀고, 떨어진 자리마다 불이 붙어 터짐. */
const sFireK=f=>{const key='k'+f;if(HELLC[key])return HELLC[key];const src=sFire(f,0),w=src.width,h=src.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(src,0,0);
  try{const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const t=clamp((d[i+1]-40)/210,0,1),a=d[i+3]/255,e=clamp((1-a)*2.2+(1-t)*.5,0,1);d[i]=12+150*e;d[i+1]=2+8*e;d[i+2]=4+12*e;d[i+3]=Math.min(255,d[i+3]*1.25)}g.putImageData(im,0,0)}catch(_){}return HELLC[key]=cv};
// C: 불 손가락. 바깥으로 벌어진 채 솟았다가 가운데로 오므림
R.hFinger=(c,o,q,age)=>{const up=ease(clamp(age/.2,0,1)),cl=ease(clamp((age-.32)/.22,0,1)),dn=clamp((o.dur-age)/.3,0,1),k=up*dn;if(k<=.02)return;const t=SK.clock,H=o.h*(.4+.6*up),ang=-Math.PI/2+o.lean*(1-1.7*cl);
  c.globalCompositeOperation='source-over';soft(c,'#12030a',o.x,o.y-H*.2,H*.45,.3*k);for(let j=0;j<2;j++){const fr=(Math.floor(t*14)+o.seed*3+j*4)&7;c.save();c.translate(o.x,o.y);c.rotate(ang+(j?.06:-.04));c.scale(1,.5);c.globalCompositeOperation=j?'lighter':'source-over';c.globalAlpha=clamp((j?.35:.95)*k,0,1);c.drawImage(sFireH(fr),0,-H/2,H,H);c.restore()}
  c.globalCompositeOperation='lighter';SK.am=HAM;glow(c,'#8a0e16',o.x,o.y,o.h*.3,.35*k);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hPit=(c,o,q,age)=>{const a=clamp(age/.2,0,1)*clamp((o.dur-age)/.4,0,1);if(a<=.02)return;c.globalCompositeOperation='source-over';soft(c,'#030001',o.x,o.y,o.r,.7*a);c.globalCompositeOperation='lighter';SK.am=HAM;glow(c,'#5a0810',o.x,o.y,o.r*1.4,.35*a);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellCgrasp(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),g=f9tg(c,R),n=7,rr=46;
  add({k:'hPit',x:g.x,y:g.y,r:62,dur:1.2,t:3});
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.15,.15),x=g.x+Math.cos(a)*rr,y=g.y+Math.sin(a)*rr*.55,lean=Math.cos(a)*.75;add({k:'hFinger',x,y,h:132+rnd(-10,10),lean,dur:.95,delay:i*.025,seed:i,t:3})}
  add({t:3,k:'hBurst',x:g.x,y:g.y-10,r:R*.3,dur:1,delay:.52});hEmbers(g.x,g.y-20,6,90);hSmoke(g.x,g.y,4,10);shake=Math.max(shake,1)}
// D: 검은 불꽃(적에게 달라붙어 타오름)
R.hBlack=(c,o,q,age)=>{const e=o.e,up=ease(clamp(age/.18,0,1)),dn=clamp((o.dur-age)/.45,0,1),k=up*dn;if(k<=.02)return;const x=e&&e.hp>0?e.x:o.x,y=e&&e.hp>0?e.y:o.y,t=SK.clock,H=o.h*(.6+.4*up)*(.93+.07*Math.sin(t*12+o.seed));
  c.globalCompositeOperation='lighter';SK.am=HAM;glow(c,'#7a0a12',x,y+4,H*.55,.45*k);glow(c,'#b01a1c',x,y-H*.4,H*.55,.6*k);glow(c,'#e0402a',x,y-H*.35,H*.3,.35*k);SK.am=1;c.globalCompositeOperation='source-over';
  for(let j=0;j<2;j++){const fr=(Math.floor(t*13)+o.seed*3+j*4)&7;c.save();c.translate(x+(j?3:-3)+Math.sin(t*5+o.seed+j)*1.5,y+14);c.rotate(-Math.PI/2+(j?.15:-.12));c.scale(1,.95);c.globalAlpha=clamp(.92*k,0,1);c.drawImage(sFireK(fr),0,-H/2,H,H);c.restore()}
  if(!o.em||t-o.em>.12){o.em=t;part({kind:'smoke',x:x+rnd(-5,5),y:y-H*.6,vx:rnd(-8,8),vy:rnd(-40,-25),life:rnd(.6,.9),color:'#0a0204',size:4,grow:9,drag:1,add:false})}
  c.globalAlpha=1};
R.hHop=(c,o,q,age)=>{const u=ease(clamp(age/(o.dur*.9),0,1)),x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u-Math.sin(u*Math.PI)*22;c.globalCompositeOperation='source-over';soft(c,'#0a0204',x,y,9,.8);c.globalCompositeOperation='lighter';SK.am=HAM;glow(c,'#a01018',x,y,10,.6);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellDblack(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),ne=fuNear(c.x,c.y,R*1.6,1)[0],g=ne?{x:ne.x,y:ne.y}:f9tg(c,R);let es=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-g.x,e.y-g.y)<R*.9).sort((a,b)=>Math.hypot(a.x-g.x,a.y-g.y)-Math.hypot(b.x-g.x,b.y-g.y)).slice(0,6);
  if(!es.length)es=[{x:g.x,y:g.y,hp:1}];let px=c.x,py=c.y-8;
  es.forEach((e,i)=>{const dl=i*.13;add({k:'hHop',x:px,y:py,x2:e.x,y2:e.y,dur:.14,delay:dl,t:3});add({k:'hBlack',e:e.r?e:null,x:e.x,y:e.y,h:i?110:130,dur:1.5-i*.08,delay:dl+.13,seed:i,t:3});px=e.x;py=e.y});
  shake=Math.max(shake,1)}
// E: 악마 머리와 숨결
function hDemonHead(c,s){c.fillStyle='#1a0406';c.beginPath();for(const sx of[-1,1]){c.moveTo(sx*s*.55,-s*.55);c.quadraticCurveTo(sx*s*1.25,-s*.9,sx*s*1.05,-s*1.7);c.quadraticCurveTo(sx*s*.95,-s*1.05,sx*s*.25,-s*.75);c.closePath()}c.fill();
  hSkullShape(c,s);const gr=c.createRadialGradient(0,-s*.3,s*.1,0,0,s*1.1);gr.addColorStop(0,'#4a0e12');gr.addColorStop(1,'#140305');c.fillStyle=gr;c.fill()}
R.hHead=(c,o,q,age)=>{const ap=ease(clamp(age/.25,0,1)),dn=clamp((o.dur-age)/.35,0,1),k=ap*dn;if(k<=.02)return;const s=o.s,x=o.x,y=o.y-12*ap,t=SK.clock,br=age>.3&&age<o.dur-.25,ang=o.ang;
  c.save();c.translate(x,y);c.globalAlpha=k;c.globalCompositeOperation='source-over';soft(c,'#0a0204',0,s*.2,s*2,.5);hDemonHead(c,s);c.globalCompositeOperation='lighter';SK.am=HAM;for(const ex of[-1,1]){glow(c,'#ff3a20',ex*s*.36,-s*.15,s*.4,.9*k);glow(c,'#ffb070',ex*s*.36,-s*.15,s*.14,.8*k)}glow(c,'#c0201e',0,s*.55,s*(br?.6:.3),.7*k);SK.am=1;c.restore();
  if(br){const mx=x,my=y+s*.55;for(let j=0;j<3;j++){const fr=(Math.floor(t*16)+j*3)&7,L=o.L*(1-j*.18)*(.95+.05*Math.sin(t*20+j));c.save();c.translate(mx,my);c.rotate(ang+(j-1)*.08);c.scale(1,.82);c.globalCompositeOperation=j===1?'source-over':'lighter';c.globalAlpha=clamp(j===1?.92*k:.35*k,0,1);c.drawImage(sFireH(fr),0,-L*.3,L,L*.6);c.restore()}
    if(!o.sm||t-o.sm>.06){o.sm=t;const d=rnd(.4,1)*o.L,x2=mx+Math.cos(ang)*d,y2=my+Math.sin(ang)*d*.82;part({kind:'smoke',x:x2,y:y2,vx:rnd(-10,10),vy:rnd(-30,-15),life:rnd(.6,.9),color:'#120306',size:6,grow:14,drag:1,add:false})}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellEbreath(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),g=f9tg(c,R),a=Math.atan2(g.y-c.y,g.x-c.x),hx=c.x+Math.cos(a)*30,hy=c.y+Math.sin(a)*30*.82-26;
  add({k:'hHead',x:hx,y:hy,s:22,ang:a,L:R*1.2,dur:1.35,t:3});
  for(let i=0;i<4;i++){const u=.45+i*.17;add({t:3,k:'hBurst',x:hx+Math.cos(a)*R*u,y:hy+20+Math.sin(a)*R*u*.82,r:R*.18,dur:.8,delay:.4+i*.14})}shake=Math.max(shake,1)}
// F: 핏방울이 튀었다 떨어진 자리에서 불이 붙음
R.hDrop=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1);if(age>T)return;const x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u-Math.sin(u*Math.PI)*o.hgt,vy=(o.y2-o.y)/T-Math.cos(u*Math.PI)*Math.PI*o.hgt/T,vx=(o.x2-o.x)/T,an=Math.atan2(vy,vx);
  c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='source-over';c.fillStyle='#4a0008';c.globalAlpha=.95;c.beginPath();c.ellipse(-o.s*.4,0,o.s*1.5,o.s*.75,0,0,TAU);c.fill();c.fillStyle='#8a0e16';c.beginPath();c.ellipse(o.s*.2,-o.s*.2,o.s*.55,o.s*.35,0,0,TAU);c.fill();c.restore();
  c.globalCompositeOperation='lighter';SK.am=HAM;glow(c,'#7a0a12',x,y,o.s*3,.35);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hStain=(c,o,q,age)=>{const a=clamp(age/.08,0,1)*clamp((o.dur-age)/.5,0,1);if(a<=.02)return;c.globalCompositeOperation='source-over';if(!o.b){const rand=srand(o.seed);o.b=[];for(let i=0;i<5;i++)o.b.push([(rand()-.5)*o.r*1.4,(rand()-.5)*o.r*.6,o.r*(.35+rand()*.4)])}for(const[bx,by,br]of o.b)soft(c,'#2a0006',o.x+bx,o.y+by,br,.75*a);c.globalAlpha=1};
function hellFblood(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),a=f8aim(c);
  for(let i=0;i<9;i++){const an=a+(i/8-.5)*1.6+rnd(-.08,.08),d=R*rnd(.55,1.05),x2=c.x+Math.cos(an)*d,y2=c.y+Math.sin(an)*d*.82,T=rnd(.26,.36),dl=i*.02;
    add({k:'hDrop',x:c.x,y:c.y-10,x2,y2,hgt:rnd(30,55),s:rnd(3,4.5),T,dur:T,delay:dl,t:3});add({k:'hStain',x:x2,y:y2,r:13,seed:i*7,dur:1.4,delay:dl+T,t:3});
    add({k:'hTongue',x:x2,y:y2,h:rnd(46,62),dur:.85,delay:dl+T+.05,seed:i,ne:1,t:3});if(i%2===0)add({t:3,k:'hBurst',x:x2,y:y2,r:R*.16,dur:.85,delay:dl+T+.08})}
  shake=Math.max(shake,1)}
FU.infernalblade=(q,s)=>{const v=window.HELLV;if(s.awake)return v==='B'?hellBA(q,s):hellAA(q,s);return(v==='B'?hellB:v==='C'?hellCgrasp:v==='D'?hellDblack:v==='E'?hellEbreath:v==='F'?hellFblood:hellA)(q,s)};

/* ---------- 헬파이어 후보 G, H, I(2026-12-07, 사용자가 보낸 참고 그림 4장 기준) ----------
   G 지옥문 강림: 참고 3(하늘의 불구름 가운데 이빨 난 아가리가 열려 불기둥을 쏟고, 땅에서 검은 흑요석 가시와 용암이 솟음) + 참고 2(가시 돋은 바닥).
   H 핏빛 소용돌이: 참고 4(붉은 바다의 소용돌이와 회오리, 번개).
   I 영혼 포식 탄: 참고 1(검은 촉수 덩어리가 붉은빛과 청록빛 소용돌이 핵을 품고 날아감). */
// G-1 하늘 불구름(검은 그을음 원반 + 가장자리 불길)
R.gCloud=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.5,0,1),k=ap*dn;if(k<=.02)return;const r=o.r*(.6+.4*ap),t=SK.clock;
  if(!o.pf){const rand=srand(o.seed);o.pf=[];for(let i=0;i<28;i++){const a=rand()*TAU,d=Math.sqrt(rand());o.pf.push({a,d,s:.3+rand()*.3,v:(rand()*6)|0,sp:(rand()-.5)*.4})}}
  c.globalCompositeOperation='source-over';for(const f of o.pf){const a=f.a+t*f.sp,x=o.x+Math.cos(a)*r*f.d,y=o.y+Math.sin(a)*r*f.d*.32;soft(c,'#160806',x,y,r*f.s*1.1,.55*k);soft(c,'#3a1208',x,y-r*f.s*.2,r*f.s*.6,.35*k)}
  SK.am=.7;for(const f of o.pf){if(f.d<.55)continue;const a=f.a+t*f.sp,x=o.x+Math.cos(a)*r*f.d,y=o.y+Math.sin(a)*r*f.d*.32+3;img(c,sFlameP(f.v,1),x,y,r*f.s*.4,.45*k,0,1)}
  c.globalCompositeOperation='lighter';glow(c,'#ff7a2a',o.x,o.y,r*.7,.3*k*clamp((age-.2)/.2,0,1));SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// G-2 아가리 이빨(검은 이빨이 타원으로 둘러 아래로 벌어짐, 속은 뜨겁게 빛남)
R.gMaw=(c,o,q,age)=>{const op=ease(clamp((age)/.25,0,1)),dn=clamp((o.dur-age)/.4,0,1),k=dn;if(k<=.02||op<=0)return;const r=o.r*op,n=14;
  c.globalCompositeOperation='lighter';SK.am=.7;glow(c,'#ff7a2a',o.x,o.y+4,r*1.5,.45*k);glow(c,'#ffd27a',o.x,o.y+6,r*.6,.6*k);SK.am=1;c.globalCompositeOperation='source-over';
  for(let i=0;i<n;i++){const a=i/n*TAU,cx=o.x+Math.cos(a)*r,cy=o.y+Math.sin(a)*r*.38,L=(9+((i*37)%7))*op*(o.s||1),w=5*(o.s||1),front=Math.sin(a)>0;c.globalAlpha=k*(front?1:.8);
    c.fillStyle=front?'#0e0506':'#1c0807';c.beginPath();c.moveTo(cx-Math.cos(a+Math.PI/2)*w,cy-Math.sin(a+Math.PI/2)*w*.38);c.lineTo(cx+Math.cos(a+Math.PI/2)*w,cy+Math.sin(a+Math.PI/2)*w*.38);c.lineTo(cx-Math.cos(a)*L*.35,cy+L);c.closePath();c.fill()}
  c.globalAlpha=1};
// G-3 쏟아지는 불기둥(아래로 향한 불 결을 겹쳐 쌓음, 가운데만 뜨겁게)
R.gPour=(c,o,q,age)=>{const ap=ease(clamp(age/.15,0,1)),dn=clamp((o.dur-age)/.35,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,H=(o.y2-o.y)*ap,W=o.w;
  c.globalCompositeOperation='lighter';SK.am=.65;for(let s=0;s<3;s++){const y0=o.y+H*s/3;for(let j=0;j<2;j++){const fr=(Math.floor(t*16)+s*3+j*5)&7,L=H/3*1.6;c.save();c.translate(o.x+Math.sin(t*9+s+j)*2,y0-L*.15);c.rotate(Math.PI/2+(j?.05:-.05));c.scale(1,W/L*1.6);c.globalAlpha=clamp((j?.45:.8)*k*SK.am,0,1);c.drawImage(sFire(fr,0),0,-L/2,L,L);c.restore()}}
  glow(c,'#ff6a24',o.x,o.y+H*.5,W*1.3,.3*k);glow(c,'#ffd27a',o.x,o.y+H*.5,W*.45,.35*k);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// G-4 흑요석 가시(검은 가시가 솟고 밑동이 용암빛)
R.gSpikes=(c,o,q,age)=>{const up=ease(clamp(age/.18,0,1)),dn=clamp((o.dur-age)/.4,0,1);if(dn<=0)return;if(!o.sp){const rand=srand(o.seed);o.sp=[];for(let i=0;i<o.n;i++){const a=rand()*TAU,d=o.r*(.45+rand()*.6);o.sp.push({x:o.x+Math.cos(a)*d,y:o.y+Math.sin(a)*d*.55,h:o.h*(.55+rand()*.6),w:6+rand()*6,lean:(rand()-.5)*.5+Math.cos(a)*.35,dl:rand()*.12})}o.sp.sort((a,b)=>a.y-b.y)}
  c.globalCompositeOperation='source-over';soft(c,'#0a0304',o.x,o.y,o.r*1.25,.55*dn);c.globalCompositeOperation='lighter';SK.am=.7;for(const s of o.sp)glow(c,'#ff5a1e',s.x,s.y,s.w*3.2,.42*dn*clamp((age-s.dl)/.15,0,1));glow(c,'#ff8a3a',o.x,o.y,o.r*.6,.3*dn);SK.am=1;
  c.globalCompositeOperation='source-over';for(const s of o.sp){const u=ease(clamp((age-s.dl)/.18,0,1))*(dn<1?.6+.4*dn:1);if(u<=0)continue;const h=s.h*u,tx=s.x+s.lean*h,ty=s.y-h;const g=c.createLinearGradient(s.x,s.y,tx,ty);g.addColorStop(0,'#3a0c06');g.addColorStop(.25,'#1a0a0a');g.addColorStop(1,'#060304');c.fillStyle=g;c.globalAlpha=Math.min(1,dn*1.5);
    c.beginPath();c.moveTo(s.x-s.w,s.y);c.quadraticCurveTo(s.x-s.w*.3+s.lean*h*.4,s.y-h*.5,tx,ty);c.quadraticCurveTo(s.x+s.w*.5+s.lean*h*.5,s.y-h*.45,s.x+s.w,s.y);c.closePath();c.fill()}
  c.globalAlpha=1};
// G-5 녹은 방울(구름 가장자리에서 아래로 떨어짐)
R.gDrip=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),y=o.y+(o.y2-o.y)*u*u;c.globalCompositeOperation='lighter';SK.am=.7;glow(c,'#ff8a3a',o.x,y,5,.7*(1-u*.3));glow(c,'#ffd27a',o.x,y,2.2,.7);glow(c,'#ff6a24',o.x,y-6,3.5,.35);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellGgate(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?{x:ne.x,y:ne.y}:f9tg(c,R),SY=g.y-135;
  add({k:'gCloud',x:g.x,y:SY,r:120,seed:rnd(0,99),dur:1.9,t:3});add({k:'gMaw',x:g.x,y:SY+6,r:34,s:1.7,dur:1.5,delay:.22,t:3});
  add({k:'gPour',x:g.x,y:SY+14,y2:g.y,w:38,dur:1.1,delay:.38,t:3});
  add({k:'gSpikes',x:g.x,y:g.y,r:78,h:66,n:15,seed:rnd(0,99),dur:1.6,delay:.48,t:3});
  add({t:3,k:'f9burst',x:g.x,y:g.y,r:R*.28,dur:1,delay:.48,am:.6});
  for(let i=0;i<7;i++){const a=rnd(0,TAU),d=rnd(.45,.95)*115;add({k:'gDrip',x:g.x+Math.cos(a)*d,y:SY+Math.sin(a)*d*.32+4,y2:g.y+Math.sin(a)*24,dur:rnd(.35,.5),delay:.5+rnd(0,.7),t:3})}
  shake=Math.max(shake,1)}
// H 핏빛 소용돌이: 바닥에 붉은 소용돌이 팔이 돌고, 가운데서 붉은 회오리가 솟으며 번개가 내리꽂힘
R.hWhirl=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.5,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,r=o.r*(.5+.5*ap),rot=t*3.2;
  c.globalCompositeOperation='source-over';soft(c,'#1a0204',o.x,o.y,r*1.05,.6*k);c.globalCompositeOperation='lighter';SK.am=.8;
  for(let arm=0;arm<4;arm++){for(let i=0;i<=70;i++){const u=i/70,a=rot+arm*TAU/4+u*3.4,d=r*(.12+.9*u),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.5,w=r*(.2-.09*u);glow(c,'#7a0a12',x,y,w*1.6,.16*k);glow(c,'#d0302a',x,y,w*.7,.13*k*(1-u*.5))}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.hTwister=(c,o,q,age)=>{const ap=ease(clamp(age/.35,0,1)),dn=clamp((o.dur-age)/.45,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,H=o.h*ap,n=18;
  for(let i=0;i<n;i++){const u=i/(n-1),y=o.y-H*u,w=o.w*(.35+u*1.1),sway=Math.sin(t*4+u*5)*o.w*.35*u,x=o.x+sway;
    c.globalCompositeOperation='source-over';soft(c,'#10031a',x,y,w*1.1,.6*k);c.globalCompositeOperation='lighter';SK.am=.9;glow(c,'#7a24c0',x+Math.cos(t*9+u*7)*w*.5,y,w*.9,.5*k);glow(c,'#e0304a',x+Math.cos(t*9+u*7+3)*w*.45,y,w*.4,.4*k);SK.am=1}
  if(!o.dt||t-o.dt>.05){o.dt=t;const a=rnd(0,TAU),u=rnd(.1,.9);part({kind:'smoke',x:o.x+Math.cos(a)*o.w*(.5+u),y:o.y-H*u,vx:-Math.sin(a)*90,vy:rnd(-40,-10),life:rnd(.4,.7),color:'#0a0204',size:rnd(1.5,2.5),grow:0,drag:1,add:false})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellHwhirl(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?{x:ne.x,y:ne.y}:f9tg(c,R);
  add({k:'hWhirl',x:g.x,y:g.y,r:115,dur:1.9,t:3});add({k:'hTwister',x:g.x,y:g.y,h:210,w:28,dur:1.5,delay:.2,t:3});
  [.5,1.0].forEach((dl,i)=>{const x=g.x+rnd(-14,14);add({k:'chainflash',x,y:g.y-60,pts:[[x+rnd(-30,30),g.y-260],[x,g.y-20]],r:300,dur:.3,delay:dl,t:3,color:'#ff7a70',am:.6});add({t:3,k:'hBurst',x,y:g.y,r:R*.2,dur:.8,delay:dl})});
  shake=Math.max(shake,1)}
// I 영혼 포식 탄: 검은 촉수 덩어리가 붉은빛과 청록빛 소용돌이 핵을 품고 꿈틀거리며 날아감
R.iSiphon=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1);if(age>T+.1)return;const e=u,x=o.x+(o.x2-o.x)*e,y=o.y+(o.y2-o.y)*e,ang=Math.atan2(o.y2-o.y,o.x2-o.x),ca=Math.cos(ang),sa=Math.sin(ang),t=SK.clock,s=o.s,fa=age>T?1-(age-T)/.1:1;
  c.globalCompositeOperation='source-over';for(let tn=0;tn<4;tn++){for(let i=0;i<=40;i++){const v=i/40,back=v*s*5,wav=Math.sin(v*7-t*14+tn*1.7)*s*(.25+v*.9)*(tn%2?1:-1),px=x-ca*back-sa*wav,py=y-sa*back+ca*wav,w=s*(.55-v*.4);soft(c,'#070203',px,py,w*1.2,.55*fa*(1-v*.6))}}
  c.globalCompositeOperation='lighter';SK.am=.85;for(let tn=0;tn<2;tn++){for(let i=0;i<=40;i++){const v=i/40,back=v*s*4.5,wav=Math.sin(v*7-t*14+tn*2.4)*s*(.2+v*.8)*(tn?1:-1),px=x-ca*back-sa*wav,py=y-sa*back+ca*wav;glow(c,tn?'#2ad0c0':'#e0202a',px,py,s*(.46-v*.22),.42*fa*(1-v))}}
  for(let i=0;i<24;i++){const a=t*9+i/24*TAU*1.5,d=s*(.2+.6*(i/24)),px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.8;glow(c,i%2?'#3ae0d0':'#ff3a3a',px,py,s*.4,.22*fa)}glow(c,'#bff6ff',x,y,s*.4,.55*fa);
  for(const sd of[-1,1])for(let i=0;i<3;i++){const fx=x+ca*s*(.6+i*.3)-sa*sd*s*(.5+i*.25),fy=y+sa*s*(.6+i*.3)+ca*sd*s*(.5+i*.25);glow(c,'#ff3040',fx,fy,s*.3,.4*fa)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.iCore=(c,o,q,age)=>{const k=Math.sin(clamp(age/o.dur,0,1)*Math.PI);if(k<=.02)return;const t=SK.clock,r=o.r*(1.2-.5*clamp(age/o.dur,0,1));c.globalCompositeOperation='lighter';SK.am=.8;for(let arm=0;arm<3;arm++)for(let i=0;i<=40;i++){const u=i/40,a=-t*7+arm*TAU/3+u*3,d=r*(1-u),x=o.x+Math.cos(a)*d,y=o.y+Math.sin(a)*d*.6;glow(c,arm===1?'#2ad0c0':'#c8202a',x,y,r*.18,.18*k*(.4+.6*u))}glow(c,'#bff6ff',o.x,o.y,r*.25,.5*k);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellIsiphon(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),ne=crowd(),g=ne?{x:ne.x,y:ne.y}:f9tg(c,R),a=Math.atan2(g.y-c.y,g.x-c.x),L=Math.max(R*1.2,Math.hypot(g.x-c.x,g.y-c.y)),x2=c.x+Math.cos(a)*L,y2=c.y+Math.sin(a)*L,T=.9;
  add({k:'iSiphon',x:c.x,y:c.y-8,x2,y2:y2-8,s:26,T,dur:T+.1,t:3});add({k:'iCore',x:x2,y:y2-8,r:72,dur:.9,delay:T,t:3});add({t:3,k:'hBurst',x:x2,y:y2,r:R*.26,dur:1,delay:T+.5});hSmoke(x2,y2,4,10);shake=Math.max(shake,1)}
{const prev=FU.infernalblade;FU.infernalblade=(q,s)=>{const v=window.HELLV;if(!s.awake&&v==='G')return hellGgate(q,s);if(!s.awake&&v==='H')return hellHwhirl(q,s);if(!s.awake&&v==='I')return hellIsiphon(q,s);return prev(q,s)}}

/* J 지옥 소환진(사용자가 추가로 보낸 소환진 그림 2장): 바닥에 불길이 둘러 타오르는 소환진이 그려지고, 안쪽에 룬 문자가 빛나며,
   위에 마름모 문장이 떠올라 빛줄기를 내리꽂은 뒤 소환진 안이 통째로 불타 터짐. 원은 가는 선이 아니라 불꽃이 줄지어 타오르는 띠로 만듦 */
R.jSeal=(c,o,q,age)=>{const ap=ease(clamp(age/.35,0,1)),dn=clamp((o.dur-age)/.5,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,r=o.r,rot=t*.6;
  c.globalCompositeOperation='source-over';soft(c,'#1a0204',o.x,o.y,r*1.15,.55*k);c.globalCompositeOperation='lighter';SK.am=.75;
  const n=Math.ceil(r*TAU/2.5);for(let i=0;i<n;i++){const u=i/n;if(u>ap)break;const a=u*TAU+rot,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r*.42,fl=.85+.15*Math.sin(t*11+i*1.3);glow(c,'#a01018',x,y,13,.16*k*fl);glow(c,'#ff5a2a',x,y,5.5,.2*k*fl)}
  const ri=r*.62,ni=Math.ceil(ri*TAU/2.5);for(let i=0;i<ni;i++){const u=i/ni;if(u>ap)break;const a=-u*TAU-rot*1.4,x=o.x+Math.cos(a)*ri,y=o.y+Math.sin(a)*ri*.42;glow(c,'#c0201e',x,y,7,.12*k)}
  for(let i=0;i<8;i++){const a=i/8*TAU+rot*.5,x=o.x+Math.cos(a)*r*.81,y=o.y+Math.sin(a)*r*.81*.42,ph=clamp((age-.15-i*.04)/.2,0,1);if(ph<=0)continue;c.save();c.translate(x,y);c.scale(1,.42);c.rotate(a+Math.PI/2);c.globalAlpha=clamp(.7*k*ph,0,1);c.fillStyle='#ff6a3a';c.beginPath();c.moveTo(0,-7);c.lineTo(3.5,0);c.lineTo(0,7);c.lineTo(-3.5,0);c.closePath();c.fill();c.fillRect(-6,-1.2,12,2.4);c.restore()}
  const heat=clamp((age-(o.fire||.9))/.25,0,1);glow(c,'#ff6a2a',o.x,o.y,r*.85,(.18+.3*heat)*k);glow(c,'#ffd27a',o.x,o.y,r*.3,(.15+.25*heat)*k);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.jSigil=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.35,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,y=o.y-8*(1-ap)+Math.sin(t*3)*2,s=o.s;
  c.globalCompositeOperation='lighter';SK.am=.75;glow(c,'#a01018',o.x,y,s*2.2,.4*k);
  for(const[m,a,col]of[[1,.55,'#c0201e'],[.68,.6,'#ff5a2a'],[.36,.75,'#ffc070']]){c.globalAlpha=clamp(a*k,0,1);c.fillStyle=col;c.beginPath();c.moveTo(o.x,y-s*m*1.5);c.lineTo(o.x+s*m*.8,y);c.lineTo(o.x,y+s*m*1.5);c.lineTo(o.x-s*m*.8,y);c.closePath();c.fill();c.globalCompositeOperation='source-over';c.globalAlpha=clamp(.85*k,0,1);c.fillStyle='#1a0204';const im=m*.72;c.beginPath();c.moveTo(o.x,y-s*im*1.5);c.lineTo(o.x+s*im*.8,y);c.lineTo(o.x,y+s*im*1.5);c.lineTo(o.x-s*im*.8,y);c.closePath();if(m>.4)c.fill();c.globalCompositeOperation='lighter'}
  const bm=clamp((age-o.beam)/.12,0,1)*clamp((o.beam+.5-age)/.2,0,1);if(bm>0){const y2=o.y2;for(let i=0;i<=60;i++){const u=i/60,yy=y+(y2-y)*u;glow(c,'#ff5a2a',o.x,yy,11,.14*bm*k);glow(c,'#ffd8a0',o.x,yy,4,.18*bm*k)}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function hellJseal(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(130,c.r||150),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?{x:ne.x,y:ne.y}:f9tg(c,R),SR=95,F=.95;
  add({k:'jSeal',x:g.x,y:g.y,r:SR,fire:F,dur:1.9,t:3});add({k:'jSigil',x:g.x,y:g.y-105,y2:g.y,s:16,beam:.7,dur:1.4,delay:.15,t:3});
  for(let i=0;i<14;i++){const a=i/14*TAU;add({k:'hTongue',x:g.x+Math.cos(a)*SR,y:g.y+Math.sin(a)*SR*.42,h:rnd(30,44),dur:1.1,delay:.3+i*.02,seed:i,ne:1,t:3})}
  for(let i=0;i<9;i++){const a=rnd(0,TAU),d=Math.sqrt(Math.random())*SR*.7;add({k:'hTongue',x:g.x+Math.cos(a)*d,y:g.y+Math.sin(a)*d*.42,h:rnd(60,90),dur:.85,delay:F+i*.03,seed:i,ne:2,t:3})}
  add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.34,big:true,dur:1.1,delay:F+.05});hSmoke(g.x,g.y,6,14,-40,50);shake=Math.max(shake,1)}
{const prev2=FU.infernalblade;FU.infernalblade=(q,s)=>(!s.awake&&window.HELLV==='J')?hellJseal(q,s):prev2(q,s)}

/* ---------- 헬파이어 확정 방향: H(핏빛 회오리) + J(소환진) + A(지옥 아가리)를 우리 스킬로 녹임(2026-12-07) ----------
   우리 진화 스킬에서 가져온 것: 차원 검격 '공간 절단'의 길게 그어지는 칼자국(그 칼자국이 벌어져 지옥 아가리가 됨),
   화염탄 '고폭 탄두'의 터진 뒤 남는 불바다(검붉게). 공통 뼈대: 검붉은 칼자국 → 땅이 벌어진 아가리 → 지옥불.
   헬파이어: 칼자국 하나가 아가리로 벌어져 불을 뿜고 불바다가 남음.
   테르미트: 소환진이 깔리고, 칼자국 셋이 소환진을 가로질러 아가리로 벌어진 뒤, 가운데서 핏빛 회오리가 솟고 번개.
   아포칼립스: 거대한 소환진과 문장, 거대한 아가리와 사방 갈래, 회오리 셋과 번개, 대폭발. */
const ST_H=()=>sStreak('hellv3',170,50,220,.35),ST_HW=()=>sStreak('hellvw',240,190,255,.6),ST_HC=()=>sStreak('hell3',210,30,50,.35);  // 2026-12-07 사용자: 차원 검격처럼 보라색 + 검붉은색 섞기
R.xSlash=(c,o,q,age)=>{const dr=clamp(age/(o.T||.08),0,1),al=1-clamp((age-.12)/.35,0,1);if(al<=0)return;const L=o.len/2,cx=o.x+Math.cos(o.ang)*L,cy=o.y+Math.sin(o.ang)*L*.82,ang=Math.atan2(Math.sin(o.ang)*.82,Math.cos(o.ang));SK.am=.8;
  drawStreak(c,ST_H(),cx,cy,ang,L*1.04,(o.w||16)*1.4,.55*al,dr);drawStreak(c,ST_H(),cx,cy,ang,L,(o.w||16)*.6,.75*al,dr);if(age<.1)drawStreak(c,ST_HW(),cx,cy,ang,L,2,.5*(1-age/.1),dr);
  if(!o.sp&&age>.05){o.sp=1;for(let i=0;i<10;i++){const u=Math.random(),x=o.x+Math.cos(o.ang)*o.len*u,y=o.y+Math.sin(o.ang)*o.len*u*.82;part({kind:'mote',x,y,vx:rnd(-40,40),vy:rnd(-70,-20),life:rnd(.35,.6),color:Math.random()<.5?'#ff5a4a':'#ffb0a0',size:rnd(1,1.6),drag:2})}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 검붉은 불바다(고폭 탄두의 남는 불바다를 검붉게): 납작한 불빛 덩이가 숨 쉬듯 일렁이다 사그라듦
R.xSea=(c,o,q,age)=>{const a=clamp(age/.25,0,1)*clamp((o.dur-age)/.5,0,1);if(a<=.02)return;const t=SK.clock;if(!o.b){const rand=srand(o.seed||7);o.b=[];for(let i=0;i<14;i++){const an=rand()*TAU,d=Math.sqrt(rand())*o.r;o.b.push([Math.cos(an)*d,Math.sin(an)*d*.5,o.r*(.22+rand()*.25),rand()*TAU])}}
  c.globalCompositeOperation='source-over';soft(c,'#160204',o.x,o.y,o.r*1.1,.45*a);c.globalCompositeOperation='lighter';SK.am=.75;for(const[bx,by,br,ph]of o.b){const w=.8+.2*Math.sin(t*5+ph);glow(c,'#4a1470',o.x+bx,o.y+by,br*1.5,.3*a*w);glow(c,'#c0203a',o.x+bx,o.y+by,br*.6,.22*a*w)}
  if(Math.random()<.4*a){const b=o.b[(Math.random()*o.b.length)|0];part({kind:'mote',x:o.x+b[0],y:o.y+b[1],vx:rnd(-15,15),vy:rnd(-70,-35),life:rnd(.4,.7),color:'#ff5a4a',size:rnd(1,1.6),drag:2})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 칼자국 → 아가리 → 불(공통 뼈대 한 줄)
function xCut(x,y,a,L,t0,o={}){add({k:'xSlash',x,y,ang:a,len:L,w:o.sw||16,T:.08,dur:.6,delay:t0,t:3});add({k:'hMaw',x,y,ang:a,len:L,w:o.mw||26,T:.22,seed:rnd(0,9),dur:o.md||1.5,delay:t0+.12,t:3});hMawFlames(x,y,a,L,t0+.24,o.nf||8,o.h0||46,o.h1||100)}
function hellX1(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(140,c.r||160),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?ne:f9tg(c,R),a=Math.atan2((g.y-c.y)/.82,g.x-c.x),L=clamp(Math.hypot(g.x-c.x,(g.y-c.y)/.82)+R*.45,R*1.4,R*1.8),sx=c.x+Math.cos(a)*14,sy=c.y+Math.sin(a)*14*.82;
  xCut(sx,sy,a,L,0,{mw:28,nf:9,h1:108});const ex=sx+Math.cos(a)*L*.7,ey=sy+Math.sin(a)*L*.7*.82;
  add({k:'xSea',x:ex,y:ey,r:R*.45,dur:1.9,delay:.4,t:3});add({k:'hWhirl',x:ex,y:ey,r:58,dur:1.2,delay:.42,t:3});add({k:'hTwister',x:ex,y:ey,h:150,w:18,dur:1,delay:.48,t:3});add({t:3,k:'hBurst',x:ex,y:ey,r:R*.3,dur:1,delay:.9});hSmoke(ex,ey,4,12);shake=Math.max(shake,1)}
function hellX2(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(150,c.r||170),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2.2?ne:f9tg(c,R),SR=110,b=rnd(0,Math.PI);
  add({k:'jSeal',x:g.x,y:g.y,r:SR,fire:1.05,dur:2.1,t:3});add({k:'jSigil',x:g.x,y:g.y-105,y2:g.y,s:15,beam:.95,dur:1.5,delay:.1,t:3});
  [0,1,2].forEach(i=>{const a=b+i*Math.PI/3,L=SR*2.1,x=g.x-Math.cos(a)*L/2,y=g.y-Math.sin(a)*L/2*.82;xCut(x,y,a,L,.3+i*.1,{mw:22,nf:6,h0:40,h1:80,md:1.6})});
  add({k:'hWhirl',x:g.x,y:g.y,r:SR*.85,dur:1.4,delay:.75,t:3});add({k:'hTwister',x:g.x,y:g.y,h:200,w:26,dur:1.2,delay:.85,t:3});
  add({k:'chainflash',x:g.x,y:g.y-60,pts:[[g.x+rnd(-30,30),g.y-260],[g.x,g.y-20]],r:300,dur:.3,delay:1.1,t:3,color:'#c890ff',am:.6});
  add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.38,big:true,dur:1.1,delay:1.12});add({k:'xSea',x:g.x,y:g.y,r:SR*.9,dur:1.8,delay:1.1,t:3});hSmoke(g.x,g.y,6,14,-40,50);shake=Math.max(shake,1)}
function hellX3(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190),cw=crowd()||{x:c.x,y:c.y-R*.6},CX=cw.x,CY=cw.y,SR=180,a0=rnd(-.35,.35),L=SR*2.3;
  add({k:'jSeal',x:CX,y:CY,r:SR,fire:1.2,dur:2.5,t:3});add({k:'jSigil',x:CX,y:CY-130,y2:CY,s:22,beam:.8,dur:1.6,delay:.1,t:3});
  const sx=CX-Math.cos(a0)*L/2,sy=CY-Math.sin(a0)*L/2*.82;xCut(sx,sy,a0,L,.55,{sw:24,mw:52,nf:13,h0:70,h1:150,md:2});
  for(let i=0;i<4;i++){const a=a0+Math.PI/4+i*Math.PI/2+rnd(-.2,.2),l=R*2.3,bx=CX+Math.cos(a)*R*.3,by=CY+Math.sin(a)*R*.3*.82;xCut(bx,by,a,l,.8+i*.05,{sw:14,mw:22,nf:7,h0:40,h1:70,md:1.7})}
  [-.32,0,.32].forEach((u,i)=>{const x=CX+Math.cos(a0)*L*u,y=CY+Math.sin(a0)*L*u*.82,dl=1.05+i*.12;add({k:'hWhirl',x,y,r:70,dur:1.3,delay:dl,t:3});add({k:'hTwister',x,y,h:i===1?250:190,w:i===1?30:22,dur:1.1,delay:dl+.05,t:3});
    add({k:'chainflash',x,y:y-60,pts:[[x+rnd(-30,30),y-300],[x,y-20]],r:300,dur:.3,delay:dl+.25,t:3,color:'#c890ff',am:.6});add({t:3,k:'hBurst',x,y,r:R*.3,big:i===1,dur:1.1,delay:dl+.27})});
  add({k:'xSea',x:CX,y:CY,r:SR*1.05,dur:2,delay:1.3,t:3});hSmoke(CX,CY,10,18,-45,70);shake=Math.max(shake,1)}
{const prev3=FU.infernalblade,prevT=FU.thermite;FU.infernalblade=(q,s)=>window.HELLV==='X'?(s.awake?hellX3:hellX1)(q,s):prev3(q,s);FU.thermite=(q,s)=>window.HELLV==='X'?(s.awake?hellX3:hellX2)(q,s):prevT(q,s)}

/* ---------- 헬파이어 계열 다시(2026-12-07): 레이즈에서 이어지게 ----------
   레이즈(차원 검격 진화) 뼈대 그대로: 허공의 틈이 천천히 벌어지며 주변을 빨아들이다가, 틈을 가로질러 한 번에 베어 터뜨림.
   헬파이어: 그 틈이 보랏빛 대신 지옥 아가리(검은 속, 검붉은 빛)로 벌어지고, 가로 베기 순간 틈에서 지옥불이 뿜어지며 작은 핏빛 회오리가 솟음.
   테르미트(+전격): 틈을 따라 붉은 번개가 흐르고 주변 적들로 갈라져 끌어당김. 가로 베기에 번개가 실리고, 가운데서 회오리와 낙뢰가 터지는 중심부 폭발.
   아포칼립스: 배열을 바꿈. 적 무리를 둘러 틈 다섯 줄이 별(지옥 문장) 모양으로 동시에 벌어지고, 별 꼭짓점마다 회오리, 가운데를 거대한 가로 베기가 가름. */
function hRift(c,x,y,ang,L,W,k,age,seed){const ca=Math.cos(ang),sa=Math.sin(ang)*.82,n=Math.max(8,Math.ceil(L*2/3));c.globalCompositeOperation='lighter';SK.am=.8;
  for(let i=0;i<=n;i++){const u=i/n*2-1,wv=Math.sqrt(Math.max(0,1-u*u)),off=Math.sin(u*6+seed)*W*.18*wv,px=x+ca*L*u-sa/.82*off*.82,py=y+sa*L*u+ca*off,w=W*wv;if(w<.8)continue;glow(c,'#5a0810',px,py,w*2.4,.16*k);glow(c,'#c0201e',px,py,w*1.15,.18*k*(.85+.15*Math.sin(age*12+i)))}
  SK.am=1;c.globalCompositeOperation='source-over';for(let i=0;i<=n;i++){const u=i/n*2-1,wv=Math.sqrt(Math.max(0,1-u*u)),off=Math.sin(u*6+seed)*W*.18*wv,px=x+ca*L*u-sa/.82*off*.82,py=y+sa*L*u+ca*off,w=W*wv*.62;if(w<.8)continue;soft(c,'#030001',px,py,w,.5*k)}c.globalAlpha=1}
R.hraze=(c,o,q,age)=>{const r=o.r,H=o.hold,ca=Math.cos(o.ang),sa=Math.sin(o.ang)*.82,an=Math.atan2(sa,ca),c2=Math.cos(o.ang+.55),s2=Math.sin(o.ang+.55)*.82,an2=Math.atan2(s2,c2),t=SK.clock;
  if(!o.kit){const rand=srand(o.seed),lt=o.lite;o.kit={fl:(lt?[-.35,.35]:[-.6,-.2,.2,.6]).map(u=>[o.x+ca*r*u,o.y+sa*r*u,mkPuffs(rand,lt?3:4,r*.26,{d0:.1,d1:1,r:.5})]),du:mkPuffs(rand,lt?4:9,r*.8,{d0:.15,d1:1.1,r:.28,sw:.5}),tr:mkTrails(rand,lt?6:12,r*3,{up:true,life:.55,spread:3.6})}}const Kt=o.kit;
  const k0=clamp(age/.45,0,1),sm=k0*k0*(3-2*k0),fade=clamp((o.dur-age)/.5,0,1);
  // 틈: 천천히 벌어짐(레이즈와 같은 박자), 벤 뒤에는 위아래로 갈라지며 지옥불이 뿜어지다 닫힘
  if(age<H){hRift(c,o.x,o.y,o.ang,r*1.15,r*.36*(o.wm||1)*(.08+.92*sm)*(1+.04*Math.sin(age*9)),1,age,o.seed%7);
    c.globalCompositeOperation='lighter';SK.am=.8;for(let i=0;i<(o.lite?5:9);i++){const u=((age*2.4+hsh(i,o.seed%53))%1),sd=i%2?1:-1,al=(hsh(i,o.seed%29)-.5)*1.6*r,D=(30+70*hsh(i,9))*(1-u)+r*.08,px=o.x+ca*al+Math.sin(o.ang)*D*sd,py=o.y+sa*al-Math.cos(o.ang)*D*sd*.82;drawStreak(c,ST_H(),px,py,an+Math.PI/2,7+9*u,1.8,.75*Math.sin(Math.PI*u)*sm)}
    if(age>.15&&Math.random()<.9){const u=rnd(-1,1)*r*.8,sd=Math.random()<.5?1:-1,d=rnd(40,95),px=o.x+ca*u+Math.sin(o.ang)*d*sd,py=o.y+sa*u-Math.cos(o.ang)*d*sd*.82;part({kind:'mote',x:px,y:py,vx:-Math.sin(o.ang)*sd*d*4,vy:Math.cos(o.ang)*sd*d*4*.82,life:.22,color:Math.random()<.5?'#c08aff':'#d0304a',size:rnd(1,1.7),drag:.6})}SK.am=1}
  else{const tt=age-H,off=r*.14*ease(clamp(tt/.16,0,1)),k=fade;hRift(c,o.x+Math.sin(o.ang)*off,o.y-Math.cos(o.ang)*off*.82,o.ang,r*1.1,r*.2*(o.wm||1),k,age,o.seed%7);hRift(c,o.x-Math.sin(o.ang)*off,o.y+Math.cos(o.ang)*off*.82,o.ang,r*1.1,r*.2*(o.wm||1),k,age,o.seed%5);
    if(!o.pop){o.pop=true;hEmbers(o.x,o.y,10,200);const NT=o.nt||8;for(let i=0;i<NT;i++){const u=(i/(NT-1)*2-1)*.9;add({k:'hTongue',x:o.x+ca*r*u+rnd(-4,4),y:o.y+sa*r*u+8,h:(o.fh||70)*(1-Math.abs(u)*.45),wr:1.05,dur:.9,delay:i*.02,seed:i,ne:2,t:3})}}
    for(const f of Kt.fl)snowDust(c,f[0],f[1],f[2],clamp(tt/.5,0,1),1.3,10,.5,sFlamePH,'source-over');snowDust(c,o.x,o.y,Kt.du,clamp(tt/.7,0,1),1.5,12,.55,sSoot);
    // 촹: 틈을 가로질러 한 번에 벰(레이즈와 같은 각도, 검붉게)
    const dr=clamp(tt/.04,0,1);SK.am=.85;if(tt<.85)drawStreak(c,ST_H(),o.x,o.y,an2,r*1.7,3.5,.65*(1-tt/.85),dr);if(tt<.5)drawStreak(c,ST_H(),o.x,o.y,an2,r*1.75,22,.7*(1-tt/.5),dr);if(tt<.26)drawStreak(c,ST_HC(),o.x,o.y,an2,r*1.7,9,1-tt/.26,dr);if(tt<.14)drawStreak(c,ST_HW(),o.x,o.y,an2,r*1.7,5,.8*(1-tt/.14),dr);
    c.globalCompositeOperation='lighter';if(tt<.2){const g=1-tt/.2;glow(c,'#e8c8ff',o.x,o.y,r*.25,g*.4);glow(c,'#8a2ad0',o.x,o.y,r*1.2,g*.45)}drawTrails(c,o.x,o.y,Kt.tr,tt,'#c060e0');SK.am=1}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 틈을 따라 흐르는 붉은 번개(전격: 테르미트의 세 번째 갈래)
function hBoltAlong(x,y,ang,r,t0,n){const ca=Math.cos(ang),sa=Math.sin(ang)*.82;for(let i=0;i<n;i++){const pts=[];for(let j=0;j<=6;j++){const u=j/6*2-1;pts.push([x+ca*r*1.05*u+rnd(-6,6),y+sa*r*1.05*u+rnd(-6,6)])}add({k:'chainflash',x,y,pts,r:400,dur:.22,delay:t0+i*.12,t:3,color:'#b070ff',am:.55})}}
function hBoltOut(x,y,r,t0,n){enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<r*1.6&&Math.hypot(e.x-x,e.y-y)>r*.3).slice(0,n).forEach((e,i)=>add({k:'chainflash',x,y,pts:[[x+rnd(-r*.5,r*.5)*.6,y+rnd(-8,8)],[e.x,e.y]],r:400,dur:.25,delay:t0+i*.05,t:3,color:'#c080ff',am:.5}))}
function hellR1(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(140,c.r||160),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?ne:f9tg(c,R),a=rnd(0,Math.PI),H=.62;
  add({k:'hraze',x:g.x,y:g.y,ang:a,r:R*.95,hold:H,fh:84,wm:.7,nt:10,seed:(Math.random()*999)|0,dur:H+1.1,t:3});
  add({k:'hWhirl',x:g.x,y:g.y,r:60,dur:1.1,delay:H+.05,t:3});add({k:'hTwister',x:g.x,y:g.y,h:150,w:18,dur:.95,delay:H+.1,t:3});add({k:'xSea',x:g.x,y:g.y,r:R*.5,dur:1.6,delay:H,t:3});hSmoke(g.x,g.y,4,12);shake=Math.max(shake,1)}
function hellR2(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(160,c.r||180),ne=crowd(),g=ne&&Math.hypot(ne.x-c.x,ne.y-c.y)<R*2?ne:f9tg(c,R),a=rnd(0,Math.PI),H=.62,rr=R*.82;
  add({k:'hraze',x:g.x,y:g.y,ang:a,r:rr,hold:H,fh:92,wm:.8,seed:(Math.random()*999)|0,dur:H+1.2,t:3});
  hBoltAlong(g.x,g.y,a,rr,.12,4);hBoltOut(g.x,g.y,rr,.3,6);
  // 가로 베기에 번개가 실림
  {const a2=a+.55,ca=Math.cos(a2),sa=Math.sin(a2)*.82,pts=[];for(let j=0;j<=7;j++){const u=j/7*2-1;pts.push([g.x+ca*rr*1.6*u+rnd(-5,5),g.y+sa*rr*1.6*u+rnd(-5,5)])}add({k:'chainflash',x:g.x,y:g.y,pts,r:400,dur:.3,delay:H,t:3,color:'#e0b8ff',am:.6})}
  // 중심부 폭발: 회오리와 낙뢰
  add({k:'hWhirl',x:g.x,y:g.y,r:95,dur:1.3,delay:H+.05,t:3});add({k:'hTwister',x:g.x,y:g.y,h:220,w:28,dur:1.15,delay:H+.1,t:3});
  add({k:'chainflash',x:g.x,y:g.y-60,pts:[[g.x+rnd(-30,30),g.y-300],[g.x,g.y-20]],r:300,dur:.3,delay:H+.35,t:3,color:'#c890ff',am:.6});
  add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.38,big:true,dur:1.1,delay:H+.37});add({k:'xSea',x:g.x,y:g.y,r:R*.75,dur:1.8,delay:H,t:3});hSmoke(g.x,g.y,6,14,-40,50);shake=Math.max(shake,1)}
function hellR3(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190),cw=crowd()||{x:c.x,y:c.y-R*.6},CX=cw.x,CY=cw.y,R0=R*.82,a0=-Math.PI/2+rnd(-.2,.2),H=.7,P=[];
  for(let k=0;k<5;k++){const a=a0+k*TAU/5;P.push([CX+Math.cos(a)*R0,CY+Math.sin(a)*R0*.82])}
  for(let k=0;k<5;k++){const A=P[k],B=P[(k+2)%5],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,ang=Math.atan2((B[1]-A[1])/.82,B[0]-A[0]),len=Math.hypot(B[0]-A[0],(B[1]-A[1])/.82);
    add({k:'hraze',x:mx,y:my,ang,r:len/2.3,hold:H+k*.03,fh:60,wm:.42,nt:4,lite:1,seed:(Math.random()*999)|0,dur:H+1.3,t:3});hBoltAlong(mx,my,ang,len/2.3,.2+k*.05,2)}
  P.forEach(([x,y],i)=>{const dl=H+.15+i*.07;add({k:'hWhirl',x,y,r:55,dur:1.2,delay:dl,t:3});add({k:'hTwister',x,y,h:170,w:20,dur:1.05,delay:dl+.05,t:3});add({k:'chainflash',x,y:y-60,pts:[[x+rnd(-25,25),y-280],[x,y-20]],r:300,dur:.28,delay:dl+.3,t:3,color:'#c890ff',am:.55})});
  // 마지막: 별 가운데를 거대한 가로 베기가 가르며 큰 회오리
  add({k:'hraze',x:CX,y:CY,ang:a0+Math.PI/2+.3,r:R*.8,hold:.35,fh:110,wm:.7,nt:7,seed:7,dur:1.6,delay:H+.55,t:3});
  add({k:'hWhirl',x:CX,y:CY,r:120,dur:1.4,delay:H+.95,t:3});add({k:'hTwister',x:CX,y:CY,h:280,w:34,dur:1.2,delay:H+1,t:3});
  add({t:3,k:'hBurst',x:CX,y:CY,r:R*.42,big:true,dur:1.2,delay:H+1.2});add({k:'xSea',x:CX,y:CY,r:R*1.05,dur:2,delay:H+.9,t:3});hSmoke(CX,CY,10,18,-45,70);shake=Math.max(shake,1)}
{const pI=FU.infernalblade,pT=FU.thermite;FU.infernalblade=(q,s)=>window.HELLV==='R'?(s.awake?hellR3:hellR1)(q,s):pI(q,s);FU.thermite=(q,s)=>window.HELLV==='R'?(s.awake?hellR3:hellR2)(q,s):pT(q,s)}

/* ---------- 2026-12-07 최적화: 아포칼립스 프레임 하락(한 프레임 그림 약 3900장) ----------
   모양은 같고 그리는 방법만 바꿈. 매 프레임 수백 개 빛 알갱이로 다시 그리던 틈과 소용돌이를, 처음 한 번 따로 그려 둔 한 장을 돌리고 늘려 씀.
   틈: 벌어지는 정도는 그려 둔 한 장의 세로 크기로 조절. 소용돌이: 그려 둔 한 장을 돌림. */
const HCV={};
function hCache(key,w,h,fn){let cv=HCV[key];if(cv)return cv;cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h);const g=cv.getContext('2d');const am=SK.am;try{fn(g)}finally{SK.am=am}g.globalAlpha=1;g.globalCompositeOperation='source-over';return HCV[key]=cv}
function hRiftTex(L,W,seed){L=Math.round(L/6)*6;W=Math.max(4,Math.round(W/3)*3);const pad=W*2.6,w=L*2+pad*2,h=W*2+pad*2,n=Math.max(8,Math.ceil(L*2/3)),cx=w/2,cy=h/2;
  const pts=[];for(let i=0;i<=n;i++){const u=i/n*2-1,wv=Math.sqrt(Math.max(0,1-u*u));pts.push([cx+L*u,cy+Math.sin(u*6+seed)*W*.18*wv,W*wv])}
  const gl=hCache('rg_'+L+'_'+W+'_'+seed,w,h,g=>{g.globalCompositeOperation='lighter';SK.am=.8;for(const[x,y,ww]of pts){if(ww<.8)continue;glow(g,'#4a1478',x,y,ww*2.4,.17);glow(g,'#c0203a',x,y,ww*1.15,.18)}});
  const dk=hCache('rd_'+L+'_'+W+'_'+seed,w,h,g=>{SK.am=1;g.globalCompositeOperation='source-over';for(const[x,y,ww]of pts){const r=ww*.62;if(r<.8)continue;soft(g,'#030001',x,y,r,.5)}});
  return{gl,dk,w,h,W}}
hRift=function(c,x,y,ang,L,W,k,age,seed){if(k<=.02||W<.5)return;const T=hRiftTex(L,Math.max(12,L*.3),seed%7);
  // 같은 크기로 그려 둔 장을 그대로 씀(벌어지는 동안 크기가 변하면 가까운 크기 장을 고름)
  c.save();c.translate(x,y);c.scale(1,.82);c.rotate(ang);const sy=W/T.W;c.scale(1,sy);
  c.globalCompositeOperation='lighter';c.globalAlpha=clamp(k*(.92+.08*Math.sin(age*12)),0,1);c.drawImage(T.gl,-T.w/2,-T.h/2);
  c.globalCompositeOperation='source-over';c.globalAlpha=clamp(k,0,1);c.drawImage(T.dk,-T.w/2,-T.h/2);c.restore();c.globalAlpha=1};
R.hWhirl=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.5,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,R0=Math.round(o.r/10)*10,r=o.r*(.5+.5*ap),rot=t*3.2;
  const S=R0*2.6,tx=hCache('wh_'+R0,S,S,g=>{g.globalCompositeOperation='lighter';SK.am=.8;const cx=S/2,cy=S/2;for(let arm=0;arm<4;arm++)for(let i=0;i<=70;i++){const u=i/70,a=arm*TAU/4+u*3.4,d=R0*(.12+.9*u),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,w=R0*(.2-.09*u);glow(g,'#5a1a90',x,y,w*1.6,.16);glow(g,'#d0304a',x,y,w*.7,.13*(1-u*.5))}});
  c.globalCompositeOperation='source-over';soft(c,'#12041c',o.x,o.y,r*1.05,.6*k);
  c.save();c.translate(o.x,o.y);c.scale(1,.5);c.rotate(rot);const sc=r/R0;c.scale(sc,sc);c.globalCompositeOperation='lighter';c.globalAlpha=clamp(k,0,1);c.drawImage(tx,-S/2,-S/2);c.restore();
  c.globalCompositeOperation='source-over';c.globalAlpha=1};

/* 2026-12-07 사용자: 지금의 테르미트(틈 하나 + 번개 + 중심부 회오리)를 헬파이어로 올리고, 테르미트를 새로.
   새 테르미트: 틈 셋이 적 무리를 둘러 삼각형으로 벌어지고, 꼭짓점끼리 붉은 번개가 이어 흐름 → 세 틈을 차례로 가로 베기 →
   가운데로 번개가 모이며 큰 회오리와 낙뢰의 중심부 폭발. 단계마다 틈 하나 → 셋(삼각형) → 다섯(별)로 늘어남. */
function hellR2b(q,s){const c=q.find(v=>v.kind==='slash')||q[0]||p,R=Math.max(170,c.r||190),cw=crowd(),g=cw&&Math.hypot(cw.x-c.x,cw.y-c.y)<R*2.2?cw:f9tg(c,R),R0=R*.72,a0=-Math.PI/2+rnd(-.3,.3),H=.62,P=[];
  for(let k=0;k<3;k++){const a=a0+k*TAU/3;P.push([g.x+Math.cos(a)*R0,g.y+Math.sin(a)*R0*.82])}
  for(let k=0;k<3;k++){const A=P[k],B=P[(k+1)%3],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,ang=Math.atan2((B[1]-A[1])/.82,B[0]-A[0]),len=Math.hypot(B[0]-A[0],(B[1]-A[1])/.82);
    add({k:'hraze',x:mx,y:my,ang,r:len/2.3,hold:H+k*.09,fh:74,wm:.6,nt:6,seed:(Math.random()*999)|0,dur:H+1.2,t:3});hBoltAlong(mx,my,ang,len/2.3,.15+k*.06,3)}
  // 꼭짓점끼리 이어 흐르는 번개, 이어서 가운데로 모임
  for(let r2=0;r2<2;r2++)for(let k=0;k<3;k++){const A=P[k],B=P[(k+1)%3];add({k:'chainflash',x:A[0],y:A[1],pts:[A,[(A[0]+B[0])/2+rnd(-12,12),(A[1]+B[1])/2+rnd(-12,12)],B],r:500,dur:.24,delay:.25+r2*.22+k*.05,t:3,color:'#b070ff',am:.5})}
  P.forEach(([x,y],k)=>add({k:'chainflash',x,y,pts:[[x,y],[g.x+rnd(-8,8),g.y+rnd(-8,8)]],r:500,dur:.3,delay:H+.3+k*.04,t:3,color:'#e0b8ff',am:.6}));
  hBoltOut(g.x,g.y,R0,.35,6);
  const fd=H+.4;add({k:'hWhirl',x:g.x,y:g.y,r:110,dur:1.4,delay:fd,t:3});add({k:'hTwister',x:g.x,y:g.y,h:250,w:32,dur:1.2,delay:fd+.05,t:3});
  [0,.22].forEach(d=>add({k:'chainflash',x:g.x,y:g.y-60,pts:[[g.x+rnd(-30,30),g.y-320],[g.x+rnd(-6,6),g.y-20]],r:300,dur:.3,delay:fd+.25+d,t:3,color:'#c890ff',am:.6}));
  add({t:3,k:'hBurst',x:g.x,y:g.y,r:R*.42,big:true,dur:1.2,delay:fd+.28});add({k:'xSea',x:g.x,y:g.y,r:R*.85,dur:1.9,delay:fd,t:3});hSmoke(g.x,g.y,8,16,-40,60);shake=Math.max(shake,1)}
{const pI=FU.infernalblade,pT=FU.thermite;FU.infernalblade=(q,s)=>window.HELLV==='R'?(s.awake?hellR3:hellR2)(q,s):pI(q,s);FU.thermite=(q,s)=>window.HELLV==='R'?(s.awake?hellR3:hellR2b)(q,s):pT(q,s)}

/* 2026-12-07 사용자: "내 근처에 스킬 쓰게 하면 안 되는 거야?" → 헬파이어 계열 세 단계 모두 요원 바로 옆을 중심으로 씀.
   가장 가까운 적 쪽으로만 살짝(최대 50) 치우쳐, 요원이 틈과 회오리 한가운데 서 있게 함. */
function hNear(c){const P=p||c,ne=fuNear(P.x,P.y,400,1)[0];if(!ne)return{x:P.x,y:P.y-10};const d=Math.hypot(ne.x-P.x,ne.y-P.y)||1,m=Math.min(50,d*.4);return{x:P.x+(ne.x-P.x)/d*m,y:P.y+(ne.y-P.y)/d*m}}
{const near=(fn)=>(q,s)=>{const sv=crowd;try{crowd=()=>hNear(p);return fn(q,s)}finally{crowd=sv}};
 const n1=near(hellR2),n2=near(hellR2b),n3=near(hellR3);
 const pI=FU.infernalblade,pT=FU.thermite;FU.infernalblade=(q,s)=>window.HELLV==='R'?(s.awake?n3:n1)(q,s):pI(q,s);FU.thermite=(q,s)=>window.HELLV==='R'?(s.awake?n3:n2)(q,s):pT(q,s)}

/* ---------- 화염방사 대체 후보 3종(2026-12-07, 사용자 "화염방사 스킬 자체 구성을 바꿔야 할 듯") ----------
   지금 무기와 겹치지 않게 고름: 화염탄(표적 폭발, 불바다), 빙결 파동(주변 파동), 중력구체(끌어모음)와 다른 방식.
   참고: 탕탕특공대(Survivor.io)의 가디언(요원 주위를 도는 무기), 화염병, 뱀파이어 서바이버즈류의 따라다니는 장판.
   A 불꽃 정령: 요원 주위를 불꽃 정령 셋이 돌며 닿는 적을 태움.
   B 화염 뱀: 불꽃 뱀 셋이 땅을 타고 꿈틀거리며 가까운 적에게 달려가 물고 터짐, 지나간 자리에 불길이 남음.
   C 불 회오리: 적 무리 쪽에 불 회오리가 생겨 천천히 휩쓸고 다니며 주변을 태움. */
const FLC={core:'#fff1d0',hot:'#ffd27a',mid:'#ff8a3a',deep:'#c43a12'};
R.flOrbit=(c,o,q,age)=>{const ap=ease(clamp(age/.25,0,1)),dn=clamp((o.dur-age)/.35,0,1),k=ap*dn;if(k<=.02)return;const P=p||o,t=SK.clock,rr=o.r*(.6+.4*ap);SK.am=.75;c.globalCompositeOperation='lighter';
  for(let i=0;i<o.n;i++){const a0=age*o.sp+i*TAU/o.n;
    for(let j=24;j>=0;j--){const a=a0-j*.04,x=P.x+Math.cos(a)*rr,y=P.y+Math.sin(a)*rr*.62,f=1-j/24;glow(c,FLC.deep,x,y,16*f+4,.2*k*f);glow(c,FLC.mid,x,y,9*f+3,.24*k*f)}
    const x=P.x+Math.cos(a0)*rr,y=P.y+Math.sin(a0)*rr*.62,fr=(Math.floor(t*14)+i*3)&7;c.save();c.translate(x,y);c.rotate(-Math.PI/2+Math.sin(t*8+i)*.15);c.globalAlpha=clamp(.85*k,0,1);c.drawImage(sFire(fr,0),0,-22,44,44);c.restore();
    glow(c,FLC.mid,x,y,26,.5*k);glow(c,FLC.hot,x,y,12,.7*k);glow(c,FLC.core,x,y,5,.8*k);
    if(!o.hit)o.hit={};for(const e of enemies){if(!(e.hp>0))continue;if(Math.hypot(e.x-x,e.y-y)<26){const key=(e.id||enemies.indexOf(e))+'_'+i;if(!o.hit[key]||t-o.hit[key]>.5){o.hit[key]=t;add({t:3,k:'f9burst',x:e.x,y:e.y,r:22,dur:.6,am:.5})}}}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastA(){add({k:'flOrbit',x:p.x,y:p.y,r:92,n:3,sp:2.8,dur:3.2,t:3})}
R.flSnake=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1),t=SK.clock;if(age>T+.05)return;const dx=o.x2-o.x,dy=o.y2-o.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,P=v=>{const w=Math.sin(v*TAU*1.5+o.ph)*o.amp*Math.sin(v*Math.PI);return[o.x+dx*v+nx*w,o.y+dy*v+ny*w]};
  SK.am=.75;c.globalCompositeOperation='lighter';for(let j=40;j>=0;j--){const v=u-j*.012;if(v<0)continue;const[x,y]=P(v),f=1-j/40;glow(c,FLC.deep,x,y,16*f+4,.22*f);glow(c,FLC.mid,x,y,9*f+3,.28*f)}
  const[hx,hy]=P(u);glow(c,FLC.mid,hx,hy,26,.55);glow(c,FLC.hot,hx,hy,13,.7);glow(c,FLC.core,hx,hy,5,.8);{const fr=Math.floor(t*14)&7,[bx,by]=P(Math.max(0,u-.03)),an=Math.atan2(hy-by,hx-bx);c.save();c.translate(hx,hy);c.rotate(an+Math.PI);c.globalAlpha=.8;c.drawImage(sFire(fr,0),-6,-16,40,32);c.restore()}
  if(!o.lt||u-o.lt>(o.gap||(o.gap=rnd(.05,.11)))){o.lt=u;o.gap=0;add({k:'xSeaF',x:hx,y:hy+2,r:16,dur:1.1,t:3});add({k:'f9tongue',x:hx+rnd(-5,5),y:hy+2+rnd(-3,3),h:20+Math.random()*22,wr:rnd(.7,1.1),dur:rnd(.6,.95),seed:(Math.random()*9)|0,t:3})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastB(){const es=fuNear(p.x,p.y,320,3);const ts=es.length?es.map(e=>({x:e.x,y:e.y})):[0,1,2].map(i=>{const a=i*TAU/3;return{x:p.x+Math.cos(a)*150,y:p.y+Math.sin(a)*120}});
  ts.forEach((g,i)=>{const T=.8+Math.hypot(g.x-p.x,g.y-p.y)/600;add({k:'flSnake',x:p.x,y:p.y,x2:g.x,y2:g.y,T,amp:34,ph:i*2,dur:T+.1,delay:i*.08,t:3});add({t:3,k:'f9burst',x:g.x,y:g.y,r:34,dur:.8,delay:i*.08+T,am:.6})})}
R.flTwister=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.45,0,1),k=ap*dn;if(k<=.02)return;const t=SK.clock,u=clamp(age/o.dur,0,1),x0=o.x+(o.x2-o.x)*u,y0=o.y+(o.y2-o.y)*u,H=o.h*ap,n=16;
  c.globalCompositeOperation='source-over';soft(c,'#1a0804',x0,y0,o.w*2.4,.35*k);c.globalCompositeOperation='lighter';SK.am=.7;glow(c,FLC.deep,x0,y0,o.w*2.6,.35*k);if(!o.noBase){const R0=60,S=R0*2.6,tx=hCache('fwh',S,S,g=>{g.globalCompositeOperation='lighter';SK.am=.8;for(let arm=0;arm<3;arm++)for(let i=0;i<=60;i++){const u=i/60,an=arm*TAU/3+u*3.2,d=R0*(.15+.85*u),x=S/2+Math.cos(an)*d,y=S/2+Math.sin(an)*d,w=R0*(.2-.1*u);glow(g,FLC.deep,x,y,w*1.6,.16);glow(g,FLC.mid,x,y,w*.7,.14*(1-u*.5))}});c.save();c.translate(x0,y0);c.scale(1,.5);c.rotate(-t*4);const sc=o.w*3/R0;c.scale(sc,sc);c.globalAlpha=clamp(k,0,1);c.drawImage(tx,-S/2,-S/2);c.restore();SK.am=.7}
  for(let i=0;i<n;i++){const v=i/(n-1),y=y0-H*v,w=o.w*(.35+v*1.15),sway=Math.sin(t*4+v*5)*o.w*.4*v,x=x0+sway;for(let j=0;j<2;j++){const a=t*10+v*8+j*Math.PI;img(c,sFlameP((i+j*3)%6,0),x+Math.cos(a)*w*.55,y,w*.7,.55*k,0,1)}glow(c,FLC.hot,x,y,w*.35,.25*k)}
  if(!o.em||t-o.em>.04){o.em=t;const a=rnd(0,TAU),v=rnd(.1,.9);part({kind:'mote',x:x0+Math.cos(a)*o.w*(.5+v),y:y0-H*v,vx:-Math.sin(a)*120,vy:rnd(-60,-20),life:rnd(.35,.6),color:Math.random()<.5?'#ffb066':'#ffd9a0',size:rnd(1.1,1.8),drag:1.5})}
  if(!o.bt||t-o.bt>.35){o.bt=t;for(const e of enemies){if(e.hp>0&&Math.hypot(e.x-x0,e.y-y0)<o.w*2.2){add({t:3,k:'f9tongue',x:e.x,y:e.y+4,h:34,dur:.6,seed:(Math.random()*9)|0});break}}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastC(){const cw=fuNear(p.x,p.y,300,1)[0],g=cw?{x:cw.x,y:cw.y}:{x:p.x+90,y:p.y-60},a=Math.atan2(g.y-p.y,g.x-p.x);add({k:'flTwister',x:p.x+Math.cos(a)*40,y:p.y+Math.sin(a)*40,x2:g.x+Math.cos(a)*60,y2:g.y+Math.sin(a)*60,h:140,w:20,dur:2.6,t:3})}
window.__flCast={A:flCastA,B:flCastB,C:flCastC};

/* ---------- 인페르노 기본 무기 후보 추가 3종(2026-12-07, A, B는 후보로 두고 다른 3가지 더) ----------
   게임 분위기(이상현상 수사팀, 도시 장비)에 맞는 장비형 위주.
   D 소이 드론: 요원 곁을 도는 작은 드론이 가까운 적에게 소이탄을 쏨.
   E 테르밋 지뢰: 요원 주변에 지뢰 셋을 던져 깔고, 적이 다가오면 하얗게 달군 쇳물로 터짐.
   F 화염 원반: 불꽃 날이 도는 원반을 던져 적을 꿰뚫고 갔다가 다시 돌아옴(부메랑). */
R.flDrone=(c,o,q,age)=>{const ap=ease(clamp(age/.3,0,1)),dn=clamp((o.dur-age)/.35,0,1),k=ap*dn;if(k<=.02)return;const P=p||o,t=SK.clock,a=age*1.6,x=P.x+Math.cos(a)*o.r,y=P.y+Math.sin(a)*o.r*.6-44+Math.sin(t*6)*2;
  c.globalCompositeOperation='source-over';soft(c,'#000000',x,y+48,14,.4*k);c.globalAlpha=k;
  {const fr=Math.floor(t*16)&7;c.save();c.translate(x,y+4);c.rotate(Math.PI/2);c.globalCompositeOperation='lighter';c.globalAlpha=.8*k;c.drawImage(sFire(fr,0),0,-8,24,16);c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=k}c.fillStyle='#5a5466';c.beginPath();c.ellipse(x,y,17,8,0,0,TAU);c.fill();c.fillStyle='#8a8498';c.beginPath();c.ellipse(x,y-2.5,12,5,0,0,TAU);c.fill();c.fillStyle='#3a3444';for(const sx of[-1,1]){c.beginPath();c.ellipse(x+sx*19,y-4,8,3,0,0,TAU);c.fill()}
  c.globalCompositeOperation='lighter';SK.am=.8;for(const sx of[-1,1]){glow(c,'#d8d0e8',x+sx*19,y-4,10,.3*k)}glow(c,FLC.mid,x,y+5,16,.6*k);glow(c,FLC.hot,x,y+4,6,.85*k);glow(c,FLC.core,x,y+4,2.5,.9*k);SK.am=1;c.globalAlpha=1;
  if(!o.sh||age-o.sh>.55){o.sh=age;const e=fuNear(x,y,260,3)[(Math.random()*3)|0]||fuNear(x,y,260,1)[0];if(e){const T=.22;add({k:'flShot',x,y,x2:e.x,y2:e.y,T,dur:T,t:3});add({t:3,k:'f9burst',x:e.x,y:e.y,r:30,dur:.6,delay:T,am:.55});add({k:'f9tongue',x:e.x,y:e.y+4,h:44,dur:.6,delay:T,seed:(Math.random()*9)|0,t:3})}}
  c.globalCompositeOperation='source-over'};
R.flShot=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);if(age>o.T)return;const x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u-Math.sin(u*Math.PI)*14;c.globalCompositeOperation='lighter';SK.am=.8;
  for(let j=10;j>=0;j--){const v=Math.max(0,u-j*.025),px=o.x+(o.x2-o.x)*v,py=o.y+(o.y2-o.y)*v-Math.sin(v*Math.PI)*14,f=1-j/10;glow(c,FLC.mid,px,py,10*f+3,.3*f)}glow(c,FLC.mid,x,y,12,.6);glow(c,FLC.hot,x,y,7,.8);glow(c,FLC.core,x,y,3,.9);SK.am=1;c.globalCompositeOperation='source-over'};
function flCastD(){add({k:'flDrone',x:p.x,y:p.y,r:52,dur:3.6,t:3})}
R.flMine=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1),t=SK.clock;if(age>=o.boom)return;let x=o.x2,y=o.y2;if(age<T){x=o.x+(o.x2-o.x)*u;y=o.y+(o.y2-o.y)*u-Math.sin(u*Math.PI)*40}
  c.globalCompositeOperation='source-over';soft(c,'#000000',age<T?o.x+(o.x2-o.x)*u:x,age<T?o.y+(o.y2-o.y)*u+6:y+6,14,.45);c.fillStyle='#1e1a24';c.beginPath();c.ellipse(x,y,14,8,0,0,TAU);c.fill();c.fillStyle='#4a4452';c.beginPath();c.ellipse(x,y-2.5,10,5,0,0,TAU);c.fill();
  const arm=age>T+.25,pulse=arm?.6+.4*Math.sin(t*(age>o.boom-.35?40:10)):.3;c.globalCompositeOperation='lighter';SK.am=.8;glow(c,FLC.deep,x,y,26*pulse+6,.35*pulse);glow(c,FLC.mid,x,y-2,14*pulse+5,.6*pulse);glow(c,FLC.core,x,y-2,3.5,.9*pulse);SK.am=1;c.globalCompositeOperation='source-over'};
function flCastE(){for(let i=0;i<3;i++){const ne=fuNear(p.x,p.y,260,3)[i];const a=ne?Math.atan2(ne.y-p.y,ne.x-p.x):i*TAU/3+rnd(-.4,.4),d=ne?Math.min(110,Math.hypot(ne.x-p.x,ne.y-p.y)*.75):rnd(70,110),x2=p.x+Math.cos(a)*d,y2=p.y+Math.sin(a)*d*.8,T=.32,boom=T+.75+i*.18;
  add({k:'flMine',x:p.x,y:p.y-10,x2,y2,T,boom,dur:boom,delay:i*.07,t:3});const dl=i*.07+boom;
  add({k:'f9pool',x:x2,y:y2,r:44,boil:.15,dur:1.3,delay:dl,seed:(Math.random()*99)|0,t:3});add({t:3,k:'f9burst',x:x2,y:y2,r:44,dur:.85,delay:dl,am:.6});
  for(let j=0;j<4;j++){const a2=j/4*TAU+rnd(-.3,.3);add({k:'f9tongue',x:x2+Math.cos(a2)*14,y:y2+Math.sin(a2)*7,h:rnd(36,50),dur:.75,delay:dl+.03,seed:j,t:3})}}}
R.flDisc=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1);if(age>T)return;const P=p||o,out=Math.sin(u*Math.PI),bx=P.x,by=P.y-6,x=bx+Math.cos(o.ang)*o.L*out+Math.sin(o.ang)*o.L*.25*Math.sin(u*TAU),y=by+Math.sin(o.ang)*o.L*out*.82-Math.cos(o.ang)*o.L*.2*Math.sin(u*TAU),t=SK.clock,rot=t*18;
  c.globalCompositeOperation='lighter';SK.am=.8;if(!o.tr)o.tr=[];o.tr.push([x,y]);if(o.tr.length>16)o.tr.shift();o.tr.forEach(([tx,ty],i)=>{const f=i/o.tr.length;glow(c,FLC.deep,tx,ty,20*f+4,.2*f);glow(c,FLC.mid,tx,ty,11*f+3,.26*f)});
  for(let b=0;b<3;b++){const a=rot+b*TAU/3,fr=(Math.floor(t*16)+b*3)&7;c.save();c.translate(x,y);c.scale(1,.7);c.rotate(a);c.globalAlpha=.85;c.drawImage(sFire(fr,0),3,-14,44,28);c.restore()}
  glow(c,FLC.mid,x,y,30,.5);glow(c,FLC.hot,x,y,13,.7);glow(c,FLC.core,x,y,5,.85);
  if(!o.hit)o.hit={};for(const e of enemies){if(!(e.hp>0))continue;const id=enemies.indexOf(e);if(Math.hypot(e.x-x,e.y-y)<30&&(!o.hit[id]||t-o.hit[id]>.4)){o.hit[id]=t;add({t:3,k:'f9burst',x:e.x,y:e.y,r:20,dur:.5,am:.5})}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastF(){const ne=fuNear(p.x,p.y,300,1)[0],a=ne?Math.atan2(ne.y-p.y,ne.x-p.x):rnd(0,TAU);add({k:'flDisc',x:p.x,y:p.y,ang:a,L:200,T:1.3,dur:1.35,t:3});add({k:'flDisc',x:p.x,y:p.y,ang:a+Math.PI*.9,L:170,T:1.2,dur:1.25,delay:.12,t:3})}
Object.assign(window.__flCast,{D:flCastD,E:flCastE,F:flCastF});

/* ---------- 인페르노 기본 무기 후보 3종 더(2026-12-07, "신박한데 인페르노한테 안 어울림") ----------
   인페르노 그림: 붉은 머리, 주황 방화복, 고글, 등에 연료 통, 장난스럽게 웃는 방화광. 자기 손과 연료로 불을 다루는 쪽이 어울림.
   G 연료 점화: 연료를 앞으로 부채꼴로 뿌려 바닥을 적시고, 불씨를 튕겨 불이 연료를 따라 훅 번지며 터짐.
   H 불씨 튕기기: 손가락으로 불씨를 여러 적에게 튕겨 붙이고, 잠깐 뒤 붙은 불씨가 차례로 폭발.
   I 불꽃 채찍: 연료 호스 끝에서 뻗은 불꽃 채찍을 좌우로 크게 휘둘러 후려침, 끝에서 탁 터짐. */
R.flFuel=(c,o,q,age)=>{const sp=ease(clamp(age/.25,0,1)),dn=clamp((o.dur-age)/.4,0,1);if(dn<=0)return;if(!o.b){const rand=srand(o.seed);o.b=[];for(let i=0;i<22;i++){const a=o.ang+(rand()-.5)*o.arc,d=o.r*(.25+.75*Math.sqrt(rand()));o.b.push([Math.cos(a)*d,Math.sin(a)*d*.82,6+rand()*9,d/o.r])}}
  c.globalCompositeOperation='source-over';for(const[bx,by,br,u]of o.b){if(u>sp)continue;soft(c,'#0e0804',o.x+bx,o.y+by,br*1.5,.75*dn);soft(c,'#8a6a3a',o.x+bx-br*.25,o.y+by-br*.25,br*.45,.35*dn)}c.globalAlpha=1};
function flCastG(){const ne=fuNear(p.x,p.y,260,1)[0],a=ne?Math.atan2(ne.y-p.y,ne.x-p.x):rnd(0,TAU),R0=150,arc=1.3,seed=(Math.random()*999)|0;
  for(let i=0;i<10;i++){const aa=a+(Math.random()-.5)*arc,v=rnd(200,330);part({kind:'smoke',x:p.x,y:p.y-8,vx:Math.cos(aa)*v,vy:Math.sin(aa)*v*.82-30,life:rnd(.25,.4),color:'#3a2a14',size:2.5,grow:3,drag:3,add:false})}
  add({k:'flFuel',x:p.x,y:p.y,ang:a,arc,r:R0,seed,dur:1.9,t:3});
  add({k:'flShot',x:p.x,y:p.y-14,x2:p.x+Math.cos(a)*30,y2:p.y+Math.sin(a)*24,T:.12,dur:.12,delay:.45,t:3});
  for(let i=0;i<12;i++){const u=(i+1)/12,aa=a+(Math.random()-.5)*arc*.9,d=R0*(.2+.8*u),x=p.x+Math.cos(aa)*d,y=p.y+Math.sin(aa)*d*.82;add({k:'f9tongue',x,y,h:rnd(44,70),dur:.9,delay:.57+u*.28,seed:i%9,t:3});if(i%3===2)add({t:3,k:'f9burst',x,y,r:30,dur:.8,delay:.6+u*.28,am:.55})}
  add({t:3,k:'f9burst',x:p.x+Math.cos(a)*R0*.75,y:p.y+Math.sin(a)*R0*.75*.82,r:46,big:true,dur:1,delay:.9,am:.6})}
R.flEmber=(c,o,q,age)=>{const e=o.e,x=e&&e.hp>0?e.x:o.x,y=(e&&e.hp>0?e.y:o.y)-10,t=SK.clock,k=clamp(age/.1,0,1)*(age>o.dur-.05?0:1);if(k<=0)return;const fast=age>o.dur-.35;c.globalCompositeOperation='lighter';SK.am=.8;
  const pl=fast?.6+.4*Math.sin(t*40):.7+.3*Math.sin(t*12);glow(c,FLC.deep,x,y,24*pl,.4*k);glow(c,FLC.mid,x,y,13*pl,.6*k);glow(c,FLC.core,x,y,4,.85*k);
  const fr=(Math.floor(t*14)+o.seed)&7;c.save();c.translate(x,y+4);c.rotate(-Math.PI/2);c.globalAlpha=.75*k;c.drawImage(sFire(fr,0),0,-14,36,28);c.restore();SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastH(){const es=fuNear(p.x,p.y,280,5);es.forEach((e,i)=>{const T=.22+i*.03,dl=i*.07;add({k:'flShot',x:p.x,y:p.y-14,x2:e.x,y2:e.y-10,T,dur:T,delay:dl,t:3});const boom=1.0+i*.12;add({k:'flEmber',e,x:e.x,y:e.y,seed:i,dur:boom-dl-T,delay:dl+T,t:3});add({t:3,k:'f9burst',x:e.x,y:e.y,r:40,dur:.9,delay:boom,am:.6});add({k:'f9tongue',x:e.x,y:e.y+4,h:60,dur:.8,delay:boom,seed:i,t:3})})}
R.flWhip=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1),fade=clamp((o.dur-age)/.25,0,1);if(fade<=0)return;const P=p||o,t=SK.clock,sw=ease(u),cur=o.a0+(o.a1-o.a0)*sw,n=26;c.globalCompositeOperation='lighter';SK.am=.75;
  {const al=fade;for(let i=1;i<=60;i++){const v=i/60,lag=v*v*.35*(o.a1>o.a0?-1:1),a=cur+lag,d=o.L*v,x=P.x+Math.cos(a)*d,y=P.y-10+Math.sin(a)*d*.82,w=11-v*6;glow(c,FLC.deep,x,y,w*2,.14*al);glow(c,FLC.mid,x,y,w,.22*al);if(i%3===0)glow(c,FLC.hot,x,y,w*.4,.3*al);if(u<1&&Math.random()<.12)part({kind:'fire',x,y,vx:rnd(-20,20),vy:rnd(-50,-20),life:rnd(.25,.45),size:w*.5,grow:w*.9,drag:2})}}
  {const a=cur+.35*(o.a1>o.a0?-1:1),x=P.x+Math.cos(a)*o.L,y=P.y-10+Math.sin(a)*o.L*.82;glow(c,FLC.hot,x,y,10,.6*fade);glow(c,FLC.core,x,y,4,.8*fade);if(!o.cr&&u>.85){o.cr=1;add({t:3,k:'f9burst',x,y,r:34,dur:.8,am:.6})}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function flCastI(){const ne=fuNear(p.x,p.y,260,1)[0],a=ne?Math.atan2(ne.y-p.y,ne.x-p.x):rnd(0,TAU);add({k:'flWhip',x:p.x,y:p.y,a0:a-1.3,a1:a+1.3,L:150,T:.28,dur:.6,t:3});add({k:'flWhip',x:p.x,y:p.y,a0:a+1.1,a1:a-1.1,L:165,T:.26,dur:.6,delay:.42,t:3})}
Object.assign(window.__flCast,{G:flCastG,H:flCastH,I:flCastI});

/* ---------- 인페르노 기본 무기 후보 J: I(불꽃 채찍) + B(화염 뱀)(2026-12-07) ----------
   불꽃 채찍을 크게 한 번 후려치면, 채찍이 땅에 닿는 순간 불꽃이 뱀 셋으로 풀려나 땅을 기어 가까운 적을 물고 터짐.
   채찍 끝은 뱀 머리처럼 밝게, 뱀이 지나간 자리에 불길이 남음. 시전마다 휘두르는 방향이 번갈아 바뀜. */
let flJdir=1;
function flCastJ(){const ne=fuNear(p.x,p.y,280,1)[0],a=ne?Math.atan2(ne.y-p.y,ne.x-p.x):rnd(0,TAU),d=flJdir;flJdir=-flJdir;const a0=a-1.25*d,a1=a+1.25*d,L=160,T=.26;
  add({k:'flWhip',x:p.x,y:p.y,a0,a1,L,T,dur:.55,t:3});
  // 채찍이 지나간 자리 셋에서 불뱀이 풀려남
  const es=fuNear(p.x,p.y,320,3);[.35,.65,.95].forEach((u,i)=>{const aa=a0+(a1-a0)*u,lag=(.35*.6)*(a1>a0?-1:1),r0=L*(.55+.15*i),sx=p.x+Math.cos(aa+lag)*r0,sy=p.y-10+Math.sin(aa+lag)*r0*.82,dl=T*u+.02;
    const g=es[i]?{x:es[i].x,y:es[i].y}:{x:sx+Math.cos(aa)*110,y:sy+Math.sin(aa)*90},TT=.55+Math.hypot(g.x-sx,g.y-sy)/700;
    add({t:3,k:'f9burst',x:sx,y:sy+8,r:22,dur:.6,delay:dl,am:.5});
    add({k:'flSnake',x:sx,y:sy+8,x2:g.x,y2:g.y,T:TT,amp:26,ph:i*2.1,dur:TT+.1,delay:dl+.04,t:3});
    add({t:3,k:'f9burst',x:g.x,y:g.y,r:40,dur:.85,delay:dl+.04+TT,am:.6});add({k:'f9tongue',x:g.x,y:g.y+4,h:62,dur:.8,delay:dl+.04+TT,seed:i,t:3})})}
window.__flCast.J=flCastJ;

// 뱀이 지나간 자리의 바닥 불빛(불꽃 혀 사이를 이어 톱니처럼 보이지 않게)
R.xSeaF=(c,o,q,age)=>{const a=clamp(age/.12,0,1)*clamp((o.dur-age)/.5,0,1);if(a<=.02)return;c.globalCompositeOperation='lighter';SK.am=.7;glow(c,FLC.deep,o.x,o.y,o.r*1.6,.3*a);glow(c,FLC.mid,o.x,o.y,o.r*.8,.3*a*(.85+.15*Math.sin(SK.clock*9+o.x)));SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};

/* ---------- 인페르노 새 기본 무기(J 채찍 + 뱀) 레벨별 효과와 갈래 진화 시안(2026-12-07) ----------
   레벨 체계는 기존 무기와 같음: Lv1~4 기본, Lv5에 갈래 선택(Lv5~6 1단), Lv7~8 2단, 진화 3단. 갈래 이름은 기존 화염방사 갈래 이름(멜트, 파이어스톰, 컴버션) 그대로.
   Lv1 채찍 한 번 + 불뱀 1 / Lv2 불뱀 2 / Lv3 불뱀 3, 채찍 길어짐 / Lv4 채찍 왕복 두 번, 휘두를 때마다 불뱀 2(총 4)
   멜트(고열 집중): 불뱀 수를 줄이고 크고 뜨거운 푸른 불뱀, 문 자리가 쇳물처럼 녹아 끓음 → 2단 문 자리에서 푸른 불기둥 → 진화 거대한 푸른 불뱀 하나가 땅을 녹이며 적 무리를 꿰뚫고 끝에서 터짐
   파이어스톰(확산): 채찍을 몸 둘레로 한 바퀴 휘돌려 불뱀이 사방으로 → 2단 문 뒤 작은 불뱀 둘로 갈라짐 → 진화 두 바퀴 휘돌려 불뱀 떼가 사방으로 쏟아짐
   컴버션(지속 연소): 불뱀이 지나간 불길이 오래 타고, 문 뒤 다음 적으로 옮겨 감 → 2단 세 번까지 옮겨 감 → 진화 마지막 적을 휘감아 돌며 태우다 크게 폭발 */
const FLB={core:'#f2fbff',hot:'#c8ecff',mid:'#5aa8ff',deep:'#1c48c8'};
R.jWhip=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1),fade=clamp((o.dur-age)/.25,0,1);if(fade<=0)return;const P=p||o,C=o.pal||FLC,sw=ease(u),cur=o.a0+(o.a1-o.a0)*sw,sg=o.a1>o.a0?-1:1,S=o.s||1;c.globalCompositeOperation='lighter';SK.am=.75;
  for(let i=1;i<=60;i++){const v=i/60,a=cur+v*v*.35*sg,d=o.L*v,x=P.x+Math.cos(a)*d,y=P.y-10+Math.sin(a)*d*.82,w=(11-v*6)*S;glow(c,C.deep,x,y,w*2,.14*fade);glow(c,C.mid,x,y,w,.22*fade);if(i%3===0)glow(c,C.hot,x,y,w*.4,.3*fade);if(u<1&&Math.random()<.1&&!o.pal)part({kind:'fire',x,y,vx:rnd(-20,20),vy:rnd(-50,-20),life:rnd(.25,.45),size:w*.5,grow:w*.9,drag:2})}
  {const a=cur+.35*sg,x=P.x+Math.cos(a)*o.L,y=P.y-10+Math.sin(a)*o.L*.82;glow(c,C.hot,x,y,10*S,.6*fade);glow(c,C.core,x,y,4*S,.8*fade)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.jTongueB=(c,o,q,age)=>{const up=clamp(age/.14,0,1),dn=clamp((o.dur-age)/.35,0,1),k=ease(up)*dn;if(k<=.02)return;const t=SK.clock,H=o.h*(.55+.45*ease(up));c.globalCompositeOperation='lighter';SK.am=.7;glow(c,FLB.deep,o.x,o.y,o.h*.5,.3*k);glow(c,FLB.mid,o.x,o.y-H*.15,o.h*.3,.25*k);
  for(let j=0;j<2;j++){const fr=(Math.floor(t*14)+o.seed*3+j*4)&7;c.save();c.translate(o.x,o.y+H*.08);c.rotate(-Math.PI/2+(j?.12:-.1)*Math.sin(t*3+o.seed));c.scale(1,(o.wr||.85));c.globalAlpha=clamp((j?.35:.62)*k,0,1);c.drawImage(sFireBlue(fr),0,-H/2,H,H);c.restore()}SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.jPoolB=(c,o,q,age)=>{const a=clamp(age/.15,0,1)*clamp((o.dur-age)/.45,0,1);if(a<=.02)return;const t=SK.clock;c.globalCompositeOperation='source-over';soft(c,'#060a18',o.x,o.y,o.r*1.1,.5*a);c.globalCompositeOperation='lighter';SK.am=.75;
  for(let i=0;i<6;i++){const an=i/6*TAU+o.x,d=o.r*.45,w=1+.12*Math.sin(t*7+i);glow(c,FLB.deep,o.x+Math.cos(an)*d,o.y+Math.sin(an)*d*.45,o.r*.5*w,.35*a);glow(c,FLB.mid,o.x+Math.cos(an)*d*.6,o.y+Math.sin(an)*d*.27,o.r*.3*w,.35*a)}glow(c,FLB.hot,o.x,o.y,o.r*.3,.4*a);
  if(Math.random()<.3*a)part({kind:'mote',x:o.x+rnd(-o.r,o.r)*.6,y:o.y+rnd(-o.r,o.r)*.25,vx:rnd(-20,20),vy:rnd(-90,-40),life:rnd(.3,.5),color:'#c8ecff',size:rnd(1.2,2),drag:3});SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
R.jSeaF=(c,o,q,age)=>{const a=clamp(age/.12,0,1)*clamp((o.dur-age)/.5,0,1);if(a<=.02)return;const C=o.pal||FLC;c.globalCompositeOperation='lighter';SK.am=.7;glow(c,C.deep,o.x,o.y,o.r*1.6,.3*a);glow(c,C.mid,o.x,o.y,o.r*.8,.3*a*(.85+.15*Math.sin(SK.clock*9+o.x)));SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(o.persist&&Math.random()<.04)add({k:'f9tongue',x:o.x+rnd(-5,5),y:o.y,h:rnd(18,30),dur:.6,seed:(Math.random()*9)|0,t:3})};
// 불뱀(색, 크기, 문 뒤 옮겨 가기, 휘감기)
R.jSnake=(c,o,q,age)=>{const T=o.T,u=clamp(age/T,0,1),t=SK.clock;if(age>T+.05)return;const C=o.pal||FLC,S=o.s||1,dx=o.x2-o.x,dy=o.y2-o.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,P=v=>{const w=Math.sin(v*TAU*1.5+o.ph)*o.amp*Math.sin(v*Math.PI);return[o.x+dx*v+nx*w,o.y+dy*v+ny*w]};
  SK.am=.75;c.globalCompositeOperation='lighter';for(let j=40;j>=0;j--){const v=u-j*.012;if(v<0)continue;const[x,y]=P(v),f=1-j/40;glow(c,C.deep,x,y,(16*f+4)*S,.22*f);glow(c,C.mid,x,y,(9*f+3)*S,.28*f)}
  const[hx,hy]=P(u);glow(c,C.mid,hx,hy,26*S,.55);glow(c,C.hot,hx,hy,13*S,.7);glow(c,C.core,hx,hy,5*S,.8);{const fr=Math.floor(t*14)&7,[bx,by]=P(Math.max(0,u-.03)),an=Math.atan2(hy-by,hx-bx);c.save();c.translate(hx,hy);c.rotate(an+Math.PI);c.globalAlpha=.8;c.drawImage(o.pal?sFireBlue(fr):sFire(fr,0),-6*S,-16*S,40*S,32*S);c.restore()}
  if(!o.lt||u-o.lt>(o.gap||(o.gap=rnd(.05,.11)))){o.lt=u;o.gap=0;add({k:'jSeaF',x:hx,y:hy+2,r:16*S,pal:o.pal,persist:o.persist,dur:o.persist?3:1.1,t:3});if(o.pal)add({k:'jTongueB',x:hx+rnd(-5,5),y:hy+2,h:(22+Math.random()*20)*S,dur:rnd(.6,.9),seed:(Math.random()*9)|0,t:3});else add({k:'f9tongue',x:hx+rnd(-5,5),y:hy+2+rnd(-3,3),h:(20+Math.random()*22)*S,wr:rnd(.7,1.1),dur:rnd(.6,.95),seed:(Math.random()*9)|0,t:3})}
  if(!o.done&&u>=1){o.done=1;o.onBite&&o.onBite(o.x2,o.y2)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 휘감기(컴버션 진화): 불뱀 머리가 적 둘레를 꼬리를 끌며 돌다가 조여들어 폭발
R.jCoil=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),e=o.e,x0=e&&e.hp>0?e.x:o.x,y0=(e&&e.hp>0?e.y:o.y)-4,rr=o.r*(1-.55*u*u),t=SK.clock;SK.am=.75;c.globalCompositeOperation='lighter';
  for(let j=36;j>=0;j--){const a=age*9-j*.09,f=1-j/36,r2=rr*(1+.04*j/36),x=x0+Math.cos(a)*r2,y=y0+Math.sin(a)*r2*.6-Math.sin(a*.5)*4;glow(c,FLC.deep,x,y,15*f+4,.24*f);glow(c,FLC.mid,x,y,8*f+3,.3*f)}
  {const a=age*9,x=x0+Math.cos(a)*rr,y=y0+Math.sin(a)*rr*.6;glow(c,FLC.hot,x,y,13,.75);glow(c,FLC.core,x,y,5,.85)}glow(c,FLC.deep,x0,y0,rr*1.3,.25*u);SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function jBiteFX(x,y,cfg){if(cfg.pal){add({k:'jPoolB',x,y,r:30*(cfg.s||1),dur:cfg.T2?1.6:1.2,t:3});add({k:'jTongueB',x,y:y+3,h:60*(cfg.s||1),dur:.8,seed:(Math.random()*9)|0,t:3});if(cfg.T2>=1){add({k:'jTongueB',x,y:y+2,h:120,wr:.7,dur:1,delay:.3,seed:3,t:3});add({k:'jTongueB',x:x+rnd(-8,8),y:y+4,h:95,wr:.6,dur:.9,delay:.36,seed:6,t:3})}}
  else{add({t:3,k:'f9burst',x,y,r:38*(cfg.s||1),dur:.85,am:.6});add({k:'f9tongue',x,y:y+4,h:58*(cfg.s||1),dur:.8,seed:(Math.random()*9)|0,t:3})}}
// 한 번 휘둘러 불뱀을 풀어놓는 공통 동작
function jSwing(a0,a1,L,n,dl,cfg){const T=Math.abs(a1-a0)>4?.5:.26;add({k:'jWhip',x:p.x,y:p.y,a0,a1,L,T,pal:cfg.pal,s:cfg.ws||1,dur:T+.3,delay:dl,t:3});const used=new Set();
  for(let i=0;i<n;i++){const u=n===1?.75:.25+.7*i/(n-1),aa=a0+(a1-a0)*u,sg=a1>a0?-1:1,r0=L*(.6+.2*((i*7)%3)/2),sx=p.x+Math.cos(aa+.2*sg)*r0,sy=p.y-2+Math.sin(aa+.2*sg)*r0*.82,d0=dl+T*u+.02;
    const cand=enemies.filter(e=>e.hp>0&&!used.has(e)&&Math.hypot(e.x-p.x,e.y-p.y)<340).sort((x,y)=>Math.hypot(x.x-sx,x.y-sy)-Math.hypot(y.x-sx,y.y-sy))[0];if(cand)used.add(cand);
    const g=cand?{x:cand.x,y:cand.y,e:cand}:{x:sx+Math.cos(aa)*120,y:sy+Math.sin(aa)*100};jLaunch(sx,sy,g,d0,cfg,cfg.hops||0,i)}}
function jLaunch(sx,sy,g,d0,cfg,hops,i){const S=cfg.s||1,TT=(.5+Math.hypot(g.x-sx,g.y-sy)/720)*(cfg.slow||1);add({t:3,k:'f9burst',x:sx,y:sy,r:20,dur:.55,delay:d0,am:.45});
  add({k:'jSnake',x:sx,y:sy,x2:g.x,y2:g.y,T:TT,amp:cfg.amp??26,ph:i*2.1,pal:cfg.pal,s:S,persist:cfg.persist,dur:TT+.1,delay:d0+.04,t:3,onBite:(x,y)=>{
    if(cfg.coil&&hops===0){add({k:'jCoil',e:g.e,x,y,r:34,dur:.9,t:3});add({t:3,k:'f9burst',x,y,r:58,big:true,dur:1.1,delay:.9,am:.65});for(let k=0;k<5;k++){const an=k/5*TAU;add({k:'f9tongue',x:x+Math.cos(an)*16,y:y+Math.sin(an)*8,h:rnd(60,80),dur:.9,delay:.92,seed:k,t:3})}return}
    jBiteFX(x,y,cfg);
    if(cfg.split){const es=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<170&&Math.hypot(e.x-x,e.y-y)>20).slice(0,2);for(let k=0;k<2;k++){const t2=es[k]?{x:es[k].x,y:es[k].y}:{x:x+Math.cos(k*Math.PI+rnd(-.6,.6))*90,y:y+Math.sin(k*Math.PI+rnd(-.6,.6))*70};jLaunch(x,y,t2,.02,{...cfg,s:S*.7,split:cfg.split>1?cfg.split-1:0,hops:0},0,k+3)}}
    if(hops>0){const nx=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<220&&Math.hypot(e.x-x,e.y-y)>25&&e!==g.e).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];const t2=nx?{x:nx.x,y:nx.y,e:nx}:{x:x+rnd(-100,100),y:y+rnd(-80,80)};jLaunch(x,y,t2,.05,cfg,hops-1,i+5)}
    else if(cfg.coilEnd){add({k:'jCoil',e:g.e,x,y,r:34,dur:.9,t:3});add({t:3,k:'f9burst',x,y,r:60,big:true,dur:1.1,delay:.9,am:.65});for(let k=0;k<5;k++){const an=k/5*TAU;add({k:'f9tongue',x:x+Math.cos(an)*16,y:y+Math.sin(an)*8,h:rnd(60,80),dur:.9,delay:.92,seed:k,t:3})}}}})}
function jAim(){const ne=fuNear(p.x,p.y,300,1)[0];return ne?Math.atan2(ne.y-p.y,ne.x-p.x):rnd(0,TAU)}
let jDir=1;function jSide(){jDir=-jDir;return jDir}
const JCAST={  // 2026-12-07 재조정: 기본 Lv4 < 갈래 Lv5 < Lv7 < 진화, 진화는 레이즈(9.7) 이하, 이중 융합(방벽 10.9, 레일 14.4) 미만
  L1:()=>{const a=jAim(),d=jSide();jSwing(a-1.2*d,a+1.2*d,140,1,0,{})},
  L2:()=>{const a=jAim(),d=jSide();jSwing(a-1.25*d,a+1.25*d,155,1,0,{s:1.1})},
  L3:()=>{const a=jAim(),d=jSide();jSwing(a-1.25*d,a+1.25*d,155,2,0,{})},
  L4:()=>{const a=jAim(),d=jSide();jSwing(a-1.3*d,a+1.3*d,170,2,0,{s:1.15})},
  M1:()=>{const a=jAim(),d=jSide();jSwing(a-1.15*d,a+1.15*d,178,3,0,{pal:FLB,s:1.4,ws:1.2,amp:18})},
  M2:()=>{const a=jAim();jSwing(a-1.1,a+1.1,175,2,0,{pal:FLB,s:1.3,ws:1.2,amp:18,T2:1});jSwing(a+1,a-1,180,1,.42,{pal:FLB,s:1.3,ws:1.2,amp:16,T2:1})},
  M3:()=>{const a=jAim(),d=jSide();add({k:'jWhip',x:p.x,y:p.y,a0:a-1.4*d,a1:a+.25*d,L:215,T:.3,pal:FLB,s:1.8,dur:.65,t:3});{const nx=p.x+Math.cos(a)*110,ny=p.y+Math.sin(a)*110*.82;add({k:'jPoolB',x:nx,y:ny,r:58,dur:1.9,delay:.26,t:3});for(let k=0;k<4;k++)add({k:'jTongueB',x:nx+rnd(-24,24),y:ny+rnd(-8,8),h:rnd(90,120),wr:.7,dur:.9,delay:.28+k*.05,seed:k+9,t:3})}const L=520,x2=p.x+Math.cos(a)*L,y2=p.y+Math.sin(a)*L*.82;
    add({k:'jSnake',x:p.x+Math.cos(a)*40,y:p.y+Math.sin(a)*30,x2,y2,T:1.0,amp:22,ph:0,pal:FLB,s:2.4,dur:1.1,delay:.28,t:3,onBite:()=>{}});
    for(let i=1;i<=6;i++){const u=i/7,x=p.x+Math.cos(a)*L*u,y=p.y+Math.sin(a)*L*u*.82;add({k:'jPoolB',x,y,r:36,dur:1.8,delay:.28+u,t:3});add({k:'jTongueB',x,y:y+3,h:94,wr:.72,dur:.9,delay:.32+u,seed:i,t:3})}
    const ex=p.x+Math.cos(a)*L*.85,ey=p.y+Math.sin(a)*L*.85*.82;add({k:'jPoolB',x:ex,y:ey,r:62,dur:1.8,delay:1.15,t:3});for(let k=0;k<5;k++)add({k:'jTongueB',x:ex+rnd(-20,20),y:ey+rnd(-6,6),h:rnd(96,130),wr:.65,dur:1,delay:1.18+k*.04,seed:k,t:3})},
  S1:()=>{const a=jAim(),d=jSide();jSwing(a,a+TAU*d,140,4,0,{})},
  S2:()=>{const a=jAim(),d=jSide();jSwing(a,a+TAU*d,155,5,0,{})},
  S3:()=>{const a=jAim(),d=jSide();jSwing(a,a+TAU*d,170,4,0,{split:1,s:1.05})},
  C1:()=>{const a=jAim(),d=jSide();jSwing(a-1.2*d,a+1.2*d,165,1,0,{persist:1,hops:2,slow:1.15})},
  C2:()=>{const a=jAim(),d=jSide();jSwing(a-1.2*d,a+1.2*d,165,2,0,{persist:1,hops:1,slow:1.15,s:.9})},
  C3:()=>{const a=jAim(),d=jSide();jSwing(a-1.25*d,a+1.25*d,175,3,0,{persist:1,hops:2,slow:1.15,coilEnd:1,s:1})}};
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(JCAST).map(([k,f])=>['J'+k,f]))});

// ===== 2026-12-07 인페르노 새 무기 K안: 다른 방법(뱀 개수로 키우지 않고 갈래마다 다른 현상) =====
// 기본: 채찍 → 끝 점화 → 불뱀 1 → 왕복 + 불뱀 2. 멜트: 채찍 자리에 용암이 남고 끓다가 분출. 파이어스톰: 회전 채찍 → 작은 회오리 → 큰 회오리.
// 컴버션: 불뱀이 문 적에 불씨 표식 → 옆으로 옮겨 붙음 → 표식 전부 동시 폭발.
function kWhip(a0,a1,L,dl,o={}){const T=Math.abs(a1-a0)>4?.5:.26;add({k:'jWhip',x:p.x,y:p.y,a0,a1,L,T,pal:o.pal,s:o.s||1,dur:T+.3,delay:dl,t:3});return T}
function kTip(a,L){return {x:p.x+Math.cos(a)*L,y:p.y+Math.sin(a)*L*.82}}
function kArcPts(a0,a1,L,n){const out=[];for(let i=0;i<n;i++){const u=(i+.5)/n,a=a0+(a1-a0)*u;out.push({x:p.x+Math.cos(a)*L*(.75+.2*Math.sin(u*Math.PI)),y:p.y+Math.sin(a)*L*.82*(.75+.2*Math.sin(u*Math.PI)),u})}return out}
function kNear(x,y,r,n,ex=[]){return enemies.filter(e=>e.hp>0&&!ex.includes(e)&&Math.hypot(e.x-x,e.y-y)<r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n)}
function kMark(e,dl,boom,big,mid){add({k:'flEmber',e,x:e.x,y:e.y,seed:(Math.random()*9)|0,dur:boom,delay:dl,t:3});add({t:3,k:'f9burst',x:e.x,y:e.y,r:big?66:mid?48:38,big:!!big,dur:big?1.1:.8,delay:dl+boom,am:big?.62:.52});if(big||mid)f9cluster(e.x,e.y,big?24:16,big?6:3,big?95:60,dl+boom)}
const KCAST={
  L1:()=>{const a=jAim(),d=jSide();kWhip(a-1.2*d,a+1.2*d,140,0)},
  L2:()=>{const a=jAim(),d=jSide(),a1=a+1.25*d,T=kWhip(a-1.25*d,a1,155,0),q=kTip(a1,150);add({t:3,k:'f9burst',x:q.x,y:q.y,r:30,dur:.7,delay:T,am:.5});f9cluster(q.x,q.y,14,3,60,T)},
  L3:()=>{const a=jAim(),d=jSide(),a1=a+1.25*d,T=kWhip(a-1.25*d,a1,160,0),q=kTip(a1,155);const g=kNear(q.x,q.y,320,1)[0];jLaunch(q.x,q.y,g?{x:g.x,y:g.y,e:g}:{x:q.x+Math.cos(a)*140,y:q.y+Math.sin(a)*110},T,{},0,0)},
  L4:()=>{const a=jAim();kWhip(a-1.3,a+1.3,165,0);const T2=kWhip(a+1.2,a-1.2,170,.4),q2=kTip(a-1.2,165);const g=kNear(p.x,p.y,330,1)[0];jLaunch(q2.x,q2.y,g?{x:g.x,y:g.y,e:g}:{x:q2.x-60,y:q2.y+60},.4+T2,{},0,1)},
  // 멜트: 푸른 불. 채찍이 지나간 자리에 용암 웅덩이 → 끓어오름 → 진화는 땅을 내리쳐 분출 고리
  M1:()=>{const a=jAim(),d=jSide(),a0=a-1.2*d,a1=a+1.2*d,T=kWhip(a0,a1,175,0,{pal:FLB,s:1.25});for(const q of kArcPts(a0,a1,170,8)){add({k:'jPoolB',x:q.x,y:q.y,r:27,dur:1.8,delay:T*q.u,t:3});if(q.u>.3&&q.u<.8)add({k:'jTongueB',x:q.x,y:q.y+2,h:44,wr:.6,dur:.6,delay:T*q.u+.3,seed:(q.u*9)|0,t:3})}},
  M2:()=>{const a=jAim(),d=jSide(),a0=a-1.25*d,a1=a+1.25*d,T=kWhip(a0,a1,180,0,{pal:FLB,s:1.3});for(const q of kArcPts(a0,a1,175,7)){add({k:'jPoolB',x:q.x,y:q.y,r:28,dur:1.9,delay:T*q.u,t:3});add({k:'jTongueB',x:q.x,y:q.y+2,h:70,wr:.7,dur:.8,delay:T*q.u+.55,seed:(q.u*9)|0,t:3})}},
  M3:()=>{const a=jAim(),d=jSide(),a0=a-1.3*d,a1=a+1.3*d,T=kWhip(a0,a1,190,0,{pal:FLB,s:1.5});for(const q of kArcPts(a0,a1,185,7)){add({k:'jPoolB',x:q.x,y:q.y,r:30,dur:2,delay:T*q.u,t:3});add({k:'jTongueB',x:q.x,y:q.y+2,h:80,wr:.7,dur:.85,delay:T*q.u+.5,seed:(q.u*9)|0,t:3})}
    const c=kTip(a,130);add({k:'jPoolB',x:c.x,y:c.y,r:84,dur:2,delay:T+.15,t:3});for(let k=0;k<6;k++){const an=k/6*TAU,x=c.x+Math.cos(an)*66,y=c.y+Math.sin(an)*66*.6;add({k:'jTongueB',x,y,h:rnd(100,125),wr:.7,dur:1,delay:T+.35+k*.04,seed:k,t:3})}shake=Math.max(shake,1)},
  // 파이어스톰: 회전 채찍 + 불길 고리 → 작은 회오리 둘 → 큰 회오리
  S1:()=>{const a=jAim(),d=jSide(),T=kWhip(a,a+TAU*d,155,0,{s:1.15});for(let k=0;k<14;k++){const an=a+TAU*d*(k+.5)/14;add({k:'f9tongue',x:p.x+Math.cos(an)*128,y:p.y+Math.sin(an)*128*.82,h:rnd(52,72),dur:.7,delay:T*(k+.5)/10,seed:k,t:3})}},
  S2:()=>{const a=jAim(),d=jSide(),T=kWhip(a,a+TAU*d,155,0);for(let k=0;k<10;k++){const an=a+TAU*d*(k+.5)/10;add({k:'f9tongue',x:p.x+Math.cos(an)*130,y:p.y+Math.sin(an)*130*.82,h:rnd(44,62),dur:.7,delay:T*(k+.5)/10,seed:k,t:3})}
    for(const s of [0,Math.PI]){const b=a+s;add({k:'flTwister',x:p.x+Math.cos(b)*60,y:p.y+Math.sin(b)*50,x2:p.x+Math.cos(b)*230,y2:p.y+Math.sin(b)*190,h:90,w:13,dur:1.8,delay:T,noBase:1,t:3})}},
  S3:()=>{const a=jAim(),d=jSide(),T=kWhip(a,a+TAU*d,165,0,{s:1.15});for(let k=0;k<12;k++){const an=a+TAU*d*(k+.5)/12;add({k:'f9tongue',x:p.x+Math.cos(an)*138,y:p.y+Math.sin(an)*138*.82,h:rnd(50,70),dur:.75,delay:T*(k+.5)/12,seed:k,t:3})}
    const g=kNear(p.x,p.y,320,1)[0],tx=g?g.x:p.x+Math.cos(a)*200,ty=g?g.y:p.y+Math.sin(a)*160;add({k:'flTwister',x:p.x+Math.cos(a)*50,y:p.y+Math.sin(a)*40,x2:tx+Math.cos(a)*90,y2:ty+Math.sin(a)*70,h:135,w:19,dur:2.2,delay:T,noBase:1,t:3});
    for(const s of [2.4]){const b=a+s;add({k:'flTwister',x:p.x+Math.cos(b)*60,y:p.y+Math.sin(b)*50,x2:p.x+Math.cos(b)*210,y2:p.y+Math.sin(b)*170,h:80,w:11,dur:1.5,delay:T+.1,noBase:1,t:3})}},
  // 컴버션: 물린 적에 불씨 표식(시간차 폭발) → 옆으로 번짐 → 진화는 표식 전부 동시 대폭발
  C1:()=>{const a=jAim(),d=jSide(),T=kWhip(a-1.2*d,a+1.2*d,160,0);const es=kNear(p.x,p.y,300,3);es.forEach((e,i)=>{const T2=.3+Math.hypot(e.x-p.x,e.y-p.y)/900;add({k:'jSnake',x:p.x,y:p.y-4,x2:e.x,y2:e.y,T:T2,amp:20,ph:i*2,dur:T2+.1,delay:T+i*.06,t:3});kMark(e,T+i*.06+T2,.8,false)})},
  C2:()=>{const a=jAim(),d=jSide(),T=kWhip(a-1.25*d,a+1.25*d,165,0);const es=kNear(p.x,p.y,300,3),used=[...es];es.forEach((e,i)=>{const T2=.3+Math.hypot(e.x-p.x,e.y-p.y)/900,t0=T+i*.06+T2;add({k:'jSnake',x:p.x,y:p.y-4,x2:e.x,y2:e.y,T:T2,amp:20,ph:i*2,dur:T2+.1,delay:T+i*.06,t:3});kMark(e,t0,.75,false,true);
    const n=kNear(e.x,e.y,180,1,used)[0];if(n){used.push(n);add({k:'jSnake',x:e.x,y:e.y,x2:n.x,y2:n.y,T:.3,amp:14,ph:i,s:.7,dur:.4,delay:t0+.75,t:3});kMark(n,t0+1.05,.6,false,true)}})},
  C3:()=>{const a=jAim(),d=jSide(),T=kWhip(a-1.3*d,a+1.3*d,170,0,{s:1.1});const es=kNear(p.x,p.y,320,5);let last=0;es.forEach((e,i)=>{const T2=.3+Math.hypot(e.x-p.x,e.y-p.y)/900,t0=T+i*.07+T2;last=Math.max(last,t0);add({k:'jSnake',x:p.x,y:p.y-4,x2:e.x,y2:e.y,T:T2,amp:20,ph:i*2,dur:T2+.1,delay:T+i*.07,t:3})});
    const boomAt=last+.55;es.forEach((e,i)=>{const t0=T+i*.07+.3+Math.hypot(e.x-p.x,e.y-p.y)/900;kMark(e,t0,boomAt-t0,true)});setTimeout(()=>{shake=Math.max(shake,1)},boomAt*1000)}};
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(KCAST).map(([k,f])=>['K'+k,f]))});

// ===== 2026-12-07 인페르노 새 무기 W안(처음부터 다시): 화염 채찍이 주인공, 차원 검격처럼 3박자(모으기 → 타격 → 여파) =====
// 타격은 굵은 불꽃 초승달(채찍 궤적)과 흰 심, 채찍 끝에서 '딱' 터짐, 여파로 궤적을 따라 불꽃이 피어올랐다 사그라듦.
// 단계: 같은 채찍질이 길어지고, 왕복하고, 끝 폭발이 커짐. 갈래: 멜트(내리쳐 앞으로 용암 줄기) / 파이어스톰(연속 회전, 불길이 퍼져 나감) / 컴버션(맞은 적에 불씨 → 시간차 폭발).
const W_H=.14;
function sSlashFire(key,R,G,B,span){return tex('slashfire_'+key+span,256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),ta=Math.abs(a/span);o[0]=R;o[1]=G;o[2]=B;o[3]=0;if(ta>=1||r>1)return;const ro=.86-.06*ta*ta,th=.3*(1-Math.pow(ta,1.5))+.01,v=(r-(ro-th))/th;if(v<-.1)return;const core=Math.exp(-Math.pow((v-.9)/.075,2)),body=v>0&&v<=1?Math.pow(v,1.5)*(.5+1.1*fbm(a*9+2,r*22,3)):0,halo=v>1?Math.exp(-(v-1)*9)*.45:0,tp=Math.pow(1-ta*ta,1.6),al=clamp(core*.9+body*.75+halo,0,1)*tp*clamp((1-r)*14,0,1);o[0]=R+(255-R)*core;o[1]=G+(226-G)*core*.85;o[2]=B+(150-B)*core*.6;o[3]=al})}
const SQ_FI=(sp=1)=>sSlashFire('fi'+sp,255,118,36,sp),SQ_FD=(sp=1)=>sSlash2('fd'+sp,196,52,14,sp),ST_FI=()=>sStreak('fi3',255,120,40,.35);
R.wLash=(c,o,q,age)=>{const P=p||o,x=P.x,y=P.y-6,K=o.K||1,R0=o.r,dir=o.dir||1,sp=o.sp||1.05,T=o.T||.16;
  if(age<W_H){if(o.nohold)return;const k=age/W_H;c.globalCompositeOperation='lighter';glow(c,FLC.mid,x+Math.cos(o.ang)*10,y+Math.sin(o.ang)*10,26*K*(1-.4*k),.25+.5*k);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(30,60)*K;part({kind:'mote',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:-Math.cos(a)*d*6,vy:-Math.sin(a)*d*6,life:.14,color:'#ffcf8a',size:1.4,drag:.5})}c.globalCompositeOperation='source-over';c.globalAlpha=1;return}
  const t=age-W_H,kk=clamp(t/T,0,1),tipA=o.ang+dir*sp*.92,tx=x+Math.cos(tipA)*R0*.95,ty=y+Math.sin(tipA)*R0*.95;
  if(!o.kit){const rand=srand(o.seed||((Math.random()*999)|0));o.kit={fl:[],sc:[]};const n=Math.round(7*K+3);for(let i=0;i<n;i++){const u=(i+.5)/n,a=o.ang+dir*sp*(u*2-1)*.9;o.kit.fl.push({x:Math.cos(a)*R0*.88,y:Math.sin(a)*R0*.88,u,s:rnd(.8,1.2),v:(rand()*6)|0})}}
  // 타격: 불꽃 초승달이 쓸고 지나감 + 흰 심
  const fade=1-easeIn(clamp((t-T-.05)/.32,0,1));
  if(fade>0){drawSlash(c,SQ_FD(sp),x,y,R0*1.08,o.ang,kk,.55*fade*K,1,dir);drawSlash(c,SQ_FI(sp),x,y,R0,o.ang,kk,.72*fade,2,dir);if(t<T+.05)drawSlash(c,SQ_W(),x,y,R0*.985,o.ang,kk,(1-clamp((t-T)/.05,0,1))*.32,0,dir)}
  // 채찍 끝 '딱'
  if(t>=T&&!o.snap){o.snap=true;sparks(tx,ty,'#ffe0a0',Math.round(8*K),320*K,{life:.7,size:1.5});if(o.tip)add({t:3,k:'f9burst',x:tx,y:ty,r:o.tip,big:o.tip>50,dur:.9,am:.6});shake=Math.max(shake,o.tip>50?1:.6)}
  if(t>=T&&t<T+.14){const g=1-(t-T)/.14;c.globalCompositeOperation='lighter';glow(c,'#ffffff',tx,ty,14*K,g*.85);glow(c,FLC.mid,tx,ty,40*K,g*.55);drawStreak(c,ST_FI(),tx,ty,tipA+Math.PI/2*dir,36*K*(1+g),6*K,g*.6)}
  // 여파: 궤적을 따라 불꽃이 피었다 사그라듦(스치는 순서대로)
  if(o.linger!==0&&!o.lit){o.lit=true;const L=o.linger??1;for(const f of o.kit.fl)add({k:'f9tongue',x:x+f.x,y:y+f.y+4,h:(22+20*K)*f.s*L,dur:.6+.15*L,delay:T*f.u+.02,seed:f.v,t:3})}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wLash(ang,dir,r,dl,o={}){add({k:'wLash',x:p.x,y:p.y,ang,dir,r,sp:o.sp||1.05,T:o.T||.16,K:o.K||1,tip:o.tip||0,linger:o.linger,nohold:o.nohold,dur:W_H+(o.T||.16)+.9,delay:dl||0,seed:(Math.random()*999)|0,t:3});return W_H+(o.T||.16)}
function wTipPt(ang,dir,r,sp=1.05){const a=ang+dir*sp*.92;return {x:p.x+Math.cos(a)*r*.95,y:p.y-6+Math.sin(a)*r*.95}}
function wMarkPop(e,dl,boom,r,big){add({k:'flEmber',e,x:e.x,y:e.y,seed:(Math.random()*9)|0,dur:boom,delay:dl,t:3});add({t:3,k:'f9burst',x:e.x,y:e.y,r,big:!!big,dur:big?1.1:.8,delay:dl+boom,am:big?.62:.52});if(big)f9cluster(e.x,e.y,22,5,90,dl+boom)}
function wHitArc(ang,dir,r,sp=1.05){return enemies.filter(e=>{if(!(e.hp>0))return false;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy);if(d>r*1.15||d<r*.35)return false;const da=Math.atan2(Math.sin(Math.atan2(dy,dx)-ang),Math.cos(Math.atan2(dy,dx)-ang));return Math.abs(da)<sp})}
const WCAST={
  L1:()=>{const a=jAim(),d=jSide();wLash(a,d,130,0,{K:.85})},
  L2:()=>{const a=jAim(),d=jSide();wLash(a,d,150,0,{K:.95,tip:26,sp:1.15})},
  L3:()=>{const a=jAim(),d=jSide();wLash(a,d,155,0,{K:1,tip:28,sp:1.15});wLash(a+.15*d,-d,155,.34,{K:.62,tip:16,sp:1,nohold:1,linger:0})},
  L4:()=>{const a=jAim(),d=jSide();wLash(a,d,165,0,{K:1,tip:26,sp:1.2});wLash(a+.15*d,-d,168,.34,{K:.7,tip:24,sp:1.05,nohold:1,linger:.35})},
  // 멜트: 채찍을 앞으로 내리침 → 앞으로 용암 줄기가 이어서 터짐(푸른 불꽃은 쓰지 않음, 짙은 주황과 붉은 용암)
  M1:()=>{const a=jAim();const T=wLash(a,1,160,0,{K:1.3,sp:.6,T:.12,linger:.6,tip:36});wFissure(a,220,5,T,{h:78,r:22})},
  M2:()=>{const a=jAim();const T=wLash(a,1,170,0,{K:1.4,sp:.6,T:.12,linger:.6,tip:40});wFissure(a,270,6,T,{h:92,r:26})},
  M3:()=>{const a=jAim();wLash(a+.7,-1,150,0,{K:1.2,sp:.8,T:.13,linger:.3});const T=wLash(a,1,185,.22,{K:1.5,sp:.6,T:.12,tip:50,nohold:1})+.22;for(const da of [-.42,0,.42])wFissure(a+da,da?170:320,da?3:7,T+(da?.12:0),{h:da?70:105,r:da?20:26,end:!da});setTimeout(()=>{shake=Math.max(shake,1)},(T+.6)*1000)},
  // 파이어스톰: 연속 회전 채찍. 한 바퀴마다 불길이 고리 모양으로 바깥으로 퍼짐(테두리 없는 불꽃들)
  S1:()=>{const a=jAim(),d=jSide();wLash(a,d,145,0,{K:1.15,sp:.95,T:.2,linger:.8});wLash(a+3.14*d,d,175,.18,{K:.9,sp:.9,T:.18,nohold:1,linger:.6});wWave(a,150,14,.36,54)},
  S2:()=>{const a=jAim(),d=jSide();for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,140+k*30,k*.14,{K:1.1,sp:.9,T:.18,nohold:k>0,linger:.7});wWave(a,150,14,.42,58);wWave(a+.3,215,12,.62,46)},
  S3:()=>{const a=jAim(),d=jSide();for(let k=0;k<4;k++)wLash(a+k*1.57*d,d,130+k*30,k*.12,{K:1.25,sp:.9,T:.17,nohold:k>0,tip:k===3?44:0,linger:.6});wStorm(a,d,.5)},
  // 컴버션: 채찍에 맞은 적에 불씨 → 시간차로 펑. Lv7은 옆으로 옮겨 붙음, 진화는 표식이 많이 붙은 뒤 한꺼번에 대폭발
  C1:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,165,0,{K:1.1,sp:1.2});const hit=wHitArc(a,d,165,1.2).slice(0,2);hit.forEach((e,i)=>wChain(e,T+i*.06,2,30,4,[e]))},
  C2:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,170,0,{K:1.15,sp:1.25});const hit=wHitArc(a,d,170,1.25).slice(0,3),used=[...hit];hit.forEach((e,i)=>wChain(e,T+i*.06,5,42,5,used))},
  C3:()=>{const a=jAim(),d=jSide();wLash(a,d,175,0,{K:1.2,sp:1.3});const T=wLash(a+.1*d,-d,185,.32,{K:1.25,sp:1.3,nohold:1})+.32;const hit=[...new Set([...wHitArc(a,d,175,1.3),...wHitArc(a,-d,185,1.3)])].slice(0,4),used=[...hit];let last=0;hit.forEach((e,i)=>{last=Math.max(last,wChain(e,T-.2+i*.05,6,46,7,used,true))});const cx=p.x,cy=p.y;add({t:3,k:'f9burst',x:cx+Math.cos(a)*120,y:cy+Math.sin(a)*100,r:80,big:true,dur:1.2,delay:last+.15,am:.6});f9cluster(cx+Math.cos(a)*120,cy+Math.sin(a)*100,46,8,150,last+.15);setTimeout(()=>{shake=Math.max(shake,1)},(last+.15)*1000)},};
// 용암 균열: 앞으로 땅이 갈라지며(어두운 그을음 + 용암 웅덩이) 기둥이 줄지어 솟고 마그마 덩이가 튐
function wFissure(a,L,n,t0,o={}){const x=p.x,y=p.y;for(let i=1;i<=n;i++){const u=i/n,px=x+Math.cos(a)*(50+L*u),py=y+Math.sin(a)*(50+L*u)*.82,dl=t0+i*.055;add({k:'f9pool',x:px,y:py,r:o.r||26,boil:.45,dur:1.6,delay:dl,seed:i,t:3});f9cluster(px,py,(o.r||26)*.5,3,(o.h||100)*(.75+.35*u),dl);setTimeout(()=>{try{rocks(px,py,18,'#ff7a2a',3,.8)}catch(_){}},dl*1000);
  if(o.side&&i%2===0)for(const s of [-1,1]){const qx=px+Math.cos(a+s*1.57)*44,qy=py+Math.sin(a+s*1.57)*44*.82;f9cluster(qx,qy,10,2,(o.h||100)*.5,dl+.07)}}
 if(o.end){const ex=x+Math.cos(a)*(50+L),ey=y+Math.sin(a)*(50+L)*.82,dl=t0+n*.055+.12;add({k:'f9pool',x:ex,y:ey,r:56,boil:.3,dur:1.7,delay:dl,seed:9,t:3});add({t:3,k:'f9burst',x:ex,y:ey,r:66,big:true,dur:1.1,delay:dl,am:.6});f9cluster(ex,ey,30,5,130,dl)}}
// 불기둥 폭풍: 불기둥 12개가 나선으로 돌며 차례로 솟고 바깥으로 밀려남, 마지막에 가운데로 모였다 터짐
function wStorm(a,d,t0){for(let i=0;i<10;i++){const an=a+d*i*.62,rr=60+i*17,x=p.x+Math.cos(an)*rr,y=p.y+Math.sin(an)*rr*.82,dl=t0+i*.06;add({k:'f9tongue',x,y,h:95+i*4,wr:1,dur:.9,delay:dl,seed:i%9,t:3});add({k:'f9tongue',x:x+Math.cos(an+1.57)*14,y:y+Math.sin(an+1.57)*10,h:70,dur:.8,delay:dl+.05,seed:(i+3)%9,t:3});setTimeout(()=>{try{for(let k=0;k<3;k++){const b=an+d*1.6+rnd(-.4,.4);part({kind:'mote',x,y:y-30,vx:Math.cos(b)*rnd(120,220),vy:Math.sin(b)*rnd(80,160)-40,life:rnd(.5,.9),color:Math.random()<.5?'#ffb066':'#ffe0a0',size:rnd(1.4,2.2),drag:1.2})}}catch(_){}},dl*1000)}
 wWave(a,190,16,t0+.45,58);add({t:3,k:'f9burst',x:p.x,y:p.y,r:60,big:true,dur:1.05,delay:t0+.8,am:.5});f9cluster(p.x,p.y,24,5,110,t0+.8)}
// 연쇄 점화: 맞은 적이 터지면 가까운 적에게 옮겨 붙어 다시 터짐(갈수록 조금씩 커짐). 반환: 마지막 폭발 시각
function wChain(e,t0,hops,r,grow,used,fast){let cur=e,t=t0,last=t0,rr=r;for(let h=0;h<hops&&cur;h++){const boom=h?(fast?.14:.22):(fast?.4:.55);wMarkPop(cur,t,boom,rr,h>=hops-2);last=t+boom;const nx=kNear(cur.x,cur.y,190,1,used)[0];if(nx){used.push(nx);add({k:'jSnake',x:cur.x,y:cur.y,x2:nx.x,y2:nx.y,T:.16,amp:10,ph:h,s:.6,dur:.2,delay:t+boom,t:3})}cur=nx;t=t+boom+(fast?.03:.06);rr+=grow}return last}
function wWave(a,r,n,dl,h){for(let i=0;i<n;i++){const an=a+i/n*TAU,x=p.x+Math.cos(an)*r,y=p.y+Math.sin(an)*r*.82;add({k:'f9tongue',x,y,h:rnd(h*.8,h),dur:.75,delay:dl+i*.012,seed:i%9,t:3})}}
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(WCAST).map(([k,f])=>['W'+k,f]))});

// ===== 2026-12-07 W안 3차(사용자 지시): 멜트, 컴버션 새로 / 파이어스톰은 가운데 폭발 기둥에서 폭발 파동이 퍼지고 끝에 연기 / 불기둥은 자연스럽게 =====
// 자연스러운 불기둥: 바닥이 먼저 달아오름 → 아래에서 위로 자라 오름(0.3초, 끝으로 갈수록 느려짐) → 위로 불꽃 조각이 떨어져 나가며 흔들림 → 뿌리부터 꺼지며 떠오르고 연기로 흩어짐
// 위로 타오르는 불꽃 그림 8장면: 아래는 둥글고 넓게, 위로 갈수록 가늘어지며 혀처럼 갈라짐(잡음이 위로 흘러 올라감). 기존 sFire는 꼭짓점에서 퍼지는 부채라 세우면 거꾸로 선 원뿔처럼 보였음
// 위로 타오르는 불꽃 그림 2차(2026-12-07, 사용자: 불 이펙트만 더 자연스럽게): 16장면이 끊김 없이 이어지는 흐름(두 잡음을 섞어 처음과 끝이 맞물림),
// 뿌리는 희고 노랗게 → 위로 주황 → 붉게 → 끝은 거의 투명한 검붉은 빛. 가장자리는 부드럽게 흐려짐. 그리는 쪽에서 앞뒤 장면을 섞어 매끄럽게 흔들림
const FL_N=16,FL_RAMP=[[0,58,6,6],[.22,118,16,9],[.4,178,36,12],[.58,228,78,20],[.74,252,138,42],[.88,255,196,96],[1,255,236,186]];/* 2026-12-07 사용자: 너무 밝음 → 검붉은 색을 넓게 */
function flN(x,y){return fbm(x,y,3)}
const sFlameUp=f=>tex('flameup9_'+f,96,(u,v,o)=>{const h=1-v,x=u*2-1,ph=f/FL_N,sp=1.9,
  N=(yy,xx)=>(1-ph)*flN(xx,yy-sp*ph)+ph*flN(xx,yy-sp*(ph-1)),
  sway=(N(h*1.6+3,4.1)-.5)*.6*h*h,xx=x-sway,wd=.6*Math.pow(1-h,.55)*(.85+.3*N(h*2.2,7.3))*sm(h,0,.08)+.015,d=Math.abs(xx)/wd;o[3]=0;if(d>=1.4)return;
  const n=N(h*3.6,xx*2.6+9),n2=N(h*7.5+2,xx*5.5+1);
  let I=(1-sm(d,.0,1.15))*(1.1-h*.6)+(n-.5)*1.15*(.3+h)+(n2-.5)*.32;I*=(1-sm(h,.8,1));I=clamp(I,0,1);
  const T=clamp(I*(1.0-.75*h)+.02,0,1);ramp(T,FL_RAMP,o);const bn=N(xx*3+7,1.3),hb=.03+.2*d*d+.08*bn;o[3]=sm(I,.03,.38)*(1-.4*h)*sm(h,hb-.03,hb+.12)});/* 2026-12-07 바닥이 일직선으로 잘려 보이던 것: 가장자리일수록, 잡음에 따라 바닥이 더 일찍 흐려져 둥글고 들쭉날쭉한 밑동 */
// 앞뒤 장면을 섞어 그림. 몸통은 보통 섞기(색이 하얗게 날아가지 않게) + 위에 더하기 빛을 살짝
// 2026-12-07 프레임 저하 대책: 한 화면(같은 시각)에 그리는 불길 수를 세어, 많으면 장면 섞기와 더하기 빛을 빼고 한 장만 그림. 불꽃 그림은 96px로 줄이고 미리 조금씩 만들어 둠
let FLUT=-1,FLUC=0;
function flameUp(c,x,y,w,h,al,f,gk=1){if(h<2||al<=.02)return;if(SK.clock!==FLUT){FLUT=SK.clock;FLUC=0}FLUC++;const fi=Math.floor(f),fr=f-fi,op=c.globalCompositeOperation;al=clamp(al,0,1);const a=sFlameUp(((fi%FL_N)+FL_N)%FL_N);
  if(FLUC>28){c.globalCompositeOperation='source-over';c.globalAlpha=al*.85;c.drawImage(a,x-w/2,y-h,w,h);if(FLUC<60){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,al*.22*gk);c.drawImage(a,x-w/2,y-h,w,h)}c.globalCompositeOperation=op;return}
  const b=sFlameUp((((fi+1)%FL_N)+FL_N)%FL_N);
  c.globalCompositeOperation='source-over';c.globalAlpha=al*.72*(1-fr);c.drawImage(a,x-w/2,y-h,w,h);c.globalAlpha=al*.72*fr;c.drawImage(b,x-w/2,y-h,w,h);
  c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,al*.32*gk);c.drawImage(fr<.5?a:b,x-w/2,y-h,w,h);c.globalCompositeOperation=op}
{let k=0;const warm=()=>{try{sFlameUp(k++)}catch(_){}if(k<FL_N)setTimeout(warm,60)};setTimeout(warm,800)}
R.wPillar=(c,o,q,age)=>{const t=age,G=.07,T=o.T||.32,up=clamp((t-G)/T,0,1),fall=clamp((t-(o.dur-.5))/.5,0,1),S=SK.clock;SK.am=F9AM*(o.am||1);
  if(!o.kit){const rand=srand(o.seed*7+3);o.kit={w:[...Array(5)].map(()=>({ph:rand(),sp:1.4+rand()*1.2,dx:(rand()-.5)*o.w})),sm:mkPuffs(rand,5,o.w*1.5,{d0:.1,d1:.75,r:.55,dl:.2,sw:.4,fy:.5})}}
  c.globalCompositeOperation='lighter';
  const gk=clamp(t/G,0,1)*(1-fall);soft(c,'#ff5a1e',o.x,o.y,o.w*1.5,.28*gk);glow(c,'#ffc060',o.x,o.y,o.w*.6,.3*gk*(1-.6*up));
  const H=o.h*(1-Math.pow(1-up,3))*(1-.35*fall),lift=fall*o.h*.35,Wd=o.w*2.1*(1-.4*fall);
  if(H>3){for(let j=0;j<4;j++){if(j===1&&FLUC>20)continue;const fr=S*13+o.seed*3+j*5,osc=1+.12*Math.sin(S*(7+j*2.3)+o.seed+j),hh=H*(j===0?1.0:j===1?.8:j===2?.9:.55)*osc,ww=Wd*(j===0?.95:j===1?.7:j===2?.55:.5);flameUp(c,o.x+Math.sin(S*4+o.seed+j*2)*o.w*.12+[0,-.32,.3,0][j]*o.w,o.y+8-lift,ww*1.75,hh,(j===3?.55:.4)*(1-fall)*SK.am*1.5,fr)}
    glow(c,'#ff9a3a',o.x,o.y-H*.25-lift,o.w*1.2,.2*(1-fall))}
  if(false)for(const w of o.kit.w){/* 떨어져 나가는 불꽃 조각: 보석처럼 떠 보여서 뺌 */const ph=(S*w.sp+w.ph)%1,yy=o.y-H*(.62+.55*ph)-lift,sz=o.w*(1.1-.7*ph),al=Math.sin(ph*Math.PI)*(1-fall)*.7;flameUp(c,o.x+w.dx*(.3+ph),yy,sz*.8,sz*1.4,al*SK.am*1.4,S*13+w.ph*16)}
  if(!o.kit.fp)o.kit.fp=mkPuffs(srand(o.seed+11),6,o.w*1.6,{d0:.05,d1:.8,r:.45,dl:.1,sw:.3,fy:.45});snowDust(c,o.x,o.y,o.kit.fp,clamp((t-G*.5)/.7,0,1),1.2,o.h*.2,.32,sFlameP,'lighter');
  if(!o.em&&up>.3){o.em=1;for(let i=0;i<4;i++)part({kind:'mote',x:o.x+rnd(-8,8),y:o.y-H*.5,vx:rnd(-25,25),vy:rnd(-150,-70),life:rnd(.5,.9),color:Math.random()<.5?'#ffb066':'#ffe0a0',size:rnd(1.2,2.1),drag:1.5})}
  if(fall>0)snowDust(c,o.x,o.y-H-lift*.5,o.kit.sm,fall,1.6,o.h*.5,.5,sSoot);
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wPillar(x,y,h,w,dl,o={}){add({k:'wPillar',x,y,h,w,T:o.T||.32,am:o.am||1,dur:o.dur||1.2,delay:dl||0,seed:(Math.random()*97)|0,t:3})}
// 폭발 파동: 가운데에서 불꽃 앞머리가 '솩' 하고 퍼져 나감(빨리 나갔다 끝에서 느려짐). 뒤로 열기 띠, 끝에서 앞머리가 연기로 바뀌며 흩어짐. 테두리 선 없음
R.wRing=(c,o,q,age)=>{const T=o.T||.6,u=clamp(age/T,0,1),e=1-Math.pow(1-u,3),r=o.R0+(o.R-o.R0)*e,S=SK.clock;SK.am=F9AM*(o.am||1);
  if(!o.kit){const rand=srand(o.seed||5),n=Math.round(o.R/7.5);o.kit={f:[...Array(Math.round(n*.6))].map((_,i,A)=>({a:i/A.length*TAU+(rand()-.5)*.1,s:.7+rand()*.6,fr:(rand()*8)|0})),fp:mkPuffs(rand,Math.round(o.R/7),o.R,{d0:.08,d1:1,r:.042,dl:.04,sw:.08,fy:.82}),fp2:mkPuffs(rand,Math.round(o.R/12),o.R*.8,{d0:.06,d1:1,r:.05,dl:.1,sw:.12,fy:.82}),sm:mkPuffs(rand,Math.round(o.R/10),o.R,{d0:.9,d1:1.2,r:.055,dl:.1,sw:.12,fy:.82})}}
  const fa=1-clamp((u-.5)/.5,0,1);c.globalCompositeOperation='lighter';
  if(fa>0){const w=o.w*(.7+.6*(1-u));c.save();c.translate(o.x,o.y);c.scale(1,.82);const g=c.createRadialGradient(0,0,Math.max(0,r-w*2.4),0,0,r+w*.35);g.addColorStop(0,'rgba(255,90,30,0)');g.addColorStop(.62,'rgba(255,110,40,'+(.12*fa*SK.am)+')');g.addColorStop(.9,'rgba(255,190,100,'+(.32*fa*SK.am)+')');g.addColorStop(1,'rgba(255,205,120,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r+w*.35,0,TAU);c.fill();c.restore();
  }/* 앞머리 작은 불꽃(촛불처럼 뾰족해 보여서 뺌): 불꽃 덩이(sFlameP)가 앞머리 */
  snowDust(c,o.x,o.y,o.kit.fp,clamp(age/(T*1.25),0,1),1.6,10,.75,sFlameP,'lighter');snowDust(c,o.x,o.y,o.kit.fp2,clamp((age-.06)/(T*1.3),0,1),1.6,14,.55,sFlameP,'lighter');
  snowDust(c,o.x,o.y,o.kit.sm,clamp((age-T*.55)/(o.dur-T*.55),0,1),1.7,26,.6,sSoot);
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wRing(x,y,R,dl,o={}){add({k:'wRing',x,y,R0:o.R0||24,R,T:o.T||.6,w:o.w||26,h:o.h||46,am:o.am||1,dur:o.dur||1.6,delay:dl||0,seed:(Math.random()*997)|0,t:3})}
// 용융 덩어리(멜트): 채찍이 하늘로 끌어올린 쇳물이 공중에서 끓는 덩어리로 뭉침 → 떨어짐(아래로 길게 늘어남) → 철퍽 튀며 용암 웅덩이와 작은 불기둥
R.wOrb=(c,o,q,age)=>{const F=o.F||.42,T=o.T||.26,S=SK.clock;SK.am=F9AM*(o.am||1);const hx=o.x,top=o.y-o.H;
  if(age<F+T){const fk=ease(clamp(age/F,0,1)),u=clamp((age-F)/T,0,1),yy=top+(o.y-top)*u*u,hx=o.x+(o.dx||0)*(1-u*u),R=o.r*(.35+.65*fk),st=1+u*.9;
    c.globalCompositeOperation='source-over';soft(c,'#1a0600',hx,o.y,o.r*(1.2+1.4*u),.25+.45*u);
    c.globalCompositeOperation='lighter';if(u>0){for(let i=1;i<8;i++){const v=i/8,ty=yy-(yy-top)*v*.45;glow(c,'#ff5a1e',hx,ty,R*(1-v*.6),.12*(1-v))}}
    SK.am=1;const RR=R*1.7;c.save();c.translate(hx,yy);c.scale(1/Math.sqrt(st),st);glow(c,'#ff2a08',0,0,RR*2.4,.4);glow(c,'#ff6a1e',0,0,RR*1.5,.75);c.globalCompositeOperation='source-over';soft(c,'#5a1404',0,0,RR*.95,.55);c.globalCompositeOperation='lighter';glow(c,'#ff9a32',0,0,RR*1.0,.85);glow(c,'#ffd27a',0,RR*.08,RR*.62,.9);glow(c,'#fff4d8',-RR*.22,-RR*.26,RR*.3,.75);
    for(let j=0;j<3;j++){/* 덩어리 위로 타오르는 불길(떨어질 때는 위로 꼬리처럼 길어짐) */flameUp(c,(j-1)*RR*.45,RR*.35,RR*(j===1?1.7:1.2),RR*(j===1?2.3:1.6)*(1+.12*Math.sin(S*8+j*2))*(1+u*.6),.6,S*13+j*5)}c.restore();SK.am=F9AM*(o.am||1);
    if(age<F&&Math.random()<.5)part({kind:'mote',x:hx+rnd(-R,R),y:top+rnd(-R,R),vx:rnd(-20,20),vy:rnd(40,120),life:rnd(.25,.45),color:'#ffb066',size:rnd(1.3,2.2),drag:.5})}
  else if(!o.hit&&o.lite){o.hit=1;add({t:3,k:'f9burst',x:hx,y:o.y,r:o.r*2.2,big:true,dur:1.1,am:.6});for(let i=0;i<12;i++){const b=-Math.PI/2+rnd(-1.4,1.4),v=rnd(140,300);part({kind:'mote',x:hx,y:o.y-6,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:rnd(.5,.9),color:Math.random()<.5?'#ffb066':'#ffe0a0',size:rnd(1.3,2.2),drag:1.6})}shake=Math.max(shake,1.1)}
  else if(!o.hit){o.hit=1;const big=o.r>=30;add({t:3,k:'f9pool',x:hx,y:o.y,r:o.pool,boil:.35,dur:1.9,seed:o.seed,am:.6});add({t:3,k:'f9burst',x:hx,y:o.y,r:o.r*2.1,big,dur:1.05,am:.6});wPillar(hx,o.y,o.r*3.6,o.r*.85,0,{dur:1.1});wRing(hx,o.y,o.pool*1.35,0,{R0:o.r*.6,T:.45,h:30,w:18,am:.8,dur:1.3});{const ng=big?3:2;for(let i=0;i<ng;i++){const a=rnd(0,TAU),d=o.pool*rnd(.25,.8);wPillar(hx+Math.cos(a)*d,o.y+Math.sin(a)*d*.75,o.r*rnd(2.4,3.4),o.r*.6,.35+i*.13,{dur:.95,T:.26})}}
    const n=big?6:4;for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.3,.3),d=o.pool*rnd(.7,1.15),px=hx+Math.cos(a)*d,py=o.y+Math.sin(a)*d*.75;add({t:3,k:'wDrop',x:hx,y:o.y,x2:px,y2:py,T:rnd(.28,.4),s:rnd(5,8)*(big?1.2:1),dur:1.4})}
    for(let i=0;i<(big?14:9);i++){const b=-Math.PI/2+rnd(-1.3,1.3),v=rnd(120,260);part({kind:'mote',x:hx,y:o.y-6,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:rnd(.5,.9),color:Math.random()<.5?'#ffb066':'#ffe0a0',size:rnd(1.3,2.2),drag:1.6})}/* 각진 돌 조각은 보석처럼 보여서 불티로 바꿈 */shake=Math.max(shake,big?1.1:.7)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
// 튀는 쇳물 방울: 포물선으로 날아가 떨어진 자리에 작은 웅덩이와 불꽃
R.wDrop=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);SK.am=F9AM;c.globalCompositeOperation='lighter';
  if(u<1){const x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u-Math.sin(u*Math.PI)*70;glow(c,'#ff6a24',x,y,o.s*2.2,.45);glow(c,'#ffd27a',x,y,o.s,.8)}
  else{if(!o.land){o.land=1;add({t:3,k:'f9pool',x:o.x2,y:o.y2,r:o.s*3.2,boil:.3,dur:1.1,seed:(Math.random()*9)|0});if(Math.random()<.5)wPillar(o.x2,o.y2,o.s*7,o.s*1.3,0,{dur:.8,T:.24})}}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wOrb(x,y,r,dl,o={}){add({k:'wOrb',x,y,r,lite:!!o.lite,dx:o.dx||0,H:o.H||120,F:o.F||.42,T:o.T||.26,pool:o.pool||r*2.4,dur:(o.F||.42)+(o.T||.26)+.1,delay:dl||0,seed:(Math.random()*9)|0,t:3})}
// 폭연(컴버션): 채찍이 지나간 자리에 짙은 가연성 연기가 깔림 → 불씨 하나에 불길이 연기를 타고 '화르륵' 번짐 → 끝에서 불덩이
R.wGas=(c,o,q,age)=>{const ig=o.ig,S=SK.clock,a=clamp(age/.25,0,1)*(age<ig?1:clamp(1-(age-ig)/.18,0,1));if(a<=.02)return;SK.am=1;
  c.globalCompositeOperation='source-over';for(let i=0;i<3;i++){const v=(o.seed+i)%2,rr=o.r*(1+.25*i)*(1+.05*Math.sin(S*2+i+o.seed));img(c,sSoot(v,i===2?1:0),o.x+Math.cos(S*.7+i*2+o.seed)*o.r*.15,o.y-o.r*.1*i,rr,.5*a*(1-i*.2),S*.2*(i%2?1:-1)+o.seed)}
  c.globalCompositeOperation='lighter';const sh=.5+.5*Math.sin(S*9+o.seed*3);glow(c,'#ff7a2a',o.x,o.y,o.r*.8,.12*a*sh);
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wGasLine(pts,t0,ig,dt,sz,o={}){pts.forEach((q,i)=>{const at=ig+i*dt;add({k:'wGas',x:q.x,y:q.y,r:sz*(q.s||1),ig:at-t0,dur:at-t0+.2,delay:t0,seed:(i*7)%11,t:3});add({t:3,k:'f9burst',x:q.x,y:q.y,r:sz*1.35*(q.s||1),big:!!q.big,dur:q.big?1.15:.8,delay:at,am:q.big?.62:.5});if(i%2===0||q.big)wPillar(q.x,q.y,sz*(q.big?3.2:1.9)*(q.s||1),sz*.55*(q.s||1),at+.02,{dur:q.big?1.2:.85,T:.22})})}
function wArcPts(a,dir,r,sp,n,jit=10){const P=[];for(let i=0;i<n;i++){const u=i/(n-1),an=a+dir*sp*(u*2-1)*.9;P.push({x:p.x+Math.cos(an)*r*.88+rnd(-jit,jit),y:p.y-6+Math.sin(an)*r*.88*.9+rnd(-jit,jit)})}return P}
Object.assign(WCAST,{
  // 멜트(새로): 채찍으로 쇳물을 하늘로 끌어올려 덩어리로 떨어뜨림 → 철퍽, 용암 웅덩이, 튀는 방울이 작은 불기둥
  M1:()=>{const a=jAim();wLash(a-1.2,1,140,0,{K:1.1,sp:.7,T:.12,linger:.3});const tx=p.x+Math.cos(a)*150,ty=p.y+Math.sin(a)*130;wOrb(tx,ty,24,.22)},
  M2:()=>{const a=jAim();wLash(a-1.2,1,150,0,{K:1.2,sp:.75,T:.12,linger:.35});const tx=p.x+Math.cos(a)*165,ty=p.y+Math.sin(a)*140;wOrb(tx,ty,31,.22,{pool:84,F:.5})},
  M3:()=>{const a=jAim();wLash(a-1.3,1,155,0,{K:1.25,sp:.8,T:.12,linger:.3});wLash(a+1.3,-1,155,.2,{K:1.25,sp:.8,T:.12,nohold:1,linger:.3});const cx=p.x+Math.cos(a)*175,cy=p.y+Math.sin(a)*150;
    for(let i=0;i<3;i++){const b=a+(i-1)*1.1,ox=cx+Math.cos(b+Math.PI/2)*0+Math.cos(b)*0,dx=Math.cos(a+Math.PI/2)*(i-1)*95,dy=Math.sin(a+Math.PI/2)*(i-1)*80;wOrb(cx+dx,cy+dy,26,.3+i*.16,{F:.5,pool:70})}
    wOrb(cx,cy,40,1.05,{F:.55,T:.3,H:160,pool:120});setTimeout(()=>{try{for(let i=0;i<6;i++){const b=i/6*TAU;wPillar(cx+Math.cos(b)*95,cy+Math.sin(b)*78,120,26,i*.04,{dur:1.2})}}catch(_){}},(1.05+.85)*1000)},
  // 파이어스톰(수정): 회전 채찍 → 시전한 자리 가운데에서 폭발 기둥이 솟고 → 그 기둥에서 폭발 파동이 '솩' 퍼져 나감 → 끝에서 연기
  S1:()=>{const a=jAim(),d=jSide();wLash(a,d,145,0,{K:1.15,sp:.95,T:.2,linger:.5});wLash(a+3.14*d,d,170,.18,{K:.9,sp:.9,T:.18,nohold:1,linger:.4});const x=p.x,y=p.y,t=.42;wPillar(x,y,120,30,t,{dur:1.1});add({t:3,k:'f9burst',x,y,r:46,big:false,dur:.9,delay:t+.1,am:.5});wRing(x,y,190,t+.12,{T:.55,h:42})},
  S2:()=>{const a=jAim(),d=jSide();for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,140+k*28,k*.14,{K:1.1,sp:.9,T:.18,nohold:k>0,linger:.5});const x=p.x,y=p.y,t=.5;wPillar(x,y,145,36,t,{dur:1.25});add({t:3,k:'f9burst',x,y,r:56,big:true,dur:1,delay:t+.1,am:.52});wRing(x,y,245,t+.12,{T:.6,h:50,w:30});wRing(x,y,150,t+.34,{T:.5,h:34,w:22,am:.8})},
  S3:()=>{const a=jAim(),d=jSide();for(let k=0;k<4;k++)wLash(a+k*1.57*d,d,130+k*28,k*.12,{K:1.25,sp:.9,T:.17,nohold:k>0,linger:.45});const x=p.x,y=p.y,t=.6;
    for(let i=0;i<5;i++){const b=i/5*TAU;wPillar(x+Math.cos(b)*26,y+Math.sin(b)*20,120,24,t-.08+i*.02,{dur:1.3})}wPillar(x,y,190,44,t,{dur:1.5,T:.36});add({t:3,k:'f9burst',x,y,r:72,big:true,dur:1.2,delay:t+.12,am:.6});
    wRing(x,y,320,t+.14,{T:.7,h:60,w:36,dur:1.9});wRing(x,y,230,t+.4,{T:.6,h:44,w:26,am:.85});setTimeout(()=>{shake=Math.max(shake,1.2)},(t+.14)*1000)},
  // 컴버션(새로): 채찍이 지나간 자리에 짙은 연기가 깔림 → 채찍 끝 불씨로 불길이 연기를 타고 '화르륵' 번짐. 진화는 앞쪽 부채꼴 전체가 차례로 불바다 → 끝줄 큰 불덩이 셋
  C1:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,165,0,{K:1.05,sp:1.15,linger:0});const P=wArcPts(a,d,165,1.15,8);if(d<0)P.reverse();wGasLine(P,T*.6,T+.32,.045,30)},
  C2:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,170,0,{K:1.1,sp:1.2,linger:0});wLash(a+.1*d,-d,200,.3,{K:1,sp:1.2,nohold:1,linger:0});const P=[...wArcPts(a,d,170,1.2,8),...wArcPts(a+.1*d,-d,200,1.2,9).reverse()];P[7].big=1;P[P.length-1].big=1;P[P.length-1].s=1.3;wGasLine(P,T*.6,.75,.038,30)},
  C3:()=>{const a=jAim(),d=jSide();wLash(a,d,175,0,{K:1.15,sp:1.25,linger:0});wLash(a+.1*d,-d,205,.28,{K:1.15,sp:1.25,nohold:1,linger:0});wLash(a,d,235,.56,{K:1.2,sp:1.2,nohold:1,linger:0});
    const rows=[[95,5],[160,7],[225,9]],t0=.2,ig=1.05;rows.forEach(([r,n],ri)=>{const P=[];for(let i=0;i<n;i++){const an=a+(i/(n-1)-.5)*1.6;P.push({x:p.x+Math.cos(an)*r+rnd(-8,8),y:p.y+Math.sin(an)*r*.85+rnd(-8,8),s:1+ri*.12})}wGasLine(P,t0+ri*.18,ig+ri*.16,.03,32)});
    for(let i=0;i<3;i++){const an=a+(i-1)*.55,x=p.x+Math.cos(an)*285,y=p.y+Math.sin(an)*285*.85,dl=ig+.62+i*.08;add({k:'wGas',x,y,r:46,ig:dl-.2,dur:dl,delay:.2,seed:i,t:3});add({t:3,k:'f9burst',x,y,r:74,big:true,dur:1.25,delay:dl,am:.62});wPillar(x,y,165,38,dl+.03,{dur:1.35})}setTimeout(()=>{shake=Math.max(shake,1.2)},(ig+.7)*1000)}});
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(WCAST).map(([k,f])=>['W'+k,f]))});

// 화염 전선(컴버션 2차): 깔린 연기를 불길 앞머리가 타고 지나감. 앞머리가 지나간 자리마다 불꽃 덩이가 부풀며 솟고(sFlameP), 자연스러운 불길이 잠깐 남았다가 연기로 바뀜
R.wFlash=(c,o,q,age)=>{const n=o.pts.length,S=SK.clock;SK.am=F9AM*(o.am||1);if(!o.kit){const rand=srand(o.seed||3);o.kit=o.pts.map(q=>({f:mkPuffs(rand,4,o.sz*(q.s||1),{d0:.05,d1:.85,r:.42,dl:.06,sw:.4,fy:.6}),sm:mkPuffs(rand,3,o.sz*(q.s||1)*1.2,{d0:.1,d1:.9,r:.45,dl:.1,sw:.4,fy:.6})}))}
  o.pts.forEach((q,i)=>{const ti=i/(Math.max(1,n-1))*o.T,a=age-ti;if(a<0)return;const K=o.kit[i],sz=o.sz*(q.s||1)*(q.big?1.6:1);
    snowDust(c,q.x,q.y,K.sm,clamp((a-.12)/1.3,0,1),1.6,sz*1.1,.42,sSoot);
    snowDust(c,q.x,q.y,K.f,clamp(a/.6,0,1),1.55,sz*.7,.85,sFlameP,'lighter');
    c.globalCompositeOperation='lighter';if(a<.25){const k=1-a/.25;glow(c,'#ffd27a',q.x,q.y,sz*1.1,.55*k);glow(c,'#ff7a2a',q.x,q.y,sz*2,.3*k)}
    const tl=1-clamp((a-.1)/.6,0,1);if(tl>0&&(i%2===0||q.big))flameUp(c,q.x+Math.sin(S*3+i)*3,q.y+6,sz*2.1,sz*(1.25+.25*Math.sin(S*7+i))*Math.min(1,a/.12)*(q.big?1.5:1),.6*tl*SK.am*1.4,S*13+i*3)});
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wFlash(pts,dl,T,sz,o={}){add({k:'wFlash',pts,T,sz,am:o.am||1,dur:T+1.6,delay:dl||0,seed:(Math.random()*99)|0,t:3})}
// 가연성 연기 2차: 갈색 먼지 대신 어둡고 무거운 연기가 낮게 깔려 천천히 퍼지고, 안쪽이 가끔 붉게 달아오름
R.wGas=(c,o,q,age)=>{const ig=o.ig,S=SK.clock,a=clamp(age/.3,0,1)*(age<ig?1:clamp(1-(age-ig)/.25,0,1));if(a<=.02)return;SK.am=1;const sp=1+.25*clamp(age/ig,0,1);
  c.globalCompositeOperation='source-over';for(let i=0;i<3;i++){const v=(o.seed+i)%2,rr=o.r*sp*(1+.2*i),ox=Math.cos(S*.5+i*2.1+o.seed)*o.r*.18,oy=Math.sin(S*.4+i*1.7)*o.r*.08;img(c,sSoot(v,i===2?1:0),o.x+ox,o.y+oy,rr,.42*a*(1-i*.18),S*.15*(i%2?1:-1)+o.seed,.7)}
  c.globalCompositeOperation='lighter';const sh=Math.max(0,Math.sin(S*5+o.seed*3));glow(c,'#ff5a1e',o.x,o.y,o.r*.7,.1*a*sh);
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wGasLine(pts,t0,ig,dt,sz,o={}){pts.forEach((q,i)=>{const at=ig+i*dt;add({k:'wGas',x:q.x,y:q.y,r:sz*1.15*(q.s||1),ig:at-t0+.02,dur:at-t0+.3,delay:t0,seed:(i*7)%11,t:3})});wFlash(pts,ig,dt*(pts.length-1),sz);pts.forEach((q,i)=>{if(q.big){const at=ig+i*dt;add({t:3,k:'f9burst',x:q.x,y:q.y,r:sz*2*(q.s||1),big:true,dur:1.15,delay:at+.05,am:.62});wPillar(q.x,q.y,sz*3.6*(q.s||1),sz*.7*(q.s||1),at+.06,{dur:1.25})}})}
Object.assign(WCAST,{
  // 멜트 3차: 범위 키움(덩어리, 웅덩이, 튀는 쇳물 파동), 착지 뒤 웅덩이에서 용암이 몇 번 더 솟음
  M1:()=>{const a=jAim();wLash(a-1.2,1,150,0,{K:1.15,sp:.7,T:.12,linger:.3});const tx=p.x+Math.cos(a)*175,ty=p.y+Math.sin(a)*150;wOrb(tx,ty,30,.22,{pool:92})},
  M2:()=>{const a=jAim();wLash(a-1.2,1,160,0,{K:1.25,sp:.75,T:.12,linger:.35});const tx=p.x+Math.cos(a)*190,ty=p.y+Math.sin(a)*165;wOrb(tx,ty,38,.22,{pool:125,F:.5});const b=a+1.57;wOrb(tx+Math.cos(b)*120,ty+Math.sin(b)*100,22,.5,{pool:70,F:.4})},
  M3:()=>{const a=jAim();wLash(a-1.3,1,165,0,{K:1.3,sp:.8,T:.12,linger:.3});wLash(a+1.3,-1,165,.2,{K:1.3,sp:.8,T:.12,nohold:1,linger:.3});const cx=p.x+Math.cos(a)*200,cy=p.y+Math.sin(a)*170;
    for(let i=0;i<3;i++){const dx=Math.cos(a+Math.PI/2)*(i-1)*135,dy=Math.sin(a+Math.PI/2)*(i-1)*115;wOrb(cx+dx,cy+dy,30,.3+i*.16,{F:.5,pool:95})}
    wOrb(cx,cy,50,1.05,{F:.55,T:.3,H:170,pool:175});setTimeout(()=>{try{for(let i=0;i<6;i++){const b=i/6*TAU;wPillar(cx+Math.cos(b)*165,cy+Math.sin(b)*135,140,34,i*.04,{dur:1.3})}wRing(cx,cy,300,.1,{R0:60,T:.6,h:40,w:26,dur:1.6})}catch(_){}},(1.05+.85)*1000)},
  S1:()=>{const a=jAim(),d=jSide();wLash(a,d,155,0,{K:1.2,sp:.95,T:.2,linger:.5});wLash(a+3.14*d,d,180,.18,{K:.95,sp:.9,T:.18,nohold:1,linger:.4});const x=p.x,y=p.y,t=.42;wPillar(x,y,130,32,t,{dur:1.1});add({t:3,k:'f9burst',x,y,r:50,big:false,dur:.9,delay:t+.1,am:.5});wRing(x,y,250,t+.12,{T:.6,h:44})},
  S2:()=>{const a=jAim(),d=jSide();for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,150+k*30,k*.14,{K:1.15,sp:.9,T:.18,nohold:k>0,linger:.5});const x=p.x,y=p.y,t=.5;wPillar(x,y,155,38,t,{dur:1.25});add({t:3,k:'f9burst',x,y,r:60,big:true,dur:1,delay:t+.1,am:.52});wRing(x,y,305,t+.12,{T:.65,h:52,w:32});wRing(x,y,200,t+.34,{T:.5,h:36,w:24,am:.8})},
  S3:()=>{const a=jAim(),d=jSide();for(let k=0;k<4;k++)wLash(a+k*1.57*d,d,140+k*30,k*.12,{K:1.3,sp:.9,T:.17,nohold:k>0,linger:.45});const x=p.x,y=p.y,t=.6;
    for(let i=0;i<5;i++){const b=i/5*TAU;wPillar(x+Math.cos(b)*30,y+Math.sin(b)*24,130,26,t-.08+i*.02,{dur:1.3})}wPillar(x,y,200,46,t,{dur:1.5,T:.36});add({t:3,k:'f9burst',x,y,r:78,big:true,dur:1.2,delay:t+.12,am:.6});
    wRing(x,y,400,t+.14,{T:.75,h:62,w:38,dur:2});wRing(x,y,290,t+.4,{T:.6,h:46,w:28,am:.85});setTimeout(()=>{shake=Math.max(shake,1.2)},(t+.14)*1000)},
  // 컴버션 3차: 범위 키움, 불길 앞머리가 연기를 타고 지나가는 화염 전선(wFlash)
  C1:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,220,0,{K:1.15,sp:1.2,linger:0});const P=wArcPts(a,d,220,1.2,10,12);if(d<0)P.reverse();P[P.length-1].big=1;wGasLine(P,T*.6,T+.32,.04,34)},
  C2:()=>{const a=jAim(),d=jSide(),T=wLash(a,d,230,0,{K:1.2,sp:1.25,linger:0});wLash(a+.1*d,-d,275,.3,{K:1.1,sp:1.25,nohold:1,linger:0});const P=[...wArcPts(a,d,230,1.25,10,12),...wArcPts(a+.1*d,-d,275,1.25,11,12).reverse()];P[9].big=1;P[P.length-1].big=1;P[P.length-1].s=1.3;wGasLine(P,T*.6,.75,.034,34)},
  C3:()=>{const a=jAim(),d=jSide();wLash(a,d,200,0,{K:1.2,sp:1.25,linger:0});wLash(a+.1*d,-d,245,.28,{K:1.2,sp:1.25,nohold:1,linger:0});wLash(a,d,290,.56,{K:1.25,sp:1.2,nohold:1,linger:0});
    const rows=[[120,6],[210,9],[300,12]],t0=.2,ig=1.05;rows.forEach(([r,n],ri)=>{const P=[];for(let i=0;i<n;i++){const an=a+(i/(n-1)-.5)*1.7;P.push({x:p.x+Math.cos(an)*r+rnd(-10,10),y:p.y+Math.sin(an)*r*.85+rnd(-10,10),s:1+ri*.12})}wGasLine(P,t0+ri*.18,ig+ri*.16,.026,36)});
    for(let i=0;i<3;i++){const an=a+(i-1)*.6,x=p.x+Math.cos(an)*370,y=p.y+Math.sin(an)*370*.85,dl=ig+.62+i*.08;add({k:'wGas',x,y,r:58,ig:dl-.2,dur:dl,delay:.2,seed:i,t:3});add({t:3,k:'f9burst',x,y,r:90,big:true,dur:1.3,delay:dl,am:.62});wPillar(x,y,190,44,dl+.03,{dur:1.4});wRing(x,y,150,dl+.05,{R0:30,T:.45,h:34,w:20,am:.8,dur:1.3})}setTimeout(()=>{shake=Math.max(shake,1.2)},(ig+.7)*1000)}});
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(WCAST).map(([k,f])=>['W'+k,f]))});

// ===== 2026-12-07 W안 4차: 파이어스톰 = 불덩이가 가운데로 떨어져 폭발 기둥 → 파동 / 컴버션 = 불씨 비가 내려 땅 곳곳에 불이 붙고 번지다 한꺼번에 확 타오름 =====
// 파동 앞머리: 둥근 불꽃 덩이(솜뭉치처럼 보임) 대신 자연스러운 불길 혀가 촘촘히 서서 퍼져 나감 + 뒤로 열기, 끝에서 연기
R.wRing2=(c,o,q,age)=>{const T=o.T||.6,u=clamp(age/T,0,1),e=1-Math.pow(1-u,3),r=o.R0+(o.R-o.R0)*e,S=SK.clock;SK.am=(o.am||1);
  if(!o.kit){const rand=srand(o.seed||5),n=Math.round(o.R/7);o.kit={f:[...Array(n)].map((_,i)=>({a:i/n*TAU+(rand()-.5)*.03,s:.45+rand()*.75,ph:rand()*16,dr:(rand()-.5)*.08})),sm:mkPuffs(rand,Math.round(o.R/10),o.R,{d0:.9,d1:1.2,r:.06,dl:.1,sw:.12,fy:.82})}}
  const fa=1-clamp((u-.45)/.55,0,1);
  if(fa>0){c.globalCompositeOperation='lighter';const w=o.w*(.7+.6*(1-u));c.save();c.translate(o.x,o.y);c.scale(1,.82);const g=c.createRadialGradient(0,0,Math.max(0,r-w*2.6),0,0,r+w*.3);g.addColorStop(0,'rgba(255,90,30,0)');g.addColorStop(.6,'rgba(255,110,35,'+(.22*fa*SK.am)+')');g.addColorStop(.92,'rgba(255,200,110,'+(.6*fa*SK.am)+')');g.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r+w*.3,0,TAU);c.fill();c.restore();
    const L=o.kit.f.map(f=>({f,x:o.x+Math.cos(f.a)*r,y:o.y+Math.sin(f.a)*r*.82})).sort((A,B)=>A.y-B.y);const sp=TAU*r/o.kit.f.length;for(const {f,x,y} of L){const hh=o.h*f.s*(.45+.55*fa)*(1+.25*Math.sin(S*(7+f.ph*.3)+f.ph));flameUp(c,x+Math.cos(f.a)*r*f.dr,y+6+Math.sin(f.a)*r*f.dr*.82,Math.max(sp*3.4,hh*.95),hh*1.15,.65*fa*SK.am*1.4,S*14+f.ph,3.6)}}
  snowDust(c,o.x,o.y,o.kit.sm,clamp((age-T*.5)/(o.dur-T*.5),0,1),1.8,26,.6,sSoot);
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wRing2(x,y,R,dl,o={}){add({k:'wRing2',x,y,R0:o.R0||30,R,T:o.T||.6,w:o.w||26,h:o.h||46,am:o.am||1,dur:o.dur||1.6,delay:dl||0,seed:(Math.random()*997)|0,t:3})}
// 불씨 하나: 하늘에서 빛 꼬리를 끌며 떨어짐 → 닿은 자리에 작은 불이 붙어 점점 커지고 → flare 시각에 확 타오름 → 연기
R.wEmber=(c,o,q,age)=>{const S=SK.clock,F=o.F,L=o.flare;SK.am=1;c.globalCompositeOperation='lighter';
  if(age<F){const u=age/F,yy=o.y-o.H*(1-u*u),xx=o.x+o.dx*(1-u),z=o.s;for(let i=0;i<9;i++){const v=i/9,ty=yy-o.H*.22*v,tx=xx+o.dx*.22*v;glow(c,i<3?'#ff9a3a':'#c8300c',tx,ty,9*z*(1-v*.6),.42*(1-v))}glow(c,'#ff5a1e',xx,yy,16*z,.55);glow(c,'#ffd27a',xx,yy,8*z,.9);glow(c,'#fff1d0',xx,yy,3.5*z,.9)}
  else{const a=age-F;if(!o.hit){o.hit=1;/* 불비가 떨어진 자리에서 펑 터짐(사용자 지시) */add({t:3,k:'f9burst',x:o.x,y:o.y,r:24*o.s,big:false,dur:.7,am:.55});for(let i=0;i<7;i++){const b=-Math.PI/2+rnd(-1.5,1.5),v=rnd(120,240);part({kind:'mote',x:o.x,y:o.y-4,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:rnd(.3,.6),color:Math.random()<.5?'#ffd9a0':'#ff8a3a',size:rnd(1.3,2.1),drag:2})}shake=Math.max(shake,.35)}if(a<.16){const k=1-a/.16;glow(c,'#fff1d0',o.x,o.y-4,14*o.s*(1+.6*(1-k)),.7*k);glow(c,'#ff7a2a',o.x,o.y,30*o.s*(1+(1-k)),.45*k)}
    const grow=clamp(a/.5,0,1),fl=clamp((age-L)/.18,0,1)*(1-clamp((age-L-.5)/.45,0,1)),die=clamp((age-L-.45)/.5,0,1),h=o.s*(18+22*grow)*(1+1.5*fl)*(1-die)*(1+.12*Math.sin(S*9+o.seed));
    soft(c,'#ff5a1e',o.x,o.y,o.s*(14+10*grow+20*fl),(.25+.2*fl)*(1-die));if(fl>0)glow(c,'#ffd27a',o.x,o.y-h*.3,o.s*18*fl,.4*fl);
    if(h>2){glow(c,'#ff7a2a',o.x,o.y-h*.25,h*.8,.4*(1-die));glow(c,'#ffd27a',o.x,o.y-h*.12,h*.32,.5*(1-die));flameUp(c,o.x,o.y+5,h*1.35,h,.95*SK.am*1.4,S*14+o.seed,3.6)}
    if(!o.sm)o.sm=mkPuffs(srand(o.seed+3),3,o.s*26,{d0:.1,d1:.8,r:.5,dl:.1,sw:.4,fy:.6});if(die>0)snowDust(c,o.x,o.y-h*.5,o.sm,die,1.5,30,.45,sSoot)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function emberPts(R,n,r0=50){const P=[],en=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<R&&Math.hypot(e.x-p.x,e.y-p.y)>r0).sort(()=>Math.random()-.5);for(const e of en){if(P.length>=n*.5)break;if(P.every(q=>Math.hypot(q.x-e.x,q.y-e.y)>R*.16))P.push({x:e.x,y:e.y})}let tries=0;while(P.length<n&&tries++<400){const a=rnd(0,TAU),d=r0+Math.sqrt(Math.random())*(R-r0),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d*.82;if(P.every(q=>Math.hypot(q.x-x,q.y-y)>R*.16))P.push({x,y})}return P}
function wEmberRain(R,n,t0,span,flare,s=1){const P=emberPts(R,n);P.forEach((q,i)=>{const dl=t0+Math.random()*span;add({k:'wEmber',x:q.x,y:q.y,H:rnd(240,330),dx:rnd(-60,60),F:rnd(.28,.38),flare:flare-dl,s:s*rnd(.85,1.2),dur:flare-dl+1.1,delay:dl,seed:(i*7)%16,t:3})});return P}
Object.assign(WCAST,{
  // 파이어스톰 4차: 회전 채찍 → 하늘에서 큰 불덩이가 가운데(시전 자리)로 떨어짐 → 폭발 기둥 → 파동(불길 혀) → 끝에서 연기
  S1:()=>{const a=jAim(),d=jSide();wLash(a,d,155,0,{K:1.2,sp:.95,T:.2,linger:.5});wLash(a+3.14*d,d,180,.18,{K:.95,sp:.9,T:.18,nohold:1,linger:.4});const x=p.x,y=p.y+4,t=.3,F=.42,T=.24,hit=t+F+T;wOrb(x,y,26,t,{lite:1,F,T,H:200,dx:150*(Math.random()<.5?-1:1)});wPillar(x,y,135,32,hit,{dur:1.1});wRing2(x,y,190,hit+.04,{T:.55,h:42})},
  S2:()=>{const a=jAim(),d=jSide();for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,150+k*30,k*.14,{K:1.15,sp:.9,T:.18,nohold:k>0,linger:.5});const x=p.x,y=p.y+4,t=.36,F=.45,T=.24,hit=t+F+T;wOrb(x,y,32,t,{lite:1,F,T,H:230,dx:170*(Math.random()<.5?-1:1)});wPillar(x,y,160,38,hit,{dur:1.25});wRing2(x,y,235,hit+.04,{T:.6,h:48,w:30});wRing2(x,y,155,hit+.26,{T:.48,h:34,w:22,am:.8})},
  S3:()=>{const a=jAim(),d=jSide();for(let k=0;k<4;k++)wLash(a+k*1.57*d,d,140+k*30,k*.12,{K:1.3,sp:.9,T:.17,nohold:k>0,linger:.45});const x=p.x,y=p.y+4,t=.42,F=.55,T=.28,hit=t+F+T;
    wOrb(x,y,46,t,{lite:1,F,T,H:260,dx:190*(Math.random()<.5?-1:1)});for(let i=0;i<3;i++){const b=rnd(0,TAU);wOrb(x+Math.cos(b)*rnd(100,160),y+Math.sin(b)*rnd(80,130),20,t+.25+i*.12,{lite:1,F:.4,T:.22,H:220})}
    for(let i=0;i<5;i++){const b=i/5*TAU;wPillar(x+Math.cos(b)*30,y+Math.sin(b)*24,130,26,hit-.02+i*.02,{dur:1.3})}wPillar(x,y,205,46,hit,{dur:1.5,T:.36});
    wRing2(x,y,300,hit+.05,{T:.7,h:58,w:36,dur:1.9});wRing2(x,y,215,hit+.3,{T:.55,h:44,w:26,am:.85});setTimeout(()=>{shake=Math.max(shake,1.3)},hit*1000)},
  // 컴버션 4차: 채찍을 머리 위로 크게 휘둘러 불씨를 흩뿌림 → 불씨 비가 내 주변 넓게 떨어져 땅 곳곳에 불이 붙고 커짐 → 한꺼번에 확 타오름(연소) → 연기
  C1:()=>{const a=-Math.PI/2,d=jSide();wLash(a,d,150,0,{K:1.1,sp:1.3,T:.18,linger:.3});wEmberRain(170,10,.25,.35,1.35,1)},
  C2:()=>{const d=jSide();wLash(-Math.PI/2,d,155,0,{K:1.15,sp:1.3,T:.18,linger:.3});wLash(-Math.PI/2+.3*d,-d,175,.28,{K:1.1,sp:1.3,T:.18,nohold:1,linger:.3});wEmberRain(215,14,.3,.5,1.55,1.1)},
  C3:()=>{const d=jSide();for(let k=0;k<3;k++)wLash(-Math.PI/2+k*2.09*d,d,155+k*20,k*.16,{K:1.2,sp:1.2,T:.18,nohold:k>0,linger:.3});const P=wEmberRain(265,22,.35,.6,1.75,1.25);
    setTimeout(()=>{try{shake=Math.max(shake,1.3);P.slice(0,6).forEach((q,i)=>{add({t:3,k:'f9burst',x:q.x,y:q.y,r:58,big:true,dur:1.1,delay:i*.04,am:.55});wPillar(q.x,q.y,150,34,i*.04,{dur:1.2})})}catch(_){}},1750)}});
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(WCAST).map(([k,f])=>['W'+k,f]))});

// ===== 2026-12-07 W안 5차(사용자: 멜트 연출이 압도적, 파이어스톰과 컴버션은 연출 더): =====
// 불 회오리: 불길 혀 여러 개가 내 둘레를 돌며 점점 넓어지고 높아짐(파이어스톰의 '폭풍'), 끝에 위로 풀려 올라가며 사그라듦
R.wVortex=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),S=SK.clock;SK.am=(o.am||1);/* 2026-12-07 밝기 올림(멜트처럼) */const n=o.n||10,grow=ease(clamp(age/.45,0,1)),fade=1-clamp((u-.7)/.3,0,1);if(fade<=0)return;
  c.globalCompositeOperation='lighter';glow(c,'#ff6a1e',o.x,o.y,o.R*(.7+.5*grow),.38*fade);glow(c,'#ffc060',o.x,o.y,o.R*.45,.3*fade);
  const L=[];for(let i=0;i<n;i++){const a=o.a0+i/n*TAU+age*(o.spin||5)*(1-.3*u),r=o.R*(.35+.65*grow)*(.85+.15*Math.sin(i*2.3)),x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r*.62,lift=u*o.h*.5;L.push({x,y,i,lift})}L.sort((A,B)=>A.y-B.y);
  for(const f of L){const hh=o.h*(.55+.45*grow)*(.8+.3*Math.sin(S*8+f.i))*fade;glow(c,'#ffd27a',f.x,f.y-f.lift-hh*.15,hh*.32,.45*fade);flameUp(c,f.x,f.y+4-f.lift,hh*1.7,hh,.8*SK.am*1.4,S*14+f.i*3,3.6)}
  if(Math.random()<.6*fade){const a=rnd(0,TAU),r=o.R*rnd(.4,1);part({kind:'mote',x:o.x+Math.cos(a)*r,y:o.y+Math.sin(a)*r*.62,vx:-Math.sin(a)*160,vy:Math.cos(a)*100-90,life:rnd(.4,.7),color:Math.random()<.5?'#ffb066':'#ff7a2a',size:rnd(1.3,2.1),drag:1.2})}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wVortex(x,y,R,h,dl,o={}){add({k:'wVortex',x,y,R,h,n:o.n||10,spin:o.spin||5,a0:rnd(0,TAU),am:o.am||1,dur:o.dur||1.2,delay:dl||0,t:3})}
// 그을린 바닥: 타고 난 자리에 검게 그을린 얼룩과 깜빡이는 불씨가 잠시 남음
R.wScorch=(c,o,q,age)=>{const a=clamp(age/.25,0,1)*(1-clamp((age-(o.dur-.8))/.8,0,1));if(a<=.02)return;const S=SK.clock;
  if(!o.kit){const rand=srand(o.seed||3);o.kit=[...Array(o.n||10)].map(()=>{const an=rand()*TAU,d=Math.sqrt(rand())*o.r;return {x:Math.cos(an)*d,y:Math.sin(an)*d*.6,ph:rand()*9,s:.6+rand()*.8}})}
  c.globalCompositeOperation='source-over';c.save();c.translate(o.x,o.y);c.scale(1,.6);soft(c,'#140603',0,0,o.r*1.15,.55*a);soft(c,'#2a0c04',0,0,o.r*.8,.4*a);c.restore();
  c.globalCompositeOperation='lighter';for(const k of o.kit){const fl=.5+.5*Math.sin(S*(5+k.ph)+k.ph);glow(c,'#ff5a1e',o.x+k.x,o.y+k.y,5*k.s,.6*a*fl);glow(c,'#ffc060',o.x+k.x,o.y+k.y,2.2*k.s,.7*a*fl)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wScorch(x,y,r,dl,dur=2.2,n=12){add({k:'wScorch',x,y,r,n,dur,delay:dl||0,seed:(Math.random()*99)|0,t:3})}
// 불길이 땅을 타고 번짐: 두 불 자리 사이를 작은 불길이 차례로 이어 붙음(번지는 불)
R.wCrawl=(c,o,q,age)=>{const n=o.n,S=SK.clock;SK.am=1;for(let i=1;i<n;i++){const ti=i/n*o.T,a=age-ti;if(a<0)break;const l=1-clamp((a-.25)/.55,0,1);if(l<=0)continue;const u=i/n,x=o.x+(o.x2-o.x)*u+Math.sin(i*2.1)*4,y=o.y+(o.y2-o.y)*u+Math.cos(i*1.7)*3,hh=o.h*(.6+.4*Math.sin(S*9+i))*Math.min(1,a/.1)*l;flameUp(c,x,y+4,hh*1.6,hh,.8*SK.am*1.4,S*14+i*3,3.4)}SK.am=1;c.globalAlpha=1;c.globalCompositeOperation='source-over'};
function wCrawl(a,b,dl,T=.35,h=26){const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(3,Math.round(L/24));add({k:'wCrawl',x:a.x,y:a.y,x2:b.x,y2:b.y,n,T,h,dur:T+.9,delay:dl,t:3})}
// 불씨 비 + 번짐 + 연소 폭발: 불씨가 떨어져 불이 붙고 → 가까운 불끼리 땅을 타고 이어 번짐 → 같은 순간 각 자리가 펑 터지며 작은 불의 벽이 퍼짐 → 그을린 바닥
function wCombust(R,n,flare,s,o={}){const P=wEmberRain(R,n,.25,o.span||.4,flare,s);const used=new Set();P.forEach((q,i)=>{let best=null,bd=1e9;P.forEach((r,j)=>{if(j===i)return;const d=Math.hypot(q.x-r.x,q.y-r.y),k=i<j?i+'-'+j:j+'-'+i;if(d<bd&&d<R*.75&&!used.has(k)){bd=d;best=[r,k]}});if(best){used.add(best[1]);wCrawl(q,best[0],flare-.55+Math.random()*.15,.4,22*s)}});
  P.forEach((q,i)=>{const dl=flare+.02+Math.random()*.06;add({t:3,k:'f9burst',x:q.x,y:q.y,r:30*s,big:false,dur:.8,delay:dl,am:.5});wRing2(q.x,q.y,46*s,dl,{R0:8,T:.32,h:20*s,w:12,am:.7,dur:1});wScorch(q.x,q.y,30*s,dl+.1,2.2,6)});
  setTimeout(()=>{try{shake=Math.max(shake,o.big?1.3:.8);for(const q of P.slice(0,o.big?10:5))for(let k=0;k<3;k++){const b=-Math.PI/2+rnd(-.6,.6),v=rnd(160,300);part({kind:'mote',x:q.x,y:q.y-10,vx:Math.cos(b)*v,vy:Math.sin(b)*v,life:rnd(.5,.9),color:Math.random()<.5?'#ffb066':'#ffe0a0',size:rnd(1.3,2.2),drag:1.5})}}catch(_){}},flare*1000);return P}

// 불장판(파이어스톰, 사용자 지시): 터진 자리에 타는 바닥이 잠시 남음. 검붉은 바닥 빛 + 낮은 불길 몇 개가 흔들림(개수 적게)
R.wFloor=(c,o,q,age)=>{const a=clamp(age/.3,0,1)*(1-clamp((age-(o.dur-.7))/.7,0,1));if(a<=.02)return;const S=SK.clock;SK.am=1;
  if(!o.kit){const rand=srand(o.seed||7);o.kit=[...Array(o.n||7)].map(()=>{const an=rand()*TAU,d=Math.sqrt(rand())*o.r*.8;return {x:Math.cos(an)*d,y:Math.sin(an)*d*.6,s:.7+rand()*.6,ph:rand()*16}}).sort((A,B)=>A.y-B.y)}
  c.globalCompositeOperation='source-over';c.save();c.translate(o.x,o.y);c.scale(1,.6);soft(c,'#1c0603',0,0,o.r*1.2,.6*a);c.restore();
  c.globalCompositeOperation='lighter';c.save();c.translate(o.x,o.y);c.scale(1,.6);glow(c,'#a8200a',0,0,o.r*1.1,.7*a*(.85+.15*Math.sin(S*3)));glow(c,'#ff5a1e',0,0,o.r*.7,.45*a*(.8+.2*Math.sin(S*5+1)));glow(c,'#ffb04a',0,0,o.r*.3,.25*a*(.7+.3*Math.sin(S*7)));c.restore();
  for(const k of o.kit){const hh=o.h*k.s*(.75+.25*Math.sin(S*7+k.ph))*a;glow(c,'#ffc060',o.x+k.x,o.y+k.y-hh*.1,hh*.35,.4*a);flameUp(c,o.x+k.x,o.y+k.y+4,hh*1.6,hh,.9*SK.am*1.4,S*13+k.ph,3.4)}
  SK.am=1;c.globalCompositeOperation='source-over';c.globalAlpha=1};
function wFloor(x,y,r,dl,dur=2.6,o={}){add({k:'wFloor',x,y,r,h:o.h||34,n:o.n||7,dur,delay:dl||0,seed:(Math.random()*99)|0,t:3})}
Object.assign(WCAST,{
  // 파이어스톰 5차: 회전 채찍 → 불덩이 낙하 → 폭발 기둥 + 불 회오리가 둘레를 돌며 커짐 → 회오리가 풀리며 불의 벽 파동 → 그을린 바닥과 연기
  S1:()=>{const a=jAim(),d=jSide();wLash(a,d,155,0,{K:1.2,sp:.95,T:.2,linger:.5});wLash(a+3.14*d,d,180,.18,{K:.95,sp:.9,T:.18,nohold:1,linger:.4});const x=p.x,y=p.y+4,t=.3,F=.42,T=.24,hit=t+F+T;wOrb(x,y,26,t,{lite:1,F,T,H:200,dx:150*(Math.random()<.5?-1:1)});wPillar(x,y,135,32,hit,{dur:1.2});wVortex(x,y,90,78,hit,{n:11,dur:1,spin:6*d});wRing2(x,y,190,hit+.6,{T:.55,h:42});wFloor(x,y,95,hit+.15,2.6,{n:6,h:38})},
  S2:()=>{const a=jAim(),d=jSide();for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,150+k*30,k*.14,{K:1.15,sp:.9,T:.18,nohold:k>0,linger:.5});const x=p.x,y=p.y+4,t=.36,F=.45,T=.24,hit=t+F+T;wOrb(x,y,32,t,{lite:1,F,T,H:230,dx:170*(Math.random()<.5?-1:1)});wPillar(x,y,160,38,hit,{dur:1.35});wVortex(x,y,112,90,hit,{n:12,dur:1.1,spin:6*d});wRing2(x,y,235,hit+.65,{T:.6,h:48,w:30});wRing2(x,y,155,hit+.85,{T:.48,h:34,w:22,am:.8});wFloor(x,y,120,hit+.15,2.9,{n:8,h:42})},
  S3:()=>{const a=jAim(),d=jSide();for(let k=0;k<4;k++)wLash(a+k*1.57*d,d,140+k*30,k*.12,{K:1.3,sp:.9,T:.17,nohold:k>0,linger:.45});const x=p.x,y=p.y+4,t=.42,F=.55,T=.28,hit=t+F+T;
    wOrb(x,y,46,t,{lite:1,F,T,H:260,dx:190*(Math.random()<.5?-1:1)});for(let i=0;i<3;i++){const b=rnd(0,TAU);wOrb(x+Math.cos(b)*rnd(100,160),y+Math.sin(b)*rnd(80,130),20,t+.25+i*.12,{lite:1,F:.4,T:.22,H:220})}
    wPillar(x,y,210,48,hit,{dur:1.7,T:.36});wVortex(x,y,95,105,hit,{n:12,dur:1.25,spin:7*d});wVortex(x,y,160,80,hit+.15,{n:14,dur:1.1,spin:-5*d,am:.9});
    wRing2(x,y,300,hit+.75,{T:.7,h:58,w:36,dur:1.9});wRing2(x,y,215,hit+.95,{T:.55,h:44,w:26,am:.85});wFloor(x,y,160,hit+.2,3.2,{n:10,h:48});setTimeout(()=>{shake=Math.max(shake,1.3)},hit*1000);setTimeout(()=>{shake=Math.max(shake,1)},(hit+.75)*1000)},
  // 컴버션 5차: 불씨 비 → 불이 붙어 커짐 → 가까운 불끼리 땅을 타고 이어 번짐 → 각 자리가 펑 터지며 작은 불의 벽 → 그을린 바닥, 불티
  C1:()=>{const a=-Math.PI/2,d=jSide();wLash(a,d,150,0,{K:1.1,sp:1.3,T:.18,linger:.3});wCombust(170,10,1.35,1)},
  C2:()=>{const d=jSide();wLash(-Math.PI/2,d,155,0,{K:1.15,sp:1.3,T:.18,linger:.3});wLash(-Math.PI/2+.3*d,-d,175,.28,{K:1.1,sp:1.3,T:.18,nohold:1,linger:.3});wCombust(215,14,1.55,1.1,{span:.5})},
  C3:()=>{const d=jSide();for(let k=0;k<3;k++)wLash(-Math.PI/2+k*2.09*d,d,155+k*20,k*.16,{K:1.2,sp:1.2,T:.18,nohold:k>0,linger:.3});const P=wCombust(265,22,1.75,1.25,{span:.6,big:1});
    setTimeout(()=>{try{P.slice(0,6).forEach((q,i)=>{add({t:3,k:'f9burst',x:q.x,y:q.y,r:58,big:true,dur:1.1,delay:i*.04,am:.55});wPillar(q.x,q.y,150,34,i*.04,{dur:1.2})})}catch(_){}},1750)}});
Object.assign(window.__flCast,{...Object.fromEntries(Object.entries(WCAST).map(([k,f])=>['W'+k,f]))});
// 검수용(실험실 버튼 없음): 불기둥 하나, 용융 덩어리 하나
window.__flCast.WP1=()=>{wPillar(p.x+90,p.y+70,170,44,0,{dur:1.7})};window.__flCast.WO1=()=>{wOrb(p.x+90,p.y+90,30,0,{F:.6,H:120})};
