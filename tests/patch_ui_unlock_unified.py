# 진화, 융합, 각성 해금 소리를 하나로 통일 (제작자 지시): Game Reward(IENBA, Freesound 656643, CC0, 2.5초)
# - 진화의 기존 ui-evolution.wav(HolyAa) 대신 ui-unlock.wav 사용, 융합/각성 합성음 제거
# - 진동 패턴(진화 35, 융합 50, 각성 30-50-45)은 기존대로 단계별 유지
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('앵커 개수 불일치: '+a[:70])
    s=s.replace(a,b)
rep("  fusion:[[0,196,294,.20,.19],[.08,392,588,.24,.17],[.20,784,880,.20,.14]],\n","")
rep("  awakening:[[0,147,220,.30,.20],[.12,440,660,.30,.18],[.24,880,1175,.28,.15]]\n","")
rep("evolution:['ui-evolution'], fusion:['fusion'], awakening:['awakening'],","evolution:['ui-unlock'], fusion:['ui-unlock'], awakening:['ui-unlock'],")
rep("const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact','evolution','reward'];","const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact','evolution','fusion','awakening','reward'];")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
