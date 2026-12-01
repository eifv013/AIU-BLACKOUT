# AIU: BLACKOUT 인수인계 (Claude → ChatGPT)

- 작성: Claude, 2026-12-02 03:30 (KST)
- 대상 작업: 30R COMBAT RECOVERY 2.0, 30S-F~I, 30S-H 서버 거래, 30S-E 보완, VFX 2.0(9d48355) 통합
- **기준 브랜치: `integration/test-30s-vfx` 최신 커밋 `2a8d763`** (ChatGPT의 스타일 수정 포함, 이 위에서 이어서 작업)
- TEST 서버: https://eifv013.github.io/AIU-BLACKOUT/test/ (main `1506840`, ChatGPT 스타일 수정 반영)
- TEST APK: main `1506840`의 Android TEST APK 빌드 결과 사용 (Claude가 마지막으로 만든 것: https://github.com/eifv013/AIU-BLACKOUT/actions/runs/46712365589/artifacts/15522187794, 9000136 기준)
- 운영 DB, 정식 배포(main의 `docs/index.html`): **변경 없음, 보류 중** (제작자 승인 전 변경 금지)

---

## 1. 제작자 지시 (반드시 지킬 것)

1. 기존 UI 디자인과 레이아웃을 임의로 바꾸지 않는다 (전투 HUD 크기·배치, 스킬 아이콘 크기 포함)
2. 새 UI 디자인, VFX·그래픽 변경은 제작자가 지시한 범위만
3. 기존 기능과 서버 로직은 보존, 임의 롤백 금지
4. 운영 DB 설치와 정식 배포는 제작자 승인 전 금지
5. 보고는 한국어로, 체크리스트(할 일, 정상 결과, 통과/실패) + 로드맵 + 누적 검증 수치 형식

## 2. 브랜치와 커밋

| 브랜치 | 커밋 | 내용 |
|---|---|---|
| `feature/combat-server-v2` | `10d33f5` | 30R 서버 (체크포인트, 이어하기, 중간 복귀 정산) |
| `feature/combat-server-v2` | `589ab84` | 30S-F~I, 30S-E 보완 |
| `feature/combat-server-v2` | `5793758` | 30S-H 서버 거래 연동 |
| `integration/test-30s-vfx` | `0a0d79d` | 위 작업 + `feature/combat-vfx-2`(9d48355) 통합 |
| `integration/test-30s-vfx` | `4b217ce` | 30S-UI 스타일 복구 (제작자 지시로 취소됨, 아래 5번 참고) |
| `integration/test-30s-vfx` | `9000136` | UI를 이전 TEST(fb1eb7b)와 동일하게 복구 |
| `integration/test-30s-vfx` | **`2a8d763`** | ChatGPT: 누락된 스킬 HUD·팝업 스타일을 게임 화면에 추가, 아이콘·카드 크기 제한 (현재 기준) |
| `main` | `1506840` | `docs/test/index.html`만 갱신 (현재 TEST 서버) |

VFX 통합 방법: 두 브랜치가 같은 곳(d4e99fd)에서 갈라졌고 `docs/index.html` 긴 줄 2곳이 충돌했다. VFX 최신 파일(9d48355)을 기준으로 `tests/patch_30S_FGHI.py`, `tests/patch_30S_H_server.py`를 다시 적용했다. VFX 변경 24묶음(11,364자)이 모두 들어간 것과, VFX가 지운 코드가 되살아나지 않은 것을 확인했다. 같은 패치를 d4e99fd에 적용하면 서버 브랜치 결과와 글자까지 같다.

## 3. 구현 내용

### 30S-F 난이도 재조정
- `DIFF` 표: 기존 `scale`(보스, 위험 지대, 접촉 피해)과 `reward`는 그대로. 새 키 `hp`, `spawn`, `heavy`, `elite`, `lateMix`, `pressure`
  - 일반 1 / 1 / 0 / 0 / 0 / 1, 위험 1.25 / 1.25 / .18 / .04 / .5 / 1.2, Ω 1.6 / 1.5 / .28 / .07 / 1 / 1.4
- `addEnemy(opts)`: 기존 무작위 판정으로 기준 유형(`base`)을 뽑고, `difficultyUpgrade()`로 중장갑·장막·정예로 교체. 후반(`enemyLateFactor`)에 중장갑 보호막, 정예 장갑
- 드롭·정예 상자·경험치·보급권은 기준 유형(`dropClass`, `xpClass`)으로 계산 → 높은 난이도에서 성장이 빨라지는 역전 방지, 전술 아이템 등장 빈도 증가 없음
- 정예·질주형 특수 공격 주기 = 기존 / `pressure`
- 보스 체력·패턴, 작전 시간, `FIELD_DROP_POLICY`(30S-D01/D02)는 변경 없음

### 30S-G 대규모 웨이브
- `MASSIVE_WAVE`: 일반 40 / 위험 56 / Ω 72체, 동시 240체 상한, 저사양 75%, 50초 제한
- 시점 `massiveWaveTimes()`: 작전 후반 1~2회(5분 이하 작전 1회). 웨이브 구간 전체가 보스 등장과 겹치지 않음. 무한 작전은 300k+150초
- 진행 중 일반 출현·군집(swarm) 기믹 중지. 웨이브 적은 드롭·정예 상자·보급권 없음. 전멸 시 보급권 1회(5/6/8)

### 30S-H 현장 보급관
- 작전당 2회(작전 시간 33%, 74% 근처, 보스 ±20초와 웨이브 구간 회피), 플레이어 아래쪽 반원에 등장, 45초 대기
- 접근하면 `mode='fieldShop'`(전투 정지), 상품 8종 각 1/1: 응급 처치 세트 12, 회수 드론 10, 과부하 셀 18, 전투 식량 20, 기동 부스터 22, 전술 분석 자료 25, 현장 장갑판 30, 화력 지원 35
- 보급권: 처치 점수 90점마다 1장(일반 1, 중장갑 3, 정예 8, 보스 60, 최종 보스 100). 계정 재화·정산 크레딧(`runCredits`)과 분리
- **서버 전투**(`runAudit.serverManaged`): `buyFieldOfferServer()`가 서버 장부에 먼저 기록 → 성공 시에만 차감·효과. 상품별 요청 ID 보관(재시도 시 같은 ID), 처리 중 다른 구매·상점 닫기 차단, 작전 시작 시 `aiu_field_supply_status`로 복원(지속 효과만 재적용), 서버 가격과 다르면 구매 차단
- **로컬·BLACK LAB**: 기존 방식(기기 저장소, 작전 ID별)

### 30S-I 보급권 HUD
- **제작자 지시로 HUD 표시는 제거됨.** 크레딧 줄은 원래 `예상 N CR`. `renderFieldCurrencyHud()` 함수는 남아 있지만 HUD 요소가 없어서 아무것도 하지 않음. 보급권 잔액은 보급관 상점 화면에서만 보임

### 30S-E 보완
- `hitBreakableCone()` 추가. 융합 직선·원뿔·대상·자기 중심, 레퀴엠 원뿔, 리퍼 주변 베기, 번개 서명 범위가 환경 오브젝트에 닿음

## 4. 서버 (테스트 DB `biqeyjrcrushhbsndlnr`에만 설치, 운영 미설치)

| 파일 | 내용 |
|---|---|
| `supabase/30R/30R-B_COMBAT_CHECKPOINTS.sql` | 체크포인트, 세션 번호, `aiu_combat_checkpoint_save`, `_latest`, `aiu_combat_resume` |
| `supabase/30R/30R-C_COMBAT_RECOVERY_SETTLEMENT.sql` | `aiu_combat_recover_settle`, 상태 조회 확장 |
| `supabase/30R/30R-E_HANDOFF_RPC_SPEC.md` | **30R 클라이언트 연동 명세 (요청·응답 예시)** |
| `supabase/30S/30S-H1_FIELD_SUPPLY_SERVER.sql` | 상품표, 구매 장부, `aiu_field_supply_purchase`, `aiu_field_supply_status` |
| `supabase/30S/30S-H2_FIELD_SUPPLY_VALIDATION.sql` | 서버 거래 검증 (ROLLBACK) |

`aiu_field_supply_purchase(p_run, p_request, p_offer, p_earned, p_seconds, p_kills, p_bosses, p_level, p_run_credits)`
- 검사: 본인 서버 작전, 진행 중, 상품 1/1, 요청 ID 중복(같은 내용이면 중복 응답), 진행 값(서버 시간, 처치·보스·레벨 상한, 정산 크레딧 상한), 이전 구매·30R 체크포인트 대비 역행 금지, 보유 보급권 상한 `floor((처치×8 + 보스×100)/90) + 8×웨이브 수`, 잔액
- 오류 문구: `Field supply already purchased`, `Insufficient field supply`, `Field supply balance rejected`, `Field supply progress rejected`, `Field supply progress regression`, `Combat session is not open`, `Combat session not found`
- 계정 잠금 401(전투 정산과 같음), 장부 수정·삭제 불가, 탈퇴 시 연쇄 삭제. `player_saves`, 정산, 랭킹 무간섭

운영 설치 순서(승인 후): 30R-B → 30R-C → 30S-H1 → 검증(30R-D, 30S-H2, 20G-V1 회귀).

## 5. 스킬 아이콘 크기 문제 (ChatGPT 2a8d763에서 수정됨)

- **원인**: 30S-UI(9b8dfe9)와 30S-C01의 스타일(`.skillGlyph`, `.levelSkillChoice`, `#skillHud` 일부, `.chestReveal` 등)이 BLACK LAB 샌드박스 `frame.srcdoc` 문자열 안에만 있고, 게임 화면 `<style>`에는 없었다. 그래서 실제 게임과 TEST에서는 아이콘이 원본 크기(전투 HUD 90px, 레벨업 312px)로 나왔다. fb1eb7b 이전 TEST부터 있던 문제다
- 경과: Claude가 스타일을 그대로 복사(4b217ce)했다가 제작자 지시로 취소(9000136)했다. 이후 ChatGPT가 2a8d763에서 스타일을 게임 화면에 추가하고 전투 HUD 카드 크기를 제한했다 (main 1506840으로 TEST 반영)
- **남은 일**: 제작자가 2a8d763 화면을 직접 보고 확정하기 전까지 이 부분을 더 바꾸지 말 것. Claude의 9000136 이후 검증 수치는 2a8d763 변경 전 기준이다 (2a8d763은 CSS 4줄 추가)

## 6. 다음 작업 후보 (제작자 지시가 있을 때)

1. 30R 이어하기 클라이언트 연동: 전투 중 15~30초마다 `aiu_combat_checkpoint_save`, 재접속 시 `aiu_my_combat_transaction_status`의 `resumable`·`recovery_available`로 "이어하기"(`aiu_combat_resume`) 또는 "지금 정산"(`aiu_combat_recover_settle`). 포기 버튼도 `recover_settle` 권장. 이어하기 후 `fieldServerSync()` 호출하면 보급관 구매 기록 복원
2. 운영 DB 설치(위 순서), 정식 배포
3. UI·UX, VFX 통합 리마스터 (보급권 HUD 표시, 보급관 화면 디자인 포함)
4. 확인 필요: 일반 작전 종료 정산이 보급관 구매 증거와 값을 교차 검사하지 않음(추가 보강 여지). 보급권 적립률·가격은 조정 가능한 값

## 7. 검증 결과 (9000136 기준, 2a8d763 CSS 추가 전)

| 검증 | 결과 |
|---|---|
| 실제 엔진 (`tests/e2e_30S_FGHI.py`) | 51 / 51 |
| 보급관 서버 연동 클라이언트 (`tests/e2e_30S_H_server.py`) | 14 / 14 |
| BLACK LAB 샌드박스 (`tests/e2e_30S_blacklab.py`) | 9 / 9 |
| 기존 JS (`rollout_activate`, `v2_transaction`) | 24 / 24 |
| 업데이트 안내 화면 (`update_gate_e2e.py`) | 통과 |
| BLACK LAB 엔진 교체 지점 (`check_sandbox_anchors.py`) | 5 / 5 |
| 서버: 30R 복귀 44, 작전 6종 9, 보급관 거래 29, 전체 작전 회귀 362 | 모두 통과 (보상 값 이전과 동일) |
| 실제 그리기(VFX 포함) 웨이브·보스·보급관 | 60프레임, 오류 0 |
| 제작자 직접 플레이 (0a0d79d) | 10 / 10 통과 |
| Android TEST APK | 빌드 성공 |

실행 방법:
```
python3 tests/e2e_30S_FGHI.py docs/index.html <supabase.js> <스크린샷 폴더> <30S 이전 index.html>
python3 tests/e2e_30S_H_server.py docs/index.html <supabase.js>
python3 tests/e2e_30S_blacklab.py docs/index.html <supabase.js> <스크린샷 폴더>
```

## 8. 배포 방법 (TEST만)

```
python3 tools/build_test_site.py docs/index.html <main 체크아웃>/docs/test/index.html <커밋>
```
- 결과는 테스트 DB에만 연결(운영 주소 0건이어야 함), 기기 저장 키는 `aiu-test:` 접두어
- main에 `docs/test/index.html`만 커밋하면 GitHub Pages `/test/`와 Android TEST APK(`android-test.yml`)가 자동으로 만들어진다
- main의 `docs/index.html`은 정식 게임이자 안드로이드 정식 앱의 자체 패치 원본이므로 건드리지 않는다. 필수 문구 3개(`AIU: BLACKOUT SURVIVORS`, `window.aiuNativeBack`, `bootCloud();requestAnimationFrame(frame);`) 유지, 4MB 이하
