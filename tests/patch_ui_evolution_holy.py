# 진화 소리 교체: 3차 후보 4번 HolyAa(Timopy Misc SFX Pack, CC0, 1.85초). 크기는 기존 합성음 RMS에 맞춤
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('앵커 개수 불일치: '+a[:60])
    s=s.replace(a,b)
rep("  evolution:[[0,330,440,.18,.18],[.12,660,880,.25,.20]],\n","")
rep("evolution:['evolution'],","evolution:['ui-evolution'],")
rep("const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact'];","const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact','evolution'];")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
