"""4번 다듬은 시안 묶기. 원본 그림은 src/, 오린 결과는 /tmp/a(/tmp/cut.py, cut2.py)"""
import json,shutil,pathlib
O=pathlib.Path('/home/claude/deep/eco2');H=pathlib.Path(__file__).parent;G=H.parents[3]/'docs/test';x=json.load(open('/tmp/d/ext2.json'));I=O/'i';shutil.rmtree(O,ignore_errors=True);I.mkdir(parents=True)
for n in['m1','m5','m6','altar','lab','cb','cf','s1','s2','s3','s4']+[f'e{i}' for i in range(1,9)]+[f'op{a}_{i}' for a in(1,2) for i in range(1,9)]:shutil.copy(f'/tmp/a/{n}.webp',I)
for c in('atk','sur','tec','mob','grw','spc'):
  for g in(3,4):shutil.copy(G/f'ui/mod/{c}_{g}.webp',I)
for i in range(4):shutil.copy(G/f'deep/k{i}.webp',I)
F=''
for i,(f,w) in enumerate([('AIUEN','100 500'),('AIUEN','600 700'),('AIUEN','800 900'),('AIUKR','100 500'),('AIUKR','600 900')]):
  shutil.copy(f'/tmp/a/font{i}.woff2',I/f'f{i}.woff2');F+=f'@font-face{{font-family:{f};src:url(i/f{i}.woff2) format("woff2");font-weight:{w};font-display:block;unicode-range:'+('U+0000-00FF,U+2000-206F,U+2190-2193,U+2212' if f=='AIUEN' else 'U+1100-11FF,U+3000-303F,U+3130-318F,U+AC00-D7A3')+'}'
D=json.dumps({'head':x['head'],'dock':x['dock'],'cat':dict(x['cat'])},ensure_ascii=False).replace('</','<\\/')
(O/'index.html').write_text('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>모듈 각성 시안 4번</title><style>'+F+(H/'p.css').read_text()+'</style></head><body><div id="top"><button data-n="0">각성 회로</button><button data-n="1">각성핵</button><button data-a="fill">재화 채우기</button></div><div id="fit"><div id="ph"><div id="hd"></div><div id="bd"></div><div id="dk"></div><canvas id="fx"></canvas></div></div><script>window.DATA='+D+'</script><script>'+(H/'p.js').read_text()+'</script></body></html>')
print(sum(f.stat().st_size for f in O.rglob('*') if f.is_file())//1000,'KB',len(list(I.iterdir())))
