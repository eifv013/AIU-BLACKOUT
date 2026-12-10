"""2026-12-10 기본 13스킬 갈래 이름을 요원 14종처럼 하나로: 갈래 이름 = 진화 이름(EVOLUTION_BRANCH_NAMES). 여러 번 실행해도 같은 결과."""
import sys,re,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
evo=json.loads(re.search(r'const EVOLUTION_BRANCH_NAMES=(\{.*?\});',s).group(1))
m=re.search(r'SKILL_TRAITS=(\{"rifle".*?\]\]\});',s);st=json.loads(m.group(1))
for w in st:
  for i,t in enumerate(st[w]):t[0]=evo[w][i]
s=s[:m.start(1)]+json.dumps(st,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
open(P,'w',encoding='utf-8').write(s);print('ok')
