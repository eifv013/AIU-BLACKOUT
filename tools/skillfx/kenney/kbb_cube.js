// ===== 블랙박스 데이터 큐브(6차, 요원 일러스트 그대로): 작은 검은 블록 3×3×3이 맞물린 큐브, 블록 틈새로 청록 빛, 청록 화소 조각과 띠 =====
// o.A 조립 시간, o.H 벌어져 있는 시간, o.EX 벌어지는 정도, o.h 띄운 높이
R.kCube=(c,o,q,age)=>{const f=(o.fin?clamp(age/o.fin,0,1):1)*clamp((o.dur-age)/(o.fout||.2),0,1);if(f<=.01)return;
  const as=clamp(age/o.A,0,1),aE=1-Math.pow(1-as,3),tO=age-o.A;let ex=0;if(tO>0)ex=o.EX*clamp(tO/.25,0,1)*(1-clamp((tO-o.H)/.08,0,1));
  const snap=tO>o.H?clamp(1-(tO-o.H)/.25,0,1):0,yaw=(o.yaw0||.6)+age*.9+(tO>0?Math.min(tO,o.H)*3.2:0),ph=.6,S=o.s*(1+snap*.08),b=S/3,gap=b*(.07+ex);
  const cx=o.x,cy=o.y-o.h-Math.sin(age*3)*3,cw=Math.cos(yaw),sw=Math.sin(yaw),cp=Math.cos(ph),sp=Math.sin(ph);
  const P=(x,y,z)=>{const x1=x*cw-z*sw,z1=x*sw+z*cw;return [cx+x1,cy-(y*cp-z1*sp),y*sp+z1*cp]};
  const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],vis=N.map(n=>P(n[0],n[1],n[2])[2]-P(0,0,0)[2]>0.02),LT=[.5,.8,.35];
  const gl=kTint('circle_05','#3fe0d0');if(gl){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f*clamp(.35+ex*1.6+snap*.9,0,1);const R=S*(1.5+ex*2+snap);c.drawImage(gl,cx-R,cy-R,R*2,R*2);c.restore()}
  const cubes=[];let id=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const r=((o.seed+id*7919)%1000)/1000,r2=((o.seed+id*104729)%1000)/1000;id++;
    const fly=(1-aE)*S*2.6,da=r*TAU,ox=Math.cos(da)*fly,oz=Math.sin(da)*fly,oy=(r2-.3)*fly,p=(b+gap);cubes.push({x:i*p+ox,y:j*p+oy,z:k*p+oz,r,r2,dep:P(i*p+ox,j*p+oy,k*p+oz)[2]})}
  cubes.sort((a,b)=>a.dep-b.dep);const h=b/2;
  const face=(u,n,hh)=>{const ax=n[0]?[[0,1,0],[0,0,1]]:n[1]?[[1,0,0],[0,0,1]]:[[1,0,0],[0,1,0]],q=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,t])=>P(u.x+n[0]*h+ax[0][0]*s*hh+ax[1][0]*t*hh,u.y+n[1]*h+ax[0][1]*s*hh+ax[1][1]*t*hh,u.z+n[2]*h+ax[0][2]*s*hh+ax[1][2]*t*hh));c.beginPath();c.moveTo(q[0][0],q[0][1]);for(let m=1;m<4;m++)c.lineTo(q[m][0],q[m][1]);c.closePath();c.fill()};
  // 1) 틈새 빛: 블록보다 조금 크게 청록으로 먼저 깔면, 검은 블록 사이 틈으로 빛이 보임
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f*clamp(.55+as*.3+snap*.4,0,1);c.fillStyle='#2fd8c8';for(const u of cubes)N.forEach((n,m)=>{if(vis[m])face(u,n,h+gap*.55+1.2)});c.restore();
  // 2) 검은 블록(빛 방향으로 면마다 명암), 일부 면에 청록 회로 점
  c.save();c.globalAlpha=f;for(const u of cubes){N.forEach((n,m)=>{if(!vis[m])return;const sh=.35+.65*Math.max(0,n[0]*LT[0]+n[1]*LT[1]+n[2]*LT[2]);c.fillStyle=`rgb(${10+20*sh|0},${16+26*sh|0},${20+30*sh|0})`;face(u,n,h)});
    if(u.r>.45){c.save();c.globalCompositeOperation='lighter';c.fillStyle='#5ff2e2';c.globalAlpha=f*(.55+.45*Math.sin(age*9+u.r*20))*(.6+snap);N.forEach((n,m)=>{if(vis[m]&&(m+((u.r2*6)|0))%3===0)face(u,n,h*.28)});c.restore()}}c.restore();c.globalAlpha=1};
// 청록 화소 조각(작은 네모): 한 묶음에 여러 개. 끝점이 있으면 그쪽으로 빨려 감, 없으면 속도대로 흩어짐
R.kPix=(c,o,q,age)=>{c.save();c.globalCompositeOperation='lighter';for(const s of o.ps){const a=age-s.d;if(a<0||a>s.T)continue;const u=a/s.T;let x,y;if(s.x2!==undefined){const e=Math.pow(u,o.pow||1.8);x=s.x+(s.x2-s.x)*e;y=s.y+(s.y2-s.y)*e}else{const mv=(1-Math.exp(-3*a))/3;x=s.x+s.vx*mv;y=s.y+s.vy*mv+40*a*a}
  const al=Math.min(1,a/.05)*(s.x2!==undefined?1:1-u*u),z=s.z*(s.x2!==undefined?1-u*.5:1);c.fillStyle=s.col||o.col;c.globalAlpha=al*.9;c.fillRect(x-z/2,y-z/2,z,z);c.globalAlpha=al*.3;c.fillRect(x-z,y-z,z*2,z*2)}c.restore();c.globalAlpha=1};
const kPixTo=(pts,tx,ty,dl,T,col)=>add({k:'kPix',x:tx,y:ty,col,ps:pts.map(p0=>({x:p0[0],y:p0[1],x2:tx+rnd(-4,4),y2:ty+rnd(-4,4),d:dl+rnd(0,.12),T:T*rnd(.8,1.1),z:rnd(3,7),col:Math.random()<.25?'#e6fffb':col})),dur:dl+T+.3,t:3});
const kPixOut=(x,y,n,v,dl,col)=>add({k:'kPix',x,y,col,ps:Array.from({length:n},()=>{const a=rnd(0,TAU),s=v*rnd(.4,1.1);return {x:x+rnd(-6,6),y:y+rnd(-6,6),vx:Math.cos(a)*s,vy:Math.sin(a)*s*.82,d:dl+rnd(0,.05),T:rnd(.4,.75),z:rnd(3,8),col:Math.random()<.3?'#e6fffb':col}}),dur:dl+1,t:3});
