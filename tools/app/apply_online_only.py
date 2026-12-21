#!/usr/bin/env python3
"""인터넷이 없으면 게임을 못 하게 막는다. 여러 번 돌려도 결과가 같다. (2026-12-10 사용자 지시)
연결이 끊기면 전투 중이면 일시정지하고 화면 전체를 가린다. 연결이 돌아오면 가림이 사라진다.
사용: python3 tools/app/apply_online_only.py docs/test/index.html   (apply_app_assets.py 다음에)"""
import sys
path=sys.argv[1];s=open(path,encoding='utf8').read();s0=s
BLOCK='''<script>/*ONLINE_ONLY BEGIN*/
// 인터넷 연결 확인(2026-12-21 수정): 앱을 내려놨다 다시 열면 안드로이드가 네트워크를 잠깐 늦게 깨워서 첫 확인이 실패하는데,
// 예전엔 그 실패(+백그라운드에서 끊긴 요청 1번)만으로 바로 가렸다. 이제는 화면이 꺼진 동안의 실패와 오프라인 신호는 무시하고,
// 다시 열면 실패 횟수를 0으로 되돌린 뒤 1.5초 기다렸다 확인한다. 실제로 끊긴 경우는 연속 3번(약 6초) 실패하면 가린다.
(function(){var URL=(window.AIU_ASSET_ROOT||'')+'build.json',LIMIT=3,fails=0,blocked=false,timer=0,el=null,ac=null,seq=0;
  function show(){if(blocked)return;blocked=true;window.AIU_OFFLINE=true;try{if(typeof mode!=='undefined'&&mode==='play'&&typeof pause==='function')pause()}catch(e){}
    if(!el){el=document.createElement('div');el.id='aiuOffline';el.style.cssText='position:fixed;inset:0;z-index:2147483600;background:#08070f;display:flex;align-items:center;justify-content:center;color:#ece6f5;font:800 17px/1.5 -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:center;touch-action:none';el.textContent='인터넷 연결이 필요합니다';
      ['pointerdown','pointerup','click','touchstart','touchend','keydown'].forEach(function(n){el.addEventListener(n,function(e){e.stopPropagation();e.preventDefault()},{passive:false})})}
    (document.body||document.documentElement).appendChild(el)}
  function hide(){if(!blocked)return;blocked=false;window.AIU_OFFLINE=false;if(el&&el.parentNode)el.parentNode.removeChild(el)}
  function stop(){clearTimeout(timer);timer=0;seq++;if(ac){try{ac.abort()}catch(e){}ac=null}}
  function next(ms){clearTimeout(timer);if(document.hidden)return;timer=setTimeout(check,ms!=null?ms:(blocked||fails?2000:15000))}
  function fail(){if(document.hidden)return;fails++;if(fails>=LIMIT)show()}
  function check(){if(document.hidden)return;stop();var my=seq;
    if(navigator.onLine===false){fail();next();return}
    ac=window.AbortController?new AbortController():null;var c=ac,to=setTimeout(function(){if(c)c.abort()},6000);
    fetch(URL+'?t='+Date.now(),{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){if(my!==seq)return;if(!r.ok)throw 0;fails=0;hide()})
      .catch(function(){if(my!==seq)return;fail()}).then(function(){clearTimeout(to);if(my!==seq)return;ac=null;next()})}
  window.addEventListener('offline',function(){if(document.hidden)return;fail();next(1000)});window.addEventListener('online',function(){next(300)});
  document.addEventListener('visibilitychange',function(){if(document.hidden){stop();return}fails=0;next(1500)});
  window.addEventListener('keydown',function(e){if(blocked){e.stopImmediatePropagation();e.preventDefault()}},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){check()});else check();
  window.__aiuOnlineState=function(){return{fails:fails,blocked:blocked}};
})();
/*ONLINE_ONLY END*/</script>'''
if '/*ONLINE_ONLY BEGIN*/' in s:
    # 같은 script 태그 뒤에 다른 패치(MENUPATCH1211 등)가 붙어 있을 수 있어서 END 표시까지만 바꾼다
    a=s.index('<script>/*ONLINE_ONLY BEGIN*/');b=s.index('/*ONLINE_ONLY END*/',a)+len('/*ONLINE_ONLY END*/');s=s[:a]+BLOCK[:-len('</script>')]+s[b:]
else:
    anchor='/*APP_ASSETS END*/</script>';assert s.count(anchor)==1,'apply_app_assets.py 를 먼저 돌릴 것';s=s.replace(anchor,anchor+BLOCK)
open(path,'w',encoding='utf8').write(s);print('changed' if s!=s0 else 'same')
