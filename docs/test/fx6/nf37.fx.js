/* 소울 이터: 검은 안개가 감김 → 적마다 넋이 뜯겨 빨려 듦 → 안쪽이 창백하게 타올라 토해 냄 */
(()=>{const{load,sim,lit,embers,sat}=FD.__sim;load('maw');load('wisp');const V='#a599ff';
FD.gx_nf37=()=>{const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-140,170),cy=y-122,r=205*FK,B=1.5;
  kS('smoke_07','#04020a',x,y,430,0,B+.8,{ground:1,sy:.45,blend:'source-over',s0:90,a:.85,fin:.4,fout:.6});lit(x,cy+30,430,'#3a2a80',.2,B,.3,{fin:.6,fout:.4});
  sim('maw',x,y-10,450,0,{fps:18,fout:.75});
  const prey=live().filter(e=>Math.hypot(e.x-x,e.y-y)<r+(e.r||0)).slice(0,12);prey.forEach((e,i)=>{const d=.22+.42*i/Math.max(1,prey.length),T=Math.min(1.1,B-d),X=e.x,Y=e.y-10;
    lit(X,Y,92,'#b9b0e8',d-.06,.5,.5,{sy:1,fin:.1});
    // 꼬리가 몸에 남아 있다가 늦게 떨어져 나감
    add({k:'gx_str',s:'wisp',x:X,y:Y,x2:x,y2:cy,r:200,h:74,loop:1,fps:22,f0:i*3%18,flip:i%2,delay:d,dur:T,fin:.1,fout:.16,t:3,follow:(t,q)=>{const h=sat(q*2.1)**.8,tl=sat((q-.42)/.58)**1.6;return{x2:X+(x-X)*tl,y2:Y+(cy-Y)*tl,x:X+(x-X)*(.06+.94*h),y:Y+(cy-Y)*(.06+.94*h),k:1-.55*tl}}})});
  for(let i=0;i<8;i++)fdPull(x,y,r,.07,.4+i*.13);fdHit(x,y,r,1.0,16*FP,V);
  at(B-.05,()=>{fuShake(.85);hitStopFx(60);lit(x,cy+10,640,'#8a7ae0',0,.5,.55,{sy:.66,fin:.04});embers(x,cy,46,V,0,{p:560,up:160,g:120,l:1.3,k:2.4})});fdHit(x,y,r,B+.06,84*FP,V)};
})();
