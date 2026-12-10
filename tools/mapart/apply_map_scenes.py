"""그린 맵을 TEST 게임에 넣는다. 여러 번 돌려도 결과가 같다.

- docs/test/map/ : 그림(맵 m/, 바닥 결 g/, 장식 pNN, 바닥 흔적과 잔해 xNN, 임무 mission)
- tools/mapart/mapx.js : 게임에 넣는 모듈(AIU_MAPX). 그림 정보는 mapx_data.json 에서 채운다
- 맵 그림이 없는 스테이지는 예전 바닥 그대로 나온다

사용: python3 tools/mapart/apply_map_scenes.py [docs/test/index.html]
"""
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__))
path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', '..', 'docs', 'test', 'index.html')
s = open(path, encoding='utf-8').read()
mod = open(os.path.join(here, 'mapx.js'), encoding='utf-8').read().replace('/*MAPX_DATA*/null', open(os.path.join(here, 'mapx_data.json'), encoding='utf-8').read().strip())

BEGIN, END = '/* AIU_MAPX BEGIN', '/* AIU_MAPX END */\n'
if BEGIN in s:
    a = s.index(BEGIN); b = s.index(END, a) + len(END); s = s[:a] + mod + s[b:]
else:
    anchor = '// Ground, secondary surface, route, and scenery in actual sector order.'
    assert s.count(anchor) == 1, '모듈 넣을 자리를 못 찾음'
    s = s.replace(anchor, mod + anchor)

def hook(old, new, label):
    global s
    if new in s: return
    # 돌발 임무 개편(tools/opg/apply_missions.py)이 들어간 뒤에는 옛 임무 함수용 연결을 건너뛴다
    if '/*OPGX BEGIN' in s and label not in ('바닥','장식 그리기','임무 그림 순서','임무 그림 그리기','부수는 물건','부수는 물건 자리'): return
    n = s.count(old)
    if n != 1: raise SystemExit(f'[{label}] 기준 문장 {n}회 (1회여야 함)')
    s = s.replace(old, new)

hook("function drawSectorGround() {\n  fieldDecor.length=0;\n", "function drawSectorGround() {\n  fieldDecor.length=0;\n  if(AIU_MAPX.ground())return;\n", '바닥')
hook("function paintFieldDecor(d){\n  ctx.save();", "function paintFieldDecor(d){\n  if(d.mx){AIU_MAPX.paintDecor(d);return}\n  ctx.save();", '장식 그리기')
hook("for(const d of fieldDecor)fieldActors.push({depth:d.y+d.size*.24,decor:d});", "for(const d of fieldDecor)fieldActors.push({depth:d.y+d.size*.24,decor:d});AIU_MAPX.actors(fieldActors);", '임무 그림 순서')
hook("    else if(item.decor)paintFieldDecor(item.decor);", "    else if(item.mxf)item.mxf();\n    else if(item.decor)paintFieldDecor(item.decor);", '임무 그림 그리기')
hook("if(!drawFieldArt(fieldArt.scenery,4+(o.kind||0),4,0,-2,39,1)){", "if(!AIU_MAPX.breakable(o)&&!drawFieldArt(fieldArt.scenery,4+(o.kind||0),4,0,-2,39,1)){", '부수는 물건')
hook("if(p.breakables.some(o=>Math.hypot(o.x-x,o.y-y)<90))return;p.breakables.push(", "if(p.breakables.some(o=>Math.hypot(o.x-x,o.y-y)<90)||AIU_MAPX.blocked(x,y,26))return;p.breakables.push(", '부수는 물건 자리')
hook(" o.mission=m;opgBanner(OPG_MISSION_NAME[type],OPG_MISSION_HOW[type]);", " AIU_MAPX.place(m);o.mission=m;opgBanner(OPG_MISSION_NAME[type],OPG_MISSION_HOW[type]);", '임무 자리')
# 임무 지점의 세로 빛기둥은 그림이 생겼으므로 뺀다(바닥 빛과 글자는 그대로)
hook("   ctx.save();ctx.translate(sx,sy-80);ctx.scale(.14,1);g=ctx.createRadialGradient(0,0,0,0,0,110);", "   if(window.AIU_MAPX_OFF){ctx.save();ctx.translate(sx,sy-80);ctx.scale(.14,1);g=ctx.createRadialGradient(0,0,0,0,0,110);", '빛기둥 1')
hook("ctx.fillRect(-110,-110,220,220);ctx.restore();ctx.globalCompositeOperation='source-over';\n   ", "ctx.fillRect(-110,-110,220,220);ctx.restore()}ctx.globalCompositeOperation='source-over';\n   ", '빛기둥 2')
# "추적 대상" 글자와 머리 위 삼각 표식을 뺀다(사용자 지시)
hook("ctx.fillStyle='#ff9ec8';ctx.beginPath();ctx.moveTo(sx,y+10);ctx.lineTo(sx-8,y);ctx.lineTo(sx+8,y);ctx.closePath();ctx.fill();ctx.font='900 12px -apple-system,\"Apple SD Gothic Neo\",sans-serif';ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText('추적 대상',sx+1,y-5);ctx.fillStyle='#ffd6e8';ctx.fillText('추적 대상',sx,y-6)}else opgEdgeArrow(", "void y}else opgEdgeArrow(", '추적 대상 글자')
# 임무 지점 위의 글자 알약("여기 서기", "봉쇄 N%", "표본", "신호기 줍기" 등)을 뺀다(사용자 지시). 진행은 그림이 바뀌는 것으로 보인다
if "const lab=m.type==='seal'" in s:
    s, n = re.subn(r"   const lab=m\.type==='seal'.*?ctx\.fillText\(lab,sx,ty\)\}", "   }", s, count=1, flags=re.S)
    assert n == 1, '임무 지점 글자 자리를 못 찾음'
hook("hunt:'표시된 정예 3마리 처치'", "hunt:'정예 3마리 처치'", '정예 추적 안내 글')
open(path, 'w', encoding='utf-8').write(s)
print('ok', len(s), '추적 대상 남은 곳', s.count("'추적 대상'"))
