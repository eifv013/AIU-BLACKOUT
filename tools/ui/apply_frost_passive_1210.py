"""2026-12-10 프로스트 패시브 감속 지속 +0.7초 → +1초(사용자 지시). 효과와 글 둘 다. 여러 번 실행해도 같은 결과."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
s=s.replace("(AGENTS[agentIndex].id==='frost'?.7:0)","(AGENTS[agentIndex].id==='frost'?1:0)")
s=s.replace('"frost": "감속 지속 +0.7초"','"frost": "감속 지속 +1초"')
open(P,'w',encoding='utf-8').write(s);print('ok',"id==='frost'?1:0" in s)
