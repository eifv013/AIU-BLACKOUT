"""fx6 시안 실험실을 한 폴더로 묶음(아티팩트용). 쓰기: python3 tools/skillfx/pack_fx6.py <나갈 폴더>  (로컬 서버 8765 필요)
   실제로 한 번 돌려 불러온 그림과 소리를 적어 두고 그 파일만 같이 담음"""
import asyncio,pathlib,shutil,sys,re
from urllib.parse import urlparse
from playwright.async_api import async_playwright as P
R=pathlib.Path(__file__).resolve().parents[2]/'docs/test';O=pathlib.Path(sys.argv[1]);IDS=['nf22','nf27','nf37','nf41','nr_I','nr_G']
s=(R/'index.html').read_text();m='window.__fd3=FD;';assert s.count(m)==1
fx=''.join('try{'+(R/f'fx6/{i}.fx.js').read_text()+'\n}catch(e){console.error("'+i+'",e)}\n' for i in ['mat']+IDS);s=s.replace(m,fx+m)
while '/*ONLINE_ONLY BEGIN*/' in s:a=s.index('/*ONLINE_ONLY BEGIN*/');b=s.index('/*ONLINE_ONLY END*/',a);s=s[:a]+s[b+19:]
s=re.sub('<title>.*?</title>','<title>융합, 각성 연출 시안</title>',s,count=1)
add='<script>'+(R/'fx6/lab.js').read_text()+'</script>';k=s.rfind('</body>');s=s[:k]+add+s[k:] if k>0 else s+add
if not s.lstrip().lower().startswith('<!doctype'):s='<!DOCTYPE html>\n'+s
T=R/'_fx6pack.html';T.write_text(s);U=set()
async def go():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']);g=await b.new_page(viewport={'width':396,'height':858})
    g.on('response',lambda r:r.status==200 and U.add(urlparse(r.url).path))
    for i in IDS:await g.goto('http://localhost:8765/test/_fx6pack.html?id='+i);await g.wait_for_timeout(5000);await g.mouse.click(200,300);await g.wait_for_timeout(9000)
    await b.close()
asyncio.run(go());T.unlink();shutil.rmtree(O,ignore_errors=True);O.mkdir(parents=True);(O/'index.html').write_text(s);n=0
for u in sorted(U):
  if u.startswith('/test/') and not u.endswith('.html'):
    f=R/u[6:]
    if f.is_file():(O/u[6:]).parent.mkdir(parents=True,exist_ok=True);shutil.copy(f,O/u[6:]);n+=f.stat().st_size;print(u[6:],f.stat().st_size//1024)
  elif not u.startswith('/test/'):print('밖',u)
print('합',n//1024,'KB, html',len(s)//1024,'KB')
