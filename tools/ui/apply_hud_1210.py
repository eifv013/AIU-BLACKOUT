"""2026-12-10 사용자 지적 3가지 (TEST 전용, 여러 번 돌려도 같은 결과)
1. HP: 'HP 129 / 128'처럼 현재 체력이 최대보다 크게 보임 → 현재 체력을 최대 체력 이하로 묶고, 표시도 최대를 넘지 않게
2. 습격 화면 모서리 꺾쇠 4개: 아래쪽 두 개가 위쪽과 같은 방향(아래로 꺾임)이었음 → 아래쪽은 위로 꺾이게, 네 개 모두 같은 길이, 둥근 끝
3. RAID / SURVIVAL 진행바: 1px 선 위에 2px 막대를 얹은 모양 → 둥근 바탕 띠 위에 둥근 채움 막대, 채움은 색이 부드럽게 짙어짐
사용: python3 tools/ui/apply_hud_1210.py docs/test/index.html
"""
import sys
path = sys.argv[1]
s = open(path, encoding='utf-8').read()

def rep(old, new, label):
    global s
    if old not in s:
        print(label, '이미 적용됨(또는 다음 차수로 바뀜)'); return
    n = s.count(old)
    if n != 1:
        raise SystemExit(f'[{label}] 기준 문장 {n}회 (1회여야 함) 중단')
    s = s.replace(old, new); print(label, '적용')

# 1 HP
rep("document.querySelector('#hpLabel').textContent='HP '+Math.max(0,Math.ceil(p.hp))+' / '+Math.round(p.maxHp);",
    "/* 2026-12-10: 현재 체력이 최대보다 크게 보이던 문제(HP 129 / 128) — 체력을 최대 이하로 묶고 표시도 최대를 넘지 않게 */if(p.hp>p.maxHp)p.hp=p.maxHp;{const mx=Math.round(p.maxHp);document.querySelector('#hpLabel').textContent='HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx}",
    'HP 화면')
rep("hpText.textContent='HP '+Math.ceil(p.hp)+' / '+Math.round(p.maxHp)+' / 처치 '",
    "hpText.textContent='HP '+Math.min(Math.round(p.maxHp),Math.max(0,Math.ceil(p.hp)))+' / '+Math.round(p.maxHp)+' / 처치 '",
    'HP 일시정지')
# 2 모서리 꺾쇠
rep("ctx.strokeStyle=tone;ctx.lineWidth=1.3;const xx=side?W-4:4,dir=side?-1:1;for(const yy of [y+2,H-62]){ctx.beginPath();ctx.moveTo(xx+dir*12,yy);ctx.lineTo(xx,yy);ctx.lineTo(xx,yy+17);ctx.stroke()}}",
    "/* 2026-12-10: 아래쪽 꺾쇠가 위쪽과 같은 방향이던 것 → 위 두 개는 아래로, 아래 두 개는 위로 꺾임. 네 개 같은 길이, 둥근 끝 */ctx.strokeStyle=tone;ctx.lineWidth=1.6;ctx.lineCap='round';ctx.lineJoin='round';const xx=side?W-5:5,dir=side?-1:1;for(const [yy,vd] of [[y+3,1],[H-46,-1]]){ctx.beginPath();ctx.moveTo(xx+dir*14,yy);ctx.lineTo(xx,yy);ctx.lineTo(xx,yy+vd*14);ctx.stroke()}}",
    '모서리 꺾쇠')
# 3 진행바
rep("ctx.strokeStyle=tone+'80';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+8,y+21);ctx.lineTo(x+w-8,y+21);ctx.stroke();\n if(a&&!cleanup){const fraction=Math.min(1,remaining/(warning?5:Math.max(1,a.endsAt-a.beginAt)));ctx.fillStyle=tone;ctx.fillRect(x+8,y+21,(w-16)*fraction,2)}",
    "/* 2026-12-10: 진행바 — 둥근 바탕 띠 위에 둥근 채움 막대(왼쪽은 옅고 끝으로 갈수록 짙게) */{const bx=x+9,bw=w-18,by=y+19,bh=3,rr=(X,Y,Wd,Hd)=>{const r=Math.min(Hd/2,Wd/2);ctx.beginPath();ctx.moveTo(X+r,Y);ctx.lineTo(X+Wd-r,Y);ctx.arc(X+Wd-r,Y+r,r,-Math.PI/2,Math.PI/2);ctx.lineTo(X+r,Y+Hd);ctx.arc(X+r,Y+r,r,Math.PI/2,Math.PI*1.5);ctx.closePath()};ctx.fillStyle='#ffffff1c';rr(bx,by,bw,bh);ctx.fill();\n if(a&&!cleanup){const fraction=Math.min(1,remaining/(warning?5:Math.max(1,a.endsAt-a.beginAt))),fw=Math.max(bh,bw*fraction);const g=ctx.createLinearGradient(bx,0,bx+fw,0);g.addColorStop(0,tone+'70');g.addColorStop(1,tone);ctx.fillStyle=g;rr(bx,by,fw,bh);ctx.fill()}}",
    '진행바')
open(path, 'w', encoding='utf-8').write(s)

# ---- 2차 (사용자: 진행바, 경험치 바, HP 바 AI 티 벗기기, 자연스럽게, 실선 쓰지 말 것) ----
s = open(path, encoding='utf-8').read()
# 모서리 꺾쇠: 실선 대신 모서리에서 끝으로 갈수록 흐려지는 부드러운 빛 획
rep("ctx.strokeStyle=tone;ctx.lineWidth=1.6;ctx.lineCap='round';ctx.lineJoin='round';const xx=side?W-5:5,dir=side?-1:1;for(const [yy,vd] of [[y+3,1],[H-46,-1]]){ctx.beginPath();ctx.moveTo(xx+dir*14,yy);ctx.lineTo(xx,yy);ctx.lineTo(xx,yy+vd*14);ctx.stroke()}}",
    "/* 2차: 실선 대신 모서리에서 끝으로 갈수록 흐려지는 빛 획(넓고 옅은 번짐 + 가는 심) */ctx.lineCap='round';const xx=side?W-6:6,dir=side?-1:1;for(const [yy,vd] of [[y+4,1],[H-47,-1]]){for(const [ex,ey] of [[xx+dir*18,yy],[xx,yy+vd*18]]){const g=ctx.createLinearGradient(xx,yy,ex,ey);g.addColorStop(0,tone+'cc');g.addColorStop(1,tone+'00');ctx.strokeStyle=g;ctx.lineWidth=5;ctx.globalAlpha=pulse*.22;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(ex,ey);ctx.stroke();ctx.lineWidth=1.6;ctx.globalAlpha=pulse;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(ex,ey);ctx.stroke()}}}",
    '모서리 꺾쇠 2차')
# 습격 진행바: 바탕은 움푹 들어간 어두운 홈, 채움은 위가 밝고 아래가 짙은 세로 그러데이션(선 없음)
rep("ctx.fillStyle='#ffffff1c';rr(bx,by,bw,bh);ctx.fill();\n if(a&&!cleanup){const fraction=Math.min(1,remaining/(warning?5:Math.max(1,a.endsAt-a.beginAt))),fw=Math.max(bh,bw*fraction);const g=ctx.createLinearGradient(bx,0,bx+fw,0);g.addColorStop(0,tone+'70');g.addColorStop(1,tone);ctx.fillStyle=g;rr(bx,by,fw,bh);ctx.fill()}}",
    "const tg=ctx.createLinearGradient(0,by,0,by+bh);tg.addColorStop(0,'#000000cc');tg.addColorStop(1,'#1a1626aa');ctx.fillStyle=tg;rr(bx,by,bw,bh);ctx.fill();\n if(a&&!cleanup){const fraction=Math.min(1,remaining/(warning?5:Math.max(1,a.endsAt-a.beginAt))),fw=Math.max(bh,bw*fraction);const g=ctx.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'#ffffffaa');g.addColorStop(.35,tone);g.addColorStop(1,tone+'99');ctx.fillStyle=g;rr(bx,by,fw,bh);ctx.fill()}}",
    '습격 진행바 2차')
rep("const bx=x+9,bw=w-18,by=y+19,bh=3,", "const bx=x+9,bw=w-18,by=y+18.5,bh=4,", '습격 진행바 두께')
# HUD 막대(경험치, HP, 오염 정화): 납작한 단색 → 움푹한 홈 + 위가 밝은 세로 그러데이션 채움, 테두리 선과 눈금 실선 없음
CSS = ("<style id=\"barNatural1210\">/* 2026-12-10 사용자: 진행바, 경험치 바, HP 바 AI 티 벗기기(실선 쓰지 말 것) */"
 "#hud #xp,#hud #hpbar{border-radius:4px!important;border:0!important;background:linear-gradient(180deg,#05050a 0%,#151320 100%)!important;box-shadow:inset 0 2px 3px rgba(0,0,0,.8)!important;overflow:hidden!important}"
 "#hud #fill{border-radius:4px!important;background:linear-gradient(180deg,#d6c0ff 0%,#a074f6 40%,#6b40cc 100%)!important;transition:width .25s ease-out}"
 "#hud #hpfill{border-radius:4px!important;background:linear-gradient(180deg,#a2ecc1 0%,#4fbb84 40%,#2b8155 100%)!important;transition:width .2s ease-out}"
 "#hud #xpLabel,#hud #hpLabel{font-weight:800!important;letter-spacing:.3px;color:#fbf8ff!important;text-shadow:0 0 3px #000,0 1px 2px #000!important}"
 "#clock .opgBar{border:0!important;background:linear-gradient(180deg,#05050a,#161321)!important;box-shadow:inset 0 2px 3px rgba(0,0,0,.85)!important}"
 "#clock .opgFill{background:linear-gradient(180deg,#e2ceff 0%,#a77cf7 40%,#6a3fcf 100%)!important;box-shadow:0 0 6px rgba(180,140,255,.4)!important}"
 "#clock .opgMark{width:4px!important;margin-left:-2px!important;top:0!important;bottom:0!important;border-radius:2px!important;background:linear-gradient(180deg,rgba(240,215,158,0),rgba(240,215,158,.85) 50%,rgba(240,215,158,0))!important;opacity:1!important}"
 "</style>")
if 'id="barNatural1210"' not in s:
    i = s.rindex('</style>')+len('</style>'); s = s[:i] + CSS + s[i:]; print('막대 스타일 적용')
else:
    print('막대 스타일 이미 적용됨')
open(path, 'w', encoding='utf-8').write(s)

# ---- 3차 (사용자: AI 티 벗기기) — 막대 안 글자를 가운데 한 덩어리로 박지 않고, 이름은 왼쪽, 수치는 오른쪽에 나눠 놓음(완성 게임 막대처럼) ----
s = open(path, encoding='utf-8').read()
rep("document.querySelector('#xpLabel').textContent='EXP '+Math.min(100,Math.floor(100*p.xp/p.next))+'%';",
    "document.querySelector('#xpLabel').innerHTML='<span>EXP</span><span>'+Math.min(100,Math.floor(100*p.xp/p.next))+'%</span>';",
    '경험치 글자 나눔')
rep("document.querySelector('#hpLabel').textContent='HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx}",
    "document.querySelector('#hpLabel').innerHTML='<span>HP</span><span>'+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx+'</span>'}",
    'HP 글자 나눔')
CSS3 = ("<style id=\"barNatural1210b\">"
 "#hud #xp,#hud #hpbar{border-radius:2px!important}#hud #fill,#hud #hpfill{border-radius:2px!important}"
 "#hud #xpLabel,#hud #hpLabel{display:flex!important;justify-content:space-between;align-items:center;padding:0 6px;box-sizing:border-box}"
 "#hud #xpLabel span:first-child,#hud #hpLabel span:first-child{opacity:.85;letter-spacing:.6px}"
 "</style>")
if 'id="barNatural1210b"' not in s:
    i = s.index('id="barNatural1210"'); i = s.index('</style>', i) + len('</style>'); s = s[:i] + CSS3 + s[i:]; print('막대 글자 배치 적용')
else:
    print('막대 글자 배치 이미 적용됨')
open(path, 'w', encoding='utf-8').write(s)

# ---- 4차 (사용자: 수치를 양옆으로 나누라고 한 적 없음) — 3차의 글자 나눔을 되돌려 원래처럼 가운데 한 줄로 ----
s = open(path, encoding='utf-8').read()
rep("document.querySelector('#xpLabel').innerHTML='<span>EXP</span><span>'+Math.min(100,Math.floor(100*p.xp/p.next))+'%</span>';",
    "document.querySelector('#xpLabel').textContent='EXP '+Math.min(100,Math.floor(100*p.xp/p.next))+'%';",
    '경험치 글자 되돌림')
rep("document.querySelector('#hpLabel').innerHTML='<span>HP</span><span>'+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx+'</span>'}",
    "document.querySelector('#hpLabel').textContent='HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx}",
    'HP 글자 되돌림')
import re as _re
n0 = len(s); s = _re.sub(r'<style id="barNatural1210b">.*?</style>', '', s, flags=_re.S); print('글자 배치 스타일 제거' if len(s) != n0 else '글자 배치 스타일 이미 없음')
open(path, 'w', encoding='utf-8').write(s)
