/* 소울 이터 · 8×8. 위아래로 벌어지는 먹빛 입과 역류를 같은 좌표계에 굽는다.
   0–37 흡입과 폐쇄, 38–63 토출. 적과 입 사이의 넋만 전투 좌표에서 계산. */
(()=>{
  const B=1.62, V='#a48cf0', L='#efeaff';
  // 시전 중 다시 디코딩하지 않도록 준비가 끝난 비트맵을 유지한다.
  let sheet=null;
  const load=()=>{
    const src=new Image();
    src.onload=async()=>{
      try{sheet=await createImageBitmap(src)}
      catch{sheet=src}
    };
    src.src='fx/r28/nf37.webp';
  };
  load();
  const sat=v=>clamp(v,0,1);
  R.gx_maw=(c,o,q,t)=>{
    const s=t-B;
    if(sheet){
      const f=s<0?37*t/B:38+25*s/1.1, i=f|0;
      const frame=j=>c.drawImage(sheet,(j%8)*400,(j>>3)*256,400,256,o.x-244,o.y-156,488,312);
      frame(i);
      if(i!==37 && i<63){c.globalAlpha=f-i;frame(i+1)}
    }
    c.globalCompositeOperation='lighter';
    if(s<0){
      const bite=sat(1+s/.24);
      glow(c,V,o.x,o.y,104-69*bite,.15*sat(t/.5)+.62*bite);
      glow(c,L,o.x,o.y,31-15*bite,bite*bite);
    }else{
      glow(c,'#7644fb',o.x,o.y,95+170*sat(s/.24),.76*sat(1-s/.67));
      glow(c,L,o.x,o.y,62+98*sat(s/.14),sat(1-s/.21));
    }
  };
  // 적마다 다른 난류를 한 번만 계산한다. 가는 속결과 흩어지는 재가 같은 흐름을 따른다.
  function wisp(){
    const cv=document.createElement('canvas');
    cv.width=40;cv.height=96;
    const g=cv.getContext('2d'),im=g.createImageData(40,96),d=im.data;
    const noise=Float32Array.from({length:512},()=>Math.random()*2-1);
    const sample=(x,y)=>{
      const i=Math.floor(x),j=Math.floor(y),k=i+j*32,a=x-i,b=y-j;
      return (1-b)*((1-a)*noise[k&511]+a*noise[(k+1)&511])+
        b*((1-a)*noise[(k+32)&511]+a*noise[(k+33)&511]);
    };
    for(let j=0;j<96;j++){
      const z=j/96,drift=sample(4,z*6)*6+sample(9,z*14)*2;
      for(let i=0;i<40;i++){
        const k=(j*40+i)*4,x=i-20-drift;
        const f=sample(x*.21,z*10),u=x+4*f+1.5*sample(x*.4,z*21);
        const v=sample(u*.62,z*18+f),h=Math.abs(u)/(3+6*(1-z));
        const l=sat(1.12-h+.45*v+.3*f+.35*(1-z));
        d[k]=114+139*l;d[k+1]=94+160*l;d[k+2]=255;
        d[k+3]=255*l*sat(j/13)*Math.pow(1-z,1.4)*sat((20-Math.abs(i-20))/5);
      }
    }
    g.putImageData(im,0,0);
    return cv;
  }
  function tear(e,x,y,i){
    const X=e.x,Y=e.y-12,dx=x-X,dy=y-Y;
    const mass=clamp((e.r||16)/17,.84,1.85);
    const bx=(i%2?1:-1)*rnd(38,88),by=-rnd(75,137);
    add({k:'gx_soul',x:X,y:Y,dx,dy,bx,by,mass,r:270,dur:.52,veil:wisp(),t:3});
  }
  R.gx_soul=(c,o,q,t)=>{
    const a=sat(t/.055)*sat((1-q)*7),m=o.mass,u=q*q*(1.6-.6*q);
    const x=o.x+u*(o.dx+2*(1-u)*o.bx),y=o.y+u*(o.dy+2*(1-u)*o.by);
    const v=Math.max(0,u-.36*m),dx=o.dx+2*(1-v-u)*o.bx,dy=o.dy+2*(1-v-u)*o.by;
    const h=Math.min(122*m,32*m+(u-v)*Math.hypot(dx,dy)*1.35),w=(29+10*q)*m;
    c.globalCompositeOperation='lighter';
    glow(c,V,o.x,o.y,54*m,a*sat(1-4*q));
    glow(c,'#986bff',x,y,34*m,a*.74);
    glow(c,'#d2eeff',x,y,12*m,a*.85);
    c.globalAlpha=a;c.translate(x,y);c.rotate(Math.atan2(dx,-dy));
    c.drawImage(o.veil,-w*.5,-h*.15,w,h);
  };
  FD.gx_nf37=()=>{
    const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-150,170),cy=y-34,r=205*FK;
    add({k:'gx_maw',x,y:cy,r:245,dur:B+1.1,t:3});
    const prey=live().filter(e=>Math.hypot(e.x-x,e.y-y)<r+(e.r||0)).slice(0,10);
    prey.forEach((e,i)=>{
      for(let w=0;w<2;w++)at(.32+w*.52+i*.045,()=>tear(e,x,cy,i+w));
    });
    for(let i=0;i<8;i++)fdPull(x,y,r,.07,.35+i*.15);
    fdHit(x,y,r,1.05,16*FP,V);
    at(B,()=>{
      fuShake(1);hitStopFx(90);
      kSpray(x,cy,26,0,Math.PI,1000,L,0,{life:.42,L:5});
      FD.__mat.ember(x,cy,19,L,V,.15,{w:135,h:69});
    });
    fdHit(x,y,r,B+.04,84*FP,V);
  };
})();
