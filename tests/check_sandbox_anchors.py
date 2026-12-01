"""BLACK LAB 샌드박스 엔진 호환성 검사.
샌드박스는 게임 본문(script)에서 blackLabEntry~databaseMenu 구간을 잘라낸 뒤
swap(from,to)로 '정확히 1번' 등장하는 문장을 바꿔 끼운다.
게임 코드를 고친 뒤 이 조건이 깨지면 BLACK LAB이 '테스트 엔진 버전 불일치'로 열리지 않는다.
사용: python3 tests/check_sandbox_anchors.py docs/index.html
"""
import re, sys, json

def engine_code(html: str) -> str:
    # 샌드박스가 엔진 원본으로 쓰는 스크립트: blackLabEntry 정의를 포함한 가장 큰 <script>
    scripts = re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>', html, re.S)
    cands = [x for x in scripts if 'function blackLabEntry(' in x]
    if not cands:
        raise SystemExit('엔진 스크립트를 찾지 못함')
    code = max(cands, key=len)
    a = code.find('function blackLabEntry(')
    b = code.find('\nfunction databaseMenu()', a)
    if a < 0 or b <= a:
        raise SystemExit('샌드박스 분리 구간을 찾지 못함')
    return code, code[:a] + 'let blackLabSandboxClose=null;\n' + code[b:]

def anchors(code: str):
    out = []
    # swap("...", ...) 의 첫 번째 인자(문자열 리터럴)만 추출
    for m in re.finditer(r'swap\(\s*("(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')\s*,', code):
        lit = m.group(1)
        out.append(json.loads(lit) if lit[0] == '"' else lit[1:-1].encode().decode('unicode_escape'))
    return out

if __name__ == '__main__':
    html = open(sys.argv[1], encoding='utf-8').read()
    full, cut = engine_code(html)
    bad = []
    for a in anchors(full):
        n = cut.count(a)
        if n != 1:
            bad.append((n, a[:70]))
    total = len(anchors(full))
    if bad:
        print(f'FAIL {len(bad)}/{total}')
        for n, a in bad: print(f'  등장 {n}회: {a}')
        sys.exit(1)
    print(f'PASS {total}/{total} 샌드박스 교체 지점 모두 정확히 1회')
