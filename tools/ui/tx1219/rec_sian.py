import base64,json
R='/home/claude/aiu-blackout/docs/test/ui/res/'
def u(n):return 'data:image/webp;base64,'+base64.b64encode(open(R+n,'rb').read()).decode()
M=u('merit.webp')
F=json.load(open('tr/faces.json'))
AG=['나이트폴','베스퍼','블레이즈','롱샷','램파트','헤일로']
ach=[('수사대 창설자','보유 요원',1,10,10),('첫 번째 격리','작전 성공',1,1,5),('잔영 사냥꾼','누적 처치',742,1000,5),('근원체 추적자','보스 처치',12,50,10),('격리구역의 수호자','일반 이상 클리어 구역',5,5,10),('Ω 추적자','Ω 클리어 구역',0,5,20),('어둠 속의 생존자','무한 격리 생존 분',8,30,20),('완전 숙련 요원','숙련 Lv.50 요원',0,1,20),('융합의 발견자','서로 다른 융합 발견',1,1,10),('변칙 수집가','서로 다른 유물 발견',7,20,20)]
ON="background:linear-gradient(180deg,#8250cc,#55299a);color:#fff";OFF="background:#1c1529;color:#b3a6c9"
css='''*{box-sizing:border-box}body{margin:0;background:#07050b;color:#eee;font-family:system-ui,-apple-system,sans-serif;padding:14px}
h1{font-size:19px;margin:6px 0 4px}h2{font-size:16px;margin:22px 0 10px;color:#cdbbe8}
.row{display:flex;gap:16px;overflow-x:auto;padding-bottom:10px}.ph{flex:none;width:360px;height:740px;border-radius:26px;background:#0d0914;overflow:hidden;position:relative;box-shadow:0 0 0 2px #241a36}
.cap{font-weight:900;font-size:15px;margin:0 0 8px;color:#fff}.cap i{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#55299a;margin-right:6px}
.hd{height:74px;background:radial-gradient(120% 140% at 50% -20%,#3b2160,#120c1c 70%);display:flex;flex-direction:column;align-items:center;justify-content:center}
.hd small{font-size:9px;letter-spacing:3px;color:#a796c2}.hd b{font-size:19px}
.tb{display:flex;gap:6px;padding:10px 12px 6px}.tb span{flex:1;height:38px;border-radius:11px;background:#1c1529;color:#b3a6c9;font-weight:800;font-size:14px;display:grid;place-items:center}.tb span.on{background:linear-gradient(180deg,#8250cc,#55299a);color:#fff}
.bd{padding:6px 12px;height:620px;overflow:hidden}
.sum{display:flex;gap:8px;margin-bottom:10px}.sum div{flex:1;border-radius:12px;background:#1b1428;padding:10px;text-align:center}.sum b{display:block;font-size:20px}.sum small{color:#9b8fb0;font-size:11px}
.ic{width:20px;height:20px;object-fit:contain;vertical-align:-5px}
.btn{height:34px;padding:0 14px;border-radius:10px;background:linear-gradient(180deg,#8250cc,#55299a);color:#fff;font-weight:900;font-size:13px;display:inline-grid;place-items:center;border:0}
.btn.off{background:#241a38;color:#7d7192}
.bar{height:6px;border-radius:3px;background:#2a2140;overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#8a58d6,#c49cff)}
.chips{display:flex;gap:6px;margin-bottom:10px}.chips span{flex:1;height:32px;border-radius:16px;display:grid;place-items:center;font-size:12px;font-weight:800}
.bang{position:absolute;top:8px;right:8px;width:16px;height:16px;border-radius:50%;background:#ff4d5e;color:#fff;font:900 11px system-ui;display:grid;place-items:center}
'''
cats=['전체','작전','육성','발견','특수']
chips='<div class="chips">'+''.join(f'<span style="{ON if i==0 else OFF}">{c}</span>' for i,c in enumerate(cats))+'</div>'
def ph(body,on):
    t=''.join(f'<span class="{"on" if x==on else ""}">{x}</span>' for x in ['업적','기록','명예 상점'])
    return f'<div class="ph"><div class="hd"><small>AIU / ARCHIVE</small><b>기록실</b></div><div class="tb">{t}</div><div class="bd">{body}</div></div>'
def rowA(a):
    n,d,c,m,r=a;done=c>=m
    return f'<div style="display:flex;align-items:center;gap:10px;background:#1b1428;border-radius:12px;padding:10px;margin-bottom:7px"><div style="flex:1;min-width:0"><b style="font-size:14px">{n}</b><div style="display:flex;justify-content:space-between;font-size:11px;color:#a99cbf;margin:4px 0 5px"><span>{d}</span><span style="color:#fff;font-weight:800">{c:,} / {m:,}</span></div><div class="bar"><i style="width:{min(100,c*100//m)}%"></i></div></div><div style="text-align:center;width:62px"><div style="font-size:12px;font-weight:900;color:#f3d796"><img class="ic" src="{M}"> {r}</div><span class="btn {"" if done else "off"}" style="margin-top:4px;height:28px;padding:0 10px">{"받기" if done else "진행"}</span></div></div>'
rail=''.join(f'<div style="height:46px;border-radius:11px;display:grid;place-items:center;font-weight:800;font-size:13px;margin-bottom:5px;{ON if i==0 else "background:#17111f;color:#a99cbf"}">{c}</div>' for i,c in enumerate(cats))
bodyA=f'<div class="sum"><div><b>3 / 38</b><small>달성</small></div><div><b><img class="ic" src="{M}"> 25</b><small>받을 명예</small></div></div><div style="display:flex;gap:8px"><div style="width:62px;flex:none">{rail}</div><div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><span style="font-size:12px;color:#a99cbf">대표 칭호 <b style="color:#fff">칭호 없음</b></span><span class="btn">모두 받기</span></div>{"".join(rowA(a) for a in sorted(ach,key=lambda a:-(a[2]>=a[3]))[:7])}</div></div>'
def medal(a):
    n,d,c,m,r=a;pc=c/m;st=3 if pc>=1 else 2 if pc>=.66 else 1 if pc>=.33 else 0
    cols=['#5a4d6b','#c9a27a','#d8d8e6','#f3d796']
    bang='<span class="bang">!</span>' if pc>=1 else ''
    return f'<div style="background:radial-gradient(90% 70% at 50% 0%,#2e1f48,#17111f 70%);border-radius:14px;padding:12px 8px;text-align:center;position:relative"><div style="width:52px;height:52px;margin:0 auto 6px;border-radius:50%;background:radial-gradient(circle at 40% 35%,{cols[st]},#2a1f3a 75%);box-shadow:0 0 18px {cols[st]}55;display:grid;place-items:center;font-weight:900;font-size:18px;color:#120c1c">{["","I","II","III"][st]}</div><b style="font-size:13px;display:block">{n}</b><small style="color:#a99cbf;font-size:11px">{c:,} / {m:,}</small><div class="bar" style="margin-top:6px"><i style="width:{min(100,int(pc*100))}%"></i></div>{bang}</div>'
bodyB=f'<div style="border-radius:14px;padding:12px;background:linear-gradient(90deg,#3b2160,#1b1428);display:flex;align-items:center;gap:10px;margin-bottom:10px"><img src="{F[0]}" style="width:44px;height:44px;border-radius:50%;object-fit:cover"><div style="flex:1"><small style="color:#cdbbe8;font-size:11px">대표 칭호</small><b style="display:block">칭호 없음</b></div><span class="btn">변경</span></div>{chips}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">{"".join(medal(a) for a in ach[:6])}</div>'
ready=[a for a in ach if a[2]>=a[3]];prog=[a for a in ach if a[2]<a[3]]
def big(a):
    n,d,c,m,r=a;return f'<div style="display:flex;align-items:center;gap:10px;border-radius:14px;padding:12px;background:linear-gradient(90deg,#4a2a7a,#241a38);margin-bottom:8px"><div style="flex:1"><b>{n}</b><div style="font-size:11px;color:#cdbbe8">{d} {c:,} / {m:,}</div></div><b style="color:#f3d796;font-size:14px"><img class="ic" src="{M}"> {r}</b><span class="btn">받기</span></div>'
def thin(a):
    n,d,c,m,r=a;return f'<div style="display:grid;grid-template-columns:1fr auto;gap:4px 10px;padding:9px 4px"><b style="font-size:13px">{n}</b><span style="font-size:12px;color:#fff;font-weight:800">{c:,} / {m:,}</span><div class="bar" style="grid-column:1/-1;height:4px"><i style="width:{min(100,c*100//m)}%"></i></div></div>'
bodyC=f'{chips}<div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0 8px"><b style="font-size:14px">받을 수 있음 {len(ready)}</b><span class="btn">모두 받기</span></div>{"".join(big(a) for a in ready)}<b style="font-size:14px;display:block;margin:12px 0 4px">진행 중 {len(prog)}</b>{"".join(thin(a) for a in prog[:8])}'
runs=[('SECTOR 07','위험',True,'09:00','2,689',3),('SECTOR 07','일반',True,'09:00','2,410',3),('SECTOR 06','위험',False,'06:41','1,804',2),('SECTOR 06','일반',True,'09:00','2,377',3),('SECTOR 05','Ω급',False,'04:12','1,122',1)]
def runrow(r,i):
    s,d,w,t,k,bo=r;return f'<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:#1b1428;margin-bottom:6px"><img src="{F[i%6]}" style="width:38px;height:38px;border-radius:10px;object-fit:cover"><div style="flex:1"><b style="font-size:13px">{s} <span style="color:{"#7ee2a2" if w else "#ff8a7a"}">{"성공" if w else "실패"}</span></b><div style="font-size:11px;color:#a99cbf">{d}</div></div><div style="text-align:right;font-size:12px;font-weight:800">{t}<div style="color:#a99cbf;font-weight:600">처치 {k}</div></div></div>'
bodyRA='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">'+''.join(f'<div style="border-radius:14px;background:radial-gradient(90% 90% at 0% 0%,#2e1f48,#17111f);padding:12px"><small style="color:#a99cbf;font-size:11px">{a}</small><b style="display:block;font-size:22px">{b}</b></div>' for a,b in [('누적 작전','48'),('누적 처치','98,412'),('근원체','121'),('최장 생존','20:00')])+'</div><b style="font-size:14px">구역 최고 기록</b><div style="margin:8px 0 12px;border-radius:12px;background:#1b1428;padding:4px 10px">'+''.join(f'<div style="display:flex;justify-content:space-between;padding:7px 0;font-size:13px"><span>SECTOR {s:02d}</span><span style="color:#f3d796">{"★"*st}{"☆"*(3-st)}</span><span style="font-weight:800">{tt}</span></div>' for s,st,tt in [(7,3,'09:00'),(6,2,'09:00'),(5,3,'09:00')])+'</div><b style="font-size:14px">최근 작전</b><div style="margin-top:8px">'+''.join(runrow(r,i) for i,r in enumerate(runs[:3]))+'</div>'
bodyRB='<div style="display:flex;gap:8px;margin-bottom:12px">'+''.join(f'<div style="flex:none;text-align:center;width:50px"><img src="{F[i]}" style="width:50px;height:50px;border-radius:14px;object-fit:cover;{"box-shadow:0 0 0 2px #b58cff" if i==0 else "opacity:.55"}"><small style="font-size:10px;color:#cdbbe8">{AG[i]}</small></div>' for i in range(6))+f'</div><div style="border-radius:16px;overflow:hidden;background:#1b1428;margin-bottom:12px"><div style="display:flex;gap:12px;padding:12px;background:linear-gradient(90deg,#3b2160,#1b1428)"><img src="{F[0]}" style="width:64px;height:64px;border-radius:14px;object-fit:cover"><div><b style="font-size:18px">나이트폴</b><div style="font-size:12px;color:#cdbbe8;margin-top:4px">출격 31 / 성공 26</div></div></div><div style="display:grid;grid-template-columns:1fr 1fr 1fr;text-align:center;padding:10px 0">'+''.join(f'<div><b style="font-size:17px">{b}</b><div style="font-size:11px;color:#a99cbf">{a}</div></div>' for a,b in [('성공률','84%'),('최다 처치','3,102'),('최장 생존','20:00')])+'</div></div><b style="font-size:14px">나이트폴 최근 작전</b><div style="margin-top:8px">'+''.join(runrow(r,0) for r in runs[:4])+'</div>'
def tl(r,i,day):
    s,d,w,t,k,bo=r;c="#7ee2a2" if w else "#ff8a7a"
    return (f'<div style="font-size:11px;color:#a99cbf;margin:10px 0 6px 22px">{day}</div>' if day else '')+f'<div style="display:flex;gap:10px"><div style="width:12px;display:flex;flex-direction:column;align-items:center"><span style="width:12px;height:12px;border-radius:50%;background:{c};box-shadow:0 0 10px {c}88;margin-top:14px"></span><span style="flex:1;width:2px;background:#2a2140"></span></div><div style="flex:1;border-radius:12px;background:#1b1428;padding:10px;margin-bottom:8px;display:flex;gap:10px;align-items:center"><img src="{F[i%6]}" style="width:40px;height:40px;border-radius:10px;object-fit:cover"><div style="flex:1"><b style="font-size:13px">{s} {d}</b><div style="font-size:11px;color:#a99cbf">{t} / 처치 {k} / 근원체 {bo}</div></div><b style="color:{c};font-size:13px">{"성공" if w else "실패"}</b></div></div>'
bodyRC='<div class="sum"><div><b>48</b><small>누적 작전</small></div><div><b>81%</b><small>성공률</small></div><div><b>20:00</b><small>최장 생존</small></div></div>'+''.join(tl(r,i,['오늘','','','어제',''][i]) for i,r in enumerate(runs))
h=f'<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>기록실, 업적 개편 시안</title><style>{css}</style></head><body><h1>기록실, 업적 개편 시안</h1><p style="margin:0;color:#9b8fb0;font-size:13px"><a href="https://eifv013.github.io/AIU-BLACKOUT/test/tx_sian.html" style="color:#c49cff">전환, 팝업, 탭 시안 (게임에서 직접 눌러 보기) →</a></p>'
h+='<h2>업적</h2><div class="row">'
for k,t,b in [('A','왼쪽 분류 + 받기 버튼',bodyA),('B','메달 카드 2열',bodyB),('C','받을 것 먼저 + 진행 중 한 줄',bodyC)]:h+=f'<div><div class="cap"><i>{k}</i>{t}</div>{ph(b,"업적")}</div>'
h+='</div><h2>기록</h2><div class="row">'
for k,t,b in [('A','큰 숫자 + 구역 최고 기록',bodyRA),('B','요원별 기록',bodyRB),('C','날짜별 타임라인',bodyRC)]:h+=f'<div><div class="cap"><i>{k}</i>{t}</div>{ph(b,"기록")}</div>'
h+='</div></body></html>'
assert '·' not in h
open('tx/records.html','w').write(h);print(len(h))
