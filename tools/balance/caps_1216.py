# 2026-12-16 전투 상한 상향 (사용자 OK): 치명타 피해 250% -> 300%, 전체 쿨타임 감소 35% -> 45%
import re,sys
p='docs/test/index.html';s=open(p,encoding='utf8').read();n0=s
if 'CRITD_CAP=' not in s:
    a='const GLOBAL_CD_FLOOR=.65,';assert s.count(a)==1;s=s.replace(a,'const CRITD_CAP=3,GLOBAL_CD_FLOOR=.55,')
s=s.replace('Math.min(2.5,','Math.min(CRITD_CAP,')  # (감속 지속 1곳은 아래에서 되돌림)
s=s.replace('p.critMult<2.5','p.critMult<CRITD_CAP')
s=s.replace("'최대 250%',p.critMult>=2.4999","'최대 300%',p.critMult>=CRITD_CAP-1e-4")
s=s.replace("'최대 35% / 스킬별 감소 별도',cd>=.3499","'최대 45% / 스킬별 감소 별도',cd>=.4499")
s=s.replace("+' / 35%'","+' / 45%'")
s=s.replace('(전체 상한 35%)','(전체 상한 45%)').replace('(전체 감소 최대 35%)','(전체 감소 최대 45%)')
# 감속 지속 상한(2.5초)은 치명타와 상관없음: 위 일괄 교체에서 되돌림
s=s.replace("applySlow(e,Math.min(CRITD_CAP,moduleDuration(","applySlow(e,Math.min(2.5,moduleDuration(")
s=s.replace("치명타 피해 +10% (최대 250%)","치명타 피해 +10% (최대 300%)")
open(p,'w',encoding='utf8').write(s);print('changed' if s!=n0 else 'ok')
