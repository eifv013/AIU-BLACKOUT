# 30R COMBAT RECOVERY 2.0: 클라이언트 이어하기 연동 명세 (GPT 인수인계)

- 서버 구현: Claude, 2026-12-02
- 설치 위치: **테스트 DB(biqeyjrcrushhbsndlnr)에만 설치.** 운영 DB(wgupfihtptdnlnpzzbpz)는 제작자 승인 전까지 설치하지 않는다
- 테스트 서버(`/test/`)의 게임은 테스트 DB에 연결되어 있으므로 클라이언트 연동은 `/test/`에서 확인한다
- 기존 UI와 VFX는 바꾸지 않았다. 이어하기 화면, 복귀 안내 문구는 GPT 담당

## 1. 무엇이 바뀌나

| 상황 | 이전 | 30R 이후 |
|---|---|---|
| 앱 종료, 통신 끊김으로 작전을 못 끝냄 | 다음 접속 때 포기 처리, 보상 0 | 같은 작전 ID로 **이어하기**, 또는 마지막 체크포인트까지의 **진행 보상 정산** |
| 중간 복귀 정산의 보상 | - | 진행 보상만 (처치, 시간, 전투 중 크레딧, 보스 코어, 재료). **승리 보너스, 프리즘, 클리어, 최초 클리어 없음** |
| 정상 종료 | `aiu_run_finish_v2` | 그대로. 바뀐 것 없음 |

## 2. 클라이언트 흐름

```
[출격]  aiu_run_begin_with_supplies  → run_id, combat_save_version 보관 (기존과 같음)
   │
   ├─ 전투 중 15~30초마다:  aiu_combat_checkpoint_save(run_id, epoch, seq, ...)
   │     seq는 1부터 1씩 증가. 응답 성공 후에만 seq+1
   │
   ├─ 정상 종료:  aiu_run_finish_v2 (기존과 같음)
   │
   └─ 앱 재실행 / 재접속 시:  aiu_my_combat_transaction_status()
         combat_in_progress = true 이면 플레이어에게 선택지:
           (1) 이어하기   → aiu_combat_resume(run_id) → 응답의 epoch, next_seq, checkpoint로 전투 재개
           (2) 지금 정산  → aiu_combat_recover_settle(run_id, source_save_version)
```

- 이어하기 뒤 전투를 정상으로 끝내면 `aiu_run_finish_v2`를 그대로 호출한다 (`p_expected_version` = `source_save_version`)
- **포기 버튼도 `aiu_combat_recover_settle`을 쓰는 것을 권장한다.** `aiu_abandon_server_combat`은 체크포인트가 있어도 보상 0으로 닫는다
- 체크포인트가 없는 작전에 `recover_settle`을 부르면 서버가 기존 포기 처리(보상 0)를 한다

## 3. RPC 명세

모든 RPC는 로그인한 사용자(`authenticated`)만 호출할 수 있다. 다른 계정의 `run_id`는 `Combat session not found`로 거부된다.
서버 전환(`aiu_combat_server_enabled()`)이 꺼져 있으면 `Combat server not activated`.

### 3-1. `aiu_combat_checkpoint_save`

```js
const { data, error } = await sb.rpc('aiu_combat_checkpoint_save', {
  p_run: runId,          // uuid
  p_epoch: epoch,        // 출격 직후 0, 이어하기 후에는 resume 응답의 epoch
  p_seq: seq,            // 1, 2, 3 ... (마지막 성공 seq + 1)
  p_seconds: 300,        // 전투 경과 초 (서버 경과 시간 + 10초 이내)
  p_kills: 500,
  p_bosses: 1,
  p_level: 10,
  p_run_credits: 300,    // 전투 중 획득 크레딧 (finish_v2의 p_run_credits와 같은 의미)
  p_extra_cores: 1       // 0 ≤ extra_cores ≤ bosses
});
```

응답 (성공):
```json
{ "success": true, "duplicate": false, "run_id": "…",
  "checkpoint": { "seq": 2, "epoch": 0, "seconds": 300, "kills": 500, "bosses": 1, "level": 10,
                  "run_credits": 300, "extra_cores": 1, "server_elapsed": 312.48, "saved_at": "2026-12-02T…" } }
```

규칙:
- 같은 seq를 같은 값으로 다시 보내면 `duplicate: true` (통신 재시도 안전)
- 같은 seq에 다른 값 → `Checkpoint sequence conflict`
- seq 건너뛰기 → `Checkpoint sequence gap`
- 시간은 반드시 늘어야 하고, 처치·보스·레벨·크레딧·추가 코어는 줄면 안 된다 → `Checkpoint regression`
- 서버 경과 시간보다 긴 전투 시간 → `Checkpoint time exceeds server time`
- 불가능한 처치 수, 보스 상한(일반 3, 러시 5, 무한 초/300+1) 초과, 출격 때 고정된 크레딧 상한 초과 → `Checkpoint values rejected`
- 이어하기로 세션이 넘어간 뒤 이전 기기가 보낸 저장 → `Combat session superseded`
- 끝난 작전 → `Combat session is not open`
- 작전당 최대 2000개

### 3-2. `aiu_combat_checkpoint_latest`

```js
await sb.rpc('aiu_combat_checkpoint_latest', { p_run: runId });
```
```json
{ "success": true, "run_id": "…", "status": "open", "open": true, "epoch": 1,
  "checkpoint_count": 3, "checkpoint": { "seq": 3, "seconds": 360, … } }
```

### 3-3. `aiu_combat_resume` (같은 작전 ID로 이어하기)

```js
await sb.rpc('aiu_combat_resume', { p_run: runId });
```
```json
{ "success": true, "resumed": true, "run_id": "…",
  "epoch": 1, "resume_count": 1, "next_seq": 3,
  "agent": "nightfall", "operation": "campaign", "sector": 0, "difficulty": 0,
  "started_at": "…", "server_elapsed": 412.9,
  "source_save_version": 58, "policy_version": 1,
  "supplies": { "heal": 1 },
  "checkpoint": { "seq": 2, "seconds": 300, "kills": 500, "bosses": 1, "level": 10, "run_credits": 300, "extra_cores": 1, … } }
```

- 호출할 때마다 `epoch`가 1 오른다. 이후 체크포인트는 새 `epoch`로 보낸다
- **보급품은 다시 소모하지 않는다.** `supplies`는 출격 때 소모한 목록이다. 클라이언트는 이 목록으로 보급 효과를 복원한다
- 전투 상태는 `checkpoint` 값에서 시작한다 (시간, 처치, 보스, 레벨, 전투 중 크레딧)
- `server_elapsed`는 출격부터 현재까지의 서버 시간이다. 이어하기 뒤 보내는 `p_seconds`도 이 값 + 10초를 넘을 수 없다

### 3-4. `aiu_combat_recover_settle` (중간 복귀 정산)

```js
await sb.rpc('aiu_combat_recover_settle', {
  p_run: runId,
  p_expected_version: sourceSaveVersion   // status 또는 resume 응답의 source_save_version
});
```

응답 (체크포인트 있음): `aiu_run_finish_v2` 응답 + 복귀 정보
```json
{ "settled": true, "duplicate": false, "server_managed": true, "status": "settled",
  "run_id": "…", "save_data": { … }, "save_version": 59,
  "rewards": { "credits": 476, "cores": 3, "alloy": 2, "tacticalData": 3, "residualCore": 2, "prisms": 0 },
  "recovered": true, "recovery_duplicate": false,
  "success_reward": false, "first_clear_reward": false,
  "recovery": { "outcome": "settled", "checkpoint": { "seq": 3, "seconds": 360, … } } }
```

응답 (체크포인트 없음):
```json
{ "success": true, "status": "abandoned", "reward_granted": false,
  "settled": false, "recovered": false, "reason": "no_checkpoint",
  "recovery": { "outcome": "no_checkpoint" } }
```

- 같은 작전에 다시 부르면 `recovery_duplicate: true`, 재지급 없음
- 저장 버전이 다르면 `Combat source save version mismatch` 또는 `Save version conflict`
- 정상 종료된 작전 → `Combat session is not open`
- 정산이 끝나면 클라이언트는 응답의 `save_data`, `save_version`으로 로컬 저장을 교체한다 (finish_v2와 같음)

### 3-5. `aiu_my_combat_transaction_status` (기존 함수, 키 추가)

기존 키(`success`, `server_managed`, `combat_in_progress`, `mutation_blocked`, `recovery_required`, `run`)는 그대로다. 추가된 키:

```json
{ "resumable": true,
  "recovery_available": true,
  "run": { …기존 키…, "epoch": 1, "next_seq": 4, "server_elapsed": 512.3,
           "checkpoint": { "seq": 3, "seconds": 360, … } } }
```

- `resumable`: 열린 서버 작전이 있고 서버 방식이 켜져 있음 → 이어하기 버튼 표시
- `recovery_available`: 체크포인트가 1개 이상 → 정산하면 진행 보상이 나옴. false면 정산해도 보상 0

## 4. 서버 보호 장치

| 위협 | 막는 방법 |
|---|---|
| 체크포인트 순서 역행 | seq는 마지막 + 1만 허용, 값 감소 거부 |
| 값 변조 | 종료 보고와 같은 기준(시간, 처치, 보스, 레벨) + 출격 때 고정된 크레딧 상한 |
| 저장된 체크포인트 수정 | 표 직접 접근 불가(RLS, 권한 없음), 수정·삭제 트리거 차단 |
| 다른 계정 접근 | 모든 RPC가 `user_id = auth.uid()`로만 조회 |
| 반복 정산 | 복귀 영수증(작전당 1개), 기존 계산 보상과 정산 영수증 재사용 |
| 복귀 후 승리로 다시 정산 | 이미 계산된 보상과 입력이 달라 거부 |
| 보급품 중복 소모 | 이어하기는 보급품을 건드리지 않음, 진행 중 새 출격 거부 |
| 두 기기 동시 진행 | 이어하기마다 세션 번호(epoch) +1, 이전 세션의 저장 거부 |
| 동시 요청 | 기존 정산과 같은 계정 잠금(advisory 401) |
| 보상 규칙 변경 | 출격 당시 규칙 버전으로 정산 (20G-P1, P1B) |
| 탈퇴 | 체크포인트, 세션, 복귀 영수증 모두 연쇄 삭제 (20G-D1 방식) |

## 5. 테스트 결과 (테스트 DB, 모두 되돌림 모드)

| 검증 | 결과 |
|---|---|
| 30R-D 체크포인트, 이어하기, 복귀 정산, 공격 차단 | **44 / 44** |
| 작전 6종 x 복귀 정산 + 계정 잠금 확인 | **9 / 9** |
| 기존 전체 작전 회귀 (360조합 + 전환 + 삭제) | **362 / 362**, 보상 값 이전과 같음 (+796 / +2,084 / +1,984) |

30R-D 항목 요약:
- 정상: 출격, 상태 조회, 체크포인트 저장, 재전송 중복 응답, 이어하기, 새 세션 저장, 복귀 정산(크레딧 +476 = 진행 보상만), 정상 승리 정산(프리즘 1, 클리어 기록)
- 차단: 같은 순번 값 변경, 순번 건너뛰기, 시간·처치·크레딧 역행, 서버 시간 초과, 처치 수·보스·크레딧 상한 초과, 추가 코어 초과, 다른 계정의 저장·조회·이어하기·정산, 표 직접 읽기, 이전 기기 저장, 진행 중 새 출격, 체크포인트 수정·삭제, 세션 번호 되돌리기, 저장 버전 불일치, 복귀 반복 재지급, 복귀 뒤 승리 재정산, 끝난 작전의 저장·이어하기·복귀
- 보존: 성공 보상 없음(프리즘 0), 클리어·최초 클리어 없음, 정산 영수증 1건, 규칙 변경 후에도 출격 당시 버전, 탈퇴 시 전부 삭제

## 6. 파일

| 파일 | 내용 |
|---|---|
| `supabase/30R/30R-A_AUDIT.md` | 기존 정산 함수, 잠금 구조 감사 |
| `supabase/30R/30R-B_COMBAT_CHECKPOINTS.sql` | 체크포인트 표, 세션 표, 저장·조회·이어하기 RPC |
| `supabase/30R/30R-C_COMBAT_RECOVERY_SETTLEMENT.sql` | 복귀 영수증, 복귀 정산 RPC, 상태 조회 확장 (원본 백업 '30R-C') |
| `supabase/30R/30R-D_RECOVERY_VALIDATION.sql` | 44개 검증 (ROLLBACK) |
| `supabase/20G/20G-V1_ALL_OPERATIONS_E2E.sql` | 기존 회귀 362 |

운영 설치 순서(승인 후): 30R-B → 30R-C → 30R-D(되돌림 검증) → 20G-V1 회귀.

## 7. 클라이언트 연동 시 주의

- 체크포인트 저장 실패(통신)는 전투를 멈추지 말고 같은 seq로 재시도한다. 서버가 `duplicate`로 받아 준다
- `Combat session superseded`를 받으면 다른 기기에서 이어하기한 것이다. 현재 기기의 전투를 멈추고 상태 조회로 돌아간다
- 체크포인트 간격이 길면 복귀 보상이 줄어든다. 15~30초 권장. 보스 처치 직후에도 한 번 저장하면 좋다
- `p_seconds`는 실제 전투 시간(일시정지 제외)을 보내되, 서버 경과 시간보다 길 수 없다
- 무한 작전(endless)은 원래 승리가 없으므로 복귀 정산과 정상 종료의 보상 차이가 없다
