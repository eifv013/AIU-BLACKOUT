/*OPGX BEGIN (돌발 임무 개편: tools/opg/apply_missions.py 가 넣음)*/
function opgXNear(x,y,n,r){for(let i=0;i<n;i++){opgRoom();const a=Math.random()*6.283,d=r*(.6+Math.random()*.5),qx=x+Math.cos(a)*d,qy=y+Math.sin(a)*d*.8;addEnemy({angle:Math.atan2(qy-p.y,qx-p.x),radius:Math.max(70,Math.hypot(qx-p.x,qy-p.y))})}}
function opgXKill(e){const m=opg().mission;if(m&&m.type==='purge'&&m.pts&&m.pts[0]){const z=m.pts[0];if(((e.x-z.x)/200)**2+((e.y-z.y)/124)**2<1.15)m.prog=Math.min(m.need,(m.prog||0)+1)}}
function opgXFree(m){for(const e of enemies)if(e.opgCling)e.opgCling=0}
/*OPGX END*/
function opgStartMission(s){const o=opg(),id=(o.seq=(o.seq||0)+1),type=OPG_MISSION_ORDER[(id-1)%OPG_MISSION_ORDER.length],TL={seal:40,purge:35,hunt:45,collect:35,hold:40,escort:60,chain:60},lim=Math.max(25,Math.min(TL[type]||45,OPG.floor[s]-time));
 const m={id,type,until:time+lim,need:3,prog:0,pts:[]},pt=(a,d,x)=>{const q={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,t:0,ok:false,...(x||{})};m.pts.push(q);return q};
 if(type==='seal'){for(let k=0;k<3;k++)pt(Math.PI*(.12+.38*k)+(Math.random()-.5)*.25,140+Math.random()*80)}
 else if(type==='hold'){pt(Math.PI*(.2+Math.random()*.6),170);m.need=12}
 else if(type==='purge'){pt(Math.random()*6.283,170);m.need=[45,60,75,90][Math.min(3,Math.floor(stageIndex/5))]}
 else if(type==='collect'){for(let k=0;k<5;k++)pt(Math.PI*(-.15+1.3*(k+Math.random()*.8)/5),110+Math.random()*130);m.need=5}
 else if(type==='escort'){pt(Math.random()*6.283,180);pt(Math.random()*6.283,800,{dest:true});m.need=1;m.cl=0;m.pct=0}
 else if(type==='chain'){pt(Math.random()*6.283,220);m.need=5}
 else{for(let k=0;k<3;k++){opgRoom();const a=Math.random()*6.28,e=addEnemy({type:'elite',angle:a});if(e){e.mtag=id;e.hp*=1.6;e.maxHp*=1.6;e.speed*=1.5;for(let j=0;j<5;j++){opgRoom();addEnemy({angle:a+(Math.random()-.5)*.3})}}}m.need=Math.max(1,enemies.filter(e=>e.mtag===id).length)}
 AIU_MAPX.place(m);m.pts.forEach((q,i)=>{q.born=time+.35+i*.22});if(type==='chain'){const q=m.pts[0];q.due=q.born+1.1+4.6;m.until=q.due}
 o.fade=null;o.mission=m;opgBanner(OPG_MISSION_NAME[type],OPG_MISSION_HOW[type]);p.itemNotice='돌발 임무 / '+OPG_MISSION_NAME[type];p.itemNoticeTime=3;burst(p.x,p.y,'#c9a6ff',16,180);shake=Math.max(shake,2);deviceVibrate([20,30,20])}
function opgMissionTick(dt){const o=opg(),m=o.mission;if(!m||typeof m!=='object'){o.mission=null;return}
 if(m.type==='seal'){for(const q of m.pts){if(q.ok)continue;if(Math.hypot(p.x-q.x,p.y-q.y)<85){if(!q.amb){q.amb=1;opgXNear(q.x,q.y,8,240)}q.t+=dt;if(q.t>=3.5){q.ok=true;burst(q.x,q.y,'#7fe8ff',22,220);shake=Math.max(shake,2)}}else q.t=Math.max(0,q.t-dt*1.4)}m.prog=m.pts.filter(q=>q.ok).length}
 else if(m.type==='hold'){const q=m.pts[0];if(q){if(Math.hypot(p.x-q.x,p.y-q.y)<95)q.t+=dt;else q.t=Math.max(0,q.t-dt*3.6);m.prog=Math.min(m.need,q.t)}}
 else if(m.type==='purge'){}
 else if(m.type==='collect'){for(const q of m.pts){if(!q.ok&&time>(q.born||0)+.7&&Math.hypot(p.x-q.x,p.y-q.y)<48){q.ok=true;q.gotAt=time;burst(q.x,q.y,'#bde7ff',14,170);opgXNear(q.x,q.y,5,240)}}m.prog=m.pts.filter(q=>q.ok).length}
 else if(m.type==='escort'){const A=m.pts[0],B=m.pts[1];if(A&&B&&time>(A.born||0)+.7){let cl=0;for(const e of enemies){if(e.hp<=0){e.opgCling=0;continue}if(e.opgCling===m.id)cl++}
   for(const e of enemies){if(cl>=4)break;if(e.hp<=0||e.opgCling||e.type==='boss'||e.elite)continue;if(Math.hypot(e.x-A.x,e.y-A.y)<30){e.opgCling=m.id;e.opgA=Math.atan2(e.y-A.y,e.x-A.x);cl++;shake=Math.max(shake,1.5)}}
   m.cl=cl;m.near=Math.hypot(A.x-p.x,(A.y-p.y)/.62)<130;const L=Math.hypot(B.x-A.x,B.y-A.y);m.L0=m.L0||L;m.pct=Math.max(0,Math.min(1,1-L/m.L0));
   if(m.near&&L>1){const s=Math.min(L,46*Math.max(0,1-.3*cl)*dt);A.x+=(B.x-A.x)/L*s;A.y+=(B.y-A.y)/L*s}
   for(const e of enemies)if(e.opgCling===m.id&&e.hp>0){e.x=A.x+Math.cos(e.opgA)*24;e.y=A.y+Math.sin(e.opgA)*14+4;e.lockUntil=time+.3}
   if(L<14){B.ok=true;m.prog=1;burst(B.x,B.y,'#e8c783',22,220)}}}
 else if(m.type==='chain'){const q=m.pts[m.pts.length-1];m.until=q.due;if(!q.ok&&time>(q.born||0)+.9&&Math.hypot(p.x-q.x,p.y-q.y)<55){q.ok=true;m.prog++;burst(q.x,q.y,'#7fe8ff',18,200);shake=Math.max(shake,2);
   if(m.prog<m.need){let n=null;for(let t=0;t<300&&!n;t++){const a=Math.random()*6.283,r=250+Math.random()*70,c={x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r};if(!AIU_MAPX.blocked(c.x,c.y,44)&&m.pts.every(z=>Math.hypot(z.x-c.x,z.y-c.y)>200))n=c}n=n||{x:q.x+280,y:q.y};clampRaid(n,60);const b=time+.05;m.pts.push({x:n.x,y:n.y,t:0,ok:false,born:b,due:b+.9+Math.max(3,4.4-m.prog*.35)});m.until=b+.9+Math.max(3,4.4-m.prog*.35);opgXNear(n.x,n.y,2+m.prog,150)}}}
 else{const alive=enemies.filter(e=>e.mtag===m.id&&e.hp>0).length;m.prog=m.need-alive}
 if(m.prog>=m.need-1e-6)opgEndMission(true);else if(time>=m.until)opgEndMission(false)}
function opgEndMission(ok){const o=opg(),m=o.mission;o.mission=null;o.done=(o.done||0)+1;if(m){opgXFree(m);o.fade={m,t:time}}
 if(ok){runStat().missions++;
  // 보상: 보급 상자 1(보급물자) + 추가 보상 1종 무작위, 12% 확률로 유물 상자 1
  if(chests.filter(c=>!c.source&&!c.artifact).length<4)chests.push({x:p.x+Math.cos(time)*60,y:p.y+Math.sin(time)*60,left:60});
  const R=['gear','credit','barrier','drive','bomb','magnet'],k=R[Math.floor(Math.random()*R.length)];let label='';
  if(k==='gear'){let gid=null;try{gid=pickFieldGear(fieldDropPolicy())}catch(_){}if(gid&&p.drops.length<FIELD_DROP_CAP){p.drops.push({id:gid,x:p.x-46,y:p.y+34,left:FIELD_DROP_LIFE});label='전술 장비'}else{gainRunCredits(40);label='크레딧 40'}}
  else if(k==='credit'){gainRunCredits(40);label='크레딧 40'}
  else if(k==='barrier'){grantBarrier(p.maxHp*.20,6,'item');label='휴대용 방벽'}
  else if(k==='drive'){p.overdrive=Math.max(p.overdrive||0,15);label='과부하 15초'}
  else if(k==='bomb'){const prev=typeof vfxWeaponContext!=='undefined'?vfxWeaponContext:null;try{vfxWeaponContext='_other';for(const e of enemies){if(e.hp<=0||e.type==='boss'||!onScreen(e))continue;damage(e,e.elite?e.maxHp*.35:e.maxHp*3,'#e8c783')}}finally{vfxWeaponContext=prev}burst(p.x,p.y,'#ffe2a8',36,420);label='정화 폭탄'}
  else{collectXpBeacon(true);label='경험치 회수'}
  if(Math.random()<.12){chests.push({x:p.x-60,y:p.y-40,artifact:true,milestone:'opg-'+(m?m.id:0),guardState:2,guardId:'opg-artifact-'+(m?m.id:0),guardSpawned:0});label+=' / 유물 상자'}
  opgBanner('임무 성공',label,true);p.itemNotice='돌발 임무 성공 / '+label;burst(p.x,p.y,'#e8c783',20,200)}
 else{runStat().fails++;for(const e of enemies)if(m&&e.mtag===m.id)e.mtag=0;opgBanner('임무 실패','시간 초과',false,true);p.itemNotice='돌발 임무 실패'}p.itemNoticeTime=3}
function drawOpgMission(){const o=opg(),m=o.mission;if(!m||mode!=='play')return;const z=cameraZoom,c01=v=>Math.max(0,Math.min(1,v));
 // 작은 화살촉 하나로 통일: 지점 위, 정예 머리 위, 화면 가장자리 방향 표시 모두 같은 모양. 진행은 화살촉 아래 퍼센트만
 const head=col=>{ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,0,0,0,11);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.fillRect(-11,-11,22,22);ctx.globalCompositeOperation='source-over';ctx.fillStyle=col;ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-4.6,-3.2);ctx.lineTo(4.6,-3.2);ctx.lineTo(0,3.6);ctx.closePath();ctx.fill();ctx.stroke()};
 const mark=(sx,top,col,txt,al,red)=>{if(al<=0)return;const has=txt!=null,y=top-(has?20:1)+Math.sin(time*3.2)*2;ctx.save();ctx.globalAlpha=al*(.82+.18*Math.sin(time*3.2));ctx.translate(sx,y);head(col);ctx.restore();if(has){ctx.save();ctx.globalAlpha=al;ctx.font='900 12px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(6,6,14,.8)';ctx.fillText(txt,sx+1,top+3);ctx.fillStyle=red?'#ff9a9a':'#f3e8ff';ctx.fillText(txt,sx,top+2);ctx.restore()}};
 const edge=(dx,dy,col)=>{const cx=W/2,cy=H/2,top=Math.min(H/2-12,Math.max(52,opgTop()+26)),k=Math.min(dx>0?(W-18-cx)/dx:dx<0?(18-cx)/dx:Infinity,dy>0?(H-60-cy)/dy:dy<0?(top-cy)/dy:Infinity);if(!Number.isFinite(k)||k<0)return;ctx.save();ctx.translate(cx+dx*k,cy+dy*k);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);ctx.translate(0,Math.sin(time*3.2)*2);ctx.globalAlpha=.82+.18*Math.sin(time*3.2);head(col);ctx.restore()};
 const onS=(sx,sy)=>Math.abs(sx-W/2)<W/2-24&&sy<H-24&&sy>opgTop()+50;
 const put=(q,h,col,txt,red)=>{if(time<(q.born||0)+1.1)return;const sx=W/2+(q.x-p.x)*z,sy=H/2+(q.y-p.y)*z,al=c01((time-(q.born||0)-1.1)/.25);if(onS(sx,sy))mark(sx,sy-h*z,col,txt,al,red);else edge(sx-W/2,sy-H/2,col)};
 ctx.save();
 for(const q of m.pts||[]){
  if(m.type==='seal'){if(!q.ok)put(q,62,'#d9b8ff',Math.round(Math.min(1,q.t/3.5)*100)+'%')}
  else if(m.type==='hold'){if(q.t<m.need)put(q,116,'#d9b8ff',Math.round(Math.min(1,q.t/m.need)*100)+'%')}
  else if(m.type==='collect'){if(!q.ok)put(q,50,'#d9b8ff',null)}
  else if(m.type==='purge')put(q,74,'#ff9a9a',Math.round(Math.min(1,m.prog/m.need)*100)+'%');
  else if(m.type==='escort'){if(q.dest){if(!q.ok)put(q,46,'#ffd58a',null)}else if(!m.pts[1].ok)put(q,70,m.cl?'#ff9a9a':'#bfefff',Math.round((m.pct||0)*100)+'%')}
  else if(m.type==='chain'){if(!q.ok)put(q,40,'#ffd58a',Math.max(0,q.due-time).toFixed(1),q.due-time<1.5)}}
 if(m.type==='hunt')for(const e of enemies){if(e.mtag!==m.id||e.hp<=0)continue;const sx=W/2+(e.x-p.x)*z,sy=H/2+(e.y-p.y)*z;if(onS(sx,sy))mark(sx,sy-((e.r||14)*2.4+8)*z,'#ff9ec8',null,1);else edge(sx-W/2,sy-H/2,'#ff9ec8')}
 ctx.restore()}
