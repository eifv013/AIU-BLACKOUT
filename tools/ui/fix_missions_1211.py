"""2026-12-11 사용자: 임무 버그.
1) 본부 '작전 임무' 칸이 예전 임무 표(TASKS 5개, 지금 없는 '전술 연구' 포함)로 세서 다 끝내도 '일일 4 / 5' → 지금 임무 표(일일 4개 + 모두 완료)로 셈
2) 임무 줄마다 보상 칸 너비가 달라 진행 막대 끝이 들쭉날쭉 → 보상 칸 너비 고정
3) '모두 받기' 버튼이 화면 맨 아래 UID 글씨와 겹침 → 위로 올리고 목록 아래 여백. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
a="done=TASKS.filter(([id,,goal])=>Number(d[id]||0)>=goal||d.claims?.[id]).length;ready=missionRewardCount('daily')}let mission=uiButton(cards,'작전 임무',clockUsable()?'일일 '+done+' / '+TASKS.length:'서버 시간 확인 필요'"
b="done=TASKS.filter(([id,,goal])=>Number(d[id]||0)>=goal||d.claims?.[id]).length;ready=missionRewardCount('daily')}/*MSFIX1211*/let dTotal=TASKS.length;try{const st=window.aiuDailyStatus&&window.aiuDailyStatus();if(st){done=st.done;dTotal=st.total}}catch(_){}let mission=uiButton(cards,'작전 임무',clockUsable()?'일일 '+done+' / '+dTotal:'서버 시간 확인 필요'"
if '/*MSFIX1211*/' not in s:
    assert s.count(a)==1;s=s.replace(a,b);n+=1
a2="fill.style.width=(done/TASKS.length*100)+'%'"
if a2 in s:s=s.replace(a2,"fill.style.width=(done/(typeof dTotal!=='undefined'?dTotal:TASKS.length)*100)+'%'");n+=1
a3="missionRewardCount=function(tab){if(!clockUsable())return 0;"
b3="window.aiuDailyStatus=function(){if(!clockUsable())return null;const r=rows('daily');return {done:r.filter(x=>x.done||x.ready).length,total:r.length}};\nmissionRewardCount=function(tab){if(!clockUsable())return 0;"
if 'window.aiuDailyStatus=function' not in s:
    assert s.count(a3)==1;s=s.replace(a3,b3);n+=1
css="""<style id="msFix1211">
html body #panel.missions2 .msRw{width:66px!important;min-width:66px!important}
html body #panel.missions2 .msAll{bottom:calc(34px + env(safe-area-inset-bottom,0px))!important}
html body #panel.missions2 .msWrap{padding-bottom:120px!important}
</style>"""
if 'id="msFix1211"' not in s:
    s=s.rstrip()+'\n'+css+'\n';n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
