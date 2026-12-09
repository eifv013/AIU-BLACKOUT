t=open('/home/claude/aiu-main/docs/test/index.html').read()
a=t.index('<script id="skillFxModule">');b=t.index('</script>',a);mod=t[a:b];k=mod.rindex('})();')
mod=mod if 'window.__agBr=F' in mod else mod[:k]+open('/home/claude/cand_sk/agbr.js').read()+'\n'+mod[k:]
html=t[:a]+mod+t[b:]
html=html.replace('<title>','<title>요원 갈래 시안 / ',1)+'\n<script>\n'+open('/home/claude/cand_sk/lab_agbr.js').read()+'\n</script>\n'
open('/home/claude/aiu-main/docs/test/agbr_lab.html','w').write(html);print(len(html))
