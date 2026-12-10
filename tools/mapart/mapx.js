/* AIU_MAPX BEGIN v1 — 그린 맵(스테이지마다 맵 한 장)과 새 장식, 부수는 물건, 돌발 임무 그림. tools/mapart/apply_map_scenes.py 가 넣는다 */
const AIU_MAPX=(()=>{
  const D=/*MAPX_DATA*/null, BASE='map/', T=900, CH=260;
  const IM={};
  function im(key,url){let i=IM[key];if(!i){i=IM[key]=new Image();i.addEventListener('error',()=>{i.mxBad=1});i.src=BASE+url;const ok=()=>{i.mxOk=1};(i.decode?i.decode():Promise.resolve()).then(ok,()=>{i.addEventListener('load',ok);if(i.complete&&i.naturalWidth)ok()})}return i}
  const two=n=>String(n).padStart(2,'0');
  const MA={};for(const m of D.mission)MA[m.id]=m;
  const mis=()=>im('mis','mission.webp');
  const sheetP=si=>im('p'+si,'p'+two(si)+'.webp?v=4')  /* 소품 묶음을 바꾸면 v 숫자를 올린다(기기에 남은 예전 그림과 새 좌표가 어긋나지 않게) */
  , sheetX=si=>im('x'+si,'x'+two(si)+'.webp'), sheetM=si=>im('m'+si,'m/s'+two(si)+'.webp'), sheetG=si=>im('g'+si,'g/s'+two(si)+'.webp');
  // 이 스테이지에 그린 맵이 있고 그림이 다 불러와졌을 때만 켠다. 아니면 예전 바닥 그대로
  function on(si){if(window.AIU_MAPX_OFF||!D.scene[si])return false;const a=sheetM(si),b=sheetP(si),c=sheetX(si),d=sheetG(si);return !!(a.mxOk&&b.mxOk&&c.mxOk&&d.mxOk&&a.naturalWidth&&b.naturalWidth&&c.naturalWidth&&d.naturalWidth)}
  const HS=sceneryHash;
  function dens(si,x,y){const c=430,gx=Math.floor(x/c),gy=Math.floor(y/c),fx=x/c-gx,fy=y/c-gy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),s=si*91+5,A=HS(gx,gy,s),B=HS(gx+1,gy,s),C=HS(gx,gy+1,s),E=HS(gx+1,gy+1,s);return A+(B-A)*u+(C-A)*v+(A-B-C+E)*u*v}
  let kSi=-1,K=null;
  function kinds(si){if(kSi!==si){kSi=si;const P=D.props[si]||[],X=D.extra[si]||[];K={all:P,brk:P.filter(q=>q.kind==='b'),soft:X.filter(q=>q.kind==='f'&&!q.hard),small:X.filter(q=>q.kind==='s')}}return K}
  // 장식 자리: 그림을 보고 손으로 잡은 자리(0~1)를 타일마다 거울처럼 뒤집어 놓는다. 첫 타일 밖에서는 일부를 빼거나 같은 종류로 바꾼다
  function props(si,l,t,r,b,pad){const out=[],P=D.props[si]||[],A=D.scene[si]||[],L=l-pad,Tp=t-pad,R=r+pad,B=b+pad,h=T/2;
    for(let tj=Math.floor((Tp+h)/T);tj<=Math.floor((B+h)/T);tj++)for(let ti=Math.floor((L+h)/T);ti<=Math.floor((R+h)/T);ti++){const fx=ti&1,fy=tj&1;
      for(let k=0;k<A.length;k++){const a=A[k];let m=P.find(q=>q.id===a[0]);if(!m)continue;
        if(ti||tj){const g=HS(ti*7+k,tj*5+k,si+77);if(g<.24)continue;if(g<.55){const S=P.filter(q=>q.kind===m.kind);m=S[Math.floor(HS(ti+k,tj-k,si+78)*S.length)]}}
        if(m.kind==='V'){const S=P.filter(q=>q.kind==='V');m=S[Math.floor(HS(ti*3+k,tj*7-k,si+91)*S.length)%S.length]}  // 차량 자리는 차량 종류 중에서 무작위
        const x=(ti+(fx?1-a[1]:a[1]))*T-h,y=(tj+(fy?1-a[2]:a[2]))*T-h;if(x<L||x>R||y<Tp||y>B||x*x+y*y<120*120)continue;
        out.push({x,y,m,flip:!!fx,c:ti*131+k,r:tj*137+k})}}
    return out}
  function blocked(x,y,pad=22){if(!on(stageIndex))return false;for(const d of props(stageIndex,x,y,x,y,170))if(Math.abs(x-d.x)<d.m.bw/4+pad&&y>d.y-d.m.bh/2-pad&&y<d.y+pad)return true;return false}
  // 바닥 조각: 맵 그림 + 고운 바닥 결 + 바닥 흔적 + 장식 그늘 + 작은 잔해. 움직이지 않으므로 한 번만 그려 두고 다시 쓴다
  let chunks=new Map(),cKey='';
  function spr(c,sheet,m,x,y,sc,alpha,flip){c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.globalAlpha*=alpha;c.drawImage(sheet,m.x,m.y,m.w,m.h,-m.ax/2*sc,-m.ay/2*sc,m.w/2*sc,m.h/2*sc);c.restore()}
  function bake(si,cx,cy,CP){const c=document.createElement('canvas');c.width=c.height=CP;const q=c.getContext('2d',{alpha:false}),k=CP/CH,SP=T*k,L=cx*CH,Tp=cy*CH,h=T/2,sc=sheetM(si),g=sheetG(si),sh=sheetX(si),Kk=kinds(si);
    q.imageSmoothingQuality='high';
    for(let tj=Math.floor((Tp+h)/T);tj<=Math.floor((Tp+CH+h)/T);tj++)for(let ti=Math.floor((L+h)/T);ti<=Math.floor((L+CH+h)/T);ti++){q.save();q.translate((ti*T-h-L)*k,(tj*T-h-Tp)*k);if(ti&1){q.translate(SP,0);q.scale(-1,1)}if(tj&1){q.translate(0,SP);q.scale(1,-1)}q.drawImage(sc,0,0,SP+.6,SP+.6);q.restore()}
    const gs=g.naturalWidth/2,ox=(((cx%2)+2)%2)*gs,oy=(((cy%2)+2)%2)*gs;q.globalAlpha=.22;q.drawImage(g,ox,oy,gs,gs,0,0,CP,CP);q.globalAlpha=1;
    q.setTransform(k,0,0,k,-L*k,-Tp*k);
    const M=props(si,L,Tp,L+CH,Tp+CH,220);
    if(Kk.soft.length){for(const e of M){const s=si*53+7,m=Kk.soft[Math.floor(HS(e.c,e.r,s)*Kk.soft.length)],z=e.m.bw*.62/m.w*2;q.save();q.translate(e.x,e.y-3);q.scale(HS(e.c,e.r,s+1)>.5?-z:z,z*.52);q.globalAlpha=.9;q.drawImage(sh,m.x,m.y,m.w,m.h,-m.w/4,-m.h/4,m.w/2,m.h/2);q.restore()}
      for(let row=Math.floor((Tp-140)/128);row<=Math.floor((Tp+CH+140)/128);row++)for(let col=Math.floor((L-140)/128);col<=Math.floor((L+CH+140)/128);col++){const s=si*29+3,x=(col+HS(col,row,s+1))*128,y=(row+HS(col,row,s+2))*128;if(HS(col,row,s)>.05+.2*dens(si,x,y))continue;const m=Kk.soft[Math.floor(HS(col,row,s+3)*Kk.soft.length)],z=.75+.55*HS(col,row,s+5);q.save();q.translate(x,y);q.scale(HS(col,row,s+4)>.5?-z:z,z);q.globalAlpha=.85;q.drawImage(sh,m.x,m.y,m.w,m.h,-m.w/4,-m.h/4,m.w/2,m.h/2);q.restore()}}
    for(const e of M)fieldShadow(q,e.x+2,e.y-2,e.m.bw*.33,e.m.bw*.12,.85);
    const S=Kk.small;if(S.length){const put=(x,y,m,fl)=>{fieldShadow(q,x,y-1,m.bw*.3,m.bw*.11,.5);spr(q,sh,m,x,y,1,.9,fl)};
      for(const e of M){const s=si*61+19,n=2+Math.floor(HS(e.c,e.r,s)*2.4);for(let i=0;i<n;i++){const side=HS(e.c,e.r,s+i*5+1)>.5?1:-1;put(e.x+side*(e.m.bw/4+6+HS(e.c,e.r,s+i*5+2)*22),e.y+2+HS(e.c,e.r,s+i*5+3)*16-(i==2?14:0),S[Math.floor(HS(e.c,e.r,s+i*5+4)*S.length)],side<0)}}
      for(let row=Math.floor((Tp-60)/84);row<=Math.floor((Tp+CH+60)/84);row++)for(let col=Math.floor((L-60)/84);col<=Math.floor((L+CH+60)/84);col++){const s=si*43+17,x=(col+HS(col,row,s+1))*84,y=(row+HS(col,row,s+2))*84;if(HS(col,row,s)>.012+Math.max(0,dens(si,x,y)-.6)*.25)continue;let hit=false;for(const e of M)if(Math.abs(e.x-x)<e.m.bw/4+8&&y>e.y-e.m.bh/2&&y<e.y+6){hit=true;break}if(!hit)put(x,y,S[Math.floor(HS(col,row,s+3)*S.length)],HS(col,row,s+4)>.5)}}
    return c}
  function loading(si){if(window.AIU_MAPX_OFF||!D.scene[si]||on(si))return false;return ![sheetM(si),sheetP(si),sheetX(si),sheetG(si)].some(i=>i.mxBad)}
  function ground(){const si=stageIndex;if(!D.scene[si]||window.AIU_MAPX_OFF)return false;if(!on(si)){if(!loading(si))return false;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0b0a12';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();return true}
    const tr=ctx.getTransform(),zs=Math.hypot(tr.a,tr.b)||1,vw=W/cameraZoom,vh=H/cameraZoom,left=p.x-vw*.5,top=p.y-vh*.5,right=left+vw,bottom=top+vh;
    // 조각 해상도는 처음 확대 배율에 맞추고, 배율이 크게 달라지면 다시 굽는다
    let bs=ground.bs||0;if(cKey.split('|')[0]!==String(si)||!bs||zs/bs>1.5||zs/bs<.55){bs=Math.min(2.6,Math.max(1,zs));ground.bs=bs;chunks.clear();cKey=si+'|'+bs}
    const CP=Math.round(CH*bs),x0=Math.floor(left/CH),x1=Math.floor(right/CH),y0=Math.floor(top/CH),y1=Math.floor(bottom/CH);let made=0;
    ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#0b0d14';
    for(let cy=y0-1;cy<=y1+1;cy++)for(let cx=x0-1;cx<=x1+1;cx++){const vis=cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1,k=cx+','+cy;let c=chunks.get(k);
      if(c){chunks.delete(k);chunks.set(k,c)}else if(made<(vis?2:1)){made++;c=bake(si,cx,cy,CP);chunks.set(k,c);if(chunks.size>60)chunks.delete(chunks.keys().next().value)}
      if(!vis)continue;if(c)ctx.drawImage(c,cx*CH,cy*CH,CH+.5,CH+.5);else ctx.fillRect(cx*CH,cy*CH,CH+.5,CH+.5)}
    ctx.restore();
    try{drawAmbientSurface(sectorScenery[si][2],left,top,right,bottom)}catch(e){}
    for(const d of props(si,left,top,right,bottom,260))fieldDecor.push({x:d.x,y:d.y,size:0,prop:0,flip:d.flip,mx:d.m});
    return true}
  function paintDecor(d){const m=d.mx,front=d.y>p.y&&Math.abs(d.x-p.x)<m.bw*.22&&d.y-p.y<m.bh*.5;spr(ctx,sheetP(stageIndex),m,d.x,d.y,1,front?.43:.8,d.flip)}
  // 줍거나 부수는 물건: 발밑 그늘과 옅은 흰 윤곽(시안에서 정한 세기)
  const rims=new WeakMap();
  function rimOf(sheet){let c=rims.get(sheet);if(c)return c;c=document.createElement('canvas');c.width=sheet.naturalWidth;c.height=sheet.naturalHeight;const g=c.getContext('2d');g.drawImage(sheet,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#f3f6ff';g.fillRect(0,0,c.width,c.height);rims.set(sheet,c);return c}
  let popSh=null;
  function pop(sheet,m,x,cy,size,lift,em){if(!popSh){popSh=document.createElement('canvas');popSh.width=popSh.height=64;const g=popSh.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,31);r.addColorStop(.13,'rgba(5,6,13,.62)');r.addColorStop(.6,'rgba(5,6,13,.38)');r.addColorStop(1,'rgba(5,6,13,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
    const sc=size/(Math.max(m.w,m.h)/2),fy=cy+(m.ay-m.h/2)/2*sc;ctx.drawImage(popSh,x-size*.62,cy-lift+size*.34-size*.62*.36,size*1.24,size*1.24*.36);
    if(visual.quality!=='low'){const rim=rimOf(sheet),o=Math.max(.7,size*.020),a0=ctx.globalAlpha;ctx.globalAlpha=a0*(.18+em*(.06+.04*Math.sin(time*3)));for(const [dx,dy] of [[o,0],[-o,0],[0,o],[0,-o],[o*.7,o*.7],[-o*.7,o*.7],[o*.7,-o*.7],[-o*.7,-o*.7]])spr(ctx,rim,m,x+dx,fy+dy,sc,1,false);ctx.globalAlpha=a0}
    spr(ctx,sheet,m,x,fy,sc,1,false)}
  function glint(sheet,m,x,cy,size,alpha){if(alpha<=.03)return;const sc=size/(Math.max(m.w,m.h)/2),fy=cy+(m.ay-m.h/2)/2*sc;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,alpha);spr(ctx,rimOf(sheet),m,x,fy,sc,1,false);ctx.restore()}
  // 부수는 물건(게임이 o.x,o.y로 옮겨 놓은 자리에서 부른다)
  function breakable(o){if(window.AIU_MAPX_OFF)return false;if(loading(stageIndex))return true;const B=kinds(stageIndex).brk,sh=sheetP(stageIndex);if(!B.length||!sh.naturalWidth)return false;pop(sh,B[(o.kind||0)%B.length],0,-2,39,0,1);return true}
  // 돌발 임무 그림과 출현 연출(2026-12-10): 하늘에서 빛줄기 → 낙하 → 착지. 균열과 전달 지점은 바닥에서 번쩍이며 열린다. 임무가 끝나면 서서히 사라진다
  const _gl={};function glow(x,y,r,col,a){if(a<=.01)return;let c=_gl[col];if(!c){c=_gl[col]=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d'),g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,col+'ff');g.addColorStop(.5,col+'59');g.addColorStop(1,col+'00');q.fillStyle=g;q.fillRect(0,0,96,96)}ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,a);ctx.drawImage(c,x-r,y-r*.62,r*2,r*1.24);ctx.restore()}
  function beam(x,y,col,h,w,a){const g=ctx.createLinearGradient(0,y-h,0,y);g.addColorStop(0,col+'00');g.addColorStop(1,col+'aa');ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(x-w/2,y-h,w,h);ctx.restore()}
  const _zn={};function zone(x,y,r,a,rgb){if(a<=.01)return;let c=_zn[rgb];if(!c){c=_zn[rgb]=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba('+rgb+',.05)');q.addColorStop(.72,'rgba('+rgb+',.09)');q.addColorStop(.93,'rgba('+rgb+',.34)');q.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=q;g.fillRect(0,0,256,256)}ctx.save();ctx.globalAlpha*=Math.min(1,a);ctx.globalCompositeOperation='lighter';ctx.drawImage(c,x-r,y-r*.62,r*2,r*1.24);ctx.restore()}
  const c01=v=>Math.max(0,Math.min(1,v));
  function intro(q){const a=time-(q.born||0);if(a<0)return null;const T=.42,F=.2;if(a<T)return{tele:a/T};if(a<T+F){const t=(a-T)/F;return{dy:280*(1-t*t),sx:.9,sy:1.16,flash:0}}const b=a-T-F;if(!q.landed){q.landed=1;shake=Math.max(shake,1.5);burst(q.x,q.y,'#cdbfe6',10,140)}const k=Math.min(1,b/.24),sq=1-.2*Math.sin(k*Math.PI)*(1-k*.4);return{dy:0,sx:1+(1-sq)*.6,sy:sq,flash:Math.max(0,1-b/.35)}}
  function withIntro(q,I,col,f){if(I.tele!=null){const k=I.tele;glow(q.x,q.y,18+26*k,col,.25+.35*k);beam(q.x,q.y,col,320,4+9*(1-k),.3+.7*k);return}
    if(I.dy>0)beam(q.x,q.y,col,320,5,.8);ctx.save();ctx.translate(q.x,q.y-I.dy);ctx.scale(I.sx,I.sy);ctx.translate(-q.x,-q.y);f();ctx.restore();if(I.flash>0)glow(q.x,q.y,70*(1.3-I.flash*.5),'#ffffff',.4*I.flash)}
  function groundIntro(q,col,f){const a=time-(q.born||0);if(a<0)return;const T=.45;if(a<T){const k=a/T;glow(q.x,q.y,20+44*k,col,(.2+.5*k)*(.75+.25*Math.sin(time*42)));return}const g=Math.min(1,(a-T)/.4),c1=1.70158,c3=c1+1,s=g>=1?1:1+c3*Math.pow(g-1,3)+c1*Math.pow(g-1,2);if(!q.gl){q.gl=1;shake=Math.max(shake,1.5);burst(q.x,q.y,col,14,160)}ctx.save();ctx.translate(q.x,q.y);ctx.scale(s,s);ctx.translate(-q.x,-q.y);ctx.globalAlpha*=Math.min(1,g*2.5);f();ctx.restore();if(g<1)glow(q.x,q.y,60+130*g,'#ffffff',.5*(1-g))}
  function drawMission(list,m,al){const sh=mis();if(!m||!sh.naturalWidth)return;const still=visual.reducedUnlock,A=f=>al<1?function(){ctx.save();ctx.globalAlpha*=al;f();ctx.restore()}:f;
    for(const q of m.pts||[]){
      if(m.type==='seal'){const k=q.ok?1:Math.min(1,(q.t||0)/3.5);list.push({ob:1,depth:-1e9,mxf:A(()=>{groundIntro(q,'#c9a6ff',()=>{if(k<1)spr(ctx,sh,MA.rift_open,q.x,q.y,1-.38*k,1-k*k,false);if(k>0)spr(ctx,sh,MA.rift_sealed,q.x,q.y,1,k,false)});if(time>=(q.born||0))glow(q.x,q.y,70,k<1?'#9a5cff':'#40d8ff',k<1?.2+.06*Math.sin(time*3):.1)})});
        const pj={x:q.x-44,y:q.y-6,born:(q.born||0)+.3,get landed(){return q.l2},set landed(v){q.l2=v}};list.push({ob:1,depth:q.y-8,mxf:A(()=>{const I=intro(pj);if(I)withIntro(pj,I,'#d9b8ff',()=>{spr(ctx,sh,MA.projector_purple,pj.x,pj.y,1,1,false);if(k>0)spr(ctx,sh,MA.projector_cyan,pj.x,pj.y,1,k,false)})})})}
      else if(m.type==='hold'){const k=Math.min(1,(q.t||0)/(m.need||12));list.push({ob:1,depth:-1e9,mxf:A(()=>{if(time>=(q.born||0))glow(q.x,q.y+4,84,k>=1?'#40d8ff':'#ffb040',.16)})});list.push({ob:1,depth:q.y,mxf:A(()=>{const I=intro(q);if(I)withIntro(q,I,'#ffd58a',()=>{spr(ctx,sh,MA.relay_amber,q.x,q.y,1,1,false);if(k>0)spr(ctx,sh,MA.relay_cyan,q.x,q.y,1,k,false)})})})}
      else if(m.type==='collect'){if(q.ok&&!(time-q.gotAt<.35))continue;const id=['specimen_purple','specimen_green','specimen_crimson'][Math.abs(Math.round(q.x*7+q.y*3))%3],g=q.ok?Math.max(0,1-(time-q.gotAt)/.35):1;
        list.push({ob:1,depth:-1e9,mxf:A(()=>{if(!q.ok&&time>=(q.born||0)+.62)glow(q.x,q.y+2,34,id==='specimen_green'?'#70ff60':id==='specimen_crimson'?'#ff4070':'#a060ff',.22)})});
        list.push({ob:1,depth:q.y,mxf:A(()=>{const I=intro(q);if(!I)return;ctx.save();ctx.globalAlpha*=g*g;ctx.translate(0,-(1-g)*22);withIntro(q,I,'#d9b8ff',()=>{const bob=still||I.dy>0?0:-3+Math.sin(time*3+q.x*.04)*3,mm=MA[id],sz=Math.max(mm.w,mm.h)/2*.8;pop(sh,mm,q.x,q.y-2+bob-sz*.34,sz,bob,0);if(!still)glint(sh,mm,q.x,q.y-2+bob-sz*.34,sz,.5*Math.pow(Math.max(0,Math.sin(time*2.2+q.x*.03+q.y*.02)),6))});ctx.restore()})})}
      else if(m.type==='purge'){list.push({ob:1,depth:-1e9,mxf:A(()=>{if(time>=(q.born||0)+.7)zone(q.x,q.y,200,Math.min(1,(time-q.born-.7)/.4)*(.8+.2*Math.sin(time*3)),'255,55,65')})});list.push({ob:1,depth:q.y,mxf:A(()=>{const I=intro(q);if(I)withIntro(q,I,'#ff8a8a',()=>spr(ctx,sh,MA.siren_x,q.x,q.y,1,1,false))})})}
      else if(m.type==='escort'){if(q.dest)list.push({ob:1,depth:-1e9,mxf:A(()=>{groundIntro(q,'#ffcf80',()=>spr(ctx,sh,MA[q.ok?'pad_cyan':'pad_amber'],q.x,q.y,1,1,false));if(time>=(q.born||0))glow(q.x,q.y,70,q.ok?'#40d8ff':'#ffb040',.14+.06*Math.sin(time*4))})});
        else{list.push({ob:1,depth:-1e9,mxf:A(()=>{if(time>=(q.born||0)+.7&&!(m.pts[1]&&m.pts[1].ok))zone(q.x,q.y,130,(m.near?.9:.45)*Math.min(1,(time-q.born-.7)/.4),m.near?'64,216,255':'255,176,64')})});
          list.push({ob:1,depth:q.y,mxf:A(()=>{const I=intro(q);if(!I)return;withIntro(q,I,'#8fe8ff',()=>{const bob=still||I.dy>0?0:-9+Math.sin(time*3)*3,mm=MA.beacon_cyan,sz=Math.max(mm.w,mm.h)/2;pop(sh,mm,q.x,q.y-2+bob-sz*.34,sz,bob,0);if(m.cl>0&&Math.sin(time*14)>0)glow(q.x,q.y-20,44,'#ff4a4a',.5)})})})}}
      else if(m.type==='chain'){list.push({ob:1,depth:-1e9,mxf:A(()=>{groundIntro(q,q.ok?'#7fe8ff':'#ffcf80',()=>spr(ctx,sh,MA[q.ok?'pad_cyan':'pad_amber'],q.x,q.y,.8,1,false));if(time>=(q.born||0)&&!q.ok){const left=c01((q.due-time)/4.4);glow(q.x,q.y,40+50*left,left<.3?'#ff5040':'#ffb040',.16+.1*Math.sin(time*(left<.3?14:5)))}})})}}}
  function actors(list){if(window.AIU_MAPX_OFF||mode!=='play')return;const o=opg();drawMission(list,o.mission,1);const f=o.fade;if(f&&f.m){const a=1-(time-f.t)/.7;if(a>0&&a<=1)drawMission(list,f.m,a);else o.fade=null}}
  // 임무 지점: 요원 둘레에 넓게, 서로 떨어뜨려, 장식과 겹치지 않게. 표본은 잔해 옆에
  function place(m){if(window.AIU_MAPX_OFF||!m.pts||!m.pts.length)return;const si=stageIndex,use=on(si);
    const ring=(n,r0,r1,sep,cx=p.x,cy=p.y)=>{const out=[];for(let t=0;out.length<n&&t<900;t++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),q={x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r};if(t<700&&blocked(q.x,q.y,44))continue;if(out.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>=sep*(t>500?.6:1)))out.push(q)}return out};
    const byWreck=(n,r0,r1,sep)=>{let out=[];if(use){const c=props(si,p.x-r1,p.y-r1,p.x+r1,p.y+r1,0).map(e=>({x:e.x+(Math.random()<.5?-1:1)*(e.m.bw/4+20),y:e.y+8+Math.random()*10})).filter(q=>{const d=Math.hypot(q.x-p.x,q.y-p.y);return d>=r0&&d<=r1&&!blocked(q.x,q.y,10)}).sort(()=>Math.random()-.5);for(const q of c)if(out.length<n&&out.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>=sep))out.push(q)}return out.length<n?out.concat(ring(n-out.length,r0,r1,sep)):out};
    const set=(q,v)=>{if(!v)return;q.x=v.x;q.y=v.y};
    if(m.type==='seal'){const R=ring(m.pts.length,240,420,280);m.pts.forEach((q,i)=>set(q,R[i]))}
    else if(m.type==='hold')set(m.pts[0],ring(1,250,330,0)[0]);
    else if(m.type==='purge')set(m.pts[0],ring(1,140,210,0)[0]);
    else if(m.type==='collect'){const R=byWreck(m.pts.length,180,460,170);m.pts.forEach((q,i)=>set(q,R[i]))}
    else if(m.type==='chain')set(m.pts[0],ring(1,200,250,0)[0]);
    else if(m.type==='escort'){const A=m.pts[0],B=m.pts[1];set(A,ring(1,150,210,0)[0]);let best=null;for(let t=0;t<400&&!best;t++){const a=Math.random()*6.283,d=780+Math.random()*120,q={x:A.x+Math.cos(a)*d,y:A.y+Math.sin(a)*d};if(!blocked(q.x,q.y,44))best=q}if(B)set(B,best||{x:A.x+820,y:A.y})}
    for(const q of m.pts)clampRaid(q,q.dest?70:60)}
  setInterval(()=>{try{if(!window.AIU_MAPX_OFF)preload()}catch(e){}},400);
  function preload(){const si=stageIndex;if(D.scene[si]){sheetM(si);sheetX(si);sheetG(si)}sheetP(si);mis()}
  return {on,ground(){preload();return ground()},paintDecor,breakable,blocked,actors,place}
})();
/* AIU_MAPX END */
