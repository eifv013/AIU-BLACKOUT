#!/bin/sh
# TEST 화면 패치를 정해진 순서로 전부 다시 적용하고 검수까지 돌린다. 소스를 고치거나 병합한 뒤에는 항상 이것을 실행.
set -e
cd "$(dirname "$0")/../.."
for f in menu_1216 research_1216 mod2_1216 conv_1216 lv_1217 rec_1217 rec_1219 ads_1217 result_1217 crate_1219 ui_1218 cost_1219 tx_1219 font_1219 diff_1219 prism_ask_1223 attend_1223 awaken_1225 missions_1226 dialog_0101 zero_1224; do python3 tools/ui/$f.py | tail -1; done
pgrep -f "http.server 8765" >/dev/null || (cd docs && setsid python3 -m http.server 8765 >/dev/null 2>&1 &)
sleep 1
python3 tools/qa/ui_check.py 396 858 --shots /tmp/qa && python3 tools/qa/ui_check.py 360 700
python3 tools/qa/crate_check.py | tail -2
python3 tools/qa/cine_level_check.py | tail -1
python3 tools/qa/logic_check.py
python3 tools/qa/confirm_check.py | grep -v ^통과
python3 tools/qa/attend_check.py | grep -v ^통과
python3 tools/qa/zero_check.py - | grep -v ^통과
python3 tools/qa/zero_hud_check.py 396 858 | grep -v ^통과
python3 tools/qa/patrol_check.py 396 858 | grep -v ^통과
python3 tools/qa/awaken_check.py - 396 858 | grep -v ^통과
python3 tools/qa/awaken_check.py - 360 640 | grep -v ^통과
python3 tools/qa/mission_check.py - 396 858 | grep -v ^통과
python3 tools/qa/mission_check.py - 360 640 | grep -v ^통과
