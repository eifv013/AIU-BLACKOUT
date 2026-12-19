/* 2026-12-19 모듈 부품 상자 (사용자 시안 D): 정예 처치 때 따로 떨어지는 효과 없는 상자. 주우면 정산 때 모듈 부품.
   상자 1개 = 부품 6, 위험도 배율 일반 x1, 위험 x1.5, Ω급 x2. 서버 aiu_parts_crate_claim_r140 */
(()=>{const ID='parts19',GAP=28,PER=6,MULT=[1,1.5,2];
const IMG=new Image();IMG.src=(window.__uires&&__uires('ui/res/crate_parts.webp'))||'ui/res/crate_parts.webp';
const per=()=>Math.floor(PER*(MULT[typeof diffIndex==='number'?diffIndex:0]||1));
try{FIELD_ITEMS[ID]={name:'모듈 부품 상자',kind:'보급',color:'#c9a3ff',symbol:'#',desc:'모듈 부품 +'+PER,apply:()=>{try{FIELD_ITEMS[ID].desc='모듈 부품 +'+per()}catch(_){}}}}catch(e){console.warn('crate19',e)}
const count=()=>Math.floor((p&&p.items&&p.items[ID])||0);
/* 떨어뜨리기: 정예는 확정, 중장갑은 25%, 너무 오래 안 나오면 아무 적이나 낮은 확률. 간격 28초. 보스는 1개 확정 */
if(typeof dropFieldItem==='function'){const _d=dropFieldItem;dropFieldItem=function(e){const r=_d.apply(this,arguments);try{if(!p||!e||mode!=='play'||p.extract)return r;const boss=e.type==='boss';const dc=e.dropClass||(e.elite?'elite':e.type==='tank'||e.type==='ward'?'heavy':'normal');if(dc==='none'&&!boss)return r;
  const ready=time>=(p.nextCrate19||0);let go=boss||(ready&&(dc==='elite'||(dc==='heavy'&&Math.random()<.25)||(time-(p.lastCrate19||0)>50&&Math.random()<.03)));
  if(go){p.drops.push({id:ID,x:e.x+(boss?20:0),y:e.y,left:Math.max(FIELD_DROP_LIFE||20,40)});p.lastCrate19=time;if(!boss)p.nextCrate19=time+GAP}}catch(_){}return r}}
/* 그리기 */
if(typeof drawFieldPickup==='function'){const _p=drawFieldPickup;drawFieldPickup=function(d,item){if(d&&d.id===ID&&IMG.naturalWidth){const bob=visual.reducedUnlock?0:-3+Math.sin(time*3+d.x*.04)*3;drawFieldArt(IMG,0,1,0,-2+bob,34,1,bob);if(!visual.reducedUnlock&&typeof drawFieldArtGlint==='function')drawFieldArtGlint(IMG,0,1,0,-2+bob,34,.5*Math.pow(Math.max(0,Math.sin(time*2.2+d.x*.03+d.y*.02)),6));return}return _p.apply(this,arguments)}}
/* 자석 범위 안 상자는 끌려옴, 탈출 연출이 시작되면 남은 상자는 자동 회수 */
let seen=0;const tick=()=>{try{if(p&&Array.isArray(p.drops)){if(mode==='play'&&!p.extract&&!p.down){seen=p.drops.filter(d=>d.id===ID).length;const mg=typeof currentMagnet==='function'?currentMagnet():120;for(const d of p.drops){if(d.id!==ID)continue;const dx=p.x-d.x,dy=p.y-d.y,dd=Math.hypot(dx,dy);if(dd<mg&&dd>1){const s=Math.min(dd,9);d.x+=dx/dd*s;d.y+=dy/dd*s}}}else if(p.extract&&!p.crateSwept19){p.crateSwept19=true;if(seen>0){p.items[ID]=count()+seen;seen=0}}}}catch(_){}requestAnimationFrame(tick)};requestAnimationFrame(tick);
/* 끝날 때 개수 기억 */
if(typeof end==='function'){const _e=end;end=function(){try{window.__crate19={n:count(),per:per(),run:null,parts:null}}catch(_){}return _e.apply(this,arguments)}}
/* 서버 정산 */
if(typeof renderServerCombatResult==='function'){const _r=renderServerCombatResult;renderServerCombatResult=function(pending,a){const out=_r.apply(this,arguments);try{const run=pending&&pending.payload&&pending.payload.p_run,C=window.__crate19;if(run&&C){C.run=run;(async()=>{try{const q=await cloud.rpc('aiu_parts_crate_claim_r140',{p_run:run,p_crates:C.n});if(q.error)throw q.error;C.parts=Number(q.data&&q.data.parts_gained)||0;paint(true)}catch(e){console.warn('crate19 claim',e)}})()}}catch(_){}return out}}
/* 결과 화면 획득 재화에 부품 칸 */
function paint(force){const C=window.__crate19;const res=document.querySelector('#panel .rsK .res');if(!res||!C||!(C.n>0))return;let t=res.querySelector('.pt19');const v=C.parts!=null?C.parts:C.n*C.per;if(t&&!force&&t.dataset.v===String(v))return;if(!t){t=document.createElement('div');t.className='pt19';res.querySelector('p.none')?.remove();res.prepend(t)}t.dataset.v=String(v);const src=(window.__uires&&__uires('ui/res/parts.webp'))||'ui/res/parts.webp';t.innerHTML='<span class="resourceIcon"><img src="'+src+'" alt="모듈 부품"></span><b>+'+v.toLocaleString('ko-KR')+'</b>'}
let q=0;const P=document.getElementById('panel');if(P)new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;paint(false)})}).observe(P,{childList:true,subtree:true});
window.__aiuCrate19={count,per,paint};})();
