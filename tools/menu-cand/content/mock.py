import asyncio,json,sys
from playwright.async_api import async_playwright
from PIL import Image
JS=r"""
(which)=>{
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ic={med:I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>'),ammo:I('<path d="M9 21h6V11c0-3-1.5-6-3-8-1.500 2-3 5-3 8zM9 16h6"/>'),mag:I('<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>'),box:I('<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>'),skull:I('<circle cx="12" cy="10" r="7"/><path d="M9 21v-4M15 21v-4M9 10h.01M15 10h.01"/>'),clock:I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),star:I('<path d="M12 3l2.700 5.600 6.100.800-4.400 4.300 1.100 6.100L12 17l-5.500 2.800 1.100-6.100L3.200 9.400l6.100-.800z"/>'),flask:I('<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/>'),shield:I('<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),build:I('<path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6"/>'),blade:I('<path d="M5 19L19 5M15 5h4v4M5 15l4 4"/>'),trait:I('<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5M12 12l6 5"/>'),layers:I('<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>'),lock:I('<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 018 0v3"/>'),check:I('<path d="M5 12l5 5 9-10"/>')};
const C=window.__cur;const cr=`<span style="color:#e5c17d;display:contents">${C[0]}</span>`;
const wal=`<div class="mxWal"><div><span class="mxIc" style="color:#e5c17d">${C[0]}</span><div><small>크레딧</small><b style="color:#e5c17d">1,240</b></div></div><div><span class="mxIc" style="color:#8bcddd">${C[1]}</span><div><small>에테르</small><b style="color:#8bcddd">36</b></div></div><div><span class="mxIc" style="color:#c6a0ef">${C[2]}</span><div><small>프리즘</small><b style="color:#c6a0ef">30</b></div></div></div>`;
const head=(t,en,sm,bg)=>{const h=document.querySelector('.rosterHead');h.querySelector('h2').innerHTML=`${t} <small>${en}</small>`;const c=h.querySelector('.rosterCount');c.querySelector('small').textContent=sm;c.querySelector('b').textContent=bg};
const dock=i=>{const d=[...[...document.querySelectorAll('#panel nav')].pop().querySelectorAll('button')];const cur=d[1];const cls=[...cur.classList].filter(c=>!d[0].classList.contains(c));const ac=cur.getAttribute('aria-current');d.forEach((b,k)=>{cls.forEach(c=>b.classList.toggle(c,k===i));if(ac){k===i?b.setAttribute('aria-current',ac):b.removeAttribute('aria-current')}})};
const item=(i,tone,n,eff,own,price,cls='')=>`<div class="mxItem"><span class="ico" style="color:${tone}">${ic[i]}</span><b>${n}</b><i style="color:${tone}">${eff}</i><small>보유 ${own}</small><div class="mxPrice ${cls}">${cls==='free'?'무료':C[0]+price}</div></div>`;
const row=(i,n,a,b,rw,st)=>`<div class="mxRow ${st}"><span class="ico">${ic[i]}</span><div><b>${n}</b><div class="mxBar"><i style="width:${Math.min(100,a/b*100)}%"></i></div><div class="num"><span>${a.toLocaleString()} / ${b.toLocaleString()}</span></div></div><div><div class="mxRw">${C[0]}${rw}</div><span class="mxBtn s ${st==='rdy'?'':st==='done'?'off':'off'}">${st==='rdy'?'받기':st==='done'?'완료':'진행 중'}</span></div></div>`;
const fac=(i,n,p,l,r,dot)=>`<div class="mxFac">${dot?'<span class="mxDot" style="top:6px;right:14px">!</span>':''}<div class="top"><span class="ico">${ic[i]}</span><b>${n}</b></div><div class="mxPips">${p.map(x=>`<i class="${x}"></i>`).join('')}</div><div class="st"><span>${l}</span><em>${r}</em></div></div>`;
let body='';
if(which==='shop'){head('보급','SUPPLY','초기화까지','08:17');dock(4);
 body=wal+`<div class="mxHero"><span class="mxBig">${C[0]}</span><div><h3>일일 무료 보급</h3><small>크레딧 100</small></div><span class="mxBtn">무료 수령</span></div>
 <div class="mxTabs"><span class="on">일일<span class="mxDot">!</span></span><span>주간</span><span>보관함</span><span>특별</span></div>
 <div class="mxSub"><b>작전 지원</b><span>다음 출격 1회에 적용</span></div>
 <div class="mxGrid">${item('med','#83cfba','응급 의료','체력 +10','2 / 10','350')}${item('ammo','#e5c17d','전술 탄약','피해 +5%p','0 / 10','500')}${item('mag','#91bbdd','회수 장비','회수 범위 +25','0 / 10','400')}</div>
 <div class="mxSub"><b>성장 재료</b><span>하루 구매 한도</span></div>
 <div class="mxGrid">${item('flask','#8bcddd','에테르 묶음','에테르 5','1 / 3','300')}${item('box','#c6a0ef','연구 가속','30분 단축','0 / 3','800')}${item('star','#e5c17d','숙련 교본','숙련 +50 XP','3 / 3','1,500','no')}</div>`}
if(which==='mission'){head('임무','MISSION','초기화까지','08:17');dock(-1);
 body=wal+`<div class="mxHero"><span class="mxBig">${ic.check}</span><div><h3>일일 임무 2 / 5</h3><div class="mxBar" style="margin-top:8px"><i style="width:40%"></i></div></div><span class="mxBtn">모두 받기</span></div>
 <div class="mxTabs"><span class="on">일일<span class="mxDot">!</span></span><span>주간</span><span>업적</span></div>
 ${row('skull','이상 개체 제거',300,300,50,'rdy')}${row('clock','생존 작전',900,900,75,'rdy')}${row('star','특수 개체 격리',1,2,100,'')}${row('flask','전술 연구',0,1,80,'')}${row('shield','격리 성공',0,1,100,'')}`}
if(which==='dev'){head('연구개발','LAB','진행 중','1 / 3');dock(3);
 body=wal+`<div class="mxHero"><span class="mxBig" style="color:#d5a8ff;border-color:#d5a8ff;background:radial-gradient(circle at 50% 35%,#4a2f7a,#1a1422 75%)">${ic.flask}</span><div><h3>가속 모듈 개발</h3><small>통합 연구소 / 남은 시간 01:42:10</small><div class="mxBar" style="margin-top:7px"><i style="width:35%"></i></div></div><span class="mxBtn v">가속</span></div>
 <div class="mxSub"><b>시설</b><span>빈 칸 <em>2</em></span></div>
 <div class="mxG2">${fac('flask','통합 연구소',['run','lock','lock','lock','lock'],'1 / 1 사용 중','01:42:10')}${fac('build','본부 건설',['idle','lock','lock'],'빈 칸 1','시작 가능',1)}${fac('blade','무기 개조',['idle','lock','lock'],'빈 칸 1','시작 가능')}${fac('trait','특성 연구',['idle'],'빈 칸 1','시작 가능')}</div>
 <div class="mxSub"><b>칸 늘리기</b><span>SECTOR 05 개방 필요</span></div>
 <div class="mxLine"><span class="ico">${ic.lock}</span><div><b>추가 개발 칸</b><div class="mxCost"><span style="color:#e5c17d">${C[0]}10,000</span><span style="color:#8bcddd">${C[1]}20</span></div></div><span class="mxBtn s off">잠김</span></div>`}
if(which==='tac'){head('전술','TACTICS','장착 모듈','2 / 4');dock(0);
 body=wal+`<div class="mxHero" style="grid-template-columns:1fr"><div style="display:flex;justify-content:space-between;align-items:center"><h3>나이트폴 장착 모듈</h3><span class="mxBtn v s">모듈 관리</span></div><div class="mxSlots"><span class="mxSlot f">${ic.shield}</span><span class="mxSlot f">${ic.ammo}</span><span class="mxSlot">+</span><span class="mxSlot">+</span></div></div>
 <div class="mxSub"><b>전술 관리</b><span></span></div>
 <div class="mxLine"><span class="ico">${ic.layers}</span><div><b>전술 모듈</b><small>보유 6 / 개발 중 1</small></div><span class="mxBtn s v">열기</span></div>
 <div class="mxLine"><span class="ico">${ic.blade}</span><div><b>고유 무기 개조</b><small>차원 검격 / 개조 1단계</small></div><span class="mxBtn s v">열기</span></div>
 <div class="mxSub"><b>추천 모듈</b><span>나이트폴 기준</span></div>
 <div class="mxGrid">${[['shield','#83cfba','방호 강화','장착 중'],['ammo','#e5c17d','화력 증폭','장착 중'],['clock','#91bbdd','재사용 단축','보유']].map(x=>`<div class="mxItem" style="padding-bottom:9px"><span class="ico" style="color:${x[1]}">${ic[x[0]]}</span><b>${x[2]}</b><small style="color:${x[3]==='보유'?'#9d93b2':'#8fe3bb'}">${x[3]}</small></div>`).join('')}</div>`}
const rb=document.querySelector('.rosterBody');rb.innerHTML=`<div class="mx">${body}</div>`;rb.scrollTop=0;return 1}
"""
async def main():
    css=open('/home/claude/cand_menu2/mock.css').read()
    async with async_playwright() as pw:
        b=await pw.chromium.launch();fs=[]
        for w in ['shop','mission','dev','tac']:
            pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1.5)
            await pg.goto('http://localhost:8823/index.html');await pg.wait_for_timeout(5500)
            await pg.get_by_text('로컬 테스트 플레이').click();await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{window.__cur=[...document.querySelectorAll('.hqWallet .resourceIcon svg')].map(s=>s.outerHTML)}")
            await pg.mouse.click(122,770);await pg.wait_for_timeout(1500)
            await pg.add_style_tag(content=css);print(w,await pg.evaluate(JS,w));await pg.wait_for_timeout(400)
            f=f'/tmp/mx_{w}.png';await pg.screenshot(path=f);fs.append(f);await pg.close()
        ims=[Image.open(f).convert('RGB') for f in fs];W,H=ims[0].size;s=Image.new('RGB',(W*4+60,H),(40,40,46))
        [s.paste(im,(i*(W+20),0)) for i,im in enumerate(ims)];s.save('/home/claude/cand_menu2/메뉴 내용 개편 시안.png');await b.close()
asyncio.run(main())
