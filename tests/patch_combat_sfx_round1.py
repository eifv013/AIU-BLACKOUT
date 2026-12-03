# 전투 효과음 1차 교체 (제작자 선택 17자리 중 16개 파일, 정밀 사격은 현재 유지)
# - 스킬별 새 파일 연결, 광휘 파동(halo)/회복(heal)/닻 강타(anchor)/화염탄(fireball) 자리 분리
# - 확장 융합 21개, 3중 융합 4개: 총소리 대신 모양(참격/광선/자기중심)과 효과(회복/감속)에 맞는 소리 연결
# - 적 타격음 추가: damage()에서 0.07초 간격, 배경음 줄이지 않음, 동시 재생 3개 미만일 때만
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
rep("shot:['shot','shot2'], hurt:['hurt','hurt2'], blast:['huge-explosion'], blade:['blade','blade2'],\n  bolt:['bolt'], ice:['ice'], shield:['shield'], scan:['scan'], gravity:['gravity'],\n  rail:['rail'], flame:['flame'], echo:['echo'], crush:['crush']",
    "shot:['shot','shot2'], hurt:['hurt','hurt2'], blast:['huge-explosion'], blade:['sfx-blade'],\n  bolt:['sfx-bolt'], ice:['sfx-ice'], shield:['sfx-shield'], scan:['scan'], gravity:['sfx-gravity'],\n  rail:['sfx-rail'], flame:['sfx-flame'], echo:['sfx-echo'], crush:['crush'],\n  halo:['shield'], heal:['sfx-heal'], anchor:['sfx-anchor'], fireball:['sfx-fireball'],\n  fxslash:['sfx-fxslash'], fxbeam:['sfx-fxbeam'], fxguard:['sfx-fxguard'], fxhold:['sfx-fxhold'], ehit:['sfx-ehit']")
rep("halo:'shield',sanctum:'shield',","halo:'halo',sanctum:'heal',")
rep("flame:'flame',fire:'blast',","flame:'flame',fire:'fireball',")
rep("quake:'crush',bolt:'bolt',storm:'bolt',ice:'ice',zero:'ice',gravity:'gravity',anchor:'gravity',rift:'gravity'};",
    "quake:'crush',bolt:'bolt',storm:'bolt',ice:'ice',zero:'ice',gravity:'gravity',anchor:'anchor',rift:'gravity'};")
rep("const COMBAT_SOUNDS=new Set(['hurt','xp',...Object.values(SKILL_AUDIO)]);",
    "const COMBAT_SOUNDS=new Set(['hurt','xp','ehit','fxslash','fxbeam','fxguard','fxhold',...Object.values(SKILL_AUDIO)]);")
rep("const delay={shot:.09,hurt:.26,blast:1.85,xp:.28,click:.055,level:1.25}[kind]??.15;",
    "const delay={shot:.09,hurt:.26,blast:1.85,xp:.28,click:.055,level:1.25,ehit:.07}[kind]??.15;")
rep("  if(voices.size>=(combat?(impact?7:5):8))return;",
    "  if(voices.size>=(combat?(impact?7:5):8))return;\n  // 적 타격음은 다른 전투음을 밀어내지 않도록 여유 있을 때만\n  if(kind==='ehit'&&voices.size>=3)return;")
rep("  if(combat&&kind!=='xp'){","  if(combat&&kind!=='xp'&&kind!=='ehit'){")
rep("function skillSound(id,evolved=false,fused=false,awakened=false){\n  sound(SKILL_AUDIO[id]||'shot',awakened?1:fused?.98:evolved?.94:.88);\n}",
    "// 확장 융합, 3중 융합: 모양과 효과로 소리 결정 (융합 폭발, 표식 계열은 후보 선정 전까지 임시 연결)\nfunction skillAudioKind(id){\n  if(SKILL_AUDIO[id])return SKILL_AUDIO[id];\n  const f=(typeof EXTENDED_FUSIONS!=='undefined'&&EXTENDED_FUSIONS[id])||(typeof TRIPLE_FUSIONS!=='undefined'&&TRIPLE_FUSIONS[id]);\n  if(!f)return 'shot';\n  if(f.mechanic==='heal')return 'heal';\n  if(f.shape==='slash')return 'fxslash';\n  if(f.shape==='beam')return 'fxbeam';\n  if(f.shape==='self')return 'fxguard';\n  if(f.mechanic==='slow'||f.mechanic==='pullslow')return 'fxhold';\n  if(f.shape==='cone')return 'bolt';\n  if(f.mechanic==='mark')return 'scan';\n  return 'fireball';\n}\nfunction skillSound(id,evolved=false,fused=false,awakened=false){\n  sound(skillAudioKind(id),awakened?1:fused?.98:evolved?.94:.88);\n}")
rep("e.hp-=n;e.flash=.085;burst(e.x,e.y,color,3,85);","e.hp-=n;e.flash=.085;if(n>0)sound('ehit',.6);burst(e.x,e.y,color,3,85);")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
