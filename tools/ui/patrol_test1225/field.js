/* 순찰 현장(2026-12-25). 본부 뒤의 작은 창 안에서 deep.js 안쪽으로 실행됨. 실제 전투 엔진을 그대로 쓰되 정예, 상자, 소리는 없음.
   그리기와 계산은 본부가 부를 때(__pump)만 돌아가므로 본부를 벗어나면 완전히 멈춤 */
(async()=>{try{
view='patrol';el.hidden=true;hud.hidden=true;document.body.classList.remove('dpOn');sound=function(){};bgmTick=function(){};
drawCreatureBody=__o.dcb;fieldMotion121.creature=__o.mo;drawFinalSource=__o.fs;cameraTarget=()=>window.__zf||.95;
const IC=['credits','cores','parts','alloy','tacticalData','residualCore'].map(k=>Object.assign(new Image(),{src:A(k+'.webp')})),LT=[];let kn=0;
const xk=opgXKill;opgXKill=function(e){kn++;if(LT.length<26)LT.push({x:e.x,y:e.y,a:Math.random()*6.28,r:14+Math.random()*20,k:[0,0,0,2,0,0,3,0,1,0,2,0,4,0,0,5][kn%16],t:performance.now(),w:.7+Math.random()*.8});return xk(e)};
/* 처치하면 재화가 튀어나와 바닥에 떨어졌다가 요원에게 모임 */
/* 순찰에서는 체력이 줄지 않으므로 발밑 체력 막대를 그리지 않음 */const fR=ctx.fillRect;ctx.fillRect=function(x,y,w,h){if(h===4&&p&&y===p.y+20)return;return fR.call(this,x,y,w,h)};
const dr=draw;draw=function(){dr.apply(this,arguments);if(!p||!LT.length)return;const c=ctx,z=cameraZoom,n=performance.now();for(let i=LT.length-1;i>=0;i--){const o=LT[i],t=(n-o.t)/1000,u=Math.min(1,t/.42),gx=o.x+Math.cos(o.a)*o.r,gy=o.y+Math.sin(o.a)*o.r*.6;let x=o.x+(gx-o.x)*u,y=o.y+(gy-o.y)*u-Math.sin(u*Math.PI)*34,s=o.k?24:22;
  if(t>.42+o.w){const v=Math.min(1,(t-.42-o.w)/.34),q=v*v;x=gx+(p.x-gx)*q;y=gy+(p.y-22-gy)*q;s*=1-q*.45;if(v>=1){LT.splice(i,1);continue}}
  const X=(x-p.x)*z+W/2,Y=(y-p.y)*z+H/2;s*=z*1.05;if(t<.42+o.w){c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(X,(gy-p.y)*z+H/2+s*.36,s*.42,s*.16,0,0,7);c.fill()}if(IC[o.k].naturalWidth)c.drawImage(IC[o.k],X-s/2,Y-s/2,s,s)}};
let wa=0,ph=0,seq=0,ok=false;
/* 요원과 구역을 바꿔 다시 시작 */
async function go(i,st){const q=++seq;ok=false;window.__ready=0;SQ=[];await deploy([i],st);if(q!==seq)return;SQ=[];formation([i]);arm(4);PV=true;TK={};battle({title:'',need:1e9,gap:.34,cap:15,hpK:.42*(STAGES[6].scale||1)/(STAGES[st].scale||1),spd:1.05,con:0});p.runGoal=0;hud.hidden=true;mode='play';last=performance.now();LT.length=0;ph=p.maxHp;ok=true;setTimeout(()=>{if(q===seq)window.__ready=1},260)}
setInterval(()=>{if(!ok||!p)return;p.hp=p.maxHp;hud.hidden=true;if(mode!=='play'){hide?.();mode='play';last=performance.now()}gems.length=0;p.level=1;p.xp=0;chests.length=0;if(p.drops)p.drops.length=0;p.breakables=[];p.nextBreakable=p.nextFieldDrop=p.nextEliteChest=1e12;for(let i=enemies.length-1;i>=0;i--)if(enemies[i].elite||enemies[i].type==='elite')enemies.splice(i,1);
 /* 가까운 몬스터 쪽으로 걷다가 붙으면 비켜 섬 */let b=null,d=1e9;for(const e of enemies){if(e.hp<=0)continue;const q=Math.hypot(e.x-p.x,e.y-p.y);if(q<d){d=q;b=e}}wa+=.05;let x=Math.cos(wa*.33),y=Math.sin(wa*.33)*.6;if(b){const s=d>120?1:d<62?-1:0;x=x*.5+(b.x-p.x)/d*s;y=y*.5+(b.y-p.y)/d*s}const n=Math.hypot(x,y)||1;touch={id:-1,x:0,y:0,dx:x/n*24,dy:y/n*24}},110);
window.__field={go,get s(){return{mode,n:enemies?.length,kills,x:p?.x,ok}}};window.__cv=canvas;window.__up=1}catch(e){console.warn('patrol field',e);window.__err=String(e)}})()
