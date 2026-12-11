"""2026-12-11 사용자: 메뉴에서 칸이 화면 밖으로 넘어가 좌우로 밀리는 것 전부 정리.
원인: 메뉴 화면(.uiwrap) 바로 아래 칸들에 좌우 여백 10px을 주면서 너비 100%는 그대로 둠 → 20px 넘침(유물 포기, 특별 보급관, 계정 로그인, 임무 화면 등).
수정: 그 칸들의 최대 너비를 '100% - 20px'로, 안쪽 여백 포함 계산. 메뉴 판은 가로로 밀리지 않게. 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
css="""<style id="ovfFix1211">
html body #panel#panel.shell > .uiwrap.uiwrap:not(.hqRedesign):not(.rosterV5):not(.tabAgent) > *:not(nav){max-width:calc(100% - 20px)!important;box-sizing:border-box!important;min-width:0!important}
html body #panel#panel.shell > .uiwrap.uiwrap :is(.msWrap,.msWallet,.msTabs,.msRow){box-sizing:border-box!important;max-width:100%!important;min-width:0!important}
html body #panel#panel.shell{overflow-x:hidden!important}html body #panel#panel.shell > .uiwrap{overflow-x:hidden}
</style>"""
if 'id="ovfFix1211"' not in s:
    s=s.rstrip()+'\n'+css+'\n';n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
