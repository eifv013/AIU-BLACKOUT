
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
  add({k:'surge',x,y,x2,y2,r:56,dur:.95,t:3,color:'#bfe6ff'});add({k:'surge',x:x-uy*12,y:y+ux*12,x2:x2+uy*18,y2:y2-ux*18,r:38,dur:1,delay:.16,t:3,color:'#5fb4f0'});add({k:'surge',x:x+uy*12,y:y-ux*12,x2:x2-uy*18,y2:y2+ux*18,r:38,dur:1,delay:.3,t:3,color:'#5fb4f0'});add({k:'f3trail',x,y,x2,y2,r:30,dur:.9,delay:.32,t:3});
  add({k:'shot',x,y,x2,y2,kind:'snipe',muz:true,r:24,dur:.7,delay:.15,t:3,color:'#b5edff'});
  // 포격 줄기 옆의 적들(줄기에서 40~170 떨어진)에게 번개가 갈라짐
  const side=enemies.filter(e=>{if(!(e.hp>0))return false;const t=(e.x-x)*ux+(e.y-y)*uy,d=Math.abs((e.x-x)*uy-(e.y-y)*ux);return t>40&&t<L&&d>30&&d<170}).slice(0,9);
  side.forEach((e,i)=>{const t=(e.x-x)*ux+(e.y-y)*uy;add({k:'chainflash',x:x+ux*t,y:y+uy*t,pts:[[x+ux*t*.92,y+uy*t*.92],[e.x,e.y]],r:300,dur:.36,delay:.2+i*.04,t:3,color:'#e9f6ff'});add({k:'thunder',x:e.x,y:e.y,r:30,dur:.4,mini:true,delay:.22+i*.04,t:3,color:'#e9f6ff'})});
  add({k:'thunder',x:x2,y:y2,r:44,dur:.45,mini:true,delay:.18,t:3,color:'#e9f6ff'});hitStopFx(38);shake=Math.max(shake,5)}
// 레일건 한 발(레일건 설계 그대로): 겹친 전류 포격 셋 + 줄기에서 옆 적들로 갈라지는 번개 + 끝점 작은 벼락 + 푸른 잔광. K=크기, dl=지연
function railShot(x,y,x2,y2,K=1,dl=0,side=6){const dx=x2-x,dy=y2-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  add({k:'surge',x,y,x2,y2,r:56*K,dur:.95,delay:dl,t:3,color:'#bfe6ff'});
  add({k:'surge',x:x-uy*12*K,y:y+ux*12*K,x2:x2+uy*18*K,y2:y2-ux*18*K,r:38*K,dur:1,delay:dl+.16,t:3,color:'#5fb4f0'});
  add({k:'surge',x:x+uy*12*K,y:y-ux*12*K,x2:x2-uy*18*K,y2:y2+ux*18*K,r:38*K,dur:1,delay:dl+.3,t:3,color:'#5fb4f0'});
  add({k:'f3trail',x,y,x2,y2,r:30*K,dur:.9,delay:dl+.32,t:3});
  const sd=enemies.filter(e=>{if(!(e.hp>0))return false;const t=(e.x-x)*ux+(e.y-y)*uy,d=Math.abs((e.x-x)*uy-(e.y-y)*ux);return t>40&&t<L&&d>30&&d<170*K}).slice(0,side);
  sd.forEach((e,i)=>{const t=(e.x-x)*ux+(e.y-y)*uy;add({k:'chainflash',x:x+ux*t,y:y+uy*t,pts:[[x+ux*t*.92,y+uy*t*.92],[e.x,e.y]],r:300,dur:.36,delay:dl+.2+i*.04,t:3,color:'#e9f6ff'});add({k:'thunder',x:e.x,y:e.y,r:30*K,dur:.4,mini:true,delay:dl+.22+i*.04,t:3,color:'#e9f6ff'})});
  add({k:'thunder',x:x2,y:y2,r:44*K,dur:.45,mini:true,delay:dl+.18,t:3,color:'#e9f6ff'})}
const crowd=()=>{const pool=enemies.filter(e=>e.hp>0&&onScreen(e));let best=null,bn=-1;for(const e of pool){const n=pool.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<120).length;if(n>bn){bn=n;best=e}}return best};
// 퀘이사(삼중 융합): 레일건 설계를 셋으로 키움. 부채꼴로 레일건 세 발(중력에 휘듯 가운데로 모이는 각도)이 나간 뒤, 가운데로 한 번 더 두 배 굵기 레일건
function chainQuasar(q,s){const b=q.find(c=>c.kind==='beam')||q[0],c0=crowd(),X=c0?c0.x:(b.x2??b.x),Y=c0?c0.y:(b.y2??b.y),a0=Math.atan2(Y-p.y,X-p.x),L=Math.max(520,Math.hypot(X-p.x,Y-p.y)*1.6);
  [-.32,.32,0].forEach((d,i)=>{const a=a0+d,x2=p.x+Math.cos(a)*L,y2=p.y+Math.sin(a)*L;railShot(p.x,p.y,x2,y2,1,i*.12,4)});
  railShot(p.x,p.y,p.x+Math.cos(a0)*L*1.1,p.y+Math.sin(a0)*L*1.1,1.9,.62,8);
  setTimeout(()=>{shake=Math.max(shake,5);hitStopFx(36)},40);setTimeout(()=>{shake=Math.max(shake,8);hitStopFx(52)},620)}
// 라그나로크(각성): 레일건 설계를 화면 전체로. 화면이 어두워지고 화면 가장자리 여섯 곳에서 레일건이 몰린 적 쪽으로 차례로 교차 사격 → 하늘에서 세 배 굵기 레일건이 내리꽂힘
function chainRagnarok(q,s){const c0=crowd(),X=c0?c0.x:p.x,Y=c0?c0.y:p.y-200;add({k:'f3dark',x:p.x,y:p.y,r:900,dur:2.2,t:3});
  for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.55+(i%2?Math.PI:0),sx=X+Math.cos(a)*560,sy=Y+Math.sin(a)*560;{const ox=(i-2.5)*26;railShot(sx+ox,sy,X+ox-Math.cos(a)*420,Y-Math.sin(a)*420,.85,.12+i*.13,3)}}
  railShot(X,Y-760,X,Y+40,2.1,1.05,10);
  setTimeout(()=>{shake=Math.max(shake,5);hitStopFx(34)},150);setTimeout(()=>{shake=Math.max(shake,10);hitStopFx(64)},1060)}
FU.rail=(q,s)=>s.awake?chainRagnarok(q,s):chainRail(q,s);
FU.quasar=(q,s)=>s.awake?chainRagnarok(q,s):chainQuasar(q,s);
