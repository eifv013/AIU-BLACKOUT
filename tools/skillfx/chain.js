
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
// 퀘이사: 요원 둘레 세 곳에서 전류 포격이 한 점으로 모이고, 그 점에 중력 특이점이 열려 적을 빨아들인 뒤 사방으로 번개가 터져 나감
function chainQuasar(q,s){const b=q.find(c=>c.kind==='beam')||q[0];const pool=enemies.filter(e=>e.hp>0&&onScreen(e));let best=null,bn=-1;for(const e of pool){const n=pool.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<120).length;if(n>bn){bn=n;best=e}}
  const X=best?best.x:(b.x2??b.x),Y=best?best.y:(b.y2??b.y),a0=Math.atan2(Y-p.y,X-p.x);
  [-1,0,1].forEach((k,i)=>{const a=a0+Math.PI/2*k,sx=p.x+Math.cos(a)*(k?60:18),sy=p.y+Math.sin(a)*(k?60:18);add({k:'surge',x:sx,y:sy,x2:X,y2:Y,r:46,dur:1.05,delay:i*.07,t:3,color:'#8fc8ff'})});
  const ring=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-X,e.y-Y)<260).slice(0,8);
  // 검은 별(다른 융합이 쓰는 것) 대신 중력 구속: 포격이 모인 점으로 둘레 적을 붙잡아 끌어모았다가 내리꽂음
  add({k:'implode',x:X,y:Y,r:115,dur:1.3,delay:.3,t:3,color:'#9fd8ff'});
  add({k:'chainflash',x:X,y:Y,pts:[[X,Y],...ring.map(e=>[e.x,e.y])],r:400,dur:.4,delay:.95,t:3,color:'#e9e2ff'});
  ring.forEach((e,i)=>add({k:'thunder',x:e.x,y:e.y,r:34,dur:.42,mini:true,delay:.98+i*.03,t:3,color:'#e9e2ff'}));
  setTimeout(()=>{shake=Math.max(shake,7);hitStopFx(46)},950)}
// 라그나로크(각성): 화면이 어두워지고, 하늘에서 벼락 포격이 적들 위로 차례로 내리꽂힘 → 가장 몰린 곳에 하늘에서 굵은 전류 포격 두 줄기 → 맞은 자리들을 번개가 한꺼번에 잇고 터짐
function chainRagnarok(q,s){const pool=enemies.filter(e=>e.hp>0&&onScreen(e)).sort(()=>Math.random()-.5);let best=null,bn=-1;for(const e of pool){const n=pool.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<120).length;if(n>bn){bn=n;best=e}}
  const X=best?best.x:p.x,Y=best?best.y:p.y-200;add({k:'f3dark',x:p.x,y:p.y,r:900,dur:1.9,t:3});
  const hits=pool.slice(0,8);hits.forEach((e,i)=>add({k:'thunder',x:e.x,y:e.y,r:80,dur:.7,delay:.15+i*.09,t:3,color:'#e9f6ff'}));
  [-1,1].forEach((k,i)=>add({k:'surge',x:X+k*60,y:Y-560,x2:X+k*12,y2:Y,r:62,dur:.9,delay:.95+i*.06,t:3,color:'#7fc8ff'}));
  add({k:'chainflash',x:X,y:Y,pts:[[X,Y],...hits.map(e=>[e.x,e.y])],r:600,dur:.45,delay:1.25,t:3,color:'#e9f6ff'});
  add({k:'thunder',x:X,y:Y,r:95,dur:.8,delay:1.15,t:3,color:'#9fd8ff'});
  setTimeout(()=>{shake=Math.max(shake,6);hitStopFx(40)},200);setTimeout(()=>{shake=Math.max(shake,9);hitStopFx(60)},1150)}
FU.rail=(q,s)=>s.awake?chainRagnarok(q,s):chainRail(q,s);
FU.quasar=(q,s)=>s.awake?chainRagnarok(q,s):chainQuasar(q,s);
