import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome');bad=0
    def ck(n,ok,d=''):
      nonlocal bad;bad+=not ok;print('통과' if ok else '실패',n,d)
    for w in (360,412):
      pg=await b.new_page(viewport={'width':w,'height':900},is_mobile=True,has_touch=True,device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('file:///home/claude/att/index7.html');await pg.wait_for_timeout(500);E=pg.evaluate
      nop="!document.querySelector('#pop.on')"
      await pg.click('.gr [data-d="12"]');ck(f'{w} 오늘 날짜 누르면 바로 받고 창 없음',await E(f"__S.got.has(12)&&__S.prism===257&&{nop}"))
      await pg.click('.gr [data-d="8"]');ck(f'{w} 못 받은 날 누르면 확인 창, 아직 안 빠짐',await E("!!document.querySelector('#pop.on [data-go]')&&__S.prism===257&&!__S.got.has(8)"));await pg.click('#pop [data-a=x]');ck(f'{w} 취소하면 그대로',await E(f"__S.prism===257&&!__S.got.has(8)&&{nop}"));await pg.click('.gr [data-d="8"]');await pg.click('#pop [data-go]');ck(f'{w} 확인하면 30 빠지고 받음',await E(f"__S.got.has(8)&&__S.prism===227&&{nop}"))
      await pg.click('.gr [data-d="9"]');await pg.click('#pop [data-go]');ck(f'{w} 다음 구매는 20',await E("__S.got.has(9)&&__S.prism===207"))
      await pg.click('.gr [data-d="14"]');ck(f'{w} 아직 못 받는 날은 반응 없음, 창 없음',await E(f"!__S.got.has(14)&&{nop}"))
      await pg.click('.gr [data-d="10"]');ck(f'{w} 받은 날 다시 눌러도 그대로',await E(f"__S.prism===207&&{nop}"))
      await pg.click('[data-c="r"]');await pg.click('#view [data-a=all]');await pg.click('#pop [data-go]');ck(f'{w} 모두 보충: 확인 뒤 60',await E(f"__S.prism===197&&[5,8,9].every(x=>__S.got.has(x))&&{nop}"))
      await pg.click('[data-c="r"]');await E("__S.prism=10;__draw()");await pg.click('.gr [data-d="8"]');ck(f'{w} 프리즘 부족하면 안 사짐',await E(f"!__S.got.has(8)&&__S.prism===10&&!document.querySelector('#pop [data-go]')&&document.querySelector('#pop').textContent.includes('부족')"));ck(f'{w} 확인 창 버튼 글 안 넘침',await E("[...document.querySelectorAll('#pop .btn')].every(x=>x.scrollWidth<=x.clientWidth)"));await pg.click('#pop [data-a=x]')
      await pg.click('[data-c="r"]');await E("__S.done=4;__draw()");await pg.click('.gr [data-d="13"]');ck(f'{w} 패스 없으면 다음날 못 받음',await E("!__S.got.has(13)"))
      await E("__S.done=3;__S.pass=true;__draw()");await pg.click('.gr [data-d="13"]');ck(f'{w} 임무 3/4면 다음날 못 받음',await E("!__S.got.has(13)"))
      await pg.click('.pass [data-a=mission]');ck(f'{w} 글: 다음날 보상 받기',await E("document.querySelector('.pass').textContent.includes('다음날 보상 받기')"));await pg.click('.pass [data-d="13"]');ck(f'{w} 임무 완료 후 다음날 받기, 창 없음',await E(f"__S.got.has(13)&&{nop}"))
      t=await E("[...document.querySelectorAll('.w')].map(x=>x.innerText).join()");ck(f'{w} 오늘, 내일, 밀린 글 없음',not any(k in t for k in('오늘','내일','밀린')))
      ov=[]
      for k in range(4):
        await pg.click(f'[data-w="{k}"]');n=await E("[...document.querySelectorAll('.gr .tl')].filter(t=>t.querySelector('.nn')?.textContent&&t.querySelector('.am')?.textContent&&/^\\d+일$/.test(t.querySelector('u').textContent)).length");ov+=await E("[...document.querySelectorAll('.nn,.am,.btn')].filter(x=>{if(!x.offsetWidth)return false;const t=x.closest('.tl,.btn').getBoundingClientRect(),g=document.createRange();g.selectNodeContents(x);const r=g.getBoundingClientRect();return r.left<t.left+1||r.right>t.right-1}).map(x=>x.textContent)");ck(f'{w} {k+1}주 7칸 모두 날짜, 이름, 수량',n==7)
      for c in ('k6','k3'):
        await pg.click(f'[data-c="{c}"]');ov+=await E("[...document.querySelectorAll('.two .btn')].filter(x=>{const g=document.createRange();g.selectNodeContents(x);const r=g.getBoundingClientRect(),t=x.getBoundingClientRect();return r.left<t.left+5||r.right>t.right-5}).map(x=>x.textContent)")
      ck(f'{w} 글 넘침 없음',not ov,str(ov));ck(f'{w} 오류 없음',not er,str(er));ck(f'{w} 좌우 넘침 없음',await E("document.documentElement.scrollWidth<=innerWidth"))
      if w==360:await pg.click('[data-c="r"]');await pg.screenshot(path='p6.png',full_page=True)
    print('실패',bad);await b.close()
asyncio.run(m())
