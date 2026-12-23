#!/usr/bin/env python3
"""2026-12-23 융합 이온 랜스(nf31) = GPT 제작 호위 창(시안 8 v2) TEST 반영 — 멱등.
게임 안 FU3 묶음(/*FU3G1211*/)의 'window.__fd3=FD;' 앞에 docs/test/il_lab8_gpt.fx.js(FD.il8 교체, R.il8GPT)를 넣고, 전용 연출 표(MAP)에 nf31:'il8' 추가.
apply_fu3_game_1211.py 를 다시 돌리면 묶음이 새로 만들어지므로 그 뒤에 이 스크립트를 다시 실행할 것."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]; P = R / 'docs/test/index.html'
s = P.read_text(encoding='utf8'); fx = (R / 'docs/test/il_lab8_gpt.fx.js').read_text(encoding='utf8')
assert 'R.il8GPT=' in fx and '</script' not in fx.lower()
A, B = '/*IL8GPT1223*/', '/*IL8GPT1223END*/'
s = re.sub(re.escape(A) + r'.*?' + re.escape(B) + r'\n?', '', s, flags=re.S)
i = s.index('/*FU3G1211*/'); j = s.index('/*FU3G1211END*/'); b = s[i:j]
m = 'window.__fd3=FD;'; assert b.count(m) == 1
b = b.replace(m, A + '\n{const ilT=()=>fdT();\n' + fx + '\n}' + '\n' + B + '\n' + m)
if "nf31:'il8'" not in b:
    k = "nf14:'dr2'}"; assert b.count(k) == 1; b = b.replace(k, "nf14:'dr2',nf31:'il8'}")
s = s[:i] + b + s[j:]; P.write_text(s, encoding='utf8'); print('ok il8 gpt')
