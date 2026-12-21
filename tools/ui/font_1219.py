"""글씨체 시안 4번(2026-12-19, 사용자 선택): 한글 넥슨 풋볼고딕(보통 L, 굵게 B), 영문·숫자 Titillium Web.
글씨 파일은 tools/ui/font1219/에 두고 index.html 안에 data URI로 넣는다(그림과 같은 방식, 인터넷 없이도 나옴).
멱등: <style id="font1219">를 지우고 다시 넣는다."""
import base64,re,os
P='docs/test/index.html';D='tools/ui/font1219/'
def u(f): return 'data:font/woff2;base64,'+base64.b64encode(open(D+f,'rb').read()).decode()
LAT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'
# 2026-12-21: 한글 글씨는 한글 글자에만 쓴다. 범위를 안 걸었더니 ●○★◆→ 같은 기호까지 풋볼고딕의 넓은(전각) 기호로 바뀌어
# 전투 PASSIVE 점이 커졌다. 기호는 예전처럼 기기 기본 글씨로 나오게 한다.
KR='U+1100-11FF,U+3000-303F,U+3130-318F,U+A960-A97F,U+AC00-D7A3,U+D7B0-D7FF'
css=(f'@font-face{{font-family:"AIUEN";src:url({u("ti_400.woff2")}) format("woff2");font-weight:100 500;font-display:block;unicode-range:{LAT}}}'
 f'@font-face{{font-family:"AIUEN";src:url({u("ti_600.woff2")}) format("woff2");font-weight:600 700;font-display:block;unicode-range:{LAT}}}'
 f'@font-face{{font-family:"AIUEN";src:url({u("ti_700.woff2")}) format("woff2");font-weight:800 900;font-display:block;unicode-range:{LAT}}}'
 f'@font-face{{font-family:"AIUKR";src:url({u("fb_l.woff2")}) format("woff2");font-weight:100 500;font-display:block;unicode-range:{KR}}}'
 f'@font-face{{font-family:"AIUKR";src:url({u("fb_b.woff2")}) format("woff2");font-weight:600 900;font-display:block;unicode-range:{KR}}}'
 ':root{--aiuFont:"AIUEN","AIUKR",-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}'
 'html,body,body *:not(svg):not(svg *):not(canvas){font-family:var(--aiuFont)!important}')
s=open(P,encoding='utf-8').read()
s=re.sub(r'<style id="font1219">.*?</style>','',s,flags=re.S)
JS=('<script id="font1219js">(function(){/* 전투 캔버스 글씨도 같은 글씨로: font 값의 글꼴 이름 부분만 바꿈 */try{const d=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font");if(!d||!d.set)return;'
 'const F=\'"AIUEN","AIUKR",sans-serif\';Object.defineProperty(CanvasRenderingContext2D.prototype,"font",{configurable:true,get:d.get,set:function(v){try{if(typeof v==="string"){const m=v.match(/^(.*?\\d+(?:\\.\\d+)?px(?:\\/[^ ]+)?)\\s+(.+)$/);if(m)v=m[1]+" "+F}}catch(_){}d.set.call(this,v)}});'
 'if(document.fonts&&document.fonts.load){["400 12px AIUKR","700 12px AIUKR","400 12px AIUEN","700 12px AIUEN"].forEach(f=>document.fonts.load(f,"가A1"))}}catch(e){}})();</script>')
s=re.sub(r'<script id="font1219js">.*?</script>','',s,flags=re.S)
i=s.find('</head>');s=s[:i]+'<style id="font1219">'+css+'</style>'+JS+s[i:]
open(P,'w',encoding='utf-8').write(s);print('font1219 넣음',len(css))
