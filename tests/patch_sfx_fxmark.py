# 융합 표식 계열 소리 확정: 제작자 선택 10차 5번 (Mixkit "Metal robot transformation", 0.9초로 자름)
# - 표식(mark) 효과의 확장/3중 융합: 탐지 파동 임시 연결 → 전용 fxmark
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
rep("fxburst:['sfx-fxburst'], ekill:['sfx-ekill']","fxburst:['sfx-fxburst'], ekill:['sfx-ekill'], fxmark:['sfx-fxmark']")
rep("'fxslash','fxbeam','fxguard','fxhold','fxburst',","'fxslash','fxbeam','fxguard','fxhold','fxburst','fxmark',")
rep("  if(f.mechanic==='mark')return 'scan';","  if(f.mechanic==='mark')return 'fxmark';")
rep("// 확장 융합, 3중 융합: 모양과 효과로 소리 결정 (융합 폭발, 표식 계열은 후보 선정 전까지 임시 연결)","// 확장 융합, 3중 융합: 모양과 효과로 소리 결정")
rep("AUDIO_ASSET_VERSION+'-sfx4'","AUDIO_ASSET_VERSION+'-sfx5'")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
