/* ---------- 맵 효과(구역 전용 이상현상) ---------- */
const FXM=/*FXJSON*/{};
const MAPFX=['gas','bolt','abyss','cave','lock','regen','fog','swarm','water','mutation','curse','fire','rush','revive','fall','ice','pressure','rift','surge','omega'];
const MAPFX_N={gas:'독가스 분출',bolt:'낙뢰',abyss:'심연 분출',cave:'천장 붕괴',lock:'봉쇄 방전',regen:'재생',fog:'짙은 안개',swarm:'군집 출현',water:'감속 수역',mutation:'변이 폭주',curse:'저주 폭발',fire:'화염 분출',rush:'질주',revive:'부활',fall:'낙하 범위',ice:'빙결 지대',pressure:'압력 충격파',rift:'공간 균열',surge:'폭주'};
// 구역형: 빛 색, 반경, 그림 3장의 섞는 방식(1 빛처럼 더함, 0 그대로), 하늘에서 오는지, 바닥에 남는 시간
const ZK={gas:{st:'poison',dur:4,c:'#7dff6a',r:70,add:[0,1,0],linger:2.6,bw:1.5},bolt:{st:'shock',dur:1.5,c:'#9fd0ff',r:60,add:[1,1,1],sky:2,linger:.9,bw:1.1,scorch:1},abyss:{st:'erode',dur:5,c:'#b060ff',r:64,aAy:.82,add:[1,1,1],linger:1.2,bw:1.4,scorch:1},cave:{st:'crush',dur:3,c:'#c8b89a',r:66,add:[0,0,0],sky:1,linger:1.6,bw:2.3},lock:{st:'seal',dur:3,c:'#ff4050',r:62,aAy:.7,add:[1,1,1],linger:1.1,bw:1.3,scorch:1},
 water:{st:'slow',dur:3,c:'#6fd0e0',r:64,add:[0,0,0],linger:3,bw:1.5,slow:1,spin:1},curse:{st:'hit',dur:1.2,c:'#a060ff',r:60,aAy:.8,add:[1,1,1],linger:1.3,bw:1.5,second:1},fire:{st:'hit',dur:1.2,c:'#ff8a30',r:75,add:[0,0,0],glow:.5,linger:1.5,bw:1.7,scorch:1},fall:{st:'hit',dur:1.2,c:'#cfe6ff',r:62,add:[1,0,0],sky:1,linger:2,bw:2.1},ice:{st:'slow',dur:3,c:'#aee6ff',r:62,add:[0,0,0],linger:3,bw:1.9,slow:1,keepB:1},pressure:{st:'hit',dur:1.2,c:'#40e0d0',r:155,inner:75,add:[0,0,0],glow:.3,aUp:26,linger:1.1,bw:.9},rift:{st:'hit',dur:1.2,c:'#6a6cff',r:60,add:[1,1,1],aUp:46,bCenter:1,linger:1.1,bw:1.9,second:1}};
const fxi=n=>img('fx_'+n,'fx/'+n+'.webp');
function fel(n,x,y,w,al,ay=1,add=1,sx=1,sy=1,rot=0,flat=0){const im=fxi(n),s=FXM[n];if(!s||!im.naturalWidth||al<=.01)return;const h=w*s[1]/s[0];ctx.save();ctx.translate(x,y);if(flat)ctx.scale(1,.62);if(rot)ctx.rotate(rot);ctx.scale(sx,sy);ctx.globalAlpha*=Math.min(1,al);if(add)ctx.globalCompositeOperation='lighter';ctx.drawImage(im,-w/2,-h*ay,w,h);ctx.restore()}
const smo=v=>{v=clamp01(v);return v*v*(3-2*v)},eo=v=>1-Math.pow(1-clamp01(v),3);
let hz={on:false,next:0,list:[],rage:-1,rage0:0,rageK:'',fog:0,fogOn:false,auras:[],souls:[],breach:[],omg:0},HZ_T=1.6,hzP=[];
const rnd=(a,b)=>a+Math.random()*(b-a);
// 조각 입자: 그림 한 장을 통째로 붙이지 않고, 그림의 일부를 작은 조각으로 잘라 수십 개가 따로 움직이며 피어오르고 흩어지게 한다
// 조각은 미리 가장자리를 부드럽게 지워 둔다(네모난 잘린 자국이 보이지 않게)
const _pc={};function pieces(n,cw,ch,v0,v1,mx){const key=n+'|'+cw+'|'+ch+'|'+v0+'|'+v1+'|'+mx;if(_pc[key])return _pc[key];const im=fxi(n),S=FXM[n];if(!S||!im.naturalWidth)return null;const out=[];for(let i=0;i<5;i++){const sw=S[0]*cw,sh=S[1]*ch,u=Math.random()*(S[0]-sw),v=S[1]*v0+Math.random()*Math.max(0,S[1]*(v1-v0)-sh),W=Math.min(120,Math.round(sw)),H=Math.max(8,Math.round(W*sh/sw)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,u,v,sw,sh,0,0,W,H);g.globalCompositeOperation='destination-in';
    if(mx){const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.28,'#000');q.addColorStop(.72,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,H);c._r=1;c._a=H/W;out.push(c);continue}
    g.save();g.translate(W/2,H/2);g.scale(W/2,H/2);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'#000');q.addColorStop(.45,'rgba(0,0,0,.85)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();
    c._r=1;c._a=H/W;out.push(c)}
  return _pc[key]=out}
function hp(n,x,y,o){if(hzP.length>220)return;const P=pieces(n,o.cw??.6,o.ch??.6,o.v0??0,o.v1??1,o.mx?1:0);if(!P)return;hzP.push({n,pc:P[(Math.random()*P.length)|0],x,y,gy:o.gy??y,vx:o.vx||0,up:o.up||0,g:o.g||0,life:o.life,t0:time+(o.dl||0),s:o.s,grow:o.grow||0,rot:o.rot||0,vr:o.vr||0,add:o.add?1:0,fl:o.fl||(Math.random()<.5?-1:1),a:Math.min(1,(o.a??(o.add?.5:1))*(o.add?1.35:1.12)),flat:o.flat||0,ay:o.ay??.5,grw:o.grw||0,hold:o.hold||0})}
function hd(col,x,y,o){if(hzP.length>240)return;hzP.push({dot:col,x,y,gy:o.gy??y,vx:o.vx||0,up:o.up||0,g:o.g||0,life:o.life,t0:time+(o.dl||0),s:o.s||5,grow:0,a:o.a??.9})}
function em(h,key,rate,dt,fn){h.acc=h.acc||{};h.acc[key]=(h.acc[key]||0)+rate*.45*dt;let n=0;while(h.acc[key]>=1&&n++<12){h.acc[key]--;fn()}}
const COL={gas:{ta:'c',tadd:0,br:42,bd:.8,bs:[46,84],bu:[60,130],bl:.95,bg:1.1,cr:9,cd:2.4,cs:[60,100],cl:1.6,cadd:0,cflat:1,cup:6,dot:'#9dff7a'},
 fire:{ta:'a',tadd:1,br:75,bd:1,bs:[44,80],bu:[120,220],bl:.5,bg:-.3,bv0:.3,smoke:1,cr:16,cd:1.2,cs:[34,58],cl:.6,cadd:1,cup:20,dot:'#ffb060'},
 abyss:{ta:'a',tadd:1,br:60,bd:.8,bs:[44,84],bu:[110,200],bl:.55,bg:-.2,cr:12,cd:1,cs:[40,70],cl:1,cadd:1,cup:34,dot:'#d08cff'},
 curse:{ta:'a',tadd:1,br:52,bd:.9,bs:[44,84],bu:[80,160],bl:.7,bg:-.1,cr:12,cd:1.1,cs:[40,72],cl:1.1,cadd:1,cup:40,dot:'#c9a0ff'}};
function hzEmit(h,dt){const k=h.k,Z=ZK[k],T=HZ_T+(h.late||0),a=time-h.t0,e=smo(a/T),post=a-T,R=h.r,sc=R/60,C=COL[k];if(a<0)return;
  const rp=(f=.55)=>{const an=Math.random()*6.283,d=Math.sqrt(Math.random())*R*f;return[h.x+Math.cos(an)*d,h.y+Math.sin(an)*d*.62]};
  const dots=(n,col,up0,up1,g,sp)=>{for(let i=0;i<n;i++){const q=rp(.4);hd(col,q[0],q[1],{gy:h.y,vx:rnd(-sp,sp),up:rnd(up0,up1),g,life:rnd(.4,.9),s:rnd(3,7)})}};
  if(C){if(post<0)em(h,'t',4+20*e,dt,()=>{const q=rp(.5*(.3+.7*e));hp(k+'_'+C.ta,q[0],q[1],{gy:h.y,s:rnd(22,40)*sc,up:rnd(8,36),vx:rnd(-8,8),life:rnd(.4,.8),add:C.tadd,a:.5+.5*e,ay:.8});if(Math.random()<.3)hd(C.dot,q[0],q[1],{gy:h.y,up:rnd(30,80),life:rnd(.4,.8),s:rnd(2,5)})});
    else{if(post<C.bd){const f=1-.5*smo(post/C.bd);em(h,'b',C.br,dt,()=>{const q=rp(.32);hp(k+'_b',q[0],q[1],{gy:h.y+1,s:rnd(C.bs[0],C.bs[1])*sc,up:rnd(C.bu[0],C.bu[1])*f,vx:rnd(-24,24),life:C.bl*rnd(.8,1.2),grow:C.bg,add:k!=='gas',a:k==='gas'?.75:k==='curse'?.24:k==='abyss'?.34:.42,v0:C.bv0||0,ay:.9,vr:rnd(-.5,.5)})});
        if(C.smoke)em(h,'s',14,dt,()=>{const q=rp(.3);hp(k+'_b',q[0],q[1]-R*1.2,{gy:h.y+1,s:rnd(60,90)*sc,up:rnd(50,90),vx:rnd(-18,18),life:rnd(1,1.4),grow:1,add:0,v0:0,v1:.5,ch:.4,a:.7,vr:rnd(-.4,.4)})});
        em(h,'d',26,dt,()=>dots(1,C.dot,120,300,260,70))}
      if(post<C.cd)em(h,'c',C.cr*(1-.6*post/C.cd),dt,()=>{const q=rp(.7);hp(k+'_c',q[0],q[1],{gy:h.y-1,s:rnd(C.cs[0],C.cs[1])*sc,up:C.cup,vx:rnd(-22,22),life:C.cl*rnd(.8,1.2),grow:.5,add:C.cadd,flat:C.cflat,a:.85})})}return}
  if(k==='lock'||k==='bolt'){if(post<0)em(h,'t',10+34*e,dt,()=>{const q=rp(.6*(.3+.7*e));hp(k+'_a',q[0],q[1],{gy:h.y,s:rnd(34,64)*sc,life:rnd(.07,.14),add:1,a:.9,rot:rnd(-.5,.5),flat:1})});
    else{if(k==='lock'&&post<.5)em(h,'b',55,dt,()=>{const q=rp(.4);hp(k+'_b',q[0],q[1]+6,{gy:h.y+1,s:rnd(60,110)*sc,life:rnd(.08,.15),add:1,ay:1,cw:.7,ch:1,mx:1,a:.85})});
      if(post<.9)em(h,'c',70*Math.max(0,1-post/.9),dt,()=>{const q=rp(1);hp(k+'_c',q[0],q[1],{gy:h.y,s:rnd(40,80)*sc,life:rnd(.08,.16),add:1,a:.9,rot:rnd(-3,3),flat:1})});
      if(!h.dotd){h.dotd=1;dots(26,Z.c,80,320,520,150)}}return}
  if(k==='cave'){if(post<0)em(h,'t',5+14*e,dt,()=>{const q=rp(.6);hp('cave_a',q[0],q[1]-rnd(200,280),{gy:h.y+2,s:rnd(18,30),up:-rnd(200,280),life:rnd(.6,.9),add:0,cw:.5,ch:1,mx:1,a:.5+.4*e})});
    else{if(post<.25)em(h,'b',130,dt,()=>{const an=Math.random()*6.283,q=rp(.3);hp('cave_b',q[0],q[1],{gy:h.y+2,s:rnd(54,100)*sc,vx:Math.cos(an)*rnd(50,150),up:rnd(20,110),life:rnd(.9,1.3),grow:1.3,add:0,vr:rnd(-.6,.6),ay:.7})});
      if(post<.7)em(h,'c',12,dt,()=>{const q=rp(.8);hp('cave_c',q[0],q[1],{gy:h.y-1,s:rnd(70,120)*sc,vx:rnd(-46,46),life:rnd(1.1,1.6),grow:.7,add:0,flat:1,a:.8})})}return}
  if(k==='fall'){if(a>T*.5&&post<.05)em(h,'t',34,dt,()=>{const q=rp(.7);hp('fall_a',q[0],q[1]-rnd(260,340),{gy:h.y+2,s:rnd(26,46),up:-rnd(480,620),life:rnd(.4,.55),add:1,ch:.8,mx:1,a:.8})});
    if(post>=0){if(post<.12)em(h,'b',260,dt,()=>{const an=Math.random()*6.283,q=rp(.3);hp('fall_b',q[0],q[1],{gy:h.y+2,s:rnd(26,56)*sc,vx:Math.cos(an)*rnd(60,240),up:rnd(60,230),g:560,life:rnd(.35,.6),add:0,vr:rnd(-6,6)})});
      if(!h.dotd){h.dotd=1;dots(30,'#e6f4ff',100,360,620,190);for(let i=0;i<7;i++){const q=rp(1);hp('fall_c',q[0],q[1],{gy:h.y-1,s:rnd(40,70)*sc,life:Z.linger,hold:1,add:0,flat:1,rot:rnd(-3,3),a:.9,dl:rnd(.1,.3)})}}}return}
  if(k==='water'){if(post>=0){if(post<.5)em(h,'b',95,dt,()=>{const q=rp(.3);hp('water_b',q[0],q[1],{gy:h.y+1,s:rnd(38,70)*sc,up:rnd(230,390)*(1-.5*post/.5),vx:rnd(-44,44),g:640,life:rnd(.7,.95),grow:.5,add:0,ay:.8,vr:rnd(-.6,.6)})});
      if(post<.25)em(h,'c',70,dt,()=>{const an=Math.random()*6.283,q=rp(.4);hp('water_c',q[0],q[1],{gy:h.y+1,s:rnd(34,60)*sc,vx:Math.cos(an)*rnd(60,150),up:rnd(30,110),g:340,life:rnd(.45,.7),add:0,ay:.8})});
      if(post<.45)em(h,'d',70,dt,()=>dots(1,'#c8f4ff',160,420,700,120))}return}
  if(k==='ice'){if(post>=0&&!h.dotd){h.dotd=1;const n=11;for(let i=0;i<n;i++){const an=i*2.4,d=R*.62*Math.sqrt(i/n),x=h.x+Math.cos(an)*d,y=h.y+Math.sin(an)*d*.62;hp('ice_b',x,y+4,{gy:y+2,s:rnd(26,44)*sc*(1.25-.5*i/n),life:Z.linger,hold:1,grw:1,add:0,ay:1,cw:.3,ch:1,mx:1,dl:i*.035,rot:rnd(-.25,.25)})}dots(26,'#e8f8ff',60,240,420,130)}
    if(post>=0&&post<.3)em(h,'c',60,dt,()=>{const an=Math.random()*6.283,q=rp(.5);hp('ice_c',q[0],q[1],{gy:h.y+3,s:rnd(40,76)*sc,vx:Math.cos(an)*rnd(30,90),up:rnd(10,50),life:rnd(.7,1.1),grow:.9,add:0,a:.8})});return}
  if(k==='pressure'){for(const s of h.sub){const x=h.x+s.dx,y=h.y+s.dy,ps=post-s.dl*3;
      if(ps<0)em(s,'t',2+7*e,dt,()=>hp('pressure_a',x+rnd(-6,6),y,{gy:y,s:rnd(8,14),up:rnd(40,90)*e,life:rnd(.25,.4),add:0,ay:.9,cw:.6,ch:.5,v0:.2,a:.6}));
      else{if(ps<.3)em(s,'b',46,dt,()=>hp('pressure_b',x+rnd(-8,8),y,{gy:y+1,s:rnd(30,56)*s.s,up:rnd(200,340)*s.s,vx:rnd(-30,30),g:620,life:rnd(.55,.8),grow:.5,add:0,ay:.8}));
        if(ps<.4)em(s,'c',10,dt,()=>hp('pressure_c',x+rnd(-14,14),y+rnd(-6,6),{gy:y-1,s:rnd(40,66),vx:rnd(-20,20),life:rnd(.7,1),grow:.6,add:0,flat:1,a:.8}));
        if(!s.dotd){s.dotd=1;for(let i=0;i<5;i++)hd('#b8fff4',x,y,{gy:y,vx:rnd(-80,80),up:rnd(160,380),g:700,life:rnd(.5,.8),s:rnd(3,6)})}}}return}
  if(k==='rift'){if(post>=0){if(post<.15){em(h,'b',150,dt,()=>{const an=Math.random()*6.283,v=rnd(120,300);hp('rift_b',h.x,h.y-30*sc,{gy:h.y+2,a:.3,s:rnd(36,76)*sc,vx:Math.cos(an)*v,up:Math.sin(an)*v*.7,life:rnd(.3,.5),add:1,rot:an,vr:rnd(-3,3)})});
        em(h,'c',90,dt,()=>{const an=Math.random()*6.283,v=rnd(60,170);hp('rift_c',h.x,h.y-30*sc,{gy:h.y+2,s:rnd(30,54)*sc,vx:Math.cos(an)*v,up:Math.sin(an)*v*.7,life:rnd(.6,.95),add:1,rot:an,vr:rnd(-5,5)})})}
      if(!h.dotd){h.dotd=1;dots(22,'#a8a8ff',-120,260,0,200)}}return}}
function hzPf(){const q=this.q,t=time-q.t0;if(t<0)return;const k=t/q.life,al=q.a*(q.hold?Math.min(1,t/.12)*(1-smo((t-q.life+.6)/.6)):smo(k/.15)*(1-smo((k-.5)/.5))),X=q.x+q.vx*t,Y=q.y-q.up*t+.5*q.g*t*t,size=q.s*(1+q.grow*k);if(al<=.01)return;
  if(q.dot){pool(X,Y,size,q.dot,al);return}
  const im=q.pc,hc=size*im._a;let gy=1;if(q.grw){const g=t/.16;gy=g<1?1.18*eo(g):1+.18*Math.max(0,1-(t-.16)/.12)}
  const fy=q.flat?.6:1,pa=ctx.globalAlpha;ctx.globalAlpha=pa*Math.min(1,al);if(q.add)ctx.globalCompositeOperation='lighter';
  if(im._sq){const dw=size*im._r,cy=hc*(.5-q.ay)*fy;ctx.drawImage(im,X-dw/2,Y+cy-dw*fy/2,dw,dw*fy)}else{const hh=hc*gy*fy;ctx.drawImage(im,X-size/2,Y-hh*q.ay,size,hh)}
  ctx.globalAlpha=pa;if(q.add)ctx.globalCompositeOperation='source-over'}
function hzPDraw(list){hzP=hzP.filter(q=>time-q.t0<q.life);for(const q of hzP)list.push({y:q.gy,L:1,f:hzPf,q})}
function hzZone(k,x,y,r,opt={}){const Z=ZK[k],h={k,x,y,r:r||Z.r,t0:time,sub:[],...opt};if(Z.inner){const n=9;for(let i=0;i<n;i++){const a=i/n*6.283+.3,R=(Z.inner+h.r)/2,j=hash(i,7,(time*5)|0);h.sub.push({dx:Math.cos(a)*(R+(j-.5)*46),dy:Math.sin(a)*(R+(j-.5)*46)*.62,dl:i*.05+j*.05,s:.6+j*.5})}}
  hz.list.push(h);return h}
function hzNeed(n){const near=foes.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<300).length;for(let i=near;i<n;i++){const a=Math.random()*6.283,r=150+Math.random()*130;foes.push({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r*.8,k:(Math.random()*3)|0,hp:1,ph:Math.random()*7,sb:time})}}
function hzSpot(){for(let t=0;t<14;t++){const x=p.x+rnd(-W*.62,W*.62),y=p.y+rnd(-H*.5,H*.46);if(!hitsDecor(x,y,30)&&(!hz.last||Math.hypot(x-hz.last.x,y-hz.last.y)>260)&&!hz.breach.some(b=>Math.hypot(x-b.x,y-b.y)<150)){hz.last={x,y};return{x,y}}}return{x:p.x+rnd(-W*.6,W*.6),y:p.y+rnd(-H*.45,H*.45)}}
function hzFire(){const k0=MAPFX[si];let k=k0;if(k==='omega'){k=['curse','curse','ice','ice','pressure','swarm','surge'][(Math.random()*7)|0]}hz.kind=k;
  if(ZK[k]){const Z=ZK[k],s=hzSpot();hzZone(k,s.x,s.y,Z.r*rnd(.75,1.3))}
  else if(k==='regen'){hzNeed(7);hz.rage=time+4.5;hz.rageK='regen';for(const e of foes)e.sb2=time+Math.random()*.6}
  else if(k==='fog'){const wd=rnd(0,6.283),ws=rnd(5,12);hz.fogs=[];for(let i=0,n=4+((Math.random()*3)|0);i<n;i++)hz.fogs.push({x:p.x+rnd(-W*.9,W*.9),y:p.y+rnd(-H*.7,H*.7),w:rnd(220,360),n:'fog_'+'abc'[i%3],vx:Math.cos(wd)*ws,vy:Math.sin(wd)*ws*.4,t0:time+rnd(0,1.5),life:rnd(7,10),fl:Math.random()<.5?-1:1,a:rnd(.5,.8)})}
  else if(k==='swarm'){for(let i=0,n=2+((Math.random()*4)|0);i<n;i++){const s=hzSpot();hz.breach.push({x:s.x,y:s.y,t0:time+rnd(0,1.6),out:0})}}
  else if(k==='mutation'||k==='surge'){hzNeed(7);hz.rage=time+4.2;hz.rageK=k;hz.rage0=time;for(const e of foes)e.sb2=time+Math.random()*.35}
  else if(k==='rush'){const a=Math.random()*6.283;for(let i=0;i<6;i++){const b=a+(Math.random()-.5)*.7,r=Math.max(W,H)*.6+i*40;foes.push({x:p.x+Math.cos(b)*r,y:p.y+Math.sin(b)*r,k:i%3,hp:1,ph:Math.random()*4,run:1,tr:[]})}}
  else if(k==='revive'){hzNeed(6);const near=foes.filter(e=>!e.elite).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,4);for(const e of near){e.dead=true;for(let i=0;i<7;i++)puff(e.x,e.y-10,i%2?'#b48cff':'#5ff2ff',.8);hz.souls.push({x:e.x,y:e.y,k:e.k,t0:time+.25+Math.random()*.4})}}}
function tickHz(dt){if(hz.pre!==si){hz.pre=si;const K=MAPFX[si],L=K==='omega'?['curse','swarm','ice','pressure','surge']:K==='rush'?['cave']:[K];for(const k of L)for(const c of 'abc')fxi(k+'_'+c)}
  if(hz.on&&time>=hz.next&&!hz.list.length&&!hz.breach.length&&!hz.souls.length&&!(hz.rage>time)&&!(hz.fogs&&hz.fogs.length)){hzFire();hz.next=time+(ZK[hz.kind]?(ZK[hz.kind].inner?rnd(14,22):rnd(9,18)):rnd(18,28))}
  for(const h of hz.list){const Z=ZK[h.k],T=HZ_T+(h.late||0),a=time-h.t0;hzEmit(h,dt);if(!h.hit&&a>=T){h.hit=1;quake(Z.sky?4:3,.2)}
    // 터지는 순간만이 아니라 효과가 남아 있는 동안에는 들어오면 맞는다(피해 표시는 그 효과당 한 번, 상태는 안에 있는 동안 계속 갱신)
    if(h.hit&&a<T+Z.linger-.4){const d=Math.hypot(p.x-h.x,(p.y-h.y)/.62),inz=Z.inner?d>Z.inner&&d<h.r:d<h.r;if(inz){if(!h.hitP){h.hitP=1;if(!Z.slow)p.hurtT=time}if(Z.slow)p.slowT=Math.max(p.slowT||0,time+3);if(Z.st){if(p.st!==Z.st||!(p.stT>time))p.st0=time;p.st=Z.st;p.stK=h.k;p.stT=Math.max(p.stT||0,time+Z.dur)}}}}
  if(p.st&&p.stT>time){const K=p.stK;em(p,'st',p.st==='shock'?26:p.st==='hit'?16:9,dt,()=>p.st==='shock'?hp('bolt_a',p.x+rnd(-12,12),p.y-rnd(6,34),{gy:p.y+16,s:rnd(22,36),life:rnd(.07,.13),add:1,a:.9,rot:rnd(-3,3)}):hp(K+(['crush','seal','hit','slow'].includes(p.st)?'_c':'_a'),p.x+rnd(-12,12),p.y+rnd(-6,8),{gy:p.y+16,s:rnd(20,34),up:p.st==='crush'?8:rnd(26,60),vx:rnd(-8,8),life:rnd(.45,.8),add:!['gas','cave','water','ice','fall','pressure'].includes(K),a:['gas','cave','water','ice','fall','pressure'].includes(K)?.75:.5,ay:.8,cw:.45,ch:.45,flat:p.st==='crush'}));if(p.st==='poison'&&Math.floor(time-p.st0)!==p.stTick){p.stTick=Math.floor(time-p.st0);p.hurtT=time-.2}}else if(p.st){p.st='';p.st0=0}
  {let v=0;for(const f of hz.fogs||[]){const t=time-f.t0;if(t<0)continue;const d=Math.hypot((p.x-f.x-f.vx*t)/(f.w*.46),(p.y-f.y-f.vy*t)/(f.w*.24));v=Math.max(v,clamp01((1-d)*2.2)*smo(t/1.8)*(1-smo((t-f.life+2.2)/2.2)))}hz.fogV=(hz.fogV||0)+(v-(hz.fogV||0))*Math.min(1,dt*2.2);if(hz.fogV>.3)em(hz,'fgp',6,dt,()=>hp('fog_c',p.x+rnd(-16,16),p.y-rnd(0,26),{gy:p.y+16,s:rnd(30,50),up:rnd(6,18),vx:rnd(-10,10),life:rnd(.8,1.2),add:0,a:.55,cw:.45,ch:.45}))}
  hz.list=hz.list.filter(h=>time-h.t0<HZ_T+(h.late||0)+ZK[h.k].linger+.2);
  hz.fogs=(hz.fogs||[]).filter(f=>time-f.t0<f.life);
  for(const b of hz.breach){const a=time-b.t0;if(a>.6&&a<2.6)em(b,'s',22,dt,()=>hp('swarm_b',b.x+rnd(-16,16),b.y+rnd(-6,6),{gy:b.y+1,s:rnd(36,66),up:rnd(50,110),vx:rnd(-14,14),life:rnd(.8,1.1),grow:.6,add:1,ay:.85,vr:rnd(-.5,.5)}));
    if(a>1.0&&b.out<2&&a>1.0+b.out*.35){b.out++;foes.push({x:b.x+(Math.random()-.5)*26,y:b.y+(Math.random()-.5)*14,k:(Math.random()*3)|0,hp:1,ph:Math.random()*7,sb:time})}}
  hz.breach=hz.breach.filter(b=>time-b.t0<3.4);
  for(const s of hz.souls){const a=time-s.t0;if(a>.3&&a<1.6)em(s,'s',20,dt,()=>hp(Math.random()<.7?'revive_b':'revive_c',s.x+rnd(-12,12),s.y+rnd(-5,5),{gy:s.y+1,s:rnd(26,48),up:rnd(60,120),vx:rnd(-12,12),life:rnd(.7,1),grow:.5,add:1,ay:.85}));
    if(!s.up&&a>1.15){s.up=1;foes.push({x:s.x,y:s.y,k:s.k,hp:1,ph:Math.random()*7,sb:time,pale:time})}}
  hz.souls=hz.souls.filter(s=>time-s.t0<2.6);
  if(hz.rageK&&hz.rage>time){const K=hz.rageK,g=smo((hz.rage-time)/.6);for(const e of foes){if(time<(e.sb2||0))continue;if(!e.rb||e.rb<hz.rage0){e.rb=time;for(let i=0;i<7;i++){const an=i*.9;hp(K+'_b',e.x,e.y-14,{gy:e.y-1,s:rnd(30,50),vx:Math.cos(an)*rnd(40,90),up:Math.sin(an)*rnd(30,70)+20,life:rnd(.35,.55),add:1,rot:an})}}
      em(e,'au',9*g,dt,()=>hp(K+'_a',e.x+rnd(-16,16),e.y+rnd(-4,6),{gy:e.y-1,s:rnd(24,40)*(e.elite?1.5:1),up:rnd(30,70),vx:rnd(-10,10),life:rnd(.5,.8),grow:.3,add:1,ay:.8,cw:.45,ch:.45}));
      if(Math.random()<dt*2.2)hp(K+'_c',e.x+rnd(-14,14),e.y-rnd(8,30),{gy:e.y-1,s:rnd(18,30),up:rnd(20,60),life:rnd(.4,.7),add:1})}}
  for(const e of foes)if(e.run){e.tr.push([e.x,e.y]);if(e.tr.length>9)e.tr.shift();if(Math.random()<dt*14)hp('cave_c',e.x,e.y+4,{gy:e.y-2,s:rnd(30,50),life:rnd(.4,.7),grow:1,add:0,flat:1,a:.5})}}
function hzGround(){for(const h of hz.list){const Z=ZK[h.k],k=h.k,T=HZ_T+(h.late||0),a=time-h.t0,e=smo(a/T),post=a-T,out=post>0?1-smo((post-Z.linger+.7)/.7):1;if(a<0)continue;
    if(Z.scorch&&post>0)fieldShadow(h.x,h.y,h.r*.7,h.r*.3,.75*out);
    if(Z.inner){for(const s of h.sub){const te=smo((a-s.dl*4)/T);pool(h.x+s.dx,h.y+s.dy,34*(.4+.6*te),Z.c,(post>0?.3*out:.12+.24*te))}continue}
    if(post<=0){pool(h.x,h.y,h.r*1.15*(.35+.65*e),Z.c,.1+.22*e+.05*Math.sin(time*9)*e);if(Z.sky)fieldShadow(h.x,h.y,h.r*.9*(.3+.7*e),h.r*.36*(.3+.7*e),.75*e)}
    else pool(h.x,h.y,h.r*1.3,Z.c,(Z.slow?.18:.34*Math.max(0,1-post/.5))*out);
    if(k==='water')fel('water_a',h.x,h.y,h.r*2.3*(.4+.6*e),(post<=0?.3+.7*e:out),.5,0,1,1,time*(1.4+1.2*e),1);
    if(k==='ice')fel('ice_a',h.x,h.y,h.r*2.4*(.25+.75*eo(a/(T*.9))),(post<=0?.4+.6*e:out)*.95,.5,0,1,1,0,1)}
  for(const b of hz.breach){const a=time-b.t0;if(a<0)continue;const g=smo(a/.9),o=1-smo((a-2.5)/.9);fieldShadow(b.x,b.y,46*g,20*g,.8*o);fel('swarm_a',b.x,b.y,110*(.3+.7*g),g*o,.5,1,1,1,0,1);fel('swarm_c',b.x,b.y,150*(.4+.6*smo((a-.6)/1)),smo((a-.6)/.6)*o*.8,.5,1,1,1,time*.3,1);pool(b.x,b.y,50*g,'#8a3cff',.16*g*o)}
  for(const s of hz.souls){const a=time-s.t0;if(a<0)continue;const g=smo(a/.7),o=1-smo((a-1.7)/.9);pool(s.x,s.y,44*g,'#7fffe0',.22*g*o);fel('revive_a',s.x,s.y,84*(.4+.6*g),g*o*(.8+.2*Math.sin(time*11)),.5,1)}
  if(hz.rageK&&hz.rage>time&&hz.rageK!=='regen'){const col=hz.rageK==='surge'?'#ff3030':'#b8ff40';for(const e of foes){const g=smo((time-(e.sb2||0))/.4)*smo((hz.rage-time)/.6);pool(e.x,e.y+2,34,col,.22*g)}}}
const ST_N={slow:['감속','#aee6ff'],poison:['중독','#9dff7a'],shock:['감전','#bfe0ff'],erode:['침식','#d0a0ff'],crush:['깔림','#d8c8a8'],seal:['봉쇄','#ff8a8a']};
function hzActors(list){hzPDraw(list);
  for(const f of hz.fogs||[])list.push({y:1e7,L:0,f(){const t=time-f.t0;if(t<0)return;const al=f.a*smo(t/1.8)*(1-smo((t-f.life+2.2)/2.2));fel(f.n,f.x+f.vx*t,f.y+f.vy*t,f.w*(1+.04*Math.sin(t*.5)),al,.5,0,f.fl)}});
  for(const h of hz.list){const k=h.k,T=HZ_T+(h.late||0);
    if(k==='bolt')list.push({y:h.y+2,L:1,f(){const post=time-h.t0-T;if(post<0||post>.5)return;const fl=post<.06?1:post<.11?.25:post<.17?.95:post<.22?.3:post<.27?.7:Math.max(0,1-(post-.27)/.23),fx_=(post<.11||post>.22)?1:-1;fel('bolt_b',h.x+(fx_<0?6:0),h.y+4,130*h.r/60,fl,1,1,fx_,2.3);if(post<.3)pool(h.x,h.y,150,'#ffffff',.5*fl)}});
    if(k==='rift')list.push({y:h.y+2,L:1,f(){const a=time-h.t0,post=a-T;if(a<0||post>.15)return;const g=smo(a/T),fl=.7+.3*Math.sin(time*41)*Math.sin(time*17);fel('rift_a',h.x+Math.sin(time*53)*1.5*g,h.y+4,46*h.r/60,(.3+.7*g)*fl*(post>0?1-post/.15:1),1,1,1,.2+.8*eo(a/T))}})}
  for(const e of foes)if(e.run&&e.tr.length>2)list.push({y:e.y-2,L:1,f(){const n=e.tr.length;for(let i=0;i<n-1;i+=2){const q=e.tr[i],al=(i/n)*.3;ctx.save();ctx.globalAlpha*=al;ctx.translate(q[0],q[1]);ctx.scale(e.face||1,1);ctx.drawImage(mobs,e.k*240,si*240,240,240,-60,-70,120,120);ctx.restore()}}})}
function hzScreen(){
  if((hz.fogV||0)>.01){const v=hz.fogV,r0=110+(H*.5-110)*(1-v),g=ctx.createRadialGradient(W/2,H/2,r0*.55,W/2,H/2,r0*1.5);g.addColorStop(0,'rgba(16,30,30,0)');g.addColorStop(1,'rgba(14,26,27,'+(.93*v)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  const hu=time-(p.hurtT||-9);if(hu<.45){const g=ctx.createRadialGradient(W/2,H/2,H*.2,W/2,H/2,H*.62);g.addColorStop(0,'rgba(255,40,50,0)');g.addColorStop(1,'rgba(255,40,50,'+(.3*(1-hu/.45))+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
