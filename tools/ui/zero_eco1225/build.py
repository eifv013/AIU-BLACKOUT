"""제로 섹터 재화, 모듈 각성, 고급 연구 시안 묶기. /tmp/cut.py 결과(/tmp/a)와 게임에서 뜬 머리, 메뉴(/tmp/d/ext2.json)를 씀"""
import json,base64,shutil,pathlib,cv2
O=pathlib.Path('/home/claude/deep/eco');H=pathlib.Path(__file__).parent;G=H.parents[2]/'docs/test';x=json.load(open('/tmp/d/ext2.json'));I=O/'i';I.mkdir(parents=True,exist_ok=True)
for k,v in x['chips'].items():(I/f'c_{k}.webp').write_bytes(base64.b64decode(v.split(',')[1]))
for n in [f'm{i}' for i in range(1,9)]+[f'e{i}' for i in range(1,9)]+['forge','shaft','ref']:shutil.copy(f'/tmp/a/{n}.webp',I)
for c in('atk','sur','tec','mob','grw','spc'):
  for g in(3,4):shutil.copy(G/f'ui/mod/{c}_{g}.webp',I)
for f in I.glob('c_*'):f.unlink()
for i in range(4):shutil.copy(G/f'deep/k{i}.webp',I)
s=cv2.imread('/tmp/a/em.png')[540:920,770:1150];import numpy as np
m=cv2.imread('/tmp/a/e7.webp',-1);p=cv2.resize(m,(560,560),interpolation=cv2.INTER_CUBIC);cv2.imwrite(str(I/'plate.webp'),p,[cv2.IMWRITE_WEBP_QUALITY,88])
F=''
for i,(f,w) in enumerate([('AIUEN','100 500'),('AIUEN','600 700'),('AIUEN','800 900'),('AIUKR','100 500'),('AIUKR','600 900')]):
  shutil.copy(f'/tmp/a/font{i}.woff2',I/f'f{i}.woff2');F+=f'@font-face{{font-family:{f};src:url(i/f{i}.woff2) format("woff2");font-weight:{w};font-display:block;unicode-range:'+('U+0000-00FF,U+2000-206F,U+2190-2193,U+2212' if f=='AIUEN' else 'U+1100-11FF,U+3000-303F,U+3130-318F,U+AC00-D7A3')+'}'
D=json.dumps({'head':x['head'],'dock':x['dock'],'cat':dict(x['cat'])},ensure_ascii=False).replace('</','<\\/')
(O/'index.html').write_text('<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>제로 섹터 재화와 각성 시안</title><style>'+F+(H/'p.css').read_text()+'</style></head><body><div id="top">'+''.join(f'<button data-v="{i}">{t}</button>' for i,t in enumerate(['1','2','3','4','이름'],1))+'</div><div id="fit"><div id="ph"><div id="hd"></div><div id="bd"></div><div id="dk"></div><canvas id="fx"></canvas></div></div><script>window.DATA='+D+'</script><script>'+(H/'p.js').read_text()+'</script></body></html>')
print(sum(f.stat().st_size for f in O.rglob('*') if f.is_file())//1000,'KB',len(list(I.iterdir())))
