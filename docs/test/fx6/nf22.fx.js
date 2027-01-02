/* 몰튼 레이 · 멜트 + 아이 빔
 * 한 프레임에 예열, 쓸리는 쇳물, 식는 자국과 그 위를 달리는 폭발 전부를 담음.
 * 시트 기준 사거리 330, 손 위치 (144, 422), 위쪽으로 발사. */
(()=>{
  const C='#ff6a22', L='#ffe2a8', D=.34, T=1.1, F=D+T-.25;
  const reach=b=>Math.min(186/Math.abs(Math.cos(b)),330);
  const sweep=t=>-.15+.3*clamp(t/T,0,1)**1.3;
  // 투명 여백을 뺀 64컷. [시트 x, y, 너비, 높이, 원본 컷 안의 x, y]
  const frames=[
    [0,0,0,0,0,0], [2040,1800,48,48,120,380], [1796,2964,80,80,104,364],
    [584,2892,88,92,100,360], [104,2956,96,96,96,356], [344,2928,104,100,92,356],
    [240,2928,104,104,92,352], [0,2956,104,100,92,356], [1796,2676,244,288,8,168],
    [832,2676,252,380,4,76], [1120,912,252,444,4,12], [1372,912,252,444,4,12],
    [1120,1356,252,444,4,12], [1372,1356,248,444,8,12], [1620,1356,248,444,8,12],
    [0,1360,248,444,8,12], [1868,1356,244,444,12,12], [248,1360,240,444,16,12],
    [488,1360,236,444,20,12], [724,1360,232,444,24,12], [956,1800,228,444,28,12],
    [1184,1800,228,444,32,12], [1412,1800,232,444,32,12], [1644,1800,236,444,32,12],
    [1676,460,244,448,32,12], [576,460,260,452,20,12], [836,460,280,452,4,12],
    [0,464,280,448,4,16], [280,464,280,448,4,16], [560,1804,284,440,4,24],
    [832,2244,284,432,0,32], [1116,2244,284,432,0,32], [1400,2244,288,432,0,32],
    [1688,2244,288,432,0,32], [0,2248,288,432,0,32], [0,0,288,464,0,0],
    [288,0,288,464,0,0], [576,0,288,460,0,0], [864,0,288,460,0,0],
    [1152,0,288,460,0,0], [1440,0,288,460,0,0], [1728,0,284,460,4,0],
    [1116,460,280,452,4,4], [1396,460,280,452,4,4], [1676,908,280,448,4,4],
    [0,912,280,448,4,4], [280,912,280,448,4,4], [560,912,280,448,4,4],
    [840,912,280,448,4,4], [0,1804,280,444,4,4], [280,1804,280,444,4,4],
    [560,2244,272,440,8,8], [288,2248,268,432,8,8], [1084,2676,240,364,24,8],
    [1324,2676,236,328,24,16], [1560,2676,236,300,20,16], [0,2680,240,276,20,12],
    [240,2680,228,248,20,12], [468,2684,204,208,24,24], [672,2684,140,172,84,32],
    [672,2856,136,140,84,36], [468,2892,116,112,84,36], [1876,2964,92,80,92,40],
    [0,0,0,0,0,0]
  ];
  const sheet=new Image();
  let bitmap;
  if(typeof createImageBitmap==='function'){
    sheet.onload=()=>createImageBitmap(sheet).then(img=>{bitmap=img}).catch(()=>{});
  }
  sheet.src='fx/r28/nf22.webp';

  R.gx_molten28=(ctx,o,q,t)=>{
    if(!sheet.complete||!sheet.naturalWidth)return;
    const f=Math.min(63,t/.048), i=Math.floor(f), mix=f-i;
    const d=sweep(t-D), burst=clamp((t-F)/.25,0,1);
    const sy=(reach(o.a+d)*(1-burst)+o.range*burst)/330;
    // 사거리가 짧은 방향에서도 쇳물 중심을 판정 각도에 맞춤.
    const turn=(d-Math.atan2(Math.sin(d),Math.cos(d)*sy))*(1-burst);
    ctx.translate(o.x,o.y+14*burst);
    ctx.rotate(o.a+Math.PI/2+turn);
    ctx.scale(1,sy);
    const paint=(k,alpha)=>{
      const [sx,sy,w,h,x,y]=frames[k];
      if(!w)return;
      ctx.globalAlpha=alpha;
      ctx.drawImage(bitmap||sheet,sx,sy,w,h,x-144,y-422,w,h);
    };
    paint(i,1-mix*mix);
    if(mix>0)paint(i+1,mix);
  };

  FD.gx_nf22=()=>{
    const {a}=fdT(), x=p.x, y=p.y-12, pw=FP*(window.__sgPow||1);
    const range=reach(a);
    add({k:'gx_molten28',x,y,r:420,a,range,dur:3.024,t:3});
    kS('flare_01',C,x+Math.cos(a)*16,y+Math.sin(a)*16,110,0,D,{s0:24,a:.85,fin:.2,fout:.04});
    for(let i=0;i<14;i++){
      const t=.08+i*.07, b=a+sweep(t), r=reach(b)*Math.min(1,t/.13)**.6;
      const X=x+Math.cos(b)*r,Y=y+Math.sin(b)*r;
      kSpray(X,Y,5,b+Math.PI,.9,420,i%2?L:C,D+t,{life:.3,g:400,w:1.6});
    }
    for(let j=0;j<5;j++)at(D+.14+j*.2,()=>{
      const b=a+sweep(.14+j*.2), c=Math.cos(b), s=Math.sin(b);
      for(const e of live()){
        const dx=e.x-x,dy=e.y-y,l=dx*c+dy*s,r=e.r||0;
        if(l>=-r&&l<=reach(b)+r&&Math.abs(dy*c-dx*s)<=25+r)damage(e,12*pw,C);
      }
    });
    const hit=new Set();
    for(let i=0;i<8;i++){
      const u=i/7,r=40+(range-46)*u,b=a+.1*Math.sin(i*2.3);
      const X=x+Math.cos(b)*r,Y=y+14+Math.sin(b)*r;
      at(F+i*.07,()=>{
        kSpray(X,Y-8,7,-Math.PI/2,1.3,420,L,0,{life:.38,g:520,w:1.7});
        if(i===7){
          fuShake(.8);hitStopFx(50);
          kS('flare_01',C,X,Y,228,0,.31,{s0:70,a:.76,fin:.06,fout:.21});
        }
        for(const e of live())if(!hit.has(e)&&Math.hypot(e.x-X,e.y-Y)<48+u*14+(e.r||0)){
          hit.add(e);damage(e,40*pw,C);
        }
      });
    }
    FD.__mat.ember(x+Math.cos(a)*170,y+Math.sin(a)*170,10,L,C,F+.3,{w:70,h:70});
  };
})();
