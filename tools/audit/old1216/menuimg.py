import asyncio,json,re,sys
from playwright.async_api import async_playwright
exec(open('/home/claude/work/old/fxaudit.py').read().split('HOOK=')[0].split('MAP=json.load')[0])
MAP=json.load(open('/home/claude/work/old/b64map.json'))
INIT=open('/home/claude/work/old/fxaudit.py').read().split('INIT=r"""')[1].split('""".replace')[0].replace('__MAP__',json.dumps({k:{'var':v['var'],'key':v['key']} for k,v in MAP.items()},ensure_ascii=False))
FN=[x for x in "menu agentRoster agentCodex anomalyCodex itemCodex signatureCodex artifactCodex hqHub researchMenu developmentMenu advancedResearchMenu shopMenu honorMenu honorShop missionMenu materialsMenu recordsMenu auditMenu visualMenu accountMenu personnelProfile representativeAgentMenu recruitMenu localModuleMenu modulePreviewMenu runEquipmentMenu databaseMenu helpMenu agentArtMenu sandboxMenu walletHistoryMenu centralCommandOpen blackLabOpen hideout hqMenu personnelEquip updateGateMenu recoveryScreen".split()]
COLLECT=r"""()=>{const L=new Set();const lab=window.__lab;
 document.querySelectorAll('img').forEach(i=>{const r=i.getBoundingClientRect();if(r.width>2&&r.height>2&&getComputedStyle(i).visibility!=='hidden')L.add(lab(i.currentSrc||i.src))});
 document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width<2||r.bottom<0||r.top>innerHeight)return;for(const ps of [null,'::before','::after']){const b=getComputedStyle(e,ps).backgroundImage;if(b&&b!=='none'){for(const m of b.matchAll(/url\(["']?([^"')]+)["']?\)/g))L.add(lab(m[1]))}}});
 for(const [k,v] of window.__drawn)L.add(k);return [...L].filter(Boolean)}"""
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
    await pg.add_init_script(INIT)
    await pg.route('**/agent-art/*',lambda r:r.fulfill(path='/home/claude/aiu-main/docs/test/agent-art/'+r.request.url.split('/agent-art/')[1].split('?')[0],content_type='application/json',headers={'access-control-allow-origin':'*'}))
    await pg.goto('http://localhost:8765/test/index.html');await pg.wait_for_timeout(4000)
    boot=await pg.evaluate(COLLECT);await pg.screenshot(path='/home/claude/work/old/s_boot.png')
    await pg.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('로컬 테스트'));b&&b.click()}");await pg.wait_for_timeout(1500)
    await pg.evaluate("async()=>{try{progression.owned=AGENTS.map(a=>a.id);await loadAgentArtPack()}catch(_){}}")
    out={'시작 화면':boot}
    for f in FN:
      ok=await pg.evaluate("f=>{window.__drawn=new Map();try{mode='menu'}catch(_){}try{if(typeof window[f]!=='function')return 'none';window[f]();return 'ok'}catch(e){return 'err:'+String(e).slice(0,80)}}",f)
      await pg.wait_for_timeout(1300)
      if ok!='ok':out[f]=ok;print(f,ok);continue
      L=await pg.evaluate(COLLECT);out[f]=L
      await pg.evaluate("()=>{const pn=document.getElementById('panel');let top=pn;while(top.parentElement!==document.body)top=top.parentElement;[...document.body.children].forEach(c=>{if(c!==top&&getComputedStyle(c).position==='fixed')c.style.visibility='hidden'})}")
      await pg.screenshot(path=f'/home/claude/work/old/s_{f}.png')
      await pg.evaluate("()=>[...document.body.children].forEach(c=>c.style.visibility='')")
      print(f,[x for x in L if x.startswith('내장')][:12],flush=True)
    json.dump(out,open('/home/claude/work/old/menuimg.json','w'),ensure_ascii=False,indent=0);print(errs[:4]);await b.close()
asyncio.run(main())
