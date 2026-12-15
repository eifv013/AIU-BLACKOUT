"""작전 임무 패치 (멱등, TEST)
1) 탭 빨간 점 버그: missionRewardCount('daily')가 모든 탭을 합쳐 세던 것 → 그 탭만 셈. 본부 카드는 전체 합계(aiuMissionReady)를 그대로 씀
2) 반복 임무 2종 추가(정예 개체 제거, 스킬 융합) - 서버 aiu_mission_table과 같은 값
3) 반복 임무 중첩 상한(50회) 제거, 쌓인 횟수(×N)와 다음 목표 진행도를 함께 표시
"""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if b in s: return
    if s.count(a)!=1: sys.exit('못 찾음: '+a[:60])
    s=s.replace(a,b)
rep("const tabs=tab&&tab!=='daily'?[tab]:TABS.map(t=>t[0]);","const tabs=tab?[tab]:TABS.map(t=>t[0]);/*MS1215*/")
if "ready=missionRewardCount()}" in s: s=s.replace("ready=missionRewardCount()}","ready=missionRewardCount('daily')}")
rep("ready=missionRewardCount('daily')}","ready=window.aiuMissionReady?aiuMissionReady():missionRewardCount('daily')}")
rep("window.aiuDailyStatus=function(){","window.aiuMissionReady=()=>missionRewardCount();window.aiuDailyStatus=function(){")
s=s.replace("['eliteKills','정예 개체 제거',30,{cores:2}]","['eliteKills','정예 개체 제거',1500,{credits:500}]")
rep("['clears','격리 성공',5,{alloy:1}]]};","['clears','격리 성공',5,{alloy:1}],['eliteKills','정예 개체 제거',1500,{credits:500}],['fusionCount','스킬 융합',10,{alloy:1}]]};")
rep("return {id,name,goal,rw,value:have?goal:cur,times:Math.min(50,have),ready:have>0,done:false}","return {id,name,goal,rw,value:cur,times:have,ready:have>0,done:false,rep:true}")
rep("if(r.times>1){const x=el('em','','×'+r.times)","if(r.rep?r.times>0:r.times>1){const x=el('em','','×'+resourceNumber(r.times))")
rep("resourceNumber(v*(r.times||1))+'</span>'","resourceNumber(v*(r.times||1))+'</span>'/*MS1215b*/")
rep("repeat:'목표를 채울 때마다 계속 받을 수 있어요'","repeat:'받지 않은 보상은 제한 없이 쌓임'")
open(P,'w',encoding='utf-8').write(s);print('ok')
