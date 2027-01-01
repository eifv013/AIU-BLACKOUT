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
  // 겹쳐도 발광하지 않는 검푸른 물살. 아래는 검게 잠기고 위로 갈수록 빛이 비친다.
  const water=[];
  function face(i){
    if(water[i])return water[i];
    if(!kTint('sband1',sea)||!kTint('smoke_07',deep)||!kTint('smoke_08',deep))return null;
    const cv=document.createElement('canvas');
    cv.width=112;cv.height=144;
    const g=cv.getContext('2d');
    stamp(g,'smoke_07',deep,56,77,154,164,1);
    stamp(g,'smoke_08','#041e33',56,66,135,156,1);
    stamp(g,'smoke_07','#06263d',55,64,121,143,.96);
    g.globalCompositeOperation='source-atop';
    stamp(g,'smoke_08','#0c5266',55,38,160,107,.82);
    stamp(g,'flame_04','#46adb0',49+i*5,68,107,162,.77);
    for(let n=0;n<6;n++){
      g.save();g.translate(12+n*17,50+12*Math.cos(n+i));g.rotate(1.34+.32*Math.sin(3*n+i));
      stamp(g,n%2?'sband0':'sband1',n%3?'#287087':'#010e1c',0,0,106,17+n*4,.55);
      g.restore();
    }
    water[i]=cv;
    return cv;
  }

  R.gx_nf27_surge=(c,o,q,t)=>{
    const u=sat(q),f=sat(t/.105)*sat((span-t)/.16),w=half(u),D=front(o.range,u);
    if(f<.01)return;
    const {dx,dy,j}=o,phase=7*t+j*2.3,H=(57+6*j)*f;
    c.save();c.translate(o.x+dx*D,o.y+dy*D+5);
    c.globalCompositeOperation='source-over';
    // 먼저 물벽의 밑동을 포개고 같은 높이의 물마루만 따로 그린다.
    for(let i=-5;i<=5;i++){
      const v=i*.2,s=v*w,l=-v*v*14+5*Math.sin(phase+i*1.6);
      const x=dx*l-dy*s,y=dy*l+dx*s,z=H*(1-.28*v*v)*(.98+.14*Math.sin(phase+i*1.31));
      const b=(1-.48*v*v)*f,B=52+w*.35;
      const lip=5+6*Math.sin(phase*1.4+i*.7),X=x+dx*lip,Y=y+dy*lip-z;
      const a=o.peaks[i+5];
      a.x=X;a.y=Y;a.b=b;
      const body=face((i+5+j)%4);
      if(body){
        c.globalAlpha=b;
        c.drawImage(body,(x+X-B)*.5,Y-13,B,z+36);
      }
      stamp(c,'smoke_07','#010e1f',x,y-4,B*1.2,45,b*.79);
      stamp(c,'flame_02','#52a5ae',X,Y+z*.42,39,z*1.3,b*.72);
      stamp(c,'smoke_08','#187084',X,Y+8,B*.85,39,b*.79);
    }
    for(let i=0;i<11;i++){
      const {x,y,b}=o.peaks[i],s=(t*2.45+i*.372)%1;
      const width=27+w*.21;
      c.save();c.translate(x,y);
      c.rotate(o.a+Math.PI/2+.27*Math.sin(phase+i));
      stamp(c,'sband1','#98cacc',0,0,width*1.45,23,.79*b);
      stamp(c,'dirt_03',foam,0,0,width*1.17,20,b);
      c.restore();
      const lift=4*s*(1-s);
      stamp(c,'dirt_01',foam,x+dx*13*s,y+dy*13*s-16*lift,width,27,lift*b);
      stamp(c,'smoke_03',foam,x,y-2,width*.92,21,b*.88);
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
      kS('flame_02','#358b99',X,Y,76,.06+i*.03,.49,{s0:17,vy:-53,fin:.18,fout:.27,a:.46});
    }
    for(let j=0;j<3;j++){
      const hit=new Set(),plumes=[];
      at(.31+j*.29,()=>{
        add({k:'gx_nf27_surge',x,y,a,dx,dy,j,range,dur:span,t:3,peaks:Array.from({length:11},()=>({}))});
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
    // 물이 빠지는 뒤를 따라 낮은 흰 김이 1초 동안 흩어진다.
    for(let i=0;i<10;i++){
      const u=(i+.5)/10,s=(i%2?1:-1)*half(u)*rnd(.18,.78),D=front(range,u);
      const X=x+dx*D-dy*s,Y=y+dy*D+dx*s+8;
      kS('smoke_07',deep,X,Y,181,.3+u*.71,1.5-u*.27,
        {ground:1,sy:.45,blend:'source-over',s0:35,a:.8,fin:.22,fout:.55});
      kS(i%2?'smoke_07':'smoke_08',mist,X,Y,rnd(155,211),1.69+u*.08,1,
        {ground:1,sy:.45,blend:'source-over',s0:70,vx:-dx*49+rnd(-24,24),vy:-dy*48-9,a:.71,fin:.2,fout:.39});
    }
  };
})();
