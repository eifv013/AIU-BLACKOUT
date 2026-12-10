"""2026-12-10 스킬, 요원 설명을 짧은 게임 용어로(사용자: 느리게 함→감속, 한 적에게 큰 피해→단일 적 대량 피해,
주변 피해, 밀어냄, 적 장갑 40% 무시→광역 피해, 넉백, 장갑 40% 무시). 연출 묘사는 빼고 효과만. 여러 번 실행해도 같은 결과."""
import sys,re,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def sub_desc(key,new):
    """name:'..',...desc:'..' 객체(키 이름 key)의 desc만 바꿈"""
    global s
    m=re.search(r"\b%s:\{name:'[^']*'[^{}]*?desc:'([^']*)'"%re.escape(key),s)
    if not m: print('없음',key);return
    s=s[:m.start(1)]+new+s[m.end(1):]
W={'rifle':'직선 관통 피해','shield':'근접 피해, 넉백','halo':'광역 피해, 회복 (6초마다)','scan':'광역 피해, 감속','break':'근접 광역 피해, 넉백',
'echo':'광역 피해 2회','flame':'전방 부채꼴 화염 피해','anchor':'광역 피해, 넉백','fire':'표적 범위 폭발','bolt':'연쇄 피해','ice':'광역 피해, 감속',
'blade':'근접 광역 피해','gravity':'끌어당김, 범위 피해',
'rail':'직선 관통, 보호막 추가 피해','bulwark':'근접 피해, 보호막 (6초마다)','furnace':'끌어당김, 광역 화염 피해','sanctum':'감속, 회복 (6초마다)',
'quake':'장갑 무시, 넉백','storm':'폭발 후 연쇄 피해','zero':'넓은 끌어당김, 긴 감속','rift':'광역 피해 2회','shatter':'감속 적 추가 피해',
'med':'최대 체력 15% 회복','magnet':'맵 전체 경험치 회수','collector':'경험치 줍는 범위 +25','piercer':'장갑 무시 +15%','chill':'감속 지속 +0.4초',
'regen':'초당 회복 +0.15 (최대 1)','vital':'최대 체력 +10, 체력 10 회복','siphon':'치명타 시 체력 1 회복 (6초마다)',
'execution':'체력 20% 이하 적 피해 +35% (근원체 제외)','laststand':'체력 30% 이하일 때 피해 +25%'}
for k,v in W.items(): sub_desc(k,v)
s=s.replace("desc:'피해 20% 감소, 파쇄형에 취약'","desc:'받는 피해 -20%, 파쇄형에 약함'").replace("desc:'초기 보호막, 전격에 취약'","desc:'보호막, 전격에 약함'").replace("desc:'감속 저항, 빠른 추적'","desc:'감속 저항, 빠른 이동'").replace("desc:'빠른 추적, 주기적 돌진'","desc:'빠른 이동, 돌진'").replace("desc:'초기 보호막, 범위 공격'","desc:'보호막, 범위 공격'")
# 확장 융합
EF={'infernalblade':'검격 후 화염 폭발','thunderblade':'검격 후 연쇄 피해','burnblade':'검격, 중심 추가 폭발','collapsebomb':'끌어당김 후 폭발',
'heatstorm':'광역 화염, 중심 추가 폭발','ionflame':'화염, 연쇄 피해','frostshot':'사격, 감속','blastshot':'사격, 착탄 폭발','weaktrack':'추적, 표식',
'echoshot':'적 사이 도탄','gravityshot':'사격, 끌어당김','volttrack':'전격, 표식','lightwall':'보호막 (6초마다)','icewall':'감속','ironrush':'돌진, 넉백',
'burnwall':'중심 화염 폭발','holyword':'회복 (6초마다)','purge':'화염, 장갑 일부 무시','spacelock':'끌어당김, 감속','freezeprotocol':'광역 감속','jammer':'표식'}
i=s.find('const EXTENDED_FUSIONS=');j=s.find('};',i)+1
ef=json.loads(s[i+len('const EXTENDED_FUSIONS='):j])
for k,v in EF.items():
    if k in ef: ef[k]['desc']=v
s=s[:i]+'const EXTENDED_FUSIONS='+json.dumps(ef,ensure_ascii=False,separators=(',',':'))+s[j:]
# 요원 고유 스킬
SG={'vesper':'표적 범위 감속, 표식','nightfall':'근접 광역 피해','blaze':'표적 범위 폭발','longshot':'직선 관통 피해','rampart':'근접 피해, 넉백',
'halo':'광역 피해, 회복','scanner':'광역 피해, 감속','breaker':'근접 광역 피해, 넉백','echo':'광역 피해 2회','inferno':'전방 부채꼴 화염 피해',
'frost':'광역 피해, 긴 감속','anchor':'광역 피해, 넉백','thunder':'연쇄 피해','vortex':'끌어당김, 범위 피해','requiem':'직선 관통 저격',
'ironside':'광역 피해, 넉백, 보호막','blackbox':'끌어당김, 감속','ghost':'단일 적 대량 피해','judge':'정예 우선 단일 사격, 장갑 20% 무시',
'aegis':'광역 피해, 넉백, 감속, 보호막','oracle':'표적 범위 감속, 표식','eclipse':'끌어당김, 중심 추가 피해','reaper':'광역 피해, 저체력 적 추가 피해',
'bolt':'표적 주변 연쇄 피해, 보호막 추가 피해','phantom':'표적 범위 감속, 중심 추가 피해','titan':'광역 피해, 넉백, 장갑 40% 무시','exorcist':'광역 피해, 보호막 추가 피해, 회복'}
i=s.find('const SIGNATURES=');j=s.find('};',i)+1
sg=json.loads(s[i+len('const SIGNATURES='):j])
for k,v in SG.items(): sg[k]['desc']=v
s=s[:i]+'const SIGNATURES='+json.dumps(sg,ensure_ascii=False,separators=(',',':'))+s[j:]
# 진화 갈래 특성(앞부분 효과만)
TR={'도탄 사격':'적 사이 도탄','조준 저격':'가장 강한 적 단일 대량 피해','연발 저격':'가까운 적부터 연속 사격','심판의 빛':'범위 낙뢰 피해','성역 선포':'바닥 지속 피해',
'반격 전술':'광역 반격 피해','정화 광휘':'광역 대량 피해','확산 광휘':'광역 피해 3회','광휘 강림':'광역 피해, 추가 폭발','탐지 선회':'조여 드는 피해, 감속, 폭발',
'광역 탐지':'광역 피해, 추가 폭발','교란 신호':'지속 감속 장판','집중 파쇄':'단일 적 대량 피해','지면 균열':'광역 피해, 감속','파편 사출':'광역 피해, 넉백',
'증폭 반향':'광역 피해, 되돌아와 추가 피해','광역 공명':'맞은 적마다 추가 파동','잔향 교란':'광역 피해 3회, 감속','멜트':'단일 대량 피해, 용암 장판',
'파이어스톰':'광역 화염, 화염 장판','컴버션':'광역 화염 지속 피해','수압 붕괴':'끌어당김 후 폭발','심해 파동':'광역 피해, 넉백','해일':'전방 피해, 넉백',
'고폭 탄두':'대량 폭발, 화염 장판','확산 폭발':'여러 적 동시 폭발','분열 폭탄':'폭발 후 분열탄','고전압':'단일 대량 전격','전도 확장':'연쇄, 주변 확산 피해',
'낙뢰 폭풍':'낙뢰, 바닥 전류 피해','빙창 낙하':'연속 낙하 피해','서리 확산':'지속 피해, 감속','극저온 제어':'광역 피해, 긴 감속','섬멸 검격':'전방 연속 베기, 대량 피해',
'공간 절단':'끌어당김 후 베기','차원 발도':'광역 베기, 추가 참격','중력 압축':'끌어당김, 대량 피해','중력 확장':'넓은 지속 끌어당김','중력 구속':'붙잡아 감속 후 내리꽂기'}
i=s.find('const SKILL_TRAITS=');j=s.find(';',i)
st=json.loads(s[i+len('const SKILL_TRAITS='):j])
for k,v in st.items():
    for t in v:
        if t[0] in TR:
            rest=t[1].split(' / ',1)[1] if ' / ' in t[1] else ''
            t[1]=TR[t[0]]+(' / '+rest if rest else '')
s=s[:i]+'const SKILL_TRAITS='+json.dumps(st,ensure_ascii=False,separators=(',',':'))+s[j:]
# 요원 변경 창 한 줄
POP={'nightfall':'근접 광역 피해','vesper':'표적 범위 감속, 표식','blaze':'표적 범위 폭발','longshot':'직선 관통 피해','rampart':'근접 피해, 넉백','halo':'광역 피해, 회복','scanner':'광역 피해, 감속','breaker':'근접 광역 피해, 넉백','echo':'광역 피해 2회','inferno':'전방 부채꼴 화염 피해','frost':'광역 피해, 긴 감속','anchor':'광역 피해, 넉백','thunder':'연쇄 피해','vortex':'끌어당김, 범위 피해','requiem':'직선 관통 저격','ironside':'광역 피해, 넉백, 보호막','blackbox':'끌어당김, 감속','ghost':'단일 적 대량 피해','judge':'정예 우선 단일 사격','aegis':'광역 감속, 넉백, 보호막','oracle':'표적 범위 감속, 표식','eclipse':'끌어당김, 중심 피해','reaper':'저체력 적 추가 피해','bolt':'표적 주변 연쇄 피해','phantom':'표적 범위 감속','titan':'넉백, 장갑 40% 무시','exorcist':'보호막 추가 피해, 회복'}
m=re.search(r"\?'출격 중':\(\((\{nightfall:'[^}]*\})\)\[a\.id\]",s)
js='{'+','.join("%s:'%s'"%(k,v) for k,v in POP.items())+'}'
s=s[:m.start(1)]+js+s[m.end(1):]
# 패시브 짧게
PAS={'nightfall':'차원 검격 피해 +15%','vesper':'스킬 범위 +10%, 표식 적 20% 확률 속박 0.8초','blaze':'화염탄 범위 +15%','longshot':'정밀 사격 피해 +20%','rampart':'받는 피해 -20%','halo':'초당 회복 +0.3','scanner':'경험치 줍는 범위 +40','breaker':'근원체 피해 +20%','echo':'스킬 쿨타임 -5%','inferno':'화염 채찍 피해 +10%','frost':'감속 지속 +0.7초','anchor':'넉백 +25%','thunder':'연쇄 +1','vortex':'끌어당김 +10%',
 'requiem':'관통 +1','ironside':'보호막 +50%','blackbox':'끌어당김 +30%','ghost':'단일 적 피해 +20%','judge':'정예, 근원체 피해 +20%','aegis':'스킬 범위 +15%','oracle':'감속 지속 +1초','eclipse':'중심 추가 피해 +40%','reaper':'저체력 적 추가 피해 +25%','bolt':'연쇄 대상 +2','phantom':'중심 추가 피해 +50%','titan':'장갑 무시 +20%','exorcist':'회복량 +50%'}
s=re.sub(r"const AGENT_PASSIVE=\{[^;]*\};","const AGENT_PASSIVE="+json.dumps(PAS,ensure_ascii=False)+";",s)
# 문구 통일
s=s.replace('느리게 함','감속')
open(P,'w',encoding='utf-8').write(s);print('ok')
# 요원 진화 갈래(실제 동작: 피해, 넉백, 감속만 있음)
s=open(P,encoding='utf-8').read()
EV={'vesper':['광역 피해, 감속','넓은 범위 대량 피해','적마다 범위 피해, 감속'],'requiem':['주변 확산 피해','직선 연쇄 폭발','회오리 광역 피해'],
'judge':['단일 적 대량 피해','긴 준비 후 단일 적 대량 피해','광역 낙뢰 피해'],'ironside':['광역 피해, 넉백','낙하 범위 피해, 넉백','광역 반격 피해, 넉백'],
'aegis':['전방 전격 피해','전방 전격포, 넉백','광역 피해, 넉백'],'blackbox':['범위 피해, 넉백','적마다 연쇄 폭발, 넉백','광역 피해'],
'ghost':['X자 베기 피해','무리 중심 회전 베기','다수 적 개별 베기'],'reaper':['광역 베기 2회','저체력 적부터 연속 피해','광역 피해, 넉백'],
'oracle':['주변 확산 폭발','적마다 연쇄 폭발','범위 대량 피해'],'eclipse':['바닥 확산 화염 피해','적 발밑 불기둥 피해','대량 폭발'],
'bolt':['바닥 확산 전류 피해','적 사이 관통 전격','대형 전격 폭발'],'phantom':['광역 지속 피해','다수 적 돌진 피해','광역 폭발 피해']}
for k,v in EV.items():
    s=re.sub(r"(\b%s:\{mul:\[[^\]]*\],fx:\[[^\]]*\],names:\[[^\]]*\],desc:)\[[^\]]*\]"%k,lambda m:m.group(1)+'['+','.join("'%s'"%x for x in v)+']',s)
open(P,'w',encoding='utf-8').write(s);print('evo ok')
