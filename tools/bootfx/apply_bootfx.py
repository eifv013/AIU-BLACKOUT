# 시작 화면 연출을 R105 새 그림 기준으로 맞춤(2026-12-08). 여러 번 돌려도 같은 결과
#  1) 예전 그림(R102 이전) 기준 연출 정리: CSS 비, 캔버스 빗줄기, 숨겨져 있던 예전 그림용 빛 그림 3장(bootMoonA, bootMoonB, bootBoltGlow)과 bootCorona 제거
#  2) 터치 입장 번개를 새 그림의 탑 꼭대기 위치로(window.aiuBootPt)
#  3) 새 연출(tools/bootfx/bootfx_r105.html) 넣기
import re,sys,pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
fx=(ROOT/'tools/bootfx/bootfx_r105.html').read_text()
def patch(path):
    s=path.read_text();n0=len(s)
    # 예전 빛 그림, 고리 덮개 제거
    s=re.sub(r'<div class="bootCorona"></div>','',s)
    s=re.sub(r'<img class="bootGlow boot(MoonA|MoonB|BoltGlow)" alt="" src="data:image/webp;base64,[A-Za-z0-9+/=]+">','',s)
    s=s.replace('<div class="bootRain"></div>','')
    # 캔버스 빗줄기 끄기(로딩 끝난 뒤 그리던 비)
    a="if(root.classList.contains('fxlive'))for(const d of drops){"
    if a in s:s=s.replace(a,"if(false)for(const d of drops){/* 2026-12-08: 예전 그림 기준 빗줄기 끔(새 그림에 비가 그려져 있음) */")
    # 입장 번개 위치
    a="const main=mk(.508,.488,.497,.533,12,big?.022:.016)"
    if a in s:s=s.replace(a,"const A0=(window.aiuBootPt&&window.aiuBootPt('bolt0'))||[.508,.488],A1=(window.aiuBootPt&&window.aiuBootPt('bolt1'))||[.497,.533];const main=mk(A0[0],A0[1],A1[0],A1[1],12,big?.022:.016)")
    a="const gx=.5*w,gy=.515*h,"
    if a in s:s=s.replace(a,"const BP=(window.aiuBootPt&&window.aiuBootPt('bolt1'))||[.5,.515],RP=(window.aiuBootPt&&window.aiuBootPt('refl'))||[.5,.75];const gx=BP[0]*w,gy=BP[1]*h,")
    s=s.replace("const rf=g.createRadialGradient(.5*w,.75*h,0,.5*w,.75*h,.22*w);","const rf=g.createRadialGradient(RP[0]*w,RP[1]*h,0,RP[0]*w,RP[1]*h,.22*w);")
    s=s.replace("g.save();g.translate(.5*w,.75*h);g.scale(.6,1.6);g.translate(-.5*w,-.75*h);g.fillRect(.28*w,.53*h,.44*w,.44*h);g.restore();","g.save();g.translate(RP[0]*w,RP[1]*h);g.scale(.6,1.6);g.translate(-RP[0]*w,-RP[1]*h);g.fillRect((RP[0]-.22)*w,(RP[1]-.22)*h,.44*w,.44*h);g.restore();")
    # 왼쪽 아래 TEST 표시: 그림은 R105인데 R102로 남아 있어 예전 그림처럼 보였음
    s=s.replace('>TEST ART-02 R102<','>TEST ART-03 R105<')
    # 앱 앞 로딩 화면(설치된 앱 파일 안 그림)이 예전 그림으로 남지 않게: 게임이 최신 로딩 그림을 저장해 두면 다음 실행 때 앱 앞 화면이 그 그림을 씀
    s=re.sub(r'<script id="aiuBootArtCache">.*?</script>\n?','',s,flags=re.S)
    cache='<script id="aiuBootArtCache">(()=>{try{const img=document.querySelector(\'#aiuBoot .bootArt>img:first-child\');if(!img)return;const m=img.getAttribute(\'src\')||\'\';if(!m.startsWith(\'data:image\'))return;const sig=m.length+\':\'+m.slice(-48);if(localStorage.getItem(\'aiu.bootArt.sig\')!==sig){localStorage.setItem(\'aiu.bootArt.m\',m);localStorage.setItem(\'aiu.bootArt.sig\',sig)}}catch(_){}})();</script>\n'
    k2=s.index("<script>(()=>{const img=document.querySelector('#aiuBoot .bootArt>img:first-child')")
    s=s[:k2]+cache+s[k2:]
    # 새 연출
    s=re.sub(r'<script id="aiuBootFx2">.*?</script>\n?','',s,flags=re.S)
    k=s.index("<script>(()=>{const img=document.querySelector('#aiuBoot .bootArt>img:first-child')")
    s=s[:k]+fx+s[k:]
    path.write_text(s);print(path.name,n0,'->',len(s))
patch(ROOT/'docs/test/index.html')
def patch_launcher(path):
    s=path.read_text()
    s=re.sub(r'<script id="aiuLauncherArt">.*?</script>','',s,flags=re.S)
    use='<script id="aiuLauncherArt">(()=>{try{const m=localStorage.getItem(\'aiu.bootArt.m\');const img=document.querySelector(\'#aiuBoot>img\');if(m&&img&&m.startsWith(\'data:image\')){img.src=m;img.dataset.aiuWide=m}}catch(_){}})();</script>'
    k=s.index('</section><script>(()=>{const img=')+len('</section>')
    s=s[:k]+use+s[k:]
    path.write_text(s);print(path.name,'ok')
patch_launcher(ROOT/'.github/android-test/launcher.html')
