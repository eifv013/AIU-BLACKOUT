"""도감 영상 다시 찍기(2026-12-15). 휴대폰 3배 해상도로 찍고, 스킬이 움직인 범위를 찾아 그 둘레만 잘라 1056x792(4:3), 30fps, 고화질로 굽는다.
피해 숫자·화면 흔들림 끄고, 허수아비는 10마리만. GPT가 만든 a_nr_D, a_nr_E는 건드리지 않음."""
import asyncio,json,base64,os,sys,subprocess,shutil
import numpy as np,cv2
from playwright.async_api import async_playwright
OUT='/home/claude/work/cv/out';os.makedirs(OUT,exist_ok=True)
SETUP=r"""
window.__arm=(spec)=>{
 const id=spec.id;p.weapons={};p.mods={};p.cooldowns={};p.traitsChosen={};p.evolved={};p.fusions={};p.fusionMods={};p.fusionInherited={};p.awakened={};p.locked={};
 if(spec.kind==='basic'){p.weapons[id]=spec.lv||1;p.mods[id]={};p.cooldowns[id]=0;if(spec.branch!=null){p.weapons[id]=8;p.traitsChosen[id]=spec.branch;p.evolved[id]=true}}
 else{const f=FUSIONS[id];p.fusions[id]=1;p.fusionMods[id]={};p.cooldowns[id]=0;p.fusionInherited[id]={damage:1,range:1,cool:1,extra:0,duration:0,pull:0,branches:[f.ta||0,f.tb||0]}}
 p.crit=0;p.level=40;p.next=1e12;p.hp=p.maxHp=1e9;visual.autoLevel=false;
};
const SPOTS=[[-.7,85],[.7,85],[Math.PI-.7,85],[Math.PI+.7,85],[0,125],[Math.PI,125],[Math.PI/2,105],[-Math.PI/2,115]];
window.__dummies=()=>{try{p.hp=p.maxHp;try{cameraZoom=window.__zoom||1.3}catch(_){}
 for(let i=enemies.length-1;i>=0;i--)if(!enemies[i].dummy)enemies.splice(i,1);try{if(Array.isArray(hazards))hazards.length=0}catch(_){}try{AIU_HZ.state.list.length=0;AIU_HZ.state.next=1e9}catch(_){}try{boss=null}catch(_){}
 try{if(Array.isArray(gems))gems.length=0}catch(_){}
 SPOTS.forEach(([a,r],k)=>{let e=enemies.find(q=>q.dummy===k+1);const ax=p.x+Math.cos(a)*r,ay=p.y+Math.sin(a)*r*.8;if(!e){e=addEnemy({type:'normal',angle:a,radius:r});if(!e)return;e.dummy=k+1;e.x=ax;e.y=ay}
  e.speed=0;e.specialCd=1e9;e.contactScale=0;e.maxHp=1e7;if(e.hp<5e6||e.hp<=0)e.hp=1e7;e.shield=0;e.x+=(ax-e.x)*.06;e.y+=(ay-e.y)*.06})}catch(e){console.warn(e)}};
window.__start=(agent)=>{try{loginMenu=function(){}}catch(_){};const b=document.getElementById('aiuBoot');if(b)b.remove();progression.owned=AGENTS.map(a=>a.id);progression.selectedAgent=agent;agentIndex=AGENTS.findIndex(a=>a.id===agent);menu();setup();agentIndex=AGENTS.findIndex(a=>a.id===agent);start();try{visual.quality='high';visual.numbers=false;visual.shake=false}catch(_){} };
window.__grab=()=>{const cv=document.getElementById('game');const W=cv.width,S=window.__S||(window.__S=Math.min(W,cv.height));const c=window.__gc||(window.__gc=document.createElement('canvas'));c.width=S;c.height=S;c.getContext('2d').drawImage(cv,(W-S)/2,(cv.height-S)/2,S,S,0,0,S,S);return c.toDataURL('image/jpeg',.95)};
"""
def build(name,d,fxn):
    fs=sorted(os.listdir(d));bg=cv2.imread(f'{d}/../{name}_bg.jpg',0).astype(np.int16)
    fxn=np.array(fxn[:len(fs)]);act=np.where(fxn>0)[0]
    s0=max(0,(act[0] if len(act) else 0)-2);e=(act[-1]+8) if len(act) else len(fs)
    e=min(len(fs),max(e,s0+48),s0+120)
    m=np.zeros(bg.shape,np.uint8);a=np.zeros(len(fs))
    for i in range(s0,e):
        g=cv2.imread(f'{d}/{fs[i]}',0).astype(np.int16);br=(g-bg)>45;m|=br.astype(np.uint8);a[i]=br.mean()
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    H,W=m.shape;ys,xs=np.where(m)
    cx,cy=W/2,H/2+H*.02   # 요원(화면 가운데)을 가운데에 두고, 스킬이 퍼진 만큼 넓힘
    if len(xs)>50:
        dx=np.percentile(np.abs(xs-cx),97);dy=np.percentile(np.abs(ys-cy),97)
        w=max(dx,dy*4/3)*2*1.12
    else:w=W*.6
    w=min(max(w,W*.55),W);h=w*3/4
    cx=min(max(cx,w/2),W-w/2);cy=min(max(cy,h/2),H-h/2);X0,Y0=int(cx-w/2),int(cy-h/2)
    vf=f'crop={int(w)}:{int(h)}:{X0}:{Y0},scale=1056:792:flags=lanczos'
    sd=f'{OUT}/{name}_s';shutil.rmtree(sd,ignore_errors=True);os.makedirs(sd)
    for k,i in enumerate(range(s0,e)):shutil.copy(f'{d}/{fs[i]}',f'{sd}/{k:04d}.jpg')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{sd}/%04d.jpg','-vf',vf,'-c:v','libx264','-preset','slow','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'{OUT}/{name}.mp4'],check=True)
    pk=s0+int(np.argmax(a[s0:e]))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{d}/{fs[pk]}','-vf',vf.replace('1056:792','704:528'),'-q:v','3',f'{OUT}/{name}.jpg'],check=True)
    shutil.rmtree(sd);shutil.rmtree(d)
    return (e-s0)/30,os.path.getsize(f'{OUT}/{name}.mp4')
async def clip(pg,name,agent,spec,secs=4.6):
    await pg.evaluate("a=>window.__start(a)",agent);await pg.wait_for_timeout(2500)
    await pg.evaluate("s=>{window.__virt(true);window.__arm(s);for(const k in p.cooldowns)p.cooldowns[k]=1e9}",spec)
    for i in range(30):await pg.evaluate("()=>{window.__dummies();window.__step(1000/60)}")
    await pg.evaluate("()=>{window.__S=0}");bg=await pg.evaluate("()=>window.__grab()");open(f'{OUT}/{name}_bg.jpg','wb').write(base64.b64decode(bg.split(',')[1]))
    await pg.evaluate("s=>{window.__arm(s);window.__fxn=[]}",spec)
    d=f'{OUT}/{name}_f';shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    for i in range(int(secs*30)):
        data=await pg.evaluate("()=>{window.__dummies();window.__step(1000/60);window.__dummies();window.__step(1000/60);if(window.__once)p.cooldowns[window.__sid]=1e9;window.__fxn.push((typeof fx!=='undefined'?fx.length:0)+(typeof particles!=='undefined'?particles.length:0)+(typeof SK!=='undefined'&&SK.list?SK.list.length:0));return window.__grab()}")
        open(f'{d}/{i:04d}.jpg','wb').write(base64.b64decode(data.split(',')[1]))
        if i==3:await pg.evaluate("s=>{window.__sid=s.id;window.__once=1}",spec)
    fxn=await pg.evaluate("()=>{window.__once=0;window.__virt(false);return window.__fxn}")
    r=build(name,d,fxn);os.remove(f'{OUT}/{name}_bg.jpg');print(name,r,flush=True)
async def main(jobs):
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=3,is_mobile=True,has_touch=True)
        pg.on('pageerror',lambda e:print('ERR',str(e)[:200],flush=True))
        await pg.add_init_script(path='/home/claude/aiu-main/tools/codex_video/harness.js')
        await pg.goto('http://localhost:8765/test/index.html',wait_until='load',timeout=120000);await pg.wait_for_timeout(6000)
        await pg.evaluate(SETUP)
        specs=await pg.evaluate("""names=>names.map(n=>{const ag=w=>(AGENTS.find(a=>a.weapon===w)||AGENTS[0]).id;
          if(n.startsWith('b_')){const id=n.slice(2);return [n,ag(id),{kind:'basic',id}]}
          if(n.startsWith('e_')){const m=n.match(/^e_(.+)_(\\d)$/);return [n,ag(m[1]),{kind:'basic',id:m[1],branch:+m[2]}]}
          if(n.startsWith('f_')){const id=n.slice(2);return [n,ag(FUSIONS[id].a),{kind:'fusion',id}]}return null}).filter(Boolean)""",jobs)
        for j in specs:
            if os.path.exists(f'{OUT}/{j[0]}.mp4'):continue
            try:await clip(pg,*j)
            except Exception as ex:print('FAIL',j[0],ex,flush=True)
        await b.close()
asyncio.run(main(json.loads(sys.argv[1])))
