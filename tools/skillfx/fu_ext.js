// ===== 2026-12-10 확장 융합 전용 연출(재료 두 갈래 연출 부품을 장면마다 다른 순서로 엮음). fubr.js 안(window.__brFu=F 앞)에 붙여 씀 =====
// 피해는 게임 쪽(extendedFusionAttack)이 그대로 주고, 여기서는 보이는 것만 그림. 선, 원형 테두리, 화면 어둡게 없음. 흔들림 1 이하
const X={};
// 스코치(세버 + 멜트): 크게 가른 칼자국에 쇳물이 떨어져 불길이 칼자국을 따라 번짐
X.burnblade=()=>{const t=tgt(),a=angTo(t.x,t.y);A({t:2,k:'sever',x:t.x,y:t.y,ang:a,r:120,dur:.9,color:BC.blade});wOrb(t.x,t.y,34,.3,{F:.5,T:.25,H:150,pool:90});for(let i=-2;i<=2;i++)A({k:'burn',x:t.x+Math.cos(a)*i*34,y:t.y+Math.sin(a)*i*28,r:44,dur:1.5,delay:.6+Math.abs(i)*.06,color:BC.flame});later(.3,()=>{hit(28);shk(.8)})};
// 임플로전(네이팜 + 싱귤러): 중력 구체가 적을 한 점으로 모은 뒤 그 자리에서 큰 폭발과 불바다
X.collapsebomb=()=>{const t=tgt();A({k:'singular',x:t.x,y:t.y,r:100,dur:1.1,color:BC.gravity});A({k:'fireblast',x:t.x,y:t.y,r:100,big:true,dur:1.25,delay:.9,color:BC.fire});spots(t.x,t.y,110,5).forEach((s,i)=>A({k:'burn',x:s.x,y:s.y,r:50,dur:1.6,delay:1+i*.05,color:BC.fire}));later(.9,()=>{hit(40);shk(1)})};
// 프로스트바이트(호크아이 + 크라이오): 조준선이 꽂힌 적을 저격 → 맞은 자리부터 둘레가 얼어붙음
X.frostshot=()=>{const t=tgt();A({k:'sight',x:p.x,y:p.y,x2:t.x,y2:t.y,r:0,ref:t.e,dur:.45,color:BC.rifle});A({k:'shot',x:p.x,y:p.y,x2:t.x,y2:t.y,kind:'snipe',muz:true,r:26,dur:.6,delay:.4,color:'#bfefff'});A({k:'cryo',x:t.x,y:t.y,r:150,span:.4,gap:.25,dur:2.2,marks:iceMarks(t.x,t.y,150),delay:.48,color:BC.ice});later(.42,()=>hit(30))};
// 버라지(리코셰 + 클러스터): 탄이 적에서 적으로 튈 때마다 작은 폭탄이 떨어져 연달아 터짐
X.blastshot=()=>{const t=tgt();let px=p.x,py=p.y;spots(t.x,t.y,260,5).forEach((h,i)=>{const d=i*.1;A({k:'shot',x:px,y:py,x2:h.x,y2:h.y,kind:'snipe',muz:!i,r:18,dur:.45,delay:d,color:BC.rifle});A({k:'bomblet',x:h.x,y:h.y-60,x2:h.x,y2:h.y,r:70,dur:.4,delay:d+.15,color:BC.fire});px=h.x;py=h.y});later(.2,()=>shk(.8))};
// 데드아이(리코셰 + 인사이트): 탐지 구슬이 적을 찾아 표시 → 표시된 적들 사이로 탄이 튀며 차례로 꿰뚫음
X.weaktrack=()=>{const t=tgt();A({k:'sorbit',x:p.x,y:p.y,r:140,n:3,fl:.2,T:.6,br:46,er:100,a0:rnd(0,TAU),tx:t.x,ty:t.y,dur:1.3,color:BC.scan});let px=p.x,py=p.y;spots(t.x,t.y,240,5).forEach((h,i)=>{A({k:'sight',x:p.x,y:p.y,x2:h.x,y2:h.y,r:0,ref:h.e,dur:.3,delay:.35+i*.05,color:BC.scan});A({k:'shot',x:px,y:py,x2:h.x,y2:h.y,kind:'snipe',muz:!i,r:20,dur:.5,delay:.7+i*.09,color:BC.rifle});px=h.x;py=h.y});later(.7,()=>hit(26))};
// 리버브(래피드 + 앰프): 부채꼴 연사가 쏟아지고, 박힌 자리마다 잔향이 겹겹이 울림
X.echoshot=()=>{const t=tgt(),a=angTo(t.x,t.y);for(let i=0;i<8;i++){const an=a+(i/7-.5)*.8,d=rnd(150,230),x=p.x+Math.cos(an)*d,y=p.y+Math.sin(an)*d*.85;A({k:'shot',x:p.x,y:p.y,x2:x,y2:y,kind:'rapid',muz:i%2===0,r:16,dur:.32,delay:i*.05,color:BC.rifle});if(i%2)P(x,y,60,i*.05+.08,BC.echo,{am:.5,T:.3,dur:.6,n:6})}P(t.x,t.y,170,.55,BC.echo,{am:.65,T:.55,dur:1.1,n:18});later(.55,()=>hit(24))};
// 벤드샷(호크아이 + 프리즌): 적들을 중력으로 붙잡아 한 줄로 세운 뒤 → 큰 저격 한 발이 줄을 꿰뚫음
X.gravityshot=()=>{const t=tgt();A({k:'prison',x:t.x,y:t.y,r:140,marks:prisonMarks(t.x,t.y,140),hold:.7,dur:1.4,color:BC.gravity});A({k:'sight',x:p.x,y:p.y,x2:t.x,y2:t.y,r:0,ref:t.e,dur:.6,delay:.2,color:BC.rifle});A({k:'shot',x:p.x,y:p.y,x2:t.x+(t.x-p.x)*.4,y2:t.y+(t.y-p.y)*.4,kind:'snipe',muz:true,r:30,dur:.7,delay:.85,color:'#d8c8ff'});later(.85,()=>{hit(36);shk(.8)})};
// 프리즘 월(포트리스 + 오로라): 발밑 성역에서 빛의 물결이 세 번 번져 나감
X.lightwall=()=>{A({k:'sanct',x:p.x,y:p.y,r:170,T:1.8,dur:2.3,color:BC.shield});for(let i=0;i<3;i++)A({k:'hwave',x:p.x,y:p.y,r:150+i*30,dur:1,delay:.3+i*.4,color:BC.halo})};
// 글래시어(포트리스 + 크라이오): 성역이 깔리자 테두리부터 얼음 결정이 솟아 둘레 적을 가둠
X.icewall=()=>{A({k:'sanct',x:p.x,y:p.y,r:170,T:1.6,dur:2.1,color:'#cfeeff'});A({k:'cryo',x:p.x,y:p.y,r:190,span:.5,gap:.3,dur:2.6,marks:iceMarks(p.x,p.y,190),delay:.35,color:BC.ice})};
// 배터링 램(크러시 + 럼블): 빛 벼락이 앞쪽에 쏟아진 뒤 같은 자리를 내리찍어 구덩이와 돌 파편
X.ironrush=()=>{const t=tgt(),R=140;A({k:'judge',x:t.x,y:t.y,r:R,br:R*.4,pts:jpts(t.x,t.y,R,10),hold:.25,dur:1.4,color:BC.shield});A({k:'crater',x:t.x,y:t.y,r:100,dur:1.5,delay:.95,color:BC.break});later(.95,()=>{try{rocks(t.x,t.y,26,'#6e6474',14,1.2);dust(t.x,t.y,46,8)}catch(_){}hit(40);shk(1)})};
// 백드래프트(리벤지 + 파이어스톰): 막아 낸 반동을 모아 → 채찍이 돌며 불의 벽을 둘러침
X.burnwall=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'revenge',x:p.x,y:p.y,ang:a,r:150,hold:.26,dur:1,color:BC.shield});wLash(a,1,170,.4,{K:1.2,sp:1.1,linger:.5});wRing(p.x,p.y,190,.75,{T:.55,h:44,w:24,am:.7});later(.4,()=>{hit(30);shk(.8)})};
// 하모닉스(블레스 + 레조넌스): 빛기둥과 보주가 내려와 돌다가 → 보주마다 잔향이 울려 퍼짐
X.holyword=()=>{const R=150;A({k:'hpillar',x:p.x,y:p.y,r:R*.8,H:.1,T:.5,dur:1.1,color:BC.halo});A({k:'horb',x:p.x,y:p.y,r:R,n:5,T1:.3,T2:.45,br:R*.4,dur:1.35,color:BC.halo});for(let i=0;i<5;i++){const an=i/5*TAU;P(p.x+Math.cos(an)*R,p.y+Math.sin(an)*R*.85,80,.8+i*.06,BC.echo,{am:.55,T:.4,dur:.8,n:8})}later(.8,()=>hit(26))};
// 이그니스(퍼지 + 네이팜): 표적에 광휘가 모였다가 한 번에 터지고 → 그 자리가 금빛 불바다
X.purge=()=>{const t=tgt();A({k:'hnova',x:t.x,y:t.y,r:150,dur:1.1,color:BC.halo});A({k:'fireblast',x:t.x,y:t.y,r:95,big:true,dur:1.2,delay:.32,color:'#ffb060'});spots(t.x,t.y,120,6).forEach((s,i)=>A({k:'burn',x:s.x,y:s.y,r:48,dur:1.8,delay:.45+i*.05,color:'#ffb060'}));later(.32,()=>{hit(34);shk(1)})};
// 스테이시스(재밍 + 프리즌): 교란장이 지직거리며 적을 붙잡고 → 붙잡힌 채 공간째 멈춤
X.spacelock=()=>{const t=tgt();for(let i=0;i<4;i++)P(t.x,t.y,150,i*.22,BC.scan,{inv:true,am:.45,T:.25,dur:.35,n:6});A({k:'prison',x:t.x,y:t.y,r:150,marks:prisonMarks(t.x,t.y,150),hold:1,dur:1.8,delay:.3,color:BC.gravity});later(.3,()=>hit(22))};
// 아이스버그(타이달 + 크라이오): 발밑에서 차가운 물결이 두 번 밀려 나가고, 물결이 지나간 적이 얼어붙음
X.iceanchor=()=>{A({k:'tide',x:p.x,y:p.y,r:200,n:2,gap:.25,dur:.9,color:'#9fe6ff'});A({k:'cryo',x:p.x,y:p.y,r:200,span:.5,gap:.3,dur:2.4,marks:iceMarks(p.x,p.y,200),delay:.45,color:BC.ice});later(.1,()=>shk(.8))};
// 히트 펄스(레조넌스 + 파이어스톰): 채찍이 휘몰아치며 불길을 두르고, 맞은 적마다 뜨거운 잔향이 울림
X.heatwave=()=>{const t=tgt(),a=angTo(t.x,t.y);wLash(a,1,175,0,{K:1.2,sp:1.1,linger:.5});spots(p.x,p.y,220,5).forEach((s,i)=>P(s.x,s.y,70,.45+i*.07,'#ff9a5a',{am:.55,T:.35,dur:.7,n:8}));wRing(p.x,p.y,190,.6,{T:.55,h:40,w:22,am:.6})};
// 썬더 해머(럼블 + 서지): 굵은 전류 포격이 표적을 내리꽂아 구덩이를 파고 둘레로 번개가 튐
X.thundercrush=()=>{const t=tgt();A({k:'surge',x:t.x,y:t.y-260,x2:t.x,y2:t.y,r:60,dur:.75,color:'#e9f6ff'});A({k:'crater',x:t.x,y:t.y,r:100,dur:1.5,delay:.25,color:BC.break});const s=spots(t.x,t.y,150,4);s.forEach((q,i)=>A({k:'thunder',x:q.x,y:q.y,r:34,dur:.4,mini:true,delay:.35+i*.05,color:BC.bolt}));later(.25,()=>{try{rocks(t.x,t.y,26,'#6e6474',12,1.1)}catch(_){}hit(40);shk(1)})};
// 디바인 스매시(퍼지 + 럼블): 하늘의 빛이 표적에 모여 → 빛째로 땅을 내리찍어 구덩이
X.holycrush=()=>{const t=tgt();A({k:'hpillar',x:t.x,y:t.y,r:90,H:.1,T:.45,dur:1,color:BC.halo});A({k:'crater',x:t.x,y:t.y,r:105,dur:1.5,delay:.5,color:'#e8d6a8'});A({k:'hnova',x:t.x,y:t.y,r:150,dur:1,delay:.5,color:BC.halo});later(.5,()=>{try{rocks(t.x,t.y,26,'#8a7a64',12,1.1);dust(t.x,t.y,46,8)}catch(_){}hit(40);shk(1)})};
// 던 블레이드(퍼지 + 세버): 금빛 일섬이 엇갈려 두 번 → 표적에서 광휘가 터짐
X.holyblade=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'iai',x:p.x,y:p.y,ang:a-.25,r:200,dir:1,dur:1.1,color:'#ffe08a'});A({k:'iai',x:p.x,y:p.y,ang:a+.25,r:200,dir:-1,dur:1.1,delay:.2,color:'#ffe08a'});A({k:'hnova',x:t.x,y:t.y,r:130,dur:1,delay:.45,color:BC.halo});later(.4,()=>{hit(32);shk(.8)})};
// 고스트 불릿(렌드 + 래피드): 칼을 뽑는 일섬 → 칼끝을 따라 연사가 부채꼴로 쏟아짐
X.phantombullet=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'iai',x:p.x,y:p.y,ang:a,r:190,dir:1,dur:1.2,color:BC.blade});for(let i=0;i<8;i++){const an=a+(i/7-.5)*.7,d=rnd(170,240);A({k:'shot',x:p.x,y:p.y,x2:p.x+Math.cos(an)*d,y2:p.y+Math.sin(an)*d*.85,kind:'rapid',muz:i%2===0,r:16,dur:.3,delay:.4+i*.05,color:'#e6c8ff'})}later(.35,()=>hit(28))};
// 스톰 실드(리벤지 + 썬더폴): 막아 낸 반동이 방패에 번개로 쌓였다가 → 둘레에 벼락이 차례로 떨어짐(벼락끼리 잇는 선 없음)
X.stormguard=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'revenge',x:p.x,y:p.y,ang:a,r:150,hold:.3,dur:1,color:BC.shield});const pts=[];for(let i=0;i<6;i++){const an=i/6*TAU+rnd(-.2,.2),x=p.x+Math.cos(an)*150,y=p.y+Math.sin(an)*128;pts.push([x,y]);A({k:'thunder',x,y,r:46,dur:.55,delay:.45+i*.07,color:BC.bolt})}later(.45,()=>{hit(30);shk(1)})};
// 그래비티 월(포트리스 + 프리즌): 성역이 깔리고 둘레 적이 성역 가장자리에 붙잡혀 묶임
X.gravitguard=()=>{A({k:'sanct',x:p.x,y:p.y,r:170,T:1.8,dur:2.3,color:'#c8bcff'});A({k:'prison',x:p.x,y:p.y,r:180,marks:prisonMarks(p.x,p.y,180),hold:.9,dur:1.7,delay:.3,color:BC.gravity})};
// 아이언 앵커(프레셔 + 크러시): 표적으로 물이 짓눌려 모였다가 → 빛 벼락이 그 자리에 쏟아짐
X.ironanchor=()=>{const t=tgt(),R=130;A({k:'implode',x:t.x,y:t.y,r:120,dur:1,color:BC.anchor});A({k:'judge',x:t.x,y:t.y,r:R,br:R*.4,pts:jpts(t.x,t.y,R,10),hold:.2,dur:1.3,delay:.55,color:BC.shield});later(.6,()=>{hit(34);shk(1)})};
// 써멀 쇼크(아이스랜스 + 컴버션): 얼음 창이 내리꽂힌 자리를 불 채찍이 휩쓸어 증기와 함께 터짐
X.frostflame=()=>{const t=tgt(),a=angTo(t.x,t.y);spots(t.x,t.y,140,5).forEach((q,i)=>A({k:'lance',x:q.x,y:q.y,cx:p.x,r:30,big:i===0,dur:1.4,delay:i*.12,color:BC.ice}));wLash(a,-1,180,.65,{K:1.2,sp:1.1,linger:.4});spots(t.x,t.y,140,4).forEach((s,i)=>A({k:'burn',x:s.x,y:s.y,r:44,dur:1.4,delay:.85+i*.05,color:BC.flame}));later(.7,()=>{hit(30);shk(.8)})};
// 프로스트 밤(블리자드 + 클러스터): 눈보라가 휘몰아치는 자리에 작은 얼음 폭탄이 쏟아짐
X.frostbomb=()=>{const t=tgt();A({k:'blizzard',x:t.x,y:t.y,r:170,dur:2,color:BC.ice});spots(t.x,t.y,150,6).forEach((s,i)=>A({k:'bomblet',x:p.x,y:p.y-40,x2:s.x,y2:s.y,r:80,dur:.42,delay:.4+i*.08,color:'#bfefff'}));later(.45,()=>shk(.8))};
// 아이스 브레이커(아이스랜스 + 럼블): 큰 얼음 창 하나가 떨어져 땅을 깨뜨리고 얼음 조각이 튐
X.frostcrush=()=>{const t=tgt();A({k:'lance',x:t.x,y:t.y,cx:p.x,r:40,big:true,dur:1.6,color:BC.ice});A({k:'crater',x:t.x,y:t.y,r:105,dur:1.5,delay:.35,color:'#bfe6ff'});A({k:'debris',x:t.x,y:t.y,r:220,dur:.42,delay:.4,color:'#cfeeff'});later(.35,()=>{hit(40);shk(1)})};
// 프리즈 에코(크라이오 + 사일런스): 낮은 잔향이 세 번 울릴 때마다 얼음 결정이 한 겹씩 자람
X.frostecho=()=>{for(let i=0;i<3;i++)P(p.x,p.y,180+i*20,i*.4,BC.echo,{am:.5,T:.5,dur:.9});A({k:'cryo',x:p.x,y:p.y,r:200,span:.6,gap:.35,dur:2.6,marks:iceMarks(p.x,p.y,200),delay:.3,color:BC.ice})};
// 마그네타(서지 + 마엘스트롬): 넓은 소용돌이가 적을 휘감고 → 가운데로 굵은 전류 포격이 꽂힘
X.voltgravity=()=>{const t=tgt();A({k:'maelstrom',x:t.x,y:t.y,r:180,dur:1.9,color:BC.gravity});A({k:'surge',x:p.x,y:p.y,x2:t.x,y2:t.y,r:60,dur:.78,delay:.8,color:'#e9f6ff'});A({k:'thunder',x:t.x,y:t.y,r:60,dur:.6,delay:.95,color:BC.bolt});later(.85,()=>{hit(36);shk(1)})};
// 헤일로 풀(오로라 + 프리즌): 빛의 물결이 번지며 닿은 적을 빛으로 붙잡음
X.holygravity=()=>{A({k:'hwave',x:p.x,y:p.y,r:190,dur:1.2,color:BC.halo});A({k:'prison',x:p.x,y:p.y,r:190,marks:prisonMarks(p.x,p.y,190),hold:.8,dur:1.6,delay:.35,color:'#f1d98f'})};
// 프로스트 할로(오로라 + 크라이오): 빛의 물결이 지나간 자리마다 얼음 결정이 돋음
X.holyfrost=()=>{A({k:'hwave',x:p.x,y:p.y,r:190,dur:1.2,color:'#e6f4ff'});A({k:'cryo',x:p.x,y:p.y,r:195,span:.5,gap:.3,dur:2.5,marks:iceMarks(p.x,p.y,195),delay:.3,color:BC.ice})};
// 히트 시커(인사이트 + 멜트): 탐지 구슬이 적을 찾으면 그 자리마다 쇳물 덩어리가 떨어짐
X.scanflame=()=>{const t=tgt();A({k:'sorbit',x:p.x,y:p.y,r:140,n:3,fl:.2,T:.6,br:46,er:100,a0:rnd(0,TAU),tx:t.x,ty:t.y,dur:1.3,color:BC.scan});spots(t.x,t.y,220,3).forEach((s,i)=>wOrb(s.x,s.y,28,.5+i*.15,{F:.5,T:.22,H:140,pool:70}));later(.6,()=>hit(26))};
// 에코 엣지(앰프 + 렌드): 일섬 한 번 → 칼자국에서 잔향이 세 번 되돌아와 다시 베어 냄
X.echoblade=()=>{const t=tgt(),a=angTo(t.x,t.y);A({k:'iai',x:p.x,y:p.y,ang:a,r:200,dir:1,dur:1.3,color:BC.blade});for(let i=1;i<=3;i++){const d=100*i/2;P(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.85,70,.3+i*.2,BC.echo,{am:.55,T:.35,dur:.7,n:8});A({t:2,k:'sever',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*.85,ang:a+(i%2?.5:-.5),r:80,dur:.6,delay:.35+i*.2,color:BC.blade})}later(.3,()=>hit(30))};
// 트랩 체인(재밍 + 타이달): 교란장이 깔려 적이 지직거리며 멈칫하는 사이 → 차가운 물결이 두 번 휩쓸어 감
X.scananchor=()=>{const t=tgt();for(let i=0;i<3;i++)P(t.x,t.y,150,i*.22,BC.scan,{inv:true,am:.45,T:.25,dur:.35,n:6});A({k:'tide',x:t.x,y:t.y,r:190,n:2,gap:.25,dur:.9,delay:.6,color:BC.anchor});later(.6,()=>{hit(26);shk(.8)})};
// 확장 융합 → 장면(이미 만든 갈래 융합 시안 번호를 같은 재료 융합에 씀)
const XM={holyfurnace:7,holyvolt:9,scannerblade:10,volttrack:12,gravitecho:17,jammer:18,lavachain:19,heatstorm:20,abysschain:22,echochain:23,blastcrush:25,scanfire:27,frostvolt:30,freezeprotocol:33,infernalblade:34,gravitcrush:37};
for(const k in XM)X[k]=F[XM[k]];
window.__fuExt=X;
