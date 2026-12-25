"""4번 시안 검사: 모든 화면 사진, 넘침, 겹침, 깨진 그림, 수치. shot.py 폭 높이 [포트]"""
import asyncio,sys,re,pathlib
from playwright.async_api import async_playwright as P
W,H=int(sys.argv[1]),int(sys.argv[2]);PORT=sys.argv[3] if len(sys.argv)>3 else '8790/eco2';bad=0;OV=re.search(r'OV="""(.*?)"""',(pathlib.Path(__file__).parent.parent/'shot.py').read_text(),re.S).group(1).replace("e.classList.contains('fg')||","e.closest('.al')&&e.tagName!=='SPAN'||e.closest('.lab')||e.closest('.cdx')||").replace(":'#bd b,#bd small,#bd span,#bd h3'",":'#bd b,#bd small,#bd span:not(.star),#bd h3'")
async def m():
  global bad
  async with P() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>=400 and er.append(r.url));g.on('console',lambda c:c.type=='error' and er.append(c.text))
    await g.goto(f'http://localhost:{PORT}/index.html');await g.wait_for_timeout(1300);E=g.evaluate;w=g.wait_for_timeout
    async def s(k,chk=1):
      global bad
      await w(250 if chk else 0);d=await E(OV) if chk else 0;await g.screenshot(path=f'/tmp/e/{k}.png')
      if d:bad+=1;print(k,d)
    def ck(t,ok,d=''):
      global bad
      if not ok:bad+=1
      print('통과' if ok else '실패',t,d)
    dk=lambda i:g.click(f'#dk nav>button:nth-of-type({i})')
    await s('m0')
    for i in range(8):
      await g.click(f'[data-m="{i}"]');await w(120);d=await E(OV);
      if d:bad+=1;print('모듈',i,d)
    await s('m7');await g.click('[data-op="0,0"]');await s('p_lock');ck('초월 부족이면 각성 못 함',await E("document.querySelector('.ov .go').disabled"));await g.click('.ov .x')
    await g.click('[data-m="0"]');await g.click('[data-op="2,1"]');await s('p3');y=await E('S.y');await g.click('.ov .x')
    await E("document.querySelector('[data-op=\"2,1\"]').click();awake(2,1,false);0")
    for k,t in(('f1',900),('f2',900),('f3',650),('f4',250)):await w(t);await s(k,0)
    await w(1700);ck('실패하면 재료만 소모',await E("S.y")==y-12 and await E("S.mods[0].ab.length")==2);await g.click('[data-a=fill]')
    await E("document.querySelector('[data-op=\"2,1\"]').click();awake(2,1,true);0")
    for k,t in(('a1',1000),('a2',900),('a3',900),('a4',200)):await w(t);await s(k,0)
    await w(2400);ck('성공하면 3단계',await E("JSON.stringify(S.mods[0].ab)")=='[0,1,1]');await s('m3');await g.click('[data-op="2,0"]');await s('p_sw');ck('변경은 100%',await E("document.querySelector('.cn div:nth-child(2) b').textContent")=='100%');await g.click('.ov .x');await g.click('[data-op="2,1"]');await s('p_on');await g.click('.ov .x')
    await g.click('[data-a=syn]');await s('syn');x=await E('[S.x,S.y]');await g.click('.ov .go');await w(1500);await s('syn2');z=await E('[S.x,S.y]');ck('합성 30개로 1개(대성공 2개)',z[0]==x[0]-30 and z[1]-x[1] in(1,2),[x,z]);await g.click('.ov .go')
    await dk(4);await s('r0');x=await E('S.x');c=await E('rcost()');await g.click('[data-a=draw]');await w(2300);await s('r1');ck('카드 앞면이 보임',await E("[...document.querySelectorAll('.cdx')].every(e=>getComputedStyle(e).transform.startsWith('matrix3d(-1')&&getComputedStyle(e).filter==='none')"));ck('연구 비용',await E('S.x')==x-c);await g.click('[data-a=re]');await w(1900);await s('r2');v=await E('S.lv.reduce((a,b)=>a+b)');await g.click('.cdx:nth-child(2)');await w(560);await s('r3',0);await w(1300);await s('r4');ck('연구 한 단계',await E('S.lv.reduce((a,b)=>a+b)')==v+1);await g.click('[data-r="0"]');await s('rp');await g.click('.ov .x')
    await dk(3);await s('z0');await g.click('[data-z="2"]');await w(800);await dk(5);await s('s0');await g.click('[data-b="1"]');await w(800);await g.click('[data-b="3"]');await w(800);await s('s1');await dk(3);await s('z1');ck('월간권이면 하강 4, 격전 2',await E("[...document.querySelectorAll('.cnt')].map(e=>e.textContent).join()")=='4 / 4,5 / 5,2 / 3,3 / 3')
    await g.click('[data-n="1"]');await dk(1);await s('n1');ck('화살표 글자 없음',not await E("/[→←]/.test(document.body.innerText)"));print('오류',er,'문제',bad);await b.close()
asyncio.run(m())
