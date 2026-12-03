# 메뉴 선택음 교체: 섞은 후보 A '반반 섞기' (낮춘 톡 + 솜 터치 절반씩)
# 385->315Hz 0.05초 + 한 옥타브 위 얇은 층, 시작 0.011초, 배음 없음. 모든 버튼 공통 click 신호
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
a="click:[[0,520,310,.045,.18]]"
if s.count(a)!=1: sys.exit('앵커 개수 불일치')
s=s.replace(a,"click:[[0,385,315,.05,.18,0,.011,2.3],[0,770,630,.03,.02,0,.011,2.4]]")
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
