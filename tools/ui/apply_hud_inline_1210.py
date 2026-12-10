"""2026-12-10 휴대폰에서 HUD 막대 그림이 안 보이던 문제: 그림 파일을 index.html 안에 직접 넣고(data URL),
채움 그림 크기를 컨테이너 단위(cqw) 대신 JS가 막대 폭(--bw)을 넣어 맞춤. 여러 번 실행해도 같은 결과. 다른 apply_hud_*_1210.py 뒤에 실행."""
import re,sys,base64,os
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
D=os.path.dirname(P)
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if a in s: s=s.replace(a,b,1)
if 'function hudFill(' not in s:
    s=s.replace('function hudSlot(r,a,b){','function hudFill(el,w){if(!el)return;el.style.width=w;const pw=el.parentElement&&el.parentElement.getBoundingClientRect().width;if(pw)el.style.setProperty(\'--bw\',pw+\'px\')}function hudSlot(r,a,b){',1)
rep("if(el)el.style.width=hudSlotW(xpVisualRatio)","if(el)hudFill(el,hudSlotW(xpVisualRatio))")
rep("if(fill)fill.style.width=hudSlotW(1)","if(fill)hudFill(fill,hudSlotW(1))")
rep("c.querySelector('.bar i').style.width=hudSlot(m.prog/m.need,20,90)","hudFill(c.querySelector('.bar i'),hudSlot(m.prog/m.need,20,90))")
rep("el.querySelector('.opgFill').style.width=hudSlot(o.g,4,96)","hudFill(el.querySelector('.opgFill'),hudSlot(o.g,4,96))")
s=re.sub(r"document\.querySelector\('#hpfill'\)\.style\.width=(hudSlotW\(Math\.max\(0,p\.hp/p\.maxHp\)\))","hudFill(document.querySelector('#hpfill'),\\1)",s,count=1)
s=re.sub(r"background:url\((hud/[a-z0-9_]+\.webp)\) 0 0/100cqw 100% no-repeat!important",
         r"background-image:url(\1)!important;background-repeat:no-repeat!important;background-position:0 0!important;background-size:var(--bw,100cqw) 100%!important;background-color:transparent!important",s)
# 그림 파일을 data URL로
cache={}
def du(name):
    if name not in cache:
        cache[name]='data:image/webp;base64,'+base64.b64encode(open(os.path.join(D,'hud',name),'rb').read()).decode()
    return cache[name]
s=re.sub(r"url\(hud/([a-z0-9_]+\.webp)\)",lambda m:'url('+du(m.group(1))+')',s)
s=re.sub(r"\.src='hud/([a-z0-9_]+\.webp)'",lambda m:".src='"+du(m.group(1))+"'",s)
open(P,'w',encoding='utf-8').write(s)
print('ok hudFill',s.count('hudFill('),'남은 hud/ 경로',len(re.findall(r"hud/[a-z0-9_]+\.webp",s)),'cqw',s.count('100cqw'))
