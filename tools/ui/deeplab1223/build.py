"""실제 엔진 시안(deep_lab.html): TEST index.html + deep.css + deep.js. 인터넷 확인 블록은 뺌."""
import pathlib,re,sys
H=pathlib.Path(__file__).resolve().parent
R=pathlib.Path('/home/claude/aiu-blackout') if H.name=='deep' else H.parents[2]
s=(R/'docs/test/index.html').read_text()
i=s.index('/*ONLINE_ONLY BEGIN*/');j=s.index('/*ONLINE_ONLY END*/');s=s[:i]+s[j:]
s=s.replace('<title>','<title>작전 시안 / ',1)
s=s.replace('https://eifv013.github.io/AIU-BLACKOUT/test/audio/','audio/')
s+='\n<style>'+(H/'deep.css').read_text()+'</style>\n<script>\n'+(H/'deep.js').read_text()+'\n</script>\n'
import shutil;shutil.copytree(H/'A',R/'docs/test/deep',dirs_exist_ok=True)
(R/'docs/test/deep_lab.html').write_text(s);print(len(s))

# 재미 요소 시안(fun_lab.html): 같은 엔진에 fun.js, fun.css를 끼움
j=(H/'deep.js').read_text();m='const boot=setInterval';assert j.count(m)==1
s=s.replace(j,j.replace(m,(H/'fun.js').read_text()+'\n'+m)).replace('</style>\n<script>\n/* 새 콘텐츠',(H/'fun.css').read_text()+'</style>\n<script>\n/* 새 콘텐츠')
assert 'funHome' in s and '#fnB' in s;(R/'docs/test/fun_lab.html').write_text(s)
