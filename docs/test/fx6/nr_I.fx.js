(()=>{
  // 헬파이어 — 중심을 비워 두고, 그을음이 번진 자리를 안에서부터 들어 올린다.
  const coal='#10070c',red='#e3201b',melt='#ff8534',blood='#81091a';
  const ground={ground:1,sy:.45};
  // 마지막 분출의 쇳방울. 같은 입자가 정점을 지나 낙하한 뒤 바닥에서 식는다.
  R.gx_nr_I_rain=(c,o,q,t)=>{
    const crust=kTint('fire_01',red),core=kTint('fire_01','#ffbd54'),flecks=kTint('dirt_01',melt);
    if(!crust||!core||!flecks)return;
    c.save();c.globalCompositeOperation='lighter';
    for(const m of o.drops){
      const u=(t-m.delay)/m.life;
      if(u<=0||u>=1)continue;
      const x=m.x+m.dx*u,y=m.y+m.dy*u-4*m.h*u*(1-u),s=m.s*(1-.4*u);
      const v=(m.dy-4*m.h*(1-2*u))*.012;
      c.globalAlpha=Math.min(1,u*12,(1-u)*6);
      c.drawImage(crust,x-s,y-s-v,s*2,s*2);
      c.drawImage(core,x-s*.46,y-s*.63,s*.92,s*1.26);
      if(u>.76)c.drawImage(flecks,x-s,y-s,s*2,s*2);
    }
    c.restore();
  };

  FD.gx_nr_I=()=>{
    const x=p.x,y=p.y+6,power=FP*(window.__sgPow||1);
    const stages=[
      {d:.58,r:47,h:112,n:7,life:.75},
      {d:1.04,r:99,h:163,n:10,life:.89},
      {d:1.56,r:147,h:213,n:14,life:1.08}
    ];
    // 검은 탄화층 사이로 붉은 열이 보였다 사라진다. 외곽선 없이 거친 낱장만 사용.
    kS('smoke_08','#080307',x,y,454,0,3.09,{...ground,s0:33,blend:'source-over',fin:.48,fout:1.03,a:.94});
    kS('scorch_03','#5a0913',x,y,353,.08,2.65,{...ground,s0:25,fin:.55,fout:.89,a:.78});
    for(let i=0;i<8;i++){
      const an=(i+rnd(-.3,.3))*TAU/8,r=rnd(49,118),X=x+Math.cos(an)*r,Y=y+Math.sin(an)*r*.56;
      const d=.05+i*.032;
      kS('scorch_02',coal,X,Y,186,d,2.69,{...ground,s0:28,blend:'source-over',fin:.29,fout:1.14});
      kS('sband1',red,X,Y,128,d+.09,1.04,{...ground,s0:12,ang:rnd(-.35,.35),a:.72,fin:.32,fout:.7});
      kS('fire_01',melt,X,Y,38,d+.17,.64,{s0:19,vy:-51,a:.7,fin:.25,fout:.36});
    }
    const paid=new Map();
    stages.forEach(({d,r,h,n,life},j)=>{
      const last=j===2;
      at(d,()=>{
        if(last){fuShake(1);hitStopFx(55)}
        kS('scorch_03',j?red:melt,x,y,r*2.7,0,.57,{...ground,s0:r*.65,fin:.075,fout:.43,a:.8});
        // 분출구는 회전하지 않는다. 뒤쪽 불기둥부터 시차를 두고 솟고, 앞쪽은 양옆으로 벌어진다.
        for(let i=0;i<n;i++){
          const a=(i+.26*j+rnd(-.18,.18))*TAU/n,dx=Math.cos(a),dy=Math.sin(a);
          const rr=r*rnd(.82,1.055),X=x+dx*rr,Y=y+dy*rr*.68;
          const front=dy>0&&Math.abs(dx)<.48,delay=.055*(dy+1)+rnd(0,.06);
          const H=h*rnd(.78,1.1)*(front?.63:1),lean=dx*(.15+j*.064);
          const vx=dx*26,vy=dy*14;
          kS('smoke_08',coal,X,Y-6,H*1.21,delay,life,
            {anc:.84,blend:'source-over',s0:29,vx,vy:vy-37,drag:2,fin:.11,fout:.45,a:front?.46:.94});
          fsF(X,Y,H*(.84+j*.054),H,delay,life,
            {sh:'crim',ang:lean,vx,vy,drag:2,s0:.21,s1:1,fin:.065,fout:life*.55,shr:1,
             a:front?.5:.94,gl:[.28,.13,.02][j],sp:rnd(24,34)});
          kS('smoke_08',j===0?red:j===1?'#be101b':blood,X,Y,H*1.1,delay,.65,
            {...ground,s0:16,a:.89,fin:.055,fout:.4});
          if(i%2===0){
            fsF(X+dx*12,Y,H*.54,H*.66,delay+.035,life*.64,
              {sh:j?'crim':undefined,ang:lean-.15,vx,vy:vy-40,drag:2,fin:.06,s0:.34,s1:1,fout:.31,shr:1,gl:.13,a:front?.35:.83});
          }
          if(last){
            if(i%3!==1)kS('smoke_07','#09060a',X,Y-H*.37,H*1.16,delay+.32,1.07,
              {s0:H*.28,blend:'source-over',a:front?.35:.82,spin:rnd(-.76,.76),vx:dx*22,vy:-68,fin:.31,fout:.64});
            kS('smoke_08','#6b0013',X,Y-2,166,delay+.055,.89,
              {anc:.72,s0:44,vy:-56,fin:.12,fout:.41,a:.96,blend:'source-over'});
          }
        }
        // 각 단계가 닿는 곳까지 누적 위력을 맞춰, 마지막에만 맞는 외곽 적도 한 번의 위력을 받는다.
        at(.14,()=>{
          for(const e of live()){
            const dx=e.x-x,dy=e.y-y+6,L=Math.hypot(dx,dy);
            if(Math.hypot(dx,dy/.81)>r+38+(e.r||0))continue;
            const total=[22,53,100][j],amount=total-(paid.get(e)||0);
            paid.set(e,total);damage(e,amount*power,red);
            const push=(last?42:8)*(e.type==='boss'?.1:e.elite?.5:1)/(L||1);
            e.x+=dx*push;e.y+=dy*push;
          }
        });
      });
    });
    at(1.86,()=>{
      const drops=Array.from({length:38},(_,i)=>{
        const a=TAU*i/38+rnd(-.12,.12),r=rnd(83,151),dx=Math.cos(a),dy=Math.sin(a);
        return {x:x+dx*r,y:y+dy*r*.67-14,dx:dx*rnd(-43,26),dy:14+dy*rnd(4,32),
          h:rnd(58,179),life:rnd(.74,.91),delay:rnd(0,.26),s:rnd(8,15)};
      });
      add({k:'gx_nr_I_rain',x,y,drops,dur:1.3,t:3});
      at(.62,()=>{
        for(let i=0;i<8;i++){
          const m=drops[i*4];
          kS('fire_01',melt,m.x+m.dx,m.y+m.dy,55,m.delay+m.life-.7,.22,
            {...ground,s0:7,fin:.06,fout:.17,a:.82});
        }
      });
    });
  };
})();
