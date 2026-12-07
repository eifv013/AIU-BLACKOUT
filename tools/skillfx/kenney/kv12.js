// ===== 12차(2026-12-08): 저지, 레퀴엠은 몸에서 총알을 쏘는 방식을 버림 =====
// 스킬 컷인: 화면 가운데를 비스듬히 가르는 띠 안에 요원 일러스트 상반신이 미끄러져 들어왔다 나감(화면 좌표로 그림). o.mx,o.my는 그림 속 총구(번쩍임 위치)
R.kCutIn=(c,o,q,age)=>{const im=KART[o.img];if(!im)return;const T=o.dur,inT=.12,outT=.14,u=age<inT?1-Math.pow(1-age/inT,3):age>T-outT?1-Math.pow((age-(T-outT))/outT,2):1,W=c.canvas.width,H=c.canvas.height,bh=H*.2,cy=H*(o.y||.36),sk=bh*.35,dir=o.side||1,off=(1-u)*W*1.1*dir;
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.beginPath();c.moveTo(-off+0,cy-bh/2+sk);c.lineTo(-off+W,cy-bh/2-sk);c.lineTo(-off+W,cy+bh/2-sk);c.lineTo(-off+0,cy+bh/2+sk);c.closePath();c.save();c.clip();
  const g=c.createLinearGradient(0,cy-bh,0,cy+bh);g.addColorStop(0,'rgba(8,6,14,.92)');g.addColorStop(.5,hexA(o.col,.35));g.addColorStop(1,'rgba(8,6,14,.92)');c.fillStyle=g;c.fillRect(-off,cy-bh,W,bh*2);
  const ih=bh*1.9,iw=ih*im.width/im.height,ix=-off+W*(dir>0?.58:.42)-iw/2+(age*40*dir),iy=cy-ih*.42;c.drawImage(im,ix,iy,iw,ih);
  c.globalCompositeOperation='lighter';for(let k=0;k<7;k++){const yy=cy+(k-3)*bh*.13+Math.sin(k*3.1)*6,xx=((age*3+k*.37)%1)*W*1.4-W*.2;const sg=c.createLinearGradient(xx-W*.25*dir,0,xx,0);sg.addColorStop(0,hexA(o.col,0));sg.addColorStop(1,hexA(o.col,.35));c.fillStyle=sg;c.fillRect(Math.min(xx,xx-W*.25*dir),yy,W*.25,2)}
  if(o.fl&&age>o.fl&&age<o.fl+.12){const fx=ix+o.mx*iw,fy=iy+o.my*ih,a=1-(age-o.fl)/.12;glow(c,'#ffffff',fx,fy,bh*.35,a);glow(c,o.col,fx,fy,bh*.8,a*.8)}
  c.restore();c.globalCompositeOperation='source-over';const eg=c.createLinearGradient(0,cy-bh/2,0,cy-bh/2+6);c.restore();c.globalAlpha=1};
// 탄착(몸에서 나가는 총알 없이, 맞는 자리만): 금빛 날카로운 별 + 튀는 불꽃 + 작은 연기
const kImpact=(x,y,col,dl,s=1,dir=null)=>{kS('flare_01','#ffffff',x,y,90*s,dl,.1,{s0:30});add({k:'kSeal',x,y,r:16*s,oy:0,H:0,T0:.01,TS:0,spin:6,col,dur:.18,delay:dl,t:3});kSpray(x,y,9,dir??rnd(0,TAU),dir==null?Math.PI:.9,460*s,col,dl,{life:.22,L:26*s,w:1.8*s});kS('smoke_03','#8a8490',x,y,24*s,dl,.4,{blend:'source-over',a:.25,s1:46*s,vy:-18})};
Object.assign(KG,{
 // 저지 심판 사격(12차): 화면을 가르는 금빛 띠에 일러스트의 저지가 권총을 화면 쪽으로 겨눈 채 미끄러져 들어오고, 총구가 번쩍이는 순간 → 전장의 표적들에 금빛 탄착이 연달아 터짐(몸에서 나가는 총알 없음) → 마지막 판결: 표적에 금빛 빛살 기둥이 내리꽂히며 금빛 폭발
 judge:lv=>{const K=SG_K[lv-1],P=KP(lv),ts=sgTop(380,[1,2,2,3][lv-1]);if(!ts.length)return;const FL=.28,nS=[5,6,7,8][lv-1];
   add({k:'kCutIn',img:'cut_judge',col:'#ffcf6a',side:1,fl:FL,mx:142/367,my:97/270,dur:.62,t:3});
   for(let k=0;k<nS;k++){const e=ts[k%ts.length],dl=FL+k*.05;const x=e.x+rnd(-10,10),y=e.y-12+rnd(-10,8);kImpact(x,y,'#ffd27a',dl,1.1);kDmg(e,dl,22*P,'#ffe2a0',p.x,p.y,6)}
   ts.forEach((e,i)=>{const H0=FL+nS*.05+.12+i*.06;kS('trace_05','#ffe2a0',e.x,e.y,560*K,H0,.4,{follow:e,ang:Math.PI,anc:.18,sx:1.6,core:.45,a:.85,fin:.03,fout:.3});kS('flare_01','#ffffff',e.x,e.y-10,170,H0,.18,{s0:40});kS('scorch_02','#ffcf6a',e.x,e.y-8,190*K,H0,.45,{core:.6,s0:40,a:.85});kSpray(e.x,e.y-8,24,0,Math.PI,520,'#ffd27a',H0,{life:.4,L:40,w:2.2});kSpray(e.x,e.y-8,12,-Math.PI/2,.4,640,'#fff2c8',H0,{life:.45,L:54,w:2});kAreaHit(e.x,e.y,(80+8*lv)*K,H0,60*P,'#ffcf6a',24)});
   add({k:'kLater',dur:.05,delay:FL,fn:()=>fuShake(1),t:3});add({k:'kLater',dur:.05,delay:FL+nS*.05+.12,fn:()=>{fuShake(1);hitStopFx(45)},t:3})},
 // 레퀴엠 진혼(12차): 화면을 가르는 보랏빛 띠에 일러스트의 레퀴엠이 미끄러져 들어옴(깃털이 흩날림) → 그동안 꿰뚫을 줄 위의 적마다 하늘에서 검은 깃털이 내려와 꽂혀 표식 → 화면 밖 먼 곳에서 저격한 굵은 보랏빛 관통 탄이 줄을 따라 꿰뚫음 → 줄 위의 적이 가까운 순서로 깃털과 함께 터짐
 requiem:lv=>{const K=SG_K[lv-1],P=KP(lv),t=sgNear(460,1)[0];if(!t)return;const F=.62,ang=Math.atan2(t.y-(p.y-400),t.x-(p.x+(t.x>=p.x?-1:1)*-260)),ca=Math.cos(ang),sa=Math.sin(ang),sx=t.x-ca*900,sy=t.y-sa*900,ex=t.x+ca*500,ey=t.y+sa*500;
   add({k:'kCutIn',img:'cut_requiem',col:'#a070ff',side:-1,fl:F-.06,mx:.78,my:.62,y:.62,dur:F+.12,t:3});
   const line=enemies.filter(e=>{if(e.hp<=0)return false;const vx=e.x-t.x,vy=e.y-t.y;return Math.abs(-vx*sa+vy*ca)<(28+6*lv)*K&&(vx*ca+vy*sa)>-60&&(vx*ca+vy*sa)<500}).sort((a1,b1)=>((a1.x-sx)*ca+(a1.y-sy)*sa)-((b1.x-sx)*ca+(b1.y-sy)*sa)).slice(0,[3,4,6,8][lv-1]);
   const fs=[];line.forEach((e,i)=>{const d=.08+i*.06;fs.push({x:e.x+rnd(-30,30),y:e.y-120,tx:e.x,ty:e.y-20,d,T:.28,sz:22*K,rot:rnd(-.3,.3),spin:0,ph:rnd(0,6)});add({k:'kSeal',follow:e,x:e.x,y:e.y,r:15*K,oy:24,H:0,T0:.01,TS:F-d-.06,spin:3,col:'#c070ff',dur:F-d+.1,delay:d+.26,t:3});kS('circle_05','#7a2ad0',e.x,e.y,70*K,d+.26,F-d,{follow:e,ground:1,sy:.5,a:.55,s0:20})});add({k:'kFeather',x:t.x,y:t.y,ps:fs,dur:F+.3,t:3});
   add({k:'kBullet',x:sx,y:sy,x2:ex,y2:ey,T:.08,L:700,w:8,col:'#c8a0ff',fo:.25,delay:F,t:3});kS('trace_01','#a070ff',(sx+ex)/2,(sy+ey)/2,2800,F+.03,.55,{ang:ang+Math.PI/2,sx:.45,core:.6,fout:.4});
   line.forEach((e,i)=>{const d=F+.04+i*.05;kS('flare_01','#ffffff',e.x,e.y-10,180,d,.2,{s0:30});kS('scorch_01','#9a4aff',e.x,e.y-8,220*K,d,.5,{follow:e,core:.7,s0:30});kSpray(e.x,e.y-8,14,ang,.8,560,'#c8a0ff',d,{life:.35,L:44});
     const bf=[];for(let k=0;k<12;k++){const an=rnd(0,TAU),v=rnd(80,200);bf.push({x:e.x,y:e.y-10,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.8-40,d,T:rnd(.7,1.1),sz:rnd(14,22)*K,rot:rnd(0,6),spin:rnd(-4,4),ph:rnd(0,6)})}add({k:'kFeather',x:e.x,y:e.y,ps:bf,dur:d+1.3,t:3});kDmg(e,d,(120-8*i)*P,'#d8b0ff',e.x-ca,e.y-sa,22)});
   add({k:'kLater',dur:.05,delay:F,fn:()=>{fuShake(1);hitStopFx(50)},t:3})},
});
