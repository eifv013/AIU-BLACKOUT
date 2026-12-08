# 로그인 화면 개편(2026-12-08). 여러 번 돌려도 같은 결과
#  1) 로그인 화면에도 시작 화면 연출(window.aiuArtFx)이 돌게
#  2) 요원 등록 창 다시: 동그란 AIU 배지와 납작한 상자 대신 각진 접속 단말. 신규 요원 / 기존 요원 두 버튼을 확실히 구분
#  3) 환경 설정에 계정 칸(계정 관리, 로그아웃). 본부 메뉴 개편 때 계정 관리 화면 입구가 빠져 로그아웃을 못 찾던 문제
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
P = ROOT/'docs/test/index.html'
s = P.read_text(); n0 = len(s)

def rep(a, b, must=True, mark=None):
    global s
    if (mark or b) in s:
        return
    assert s.count(a) == 1 or not must, ('not unique', a[:80], s.count(a))
    s = s.replace(a, b)

# 1) 로그인 그림에 연출
rep("im.src=window.aiuBootArt;im.alt='';art.append(im)}panel.append(art);",
    "im.src=window.aiuBootArt;im.alt='';art.append(im)}panel.append(art);try{const li=art.querySelector('img');if(li&&window.aiuArtFx)window.aiuArtFx(art,li,{z:2})}catch(_){}")

# 2) 요원 등록 창
rep("card.innerHTML='<div class=\"loginHead\"><span class=\"loginEmblem\">AIU</span><div><b>요원 등록</b><small>이상현상 대응국 신규 요원 접수</small></div></div>';",
    "card.innerHTML='<div class=\"loginHead\"><small class=\"loginTag\">AIU PERSONNEL ACCESS</small><b>요원 접속</b><small class=\"loginSub\">이상현상 대응국 특수작전본부</small></div>';")
rep("uiButton(card,'요원 등록하고 시작','기기를 바꾸기 전에 계정을 연동하세요',",
    "uiButton(card,'신규 요원 등록','처음이라면 여기서 바로 시작',")
# 이미 1차로 바뀐 이름(기존 요원 접속) → 기존 요원 인증(사용자 지시)
rep("<summary class=\"loginOld\"><b>기존 요원 접속</b>","<summary class=\"loginOld\"><b>기존 요원 인증</b>",must=False)
rep("more.innerHTML='<summary>기존 요원 / 이메일로 접속</summary>';",
    "more.innerHTML='<summary class=\"loginOld\"><b>기존 요원 인증</b><small>이메일 계정으로 로그인</small></summary>';", mark='summary class=\"loginOld\"')
rep("const note=document.createElement('small');note.className='loginNote';note.textContent='회원가입은 인증 메일 확인이 필요해요';box.append(note)}",
    "const note=document.createElement('small');note.className='loginNote';note.textContent='회원가입은 인증 메일 확인이 필요해요';box.append(note);const warn=document.createElement('small');warn.className='loginWarn';warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn)}", mark="warn.className='loginWarn'")

CSS = '''<style id="aiuLogin2">
/* 2026-12-08 요원 접속 2차: 선(창 테두리, 위 금색 줄, 버튼 테두리, 화살표)과 띄어 쓴 영어 머리글 삭제. 상자 없이 그림 아래 어둠 위에 면으로만 구분되는 버튼 두 개 */
#panel.loginScreen .loginArt img{filter:brightness(.82) saturate(1.05)!important}
#panel.loginScreen .loginArt:after{background:linear-gradient(180deg,transparent 50%,#06050ca6 66%,#06050cf5 84%)!important;z-index:3!important}
#panel.loginScreen .loginCard{z-index:4!important;width:min(calc(100% - 36px),400px)!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;clip-path:none!important;backdrop-filter:none;display:grid!important;gap:10px!important}
#panel.loginScreen .loginCard:before{display:none!important}
#panel.loginScreen .loginHead{display:none!important}
#panel.loginScreen button.loginGo,#panel.loginScreen .loginMail>summary.loginOld{display:grid;gap:3px;justify-items:center;text-align:center;width:100%;min-height:60px;padding:11px 16px!important;border:0!important;border-radius:4px!important;clip-path:none!important;box-sizing:border-box;box-shadow:none!important;outline:0}
#panel.loginScreen button.loginGo{background:linear-gradient(180deg,#ecd29b,#c69b58)!important;color:#1b1424!important}
#panel.loginScreen button.loginGo b{font-size:17px!important;font-weight:900;color:#1b1424}
#panel.loginScreen button.loginGo small{font-size:11px;color:#5a4528!important}
#panel.loginScreen .loginMail>summary.loginOld{list-style:none;cursor:pointer;background:rgba(236,226,255,.11)!important;color:#f3ecff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#panel.loginScreen .loginMail[open]>summary.loginOld{background:rgba(236,226,255,.17)!important}
#panel.loginScreen .loginMail>summary.loginOld b{font-size:17px;font-weight:900;color:#f3ecff}
#panel.loginScreen .loginMail>summary.loginOld small{font-size:11px;color:#b9aecd}
#panel.loginScreen button.loginGo:after,#panel.loginScreen .loginMail>summary.loginOld:after{display:none!important;content:none!important}
#panel.loginScreen .loginMailBox{padding-top:8px!important;gap:8px!important}
#panel.loginScreen .loginMailBox .authfield,#panel.loginScreen .loginMailBox input,#panel.loginScreen .loginMailBox .passwordWrap{border:0!important;border-radius:4px!important;box-shadow:none!important;background:rgba(0,0,0,.45)!important;outline:0}
#panel.loginScreen .loginRow button{border:0!important;border-radius:4px!important;clip-path:none!important;box-shadow:none!important;background:rgba(236,226,255,.12)!important}
#panel.loginScreen .loginWarn{display:block;font-size:10px;color:#8b819d;text-align:center;line-height:1.4;margin-top:2px}
#panel.loginScreen .loginForgot{background:none!important;border:0!important;box-shadow:none!important;color:#cdb98f!important;font-size:12px!important;padding:4px!important;min-height:0!important;text-decoration:none;justify-self:center}
#panel.loginScreen .loginFoot{margin-top:-4px}
/* 3차(2026-12-08): 그림을 로딩 화면과 같은 밝기로(아래 절반을 검게 덮던 것 삭제), 버튼은 폭을 줄여 그림 위에 얹힘 */
#panel.loginScreen .loginArt img{filter:none!important}
#panel.loginScreen .loginArt:after{background:linear-gradient(180deg,transparent 78%,#06050c8c 92%,#06050cd9)!important}
#panel.loginScreen .loginCard{width:min(74%,300px)!important;gap:9px!important;bottom:calc(46px + env(safe-area-inset-bottom,0px))!important}
#panel.loginScreen button.loginGo,#panel.loginScreen .loginMail>summary.loginOld{min-height:48px!important;padding:10px 14px!important;border-radius:3px!important}
#panel.loginScreen button.loginGo{background:linear-gradient(180deg,#f4e0ae 0%,#dcb46c 46%,#b98a43 100%)!important;box-shadow:0 6px 18px #0009!important}
#panel.loginScreen button.loginGo b{font-size:16px!important;letter-spacing:.06em;text-shadow:0 1px 0 #fff5}
#panel.loginScreen .loginMail>summary.loginOld{background:linear-gradient(180deg,rgba(150,120,200,.42),rgba(70,50,110,.5))!important;box-shadow:0 6px 18px #0009!important;-webkit-backdrop-filter:blur(8px) saturate(1.2);backdrop-filter:blur(8px) saturate(1.2)}
#panel.loginScreen .loginMail>summary.loginOld b{font-size:16px!important;letter-spacing:.06em;color:#fff!important;text-shadow:0 1px 3px #0008}
#panel.loginScreen .loginMail[open]>summary.loginOld{background:linear-gradient(180deg,rgba(170,140,220,.5),rgba(80,58,124,.58))!important}
#panel.loginScreen .loginMailBox .authfield,#panel.loginScreen .loginMailBox input{background:rgba(8,6,14,.78)!important}
#panel.loginScreen .loginRow button{background:rgba(20,15,32,.86)!important}
#panel.loginScreen .loginForgot{color:#e6d3a6!important;text-shadow:0 1px 3px #000}
#panel.loginScreen .loginFoot{position:absolute;z-index:5;right:14px;top:calc(10px + env(safe-area-inset-top,0px));bottom:auto;margin:0!important}
#panel.loginScreen .loginVer{color:#cbbfe0aa!important;text-shadow:0 1px 2px #000}
/* 5차: 어두운 그림 위에 버튼 두 개만. 실제 게임 로그인 버튼처럼 밝은 면 버튼(왼쪽 아이콘) + 어두운 면 버튼, 선과 상자 없음 */
#panel.loginScreen .loginArt img{filter:brightness(.55) saturate(.95)!important}
#panel.loginScreen .loginArt:after{background:linear-gradient(180deg,#06050c55,transparent 30%,transparent 62%,#06050cdd)!important}
#panel.loginScreen .loginCard{position:absolute!important;left:50%!important;top:50%!important;bottom:auto!important;transform:translate(-50%,-50%)!important;width:min(84%,330px)!important;padding:20px!important;background:rgba(14,11,24,.94)!important;border-radius:6px!important;box-shadow:0 20px 50px #000c!important;gap:10px!important;animation:none!important}
#panel.loginScreen button.loginGo,#panel.loginScreen .loginMail>summary.loginOld{position:relative;min-height:50px!important;padding:0 16px 0 48px!important;border-radius:6px!important;box-shadow:0 4px 14px #0008!important;justify-items:center;align-content:center}
#panel.loginScreen button.loginGo{background:#f2eef8!important}
#panel.loginScreen button.loginGo b{color:#16111f!important;font-size:16px!important;letter-spacing:.02em!important;text-shadow:none!important}
#panel.loginScreen .loginMail>summary.loginOld{background:#1b1527!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#panel.loginScreen .loginMail>summary.loginOld b{color:#f2eef8!important;font-size:16px!important;letter-spacing:.02em!important;text-shadow:none!important}
#panel.loginScreen button.loginGo:before,#panel.loginScreen .loginMail>summary.loginOld:before{content:"";position:absolute;left:16px;top:50%;width:20px;height:20px;transform:translateY(-50%);background:currentColor;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat}
#panel.loginScreen button.loginGo:before{color:#16111f;--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='10' cy='7.5' r='4.5'/%3E%3Cpath d='M1.5 21c0-4.4 3.8-7.5 8.5-7.5s8.5 3.1 8.5 7.5z'/%3E%3Cpath d='M19 6h2v3h3v2h-3v3h-2v-3h-3V9h3z'/%3E%3C/svg%3E")}
#panel.loginScreen .loginMail>summary.loginOld:before{color:#f2eef8;--ic:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill-rule='evenodd' d='M2 5h20v14H2zM3.6 6.6L12 12.4l8.4-5.8v2L12 14.4 3.6 8.6z'/%3E%3C/svg%3E")}
#panel.loginScreen .loginCard:has(.loginMail[open]) button.loginGo,#panel.loginScreen .loginCard:has(.loginMail[open]) .loginMail>summary.loginOld{display:none!important}
#panel.loginScreen .loginMailBox{padding-top:0!important}
#panel.loginScreen .loginMailBox .authfield,#panel.loginScreen .loginMailBox input{background:#0c0914e6!important;min-height:48px}
#panel.loginScreen .loginRow button{background:#1b1527!important;border-radius:6px!important;min-height:48px}
#panel.loginScreen .loginRow button:first-child{background:#f2eef8!important;color:#16111f!important}
#panel.loginScreen .loginRow button:first-child b{color:#16111f!important}
#panel.loginScreen .loginBack{background:none!important;border:0!important;box-shadow:none!important;color:#b8aecb!important;font-size:13px!important;min-height:0!important;padding:6px!important;justify-self:center}
#panel.loginScreen .cloudstatus{text-align:center;color:#e8dcff;text-shadow:0 1px 3px #000}
/* 설명 글 삭제(사용자 지시): 버튼 아래 작은 글, 안내 문장 */
#panel.loginScreen button.loginGo small,#panel.loginScreen .loginMail>summary.loginOld small,#panel.loginScreen .loginWarn,#panel.loginScreen .loginNote{display:none!important}
#panel.loginScreen button.loginGo,#panel.loginScreen .loginMail>summary.loginOld{min-height:54px!important;align-content:center}
</style>
'''
s = re.sub(r'<style id="aiuLogin2">.*?</style>\n?', '', s, flags=re.S)
k = s.index('</head>') if '</head>' in s else s.index('<section id="aiuBoot"')
s = s[:k] + CSS + s[k:]

# 2-1) 비밀번호 찾기(메일로 재설정 링크): 예전 이메일 계정으로 돌아가려는데 비밀번호를 모를 때
rep("warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn)}",
    "warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn);const forgot=document.createElement('button');forgot.type='button';forgot.className='loginForgot';forgot.textContent='비밀번호를 잊었어요';forgot.onclick=()=>authAction(async()=>{const em=email.value.trim();if(!em){email.focus();throw Error('이메일을 먼저 입력하세요.')}let {error}=await cloud.auth.resetPasswordForEmail(em,{redirectTo:CLOUD_REDIRECT});if(error)throw error;loginMenu('비밀번호 재설정 메일을 보냈어요. 메일의 링크로 접속한 뒤 계정 관리에서 새 비밀번호를 설정하세요.')},loginMenu);box.append(forgot)}")
# 비밀번호 칸 안내 글 줄임(설명 삭제 지시)
s=s.replace('비밀번호 (8자 이상 권장)','비밀번호')
# 버전 표시를 창 밖으로 빼서 화면 오른쪽 위에(창에 transform이 있어 창 안에서는 fixed가 창 기준이 됨)
rep("const foot=document.createElement('div');foot.className='loginFoot';card.append(foot);","const foot=document.createElement('div');foot.className='loginFoot';panel.append(foot);")
# 5차(2026-12-08): 다시 터치하는 단계, 창(상자), "로그인" 제목 없음. 버튼은 그림 위에 바로. 기존 요원 인증을 누르면 같은 자리에서 이메일 칸으로 바뀜(뒤로)
rep("const foot=document.createElement('div');foot.className='loginFoot';panel.append(foot);",
    "const foot=document.createElement('div');foot.className='loginFoot';panel.append(foot);try{const mail=card.querySelector('.loginMail'),box=card.querySelector('.loginMailBox');if(mail&&box){const backB=document.createElement('button');backB.type='button';backB.className='loginBack';backB.textContent='뒤로';backB.onclick=()=>{mail.open=false};box.append(backB)}}catch(_){}",
    mark="backB.className='loginBack'")
# 3) 환경 설정에 계정 칸(전투 중에는 숨김)
rep("g=uiSection(root,'정보');uiButton(g,'만든 사람들','제작과 음원 출처',()=>creditsRoll());",
    "if(prev!=='play'&&prev!=='pause'&&typeof cloud!=='undefined'&&cloud){g=uiSection(root,'계정');uiButton(g,cloudUser?(cloudUser.is_anonymous?'게스트 계정':(cloudUser.email||'연동 계정')):'로그인 안 됨','계정 관리 / 이메일 연동 / 로그아웃',()=>{mode=prev;settingsAudioMode=null;accountMenu()})}g=uiSection(root,'정보');uiButton(g,'만든 사람들','제작과 음원 출처',()=>creditsRoll());", mark="g=uiSection(root,'계정')")

P.write_text(s); print('index.html', n0, '->', len(s))
