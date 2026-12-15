import asyncio,base64,io
from playwright.async_api import async_playwright
from PIL import Image
D='/home/claude/msmock/'
def du(f,mime='image/png',mx=None):
    if mx:
        im=Image.open(D+f).convert('RGBA');im.thumbnail((mx,mx));b=io.BytesIO();im.save(b,'PNG');return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
    return f'data:{mime};base64,'+base64.b64encode(open(D+f,'rb').read()).decode()
A={'kills':du('a_kills.png',mx=260),'elite':du('a_elite.png',mx=260),'boss':du('a_boss.png',mx=260),'time':du('obj1.png',mx=260),'clear':du('obj4.png',mx=260),'track':du('bar_track.webp','image/webp'),'fill':du('menu_fill.webp','image/webp')}
HIDE="()=>{const pn=document.getElementById('panel');let top=pn;while(top.parentElement!==document.body)top=top.parentElement;[...document.body.children].forEach(c=>{if(c!==top&&getComputedStyle(c).position==='fixed')c.style.display='none'})}"
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch()
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=3);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.goto('http://localhost:8822/index.html');await pg.wait_for_timeout(7000)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    A['fusion']=await pg.evaluate("()=>{const g=GROWTH_ICONS.fusion;return typeof g==='string'?g:(g&&g.src)||''}")
    js=open(D+'mock2.js').read()
    await pg.evaluate("()=>{periods();progression.daily.kills=300;profile.clears=27;missionMenu('daily')}");await pg.wait_for_timeout(600);await pg.evaluate(HIDE)
    await pg.screenshot(path=D+'cur.png')
    for v in ('S1','S2'):
      for tab in (('daily','repeat') if v=='S1' else ('all',)):
        await pg.evaluate("(a)=>("+js+")(a[0],a[1],a[2])",[A,v,tab]);await pg.wait_for_timeout(500)
        sw=await pg.evaluate("()=>[document.documentElement.scrollWidth,document.querySelector('#panel').scrollWidth,document.querySelector('.mk').getBoundingClientRect().bottom]")
        await pg.screenshot(path=D+f'{v}_{tab}.png');print(v,tab,sw)
    print(errs,A['fusion'][:40]);await b.close()
asyncio.run(m())
