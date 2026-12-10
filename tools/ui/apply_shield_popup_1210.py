"""2026-12-10
1) 보호막을 HP 막대 위에 보이게(사용자: 보호막 생긴지 어떻게 아냐). HP 채움 끝에서 이어지는 은청색 빛 채움 + HP 글 옆 +보호막 양. 선 없음.
2) 요원 변경 창에 패시브 줄 추가(사용자 지시).
여러 번 실행해도 같은 결과."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
# 1) 막대 안 보호막 칸
s=s.replace('<div id="hpbar"><div id="hpfill"></div></div>','<div id="hpbar"><div id="hpfill"></div><div id="hpShield"></div></div>')
s=re.sub(r'<style id="shield1210">.*?</style>','',s,flags=re.S)
css=('<style id="shield1210">html body #hud #hpbar{position:relative}'
 'html body #hud #hpShield{position:absolute;top:22%;bottom:22%;left:0;width:0;pointer-events:none;'
 'background:linear-gradient(180deg,rgba(236,246,255,.95) 0%,rgba(170,205,240,.85) 45%,rgba(110,150,205,.8) 100%);'
 'box-shadow:0 0 6px rgba(190,225,255,.75);filter:blur(.3px);transition:left .2s ease-out,width .2s ease-out}'
 'html body #hud #hpLabel .sh{color:#cfe6ff;margin-left:4px}'
 'html body #gameDlg .gdAg small.ps{display:block;color:#76cdbb;font-size:10px;line-height:13px;margin-top:2px;white-space:normal;overflow:visible;text-overflow:clip;word-break:keep-all}</style>')
i=s.index('id="hudNoItem1210"');i=s.index('</style>',i)+len('</style>');s=s[:i]+css+s[i:]
OLD="hudFill(document.querySelector('#hpfill'),hudSlotW(Math.max(0,p.hp/p.maxHp)));"
NEW=OLD+"/*SHIELD1210*/{const sh=document.querySelector('#hpShield');if(sh){const b=Math.max(0,p.barrier||0),r=Math.max(0,Math.min(1,p.hp/p.maxHp)),a=r<=0?3.5:3.5+r*93,w=b>0?Math.min(96.5-a,b/p.maxHp*93):0;sh.style.left=a.toFixed(2)+'%';sh.style.width=Math.max(0,w).toFixed(2)+'%';const L=document.querySelector('#hpLabel'),mx=Math.round(p.maxHp);if(L)L.innerHTML='<span>HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx+(b>0?'<span class=\"sh\">+'+Math.ceil(b)+'</span>':'')+'</span>'}}"
s=re.sub(r"/\*SHIELD1210\*/\{.*?\}\}(?=document)","",s,count=1)
if '/*SHIELD1210*/' not in s: s=s.replace(OLD,NEW,1)
OLDL="#hpLabel').textContent='HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx}"
NEWL="#hpLabel').innerHTML='<span>HP '+Math.min(mx,Math.max(0,Math.ceil(p.hp)))+' / '+mx+(p.barrier>0?'<span class=\"sh\">+'+Math.ceil(p.barrier)+'</span>':'')+'</span>'}"
s=re.sub(r"#hpLabel'\)\.innerHTML='(<span>)?HP '.*?</span>':''\)(\+'</span>')?\}",lambda m:OLDL,s,count=1)
s=s.replace(OLDL,NEWL,1)
# 2) 요원 변경 창 패시브 줄
OP="b.innerHTML='<span class=\"ph\"></span><b></b><small></small>';"
NP="b.innerHTML='<span class=\"ph\"></span><b></b><small></small><small class=\"ps\"></small>';b.querySelector('small.ps').textContent=a.passive||'';"
if NP not in s: s=s.replace(OP,NP,1)
open(P,'w',encoding='utf-8').write(s)
print('ok','SHIELD1210' in s,'hpShield' in s,'small.ps' in s,NEWL[:20] in s)
