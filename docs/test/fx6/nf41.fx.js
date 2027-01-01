// 뉴트론 코어 — 비산하던 흙과 쇳가루까지 눌러 담은 뒤 지표면을 쓸어낸다.
(()=>{
  const gold='#eed690',hot='#fff2c3',ochre='#ad7743',rock='#1a1518';
  const lock=1.51,hit=1.63,sat=v=>clamp(v,0,1);
  function stamp(c,name,col,x,y,w,h,angle,a,dark=false){
    if(a<.01)return;
    const im=kTint(name,col);
    if(!im)return;
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalCompositeOperation=dark?'source-over':'lighter';
    c.globalAlpha=sat(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore();
  }
  R.gx_nf41_mass=(c,o,q,age)=>{
    // 같은 시계로 핵의 맥동, 부유물의 회전과 낙하까지 동시에 정지.
    const t=Math.min(age,lock),form=sat(t/.67),press=sat((t-.64)/.87);
    const k=press*press*(3-2*press),x=o.x,y=o.y-14-33*form+18*k;
    const size=(24+70*form)*(1-.74*k),f=sat(t/.3);
    stamp(c,'smoke_07',ochre,x,y,201+81*form,194,0,.66*f);
    stamp(c,'smoke_01',gold,x,y,140+98*k,126+77*k,-t,.64*f);
    stamp(c,'scorch_03',gold,x,y,size*1.68,size*1.68,t,.76*f);
    for(const b of o.bits){
      const u=(t-b.d)/b.life;
      if(u<=0||u>=1)continue;
      const r=1-u*u,px=x+b.dx*r,py=y+(b.dy+o.y-y)*r-b.lift*Math.sin(u*Math.PI);
      const a=sat(u*5)*sat(r*5),s=b.s*(.7+.4*r),angle=b.a+b.spin*u;
      if(b.dust){
        stamp(c,'dirt_01',gold,px,py,s,s*.75,angle,.45*a);
        stamp(c,'smoke_01',ochre,px,py,s*1.65,s,angle,.79*a);
      }else{
        stamp(c,'smoke_07',gold,px,py,s*1.9,s*1.62,angle,.6*a);
        R.kImg(c,{img:b.img,x:px,y:py,w:s*.68,h:s,dur:1,ang:angle,a},0,0);
      }
    }
    const turn=t*1.9,glow=.6+.4*Math.sin(t*21);
    stamp(c,'fire_01',gold,x,y,size*1.47,size*1.42,turn,.94*f);
    for(let i=0;i<4;i++){
      stamp(c,'fire_01',rock,x,y,size*1.1,size*1.05,i-turn,f,true);
    }
    stamp(c,'scorch_03',ochre,x,y,size*1.18,size*1.16,-turn,f*(.36+.24*glow));
    stamp(c,'smoke_01',gold,x,y,size*1.22,size*1.12,turn*1.6,f*(.45+.43*k));
    stamp(c,'flare_01',gold,x,y,115+177*k,90+117*k,0,f*(.24+.72*k));
    stamp(c,'scorch_03',hot,x,y,size*.83,size*.8,-turn,k);
    stamp(c,'fire_01',hot,x,y,32,29,turn,k*k);
  };
  FD.gx_nf41=()=>{
    const t=fdT(),x=p.x+clamp(t.x-p.x,-125,125),y=p.y+clamp(t.y-p.y,-203,213),r=183*FK;
    const bits=Array.from({length:48},(_,i)=>{
      const a=i*2.4+rnd(-.19,.19),d=i*.023,L=rnd(93,201),dust=i%3===0;
      return {a,d,img:'sshard'+i%4,dx:Math.cos(a)*L,dy:Math.sin(a)*L*.54,lift:rnd(18,65),
        life:Math.min(rnd(.54,.82),lock-d+(i%4===0?.04:0)),spin:rnd(-5,5),dust,s:dust?rnd(25,44):rnd(7,17)};
    });
    add({k:'gx_nf41_mass',x,y,bits,dur:hit,t:3});
    kS('scorch_03',rock,x,y+7,270,0,hit,{ground:1,sy:.45,blend:'source-over',s0:90,a:.8,fin:.4});
    // 바닥 먼지의 도착 시점을 좁혀 끝으로 갈수록 유입량을 늘린다.
    for(let i=0;i<18;i++){
      const a=i*2.4,L=rnd(134,207),dx=L*Math.cos(a),dy=L*Math.sin(a)*.51;
      const d=.064*i,T=Math.min(.78,lock-d);
      kS(i%2?'smoke_08':'smoke_01',i%2?ochre:gold,x+dx,y+dy+5,54,d,T,
        {ground:1,sy:.45,vx:-dx/T,vy:-dy/T,s0:138,fin:.16,fout:.1,a:i%2?.47:.78,ease:1});
    }
    for(let i=0;i<8;i++)fdPull(x,y,r,.03+.018*i,.24+i*.17);
    fdHit(x,y,r,1.42,12*FP,gold);
    at(hit,()=>{
      fuShake(.93);hitStopFx(45);
      kS('scorch_03',hot,x,y-29,151,0,.22,{s0:17,ease:5,a:.96,fout:.17});
      kS('flare_01',gold,x,y-24,372,0,.36,{s0:38,a:.89,fout:.28,ease:6});
      kS('smoke_01',gold,x,y-19,316,0,.47,{s0:30,sy:.51,a:.86,fout:.37,ease:5});
      kS('scorch_02','#261b14',x,y+5,384,0,1.11,{ground:1,sy:.45,s0:66,blend:'source-over',a:.86,fout:.7,ease:5});
      kS('smoke_08',ochre,x,y+5,432,.03,.93,{ground:1,sy:.45,s0:62,a:.61,ease:5,fin:.06,fout:.74});
      kS('smoke_01',gold,x,y+5,386,.04,.71,{ground:1,sy:.45,s0:95,a:.51,ease:4,fin:.09,fout:.48});
      // 앞선 열기는 얇고 빠르게, 뒤따르는 분진은 낮게 구르며 느려진다.
      for(let i=0;i<16;i++){
        const a=i*TAU/16+rnd(-.14,.14),v=rnd(670,990),d=rnd(0,.044);
        const vx=v*Math.cos(a),vy=v*Math.sin(a)*.51;
        kS('smoke_01',i%3?gold:hot,x,y+5,158,d,.47,
          {ground:1,sy:.45,vx,vy,drag:3.7,s0:28,a:.96,fin:.024,fout:.29,ease:4});
        kS('smoke_08',i%2?'#775434':ochre,x,y+5,rnd(124,197),d+.035,rnd(.78,1),
          {ground:1,sy:.45,vx:vx*.8,vy:vy*.8,drag:3.5,s0:39,fin:.055,fout:.63,a:.53});
        kS('dirt_01',i%3?gold:rock,x,y-24,rnd(20,41),d,.61,
          {blend:i%3?'lighter':'source-over',vx:vx*.72,vy:vy*.67-rnd(18,160),drag:2.8,
           g:370,spin:rnd(-7,7),ang:a,s0:13,a:.66,fout:.38});
      }
      for(const dir of [-1,1]){
        kS('fire_01',gold,x,y+4,172,0,.32,{ground:1,sy:.45,sx:1.55,s0:18,vx:dir*650,drag:4.5,a:.67,fout:.27});
        kS('smoke_07',hot,x,y-15,209,.025,.37,{sy:.14,vx:dir*828,drag:3.6,a:.89,fout:.31,s0:71});
      }
    });
    fdHit(x,y,r,hit+.06,88*FP,gold);
  };
})();
