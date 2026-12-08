
/* ===== 갈래 융합 39종 연출 시안(2026-12-09, 실험실 전용) =====
   원칙: 재료 두 스킬의 진화 갈래 연출(이미 다듬어 승인된 부품)을 한 장면으로 엮음.
   - 융합끼리 같은 짜임을 돌려쓰지 않음: 장면마다 순서(예고 → 본타 → 여파)와 자리(요원/표적/적마다)가 다름
   - 선, 원형 테두리, 화면 전체 어둡게 하기 없음. 흔들림은 1 이하
   - 시안이라 피해 판정은 없음(보기만) */
(function(){
const BC={rifle:'#ffd27a',shield:'#b1c6d7',halo:'#f1d98f',scan:'#7bdfd9',break:'#d7a1a1',echo:'#aab4ff',flame:'#ff8a3a',anchor:'#d8b48b',fire:'#ff8749',bolt:'#e9d570',ice:'#88eaff',blade:'#e6a1ff',gravity:'#b48cff'};
const A=(o)=>add({t:3,...o});                       // 융합 단계 크기(t:3)로 추가
const live=()=>enemies.filter(e=>e.hp>0);
const near=(x,y,R,n)=>live().filter(e=>Math.hypot(e.x-x,e.y-y)<R).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
// 표적: 가장 가까운 적(없으면 요원 앞 170px)
function tgt(){const e=near(p.x,p.y,360,1)[0];if(e)return {x:e.x,y:e.y,e};const a=rnd(0,TAU);return {x:p.x+Math.cos(a)*170,y:p.y+Math.sin(a)*150,e:null}}
const angTo=(x,y)=>Math.atan2(y-p.y,x-p.x);
// 표적 둘레에 흩어진 지점(적이 모자랄 때 채움)
function spots(x,y,R,n){const es=near(x,y,R,n).map(e=>({x:e.x,y:e.y,e}));while(es.length<n){const a=rnd(0,TAU),d=rnd(.3,1)*R;es.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.85,e:null})}return es}
const later=(s,f)=>setTimeout(()=>{try{f()}catch(err){console.warn('fubr',err)}},s*1000);
const hit=(ms)=>{try{hitStopFx(ms)}catch(_){}};
const shk=v=>{shake=Math.max(shake,v)};
const jpts=(x,y,R,n)=>{const pts=[],a0=rnd(0,TAU);for(let i=0;i<n;i++){const a=a0+i*2.39996+rnd(-.25,.25),d=(.22+.78*Math.sqrt((i*.618+Math.random()*.3)%1))*R;pts.push({e:null,x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,t:.3+i*.06})}return pts};
const iceMarks=(x,y,R)=>spots(x,y,R,10).map(s=>({e:s.e||{hp:1,x:s.x,y:s.y,r:10},x:s.x,y:s.y,d:Math.min(1,Math.hypot(s.x-x,s.y-y)/R),s:.85+.3*Math.random(),rot:rnd(-.35,.35)}));
const prisonMarks=(x,y,R)=>spots(x,y,R,10).map(s=>({e:s.e||{hp:1,x:s.x,y:s.y,r:10},x:s.x,ph:rnd(0,TAU)}));
// 파동(선 없는 울림): 가운데가 비고 바깥으로 갈수록 옅어지는 넓은 빛 안개가 번져 나감. 테두리 선 없음. 알갱이가 함께 밀려 나감
R.brPulse=(c,o,q,age)=>{const T=o.T||.55,u=clamp(age/T,0,1),e=1-Math.pow(1-u,2.4),fade=clamp((o.dur-age)/(o.dur-T*.6),0,1);if(fade<=.01)return;
  const rr=Math.max(6,o.r*(o.inv?1-e*.85:.15+e*.85)),a=(o.am||.5)*fade*(o.inv?clamp(age/.15,0,1):1);c.save();c.globalCompositeOperation='lighter';c.translate(o.x,o.y);c.scale(1,.82);
  const g=c.createRadialGradient(0,0,rr*.25,0,0,rr);g.addColorStop(0,rgba(o.color,0));g.addColorStop(.45,rgba(o.color,a*.3));g.addColorStop(.78,rgba(o.color,a*.75));g.addColorStop(.9,rgba('#ffffff',a*.25));g.addColorStop(1,rgba(o.color,0));
  c.fillStyle=g;c.beginPath();c.arc(0,0,rr,0,TAU);c.fill();
  if(age<.2){const k=1-age/.2;const g2=c.createRadialGradient(0,0,0,0,0,o.r*.35);g2.addColorStop(0,rgba('#ffffff',.5*k*(o.am||.5)));g2.addColorStop(1,rgba(o.color,0));c.fillStyle=g2;c.beginPath();c.arc(0,0,o.r*.35,0,TAU);c.fill()}
  c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1};
const P=(x,y,r,dl,col,o={})=>{add({t:3,k:'brPulse',x,y,r,T:o.T||.55,dur:o.dur||1,am:Math.min(1,(o.am||.55)*1.6),inv:!!o.inv,delay:dl||0,color:col});later(dl||0,()=>{try{sparks(x,y,col,o.n||14,r*(o.inv?-1.2:1.6),{life:.6,size:1.4})}catch(_){}})};
const F={};
// 1 반향탄(도탄 사격 + 반향 파동): 탄이 적에서 적으로 튈 때마다 맞은 자리에서 잔향이 울리고, 마지막 적에서 큰 울림
F[1]=()=>{const t=tgt();let px=p.x,py=p.y;const hops=spots(t.x,t.y,260,6);hops.forEach((h,i)=>{const d=i*.11;A({k:'shot',x:px,y:py,x2:h.x,y2:h.y,kind:'snipe',muz:!i,r:20,dur:.5,delay:d,color:BC.rifle});A({k:'chip',x:h.x,y:h.y,r:12,dur:.22,delay:d+.05,color:BC.rifle,a:rnd(0,TAU)});px=h.x;py=h.y});
  const L=hops[hops.length-1];hops.forEach((h,i)=>P(h.x,h.y,46,i*.11+.05,BC.echo,{am:.45,n:6}));P(L.x,L.y,150,.72,BC.echo,{am:.7,T:.6,dur:1.2,n:20});later(.72,()=>{hit(28);shk(.8)})};
// 2 락온(조준 저격 + 탐지 파동): 탐지 파면이 쓸고 지나가며 적 넷을 붙잡음 → 조준선 넷 → 큰 저격 넷이 차례로
F[2]=()=>{P(p.x,p.y,200,0,BC.scan,{am:.45,T:.45});const ts=spots(p.x,p.y,320,4);
  ts.forEach((s,i)=>{A({k:'sight',x:p.x,y:p.y,x2:s.x,y2:s.y,r:0,ref:s.e,dur:.5+i*.12,delay:.4+i*.05,color:BC.scan});A({k:'shot',x:p.x,y:p.y,x2:s.x,y2:s.y,kind:'snipe',muz:true,r:22,dur:.62,delay:.9+i*.14,color:BC.rifle});P(s.x,s.y,60,.95+i*.14,BC.scan,{am:.6,T:.25,dur:.6,n:8})});later(.9,()=>hit(30))};
// 3 소이 연사(연발 저격 + 화염탄): 부채꼴로 쏟아지는 연사, 박힌 자리마다 불씨 → 앞쪽에 불바다가 이어 붙음
F[3]=()=>{const t=tgt(),a=angTo(t.x,t.y);for(let i=0;i<9;i++){const an=a+(i/8-.5)*.9,d=rnd(150,240),x=p.x+Math.cos(an)*d,y=p.y+Math.sin(an)*d*.85,dl=i*.06;
  A({k:'shot',x:p.x,y:p.y,x2:x,y2:y,kind:'rapid',muz:i%2===0,r:18,dur:.34,delay:dl,color:BC.rifle});if(i%2===0)A({k:'burn',x,y,r:46,dur:1.6,delay:dl+.05,color:BC.fire})}
  A({k:'fireblast',x:t.x,y:t.y,r:70,dur:1.1,delay:.6,color:BC.fire});later(.6,()=>shk(.8))};
// 4 심판 광륜(심판의 빛 + 광휘 파동): 표적 위로 빛기둥 → 둘레에 빛 벼락이 쏟아짐 → 마지막에 가운데서 광휘가 한 번에 터짐
F[4]=()=>{const t=tgt(),R=170;A({k:'hpillar',x:t.x,y:t.y,r:R*.6,H:.1,T:.5,dur:1.2,color:BC.halo});A({k:'judge',x:t.x,y:t.y,r:R,br:R*.42,pts:jpts(t.x,t.y,R,14),hold:.3,dur:.3+14*.06+.7,delay:.15,color:BC.shield});
  A({k:'hnova',x:t.x,y:t.y,r:R*1.05,dur:1.1,delay:1.15,color:BC.halo});later(1.2,()=>{hit(34);shk(1)})};
// 5 울림 성역(성역 선포 + 반향 파동): 발밑에 성역이 깔리고, 성역 위에서 잔향이 세 번 울리며 적을 밀어냄
F[5]=()=>{A({k:'sanct',x:p.x,y:p.y,r:175,T:1.9,dur:2.4,color:BC.shield});for(let i=0;i<3;i++)P(p.x,p.y,170+i*25,.45+i*.45,BC.echo,{am:.5,T:.5})};
// 6 역습 강타(반격 전술 + 파쇄 강타): 막아 낸 반동을 모아 → 앞으로 내리찍어 구덩이 → 돌 파편이 부채꼴로 튀어 나감
F[6]=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'revenge',x:p.x,y:p.y,ang:a,r:150,hold:.26,dur:1,color:BC.shield});const x=p.x+Math.cos(a)*120,y=p.y+Math.sin(a)*100;
  A({k:'crater',x,y,r:95,dur:1.5,delay:.42,color:BC.break});A({k:'debris',x:p.x,y:p.y,r:260,dur:.42,delay:.5,color:BC.break});later(.42,()=>{try{rocks(x,y,30,'#6e6474',12,1.1);dust(x,y,50,8)}catch(_){}hit(34);shk(1)})};
// 7 정화의 채찍(정화 광휘 + 화염 채찍): 채찍이 두 번 휘감아 금빛 불길을 남기고 → 그 불길이 모였다가 정화의 빛으로 터짐
F[7]=()=>{const t=tgt(),a=angTo(t.x,t.y);wLash(a-1,1,160,0,{K:1.2,sp:.95,linger:.5});wLash(a+1,-1,175,.22,{K:1.25,sp:.95,linger:.5,nohold:1});
  A({k:'hnova',x:p.x,y:p.y,r:170,dur:1.1,delay:.75,color:BC.halo});wRing(p.x,p.y,200,.95,{T:.55,h:42,w:24,am:.7})};
// 8 프리즘(확산 광휘 + 반향 파동): 빛의 물결이 번지다 잔향에 부딪혀 세 갈래 빛살(금, 청록, 보라)로 갈라져 적을 꿰뚫음
F[8]=()=>{A({k:'hwave',x:p.x,y:p.y,r:180,dur:1.2,color:BC.halo});P(p.x,p.y,160,.3,BC.echo,{am:.5});const cs=['#ffe08a','#7bdfd9','#c7a0ff'];
  spots(p.x,p.y,330,6).forEach((s,i)=>A({k:'shot',x:p.x,y:p.y,x2:s.x,y2:s.y,kind:'snipe',muz:false,r:18,dur:.55,delay:.6+(i%3)*.07,color:cs[i%3]}));later(.6,()=>hit(24))};
// 9 천뢰 강림(광휘 강림 + 연쇄 번개): 빛기둥과 보주가 내려와 둘레를 돌다 → 보주마다 벼락이 내리꽂히고 → 벼락끼리 전류로 이어짐
F[9]=()=>{const R=150;A({k:'hpillar',x:p.x,y:p.y,r:R*.8,H:.1,T:.5,dur:1.1,color:BC.halo});A({k:'horb',x:p.x,y:p.y,r:R,n:5,T1:.3,T2:.45,br:R*.42,dur:1.35,color:BC.halo});
  const pts=[];for(let i=0;i<5;i++){const an=i/5*TAU+rnd(-.2,.2),x=p.x+Math.cos(an)*R*1.05,y=p.y+Math.sin(an)*R*.9;pts.push([x,y]);A({k:'thunder',x,y,r:46,dur:.55,delay:.8+i*.06,color:BC.bolt})}
  A({k:'chainflash',x:pts[0][0],y:pts[0][1],pts:[...pts,pts[0]],r:300,dur:.4,delay:1.15,color:BC.bolt});later(.8,()=>{hit(30);shk(1)})};
// 10 사냥 궤도(탐지 선회 + 차원 검격): 탐지 구슬이 둘레를 돌며 적을 찾고 → 찾은 적마다 보랏빛 칼자국이 그어짐
F[10]=()=>{const R=150,t=tgt();A({k:'sorbit',x:p.x,y:p.y,r:R,n:4,fl:.2,T:.7,br:R*.33,er:R*.7,a0:rnd(0,TAU),tx:t.x,ty:t.y,dur:1.6,color:BC.scan});
  spots(p.x,p.y,260,5).forEach((s,i)=>A({t:2,k:'sever',x:s.x,y:s.y,ang:rnd(0,TAU),r:70,dur:.8,delay:.5+i*.13,color:BC.blade}));later(.5,()=>hit(22))};
// 11 소나(광역 탐지 + 반향 파동): 낮게 울리는 탐지 파면이 세 번 연달아 퍼지고, 걸린 적 자리마다 작은 잔향이 되돌아옴
F[11]=()=>{for(let i=0;i<3;i++)P(p.x,p.y,170+i*50,i*.38,i%2?BC.echo:BC.scan,{am:.55,T:.6,dur:1.1});spots(p.x,p.y,300,6).forEach((s,i)=>A({k:'sight',x:p.x,y:p.y,x2:s.x,y2:s.y,r:0,ref:s.e,dur:.35,delay:.45+i*.12,color:BC.scan}))};
// 12 정전 신호(교란 신호 + 연쇄 번개): 표적 자리에 교란장이 깔려 지직거리다 → 안에 든 적들이 한 번에 감전되어 전류로 이어짐
F[12]=()=>{const t=tgt();for(let i=0;i<4;i++)P(t.x,t.y,150,i*.25,BC.scan,{inv:true,am:.45,T:.25,dur:.35,n:6});const s=spots(t.x,t.y,150,6);
  s.forEach((q,i)=>A({k:'thunder',x:q.x,y:q.y,r:34,dur:.4,mini:true,delay:1+i*.03,color:BC.bolt}));A({k:'chainflash',x:s[0].x,y:s[0].y,pts:s.map(q=>[q.x,q.y]),r:300,dur:.4,delay:1.05,color:BC.bolt});later(1,()=>hit(28))};
// 13 파일드라이버(집중 파쇄 + 닻 강타): 표적 자리로 물이 짓눌려 모였다가 → 말뚝 박듯 내리찍어 깊은 구덩이와 물결
F[13]=()=>{const t=tgt();A({k:'implode',x:t.x,y:t.y,r:110,dur:1,color:BC.anchor});A({k:'crater',x:t.x,y:t.y,r:100,dur:1.5,delay:.55,color:BC.break});A({k:'tide',x:t.x,y:t.y,r:180,n:2,gap:.2,dur:.85,delay:.6,color:BC.anchor});
  later(.55,()=>{try{rocks(t.x,t.y,26,'#6e6474',14,1.2);dust(t.x,t.y,46,8)}catch(_){}hit(40);shk(1)})};
// 14 동토 균열(지면 균열 + 빙결 파동): 땅이 갈라져 틈에서 빛이 새다 → 틈에서 얼음 결정이 솟아 적을 붙잡음
F[14]=()=>{A({k:'plates',x:p.x,y:p.y,r:170,dur:1.6,color:BC.break});A({k:'cryo',x:p.x,y:p.y,r:190,span:.5,gap:.3,dur:2.6,marks:iceMarks(p.x,p.y,190),delay:.55,color:BC.ice})};
// 15 파편 난사(파편 사출 + 정밀 사격): 돌 파편이 앞으로 쏟아지는 사이로 탄이 파편을 쳐서 더 멀리 튕겨 보냄
F[15]=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'debris',x:p.x,y:p.y,r:270,dur:.45,color:BC.break});for(let i=0;i<6;i++){const an=a+rnd(-.4,.4),d=rnd(220,320);A({k:'shot',x:p.x,y:p.y,x2:p.x+Math.cos(an)*d,y2:p.y+Math.sin(an)*d*.85,kind:'rapid',muz:i===0,r:18,dur:.34,delay:.12+i*.07,color:BC.rifle})}later(.15,()=>shk(.8))};
// 16 공진 전류(증폭 반향 + 연쇄 번개): 잔향이 박자에 맞춰 세 번 울리고, 울릴 때마다 주변 적에게 벼락이 떨어짐
F[16]=()=>{for(let i=0;i<3;i++){P(p.x,p.y,170,i*.4,BC.echo,{am:.55,T:.4,dur:.75});spots(p.x,p.y,200,2).forEach(s=>A({k:'thunder',x:s.x,y:s.y,r:36,dur:.45,mini:true,delay:i*.4+.12,color:BC.bolt}))}later(.12,()=>hit(20))};
// 17 중력파(광역 공명 + 중력구체): 표적에 중력 구체가 열리고 → 구체가 숨 쉬듯 공명하며 둘레로 파동을 밀어냄
F[17]=()=>{const t=tgt();A({k:'singular',x:t.x,y:t.y,r:95,dur:1.5,color:BC.gravity});P(t.x,t.y,170,.55,BC.gravity,{am:.6});P(t.x,t.y,210,.95,BC.echo,{am:.5});P(t.x,t.y,240,1.35,BC.gravity,{am:.4})};
// 18 유령 신호(잔향 교란 + 탐지 파동): 잔향이 남아 흔들리는 자리에 가짜 신호가 깜빡이며 적의 시선을 끎(조준선이 이리저리 튐)
F[18]=()=>{const t=tgt();A({k:'sorbit',x:p.x,y:p.y,r:140,n:3,fl:.2,T:.9,br:40,er:100,a0:rnd(0,TAU),tx:t.x,ty:t.y,dur:1.8,color:BC.echo});const s=spots(p.x,p.y,240,5);s.forEach((q,i)=>A({k:'sight',x:p.x,y:p.y,x2:q.x,y2:q.y,r:0,ref:q.e,dur:.28,delay:.3+i*.22,color:BC.scan}))};
// 19 쇳물 낙하(멜트 + 닻 강타): 채찍이 쇳물을 끌어올려 닻처럼 무거운 덩어리로 → 내리꽂혀 물보라 대신 쇳물이 튀고 땅이 패임
F[19]=()=>{const t=tgt(),a=angTo(t.x,t.y);wLash(a-1.25,1,150,0,{K:1.2,sp:.8,T:.12,linger:.3});wOrb(t.x,t.y,40,.25,{F:.55,T:.3,H:170,pool:110});A({k:'crater',x:t.x,y:t.y,r:90,dur:1.4,delay:1.1,color:BC.flame});A({k:'tide',x:t.x,y:t.y,r:170,n:2,gap:.2,dur:.8,delay:1.15,color:'#ff9a52'});later(1.1,()=>{hit(36);shk(1)})};
// 20 네이팜(파이어스톰 + 화염탄): 회전 채찍이 불길을 퍼뜨리는 동안 하늘에서 소이탄이 흩뿌려져 바닥이 불바다로
F[20]=()=>{const a=rnd(0,TAU),d=1;for(let k=0;k<3;k++)wLash(a+k*2.09*d,d,140+k*26,k*.14,{K:1.1,sp:.9,T:.18,nohold:k>0,linger:.45});
  spots(p.x,p.y,230,7).forEach((s,i)=>{A({k:'bomblet',x:p.x,y:p.y-30,x2:s.x,y2:s.y,r:90,dur:.45,delay:.35+i*.07,color:BC.fire});A({k:'burn',x:s.x,y:s.y,r:55,dur:1.8,delay:.8+i*.07,color:BC.fire})});later(.85,()=>shk(.8))};
// 21 플라즈마(컴버션 + 연쇄 번개): 채찍이 지나간 자리에 연기가 깔리고 → 전류 한 줄기가 연기를 타고 흘러 한꺼번에 불붙음
F[21]=()=>{const t=tgt(),a=angTo(t.x,t.y),d=jSide(),T=wLash(a,d,175,0,{K:1.15,sp:1.2,linger:0});const P=wArcPts(a,d,175,1.2,9);if(d<0)P.reverse();wGasLine(P,T*.6,T+.5,.04,32);
  A({k:'chainflash',x:p.x,y:p.y,pts:[[p.x,p.y],...P.map(q=>[q.x,q.y])],r:300,dur:.4,delay:T+.45,color:BC.bolt});A({k:'thunder',x:P[P.length-1].x,y:P[P.length-1].y,r:44,dur:.5,delay:T+.85,color:BC.bolt})};
// 22 해구(수압 붕괴 + 중력구체): 물이 표적으로 짓눌려 모이는 가운데 검은 구체가 열려 → 물째로 빨려 들어가 소용돌이
F[22]=()=>{const t=tgt();A({k:'implode',x:t.x,y:t.y,r:130,dur:1.2,color:BC.anchor});A({k:'singular',x:t.x,y:t.y,r:80,dur:1.2,delay:.35,color:'#7aa0ff'});A({k:'maelstrom',x:t.x,y:t.y,r:170,dur:1.6,delay:.9,color:BC.gravity})};
// 23 고래 울음(심해 파동 + 반향 파동): 발밑에서 깊은 물결이 세 번 밀려 나가고, 그 뒤로 낮은 울림이 오래 남음
F[23]=()=>{A({k:'implode',x:p.x,y:p.y,r:120,dur:1,color:'#6f9cc8'});for(let i=0;i<3;i++)P(p.x,p.y,220+i*30,.55+i*.4,'#6f9cc8',{am:.6,T:.7,dur:1.2,n:10});later(.55,()=>shk(.8))};
// 24 빙하 해일(해일 + 빙결 파동): 큰 물결이 앞으로 달려가다 → 끝에서 그대로 얼어붙어 얼음 창이 솟음
F[24]=()=>{const t=tgt(),a=angTo(t.x,t.y),R=260;A({k:'tsunami',x:p.x,y:p.y,ang:a,half:.85,r:R,n:1,gap:.3,dur:.85,color:'#9fe6ff'});
  for(let i=0;i<5;i++){const an=a+(i/4-.5)*1.3,x=p.x+Math.cos(an)*R*.92,y=p.y+Math.sin(an)*R*.8;A({k:'lance',x,y,cx:p.x,r:34,big:i===2,dur:1.6,delay:.6+i*.05,color:BC.ice})}};
// 25 벙커 버스터(고폭 탄두 + 파쇄 강타): 탄두가 땅속까지 박혀 땅이 들썩이고 → 한 박자 늦게 아래에서 폭발이 치솟음
F[25]=()=>{const t=tgt();A({k:'crater',x:t.x,y:t.y,r:85,dur:1.5,color:BC.break});later(.05,()=>{try{dust(t.x,t.y,40,8)}catch(_){}});A({k:'fireblast',x:t.x,y:t.y,r:95,big:true,dur:1.25,delay:.5,color:BC.fire});A({k:'burn',x:t.x,y:t.y,r:120,dur:1.8,delay:.6,color:BC.fire});later(.5,()=>{try{rocks(t.x,t.y,30,'#6e6474',14,1.3)}catch(_){}hit(40);shk(1)})};
// 26 연쇄 화폭(확산 폭발 + 화염 채찍): 채찍 끝이 닿은 적이 터지고, 그 불이 옆 적으로 번지며 연달아 폭발
F[26]=()=>{const t=tgt(),a=angTo(t.x,t.y);wLash(a,1,185,0,{K:1.2,sp:.7,T:.12,tip:40,linger:.3});let px=t.x,py=t.y;spots(t.x,t.y,230,5).forEach((s,i)=>{A({k:'fireblast',x:s.x,y:s.y,r:52-i*3,dur:.9,delay:.25+i*.14,color:BC.fire});px=s.x;py=s.y})};
// 27 집속탄(분열 폭탄 + 탐지 파동): 탐지 파면이 적을 표시하고 → 하늘에서 떨어진 모탄이 갈라져 표시한 적마다 자탄이 떨어짐
F[27]=()=>{P(p.x,p.y,220,0,BC.scan,{am:.45});const s=spots(p.x,p.y,280,6);s.forEach((q,i)=>{A({k:'sight',x:p.x,y:p.y,x2:q.x,y2:q.y,r:0,ref:q.e,dur:.4,delay:.35,color:BC.scan});A({k:'bomblet',x:p.x,y:p.y-60,x2:q.x,y2:q.y,r:80,dur:.42,delay:.7+i*.05,color:BC.fire});A({k:'fireblast',x:q.x,y:q.y,r:42,dur:.8,delay:1.12+i*.05,color:BC.fire})});later(1.12,()=>shk(.8))};
// 28 방전 방패(고전압 + 방패 충격): 방패에 전기를 가득 채웠다가 → 앞으로 밀어 쳐 전류 줄기가 뻗고, 막은 자리에서 방전
F[28]=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'revenge',x:p.x,y:p.y,ang:a,r:130,hold:.35,dur:1,color:BC.bolt});A({k:'surge',x:p.x,y:p.y,x2:t.x,y2:t.y,r:60,dur:.78,delay:.45,color:'#e9f6ff'});
  spots(t.x,t.y,120,3).forEach((q,i)=>A({k:'thunder',x:q.x,y:q.y,r:36,dur:.45,mini:true,delay:.55+i*.05,color:BC.bolt}));later(.45,()=>hit(30))};
// 29 뇌명(전도 확장 + 반향 파동): 전류가 적에서 적으로 옮겨 가고, 옮겨 붙은 자리마다 천둥이 울려 퍼짐
F[29]=()=>{const s=spots(p.x,p.y,300,6);const pts=[[p.x,p.y],...s.map(q=>[q.x,q.y])];A({k:'chainflash',x:p.x,y:p.y,pts,r:300,dur:.5,color:BC.bolt});s.forEach((q,i)=>A({k:'thunder',x:q.x,y:q.y,r:34,dur:.4,mini:true,delay:.08+i*.07,color:BC.bolt}));P(p.x,p.y,190,.5,BC.echo,{am:.55});A({k:'chainflash',x:p.x,y:p.y,pts,r:300,dur:.4,delay:.6,color:BC.bolt})};
// 30 빙뢰(낙뢰 폭풍 + 빙결 파동): 벼락이 떨어진 자리마다 얼음 창이 솟아 박힘
F[30]=()=>{spots(p.x,p.y,240,5).forEach((q,i)=>{A({k:'thunder',x:q.x,y:q.y,r:50,dur:.55,delay:i*.18,color:'#cfefff'});A({k:'lance',x:q.x,y:q.y,cx:p.x,r:30,big:false,dur:1.4,delay:i*.18+.12,color:BC.ice})});later(.1,()=>hit(24))};
// 31 고드름 저격(빙창 낙하 + 정밀 사격): 저격 한 발이 표적을 꿰뚫고 → 그 자리 위로 얼음 창이 차례로 내리꽂힘
F[31]=()=>{const t=tgt();A({k:'shot',x:p.x,y:p.y,x2:t.x,y2:t.y,kind:'snipe',muz:true,r:22,dur:.62,color:'#cfefff'});A({k:'lancefield',x:t.x,y:t.y,r:120,dur:2.2,delay:.2,color:BC.ice});
  spots(t.x,t.y,110,5).forEach((q,i)=>A({k:'lance',x:q.x,y:q.y,cx:t.x,r:34,big:i===4,dur:i===4?1.9:1.4,delay:.3+i*.16,color:BC.ice}));later(.05,()=>hit(30))};
// 32 결빙 닻(서리 확산 + 닻 강타): 닻처럼 내리찍은 자리에서 물결 대신 눈보라가 세 겹으로 번짐
F[32]=()=>{const t=tgt();A({k:'crater',x:t.x,y:t.y,r:80,dur:1.3,color:BC.ice});A({k:'tide',x:t.x,y:t.y,r:180,n:3,gap:.22,dur:1.1,delay:.05,color:'#bfefff'});A({k:'blizzard',x:t.x,y:t.y,r:170,dur:2,delay:.3,color:BC.ice});later(.02,()=>{hit(32);shk(.8)})};
// 33 서리 표식(극저온 제어 + 탐지 파동): 탐지 파면이 지나간 적마다 표식 → 표식 자리에서 얼음 결정이 자라남
F[33]=()=>{P(p.x,p.y,220,0,BC.scan,{am:.45});A({k:'cryo',x:p.x,y:p.y,r:200,span:.5,gap:.3,dur:2.6,marks:iceMarks(p.x,p.y,200),delay:.4,color:BC.ice})};
// 34 작열 참격(섬멸 검격 + 화염탄): 크게 가른 칼자국이 불타오르고, 자국을 따라 폭발이 차례로 터짐
F[34]=()=>{const t=tgt(),a=angTo(t.x,t.y),R=200;A({t:2,k:'sever',x:p.x,y:p.y,ang:a,r:R,dur:1.05,color:'#ff9a52'});for(let i=0;i<5;i++){const an=a+(i/4-.5)*1.6,x=p.x+Math.cos(an)*R*.7,y=p.y+Math.sin(an)*R*.6;A({k:'fireblast',x,y,r:46,dur:.9,delay:.25+i*.08,color:BC.fire})}later(.25,()=>{hit(30);shk(.8)})};
// 35 공간 붕괴(공간 절단 + 중력구체): 칼자국이 공간을 가르고 → 갈라진 틈 가운데가 구체로 무너져 둘레를 빨아들임
F[35]=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'raze',x:t.x,y:t.y,ang:a+Math.PI/2,r:150,hold:.35,dur:1.15,color:BC.blade});A({k:'singular',x:t.x,y:t.y,r:90,dur:1.2,delay:.6,color:BC.gravity});A({k:'prison',x:t.x,y:t.y,r:150,marks:prisonMarks(t.x,t.y,150),hold:.6,dur:1.45,delay:.75,color:BC.blade})};
// 36 섬광 발도(차원 발도 + 광휘 파동): 칼을 뽑는 순간 흰 섬광 → 지나간 자리에 빛기둥이 서고 광휘가 터짐
F[36]=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'iai',x:p.x,y:p.y,ang:a,r:200,dir:1,dur:1.3,color:BC.blade});const x=p.x+Math.cos(a)*120,y=p.y+Math.sin(a)*100;A({k:'hpillar',x,y,r:110,H:.1,T:.45,dur:1.1,delay:.55,color:BC.halo});A({k:'hnova',x,y,r:150,dur:1,delay:.75,color:BC.halo});later(.25,()=>hit(36))};
// 37 중압 강타(중력 압축 + 파쇄 강타): 중력이 한 점으로 짓눌러 → 그 무게로 땅이 꺼지며 돌이 위로 튐
F[37]=()=>{const t=tgt();A({k:'singular',x:t.x,y:t.y,r:85,dur:.9,color:BC.gravity});A({k:'crater',x:t.x,y:t.y,r:110,dur:1.6,delay:.55,color:'#b99de1'});A({k:'plates',x:t.x,y:t.y,r:130,dur:1.4,delay:.6,color:BC.break});later(.55,()=>{try{rocks(t.x,t.y,30,'#5e5470',16,1.3)}catch(_){}hit(40);shk(1)})};
// 38 공허 파동(중력 확장 + 반향 파동): 넓은 소용돌이가 머무는 동안 안쪽으로 빨려 드는 역방향 잔향이 거듭 울림
F[38]=()=>{const t=tgt();A({k:'maelstrom',x:t.x,y:t.y,r:190,dur:2.4,color:BC.gravity});for(let i=0;i<3;i++)P(t.x,t.y,210,.5+i*.5,'#9f8cff',{inv:true,am:.5,T:.5,dur:.6})};
// 39 블랙 앵커(중력 구속 + 닻 강타): 적들을 붙잡아 묶은 뒤 → 묶인 가운데로 검은 물결이 짓눌러 내려앉음
F[39]=()=>{const t=tgt();A({k:'prison',x:t.x,y:t.y,r:160,marks:prisonMarks(t.x,t.y,160),hold:.8,dur:1.65,color:BC.gravity});A({k:'implode',x:t.x,y:t.y,r:140,dur:1.2,delay:.7,color:'#7c6aa8'});A({k:'tide',x:t.x,y:t.y,r:200,n:2,gap:.22,dur:.85,delay:1.4,color:'#8f7fc0'});later(1.4,()=>{hit(36);shk(1)})};
window.__brFu=F;
})();
