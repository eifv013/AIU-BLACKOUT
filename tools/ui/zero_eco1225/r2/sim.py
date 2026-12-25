import random,statistics as st
def mod(costs,rates):
  y=0
  for c,r in zip(costs,rates):
    while 1:
      y+=c
      if random.random()<r:break
  return y
C,R=(3,6,12),(1,.5,.25);EX=30/1.05
A=[mod(C,R) for _ in range(200000)];print('모듈 1개 재료 평균',st.mean(A),'상위10%운나쁨',sorted(A)[int(.9*len(A))],'중앙',st.median(A))
res=sum(30+i//2 for i in range(80));print('연구 전체 흑정석',res)
for n,d in(('무료',18),('패키지',18+190/30),('구입권',25),('둘 다',25+190/30)):
  one=st.mean(A)*EX/d;print(n,d,'첫 1단계',round(3*EX/d,1),'모듈1개',round(one),'8개',round(one*8),'8개 1단계',round(24*EX/d),'8개 2단계',round((3+12)*8*EX/d),'연구',round(res/d),'전부 년',round((one*8+res/d)/365,1))
