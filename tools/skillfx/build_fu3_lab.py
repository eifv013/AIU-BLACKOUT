"""새 융합 연출 시안 실험실(fu3_lab.html) 만들기: TEST + fu3_draft.js(요원 갈래 모듈 안) + lab_fu3.js. 인터넷 확인 블록은 뺌."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]
LAB, OUT, TITLE = (sys.argv[1:4] if len(sys.argv) > 3 else ('lab_fu3.js', 'fu3_lab.html', '새 융합 연출 시안'))  # 테슬라·카르마·세라프 따로: lab_fu3b.js fu3_lab_b.html
s = (R / 'docs/test/index.html').read_text()
d = (R / 'tools/skillfx/fu3_draft.js').read_text()
# TEST에 이미 들어간 통과분(FU3G1211)은 빼고 시안 초안으로 다시 붙임
if '/*FU3G1211*/' in s:
    i = s.index('/*FU3G1211*/'); j = s.index('/*FU3G1211END*/') + len('/*FU3G1211END*/'); s = s[:i] + s[j:]
# 거친 질감(tools/skillfx/rough/out/*.png)을 webp 데이터로 넣음
import io, json, base64
from PIL import Image
tex = {}
for f in sorted((R / 'tools/skillfx/rough/out').glob('*.png')):
    buf = io.BytesIO(); Image.open(f).save(buf, 'WEBP', quality=90, method=int(__import__("os").environ.get("WEBP_M","6")))
    tex[f.stem] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
assert d.count('/*RX_TEX*/{}') == 1
d = d.replace('/*RX_TEX*/{}', json.dumps(tex))
lab = (R / 'tools/skillfx' / LAB).read_text()
assert s.count('window.__agBr=F;') == 1
s = s.replace('window.__agBr=F;', d + '\nwindow.__agBr=F;')
old = "o.ice?sSlash('ice',80,185,255):SL_V()"
assert s.count(old) == 1
s = s.replace(old, "o.ice?sSlash('ice',80,185,255):o.red?sSlash('red',255,48,72):SL_V()")  # 시안: 붉은 세버
i = s.index('/*ONLINE_ONLY BEGIN*/'); j = s.index('/*ONLINE_ONLY END*/')
s = s[:i] + s[j:]
s = s.replace('<title>', '<title>' + TITLE + ' / ', 1) + '\n<script>\n' + lab + '\n</script>\n'
(R / 'docs/test' / OUT).write_text(s)
print('ok')
