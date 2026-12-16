"""각성 갈래 이름 확정 (2026-12-16, 멱등, TEST)
- 집중 갈래 41개 이름: focus127 표를 통째로 바꿈 (예전: '융합 이름 · 처단')
- 광역 갈래 중 다른 융합과 이름이 겹치던 20개(wide_nfXX): wide127 표로 새 이름
- 집중 설명 '보스와 정예 우선 · 집중 3연타' → '보스, 정예 우선, 집중 3연타' (가운뎃점 제거)
"""
import sys,json,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
N=json.load(open(sys.argv[2] if len(sys.argv)>2 else 'tools/ui/awaken_names_1216.json'))
s=open(P,encoding='utf-8').read()
focus={k:v for k,v in N['focus'].items()};wide={k:v for k,v in N['wide'].items()}
js='const routes127={},focus127='+json.dumps(focus,ensure_ascii=False)+',wide127='+json.dumps(wide,ensure_ascii=False)+';/*AWNAME1216*/'
s,n1=re.subn(r"const routes127=\{\},focus127=\{[^}]*\}(?:,wide127=\{[^}]*\})?;(?:/\*AWNAME1216\*/)?",lambda m:js,s,count=1)
a="awake=single?(focus127[key]||f.name+' · 처단'):t.awake;"
b="awake=single?(focus127[key]||f.name):(wide127[id]||t.awake);"
if a in s:s=s.replace(a,b)
elif b not in s:sys.exit('awake 줄 못 찾음')
s=s.replace("desc:single?'보스와 정예 우선 · 집중 3연타':t.desc","desc:single?'보스, 정예 우선, 집중 3연타':t.desc")
if n1!=1:sys.exit('focus127 못 찾음')
open(P,'w',encoding='utf-8').write(s);print('ok',len(focus),len(wide))
