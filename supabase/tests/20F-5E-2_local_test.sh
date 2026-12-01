#!/usr/bin/env bash
# 20F-5E-2 로컬 단위 테스트: 임시 PostgreSQL 16에 스텁 → 설치 SQL(2회, 재실행 안전성) → 검증 SQL 실행
# 사용법: bash supabase/tests/20F-5E-2_local_test.sh   (root 권한, postgresql-16 바이너리 필요)
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$(dirname "$HERE")
BIN=/usr/lib/postgresql/16/bin; D=$(mktemp -d); PORT=5498
chown postgres "$D"
su postgres -c "$BIN/initdb -D $D/data -A trust >/dev/null && $BIN/pg_ctl -D $D/data -o '-p $PORT -k /tmp' -l $D/log start >/dev/null"
trap 'su postgres -c "$BIN/pg_ctl -D $D/data stop -m fast >/dev/null"; rm -rf "$D"' EXIT
P="psql -h /tmp -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "create database t"
$P -d t -f "$HERE/20F-5E-2_stub.sql" >/dev/null
$P -d t -f "$ROOT/20F-5E-2_GROWTH_REQUEST_RECOVERY.sql" >/dev/null
$P -d t -f "$ROOT/20F-5E-2_GROWTH_REQUEST_RECOVERY.sql" >/dev/null 2>&1   # 재실행해도 안전해야 함
OUT=$($P -d t -t -A -F'|' -f "$ROOT/20F-5E-2B_GROWTH_REQUEST_RECOVERY_VALIDATION.sql" | grep '|')
echo "결과: $OUT"
[ "$(echo "$OUT" | cut -d'|' -f3)" = "0" ] && echo "PASS" || { echo "FAIL"; exit 1; }
