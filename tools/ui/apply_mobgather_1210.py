"""2026-12-10 '끌어당김' → '몹몰이'(사용자: 끌어당김 말고 다른 말). 게임 글(따옴표 안 설명)만 바꿈. 여러 번 실행해도 같은 결과."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=re.sub(r"(['\"])([^'\"\n]{0,40})끌어당김([^'\"\n]{0,40})\1",lambda m:m.group(1)+m.group(2)+'몹몰이'+m.group(3)+m.group(1),s)
s=s.replace('넓은 지속 몹몰이','넓은 범위 지속 몹몰이').replace('몹몰이 +10%','몹몰이 힘 +10%').replace('몹몰이 +30%','몹몰이 힘 +30%')
open(P,'w',encoding='utf-8').write(s);print('남은 끌어당김',len(re.findall(r"['\"][^'\"\n]{0,40}끌어당김",s)))
