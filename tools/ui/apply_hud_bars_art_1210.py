"""2026-12-10 HUD 경험치/HP 막대를 ChatGPT 그림(시안 3, 가죽 띠 + 양 끝 징, 걸쇠 뺀 것)으로 교체. 여러 번 실행해도 같은 결과."""
import re,sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if a in s: s=s.replace(a,b,1)
# 막대 그림은 양 끝 장식 안쪽 홈(전체 폭의 3.5%~96.5%)에서만 차오르게
rep("el.style.width=(xpVisualRatio*100)+'%'","el.style.width=hudSlotW(xpVisualRatio)")
rep("fill.style.width='100%';p.xp-=p.next","fill.style.width=hudSlotW(1);p.xp-=p.next")
rep("document.querySelector('#hpfill').style.width=Math.max(0,100*p.hp/p.maxHp)+'%'","document.querySelector('#hpfill').style.width=hudSlotW(Math.max(0,p.hp/p.maxHp))")
if 'function hudSlotW(' not in s:
    s=s.replace('function updateXpVisual(now){','/* 2026-12-10 HUD 막대 그림: 양 끝 장식 안쪽 홈만 차오름 */function hudSlotW(r){r=Math.max(0,Math.min(1,r||0));return r<=0?\'0%\':(3.5+r*93).toFixed(2)+\'%\'}function updateXpVisual(now){',1)
CSS=('<style id="barArt1210">/* 2026-12-10 사용자 선택: 시안 3(가죽 띠, 양 끝 징, 월계수 걸쇠 뺌). 그림 docs/test/hud/bar_*.webp */'
 'html body #hud #xp,html body #hud #hpbar{container-type:inline-size;height:15px!important;border-radius:0!important;border:0!important;box-shadow:none!important;background:url(hud/bar_track.webp) 0 0/100% 100% no-repeat!important;overflow:visible!important}'
 'html body #hud #fill,html body #hud #hpfill{height:100%!important;border-radius:0!important;box-shadow:none!important;transition:width .25s ease-out}'
 'html body #hud #fill{background:url(hud/bar_exp.webp) 0 0/100cqw 100% no-repeat!important}'
 'html body #hud #hpfill{background:url(hud/bar_hp.webp) 0 0/100cqw 100% no-repeat!important}'
 'html body #hud #xpLabel,html body #hud #hpLabel{color:#f2eef4!important;text-shadow:0 1px 1px #000,0 0 3px #000,0 0 3px #000!important}</style>')
s=re.sub(r'<style id="barArt1210">.*?</style>','',s,flags=re.S)
i=s.index('id="barNatural1210"');i=s.index('</style>',i)+len('</style>');s=s[:i]+CSS+s[i:]
open(P,'w',encoding='utf-8').write(s)
print('ok', s.count('hudSlotW('), 'barArt1210' in s)
