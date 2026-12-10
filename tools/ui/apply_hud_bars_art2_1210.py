"""2026-12-10 오염 정화 막대, 돌발 임무 진행도, 레이드 진행 띠를 HP/EXP와 다른 그림(ChatGPT)으로 교체. 여러 번 실행해도 같은 결과.
 정화: 긁힌 건메탈 레일, 빈 곳은 검보라 오염, 찬 곳은 잿빛 은색(근원체 지점 홈 2개는 그림에 포함)
 돌발 임무: 군용 장비 케이스의 칸 표시창, 찬 칸은 탁한 호박색
 레이드: 철조망 감은 가는 쇠 띠, 찬 부분은 진홍 녹"""
import re,sys
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    if a in s: s=s.replace(a,b,1)
if 'function hudSlot(' not in s:
    s=s.replace('function hudSlotW(r){','function hudSlot(r,a,b){r=Math.max(0,Math.min(1,r||0));return r<=0?\'0%\':(a+r*(b-a)).toFixed(2)+\'%\'}function hudSlotW(r){',1)
rep("el.querySelector('.opgFill').style.width=Math.min(100,o.g*100)+'%'","el.querySelector('.opgFill').style.width=hudSlot(o.g,4,96)")
rep("c.querySelector('.bar i').style.width=Math.min(100,m.prog/m.need*100)+'%'","c.querySelector('.bar i').style.width=hudSlot(m.prog/m.need,20,90)")
OLD="/* 2026-12-10: 진행바 — 둥근 바탕 띠 위에 둥근 채움 막대"
if OLD in s and 'hudRaidArt(' not in s:
    s=s.replace(OLD,"if(!hudRaidArt(x+9,y+14,w-18,a&&!cleanup?Math.min(1,remaining/(warning?5:Math.max(1,a.endsAt-a.beginAt))):-1))"+OLD,1)
    s=s.replace('function drawRaidScreen(){',"/* 2026-12-10 레이드 진행 띠 그림(철조망 쇠 띠). 그림이 아직 안 읽혔으면 예전 막대로 그림 */const HUD_RAID_ART=(()=>{const t=new Image(),f=new Image();t.src='hud/raid_track.webp';f.src='hud/raid_full.webp';return {t,f}})();function hudRaidArt(bx,by,bw,fr){const A=HUD_RAID_ART;if(!A.t.complete||!A.t.naturalWidth||!A.f.complete||!A.f.naturalWidth)return false;const bh=bw*A.t.naturalHeight/A.t.naturalWidth;ctx.drawImage(A.t,bx,by,bw,bh);if(fr>0){const cw=bw*(.11+Math.min(1,fr)*.78);ctx.save();ctx.beginPath();ctx.rect(bx,by-2,cw,bh+4);ctx.clip();ctx.drawImage(A.f,bx,by,bw,bh);ctx.restore()}return true}function drawRaidScreen(){",1)
CSS=('<style id="barArt1210b">/* 2026-12-10 정화 막대, 돌발 임무 진행도는 HP/EXP와 다른 그림. 그림 docs/test/hud/opg_*.webp, mis_*.webp */'
 'html body #hud #clock .opgBar{container-type:inline-size;width:min(200px,52vw)!important;height:auto!important;aspect-ratio:20/1;border:0!important;border-radius:0!important;box-shadow:none!important;background:url(hud/opg_track.webp) 0 0/100% 100% no-repeat!important;overflow:visible!important}'
 'html body #hud #clock .opgFill{border-radius:0!important;box-shadow:none!important;background:url(hud/opg_full.webp) 0 0/100cqw 100% no-repeat!important}'
 'html body #hud #clock .opgMark{display:none!important}'
 'html body #opgCard .bar{container-type:inline-size;width:220px;max-width:100%;height:auto!important;aspect-ratio:480/83;margin:6px auto 0!important;border-radius:0!important;background:url(hud/mis_track.webp) 0 0/100% 100% no-repeat!important;overflow:visible!important}'
 'html body #opgCard .bar i{background:url(hud/mis_full.webp) 0 0/100cqw 100% no-repeat!important}</style>')
s=re.sub(r'<style id="barArt1210b">.*?</style>','',s,flags=re.S)
i=s.index('id="barArt1210"');i=s.index('</style>',i)+len('</style>');s=s[:i]+CSS+s[i:]
open(P,'w',encoding='utf-8').write(s)
print('ok',s.count('hudSlot('),'hudRaidArt(' in s,'barArt1210b' in s)
