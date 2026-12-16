# 2026-12-17 스칼렛식으로 바꾼 베기(데스 사이드, 차원 검격 등 bladeL)가 어두운 바닥에서 너무 어두움 → 검은 몸통을 옅게, 날 빛과 속 빛을 밝게. 궤적, 크기, 방향, 타이밍은 그대로
import sys
A="L=[['_g',mixC(col,'#000000',.25),'lighter',.6],['_k',mixC(col,'#000000',.94),'source-over',.97],['_t',mixC(col,'#000000',.55),'source-over',.95],['_c',col,'lighter',.9],['_u',mixC(col,'#ffffff',.2),'lighter',.75],['_r',col,'lighter',.95]]"
B="L=[['_g',col,'lighter',.95],['_k',mixC(col,'#000000',.78),'source-over',.72],['_t',mixC(col,'#000000',.3),'source-over',.85],['_c',mixC(col,'#ffffff',.15),'lighter',1],['_u',mixC(col,'#ffffff',.45),'lighter',.95],['_r',mixC(col,'#ffffff',.1),'lighter',1]]/*BRIGHT1217*/"
for p in ['docs/test/index.html','tools/skillfx/fu3_draft.js']:
    s=open(p,encoding='utf8').read()
    if 'BRIGHT1217' in s:print('ok',p);continue
    assert s.count(A)==1,p;s=s.replace(A,B);open(p,'w',encoding='utf8').write(s);print('changed',p)
