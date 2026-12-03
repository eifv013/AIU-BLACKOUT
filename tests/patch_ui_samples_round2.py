# UI 효과음 5종을 외부 CC0 효과음 파일로 교체 (제작자 선택, 2차 후보)
#  레벨업 3번 Ability Learn(Joth, 1.3초로 줄임) / 확인 3번 Menu Confirm(Joth) / 구매 5번 chips-stack-3(Kenney)
#  오류 2번 error_006(Kenney) / 유물 1번 misc_menu_4(LokiF). 크기는 기존 합성음과 같은 RMS로 맞춤
# - 해당 5종은 UI_CUES(합성)에서 빼서 AUDIO_FILES(파일) 경로로 재생
# - 레벨업은 1.25초 안에 다시 불리면 건너뜀(연속 레벨업 시 겹침 방지)
# - 첫 재생이 비지 않도록 첫 효과음 호출 때 5개 파일 미리 불러오기
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b):
    global s
    c=s.count(a)
    if c!=1: sys.exit(f'앵커 개수 불일치({c}): {a[:60]}')
    s=s.replace(a,b)
for line in ["  level:[[0,440,440,.10,.20],[.075,660,660,.12,.20],[.15,880,1100,.18,.18]],\n",
             "  confirm:[[0,520,660,.08,.18],[.07,780,780,.10,.16]],\n",
             "  purchase:[[0,390,520,.10,.19],[.08,650,880,.16,.18]],\n",
             "  error:[[0,230,155,.14,.20]],\n",
             "  artifact:[[0,165,220,.25,.20],[.10,440,660,.28,.16]],\n"]:
    rep(line,"")
rep("click:['click'], xp:['xp'], level:['level'], equip:['equip'], upgrade:['upgrade'],\n  confirm:['confirm'], purchase:['purchase'], error:['error'], reward:['reward'], artifact:['artifact'],",
    "click:['click'], xp:['xp'], level:['ui-level'], equip:['equip'], upgrade:['upgrade'],\n  confirm:['ui-confirm'], purchase:['ui-purchase'], error:['ui-error'], reward:['reward'], artifact:['ui-artifact'],")
rep("function sound(kind,strength=1){\n  if(visual.sound===false||!volumeValue(visual.sfxVolume)||audio?.state!=='running'||document.hidden)return;",
    "// 외부 파일로 바꾼 UI 효과음: 첫 효과음 호출 때 미리 불러와 첫 재생이 비지 않게 함\nconst UI_SAMPLE_KINDS=['level','confirm','purchase','error','artifact'];let uiSamplesPrimed=false;\nfunction sound(kind,strength=1){\n  if(visual.sound===false||!volumeValue(visual.sfxVolume)||audio?.state!=='running'||document.hidden)return;\n  if(!uiSamplesPrimed){uiSamplesPrimed=true;UI_SAMPLE_KINDS.forEach(k=>AUDIO_FILES[k].forEach(loadSample))}")
rep("const delay={shot:.09,hurt:.26,blast:1.85,xp:.28,click:.055}[kind]??.15;",
    "const delay={shot:.09,hurt:.26,blast:1.85,xp:.28,click:.055,level:1.25}[kind]??.15;")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
