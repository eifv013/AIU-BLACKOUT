(A,variant,tab)=>{
const W=document.querySelector('.msWrap');const old=document.getElementById('mk');if(old)old.remove();
const st=document.createElement('style');st.id='mk';st.textContent=`
#panel.missions2 nav .eyebrow,#panel.missions2 .eyebrow{display:none!important}
.mk .resourceIcon{border:0!important;background:none!important;box-shadow:none!important;width:auto!important;height:auto!important;padding:0!important}
.mk{display:flex;flex-direction:column;gap:8px;font-variant-numeric:tabular-nums}
.mk *{box-sizing:border-box}
.mkWal{display:flex;justify-content:flex-end;gap:14px;padding:0 4px;font-size:13px;font-weight:900;color:#e9e1f5}
.mkWal span{display:inline-flex;align-items:center;gap:4px}.mkWal svg{width:17px;height:17px}
.mkTabs{display:grid;grid-template-columns:repeat(4,1fr);background:linear-gradient(180deg,#191426,#120f1c);transform:skewX(-8deg);margin:0 6px}
.mkTab{position:relative;text-align:center;padding:11px 0;font-size:15px;font-weight:900;color:#8f84a8}
.mkTab>b{display:block;transform:skewX(8deg)}
.mkTab.on{color:#fff;background:url(${A.fill}) center/cover;box-shadow:0 0 18px #7a45e080}
.mkTab i{position:absolute;right:9px;top:6px;width:8px;height:8px;border-radius:50%;background:#ff4d6d;box-shadow:0 0 8px #ff4d6d}
.mkTrack{display:grid;grid-template-columns:1fr auto;gap:4px 12px;align-items:center;padding:6px 4px 2px}
.mkTrack .t{display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#b7accb}.mkTrack .t b{color:#fff;font-size:14px}
.mkBar{position:relative;height:19px;background:url(${A.track}) center/100% 100%}
.mkBar>i{position:absolute;left:2.6%;top:22%;bottom:22%;background:url(${A.fill}) left center/auto 100%;box-shadow:0 0 10px #8a55ff90}
.mkBar>em{position:absolute;right:4%;top:50%;transform:translateY(-50%);font-style:normal;font-size:11.5px;font-weight:900;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000}
.mkPips{position:absolute;inset:0;display:flex;justify-content:space-evenly}.mkPips u{width:2px;height:100%;background:#0009}
.mkBonus{grid-row:1/3;grid-column:2;display:flex;flex-direction:column;align-items:center;gap:1px;font-size:13px;font-weight:900;color:#e9d9ff}
.mkBonus svg{width:30px;height:30px;filter:drop-shadow(0 0 8px #b07cff)}
.mkRow{position:relative;display:grid;grid-template-columns:70px 1fr auto;gap:10px;align-items:center;padding:6px 6px 6px 0;min-height:74px;background:linear-gradient(90deg,#1b1629 0%,#15111f 55%,#15111f00 100%)}
.mkRow.ready{background:linear-gradient(90deg,#3a2470 0%,#1d1533 60%,#15111f00 100%)}
.mkRow.done{filter:saturate(.35) brightness(.6)}
.mkArt{height:70px;display:flex;align-items:center;justify-content:center;background:radial-gradient(closest-side,#000a,#0000)}
.mkArt img{max-width:74px;max-height:70px;filter:drop-shadow(0 4px 6px #000)}
.mkRow h4{margin:0 0 7px;font-size:16px;font-weight:900;color:#f2ecfb;letter-spacing:-.2px}
.mkRow h4 em{font-style:normal;margin-left:6px;color:#c9a4ff;font-size:14px}
.mkSide{display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:74px}
.mkRw{display:inline-flex;align-items:center;gap:4px;font-size:15px;font-weight:900;color:#fff}.mkRw svg{width:20px;height:20px}
.mkBtn{padding:7px 16px;font-size:14px;font-weight:900;color:#fff;background:url(${A.fill}) center/cover;transform:skewX(-8deg);box-shadow:0 0 14px #8a55ffa0}
.mkBtn>b{display:block;transform:skewX(8deg)}
.mkState{font-size:12px;font-weight:800;color:#7d7393;padding:7px 4px}
.mkGrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.mkCard{position:relative;overflow:hidden;min-height:150px;padding:10px 10px 10px;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(180deg,#221a36 0%,#120f1c 100%)}
.mkCard.ready{background:linear-gradient(180deg,#4a2c92 0%,#1a1230 100%);box-shadow:0 0 18px #7a45e060}
.mkCard.done>*:not(.mkStamp){filter:saturate(.3) brightness(.5)}
.mkCard .art{position:absolute;right:-8px;top:2px;height:96px;display:flex;align-items:flex-start;justify-content:flex-end}
.mkCard .art img{max-height:96px;max-width:120px;filter:drop-shadow(0 6px 8px #000);-webkit-mask:linear-gradient(180deg,#000 55%,#0000);mask:linear-gradient(180deg,#000 55%,#0000)}
.mkCard .rw{position:absolute;left:10px;top:9px}
.mkCard h4{position:relative;margin:0 0 6px;font-size:15px;font-weight:900;color:#f2ecfb}
.mkCard h4 em{font-style:normal;margin-left:5px;color:#c9a4ff}
.mkCard .tag{position:relative;text-align:center;font-size:14px;font-weight:900;color:#fff;padding:0;height:19px;line-height:19px;background:url(${A.fill}) center/cover;transform:skewX(-8deg);box-shadow:0 0 14px #8a55ffa0}.mkCard .tag b{display:block;transform:skewX(8deg)}
.mkStamp{position:absolute;left:0;right:0;top:44px;text-align:center;font-size:20px;text-shadow:0 2px 6px #000;font-weight:900;color:#cfc6de;transform:rotate(-8deg);letter-spacing:2px}
`;document.head.append(st);
const ic=k=>resourceIcon(k);
const D={daily:{bonus:[3,4,'prisms',1],reset:'초기화까지 1시간 23분',rows:[['kills','이상 개체 제거',300,300,'credits',300,'done'],['time','작전 시간','15분','15분','credits',300,'done',100],['boss','근원체 격리',2,2,'cores',2,'ready'],['clear','격리 성공',0,1,'credits',500,'go']]},
 repeat:{rows:[['kills','이상 개체 제거','3,120','5,000','credits',500,'go',62],['boss','근원체 격리',4,10,'cores',2,'go'],['time','작전 시간','40분','1시간','credits',500,'go',66],['clear','격리 성공',2,5,'alloy',4,'ready',40,4],['elite','정예 개체 제거',5,30,'cores',6,'ready',17,3],['fusion','스킬 융합',3,10,'alloy',1,'go']]}}[tab];
const pct=r=>r[7]!=null?r[7]:Math.round(100*Number(String(r[2]).replace(/,/g,''))/Number(String(r[3]).replace(/,/g,'')));
const bar=(p,txt)=>'<div class="mkBar"><i style="width:'+(p*.948)+'%"></i>'+(txt?'<em>'+txt+'</em>':'')+'</div>';
let h='<div class="mk"><div class="mkWal"><span>'+ic('credits')+'6,023</span><span>'+ic('cores')+'2</span><span>'+ic('alloy')+'195</span><span>'+ic('prisms')+'58</span></div>';
h+='<div class="mkTabs">'+[['daily','일일'],['weekly','주간'],['monthly','월간'],['repeat','반복']].map(([id,l])=>'<div class="mkTab'+(id===tab?' on':'')+'"><b>'+l+'</b>'+((id==='daily'||id==='repeat')?'<i></i>':'')+'</div>').join('')+'</div>';
if(D.bonus)h+='<div class="mkTrack"><div class="t"><b>모두 완료 '+D.bonus[0]+' / '+D.bonus[1]+'</b><span>'+D.reset+'</span></div><div class="mkBonus">'+ic(D.bonus[2])+'×'+D.bonus[3]+'</div><div class="mkBar"><i style="width:'+(D.bonus[0]/D.bonus[1]*94.8)+'%"></i><div class="mkPips"><u></u><u></u><u></u></div></div></div>';
if(variant==='A'){for(const r of D.rows){const s=r[6];h+='<div class="mkRow '+(s==='ready'?'ready':s==='done'?'done':'')+'"><div class="mkArt"><img src="'+A[r[0]]+'"></div><div><h4>'+r[1]+(r[8]?'<em>×'+r[8]+'</em>':'')+'</h4>'+bar(pct(r),r[2]+' / '+r[3])+'</div><div class="mkSide"><span class="mkRw">'+ic(r[4])+r[5]+'</span>'+(s==='ready'?'<div class="mkBtn"><b>받기</b></div>':s==='done'?'<div class="mkState">완료</div>':'')+'</div></div>'}}
else{h+='<div class="mkGrid">';for(const r of D.rows){const s=r[6];h+='<div class="mkCard '+(s==='ready'?'ready':s==='done'?'done':'')+'"><div class="art"><img src="'+A[r[0]]+'"></div><span class="mkRw rw">'+ic(r[4])+r[5]+'</span>'+(s==='done'?'<div class="mkStamp">완료</div>':'')+'<h4>'+r[1]+(r[8]?'<em>×'+r[8]+'</em>':'')+'</h4>'+(s==='ready'?'<div class="tag"><b>받기</b></div>':bar(pct(r),r[2]+' / '+r[3]))+'</div>'}h+='</div>'}
h+='</div>';W.innerHTML=h;
document.querySelectorAll('.mk .resourceIcon').forEach(e=>{e.style.display='inline-flex';e.style.color=getComputedStyle(e).getPropertyValue('--resourceTone')||'#fff'});
const all=document.querySelector('.msAll');if(all){all.disabled=false;all.style.cssText='background:url('+A.fill+') center/cover!important;border:0!important;box-shadow:0 0 22px #7a45e0a0!important;clip-path:none!important;transform:skewX(-6deg);left:22px;right:22px'}
[...document.querySelectorAll('#panel *')].forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='MISSION CONTROL')e.style.display='none'});
document.querySelectorAll('.mk img').forEach(i=>{if(i.src===A.fusion){i.style.webkitMaskImage='radial-gradient(closest-side,#000 62%,#0000)';i.style.maskImage='radial-gradient(closest-side,#000 62%,#0000)'}})
}
