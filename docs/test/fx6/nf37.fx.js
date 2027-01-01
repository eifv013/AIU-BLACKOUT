// 소울 이터 — 안개의 두 층이 갈라지고, 뜯겨 나온 혼이 틈 안에서 타오른다.
(()=>{
  const violet='#a599ff',ash='#dfdff5',ink='#070511';
  const sat=v=>clamp(v,0,1),smooth=v=>(v=sat(v),v*v*(3-2*v));
  const bite=1.56,burst=1.85;
  function veil(c,tex,col,x,y,w,h,angle,a,dark=false){
    if(a<.01)return;
    const im=kTint(tex,col);
    if(!im)return;
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalCompositeOperation=dark?'source-over':'lighter';
    c.globalAlpha=sat(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  R.gx_nf37_mist=(c,o,q,t)=>{
    const grow=smooth(t/.33),open=smooth((t-.17)/.37)*(1-smooth((t-bite+.08)/.21));
    const split=1-Math.exp(-6*Math.max(0,t-burst)),f=grow*(1-split)**.68;
    const heat=smooth((t-bite+.11)/.32)*(1-split);
    const w=1.7*(50+grow*84+open*43-heat*34+split*122);
    c.save();c.translate(o.x,o.y+18*(1-grow)-5*open);c.rotate(-.075);
    veil(c,'smoke_07','#604793',0,0,w*1.56,221,0,.63*f);
    // 안쪽은 빛이 닿지 않게 겹치고, 양쪽 가장자리에서만 보랏빛 결이 일렁인다.
    for(let i=-2;i<=2;i++){
      veil(c,'fire_01','#010007',i*w*.139,0,w*1.17,57+open*(93-i*6),.035*i,f,true);
    }
    for(let i=0;i<12;i++){
      const side=i%2?1:-1,u=(i>>1)*.4-1,phase=t*2.9+i*3.77;
      const dx=u*(w*.418+49*(1-grow))+8*Math.sin(phase);
      const dy=side*(10+open*(42-15*u*u)+44*split)+6*Math.cos(phase);
      const s=(1-.23*u*u)*grow,an=Math.sin(phase)*.4;
      veil(c,'smoke_08',ink,dx,dy,181*s,138*s,an,f,true);
      veil(c,'smoke_07','#020109',dx,dy,163*s,111*s,-an,f,true);
      veil(c,'smoke_01',i%3?'#8267c1':violet,dx,dy+side*17,137*s,91*s,-an,.67*f);
      veil(c,'flame_04',ash,dx,dy-side*19,118*s,53*s,an,.56*f);
      veil(c,'smoke_01',violet,dx,dy-side*23,101*s,39*s,-an*.52,(.64+heat)*f);
    }
    veil(c,'smoke_01',violet,0,0,w*1.43,143,0,heat);
    veil(c,'flare_01',ash,0,0,w*1.78,207,0,.85*heat);
    c.restore();
  };

  // 몸에서 먼저 위로 벗겨진 뒤 가속한다. 끝이 늦게 빨려 들어가도록 과거 위치를 표본화한다.
  R.gx_nf37_wisp=(c,o,q,t)=>{
    const dx=o.tx-o.x,dy=o.ty-o.y,alpha=sat(t/.085)*sat((1-q)*6);
    // 적의 몸에 남은 연기와 떨어져 나가는 넋을 한 묶음으로 관리한다.
    if(t<.39){
      const h=109-70*(1-t/.39)**2.2;
      veil(c,'flame_04',ash,o.x,o.y-39*t-.36*h,.62*h,h,0,.94*sat(t/.05)*sat((.39-t)/.27));
    }
    const head=sat(q*1.19),lag=.45*(1-smooth((q-.68)/.32));
    for(let j=7;j>=0;j--){
      const u=Math.max(0,head-j*lag/7),v=u*u,h=o.lift*Math.sin(Math.PI*u);
      const m=o.lift*Math.PI*Math.cos(Math.PI*u);
      const x=o.x+dx*v+o.skew*h,y=o.y+dy*v-h;
      const a=Math.atan2(2*u*dy-m,2*u*dx+o.skew*m)-Math.PI/2;
      const s=1-j*.093,b=alpha*s*sat((u+.025)*9);
      if(j){
        veil(c,j%2?'smoke_01':'smoke_08',j%2?ash:'#c5bcff',x,y,
          43*s,98*s,a+.18*Math.sin(j+t*12),b*(j%2?.9:.68));
        continue;
      }
      const sheet=fsSheet('pale'),i=(o.ph+Math.floor(t*34))%48;
      if(sheet){
        c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';c.globalAlpha=b*.5;
        c.drawImage(sheet,(i%8)*96,(i>>3)*192,96,192,-21,-86,42,90);c.restore();
      }
      veil(c,'flare_01',ash,x,y,108,142,a,b);
      veil(c,'smoke_07',ash,x,y,46,58,a,b*.57);
    }
  };

  // 잔열만 남는 구간에는 불씨와 얇은 연무를 한 묶음으로 그린다.
  R.gx_nf37_ash=(c,o,q,t)=>{
    for(const b of o.bits){
      const v=t-b.d;
      if(v<0||v>b.life)continue;
      const u=v/b.life,k=(1-Math.exp(-4*v))*.25;
      const x=o.x+b.vx*k+10*Math.sin(b.ph+v*4),y=o.y+b.vy*k-v*38;
      const a=sat(v*9)*sat((1-u)*2.1)*(.78+.22*Math.cos(b.ph+v*14));
      veil(c,'fire_01',b.ph>3?ash:violet,x,y,b.s,b.s*1.84,b.ph+v*3,a);
      veil(c,'flare_01',violet,x,y,35,37,0,a*.86);
    }
  };
  FD.gx_nf37=()=>{
    const target=fdT(),x=p.x+clamp(target.x-p.x,-95,95),y=p.y+clamp(target.y-p.y,-156,189);
    const cy=y-p.y<122?Math.min(y-104,p.y-87):y-65,r=218*FK;
    kS('smoke_07',ink,x,y+7,337,0,2.75,{ground:1,sy:.45,blend:'source-over',a:.7,s0:68,fin:.35,fout:.75});
    add({k:'gx_nf37_mist',x,y:cy,dur:2.66,t:3});
    const prey=live().filter(e=>Math.hypot(e.x-x,e.y-y)<=r+(e.r||0)).slice(0,18);
    if(!prey.length)prey.push({x,y});
    prey.forEach((e,i)=>{
      const d=.29+.51*(i+.35)/prey.length;
      at(d,()=>{
        const sx=e.x,sy=e.y-8;
        kS('smoke_01',violet,sx,sy,105,0,.43,{s0:23,vy:-41,spin:1.5,fin:.04,fout:.32,a:.95});
        add({k:'gx_nf37_wisp',x:sx,y:sy,tx:x+rnd(-53,53),ty:cy-4,
          skew:rnd(-.52,.52),lift:rnd(47,73),ph:i*13%48,dur:Math.min(bite-d,.88+rnd(0,.17)),t:3});
      });
    });
    for(let i=0;i<7;i++)fdPull(x,y,r,.083,.49+i*.16);
    fdHit(x,y,r,1.13,16*FP,violet);
    for(let i=-3;i<=3;i++)fsF(x+i*20,cy+13,76,136-Math.abs(i)*15,bite-.06+Math.abs(i)*.035,.51,
      {sh:'silv',ang:i*.15,fin:.13,fout:.19,s0:.18,s1:1,a:.82,shr:1,gl:.14});
    at(burst,()=>{
      fuShake(.85);hitStopFx(60);
      // 넓게 내뿜은 뒤 양쪽으로 밀려 가는 연무와 불씨만 더 오래 남는다.
      kS('scorch_03',violet,x,cy,214,0,.4,{s0:48,vy:207,spin:.6,fout:.32,a:.85});
      for(let i=0;i<15;i++){
        const u=(i-7)/7,d=rnd(0,.036),vx=u*1120,vy=(y-cy)*5.75+rnd(-107,86)-109*Math.abs(u);
        fsF(x+u*37,cy,rnd(69,92),rnd(127,205),d,.71,{sh:'pale',vx,vy,drag:4.3,
          face:1,s0:.48,s1:1,fin:.048,fout:.42,gl:.12,a:.79,shr:1,ph:i*7});
        kS('smoke_01',i%2?violet:'#aa91fa',x+u*36,cy,175,d,.87,{vx,vy,drag:4,
          ang:u,spin:u*2,s0:35,a:.77,fin:.07,fout:.55});
      }
      kS('smoke_07',violet,x,y-9,431,.12,.75,{s0:36,sy:.62,fin:.06,fout:.55,a:.67});
      for(let i=0;i<11;i++){
        const u=(i-5)/5,vx=u*766,vy=rnd(-145,151);
        kS('smoke_08',i%2?'#302049':'#110c21',x,y+6,194,.12,1.62,
          {ground:1,sy:.45,blend:'source-over',vx,vy,drag:3.3,s0:48,a:.8,fin:.08,fout:1.22});
        kS('smoke_01',i%2?'#846cc2':violet,x+u*42,y,161,.17,1.72,
          {vx:vx*.84,vy:vy-154,drag:3.4,spin:u*1.3,fin:.18,fout:1.31,a:.61});
      }
      const bits=Array.from({length:34},(_,i)=>({vx:rnd(-930,930),vy:rnd(-210,220),ph:i*2.4%TAU,
        s:rnd(4,10),d:rnd(.03,.47),life:rnd(.88,1.43)}));
      add({k:'gx_nf37_ash',x,y,dur:1.91,bits,t:3});
    });
    fdHit(x,y,r,burst+.14,84*FP,violet);
  };
})();
