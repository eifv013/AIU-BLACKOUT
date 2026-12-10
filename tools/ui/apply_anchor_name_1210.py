"""2026-12-10 앵커 드롭 갈래 '어비스'가 리퍼 갈래 '어비스'와 겹쳐 앵커 드롭 쪽을 '프레셔'로(사용자 지시). 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
for a,b in [('"anchor":["어비스","타이달","쓰나미"]','"anchor":["프레셔","타이달","쓰나미"]'),('"anchor":[["어비스"','"anchor":[["프레셔"')]:
    if b not in s:
        assert s.count(a)==1,a;s=s.replace(a,b)
open(P,'w',encoding='utf-8').write(s);print('ok')
