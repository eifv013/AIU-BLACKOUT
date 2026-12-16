"""요원 영입 화면 정리 (2026-12-16, 멱등, TEST)
요원 탭(agentRoster)에서 잠긴 요원을 누르면 '요원 영입' 버튼으로 바로 영입할 수 있어서, 따로 있던 옛 목록식 '요원 영입' 화면(recruitMenu)은 없앰
- 들어가는 버튼 3곳 삭제: 전술 허브(옛 본부 목록), 아지트, 요원 도감 아래
- 혹시 남은 호출은 요원 탭으로 보냄
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if b in s:return
    if s.count(a)!=1:sys.exit('못 찾음/여러 곳(%d): '%s.count(a)+a[:70])
    s=s.replace(a,b)
rep("uiButton(root,'요원 영입','',()=>recruitMenu(()=>hqHub('agents')));","/*RECRUIT1216*/")
rep("uiButton(root,'요원 영입','',()=>{let y=panel.scrollTop;recruitMenu(()=>{hideout();panel.scrollTop=y})});","/*RECRUIT1216b*/")
rep("uiButton(root,'요원 영입','',()=>{let y=panel.scrollTop;recruitMenu(()=>{agentCodex();panel.scrollTop=y})},'primary');","/*RECRUIT1216c*/")
rep("function recruitMenu(returnTo=agentRoster,scroll=0){mode='recruit';","function recruitMenu(returnTo=agentRoster,scroll=0){/*RECRUIT1216d 요원 탭으로*/return agentRoster();mode='recruit';")
open(P,'w',encoding='utf-8').write(s);print('ok')
