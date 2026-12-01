"""30S-F~I + 30S-E 보완 패치 (docs/index.html)

30S-F 난이도 재조정 : 체력 의존을 줄이고 적 구성(중장갑, 장막, 정예), 공격 압박, 후반 복합 배치로 차별화
30S-G 대규모 웨이브   : 작전 후반 혼합 웨이브. 보스 일정 회피, 개체 상한, 군집 기믹과 중복 방지, 1회 보상
30S-H 현장 보급관     : 작전 중 획득한 보급권으로 1/1 상품 구매. 계정 재화·정산 크레딧과 분리
30S-I 전투 재화 HUD   : 보급권 잔액과 증감, 정산 예상 크레딧과 구분 표시
30S-E 보완           : 환경 오브젝트에 닿지 않던 공격 판정 4종 연결

사용: python3 tests/patch_30S_FGHI.py docs/index.html
각 교체 지점은 정확히 한 번만 있어야 하며, 아니면 아무것도 쓰지 않고 중단한다.
"""
import sys

path = sys.argv[1]
s = open(path, encoding='utf-8').read()
if '30S-FGHI' in s:
    print('이미 적용됨'); sys.exit(0)


def rep(old, new, label, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f'[중단] {label}: 교체 지점 {n}개 ({count}개여야 함)')
    s = s.replace(old, new)


# ---------------------------------------------------------------------------
# 30S-F 난이도 표: 기존 scale(보스, 위험 지대, 접촉 피해)과 reward는 그대로 둔다.
#   hp/spawn: 일반 적 체력·출현 배율 (기존에는 둘 다 scale → Ω 1.8 x 1.8)
#   heavy/elite: 일반 적이 중장갑·정예로 교체될 기본 비율 (후반으로 갈수록 증가)
#   lateMix: 후반 복합 강화(중장갑 보호막, 정예 장갑) 세기, pressure: 정예·질주형 특수 공격 주기 단축
# ---------------------------------------------------------------------------
rep("const DIFF=[{name:'일반',scale:1,reward:1},{name:'위험',scale:1.35,reward:1.5},{name:'Ω급',scale:1.8,reward:2}];",
    "const DIFF=[{name:'일반',scale:1,reward:1,hp:1,spawn:1,heavy:0,elite:0,lateMix:0,pressure:1},"
    "{name:'위험',scale:1.35,reward:1.5,hp:1.25,spawn:1.25,heavy:.18,elite:.04,lateMix:.5,pressure:1.2},"
    "{name:'Ω급',scale:1.8,reward:2,hp:1.6,spawn:1.5,heavy:.28,elite:.07,lateMix:1,pressure:1.4}];// 30S-FGHI",
    'DIFF 표')

# addEnemy 전체 교체 (기존 무작위 판정 순서는 그대로 → 기준 유형 base)
OLD_ADD = s[s.index('function addEnemy(){'):s.index('\nconst ENV_OBJECT_CAP')]
assert OLD_ADD.count('function ') == 1, 'addEnemy 범위 확인 실패'
NEW_ADD = r"""// 30S-F: 기준 유형(base)은 기존 판정 그대로 뽑고, 난이도에 따라 중장갑·정예로 교체한다.
// 보급품 드롭, 정예 상자, 경험치, 보급권은 기준 유형으로 계산 → 높은 난이도에서 성장이 빨라지는 역전을 막는다.
function enemyLateFactor(){if(operationMode==='endless')return Math.max(0,Math.min(1,(time-600)/600));return Math.max(0,Math.min(1,(time/missionDuration()-.55)/.30))}
function difficultyUpgrade(base,df,late,r1=Math.random(),r2=Math.random()){if(base==='elite'||!df)return base;const eu=Math.min(.25,(df.elite||0)*(.3+1.2*late)),hu=Math.min(.6,(df.heavy||0)*(.4+late));if(r1<eu)return 'elite';if((base==='normal'||base==='runner')&&r2<hu)return stageIndex>=1&&r2<hu*.35?'ward':'tank';return base}
function addEnemy(opts={}){if(enemies.length>=CONFIG.enemyCap)return null;let a=Number.isFinite(opts.angle)?opts.angle:Math.random()*Math.PI*2,r=Number.isFinite(opts.radius)?opts.radius:spawnRadius(45),elite=Math.random()<Math.min(.32,time/1600+progression.eliteBoost*.01*Math.min(1,time/60));let base=elite?'elite':time>100&&stageIndex>=1&&Math.random()<([0,.10,.12,.12,.20][stageIndex]??.16)?'ward':time>75&&stageIndex>=2&&Math.random()<([0,0,.15,.08,.12][stageIndex]??.12)?'shade':time>90&&Math.random()<([.18,.28,.12,.48,.32][stageIndex]??.27)?'tank':time>35&&Math.random()<([.25,.18,.55,.15,.35][stageIndex]??(STAGES[stageIndex].gimmick==='rush'?.65:.32))?'runner':'normal';const df=DIFF[diffIndex],late=enemyLateFactor();let type=opts.type||difficultyUpgrade(base,df,late);if(opts.type)base=opts.type;let data={elite:[145,48,17],tank:[180,42,19],runner:[55,135,8],ward:[85,65,12],shade:[65,110,9],normal:[75+15*Math.min(1,time/75),70,10]}[type],hp=data[0]*(1+time/200+Math.pow(time/600,2)*.7)*STAGES[stageIndex].scale*(df.hp||df.scale),shield=type==='ward'?hp*.45:type==='elite'?hp*.2:0,armor=type==='tank'?.2:0;if(df.lateMix&&late>0){if(type==='tank')shield+=hp*.25*df.lateMix*late;if(type==='elite')armor=.12*df.lateMix*late}const dropClass=opts.wave?'none':base==='elite'?'elite':base==='tank'||base==='ward'?'heavy':'normal';const e={x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,hp,maxHp:hp,speed:data[1]+Math.min(55,time/12),r:data[2],elite:type==='elite',type,base,dropClass,xpClass:opts.wave?'normal':base,wave:opts.wave||0,slow:0,armor,shield,maxShield:shield,specialCd:2+Math.random()*3};enemies.push(e);return e}"""
s = s.replace(OLD_ADD, NEW_ADD)

# 30S-G: 대규모 웨이브, 30S-H: 보급권과 현장 보급관 (addEnemy 바로 뒤에 추가)
MODULE = r"""
// ===== 30S-G MASSIVE ENEMY WAVE =====
// 작전 후반 1~2회. 보스 등장 ±25초를 피하고, 진행 중에는 일반 출현·군집 기믹을 멈춘다.
// 웨이브 적은 보급품·정예 상자·보급권을 주지 않고(dropClass none), 전멸 시 보급권을 1회만 준다.
const MASSIVE_WAVE={budget:[40,56,72],live:240,batch:8,gap:.35,guard:25,timeout:50,reward:[5,6,8],mix:[[60,25,12,3,0],[44,22,20,9,5],[30,18,26,13,13]]};
const WAVE_TYPES=['normal','runner','tank','ward','elite'];
// 웨이브 구간 [시작-25초, 시작+50초+5초] 안에 보스 등장 시점이 없는 가장 가까운 시점을 고른다. 5분 이하 작전은 1회.
function nearestSlot(c,lo,hi,ok){for(let k=0;k<=120;k++)for(const t of k?[c-5*k,c+5*k]:[c])if(t>=lo&&t<=hi&&ok(t))return t;return null}
function massiveWaveTimes(){const d=missionDuration(),marks=bossSchedule(),T=MASSIVE_WAVE.timeout,g=MASSIVE_WAVE.guard;if(operationMode==='endless'){const c=[];for(let k=1;k<=Math.floor(time/300)+1;k++)c.push(300*k+150);return c}const c=d<=360?[Math.floor(d*.86)]:[Math.floor(d*.62),Math.floor(d*.86)],out=[];for(const x of c){const t=nearestSlot(x,Math.floor(d*.45),d-T-5,t=>marks.every(m=>m<=t-g||m>=t+T+5));if(t!==null&&!out.some(o=>Math.abs(o-t)<T+30))out.push(t)}return out}
function massiveWaveActive(){return !!p?.wave?.active}
function pickWaveType(d=diffIndex,r=Math.random()){const w=MASSIVE_WAVE.mix[d]||MASSIVE_WAVE.mix[0];let roll=r*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){roll-=w[i];if(roll<0)return WAVE_TYPES[i]}return 'normal'}
function massiveWaveBudget(){return Math.round((MASSIVE_WAVE.budget[diffIndex]||MASSIVE_WAVE.budget[0])*(visual.quality==='low'?.75:1))}
function tickMassiveWave(){if(!p.wave)p.wave={done:[],active:null,cleared:0};const w=p.wave;if(w.active){const a=w.active;if(a.left>0&&time>=a.nextBatch){const room=Math.min(MASSIVE_WAVE.batch,a.left,MASSIVE_WAVE.live-enemies.length,CONFIG.enemyCap-enemies.length);for(let i=0;i<room;i++){const e=addEnemy({wave:a.id,type:pickWaveType(),angle:a.angle+(Math.random()-.5)*2.2,radius:spawnRadius(40)});if(e){a.left--;a.spawned++}}a.nextBatch=time+MASSIVE_WAVE.gap}const alive=enemies.some(e=>e.wave===a.id&&e.hp>0);if(a.left<=0&&!alive){w.active=null;w.cleared++;fieldGain(MASSIVE_WAVE.reward[diffIndex]||MASSIVE_WAVE.reward[0],'wave');p.itemNotice='대규모 웨이브 격퇴! 보급권 +'+(MASSIVE_WAVE.reward[diffIndex]||MASSIVE_WAVE.reward[0]);p.itemNoticeTime=3}else if(time>=a.endsAt){w.active=null;p.itemNotice='대규모 웨이브 종료';p.itemNoticeTime=2}return}const due=massiveWaveTimes().find(t=>time>=t&&!w.done.includes(t));if(due===undefined)return;if(boss){if(time<due+60)return;w.done.push(due);return}w.done.push(due);if(time>due+30)return;const budget=massiveWaveBudget();w.active={id:w.done.length,left:budget,spawned:0,budget,angle:Math.random()*Math.PI*2,nextBatch:time,endsAt:time+MASSIVE_WAVE.timeout};p.itemNotice='대규모 이상체 웨이브 접근';p.itemNoticeTime=3;sound('blast');deviceVibrate([30,40,30])}

// ===== 30S-H FIELD SUPPLY OFFICER =====
// 보급관은 플레이어 아래쪽 반원에 등장한다 (위쪽은 HUD에 가려짐).
// 보급권: 이번 작전에서만 쓰는 재화. 계정 재화(크레딧 등)와 정산 크레딧(runCredits)을 건드리지 않는다.
// 처치 점수 90점마다 1장(기준 유형 기준), 보스 60점(최종 100점), 대규모 웨이브 전멸 5~8장.
// 15분 작전 약 3,200처치 기준 약 130장 → 전체 상품(172장)의 70% 정도만 살 수 있게 맞춤.
const FIELD_CURRENCY={per:90,points:{normal:1,runner:1,shade:1,tank:3,ward:3,elite:8},boss:60,finalBoss:100};
const FIELD_OFFICER={stay:45,reach:38,fracs:[.33,.74]};
const FIELD_OFFERS=[
{id:'med',name:'응급 처치 세트',desc:'체력 40% 회복',price:12,apply:()=>{p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.4)}},
{id:'drone',name:'회수 드론',desc:'맵의 경험치 즉시 회수',price:10,apply:()=>{let total=gems.reduce((n,g)=>n+g.value,0);p.xp+=total*xpMultiplier();gems.length=0}},
{id:'cell',name:'과부하 셀',desc:'15초간 스킬 재사용 15% 가속',price:18,apply:()=>{p.overdrive=Math.max(p.overdrive,15)}},
{id:'ration',name:'전투 식량',desc:'최대 체력 +15, 체력 15 회복',price:20,apply:()=>{p.maxHp+=15;p.hp=Math.min(p.maxHp,p.hp+15)}},
{id:'boost',name:'기동 부스터',desc:'이동 속도 +6%',price:22,apply:()=>{p.speed*=1.06}},
{id:'intel',name:'전술 분석 자료',desc:'다음 레벨 경험치 35% 획득',price:25,apply:()=>{p.xp+=p.next*.35}},
{id:'plating',name:'현장 장갑판',desc:'받는 피해 3% 감소',price:30,apply:()=>{p.itemArmor+=.03}},
{id:'fire',name:'화력 지원',desc:'기본 스킬 피해 +6%p',price:35,apply:()=>{p.damage+=CONFIG.damage*.06}}];
function fieldKey(){return runAudit?.id?'aiu-field-'+runAudit.id:''}
function fieldValidState(f){if(!f||typeof f!=='object'||!Number.isSafeInteger(f.earned)||!Number.isSafeInteger(f.spent)||f.earned<0||f.spent<0||f.spent>f.earned||!Array.isArray(f.ledger))return false;const ids=new Set();let sum=0;for(const x of f.ledger){const o=FIELD_OFFERS.find(q=>q.id===x?.id);if(!o||ids.has(o.id)||x.price!==o.price)return false;ids.add(o.id);sum+=o.price}return sum===f.spent}
function fieldInitRun(){p.field={points:0,earned:0,spent:0,bought:{},ledger:[],visits:[],officer:null,delta:0,deltaUntil:0};p.wave={done:[],active:null,cleared:0};fieldRestore()}
function fieldRestore(){const k=fieldKey();if(!k)return false;try{const f=JSON.parse(localGet(k)||'null');if(!f||f.run!==runAudit.id||!fieldValidState(f))return false;p.field.earned=f.earned;p.field.spent=f.spent;p.field.ledger=f.ledger.map(x=>({id:x.id,price:x.price,at:x.at}));for(const x of p.field.ledger)p.field.bought[x.id]=true;p.field.visits=Array.isArray(f.visits)?f.visits.filter(Number.isFinite):[];return true}catch(_){return false}}
function fieldSave(){const k=fieldKey();if(!k||!p?.field)return;localPut(k,JSON.stringify({run:runAudit.id,earned:p.field.earned,spent:p.field.spent,ledger:p.field.ledger,visits:p.field.visits}))}
function fieldClear(){const k=fieldKey();if(k)try{localStorage.removeItem(k)}catch(_){}}
function fieldBalance(){return p?.field?Math.max(0,p.field.earned-p.field.spent):0}
function fieldDelta(n){if(!p?.field)return;const now=performance.now();p.field.delta=now<p.field.deltaUntil&&Math.sign(p.field.delta)===Math.sign(n)?p.field.delta+n:n;p.field.deltaUntil=now+1200}// 획득과 사용은 합치지 않고 마지막 변화만 표시
function fieldGain(n){if(!p?.field||!Number.isSafeInteger(n)||n<=0)return;p.field.earned+=n;fieldDelta(n)}
function fieldKillPoints(e){if(!p?.field||e.wave)return;const pts=e.type==='boss'?(e.final?FIELD_CURRENCY.finalBoss:FIELD_CURRENCY.boss):FIELD_CURRENCY.points[e.xpClass||e.type]||1;p.field.points+=pts;const n=Math.floor(p.field.points/FIELD_CURRENCY.per);if(n>0){p.field.points-=n*FIELD_CURRENCY.per;fieldGain(n)}}
// 보스 ±20초와 웨이브 구간을 피해 가장 가까운 시점으로 옮긴다 (지우지 않음)
function fieldOfficerTimes(){const d=missionDuration(),marks=bossSchedule(),waves=massiveWaveTimes(),ok=t=>marks.every(m=>Math.abs(m-t)>=20)&&waves.every(w=>t<w-5||t>w+MASSIVE_WAVE.timeout);if(operationMode==='endless'){const c=[];for(let k=0;k<=Math.floor(time/300);k++)c.push(75+300*k);return c.filter(ok)}const c=operationMode==='rush'?[120]:FIELD_OFFICER.fracs.map(f=>Math.floor(d*f)),out=[];for(const x of c){const t=nearestSlot(x,25,d-30,ok);if(t!==null&&!out.includes(t))out.push(t)}return out}
function tickFieldOfficer(dt){const f=p.field;if(!f)return;if(f.officer){f.officer.left-=dt;if(f.officer.left<=0){f.officer=null;return}if(mode==='play'&&Math.hypot(f.officer.x-p.x,f.officer.y-p.y)<FIELD_OFFICER.reach)openFieldShop();return}const due=fieldOfficerTimes().find(t=>time>=t&&!f.visits.includes(t));if(due===undefined)return;f.visits.push(due);fieldSave();if(time>due+10)return;const a=Math.PI*(.1+Math.random()*.8);f.officer={x:p.x+Math.cos(a)*230,y:p.y+Math.sin(a)*230,left:FIELD_OFFICER.stay,at:due};p.itemNotice='현장 보급관 도착 ('+FIELD_OFFICER.stay+'초 대기)';p.itemNoticeTime=3}
function openFieldShop(){if(mode!=='play'||!p?.field?.officer)return;p.field.officer=null;touch=null;mode='fieldShop';renderFieldShop('')}
function buyFieldOffer(id){if(mode!=='fieldShop'||!p?.field)return {ok:false,reason:'closed'};const o=FIELD_OFFERS.find(x=>x.id===id);if(!o)return {ok:false,reason:'unknown'};if(p.field.bought[id])return {ok:false,reason:'sold'};if(fieldBalance()<o.price)return {ok:false,reason:'funds'};p.field.spent+=o.price;p.field.bought[id]=true;p.field.ledger.push({id,price:o.price,at:Math.floor(time)});fieldDelta(-o.price);o.apply();fieldSave();return {ok:true}}
function closeFieldShop(){if(mode!=='fieldShop')return;resumeCombatAfterChoice()}
function renderFieldShop(msg){if(mode!=='fieldShop')return;show('');const root=document.createElement('div');root.className='fieldShop';const head=document.createElement('div');head.className='fieldShopHead';head.innerHTML='<small>FIELD SUPPLY OFFICER</small><h2>현장 보급관</h2>';const bal=document.createElement('div');bal.className='fieldShopBalance';bal.innerHTML=resourceIcon('supplyPass')+'<div><small>사용 가능한 보급권</small><strong>'+fieldBalance()+'</strong></div><div><small>정산 예상</small><b>'+creditEstimate().toLocaleString('ko-KR')+' CR</b></div>';const note=document.createElement('p');note.className='fieldShopNote';note.textContent=msg||'상품마다 1회 구매할 수 있습니다. 보급권은 이번 작전에서만 사용됩니다.';root.append(head,bal,note);const list=document.createElement('div');list.className='fieldShopList';for(const o of FIELD_OFFERS){const sold=!!p.field.bought[o.id],poor=fieldBalance()<o.price;const b=document.createElement('button');b.className='fieldOffer'+(sold?' sold':'');b.disabled=sold||poor;b.innerHTML='<b></b><small></small><span class="fieldOfferFoot"><span class="fieldCount"></span><span class="fieldPrice">'+resourceIcon('supplyPass')+'<em></em></span></span>';b.querySelector('b').textContent=o.name;b.querySelector('small').textContent=o.desc;b.querySelector('.fieldCount').textContent='구매 '+(sold?1:0)+' / 1';b.querySelector('em').textContent=sold?'완료':String(o.price);b.onclick=()=>{b.disabled=true;const r=buyFieldOffer(o.id);sound(r.ok?'level':'hurt');renderFieldShop(r.ok?o.name+' 구매 완료':r.reason==='funds'?'보급권이 부족합니다':r.reason==='sold'?'이미 구매한 상품입니다':'구매할 수 없습니다')};list.append(b)}root.append(list);const back=document.createElement('button');back.className='primary fieldShopBack';back.textContent='작전 복귀';back.onclick=closeFieldShop;root.append(back);panel.append(root)}
function drawFieldOfficer(){const o=p?.field?.officer;if(!o)return;if(visible(o.x,o.y,40)){ctx.save();ctx.translate(o.x,o.y);const k=.5+.5*Math.sin(time*4);ctx.strokeStyle='rgba(127,216,200,'+(.35+.4*k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,FIELD_OFFICER.reach,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#173832';ctx.strokeStyle='#7fd8c8';ctx.lineWidth=2;ctx.fillRect(-13,-13,26,26);ctx.strokeRect(-13,-13,26,26);ctx.fillStyle='#7fd8c8';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('보급',0,1);ctx.font='bold 11px system-ui';ctx.strokeStyle='#10131e';ctx.lineWidth=4;const t='현장 보급관 '+Math.ceil(o.left)+'초';ctx.strokeText(t,0,-24);ctx.fillText(t,0,-24);ctx.restore()}}
function drawFieldOfficerDirection(){const o=p?.field?.officer;if(mode!=='play'||!o)return;const dx=(o.x-p.x)*cameraZoom,dy=(o.y-p.y)*cameraZoom;if(Math.abs(dx)<W/2-24&&Math.abs(dy)<H/2-24)return;const cx=W/2,cy=H/2,top=Math.min(H/2-12,Math.max(52,hudCover+26)),k=Math.min(dx>0?(W-42-cx)/dx:dx<0?(42-cx)/dx:Infinity,dy>0?(H-72-cy)/dy:dy<0?(top-cy)/dy:Infinity);if(!Number.isFinite(k)||k<0)return;ctx.save();ctx.translate(cx+dx*k,cy+dy*k);ctx.fillStyle='#14302be8';ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.rotate(Math.atan2(dy,dx));ctx.fillStyle='#7fd8c8';ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-7);ctx.lineTo(-3,0);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.restore()}
// ===== 30S-I COMBAT CURRENCY HUD =====
function renderFieldCurrencyHud(){const el=document.querySelector('#fieldCurrency');if(!el||!p?.field)return;el.querySelector('.fieldAmount').textContent=fieldBalance().toLocaleString('ko-KR');const d=el.querySelector('.fieldDelta'),live=performance.now()<p.field.deltaUntil&&p.field.delta;d.textContent=live?(p.field.delta>0?'+':'−')+Math.abs(p.field.delta):'';d.className='fieldDelta'+(live?(p.field.delta>0?' up':' down'):'');el.classList.toggle('pulse',!!live)}"""
rep('\nconst ENV_OBJECT_CAP=3', MODULE + '\nconst ENV_OBJECT_CAP=3', '모듈 삽입 위치')

# 30S-E 보완: 원뿔 판정 도우미
rep('function hitBreakableLine(x,y,x2,y2,width,n){',
    "function hitBreakableCone(x,y,angle,half,reach,n){for(const o of p.breakables||[]){if(o.hp<=0)continue;const dx=o.x-x,dy=o.y-y,d=Math.hypot(dx,dy);if(d>reach+o.r)continue;const a=Math.atan2(dy,dx)-angle;if(d<=o.r||Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<=half+Math.asin(Math.min(1,o.r/Math.max(d,1))))damageBreakable(o,n)}}\n"
    'function hitBreakableLine(x,y,x2,y2,width,n){', '원뿔 판정 도우미')

# ---------------------------------------------------------------------------
# 경험치·드롭·정예 상자: 기준 유형(dropClass/xpClass) 사용
# ---------------------------------------------------------------------------
rep("function enemyXp(e){const base=e.type==='boss'?(e.final?100:60):e.elite?12:e.type==='tank'?6:e.type==='ward'?7:e.type==='shade'?5:e.type==='runner'?3:1;",
    "function enemyXp(e){const k=e.xpClass||(e.elite?'elite':e.type),base=e.type==='boss'?(e.final?100:60):k==='elite'?12:k==='tank'?6:k==='ward'?7:k==='shade'?5:k==='runner'?3:1;",
    '경험치 기준 유형')
rep("const policy=fieldDropPolicy(),chance=e.elite?policy.elite:e.type==='tank'||e.type==='ward'?policy.heavy:policy.normal;if(Math.random()>=chance)return;const gear=Math.random()<policy.gear[e.elite?1:0];",
    "const dc=e.dropClass||(e.elite?'elite':e.type==='tank'||e.type==='ward'?'heavy':'normal');if(dc==='none')return;const policy=fieldDropPolicy(),chance=dc==='elite'?policy.elite:dc==='heavy'?policy.heavy:policy.normal;if(Math.random()>=chance)return;const gear=Math.random()<policy.gear[dc==='elite'?1:0];",
    '드롭 기준 유형')
rep("else {if(e.elite&&chests.filter(c=>!c.source&&!c.artifact).length<3",
    "else {if(e.elite&&(e.dropClass||'elite')==='elite'&&chests.filter(c=>!c.source&&!c.artifact).length<3",
    '정예 상자 기준 유형')

# 처치 → 보급권 점수
rep("kills++;if(kills%25===0&&p.hp<p.maxHp", "kills++;fieldKillPoints(e);if(kills%25===0&&p.hp<p.maxHp", '처치 보급권')

# 공격 압박
rep("if(e.specialCd<=0){e.specialCd=5;e.rush=.55}", "if(e.specialCd<=0){e.specialCd=5/(DIFF[diffIndex].pressure||1);e.rush=.55}", '질주형 압박')
rep("if(e.specialCd<=0){e.specialCd=7;hazard(e.x,e.y,55,1.25,8*DIFF[diffIndex].scale,{owner:e})}",
    "if(e.specialCd<=0){e.specialCd=7/(DIFF[diffIndex].pressure||1);hazard(e.x,e.y,55,1.25,8*DIFF[diffIndex].scale,{owner:e})}", '정예 압박')

# 출현: 난이도 출현 배율, 웨이브 중에는 일반 출현 중지
rep("spawn-=dt;while(spawn<=0){addEnemy();spawn+=spawnInterval(time,missionDuration(),DIFF[diffIndex].scale*",
    "spawn-=dt;while(spawn<=0){if(!massiveWaveActive())addEnemy();spawn+=spawnInterval(time,missionDuration(),(DIFF[diffIndex].spawn||DIFF[diffIndex].scale)*",
    '출현 배율')
rep("if(k==='swarm'){for(let i=0;i<8;i++)addEnemy()}", "if(k==='swarm'&&!massiveWaveActive()){for(let i=0;i<8;i++)addEnemy()}", '군집 기믹 중복 방지')

# 업데이트 루프, 작전 초기화, 그리기, 종료
rep("stageEnvironment(dt);tickBreakables();", "stageEnvironment(dt);tickBreakables();tickMassiveWave();tickFieldOfficer(dt);", '업데이트 연결')
rep("p.breakables=[];p.nextBreakable=20;", "p.breakables=[];p.nextBreakable=20;fieldInitRun();", '작전 초기화')
rep("drawBreakables();for(const h of hazards){", "drawBreakables();drawFieldOfficer();for(const h of hazards){", '보급관 그리기')
rep("drawArtifactDirection();if(last-hudAt<100)return;", "drawArtifactDirection();drawFieldOfficerDirection();if(last-hudAt<100)return;", '보급관 방향 표시')
rep("function end(win){if(mode==='end')return;", "function end(win){if(mode==='end')return;fieldClear();", '종료 시 보급권 기록 삭제')

# 휴대폰 뒤로가기: 보급관 화면은 닫고 전투 복귀
rep("if(mode==='level'||mode==='chest'||mode==='trait'||mode==='artifact')return 'handled';",
    "if(mode==='fieldShop'){closeFieldShop();return 'handled'}\n if(mode==='level'||mode==='chest'||mode==='trait'||mode==='artifact')return 'handled';", '뒤로가기')

# 30S-I HUD
rep('<div id="creditHud" style="display:flex;justify-content:flex-end;gap:6px;align-items:center;font-size:12px;color:#e8c783;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #11131d"><span id="creditDelta"></span><span id="creditTotal">예상 0 CR</span></div>',
    '<div id="creditHud" style="display:flex;justify-content:flex-end;gap:6px;align-items:center;font-size:12px;color:#e8c783;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #11131d"><span id="fieldCurrency" title="보급권: 현장 보급관에서 사용"><span class="fieldIcon"></span><span class="fieldLabel">보급권</span><b class="fieldAmount">0</b><span class="fieldDelta"></span></span><span id="creditDelta"></span><span id="creditTotal">정산 예상 0 CR</span></div>',
    'HUD 요소 (본 화면 + BLACK LAB 샌드박스)', count=2)
rep("total.textContent='예상 '+cr.toLocaleString('ko-KR')+' CR';", "total.textContent='정산 예상 '+cr.toLocaleString('ko-KR')+' CR';renderFieldCurrencyHud();", 'HUD 갱신')
rep("const RESOURCE_UI={credits:",
    "const RESOURCE_UI={supplyPass:['보급권','#7fd8c8','<path d=\"M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4Z\"/><path d=\"M9 10h6M9 14h4\"/>'],credits:",
    '보급권 아이콘')
rep("\n</style><canvas id=\"game\"></canvas>",
    "\n#fieldCurrency{margin-right:auto;display:inline-flex;align-items:center;gap:4px;padding:2px 7px 2px 3px;border:1px solid #2f6b62;border-radius:999px;background:#10231fcc;color:#9fe6d8;transition:box-shadow .2s}"
    "#fieldCurrency.pulse{box-shadow:0 0 0 2px #7fd8c855}#fieldCurrency .fieldIcon{display:inline-grid;width:16px;height:16px;place-items:center;color:#7fd8c8}#fieldCurrency .fieldIcon svg{width:14px;height:14px}"
    "#fieldCurrency .fieldLabel{font-size:11px;color:#8fcabe}#fieldCurrency .fieldAmount{min-width:1.5em;text-align:right}#fieldCurrency .fieldDelta{font-size:11px;font-weight:700}#fieldCurrency .fieldDelta.up{color:#7fe0c6}#fieldCurrency .fieldDelta.down{color:#ff9a9a}"
    "@media(max-width:360px){#fieldCurrency .fieldLabel{display:none}}"
    "#panel .fieldShop{display:grid;gap:10px}#panel .fieldShopHead small{color:#7fd8c8;letter-spacing:.08em;font-size:11px}#panel .fieldShopHead h2{margin:2px 0 0}"
    "#panel .fieldShopBalance{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px;border:1px solid #2f6b62;border-radius:10px;background:#122420}"
    "#panel .fieldShopBalance small{display:block;font-size:11px;color:#a9c9c2}#panel .fieldShopBalance strong{font-size:22px;color:#9fe6d8;font-variant-numeric:tabular-nums}#panel .fieldShopBalance b{color:#e8c783;font-variant-numeric:tabular-nums;font-size:13px}"
    "#panel .fieldShopNote{margin:0;font-size:12px;color:#c2c9d6;word-break:keep-all;line-height:1.5}#panel .fieldOffer b,#panel .fieldOffer small{word-break:keep-all}#panel .fieldShopList{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}"
    "#panel .fieldOffer{display:grid;gap:4px;text-align:left;padding:10px;min-height:86px}#panel .fieldOffer small{font-size:11px;line-height:1.4;color:#c2c5d4}#panel .fieldOffer.sold{opacity:.55}"
    "#panel .fieldOfferFoot{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:auto}#panel .fieldCount{font-size:11px;color:#9aa3b5;font-variant-numeric:tabular-nums;white-space:nowrap}#panel .fieldOffer.sold .fieldCount{color:#7fd8c8}"
    "#panel .fieldPrice{display:flex;align-items:center;gap:5px;color:#9fe6d8;font-variant-numeric:tabular-nums}#panel .fieldPrice .resourceIcon{width:20px;height:20px;border-radius:5px}#panel .fieldPrice .resourceIcon svg{width:15px;height:15px}#panel .fieldPrice em{font-style:normal;font-weight:700}"
    "@media(max-width:340px){#panel .fieldShopList{grid-template-columns:1fr}}\n</style><canvas id=\"game\"></canvas>",
    'CSS')
# HUD 아이콘은 정의된 아이콘 그대로 (SVG만 꺼내서 HUD 크기로)
rep("function renderFieldCurrencyHud(){const el=document.querySelector('#fieldCurrency');if(!el||!p?.field)return;",
    "function renderFieldCurrencyHud(){const el=document.querySelector('#fieldCurrency');if(!el||!p?.field)return;const ic=el.querySelector('.fieldIcon');if(ic&&!ic.firstChild)ic.innerHTML='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">'+RESOURCE_UI.supplyPass[2]+'</svg>';",
    'HUD 아이콘')

# ---------------------------------------------------------------------------
# 30S-E 보완: 환경 오브젝트에 닿지 않던 공격 판정
# ---------------------------------------------------------------------------
rep("for(const e of targets)strike(e,f.base);if(!hit.length)return false;effect('beam',p.x,p.y,0,c,{x2:p.x+ux*reach,y2:p.y+uy*reach})",
    "for(const e of targets)strike(e,f.base);if(!hit.length)return false;if(f.shape==='beam')hitBreakableLine(p.x,p.y,p.x+ux*reach,p.y+uy*reach,24,f.base*power);else hitBreakableCone(p.x,p.y,Math.atan2(uy,ux),Math.atan(.42),reach,f.base*power);effect('beam',p.x,p.y,0,c,{x2:p.x+ux*reach,y2:p.y+uy*reach})",
    '융합 직선·원뿔')
rep("strike(e,f.base,f.mechanic==='armor'?{pierceArmor:Math.min(.65,.45*boost)}:{});if(!hit.length)return false;",
    "strike(e,f.base,f.mechanic==='armor'?{pierceArmor:Math.min(.65,.45*boost)}:{});if(!hit.length)return false;hitBreakableArea(cx,cy,rad,f.base*power);",
    '융합 원형')
rep("for(const q of hits)damage(q.e,46*power*(1+.4*m.extra)*(q.d<90*r?1.2:1),c);",
    "for(const q of hits)damage(q.e,46*power*(1+.4*m.extra)*(q.d<90*r?1.2:1),c);hitBreakableCone(p.x,p.y,Math.atan2(dy,dx),Math.acos(.65),reach,46*power);",
    '레퀴엠 원뿔')
rep("case 'reaper':{let rad=115*r;if(!nearby(rad))return false;",
    "case 'reaper':{let rad=115*r;if(!nearby(rad))return false;hitBreakableArea(p.x,p.y,rad,44*power);",
    '리퍼 원형')
rep("case 'bolt':{let rad=85*r;damage(target,36*power,c,{shieldMult:1.5});",
    "case 'bolt':{let rad=85*r;damage(target,36*power,c,{shieldMult:1.5});hitBreakableArea(target.x,target.y,rad,27*power);",
    '번개 서명 범위')

open(path, 'w', encoding='utf-8').write(s)
print('적용 완료')
