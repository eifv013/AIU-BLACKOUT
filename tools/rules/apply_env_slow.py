#!/usr/bin/env python3
"""TEST 규칙 패치(2026-12-10 사용자 지시). 여러 번 돌려도 결과가 같다.
지하 수로(감속 수역), 설원(빙결 지대)의 지역 위험 지대: 피해 삭제, 감속 2초 → 3초(감속량 25%는 그대로).
보스 공격의 감속 장판은 그대로 2초.
사용: python3 tools/rules/apply_env_slow.py docs/test/index.html"""
import sys
p=sys.argv[1];h=open(p,encoding='utf8').read();n0=h
if '/*ENV_SLOW*/' not in h:
    o="hazard(x,y,r,1.6,9*DIFF[diffIndex].scale,{env:k,";assert h.count(o)==1
    h=h.replace(o,"hazard(x,y,r,1.6,/*ENV_SLOW*/(k==='water'||k==='ice'?0:9*DIFF[diffIndex].scale),{env:k,")
    o="if(hit&&h.slowZone)p.envSlow=2;";assert h.count(o)==1
    h=h.replace(o,"if(hit&&h.slowZone)p.envSlow=h.env?3:2;")
open(p,'w',encoding='utf8').write(h);print('changed' if h!=n0 else 'same')
