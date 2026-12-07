// ===== 6차 1단계: 요원 14종 실제 피해 연결(게임의 damage 그대로: 피해 숫자, 흰 번쩍, 치명타가 기본 13종과 똑같이 뜸) =====
// kPush가 시작할 때 o.dmg가 있으면 damage(e, 피해, 색)를 부름. 피해량은 기본 무기와 같은 범위(Lv별 power 배수)
{const _push=R.kPush;R.kPush=(c,o,q,age)=>{if(!o.hit&&o.dmg&&o.e&&o.e.hp>0){o.hit=1;try{damage(o.e,o.dmg*(p.damage||1),o.col||'#ffffff')}catch(_){}}_push(c,o,q,age)}}
const SGP=lv=>[1,1.25,1.55,1.9][lv-1];
const kHitD=(e,fx,fy,dist,dl,dmg,col)=>{const a=Math.atan2(e.y-fy,e.x-fx);add({k:'kPush',e,x:e.x,y:e.y,dx:Math.cos(a),dy:Math.sin(a),dist,T:.18,dur:.2,delay:dl||0,dmg,col,t:3})};
const kAreaHit=(x,y,r,dl,dmg,col,push,filt)=>add({k:'kLater',dur:.05,delay:dl,fn:()=>enemies.filter(e=>e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+(e.r||0)&&(!filt||filt(e))).forEach(e=>kHitD(e,x,y,push||0,0,dmg,col)),t:3});
{const W=(id,hits)=>{const f=KG[id];KG[id]=lv=>{f(lv);try{hits(lv,SG_K[lv-1],SGP(lv))}catch(_){}}};
 W('vesper',(lv,K,P)=>{const ts=sgNear(340,lv>=4?2:1);ts.forEach((t,i)=>{const d=i*.3;kHitD(t,p.x,p.y,10,d+.09,60*P,'#c9a6ff');const R=(95+8*lv)*K;for(let k=0;k<4;k++)kAreaHit(t.x,t.y,R*.85,d+.4+k*.45,12*P,'#b48cff',0)})});
 W('requiem',(lv,K,P)=>{const ts=sgNear(420,[2,3,4,5][lv-1]);const F=.25+.12*ts.length,a=ts[0]?Math.atan2(ts[0].y-p.y,ts[0].x-p.x):0;ts.forEach((e,i)=>kHitD(e,e.x-Math.cos(a),e.y-Math.sin(a),18,F+.12+i*.03,110*P,'#ff7a9a'))});
 W('judge',(lv,K,P)=>{const ts=sgTop(360,[1,1,2,3][lv-1]),sh=[3,4,4,5][lv-1];ts.forEach((e,i)=>{const d=i*.55;for(let k=0;k<sh;k++)kHitD(e,p.x,p.y,4,d+.31+k*.08,22*P,'#ffe2a0');kAreaHit(e.x,e.y,60*K,d+.31+sh*.08,40*P,'#ffcf6a',16)})});
 W('ironside',(lv,K,P)=>{const t=sgAim(),a=t.a;kAreaHit(p.x,p.y,210*K,.46,55*P,'#e6f0ff',0,e=>Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-a)>.45)});
 W('aegis',(lv,K,P)=>{const R=[120,135,150,170][lv-1]*K;kAreaHit(p.x,p.y,R*1.05,.1,30*P,'#d8ecff',34)});
 W('blackbox',(lv,K,P)=>{const ts=sgNear(320,lv>=4?2:1);(ts.length?ts:[sgAim()]).forEach((t,i)=>{const C=i*.3+.45+.7;for(let k=0;k<3;k++)kAreaHit(t.x,t.y,170*K,i*.3+.6+k*.2,10*P,'#5ff2e2',0);kAreaHit(t.x,t.y-70,130*K,C,80*P,'#7ff8ec',0)})});
 W('ghost',(lv,K,P)=>{const t=sgAim();kAreaHit(t.x,t.y,60*K,.45+(lv>=3?.2:0),90*P,'#e6f6ff',0)});
 W('reaper',(lv,K,P)=>{const t=sgAim(),R=170*K;kAreaHit(p.x,p.y,R*1.1,.12,45*P,'#7cf0c2',20,e=>Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-t.a)>-.2)});
 W('oracle',(lv,K,P)=>{const pts=[uTarget(380)];if(lv>=4){const e=sgNear(380,6).pop();if(e)pts.push({x:e.x,y:e.y})}pts.forEach((t,i)=>kAreaHit(t.x,t.y,120*K,i*.22+.42,70*P,'#8ff0e6',14))});
 W('eclipse',(lv,K,P)=>{const t=uTarget(320);kAreaHit(t.x,t.y,40*K,.2,8*P,'#ffcf6a',0);kAreaHit(t.x,t.y,120*K,.85,85*P,'#ffd790',26)});
 W('bolt',(lv,K,P)=>{const t=sgAim();kAreaHit(t.x,t.y,40*K,.41,70*P,'#cfe6ff',0)});
 W('phantom',(lv,K,P)=>{const t=sgAim();kAreaHit(t.x,t.y,90*K,.48,(lv>=4?75:60)*P,'#ffd6f5',0)});
 W('titan',(lv,K,P)=>{const t=sgAim(),x=p.x+Math.cos(t.a)*70,y=p.y+Math.sin(t.a)*56;kAreaHit(x,y,140*K,.36,95*P,'#ffe0b0',34)});
 W('exorcist',(lv,K,P)=>{const R=150*K;enemies.filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<R*1.1).forEach(e=>kHitD(e,p.x,p.y,22,.3+Math.hypot(e.x-p.x,e.y-p.y)/R*.35,40*P,'#fff2cc'))});}
// 볼트, 고스트, 팬텀, 블랙박스, 아이언사이드의 기존 kHit(밀림만)는 피해가 위 kAreaHit로 따로 들어가므로 그대로 둠
