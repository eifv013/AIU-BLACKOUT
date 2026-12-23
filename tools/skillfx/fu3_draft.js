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
const xHits=(x,y,R,dl,col,dir)=>{live().filter(e=>Math.hypot(e.x-x,e.y-y)<R+(e.r||0)).slice(0,10).forEach((e,i)=>{const d=dl+i*.012,an=dir??rnd(0,TAU),v=(Math.random()*3)|0,S=rnd(54,70);kS('blade'+v+'_g',col,e.x,e.y-12,S,d,.2,{ang:an,a:.55,fout:.12});kS('blade'+v+'_k','#0a0204',e.x,e.y-12,S,d,.2,{blend:'source-over',ang:an,a:.9,fout:.12});kS('blade'+v+'_r',col,e.x,e.y-12,S,d,.2,{ang:an,a:.95,fout:.12});kS('flare_01',col,e.x,e.y-12,46,d,.14,{s0:16,a:.55,fout:.1});kSpray(e.x,e.y-12,4,an+Math.PI/2,.9,260,col,d,{life:.25,L:4,g:500})})};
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
 kSpray(x,y-10,34,o.dir??-Math.PI/2,o.spread??Math.PI,S*6,col,dl,{life:.45,L:34,g:500});kSpray(x,y-10,10,o.dir??-Math.PI/2,o.spread??Math.PI,S*7,'#ffffff',dl,{life:.22,L:40});if(o.rocks!==0)kRocks(x,y,12,S*3.4,dl,{c1:o.r1||'#5a4a50',c2:o.r2||'#1a1018'});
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
// 칼날 궤적(slS): 참고 — 핀터레스트 검 궤적 질감(뾰족하고 가장 밝은 머리, 결 따라 찢어지며 연기처럼 흩어지는 꼬리), 붉은 검 궤적 호, 불티 궤적.
// 궤적 질감을 호를 따라 잘게 잘라 휘어 그림. 머리가 호를 따라 달려 나가며 꼬리를 끌고(T), 끝에 닿으면 꼬리가 머리 쪽으로 말려 들며 사라짐(fo).
// (x,y)=호 중심, r=반지름, a0=시작 각, sw=휩쓸 각(부호=방향), th=칼날 두께(px), Lf=꼬리 길이(휩쓴 각 대비), sy=납작함, vr=반지름 늘어남, vx/vy=호 전체 이동
// 호에 맞춰 질감을 극좌표로 한 번 구워 둠(조각 이음매 없음) → 매 프레임 구운 그림을 호 중심으로 돌려 머리가 달려 나가게 하고, 시작 각 앞쪽은 잘라 냄
const SLPX=new Map(),slPx=(n,col)=>{const k=n+col;let d=SLPX.get(k);if(d)return d;const tx=kTint(n,col);if(!tx)return null;d=tx.getContext('2d').getImageData(0,0,256,256).data;SLPX.set(k,d);return d};
const slBake=o=>{const H=o.th/.16,sg=o.sw>=0?1:-1,aw=Math.abs(o.sw),Lf=o.Lf||.85,out=[],PX=[],Q4=[],r0=o.r-H*.3,r1=o.r+H*.3;
 // 호가 차지하는 범위만 구움
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let k=0;k<=32;k++){const a=o.a0+o.sw*k/32;for(const rr of [r0,r1]){const px=Math.cos(a)*rr,py=Math.sin(a)*rr;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py)}}
 x0-=4;y0-=4;x1+=4;y1+=4;const w=x1-x0,h=y1-y0,Q=Math.min(1.2,420/Math.max(w,h)),CW=Math.ceil(w*Q)+1,CH=Math.ceil(h*Q)+1;
 for(const [sfx,col,bl,al] of o.L){const px=slPx(o.tex+sfx,col);if(!px)return null;const cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const g=cv.getContext('2d'),im=g.createImageData(CW,CH);PX.push(px);Q4.push([g,im]);out.push([cv,bl,al])}
 for(let y=0;y<CH;y++){const dy=y0+y/Q;for(let x=0;x<CW;x++){const dx=x0+x/Q,rad=Math.sqrt(dx*dx+dy*dy);if(rad<r0||rad>r1)continue;const v=.5-sg*(rad-o.r)/H;
   let d=(Math.atan2(dy,dx)-o.a0)*sg;d=((d%TAU)+TAU)%TAU;const pos=d/aw;if(pos>1)continue;const u=1-(1-pos)/Lf;if(u<=0||u>=1)continue;
   const tx=u*255,ty=v*255,ix=tx|0,iy=ty|0,fx=tx-ix,fy=ty-iy,i00=(iy*256+ix)*4,i10=i00+4,i01=i00+1024,i11=i01+4,o4=(y*CW+x)*4;
   for(let l=0;l<PX.length;l++){const px=PX[l],a=(px[i00+3]*(1-fx)+px[i10+3]*fx)*(1-fy)+(px[i01+3]*(1-fx)+px[i11+3]*fx)*fy;if(a<1)continue;const q=Q4[l][1].data;q[o4]=px[i00];q[o4+1]=px[i00+1];q[o4+2]=px[i00+2];q[o4+3]=a}}}
 Q4.forEach(([g,im])=>g.putImageData(im,0,0));
 return {L:out,ox:x0,oy:y0,w,h,rb:o.r,Rr:r1*1.3}};
// 같은 모양(휩쓴 각, 두께 비)은 한 번만 구워 크기만 바꿔 씀(구울 때 두께를 일정하게 맞춤)
// 같은 모양은 한 번만 굽고 돌려 씀: 시작 각은 그릴 때 돌리고(굽기는 0도), 휩쓴 각과 두께 비는 몇 단계로 묶음 → 베기마다 새로 굽느라 멈추지 않게.
// 같은 섞기 방식의 층은 하나로 합쳐 그리는 수를 줄임
const SLBK=new Map(),RQ=[.06,.08,.11,.14,.18,.24,.32,.42],rqOf=x=>RQ.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),swOf=x=>Math.max(.25,Math.round(Math.abs(x)/.25)*.25),
slKey=(flat,tex,L,swq,rq,Lf)=>[flat?1:0,tex,JSON.stringify(L),swq.toFixed(2),rq.toFixed(2),Lf||.85].join('|'),
slMake=(flat,tex,L,swq,rq,Lf)=>{const k=slKey(flat,tex,L,swq,rq,Lf);let b=SLBK.get(k);if(b)return b;const rb=44/rq;b=slBake({tex,L,a0:0,sw:swq,r:rb,th:44,Lf});if(!b)return null;
 const G=[];for(const [c2,bl,al] of b.L){const last=G[G.length-1];if(last&&(flat||last.bl===bl)){last.g.globalCompositeOperation=bl;last.g.globalAlpha=al;last.g.drawImage(c2,0,0)}
  else{const cv=document.createElement('canvas');cv.width=c2.width;cv.height=c2.height;const g=cv.getContext('2d');g.globalCompositeOperation=bl==='lighter'&&!flat?'source-over':bl;g.globalAlpha=al;g.drawImage(c2,0,0);G.push({cv,g,bl:flat?'source-over':bl})}}
 b.L=G.map(q=>[q.cv,q.bl,1]);SLBK.set(k,b);return b},
// 휩쓴 각은 0.25 단위, 두께 비는 정해 둔 단계로 묶고, 방향(부호)은 그릴 때 뒤집어 씀 → 같은 그림을 여러 번 재사용
slGet=o=>{const swq=swOf(o.sw),rq=rqOf(o.th/o.r),b=slMake(o.flat,o.tex,o.L,swq,rq,o.Lf);return b?{...b,rb:44/rq}:null};
// 미리 굽기: 쓰일 모양을 놀고 있을 때 하나씩 구워 둠(첫 베기에서 멈추지 않게)
const SLQ=[],slWarm=(tex,L,sws,Lf)=>{for(const v of [0,1,2])for(const sw of sws)for(const rq of RQ.slice(0,6))SLQ.push([0,tex+v,L,sw,rq,Lf])},
 slPump=()=>{let n=0;while(SLQ.length&&n<2){const q=SLQ[0];if(!slPx(q[1]+q[2][0][0],q[2][0][1])){setTimeout(slPump,300);return}slMake(...q);SLQ.shift();n++}if(SLQ.length)setTimeout(slPump,40)};
R.slS=(c,o,q,age)=>{const T=o.T||.14,fo=o.fo||.22,h=clamp(age/T,0,1),hh=1-Math.pow(1-h,2.2),ex=age>T+(o.hold||0)?clamp((age-T-(o.hold||0))/fo,0,1):0;if(ex>=1)return;
 if(!o.bk){o.bk=slGet(o);if(!o.bk)return}const {L,ox,oy,w:bw,h:bh,rb,Rr}=o.bk,cx=o.x+(o.vx||0)*age,cy=o.y+(o.vy||0)*age,sc=(o.r+(o.vr||0)*age)/rb,sg=o.sw>=0?1:-1;
 const a1=o.a0+o.sw*hh,a0=o.a0+o.sw*Math.min(hh,ex*1.05)*(ex>0?1:0);c.save();c.translate(cx,cy);c.scale(sc,(o.sy||1)*sc);
 c.rotate(o.a0+(o.sw*(hh-1)+o.sw*ex*.12));if(o.sw<0)c.scale(1,-1);
 for(const [cv,bl,al] of L){c.globalCompositeOperation=bl;c.globalAlpha=clamp(al*(1-ex)*Math.min(1,h*3),0,1);c.drawImage(cv,ox,oy,bw,bh)}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
// 점 (x,y)를 지나 방향 ang으로 길이 L만큼 그어지는 살짝 휜 베기(휨 cv 라디안). 휜 방향 bd=±1
// 예약 연출은 미리 목록에 넣지 않고 그때 넣음(연출 개수 제한 200에 걸려 뒤 연출이 사라지지 않게)
const at=(d,fn)=>d<=.02?fn():fdEnd(fn,d);
const arcThru=(x,y,ang,L,cv,bd)=>{const r=L/cv,nx=-Math.sin(ang)*bd,ny=Math.cos(ang)*bd,cx=x-nx*r,cy=y-ny*r,am=Math.atan2(ny,nx),sw=-bd*cv;return {cx,cy,r,a0:am-sw/2,sw}};
const SL={r:[['_b','#1c0207','source-over',.75],['_b','#c80c26','lighter',.9],['_e','#ff4a5c','lighter',.95],['_c','#fff0ee','lighter',1]],
 v:[['_b','#0b041c','source-over',.75],['_b','#6a36f0','lighter',.9],['_e','#b896ff','lighter',.95],['_c','#ffffff','lighter',1]],
 w:[['_b','#060c1c','source-over',.65],['_b','#1a8ad8','lighter',.85],['_e','#7ae8ff','lighter',.95],['_c','#ffffff','lighter',1]],
 wr:[['_b','#200610','source-over',.7],['_b','#e01a34','lighter',.9],['_e','#ff7080','lighter',.95],['_c','#fff0f0','lighter',1]]};
const SLC={r:['#d4102c','#ff9aa8','#2a0818'],v:['#7a46ff','#e2d4ff','#1a0c34'],w:['#3ac8ff','#e0fbff','#1a2a3e'],wr:['#ff3046','#ffd0d6','#2a1018']};
// 칼날 휘두름: 궤적 + 지나간 자리에 남는 연기, 머리에서 튀는 불티, 끝에서 흩어지는 불티
const xSlash=(x,y,r,a0,sw,th,pk,dl,o={})=>{const T=o.T||.14,v=o.v??(Math.random()*3|0),sy=o.sy??.72,[col,lt,smk]=SLC[pk];
 add({k:'slS',tex:'trail'+v,L:SL[pk],x,y,r,a0,sw,th,T,fo:o.fo||.24,hold:o.hold||0,Lf:o.Lf||.85,sy,sp:o.sp||0,vr:o.vr,vx:o.vx,vy:o.vy,dur:T+(o.hold||0)+(o.fo||.24)+.02,delay:dl,t:3});
 if(o.fx===0)return;const n=o.n??4;for(let i=0;i<n;i++){const u=(i+1)/(n+1),ph=a0+sw*u,px=x+Math.cos(ph)*r+(o.vx||0)*T*u,py=y+Math.sin(ph)*r*sy+(o.vy||0)*T*u,tg=ph+(sw>=0?1:-1)*Math.PI/2,d=dl+T*u;
  if(o.smoke!==0)kS('flame_02',smk,px,py,th*2.4,d+.03,.6,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-1,1),a:.5,fin:.06,fout:.4,vy:-22,s0:th});
  kSpray(px,py,o.ns??5,tg,.5,th*16,i%2?col:lt,d,{life:.3,L:12,g:200})}
 const pe=a0+sw,ex=x+Math.cos(pe)*r+(o.vx||0)*T,ey=y+Math.sin(pe)*r*sy+(o.vy||0)*T;kSpray(ex,ey,o.ne??8,pe+(sw>=0?1:-1)*Math.PI/2,.35,th*24,lt,dl+T,{life:.28,L:18})};
// 곧은 칼날(직선에 가까운 긴 베기): 점 (x,y)를 지나고 방향 ang, 길이 L
const xCut=(x,y,ang,L,th,pk,dl,o={})=>{const r=L*1.6,sw=(o.dir||1)*L/r,nx=-Math.sin(ang)*(o.dir||1),ny=Math.cos(ang)*(o.dir||1),sy=1;
 xSlash(x-nx*r,y-ny*r,r,Math.atan2(ny,nx)-sw/2,sw,th,pk,dl,{sy,Lf:.95,...o})};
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
 for(let i=0;i<Math.round(dur*4);i++){const an=rnd(0,TAU),rr=R*rnd(.4,.62);kS(['spark_01','spark_02','spark_03'][i%3],pal.lt,x+Math.cos(an)*rr,y+Math.sin(an)*rr*sy,R*rnd(.45,.75),dl+.15+rnd(0,dur-.35),.1,{ang:an+Math.PI/2,a:.85,fout:.05})}
 add({k:'fdSuck',x,y,R:R*3,n:52,dur:dur-.05,delay:dl,col:pal.col,t:3});for(let i=0;i<5;i++){const an=rnd(0,TAU),rr=R*rnd(1.6,2.4),d=dl+rnd(0,dur*.6);kS('dirt_01',pal.dk,x+Math.cos(an)*rr,y+Math.sin(an)*rr*sy,R*.5,d,.6,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-4,4),vx:-Math.cos(an)*rr*1.5,vy:-Math.sin(an)*rr*sy*1.5,a:.85,fin:.1,fout:.2})}
 kS('circle_05','#000000',x,y,R*1.2,dl+C-.02,.16,{blend:'source-over',s0:R*2,s1:R*.15,a:.9,sy})};
// 공간 균열: 찢긴 칠흑 틈(들쭉날쭉한 질감) + 틈 둘레에 번지는 색 + 가장자리를 따라 튀는 전기 + 새는 연기. 탁 닫힐 때 짧게 번쩍
const xRift=(x,y,ang,L,dl,dur,pal,o={})=>{const a=ang-Math.PI/2,cl=dl+dur-.1;
 kS('rift0',pal.col,x,y,L*2.2,dl,dur,{ang:a,sx:1,s0:L*.6,ease:4,a:.55,fin:.05,fout:.12});kS('rift0',pal.dk,x,y,L*2.1,dl,dur,{blend:'source-over',ang:a,sx:.75,s0:L*.6,ease:4,a:.95,fin:.05,fout:.1});kS('rift0','#000000',x,y,L*2,dl,dur,{blend:'source-over',ang:a,sx:.5,s0:L*.6,ease:4,a:1,fin:.05,fout:.1});
 const n=Math.round(dur*(o.nb||14));for(let i=0;i<n;i++){const s=rnd(-.8,.8),sd=i%2?1:-1,px=x+Math.cos(ang)*L*s-Math.sin(ang)*sd*7,py=y+Math.sin(ang)*L*s*SQ+Math.cos(ang)*sd*6;kS('bolt'+(i%3),i%3?pal.col:pal.lt,px,py,L*rnd(.3,.55),dl+.08+i*(dur-.18)/n,.1,{ang:ang+sd*rnd(.5,1.3),a:.9,fout:.05})}
 for(let i=0;i<3;i++){const s=rnd(-.7,.7);kS('flame_02',pal.smk,x+Math.cos(ang)*L*s,y+Math.sin(ang)*L*s*SQ,L*.45,dl+.1+i*.06,dur*.9,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-1,1),a:.6,fin:.1,fout:.35,vy:-20})}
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
// 가시 검격(thorn): 참고 — 사용자가 보낸 검붉은 검격(검은 몸통, 가장자리가 붉게 타고, 꼬리 쪽으로 휜 가시). 휘두른 호를 따라 순식간에 그어짐
SL.t=[['_g','#a00616','lighter',.65],['_k','#0a0002','source-over',.97],['_t','#7a0814','source-over',.95],['_c','#e0101e','lighter',.9],['_u','#ff2a36','lighter',.75],['_r','#ff2a30','lighter',.95]];
const xThorn=(x,y,r,a0,sw,th,dl,o={})=>{const v=o.v??(Math.random()*3|0),T=o.T||.06,hold=o.hold??.12,fo=o.fo||.16,sy=o.sy??.75;
 add({k:'slS',tex:'blade'+v,L:SL.t,x,y,r,a0,sw,th,T,fo,hold,Lf:1,sy,dur:T+hold+fo+.02,delay:dl,t:3});
 for(let i=0;i<2;i++){const u=(i+1)/3,ph=a0+sw*u,px=x+Math.cos(ph)*r,py=y+Math.sin(ph)*r*sy,tg=ph+(sw>=0?1:-1)*Math.PI/2,d=dl+T*u;
  kSpray(px,py,6,tg,.6,th*14,i%2?'#ff2a30':'#ffb0a0',d,{life:.25,L:12,g:300});kS('smoke_07','#3a1a18',px,py,th*3.6,d+.04,.7,{blend:'source-over',ang:rnd(0,TAU),a:.45,fin:.06,fout:.45,vy:-30,s0:th*1.5})}
 const pe=a0+sw;kS('spark_06','#ff5048',x+Math.cos(pe)*r,y+Math.sin(pe)*r*sy,th*5,dl+T,.08,{ang:pe,a:.9,fout:.05})};
// 검붉은 보름달: 먹구름 속 칠흑 원판, 붉게 타는 테에서 가는 번개가 튀고, 아래로 가는 빛줄기를 표적에 떨어뜨림
const xEMoon=(x,y,Rm,tx,ty,dl,dur)=>{const S=Rm/.27,fo=.18;
 for(let i=0;i<3;i++)rS(['smoke_08','smoke_07','smoke_10'][i],i===1?'#2a1012':'#160608',x+(i-1)*Rm*1.1,y+rnd(-.2,.2)*Rm,Rm*rnd(3.4,4.4),dl,dur+.3,{blend:'source-over',spin:(i%2?1:-1)*.5,ang:rnd(0,TAU),a:.75,fin:.25,fout:.4,s0:Rm*2.5});
 kS('flare_01','#ff1020',x,y,Rm*7,dl,dur,{s0:Rm*3,a:.55,fin:.25,fout:fo});kS('circle_05','#a00010',x,y,Rm*4.2,dl,dur,{s0:Rm*2,a:.45,fin:.25,fout:fo});
 kS('emoon_k','#000000',x,y,S,dl,dur,{blend:'source-over',s0:S*.55,ease:4,fin:.15,fout:fo});kS('emoon_i','#6a0008',x,y,S,dl,dur,{s0:S*.55,ease:4,a:.8,fin:.15,fout:fo});
 kS('emoon_r','#ff2a24',x,y,S,dl,dur,{s0:S*.55,ease:4,fin:.15,fout:fo});kS('emoon_r','#ffd8c8',x,y,S,dl+.1,dur-.1,{s0:S*.6,ease:4,a:.55,fin:.2,fout:fo});
 const nl=Math.round(dur*6);for(let i=0;i<nl;i++)kS('emoon_l',i%3?'#ff2a24':'#ffc0b0',x,y,S*rnd(.98,1.06),dl+.15+i*(dur-.3)/nl,.09,{ang:rnd(0,TAU),a:rnd(.7,1),fout:.05});
 // 빛줄기: 달 아래에서 표적까지 가늘게 떨어짐(뿌리에 번개)
 const B=dl+.32,by0=y+Rm*1.02,L=ty-by0;kS('trace_01','#ff1a20',tx,by0+L/.7*.35,L/.7,B,dur-.32,{sx:.3,a:.95,fin:.08,fout:fo});kS('trace_01','#ffd0c8',tx,by0+L/.7*.35,L/.7,B+.03,dur-.35,{sx:.1,a:1,fin:.08,fout:fo});
 kS('flare_01','#ff2030',tx,ty-6,Rm*2.2,B+.06,dur-.38,{s0:Rm,a:.6,fin:.1,fout:fo});for(let i=0;i<5;i++)kS('bolt'+(i%3),'#ff3a30',tx+rnd(-8,8),by0+Rm*rnd(.2,1.6),Rm*rnd(1,1.6),B+.05+i*.07,.08,{ang:rnd(-.5,.5),a:.9,fout:.04})};
// 섬광(촹): 표적에서 길게 엇갈린 방추 둘 + 가운데 네 갈래 별 + 검붉은 번짐
const xFlash=(x,y,L,dl,o={})=>{const a1=o.a1??-.42,a2=o.a2??1.1,G=o.g||'#ff0820',B2=o.b||'#c00018',DK=o.dk||'#2a0408';
 kS('flare_01',G,x,y,L*1.4,dl,.5,{s0:L*.3,ease:6,a:.85,fout:.35});kS('circle_05',B2,x,y,L*.8,dl,.45,{s0:L*.2,ease:6,a:.6,fout:.3});kS('smoke_08',DK,x,y,L*1.1,dl+.03,.9,{blend:'source-over',s0:L*.4,ang:rnd(0,TAU),a:.55,fin:.05,fout:.6});
 for(const [a,k] of [[a1,1],[a2,.78]]){kS('spin_g',G,x,y,L*k*1.05,dl,.42,{ang:a,s0:L*k*.15,ease:7,a:1,fout:.3});kS('spin_g',G,x,y,L*k*1.05,dl,.42,{ang:a,sy:2.4,s0:L*k*.15,ease:7,a:.45,fout:.3});
  kS('spin_w','#ffffff',x,y,L*k,dl,.32,{ang:a,s0:L*k*.15,ease:7,a:1,fout:.2});kS('spin_k','#120002',x,y,L*k,dl,.32,{blend:'source-over',ang:a,s0:L*k*.15,ease:7,a:.95,fout:.2})}
 kS('star4g',G,x,y,L*.42,dl,.3,{s0:L*.1,ease:6,a:.9,fout:.22});kS('star4','#ffffff',x,y,L*.22,dl,.26,{s0:L*.06,ease:6,ang:.3,a:1,fout:.18});
 kSpray(x,y,30,0,Math.PI,L*2.4,G,dl,{life:.35,L:26});kSpray(x,y,12,0,Math.PI,L*3,'#ffffff',dl,{life:.2,L:34});fdEnd(()=>{fuShake(1);hitStopFx(o.stop||60)},dl)};
// ===== 스칼렛 크레센트 (세버 + 블러드 문) =====
// 2: 표적 위 먹구름 속에 검붉은 보름달이 떠오르고 빛줄기가 표적에 떨어짐 → 검붉은 섬광이 '촹' 터짐 → 검붉은 가시 검격이 촹촹창촹촹촹 몰아침 → 마지막 큰 검격과 폭발
FD.sc2=()=>{const t={x:p.x,y:p.y},K=FK*1.25,P=FP,mx=t.x,my=t.y-150*K;
 xEMoon(mx,my,40*K,t.x,t.y-8,0,.86);for(const d of [.4,.55,.7])fdHit(t.x,t.y,60*K,d,5*P,RED);
 const F=.74;xFlash(t.x,t.y-10,460*K,F);fdHit(t.x,t.y,190*K,F,30*P,RED);xHits(t.x,t.y,190*K,F,RED);
 kS('scorch_02','#140004',t.x,t.y,320*K,F,2.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.5,a:.75,fin:.04,fout:.9});
 // 난도질: 표적 위를 여러 방향으로 가로지르는 검붉은 가시 검격이 촹촹창촹촹촹 몰아침
 kS('circle_05','#5a0010',t.x,t.y-14,300*K,F+.1,.85,{s0:200*K,a:.45,fin:.08,fout:.35});rS('smoke_08','#1a0406',t.x,t.y-14,280*K,F+.1,.9,{blend:'source-over',spin:3,a:.5,fin:.08,fout:.4});
 const tm=[];{let tt=.1;for(let i=0;i<14;i++){tm.push(tt);tt+=rnd(.03,.065)}}const ag=tm.map(()=>rnd(-Math.PI,Math.PI));
 tm.forEach((d,i)=>at(F+d,()=>{const D=0,px=t.x+rnd(-55,55)*K,py=t.y-14+rnd(-40,40)*K,L=rnd(120,220)*K,sd=Math.random()<.5?1:-1,a=arcThru(px,py,ag[i],L,rnd(.5,.9),sd);
  xThorn(a.cx,a.cy,a.r,a.a0,a.sw,24*K,D,{v:i%3,sy:1,hold:.07});fdHit(t.x,t.y,120*K,D+.03,9*P,RED);
  kS('flare_01','#ff3040',px,py,80*K,D+.04,.07,{s0:30*K,a:.65,fout:.05});kSpray(px,py,10,ag[i]+Math.PI/2*sd,.5,420,'#ff2a30',D+.03,{life:.3,L:10,g:500});if(i%3===0)kRocks(px,t.y,4,180,D+.03,{c1:'#5a3a3a',c2:'#1a0a0a'})}));
 const E=F+.8;for(const [ang,dd,v] of [[rnd(-.6,.6),0,2],[rnd(1.9,2.6),.09,0],[rnd(-2.6,-1.9),.16,1]])at(E+dd,()=>{const a=arcThru(t.x+rnd(-20,20)*K,t.y-16+rnd(-15,15)*K,ang,rnd(260,320)*K,.6,Math.random()<.5?1:-1);xThorn(a.cx,a.cy,a.r,a.a0,a.sw,34*K,0,{v,sy:1,T:.08,hold:.14,fo:.26})});
 at(E+.22,()=>{xImpact(t.x,t.y,130*K,RED,0,{c2:'#ff8090',dark:'#1a0004',r1:'#6a3a40',r2:'#2a0a10',spikes:6,stop:56,pal:PR});fdHit(t.x,t.y,220*K,0,46*P,RED);xHits(t.x,t.y,220*K,0,RED)});};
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
 // 마지막: 공간이 십자로 찢어짐(두 균열이 엇갈림) → 균열을 따라 보랏빛 불길과 공간 조각이 튀고, 사방 적에게 번개가 뻗음
 at(1.68,()=>{const X0=0;const D1=.62,D2=-.62;
 // 십자 가운데에서 밝은 번개가 파지지직(흰빛, 연보라, 촘촘히)
 for(let i=0;i<22;i++)at(.04+i*.022,()=>{const an=rnd(0,TAU),rr=R*rnd(0,.35);kS('bolt'+(i%3),i%3?'#ffffff':'#d8c4ff',t.x+Math.cos(an)*rr,t.y+Math.sin(an)*rr*SQ,R*rnd(.5,.95),0,.07,{ang:rnd(0,TAU),a:1,fout:.04});if(i%4===0)kS('spark_05','#efe6ff',t.x+rnd(-.2,.2)*R,t.y+rnd(-.15,.15)*R,R*.7,0,.06,{ang:rnd(0,TAU),a:.9,fout:.04})});
 kS('flare_01','#b48cff',t.x,t.y,R*1.4,0,.55,{s0:R*.8,a:.55,fin:.05,fout:.3});xRift(t.x,t.y,D1,R*1.25,X0,.52,PV,{nb:24});xRift(t.x,t.y,D1+.1,R*.9,X0+.05,.46,PV2,{nb:10});xRift(t.x,t.y,D2,R*1.2,X0+.12,.44,PV,{nb:24});xRift(t.x,t.y,D2-.1,R*.85,X0+.16,.4,PV2,{nb:10});
 for(let i=0;i<8;i++){const a=i%2?D1:D2,s2=rnd(-1,1)*R,px=t.x+Math.cos(a)*s2,py=t.y+Math.sin(a)*s2*SQ;kS('dirt_03',i%2?'#05000c':'#c8a8ff',px,py,R*rnd(.16,.26),X0+.12+i*.03,.6,{blend:i%2?'source-over':'lighter',ang:rnd(0,TAU),spin:rnd(-9,9),vx:rnd(-260,260),vy:rnd(-220,120),a:.95,fout:.25})}
 live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<R*2.4).slice(0,4).forEach((e,i)=>xBeam(t.x,t.y,e.x,e.y-10,4*K,PV2,X0+.16+i*.04,.2));});
 const E=2.13;xFlash(t.x,t.y-6,R*2.2,E-.02,{a1:Math.PI/4,a2:-Math.PI/4,stop:40,g:'#8a3cff',b:'#4a1cc0',dk:'#0c0420'});xImpact(t.x,t.y,R*.95,VIO,E,{c2:VIO2,dark:'#0c0018',r1:'#4a3a6a',r2:'#1a1028',spikes:5,stop:60});
 kEmit('flame_02',VIO,t.x,t.y,6,E,{v:440,life:.6,s:64*K,spread:Math.PI,a:.45});fdHit(t.x,t.y,R*1.6,E,74*P,VIO2);xHits(t.x,t.y,R*1.6,E,VIO2);kS('scorch_02','#0c0018',t.x,t.y,R*4,E,2,{ground:1,blend:'source-over',sx:2,sy:.35,a:.7,fin:.04,fout:.9})};

// 회오리 띠(twS): 결 있는 칼바람 띠를 납작한 고리로 구워, 높이마다 빠르게 돌림. 참고 — 사용자가 보낸 회오리(위로 넓어지는 깔때기, 흰 빛 띠와 짙은 파란 결이 감겨 돎, 찢어진 조각이 튐)
R.twS=(c,o,q,age)=>{if(!o.bk){o.bk=slGet(o);if(!o.bk)return}const {L,ox,oy,w,h,rb}=o.bk,f=clamp(age/(o.fin||.2),0,1)*clamp((o.dur-age)/(o.fo||.3),0,1),gr=o.g0+(1-o.g0)*ease(clamp(age/.35,0,1));if(f<=0)return;
 c.save();c.translate(o.x+(o.dx||0)*Math.sin(age*o.wob+o.ph),o.y);c.scale(o.r/rb*gr,o.r/rb*gr*o.sy);c.rotate(o.ph+o.spin*age);if(o.sw<0)c.scale(1,-1);
 for(const [cv,bl,al] of L){c.globalCompositeOperation=bl;c.globalAlpha=clamp(al*f*(o.a??1),0,1);c.drawImage(cv,ox,oy,w,h)}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
SL.tw=[['_b','#0a1838','source-over',.9],['_b','#3a62d8','lighter',.95],['_e','#a8c4ff','lighter',.6],['_c','#f4f8ff','lighter',.4]];
// 회오리(tor2): 참고 — 사용자가 보낸 회오리 두 장(유리처럼 빛나는 파란 띠가 사선으로 감겨 오르는 깔때기, 안쪽은 밝게 빛나고 띠 사이로 짙은 결, 바닥에 소용돌이 판, 유리 조각이 튐).
// 띠 조각 여러 개를 나선을 따라 돌림: 뒤쪽 조각은 짙고 흐리게 먼저, 앞쪽 조각은 밝게 나중에. 조각 방향은 나선의 기울기를 따름
// 회오리(tor3): 참고 — 사용자가 보낸 회오리(유리처럼 매끈하게 빛나는 파란 띠가 나선으로 감겨 오름, 띠 사이로 안쪽이 하얗게 빛남, 띠 윗날에 하이라이트, 아랫날은 짙음, 가장자리는 찢겨 조각이 떨어짐).
// 띠마다 나선을 따라 잘게 나눈 사각형을 앞을 향한 정도(빛)에 따라 밝기 단계별로 모아 칠함 → 매끈한 원기둥 음영. 뒤쪽 띠는 짙게 먼저, 그 위에 안쪽 빛 기둥, 앞쪽 띠는 나중에
const ss01=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const TDK=['#02040c','#060c22','#0c1838'];
const TBL=['#06123a','#0c2468','#16409e','#2462d0','#3c84ee','#66a8ff','#9ccaff','#d6ecff'];
R.tor3=(c,o,q,age)=>{const f=clamp(age/.22,0,1)*clamp((o.dur-age)/.3,0,1);if(f<=0)return;const gH=ease(clamp(age/.4,0,1)),H=o.H*gH,NR=o.nr||3,NS=70,TU=o.turns||2.2;
 if(!o.rb)o.rb=[...Array.from({length:NR},(_,k)=>({t0:k/NR*TAU+rnd(-.25,.25),w:rnd(.35,.5),ph:rnd(0,TAU),tw:rnd(.9,1.1),dir:1,dk:0})),...Array.from({length:2},(_,k)=>({t0:k*Math.PI+.8,w:rnd(.22,.3),ph:rnd(0,TAU),tw:rnd(.8,.95),dir:-.75,dk:1}))];
 const rad=u=>(o.R0+(o.R1-o.R0)*Math.pow(u,1.6))*(.55+.45*gH),cxu=u=>o.x+Math.sin(u*2.4-age*3.2)*o.R1*.07;
 const draw=front=>{for(const rb of o.rb){const pts=[];for(let i=0;i<=NS;i++){const u=i/NS,r=rad(u),th=rb.t0+TU*TAU*u*rb.tw*rb.dir+o.spin*age*rb.dir,d=Math.cos(th),x=cxu(u)+Math.sin(th)*r,yc=o.y-H*u+d*r*.26,
     w=H/(TU*NR)*rb.w*(.8+.2*Math.sin(u*11+rb.ph+age*6))*ss01(u/.3)*ss01((1-u)/.3)*Math.pow(ss01(Math.abs(d)*1.8),1.4),nz=Math.sin(u*47+rb.ph+age*9)*.3+Math.sin(u*23-age*5)*.2+Math.sin(u*91+rb.ph)*.15;pts.push({x,yt:yc-w*(.5+nz),yb:yc+w*(.5-nz*.6),d})}
   const B=TBL.map(()=>new Path2D());let any=false;
   for(let i=0;i<NS;i++){const a=pts[i],b=pts[i+1],dm=(a.d+b.d)/2;if(front!==(dm>0))continue;const lv=rb.dk?(front?clamp(Math.round(dm*2),0,2):0):front?clamp(Math.round(2+dm*5.4),0,7):clamp(Math.round(1+(1+dm)*1.4),0,2);
    const P=B[lv];P.moveTo(a.x,a.yt);P.lineTo(b.x,b.yt);P.lineTo(b.x,b.yb);P.lineTo(a.x,a.yb);P.closePath();any=true}
   if(!any)continue;c.globalCompositeOperation='source-over';c.globalAlpha=f*(rb.dk?(front?.75:.5):(front?.6:.45));const pal=rb.dk?TDK:TBL;B.forEach((P,l)=>{if(pal[l]){c.fillStyle=pal[l];c.fill(P)}});
   if(front&&!rb.dk){// 윗날 하이라이트, 아랫날 그늘
    const hi=new Path2D(),lo=new Path2D();for(let i=0;i<NS;i++){const a=pts[i],b=pts[i+1];if((a.d+b.d)/2<.15)continue;const t1=(a.yb-a.yt)*.18;hi.moveTo(a.x,a.yt);hi.lineTo(b.x,b.yt);hi.lineTo(b.x,b.yt+t1);hi.lineTo(a.x,a.yt+t1);hi.closePath();
     lo.moveTo(a.x,a.yb-t1*1.3);lo.lineTo(b.x,b.yb-t1*1.3);lo.lineTo(b.x,b.yb);lo.lineTo(a.x,a.yb);lo.closePath()}
    c.globalCompositeOperation='lighter';c.globalAlpha=f*.4;c.fillStyle='#cfe6ff';c.fill(hi);c.globalCompositeOperation='source-over';c.globalAlpha=f*.35;c.fillStyle='#040c2a';c.fill(lo)}}};
 // 연기 뭉텅이(바람, 구름): 깔때기 나선을 따라 도는 연기 덩어리. 뒤쪽은 짙은 남색, 앞쪽은 밝은 하늘색
 if(!o.pf)o.pf=Array.from({length:o.np||56},(_,k)=>({u:Math.pow((k+.5)/(o.np||56),.8)+rnd(-.02,.02),t0:rnd(0,TAU),tex:['smoke_08','smoke_07','smoke_10','smoke_04','smoke_01','smoke_03'][k%6],s:rnd(1.1,1.6),k2:k%4===1,sp:rnd(-2,2),a0:rnd(0,TAU)}));
 const PF=o.pf.map(z=>{const u=clamp(z.u,0,1),r=rad(u),th=z.t0+o.spin*.8*age*(1.25-.5*u),d=Math.cos(th);return {z,x:cxu(u)+Math.sin(th)*r*.95,y:o.y-H*u+d*r*.26,d,S:r*(1.45-.4*u)*z.s+9,u}}).sort((a,b)=>a.d-b.d);
 const puff=(p,front)=>{const lv=front?(p.z.k2?0:p.d>.65?3:p.d>.3?2:1):0,col=['#020610','#2250c8','#5c90f2','#b8d6ff'][lv],t=kTint(p.z.tex,col);if(!t)return;c.save();c.translate(p.x,p.y);c.rotate(p.z.a0+p.z.sp*age);
  c.globalCompositeOperation='source-over';c.globalAlpha=clamp(f*(front?.7+.3*p.d:.85*clamp((.95-p.u)/.35,0,1))*(p.u>.8?Math.max(0,(1-p.u)/.2):1),0,1);c.drawImage(t,-p.S/2,-p.S/2,p.S,p.S);c.restore()};
 // 나선 연기 줄기: 연기를 나선을 따라 길게 늘여 이어 붙여 감겨 오르는 결을 만듦(선이 아니라 연기 결). 밝은 줄기는 한 방향, 짙은 줄기는 반대로 돎
 if(!o.sd){o.sd=[];const mk=(n,dk,dir,w)=>{for(let k=0;k<n;k++){const t0=k/n*TAU+rnd(-.3,.3);for(let i=0;i<20;i++){const u=(i+rnd(0,.6))/20;o.sd.push({u,t0,dk,dir,tex:['smoke_08','smoke_07','smoke_10','smoke_04'][(i+k)%4],a0:rnd(-.3,.3),s:rnd(.8,1.15)*w})}}};mk(4,0,1,1);mk(3,1,-.8,1.35);for(let k=0;k<3;k++){const t0=k/3*TAU;for(let i=0;i<12;i++)o.sd.push({u:.86+k*.045+rnd(-.01,.01),t0:t0+i*TAU/12-.0,dk:0,dir:1,top:1,tex:['smoke_08','smoke_10','smoke_07','smoke_04'][i%4],a0:rnd(-.3,.3),s:rnd(.9,1.2)})}}
 const SD=o.sd.map(z=>{const u=z.u,r=rad(u),th=z.t0+o.spin*age*z.dir+(o.turns||2.2)*TAU*u*z.dir,d=Math.cos(th),x=cxu(u)+Math.sin(th)*r,y=o.y-H*u+d*r*.26,ang=Math.atan2(-Math.sin(th)*r*.26*z.dir-H*.03,d*r*z.dir+1e-3),fade=z.top?1:ss01(u/.15)*ss01((1-u)/.12);return {z,x,y,d,ang,S:r*1.02*z.s+8,u,fade}}).sort((a,b)=>a.d-b.d);
 const strand=(p)=>{const fr=p.d>0,col=p.z.dk?(fr?'#010206':'#000104'):(fr?(p.d>.6?'#c8e0ff':p.d>.25?'#5f94ff':'#2450c8'):(p.z.top?'#4a78d8':'#0c1e50')),t=kTint(p.z.tex,col);if(!t)return;
  c.save();c.translate(p.x,p.y);c.rotate(p.ang+p.z.a0*.3);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(f*p.fade*(p.z.dk?(fr?.95:.7):(fr?.55+.4*p.d:.5))*(fr?1:p.z.top?.45:clamp((.85-p.u)/.3,0,1)),0,1);c.drawImage(t,-p.S*1.25,-p.S*.42,p.S*2.5,p.S*.84);
  // 선명하게: 같은 결을 가늘고 진하게 한 번 더(검은 줄기, 앞쪽 파란 줄기만)
  if(!p.z.top&&(p.z.dk?fr:p.d>.35)){const t2=kTint(p.z.tex,p.z.dk?'#000000':(p.d>.6?'#eaf4ff':p.d>.25?'#4a88ff':'#1a48d8'));if(t2){c.globalAlpha=clamp(f*p.fade*(p.z.dk?(fr?1:.75):.45+.5*p.d),0,1);c.drawImage(t2,-p.S*1.1,-p.S*.2,p.S*2.2,p.S*.4)}}
  c.restore()};
 c.save();for(const p of PF)if(p.d<=0)puff(p,false);for(const p of SD)if(p.d<=0)strand(p);
 // 안쪽 빛 기둥(띠와 연기 사이로 흐리게 보임)
 {const lt=kTint('light_02','#7eb0ff');if(lt){c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const u=i/9,r=rad(u);c.globalAlpha=f*.3*(1-u*.9);c.drawImage(lt,cxu(u)-r*.9,o.y-H*u-r*.7,r*1.8,r*1.4)}}}
 for(const p of PF)if(p.d>0)puff(p,true);for(const p of SD)if(p.d>0)strand(p);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const xTornado=(x,y,H,R0,R1,dl,dur,o={})=>{
 // 바닥 소용돌이 판, 깔때기 속 빛
 rS('smoke_07','#1a2a50',x,y,R1*3,dl,dur+.3,{blend:'source-over',sy:.3,spin:3,a:.55,fin:.2,fout:.5,s0:R0*2});rS('twirl_02','#4a86ff',x,y,R1*2.4,dl+.05,dur,{sy:.28,spin:-10,a:.7,fin:.2,fout:.3,s0:R0*2});rS('twirl_03','#cfe4ff',x,y,R1*1.7,dl+.08,dur,{sy:.28,spin:-13,ang:1,a:.5,fin:.2,fout:.3,s0:R0*2});
 for(let i=0;i<6;i++){const u=i/5*.65,r=R0+(R1-R0)*Math.pow(u,1.7);kS('smoke_08','#2a5cff',x,y-H*u,r*2,dl+.1+u*.1,dur-.15,{ang:rnd(0,TAU),spin:-5,a:.35,fin:.25,fout:.3,s0:r});kS('light_02','#6aa4ff',x,y-H*u,r*2.2,dl+.15,dur-.2,{a:.3,fin:.25,fout:.3})}
 add({k:'tor3',x,y,H,R0,R1,spin:o.spin||-9,dur,delay:dl,t:3});
 const nb=Math.round(dur*(o.bolts||10));for(let i=0;i<nb;i++){const u=rnd(.15,.9),r=R0+(R1-R0)*Math.pow(u,1.7);at(dl+.25+i*(dur-.4)/nb,()=>kS('bolt'+(i%3),i%2?PWR.col:'#ffffff',x+rnd(-.6,.6)*r,y-H*u,H*rnd(.3,.5),0,.1,{ang:rnd(-.6,.6),a:.95,fout:.05}))}
 for(let i=0;i<Math.round(dur*16);i++){const u=rnd(.1,1),r=R0+(R1-R0)*Math.pow(u,1.7),sd=Math.random()<.5?-1:1,v=rnd(140,300);const dd=dl+.15+rnd(0,dur-.25);at(dd,()=>kS(i%3?'dirt_03':'spark_05',i%3?(i%2?'#0a1430':'#7ab0ff'):'#d8ecff',x+sd*r*rnd(.8,1.1),y-H*u,rnd(7,15),0,.5,{blend:i%3&&i%2?'source-over':'lighter',ang:rnd(0,TAU),spin:rnd(-12,12),vx:sd*v,vy:-rnd(40,140),a:.95,fin:.03,fout:.2}))}
 kEmit('dirt_01','#2a2c34',x,y,12,dl,{v:-R1*2,life:dur*.8,s:R0*.9,stag:dur*.6,spread:Math.PI,blend:'source-over',a:.7,fy:.4})};
// 칼바람 베기: 참고 — 사용자가 보낸 번개 칼바람(결 있는 밝은 칼날 궤적 + 궤적을 따라 파직거리는 번개 + 밑에 번지는 먹물 같은 검은 자국 + 튀는 파편)
// 칼바람 베기: 참고 — 사용자가 보낸 번개 칼바람(양끝이 날카롭게 빠지는 가는 결 여러 가닥이 모인 칼날, 흰 심 가닥, 결을 따라 파직이는 번개, 밑에 거칠게 번지는 먹물, 튀는 물방울 같은 빛 점) + 블루레드 칼날(밝은 칼날 뒤로 검은 칼날이 겹침, 검은 파편)
const SLW={w:['#1cb8ff','#ffffff'],wr:['#ff2a40','#ffe0e4']};
slWarm('blade',SL.t,[.5,.75,1],1);slWarm('stk',[['_b','#03050c','source-over',.92]],[.5,.75],.98);for(const pk of ['w','wr'])slWarm('stk',[['_b',SLW[pk][0],'lighter',.95],['_c',SLW[pk][1],'lighter',1]],[.5,.75],.98);setTimeout(slPump,1200);setTimeout(()=>{for(const tx of ['smoke_08','smoke_07','smoke_10','smoke_04','smoke_01','smoke_03'])for(const c of ['#020610','#2250c8','#5c90f2','#b8d6ff','#010206','#000104','#c8e0ff','#5f94ff','#2450c8','#0c1e50','#000000','#eaf4ff','#4a88ff','#1a48d8','#1a3c9a','#7ea8ff','#cfe2ff'])kTint(tx,c);kTint('light_02','#7eb0ff');kTint('twirl_02','#7ea8ff')},2500);
const xWcut=(x,y,r,a0,sw,th,pk,dl,o={})=>{const sy=o.sy??.7,T=o.T||.1,[col,lt]=SLW[pk]||SLW.w,v=(Math.random()*3)|0,base={x,y,r,a0,sw,T,fo:.24,hold:.08,Lf:.98,sy,t:3};
 // 검은 칼날: 밝은 칼날 바깥쪽에 살짝 어긋나 겹침(더 굵고 길게, 조금 늦게)
 add({...base,k:'slS',tex:'stk'+((v+1)%3),L:[['_b','#03050c','source-over',.92]],r:r*1.04,th:th*1.25,fo:.3,dur:T+.4,delay:dl+.015});
 add({...base,k:'slS',tex:'stk'+v,L:[['_b',col,'lighter',.95],['_c',lt,'lighter',1]],th,dur:T+.34,delay:dl});
 // 먹물: 칼날 아래로 거칠게 번짐
 for(let i=0;i<2;i++){const u=rnd(.35,.9),ph=a0+sw*u;kS('smoke_04','#04060c',x+Math.cos(ph)*r,y+Math.sin(ph)*r*sy+th*.6,th*3.2,dl+T*u+.02,.55,{blend:'source-over',ang:ph,sx:2.2,sy:.5,a:.75,fin:.04,fout:.4})}
 const nb=3;for(let i=0;i<nb;i++){const u=rnd(.2,1),ph=a0+sw*u,px=x+Math.cos(ph)*r,py=y+Math.sin(ph)*r*sy;kS('bolt'+(i%3),i%2?col:lt,px,py,th*rnd(2.6,3.8),dl+T*u+.02,.09,{ang:ph+rnd(-.5,.5),a:.95,fout:.05})}
 const pe=a0+sw;kSpray(x+Math.cos(pe)*r,y+Math.sin(pe)*r*sy,10,pe+(sw>=0?1:-1)*Math.PI/2,.5,th*20,col,dl+T,{life:.32,L:6,g:260});
 for(let i=0;i<2;i++){const u=rnd(.3,1),ph=a0+sw*u,px=x+Math.cos(ph)*r,py=y+Math.sin(ph)*r*sy;kS('dirt_03','#05060a',px,py,th*rnd(.6,1.1),dl+T*u,.5,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-10,10),vx:Math.cos(ph)*rnd(80,200),vy:Math.sin(ph)*rnd(60,160)-80,a:.95,fout:.2})}};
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
// 3: 표적 자리에 칠한 결의 회오리가 솟아(번개 감김, 조각이 튐) 적을 빨아들임 → 회오리 속에서 번개 감긴 칼바람이 쉴 새 없이 뿜어져 나와 둘레를 난도질 → 회오리가 터지며 큰 X 베기
FD.rw3=()=>{const t=fdT(),K=FK*1.25,P=FP,H=165*K,ty=t.y+6*K;xTornado(t.x,ty,H,15*K,60*K,0,1.25,{bolts:14});
 add({k:'fdSuck',x:t.x,y:t.y,R:240*K,n:50,dur:.9,col:WNDV,t:3});kRocks(t.x,t.y,10,260,.2,{c1:'#5a5a60',c2:'#1a1a20'});for(const d of [.12,.3,.48,.66,.84])fdPull(t.x,t.y,240*K,.18,d);
 // 회오리 몸통에서 칼바람이 뿜어져 나와 둘레를 난도질
 const n=14;for(let i=0;i<n;i++)at(.3+i*.065,()=>{const d=0,u=rnd(.1,.7),sd=i%2?1:-1,px=t.x+sd*rnd(25,95)*K,py=ty-H*u*.55+rnd(-20,30)*K,ang=rnd(-1.2,1.2)+(Math.random()<.5?0:Math.PI),L=rnd(80,115)*K,a=arcThru(px,py,ang,L,.75,sd);
  xWcut(a.cx,a.cy,a.r,a.a0,a.sw,rnd(12,15)*K,i%3===1?'wr':'w',d,{sy:1,T:.06});fdHit(px,py,90*K,d+.03,8*P,'#ffffff')});
 const E=1.25;for(const [ang,pk,dd] of [[-.75,'w',0],[.75,'wr',.06]])at(E+dd,()=>{const a=arcThru(t.x,t.y-20*K,ang,200*K,.6,ang>0?1:-1);xWcut(a.cx,a.cy,a.r,a.a0,a.sw,22*K,pk,0,{sy:1,T:.08})});
 for(let i=0;i<4;i++){const e=live().filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<300*K)[i];if(e)xBeam(t.x,t.y-H*.4,e.x,e.y-10,3.5*K,PWR,E+.05+i*.04,.2)}
 xImpact(t.x,t.y,110*K,'#e8ecff',E+.08,{c2:WNDV,dark:'#101018',spikes:0,stop:54,spread:Math.PI});kRocks(t.x,t.y,16,420,E+.08,{c1:'#2a2a30',c2:'#08080c'});kEmit('smoke_03','#8a96b0',t.x,t.y-H*.4,6,E,{v:380,life:.6,s:40*K,spread:Math.PI,blend:'source-over',a:.4});
 fdHit(t.x,t.y,240*K,E+.08,56*P,'#ffffff');xHits(t.x,t.y,240*K,E+.08,'#ffffff')};

// ===== 공용(라이플 융합) =====
const PE={dk:'#06102e',col:'#3aa0ff',lt:'#eaf6ff',smk:'#141c34'},PKR={dk:'#1e0306',col:'#ff2436',lt:'#fff2dc',smk:'#2a0e10'},PDF={dk:'#05030a',col:'#8a4aff',lt:'#e6d6ff',smk:'#120a1e'};
const fdHit1=(e,dl,dmg,col)=>{const pw=window.__sgPow||1;add({k:'kLater',dur:.05,delay:dl,fn:()=>{if(e&&e.hp>0)damage(e,dmg*pw,col)},t:3})};
// 번개 줄기: 두 점 사이에 갈라진 번개(세로 번개 질감을 방향에 맞춰 세움)가 짧게 여러 번 번쩍임 + 가는 빛
const xArc=(x0,y0,x1,y1,W,pal,dl,dur=.22,o={})=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),mx=(x0+x1)/2,my=(y0+y1)/2,n=o.n||3;
 kS('trace_01',pal.col,mx,my,L*1.1,dl,dur,{ang:a+Math.PI/2,sx:W/30,a:.75,fin:.02,fout:dur*.6});
 for(let i=0;i<n;i++)kS('bolt'+((i+(o.v|0))%3),i%2?pal.col:pal.lt,mx+rnd(-4,4),my+rnd(-4,4),L*rnd(1.05,1.25),dl+i*dur/n,dur/n+.03,{ang:a-Math.PI/2+(i%2?Math.PI:0),sx:rnd(.7,1.1),a:1,fout:.03});
 if(o.end!==0){kS('spark_06',pal.lt,x1,y1,W*7,dl,.1,{ang:rnd(0,TAU),a:.9,fout:.06});kSpray(x1,y1,6,a,.9,520,pal.lt,dl,{life:.2,L:12})}};
const xCrack=(x,y,S,pal,dl,n=3)=>{for(let i=0;i<n;i++)kS('bolt'+(i%3),i%2?pal.col:pal.lt,x+rnd(-.2,.2)*S,y+rnd(-.2,.2)*S,S*rnd(.7,1.1),dl+i*.04,.07,{ang:rnd(0,TAU),a:1,fout:.04});kS('flare_01',pal.col,x,y,S*1.3,dl,.22,{s0:S*.5,a:.6,fout:.15})};
// 사슬 순서: 가까운 적부터 차례로 이어 감
const chainOf=(x,y,n,R)=>{const out=[],used=new Set();let cx=x,cy=y;for(let k=0;k<n;k++){let best=null,bd=1e9;for(const e of live()){if(used.has(e))continue;const d=Math.hypot(e.x-cx,e.y-cy);if(d<bd&&d<R){bd=d;best=e}}if(!best)break;used.add(best);out.push(best);cx=best.x;cy=best.y}return out};
// 깃털 하나(fth): 몸, 결 윤기, 보랏빛 가장자리를 한 번에 그림. 날아가며 돌고 흐려짐
R.fth=(c,o,q,age)=>{const f=clamp(age/(o.fin||.05),0,1)*clamp((o.dur-age)/(o.fout||.25),0,1);if(f<=0)return;const dr=Math.exp(-(o.drag||0)*age),k=(1-dr)/((o.drag||1e-6));
 const x=o.x+(o.vx||0)*(o.drag?k:age),y=o.y+(o.vy||0)*(o.drag?k:age)+.5*(o.g||0)*age*age,S=o.s*(o.s0!=null?o.s0/o.s+(1-o.s0/o.s)*ease(clamp(age/.15,0,1)):1);
 c.save();c.translate(x,y);c.rotate((o.ang||0)+(o.spin||0)*age);c.scale(1,o.sy||1);const v=o.v|0;
 const L=[['_e',o.glow||'#8a4aff','lighter',.75],['_k','#07050c','source-over',.97],['_s',o.sheen||'#9a7ad8','lighter',.8]];
 for(const [sf,col,bl,al] of L){const t=kTint('feather'+v+sf,col);if(!t)continue;c.globalCompositeOperation=bl;c.globalAlpha=clamp(al*f,0,1);c.drawImage(t,-S/2,-S/2,S,S)}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const xFeather=(x,y,s,ang,vx,vy,dl,dur,o={})=>add({k:'fth',x,y,s,ang,vx,vy,v:o.v??(Math.random()*3|0),spin:o.spin??rnd(-3,3),drag:o.drag,g:o.g,sy:o.sy,s0:o.s0,glow:o.glow,sheen:o.sheen,fin:o.fin,fout:o.fout,dur,delay:dl,t:3});
// 탄환 궤적의 나선 연기(소용돌이 연기가 탄 뒤로 감기며 남음)
const xSpiralTrail=(x0,y0,x1,y1,W,col,dl,o={})=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),nx=-dy/L,ny=dx/L,n=o.n||12;
 for(let i=0;i<n;i++){const u=(i+.5)/n,ph=u*Math.PI*4.5,off=Math.sin(ph)*W,px=x0+dx*u+nx*off,py=y0+dy*u+ny*off;kS(i%2?'smoke_08':'smoke_07',Math.cos(ph)>0?(o.lt||'#d8d0d0'):col,px,py,W*rnd(3,3.8),dl+u*(o.T||.06),o.dur||.7,{blend:'source-over',ang:a+ph,sx:1.6,sy:.75,a:Math.cos(ph)>0?.7:.55,fin:.04,fout:.5,s0:W*1.4,vx:nx*Math.sin(ph)*30,vy:ny*Math.sin(ph)*30-12})}};

// ===== 번개 그리기(2026-12-11 새로): 나뭇가지 그림을 늘려 세우던 것 대신, 매 0.035초 새로 갈라지는 지그재그 번개
// 흰 심지 + 색 번짐 3겹(양끝은 가늘게 빠짐, 각진 끝 없음) + 곁가지 + 갈 때마다 땅과 적을 비추는 빛(광원)
const zPath=(x0,y0,x1,y1,rough,seed)=>{let S=seed>>>0||1;const R=()=>(S=(S*1664525+1013904223)>>>0)/4294967296;const pts=[[x0,y0],[x1,y1]];let d=Math.hypot(x1-x0,y1-y0)*rough;
 for(let k=0;k<5;k++){const nx=[pts[0]];for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],L=Math.hypot(bx-ax,by-ay)||1,o=(R()-.5)*2*d;nx.push([(ax+bx)/2-(by-ay)/L*o,(ay+by)/2+(bx-ax)/L*o],pts[i+1])}pts.splice(0,pts.length,...nx);d*=.52}return {pts,R}};
const zRib=(c,pts,W,col,al)=>{const n=pts.length;if(n<2)return;const L=[],Rr=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,t=i/(n-1),w=W*Math.pow(Math.sin(Math.PI*Math.min(1,.04+t*.96)),.35)*(1-.35*t);L.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);Rr.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w])}
 c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(L[0][0],L[0][1]);for(const q of L)c.lineTo(q[0],q[1]);for(let i=n-1;i>=0;i--)c.lineTo(Rr[i][0],Rr[i][1]);c.closePath();c.fill()};
// 2026-12-11 끊김 수정: 매 프레임 번개 모양을 다각형으로 새로 칠하던 것 → 시작할 때 번개 그림 8장(빛 번짐, 곁가지 포함)을 미리 구워 두고, 두 점 사이에 늘려 돌려 그림(그림 바꾸기로 지지직 깜박임)
const ZB=new Map(),ZN=8,ZW=512,ZH=160;
const zBake=pal=>{const key=pal.col+pal.mid;let a=ZB.get(key);if(a)return a;a=[];for(let v=0;v<ZN;v++){const cv=document.createElement('canvas');cv.width=ZW;cv.height=ZH;const g=cv.getContext('2d');g.globalCompositeOperation='lighter';
  const {pts,R}=zPath(10,ZH/2,ZW-10,ZH/2,.2,1000+v*7919);const W=7;
  g.filter='blur(6px)';zRib(g,pts,W*3,pal.col,.35);g.filter='none';zRib(g,pts,W*1.6,pal.col,.25);zRib(g,pts,W*.85,pal.mid||pal.col,.8);zRib(g,pts,W*.32,'#ffffff',.95);
  for(let j=0;j<3;j++){const i0=2+Math.floor(R()*(pts.length*.75)),p0=pts[i0],p1=pts[Math.min(pts.length-1,i0+4)],ba=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])+(R()-.5)*1.5,bl=ZW*(.12+R()*.2);
   const br=zPath(p0[0],p0[1],p0[0]+Math.cos(ba)*bl,p0[1]+Math.sin(ba)*bl,.3,v*31+j).pts;zRib(g,br,W*.9,pal.col,.3);zRib(g,br,W*.35,pal.mid||pal.col,.8);zRib(g,br,W*.13,'#ffffff',.9)}
  a.push(cv)}ZB.set(key,a);return a};
setTimeout(()=>{try{zBake({col:'#2f8cff',mid:'#8fd0ff'})}catch(_){}},1800);
R.lzap=(c,o,q,age)=>{const f=clamp(age/.02,0,1)*clamp((o.dur-age)/(o.fo||.08),0,1);if(f<=0)return;const fl=Math.floor(age/(o.fl||.035));
 const A=o.a?(o.a.hp>0||o.a===p?{x:o.a.x,y:o.a.y-(o.a===p?18:10)}:o.A||(o.A={x:o.a.x,y:o.a.y-10})):{x:o.x0,y:o.y0},B=o.b?(o.b.hp>0?{x:o.b.x,y:o.b.y-10}:o.B||(o.B={x:o.b.x,y:o.b.y-10})):{x:o.x1,y:o.y1};
 const T=zBake(o.pal),dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<4)return;const sc=L/(ZW-20),th=Math.max(ZH*sc*.55,o.w*ZH/14)*(o.wk||1);
 c.save();c.globalCompositeOperation='lighter';c.translate(A.x,A.y);c.rotate(Math.atan2(dy,dx));
 for(let k=0;k<(o.n||2);k++){const v=(o.seed+fl*3+k*5)%ZN,fy=(k%2?-1:1);c.globalAlpha=f*(k?.55:1);c.save();c.scale(1,fy);c.drawImage(T[v],-10*sc,-th/2,ZW*sc,th);c.restore()}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
// 고화질 번개(2026-12-11, 사용자: 테슬라 번개 부자연스럽고 화질 깨짐): 원인은 작은 번개 그림(512x160)을 길이와 굵기를 따로 늘려 그려서 뭉개지고 두꺼운 관처럼 보였던 것, 거울로 뒤집은 복사본이 겹쳐 쌍둥이처럼 보였던 것.
// → 큰 그림(1024x288)에 가는 흰 심 + 얇은 푸른 빛 + 갈라지는 곁가지(가지에서 또 갈라짐)를 구워 두고, 가로세로 같은 비율로만 줄여 그림(늘리지 않아 선명). 겹쳐 그리지 않고 장면만 바꿔 깜박임, 밝기를 불규칙하게 떨림
const ZB2=new Map(),ZN2=8,ZW2=1024,ZH2=384;
const zBake2=pal=>{const key=pal.col+pal.mid;let a=ZB2.get(key);if(a)return a;a=[];for(let v=0;v<ZN2;v++){const cv=document.createElement('canvas');cv.width=ZW2;cv.height=ZH2;const g=cv.getContext('2d');g.globalCompositeOperation='lighter';
  const {pts,R}=zPath(14,ZH2/2,ZW2-14,ZH2/2,.1,5000+v*7919);const W=4.2,brs=[];
  for(let j=0;j<5;j++){const i0=3+Math.floor(R()*(pts.length*.8)),p0=pts[i0],p1=pts[Math.min(pts.length-1,i0+3)],ba=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])+(p0[1]<ZH2/2?1:-1)*(.3+R()*.45),bl=ZW2*(.07+R()*.12),b=zPath(p0[0],p0[1],p0[0]+Math.cos(ba)*bl,p0[1]+Math.sin(ba)*bl,.32,v*31+j).pts;brs.push([b,1]);
   if(R()<.6){const k=Math.floor(b.length*(.3+R()*.4)),q=b[k],qa=ba+(R()<.5?-1:1)*(.4+R()*.5),ql=bl*(.35+R()*.3);brs.push([zPath(q[0],q[1],q[0]+Math.cos(qa)*ql,q[1]+Math.sin(qa)*ql,.35,v*57+j).pts,.6])}}
  g.filter='blur(14px)';zRib(g,pts,W*5,pal.col,.28);for(const [b,k] of brs)zRib(g,b,W*3*k,pal.col,.18);g.filter='blur(4px)';zRib(g,pts,W*2.2,pal.col,.45);for(const [b,k] of brs)zRib(g,b,W*1.4*k,pal.col,.35);g.filter='none';
  zRib(g,pts,W*1.1,pal.mid||pal.col,.85);zRib(g,pts,W*.42,'#ffffff',1);for(const [b,k] of brs){zRib(g,b,W*.6*k,pal.mid||pal.col,.75);zRib(g,b,W*.22*k,'#ffffff',.9)}a.push(cv)}ZB2.set(key,a);return a};
setTimeout(()=>{try{zBake2({col:'#2f8cff',mid:'#8fd0ff'})}catch(_){}},2600);
R.lzap2=(c,o,q,age)=>{const f=clamp(age/.02,0,1)*clamp((o.dur-age)/(o.fo||.08),0,1);if(f<=0)return;const fl=Math.floor(age/(o.fl||.045));
 const A=o.a?(o.a.hp>0||o.a===p?{x:o.a.x,y:o.a.y-(o.a===p?18:10)}:o.A||(o.A={x:o.a.x,y:o.a.y-10})):{x:o.x0,y:o.y0},B=o.b?(o.b.hp>0?{x:o.b.x,y:o.b.y-10}:o.B||(o.B={x:o.b.x,y:o.b.y-10})):{x:o.x1,y:o.y1};
 const T=zBake2(o.pal),dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy);if(L<4)return;const sc=L/(ZW2-28),sy=sc*(o.wk||1),v=(o.seed+fl*3)%ZN2,fk=.75+.25*(((o.seed>>3)+fl*7)%5)/4;
 c.save();c.globalCompositeOperation='lighter';c.translate(A.x,A.y);c.rotate(Math.atan2(dy,dx));c.globalAlpha=f*fk;c.drawImage(T[v],-14*sc,-ZH2*sy/2,ZW2*sc,ZH2*sy);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
// 번개 하나 + 양끝 빛(땅을 비추는 광원, 맞은 자리 지지직)
const xZap=(a,b,W,pal,dl,dur,o={})=>{add({k:o.hq?'lzap2':'lzap',wk:o.wk,a:a.e||null,b:b.e||null,x0:a.x,y0:a.y,x1:b.x,y1:b.y,w:W,pal,n:o.n,br:o.br,rough:o.rough,fl:o.fl,fo:o.fo,seed:(Math.random()*1e9)|0,dur,delay:dl,t:3});
 if(o.light!==0){const Lt=o.light||1;for(const P of [a,b])if(P!==a||o.lightA){kS('flare_01',pal.col,P.x,P.y,W*26*Lt,dl,dur+.1,{s0:W*14*Lt,a:.42,fin:.02,fout:.12});kS('circle_05',pal.col,P.x,P.y+12,W*30*Lt,dl,dur+.15,{ground:1,sy:.45,a:.32,fin:.02,fout:.15})}
  kS('flare_01',pal.lt,b.x,b.y,W*9,dl,.1,{a:.9,fout:.06});for(let i=0;i<4;i++)kS('bolt'+(i%3),i%2?pal.lt:'#ffffff',b.x+rnd(-8,8),b.y+rnd(-8,8),W*rnd(5,8),dl+i*.03,.06,{ang:rnd(0,TAU),a:1,fout:.03});kSpray(b.x,b.y,5,rnd(0,TAU),Math.PI,360,pal.lt,dl,{life:.2,L:8})}};
const PE2={dk:'#04102a',col:'#2f8cff',mid:'#8fd0ff',lt:'#eaf6ff',smk:'#141c34'};
// 번개에 맞은 적 자리 전기 폭발: 흰 섬광 + 십자 빛 + 지지직 + 불티 튐 + 옅은 푸른 연기(작은 범위라 무겁지 않게)
const zHit=(x,y,K,S=1)=>{const big=S>=1,R=120*K*S;kS('flare_01','#ffffff',x,y,R*1.5,0,.1,{s0:R*.5,a:1,fout:.07});kS('star4',PE2.lt,x,y,R*2,0,.2,{s0:R*.5,ease:6,ang:rnd(0,TAU),a:1,fout:.12});
 kS('scorch_03',PE2.col,x,y,R*1.9,0,.34,{s0:R*.5,core:.3,ang:rnd(0,TAU),a:.75,ease:4});kS('scorch_01',PE2.mid,x,y,R*1.6,.03,.3,{s0:R*.4,ang:rnd(0,TAU),a:.6,ease:4});kS('flare_01',PE2.col,x,y,R*2.4,0,.32,{s0:R*.8,a:.5,fout:.22});
 for(let i=0;i<(big?3:2);i++)kS('bolt'+(i%3),i%2?PE2.lt:'#ffffff',x+rnd(-8,8),y+rnd(-8,8),R*rnd(.9,1.25),i*.03,.07,{ang:rnd(0,TAU),a:1,fout:.03});
 kEmit('smoke_08','#6a9aff',x,y,big?3:2,.02,{v:R*2.4,life:.45,s:R*.8,spread:Math.PI,a:.32});kSpray(x,y,big?14:8,rnd(0,TAU),Math.PI,520,PE2.lt,0,{life:.3,L:7,g:300});
 if(big)kS('scorch_03','#060c1c',x,y+12,R*1.1,0,1.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:.8});if(big)kS('smoke_07','#1a2a48',x,y,R*1.4,.05,.55,{blend:'source-over',ang:rnd(0,TAU),a:.3,fin:.05,fout:.35,s0:R*.4,vy:-24})};
// ===== 포크드 라이트닝 (리코셰 + 볼트 러시) =====
// 1: 총알이 번개를 달고 날아가 표적에 박힘 → 적에서 적으로 튕기며(리코셰) 번개가 연달아 이어 감 → 마지막 적에서 크게 터짐
FD.fl1=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=p.x,my=p.y-18;
 kS('muzzle',PE.lt,mx,my,60*K,0,.08,{ang:t.a,a:.9});xArc(mx,my,t.x,t.y-10,10*K,PE,0,.18,{n:3});xCrack(t.x,t.y-10,70*K,PE,.05,3);fdHit(t.x,t.y,50*K,.05,14*P,PE.col);
 const ch=chainOf(t.x,t.y,8,260*K).filter(e=>e!==t.e);let px=t.x,py=t.y-10;
 ch.forEach((e,i)=>{const d=.12+i*.075,ex=e.x,ey=e.y-10,ax=px,ay=py;at(d,()=>{xArc(ax,ay,ex,ey,8*K,PE,0,.2,{v:i});xCrack(ex,ey,52*K,PE,.02,2)});fdHit1(e,d+.02,12*P,PE.col);px=ex;py=ey});
 const E=.15+ch.length*.075;at(E,()=>{xCrack(px,py,120*K,PE,0,5);kS('star4g',PE.col,px,py,150*K,0,.3,{s0:40*K,ease:6,a:.9,fout:.2});kS('star4',PE.lt,px,py,70*K,0,.22,{s0:20*K,ease:6,ang:.3,a:1,fout:.15});kSpray(px,py,24,0,Math.PI,700,PE.lt,0,{life:.3,L:20});fuShake(1);hitStopFx(40)});fdHit(px,py,110*K,E,30*P,PE.col)};
// 2: 총구에 전기가 모임 → 굵은 번개가 일직선으로 꿰뚫고(볼트 러시), 줄기에서 곁가지 번개가 가까운 적에게 갈라져 뻗음 → 바닥에 그을린 자국
FD.fl2=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=p.x,my=p.y-18,a=t.a,L=520*K,ex=mx+Math.cos(a)*L,ey=my+Math.sin(a)*L;
 for(let i=0;i<10;i++){const an=rnd(0,TAU),r=rnd(30,60)*K;kS('spark_05',i%2?PE.lt:PE.col,mx+Math.cos(an)*r,my+Math.sin(an)*r,rnd(14,24)*K,i*.025,.12,{vx:-Math.cos(an)*r*6,vy:-Math.sin(an)*r*6,a:.9,fout:.05})}
 xCrack(mx,my,50*K,PE,.12,3);const B=.3;
 kS('trace_01',PE.col,(mx+ex)/2,(my+ey)/2,L*1.1,B,.32,{ang:a+Math.PI/2,sx:.9,a:.8,fin:.02,fout:.2});kS('trace_01',PE.lt,(mx+ex)/2,(my+ey)/2,L,B,.24,{ang:a+Math.PI/2,sx:.35,a:1,fin:.02,fout:.15});
 for(let k=0;k<3;k++)for(let j=0;j<3;j++){const u0=j/3,u1=(j+1)/3;at(B+k*.07,()=>xArc(mx+(ex-mx)*u0,my+(ey-my)*u0,mx+(ex-mx)*u1,my+(ey-my)*u1,14*K,PE,0,.1,{n:1,v:j+k,end:0}))}
 kS('scorch_02','#0a0e1a',(mx+ex)/2,(my+ey)/2+10,L,B,1.6,{ground:1,blend:'source-over',ang:a,sx:1,sy:.12,a:.55,fin:.05,fout:.8});
 const line=live().filter(e=>{const ax=e.x-mx,ay=e.y-my,tt=ax*Math.cos(a)+ay*Math.sin(a),dd=Math.abs(-ax*Math.sin(a)+ay*Math.cos(a));return tt>0&&tt<L&&dd<40*K+(e.r||0)});
 line.forEach((e,i)=>{fdHit1(e,B+.02,26*P,PE.col);at(B+.02+i*.015,()=>xCrack(e.x,e.y-10,50*K,PE,0,2))});
 const near=live().filter(e=>!line.includes(e)&&(()=>{const ax=e.x-mx,ay=e.y-my,tt=ax*Math.cos(a)+ay*Math.sin(a),dd=Math.abs(-ax*Math.sin(a)+ay*Math.cos(a));return tt>0&&tt<L&&dd<170*K})()).slice(0,6);
 near.forEach((e,i)=>{const ax=e.x-mx,ay=e.y-my,tt=ax*Math.cos(a)+ay*Math.sin(a),bx=mx+Math.cos(a)*tt,by=my+Math.sin(a)*tt,d=B+.08+i*.05;at(d,()=>{xArc(bx,by,e.x,e.y-10,7*K,PE,0,.18,{v:i});xCrack(e.x,e.y-10,40*K,PE,.02,2)});fdHit1(e,d+.02,14*P,PE.col)});
 at(B,()=>{fuShake(1);hitStopFx(36)})};
// 3: 총알이 표적에 박혀 번개 그물로 터짐 → 둘레 적들에게 동시에 갈라져 뻗고, 맞은 적에서 한 번 더 바깥 적들로 퍼짐
FD.fl3=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=p.x,my=p.y-18,T={x:t.x,y:t.y-10,e:t.e},M={x:mx,y:my,e:p};
 // 1) 총구에 전기가 모이며 손이 밝아짐(빛 알갱이가 빨려 듦, 짧은 지지직)
 kS('flare_01',PE2.col,mx,my,150*K,0,.3,{s0:40*K,a:.6,fin:.2,fout:.05});kS('circle_05',PE2.col,mx,my+16,170*K,0,.32,{ground:1,sy:.45,a:.3,fin:.2,fout:.05});
 for(let i=0;i<12;i++){const an=rnd(0,TAU),r=rnd(40,70)*K;kS('spark_05',i%2?PE2.lt:PE2.mid,mx+Math.cos(an)*r,my+Math.sin(an)*r,rnd(12,20)*K,i*.02,.12,{vx:-Math.cos(an)*r*7,vy:-Math.sin(an)*r*7,a:.95,fout:.05})}
 for(let i=0;i<5;i++)at(.04+i*.045,()=>{const an=rnd(0,TAU),r=rnd(26,44)*K;xZap(M,{x:mx+Math.cos(an)*r,y:my+Math.sin(an)*r},3.2*K,PE2,0,.06,{n:1,br:0,light:0})});
 // 2) 번개탄: 굵은 번개가 표적까지 꽂힘
 const B=.26;kS('muzzle',PE2.lt,mx,my,90*K,B,.08,{ang:t.a,a:1});xZap(M,T,9*K,PE2,B,.2,{n:2,br:3,lightA:1,light:1.2});
 // 3) 표적에서 번개 공이 터짐: 흰 섬광 + 넓게 비추는 빛 + 촘촘한 지지직(호라이즌 가운데 번개처럼)
 const H=B+.06;at(H,()=>{kS('flare_01','#ffffff',T.x,T.y,200*K,0,.12,{s0:80*K,a:.95,fout:.08});kS('flare_01',PE2.col,T.x,T.y,360*K,0,.5,{s0:180*K,a:.5,fin:.02,fout:.35});kS('circle_05',PE2.col,T.x,T.y+16,320*K,0,.6,{ground:1,sy:.45,a:.38,fin:.02,fout:.45});
  kS('star4g',PE2.col,T.x,T.y,240*K,0,.3,{s0:60*K,ease:6,a:.85,fout:.2});kS('star4',PE2.lt,T.x,T.y,110*K,0,.22,{s0:30*K,ease:6,ang:.3,a:1,fout:.15});
  kS('scorch_03','#060c1c',T.x,T.y+10,240*K,0,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.6,fin:.04,fout:.9});for(let k=0;k<12;k++){const an=k/12*TAU+rnd(-.15,.15);kS('smoke_07',k%2?'#1c2a44':'#2a3a5a',T.x+Math.cos(an)*30*K,T.y+12+Math.sin(an)*14*K,rnd(90,130)*K,0,.8,{ground:1,blend:'source-over',vx:Math.cos(an)*380,vy:Math.sin(an)*170,drag:3,ang:rnd(0,TAU),a:.45,fin:.03,fout:.55,s0:30*K})}kEmit('spark_05',PE2.lt,T.x,T.y,20,0,{v:640,life:.45,s:20*K,spread:Math.PI,g:400,a:.95});fuShake(1);hitStopFx(46)});
 for(let i=0;i<9;i++)at(H+.02+i*.045,()=>{const an=rnd(0,TAU),rr=70*K*rnd(0,.5);kS('bolt'+(i%3),i%3?'#ffffff':PE2.mid,T.x+Math.cos(an)*rr,T.y+Math.sin(an)*rr*.7,rnd(60,110)*K,0,.07,{ang:rnd(0,TAU),a:1,fout:.04});if(i%3===0){const a2=rnd(0,TAU),l2=rnd(50,95)*K;xZap(T,{x:T.x+Math.cos(a2)*l2,y:T.y+Math.sin(a2)*l2*.7},3.6*K,PE2,0,.07,{n:1,br:1,light:0})}});
 fdHit(T.x,T.y,100*K,H,26*P,PE2.col);
 // 4) 둘레 적들에게 번개 그물이 한꺼번에 갈라져 뻗음(뻗은 번개는 잠시 붙어서 지지직 떨림) → 맞은 적에서 한 번 더 바깥으로
 const r1=live().filter(e=>e!==t.e&&Math.hypot(e.x-t.x,e.y-t.y)<230*K).slice(0,7),used=new Set([t.e,...r1]);
 r1.forEach((e,i)=>{const d=H+.08+i*.025,E={x:e.x,y:e.y-10,e};at(d,()=>xZap(T,E,6.5*K,PE2,0,.32,{n:2,br:2,light:0}));fdHit1(e,d+.02,16*P,PE2.col);at(d+.02,()=>zHit(e.x,e.y-10,K,1));
  live().filter(q=>!used.has(q)&&Math.hypot(q.x-e.x,q.y-e.y)<180*K).slice(0,2).forEach((q,j)=>{used.add(q);const d2=d+.2+j*.04;at(d2,()=>{xZap(E,{x:q.x,y:q.y-10,e:q},4.6*K,PE2,0,.24,{n:1,br:1,light:0});zHit(q.x,q.y-10,K,.6)});fdHit1(q,d2+.02,12*P,PE2.col)})});
 // 5) 마무리: 그물 전체가 한 번 더 번쩍 + 표적 자리 전기 폭발(빛 고리 없이 빛 덩어리와 불티)
 const E2=H+.62;at(E2,()=>r1.forEach((e,i)=>{xZap(T,{x:e.x,y:e.y-10,e},8*K,PE2,i*.01,.12,{n:2,br:2,light:0});at(.03+i*.015,()=>zHit(e.x,e.y-10,K,.7))}));
 at(E2+.05,()=>{kS('flare_01','#ffffff',T.x,T.y,360*K,0,.16,{s0:120*K,a:1,fout:.1});kS('star4g',PE2.col,T.x,T.y,380*K,0,.3,{s0:90*K,ease:6,a:.9,fout:.2});kS('star4',PE2.lt,T.x,T.y,200*K,0,.24,{s0:50*K,ease:6,ang:.4,a:1,fout:.16});for(let k=0;k<8;k++)at(k*.03,()=>{const an=rnd(0,TAU),rr=rnd(20,130)*K;kS('bolt'+(k%3),k%2?PE2.lt:'#ffffff',T.x+Math.cos(an)*rr,T.y+Math.sin(an)*rr*.7,rnd(100,150)*K,0,.07,{ang:rnd(0,TAU),a:1,fout:.04})});for(let k=0;k<8;k++){const an=k/8*TAU;kS('smoke_08',k%2?'#16223c':'#26365a',T.x+Math.cos(an)*40*K,T.y+12+Math.sin(an)*18*K,rnd(110,150)*K,0,1,{ground:1,blend:'source-over',vx:Math.cos(an)*460,vy:Math.sin(an)*200,drag:2.8,ang:rnd(0,TAU),a:.5,fin:.03,fout:.6,s0:40*K})}kS('scorch_03','#060c1c',T.x,T.y+14,360*K,0,2.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.03,fout:1});kS('flare_01',PE2.col,T.x,T.y,420*K,0,.55,{s0:200*K,a:.5,fout:.4});kEmit('spark_05',PE2.lt,T.x,T.y,14,0,{v:620,life:.5,s:22*K,spread:Math.PI,a:.95});
  rS('smoke_08','#0c1428',T.x,T.y,300*K,0,1,{blend:'source-over',spin:2,a:.5,fin:.05,fout:.6,s0:120*K});fuShake(1);hitStopFx(50)});
 fdHit(T.x,T.y,240*K,E2+.05,32*P,PE2.col)};

// ===== 킬 워런트 (호크아이 + 센텐스) =====
const fdSnipe=()=>{const c=live().filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<330).sort((a,b)=>(b.hp||0)-(a.hp||0)||Math.hypot(b.x-p.x,b.y-p.y)-Math.hypot(a.x-p.x,a.y-p.y))[0];return c?{x:c.x,y:c.y,a:Math.atan2(c.y-p.y,c.x-p.x),e:c}:fdT()};
// 탄: 밝게 길쭉한 탄이 총구에서 표적까지 날아감(0.07초) + 굵은 예광
const xBullet=(x0,y0,x1,y1,pal,dl,T=.07)=>{const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);kS('spark_07',pal.lt,x0,y0,70,dl,T,{ang:a,sy:.5,vx:(x1-x0)/T,vy:(y1-y0)/T,a:1,fin:0,fout:.01});kS('trace_01',pal.col,(x0+x1)/2,(y0+y1)/2,L*1.05,dl,.22,{ang:a+Math.PI/2,sx:.55,a:.7,fin:.02,fout:.18});kS('trace_01',pal.lt,(x0+x1)/2,(y0+y1)/2,L,dl,.16,{ang:a+Math.PI/2,sx:.2,a:1,fin:.02,fout:.12})};
// 공통 부품(킬 워런트): 조준 빛 웅덩이, 총구 폭발, 공기를 찢는 탄(나선 연기 + 탄도 따라 터지는 공기 연기 뭉치 + 바닥 그을린 줄), 관통 출혈 분사, 판결 불기둥
const kwMark=(x,y,K,dl,dur)=>{kS('circle_05',PKR.col,x,y+10,150*K,dl,dur,{ground:1,sy:.45,a:.4,fin:.12,fout:.15});kS('flare_01',PKR.col,x,y-12,120*K,dl,dur,{s0:40*K,a:.45,fin:.15,fout:.1});rS('smoke_08','#2a0608',x,y+6,170*K,dl,dur,{ground:1,blend:'source-over',sy:.45,spin:-1.5,a:.45,fin:.2,fout:.2,s0:220*K})};
const kwCharge=(mx,my,K,dl,T)=>{kS('flare_01',PKR.col,mx,my,130*K,dl,T,{s0:30*K,a:.75,fin:.3,fout:.03});rS('smoke_08','#3a0a10',mx,my,110*K,dl,T+.05,{blend:'source-over',spin:-5,a:.55,fin:.2,fout:.05,s0:160*K});
 for(let i=0;i<14;i++){const an=rnd(0,TAU),r=rnd(44,70)*K;kS(i%3?'spark_05':'bolt'+(i%3),i%2?PKR.lt:PKR.col,mx+Math.cos(an)*r,my+Math.sin(an)*r,(i%3?16:40)*K,dl+i*T/16,.1,{ang:an+Math.PI/2,vx:-Math.cos(an)*r*7,vy:-Math.sin(an)*r*7,a:.95,fout:.04})}
 kS('circle_05',PKR.col,p.x,p.y+12,130*K,dl,T,{ground:1,sy:.45,a:.35,fin:.3,fout:.05})};
const kwFire=(mx,my,a,K,dl,lite)=>{kS('muzzle',PKR.lt,mx,my,130*K,dl,.08,{ang:a,a:1});kS('flare_01','#ffffff',mx,my,120*K,dl,.08,{a:.9,fout:.06});kS('flare_01',PKR.col,mx,my,220*K,dl,.25,{s0:80*K,a:.6,fout:.2});
 kEmit('smoke_07','#3a2a2a',mx-Math.cos(a)*14,my-Math.sin(a)*14,lite?2:5,dl,{dir:a+Math.PI,spread:.7,v:260,life:.7,s:60*K,blend:'source-over',a:.5});kEmit('smoke_08','#4a3a36',mx,my,lite?1:3,dl,{dir:a,spread:.35,v:420,life:.5,s:50*K,blend:'source-over',a:.45});
 at(dl,()=>{fuShake(1)})};
const kwShot=(x0,y0,x1,y1,K,dl,T,lite)=>{const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0),nx=-Math.sin(a),ny=Math.cos(a);xBullet(x0,y0,x1,y1,PKR,dl,T);xSpiralTrail(x0,y0,x1,y1,15*K,'#5a1a1c',dl,{n:Math.max(lite?4:8,Math.round(L/(lite?80:34))),T,dur:lite?.6:1,lt:'#e8c8c0'});
 const n=lite?2:Math.max(3,Math.round(L/90));for(let i=1;i<=n;i++){const u=i/(n+1),px=x0+(x1-x0)*u,py=y0+(y1-y0)*u;kS('smoke_10','#d8c8c4',px,py,70*K,dl+u*T,.45,{blend:'source-over',ang:a+Math.PI/2,sx:.35,sy:1,s0:20*K,a:.42,fin:.02,fout:.35});kS('flare_01',PKR.col,px,py,60*K,dl+u*T,.12,{a:.5,fout:.1})}
 kS('scorch_02','#140306',(x0+x1)/2,(y0+y1)/2+14,L,dl+T,1.8,{ground:1,blend:'source-over',ang:a,sx:1,sy:.07,a:.5,fin:.04,fout:1})};
const kwExit=(x,y,a,K,dl,big)=>{const S=(big?150:110)*K;
 // 맞은 자리 붉은 폭발: 흰 섬광 → 붉은 십자 빛 → 폭발 구름(그을린 불덩이 2겹) → 사방 불길 + 탄 방향으로 불길과 피 분사 → 검붉은 연기, 바닥 그을음과 핏자국
 kS('flare_01','#ffffff',x,y-12,S*1.5,dl,.09,{s0:S*.5,a:1,fout:.06});kS('star4',PKR.lt,x,y-12,S*1.8,dl,.18,{s0:S*.5,ease:6,ang:a,a:1,fout:.12});kS('flare_01',PKR.col,x,y-12,S*2.6,dl,.32,{s0:S*.8,a:.55,fout:.22});
 kS('scorch_03',PKR.col,x,y-14,S*1.9,dl,.36,{s0:S*.5,core:.25,ang:rnd(0,TAU),a:.8,ease:4});kS('scorch_01','#ff8060',x,y-14,S*1.5,dl+.03,.32,{s0:S*.4,ang:rnd(0,TAU),a:.6,ease:4});
 kEmit('flame_01',PKR.col,x,y-12,big?10:3,dl,{v:S*3,life:.38,s:S*.55,spread:Math.PI,a:.8});kEmit('flame_01','#ff7a50',x,y-12,big?8:2,dl,{dir:a,spread:.4,v:big?760:560,life:.42,s:S*.5,a:.85,n:0});
 kEmit('smoke_07','#3a1414',x,y-10,big?7:1,dl+.04,{v:S*1.6,life:.9,s:S*.75,spread:Math.PI,blend:'source-over',a:.5});
 kS('scorch_02','#140306',x,y+8,S*1.6,dl,1.8,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.6,fin:.04,fout:.9});xSplat(x+Math.cos(a)*S*.5,y+Math.sin(a)*S*.3+6,S*.9,PR,dl+.04);kSpray(x,y-12,big?16:6,a,.7,640,PKR.lt,dl,{life:.3,L:8,g:400});
 const yy=y-12;kS('star4',PKR.lt,x,yy,S*3.4,dl,.16,{ang:a,sy:.18,s0:S,ease:6,a:1,fout:.1});kS('star4','#ff3040',x,yy,S*2.6,dl+.01,.2,{ang:a+Math.PI/2,sy:.2,s0:S*.8,ease:6,a:.9,fout:.12});
 kS('flare_01','#ffb070',x,yy,S*1.1,dl,.16,{a:.95,fout:.1});
 for(let i=0;i<(big?7:4);i++){const an=a+(i/(big?7:4))*TAU+rnd(-.3,.3),v=(big?420:320)*rnd(.8,1.2),L=S*rnd(.42,.6),tx='blade'+(i%3);kS(tx+'_k','#0a0204',x,yy,L,dl,.22,{blend:'source-over',ang:an,sy:.75,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8,drag:5,a:.95,fout:.16});kS(tx+'_r','#ff2a30',x,yy,L,dl,.22,{ang:an,sy:.75,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8,drag:5,a:.9,fout:.16})}

 if(big)fdEnd(()=>{fuShake(1);hitStopFx(60)},dl)};
const kwPillar=(x,y,K,dl,S=1)=>{at(dl,()=>{kS('flare_01','#ffffff',x,y-20,140*K*S,0,.1,{a:.95,fout:.08});kS('trace_01',PKR.col,x,y-200*K*S,520*K*S,0,.6,{sx:2.4*S,a:.6,fin:.04,fout:.4});for(let k=0;k<(S<1?3:7);k++)kS(k%2?'flame_02':'flame_01',k%3?PKR.col:'#ff6a40',x+rnd(-8,8),y-k*44*K*S,(150-k*10)*K*S,k*.035,.55,{anc:.9,a:.85,fin:.03,fout:.35,vy:-120,s0:40*K});kS('flare_01',PKR.col,x,y-120*K*S,300*K*S,0,.6,{s0:120*K,a:.5,fin:.04,fout:.4});kS('trace_01','#ffd8c8',x,y-190*K*S,480*K*S,.02,.4,{sx:.9*S,a:.85,fin:.04,fout:.3});
 kEmit('flame_01',PKR.col,x,y,S<1?4:14,0,{dir:-Math.PI/2,spread:.28,v:760*S,life:.55,s:70*K*S,a:.85});kEmit('flame_02','#ff6a40',x,y,S<1?3:8,.04,{dir:-Math.PI/2,spread:.35,v:540*S,life:.7,s:60*K*S,a:.7});kEmit('flame_02','#2a0a0a',x,y-30,S<1?2:8,.1,{dir:-Math.PI/2,spread:.5,v:300,life:1.1,s:80*K*S,blend:'source-over',a:.55});
 kS('scorch_03','#120204',x,y+8,190*K*S,0,2.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:1});
 for(let i=0;i<(S<1?3:12);i++)kS('spark_05',i%2?PKR.lt:PKR.col,x+rnd(-40,40)*K,y-rnd(0,160)*K*S,rnd(10,16),rnd(0,.5),rnd(.6,1.1),{vy:-rnd(80,200),vx:rnd(-30,30),a:.9,fout:.4});fuShake(1)})};
// 1: 처형 저격 — 표적 발밑에 붉은 조준 빛 → 총구에 붉은 기운이 빨려 듦 → 굉음과 함께 탄이 공기를 찢고 날아가 꿰뚫음(뒤로 피와 불길 분사) → 잠시 뒤 표적 자리에서 판결의 불기둥
FD.kw1=()=>{const t=fdSnipe(),K=FK*1.25,P=FP,mx=p.x,my=p.y-18,a=t.a,B=.48,T=.07;
 kwMark(t.x,t.y,K,0,B+.1);kwCharge(mx,my,K,0,B);kwFire(mx,my,a,K,B);kwShot(mx,my,t.x,t.y-10,K,B,T);
 const H=B+T;kwExit(t.x,t.y,a,K,H,true);at(H,()=>hitStopFx(70));fdHit(t.x,t.y,40*K,H,60*P,PKR.col);fdHit(t.x,t.y,110*K,H+.05,18*P,PKR.col);
 kwPillar(t.x,t.y,K,H+.42,1.1);fdHit(t.x,t.y,130*K,H+.44,30*P,PKR.col)};
// 2: 판결 연사 — 체력 높은 적 5명 발밑에 차례로 조준 빛 → 다섯 발이 연달아(총구 폭발, 공기 연기, 관통 분사) → 마지막에 다섯 자리에서 불기둥이 한꺼번에
FD.kw2=()=>{const K=FK*1.25,P=FP,mx=p.x,my=p.y-18;const tg=live().filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<420).sort((a,b)=>(b.hp||0)-(a.hp||0)).slice(0,5);if(!tg.length){const t=fdT();tg.push({x:t.x,y:t.y,hp:1})}
 // 1) 판결 표식: 표적마다 발밑 붉은 빛 웅덩이 + 위에서 내려오는 흐린 붉은 빛줄기 + 발밑에 감겨 도는 검붉은 연기
 tg.forEach((e,i)=>{kwMark(e.x,e.y,K,i*.06,1.35);kS('trace_01',PKR.col,e.x,e.y-170*K,360*K,i*.06,.5,{sx:1.4,a:.32,fin:.15,fout:.2});kS('flare_01',PKR.col,e.x,e.y-12,110*K,i*.06+.1,.3,{s0:30*K,a:.5,fin:.1,fout:.15})});
 // 2) 장전: 총구로 붉은 기운이 빨려 들고 요원 발밑이 달아오름, 뒤로 검붉은 연기가 끌려 들어감
 kwCharge(mx,my,K,0,.38);kEmit('smoke_08','#3a0a10',mx,my,4,0,{dir:0,spread:Math.PI,v:-180,life:.4,s:70*K,blend:'source-over',a:.45});
 // 3) 연사: 발마다 총구 폭발 + 탄피(작은 금빛 조각) 튐 + 공기 찢는 탄 + 관통 분사 + 짧은 화면 흔들림
 tg.forEach((e,i)=>{const d=.4+i*.13,a=Math.atan2(e.y-p.y,e.x-p.x);at(d,()=>{kwFire(mx,my,a,K,0,1);kwShot(mx,my,e.x,e.y-10,K,0,.05,1);kwExit(e.x,e.y,a,K,.05,false);kS('flare_01','#ffd0b0',e.x,e.y-12,160*K,.05,.12,{a:.9,fout:.08})});if(e.hp>0&&e.maxHp)kHitD(e,p.x,p.y,46,d+.05,26*P,PKR.col)});
 // 4) 판결: 다섯 자리에서 차례로 불기둥 → 각 자리 바닥 먼지 파동 → 마지막에 가운데로 붉은 섬광, 불티가 비처럼 내림
 const E=.4+tg.length*.13+.25;tg.forEach((e,i)=>{kwPillar(e.x,e.y,K,E+i*.07,.95);at(E+i*.07,()=>{for(let k=0;k<2;k++){const an=k*Math.PI+rnd(0,1);kS('smoke_07','#3a1a14',e.x+Math.cos(an)*16,e.y+10+Math.sin(an)*8,rnd(80,110)*K,0,.6,{ground:1,blend:'source-over',vx:Math.cos(an)*300,vy:Math.sin(an)*130,drag:3,ang:rnd(0,TAU),a:.45,fin:.03,fout:.55,s0:20*K})}});fdHit(e.x,e.y,100*K,E+.02+i*.07,26*P,PKR.col)});
 const F=E+tg.length*.07+.15;at(F,()=>{kS('flare_01',PKR.col,p.x,p.y-20,520*K,0,.5,{s0:200*K,a:.35,fin:.03,fout:.4});for(let i=0;i<18;i++)kS('spark_05',i%2?PKR.lt:PKR.col,p.x+rnd(-260,260)*K,p.y-rnd(200,360)*K,rnd(10,16),rnd(0,.5),rnd(.8,1.2),{vy:rnd(160,260),vx:rnd(-30,30),a:.9,fin:.05,fout:.4});hitStopFx(60)})};

// 3: 관통 처형 — 일직선 위 적 전부: 조준 → 한 발이 줄 위의 적을 차례로 꿰뚫음(적마다 분사) → 탄이 지나간 땅이 길게 패며 양옆으로 흙먼지 → 꿰뚫린 자리마다 차례로 불기둥
FD.kw3=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=p.x,my=p.y-18,a=t.a,L=600*K,ex=mx+Math.cos(a)*L,ey=my+Math.sin(a)*L,nx=-Math.sin(a),ny=Math.cos(a),B=.42,T=.14;
 const line=live().filter(e=>{const ax=e.x-mx,ay=e.y-my,tt=ax*Math.cos(a)+ay*Math.sin(a),dd=Math.abs(-ax*Math.sin(a)+ay*Math.cos(a));return tt>0&&tt<L&&dd<40*K+(e.r||0)}).sort((q,w)=>Math.hypot(q.x-mx,q.y-my)-Math.hypot(w.x-mx,w.y-my));
 for(let i=0;i<5;i++){const u=(i+.5)/5;kS('circle_05',PKR.col,mx+(ex-mx)*u,my+(ey-my)*u+12,90*K,i*.04,B,{ground:1,sy:.45,a:.28,fin:.15,fout:.1})}
 kwCharge(mx,my,K,0,B);kwFire(mx,my,a,K,B);kwShot(mx,my,ex,ey,K,B,T);
 kS('scorch_01','#140306',(mx+ex)/2,(my+ey)/2+16,L*1.05,B+T,2.6,{ground:1,blend:'source-over',ang:a,sx:1,sy:.16,a:.65,fin:.04,fout:1.2});
 for(let i=0;i<12;i++){const u=(i+.5)/12,px=mx+(ex-mx)*u,py=my+(ey-my)*u+14,d=B+u*T;for(const sd of [-1,1])kS('smoke_07','#4a3630',px+nx*sd*14,py+ny*sd*8,rnd(60,90)*K,d,.9,{ground:1,blend:'source-over',vx:nx*sd*240,vy:ny*sd*120,drag:3,ang:rnd(0,TAU),a:.5,fin:.04,fout:.6,s0:20*K});}
 line.forEach((e,i)=>{const u=Math.hypot(e.x-mx,e.y-my)/L,d=B+u*T;kwExit(e.x,e.y,a,K,d,i===line.length-1);fdHit1(e,d,24*P,PKR.col);kwPillar(e.x,e.y,K,B+T+.3+i*.08,.85);fdHit(e.x,e.y,90*K,B+T+.32+i*.08,18*P,PKR.col)});
 if(!line.length)kwExit(ex,ey,a,K,B+T,true);at(B+.02,()=>hitStopFx(40))};

// ===== 다크 페더 (래피드 + 레이븐) =====
// 공통 부품(다크 페더): 깃털 한 장이 연기 꼬리를 끌며 날아가 꽂힘, 꽂힌 자리 보랏빛 파열 + 깃털 부스러기, 날개(부채꼴 깃털 + 검은 연기 + 보랏빛 테 빛)
const dfShoot=(x0,y0,x1,y1,s,dl,fly,o={})=>{const an=Math.atan2(y1-y0,x1-x0);xFeather(x0,y0,s,an,(x1-x0)/fly,(y1-y0)/fly,dl,fly+.12,{spin:0,fout:.12,glow:o.glow});
 const n=2;for(let k=1;k<=n;k++){const u=k/(n+1);kS('smoke_08',k%2?'#140a22':'#2a1648',x0+(x1-x0)*u,y0+(y1-y0)*u,s*1.3,dl+fly*u,.38,{blend:'source-over',ang:an,sx:1.4,sy:.6,a:.5,fin:.02,fout:.4,s0:s*.4})}
 at(dl+fly,()=>{kS('flare_01','#ffffff',x1,y1,s*2,0,.09,{a:.95,fout:.06});kS('star4',PDF.lt,x1,y1,s*4,0,.18,{ang:an,sy:.22,s0:s,ease:6,a:1,fout:.12});kS('star4',PDF.col,x1,y1,s*3,0,.2,{ang:an+Math.PI/2,sy:.25,s0:s*.8,ease:6,a:.85,fout:.12});kS('scorch_03',PDF.col,x1,y1,s*3.2,0,.32,{s0:s,core:.25,ang:rnd(0,TAU),a:.7,ease:4});kS('flare_01',PDF.col,x1,y1,s*3.6,0,.28,{s0:s,a:.6,fout:.2});kS('spark_06',PDF.lt,x1,y1,s*1.6,0,.08,{ang:an,a:.95,fout:.05});kS('smoke_07','#1a0e2a',x1,y1+4,s*1.8,0,.6,{blend:'source-over',ang:rnd(0,TAU),a:.55,fout:.4,s0:s*.6});
  for(let k=0;k<2;k++)xFeather(x1,y1,s*.45,rnd(0,TAU),Math.cos(an+Math.PI+rnd(-.9,.9))*rnd(120,260),Math.sin(an+Math.PI+rnd(-.9,.9))*rnd(80,180),0,.5,{g:300,drag:2,fout:.3})})};
const dfWing=(cx,cy,K,dl,dur,flap)=>{for(const sd of [-1,1]){rS('smoke_08','#0e0818',cx+sd*60*K,cy-20*K,170*K,dl,dur,{blend:'source-over',spin:sd*.8,a:.6,fin:.15,fout:.3,s0:60*K});kS('flare_01',PDF.col,cx+sd*70*K,cy-26*K,170*K,dl,dur,{s0:60*K,a:.32,fin:.15,fout:.3});
  for(let i=0;i<11;i++){const u=i/10,an=(sd<0?Math.PI:0)+sd*(-1.25+u*1.15),r=(36+u*62)*K;xFeather(cx+Math.cos(an)*r*.55,cy-14*K+Math.sin(an)*r*.55,(52+u*26)*K,an,Math.cos(an)*(flap||40),Math.sin(an)*(flap||40),dl+i*.018,dur,{s0:12*K,spin:0,drag:5,fout:.25})}}};
// 1: 흑익 폭풍 — 등 뒤로 검은 날개가 촤르륵 펼쳐짐 → 날갯짓 세 번, 칠 때마다 깃털이 부채꼴로 쏟아져 연기 꼬리를 끌며 꽂힘(보랏빛 파열) → 마지막에 날개가 통째로 깃털 폭풍이 되어 터짐
FD.df1=()=>{const K=FK*1.25,P=FP,cx=p.x,cy=p.y-24,t=fdT(),a=t.a;
 dfWing(cx,cy,K,0,1.25);kS('circle_05',PDF.col,cx,cy+30,220*K,0,1.2,{ground:1,sy:.45,a:.3,fin:.2,fout:.3});
 for(let w=0;w<3;w++){const d=.32+w*.24;at(d,()=>{kS('flare_01',PDF.col,cx,cy,200*K,0,.2,{s0:80*K,a:.5,fout:.15});kEmit('smoke_07','#140a22',cx,cy,6,0,{dir:a,spread:.7,v:380,life:.6,s:70*K,blend:'source-over',a:.45});fuShake(1)});
  const tg=live().filter(e=>Math.hypot(e.x-cx,e.y-cy)<340*K&&Math.cos(Math.atan2(e.y-cy,e.x-cx)-a)>.15).slice(0,9);
  for(let i=0;i<9;i++){const sp=a+(i-4)*.17+rnd(-.05,.05),e=tg[i],L=rnd(260,330)*K,tx=e?e.x:cx+Math.cos(sp)*L,ty=e?e.y-10:cy+Math.sin(sp)*L;at(d,()=>dfShoot(cx,cy,tx,ty,rnd(40,50)*K,i*.012,.16));if(e)fdHit1(e,d+.17+i*.012,12*P,PDF.col)}}
 const E=1.1;at(E,()=>{kS('flare_01','#ffffff',cx,cy,150*K,0,.1,{a:.85,fout:.08});kS('flare_01',PDF.col,cx,cy,420*K,0,.5,{s0:140*K,a:.55,fout:.35});rS('smoke_08','#0e0818',cx,cy,360*K,0,1,{blend:'source-over',spin:2,a:.55,fin:.04,fout:.6,s0:120*K});
  for(let i=0;i<28;i++){const an=i/28*TAU+rnd(-.1,.1),v=rnd(560,820);xFeather(cx,cy,rnd(40,54)*K,an,Math.cos(an)*v,Math.sin(an)*v*.8,rnd(0,.05),.5,{spin:rnd(-2,2),drag:2.2,fout:.18})}fuShake(1);hitStopFx(46)});
 fdHit(cx,cy,220*K,E+.05,24*P,PDF.col)};
// 2: 깃털 소용돌이 — 요원 둘레에 검은 깃털과 연기가 감겨 돌며 위로 솟는 소용돌이(가운데 보랏빛 눈) → 적이 빨려 들며 계속 베임 → 소용돌이가 한 점으로 짓눌렸다가 깃털이 사방으로 터져 나감
R.fOrb=(c,o,q,age)=>{const f=clamp(age/.2,0,1)*(o.shrink&&age>o.shrink?clamp(1-(age-o.shrink)/(o.dur-o.shrink),0,1):1);if(age>o.dur)return;const sp=o.w0+(o.w1-o.w0)*clamp(age/o.dur,0,1);if(!o.F)o.F=Array.from({length:o.n},(_,i)=>({a:i/o.n*TAU+rnd(-.2,.2),r:o.r*rnd(.45,1.05),h:rnd(0,1),v:i%3,s:rnd(.8,1.2)}));
 const rr=o.shrink&&age>o.shrink?clamp(1-(age-o.shrink)/(o.dur-o.shrink),.08,1):1;
 const P=o.F.map(z=>{const an=z.a+sp*age*(1.3-.5*z.r/o.r),hh=(z.h+age*.5)%1,x=o.x+Math.cos(an)*z.r*rr*(.6+.5*hh),y=o.y+Math.sin(an)*z.r*rr*.42*(.6+.5*hh)-hh*o.H*rr,d=Math.sin(an);return {z,an,x,y,d,hh}}).sort((a,b)=>a.d-b.d);
 for(const e of P){const S=o.s*e.z.s*(.7+.3*(e.d+1)/2);c.save();c.translate(e.x,e.y);c.rotate(e.an+Math.PI/2*(o.w1>0?1:-1));c.scale(1,.55+.45*Math.abs(Math.cos(e.an)));
  for(const [sf,col,bl,al] of [['_e','#8a4aff','lighter',.7],['_k','#07050c','source-over',.97],['_s','#9a7ad8','lighter',.8]]){const t=kTint('feather'+e.z.v+sf,col);if(!t)continue;c.globalCompositeOperation=bl;c.globalAlpha=clamp(al*f*(e.d<0?.55:1)*(1-e.hh*.5),0,1);c.drawImage(t,-S/2,-S/2,S,S)}c.restore()}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'};
FD.df2=()=>{const K=FK*1.25,P=FP,cx=p.x,cy=p.y-10,D=1.4,SH=1.12;
 // 1) 바닥이 검보랏빛으로 물들고 깃털 소용돌이가 일어남(가운데 보랏빛 눈, 위로 솟는 깃털, 위에서 빨려 드는 깃털)
 kS('circle_05',PDF.col,cx,cy+16,440*K,0,D,{ground:1,sy:.45,a:.34,fin:.2,fout:.2});kS('scorch_03','#08040e',cx,cy+18,300*K,.1,D+1.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.55,fin:.3,fout:1});
 add({k:'fOrb',x:cx,y:cy,r:200*K,H:250*K,n:52,s:56*K,w0:3,w1:11,dur:D,shrink:SH,t:3});
 for(let i=0;i<3;i++)rS(i%2?'smoke_08':'smoke_10',i?'#5a32b0':'#8a5aff',cx,cy-30*K-i*60*K,(390-i*65)*K,i*.06,D-.05,{sy:.5,spin:-(4+i*1.5),a:.32,fin:.2,fout:.25,s0:120*K});
 for(let i=0;i<4;i++)rS(i%2?'smoke_08':'smoke_07',i%2?'#0e0818':'#24143e',cx,cy-i*50*K,(360-i*55)*K,i*.05,D-.05,{blend:'source-over',sy:.5,spin:-(3+i),a:.5,fin:.2,fout:.25,s0:120*K});
 rS('twirl_02','#8a5aff',cx,cy,420*K,0,D,{sy:.42,spin:-9,a:.55,fin:.2,fout:.25,s0:100*K});kS('flare_01',PDF.col,cx,cy-60*K,230*K,.1,D-.1,{s0:60*K,a:.55,fin:.2,fout:.1});kS('flare_01',PDF.lt,cx,cy-40*K,70*K,.2,D-.2,{s0:20*K,a:.75,fin:.2,fout:.1});
 for(let i=0;i<12;i++){const d=.1+i*.08,an=rnd(0,TAU),sx=cx+Math.cos(an)*260*K,sy=cy-220*K+rnd(-40,40);xFeather(sx,sy,rnd(34,44)*K,Math.atan2(cy-sy,cx-sx),(cx-sx)/.45,(cy-40*K-sy)/.45,d,.5,{spin:rnd(-6,6),fout:.15})}
 // 2) 흡인은 살짝만, 그동안 둘레 적을 계속 베고, 소용돌이에서 깃털 칼날이 가까운 적에게 날아가 꽂힘, 속에서 보랏빛이 번쩍
 for(let k=0;k<7;k++){fdPull(cx,cy,240*K,.015,.15+k*.15);fdHit(cx,cy,170*K,.18+k*.15,5*P,PDF.col)}for(let k=0;k<7;k++)at(.18+k*.15,()=>{live().filter(e=>Math.hypot(e.x-cx,e.y-cy)<190*K).slice(0,6).forEach((e,i)=>{const an=rnd(0,TAU),q=e.y-12;kS('blade'+(i%3)+'_k','#07050c',e.x,q,60*K,i*.02,.2,{blend:'source-over',ang:an,sy:.4,a:.9,fout:.12});kS('blade'+(i%3)+'_r','#a070ff',e.x,q,60*K,i*.02,.2,{ang:an,sy:.4,a:.9,fout:.12});kS('flare_01',PDF.col,e.x,q,70*K,i*.02,.16,{a:.6,fout:.1});if(i<3)xFeather(e.x,q,rnd(22,30)*K,rnd(0,TAU),rnd(-160,160),rnd(-160,40),i*.02,.4,{g:300,drag:2,fout:.25})})});
 for(let w=0;w<4;w++)at(.3+w*.22,()=>{live().filter(e=>Math.hypot(e.x-cx,e.y-cy)<300*K).slice(0,3).forEach((e,i)=>{const an=rnd(0,TAU);dfShoot(cx+Math.cos(an)*110*K,cy+Math.sin(an)*46*K-40*K,e.x,e.y-10,rnd(40,50)*K,i*.03,.14);fdHit1(e,.15+i*.03,8*P,PDF.col)})});
 for(let i=0;i<8;i++)at(.2+i*.14,()=>{const an=rnd(0,TAU),rr=rnd(10,60)*K;kS('bolt'+(i%3),i%2?PDF.lt:'#ffffff',cx+Math.cos(an)*rr,cy-40*K+Math.sin(an)*rr*.6,rnd(60,90)*K,0,.07,{ang:rnd(0,TAU),a:1,fout:.04});kS('flare_01',PDF.col,cx,cy-40*K,200*K,0,.14,{s0:80*K,a:.45,fout:.1})});
 // 3) 짓눌림 → 터짐: 한 점으로 빨려 들며 빛이 모임 → 흰 섬광, 깃털 폭풍이 사방으로, 검은 연기 파동, 바닥 금, 깃털이 천천히 흩날려 내려앉음
 at(SH,()=>{kS('flare_01',PDF.lt,cx,cy-30*K,260*K,0,.28,{s1:40*K,s0:260*K,a:.8,fin:.2,fout:.02});for(let i=0;i<14;i++){const an=rnd(0,TAU),r=rnd(120,200)*K;kS('spark_05',PDF.lt,cx+Math.cos(an)*r,cy-30*K+Math.sin(an)*r*.6,16,0,.26,{vx:-Math.cos(an)*r*3.4,vy:-Math.sin(an)*r*2,a:.95,fout:.05})}});
 at(D,()=>{kS('flare_01','#ffffff',cx,cy-20,220*K,0,.12,{a:1,fout:.08});kS('flare_01',PDF.col,cx,cy,520*K,0,.55,{s0:160*K,a:.55,fout:.4});kS('star4g',PDF.col,cx,cy-20,300*K,0,.3,{s0:70*K,ease:6,a:.8,fout:.2});rS('smoke_08','#0e0818',cx,cy,400*K,0,1.1,{blend:'source-over',spin:2.4,a:.55,fin:.04,fout:.7,s0:100*K});
  for(let k=0;k<14;k++){const an=k/14*TAU;kS('smoke_07',k%2?'#140a22':'#2a1648',cx+Math.cos(an)*36*K,cy+14+Math.sin(an)*16*K,rnd(100,140)*K,0,.9,{ground:1,blend:'source-over',vx:Math.cos(an)*440,vy:Math.sin(an)*190,drag:2.8,ang:rnd(0,TAU),a:.5,fin:.03,fout:.6,s0:30*K})}
  for(let i=0;i<34;i++){const an=i/34*TAU+rnd(-.1,.1),v=rnd(600,900);xFeather(cx,cy-20,rnd(38,52)*K,an,Math.cos(an)*v,Math.sin(an)*v*.8,rnd(0,.04),.5,{spin:rnd(-2,2),drag:2.2,fout:.18})}
  for(let i=0;i<16;i++)xFeather(cx+rnd(-200,200)*K,cy-rnd(160,300)*K,rnd(30,40)*K,rnd(0,TAU),rnd(-30,30),rnd(50,90),.15+rnd(0,.4),1.3,{spin:rnd(-1.5,1.5),g:20,fout:.5});
  for(let i=0;i<12;i++)at(.02+i*.03,()=>{const an=rnd(0,TAU),rr=rnd(20,110)*K;kS('bolt'+(i%3),i%2?PDF.lt:'#ffffff',cx+Math.cos(an)*rr,cy-20+Math.sin(an)*rr*.6,rnd(60,100)*K,0,.07,{ang:rnd(0,TAU),a:1,fout:.04})});fuShake(1);hitStopFx(55)});
 fdHit(cx,cy,260*K,D+.04,30*P,PDF.col)};

// 3: 깃털비 — 머리 위에 검은 깃털 구름이 끓어오르고 속에서 보랏빛이 번쩍임 → 깃털이 비처럼 비스듬히 쏟아져(연기 꼬리) 적들에게 꽂힘 → 마지막에 구름이 무너지며 요원 둘레로 깃털 폭풍
FD.df3=()=>{const K=FK*1.25,P=FP,cx=p.x,cy=p.y-20,top=cy-280*K;
 for(let i=0;i<8;i++)rS(['smoke_08','smoke_07','smoke_10'][i%3],i%2?'#0c0616':'#24143e',cx+(i-3.5)*55*K,top+rnd(-25,25),170*K,i*.03,1.5,{blend:'source-over',spin:rnd(-.6,.6),ang:rnd(0,TAU),a:.62,fin:.2,fout:.35,s0:80*K});
 for(let i=0;i<7;i++)at(.15+i*.16,()=>{const x=cx+rnd(-180,180)*K,y=top+rnd(-20,20);kS('flare_01',PDF.col,x,y,170*K,0,.16,{s0:70*K,a:.6,fout:.12});kS('bolt'+(i%3),PDF.lt,x,y,rnd(60,90)*K,0,.06,{ang:rnd(0,TAU),a:.9,fout:.04})});
 const tg=live().filter(e=>Math.hypot(e.x-cx,e.y-cy)<330*K);const n=26;
 for(let i=0;i<n;i++){const e=tg.length?tg[i%tg.length]:null,tx=e?e.x+rnd(-14,14):cx+rnd(-260,260)*K,ty=e?e.y-6:cy+rnd(-200,200)*K,d=.3+i*.032,fly=.2;at(d,()=>dfShoot(tx-110*K,ty-330*K,tx,ty,rnd(42,54)*K,0,fly));if(e)fdHit1(e,d+fly,10*P,PDF.col)}
 const E=.3+n*.032+.3;at(E,()=>{kS('flare_01','#ffffff',cx,cy,150*K,0,.1,{a:.9,fout:.08});kS('flare_01',PDF.col,cx,cy,420*K,0,.5,{s0:140*K,a:.55,fout:.35});rS('smoke_08','#0e0818',cx,cy,340*K,0,1,{blend:'source-over',spin:2,a:.55,fin:.04,fout:.6,s0:100*K});
  for(let i=0;i<24;i++){const an=i/24*TAU,v=rnd(540,760);xFeather(cx,cy,rnd(40,52)*K,an,Math.cos(an)*v,Math.sin(an)*v*.8,rnd(0,.04),.48,{spin:rnd(-2,2),drag:2.2,fout:.16})}fuShake(1);hitStopFx(40)});
 fdHit(cx,cy,220*K,E,24*P,PDF.col)};

// 기본 효과의 'slash'(예전 호 선)를 스칼렛 칼날로: 색은 그 효과 색을 날 빛으로 쓰고 몸통은 검게, 면에 같은 계열 어두운 거친 터치
const SLC2=new Map(),hx=c=>{c=String(c||'#ff2a30');if(/^#[0-9a-f]{3}$/i.test(c))c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return /^#[0-9a-f]{6}/i.test(c)?c.slice(0,7):'#ff2a30'},
 mixC=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),r=x=>(x>>16)&255,g=x=>(x>>8)&255,bb=x=>x&255,m=(u,v)=>Math.round(u+(v-u)*t);return '#'+[m(r(A),r(B)),m(g(A),g(B)),m(bb(A),bb(B))].map(v=>v.toString(16).padStart(2,'0')).join('')},
 bladeL=col=>{col=hx(col);let L=SLC2.get(col);if(!L){L=[['_g',col,'lighter',.95],['_k',mixC(col,'#000000',.78),'source-over',.72],['_t',mixC(col,'#000000',.3),'source-over',.85],['_c',mixC(col,'#ffffff',.15),'lighter',1],['_u',mixC(col,'#ffffff',.45),'lighter',.95],['_r',mixC(col,'#ffffff',.1),'lighter',1]]/*BRIGHT1217*/;SLC2.set(col,L)}return L};
window.__fdxSlash=(x,y,r,color)=>{const L=bladeL(color),a0=rnd(0,TAU),dir=Math.random()<.5?1:-1,sw=dir*rnd(1.9,2.4),th=Math.max(10,r*.26);
 add({k:'slS',tex:'blade'+((Math.random()*3)|0),L,x,y:y-8,r:r*.82,a0,sw,th,T:.07,fo:.18,hold:.06,Lf:1,sy:.78,dur:.33,delay:0,t:3});
 add({k:'slS',tex:'blade'+((Math.random()*3)|0),L,x:x+rnd(-.1,.1)*r,y:y-8+rnd(-.1,.1)*r,r:r*.7,a0:a0+dir*rnd(1.2,2),sw:-sw*.9,th:th*.85,T:.07,fo:.18,hold:.05,Lf:1,sy:.78,dur:.32,delay:.06,t:3});return true};

// 예전 초승달 베기(kSlash, 선 다각형)를 전부 스칼렛 칼날로 바꿔 그림. 같은 자리 겹쳐 그리던 밑칠, 덧칠은 하나로 합침
const SLDUP=new Map(),lum=c=>{const v=parseInt(hx(c).slice(1),16);return (.3*((v>>16)&255)+.59*((v>>8)&255)+.11*(v&255))/255};
if(!R.__kSl0){R.__kSl0=R.kSlash;R.kSlash=(c,o,q,age)=>{if(!o._cv){o._cv=1;const now=performance.now(),key=Math.round(o.x/8)+','+Math.round(o.y/8)+','+Math.round(o.a*3)+','+Math.round(now/80);
  if(SLDUP.has(key)||lum(o.col)>.86){o._skip=1}else{SLDUP.set(key,now);if(SLDUP.size>300)for(const [k,t] of SLDUP)if(now-t>500)SLDUP.delete(k)}
  if(!o._skip){const col=lum(o.col)<.18?'#e0101e':o.col,P0=o.follow?{x:o.follow.x,y:o.follow.y}:{x:o.x,y:o.y};
   // 2026-12-11 사용자: 시스템(원래 반원으로 휘두르는 궤적, 크기, 방향, 타이밍)은 그대로, 그림만 스칼렛 칼날로
   Object.assign(o,{tex:'blade0',L:bladeL(col),x:P0.x,y:P0.y,r:o.R,a0:o.a-o.span*o.dir/2,sw:o.span*o.dir,th:o.R*.24,hold:.04,Lf:1,sy:o.sy??.82});o.follow=null}}
 if(o._skip)return;return R.slS(c,o,q,age)}}
window.__fdxRift=o=>{if(o._fx)return true;o._fx=1;const L=bladeL(o.color);
 for(const k of o.cuts){const nx=-Math.sin(k.a),ny=Math.cos(k.a),cx=o.x+nx*k.off,cy=o.y+ny*k.off,A=arcThru(cx,cy,k.a,k.L*2.1,.14,Math.random()<.5?1:-1);
  add({k:'slS',tex:'blade'+((Math.random()*3)|0),L,x:A.cx,y:A.cy,r:A.r,a0:A.a0,sw:A.sw,th:Math.max(12,o.r*.16),T:.07,fo:.2,hold:.08,Lf:1,sy:1,dur:.4,delay:k.dl,t:3})}
 return true};

// ===== 베기 계열 공통(2026-12-11): 시스템(궤적, 크기, 방향, 시차)은 원래대로, 그림만 스칼렛 칼날 질감으로 =====
// 곧은 칼날: 칼날 질감을 길이 방향으로 펴서 그림(앞에서부터 그어지며 나타남). 양끝은 질감 자체가 날카롭게 빠짐
const slLineDraw=(c,x,y,ang,Ln,th,L,k,al,v)=>{if(al<=.01||k<=0)return;const Hd=th*3.75;c.save();c.translate(x,y);c.rotate(ang);
 for(const [sf,col,bl,a] of L){const t=kTint('blade'+v+sf,col);if(!t)continue;c.globalCompositeOperation=bl;c.globalAlpha=clamp(a*al,0,1);c.drawImage(t,0,51,256*k,154,-Ln/2,-Hd/2,Ln*k,Hd)}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
R.slLine=(c,o,q,age)=>{const T=o.T||.07,h=clamp(age/T,0,1),ex=age>T+(o.hold||.06)?clamp((age-T-(o.hold||.06))/(o.fo||.2),0,1):0;if(ex>=1)return;slLineDraw(c,o.x,o.y,o.ang,o.len,o.th,o.L,1-Math.pow(1-h,2.2),(1-ex)*Math.min(1,h*3),o.v|0)};
// 차원 검격(rift): 단계별 줄 수, 각도, 간격, 길이, 시차 그대로 → 곧은 칼날
window.__fdxRift=o=>{if(o._fx)return true;o._fx=1;const L=bladeL(o.color);
 for(const k of o.cuts){const nx=-Math.sin(k.a),ny=Math.cos(k.a);add({k:'slLine',x:o.x+nx*k.off,y:o.y+ny*k.off,ang:k.a,len:k.L*2.1,th:Math.max(12,o.r*.15),L,v:(Math.random()*3)|0,T:.07,hold:.1,fo:.22,dur:.45,delay:k.dl,t:3})}
 return true};
// 그림 색 읽기(예전 칼날 그림의 색을 그대로 날 빛 색으로)
const SPC=new WeakMap(),sprCol=spr=>{let c=SPC.get(spr);if(c)return c;try{const g=spr.getContext?spr.getContext('2d'):null;if(g){const d=g.getImageData(0,0,spr.width,spr.height).data;let r=0,gg=0,b=0,n=0;for(let i=0;i<d.length;i+=64){const a=d[i+3];if(a>120){r+=d[i];gg+=d[i+1];b+=d[i+2];n++}}if(n){let A=[r/n,gg/n,b/n];const mn=Math.min(...A);A=A.map(v=>v-mn*.75);const mx=Math.max(...A)||1;c='#'+A.map(v=>Math.min(255,Math.round(v/mx*235)).toString(16).padStart(2,'0')).join('')}}}catch(_){}c=c||'#c08aff';SPC.set(spr,c);return c};
// 초승달 그림(drawSlash) 대신: 같은 자리, 같은 각, 같은 진행도로 스칼렛 칼날 호를 그림
const FDD=new Map(),dupe=(x,y,ang)=>{const fr=Math.floor(performance.now()/14),key=fr+','+Math.round(x/10)+','+Math.round(y/10)+','+Math.round(ang*3);if(FDD.has(key))return true;FDD.set(key,1);if(FDD.size>400)FDD.clear();return false},whiteish=c=>{const v=parseInt(c.slice(1),16);return Math.min((v>>16)&255,(v>>8)&255,v&255)>185};
window.__fdxArc=(c,spr,x,y,Rr,ang,k,al,dir,sq)=>{const col=sprCol(spr);if(whiteish(col)||dupe(x,y,ang))return true;const L=bladeL(col),span=2.1*(dir<0?-1:1),o={tex:'blade0',L,sw:span,th:Math.max(8,Rr*.2),r:Rr,Lf:1};const bk=slGet(o);if(!bk)return false;
 const kk=ease(clamp(k,0,1)),{L:LL,ox,oy,w:bw,h:bh,rb}=bk,sc=Rr/rb;c.save();c.translate(x,y);c.scale(sc*(sq||1),sc);c.rotate(ang-span/2-span*(1-kk)*.5);if(span<0)c.scale(1,-1);
 for(const [cv,bl,a] of LL){c.globalCompositeOperation=bl;c.globalAlpha=clamp(a*al*Math.min(1,k*3),0,1);c.drawImage(cv,ox,oy,bw,bh)}c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';return true};
// 곧은 빛줄기 베기(drawStreak를 베기에 쓰는 스킬: 연쇄 베기 aSlash, 서버 절단 등) 대신: 곧은 칼날
window.__fdxLine=(c,spr,x,y,ang,Ln,T,al,k)=>{const col=sprCol(spr);if(whiteish(col)||dupe(x,y,ang))return true;slLineDraw(c,x,y,ang,Ln*2,Math.max(6,T*.9),bladeL(col),k,al,0);return true};
// ===== 폴링 스카이(nf07: 크러시 + 둠즈데이) 시안 3안 (2026-12-11) =====
// 참고: 핀터레스트 운석(불덩이 머리 + 검은 연기 꼬리 + 흩날리는 불씨), 운석 낙하 스킬(떨어진 자리에서 빛이 솟음), 금빛 불기둥(바닥이 달아오름)
// 우리 게임과 비교: 어두운 맵 위에서 칠한 질감(불꽃, 연기, 그을음) 낱장을 겹침. 선, 고리, 돌덩이 없음. 색은 금빛 심판 불(붉은 킬 워런트, 보랏빛 다크 페더와 구분)
const PFS={dk:'#1e1004',col:'#ff9a2a',mid:'#ffae48',lt:'#fff0d8',smk:'#2a1c12'};
// 연쇄 표적: 첫 표적에서 가장 가까운 안 맞은 적으로 차례로 이어 감
const fsChain=(x,y,n,R)=>{const out=[],used=new Set();let cx=x,cy=y;for(let i=0;i<n;i++){let b=null,bd=R;for(const e of live()){if(used.has(e))continue;const d=Math.hypot(e.x-cx,e.y-cy);if(d<bd&&d>20){bd=d;b=e}}if(!b)break;used.add(b);out.push(b);cx=b.x;cy=b.y}return out};
// 불덩이 낙하: 하늘에서 불덩이가 비스듬히 떨어짐(흰 핵 + 칠한 불꽃 머리 + 뒤로 남는 검은 연기와 불씨)
// 진짜 불(2026-12-11, 사용자: 불 이펙트 제대로): 둥근 불 구름 그림 대신, 화염 채찍에서 쓰는 유체 시뮬레이션 불꽃 묶음(48장면, 열이 오르며 소용돌이치는 실제 불)을 돌려 세워 그림
// o.ang: 불꽃 위쪽이 향할 방향(0이면 위). o.face: 날아가는 방향의 반대로 불꼬리가 늘 향함. 앞뒤 장면을 섞어 매끄럽게 일렁이고, 위에 더하기 빛을 살짝 얹음
// 불꽃 묶음 색 바꾸기(혼불 푸른 불, 진홍 불): 원래 불의 밝기를 새 색 사다리로 옮겨 칠한 묶음을 한 번만 만들어 둠
const FSH={},FSR={soul:[[0,[14,6,40]],[.2,[40,20,120]],[.42,[58,82,235]],[.62,[96,150,255]],[.82,[160,214,255]],[1,[226,242,255]]],crim:[[0,[30,0,4]],[.2,[100,4,16]],[.42,[190,16,34]],[.62,[245,52,52]],[.82,[255,130,104]],[1,[255,214,196]]],frost:[[0,[4,12,28]],[.25,[16,60,110]],[.5,[40,150,210]],[.75,[140,230,250]],[1,[235,255,255]]],aur:[[0,[6,20,30]],[.3,[20,120,110]],[.55,[50,210,170]],[.8,[110,250,210]],[1,[170,255,230]]],silv:[[0,[20,22,40]],[.3,[90,100,150]],[.55,[180,190,230]],[.8,[240,236,220]],[1,[255,255,255]]],pale:[[0,[16,14,36]],[.3,[70,70,150]],[.55,[150,170,240]],[.8,[220,230,255]],[1,[255,255,255]]]};/* 2026-12-11 조잡함 개선: 맨 위를 순백 대신 옅은 색으로, 사다리를 촘촘히 해 색이 끊기지 않게 */
const fsSheet=k=>{if(FSH[k]!==undefined)return FSH[k];if(typeof FIRE_SHEET==='undefined'||!FIRE_OK)return null;try{const W=FIRE_SHEET.width,H=FIRE_SHEET.height,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(FIRE_SHEET,0,0);const im=g.getImageData(0,0,W,H),d=im.data,L=new Uint8Array(768),rp=FSR[k];
 for(let i=0;i<256;i++){const t=i/255;let j=0;while(j<rp.length-2&&t>rp[j+1][0])j++;const [t0,c0]=rp[j],[t1,c1]=rp[j+1],u=clamp((t-t0)/(t1-t0),0,1);for(let q=0;q<3;q++)L[i*3+q]=Math.round(c0[q]+(c1[q]-c0[q])*u)}
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const l=Math.min(255,(d[i]*.35+d[i+1]*.5+d[i+2]*.15)*1.04)|0;d[i]=L[l*3];d[i+1]=L[l*3+1];d[i+2]=L[l*3+2];d[i+3]=d[i+3]*Math.min(1,.35+l/170)|0}g.putImageData(im,0,0);FSH[k]=cv}catch(e){FSH[k]=null}return FSH[k]};
setTimeout(()=>{try{fsSheet('soul');fsSheet('crim')}catch(_){}},3200);
R.fsFire=(c,o,q,age)=>{if(typeof FIRE_SHEET==='undefined'||!FIRE_OK)return;const SH=o.sh?fsSheet(o.sh):FIRE_SHEET;if(!SH)return;const u=clamp(age/o.dur,0,1),e=1-Math.pow(1-u,2.2),fo=o.fout?clamp((o.dur-age)/o.fout,0,1):1,k=((o.s0??1)+((o.s1??1)-(o.s0??1))*e)*(o.shr?.35+.65*fo:1),f=(o.fin?clamp(age/o.fin,0,1):1)*(o.shr?Math.min(1,fo*1.6):fo)*(o.a??1);/* shr: 꺼질 때 투명해지기보다 낮게 주저앉으며 사그라짐 */if(f<=.01||k<=0)return;
 const dr=o.drag||0,mv=dr?(1-Math.exp(-dr*age))/dr:age,fl=o.follow,bx=fl&&fl.hp>0?fl.x:o.x,by=fl&&fl.hp>0?fl.y:o.y;let x=bx+(o.vx||0)*mv,y=by+(o.vy||0)*mv+(o.g||0)*age*age*.5;
 let an=o.ang||0;/* orb: 가운데(cx,cy)를 반지름 r로 돌며(w rad/s) 위로 솟음(rise), 돌아가는 쪽으로 불꼬리가 기움 */if(o.orb){const th=o.a0+o.om*age,rr=o.r*(o.r1!==undefined?1+(o.r1-1)*u:1);x=o.cx+Math.cos(th)*rr;y=o.cy+Math.sin(th)*rr*.45-(o.rise||0)*age;an=-Math.sin(th)*Math.sign(o.om)*.5}if(o.face){const vx=(o.vx||0)*(dr?Math.exp(-dr*age):1),vy=(o.vy||0)*(dr?Math.exp(-dr*age):1)+(o.g||0)*age;an=Math.atan2(vy,vx)-Math.PI/2}
 const ff=(o.ph||0)+age*(o.sp||26),fi=Math.floor(ff),fr=ff-fi,i0=((fi%48)+48)%48,i1=(i0+1)%48,src=i=>[(i%8)*96,((i/8)|0)*192],w=(o.sh?Math.max(o.w,o.h*.5):o.w)*k,h=o.h*k,/* 색 바꾼 불은 원래 비율(1:2)보다 가늘게 눌리지 않게 */[ax,ay]=src(i0),[bx2,by2]=src(i1);
 // 2026-12-11 끊김 대책: 한 장면에 불이 많으면 장면 섞기와 더하기 빛을 빼고 한 장만 그림(겹쳐 칠하는 면적을 줄임)
 const ck=SK.clock;if(FSC!==ck){FSC=ck;FSN=0}FSN++;const many=FSN>5;
 c.save();c.translate(x,y);c.rotate(an);c.globalCompositeOperation='source-over';
 if(many){c.globalAlpha=f;c.drawImage(SH,fr<.5?ax:bx2,fr<.5?ay:by2,96,192,-w/2,-h*.96,w,h)}
 else{c.globalAlpha=f*(1-fr);c.drawImage(SH,ax,ay,96,192,-w/2,-h*.96,w,h);c.globalAlpha=f*fr;c.drawImage(SH,bx2,by2,96,192,-w/2,-h*.96,w,h);c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,f*(o.gl??.35));c.drawImage(SH,fr<.5?ax:bx2,fr<.5?ay:by2,96,192,-w/2,-h*.96,w,h)}
 c.restore();c.globalAlpha=1};let FSC=-1,FSN=0;
const fsF=(x,y,w,h,dl,dur,o={})=>add({k:'fsFire',x,y,w,h,dur,delay:dl||0,t:3,ph:Math.random()*48,...o});
// 불덩이 낙하: 앞은 흰 핵, 몸통은 뒤로 휘날리는 진짜 불꽃 여러 갈래(날아가는 반대쪽으로), 지나간 자리엔 타다 남은 불이 솟았다 꺼지며 검은 연기가 됨
const fsFall=(x0,y0,x1,y1,S,dl,T,pal,sh)=>{const a=Math.atan2(y1-y0,x1-x0),vx=(x1-x0)/T,vy=(y1-y0)/T,th=a-Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);
 kS('flare_01',pal.col,x0,y0,S*2.6,dl,T,{vx,vy,a:.6});
 const nb=S>40?4:2;for(let i=0;i<nb;i++){const sd=(i-(nb-1)/2)*.16;fsF(x0+ca*S*.2,y0+sa*S*.2,S*(.95-Math.abs(sd)),S*(2.4-Math.abs(sd)*2.4),dl,T,{sh,vx,vy,ang:th+sd,sp:30+i*3,gl:.35,a:.95})}
 kS('flare_01','#fff4d4',x0+ca*S*.25,y0+sa*S*.25,S*1.3,dl,T,{vx,vy,a:1});kS('flare_01','#ffffff',x0+ca*S*.3,y0+sa*S*.3,S*.6,dl,T,{vx,vy,a:1});
 const N=S>40?8:3;for(let k=1;k<=N;k++){const u=k/(N+1),px=x0+(x1-x0)*u,py=y0+(y1-y0)*u,d=dl+T*u;
  fsF(px,py,S*.6,S*1.2,d,.42,{sh,ang:th*.35,vy:-40,s0:1,s1:.35,fout:.25,a:.85});
  if(k%2)kS('smoke_07','#0e0806',px,py-S*.4,S*1.4,d+.1,.8,{blend:'source-over',ang:rnd(0,TAU),vx:rnd(-16,16),vy:-34,a:.6,fin:.12,fout:.55,s0:S*.8});
  if(k%3==1)kSpray(px,py,S>40?6:3,a+Math.PI,.6,320,pal.lt,d,{life:.4,L:9,g:220})}};
// 떨어진 자리 큰 폭발: 흰 섬광 → 금빛 폭발 구름 → 위로 솟는 불길 → 땅을 훑는 먼지, 그을음, 불씨 (돌덩이 없음)
const fsBoom=(x,y,S,dl,pal,big)=>{const yy=y-12;kS('flare_01','#ffffff',x,yy,S*1.6,dl,.1,{s0:S*.5,a:1,fout:.07});kS('star4',pal.lt,x,yy,S*1.8,dl,.16,{s0:S*.6,ease:6,ang:rnd(0,TAU),a:.9,fout:.1});
 kS('scorch_03',pal.col,x,yy,S*2,dl,.38,{s0:S*.5,core:.15,ang:rnd(0,TAU),a:.85,ease:4});kS('scorch_01',pal.mid,x,yy,S*1.6,dl+.03,.34,{s0:S*.4,ang:rnd(0,TAU),a:.65,ease:4});kS('flare_01',pal.col,x,yy,S*3,dl,.4,{s0:S,a:.5,fout:.3});
 for(let i=0;i<(big?5:3);i++)kS('flame_01',i%2?pal.col:pal.mid,x+rnd(-.35,.35)*S,y,S*rnd(1.1,1.6),dl+i*.03,.5,{anc:.92,sx:.55,ang:rnd(-.2,.2),s0:S*.3,a:.85,fin:.03,fout:.3,vy:-60});
 for(let k=0;k<(big?8:3);k++){const an=k/(big?8:3)*TAU+rnd(-.2,.2);kS('smoke_07',pal.smk,x+Math.cos(an)*S*.2,y+6+Math.sin(an)*S*.1,S*rnd(.8,1.1),dl+.02,big?1:.7,{ground:1,blend:'source-over',vx:Math.cos(an)*S*2.6,vy:Math.sin(an)*S*1.1,drag:3,ang:rnd(0,TAU),a:.5,fin:.03,fout:.6,s0:S*.3})}
 kSpray(x,yy,big?22:10,-Math.PI/2,Math.PI,S*5,pal.lt,dl,{life:.4,L:22,g:500});kS('scorch_02','#140a02',x,y+6,S*2.4,dl,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:.9});
 if(big){kEmit('smoke_08','#2a2016',x,y-20,4,dl+.1,{dir:-Math.PI/2,spread:.6,v:120,life:1.2,s:S*.9,blend:'source-over',a:.4});for(let i=0;i<10;i++)kS('spark_05',i%2?pal.lt:pal.col,x+rnd(-S,S)*.6,y-rnd(0,S*.8),rnd(10,15),dl+rnd(0,.4),rnd(.7,1.1),{vy:-rnd(60,160),vx:rnd(-30,30),a:.9,fout:.4})}
 fdEnd(()=>{fuShake(1);hitStopFx(big?90:40)},dl)};

// 큰 폭발(시안1 착탄): 흰 섬광 → 진짜 불꽃이 부채꼴로 치솟고 가운데 거대한 불기둥 → 불덩이 조각이 불꼬리를 끌며 포물선으로 튐 → 검은 연기가 솟고, 땅을 훑는 먼지, 남아 타는 바닥 불, 그을음, 불씨
const fsBlast=(x,y,S,dl,pal)=>{const yy=y-16;
 // 1) 착탄 순간: 흰 섬광, 짧은 열 덩이
 kS('flare_01','#ffffff',x,yy,S*1.8,dl,.12,{s0:S*.6,a:1,fout:.08});kS('star4',pal.lt,x,yy,S*2,dl,.16,{s0:S*.6,ease:6,ang:rnd(0,TAU),a:1,fout:.1});kS('flare_01',pal.col,x,yy,S*2.8,dl,.7,{s0:S*1.1,a:.5,fout:.5});
 kS('scorch_03','#ff8a2a',x,yy,S*1.4,dl,.26,{s0:S*.4,ease:4,core:.4,ang:rnd(0,TAU),a:.8,fout:.18});
 // 2) 불길: 대부분 위로 치솟고(옆으로 누운 가시 없음) 하나씩 시차를 두고 커졌다가, 위로 떠오르며 타들어 줄어듦 → 한꺼번에 꺼지지 않고 차례로 사그라짐
 for(let i=0;i<6;i++){const an=rnd(-.55,.55),r=S*rnd(0,.35)*Math.sign(an);fsF(x+r,y+rnd(-4,6),S*rnd(.45,.6),S*rnd(1.1,1.5),dl+rnd(0,.1),rnd(.75,1.15),{ang:an*.7,vx:an*40,vy:-rnd(20,50),s0:.35,s1:.85,ease:1.5,fin:.06,fout:.55,shr:1,sp:rnd(26,34),gl:.3,a:.92})}
 for(let i=0;i<2;i++)fsF(x+rnd(-.1,.1)*S,y+4,S*rnd(.62,.72),S*rnd(1.6,1.85),dl+i*.05,1.05,{ang:rnd(-.08,.08),vy:-20,s0:.4,s1:1,fin:.05,fout:.6,shr:1,sp:30,gl:.35});
 // 3) 불덩이 조각: 불꼬리를 끌며 포물선으로 튐
 for(let i=0;i<6;i++){const an=-Math.PI/2+rnd(-1.1,1.1),v=S*rnd(3,5);fsF(x,yy,S*.24,S*.55,dl+.03,rnd(.6,.85),{face:1,vx:Math.cos(an)*v,vy:Math.sin(an)*v,g:S*11,fout:.2,sp:40,gl:.4})}
 // 4) 사그라들 무렵: 불길 위로 검은 연기가 피어오르고, 바닥 여기저기 작은 불이 남아 천천히 꺼짐
 for(let i=0;i<3;i++)kS(i%2?'smoke_08':'smoke_07',i%2?'#2a0e06':'#0c0806',x+rnd(-.3,.3)*S,yy-S*.7,S*rnd(1,1.25),dl+.45+i*.1,1.1,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-.4,.4),vx:rnd(-20,20),vy:-rnd(50,80),s0:S*.5,a:.6,fin:.25,fout:.7});
 for(let k=0;k<4;k++){const an=k/4*TAU+rnd(-.3,.3);kS('smoke_07','#3a2a1c',x+Math.cos(an)*S*.25,y+6+Math.sin(an)*S*.12,S*rnd(.7,.85),dl+.02,.9,{ground:1,blend:'source-over',vx:Math.cos(an)*S*3,vy:Math.sin(an)*S*1.2,drag:3,ang:rnd(0,TAU),a:.45,fin:.03,fout:.55,s0:S*.3})}
 for(let i=0;i<6;i++){const an=i/6*TAU+rnd(-.3,.3),r=S*rnd(.35,.8);fsF(x+Math.cos(an)*r,y+Math.sin(an)*r*.45,S*rnd(.18,.25),S*rnd(.38,.52),dl+.5+i*.06,rnd(1.1,1.6),{s0:.6,s1:.3,fin:.2,fout:.7,shr:1,sp:rnd(24,32),gl:.25})}
 kS('circle_05',pal.col,x,y+6,S*2.2,dl,1.8,{ground:1,sy:.45,a:.35,fin:.02,fout:1.4});kS('scorch_02','#140a02',x,y+6,S*2.6,dl,2.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.75,fin:.04,fout:1.1});
 kSpray(x,yy,22,-Math.PI/2,Math.PI,S*6,pal.lt,dl,{life:.45,L:22,g:500});for(let i=0;i<10;i++)kS('spark_05',i%2?pal.lt:pal.col,x+rnd(-1,1)*S*.6,y-rnd(0,S),rnd(10,15),dl+rnd(.2,1),rnd(.8,1.3),{vy:-rnd(60,150),vx:rnd(-30,30),a:.9,fin:.1,fout:.5});
 fdEnd(()=>{fuShake(1);hitStopFx(120)},dl);at(dl+.12,()=>fuShake(1))};
// 연쇄 착탄(작은 폭발): 섬광 → 진짜 불꽃 부채꼴 + 불기둥 → 연기, 그을음, 남는 불
const fsBoomF=(x,y,S,dl,pal,sh)=>{const yy=y-12;kS('flare_01','#ffffff',x,yy,S*1.5,dl,.1,{s0:S*.5,a:1,fout:.07});kS('flare_01',pal.col,x,yy,S*3,dl,.4,{s0:S,a:.5,fout:.3});
 for(let i=0;i<5;i++){const an=(i/4-.5)*2;fsF(x,y,S*.45,S*1,dl+Math.abs(an)*.03,.6,{sh,ang:an,s0:.3,s1:1,fin:.03,fout:.3,gl:.3,a:.9})}fsF(x,y+3,S*.6,S*1.45,dl,.75,{sh,s0:.4,s1:1,fin:.03,fout:.35,gl:.35});
 for(let i=0;i<1;i++)kS('smoke_07','#0e0806',x+rnd(-.3,.3)*S,yy-S*.5,S*1.2,dl+.2+i*.06,.9,{blend:'source-over',ang:rnd(0,TAU),vy:-50,vx:rnd(-20,20),s0:S*.6,a:.6,fin:.12,fout:.6});
 kS('smoke_07','#3a2a1c',x,y+6,S*2.4,dl,.7,{ground:1,blend:'source-over',sy:.45,s0:S*.5,ease:3,a:.4,fout:.5});kS('scorch_02','#140a02',x,y+6,S*2.2,dl,1.8,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:.9});
 fsF(x+rnd(-.4,.4)*S,y+4,S*.22,S*.45,dl+.4,1,{sh,fin:.15,fout:.5});kSpray(x,yy,10,-Math.PI/2,Math.PI,S*5,pal.lt,dl,{life:.4,L:20,g:500});fdEnd(()=>{fuShake(1);hitStopFx(50)},dl)};

// 1: 낙천 — 표적 위 하늘이 금빛으로 달아오름 → 거대한 불덩이가 검은 연기 꼬리를 끌며 비스듬히 떨어져 박힘 → 큰 폭발 → 폭발이 둘레 적에게 차례로 옮겨 붙으며 작은 불덩이들이 연달아 떨어짐
FD.fs1=()=>{const t=fdT(),K=FK*1.25,P=FP,x1=t.x,y1=t.y,x0=x1-150*K,y0=y1-400*K,T=.55,B=.3;
 kS('flare_01',PFS.col,x1,y1-12,220*K,0,B+T,{s0:60*K,a:.45,fin:.3,fout:.05});kS('circle_05',PFS.col,x1,y1+8,200*K,0,B+T,{ground:1,sy:.45,a:.35,fin:.3,fout:.05});
 kS('flare_01',PFS.mid,x0,y0,200*K,0,B+.1,{s0:40*K,a:.55,fin:.25,fout:.1});
 fsFall(x0,y0,x1,y1,84*K,B,T,PFS);const H=B+T;at(H-.02,()=>fsBlast(x1,y1,165*K,.02,PFS));fdHit(x1,y1,160*K,H,40*P,PFS.col);
 const ch=fsChain(x1,y1,4,300);ch.forEach((e,i)=>{const d=H+.24+i*.17,ex=e.x,ey=e.y;at(d-.22,()=>fsFall(ex-80*K,ey-300*K,ex,ey,40*K,.02,.2,PFS));at(d-.02,()=>fsBoomF(ex,ey,90*K,.02,PFS));at(d,()=>{if(e.hp>0&&e.maxHp)kHitD(e,x1,y1,30,0,22*P,PFS.col)})})};

// 2: 심판의 하늘 — 표적 위에 검은 구름이 끓어오르고 속에서 금빛이 번쩍임 → 구름에서 금빛 불창이 표적에 내리꽂힘 → 꽂힌 자리에서 옆 적으로, 또 옆 적으로 불창이 연달아 떨어짐 → 마지막에 구름이 무너지며 표적 자리에 큰 불기둥
FD.fs2=()=>{const t=fdT(),K=FK*1.25,P=FP,cx=t.x,cy=t.y-300*K,B=.5;
 for(let i=0;i<7;i++){const an=i/7*TAU;kS(i%2?'smoke_08':'smoke_07',i%3?'#140c08':'#2a1a10',cx+Math.cos(an)*70*K,cy+Math.sin(an)*26*K,rnd(170,220)*K,i*.03,B+1.2,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-.6,.6),a:.75,fin:.2,fout:.5,s0:80*K})}
 for(let i=0;i<6;i++)kS('flare_01',PFS.col,cx+rnd(-80,80)*K,cy+rnd(-20,20)*K,rnd(120,180)*K,.1+i*.12,.14,{a:.7,fout:.1});
 const spear=(x,y,d,S)=>{kS('trace_01',PFS.mid,x,y-260*K*S,560*K*S,d,.28,{sx:1.4*S,a:.85,fin:.02,fout:.24});kS('trace_01','#ffffff',x,y-250*K*S,520*K*S,d,.14,{sx:.5*S,a:.9,fout:.1});kS('flame_01',PFS.col,x,y,190*K*S,d,.4,{anc:.92,sx:.5,a:.85,fin:.02,fout:.3,vy:-80});fsBoom(x,y,95*K*S,d+.02,PFS,false)};
 spear(t.x,t.y,B,1.1);fdHit(t.x,t.y,130*K,B+.02,26*P,PFS.col);
 const ch=fsChain(t.x,t.y,5,300);ch.forEach((e,i)=>{const d=B+.18+i*.13;spear(e.x,e.y,d,.85);at(d+.02,()=>{if(e.hp>0&&e.maxHp)kHitD(e,t.x,t.y,26,0,22*P,PFS.col)})});
 const F=B+.18+ch.length*.13+.12;kS('trace_01',PFS.col,t.x,t.y-300*K,700*K,F,.6,{sx:3,a:.6,fin:.03,fout:.4});kS('trace_01',PFS.lt,t.x,t.y-280*K,640*K,F,.35,{sx:1.1,a:.85,fin:.02,fout:.25});
 for(let k=0;k<5;k++)kS(k%2?'flame_02':'flame_01',k%3?PFS.col:PFS.mid,t.x+rnd(-8,8),t.y-k*46*K,(160-k*12)*K,F+k*.03,.6,{anc:.9,a:.85,fin:.03,fout:.35,vy:-120,s0:40*K});
 fsBoom(t.x,t.y,170*K,F,PFS,true);fdHit(t.x,t.y,170*K,F,36*P,PFS.col)};

// 3: 하늘 붕괴 — 표적 자리 바닥에 거대한 그림자가 번지고 먼지가 빨려 듦 → 하늘에서 거대한 금빛 빛덩이가 수직으로 짓누르듯 떨어짐 → 땅이 그을리며 큰 폭발 → 갈라진 땅을 따라 불이 둘레 적들에게 차례로 번져 솟구침
FD.fs3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,B=.55;
 kS('smoke_07','#000000',x,y+8,260*K,0,B+.1,{ground:1,blend:'source-over',sy:.45,s0:80*K,a:.6,fin:.4,fout:.05});
 for(let i=0;i<8;i++){const an=i/8*TAU,r=200*K;kS('smoke_07','#3a2a1c',x+Math.cos(an)*r,y+8+Math.sin(an)*r*.45,110*K,i*.03,B-.05,{ground:1,blend:'source-over',vx:-Math.cos(an)*r*1.6,vy:-Math.sin(an)*r*.7,ang:rnd(0,TAU),a:.45,fin:.15,fout:.1})}
 kS('flare_01',PFS.mid,x,y-420*K,260*K,0,B,{s0:60*K,a:.7,fin:.3,fout:.02});
 fsFall(x,y-420*K,x,y,90*K,B-.3,.3,PFS);kS('trace_01',PFS.lt,x,y-300*K,640*K,B-.06,.3,{sx:2.4,a:.8,fin:.04,fout:.24});
 fsBoom(x,y,190*K,B,PFS,true);fdHit(x,y,180*K,B,40*P,PFS.col);
 const ch=fsChain(x,y,5,280);let px=x,py=y;ch.forEach((e,i)=>{const d=B+.16+i*.11,ax=px,ay=py;for(let k=1;k<=2;k++){const u=k/3;kS('scorch_02','#1a0c02',ax+(e.x-ax)*u,ay+(e.y-ay)*u+6,60*K,d-.08+u*.08,1.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:.8});kS('flame_01',PFS.col,ax+(e.x-ax)*u,ay+(e.y-ay)*u,70*K,d-.08+u*.08,.35,{anc:.92,sx:.6,a:.75,fin:.03,fout:.25,vy:-60})}
  kS('flame_01',PFS.mid,e.x,e.y,150*K,d,.5,{anc:.92,sx:.55,a:.9,fin:.03,fout:.3,vy:-90,s0:40*K});fsBoom(e.x,e.y,90*K,d,PFS,false);at(d,()=>{if(e.hp>0&&e.maxHp)kHitD(e,x,y,32,0,22*P,PFS.col)});px=e.x;py=e.y})};

// ===== 다음 융합 3종 시안(2026-12-11): 테슬라 바스티온(nf08 포트리스+썬더 월, 전방·연쇄), 레드 카르마(nf09 리벤지+카운터 노바, 주변·넉백), 세라프 파이어(nf10 퍼지+혼불, 범위·추가 폭발) =====
// 참고: 핀터레스트 푸른 혼불(짙은 남보라 가장자리, 하늘빛·흰 속불), 붉은 충격파(붉은 십자 섬광, 사방으로 퍼지는 불길), 지금까지 통과한 포크드 라이트닝 번개, 폴링 스카이 진짜 불꽃. 선·고리·돌덩이 없음
const PRK={dk:'#1e0206',col:'#ff1e32',mid:'#ff5a4a',lt:'#ffe0d8',smk:'#2a0a0c'},PSF={dk:'#0a0626',col:'#5a6cff',mid:'#9fd4ff',lt:'#f0f8ff',smk:'#140e2a'};
const inCone=(a,R,W)=>live().filter(e=>{const d=Math.hypot(e.x-p.x,e.y-p.y);if(d>R)return false;let da=Math.atan2(e.y-p.y,e.x-p.x)-a;da=Math.atan2(Math.sin(da),Math.cos(da));return Math.abs(da)<W});
const nearOf=(x,y,R,skip)=>{let b=null,bd=R;for(const e of live()){if(skip&&skip.has(e))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd&&d>10){bd=d;b=e}}return b};
const tbCharge=(K,T)=>{const mx=p.x,my=p.y-18,M={x:mx,y:my,e:p};kS('flare_01',PE2.col,mx,my,170*K,0,T,{s0:40*K,a:.6,fin:.2,fout:.05});kS('circle_05',PE2.col,mx,my+16,190*K,0,T+.05,{ground:1,sy:.45,a:.3,fin:.2,fout:.05});
 for(let i=0;i<10;i++){const an=rnd(0,TAU),r=rnd(40,70)*K;kS('spark_05',i%2?PE2.lt:PE2.mid,mx+Math.cos(an)*r,my+Math.sin(an)*r,rnd(12,20)*K,i*.02,.12,{vx:-Math.cos(an)*r*7,vy:-Math.sin(an)*r*7,a:.95,fout:.05})}
 for(let i=0;i<4;i++)at(.04+i*.05,()=>{const an=rnd(0,TAU),r=rnd(26,44)*K;xZap(M,{x:mx+Math.cos(an)*r,y:my+Math.sin(an)*r},3.2*K,PE2,0,.06,{n:1,br:0,light:0,hq:1})})};
// 연쇄: 맞은 적들에서 가까운 안 맞은 적으로 번개가 한 번 더 튐
const tbChain=(hit,dl,K,P,n)=>{const used=new Set(hit);hit.slice(0,n).forEach((e,i)=>{const b=nearOf(e.x,e.y,240,used);if(!b)return;used.add(b);const d=dl+i*.05;xZap({x:e.x,y:e.y-10,e},{x:b.x,y:b.y-10,e:b},4.5*K,PE2,d,.18,{n:2,br:2,light:0,hq:1});at(d+.02,()=>{zHit(b.x,b.y-10,K,.5)});fdHit1(b,d+.02,16*P,PE2.col)})};

// 레드 카르마 공통: 진홍 기운이 몸으로 빨려 듦(연기, 불티), 발밑 진홍 불
const rkInhale=(K,T)=>{const x=p.x,y=p.y-10;for(let i=0;i<8;i++){const an=i/8*TAU+rnd(-.2,.2),r=170*K;kS(i%2?'smoke_08':'smoke_07',i%3?'#2a0408':'#4a0a12',x+Math.cos(an)*r,y+Math.sin(an)*r*.7,120*K,i*.02,T-.02,{blend:'source-over',vx:-Math.cos(an)*r*2.2,vy:-Math.sin(an)*r*1.6,ang:rnd(0,TAU),a:.55,fin:.1,fout:.12,s0:60*K})}
 for(let i=0;i<16;i++){const an=rnd(0,TAU),r=rnd(110,170)*K;kS('spark_05',i%2?PRK.lt:PRK.col,x+Math.cos(an)*r,y+Math.sin(an)*r*.7,rnd(12,18),i*.015,.28,{vx:-Math.cos(an)*r*3,vy:-Math.sin(an)*r*2.2,a:.95,fout:.05})}
 kS('flare_01',PRK.col,x,y,180*K,0,T,{s0:40*K,a:.6,fin:.3,fout:.05});for(let i=0;i<3;i++)fsF(p.x+(i-1)*14*K,p.y+4,40*K,90*K,i*.05,T,{sh:'crim',s0:.4,s1:1,fin:.1,fout:.05,gl:.3})};
// 진홍 폭발 고리: 진짜 진홍 불꽃이 몸 둘레에서 사방으로 밀려 나가며(불꼬리는 안쪽으로) 사그라짐 + 바닥을 훑는 검붉은 먼지
const rkNova=(x,y,R,K,dl,n)=>{kS('flare_01','#ffffff',x,y-12,R*.9,dl,.12,{s0:R*.3,a:1,fout:.08});kS('star4',PRK.lt,x,y-12,R*1.2,dl,.18,{s0:R*.3,ease:6,ang:rnd(0,TAU),a:1,fout:.12});kS('flare_01',PRK.col,x,y-12,R*2,dl,.5,{s0:R*.6,a:.5,fout:.35});kS('scorch_03',PRK.col,x,y-12,R*1.3,dl,.35,{s0:R*.3,core:.3,ease:4,ang:rnd(0,TAU),a:.85,fout:.25});kS('scorch_01',PRK.mid,x,y-12,R*1,dl+.03,.3,{s0:R*.3,ease:4,ang:rnd(0,TAU),a:.7,fout:.2});
 for(let i=0;i<n;i++){const an=i/n*TAU+rnd(-.1,.1),v=R*rnd(2.2,2.8);fsF(x+Math.cos(an)*20,y+Math.sin(an)*12,R*.4,R*.62,dl,rnd(.4,.5),{sh:'crim',face:1,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.6,drag:3,s0:.5,s1:1,fout:.25,shr:1,gl:.35})}
 for(let i=0;i<Math.ceil(n/2);i++){const an=i/Math.ceil(n/2)*TAU+rnd(-.2,.2);kS('smoke_07','#3a0e10',x+Math.cos(an)*R*.15,y+6+Math.sin(an)*R*.08,R*.6,dl+.02,.8,{ground:1,blend:'source-over',vx:Math.cos(an)*R*2.4,vy:Math.sin(an)*R*1,drag:3,ang:rnd(0,TAU),a:.5,fin:.03,fout:.55,s0:R*.2})}
 kS('scorch_02','#140204',x,y+8,R*1.6,dl,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:.9});kSpray(x,y-12,16,0,Math.PI,R*5,PRK.lt,dl,{life:.4,L:20,g:300});fdEnd(()=>{fuShake(1);hitStopFx(80)},dl)};
const rkPush=(R,dl,dist,dmg)=>at(dl,()=>{for(const e of live())if(Math.hypot(e.x-p.x,e.y-p.y)<R+(e.r||0))kHitD(e,p.x,p.y,dist,0,dmg,PRK.col)});

// 세라프 파이어 공통: 혼불 폭발(작은): 흰 섬광 → 푸른 혼불이 위로 치솟고 사그라짐 → 남보라 연기
const sfBurst=(x,y,S,dl,P)=>{const yy=y-12;kS('flare_01','#ffffff',x,yy,S*1.4,dl,.1,{s0:S*.5,a:1,fout:.07});kS('flare_01',PSF.col,x,yy,S*2.8,dl,.45,{s0:S,a:.5,fout:.3});kS('star4',PSF.lt,x,yy,S*1.5,dl,.16,{s0:S*.4,ease:6,ang:rnd(0,TAU),a:1,fout:.1});
 for(let i=0;i<4;i++){const an=rnd(-.5,.5);fsF(x+an*S*.4,y+rnd(-3,5),S*.42,S*1,dl+rnd(0,.06),rnd(.55,.8),{sh:'soul',ang:an*.6,vy:-30,s0:.35,s1:.9,fin:.05,fout:.4,shr:1,gl:.4})}
 kS('smoke_07',PSF.smk,x,yy-S*.4,S*1.2,dl+.25,.8,{blend:'source-over',vy:-50,ang:rnd(0,TAU),s0:S*.5,a:.55,fin:.15,fout:.55});kS('circle_05',PSF.col,x,y+6,S*1.8,dl,.9,{ground:1,sy:.45,a:.35,fin:.02,fout:.6});
 kSpray(x,yy,10,-Math.PI/2,Math.PI,S*5,PSF.lt,dl,{life:.4,L:18,g:400});if(P)fdHit(x,y,S*.9,dl,P,PSF.col);fdEnd(()=>{fuShake(1);hitStopFx(40)},dl)};


// ---- 2차 시안(2026-12-11, 사용자: 괜찮은데 다시) : 새 구도로 9안 ----
// 소용돌이 발판(2026-12-11, 사용자 참고 그림: 바닥에 깔리는 거친 붓질 소용돌이): 검은 붓 띠 + 달아오른 결 + 가는 불티 결 + 밑에 번지는 빛을 바닥에 눕혀 함께 천천히 돌림
// 바닥에 눕힌 뒤 돌려야 함: 먼저 세로로 눌러 놓고(바닥 원근) 그 안에서 돌림(돌린 뒤 누르면 타원이 같이 돌아 일그러짐)
// 끊김 대책: 네 겹(빛, 검은 띠, 달아오른 결, 불티 결)을 처음 한 번만 한 장으로 합쳐 두고 매번 한 장만 그림
const FLB=new Map(),flrBake=(v,cc)=>{const key=v+cc.col+cc.gl;if(FLB.has(key))return FLB.get(key);const Z=440,cv=document.createElement('canvas');cv.width=cv.height=Z;const g=cv.getContext('2d');let ok=true;
 for(const [sfx,col,al,bl,k] of [['_g',cc.gl,.45,'lighter',1],['_k',cc.dk,.88,'source-over',1/1.15],['_r',cc.col,.95,'lighter',1/1.15],['_h',cc.lt,.9,'lighter',1/1.15]]){const tx=kTint('swirl'+v+sfx,col);if(!tx){ok=false;break}g.globalCompositeOperation=bl;g.globalAlpha=al;const W=Z*k;g.drawImage(tx,(Z-W)/2,(Z-W)/2,W,W)}
 if(!ok)return null;FLB.set(key,cv);return cv};
R.fsFlr=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),e=1-Math.pow(1-u,3),S=o.R*((o.s0??.35)+(1-(o.s0??.35))*e),f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01)return;
 c.save();c.translate(o.x,o.y);c.scale(1,.55);c.rotate(o.ang+o.spin*age);
 const T=KIMG[o.img];if(T){c.globalCompositeOperation='source-over';c.globalAlpha=clamp(f,0,1);const W=S*2.3;c.drawImage(T,-W/2,-W/2,W,W);if(o.gl){c.globalCompositeOperation='lighter';c.globalAlpha=clamp(f*o.gl,0,1);c.drawImage(T,-W/2,-W/2,W,W)}}
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};R0.fsFlrG=R.fsFlr;R.fsFlrG=()=>{};
const fsFloor=(x,y,R,dl,dur,c,v,o={})=>add({k:'fsFlrG',x,y,R,dur,delay:dl||0,t:3,c,v,img:c.img,gl:o.gl||0,ang:rnd(0,TAU),spin:o.spin??-.9,fin:o.fin??.3,fout:o.fout??.5,s0:o.s0??.35,a:o.a??1});
const FLR_K={img:'reffl_k'},FLR_S={img:'reffl_s'};/* 직접 그린 소용돌이 발판(tools/skillfx/rough/gen_floor2.py: 카르마 검정+붉은 결, 세라프 남색+보라 결) */
// 테슬라 낙뢰(2026-12-11, 사용자 참고 그림): 하늘에서 굵게 엉킨 번개 여러 가닥이 한 묶음으로 내리꽂힘(흰 심 + 하늘빛) → 땅에서 눈부신 폭발, 사방으로 튀는 푸른 불티 줄, 떠도는 전기 알갱이, 바닥이 푸르게 달아오르고 밑동에서 짧은 번개가 위로 튐, 연기
// 테슬라 낙뢰: 직접 그린 낙뢰 그림 세 장(refbolt0~2, tools/skillfx/rough/gen_bolt2.py — 굵게 꼬인 번개 + 곁가지 + 하얗게 타는 착탄 + 바닥 조각 + 불티)을 착탄 자리에 세워 더하기로 그림. 0.05초마다 다른 장으로 바꾸고 좌우 뒤집기, 밝기 떨림으로 지지직
R.refBolt=(c,o,q,age)=>{const fl=Math.floor(age/.05),T=KIMG['refbolt'+(((o.seed|0)+fl)%3)];if(!T)return;const f=clamp(age/.03,0,1)*clamp((o.dur-age)/.12,0,1);if(f<=0)return;const fx=(((o.seed|0)+fl)%2)?-1:1,fk=.68+.2*(((o.seed|0)*7+fl*13)%5)/4,H=o.H*(.92+.08*clamp(age/.06,0,1)),W=H*420/532;
 c.save();c.globalCompositeOperation='lighter';c.translate(o.x,o.y);c.scale(fx,1);c.globalAlpha=f*fk;c.drawImage(T,-W*.5,-H*.9,W,H);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const tbStrike=(x,y,K,dl,big)=>{add({k:'refBolt',x,y:y+4,H:(big?340:250)*K,dur:big?.5:.34,delay:dl,seed:(Math.random()*99)|0,t:3});
 at(dl,()=>{if(big)kS('scorch_03','#050a18',x,y+8,200*K,0,1.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.6,fin:.04,fout:.9});kS('smoke_07','#2a3a5a',x,y-10,(big?130:100)*K,.12,.9,{blend:'source-over',vy:-40,ang:rnd(0,TAU),a:.35,fin:.12,fout:.6})})};

// 테슬라 1: 뇌신의 방패 — 손에 전기가 모임 → 앞쪽에 번개 그물과 전기 연기로 된 거대한 방패가 솟았다가 땅을 내려찍음 → 찍힌 자리에서 땅을 타고 번개가 부채꼴 안 적마다 뻗어 감전 → 맞은 적에서 한 번 더 튐
FD.tb1=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,B=.26,ca=Math.cos(a),sa=Math.sin(a),nx=-sa,ny=ca;tbCharge(K,B);const cx=p.x+ca*95*K,cy=p.y+sa*95*K*.85,S=.34;
 // 방패: 앞쪽 허공에 전기 연기 덩어리 + 번개 그물이 지지직 엉킴(서서히 위로 솟음)
 for(let j=-2;j<=2;j++){const px=cx+nx*j*34*K,py=cy+ny*j*28*K-70*K;kS(j%2?'smoke_08':'smoke_07',PE2.col,px,py,120*K,B,S,{vy:-80,ang:rnd(0,TAU),spin:rnd(-2,2),s0:60*K,a:.55,fin:.08,fout:.04});kS('flare_01',PE2.mid,px,py,90*K,B,S,{vy:-80,a:.5,fin:.08,fout:.04})}
 for(let k=0;k<5;k++)at(B+k*.06,()=>{const j0=rnd(-2,2),j1=rnd(-2,2);xZap({x:cx+nx*j0*34*K,y:cy+ny*j0*28*K-70*K-k*5},{x:cx+nx*j1*34*K,y:cy+ny*j1*28*K-110*K-k*5},4*K,PE2,0,.07,{n:1,br:1,light:0})});
 kS('flare_01','#ffffff',cx,cy-110*K,120*K,B,S,{vy:-80,a:.8,fin:.1,fout:.04});
 // 내려찍기: 방패가 땅으로 떨어지며 굵은 번개 + 큰 감전 폭발
 const H=B+S;xZap({x:cx,y:cy-140*K},{x:cx,y:cy-6},12*K,PE2,H-.06,.2,{n:3,br:3,light:1.3});at(H,()=>{zHit(cx,cy-8,K,1.25);kS('scorch_03','#060c1c',cx,cy+8,260*K,0,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:.9});
  for(let k=0;k<8;k++){const an=k/8*TAU;kS('smoke_07','#1c2a44',cx+Math.cos(an)*30*K,cy+6+Math.sin(an)*14*K,120*K,0,.8,{ground:1,blend:'source-over',vx:Math.cos(an)*380*K,vy:Math.sin(an)*160*K,drag:3,ang:rnd(0,TAU),a:.5,fin:.03,fout:.5})}fuShake(1);hitStopFx(90)});fdHit(cx,cy,130*K,H,30*P,PE2.col);
 // 땅을 타고 번개가 부채꼴 안 적에게 뻗음
 const hit=inCone(a,300*K,.8).slice(0,8);hit.forEach((e,i)=>{const d=H+.04+i*.035;xZap({x:cx,y:cy+4},{x:e.x,y:e.y-6,e},6*K,PE2,d,.2,{n:2,br:3,light:0});at(d+.02,()=>zHit(e.x,e.y-10,K,.6));kHitD(e,cx,cy,40,d+.02,22*P,PE2.col)});
 tbChain(hit,H+.35,K,P,4)};

// 테슬라 2: 전류 감옥 — 손에 전기가 모임 → 부채꼴 안 적마다 하늘 번개가 빠르게 연달아 꽂힘 → 맞은 적끼리 번개 그물로 묶여 지지직 → 그물이 과부하로 한꺼번에 터짐
FD.tb2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,B=.34,ca=Math.cos(a),sa=Math.sin(a);tbCharge(K,B);
 // 0) 앞쪽 하늘에 먹구름이 끓어오르고 속에서 번개가 번쩍임, 바닥이 푸르게 달아오름
 const fx=p.x+ca*170*K,fy=p.y+sa*170*K*.85;for(let i=0;i<4;i++){const ox=rnd(-140,140)*K,oy=rnd(-40,40)*K;kS(i%2?'smoke_08':'smoke_07',i%3?'#0e1428':'#1c2a48',fx+ox,fy-300*K+oy,rnd(150,190)*K,i*.04,1.2,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-.4,.4),a:.7,fin:.25,fout:.6,s0:90*K})}
 for(let i=0;i<5;i++)kS('flare_01',PE2.col,fx+rnd(-140,140)*K,fy-300*K+rnd(-30,30)*K,rnd(140,200)*K,.1+i*.06,.1,{a:.65,fout:.07});kS('circle_05',PE2.col,fx,fy+10,360*K,0,1.4,{ground:1,sy:.45,a:.22,fin:.3,fout:.6});
 const hit=inCone(a,320*K,.95).slice(0,9);if(!hit.length&&t.e)hit.push(t.e);
 // 1) 낙뢰: 적마다 구름에서 굵은 번개가 차례로 꽂힘(번개 끝 땅이 그을리고 전기 연기가 피어오름)
 hit.forEach((e,i)=>{const d=B+i*.06;at(d,()=>tbStrike(e.x,e.y,K,.02,false));fdHit1(e,d+.04,16*P,PE2.col)});
 // 2) 전류 감옥: 맞은 적끼리 번개 그물로 이어져 지지직, 적 몸에 작은 번개가 감겨 떨림
 const N=B+hit.length*.06+.06,D=.55;for(let k=0;k<2;k++)hit.forEach((e,i)=>{if(i===hit.length-1&&hit.length<3)return;const b=hit[(i+1)%hit.length];if(b===e)return;xZap({x:e.x,y:e.y-14,e},{x:b.x,y:b.y-14,e:b},4*K,PE2,N+k*.13+i*.008,.1,{wk:1.3,hq:1,n:1,br:1,light:0})});
 hit.forEach((e,i)=>{kS('flare_01',PE2.col,e.x,e.y-12,110*K,N,D,{a:.45,fin:.1,fout:.1,follow:e});for(let k=0;k<1;k++)at(N+.12+i*.01,()=>{const an=rnd(0,TAU),r=rnd(16,30)*K;xZap({x:e.x,y:e.y-14,e},{x:e.x+Math.cos(an)*r,y:e.y-14+Math.sin(an)*r},2.4*K,PE2,0,.06,{hq:1,n:1,br:0,light:0})})});
 // 3) 과부하: 마지막에 구름에서 한 번 더 굵은 낙뢰가 한가운데 꽂히고, 그물이 한꺼번에 터짐 → 적이 밀려나고 불티가 흩날림
 const E=N+D;at(E-.04,()=>tbStrike(fx,fy,K,.02,true));at(E,()=>{zHit(fx,fy-8,K,1);fdHit(fx,fy,140*K,0,24*P,PE2.col)});
 hit.forEach((e,i)=>{at(E+.03+i*.02,()=>{zHit(e.x,e.y-10,K,.95);for(let k=0;k<6;k++)kS('spark_05',k%2?PE2.lt:PE2.mid,e.x+rnd(-30,30)*K,e.y-rnd(0,60)*K,rnd(10,14),rnd(.05,.4),rnd(.6,1),{vy:-rnd(50,120),vx:rnd(-30,30),a:.9,fout:.4})});kHitD(e,fx,fy,45,E+.03+i*.02,26*P,PE2.col)});
 fdEnd(()=>{fuShake(1);hitStopFx(110)},E);tbChain(hit,E+.2,K,P,3)};

// 테슬라 3: 플라스마 포격 — 손에 전기가 크게 모임(빨려 드는 빛) → 굵은 번개 줄기가 손에서 뿜어져 부채꼴을 한쪽에서 다른 쪽으로 쓸어 감 → 쓸린 적마다 감전 폭발 → 끝에서 줄기 끝이 크게 터짐
FD.tb3=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,B=.4;tbCharge(K,B);kS('flare_01',PE2.lt,p.x,p.y-18,120*K,.15,B-.15,{s0:20*K,a:.8,fin:.2,fout:.02});const mx=p.x,my=p.y-18,M={x:mx,y:my,e:p},L=250*K,n=9,hitS=new Set();
 for(let k=0;k<n;k++){const an=a-.7+1.4*k/(n-1),ex=mx+Math.cos(an)*L,ey=my+Math.sin(an)*L*.85,d=B+k*.055;xZap(M,{x:ex,y:ey},5*K,PE2,d,.1,{n:2,br:2,light:0});xZap(M,{x:ex,y:ey},3*K,PE2,d+.03,.08,{n:1,br:1,light:0});kS('flare_01',PE2.col,(mx+ex)/2,(my+ey)/2,260*K,d,.12,{a:.35,fout:.08});kS('flare_01',PE2.lt,ex,ey,110*K,d,.1,{a:.8,fout:.06});
  at(d,()=>{for(const e of live()){if(hitS.has(e))continue;const dx=e.x-mx,dy=(e.y-my)/.85,dd=Math.hypot(dx,dy);if(dd>L)continue;let da=Math.atan2(dy,dx)-an;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.12){hitS.add(e);zHit(e.x,e.y-10,K,.6);kHitD(e,mx,my,35,0,24*P,PE2.col)}}})}
 kS('muzzle',PE2.lt,mx,my,120*K,B,n*.055,{ang:a,a:1});const E=B+n*.055;const ex=mx+Math.cos(a+.7)*L,ey=my+Math.sin(a+.7)*L*.85;at(E,()=>{zHit(ex,ey,K,1.1);fdHit(ex,ey,140*K,0,24*P,PE2.col);fuShake(1);hitStopFx(80)})};

// 레드 카르마 1: 피의 서약 — 진홍 불꽃이 몸 둘레를 돌며 솟구쳐 오름 → 요원이 땅을 내려찍음 → 땅이 사방으로 갈라지며 갈라진 틈을 따라 진홍 불이 바깥으로 차례로 솟구침(적을 밀어냄)
FD.rk1=()=>{const K=FK*1.25,P=FP,B=.5;
 for(let i=0;i<12;i++)fsF(p.x,p.y,34*K,86*K,i*.02,B-i*.02,{sh:'crim',orb:1,cx:p.x,cy:p.y+4,r:70*K,r1:.45,a0:i/12*TAU,om:9,rise:90*K,fin:.08,fout:.06,gl:.4});
 kS('flare_01',PRK.col,p.x,p.y-12,220*K,0,B,{s0:60*K,a:.55,fin:.3,fout:.03});for(let i=0;i<12;i++){const an=rnd(0,TAU),r=rnd(110,170)*K;kS('spark_05',i%2?PRK.lt:PRK.col,p.x+Math.cos(an)*r,p.y+Math.sin(an)*r*.7,rnd(12,18),i*.02,.3,{vx:-Math.cos(an)*r*3,vy:-Math.sin(an)*r*2.2,a:.95,fout:.05})}
 at(B,()=>{kS('flare_01','#ffffff',p.x,p.y-10,220*K,0,.12,{s0:60*K,a:1,fout:.08});kS('scorch_03',PRK.col,p.x,p.y-10,200*K,0,.3,{s0:50*K,core:.3,ease:4,a:.85,fout:.2});fuShake(1);hitStopFx(90)});
 const R=6;for(let i=0;i<R;i++){const an=i/R*TAU+rnd(-.2,.2);for(let k=1;k<=4;k++){const r=k*48*K,x=p.x+Math.cos(an)*r,y=p.y+Math.sin(an)*r*.55,d=B+k*.06;kS('scorch_02','#140204',x,y+6,(70-k*5)*K,d,1.8,{ground:1,blend:'source-over',ang:an,sy:.4,a:.7,fin:.03,fout:.9});fsF(x,y+4,(64-k*5)*K,(130-k*10)*K,d,.6,{sh:'crim',s0:.3,s1:1,fin:.03,fout:.35,shr:1,gl:.35})}}
 for(let k=1;k<=4;k++)rkPush(k*48*K+30*K,B+k*.06,k===4?60:25,(k===1?20:10)*P);
 at(B+.4,()=>{for(let i=0;i<3;i++)kS('smoke_08','#2a0608',p.x+rnd(-100,100)*K,p.y-50*K,rnd(140,180)*K,i*.1,1,{blend:'source-over',vy:-55,ang:rnd(0,TAU),a:.5,fin:.2,fout:.6,s0:70*K})})};

// 레드 카르마 2: 역린 — 몸이 진홍빛으로 달아오름 → 진홍 충격이 세 번 점점 크게 터지며(터질 때마다 적을 밀어냄) → 마지막에 진홍 불꽃이 둥글게 크게 터져 오름, 핏방울 튐
FD.rk2=()=>{const K=FK*1.25,P=FP,B=.3;rkInhale(K,B);
 [[110,8,.0,25,12],[150,10,.22,35,14],[200,14,.48,80,30]].forEach(([R,n,dd,ps,dm],w)=>{const d=B+dd;rkNova(p.x,p.y,R*K,K,d,n);rkPush((R+20)*K,d,ps,dm*P);if(w===2)at(d,()=>{for(let i=0;i<7;i++){const an=-Math.PI/2+(i/6-.5)*2.4;fsF(p.x+Math.cos(an+Math.PI/2)*30*K,p.y+4,70*K,180*K,i*.03,.9,{sh:'crim',ang:(i/6-.5)*1.4,s0:.3,s1:1,fin:.04,fout:.45,shr:1,gl:.4})}xSplat(p.x,p.y,220*K,PR,0)})})};

// 레드 카르마 3: 카르마 소용돌이 — 진홍 불꽃이 몸 둘레를 휘감아 도는 불 회오리가 솟음(적을 살짝 끌어들임) → 회오리가 한순간 짓눌렸다가 사방으로 터져 나가 적을 멀리 밀어냄
FD.rk3=()=>{const K=FK*1.25,P=FP,D=1.05,cx=p.x,cy=p.y+6;
 fsFloor(cx,cy+6,105*K,0,D+1.4,FLR_K,0,{fin:.45,fout:.8,s0:.25,spin:-1.4});at(D,()=>fsFloor(cx,cy+6,135*K,0,1.2,FLR_K,1,{fin:.05,fout:.9,s0:.7,spin:-2.2,a:.8}));
 // 1) 발밑이 진홍으로 달아오르고 둘레의 검붉은 기운이 빨려 듦
 kS('circle_05',PRK.col,cx,cy+4,260*K,0,D,{ground:1,sy:.45,s0:120*K,a:.35,fin:.3,fout:.05});for(let i=0;i<12;i++){const an=rnd(0,TAU),r=rnd(130,200)*K;kS('spark_05',i%2?PRK.lt:PRK.col,cx+Math.cos(an)*r,cy+Math.sin(an)*r*.6,rnd(12,18),i*.03,.35,{vx:-Math.cos(an)*r*2.4,vy:-Math.sin(an)*r*1.6,a:.95,fout:.06})}
 // 2) 불 회오리: 진짜 진홍 불꽃이 여러 층으로 몸 둘레를 돌며 솟구치고(안쪽일수록 빠르고 높게), 검붉은 연기도 함께 휘감겨 돎, 불티가 나선으로 날아오름
 for(let k=0;k<26;k++){const d=k*.022,lv=k%4;fsF(cx,cy,(32+lv*5)*K,(78+lv*16)*K,d,D-d,{sh:'crim',orb:1,cx,cy:cy-lv*14*K,r:(96-lv*14)*K,r1:.55,a0:k*.93,om:7+lv*1.2,rise:(20+lv*12)*K,fin:.1,fout:.05,gl:.3,ph:k*3})}
 for(let i=0;i<4;i++)kS('smoke_08','#3a0810',cx,cy-30*K,160*K,i*.1,D-i*.1,{blend:'source-over',spin:2.6,ang:i,a:.45,fin:.15,fout:.08,s0:110*K});
 for(let i=0;i<14;i++){const a0=rnd(0,TAU),r=rnd(40,90)*K,T=rnd(.5,.8),d=rnd(0,D-.4);kS('spark_05',i%2?PRK.lt:PRK.mid,cx+Math.cos(a0)*r,cy+Math.sin(a0)*r*.45,rnd(10,14),d,T,{vx:-Math.sin(a0)*r*3,vy:-rnd(90,160),a:.9,fout:.3})}
 kS('flare_01',PRK.col,cx,cy-30,260*K,0,D,{s0:70*K,a:.45,fin:.25,fout:.05});for(let k=0;k<5;k++)fdPull(cx,cy,220*K,.035,.2+k*.15);
 // 회오리 아래 땅이 사방으로 갈라지며 틈이 진홍으로 달아오름(차례로 벌어짐)
 for(let i=0;i<7;i++){const an=i/7*TAU+rnd(-.2,.2);for(let k=1;k<=3;k++){const r=k*55*K,x=cx+Math.cos(an)*r,y=cy+Math.sin(an)*r*.5,d=.25+k*.12+i*.01;kS('scorch_02','#120204',x,y+4,(80-k*12)*K,d,D-d+1.2,{ground:1,blend:'source-over',ang:an,sy:.35,a:.75,fin:.08,fout:.8});kS('circle_05',PRK.col,x,y+4,(70-k*10)*K,d,D-d+.3,{ground:1,sy:.35,ang:an,a:.35,fin:.1,fout:.3})}}
 // 3) 짓눌림: 회오리가 한순간 안으로 쪼그라들며 하얗게 달아오름
 at(D-.14,()=>{kS('flare_01',PRK.lt,cx,cy-20,70*K,0,.16,{s0:220*K,a:.9,fout:.02});kS('flare_01','#ffffff',cx,cy-20,50*K,0,.16,{s0:120*K,a:.9,fout:.02})});
 // 4) 폭발: 섬광 → 진홍 불꽃이 사방으로 밀려 나가며 위로 치솟았다 사그라짐(가지런한 별 모양 대신 크기·속도·시점이 제각각) → 검붉은 연기 고리가 퍼지며 피어오름 → 바닥 진홍 잔불과 갈라진 그을음
 at(D,()=>{kS('flare_01','#ffffff',cx,cy-12,260*K,0,.12,{s0:80*K,a:1,fout:.08});kS('star4',PRK.lt,cx,cy-12,240*K,0,.18,{s0:60*K,ease:6,ang:rnd(0,TAU),a:1,fout:.12});kS('flare_01',PRK.col,cx,cy-12,460*K,0,.6,{s0:140*K,a:.5,fout:.45});
  kS('scorch_03',PRK.col,cx,cy-12,260*K,0,.34,{s0:60*K,core:.3,ease:4,ang:rnd(0,TAU),a:.85,fout:.24});
  for(let i=0;i<14;i++){const an=i/14*TAU+rnd(-.2,.2),v=rnd(380,560)*K;fsF(cx+Math.cos(an)*20,cy+Math.sin(an)*10,rnd(60,80)*K,rnd(90,130)*K,rnd(0,.06),rnd(.42,.6),{sh:'crim',vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,drag:3.4,ang:Math.cos(an)*.6,s0:.4,s1:1,fout:.3,shr:1,gl:.35})}
  for(let i=0;i<5;i++){const an=rnd(-.5,.5);fsF(cx+an*50*K,cy+4,70*K,180*K,rnd(0,.06),rnd(.7,.9),{sh:'crim',ang:an*.6,vy:-30,s0:.35,s1:1,fin:.04,fout:.45,shr:1,gl:.4})}
  for(let i=0;i<10;i++){const an=i/10*TAU+rnd(-.2,.2);kS(i%2?'smoke_08':'smoke_07','#3a0c10',cx+Math.cos(an)*40*K,cy+6+Math.sin(an)*18*K,rnd(110,150)*K,.04,1.1,{ground:1,blend:'source-over',vx:Math.cos(an)*520*K,vy:Math.sin(an)*220*K,drag:3,ang:rnd(0,TAU),a:.55,fin:.03,fout:.7,s0:50*K})}
  kS('scorch_02','#140204',cx,cy+8,380*K,0,2.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:1.1});kSpray(cx,cy-12,26,0,Math.PI,1100*K,PRK.lt,0,{life:.45,L:22,g:300});xSplat(cx,cy,240*K,PR,.04);fuShake(1);hitStopFx(120)});
 rkPush(250*K,D,95,42*P);
 // 여진: 퍼져 나간 불길이 바깥 둘레 여기저기서 한 번 더 확 솟구침(시점 제각각)
 for(let i=0;i<9;i++){const an=i/9*TAU+rnd(-.2,.2),r=rnd(200,250)*K,x=cx+Math.cos(an)*r,y=cy+Math.sin(an)*r*.5,d=D+.18+rnd(0,.2);at(d,()=>{fsF(x,y+4,46*K,110*K,0,rnd(.55,.75),{sh:'crim',ang:Math.cos(an)*.3,s0:.3,s1:1,fin:.03,fout:.4,shr:1,gl:.35});kS('flare_01',PRK.col,x,y-10,110*K,0,.3,{a:.4,fout:.22});kS('smoke_07','#2a0608',x,y-30*K,90*K,.15,.8,{blend:'source-over',vy:-50,ang:rnd(0,TAU),a:.45,fin:.15,fout:.55})})}
 at(D+.2,()=>{for(let i=0;i<16;i++)kS('spark_05',i%2?PRK.lt:PRK.col,cx+rnd(-60,60)*K,cy-rnd(0,80)*K,rnd(10,15),rnd(0,.8),rnd(1,1.6),{vy:-rnd(80,180),vx:rnd(-40,40),a:.9,fin:.1,fout:.6})});
 at(D+.3,()=>{for(let i=0;i<8;i++){const an=i/8*TAU+rnd(-.3,.3),r=rnd(90,200)*K;fsF(cx+Math.cos(an)*r,cy+Math.sin(an)*r*.5,rnd(30,42)*K,rnd(70,95)*K,i*.05,rnd(1.1,1.5),{sh:'crim',s0:.6,s1:.3,fin:.15,fout:.7,shr:1,gl:.25})}
  for(let i=0;i<4;i++)kS('smoke_08','#2a0608',cx+rnd(-120,120)*K,cy-60*K,rnd(150,190)*K,i*.1,1.2,{blend:'source-over',vy:-55,ang:rnd(0,TAU),a:.5,fin:.2,fout:.7,s0:70*K})})};

// 세라프 1: 세라프의 날개 — 표적 위에 혼불로 된 날개 한 쌍이 펼쳐짐 → 날개가 접히며 표적에 내리꽂혀 크게 터짐 → 날개 깃 같은 혼불 조각이 흩어져 둘레에서 추가 폭발
FD.sf1=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,cy=y-150*K,B=.55;
 kS('flare_01',PSF.lt,x,cy,180*K,0,B,{s0:40*K,a:.7,fin:.25,fout:.02});kS('flare_01','#ffffff',x,cy,60*K,0,B,{a:.9,fin:.25,fout:.02});
 for(const sd of [-1,1])for(let k=0;k<10;k++){const u=k/9,px=x+sd*(20+u*130)*K,py=cy-Math.sin(u*Math.PI*.8)*60*K+u*30*K,ang=sd*(.5+u*.9),d=k*.035;fsF(px,py+30*K,(40-u*12)*K,(120-u*40)*K,d,B-d,{sh:'soul',ang,s0:.2,s1:1,fin:.12,fout:.03,gl:.45,vx:-sd*u*40,vy:-20})}for(const sd of [-1,1])kS('flare_01',PSF.col,x+sd*80*K,cy-20*K,220*K,.1,B-.1,{s0:60*K,a:.4,fin:.2,fout:.03});
 const T=.16;at(B,()=>{for(const sd of [-1,1])for(let k=0;k<4;k++){const px=x+sd*(30+k*30)*K;fsF(px,cy,40*K,100*K,0,T,{sh:'soul',face:1,vx:(x-px)/T,vy:(y-cy)/T,gl:.5})}});
 const H=B+T;at(H,()=>{kS('flare_01','#ffffff',x,y-20,240*K,0,.12,{s0:70*K,a:1,fout:.08});kS('flare_01',PSF.col,x,y-50,400*K,0,.8,{s0:120*K,a:.5,fout:.55});kS('star4',PSF.lt,x,y-20,260*K,0,.18,{s0:60*K,ease:6,ang:rnd(0,TAU),a:1,fout:.12});
  for(let i=0;i<6;i++){const an=rnd(-.6,.6);fsF(x+an*70*K,y+rnd(-3,6),60*K,160*K,rnd(0,.08),rnd(.8,1.1),{sh:'soul',ang:an*.6,vy:-30,s0:.35,s1:.95,fin:.05,fout:.5,shr:1,gl:.4})}fsF(x,y+5,95*K,240*K,0,1.05,{sh:'soul',s0:.4,s1:1,fin:.04,fout:.5,shr:1,gl:.45});
  for(let i=0;i<8;i++){const an=-Math.PI/2+rnd(-1.3,1.3),v=rnd(260,420)*K;fsF(x,y-20,16*K,40*K,0,rnd(.5,.7),{sh:'soul',face:1,vx:Math.cos(an)*v,vy:Math.sin(an)*v,g:900*K,fout:.15,gl:.5})}
  kS('scorch_02','#08061a',x,y+8,260*K,0,2.2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:1});kSpray(x,y-20,18,-Math.PI/2,Math.PI,700*K,PSF.lt,0,{life:.45,L:22,g:400});fuShake(1);hitStopFx(100)});fdHit(x,y,170*K,H,36*P,PSF.col);
 const used=new Set([t.e]);for(let i=0;i<4;i++){const e=nearOf(x,y,300,used);const q=e||{x:x+Math.cos(i*1.6)*130*K,y:y+Math.sin(i*1.6)*70*K};if(e)used.add(e);sfBurst(q.x,q.y,85*K,H+.45+i*.1,16*P)}};

// 세라프 2: 혼불창 — 하늘에서 혼불 창 다섯이 비스듬히 차례로 표적 둘레에 내리꽂혀 터짐 → 마지막 하나가 표적 한가운데 꽂히며 혼불 기둥이 크게 솟음
FD.sf2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,B=.15;
 for(let i=0;i<5;i++){const an=i/5*TAU+.3,tx=x+Math.cos(an)*110*K,ty=y+Math.sin(an)*55*K,d=B+i*.13,T=.2;at(d,()=>fsFall(tx-70*K,ty-300*K,tx,ty,50*K,.02,T,PSF,'soul'));at(d+T,()=>fsBoomF(tx,ty,90*K,.02,PSF,'soul'));fdHit(tx,ty,90*K,d+T,14*P,PSF.col)}
 const d=B+5*.13+.1,T=.24;at(d,()=>fsFall(x-90*K,y-380*K,x,y,78*K,.02,T,PSF,'soul'));const H=d+T;
 at(H,()=>{kS('flare_01','#ffffff',x,y-20,260*K,0,.12,{s0:80*K,a:1,fout:.08});kS('flare_01',PSF.col,x,y-50,420*K,0,.8,{s0:140*K,a:.5,fout:.55});for(let i=0;i<3;i++)fsF(x+(i-1)*18*K,y+6,95*K,270*K,i*.04,1.05,{sh:'soul',s0:.35,s1:1,fin:.04,fout:.5,shr:1,gl:.45});
  for(let i=0;i<5;i++){const an=rnd(-.6,.6);fsF(x+an*70*K,y,55*K,140*K,.05+rnd(0,.1),rnd(.75,1.05),{sh:'soul',ang:an*.6,vy:-30,s0:.35,s1:.9,fin:.05,fout:.45,shr:1,gl:.35})}
  kS('scorch_02','#08061a',x,y+8,270*K,0,2.2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:1});kSpray(x,y-20,20,-Math.PI/2,Math.PI,700*K,PSF.lt,0,{life:.45,L:22,g:400});fuShake(1);hitStopFx(110)});fdHit(x,y,170*K,H,38*P,PSF.col)};

// 세라프 3: 혼불 폭주 — 표적 자리에 둘레의 혼불이 빨려 들며 소용돌이쳐 커지는 혼불 덩이가 생겨 맥박치듯 부풂(적을 끌어들임) → 크게 터져 혼불이 사방으로 퍼져 나감 → 퍼진 자리 넷에서 늦게 추가 폭발
FD.sf3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,cy=y-40*K,D=.9;
 fsFloor(x,y+6,85*K,.1,D+1.5,FLR_S,1,{fin:.45,fout:.9,s0:.25,spin:1.3});at(D,()=>fsFloor(x,y+6,110*K,0,1.3,FLR_S,0,{fin:.05,fout:1,s0:.7,spin:2,a:.8}));
 // 발판 둘레로 짙은 혼불 연기가 소용돌이 따라 휘감아 돌고(바닥에 깔림), 터질 때 바깥으로 밀려 퍼짐
 for(let k=0;k<10;k++){const d=.1+k*.05;orbK(k%2?'smoke_08':'smoke_07',k%3?'#141a3a':'#2a3a7a',x,y+4,rnd(110,150)*K,d,D+.2-d,{a0:k*.63,om:2.2,r:rnd(80,110)*K,r1:.75,rise:0,spin:1.5,fin:.2,fout:.2,a:.5,s0:.7,blend:'source-over'})}
 at(D,()=>{for(let k=0;k<8;k++){const an=k/8*TAU+rnd(-.2,.2);kS('smoke_07',k%2?'#1a2350':'#34489a',x+Math.cos(an)*60*K,y+6+Math.sin(an)*30*K,rnd(130,170)*K,0,1.2,{ground:1,blend:'source-over',vx:Math.cos(an)*220*K,vy:Math.sin(an)*100*K,ang:rnd(0,TAU),a:.45,fin:.05,fout:.8,s0:60*K})}});
 // 1) 표적 바닥이 푸르게 달아오르고 둘레 하늘에서 혼불 알갱이가 내려앉음
 kS('circle_05',PSF.col,x,y+6,340*K,0,D,{ground:1,sy:.45,s0:160*K,a:.35,fin:.3,fout:.05});for(let i=0;i<14;i++)kS('spark_05',i%2?PSF.lt:PSF.mid,x+rnd(-170,170)*K,y-rnd(120,260)*K,rnd(10,15),i*.04,.6,{vy:rnd(160,260),a:.9,fin:.1,fout:.2});
 // 2) 혼불이 빨려 듦: 둘레 세 겹에서 혼불 24개가 나선으로 휘어 들어감(크기·속도 제각각, 꼬리는 진짜 불꽃)
 for(let k=0;k<24;k++){const an=k/24*TAU+rnd(-.1,.1),r=rnd(150,230)*K,sx=x+Math.cos(an)*r,sy=cy+Math.sin(an)*r*.55,d=k*.02+rnd(0,.06),T=rnd(.32,.45);fsF(sx,sy,rnd(20,28)*K,rnd(48,64)*K,d,T,{sh:'soul',face:1,vx:(x-sx)/T+Math.sin(an)*140,vy:(cy-sy)/T-Math.cos(an)*70,fin:.05,fout:.08,gl:.5})}
 // 3) 혼불 덩이: 가운데에서 혼불이 여러 겹으로 돌며 커지고(속은 희게), 맥박치듯 부풀었다 오그라듦, 적을 끌어들임
 for(let k=0;k<10;k++){const d=.2+k*.035,lv=k%3;fsF(x,cy,(30+lv*8)*K,(70+lv*14)*K,d,D-d,{sh:'soul',orb:1,cx:x,cy:cy+36*K-lv*8*K,r:(46-lv*10)*K,r1:.7,a0:k*1.3,om:9+lv*2,rise:0,fin:.1,fout:.03,gl:.45})}
 for(let i=0;i<2;i++)fsF(x,cy+50*K,(64+i*16)*K,(150+i*24)*K,.35+i*.1,D-.35-i*.1,{sh:'soul',s0:.3,s1:1,fin:.08,fout:.03,gl:.45});
 kS('flare_01',PSF.col,x,cy,300*K,0,D,{s0:50*K,a:.6,fin:.3,fout:.02});kS('flare_01','#ffffff',x,cy,90*K,.35,D-.35,{s0:20*K,a:.95,fin:.2,fout:.02});
 for(let k=0;k<4;k++){at(.4+k*.12,()=>{kS('flare_01',PSF.lt,x,cy,(200+k*40)*K,0,.12,{s0:(150+k*30)*K,a:.4,fout:.08})});fdPull(x,y,220*K,.06,.25+k*.13)}
 at(D-.12,()=>{kS('flare_01','#ffffff',x,cy,80*K,0,.14,{s0:240*K,a:.9,fout:.02})});
 // 덩이 둘레를 혼불 셋이 꼬리를 끌며 맴돌고, 바닥에서 혼불 알갱이가 빨려 올라감
 for(let k=0;k<3;k++)fsF(x,cy,24*K,52*K,.3,D-.3,{sh:'soul',orb:1,cx:x,cy:cy+20*K,r:100*K,r1:.4,a0:k/3*TAU,om:7,rise:0,fin:.1,fout:.03,gl:.5});
 for(let i=0;i<16;i++){const an=rnd(0,TAU),r=rnd(80,180)*K;kS('spark_05',i%2?PSF.lt:PSF.mid,x+Math.cos(an)*r,y+Math.sin(an)*r*.5,rnd(10,14),.3+i*.03,.35,{vx:-Math.cos(an)*r*2,vy:-Math.sin(an)*r-120*K,a:.9,fout:.08})}
 // 4) 폭발: 섬광 → 혼불이 사방으로 밀려 나가며 치솟았다 사그라짐(제각각) + 가운데 혼불 기둥 + 퍼지는 남보라 연기
 at(D,()=>{kS('flare_01','#ffffff',x,cy,320*K,0,.14,{s0:90*K,a:1,fout:.1});kS('flare_01',PSF.col,x,cy,500*K,0,.8,{s0:160*K,a:.5,fout:.55});kS('star4',PSF.lt,x,cy,320*K,0,.2,{s0:80*K,ease:6,ang:rnd(0,TAU),a:1,fout:.14});
  for(let i=0;i<18;i++){const an=i/18*TAU+rnd(-.15,.15),v=rnd(400,580)*K;fsF(x,y,rnd(48,66)*K,rnd(80,110)*K,rnd(0,.06),rnd(.45,.6),{sh:'soul',vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,drag:3.2,ang:Math.cos(an)*.6,s0:.45,s1:1,fout:.3,shr:1,gl:.4})}
  for(let i=0;i<5;i++){const an=rnd(-.5,.5);fsF(x+an*50*K,y+3,60*K,170*K,rnd(0,.06),rnd(.75,.95),{sh:'soul',ang:an*.6,vy:-30,s0:.35,s1:1,fin:.04,fout:.45,shr:1,gl:.4})}fsF(x,y+5,96*K,250*K,0,1,{sh:'soul',s0:.4,s1:1,fin:.04,fout:.5,shr:1,gl:.45});
  for(let i=0;i<6;i++){const an=i/6*TAU+rnd(-.2,.2);kS('smoke_07',PSF.smk,x+Math.cos(an)*40*K,y+6+Math.sin(an)*18*K,rnd(110,140)*K,.04,1,{ground:1,blend:'source-over',vx:Math.cos(an)*480*K,vy:Math.sin(an)*200*K,drag:3,ang:rnd(0,TAU),a:.55,fin:.03,fout:.65,s0:50*K})}
  kS('scorch_02','#08061a',x,y+8,320*K,0,2.2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:1});kSpray(x,cy,24,0,Math.PI,900*K,PSF.lt,0,{life:.45,L:22,g:300});fuShake(1);hitStopFx(120)});
 fdHit(x,y,200*K,D,40*P,PSF.col);
 // 바닥을 타고 혼불이 바깥으로 번져 나감(안쪽부터 차례로 피었다 사그라짐)
 for(let ring=0;ring<2;ring++){const r=(120+ring*80)*K,n=10+ring*4;for(let i=0;i<n;i++){const an=i/n*TAU+ring*.2+rnd(-.1,.1),fx=x+Math.cos(an)*r,fy=y+Math.sin(an)*r*.5,d=D+.12+ring*.14+rnd(0,.06);at(d,()=>fsF(fx,fy+4,(40-ring*6)*K,(90-ring*14)*K,0,rnd(.5,.7),{sh:'soul',ang:Math.cos(an)*.3,s0:.3,s1:1,fin:.04,fout:.35,shr:1,gl:.35}))}}
 at(D+.3,()=>{for(let i=0;i<16;i++)kS('spark_05',i%2?PSF.lt:PSF.mid,x+rnd(-100,100)*K,y-rnd(0,80)*K,rnd(10,14),rnd(0,1),rnd(1.1,1.7),{vy:-rnd(60,140),vx:rnd(-30,30),a:.85,fin:.1,fout:.6})});
 // 5) 추가 폭발 여섯: 퍼져 나간 혼불이 떨어진 자리에서 차례로 터짐, 그 뒤 바닥 혼불 잔불이 천천히 꺼지고 연기가 피어오름
 for(let i=0;i<6;i++){const an=i/6*TAU+.3+rnd(-.2,.2),r=rnd(150,210)*K;sfBurst(x+Math.cos(an)*r,y+Math.sin(an)*r*.55,rnd(80,95)*K,D+.4+i*.09,16*P)}
 at(D+1,()=>{for(let i=0;i<7;i++){const an=i/7*TAU+rnd(-.3,.3),r=rnd(60,180)*K;fsF(x+Math.cos(an)*r,y+Math.sin(an)*r*.5,rnd(26,36)*K,rnd(60,80)*K,i*.05,rnd(1.1,1.5),{sh:'soul',s0:.6,s1:.3,fin:.15,fout:.7,shr:1,gl:.25})}for(let i=0;i<3;i++)kS('smoke_08',PSF.smk,x+rnd(-100,100)*K,y-60*K,rnd(140,180)*K,i*.1,1.1,{blend:'source-over',vy:-50,ang:rnd(0,TAU),a:.45,fin:.2,fout:.7,s0:70*K})})};

// ===== 다음 융합 3종 시안(2026-12-11): 폴라 녹턴(nf11 오로라+롱 나이트, 범위·감속), 실버 코멧(nf12 블레스+컨스텔레이션, 범위·연쇄), 페일 소나타(nf13 인사이트+라스트 노트, 직선 관통·감속) =====
// 참고(핀터레스트): 얼음 마법(바닥에서 별 모양으로 터지는 서리, 차가운 안개), 혜성(밝은 핵 + 가늘어지는 꼬리 + 반짝이 가루), 유령 빔(창백한 보랏빛 결). 우리 게임 진짜 불꽃 묶음에 차가운 색을 입혀 씀. 선·고리·돌덩이 없음
const PPN={dk:'#04101c',col:'#3ad8ff',mid:'#9ff0ff',lt:'#f0ffff',au:'#62ffc0',vi:'#8a6cff',smk:'#0c1c2c'},PSV={dk:'#14162a',col:'#c8d4ff',mid:'#ffffff',lt:'#fff6dc',gd:'#ffd98a',smk:'#20223a'},PPS={dk:'#0e0c22',col:'#9ab8ff',mid:'#dce8ff',lt:'#ffffff',vi:'#a090ff',smk:'#1a1830'};
const fdSlow=(x,y,R,dl,sec)=>add({k:'kLater',dur:.05,delay:dl,t:3,fn:()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R+(e.r||0)){try{applySlow(e,sec)}catch(_){}}}});
const onLine=(x0,y0,a,L,W)=>live().filter(e=>{const dx=e.x-x0,dy=e.y-y0,al=dx*Math.cos(a)+dy*Math.sin(a),sd=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));return al>0&&al<L&&sd<W+(e.r||0)});
// 녹턴 오로라(4차, 2026-12-12, 사용자: 얼음 집어치워라): 얼음 대신 오로라 띠. 참고: 핀터레스트 'aurora skill effect' — 'Aurora Breath' 기술표
// (반투명 오로라 띠가 몸 둘레를 휘감음 / 소용돌이 원반 / 사방으로 터지는 오로라 결), 별빛 머리 오로라 줄기. 그림은 직접 그림(tools/skillfx/rough/gen_aurora.py, 모두 더하기)
// aurArc: 휘감으며 도는 오로라 띠(바깥 가장자리 밝고 가는 빛살 결, 청록→초록→보라), aurBloom: 사방으로 터지는 오로라 결, aurVx: 소용돌이 원반, aurStreak: 별빛 머리 오로라 줄기
const aurArc=(x,y,R,dl,dur,o={})=>kImg('aurarc'+((Math.random()*2)|0),x,y,R*2.6,R*2.6,dl,dur,{anc:.5,gsy:o.sy??.62,blend:'lighter',ang:o.ang??rnd(0,TAU),spin:o.sp??5,s0:o.s0??.5,gt:o.gt??.25,ease:3,a:o.a??.95,fin:o.fi??.18,fout:o.fo??.35});
const aurBloom=(x,y,S,dl,dur,a=1)=>{kImg('aurbl',x,y,S,S,dl,dur,{anc:.5,blend:'lighter',ang:rnd(0,TAU),spin:.5,s0:.25,gt:.12,ease:5,a,fin:.02,fout:dur*.6});at(dl,()=>{kS('flare_01','#e8fff4',x,y,S*.45,0,.12,{a:.9*a,fout:.08});for(let i=0;i<4;i++)starQ(i%2?PPN.lt:PPN.au,x+rnd(-.3,.3)*S,y+rnd(-.3,.2)*S,S*rnd(.1,.16),rnd(0,.1),rnd(.3,.5),{s0:4,fout:.2})})};
const aurVx=(x,y,S,dl,dur,sp=4,a=.9)=>kImg('aurvx',x,y,S,S,dl,dur,{anc:.5,gsy:.62,blend:'lighter',spin:sp,s0:.3,gt:.25,ease:3,a,fin:.08,fout:.3});
const aurStreak=(x0,y0,x1,y1,dl,T,S)=>{const aa=Math.atan2(y1-y0,x1-x0);kImg('aurst',x0,y0,S*4,S,dl,T+.04,{anc:.5,ang:aa,blend:'lighter',vx:(x1-x0)/T,vy:(y1-y0)/T,s0:.5,gt:.06,fin:.02,fout:.05})};
// 마무리(시안2·3): 오로라 결이 사방으로 터지고 띠가 바깥으로 휘감기며 퍼짐
const pnBurst=(x,y,S,dl,big)=>{aurBloom(x,y-S*.2,S*(big?2.6:2),dl,big?.7:.5);aurArc(x,y-S*.2,S*.9,dl,.6,{s0:.4,gt:.3,sp:7});if(big)aurArc(x,y-S*.2,S*1.2,dl+.05,.7,{s0:.4,gt:.35,sp:-6,a:.7});at(dl,()=>{fuShake(1);hitStopFx(big?90:40)})};

// 별빛(2026-12-11, 사용자: 별 모양 퀄리티·자연스럽게): 딱딱한 + 모양 대신, 길이가 서로 다른 가는 빛살이 끝으로 갈수록 흐려지는 별빛 그림(starq0~2) + 옅은 빛무리 + 반짝임(빛살이 살짝 돌며 커졌다 작아짐)
const starQ=(col,x,y,S,dl,dur,o={})=>{S*=.6;const v=(Math.random()*3)|0,an=o.ang??rnd(0,TAU),sp=o.spin??rnd(-.6,.6);kS('starq'+v+'_h',col,x,y,S*1.1,dl,dur*1.2,{a:(o.a??1)*.22,s0:S*.5,ease:4,fin:o.fin??.02,fout:(o.fout??.1)*1.6});
 kS('starq'+v+'_w',o.core??'#ffffff',x,y,S,dl,dur,{ang:an,spin:sp,s0:(o.s0??S*.4)*.6,ease:o.ease??5,a:o.a??1,fin:o.fin??.02,fout:o.fout??.1,...(o.vx!==undefined?{vx:o.vx,vy:o.vy}:{})});};
// 실버 코멧 공통: 은빛 별 폭발(섬광 → 십자 별빛 → 은빛 불꽃 → 반짝이 가루)
const svBurst=(x,y,S,dl,P)=>{S*=1.3;at(dl,()=>{kS('flare_01','#ffffff',x,y-14,S*1.5,0,.12,{s0:S*.5,a:1,fout:.08});starQ(PSV.mid,x,y-14,S*2.4,0,.22,{s0:S*.6,ease:6,ang:rnd(0,TAU),a:1,fout:.14});starQ(PSV.gd,x,y-14,S*1.6,.02,.22,{s0:S*.4,ease:6,ang:rnd(0,TAU),a:.8,fout:.14});kS('flare_01',PSV.col,x,y-24,S*2.8,0,.5,{s0:S,a:.45,fout:.35});
 for(let i=0;i<6;i++){const an=rnd(0,TAU),v=rnd(90,220)*(S/100);starQ(i%3?PSV.mid:PSV.gd,x,y-14,rnd(26,44)*(S/100),rnd(0,.08),rnd(.35,.6),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.6-40,s0:8,fout:.2})}kS('flare_01',PSV.gd,x,y-14,S*1.6,0,.3,{a:.35,fout:.2});
 for(let i=0;i<6;i++){const an=rnd(0,TAU),v=rnd(60,180)*(S/100);kS('spark_05',i%2?PSV.lt:PSV.gd,x,y-14,rnd(9,13),rnd(0,.1),rnd(.6,1),{vx:Math.cos(an)*v,vy:Math.sin(an)*v-40,drag:1.5,a:.95,fout:.4})}
 kS('circle_05',PSV.col,x,y+6,S*2,0,.9,{ground:1,sy:.45,a:.35,fin:.02,fout:.6});kSpray(x,y-14,12,-Math.PI/2,Math.PI,S*5,'#ffffff',0,{life:.35,L:18,g:300});fuShake(1);hitStopFx(40)});if(P)fdHit(x,y,S*.9,dl,P,PSV.col)};
// 날아가는 은빛 혜성(작은 것): 은빛 불꽃 머리 + 흰 핵이 두 점 사이를 날아감, 뒤로 반짝이 가루
// 날아가는 별빛 혜성(불꽃 대신): 반짝이는 별빛 머리 + 흰 핵 + 뒤로 길게 흩날리는 반짝이 가루와 작은 별빛
// 수정 불꽃(직접 그린 refcry_w 흰빛, refcry_g 금빛 — tools/skillfx/rough/gen_comet2.py): 바닥에서 솟아 피었다 사그라짐, 더하기로 그림
const svCry=(x,y,H,dl,g,big)=>{kImg(g?'refcry_g':'refcry_w',x,y+6,H*(g?.61:.64),H,dl,big?1.0:.6,{fr:12,fps:20,f0:(Math.random()*12)|0,anc:.97,blend:'lighter',s0:.15,gt:big?.3:.2,ease:4,a:.9,fin:.06,fout:big?.55:.35,vy:-24,sway:.05,sw:4,ph:rnd(0,6)});
 // 수정 불꽃이 피어오를 때 꽃잎 조각과 빛 가루가 위로 솟구쳐 흩어짐(움직이는 알갱이)
 at(dl,()=>{kSpray(x,y-H*.15,big?14:6,-Math.PI/2,1.1,H*4,g?'#fff0c8':'#e8f2ff',0,{life:big?.6:.4,L:big?14:9,g:-120});for(let i=0;i<(big?5:2);i++)starQ(g?'#ffe6a8':'#dfe9ff',x+rnd(-.2,.2)*H,y-rnd(.2,.7)*H,H*rnd(.08,.14),rnd(0,.15),rnd(.35,.55),{vy:-rnd(40,90),s0:4,fout:.2})})};
const svFly=(x0,y0,x1,y1,S,dl,T)=>{S*=1.6;const vx=(x1-x0)/T,vy=(y1-y0)/T,a=Math.atan2(vy,vx);starQ(PSV.mid,x0,y0,S*3.4,dl,T,{vx,vy,ang:rnd(0,TAU),spin:6,s0:S*2,ease:1,fin:.02,fout:.03});kS('flare_01',PSV.gd,x0,y0,S*3.4,dl,T,{vx,vy,a:.3});kS('flare_01','#ffffff',x0,y0,S*1.1,dl,T,{vx,vy,a:1});kS('flare_01',PSV.col,x0,y0,S*2.6,dl,T,{vx,vy,a:.55});kS('flare_01',PSV.gd,x0,y0,S*1.8,dl,T,{vx,vy,a:.4});
 for(let k=1;k<=6;k++){const u=k/7,px=x0+(x1-x0)*u,py=y0+(y1-y0)*u,d=dl+T*u;kS('spark_05',k%2?PSV.lt:PSV.gd,px+rnd(-6,6),py+rnd(-6,6),rnd(9,13),d,rnd(.28,.42),{vx:-vx*.05+rnd(-25,25),vy:-vy*.05+rnd(-30,10),a:.95,fout:.35});if(k%3==0)starQ(PSV.lt,px,py,S*.9,d,.35,{s0:S*.3,fout:.2});kS('flare_01',PSV.col,px,py,S*1.2,d,.22,{a:.35,fout:.18})}};

// 실버 2: 별자리 강림 — 표적 위 하늘에 별 여섯이 차례로 반짝이며 떠오름 → 별 하나하나가 작은 혜성이 되어 둘레 적들에게 내리꽂힘(연쇄) → 마지막에 가운데로 큰 혜성이 떨어져 터짐
FD.sv2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,top=y-240*K,n=6,B=.75;const stars=[...Array(n)].map((_,i)=>({x:x+(i/(n-1)-.5)*260*K+rnd(-20,20)*K,y:top+Math.sin(i*1.7)*36*K}));
 // 1) 표적 위 하늘이 짙게 가라앉고(밤안개), 별가루가 모여 별 여섯이 차례로 맺힘 → 별 사이로 반짝이 별가루가 흘러 별자리를 이음(선 없이 가루로)
 for(let i=0;i<5;i++)kS('smoke_08','#0c0e22',x+(i-2)*70*K,top+rnd(-20,20)*K,200*K,i*.04,B+.9,{blend:'source-over',ang:rnd(0,TAU),spin:rnd(-.3,.3),a:.45,fin:.3,fout:.5,s0:100*K});
 stars.forEach((q,i)=>{const d0=i*.09;at(d0,()=>{const d=0;for(let k=0;k<4;k++){const an=rnd(0,TAU),r=rnd(40,70)*K;kS('spark_05',k%2?PSV.lt:PSV.gd,q.x+Math.cos(an)*r,q.y+Math.sin(an)*r,rnd(9,12),d+k*.015,.22,{vx:-Math.cos(an)*r*4.5,vy:-Math.sin(an)*r*4.5,a:.95,fout:.05})}
  starQ(PSV.mid,q.x,q.y,170*K,d+.15,B-d0,{spin:.8,s0:30*K,ease:4,fin:.08,fout:.05});kS('flare_01',PSV.gd,q.x,q.y,120*K,d+.15,B-d0,{a:.35,fin:.1,fout:.05});kS('flare_01',PSV.col,q.x,q.y,170*K,d+.15,B-d0,{a:.5,fin:.1,fout:.05});kS('flare_01','#ffffff',q.x,q.y,40*K,d+.15,B-d0,{a:1,fin:.1,fout:.05});for(let k=0;k<2;k++)starQ(PSV.lt,q.x,q.y,80*K,d+.3+k*.2,.12,{s0:30*K,fout:.06})})});
 stars.slice(0,n-1).forEach((q,i)=>at(.58+i*.04,()=>{const r2=stars[i+1];for(let k=0;k<6;k++){const u=k/5,d=u*.12;kS('spark_05',k%2?PSV.lt:PSV.gd,q.x+(r2.x-q.x)*u+rnd(-4,4),q.y+(r2.y-q.y)*u+rnd(-4,4),rnd(8,11),d,.5,{vx:rnd(-8,8),vy:rnd(-8,8),a:.85,fin:.05,fout:.3})}}));
 // 2) 별 하나하나가 별빛 혜성이 되어 둘레 적들에게 내리꽂힘(연쇄)
 const tg=fsChain(x,y,n-1,300);stars.slice(0,n-1).forEach((q,i)=>{const e=tg[i]||{x:x+rnd(-120,120)*K,y:y+rnd(-60,60)*K},d=B+i*.1,T=.2;at(d,()=>svFly(q.x,q.y,e.x,e.y-10,32*K,0,T));svLite(e.x,e.y,120*K,d+T,16*P);svCry(e.x,e.y,140*K,d+T,i%2)});
 // 3) 마지막 별이 커다란 별빛 혜성이 되어 한가운데로 떨어짐 → 큰 별빛 폭발 + 별가루 비가 둘레에 내려앉음
 const q=stars[n-1],d=B+(n-1)*.1+.08,T=.28;at(d,()=>svFly(q.x,q.y,x,y-12,56*K,0,T));svBurst(x,y,180*K,d+T,34*P);
 // 사용자 참고 그림 생김새대로 직접 그림(2026-12-12, gen_comet2.py): 떨어져 터지는 순간 수정 불꽃(흰빛·금빛 두 겹 + 반짝이는 바닥) → 그 뒤 검은 결 사이로 흰 폭발 빛기둥이 치솟음
 svCry(x,y,240*K,d+T,0,1);svCry(x+12*K,y,200*K,d+T+.03,1,1);kImg('refcfl',x,y+6,340*K,60*K,d+T,1.3,{blend:'lighter',s0:.3,gt:.15,ease:4,a:.8,fin:.02,fout:.7});

 at(d+T+.05,()=>{for(let i=0;i<7;i++){const an=i/7*TAU+rnd(-.2,.2),v=rnd(300,420)*K;starQ(i%2?PSV.mid:PSV.gd,x,y-14,rnd(50,70)*K,rnd(0,.05),rnd(.45,.6),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,s0:20*K,fout:.25})}kS('scorch_02','#14162a',x,y+8,260*K,0,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:1});kS('circle_05',PSV.col,x,y+6,380*K,0,1.2,{ground:1,sy:.45,a:.35,fin:.02,fout:.9});fuShake(1);hitStopFx(100)});
 at(d+T+.45,()=>{for(let i=0;i<10;i++){const px=x+rnd(-200,200)*K,py=y+rnd(-90,90)*K;kS('spark_05',i%2?PSV.lt:PSV.gd,px,py-rnd(150,250)*K,rnd(9,12),rnd(0,.6),rnd(.6,.9),{vy:rnd(220,320),a:.95,fin:.05,fout:.2})}})};



// ---- 2차 시안(2026-12-11, 사용자: 폴라·페일 다시, 실버는 2 빼고 다시) ----
// 도는 질감(연기 뭉텅이 등): 가운데를 반지름 r로 돌며(om rad/s) 솟음
R.orbK=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1),f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01)return;const tx=o.raw?KIMG[o.tex]:kTint(o.tex,o.col);if(!tx)return;const th=o.a0+o.om*age,rr=o.r*(1+((o.r1??1)-1)*u),x=o.cx+Math.cos(th)*rr,y=o.cy+Math.sin(th)*rr*.45-(o.rise||0)*age,S=o.s*((o.s0??1)+(1-(o.s0??1))*u);
 c.save();c.globalCompositeOperation=o.blend||'lighter';c.globalAlpha=clamp(f,0,1);c.translate(x,y);c.rotate(th+(o.spin||0)*age);c.drawImage(tx,-S/2,-S/2,S,S);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const orbK=(tex,col,cx,cy,s,dl,dur,o)=>add({k:'orbK',tex,col,cx,cy,s,dur,delay:dl||0,t:3,...o});
// 색칠된 그림 그대로 그리기(얼음 결정, 오로라, 먹물 등): anc=세로 기준(1이면 밑동), sway=좌우로 흔들림(기울임), s0→1 커짐
R.kImg=(c,o,q,age)=>{const T=KIMG[o.fr?o.img+(Math.floor(age*(o.fps||16)+(o.f0||0))%o.fr):o.img];if(!T)return;const u=clamp(age/o.dur,0,1),e=1-Math.pow(1-clamp(age/(o.gt||o.dur),0,1),o.ease||3),k=(o.s0??1)+(1-(o.s0??1))*e,f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01)return;
 const x=o.x+(o.vx||0)*age,y=o.y+(o.vy||0)*age+(o.g||0)*age*age*.5,W=o.w*k*(o.kx??1),H=o.h*k;c.save();c.globalCompositeOperation=o.blend||'source-over';c.globalAlpha=clamp(f,0,1);c.translate(x,y);if(o.gsy)c.scale(1,o.gsy);c.rotate((o.ang||0)+(o.spin||0)*age);if(o.sway)c.transform(1,0,Math.sin(age*o.sw+o.ph)*o.sway,1,0,0);c.drawImage(T,-W/2,-H*(o.anc??.5),W,H);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const kImg=(img,x,y,w,h,dl,dur,o={})=>add({k:'kImg',img,x,y,w,h,dur,delay:dl||0,t:3,...o});

// 오로라: 하늘에 오로라 띠 두 장이 겹쳐 천천히 흐르며 일렁임(아래 가장자리가 밝고 위로 빛살)
const auroraB=(x,y,W,dl,dur,K)=>{for(let i=0;i<2;i++)kImg('aurora'+i,x+(i?-40:40)*K,y+(i?-26:0)*K,W*(i?1.1:1),W*.34,dl+i*.12,dur-i*.12,{blend:'lighter',a:i?.55:.75,fin:.35,fout:.5,vx:(i?14:-10),sway:.18,sw:1.3+i*.4,ph:i*2,anc:.6})};

// 폴라 1: 극야의 오로라 — 하늘에 오로라가 흐르고 오로라 띠 세 장이 표적 자리 둘레를 크게 휘감아 돌며 좁혀 듦(차가운 빛 알갱이가 내려앉음) → 한가운데서 오로라 결이 사방으로 크게 터짐(감속)
// → 띠가 다시 바깥으로 휘감기며 퍼지고 둘레 적마다 작은 오로라 결이 터짐 → 마지막으로 한 번 더 크게 터지고 빛 알갱이가 내려앉음
FD.pn1=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,B=.65,E=B+.9,cy=y-30*K;
 auroraB(x,y-210*K,360*K,0,E+.4,K);kS('flare_01',PPN.au,x,y-180*K,300*K,0,E,{sy:.5,a:.16,fin:.3,fout:.5});
 for(let i=0;i<10;i++)starQ(i%2?PPN.lt:PPN.au,x+rnd(-170,170)*K,y-rnd(60,220)*K,rnd(30,50)*K,.1+i*.04,.5,{vy:rnd(60,110),s0:10*K,fout:.25});
 for(let i=0;i<3;i++)aurArc(x,cy,(120-i*10)*K,i*.06,B+.18-i*.06,{ang:i*2.1,sp:6+i*1.5,s0:2,gt:B+.1,ease:2,a:.8,fi:.25,fo:.3});
 kS('flare_01',PPN.lt,x,cy,80*K,.25,B-.25,{s0:220*K,a:.5,fin:.3,fout:.02});
 at(B,()=>{fuShake(1);hitStopFx(120)});aurBloom(x,cy,380*K,B,.7);aurVx(x,y,300*K,B,.8,5,.6);
 for(let i=0;i<2;i++)aurArc(x,cy,(150+i*40)*K,B+.08+i*.08,E-B+.2,{ang:i*3,sp:i?-5:6,s0:.55,gt:.5,a:.75,fi:.3,fo:.45});
 fdHit(x,y,210*K,B,40*P,PPN.col);fdSlow(x,y,230*K,B+.1,2.4);
 at(B+.25,()=>{live().filter(e=>Math.hypot(e.x-x,e.y-y)<240*K).slice(0,5).forEach((e,i)=>{aurBloom(e.x,e.y-14,150*K,i*.06,.45,.85);aurArc(e.x,e.y-14,45*K,i*.06,.5,{sp:8,s0:.4,gt:.15,a:.8});fdHit1(e,i*.06,14*P,PPN.col)})});
 at(E,()=>{fuShake(1);hitStopFx(60);fdHit(x,y,230*K,0,16*P,PPN.col)});aurBloom(x,cy,340*K,E,.6,.85);
 at(E+.2,()=>{for(let i=0;i<14;i++)starQ(i%2?PPN.lt:PPN.au,x+rnd(-200,200)*K,y-rnd(60,220)*K,rnd(24,40)*K,rnd(0,.6),rnd(.5,.8),{vy:rnd(40,80),s0:10*K,fout:.3})})};
// 폴라 2: 오로라 장막 — 표적 자리에 오로라 소용돌이 원반 두 겹이 엇갈려 돌고, 둘레로 오로라 띠가 휘감아 돎(안에 든 적은 계속 느려지고 베임) → 소용돌이가 흩어지며 오로라 결이 사방으로 크게 터짐
FD.pn2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,D=1.1,cy=y-24*K;
 aurVx(x,cy,300*K,0,D+.1,4,.85);aurVx(x,cy,220*K,.08,D,-6,.7);
 for(let i=0;i<4;i++)aurArc(x,cy,(70+i*22)*K,i*.08,D-i*.08,{ang:i*1.6,sp:(i%2?-1:1)*(7-i),s0:.5,gt:.3,a:.8,fo:.15});
 for(let i=0;i<16;i++){const a0=rnd(0,TAU),r=rnd(40,110)*K,d=rnd(0,D-.3);orbK('spark_05','#d8fff0',x,cy,rnd(10,16),d,rnd(.4,.7),{a0,om:rnd(7,10),r,r1:.7,rise:rnd(60,140)*K,fout:.2,a:.95})}
 kS('flare_01',PPN.col,x,cy,280*K,0,D,{s0:80*K,a:.35,fin:.25,fout:.1});
 for(let k=0;k<6;k++){fdSlow(x,y,130*K,.15+k*.16,1.4);fdHit(x,y,120*K,.15+k*.16,6*P,PPN.col)}pnBurst(x,y,170*K,D,true);fdHit(x,y,170*K,D,26*P,PPN.col);fdSlow(x,y,190*K,D,2)};

// 폴라 3: 오로라 사냥 — 별빛 머리를 단 오로라 줄기가 표적과 둘레 적들에게 차례로 날아가 꽂히고, 맞은 적마다 오로라 띠가 휘감아 돌며 묶음(감속) → 묶인 적마다 오로라 결이 한꺼번에 터짐
FD.pn3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,B=.2,E=1.0,mx=p.x,my=p.y-20;const tg=[t.e,...fsChain(x,y,4,260)].filter(Boolean);
 kS('flare_01',PPN.lt,mx,my,120*K,0,B+.3,{s0:20*K,a:.6,fin:.3,fout:.1});
 tg.forEach((e,i)=>{const d=B+i*.07,T=.18;at(d,()=>{if(!e)return;aurStreak(mx,my,e.x,e.y-14,0,T,(i?34:44)*K)});at(d+T,()=>{if(!e)return;aurBloom(e.x,e.y-14,(i?120:160)*K,0,.35,.8);aurArc(e.x,e.y-14,(i?44:56)*K,0,E-d-T+.1,{sp:7,s0:.4,gt:.15,a:.85,fo:.1});try{applySlow(e,2)}catch(_){}})});
 tg.forEach((e,i)=>{at(E+i*.03,()=>{if(!e)return;aurBloom(e.x,e.y-14,(i?170:230)*K,0,.5);fuShake(1);if(!i)hitStopFx(80)});if(e&&e.hp>0)fdHit1(e,E+i*.03,(i?22:34)*P,PPN.col)});fdSlow(x,y,200*K,E,2)};

// 실버 1: 혜성 궤도 — 은빛 혜성이 요원 둘레를 한 바퀴 돌며 반짝이 꼬리를 끎 → 표적으로 쏘아져 꽂히고 별빛 폭발 → 적에서 적으로 네 번 튕기며(튈 때마다 폭발) 마지막 적에서 크게 터짐
FD.sv1=()=>{const t=fdT(),K=FK*1.25,P=FP,D=.6,R=80*K;
 orbK('starq0_w',PSV.mid,p.x,p.y-30*K,110*K,0,D,{a0:0,om:TAU/D,r:R,spin:5,fin:.08,fout:.02});orbK('flare_01','#ffffff',p.x,p.y-30*K,70*K,0,D,{a0:0,om:TAU/D,r:R,fin:.08,fout:.02});orbK('flare_01',PSV.gd,p.x,p.y-30*K,140*K,0,D,{a0:0,om:TAU/D,r:R,fin:.08,fout:.02,a:.5});
 for(let k=0;k<14;k++){const d=k*D/14,th=TAU*d/D;kS('spark_05',k%2?PSV.lt:PSV.gd,p.x+Math.cos(th)*R,p.y-30*K+Math.sin(th)*R*.45,rnd(10,14),d,.5,{vx:rnd(-20,20),vy:rnd(-30,10),a:.95,fout:.35});starQ(PSV.lt,p.x+Math.cos(th)*R,p.y-30*K+Math.sin(th)*R*.45,40*K,d,.3,{s0:14*K,fout:.2})}
 const ch=[t.e||{x:t.x,y:t.y},...fsChain(t.x,t.y,4,280)];let px=p.x+R,py=p.y-30*K;ch.forEach((e,i)=>{const d=D+i*.17,T=.17,sx=px,sy=py,last=i===ch.length-1;at(d,()=>svFly(sx,sy,e.x,e.y-12,(last?40:32)*K,0,T));svBurst(e.x,e.y,(last?150:90)*K,d+T,(last?32:18)*P);px=e.x;py=e.y-12});
 const L=ch[ch.length-1];at(D+ch.length*.17+.02,()=>{for(let i=0;i<10;i++){const an=i/10*TAU+rnd(-.2,.2),v=rnd(260,380)*K;starQ(i%2?PSV.mid:PSV.gd,L.x,L.y-14,rnd(46,64)*K,rnd(0,.05),rnd(.4,.55),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,s0:16*K,fout:.22})}hitStopFx(90)})};

// 실버 3: 별똥비 — 표적 둘레 하늘에서 은빛 별똥별 여섯이 비스듬히 차례로 쏟아져 적들에게 꽂힘 → 꽂힌 별끼리 반짝이 별빛이 다음 자리로 튀어 이어짐(연쇄) → 마지막에 한가운데 크게 별빛 폭발
// 별똥비 착탄(가볍게: 별똥별이 많아 겹치므로 수를 줄인 별빛 폭발)
const svLite=(x,y,S,dl,P)=>{at(dl,()=>{kS('flare_01','#ffffff',x,y-14,S*1.3,0,.12,{s0:S*.4,a:1,fout:.08});starQ(PSV.mid,x,y-14,S*2,0,.2,{s0:S*.5,ease:6,ang:rnd(0,TAU),a:1,fout:.13});kS('flare_01',PSV.col,x,y-24,S*2.4,0,.45,{s0:S,a:.42,fout:.3});for(let i=0;i<5;i++){const an=rnd(0,TAU),v=rnd(80,180)*(S/100);starQ(i%2?PSV.mid:PSV.gd,x,y-14,rnd(26,40)*(S/100),rnd(0,.06),rnd(.35,.5),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.6-40,s0:8,fout:.2})}kSpray(x,y-14,10,-Math.PI/2,Math.PI,S*5,PSV.lt,0,{life:.35,L:16,g:300});fuShake(1)});if(P)fdHit(x,y,S*.8,dl,P,PSV.col)};
FD.sv3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,B=.1;const tg=[t.e,...fsChain(x,y,5,300)].filter(Boolean);while(tg.length<6)tg.push({x:x+rnd(-140,140)*K,y:y+rnd(-70,70)*K});
 tg.slice(0,6).forEach((e,i)=>{const d=B+i*.13,T=.22,sx=e.x-90*K,sy=e.y-320*K;at(d,()=>svFly(sx,sy,e.x,e.y-10,(i?26:32)*K,0,T));svLite(e.x,e.y,(i?100:140)*K,d+T,(i?14:20)*P);if(i%2==0&&i){const q=tg[i-1];at(d+T+.02,()=>svFly(q.x,q.y-12,e.x,e.y-12,20*K,0,.12))}});
 const E=B+6*.13+.5;at(E,()=>{kS('flare_01','#ffffff',x,y-20,280*K,0,.14,{s0:90*K,a:1,fout:.1});starQ(PSV.mid,x,y-20,360*K,0,.24,{s0:90*K,ease:6,ang:rnd(0,TAU),a:1,fout:.16});starQ(PSV.gd,x,y-20,260*K,.02,.24,{s0:70*K,ease:6,ang:rnd(0,TAU),a:.8,fout:.16});kS('flare_01',PSV.col,x,y-30,460*K,0,.7,{s0:150*K,a:.45,fout:.5});
  for(let i=0;i<12;i++){const an=i/12*TAU+rnd(-.15,.15),v=rnd(300,440)*K;starQ(i%2?PSV.mid:PSV.gd,x,y-14,rnd(50,70)*K,rnd(0,.05),rnd(.45,.6),{vx:Math.cos(an)*v,vy:Math.sin(an)*v*.55,s0:16*K,fout:.25})}kS('scorch_02','#14162a',x,y+8,280*K,0,2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:1});fuShake(1);hitStopFx(100)});fdHit(x,y,180*K,E,30*P,PSV.col)};

// 페일 소나타(3차, 2026-12-12, 사용자: 소나타 전부 다시 + 참고 그림 찾아서 빗대어 만들 것)
// 참고 A: 아트스테이션 'Stylized Energy Beam | UE4 VFX' — 끊어진 뜨거운 빛 덩이 + 둘레를 감싼 각진 검은 조각, 쏘는 자리에서 검은 조각이 부채꼴로 찢겨 튐, 바닥에 보랏빛
// 참고 B: 'Cosmic Purple Energy Beam Blast' — 가는 흰빛 심, 끝에서 실 같은 빛 가닥이 휘몰아치며 터짐
// 직접 그린 그림(tools/skillfx/rough/gen_sonata.py): psbeam(_g) 빛 줄기, psbul(_g) 진혼탄, psflk0~3 검은 조각, psfil 빛 가닥 폭발. 스킬 시스템(일직선, 길이, 폭, 피해, 감속, 타이밍)은 그대로
const psAng=a=>Math.atan2(Math.sin(a)*.85,Math.cos(a));
// 검은 조각이 튐: (x,y)에서 방향 an 둘레 부채꼴로 sp 만큼 퍼짐
const psFlk=(x,y,n,an,sp,v,S,dl,dur=.45)=>{for(let i=0;i<n;i++){const t=an+rnd(-sp,sp),vv=v*rnd(.5,1.1),sz=S*rnd(.6,1.2);kImg('psflk'+(i%4),x,y,sz,sz,dl,dur*rnd(.8,1.1),{ang:t,spin:rnd(-9,9),vx:Math.cos(t)*vv,vy:Math.sin(t)*vv*.85,drag:2.5,s0:.4,gt:.08,fout:.22})}};
// 빛 가닥 폭발(참고 B): 방향 aa로 퍼지는 덩어리
const psFil=(x,y,S,aa,dl,dur)=>kImg('psfil',x,y,S,S,dl,dur,{anc:.5,ang:aa,blend:'lighter',s0:.25,gt:.12,ease:5,fin:.02,fout:dur*.6,spin:.6});
// 모음: 둘레의 검은 조각이 손끝으로 빨려 들며 보랏빛이 맺힘
const psCharge=(mx,my,K,dl,D,S=1)=>{for(let i=0;i<10;i++){const an=i/10*TAU+rnd(-.2,.2),r=rnd(110,150)*K*S,du=D-i*.02;kImg('psflk'+(i%4),mx+Math.cos(an)*r,my+Math.sin(an)*r*.8,rnd(26,40)*K*S,rnd(26,40)*K*S,dl+i*.02,du,{ang:an,spin:6,vx:-Math.cos(an)*r/du,vy:-Math.sin(an)*r*.8/du,fin:.08,fout:.05})}
 kS('flare_01',PPS.vi,mx,my,200*K*S,dl,D,{s0:30*K,a:.55,fin:.3,fout:.02});kS('flare_01','#ffffff',mx,my,60*K*S,dl+D*.5,D*.5,{s0:10*K,a:.8,fin:.2,fout:.02})};
// 진혼탄: 쏘는 자리에서 검은 조각이 부채꼴로 찢겨 튀고, 빛 덩이 심 + 검은 조각 꼬리의 탄이 일직선으로 날아감, 지나간 자리에 검은 조각이 흩날림
const psBul=(x0,y0,a,L,K,dl,T,S=1)=>{const ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),vx=ca*L/T,vy=sa*L/T*.85,w=220*K*S,h=62*K*S;
 at(dl,()=>{kS('flare_01','#ffffff',x0,y0,120*K*S,0,.1,{a:1,fout:.07});kS('flare_01',PPS.vi,x0,y0,200*K*S,0,.3,{a:.5,fout:.25})});psFlk(x0,y0,8,a+Math.PI,1.1,360*K,34*K*S,dl);psFil(x0,y0,120*K*S,aa,dl,.25);
 kImg('psbul',x0,y0,w,h,dl,T+.04,{anc:.5,ang:aa,vx,vy,s0:.6,gt:.06,fin:.02,fout:.04});kImg('psbul_g',x0,y0,w,h,dl,T+.04,{anc:.5,ang:aa,vx,vy,blend:'lighter',s0:.6,gt:.06,fin:.02,fout:.04});
 for(let k=1;k<=6;k++){const u=k/7,px=x0+ca*L*u,py=y0+sa*L*u*.85,d=dl+T*u;psFlk(px,py,2,a+Math.PI,.8,90*K,24*K*S,d,.55)}};
// 맞은 적: 빛 가닥이 터지고 검은 조각이 튀며 느려짐
const psHit=(e,dl,dmg,K,S=1)=>{at(dl,()=>{if(!e||e.hp<=0)return;kS('flare_01','#ffffff',e.x,e.y-12,90*K*S,0,.1,{a:.9,fout:.07});psFil(e.x,e.y-12,130*K*S,rnd(0,TAU),0,.35);psFlk(e.x,e.y-12,4,rnd(0,TAU),Math.PI,240*K,28*K*S,0);
 kS('flare_01',PPS.vi,e.x,e.y-12,110*K,0,.6,{a:.4,fin:.05,fout:.4,follow:e});try{applySlow(e,2)}catch(_){}});fdHit1(e,dl,dmg,PPS.col)};
// 끝 폭발: 큰 빛 가닥 폭발 + 검은 조각이 사방으로 + 바닥 보랏빛
const psEnd=(ex,ey,K,S,dl,dmg,aa=0)=>{at(dl,()=>{kS('flare_01','#ffffff',ex,ey,180*K*S,0,.12,{a:1,fout:.08});kS('flare_01',PPS.vi,ex,ey+10,320*K*S,0,.8,{ground:1,sy:.4,a:.5,fin:.03,fout:.6});fdHit(ex,ey,120*K,0,dmg,PPS.col);fdSlow(ex,ey,130*K,0,2);hitStopFx(90);fuShake(1)});
 psFil(ex,ey,320*K*S,aa,dl,.6);psFil(ex,ey,220*K*S,aa+2,dl+.05,.5);psFlk(ex,ey,12,rnd(0,TAU),Math.PI,420*K,40*K*S,dl,.6)};
// 줄 위 적이 차례로 드러남(보랏빛 빛무리)
const psMark=(mx,my,a,L,K,dl,T)=>{onLine(mx,my,a,L,46*K).forEach(e=>{const u=Math.min(1,Math.hypot(e.x-mx,e.y-my)/L);at(dl+T*u,()=>{if(!e||e.hp<=0)return;kS('flare_01',PPS.vi,e.x,e.y-12,110*K,0,.6,{a:.45,fin:.05,fout:.4,follow:e})})})};

// 페일 1: 진혼의 탄 — 둘레 검은 조각이 손끝으로 빨려 들며 줄 위 적들이 보랏빛으로 드러남 → 검은 조각이 부채꼴로 찢겨 튀며 진혼탄 한 발이 일직선으로 꿰뚫음(맞은 적마다 빛 가닥이 터지고 느려짐) → 끝에서 빛 가닥이 크게 휘몰아치며 터짐
FD.ps1=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=360*K,mx=p.x,my=p.y-18,B=.5,T=.16;psCharge(mx,my,K,0,B);psMark(mx,my,a,L,K,.05,.4);
 at(B,()=>fuShake(1));psBul(mx,my,a,L,K,B,T,1.3);onLine(mx,my,a,L,46*K).forEach(e=>{const u=Math.min(1,Math.hypot(e.x-mx,e.y-my)/L);psHit(e,B+T*u,34*P,K)});
 psEnd(mx+Math.cos(a)*L,my+Math.sin(a)*L*.85,K,1,B+T,22*P,psAng(a))};

// 페일 2: 마지막 선율 — 검은 조각이 빨려 듦 → 진혼탄 세 발이 박자 맞춰 연달아 꿰뚫음(갈수록 굵어지고 튀는 조각도 많아짐) → 세 번째 탄 끝에서 크게 터짐
FD.ps2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=380*K,W2=66*K,mx=p.x,my=p.y-18,B=.45,T=.14,ex=mx+Math.cos(a)*L,ey=my+Math.sin(a)*L*.85;psCharge(mx,my,K,0,B,1.1);psMark(mx,my,a,L,K,.05,.38);
 for(let k=0;k<3;k++){const d=B+k*.2,S=1.2+k*.35;at(d,()=>{fuShake(1);if(k===2)hitStopFx(70)});psBul(mx,my,a,L,K,d,T,S);onLine(mx,my,a,L,W2).forEach(e=>{const u=Math.min(1,Math.hypot(e.x-mx,e.y-my)/L);psHit(e,d+T*u,(k<2?14:22)*P,K,1+k*.2)});
  if(k<2){psFil(ex,ey,(170+k*40)*K,psAng(a),d+T,.35);psFlk(ex,ey,5,a,1.2,300*K,32*K,d+T);at(d+T,()=>fdHit(ex,ey,90*K,0,8*P,PPS.col))}}
 psEnd(ex,ey,K,1.35,B+.4+T,20*P,psAng(a))};

// 페일 3: 백야 관통(참고 A 그대로의 줄기) — 둘레 검은 조각이 손끝으로 크게 빨려 듦 → 빛 줄기가 일직선으로 0.6초 뿜어짐(끊어진 빛 덩이 심 + 둘레를 감싼 검은 조각이 일렁이고, 쏘는 자리에선 검은 조각이 계속 부채꼴로 찢겨 튀고, 줄기 끝에서 빛 가닥이 휘몰아침, 줄 위 적 계속 감속)
// → 줄기가 끊기며 줄을 따라 빛 가닥 폭발이 차례로 일어나고 끝에서 크게 터짐
FD.ps3=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=360*K,mx=p.x,my=p.y-18,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),B=.5,D=.6;psCharge(mx,my,K,0,B,1.3);
 const cx=mx+ca*L*.5,cy=my+sa*L*.5*.85,ex=mx+ca*L,ey=my+sa*L*.85;
 for(let j=0;j<3;j++){const h=(j?110:95)*K;kImg('psbeam_g',cx,cy,L*1.06,h,B+j*.1,D-j*.1+.05,{anc:.5,ang:aa,kx:j%2?-1:1,blend:'lighter',s0:.2,gt:.06,ease:4,a:j?.55:.95,fin:.02,fout:.1});kImg('psbeam',cx,cy,L*1.06,h,B+j*.1,D-j*.1+.05,{anc:.5,ang:aa+(j-1)*.01,kx:j%2?-1:1,s0:.2,gt:.06,ease:4,a:j?.7:.95,fin:.02,fout:.1})}
 kS('flare_01',PPS.vi,cx,cy+16*K,L*1.1,B,D,{ang:aa,sy:.22,ground:1,a:.4,fin:.05,fout:.15});kS('flare_01','#ffffff',mx,my,130*K,B,D,{a:.85,fin:.03,fout:.1});
 for(let i=0;i<6;i++)psFlk(mx,my,3,a+Math.PI,1.2,380*K,36*K,B+i*D/6);
 for(let i=0;i<4;i++)psFil(ex,ey,(220+i*20)*K,aa+i*1.3,B+i*D/4,.35);
 for(let k=0;k<6;k++){const d=B+.05+k*.1;at(d,()=>{for(const e of onLine(mx,my,a,L,50*K)){try{applySlow(e,2)}catch(_){}psFlk(e.x,e.y-12,1,rnd(0,TAU),Math.PI,200*K,22*K,0,.3)}});for(const e of onLine(mx,my,a,L,50*K))fdHit1(e,d,8*P,PPS.col)}
 for(let k=0;k<3;k++)at(B+.1+k*.2,()=>fuShake(1));
 const n=8;for(let k=0;k<n;k++){const u=(k+1)/n,px=mx+ca*L*u,py=my+sa*L*u*.85,d=B+D+k*.05,big=k===n-1;
  if(big)psEnd(px,py,K,1.05,d,24*P,aa);else{psFil(px,py,130*K,rnd(0,TAU),d,.35);psFlk(px,py,3,rnd(0,TAU),Math.PI,240*K,26*K,d);fdHit(px,py,42*K,d,9*P,PPS.col)}}};

// 데스 사이드 등 예전 베기(kSlash)를 칼날로 그릴 때 쓰는 모양을 미리 구움(처음 쓸 때 끊김 방지)
setTimeout(()=>{for(const col of ['#e0101e','#ff2038','#ff3040','#b07aff','#d0a0ff','#ff4050','#ffb0bc'])for(const sw of [2,2.25,2.5,6])SLQ.push([0,'blade0',bladeL(col),sw,.24,1]);slPump()},1500);

// ===== 근원체 격파 연출(2026-12-11): 빨려 들며 짓눌림 → 흰 섬광과 함께 터짐(연기, 불길, 파편, 그을음) → 빛기둥이 솟고 불티가 오래 흩날림. 고리 선 없음
window.__fdBossDie=e=>{const x=e.x,y=e.y-10,R0=Math.max(40,e.r||40),S=Math.max(200,R0*3.6),C1='#ff3a5c',C2='#8a4aff',LT='#ffe0e6';
 // 1) 빨려 듦: 둘레 연기와 빛 알갱이가 몸 쪽으로 모이고 몸이 하얗게 달아오름
 for(let i=0;i<10;i++){const an=i/10*TAU+rnd(-.2,.2),r=S*rnd(.9,1.3);kS(i%2?'smoke_08':'smoke_07',i%3?'#1a0612':'#3a0a24',x+Math.cos(an)*r,y+Math.sin(an)*r*.7,S*.9,i*.02,.42,{blend:'source-over',vx:-Math.cos(an)*r*2.2,vy:-Math.sin(an)*r*1.6,ang:rnd(0,TAU),a:.6,fin:.1,fout:.12,s0:S*.5})}
 for(let i=0;i<22;i++){const an=rnd(0,TAU),r=S*rnd(.7,1.2);kS('spark_05',i%2?LT:C1,x+Math.cos(an)*r,y+Math.sin(an)*r*.7,rnd(14,22),i*.015,.3,{vx:-Math.cos(an)*r*3,vy:-Math.sin(an)*r*2.2,a:.95,fout:.05})}
 kS('flare_01',C1,x,y,S*1.2,0,.4,{s0:S*.3,a:.55,fin:.3,fout:.05});kS('flare_01','#ffffff',x,y,R0*2.2,.18,.24,{s0:R0*.6,a:.75,fin:.15,fout:.04});
 const B=.42;
 // 2) 터짐: 흰 섬광 → 진홍, 보라 빛 덩어리 → 거친 폭발과 파편, 땅 그을음
 at(B,()=>{kS('flare_01','#ffffff',x,y,S*1.6,0,.14,{s0:S*.5,a:1,fout:.1});kS('flare_01',C1,x,y,S*3.2,0,.7,{s0:S*1.2,a:.6,fin:.02,fout:.5});kS('flare_01',C2,x,y,S*2.4,.05,.8,{s0:S,a:.45,fin:.05,fout:.55});
  xImpact(x,y+10,S*1.15,C1,0,{c2:'#ffb0c0',dark:'#1a0410',r1:'#6a3a48',r2:'#2a0a14',spikes:0,stop:140,pal:PR});
  kS('scorch_03','#100208',x,y+16,S*2.4,0,3.2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.75,fin:.03,fout:1.2});kS('scorch_01','#1a040e',x,y+16,S*1.6,.04,3,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.6,fin:.03,fout:1.1});
  kEmit('flame_01',C1,x,y,14,0,{v:-640,life:.7,s:S*.5,spread:.5,a:.85});kEmit('flame_02','#2a0818',x,y-20,10,.06,{v:-380,life:1.2,s:S*.6,spread:.7,blend:'source-over',a:.6});
  for(let i=0;i<16;i++){const an=i/16*TAU+rnd(-.15,.15);kS(i%2?'smoke_08':'smoke_07',i%3?'#2a0c1c':'#4a1830',x+Math.cos(an)*R0,y+14+Math.sin(an)*R0*.5,S*rnd(.6,.9),0,1.4,{ground:1,blend:'source-over',vx:Math.cos(an)*S*2.4,vy:Math.sin(an)*S*1.1,drag:2.6,ang:rnd(0,TAU),a:.55,fin:.04,fout:.9,s0:S*.2})}
  kRocks(x,y+12,18,S*3.4,0,{c1:'#5a3a46',c2:'#160810'});kEmit('spark_05',LT,x,y,30,0,{v:S*6,life:.6,s:18,spread:Math.PI,g:500,a:.95});
  for(let i=0;i<14;i++)at(.02+i*.03,()=>{const an=rnd(0,TAU),rr=S*rnd(.1,.6);kS('bolt'+(i%3),i%2?LT:C2,x+Math.cos(an)*rr,y+Math.sin(an)*rr*.7,S*rnd(.5,.9),0,.07,{ang:rnd(0,TAU),a:1,fout:.04})});
  fuShake(1);hitStopFx(150)});
 // 3) 빛기둥과 남은 불티: 터진 자리에서 위로 흐린 빛이 솟고, 불티가 천천히 떠오름
 at(B+.08,()=>{kS('trace_01',C1,x,y-S*1.4,S*3.2,0,.9,{sx:2.2,a:.45,fin:.06,fout:.6});kS('trace_01',LT,x,y-S*1.3,S*2.8,.02,.6,{sx:.8,a:.6,fin:.05,fout:.4});
  for(let i=0;i<26;i++)kS('spark_05',i%3?C1:LT,x+rnd(-S,S),y+rnd(-S*.4,S*.4),rnd(8,14),rnd(0,1.2),rnd(1,1.8),{vx:rnd(-30,30),vy:-rnd(60,160),a:.9,fin:.1,fout:.6})});
 return true};
// 채찍이 지나간 바닥 불(2026-12-11): 예전 f9tongue(코드로 그린 불 혀) 대신 칠한 불꽃 그림 + 바닥 달아오름 + 위로 흩어지는 연기, 불티
window.__fdTongue=(x,y,h,dl)=>{at(dl,()=>{kS('circle_05','#ff6a24',x,y+6,h*1.8,0,.7,{ground:1,sy:.45,a:.3,fin:.05,fout:.45});kS('flame_01','#ff7a2a',x,y+6,h*1.5,0,.6,{anc:.9,a:.8,fin:.05,fout:.35,vy:-24,s0:h*.5});kS('flame_02','#ffc060',x+rnd(-5,5),y+4,h*1.05,.06,.45,{anc:.9,a:.6,fin:.05,fout:.3,vy:-30,s0:h*.4});
 kS('smoke_07','#2a1a14',x+rnd(-6,6),y-h*.4,h*1.3,.22,1,{blend:'source-over',vy:-46,vx:rnd(-12,12),ang:rnd(0,TAU),a:.32,fin:.12,fout:.6,s0:h*.6});for(let i=0;i<2;i++)kS('spark_05',i?'#ffe0a0':'#ff9a4a',x+rnd(-8,8),y-h*.3,rnd(8,12),.1+i*.1,rnd(.5,.8),{vy:-rnd(60,120),vx:rnd(-20,20),a:.9,fout:.3})})};
/* ===== 2026-12-12 다음 융합 3종(데빌 룰렛, 데드 시그널, 버닝 건틀릿) x 3안 =====
   참고: 데빌 룰렛 = 핀터레스트 'card magic effect'(손 둘레로 붉게 빛나는 진홍 카드, 금빛 테두리), 데드 시그널 = 빙 '글리치'(가로로 찢겨 밀린 띠, 청록·자홍 색 번짐, 화소 덩어리),
   버닝 건틀릿 = 아트스테이션 'fire punch vfx'(주먹 앞으로 굵은 불꽃 혀가 원뿔로 뻗고 불티가 앞으로 튐). 그림은 모두 직접 그림(rough/gen_next3.py) */
const PDR={dk:'#1a0206',col:'#e0102a',mid:'#ff4a3a',lt:'#ffd9a0',gd:'#ffb84a'},PDS={dk:'#020a0e',col:'#28f0e0',mg:'#ff3ad0',lt:'#e8ffff'},PBG={dk:'#1e0a02',col:'#ff7a14',mid:'#ffb040',lt:'#fff0c8'};
const fdKb=(x,y,R,d,dl)=>add({k:'kLater',dur:.05,delay:dl,fn:()=>{for(const e of live()){const dx=e.x-x,dy=e.y-y,L=Math.hypot(dx,dy);if(L>R+(e.r||0))continue;const f=d*(e.type==='boss'?.1:e.elite?.5:1)/(L||1);e.x+=dx*f;e.y+=dy*f}},t:3});
// 도는 카드: n장이 가운데를 돌며(om) 반지름 r0→r1, 세로로 서서 뒤집히듯 폭이 좁아졌다 넓어짐, 카드 뒤로 붉은 빛
R.drOrb=(c,o,q,age)=>{const T=KIMG.drcard;if(!T)return;const u=clamp(age/(o.T||o.dur),0,1),rr=o.r0+(o.r1-o.r0)*ease(u),f=clamp(age/.15,0,1)*clamp((o.dur-age)/(o.fo||.12),0,1);if(f<=.01)return;
 const cs=[];for(let i=0;i<o.n;i++){const th=o.a0+i/o.n*TAU+o.om*age+(o.acc||0)*age*age;cs.push([th,o.cx+Math.cos(th)*rr,o.cy+Math.sin(th)*rr*.45])}cs.sort((a,b)=>a[2]-b[2]);
 for(const [th,x,y] of cs){const sx=.35+.65*Math.abs(Math.cos(th*1.5+age*4)),W=o.w*sx,H=o.h;c.save();c.globalCompositeOperation='lighter';soft(c,o.gl||PDR.col,x,y,H*.65,.5*f);c.restore();
  c.save();c.globalAlpha=f;c.translate(x,y);c.rotate(Math.sin(th)*.25);c.drawImage(T,-W/2,-H/2,W,H);c.restore()}c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const drOrb=(cx,cy,n,r0,r1,w,dl,dur,o={})=>add({k:'drOrb',cx,cy,n,r0,r1,w,h:w*1.5,a0:rnd(0,TAU),om:o.om??3,dur,delay:dl||0,t:3,...o});
// 카드가 날아가 박히고 터짐(진홍 꽃잎 폭발 + 금빛 불티)
const drFly=(x0,y0,x1,y1,K,dl,T)=>{const w=26*K;kImg('drcard',x0,y0,w,w*1.5,dl,T,{vx:(x1-x0)/T,vy:(y1-y0)/T,spin:rnd(9,14)*(Math.random()<.5?1:-1),fin:.03});kS('flare_01',PDR.col,x0,y0,60*K,dl,T,{vx:(x1-x0)/T,vy:(y1-y0)/T,a:.5})};
// 카드 폭발(문어발처럼 뻗는 줄기 없이): 흰 섬광 → 진홍 폭발 질감 + 검붉은 연기 → 카드 조각이 흩어져 떨어짐 + 금빛 불티
const drBoom=(x,y,S,dl,big)=>{const yy=y-12;kS('flare_01','#ffffff',x,yy,S*.9,dl,.08,{s0:S*.4,a:.7});
 kS('scorch_03',PDR.col,x,yy,S*2.2,dl,.36,{s0:S*.6,ang:rnd(0,TAU),a:1,fout:.22});if(big){kS('scorch_01','#ff5a3a',x,yy,S*1.7,dl+.03,.34,{s0:S*.5,ang:rnd(0,TAU),a:.8,fout:.2});kS('flame_02','#d0101e',x,yy,S*1.9,dl+.02,.4,{s0:S*.7,ang:rnd(0,TAU),spin:2.2,a:.8,fout:.25})}else kS('flame_02','#d0101e',x,yy,S*1.6,dl+.02,.32,{s0:S*.7,ang:rnd(0,TAU),spin:2.2,a:.7,fout:.2});
 kS('smoke_08','#3a020a',x,yy,S*(big?1.6:1.2),dl+.02,big?.6:.45,{blend:'source-over',ang:rnd(0,TAU),spin:.8,s0:S*.6,a:.6,fin:.05,fout:.35});if(big)kS('flare_01',PDR.col,x,yy,S*2.2,dl,.3,{s0:S,a:.4,fout:.22});
 for(let i=0;i<(big?4:2);i++){const an=rnd(-Math.PI,0),v=rnd(.8,1.6)*S*2.2,w=S*rnd(.12,.16);kImg('drcard',x,yy,w,w*1.5,dl+.02,.55,{vx:Math.cos(an)*v,vy:Math.sin(an)*v,g:900,spin:rnd(-12,12),a:.9,fout:.25})}
 kSpray(x,yy,big?14:7,-Math.PI/2,Math.PI,S*4.5,PDR.gd,dl,{life:.4,L:14,g:420});if(big)kS('scorch_02','#120206',x,y+4,S*2,dl,1.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:.9})};
const drNear=(x,y,R,n)=>live().filter(e=>Math.hypot(e.x-x,e.y-y)<R+(e.r||0)).sort(()=>Math.random()-.5).slice(0,n);

// 룰렛 1: 카드 원무 — 요원 둘레로 진홍 카드 8장이 돌며 넓게 퍼짐 → 둘레 적에게 한 장씩 날아가 박혀 터짐(추가 폭발) → 요원 자리에서 크게 터짐(주변 광역)
FD.dr1=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y-14,R=170*K,B=.7;drOrb(x,y,8,30*K,R*.55,30*K,0,B,{T:.55,om:4.5,fo:.05});kS('flare_01',PDR.col,x,y,R*1.2,0,B,{sy:.5,ground:1,a:.25,fin:.3,fout:.2});
 const es=drNear(x,y,R*1.15,8);es.forEach((e,i)=>{const a=i/8*TAU,sx=x+Math.cos(a)*R*.55,sy=y+Math.sin(a)*R*.25,d=B+i*.03;drFly(sx,sy,e.x,e.y-12,K,d,.16);drBoom(e.x,e.y,46*K,d+.16,0);fdHit(e.x,e.y,60*K,d+.16,8*P,PDR.col)});
 const E=B+.55;drBoom(x,y+14,110*K,E,1);fdHit(x,y+14,R,E,16*P,PDR.col);at(E,()=>{fuShake(1);hitStopFx(60)})};
// 룰렛 2(더 크게): 룰렛 회전 — 바닥이 진홍으로 달아오르고 카드 두 겹(안쪽 10장, 바깥 8장 반대로)이 점점 빨라지며 돌고, 금빛 불티가 나선으로 빨려 듦
// → 카드가 가운데로 빨려 들어 큰 진홍 폭발(주변 광역) + 둘레로 연기 뭉텅이가 밀려남 → 카드 6장이 튀어 나가 둘레 적 위에서 터짐(추가 폭발)
// → 하늘에서 카드 8장이 한 장씩 떨어져 둘레 땅에 박히며 터지고 → 마지막으로 가운데가 한 번 더 크게 터짐
FD.dr2=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y-14,R=170*K,B=.95;
 kS('flare_01',PDR.col,x,y+14,R*1.7,0,B+.2,{sy:.45,ground:1,a:.32,fin:.5,fout:.15});
 drOrb(x,y,10,R*.7,R*.12,28*K,0,B,{T:B,om:2,acc:9,fo:.08});drOrb(x,y-6*K,6,R*.98,R*.2,24*K,.05,B-.05,{T:B-.05,om:-1.6,acc:-7,fo:.08,gl:'#ff6a40'});
 for(let i=0;i<4;i++){const a=i/4*TAU;kSpray(x+Math.cos(a)*R*.9,y+Math.sin(a)*R*.4,6,a+Math.PI+.6,.25,R*1.6,PDR.gd,.15+i*.1,{life:.45,L:14,stag:.2})}
 kS('flare_01',PDR.lt,x,y,100*K,B-.35,.35,{s0:20*K,a:.7,fin:.3});
 {const w=70*K;kImg('drcard',x,y-120*K,w,w*1.5,0,B-.05,{s0:.2,gt:.3,ease:4,fin:.1,fout:.12,vy:-10,sway:.25,sw:9,ph:0});kS('flare_01',PDR.col,x,y-120*K,w*2.4,0,B-.05,{a:.45,fin:.2,fout:.12});kImg('drcard',x,y-120*K,w,w*1.5,B-.05,.2,{s0:1,gt:.2,vy:120*K/.2,a:.9,fout:.1})}
 drBoom(x,y+14,150*K,B,1);fdHit(x,y+14,R,B,16*P,PDR.col);at(B,()=>{fuShake(1);hitStopFx(70)});
 for(let i=0;i<8;i++){const a=i/8*TAU+.2,v=R*2.2,w=20*K;kImg('drcard',x,y,w,w*1.5,B+.02,.45,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-60,g:300,spin:rnd(10,16)*(i%2?1:-1),fout:.2})}
 for(let i=0;i<6;i++){const a=i/6*TAU;kS('smoke_08','#2a0208',x+Math.cos(a)*30*K,y+14+Math.sin(a)*14*K,75*K,B+.02,.7,{blend:'source-over',vx:Math.cos(a)*R*1.3,vy:Math.sin(a)*R*.55,ang:rnd(0,TAU),spin:1,s0:40*K,a:.55,fin:.05,fout:.5})}
 drNear(x,y,R*1.3,6).forEach((e,i)=>{const d=B+.08+i*.06;drFly(x,y,e.x,e.y-12,K,d,.16);drBoom(e.x,e.y,50*K,d+.16,0);fdHit(e.x,e.y,60*K,d+.16,8*P,PDR.col)});
 const C=B+.55;for(let i=0;i<6;i++){const a=i/6*TAU+rnd(-.2,.2),r=R*rnd(.4,.85),tx=x+Math.cos(a)*r,ty=y+14+Math.sin(a)*r*.45,d=C+i*.07,w=30*K;kImg('drcard',tx,ty-260*K,w,w*1.5,d-.18,.18,{vy:260*K/.18,spin:rnd(-8,8),fin:.03});kS('flare_01',PDR.col,tx,ty-130*K,70*K,d-.18,.18,{vy:260*K/.18,sy:2,a:.5});drBoom(tx,ty,58*K,d,0);fdHit(tx,ty,60*K,d,6*P,PDR.col)}
 const E=C+.7;{const w=90*K;kImg('drcard',x,y+14-300*K,w,w*1.5,E-.22,.22,{vy:300*K/.22,fin:.04,a:.95});kS('flare_01',PDR.col,x,y+14-150*K,w*1.6,E-.22,.22,{vy:300*K/.22,sy:2.2,a:.45});for(let i=0;i<10;i++){const a=rnd(-Math.PI,0),v=rnd(.6,1.4)*R*2,ww=w*rnd(.18,.28);kImg('drcard',x+rnd(-20,20)*K,y,ww,ww*1.5,E+.01,.5,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,spin:rnd(-14,14),fout:.22})}}
 drBoom(x,y+14,130*K,E,1);fdHit(x,y+14,R,E,12*P,PDR.col);at(E,()=>{fuShake(1);hitStopFx(60)})};
// 룰렛 3: 데빌 딜 — 요원 머리 위로 카드 6장이 부채꼴로 펼쳐져 떠오름(붉은 빛) → 한 장씩 위에서 둘레 적에게 내리꽂혀 터짐(추가 폭발) → 마지막에 둘레 땅 전체가 진홍으로 터짐(주변 광역)
FD.dr3=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y-14,R=170*K,B=.55,w=32*K;const es=drNear(x,y,R*1.2,6);
 for(let i=0;i<6;i++){const a=(i/5-.5)*1.6,cx=x+Math.sin(a)*70*K,cy=y-70*K-Math.cos(a)*40*K,d=B+i*.09;kImg('drcard',cx,cy,w,w*1.5,i*.04,d-i*.04+.02,{ang:a*.6,s0:.2,gt:.2,ease:4,fin:.08,vy:-12});kS('flare_01',PDR.col,cx,cy,w*2.6,i*.04,d-i*.04,{a:.45,fin:.1});
  const e=es[i];if(e){drFly(cx,cy,e.x,e.y-12,K,d,.12);drBoom(e.x,e.y,48*K,d+.12,0);fdHit(e.x,e.y,60*K,d+.12,8*P,PDR.col)}}
 const E=B+.75;for(let i=0;i<6;i++){const a=i/6*TAU+rnd(-.2,.2),r=R*rnd(.45,.75);drBoom(x+Math.cos(a)*r,y+14+Math.sin(a)*r*.45,70*K,E+i*.02,0)}drBoom(x,y+14,90*K,E,1);fdHit(x,y+14,R,E,16*P,PDR.col);at(E,()=>{fuShake(1);hitStopFx(60)})};

// ===== 데드 시그널(다시): 화면 위에 그림을 얹는 대신, 그 자리의 실제 화면을 가로로 썰어 어긋나게 밀어 신호가 깨진 것처럼 만듦(참고: 글리치 — 장면 자체가 가로로 찢겨 밀리고 청록·자홍으로 갈라짐)
// 가장자리는 둥글게 흐려져 딱딱한 경계가 없음. 지지직 잡음 알갱이를 얹고, 세게 깨질 때는 청록·자홍 복사본이 좌우로 갈라짐
const DSC={};const dsCv=(k,w,h)=>{let o=DSC[k];if(!o){const c=document.createElement('canvas');o=DSC[k]={c,g:c.getContext('2d')}}if(o.c.width<w||o.c.height<h){o.c.width=Math.max(w,o.c.width);o.c.height=Math.max(h,o.c.height)}return o};
let DSN=null,DSNP=null;const dsNoise=()=>{if(DSN)return DSN;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),im=g.createImageData(96,96);for(let i=0;i<im.data.length;i+=4){const v=Math.random()<.5?0:255*Math.random();im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0);return DSN=c};
R.dsTear=(c,o,q,age)=>{const cv=c.canvas,m=c.getTransform(),u=age/o.dur,env=age<o.pk?Math.pow(age/o.pk,o.ge||2):Math.max(0,1-(age-o.pk)/(o.dur-o.pk)),amp=(o.a0+(o.amp-o.a0)*env),sc=Math.hypot(m.a,m.b);if(amp<.5&&!o.dark)return;
 const sx=m.a*o.x+m.c*o.y+m.e,sy=m.b*o.x+m.d*o.y+m.f,rr=o.ring?o.r0+(o.r1-o.r0)*Math.pow(u,.7):o.R,rx=(rr+(o.ring?o.rw:0))*sc,ry=rx*(o.sq||.55),A=amp*sc;
 const x0=Math.max(0,Math.floor(sx-rx-A)),y0=Math.max(0,Math.floor(sy-ry)),w=Math.min(cv.width,Math.ceil(sx+rx+A))-x0,h=Math.min(cv.height,Math.ceil(sy+ry))-y0;if(w<8||h<8)return;
 const S=dsCv('s',w,h),T=dsCv('t',w,h);S.g.globalCompositeOperation='copy';S.g.globalAlpha=1;S.g.drawImage(cv,x0,y0,w,h,0,0,w,h);
 const g=T.g;g.globalCompositeOperation='copy';g.globalAlpha=1;g.drawImage(S.c,0,0,w,h,0,0,w,h);g.globalCompositeOperation='source-over';
 if(o.dark){g.globalAlpha=Math.min(1,o.dark*(age<o.pk?age/o.pk:Math.max(0,1-(age-o.pk)/.25)));g.fillStyle='#010306';g.fillRect(0,0,w,h);g.globalAlpha=1}
 let sd=Math.floor(age/.045)*7.13+o.sd;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280};let yy=0;
 while(yy<h){const sh=Math.max(4,(5+r()*(r()<.25?30:12))*sc)|0,big=r()<.4,off=(r()-.5)*2*A*(big?1:.2);g.drawImage(S.c,0,yy,w,sh,off,yy,w,sh);
  yy+=sh}
 g.globalCompositeOperation='lighter';g.globalAlpha=(.02+.05*env)*(o.nz??1)*(o.ring?.4:1);if(!DSNP)DSNP=g.createPattern(dsNoise(),'repeat');g.save();g.translate(-(r()*96|0),-(r()*96|0));g.fillStyle=DSNP;g.fillRect(0,0,w+96,h+96);g.restore();
 // 둥근 가장자리를 흐리게(고리면 안팎 모두)
 g.globalCompositeOperation='destination-in';g.globalAlpha=1;const cx=sx-x0,cy=sy-y0;g.save();g.translate(cx,cy);g.scale(1,(o.sq||.55));const R1=rx,gr=g.createRadialGradient(0,0,0,0,0,R1);
 if(o.ring){const a=Math.max(0,(rr*sc-o.rw*sc)/R1),b=rr*sc/R1;gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(Math.min(.98,a),'rgba(0,0,0,0)');gr.addColorStop(Math.min(.99,b),'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)')}
 else{gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.62,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)')}g.fillStyle=gr;g.fillRect(-R1,-R1/(o.sq||.55),R1*2,R1*2/(o.sq||.55));g.restore();
 c.save();c.setTransform(1,0,0,1,0,0);const f=Math.min(1,age/.04);
 // 청록·자홍 갈라짐: 찢긴 장면을 청록 판, 자홍 판으로 물들여 좌우로 어긋나게 더함(평평한 색 막대 없음)
 if(env>.2&&o.split!==0&&!o.ring){const k=(5+18*env)*sc;for(const [nm,col,dx,al] of [['cy','#00ffe8',-k,.75],['mg','#ff10d0',k,.6]]){const Q=dsCv(nm,w,h);Q.g.globalCompositeOperation='copy';Q.g.globalAlpha=1;Q.g.drawImage(T.c,0,0,w,h,0,0,w,h);Q.g.globalCompositeOperation='multiply';Q.g.fillStyle=col;Q.g.fillRect(0,0,w,h);Q.g.globalCompositeOperation='destination-in';Q.g.save();Q.g.translate(sx-x0,sy-y0);Q.g.scale(1,(o.sq||.55));const g2=Q.g.createRadialGradient(0,0,0,0,0,rx);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.35,'rgba(0,0,0,.8)');g2.addColorStop(.7,'rgba(0,0,0,0)');Q.g.fillStyle=g2;Q.g.fillRect(-rx,-rx/(o.sq||.55),rx*2,rx*2/(o.sq||.55));Q.g.restore();
  c.globalCompositeOperation='lighter';c.globalAlpha=al*env*f;c.drawImage(Q.c,0,0,w,h,x0+dx,y0+(r()-.5)*4*sc,w,h)}}
 c.globalCompositeOperation='source-over';c.globalAlpha=f;c.drawImage(T.c,0,0,w,h,x0,y0,w,h);
 c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
// 신호 덩어리: 청록·자홍 빛 연기 덩어리를 따로 그린 뒤 가로로 썰어 툭툭 밀고(글리치), 청록·자홍 판이 좌우로 갈라짐 — 화면 위에 '깨진 신호'가 덩어리로 보임(평평한 막대·선 없음)
R.dsBody=(c,o,q,age)=>{const u=age/o.dur,env=age<o.pk?Math.pow(age/o.pk,o.ge||1.5):Math.max(0,1-(age-o.pk)/(o.dur-o.pk));if(env<=.01)return;const Q=.5,RR=o.R*Q;
 const S=Math.ceil(RR*2.2),Bc=dsCv('b'+(o.lay||0),S,S),Tc=dsCv('bt'+(o.lay||0),S,S),b=Bc.g,h=S/2,gr=(o.g0??.5)+(1-(o.g0??.5))*Math.min(1,age/Math.max(.01,o.pk));
 b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='copy';b.globalAlpha=0;b.fillRect(0,0,S,S);b.globalCompositeOperation='lighter';
 const sm1=kTint('smoke_08',o.c1||PDS.col),sm2=kTint('smoke_07',o.c2||PDS.mg),fl=kTint('flare_01','#d8fffa');const D=RR*2*gr;
 if(sm1){b.save();b.translate(h,h);b.rotate(o.sd+age*1.4);b.globalAlpha=.9;b.drawImage(sm1,-D/2,-D/2,D,D);b.rotate(2.1);b.globalAlpha=.6;b.drawImage(sm1,-D*.4,-D*.4,D*.8,D*.8);b.restore()}
 if(sm2){b.save();b.translate(h+RR*.12,h+RR*.05);b.rotate(-o.sd-age*1.1);b.globalAlpha=.55;b.drawImage(sm2,-D*.35,-D*.35,D*.7,D*.7);b.restore()}
 if(fl){b.globalAlpha=.8*(o.core??1);b.drawImage(fl,h-D*.22,h-D*.22,D*.44,D*.44)}
 const t=Tc.g;t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='copy';t.globalAlpha=0;t.fillRect(0,0,S,S);t.globalCompositeOperation='source-over';t.globalAlpha=1;
 let sd=Math.floor(age/.05)*5.37+o.sd*100;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280};let yy=0;const A=o.amp*env*Q;
 while(yy<S){const sh=Math.max(3,3+r()*(r()<.3?RR*.18:RR*.06))|0,off=(r()-.5)*2*A*(r()<.45?1:.15);t.drawImage(Bc.c,0,yy,S,sh,off,yy,S,sh);yy+=sh}
 t.globalCompositeOperation='destination-in';{const gm=t.createRadialGradient(h,h,0,h,h,h);gm.addColorStop(0,'rgba(0,0,0,1)');gm.addColorStop(.6,'rgba(0,0,0,1)');gm.addColorStop(1,'rgba(0,0,0,0)');t.fillStyle=gm;t.fillRect(0,0,S,S)}t.globalCompositeOperation='source-over';
 const SW=S/Q,WW=SW*(o.sx||1),ox=o.x+(o.vx||0)*age,oy=o.y+(o.vy||0)*age,x=ox-WW/2,y=oy-SW/2*(o.sq||.7),Hh=SW*(o.sq||.7),k=(RR*.06+A*.18)/Q;c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha=Math.min(1,env*1.4)*(o.a??1);c.drawImage(Tc.c,0,0,S,S,x,y,WW,Hh);
 c.globalAlpha=.35*env*(o.a??1);c.drawImage(Tc.c,0,0,S,S,x-k,y,WW,Hh);c.drawImage(Tc.c,0,0,S,S,x+k,y+2,WW,Hh);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const dsBody=(x,y,R,dl,dur,o={})=>add({k:'dsBody',x,y,R,dur,delay:dl||0,t:3,pk:o.pk??dur*.4,amp:o.amp??R*.3,sd:rnd(0,6),...o});
const dsGlow=(x,y,R,dl,dur,o={})=>{kS('flare_01','#bffff8',x,y,R*.7,dl,dur,{a:(o.a??.55)*.8,s0:R*(o.s0??.6)*.5,fin:o.fin??.1,fout:o.fout??.2});kS('flare_01',PDS.col,x,y,R*1.8,dl,dur,{a:Math.min(1,(o.a??.55)*1.3),s0:R*(o.s0??.6),fin:o.fin??.1,fout:o.fout??.2});kS('flare_01',PDS.mg,x+R*.25,y+R*.05,R*1.1,dl,dur,{a:(o.a??.55)*.6,s0:R*(o.s0??.6),fin:o.fin??.1,fout:o.fout??.2});kS('smoke_08','#0a3a40',x,y,R*1.5,dl,dur,{a:.5,spin:1.2,ang:rnd(0,TAU),fin:o.fin??.1,fout:o.fout??.2})};
const dsTear=(x,y,R,dl,dur,o={})=>add({k:'dsTear',x,y,R,dur,delay:dl||0,t:3,a0:o.a0??0,amp:o.amp??20,pk:o.pk??dur*.5,sd:rnd(0,999),...o});
// 신호 끊김 타격(적마다): 그 자리가 작게 찢겨 밀리고 청록 빛, 지지직 불티
const dsHit=(e,K,dl)=>{dsBody(e.x,e.y-14,34*K,dl,.28,{pk:.04,ge:1,amp:30*K,g0:.6,a:.8,lay:5+((Math.random()*4)|0)});kS('flare_01',PDS.col,e.x,e.y-14,70*K,dl,.18,{a:.45,fout:.12});kSpray(e.x,e.y-14,6,0,Math.PI,200*K,Math.random()<.5?PDS.col:PDS.mg,dl,{life:.22,L:10})};
const dsFrag=(x,y,n,R,dl,K)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=R*rnd(1.2,2.2);dsBody(x,y,rnd(16,26)*K,dl,.45,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5,pk:.05,ge:1,amp:22*K,g0:.8,a:.85,lay:10+(i%4)})}};
// 시그널 1: 신호 낙하 — 표적 위 하늘에서 세로로 긴 깨진 신호 덩어리가 지직거리며 내려꽂힘(내려오는 동안 계속 가로로 찢김) → 닿는 순간 옆으로 크게 찢겨 퍼지며 사방으로 밀어냄(범위 피해, 넉백)
FD.ds1=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y-10,R=160*K,B=.5,H=300*K;
 for(let i=0;i<3;i++)dsBody(x+rnd(-30,30)*K,y+rnd(-12,12)*K,30*K,i*.12,.12,{pk:.03,ge:1,amp:30*K,g0:.8,a:.7,lay:14+i});
 dsBody(x,y-H,70*K,0,B+.1,{sx:.5,sq:2.6,vy:H/B,pk:.15,ge:1,amp:40*K,g0:.4,a:.9,lay:1,core:1.3});kSpray(x,y-H*.5,10,Math.PI/2,.15,H*2,PDS.col,.1,{life:.3,L:20,stag:.3});
 dsBody(x,y,R*1.05,B-.03,.58,{pk:.06,ge:.5,amp:R*.6,g0:.6,sq:.55,lay:2});kS('flare_01','#ffffff',x,y,R*.5,B,.08,{a:.6});kSpray(x,y,16,0,Math.PI,R*3,PDS.col,B,{life:.3,L:16});kSpray(x,y,8,0,Math.PI,R*3,PDS.mg,B,{life:.3,L:16});
 fdHit(x,y+10,R,B,16*P,PDS.col);fdKb(x,y+10,R,110*K,B);at(B,()=>{fuShake(1);hitStopFx(60)});live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,8).forEach((e,i)=>dsHit(e,K,B+.15+i*.03));dsFrag(x,y,6,R,B+.04,K)};
// 시그널 2: 재밍 타워 — 표적 자리에 세로로 선 깨진 신호 기둥이 솟아 0.3초마다 지직 하고 신호를 터뜨림(4번, 둘레 적 감속 + 작은 피해)
// → 둘레 적마다 작은 깨진 신호가 달라붙어 묶임(그리드락) → 기둥이 옆으로 크게 찢겨 사라지며 약하게 밀어냄(범위 피해, 넉백)
FD.ds2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,D=1.3,cy=y-70*K;
 dsBody(x,cy,60*K,0,D+.05,{sx:.45,sq:3,pk:.25,ge:1,amp:22*K,g0:.3,a:.9,lay:1,core:1.4});kS('flare_01',PDS.col,x,y+4,90*K,0,D,{sy:.4,ground:1,a:.35,fin:.25,fout:.15});
 for(let k=0;k<4;k++){const d=.3+k*.25;dsBody(x,cy-20*K+k*12*K,46*K,d,.22,{sx:1.8,sq:.45,pk:.03,ge:1,amp:70*K,g0:.7,lay:2+k%2});kSpray(x,cy,8,0,Math.PI,R*2.4,k%2?PDS.mg:PDS.col,d,{life:.28,L:12});dsFrag(x,cy,2,R*.6,d,K);
  at(d,()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R)try{applySlow(e,1.5)}catch(_){}});fdHit(x,y,R,d,3*P,PDS.col)}
 live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,6).forEach((e,i)=>{dsBody(e.x,e.y-16,26*K,.5+i*.05,D-.45-i*.05,{pk:.1,ge:1,amp:14*K,g0:.6,a:.75,lay:5+(i%3)})});
 dsBody(x,cy,90*K,D,.4,{sx:1.6,sq:1.4,pk:.04,ge:1,amp:110*K,g0:.8,lay:8});dsFrag(x,cy,6,R,D,K);kSpray(x,y-20*K,14,0,Math.PI,R*3,PDS.col,D,{life:.3,L:14});
 fdHit(x,y,R,D,12*P,PDS.col);fdKb(x,y,R,40*K,D);at(D,()=>{fuShake(1);hitStopFx(50)})};
// 시그널 3: 스캔 스윕 — 표적 왼쪽에 세로로 선 깨진 신호 벽이 나타나 오른쪽으로 훑고 지나가며 닿는 적을 같이 밀고 감(넉백) → 끝에서 벽이 옆으로 찢겨 흩어짐
// → 반대로 한 번 더 빠르게 훑고 돌아옴(범위 피해 두 번)
FD.ds3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y-20,R=160*K,T=.45;
 for(let k=0;k<2;k++){const dir=k?-1:1,d0=k?T+.25:0,T2=k?T*.7:T,xs=x-dir*R,xe=x+dir*R;
  dsBody(xs,y,90*K,d0,T2+.12,{sx:.42,sq:2.2,vx:(xe-xs)/T2,pk:.1,ge:1,amp:46*K,g0:.5,a:.95,lay:1+k,core:1.2});kSpray(xs,y+40*K,14,dir>0?0:Math.PI,.4,R*2,PDS.col,d0,{life:.35,L:16,stag:T2*.8});
  for(let i=0;i<5;i++){const u=(i+.5)/5,d=d0+T2*u,px=xs+(xe-xs)*u;add({k:'kLater',dur:.05,delay:d,t:3,fn:()=>{const pw=window.__sgPow||1;for(const e of live()){if(Math.abs(e.x-px)<40*K&&Math.abs(e.y-y-20*K)<R*.6){damage(e,(k?3:2.4)*P*pw,PDS.col);e.x+=dir*(k?30:40)*K*(e.type==='boss'?.1:e.elite?.5:1)}}}})}
  dsBody(xe,y+20*K,80*K,d0+T2,.35,{pk:.04,ge:1,amp:90*K,g0:.7,sq:1,lay:3+k});at(d0+T2,()=>fuShake(1))}
 const C=T*1.7+.35;for(const dir of [-1,1]){dsBody(x+dir*R,y,80*K,C,.3,{sx:.4,sq:2.2,vx:-dir*R/.3,pk:.1,ge:1,amp:40*K,g0:.5,a:.95,lay:6+(dir>0?1:0),core:1.2})}
 dsBody(x,y+10*K,R*.9,C+.3,.45,{pk:.04,ge:1,amp:R*.6,g0:.7,sq:.8,lay:9});dsFrag(x,y,8,R,C+.3,K);fdHit(x,y+20*K,R*.8,C+.3,10*P,PDS.col);fdKb(x,y+20*K,R*.8,60*K,C+.3);at(C+.3,()=>{fuShake(1);hitStopFx(50)})};
// ===== 버닝 건틀릿(다시): 코드로 그린 불 대신, 실제 유체 시뮬레이션 불꽃 묶음(48장면)을 앞으로 눕혀 주먹에서 뿜어지게 함(참고: 실제 불 사진 — 불 혀가 겹겹이 너울대며 끝이 흐려짐)
// 색은 다른 불 스킬과 다르게 '용광로' 사다리(검붉은 밑 → 주황 → 금빛 심지)
FSR.molt=[[0,[24,3,0]],[.18,[110,16,2]],[.38,[200,52,6]],[.58,[250,120,22]],[.78,[255,196,90]],[1,[255,236,190]]];setTimeout(()=>{try{fsSheet('molt')}catch(_){}},3300);
// ===== 버닝 건틀릿(3차): 오버히트의 거대 로봇 팔(게임 일러스트에서 오린 팔, 왼쪽은 왼팔)을 럼블의 땅울림과 합쳐, 달아오른 팔이 로켓처럼 앞으로 뻗어 나가며 길을 불태움
// 팔 그림은 그대로 두고(색 입힌 사본은 유리처럼 보여서 금지), 달아오름은 팔 위로 번지는 주황·붉은 빛, 어깨 끝 추진 불꽃, 지나간 자리엔 실제 불꽃(용광로 색)과 땅울림 먼지
R.bgArm=(c,o,q,age)=>{const A=typeof B5ART!=='undefined'?(o.left&&B5ART.armL?B5ART.armL:B5ART.arm):null;if(!A)return;const s=o.s,w=A.width*s,h=A.height*s,ca=Math.cos(o.a),sa=Math.sin(o.a);let x,y,heat,fly=0;
 if(age<o.tb){const u=age/o.tb,e=1-Math.pow(1-u,3);x=o.x0-ca*o.pb*e+Math.sin(age*60)*u*2;y=o.y0-sa*o.pb*e;heat=(o.h0??.3)+((o.h1??.6)-(o.h0??.3))*u}
 else if(age<o.tl){const u=(age-o.tb)/(o.tl-o.tb),e=u*u;x=o.x0-ca*o.pb+(o.x1-o.x0+ca*o.pb)*e;y=o.y0-sa*o.pb+(o.y1-o.y0+sa*o.pb)*e;heat=o.h1??.6;fly=1}
 else{x=o.x1;y=o.y1;heat=Math.min(1,(o.h1??.6)+(age-o.tl)*1.6)}
 const f=age>o.te?clamp(1-(age-o.te)/(o.dur-o.te),0,1):clamp(age/.12,0,1);if(f<=.01)return;const sx=x-ca*h,sy=y-sa*h;
 c.save();c.globalCompositeOperation='lighter';for(let k=0;k<4;k++)soft(c,'#ff6a14',x-ca*h*(.1+k*.27),y-sa*h*(.1+k*.27),w*.8,.14*f);
 if(age>o.tb-.18&&age<o.te){soft(c,'#ff8a20',sx,sy,w*(fly?1.4:.9),.6*f);soft(c,'#fff2c8',sx,sy,w*(fly?.6:.35),.7*f)}c.restore();
 c.save();if(fly)for(let g=3;g>=1;g--){const u=Math.max(0,(age-o.tb)/(o.tl-o.tb)-g*.12),e=u*u,gx=o.x0-ca*o.pb+(o.x1-o.x0+ca*o.pb)*e,gy=o.y0-sa*o.pb+(o.y1-o.y0+sa*o.pb)*e;c.save();c.translate(gx,gy);c.rotate(o.a-Math.PI/2);c.globalAlpha=.22/g*f;c.drawImage(A,-w/2,-h,w,h);c.restore()}
 c.translate(x,y);c.rotate(o.a-Math.PI/2);c.globalAlpha=f;c.drawImage(A,-w/2,-h,w,h);c.globalCompositeOperation='lighter';for(let k=0;k<5;k++)soft(c,'#ff3a08',0,-h*(.06+k*.2),w*.6,f*heat*heat*.55);soft(c,'#ffd080',0,-h*.05,w*.55,f*heat*heat*.55);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const bgArmFx=(o)=>add({k:'bgArm',t:3,...o});
// 지나간 자리 불길: 팔이 지나간 줄을 따라 실제 불꽃이 뒤로 눕듯 일어났다 주저앉음 + 땅울림(먼지가 바닥을 훑고 불씨 덩이가 튐)
const bgTrail=(x0,y0,x1,y1,a,K,dl,T,n)=>{for(let i=0;i<n;i++){const u=(i+.5)/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+16*K,d=dl+T*u*u;
 fsF(x,y,34*K,(70+rnd(0,30))*K,d,.75,{sh:'molt',ang:rnd(-.25,.25),s0:.3,s1:1,fin:.04,fout:.45,shr:1,gl:.35});
 if(i%2===0){kS('smoke_07','#2a1c14',x,y,90*K,d,.8,{ground:1,blend:'source-over',sy:.4,s0:30*K,a:.45,fout:.55,ease:3});kSpray(x,y-8,5,-Math.PI/2,1.2,260*K,'#ffa040',d,{life:.4,L:10,g:600})}
 kS('flare_01','#ff5a10',x,y,80*K,d,.6,{sy:.35,ground:1,a:.35,fin:.04,fout:.4})}};
// 불 폭발(크게): 흰 섬광 → 주황 폭발 질감 → 실제 불꽃 3~5줄기가 솟았다 주저앉음 → 검은 연기 기둥, 불씨, 바닥 그을음
const bgBlast=(x,y,S,dl,big)=>{const yy=y-12;kS('flare_01','#ffffff',x,yy,S*1.2,dl,.09,{s0:S*.4,a:.85});kS('scorch_03','#ff7a14',x,yy,S*2,dl,.38,{s0:S*.5,ang:rnd(0,TAU),a:.75,fout:.25});kS('flare_01','#ff5a10',x,yy,S*2.8,dl,.4,{s0:S,a:.5,fout:.3});
 const n=big?5:3;for(let i=0;i<n;i++){const an=i/(n-1)-.5;fsF(x+an*S*.6,y+4,S*(.5-Math.abs(an)*.2),S*(big?2.1:1.5)*(1-Math.abs(an)*.35),dl+Math.abs(an)*.05,.8,{sh:'molt',ang:an*.3,s0:.3,s1:1,fin:.03,fout:.4,shr:1,gl:.35})}
 kSpray(x,yy,big?22:10,-Math.PI/2,Math.PI,S*6,'#ffb040',dl,{life:.5,L:14,g:520});for(let i=0;i<(big?3:1);i++)kS('smoke_07','#120a04',x+rnd(-.3,.3)*S,yy-S*.5,S*1.6,dl+.15+i*.07,1.1,{blend:'source-over',ang:rnd(0,TAU),vy:-55,s0:S*.6,a:.6,fin:.12,fout:.7});
 kS('scorch_02','#140802',x,y+4,S*2.2,dl,1.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.65,fin:.04,fout:.9});fdEnd(()=>{fuShake(1);if(big)hitStopFx(60)},dl)};
// 건틀릿 1: 버닝 너클 — 요원 옆에 거대 로봇 오른팔이 나타나 주먹을 당기며 시뻘겋게 달아오르고 어깨 추진구에 불이 붙음
// → 로켓처럼 줄 끝까지 뻗어 나가며 지나간 길에 불길이 일어나고 땅이 울림(줄 위 적마다 불 폭발) → 끝에 박혀 크게 터짐, 팔은 하얗게 과열됐다 사라짐
FD.bg1=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=360*K,W=60*K,ca=Math.cos(a),sa=Math.sin(a),B=.45,T=.24,x0=p.x+ca*30*K-sa*18*K,y0=p.y-16+sa*20*K+ca*12*K,x1=p.x+ca*L,y1=p.y-16+sa*L*.85;
 bgArmFx({x0,y0,x1,y1,a,s:.34*K,pb:30*K,tb:B,tl:B+T,te:B+T+.45,dur:B+T+.75,h0:.2,h1:.65});kSpray(x0,y0,12,a+Math.PI,.5,220*K,'#ffb040',.1,{life:.35,L:10,stag:B*.7});
 bgTrail(x0,y0,x1,y1,a,K,B,T,7);onLine(p.x,p.y,a,L,W).forEach((e,i)=>{const u=Math.min(1,Math.hypot(e.x-p.x,e.y-p.y)/L);fdHit1(e,B+T*u*u,12*P,PBG.col);bgBlast(e.x,e.y,40*K,B+T*u*u+.02,0)});
 bgBlast(x1,y1+16*K,90*K,B+T,1);fdHit(x1,y1+16*K,95*K,B+T,10*P,PBG.col);at(B,()=>fuShake(1))};
// 건틀릿 2: 더블 개틀링 — 요원 왼쪽엔 왼팔, 오른쪽엔 오른팔이 나타나 번갈아 6번 짧게 내지름(주먹 끝마다 불 폭발과 땅울림)
// → 두 팔이 함께 끝까지 뻗어 나가며 사이로 거대한 불길이 뿜어지고 → 끝에서 크게 터짐(추가 폭발)
FD.bg2=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=360*K,W=60*K,ca=Math.cos(a),sa=Math.sin(a),B=.25,px=-sa,py=ca;
 for(let k=0;k<6;k++){const sd=k%2?1:-1,ox=px*sd*50*K,oy=py*sd*36*K,d=B+k*.13,x0=p.x+ca*24*K+ox,y0=p.y-16+sa*20*K+oy,R=(150+k*8)*K,x1=x0+ca*R,y1=y0+sa*R*.85;
  bgArmFx({x0,y0,x1,y1,a,left:sd<0?1:0,s:.26*K,pb:18*K,tb:d-.02-(k?0:.2),tl:d+.08,te:d+.14,dur:d+.24,h0:.3,h1:.6});bgBlast(x1,y1+12*K,44*K,d+.08,0);fdHit(x1,y1+12*K,60*K,d+.08,5*P,PBG.col)}
 const E=B+.95;for(const sd of [-1,1]){const x0=p.x+ca*24*K+px*sd*50*K,y0=p.y-16+sa*20*K+py*sd*36*K;bgArmFx({x0,y0,x1:x0+ca*L,y1:y0+sa*L*.85,a,left:sd<0?1:0,s:.32*K,pb:34*K,tb:E,tl:E+.2,te:E+.55,dur:E+.85,h0:.5,h1:.85})}
 bgTrail(p.x+ca*30*K,p.y-16,p.x+ca*L,p.y-16+sa*L*.85,a,K,E,.2,8);onLine(p.x,p.y,a,L,W).forEach(e=>fdHit1(e,E+.12,12*P,PBG.col));
 bgBlast(p.x+ca*L,p.y+sa*L*.85,100*K,E+.2,1);fdHit(p.x+ca*L,p.y+sa*L*.85,100*K,E+.2,10*P,PBG.col)};
// 건틀릿 3: 크로스 블레이즈 — 요원 왼쪽엔 왼팔, 오른쪽엔 오른팔이 나타나 바깥으로 벌어졌다가 둘 다 줄 끝을 향해 비스듬히 날아가 한 점에서 맞부딪힘
// (지나간 두 길에 불길과 땅울림) → 맞부딪힌 자리에서 거대한 불 폭발 → 충격이 줄을 따라 요원 쪽으로 되돌아오며 불길이 차례로 솟구침(추가 폭발)
FD.bg3=()=>{const t=fdT(),K=FK*1.25,P=FP,a=t.a,L=330*K,W=60*K,ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca,B=.5,T=.26,tx=p.x+ca*L,ty=p.y-16+sa*L*.85;
 for(const sd of [-1,1]){const x0=p.x+px*sd*90*K+ca*10*K,y0=p.y-16+py*sd*64*K,aa=Math.atan2(ty-y0,tx-x0);bgArmFx({x0,y0,x1:tx-Math.cos(aa)*14*K,y1:ty-Math.sin(aa)*14*K,a:aa,left:sd<0?1:0,s:.32*K,pb:30*K,tb:B,tl:B+T,te:B+T+.4,dur:B+T+.7,h0:.25,h1:.75});
  bgTrail(x0,y0,tx,ty,aa,K,B,T,5);kSpray(x0,y0,10,aa+Math.PI,.5,200*K,'#ffb040',.1,{life:.35,L:10,stag:B*.7})}
 onLine(p.x,p.y,a,L*1.05,W*1.6).forEach((e,i)=>{fdHit1(e,B+T*.7,8*P,PBG.col);if(i<4)bgBlast(e.x,e.y,38*K,B+T*.7+i*.03,0)});
 bgBlast(tx,ty+16*K,120*K,B+T,1);fdHit(tx,ty+16*K,110*K,B+T,16*P,PBG.col);at(B+T,()=>hitStopFx(80));
 const n=5;for(let i=0;i<n;i++){const u=1-(i+1)/(n+1),x=p.x+ca*L*u,y=p.y+sa*L*u*.85,d=B+T+.18+i*.08;bgBlast(x,y,(54-i*4)*K,d,0);fdHit(x,y,58*K,d,6*P,PBG.col)}};
/* ===== 2026-12-12 다음 융합: 폴트 라인(nf17), 스틸 헤일(nf18), 퓨너럴 벨(nf19) =====
   참고: 폴트 라인 = 아트스테이션 'Titan Quest II 지진'(땅에서 검은 흙 쐐기가 사방으로 비스듬히 솟구치고 가운데가 패임, 먼지) + 그라운드 쇼크의 금빛 전류.
   스틸 헤일 = 슈래프널(파편 넉백) + 헥사 레인(하늘에서 떨어짐): 검은 강철 파편이 쏟아져 박히고 불꽃이 튐. 퓨너럴 벨 = 벨 톨(일러스트 방울) + 앰프(퍼졌다 되돌아오는 울림). */
const PFL={col:'#ffc840',lt:'#fff2c0',dust:'#3a332e'},PSH={col:'#cfe0ff',sp:'#ffd890',dk:'#14161c'},PFB={col:'#8a5cff',lt:'#e2d4ff',gh:'#b48cff',dk:'#0c0618'};
// 땅 쐐기 하나: 밑동부터 빠르게 솟구쳤다(살짝 기울어) 먼지 속에 가라앉듯 사라짐
const flSpike=(x,y,h,ang,dl,dur)=>kImg('qspike'+((Math.random()*4)|0),x,y,h*.4,h,dl,dur,{anc:.97,ang,s0:.1,gt:.07,ease:4,fin:.01,fout:dur*.45,vy:h*.15});
// 땅울림 터짐: 가운데 패임(검은 그을음) + 쐐기 n개가 둘레에서 바깥으로 기울어 솟음 + 먼지가 바닥을 훑음 + 흙 부스러기 + 금빛 잔전기
const flBurst=(x,y,R,dl,K,n,o={})=>{kS('scorch_02','#0c0a08',x,y+4,R*1.6,dl,1.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.7,fin:.04,fout:.9});kS('flare_01','#ffffff',x,y-6,R*.8,dl,.07,{a:.6});
 for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.25,.25),r=R*rnd(.25,.75),sx=x+Math.cos(a)*r,sy=y+Math.sin(a)*r*.45;flSpike(sx,sy+6,R*rnd(.38,.6)*(1-r/R*.3),Math.cos(a)*.5,dl+r/R*.06,.75);kS('flare_01',PFL.col,sx,sy+4,R*.35,dl+r/R*.06,.3,{sy:.5,a:.45,fout:.2})}
 kS('smoke_07','#5a5048',x,y+6,R*2.4,dl,.8,{ground:1,blend:'source-over',sy:.4,s0:R*.4,ease:3,a:.6,fout:.55});kS('smoke_08','#2a2622',x,y-R*.3,R*1.5,dl+.08,1,{blend:'source-over',ang:rnd(0,TAU),vy:-40,s0:R*.6,a:.45,fin:.1,fout:.6});
 kSpray(x,y-6,o.deb??14,-Math.PI/2,1.3,R*4,'#4a4038',dl,{life:.5,L:8,g:900});if(o.zap!==0)for(let i=0;i<(o.zap??3);i++){const a=rnd(0,TAU);kImg('qzap'+(i%3),x+Math.cos(a)*R*.4,y+Math.sin(a)*R*.18-8,R*1.1,R*1.1,dl+.04+i*.05,.12,{ang:a,blend:'lighter',a:.95})}
 fdEnd(()=>{fuShake(1);if(o.stop)hitStopFx(o.stop)},dl)};
// 금빛 전류가 바닥을 기어감(두 점 사이 짧은 잔전기를 차례로)
const flCrawl=(x0,y0,x1,y1,dl,T,K)=>{const n=6;for(let i=0;i<n;i++){const u=(i+.5)/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;kImg('qzap'+(i%3),x,y,70*K,70*K,dl+T*u,.12,{ang:Math.atan2(y1-y0,x1-x0)+rnd(-.5,.5),blend:'lighter',a:.9});kS('flare_01',PFL.col,x,y,40*K,dl+T*u,.15,{a:.4})}};
// 폴트 1: 단층 붕괴 — 표적 자리 땅이 떨리며 금빛 전류가 바닥에 번지고(잔전기 지직) → 땅이 위로 터지며 검은 흙 쐐기 12개가 사방으로 비스듬히 솟구침(범위 피해, 감속) → 쐐기 사이로 금빛 전류가 한 번 더 튐
FD.ft1=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,B=.5;
 for(let i=0;i<5;i++){const a=rnd(0,TAU),r=R*rnd(.2,.8);kImg('qzap'+(i%3),x+Math.cos(a)*r,y+Math.sin(a)*r*.45,60*K,60*K,.06+i*.08,.1,{ang:rnd(0,TAU),blend:'lighter',a:.85})}at(.1,()=>fuShake(1));kSpray(x,y,10,-Math.PI/2,1.4,R*1.2,'#4a4038',.1,{life:.3,L:6,stag:.3,g:600});
 flBurst(x,y,R,B,K,12,{stop:60,zap:4});fdHit(x,y,R,B,16*P,PFL.col);at(B,()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R)try{applySlow(e,2)}catch(_){}});
 for(let i=0;i<6;i++){const a=i/6*TAU;flCrawl(x,y,x+Math.cos(a)*R*.9,y+Math.sin(a)*R*.4,B+.15,.2,K)}};
// 폴트 2: 단층선 — 요원 앞에서 표적까지 땅이 차례로 터지며 쐐기 무리가 줄지어 솟구침(금빛 전류가 앞서 기어감) → 표적 자리에서 가장 크게 터짐(범위 피해, 감속)
FD.ft2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,B=.2,x0=p.x+(x-p.x)*.15,y0=p.y+(y-p.y)*.15,n=5;flCrawl(x0,y0,x,y,0,B+.3,K);
 for(let i=0;i<n;i++){const u=(i+1)/(n+1),bx=x0+(x-x0)*u,by=y0+(y-y0)*u,d=B+u*.4;flBurst(bx,by,R*.45,d,K,4,{deb:6,zap:1});fdHit(bx,by,R*.45,d,5*P,PFL.col)}
 const E=B+.5;flBurst(x,y,R*1.05,E,K,12,{stop:60,zap:4});fdHit(x,y,R,E,14*P,PFL.col);at(E,()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R)try{applySlow(e,2)}catch(_){}})};
// 폴트 3: 세 번의 땅울림 — 표적 둘레 땅이 세 번 크게 들썩이며(점점 세게) 매번 다른 자리에서 쐐기가 솟고 금빛 전류가 퍼짐 → 마지막에 둘레 전체가 한꺼번에 터짐(범위 피해, 감속)
FD.ft3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K;
 for(let k=0;k<3;k++){const d=.25+k*.3;for(let j=0;j<3;j++){const a=rnd(0,TAU),r=R*rnd(.25,.75),bx=x+Math.cos(a)*r,by=y+Math.sin(a)*r*.45;flBurst(bx,by,R*(.35+k*.06),d+j*.04,K,3+k,{deb:5,zap:1})}fdHit(x,y,R,d,(4+k*2)*P,PFL.col);at(d,()=>{for(const e of live())if(Math.hypot(e.x-x,e.y-y)<R)try{applySlow(e,1.5)}catch(_){}})}
 const E=1.25;flBurst(x,y,R*1.15,E,K,14,{stop:70,zap:5});fdHit(x,y,R*1.1,E,14*P,PFL.col)};

// 강철 파편 하나: 하늘에서 비스듬히 내리꽂혀 박힘(박힌 채 잠깐 남았다 사라짐) + 박힐 때 불꽃, 쇳조각, 먼지
const shDrop=(tx,ty,h,dl,T,K,big)=>{const sx=tx-60*K,sy=ty-320*K,ang=Math.atan2(ty-sy,tx-sx)-Math.PI/2,v=(Math.random()*4)|0;
 kImg('sshard'+v,sx,sy,h*.36,h,dl,T,{anc:.9,ang:ang+Math.PI,vx:(tx-sx)/T,vy:(ty-sy)/T,fin:.03});kS('flare_01',PSH.col,sx,sy,h*1.2,dl,T,{ang,sx:.18,vx:(tx-sx)/T,vy:(ty-sy)/T,a:.5});kImg('sshard'+v,tx,ty+4,h*.36,h,dl+T,.55,{anc:.92,ang:ang+Math.PI,fout:.25});
 kS('flare_01','#ffffff',tx,ty-4,h*1.3,dl+T,.08,{a:.9});kS('flare_01',PSH.sp,tx,ty-4,h*2.2,dl+T,.22,{a:.55,fout:.16});kS('scorch_03',PSH.sp,tx,ty-6,h*1.4,dl+T,.22,{s0:h*.4,ang:rnd(0,TAU),a:.55,fout:.15});kSpray(tx,ty-4,big?14:7,-Math.PI/2,1.3,h*6,PSH.sp,dl+T,{life:.32,L:12,g:700});
 kSpray(tx,ty-4,big?8:4,-Math.PI/2,1.2,h*4,'#5a6070',dl+T,{life:.5,L:6,g:900});kS('smoke_07','#3a3a40',tx,ty+4,h*1.8,dl+T,.6,{ground:1,blend:'source-over',sy:.4,s0:h*.4,ease:3,a:.4,fout:.45});
 kS('scorch_02','#101014',tx,ty+4,h*1.1,dl+T,1.2,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.55,fin:.04,fout:.8})};
const shPush=(x,y,R,d,dmg,kb,K)=>{fdHit(x,y,R,d,dmg,PSH.col);fdKb(x,y,R,kb,d)};
// 스틸 1: 강철 우박 — 표적 둘레에 강철 파편 16개가 0.8초 동안 비스듬히 쏟아져 차례로 박힘(박힐 때마다 불꽃과 쇳조각) → 마지막으로 큰 파편 하나가 가운데 꽂히며 밀어냄(범위 피해, 넉백)
FD.sh1=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,T=.16;
 for(let i=0;i<16;i++){const a=rnd(0,TAU),r=R*Math.sqrt(Math.random())*.9,tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r*.45,d=.1+i*.05;shDrop(tx,ty,rnd(42,60)*K,d,T,K,0);fdHit(tx,ty,40*K,d+T,3*P,PSH.col);if(i%4===3)at(d+T,()=>fuShake(1))}
 const E=1.1;shDrop(x,y,120*K,E-T,T,K,1);shPush(x,y,R,E,14*P,90*K,K);at(E,()=>hitStopFx(60))};
// 스틸 2: 헥사 폭탄 — 표적 위 하늘에 거대한 강철 파편 다발이 모여 떨어지다 땅에 닿기 직전 산산이 터져, 파편이 사방으로 날아가 둘레 적에 박힘(범위 피해, 넉백)
FD.sh2=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,B=.45,cy=y-90*K;
 for(let i=0;i<7;i++){const a=i/7*TAU,v=(i%4);kImg('sshard'+v,x+Math.cos(a)*14*K,cy-200*K+Math.sin(a)*8*K,26*K,72*K,0,B,{anc:.5,ang:a*.3,vy:200*K/B,fin:.08,spin:i%2?2:-2})}kS('flare_01',PSH.col,x,cy,90*K,B-.1,.12,{a:.6});
 kS('flare_01','#ffffff',x,cy,R*.9,B,.08,{a:.85});kSpray(x,cy,24,0,Math.PI,R*4,PSH.sp,B,{life:.35,L:16});at(B,()=>{fuShake(1);hitStopFx(60)});
 for(let i=0;i<12;i++){const a=i/12*TAU+rnd(-.2,.2),r=R*rnd(.5,1),tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r*.45,T=.14,v=(i%4),ang=Math.atan2(ty-cy,tx-x)+Math.PI/2;kImg('sshard'+v,x,cy,20*K,58*K,B,T,{anc:.5,ang,vx:(tx-x)/T,vy:(ty-cy)/T});kImg('sshard'+v,tx,ty,20*K,58*K,B+T,.5,{anc:.85,ang,fout:.25});kSpray(tx,ty-4,5,-Math.PI/2,1.2,240*K,PSH.sp,B+T,{life:.28,L:10,g:700});kS('flare_01',PSH.sp,tx,ty,60*K,B+T,.15,{a:.5})}
 shPush(x,y,R,B+.12,14*P,100*K,K);kS('smoke_07','#3a3a40',x,y+4,R*2.2,B+.1,.7,{ground:1,blend:'source-over',sy:.4,s0:R*.4,ease:3,a:.45,fout:.5})};
// 스틸 3: 강철 폭풍 — 표적 위에 강철 파편 10개가 소용돌이치며 점점 빨라짐(쇳소리처럼 불꽃이 튐) → 한꺼번에 아래로 내리꽂혀 땅에 박힘 → 박힌 파편이 동시에 튕겨 나가며 밀어냄(범위 피해, 넉백)
FD.sh3=()=>{const t=fdT(),K=FK*1.25,P=FP,x=t.x,y=t.y,R=160*K,B=.7,cy=y-150*K;
 add({k:'shSwirl',cx:x,cy,R:R*.6,n:10,dur:B,delay:0,t:3});kSpray(x,cy,12,0,Math.PI,R*1.2,PSH.sp,.1,{life:.25,L:10,stag:B*.8});
 for(let i=0;i<10;i++){const a=i/10*TAU,tx=x+Math.cos(a)*R*rnd(.3,.8),ty=y+Math.sin(a)*R*.36,sx=x+Math.cos(a+B*9)*R*.6,sy=cy+Math.sin(a+B*9)*R*.6*.35;shDrop(tx,ty,52*K,B,.12,K,i%3===0)}
 shPush(x,y,R,B+.12,10*P,40*K,K);const E=B+.7;at(E,()=>{fuShake(1);hitStopFx(50)});kS('flare_01',PSH.col,x,y,R*1.4,E,.2,{s0:R*.4,a:.4,fout:.15});kSpray(x,y,20,0,Math.PI,R*3.5,PSH.sp,E,{life:.35,L:14});shPush(x,y,R,E,8*P,90*K,K)};
R.shSwirl=(c,o,q,age)=>{const n=o.n,u=age/o.dur,om=3+u*14;c.save();for(let i=0;i<n;i++){const a=i/n*TAU+age*om,x=o.cx+Math.cos(a)*o.R*(1-u*.3),y=o.cy+Math.sin(a)*o.R*.35*(1-u*.3),T=KIMG['sshard'+(i%4)];if(!T)continue;const w=20,h=56;c.save();c.translate(x,y);c.rotate(a+Math.PI);c.globalAlpha=Math.min(1,age/.12);c.drawImage(T,-w/2,-h/2,w,h);c.restore()}c.restore();c.globalAlpha=1};

// 퓨너럴 벨: 일러스트 방울(B5ART.bell)을 크게, 울릴 때마다 보랏빛 검은 연기 물결이 바깥으로 퍼졌다가(앰프) 다시 안으로 빨려 들며 한 번 더 때림
R.fbBell=(c,o,q,age)=>{const B=typeof B5ART!=='undefined'?B5ART.bell:null;if(!B)return;const f=clamp(age/.2,0,1)*clamp((o.dur-age)/.25,0,1);if(f<=0)return;let sw=0;for(const h of o.hits){const d=age-h;if(d>0&&d<.6)sw+=Math.sin(d*28)*Math.exp(-d*6)*.35}
 const w=B.width*o.s,hh=B.height*o.s,y=o.y+(o.fall?Math.min(0,-260*(1-Math.min(1,age/o.fall))**2):0);c.save();c.globalCompositeOperation='lighter';soft(c,PFB.col,o.x,y+hh*.3,w*1.2,.4*f);const hit=o.hits.some(h=>age>h&&age<h+.15);if(hit)soft(c,'#e8d8ff',o.x,y+hh*.5,w*1.3,.6*f);c.restore();
 c.save();c.translate(o.x,y);c.rotate(sw);c.globalAlpha=f;c.drawImage(B,-w/2,0,w,hh);c.restore();c.globalAlpha=1};
const fbWave=(x,y,R,dl,K,back)=>{const n=12;for(let i=0;i<n;i++){const a=i/n*TAU,r0=back?R:20*K,r1=back?20*K:R,T=back?.35:.4;kS('smoke_08',i%2?'#7a48d0':'#5a30a8',x+Math.cos(a)*r0,y+Math.sin(a)*r0*.45,90*K,dl,T,{vx:Math.cos(a)*(r1-r0)/T,vy:Math.sin(a)*(r1-r0)*.45/T,ang:rnd(0,TAU),spin:1.5,s0:30*K,a:.55,fin:.05,fout:.15});kS('flare_01',PFB.gh,x+Math.cos(a)*r0,y+Math.sin(a)*r0*.45,60*K,dl,T,{vx:Math.cos(a)*(r1-r0)/T,vy:Math.sin(a)*(r1-r0)*.45/T,a:.6,fout:.12})}};
const fbGhost=(e,dl,K)=>{kS('flame_02',PFB.gh,e.x,e.y-6,50*K,dl,.5,{anc:.9,vy:-40,a:.8,fin:.05,fout:.3,s0:15*K});kS('flare_01',PFB.lt,e.x,e.y-14,40*K,dl,.12,{a:.6})};
// 벨 1: 장송 — 요원 머리 위에 거대한 방울이 떠 세 번 울림 → 울릴 때마다 보랏빛 검은 연기 물결이 바깥으로 퍼지고(주변 광역) 둘레 적마다 도깨비불 → 물결이 다시 안으로 빨려 들며 한 번 더 때림(추가 폭발)
FD.fb1=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y,R=170*K,hits=[.35,.85,1.35];add({k:'fbBell',x,y:y-150*K,s:.62*K,hits,dur:1.9,delay:0,t:3});
 hits.forEach((h,k)=>{const S=1+k*.15;fbWave(x,y,R*S,h,K,0);fbWave(x,y,R*S,h+.42,K,1);fdHit(x,y,R*S,h+.2,(5+k*2)*P,PFB.col);fdHit(x,y,R*S,h+.7,(3+k)*P,PFB.col);at(h,()=>{fuShake(1);if(k===2)hitStopFx(50)});live().filter(e=>Math.hypot(e.x-x,e.y-y)<R*S).slice(0,6).forEach((e,i)=>fbGhost(e,h+.2+i*.02,K))})};
// 벨 2: 낙종 — 거대한 방울이 하늘에서 요원 앞 땅으로 떨어져 꽝 박힘(검은 연기 폭발, 주변 광역) → 박힌 방울이 두 번 더 울리며 물결이 퍼졌다 되돌아옴(추가 폭발)
FD.fb2=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y,R=170*K,F=.35,hits=[F,.9,1.4];add({k:'fbBell',x,y:y-110*K,s:.7*K,hits,fall:F,dur:1.95,delay:0,t:3});
 kS('flare_01','#ffffff',x,y,R*.7,F,.08,{a:.7});kS('scorch_03',PFB.col,x,y-10,R*1.4,F,.35,{s0:R*.4,ang:rnd(0,TAU),a:.7,fout:.25});for(let i=0;i<8;i++){const a=i/8*TAU;kS('smoke_08','#1a0a30',x,y,90*K,F,.7,{blend:'source-over',vx:Math.cos(a)*R*1.2,vy:Math.sin(a)*R*.5,ang:rnd(0,TAU),s0:40*K,a:.6,fout:.5})}
 fdHit(x,y,R,F,12*P,PFB.col);at(F,()=>{fuShake(1);hitStopFx(60)});
 hits.slice(1).forEach((h,k)=>{fbWave(x,y,R,h,K,0);fbWave(x,y,R,h+.42,K,1);fdHit(x,y,R,h+.2,6*P,PFB.col);fdHit(x,y,R,h+.7,4*P,PFB.col);at(h,()=>fuShake(1));live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,6).forEach((e,i)=>fbGhost(e,h+.2+i*.02,K))})};
// 벨 3: 혼의 종 — 요원 둘레 세 곳에 방울 셋이 떠 차례로 울림(각자 물결) → 세 물결이 가운데로 모여 부딪히며 보랏빛 혼불 기둥이 터짐(추가 폭발)
FD.fb3=()=>{const K=FK*1.25,P=FP,x=p.x,y=p.y,R=170*K;
 for(let i=0;i<3;i++){const a=-Math.PI/2+(i-1)*2.1,bx=x+Math.cos(a)*R*.7,by=y+Math.sin(a)*R*.35,h=.3+i*.28;add({k:'fbBell',x:bx,y:by-110*K,s:.4*K,hits:[h],dur:1.5,delay:0,t:3});fbWave(bx,by,R*.6,h,K,0);fdHit(bx,by,R*.6,h+.2,5*P,PFB.col);at(h,()=>fuShake(1))}
 const E=1.25;fbWave(x,y,R*1.1,E-.35,K,1);kS('flare_01','#ffffff',x,y,R*.6,E,.08,{a:.7});for(let i=0;i<5;i++)kS('flame_02',i%2?PFB.gh:PFB.col,x+rnd(-20,20)*K,y,R*rnd(.7,1),E+i*.03,.6,{anc:.92,vy:-60,a:.85,fin:.03,fout:.35,s0:R*.2});
 fdHit(x,y,R,E,14*P,PFB.col);at(E,()=>{fuShake(1);hitStopFx(60)});live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).slice(0,8).forEach((e,i)=>fbGhost(e,E+.05+i*.02,K))};

// 포크드 라이트닝 첫 사용 끊김 방지: 번개 질감과 쓰는 색 그림을 미리 만들어 둠
setTimeout(()=>{try{zBake(PE2);for(const [t,cs] of [['flare_01',[PE2.col,PE2.lt,'#ffffff']],['star4',[PE2.lt]],['star4g',[PE2.col]],['bolt0',[PE2.lt,PE2.mid,'#ffffff']],['bolt1',[PE2.lt,PE2.mid,'#ffffff']],['bolt2',[PE2.lt,PE2.mid,'#ffffff']],['spark_05',[PE2.lt,PE2.mid]],['smoke_07',['#1a2a48']],['smoke_08',['#0c1428']],['circle_05',[PE2.col]],['scorch_03',['#060c1c']],['muzzle',[PE2.lt]]])for(const c of cs)kTint(t,c)}catch(_){}},2500);
// ===== 이온 랜스 (서지 + 오버차지) 시안 5안 — 2026-12-22 =====
// ① 참고(핀터레스트 'lightning spear vfx', 'electric lance thrust skill effect'): 흰빛 심의 긴 창 줄기 + 줄기를 휘감는 부드러운 소용돌이 띠 / 쏘는 자리의 납작한 빛 원반 + 뒤로 찢겨 흐르는 결 / 땅에 박힌 빛 창 사이를 기는 번개
// ② 우리 게임과 비교: 검은 몸통 + 색 빛, 거친 붓 결, 끝은 날카롭게. 번개는 포크드(푸른색)와 겹치지 않게 금빛 이온. 줄기에는 지지직(잔전기)
// 그림은 tools/skillfx/rough/gen_lance.py(ilance_g/k, ibeam_g/k, iwrap, iburst0~1)
const PIL={dk:'#1a0c02',col:'#ff9a1e',mid:'#ffd27a',lt:'#fff3d6',smk:'#2a1a0c'};
// 창 한 자루: (x,y)가 창 꼬리(tip:1이면 창끝). 길이 L0→L1로 뻗고(gt), vx/vy로 날아감. 검은 몸통 위에 빛을 더함
// 창 한 자루(2026-12-23 다시): 그림 한 장을 늘여 붙이지 않고, 창 모양 안에서 금빛 결이 창끝→꼬리로 계속 흐르게 그림.
// 날아갈 때는 지나온 자리에 늘어진 잔상이 따라붙고 꼬리에서 불티가 흘러나옴. 사라질 때는 흐려지지 않고 꼬리가 창끝으로 빨려 들어가며 빠짐
const IL_MK=new WeakMap(),ilMask=G=>{let m=IL_MK.get(G);if(m)return m;m=document.createElement('canvas');m.width=512;m.height=128;const g=m.getContext('2d',{willReadFrequently:true});g.drawImage(G,0,0,512,128);try{const d=g.getImageData(0,0,512,128),D=d.data;for(let i=0;i<D.length;i+=4){const v=Math.max(D[i],D[i+1],D[i+2]);D[i+3]=Math.min(255,v*1.7);D[i]=D[i+1]=D[i+2]=255}g.putImageData(d,0,0)}catch(_){}IL_MK.set(G,m);return m};
let IL_FR=null,IL_TIP=null;const IL_NF=8,ilFrames=G=>{if(IL_FR)return IL_FR;const F=KIMG.iflow;if(!F)return null;const M=ilMask(G);IL_FR=[];for(let k=0;k<IL_NF;k++){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d'),o1=k/IL_NF*512,o2=((k*3)%IL_NF)/IL_NF*512;g.drawImage(F,-o1,0);g.drawImage(F,512-o1,0);g.globalCompositeOperation='lighter';g.globalAlpha=.8;g.save();g.translate(0,128);g.scale(1,-1);g.drawImage(F,-o2,0);g.drawImage(F,512-o2,0);g.restore();g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.drawImage(M,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(G,0,0,512,128);IL_FR.push(cv)}
 IL_TIP=document.createElement('canvas');IL_TIP.width=IL_TIP.height=64;const t=IL_TIP.getContext('2d'),gr=t.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,250,232,.9)');gr.addColorStop(.35,'rgba(255,200,104,.3)');gr.addColorStop(1,'rgba(255,150,30,0)');t.fillStyle=gr;t.fillRect(0,0,64,64);return IL_FR};
R.ilL=(c,o,q,age)=>{const G=KIMG.ilance_g,Kd=KIMG.ilance_k;if(!G)return;const e=1-Math.pow(1-clamp(age/(o.gt||.001),0,1),o.gp||3),L=o.L0+(o.L1-o.L0)*e,fi=(o.fin?clamp(age/o.fin,0,1):1)*(o.a??1);if(L<4)return;
 const ret=o.fout?clamp(1-(o.dur-age)/o.fout,0,1):0,cut=ret*ret*.94,f=fi*(ret>.7?1-(ret-.7)/.3:1);if(f<=.01)return;
 const mT=o.mT??1e9,mv=Math.min(age,mT),rk=o.a0===undefined?1:clamp((age-(o.rT||0))/(o.rD||.15),0,1),re=rk*rk*(3-2*rk),ANG=o.a0===undefined?o.ang:o.a0+(((o.ang-o.a0+Math.PI*3)%(Math.PI*2))-Math.PI)*re,pk=o.pb?clamp((age-(o.dur-(o.pbT||.07)))/(o.pbT||.07),0,1):0,pbd=o.pb?o.pb*pk*pk:0,bb=o.bob?Math.sin(age*9+o.ph)*o.bob*(1-pk):0,x=o.x+(o.vx||0)*mv-Math.cos(ANG)*pbd,y=o.y+(o.vy||0)*mv-Math.sin(ANG)*pbd+bb,sp2=Math.hypot(o.vx||0,o.vy||0),moving=sp2>40&&age<mT,fk=o.flick?(.86+.14*Math.sin(age*61+o.ph)):1,h=o.h*(o.hk?(1+o.hk*Math.sin(age*37)):1)*(1+.1*Math.sin(age*23+o.ph));
 const FRS=ilFrames(G);if(!FRS)return;const B=FRS[(Math.floor(age*(moving?44:24)+o.ph*3)%IL_NF+IL_NF)%IL_NF],sx=cut*512,sw=512-sx;
 const one=(px,py,LL,al,dk)=>{c.save();c.translate(px,py);c.rotate(ANG);const x0=o.tip?-LL:o.ctr?-LL/2:0,dx=x0+LL*cut,dw=LL*(1-cut),hh2=h*(1-cut*.5);if(dk&&Kd){c.globalCompositeOperation='source-over';c.globalAlpha=clamp(al*.85*(1-cut),0,1);c.drawImage(Kd,dx,-hh2/2,dw,hh2)}c.globalCompositeOperation='lighter';c.globalAlpha=clamp(al*fk,0,1);c.drawImage(B,dx,-hh2/2,dw,hh2);c.restore()};
 if(moving){for(const [lag,st,al] of [[.04,1.22,.16],[.02,1.1,.32]]){const m2=Math.max(0,mv-lag);if(o.tip)one(o.x+o.vx*m2,o.y+o.vy*m2,L*st,f*al,0);else one(o.x+o.vx*m2-Math.cos(o.ang)*L*(st-1),o.y+o.vy*m2-Math.sin(o.ang)*L*(st-1),L*st,f*al,0)}
  if(age-(o._e||0)>.07){o._e=age;const ca=Math.cos(o.ang),sa=Math.sin(o.ang),tx=o.tip?x-ca*L*.8:x+ca*L*.2,ty=o.tip?y-sa*L*.8:y+sa*L*.2;try{ilSp(tx,ty,1,o.ang+Math.PI,.45,sp2*.2+70,Math.random()<.5?PIL.lt:PIL.mid,.2,h*.7)}catch(_){}}}
 one(x+(o.jit?rnd(-o.jit,o.jit):0),y,L,f,1);
 if(ret<.5&&IL_TIP){const ca=Math.cos(ANG),sa=Math.sin(ANG),tx=(o.tip?x:x+ca*L*(o.ctr?.5:1))-ca*h*.35,ty=(o.tip?y:y+sa*L*(o.ctr?.5:1))-sa*h*.35,r=h*(.3+.05*Math.sin(age*47+o.ph));c.globalCompositeOperation='lighter';c.globalAlpha=clamp(.75*f,0,1);c.drawImage(IL_TIP,tx-r,ty-r,r*2,r*2)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const ilL=(x,y,ang,L0,L1,h,dl,dur,o={})=>add({k:'ilL',x,y,ang,L0,L1,h,dur,delay:dl||0,ph:rnd(0,9),t:3,...o});
// 충전: 금빛 알갱이가 손으로 빨려 들고 손에서 잔전기가 튐
const ilCharge=(mx,my,K,D,S=1)=>{const M={x:mx,y:my,e:p};kS('flare_01',PIL.col,mx,my,190*K*S,0,D,{s0:30*K,a:.55,fin:D*.6,fout:.04});kS('flare_01','#ffffff',mx,my,56*K*S,D*.4,D*.6,{s0:8*K,a:.85,fin:D*.4,fout:.03});kS('circle_05',PIL.col,mx,my+16,200*K*S,0,D+.05,{ground:1,sy:.45,a:.26,fin:D*.6,fout:.05});
 const n=Math.round(12*S);for(let i=0;i<n;i++){const an=rnd(0,TAU),r=rnd(60,120)*K*S,d=i/n*D*.7,T=D-d;kS('spark_05',i%2?PIL.lt:PIL.mid,mx+Math.cos(an)*r,my+Math.sin(an)*r*.85,rnd(10,18)*K,d,T,{vx:-Math.cos(an)*r/T,vy:-Math.sin(an)*r*.85/T,a:.95,fin:.04,fout:.04})}
 for(let i=0;i<Math.round(4*S);i++)at(.04+i*D/5,()=>{const an=rnd(0,TAU),r=rnd(24,46)*K*S;xZap(M,{x:mx+Math.cos(an)*r,y:my+Math.sin(an)*r},2.6*K,PIL,0,.06,{hq:1,n:1,br:0,light:0})})};
// 방전 섬광: 삐죽한 금빛 가시 + 흰 섬광 + 불티, 큰 것은 그을음과 연기
const ilHit=(x,y,K,S=1)=>{const R0=150*K*S;kS('flare_01','#ffffff',x,y,R0*.7,0,.08,{s0:R0*.3,a:.75,fout:.06});kImg('iburst'+((Math.random()*2)|0),x,y,R0*1.5,R0*1.5,0,.2,{blend:'lighter',ang:rnd(0,TAU),s0:.3,gt:.08,ease:4,a:1,fout:.12});kS('flare_01',PIL.col,x,y,R0*1.9,0,.3,{s0:R0*.6,a:.45,fout:.22});
 kSpray(x,y,S>=1?12:6,rnd(0,TAU),Math.PI,480,PIL.lt,0,{life:.28,L:7,g:260});
 if(S>=1){kImg('iburst'+((Math.random()*2)|0),x,y,R0*1.9,R0*1.9,.03,.22,{blend:'lighter',ang:rnd(0,TAU),s0:.4,gt:.1,ease:4,a:.45,fout:.16});kS('scorch_03','#0c0602',x,y+12,R0*.9,0,1.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:.8});kS('smoke_07',PIL.smk,x,y-6,R0*1.1,.05,.6,{blend:'source-over',ang:rnd(0,TAU),a:.32,fin:.05,fout:.4,s0:R0*.4,vy:-26});kS('circle_05',PIL.col,x,y+14,R0*2,0,.45,{ground:1,sy:.45,a:.3,fin:.02,fout:.35})}};
const ilSp=(x,y,n,dir,spread,v,col,life,len,dl=0)=>{for(let i=0;i<n;i++){const an=dir+rnd(-spread,spread),sp=v*rnd(.45,1.1),T=life*rnd(.6,1.15),ln=len*rnd(.6,1.2);kS('trace_01',col,x+Math.cos(an)*ln*.3,y+Math.sin(an)*ln*.3*.85,ln,dl+rnd(0,.02),T,{ang:an+Math.PI/2,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp*.85,a:.95,fin:.015,fout:T*.65})}};
const ilHit2=(x,y,K,S=1,dir)=>{const R0=150*K*S,d=dir===undefined?rnd(0,TAU):dir,sp=dir===undefined?Math.PI:1.15;kS('flare_01','#ffffff',x,y,R0*.62,0,.08,{ang:rnd(0,TAU),s0:R0*.2,a:.85,fout:.06});kS('flare_01',PIL.col,x,y,R0*1.5,0,.26,{ang:rnd(0,TAU),s0:R0*.5,a:.42,fout:.2});
 ilSp(x,y,Math.round(5*S+3),d,sp,520*S+240,PIL.lt,.2,46*S*K+26*K);ilSp(x,y,Math.round(3*S+2),d,sp*1.2,230,PIL.col,.34,26*K,.02);
 if(S>=1){ilSp(x,y,10,0,Math.PI,760,PIL.lt,.2,96*K);ilSp(x,y,6,0,Math.PI,380,PIL.col,.32,60*K,.02);kS('scorch_03','#0c0602',x,y+12,R0*.9,0,1.4,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:.8});kS('smoke_07',PIL.smk,x,y-6,R0*1.1,.05,.6,{blend:'source-over',ang:rnd(0,TAU),a:.3,fin:.05,fout:.4,s0:R0*.4,vy:-26})}};
// 줄 위 잔전기: 줄을 따라 짧은 번개가 여기저기서 지지직
const ilCrawl=(mx,my,ca,sa,L,K,dl,D,n,off=14)=>{for(let i=0;i<n;i++)at(dl+i/n*D,()=>{const u=rnd(.05,.9),v=u+rnd(.08,.2)*(Math.random()<.5?-1:1),o1=rnd(-off,off)*K,o2=rnd(-off,off)*K;xZap({x:mx+ca*L*u-sa*o1,y:my+sa*L*u*.85+ca*o1},{x:mx+ca*L*clamp(v,0,1)-sa*o2,y:my+sa*L*clamp(v,0,1)*.85+ca*o2},2.6*K,PIL,0,.07,{hq:1,n:1,br:1,light:0})})};
// 쏘는 자리의 납작한 빛 원반(줄기와 직각으로 눌림) + 줄기 방향으로 길게 번지는 바닥 빛
const ilDisc=(mx,my,aa,K,dl,D,S=1)=>{kS('flare_01','#ffffff',mx,my,150*K*S,dl,D,{ang:aa,sx:.28,a:.9,s0:60*K,fin:.03,fout:.08});kS('flare_01',PIL.col,mx,my,300*K*S,dl,D+.05,{ang:aa,sx:.22,a:.6,s0:120*K,fin:.03,fout:.12});kS('circle_05',PIL.mid,mx,my,210*K*S,dl,Math.min(D,.3),{ang:aa,sx:.2,a:.5,s0:60*K,ease:5,fout:.2})};
const ilGlow=(mx,my,ca,sa,L,aa,K,dl,D,a=.4)=>kS('flare_01',PIL.col,mx+ca*L*.5,my+sa*L*.5*.85+16*K,L*1.15,dl,D,{ang:aa,sy:.2,ground:1,a,fin:.04,fout:D*.5});
// 줄기를 휘감는 소용돌이 띠가 줄을 따라 날아감
const ilWrap=(mx,my,ca,sa,L,aa,K,dl,T,n,S=1)=>{for(let i=0;i<n*3;i++){const u=rnd(.05,.85),sg=i%2?1:-1,d=dl+rnd(0,T),an=aa+sg*rnd(.25,.6),len=rnd(90,150)*K*S;ilL(mx+ca*L*u,my+sa*L*u*.85,an,len*.2,len,rnd(22,34)*K*S,d,.16,{gt:.08,a:.8,fout:.09})}};
const ilT=()=>{const t=fdT();if(typeof window.__ilA==='number')t.a=window.__ilA;return t};
const ilLine=(mx,my,a,L,W)=>onLine(mx,my,a,L,W).map(e=>[e,Math.min(1,Math.hypot(e.x-mx,e.y-my)/L)]).sort((A,B)=>A[1]-B[1]);
// 끝 폭발: 큰 방전 + 둘레 적으로 번개가 튀고 밀려남
const ilEnd=(ex,ey,K,P,dl,S,dmg,kb)=>{at(dl,()=>{ilHit(ex,ey,K,S);fdHit(ex,ey,125*K,0,dmg,PIL.col);fuShake(1);hitStopFx(90);const used=new Set();for(let i=0;i<5;i++){const e=nearOf(ex,ey,190*K,used);if(!e)break;used.add(e);xZap({x:ex,y:ey},{x:e.x,y:e.y-12,e},4.5*K,PIL,i*.02,.14,{hq:1,n:1,br:2,light:.6});at(i*.02+.03,()=>ilHit(e.x,e.y-12,K,.55));kHitD(e,ex,ey,kb,i*.02+.03,dmg*.45,PIL.col)}});fdKb(ex,ey,120*K,kb*.6,dl+.02)};

// 랜스 1: 투창 — 손에 금빛 이온이 모여 창이 맺힘 → 던진 창이 일직선으로 꿰뚫고(맞은 적은 옆으로 튕겨 남, 지나간 줄에 잔전기) → 끝에 박힌 창이 크게 방전하며 둘레 적을 밀어냄
FD.il1=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=300*K,mx=p.x,my=p.y-18,B=.38,T=.15,Ll=230*K,ex=mx+ca*L,ey=my+sa*L*.85;ilCharge(mx,my,K,B);
 ilL(mx-Math.cos(aa)*Ll*.45,my-Math.sin(aa)*Ll*.45,aa,Ll*.2,Ll,58*K,.1,B-.1,{gt:B-.12,fin:.12,flick:1,jit:1});
 const sx=Math.hypot(ca*L,sa*L*.85)-Ll*.55;ilL(mx-Math.cos(aa)*Ll*.45,my-Math.sin(aa)*Ll*.45,aa,Ll,Ll*1.25,82*K,B,T+.22,{gt:T,vx:Math.cos(aa)*sx/T,vy:Math.sin(aa)*sx/T,mT:T,flick:1,fout:.1});
 at(B,()=>{ilDisc(mx,my,aa,K,0,.16);fuShake(1)});ilGlow(mx,my,ca,sa,L,aa,K,B,.5);ilCrawl(mx,my,ca,sa,L,K,B+.05,.4,7);
 {const Ls=Math.hypot(ca*L,sa*L*.85);for(let j=0;j<2;j++)kImg('ibeam_g',mx+ca*L*.5,my+sa*L*.5*.85,Ls,(j?46:70)*K,B+T*.5+j*.05,.3-j*.05,{blend:'lighter',ang:aa,kx:j?-1:1,a:j?.5:.75,fin:.05,fout:.22})}
 ilLine(mx,my,a,L,48*K).forEach(([e,u],i)=>{const d=B+T*u,px=mx+ca*L*u,py=my+sa*L*u*.85;at(d,()=>ilHit(e.x,e.y-12,K,.6));kHitD(e,px-ca*8,py-sa*8+(i%2?6:-6),30,d,20*P,PIL.col)});
 ilEnd(ex,ey,K,P,B+T+.2,1.15,26*P,55);at(B+T,()=>ilHit(ex,ey,K,.7))};

// 랜스 2: 과충전 포격 — 길게 충전(소용돌이 띠가 손으로 감겨 듦) → 굵은 이온 줄기가 0.6초 뿜어짐(쏘는 자리 빛 원반, 줄기를 휘감아 날아가는 띠, 지지직) → 줄 위 적이 줄기에 떠밀려 끝으로 밀림 → 끝에서 크게 터짐
FD.il2=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=310*K,mx=p.x,my=p.y-18,B=.55,D=.6,Ls=Math.hypot(ca*L,sa*L*.85),cx=mx+ca*L*.5,cy=my+sa*L*.5*.85,ex=mx+ca*L,ey=my+sa*L*.85;ilCharge(mx,my,K,B,1.4);

 at(B,()=>{fuShake(1);hitStopFx(60)});ilDisc(mx,my,aa,K,B,D,1.25);ilGlow(mx,my,ca,sa,L,aa,K,B,D+.2,.5);
 const N=9;for(let j=0;j<N;j++){const d=B+j*D/N,h=(j%3?120:150)*K,du=D/N+.07;kImg('ibeam_k',cx,cy,Ls*1.08,h*.9,d,du,{ang:aa,kx:j%2?-1:1,a:.9,fin:.02,fout:.05});kImg('ibeam_g',cx,cy,Ls*1.08,h,d,du,{blend:'lighter',ang:aa,kx:j%2?-1:1,a:1,fin:.02,fout:.05,s0:j?1:.3,gt:.06,ease:4})}
 kS('flare_01','#ffffff',cx,cy,Ls*1.05,B,D,{ang:aa,sy:.045,a:.8,fin:.03,fout:.1});
 ilWrap(mx,my,ca,sa,L,aa,K,B+.02,.3,3);ilWrap(mx,my,ca,sa,L,aa,K,B+.3,.3,3,1.15);ilCrawl(mx,my,ca,sa,L,K,B,D,12,26);
 for(let k=0;k<6;k++){const d=B+.04+k*.1;at(d,()=>{for(const e of onLine(mx,my,a,L,52*K)){kHitD(e,e.x-ca*20,e.y-sa*20,16,0,8*P,PIL.col);if(Math.random()<.6)ilHit(e.x,e.y-12,K,.42)}kS('flare_01',PIL.lt,ex+rnd(-14,14),ey+rnd(-14,14),rnd(90,140)*K,0,.1,{a:.9,fout:.06});kSpray(ex,ey,5,a,1.1,520,PIL.lt,0,{life:.25,L:8})})}
 ilEnd(ex,ey,K,P,B+D,1.2,24*P,50)};

// 랜스 3: 낙창 — 손을 들면 하늘에서 금빛 창 다섯 자루가 줄지어 앞에서부터 차례로 내리꽂힘 → 박힌 창 사이로 바닥을 기는 번개가 이어짐 → 다섯 자루가 한꺼번에 방전하며 둘레 적을 감전시키고 밀어냄
FD.il3=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),L=310*K,mx=p.x,my=p.y-18,B=.2,N=5,G=.1,T=.11,Ll=210*K,sd=ca>=0?1:-1,fa=Math.PI/2-sd*.3,fx=Math.cos(fa),fy=Math.sin(fa);
 kS('flare_01',PIL.col,mx,my-30*K,150*K,0,B+.1,{s0:30*K,a:.6,fin:.12,fout:.08});kS('flare_01',PIL.col,mx+ca*L*.55,my+sa*L*.55*.85-330*K,520*K,0,B+N*G,{sy:.3,a:.3,fin:.15,fout:.2});
 const S=[];for(let i=0;i<N;i++){const u=(i+1)/N*.98+rnd(-.03,.03),x=mx+ca*L*u+rnd(-10,10)*K,y=my+sa*L*u*.85+18+rnd(-8,8)*K,d=B+i*G;S.push({x,y,d:d+T});
  ilL(x-fx*520*K,y-fy*520*K,fa,Ll*1.3,Ll*1.3,60*K,d,T,{tip:1,vx:fx*520*K/T,vy:fy*520*K/T,fin:.03});
  ilL(x,y,fa,Ll,Ll,56*K,d+T,(B+N*G+T+.34)-(d+T)+.1,{tip:1,flick:1,jit:.8,fout:.1});
  at(d+T,()=>{ilHit(x,y-6,K,.6);kS('scorch_03','#0c0602',x,y+4,120*K,0,1.6,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.55,fin:.04,fout:.9});fdHit(x,y,78*K,0,15*P,PIL.col);if(i===N-1)fuShake(1)});kS('circle_05',PIL.col,x,y+6,150*K,d+T,(B+N*G+.34)-(d)+.1,{ground:1,sy:.45,a:.3,fin:.05,fout:.15})}
 const E=B+N*G+T+.34;for(let k=0;k<4;k++)for(let i=0;i<N-1;i++){const d=Math.max(S[i+1].d+.02,B+N*G*.5+k*.11)+i*.012;if(d<E-.04)xZap({x:S[i].x,y:S[i].y-8},{x:S[i+1].x,y:S[i+1].y-8},3.4*K,PIL,d,.09,{hq:1,wk:.8,n:1,br:1,light:0})}
 const used=new Set();S.forEach((s,i)=>{at(E+i*.025,()=>{ilHit(s.x,s.y-40*K,K,i%2?.7:1);fdHit(s.x,s.y,95*K,0,13*P,PIL.col)});fdKb(s.x,s.y,95*K,34,E+i*.025+.02);
  for(let j=0;j<2;j++){const e=nearOf(s.x,s.y,150*K,used);if(!e)break;used.add(e);xZap({x:s.x,y:s.y-50*K},{x:e.x,y:e.y-12,e},3.6*K,PIL,E+i*.025,.13,{hq:1,n:1,br:2,light:.5});at(E+i*.025+.03,()=>ilHit(e.x,e.y-12,K,.5));fdHit1(e,E+i*.025+.03,10*P,PIL.col)}});
 fdEnd(()=>{fuShake(1);hitStopFx(90)},E)};

// 랜스 4: 삼연 찌르기 — 손끝에서 금빛 창날이 짧게, 짧게, 길게 세 번 내질러짐(각도가 조금씩 다름) → 찌를 때마다 쏘는 자리 빛 원반과 창끝 방전 → 마지막 큰 찌르기는 줄기를 휘감는 띠와 함께 끝까지 뻗어 줄 위 적을 멀리 밀어냄
FD.il4=()=>{const t=ilT(),K=FK*1.25,P=FP,a0=t.a,mx=p.x,my=p.y-18,B=.18,L=300*K,AO=[-.16,.16,0],LL=[.58,.66,1.12],HH=[84,92,150],DM=[12,13,26],KB=[14,14,64];ilCharge(mx,my,K,B,.8);
 for(let k=0;k<3;k++){const a=a0+AO[k],ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),Lk=L*LL[k],Ls=Math.hypot(ca*Lk,sa*Lk*.85),d=B+k*.2+(k===2?.06:0),du=k===2?.34:.17,ex=mx+ca*Lk,ey=my+sa*Lk*.85,bx=mx-Math.cos(aa)*26*K,by=my-Math.sin(aa)*26*K;
  if(k===2){kS('flare_01','#ffffff',mx,my,90*K,d-.1,.1,{s0:20*K,a:.9,fin:.08,fout:.02});ilL(bx,by,aa,Ls*.2,Ls*1.08,HH[k]*K*1.5,d,du,{gt:.09,a:.5,fout:.12})}
  ilL(bx,by,aa,Ls*.15,Ls*1.08,HH[k]*K,d,du,{gt:k===2?.09:.07,flick:1,hk:.06,fout:k===2?.14:.08});ilDisc(mx,my,aa,K,d,du*.7,k===2?1.3:.8);ilGlow(mx,my,ca,sa,Lk,aa,K,d,du+.15,k===2?.5:.3);
  at(d,()=>{fuShake(1);if(k===2)hitStopFx(80)});at(d+.06,()=>ilHit(ex,ey,K,k===2?1:.6));
  ilLine(mx,my,a,Lk,(k===2?56:44)*K).forEach(([e,u])=>{const dd=d+.07*u;at(dd,()=>ilHit(e.x,e.y-12,K,k===2?.6:.45));kHitD(e,e.x-ca*20,e.y-sa*20,KB[k],dd,DM[k]*P,PIL.col)});
  if(k===2){ilWrap(mx,my,ca,sa,Lk,aa,K,d+.02,.26,4,1.1);ilCrawl(mx,my,ca,sa,Lk,K,d+.04,.4,8,18);ilEnd(ex,ey,K,P,d+.12,1.25,20*P,45)}else ilCrawl(mx,my,ca,sa,Lk,K,d+.03,.15,3)}};

// 랜스 5: 회수 — 창을 빠르게 던져 끝에 박음 → 손과 창 사이에 번개 사슬이 팽팽히 이어져 줄 위 적을 지짐 → 사슬을 당기면 창이 되돌아오며 한 번 더 꿰뚫고 → 손에 돌아온 순간 요원 둘레로 방전이 터져 가까운 적을 밀어냄
FD.il5=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=300*K,mx=p.x,my=p.y-18,B=.2,T=.12,Ll=210*K,ex=mx+ca*L,ey=my+sa*L*.85,M={x:mx,y:my,e:p},sx=Math.hypot(ca*L,sa*L*.85)-Ll*.75,cA=Math.cos(aa),sA=Math.sin(aa);ilCharge(mx,my,K,B,.8);
 ilL(mx-cA*Ll*.25,my-sA*Ll*.25,aa,Ll*.5,Ll*1.2,60*K,B,T+.02,{gt:T,vx:cA*sx/T,vy:sA*sx/T,mT:T,flick:1,fout:.03});at(B,()=>{ilDisc(mx,my,aa,K,0,.14,.9);fuShake(1)});ilGlow(mx,my,ca,sa,L,aa,K,B,.9,.35);
 const row=ilLine(mx,my,a,L,48*K);row.forEach(([e,u],i)=>{const d=B+T*u;at(d,()=>ilHit(e.x,e.y-12,K,.5));kHitD(e,mx+ca*L*u,my+sa*L*u*.85+(i%2?6:-6),18,d,14*P,PIL.col)});
 const S1=B+T,H=.36;at(S1,()=>{ilHit(ex,ey,K,.8);kS('scorch_03','#0c0602',ex,ey+10,130*K,0,1.5,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.5,fin:.04,fout:.9})});
 ilL(ex+cA*Ll*.25,ey+sA*Ll*.25,aa,Ll,Ll,58*K,S1,H,{tip:1,flick:1,jit:1.2,fout:.04});
 for(let k=0;k<4;k++){const d=S1+.03+k*.08;xZap(M,{x:ex-cA*Ll*.6,y:ey-sA*Ll*.6},(5+k*.6)*K,PIL,d,.1,{hq:1,wk:1+k*.12,n:1,br:2,light:0});at(d,()=>{for(const [e] of ilLine(mx,my,a,L,50*K)){fdHit1(e,0,6*P,PIL.col);if(Math.random()<.7)ilHit(e.x,e.y-12,K,.38)}})}
 const S2=S1+H,T2=.13;ilL(ex+cA*Ll*.25,ey+sA*Ll*.25,aa+Math.PI,Ll*1.2,Ll*1.2,62*K,S2,T2+.02,{tip:0,vx:-cA*sx/T2,vy:-sA*sx/T2,mT:T2,flick:1,fout:.03,x:ex-cA*Ll*.0,y:ey});ilCrawl(mx,my,ca,sa,L,K,S2,.3,6);
 ilLine(mx,my,a,L,50*K).forEach(([e,u],i)=>{const d=S2+T2*(1-u);at(d,()=>ilHit(e.x,e.y-12,K,.55));kHitD(e,mx+ca*L*u,my+sa*L*u*.85+(i%2?-6:6),24,d,14*P,PIL.col)});
 const E=S2+T2;at(E,()=>{ilHit(mx,my,K,.95);fdHit(p.x,p.y,125*K,0,22*P,PIL.col);fuShake(1);hitStopFx(90);for(let i=0;i<4;i++){const an=i/4*TAU+rnd(-.4,.4),r=rnd(90,140)*K;xZap(M,{x:p.x+Math.cos(an)*r,y:p.y+Math.sin(an)*r*.85},4*K,PIL,i*.015,.12,{hq:1,n:1,br:2,light:0})}});fdKb(mx,my+18,125*K,58,E+.02)};

// ----- 이온 랜스 2차 시안(6~10) — 2026-12-23: 1차(투창, 포격, 낙창, 찌르기, 회수)와 짜임새가 다른 다섯 가지 -----
// 날아가는 창: (sx,sy)에서 (ex,ey)까지 T초에 날아가 창끝이 닿음
const ilFly=(sx,sy,ex,ey,Ll,h,dl,T,o={})=>{const an=Math.atan2(ey-sy,ex-sx),d=Math.max(10,Math.hypot(ex-sx,ey-sy)-Ll*.5),c=Math.cos(an),s=Math.sin(an);ilL(sx-c*Ll*.5,sy-s*Ll*.5,an,Ll*.6,Ll*1.15,h,dl,T+(o.stay||.03),{gt:T,vx:c*d/T,vy:s*d/T,mT:T,flick:1,fout:.03,...o});return an};
// 경로 위 적(화면 좌표 두 점 사이)
const ilPath=(sx,sy,ex,ey,W)=>{const a=Math.atan2((ey-sy)/.85,ex-sx),L=Math.hypot(ex-sx,(ey-sy)/.85);return ilLine(sx,sy,a,L,W)};

// 랜스 6: 연발 — 바닥에 금빛 궤도가 먼저 깔림 → 같은 줄로 창 세 자루가 연달아 쏘아짐(작게, 작게, 크게, 살짝씩 어긋남) → 세 번째 큰 창이 끝에서 터짐
FD.il6=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=300*K,mx=p.x,my=p.y-18,B=.3,ex=mx+ca*L,ey=my+sa*L*.85,nx=-Math.sin(aa),ny=Math.cos(aa),Ls=Math.hypot(ca*L,sa*L*.85);ilCharge(mx,my,K,B,.9);
 ilGlow(mx,my,ca,sa,L,aa,K,.06,B+.55,.45);ilCrawl(mx,my,ca,sa,L,K,.08,B,5,8);
 [[-13,56,170,10,.12],[13,60,180,10,.12],[0,100,250,18,.13]].forEach(([off,h,Ll,dm,T],k)=>{const d=B+k*.14+(k===2?.05:0),ox=nx*off*K,oy=ny*off*K;
  ilFly(mx+ox,my+oy,ex+ox,ey+oy,Ll*K,h*K,d,T,{stay:k===2?.1:.03,fout:k===2?.08:.03});at(d,()=>{ilDisc(mx+ox,my+oy,aa,K,0,.12,k===2?1.1:.7);fuShake(1)});
  kImg('ibeam_g',mx+ca*L*.5+ox,my+sa*L*.5*.85+oy,Ls,(k===2?74:40)*K,d+T*.5,.24,{blend:'lighter',ang:aa,kx:k%2?-1:1,a:k===2?.8:.55,fin:.04,fout:.18});
  ilLine(mx,my,a,L,(k===2?56:44)*K).forEach(([e,u],i)=>{const dd=d+T*u;at(dd,()=>ilHit(e.x,e.y-12,K,k===2?.6:.4));kHitD(e,mx+ca*L*u-ox,my+sa*L*u*.85-oy,k===2?34:12,dd,dm*P,PIL.col)});
  if(k<2)at(d+T,()=>ilHit(ex+ox,ey+oy,K,.6));else{ilCrawl(mx,my,ca,sa,L,K,d+.03,.35,7,16);ilEnd(ex,ey,K,P,d+T+.02,1.15,24*P,52)}})};

// 랜스 7: 창벽 — 요원 앞 바닥에서 금빛 창이 가로로 줄지어 솟구침 → 창 줄이 네 번에 걸쳐 앞으로 전진하며 솟고(뒤 줄은 스러짐) 적을 앞으로 떠밀어 냄 → 마지막 줄이 가장 크게 솟으며 방전
FD.il7=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),mx=p.x,my=p.y,B=.16,nx=-sa,ny=ca;
 kS('flare_01',PIL.col,mx,my+10,200*K,0,B+.1,{ground:1,sy:.45,s0:60*K,a:.5,fin:.1,fout:.08});
 for(let r=0;r<4;r++){const dist=(60+r*58)*K,d=B+r*.16,last=r===3,n=last?6:5,cxr=mx+ca*dist,cyr=my+sa*dist*.85,W=(last?70:54)*K;
  for(let i=0;i<n;i++){const o=(i-(n-1)/2),px=cxr+nx*o*W*.62+rnd(-5,5)*K,py=cyr+ny*o*W*.62*.85+rnd(-4,4)*K,dd=d+Math.abs(o)*.018,len=(last?215:150)*K*rnd(.8,1.15),lean=-Math.PI/2+ca*.28+o*.07;
   ilL(px,py+6,lean,len*.12,len,(last?62:46)*K,dd,last?.42:.3,{gt:.08,flick:1,fout:last?.16:.12});kS('flare_01',PIL.col,px,py+6,(last?120:84)*K,dd,.3,{ground:1,sy:.45,a:.5,fin:.03,fout:.2});
   at(dd,()=>{kSpray(px,py,3,-Math.PI/2,.5,360,PIL.lt,0,{life:.25,L:6,g:520});kS('scorch_03','#0c0602',px,py+8,(last?70:50)*K,0,1.3,{ground:1,blend:'source-over',ang:rnd(0,TAU),sy:.45,a:.45,fin:.04,fout:.8})})}
  at(d,()=>{fuShake(1);const hw=n*W*.36;for(const e of live()){const dx=e.x-cxr,dy=(e.y-cyr)/.85,f=dx*ca+dy*sa,s=dx*nx+dy*ny;if(Math.abs(f)<46*K&&Math.abs(s)<hw){ilHit(e.x,e.y-12,K,last?.6:.42);kHitD(e,e.x-ca*20,e.y-sa*20,last?56:36,.02,(last?22:12)*P,PIL.col)}}});
  if(r<3)for(let j=0;j<2;j++)at(d+.04+j*.04,()=>{const o1=rnd(-1,1)*W*1.2,o2=rnd(-1,1)*W*1.2;xZap({x:cxr+nx*o1,y:cyr+ny*o1*.85-10},{x:cxr+ca*58*K+nx*o2,y:cyr+sa*58*K*.85+ny*o2*.85-10},2.8*K,PIL,0,.08,{hq:1,n:1,br:1,light:0})});
  else at(d+.06,()=>{hitStopFx(80);for(let i=0;i<3;i++)ilHit(cxr+nx*(i-1)*W*1.1,cyr+ny*(i-1)*W*1.1*.85-50*K,K,i===1?.95:.7)})}};

// 랜스 8: 호위 창 — 요원 둘레에 창 네 자루가 차례로 맺혀 창끝을 표적으로 돌림 → 한 자루씩 번갈아 쏘아져 제각기 다른 길로 줄 끝에 모여듦 → 네 번째가 꽂히는 순간 모인 자리에서 방전
FD.il8=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=185*K,mx=p.x,my=p.y-18,ex=mx+ca*L,ey=my+sa*L*.85,B=.46,G=.09,T=.12,RAD=74*K,M={x:mx,y:my,e:p};
 // 조짐: 손에 금빛이 모임(작게)
 kS('flare_01',PIL.col,mx,my,120*K,0,B*.8,{s0:26*K,a:.4,fin:.18,fout:.08});for(let i=0;i<8;i++){const an=rnd(0,TAU),r=rnd(50,90)*K,d=i*.02,TT=.2;kS('spark_05',i%2?PIL.lt:PIL.mid,mx+Math.cos(an)*r,my+Math.sin(an)*r*.85,rnd(8,14)*K,d,TT,{vx:-Math.cos(an)*r/TT,vy:-Math.sin(an)*r*.85/TT,a:.9,fin:.04,fout:.04})}
 [-1.3,1.3,-.52,.52].forEach((off,k)=>{const big=k===3,fa=aa+Math.PI+off,sx=mx+Math.cos(fa)*RAD,sy=my+Math.sin(fa)*RAD*.85-12*K,d0=.05+k*.06,dl=B+k*G+(big?.07:0),an=Math.atan2(ey-sy,ex-sx),c=Math.cos(an),s2=Math.sin(an),Ll=(big?132:104)*K,hh=(big?46:34)*K,pb=16*K,px=sx-c*pb,py=sy-s2*pb;
  // 맺힘: 손에서 튄 전기가 닿은 자리에 불씨가 켜지고(작게) → 불씨가 창으로 자라며 → 바깥을 보던 창끝이 표적 쪽으로 돌아 겨눔 → 쏘기 직전 뒤로 당겨짐
  at(d0,()=>{xZap(M,{x:sx,y:sy},2.4*K,PIL,0,.07,{hq:1,n:1,br:0,light:0});kS('flare_01',PIL.lt,sx,sy,30*K,0,.14,{s0:6*K,a:.6,fout:.1});ilSp(sx,sy,4,fa,1.2,130,PIL.lt,.2,18*K)});
  ilL(sx,sy,an,Ll*.12,Ll,hh,d0+.02,dl-d0-.02,{ctr:1,gt:.3,gp:1.5,fin:.05,flick:1,a0:fa,rT:.06,rD:.22,pb,pbT:.08,bob:1.6*K});
  // 발사: 쏜 자리에 납작한 섬광과 뒤로 튀는 불티 → 창이 잔상을 끌며 날아감 → 지나간 줄에 잔전기가 지지직
  at(dl,()=>{ilDisc(px,py,an,K,0,.08,big?.55:.38);ilSp(px,py,big?7:4,an+Math.PI,.7,240,PIL.mid,.22,30*K);if(big)fuShake(1)});
  ilL(px-c*Ll*.5,py-s2*Ll*.5,an,Ll,Ll*1.3,hh,dl,T+.06,{gt:T,gp:1.5,vx:c*Math.max(10,Math.hypot(ex-px,ey-py)-Ll*.8)/T,vy:s2*Math.max(10,Math.hypot(ex-px,ey-py)-Ll*.8)/T,mT:T,flick:1,fout:.07});
  ilCrawl(px,py,Math.cos(Math.atan2((ey-py)/.85,ex-px)),Math.sin(Math.atan2((ey-py)/.85,ex-px)),Math.hypot(ex-px,(ey-py)/.85),K,dl+T*.5,.16,big?4:2,10);
  ilPath(px,py,ex,ey,(big?52:40)*K).forEach(([e,u])=>{const dd=dl+T*u;at(dd,()=>ilHit2(e.x,e.y-12,K,big?.5:.36,an));kHitD(e,px+(ex-px)*u+(k%2?8:-8),py+(ey-py)*u,big?20:12,dd,(big?12:8)*P,PIL.col)});
  // 집결: 꽂힐 때마다 섬광이 한 단계씩 커짐(작은 것에서 큰 것으로)
  if(!big)at(dl+T,()=>{ilHit2(ex+rnd(-8,8)*K,ey+rnd(-8,8)*K,K,.4+k*.13,an);fdHit(ex,ey,70*K,0,10*P,PIL.col)})});
 const E=B+3*G+.07+T+.01;at(E,()=>{ilHit2(ex,ey,K,1.2);fdHit(ex,ey,125*K,0,26*P,PIL.col);fuShake(1);hitStopFx(90);const used=new Set();for(let i=0;i<5;i++){const e=nearOf(ex,ey,190*K,used);if(!e)break;used.add(e);xZap({x:ex,y:ey},{x:e.x,y:e.y-12,e},4.5*K,PIL,i*.02,.14,{hq:1,n:1,br:2,light:.6});at(i*.02+.03,()=>ilHit2(e.x,e.y-12,K,.45,Math.atan2(e.y-ey,e.x-ex)));kHitD(e,ex,ey,56,i*.02+.03,26*P*.45,PIL.col)}});fdKb(ex,ey,120*K,56*.6,E+.02);
 // 여운: 꽂힌 자리에 잔전기가 남아 튀고 불티가 천천히 떠오름
 for(let i=0;i<4;i++)at(E+.1+i*.07,()=>{const an=rnd(0,TAU),r=rnd(30,70)*K;xZap({x:ex,y:ey},{x:ex+Math.cos(an)*r,y:ey+Math.sin(an)*r*.85},2.4*K,PIL,0,.07,{hq:1,n:1,br:1,light:0})});at(E+.05,()=>ilSp(ex,ey,8,-Math.PI/2,1.3,70,PIL.mid,.55,16*K,.05))};

// 랜스 9: 강하와 역류 — 줄 끝 하늘에서 거대한 창 한 자루가 내리꽂힘(둘레 적을 밀어냄) → 박힌 창에서 방전이 줄을 타고 요원 쪽으로 거슬러 달리며 줄 위 적을 차례로 터뜨려 양옆으로 튕겨 냄 → 창이 스러짐
FD.il9=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),aa=psAng(a),L=135*K,mx=p.x,my=p.y-18,ex=mx+ca*L,ey=my+sa*L*.85+16,B=.3,T=.13,sd=ca>=0?1:-1,fa=Math.PI/2+sd*.22,fx=Math.cos(fa),fy=Math.sin(fa),Ll=400*K;
 kS('flare_01',PIL.col,mx,my-26*K,130*K,0,B,{s0:30*K,a:.55,fin:.15,fout:.06});kS('circle_05',PIL.col,ex,ey,220*K,0,B+T,{ground:1,sy:.45,s0:60*K,a:.4,fin:.2,fout:.03});kS('flare_01',PIL.col,ex-fx*380*K,ey-fy*380*K,420*K,.05,B+T,{sy:.35,a:.35,fin:.15,fout:.1});
 ilL(ex-fx*640*K,ey-fy*640*K,fa,Ll,Ll,130*K,B,T,{tip:1,vx:fx*640*K/T,vy:fy*640*K/T,fin:.03});const H=.62;ilL(ex,ey,fa,Ll*.9,Ll*.9,120*K,B+T,H,{tip:1,flick:1,jit:1,fout:.16});
 at(B+T,()=>{ilHit(ex,ey-8,K,.85);fdHit(ex,ey,125*K,0,24*P,PIL.col);fuShake(1);hitStopFx(90);kSpray(ex,ey,12,-Math.PI/2,1.3,520,PIL.lt,0,{life:.35,L:8,g:700})});fdKb(ex,ey,120*K,48,B+T+.02);
 const N=4,S0=B+T+.16,pts=[];for(let i=0;i<=N;i++){const u=1-i/N*.92;pts.push({x:mx+ca*L*u+rnd(-9,9)*K,y:my+sa*L*u*.85+rnd(-7,7)*K+(i?10:0)})}
 for(let i=0;i<N;i++){const d=S0+i*.045;xZap(pts[i],pts[i+1],(5.2-i*.3)*K,PIL,d,.13,{hq:1,n:1,br:2,light:0});xZap(pts[i],pts[i+1],3*K,PIL,d+.07,.08,{hq:1,wk:1.3,n:1,br:1,light:0});at(d+.03,()=>{kS('flare_01',PIL.col,pts[i+1].x,pts[i+1].y,110*K,0,.25,{ground:1,sy:.45,a:.45,fout:.2});if(i%2)ilHit(pts[i+1].x,pts[i+1].y-8,K,.42)})}
 ilGlow(mx,my,ca,sa,L,aa,K,S0,.6,.4);
 ilLine(mx,my,a,L,54*K).forEach(([e,u],i)=>{const d=S0+(1-u)/.92*N*.045+.03;at(d,()=>ilHit(e.x,e.y-12,K,.6));kHitD(e,mx+ca*L*u+(i%2?5:-5),my+sa*L*u*.85+(i%2?-5:5),38,d,17*P,PIL.col)});
 at(S0+N*.045+.05,()=>{ilHit(mx+ca*24*K,my+sa*24*K,K,.7);fuShake(1)})};

// 랜스 10: 교차 관통 — 손에서 번개가 양옆 뒤로 튀어 창 두 자루가 맺힘 → 두 창이 표적 자리에서 엇갈리며 가위처럼 꿰뚫음 → 엇갈린 자리에 금빛 이온 덩이가 맺혔다가 터져 둘레 적에게 번개가 튀고 밀려남
FD.il10=()=>{const t=ilT(),K=FK*1.25,P=FP,a=t.a,ca=Math.cos(a),sa=Math.sin(a),mx=p.x,my=p.y-18,D=190*K,cx=mx+ca*D,cy=my+sa*D*.85,B=.34,T=.16,Ll=200*K,R1=250*K;
 kS('flare_01',PIL.col,mx,my,150*K,0,B,{s0:40*K,a:.5,fin:.15,fout:.05});kS('circle_05',PIL.col,cx,cy+14,170*K,.1,B+T,{ground:1,sy:.45,s0:50*K,a:.35,fin:.15,fout:.05});
 [1,-1].forEach((sg,k)=>{const an=a+Math.PI+sg*.62,sx=cx+Math.cos(an)*R1,sy=cy+Math.sin(an)*R1*.85,tx=cx-Math.cos(an)*R1*.8,ty=cy-Math.sin(an)*R1*.8*.85,sc=Math.atan2(ty-sy,tx-sx);
  at(.04+k*.05,()=>{xZap({x:mx,y:my,e:p},{x:sx,y:sy},3.2*K,PIL,0,.1,{hq:1,n:1,br:1,light:0});kS('flare_01','#ffffff',sx,sy,80*K,.04,.1,{a:.8,fout:.07})});
  ilL(sx-Math.cos(sc)*Ll*.5,sy-Math.sin(sc)*Ll*.5,sc,Ll*.15,Ll,58*K,.1+k*.05,B-.1-k*.05,{gt:.16,fin:.06,flick:1,jit:.8});
  ilFly(sx,sy,tx,ty,Ll*1.1,74*K,B,T,{stay:.04});at(B,()=>ilDisc(sx,sy,sc,K,0,.12,.8));
  kImg('ibeam_g',(sx+tx)/2,(sy+ty)/2,Math.hypot(tx-sx,ty-sy),54*K,B+T*.45,.26,{blend:'lighter',ang:sc,kx:k?-1:1,a:.7,fin:.04,fout:.2});
  ilPath(sx,sy,tx,ty,46*K).forEach(([e,u],i)=>{const dd=B+T*u;at(dd,()=>ilHit(e.x,e.y-12,K,.5));kHitD(e,sx+(tx-sx)*u,sy+(ty-sy)*u+(sg*6),22,dd,15*P,PIL.col)});at(B+T,()=>ilHit(tx,ty,K,.55))});
 const X=B+T*.52;at(B,()=>fuShake(1));at(X,()=>{kS('flare_01','#ffffff',cx,cy,90*K,0,.28,{s0:20*K,a:.85,ease:1.4,fout:.05});kS('flare_01',PIL.col,cx,cy,230*K,0,.3,{s0:60*K,a:.6,ease:1.4,fout:.06});for(let i=0;i<5;i++)at(i*.05,()=>{const an=rnd(0,TAU),r=rnd(30,60)*K;xZap({x:cx,y:cy},{x:cx+Math.cos(an)*r,y:cy+Math.sin(an)*r},2.8*K,PIL,0,.07,{hq:1,n:1,br:0,light:0})})});
 ilEnd(cx,cy,K,P,X+.28,1.25,26*P,58)};
window.__fd3=FD;window.__fdR=R;window.__arc=arcThru;window.__live=live;try{window.__SKS=()=>SK.stats;window.__fsOK=()=>typeof FIRE_SHEET!=='undefined'&&FIRE_OK;window.__SKL=()=>SK.list.length;window.__SKK=()=>{const m={};for(const e of SK.list){const k=e.k+(e.tex?":"+e.tex:"");m[k]=(m[k]||0)+1}return m}}catch(_){}window.__fdx={xTornado,xWcut,xThorn,xEMoon,xFlash,xSlash,xCut,xGash,xClaw,xXg,xSplat,xMaw,xRift,xTwister,xBeam,xMoon,xTear,xImpact,xHits,fdHit,rS};
try{window.__kTint=kTint}catch(_){}
