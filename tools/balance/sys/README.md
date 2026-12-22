# 스킬 밸런스 검수 시스템 (2026-12-22)

"스킬 밸런싱 시작해" → 이 순서로 바로 진행.

```
cd tools/balance/sys
python3 balance.py <이름>      # 예: python3 balance.py b1225
```
한 번에: 측정 → 분석(기준 밖과 이유) → 배율 고침(TEST 반영) → 고친 스킬 다시 측정 → 다시 분석 → 표 페이지.

단계별로 따로:
| 단계 | 명령 | 결과 |
|---|---|---|
| 측정 | `python3 measure.py <이름> [스킬id,...]` | /home/claude/work/bal/<이름>_0.json, _1.json (중간에 끊겨도 다시 실행하면 이어서 잼). 측정 때 쓰인 배율은 <이름>_T.json |
| 분석 | `python3 analyze.py <이름>` | <이름>_report.json (단계 중앙값, 목표, 기준 밖, 이유, 새 배율) |
| 고침 | `python3 fix.py <이름>` | skillbal_1216.json 바꿈(이전 값 history/), skillbal_1216.py로 TEST index.html 반영 |
| 표 | `python3 report.py <이름> [고친뒤이름]` | <이름>_report.html (요약, 기준 밖과 이유, 단계별 표) |

- 기준은 config.json: 단계별 중앙값 범위(지금 0.9~1.1배), 진화 ≥ 같은 갈래 Lv8 × 1.5, 융합 Lv5 = 재료 두 진화 목표 합 × 1.1, 각성(혼자) = 바탕 융합 Lv5 목표 × 2, 통과 = 목표 ±6%.
- 점수 = 적 1, 8, 30마리 초당 피해의 기하평균(서 있는 적, 16초, 요원 프로스트, 본부와 모듈 0). 측정 1회 약 90분(2코어, 306단계).
- 배율은 damage()에 곱해지므로 피해는 배율에 정비례(2026-12-22 표본 30단계에서 예상과 실제 차이 최대 1.1%). 그래서 전체 재측정 대신 표본 재측정으로 검증 가능.
- 피해가 다른 이름(vfxWeaponContext)으로 들어오면 배율이 일부에만 붙음 → analyze가 비율을 보고 보정, 0%면 "코드 수정 필요"로 표시.
- 코드를 보고 찾은 원인은 config.json manual_why에 '스킬id|갈래이름'으로 적어 두면 보고서 이유에 나옴.
- 지난 보고서: reports/

## 레벨 곡선 검수 (2026-12-22 추가)
모든 스킬, 모든 갈래에서 Lv1 → Lv2 … Lv8 → 진화로 피해가 매 단계 늘어나는지 확인.
```
SPECS_JS=$PWD/levels_specs.js python3 measure.py <이름1>        # 기본 Lv2~4, 융합 Lv1~4 표본, 각성 Lv2~5 표본 (약 60분)
SPECS_JS=$PWD/levels_full_specs.js python3 measure.py <이름2>   # 81갈래 × Lv5~7 (약 65분)
python3 curve.py <이름1> <이름2> <전체측정이름>                    # 줄거나 같은 곳 목록
```
- 갈래 Lv5~7 배율(skillbal_1216.json의 lv): 갈래마다 [Lv4/Lv8, Lv5/Lv8, Lv6/Lv8, Lv7/Lv8 원래 피해 비율]. 피해가 Lv4 → Lv8로 곱셈 비율로 고르게 늘도록 배율을 계산(skillbal_1216.py mul()).
- Lv1, Lv8, 진화, 융합, 각성 배율을 바꾸면 lv도 다시 계산해야 함(위 두 측정 뒤 curve.py로 확인).
