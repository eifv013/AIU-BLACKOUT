/* ===== 2026-12-11 새 융합 연출 시안 3종 x 3안 (실험실 전용, TEST에는 넣지 않음) =====
   2차: 재료 스킬 연출을 그대로 가져다 쓰지 않고 융합마다 새로 그림.
   새 그림 부품: 핏빛 달(fdMoon), 초승달 칼날(fdCres), 강착 원반 블랙홀(fdDisk), 빨려 드는 파편(fdSuck), 공간 균열(fdTear)
   선 테두리, 원형 외곽선, 화면 어둡게 없음. 면과 빛, 입자로만 그림 */
const FD={};
const fdT=()=>{const e=sgNear(340,1)[0];return e?{x:e.x,y:e.y,a:Math.atan2(e.y-p.y,e.x-p.x),e}:sgAim()};
const fdPull=(x,y,R,k,dl)=>add({k:'kLater',dur:.05,delay:dl,fn:()=>{for(const e of live()){if(Math.hypot(e.x-x,e.y-y)>R+(e.r||0))continue;const f=k*(e.type==='boss'?.1:e.elite?.55:1);e.x+=(x-e.x)*f;e.y+=(y-e.y)*f}},t:3});
const fdHit=(x,y,R,dl,dmg,col)=>kAH(x,y,R,dl,dmg,col,10);
const fdEnd=(fn,dl)=>add({k:'kLater',dur:.05,delay:dl,fn,t:3});
const FK=1.15,FP=1.9,SQ=.85;
const fdPoly=(c,P,st,comp,a)=>{if(a<=.01)return;c.globalCompositeOperation=comp;c.globalAlpha=Math.min(1,a);c.fillStyle=st;c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const fdBurst=(x,y,n,v0,v1,cols,o={})=>{for(let i=0;i<n;i++){const a=(o.dir??0)+(o.spread??Math.PI)*(Math.random()*2-1),v=rnd(v0,v1);part({kind:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*(o.sy??.8),life:rnd(o.l0||.2,o.l1||.5),color:cols[i%cols.length],size:rnd(1,2.2),drag:o.drag||2.4})}};

// 핏빛 달(붉은 일식): 검붉은 원판 둘레로 붉은 빛무리가 번짐. 떠오르며 커지고 B초에 깨지듯 부풀며 사라짐
R.fdMoon=(c,o,q,age)=>{const u=ease(age/o.T),fin=clamp(age/.2,0,1),ex=age>o.B?clamp((age-o.B)/.3,0,1):0,f=fin*(1-ex);if(f<=0&&ex>=1)return;const x=o.x,y=o.y-o.H*u,Rm=o.R*(.7+.3*u)*(1+ex*.5),fl=.85+.15*Math.sin(age*17);
 c.save();c.globalCompositeOperation='lighter';soft(c,'#ff1030',x,y,Rm*3.2,.28*f+.5*ex*(1-ex));soft(c,'#ff2038',x,y,Rm*1.45,.85*f*fl);soft(c,'#ff7080',x,y,Rm*1.12,.7*f);
 c.globalCompositeOperation='source-over';c.globalAlpha=f;const g=c.createRadialGradient(x+Rm*.12,y+Rm*.1,0,x,y,Rm);g.addColorStop(0,'#0c0003');g.addColorStop(.7,'#22000a');g.addColorStop(.92,'#4a0012');g.addColorStop(1,'rgba(60,0,16,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,Rm,0,TAU);c.fill();
 c.globalCompositeOperation='lighter';soft(c,'#ffd0d6',x-Rm*.72,y-Rm*.55,Rm*.45,.5*f);soft(c,'#ff4050',x-Rm*.6,y-Rm*.4,Rm*.8,.35*f);c.restore();c.globalAlpha=1;
 if(f>.3&&Math.random()<.5)part({kind:'mote',x:x+rnd(-1,1)*Rm*1.1,y:y+rnd(-1,1)*Rm*1.1,vx:rnd(-20,20),vy:rnd(20,70),life:rnd(.4,.8),color:Math.random()<.5?'#ff2038':'#ff8090',size:rnd(1.2,2.2),drag:.5});
 if(ex>0&&!o.bu){o.bu=1;fdBurst(x,y,34,160,460,['#ff2038','#ff6070','#ffd0d6'],{spread:Math.PI,l0:.3,l1:.8})}};

// 초승달 칼날: 끝이 가늘고 앞이 두꺼운 면. T초에 휙 그어지고 hold 뒤 fo초에 사라짐. vx, vy로 날아가고 spin으로 돎
R.fdCres=(c,o,q,age)=>{const T=o.T||.12,pr=clamp(age/T,0,1),fo=clamp((age-T-(o.hold||.05))/(o.fo||.3),0,1),al=1-fo;if(al<=0)return;
 const x=o.x+(o.vx||0)*age,y=o.y+(o.vy||0)*age,ang=o.ang+(o.spin||0)*age,R=o.R*(1+(o.grow||0)*age),th=o.th*(1-.45*fo),sy=o.sy||SQ,N=26,s1=-1+2*pr;
 const P=sc=>{const A=[],B=[];for(let i=0;i<=N;i++){const s=-1+(s1+1)*i/N,a=ang+o.span*s,w=th*sc*Math.max(0,1-s*s)*(.3+.7*(s+1)/2);A.push([x+Math.cos(a)*(R+w*.5),y+Math.sin(a)*(R+w*.5)*sy]);B.push([x+Math.cos(a)*(R-w*.5),y+Math.sin(a)*(R-w*.5)*sy])}return A.concat(B.reverse())};
 c.save();fdPoly(c,P(1.7),o.dark||'#2a0008','source-over',.5*al*(o.da??1));fdPoly(c,P(1.2),o.col,'lighter',.8*al);fdPoly(c,P(.45),o.core||'#ffffff','lighter',.85*al*(1-fo));
 const ta=ang+o.span*s1;c.globalCompositeOperation='lighter';soft(c,o.col,x+Math.cos(ta)*R,y+Math.sin(ta)*R*sy,th*2.4,.55*al);c.restore();c.globalAlpha=1;
 if(!o.sp&&pr>=1&&o.np!==0){o.sp=1;for(let i=0;i<(o.np||10);i++){const s=rnd(-1,1),a=ang+o.span*s,px=x+Math.cos(a)*R,py=y+Math.sin(a)*R*sy,d=a+(o.dir||1)*Math.PI/2+rnd(-.4,.4),v=rnd(120,380);part({kind:'spark',x:px,y:py,vx:Math.cos(d)*v,vy:Math.sin(d)*v,life:rnd(.2,.45),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1,2),drag:2.5})}}};
// 표적을 지나가게 칼날을 놓음(칼날 가운데가 표적)
const fdCut=(tx,ty,a,R,o)=>add({k:'fdCres',x:tx-Math.cos(a)*R,y:ty-Math.sin(a)*R*(o.sy||SQ),R,ang:a,t:3,dur:(o.T||.12)+(o.hold||.05)+(o.fo||.3)+.05,...o});

// 강착 원반 블랙홀: 납작한 빛 안개가 소용돌이치고 가운데는 검은 핵(선 없이 빛 덩어리로). C초부터 한 점으로 무너지며 빛을 뿜음. tx, ty로 mv초 동안 옮겨 감
R.fdDisk=(c,o,q,age)=>{const fi=ease(age/.3),C=o.C,co=age>C?clamp((age-C)/.22,0,1):0,k=fi*(1-co);const m=o.mv?ease(age/o.mv):0,x=o.x+((o.tx??o.x)-o.x)*m,y=o.y+((o.ty??o.y)-o.y)*m,R=o.R*fi*(1-.9*co),sy=.42;
 if(!o.ps)o.ps=Array.from({length:o.n||54},()=>({a:rnd(0,TAU),r:rnd(.5,1.25),z:rnd(.12,.26),s:rnd(.8,1.4),wh:Math.random()<.15}));
 if(k>0){c.save();c.globalCompositeOperation='lighter';soft(c,o.col,x,y,R*2.2,.3*k);
  const draw=front=>{for(const s of o.ps){const a=s.a+age*(3.2/s.r)*s.s,rr=R*s.r,sn=Math.sin(a);if((sn>0)!==front)continue;const col=s.wh?(o.col2||'#ffffff'):o.col,al=k*(.3+.35*Math.abs(sn))*(1.25-s.r*.5)*(s.wh?.6:1);for(let j=0;j<3;j++){const aj=a-j*.13/s.r;soft(c,col,x+Math.cos(aj)*rr,y+Math.sin(aj)*rr*sy,R*s.z*(1-j*.2),al*(1-j*.3))}}};
  draw(false);c.globalCompositeOperation='source-over';c.globalAlpha=k;const g=c.createRadialGradient(x,y,0,x,y,R*.5);g.addColorStop(0,'#000000');g.addColorStop(.65,'#05000c');g.addColorStop(1,'rgba(12,0,24,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,R*.5,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';draw(true);soft(c,o.col2||'#ffffff',x,y-R*.05,R*.25,.12*k);c.restore();c.globalAlpha=1}
 if(co>0){c.save();c.globalCompositeOperation='lighter';soft(c,'#ffffff',x,y,o.R*(.35+.8*co),.5*(1-co));soft(c,o.col,x,y,o.R*(1+1.4*co),.45*(1-co));c.restore();c.globalAlpha=1;if(!o.fl){o.fl=1;fdBurst(x,y,36,220,560,[o.col,'#ffffff',o.col2||'#e6d6ff'],{spread:Math.PI,sy:.6})}}};

// 빨려 드는 파편과 빛 알갱이(나선)
R.fdSuck=(c,o,q,age)=>{if(!o.ps)o.ps=Array.from({length:o.n||40},()=>({a:rnd(0,TAU),r:rnd(.55,1)*o.R,d:rnd(0,o.dur*.45),s:rnd(1.6,3.6),c:Math.random()<.4?'#ffffff':o.col}));c.save();c.globalCompositeOperation='lighter';
 for(const s of o.ps){const t=clamp((age-s.d)/(o.dur-s.d),0,1);if(t<=0||t>=1)continue;const rr=s.r*Math.pow(1-t,1.5),a=s.a+t*4,px=o.x+Math.cos(a)*rr,py=o.y+Math.sin(a)*rr*.55;c.globalAlpha=Math.min(1,t*5)*(1-t*.4);c.fillStyle=s.c;c.beginPath();c.arc(px,py,s.s*(1-t*.5),0,TAU);c.fill()}c.restore();c.globalAlpha=1};

// 공간 균열: 허공이 들쭉날쭉 벌어짐. 가운데는 검고 둘레는 보랏빛 안개처럼 번짐(딱딱한 테두리 없음) → S초에 탁 닫히며 번쩍
R.fdTear=(c,o,q,age)=>{const S=o.S,op=ease(age/(o.T||.2)),sh=age>S?clamp((age-S)/.08,0,1):0,fo=age>S?clamp((age-S-.04)/.4,0,1):0;if(fo>=1)return;const W=o.W*op*(1-sh),L=o.L*(.45+.55*op),ca=Math.cos(o.ang),sa=Math.sin(o.ang),N=Math.min(140,Math.max(24,Math.round(2*L/Math.max(2.5,W*.5))));if(o.sd===undefined)o.sd=rnd(0,9);const J=s=>1+.22*Math.sin(s*7.3+o.sd)+.14*Math.sin(s*17.1+o.sd*2.3);
 const al=1-fo,pt=i=>{const s=-1+2*i/N;return {s,x:o.x+ca*L*s,y:o.y+sa*L*s*SQ,w:Math.max(W>.5?1.8:0,W*Math.pow(Math.max(0,1-s*s),.75)*J(s))}};c.save();c.globalCompositeOperation='lighter';soft(c,o.col,o.x,o.y,L*1.1,.3*al);
 for(let i=0;i<=N;i++){const q2=pt(i);if(q2.w<=.5)continue;soft(c,o.col,q2.x,q2.y,q2.w*2.6,.55*al);soft(c,'#ffffff',q2.x,q2.y,q2.w*1.5,.25*al*(1-sh))}
 c.globalCompositeOperation='source-over';for(let i=0;i<=N;i++){const q2=pt(i);if(q2.w<=.5)continue;soft(c,'#05000a',q2.x,q2.y,q2.w*1.35,.95*al*(1-sh))}
 if(sh>0){c.globalCompositeOperation='lighter';soft(c,'#ffffff',o.x,o.y,L*(.5+.5*fo),.6*(1-fo));soft(c,o.col,o.x,o.y,L*(1+fo),.45*(1-fo))}c.restore();c.globalAlpha=1;
 if(op>.5&&sh<=0&&Math.random()<.7){const q2=pt(1+(Math.random()*(N-1)|0)),sd=Math.random()<.5?1:-1;part({kind:'mote',x:q2.x-sa*q2.w*sd,y:q2.y+ca*q2.w*SQ*sd,vx:-sa*sd*40,vy:ca*sd*30-30,life:rnd(.3,.6),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1.2,2.4),drag:1})}
 if(sh>0&&!o.fl){o.fl=1;for(let i=0;i<28;i++){const s=rnd(-1,1),v=rnd(260,640),d=o.ang+Math.PI/2*(Math.random()<.5?1:-1)+rnd(-.35,.35);part({kind:'spark',x:o.x+ca*L*s,y:o.y+sa*L*s*SQ,vx:Math.cos(d)*v,vy:Math.sin(d)*v,life:rnd(.2,.45),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1,2.1),drag:2.4})}}};

const RED='#ff2038',RED2='#ff5068',VIO='#b48cff',VIO2='#e6d6ff',WND='#e8ecff',WNDV='#c6b2ff';

// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 1: 표적 뒤로 핏빛 달이 떠오름 → 달에서 거대한 초승달 칼날 두 개가 엇갈려 표적을 내리벰 → 달이 깨지며 핏빛 불티가 쏟아짐
FD.sc1=()=>{const t=fdT(),K=FK,P=FP;add({k:'fdMoon',x:t.x,y:t.y-20,H:190*K,R:62*K,T:.45,B:1.05,dur:1.45,t:3});
 kS('circle_05','#3a0008',t.x,t.y,240*K,0,1.7,{ground:1,blend:'source-over',sy:.5,a:.4,s0:80,fin:.3,fout:.4});
 fdCut(t.x,t.y,Math.PI*.3,230*K,{th:50*K,span:.85,col:RED,T:.13,hold:.08,fo:.4,np:16,delay:.5});fdCut(t.x,t.y,Math.PI*.7,210*K,{th:40*K,span:.85,col:RED2,T:.13,hold:.06,fo:.36,np:12,dir:-1,delay:.66});
 fdHit(t.x,t.y,150*K,.56,30*P,RED);fdHit(t.x,t.y,150*K,.72,30*P,RED);fdEnd(()=>{fuShake(1);hitStopFx(36)},.56);
 const E=1.05;kSpray(t.x,t.y-210*K,30,Math.PI/2,1.1,380,'#ff4050',E,{life:.8,L:24,g:600});for(let i=0;i<8;i++)kS('flame_01',RED,t.x+rnd(-100,100)*K,t.y+rnd(-60,60)*K,54*K,E+.15+i*.04,.5,{anc:.9,core:.5,vy:-70});
 fdHit(t.x,t.y,170*K,E+.2,34*P,RED);kS('scorch_02','#2a0006',t.x,t.y,240*K,E+.1,1.3,{ground:1,blend:'source-over',ang:.6,sx:1.6,sy:.4,a:.5,fin:.1,fout:.6});motes(t.x,t.y,150*K,22,[RED,'#ffd0d6','#ff8090'],E+.2,{T:1.1,v0:40,v1:110})};
// 2: 초승달 칼날 둘이 요원 둘레를 맞물려 빠르게 돎 → 둘이 앞으로 엇갈려 날아가 표적에서 X로 교차하며 터짐
FD.sc2=()=>{const t=fdT(),K=FK,P=FP,a=t.a;
 for(const s of [0,Math.PI])add({k:'fdCres',x:p.x,y:p.y-14,R:105*K,ang:a+s,span:.75,th:30*K,col:RED,T:.1,hold:.5,fo:.12,spin:-13,np:0,dur:.75,t:3});
 kS('circle_05','#3a0008',p.x,p.y,220*K,0,.9,{ground:1,blend:'source-over',sy:.5,a:.35,s0:60,fin:.2,fout:.4});fdHit(p.x,p.y,120*K,.25,16*P,RED);fdHit(p.x,p.y,120*K,.5,16*P,RED);
 const fly=.28,L0=.62;for(const sd of [-1,1]){const sa=a+sd*.55,sx=p.x+Math.cos(sa)*80*K,sy=p.y+Math.sin(sa)*64*K,ex=t.x-Math.cos(a+sd*1.2)*70*K,ey=t.y-Math.sin(a+sd*1.2)*56*K,va=Math.atan2(ey-sy,ex-sx);
  add({k:'fdCres',x:sx-Math.cos(va)*70*K,y:sy-Math.sin(va)*70*K*SQ,R:70*K,ang:va,span:.95,th:34*K,col:RED,T:.06,hold:fly,fo:.12,vx:(ex-sx)/fly,vy:(ey-sy)/fly,np:0,dur:fly+.25,delay:L0,t:3})}
 const E=L0+fly;fdCut(t.x,t.y,a+.8,150*K,{th:44*K,span:.8,col:RED,T:.08,hold:.06,fo:.3,np:14,delay:E});fdCut(t.x,t.y,a-.8,150*K,{th:44*K,span:.8,col:RED2,T:.08,hold:.06,fo:.3,np:14,dir:-1,delay:E+.05});
 kS('flare_01',RED,t.x,t.y-10,200*K,E,.35,{s0:40,a:.55});fdHit(t.x,t.y,150*K,E,48*P,RED);kSpray(t.x,t.y-10,26,0,Math.PI,520,'#ff4050',E,{life:.32,L:30});motes(t.x,t.y,130*K,22,[RED,'#ffd0d6'],E,{T:1,v0:40,v1:110});fdEnd(()=>{fuShake(1);hitStopFx(38)},E)};
// 3: 표적 위에 핏빛 달이 떠서 이지러짐(가늘어지며 초승달 칼날로 바뀜) → 칼날이 그대로 떨어져 표적을 가름 → 땅이 붉게 갈라짐
FD.sc3=()=>{const t=fdT(),K=FK,P=FP,H=230*K;add({k:'fdMoon',x:t.x,y:t.y,H,R:66*K,T:.35,B:.62,dur:1,t:3});
 add({k:'fdCres',x:t.x,y:t.y-H-30*K,R:70*K,ang:Math.PI/2,span:1.05,th:30*K,col:RED,T:.25,hold:.12,fo:.08,np:0,dur:.5,delay:.42,t:3,sy:1});
 const fall=.16,F0=.79;add({k:'fdCres',x:t.x,y:t.y-H-30*K,R:70*K,ang:Math.PI/2,span:1.05,th:34*K,col:RED,T:.01,hold:fall,fo:.1,vy:(H+10*K)/fall,np:0,dur:fall+.15,delay:F0,t:3,sy:1});
 const E=F0+fall;fdCut(t.x,t.y,0,190*K,{th:56*K,span:.9,col:RED,T:.07,hold:.08,fo:.45,np:20,delay:E,sy:.5});kS('flare_01','#ffffff',t.x,t.y-10,170*K,E,.18,{s0:40});kS('flare_01',RED,t.x,t.y-10,260*K,E,.45,{s0:60,a:.6});
 kSpray(t.x,t.y-10,30,-Math.PI/2,1.4,540,'#ff4050',E,{life:.5,L:30,g:600});kRocks(t.x,t.y,8,320,E,{c1:'#6a3a40',c2:'#2a0a10'});fdHit(t.x,t.y,170*K,E,56*P,RED);
 kS('scorch_02','#2a0006',t.x,t.y,260*K,E,1.5,{ground:1,blend:'source-over',ang:0,sx:2,sy:.35,a:.6,fin:.1,fout:.6});for(let i=0;i<6;i++)kS('flame_01',RED,t.x+(i-2.5)*36*K,t.y+rnd(-10,10),50*K,E+.05+Math.abs(i-2.5)*.04,.55,{anc:.9,core:.5,vy:-60});motes(t.x,t.y,160*K,26,[RED,'#ffd0d6','#ff8090'],E,{T:1.2,v0:50,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(42)},E)};

// ===== 이벤트 호라이즌 (레이즈 + 싱귤러) =====
// 1: 표적 자리에 블랙홀이 열려 둘레 적과 파편을 빨아들임 → 원반을 가로질러 공간이 찢어짐 → 틈이 닫히며 블랙홀이 한 점으로 무너져 터짐
FD.eh1=()=>{const t=fdT(),K=FK,P=FP,R=125*K;add({k:'fdDisk',x:t.x,y:t.y,R,C:1.12,dur:1.5,col:VIO,col2:VIO2,t:3});add({k:'fdSuck',x:t.x,y:t.y,R:R*2,n:46,dur:1.1,col:VIO,t:3});
 for(const d of [.15,.3,.45,.6,.75,.9])fdPull(t.x,t.y,R*1.9,.16,d);for(let i=0;i<4;i++)fdHit(t.x,t.y,R*.8,.3+i*.18,8*P,VIO);
 add({k:'fdTear',x:t.x,y:t.y,ang:t.a+Math.PI/2+.25,L:R*1.5,W:24*K,T:.18,S:.57,dur:1.05,delay:.55,col:VIO,t:3});
 const E=1.12;fdHit(t.x,t.y,R*1.1,E,56*P,VIO2);kRocks(t.x,t.y,8,300,E,{c1:'#4a3a6a',c2:'#1a1028'});motes(t.x,t.y,R*1.2,28,[VIO,VIO2,'#6a3aff'],E,{T:1.2,v0:40,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(42)},E)};
// 2: 공간이 먼저 세로로 길게 찢어져 벌어짐 → 틈 안에서 블랙홀이 돌며 적을 틈으로 끌어들임 → 틈이 닫히는 순간 블랙홀이 무너지며 위아래로 터짐
FD.eh2=()=>{const t=fdT(),K=FK,P=FP,R=105*K,S=1.2;add({k:'fdTear',x:t.x,y:t.y,ang:Math.PI/2,L:R*1.7,W:40*K,T:.3,S,dur:S+.5,col:VIO,t:3});
 add({k:'fdDisk',x:t.x,y:t.y,R,C:S-.32,dur:S+.1,delay:.3,col:'#9a6aff',col2:VIO2,t:3});add({k:'fdSuck',x:t.x,y:t.y,R:R*2.1,n:40,dur:.85,delay:.35,col:VIO,t:3});
 for(const d of [.4,.55,.7,.85,1])fdPull(t.x,t.y,R*2,.18,d);for(let i=0;i<4;i++)fdHit(t.x,t.y,R*.9,.45+i*.18,8*P,VIO);
 fdHit(t.x,t.y,R*1.3,S,58*P,VIO2);kSpray(t.x,t.y,26,-Math.PI/2,.35,640,VIO2,S,{life:.35,L:40});kSpray(t.x,t.y,26,Math.PI/2,.35,640,VIO,S,{life:.35,L:40});motes(t.x,t.y,R*1.2,24,[VIO,VIO2],S,{T:1.1,v0:40,v1:120});fdEnd(()=>{fuShake(1);hitStopFx(42)},S)};
// 3: 표적 둘레에 작은 블랙홀 셋이 열려 각자 적을 모음 → 셋이 가운데로 끌려 들어가 큰 블랙홀 하나가 됨 → 큰 균열이 가로로 그어지며 한 번에 무너짐
FD.eh3=()=>{const t=fdT(),K=FK,P=FP,R=145*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.85,y=t.y+Math.sin(an)*R*.65;add({k:'fdDisk',x,y,tx:t.x,ty:t.y,mv:.75,R:48*K,C:.72,dur:.95,delay:i*.08,col:VIO,col2:VIO2,n:30,t:3});fdPull(x,y,R*.6,.3,.25+i*.08);fdHit(x,y,R*.45,.35+i*.08,12*P,VIO)}
 add({k:'fdDisk',x:t.x,y:t.y,R:R*.85,C:1.38,dur:1.75,delay:.72,col:'#9a6aff',col2:VIO2,t:3});add({k:'fdSuck',x:t.x,y:t.y,R:R*1.9,n:44,dur:.7,delay:.75,col:VIO,t:3});for(const d of [.8,.95,1.1,1.25])fdPull(t.x,t.y,R*1.8,.25,d);
 add({k:'fdTear',x:t.x,y:t.y,ang:0,L:R*1.55,W:26*K,T:.14,S:.2,dur:.7,delay:1.9,col:VIO,t:3});
 const E=2.1;fdHit(t.x,t.y,R,E,64*P,VIO2);kRocks(t.x,t.y,10,320,E,{c1:'#4a3a6a',c2:'#1a1028'});motes(t.x,t.y,R,30,[VIO,VIO2,'#6a3aff'],E,{T:1.2,v0:40,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(44)},E)};

// ===== 레이저 윈드 (렌드 + 크로스컷) =====
// 1: 표적 둘레로 칼바람 날 여섯 개가 겹겹이 휘돌며 계속 벰 → 마지막에 두 칼날이 X자로 표적을 가르며 바람이 사방으로 터짐
FD.rw1=()=>{const t=fdT(),K=FK,P=FP;
 for(let i=0;i<6;i++){const R=(60+i*16)*K;add({k:'fdCres',x:t.x,y:t.y-10,R,ang:rnd(0,TAU),span:.7,th:(14+i*2)*K,col:i%2?WNDV:WND,dark:'#1a1830',da:.6,T:.12,hold:.7,fo:.15,spin:(i%2?1:-1)*(10-i),np:0,dur:1.05,delay:i*.04,t:3})}
 for(let i=0;i<5;i++)fdHit(t.x,t.y,120*K,.15+i*.15,8*P,'#ffffff');kS('smoke_03','#c8ccd4',t.x,t.y-10,170*K,.1,.9,{blend:'source-over',a:.25,s1:220*K});
 const E=.95;fdCut(t.x,t.y,t.a+.8,170*K,{th:46*K,span:.8,col:WND,dark:'#1a1830',T:.07,hold:.06,fo:.3,np:14,delay:E});fdCut(t.x,t.y,t.a-.8,170*K,{th:46*K,span:.8,col:'#ff4050',dark:'#1a1830',T:.07,hold:.06,fo:.3,np:14,dir:-1,delay:E+.06});
 fdHit(t.x,t.y,150*K,E,44*P,'#ffffff');fdEnd(()=>{fdBurst(t.x,t.y,30,300,640,['#ffffff',WNDV],{spread:Math.PI,l0:.2,l1:.4});fuShake(1);hitStopFx(38)},E);kSpray(t.x,t.y-10,24,0,Math.PI,600,'#ffffff',E,{life:.3,L:36})};
// 2: 요원이 부채꼴로 칼바람 날 다섯 개를 날림 → 날들이 휘어 날아가 표적 한 점에 모여 박힘 → 박힌 자리에서 큰 X 베기
FD.rw2=()=>{const t=fdT(),K=FK,P=FP,a=t.a,fly=.3;
 for(let i=0;i<5;i++){const off=(i-2)*.32,sx=p.x+Math.cos(a+off)*50*K,sy=p.y+Math.sin(a+off)*40*K,ex=t.x+Math.cos(a+Math.PI+off*.6)*20*K,ey=t.y+Math.sin(a+Math.PI+off*.6)*16*K,va=Math.atan2(ey-sy,ex-sx);
  add({k:'fdCres',x:sx-Math.cos(va)*60*K,y:sy-Math.sin(va)*60*K*SQ,R:60*K,ang:va,span:.9,th:22*K,col:i%2?WNDV:WND,dark:'#1a1830',da:.5,T:.05,hold:fly,fo:.1,vx:(ex-sx)/fly,vy:(ey-sy)/fly,np:0,dur:fly+.2,delay:.05+Math.abs(i-2)*.04,t:3})}
 fdHit(t.x,t.y,100*K,.38,14*P,'#ffffff');const E=.48;
 fdCut(t.x,t.y,a+.8,180*K,{th:52*K,span:.82,col:WND,dark:'#1a1830',T:.07,hold:.07,fo:.32,np:16,delay:E});fdCut(t.x,t.y,a-.8,180*K,{th:52*K,span:.82,col:'#ff4050',dark:'#1a1830',T:.07,hold:.07,fo:.32,np:16,dir:-1,delay:E+.06});
 kS('flare_01','#ffffff',t.x,t.y-8,190*K,E+.04,.2,{s0:40,a:.7});fdHit(t.x,t.y,150*K,E+.04,50*P,'#ffffff');kSpray(t.x,t.y-10,28,0,TAU,600,'#ffffff',E,{life:.32,L:34});kS('smoke_03','#c8ccd4',t.x,t.y-10,160*K,E,.7,{blend:'source-over',a:.3,s1:240*K});fdEnd(()=>{fuShake(1);hitStopFx(40)},E+.04)};
// 3: 표적 자리에 칼바람 회오리가 솟음(납작한 칼날 고리가 층층이 돌며 위로 올라감) → 회오리가 터지며 칼날 여덟 개가 사방으로 날아감
FD.rw3=()=>{const t=fdT(),K=FK,P=FP;
 for(let i=0;i<7;i++){const h=i*30*K,R=(55+i*12)*K;add({k:'fdCres',x:t.x,y:t.y-h,R,ang:rnd(0,TAU),span:1.1,th:(26+i*3)*K,col:i%2?WNDV:WND,dark:'#1a1830',da:.35,T:.1,hold:.75,fo:.12,spin:(i%2?11:-11),vy:-30,sy:.32,np:0,dur:1,delay:i*.05,t:3})}
 add({k:'fdSuck',x:t.x,y:t.y,R:200*K,n:36,dur:.8,col:WNDV,t:3});for(const d of [.15,.35,.55])fdPull(t.x,t.y,210*K,.18,d);for(let i=0;i<5;i++)fdHit(t.x,t.y,110*K,.15+i*.15,8*P,'#ffffff');for(let i=0;i<4;i++)kS('smoke_03','#c8ccd4',t.x,t.y-i*50*K,(120+i*30)*K,.05+i*.08,1,{blend:'source-over',a:.25,s1:(180+i*40)*K,vy:-50});
 const E=.95;for(let i=0;i<8;i++){const an=i/8*TAU,v=520;add({k:'fdCres',x:t.x-Math.cos(an)*50*K,y:t.y-60*K-Math.sin(an)*50*K*SQ,R:50*K,ang:an,span:.9,th:20*K,col:i%2?WNDV:WND,dark:'#1a1830',da:.5,T:.04,hold:.28,fo:.12,vx:Math.cos(an)*v,vy:Math.sin(an)*v*SQ,np:0,dur:.5,delay:E,t:3})}
 fdHit(t.x,t.y,190*K,E+.08,46*P,'#ffffff');kS('flare_01','#ffffff',t.x,t.y-60*K,170*K,E,.2,{s0:40,a:.6});fdEnd(()=>{fdBurst(t.x,t.y-60*K,26,260,600,['#ffffff',WNDV],{spread:Math.PI});fuShake(1);hitStopFx(38)},E)};
window.__fd3=FD;
