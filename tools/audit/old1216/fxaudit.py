"""스킬마다 옛날 기본 연출(softFx: 번지는 빛 덩이, 선/광선 띠)과 옛날 내장 그림이 그려지는지 기록"""
import asyncio,json,sys,re
from playwright.async_api import async_playwright
SETUP=re.search(r'SETUP=r"""(.*?)"""',open('/home/claude/aiu-main/tools/balance/dps1216.py').read(),re.S).group(1)
MAP=json.load(open('/home/claude/work/old/b64map.json'))
INIT=r"""
(()=>{const M=__MAP__;const lab=src=>{if(!src)return '';if(src.startsWith('data:')){const k=src.slice(src.indexOf(',')+1,src.indexOf(',')+81);const v=M[k];return v?('내장:'+(v.var||'?')+(v.key?'.'+v.key:'')):'내장:?'}const u=src.split('?')[0];const i=u.indexOf('/test/');return '파일:'+(i>=0?u.slice(i+6):u.slice(-40)).replace(/\/[^/]*$/,m=>m.length>30?'/…':m)};
 window.__drawn=new Map();const rec=l=>{if(l)window.__drawn.set(l,(window.__drawn.get(l)||0)+1)};
 const D=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(im){try{let L=null;if(im instanceof HTMLImageElement)L=[lab(im.currentSrc||im.src)];else if(im&&im.__lbl)L=[...im.__lbl];const dst=this.canvas;if(L){if(dst&&dst.isConnected&&dst.id!=='__x')L.forEach(rec);else if(dst){(dst.__lbl||(dst.__lbl=new Set()));L.forEach(l=>dst.__lbl.add(l))}}}catch(_){}return D.apply(this,arguments)};
 const P=CanvasRenderingContext2D.prototype.createPattern;CanvasRenderingContext2D.prototype.createPattern=function(im){const pt=P.apply(this,arguments);try{let L=im instanceof HTMLImageElement?[lab(im.src)]:im&&im.__lbl?[...im.__lbl]:[];if(pt)pt.__lbl=L}catch(_){}return pt};
 window.__lab=lab;})();
""".replace('__MAP__',json.dumps({k:{'var':v['var'],'key':v['key']} for k,v in MAP.items()},ensure_ascii=False))
HOOK=r"""()=>{window.__soft={};const s0=window.softFx;if(typeof s0==='function'&&!s0.__w){const w=function(f,a){const k=f&&f.kind||'?';window.__soft[k]=(window.__soft[k]||0)+1;return s0.apply(this,arguments)};w.__w=1;window.softFx=w}return typeof window.softFx==='function'&&!!window.softFx.__w}"""
RUN=r"""(s)=>{window.__balType='normal';try{operationMode='endless'}catch(_){}for(const k in p.cooldowns)p.cooldowns[k]=1e9;for(let i=0;i<60;i++){if(mode!=='play'){try{mode='play'}catch(_){}}__step(1000/60)}
 try{fx.length=0;particles.length=0;if(typeof SK!=='undefined'&&SK.list)SK.list.length=0}catch(_){}try{time=20;p.extract=null;p.down=null}catch(_){}
 __balArm(s);enemies.length=0;const S=__balSpots(8);__balDum(S);window.__drawn=new Map();window.__soft={};
 for(let i=0;i<200;i++){if(mode!=='play'){try{mode='play'}catch(_){}}if(i%3===0)__balDum(S);__step(1000/60)}
 return [Object.fromEntries(window.__drawn),Object.assign({},window.__soft)]}"""
async def main():
    K=int(sys.argv[1]);N=int(sys.argv[2])
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:160],flush=True))
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js');await pg.add_init_script(INIT)
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(6000)
        await pg.evaluate(SETUP);await pg.evaluate("()=>window.__balStart('frost')");await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{window.__virt(true);try{visual.quality='high';visual.numbers=false}catch(_){}}")
        print('hook',await pg.evaluate(HOOK),flush=True)
        # 바탕(스킬 없음): 맵, 적, 요원만
        base=await pg.evaluate(RUN.replace('__balArm(s);','p.weapons={};p.fusions={};p.awakened={};p.cooldowns={};'),None)
        specs=await pg.evaluate("""()=>{const o=[];for(const id of Object.keys(SKILL_TRAITS)){o.push(['기본',id,WEAPONS[id].name,'Lv1',{kind:'basic',id,lv:1}]);for(let b=0;b<3;b++){const bn=(SKILL_TRAITS[id][b]||[])[0]||('갈래'+(b+1));o.push(['진화',id,WEAPONS[id].name,bn,{kind:'basic',id,lv:8,branch:b,evo:true}])}}
          for(const [id,f] of Object.entries(FUSIONS)){if(f.origin127)o.push(['각성',id,f.name,FUSIONS[f.origin127].name,{kind:'awake',id,alv:1,alone:true}]);else o.push(['융합',id,f.name,'',{kind:'fusion',id,lv:5}])}return o}""")
        res=[['바탕','','','',base]]
        for i,sp in enumerate(specs):
            if i%N!=K:continue
            try:r=await pg.evaluate(RUN,sp[4])
            except Exception as ex:r=[{},{}];print('FAIL',sp[1],str(ex)[:120],flush=True)
            res.append(sp[:4]+[r]);print(i,sp[0],sp[1],sp[3],{k:v for k,v in r[1].items()},[k for k in r[0] if k not in base[0]][:8],flush=True)
            json.dump(res,open(f'/home/claude/work/old/fx_{K}.json','w'),ensure_ascii=False)
        await b.close()
asyncio.run(main())
