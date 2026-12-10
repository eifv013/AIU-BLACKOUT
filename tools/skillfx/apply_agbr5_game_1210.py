"""2026-12-10 요원 갈래 5묶음(타이탄, 엑소시스트) TEST 연결: AGENT_BRANCHES에 titan(w1~3), exorcist(x1~3) 추가. mul은 다른 요원 갈래와 피해를 맞춘 값. 여러 번 실행해도 같은 결과."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
MUL={'titan':sys.argv[2] if len(sys.argv)>2 else '1,1,1','exorcist':sys.argv[3] if len(sys.argv)>3 else '1,1,1'}
s=open(P,encoding='utf-8').read()
s=re.sub(r",\n titan:\{mul:.*?'\]\}",'',s)
s=re.sub(r",\n exorcist:\{mul:.*?'\]\}",'',s)
add=(",\n titan:{mul:["+MUL['titan']+"],fx:['w1','w2','w3'],names:['아이 빔','스팀 버스트','오버히트'],desc:['직선 관통 광선 피해','낙하 범위 피해, 넉백','범위 피해 2회, 폭발']}"
     ",\n exorcist:{mul:["+MUL['exorcist']+"],fx:['x1','x2','x3'],names:['탈리스만','벨 톨','혼불'],desc:['다수 적 부적 피해, 폭발','제자리 광역 피해 3회','광역 화염 피해']}")
key=" phantom:{mul:"
i=s.index(key);j=s.index("]}",i)+2
assert s[j:j+2]=="};",s[j:j+10]
s=s[:j]+add+s[j:]
open(P,'w',encoding='utf-8').write(s);print('ok')
