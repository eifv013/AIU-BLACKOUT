"""화면 검수(보고 전에 반드시 실행). 사용: python3 tools/qa/ui_check.py [폭 높이] [--shots 폴더]
아래 메뉴 5개와 그 안의 탭을 전부 돌면서 다음을 검사한다. 하나라도 걸리면 실패로 끝난다.
 1 좌우 넘침  2 깨진 그림  3 잘린 느낌표·점(부모 칸에 가려짐)  4 글이 …으로 잘림
 5 금지 글('선택됨', 가운뎃점)  6 아래 메뉴에 느낌표가 있는데 화면 안에는 표시가 없음
 7 버튼 글이 바탕과 구분이 안 됨(명암비 3 미만)  8 너무 작은 버튼(높이 30 미만)
 9 보급 칸 모양이 서로 다름(그림 칸 크기, 칸 높이)
 13 재화 아이콘이 자기 칸보다 큼(떠 있는 창 포함)
앱과 같은 조건: ui/ 폴더 요청을 막고(그림은 index.html 안에 있어야 함) 휴대폰 크기로 본다."""
import asyncio,sys,os,json
from playwright.async_api import async_playwright
A=[a for a in sys.argv[1:] if not a.startswith('--')];W,H=(int(A[0]),int(A[1])) if len(A)>1 else (396,858)
SH=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
URL=os.environ.get('AIU_URL','http://localhost:8765/test/index.html')
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';progression.credits=16924;progression.cores=97;progression.prisms=135;menu()}"
CHECK=r"""()=>{const out=[];const P=document.getElementById('panel');const vis=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;for(let p=e;p&&p!==document.documentElement;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false}return true};
const tx=e=>(e.textContent||'').trim().replace(/\s+/g,' ').slice(0,18);
document.querySelectorAll('#panel .a17Bang,#panel .u18Bang,#panel .m2Bang,#panel .m16Dot').forEach(d=>{if(!vis(d))return;const r=d.getBoundingClientRect();const host=d.parentElement;host.querySelectorAll('b,span:not(.resourceIcon)').forEach(t=>{if(t===d||t.contains(d)||!vis(t)||!t.textContent.trim())return;const rg=document.createRange();rg.selectNodeContents(t);const q=rg.getBoundingClientRect();if(r.left<q.right+3&&r.right>q.left-3&&r.top<q.bottom&&r.bottom>q.top)out.push('3 느낌표가 글자에 붙거나 가림 "'+tx(host)+'"')})});
P.querySelectorAll('*').forEach(e=>{if(e.children.length||!vis(e))return;if(!/^(최대|최대 강화|MAX)$/.test(e.textContent.trim()))return;const row=e.closest('.a17Row,.r16Row,.r16Card');if(!row)return;const nm=row.querySelector('.a17Tx b,:scope>b');if(e.closest('button'))out.push('10 최대가 버튼으로 칸을 차지함 "'+tx(nm||row)+'"');else if(nm&&!nm.contains(e))out.push('10 최대가 이름 옆이 아님 "'+tx(nm)+'"')});
const rgb=c=>{const m=c.match(/[\d.]+/g);return m?m.map(Number):null};P.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(!(s.position==='sticky')||!vis(e)||!e.textContent.trim()||e.getBoundingClientRect().width<innerWidth*.6)return;let ok=false;for(let a=e;a&&a!==P;a=a.parentElement){const t=getComputedStyle(a);if(a!==e&&t.position!=='sticky')break;const c=rgb(t.backgroundColor);if((c&&(c.length<4||c[3]>.85))||/gradient|url/.test(t.backgroundImage)){ok=true;break}}if(!ok)out.push('12 위에 붙는 칸 바탕이 투명해 아래 글이 비침 "'+tx(e)+'"')});
if(document.documentElement.scrollWidth>innerWidth+1)out.push('1 좌우 넘침 '+document.documentElement.scrollWidth);
{let k=0;P.querySelectorAll('*').forEach(e=>{if(k>3||!vis(e))return;const r=e.getBoundingClientRect();if(r.right<=innerWidth+2&&r.left>=-2)return;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth)return;if(s.position==='fixed')break}let hid=false;for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const q=p.getBoundingClientRect();if(getComputedStyle(p).overflowX!=='visible'&&q.right<=innerWidth+2&&q.left>=-2){hid=true;break}}out.push('1 화면 밖으로 나감'+(hid?'(잘려서 안 보임)':'')+' "'+tx(e)+'"');k++})}
document.querySelectorAll('img').forEach(i=>{if(vis(i)&&i.complete&&!i.naturalWidth)out.push('2 깨진 그림 '+(i.getAttribute('src')||'').slice(0,40))});
document.querySelectorAll('.resourceIcon img,.resourceIcon svg').forEach(i=>{if(!vis(i))return;const r=i.getBoundingClientRect(),q=i.closest('.resourceIcon').getBoundingClientRect();if(r.width>q.width*1.12+1||r.height>q.height*1.12+1)out.push('13 아이콘이 칸보다 큼 '+Math.round(r.width)+'x'+Math.round(r.height)+' / 칸 '+Math.round(q.width)+'x'+Math.round(q.height)+' "'+tx(i.closest('.resourceIcon').parentElement)+'"')});
document.querySelectorAll('.rewardDot,.m2Bang,.u18Bang,.svRail button>i,.fr,.tag,.lim').forEach(d=>{if(!vis(d))return;const r=d.getBoundingClientRect();for(let p=d.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.overflow==='visible'&&s.overflowX==='visible'&&s.overflowY==='visible')continue;const q=p.getBoundingClientRect();if(/auto|scroll/.test(s.overflowY)&&p.scrollHeight>p.clientHeight+4)d.__vs=1;const sc=!!d.__vs;if(r.left<q.left-1||r.right>q.right+1||(!sc&&(r.top<q.top-1||r.bottom>q.bottom+1))){out.push('3 잘린 표시 "'+tx(d.parentElement)+'" ('+d.className+') 가린 칸 '+p.className.slice(0,30)+' '+[Math.round(r.left),Math.round(r.right),Math.round(r.top),Math.round(r.bottom)]+' / '+[Math.round(q.left),Math.round(q.right),Math.round(q.top),Math.round(q.bottom)]+' '+s.overflowY);break}}});
P.querySelectorAll('b,span,small,strong,button,h2,h3,em').forEach(e=>{if(!vis(e))return;const s=getComputedStyle(e);if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;if((s.overflow!=='visible'||s.textOverflow==='ellipsis')&&e.scrollWidth>e.clientWidth+1&&s.whiteSpace==='nowrap')out.push('4 글 잘림 "'+tx(e)+'"')});
const T=P.innerText||'';[...P.querySelectorAll('*')].forEach(e=>{if(e.children.length||!vis(e))return;const t=e.textContent;if(/선택됨/.test(t))out.push('5 금지 글 선택됨');if(/ · /.test(t))out.push('5 금지 글 가운뎃점 "'+tx(e)+'"')});
const act=document.querySelector('nav button.active');if(act&&act.querySelector('.rewardDot')){const inner=[...P.querySelectorAll('.rewardDot,.m2Bang,.u18Bang,.svRail button>i,.fr')].filter(d=>!d.closest('nav.hqDock,nav.rosterDock')&&vis(d));if(!inner.length)out.push('6 아래 메뉴 "'+tx(act)+'"에 느낌표가 있는데 화면 안에는 표시가 없음')}
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const bgOf=e=>{for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);const g=s.backgroundImage.match(/rgba?\([^)]+\)/g);if(g&&s.backgroundImage.includes('gradient')){const c=rgb(g[0]);if(!c[3]&&c.length>3)continue;return c}const c=rgb(s.backgroundColor);if(c&&(c.length<4||c[3]>.5))return c}return [13,9,20]};
P.querySelectorAll('button').forEach(b=>{if(!vis(b)||b.closest('nav'))return;const t=tx(b);if(!t)return;const r=b.getBoundingClientRect();if(r.height<30&&r.width>20)out.push('8 작은 버튼 "'+t+'" '+Math.round(r.height));const s=getComputedStyle(b);if(b.querySelector('img')&&!b.querySelector('b,span'))return;const fg=rgb(s.color),bg=bgOf(b);if(!fg||!bg)return;const a=lum(fg),c=lum(bg);const cr=(Math.max(a,c)+.05)/(Math.min(a,c)+.05);if(cr<3)out.push('7 흐린 버튼 "'+t+'" 명암비 '+cr.toFixed(1)+(b.disabled?' (누를 수 없음)':''))});
const tiles=[...P.querySelectorAll('.svGrid .svT:not(.wide)')].filter(vis);if(tiles.length>1){const ic=new Set(tiles.map(t=>{const i=t.querySelector('.ic');const r=i?i.getBoundingClientRect():{width:0,height:0};return Math.round(r.width)+'x'+Math.round(r.height)}));if(ic.size>1)out.push('9 보급 칸 그림 크기가 다름 '+[...ic].join(' / '));const hs=new Set(tiles.map(t=>Math.round(t.getBoundingClientRect().height)));if(hs.size>1)out.push('9 보급 칸 높이가 다름 '+[...hs].join(' / '));const st=new Set(tiles.map(t=>[...t.children].map(c=>c.tagName+(c.className?'.'+String(c.className).split(' ')[0]:'')).filter(x=>!/tag|lim/.test(x)).join('>')));if(st.size>1)out.push('9 보급 칸 구성이 다름 '+[...st].join(' / '))}
return [...new Set(out)]}"""
WATCH="""()=>{if(window.__fw)window.__fw.disconnect();window.__flog=[];window.__ffr=0;if(!window.__frl){window.__frl=1;(function f(){window.__ffr++;requestAnimationFrame(f)})()}const f0=window.__ffr;const MK=/rewardDot|u18Bang|m2Bang|a17Bang|m16Dot/;
const born=new WeakMap();window.__fw=new MutationObserver(ms=>{const fr=window.__ffr-f0;for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.nodeType===1&&!MK.test(String(n.className)))born.set(n,fr)});}for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.nodeType===1&&MK.test(String(n.className))&&!n.closest('#ad17Pop,#m2Sheet')&&!(function(){for(let a=n.parentElement;a;a=a.parentElement){if(born.has(a)&&born.get(a)===fr)return true}return false})())__flog.push([fr,(n.parentElement&&(n.parentElement.querySelector('b')||n.parentElement).textContent||'').trim().slice(0,10)])});}});window.__fw.observe(document.body,{childList:true,subtree:true});0}"""
FLASH="()=>{const o=[...new Set(__flog.filter(x=>x[0]>=1).map(x=>'11 느낌표가 늦게 붙어 깜빡임 \"'+x[1]+'\"'))];return o}"
async def main():
  fails={}
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path=os.environ.get('AIU_CHROME','/usr/bin/google-chrome'))
    pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True)
    await pg.route('**/test/ui/**',lambda r:r.abort())
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:160]));pg.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
    await pg.goto(URL,wait_until='load',timeout=120000);await pg.wait_for_timeout(4500);await pg.evaluate(BOOT);await pg.wait_for_timeout(700)
    n=0
    async def chk(name):
      nonlocal n;await pg.wait_for_timeout(700);r=await pg.evaluate(CHECK);n+=1
      if SH:os.makedirs(SH,exist_ok=True);await pg.screenshot(path=f'{SH}/{n:02d}_{W}.png')
      if r:fails[f'{n:02d} {name}']=r
    navs=await pg.evaluate("()=>[...document.querySelectorAll('nav.hqDock button,nav.rosterDock button')].map(b=>(b.querySelector('b')||b).textContent.trim())")
    for nv in navs:
      go=f"()=>{{const b=[...document.querySelectorAll('nav.hqDock button,nav.rosterDock button')].find(b=>(b.querySelector('b')||b).textContent.trim()==={json.dumps(nv)});b&&b.click();0}}"
      await pg.evaluate(WATCH);await pg.evaluate(go);await chk(nv)
      fl=await pg.evaluate(FLASH)
      if fl:fails[f'아래 메뉴 {nv} 누름 (깜빡임)']=fl
      for sel in ('.m16Tabs button','.svRail button','.m2Pg2 button','.rosterActions button','.rosterQuick button','.rosterRoleFilters button','.hqCards button','.hqTools button','.choicegrid button.selected~button'):
        k=await pg.evaluate(f"()=>document.querySelectorAll('#panel {sel}').length")
        for i in range(k):
          await pg.evaluate("()=>{document.querySelectorAll('#ad17Pop,#m2Sheet,#gameDlg,#cvSheet,#m16Road').forEach(x=>x.remove());try{menu()}catch(_){};0}");await pg.wait_for_timeout(250);await pg.evaluate(go);await pg.wait_for_timeout(350)
          await pg.evaluate(WATCH)
          t=await pg.evaluate(f"()=>{{const b=document.querySelectorAll('#panel {sel}')[{i}];if(!b)return null;const t=b.textContent.trim().slice(0,10);b.click();return t}}")
          if t is not None:
            await chk(nv+' > '+t)
            fl=await pg.evaluate(FLASH)
            if fl:fails[f'{nv} > {t} (깜빡임)']=fl
      if nv=='모듈':
        await pg.evaluate(go);await pg.wait_for_timeout(500)
        ok=await pg.evaluate("()=>{const c=document.querySelector('#panel .m2Inv button,#panel .m2C5');if(!c)return 0;c.click();return 1}")
        if ok:
          await chk('모듈 > 모듈 정보 창');await pg.evaluate("()=>{document.getElementById('m2Sheet')?.remove();0}")
    # 요원 특성: 장착 0, 3, 5칸과 갈래 탭 3개, 칸이 다 찼을 때 장착 누르기
    for eq in ([],[0,6,11],[0,1,6,11,14]):
      for br in (0,1,2):
        await pg.evaluate("(eq)=>{const a=restoreAgent();const ns=personnelNodes(a);progression.personnelTrees=progression.personnelTrees||{};progression.personnelTrees[a.id]={unlocked:ns.map(n=>n.id),equipped:eq.map(i=>ns[i].id)};0}",eq)
        await pg.evaluate("(br)=>{personnelMenu(restoreAgent(),br,()=>menu());0}",br);await chk(f'요원 특성 장착 {len(eq)}칸 갈래 {br}')
        bad=await pg.evaluate("""(n)=>{const o=[];const sl=[...document.querySelectorAll('.a17Sl')];if(sl.length!==5)o.push('장착 칸 수 '+sl.length);const hs=new Set(sl.map(x=>Math.round(x.getBoundingClientRect().height)));if(hs.size>1)o.push('장착 칸 높이가 다름 '+[...hs]);if(document.querySelectorAll('.a17Sl.on').length!==n)o.push('장착 표시 수가 다름');sl.filter(x=>x.classList.contains('on')).forEach(x=>{const i=x.querySelector('img');if(!i||!i.naturalWidth)o.push('장착 칸 그림 없음 '+x.textContent)});const tb=[...document.querySelectorAll('.a17Br button')];const ws=new Set(tb.map(x=>Math.round(x.getBoundingClientRect().width)));if(ws.size>1)o.push('갈래 탭 너비가 다름');if(tb.some(x=>getComputedStyle(x).borderRadius==='0px'))o.push('갈래 탭 모양이 공통 규칙과 다름');document.querySelectorAll('.a17Row.own button').forEach(x=>{if(x.disabled)o.push('장착 버튼이 눌리지 않음 '+x.closest('.a17Row').querySelector('b').textContent)});document.querySelectorAll('.m16Agent .a17Top').forEach(t=>{const x=t.querySelector('.a17Tx');if(!x)return;const q=x.getBoundingClientRect();[...t.children].forEach(c=>{if(c===x||c.classList.contains('a17Ic'))return;if(c.getBoundingClientRect().top>q.bottom-4)o.push('줄 버튼이 아래로 떨어짐 '+x.textContent.slice(0,8))})});return o}""",len(eq))
        if bad:fails[f'요원 특성 장착 {len(eq)}칸 갈래 {br} (칸 검사)']=bad
    # 기록실: 업적, 기록, 기록 상세 창
    for js,nm in (("()=>{menu();honorMenu(menu);0}",'기록실 업적'),("()=>{menu();recordsMenu();0}",'기록실 기록')):
      await pg.evaluate(js);await chk(nm)
    # 2026-12-23: 기록이 비어 있어 상세 창을 한 번도 안 열던 것 수정. 실제로 작전을 끝내(성공, 실패, 부품 획득) 결과 화면과 기록 상세 창을 검사
    for win,nm in (('true','성공'),('false','실패')):
      await pg.evaluate("()=>{setup();start();0}");await pg.wait_for_timeout(2500)
      await pg.evaluate("()=>{p.items=p.items||{};kills=win?1750:185;0}".replace('win?1750:185','1750' if win=='true' else '185'))
      await pg.evaluate("()=>{runBosses=3;p.rewardCores=6;end(%s);window.__crate19={n:4,per:27,run:null,parts:108};0}"%win);await pg.wait_for_timeout(2500)
      await pg.evaluate("()=>{window.__aiuCrate19.paint(true);0}");await pg.wait_for_timeout(500);await chk('작전 결과 '+nm)
      if not await pg.evaluate("()=>!!document.querySelector('#panel .rsK .pt19 img')"):fails['작전 결과 '+nm+' (준비)']=['부품 칸이 없어 검사 못 함']
      await pg.evaluate("()=>{menu();recordsMenu();0}");await pg.wait_for_timeout(700)
      if not await pg.evaluate("()=>{const b=document.querySelector('.r19It');if(!b)return 0;b.click();return 1}"):fails['기록 상세 '+nm+' (준비)']=['기록이 없어 창을 못 엶']
      await chk('기록 상세 창 '+nm);await pg.evaluate("()=>{document.getElementById('r19Det')?.remove();0}")
    if await pg.evaluate("()=>{const b=document.querySelector('.r19It');if(!b)return 0;b.click();return 1}"):
      await chk('기록 상세 창');await pg.evaluate("()=>{document.getElementById('r19Det')?.remove();0}")
    # 연구개발: 최대까지 한 연구가 있을 때
    await pg.evaluate("()=>{const r=RESEARCH[0];const st=r[8]==='profile'?profile:progression;st[r[1]]=r[4];document.querySelectorAll('#ad17Pop,#m2Sheet').forEach(x=>x.remove());menu();[...document.querySelectorAll('nav button')].find(b=>/연구개발/.test(b.textContent)).click();0}")
    await chk('연구개발 최대 연구 있음')
    await pg.evaluate("()=>{const r=RESEARCH[0];const st=r[8]==='profile'?profile:progression;st[r[1]]=0;0}")
    # 요원 무기 개조: 장착된 개조, 최대 개조
    await pg.evaluate("()=>{const a=restoreAgent();const os=armoryOptions(a);progression.armory={[a.id]:{levels:{[os[0].id]:2,[os[1].id]:5},selected:os[0].id}};armoryMenu(a,()=>menu());0}")
    await chk('요원 무기 개조 장착 상태')
    for sc in (0,400):
      await pg.evaluate(f"()=>{{document.querySelector('.m16Scroll').scrollTop={sc};0}}");await pg.wait_for_timeout(200)
      bad=await pg.evaluate("""()=>{const o=[];document.querySelectorAll('.m16Agent .a17Top').forEach(t=>{const x=t.querySelector('.a17Tx');if(!x)return;const q=x.getBoundingClientRect();[...t.children].forEach(c=>{if(c===x)return;const r=c.getBoundingClientRect();if(r.top>q.bottom-4)o.push('줄 버튼이 아래로 떨어짐 "'+x.textContent.slice(0,8)+'" '+c.textContent.trim())})});return [...new Set(o)]}""")
      if bad:fails['요원 무기 개조 (줄 검사)']=bad
    await b.close()
  if errs:fails['스크립트 오류']=list(set(errs))
  print(f'검수 {W}x{H}: 화면 {n}개, 문제 화면 {len(fails)}개')
  for k,v in fails.items():
    print(' ['+k+']')
    for x in v[:12]:print('   -',x)
  sys.exit(1 if fails else 0)
asyncio.run(main())
