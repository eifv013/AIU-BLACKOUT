// ---- 게임 연결부 (시안의 조각 입자 엔진을 그대로 쓰고, 규칙과 그리기만 게임에 맞춘다)
const S={list:[],next:-1,fogs:[],breach:[],souls:[],st:'',stK:'',stT:0,st0:0,tick:-1,fogV:0,fogOn:0,last:0,pre:-1,acc:{}};
const scale=()=>DIFF[diffIndex].scale,vw=()=>W/cameraZoom,vh=()=>H/cameraZoom;
const vis=e=>Math.abs(e.x-p.x)<vw()/2+40&&Math.abs(e.y-p.y)<vh()/2+40;
function reset(){S.list=[];S.fogs=[];S.breach=[];S.souls=[];S.st='';S.stT=0;S.fogV=0;S.fogOn=0;S.next=time+rnd(6,12);hzP.length=0}
function spot(){for(let t=0;t<14;t++){const x=p.x+rnd(-.62,.62)*vw(),y=p.y+rnd(-.36,.44)*vh();if(!(window.AIU_MAPX&&AIU_MAPX.blocked&&AIU_MAPX.blocked(x,y,30))&&(!S.lastSpot||Math.hypot(x-S.lastSpot.x,y-S.lastSpot.y)>260)){S.lastSpot={x,y};return{x,y}}}return{x:p.x+rnd(-.5,.5)*vw(),y:p.y+rnd(-.3,.4)*vh()}}
function zoneKind(){const K=MAPFX[stageIndex];if(ZK[K])return K;if(K==='omega')return ['curse','ice','pressure'][(Math.random()*3)|0];return null}
function setSt(st,k,dur){if(S.st!==st||!(S.stT>time)){S.st0=time;S.tick=0}S.st=st;S.stK=k;S.stT=Math.max(S.stT,time+dur)}
function tick(dt){if(!p||typeof time!=='number')return;if(time<S.last-1||S.next<0)reset();S.last=time;
  if(S.pre!==stageIndex){S.pre=stageIndex;const K=MAPFX[stageIndex],L=K==='omega'?['curse','swarm','ice','pressure','surge']:K==='rush'?['cave']:[K];for(const k of L)for(const c of 'abc')fxi(k+'_'+c)}
  const K0=MAPFX[stageIndex];
  // 구역형: 요원 자리가 아니라 맵 아무 곳에, 한 번에 하나씩, 9~18초 간격으로
  if(time>=S.next&&!S.list.length){const k=zoneKind();if(k){const Z=ZK[k],s=spot();S.list.push({k,x:s.x,y:s.y,r:Z.r*rnd(.75,1.3),t0:time,sub:[]});const h=S.list[S.list.length-1];if(Z.inner){const n=9;for(let i=0;i<n;i++){const a=i/n*6.283+.3,R=(Z.inner+h.r)/2,j=Math.random();h.sub.push({dx:Math.cos(a)*(R+(j-.5)*46),dy:Math.sin(a)*(R+(j-.5)*46)*.62,dl:i*.05+j*.05,s:.6+j*.5})}}S.next=time+(Z.inner?rnd(14,22):rnd(9,18))}else S.next=time+5}
  for(const h of S.list){const Z=ZK[h.k],a=time-h.t0;hzEmit(h,dt);if(!h.hit&&a>=HZ_T){h.hit=1;if(vis(h))shake=Math.max(shake,2)}
    // 터지는 순간만이 아니라 효과가 남아 있는 동안에는 들어오면 맞는다
    if(h.hit&&a<HZ_T+Z.linger-.4){const d=Math.hypot(p.x-h.x,(p.y-h.y)/.62),inz=Z.inner?d>Z.inner&&d<h.r:d<h.r;if(inz){if(!h.hitP){h.hitP=1;runStat().envHits++;if(!Z.slow&&h.k!=='gas')p.hp-=9*scale()*dmgMul()}if(Z.slow)p.envSlow=3;if(Z.st&&Z.st!=='slow')setSt(Z.st,h.k,Z.dur);else if(Z.st==='slow')setSt('slow',h.k,3)}}}
  S.list=S.list.filter(h=>time-h.t0<HZ_T+ZK[h.k].linger+.2);
  // 몸에 남는 표시(글자 없음)와 상태 효과
  if(S.st&&S.stT>time){const K=S.stK,st=S.st;em(S,'st',st==='shock'?26:st==='hit'?16:9,dt,()=>st==='shock'?hp('bolt_a',p.x+rnd(-12,12),p.y-rnd(6,34),{gy:p.y+16,s:rnd(22,36),life:rnd(.07,.13),add:1,a:.9}):hp(K+(['crush','seal','hit','slow'].includes(st)?'_c':'_a'),p.x+rnd(-12,12),p.y+rnd(-6,8),{gy:p.y+16,s:rnd(20,34),up:st==='crush'?8:rnd(26,60),vx:rnd(-8,8),life:rnd(.45,.8),add:!['gas','cave','water','ice','fall','pressure'].includes(K),a:['gas','cave','water','ice','fall','pressure'].includes(K)?.75:.5,ay:.8,cw:.45,ch:.45,flat:st==='crush'}));
    if(st==='poison'){const n=Math.floor(time-S.st0);if(n>S.tick){S.tick=n;p.hp-=3*scale()*dmgMul()}}}else S.st='';
  // 안개: 안개 구간이 시작되면 맵 위에 덩이가 깔리고, 그 안에 들어가면 시야가 줄어든다
  if(p.stageFog&&!S.fogOn){S.fogOn=1;const wd=rnd(0,6.283),ws=rnd(5,12);S.fogs=[];for(let i=0,n=4+((Math.random()*3)|0);i<n;i++)S.fogs.push({x:p.x+rnd(-.9,.9)*vw(),y:p.y+rnd(-.7,.7)*vh(),w:rnd(220,360),n:'fog_'+'abc'[i%3],vx:Math.cos(wd)*ws,vy:Math.sin(wd)*ws*.4,t0:time+rnd(0,1.5),life:rnd(9,12),fl:Math.random()<.5?-1:1,a:rnd(.5,.8)})}
  if(!p.stageFog)S.fogOn=0;S.fogs=S.fogs.filter(f=>time-f.t0<f.life);
  {let v=0;for(const f of S.fogs){const t=time-f.t0;if(t<0)continue;const d=Math.hypot((p.x-f.x-f.vx*t)/(f.w*.46),(p.y-f.y-f.vy*t)/(f.w*.24));v=Math.max(v,clamp01((1-d)*2.2)*smo(t/1.8)*(1-smo((t-f.life+2.2)/2.2)))}S.fogV+=(v-S.fogV)*Math.min(1,dt*2.2);if(S.fogV>.3)em(S,'fgp',6,dt,()=>hp('fog_c',p.x+rnd(-16,16),p.y-rnd(0,26),{gy:p.y+16,s:rnd(30,50),up:rnd(6,18),vx:rnd(-10,10),life:rnd(.8,1.2),add:0,a:.55,cw:.45,ch:.45}))}
  // 군집 출현: 맵의 틈에서 연기와 함께 기어 나온다
  for(const b of S.breach){const a=time-b.t0;if(a>.6&&a<2.6)em(b,'s',22,dt,()=>hp('swarm_b',b.x+rnd(-16,16),b.y+rnd(-6,6),{gy:b.y+1,s:rnd(36,66),up:rnd(50,110),vx:rnd(-14,14),life:rnd(.8,1.1),grow:.6,add:1,ay:.85}));
    if(a>1.0&&b.out<b.n&&a>1.0+b.out*.35){b.out++;addEnemy({angle:Math.atan2(b.y-p.y,b.x-p.x),radius:Math.max(60,Math.hypot(b.x-p.x,b.y-p.y))})}}
  S.breach=S.breach.filter(b=>time-b.t0<3.4);
  // 부활: 되살아나는 자리에 혼불이 솟는다
  for(const s of S.souls){const a=time-s.t0;if(a<1.3)em(s,'s',20,dt,()=>hp(Math.random()<.7?'revive_b':'revive_c',s.x+rnd(-12,12),s.y+rnd(-5,5),{gy:s.y+1,s:rnd(26,48),up:rnd(60,120),vx:rnd(-12,12),life:rnd(.7,1),grow:.5,add:1,ay:.85}))}
  S.souls=S.souls.filter(s=>time-s.t0<2.2);
  // 적에게 걸리는 효과(재생, 변이 폭주, 폭주, 질주): 화면에 보이는 적 몸에서 기운이 피어오른다
  const rage=p.stageSurge?(K0==='mutation'?'mutation':'surge'):'';
  if(rage||K0==='regen'||K0==='rush'){let n=0;for(const e of enemies){if(e.hp<=0||e.type==='boss'||!vis(e))continue;if(++n>26)break;
      if(rage){em(e,'hzA',6,dt,()=>hp(rage+'_a',e.x+rnd(-16,16),e.y+rnd(-4,6),{gy:e.y-1,s:rnd(24,40)*(e.elite?1.5:1),up:rnd(30,70),vx:rnd(-10,10),life:rnd(.5,.8),grow:.3,add:1,ay:.8,cw:.45,ch:.45}));if(Math.random()<dt*1.6)hp(rage+'_c',e.x+rnd(-14,14),e.y-rnd(8,30),{gy:e.y-1,s:rnd(18,30),up:rnd(20,60),life:rnd(.4,.7),add:1})}
      else if(K0==='regen')em(e,'hzA',2.2,dt,()=>hp(Math.random()<.5?'regen_a':'regen_c',e.x+rnd(-14,14),e.y+rnd(-6,6),{gy:e.y-1,s:rnd(20,34),up:rnd(26,56),vx:rnd(-8,8),life:rnd(.6,.9),add:1,ay:.8,cw:.45,ch:.45}));
      else if(e.type==='runner'&&Math.random()<dt*10)hp('cave_c',e.x,e.y+4,{gy:e.y-2,s:rnd(30,50),life:rnd(.4,.7),grow:1,add:0,flat:1,a:.5})}}}
function swarm(){for(let i=0;i<4;i++){const s=spot();S.breach.push({x:s.x,y:s.y,t0:time+rnd(0,1.6),out:0,n:2})}}
function revive(e){if(vis(e))S.souls.push({x:e.x,y:e.y,t0:time})}
function ground(){for(const h of S.list){const Z=ZK[h.k],k=h.k,T=HZ_T,a=time-h.t0,e=smo(a/T),post=a-T,out=post>0?1-smo((post-Z.linger+.7)/.7):1;if(a<0)continue;
    if(Z.scorch&&post>0)shadow(h.x,h.y,h.r*.7,h.r*.3,.75*out);
    if(Z.inner){for(const s of h.sub){const te=smo((a-s.dl*4)/T);pool(h.x+s.dx,h.y+s.dy,34*(.4+.6*te),Z.c,(post>0?.3*out:.12+.24*te))}continue}
    if(post<=0){pool(h.x,h.y,h.r*1.15*(.35+.65*e),Z.c,.1+.22*e+.05*Math.sin(time*9)*e);if(Z.sky)shadow(h.x,h.y,h.r*.9*(.3+.7*e),h.r*.36*(.3+.7*e),.75*e)}
    else pool(h.x,h.y,h.r*1.3,Z.c,(Z.slow?.18:.34*Math.max(0,1-post/.5))*out);
    if(k==='water')fel('water_a',h.x,h.y,h.r*2.3*(.4+.6*e),(post<=0?.3+.7*e:out),.5,0,1,1,time*(1.4+1.2*e),1);
    if(k==='ice')fel('ice_a',h.x,h.y,h.r*2.4*(.25+.75*eo(a/(T*.9))),(post<=0?.4+.6*e:out)*.95,.5,0,1,1,0,1)}
  for(const b of S.breach){const a=time-b.t0;if(a<0)continue;const g=smo(a/.9),o=1-smo((a-2.5)/.9);shadow(b.x,b.y,46*g,20*g,.8*o);fel('swarm_a',b.x,b.y,110*(.3+.7*g),g*o,.5,1,1,1,0,1);fel('swarm_c',b.x,b.y,150*(.4+.6*smo((a-.6)/1)),smo((a-.6)/.6)*o*.8,.5,1,1,1,time*.3,1);pool(b.x,b.y,50*g,'#8a3cff',.16*g*o)}
  for(const s of S.souls){const a=time-s.t0,g=smo(a/.5),o=1-smo((a-1.3)/.9);pool(s.x,s.y,44*g,'#7fffe0',.22*g*o);fel('revive_a',s.x,s.y,84*(.4+.6*g),g*o*(.8+.2*Math.sin(time*11)),.5,1)}
  for(const f of S.fogs){const t=time-f.t0;if(t<0)continue;const al=f.a*smo(t/1.8)*(1-smo((t-f.life+2.2)/2.2));fel(f.n,f.x+f.vx*t,f.y+f.vy*t,f.w*(1+.04*Math.sin(t*.5)),al,.5,0,f.fl)}}
function bolt(){const h=this.h,post=time-h.t0-HZ_T;if(post<0||post>.5)return;const fl=post<.06?1:post<.11?.25:post<.17?.95:post<.22?.3:post<.27?.7:Math.max(0,1-(post-.27)/.23),fx_=(post<.11||post>.22)?1:-1;fel('bolt_b',h.x+(fx_<0?6:0),h.y+4,130*h.r/60,fl,1,1,fx_,2.3);if(post<.3)pool(h.x,h.y,150,'#ffffff',.5*fl)}
function tear(){const h=this.h,a=time-h.t0,post=a-HZ_T;if(a<0||post>.15)return;const g=smo(a/HZ_T),fl=.7+.3*Math.sin(time*41)*Math.sin(time*17);fel('rift_a',h.x+Math.sin(time*53)*1.5*g,h.y+4,46*h.r/60,(.3+.7*g)*fl*(post>0?1-post/.15:1),1,1,1,.2+.8*eo(a/HZ_T))}
function actors(list){if(!S.list.length&&!hzP.length&&!S.breach.length&&!S.souls.length&&!S.fogs.length)return;list.push({depth:-1e9,mxf:ground});
  for(let i=hzP.length-1;i>=0;i--)if(time-hzP[i].t0>=hzP[i].life)hzP.splice(i,1);
  for(const q of hzP)list.push({depth:q.gy,mxf:hzPf,q,fx:1});
  for(const h of S.list){if(h.k==='bolt')list.push({depth:h.y+2,mxf:bolt,h,fx:1});if(h.k==='rift')list.push({depth:h.y+2,mxf:tear,h,fx:1})}}
function screen(){if(S.fogV>.01){const v=S.fogV,r0=110+(H*.5-110)*(1-v),g=ctx.createRadialGradient(W/2,H/2,r0*.55,W/2,H/2,r0*1.5);g.addColorStop(0,'rgba(16,30,30,0)');g.addColorStop(1,'rgba(14,26,27,'+(.93*v)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}
const on=st=>S.st===st&&S.stT>time;
function speed(){return (on('shock')?0:1)*(on('crush')?.5:1)}
function dmgMul(){return on('erode')?1.2:1}
function cdMul(){return on('seal')?.7:1}
return {tick,actors,screen,swarm,revive,speed,dmgMul,cdMul,state:S,zones:ZK,kinds:MAPFX,_test:{spot,setSt}};
})();
/* AIU_HZ END */
