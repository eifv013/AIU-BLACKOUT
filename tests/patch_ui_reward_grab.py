# 보상 소리 교체: 4차 후보 3번 grab-item(1bob, Freesound 651515, CC0). 크기는 기존 합성음 RMS에 맞춤
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit('앵커 개수 불일치: '+a[:60])
    s=s.replace(a,b)
rep("  reward:[[0,440,550,.12,.18],[.09,660,880,.16,.18],[.18,990,1100,.20,.13]],\n","")
rep("reward:['reward'],","reward:['ui-reward'],")
rep("const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact','evolution'];","const UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact','evolution','reward'];")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
