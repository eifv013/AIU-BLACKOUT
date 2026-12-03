# 효과음 4차: 탐지 파동 2번(종 울림), 방패 충격 2번(막기) 파일 교체 + 제작자 요청 정리
# - 보스 단계음 제거: 보스 단계 전환, 습격 시작, 유물 수호체 접근 알림의 대폭발음 삭제
# - 남은 폭발(보스 처치, 스킬 밖 폭발 연출)은 대폭발 대신 융합 폭발과 같은 보통 폭발음
# - 작전 포기/실패 시 피격음 삭제: 버튼 누를 때 나는 메뉴음만 남김 (승리 소리는 유지)
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: sys.exit(f'앵커 개수 불일치({c}): {a[:70]}')
    s=s.replace(a,b)
rep("blast:['huge-explosion']","blast:['sfx-fxburst']")
rep("AUDIO_ASSET_VERSION+'-sfx3'","AUDIO_ASSET_VERSION+'-sfx4'")
rep("p.itemNotice='최종 근원체 / PHASE 0'+(b.shownPhase+1);p.itemNoticeTime=2;sound('blast');","p.itemNotice='최종 근원체 / PHASE 0'+(b.shownPhase+1);p.itemNoticeTime=2;")
rep("p.itemNotice='유물 경계 구역 / 수호체 접근';p.itemNoticeTime=3;effect('ring',c.x,c.y,150,'#c48aff');sound('blast');","p.itemNotice='유물 경계 구역 / 수호체 접근';p.itemNoticeTime=3;effect('ring',c.x,c.y,150,'#c48aff');")
rep("for(const e of enemies)if(e.hp>0)clampRaid(e,e.r);sound('blast');","for(const e of enemies)if(e.hp>0)clampRaid(e,e.r);")
rep("p.itemNotice='이상현상 감지 / 봉쇄 예고';p.itemNoticeTime=5;sound('blast')}","p.itemNotice='이상현상 감지 / 봉쇄 예고';p.itemNoticeTime=5;}")
rep("sound(win?'level':'hurt');","if(win)sound('level');",2)
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
