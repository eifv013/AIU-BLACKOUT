"""레벨업 화면 위쪽 진화/융합/각성 도감 버튼만 오른쪽 정렬 (멱등).
- 버튼 묶음을 상자 오른쪽 끝(아래 카드 오른쪽 끝과 같은 선)에 붙임
- 융합/각성 칸(마름모 줄)은 원래 자리 그대로: 버튼 묶음 폭(196px + 간격 18px)만큼 자리를 비워 둠
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
B,E='/*EMBLEMR1215*/','/*EMBLEMR1215END*/'
css=(B+'.growthCircuitBox{position:relative}'
 '.growthCircuitBox>.growthCircuit{margin-right:214px}'
 '.growthCircuitBox>.growthEmblems{position:absolute;top:50%;transform:translateY(-50%);'
 'right:calc((100% - min(100%,400px))/2);grid-template-columns:repeat(3,46px)!important}'+E)
s=re.sub(re.escape(B)+'.*?'+re.escape(E),'',s,flags=re.S)
i=s.rfind('</style>')
if i<0: sys.exit('style 끝을 못 찾음')
s=s[:i]+css+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok')
