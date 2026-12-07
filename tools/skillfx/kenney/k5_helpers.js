// ===== 5차 공용: 요원 환영(분신), 맞은 적 반응(흰 번쩍 + 실제로 밀림), 두 점을 잇는 번개 =====
const KCL=document.createElement('canvas');KCL.width=220;KCL.height=260;const KCG=KCL.getContext('2d');
// 요원 몸을 그대로 그려 한 가지 색으로 물들인 반투명 분신. m0초 기다렸다 mv초 동안 (x,y)→(x2,y2)로 덤벼듦, face는 바라볼 방향(+오른쪽)
R.kClone=(c,o,q,age)=>{if(typeof drawFieldOperative!=='function')return;const u=o.mv?clamp((age-(o.m0||0))/o.mv,0,1):0,e=1-Math.pow(1-u,3),x=o.x+((o.x2??o.x)-o.x)*e,y=o.y+((o.y2??o.y)-o.y)*e,f=(o.fin?clamp(age/o.fin,0,1):1)*(o.fout?clamp((o.dur-age)/o.fout,0,1):1)*(o.a??1);if(f<=.01)return;
  KCG.setTransform(1,0,0,1,0,0);KCG.globalCompositeOperation='source-over';KCG.clearRect(0,0,220,260);KCG.setTransform(1,0,0,1,110-p.x,200-p.y);let ok=true;try{ok=drawFieldOperative(KCG)!==false}catch(_){ok=false}KCG.setTransform(1,0,0,1,0,0);if(!ok)return;
  KCG.globalCompositeOperation='source-atop';KCG.globalAlpha=o.tint??.8;KCG.fillStyle=o.col;KCG.fillRect(0,0,220,260);KCG.globalAlpha=1;KCG.globalCompositeOperation='source-over';
  let cf=1;try{const st=operativePose();cf=st.walkFace||1}catch(_){}const fl=o.face&&Math.sign(o.face)!==cf?-1:1;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f;c.translate(x,y);c.scale(fl,1);c.drawImage(KCL,-110,-200);c.globalAlpha=f*.35;c.drawImage(KCL,-112,-202,224,264);c.restore();c.globalAlpha=1};
R0.kCloneG=()=>{};
// 맞은 적: 흰 번쩍 + 맞은 방향으로 실제 위치를 밀어냄(처음 빠르고 점점 멈춤)
R.kPush=(c,o,q,age)=>{const e=o.e;if(!e||e.hp<=0)return;if(!o.on){o.on=1;if(!o.noflash){e.flash=.13;e.hitX=o.dx;e.hitY=o.dy}}const u=clamp(age/o.T,0,1),d=o.dist*(1-Math.pow(1-u,3)),inc=d-(o.done||0);o.done=d;e.x+=o.dx*inc;e.y+=o.dy*inc*.82};
const kHit=(e,fx,fy,dist,dl)=>{const a=Math.atan2(e.y-fy,e.x-fx);add({k:'kPush',e,x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a),dist,T:.18,dur:.2,delay:dl||0,t:3})};
R.kLater=(c,o)=>{if(!o.done){o.done=1;try{o.fn()}catch(_){}}};
// 두 점 사이 번개: 세로 번개 그림을 두 점 길이로 늘려 돌려 꽂음
const kArc=(x1,y1,x2,y2,col,dl,dur)=>{const d=Math.hypot(x2-x1,y2-y1);if(d<4)return;kS(Math.random()<.5?'spark_05':'spark_06',col,(x1+x2)/2,(y1+y2)/2,d*1.08,dl,dur,{ang:Math.atan2(y2-y1,x2-x1)+Math.PI/2,sx:Math.min(1,150/d),core:.5,fout:dur*.5})};
