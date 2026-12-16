#!/usr/bin/env bash
# =============================================================================
# 올리기 전 검사 (2026-12-10 추가)
#
# 왜: GitHub 자동 검사는 '올린 뒤'에 돌아서, 깨지면 사용자에게 실패 메일이 쌓였음.
#     같은 검사를 '올리기 전'에 여기서 먼저 돌려, 깨지면 올리지 않고 그 자리에서 고친다.
#
# 쓰는 법:  bash tools/prepush_check.sh
#   - 통과하면 0으로 끝남(올려도 됨), 하나라도 실패하면 1로 끝남(올리지 말 것).
#   - .githooks/pre-push 가 git push 때 자동으로 이 파일을 부른다
#     (한 번만: git config core.hooksPath .githooks).
#
# 검사 항목
#   1) 자동 작업 설정 파일(.github/workflows/*.yml) 문법
#   2) 본부 화면 검사(tests/hq_visual_smoke.cjs) — GitHub의 'TEST HQ visual regression'과 같은 것
#   3) 기본 초상화(HQ_PORTRAITS) = 현재 요원 그림(agent-art) — 예전 얼굴이 잠깐 보이지 않게 (2026-12-16)
# =============================================================================
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || { echo "[검사] 저장소 폴더를 찾지 못함"; exit 1; }

fail=0
pass(){ echo "  통과  $1"; }
bad(){ echo "  실패  $1"; fail=1; }

echo "[올리기 전 검사]"

# ---- 1) 자동 작업 설정 파일 문법 ------------------------------------------------
if python3 -c "import yaml" 2>/dev/null; then
  for f in .github/workflows/*.yml; do
    if python3 -c "import sys,yaml; yaml.safe_load(open(sys.argv[1], encoding='utf-8'))" "$f" 2>/dev/null; then :; else bad "설정 파일 문법: $f"; fi
  done
  [ "$fail" = 0 ] && pass "자동 작업 설정 파일 문법"
else
  echo "  건너뜀 설정 파일 문법 (python3 yaml 없음: pip install pyyaml)"
fi

# ---- 2) 본부 화면 검사 -----------------------------------------------------------
# 검사 도구(playwright)가 없으면 설치한다. 설치 실패는 '검사 실패'로 본다 — 확인 못 한 채 올리지 않기 위해.
if ! node -e "require('playwright')" >/dev/null 2>&1; then
  echo "  준비  playwright 설치 중..."
  npm install --no-save --no-package-lock playwright >/dev/null 2>&1 || { bad "playwright 설치 실패"; }
fi
if [ "$fail" = 0 ]; then
  npx playwright install chromium >/dev/null 2>&1 || true
  rm -rf hq-visual-results
  if out=$(node tests/hq_visual_smoke.cjs 2>&1); then
    pass "본부 화면 검사 (휴대폰 390, 작은 휴대폰 360, PC 1100)"
  else
    bad "본부 화면 검사 — 화면 캡처: hq-visual-results/"
    echo "$out" | grep -vE "DeprecationWarning|trace-deprecation" | tail -15 | sed 's/^/        /'
  fi
fi

# ---- 3) 기본 초상화 = 현재 요원 그림 ------------------------------------------------
if python3 -c "import PIL" 2>/dev/null; then
  if out=$(python3 tools/ui/hq_portraits_sync.py --check 2>&1); then pass "기본 초상화 = 현재 요원 그림"
  else bad "기본 초상화가 예전 그림 — python3 tools/ui/hq_portraits_sync.py 로 맞출 것"; echo "$out" | tail -2 | sed 's/^/        /'; fi
else
  echo "  건너뜀 기본 초상화 검사 (python3 Pillow 없음)"
fi

if [ "$fail" = 0 ]; then
  echo "[결과] 모두 통과 — 올려도 됨"; exit 0
else
  echo "[결과] 실패 — 올리지 말고 고친 뒤 다시 검사할 것"; exit 1
fi
