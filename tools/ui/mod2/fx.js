/*M2FX — 모듈 연출(합성, 보급, 분해, 강화). tools/ui/mod2/fx.js. 시안 35e1d2ef 에서 옮김*/
window.M2FX=(()=>{
// 모듈 연출 시안 v2: 합성, 뽑기, 분해, 강화
// 성능: 매 프레임 shadowBlur·그라디언트 생성 없음. 빛, 불티, 반짝임, 칩 빛, 글씨를 미리 그려 둔 그림(스프라이트)으로 찍음. 파티클 상한 MAXP.
const W=390,H=620,cv=document.createElement('canvas'),x=cv.getContext('2d');const DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;
const GC=['#aab4c4','#72b5ed','#c59afa','#e8c783','#ff6a5c'],GN=['일반','고급','희귀','기밀','Ω'];
const A=Object.assign({},window.__T1216C||{},(window.__M2A||{}).chips||{},window.__M2A||{});delete A.chips;const IM={};for(const k in A){IM[k]=new Image();IM[k].src=A[k]}IM.parts=new Image();IM.parts.src='ui/res/parts.webp?v=1216b';
const R=(a,b)=>a+Math.random()*(b-a),ease=t=>1-Math.pow(1-t,3),ein=t=>t*t*t,cl=v=>Math.max(0,Math.min(1,v));
let MAXP=240,LOW=false,ema=16;// 느린 기기: 프레임이 계속 늦으면 파티클 수를 줄임(저사양 모드)
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return [c,c.getContext('2d')]};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
// ── 미리 그리는 그림들 ──
// 연기 덩어리: 노이즈 섞인 반투명 원 여러 개
function smokeSprite(col,dens){const [c,g]=mk(128);for(let i=0;i<28;i++){const r=R(14,34),px=64+R(-26,26),py=64+R(-26,26);const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,col.replace('A',(R(.10,.22)*(dens||1)).toFixed(2)));gr.addColorStop(1,col.replace('A','0'));g.fillStyle=gr;g.beginPath();g.arc(px,py,r,0,7);g.fill()}
 const d=g.getImageData(0,0,128,128);for(let i=0;i<d.data.length;i+=4){d.data[i+3]*=0.6+Math.random()*0.55}g.putImageData(d,0,0);return c}
const SM={dark:smokeSprite('rgba(20,12,30,A)'),vio:smokeSprite('rgba(150,90,230,A)'),ash:smokeSprite('rgba(125,115,135,A)',2.8),soot:smokeSprite('rgba(18,14,22,A)',2.2),gold:smokeSprite('rgba(232,180,100,A)'),blue:smokeSprite('rgba(110,150,240,A)')};
// 빛 뭉치(색별 캐시): 가운데 진하고 바깥 부드럽게
const GLOW={};function glowSpr(c){if(GLOW[c])return GLOW[c];const [cv2,g]=mk(128);const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,c);gr.addColorStop(.35,c.startsWith('#')?rgba(c,.45):c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return GLOW[c]=cv2}
// 불티: 흰 심 + 색 번짐 (shadowBlur 대신)
const EMB={};function emberSpr(c){if(EMB[c])return EMB[c];const [cv2,g]=mk(32);let gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,rgba(c,.9));gr.addColorStop(.4,rgba(c,.35));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(0,0,32,32);gr=g.createRadialGradient(16,16,0,16,16,4);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);return EMB[c]=cv2}
// 반짝임: 네 갈래 빛(가늘게 빠지는 끝, 거친 결) + 둥근 빛
const SPK={};function sparkSpr(c){if(SPK[c])return SPK[c];const [cv2,g]=mk(64);g.globalCompositeOperation='lighter';
 const arm=(ang,len,wid)=>{g.save();g.translate(32,32);g.rotate(ang);const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.35,rgba(c,.7));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.beginPath();g.moveTo(0,-wid);g.quadraticCurveTo(len*.3,-wid*.35,len,0);g.quadraticCurveTo(len*.3,wid*.35,0,wid);g.closePath();g.fill();g.restore()};
 for(let i=0;i<4;i++)arm(i*1.5708,30,3.2);for(let i=0;i<4;i++)arm(.785+i*1.5708,13,1.8);
 let gr=g.createRadialGradient(32,32,0,32,32,14);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,rgba(c,.6));gr.addColorStop(1,rgba(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);
 const d=g.getImageData(0,0,64,64);for(let i=0;i<d.data.length;i+=4){d.data[i+3]*=0.75+Math.random()*0.35}g.putImageData(d,0,0);return SPK[c]=cv2}
// 재 조각: 불규칙한 검회색 조각
const FLK=[0,1,2,3].map(()=>{const [c,g]=mk(16);g.fillStyle=`rgb(${R(60,95)|0},${R(55,85)|0},${R(65,100)|0})`;g.beginPath();const n=5;for(let i=0;i<n;i++){const a=i/n*6.283,r=R(3,7);g.lineTo(8+Math.cos(a)*r,8+Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle='rgba(255,140,80,.5)';g.fillRect(R(5,9),R(5,9),2,2);return c});
// 돌 파편: 검은 몸통 + 윗면에 밝은 결, 들쭉날쭉한 모양
const ROCK=[0,1,2,3].map(()=>{const [c,g]=mk(32);const n=(R(5,8))|0,pts=[];for(let i=0;i<n;i++){const a=i/n*6.283+R(-.3,.3),r=R(9,15);pts.push([16+Math.cos(a)*r,16+Math.sin(a)*r])}g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();const gr=g.createLinearGradient(0,4,0,28);gr.addColorStop(0,'#a596b8');gr.addColorStop(.4,'#3b3048');gr.addColorStop(1,'#09060d');g.fillStyle=gr;g.fill();const d=g.getImageData(0,0,32,32);for(let i=0;i<d.data.length;i+=4){const m=.7+Math.random()*.6;d.data[i]*=m;d.data[i+1]*=m;d.data[i+2]*=m}g.putImageData(d,0,0);return c});
// 칩 + 빛(이미지·색·크기별 캐시)
const CHP={},GCL=['#aab4c4','#72b5ed','#c59afa','#e8c783','#ff6a5c'],IMG={};/* 2026-12-16 등급별 완성 아이콘 */function gImg(k,c,gg){const g=gg!=null?gg:GCL.indexOf(String(c||'').toLowerCase());if(g<0||k==='parts')return null;const id=k+'_'+g;if(!IMG[id]){IMG[id]=new Image();IMG[id].src='ui/mod/'+id+'.webp?v=1216m'}return IMG[id].complete&&IMG[id].naturalWidth?IMG[id]:null}for(const k of ['atk','sur','tec','mob','grw','spc'])for(const c of GCL)gImg(k,c);function chipSpr(k,c,gray,gg){const key=k+c+(gray?'g':'')+(gg??'');if(CHP[key])return CHP[key];const gi=gImg(k,c,gg);if(!gi&&k!=='parts'&&(gg!=null||GCL.includes(String(c||'').toLowerCase())))return null;const img=gi||IM[k];if(!img.complete||!img.naturalWidth)return null;const S=200,P=60;const [cv2,g]=mk(S+P*2);
 if(c){g.drawImage(glowSpr(c),-10,-10,S+P*2+20,S+P*2+20)}
 if(gray){const [t,tg]=mk(S);tg.drawImage(img,0,0,S,S);const d=tg.getImageData(0,0,S,S);for(let i=0;i<d.data.length;i+=4){const l=(d.data[i]*.3+d.data[i+1]*.55+d.data[i+2]*.15)*.55;d.data[i]=l*.95;d.data[i+1]=l*.9;d.data[i+2]=l*1.08}tg.putImageData(d,0,0);g.drawImage(t,P,P)}else g.drawImage(img,P,P,S,S);
 return CHP[key]=cv2}
function chip(k,cx,cy,s,a,gc,gray,gg){const sp=chipSpr(k,gc,gray,gg);x.globalAlpha=a??1;if(sp){const f=s/200*(320/320);const w=sp.width*s/200;x.drawImage(sp,cx-w/2,cy-w/2,w,w)}else if(k==='parts')x.drawImage(IM[k],cx-s/2,cy-s/2,s,s);x.globalAlpha=1}
// 글씨(내용·크기·색별 캐시, 그림자는 한 번만)
const TXT={};function text(t,y,size,c,a){if(a<=0)return;const key=t+size+c;let sp=TXT[key];if(!sp){const f=`900 ${size}px "Apple SD Gothic Neo","Noto Sans KR",sans-serif`;const [m,mg]=mk(4);mg.font=f;const w=Math.ceil(mg.measureText(t).width)+40,h=Math.ceil(size*1.6)+20;const [cv2,g]=mk(w*2,h*2);g.scale(2,2);g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.shadowColor='#000';g.shadowBlur=10;g.fillText(t,w/2,h/2);g.shadowBlur=0;g.fillText(t,w/2,h/2);sp=TXT[key]={c:cv2,w,h}}
 x.globalAlpha=a??1;x.drawImage(sp.c,W/2-sp.w/2,y-sp.h/2-size*.35,sp.w,sp.h);x.globalAlpha=1}
function textAt(t,cx,y,size,c,a){if(a<=0)return;const key='@'+t+size+c;let sp=TXT[key];if(!sp){const f=`800 ${size}px "Apple SD Gothic Neo","Noto Sans KR",sans-serif`;const [m,mg]=mk(4);mg.font=f;const w=Math.ceil(mg.measureText(t).width)+16,h=Math.ceil(size*1.6)+8;const [cv2,g]=mk(w*2,h*2);g.scale(2,2);g.font=f;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.shadowColor='#000';g.shadowBlur=6;g.fillText(t,w/2,h/2);sp=TXT[key]={c:cv2,w,h}}
 x.globalAlpha=a;x.drawImage(sp.c,cx-sp.w/2,y-sp.h/2-size*.35,sp.w,sp.h);x.globalAlpha=1}
function glow(cx,cy,r,c,a){if(a<=0)return;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(glowSpr(c),cx-r,cy-r,r*2,r*2);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
// 세로로 긴 빛 기둥(타원 빛, 선 아님)
function pillar(cx,cy,w,h,c,a){if(a<=0)return;x.globalCompositeOperation='lighter';x.globalAlpha=Math.min(1,a);x.drawImage(glowSpr(c),cx-w/2,cy-h,w,h*1.3);x.drawImage(glowSpr(c),cx-w*.3,cy-h,w*.6,h*1.15);x.globalAlpha=Math.min(1,a*.8);x.drawImage(glowSpr('#ffffff'),cx-w*.1,cy-h*.95,w*.2,h*1.05);x.globalAlpha=1;x.globalCompositeOperation='source-over'}
// 바닥 파편 가시: 검은 몸통 + 등급 빛 테두리, 거친 결(가시마다 모양 다름), 끝은 날카롭게
const SPS={};function spikeSpr(c){if(SPS[c])return SPS[c];const [cv2,g]=mk(64,16);const gr=g.createLinearGradient(0,0,64,0);gr.addColorStop(0,'#05030a');gr.addColorStop(1,'#1c1426');g.fillStyle=gr;g.beginPath();g.moveTo(0,1);g.lineTo(64,8);g.lineTo(0,15);g.closePath();g.fill();g.globalCompositeOperation='source-atop';const e=g.createLinearGradient(0,0,0,16);e.addColorStop(0,rgba(c,.85));e.addColorStop(.35,rgba(c,0));g.fillStyle=e;g.fillRect(0,0,64,16);const d=g.getImageData(0,0,64,16);for(let i=0;i<d.data.length;i+=4){const n=.75+Math.random()*.5;d.data[i]*=n;d.data[i+1]*=n;d.data[i+2]*=n}g.putImageData(d,0,0);return SPS[c]=cv2}
function drawSpike(p,L,ex,ey){if(L<1)return;const ang=Math.atan2(ey,ex);x.rotate(ang);x.drawImage(spikeSpr(p.c),0,-p.w/2,L,p.w);x.rotate(-ang)}
let SUNC=null;function sunSprite(){if(SUNC||!IM.sun.complete)return SUNC;const [c,g]=mk(240);g.drawImage(IM.sun,0,0,240,240);g.globalCompositeOperation='destination-in';const r=g.createRadialGradient(120,120,60,120,120,120);r.addColorStop(0,'#000');r.addColorStop(.75,'rgba(0,0,0,.9)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,240,240);SUNC=c;return c}
// 2026-12-17 각인 공방 그림(뽑기 연출 배경)
const BANI=new Image();BANI.src='ui/res/gacha_ban.webp?v=1217';let BANC=null;function banSpr(){if(BANC||!BANI.complete||!BANI.naturalWidth)return BANC;const h=H*.62,w=h*BANI.naturalWidth/BANI.naturalHeight;const [c,g]=mk(w*DPR,H*DPR);g.scale(DPR,DPR);g.drawImage(BANI,0,0,w,h);const gr=g.createLinearGradient(0,h*.55,0,h);gr.addColorStop(0,'rgba(13,9,20,0)');gr.addColorStop(1,'rgba(13,9,20,1)');g.fillStyle=gr;g.fillRect(0,h*.55,w,h*.45+1);return BANC=c}
// 배경 + 비네팅을 한 장으로
let BGC=null;function bgSpr(){if(BGC||!IM.bg.complete)return BGC;const [c,g]=mk(W*DPR,H*DPR);g.scale(DPR,DPR);g.fillStyle='#0d0914';g.fillRect(0,0,W,H);g.globalAlpha=.55;g.drawImage(IM.bg,0,0,W,H);g.globalAlpha=1;const vg=g.createRadialGradient(CX,CY,60,CX,CY,420);vg.addColorStop(0,'rgba(13,9,20,0)');vg.addColorStop(1,'rgba(13,9,20,.92)');g.fillStyle=vg;g.fillRect(0,0,W,H);return BGC=c}
// ── 파티클 ──
let P=[],T0=0,scene=null,dim=0;
function add(p){if(LOW&&p.k!=='h'&&Math.random()<.45)return;if(P.length>=MAXP){const i=P.findIndex(q=>q.k==='s');P.splice(i<0?0:i,1)}P.push(p)}
function puff(o){add({k:'s',x:o.x,y:o.y,vx:o.vx??R(-20,20),vy:o.vy??R(-30,-5),r:o.r||R(20,40),gr:o.gr??R(30,60),a:o.a||.9,life:o.life||R(.9,1.6),t:0,spr:o.spr||SM.dark,rot:R(0,6),vr:R(-1,1),add:o.add})}
function ember(o){add({k:'e',x:o.x,y:o.y,vx:o.vx,vy:o.vy,g:o.g??260,life:o.life||R(.5,1.2),t:0,c:o.c||'#ffb35a',s:o.s||R(5,10)})}
function spark(o){add({k:'k',x:o.x,y:o.y,vx:o.vx??0,vy:o.vy??R(-20,-5),life:o.life||R(.6,1.2),t:0,c:o.c||'#ffffff',s:o.s||R(14,28),rot:R(0,.8),tw:R(8,14)})}
function flake(o){add({k:'f',x:o.x,y:o.y,vx:o.vx??R(-40,40),vy:o.vy??R(-80,-10),life:o.life||R(1.2,2),t:0,img:FLK[(Math.random()*4)|0],s:o.s||R(4,8),rot:R(0,6),vr:R(-4,4),ph:R(0,6)})}
function shard(o){add({k:'h',x:o.x,y:o.y,vx:o.vx,vy:o.vy,g:o.g??0,rot:R(0,6),vr:R(-8,8),life:o.life||1,t:0,img:o.img,sx:o.sx,sy:o.sy,sz:o.sz,tx:o.tx,ty:o.ty,delay:o.delay||0,c:o.c})}
function burst(cx,cy,c,n,sp){for(let i=0;i<n;i++){const a=R(0,6.283),v=R(sp*.3,sp);ember({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,c,life:R(.6,1.4)})}}
function sparkBurst(cx,cy,c,n,rad){for(let i=0;i<n;i++){const a=R(0,6.283),r=R(rad*.3,rad);spark({x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r,vx:Math.cos(a)*R(10,40),vy:Math.sin(a)*R(10,40)-15,c,life:R(.5,1.1),s:R(12,30)})}}
function smokeRing(cx,cy,n,spd,spr,a){for(let i=0;i<n;i++){const ang=i/n*6.283+R(-.2,.2);puff({x:cx+Math.cos(ang)*14,y:cy+Math.sin(ang)*14,vx:Math.cos(ang)*spd*R(.7,1.1),vy:Math.sin(ang)*spd*R(.7,1.1)*.7,r:R(16,26),gr:R(40,70),life:R(.7,1.2),spr:spr||SM.dark,a:a||.85})}}
function stepP(dt){for(const p of P){p.t+=dt;if(p.k==='s'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97;p.r=Math.max(2,p.r+p.gr*dt);p.rot+=p.vr*dt}
 else if(p.k==='e'||p.k==='z'){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985}
 else if(p.k==='k'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95}
 else if(p.k==='f'){p.vy+=60*dt;p.vy=Math.min(p.vy,55);p.x+=(p.vx+Math.sin(p.t*3+p.ph)*25)*dt;p.y+=p.vy*dt;p.vx*=.97;p.rot+=p.vr*dt}
 else if(p.k==='r'){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.99;p.rot+=p.vr*dt}
 else if(p.k==='w'){if(p.t<p.fly){p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.985;p.rot+=p.vr*dt}else{const k=cl((p.t-p.fly)/.5);p.x+=(p.tx-p.x)*Math.min(1,k*.45+.05);p.y+=(p.ty-p.y)*Math.min(1,k*.45+.05);p.rot+=p.vr*dt*.5;p.sc=1-k*.75;if(Math.random()<.3&&P.length<MAXP-20)spark({x:p.x,y:p.y,vx:0,vy:0,c:p.c,life:.3,s:R(8,13)})}}
 else if(p.k==='h'){if(p.t<p.delay)continue;const u=p.t-p.delay;if(p.tx!=null&&u>.35){const k=cl((u-.35)/.45);p.x+=(p.tx-p.x)*k*.35;p.y+=(p.ty-p.y)*k*.35;if(Math.random()<.18&&P.length<MAXP-20)spark({x:p.x,y:p.y,vx:0,vy:0,c:p.c||'#9cc0ff',life:.35,s:R(8,14)})}else{p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96}p.rot+=p.vr*dt}}
 P=P.filter(p=>p.t<p.life+(p.delay||0))}
function drawP(){
 // 1) 연기·재(보통 합성)
 for(const p of P){const u=p.t/p.life;if(p.k==='s'&&!p.add){x.globalAlpha=p.a*(1-u)*Math.min(1,p.t*6);const c=Math.cos(p.rot),s=Math.sin(p.rot);x.setTransform(c*DPR,s*DPR,-s*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.drawImage(p.spr,-p.r,-p.r,p.r*2,p.r*2)}
  else if(p.k==='f'){x.globalAlpha=(1-cl((u-.6)/.4));const c=Math.cos(p.rot),s=Math.sin(p.rot);x.setTransform(c*DPR,s*DPR,-s*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.drawImage(p.img,-p.s,-p.s,p.s*2,p.s*2)}
  else if(p.k==='w'){x.globalAlpha=1-cl((u-.88)/.12);const c=Math.cos(p.rot)*p.sc,s=Math.sin(p.rot)*p.sc;x.setTransform(c*DPR,s*DPR,-s*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.save();x.beginPath();p.pts.forEach((q,j)=>j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.clip();x.drawImage(p.img,-36-p.ox2,-36-p.oy2,72,72);x.restore()}
  else if(p.k==='r'){x.globalAlpha=1-cl((u-.75)/.25);const c=Math.cos(p.rot),sn=Math.sin(p.rot);x.setTransform(c*DPR,sn*DPR,-sn*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.drawImage(p.img,-p.s,-p.s,p.s*2,p.s*2)}
  else if(p.k==='p'){const grow=ease(cl(u/.18)),fade=1-cl((u-.55)/.45);x.globalAlpha=fade;const L=p.len*grow,ex=Math.cos(p.a),ey=Math.sin(p.a)*.45;x.setTransform(DPR,0,0,DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);drawSpike(p,L,ex,ey)}
  else if(p.k==='h'&&p.t>=p.delay){x.globalAlpha=1-cl((p.t-p.delay-p.life*.7)/(p.life*.3));const c=Math.cos(p.rot),s=Math.sin(p.rot);x.setTransform(c*DPR,s*DPR,-s*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.save();x.beginPath();x.moveTo(-p.sz*.6,-p.sz*.4);x.lineTo(p.sz*.5,-p.sz*.5);x.lineTo(p.sz*.3,p.sz*.6);x.lineTo(-p.sz*.5,p.sz*.3);x.closePath();x.clip();x.drawImage(p.img,p.sx,p.sy,p.sz*3,p.sz*3,-p.sz,-p.sz,p.sz*2,p.sz*2);x.restore()}}
 x.setTransform(DPR,0,0,DPR,ox*DPR,oy*DPR);
 // 2) 빛나는 것들(더하기 합성) 한 번에
 x.globalCompositeOperation='lighter';
 for(const p of P){const u=p.t/p.life;
  if(p.k==='s'&&p.add){x.globalAlpha=p.a*(1-u)*Math.min(1,p.t*6);x.drawImage(p.spr,p.x-p.r,p.y-p.r,p.r*2,p.r*2)}
  else if(p.k==='x'){x.globalAlpha=Math.pow(1-u,2)*.85;x.drawImage(glowSpr(p.c),p.x-p.r,p.y-p.r,p.r*2,p.r*2);x.globalAlpha=Math.pow(1-u,3);x.drawImage(glowSpr('#ffffff'),p.x-p.r*.35,p.y-p.r*.35,p.r*.7,p.r*.7)}
  else if(p.k==='g'){x.globalAlpha=(1-u)*.9;const w=p.w*(.7+.3*ease(cl(u*4)));x.drawImage(glowSpr(p.c),p.x-w/2,p.y-w*.16,w,w*.32);x.globalAlpha=(1-u);x.drawImage(glowSpr('#ffffff'),p.x-w*.2,p.y-w*.05,w*.4,w*.1)}
  else if(p.k==='e'){x.globalAlpha=1-u;const s=p.s*(1-u*.5);x.drawImage(emberSpr(p.c),p.x-s,p.y-s,s*2,s*2)}
  else if(p.k==='z'){/* 연마 불티 줄기: 속도 방향으로 길게 */x.globalAlpha=1-u*u;x.strokeStyle=p.c;x.lineWidth=2;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);x.stroke()}
  else if(p.k==='k'){const tw=.55+.45*Math.sin(p.t*p.tw);const env=Math.sin(Math.PI*cl(u));x.globalAlpha=env;const s=p.s*(.5+.5*tw)*env;const c=Math.cos(p.rot),sn=Math.sin(p.rot);x.setTransform(c*DPR,sn*DPR,-sn*DPR,c*DPR,(p.x+ox)*DPR,(p.y+oy)*DPR);x.drawImage(sparkSpr(p.c),-s,-s,s*2,s*2);x.setTransform(DPR,0,0,DPR,ox*DPR,oy*DPR)}}
 x.globalCompositeOperation='source-over';x.globalAlpha=1}
function flash(a,c){if(a<=0)return;glow(CX,CY,260,c||'#ffeedd',a*.9);glow(CX,CY,90,'#ffffff',a)}
let shake=0,ox=0,oy=0;
const CX=W/2,CY=H*.44;
// ── 장면들 ──
const S={
fuse(ok,o){const mats=o.mats,g0=o.g0,g1=Math.min(4,o.g0+1);let fired={};return (t,dt)=>{
  const pull=ein(cl((t-0.6)/1.1));
  if(t>0.3&&t<1.75)glow(CX,CY,60+pull*70,'rgba(170,110,255,.9)',.25+pull*.55);
  if(t<1.75)for(let i=0;i<3;i++){const a=-1.57+i*2.094+t*2.4*(0.4+pull*2),r=110*(1-pull)+4;const px=CX+Math.cos(a)*r,py=CY+Math.sin(a)*r*.85;
   if(Math.random()<.45)puff({x:px,y:py,vx:-Math.cos(a)*30,vy:-Math.sin(a)*30,r:12,gr:30,life:.7,spr:SM.vio,a:.6});
   if(Math.random()<.25)spark({x:px+R(-20,20),y:py+R(-20,20),c:GC[g0],life:.5,s:R(10,18)});
   chip(mats[i],px,py,70*(1-pull*.5),1,GC[g0],false,g0)}
  if(t>1.55&&t<1.75)glow(CX,CY,40+(t-1.55)*500,'#ffffff',(t-1.55)*4);
  if(t>1.75&&!fired.a){fired.a=1;
   if(ok){shake=.4;burst(CX,CY,GC[g1],60,420);sparkBurst(CX,CY,GC[g1],18,110);sparkBurst(CX,CY,'#ffffff',6,40);smokeRing(CX,CY,12,170,SM.gold,.7);smokeRing(CX,CY,10,90,SM.dark)}
   else{shake=.6;dim=1;smokeRing(CX,CY,16,120,SM.ash,.9);smokeRing(CX,CY,10,55,SM.soot,1);for(let i=0;i<4;i++)puff({x:CX+R(-20,20),y:CY+R(-10,10),vx:R(-15,15),vy:R(-45,-25),r:R(30,44),gr:R(25,40),life:R(1.6,2.2),spr:SM.soot,a:.95});for(let i=0;i<26;i++)flake({x:CX+R(-30,30),y:CY+R(-30,30),vx:R(-140,140),vy:R(-180,-30)});for(let i=0;i<12;i++)ember({x:CX+R(-20,20),y:CY+R(-20,20),vx:R(-120,120),vy:R(-160,-20),c:'#ff7a45',life:R(.3,.6),s:R(4,7)})}}
  if(t>1.75){const u=t-1.75;
   if(ok){flash(cl(.9-u*3),GC[g1]);const s=ease(cl(u/.35));
    glow(CX,CY,180,GC[g1],.45*(1-cl((u-1)/1.5))+.22+.06*Math.sin(t*6));
    chip(o.res,CX,CY+(1-s)*20,130*s+20*(1-s),1,GC[g1],false,g1);
    if(u>.35){text(GN[g1]+' 등급',CY+118,30,GC[g1],cl((u-.35)*3));text('합성 성공',CY-110,22,'#fff',cl((u-.35)*3))}
    if(Math.random()<.35){const a=R(0,6.28),r=R(50,85);spark({x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,c:Math.random()<.3?'#ffffff':GC[g1],life:R(.6,1),s:R(10,22)})}
    if(Math.random()<.25)ember({x:CX+R(-50,50),y:CY+R(-40,50),vx:R(-15,15),vy:R(-60,-25),g:-20,c:GC[g1],life:1.1,s:R(4,8)})}
   else{const s=ease(cl(u/.4));chip(o.res,CX+(u<.5?R(-3,3)*(1-u*2):0),CY+s*30,80,1-cl((u-2)/1),null,true,g0);
    if(Math.random()<.18)flake({x:CX+R(-60,60),y:CY-80,vx:R(-10,10),vy:R(0,20)});
    if(Math.random()<.12)puff({x:CX+R(-25,25),y:CY+s*30,vx:R(-8,8),vy:R(-30,-15),r:14,gr:30,life:1.3,spr:SM.ash,a:.7});
    if(u>.4){text('합성 실패',CY-100,22,'#cdbbe8',cl((u-.4)*3));text(GN[g0]+' 등급 1개, 모듈 부품 +'+o.refund,CY+110,16,'#a99cbf',cl((u-.4)*3))}}}
  return t<4.2}},
gacha(ok,o){/* 2026-12-17 각인 연출: 빈 모듈 판이 내려앉고, 레이저 각인 빛이 판을 지그재그로 훑으며 문양을 새김(금속 연마 불티처럼 긴 불티 줄기). 높은 등급은 직전에 빛 색이 그 등급 색으로 바뀌고 화면이 어두워짐(Ω는 붉은 섬광). */
 const n=o.items.length===1?1:10;const grades=o.items.map(q=>q.g);const best=Math.max(...grades);const big=n===1;
 const order=grades.map((g,i)=>i);const bi=grades.lastIndexOf(best);order.splice(order.indexOf(bi),1);order.push(bi);
 const DUR=[.2,.26,.4,.75,1.15],PRE=[0,0,0,.4,.6];
 const items=grades.map((g,i)=>({g,k:o.items[i].k,x:big?CX:47+(i%5)*74,y:big?H*.62*.655:CY+66+Math.floor(i/5)*134,sz:big?150:64,land:big?.15:.05+i*.035}));
 let tt=.65;for(const i of order){const it=items[i];it.pre=tt;tt+=PRE[it.g]*(big?1.3:1);it.s=tt;it.e=tt+DUR[it.g]*(big?2.2:1);tt=it.e+(big?0:.05)}
 const lastE=tt;let fired={},cur=-1;
 return (t,dt)=>{
  // 배경: 각인 공방 그림을 어둡게 깔기
  const bs=banSpr();if(bs){x.globalAlpha=big?.62:.34;x.drawImage(bs,CX-(bs.width/DPR)*.645,0,bs.width/DPR,bs.height/DPR);x.globalAlpha=1}
  let act=null;for(const i of order){const it=items[i];if(t>=it.pre&&t<it.e+.02){act=it;break}}
  // 1) 빈 판 내려앉기
  for(const it of items){const f=cl((t-it.land)/.22);if(f<=0)continue;const yy=it.y-40*(1-ein(f));
   if(f>=1&&!fired['l'+it.x+it.y]){fired['l'+it.x+it.y]=1;shake=Math.max(shake,big?.3:.06);for(let k=0;k<(big?8:2);k++)puff({x:it.x+R(-it.sz*.4,it.sz*.4),y:it.y+it.sz*.42,vx:R(-40,40),vy:R(-14,-4),r:R(8,14),gr:30,life:.7,spr:SM.ash,a:.6})}
   const e=t<it.s?0:cl((t-it.s)/(it.e-it.s));
   // 각인 전: 어두운 회색 판 / 각인 중: 위에서부터 지그재그로 색이 드러남
   if(e<1)chip(it.k,it.x,yy,it.sz,f,null,true,it.g);
   if(e>0){const S2=it.sz*1.05,x0=it.x-S2/2,y0=yy-S2/2,rows=big?9:6,rh=S2/rows,rp=e*rows,r=Math.min(rows-1,Math.floor(rp)),fr=rp-r,dir=r%2===0;
    x.save();x.beginPath();x.rect(x0-40,y0-40,S2+80,r*rh+40);if(e<1){const px=dir?x0:x0+S2*(1-fr);x.rect(px,y0+r*rh,S2*fr,rh)}else x.rect(x0-40,y0-40,S2+80,S2+80);x.clip();
    chip(it.k,it.x,yy,it.sz,1,it.g>=1?GC[it.g]:null,false,it.g);x.restore();
    if(e<1){const tx=dir?x0+S2*fr:x0+S2*(1-fr),ty=y0+(r+.5)*rh;
     // 레이저 빛줄기 + 뜨거운 끝점
     /* 빛줄기는 각인 기계 노즐 끝에서 나옴 */const NX=CX,NY=H*.62*.55;x.globalCompositeOperation='lighter';x.globalAlpha=.6;const lg=x.createLinearGradient(NX,NY,tx,ty);lg.addColorStop(0,'rgba(255,255,255,.9)');lg.addColorStop(1,it.g>=3?GC[it.g]:'#e9d6ff');x.strokeStyle=lg;x.lineWidth=big?3:2;x.beginPath();x.moveTo(NX,NY);x.lineTo(tx,ty);x.stroke();x.globalAlpha=1;x.globalCompositeOperation='source-over';glow(NX,NY,big?40:28,it.g>=3?GC[it.g]:'#ffb070',.8);
     glow(tx,ty,big?46:26,it.g>=2?GC[it.g]:'#c9a8ff',.9);glow(tx,ty,big?14:8,'#ffffff',1);
     const nsp=(big?5:2)+(it.g>=3?3:0);for(let k=0;k<nsp;k++){const a=R(-2.9,-.25),v=R(160,420)*(big?1:.7);add({k:'z',x:tx,y:ty,vx:Math.cos(a)*v+(dir?-60:60),vy:Math.sin(a)*v,g:900,life:R(.25,.55),t:0,c:Math.random()<.45?'#ffffff':Math.random()<.5?'#ffd9a0':GC[Math.max(2,it.g)]})}
     if(Math.random()<.25)puff({x:tx,y:ty-6,vx:R(-10,10),vy:R(-60,-30),r:6,gr:26,life:.5,spr:SM.ash,a:.45})}}
   if(e>=1){if(!fired['e'+it.x+it.y]){fired['e'+it.x+it.y]=1;const hi=it.g>=3;shake=Math.max(shake,hi?(big?.6:.4):.1);glow(it.x,yy,big?130:60,'#ffffff',1);
     burst(it.x,yy,hi?'#ffd9a0':GC[it.g],hi?(big?50:22):(big?16:5),hi?380:200);if(it.g>=2)sparkBurst(it.x,yy,GC[it.g],hi?(big?14:7):3,big?90:36);
     if(hi){add({k:'x',c:GC[it.g],life:big?.7:.45,t:0,r:big?420:260,x:it.x,y:it.y});dim=Math.max(dim,.6);for(let k=0;k<14;k++){const a=R(-3.1,0),v=R(200,520);add({k:'z',x:it.x,y:yy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:900,life:R(.4,.8),t:0,c:k%3?GC[it.g]:'#ffffff'})}}}
    const since=t-it.e;glow(it.x,yy,(big?150:58)*(it.g>=3?1.35:1),GC[it.g],(.18+.1*Math.sin(t*5+it.x))*(it.g>=1?1:.5));if(it.g>=3&&since<.5)flash(cl(.7-since*2),GC[it.g]);
    if(it.g>=3&&Math.random()<(big?.3:.08))spark({x:it.x+R(-it.sz*.5,it.sz*.5),y:yy+R(-it.sz*.5,it.sz*.5),c:Math.random()<.4?'#fff':GC[it.g],life:R(.5,.9),s:R(8,16)});
    textAt(GN[it.g],it.x,it.y+it.sz*.5+(big?26:14),big?18:11,GC[it.g],cl(since*4))}}
  // 2) 높은 등급 직전: 빛이 그 등급 색으로 차오르고 화면이 어두워짐
  if(act&&act.g>=3&&t<act.s){const u=cl((t-act.pre)/(act.s-act.pre));dim=Math.max(dim,.5*u);glow(act.x,act.y,(big?150:80)*u,GC[act.g],.6*u);if(Math.random()<.5)shake=Math.max(shake,.06*u);
   if(Math.random()<.6){const a=R(0,6.28),r=R(60,120);ember({x:act.x+Math.cos(a)*r,y:act.y+Math.sin(a)*r,vx:-Math.cos(a)*220,vy:-Math.sin(a)*220,g:0,c:GC[act.g],life:.45,s:R(4,7)})}}
  const end=lastE+1.1;if(t>end-.7)text(n===1?'각인 완료':'10회 각인 완료',H-44,20,'#fff',cl((t-end+.7)*3));
  return t<end+1.3}},
dismantle(ok,o){const ch=o.items.slice(0,6).map((c,i)=>({k:c.k,g:c.g,x:80+(i%3)*115,y:CY-70+Math.floor(i/3)*120}));const tx=CX-40,ty=H-90;let fired={},count=0,lastC=0,pop=0;
 // 칩을 큰 조각(쐐기) 6~7개로 나눔: 가운데에서 바깥 들쭉날쭉한 테두리까지
 // 칩을 들쭉날쭉한 두 줄로 쪼개 큰 덩어리 4개로 나눔(피자 조각 말고 덩어리)
 const wedges=()=>{const c=[R(-8,8),R(-8,8)],j=()=>R(-9,9);const vt=[[j(),-36],[j()*.8,-18]],vb=[[j()*.8,18],[j(),36]],hl=[[-36,j()],[-18,j()*.8]],hr=[[18,j()*.8],[36,j()]];
  const polys=[[[-36,-36],vt[0],vt[1],c,hl[1],hl[0]],[vt[0],[36,-36],hr[1],hr[0],c,vt[1]],[c,hr[0],hr[1],[36,36],vb[1],vb[0]],[hl[0],hl[1],c,vb[0],vb[1],[-36,36]]];
  return polys.map(pts=>{let cx=0,cy=0;pts.forEach(p=>{cx+=p[0];cy+=p[1]});cx/=pts.length;cy/=pts.length;return {pts:pts.map(p=>[p[0]-cx,p[1]-cy]),cx,cy,a:Math.atan2(cy,cx)}})};
 return (t,dt)=>{
  ch.forEach((c,i)=>{const at=.55+i*.13;
   if(t<at){const heat=cl((t-(at-.5))/.5);const sh=heat>0?R(-2.5,2.5)*heat:0;if(heat>0){glow(c.x,c.y,40+heat*30,'#ffb070',heat*.7);if(Math.random()<heat*.5)ember({x:c.x+R(-25,25),y:c.y+R(-25,25),vx:R(-60,60),vy:R(-120,-40),c:'#ffa060',life:R(.3,.5),s:R(4,6)})}
    chip(c.k,c.x+sh,c.y+sh*.5,72,1,c.g?GC[c.g]:null,false,c.g);if(heat>.3)glow(c.x,c.y,34,'#ffffff',(heat-.3)*.6)}
   else if(!fired[i]){fired[i]=1;shake=Math.max(shake,.22);
    glow(c.x,c.y,90,'#ffd0a0',1);glow(c.x,c.y,40,'#ffffff',1);
    for(let k=0;k<3;k++)puff({x:c.x+R(-8,8),y:c.y+R(-8,8),vx:R(-50,50),vy:R(-60,10),r:R(18,26),gr:R(50,80),life:R(.8,1.2),spr:SM.ash,a:.9});
    puff({x:c.x,y:c.y,r:22,gr:70,life:.4,spr:SM.gold,a:.8,add:1});
    burst(c.x,c.y,'#ffa060',16,300);sparkBurst(c.x,c.y,'#ffd9b0',3,26);for(let k=0;k<6;k++){const a=R(0,6.28),v=R(120,260);add({k:'r',x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,g:600,rot:R(0,6),vr:R(-10,10),s:R(3,5),img:ROCK[(Math.random()*4)|0],life:R(.6,.9),t:0})}
    for(const w of wedges()){const v=R(110,190);add({k:'w',x:c.x+w.cx,y:c.y+w.cy,vx:Math.cos(w.a)*v,vy:Math.sin(w.a)*v-90,g:520,rot:0,vr:R(-9,9),pts:w.pts,ox2:w.cx,oy2:w.cy,img:IM[c.k],t:0,life:1.35,fly:.55,tx,ty,c:c.g?GC[c.g]:'#9cc0ff',sc:1})}}
  });
  count=Math.round(o.total*ch.reduce((n,c,i)=>n+(t>.55+i*.13+1.1?1:0),0)/Math.max(1,ch.length));
  if(count!==lastC){lastC=count;pop=1;glow(tx,ty,70,'#ffffff',.9);sparkBurst(tx,ty,'#9cc0ff',4,34);burst(tx,ty,'#9cc0ff',6,120)}pop=Math.max(0,pop-dt*4);
  glow(tx,ty,60+pop*34,'rgba(140,170,255,.9)',.3+pop*.5);chip('parts',tx,ty,56*(1+pop*.22),1,'#8fb7ff');textAt('+'+count,tx+64,ty+10,26+(pop*4|0),'#fff',1);
  if(t>2.6)text('분해 완료',CY-160,22,'#fff',cl((t-2.6)*3));
  return t<4}},
enhance(ok,o){let fired={};const lv=o.from,EG=GC[o.g];return (t,dt)=>{
  const charge=cl(t/1.5);const jit=charge>.6&&t<1.5?R(-1.5,1.5)*charge:0;
  glow(CX,CY,90+charge*90,'rgba(160,100,255,.9)',(.2+charge*.5)*(t<1.5?1:cl(1-(t-1.5)*2)));
  if(t<1.5){const a=R(0,6.28),r=R(120,170);puff({x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,vx:-Math.cos(a)*r*1.4,vy:-Math.sin(a)*r*1.4,r:R(10,18),gr:-6,life:.6,spr:SM.vio,a:.55});
   if(Math.random()<.5){const a2=R(0,6.28);ember({x:CX+Math.cos(a2)*130,y:CY+Math.sin(a2)*130,vx:-Math.cos(a2)*220,vy:-Math.sin(a2)*220,g:0,c:'#d7a8ff',life:.55,s:R(5,8)})}
   if(Math.random()<.2*charge){const a3=R(0,6.28);spark({x:CX+Math.cos(a3)*R(40,70),y:CY+Math.sin(a3)*R(40,70),c:'#d7a8ff',life:.4,s:R(8,14)})}}
  if(t>1.35&&t<1.5)glow(CX,CY,60,'#ffffff',(t-1.35)*6);
  if(t>1.5&&!fired.a){fired.a=1;if(ok){shake=.35;burst(CX,CY,EG,70,480);sparkBurst(CX,CY,EG,20,120);sparkBurst(CX,CY,'#ffffff',8,50);smokeRing(CX,CY,12,170,SM.gold,.7)}
   else{shake=.5;dim=1;smokeRing(CX,CY,16,120,SM.ash,.9);smokeRing(CX,CY,9,55,SM.soot,1);for(let i=0;i<3;i++)puff({x:CX+R(-20,20),y:CY,vx:R(-12,12),vy:R(-45,-25),r:R(30,42),gr:R(25,40),life:R(1.5,2),spr:SM.soot,a:.95});for(let i=0;i<24;i++)flake({x:CX+R(-30,30),y:CY+R(-30,30),vx:R(-120,120),vy:R(-160,-20)});for(let i=0;i<10;i++)ember({x:CX+R(-25,25),y:CY+R(-25,25),vx:R(-100,100),vy:R(-140,0),c:'#ff7a45',life:R(.3,.55),s:R(4,7)})}}
  const u=t-1.5;
  if(!ok&&u>0&&u<.6){chip(o.k,CX-6+R(-3,3),CY,110,.3,null,true,o.g);chip(o.k,CX+6+R(-3,3),CY,110,.3,null,true,o.g)}
  if(ok||u<0)chip(o.k,CX+jit,CY+jit,110+(ok&&u>0?Math.max(0,12-u*30):0),1,EG,false,o.g);
  else{chip(o.k,CX,CY,110,1,null,false,o.g);chip(o.k,CX,CY,110,cl(u*3)*.85,null,true,o.g)}
  if(ok&&u>0){flash(cl(.85-u*3),EG);glow(CX,CY,150,EG,.25+.05*Math.sin(t*6));const s=ease(cl(u/.3));text('+'+(lv+1),CY+112,58,'#fff',s);text(o.line,CY+150,16,EG,cl((u-.3)*3));text('강화 성공',CY-100,22,'#fff',cl((u-.2)*3));
   if(Math.random()<.35){const a=R(0,6.28),r=R(45,75);spark({x:CX+Math.cos(a)*r,y:CY+Math.sin(a)*r,c:Math.random()<.3?'#fff':EG,life:R(.6,1),s:R(10,20)})}
   if(Math.random()<.3)ember({x:CX+R(-60,60),y:CY+R(-60,60),vx:R(-10,10),vy:R(-60,-20),g:-30,c:EG,life:1,s:R(4,8)})}
  if(!ok&&u>0){if(Math.random()<.15)flake({x:CX+R(-60,60),y:CY-80,vx:R(-10,10),vy:R(0,20)});if(Math.random()<.1)puff({x:CX+R(-25,25),y:CY+20,vx:R(-8,8),vy:R(-30,-15),r:14,gr:30,life:1.3,spr:SM.ash,a:.7});
   text('+'+lv+' 유지',CY+110,20,'#cdbbe8',cl((u-.4)*3));text('다음 강화 확률 +5%',CY+138,14,'#a99cbf',cl((u-.4)*3));text('강화 실패',CY-100,22,'#cdbbe8',cl((u-.3)*3))}
  return t<3.8}}};
function frame(dt){vt+=dt;ox=oy=0;if(shake>0){ox=R(-1,1)*shake*12;oy=R(-1,1)*shake*12;shake=Math.max(0,shake-dt*1.6)}
 x.setTransform(1,0,0,1,0,0);const bg=bgSpr();if(bg)x.drawImage(bg,0,0);else{x.fillStyle='#0d0914';x.fillRect(0,0,cv.width,cv.height)}
 x.setTransform(DPR,0,0,DPR,ox*DPR,oy*DPR);
 if(dim>0){x.globalAlpha=dim*.45;x.fillStyle='#07050b';x.fillRect(-20,-20,W+40,H+40);x.globalAlpha=1;dim=Math.max(0,dim-dt*.5)}
 stepP(dt);drawP();x.setTransform(DPR,0,0,DPR,ox*DPR,oy*DPR);if(scene){const alive=scene(vt-T0,dt);if(!alive)scene=null}
 x.setTransform(DPR,0,0,DPR,0,0)}

let raf=0,last=0,vt=0,ov=null,resolveFn=null,endAt=0;
function close(){cancelAnimationFrame(raf);raf=0;scene=null;P=[];if(ov){ov.remove();ov=null}const r=resolveFn;resolveFn=null;if(r)r()}
function loop(ts){const raw=(ts-last)||16;const dt=Math.min(.05,raw/1000);last=ts;ema=ema*.92+Math.min(raw,100)*.08;if(!LOW&&ema>24){LOW=true;MAXP=150}frame(dt);
 if(!scene&&!endAt)endAt=ts;if(endAt&&ts-endAt>700)return close();raf=requestAnimationFrame(loop)}
/* kind: fuse|gacha|dismantle|enhance. 화면 터치로 건너뛰기 */
function play(kind,ok,o){return new Promise(res=>{if(ov)close();resolveFn=res;P=[];shake=0;dim=0;endAt=0;vt=0;T0=0;scene=S[kind](ok,o);
 ov=document.createElement('div');ov.id='m2fx';ov.append(cv);document.body.append(ov);ov.onclick=()=>close();last=performance.now();raf=requestAnimationFrame(loop)})}
return {play,ready:()=>Object.values(IM).every(i=>i.complete)};
})();
