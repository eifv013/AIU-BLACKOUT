"""2026-12-10 스킬 설명(요원 변경 창, 고유 스킬 설명)에서 수치 뺌(사용자: 수치는 좀 빼라). 패시브 수치는 그대로. 여러 번 실행해도 같은 결과."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for a,b in [("reaper:'저체력 적 피해 +35%'","reaper:'저체력 적 추가 피해'"),('광역 피해, 저체력 적 피해 +35%','광역 피해, 저체력 적 추가 피해'),
            ("titan:'넉백, 장갑 40% 무시'","titan:'넉백, 장갑 무시'"),('광역 피해, 넉백, 장갑 40% 무시','광역 피해, 넉백, 장갑 무시'),
            ('정예 우선 단일 사격, 장갑 20% 무시','정예 우선 단일 사격, 장갑 무시')]:
    s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s);print('ok')
# 2차(사용자): '장갑 일부 무시'로
s=open(P,encoding='utf-8').read()
for a,b in [("titan:'넉백, 장갑 무시'","titan:'넉백, 장갑 일부 무시'"),('광역 피해, 넉백, 장갑 무시"','광역 피해, 넉백, 장갑 일부 무시"'),('정예 우선 단일 사격, 장갑 무시"','정예 우선 단일 사격, 장갑 일부 무시"')]:
    s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s);print('ok2')
