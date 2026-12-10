#!/usr/bin/env python3
"""돌발 임무 개편을 TEST 게임에 넣는다. 여러 번 돌려도 결과가 같다. (2026-12-10 사용자 지시)
먼저 tools/mapart/apply_map_scenes.py 를 돌려 그리기 모듈(mapx.js)을 갱신한 뒤 이 스크립트를 돌린다.
사용: python3 tools/opg/apply_missions.py docs/test/index.html"""
import sys,os,re
here=os.path.dirname(os.path.abspath(__file__));path=sys.argv[1];s=open(path,encoding='utf8').read();s0=s
src=open(os.path.join(here,'opg_game.js'),encoding='utf8').read()
def fn_span(text,name):
    i=text.index('function '+name+'(');j=text.index('{',i);d=0
    for k in range(j,len(text)):
        if text[k]=='{':d+=1
        elif text[k]=='}':
            d-=1
            if d==0:return i,k+1
    raise SystemExit('brace '+name)
def new_fn(name):
    a,b=fn_span(src,name);return src[a:b]
for name in ['opgStartMission','opgMissionTick','opgEndMission','drawOpgMission']:
    a,b=fn_span(s,name);s=s[:a]+new_fn(name)+s[b:]
helpers=src[src.index('/*OPGX BEGIN'):src.index('/*OPGX END*/')+len('/*OPGX END*/')]+'\n'
if '/*OPGX BEGIN' in s: a=s.index('/*OPGX BEGIN');b=s.index('/*OPGX END*/',a)+len('/*OPGX END*/\n');s=s[:a]+helpers+s[b:]
else:
    anchor='function opgStartMission(s){';assert s.count(anchor)==1;s=s.replace(anchor,helpers+anchor)
s=re.sub(r"OPG_MISSION_NAME=\{[^}]*\}","OPG_MISSION_NAME={seal:'균열 봉쇄',hunt:'정예 추적',hold:'신호 확보',purge:'긴급 섬멸',collect:'표본 회수',carry:'신호기 운반',escort:'신호기 호위',chain:'연쇄 점화'}",s,count=1)
s=re.sub(r"const OPG_MISSION_ORDER=\[[^\]]*\]","const OPG_MISSION_ORDER=['seal','purge','hunt','collect','hold','escort','chain']",s,count=1)
s=re.sub(r"const OPG_MISSION_HOW=\{[^}]*\}","const OPG_MISSION_HOW={seal:'균열 3곳에 서서 봉쇄하세요',purge:'구역 안에서 적을 쓰러뜨리세요',hunt:'정예 3마리를 처치하세요',collect:'흩어진 표본 5개를 회수하세요',hold:'중계기 옆에서 신호를 확보하세요',escort:'달라붙는 적을 떼어 내며 전달 지점까지 가세요',chain:'꺼지기 전에 다음 지점을 밟으세요',carry:'신호기를 옮기세요'}",s,count=1)
def hook(old,new,n=1):
    global s
    if new in s: return
    assert s.count(old)==n,(old[:70],s.count(old)); s=s.replace(old,new)
# 위쪽 한 줄(칸 없음): 이름, 진행, 남은 시간
a,b=fn_span(s,'opgStatusText');body=s[a:b]
if '/*OPGX*/' not in body:
    i=body.index("if(m)return ");j=body.index(";",body.index("fmtTime(m.until-time)",i))+1
    body=body[:i]+"/*OPGX*/if(m)return OPG_MISSION_NAME[m.type]+' '+(m.type==='hold'?Math.round(Math.min(1,m.prog/m.need)*100)+'%':m.type==='escort'?Math.round((m.pct||0)*100)+'%':Math.floor(m.prog)+' / '+m.need)+'   '+fmtTime(m.until-time);"+body[j:]
    s=s[:a]+body+s[b:]
hook("#opgCard[hidden]{display:none}","#opgCard{display:none!important}#opgCard[hidden]{display:none}")
# 긴급 섬멸: 구역 안에서 잡은 것만 센다
hook("kills++;{const rs=runStat();","kills++;opgXKill(e);{const rs=runStat();")
# 캐릭터와 몬스터(그리고 맵 효과 조각)는 모든 오브젝트 위에 그린다
# 그리는 순서(2026-12-10 사용자 지시): 바닥 → 오브젝트(장식, 임무 물건) → 스킬 장판 → 캐릭터와 몬스터 → 스킬 효과
# 장식은 스킬에 가려져야 하고, 캐릭터와 몬스터는 모든 오브젝트 위에 온다
OLD_BUMP="for(const it of fieldActors)if(it.enemy||it.player||it.fx)it.depth+=1e7;fieldActors.sort((a,b)=>a.depth-b.depth);"
NEW_SORT="/*OBJ_UNDER*/{let n=0;for(const it of fieldActors)if(!it.decor&&!it.ob)fieldActors[n++]=it;fieldActors.length=n}fieldActors.sort((a,b)=>a.depth-b.depth);"
if OLD_BUMP in s: s=s.replace(OLD_BUMP,NEW_SORT)
hook("fieldActors.sort((a,b)=>a.depth-b.depth);",NEW_SORT)
OBJ_FN="function drawFieldObjects(){/*OBJ_UNDER*/if(!p)return;const L=[];for(const d of fieldDecor)L.push({depth:d.y+d.size*.24,decor:d});AIU_MAPX.actors(L);L.sort((a,b)=>a.depth-b.depth);for(const it of L){if(it.mxf)it.mxf();else paintFieldDecor(it.decor)}}\n"
if 'function drawFieldObjects(){' not in s:
    assert s.count('\nfunction drawFieldActors(){')==1; s=s.replace('\nfunction drawFieldActors(){','\n'+OBJ_FN+'function drawFieldActors(){')
hook("drawBreakables();","drawBreakables();drawFieldObjects();")
open(path,'w',encoding='utf8').write(s);print('changed' if s!=s0 else 'same')
