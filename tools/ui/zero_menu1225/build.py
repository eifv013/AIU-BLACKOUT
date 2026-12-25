import pathlib,re,shutil
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');H=pathlib.Path(__file__).parent;D=H.parent
s=(R/'index.html').read_text();i=s.index('<!--ZERO24 BEGIN-->');j=s.index('<!--ZERO24 END-->');s=s[:i]+s[j+17:]
i=s.index('/*ONLINE_ONLY BEGIN*/');j=s.index('/*ONLINE_ONLY END*/');s=s[:i]+s[j:]
s=s.replace('<title>','<title>본부 시안 / ',1)
BOOT=re.search(r'BOOT="""(.*?)"""',pathlib.Path('/home/claude/aiu-blackout/tools/qa/zero_check.py').read_text(),re.S).group(1)
for a,b in(('r3/hud','hud/z'),('r4/hud','hud/z'),('r5/hud','hud/z'),('m1/hud','hud/z')):shutil.copytree(D/a,R/b,dirs_exist_ok=True)
g=(D/'r5/hv.css').read_text();g=g[g.index('/* 콘텐츠 진입 1 격리문 */'):g.index('/* 2 화면 붕괴 */')];bar=(D/'r5/hv.css').read_text();bar=bar[bar.index('/* 시안 고르는 줄'):]
bar=bar[:bar.index('html{overflow:hidden}')]
s+='\n<style>'+g+(H/'m.css').read_text()+bar+'''html{overflow:hidden}body.hvOn{position:absolute!important;left:0!important;right:0!important;top:44px!important;height:calc(100dvh - 44px)!important;min-height:0!important;transform:translateZ(0);overflow:hidden!important;margin:0!important}</style>
<script type="text/plain" id="mSrc">'''+(D/'r5/zfx.js').read_text()+(H/'m.js').read_text()+'''</script>
<script>(()=>{const h0=()=>document.documentElement.clientHeight;Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>h0()-44});
const t=setInterval(()=>{if(typeof menu!=='function'||typeof AGENTS==='undefined'||!document.querySelector('#panel'))return;clearInterval(t);document.documentElement.style.setProperty('--dvh','1');document.body.classList.add('hvOn');const b=document.createElement('div');b.id='hvBar';b.innerHTML=[1,2,3,4].map(n=>`<span data-v="${n}" class="${n===1?'on':''}">${n}</span>`).join('');document.documentElement.append(b);
b.onclick=e=>{const q=e.target.closest('span');if(!q)return;b.querySelectorAll('span').forEach(x=>x.classList.toggle('on',x===q));mvSet(+q.dataset.v)};
setTimeout(()=>{('''+BOOT+''')(6);progression.prisms=1280;profile.credits=48200;(0,eval)(document.getElementById('mSrc').textContent.replace(/const ZFX=/,'var ZFX=').replace(/const zEnter=/,'var zEnter='));menu()},900)},120)})()</script>'''
(R/'menu_lab.html').write_text(s);print(len(s))
