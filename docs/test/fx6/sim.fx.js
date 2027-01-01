/* 실제로 계산해 구운 불, 연기, 물 장면(docs/test/fx/s27, 만드는 곳 tools/skillfx/sim)을 이어서 그림.
   장면 사이를 섞어 그려 끊기지 않음. 시트에서 바로 잘라 그리면 느려서 장면마다 떼어 둠 */
(()=>{
  // n 장수, w h 한 장 크기, ay 바닥 중심 높이 비율, dw 계산 공간 너비(화면 배율 기준)
  const M=/*META*/{"hell": {"n": 51, "w": 240, "h": 336, "ay": 0.8839}, "boom": {"n": 42, "w": 246, "h": 257, "ay": 0.837}, "meteor": {"n": 24, "w": 140, "h": 220, "ay": 0.7841}, "cloud": {"n": 32, "w": 260, "h": 120, "ay": 0.5}, "beam": {"n": 24, "w": 280, "h": 80, "ay": 0.5}, "melt": {"n": 36, "w": 115, "h": 134, "ay": 0.8571}, "geyser": {"n": 36, "w": 166, "h": 187, "ay": 0.8194}, "maw": {"n": 46, "w": 237, "h": 183, "ay": 0.8971}, "wisp": {"n": 24, "w": 176, "h": 52, "ay": 0.5}, "neutron": {"n": 47, "w": 280, "h": 172, "ay": 0.7344}}/*END*/,S={};
  const load=k=>{if(S[k])return S[k];const m=M[k],o=S[k]={...m,f:[],ok:0},im=new Image();im.onload=()=>{let i=0;const cut=()=>{const e=Math.min(m.n,i+3);for(;i<e;i++){const v=document.createElement('canvas');v.width=m.w;v.height=m.h;v.getContext('2d').drawImage(im,i%8*m.w,(i>>3)*m.h,m.w,m.h,0,0,m.w,m.h);o.f.push(v)}if(i<m.n)setTimeout(cut,16);else o.ok=1};(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(cut)};im.src='fx/s27/'+k+'.webp';return o};
  const pic=(c,s,t,o)=>{const m=S[s];if(!m||!m.ok)return;let f=(o.f0||0)+t*(o.fps||18),n=m.n;
    if(o.loop){const L=n-6;f%=L;const i=Math.floor(f),u=f-i,A=c.globalAlpha;// 되풀이 이음매 6장은 앞 장면과 겹쳐 녹임
      const one=(j,a)=>{if(a<.01)return;if(j<6){c.globalAlpha=A*a;c.drawImage(m.f[j],0,0,1,1);const z=1-j/6;c.globalAlpha=A*a*z;c.drawImage(m.f[L+j],0,0,1,1)}else{c.globalAlpha=A*a;c.drawImage(m.f[j],0,0,1,1)}};one(i,1);one((i+1)%L,u);c.globalAlpha=A;return}
    if(f>=n-1)return;const i=Math.floor(f),u=f-i,A=c.globalAlpha;c.drawImage(m.f[i],0,0,1,1);if(u>.02&&!o.nb){c.globalAlpha=A*u;c.drawImage(m.f[i+1],0,0,1,1);c.globalAlpha=A}};
  const sat=v=>clamp(v,0,1);
  // 바닥에 선 것(폭발, 기둥)
  R.gx_sim=(c,o,q,t)=>{const m=S[o.s];if(!m)return;const W=o.w,H=W*m.h/m.w*(o.sy||1),a=(o.a??1)*(o.fin?sat(t/o.fin):1)*(o.fout?sat((o.dur-t)/o.fout):1);if(a<=.01)return;
    c.translate(o.x+(o.vx||0)*t,o.y+(o.vy||0)*t);if(o.ang)c.rotate(o.ang);if(o.flip)c.scale(-1,1);if(o.blend)c.globalCompositeOperation=o.blend;c.globalAlpha=a;c.translate(-W/2,-H*m.ay);c.scale(W,H);pic(c,o.s,t,o)};
  const sim=(s,x,y,w,d=0,o={})=>{const m=S[s]||load(s);add({k:'gx_sim',s,x,y,w,r:w,delay:d,dur:o.loop?1:(m.n-1-(o.f0||0))/(o.fps||18),t:3,fout:.4,...o})};
  // 부드러운 빛(바닥이 물드는 빛). 한 번만 만들어 둠
  const G={},glow=col=>{if(G[col])return G[col];const v=document.createElement('canvas');v.width=v.height=128;const g=v.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,col);r.addColorStop(.35,col+'77');r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(0,0,128,128);return G[col]=v};
  R.gx_glow=(c,o,q,t)=>{const a=o.a*sat(t/o.fin)*sat((o.dur-t)/o.fout)*(o.fl?.82+.18*Math.sin(t*31+o.x)*Math.sin(t*17):1);if(a<.01)return;c.globalCompositeOperation='lighter';c.globalAlpha=a;c.drawImage(glow(o.col),o.x-o.w/2,o.y-o.w*o.sy/2,o.w,o.w*o.sy)};
  const lit=(x,y,w,col,d,dur,a=.5,o={})=>add({k:'gx_glow',x,y,w,r:w,col,delay:d,dur,a,sy:.5,fin:.12,fout:dur*.6,t:3,...o});
  // 불티: 포물선으로 튀며 식음
  R.gx_emb=(c,o,q,t)=>{c.globalCompositeOperation='lighter';const g=glow(o.col);for(const b of o.b){const v=t-b.d;if(v<0||v>b.l)continue;const u=v/b.l,k=(1-Math.exp(-b.k*v))/b.k,x=o.x+b.x+b.vx*k+6*Math.sin(v*7+b.p),y=o.y+b.y+b.vy*k+b.g*v*v*.5,a=sat(v*14)*(1-u)**.7*(.7+.3*Math.sin(v*40+b.p)),s=b.s*(1-.5*u),X=b.vx*Math.exp(-b.k*v),Y=b.vy*Math.exp(-b.k*v)+b.g*v,L=Math.min(3.2,1+Math.hypot(X,Y)/170);c.save();c.translate(x,y);c.rotate(Math.atan2(Y,X));c.globalAlpha=a;c.drawImage(g,-s*L,-s,2*s*L,2*s);c.globalAlpha=a*.9;c.drawImage(glow('#fff0c8'),-s*.42*L,-s*.42,s*.84*L,s*.84);c.restore()}};
  const embers=(x,y,n,col,d,o={})=>{const p=o.p||300,b=Array.from({length:n},()=>{const a=rnd(0,TAU),v=rnd(.25,1)*p;return{x:rnd(-1,1)*(o.w||20),y:rnd(-1,1)*(o.w||20)*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.45-rnd(.3,1)*(o.up??p*.8),g:o.g??420,k:o.k??1.6,d:rnd(0,o.sp||.08),l:rnd(.5,1)*(o.l||1.1),s:rnd(2,4.6)*(o.s||1),p:rnd(0,9)}});add({k:'gx_emb',x,y,r:400,b,col,delay:d,dur:(o.l||1.1)+(o.sp||.08),t:3})};
  // 방향을 가진 줄기(광선, 넋). x,y 에서 x2,y2 로
  R.gx_str=(c,o,q,t)=>{const m=S[o.s];if(!m)return;const e=o.follow?o.follow(t,q):o,x=e.x,y=e.y,dx=e.x2-x,dy=e.y2-y,L=Math.hypot(dx,dy);if(L<4)return;const a=(o.a??1)*sat(t/(o.fin||.06))*sat((o.dur-t)/(o.fout||.2));if(a<.01)return;c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.globalAlpha=a;const h=o.h*(e.k??1);c.scale(1,o.flip?-1:1);c.translate(0,-h/2);c.scale(L,h);pic(c,o.s,t,o)};
  const push=(e,x,y,k)=>{const dx=e.x-x,dy=e.y-y,L=Math.hypot(dx,dy)||1,f=k*(e.type==='boss'?.1:e.elite?.5:1);e.x+=dx/L*f;e.y+=dy/L*f};
  // 단계마다 누적 피해 한도(겹쳐 맞아도 넘지 않음)
  const payer=(pow)=>{const m=new Map();return(e,cap,col)=>{const v=m.get(e)||0;if(v<cap){m.set(e,cap);damage(e,(cap-v)*pow,col)}}};
  FD.__sim={load,sim,lit,embers,push,payer,sat,S,M};
})();
