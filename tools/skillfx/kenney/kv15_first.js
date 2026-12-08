// ===== 15차(2026-12-08): 저지, 레퀴엠을 기본 13종과 같은 그리기 방식으로 다시 만듦 =====
// 기본 13종의 결: 0.6~1.1초 안에 끝나는 크고 부드러운 모양 하나(절차 텍스처 + glow + 연기 덩어리 + 불티 입자), 작은 조각을 흩뿌리지 않음, 선과 고리 테두리 없음
// 저지 전용 빛기둥 텍스처(광휘 파동 빛기둥과 다른 그림): 가운데 흰 심지, 금빛 테두리, 위로 갈수록 가늘고 흐려짐
const sJudgeCol=()=>tex('jvcol1',128,(u,v,o)=>{const x=Math.abs(u-.5)*2,taper=.35+.65*v,xx=x/taper,core=Math.exp(-Math.pow(xx/.18,2)),hal=Math.exp(-Math.pow(xx/.6,2))*.55,f=clamp(v*2.2,0,1)*(1-sm(v,.92,1)*.5),I=(core+hal)*f*clamp((1-xx)*3,0,1);o[0]=255;o[1]=214+41*core;o[2]=140+115*core;o[3]=clamp(I,0,1)});
// 레퀴엠 관통 자국 텍스처: 앞이 두껍고 뒤로 가늘어지는 보랏빛 공기 찢김(가장자리 흐림, 선 아님)
const sReqWake=()=>tex('rqwake1',128,(u,v,o)=>{const y=Math.abs(v-.5)*2,w=.15+.85*(1-u),yy=y/w,I=Math.exp(-Math.pow(yy/.45,2))*Math.pow(1-u,.6)*clamp(u*8,0,1)*(.85+.3*(fbm(u*6,v*2,2)-.5));o[0]=200+55*Math.exp(-yy*yy*20);o[1]=150+90*Math.exp(-yy*yy*20);o[2]=255;o[3]=clamp(I,0,1)});
// 저지 판결: 표적들 위로 금빛 기둥이 리볼버 연사 박자로 차례차례 내리꽂힘. 기둥마다 바닥에 금빛 번짐과 연기 덩어리, 불티. 마지막 한 줄기는 크게
R.jVerdict=(c,o,q,age)=>{const P=sJudgeCol();c.globalCompositeOperation='lighter';
  o.hs.forEach((h,i)=>{const t=(age-h.dl)/h.T;if(t<0||t>1)return;const e=h.e,x=e&&e.hp>0?(h.x=e.x):h.x,y=e&&e.hp>0?(h.y=e.y):h.y;
    // 내리꽂힘: 위에서 바닥까지 0.06초 만에 뻗고, 폭은 처음에 넓었다가 가늘어지며 사라짐
    const reach=clamp(t/.12,0,1),Wd=h.W*(t<.12?1.25:1.25-(t-.12)/.88*.85),H=h.H*ease(reach),al=t<.1?1:1-easeIn((t-.1)/.9);
    c.globalAlpha=al*SK.am;c.drawImage(P,x-Wd/2,y-H,Wd,H+4);
    glow(c,'#fff4d6',x,y-2,h.W*(1.3-t*.5),al*.9);glow(c,'#ffbf4a',x,y,h.W*3.2*(.6+.4*ease(t)),al*.4);
    if(!h.fx&&t>.08){h.fx=true;sparks(x,y-4,'#ffe2a0',h.big?14:6,h.big?320:200,{dir:-Math.PI/2,spread:2.6,life:h.big?1.1:.8});if(h.big){hitStopFx(36);shake=Math.max(shake,1)}
      h.pf=mkPuffs(srand(o.seed+i*7),h.big?8:5,h.W*2.6,{d0:.15,d1:1,r:.3,sw:.4,fy:.55})}
    if(h.pf)snowDust(c,x,y,h.pf,clamp((t-.08)/.92,0,1),1.4,6,.4,sDust,'source-over')})};
// 레퀴엠 진혼: 표적 둘레로 검은 연기와 보랏빛이 빨려 들어 표식 → 한 발: 표적에서 줄 끝까지 보랏빛 공기 찢김이 번쩍, 표적은 검은 연기 덩어리가 터지며 큰 충격, 뒤쪽 적은 차례로 작게 터짐
R.rqShot=(c,o,q,age)=>{const F=o.F,t=o.tg,x=t&&t.hp>0?(o.x=t.x):o.x,y=t&&t.hp>0?(o.y=t.y):o.y;
  if(age<F){const k=age/F;c.globalCompositeOperation='source-over';
    if(!o.pin)o.pin=mkPuffs(srand(o.seed),7,o.r*1.6,{d0:1,d1:.1,r:.3,sw:-.6,fy:.7});snowDust(c,x,y-10,o.pin,k,1.2,0,.5,sDust);
    c.globalCompositeOperation='lighter';glow(c,'#9a5cff',x,y-10,o.r*(1.1-.5*k),.35*k);glow(c,'#e8d8ff',x,y-10,o.r*.25*k,.6*k);return}
  const u=age-F;c.globalCompositeOperation='lighter';
  // 공기 찢김: 표적에서 관통 방향으로(요원 쪽은 그리지 않음)
  if(u<.32){const a=1-easeIn(u/.32),L=o.L*(.55+.45*ease(clamp(u/.06,0,1))),Wd=o.r*(1.1-u*1.2);c.save();c.translate(x,y-10);c.rotate(o.ang);c.globalAlpha=a*.85*SK.am;c.drawImage(sReqWake(),0,-Wd/2,L,Wd);c.restore()}
  // 표적 충격
  if(u<.5){const a=1-easeIn(u/.5);glow(c,'#ffffff',x,y-10,o.r*.6*(1-u),a);glow(c,'#a86aff',x,y-10,o.r*(1.4+u*2),a*.55)}
  if(!o.pop){o.pop=1;o.po=mkPuffs(srand(o.seed+3),9,o.r*1.9,{d0:.1,d1:1.05,r:.3,sw:.5,fy:.7});sparks(x,y-10,'#d8b8ff',14,380,{dir:o.ang,spread:1.6,life:.9});hitStopFx(o.lv>=3?46:38);shake=Math.max(shake,1)}
  snowDust(c,x,y-10,o.po,clamp(u/.9,0,1),1.6,8,.6,sDust);
  // 관통한 뒤쪽 적: 탄이 닿는 순서대로 작게 터짐
  c.globalCompositeOperation='lighter';for(const h of o.pierce){const v=u-h.dl;if(v<0||v>.35)continue;const ex=h.e.hp>0?(h.x=h.e.x):h.x,ey=h.e.hp>0?(h.y=h.e.y):h.y,a=1-v/.35;glow(c,'#f0e4ff',ex,ey-8,14*(1-v),a);glow(c,'#9a5cff',ex,ey-8,36*(.6+v),a*.5);if(!h.fx){h.fx=1;sparks(ex,ey-8,'#c8a0ff',5,240,{dir:o.ang,spread:1.2})}}};
Object.assign(KG,{
 judge:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgTop(400,[3,4,5,6][lv-1]);if(!ts.length)return;const nS=[6,6,8,10][lv-1],dt=.065,hs=[];
   for(let k=0;k<nS;k++){const e=ts[k%ts.length];hs.push({e,x:e.x,y:e.y,dl:.05+k*dt,T:.42,W:20*K,H:200*K});kDmg(e,.05+k*dt+.03,24*P,'#ffe2a0',e.x,e.y-200,4)}
   // 마지막 판결: 가장 센 표적에 굵은 기둥(4단계는 표적 모두)
   const FN=.05+nS*dt+.06;(lv>=4?ts:[ts[0]]).forEach((e,i)=>{hs.push({e,x:e.x,y:e.y,dl:FN+i*.05,T:.62,W:44*K,H:300*K,big:true});kAreaHit(e.x,e.y,(70+8*lv)*K,FN+i*.05+.04,(lv>=4?30:64)*P,'#ffcf6a',22)});
   add({k:'jVerdict',x:p.x,y:p.y,hs,dur:FN+.75,t:3})},
 requiem:lv=>{const K=SG_K[lv-1],P=KP(lv),pool=sgTop(520,[1,1,2,3][lv-1]);if(!pool.length)return;
   pool.forEach((t,si)=>{const F=.36,d0=si*.3,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang),td=Math.hypot(t.x-p.x,t.y-p.y);
     const line=enemies.filter(e=>{if(e.hp<=0||e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<420&&Math.abs(-vx*sa+vy*ca)<(22+5*lv)*K}).sort((a1,b1)=>Math.hypot(a1.x-t.x,a1.y-t.y)-Math.hypot(b1.x-t.x,b1.y-t.y)).slice(0,[2,3,5,7][lv-1]);
     add({k:'rqShot',x:t.x,y:t.y,tg:t,F,ang,r:46*K,L:440,lv,delay:d0,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:Math.hypot(e.x-t.x,e.y-t.y)/2600})),dur:F+.95,t:3});
     kDmg(t,d0+F,180*P,'#d8b0ff',p.x,p.y,24);line.forEach(e=>kDmg(e,d0+F+Math.hypot(e.x-t.x,e.y-t.y)/2600,55*P,'#d8b0ff',p.x,p.y,12));
     // 깃털은 표적 충격 때 한 번만(크게, 적게)
     const bf=[];for(let k=0;k<8;k++){const an=ang+rnd(-1.4,1.4),v=rnd(60,150);bf.push({x:t.x,y:t.y-10,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8-50,d:d0+F,T:rnd(.9,1.3),sz:rnd(24,30)*K,rot:rnd(0,6),spin:rnd(-4,4),ph:rnd(0,6)})}add({k:'kFeather',gl:.22,wd:.42,x:t.x,y:t.y,ps:bf,dur:d0+F+1.4,t:3})});
   // 4단계: 첫 표적 자리에 검은 연기가 남아 잠깐 더 벰
   if(lv>=4){const t=pool[0];for(let k=0;k<4;k++)kAreaHit(t.x,t.y,100*K,.36+(pool.length-1)*.3+.2+k*.18,14*P,'#c8a0ff',4)}},
});
