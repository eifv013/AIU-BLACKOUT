// 소울 이터 — 안개가 물러나며 드러난 틈으로 넋이 거꾸로 흘러든다.
(()=>{
  const violet='#a599ff', ash='#dedff4', ink='#090611';
  const sat=v=>clamp(v,0,1), smooth=v=>(v=sat(v),v*v*(3-2*v));
  const bite=1.56, burst=1.87;
  function veil(c,tex,col,x,y,w,h,angle,a,dark=false){
    if(a<.01)return;
    const im=kTint(tex,col);
    if(!im)return;
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalCompositeOperation=dark?'source-over':'lighter';
    c.globalAlpha=sat(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  R.gx_nf37_mist=(c,o,q,t)=>{
    const grow=smooth(t/.46),open=smooth((t-.19)/.42)*(1-smooth((t-bite+.07)/.19));
    const split=1-Math.exp(-8*Math.max(0,t-burst)),f=grow*(1-split)**.6;
    const heat=smooth((t-bite+.08)/.31)*(1-split);
    const w=50+grow*84+open*43-heat*43+split*105;
    c.save();c.translate(o.x,o.y+15*(1-grow)-6*open);c.rotate(-.105);
    // 겹친 먹구름의 속살. 양 끝은 서로 다른 속도로 감긴다.
    veil(c,'smoke_07','#352452',0,0,w*1.6,144,0,.6*f);
    for(let i=0;i<5;i++){
      veil(c,'fire_01','#030109',(i-2)*w*.137,0,w*1.16,30+open*(60-i*4),.06*(i-1),f,true);
    }
    for(let i=0;i<10;i++){
      const side=i%2?1:-1,u=(i>>1)*.5-1,phase=t*2.7+i*3.7;
      const dx=u*(w*.395+32*(1-grow))+6*Math.sin(phase);
      const dy=side*(6+open*(31-16*u*u)+28*split)+4*Math.cos(phase);
      const s=(1-.28*u*u)*grow,an=Math.sin(phase)*.48;
      veil(c,'smoke_08',ink,dx,dy,139*s,83*s,an,f,true);
      veil(c,'smoke_01',i%3?'#66528e':'#a599ff',dx,dy+side*8,103*s,59*s,-an,.68*f);
      veil(c,'flame_04',ash,dx,dy-side*10,81*s,37*s,an,.58*f);
    }
    veil(c,'smoke_01',violet,0,0,w*1.65,77,0,heat);
    veil(c,'flare_01',ash,0,0,w*1.6,130,0,.83*heat);
    c.restore();
  };
  // 각 꼬리 조각은 같은 궤적의 조금 전 위치를 사용한다.
  R.gx_nf37_wisp=(c,o,q,t)=>{
    const f=smooth(q*6)*sat((1-q)*6),u=q*q,dx=o.tx-o.x,dy=o.ty-o.y;
    const lift=32*Math.sin(q*Math.PI),x=o.x+dx*u+o.skew*lift,y=o.y+dy*u-lift;
    const a=Math.atan2(dy*2*q-101*Math.cos(q*Math.PI),dx*2*q+o.skew*101*Math.cos(q*Math.PI))-Math.PI/2;
    for(let j=5;j>0;j--){
      const v=Math.max(0,q-j*.054),h=32*Math.sin(v*Math.PI),s=1-j*.145;
      veil(c,j%2?'smoke_01':'flame_04',j%2?violet:ash,o.x+dx*v*v+o.skew*h,o.y+dy*v*v-h,34*s,66*s,a+.24*Math.sin(j+t*10),f*s*.87);
    }
    const sheet=fsSheet('pale'),i=(o.ph+Math.floor(t*36))%48;
    if(sheet){
      c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';c.globalAlpha=f*.72;
      c.drawImage(sheet,(i%8)*96,(i>>3)*192,96,192,-13,-52,26,55);c.restore();
    }
    veil(c,'flare_01',ash,x,y,68,87,a,f);
    veil(c,'smoke_07',violet,x,y,35,39,a,f*.6);
  };
  FD.gx_nf37=()=>{
    const target=fdT(),x=p.x+clamp(target.x-p.x,-129,129),y=p.y+clamp(target.y-p.y,-190,220);
    const cy=y-(y>p.y&&y<p.y+157?62:87),r=184*FK;
    kS('smoke_07',ink,x,y+7,267,0,2.75,{ground:1,sy:.45,blend:'source-over',a:.7,s0:68,fin:.35,fout:.75});
    add({k:'gx_nf37_mist',x,y:cy,dur:2.57,t:3});
    const prey=live().filter(e=>Math.hypot(e.x-x,e.y-y)<=r+(e.r||0)).slice(0,16);
    if(!prey.length)prey.push({x,y});
    prey.forEach((e,i)=>{
      const d=.38+.48*(i+.85)/prey.length;
      at(d,()=>{
        const sx=e.x,sy=e.y-9;
        kS('smoke_01',violet,sx,sy,68,0,.48,{s0:21,vy:-37,spin:1.2,fin:.05,fout:.34,a:.8});
        add({k:'gx_nf37_wisp',x:sx,y:sy,tx:x+rnd(-25,25),ty:cy-5,
          skew:rnd(-.42,.42),ph:i*13%48,dur:Math.min(bite-d,.72+rnd(0,.13)),t:3});
      });
    });
    for(let i=0;i<7;i++)fdPull(x,y,r,.083,.49+i*.16);
    fdHit(x,y,r,1.13,16*FP,violet);
    for(let i=-2;i<=2;i++)fsF(x+i*16,cy+9,56,112-Math.abs(i)*17,bite+Math.abs(i)*.034,.46,
      {sh:'silv',ang:i*.16,fin:.13,fout:.18,s0:.18,s1:1,a:.84,shr:1,gl:.14});
    at(burst,()=>{
      fuShake(.73);hitStopFx(54);
      // 안개 밑동에서 아래로 쏟아졌다가 지면에 닿아 옆으로 흩어진다.
      kS('scorch_03',violet,x,cy,146,0,.34,{s0:29,vy:165,spin:.6,fout:.26,a:.84});
      for(let i=0;i<11;i++){
        const u=(i-5)/5,d=rnd(0,.055);
        fsF(x+u*16,cy,rnd(45,72),rnd(88,145),d,.53,{sh:'pale',vx:u*446,vy:rnd(250,422)-55*Math.abs(u),drag:3.5,
          face:1,s0:.44,s1:1,fin:.04,fout:.31,gl:.13,a:.83,shr:1,ph:i*7});
        kS('smoke_01',i%2?violet:'#aa91fa',x+u*28,cy,135,d,.63,{vx:u*510,vy:319,drag:3.4,
          ang:u,spin:u*2,s0:19,a:.91,fin:.06,fout:.39});
      }
      kS('smoke_07',violet,x,y-9,315,.12,.62,{s0:36,sy:.62,fin:.06,fout:.48,a:.69});
      for(let i=0;i<8;i++){
        const a=i*TAU/8+.2,vx=Math.cos(a)*470,vy=Math.sin(a)*186;
        kS('smoke_08',i%2?'#413258':'#191025',x,y+6,145,.13,.76,
          {ground:1,sy:.45,blend:'source-over',vx,vy,drag:3,s0:48,a:.75,fin:.08,fout:.55});
        kS('flame_04',violet,x,y,121,.14,.68,{vx,vy:vy-84,drag:2.8,spin:i%2?2:-2,fin:.06,fout:.48,a:.77});
      }
    });
    fdHit(x,y,r,burst+.14,84*FP,violet);
  };
})();
