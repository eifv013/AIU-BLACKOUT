# 경험치석 획득음 교체: 6번 '에테르 흡수' (330->660Hz, 0.09초, 시작 0.03초, 배음 없음, 완만한 감쇠)
# playUICue에 음별 선택값(배음 비율, 시작 부드러움, 감쇠 곡선) 추가. 생략하면 기존값(.12/.008/2) 그대로라 다른 UI 소리는 변화 없음
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:60]}')
    s=s.replace(a,b)
rep("xp:[[0,880,1120,.045,.08]]","xp:[[0,330,660,.09,.075,0,.03,1.6]]")
rep("for(const [offset,f0,f1,len,amp] of cue){","for(const [offset,f0,f1,len,amp,h2=.12,att=.008,curve=2] of cue){")
rep("const env=Math.min(1,i/(rate*.008))*Math.pow(1-p,2);","const env=Math.min(1,i/(rate*att))*Math.pow(1-p,curve);")
rep("data[Math.floor(offset*rate)+i]+=(Math.sin(phase)+.12*Math.sin(phase*2))*env*amp;","data[Math.floor(offset*rate)+i]+=(Math.sin(phase)+h2*Math.sin(phase*2))*env*amp;")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
