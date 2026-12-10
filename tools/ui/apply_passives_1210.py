"""2026-12-10 요원 패시브 정리(사용자: 패시브 싹 고쳐서 제대로).
 - 처음 14명: 실제 코드 효과는 그대로, 글만 실제 동작대로(베스퍼 봉쇄는 5초가 아니라 0.8초 묶기, 5초에 한 번)
 - 나머지 13명: '성향 특성' 일반 문구 대신 각자 스킬에 붙는 고유 패시브를 새로 만들어 실제 효과로 넣음(signatureAttack 안)
 여러 번 실행해도 같은 결과."""
import re,sys,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b,need=True):
    global s
    if a in s: s=s.replace(a,b,1); return True
    if b in s: return True
    if need: print('못 찾음:',a[:70])
    return False
# --- 13명 고유 패시브 실제 효과 ---
rep("const cap=Math.max(1,2+(m.pierce||0)+(evo?2:0));","const cap=Math.max(1,3+(m.pierce||0)+(evo?2:0));/*레퀴엠 패시브: 관통 대상 +1*/")
rep("grantBarrier(7+(evo?4:0),1.4)","grantBarrier((7+(evo?4:0))*1.5,1.4)/*아이언사이드 패시브: 얻는 보호막 +50%*/")
rep("let k=.28*(e.type==='boss'?.15:1);e.x+=(target.x-e.x)*k;e.y+=(target.y-e.y)*k;applySlow(e,.5)","let k=.364*(e.type==='boss'?.15:1)/*블랙박스 패시브: 끌어당기는 힘 +30%*/;e.x+=(target.x-e.x)*k;e.y+=(target.y-e.y)*k;applySlow(e,.5)")
rep("case 'ghost':{if(len>170*r)return false;damage(target,62*power*(1+.4*m.extra),c);","case 'ghost':{if(len>170*r)return false;damage(target,62*power*(1+.4*m.extra)*1.2/*고스트 패시브: 단일 표적 피해 +20%*/,c);")
rep("*(e.elite?1.12:1)*(1+.12*m.pierce)","*(e.elite?1.32:e.type==='boss'?1.2:1)/*저지 패시브: 정예, 근원체 피해 +20%*/*(1+.12*m.pierce)")
rep("case 'aegis':{let rad=145*r;","case 'aegis':{let rad=145*1.15*r;/*이지스 패시브: 스킬 범위 +15%*/")
rep("applySlow(e,moduleDuration(1.8+m.duration,p.modules));e.markUntil=time+2","applySlow(e,moduleDuration(2.8+m.duration,p.modules))/*오라클 패시브: 감속 지속 +1초*/;e.markUntil=time+2")
rep("area(target.x,target.y,rad*.42,22*power,c);effect('vortex'","area(target.x,target.y,rad*.42,30.8*power,c)/*이클립스 패시브: 가운데 추가 피해 +40%*/;effect('vortex'")
rep("e.hp<=e.maxHp*.35?1.35:1","e.hp<=e.maxHp*.35?1.6:1/*리퍼 패시브: 저체력 적 추가 피해 +25%*/")
rep(".slice(0,4+m.extra+(evo?4:0));for(const e of rest)damage(e,27*power",".slice(0,6+m.extra+(evo?4:0))/*볼트 패시브: 전격 튀는 대상 +2*/;for(const e of rest)damage(e,27*power")
rep("area(target.x,target.y,rad*.65,16*power,c);effect('pulse',target.x,target.y,rad,c);effect('ring',target.x,target.y,rad*.65,'#e8dbff')","area(target.x,target.y,rad*.65,24*power,c)/*팬텀 패시브: 안쪽 추가 피해 +50%*/;effect('pulse',target.x,target.y,rad,c);effect('ring',target.x,target.y,rad*.65,'#e8dbff')")
rep("area(p.x,p.y,rad,55*power*(1+.4*m.extra),c,e=>push(e,45*m.push),{pierceArmor:.4})","area(p.x,p.y,rad,55*power*(1+.4*m.extra),c,e=>push(e,45*m.push),{pierceArmor:.6})/*타이탄 패시브: 장갑 무시 40%→60%*/")
rep("{shieldMult:1.6});skillHeal(1+.5*m.heal);","{shieldMult:1.6});skillHeal((1+.5*m.heal)*1.5)/*엑소시스트 패시브: 회복량 +50%*/;")
# --- 글: 27명 패시브 ---
PAS={'nightfall':'검격 피해 +15%','vesper':'스킬 범위 +10% / 표식 적 20% 확률로 0.8초 묶기','blaze':'화염탄 범위 +15%','longshot':'정밀 사격 피해 +20%','rampart':'받는 피해 -20%','halo':'초당 체력 0.3 회복','scanner':'경험치 줍는 범위 +40','breaker':'근원체 피해 +20%','echo':'스킬 쿨타임 -5%','inferno':'화염 채찍 피해 +10%','frost':'감속 지속 +0.7초','anchor':'넉백 거리 +25%','thunder':'번개 튀는 횟수 +1','vortex':'끌어당기는 힘 +10%',
 'requiem':'관통 대상 +1','ironside':'얻는 보호막 +50%','blackbox':'끌어당기는 힘 +30%','ghost':'단일 표적 피해 +20%','judge':'정예, 근원체 피해 +20%','aegis':'스킬 범위 +15%','oracle':'감속 지속 +1초','eclipse':'가운데 추가 피해 +40%','reaper':'저체력 적 추가 피해 +25%','bolt':'전격 튀는 대상 +2','phantom':'안쪽 추가 피해 +50%','titan':'장갑 무시 +20%','exorcist':'회복량 +50%'}
js=json.dumps(PAS,ensure_ascii=False)
s=re.sub(r"const AGENT_PASSIVE=\{[^;]*\};","",s)
rep("for(const a of AGENTS){a.traits=TRAIT_MAP[a.id];if(a.team===4){delete a.rarity;a.passive=TRAIT_PERKS[a.traits[0]]+' / 성향 특성'}",
    "const AGENT_PASSIVE="+js+";for(const a of AGENTS){a.traits=TRAIT_MAP[a.id];if(a.team===4)delete a.rarity;if(AGENT_PASSIVE[a.id])a.passive=AGENT_PASSIVE[a.id];")
if 'const AGENT_PASSIVE=' not in s:
    s=s.replace("for(const a of AGENTS){a.traits=TRAIT_MAP[a.id];if(a.team===4)delete a.rarity;if(AGENT_PASSIVE[a.id])","const AGENT_PASSIVE="+js+";for(const a of AGENTS){a.traits=TRAIT_MAP[a.id];if(a.team===4)delete a.rarity;if(AGENT_PASSIVE[a.id])",1)
open(P,'w',encoding='utf-8').write(s)
print('ok',s.count('패시브:'),'AGENT_PASSIVE' in s)
