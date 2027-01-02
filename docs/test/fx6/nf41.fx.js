/* 뉴트론 코어 · 8×8. 기울어진 먼지의 흐름을 핵까지 압축한 뒤,
   28–31은 정지한 핵만 남기고 32부터 낮게 터진다. */
(()=>{
  const B=1.42,C='#eebb5a',L='#fff3cf';
  // 시전 중 다시 디코딩하지 않도록 준비가 끝난 비트맵을 유지한다.
  let sheet=null;
  const load=()=>{
    const src=new Image();
    src.onload=async()=>{
      try{sheet=await createImageBitmap(src)}
      catch{sheet=src}
    };
    src.src='fx/r28/nf41.webp';
  };
  load();
  const sat=v=>clamp(v,0,1),pal={...PE2,col:'#c98a2a',mid:C,lt:L};
  // 첫 방전 때 여덟 장의 번개를 한꺼번에 만들지 않도록 공용 캐시를 예열한다.
  const warm=()=>zBake2(pal);
  if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1800});
  else setTimeout(warm,800);
  R.gx_pressure=(c,o,q,t)=>{
    const s=t-B,x=o.x,y=o.y;
    if(sheet){
      const f=s<0?31*t/B:32+31*s/1.15,i=f|0;
      const frame=j=>c.drawImage(sheet,(j%8)*400,(j>>3)*256,400,256,x-244,y-156,488,312);
      frame(i);
      if(i!==31 && i<63){c.globalAlpha=f-i;frame(i+1)}
    }
    c.globalCompositeOperation='lighter';
    if(s<0){
      const k=sat((t-.64)/.59),a=sat(t/.21);
      glow(c,'#883dff',x,y,46-20*k,a*(.45+.55*k));
      glow(c,'#e6deff',x,y,8+5*k,a);
    }else{
      c.translate(x,y);c.transform(1,-.055,0,.37,0,0);
      glow(c,'#ff921c',0,0,110+220*sat(s/.2),.68*sat(1-s/.58));
      glow(c,L,0,0,60+160*sat(s/.15),sat(1-s/.24));
    }
  };
  FD.gx_nf41=()=>{
    const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-150,170),cy=y-20,r=195*FK;
    add({k:'gx_pressure',x,y:cy,r:250,dur:B+1.15,t:3});
    // 금빛 방전도 먼지와 함께 짧아지며, 정적 구간에는 남지 않는다.
    for(let i=0;i<7;i++)at(.35+i*.12,()=>{
      const a=i*2.4+.5,R=(1-.12*i)*rnd(96,153),dx=Math.cos(a)*R;
      xZap({x:x+dx,y:cy+Math.sin(a)*R*.51-.18*dx},{x,y:cy},3,pal,0,.1,{n:1,br:1,light:0,hq:1});
    });
    for(let i=0;i<8;i++)fdPull(x,y,r,.03+.018*i,.2+i*.13);
    fdHit(x,y,r,B-.35,12*FP,C);
    at(B,()=>{
      fuShake(1);hitStopFx(120);
      for(let i=0;i<5;i++){
        const side=i%2?-1:1;
        xZap({x:x+side*rnd(8,51),y:cy+6},{x:x+side*rnd(138,214),y:cy+rnd(-54,54)},4,pal,.04+i*.023,.23,{n:1,br:2,light:0,hq:1});
      }
      for(const a of [0,Math.PI])kSpray(x,cy,18,a,.42,1300,L,0,{life:.45,L:6,g:200});
      FD.__mat.ember(x,y-16,18,L,C,.15,{w:150,h:40});
    });
    fdHit(x,y,r,B+.05,88*FP,C);
  };
})();
