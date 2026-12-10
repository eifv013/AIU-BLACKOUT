#!/usr/bin/env python3
"""앱(https://localhost)에서 그림 폴더를 TEST 서버에서 받게 한다. 여러 번 돌려도 결과가 같다. (2026-12-10)
원인: 앱은 게임 파일(index.html) 하나만 받아서 쓰기 때문에 map/, hud/, fx/ 폴더가 앱 안에 없다.
그래서 앱에서는 맵 그림, 맵 효과 그림, HUD 띠 그림이 전부 안 불러와지고 예전 화면으로 나왔다. 웹은 그대로다.
사용: python3 tools/app/apply_app_assets.py docs/test/index.html"""
import sys,re
path=sys.argv[1];s=open(path,encoding='utf8').read();s0=s
BLOCK='''<script>/*APP_ASSETS BEGIN*/
// 앱에서는 map/ hud/ fx/ 그림을 TEST 서버에서 받는다(앱 안에는 게임 파일 하나뿐이라 폴더가 없다). 웹에서는 아무것도 하지 않는다
// 앱 판별: 앱 주소는 https://localhost (포트 없음). 패치로 받은 게임은 /game.html이 아니라 / 또는 /index.html로 열리므로 경로로 가리면 안 된다(12-10 처음 수정이 이 때문에 앱에서 안 먹었다)
(function(){var APP=window.AIU_FORCE_APP||!!window.Capacitor||(location.hostname==='localhost'&&!location.port);window.AIU_IN_APP=!!APP;if(!APP)return;
  var ROOT='https://eifv013.github.io/AIU-BLACKOUT/test/',RE=/^(map|hud|fx)\\//;window.AIU_ASSET_ROOT=ROOT;
  try{var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
    Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){if(typeof v==='string'&&RE.test(v)){this.crossOrigin='anonymous';v=ROOT+v}d.set.call(this,v)}})}catch(e){}
  var fix=function(){var st=document.querySelectorAll('style');for(var i=0;i<st.length;i++){var t=st[i].textContent;if(/url\\((['"]?)(map|hud|fx)\\//.test(t))st[i].textContent=t.replace(/url\\((['"]?)(map|hud|fx)\\//g,'url($1'+ROOT+'$2/')}};
  fix();document.addEventListener('DOMContentLoaded',fix);window.addEventListener('load',fix);
  try{new MutationObserver(function(m){for(var i=0;i<m.length;i++)for(var j=0;j<m[i].addedNodes.length;j++)if(m[i].addedNodes[j].nodeName==='STYLE'){fix();return}}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
})();
/*APP_ASSETS END*/</script>'''
if '/*APP_ASSETS BEGIN*/' in s:
    a=s.index('<script>/*APP_ASSETS BEGIN*/');b=s.index('/*APP_ASSETS END*/</script>',a)+len('/*APP_ASSETS END*/</script>');s=s[:a]+BLOCK+s[b:]
else:
    anchor='<html lang="ko"><meta charset="utf-8">';assert s.startswith('<!doctype html>') and s.index(anchor)<400;s=s.replace(anchor,anchor+BLOCK,1)  # 문서 맨 앞의 것만(뒤쪽 같은 문장은 게임 안에 든 다른 문서)
open(path,'w',encoding='utf8').write(s);print('changed' if s!=s0 else 'same')
