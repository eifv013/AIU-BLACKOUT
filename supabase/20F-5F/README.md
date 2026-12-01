# 20F-5F 최종 통합 및 기존 RPC 전환

담당: Claude. 대상 계정: 테스터 `81308423-…`(서버 활성화 계정 1명). 모든 검증은 ROLLBACK.

## 정책
- **서버 활성화 계정**: 연구, 성장, 보급, 임무는 V2 RPC만 사용. V1 직접 호출은 서버가 거부
  (`Server request recovery RPC required`). V2 실행기를 거친 호출만 호출 스택으로 확인해 통과.
- **일반(레거시) 계정**: V1 그대로. V2는 원래부터 활성화 계정 전용이라 V1 권한은 유지한다.
- 기존 V1 상점에 빠져 있던 운영 제어 검사(`aiu_require_live_content('shop')`) 추가.

## 순서 (클라이언트 먼저 → 서버)
1. 게임 코드 `008b071`: 서버 활성화 계정만 V2로 분기, 요청 번호 기기 보관 후 재전송 복구
   - `tests/v2_transaction.test.js` 12/12, `tests/check_sandbox_anchors.py` 5/5 (BLACK LAB 호환)
2. 서버 설치·검증

| SQL | 내용 | 결과 |
|---|---|---|
| 20F-5F-A_LEGACY_RPC_BYPASS_GUARD | V1 4종에 V2 경유 검사, V1 상점 운영 제어 | 설치 14/14 TRUE (사전 ROLLBACK 시험 후 설치) |
| 20F-5F-B_LEGACY_RPC_BYPASS_VALIDATION | V1 차단 4, V2 정상 4, 레거시 통과·상점 운영 제어 3, 권한 3, 무변경 1 | 15/15 PASS |
| 20F-5F-C_RECEIPT_ACCOUNT_DELETION_FIX | 영수증 불변 트리거가 계정 삭제 연쇄까지 막던 문제 수정 | 설치 3/3 TRUE |
| 20F-5F-D_RECEIPT_ACCOUNT_DELETION_VALIDATION | 임시 사용자 삭제 성공, 영수증 0, 살아 있는 계정 영수증 삭제·수정·TRUNCATE 차단 | 5/5 PASS |

원본 함수 정의는 `aiu_combat_function_backups`의 `20F-5F-A`(4개), `20F-5F-C`(2개)에 보관.

## 20F-5F-C 발견 경위
GPT 인수인계의 확인 과제 "영수증 불변성 트리거와 계정 삭제 정책 간 충돌"을 실측:
임시 사용자 + 상점 영수증 1건 → 계정 삭제가 `Supply mission request receipts are immutable`로 실패.
상점·임무 영수증이 하나라도 있는 계정은 삭제할 수 없는 상태였다(당시 해당 계정 1/5명, 테스터).
수정 후: 계정 행이 이미 지워진 연쇄 삭제만 허용, 그 외 삭제·수정·TRUNCATE는 계속 차단.

## 남은 것
- 실제 기기에서 test 빌드(feature/combat-server-v2)로 연구·성장·보급·임무 각 1회 확인
- 성장 영수증 표(`aiu_growth_request_receipts`)는 auth.users 외래 키가 없어 계정 삭제 시 남는다(삭제는 막지 않음)
- 20F-5E-4C(커밋이 필요한 동시성 실측)는 제작자 결정으로 생략
