import asyncio,json,base64,os,sys,subprocess,shutil
from playwright.async_api import async_playwright
OUT='/home/claude/work/clips'
SF='/home/claude/work/stats.json'
import os as _o
STATS=json.load(open(SF)) if _o.path.exists(SF) else {}
SETUP=r"""
window.__arm=(spec)=>{
 const id=spec.id;p.weapons={};p.mods={};p.cooldowns={};p.traitsChosen={};p.evolved={};p.fusions={};p.fusionMods={};p.fusionInherited={};p.awakened={};p.locked={};
 if(spec.kind==='basic'){p.weapons[id]=spec.lv||1;p.mods[id]={};p.cooldowns[id]=0;if(spec.branch!=null){p.weapons[id]=8;p.traitsChosen[id]=spec.branch;p.evolved[id]=true}}
 else{const f=FUSIONS[id];const T=TRIPLE_FUSIONS[id];p.fusions[id]=T?(spec.awake?3:1):1;p.fusionMods[id]={};p.cooldowns[id]=0;p.fusionInherited[id]={damage:1,range:1,cool:1,extra:0,duration:0,pull:0,branches:[f.ta||0,f.tb||0]};if(spec.awake){p.awakened[id]=1}}
 p.crit=0;p.level=40;p.next=1e12;p.hp=p.maxHp=1e9;visual.autoLevel=false;
};
const SPOTS=[...Array(4)].map((_,i)=>[Math.PI/4+i*Math.PI/2,95]).concat([...Array(8)].map((_,i)=>[i/8*Math.PI*2,150]).concat([...Array(4)].map((_,i)=>[-Math.PI/2+(i-1.5)*.45,270])));
window.__dummies=()=>{try{p.hp=p.maxHp;
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].dummy)enemies.splice(i,1);try{if(Array.isArray(hazards))hazards.length=0}catch(_){}try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{boss=null}catch(_){}
 try{if(Array.isArray(gems))gems.length=0}catch(_){}
 SPOTS.forEach(([a,r],k)=>{let e=enemies.find(q=>q.dummy===k+1);const ax=p.x+Math.cos(a)*r,ay=p.y+Math.sin(a)*r*.8;if(!e){e=addEnemy({type:k%4===3?'tank':'normal',angle:a,radius:r});if(!e)return;e.dummy=k+1;e.x=ax;e.y=ay}
  e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<5e6||e.hp<=0)e.hp=1e7;e.shield=0;e.x+=(ax-e.x)*.06;e.y+=(ay-e.y)*.06})}catch(e){console.warn(e)}};
window.__start=(agent)=>{try{loginMenu=function(){}}catch(_){};const b=document.getElementById('aiuBoot');if(b)b.remove();progression.owned=AGENTS.map(a=>a.id);progression.selectedAgent=agent;agentIndex=AGENTS.findIndex(a=>a.id===agent);menu();setup();agentIndex=AGENTS.findIndex(a=>a.id===agent);start();try{visual.quality='high'}catch(_){} };
window.__dmg={};window.__rec=false;window.__casts=0;window.__pcd=0;
if(!window.__dw){window.__dw=1;const _d=damage;damage=function(e,n){if(window.__rec&&e&&e.dummy){window.__dmg[e.dummy]=(window.__dmg[e.dummy]||0)+(+n||0);window.__hit=Math.max(window.__hit||0,+n||0)}return _d.apply(this,arguments)}}
window.__track=(id)=>{const c=p.cooldowns[id]||0;if(c>window.__pcd+.3)window.__casts++;window.__pcd=c};
window.__grab=(w,h)=>{const cv=document.getElementById('game');const c=window.__gc||(window.__gc=document.createElement('canvas'));c.width=w;c.height=h;const x=c.getContext('2d');const ch=cv.height,cw=cv.width;const sw=cw,sh=cw*h/w;x.drawImage(cv,0,(ch-sh)/2,sw,sh,0,0,w,h);return c.toDataURL('image/jpeg',.88)};
"""
async def clip(pg,name,agent,spec,secs=5.0,fps=30,W=480,H=360):
    await pg.evaluate("a=>window.__start(a)",agent)
    await pg.wait_for_timeout(1500)
    await pg.evaluate("s=>{window.__sid=s.id;window.__virt(true)}",spec)
    await pg.evaluate("s=>{window.__arm(s);for(const k in p.cooldowns)p.cooldowns[k]=1e9}",spec)
    # warmup (no cast)
    for i in range(20):
        await pg.evaluate("()=>{window.__dummies();window.__step(1000/60)}")
    ref=await pg.evaluate("([w,h])=>window.__grab(w,h)",[W,H])
    await pg.evaluate("s=>{window.__arm(s);window.__dmg={};window.__hit=0;window.__casts=0;window.__pcd=0;window.__rec=true}",spec)
    d=f'{OUT}/{name}_f';shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    n=int(secs*fps)
    for i in range(n):
        data=await pg.evaluate("([w,h])=>{window.__dummies();window.__step(1000/60);window.__dummies();window.__step(1000/60);window.__track(window.__sid);return window.__grab(w,h)}",[W,H])
        open(f'{d}/{i:04d}.jpg','wb').write(base64.b64decode(data.split(',')[1]))
    st=await pg.evaluate("s=>{window.__rec=false;const v=Object.values(window.__dmg);const fu=s.kind!=='basic';return {hit:window.__hit,cd:skillCooldown(s.id,fu),max:v.length?Math.max(...v):0,casts:window.__casts,atk:p.damage}}",spec)
    STATS[name]=st;json.dump(STATS,open(SF,'w'),ensure_ascii=False)
    await pg.evaluate("()=>window.__virt(false)")
    subprocess.run(['python3','/home/claude/work/trim.py',name],check=True)
    print(name,st,flush=True)
async def main(jobs):
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
        await pg.add_init_script(path='/home/claude/work/harness.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000)
        await pg.wait_for_timeout(5000)
        await pg.evaluate(SETUP)
        for j in jobs:
            if j[0] in STATS and os.path.exists(f'{OUT}/{j[0]}.mp4'):continue
            try:await clip(pg,*j)
            except Exception as ex:print('FAIL',j[0],ex,flush=True)
        await b.close()
JOBS=json.load(open(sys.argv[1])) if sys.argv[1].endswith('.json') else json.loads(sys.argv[1])
asyncio.run(main(JOBS))
