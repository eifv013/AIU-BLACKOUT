"""2026-12-10 연쇄 번개 갈래 '플라즈마'가 볼트 갈래 '플라즈마'와 겹쳐 연쇄 번개 쪽을 '아크 플래시'로(사용자 지시). 멱등."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
a,b='"bolt":["서지","플라즈마","썬더폴"]','"bolt":["서지","아크 플래시","썬더폴"]'
if b not in s:assert s.count(a)==1;s=s.replace(a,b)
s,n=re.subn(r'("bolt":\[\["서지","[^"]*",\{[^}]*\}\],\[)"플라즈마"',r'\1"아크 플래시"',s)
assert n==1 or '["아크 플래시"' in s
open(P,'w',encoding='utf-8').write(s);print('ok')
