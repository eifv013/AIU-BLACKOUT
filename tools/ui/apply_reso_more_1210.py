"""2026-12-10 공명 26개, 각성 26개 추가(기존 4 + 26 = 30, 게임 융합 60개가 모두 한 번씩 공명에 들어감). 공명 = 게임 안 융합 2개(서로 다른 무기 4개라 한 작전에서 모두 가능, 융합이 겹치지 않음).
연출, 소리, 아이콘은 우선 기본 공용(기존 공명 4종처럼 모양 shape/mechanic 공용 연출, 공용 소리, 첫 재료 아이콘). 멱등."""
import sys,json
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
R=[('earthstorm','storm','quake','어스스톰','그라운드 제로','target','burst','#ffc070','광역 폭발, 넉백, 연쇄 피해'),
('nova','furnace','shatter','노바','슈퍼노바','target','pullslow','#ff9a8a','흡인, 광역 화염 피해, 감속'),
('frostrail','frostshot','voltgravity','프로스트 레일','제로 포인트','beam','pullslow','#a8e4ff','관통 사격, 흡인, 감속'),
('execution','weaktrack','holyblade','익스큐션','데스 워런트','slash','mark','#ffe08a','광역 베기, 표식 적 추가 피해'),
('wintercastle','lightwall','frostecho','글레이셔 돔','윈터 캐슬','self','guard','#cfeeff','광역 피해, 보호막, 감속'),
('forge','ironrush','lavachain','포지','타이탄 포지','target','fire','#ffa060','광역 화염 피해, 넉백'),
('caldera','heatstorm','frostcrush','써멀 리프트','칼데라','target','burst','#ffb48a','광역 폭발, 추가 폭발'),
('timeloop','echoshot','spacelock','타임 루프','패러독스','beam','pull','#c6b4ff','관통 사격, 흡인'),
('elemental','burnwall','frostvolt','프리즘 스톰','엘리멘탈','self','chain','#ffd0f0','광역 피해, 연쇄 피해'),
('heavenpress','holyword','gravitcrush','헤븐 프레스','저지먼트 데이','target','pull','#f2e0a8','흡인, 대량 피해'),
('inquisition','purge','scananchor','인퀴지션','오토다페','target','mark','#ffc890','광역 화염 피해, 표식'),
('deepfreeze','iceanchor','echoblade','딥 프리즈','블랙 아이스','slash','slow','#9fdcf0','광역 베기, 긴 감속'),
('criticalmass','thundercrush','scanflame','멜트다운','크리티컬 매스','target','chain','#ffd27a','대량 피해, 연쇄 피해'),
('willowisp','phantombullet','holyfurnace','고스트 파이어','윌 오 위스프','cone','fire','#f0b8ff','전방 화염 피해, 관통'),
('polarshift','stormguard','abysschain','마그네틱 폴','폴 시프트','self','pullslow','#b8c4ff','흡인, 감속, 연쇄 피해'),
('whiteout','frostbomb','jammer','화이트 노이즈','화이트아웃','target','slow','#e6f4ff','광역 폭발, 감속'),
('carpetbomb','blastshot','gravitguard','아틸러리','카펫 바밍','target','burst','#ffbf80','다수 폭발, 흡인'),
('flamehunter','burnblade','volttrack','플레임 헌터','애시 폴','slash','fire','#ff9a6a','광역 베기, 화염 피해, 연쇄 피해'),
('collapse','collapsebomb','icewall','콜랩스','빅 크런치','target','pullslow','#b8a8ff','흡인, 대량 폭발, 감속'),
('starlens','gravityshot','holycrush','스타 렌즈','슈퍼루미널','beam','pull','#fff0b0','관통 사격, 흡인, 대량 피해'),
('cryobomb','freezeprotocol','blastcrush','크라이오 밤','아이스 에이지','target','slow','#c8f0ff','광역 폭발, 긴 감속'),
('volcano','heatwave','ironanchor','볼케이노','마그마 코어','self','fire','#ff8a50','광역 화염 피해, 넉백'),
('tempest','echochain','holyvolt','템페스트','스톰 콰이어','target','chain','#e8e0a0','광역 피해, 연쇄 피해'),
('thermalstorm','frostflame','scanfire','써멀 스톰','하이퍼노바','target','burst','#ffc0a0','다수 폭발, 추가 폭발'),
('darkaurora','gravitecho','holyfrost','다크 오로라','앱솔루트 보이드','self','pullslow','#a8c0ff','흡인, 감속, 광역 피해'),
('seraphedge','holygravity','scannerblade','세라프 엣지','아크엔젤','slash','mark','#fff4c8','광역 베기, 표식 적 추가 피해')]
s=open(P,encoding='utf-8').read()
A,B='/*RESO1210*/','/*RESO1210END*/'
if A in s:
    i=s.index(A);j=s.index(B)+len(B);s=s[:i]+s[j:]
d={}
for k,pa,pt,nm,aw,sh,me,col,desc in R:
    d[k]={'parent':pa,'partner':pt,'third':None,'name':nm,'awake':aw,'shape':sh,'mechanic':me,'rad':165,'base':160,'cd':3.0,'color':col,'desc':desc}
code=A+'Object.assign(TRIPLE_FUSIONS,'+json.dumps(d,ensure_ascii=False,separators=(',',':'))+');for(const t of Object.values(TRIPLE_FUSIONS))if(t.third===null)t.third=FUSIONS[t.partner].a;'+B
i=s.index('const TRIPLE_FUSIONS=');j=s.index('\n',i)
s=s[:j]+code+s[j:]
open(P,'w',encoding='utf-8').write(s);print('ok',len(R))
