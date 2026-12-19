"""난이도 아이콘 2번(에너지 결정, 2026-12-19 사용자 선택). 작전 준비 화면 briefingFitJs의 ICO 배열 앞 3칸(일반, 위험, Ω급)을 바꾼다.
그림은 tools/ui/diff1219/ (ChatGPT로 받은 시트에서 오림). 멱등: 같은 자리를 같은 값으로 덮어씀."""
import base64,re,sys
P='docs/test/index.html';s=open(P,encoding='utf-8').read()
u=lambda f:'data:image/webp;base64,'+base64.b64encode(open('tools/ui/diff1219/'+f,'rb').read()).decode()
i=s.find('<script id="briefingFitJs">');j=s.find('const ICO=[',i)
if i<0 or j<0: sys.exit('briefingFitJs ICO 없음')
k=j+len('const ICO=[');vals=[]
p=k
for n in range(3):
  while s[p] in ' \n\r\t,':p+=1
  assert s[p]=='"',s[p:p+20];e=s.index('"',p+1);vals.append((p,e+1));p=e+1
new=','.join('"'+u(f)+'"' for f in ['normal.webp','danger.webp','omega.webp'])
s=s[:vals[0][0]]+new+s[vals[2][1]:]
open(P,'w',encoding='utf-8').write(s);print('diff1219 아이콘 3개 바꿈')
