"""연구 비용 C안(2026-12-19, 사용자 선택). 서버 r143과 같은 공식으로 화면과 로컬 계산을 맞춘다.
일반 연구 CR: 10의 자리 반올림(기본*10*(1+0.35*lv^2)), 에테르 연구: 올림(기본*(1+0.35*lv^2))
고급 연구 CR: 10의 자리 반올림(기본*(1+0.1*lv^2)), 에테르: 기본 + floor(lv^2/40)
시설 개발 CR: 10의 자리 반올림(기본*(1+0.2*r^2)), 잔류핵: 기본 + r
멱등: 원래 식이 남아 있을 때만 바꾸고, 도우미 함수 블록은 id로 한 번만 넣는다."""
import re,sys
P='docs/test/index.html'
s=open(P,encoding='utf-8').read()
R=[("cost=row[5]+lv*row[6],bank=row[7]==='CR'","cost=aiuCostC(row[5],lv,row[7]),bank=row[7]==='CR'"),
   ("cost=base+lv*step,bank=currency==='CR'","cost=aiuCostC(base,lv,currency),bank=currency==='CR'"),
   ("return {cr:row[5]+lv*row[6],core:row[7]?row[7]+Math.floor(lv/5):0}","return {cr:aiuAdvC(row[5],lv),core:row[7]?row[7]+Math.floor(lv*lv/40):0}"),
   ("return {cr:f[5]+lv*f[6],residual:f[7]+Math.floor(lv/2)*2}","return {cr:aiuFacC(f[5],lv),residual:f[7]+lv}")]
n=0
for a,b in R:
  if a in s: s=s.replace(a,b);n+=1
H='<script id="cost1219">function aiuCostC(b,lv,c){return c==="CR"?Math.round(b*10*(1+.35*lv*lv)/10)*10:Math.ceil(b*(1+.35*lv*lv))}function aiuAdvC(b,lv){return Math.round(b*(1+.1*lv*lv)/10)*10}function aiuFacC(b,r){return Math.round(b*(1+.2*r*r)/10)*10}</script>'
s=re.sub(r'<script id="cost1219">.*?</script>','',s,flags=re.S)
i=s.find('<script');s=s[:i]+H+s[i:]
for a,b in R:
  if a in s: sys.exit('원래 식이 남음: '+a)
open(P,'w',encoding='utf-8').write(s);print('cost1219 바꾼 곳',n)
