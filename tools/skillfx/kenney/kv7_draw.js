
// ===== 요원 전용 기본 스킬 7차(2026-12-08): 요원 일러스트에 그려진 무기와 상징을 그대로 연출로 =====
// 저지 금빛 권총 + 금빛 빛줄기, 아이언사이드 청록 육각 방벽, 이지스 별 문장 원형 방패, 베스퍼 라벤더 리볼버, 레퀴엠 저격총 + 검은 깃털,
// 타이탄 주황 기계 거인의 드릴 팔, 엑소시스트 방울 + 부적 + 보랏빛 불꽃, 볼트 금빛 개틀링 + 전기, 리퍼 진홍 낫, 오라클 타로 카드,
// 고스트 흰 후드 + 단검 + 연기, 팬텀 보랏빛 마술사 카드 + 분신, 이클립스 검은 태양 + 주황 코로나, 블랙박스 데이터 큐브
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${clamp(a,0,1)})`};
function starPath(c,n,r1,r2,rot){c.beginPath();for(let i=0;i<n*2;i++){const r=i%2?r2:r1,a=rot+i*Math.PI/n;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath()}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath()}
const mz=a=>{try{const q=emissionPoint(a);if(q&&isFinite(q.x))return q}catch(_){}return {x:p.x+Math.cos(a)*16,y:p.y-14+Math.sin(a)*12}};
const posOf=(o,age)=>{const e=o.follow;return e===p?{x:p.x,y:p.y}:(e&&e.hp>0?{x:e.x,y:e.y}:{x:o.x,y:o.y})};
const KP=lv=>[1,1.25,1.55,1.9][lv-1];
const kDmg=(e,dl,dmg,col,fx,fy,push)=>kHitD(e,fx??p.x,fy??p.y,push||0,dl,dmg,col);

// --- 저지: 판결 문장(금빛 여덟 갈래 별, 채운 면) ---
R.kSeal=(c,o,q,age)=>{const P0=posOf(o,age),u=clamp(age/o.T0,0,1),eu=1-Math.pow(1-u,3),y=P0.y-o.oy-(1-eu)*o.H,f=clamp(age/.08,0,1)*clamp((o.dur-age)/.15,0,1),pl=age>o.TS?Math.max(0,1-(age-o.TS)/.22):0,r=o.r*(1+pl*.7);
  c.save();c.translate(P0.x,y);c.scale(1,.92);c.globalCompositeOperation='lighter';glow(c,o.col,0,0,r*2.4,(.3+pl*.7)*f);c.rotate(age*o.spin);
  const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(255,252,230,${f})`);g.addColorStop(.4,hexA(o.col,.95*f));g.addColorStop(1,hexA(o.col,0));c.fillStyle=g;starPath(c,4,r,r*.22,0);c.fill();c.rotate(Math.PI/4);starPath(c,4,r*.6,r*.18,0);c.fill();c.restore()};

// --- 아이언사이드: 청록 육각 방벽(칸마다 채운 면, 칸 사이 틈) → 앞으로 날아가는 육각 조각 ---
R.kHexWall=(c,o,q,age)=>{const a=o.a,cx=Math.cos(a),cy=Math.sin(a),px=-cy,py=cx,f=clamp((o.dur-age)/.2,0,1),rc=o.rc,W=rc*1.74,Hh=rc*1.5;c.save();c.globalCompositeOperation='lighter';
  for(const h of o.cells){const ta=age-h.d;if(ta<0)continue;const pop=clamp(ta/.12,0,1),sc=pop<1?easeOutBack(pop):1;let fl=0;for(const t of o.hits)if(age>t.t&&age<t.t+.16&&Math.abs(h.col-t.s)<1.3)fl=Math.max(fl,1-(age-t.t)/.16);
    const lat=(h.col+(h.row%2?.5:0))*W,R=o.R-Math.abs(lat)*Math.abs(lat)*.0016,lt=age-o.T;let fw=0,fa=1,spin=0;if(lt>0){fw=o.v*(1-Math.exp(-4*lt))/4*(1+h.r*.4);fa=clamp(1-lt/.45,0,1);spin=lt*(h.r-.5)*6}
    const x=p.x+cx*(R+fw)+px*lat,y=p.y-14+(cy*(R+fw)+py*lat)*.82-h.row*Hh*(1-clamp(lt*2,0,.6)),rr=rc*.9*sc;if(fa<=.01)continue;
    c.save();c.translate(x,y);c.rotate(spin);const al=f*fa*(.75+.25*Math.sin(age*14+h.r*9));const g=c.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,`rgba(${200+55*fl|0},255,252,${al})`);g.addColorStop(.55,`rgba(60,220,235,${al*.7})`);g.addColorStop(1,`rgba(40,180,220,${al*.18})`);c.fillStyle=g;
    c.beginPath();for(let k=0;k<6;k++){const an=Math.PI/6+k*Math.PI/3;c.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.9)}c.closePath();c.fill();if(fl>0)glow(c,'#ffffff',0,0,rr*1.4,fl*.8);c.restore()}
  c.restore();c.globalAlpha=1};

// --- 이지스: 별 문장이 새겨진 원형 방패(채운 면). 솟아오름 → 앞에 내리꽂혀 바닥에 눕고 → 사라짐 ---
R.kAegis=(c,o,q,age)=>{const up=clamp(age/o.T1,0,1),eU=1-Math.pow(1-up,3),sl=clamp((age-o.T2)/.12,0,1),eS=sl*sl,f=clamp(age/.06,0,1)*clamp((o.dur-age)/.35,0,1);
  const x=p.x+(o.ix-p.x)*eS,y=(p.y-24-60*eU)+(o.iy-(p.y-84))*eS,sc=(.35+.65*eU)*(1+.12*(1-sl)*(sl>0?1:0)),sy=1-.55*eS,r=o.r*sc,fl=age>o.T2+.12?Math.max(0,1-(age-o.T2-.12)/.25):0;
  c.save();c.translate(x,y);c.scale(1,sy);c.globalAlpha=f*.92;const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba(36,60,140,.75)');g.addColorStop(.68,'rgba(70,115,215,.7)');g.addColorStop(.86,'rgba(205,225,255,.9)');g.addColorStop(.95,'rgba(150,180,240,.55)');g.addColorStop(1,'rgba(120,160,240,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  const s=c.createLinearGradient(0,-r,0,r);s.addColorStop(0,'rgba(255,255,255,.95)');s.addColorStop(.5,'rgba(190,205,230,.95)');s.addColorStop(1,'rgba(140,155,190,.95)');c.fillStyle=s;starPath(c,4,r*.86,r*.14,-Math.PI/2);c.fill();c.globalAlpha=f*.7;starPath(c,4,r*.42,r*.1,-Math.PI/4);c.fill();
  c.globalCompositeOperation='lighter';c.globalAlpha=1;glow(c,'#7fb6ff',0,0,r*.28,f*(.9+fl));glow(c,'#ffffff',0,0,r*.12,f);if(fl>0)glow(c,'#bfe0ff',0,0,r*1.6,fl*.8);c.restore();c.globalAlpha=1};

// --- 레퀴엠: 검은 깃털(채운 잎 모양 + 밝은 깃대), 흩날림 ---
R.kFeather=(c,o,q,age)=>{c.save();for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T)continue;const u=a/s.T;let x,y;if(s.tx!==undefined){const e=1-Math.pow(1-u,2);x=s.x+(s.tx-s.x)*e+Math.sin(a*5+s.ph)*8*(1-u);y=s.y+(s.ty-s.y)*e}else{const mv=(1-Math.exp(-2.5*a))/2.5;x=s.x+s.vx*mv+Math.sin(a*4+s.ph)*10;y=s.y+s.vy*mv+30*a*a}
  const al=Math.min(1,a/.08)*(1-Math.pow(u,3)),L=s.sz,W=L*.28;c.save();c.translate(x,y);c.rotate(s.rot+Math.sin(a*6+s.ph)*.5+a*s.spin);c.globalAlpha=al;const g=c.createLinearGradient(-W,0,W,0);g.addColorStop(0,'#0c0612');g.addColorStop(.5,'#2a1838');g.addColorStop(1,'#120a1a');c.fillStyle=g;
  c.beginPath();c.moveTo(0,-L/2);c.quadraticCurveTo(W,-L*.1,W*.3,L/2);c.lineTo(-W*.3,L/2);c.quadraticCurveTo(-W,-L*.1,0,-L/2);c.fill();c.fillStyle=`rgba(190,150,230,${al*.6})`;c.fillRect(-.6,-L*.45,1.2,L*.95);c.restore()}c.restore();c.globalAlpha=1};

// --- 타이탄: 기계 거인의 드릴 팔이 하늘에서 내리꽂힘(금속 원뿔 + 회전 홈 + 주황 경고 줄무늬 몸통) ---
R.kDrill=(c,o,q,age)=>{const W=o.W,L=o.L,Hs=o.H;let off;if(age<o.T1){const u=age/o.T1;off=(1-u*u)*Hs}else if(age<o.T2)off=-6*Math.sin((age-o.T1)*40)*Math.exp(-(age-o.T1)*6);else{const u=(age-o.T2)/(o.dur-o.T2);off=u*u*Hs}
  const x=o.x+Math.sin(age*60)*1.5,ty=o.y-off,f=clamp((o.dur-age)/.12,0,1),sp=age*(age<o.T2?40:14);
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.save();c.globalAlpha=.55*clamp(1-off/Hs,0,1);c.translate(o.x,o.y);c.scale(1,.35);soft(c,'#000000',0,0,W*1.1,1);c.restore();
  c.globalAlpha=f;c.translate(x,ty);c.beginPath();c.moveTo(0,0);c.lineTo(W/2,-L);c.lineTo(-W/2,-L);c.closePath();c.save();c.clip();const g=c.createLinearGradient(-W/2,0,W/2,0);g.addColorStop(0,'#2c2f36');g.addColorStop(.45,'#d9dce2');g.addColorStop(.6,'#8d929c');g.addColorStop(1,'#25272d');c.fillStyle=g;c.fillRect(-W/2,-L,W,L);
  c.fillStyle='rgba(20,22,26,.75)';const st=L/6;for(let k=-1;k<8;k++){const yy=-((k*st+sp*8)%(L+st));c.beginPath();c.moveTo(-W/2,yy);c.lineTo(W/2,yy-st*.5);c.lineTo(W/2,yy-st*.5-st*.28);c.lineTo(-W/2,yy-st*.28);c.fill()}c.restore();
  const hw=W*.66,hh=L*.42,gb=c.createLinearGradient(-hw,0,hw,0);gb.addColorStop(0,'#7a2c06');gb.addColorStop(.4,'#ff8a2a');gb.addColorStop(1,'#6a2604');c.fillStyle=gb;c.fillRect(-hw,-L-hh,hw*2,hh);c.save();c.beginPath();c.rect(-hw,-L-hh*.35,hw*2,hh*.22);c.clip();for(let k=-6;k<8;k++){c.fillStyle=k%2?'#1a1a1a':'#ffcc1a';c.beginPath();c.moveTo(-hw+k*12,-L-hh*.35);c.lineTo(-hw+k*12+12,-L-hh*.35);c.lineTo(-hw+k*12+4,-L-hh*.13);c.lineTo(-hw+k*12-8,-L-hh*.13);c.fill()}c.restore();
  const ga=c.createLinearGradient(-W*.5,0,W*.5,0);ga.addColorStop(0,'#5a2004');ga.addColorStop(.5,'#d8661c');ga.addColorStop(1,'#4a1a03');c.fillStyle=ga;c.fillRect(-W*.45,-L-hh-600,W*.9,600);
  if(age>o.T1&&age<o.T2){c.globalCompositeOperation='lighter';glow(c,'#ffb060',0,0,W*.9,.7)}c.restore();c.globalAlpha=1};

// --- 엑소시스트: 부적(종이 + 붉은 글자 + 보랏빛 불꽃), 방울 ---
R.kCharm=(c,o,q,age)=>{const T1=o.T1,T2=o.T2,e=o.e;let x,y,rot;if(age<T1){const an=o.ang+age*2.4,r=46+age*30;x=p.x+Math.cos(an)*r;y=p.y-30+Math.sin(an)*r*.6-age*20;rot=Math.sin(age*6+o.ang)*.3}
  else if(age<T2||!(e&&e.hp>0)){const u=clamp((age-T1)/(T2-T1),0,1),an=o.ang+T1*2.4,r=46+T1*30,sx=p.x+Math.cos(an)*r,sy=p.y-30+Math.sin(an)*r*.6-T1*20,ex=e?e.x:o.x,ey=e?e.y-16:o.y,mx=(sx+ex)/2+Math.sin(o.ang)*60,my=Math.min(sy,ey)-80,v=1-u;x=v*v*sx+2*v*u*mx+u*u*ex;y=v*v*sy+2*v*u*my+u*u*ey;rot=u*TAU*1.5}
  else{x=e.x+Math.sin(age*7+o.ang)*1.5;y=e.y-16;rot=Math.sin(age*5+o.ang)*.15}
  const f=clamp(age/.1,0,1)*clamp((o.dur-age)/.15,0,1),s=o.s,ig=age>o.TB?clamp((age-o.TB)/.1,0,1):0;c.save();c.translate(x,y);c.rotate(rot);c.globalCompositeOperation='lighter';glow(c,'#b36bff',0,0,s*26,f*(.45+ig*.6));c.globalCompositeOperation='source-over';c.globalAlpha=f*(1-ig*.7);
  const g=c.createLinearGradient(0,-s*14,0,s*14);g.addColorStop(0,'#fbf3dc');g.addColorStop(1,'#e2cc98');c.fillStyle=g;c.fillRect(-s*6,-s*14,s*12,s*28);c.fillStyle='#c41e2a';c.fillRect(-s*4,-s*12,s*8,s*2.4);c.fillRect(-s*1,-s*8,s*2,s*16);c.fillRect(-s*4,-s*4,s*8,s*1.6);c.fillRect(-s*3,s*1,s*6,s*1.6);c.fillRect(-s*4.5,s*9,s*9,s*2.2);
  const fl=kTint('flame_02','#c87bff');if(fl){c.globalCompositeOperation='lighter';c.globalAlpha=f*(.6+ig*.4);const S=s*(22+ig*30);c.drawImage(fl,-S/2,-s*14-S*.9,S,S)}c.restore();c.globalAlpha=1};
R.kBell=(c,o,q,age)=>{const f=clamp(age/.12,0,1)*clamp((o.dur-age)/.2,0,1),x=p.x,y=p.y-78,sw=Math.sin(age*9)*.45*Math.exp(-((age%o.per))*2),s=o.s;let ring=0;for(const t of o.rings)if(age>t&&age<t+.25)ring=Math.max(ring,1-(age-t)/.25);
  c.save();c.translate(x,y);c.rotate(sw);c.globalAlpha=f;const g=c.createLinearGradient(-s,0,s,0);g.addColorStop(0,'#7a5a1a');g.addColorStop(.45,'#ffe7a0');g.addColorStop(1,'#8a6420');c.fillStyle=g;c.beginPath();c.moveTo(-s*.25,-s*.9);c.quadraticCurveTo(-s*.75,-s*.8,-s*.8,s*.1);c.quadraticCurveTo(-s*.85,s*.45,-s*1.05,s*.6);c.lineTo(s*1.05,s*.6);c.quadraticCurveTo(s*.85,s*.45,s*.8,s*.1);c.quadraticCurveTo(s*.75,-s*.8,s*.25,-s*.9);c.closePath();c.fill();c.fillStyle='#6a4a12';c.beginPath();c.arc(0,s*.72,s*.18,0,TAU);c.fill();
  c.globalCompositeOperation='lighter';glow(c,'#ffe7a0',0,0,s*1.6,f*(.25+ring*.8));glow(c,'#c87bff',0,s*.4,s*2.4,f*ring*.6);c.restore();c.globalAlpha=1};

// --- 리퍼: 진홍 낫이 크게 휘둘러짐(채운 칼날 + 지나간 자리 진홍 잔광) ---
R.kScythe=(c,o,q,age)=>{const u=clamp(age/o.T,0,1),eu=1-Math.pow(1-u,2.4),th=o.a0+(o.a1-o.a0)*eu,f=clamp((o.dur-age)/.25,0,1),R=o.R,x=p.x,y=p.y-12,dir=Math.sign(o.a1-o.a0);c.save();c.translate(x,y);c.scale(1,.82);c.globalCompositeOperation='lighter';
  const N=22,span=Math.min(Math.abs(th-o.a0),2.2);for(let k=0;k<N;k++){const t0=th-dir*span*(k/N),t1=th-dir*span*((k+1)/N),al=f*Math.pow(1-k/N,1.6)*.6;c.fillStyle=`rgba(255,${40+60*(1-k/N)|0},${60},${al})`;c.beginPath();c.arc(0,0,R,t0,t1,dir<0);c.arc(0,0,R*(.38+.3*k/N),t1,t0,dir>0);c.closePath();c.fill()}
  if(u<1||age<o.T+.08){const b0=th-dir*.05,b1=th+dir*.32;c.globalCompositeOperation='source-over';c.globalAlpha=f;const g=c.createRadialGradient(0,0,R*.7,0,0,R*1.05);g.addColorStop(0,'#3a0a10');g.addColorStop(.7,'#d8d8e2');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.beginPath();c.arc(0,0,R*1.04,b0,b1,dir<0);c.arc(0,0,R*.78,b1,b0,dir>0);c.closePath();c.fill();c.globalCompositeOperation='lighter';glow(c,'#ff2a3a',Math.cos(th)*R*.9,Math.sin(th)*R*.9,R*.4,f*.8)}
  c.restore();c.globalAlpha=1};

// --- 오라클: 타로 카드(뒷면 보라 + 금 마름모, 앞면 금빛 눈). 요원 둘레를 돌다 → 표적 위에 둥글게 자리 잡고 뒤집힘 → 빛을 쏨 ---
R.kTarot=(c,o,q,age)=>{const T1=o.T1,T2=o.T2,T3=o.T3;let x,y,flip=0,sc=1;const ob=o.ang+age*3;if(age<T1){x=p.x+Math.cos(ob)*54;y=p.y-40+Math.sin(ob)*24;sc=.8+.2*Math.sin(ob)}else{const sx=p.x+Math.cos(o.ang+T1*3)*54,sy=p.y-40+Math.sin(o.ang+T1*3)*24,tx=o.tx+Math.cos(o.slot)*o.rr,ty=o.ty-70+Math.sin(o.slot)*o.rr*.55,u=clamp((age-T1)/(T2-T1),0,1),e=1-Math.pow(1-u,3);x=sx+(tx-sx)*e;y=sy+(ty-sy)*e-Math.sin(u*Math.PI)*40;flip=clamp((age-T2)/.18,0,1)}
  const f=clamp(age/.1,0,1)*clamp((o.dur-age)/.2,0,1),cs=o.s*sc,w=cs*22,h=cs*34,fx=Math.cos(flip*Math.PI),pulse=age>T3?Math.max(0,1-(age-T3)/.3):0;c.save();c.translate(x,y);c.rotate(age<T1?Math.sin(ob)*.2:0);c.globalCompositeOperation='lighter';glow(c,fx>0?'#a070ff':'#ffd27a',0,0,h*.9,f*(.35+pulse*.8));c.globalCompositeOperation='source-over';c.scale(Math.max(.06,Math.abs(fx)),1);c.globalAlpha=f;
  if(fx>0){const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,'#5a2aa8');g.addColorStop(1,'#26104e');c.fillStyle=g;rrect(c,-w/2,-h/2,w,h,w*.12);c.fill();c.fillStyle='#e8c46a';c.beginPath();c.moveTo(0,-h*.3);c.lineTo(w*.26,0);c.lineTo(0,h*.3);c.lineTo(-w*.26,0);c.closePath();c.fill();c.fillStyle='#2a1050';c.beginPath();c.moveTo(0,-h*.15);c.lineTo(w*.12,0);c.lineTo(0,h*.15);c.lineTo(-w*.12,0);c.closePath();c.fill()}
  else{c.fillStyle='#d8b45a';rrect(c,-w/2,-h/2,w,h,w*.12);c.fill();c.fillStyle='#fbf1d6';rrect(c,-w*.4,-h*.42,w*.8,h*.84,w*.08);c.fill();c.fillStyle='#7a3ac8';c.beginPath();c.moveTo(-w*.32,0);c.quadraticCurveTo(0,-h*.2,w*.32,0);c.quadraticCurveTo(0,h*.2,-w*.32,0);c.fill();c.fillStyle='#ffd27a';c.beginPath();c.arc(0,0,w*.1,0,TAU);c.fill()}
  c.restore();c.globalAlpha=1};

// --- 고스트: 던지는 단검(쇠빛 칼날 + 붉은 술), 날아가는 자리 옅은 잔상 ---
R.kKnife=(c,o,q,age)=>{c.save();for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T+.25)continue;const u=clamp(a/s.T,0,1),e=u*u*(3-2*u),x=s.x+(s.tx-s.x)*e,y=s.y+(s.ty-s.y)*e,an=Math.atan2(s.ty-s.y,s.tx-s.x),al=a<s.T?1:1-(a-s.T)/.25,L=s.L;c.save();c.translate(x,y);c.rotate(an);
  c.globalCompositeOperation='lighter';c.globalAlpha=al*.35*(u<1?1:0);const tr=c.createLinearGradient(-L*3,0,0,0);tr.addColorStop(0,'rgba(220,230,240,0)');tr.addColorStop(1,'rgba(230,240,255,.8)');c.fillStyle=tr;c.fillRect(-L*3,-1.5,L*3,3);
  c.globalCompositeOperation='source-over';c.globalAlpha=al;const g=c.createLinearGradient(0,-L*.12,0,L*.12);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#a8b0bc');g.addColorStop(1,'#4a505a');c.fillStyle=g;c.beginPath();c.moveTo(L*.6,0);c.lineTo(0,-L*.12);c.lineTo(-L*.1,0);c.lineTo(0,L*.12);c.closePath();c.fill();c.fillStyle='#2a2a30';c.fillRect(-L*.4,-L*.05,L*.32,L*.1);c.fillStyle='#d82030';c.fillRect(-L*.55,-L*.07,L*.16,L*.14);c.restore()}c.restore();c.globalAlpha=1};

// --- 팬텀: 마술사 카드(검보라 뒷면 + 흰 스페이드 앞면, 빙글빙글 돌며 날아감) ---
R.kPCard=(c,o,q,age)=>{c.save();for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T)continue;const u=a/s.T;let x,y;if(s.orb){const an=s.ang+a*s.w,r=s.r*(1-u*.7);x=s.cx+Math.cos(an)*r;y=s.cy+Math.sin(an)*r*.7}else{const e=1-Math.pow(1-u,2);x=s.x+(s.tx-s.x)*e;y=s.y+(s.ty-s.y)*e-Math.sin(u*Math.PI)*s.arc}
  const al=Math.min(1,a/.06)*(u>.8?(1-u)/.2:1),w=s.sz*.7,h=s.sz,sp=Math.cos(a*s.spin);c.save();c.translate(x,y);c.rotate(s.rot+a*3);c.scale(Math.max(.08,Math.abs(sp)),1);c.globalAlpha=al;
  if(sp>0){c.fillStyle='#2a1040';rrect(c,-w/2,-h/2,w,h,w*.15);c.fill();c.fillStyle='#8a4ad8';c.beginPath();c.moveTo(0,-h*.32);c.lineTo(w*.28,0);c.lineTo(0,h*.32);c.lineTo(-w*.28,0);c.fill()}else{c.fillStyle='#f6f0ff';rrect(c,-w/2,-h/2,w,h,w*.15);c.fill();c.fillStyle='#4a1a78';c.beginPath();c.moveTo(0,-h*.24);c.bezierCurveTo(w*.34,-h*.02,w*.2,h*.16,0,h*.04);c.bezierCurveTo(-w*.2,h*.16,-w*.34,-h*.02,0,-h*.24);c.fill();c.fillRect(-w*.04,0,w*.08,h*.2)}
  c.globalCompositeOperation='lighter';c.globalAlpha=al*.5;glow(c,'#b070ff',0,0,h*.8,.5);c.restore()}c.restore();c.globalAlpha=1};

// --- 데이터 패널(블랙박스): 반투명 청록 세로 판이 떠오름 ---
R.kPanel=(c,o,q,age)=>{c.save();c.globalCompositeOperation='lighter';for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T)continue;const u=a/s.T,al=Math.min(1,a/.1)*(1-u)*(.25+.15*Math.sin(a*20+s.ph));const x=s.x,y=s.y-a*s.v;const g=c.createLinearGradient(0,y-s.h/2,0,y+s.h/2);g.addColorStop(0,`rgba(80,240,225,0)`);g.addColorStop(.5,`rgba(80,240,225,${al})`);g.addColorStop(1,`rgba(80,240,225,0)`);c.fillStyle=g;c.fillRect(x-s.w/2,y-s.h/2,s.w,s.h)}c.restore()};
