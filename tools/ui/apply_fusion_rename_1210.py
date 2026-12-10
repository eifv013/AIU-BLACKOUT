"""2026-12-10 융합 이름 통일: 한글 설명식 이름(빙점, 빙해의 닻 등)을 갈래, 다른 융합(헬파이어, 아크, 버라지)처럼 짧은 외래어 이름으로. 갈래 이름과 겹친 리코셰도 바꿈. 멱등."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
NEW={'frostshot':'프로스트바이트','weaktrack':'데드아이','echoshot':'리버브','gravityshot':'벤드샷','lightwall':'프리즘 월','icewall':'글래시어','ironrush':'배터링 램','purge':'이그니스','freezeprotocol':'콜드 스냅','jammer':'데드 에어','ionflame':'이온 플레어',
'iceanchor':'아이스버그','abysschain':'딥 바인드','heatwave':'히트 펄스','thundercrush':'썬더 해머','blastcrush':'어스 블래스트','lavachain':'마그마 체인','echochain':'딥 에코','holycrush':'디바인 스매시','holyblade':'던 블레이드','phantombullet':'고스트 불릿','stormguard':'스톰 실드','gravitguard':'그래비티 월','ironanchor':'아이언 앵커','frostflame':'써멀 쇼크','frostbomb':'프로스트 밤','frostvolt':'폴라 스파크','frostcrush':'아이스 브레이커','frostecho':'프리즈 에코','gravitcrush':'그래비티 크래시','gravitecho':'보이드 에코','voltgravity':'마그네타','holygravity':'헤일로 풀','holyvolt':'스마이트','holyfrost':'프로스트 할로','holyfurnace':'세이크리드 플레임','scannerblade':'트래커 엣지','scananchor':'트랩 체인','scanflame':'히트 시커','scanfire':'에어 스트라이크','echoblade':'에코 엣지'}
s=open(P,encoding='utf-8').read()
n=0
for k,v in NEW.items():
    m=re.search(r'"%s":\{"a":"\w+","b":"\w+","ta":\d,"tb":\d,"name":"([^"]*)"'%k,s)
    assert m,k
    if m.group(1)!=v:s=s[:m.start(1)]+v+s[m.end(1):];n+=1
assert len(set(NEW.values()))==len(NEW)
open(P,'w',encoding='utf-8').write(s);print('ok',n)
