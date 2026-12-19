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

/*PREP1218B — 2026-12-20 버그: MAP 안에서 구역이나 CH 탭을 누르면 창을 지웠다가 다시 만드는데, 팝업이 새로 뜰 때의 서서히 나타나기(tx1219)가 매번 다시 돌아 뒤의 작전 준비 화면이 비치며 깜빡였음.
 같은 팝업이 방금(0.4초 안) 지워졌다가 다시 붙은 것은 '다시 그리기'로 보고 나타나기 연출을 건너뜀. 처음 열 때는 그대로 연출함 */
(()=>{const IDS=['gameDlg','ad17Pop','m2Sheet','cvSheet','m16Road','r17Pick','r19Det'],gone={};const P=Element.prototype;
 const mark=el=>{try{if(el&&el.nodeType===1){if(IDS.includes(el.id))gone[el.id]=performance.now();else for(const id of IDS)if(el.querySelector&&el.querySelector('#'+id))gone[id]=performance.now()}}catch(_){}};
 const r0=P.remove;P.remove=function(){mark(this);return r0.apply(this,arguments)};
 const rc=Node.prototype.removeChild;Node.prototype.removeChild=function(c){mark(c);return rc.apply(this,arguments)};
 const rw=P.replaceWith;if(rw)P.replaceWith=function(){mark(this);return rw.apply(this,arguments)};
 const a0=P.animate;P.animate=function(k,o){try{const h=IDS.includes(this.id)?this:(this.parentElement&&IDS.includes(this.parentElement.id)?this.parentElement:null);if(h&&gone[h.id]&&performance.now()-gone[h.id]<400)return a0.call(this,k,{duration:0})}catch(_){}return a0.apply(this,arguments)};
})();
/*PREP1218 END*/
