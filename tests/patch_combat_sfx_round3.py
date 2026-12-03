# 전투 효과음 3차 적용 + 스킬 소리 이중 재생 수정
# - 파쇄 강타(crush) 2번, 융합 폭발 계열(fxburst) 3번, 플레이어 피격(hurt) 4번, 적 처치(ekill) 3번 적용
# - 이중 재생 원인: 스킬이 맞히는 순간 damage()의 적 타격음(ehit)과 스킬 소리가 같은 프레임에 겹쳐
#   (타격음 파일 앞 무음 42ms 때문에) "탁-탁" 두 번으로 들렸음
#   → 적 타격음을 프레임 끝(microtask)으로 미루고, 같은 순간 스킬 소리가 났으면 생략
#   → 화염 지속 피해처럼 스킬 소리 없이 맞는 경우에만 타격음 재생
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
rep("hurt:['hurt','hurt2']","hurt:['hurt']")
rep("fxhold:['sfx-fxhold'], ehit:['sfx-ehit']","fxhold:['sfx-fxhold'], ehit:['sfx-ehit'], fxburst:['sfx-fxburst'], ekill:['sfx-ekill']")
rep("AUDIO_ASSET_VERSION+'-sfx2'","AUDIO_ASSET_VERSION+'-sfx3'")
rep("const COMBAT_SOUNDS=new Set(['hurt','xp','ehit','fxslash','fxbeam','fxguard','fxhold',...Object.values(SKILL_AUDIO)]);",
    "const COMBAT_SOUNDS=new Set(['hurt','xp','ehit','ekill','fxslash','fxbeam','fxguard','fxhold','fxburst',...Object.values(SKILL_AUDIO)]);")
rep("level:1.25,ehit:.07}[kind]??.15;","level:1.25,ehit:.07,ekill:.09}[kind]??.15;")
rep("  if(kind==='ehit'&&voices.size>=3)return;","  if(kind==='ehit'&&voices.size>=3)return;\n  // 적 처치음도 스킬음을 밀어내지 않도록\n  if(kind==='ekill'&&voices.size>=4)return;")
rep("  if(combat&&kind!=='xp'&&kind!=='ehit'){","  if(combat&&kind!=='xp'&&kind!=='ehit'&&kind!=='ekill'){")
rep("  if(f.mechanic==='mark')return 'scan';\n  return 'fireball';\n}\nfunction skillSound(id,evolved=false,fused=false,awakened=false){\n  sound(skillAudioKind(id),awakened?1:fused?.98:evolved?.94:.88);\n}",
    "  if(f.mechanic==='mark')return 'scan';\n  return 'fxburst';\n}\n// 스킬 소리가 난 시각: 같은 순간의 적 타격음은 생략해 소리가 두 번 나지 않게 함\nlet lastSkillAudioAt=-1,hitSoundQueued=false;\nfunction skillSound(id,evolved=false,fused=false,awakened=false){\n  lastSkillAudioAt=audio?audio.currentTime:-1;\n  sound(skillAudioKind(id),awakened?1:fused?.98:evolved?.94:.88);\n}\n// 적 타격음: 한 프레임의 공격 처리가 끝난 뒤 판단 (스킬 소리와 겹치면 생략)\nfunction queueHitSound(){\n  if(hitSoundQueued)return;\n  hitSoundQueued=true;\n  queueMicrotask(()=>{\n    hitSoundQueued=false;\n    try{if(!audio||audio.currentTime-lastSkillAudioAt<.15)return;sound('ehit',.6)}catch(_){}\n  });\n}")
rep("if(n>0)sound('ehit',.6);","if(n>0)queueHitSound();")
rep("kills++;fieldKillPoints(e);","kills++;if(e.type!=='boss')sound('ekill',.7);fieldKillPoints(e);")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
