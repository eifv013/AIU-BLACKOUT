#!/usr/bin/env python3
"""TEST 규칙 패치(2026-12-10 사용자 지시). 여러 번 돌려도 결과가 같다.
1) 보급 상자: 4종 무작위 효과(체력, 자석, 폭탄, 과부하)를 없애고 보급물자를 준다. 난이도별 3 / 3 / 4 (습격 보상 5 / 6 / 8의 절반쯤).
   작전 상한에 걸려 0이 되면 크레딧 12로 대신 준다.
2) 오브젝트 파괴 보상: 키트 15%, 칩 15%, 비콘 15%, 보급물자 15%(1개, 줍지 않고 바로 지급), 없음 40%.
사용: python3 tools/rules/apply_supply_rewards.py docs/test/index.html"""
import sys,re
p=sys.argv[1];h=open(p,encoding='utf8').read();n0=h
NEW_CRATE="function applyFieldCrate(chest){/*SUPPLY_CRATE*/const n=[3,3,4][diffIndex]||3,b0=p.field?p.field.earned:0;fieldGain(n);const got=p.field?p.field.earned-b0:0;let label='보급물자 +'+got;if(got<=0){gainRunCredits(12);label='크레딧 +12'}burst(p.x,p.y,'#e8c783',18,200);crateFloats.push({text:label,t0:performance.now()});p.itemNotice='보급 상자 / '+label;p.itemNoticeTime=2}"
if '/*SUPPLY_CRATE*/' not in h:
    a=h.index("function applyFieldCrate(chest){");b=h.index("p.itemNotice='보급 상자 / '+label;p.itemNoticeTime=2}",a)+len("p.itemNotice='보급 상자 / '+label;p.itemNoticeTime=2}")
    h=h[:a]+NEW_CRATE+h[b:]
h=re.sub(r"ENV_OBJECT_REWARD=\[[^;]*\];","ENV_OBJECT_REWARD=[['med',.15],['credit',.15],['magnet',.15],['supply',.15]];",h,count=1)
if '/*SUPPLY_OBJ*/' not in h:
    o="for(const [k,w] of ENV_OBJECT_REWARD){roll-=w;if(roll<0){id=k;break}}if(!id||"
    assert h.count(o)==1
    h=h.replace(o,"for(const [k,w] of ENV_OBJECT_REWARD){roll-=w;if(roll<0){id=k;break}}/*SUPPLY_OBJ*/if(id==='supply'){const b0=p.field?p.field.earned:0;fieldGain(1);if(p.field&&p.field.earned>b0){crateFloats.push({text:'보급물자 +1',t0:performance.now()});burst(o.x,o.y,'#e8c783',10,140)}return}if(!id||")
open(p,'w',encoding='utf8').write(h);print('changed' if h!=n0 else 'same')
