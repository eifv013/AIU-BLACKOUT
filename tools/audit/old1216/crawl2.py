import asyncio,json,re,sys
from playwright.async_api import async_playwright
FN="accountMenu advancedResearchMenu agentArtMenu agentCodex agentRoster anomalyCodex armoryReveal artifactCodex artifactDraft auditMenu blackLabOpen centralCommandOpen databaseMenu developmentMenu helpMenu hideout honorMenu honorShop hqHub hqMenu itemCodex localModuleMenu materialsMenu missionMenu modulePreviewMenu personnelEquip personnelProfile recordsMenu recoveryScreen recruitMenu representativeAgentMenu researchMenu runEquipmentMenu sandboxMenu shopMenu showModuleDevelopmentReveal signatureCodex updateGateMenu walletHistoryMenu visualMenu menu codexMenu".split()
HOOK="""(fns)=>{window.__calls=[];for(const n of fns){try{const f=window[n];if(typeof f!=='function'||f.__w)continue;const w=function(){window.__calls.push(n);return f.apply(this,arguments)};w.__w=1;window[n]=w}catch(_){}}return fns.filter(n=>typeof window[n]==='function').length}"""
HIDE="()=>{const pn=document.getElementById('panel');let top=pn;while(top.parentElement!==document.body)top=top.parentElement;[...document.body.children].forEach(c=>{if(c!==top&&getComputedStyle(c).position==='fixed'&&c.id!=='aiuOffline')c.style.visibility='hidden'})}"
BTN="""()=>{const P=document.getElementById('panel');return [...document.querySelectorAll('#panel button,#panel [role=button],#panel .hqCard,#panel [onclick],#panel a')].filter(b=>{const r=b.getBoundingClientRect();return r.width>8&&r.height>8&&getComputedStyle(b).visibility!=='hidden'&&!b.disabled}).map((b,i)=>{b.dataset.cr=i;return [i,(b.innerText||b.getAttribute('aria-label')||b.title||b.className||'').replace(/\s+/g,' ').trim().slice(0,40)]})}"""
SKIP=re.compile('로그아웃|탈퇴|삭제|초기화|구매|결제|영입하|출격|재도전|모두 받기|받기|개발 시작|강화|장착|해제|교체|복구|제출|확인|수령|교환|등록|인증|시작')
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
    await pg.route('**/agent-art/*',lambda r:r.fulfill(path='/home/claude/aiu-main/docs/test/agent-art/'+r.request.url.split('/agent-art/')[1].split('?')[0],content_type='application/json',headers={'access-control-allow-origin':'*'}))
    await pg.goto('http://localhost:8765/test/index.html');await pg.wait_for_timeout(6500)
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    print('hooked',await pg.evaluate(HOOK,FN))
    await pg.evaluate("()=>{try{progression.owned=AGENTS.map(a=>a.id)}catch(_){}}")
    await pg.evaluate("()=>menu()");await pg.wait_for_timeout(1200)
    seen={};res=[];queue=[[]]
    async def visit(path):
      await pg.evaluate("()=>{window.__calls=[];try{mode='menu'}catch(_){}menu()}");await pg.wait_for_timeout(600)
      labs=[]
      for idx in path:
        bs=await pg.evaluate(BTN)
        if idx>=len(bs):return None
        labs.append(bs[idx][1])
        await pg.evaluate("i=>{window.__calls=[];const b=document.querySelector(`[data-cr='${i}']`);b&&b.click()}",idx);await pg.wait_for_timeout(800)
      calls=await pg.evaluate("()=>window.__calls.slice()")
      sig=await pg.evaluate("()=>{const p=document.getElementById('panel');const ov=[...document.querySelectorAll('body>div')].filter(d=>d.id!=='panel'&&getComputedStyle(d).position==='fixed'&&d.offsetHeight>300&&d.innerText.trim()).map(d=>d.id||d.className).join(',');return (p.hidden?'HIDDEN':'')+p.className+'|'+ov+'|'+p.innerText.replace(/\s+/g,' ').replace(/[0-9,]+/g,'#').slice(0,70)}")
      return calls,sig,labs
    while queue and len(res)<90:
      path=queue.pop(0)
      r=await visit(path)
      if not r:continue
      calls,sig,labs=r
      if sig in seen:continue
      seen[sig]=1;n=len(res)
      await pg.evaluate(HIDE);await pg.wait_for_timeout(120)
      await pg.screenshot(path=f'/home/claude/work/old/m{n:02d}.png')
      res.append({'n':n,'path':labs,'calls':calls,'sig':sig});print(n,' > '.join(labs),calls,sig[:70],flush=True)
      if len(path)>=3:continue
      for j,lab in (await pg.evaluate(BTN))[:40]:
        if SKIP.search(lab) and not lab.startswith('OPERATION'):continue
        if re.search('뒤로|이전 메뉴|홈|닫기|back|home|건너뛰기',lab,re.I):continue
        queue.append(path+[j])
    json.dump(res,open('/home/claude/work/old/menus.json','w'),ensure_ascii=False,indent=0)
    print('errs',errs[:5]);await b.close()
asyncio.run(main())
