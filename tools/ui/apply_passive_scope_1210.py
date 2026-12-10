"""2026-12-10 패시브 글에 적용 범위 표시(사용자: '스킬 피해'가 내가 배우는 스킬 전체냐).
요원 자기 무기에만 붙는 패시브는 앞에 그 무기 이름을 붙임. 전체에 붙는 것(받는 피해, 회복, 줍는 범위, 근원체 피해, 쿨타임)은 그대로.
다른 패시브 스크립트 뒤에 실행. 여러 번 실행해도 같은 결과."""
import sys,re,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
PAS={'nightfall':'차원 검격 피해 +15%','vesper':'표식 적 20% 확률 속박 0.8초','blaze':'화염탄 범위 +15%','longshot':'정밀 사격 피해 +20%',
'rampart':'받는 피해 -20%','halo':'초당 회복 +0.3','scanner':'경험치 줍는 범위 +40','breaker':'근원체 피해 +20%','echo':'모든 스킬 쿨타임 -5%',
'inferno':'화염 채찍 피해 +10%','frost':'빙결 파동 감속 지속 +1초','anchor':'앵커 드롭 넉백 +25%','thunder':'연쇄 번개 연쇄 +1','vortex':'중력구체 몹몰이 힘 +10%',
'requiem':'진혼 저격 관통 +1','ironside':'철갑 반격 보호막 +50%','blackbox':'봉인 상자 몹몰이 힘 +30%','ghost':'잔영 일섬 피해 +20%',
'judge':'심판 사격 정예, 근원체 피해 +20%','aegis':'수호 방벽 범위 +15%','oracle':'예지 파동 감속 지속 +1초','eclipse':'월식 구체 피해 +15%',
'reaper':'데스 사이드 범위 +15%','bolt':'폭주 전격 연쇄 대상 +2','phantom':'환영 타격 감속 지속 +0.5초','titan':'거신 강타 넉백 +30%','exorcist':'정화 파동 회복량 +50%'}
s=re.sub(r"const AGENT_PASSIVE=\{[^;]*\};","const AGENT_PASSIVE="+json.dumps(PAS,ensure_ascii=False)+";",s)
open(P,'w',encoding='utf-8').write(s);print('ok')
