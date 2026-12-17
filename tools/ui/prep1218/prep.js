/*PREP1218 BEGIN — 2026-12-18 MAP의 획득 모듈을 누르면 그 모듈의 주 옵션(등급별 수치)을 보여 줌 (TEST)*/
(()=>{
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function show(chip){const name=chip.querySelector('b')?.textContent.trim()||'',row=(typeof MODULE_PREVIEW_CATALOG!=='undefined'?MODULE_PREVIEW_CATALOG:[]).find(r=>r[1]===name);if(!row)return;const id=row[0],M=window.MOD2,stat=(typeof MODULE_PREVIEW_STATS!=='undefined'&&MODULE_PREVIEW_STATS[id]?.[0])||'';if(!M||!M.DEF||!M.DEF[id]||!stat)return;
 const pc=v=>'+'+Math.round(v*100)+'%',img=chip.querySelector('img')?.src||'';
 document.querySelectorAll('.mp18').forEach(e=>e.remove());const d=document.createElement('div');d.className='mp18';
 d.innerHTML='<div class="mp18P"><div class="mp18H">'+(img?'<img alt="" src="'+img+'">':'<span></span>')+'<div><div class="n">'+esc(name)+'</div><div class="s">'+esc(row[2])+' 모듈</div></div></div><div class="mp18O"><span>주 옵션</span><span class="v">'+esc(stat)+'</span></div><div class="mp18T"><div class="r hd"><span>등급</span><span>강화 0</span><span>강화 15</span></div>'+M.GN.map((g,k)=>'<div class="r"><span style="color:'+M.GC[k]+'">'+esc(g)+'</span><span>'+pc(M.value(id,k,0,0))+'</span><span>'+pc(M.value(id,k,15,0))+'</span></div>').join('')+'</div></div>';
 d.addEventListener('click',e=>{e.stopPropagation();if(!e.target.closest('.mp18P'))d.remove()});document.body.append(d)}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#m16Road .m16MD .c');if(c){e.stopPropagation();try{show(c)}catch(err){console.warn('prep1218',err)}}},true);
})();
/*PREP1218 END*/
