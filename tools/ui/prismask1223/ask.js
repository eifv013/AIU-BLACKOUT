/* 2026-12-23 프리즘을 쓰기 전 확인 창(공통, 사용자 지시: 프리즘 쓰는 것은 전부 확인).
   aiuPrismAsk(이름, 가격, {sub 설명, icon 재화 이름, img 그림 주소}) → 확인이면 true. 프리즘이 모자라면 부족 창을 띄우고 false */
window.aiuPrismAsk=(name,cost,o)=>new Promise(done=>{o=o||{};cost=Number(cost)||0;const have=Number(progression.prisms)||0;
 if(have<cost){done(false);window.aiuNeedPrisms&&aiuNeedPrisms();return}
 document.getElementById('gameDlg')?.remove();const n=v=>v.toLocaleString('ko-KR');const w=document.createElement('div');w.id='gameDlg';
 w.innerHTML='<div class="gdBox paBox"><div class="paIc"></div><div class="paN"></div><div class="paS"></div><div class="paB"><span>보유</span>'+resourceIcon('prisms')+'<b>'+n(have)+'</b></div><div class="paT"><button type="button" class="paNo">취소</button><button type="button" class="paGo">'+resourceIcon('prisms')+'<span>'+n(cost)+'</span></button></div></div>';
 const ic=w.querySelector('.paIc');if(o.img){const i=new Image();i.alt='';i.src=o.img;ic.append(i)}else ic.innerHTML=resourceIcon(o.icon||'prisms');
 w.querySelector('.paN').textContent=name;const s=w.querySelector('.paS');if(o.sub)s.textContent=o.sub;else s.remove();
 let end=false;const fin=v=>{if(end)return;end=true;ob.disconnect();w.remove();done(v)};
 const ob=new MutationObserver(()=>{if(!w.isConnected)fin(false)});
 w.querySelector('.paNo').onclick=e=>{e.stopPropagation();fin(false)};w.querySelector('.paGo').onclick=e=>{e.stopPropagation();fin(true)};
 w.addEventListener('click',e=>{e.stopPropagation();if(e.target===w)fin(false)});document.body.append(w);ob.observe(document.body,{childList:true})});
