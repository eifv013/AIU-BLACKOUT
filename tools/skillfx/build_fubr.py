t=open('/home/claude/aiu-main/docs/test/index.html').read()
a=t.index('<script id="skillFxModule">');b=t.index('</script>',a);mod=t[a:b];k=mod.rindex('})();')
mod=mod[:k]+open('/home/claude/cand_sk/fubr.js').read()+'\n'+mod[k:]
html=t[:a]+mod+t[b:]
html=html.replace('<title>','<title>갈래 융합 39종 시안 / ',1)+'\n<script>\n'+open('/home/claude/cand_sk/lab_fubr.js').read()+'\n</script>\n'
open('/home/claude/cand_sk/fubr_lab.html','w').write(html);print(len(html))
