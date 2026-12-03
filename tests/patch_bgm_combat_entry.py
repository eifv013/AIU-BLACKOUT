# 전투 진입 BGM 전환 개선
# 1) 출격 버튼을 누른 순간부터(서버 출격 확인 대기 중에도) 해당 챕터 곡을 장면으로 잡아 미리 불러오고 교차 페이드
# 2) 출격 실패/취소 시 combatEntryCue 해제 -> 메인 BGM으로 자연 복귀
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
# 출격 대기 중 사용할 챕터 장면
rep("let settingsAudioMode=null;\nfunction audioScene(){",
    "let settingsAudioMode=null;\n// 출격 버튼을 누른 뒤 서버 확인이 끝날 때까지 쓸 전투 장면(메인 BGM이 남지 않도록)\nlet combatEntryCue=null;\nfunction combatChapterCue(){const chapter='chapter-'+(Math.floor(stageIndex/5)+1);return MUSIC_CUES.includes(chapter)?chapter:'combat'}\nfunction audioScene(){")
rep("if(!p||!COMBAT_AUDIO_MODES.has(sceneMode))return 'menu';",
    "if(!p||!COMBAT_AUDIO_MODES.has(sceneMode)){\n    // 출격 확인 중: 출격을 누른 화면 그대로일 때만 챕터 곡으로 미리 전환\n    if(combatEntryCue&&mode===combatEntryCue.origin)return combatEntryCue.scene;\n    return 'menu';\n  }")
rep("const chapter='chapter-'+(Math.floor(stageIndex/5)+1);\n  return MUSIC_CUES.includes(chapter)?chapter:'combat';\n}",
    "return combatChapterCue();\n}")
# 출격 호출부: 누르는 순간(사용자 터치 시점) 오디오 활성화 + 진입 장면 설정, 끝나면 해제
rep("runAuditStarting=true;let origin=mode;try{await startAudited(origin)}finally{runAuditStarting=false}}",
    "runAuditStarting=true;let origin=mode;combatEntryCue={origin,scene:combatChapterCue()};unlockAudio();try{bgmTick()}catch(_){}try{await startAudited(origin)}finally{runAuditStarting=false;combatEntryCue=null}}")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
