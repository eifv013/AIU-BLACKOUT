"""출석체크 TEST 반영(2026-12-23, 멱등). 소스 tools/ui/attend1223/ (attend.js, attend.css). 머리 그림 ui/res/attend.webp는 conv_1216이 index.html 안에 넣음.
서버: supabase/TEST_ATTENDANCE_20261223.sql. prism_ask_1223 뒤에 돌릴 것."""
import sys,os,re
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'attend1223');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
R=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=open(P,encoding='utf-8').read()
s=re.sub(r'<style id="attend23Css">.*?</style><script id="attend23Js">.*?</script>','',s,flags=re.S)
i=s.rfind('</body>');s=s[:i]+'<style id="attend23Css">'+R('attend.css')+'</style><script id="attend23Js">'+R('attend.js')+'</script>'+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok attend23')
