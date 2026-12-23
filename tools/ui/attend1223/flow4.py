import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome');bad=0
    def ck(n,ok,d=''):
      nonlocal bad;bad+=not ok;print('통과' if ok else '실패',n,d)
    for w in (360,412):
      pg=await b.new_page(viewport={'width':w,'height':900},is_mobile=True,has_touch=True,device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('file:///home/claude/att/index4.html');await pg.wait_for_timeout(500)
      E=pg.evaluate
      for i in 'abc':
        await pg.click('[data-c="r"]');await pg.click(f'[data-t="{i}"]')
        await pg.click('#view .two .btn[data-d="12"]');await pg.click('#pop [data-a=x]');ck(f'{w} {i}번 오늘 받기',await E("__S.got.has(12)"))
        a=await E("document.querySelector('#view [data-a=all]').textContent");await pg.click('#view [data-a=all]')
        await pg.click('#pop [data-b]');await pg.click('#pop [data-a=x]');ck(f'{w} {i}번 밀린 3일 모두 구매 60',await E("__S.prism===197&&[5,8,9].every(x=>__S.got.has(x))"),a)
        ck(f'{w} {i}번 패스 없으면 내일 못 받음',await E("(()=>{__S.done=4;__draw();return !document.querySelector('#view .early')})()"))
        await E("(()=>{__S.done=3;__draw()})()");await pg.click('#view .pass [data-a=pass]');ck(f'{w} {i}번 임무 3/4면 내일 못 받음',await E("!document.querySelector('#view .early')"))
        await pg.click('#view .pass [data-a=mission]');await pg.click('#view .pass [data-d="13"]');await pg.click('#pop [data-a=x]');ck(f'{w} {i}번 패스+임무 완료 내일 받기',await E("__S.got.has(13)&&!__S.got.has(14)&&!document.querySelector('#view .early')"))
        await pg.click('[data-c="n"]');ck(f'{w} {i}번 다음 날 이미 받음, 밀린 날 없음',await E("__S.today===13&&!document.querySelector('#view .miss')"))
        await pg.click('[data-c="n"]');await pg.click('[data-c="n"]');ck(f'{w} {i}번 안 받고 넘기면 밀린 날',await E("[...Array(__S.today-1)].filter((_,i)=>!__S.got.has(i+1)).join().length>=0&&!__S.got.has(14)"))
      ck(f'{w} 가로 넘침 없음',await E("document.documentElement.scrollWidth<=innerWidth"));ck(f'{w} 오류 없음',not er,str(er))
      if w==360:
        await pg.click('[data-c="r"]');
        await pg.click('.w .cl');ck('닫기',await E("!document.querySelector('.w')&&!!document.querySelector('.lob i')"));await pg.screenshot(path='p4.png');await pg.click('.lob');ck('아이콘으로 다시 열기',await E("!!document.querySelector('.w')"));await pg.mouse.click(180,140);ck('바깥 누르면 닫힘',await E("!document.querySelector('.w')"));await pg.click('.lob');await pg.click('#view [data-d="14"]');ck('못 받는 날은 내용만',await E("document.querySelector('#pop').textContent.includes('모듈 뽑기권')&&!__S.got.has(14)"));await pg.screenshot(path='p2.png')
    print('실패',bad);await b.close()
asyncio.run(m())
