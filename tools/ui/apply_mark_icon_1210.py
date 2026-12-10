"""2026-12-10 표식 걸린 몬스터 머리 위 표시(사용자 요청). 그림: docs/test/hud/mark.webp를 data URL로 넣음. 여러 번 실행해도 같은 결과."""
import sys,base64,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
img='data:image/webp;base64,'+base64.b64encode(open('docs/test/hud/mark.webp','rb').read()).decode()
s=re.sub(r"/\*MARKICON\*/.*?/\*MARKICONEND\*/","",s,flags=re.S)
code=("/*MARKICON*/const MARK_ICON=new Image();MARK_ICON.src='"+img+"';"
"function drawEnemyMark(e){if(!(e.markUntil>time)||!MARK_ICON.complete||!MARK_ICON.naturalWidth)return;"
"const left=e.markUntil-time,fade=Math.min(1,left/.35),"
"sz=Math.max(26,Math.min(38,e.r*1.3))*(1+.06*Math.sin(time*9)),y=e.y-e.r*2.2-sz*.35;"
"ctx.save();ctx.globalAlpha*=Math.max(0,Math.min(1,fade));ctx.drawImage(MARK_ICON,e.x-sz/2,y-sz/2,sz,sz);ctx.restore()}/*MARKICONEND*/\n")
s=s.replace("function drawEnemyDefense(e) {",code+"function drawEnemyDefense(e) {",1)
if "drawEnemyDefense(e);drawEnemyMark(e);" not in s:
    s=s.replace("drawEnemyDefense(e);if(e.type==='boss')drawSourceWarnings(e)","drawEnemyDefense(e);drawEnemyMark(e);if(e.type==='boss')drawSourceWarnings(e)",1)
open(P,'w',encoding='utf-8').write(s);print('ok',s.count('drawEnemyMark('))
