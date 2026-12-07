import sys
mod=open('/home/claude/cand_sk/skillfx.js').read()
lab=open('/home/claude/cand_sk/lab.js').read()
fu2=open('/home/claude/cand_sk/fu2.js').read()
t=open('/home/claude/aiu-main/docs/test/index.html').read()
if '<script id="skillFxModule">' in t:
    a=t.index('<script id="skillFxModule">');b=t.index('</script>',a)+9;t=t[:a]+t[b:]
a=t.index('<script id="combatFxModule">')
_k=mod.rindex('})();');tmod=mod[:_k]+open('/home/claude/cand_sk/infer_test.js').read()+mod[_k:]  # TEST에는 인페르노 화염 채찍(infer_test.js)을 모듈 끝에
test_html=t[:a]+'<script id="skillFxModule">\n'+tmod+'</script>\n'+t[a:]
# 실험실에는 융합 2차 시안(fu2.js)을 모듈 안쪽 끝에 붙임. TEST에는 넣지 않음(사용자 허락 전)
k=mod.rindex('})();')
labmod=mod[:k]+open('/home/claude/cand_sk/chain.js').read()+'\n'+mod[k:]  # chain.js: 정밀 사격 계열 단계 견본(실험실 전용). fuext.js(재료 연출 섞기 25종) 폐기: 융합끼리 같은 연출을 돌려써서 비슷해 보임  # 갈래 융합 시안(실험실 전용). 2차 시안(fu2.js)은 사용자 판단으로 폐기(1차가 낫다): 실험실에도 붙이지 않음
lab_html=t[:a]+'<script id="skillFxModule">\n'+labmod+'</script>\n'+t[a:]
open('/home/claude/cand_sk/index.html','w').write(lab_html.replace('<title>','<title>스킬 연출 시안 / ',1)+'\n<script>\n'+lab+'\n</script>\n')
if len(sys.argv)>1 and sys.argv[1]=='apply':
    open('/home/claude/aiu-main/docs/test/index.html','w').write(test_html)  # TEST에는 견본(chain.js) 안 넣음: 허락 전
print('ok')
