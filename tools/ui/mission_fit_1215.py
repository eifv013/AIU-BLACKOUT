"""작전 임무: 화면이 위로 스크롤되지 않게 한 화면에 맞춤 (멱등, TEST)
- 줄 안쪽 여백과 줄 사이 간격을 화면 높이에 맞춰 줄임(반복 6줄도 390x844, 360x780에서 스크롤 없음)
- 아래 여백(모두 받기 버튼 자리)을 120 → 58로(높이 740 이하 작은 화면은 110)
"""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
B,E='/*MSFIT1215*/','/*MSFIT1215END*/'
css=(B+'html body #panel#panel#panel.missions2 .msWrap.msWrap{gap:clamp(5px,calc((100vh - 760px)/14 + 5px),12px)!important;padding-bottom:58px!important}@media (max-height:740px){html body #panel#panel#panel.missions2 .msWrap.msWrap{padding-bottom:110px!important}}'
 'html body #panel#panel#panel.missions2 .msRow.msRow{padding-top:clamp(5px,calc((100vh - 730px)/12),12px)!important;padding-bottom:clamp(5px,calc((100vh - 730px)/12),12px)!important}'
 '#panel.missions2 .msBar{margin-top:5px!important}#panel.missions2 .msNum{margin-top:3px!important}'+E)
s=re.sub(re.escape(B)+'.*?'+re.escape(E),'',s,flags=re.S)
i=s.rfind('</style>');s=s[:i]+css+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok')
