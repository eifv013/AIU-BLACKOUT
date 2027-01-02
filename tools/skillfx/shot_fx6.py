# dense.py ids 시작 간격 장수 : 시전 순간부터 촘촘히. 통과 연출(nf/nr)도 실험실 L에 끼워 넣어 찍음
import asyncio,sys
from playwright.async_api import async_playwright as P
from PIL import Image
ids=sys.argv[1].split(',');t0,dt,n=float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);C=int(sys.argv[5]) if len(sys.argv)>5 else 8
async def one(b,id):
  g=await b.new_page(viewport={'width':396,'height':858});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
  await g.goto('http://localhost:8765/test/fx6_lab.html?id='+(id if id in('nf22','nf27','nf37','nf41','nr_I','nr_G') else 'nf22'));await g.wait_for_timeout(8000)
  r=await g.evaluate("""async id=>{const f=FUSIONS[id];window.__N=0;const up=update;let go=0;update=dt=>{if(go)up(dt)};
   const ef=extendedFusionAttack;if(!window.__fd3['gx_'+id])window.__fdSel=null;else window.__fdSel={id,fn:'gx_'+id};
   extendedFusionAttack=function(k){if(k===id)__N++;return ef.apply(this,arguments)};
   if(!window.__fd3['gx_'+id]){p.cooldowns={[id]:.4};p.fusions={[id]:3};p.awakened=id.startsWith('nr_')?{[id]:1}:{};p.fusionMods={[id]:{}};p.fusionInherited={[id]:{damage:1.2,range:1.1,cool:.9,extra:1,duration:1,pull:0,branches:[f.ta,f.tb]}};}else p.cooldowns={[id]:99};
   window.__step=n=>{for(let i=0;i<n;i++){go=1;update(1/30);go=0;draw()}};__step(140);__N=0;p.cooldowns={[id]:.01};let k=0;while(!__N&&k++<200)__step(1);return __N+' '+k}""",id);print(id,r,er[:3])
  W=264;H=396;o=Image.new('RGB',(W*C,H*((n+C-1)//C)));last=0
  for i in range(n):
    t=t0+i*dt;m=round((t-last)*30);last+=m/30;await g.evaluate(f'__step({m});0');q=f'/tmp/_{id}.png';await g.screenshot(path=q,clip={'x':0,'y':132,'width':396,'height':594});o.paste(Image.open(q).convert('RGB').resize((W,H)),(W*(i%C),H*(i//C)))
  o.save(f'/tmp/d_{id}.jpg',quality=86);await g.close()
async def m():
  async with P() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for i in ids:await one(b,i)
asyncio.run(m())
