(()=>{
  // 보일링 시 — 수면의 진행 방향과 김이 솟는 수직 방향을 분리한다.
  const deep='#031426',sea='#087d89',foam='#bcf6ee',mist='#d1eee9';
  const sat=v=>clamp(v,0,1),span=.96;
  const front=(range,u)=>12+(range-12)*u*(1.22-.22*u);
  const half=u=>51+75*u;
  const stamp=(c,tex,col,x,y,w,h,f,mode='lighter')=>{
    const im=kTint(tex,col);
    if(!im||f<.01)return;
    c.globalCompositeOperation=mode;c.globalAlpha=sat(f);
    c.drawImage(im,x-w*.5,y-h*.5,w,h);
  };
  R.gx_nf27_surge=(c,o,q,t)=>{
    const u=sat(q),f=sat(t/.12)*sat((span-t)/.175),w=half(u),D=front(o.range,u);
    const {dx,dy,j}=o,H=(56+10*j)*f,phase=9*t+j*2.3;
    if(f<.01)return;
    c.save();c.translate(o.x+dx*D,o.y+dy*D+6);
    // 가장자리는 뒤처지고, 물마루는 옆으로 구르며 앞쪽으로 무너진다.
    for(let i=-4;i<=4;i++){
      const v=i*.25,s=v*w,l=-v*v*12+9*Math.cos(phase+i*1.6)+5*Math.sin(phase*.8+i*.83);
      const x=dx*l-dy*s,y=dy*l+dx*s,z=H*(1-.35*v*v)*(.82+.22*Math.sin(phase*1.4+i*2.1));
      const b=(.33+.67*(1-v*v))*f,B=w*.58+25;
      stamp(c,'smoke_07',deep,x-dx*14,y-dy*14-z*.36,B*1.6,z+70,.94*b,'source-over');
      stamp(c,'smoke_08','#09647b',x-dx*10,y-dy*10-z*.47,B*1.44,z+39,.65*b);
      stamp(c,'sband0','#127b8c',x-dx*13,y-dy*13-z*.33,B*1.12,z*.99,.56*b);
      stamp(c,'flame_04','#259caa',x+dx*6,y+dy*6-z*.42,B*.92,z*1.4,.73*b);
    }
    for(let i=-4;i<=4;i++){
      const v=i*.25,s=v*w,l=-v*v*12+9*Math.cos(phase+i*1.6)+5*Math.sin(phase*.8+i*.83);
      const z=H*(1-.35*v*v)*(.82+.22*Math.sin(phase*1.4+i*2.1));
      const b=(1-.56*v*v)*f,B=w*.53+27;
      const roll=(t*2.7+(i+4)*.36)%1,curl=.5-.5*Math.cos(TAU*roll),lip=l+11*curl;
      c.save();c.translate(dx*lip-dy*s,dy*lip+dx*s-z*.77);
      c.rotate(o.a+Math.PI/2+v*.16+.32*Math.sin(phase+i));
      stamp(c,'sband1','#22bdb8',0,8,B*1.19,48,.54*b);
      stamp(c,i%2?'sband0':'sband1',foam,(curl-.5)*13,0,B*.87,14+curl*17,.58*b,'source-over');
      stamp(c,'dirt_03',mist,0,-curl*11,B*.89,36+curl*27,.68*b,'source-over');
      c.restore();
      // 잔물보라는 진행 방향으로 튀었다가 중력에 따라 물벽 앞으로 떨어진다.
      stamp(c,'dirt_01',foam,dx*(lip+18*roll)-dy*s,dy*(lip+18*roll)+dx*s-z*(.8+1.9*roll-2.6*roll*roll),
        B*.85,43+23*roll,b*Math.sin(roll*Math.PI)*.74);
    }
    c.restore();
  };

  const steam=(x,y,j)=>{
    const h=88+j*22;
    kS('smoke_08','#83cecd',x,y,h*.8,0,.37,{anc:.86,sy:1.35,sx:.65,vy:-46,s0:15,a:.73,fin:.055,fout:.25});
    kS('smoke_04',mist,x,y-14,h,.035,.56,{anc:.85,sx:.54,vy:-84,vx:rnd(-18,18),s0:24,a:.92,fin:.11,fout:.34});
    kS('smoke_07',mist,x,y-52,h*.76,.12,.53,{blend:'source-over',s0:20,vy:-87,spin:.58,a:.56,fin:.17,fout:.34});
    kS('dirt_03',foam,x,y-21,75,0,.35,{vy:-208,g:740,s0:12,a:.82,fout:.24});
  };

  FD.gx_nf27=()=>{
    const {a}=fdT(),dx=Math.cos(a),dy=Math.sin(a),x=p.x,y=p.y;
    const range=Math.min(246,176/Math.max(.01,Math.abs(dx))),power=FP*(window.__sgPow||1);
    for(let i=0;i<5;i++){
      const b=TAU*i/5,X=x+Math.cos(b)*28,Y=y+7+Math.sin(b)*13;
      kS('smoke_08',deep,X,Y,183,i*.036,1.36,{ground:1,sy:.45,blend:'source-over',s0:18,fin:.22,fout:.78});
      kS('sband0',sea,X,Y,117,.11+i*.04,.67,{ground:1,sy:.45,s0:13,fin:.18,fout:.32,vy:-19});
      kS('smoke_08','#0f8f9c',X,Y,100,.04+i*.034,.59,{s0:21,vy:-51,fin:.21,fout:.29,a:.49});
      kS('dirt_03',foam,X,Y,42,.16+i*.05,.45,{s0:10,vy:-119,g:375,a:.72,fin:.12,fout:.24});
    }
    // 같은 파도의 이동 구간을 나눠 조사한다. 밀린 적도 다음 파도에 다시 닿을 수 있다.
    for(let j=0;j<3;j++){
      const d=.34+j*.295,hit=new Set();
      const plumes=[];
      at(d,()=>{
        add({k:'gx_nf27_surge',x,y,a,dx,dy,j,range,dur:span,t:3});
        for(let i=1;i<=10;i++){
          const u=i/10,lo=front(range,u-.1),hi=front(range,u);
          at(u*span-.018,()=>{
            for(const e of live()){
              if(hit.has(e))continue;
              const X=e.x-x,Y=e.y-y,w=half(u),s=Y*dx-X*dy,r=e.r||0;
              if(Math.abs(s)>w+r)continue;
              const l=X*dx+Y*dy+12*Math.min(1,s*s/(w*w));
              if(l<lo-12-r||l>hi+5+r)continue;
              hit.add(e);
              if(plumes.length<3&&!plumes.some(m=>Math.hypot(e.x-m.x,e.y-m.y)<37)){
                plumes.push({x:e.x,y:e.y});steam(e.x,e.y,j);
              }
              damage(e,(j===2?40:30)*power,sea);
              const push=(j===2?30:15)*(e.type==='boss'?.1:e.elite?.5:1);
              e.x+=dx*push;e.y+=dy*push;
            }
          });
        }
      });
    }
    // 물이 빠질 때는 아래층에서만 역류와 흰 김이 남는다.
    for(let i=0;i<9;i++){
      const u=(1+Math.floor(i/3))/3,s=(i%3-1)*half(u)*.66+rnd(-14,14),D=front(range,u)-23+rnd(-21,21);
      const X=x+dx*D-dy*s,Y=y+dy*D+dx*s+8;
      kS('smoke_07',deep,X,Y,175,.32+u*.68,1.49-u*.25,
        {ground:1,sy:.45,blend:'source-over',s0:36,a:.79,fin:.22,fout:.6});
      at(1.32+u*.41+rnd(-.075,.03),()=>{
        kS('sband1','#2eaaaa',X,Y,158,0,.54,{ground:1,sy:.45,s1:72,ang:rnd(-.28,.28),vx:-dx*133,vy:-dy*133,fin:.12,fout:.39,a:.35});
        kS('smoke_08',mist,X,Y,rnd(170,227),.05,.91,{ground:1,sy:.45,s0:66,vx:-dx*51+rnd(-32,32),vy:-dy*51-9,a:.37,fin:.23,fout:.62});
      });
    }
  };
})();
