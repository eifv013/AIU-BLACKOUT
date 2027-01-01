(()=>{
  // 헬파이어 — 잿더미 전체가 세 번 들끓고, 매번 한가운데서 가장 높은 불길이 솟는다.
  const coal='#0b0509',red='#e3201b',melt='#ff8534';
  const ground={ground:1,sy:.45},sat=v=>clamp(v,0,1);
  let ember;
  // 기존 진홍색 48장만 한 번 재채색한다. 밑동의 흰 발광을 주홍으로 낮추고 수평 단면을 지운다.
  function furnace(){
    if(ember)return ember;
    const src=fsSheet('crim');
    if(!src)return null;
    const cv=document.createElement('canvas');
    cv.width=src.width;cv.height=src.height;
    const g=cv.getContext('2d');
    g.drawImage(src,0,0);
    const im=g.getImageData(0,0,cv.width,cv.height),d=im.data;
    for(let y=0;y<cv.height;y++){
      const foot=sat((180-y%192)/21);
      for(let i=y*cv.width*4,end=i+cv.width*4;i<end;i+=4){
        if(!d[i+3])continue;
        const v=d[i]/255;
        d[i]*=.32+.68*v;
        d[i+1]*=.21+.18*v;
        d[i+2]*=.14;
        d[i+3]*=foot*sat((y%192)/14);
      }
    }
    g.putImageData(im,0,0);
    return ember=cv;
  }

  R.gx_nr_I_plume=(c,o,q,t)=>{
    const sheet=furnace(),heat=kTint('smoke_08','#900d12'),ash=kTint('fire_01','#ee441a');
    if(!sheet)return;
    c.save();c.translate(o.x,o.y);c.globalCompositeOperation='source-over';
    for(const m of o.fires){
      const u=t-m.delay;
      if(u<0||u>=m.life)continue;
      const rise=1-Math.pow(1-sat(u/m.rise),2),tail=sat((m.life-u)/(m.life*.56));
      const h=m.h*(.13+.87*rise)*(.23+.77*tail),w=m.w*(.49+.51*rise)*(.58+.42*tail);
      const f=m.phase+u*m.speed,k=Math.floor(f)%48;
      const x=m.x+Math.sin(u*7+m.phase)*4,y=m.y+7*(1-rise)-18*(1-tail);
      c.globalAlpha=m.a*sat(u/.055)*sat(tail*1.5);
      if(heat){
        c.globalAlpha*=.64;
        c.drawImage(heat,x-w*.69,y-w*.3,w*1.38,w*.58);
        c.globalAlpha=m.a*sat(u/.055)*sat(tail*1.5);
      }
      c.drawImage(sheet,(k%8)*96,(k>>3)*192,96,192,x-w*.5,y-h*.91,w,h);
      if(ash){
        c.globalAlpha*=.64;
        c.drawImage(ash,x-w*.38,y-w*.21,w*.76,w*.3);
      }
    }
    c.restore();
  };

  R.gx_nr_I_rain=(c,o,q,t)=>{
    const crust=kTint('fire_01',red),core=kTint('fire_01','#ffc75b'),splash=kTint('scorch_03',melt);
    if(!crust||!core||!splash)return;
    c.save();c.globalCompositeOperation='lighter';
    for(const m of o.drops){
      const age=t-m.delay,u=age/m.life;
      if(u<=0)continue;
      if(u<1){
        const x=m.x+m.dx*u,y=m.y+m.dy*u-4*m.h*u*(1-u);
        const s=m.s*(1-.28*u),vx=m.dx*.015,vy=(m.dy-4*m.h*(1-2*u))*.015;
        c.globalAlpha=sat(u*10);
        c.drawImage(crust,x-s-vx,y-s-vy,s*2,s*2);
        c.drawImage(core,x-s*.42,y-s*.65,s*.84,s*1.3);
      }else{
        const v=(age-m.life)/.21;
        if(v>=1)continue;
        const x=m.x+m.dx,y=m.y+m.dy,s=m.s*(1.2+v*2.8);
        c.globalAlpha=1-v;
        c.drawImage(splash,x-s,y-s*.45,2*s,s*.9);
        for(let i=-1;i<=1;i++){
          const b=m.s*.43*(1-v),h=(1.05-.46*Math.abs(i))*m.s*4*v*(1-v);
          c.drawImage(core,x+i*v*m.s-b*.5,y-h-b,b,b*1.5);
        }
      }
    }
    c.restore();
  };

  FD.gx_nr_I=()=>{
    const x=p.x,y=p.y+6,power=FP*(window.__sgPow||1);
    const paid=new Map();
    kS('smoke_08','#050307',x,y,495,0,3.09,{...ground,s0:45,blend:'source-over',fin:.32,fout:.9});
    kS('scorch_03','#8e0b0d',x,y,380,.07,2.7,{...ground,s0:30,fin:.44,fout:1});
    for(let i=0;i<12;i++){
      const X=x+rnd(-126,126),Y=y+rnd(-71,73),d=rnd(0,.25);
      kS('scorch_02',coal,X,Y,174,d,2.68,{...ground,s0:25,blend:'source-over',fin:.32,fout:1});
      kS('sband1',red,X,Y,rnd(86,163),d+.07,1.02,
        {...ground,s0:12,ang:rnd(-.4,.4),a:.76,fin:.27,fout:.63});
    }
    // 각 분출은 앞서 탄 면적을 포함한다. 폭과 깊이를 독립적으로 뽑아 중심에도 불을 남긴다.
    const stages=[
      {d:.45,r:47,w:72,h:116,n:12,life:.83,total:22},
      {d:.95,r:99,w:120,h:168,n:19,life:.91,total:53},
      {d:1.47,r:147,w:165,h:217,n:27,life:1.06,total:100}
    ];
    stages.forEach(({d,r,w,h,n,life,total},j)=>{
      const last=j===2;
      at(d,()=>{
        if(last){fuShake(1);hitStopFx(55)}
        const fires=[];
        const flame=(X,Y,W,H,delay,T,rise,a)=>{
          fires.push({x:X,y:Y,w:W,h:H,delay,life:T,rise,a,phase:rnd(0,48),speed:rnd(23,36)});
        };
        // 요원 뒤의 큰 불기둥은 뿌리와 양쪽 불길이 서로 다른 속도로 치솟는다.
        const cx=rnd(-14,14),height=317+j*15;
        flame(cx,-8,156+j*19,height,.008,.71,.155,1);
        flame(cx-31,-12,111,height*.79,.052,.62,.19,.92);
        flame(cx+25,-5,132,height*.87,.026,.7,.23,.94);
        for(let i=0;i<n;i++){
          const X=i<4?rnd(-39,39):rnd(-w,w),Y=rnd(-w*.55,w*.61);
          const reach=Math.abs(X)/w,delay=rnd(.005,.115)+reach*.092;
          const H=rnd(.46,1.04)*h*(Y>30?.79:1);
          flame(X,Y,rnd(.63,1)*H+24,H,delay,life*rnd(.62,.98),rnd(.105,.26),rnd(.74,1));
        }
        fires.sort((a,b)=>a.y-b.y);
        add({k:'gx_nr_I_plume',x,y,dur:life+.22,t:3,fires});
        kS('scorch_03','#c11712',x,y,w*2.96,0,.67,
          {...ground,s0:w*.5,fin:.075,fout:.48,a:.75});
        for(let i=0;i<6+j*2;i++){
          const X=x+rnd(-w,w),Y=y+rnd(-.54,.5)*w;
          kS('smoke_07','#070409',X,Y-4,rnd(153,233),rnd(0,.09),life+.19,
            {anc:.78,blend:'source-over',s0:35,vy:-77,fin:.16,fout:.6,a:.93});
        }
        for(let i=0;i<5+j*2;i++){
          const X=x+rnd(-w,w),Y=y+rnd(-.5,.55)*w;
          kS('smoke_08',i%3?coal:'#3a080e',X,Y-18,rnd(108,174),rnd(.13,.28),life+.21,
            {blend:'source-over',s0:40,vx:rnd(-22,22),vy:-rnd(48,100),spin:rnd(-.6,.6),
             a:rnd(.67,.96),fin:.25,fout:.57});
        }
        at(.14,()=>{
          for(const e of live()){
            const dx=e.x-x,dy=e.y-y+6,L=Math.hypot(dx,dy);
            if(Math.hypot(dx,dy/.81)>r+38+(e.r||0))continue;
            const amount=total-(paid.get(e)||0);
            paid.set(e,total);damage(e,amount*power,red);
            const push=(last?42:8)*(e.type==='boss'?.1:e.elite?.5:1)/(L||1);
            e.x+=dx*push;e.y+=dy*push;
          }
        });
      });
    });
    at(1.8,()=>{
      const drops=Array.from({length:44},()=>{
        const X=rnd(-96,96),Y=rnd(-61,42);
        return {x:x+X,y:y+Y,dx:clamp(X+rnd(-126,126),-177,177)-X,dy:rnd(-58,111)-Y,
          h:rnd(73,203),life:rnd(.61,.91),delay:rnd(0,.21),s:rnd(9,16)};
      });
      add({k:'gx_nr_I_rain',x,y,drops,dur:1.35,t:3});
      for(let i=0;i<10;i++){
        kS('smoke_07','#070509',x+rnd(-134,134),y+rnd(-96,39),rnd(126,211),rnd(.14,.32),1.01,
          {blend:'source-over',s0:38,vy:-77,spin:rnd(-.38,.38),fin:.28,fout:.56,a:.87});
      }
    });
  };
})();
