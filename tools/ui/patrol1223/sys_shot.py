import asyncio
from playwright.async_api import async_playwright
from PIL import Image
OV="""()=>{const o=[],P=document.getElementById('ph').getBoundingClientRect();document.querySelectorAll('#view .btn,#view .am,#view .nn,#view .ti,#view .pill,#view .zn,#view .nm,#view .hp span,#view .rec,#sh.on .nn,#sh.on .bx').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('.st'))return;if(r.left<P.left-.5||r.right>P.right+.5||r.bottom>P.bottom+.5||r.top<P.top)o.push('밖 '+e.textContent);if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')o.push('넘침 '+e.textContent)});
 const T=[...document.querySelectorAll('#view .ti')];T.forEach(t=>{const g=document.createRange();g.selectNodeContents(t);const a=g.getBoundingClientRect(),b=t.parentElement.querySelector('.rr').getBoundingClientRect();if(a.right>b.left)o.push('겹침 '+t.textContent)});document.querySelectorAll('#view img').forEach(i=>{if(!i.naturalWidth)o.push('그림 깨짐')});return o}"""
bad=0
def ck(n,ok,d=''):
  global bad;bad+=not ok
  if not ok:print('실패',n,d)
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    for W in (412,360):
      pg=await b.new_page(viewport={'width':W,'height':1040},device_scale_factor=1.5,is_mobile=True,has_touch=True);er=[];pg.on('pageerror',lambda e:er.append(str(e)))
      await pg.goto('file:///home/claude/pat2/index.html');await pg.wait_for_timeout(600);E=pg.evaluate;C=lambda s:pg.click(s)
      async def sh(n):
        await pg.wait_for_timeout(350);o=await E(OV);ck(n,not o,o)
        if W==412:await (await pg.query_selector('#ph')).screenshot(path=n+'.png')
      gain=lambda:E("document.querySelector('.gain')?.innerText.replace(/\\s+/g,' ')||''")
      await sh('a1');await C('[data-pick="s1.1"]');await pg.wait_for_timeout(100);await sh('a1b');await C('#sh [data-n="9"]');await C('[data-pick="s1.2"]');await C('#sh [data-n="1"]');await sh('a1c');await C('[data-a="s1go"]');await sh('a1d');ck('파견 3팀',await E("Object.keys(__D().s1.t).length")==3)
      await C('[data-z="5"]');await sh('a1e');await C('[data-a="s1take"]');ck('파견 받기',await gain()!='',await gain());await C('[data-c="8"]');await C('[data-z="13"]');await C('[data-a="s1take"]');ck('8시간 뒤 받기 에테르 9',await gain()=='+9',await gain());await C('[data-c="0"]')
      await C('[data-v="1"]');await sh('a2');await C('.cd:nth-child(1) .btn');await C('.cd:nth-child(2) .btn');await C('.cd:nth-child(4) .btn');await sh('a2b');ck('의뢰 요원 겹침 없음',await E("(()=>{const a=__D().s2.q.filter(c=>c.a&&!c.got).flatMap(c=>c.a);return new Set(a).size===a.length})()"),await E("JSON.stringify(__D().s2.q.map(c=>c.a))"));await C('[data-c="8"]');await C('.cd:nth-child(1) .btn');ck('의뢰 받기',await gain()=='+240',await gain());await sh('a2c')
      await C('[data-v="2"]');await C('[data-c="0"]');await sh('a3');await C('.plus');await C('#sh [data-n="4"]');await C('[data-c="8"]');await sh('a3b');await C('[data-a="s3all"]');ck('거점 모두 받기',len((await gain()).split('+'))==6,await gain())
      await C('[data-v="3"]');await sh('a4');await C('[data-a="s4go"]');await C('[data-c="8"]');await pg.wait_for_timeout(1500);await sh('a4b');ck('8시간 16층',await E("__D().s4.f")==16);await C('[data-c="8"]');ck('20층에서 멈춤',await E("__D().s4.f+'/'+__D().s4.go")=='20/2');await sh('a4c');await C('[data-a="s4back"]');ck('탐사 받기',(('7,600' in await gain() and '성공' in await gain()) or ('3,800' in await gain() and '발각' in await gain())),await gain())
      await C('[data-v="4"]');await C('[data-c="0"]');await pg.wait_for_timeout(1200);await sh('a5');await C('[data-c="8"]');await sh('a5b');await C('[data-a="s5take"]');ck('추적 받기, 다음 개체','+9,000' in await gain() and await E("__D().s5.k")==4);await pg.wait_for_timeout(300);await sh('a5c')
      ck('오류',not er,er);ck('가로 밀림',await E('document.documentElement.scrollWidth<=innerWidth'))
    await b.close()
  L=['a1c','a2','a3','a4','a5','a1b','a2b','a3b','a4b','a5b'];c=Image.new('RGB',(2000,1740))
  for i,n in enumerate(L):
    m=Image.open(n+'.png').convert('RGB');m.thumbnail((396,866));c.paste(m,(i%5*400,i//5*870))
  c.save('sheet.png');print('실패 수',bad)
asyncio.run(m())
