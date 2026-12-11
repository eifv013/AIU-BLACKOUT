"""2026-12-11 사용자: 캐릭터 둘레에 남아 있던 '선으로 그린' 이펙트 전부 정리.
- 기본 효과(fx) 그리기: beam/line(선), slash(호 선), fire/ice/impact/pulse/ring/vortex(동그라미 선 + 바큇살) → 부드러운 빛(굽힌 그라데이션)으로
- COMBAT VFX 2.0 장식(renderWeaponAccent 바큇살 표식, renderTierVfx 금빛 바퀴/화살촉/고리, renderImpactVfx 바늘 선) → 끔, 타격은 작은 빛만
- slash 효과는 스칼렛 칼날(검은 몸통 + 날 빛 + 거친 터치)로 바꿔 그림(window.__fdxSlash)
- 화염 방사 부채꼴 테두리 선 제거
멱등(이미 바뀐 곳은 건너뜀)."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
SOFT=r"""/*NOLINES1211*/function softTint(key,col,w,h,paint){return bakedGradient(key+col,w,h,g=>paint(g,col))}
function softBeamArt(col){return softTint('sbeam',col,96,24,(g,c)=>{const v=g.createLinearGradient(0,0,0,24);v.addColorStop(0,c+'00');v.addColorStop(.5,c);v.addColorStop(1,c+'00');g.fillStyle=v;g.fillRect(0,0,96,24);g.globalCompositeOperation='destination-in';const hz=g.createLinearGradient(0,0,96,0);hz.addColorStop(0,'#0000');hz.addColorStop(.12,'#000f');hz.addColorStop(.85,'#000f');hz.addColorStop(1,'#0000');g.fillStyle=hz;g.fillRect(0,0,96,24)})}
function softGlowArt(col){return softTint('sglow',col,64,64,(g,c)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c+'cc');r.addColorStop(.35,c+'66');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64)})}
function softHex(c){c=String(c||'#ffffff');if(/^#[0-9a-f]{3}$/i.test(c))c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];return /^#[0-9a-f]{6}/i.test(c)?c.slice(0,7):'#ffffff'}
function softFx(f,a){const col=softHex(f.color),q=1-a;ctx.globalCompositeOperation='lighter';
 if(f.kind==='beam'||f.kind==='line'){if(!Number.isFinite(f.x2)||!Number.isFinite(f.y2))return;const dx=f.x2-f.x,dy=f.y2-f.y,len=Math.hypot(dx,dy)||1;ctx.translate(f.x,f.y);ctx.rotate(Math.atan2(dy,dx));const w=f.kind==='line'?14:22;ctx.globalAlpha=a*.55;ctx.drawImage(softBeamArt(col),-4,-w/2,len+8,w);ctx.globalAlpha=a*.85;ctx.drawImage(softBeamArt('#ffffff'),0,-w*.12,len,w*.24);return}
 const r=Math.max(8,f.r||20);if(f.kind==='slash'){ctx.globalAlpha=a*.35;const S=r*1.6;ctx.drawImage(softGlowArt(col),f.x-S,f.y-S*.8,S*2,S*1.6);return}
 const rr=r*(.45+.6*q),S=rr*1.15;ctx.globalAlpha=a*(f.kind==='ring'||f.kind==='pulse'?.32:.45);ctx.drawImage(softGlowArt(col),f.x-S,f.y-S*.82,S*2,S*1.64)}
function softSpark(f,a){const r=(f.r||12)*(f.critical?1.6:1.05),col=softHex(f.color);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*(f.critical?.85:.6);ctx.drawImage(softGlowArt(col),f.x-r,f.y-r,r*2,r*2);ctx.globalAlpha=a*.7;const k=r*.45;ctx.drawImage(softGlowArt('#ffffff'),f.x-k,f.y-k,k*2,k*2);ctx.restore()}
"""
def rep(a,b,need=True):
    global s
    if a in s:s=s.replace(a,b);return 1
    if need:assert b in s or '/*NOLINES1211*/' in s,a[:80]
    return 0
n=0
# 1) 기본 fx 그리기 가지 → softFx
i=s.find("else if(f.kind==='beam'){ctx.lineCap='round';ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x2,f.y2);ctx.lineWidth=12;")
if i>=0:
    j=s.find("ctx.restore();renderCombatVfx(f,a)}",i);assert j>0
    s=s[:i]+"else{softFx(f,a)}"+s[j:];n+=1
# 2) COMBAT VFX 2.0: 장식 끔, 타격은 빛만
i=s.find("function renderCombatVfx(f,a){")
if i>=0 and 'softSpark(f,a)}' not in s[i:i+200]:
    j=s.find("\nfunction effect(",i);assert j>0
    s=s[:i]+"function renderCombatVfx(f,a){if(!Number.isFinite(a)||a<=0)return;if(f.kind==='impactSpark'){if(vfxImpactBudget>0){vfxImpactBudget--;softSpark(f,a)}}}"+s[j:];n+=1
# 3) slash 효과 → 스칼렛 칼날
n+=rep("function effect(kind,x,y,r,color,extra={}){const awake=","function effect(kind,x,y,r,color,extra={}){if(kind==='slash'&&r>0&&window.__fdxSlash){try{if(window.__fdxSlash(x,y,r,color)){burst(x,y,color,Math.min(28,Math.ceil(r/6)),Math.min(320,r*2));shake=Math.max(shake,Math.min(9,r/25));return}}catch(_){}}const awake=")
# 4) 화염 방사 부채꼴 테두리 선
n+=rep("ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}if(p.barrier>0)","ctx.closePath();ctx.fill();ctx.restore()}if(p.barrier>0)")
# 5) 불꽃 줄기(kSpray) 긴 바늘 선 → 짧은 불티로
n+=rep("L:o.L||40,k:o.k||.06","L:Math.min(o.L||40,10),k:o.k||.06")
# 6) 사신 낫 잔상(가는 분홍 갈고리 선) 제거, 낫 그림 자체는 그대로
n+=rep("if(u>0&&u<1)for(let k=4;k>0;k--){const e2=Math.max(0,e-k*.07);drawAt(o.a0+(o.a1-o.a0)*e2,f*.09*(5-k),1.2)}drawAt(phi,","drawAt(phi,")
# 7) 총알 궤적(beam): 선 두 줄 + 물결 선 → 부드러운 빛 띠(꼬리는 흐리게)
_a="let g=c.createLinearGradient(tx,ty,hx,hy);g.addColorStop(0,rgba(o.color,0));g.addColorStop(1,rgba(o.color,.34*fade));c.strokeStyle=g;"
_i=s.find(_a)
if _i>=0:
    _j=s.find("if(head<1)glow(c,'#ffffff',hx,hy,",_i);assert _j>0
    s=s[:_i]+"{const ll=Math.hypot(hx-tx,hy-ty);if(ll>1){const W=N(o,[10,13,16,20]);c.save();c.translate(tx,ty);c.rotate(a);c.globalAlpha=.6*fade;c.drawImage(softBeamArt(softHex(o.color)),0,-W/2,ll,W);c.globalAlpha=.9*fade;c.drawImage(softBeamArt('#ffffff'),ll*.3,-W*.14,ll*.7,W*.28);c.restore();c.globalAlpha=1}}\n  "+s[_j:];n+=1
# 8) 차원 검격: 시스템(rift 줄 수, 각도, 길이)은 그대로 두고 그림만 바꿈 → R.rift 안의 window.__fdxRift 훅(fu3_draft.js)에서 곧은 스칼렛 칼날로 그림
_old="if(kind==='slash'){try{if(window.__fdxSlash&&window.__fdxSlash(o.x,o.y,Math.max(50,o.r||60),o.color)){if(o.t>=2)window.__fdxSlash(o.x,o.y,Math.max(50,o.r||60)*.85,o.color);return}}catch(_){}spawnRift(o);return}"
if _old in s:s=s.replace(_old,"if(kind==='slash'){spawnRift(o);return}");n+=1
# 9) 베기 계열 공통: 초승달 그림(drawSlash)과 베기용 빛줄기(drawStreak: 연쇄 베기, 발도, 절단, 휩쓸기)는 그림만 스칼렛 칼날로(궤적, 타이밍은 그대로)
if "window.__fdxArc&&window.__fdxArc" not in s: n+=rep("function drawSlash(c,spr,x,y,R,ang,k,al,ghost=2,dir=1,sq=1){al*=SK.am;if(al<=.02)return;","function drawSlash(c,spr,x,y,R,ang,k,al,ghost=2,dir=1,sq=1){al*=SK.am;if(al<=.02)return;try{if(window.__fdxArc&&window.__fdxArc(c,spr,x,y,R,ang,k,al,dir,sq))return}catch(_){}")
if 'function drawStreakB(' not in s:
    _k=s.find("function drawStreak(c,spr,x,y,ang,L,T,al,k=1){");assert _k>0
    s=s[:_k]+"function drawStreakB(c,spr,x,y,ang,L,T,al,k=1){try{if(window.__fdxLine&&k>0&&al*SK.am>.02&&window.__fdxLine(c,spr,x,y,ang,L,T,al*SK.am,k))return}catch(_){}drawStreak(c,spr,x,y,ang,L,T,al,k)}\n"+s[_k:];n+=1
import re as _re
for _nm in ['aSlash','iai','iaiarc','sever','sweep']:
    for _m in list(_re.finditer(r'\bR0?\.'+_nm+r'=\(',s))[::-1]:
        _i=_m.start();_j=_re.compile(r'\nR0?\.[A-Za-z0-9_]+=').search(s,_i+5).start();_seg=s[_i:_j]
        if 'drawStreak(c,' in _seg:s=s[:_i]+_seg.replace('drawStreak(c,','drawStreakB(c,')+s[_j:];n+=1
# 차원 검격 그림 훅은 모든 R.rift 정의에(뒤 정의가 실제로 쓰임)
_H="try{if(window.__fdxRift&&window.__fdxRift(o))return}catch(_){}"
for _m in list(_re.finditer(r'\bR\.rift=\(c,o,q,age\)=>\{',s))[::-1]:
    if not s[_m.end():].startswith(_H):s=s[:_m.end()]+_H+s[_m.end():];n+=1
# 10) 광휘 파동(dawn)의 빛살 바퀴 그림(sRays: 금빛 바큇살) → 부드러운 빛, 탐지 파동(scan)의 격자 십자 선과 조준 모서리 선 → 없앰(적 위 작은 빛만)
n+=rep("img(c,sRays(),o.x,o.y,r*(.3+.85*s),N(o,[.55,.7,.8,.9])*f,o.rot+age*.5);","glow(c,'#ffe2a0',o.x,o.y,r*(.3+.85*s),N(o,[.26,.32,.38,.44])*f);",False)
n+=rep("if(o.t>=3)img(c,sRays(),o.x,o.y,r*(.2+.7*s),.6*f,-o.rot-age*.8);","",False)
_a=s.find("const g=r*.13,n=Math.ceil(r/g)+1;c.strokeStyle=rgba(mix(o.color,'#ffffff',.4),.9*fade);")
if _a>=0:
    _b=s.find("c.stroke()",_a);s=s[:_a]+s[_b+len("c.stroke()"):];n+=1
_a=s.find("c.globalAlpha=1;c.strokeStyle=rgba(o.color,.9*fadeA);c.lineWidth=1.2;c.save();c.translate(e.x,e.y);")
if _a>=0:
    _b=s.find("c.restore()}};",_a);s=s[:_a]+"glow(c,o.color,e.x,e.y,sz*1.4,.45*fadeA*k)}};"+s[_b+len("c.restore()}};"):];n+=1
# 함수 정의 넣기
if '/*NOLINES1211*/' not in s:
    k=s.find("function renderCombatVfx(f,a){");s=s[:k]+SOFT+s[k:];n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
