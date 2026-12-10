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
// ---- 질감 그림으로 쌓는 부품(통과한 연출과 같은 수준의 질감 사용) ----
// 칼날: 어두운 밑 칼자국 + 색 칼자국 + 흰 심 + 질감 초승달(slash_02)
const xBlade=(x,y,a,R,th,col,dl,o={})=>{const dir=o.dir||1,sp=o.span||2;kSlashA(x,y,a,R*1.05,th*1.9,sp,dir,o.dark||'#3a0008',dl,{T:o.T||.12,fo:(o.fo||.26)+.06,sy:o.sy??.86});kSlashA(x,y,a,R,th,sp,dir,col,dl,{T:o.T||.12,fo:o.fo||.26,sy:o.sy??.86});kSlashA(x,y,a,R*.97,th*.35,sp*.9,dir,'#ffffff',dl+.02,{T:o.T||.12,fo:(o.fo||.26)*.7,sy:o.sy??.86});
 kS('slash_02',col,x+Math.cos(a)*R*.35,y+Math.sin(a)*R*.3,R*2.1,dl+.03,.32,{ang:a-Math.PI/2,sy:.7,s0:R*1.5,fin:.04,fout:.24,a:.8})};
// 맞은 적마다 터짐(질감 섬광 + 불티)
const xHits=(x,y,R,dl,col,dir)=>{live().filter(e=>Math.hypot(e.x-x,e.y-y)<R+(e.r||0)).slice(0,10).forEach((e,i)=>{const d=dl+i*.012;kS('scorch_01',col,e.x,e.y-12,70,d,.22,{s0:24,ang:rnd(0,TAU),core:.5});kSpray(e.x,e.y-12,6,dir??rnd(0,TAU),dir==null?Math.PI:.7,420,col,d,{life:.22,L:24})})};
// 핏빛 일식 달: 검붉은 원판, 둘레에 붉은 불꽃 질감이 돌며 일렁임
const xMoon=(x,y,R,dl,dur)=>{kS('circle_05','#ff1030',x,y,R*5,dl,dur,{s0:R*2,a:.45,fin:.3,fout:.4});kS('flare_01','#ff2038',x,y,R*6,dl,dur,{s0:R*3,a:.6,fin:.3,fout:.35});
 for(let i=0;i<5;i++)kS(i%2?'flame_02':'flame_04',i%2?'#ff2038':'#ff5068',x,y,R*2.7,dl+i*.04,dur,{ang:i*1.26,spin:(i%2?1.6:-1.3),a:.75,fin:.25,fout:.35,s0:R*2.2});
 kS('circle_05','#120004',x,y,R*1.85,dl,dur,{blend:'source-over',a:.97,fin:.2,fout:.3});kS('smoke_08','#3a0010',x,y,R*1.6,dl,dur,{blend:'source-over',a:.6,spin:.6,fin:.2,fout:.3});kS('flare_01','#ffd0d6',x-R*.62,y-R*.5,R*1.3,dl+.1,dur-.1,{a:.65,fin:.2,fout:.3});
 kEmit('flame_01','#ff2038',x,y,8,dl+.15,{v:30,life:dur*.8,s:R*.9,stag:dur*.5,spread:Math.PI,g0:.5,g1:1.3,a:.5})};
// 소용돌이(블랙홀, 칼바람): twirl 질감 여러 겹을 서로 다른 속도로 돌림. 가운데는 검게
const xVortex=(x,y,R,dl,dur,cols,o={})=>{const sy=o.sy??.48;kS('circle_05',cols[0],x,y,R*4,dl,dur,{s0:R*2,a:.35,fin:.25,fout:.3,sy});
 for(let i=0;i<6;i++){const s=R*(1.4+i*.28);kS('twirl_01',cols[i%cols.length],x,y,s,dl+i*.03,dur,{spin:(o.rev?-1:1)*(7-i*.7),ang:i*1.05,sy,a:.85-i*.08,fin:.2,fout:.3,s0:s*(o.in?1.5:.7),s1:s*(o.in?.85:1)})}
 if(o.core!==false){kS('circle_05','#000000',x,y,R*1.1,dl+.05,dur-.05,{blend:'source-over',a:.95,sy:sy*1.6,fin:.2,fout:.25,s0:R*.4});kS('smoke_07','#140024',x,y,R*1.3,dl+.05,dur-.05,{blend:'source-over',a:.6,spin:-2,sy:sy*1.6,fin:.2,fout:.25})}
 kEmit('flame_02',cols[0],x,y,10,dl,{v:-R*1.6,life:dur*.7,s:R*.8,stag:dur*.5,spread:Math.PI,a:.6,fy:sy})};
// 공간 균열: 길게 늘인 빛줄기 질감 + 검은 연기 틈 + 보랏빛 불꽃이 가장자리에서 넘실
const xTear=(x,y,ang,L,dl,dur,col)=>{const k=L/120;kS('smoke_07','#07000e',x,y,L*1.1,dl,dur,{blend:'source-over',ang:ang+Math.PI/2,sx:.35,a:.9,s0:L*.4,fin:.12,fout:.2});
 kS('trace_01',col,x,y,L*2.2,dl,dur,{ang:ang+Math.PI/2,sx:3.2,a:.9,s0:L*.6,fin:.1,fout:.2,core:.5});kS('trace_05','#ffffff',x,y,L*2,dl+.03,dur-.03,{ang:ang+Math.PI/2,sx:1.4,a:.6,s0:L*.5,fin:.1,fout:.2});
 for(let i=0;i<6;i++){const s=rnd(-.8,.8),px=x+Math.cos(ang)*L*s*.9,py=y+Math.sin(ang)*L*s*.75;kS('flame_02',col,px,py,46*k+30,dl+.05+i*.04,dur*.8,{ang:rnd(0,TAU),spin:rnd(-2,2),a:.7,fin:.1,fout:.3,vy:-20})}};

// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 1: 표적 위로 핏빛 일식 달이 떠오름 → 달에서 초승달 칼날 둘이 엇갈려 표적을 내리벰 → 달이 깨지며 핏빛 불티와 불꽃이 쏟아짐
FD.sc1=()=>{const t=fdT(),K=FK,P=FP,mx=t.x,my=t.y-200*K;xMoon(mx,my,48*K,0,1.15);kS('circle_05','#3a0008',t.x,t.y,260*K,0,1.8,{ground:1,blend:'source-over',sy:.5,a:.45,s0:80,fin:.3,fout:.4});
 kS('trace_05','#ff2038',mx,(my+t.y)/2,300*K,.42,.25,{sx:1.2,a:.6,fin:.05,fout:.15});
 xBlade(t.x-40*K,t.y-30*K,Math.PI*.15,150*K,30*K,RED,.48,{dir:1,span:2.3});xBlade(t.x+40*K,t.y-30*K,Math.PI*.85,150*K,26*K,RED2,.6,{dir:-1,span:2.3});
 xHits(t.x,t.y,160*K,.52,RED,Math.PI/2);xHits(t.x,t.y,160*K,.64,RED,Math.PI/2);fdHit(t.x,t.y,150*K,.52,30*P,RED);fdHit(t.x,t.y,150*K,.64,30*P,RED);fdEnd(()=>{fuShake(1);hitStopFx(36)},.52);
 const E=1.05;kS('flare_01','#ffffff',mx,my,160*K,E,.2,{s0:40});kS('scorch_03',RED,mx,my,200*K,E,.35,{s0:60,core:.4});kEmit('flame_01',RED,mx,my,10,E,{v:260,life:.7,s:60*K,spread:Math.PI,g:300,a:.8});kSpray(mx,my,30,Math.PI/2,1.2,420,'#ff4050',E,{life:.9,L:24,g:600});
 for(let i=0;i<9;i++)kS('flame_01',RED,t.x+rnd(-110,110)*K,t.y+rnd(-60,60)*K,64*K,E+.18+i*.04,.6,{anc:.9,core:.4,vy:-70,ang:rnd(-.3,.3)});
 fdHit(t.x,t.y,180*K,E+.25,34*P,RED);kS('scorch_02','#2a0006',t.x,t.y,280*K,E+.12,1.6,{ground:1,blend:'source-over',ang:.6,sx:1.6,sy:.45,a:.6,fin:.1,fout:.6});kS('smoke_08','#4a1018',t.x,t.y-20,200*K,E+.2,1.2,{blend:'source-over',a:.35,s1:300*K,vy:-30});motes(t.x,t.y,160*K,24,[RED,'#ffd0d6','#ff8090'],E+.2,{T:1.2,v0:40,v1:120})};
// 2: 요원 둘레로 핏빛 칼날이 두 바퀴 휘몰아침(달빛 같은 붉은 빛무리) → 두 칼날이 앞으로 날아가 표적에서 X로 교차하며 피의 불꽃이 터짐
FD.sc2=()=>{const t=fdT(),K=FK,P=FP,a=t.a,dir=Math.cos(a)>=0?1:-1;kS('circle_05','#ff1030',p.x,p.y-20,320*K,0,.8,{s0:120,a:.3,fin:.1,fout:.4});
 for(let r=0;r<2;r++)for(let q=0;q<2;q++){const d=r*.22+q*.1,mid=a+dir*(r*1.3+q*Math.PI+.6);xBlade(p.x,p.y-20,mid,(118+r*16)*K,22*K,q%2?RED2:RED,d,{dir,span:1.7,T:.08,fo:.2})}
 xHits(p.x,p.y,140*K,.15,RED);xHits(p.x,p.y,140*K,.37,RED);fdHit(p.x,p.y,140*K,.15,16*P,RED);fdHit(p.x,p.y,140*K,.37,16*P,RED);
 const L0=.55,fly=.22;for(const sd of [-1,1]){const sx=p.x+Math.cos(a+sd*.6)*90*K,sy=p.y+Math.sin(a+sd*.6)*72*K,ex=t.x+Math.cos(a+sd*1.3)*30*K,ey=t.y+Math.sin(a+sd*1.3)*24*K,va=Math.atan2(ey-sy,ex-sx);
  kS('slash_04',RED,sx,sy,130*K,L0,fly+.08,{ang:va+Math.PI/2,vx:(ex-sx)/fly,vy:(ey-sy)/fly,a:.95,core:.6,fin:.03,fout:.06});kS('trace_01',RED,sx,sy,170*K,L0+.02,fly+.06,{ang:va+Math.PI/2,sx:.8,vx:(ex-sx)/fly*.92,vy:(ey-sy)/fly*.92,a:.6,fout:.08})}
 const E=L0+fly;xBlade(t.x-Math.cos(a+.8)*70*K,t.y-Math.sin(a+.8)*56*K,a+.8,90*K,30*K,RED,E,{dir:1,span:2.1,T:.08});xBlade(t.x-Math.cos(a-.8)*70*K,t.y-Math.sin(a-.8)*56*K,a-.8,90*K,30*K,RED2,E+.05,{dir:-1,span:2.1,T:.08});
 kS('scorch_03',RED,t.x,t.y-10,230*K,E+.03,.35,{s0:70,core:.5});kS('flare_01','#ffffff',t.x,t.y-10,160*K,E+.03,.18,{s0:30});kEmit('flame_01',RED,t.x,t.y-10,10,E+.04,{v:220,life:.6,s:60*K,spread:Math.PI,a:.8});xHits(t.x,t.y,150*K,E+.04,RED);fdHit(t.x,t.y,150*K,E+.04,48*P,RED);
 kS('scorch_02','#2a0006',t.x,t.y,220*K,E,1.4,{ground:1,blend:'source-over',ang:a,sx:1.5,sy:.45,a:.55,fin:.1,fout:.6});motes(t.x,t.y,140*K,22,[RED,'#ffd0d6'],E,{T:1.1,v0:40,v1:120});fdEnd(()=>{fuShake(1);hitStopFx(40)},E+.04)};
// 3: 표적 위 일식 달이 이지러지며 핏빛 초승달 칼날로 떨어져 내림 → 땅을 세로로 갈라 붉은 불길이 갈라진 금을 따라 솟음
FD.sc3=()=>{const t=fdT(),K=FK,P=FP,H=230*K,mx=t.x,my=t.y-H;xMoon(mx,my,52*K,0,.78);
 kS('slash_02',RED,mx,my+10*K,190*K,.5,.32,{s0:120*K,a:.95,core:.6,fin:.08,fout:.05});
 const F0=.78,fall=.14;kS('slash_02',RED,mx,my+10*K,190*K,F0,fall+.08,{vy:(H-10*K)/fall,a:1,core:.7,fout:.06});kS('trace_01',RED,mx,my,260*K,F0,fall+.1,{vy:(H-10*K)/fall*.9,sx:2,a:.7,fout:.08});kS('trace_05','#ffffff',mx,my,200*K,F0,fall+.06,{vy:(H-10*K)/fall*.95,sx:.7,a:.7,fout:.05});
 const E=F0+fall;kS('scorch_03',RED,t.x,t.y-6,260*K,E,.4,{s0:80,core:.5});kS('flare_01','#ffffff',t.x,t.y-10,180*K,E,.2,{s0:40});kSpray(t.x,t.y-10,34,-Math.PI/2,1.4,560,'#ff4050',E,{life:.5,L:30,g:600});kRocks(t.x,t.y,10,340,E,{c1:'#6a3a40',c2:'#2a0a10'});xHits(t.x,t.y,180*K,E,RED,-Math.PI/2);fdHit(t.x,t.y,180*K,E,56*P,RED);
 kS('scorch_02','#1a0004',t.x,t.y,320*K,E,1.7,{ground:1,blend:'source-over',ang:0,sx:2.4,sy:.3,a:.7,fin:.05,fout:.6});for(let i=0;i<9;i++){const dx=(i-4)*30*K;kS(i%2?'muzzle_04':'muzzle_02',i%2?RED:'#ff5068',t.x+dx,t.y+rnd(-6,6),(70+rnd(0,40))*K,E+.04+Math.abs(i-4)*.035,.45,{anc:.95,a:.9,s0:20,fin:.05,fout:.25})}
 kS('smoke_08','#4a1018',t.x,t.y-30,240*K,E+.1,1.3,{blend:'source-over',a:.35,s1:340*K,vy:-35});motes(t.x,t.y,170*K,28,[RED,'#ffd0d6','#ff8090'],E,{T:1.3,v0:50,v1:140});fdEnd(()=>{fuShake(1);hitStopFx(44)},E)};

// ===== 이벤트 호라이즌 (레이즈 + 싱귤러) =====
// 1: 표적 자리에 블랙홀 소용돌이가 열려 적과 파편을 빨아들임 → 소용돌이를 가로질러 공간이 찢어짐 → 한 점으로 무너지며 보랏빛 폭발
FD.eh1=()=>{const t=fdT(),K=FK,P=FP,R=80*K;xVortex(t.x,t.y,R,0,1.15,[VIO,'#7a4aff',VIO2],{in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*3,n:46,dur:1,col:VIO,t:3});
 for(const d of [.15,.3,.45,.6,.75,.9])fdPull(t.x,t.y,R*3,.16,d);for(let i=0;i<4;i++){fdHit(t.x,t.y,R*1.4,.3+i*.18,8*P,VIO)}
 xTear(t.x,t.y,t.a+Math.PI/2+.3,R*2.2,.6,.5,VIO);xHits(t.x,t.y,R*1.6,.66,VIO);
 const E=1.1;kS('circle_05','#ffffff',t.x,t.y,R*1.2,E,.2,{s0:R*3,s1:R*.4,a:.7});kS('scorch_03',VIO,t.x,t.y,R*4,E+.12,.45,{s0:R,core:.4});kS('flare_01','#ffffff',t.x,t.y,R*3,E+.12,.25,{s0:R});kEmit('flame_02',VIO,t.x,t.y,12,E+.12,{v:300,life:.6,s:60*K,spread:Math.PI,a:.8});xHits(t.x,t.y,R*2,E+.12,VIO2);fdHit(t.x,t.y,R*2,E+.12,56*P,VIO2);
 kRocks(t.x,t.y,8,300,E+.12,{c1:'#4a3a6a',c2:'#1a1028'});kS('scorch_02','#0c0018',t.x,t.y,R*3.6,E+.12,1.4,{ground:1,blend:'source-over',sy:.5,a:.6,fin:.05,fout:.6});motes(t.x,t.y,R*1.8,28,[VIO,VIO2,'#6a3aff'],E+.12,{T:1.2,v0:40,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(42)},E+.12)};
// 2: 공간이 세로로 크게 찢어짐 → 찢어진 틈 안에서 블랙홀이 돌며 적을 틈으로 끌어들임 → 틈이 닫히는 순간 위아래로 보랏빛이 뿜어 나옴
FD.eh2=()=>{const t=fdT(),K=FK,P=FP,R=72*K;xTear(t.x,t.y,Math.PI/2,R*2.6,0,1.3,VIO);xVortex(t.x,t.y,R*.9,.25,1.05,['#9a6aff',VIO,VIO2],{rev:true,in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*3,n:40,dur:.85,delay:.3,col:VIO,t:3});
 for(const d of [.35,.5,.65,.8,.95])fdPull(t.x,t.y,R*3,.18,d);for(let i=0;i<4;i++)fdHit(t.x,t.y,R*1.4,.4+i*.18,8*P,VIO);
 const E=1.25;kS('trace_01','#ffffff',t.x,t.y,R*5,E,.25,{sx:2.4,a:.9,s0:R*6,s1:R*2});kS('flare_01','#ffffff',t.x,t.y,R*3,E,.2,{s0:R});kSpray(t.x,t.y,30,-Math.PI/2,.3,700,VIO2,E,{life:.35,L:44});kSpray(t.x,t.y,30,Math.PI/2,.3,700,VIO,E,{life:.35,L:44});
 kEmit('flame_02',VIO,t.x,t.y,10,E,{v:240,life:.6,s:56*K,spread:Math.PI,a:.8});xHits(t.x,t.y,R*2.2,E,VIO2);fdHit(t.x,t.y,R*2.2,E,58*P,VIO2);kS('scorch_02','#0c0018',t.x,t.y,R*3.6,E,1.4,{ground:1,blend:'source-over',ang:Math.PI/2,sx:.6,a:.6,fin:.05,fout:.6});motes(t.x,t.y,R*1.8,24,[VIO,VIO2],E,{T:1.1,v0:40,v1:120});fdEnd(()=>{fuShake(1);hitStopFx(42)},E)};
// 3: 표적 둘레에 작은 블랙홀 셋이 열려 각자 적을 모음 → 셋이 가운데로 빨려 들어 큰 블랙홀 하나가 됨 → 가로로 큰 균열이 그어지며 한 번에 무너짐
FD.eh3=()=>{const t=fdT(),K=FK,P=FP,R=140*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.85,y=t.y+Math.sin(an)*R*.65;xVortex(x,y,32*K,i*.08,.75,[VIO,VIO2],{in:true});kS('trace_01',VIO,(x+t.x)/2,(y+t.y)/2,R,.7+i*.03,.18,{ang:Math.atan2(t.y-y,t.x-x)+Math.PI/2,sx:.8,a:.7});fdPull(x,y,R*.6,.3,.25+i*.08);fdHit(x,y,R*.45,.35+i*.08,12*P,VIO)}
 xVortex(t.x,t.y,70*K,.75,1.2,['#9a6aff',VIO,VIO2],{in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*1.9,n:44,dur:.7,delay:.78,col:VIO,t:3});for(const d of [.8,.95,1.1,1.25])fdPull(t.x,t.y,R*1.8,.25,d);
 xTear(t.x,t.y,0,R*1.6,1.6,.45,VIO);const E=1.95;kS('flare_01','#ffffff',t.x,t.y,R*2,E,.25,{s0:R*.6});kS('scorch_03',VIO,t.x,t.y,R*2.6,E,.45,{s0:R*.6,core:.4});kEmit('flame_02',VIO,t.x,t.y,12,E,{v:300,life:.6,s:60*K,spread:Math.PI,a:.8});xHits(t.x,t.y,R*1.2,E,VIO2);fdHit(t.x,t.y,R,E,64*P,VIO2);
 kRocks(t.x,t.y,10,320,E,{c1:'#4a3a6a',c2:'#1a1028'});kS('scorch_02','#0c0018',t.x,t.y,R*2.6,E,1.4,{ground:1,blend:'source-over',sx:1.6,sy:.4,a:.6,fin:.05,fout:.6});motes(t.x,t.y,R,30,[VIO,VIO2,'#6a3aff'],E,{T:1.2,v0:40,v1:130});fdEnd(()=>{fuShake(1);hitStopFx(44)},E)};

// ===== 레이저 윈드 (렌드 + 크로스컷) =====
// 1: 표적 둘레로 칼바람 소용돌이가 일어 계속 벰(흰 칼날 질감이 겹겹이 돎) → 두 칼날이 X자로 가르며 바람이 사방으로 터짐
FD.rw1=()=>{const t=fdT(),K=FK,P=FP;xVortex(t.x,t.y-10,70*K,0,.95,[WND,WNDV,'#ffffff'],{core:false,sy:.6});kS('smoke_07','#c8ccd4',t.x,t.y-10,220*K,0,1,{blend:'source-over',a:.25,spin:4,s0:100*K,fin:.2,fout:.4});
 for(let i=0;i<8;i++){const d=.06+i*.09,an=rnd(0,TAU);xBlade(t.x,t.y-10,an,(70+i*7)*K,10*K,i%3===2?'#ff4050':WND,d,{dark:'#1a1830',dir:i%2?1:-1,span:1.8,T:.06,fo:.16})}
 for(let i=0;i<5;i++){xHits(t.x,t.y,120*K,.12+i*.16,'#ffffff');fdHit(t.x,t.y,120*K,.12+i*.16,8*P,'#ffffff')}
 const E=.95;xBlade(t.x-Math.cos(t.a+.8)*80*K,t.y-Math.sin(t.a+.8)*64*K,t.a+.8,100*K,28*K,WND,E,{dark:'#1a1830',dir:1,span:2.1,T:.07});xBlade(t.x-Math.cos(t.a-.8)*80*K,t.y-Math.sin(t.a-.8)*64*K,t.a-.8,100*K,28*K,'#ff4050',E+.06,{dark:'#1a1830',dir:-1,span:2.1,T:.07});
 kS('flare_01','#ffffff',t.x,t.y-10,170*K,E+.04,.2,{s0:40});xHits(t.x,t.y,150*K,E+.04,'#ffffff');fdHit(t.x,t.y,150*K,E+.04,44*P,'#ffffff');kEmit('smoke_03','#c8ccd4',t.x,t.y-10,10,E+.04,{v:380,life:.6,s:60*K,spread:Math.PI,blend:'source-over',a:.4});kSpray(t.x,t.y-10,30,0,Math.PI,620,'#ffffff',E+.04,{life:.3,L:38});fdEnd(()=>{fuShake(1);hitStopFx(38)},E+.04)};
// 2: 요원이 부채꼴로 칼바람 날 다섯 개를 날림 → 날들이 한 점(표적)으로 모여 박힘 → 박힌 자리에서 큰 X 베기와 바람 폭발
FD.rw2=()=>{const t=fdT(),K=FK,P=FP,a=t.a,fly=.26;
 for(let i=0;i<5;i++){const off=(i-2)*.34,sx=p.x+Math.cos(a+off)*50*K,sy=p.y+Math.sin(a+off)*40*K,ex=t.x,ey=t.y-10,va=Math.atan2(ey-sy,ex-sx),dl=.04+Math.abs(i-2)*.04;
  kS('slash_04',i%2?WNDV:WND,sx,sy,110*K,dl,fly+.06,{ang:va+Math.PI/2,vx:(ex-sx)/fly,vy:(ey-sy)/fly,a:.95,core:.7,fin:.03,fout:.05});kS('trace_01',WND,sx,sy,150*K,dl+.02,fly+.04,{ang:va+Math.PI/2,sx:.6,vx:(ex-sx)/fly*.9,vy:(ey-sy)/fly*.9,a:.5,fout:.06})}
 xHits(t.x,t.y,90*K,.34,'#ffffff');fdHit(t.x,t.y,100*K,.34,14*P,'#ffffff');const E=.42;
 xBlade(t.x-Math.cos(a+.8)*90*K,t.y-Math.sin(a+.8)*72*K,a+.8,115*K,32*K,WND,E,{dark:'#1a1830',dir:1,span:2.1,T:.07});xBlade(t.x-Math.cos(a-.8)*90*K,t.y-Math.sin(a-.8)*72*K,a-.8,115*K,32*K,'#ff4050',E+.06,{dark:'#1a1830',dir:-1,span:2.1,T:.07});
 kS('flare_01','#ffffff',t.x,t.y-8,190*K,E+.05,.2,{s0:40,a:.8});kS('scorch_01','#ffffff',t.x,t.y-8,200*K,E+.05,.3,{s0:60,core:.5,a:.7});xHits(t.x,t.y,150*K,E+.05,'#ffffff');fdHit(t.x,t.y,150*K,E+.05,50*P,'#ffffff');kEmit('smoke_03','#c8ccd4',t.x,t.y-10,12,E+.05,{v:420,life:.6,s:60*K,spread:Math.PI,blend:'source-over',a:.45});kSpray(t.x,t.y-10,30,0,TAU,640,'#ffffff',E+.05,{life:.32,L:36});fdEnd(()=>{fuShake(1);hitStopFx(40)},E+.05)};
// 3: 표적 자리에 칼바람 회오리가 솟아오름(층층이 도는 칼날 질감과 연기 기둥) → 회오리가 터지며 칼날이 사방으로 날아감
FD.rw3=()=>{const t=fdT(),K=FK,P=FP;
 for(let i=0;i<6;i++){const h=i*32*K,s=(110+i*26)*K;kS('twirl_01',i%2?WNDV:WND,t.x,t.y-h,s,i*.05,1,{spin:(i%2?9:-9),sy:.32,a:.85,fin:.15,fout:.25,s0:s*.5,vy:-20});kS('smoke_07','#b8bcc8',t.x,t.y-h,s*.9,i*.05,1,{blend:'source-over',spin:(i%2?-3:3),sy:.4,a:.22,fin:.2,fout:.3})}
 kS('trace_04',WND,t.x,t.y-90*K,300*K,.05,.95,{sx:3,a:.35,fin:.2,fout:.3});add({k:'fdSuck',x:t.x,y:t.y,R:200*K,n:36,dur:.8,col:WNDV,t:3});for(const d of [.15,.35,.55])fdPull(t.x,t.y,210*K,.18,d);
 for(let i=0;i<5;i++){xHits(t.x,t.y,110*K,.15+i*.15,'#ffffff');fdHit(t.x,t.y,110*K,.15+i*.15,8*P,'#ffffff')}
 const E=.95,cy=t.y-70*K;for(let i=0;i<6;i++){const an=i/6*TAU+rnd(-.35,.35),v=rnd(480,640),dl=E+rnd(0,.08),o=rnd(10,40)*K;kS('slash_04',i%2?WNDV:WND,t.x+Math.cos(an)*o,cy+Math.sin(an)*o*SQ,rnd(70,110)*K,dl,.3,{ang:an+Math.PI/2,vx:Math.cos(an)*v,vy:Math.sin(an)*v*SQ,a:.9,core:.6,fin:.03,fout:.14})}
 kS('flare_01','#ffffff',t.x,cy,180*K,E,.2,{s0:40,a:.7});kEmit('smoke_03','#c8ccd4',t.x,cy,12,E,{v:420,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.4});xHits(t.x,t.y,190*K,E+.08,'#ffffff');fdHit(t.x,t.y,190*K,E+.08,46*P,'#ffffff');fdEnd(()=>{fuShake(1);hitStopFx(38)},E)};
window.__fd3=FD;
try{window.__kTint=kTint}catch(_){}
