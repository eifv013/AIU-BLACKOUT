(()=>{
  // 보일링 시 — 진행은 지면의 축, 물벽과 증기의 높이는 항상 화면의 위쪽.
  const deep='#021223',sea='#087d89',foam='#e1f4f2',mist='#d1e2e5';
  const sat=v=>clamp(v,0,1),span=.88;
  const front=(range,u)=>12+(range-12)*u*(1.22-.22*u);
  const half=u=>51+75*u;
  const stamp=(c,tex,col,x,y,w,h,f)=>{
    const im=kTint(tex,col);
    if(!im||f<.01)return;
    c.globalAlpha=sat(f);
    c.drawImage(im,x-w*.5,y-h*.5,w,h);
  };
  // 소용돌이의 어두운 속과 꺾이는 물살을 기존 질감으로 한 번만 합성한다.
  const swirls=[];
  function eddy(i){
    if(swirls[i])return swirls[i];
    if(!kTint('smoke_07',deep)||!kTint('smoke_08',deep)||!kTint('flame_04',sea)||!kTint('flame_01',sea))return null;
    const cv=document.createElement('canvas');
    cv.width=cv.height=200;
    const g=cv.getContext('2d');
    g.translate(100,100);g.rotate(i*1.37);
    stamp(g,'smoke_08','#031a32',0,0,175,151,1);
    stamp(g,'smoke_07','#06394e',3,-6,142,155,.93);
    g.globalCompositeOperation='source-atop';
    for(let j=0;j<3;j++){
      g.rotate(1.95+i*.14);
      stamp(g,'smoke_08',j===0?'#0a5368':'#031b32',11,-23,131,89,.9);
      stamp(g,j%2?'flame_01':'flame_04','#55b8c3',7,-16,155,113,.97);
    }
    stamp(g,'smoke_07',deep,-4,3,68,59,.73);
    return swirls[i]=cv;
  }

  // 한 번의 쇄도 안에 큰 너울과 작은 소용돌이가 서로 다른 속도로 돈다.
  R.gx_nf27_surge=(c,o,q,t)=>{
    const f=sat(t/.16)*sat((o.dur-t)/.27);
    if(f<.01)return;
    const {dx,dy,range}=o,lead=sat(t/span),back=sat((t-.58)/span);
    const head=front(range,lead),tail=front(range,back)*.79;
    const depth=head-tail,wide=half(lead),roll=t*6.4+o.phase;
    c.save();c.translate(o.x,o.y+6);c.globalCompositeOperation='source-over';
    // 후미가 밀려올 때까지 선두와 후미 사이의 수면은 끊기지 않는다.
    for(let i=0;i<5;i++){
      const v=i*.25,d=tail+v*depth,s=12*Math.sin(roll*.6+i*1.35);
      c.save();c.translate(dx*d-dy*s,dy*d+dx*s-11);
      c.rotate(o.a+.18*Math.sin(roll+i));
      stamp(c,i%2?'smoke_08':'smoke_07',deep,0,0,130+depth*.62,wide*(1.88+v*.67),f);
      c.restore();
    }
    for(const m of o.currents){
      const u=m.u+.08*Math.sin(roll+m.p),d=tail+depth*u;
      const s=wide*(m.v*(.64+.33*u)+.13*Math.cos(roll*.8+m.p));
      const w=m.w*(.6+.47*lead),h=w*(.66+.13*Math.sin(roll+m.p));
      const tex=eddy(m.tex);
      if(!tex)continue;
      c.save();c.translate(dx*d-dy*s,dy*d+dx*s-12-14*Math.cos(roll+m.p));
      c.rotate(m.p+t*m.spin);c.globalAlpha=f*.91;c.drawImage(tex,-w*.625,-h*.625,w*1.25,h*1.25);c.restore();
    }

    // 물마루는 부분마다 솟는 높이와 기울기가 다르고, 정점을 넘으면 앞쪽으로 뒤집힌다.
    for(const m of o.breakers){
      const u=(t-m.start)/m.life;
      if(u<=0||u>=1)continue;
      const lift=sat(u/.43),fall=sat((u-.43)/.57),pour=fall*fall;
      const h=m.h*lift*(2-lift)*(1-pour),b=f*sat(u*6)*sat((1-u)*5);
      const s=wide*m.v+m.drift*(u-.35);
      const d=tail+depth*m.u+13*Math.sin(m.p+u*3)-Math.max(0,-dy)*36*lead;
      const x=dx*d-dy*s,y=dy*d+dx*s;
      const travel=m.travel*(1-.65*sat((Math.abs(x)-101)/65));
      const thrust=travel*fall,X=x+dx*thrust,Y=y+dy*thrust-h;
      const w=m.w*(.62+.52*lift);
      c.save();c.translate((x+X)*.5,(y+Y)*.5);
      c.rotate(m.tilt*(1-u*1.5));
      stamp(c,'smoke_07','#031729',0,7,w*1.47,h+69,b);
      stamp(c,'smoke_08','#07354b',0,-6,w*1.33,h+64,b);
      c.rotate(m.spin*u);
      stamp(c,'flame_04','#49aeb7',0,0,w*1.37,w*1.03,b*.95);
      stamp(c,'flame_01','#70bec6',w*.09,0,w*1.1,w*.89,b*.9);
      c.restore();
      // 무너지는 물마루의 안쪽에도 짙은 물을 남겨 물보라와 몸통을 잇는다.
      const curl=Math.sin(fall*Math.PI);
      stamp(c,'smoke_07','#0b4258',X-dx*thrust*.3,Y+14,w*1.32,72+curl*28,b);
      c.save();c.translate(X,Y);c.rotate(m.tilt+o.a+Math.PI/2+m.spin*.22*fall);
      stamp(c,'smoke_08','#207489',0,5,w*1.24,54,b);
      stamp(c,'flame_04','#89cdd3',0,4,w*1.29,78,b*.98);
      const froth=b*sat((u-.16)*4);
      stamp(c,'smoke_08','#81b8c0',0,1,w*.97,21+fall*29,froth*.83);
      stamp(c,'smoke_03','#c4eceb',0,0,w,29+fall*18,froth);
      stamp(c,'fire_01','#d3f3f4',w*.08,0,w*.78,32+curl*26,froth*.83);
      stamp(c,'dirt_03',foam,0,0,w*.86,21+fall*25,froth);
      c.restore();

      // 부서진 마루에서 떼어 낸 물보라는 솟은 자리에서 앞쪽으로 포물선을 그린다.
      const v=sat((u-.35)/.65);
      if(v>0){
        const arc=4*v*(1-v),reach=travel*v*1.36;
        const room=sat((310+y+dy*reach-m.h*(1-v))/68);
        const px=x+dx*reach,py=y+dy*reach-m.h*(1-v)-m.spray*arc*room;
        stamp(c,'smoke_03','#caecee',(px+X)*.5,(py+Y)*.5,w*.8,54,arc*b*.84);
        stamp(c,'dirt_01',foam,px,py,w*(.4+.81*v),30+v*54,arc*b);
        stamp(c,'dirt_03',foam,X+dx*19*fall,Y+dy*19*fall,w*.78,36+curl*22,arc*b);
        for(const drop of m.drops){
          const lateral=drop.side*v,forward=reach*drop.speed;
          const Xd=x+dx*forward-dy*lateral,Yd=y+dy*forward+dx*lateral-m.h*(1-v)-drop.up*arc*room;
          stamp(c,'fire_01',foam,Xd,Yd,drop.size,drop.size*1.3,arc*b);
        }
      }
    }
    c.restore();
  };

  // 명중할 때마다 지면에 고정된 증기. 이웃한 충돌은 기둥 하나로 합쳐 밀도를 유지한다.
  R.gx_nf27_steam=(c,o,q,t)=>{
    const rise=1-Math.pow(1-sat(t/.235),3),fade=sat((o.dur-t)/.37),f=sat(t/.065)*fade;
    c.save();c.translate(o.x,o.y+5);c.globalCompositeOperation='source-over';
    for(let i=0;i<4;i++){
      const v=i/3,drift=Math.sin(t*7+o.ph+v*2)*v*10;
      const w=(52+v*38)*(1+.45*t),z=(9+v*86)*rise+t*20;
      stamp(c,i%2?'smoke_07':'smoke_08',mist,drift,-z,w,58+v*25,f*.91);
    }
    stamp(c,'smoke_04','#fafdfc',0,-rise*47,59,rise*132,f*.97);
    c.restore();
  };

  FD.gx_nf27=()=>{
    const {a}=fdT(),dx=Math.cos(a),dy=Math.sin(a),x=p.x,y=p.y;
    const range=Math.min(241,176/Math.max(.01,Math.abs(dx))),power=FP*(window.__sgPow||1);
    for(let i=0;i<5;i++){
      const b=TAU*i/5,X=x+Math.cos(b)*28,Y=y+7+Math.sin(b)*13;
      kS('smoke_08',deep,X,Y,173,i*.03,1.3,{ground:1,sy:.45,blend:'source-over',s0:15,fin:.2,fout:.7});
      kS('smoke_07','#09364c',X,Y,103,.03+i*.033,.69,
        {blend:'source-over',s0:20,vy:-44,fin:.17,fout:.25});
      kS('flame_01','#358b99',X,Y,76,.06+i*.03,.49,{s0:17,vy:-53,fin:.18,fout:.27,a:.46});
    }
    const currents=Array.from({length:17},(_,i)=>({
      u:(i+.5)/17,v:((i*.618)%1)*2-1,p:rnd(0,TAU),tex:i%5,
      spin:rnd(1.9,3.6)*(i%2?1:-1),w:rnd(113,169)
    }));
    const breakers=Array.from({length:23},(_,i)=>({
      start:i*.046+rnd(-.05,.04),life:rnd(.39,.56),p:rnd(0,TAU),
      u:i%3===0?rnd(.18,.69):rnd(.72,1),v:((i*.382+.43)%1)*1.86-.93,
      h:rnd(39,82),w:rnd(71,122),tilt:rnd(-.62,.62),spin:rnd(1.35,3.1)*(i%2?1:-1),
      travel:rnd(29,58),drift:rnd(-34,34),spray:rnd(26,53),
      drops:Array.from({length:6},()=>({side:rnd(-53,53),speed:rnd(.69,1.55),up:rnd(19,67),size:rnd(5,13)}))
    }));
    add({k:'gx_nf27_surge',x,y,a,dx,dy,range,phase:rnd(0,TAU),currents,breakers,delay:.25,dur:1.56,t:3});
    // 타격 주기는 수면과 독립적으로 유지한다.
    for(let j=0;j<3;j++){
      const hit=new Set(),plumes=[];
      at(.31+j*.29,()=>{
        for(let i=1;i<=10;i++){
          const u=i/10,lo=front(range,u-.1),hi=front(range,u);
          at(u*span-.02,()=>{
            for(const e of live()){
              if(hit.has(e))continue;
              const X=e.x-x,Y=e.y-y,w=half(u),s=Y*dx-X*dy,r=e.r||0;
              if(Math.abs(s)>w+r)continue;
              const l=X*dx+Y*dy+14*Math.min(1,s*s/(w*w));
              if(l<lo-12-r||l>hi+5+r)continue;
              hit.add(e);
              if(plumes.length<10&&!plumes.some(m=>Math.hypot(e.x-m.x,e.y-m.y)<42)){
                plumes.push({x:e.x,y:e.y});
                add({k:'gx_nf27_steam',x:e.x,y:e.y,dur:.68,ph:rnd(0,TAU),t:3});
              }
              damage(e,(j===2?40:30)*power,sea);
              const push=(j===2?30:15)*(e.type==='boss'?.1:e.elite?.5:1);
              e.x+=dx*push;e.y+=dy*push;
            }
          });
        }
      });
    }
    // 서로 포개진 넓은 안개가 지면을 따라 한 층으로 흐른다.
    const D=range*.55,X=x+dx*D,Y=y+dy*D+7;
    const W=322+Math.abs(dx)*82,H=range*Math.abs(dy)+155*Math.abs(dx);
    kS('smoke_07','#afc9d0',X,Y,490,1.62,1.16,
      {ground:1,sy:.45,sx:W/390,blend:'source-over',s0:342,vx:-dx*26,vy:-dy*23,a:.59,fin:.32,fout:.45});
    for(let i=0;i<8;i++){
      const v=i/7-.5;
      kS(i%2?'smoke_07':'smoke_08',mist,X+v*dx*60+18*Math.sin(i*2.3),Y+v*H,236,
        1.64+rnd(0,.11),1.04,{ground:1,sy:.45,sx:W/226,blend:'source-over',s0:195,
        vx:-dx*24+rnd(-21,21),vy:-dy*23-6,a:.41,fin:.31,fout:.45});
    }
  };
})();
