# 광휘 파동 소리 확정: 제작자 선택 10차 2번 (ViRiX "Healing Full", CC-BY 3.0, 0.9초, 빙결 파동보다 2dB 작게)
# - 방패 충격 옛 소리(shield.wav)를 함께 쓰던 halo 자리를 전용 sfx-halo로 분리
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
rep("halo:['shield']","halo:['sfx-halo']")
rep("AUDIO_ASSET_VERSION+'-sfx5'","AUDIO_ASSET_VERSION+'-sfx6'")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
