// ===== 요원 전용 기본 스킬 4차(2026-12-08): 직접 그리던 덩어리 대신 전문 이펙트 낱장 그림(Kenney Particle Pack, CC0)을 요원마다 색과 조합을 새로 짜서 씀 =====
const KIMG={};for(const k in KTEX_SRC){const im=new Image();im.onload=()=>{KIMG[k]=im};im.src=KTEX_SRC[k]}
const KTINT=new Map();
function kTint(name,col){const key=name+col;let cv=KTINT.get(key);if(cv)return cv;const im=KIMG[name];if(!im)return null;cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,256,256);KTINT.set(key,cv);return cv}
// 낱장 그림 하나: 크기(s0→s1, 빠르게 커짐), 회전, 납작, 투명도(들어오고 나감), 움직임(속도, 감속, 중력), 대상 따라가기
R.kS=(c,o,q,age)=>{const u=clamp(age/o.dur,0,1);const tx=kTint(o.tex,o.col);if(!tx)return;
  const e=1-Math.pow(1-u,o.ease||2.2),S=(o.s0??o.s)+((o.s1??o.s)-(o.s0??o.s))*e,f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01||S<=0)return;
  const dr=o.drag||0,mv=dr?(1-Math.exp(-dr*age))/dr:age,fl=o.follow,bx=fl===p?p.x:fl&&fl.hp>0?fl.x:o.x,by=(fl===p?p.y:fl&&fl.hp>0?fl.y:o.y);
  const x=bx+(o.vx||0)*mv,y=by+(o.vy||0)*mv+(o.g||0)*age*age*.5+(o.oy||0);
  c.save();c.globalCompositeOperation=o.blend||'lighter';c.globalAlpha=clamp(f,0,1);c.translate(x,y);c.rotate((o.ang||0)+(o.spin||0)*age);c.scale(o.sx||1,o.sy||1);c.drawImage(tx,-S/2,-S*(o.anc??.5),S,S);
  if(o.core){const w=kTint(o.tex,'#ffffff');c.globalAlpha=clamp(f*o.core,0,1);c.drawImage(w,-S*.35,-S*(o.anc??.5)*.7,S*.7,S*.7)}c.restore();c.globalAlpha=1};
R0.kSg=(c,o,q,age)=>R.kS(c,o,q,age);R.kSg=()=>{};
const kS=(tex,col,x,y,s,dl,dur,o={})=>add({k:o.ground?'kSg':'kS',tex,col,x,y,s,dur,delay:dl||0,t:3,...o});
// 여러 장을 흩뿌림(연기, 파편, 불티): 방향과 퍼짐, 속도, 수명이 장마다 다름
function kEmit(tex,col,x,y,n,dl,o={}){for(let i=0;i<n;i++){const a=(o.dir??0)+(o.spread??Math.PI)*(Math.random()*2-1),v=(o.v||100)*rnd(.5,1.1),life=(o.life||.6)*rnd(.75,1.15),s=(o.s||40)*rnd(.7,1.2);
  kS(tex,col,x+rnd(-(o.jit||0),o.jit||0),y+rnd(-(o.jit||0),o.jit||0),s,(dl||0)+rnd(0,o.stag||0),life,{vx:Math.cos(a)*v,vy:Math.sin(a)*v*(o.fy??.82),drag:o.drag??3,g:o.g||0,s0:s*(o.g0??.6),s1:s*(o.g1??1.4),ang:o.rot===false?(o.ang||0):rnd(0,TAU),spin:rnd(-1,1)*(o.spin??1),fout:life*.6,blend:o.blend,a:o.a??1,ground:o.ground})}}
const kA=(x,y,tx,ty)=>Math.atan2(ty-y,tx-x);
// 빠른 예광: 길쭉한 빛줄기 그림이 총구에서 표적까지 날아감
R.kTr=(c,o,q,age)=>{const u=clamp(age/o.T,0,1);if(age>o.T+.06)return;const tx=kTint(o.tex,o.col);if(!tx)return;const x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u,f=age<o.T?1:1-(age-o.T)/.06;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f;c.translate(x,y);c.rotate(o.ang+Math.PI/2);c.drawImage(tx,-o.w/2,-o.L*.15,o.w,o.L);const w=kTint(o.tex,'#ffffff');c.globalAlpha=f*.9;c.drawImage(w,-o.w*.2,-o.L*.05,o.w*.4,o.L*.5);c.restore();c.globalAlpha=1};
const kTr=(tex,col,x,y,x2,y2,dl,T,w,L)=>add({k:'kTr',tex,col,x,y,x2,y2,ang:Math.atan2(y2-y,x2-x),w,L,T,dur:T+.08,delay:dl||0,t:3});
const KG={
 // 베스퍼(리볼버) 황혼의 영역: 총구 불꽃(노을빛) → 보랏빛 예광탄 → 박힌 자리 작은 폭발 → 보랏빛과 노을빛 연기가 천천히 소용돌이치는 황혼 장막, 별빛 알갱이가 내려앉음, 안의 적이 보랏빛으로 물듦
 vesper:lv=>{const K=SG_K[lv-1],ts=sgNear(340,lv>=4?2:1);(ts.length?ts:[{x:p.x,y:p.y-170}]).forEach((t,i)=>{const d=i*.3,a=kA(p.x,p.y,t.x,t.y),mx=p.x+Math.cos(a)*14,my=p.y-14+Math.sin(a)*11;
   kS('muzzle_02','#ffb27a',mx,my,54,d,.09,{ang:a+Math.PI/2,anc:.92,core:.8,s0:30});kS('smoke_03','#5a4a66',mx,my,30,d+.04,.5,{blend:'source-over',a:.5,s1:50,vy:-20});
   kTr('trace_02','#c9a6ff',mx,my,t.x,t.y,d+.02,.07,16,120);kS('flare_01','#ffffff',t.x,t.y,70,d+.09,.18,{s0:30});kS('scorch_02','#b48cff',t.x,t.y,70*K,d+.09,.3,{s0:30,core:.4});
   const R=(95+8*lv)*K,T=1.6+.3*lv;for(let k=0;k<8;k++){const an=k/8*TAU;kS(k%2?'smoke_07':'smoke_08',k%3?'#7a55c8':'#d88a6a',t.x+Math.cos(an)*R*.45,t.y+Math.sin(an)*R*.36,R*.9,d+.12+k*.02,T,{ground:1,a:.5,s0:R*.3,s1:R*.95,spin:.4,ang:an,fin:.25,fout:.6,vx:Math.cos(an+1.57)*18,vy:Math.sin(an+1.57)*14,drag:.5})}
   kEmit('flare_01','#ffe2c8',t.x,t.y-40,6+lv*2,d+.3,{dir:Math.PI/2,spread:.6,v:24,life:T*.7,s:22,g1:.6,stag:T*.5,jit:R*.6,rot:false,drag:.4});
   add({k:'sgField',x:t.x,y:t.y,r:R*.85,dur:T,delay:d+.2,seed:3,c1:'#8a6bd8',c2:'#c9a6ff',a1:0,a2:0,n:0,tint:'#9d7fe6',t:3})})},
 // 레퀴엠(저격총) 진혼: 표적마다 검붉은 장례 표식이 하나씩 맺힘(충전) → 차갑고 긴 총구 불꽃과 관통 예광 → 표식이 일제히 검은 꽃잎과 재로 터짐
 requiem:lv=>{const K=SG_K[lv-1],ts=sgNear(420,[2,3,4,5][lv-1]);if(!ts.length)return;const a=kA(p.x,p.y,ts[0].x,ts[0].y),mx=p.x+Math.cos(a)*18,my=p.y-14+Math.sin(a)*14,F=.25+.12*ts.length,L=440;
   ts.forEach((e,i)=>{const d=.06+i*.12;kS('scorch_03','#1a0a14',e.x,e.y,56*K,d,F-d+.12,{follow:e,blend:'source-over',a:.85,s0:10,spin:2});kS('flare_01','#ff4d7a',e.x,e.y,46,d,F-d+.12,{follow:e,s0:10,a:.9})});
   kS('muzzle_04','#dfe8ff',mx,my,110,F,.1,{ang:a+Math.PI/2,anc:.92,core:.9,s0:60});kEmit('smoke_04','#2c2a34',mx,my,3,F+.03,{dir:a,spread:.5,v:70,life:.8,s:44,blend:'source-over',a:.6});
   kTr('trace_01','#e6eeff',mx,my,p.x+Math.cos(a)*L,p.y-14+Math.sin(a)*L*.82,F,.1,22,260);
   ts.forEach((e,i)=>{const d=F+.12+i*.03;kS('scorch_01','#2a0a1c',e.x,e.y,110*K,d,.5,{follow:e,blend:'source-over',a:.9,s0:30});kS('flare_01','#ff8fb0',e.x,e.y,90,d,.2,{s0:30});
     kEmit('dirt_01','#3a0e22',e.x,e.y,7,d,{v:130,life:.9,s:26,g:120,blend:'source-over',spin:4});kEmit('smoke_03','#111016',e.x,e.y-6,3,d+.05,{dir:-Math.PI/2,spread:.4,v:40,life:1.1,s:46,blend:'source-over',a:.7})});setTimeout(()=>fuShake(1),F*1000)},
 // 저지(리볼버) 심판 사격: 정예 위로 하늘에서 금빛 판결 빛이 내려와 고정 → 패닝 연사(총구 불꽃, 예광, 금빛 불꽃) → 마지막에 금빛 낙인 폭발
 judge:lv=>{const ts=sgTop(360,[1,1,2,3][lv-1]),K=SG_K[lv-1],sh=[3,4,4,5][lv-1];ts.forEach((e,i)=>{const d=i*.55;kS('trace_05','#ffd27a',e.x,e.y,260,d,.35+sh*.09,{follow:e,anc:.95,sx:.7,fin:.1,fout:.2,a:.8});kS('circle_05','#ffcf6a',e.x,e.y,60,d,.35+sh*.09,{follow:e,ground:1,a:.5});
   for(let k=0;k<sh;k++){const dd=d+.25+k*.08,a=kA(p.x,p.y,e.x,e.y),mx=p.x+Math.cos(a)*14,my=p.y-14+Math.sin(a)*11;kS('muzzle_05','#ffd98a',mx,my,40,dd,.07,{ang:a+Math.PI/2,anc:.92,core:.8});kTr('trace_04','#ffe2a0',mx,my,e.x+rnd(-5,5),e.y+rnd(-5,5),dd,.06,10,80);kEmit('spark_01','#ffcf6a',e.x,e.y,2,dd+.06,{v:90,life:.25,s:34})}
   const df=d+.25+sh*.08+.06;kS('scorch_02','#ffcf6a',e.x,e.y,150*K,df,.45,{follow:e,core:.6,s0:40});kS('flare_01','#ffffff',e.x,e.y,120,df,.2,{s0:40});kEmit('flame_02','#ffb84a',e.x,e.y,5,df,{dir:-Math.PI/2,spread:1,v:80,life:.5,s:40,rot:false,ang:0})})},
 // 아이언사이드 철갑 반격: 반투명 빛 방패가 앞에 섬 → 받아 내는 순간 쇳불꽃 → 방패로 밀어 앞쪽으로 강철빛 충격 반달과 흙먼지
 ironside:lv=>{const t=sgAim(),K=SG_K[lv-1],a=t.a,fx=p.x+Math.cos(a)*30,fy=p.y-14+Math.sin(a)*24;add({k:'sgShieldFront',a,w:70*K,h:96*K,th:.22,tp:.42,dur:.7,t:3});kS('flare_01','#ffffff',fx,fy,90,.22,.15);kEmit('spark_02','#ffd0a0',fx,fy,4,.22,{v:120,life:.3,s:40});
   for(let k=0;k<(lv>=3?2:1);k++){const d=.42+k*.22;kS('slash_04','#a9c8ff',p.x+Math.cos(a)*(70+k*20),p.y-8+Math.sin(a)*(56+k*16),220*K,d,.35,{ang:a+Math.PI/2,core:.5,s0:120*K,vx:Math.cos(a)*240,vy:Math.sin(a)*190,drag:4});kEmit('smoke_07','#8c8f9a',p.x+Math.cos(a)*90,p.y+Math.sin(a)*72,5,d,{dir:a,spread:.7,v:160,life:.7,s:60,blend:'source-over',a:.5,ground:1});kEmit('dirt_03','#6b6670',p.x+Math.cos(a)*80,p.y+Math.sin(a)*64,4,d,{dir:a,spread:.8,v:200,life:.5,s:30,blend:'source-over',g:200})}setTimeout(()=>fuShake(1),420)},
 // 이지스 수호 방벽: 발밑에서 빛이 번쩍 → 원형 장벽이 촹 생겨 넓어짐 → 닿은 적에게 튀는 빛 → 스르륵 사라짐
 aegis:lv=>{const K=SG_K[lv-1],R=[120,135,150,170][lv-1]*K;kS('flare_01','#ffffff',p.x,p.y-6,140,0,.2,{s0:40});add({k:'sgDome',x:p.x,y:p.y-6,r:R,dur:1.3,t:3});kS('light_02','#bfe0ff',p.x,p.y,R*2.2,0,.5,{ground:1,sy:.8,s0:R*.6,a:.5,fout:.3});
   sgNear(R*1.05,8).forEach((e,i)=>{kS('flare_01','#d8ecff',e.x,e.y,50,.1+i*.03,.18);kEmit('spark_02','#bfe0ff',e.x,e.y,1,.1+i*.03,{v:60,life:.25,s:30})})},
 // 블랙박스 봉인 상자(큐브): 표적 위 공중에서 빛 조각이 모여 검은 큐브가 생성 → 쿵 떨어지며 먼지와 파편 → 뚜껑이 들리며 청록 소용돌이가 주변을 빨아들임 → 닫히며 청록 폭발
 blackbox:lv=>{const K=SG_K[lv-1],ts=sgNear(320,lv>=4?2:1);(ts.length?ts:[sgAim()]).forEach((t,i)=>{const d=i*.3,x=t.x,y=t.y;add({k:'sgCube',x,y,s:28*K,H:100,F0:.38,dur:1.75,delay:d,t:3});
   kEmit('flare_01','#79e3d6',x,y-110,8,d,{v:-140,life:.38,s:22,rot:false,drag:0});kS('smoke_07','#3a4446',x,y,120*K,d+.54,.6,{ground:1,blend:'source-over',a:.6,s0:40});kEmit('dirt_01','#2a3234',x,y,5,d+.54,{v:150,life:.5,s:24,g:200,blend:'source-over'});
   for(let k=0;k<3;k++)kS(['twirl_01','twirl_02','twirl_03'][k],'#5fe0d0',x,y,(230-k*40)*K,d+.62+k*.04,.7,{ground:1,sy:.8,spin:-7,ang:k*2,s0:260*K,s1:60*K,ease:1.4,a:.8,fin:.1});
   kS('scorch_03','#79e3d6',x,y-14,170*K,d+1.3,.45,{core:.5,s0:40});kS('flare_01','#ffffff',x,y-14,120,d+1.3,.2,{s0:40});setTimeout(()=>fuShake(1),(d+.54)*1000)})},
 // 고스트 잔영 일섬: 표적 반대편에 푸른 잔영(안개 형체)이 먼저 → 본체 쪽과 잔영 쪽에서 반달 칼날이 엇갈려 X자로 지나감 → 한 박자 늦게 X자 자리에서 베임이 터짐
 ghost:lv=>{const t=sgAim(),K=SG_K[lv-1],a=t.a,ex=t.x,ey=t.y,ox=ex+Math.cos(a)*70,oy=ey+Math.sin(a)*56;kS('smoke_03','#7ec8ff',ox,oy-20,90,0,.6,{a:.8,anc:.5,fin:.1,fout:.2,sy:1.4});kS('flame_02','#bfe6ff',ox,oy,70,0,.55,{anc:.95,a:.7,fin:.1,fout:.2});
   if(lv>=3){const qx=ex-Math.sin(a)*64,qy=ey+Math.cos(a)*50;kS('smoke_03','#7ec8ff',qx,qy-20,80,.04,.55,{a:.7,sy:1.4,fin:.1,fout:.2})}
   for(const [da,dl] of [[.75,.3],[-.75,.33]])kS('slash_03','#a8dcff',ex,ey,230*K,dl,.28,{ang:a+da,core:.7,s0:150*K});
   kS('flare_01','#ffffff',ex,ey,110,.62,.18,{s0:30});kS('slash_01','#e6f6ff',ex,ey,150*K,.62,.22,{ang:a+Math.PI/4,core:.6});kS('slash_01','#e6f6ff',ex,ey,150*K,.65,.22,{ang:a-Math.PI/4,core:.6});kEmit('spark_01','#bfe6ff',ex,ey,3,.62,{v:120,life:.3,s:36})},
 // 리퍼 수확 검격: 낫을 크게 휘둘러 검푸른 반달이 앞쪽을 휩쓸고(두 겹) → 체력 낮은 적에게서 넋 불길이 솟아 요원에게 빨려 듦 → 요원 둘레 넋 불길
 reaper:lv=>{const t=sgAim(),K=SG_K[lv-1],R=170*K,a=t.a;kS('twirl_01','#3fd6a0',p.x,p.y-8,R*2.2,0,.32,{ang:a-.6,spin:5,core:.5,s0:R*1.6,sy:.85});kS('slash_02','#7cf0c2',p.x+Math.cos(a)*R*.45,p.y+Math.sin(a)*R*.36,R*1.6,.06,.3,{ang:a+Math.PI/2,core:.6,s0:R});kS('slash_04','#1a4a3a',p.x+Math.cos(a)*R*.4,p.y+Math.sin(a)*R*.32,R*1.5,.1,.4,{ang:a+Math.PI/2,blend:'source-over',a:.5});
   const low=sgNear(R*1.1,8).sort((x,y)=>(x.hp/x.maxHp)-(y.hp/y.maxHp)).slice(0,[2,3,4,5][lv-1]);low.forEach((e,i)=>{const d=.25+i*.05;kS('flame_01','#5fe0b0',e.x,e.y,70,d,.5,{follow:e,anc:.95,fin:.1,a:.9});add({k:'sgSoul',x:e.x,y:e.y,dur:.6,delay:d+.2,t:3})});
   if(low.length){kS('flame_04','#5fe0b0',p.x,p.y,80+14*low.length,.85,.6,{follow:p,anc:.95,fin:.1,a:.8})}},
 // 오라클 예지 파동: 먼 무리 위에 청록 예고 표식이 희미하게 깔림 → 하늘에서 예언의 빛줄기가 내리꽂힘 → 청록 안개가 바닥으로 퍼지고 맞은 적 머리 위 표식
 oracle:lv=>{const K=SG_K[lv-1],pts=[uTarget(380)];if(lv>=4){const e=sgNear(380,6).pop();if(e)pts.push({x:e.x,y:e.y})}pts.forEach((t,i)=>{const d=i*.22;kS('light_02','#7bdfd9',t.x,t.y,240*K,d,.42,{ground:1,sy:.8,a:.45,s0:120*K,fin:.15});
   kS('trace_05','#8ff0e6',t.x,t.y,420,d+.38,.5,{anc:.97,sx:.9,core:.6,fin:.04,fout:.25,s0:300});kS('flare_01','#ffffff',t.x,t.y,130,d+.42,.2,{s0:40});
   for(let k=0;k<7;k++){const an=k/7*TAU;kS('smoke_07','#5fc8c0',t.x,t.y,110*K,d+.45,.8,{ground:1,a:.45,vx:Math.cos(an)*130,vy:Math.sin(an)*104,drag:2.5,s0:40,ang:an})}
   sgNear(800,30).filter(e=>Math.hypot(e.x-t.x,e.y-t.y)<120*K).slice(0,6).forEach(e=>kS('flare_01','#8ff0e6',e.x,e.y,36,d+.55,.9,{follow:e,oy:-(e.r||10)-14,fin:.1,fout:.3}))})},
 // 이클립스 월식 구체: 검은 구가 떠오르고 둘레로 금빛 불길(코로나)이 휘감아 돎 → 오므라듦 → 금빛 집중 폭발
 eclipse:lv=>{const t=uTarget(320),K=SG_K[lv-1];for(let k=0;k<6;k++)kS(k%2?'flame_04':'fire_01','#ffb84a',t.x,t.y,90*K,k*.03,.92,{ang:k/6*TAU,spin:3.2,anc:.95,s0:60*K,s1:40*K,ease:1,fin:.15,fout:.15,a:.85});
   add({k:'sgCore',x:t.x,y:t.y,r:34*K,dur:.92,t:3});kS('scorch_02','#ffd790',t.x,t.y,210*K,.85,.5,{core:.7,s0:40});kS('flare_01','#ffffff',t.x,t.y,170,.85,.22,{s0:40});kEmit('spark_01','#ffcf6a',t.x,t.y,5,.86,{v:160,life:.35,s:44});setTimeout(()=>fuShake(1),850)},
 // 볼트 폭주 전격: 표적에 푸른 전기가 응축하며 불규칙하게 깜빡 → 폭주해 사방으로 번개 가지가 터져 나감. Lv4 두 번
 bolt:lv=>{const t=sgAim(),K=SG_K[lv-1];for(let k=0;k<4;k++)kS('spark_02','#9fd2ff',t.x,t.y,60*K,k*.08,.1,{ang:rnd(0,TAU),core:.4});kS('circle_05','#8fc4ff',t.x,t.y,70*K,0,.4,{s0:20,a:.8});
   for(let w=0;w<(lv>=4?2:1);w++){const d=.38+w*.16;kS('flare_01','#ffffff',t.x,t.y,150,d,.18,{s0:40});for(let k=0;k<7;k++){const an=k/7*TAU+rnd(-.2,.2);kS(k%2?'spark_05':'spark_06','#aad8ff',t.x+Math.cos(an)*70*K,t.y+Math.sin(an)*56*K,150*K,d,.22,{ang:an+Math.PI/2,core:.5})}}},
 // 팬텀 환영 타격: 표적 양옆에 분홍 환영(안개 형체)이 솟음 → 둘이 동시에 쳐서 분홍 충격이 겹쳐 퍼짐 → 환영이 흩어짐. Lv4 환영 셋
 phantom:lv=>{const t=sgAim(),K=SG_K[lv-1],n=lv>=4?3:2;for(let k=0;k<n;k++){const a=t.a+Math.PI/2+k*TAU/n,x=t.x+Math.cos(a)*60,y=t.y+Math.sin(a)*48;kS('smoke_03','#e7a1ff',x,y-24,90,0,.55,{sy:1.5,fin:.1,fout:.25,a:.8});kS('flame_02','#ffd6f5',x,y,70,0,.5,{anc:.95,a:.7});
   kS('slash_01','#f0b6ff',(x+t.x)/2,(y+t.y)/2,110*K,.35,.22,{ang:Math.atan2(t.y-y,t.x-x)+Math.PI/2,core:.6})}
   kS('scorch_01','#e7a1ff',t.x,t.y,170*K,.45,.45,{core:.5,s0:40});kS('scorch_02','#ffd6f5',t.x,t.y,130*K,.5,.4,{s0:30});kEmit('smoke_07','#c070d0',t.x,t.y,6,.48,{v:120,life:.6,s:50,a:.5,ground:1})},
 // 타이탄 거신 강타: 하늘에서 거대한 주먹 그림자 → 내리꽂혀 흙빛 폭발 → 흙먼지가 바닥으로 크게 퍼지고 파편이 솟았다 떨어짐
 titan:lv=>{const t=sgAim(),K=SG_K[lv-1],x=p.x+Math.cos(t.a)*70,y=p.y+Math.sin(t.a)*56;add({k:'sg2Shadow',x,y,r:100*K,T:.35,dur:.5,t:3});
   kS('scorch_03','#e0a060',x,y,180*K,.35,.4,{core:.5,s0:50});kS('flare_01','#fff0d0',x,y,150,.35,.2,{s0:40});for(let k=0;k<10;k++){const an=k/10*TAU;kS(k%2?'smoke_08':'smoke_10','#7a6450',x,y,120*K,.36,.9,{ground:1,blend:'source-over',a:.6,vx:Math.cos(an)*220,vy:Math.sin(an)*176,drag:2.8,s0:50,ang:an})}
   kEmit('dirt_03','#5e5040',x,y,8,.36,{dir:-Math.PI/2,spread:1.4,v:260,life:.8,s:38,g:520,blend:'source-over',spin:5});setTimeout(()=>{hitStopFx(36);fuShake(1)},350)},
 // 엑소시스트 정화 파동: 성수 물방울이 흩뿌려짐 → 발밑이 하얗게 정화되며 흰 금빛 안개가 원을 그리며 퍼짐 → 닿은 적의 보호막이 유리 조각처럼 깨짐, 요원 회복 빛
 exorcist:lv=>{const K=SG_K[lv-1],R=150*K;kEmit('flare_01','#d8ecff',p.x,p.y-30,10,0,{dir:-Math.PI/2,spread:1.6,v:150,life:.45,s:20,g:400,rot:false});kS('circle_05','#fff2cc',p.x,p.y,R*1.6,.15,1,{ground:1,a:.4,s0:40,fout:.4});
   for(let w=0;w<(lv>=3?2:1);w++)for(let k=0;k<12;k++){const an=k/12*TAU;kS('smoke_07','#fff0c8',p.x,p.y,90*K,.25+w*.2,.75,{ground:1,a:.45,vx:Math.cos(an)*R*1.8,vy:Math.sin(an)*R*1.45,drag:2.5,s0:30,ang:an})}
   kS('flame_04','#f6e2a0',p.x,p.y,90,.3,.6,{follow:p,anc:.95,a:.6});sgNear(R*1.1,6).forEach(e=>{const d=.3+Math.hypot(e.x-p.x,e.y-p.y)/R*.35;kS('flare_01','#ffffff',e.x,e.y,60,d,.15);kEmit('dirt_01','#e8f4ff',e.x,e.y,5,d,{v:140,life:.45,s:18,g:300})})}};
window.__sgCast=KG;
