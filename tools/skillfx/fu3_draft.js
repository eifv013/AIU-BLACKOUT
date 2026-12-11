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
FD.sc2=()=>{const t=fdT(),K=FK*1.25,P=FP,mx=t.x,my=t.y-230*K;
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
 if(!o.sd){o.sd=[];const mk=(n,dk,dir,w)=>{for(let k=0;k<n;k++){const t0=k/n*TAU+rnd(-.3,.3);for(let i=0;i<20;i++){const u=(i+rnd(0,.6))/20;o.sd.push({u,t0,dk,dir,tex:['smoke_08','smoke_07','smoke_10','smoke_04'][(i+k)%4],a0:rnd(-.3,.3),s:rnd(.8,1.15)*w})}}};mk(4,0,1,1);mk(3,1,-.8,1.35);for(let k=0;k<3;k++){const t0=k/3*TAU;for(let i=0;i<9;i++)o.sd.push({u:.74+i*.025,t0:t0+i*.35,dk:0,dir:1,top:1,tex:['smoke_08','smoke_10','smoke_07'][i%3],a0:rnd(-.3,.3),s:1})}}
 const SD=o.sd.map(z=>{const u=z.u,r=rad(u),th=z.t0+o.spin*age*z.dir+(o.turns||2.2)*TAU*u*z.dir,d=Math.cos(th),x=cxu(u)+Math.sin(th)*r,y=o.y-H*u+d*r*.26,ang=Math.atan2(-Math.sin(th)*r*.26*z.dir-H*.03,d*r*z.dir+1e-3),fade=ss01(u/.15)*ss01((1-u)/.12);return {z,x,y,d,ang,S:r*1.02*z.s+8,u,fade}}).sort((a,b)=>a.d-b.d);
 const strand=(p)=>{const fr=p.d>0,col=p.z.dk?(fr?'#010206':'#000104'):(fr?(p.d>.6?'#c8e0ff':p.d>.25?'#5f94ff':'#2450c8'):'#0c1e50'),t=kTint(p.z.tex,col);if(!t)return;
  c.save();c.translate(p.x,p.y);c.rotate(p.ang+p.z.a0*.3);c.globalCompositeOperation='source-over';c.globalAlpha=clamp(f*p.fade*(p.z.dk?(fr?.95:.7):(fr?.55+.4*p.d:.5))*(fr?1:clamp((.85-p.u)/.3,0,1)),0,1);c.drawImage(t,-p.S*1.25,-p.S*.42,p.S*2.5,p.S*.84);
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
 // 꼭대기: 둥글게 휘감아 도는 연기 원판(위로 갈수록 넓어진 깔때기 입구)
 rS('smoke_08','#3a64c8',x,y-H*.97,R1*2.3,dl+.4,dur-.35,{sy:.32,spin:-6,a:.55,fin:.35,fout:.4,s0:R1*1.6});rS('twirl_02','#7ea8ff',x,y-H*.97,R1*2.1,dl+.42,dur-.37,{sy:.3,spin:-8,a:.5,fin:.35,fout:.4,s0:R1*1.5});rS('smoke_10','#cfe2ff',x,y-H*.95,R1*1.6,dl+.44,dur-.39,{sy:.3,spin:-10,ang:1.3,a:.4,fin:.35,fout:.4,s0:R1*1.2});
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
window.__fd3=FD;window.__fdR=R;window.__arc=arcThru;window.__live=live;try{window.__SKL=()=>SK.list.length;window.__SKK=()=>{const m={};for(const e of SK.list){const k=e.k+(e.tex?":"+e.tex:"");m[k]=(m[k]||0)+1}return m}}catch(_){}window.__fdx={xTornado,xWcut,xThorn,xEMoon,xFlash,xSlash,xCut,xGash,xClaw,xXg,xSplat,xMaw,xRift,xTwister,xBeam,xMoon,xTear,xImpact,xHits,fdHit,rS};
try{window.__kTint=kTint}catch(_){}
