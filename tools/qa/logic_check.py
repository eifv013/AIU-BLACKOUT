"""게임 로직 검수: 화면 모양이 아니라 '보여 주는 내용이 맞는지'를 상황을 꾸며 확인한다.
1 별 목표: 받기/받음은 달성한 줄에만 (미달성 줄에 받음이 뜨던 버그)
2 작전 기록: 서버 기록(요원 id, 0부터 구역)도 얼굴이 나오고, 목록과 상세 창의 구역 번호가 같음
3 특성 장착 칸: 서버 칸 수(2)를 넘는 칸은 자물쇠, 다음 칸만 누를 수 있음
4 각인 느낌표: 프리즘만 있고 뽑기권과 무료가 없으면 느낌표 없음
5 화면에 영어 문장(서버 오류 원문)이 보이지 않음
6 모듈 가방 기본 정렬이 등급 높은 순
사용: python3 tools/qa/logic_check.py  (docs 폴더를 8765로 띄운 상태)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
URL=os.environ.get('AIU_URL','http://localhost:8765/test/index.html')
BOOT="()=>{try{loginMenu=function(){}}catch(_){};document.getElementById('aiuBoot')?.remove();currentCombatServerMode=()=>'local';window.__txOff=1;menu()}"
ENG="()=>[...document.querySelectorAll('body *')].filter(e=>!e.children.length&&e.offsetParent&&/^[A-Z][a-z]+( [a-z]+){2,}/.test((e.textContent||'').trim())).map(e=>e.textContent.trim()).slice(0,3)"
async def main():
  bad=[]
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg=await b.new_page(viewport={'width':396,'height':858})
    await pg.route('**/test/ui/**',lambda r:r.abort())
    await pg.goto(URL,wait_until='load',timeout=120000);await pg.wait_for_timeout(4500)
    await pg.evaluate(BOOT);await pg.wait_for_timeout(400)
    # 1 별 목표
    r=await pg.evaluate("""()=>{try{window.stageOpen=()=>true;stageIndex=3;diffIndex=0;const ss=stageStars;stageStars=(i,d)=>i===3?[true,false,true]:ss(i,d);claimedOf=(i,d,s)=>i===3&&s===1;setup()}catch(e){return 'ERR '+e.message}
      return new Promise(res=>setTimeout(()=>{const rows=[...document.querySelectorAll('#panel .pvR')];if(rows.length!==3)return res('별 목표 줄 '+rows.length+'개');const out=[];rows.forEach((x,k)=>{const t=x.textContent;if(/받음|받기/.test(t)&&!x.classList.contains('done'))out.push((k+1)+'번 줄: 미달성인데 '+(t.includes('받음')?'받음':'받기'))});res(out.join(', '))},600))}""")
    if r: bad.append('1 별 목표: '+r)
    # 2 작전 기록
    await pg.evaluate("()=>{progression.records=[{agent:AGENTS[1].id,stage:'SECTOR 11',diff:'일반',time:682,kills:2392,earned:1204,win:true,serverManaged:true,runId:'00000000-0000-4000-8000-000000000001'},{agent:AGENTS[0].name,stage:STAGES[2].name,diff:'위험',time:300,kills:900,earned:300,win:false}];recordsMenu()}")
    await pg.wait_for_timeout(600)
    r=await pg.evaluate("""async()=>{const out=[];const its=[...document.querySelectorAll('#panel .r19It')];if(its.length<2)return '기록 줄 '+its.length+'개';
      for(const it of its){if(!it.querySelector('img'))out.push('얼굴 없음: '+it.querySelector('b').textContent);const nm=it.querySelector('b').textContent.split(' / ')[0];it.click();await new Promise(r=>setTimeout(r,250));const d=document.getElementById('r19Det');const sec=d&&d.querySelector('.sec');if(!d||!d.querySelector('.top'))out.push('상세 창에 결과 화면 없음');else if(!sec||!sec.textContent.startsWith(nm))out.push('구역 다름: 목록 '+nm+' / 상세 '+(sec&&sec.textContent));if(d&&/[a-z]{4,}/.test(d.querySelector('.pf span')?.textContent||''))out.push('요원 이름이 영어 id');d&&d.remove()}
      return out.join(', ')}""")
    if r: bad.append('2 작전 기록: '+r)
    # 3 특성 장착 칸(서버 2칸)
    r=await pg.evaluate("""()=>{try{currentCombatServerMode=()=>'server';const a=AGENTS.find(x=>owned(x))||AGENTS[0];personnelMenu(a,0)}catch(e){return 'ERR '+e.message}
      return new Promise(res=>setTimeout(()=>{const sl=[...document.querySelectorAll('#panel .a17Lo .a17Sl')];const lk=sl.filter(x=>x.classList.contains('a17Lk'));const nx=sl.filter(x=>x.classList.contains('nx'));currentCombatServerMode=()=>'local';
        if(sl.length!==5)return res('칸 '+sl.length+'개');if(lk.length!==3)res('잠긴 칸 '+lk.length+'개(3개여야 함)');else if(nx.length!==1)res('누를 수 있는 다음 칸 '+nx.length+'개');else res('')},500))}""")
    if r: bad.append('3 특성 칸: '+r)
    # 4 각인 느낌표
    r=await pg.evaluate("""()=>{progression.prisms=999;progression.moduleTickets=0;try{const A=window.aiuAds1217;if(A&&A.get){const S=A.get();if(S){S.counts=S.counts||{};S.counts.gacha=1}}}catch(_){}menu();
      return new Promise(res=>setTimeout(()=>{const nb=[...document.querySelectorAll('nav button')].find(b=>/모듈/.test(b.textContent));res(nb&&nb.querySelector('.rewardDot[data-ad17]')?'프리즘만 있는데 모듈 메뉴에 각인 느낌표':'')},500))}""")
    if r: bad.append('4 각인 느낌표: '+r)
    # 6 모듈 기본 정렬: 등급 높은 순
    r=await pg.evaluate("""()=>{menu();[...document.querySelectorAll('nav button')].find(b=>/모듈/.test(b.textContent)).click();
      return new Promise(res=>setTimeout(()=>{const g=[...document.querySelectorAll('#panel .m2G5 .m2C5')].map(c=>{const v=getComputedStyle(c).getPropertyValue('--gc').trim();return v});const GC=['#aab4c4','#72b5ed','#c59afa','#e8c783','#ff6a5c'];const gi=g.map(v=>GC.indexOf(v));for(let i=1;i<gi.length;i++)if(gi[i]>gi[i-1])return res('가방 '+(i+1)+'번째가 앞보다 등급이 높음');const sb=document.querySelector('#panel .srt span');res(sb&&sb.textContent==='등급순'?'':'정렬 버튼 없음 또는 기본이 등급순 아님')},700))}""")
    if r: bad.append('6 모듈 정렬: '+r)
    # 5 영어 문장
    for js in ["()=>menu()","()=>recordsMenu()","()=>honorMenu(menu)"]:
      await pg.evaluate(js);await pg.wait_for_timeout(400)
      e=await pg.evaluate(ENG)
      if e: bad.append('5 영어 문장: '+' / '.join(e))
    await b.close()
  print('로직 검수: 항목 6개, 문제 '+str(len(bad))+'개')
  for x in bad: print('  - '+x)
  return 1 if bad else 0
sys.exit(asyncio.run(main()))
