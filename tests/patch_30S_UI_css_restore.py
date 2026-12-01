"""30S-UI 스타일 복구 (docs/index.html)
30S-UI(9b8dfe9)·30S-C01의 스킬 아이콘, 레벨업 선택, 특수 보급 상자 화면 스타일이
BLACK LAB 샌드박스 문자열 안에만 있고 게임 화면에는 없어서, 실제 게임·TEST에서 아이콘이 원본 크기(약 312px)로 커져 보였다.
같은 스타일 묶음을 그대로 게임 화면 스타일 맨 끝에 복사한다 (BLACK LAB과 같은 적용 순서). 새 디자인 없음.
사용: python3 tests/patch_30S_UI_css_restore.py docs/index.html
"""
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
if '30S-UI-CSS-RESTORE' in s:
    print('이미 적용됨'); sys.exit(0)
k = "'</style><style>"
i = s.find(k); assert i > 0 and s.count(k) == 1, '샌드박스 스타일 위치 확인 실패'
j = s.find('</style>', i + len(k)); blk = s[i + len(k):j]
assert '.skillGlyph' in blk and "'" not in blk and '\\' not in blk
end = '\n</style><canvas id="game">'
assert s.count(end) == 1, '게임 스타일 끝 위치 확인 실패'
s = s.replace(end, '\n/* 30S-UI-CSS-RESTORE: BLACK LAB 샌드박스에만 있던 30S-UI 스타일을 게임 화면에도 적용 */\n' + blk + end)
open(p, 'w', encoding='utf-8').write(s); print('적용 완료', len(blk), '자')
