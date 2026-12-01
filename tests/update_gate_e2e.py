"""20G-C 업데이트 안내 화면 실제 렌더링 테스트 (휴대폰 화면, 서버 응답은 가로채서 흉내).
실서버 설정은 건드리지 않는다.
사용: python3 tests/update_gate_e2e.py docs/index.html <supabase.js 경로> <스크린샷 저장 폴더>
"""
import sys, json
from playwright.sync_api import sync_playwright

html_path, sb_js, out = sys.argv[1], sys.argv[2], sys.argv[3]
SB = open(sb_js, encoding='utf-8').read()
CASES = {
    'mandatory': {'available': True, 'new_operation_allowed': False, 'update_mandatory': True, 'update_available': True,
                  'latest_version': '4.2.0', 'minimum_version': '4.2.0', 'update_message': '전투 서버 정식 전환 버전이에요.', 'store_url': None},
    'optional':  {'available': True, 'new_operation_allowed': True, 'update_mandatory': False, 'update_available': True,
                  'latest_version': '4.2.0', 'minimum_version': '4.0.0'},
    'rpc_error': None,
}
results = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, payload in CASES.items():
        pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        seen = {}
        def make_route(payload, seen):
          def route(r):
              u = r.request.url
              if 'supabase-js' in u:
                  return r.fulfill(status=200, content_type='application/javascript', body=SB)
              if '/rpc/aiu_platform_live_status' in u:
                  seen['args'] = r.request.post_data
                  if payload is None:
                      return r.fulfill(status=500, content_type='application/json', body='{"message":"boom"}')
                  return r.fulfill(status=200, content_type='application/json', body=json.dumps(payload))
              if '/auth/v1/' in u:
                  return r.fulfill(status=200, content_type='application/json', body='{}')
              if 'supabase.co' in u:
                  return r.fulfill(status=200, content_type='application/json', body='null')
              if u.startswith('file://'):
                  return r.continue_()
              return r.fulfill(status=204, body='')
          return route
        pg.route('**/*', make_route(payload, seen))
        pg.goto('file://' + html_path)
        pg.wait_for_timeout(2500)
        title = pg.evaluate("document.querySelector('#panel h2')?.textContent||''")
        overflow = pg.evaluate('document.documentElement.scrollWidth>innerWidth')
        results[name] = {'screen_title': title, 'rpc_args': seen.get('args'), 'errors': errs, 'overflow': overflow}
        pg.screenshot(path=f'{out}/gate_{name}.png')
    b.close()

ok = (results['mandatory']['screen_title'] == '업데이트가 필요해요'
      and results['optional']['screen_title'] != '업데이트가 필요해요'
      and results['rpc_error']['screen_title'] != '업데이트가 필요해요'
      and all(not r['errors'] and not r['overflow'] for r in results.values())
      and '"p_client_version":"4.1.0"' in (results['mandatory']['rpc_args'] or '')
      and '"p_platform":"web"' in (results['mandatory']['rpc_args'] or ''))
print(json.dumps(results, ensure_ascii=False, indent=1))
print('PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
