/* 스킬 연출 시안 실험실: 무기를 골라 바로 쏴 보고, 기존/신규를 번갈아 비교 */
(()=>{
const SK=window.AIU_SKILL_FX;if(!SK)return;
const ORDER=['rifle','bolt','fire','flame','ice','blade','gravity','shield','halo','scan','break','echo','anchor'];
let cur='fire',evo=false,lvl=1;
const ALTW={},PICK={};
const vname=id=>SK.v[id]==='off'?'기존 연출':PICK[id]&&SK.v[id]===PICK[id][0]?PICK[id][1]:SK.v[id]==='B'?'1차 시안':ALTW[id]?.[SK.v[id]]||'신규 연출';
const el=document.createElement('div');el.id='skLab';
el.innerHTML=`<style>
#skLab{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9500;background:rgba(10,8,16,.93);border:1px solid #4b3a63;border-radius:14px;padding:8px;color:#efe7f7;font:600 12px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;box-shadow:0 6px 24px #0008}
#skLab .grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
#skLab button{all:unset;box-sizing:border-box;display:block;text-align:center;border:1px solid #3d3150;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:7px 2px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;cursor:pointer}
#skLab button.on{background:#c7a0ff;color:#160f22;border-color:#c7a0ff}
#skLab .row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:6px}
#skLab .row button{background:#2a2140;color:#fff;padding:8px 2px}
#skLab .row button.on{background:#c7a0ff;color:#160f22;border-color:#c7a0ff}
#skLab .hide{position:absolute;right:8px;top:-28px;padding:5px 12px;background:#1c1628}
#skLab.min .body{display:none}
#skLab .cap{color:#b9a6d6;font-size:11px;margin:0 2px 5px}
</style><button class="hide">접기</button><div class="body"></div>`;
document.body.append(el);const body=el.querySelector('.body');
function equip(id){cur=id;SK.labFree=false;if(typeof fcur!=='undefined'&&fcur){fcur=null;try{frender()}catch(_){}}if(typeof p==='undefined'||!p)return;p.weapons={[id]:lvl};p.cooldowns={[id]:0};p.evolved=evo?{[id]:true}:{};p.flameStream=null;p.traitsChosen={};if(trait>=0&&HAS.includes(id))p.traitsChosen[id]=trait;render()}
function render(){body.innerHTML='';
  const cap=document.createElement('div');cap.className='cap';cap.textContent=`${WEAPONS[cur].name}${HAS.includes(cur)&&trait>=0?'  /  '+SKILL_TRAITS[cur][trait][0]:''}  /  ${vname(cur)}  /  ${evo?'진화':'Lv'+lvl}`;body.append(cap);
  const g=document.createElement('div');g.className='grid';
  for(const id of ORDER){const b=document.createElement('button');b.textContent=WEAPONS[id].name;if(id===cur)b.className='on';b.onclick=ev=>{ev.stopPropagation();equip(id)};g.append(b)}
  body.append(g);
  let r=document.createElement('div');r.className='row';
  const mk=(t,fn,on)=>{const b=document.createElement('button');b.textContent=t;if(on)b.className='on';b.onclick=ev=>{ev.stopPropagation();fn();render()};(r).append(b)};
  if(ALTW[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('1차',()=>{SK.v[cur]='B'},SK.v[cur]==='B');mk('C안',()=>{SK.v[cur]='C'},SK.v[cur]==='C');mk('D안',()=>{SK.v[cur]='D'},SK.v[cur]==='D');body.append(r);r=document.createElement('div');r.className='row'}
  else if(PICK[cur]){mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]=PICK[cur][0]},SK.v[cur]===PICK[cur][0])}
  else{mk('기존',()=>{SK.v[cur]='off'},SK.v[cur]==='off');mk('손질본',()=>{SK.v[cur]='B'},SK.v[cur]!=='off')}
  mk('적 몰려오기',()=>{if(mode!=='play')return;for(let i=0;i<26;i++){try{addEnemy()}catch(_){}}for(const e of enemies.slice(-26)){const a=Math.random()*6.28,d=110+Math.random()*130;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d}});
  if(HAS.includes(cur)){body.append(r);r=document.createElement('div');r.className='row';mk('갈래 없음',()=>SK.trait(-1),trait<0);SKILL_TRAITS[cur].forEach((t,i)=>mk(t[0],()=>SK.trait(i),trait===i))}
  body.append(r);r=document.createElement('div');r.className='row';for(const[t,l,e]of[['Lv1',1,false],['Lv5',5,false],['Lv8',8,false],['진화',8,true]])mk(t,()=>{lvl=l;evo=e;equip(cur)},lvl===l&&evo===e);body.append(r)}
/* 진화 갈래(전술 특성) 고르기: Lv5부터 적용되는 실제 게임 규칙 */
let trait=-1;const HAS=['rifle','fire','bolt','break','flame','anchor','ice','blade','gravity','shield','halo','scan','echo'];
SK.trait=i=>{trait=i;if(i>=0&&lvl<5)lvl=5;equip(cur)};SK.rifleTrait=SK.trait;
el.querySelector('.hide').onclick=ev=>{ev.stopPropagation();el.classList.toggle('min');ev.target.textContent=el.classList.contains('min')?'펼치기':'접기'};
render();
async function boot(){try{
  agentIndex=Math.max(0,AGENTS.findIndex(a=>a.id==='nightfall'));
  if(!progression.owned.includes(AGENTS[agentIndex].id))progression.owned.push(AGENTS[agentIndex].id);
  stageOpen=()=>true;stageIndex=2;mode='setup';visual.autoLevel=true;
  await start();
  if(p){p.hp=p.maxHp=999999;p.damage*=2.2;p.xp=0;p.next=1e9}
  equip(cur);
}catch(err){console.warn('boot',err)}}
/* 몬스터 스킬 시안: 스테이지(챕터 4개 × 5개)를 고르고 보스 패턴을 깔아 봄 */
{const box=document.createElement('div');box.style.cssText='margin-top:6px;padding-top:6px;border-top:1px solid #4a3d63';box.innerHTML='<div style="font-size:11px;color:#e5c17d;margin-bottom:4px">몬스터 스킬 시안 (스테이지별)</div>';const sel=document.createElement('select');sel.style.cssText='width:100%;margin-bottom:5px;background:#16142a;color:#eee;border:1px solid #5d4c7a;padding:5px;font-size:12px';const CH=['CH.01 최초의 블랙아웃','CH.02 침식의 확산','CH.03 도시의 종말','CH.04 현실의 경계'];STAGES.slice(0,20).forEach((st,i)=>{const o=document.createElement('option');o.value=i;o.textContent=CH[i/5|0].slice(0,5)+' / '+(i%5+1)+' '+st.name;sel.append(o)});sel.onclick=ev=>ev.stopPropagation();sel.onchange=()=>{SK.hzStyle=-1;SK.hzStage=+sel.value};SK.hzStage=0;box.append(sel);const r2=document.createElement('div');r2.className='row';r2.style.flexWrap='wrap';box.append(r2);let cnt=0;const lab=document.createElement('div');lab.style.cssText='font-size:11px;color:#cdbfe6;margin-top:4px';for(const[t,ph]of[['보스 공격',false],['2페이즈 공격',true]]){const b=document.createElement('button');b.textContent=t;b.onclick=ev=>{ev.stopPropagation();cnt++;lab.textContent=(SK.labBoss(+sel.value,cnt,ph)||'')+' ('+cnt+'번째)'};r2.append(b)}sel.addEventListener('change',()=>{cnt=0});box.append(lab);el.append(box)}
SK.boot=boot;SK.labEquip=(id,e,l)=>{if(e!==undefined)evo=!!e;if(l)lvl=l;equip(id)};
// 레벨업 선택창이 무기를 바꾸지 않게 매 순간 고른 무기로 고정
setInterval(()=>{try{if(SK.labFree)return;if(mode==='play'&&p&&(Object.keys(p.weapons).join()!==cur||p.weapons[cur]!==lvl||Object.keys(p.fusions||{}).length)){p.fusions={};equip(cur)}if(p&&p.next<1e9){p.next=1e9}}catch(_){}},400);
let tries=0;const kick=setInterval(()=>{tries++;/* 2026-12-07 시작 화면이 터치를 기다리므로 실험실에서는 자동으로 넘김 */try{const bt=document.querySelector('#aiuBoot');if(bt&&bt.classList.contains('ready'))bt.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}catch(_){}if(typeof mode!=='undefined'&&mode==='play'&&p){if(tries>6)clearInterval(kick);return}if(tries>20){clearInterval(kick);return}boot()},900);

/* 융합 스킬 시안(2026-12-06): 기본 융합 9종을 골라 바로 쏴 보기 */
const FUS=[...Object.keys(FUSIONS),...Object.keys(typeof EXTENDED_FUSIONS!=='undefined'?EXTENDED_FUSIONS:{}),...Object.keys(typeof TRIPLE_FUSIONS!=='undefined'?TRIPLE_FUSIONS:{})].filter((v,i,a)=>a.indexOf(v)===i);let fcur=null,fawake=false;
SK.labFusion=(id,aw=false)=>{fcur=id;fawake=aw;SK.labFree=true;if(typeof p==='undefined'||!p)return;const f=FUSIONS[id]||EXTENDED_FUSIONS[id]||TRIPLE_FUSIONS[id];p.weapons={};p.mods={};p.evolved={};p.traitsChosen={};p.flameStream=null;p.fusions={[id]:8};p.cooldowns={[id]:0};p.fusionMods={[id]:{}};p.fusionInherited={[id]:{damage:1.3,range:1.1,cool:.85,extra:2,duration:.5,pull:.2,branches:[0,0]}};p.awakened=aw?{[id]:true}:{};p.locked={};frender()};
const fel=document.createElement('div');fel.id='fuLab';fel.innerHTML='<style>#fuLab{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:9500;background:rgba(10,8,16,.93);border:1px solid #4b3a63;border-radius:14px;padding:6px;font:700 11px -apple-system,"Noto Sans KR",sans-serif;color:#efe7f7}#fuLab .g{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px;max-height:150px;overflow:auto}#fuLab button{all:unset;box-sizing:border-box;text-align:center;border:1px solid #3d3150;background:#1c1628;color:#d9cfe8;border-radius:8px;padding:6px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}#fuLab button.on{background:#ffc98a;color:#1a1008;border-color:#ffc98a}#fuLab .t{margin:0 2px 4px;color:#ffd9a8}</style><div class="t">융합 스킬</div><div class="g"></div>';
document.body.append(fel);const fg=fel.querySelector('.g');
function frender(){fg.innerHTML='';for(const id of FUS){const b=document.createElement('button');b.textContent=(FUSIONS[id]||EXTENDED_FUSIONS[id]||TRIPLE_FUSIONS[id]).name;if(id===fcur)b.className='on';b.onclick=ev=>{ev.stopPropagation();SK.labFusion(id,fawake)};fg.append(b)}const a=document.createElement('button');a.textContent=fawake?'각성 켬':'각성 끔';if(fawake)a.className='on';a.onclick=ev=>{ev.stopPropagation();if(fcur)SK.labFusion(fcur,!fawake);else{fawake=!fawake;frender()}};fg.append(a)}
frender();

/* 확인할 스킬만(2026-12-06 제작자 요청): 무기 13종, 융합 34종 패널을 숨기고 지금 확인할 견본만 보여 줌 */
const FOCUS=[['b_1','반향탄','융합'],['b_2','락온','융합'],['b_3','소이 연사','융합'],['b_4','심판 광륜','융합'],['b_5','울림 성역','융합'],['b_6','역습 강타','융합'],['b_7','정화의 채찍','융합'],['b_8','프리즘','융합'],['b_9','천뢰 강림','융합'],['b_10','사냥 궤도','융합'],['b_11','소나','융합'],['b_12','정전 신호','융합'],['b_13','파일드라이버','융합'],['b_14','동토 균열','융합'],['b_15','파편 난사','융합'],['b_16','공진 전류','융합'],['b_17','중력파','융합'],['b_18','유령 신호','융합'],['b_19','쇳물 낙하','융합'],['b_20','네이팜','융합'],['b_21','플라즈마','융합'],['b_22','해구','융합'],['b_23','고래 울음','융합'],['b_24','빙하 해일','융합'],['b_25','벙커 버스터','융합'],['b_26','연쇄 화폭','융합'],['b_27','집속탄','융합'],['b_28','방전 방패','융합'],['b_29','뇌명','융합'],['b_30','빙뢰','융합'],['b_31','고드름 저격','융합'],['b_32','결빙 닻','융합'],['b_33','서리 표식','융합'],['b_34','작열 참격','융합'],['b_35','공간 붕괴','융합'],['b_36','섬광 발도','융합'],['b_37','중압 강타','융합'],['b_38','공허 파동','융합'],['b_39','블랙 앵커','융합']];let fsel='b_1',sgLv=4;  // 현재 실험: 갈래 융합 39종(2026-12-09)
let flT=null;function fset(k){fsel=k;if(flT){clearInterval(flT);flT=null}if(k.startsWith('b_')){SK.labFree=true;if(typeof p!=='undefined'&&p){p.weapons={};p.fusions={};p.flameStream=null}const go=()=>{try{if(mode==='play'&&p)window.__brFu[+k.slice(2)]()}catch(e){console.warn(e)}};go();flT=setInterval(go,2600);ffr();return}if(k.startsWith('u_')){SK.labFusion(k.slice(2),false);ffr();return}if(/^L[1-4]$/.test(k)){sgLv=+k[1];fsel=window.__sgSel||'g_vesper';k=fsel}if(k.startsWith('g_')){window.__sgSel=k;SK.labFree=true;if(typeof p!=='undefined'&&p){p.weapons={};p.fusions={}}const go=()=>{try{if(mode==='play'&&p&&!window.__noAuto)window.__sgCast[k.slice(2)](sgLv)}catch(e){console.warn(e)}};go();flT=setInterval(go,1900);ffr();return}if(k[0]==='f'&&(k.length===2||k.startsWith('fJ')||k.startsWith('fK')||k.startsWith('fW'))){SK.labFree=true;if(typeof p!=='undefined'&&p){p.weapons={};p.fusions={};p.flameStream=null}const go=()=>{try{if(mode==='play'&&p)window.__flCast[k.slice(1)]()}catch(e){console.warn(e)}};go();flT=setInterval(go,k.startsWith('fW')?(/3$/.test(k)?3600:2600):k.startsWith('fJ')?(/3$/.test(k)?3200:2400):({A:3400,C:2800,D:3800,E:2400,F:1700,G:2200,H:2400,I:1500,J:1900}[k[1]]||1700));ffr();return}if(k==='flame'){SK.labFree=false;cur='flame';trait=-1;lvl=8;evo=false;equip('flame');ffr();return}if(k==='bevo'){SK.labFree=false;cur='blade';trait=1;lvl=8;evo=true;equip('blade')}else if(k[0]==='h'&&k.length===3){window.HELLV=k[1];const st=k[2];if(st==='1')SK.labFusion('infernalblade',false);else SK.labFusion('thermite',st==='3')}else if(k==='infernalblade')SK.labFusion('infernalblade',false);else if(k==='thermite')SK.labFusion('thermite',false);else SK.labFusion('thermite',true);ffr()}
const fo=document.createElement('div');fo.id='focusLab';fo.innerHTML='<style>#skLab,#fuLab,#agentModeBtn{display:none!important}#focusLab{position:fixed;left:0;right:0;bottom:0;z-index:9600;background:linear-gradient(to bottom,rgba(8,6,14,0),rgba(8,6,14,.92) 18px);padding:18px 8px calc(8px + env(safe-area-inset-bottom,0px));font:700 13px -apple-system,"Noto Sans KR",sans-serif;color:#efe7f7}#focusLab .t{display:none}#focusLab .g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;max-height:24vh;overflow-y:auto}#focusLab button{all:unset;box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;background:#1c1628;color:#d9cfe8;border-radius:9px;padding:9px 2px;cursor:pointer;line-height:1.2}#focusLab button small{display:none}#focusLab button.on{background:#ffc98a;color:#1a1008}#focusLab button em{display:flex;justify-content:center;gap:3px;margin-bottom:3px}#focusLab button em img{width:18px;height:18px;border-radius:4px}#focusLab .hd{display:flex;flex-direction:column;align-items:center;gap:4px;margin:0 0 8px}#focusLab .hd b{font-size:19px;color:#ffd38a}#focusLab .hd span{display:flex;align-items:center;gap:6px;font-size:13px;color:#d8d0ea}#focusLab .hd img{width:24px;height:24px;border-radius:5px}#focusLab .hd i{font-style:normal;color:#8f86a6;margin:0 4px}</style><div class="hd"></div><div class="g"></div>';
document.body.append(fo);const fog=fo.querySelector('.g'),hd=fo.querySelector('.hd');
const BRMAT={"1": ["rifle", "도탄 사격", "echo", "반향 파동"], "2": ["rifle", "조준 저격", "scan", "탐지 파동"], "3": ["rifle", "연발 저격", "fire", "화염탄"], "4": ["shield", "심판의 빛", "halo", "광휘 파동"], "5": ["shield", "성역 선포", "echo", "반향 파동"], "6": ["shield", "반격 전술", "break", "파쇄 강타"], "7": ["halo", "정화 광휘", "flame", "화염 채찍"], "8": ["halo", "확산 광휘", "echo", "반향 파동"], "9": ["halo", "광휘 강림", "bolt", "연쇄 번개"], "10": ["scan", "탐지 선회", "blade", "차원 검격"], "11": ["scan", "광역 탐지", "echo", "반향 파동"], "12": ["scan", "교란 신호", "bolt", "연쇄 번개"], "13": ["break", "집중 파쇄", "anchor", "닻 강타"], "14": ["break", "지면 균열", "ice", "빙결 파동"], "15": ["break", "파편 사출", "rifle", "정밀 사격"], "16": ["echo", "증폭 반향", "bolt", "연쇄 번개"], "17": ["echo", "광역 공명", "gravity", "중력구체"], "18": ["echo", "잔향 교란", "scan", "탐지 파동"], "19": ["flame", "멜트", "anchor", "닻 강타"], "20": ["flame", "파이어스톰", "fire", "화염탄"], "21": ["flame", "컴버션", "bolt", "연쇄 번개"], "22": ["anchor", "수압 붕괴", "gravity", "중력구체"], "23": ["anchor", "심해 파동", "echo", "반향 파동"], "24": ["anchor", "해일", "ice", "빙결 파동"], "25": ["fire", "고폭 탄두", "break", "파쇄 강타"], "26": ["fire", "확산 폭발", "flame", "화염 채찍"], "27": ["fire", "분열 폭탄", "scan", "탐지 파동"], "28": ["bolt", "고전압", "shield", "방패 충격"], "29": ["bolt", "전도 확장", "echo", "반향 파동"], "30": ["bolt", "낙뢰 폭풍", "ice", "빙결 파동"], "31": ["ice", "빙창 낙하", "rifle", "정밀 사격"], "32": ["ice", "서리 확산", "anchor", "닻 강타"], "33": ["ice", "극저온 제어", "scan", "탐지 파동"], "34": ["blade", "섬멸 검격", "fire", "화염탄"], "35": ["blade", "공간 절단", "gravity", "중력구체"], "36": ["blade", "차원 발도", "halo", "광휘 파동"], "37": ["gravity", "중력 압축", "break", "파쇄 강타"], "38": ["gravity", "중력 확장", "echo", "반향 파동"], "39": ["gravity", "중력 구속", "anchor", "닻 강타"]};const ic=id=>{try{const u=WEAPON_ICONS[id];return u?'<img src="'+u+'">':''}catch(_){return ''}};function ffr(){fog.innerHTML='';const n=+String(fsel).slice(2),m=BRMAT[n],f=FOCUS.find(v=>v[0]===fsel);hd.innerHTML=m?'<b>'+f[1]+'</b><span>'+ic(m[0])+m[1]+'<i>+</i>'+ic(m[2])+m[3]+'</span>':'';for(const [k,nm] of FOCUS){const q=BRMAT[+k.slice(2)],b=document.createElement('button');b.innerHTML='<em>'+ic(q[0])+ic(q[2])+'</em>'+nm;if(k===fsel)b.className='on';b.onclick=ev=>{ev.stopPropagation();fset(k)};fog.append(b)}}
ffr();
const fwait=setInterval(()=>{if(typeof p!=='undefined'&&p&&typeof mode!=='undefined'&&mode==='play'){clearInterval(fwait);fset(fsel)}},400);
})();

// ===== 2026-12-07 요원 그리기 시안(실험실 전용): '현재(매 프레임 점 찍기)' / '미리 그린 걸음(녹화한 그림 다시 쓰기)' =====
// 미리 그린 걸음: 요원이 실제로 걸을 때 만들어지는 그림을 걸음 위치(24칸), 걷는 정도(2단계), 몸 방향(3단계), 서 있을 때 숨(16칸)별로 한 장씩 녹화해 두고,
// 같은 칸이 오면 다시 찍지 않고 녹화한 그림을 붙임(그래픽 장치가 그림만 붙이므로 가벼움). 공격 자세는 쓰지 않고 걷는 자세로 그림(제작자: 공격 모션은 없어도 됨)
(function(){if(typeof fieldRaster!=='function'||typeof operativePose!=='function')return;
  const liveRaster=fieldRaster;let agMode='live',hits=0,miss=0;const BK=new Map();
  const frac=v=>v-Math.floor(v);
  function key(rig,b){const s=operativePose(),row=rig.row,st=stageIndex;const w=b.w;
    if(w<.25){const rate=(typeof fieldHeavyRows!=='undefined'&&fieldHeavyRows.has(row))?2.0:2.65;return row+'|'+st+'|i'+Math.floor(frac((time*rate+row*.73)/(Math.PI*2))*16)}
    const ln=Math.max(-1,Math.min(1,Math.round((s.dirX*s.face)*1)));return row+'|'+st+'|w'+(w<.75?'h':'f')+'|'+ln+'|'+Math.floor(frac(s.phase)*24)}
  fieldRaster=function(rig,pose,b){if(agMode==='live')return liveRaster.apply(this,arguments);
    const s=operativePose();if(pose!==0){pose=0;b=fieldBodyState(s,rig.row,0)}
    const k=key(rig,b);let cv=BK.get(k);if(cv){hits++;return cv}
    miss++;const out=liveRaster.call(this,rig,0,b);cv=document.createElement('canvas');cv.width=out.width;cv.height=out.height;cv.getContext('2d').drawImage(out,0,0);BK.set(k,cv);return cv};
  const bt=document.createElement('button');bt.id='agentModeBtn';bt.style.cssText='position:fixed;left:8px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:9700;background:rgba(10,8,16,.92);color:#ffd9a8;border:1px solid #6a4f8a;border-radius:10px;padding:8px 10px;font:700 12px system-ui';
  const lab=()=>{bt.textContent='요원: '+(agMode==='live'?'현재 방식':'미리 그린 걸음 ('+BK.size+'장)')};lab();setInterval(()=>{if(agMode!=='live')lab()},500);
  bt.onclick=ev=>{ev.stopPropagation();agMode=agMode==='live'?'baked':'live';lab()};document.body.append(bt);
  const SKX=window.AIU_SKILL_FX||{};SKX.agentMode=m=>{agMode=m;lab()};SKX.agentStats=()=>({mode:agMode,frames:BK.size,hits,miss})})();
