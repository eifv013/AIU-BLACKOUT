// ===== 16차(2026-12-08): 사용자가 OK한 사례의 구성 그대로 =====
// 저지 = 심판의 빛(OK: "그래 이런 느낌이지") 구성: 하늘에서 벼락 줄기가 떨어짐 → 양옆이 밝은 빛기둥 + 기둥을 따라 함께 내려오는 빛 고리(지이잉) → 바닥에서 왕관처럼 튀는 빛 물보라, 흰 번쩍, 먼지. 저지는 금빛, 리볼버 박자로 차례차례
// 레퀴엠 = 레일건(OK: "잘했다") 구성: 총구(요원 손 위치)에 빛이 모임(0.3초) → 굵은 빛줄기와 저격 예광탄이 한 번에 꿰뚫음 → 맞은 적마다 작은 폭발. 레퀴엠은 보랏빛, 마지막 표적에 검은 연기와 검은 깃털
// 그림은 전부 저지, 레퀴엠 전용으로 새로 만듦(심판의 빛, 레일건 그림 재사용 안 함)
const sJPil=()=>tex('jpil16',256,(u,w,o)=>{const x=u*2-1,ax=Math.abs(x);o[3]=0;if(ax>=1)return;const core=Math.exp(-Math.pow(ax/.2,2)),edge=Math.exp(-Math.pow((ax-.62)/.16,2))*.55,halo=Math.exp(-Math.pow(ax/.55,2))*.35,flow=.9+.2*(fbm(u*3+11,w*1.1+3,2)-.5),a=(core+edge+halo)*flow*clamp(w*3,0,1)*clamp((1-ax)*4,0,1);o[0]=255;o[1]=210+45*core;o[2]=120+135*core;o[3]=clamp(a,0,1)});
const sJHalo=()=>tex('jhalo16',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x),n=fbm(Math.cos(a)*1.6+14,Math.sin(a)*1.6+2,2),d=Math.abs(r-.8);o[0]=255;o[1]=226;o[2]=150;o[3]=clamp(Math.exp(-Math.pow(d/(.03+.03*n),2))+Math.exp(-d/.1)*.3,0,1)*(.7+.3*n)*clamp((1-r)*12,0,1)});
const sJCrown=()=>tex('jcrown16',256,(u,w,o)=>{const x=u*2-1,y=w*2-1,r=Math.hypot(x,y),a=Math.atan2(y,x);o[0]=255;o[1]=214;o[2]=130;o[3]=0;if(r>=1)return;const len=.45+.55*Math.pow(fbm(Math.cos(a)*3+17,Math.sin(a)*3+6,2),1.2),ray=Math.pow(fbm(Math.cos(a)*7+9,Math.sin(a)*7+1,2),2)*1.9,t=r/len;if(t>=1)return;o[3]=clamp(Math.pow(1-t,.8)*(.3+ray)*clamp(r*6,0,1),0,1);const wt=clamp(ray*(1-t),0,1);o[1]=214+41*wt;o[2]=130+125*wt});
const sJStreak=()=>sStreak('jgold16',255,214,140,.6);
const jHalo=(c,x,y,rad,al,rot)=>{if(al<=.02)return;c.save();c.translate(x,y);c.scale(1,.3);c.rotate(rot);c.globalAlpha=clamp(al*SK.am,0,1);c.drawImage(sJHalo(),-rad,-rad,rad*2,rad*2);c.restore();c.globalAlpha=1};
// 레퀴엠 전용: 굵은 보랏빛 빛줄기(가로 방향 띠, 흐름 무늬), 검은 보랏빛 연기
const sRqBeam=()=>tex('rqbeam16',256,(u,w,o)=>{const y=Math.abs(w*2-1),n=fbm(u*5+2,w*3,3),core=Math.exp(-Math.pow(y/.16,2)),hal=Math.exp(-Math.pow(y/.5,2))*(.35+.4*n),a=(core+hal)*clamp(u*14,0,1)*clamp((1-u)*6,0,1);o[0]=190+65*core;o[1]=140+110*core;o[2]=255;o[3]=clamp(a,0,1)});
function sRqSmoke(v,l){const thr=[.12,.3,.5][l];return tex('rqsmk16_'+v+'_'+l,128,(u,w,o)=>{const x=u*2-1,y=w*2-1,wx=x+(fbm(u*2.2+v*5.1,w*2.2+3.7,2)-.5)*.5,wy=y+(fbm(u*2.2+9.3,w*2.2+v*4.2,2)-.5)*.5,d=Math.hypot(wx,wy),n=fbm(u*3.2+v*7.3,w*3.2+v*3.1,4),f=fbm(u*9+v*2.7,w*9+1.3,3);let a=clamp(((1-d)*1.25+(n-.5)*1.25+(f-.5)*.45-thr)*2.1,0,1);a=a*a*(3-2*a)*clamp((1-d)*4,0,1)*clamp((1-Math.hypot(x,y))*6,0,1);const lit=clamp(.5+(n-.5)*1.1+(f-.5)*.5-(x+y)*.16,0,1);o[0]=16+lit*50;o[1]=10+lit*26;o[2]=28+lit*68;o[3]=a*.8})}
// 검은 깃털: 가는 깃대 + 결이 파인 깃털판, 빛남 없음, 천천히 흔들리며 떨어짐
R.rqFeather=(c,o,q,age)=>{c.globalCompositeOperation='source-over';for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T)continue;const u=a/s.T,mv=(1-Math.exp(-3*a))/3,sw=Math.sin(a*3+s.ph);
  const x=s.x+s.vx*mv+sw*14*Math.min(1,a*2),y=s.y+s.vy*mv+18*a*a+6*a,al=Math.min(1,a/.06)*(1-Math.pow(u,2.5))*.95*SK.am,L=s.sz,W=L*.2;
  c.save();c.translate(x,y);c.rotate(s.rot+sw*.6);c.globalAlpha=al;const g=c.createLinearGradient(-W,0,W,0);g.addColorStop(0,'#05030a');g.addColorStop(.45,'#1e1430');g.addColorStop(.55,'#2a1c40');g.addColorStop(1,'#07040c');c.fillStyle=g;
  c.beginPath();c.moveTo(0,-L*.5);c.bezierCurveTo(W*1.1,-L*.32,W*1.05,L*.2,W*.15,L*.42);c.lineTo(-W*.15,L*.42);c.bezierCurveTo(-W*1.05,L*.2,-W*1.1,-L*.32,0,-L*.5);c.fill();
  c.globalCompositeOperation='destination-out';c.lineWidth=Math.max(.6,L*.035);c.strokeStyle='rgba(0,0,0,.55)';c.beginPath();for(let k=0;k<4;k++){const yy=-L*.25+k*L*.17;c.moveTo(W*.15,yy);c.lineTo(W*.95,yy-L*.1);c.moveTo(-W*.15,yy+L*.05);c.lineTo(-W*.95,yy-L*.05)}c.stroke();c.globalCompositeOperation='source-over';
  c.strokeStyle='rgba(150,120,190,.55)';c.lineWidth=Math.max(.7,L*.03);c.beginPath();c.moveTo(0,-L*.46);c.quadraticCurveTo(W*.12,0,0,L*.6);c.stroke();c.restore()}c.globalAlpha=1};
// 저지 심판: ① 요원에게서 금빛 한 줄기가 하늘로 솟음(심판 요청) ② 리볼버 박자로 표적마다 금빛 벼락: 떨어지는 줄기 → 빛기둥 + 함께 내려오는 빛 고리 → 바닥 왕관 물보라, 번쩍, 먼지 ③ 판결: 큰 벼락(고리 3겹), 바닥 금빛 자국과 오르는 불티 ④ 3단계부터 판결 자리 둘레로 작은 벼락 여진
R.jSmite=(c,o,q,age)=>{const K=o.K;c.globalCompositeOperation='lighter';
  if(age<o.c0+.15){const k=clamp(age/o.c0,0,1),f=age<o.c0?1:1-(age-o.c0)/.15,sx=p.x,sy=p.y-22;glow(c,'#ffd27a',sx,sy,(22+12*k)*K,(.3+.5*k)*f);drawStreak(c,sJStreak(),sx,sy-120*K*k,Math.PI/2,120*K*k+1,(5+8*k)*K,.7*f);
    if(!o.cm){o.cm=1;for(let i=0;i<10;i++){const dx=rnd(-30,30)*K;part({kind:'mote',x:sx+dx,y:sy+rnd(0,20),vx:-dx*1.5,vy:-rnd(300,520),life:.3,color:'#ffe2a0',size:1.4,drag:.4})}}}
  o.pts.forEach((P,i)=>{const b=age-P.t;if(b<-.1||b>1)return;if(P.e&&P.e.hp>0){P.x=P.e.x;P.y=P.e.y}const px=P.x,py=P.y,s=P.s,Hh=300*K*s,br=P.br;
    // 빛 고리: 벼락과 함께 위에서 차례로 내려옴(판결은 3겹)
    for(let j=0;j<(P.big?3:1);j++){const ur=(b+.1-j*.05)/.3;if(ur>0&&ur<1)jHalo(c,px,py-Hh*(.9-.84*ur),br*(.45+.4*ur)*(1+j*.18),Math.sin(Math.PI*ur)*.85,i*1.7+j)}
    if(b<0){const k=(b+.1)/.1,y=py-560*(1-k);drawStreak(c,sJStreak(),px,y-70*s,Math.PI/2,80*s,14*K*s,.75);return}
    if(!P.on){P.on=1;if(P.big){hitStopFx(o.lv>=3?40:32);shake=Math.max(shake,1)}P.pf=mkPuffs(srand(o.seed+i*13),P.big?7:5,br,{d0:.15,d1:1.1,r:.45});
      for(let j=0;j<(P.big?14:8);j++){const a=rnd(0,TAU),v=rnd(140,P.big?460:340);part({kind:'spark',x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6-rnd(40,220),life:rnd(.2,.45),color:Math.random()<.6?'#ffffff':'#ffe2a0',size:rnd(1,2),drag:2.4})}
      if(P.big)for(let j=0;j<12;j++)part({kind:'mote',x:px+rnd(-br*.6,br*.6),y:py-rnd(0,16),vx:rnd(-16,16),vy:-rnd(60,150),life:rnd(.8,1.3),color:'#ffd88a',size:rnd(1.2,2),drag:.6})}
    if(b<.26){const u=b/.26,g=1-u,W=br*.42*(.55+.45*g);c.globalAlpha=clamp(g*1.1*SK.am,0,1);c.drawImage(sJPil(),px-W,py-Hh,W*2,Hh);c.globalAlpha=1}
    if(b<.34){const u=b/.34,g=1-u;c.save();c.translate(px,py);c.scale(1,.52);const cr=br*(.8+1.5*ease(u));c.globalAlpha=clamp(g*1.1*SK.am,0,1);c.drawImage(sJCrown(),-cr,-cr,cr*2,cr*2);c.restore();c.globalAlpha=1;
      if(b<.14){const f=1-b/.14;glow(c,'#ffffff',px,py-8,br*(.6+.6*(1-f)),f);c.save();c.translate(px,py);c.scale(1,.5);glow(c,'#fff0c4',0,0,br*(1+.8*(1-f)),f*.8);c.restore()}}
    if(P.big&&b<.9){const g=1-b/.9;c.save();c.translate(px,py);c.scale(1,.5);glow(c,'#ffb43a',0,0,br*1.5,.35*g);c.restore()}
    if(b<.45&&P.pf){snowDust(c,px,py,P.pf,b/.45,.9,8,.3,sDust);c.globalCompositeOperation='lighter'}})};
// 레퀴엠 저격: ① 총구(요원 손)에 보랏빛이 모이고, 표적 둘레 검은 연기가 빨려 듦 ② 발사: 굵은 보랏빛 빛줄기가 총구에서 줄 끝까지 한 번에 뻗고 0.3초에 걸쳐 가늘어지며 사라짐(예광탄과 총구 섬광은 저격탄 그리기 shot이 함께 그림) ③ 표적: 흰 번쩍 + 보랏빛 번짐 + 검은 연기 폭발 + 검은 깃털 ④ 꿰뚫린 뒤쪽 적마다 작은 폭발
R.rqRail=(c,o,q,age)=>{const F=o.F,t=o.tg;if(t&&t.hp>0&&age<F){o.tx=t.x;o.ty=t.y}const K=o.K,m=o.m||(o.m=mz(Math.atan2(o.ty-p.y,o.tx-p.x)));if(age<F){o.m=mz(Math.atan2(o.ty-p.y,o.tx-p.x))}
  const mx=o.m.x,my=o.m.y,ang=Math.atan2(o.ty-10-my,o.tx-mx),ca=Math.cos(ang),sa=Math.sin(ang);
  if(age<F){const k=age/F;c.globalCompositeOperation='lighter';glow(c,'#9a5cff',mx,my,(10+18*k)*K,.75*k);glow(c,'#ffffff',mx,my,(3+5*k)*K,.9*k);
    if(!o.cm){o.cm=1;for(let i=0;i<8;i++){const a=rnd(0,TAU),d=rnd(26,44)*K;part({kind:'mote',x:mx+Math.cos(a)*d,y:my+Math.sin(a)*d,vx:-Math.cos(a)*d*3.4,vy:-Math.sin(a)*d*3.4,life:F*.9,color:'#d8c0ff',size:1.3,drag:.6})}}
    c.globalCompositeOperation='source-over';if(!o.pin)o.pin=mkPuffs(srand(o.seed),6,o.r*1.4,{d0:1,d1:.15,r:.28,sw:-.6,fy:.7});snowDust(c,o.tx,o.ty-10,o.pin,k,1.1,0,.75,sRqSmoke);c.globalCompositeOperation='lighter';glow(c,'#9a5cff',o.tx,o.ty-10,o.r*(1.1-.4*k),.5*k);return}
  if(!o.fired){o.fired=1;o.fx0={mx,my,ang};add({k:'shot',x:mx,y:my,x2:o.tx,y2:o.ty-10,kind:'snipe',muz:true,r:20,dur:.62,t:o.lv-1,color:'#c4a0ff'});shake=Math.max(shake,1)}
  const u=age-F,{mx:x0,my:y0,ang:a0}=o.fx0,c0=Math.cos(a0),s0=Math.sin(a0);c.globalCompositeOperation='lighter';
  if(u<.34){const f=1-easeIn(u/.34),Wd=o.r*.7*(1-u*1.6)+4,L=o.L;c.save();c.translate(x0,y0);c.rotate(a0);c.globalAlpha=clamp(f*.95*SK.am,0,1);c.drawImage(sRqBeam(),0,-Wd/2,L,Wd);c.restore();glow(c,'#c8a0ff',x0,y0,24*K*f+6,f*.8)}
  if(u<.5){const a=1-easeIn(u/.5);glow(c,'#ffffff',o.tx,o.ty-10,o.r*.45*(1-u),a);glow(c,'#a86aff',o.tx,o.ty-10,o.r*(1.3+u*2),a*.55)}
  if(!o.pop){o.pop=1;o.po=mkPuffs(srand(o.seed+3),8,o.r*1.6,{d0:.1,d1:1.05,r:.28,sw:.5,fy:.7})}
  c.globalCompositeOperation='source-over';snowDust(c,o.tx,o.ty-10,o.po,clamp(u/1,0,1),1.25,14,.7,sRqSmoke);c.globalCompositeOperation='lighter';
  for(const h of o.pierce){const v=u-h.dl;if(v<0||v>.35)continue;const e=h.e,ex=e.hp>0?(h.x=e.x):h.x,ey=e.hp>0?(h.y=e.y):h.y,a=1-v/.35;glow(c,'#f0e4ff',ex,ey-8,14*(1-v),a);glow(c,'#9a5cff',ex,ey-8,40*(.6+v),a*.5);if(!h.fx){h.fx=1;sparks(ex,ey-8,'#c8a0ff',6,260,{dir:a0,spread:1.2});part({kind:'smoke',add:false,x:ex,y:ey-8,vx:c0*20,vy:-12,life:.45,color:'#2a1c3a',size:3,grow:9,drag:1.2})}}};
Object.assign(KG,{
 judge:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgTop(400,[3,4,5,6][lv-1]);if(!ts.length)return;const nS=[6,6,8,10][lv-1],dt=.07,c0=.22,pts=[];
   for(let k=0;k<nS;k++){const e=ts[k%ts.length];pts.push({e,x:e.x,y:e.y,t:c0+.1+k*dt,s:.75,br:34*K});kDmg(e,c0+.1+k*dt,34*P,'#ffe2a0',e.x,e.y-200,4)}
   const FN=c0+.1+nS*dt+.18,fin=lv>=4?ts.slice(0,3):[ts[0]];
   fin.forEach((e,i)=>{pts.push({e,x:e.x,y:e.y,t:FN+i*.08,s:1.15,br:56*K,big:true});kAreaHit(e.x,e.y,(70+8*lv)*K,FN+i*.08,(lv>=4?30:64)*P,'#ffcf6a',22)});
   if(lv>=3){const e0=fin[0],n=lv>=4?6:5,R=(70+6*lv)*K;for(let k=0;k<n;k++){const a=k/n*TAU+rnd(-.2,.2),x=e0.x+Math.cos(a)*R,y=e0.y+Math.sin(a)*R*.7;pts.push({e:null,x,y,t:FN+.22+k*.05,s:.6,br:26*K});kAreaHit(x,y,34*K,FN+.22+k*.05,16*P,'#ffcf6a',6)}}
   add({k:'jSmite',x:p.x,y:p.y,pts,c0,K,lv,dur:pts[pts.length-1].t+1.05,t:3})},
 requiem:lv=>{const K=SG_K[lv-1],P=KP(lv),pool=sgTop(520,[1,1,2,3][lv-1]);if(!pool.length)return;
   pool.forEach((t,si)=>{const F=.32,d0=si*.36,ang=Math.atan2(t.y-p.y,t.x-p.x),ca=Math.cos(ang),sa=Math.sin(ang),td=Math.hypot(t.x-p.x,t.y-p.y);
     const line=enemies.filter(e=>{if(e.hp<=0||e===t)return false;const vx=e.x-t.x,vy=e.y-t.y,al=vx*ca+vy*sa;return al>0&&al<420&&Math.abs(-vx*sa+vy*ca)<(22+5*lv)*K}).sort((a1,b1)=>Math.hypot(a1.x-t.x,a1.y-t.y)-Math.hypot(b1.x-t.x,b1.y-t.y)).slice(0,[2,3,5,7][lv-1]);
     const L=Math.min(780,td+420);
     add({k:'rqRail',x:t.x,y:t.y,tg:t,tx:t.x,ty:t.y,F,K,r:62*K,L,lv,delay:d0,pierce:line.map(e=>({e,x:e.x,y:e.y,dl:.05+Math.hypot(e.x-t.x,e.y-t.y)/2600})),dur:F+1.15,t:3});
     const hitD=d0+F+.05;kDmg(t,hitD,180*P,'#d8b0ff',p.x,p.y,24);line.forEach(e=>kDmg(e,hitD+Math.hypot(e.x-t.x,e.y-t.y)/2600,55*P,'#d8b0ff',p.x,p.y,12));
     const bf=[];for(let k=0;k<6;k++){const an=ang+rnd(-1.1,1.1),v=rnd(50,120);bf.push({x:t.x,y:t.y-14,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7-60,d:hitD,T:rnd(1.1,1.6),sz:rnd(20,26)*K,rot:rnd(-.8,.8),ph:rnd(0,6)})}add({k:'rqFeather',x:t.x,y:t.y,ps:bf,dur:hitD+1.7,t:3})});
   if(lv>=4){const t=pool[0];for(let k=0;k<4;k++)kAreaHit(t.x,t.y,100*K,.37+(pool.length-1)*.36+.25+k*.18,14*P,'#c8a0ff',4)}},
});
