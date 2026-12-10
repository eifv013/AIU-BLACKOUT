/* ===== 2026-12-11 새 융합 연출 시안 3종 x 3안 (실험실 전용, TEST에는 넣지 않음) =====
   2차: 재료 스킬 연출을 그대로 가져다 쓰지 않고 융합마다 새로 그림.
   새 그림 부품: 핏빛 달(fdMoon), 초승달 칼날(fdCres), 강착 원반 블랙홀(fdDisk), 빨려 드는 파편(fdSuck), 공간 균열(fdTear)
   선 테두리, 원형 외곽선, 화면 어둡게 없음. 면과 빛, 입자로만 그림 */
const FD={};
const fdT=()=>{const e=sgNear(340,1)[0];return e?{x:e.x,y:e.y,a:Math.atan2(e.y-p.y,e.x-p.x),e}:sgAim()};
const fdPull=(x,y,R,k,dl)=>add({k:'kLater',dur:.05,delay:dl,fn:()=>{for(const e of live()){if(Math.hypot(e.x-x,e.y-y)>R+(e.r||0))continue;const f=k*(e.type==='boss'?.1:e.elite?.55:1);e.x+=(x-e.x)*f;e.y+=(y-e.y)*f}},t:3});
const fdHit=(x,y,R,dl,dmg,col)=>{const pw=window.__sgPow||1;add({k:'kLater',dur:.05,delay:dl,fn:()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R+(e.r||0))damage(e,dmg*pw,col)},t:3})};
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
 const al=1-fo,pt=i=>{const s=-1+2*i/N;return {s,x:o.x+ca*L*s,y:o.y+sa*L*s*SQ,w:W*Math.pow(Math.max(0,1-s*s),.75)*J(s)}};c.save();c.globalCompositeOperation='lighter';soft(c,o.col,o.x,o.y,L*.9,.22*al);
 for(let i=0;i<=N;i++){const q2=pt(i);if(q2.w<=1.5)continue;soft(c,o.col,q2.x,q2.y,q2.w*2.3,.5*al);soft(c,'#ffffff',q2.x,q2.y,q2.w*1.35,.14*al*(1-sh))}
 c.globalCompositeOperation='source-over';for(let i=0;i<=N;i++){const q2=pt(i);if(q2.w<=1.5)continue;soft(c,'#05000a',q2.x,q2.y,q2.w*1.35,.95*al*(1-sh))}
 if(sh>0){c.globalCompositeOperation='lighter';soft(c,'#ffffff',o.x,o.y,L*(.4+.4*fo),.35*(1-fo));soft(c,o.col,o.x,o.y,L*(.8+fo),.35*(1-fo))}c.restore();c.globalAlpha=1;
 if(op>.5&&sh<=0&&Math.random()<.7){const q2=pt(1+(Math.random()*(N-1)|0)),sd=Math.random()<.5?1:-1;part({kind:'mote',x:q2.x-sa*q2.w*sd,y:q2.y+ca*q2.w*SQ*sd,vx:-sa*sd*40,vy:ca*sd*30-30,life:rnd(.3,.6),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1.2,2.4),drag:1})}
 if(sh>0&&!o.fl){o.fl=1;for(let i=0;i<28;i++){const s=rnd(-1,1),v=rnd(260,640),d=o.ang+Math.PI/2*(Math.random()<.5?1:-1)+rnd(-.35,.35);part({kind:'spark',x:o.x+ca*L*s,y:o.y+sa*L*s*SQ,vx:Math.cos(d)*v,vy:Math.sin(d)*v,life:rnd(.2,.45),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1,2.1),drag:2.4})}}};

const RED='#ff2038',RED2='#ff5068',VIO='#b48cff',VIO2='#e6d6ff',WND='#e8ecff',WNDV='#c6b2ff';
// ---- 질감 그림으로 쌓는 부품(통과한 연출과 같은 수준의 질감 사용) ----
// 칼날: 어두운 밑 칼자국 + 색 칼자국 + 흰 심 + 질감 초승달(slash_02)
const xBlade=(x,y,a,R,th,col,dl,o={})=>{const dir=o.dir||1,sp=o.span||2;kSlashA(x,y,a,R*1.05,th*1.9,sp,dir,o.dark||'#3a0008',dl,{T:o.T||.12,fo:(o.fo||.26)+.06,sy:o.sy??.86});kSlashA(x,y,a,R,th,sp,dir,col,dl,{T:o.T||.12,fo:o.fo||.26,sy:o.sy??.86});if(!o.nocore)kSlashA(x,y,a,R*.97,th*.22,sp*.85,dir,'#ffffff',dl+.02,{T:o.T||.12,fo:(o.fo||.26)*.7,sy:o.sy??.86});
 if(!o.notex)kS('slash_02',col,x+Math.cos(a)*R*.35,y+Math.sin(a)*R*.3,R*2.1,dl+.03,.32,{ang:a-Math.PI/2,sy:.7,s0:R*1.5,fin:.04,fout:.24,a:.6})};
// 맞은 적마다 터짐(질감 섬광 + 불티)
const xHits=(x,y,R,dl,col,dir)=>{live().filter(e=>Math.hypot(e.x-x,e.y-y)<R+(e.r||0)).slice(0,10).forEach((e,i)=>{const d=dl+i*.012;kS('scorch_01',col,e.x,e.y-12,56,d,.2,{s0:20,ang:rnd(0,TAU),a:.55});kSpray(e.x,e.y-12,6,dir??rnd(0,TAU),dir==null?Math.PI:.7,420,col,d,{life:.22,L:24})})};
// 핏빛 일식 달: 검붉은 원판, 둘레에 붉은 불꽃 질감이 돌며 일렁임
const xMoon=(x,y,R,dl,dur)=>{add({k:'fdMoon',x,y:y+R*.2,H:R*.2,R:R*1.15,T:.3,B:dur-.25,dur:dur+.1,delay:dl,t:3});return;kS('circle_05','#ff1030',x,y,R*5,dl,dur,{s0:R*2,a:.45,fin:.3,fout:.4});kS('flare_01','#ff2038',x,y,R*6,dl,dur,{s0:R*3,a:.6,fin:.3,fout:.35});
 for(let i=0;i<5;i++)kS(i%2?'flame_02':'flame_04',i%2?'#ff2038':'#ff5068',x,y,R*2.7,dl+i*.04,dur,{ang:i*1.26,spin:(i%2?1.6:-1.3),a:.75,fin:.25,fout:.35,s0:R*2.2});
 kS('circle_05','#120004',x,y,R*1.85,dl,dur,{blend:'source-over',a:.97,fin:.2,fout:.3});kS('smoke_08','#3a0010',x,y,R*1.6,dl,dur,{blend:'source-over',a:.6,spin:.6,fin:.2,fout:.3});kS('flare_01','#ffd0d6',x-R*.62,y-R*.5,R*1.3,dl+.1,dur-.1,{a:.65,fin:.2,fout:.3});
 kEmit('flame_01','#ff2038',x,y,8,dl+.15,{v:30,life:dur*.8,s:R*.9,stag:dur*.5,spread:Math.PI,g0:.5,g1:1.3,a:.5})};
// 소용돌이(블랙홀, 칼바람): twirl 질감 여러 겹을 서로 다른 속도로 돌림. 가운데는 검게
// 검은 핵: 가장자리만 부드러운 칠흑 원판(눌린 타원). 커졌다가 C초에 한 점으로 줄며 사라짐
R.fdCore=(c,o,q,age)=>{const fi=ease(age/.25),co=age>o.C?clamp((age-o.C)/.2,0,1):0,k=fi*(1-co);if(k<=0)return;const R=o.R*(.4+.6*fi)*(1-.85*co),x=o.x,y=o.y;c.save();c.translate(x,y);c.scale(1,o.sy||.62);c.globalCompositeOperation='source-over';c.globalAlpha=k;
 const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#000000');g.addColorStop(.72,'#000000');g.addColorStop(.88,'rgba(8,0,18,.85)');g.addColorStop(1,'rgba(8,0,18,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();c.restore();c.globalAlpha=1};
const xVortex=(x,y,R,dl,dur,cols,o={})=>{const sy=o.sy??.48,nc=o.core===false,tw=(i,n)=>{if(nc&&i%2)return;const s=R*(1.2+i*.12);kS('twirl_01',cols[i%cols.length],x,y,s,dl+i*.012,dur,{spin:(o.rev?-1:1)*(9.5-i*.35)*(i%3===2?1.3:1),ang:i*.61+rnd(0,.4),sy,a:(nc?.55:.85)-i*.03,fin:.15,fout:.3,s0:s*(o.in?1.6:.6),s1:s*(o.in?.8:1)})};
 if(o.core!==false){kS('circle_05',cols[0],x,y,R*3,dl,dur,{sy:sy*1.4,a:.5,fin:.2,fout:.3,s0:R*1.6});kS('circle_05',cols[2]||cols[0],x,y,R*1.75,dl+.04,dur-.04,{sy:sy*1.35,a:.7,fin:.15,fout:.25,s0:R*.8})}
 for(let i=0;i<9;i++)tw(i);
 if(o.core!==false)add({k:'fdCore',x,y,R:R*.6,sy:sy*1.35,C:dur-.25,dur,delay:dl+.04,t:3});
 for(let i=9;i<16;i++)tw(i);
 kEmit('flame_02',cols[0],x,y,10,dl,{v:-R*1.6,life:dur*.7,s:R*.7,stag:dur*.5,spread:Math.PI,a:.35,fy:sy});
 if(o.core!==false)kS('flare_01',cols[2]||'#ffffff',x,y+R*.05,R*3,dl+.1,dur-.15,{sy:.14,a:.75,fin:.2,fout:.25})};

// 공간 균열: 길게 늘인 빛줄기 질감 + 검은 연기 틈 + 보랏빛 불꽃이 가장자리에서 넘실
const xTear=(x,y,ang,L,dl,dur,col)=>{const k=L/120;add({k:'fdTear',x,y,ang,L:L*.95,W:8*k+4,T:.16,S:Math.max(.2,dur-.12),dur:dur+.5,delay:dl,col,t:3});
 for(let i=0;i<8;i++){const s=rnd(-.85,.85),sd=i%2?1:-1,px=x+Math.cos(ang)*L*s*.9-Math.sin(ang)*sd*14*k,py=y+Math.sin(ang)*L*s*.75+Math.cos(ang)*sd*11*k;kS('flame_02',col,px,py,44*k+26,dl+.08+i*.04,dur*.85,{ang:rnd(0,TAU),spin:rnd(-2,2),a:.6,fin:.1,fout:.3,vy:-24})}
 for(let i=0;i<4;i++){const s=rnd(-.7,.7);kS('spark_02',i%2?'#ffffff':col,x+Math.cos(ang)*L*s*.9,y+Math.sin(ang)*L*s*.75,70*k+30,dl+.12+i*.1,.16,{ang:rnd(0,TAU),a:.8})}};

// ---- 4차: 각성기급 타격 부품(크게, 겹겹이, 세 박자: 예고 → 본타 → 여파) ----
// 큰 타격: 흰 섬광 → 색 폭발 질감 → 위로 솟는 불기둥 → 땅을 훑는 먼지 → 파편, 불티, 그을음, 남는 연기
const xImpact=(x,y,S,col,dl,o={})=>{kS('flare_01','#ffffff',x,y-10,S*1.1,dl,.1,{s0:S*.4,a:.6});
 kS('scorch_03',col,x,y-12,S*2,dl,.4,{s0:S*.5,core:.2,ang:rnd(0,TAU),a:.8});kS('scorch_01',o.c2||col,x,y-12,S*1.6,dl+.03,.34,{s0:S*.4,ang:rnd(0,TAU),a:.6});
 for(let i=0;i<(o.spikes??5);i++){const sx=x+rnd(-.4,.4)*S;kS('flame_01',i%2?col:(o.c2||col),sx,y,S*rnd(1,1.5),dl+i*.025,.5,{anc:.92,sx:.55,ang:rnd(-.25,.25),s0:S*.3,a:.85,fin:.03,fout:.3,vy:-60})}kS('muzzle_01',col,x,y,S*1.3,dl,.22,{anc:.95,s0:S*.4,a:.7,fout:.15});
 kS('smoke_07','#3a3240',x,y,S*2.6,dl+.02,.7,{ground:1,blend:'source-over',sy:.4,s0:S*.6,a:.35,fout:.5,ease:3});kS('smoke_08','#2a2430',x,y-30,S*1.6,dl+.15,1.3,{blend:'source-over',s0:S*.8,a:.25,vy:-40,fin:.2,fout:.9});
 kSpray(x,y-10,34,o.dir??-Math.PI/2,o.spread??Math.PI,S*6,col,dl,{life:.45,L:34,g:500});kSpray(x,y-10,10,o.dir??-Math.PI/2,o.spread??Math.PI,S*7,'#ffffff',dl,{life:.22,L:40});kRocks(x,y,12,S*3.4,dl,{c1:o.r1||'#5a4a50',c2:o.r2||'#1a1018'});
 kS('scorch_02',o.dark||'#120008',x,y,S*3,dl+.02,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.5,a:.7,fin:.04,fout:.9});motes(x,y,S*1.4,30,[col,o.c2||col,'#ffffff'],dl,{T:1.4,v0:60,v1:170,sw:6});
 fdEnd(()=>{fuShake(1);hitStopFx(o.stop||46)},dl)};
// 칼날 폭풍: 범위 안에 여러 각도의 칼자국이 짧은 간격으로 쏟아짐
const xStorm=(x,y,R,n,cols,dl,dur,o={})=>{for(let i=0;i<n;i++){const d=dl+dur*i/n,a=rnd(0,TAU),r=rnd(.2,.9)*R,cx=x+Math.cos(a)*r*.6,cy=y+Math.sin(a)*r*.45,an=rnd(0,TAU);xBlade(cx,cy,an,rnd(.45,.8)*R,rnd(10,18)*(o.k||1),cols[i%cols.length],d,{dir:i%2?1:-1,span:rnd(1.6,2.3),T:.05,fo:.16,dark:o.dark,nocore:i%3!==0,notex:true})}};

// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 1: 하늘이 붉어지며 표적 위로 거대한 핏빛 일식 달이 떠오름 → 달에서 핏빛 칼자국이 비처럼 쏟아져 표적 둘레를 난도질 → 두 초승달이 X로 내리꽂히며 핏빛 폭발, 땅이 갈라져 불길
FD.sc1=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=t.x,my=t.y-230*K;xMoon(mx,my,44*K,0,1.6);
 for(let i=0;i<5;i++)kS('trace_05',RED,mx+rnd(-60,60)*K,(my+t.y)/2,320*K,.3+i*.06,.22,{sx:1.4,a:.55,fin:.04,fout:.14});
 xStorm(t.x,t.y,190*K,16,[RED,RED2,'#ff8090'],.35,.6,{k:K,dark:'#3a0008'});for(let i=0;i<6;i++){fdHit(t.x,t.y,170*K,.4+i*.1,9*P,RED);}
 const E=1.05;xBlade(t.x-70*K,t.y-60*K,Math.PI*.2,190*K,40*K,RED,E,{dir:1,span:2.4,T:.08});xBlade(t.x+70*K,t.y-60*K,Math.PI*.8,190*K,36*K,RED2,E+.06,{dir:-1,span:2.4,T:.08});
 kS('flare_01','#ffffff',mx,my,220*K,E,.2,{s0:60});kEmit('flame_01',RED,mx,my,14,E,{v:340,life:.8,s:80*K,spread:Math.PI,g:400,a:.85});
 xImpact(t.x,t.y,110*K,RED,E+.1,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',stop:52});fdHit(t.x,t.y,220*K,E+.1,60*P,RED);xHits(t.x,t.y,220*K,E+.1,RED);
 for(let i=0;i<10;i++){const a=i/10*TAU+rnd(-.2,.2),r=rnd(60,200)*K;kS('flame_01',i%2?RED:RED2,t.x+Math.cos(a)*r,t.y+Math.sin(a)*r*.5,(80+rnd(0,60))*K,E+.2+r/K/1000,.7,{anc:.92,sx:.6,a:.8,fin:.05,fout:.35,vy:-50});kSpray(t.x+Math.cos(a)*r,t.y+Math.sin(a)*r*.5,3,-Math.PI/2,.4,300,'#ff6070',E+.2+r/K/1000,{life:.4,L:20})}
 kS('scorch_02','#1a0004',t.x,t.y,420*K,E+.1,2.2,{ground:1,blend:'source-over',ang:.3,sx:2,sy:.35,a:.65,fin:.04,fout:.9})};
// 2: 요원 발밑에서 핏빛 달빛이 터져 오르고 낫 같은 칼자국이 요원 둘레를 사납게 휘몰아침 → 붉은 초승달 둘이 지면을 가르며 날아가 표적에서 X로 교차 → 핏빛 폭발과 기둥
FD.sc2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,dir=Math.cos(a)>=0?1:-1;kS('scorch_03',RED,p.x,p.y-10,200*K,0,.35,{s0:60,a:.6});
 for(let r=0;r<3;r++){const d=r*.15,mid=a+(r-1)*.55;xBlade(p.x,p.y-20,mid,(130+r*16)*K,(30-r*3)*K,r%2?RED2:RED,d,{dir:r%2?-dir:dir,span:1.7,T:.06,fo:.2})}
 for(let i=0;i<3;i++){fdHit(p.x,p.y,170*K,.06+i*.14,12*P,RED);}kSpray(p.x,p.y-20,24,a,1.2,560,'#ff4050',.1,{life:.3,L:30});
 const L0=.5,fly=.24;for(const sd of [-1,1]){const sx=p.x+Math.cos(a+sd*.7)*100*K,sy=p.y+Math.sin(a+sd*.7)*80*K,ex=t.x+Math.cos(a+sd*1.2)*20*K,ey=t.y+Math.sin(a+sd*1.2)*16*K,va=Math.atan2(ey-sy,ex-sx);
  for(let k=0;k<3;k++)kS('slash_04',k?RED2:RED,sx,sy,(150-k*20)*K,L0+k*.03,fly+.06,{ang:va+Math.PI/2,vx:(ex-sx)/fly,vy:(ey-sy)/fly,a:.95-k*.25,core:k?0:.7,fin:.02,fout:.06});kS('trace_01',RED,sx,sy,220*K,L0+.02,fly+.06,{ang:va+Math.PI/2,sx:1.2,vx:(ex-sx)/fly*.9,vy:(ey-sy)/fly*.9,a:.7,fout:.08});
  for(let k=0;k<5;k++){const u=k/5;kS('scorch_02','#1a0004',sx+(ex-sx)*u,sy+(ey-sy)*u,90*K,L0+fly*u,1.4,{ground:1,blend:'source-over',ang:va,sx:1.8,sy:.4,a:.5,fin:.04,fout:.8})}}
 const E=L0+fly;xBlade(t.x-Math.cos(a+.8)*90*K,t.y-Math.sin(a+.8)*72*K,a+.8,120*K,40*K,RED,E,{dir:1,span:2.2,T:.06});xBlade(t.x-Math.cos(a-.8)*90*K,t.y-Math.sin(a-.8)*72*K,a-.8,120*K,40*K,RED2,E+.05,{dir:-1,span:2.2,T:.06});
 xImpact(t.x,t.y,120*K,RED,E+.06,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:7,stop:52});fdHit(t.x,t.y,200*K,E+.06,60*P,RED);xHits(t.x,t.y,200*K,E+.06,RED);};
// 3: 표적 위에 거대한 핏빛 일식 달이 떠올라 붉게 끓음 → 달이 이지러지며 초승달 칼날로 바뀌어 낙하 → 땅을 세로로 깊게 갈라 갈라진 금을 따라 핏빛 불길이 줄지어 솟음
FD.sc3=()=>{const t=fdT(),K=FK*1.25,P=FP,H=260*K,mx=t.x,my=t.y-H;xMoon(mx,my,48*K,0,.95);
 kS('slash_02',RED,mx,my+14*K,260*K,.6,.35,{s0:160*K,a:1,core:.7,fin:.08,fout:.06});kS('slash_02','#ffffff',mx,my+14*K,230*K,.66,.28,{s0:150*K,a:.7,fin:.05,fout:.06});
 const F0=.95,fall=.13;kS('slash_02',RED,mx,my+14*K,260*K,F0,fall+.06,{vy:(H-20*K)/fall,a:1,core:.8,fout:.05});kS('trace_01',RED,mx,my,380*K,F0,fall+.08,{vy:(H-20*K)/fall*.9,sx:2.6,a:.8,fout:.08});kS('trace_05','#ffffff',mx,my,300*K,F0,fall+.05,{vy:(H-20*K)/fall*.95,sx:.9,a:.8,fout:.05});
 const E=F0+fall;xImpact(t.x,t.y,130*K,RED,E,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:6,stop:56});fdHit(t.x,t.y,220*K,E,70*P,RED);xHits(t.x,t.y,220*K,E,RED,-Math.PI/2);
 kS('scorch_02','#120004',t.x,t.y,520*K,E,2.2,{ground:1,blend:'source-over',ang:0,sx:3,sy:.22,a:.8,fin:.03,fout:.9});
 for(let i=0;i<14;i++){const dx=(i-6.5)*30*K,d=E+.05+Math.abs(i-6.5)*.035;kS('flame_01',i%2?RED:RED2,t.x+dx,t.y+rnd(-6,6),(110+rnd(0,70))*K,d,.65,{anc:.92,sx:.55,a:.9,s0:30,fin:.04,fout:.35,vy:-50});kS('flame_02',RED,t.x+dx,t.y-30*K,80*K,d+.06,.7,{anc:.9,a:.5,vy:-70,fin:.1,fout:.4,ang:rnd(-.3,.3)});kSpray(t.x+dx,t.y,3,-Math.PI/2,.35,360,'#ff6070',d,{life:.4,L:22});if(i%3===0)fdHit(t.x+dx,t.y,60*K,d,8*P,RED)}};

// ===== 이벤트 호라이즌 (레이즈 + 싱귤러) =====
// 1: 표적 자리 허공에 거대한 블랙홀이 열려 둘레 적과 파편, 빛을 소용돌이로 빨아들임 → 소용돌이를 가로질러 공간이 크게 찢어짐 → 한 점으로 짓눌렸다가 보랏빛 대폭발
FD.eh1=()=>{const t=fdT(),K=FK*1.25,P=FP,R=90*K;xVortex(t.x,t.y,R,0,1.25,[VIO,'#7a4aff',VIO2],{in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*3.4,n:70,dur:1.1,col:VIO,t:3});
 kEmit('smoke_07','#2a1840',t.x,t.y,10,0,{v:-R*2.4,life:1,s:R,stag:.6,spread:Math.PI,blend:'source-over',a:.45,fy:.5});for(const d of [.12,.26,.4,.54,.68,.82,.96])fdPull(t.x,t.y,R*3.3,.17,d);for(let i=0;i<5;i++){fdHit(t.x,t.y,R*1.6,.25+i*.17,8*P,VIO);}
 xTear(t.x,t.y,t.a+Math.PI/2+.3,R*2.8,.55,.6,VIO);xTear(t.x,t.y,t.a+Math.PI/2-.9,R*2,.68,.48,'#9a6aff');
 const E=1.22;kS('circle_05','#000000',t.x,t.y,R*1.4,E-.1,.14,{blend:'source-over',s0:R*2.4,s1:R*.2,a:.95});xImpact(t.x,t.y,R*1.4,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:4,stop:56});
 kEmit('flame_02',VIO,t.x,t.y,16,E,{v:420,life:.7,s:80*K,spread:Math.PI,a:.85});fdHit(t.x,t.y,R*2.4,E,66*P,VIO2);xHits(t.x,t.y,R*2.4,E,VIO2)};
// 2: 공간이 세로로 거대하게 찢어져 벌어짐(틈 속은 칠흑, 가장자리는 보랏빛 불꽃) → 틈 안에서 블랙홀이 돌며 적을 틈으로 끌어들임 → 틈이 쾅 닫히는 순간 위아래로 보랏빛이 뿜어 나오며 폭발
FD.eh2=()=>{const t=fdT(),K=FK*1.25,P=FP,R=80*K;xTear(t.x,t.y,Math.PI/2,R*2.3,0,1.35,VIO);xTear(t.x,t.y,Math.PI/2+.14,R*1.7,.08,1.25,'#9a6aff');
 xVortex(t.x,t.y,R,.3,1.05,['#9a6aff',VIO,VIO2],{rev:true,in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*3.4,n:60,dur:.9,delay:.3,col:VIO,t:3});
 for(const d of [.35,.5,.65,.8,.95,1.1])fdPull(t.x,t.y,R*3.3,.18,d);for(let i=0;i<5;i++){fdHit(t.x,t.y,R*1.6,.4+i*.17,8*P,VIO);}
 const E=1.35;kS('trace_01','#ffffff',t.x,t.y,R*7,E,.28,{sx:3,a:.95,s0:R*8,s1:R*2});kS('trace_01',VIO,t.x,t.y,R*8,E,.4,{sx:5,a:.7,s0:R*9,s1:R*3});kSpray(t.x,t.y,40,-Math.PI/2,.28,820,VIO2,E,{life:.4,L:50});kSpray(t.x,t.y,40,Math.PI/2,.28,820,VIO,E,{life:.4,L:50});
 xImpact(t.x,t.y,R*1.3,VIO,E+.04,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:3,stop:56});kEmit('flame_02',VIO,t.x,t.y,14,E,{v:380,life:.7,s:76*K,spread:Math.PI,a:.85});fdHit(t.x,t.y,R*2.4,E+.04,66*P,VIO2);xHits(t.x,t.y,R*2.4,E+.04,VIO2)};
// 3: 표적 둘레에 블랙홀 셋이 동시에 열려 적을 셋으로 갈라 모음 → 셋이 빛줄기를 끌며 가운데로 빨려 들어 거대한 블랙홀 하나로 합쳐짐 → 가로로 거대한 균열이 그어지며 한 번에 붕괴
FD.eh3=()=>{const t=fdT(),K=FK*1.25,P=FP,R=150*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.85,y=t.y+Math.sin(an)*R*.65;xVortex(x,y,40*K,i*.06,.8,[VIO,VIO2],{in:true});add({k:'fdSuck',x,y,R:R*.7,n:20,dur:.7,col:VIO,t:3});for(let k=0;k<3;k++)kS('trace_01',k?VIO:'#ffffff',(x+t.x)/2,(y+t.y)/2,R*1.3,.72+i*.03+k*.02,.2,{ang:Math.atan2(t.y-y,t.x-x)+Math.PI/2,sx:1.2-k*.3,a:.8});fdPull(x,y,R*.7,.3,.22+i*.06);fdHit(x,y,R*.5,.32+i*.06,12*P,VIO);}
 xVortex(t.x,t.y,92*K,.78,1.35,['#9a6aff',VIO,VIO2],{in:true});add({k:'fdSuck',x:t.x,y:t.y,R:R*2.2,n:60,dur:.8,delay:.8,col:VIO,t:3});for(const d of [.82,.96,1.1,1.24,1.38])fdPull(t.x,t.y,R*2,.25,d);for(let i=0;i<3;i++){fdHit(t.x,t.y,R*.9,.9+i*.2,10*P,VIO);}
 xTear(t.x,t.y,0,R*2,1.7,.5,VIO);xTear(t.x,t.y,.12,R*1.5,1.76,.44,'#9a6aff');const E=2.1;xImpact(t.x,t.y,R*.95,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:5,stop:60});
 kEmit('flame_02',VIO,t.x,t.y,16,E,{v:440,life:.7,s:80*K,spread:Math.PI,a:.85});fdHit(t.x,t.y,R*1.6,E,74*P,VIO2);xHits(t.x,t.y,R*1.6,E,VIO2);kS('scorch_02','#0c0018',t.x,t.y,R*4,E,2,{ground:1,blend:'source-over',sx:2,sy:.35,a:.7,fin:.04,fout:.9})};

// ===== 레이저 윈드 (렌드 + 크로스컷) =====
// 1: 표적 둘레로 칼바람이 몰아쳐 흰 칼자국이 수십 번 쏟아짐(먼지와 잔바람이 휘돎) → 마지막에 거대한 X 베기가 표적을 가르며 바람이 사방으로 터져 나감
FD.rw1=()=>{const t=fdT(),K=FK*1.25,P=FP;xVortex(t.x,t.y-10,80*K,0,1.05,[WNDV,WND],{core:false,sy:.4});kEmit('smoke_07','#b8bcc8',t.x,t.y,12,0,{v:-160,life:.9,s:90*K,stag:.5,spread:Math.PI,blend:'source-over',a:.35,fy:.5});
 xStorm(t.x,t.y-10,170*K,18,[WNDV,WND,'#ff4050'],.05,.85,{k:K,dark:'#1a1830'});for(let i=0;i<7;i++){fdHit(t.x,t.y,150*K,.08+i*.12,7*P,'#ffffff');}
 const E=1;xBlade(t.x-Math.cos(t.a+.8)*110*K,t.y-Math.sin(t.a+.8)*88*K,t.a+.8,140*K,42*K,WND,E,{dark:'#1a1830',dir:1,span:2.3,T:.06});xBlade(t.x-Math.cos(t.a-.8)*110*K,t.y-Math.sin(t.a-.8)*88*K,t.a-.8,140*K,42*K,'#ff4050',E+.06,{dark:'#1a1830',dir:-1,span:2.3,T:.06});
 xImpact(t.x,t.y,110*K,'#e8ecff',E+.08,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.08,{v:520,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.45});fdHit(t.x,t.y,200*K,E+.08,54*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 2: 요원이 칼을 휘둘러 칼바람 날 일곱 개를 부채꼴로 날림(지나간 자리마다 땅이 패임) → 날들이 표적 한 점으로 모여 박힘 → 박힌 자리에서 거대한 X 베기와 바람 폭발
FD.rw2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,fly=.26;kS('smoke_07','#b8bcc8',p.x,p.y,200*K,0,.6,{ground:1,blend:'source-over',sy:.5,s0:60*K,a:.4,fout:.4});
 for(let i=0;i<7;i++){const off=(i-3)*.3,sx=p.x+Math.cos(a+off)*60*K,sy=p.y+Math.sin(a+off)*48*K,ex=t.x,ey=t.y-10,va=Math.atan2(ey-sy,ex-sx),dl=.04+Math.abs(i-3)*.035;
  for(let k=0;k<2;k++)kS('slash_04',k?WNDV:WND,sx,sy,(140-k*24)*K,dl+k*.02,fly+.06,{ang:va+Math.PI/2,vx:(ex-sx)/fly,vy:(ey-sy)/fly,a:.95-k*.3,core:k?0:.7,fin:.02,fout:.05});kS('trace_01',WND,sx,sy,180*K,dl+.02,fly+.04,{ang:va+Math.PI/2,sx:.8,vx:(ex-sx)/fly*.9,vy:(ey-sy)/fly*.9,a:.55,fout:.06});
  for(let k=1;k<4;k++){const u=k/4;kS('scorch_02','#101018',sx+(ex-sx)*u,sy+(ey-sy)*u,60*K,dl+fly*u,1.2,{ground:1,blend:'source-over',ang:va,sx:2,sy:.35,a:.4,fin:.04,fout:.8})}}
 for(let i=0;i<3;i++){fdHit(t.x,t.y,110*K,.3+i*.03,10*P,'#ffffff');}const E=.42;
 xBlade(t.x-Math.cos(a+.8)*110*K,t.y-Math.sin(a+.8)*88*K,a+.8,140*K,44*K,WND,E,{dark:'#1a1830',dir:1,span:2.3,T:.06});xBlade(t.x-Math.cos(a-.8)*110*K,t.y-Math.sin(a-.8)*88*K,a-.8,140*K,44*K,'#ff4050',E+.06,{dark:'#1a1830',dir:-1,span:2.3,T:.06});
 xImpact(t.x,t.y,115*K,'#e8ecff',E+.08,{c2:WNDV,dark:'#101018',spikes:0,stop:52,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.08,{v:540,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.45});xStorm(t.x,t.y,150*K,10,[WND,WNDV],E+.12,.3,{k:K,dark:'#1a1830'});fdHit(t.x,t.y,200*K,E+.08,58*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 3: 표적 자리에 칼바람 회오리가 땅을 긁으며 높이 솟아오름(층층이 도는 칼날, 휘말린 먼지와 파편) → 회오리가 터지며 칼날이 사방으로 흩어져 날아가고 바람이 휩쓸고 지나감
FD.rw3=()=>{const t=fdT(),K=FK*1.25,P=FP;kS('smoke_07','#9a9eaa',t.x,t.y,300*K,0,1.2,{ground:1,blend:'source-over',sy:.45,s0:100*K,a:.45,spin:3,fout:.4});
 for(let i=0;i<8;i++){const h=i*34*K,s=(120+i*30)*K;kS('twirl_01',i%2?WNDV:WND,t.x,t.y-h,s,i*.04,1.1,{spin:(i%2?10:-10),sy:.3,a:.9,fin:.12,fout:.25,s0:s*.4,vy:-24});kS('twirl_01','#ffffff',t.x,t.y-h,s*.8,i*.04+.05,1,{spin:(i%2?-12:12),sy:.3,a:.2,fin:.12,fout:.25,s0:s*.4});kS('smoke_07','#b8bcc8',t.x,t.y-h,s*.9,i*.04,1.1,{blend:'source-over',spin:(i%2?-3:3),sy:.42,a:.28,fin:.2,fout:.3})}
 kS('trace_04',WND,t.x,t.y-130*K,420*K,.05,1,{sx:4,a:.4,fin:.2,fout:.3});add({k:'fdSuck',x:t.x,y:t.y,R:240*K,n:50,dur:.9,col:WNDV,t:3});kRocks(t.x,t.y,10,260,.2,{c1:'#5a5a60',c2:'#1a1a20'});for(const d of [.12,.3,.48,.66])fdPull(t.x,t.y,240*K,.18,d);
 for(let i=0;i<7;i++){fdHit(t.x,t.y,130*K,.12+i*.12,8*P,'#ffffff');}
 const E=1.05,cy=t.y-90*K;for(let i=0;i<9;i++){const an=i/9*TAU+rnd(-.3,.3),v=rnd(520,720),dl=E+rnd(0,.08),o=rnd(10,50)*K;kS('slash_04',i%2?WNDV:WND,t.x+Math.cos(an)*o,cy+Math.sin(an)*o*SQ,rnd(90,140)*K,dl,.32,{ang:an+rnd(-.5,.5),vx:Math.cos(an)*v,vy:Math.sin(an)*v*SQ,a:.95,core:.6,fin:.03,fout:.14})}
 xImpact(t.x,t.y,110*K,'#e8ecff',E,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,cy,18,E,{v:520,life:.8,s:80*K,spread:Math.PI,blend:'source-over',a:.45});fdHit(t.x,t.y,230*K,E+.06,56*P,'#ffffff');xHits(t.x,t.y,230*K,E+.06,'#ffffff')};
window.__fd3=FD;window.__fdx={xVortex,xTear,xMoon,xImpact,xBlade,xStorm,xHits,fdHit};
try{window.__kTint=kTint}catch(_){}
