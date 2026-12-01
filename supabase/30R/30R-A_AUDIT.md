# 30R-A 정산 함수 감사 결과 (테스트 DB, 2026-12-02)

감사 대상은 테스트 DB(biqeyjrcrushhbsndlnr)의 실제 함수 정의다. 운영 DB와 같은 상태다(20G-P1, P1B, D1 적용 후).

## 1. 잠금 구조

| 단계 | 잠금 | 비고 |
|---|---|---|
| 계정 단위 직렬화 | `pg_advisory_xact_lock(hashtextextended(user_id, 401))` | begin, finish, report, calculate, settle, abandon이 모두 같은 키를 쓴다. 한 계정의 전투 요청은 한 번에 하나만 처리된다 |
| 전투 기록 | `aiu_run_audit ... FOR UPDATE` | 소유자(user_id = auth.uid())만 조회 |
| 저장 | `player_saves ... FOR UPDATE` | 저장 버전(save_version) 검사 후 변경 |
| 보상 규칙 | `aiu_combat_reward_policy_history ... FOR SHARE` | 20G-P1. 출격 때 버전으로 고정 |

트랜잭션 안에서 같은 advisory 잠금은 다시 잡아도 막히지 않으므로, 상위 함수가 하위 함수를 호출해도 교착이 생기지 않는다.

## 2. 정산 흐름 (`aiu_run_finish_v2`)

1. 인증과 입력 검사
2. 401 잠금, 서버 전환 여부 확인
3. 전투 소유 확인, 스냅샷 일치 확인
4. `p_expected_version = 출격 스냅샷의 source_save_version` (재전송 방지)
5. 저장 잠금, 크레딧 입력 상한(스냅샷 policy_limits)
6. 이미 계산된 보상이 있으면 같은 입력인지 비교한 뒤 중복으로 처리 (재지급 없음)
7. 없으면 전투가 open 상태인지, 저장 버전이 같은지, 규칙 버전이 이력에 있는지 확인
8. `aiu_run_report_internal`: 시간, 처치 수, 보스 수, 승리 조건, 레벨을 검사한다. 위반하면 flagged 처리, 보상 없음
9. `aiu_calculate_server_combat_reward`: 서버가 보상을 계산하고 영수증 표(calculated_rewards)에 고정
10. `aiu_settle_server_combat` → `aiu_apply_combat_settlement`: 지갑 반영, 정산 영수증
11. `aiu_apply_combat_progression`: **승리이고 무한 작전이 아닐 때만** 클리어와 최초 클리어 기록
12. `aiu_sync_combat_growth`: 숙련도

## 3. 승리 여부에 따라 달라지는 보상

| 항목 | 승리 | 승리 아님 |
|---|---|---|
| 크레딧 | 진행분 + 승리 보너스 50 + 본부 지휘 보너스 | 진행분만 (처치 x0.18 + 초/20 + 전투 중 획득) |
| 코어 | 보스 수 + 추가 코어 | 같음 |
| 합금, 전술 데이터, 잔류 코어 | 진행분 + 챕터 승리 보너스 | 진행분만 |
| 프리즘 | 1 | 0 |
| 클리어, 최초 클리어 | 기록 | **기록 안 함** |

즉 기존 정산 경로에 "승리 아님"을 넣으면 성공 보상과 최초 클리어 보상 없이 진행 보상만 정산된다. 30R은 이 경로를 그대로 재사용한다.

## 4. 현재 문제

- `aiu_abandon_server_combat`: 전투를 abandoned로 닫기만 하고 보상은 0이다. 앱이 꺼지거나 통신이 끊긴 뒤 이 함수로 정리하면 그때까지의 진행 보상이 전부 사라진다.
- `aiu_my_combat_transaction_status`: 열린 전투가 있다는 것만 알려 준다. 어디까지 진행했는지는 서버에 기록이 없다.
- 전투 중 진행 상황을 서버에 남기는 함수가 없다.

## 5. 유지해야 할 보호 장치

- 보상 규칙 360개와 출격 때 버전 고정(20G-P1, P1B)
- 저장 버전 검사, 출격 스냅샷의 저장 버전과 일치
- 요청 중복 방지(request_id, calculated_rewards, settlement_receipts)
- 영수증 보호 트리거, 탈퇴 시 연쇄 삭제(20G-D1)
- 출격 시 보급품은 `aiu_combat_supply_receipts`로 한 번만 소모
