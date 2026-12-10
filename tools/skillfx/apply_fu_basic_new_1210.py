"""2026-12-10 실험실에만 있던 기본 융합 새 연출 6종(파이로클라스트, 생추어리, 텀블러, 오버로드, 리프트, 아이스릿) + 같은 때 만든 아크, 이온화를 TEST에 넣음.
chain.js 1070~1074(aSlash), 1079~1142(chainRift2 ~ FU.furnace=...)를 TEST skillFxModule 끝(})(); 앞)에 붙임. 멱등(표식 사이 교체)."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
L=open('tools/skillfx/chain.js',encoding='utf-8').read().split('\n')
assert L[1070].startswith('R.aSlash=') and L[1141].startswith('FU.furnace=chainFurnace')
code='\n'.join(L[1069:1074]+L[1078:1142])
s=open(P,encoding='utf-8').read()
A,B='/*FUNEW1210*/','/*FUNEW1210END*/'
if A in s:
    i=s.index(A);j=s.index(B)+len(B);s=s[:i]+s[j:]
a=s.index('<script id="skillFxModule">');b=s.index('</script>',a);k=s.rindex('})();',a,b)
s=s[:k]+A+'\n'+code+'\n'+B+'\n'+s[k:]
open(P,'w',encoding='utf-8').write(s);print('ok',len(code))
