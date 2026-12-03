# 융합 스킬 고유 소리 1차: 제작자 선택 대표 7개 (Pixabay, Pixabay Content License)
# - FUSION_AUDIO: 융합 id -> 전용 소리. skillAudioKind()가 모양별 공용 소리보다 먼저 확인
# - 파일: docs/test/audio/fu-<id>.wav, 1.1초 이내, 융합 폭발 공용 소리와 같은 크기
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
IDS=['infernalblade','frostshot','thundercrush','abysschain','holyblade','ironrush','collapsebomb']
rep("fxmark:['sfx-fxmark']","fxmark:['sfx-fxmark'],\n  "+", ".join(f"fu_{i}:['fu-{i}']" for i in IDS))
rep("// 확장 융합, 3중 융합: 모양과 효과로 소리 결정\nfunction skillAudioKind(id){\n  if(SKILL_AUDIO[id])return SKILL_AUDIO[id];",
    "// 융합 스킬 전용 소리 (고른 스킬부터 순서대로 추가, 없으면 모양별 공용 소리)\nconst FUSION_AUDIO=new Set(["+",".join(f"'{i}'" for i in IDS)+"]);\n// 확장 융합, 3중 융합: 모양과 효과로 소리 결정\nfunction skillAudioKind(id){\n  if(SKILL_AUDIO[id])return SKILL_AUDIO[id];\n  if(FUSION_AUDIO.has(id))return 'fu_'+id;")
rep("'fxslash','fxbeam','fxguard','fxhold','fxburst','fxmark',","'fxslash','fxbeam','fxguard','fxhold','fxburst','fxmark',"+",".join(f"'fu_{i}'" for i in IDS)+",")
rep("AUDIO_ASSET_VERSION+'-sfx7'","AUDIO_ASSET_VERSION+'-sfx8'")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
