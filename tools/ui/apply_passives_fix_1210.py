"""2026-12-10 패시브 2차(사용자: '중심 추가 피해'가 무슨 말이냐, 장갑 40% 무시에 장갑 무시 20%를 또 주냐).
스킬에 이미 있는 숫자를 키우는 패시브(타이탄 장갑 무시, 리퍼 저체력 피해)와 '중심' 표현(이클립스, 팬텀)을 다른 효과로 바꿈.
apply_passives_1210.py, apply_terse_desc_1210.py 뒤에 실행. 여러 번 실행해도 같은 결과."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if a in s: s=s.replace(a,b,1)
    elif b not in s: print('못 찾음:',a[:60])
# 타이탄: 장갑 무시는 원래 40% 그대로, 패시브는 넉백 +30%
rep("e=>push(e,45*m.push),{pierceArmor:.6})/*타이탄 패시브: 장갑 무시 40%→60%*/","e=>push(e,45*1.3*m.push),{pierceArmor:.4})/*타이탄 패시브: 넉백 +30%*/")
# 리퍼: 저체력 추가 피해는 원래 35% 그대로, 패시브는 스킬 범위 +15%
rep("case 'reaper':{let rad=115*r;","case 'reaper':{let rad=115*1.15*r;/*리퍼 패시브: 스킬 범위 +15%*/")
rep("e.hp<=e.maxHp*.35?1.6:1/*리퍼 패시브: 저체력 적 추가 피해 +25%*/","e.hp<=e.maxHp*.35?1.35:1")
# 이클립스: 패시브는 스킬 피해 +15%(두 번 다)
rep("area(target.x,target.y,rad,34*power,c,e=>{let k=(.30+m.pull)","area(target.x,target.y,rad,34*1.15*power,c,e=>{let k=(.30+m.pull)")
rep("area(target.x,target.y,rad*.42,30.8*power,c)/*이클립스 패시브: 가운데 추가 피해 +40%*/","area(target.x,target.y,rad*.42,22*1.15*power,c)/*이클립스 패시브: 스킬 피해 +15%*/")
# 팬텀: 패시브는 감속 지속 +0.5초
rep("applySlow(e,moduleDuration(1+m.duration,p.modules)));area(target.x,target.y,rad*.65,24*power,c)/*팬텀 패시브: 안쪽 추가 피해 +50%*/","applySlow(e,moduleDuration(1.5+m.duration,p.modules)));area(target.x,target.y,rad*.65,16*power,c)/*팬텀 패시브: 감속 지속 +0.5초*/")
# 글
s=s.replace('"eclipse": "중심 추가 피해 +40%"','"eclipse": "스킬 피해 +15%"').replace('"reaper": "저체력 적 추가 피해 +25%"','"reaper": "스킬 범위 +15%"').replace('"phantom": "중심 추가 피해 +50%"','"phantom": "감속 지속 +0.5초"').replace('"titan": "장갑 무시 +20%"','"titan": "넉백 +30%"')
for a,b in [('끌어당김, 중심 추가 피해','끌어당김 후 2회 피해'),("eclipse:'끌어당김, 중심 피해'","eclipse:'끌어당김 후 2회 피해'"),('표적 범위 감속, 중심 추가 피해','표적 범위 감속, 2회 피해'),
            ('광역 피해, 저체력 적 추가 피해','광역 피해, 저체력 적 피해 +35%'),("reaper:'저체력 적 추가 피해'","reaper:'저체력 적 피해 +35%'"),
            ('검격, 중심 추가 폭발','검격 후 추가 폭발'),('광역 화염, 중심 추가 폭발','광역 화염, 추가 폭발'),('"중심 화염 폭발"','"화염 폭발"')]:
    s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s)
print('남은 중심:',len(re.findall(r"중심[^'\"]{0,8}피해|중심[^'\"]{0,8}폭발",s)))
# 나머지 융합 설명도 같은 게임 용어로
s=open(P,encoding='utf-8').read()
M={'공통 저항 적용 감속':'감속','흡인 및 감속':'끌어당김, 감속','중심부 추가 폭발':'추가 폭발','제한 대상 연쇄 타격':'연쇄 피해','화염 후속 폭발':'화염 폭발',
'저항 적용 넉백':'넉백','장갑 일부 관통':'장갑 일부 무시','공통 제한 회복':'회복','공통 제한 보호막':'보호막','저항 적용 흡인':'끌어당김','차원 표식':'표식',
'관통 사격과 중력 흡인':'관통 사격, 끌어당김','광역 충격과 제한 보호막':'광역 피해, 보호막','광역 참격과 흡인 및 감속':'광역 베기, 끌어당김, 감속','광역 참격과 중심부 폭발':'광역 베기, 추가 폭발'}
for a,b in M.items(): s=s.replace('"desc":"%s"'%a,'"desc":"%s"'%b)
open(P,'w',encoding='utf-8').write(s);print('fusion ok')
