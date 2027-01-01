(()=>{
  // 몰튼 레이 — 광선과 바닥의 온도가 서로 다른 속도로 식는다.
  const C='#ff743d', hot='#ffd45c', slag='#36090b';
  const unit=v=>clamp(v,0,1);
  const sweep=(a,t)=>a-.16*Math.cos(Math.PI*unit(t/1.04));
  const reach=a=>Math.min(248,169/Math.max(.01,Math.abs(Math.cos(a))));
  const band=(c,n,col,x,y,w,h,f,blend='lighter')=>{
    const im=kTint(n,col);
    if(!im||f<.01)return;
    c.globalCompositeOperation=blend;c.globalAlpha=unit(f);
    c.drawImage(im,x-w*.5,y-h*.5,w,h);
  };

  R.gx_nf22_flow=(c,o,q,t)=>{
    const a=sweep(o.a,t),inlet=21,head=unit(t/.16),out=unit((o.dur-t)/.18);
    const L=(reach(a)-inlet)*head*(2-head),k=out*(.95+.05*Math.sin(t*36));
    if(L<1||k<.01)return;
    c.save();c.translate(o.x,o.y-12);c.rotate(a);c.translate(inlet,0);
    // 양 가장자리의 산화물은 느리게, 안쪽 쇳물은 빠르게 흘려 보낸다.
    band(c,'smoke_07','#c33010',L*.5,0,L*1.55,142,.68*k);
    band(c,'sband1',slag,L*.5,0,L*1.35,105*k,.99,'source-over');
    band(c,'sband0','#e12b09',L*.5,0,L*1.3,87*k,.85*k);
    for(let j=0;j<9;j++){
      const u=(j*.618+t*1.16)%1,s=j%2?1:-1,f=Math.sin(Math.PI*u)*k;
      band(c,'smoke_08','#29070a',L*u,s*(19+3*Math.sin(t*16+j))*k,79*head,33,.86*f,'source-over');
      band(c,'dirt_03',C,L*u,s*20*k,58*head,19,.61*f);
    }
    band(c,'sband0','#ff7220',L*.5,0,L*1.26,55*k,.96*k);
    for(let j=0;j<7;j++){
      const u=(j/7+t*2.35)%1,f=Math.sin(Math.PI*u)*k;
      band(c,j%2?'sband1':'sband0',j%3?hot:'#ff9225',u*L,Math.sin(j*14+t*18)*6*k,
        L*.66,(21+8*Math.sin(j+t*23))*k,.68*f);
    }
    // 용광로 끝에서 끊기는 전하는 기존 번개 낱장을 짧게 교차시킨다.
    for(let j=0;j<4;j++){
      const p=t*12+j*.31,i=Math.floor(p),s=(j+i)%2?1:-1;
      c.save();c.translate(L*(.15+.23*j),s*17*k);c.rotate(s*.94);
      band(c,'bolt'+((i+j)%3),'#ffca72',0,s*14,29,47,k*Math.sin((p-i)*Math.PI));
      c.restore();
    }
    band(c,'scorch_03',C,L,0,82,73,k*.9);
    band(c,'flare_01',hot,L,0,93,96,k);
    band(c,'fire_01','#ff9a36',0,0,64,55,k);
    c.restore();
  };

  FD.gx_nf22=()=>{
    const {a}=fdT(),x=p.x,y=p.y,power=FP*(window.__sgPow||1),start=.42;
    const b=sweep(a,0),mx=x+Math.cos(b)*23,my=y+Math.sin(b)*23-12;
    for(let i=0;i<9;i++){
      const th=i*TAU/9,r=rnd(32,58),dx=Math.cos(th)*r,dy=Math.sin(th)*r*.78,T=.38-i*.022;
      kS(i%3?'fire_01':'dirt_03',i%2?C:hot,mx+dx,my+dy,15,i*.022,T,
        {vx:-dx/T,vy:-dy/T,s0:5,fin:.075,fout:.04,a:.92});
    }
    kS('smoke_08',slag,mx,my,82,0,.58,{s0:28,blend:'source-over',fin:.22,fout:.18,spin:2});
    kS('fire_01',C,mx,my,44,.04,.53,{s0:96,spin:-3,fin:.28,fout:.13});
    kS('flare_01',hot,mx,my,122,.16,.47,{s0:16,fin:.23,fout:.2});
    add({k:'gx_nf22_flow',x,y,a,t:3,delay:start,dur:1.19});
    // 관통 5회. 각 시점의 실제 축에 투영하고, 겹치는 폭발은 한 번만 계산한다.
    for(let j=0;j<5;j++){
      const t=.16+j*.205,ang=sweep(a,t),cx=Math.cos(ang),sy=Math.sin(ang);
      at(start+t,()=>{
        for(const e of live()){
          const dx=e.x-x,dy=e.y-y,l=dx*cx+dy*sy,r=e.r||0;
          if(l>=-r&&l<=reach(ang)+r&&Math.abs(dy*cx-dx*sy)<=23+r)
            damage(e,12*power,C);
        }
      });
    }
    const struck=new Set(),N=6;
    for(let i=0;i<N;i++){
      const u=i/(N-1),r=35+(reach(a)-35)*u,th=a+.05*Math.sin(i*2.6);
      const X=x+Math.cos(th)*r,Y=y+Math.sin(th)*r+5,d=start+.06+.16*u,h=1.52+.098*i;
      kS('scorch_02','#180503',X,Y,170,d,h-d+.66,{ground:1,sy:.45,s0:40,blend:'source-over',fin:.08,fout:.46});
      kS('scorch_03','#fa360d',X,Y,132,d,h-d+.39,{ground:1,sy:.45,s0:24,a:.76,fin:.13,fout:.32});
      kS('smoke_08','#c6200b',X,Y,130,d,h-d+.25,{ground:1,sy:.45,s0:27,a:.62,fin:.18,fout:.27});
      if(i){
        const gap=(reach(a)-35)/(N-1);
        kS('sband0','#ed3a0c',X-Math.cos(th)*gap*.5,Y-Math.sin(th)*gap*.5,
          gap*2.36,d,h-d+.18,{ground:1,sy:.45,ang:th,s0:gap,a:.68,fin:.19,fout:.26});
      }
      for(let j=0;j<3;j++)kS('fire_01',j===2?hot:C,X+rnd(-10,10),Y+rnd(-6,6),51,
        d+(h-d)*(.24+j*.29),.32,{ground:1,sy:.45,s0:5,fin:.12,fout:.17});
      at(h,()=>{
        if(i===0)fuShake(1);
        for(const e of live()){
          if(struck.has(e)||Math.hypot(e.x-X,e.y-Y)>44+u*13+(e.r||0))continue;
          struck.add(e);damage(e,40*power,C);
        }
        const S=76+u*32;
        kS('scorch_03','#ff9430',X,Y-9,S*1.35,0,.27,{s0:20,ang:rnd(0,TAU),fout:.2});
        kS('flare_01',hot,X,Y-7,S*1.7,0,.18,{s0:48,fout:.15});
        kS('smoke_07','#cf3b10',X,Y-11,S*1.28,0,.41,{s0:19,a:.66,fout:.27,vy:-60});
        fsF(X,Y,S*.76,S*1.06,0,.49,{s0:.24,s1:1,fin:.04,fout:.31,shr:1,ang:rnd(-.32,.32),gl:.14,sp:37});
        kS('dirt_01',hot,X,Y-14,S*.62,0,.38,{s0:8,vy:-196,g:590,a:.7,fout:.24});
        kS('smoke_08','#251314',X,Y-20,S*1.3,.13,.6,{blend:'source-over',vy:-53,spin:.52,s0:27,a:.63,fin:.17,fout:.4});
      });
    }
  };
})();
