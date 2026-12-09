import sys
mod=open('/home/claude/cand_sk/skillfx.js').read()
lab=open('/home/claude/cand_sk/lab.js').read()
fu2=open('/home/claude/cand_sk/fu2.js').read()
t=open('/home/claude/aiu-main/docs/test/index.html').read()
if '<script id="skillFxModule">' in t:
    a=t.index('<script id="skillFxModule">');b=t.index('</script>',a)+9;t=t[:a]+t[b:]
a=t.index('<script id="combatFxModule">')
# 요원 전용 기본 스킬(TEST 12명): chain.js의 전용 스킬 부분을 잘라 sig14_test.js로 만듦(실험실 요원 바꾸기 감싸개는 뺌)
import subprocess;subprocess.run(['python3','/home/claude/cand_sk/gen_sig.py'],check=True)
_k=mod.rindex('})();');tmod=mod[:_k]+open('/home/claude/cand_sk/infer_test.js').read()+open('/home/claude/cand_sk/sig14_test.js').read()+open('/home/claude/cand_sk/agbr.js').read()+mod[_k:]  # TEST에는 인페르노 화염 채찍(infer_test.js)을 모듈 끝에
test_html=t[:a]+'<script id="skillFxModule">\n'+tmod+'</script>\n'+t[a:]
_H="let c=agent.color,dx=target.x-p.x,dy=target.y-p.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;\nfunction nearby(rad){return attackNearby(rad)}"
if 'window.__SIG_ON.has(agent.id)' not in test_html:
    assert test_html.count(_H)==1
    test_html=test_html.replace(_H,_H.split('\n')[0]+"\n// 2026-12-08: 요원 전용 기본 스킬(12명)은 실험실에서 만든 전용 연출과 피해로 나감. 단계 연출 Lv1~4 = 무기 레벨 1~2/3~4/5~6/7 이상(진화는 4)\nif(window.__sgCast&&window.__SIG_ON&&window.__SIG_ON.has(agent.id)){if(len>Math.max(300,p.range*r)+target.r)return false;const lv0=p.weapons[id]||1,lvv=evo?4:Math.min(4,Math.max(1,Math.ceil(lv0/2)));window.__sgPow=power/[1,1.25,1.55,1.9][lvv-1];try{window.__sgCast[agent.id](lvv)}catch(err){console.error(err);return null}return true}\n"+_H.split('\n')[1])
# 실험실에는 융합 2차 시안(fu2.js)을 모듈 안쪽 끝에 붙임. TEST에는 넣지 않음(사용자 허락 전)
k=mod.rindex('})();')
labmod=mod[:k]+open('/home/claude/cand_sk/chain.js').read()+'\n'+mod[k:]  # chain.js: 정밀 사격 계열 단계 견본(실험실 전용). fuext.js(재료 연출 섞기 25종) 폐기: 융합끼리 같은 연출을 돌려써서 비슷해 보임  # 갈래 융합 시안(실험실 전용). 2차 시안(fu2.js)은 사용자 판단으로 폐기(1차가 낫다): 실험실에도 붙이지 않음
lab_html=t[:a]+'<script id="skillFxModule">\n'+labmod+'</script>\n'+t[a:]
open('/home/claude/cand_sk/index.html','w').write(lab_html.replace('<title>','<title>스킬 연출 시안 / ',1)+'\n<script>\n'+lab+'\n</script>\n')
if len(sys.argv)>1 and sys.argv[1]=='apply':
    open('/home/claude/aiu-main/docs/test/index.html','w').write(test_html)  # TEST에는 견본(chain.js) 안 넣음: 허락 전
print('ok')
