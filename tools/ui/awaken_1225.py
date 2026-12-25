"""모듈 각성, 고급 연구 TEST 반영(2026-12-25, 멱등). 소스 tools/ui/awaken1225/ (awaken.js 화면과 전투 능력, awaken.css 화면 CSS는 shadow DOM 안에서만 씀).
그림은 docs/test/hud/awk/ (앱에서도 서버 주소로 받음). ui/ 폴더는 conv_1216이 index.html 안에 통째로 넣으므로 쓰지 않음. 서버: supabase/TEST_AWAKEN_20261225.sql. zero_1224 바로 앞에 돌릴 것."""
import sys,os,re,json
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'awaken1225');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
R=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=open(P,encoding='utf-8').read();s=re.sub(r'<style id="awaken25Css">.*?</style><script id="awaken25Js">.*?</script>','',s,flags=re.S)
js=R('awaken.js');assert js.count('CSS.replace(')==1
js='const __awCss='+json.dumps(R('awaken.css'),ensure_ascii=False)+';\n'+js.replace('CSS.replace(','__awCss.replace(')
out=('.awBang{position:absolute!important;top:5px!important;right:5px!important;z-index:3;width:18px;height:18px;border-radius:50%;background:#ff4d5e;color:#fff;font-style:normal;font-size:12px;font-weight:900;display:grid;place-items:center;line-height:1}'
 'html body #panel#panel .m2Hub .m2Pg2.m2Pg3{grid-template-columns:repeat(3,1fr)!important}html body #panel#panel .m2Hub .m2Pg2.m2Pg3 button.ga .fr{right:auto!important;left:5px!important;top:5px!important;font-size:11px!important;padding:2px 5px!important}'
 'html body #panel#panel .awHigh .tabBody>*:not(.r16Tabs):not(.awHost),html body #panel#panel .awHigh>.resourceMetrics,html body #panel#panel .awHigh .tabBody .resourceMetrics{display:none!important}html body #panel.shell#panel#panel .awHigh .r16Tabs{position:relative!important;top:0!important;margin-top:0!important}')
i=s.rfind('</body>');s=s[:i]+'<style id="awaken25Css">'+out+'</style><script id="awaken25Js">'+js+'</script>'+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok awaken25')
