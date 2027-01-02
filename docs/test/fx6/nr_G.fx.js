/* 아마겟돈. 8열 시트에 운석, 충돌, 최종 방전, 낙석별 궤적을 순서대로 담는다. */
(()=>{
  const {pay,push,ember,sat}=FD.__mat,O='#ff9a2a',I='#9fd4ff';
  const source=new Image();
  let sheet;
  source.onload=async()=>{
    sheet=source;
    if(typeof createImageBitmap==='function'){
      try{sheet=await createImageBitmap(source)}catch(_){/* WebView에서는 원본으로 표시 */}
    }
  };
  source.src='fx/r28/nr_G.webp';
  const cell=(c,i,x,y,w,h)=>c.drawImage(sheet,i%8*384,(i>>3)*320,384,320,x,y,w,h);

  // 두 구름의 녹슨 음영은 한 번만 합쳐 두고 그 아래로 번개를 흘린다.
  let clouds;
  R.gx_nr_G_storm=(c,o,q,t)=>{
    if(!clouds){
      if(!KIMG.rsky1b||!KIMG.rsky0b)return;
      clouds=document.createElement('canvas');
      clouds.width=552;clouds.height=320;
      const g=clouds.getContext('2d');
      g.drawImage(KIMG.rsky0b,0,0,552,246);
      g.globalAlpha=.84;
      g.drawImage(KIMG.rsky1b,25,104,502,216);
    }
    const u=sat(t/.7);
    c.globalAlpha=sat(t/.4)*sat((o.dur-t)/.7);
    c.drawImage(clouds,o.x-362+20*t,o.y-101+31*u,650,352+55*u);
  };

  R.gx_nr_G_fall=(c,o,q,t)=>{
    if(!sheet)return;
    const u=sat(t/o.flight),big=o.index<0;
    c.translate(o.x+o.dx*u,o.y+o.dy*u);
    c.rotate(o.angle);
    c.globalAlpha=sat(t/.055)*sat((o.dur-t)/.075);
    if(big){
      const scale=(1+.38*u)*(1-.45*sat((t-o.flight)/.12));
      c.scale(scale,scale);
      cell(c,Math.min(15,u*16|0),-157,-320,314,410);
      // 운석과 함께 낙하하는 방전. 암석의 어두운 면은 남긴다.
      const fl=t*18|0,side=fl%2?1:-1;
      R.lzap2(c,{x0:-side*34,y0:-151,x1:side*52,y1:16,pal:PE2,
        dur:o.dur,seed:o.seed,wk:.85},q,t);
    }else{
      // 마지막 행은 프레임마다 서로 다른 암석 8개가 4×2로 들어 있다.
      const j=o.index,k=Math.min(7,u*8|0);
      const scale=.29+.027*(j*5%4)+.07*u;
      c.scale(scale,scale);
      c.drawImage(sheet,k*384+j%4*96+1,2560+(j>>2)*160+1,94,158,-120,-274,240,351);
    }
  };
  R.gx_nr_G_burst=(c,o,q,t)=>{
    if(!sheet)return;
    const end=o.end,i=end?48:16,last=end?63:47;
    const frame=Math.min(last,i+t*25),j=frame|0;
    const put=k=>end?cell(c,k,o.x-330,o.y-398,660,540):cell(c,k,o.x-420,o.y-318,840,500);
    if(end)c.globalAlpha=.77;
    put(j);
    if(!end&&j<20&&frame-j>.04){c.globalAlpha=frame-j;put(j+1)}
  };

  FD.gx_nr_G=()=>{
    const t=fdT(),px=p.x,py=p.y,x=px+clamp(t.x-px,-105,105),y=py+clamp(t.y-py,-110,165);
    const top=py-312,K=FK*1.25,P=pay(),sd=x>=px?-1:1,IM=1.02;
    const hit=(X,Y,r,cap,c,k)=>{
      for(const e of live())if(Math.hypot(e.x-X,(e.y-Y)*1.1)<r+(e.r||0)){
        P(e,cap,c);if(k)push(e,X,Y,k);
      }
    };
    const bolt=(X,Y,H,d,big)=>{
      add({k:'refBolt',x:X,y:Y+4,H,dur:big ? .5 : .34,delay:d,seed:Math.random()*99|0,t:3});
      kS('flare_01','#4f8cff',X,Y-10,H*.62,d,.34,{s0:H*.2,a:big ? .38 : .54,fout:.26});
    };
    const fall=(x0,y0,X,Y,delay,dur,index)=>{
      const dx=X-x0,dy=Y-y0;
      add({k:'gx_nr_G_fall',x:x0,y:y0,x2:X,y2:Y,dx,dy,index,angle:Math.atan2(-dx,dy),delay,flight:dur,dur:dur+(index<0 ? .12 : .045),r:180,t:3});
      kS('flare_01',O,x0,y0,index<0?360:120,delay,dur,{vx:dx/dur,vy:dy/dur,a:.46,fin:.06});
    };

    add({k:'gx_nr_G_storm',x:px,y:top-8,r:600,dur:3.9,delay:0,t:3});
    for(let i=0;i<8;i++){
      const d=.12+i*.3+rnd(0,.1),X=px+rnd(-160,160),Y=top+rnd(40,110);
      kS('flare_01',i%2?'#6f9cff':'#ff7a3a',X,Y,rnd(200,300),d,.26,{sy:.5,a:.75,fin:.02,fout:.2});
      if(i%2===0)at(d,()=>xZap({x:X-rnd(50,90),y:Y-10},{x:X+rnd(50,90),y:Y+rnd(-5,35)},4*K,PE2,0,.16,{light:0,hq:1}));
    }
    kS('flare_01','#ff6a1a',x,y+5,330,.3,IM-.3,{sy:.55,s0:60,a:.75,fin:.5,fout:.04});
    kS('scorch_02','#140602',x,y+5,360,.3,2.4,{ground:1,blend:'source-over',sy:.45,s0:90,a:.85,fin:.5,fout:.9});
    fall(x+sd*190,top-30,x,y-14,IM-.62,.62,-1);
    add({k:'gx_nr_G_burst',x,y,delay:IM,dur:1.28,r:420,t:3});
    bolt(x,y,430,IM+.02,1);
    at(IM,()=>{
      fuShake(1);hitStopFx(120);
      kS('flare_01','#fff4d0',x,y-16,420,0,.16,{s0:124,a:1,fout:.12});
      kS('flare_01',O,x,y-20,620,0,.66,{s0:195,a:.48,fout:.52});
      kSpray(x,y-18,29,-Math.PI/2,Math.PI,1250,'#ffdfa3',0,{life:.48,g:500});
      ember(x,y-36,16,'#fff0d8',O,.14,{w:165,h:81});
      hit(x,y,172*FK,60,O,26);
    });
    at(IM+.12,()=>fuShake(1));

    // 매번 직전 표적에서 가장 가까운 새 적을 고른다.
    const used=new Set([t.e]);let L={x,y};
    for(let i=0;i<7;i++)at(IM+.32+i*.155,()=>{
      let b=null,m=340;
      for(const e of live()){
        if(used.has(e)||Math.abs(e.x-px)>185||Math.abs(e.y-py)>300)continue;
        const d=Math.hypot(e.x-L.x,e.y-L.y);
        if(d>20&&d<m){b=e;m=d}
      }
      if(!b)return;
      used.add(b);
      const X=b.x,Y=b.y;
      xZap({x:L.x,y:L.y-10},{x:X,y:Y-10},7*K,PE2,0,.26,{light:0,hq:1,wk:1.5});
      L={x:X,y:Y};
      kS('flare_01',I,X,Y-10,210,0,.34,{a:.88,fout:.24});
      hit(X,Y,46,70,I);
      fall(X+sd*rnd(90,140),top,X,Y-8,.04,.34,i);
      at(.38,()=>{
        kS('flare_01','#ffaf48',X,Y-7,210,0,.38,{s0:86,a:.88,fout:.32});
        kS('scorch_03',O,X,Y,132,0,.35,{ang:rnd(0,TAU),sy:.67,s0:42,a:.8,fout:.26});
        kSpray(X,Y-8,12,-Math.PI/2,1.8,560,'#ffdc87',0,{life:.38,g:490});
        if(i%2===0)bolt(X,Y,270,.03);
        hit(X,Y,88,84,O,9);
      });
    });

    at(IM+1.66,()=>{
      const cx=(L.x+px)/2,cy=(L.y+py)/2;
      for(let i=0;i<6;i++){
        const a=i/6*TAU+.5;
        bolt(cx+Math.cos(a)*138,cy+Math.sin(a)*96,300,i*.05);
      }
      at(.34,()=>{
        fuShake(1);hitStopFx(80);
        add({k:'gx_nr_G_burst',x:cx,y:cy,end:true,dur:.64,r:400,t:3});
        bolt(cx,cy,560,0,1);
        add({k:'refBolt',x:cx,y:cy+4,H:388,dur:.34,delay:.04,seed:7,t:3});
        kS('flare_01','#eaf6ff',cx,cy-20,340,0,.12,{s0:120,a:.8,fout:.08});
        kSpray(cx,cy-14,26,-Math.PI/2,Math.PI,1000,'#dff0ff',0,{life:.45,g:420});
        ember(cx,cy-30,16,'#fff0d8',O,.2,{w:130,h:60});
        hit(cx,cy,205*FK,100,I,18);
      });
    });
  };
})();
