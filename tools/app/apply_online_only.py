#!/usr/bin/env python3
"""인터넷이 없으면 게임을 못 하게 막는다. 여러 번 돌려도 결과가 같다. (2026-12-10 사용자 지시)
연결이 끊기면 전투 중이면 일시정지하고 화면 전체를 가린다. 연결이 돌아오면 가림이 사라진다.
사용: python3 tools/app/apply_online_only.py docs/test/index.html   (apply_app_assets.py 다음에)"""
import sys
path=sys.argv[1];s=open(path,encoding='utf8').read();s0=s
BLOCK='''<script>/*ONLINE_ONLY BEGIN*/
// 인터넷 연결 확인: 기기가 오프라인이거나 서버 확인이 연속 2번 실패하면 막는다. 막힌 동안은 3초마다, 평소에는 15초마다 다시 확인한다
(function(){var URL=(window.AIU_ASSET_ROOT||'')+'build.json',fails=0,blocked=false,timer=0,el=null;
  function show(){if(blocked)return;blocked=true;window.AIU_OFFLINE=true;try{if(typeof mode!=='undefined'&&mode==='play'&&typeof pause==='function')pause()}catch(e){}
    if(!el){el=document.createElement('div');el.id='aiuOffline';el.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#08070f;display:flex;align-items:center;justify-content:center;color:#ece6f5;font:800 17px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:center;touch-action:none';el.textContent='인터넷 연결이 필요합니다';
      ['pointerdown','pointerup','click','touchstart','touchend','keydown'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation();e.preventDefault()},{passive:false})})}
    (document.body||document.documentElement).appendChild(el)}
  function hide(){if(!blocked)return;blocked=false;window.AIU_OFFLINE=false;if(el&&el.parentNode)el.parentNode.removeChild(el)}
  function next(){clearTimeout(timer);timer=setTimeout(check,blocked||fails?3000:15000)}
  function check(){if(navigator.onLine===false){fails=2;show();next();return}
    var done=false,ac=window.AbortController?new AbortController():null,to=setTimeout(function(){if(ac)ac.abort()},6000);
    fetch(URL+'?t='+Date.now(),{cache:'no-store',signal:ac?ac.signal:undefined}).then(function(r){if(!r.ok)throw 0;fails=0;hide()}).catch(function(){fails++;if(fails>=2)show()}).then(function(){clearTimeout(to);next()})}
  window.addEventListener('offline',function(){fails=2;show();next()});window.addEventListener('online',check);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
  // 가려진 동안 키 입력으로 게임이 움직이지 않게 막는다
  window.addEventListener('keydown',function(e){if(blocked){e.stopImmediatePropagation();e.preventDefault()}},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
/*ONLINE_ONLY END*/</script>'''
if '/*ONLINE_ONLY BEGIN*/' in s:
    a=s.index('<script>/*ONLINE_ONLY BEGIN*/');b=s.index('/*ONLINE_ONLY END*/</script>',a)+len('/*ONLINE_ONLY END*/</script>');s=s[:a]+BLOCK+s[b:]
else:
    anchor='/*APP_ASSETS END*/</script>';assert s.count(anchor)==1,'apply_app_assets.py 를 먼저 돌릴 것';s=s.replace(anchor,anchor+BLOCK)
open(path,'w',encoding='utf8').write(s);print('changed' if s!=s0 else 'same')
