"""모든 화면을 찍고 넘침, 겹침, 깨진 그림을 검사. shot.py 폭 높이"""
import asyncio,sys
from playwright.async_api import async_playwright as P
W,H=int(sys.argv[1]),int(sys.argv[2]);bad=0
OV="""()=>{const B=[],ph=document.querySelector('#ph').getBoundingClientRect(),r=e=>e.getBoundingClientRect();const bd=r(document.querySelector('#bd'));document.querySelectorAll('#bd *,.ov *').forEach(e=>{const q=r(e);if(!q.width||e.closest('.ls')||e.classList.contains('fg')||e.classList.contains('sf'))return;if(q.left<ph.left-1||q.right>ph.right+1)B.push('옆 '+e.className+e.textContent.slice(0,10));if(!e.closest('.ov')&&(q.top<bd.top-1||q.bottom>bd.bottom+1))B.push('위아래 '+e.className+' '+e.textContent.slice(0,10)+Math.round(q.bottom-bd.bottom))});
const L=[];document.querySelectorAll(document.querySelector('.ov')?'.ov b,.ov span,.ov small,.ov h3,.ov button':'#bd b,#bd small,#bd span,#bd h3').forEach(e=>{if(e.querySelector('b,small,span,h3')||!e.textContent.trim()||e.closest('.ls'))return;const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();if(q.width)L.push([e.textContent.trim().slice(0,12),q,e])});for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i][1],b=L[j][1];if(L[i][2].contains(L[j][2]))continue;if(a.left<b.right-2&&b.left<a.right-2&&a.top<b.bottom-3&&b.top<a.bottom-3)B.push('겹침 '+L[i][0]+' x '+L[j][0])}
const T=[...document.querySelectorAll(document.querySelector('.ov')?'.ov button':'#bd button')].filter(e=>!e.closest('.ls')&&!e.classList.contains('pf'));for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=r(T[i]),b=r(T[j]);if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)B.push('버튼 겹침 '+T[i].textContent.slice(0,9)+' x '+T[j].textContent.slice(0,9))}
document.querySelectorAll('#ph img').forEach(i=>{if(i.complete&&!i.naturalWidth)B.push('깨짐 '+i.src)});return[...new Set(B)]}"""
async def m():
  global bad
  async with P() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>=400 and er.append(r.url))
    await g.goto('http://localhost:8790/index.html');await g.wait_for_timeout(1200);n=0
    async def s(k):
      global bad
      await g.wait_for_timeout(250);d=await g.evaluate(OV);await g.screenshot(path=f'/tmp/e/{k}.png')
      if d:bad+=1;print(k,d)
    for v in(1,2,3,4):
      await g.click(f'#top button:nth-child({v})');await s(f'{v}m');await g.click('#dk button:nth-of-type(4)');await s(f'{v}r')
      if v==2:await g.click('[data-t=fur]');await s('2f');await g.click('[data-a=burn]');await g.wait_for_timeout(300);await s('2g');await g.click('[data-t=res]');await g.click('[data-up="0"]');await g.wait_for_timeout(900)
      if v in(1,3):await g.click('[data-r="0"]' if v==1 else '[data-r="4"]');await s(f'{v}rp');await g.click('.ov [data-up]');await g.wait_for_timeout(1300);await s(f'{v}rq');await g.click('.ov .x')
      if v==4:await g.click('[data-a=draw]');await g.wait_for_timeout(900);await s('4d');await g.click('.c3:nth-child(2)');await g.wait_for_timeout(1300)
      await g.click('#dk button:nth-of-type(3)');await s(f'{v}z');await g.click('[data-z="2"]');await g.wait_for_timeout(900);await g.click('#dk button:nth-of-type(1)')
      if v in(1,4):await g.click('[data-a=ref]' if v==1 else '[data-a=syn]');await s(f'{v}c');await g.click('.ov .go');await g.wait_for_timeout(1300);await s(f'{v}cc');await g.click('.ov .go')
      if v==1:await g.click('[data-m="3"]');await g.click('[data-a=aw]');await g.wait_for_timeout(840);await s('1a');await g.wait_for_timeout(900)
      if v==2:await g.click('[data-m="2"]');await s('2p');await g.click('.ov .go');await g.wait_for_timeout(1500)
      if v==3:await g.click('[data-c=atk]');await s('3p');
      if v==4:await g.click('[data-m="3"]');await g.wait_for_timeout(200);await g.click('[data-op="0,1"]');await g.wait_for_timeout(1500);await s('4a')
    await g.click('#top button:nth-child(5)');await s('5n');print('오류',er,'문제',bad);await b.close()
asyncio.run(m())
