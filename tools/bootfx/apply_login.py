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
rep("more.innerHTML='<summary>기존 요원 / 이메일로 접속</summary>';",
    "more.innerHTML='<summary class=\"loginOld\"><b>기존 요원 접속</b><small>이메일 계정으로 로그인</small></summary>';")
rep("const note=document.createElement('small');note.className='loginNote';note.textContent='회원가입은 인증 메일 확인이 필요해요';box.append(note)}",
    "const note=document.createElement('small');note.className='loginNote';note.textContent='회원가입은 인증 메일 확인이 필요해요';box.append(note);const warn=document.createElement('small');warn.className='loginWarn';warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn)}", mark="warn.className='loginWarn'")

CSS = '''<style id="aiuLogin2">
/* 2026-12-08 요원 접속 창: 각진 단말, 두 버튼 구분, 그림 위 연출이 보이게 그림 밝기 유지 */
#panel.loginScreen .loginArt img{filter:brightness(.8) saturate(1.05)!important}
#panel.loginScreen .loginArt:after{background:linear-gradient(180deg,transparent 52%,#06050c99 70%,#06050cf2 88%)!important;z-index:3!important}
#panel.loginScreen .loginCard{z-index:4!important;width:min(calc(100% - 28px),420px)!important;padding:18px 18px 14px!important;border:0!important;border-radius:0!important;background:linear-gradient(180deg,rgba(18,14,30,.86),rgba(9,7,16,.92))!important;box-shadow:0 18px 40px #000a,inset 0 0 0 1px rgba(226,190,122,.28)!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);display:grid!important;gap:10px!important}
#panel.loginScreen .loginCard:before{content:"";position:absolute;left:14px;right:0;top:0;height:2px;background:linear-gradient(90deg,#e7c27f,#e7c27f00 70%)}
#panel.loginScreen .loginHead{display:block!important;padding:0 2px 2px!important;text-align:left}
#panel.loginScreen .loginHead .loginTag{display:block;font:800 10px/1 system-ui;letter-spacing:.28em;color:#d8b46e}
#panel.loginScreen .loginHead b{display:block;font-size:22px!important;font-weight:900;color:#f6efff!important;letter-spacing:.04em;margin-top:7px}
#panel.loginScreen .loginHead .loginSub{display:block;font-size:11px!important;color:#9d92b4!important;margin-top:4px!important}
#panel.loginScreen .loginEmblem{display:none!important}
#panel.loginScreen button.loginGo,#panel.loginScreen .loginMail>summary.loginOld{position:relative;display:grid;gap:4px;justify-items:start;text-align:left;width:100%;min-height:62px;padding:12px 44px 12px 16px!important;border:0!important;border-radius:0!important;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px);box-sizing:border-box}
#panel.loginScreen button.loginGo{background:linear-gradient(105deg,#b88d4f,#e9cf98 60%,#d7b373)!important;color:#1a1424!important;box-shadow:none!important}
#panel.loginScreen button.loginGo b{font-size:17px!important;font-weight:900;color:#1a1424}
#panel.loginScreen button.loginGo small{font-size:11px;color:#4a3a22!important}
#panel.loginScreen .loginMail>summary.loginOld{list-style:none;cursor:pointer;background:rgba(30,24,46,.9);box-shadow:inset 0 0 0 1px rgba(226,190,122,.55);color:#f1e6ff}
#panel.loginScreen .loginMail>summary.loginOld b{font-size:17px;font-weight:900;color:#f3e7cd}
#panel.loginScreen .loginMail>summary.loginOld small{font-size:11px;color:#a99cbf}
#panel.loginScreen button.loginGo:after,#panel.loginScreen .loginMail>summary.loginOld:after{content:"";position:absolute;right:16px;top:50%;width:9px;height:9px;border-right:2px solid currentColor;border-top:2px solid currentColor;transform:translateY(-50%) rotate(45deg);opacity:.7}
#panel.loginScreen .loginMail[open]>summary.loginOld:after{transform:translateY(-70%) rotate(135deg)}
#panel.loginScreen .loginMail[open]>summary.loginOld{box-shadow:inset 0 0 0 1px #e7c27f}
#panel.loginScreen .loginMailBox{padding-top:10px!important}
#panel.loginScreen .loginMailBox .authfield,#panel.loginScreen .loginMailBox input{border-radius:0!important}
#panel.loginScreen .loginRow button{border-radius:0!important;clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px)}
#panel.loginScreen .loginForgot{background:none!important;border:0!important;box-shadow:none!important;color:#cdb98f!important;font-size:12px!important;padding:4px!important;min-height:0!important;text-decoration:underline;text-underline-offset:3px;justify-self:center}
#panel.loginScreen .loginWarn{display:block;font-size:10px;color:#857b99;text-align:center;line-height:1.4}
#panel.loginScreen .loginFoot{margin-top:-2px}
</style>
'''
s = re.sub(r'<style id="aiuLogin2">.*?</style>\n?', '', s, flags=re.S)
k = s.index('</head>') if '</head>' in s else s.index('<section id="aiuBoot"')
s = s[:k] + CSS + s[k:]

# 2-1) 비밀번호 찾기(메일로 재설정 링크): 예전 이메일 계정으로 돌아가려는데 비밀번호를 모를 때
rep("warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn)}",
    "warn.textContent='신규 요원은 기기를 바꾸기 전에 계정 관리에서 이메일을 연동하세요';card.append(warn);const forgot=document.createElement('button');forgot.type='button';forgot.className='loginForgot';forgot.textContent='비밀번호를 잊었어요';forgot.onclick=()=>authAction(async()=>{const em=email.value.trim();if(!em){email.focus();throw Error('이메일을 먼저 입력하세요.')}let {error}=await cloud.auth.resetPasswordForEmail(em,{redirectTo:CLOUD_REDIRECT});if(error)throw error;loginMenu('비밀번호 재설정 메일을 보냈어요. 메일의 링크로 접속한 뒤 계정 관리에서 새 비밀번호를 설정하세요.')},loginMenu);box.append(forgot)}")
# 3) 환경 설정에 계정 칸(전투 중에는 숨김)
rep("g=uiSection(root,'정보');uiButton(g,'만든 사람들','제작과 음원 출처',()=>creditsRoll());",
    "if(prev!=='play'&&prev!=='pause'&&typeof cloud!=='undefined'&&cloud){g=uiSection(root,'계정');uiButton(g,cloudUser?(cloudUser.is_anonymous?'게스트 계정':(cloudUser.email||'연동 계정')):'로그인 안 됨','계정 관리 / 이메일 연동 / 로그아웃',()=>{mode=prev;settingsAudioMode=null;accountMenu()})}g=uiSection(root,'정보');uiButton(g,'만든 사람들','제작과 음원 출처',()=>creditsRoll());")

P.write_text(s); print('index.html', n0, '->', len(s))
