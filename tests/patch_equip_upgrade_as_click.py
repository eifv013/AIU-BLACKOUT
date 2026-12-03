# 장착(equip), 강화(upgrade) 소리를 메뉴 선택음(click, 반반 섞기)과 같은 소리로 통일 (제작자 지시)
import sys
P='docs/test/index.html'
s=open(P,encoding='utf-8',newline='').read()
CLICK="[[0,385,315,.05,.18,0,.011,2.3],[0,770,630,.03,.02,0,.011,2.4]]"
for a,b in [("equip:[[0,260,180,.07,.24],[.055,740,480,.09,.16]],","equip:"+CLICK+","),
            ("upgrade:[[0,330,440,.10,.19],[.08,550,740,.14,.18]],","upgrade:"+CLICK+",")]:
    if s.count(a)!=1: sys.exit('앵커 개수 불일치: '+a[:40])
    s=s.replace(a,b)
if s.count("click:"+CLICK)!=1: sys.exit('메뉴 선택음 값이 예상과 다름')
open(P,'w',encoding='utf-8',newline='').write(s);print('패치 완료')
