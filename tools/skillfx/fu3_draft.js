/* ===== 2026-12-11 새 융합 연출 시안 3종 x 3안 (실험실 전용, TEST에는 넣지 않음) =====
   5차: 핀터레스트 참고 그림(셀 칼자국 시트, 클로 마크, 블랙홀, 찌르기, 칼바람 회오리)을 보고 부품을 새로 그림.
   예전 초승달 칼날(kSlashA, slash_02)은 쓰지 않음. 칼자국은 갈고리 칼날(fdHook), 땅 튐(fdSplash), 블랙홀은 아가리(fdMaw), 바람은 바람 창(fdLance)과 바람 띠(fdRibbon) */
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
// 맞은 적마다 터짐(질감 섬광 + 불티)
const xHits=(x,y,R,dl,col,dir)=>{live().filter(e=>Math.hypot(e.x-x,e.y-y)<R+(e.r||0)).slice(0,10).forEach((e,i)=>{const d=dl+i*.012;kS('scorch_01',col,e.x,e.y-12,56,d,.2,{s0:20,ang:rnd(0,TAU),a:.55});kSpray(e.x,e.y-12,6,dir??rnd(0,TAU),dir==null?Math.PI:.7,420,col,d,{life:.22,L:24})})};
// 핏빛 일식 달: 검붉은 원판, 둘레에 붉은 불꽃 질감이 돌며 일렁임
const xMoon=(x,y,R,dl,dur)=>{add({k:'fdMoon',x,y:y+R*.2,H:R*.2,R:R*1.15,T:.3,B:dur-.25,dur:dur+.1,delay:dl,t:3});return;kS('circle_05','#ff1030',x,y,R*5,dl,dur,{s0:R*2,a:.45,fin:.3,fout:.4});kS('flare_01','#ff2038',x,y,R*6,dl,dur,{s0:R*3,a:.6,fin:.3,fout:.35});
 for(let i=0;i<5;i++)kS(i%2?'flame_02':'flame_04',i%2?'#ff2038':'#ff5068',x,y,R*2.7,dl+i*.04,dur,{ang:i*1.26,spin:(i%2?1.6:-1.3),a:.75,fin:.25,fout:.35,s0:R*2.2});
 kS('circle_05','#120004',x,y,R*1.85,dl,dur,{blend:'source-over',a:.97,fin:.2,fout:.3});kS('smoke_08','#3a0010',x,y,R*1.6,dl,dur,{blend:'source-over',a:.6,spin:.6,fin:.2,fout:.3});kS('flare_01','#ffd0d6',x-R*.62,y-R*.5,R*1.3,dl+.1,dur-.1,{a:.65,fin:.2,fout:.3});
 kEmit('flame_01','#ff2038',x,y,8,dl+.15,{v:30,life:dur*.8,s:R*.9,stag:dur*.5,spread:Math.PI,g0:.5,g1:1.3,a:.5})};

// 공간 균열: 길게 늘인 빛줄기 질감 + 검은 연기 틈 + 보랏빛 불꽃이 가장자리에서 넘실
const xTear=(x,y,ang,L,dl,dur,col)=>{const k=L/120;add({k:'fdTear',x,y,ang,L:L*.95,W:8*k+4,T:.16,S:Math.max(.2,dur-.12),dur:dur+.5,delay:dl,col,t:3});
 for(let i=0;i<8;i++){const s=rnd(-.85,.85),sd=i%2?1:-1,px=x+Math.cos(ang)*L*s*.9-Math.sin(ang)*sd*14*k,py=y+Math.sin(ang)*L*s*.75+Math.cos(ang)*sd*11*k;kS('flame_02',col,px,py,44*k+26,dl+.08+i*.04,dur*.85,{ang:rnd(0,TAU),spin:rnd(-2,2),a:.6,fin:.1,fout:.3,vy:-24})}
 for(let i=0;i<4;i++){const s=rnd(-.7,.7);kS('spark_02',i%2?'#ffffff':col,x+Math.cos(ang)*L*s*.9,y+Math.sin(ang)*L*s*.75,70*k+30,dl+.12+i*.1,.16,{ang:rnd(0,TAU),a:.8})}};

// ---- 4차: 각성기급 타격 부품(크게, 겹겹이, 세 박자: 예고 → 본타 → 여파) ----
// 큰 타격: 흰 섬광 → 색 폭발 질감 → 위로 솟는 불기둥 → 땅을 훑는 먼지 → 파편, 불티, 그을음, 남는 연기
const xImpact=(x,y,S,col,dl,o={})=>{kS('flare_01','#ffffff',x,y-10,S*.9,dl,.08,{s0:S*.4,a:.45});xSplash(x,y,S*.45,S*.95,dl,{n:14,spread:1.45,dk:o.sdk,lt:o.slt,col});xSplash(x,y+S*.1,S*.6,S*.6,dl+.03,{n:8,dir:Math.PI/2,spread:1.2,dk:o.sdk,lt:o.slt});
 kS('scorch_03',col,x,y-12,S*1.7,dl,.36,{s0:S*.5,core:.15,ang:rnd(0,TAU),a:.6});kS('scorch_01',o.c2||col,x,y-12,S*1.6,dl+.03,.34,{s0:S*.4,ang:rnd(0,TAU),a:.6});
 for(let i=0;i<(o.spikes??5);i++){const sx=x+rnd(-.4,.4)*S;kS('flame_01',i%2?col:(o.c2||col),sx,y,S*rnd(1,1.5),dl+i*.025,.5,{anc:.92,sx:.55,ang:rnd(-.25,.25),s0:S*.3,a:.85,fin:.03,fout:.3,vy:-60})}
 kS('smoke_07','#3a3240',x,y,S*2.6,dl+.02,.7,{ground:1,blend:'source-over',sy:.4,s0:S*.6,a:.35,fout:.5,ease:3});kS('smoke_08','#2a2430',x,y-30,S*1.6,dl+.15,1.3,{blend:'source-over',s0:S*.8,a:.25,vy:-40,fin:.2,fout:.9});
 kSpray(x,y-10,34,o.dir??-Math.PI/2,o.spread??Math.PI,S*6,col,dl,{life:.45,L:34,g:500});kSpray(x,y-10,10,o.dir??-Math.PI/2,o.spread??Math.PI,S*7,'#ffffff',dl,{life:.22,L:40});kRocks(x,y,12,S*3.4,dl,{c1:o.r1||'#5a4a50',c2:o.r2||'#1a1018'});
 kS('scorch_02',o.dark||'#120008',x,y,S*3,dl+.02,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.5,a:.7,fin:.04,fout:.9});motes(x,y,S*1.4,30,[col,o.c2||col,'#ffffff'],dl,{T:1.4,v0:60,v1:170,sw:6});
 fdEnd(()=>{fuShake(1);hitStopFx(o.stop||46)},dl)};
// ===== 5차: 핀터레스트 참고 그림을 보고 새로 그린 부품 =====
// 참고: 셀 칼자국 시트(두꺼운 검은 몸통, 바깥 날에만 밝은 테, 바늘처럼 휘어 꺾인 끝, 밑에 회색 가시 튐), 클로 마크(안쪽 결 줄),
//       블랙홀 그림(칠흑 핵 둘레로 갈고리 팔이 소용돌이, 핵 가장자리만 빛), 찌르기 이펙트(바늘 머리, 너덜너덜한 꼬리), 칼바람 회오리(끝이 가는 흰 띠)
const PR={col:'#e8142e',dk:'#1c0207',lt:'#ff8a9a'},PR2={col:'#ff3550',dk:'#26040c',lt:'#ffb0bc'},PV={col:'#8a5cff',dk:'#100626',lt:'#e6d6ff'},PV2={col:'#b48cff',dk:'#1a0c38',lt:'#f4ecff'},PW={col:'#a8b6ff',dk:'#161a2c',lt:'#ffffff'},PWR={col:'#ff4050',dk:'#260812',lt:'#ffd0d6'};
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// 갈고리 칼날: T초에 휙 그어지고(머리 쪽 모양 그대로 자라남) hold 뒤 꼬리부터 들쭉날쭉 깎여 재가 되며 사라짐. vx, vy로 날아가고 spin으로 돎
R.fdHook=(c,o,q,age)=>{const T=o.T||.08,hold=o.hold??.06,fo=o.fo||.22,h=ease(clamp(age/T,0,1)),tl=clamp((age-T-hold)/fo,0,1);if(tl>=1||h<=0)return;
 if(o.sd===undefined){o.sd=rnd(0,9);o.st=Array.from({length:o.ns??2},()=>({d:rnd(.35,.6),u0:rnd(.12,.3),u1:rnd(.5,.72)}))}
 const x=o.x+(o.vx||0)*age,y=o.y+(o.vy||0)*age,a0=o.ang+(o.spin||0)*age,R=o.R,dir=o.dir||1,sy=o.sy??SQ,th=o.th,N=48,hk=o.hook??.34,al=(1-sm(.55,1,tl))*(o.ga??1);
 // 굵기: 꼬리 쪽 짧게 차오르고(0~0.3) 가운데 두껍다가 끝으로 바늘처럼 가늘어짐. 끝 25%는 안쪽으로 확 휘어 갈고리가 됨. 두꺼운 밑동 안쪽 날에는 톱니
 const G=[];for(let i=0;i<=N;i++){const u=tl+(1-tl)*i/N,s=u*h,a=a0+dir*o.span*(s-.5),pf=o.sym?Math.pow(Math.sin(Math.PI*u),.7):u<.3?Math.pow(u/.3,.85):Math.pow(Math.max(0,1-(u-.3)/.7),.95),eat=tl>0?sm(tl,tl+.16,u):1,
  saw=(u>.12&&u<.55)?.16*Math.abs(((u*o.span*R/(th*.55)+o.sd)%1)-.5)*2:0,jg=1+saw+(tl>0?(.4*(1-eat)+.1)*Math.sin(u*41+o.sd)*Math.sin(u*13+o.sd*2):0),w=th*pf*eat,r=R*(1-hk*Math.pow(Math.max(0,(u-.72)/.28),2.2));G.push({a,r,w,jg})}
 const band=(t0,t1)=>{const A=[],B=[];for(const g of G){const ro=g.r+g.w*.15,r0=ro-g.w*t0,r1=ro-g.w*t1*(t1>=1?g.jg:1),ca=Math.cos(g.a),sa=Math.sin(g.a);A.push([x+ca*r0,y+sa*r0*sy]);B.push([x+ca*r1,y+sa*r1*sy])}return A.concat(B.reverse())};
 c.save();if(o.glow!==0){c.globalCompositeOperation='lighter';for(let i=8;i<N;i+=8){const g=G[i];if(g.w<2)continue;soft(c,o.col,x+Math.cos(g.a)*g.r,y+Math.sin(g.a)*g.r*sy,g.w*1.5,.09*al)}}
 // 겹: 검붉은 몸통(전체) → 색 띠(바깥 40%) → 밝은 띠(바깥 13%) → 흰 날(바깥 4%)
 fdPoly(c,band(-.05,1),o.dk,'source-over',.95*al);fdPoly(c,band(0,.4),o.col,'source-over',.92*al);fdPoly(c,band(0,.13),o.lt,'source-over',.95*al);fdPoly(c,band(0,.04),'#ffffff','source-over',.95*al*(1-tl));
 // 몸통 안쪽 결(짙은 몸통 위 색 줄 몇 가닥)
 c.globalCompositeOperation='lighter';c.fillStyle=o.col;for(const st of o.st){const P=[],Q=[];for(let i=0;i<=N;i++){const g=G[i],u=tl+(1-tl)*i/N;if(u<st.u0||u>st.u1)continue;const k=Math.sin(Math.PI*(u-st.u0)/(st.u1-st.u0)),ro=g.r+g.w*.15-g.w*st.d,hw=g.w*.05*k,ca=Math.cos(g.a),sa=Math.sin(g.a);P.push([x+ca*(ro+hw),y+sa*(ro+hw)*sy]);Q.push([x+ca*(ro-hw),y+sa*(ro-hw)*sy])}if(P.length>2){c.globalAlpha=.6*al;c.beginPath();P.concat(Q.reverse()).forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath();c.fill()}}
 c.restore();c.globalAlpha=1;
 if(tl>0&&tl<.9&&Math.random()<.8){const i=Math.min(N,2+(Math.random()*6|0)),g=G[i];if(g&&g.w>1)part({kind:'mote',x:x+Math.cos(g.a)*g.r,y:y+Math.sin(g.a)*g.r*sy,vx:rnd(-30,30),vy:rnd(-60,-10),life:rnd(.25,.5),color:Math.random()<.5?o.dk:o.col,size:rnd(1.4,2.6),drag:1.2})}
 if(!o.sp&&h>=1&&o.np!==0){o.sp=1;for(let i=0;i<(o.np||9);i++){const g=G[(Math.random()*N)|0],px=x+Math.cos(g.a)*(g.r+g.w*.2),py=y+Math.sin(g.a)*(g.r+g.w*.2)*sy,d=g.a+dir*Math.PI/2+rnd(-.3,.3),v=rnd(160,420);part({kind:'spark',x:px,y:py,vx:Math.cos(d)*v,vy:Math.sin(d)*v*sy,life:rnd(.18,.4),color:Math.random()<.5?o.col:o.lt,size:rnd(1,2),drag:2.6})}}};
const hDur=o=>(o.T||.08)+(o.hold??.06)+(o.fo||.22)+.05;
// 원 중심 기준 갈고리(요원 둘레 휘두르기 등)
const xHook=(x,y,ang,R,th,pal,dl,o={})=>add({k:'fdHook',x,y,ang,R,th,...pal,span:2,dir:1,...o,dur:hDur(o),delay:dl,t:3});
// 표적을 가르는 갈고리(칼날 가운데가 표적 위를 지남)
// X 베기: 두 갈고리가 표적 위에서 교차(둘 다 위로 휘어 솟는 모양)
const xX=(tx,ty,R,th,pa,pb,dl,o={})=>{R*=1.7;th*=.62;hookAt(tx,ty,-Math.PI/4,R,th,pa,dl,{dir:-1,span:1,sym:1,hook:.04,T:.07,hold:.12,fo:.28,np:14,...o});hookAt(tx,ty,-Math.PI*.75,R,th,pb,dl+.06,{dir:1,span:1,sym:1,hook:.04,T:.07,hold:.1,fo:.28,np:14,...o})};
const hookAt=(tx,ty,ang,R,th,pal,dl,o={})=>{const sy=o.sy??SQ;xHook(tx-Math.cos(ang)*R,ty-Math.sin(ang)*R*sy,ang,R,th,pal,dl,o)};
// 땅 튐: 바닥에서 날카로운 가시가 바깥으로 솟았다가 가라앉음. 어두운 가시 뒤에 밝은 가시
R.fdSplash=(c,o,q,age)=>{const g=ease(clamp(age/.07,0,1)),fo=clamp((age-.1)/(o.fo||.4),0,1);if(fo>=1)return;
 if(!o.th)o.th=Array.from({length:o.n||9},()=>{const big=Math.random()<.3;return {off:rnd(-1,1)*Math.abs(rnd(-1,1)),a:(o.dir??-Math.PI/2)+rnd(-1,1)*(o.spread??1.2),L:big?rnd(.7,1):rnd(.18,.5),w:big?rnd(.08,.13):rnd(.1,.2),bend:rnd(-.9,.9),sd:Math.random()<.5?1:-1}});c.save();
 const sh=(t,sc,sl)=>{const bx=o.x+Math.cos(o.ba||0)*o.W*t.off,by=o.y+Math.sin(o.ba||0)*o.W*t.off*SQ,L=o.L*t.L*g*(1-fo*.45)*sc,bw=o.L*t.w*(1-fo)*sc;if(bw<.6)return null;const ca=Math.cos(t.a),sa=Math.sin(t.a)*SQ,nx=-sa,ny=ca,o2=bw*sl*t.sd,tx=bx+ca*L+nx*L*t.bend*.3,ty=by+sa*L+ny*L*t.bend*.3,mx=bx+ca*L*.4+nx*L*t.bend*.14,my=by+sa*L*.4+ny*L*t.bend*.14;
  return [[bx+nx*(bw+o2),by+ny*(bw+o2)],[mx+nx*(bw*.5+o2*.5),my+ny*(bw*.5+o2*.5)],[tx,ty],[mx-nx*(bw*.5-o2*.5),my-ny*(bw*.5-o2*.5)],[bx-nx*(bw-o2),by-ny*(bw-o2)]]};
 // 셀 칠: 짙은 회색 가시 위에 한쪽으로 치우친 밝은 회색 면
 for(const t of o.th){const P=sh(t,1,0);if(P)fdPoly(c,P,o.dk||'#24222c','source-over',.9*(1-fo*.3))}
 for(const t of o.th){const P=sh(t,.82,.35);if(P)fdPoly(c,P,o.lt||'#8c8a98','source-over',.92*(1-fo*.6))}
 c.restore();c.globalAlpha=1};
const xSplash=(x,y,W,L,dl,o={})=>add({k:'fdSplash',x,y,W,L,dur:.6,delay:dl,t:3,...o});
// 아가리 블랙홀: 칠흑 핵 둘레로 갈고리 팔 여러 개가 소용돌이치며 돎(짙은 몸통 + 앞날에 색 결 + 밝은 줄). 핵 가장자리에만 빛이 감돎. C초부터 팔이 안으로 말려 들며 무너짐
R.fdMaw=(c,o,q,age)=>{const fi=ease(clamp(age/.3,0,1)),co=age>o.C?clamp((age-o.C)/.2,0,1):0,k=fi*(1-co),x=o.x,y=o.y,sy=o.sy||.6;
 if(k>0){const R=o.R*(.35+.65*fi)*(1-.8*co),r0=R*.28,sg=o.rev?-1:1,rot=sg*(age*(o.spd||4.2)+co*3),n=o.n||8;
  if(!o.arms)o.arms=Array.from({length:n*2},(_,i)=>{const bk=i<n;return {bk,b:(i%n)/n*TAU+rnd(-.35,.35)+(bk?.4:0),L:bk?rnd(.95,1.3):rnd(.55,1.05),w:bk?rnd(.26,.38):rnd(.12,.24),tw:rnd(1.4,2.6),sp:bk?.6:rnd(.9,1.25),s0:rnd(.25,.45),s1:rnd(.6,.85)}});
  c.save();c.globalCompositeOperation='lighter';soft(c,o.col,x,y,R*1.9,.2*k);
  // 짙은 덩어리(로고처럼 보이지 않게 뒤에 어두운 부피)
  c.globalCompositeOperation='source-over';soft(c,o.dk||'#0a0416',x,y,R*1.25,.75*k);
  for(const a of o.arms){const N=22,C=[];for(let i=0;i<=N;i++){const u=i/N,rr=r0*.8+(R*a.L-r0*.8)*u,ph=a.b+rot*a.sp-sg*a.tw*u*u;C.push([Math.cos(ph)*rr,Math.sin(ph)*rr,u])}
   const E=(t0,t1,u0=0,u1=1)=>{const A=[],B=[];for(let i=0;i<=N;i++){const [cx,cy,u]=C[i];if(u<u0||u>u1)continue;const [px,py]=C[Math.max(0,i-1)],[qx,qy]=C[Math.min(N,i+1)];let tx=qx-px,ty=qy-py;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const nx=-ty*sg,ny=tx*sg,cut=(u0>0||u1<1)?Math.sin(Math.PI*(u-u0)/(u1-u0)):1,w=R*a.w*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.08+.02)),.8)*(1-u*.3);A.push([x+cx+nx*w*(.5-t0*cut),y+(cy+ny*w*(.5-t0*cut))*sy]);B.push([x+cx+nx*w*(.5-t1*cut),y+(cy+ny*w*(.5-t1*cut))*sy])}return A.concat(B.reverse())};
   if(a.bk){fdPoly(c,E(-.05,1),o.dk||'#0a0416','source-over',.7*k);fdPoly(c,E(0,.3),o.col,'lighter',.35*k)}
   else{fdPoly(c,E(-.05,1),o.dk||'#0a0416','source-over',.92*k);fdPoly(c,E(0,.38),o.col,'lighter',.7*k);fdPoly(c,E(0,.1,a.s0,a.s1),o.lt||'#ffffff','lighter',.8*k)}}
  // 칠흑 핵 + 가장자리 빛(한쪽이 더 밝은 초승 모양으로 감돎)
  c.globalCompositeOperation='source-over';c.globalAlpha=k;const gr=c.createRadialGradient(x,y,0,x,y,r0*1.3);gr.addColorStop(0,'#000000');gr.addColorStop(.76,'#000000');gr.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(x,y);c.scale(1,sy);c.translate(-x,-y);c.fillStyle=gr;c.beginPath();c.arc(x,y,r0*1.3,0,TAU);c.fill();c.restore();
  c.globalCompositeOperation='lighter';for(let i=0;i<20;i++){const an=i/20*TAU+rot*1.6,hl=.5+.5*Math.cos(an-rot*.7-2.2),f=.7+.3*Math.sin(age*23+i*2.1);soft(c,hl>.6?(o.lt||'#ffffff'):o.col,x+Math.cos(an)*r0*1.02,y+Math.sin(an)*r0*1.02*sy,r0*(.18+.16*hl),(.25+.5*hl)*k*f)}
  c.restore();c.globalAlpha=1;
  if(Math.random()<.85*k){const an=rnd(0,TAU),rr=R*rnd(1.1,1.7);part({kind:'mote',x:x+Math.cos(an)*rr,y:y+Math.sin(an)*rr*sy,vx:-Math.cos(an)*rr*1.8+(-Math.sin(an))*120*sg,vy:(-Math.sin(an)*rr*1.8+Math.cos(an)*120*sg)*sy,life:.45,color:Math.random()<.5?o.col:(o.lt||'#ffffff'),size:rnd(1.2,2.4),drag:.4})}}
 if(co>0&&!o.fl){o.fl=1;fdBurst(x,y,40,240,620,[o.col,o.lt||'#ffffff','#ffffff'],{spread:Math.PI,sy:.6,l0:.25,l1:.6})}};
const xMaw=(x,y,R,dl,dur,pal,o={})=>add({k:'fdMaw',x,y,R,C:dur-.22,dur,delay:dl,t:3,...pal,...o});
// 바람 창: 바늘처럼 뾰족한 머리, 뒤로 넓어지며 너덜너덜 일렁이는 꼬리. 겹(바깥 색 → 밝은 결 → 흰 심). T초에 뻗고 hold 뒤 꼬리부터 사라짐
R.fdLance=(c,o,q,age)=>{const T=o.T||.08,h=ease(clamp(age/T,0,1)),tl=clamp((age-T-(o.hold??.08))/(o.fo||.2),0,1);if(tl>=1||h<=0)return;if(o.sd===undefined)o.sd=rnd(0,9);
 const dx=o.x1-o.x0,dy=o.y1-o.y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,N=40,al=1-sm(.6,1,tl),bs=(tl+(1-tl)*0)*h,bx=o.x0+dx*bs,by=o.y0+dy*bs,hx=o.x0+dx*h,hy=o.y0+dy*h;
 // 머리는 바늘, 뒤로 갈수록 넓게 퍼지며 끝이 너덜너덜(일렁임) — 뒤쪽은 비치게(선형 그러데이션)
 const S=(k,sk)=>{const A=[],B=[];for(let i=0;i<=N;i++){const u=i/N,v=1-u,s=(tl+(1-tl)*u)*h,px=o.x0+dx*s,py=o.y0+dy*s,rag=1+.55*v*v*Math.sin(u*37+o.sd+age*44)*Math.sin(u*13-age*27+o.sd),w=o.W*k*Math.pow(Math.min(1,v*2.6),1.7)*(.75+.6*v)*rag*(1-.6*tl);A.push([px+nx*w*(1+sk),py+ny*w*(1+sk)]);B.push([px-nx*w*(1-sk),py-ny*w*(1-sk)])}return A.concat(B.reverse())};
 const gd=(c0,c1)=>{const g=c.createLinearGradient(bx,by,hx,hy);g.addColorStop(0,c0);g.addColorStop(.55,c1);g.addColorStop(1,c1);return g};
 c.save();if(o.dk)fdPoly(c,S(1.5,.15),gd('rgba(0,0,0,0)',o.dk),'source-over',.55*al);fdPoly(c,S(1.35,-.1),gd('rgba(0,0,0,0)',o.col),'lighter',.7*al);fdPoly(c,S(.8,.1),gd('rgba(0,0,0,0)',o.col),'lighter',.8*al);
 const g2=c.createLinearGradient(bx,by,hx,hy);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.6,o.lt||'#ffffff');g2.addColorStop(1,'#ffffff');fdPoly(c,S(.32,0),g2,'lighter',.95*al);
 c.globalCompositeOperation='lighter';soft(c,o.col,hx,hy,o.W*1.6,.4*al*(1-tl));c.restore();c.globalAlpha=1;
 if(h<1||Math.random()<.5){const s=h*rnd(.2,1);part({kind:'spark',x:o.x0+dx*s,y:o.y0+dy*s,vx:-ux*rnd(60,220)+nx*rnd(-110,110),vy:-uy*rnd(60,220)+ny*rnd(-110,110),life:rnd(.2,.4),color:Math.random()<.5?o.col:'#ffffff',size:rnd(1,2),drag:2})}};
const xLance=(x0,y0,x1,y1,W,pal,dl,o={})=>add({k:'fdLance',x0,y0,x1,y1,W,...pal,...o,dur:(o.T||.08)+(o.hold??.08)+(o.fo||.2)+.05,delay:dl,t:3});
// 바람 띠: 끝이 가는 띠가 축을 감아 돌며 솟음. 앞면은 흰 결(밝게), 뒷면은 회청색 그늘
R.fdRibbon=(c,o,q,age)=>{const T=o.T||.2,h=ease(clamp(age/T,0,1)),tl=clamp((age-T-(o.hold??.25))/(o.fo||.25),0,1);if(tl>=1||h<=0)return;const N=30,al=1-sm(.5,1,tl),sy=o.sy||.38;
 const P=[];for(let i=0;i<=N;i++){const u=tl+(1-tl)*i/N,s=u*h,ph=o.ph+o.spin*age+o.span*s,r=o.r0+(o.r1-o.r0)*s,w=o.th*Math.pow(Math.sin(Math.PI*u),.6);P.push({x:o.x+Math.cos(ph)*r,y:o.y-o.H*s+Math.sin(ph)*r*sy,w,f:Math.sin(ph)})}
 // 띠 굵기는 진행 방향에 수직으로(옆구리에서도 넓은 띠로 보이게). 앞면 밝고 비침, 뒷면 회청 그늘
 const E=P.map((a,i)=>{const b=P[Math.min(N,i+1)],z=P[Math.max(0,i-1)];let tx=b.x-z.x,ty=b.y-z.y;const l=Math.hypot(tx,ty)||1;return {ax:a.x-ty/l*a.w*.5,ay:a.y+tx/l*a.w*.5,bx:a.x+ty/l*a.w*.5,by:a.y-tx/l*a.w*.5,f:a.f}});
 const run=(i0,i1)=>{const A=[],B=[];for(let i=i0;i<=i1;i++){A.push([E[i].ax,E[i].ay]);B.push([E[i].bx,E[i].by])}return A.concat(B.reverse())};
 c.save();fdPoly(c,run(0,N),o.dk||'#7a8098','source-over',.22*al);
 // 앞면(축 앞을 지나는 구간)만 이어진 한 덩어리로 밝게 — 이음매 줄 없음
 let i0=-1;for(let i=0;i<=N+1;i++){const on=i<=N&&E[i].f>-.05;if(on&&i0<0)i0=i;if(!on&&i0>=0){if(i-1>i0){fdPoly(c,run(i0,i-1),o.lt||'#ffffff','source-over',.4*al)}i0=-1}}
 c.restore();c.globalAlpha=1};
const xRibbon=(x,y,o,dl)=>add({k:'fdRibbon',x,y,...o,dur:(o.T||.2)+(o.hold??.25)+(o.fo||.25)+.05,delay:dl,t:3});
const xTwister=(x,y,n,r0,r1,H,dl,dur,o={})=>{for(let i=0;i<n;i++){const hold=Math.max(.05,dur-.45-i*.02);xRibbon(x,y,{ph:i/n*TAU+rnd(-.3,.3),spin:(o.spin||9)*(i%2?1:.8),span:rnd(2.6,3.6),r0:r0*rnd(.8,1.2),r1:r1*rnd(.85,1.15),H:H*rnd(.75,1.05),th:(o.th||10)*rnd(.7,1.2),sy:o.sy||.36,T:.2,hold,fo:.25,lt:o.lt||'#f2f4ff',dk:o.dk||'#6a7090'},dl+i*.025)}};
// 칼날 폭풍: 범위 안에 여러 각도의 갈고리 칼자국이 짧은 간격으로 쏟아짐(자국마다 밑에 작은 가시 튐)
const xStorm=(x,y,R,n,pals,dl,dur,o={})=>{for(let i=0;i<n;i++){const d=dl+dur*i/n,a=rnd(0,TAU),r=rnd(.15,.85)*R,cx=x+Math.cos(a)*r*.7,cy=y+Math.sin(a)*r*.5,an=rnd(0,TAU),rr=rnd(.38,.55)*R;hookAt(cx,cy,an,rr,rnd(26,36)*(o.k||1),pals[i%pals.length],d,{dir:i%2?1:-1,span:rnd(1.2,1.6),T:.05,hold:.03,fo:.16,np:4,ns:2});if(i%3===0)xSplash(cx,cy,14*(o.k||1),rnd(26,40)*(o.k||1),d+.04,{n:5,dk:o.sdk,lt:o.slt})}};

// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 1: 표적 위로 핏빛 일식 달이 떠오름 → 달빛을 따라 핏빛 갈고리 칼자국이 비처럼 쏟아져 표적 둘레를 난도질 → 거대한 갈고리 둘이 X로 교차하며 가르고 핏빛 폭발, 갈라진 땅에서 불길
FD.sc1=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=t.x,my=t.y-230*K;xMoon(mx,my,44*K,0,1.6);
 for(let i=0;i<5;i++)kS('trace_05',RED,mx+rnd(-60,60)*K,(my+t.y)/2,320*K,.3+i*.06,.22,{sx:1.4,a:.55,fin:.04,fout:.14});
 xStorm(t.x,t.y,190*K,16,[PR,PR2],.35,.6,{k:K,sdk:'#1e1418',slt:'#c8a0a8'});for(let i=0;i<6;i++)fdHit(t.x,t.y,170*K,.4+i*.1,9*P,RED);
 const E=1.05;xX(t.x,t.y,125*K,54*K,PR,PR2,E);
 kS('flare_01','#ffffff',mx,my,200*K,E,.2,{s0:60,a:.6});kEmit('flame_01',RED,mx,my,14,E,{v:340,life:.8,s:80*K,spread:Math.PI,g:400,a:.85});
 xImpact(t.x,t.y,110*K,RED,E+.12,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',stop:52,sdk:'#1e1418',slt:'#8e8494'});fdHit(t.x,t.y,220*K,E+.1,60*P,RED);xHits(t.x,t.y,220*K,E+.1,RED);
 for(let i=0;i<10;i++){const a=i/10*TAU+rnd(-.2,.2),r=rnd(60,200)*K,px=t.x+Math.cos(a)*r,py=t.y+Math.sin(a)*r*.5,d=E+.2+r/K/1000;kS('flame_01',i%2?RED:RED2,px,py,(80+rnd(0,60))*K,d,.7,{anc:.92,sx:.6,a:.8,fin:.05,fout:.35,vy:-50});xSplash(px,py,12*K,40*K,d,{n:5,dk:'#1e1418',slt:'#8e8494',lt:'#8e8494'})}
 kS('scorch_02','#1a0004',t.x,t.y,420*K,E+.1,2.2,{ground:1,blend:'source-over',ang:.3,sx:2,sy:.35,a:.65,fin:.04,fout:.9})};
// 2: 요원이 몸을 돌리며 큰 낫 갈고리 셋을 연달아 휘두름(발밑 가시 튐) → 붉은 초승 갈고리 둘이 돌며 날아가 표적에서 X로 교차 → 핏빛 폭발
FD.sc2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,dir=Math.cos(a)>=0?1:-1;kS('scorch_03',RED,p.x,p.y-10,180*K,0,.3,{s0:60,a:.5});
 for(let r=0;r<3;r++){const d=r*.13;xHook(p.x,p.y-20,a+(r-1)*1.1*dir,(115+r*14)*K,(40-r*4)*K,r%2?PR2:PR,d,{dir,span:2.5,T:.07,hold:.05,fo:.2,np:10})}
 xSplash(p.x,p.y,40*K,70*K,.05,{n:12,spread:1.5,dk:'#1e1418',lt:'#8e8494'});for(let i=0;i<3;i++)fdHit(p.x,p.y,170*K,.06+i*.13,12*P,RED);
 const L0=.45,fly=.26;for(const sd of [-1,1]){const sx=p.x+Math.cos(a+sd*.7)*90*K,sy=p.y+Math.sin(a+sd*.7)*72*K,ex=t.x+Math.cos(a+sd*1.2)*20*K,ey=t.y+Math.sin(a+sd*1.2)*16*K,va=Math.atan2(ey-sy,ex-sx);
  add({k:'fdHook',x:sx-Math.cos(va)*40*K,y:sy-Math.sin(va)*40*K*SQ,ang:va,R:40*K,th:30*K,...(sd>0?PR:PR2),dir:sd,span:2.2,hook:.3,spin:sd*9,vx:(ex-sx)/fly,vy:(ey-sy)/fly,T:.04,hold:fly-.02,fo:.08,np:0,dur:fly+.1,delay:L0,t:3});
  for(let k=0;k<5;k++){const u=k/5;kS('scorch_02','#1a0004',sx+(ex-sx)*u,sy+(ey-sy)*u,90*K,L0+fly*u,1.4,{ground:1,blend:'source-over',ang:va,sx:1.8,sy:.4,a:.5,fin:.04,fout:.8});if(k%2)xSplash(sx+(ex-sx)*u,sy+(ey-sy)*u,10*K,28*K,L0+fly*u,{n:4,dk:'#1e1418',lt:'#8e8494'})}}
 const E=L0+fly;xX(t.x,t.y,120*K,52*K,PR,PR2,E);
 xImpact(t.x,t.y,120*K,RED,E+.08,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:7,stop:52,sdk:'#1e1418',slt:'#8e8494'});fdHit(t.x,t.y,200*K,E+.06,60*P,RED);xHits(t.x,t.y,200*K,E+.06,RED)};
// 3: 표적 위에 핏빛 일식 달이 떠올라 끓음 → 달이 거대한 초승 갈고리로 바뀌어 수직 낙하 → 땅을 세로로 깊게 갈라 금을 따라 가시 튐과 핏빛 불길이 줄지어 솟음
FD.sc3=()=>{const t=fdT(),K=FK*1.25,P=FP,H=200*K,mx=t.x,my=t.y-H;xMoon(mx,my,48*K,0,.95);
 const Rb=95*K;xHook(mx,my-Rb*.55,Math.PI/2,Rb,56*K,PR,.55,{dir:1,span:2.3,hook:.18,sy:1,T:.22,hold:.2,fo:.06,np:0});
 const F0=.95,fall=.13;add({k:'fdHook',x:mx,y:my-Rb*.55,ang:Math.PI/2,R:Rb,th:56*K,...PR,dir:1,span:2.3,hook:.18,sy:1,vy:(H-20*K)/fall,T:.01,hold:fall,fo:.05,np:0,dur:fall+.1,delay:F0,t:3});
 for(let k=1;k<4;k++)add({k:'fdHook',x:mx,y:my-Rb*.55-k*22*K,ang:Math.PI/2,R:Rb,th:56*K,...PR,dir:1,span:2.3,hook:.18,sy:1,vy:(H-20*K)/fall,T:.01,hold:fall,fo:.05,np:0,ga:.32-k*.08,glow:0,dur:fall+.1,delay:F0+k*.012,t:3});
 const E=F0+fall;hookAt(t.x,t.y,Math.PI,150*K,40*K,PR2,E,{dir:1,span:1.6,sy:.4,T:.05,hold:.14,fo:.3,np:16,hook:.1});
 xImpact(t.x,t.y,130*K,RED,E,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:6,stop:56,sdk:'#1e1418',slt:'#8e8494'});fdHit(t.x,t.y,220*K,E,70*P,RED);xHits(t.x,t.y,220*K,E,RED,-Math.PI/2);
 kS('scorch_02','#120004',t.x,t.y,520*K,E,2.2,{ground:1,blend:'source-over',ang:0,sx:3,sy:.22,a:.8,fin:.03,fout:.9});
 for(let i=0;i<14;i++){const dx=(i-6.5)*30*K,d=E+.05+Math.abs(i-6.5)*.035;kS('flame_01',i%2?RED:RED2,t.x+dx,t.y+rnd(-6,6),(110+rnd(0,70))*K,d,.65,{anc:.92,sx:.55,a:.9,s0:30,fin:.04,fout:.35,vy:-50});xSplash(t.x+dx,t.y,10*K,rnd(34,52)*K,d,{n:4,spread:.7,dk:'#1e1418',lt:'#8e8494'});kSpray(t.x+dx,t.y,3,-Math.PI/2,.35,360,'#ff6070',d,{life:.4,L:22});if(i%3===0)fdHit(t.x+dx,t.y,60*K,d,8*P,RED)}};

// ===== 이벤트 호라이즌 (레이즈 + 싱귤러) =====
// 1: 표적 자리에 갈고리 팔이 소용돌이치는 블랙홀이 열려 둘레 적과 빛 알갱이를 빨아들임 → 소용돌이를 가로질러 공간이 찢어짐 → 한 점으로 짓눌렸다가 보랏빛 대폭발
FD.eh1=()=>{const t=fdT(),K=FK*1.25,P=FP,R=100*K;xMaw(t.x,t.y,R,0,1.32,PV,{n:8});add({k:'fdSuck',x:t.x,y:t.y,R:R*3.2,n:60,dur:1.1,col:VIO,t:3});
 kEmit('smoke_07','#1a0c2c',t.x,t.y,10,0,{v:-R*2.4,life:1,s:R,stag:.6,spread:Math.PI,blend:'source-over',a:.4,fy:.5});for(const d of [.12,.26,.4,.54,.68,.82,.96])fdPull(t.x,t.y,R*3.1,.17,d);for(let i=0;i<5;i++)fdHit(t.x,t.y,R*1.5,.25+i*.17,8*P,VIO);
 xTear(t.x,t.y,t.a+Math.PI/2+.3,R*2.6,.55,.6,VIO);xTear(t.x,t.y,t.a+Math.PI/2-.9,R*1.9,.68,.48,'#9a6aff');
 const E=1.25;xImpact(t.x,t.y,R*1.3,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:4,stop:56,sdk:'#1a1030',slt:'#7c7294'});
 kEmit('flame_02',VIO,t.x,t.y,12,E,{v:420,life:.6,s:64*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*2.3,E,66*P,VIO2);xHits(t.x,t.y,R*2.3,E,VIO2)};
// 2: 공간이 세로로 거대하게 찢어져 벌어짐 → 틈 한가운데서 블랙홀이 갈고리 팔을 펼치며 돌아 적을 끌어들임 → 틈이 쾅 닫히며 위아래로 보랏빛이 뿜어 나오고 폭발
FD.eh2=()=>{const t=fdT(),K=FK*1.25,P=FP,R=80*K;xTear(t.x,t.y,Math.PI/2,R*2.3,0,1.35,VIO);xTear(t.x,t.y,Math.PI/2+.14,R*1.7,.08,1.25,'#9a6aff');
 xMaw(t.x,t.y,R*.95,.3,1.05,PV2,{n:7,rev:true,spd:5});add({k:'fdSuck',x:t.x,y:t.y,R:R*3.3,n:50,dur:.9,delay:.3,col:VIO,t:3});
 for(const d of [.35,.5,.65,.8,.95,1.1])fdPull(t.x,t.y,R*3.2,.18,d);for(let i=0;i<5;i++)fdHit(t.x,t.y,R*1.5,.4+i*.17,8*P,VIO);
 const E=1.35;kS('trace_01','#ffffff',t.x,t.y,R*7,E,.28,{sx:3,a:.95,s0:R*8,s1:R*2});kS('trace_01',VIO,t.x,t.y,R*8,E,.4,{sx:5,a:.7,s0:R*9,s1:R*3});kSpray(t.x,t.y,40,-Math.PI/2,.28,820,VIO2,E,{life:.4,L:50});kSpray(t.x,t.y,40,Math.PI/2,.28,820,VIO,E,{life:.4,L:50});
 xImpact(t.x,t.y,R*1.3,VIO,E+.04,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:3,stop:56,sdk:'#1a1030',slt:'#7c7294'});kEmit('flame_02',VIO,t.x,t.y,10,E,{v:380,life:.6,s:60*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*2.3,E+.04,66*P,VIO2);xHits(t.x,t.y,R*2.3,E+.04,VIO2)};
// 3: 표적 둘레에 작은 블랙홀 셋이 동시에 열려 적을 셋으로 갈라 모음 → 셋이 빛줄기를 끌며 가운데로 빨려 들어 거대한 블랙홀 하나로 합쳐짐 → 가로로 거대한 균열이 그어지며 붕괴
FD.eh3=()=>{const t=fdT(),K=FK*1.25,P=FP,R=150*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.85,y=t.y+Math.sin(an)*R*.65;xMaw(x,y,46*K,i*.06,.8,PV,{n:6,spd:6});for(let k=0;k<3;k++)kS('trace_01',k?VIO:'#ffffff',(x+t.x)/2,(y+t.y)/2,R*1.3,.72+i*.03+k*.02,.2,{ang:Math.atan2(t.y-y,t.x-x)+Math.PI/2,sx:1.2-k*.3,a:.8});fdPull(x,y,R*.7,.3,.22+i*.06);fdHit(x,y,R*.5,.32+i*.06,12*P,VIO)}
 xMaw(t.x,t.y,110*K,.78,1.35,PV2,{n:9,spd:5});add({k:'fdSuck',x:t.x,y:t.y,R:R*2.1,n:60,dur:.8,delay:.8,col:VIO,t:3});for(const d of [.82,.96,1.1,1.24,1.38])fdPull(t.x,t.y,R*2,.25,d);for(let i=0;i<3;i++)fdHit(t.x,t.y,R*.9,.9+i*.2,10*P,VIO);
 xTear(t.x,t.y,0,R*2,1.7,.5,VIO);xTear(t.x,t.y,.12,R*1.5,1.76,.44,'#9a6aff');const E=2.13;xImpact(t.x,t.y,R*.95,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:5,stop:60,sdk:'#1a1030',slt:'#7c7294'});
 kEmit('flame_02',VIO,t.x,t.y,12,E,{v:440,life:.6,s:64*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*1.6,E,74*P,VIO2);xHits(t.x,t.y,R*1.6,E,VIO2);kS('scorch_02','#0c0018',t.x,t.y,R*4,E,2,{ground:1,blend:'source-over',sx:2,sy:.35,a:.7,fin:.04,fout:.9})};

// ===== 레이저 윈드 (렌드 + 크로스컷) =====
// 1: 표적 둘레로 흰 바람 띠 회오리가 감아 돌고 그 안에서 갈고리 칼자국이 수십 번 쏟아짐 → 마지막에 거대한 X 베기가 가르며 바람이 사방으로 터짐
FD.rw1=()=>{const t=fdT(),K=FK*1.25,P=FP;xTwister(t.x,t.y+10*K,10,70*K,150*K,110*K,0,1.05,{th:12*K});kEmit('smoke_07','#b8bcc8',t.x,t.y,12,0,{v:-160,life:.9,s:90*K,stag:.5,spread:Math.PI,blend:'source-over',a:.3,fy:.5});
 xStorm(t.x,t.y-10,170*K,18,[PW,PW,PWR],.05,.85,{k:K,sdk:'#2a2c3a',slt:'#9a9eae'});for(let i=0;i<7;i++)fdHit(t.x,t.y,150*K,.08+i*.12,7*P,'#ffffff');
 const E=1;xX(t.x,t.y,125*K,52*K,PW,PWR,E);
 xImpact(t.x,t.y,110*K,'#e8ecff',E+.1,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI,sdk:'#2a2c3a',slt:'#9a9eae'});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.1,{v:520,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.4});fdHit(t.x,t.y,200*K,E+.08,54*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 2: 요원이 바람 창 일곱 개를 부채꼴로 쏘아 표적 한 점에 꽂음(지나간 자리 땅이 패이고 가시 튐) → 꽂힌 자리에 바람 띠가 휘감고 거대한 X 베기와 바람 폭발
FD.rw2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a;kS('smoke_07','#b8bcc8',p.x,p.y,200*K,0,.6,{ground:1,blend:'source-over',sy:.5,s0:60*K,a:.35,fout:.4});
 for(let i=0;i<7;i++){const off=(i-3)*.3,sx=p.x+Math.cos(a+off)*60*K,sy=p.y-14+Math.sin(a+off)*48*K,ex=t.x,ey=t.y-12,dl=.04+Math.abs(i-3)*.04;xLance(sx,sy,ex,ey,11*K,i%3===1?PWR:PW,dl,{T:.09,hold:.12,fo:.18});
  for(let k=1;k<4;k++){const u=k/4;kS('scorch_02','#101018',sx+(ex-sx)*u,sy+(ey-sy)*u,56*K,dl+.09*u,1.2,{ground:1,blend:'source-over',ang:Math.atan2(ey-sy,ex-sx),sx:2,sy:.35,a:.35,fin:.04,fout:.8});if(k===2&&i%2===0)xSplash(sx+(ex-sx)*u,sy+(ey-sy)*u,8*K,24*K,dl+.09*u,{n:4,dk:'#2a2c3a',lt:'#9a9eae'})}}
 for(let i=0;i<3;i++)fdHit(t.x,t.y,110*K,.18+i*.04,10*P,'#ffffff');xTwister(t.x,t.y+10*K,7,50*K,110*K,90*K,.2,.5,{th:11*K,spin:12});const E=.42;
 xX(t.x,t.y,125*K,52*K,PW,PWR,E);
 xImpact(t.x,t.y,115*K,'#e8ecff',E+.1,{c2:WNDV,dark:'#101018',spikes:0,stop:52,spread:Math.PI,sdk:'#2a2c3a',slt:'#9a9eae'});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.1,{v:540,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.4});xStorm(t.x,t.y,150*K,10,[PW,PW,PWR],E+.14,.3,{k:K,sdk:'#2a2c3a',slt:'#9a9eae'});fdHit(t.x,t.y,200*K,E+.08,58*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 3: 표적 자리에 바람 띠 회오리가 땅을 긁으며 높이 솟아오름(먼지와 파편이 휘말림) → 회오리가 터지며 갈고리 칼날이 돌며 사방으로 흩어져 날아감
FD.rw3=()=>{const t=fdT(),K=FK*1.25,P=FP;kS('smoke_07','#9a9eaa',t.x,t.y,300*K,0,1.2,{ground:1,blend:'source-over',sy:.45,s0:100*K,a:.4,spin:3,fout:.4});
 xTwister(t.x,t.y+6*K,12,36*K,115*K,260*K,0,1.15,{th:13*K,spin:10});xTwister(t.x,t.y+6*K,6,30*K,90*K,180*K,.1,1.05,{th:9*K,spin:-13,lt:'#c8d0ff',dk:'#4a5070'});
 add({k:'fdSuck',x:t.x,y:t.y,R:240*K,n:50,dur:.9,col:WNDV,t:3});kRocks(t.x,t.y,10,260,.2,{c1:'#5a5a60',c2:'#1a1a20'});for(const d of [.12,.3,.48,.66])fdPull(t.x,t.y,240*K,.18,d);xSplash(t.x,t.y,60*K,60*K,.05,{n:14,spread:1.5,dk:'#2a2c3a',lt:'#9a9eae',fo:.9});
 for(let i=0;i<7;i++)fdHit(t.x,t.y,130*K,.12+i*.12,8*P,'#ffffff');
 const E=1.08,cy=t.y-110*K;for(let i=0;i<9;i++){const an=i/9*TAU+rnd(-.3,.3),v=rnd(520,720),dl=E+rnd(0,.08),o=rnd(10,40)*K,sd=i%2?1:-1;add({k:'fdHook',x:t.x+Math.cos(an)*o,y:cy+Math.sin(an)*o*SQ,ang:an,R:34*K,th:24*K,...(i%3===2?PWR:PW),dir:sd,span:2.2,hook:.3,spin:sd*11,vx:Math.cos(an)*v,vy:Math.sin(an)*v*SQ,T:.04,hold:.2,fo:.12,np:0,dur:.4,delay:dl,t:3})}
 xImpact(t.x,t.y,110*K,'#e8ecff',E,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI,sdk:'#2a2c3a',slt:'#9a9eae'});kEmit('smoke_03','#c8ccd4',t.x,cy,18,E,{v:520,life:.8,s:80*K,spread:Math.PI,blend:'source-over',a:.4});fdHit(t.x,t.y,230*K,E+.06,56*P,'#ffffff');xHits(t.x,t.y,230*K,E+.06,'#ffffff')};
window.__fd3=FD;window.__fdR=R;window.__fdx={xX,xHook,hookAt,xSplash,xMaw,xLance,xRibbon,xTwister,xMoon,xTear,xImpact,xStorm,xHits,fdHit};
try{window.__kTint=kTint}catch(_){}
