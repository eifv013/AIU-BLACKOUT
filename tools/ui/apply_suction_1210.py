"""2026-12-10 '몹몰이' → '흡인'(사용자 지시). 패시브 '몹몰이 힘' → '흡인력'. apply_mobgather_1210.py 뒤에 실행. 여러 번 실행해도 같은 결과."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=s.replace('몹몰이 힘','흡인력')
s=re.sub(r"(['\"])([^'\"\n]{0,40})몹몰이([^'\"\n]{0,40})\1",lambda m:m.group(1)+m.group(2)+'흡인'+m.group(3)+m.group(1),s)
s=re.sub(r"(['\"])([^'\"\n]{0,40})몹몰이([^'\"\n]{0,40})\1",lambda m:m.group(1)+m.group(2)+'흡인'+m.group(3)+m.group(1),s)
s=s.replace('흡인 강도 +','흡인력 +').replace('/ 흡인 +10%','/ 흡인력 +10%')
open(P,'w',encoding='utf-8').write(s);print('남은 몹몰이',s.count('몹몰이'))
