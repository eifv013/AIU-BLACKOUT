import sys
mod=open('/home/claude/cand_sk/skillfx.js').read()
lab=open('/home/claude/cand_sk/lab.js').read()
t=open('/home/claude/aiu-main/docs/test/index.html').read()
if '<script id="skillFxModule">' in t:
    a=t.index('<script id="skillFxModule">');b=t.index('</script>',a)+9;t=t[:a]+t[b:]
a=t.index('<script id="combatFxModule">')
lab_html=t[:a]+'<script id="skillFxModule">\n'+mod+'</script>\n'+t[a:]
open('/home/claude/cand_sk/index.html','w').write(lab_html.replace('<title>','<title>스킬 연출 시안 / ',1)+'\n<script>\n'+lab+'\n</script>\n')
if len(sys.argv)>1 and sys.argv[1]=='apply':
    open('/home/claude/aiu-main/docs/test/index.html','w').write(lab_html)
print('ok')
