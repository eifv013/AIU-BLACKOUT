/* 헬파이어. 11열 × 8행, 25fps. 쇳물의 표면부터 마지막 재까지 같은 좌표계에서 구운 장면. */
(()=>{
  const {pay,push,ember}=FD.__mat;
  const source=new Image();
  let sheet;
  source.onload=async()=>{
    sheet=source;
    if(typeof createImageBitmap==='function'){
      try{sheet=await createImageBitmap(source)}catch(_){/* WebView에서는 원본으로 표시 */}
    }
  };
  source.src='fx/r28/nr_I.webp';
  R.gx_nr_I_furnace=(c,o,q,t)=>{
    if(!sheet)return;
    const frame=Math.min(87,t*25),i=frame|0;
    // 초반에는 비어 있는 위쪽을 제외한다.
    const cut=t<.32?172:t<.82?56:0;
    const put=j=>c.drawImage(sheet,(j%11)*352,Math.floor(j/11)*400+cut,352,400-cut,
      o.x-300,o.y-470+cut*1.6,600,640-cut*1.6);
    put(i);
    if(frame-i>.04&&t<2.7){c.globalAlpha=frame-i;put(i+1)}
  };

  FD.gx_nr_I=()=>{
    const x=p.x,y=p.y+6,P=pay(),C='#ff3c16',L='#ffd9a0',D=1.5;
    add({k:'gx_nr_I_furnace',x,y,r:475,dur:3.5,t:3});
    const pulse=(d,rad,cap)=>{
      kS('flare_01',C,x,y-15,rad*3,d,.47,{s0:rad,a:.39,fin:.06,fout:.32});
      kSpray(x,y-10,14,-Math.PI/2,Math.PI,rad*5,L,d,{life:.45,g:500});
      at(d+.1,()=>{
        fuShake(.6);
        for(const e of live())if(Math.hypot(e.x-x,(e.y-y)*1.15)<rad+18+(e.r||0)){
          P(e,cap,C);push(e,x,y,8);
        }
      });
    };
    pulse(.34,96,30);
    pulse(.82,160,60);
    kS('flare_01',L,x,y-16,70,D-.2,.22,{s0:330,a:.8,fout:.03});
    at(D,()=>{
      fuShake(1);hitStopFx(110);
      kS('flare_01','#fff3d6',x,y-30,420,0,.15,{s0:120,a:1,fout:.11});
      kS('flare_01','#ff4812',x,y-76,790,0,.73,{s0:260,a:.44,fout:.55});
      kSpray(x,y-30,34,-Math.PI/2,Math.PI,1250,L,0,{life:.5,g:520});
      at(.08,()=>{
        fuShake(1);
        for(const e of live())if(Math.hypot(e.x-x,(e.y-y)*1.1)<196+(e.r||0)){
          P(e,100,C);push(e,x,y,40);
        }
      });
      // 쇳방울은 시트의 잔불 위로 낙하한다.
      for(let i=0;i<10;i++){
        const a=i/10*TAU+rnd(-.2,.2),r=rnd(105,205),T=rnd(.5,.72),d=.1+rnd(0,.16);
        const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r*.72,g=1500;
        kS('spark_05',L,x,y-60,rnd(18,34),d,T,{vx:(X-x)/T,vy:(Y-y+60-.5*g*T*T)/T,g,fin:.04,fout:.04});
        at(d+T,()=>{
          kS('flare_01',C,X,Y-10,140,0,.32,{a:.57,fout:.25});
          kSpray(X,Y-6,7,-Math.PI/2,1.5,330,L,0,{life:.35,g:460});
        });
      }
      ember(x,y-60,26,L,C,.25,{w:170,h:110,sp:1});
      ember(x,y-22,13,'#fff0c1','#ff8c32',.87,{w:143,h:54,sp:.58});
    });
  };
})();
