"""프리즘 사용 확인 창 TEST 반영(2026-12-23, 멱등). 소스 tools/ui/prismask1223/. 부르는 쪽은 conv.js, mod2.js, menu.js, shop.js 에 있음."""
import sys,os,re
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'prismask1223');P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
R=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=open(P,encoding='utf-8').read()
s=re.sub(r'<style id="prismAskCss">.*?</style><script id="prismAskJs">.*?</script>','',s,flags=re.S)
i=s.rfind('</body>');s=s[:i]+'<style id="prismAskCss">'+R('ask.css')+'</style><script id="prismAskJs">'+R('ask.js')+'</script>'+s[i:]
open(P,'w',encoding='utf-8').write(s);print('ok prismAsk')
