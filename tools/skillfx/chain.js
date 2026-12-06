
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

/* ---------- 방패 충격 계열 단계 견본(실험실 전용): 바스티온(이중) → 생텀(삼중) → 이터널(각성) ----------
   (2차) 세 단계가 서로 다른 동작. 진화(성역 선포)와도 다름. 범위는 게임의 실제 피해 반경(바스티온 175, 생텀 180 x 범위) 그대로, 진화보다 작지 않게.
   방패 그림은 반격 전술과 같은 반투명 빛 방패(sShield). 둥근 선, 화면 어둡게 없음, 흔들림 1 */
const f5S=()=>sShield(0);
function f5shield(c,x,y,sz,al,rot=0){if(al<=0)return;c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,al);c.drawImage(f5S(),-sz/2,-sz/2,sz,sz);c.restore();glow(c,'#a9c7ef',x,y,sz*.75,.35*al)}
// 바스티온: 빛 방패 여러 장이 요원 둘레에서 생겨 바깥으로 날아가며 적을 밀어냄(방패가 지나간 자리 빛가루)
R.f5ring=(c,o,q,age)=>{const n=o.n||8,T=o.T||.42,k=clamp(age/T,0,1),e=1-Math.pow(1-k,3),rad=34+(o.r-34)*e,al=age<.08?age/.08:age<T?1:fad3(age,T,T+.35);
  for(let i=0;i<n;i++){const a=(o.a0||0)+i*TAU/n,x=o.x+Math.cos(a)*rad,y=o.y+Math.sin(a)*rad*.82;
    for(let t=1;t<=7;t++){const r2=34+(o.r-34)*Math.max(0,e-t*.045);glow(c,'#c4d6ff',o.x+Math.cos(a)*r2,o.y+Math.sin(a)*r2*.82,(o.sz||44)*.42*(1-t/9),.32*al*(1-t/8))}
    f5shield(c,x,y,(o.sz||44)*(.8+.2*e),.9*al,a+Math.PI/2);if(age>T&&age<T+.3){const t=(age-T)/.3;glow(c,'#e6f1fb',x,y,(o.sz||44)*(1+t*1.4),.6*(1-t));glow(c,'#ffffff',x,y,(o.sz||44)*.35,.7*(1-t))}}
  if(!o.done&&age>.05){o.done=1;for(const en of enemies)if(en.hp>0&&Math.hypot(en.x-o.x,en.y-o.y)<o.r+en.r)setTimeout(()=>sparks(en.x,en.y,'#e6f1fb',4,180,{life:.5,size:1.3}),Math.hypot(en.x-o.x,en.y-o.y)/o.r*T*1000)}};
// 생텀: 방패들이 요원 둘레를 돌다가, 둘레 적들 위로 하나씩 날아가 내리꽂힘
R.f5orbit=(c,o,q,age)=>{const n=o.marks.length,SP=.5;
  o.marks.forEach((m,i)=>{const a=age*5+i*TAU/n,ox=o.x+Math.cos(a)*o.r*.42,oy=o.y+Math.sin(a)*o.r*.42*.82,tl=SP+i*.08,e=m.e&&m.e.hp>0?m.e:m;
    if(age<tl){f5shield(c,ox,oy,56,age<.1?age/.1:.9,a+Math.PI/2)}
    else{const k=clamp((age-tl)/.16,0,1),ee=k*k,x=ox+(e.x-ox)*ee,y=oy+(e.y-oy)*ee-40*(1-ee)*Math.sin(Math.PI*k);
      if(k<1)f5shield(c,x,y,56+20*k,.95,0);else{const t=age-tl-.16;if(!m.hit){m.hit=1;sparks(e.x,e.y,'#fff4d6',8,240,{life:.6,size:1.5})}if(t<.35){f5shield(c,e.x,e.y-6,56*(1+t*.6),.9*(1-t/.35),0);glow(c,'#ffe0a8',e.x,e.y,46*(1+t*2),.55*(1-t/.35))}}}})};
// 이터널: 요원 위로 커다란 빛 방패가 내려와 앉아 둘레에 빛이 고이고, 그 방패에서 빛 방패 열두 장이 화면 끝까지 퍼져 나감
R.f5aegis=(c,o,q,age)=>{const D=.36,R=o.r;
  if(age<D){const k=age/D,e=k*k;f5shield(c,o.x,o.y-260*(1-e)-10,R*.9*(1.25-.25*e),.4+.5*k,0);return}
  const t=age-D;if(!o.done){o.done=1;sparks(o.x,o.y,'#fff4d6',18,320,{life:.8,size:1.6})}
  const al=t<1.1?1:fad3(t,1.1,1.5);c.save();c.translate(o.x,o.y);c.scale(1,.82);soft(c,'#ffd88a',0,0,R*1.3,.24*al);c.restore();
  f5shield(c,o.x,o.y-10,R*.9,.75*al,0);if(t<.2)glow(c,'#fff6dc',o.x,o.y,R*.8,(1-t/.2)*.7)};
R.f5slam=(c,o,q,age)=>{const D=.12;if(age<D){const k=age/D;f5shield(c,o.x,o.y-50*(1-k)-12,o.sz*(1.3-.3*k),.5+.5*k,0);return}const t=age-D,al=t<.45?1:fad3(t,.45,.95);f5shield(c,o.x,o.y-12,o.sz,.9*al,0);c.save();c.translate(o.x,o.y);c.scale(1,.82);soft(c,'#9fc0f0',0,0,o.r*(.5+.75*Math.min(1,t/.35)),.42*al);soft(c,'#ffffff',0,0,o.r*.35,.18*al);c.restore();if(t<.15)glow(c,'#ffffff',o.x,o.y,o.sz*.9,(1-t/.15)*.8)};
function chainBastion(q,s){const R=(q.find(v=>v.kind==='pulse')||q[0]).r||190;add({k:'f5slam',x:p.x,y:p.y,r:R,sz:96,dur:1.1,t:3});add({k:'f5ring',x:p.x,y:p.y,r:R*1.05,n:10,a0:rnd(0,TAU),sz:62,T:.6,dur:1.2,delay:.1,t:3});shake=Math.max(shake,1)}
function chainSanctum3(q,s){const R=(q[0]&&q[0].r)||200;add({k:'hpillar',x:p.x,y:p.y,r:R*.8,H:.1,T:.6,dur:1.3,t:3,color:'#ffe0a8'});
  const ts=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<R*1.05).sort(()=>Math.random()-.5).slice(0,6);while(ts.length<6){const a=ts.length*TAU/6;ts.push({x:p.x+Math.cos(a)*R*.7,y:p.y+Math.sin(a)*R*.6})}
  const mk=ts.map(e=>({e:e.hp?e:null,x:e.x,y:e.y}));add({k:'f5orbit',x:p.x,y:p.y,r:R,marks:mk,dur:1.6,t:3});
  add({k:'judge',x:p.x,y:p.y,r:R,br:R*.2,hold:.66,pts:mk.map((m,i)=>({t:.66+i*.08,x:m.x,y:m.y,e:m.e})),dur:.66+mk.length*.08+.7,t:3,color:'#ffe0a8'});shake=Math.max(shake,1)}
function chainEternal(q,s){const R=(q[0]&&q[0].r)||200;add({k:'f5aegis',x:p.x,y:p.y,r:R*.7,dur:1.9,t:3});add({k:'f5ring',x:p.x,y:p.y,r:R*2.3,n:12,a0:rnd(0,TAU),sz:70,T:.9,dur:1.5,delay:.45,t:3});
  {const ts=enemies.filter(e=>e.hp>0&&onScreen(e)).sort(()=>Math.random()-.5).slice(0,10),hold=.75;if(ts.length)add({k:'judge',x:p.x,y:p.y,r:R*2,br:R*.22,hold,pts:ts.map((e,i)=>({t:hold+i*.06,x:e.x,y:e.y,e})),dur:hold+ts.length*.06+.7,t:3,color:'#ffe0a8'})}shake=Math.max(shake,1)}
FU.bulwark=(q,s)=>s.awake?chainEternal(q,s):chainBastion(q,s);
FU.sanctum3=(q,s)=>s.awake?chainEternal(q,s):chainSanctum3(q,s);
