/* 융합 4종, 각성 2종이 같이 쓰는 재료. 전부 게임에서 이미 통과한 그림(불꽃 묶음 fsF, 붓질 소용돌이 바닥 fsFloor, 손그림 벼락, 프레데터 물결)에서 색과 크기만 바꿈.
   실사 느낌의 불, 연기 덩어리는 쓰지 않음(2027-01-02 "우리 게임 스킬과 비교하면 더 부자연스러움") */
(()=>{
  // 불꽃 색 사다리: 헬파이어(검붉은 불), 넋(잿빛 보라)
  FSR.hell=[[0,[8,0,2]],[.18,[58,2,6]],[.38,[146,8,8]],[.58,[226,44,12]],[.78,[255,122,34]],[1,[255,226,170]]];
  FSR.wra=[[0,[6,3,16]],[.2,[38,20,76]],[.42,[92,62,168]],[.62,[158,132,230]],[.82,[214,202,250]],[1,[246,242,255]]];
  FSR.sol=[[0,[12,7,1]],[.2,[74,46,10]],[.42,[158,108,30]],[.62,[226,172,70]],[.82,[255,226,150]],[1,[255,250,226]]];
  const sat=v=>clamp(v,0,1);
  // 바닥 소용돌이(손그림)를 밝기 기준으로 다른 색으로 칠해 둠
  const LAD={hell:[[0,[6,1,2]],[.22,[52,4,4]],[.45,[158,20,8]],[.7,[244,92,22]],[1,[255,222,150]]],gold:[[0,[8,6,3]],[.22,[48,34,12]],[.45,[132,92,30]],[.7,[222,170,74]],[1,[255,242,196]]],wra:[[0,[5,3,12]],[.22,[30,18,58]],[.45,[84,58,150]],[.7,[164,142,226]],[1,[244,238,255]]],sea:[[0,[2,8,12]],[.22,[6,40,50]],[.45,[18,104,118]],[.7,[92,190,196]],[1,[226,252,248]]],rust:[[0,[6,4,8]],[.3,[40,22,30]],[.55,[104,46,40]],[.8,[190,92,60]],[1,[255,190,140]]]};
  const paint=(src,w,h,lad,out,gain=1)=>{const v=document.createElement('canvas');v.width=w;v.height=h;const g=v.getContext('2d');g.drawImage(src,0,0,w,h);const im=g.getImageData(0,0,w,h),d=im.data,L=LAD[lad];for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const t=sat(Math.max(d[i],d[i+1],d[i+2])/255*gain);let j=0;while(j<L.length-2&&t>L[j+1][0])j++;const a=L[j],b=L[j+1],u=sat((t-a[0])/(b[0]-a[0]));for(let q=0;q<3;q++)d[i+q]=a[1][q]+(b[1][q]-a[1][q])*u}g.putImageData(im,0,0);KIMG[out]=v};
  const need=[['reffl_k','hell'],['reffl_s','gold'],['reffl_k','wra'],['reffl_s','sea']];
  const mix=()=>{for(const[n,l]of need)if(KIMG[n]&&!KIMG['fl_'+l])paint(KIMG[n],440,440,l,'fl_'+l,1.12);if(need.some(([,l])=>!KIMG['fl_'+l]))setTimeout(mix,300)};setTimeout(mix,900);
  setTimeout(()=>{try{fsSheet('hell');fsSheet('wra');fsSheet('sol');fsSheet('molt')}catch(_){}},3600);
  // 하늘: 화이트아웃의 붓질 구름을 녹빛으로
  for(const i of [0,1]){const im=new Image();im.onload=()=>{const v=document.createElement('canvas');v.width=768;v.height=315;const g=v.getContext('2d');g.drawImage(im,0,0,768,315);g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,0,315);m.addColorStop(0,'#000');m.addColorStop(.5,'#000c');m.addColorStop(1,'#0000');g.fillStyle=m;g.fillRect(0,0,768,315);const s=g.createLinearGradient(0,0,768,0);s.addColorStop(0,'#0000');s.addColorStop(.12,'#000');s.addColorStop(.88,'#000');s.addColorStop(1,'#0000');g.fillStyle=s;g.fillRect(0,0,768,315);KIMG['ash'+i]=v;paint(v,768,315,'rust','rsky'+i,1.5);const w=document.createElement('canvas');w.width=768;w.height=315;const h=w.getContext('2d');h.drawImage(KIMG['rsky'+i],0,0);h.globalCompositeOperation='destination-in';const z=h.createLinearGradient(0,0,0,110);z.addColorStop(0,'#0000');z.addColorStop(1,'#000');h.fillStyle=z;h.fillRect(0,0,768,315);KIMG['rsky'+i+'b']=w};im.src='fx/r126/sky'+i+'.webp'}
  R.gx_sky=(c,o,q,t)=>{const a=sat(t/.5)*sat((o.dur-t)/.7);if(a<.01)return;for(const[i,d,y,w,k]of[[0,1,0,720,.95],[1,-1,40,640,.85],[0,-1,96,560,.55]]){const T=KIMG['rsky'+i+(y?'b':'')];if(!T)continue;c.globalAlpha=a*k;const g=.6+.4*sat(t/.7),x=o.x+d*(26*t-40+(1-sat(t/.7))*130);c.drawImage(T,x-w/2,o.y+y-30*(1-g),w,w*.41*g)}};
  // 밀려오는 물결(붓질). 물마루가 나아가는 쪽을 향함
  const sea={};const loadSea=()=>{if(sea.f)return;sea.f=[];const im=new Image();im.onload=()=>{for(let k=0;k<20;k++){const v=document.createElement('canvas');v.width=336;v.height=168;v.getContext('2d').drawImage(im,k%5*336,(k/5|0)*168,336,168,0,0,336,168);sea.f.push(v)}};im.src='fx/r27/sea.webp'};loadSea();
  R.gx_sea=(c,o,q,t)=>{if(!sea.f||sea.f.length<20)return;const u=sat(t/o.T),e=1-Math.pow(1-u,1.7),d=o.r0+(o.r1-o.r0)*e,a=sat(t/.1)*sat((o.dur-t)/(o.dur-o.T+.05)),up=sat(t/.16)*(1-.55*sat((t-o.T)/(o.dur-o.T))),w=o.w*(.55+.45*e),h=w*.5*up*(o.hk||1);if(a<.01)return;
    c.translate(o.x+Math.cos(o.a)*d,o.y+Math.sin(o.a)*d);c.rotate(o.a+Math.PI/2);if(o.flip)c.scale(-1,1);const f=(o.f0+t*17)%19,i=Math.floor(f);c.globalAlpha=a*(o.al||1);c.drawImage(sea.f[i],-w/2,-h*.62,w,h);const z=f-i;if(z>.25){c.globalAlpha=a*z*.8*(o.al||1);c.drawImage(sea.f[i+1],-w/2,-h*.62,w,h)}c.globalCompositeOperation='lighter';c.globalAlpha=a*.3;c.drawImage(sea.f[i],-w/2,-h*.62,w,h)};
  // 쇳물 줄기: 길게 늘인 붓자국 여러 겹이 앞으로 계속 흘러감
  R.gx_ray=(c,o,q,t)=>{const e=o.fol(t),L=e.L;if(L<6)return;const a=sat(t/.05)*sat((o.dur-t)/.16);c.translate(e.x,e.y);c.rotate(e.b);const W=e.w;
    const put=(n,col,x,y,w,h,al,bl)=>{const T=kTint(n,col);if(!T||al<.01)return;c.globalCompositeOperation=bl;c.globalAlpha=a*al;c.drawImage(T,x-w/2,y-h/2,w,h)};
    put('spin_g','#5a0a02',L*.5,0,L*1.1,W*5,.9,'source-over');put('spin_g','#ff3a08',L*.52,0,L*1.1,W*3.6,.75,'lighter');
    // 줄기 몸통: 게임의 불꽃 낱장을 앞으로 눕혀 이어 붙이고 계속 앞으로 흘려보냄(양끝은 가늘게)
    const N=8;for(const[yo,h,ph,sp]of[[-.34,2.5,0,1.5],[.34,2.5,23,1.75],[0,3.1,11,2.1]])for(let i=0;i<N;i++){const u=(i/N+t*sp*.55)%1,x=L*(u*1.1-.14),g=Math.min(1,.12+x/(L*.3)),k=Math.min(1,u*6)*Math.min(1,(1-u)*5+.25),w=L*.36;if(x<-4)continue;c.save();R.fsFire(c,{sh:'molt',x:Math.max(0,x),y:yo*W*g+Math.sin(u*9+t*13+ph)*W*.16*g,w:W*h*(.5+.4*k)*(.35+.65*g),h:w,ang:Math.PI/2,dur:1,ph:ph+i*7,sp:34,gl:.5,a:a*k},0,t);c.restore()}
    put('spin_g','#ffb04a',L*.5,0,L*1.04,W*(3+.3*Math.sin(t*41)),.9,'lighter');put('spin_g','#fff3cc',L*.5,0,L,W*(1.5+.2*Math.sin(t*57)),.85,'lighter')};
  const pay=()=>{const m=new Map(),w=FP*(window.__sgPow||1);return(e,cap,col)=>{const v=m.get(e)||0;if(v<cap){m.set(e,cap);damage(e,(cap-v)*w,col)}}};
  const push=(e,x,y,k)=>{const dx=e.x-x,dy=e.y-y,L=Math.hypot(dx,dy)||1,f=k*(e.type==='boss'?.1:e.elite?.5:1);e.x+=dx/L*f;e.y+=dy/L*f};
  // 불 한 무더기: 굵기와 키가 제각각인 불꽃이 부채꼴로 서고 위로 타들어 꺼짐
  const clump=(x,y,S,d,sh,o={})=>{const n=o.n||3;for(let i=0;i<n;i++){const k=n===1?0:i/(n-1)-.5,h=S*(1.55-.9*Math.abs(k))*rnd(.85,1.15);fsF(x+k*S*(o.sw??.72),y+rnd(-3,4)*(o.dy||1),h*rnd(.46,.56),h,d+Math.abs(k)*.09+rnd(0,.05),(o.T||.9)*rnd(.8,1.15),{sh,ang:k*.75+(o.ang||0),vx:k*46+(o.vx||0),vy:-rnd(14,34)+(o.vy||0),s0:.25,s1:1,fin:.05,fout:(o.T||.9)*.55,shr:1,sp:rnd(25,34),gl:o.gl??.32})}};
  const ember=(x,y,n,c1,c2,d,o={})=>{for(let i=0;i<n;i++)kS('spark_05',i%2?c1:c2,x+rnd(-1,1)*(o.w||40),y+rnd(-1,1)*(o.h||20),rnd(9,16),d+rnd(0,o.sp||.5),rnd(.7,1.4),{vx:rnd(-46,46),vy:-rnd(60,170),a:.9,fin:.08,fout:.5})};
  FD.__mat={pay,push,clump,ember,sat};FD.__K=KIMG;window.__K=KIMG;
})();
