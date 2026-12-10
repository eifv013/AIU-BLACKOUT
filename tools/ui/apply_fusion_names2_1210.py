"""2026-12-10 융합 60, 공명 30, 각성 30 이름을 '결과를 한 장면으로 부르는 이름'으로(이름 시안 아티팩트 e0093303, 사용자 수정 요청 없음 → 반영). 멱등."""
import sys,re,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
N=json.load(open(sys.argv[2] if len(sys.argv)>2 else 'tools/ui/fusion_names2_1210.json',encoding='utf-8'))
s=open(P,encoding='utf-8').read()
for old,new in N['FN'].items():
    if old==new:continue
    pats=[(f"name:'{old}',a:",f"name:'{new}',a:"),(f'"name":"{old}","awake"',f'"name":"{new}","awake"')]
    hit=0
    for a,b in pats:
        if a in s:s=s.replace(a,b);hit+=1
    assert hit or (f"name:'{new}',a:" in s or f'"name":"{new}","awake"' in s),old
for old,(nn,na) in N['RN'].items():
    m=re.search(r'"name":"(%s|%s)","awake":"([^"]*)"'%(re.escape(old),re.escape(nn)),s)
    assert m,old
    s=s[:m.start()]+f'"name":"{nn}","awake":"{na}"'+s[m.end():]
open(P,'w',encoding='utf-8').write(s);print('ok')
