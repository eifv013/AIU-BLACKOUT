
/* ---------- 융합 스킬 2차 시안(실험실 전용, 허락 전에는 TEST에 넣지 않음) ----------
   이미 있는 진화 연출을 겹치지 않고 융합마다 전용 장면을 새로 그림.
   세 박자: 모으기(0.2~0.5초) → 터지기 → 여운(0.6~1초). 흰색은 가운데에만, 나머지는 색. 실선 고리 없음. */
const FU2={};SK.fuNew=true;
const S2={cy:()=>sStreak('f2cy',110,215,255,.6),or:()=>sStreak('f2or',255,130,40,.5),gd:()=>sStreak('f2gd',255,214,120,.6),vi:()=>sStreak('f2vi',170,90,255,.45),wh:()=>sStreak('f2wh',235,245,255,1)};
const f2kit=(o,fn)=>o.kit||(o.kit=fn(srand(o.seed)));
const f2once=(o,fn)=>{if(!o.done){o.done=1;fn()}};
const fad=(t,a,b)=>clamp(1-(t-a)/(b-a),0,1);
// 안으로 감겨 드는 입자(나선): 위치를 나이로 계산하므로 선이 생기지 않음
function f2spiral(c,x,y,P,u,cols,sz){for(const m of P){const k=clamp((u-m.dl)/(1-m.dl),0,1);if(k<=0||k>=1)continue;const e=ease(k),d=m.d*(1-e),a=m.a+m.w*e,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.8,al=(k<.15?k/.15:1)*(.4+.6*e);glow(c,cols[m.i%cols.length],px,py,sz*(.7+.6*m.s)*(1-.4*e),al*.9)}}
function f2seg(c,x1,y1,x2,y2,step,r,col,a){const L=Math.hypot(x2-x1,y2-y1),n=Math.max(2,Math.ceil(L/step));for(let i=0;i<=n;i++){const u=i/n,w=Math.pow(Math.sin(Math.PI*clamp(u*1.05,0,1)),.35);glow(c,col,x1+(x2-x1)*u,y1+(y2-y1)*u,r*(.55+.45*w),a*w)}}
const mkSpiral=(rand,n,R,w=3.2)=>Array.from({length:n},(_,i)=>({a:rand()*TAU,d:R*(.55+rand()*.55),w:w*(.8+rand()*.5),dl:rand()*.35,s:rand(),i}));

// 1. 레일건: 총구에 전기가 모임(0.22초) → 화면을 가로지르는 굵은 빛 기둥 → 기둥이 가늘어지며 이온 입자가 흩어짐
R.f2rail=(c,o,q,age)=>{const CH=.22,ang=Math.atan2(o.y2-o.y,o.x2-o.x),L=Math.hypot(o.x2-o.x,o.y2-o.y)||1,ux=Math.cos(ang),uy=Math.sin(ang),K=o.aw?1.15:1,mx=o.x+ux*20,my=o.y+uy*20;
  const kit=f2kit(o,r=>({cv:mkSpiral(r,16,60,5),ion:Array.from({length:30},()=>({u:r(),off:(r()-.5)*30,v:(r()-.5)*60,s:r()}))}));c.globalCompositeOperation='lighter';
  if(age<CH){const k=age/CH;f2spiral(c,mx,my,kit.cv,k,['#bfeeff','#ffffff','#7fd8ff'],4);glow(c,'#7fd8ff',mx,my,(14+26*k)*K,.35+.45*k);glow(c,'#ffffff',mx,my,(5+9*k)*K,.5+.5*k);if(Math.random()<.7)glow(c,'#e9f8ff',mx+rnd(-16,16),my+rnd(-16,16),rnd(5,10),.7);return}
  const t=age-CH;f2once(o,()=>{shake=Math.max(shake,5);hitStopFx(o.aw?46:38);sparks(mx,my,'#e9f8ff',10,260,{dir:ang+Math.PI,spread:1.4,life:.7});sparks(o.x2,o.y2,'#bfeeff',12,300,{dir:ang+Math.PI,spread:2.4})});
  const f=t<.1?1:Math.pow(fad(t,.1,.85),1.3),ex=mx+ux*L,ey=my+uy*L;
  if(f>0){f2seg(c,mx,my,ex,ey,12,44*K*(.6+.4*f),'#3fa8e8',.32*f);f2seg(c,mx,my,ex,ey,7,20*K*(.5+.5*f),'#9fe2ff',.5*f);f2seg(c,mx,my,ex,ey,5,8*K*f+2,'#ffffff',.75*f);if(t<.12)glow(c,'#ffffff',mx,my,70*K,(1-t/.12)*.85)}
  if(t<.5)for(let i=0;i<4;i++){const u=Math.random();glow(c,'#e9f8ff',mx+ux*L*u+rnd(-10,10),my+uy*L*u+rnd(-10,10),rnd(6,13),.65*fad(t,0,.5))}
  const ia=fad(t,.05,1.05);if(ia>0)for(const m of kit.ion){const px=mx+ux*L*m.u-uy*(m.off+m.v*t),py=my+uy*L*m.u+ux*(m.off+m.v*t);glow(c,m.s<.3?'#ffffff':'#7fd8ff',px,py,3+3*m.s,ia*.8)}
  if(t<.35){const k=t/.35;glow(c,'#7fd8ff',o.x2,o.y2,(30+40*k)*K,.6*(1-k));glow(c,'#ffffff',o.x2,o.y2,16*K,.8*(1-k))}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.rail=(q,s)=>{const b=q.find(c=>c.kind==='beam')||q[0];add({k:'f2rail',x:b.x,y:b.y,x2:b.x2??b.x,y2:b.y2??b.y,aw:s.awake,r:30,dur:1.25,t:3})};

// 2. 오버로드: 표적에 전기를 머금은 불덩이가 부풀어 오름(0.25초) → 터지며 불꽃과 전기 불티가 사방으로 → 전류가 주변 적에게 사슬처럼
R.f2storm=(c,o,q,age)=>{const r=o.r,SW=.25,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({fire:mkPuffs(rd,9,r*.62,{d0:.05,d1:.85,r:.3,dl:.05,sw:.35}),smoke:mkPuffs(rd,8,r*.7,{d0:.1,d1:1.1,r:.32,dl:.12,sw:.4}),el:Array.from({length:12},(_,i)=>({a:i/12*TAU+rd()*.4,v:.7+rd()*.5}))}));
  if(age<SW){const k=age/SW;soft(c,'#000000',o.x,o.y,r*.7,.35*k);c.globalCompositeOperation='lighter';glow(c,'#ff7a2a',o.x,o.y,r*(.18+.22*k)*K,.55+.3*k);glow(c,'#fff1c4',o.x,o.y,r*(.07+.08*k)*K,.8);for(let i=0;i<3;i++){const a=age*14+i*2.1;glow(c,'#f4f0a0',o.x+Math.cos(a)*r*.32*(1-.4*k),o.y+Math.sin(a)*r*.25*(1-.4*k),8,.8)}c.globalCompositeOperation='source-over';return}
  const t=age-SW;f2once(o,()=>{shake=Math.max(shake,6);hitStopFx(o.aw?46:40);for(let i=0;i<12;i++){const a=rnd(0,TAU),v=r*rnd(1.4,3.2);part({kind:'fire',x:o.x,y:o.y,vx:Math.cos(a)*v*.5,vy:Math.sin(a)*v*.5-30,life:rnd(.5,.9),size:6,grow:14,drag:2})}});
  snowDust(c,o.x,o.y,kit.smoke,clamp((t-.05)/1.1,0,1),1.6,26,.55,sSoot);snowDust(c,o.x,o.y,kit.fire,clamp(t/.5,0,1),1.55,10,.95,sFlameP,'lighter');
  c.globalCompositeOperation='lighter';if(t<.18){const k=t/.18;glow(c,'#ffffff',o.x,o.y,r*(.25+.25*k)*K,(1-k)*.8);glow(c,'#ffb14a',o.x,o.y,r*(.7+.4*k)*K,(1-k)*.55)}
  if(t<.45){const k=t/.45;for(const m of kit.el){const d=r*.95*m.v*ease(k)*K,px=o.x+Math.cos(m.a)*d,py=o.y+Math.sin(m.a)*d*.85;glow(c,'#f6f2b0',px,py,9*(1-k)+4,.85*(1-k));glow(c,'#ffffff',px,py,4,(1-k))}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.storm=(q,s)=>{const c=q[0],lines=q.filter(v=>v.kind==='line'),extra=q.slice(1).filter(v=>v.kind==='ring');add({k:'f2storm',x:c.x,y:c.y,r:c.r*.62,aw:s.awake,dur:1.5,t:3});
  if(lines.length)add({k:'chainflash',x:c.x,y:c.y,pts:[[c.x,c.y],...lines.map(v=>[v.x2,v.y2])],r:300,dur:.36,delay:.27,t:3,color:'#e9d570'});
  extra.forEach((v,i)=>add({k:'f2storm',x:v.x,y:v.y,r:v.r*.26,dur:1.1,delay:.3+i*.07,t:3}))};

// 3. 제로: 눈가루가 소용돌이치며 한가운데로 빨려 듦(0.55초) → 얼음 결정이 한꺼번에 솟아오름 → 결정이 깨지며 얼음 조각과 냉기
R.f2zero=(c,o,q,age)=>{const r=o.r,G=.55,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({sp:mkSpiral(rd,64,r*1.1,3.6),spk:mkSpikes(rd,9,r*.75,-Math.PI/2),spk2:mkSpikes(rd,6,r*.42,-Math.PI/2),ch:mkChips(rd,22,r*2.6),puf:mkPuffs(rd,9,r*.75,{d0:.1,d1:1,r:.32,dl:.1,sw:.3})}));
  const gk=clamp(age/G,0,1);c.globalCompositeOperation='lighter';img(c,sHoar(),o.x,o.y,r*.95*(.3+.7*ease(gk))*K,.55*fad(age,1.1,1.7),0);
  if(age<G){c.save();c.translate(o.x,o.y);c.scale(1,.8);soft(c,'#5fb8f0',0,0,r*1.05*K,.18*gk);c.restore();f2spiral(c,o.x,o.y,kit.sp,gk,['#dff6ff','#9fdcff','#ffffff'],6);glow(c,'#9fdcff',o.x,o.y,r*(.15+.25*gk)*K,.4+.45*gk);glow(c,'#ffffff',o.x,o.y,r*.08*(1+gk)*K,.6*gk);c.globalCompositeOperation='source-over';return}
  const t=age-G;f2once(o,()=>{shake=Math.max(shake,5);hitStopFx(o.aw?44:36)});
  c.globalCompositeOperation='source-over';snowDust(c,o.x,o.y,kit.puf,clamp(t/1,0,1),1.4,10,.4,sSnow);
  const sk=clamp(t/.12,0,1),sa=t<.45?1:fad(t,.45,.6);if(sa>0){drawSpikes(c,o.x-r*.12,o.y+6,kit.spk2,sk,sa,4);drawSpikes(c,o.x,o.y+10,kit.spk,sk,sa,6)}
  if(t>.45)drawChips(c,o.x,o.y-10,kit.ch,t-.45);
  c.globalCompositeOperation='lighter';if(t<.16){const k=t/.16;glow(c,'#ffffff',o.x,o.y,r*.35*K,(1-k)*.7);glow(c,'#9fdcff',o.x,o.y,r*.8*K,(1-k)*.45)}
  if(t>.45&&t<.65){const k=(t-.45)/.2;glow(c,'#dff6ff',o.x,o.y-14,r*.6*K,(1-k)*.6)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.zero=(q,s)=>{const c=q.find(v=>v.kind==='ring'&&!v.sec&&v.r>60)||q[0];add({k:'f2zero',x:c.x,y:c.y,r:c.r*.62,aw:s.awake,dur:1.75,t:3})};

// 4. 리프트: 보랏빛 초승달 두 번이 엇갈려 둘레를 벰 → 표적 자리의 허공이 찢어져 틈이 벌어지고 빛을 빨아들임 → 틈이 탁 닫히며 터짐
R0.f2rift=(c,o,q,age)=>{if(age<.1||age>.75)return;const k=clamp((age-.1)/.4,0,1),f=fad(age,.62,.75);c.save();c.translate(o.tx,o.ty);c.rotate(o.ang+Math.PI/2);c.scale(1,.28);soft(c,'#05020a',0,0,o.br*1.25*ease(k),.8*f);c.restore();c.globalAlpha=1};
R.f2rift=(c,o,q,age)=>{const r=o.r,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({sp:mkSpiral(rd,22,o.br*1.3,2.2)}));
  if(age<.32){drawSlash(c,SL_V(),o.x,o.y,r*K,o.ang-.45,clamp(age/.1,0,1),fad(age,.12,.32)*.85,1,1);if(age>.07)drawSlash(c,SL_V(),o.x,o.y,r*.92*K,o.ang+.45,clamp((age-.07)/.1,0,1),fad(age,.2,.32)*.75,1,-1)}
  if(age>.1&&age<.62){const k=clamp((age-.1)/.4,0,1),L=o.br*1.15*ease(k)*K;c.globalCompositeOperation='lighter';{const A=o.ang+Math.PI/2,dx=Math.cos(A)*L,dy=Math.sin(A)*L;f2seg(c,o.tx-dx,o.ty-dy,o.tx+dx,o.ty+dy,14,o.br*.32,'#8c5cff',.42);f2seg(c,o.tx-dx*.9,o.ty-dy*.9,o.tx+dx*.9,o.ty+dy*.9,10,o.br*.12,'#e7d6ff',.55)}f2spiral(c,o.tx,o.ty,kit.sp,k,['#d9b8ff','#b48cff','#ffffff'],4);c.globalCompositeOperation='source-over'}
  if(age>=.62){f2once(o,()=>{shake=Math.max(shake,5);hitStopFx(o.aw?44:36);sparks(o.tx,o.ty,'#d9b8ff',14,320,{life:.8});for(let i=0;i<8;i++){const a=rnd(0,TAU),v=rnd(120,260);part({kind:'hexshard',x:o.tx,y:o.ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),size:rnd(3,6),rot:rnd(0,TAU),vr:rnd(-9,9),color:'#c9a2ff',drag:3,add:false})}});
    const k=clamp((age-.62)/.3,0,1);c.globalCompositeOperation='lighter';glow(c,'#ffffff',o.tx,o.ty,o.br*.45*K,(1-k)*.8);glow(c,'#b48cff',o.tx,o.ty,o.br*(1.2+.6*k)*K,(1-k)*.6);glow(c,'#5a2aa8',o.tx,o.ty,o.br*(1.8+.6*k)*K,(1-k)*.35);c.globalCompositeOperation='source-over'}
  c.globalAlpha=1};
FU2.rift=(q,s)=>{const sl=q.find(v=>v.kind==='slash'),rg=q.find(v=>v.kind==='ring')||sl;if(!sl)return;add({k:'f2rift',x:sl.x,y:sl.y,tx:rg.x,ty:rg.y,ang:Math.atan2(rg.y-sl.y,rg.x-sl.x),r:sl.r*.62,br:rg===sl?sl.r*.35:rg.r*.75,aw:s.awake,dur:1,t:3})};

// 5. 아이스릿: 얼음빛 칼날이 둘레를 한 바퀴 벰 → 베인 적마다 얼음이 덮임 → 얼음째 부서져 조각이 튐
R.f2shatter=(c,o,q,age)=>{const r=o.r,K=o.aw?1.15:1,ICE=sSlash('ice',80,185,255);const kit=f2kit(o,rd=>({puf:mkPuffs(rd,8,r*.6,{d0:.2,d1:1,r:.3,dl:.1,sw:.5}),m:o.marks.map(m=>({...m,spk:mkSpikes(rd,6,32,-Math.PI/2),ch:mkChips(rd,8,90)}))}));
  snowDust(c,o.x,o.y,kit.puf,clamp(age/1.2,0,1),1.2,6,.18,sSnow);
  if(age<.3){drawSlash(c,ICE,o.x,o.y,r*K,o.ang,clamp(age/.12,0,1),fad(age,.14,.3)*.8,1,1);if(age>.06)drawSlash(c,ICE,o.x,o.y,r*.95*K,o.ang+Math.PI,clamp((age-.06)/.12,0,1),fad(age,.2,.3)*.7,1,1)}
  for(const m of kit.m){const e=m.e,x=e&&e.hp>0?e.x:m.x,y=e&&e.hp>0?e.y:m.y,t=age-.18-m.dl;if(t<0)continue;
    if(t<.4){drawSpikes(c,x,y+6,m.spk,clamp(t/.12,0,1),t<.32?.95:fad(t,.32,.4),3);c.globalCompositeOperation='lighter';glow(c,'#9fdcff',x,y,18,.35);c.globalCompositeOperation='source-over'}
    else{const tt=t-.4;if(!m.pop){m.pop=1;sparks(x,y,'#dff6ff',5,200,{life:.7,size:1.4})}drawChips(c,x,y-6,m.ch,tt);if(tt<.18){c.globalCompositeOperation='lighter';glow(c,'#dff6ff',x,y,28*(1+tt*3),(1-tt/.18)*.7);c.globalCompositeOperation='source-over'}}}
  c.globalAlpha=1};
FU2.shatter=(q,s)=>{const c=q.find(v=>v.kind==='slash')||q[0],R=c.r*.62,ne=fuNear(c.x,c.y,c.r,s.awake?9:7);add({k:'f2shatter',x:c.x,y:c.y,r:R,ang:ne[0]?Math.atan2(ne[0].y-c.y,ne[0].x-c.x):rnd(0,TAU),marks:ne.map((e,i)=>({e,x:e.x,y:e.y,dl:i*.035})),aw:s.awake,dur:1.45,t:3})};

// 6. 파이로클라스트: 불꽃이 나선으로 빨려 들며 가운데가 검게 눌림(0.42초) → 불기둥이 솟구치며 터짐 → 바닥이 끓어오름
R.f2furnace=(c,o,q,age)=>{const r=o.r,G=.42,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({sp:mkSpiral(rd,40,r*1.05,3),fire:mkPuffs(rd,10,r*.6,{d0:.05,d1:.8,r:.3,dl:.05,sw:.3}),smoke:mkPuffs(rd,8,r*.75,{d0:.15,d1:1.1,r:.32,dl:.12,sw:.4})}));
  if(age<G){const k=age/G;soft(c,'#000000',o.x,o.y,r*(.3+.25*k),.55*k);c.globalCompositeOperation='lighter';soft(c,'#ff5a1a',o.x,o.y,r*.9,.12*k);f2spiral(c,o.x,o.y,kit.sp,k,FIRE.slice(1,7),5);glow(c,'#ff7a2a',o.x,o.y,r*.12*(1+k),.5*k);c.globalCompositeOperation='source-over';return}
  const t=age-G;f2once(o,()=>{shake=Math.max(shake,6);hitStopFx(o.aw?46:40);for(let i=0;i<14;i++){part({kind:'spark',x:o.x+rnd(-12,12),y:o.y,vx:rnd(-90,90),vy:rnd(-520,-260),life:rnd(.4,.8),color:Math.random()<.5?'#ffd27a':'#ff8a3a',size:rnd(1,1.8),drag:1.4})}});
  snowDust(c,o.x,o.y,kit.smoke,clamp((t-.08)/1.1,0,1),1.6,30,.5,sSoot);snowDust(c,o.x,o.y,kit.fire,clamp(t/.55,0,1),1.5,12,.95,sFlameP,'lighter');
  c.globalCompositeOperation='lighter';const H=r*1.7*K*ease(clamp(t/.12,0,1)),cf=fad(t,.15,.7);if(cf>0){drawStreak(c,S2.or(),o.x,o.y-H/2,-Math.PI/2,H/2+10,r*.32*K,.8*cf);drawStreak(c,S2.wh(),o.x,o.y-H*.42,-Math.PI/2,H*.42,r*.08*K,.8*cf)}
  if(t<.2){const k=t/.2;glow(c,'#fff1c4',o.x,o.y,r*.35*K,(1-k)*.85);glow(c,'#ff7a2a',o.x,o.y,r*.9*K,(1-k)*.5)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.furnace=(q,s)=>{const c=q[0];add({k:'f2furnace',x:c.x,y:c.y,r:c.r*.55,aw:s.awake,dur:1.6,t:3});add({k:'burn',x:c.x,y:c.y,r:c.r*.55,dur:1.8,delay:.48,t:3,color:'#ff8749'})};

// 7. 바스티온: 반투명 빛 방패가 위에서 내리꽂힘 → 방패에서 울림이 세 번 번져 나감(테두리 선 없이 빛 안개와 빛가루로)
R.f2bulwark=(c,o,q,age)=>{const r=o.r,K=o.aw?1.15:1,DROP=.16;const kit=f2kit(o,rd=>({rim:Array.from({length:30},(_,i)=>({a:i/30*TAU+rd()*.2,s:rd()}))}));const S=sShield(0);
  const sh=age<DROP?ease(age/DROP):1,sy=o.y-70*(1-sh)-24,sa=age<DROP?sh:fad(age,1,1.35),sc=1.35-.35*sh;c.save();c.translate(o.x,sy);c.scale(sc,sc);c.globalCompositeOperation='lighter';c.globalAlpha=.55*sa;c.drawImage(S,-56,-56,112,112);c.restore();
  if(age<DROP)return;f2once(o,()=>{shake=Math.max(shake,4);hitStopFx(o.aw?40:32);sparks(o.x,o.y,'#e6f1fb',12,280,{life:.6})});
  c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const t=age-DROP-i*.3;if(t<0||t>.6)continue;const e=ease(t/.6),R=r*(.25+.85*e)*K,al=1-t/.6;glow(c,'#a9c7ef',o.x,o.y,R*1.05,.22*al);c.save();c.translate(o.x,o.y);c.scale(1,.82);band(c,0,0,R,r*.4,'#8fb4ff',.42*al,.2);c.restore();for(const m of kit.rim){if(m.s>.45)continue;const jr=R*(.72+.4*((m.a*7.3)%1)),px=o.x+Math.cos(m.a+i)*jr,py=o.y+Math.sin(m.a+i)*jr*.82;glow(c,'#d6e4ff',px,py,14+14*m.s,.32*al)}}
  if(age-DROP<.15){const k=(age-DROP)/.15;glow(c,'#ffffff',o.x,o.y,40*K,(1-k)*.8);glow(c,'#a9c7ef',o.x,o.y,r*.6*K,(1-k)*.4)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.bulwark=(q,s)=>{const c=q.find(v=>v.kind==='pulse')||q[0];add({k:'f2bulwark',x:c.x,y:c.y,r:c.r*.8,aw:s.awake,dur:1.4,t:3})};

// 8. 생추어리: 발밑 둘레에서 빛기둥이 차례로 솟고 빛가루가 떠오름 → 탐지 빛이 부채꼴로 한 바퀴 훑으며 적을 붙잡음
R.f2sanct=(c,o,q,age)=>{const r=o.r,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({pl:Array.from({length:7},(_,i)=>({a:i/10*TAU+rd()*.3,d:r*(.35+rd()*.6),dl:rd()*.25}))}));
  c.globalCompositeOperation='lighter';const al0=fad(age,.9,1.3);glow(c,'#ffe6a0',o.x,o.y,r*.35*K,.35*al0*clamp(age/.15,0,1));c.save();c.translate(o.x,o.y);c.scale(1,.8);soft(c,'#ffcf6a',0,0,r*1.05*K,.22*al0*clamp(age/.2,0,1));c.restore();
  for(const m of kit.pl){const t=age-m.dl;if(t<0)continue;const px=o.x+Math.cos(m.a)*m.d*K,py=o.y+Math.sin(m.a)*m.d*.8*K,H=80*ease(clamp(t/.18,0,1)),a=fad(t,.45,.8);if(a<=0)continue;f2seg(c,px,py,px,py-H,12,30,'#ffc85a',.26*a);f2seg(c,px,py,px,py-H*.8,10,11,'#fff3d0',.42*a);glow(c,'#fff1c4',px,py,30,.5*a);if(Math.random()<.25)part({kind:'mote',x:px+rnd(-6,6),y:py,vx:0,vy:rnd(-90,-50),life:.5,color:'#ffe6a0',size:1.4,drag:.5})}
  const st=age-.15;if(st>0&&st<.75){const u=st/.75,A=-Math.PI/2+u*TAU,R=r*.95*K,fa=Math.sin(u*Math.PI);for(let k=0;k<7;k++){const a=A-k*.11,ex=o.x+Math.cos(a)*R,ey=o.y+Math.sin(a)*R*.82;f2seg(c,o.x+Math.cos(a)*R*.15,o.y+Math.sin(a)*R*.12,ex,ey,16,k?22:16,k?'#5fd6cc':'#d8fffb',(k?.16*(1-k/7):.4)*fa)}}
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.sanctum=(q,s)=>{const c=q.find(v=>v.kind==='pulse')||q[0];add({k:'f2sanct',x:c.x,y:c.y,r:c.r*.8,aw:s.awake,dur:1.35,t:3})};

// 9. 텀블러: 닻을 내리찍어 땅이 움푹 꺼지고 바위가 튐 → 물보라가 두 번 둥글게 밀려 나감(물거품 덩어리로, 선 없이)
R0.f2quake=(c,o,q,age)=>{soft(c,'#000000',o.x,o.y,o.r*.45,.5*fad(age,.4,1.1))};
R.f2quake=(c,o,q,age)=>{const r=o.r,K=o.aw?1.15:1;const kit=f2kit(o,rd=>({w:[0,1].map(()=>Array.from({length:26},(_,i)=>({a:i/26*TAU+rd()*.2,s:rd()})))}));
  f2once(o,()=>{shake=Math.max(shake,7);hitStopFx(o.aw?46:40);rocks(o.x,o.y,r*.25,'#6e6474',o.aw?16:12,1.1);for(let i=0;i<16;i++)part({kind:'drop',x:o.x+rnd(-14,14),y:o.y,vx:rnd(-70,70),vy:rnd(-520,-300),life:rnd(.4,.7),color:i%2?'#bfe6ff':'#ffffff',size:rnd(1.6,2.6),drag:1.6});dust(o.x,o.y,r*.45,10);for(let i=0;i<22;i++){const a=rnd(0,TAU),v=r*rnd(1.6,3);part({kind:'drop',x:o.x,y:o.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.35,.6),color:i%3?'#bfe6ff':'#ffffff',size:rnd(1.4,2.4),drag:3})}});
  c.globalCompositeOperation='lighter';if(age<.14){const k=age/.14;glow(c,'#ffffff',o.x,o.y,r*.3*K,(1-k)*.7);glow(c,'#d8b48b',o.x,o.y,r*.7*K,(1-k)*.45)}
  [0,.26].forEach((d,wi)=>{const t=age-.04-d;if(t<0||t>.6)return;const e=ease(t/.6),R=r*(.2+.85*e)*K,al=1-t/.6;c.save();c.translate(o.x,o.y);c.scale(1,.82);band(c,0,0,R,r*.42,'#4f9fd8',.45*al,.15);c.restore();for(const m of kit.w[wi]){if(m.s>.5)continue;const jr=R*(.7+.45*((m.a*5.7)%1)),px=o.x+Math.cos(m.a)*jr,py=o.y+Math.sin(m.a)*jr*.82,sz=(14+14*m.s)*(.6+.6*e);glow(c,'#9fd4ff',px,py,sz*1.4,.3*al);glow(c,'#ffffff',px,py,sz*.35,.35*al)}});
  c.globalCompositeOperation='source-over';c.globalAlpha=1};
FU2.quake=(q,s)=>{const c=q[0];add({k:'f2quake',x:c.x,y:c.y,r:c.r*.8,aw:s.awake,dur:1.2,t:3})};

for(const id in FU2){const old=FU[id];FU[id]=(q,s)=>(SK.fuNew?FU2[id]:old)(q,s)}
SK.FU2=FU2;
