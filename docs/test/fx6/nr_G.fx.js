// 아마겟돈 — 낙성의 열과 뇌운의 전하가 같은 경로를 반대로 달린다.
(()=>{
  const blue='#619bff',ice='#bceaff',ember='#ff782e',sun='#ffcf75',coal='#170d13';
  const sat=x=>clamp(x,0,1),impact=.98;
  // bolt0~2의 세로축을 두 접점에 맞춘다. 큰 줄기와 가는 방전은 다른 주기로 교체.
  function arc(c,x,y,X,Y,t,seed,a,wide=1){
    const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy);
    if(L<3||a<.015)return;
    c.save();c.translate((x+X)/2,(y+Y)/2);c.rotate(Math.atan2(dy,dx)-Math.PI/2);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<3;i++){
      const frame=Math.floor(t*(i===2?32:19))+seed;
      const im=kTint('bolt'+(frame+(i===2?1:0))%3,i===1?ice:blue);
      if(!im)continue;
      const w=Math.min(153,L*.89)*wide*(i===2?-1.33:i===1?.96:1);
      c.save();c.scale(frame%2?-w:w,L*1.025);
      c.globalAlpha=sat(a*(i===2?.5:i===1?.88:1)*(.88+.12*Math.cos(frame*7)));
      c.drawImage(im,-.5,-.5,1,1);c.restore();
    }
    c.restore();
  }
  R.gx_nr_G_link=(c,o,q,t)=>{
    const f=sat((1-q)*1.7),u=sat(t/.071),x=o.x+(o.x2-o.x)*u,y=o.y+(o.y2-o.y)*u;
    arc(c,o.x,o.y,x,y,t,o.v,f,o.w);
    if(!o.cloud){
      const flare=kTint('flare_01',ice);
      if(flare){
        c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.9*f;
        c.drawImage(flare,x-52,y-52,104,104);c.restore();
      }
    }
  };
  function link(x,y,x2,y2,d,dur,v,cloud=false){
    add({k:'gx_nr_G_link',x,y,x2,y2,delay:d,dur,v,w:cloud?.7:1,cloud,t:3});
  }
  // fsFall의 불꼬리를 가속하는 암괴에 고정한다. 뒤로 벗겨진 불은 따로 식는다.
  function fall(x0,y0,x,y,S,d,T,big){
    const a=Math.atan2(y-y0,x-x0)-Math.PI/2,plumes=[];
    for(let j=0,n=big?5:2;j<n;j++){
      const b=(j-(n-1)*.5)*.17;
      plumes.push({w:S*(.94-Math.abs(b)),h:S*(2.38-Math.abs(b)*2.2),dur:T,
        ph:j*11,ang:a+b,sp:32+j*3,a:.94,gl:.23,fin:.06});
    }
    add({k:'gx_nr_G_fall',x:x0,y:y0,x2:x,y2:y,S,plumes,big,dur:T,delay:d,t:3});
    for(let i=1,n=big?8:2;i<=n;i++){
      const u=i/(n+1),k=u*(.35+.65*u),px=x0+(x-x0)*k,py=y0+(y-y0)*k;
      const dl=d+T*u;
      fsF(px,py,S*.72,S*1.29,dl,big?.46:.28,{ang:a*.46,vy:-26,s0:.88,s1:.3,fin:.04,fout:.24,a:.81});
      if(big)kS('smoke_07',coal,px,py-19,S*1.36,dl+.04,.75,
        {blend:'source-over',ang:i,spin:.63,s0:S*.6,a:.52,fin:.13,fout:.47,vx:-21,vy:-43});
    }
  }
  R.gx_nr_G_fall=(c,o,q,t)=>{
    const k=q*(.35+.65*q),x=o.x+(o.x2-o.x)*k,y=o.y+(o.y2-o.y)*k;
    const S=o.S*(.57+.43*q),f=sat(q*6);
    for(const v of o.plumes){
      v.x=x;v.y=y;v.s0=.48+.52*q;v.s1=v.s0;
      R.fsFire(c,v,q,t);
    }
    c.save();c.translate(x,y);
    const layer=(tex,col,s,a,ang,blend='lighter')=>{
      const im=kTint(tex,col);if(!im)return;
      c.save();c.rotate(ang);c.globalCompositeOperation=blend;c.globalAlpha=a*f;
      c.drawImage(im,-s/2,-s/2,s,s);c.restore();
    };
    layer('smoke_07',ember,S*2.25,.6,t);
    layer('fire_01',sun,S*1.53,1,t*2);
    for(let j=0;j<4;j++)layer('fire_01',coal,S*1.21,1,j+t*2,'source-over');
    layer('scorch_03',ember,S*1.31,.87,-t*3);
    layer('smoke_01',sun,S*1.19,.84,t*3);
    layer('flare_01',ember,S*2.3,.63,0);
    if(o.big){
      for(let j=-1;j<=1;j+=2){
        const z=j*S,phase=Math.sin(t*32+j);
        arc(c,z*.12,-S*(1.18+phase*.24),z*.46,S*.15,t,4+j,f,.67);
        arc(c,z*.48,-S*.1,-z*.08,S*.39,t,2+j,f,.95);
      }
    }
    c.restore();
  };
  function crater(x,y,big){
    const S=big?163:68;
    kS('scorch_02',coal,x,y+6,S*2.32,0,big?2.02:.78,{ground:1,sy:.45,blend:'source-over',s0:S*.6,a:.89,fout:.69});
    kS('smoke_01',ember,x,y+6,S*2.4,0,.77,{ground:1,sy:.45,s0:S*.3,a:.86,ease:5,fout:.55});
    kS('flare_01',sun,x,y-14,S*2.16,0,.32,{s0:S*.4,a:.94,fout:.25});
    kS('scorch_03',ember,x,y-15,S*1.46,0,.33,{ang:rnd(0,TAU),s0:S*.4,ease:5,a:.9,fout:.24});
    if(big){
      fsF(x,y+2,113,197,0,.79,{s0:.64,s1:1,shr:1,fout:.51,gl:.19});
      kS('smoke_01',sun,x,y-29,219,0,.42,{s0:112,a:.89,fout:.33,ease:4});
      kS('smoke_07',ember,x,y-26,288,0,.64,{s0:76,a:.76,fout:.54,ease:4});
    }
    const n=big?7:3;
    for(let i=0;i<n;i++){
      const b=i/(n-1)-.5,h=S*(1.53-Math.abs(b)*1.19)*rnd(.85,1.14);
      fsF(x+b*S*.55,y+2,S*.58,h,rnd(0,.061),big?rnd(.67,1.04):.48,
        {ang:b*1.22,vx:b*S*.44,vy:-17,fin:.04,fout:big?.52:.29,s0:.31,s1:.98,shr:1,gl:.22,sp:28+i});
    }
    kS('smoke_08',coal,x,y-S*.4,S*1.52,.16,big?1.16:.58,{blend:'source-over',s0:S*.6,vy:-56,spin:.48,fin:.16,a:.65,fout:big?.7:.39});
    if(!big)return;
    for(let i=0;i<8;i++){
      const a=i/8*TAU+rnd(-.19,.19),vx=Math.cos(a)*617,vy=Math.sin(a)*272;
      kS('smoke_08',i%2?'#673325':'#27202a',x,y+6,162,.04,.87,
        {ground:1,sy:.45,blend:'source-over',vx,vy,drag:3.6,s0:53,a:.74,fin:.06,fout:.52});
      if(i%2===0)link(x,y-9,x+vx*.25,y+vy*.25,.04+i*.012,.29,i);
      fsF(x,y-19,27,69,.03,rnd(.51,.7),{face:1,vx:rnd(-354,354),vy:rnd(-481,-217),g:1090,fout:.25,sp:42});
    }
  }
  R.gx_nr_G_return=(c,o,q,t)=>{
    // 번개 기둥의 윗끝이 뇌운에 닿은 뒤, 바닥에서부터 가늘게 끊어진다.
    const rise=1-Math.pow(1-sat(t/.21),2),h=o.h*rise;
    if(h<5)return;
    const fade=sat((o.dur-t)/.37),w=(.43+.57*rise)*(.5+.5*fade);
    c.save();c.translate(o.x,o.y);c.scale(w,1);
    o.flash.H=h/.9;
    R.refBolt(c,o.flash,q,t);
    const z=Math.floor(t*26);
    for(const side of [-1,1]){
      arc(c,0,0,side*(23+9*Math.cos(z+side)),-h*.96,t,4+side,.81*fade,.76);
      arc(c,side*7,-h*.34,side*(42+16*Math.sin(z*2+side)),-h*.73,t,8+side,.72*fade);
    }
    c.restore();
  };
  function ascend(x,y,top){
    const h=y-top;
    add({k:'gx_nr_G_return',x,y,h,dur:.67,t:3,flash:{x:0,y:0,seed:2,dur:.67}});
    kS('flare_01',ice,x,y-14,244,0,.52,{s0:42,a:.92,fin:.058,fout:.33});
    kS('smoke_01',blue,x,y+6,292,0,.73,{ground:1,sy:.45,s0:70,a:.86,fin:.06,fout:.51});
    for(let i=0;i<6;i++){
      const u=i/5;
      kS('smoke_07',i%2?blue:'#777bc0',x,y-h*u,118+u*76,u*.18,.49,
        {s0:39,spin:i%2?-1:1,vy:-32,a:.57,fin:.06,fout:.35});
    }
    for(let j of [-1,1])link(x,top,x+j*114,top+31,.17,.36,4+j,true);
  }
  FD.gx_nr_G=()=>{
    const t=fdT(),px=p.x,py=p.y,x=px+clamp(t.x-px,-136,136),y=py+clamp(t.y-py,-167,192);
    const sky=py-253,sx=px+clamp((x-px)*.53+(x>px?-74:74),-88,88);
    const pow=FP*(window.__sgPow||1),paid=new Map();
    // 한 연쇄 안에서 여러 착탄 반경이 겹치더라도 단계별 누적 피해 상한을 지킨다.
    function strike(X,Y,r,cap,col){
      for(const e of live()){
        if(Math.hypot(e.x-X,e.y-Y)>r+(e.r||0))continue;
        const prev=paid.get(e)||0;
        if(prev<cap){paid.set(e,cap);damage(e,(cap-prev)*pow,col)}
      }
    }
    for(let i=0;i<9;i++){
      const u=(i-4)/4;
      kS(i%2?'smoke_07':'smoke_08',i%3?'#080a14':'#191626',px+u*141,sky+rnd(-14,14),rnd(175,236),Math.abs(u)*.08,2.93,
        {blend:'source-over',sy:.67,spin:rnd(-.18,.18),s0:75,vx:-u*23,fin:.2,fout:1.27,a:.9});
    }
    for(let i=0;i<4;i++){
      const d=.09+i*.12,xx=px+(i%2?1:-1)*(112-i*19);
      kS('smoke_07',blue,xx,sky,215,d,.25,{s0:57,sy:.56,a:.47,fin:.04,fout:.19});
      kS('smoke_01',blue,xx,sky,257,d,.29,{s0:76,sy:.63,a:.8,fin:.03,fout:.21});
      link(xx,sky+12,sx,sky-19,d,.21,i,true);
    }
    kS('flare_01',ember,sx,sky,267,.21,.58,{s0:32,a:.86,fin:.23,fout:.21});
    kS('smoke_07',ember,x,y+6,221,.43,.63,{ground:1,sy:.45,s0:51,fin:.39,fout:.09,a:.57});
    fall(sx,sky,x,y-17,114,.42,impact-.42,true);
    at(impact,()=>{
      fuShake(1);hitStopFx(83);crater(x,y,true);
      strike(x,y,161*FK,84,ember);
    });
    const used=new Set([t.e]);
    let last={x,y},returning=false;
    function finish(wait){
      returning=true;
      const {x:X,y:Y}=last;
      kS('smoke_01',blue,X,Y-12,93,0,wait+.09,{s0:193,fin:.12,a:.82,fout:.12});
      at(wait,()=>{
        ascend(X,Y,Math.min(sky,Y-105));
        strike(X,Y,152*FK,100,ice);
      });
    }
    // 각 전이는 그 순간 살아 있는 다음 적을 잡고, 낙하 지점은 방전된 위치에 남긴다.
    for(let i=0;i<5;i++)at(1.16+i*.215,()=>{
      if(returning)return;
      let best=null,dist=263;
      for(const e of live()){
        if(used.has(e)||Math.abs(e.x-px)>166||e.y<py-207||e.y>py+221)continue;
        const L=Math.hypot(e.x-last.x,e.y-last.y);
        if(L>22&&L<dist){best=e;dist=L}
      }
      if(!best){finish(.39);return}
      used.add(best);
      const X=best.x,Y=best.y;
      link(last.x,last.y-13,X,Y-13,0,.39,i);
      kS('smoke_01',blue,X,Y-15,125,.052,.39,{s0:32,a:.8,fin:.04,fout:.25});
      last={x:X,y:Y};
      at(.067,()=>strike(X,Y,49,88,blue));
      fall(X+(X>px?-53:53),Math.max(sky,Y-237),X,Y-6,37,.067,.19,false);
      at(.257,()=>{crater(X,Y,false);strike(X,Y,88,94,sun)});
      if(i===4)finish(.31);
    });
  };
})();
