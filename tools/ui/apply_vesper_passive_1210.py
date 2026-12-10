"""2026-12-10 베스퍼 패시브에서 스킬 범위 +10% 뺌(사용자 지시). 효과와 글 둘 다. 여러 번 실행해도 같은 결과."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
n=s.count("+(AGENTS[agentIndex].id==='vesper'?.10:0)")
s=s.replace("+(AGENTS[agentIndex].id==='vesper'?.10:0)","")
s=s.replace('"vesper": "스킬 범위 +10%, 표식 적 20% 확률 속박 0.8초"','"vesper": "표식 적 20% 확률 속박 0.8초"')
open(P,'w',encoding='utf-8').write(s);print('범위 제거',n)
