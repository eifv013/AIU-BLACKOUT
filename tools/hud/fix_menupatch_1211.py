"""2026-12-11 사용자: 패치가 있으면 전투가 끝나 메인 화면으로 왔을 때 무조건 패치.
웹: 시작할 때 build.json의 patch 값을 기억 → 메인 화면(aiuCanUpdate가 참: 전투 아님, 저장 중 아님)일 때 5초마다 build.json 확인
→ 값이 바뀌었으면 aiuPrepareUpdate(저장 마무리 + '업데이트 적용 중' 화면) 뒤 새로 불러옴.
앱(안드로이드): 기존 GamePatch.java가 메인 화면에서 60초마다 확인 → 앱은 그대로 둠(이 코드는 웹에서만 동작). 멱등."""
import sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read();n=0
code="""
/*MENUPATCH1211*/(function(){var URL=(window.AIU_ASSET_ROOT||'')+'build.json',boot=null,busy=false;
 function native(){try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}}
 function get(){return fetch(URL+'?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
 get().then(function(j){boot=j&&j.patch?String(j.patch):null});
 function tick(){if(busy||!boot||native()||window.AIU_OFFLINE)return;if(typeof window.aiuCanUpdate!=='function'||!window.aiuCanUpdate())return;busy=true;
  get().then(function(j){if(!(j&&j.patch&&String(j.patch)!==boot))return false;if(typeof window.aiuCanUpdate!=='function'||!window.aiuCanUpdate())return false;return Promise.resolve(window.aiuPrepareUpdate()).then(function(ok){if(ok){try{location.replace(location.pathname+'?patch='+encodeURIComponent(j.patch)+location.hash)}catch(e){location.reload()}return true}return false})}).catch(function(){}).then(function(){busy=false})}
 setInterval(tick,5000);
})();
"""
a="/*ONLINE_ONLY END*/"
if '/*MENUPATCH1211*/' not in s:
    assert s.count(a)==1;s=s.replace(a,a+code);n+=1
open(P,'w',encoding='utf-8').write(s);print('ok',n)
