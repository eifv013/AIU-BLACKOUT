/* ===== 2026-12-11 새 융합 연출 시안 3종 x 3안 (실험실 전용, TEST에는 넣지 않음) =====
   6차: ① 사용자가 보낸 참고 그림(붉은 할퀸 자국+보랏빛 연기+핏방울, 붉은 번개 회오리, 보랏빛 불꽃 찌르기, 소울모 소용돌이)
   ② 핀터레스트(피 리본 소용돌이, 번개 테두리 균열, 잔해 도는 블랙홀, 번개 감긴 연기 회오리)
   ③ 우리 게임(어두운 맵, 역광 요원 그림, 통과한 멜트 불기둥: 칠한 질감 낱장을 겹침)과 비교
   ④ 단색 도형 칠 대신, 붓 결 질감(tools/skillfx/rough)과 기존 칠한 질감(연기, 불꽃, 그을음)을 겹쳐 그림 */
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
const xImpact=(x,y,S,col,dl,o={})=>{kS('flare_01','#ffffff',x,y-10,S*1.1,dl,.1,{s0:S*.4,a:.6});
 kS('scorch_03',col,x,y-12,S*1.7,dl,.36,{s0:S*.5,core:.15,ang:rnd(0,TAU),a:.6});kS('scorch_01',o.c2||col,x,y-12,S*1.6,dl+.03,.34,{s0:S*.4,ang:rnd(0,TAU),a:.6});
 for(let i=0;i<(o.spikes??5);i++){const sx=x+rnd(-.4,.4)*S;kS('flame_01',i%2?col:(o.c2||col),sx,y,S*rnd(1,1.5),dl+i*.025,.5,{anc:.92,sx:.55,ang:rnd(-.25,.25),s0:S*.3,a:.85,fin:.03,fout:.3,vy:-60})}
 kS('smoke_07','#3a3240',x,y,S*2.6,dl+.02,.7,{ground:1,blend:'source-over',sy:.4,s0:S*.6,a:.35,fout:.5,ease:3});kS('smoke_08','#2a2430',x,y-30,S*1.6,dl+.15,1.3,{blend:'source-over',s0:S*.8,a:.25,vy:-40,fin:.2,fout:.9});
 kSpray(x,y-10,34,o.dir??-Math.PI/2,o.spread??Math.PI,S*6,col,dl,{life:.45,L:34,g:500});kSpray(x,y-10,10,o.dir??-Math.PI/2,o.spread??Math.PI,S*7,'#ffffff',dl,{life:.22,L:40});kRocks(x,y,12,S*3.4,dl,{c1:o.r1||'#5a4a50',c2:o.r2||'#1a1018'});
 kS('scorch_02',o.dark||'#120008',x,y,S*3,dl+.02,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.5,a:.7,fin:.04,fout:.9});motes(x,y,S*1.4,30,[col,o.c2||col,'#ffffff'],dl,{T:1.4,v0:60,v1:170,sw:6});
 if(o.pal)xSplat(x,y,S*1.5,o.pal,dl);fdEnd(()=>{fuShake(1);hitStopFx(o.stop||46)},dl)};
// 검은 핵: 가장자리만 부드러운 칠흑 원판
R.fdCore=(c,o,q,age)=>{const fi=ease(age/.25),co=age>o.C?clamp((age-o.C)/.2,0,1):0,k=fi*(1-co);if(k<=0)return;const R=o.R*(.4+.6*fi)*(1-.85*co),x=o.x,y=o.y;c.save();c.translate(x,y);c.scale(1,o.sy||.62);c.globalCompositeOperation='source-over';c.globalAlpha=k;
 const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#000000');g.addColorStop(.72,'#000000');g.addColorStop(.88,'rgba(8,0,18,.85)');g.addColorStop(1,'rgba(8,0,18,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,TAU);c.fill();c.restore();c.globalAlpha=1};

// ===== 거친 질감 부품 =====
const RX=/*RX_TEX*/{};for(const n in RX){const im=new Image();im.onload=()=>{KIMG[n]=im};im.src=RX[n]}
// 납작하게 누른 채 도는 낱장(바닥에 깔린 소용돌이용): 눌림을 먼저, 회전을 나중에(기울어진 타원이 아니라 납작한 원판이 돎)
R.rS=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),tx=kTint(o.tex,o.col);if(!tx)return;const e=1-Math.pow(1-u,o.ease||2.2),S=(o.s0??o.s)+((o.s1??o.s)-(o.s0??o.s))*e,f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01||S<=0)return;
 c.save();c.globalCompositeOperation=o.blend||'lighter';c.globalAlpha=clamp(f,0,1);c.translate(o.x+(o.vx||0)*age,o.y+(o.vy||0)*age);c.scale(o.sx||1,o.sy||1);c.rotate((o.ang||0)+(o.spin||0)*age);c.drawImage(tx,-S/2,-S/2,S,S);c.restore();c.globalAlpha=1};
const rS=(tex,col,x,y,s,dl,dur,o={})=>add({k:'rS',tex,col,x,y,s,dur,delay:dl||0,t:3,...o});
const PR={dk:'#1c0207',col:'#d4102c',lt:'#ff9aa8',smk:'#2a0818'},PR2={dk:'#260409',col:'#ff2a44',lt:'#ffc2ca',smk:'#2a0818'},PV={dk:'#0b041c',col:'#7a46ff',lt:'#e2d4ff',smk:'#1a0c34'},PV2={dk:'#120828',col:'#a77bff',lt:'#f2eaff',smk:'#1a0c34'},PW={dk:'#161a28',col:'#a9b6e8',lt:'#ffffff',smk:'#3a3e4e'},PWR={dk:'#200610',col:'#ff3046',lt:'#ffd0d6',smk:'#2a1018'};
// 찢긴 자국(gash): 참고 — 붉은 할퀸 자국. 겉은 보랏빛이 번지는 검붉은 찢김(가시 돋친 가장자리), 안은 붉은 살, 가운데 검은 틈, 틈 양옆이 가장 뜨겁게 빛남, 끝에서 피가 흘러내림
// 휘두른 칼선을 따라 허공이 찢기듯: 길이 방향으로 빠르게 열리고(s0→s), 잠깐 머물다 연기를 남기며 사라짐. (x,y)=자국 가운데, ang=자국 방향(0=세로)
const GP={o:'#2a0626',m:'#a00c22',c:'#ff2a40',k:'#120002',g:'#7a1aa8',smk:'#2a0818'},GV={o:'#14082e',m:'#5a2ad0',c:'#c8a8ff',k:'#05000c',g:'#6a3cff',smk:'#1a0c34'},GW={o:'#262a3a',m:'#8a94b8',c:'#ffffff',k:'#141824',g:'#9aa8ff',smk:'#3a3e4e'},GWR={o:'#2a0a14',m:'#b01426',c:'#ffd0d6',k:'#160206',g:'#ff3046',smk:'#2a1018'};
const xGash=(x,y,ang,L,pal,dl,o={})=>{const v=o.v??(Math.random()*3|0),g='gash'+v,dur=o.dur||.55,fo=o.fo||.28,sx=o.sx??(o.w||1),base={ang:ang+(o.tilt||0),s0:L*(o.open??.35),ease:5,fin:.02,fout:fo,sx,vx:o.vx,vy:o.vy,spin:o.spin};
 kS(g+'_o',pal.g,x,y,L*1.04,dl,dur,{...base,sx:sx*1.3,a:.24,fout:fo*1.3});kS(g+'_o',pal.o,x,y,L,dl,dur,{...base,blend:'source-over',a:.9});kS(g+'_m',pal.m,x,y,L,dl,dur,{...base,blend:'source-over',a:.95});
 kS(g+'_c',pal.c,x,y,L,dl,dur*.85,{...base,a:.95,fout:fo*.8});if(pal.k)kS(g+'_k',pal.k,x,y,L,dl,dur,{...base,blend:'source-over',a:.85});
 if(o.smoke!==0){for(let i=0;i<2;i++){const s=rnd(-.3,.3);kS(i?'flame_04':'flame_02',i?pal.g:pal.smk,x-Math.sin(ang)*L*s,y+Math.cos(ang)*L*s,L*.42,dl+.05+i*.04,.8,{blend:i?'lighter':'source-over',ang:rnd(0,TAU),spin:rnd(-.8,.8),a:i?.22:.55,fin:.08,fout:.5,vy:-24,s0:L*.2})}}
 if(o.drops!==0)kSpray(x+Math.sin(ang)*L*.2,y+L*.2,o.nd||6,Math.PI/2,.5,L*1.2,pal.m,dl+.08,{life:.55,L:9,g:700})};
// 할퀸 자국 셋(나란히)
const xClaw=(x,y,ang,L,pal,dl,o={})=>{for(let i=-1;i<=1;i++){const off=i*L*.2;xGash(x+Math.cos(ang)*off,y+Math.sin(ang)*off,ang,L*(1-Math.abs(i)*.12),pal,dl+(i+1)*.03,{...o,v:(i+1)%3,smoke:i===0?o.smoke:0,nd:3})}};
// X 찢김: 자국 둘이 표적 위에서 교차
const xXg=(x,y,L,pa,pb,dl,o={})=>{xGash(x,y,-Math.PI/4,L,pa,dl,{dur:.7,fo:.35,nd:10,...o});xGash(x,y,Math.PI/4,L,pb,dl+.06,{dur:.7,fo:.35,nd:10,...o})};
// 핏방울 튐: 별 모양 튐(짙은 바탕 + 색) + 흩어진 방울 + 떨어지는 방울
const xSplat=(x,y,S,pal,dl,o={})=>{const v=Math.random()<.5?0:1,ang=rnd(0,TAU);kS('splat'+v,pal.dk,x,y,S,dl,1.1,{blend:'source-over',ang,s0:S*.35,ease:5,a:.88,fout:.6,ground:o.air?0:1,sy:o.air?1:.6});kS('splat'+v,pal.col,x,y,S,dl,.7,{ang,s0:S*.35,ease:5,a:.42,fout:.45,ground:o.air?0:1,sy:o.air?1:.6});
 kS('dirt_01',pal.col,x,y-6,S*.9,dl+.02,.5,{ang:rnd(0,TAU),s0:S*.3,ease:5,a:.5,fout:.35});kSpray(x,y-8,14,-Math.PI/2,1.5,S*4.5,pal.col,dl,{life:.55,L:9,g:700});kSpray(x,y-8,6,-Math.PI/2,1.3,S*5,pal.lt,dl,{life:.3,L:14})};
// 블랙홀: 칠흑 핵 둘레로 거친 붓 결 팔(뒤 겹은 크고 느리게, 앞 겹은 가늘고 빠르게)이 납작하게 깔린 채 감겨 돎. 둘레 연기 원판, 핵 가장자리 한쪽만 밝음, 끝에 한 점으로 무너짐
const xMaw=(x,y,R,dl,dur,pal,o={})=>{const sy=o.sy??.62,C=dur-.22,sg=o.rev?-1:1;
 // 칠흑 연기 원판(덩어리진 연기, 서로 반대로 돎) → 그 위에 흐린 회전 자국 한 겹 → 핵 둘레의 거친 빛(그을음 질감) → 칠흑 핵 → 핵 가장자리에 튀는 전기, 빨려 드는 파편
 rS('smoke_08',pal.dk,x,y,R*3.4,dl,dur,{blend:'source-over',sy,spin:sg*1.6,a:.8,fin:.25,fout:.3,s0:R*1.6,ease:3});rS('smoke_07',pal.smk,x,y,R*3,dl+.03,dur,{blend:'source-over',sy,spin:-sg*1.2,ang:1,a:.65,fin:.25,fout:.3,s0:R*1.4});rS('smoke_04',pal.dk,x,y,R*2.4,dl+.05,dur,{blend:'source-over',sy,spin:sg*2.4,ang:2,a:.7,fin:.25,fout:.3,s0:R*1.2});
 rS('twirl_02',pal.col,x,y,R*2.6,dl+.05,dur,{sy,spin:-sg*4,a:.55,fin:.25,fout:.3,s0:R*3,ease:3,sx:sg});rS('twirl_03',pal.lt,x,y,R*2,dl+.08,dur,{sy,spin:-sg*5.5,ang:2,a:.32,fin:.25,fout:.3,s0:R*2.4,ease:3,sx:sg});
 rS('scorch_03',pal.col,x,y,R*1.5,dl+.05,dur-.05,{sy,spin:sg*3,a:.6,fin:.2,fout:.25});rS('scorch_01',pal.lt,x,y,R*1.05,dl+.08,dur-.1,{sy,spin:-sg*4,a:.45,fin:.2,fout:.25});
 add({k:'fdCore',x,y,R:R*.42,sy:sy*1.15,C,dur,delay:dl+.04,t:3});
 for(let i=0;i<Math.round(dur*9);i++){const an=rnd(0,TAU),rr=R*rnd(.4,.62);kS(['spark_01','spark_02','spark_03'][i%3],pal.lt,x+Math.cos(an)*rr,y+Math.sin(an)*rr*sy,R*rnd(.45,.75),dl+.15+rnd(0,dur-.35),.1,{ang:an+Math.PI/2,a:.85,fout:.05})}
 add({k:'fdSuck',x,y,R:R*3,n:52,dur:dur-.05,delay:dl,col:pal.col,t:3});for(let i=0;i<10;i++){const an=rnd(0,TAU),rr=R*rnd(1.6,2.4),d=dl+rnd(0,dur*.6);kS('dirt_01',pal.dk,x+Math.cos(an)*rr,y+Math.sin(an)*rr*sy,R*.5,d,.6,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-4,4),vx:-Math.cos(an)*rr*1.5,vy:-Math.sin(an)*rr*sy*1.5,a:.85,fin:.1,fout:.2})}
 kS('circle_05','#000000',x,y,R*1.2,dl+C-.02,.16,{blend:'source-over',s0:R*2,s1:R*.15,a:.9,sy})};
// 공간 균열: 찢긴 칠흑 틈(들쭉날쭉한 질감) + 틈 둘레에 번지는 색 + 가장자리를 따라 튀는 전기 + 새는 연기. 탁 닫힐 때 짧게 번쩍
const xRift=(x,y,ang,L,dl,dur,pal)=>{const a=ang-Math.PI/2,cl=dl+dur-.1;
 kS('rift0',pal.col,x,y,L*2.2,dl,dur,{ang:a,sx:1,s0:L*.6,ease:4,a:.55,fin:.05,fout:.12});kS('rift0',pal.dk,x,y,L*2.1,dl,dur,{blend:'source-over',ang:a,sx:.75,s0:L*.6,ease:4,a:.95,fin:.05,fout:.1});kS('rift0','#000000',x,y,L*2,dl,dur,{blend:'source-over',ang:a,sx:.5,s0:L*.6,ease:4,a:1,fin:.05,fout:.1});
 const n=Math.round(dur*14);for(let i=0;i<n;i++){const s=rnd(-.8,.8),sd=i%2?1:-1,px=x+Math.cos(ang)*L*s-Math.sin(ang)*sd*7,py=y+Math.sin(ang)*L*s*SQ+Math.cos(ang)*sd*6;kS('bolt'+(i%3),i%3?pal.col:pal.lt,px,py,L*rnd(.3,.55),dl+.08+i*(dur-.18)/n,.1,{ang:ang+sd*rnd(.5,1.3),a:.9,fout:.05})}
 for(let i=0;i<6;i++){const s=rnd(-.7,.7);kS('flame_02',pal.smk,x+Math.cos(ang)*L*s,y+Math.sin(ang)*L*s*SQ,L*.45,dl+.1+i*.06,dur*.9,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-1,1),a:.6,fin:.1,fout:.35,vy:-20})}
 kS('spark_06',pal.lt,x,y,L*2,cl,.12,{ang:a,sx:.6,a:.9,fout:.08});kSpray(x,y,18,ang+Math.PI/2,.4,620,pal.lt,cl,{life:.3,L:24});kSpray(x,y,18,ang-Math.PI/2,.4,620,pal.col,cl,{life:.3,L:24})};
// 연기 회오리(번개 감김): 납작한 소용돌이 고리를 층층이 쌓아 위로 갈수록 넓게, 층마다 반대로 돎. 안에서 번개가 번쩍
const xTwister=(x,y,H,R0,R1,dl,dur,pal,o={})=>{const nL=o.n||9,sy=.3;for(let i=0;i<nL;i++){const u=i/(nL-1),h=H*u,r=R0+(R1-R0)*u*u,t=['twirl_01','twirl_02','twirl_03'][i%3],sp=(i%2?1:-1)*(7-u*2);
  rS(t,i%3?pal.smk:pal.dk,x,y-h,r*2.3,dl+i*.03,dur,{blend:'source-over',sy,spin:sp,ang:rnd(0,TAU),a:.75,fin:.2,fout:.3,s0:r*1.2});rS(t,pal.col,x,y-h,r*2.1,dl+i*.03,dur,{sy,spin:sp*1.1,ang:rnd(0,TAU),a:.35,fin:.2,fout:.3,s0:r*1.1});if(i%2)rS('sband'+(i%4>1?1:0),pal.lt,x,y-h,r*2,dl+i*.03,dur,{sy:sy*1.3,spin:sp,a:.22,fin:.2,fout:.3})}
 const nb=Math.round(dur*(o.bolts||8));for(let i=0;i<nb;i++){const u=rnd(.1,.9);kS('bolt'+(i%3),i%2?(o.bc||pal.col):pal.lt,x+rnd(-.6,.6)*(R0+(R1-R0)*u*u),y-H*u,H*rnd(.35,.6),dl+.15+i*(dur-.3)/nb,.1,{ang:rnd(-.6,.6),a:.95,fout:.05})}
 rS('smoke_07',pal.smk,x,y,R1*2.4,dl,dur+.3,{blend:'source-over',sy:.35,spin:2,a:.5,fin:.2,fout:.5,s0:R0*2});kEmit('dirt_01',pal.smk,x,y,10,dl,{v:-R1*2,life:dur*.8,s:R0*.8,stag:dur*.6,spread:Math.PI,blend:'source-over',a:.7,fy:.4})};
// 바람 창(빛줄기): 늘인 빛 질감 + 전기 줄기 + 번개 갈래가 줄기를 따라 튐(빔에는 파직파직)
const xBeam=(x0,y0,x1,y1,W,pal,dl,dur=.3)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),a=Math.atan2(dy,dx),mx=(x0+x1)/2,my=(y0+y1)/2;
 kS('trace_01',pal.col,mx,my,L*1.05,dl,dur,{ang:a+Math.PI/2,sx:W/26,a:.9,fin:.03,fout:dur*.6});kS('trace_01',pal.lt,mx,my,L,dl,dur*.7,{ang:a+Math.PI/2,sx:W/70,a:1,fin:.03,fout:dur*.5});kS('spark_07',pal.lt,mx,my,L*1.02,dl+.02,dur*.8,{ang:a,sy:W/40,a:.9,fout:dur*.5});
 for(let i=0;i<4;i++){const s=rnd(.15,.9);kS('bolt'+(i%3),i%2?pal.col:pal.lt,x0+dx*s,y0+dy*s,W*rnd(4,7),dl+rnd(0,dur*.6),.08,{ang:a+Math.PI/2+rnd(-.7,.7),a:.9,fout:.04})}
 kSpray(x1,y1,10,a,.6,700,pal.lt,dl+.03,{life:.25,L:22})};

// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 1: 표적 위로 핏빛 일식 달이 떠오름 → 달빛을 따라 찢긴 핏빛 칼자국이 표적 둘레를 난도질(자국마다 핏방울) → 거대한 칼자국 둘이 X로 가르고 핏빛 폭발, 피 튐
FD.sc1=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=t.x,my=t.y-200*K;xMoon(mx,my,44*K,0,1.6);
 for(let i=0;i<14;i++){const d=.35+i*.045,an=rnd(0,TAU),r=rnd(.1,.8)*170*K,x=t.x+Math.cos(an)*r,y=t.y+Math.sin(an)*r*.55;(i%3?xGash:xClaw)(x,y,rnd(-1,1),rnd(110,150)*K,GP,d,{dur:.42,fo:.2,nd:4,smoke:i%3?0:1});if(i%3===0)xSplat(x,y,60*K,PR,d+.04)}
 for(let i=0;i<6;i++)fdHit(t.x,t.y,170*K,.4+i*.1,9*P,RED);
 const E=1.05;xXg(t.x,t.y,300*K,GP,GP,E);
 kEmit('flame_01',RED,mx,my,12,E,{v:300,life:.7,s:70*K,spread:Math.PI,g:400,a:.7});
 xImpact(t.x,t.y,110*K,RED,E+.12,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',stop:52,pal:PR});fdHit(t.x,t.y,220*K,E+.1,60*P,RED);xHits(t.x,t.y,220*K,E+.1,RED);
 for(let i=0;i<8;i++){const a=i/8*TAU+rnd(-.2,.2),r=rnd(60,190)*K,px=t.x+Math.cos(a)*r,py=t.y+Math.sin(a)*r*.5;xSplat(px,py,rnd(50,80)*K,i%2?PR:PR2,E+.18+r/K/1200)}
 kS('scorch_02','#1a0004',t.x,t.y,420*K,E+.1,2.2,{ground:1,blend:'source-over',ang:.3,sx:2,sy:.35,a:.65,fin:.04,fout:.9})};
// 2: 요원이 몸을 돌리며 찢긴 칼자국 셋을 연달아 휘두름(핏방울이 둥글게 흩뿌려짐) → 핏빛 칼자국 둘이 돌며 날아가 표적에서 교차 → 피 터짐
FD.sc2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,dir=Math.cos(a)>=0?1:-1;
 rS('smoke_08',PR.dk,p.x,p.y-10,250*K,0,.75,{blend:'source-over',sy:.6,spin:-dir*6,a:.75,fin:.08,fout:.4,s0:120*K,ease:3});rS('smoke_10',PR.smk,p.x,p.y-10,230*K,.03,.7,{blend:'source-over',sy:.6,spin:dir*5,a:.6,fin:.08,fout:.4,s0:110*K});rS('scorch_02',PR.col,p.x,p.y-10,200*K,.02,.5,{sy:.6,spin:-dir*8,a:.55,fin:.06,fout:.3,s0:90*K});kSpray(p.x,p.y-14,30,0,Math.PI,520,PR.col,.05,{life:.6,L:10,g:500});
 for(let r=0;r<3;r++){const an=a+(r-1)*1.1;xClaw(p.x+Math.cos(an)*80*K,p.y-14+Math.sin(an)*60*K,an,150*K,GP,.08+r*.1,{dur:.45,fo:.22})}
 xSplat(p.x,p.y,90*K,PR,.1);for(let i=0;i<3;i++)fdHit(p.x,p.y,170*K,.06+i*.13,12*P,RED);
 const L0=.45,fly=.26;for(const sd of [-1,1]){const sx=p.x+Math.cos(a+sd*.7)*90*K,sy=p.y+Math.sin(a+sd*.7)*72*K,ex=t.x+Math.cos(a+sd*1.2)*20*K,ey=t.y+Math.sin(a+sd*1.2)*16*K,va=Math.atan2(ey-sy,ex-sx);
  xClaw(sx,sy,va-Math.PI/2,110*K,GP,L0,{spin:sd*9,vx:(ex-sx)/fly,vy:(ey-sy)/fly,dur:fly+.04,fo:.05,open:.9,smoke:0,drops:0});
  for(let k=1;k<5;k++){const u=k/5;kS('flame_02',PR.smk,sx+(ex-sx)*u,sy+(ey-sy)*u,70*K,L0+fly*u,.6,{blend:'source-over',ang:rnd(0,TAU),a:.45,fin:.05,fout:.4,vy:-18});kSpray(sx+(ex-sx)*u,sy+(ey-sy)*u,3,va+Math.PI/2,1,260,PR.col,L0+fly*u,{life:.4,L:8,g:600})}}
 const E=L0+fly;xXg(t.x,t.y,280*K,GP,GP,E);
 xImpact(t.x,t.y,120*K,RED,E+.08,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:6,stop:52,pal:PR});fdHit(t.x,t.y,200*K,E+.06,60*P,RED);xHits(t.x,t.y,200*K,E+.06,RED)};
// 3: 표적 위에 핏빛 일식 달이 떠올라 끓음 → 달이 거대한 찢긴 칼자국이 되어 내리꽂힘(잔상) → 땅을 길게 가르며 할퀸 자국이 줄지어 터지고 피가 튐
FD.sc3=()=>{const t=fdT(),K=FK*1.25,P=FP,H=200*K,mx=t.x,my=t.y-H;xMoon(mx,my,48*K,0,.95);
 const F0=.9,fall=.13;for(let k=0;k<3;k++)xGash(mx,my+20*K,0,300*K*(1-k*.1),GP,F0+k*.016,{v:3,vy:(H-20*K)/fall,dur:fall+.06,fo:.05,open:.9,smoke:0,drops:0,w:1.3});
 const E=F0+fall;xGash(t.x,t.y-40*K,0,360*K,GP,E-.03,{v:3,dur:.6,fo:.3,nd:14,w:1.4});
 xImpact(t.x,t.y,130*K,RED,E,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:6,stop:56,pal:PR});fdHit(t.x,t.y,220*K,E,70*P,RED);xHits(t.x,t.y,220*K,E,RED,-Math.PI/2);
 kS('scorch_02','#120004',t.x,t.y,520*K,E,2.2,{ground:1,blend:'source-over',ang:0,sx:3,sy:.22,a:.8,fin:.03,fout:.9});
 for(let i=0;i<7;i++){const dx=(i-3)*58*K,d=E+.06+Math.abs(i-3)*.05;kS('flame_01',i%2?RED:'#a00c22',t.x+dx,t.y,(100+rnd(0,60))*K,d,.6,{anc:.92,sx:.5,a:.8,s0:30,fin:.04,fout:.35,vy:-50});kS('flame_02',PR.smk,t.x+dx,t.y-34*K,90*K,d+.05,.9,{blend:'source-over',a:.55,vy:-36,fin:.1,fout:.55,ang:rnd(-.3,.3)});if(i%2===0)xSplat(t.x+dx,t.y+6,60*K,PR,d);if(i%3===0)fdHit(t.x+dx,t.y,60*K,d,8*P,RED)}};

// ===== 이벤트 호라이즌 (레이즈 + 싱귤러) =====
// 1: 표적 자리에 거친 결의 팔이 감겨 도는 블랙홀이 열려 적과 빛 알갱이를 빨아들임 → 소용돌이를 가로질러 공간이 전기를 튀기며 찢어짐 → 한 점으로 짓눌렸다가 보랏빛 대폭발
FD.eh1=()=>{const t=fdT(),K=FK*1.25,P=FP,R=100*K;xMaw(t.x,t.y,R,0,1.32,PV);
 for(const d of [.12,.26,.4,.54,.68,.82,.96])fdPull(t.x,t.y,R*3.1,.17,d);for(let i=0;i<5;i++)fdHit(t.x,t.y,R*1.5,.25+i*.17,8*P,VIO);
 xRift(t.x,t.y,t.a+Math.PI/2+.3,R*1.5,.55,.62,PV);xRift(t.x,t.y,t.a+Math.PI/2-.9,R*1.1,.68,.5,PV2);
 const E=1.25;xImpact(t.x,t.y,R*1.3,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:4,stop:56});kEmit('flame_02',VIO,t.x,t.y,12,E,{v:420,life:.6,s:64*K,spread:Math.PI,a:.45});
 for(let i=0;i<8;i++){const an=i/8*TAU;kS(i%2?'spark_01':'spark_02',VIO2,t.x+Math.cos(an)*R*.9,t.y+Math.sin(an)*R*.55,R*1.1,E+.02+i*.015,.16,{ang:an,a:.9,fout:.08});kS('flame_02',PV.smk,t.x+Math.cos(an)*R*.9,t.y+Math.sin(an)*R*.55,R*1.1,E+.04,.8,{blend:'source-over',ang:rnd(0,TAU),a:.55,vx:Math.cos(an)*120,vy:Math.sin(an)*70-20,fin:.05,fout:.5})}
 fdHit(t.x,t.y,R*2.3,E,66*P,VIO2);xHits(t.x,t.y,R*2.3,E,VIO2)};
// 2: 공간이 세로로 거대하게 찢어지며 가장자리에서 전기가 튐 → 틈 한가운데서 블랙홀이 팔을 펼치며 돌아 적을 끌어들임 → 틈이 닫히며 위아래로 보랏빛이 뿜어 나오고 폭발
FD.eh2=()=>{const t=fdT(),K=FK*1.25,P=FP,R=80*K;xRift(t.x,t.y,Math.PI/2,R*1.6,0,1.35,PV);xRift(t.x,t.y,Math.PI/2+.14,R*1.15,.08,1.25,PV2);
 xMaw(t.x,t.y,R*.95,.3,1.05,PV2,{rev:true});for(const d of [.35,.5,.65,.8,.95,1.1])fdPull(t.x,t.y,R*3.2,.18,d);for(let i=0;i<5;i++)fdHit(t.x,t.y,R*1.5,.4+i*.17,8*P,VIO);
 const E=1.35;xBeam(t.x,t.y,t.x,t.y-R*4,R*.5,PV2,E,.35);xBeam(t.x,t.y,t.x,t.y+R*3,R*.5,PV,E,.35);
 xImpact(t.x,t.y,R*1.3,VIO,E+.04,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:3,stop:56});kEmit('flame_02',VIO,t.x,t.y,10,E,{v:380,life:.6,s:60*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*2.3,E+.04,66*P,VIO2);xHits(t.x,t.y,R*2.3,E+.04,VIO2)};
// 3: 표적 둘레에 작은 블랙홀 셋이 열려 적을 셋으로 갈라 모음 → 셋이 빛줄기(파직)를 끌며 가운데로 빨려 들어 거대한 블랙홀 하나로 합쳐짐 → 가로로 거대한 균열이 그어지며 붕괴
FD.eh3=()=>{const t=fdT(),K=FK*1.25,P=FP,R=150*K;
 for(let i=0;i<3;i++){const an=t.a+i*TAU/3,x=t.x+Math.cos(an)*R*.85,y=t.y+Math.sin(an)*R*.6;xMaw(x,y,48*K,i*.06,.8,PV);xBeam(x,y,t.x,t.y,16*K,PV2,.72+i*.03,.22);fdPull(x,y,R*.7,.3,.22+i*.06);fdHit(x,y,R*.5,.32+i*.06,12*P,VIO)}
 xMaw(t.x,t.y,112*K,.78,1.35,PV2);for(const d of [.82,.96,1.1,1.24,1.38])fdPull(t.x,t.y,R*2,.25,d);for(let i=0;i<3;i++)fdHit(t.x,t.y,R*.9,.9+i*.2,10*P,VIO);
 xRift(t.x,t.y,0,R*1.25,1.7,.5,PV);xRift(t.x,t.y,.12,R*.9,1.76,.44,PV2);const E=2.13;xImpact(t.x,t.y,R*.95,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:5,stop:60});
 kEmit('flame_02',VIO,t.x,t.y,12,E,{v:440,life:.6,s:64*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*1.6,E,74*P,VIO2);xHits(t.x,t.y,R*1.6,E,VIO2);kS('scorch_02','#0c0018',t.x,t.y,R*4,E,2,{ground:1,blend:'source-over',sx:2,sy:.35,a:.7,fin:.04,fout:.9})};

// ===== 레이저 윈드 (렌드 + 크로스컷) =====
// 1: 표적 둘레로 붉은 번개가 감긴 연기 회오리가 몰아치고 그 안에서 찢긴 칼바람 자국이 쏟아짐 → 거대한 X 베기와 바람 폭발
FD.rw1=()=>{const t=fdT(),K=FK*1.25,P=FP;xTwister(t.x,t.y+20*K,150*K,60*K,130*K,0,1.05,PW,{bc:PWR.col,bolts:10});
 for(let i=0;i<16;i++){const d=.08+i*.055,an=rnd(0,TAU),r=rnd(.1,.8)*150*K;xGash(t.x+Math.cos(an)*r,t.y-10+Math.sin(an)*r*.5,rnd(0,TAU),rnd(110,150)*K,i%4===3?GWR:GW,d,{dur:.34,fo:.16,smoke:0,drops:0,w:.8})}
 for(let i=0;i<7;i++)fdHit(t.x,t.y,150*K,.08+i*.12,7*P,'#ffffff');
 const E=1;xXg(t.x,t.y,290*K,GW,GWR,E,{smoke:0,drops:0});
 xImpact(t.x,t.y,110*K,'#e8ecff',E+.1,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.1,{v:520,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.4});fdHit(t.x,t.y,200*K,E+.08,54*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 2: 요원이 붉은 전기가 튀는 바람 창 일곱 줄기를 부채꼴로 쏘아 표적에 꽂음(지나간 자리 땅이 패임) → 꽂힌 자리에 작은 회오리가 솟고 거대한 X 베기
FD.rw2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a;kS('smoke_07','#b8bcc8',p.x,p.y,200*K,0,.6,{ground:1,blend:'source-over',sy:.5,s0:60*K,a:.35,fout:.4});
 for(let i=0;i<7;i++){const off=(i-3)*.3,sx=p.x+Math.cos(a+off)*60*K,sy=p.y-14+Math.sin(a+off)*48*K,ex=t.x,ey=t.y-12,dl=.04+Math.abs(i-3)*.04;xBeam(sx,sy,ex,ey,14*K,i%3===1?PWR:PW,dl,.28);
  for(let k=1;k<4;k++){const u=k/4;kS('scorch_02','#101018',sx+(ex-sx)*u,sy+(ey-sy)*u,56*K,dl+.09*u,1.2,{ground:1,blend:'source-over',ang:Math.atan2(ey-sy,ex-sx),sx:2,sy:.35,a:.35,fin:.04,fout:.8})}}
 for(let i=0;i<3;i++)fdHit(t.x,t.y,110*K,.18+i*.04,10*P,'#ffffff');xTwister(t.x,t.y+10*K,100*K,40*K,90*K,.2,.55,PW,{n:6,bc:PWR.col,bolts:10});const E=.42;
 xXg(t.x,t.y,280*K,GW,GWR,E,{smoke:0,drops:0});
 xImpact(t.x,t.y,115*K,'#e8ecff',E+.1,{c2:WNDV,dark:'#101018',spikes:0,stop:52,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,t.y-10,16,E+.1,{v:540,life:.7,s:70*K,spread:Math.PI,blend:'source-over',a:.4});fdHit(t.x,t.y,200*K,E+.08,58*P,'#ffffff');xHits(t.x,t.y,200*K,E+.08,'#ffffff')};
// 3: 표적 자리에 붉은 번개가 휘감긴 연기 회오리가 땅을 긁으며 높이 솟아오름(먼지와 파편이 휘말림) → 회오리가 터지며 찢긴 칼바람이 돌며 사방으로 흩어짐
FD.rw3=()=>{const t=fdT(),K=FK*1.25,P=FP;xTwister(t.x,t.y+10*K,260*K,40*K,130*K,0,1.15,PW,{n:12,bc:PWR.col,bolts:14});
 add({k:'fdSuck',x:t.x,y:t.y,R:240*K,n:50,dur:.9,col:WNDV,t:3});kRocks(t.x,t.y,10,260,.2,{c1:'#5a5a60',c2:'#1a1a20'});for(const d of [.12,.3,.48,.66])fdPull(t.x,t.y,240*K,.18,d);
 for(let i=0;i<7;i++)fdHit(t.x,t.y,130*K,.12+i*.12,8*P,'#ffffff');
 const E=1.08,cy=t.y-110*K;for(let i=0;i<10;i++){const an=i/10*TAU+rnd(-.3,.3),v=rnd(420,620);rS(i%2?'twirl_02':'twirl_03',i%3===2?PWR.col:'#d8dcec',t.x+Math.cos(an)*20*K,cy+Math.sin(an)*20*K*SQ,rnd(90,130)*K,E+rnd(0,.08),.45,{blend:i%3===2?'lighter':'source-over',spin:(i%2?1:-1)*12,ang:rnd(0,TAU),vx:Math.cos(an)*v,vy:Math.sin(an)*v*SQ,a:.75,fin:.03,fout:.3,s0:50*K});kS('bolt'+(i%3),i%2?PWR.col:'#ffffff',t.x+Math.cos(an)*60*K,cy+Math.sin(an)*40*K,90*K,E+rnd(0,.1),.09,{ang:an+Math.PI/2,a:.9,fout:.04})}
 xImpact(t.x,t.y,110*K,'#e8ecff',E,{c2:WNDV,dark:'#101018',spikes:0,stop:50,spread:Math.PI});kEmit('smoke_03','#c8ccd4',t.x,cy,18,E,{v:520,life:.8,s:80*K,spread:Math.PI,blend:'source-over',a:.4});fdHit(t.x,t.y,230*K,E+.06,56*P,'#ffffff');xHits(t.x,t.y,230*K,E+.06,'#ffffff')};
window.__fd3=FD;window.__fdR=R;window.__fdx={xGash,xClaw,xXg,xSplat,xMaw,xRift,xTwister,xBeam,xMoon,xTear,xImpact,xHits,fdHit,rS};
try{window.__kTint=kTint}catch(_){}
