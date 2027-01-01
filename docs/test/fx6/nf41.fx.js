// 뉴트론 코어 — 검은 분진을 짓누르다 한순간 정지한 후 지표를 훑는다.
(()=>{
  const gold='#eed690',hot='#fff7de',ochre='#bb813e',soot='#100d11';
  const lock=1.45,hit=1.57,sat=v=>clamp(v,0,1);
  function stamp(c,name,col,x,y,w,h,angle,a,dark=false){
    if(a<.01)return;
    const im=kTint(name,col);
    if(!im)return;
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalCompositeOperation=dark?'source-over':'lighter';
    c.globalAlpha=sat(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }

  // 연기와 돌가루를 겹친 작은 붓결을 한 번만 만들고, 회전 속도에 맞춰 늘인다.
  const grains=[];
  function dust(i){
    if(grains[i])return grains[i];
    if(!kTint('smoke_08',soot)||!kTint('dirt_01',soot))return null;
    const cv=document.createElement('canvas');cv.width=224;cv.height=80;
    const g=cv.getContext('2d');
    for(let j=0;j<4;j++){
      const x=62+j*33,y=40+Math.sin(j*4+i)*6;
      stamp(g,'smoke_08','#050409',x,y,141,73,.09*j,.99,true);
      stamp(g,'dirt_01',soot,x,y,114,46,.06*j,.89,true);
      stamp(g,'smoke_01','#846c4d',x,y-7,119,53,-.07,.64);
      stamp(g,'dirt_01',gold,x,y-5,75,28,.14,.19);
    }
    return grains[i]=cv;
  }
  R.gx_nf41_mass=(c,o,q,age)=>{
    if(!fire&&age>.27)heatSheet();
    const t=Math.min(age,lock),form=1-(1-sat(t/.63))**2,press=sat((t-.62)/(lock-.62));
    const k=press*press*(3-2*press),x=o.x,y=o.y-16-47*form+24*k;
    const size=(31+126*form)*(1-.72*k),f=sat(t/.23);
    stamp(c,'smoke_07',ochre,x,y,368,263,0,.48*f);
    stamp(c,'smoke_01',gold,x,y,241+62*k,166+k*55,-t,.54*f);
    // 중심에 가까워질수록 회전이 빨라지고 떠오르며 얇아진다.
    c.save();c.globalCompositeOperation='source-over';
    for(const b of o.bits){
      const u=(t-b.d)/b.life;
      if(u<0||u>=1)continue;
      const tex=dust(b.i);if(!tex)continue;
      const r=b.r*(1-u**1.7),a=b.a+1.52*u+1.71*u*u;
      const ca=Math.cos(a),sa=Math.sin(a),h=.46*r;
      const px=x+ca*r,py=y+sa*h+(o.y-y)*(1-u)-b.lift*Math.sin(Math.PI*u);
      const dr=-1.7*b.r*u**.7,da=1.52+3.42*u;
      const ang=Math.atan2(.46*dr*sa+h*ca*da-(o.y-y)-Math.PI*b.lift*Math.cos(Math.PI*u),dr*ca-r*sa*da);
      const w=b.w*(1-.54*u),th=b.th*(1-.37*u);
      c.save();c.translate(px,py);c.rotate(ang);
      c.globalAlpha=sat(u*6)*sat((1-u)*7)*.94;
      c.drawImage(tex,-w*.5,-th*.5,w,th);c.restore();
    }
    c.restore();
    // 내벽의 백열이 겉의 검댕 사이로만 비치다가, 수축 말기에 틈이 터진다.
    const turn=t*1.55+k*1.6;
    stamp(c,'scorch_03',gold,x,y,size*1.68,size*1.54,turn,(.53+.35*k)*f);
    stamp(c,'fire_01',hot,x,y,size*1.33,size*1.29,-turn,(.69+.29*k)*f);
    for(let i=0;i<6;i++){
      stamp(c,'fire_01','#040307',x,y,size*1.29,size*1.24,i*1.83+turn,f,true);
    }
    stamp(c,'smoke_01','#6e5942',x,y,size*1.22,size*1.2,-turn,.59*f);
    for(let i=0;i<4;i++){
      const a=turn+i*1.62,r=size*.142;
      const xx=x+r*Math.cos(a),yy=y+r*Math.sin(a);
      const light=f*(.29+.63*k+.087*Math.sin(12*t+i*4));
      stamp(c,'spark_02',gold,xx,yy,size*.79,size*.68,a-.42,light);
      stamp(c,'spark_02',hot,xx,yy,size*.75,size*.66,a-.42,light);
    }
    stamp(c,'smoke_01',hot,x,y,size,size,-turn,k);
    stamp(c,'flare_01',gold,x,y,138+241*k,105+138*k,0,f*(.14+.83*k));
    stamp(c,'scorch_03',hot,x,y,size*.9,size*.87,-turn,k*k);
    stamp(c,'fire_01',hot,x,y,46,43,turn,k**4);
  };

  // 실버 화염의 48장 명암과 투명도를 유지하고 그을린 금빛으로 채색한다.
  let fire=null;
  function heatSheet(){
    if(fire)return fire;
    const src=fsSheet('silv');if(!src)return null;
    const cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;
    const g=cv.getContext('2d');g.drawImage(src,0,0);
    const pixels=g.getImageData(0,0,cv.width,cv.height),d=pixels.data;
    // 불꽃의 바깥은 구릿빛, 속은 누런 백열로 바꾸고 낱장 경계의 연기만 감쇠한다.
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      const x=(i/4)%96,y=((i/4/cv.width)|0)%192,l=d[i+1];
      d[i]=l*1.24;d[i+1]=l*.99-19;d[i+2]=l*.66-54;
      d[i+3]*=Math.min(1,x/10,(95-x)/10,y/19,(191-y)/9);
    }
    g.putImageData(pixels,0,0);
    return fire=cv;
  }
  R.gx_nf41_plume=(c,o,q,t)=>{
    const sheet=heatSheet();if(!sheet)return;
    for(const b of o.jets){
      const v=t-b.d;
      if(v<=0||v>=b.life)continue;
      const u=v/b.life,up=1-(1-sat(v/.32))**3,down=sat((1-u)*1.88);
      const s=(.18+.82*up)*(.38+.62*down),a=sat(v/.078)*sat(down*1.48);
      const frame=(b.ph+Math.floor(v*b.rate))%48;
      const w=b.w*s,h=b.h*s,dx=b.dx*(1-Math.exp(-4*v)),dy=b.dy-28*v;
      c.save();c.translate(o.x+dx,o.y+dy);c.rotate(b.ang*(.33+.67*up));
      c.globalAlpha=a*.97;c.globalCompositeOperation='source-over';
      c.drawImage(sheet,(frame%8)*96,(frame>>3)*192,96,192,-w/2,-h*.96,w,h);
      c.globalCompositeOperation='lighter';c.globalAlpha=a*.3;
      c.drawImage(sheet,(frame%8)*96,(frame>>3)*192,96,192,-w/2,-h*.96,w,h);
      c.restore();
    }
  };
  function erupt(x,y){
    fuShake(1);hitStopFx(84);
    // 밝은 틈이 먼저 벌어지고, 좌우로 길게 뻗은 열풍이 지면을 벗어난다.
    kS('scorch_03',hot,x,y-39,236,0,.29,{s0:29,ease:5,a:.97,fout:.22});
    kS('flare_01',gold,x,y-31,512,0,.54,{s0:94,a:.93,fout:.43,ease:6});
    kS('smoke_01',gold,x,y-27,412,0,.51,{s0:38,sy:.55,a:.83,fout:.39,ease:5});
    kS('scorch_02',soot,x,y+5,546,0,1.18,{ground:1,sy:.45,s0:66,blend:'source-over',a:.94,fout:.58,ease:5});
    kS('smoke_08',ochre,x,y+5,635,.03,.99,{ground:1,sy:.45,s0:62,a:.62,ease:5,fin:.06,fout:.73});
    for(const side of [-1,1]){
      kS('spark_02',hot,x+side*21,y-37,203,0,.22,{sx:1.38,sy:.76,s0:45,ang:side*.32,vx:side*231,ease:5,a:.93,fout:.16});
      kS('smoke_01',hot,x,y+5,289,.025,.49,{ground:1,sy:.45,sx:1.85,vx:side*1570,drag:3.8,s0:41,a:.93,ease:5,fout:.32});
      for(let i=0;i<7;i++){
        const u=(i-3)/3,d=.032+rnd(0,.042),vx=side*(1680-760*u*u),vy=465*u;
        kS('smoke_01',i%2?gold:hot,x,y+5,191,d,.53,
          {ground:1,sy:.45,sx:1.51,vx,vy,drag:3.52,s0:39,a:.88,fin:.04,fout:.29,ease:4});
        kS('smoke_08',i%2?'#865427':'#5b4231',x,y+5,216,d+.044,.91,
          {ground:1,sy:.45,vx:vx*.68,vy:vy*.91,drag:3.51,s0:47,fin:.06,fout:.6,a:.72});
      }
    }
    // 뒤따르는 검은 기둥 안에서 황염이 높이와 시차를 달리해 솟는다.
    const jets=[];
    for(let i=-5;i<=5;i++){
      const u=i/5,d=.093+Math.abs(u)*.089+rnd(0,.078);
      jets.push({d,life:1.16-d-rnd(0,.16),dx:u*115+rnd(-13,13),dy:rnd(-24,14),ang:u*.51+rnd(-.13,.13),
        w:rnd(92,136),h:(1-.54*Math.abs(u))*rnd(220,319),ph:(i+5)*4,rate:rnd(27,38)});
      kS(i%2?'smoke_07':'smoke_08',i%3?'#080609':'#281c18',x+u*44,y-48,243-Math.abs(u)*79,d-.05,1.18-d,
        {blend:'source-over',s0:63,ang:i,spin:u*1.4,vx:u*106,vy:-305+121*Math.abs(u),drag:1.1,fin:.13,fout:.42,a:.98});
    }
    add({k:'gx_nf41_plume',x,y,jets,dur:1.16,t:3});
    kS('smoke_01',gold,x,y-36,299,.125,.93,{s0:48,a:.7,fin:.14,fout:.52});
    for(let i=0;i<6;i++){
      const u=(i-2.5)/2.5;
      kS('smoke_08',soot,x+u*56,y-128,159,.21,.94,
        {blend:'source-over',s0:49,vx:u*62,vy:-105,spin:u,fin:.24,fout:.39,a:.89});
    }
    for(let i=0;i<9;i++){
      const u=rnd(-1,1);
      kS('dirt_01',gold,x,y-18,rnd(15,29),.09+rnd(0,.19),.77,
        {vx:u*417,vy:rnd(-425,-223),g:641,drag:.95,spin:3*u,ang:i,a:.71,fout:.39});
    }
    for(let i=-2;i<=2;i++){
      const d=.307+rnd(0,.137);
      kS('smoke_07','#070609',x+i*32,y-97,189,d,1.19-d,
        {blend:'source-over',s0:71,spin:i*.54,vx:23*i,vy:-162,fin:.15,fout:.33,a:.98});
      kS('smoke_01',ochre,x+i*34,y-48,141,d,1.14-d,{s0:54,spin:i,vy:-94,fin:.12,fout:.33,a:.68});
    }
  }
  FD.gx_nf41=()=>{
    const t=fdT(),x=p.x+clamp(t.x-p.x,-103,103),y=p.y+clamp(t.y-p.y,-72,184),r=183*FK;
    const bits=Array.from({length:45},(_,i)=>({
      i:i%3,a:i*2.4+rnd(-.24,.24),d:i*.024-.23,r:rnd(184,277),
      life:rnd(.57,.86),lift:rnd(6,39),w:rnd(148,223),th:rnd(48,76)
    }));
    add({k:'gx_nf41_mass',x,y,bits,dur:hit,t:3});
    kS('scorch_03',soot,x,y+7,355,0,hit,{ground:1,sy:.45,blend:'source-over',s0:90,a:.89,fin:.38});
    for(let i=0;i<11;i++){
      const a=i*2.4,dx=221*Math.cos(a),dy=109*Math.sin(a),d=.084*i,T=Math.min(.81,lock-d);
      kS('smoke_08',soot,x+dx,y+dy+5,78,d,T,
        {ground:1,sy:.45,blend:'source-over',vx:-dx/T,vy:-dy/T,s0:194,fin:.14,fout:.13,a:.92,ease:1});
    }
    for(let i=0;i<8;i++)fdPull(x,y,r,.03+.018*i,.21+i*.17);
    fdHit(x,y,r,1.39,12*FP,gold);
    at(hit,()=>erupt(x,y));
    fdHit(x,y,r,hit+.085,88*FP,gold);
  };
})();
