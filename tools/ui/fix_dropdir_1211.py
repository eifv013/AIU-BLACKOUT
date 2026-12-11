"""2026-12-11 사용자: 전투 중 떨어진 아이템이 화면 밖에 있으면 보상 상자처럼 화면 가장자리에 아이콘과 화살표. 가까운 것부터 최대 3개. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
fn=r"""
// 화면 밖 아이템 방향 표시(2026-12-11): 떨어진 아이템 가운데 화면 밖에 있는 가까운 것부터 최대 3개, 상자 표시와 같은 모양(어두운 원 + 아이템 그림 + 화살표)
function drawDropDirection(){if(mode!=='play'||!p||!p.drops||!p.drops.length)return;const cx=W/2,cy=H/2,top=Math.min(H/2-12,Math.max(52,hudCover+26)),list=[];for(const d of p.drops){const a=FIELD_ITEMS[d.id];if(!a)continue;const dx=(d.x-p.x)*cameraZoom,dy=(d.y-p.y)*cameraZoom;if(Math.abs(dx)<W/2-24&&Math.abs(dy)<H/2-24)continue;list.push([Math.hypot(dx,dy),dx,dy,d,a])}if(!list.length)return;list.sort((x,y)=>x[0]-y[0]);
  for(const [dist,dx,dy,d,a] of list.slice(0,3)){const k=Math.min(dx>0?(W-42-cx)/dx:dx<0?(42-cx)/dx:Infinity,dy>0?(H-72-cy)/dy:dy<0?(top-cy)/dy:Infinity);if(!Number.isFinite(k)||k<0)continue;const pulse=visual.reducedUnlock?0:Math.sin(time*4+d.x*.01),near=Math.max(.55,Math.min(1,1.5-dist/1400)),ang=Math.atan2(dy,dx),col=a.color||'#e8c783';
    ctx.save();ctx.translate(cx+dx*k,cy+dy*k);ctx.globalAlpha=near;ctx.fillStyle='rgba(12,13,24,.86)';ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.5;ctx.globalAlpha=near*(.65+.25*pulse);ctx.stroke();ctx.globalAlpha=near;
    ctx.save();ctx.scale(.75,.75);try{drawFieldPickup(d,a)}catch(_){ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,6,0,Math.PI*2);ctx.fill()}ctx.restore();
    ctx.rotate(ang);ctx.translate(20+1.5*pulse,0);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-3,-6);ctx.lineTo(-1,0);ctx.lineTo(-3,6);ctx.closePath();ctx.fill();ctx.restore()}}
"""
a="// ===== 30S-H-SERVER: 현장 보급관 서버 거래 ====="
if 'function drawDropDirection(' not in s:
    assert s.count(a)==1;s=s.replace(a,fn.strip()+'\n'+a);n+=1
c=s.count("drawChestDirection();drawRaidS")
if "drawChestDirection();try{drawDropDirection()}catch(_){}" not in s:
    s=s.replace("drawChestDirection();drawRaidS","drawChestDirection();try{drawDropDirection()}catch(_){}drawRaidS");n+=c
open(P,'w',encoding='utf-8').write(s);print('ok',n)
