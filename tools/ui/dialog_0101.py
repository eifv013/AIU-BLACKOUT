"""게임 확인 창(alert, confirm, prompt) 소스 tools/ui/game_dialog.html을 TEST 화면에 다시 넣음. 2027-01-01, 멱등."""
import re,sys,os
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'game_dialog.html'),encoding='utf-8').read().strip()
s,k=re.subn(r'<style id="gameDialog">.*?</style>\s*<script id="gameDialogJs">.*?</script>',lambda m:n,s,flags=re.S)
assert k==1,k
open(P,'w',encoding='utf-8').write(s);print('ok dialog_0101')
