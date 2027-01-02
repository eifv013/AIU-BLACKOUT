/* 뉴트론 코어(블랙홀 + 크러시): 금빛 소용돌이가 조여들며 파편과 붓자국이 한 점으로 눌림 → 숨 멎는 정적 → 납작하게 터지는 충격과 금빛 벼락 */
(()=>{const{push,ember}=FD.__mat,C='#eebb5a',L='#fff3cf';
FD.gx_nf41=()=>{const t=fdT(),x=p.x+clamp(t.x-p.x,-95,95),y=p.y+clamp(t.y-p.y,-150,170),cy=y-20,r=195*FK,B=1.42;
  kS('smoke_07','#060402',x,y,430,0,B+1,{ground:1,sy:.6,blend:'source-over',s0:420,a:.9,fin:.3,fout:.7});
  // 바닥 소용돌이가 밖에서 안으로 조여듦
  fsFloor(x,y,92,0,B-.1,{img:'fl_gold'},0,{fin:.25,fout:.05,s0:2.5,spin:-3.6,gl:.25});fsFloor(x,y,52,.25,B-.33,{img:'fl_gold'},0,{fin:.2,fout:.04,s0:3.4,spin:-6,a:.8});
  for(let i=0;i<20;i++){const a=i*2.4+rnd(-.2,.2),R0=rnd(150,235),d=rnd(0,.78),T=Math.min(.55,B-.16-d),c=Math.cos(a),s=Math.sin(a);if(i%4===1)fsF(x+c*R0,y+s*R0*.62,46,104,d,T,{sh:'sol',face:1,vx:-c*R0/T*.95,vy:-s*R0*.6/T,s0:1,s1:.5,fin:.08,fout:.06,sp:38,gl:.45});else if(i%2)kS('blade0_k',i%4===1?L:C,x+c*R0,y+s*R0*.62,rnd(40,64),d,T,{ang:Math.atan2(-s*.62,-c),vx:-c*R0/T*.92,vy:-s*R0*.57/T,s0:rnd(90,140),sy:.38,a:.95,fin:.1,fout:.05});
    else kS('spark_05',i%4?C:L,x+c*R0,y+s*R0*.62-8,rnd(16,26),d,T,{vx:-c*R0/T*.95,vy:-s*R0*.6/T,a:1,fin:.08,fout:.05});if(i%3===0)kS('sshard'+i%4,'#5c4a2a',x+c*R0*.8,y+s*R0*.5-rnd(0,26),12,d,T,{blend:'source-over',ang:a,spin:rnd(-9,9),vx:-c*R0*.8/T*.95,vy:-s*R0*.48/T,s0:rnd(20,34),a:1,fin:.08,fout:.05})}
  add({k:'fdCore',x,y:cy,R:44,C:B-.3,dur:B-.05,delay:.15,sy:.92,t:3});kS('flare_01',C,x,cy,64,.1,B-.1,{s0:210,a:.9,fin:.4,fout:.02});
  for(let i=0;i<7;i++)at(.35+i*.12,()=>{const a=rnd(0,TAU),q=rnd(70,130);xZap({x:x+Math.cos(a)*q,y:cy+Math.sin(a)*q*.6},{x,y:cy},4,{...PE2,col:'#c98a2a',mid:C,lt:L},0,.1,{n:1,br:1,light:0,hq:1})});
  for(let i=0;i<8;i++)fdPull(x,y,r,.03+.018*i,.2+i*.13);fdHit(x,y,r,B-.35,12*FP,C);
  // 정적: 한 점의 별빛만
  kS('star4','#ffffff',x,cy,96,B-.22,.22,{s0:24,ease:1,a:1,fin:.05,fout:.01});
  at(B,()=>{fuShake(1);hitStopFx(120);kS('flare_01','#ffffff',x,cy,420,0,.12,{s0:110,a:1,fout:.08});kS('star4',L,x,cy,520,0,.26,{s0:120,ease:6,a:1,fout:.17});
    kS('scorch_03',C,x,y,560,0,.46,{s0:110,sy:.48,core:.35,ease:4,ang:rnd(0,TAU),a:.95,fout:.34});kS('scorch_01',L,x,y-6,430,.02,.36,{s0:90,sy:.55,ease:5,ang:rnd(0,TAU),a:.85,fout:.26});kS('flare_01','#d8902a',x,cy,760,0,.6,{s0:240,sy:.55,a:.5,fout:.5});
    fsFloor(x,y,225,0,1.15,{img:'fl_gold'},0,{fin:.03,fout:.9,s0:.3,spin:2.2});
    // 바깥으로 쓸려 나가는 거친 붓자국
    // 납작하게 쓸려 나가는 금빛 열풍: 불꽃 낱장이 바깥으로 누워 밀려가며 사그라짐(크기와 시점 제각각)
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=(i+j*.5)/9*TAU+rnd(-.13,.13),c=Math.cos(a),s=Math.sin(a),v=(j?470:690)*rnd(.85,1.15),h=rnd(150,215)*(1-.35*Math.abs(s));fsF(x+c*40,y-4+s*20,h*.56,h,j*.07+rnd(0,.05),rnd(.48,.72),{sh:'sol',face:1,vx:c*v,vy:s*v*.5,drag:2.7,s0:.35,s1:1,fin:.02,fout:.36,shr:1,sp:rnd(32,42),gl:.45})}
    for(let i=0;i<9;i++){const a=i/9*TAU+rnd(-.1,.1);kS(i%2?'smoke_08':'smoke_07','#2c2010',x+Math.cos(a)*40,y+8+Math.sin(a)*18,rnd(170,215),.03,1.15,{ground:1,blend:'source-over',vx:Math.cos(a)*560,vy:Math.sin(a)*260,drag:2.9,ang:rnd(0,TAU),a:.6,fin:.03,fout:.8,s0:60})}
    for(let i=0;i<12;i++){const a=rnd(0,TAU);kS('sshard'+i%4,i%2?'#8a6c38':'#3a2e1c',x,cy,rnd(16,34),0,rnd(.5,.8),{blend:'source-over',ang:a,spin:rnd(-9,9),vx:Math.cos(a)*rnd(260,460),vy:Math.sin(a)*150-rnd(120,260),g:620,a:1,fout:.25})}
    for(let i=0;i<7;i++){const a=i/7*TAU+rnd(-.2,.2);xZap({x,y:cy+6},{x:x+Math.cos(a)*195,y:y+Math.sin(a)*108},6,{...PE2,col:'#c98a2a',mid:C,lt:L},.04+i*.015,.3,{n:1,br:2,light:0,hq:1})}
    xSplat(x,y+4,360,{dk:'#120c04',col:'#6a4612',mid:C,lt:L},.02);kSpray(x,cy,34,0,Math.PI,1300,L,0,{life:.45});ember(x,y-16,18,L,C,.15,{w:150,h:40})});fdHit(x,y,r,B+.05,88*FP,C)};
})();
