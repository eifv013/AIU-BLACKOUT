#!/usr/bin/env python3
"""맵 효과(구역 전용 이상현상)를 TEST 게임에 넣는다. 여러 번 돌려도 결과가 같다. (2026-12-10 사용자 지시)
- docs/test/map/fx/ : 효과 그림 54장(구역 18종 x 3장)
- tools/hz/hz_lab.js : 시안의 조각 입자 엔진(그대로 가져다 씀) / tools/hz/hz_game_tail.js : 게임 연결부
- window.AIU_HZ_OFF=true 로 끄면 예전 위험 지대(요원 자리, 12초 고정)로 돌아간다
사용: python3 tools/hz/apply_map_effects.py docs/test/index.html"""
import sys,os,json
here=os.path.dirname(os.path.abspath(__file__));path=sys.argv[1];s=open(path,encoding='utf8').read();s0=s
lab=open(os.path.join(here,'hz_lab.js'),encoding='utf8').read()
core=lab[lab.index('const FXM='):lab.index('function hzZone(')].replace('/*FXJSON*/{}',open(os.path.join(here,'fx.json')).read().strip())
core=core[:core.index('function hzPDraw(list)')]
head='''/* AIU_HZ BEGIN (맵 효과: tools/hz/apply_map_effects.py 가 넣음) */
const AIU_HZ=(()=>{
const IM={},img=(k,src)=>{if(IM[k])return IM[k];const i=new Image();i.src='map/'+src;return IM[k]=i};
const clamp01=v=>Math.max(0,Math.min(1,v));
const _pl={};function pool(x,y,r,col,a){if(a<=.01)return;let c=_pl[col];if(!c){c=_pl[col]=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d'),g=q.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,col+'ff');g.addColorStop(.5,col+'59');g.addColorStop(1,col+'00');q.fillStyle=g;q.fillRect(0,0,96,96)}ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha*=Math.min(1,a);ctx.drawImage(c,x-r,y-r*.62,r*2,r*1.24);ctx.restore()}
let _sh=null;function shadow(x,y,rx,ry,a){if(a<=.01)return;if(!_sh){_sh=document.createElement('canvas');_sh.width=_sh.height=64;const q=_sh.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}ctx.save();ctx.globalAlpha*=Math.min(1,a);ctx.drawImage(_sh,x-rx,y-ry,rx*2,ry*2);ctx.restore()}
'''
mod=head+core+open(os.path.join(here,'hz_game_tail.js'),encoding='utf8').read()
B,E_='/* AIU_HZ BEGIN','/* AIU_HZ END */\n'
if B in s: a=s.index(B);b=s.index(E_,a)+len(E_);s=s[:a]+mod+s[b:]
else:
    anchor='/* AIU_MAPX BEGIN';assert s.count(anchor)==1;s=s.replace(anchor,mod+anchor)
def hook(old,new,n=1):
    global s
    if new in s: return
    assert s.count(old)==n,(old[:70],s.count(old)); s=s.replace(old,new)
hook("function stageEnvironment(dt){let k=STAGES[stageIndex].gimmick;if(!k)return;","function stageEnvironment(dt){if(!window.AIU_HZ_OFF)AIU_HZ.tick(dt);let k=STAGES[stageIndex].gimmick;if(!k)return;")
hook("if(['water','ice','curse','fire','fall','pressure','rift'].includes(k)){let x=p.x,y=p.y,","if(window.AIU_HZ_OFF&&['water','ice','curse','fire','fall','pressure','rift'].includes(k)){let x=p.x,y=p.y,")
hook("if(k==='swarm'&&!massiveWaveActive()){for(let i=0;i<8;i++)addEnemy()}","if(k==='swarm'&&!massiveWaveActive()){if(window.AIU_HZ_OFF)for(let i=0;i<8;i++)addEnemy();else AIU_HZ.swarm()}")
hook("if(p.stageFog){let fog=ctx.createRadialGradient(","if(!window.AIU_HZ_OFF)AIU_HZ.screen();if(p.stageFog&&window.AIU_HZ_OFF){let fog=ctx.createRadialGradient(")
hook("AIU_MAPX.actors(fieldActors);","AIU_MAPX.actors(fieldActors);if(!window.AIU_HZ_OFF)AIU_HZ.actors(fieldActors);")
hook("function currentSpeed(){return (p.envSlow>0","function currentSpeed(){return AIU_HZ.speed()*(p.envSlow>0")
hook("hazards.splice(i,1)}}p.hp-=incoming}","hazards.splice(i,1)}}p.hp-=incoming*AIU_HZ.dmgMul()}")
hook("}else p.hp-=dt*(e.type==='boss'?26:e.elite?20:11)","}else p.hp-=AIU_HZ.dmgMul()*dt*(e.type==='boss'?26:e.elite?20:11)")
hook("tickWeapons(dt*(p.overdrive>0?1.15:1),near)","tickWeapons(dt*AIU_HZ.cdMul()*(p.overdrive>0?1.15:1),near)")
hook("tickFusions(dt*(p.overdrive>0?1.15:1),near)","tickFusions(dt*AIU_HZ.cdMul()*(p.overdrive>0?1.15:1),near)")
hook("e.revived=true;e.hp=e.maxHp*.4;","e.revived=true;e.hp=e.maxHp*.4;AIU_HZ.revive(e);")
hook("ctx.fillStyle=ic?'#e8f8ff':'#9fd2ff';ctx.fillText('감속',p.x,p.y+38);","ctx.fillStyle=ic?'#e8f8ff':'#9fd2ff';/*HZ: 감속 글자 제거(몸 효과만)*/")
open(path,'w',encoding='utf8').write(s);print('changed' if s!=s0 else 'same')
