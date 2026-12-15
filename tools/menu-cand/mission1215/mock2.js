(A,variant,tab)=>{
const W=document.querySelector('.msWrap');const old=document.getElementById('mk');if(old)old.remove();
const st=document.createElement('style');st.id='mk';st.textContent=`
.mk{display:flex;flex-direction:column;gap:9px;font-variant-numeric:tabular-nums}.mk *{box-sizing:border-box}
.mk .resourceIcon{border:0!important;background:none!important;box-shadow:none!important;width:auto!important;height:auto!important;padding:0!important;display:inline-flex}
.mk svg{width:18px;height:18px}
.mkWal{display:flex;justify-content:flex-end;gap:14px;padding:0 4px;font-size:13px;font-weight:900;color:#e9e1f5}.mkWal span{display:inline-flex;align-items:center;gap:4px}
.mkBar{position:relative;height:18px;background:url(${A.track}) center/100% 100%}
.mkBar>i{position:absolute;left:2.6%;top:22%;bottom:22%;background:url(${A.fill}) left center/auto 100%;box-shadow:0 0 10px #8a55ff90}
.mkBar>em{position:absolute;right:4%;top:50%;transform:translateY(-50%);font-style:normal;font-size:11px;font-weight:900;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000}
.mkMini{height:5px;background:#000a;margin-top:4px}.mkMini i{display:block;height:100%;background:linear-gradient(90deg,#6a3fd0,#c9a4ff)}
.mkRw{display:inline-flex;align-items:center;gap:4px;font-size:15px;font-weight:900;color:#fff}
.mkGo{display:block;text-align:center;font-size:15px;font-weight:900;color:#fff;padding:9px 0;background:url(${A.fill}) center/cover;transform:skewX(-8deg);box-shadow:0 0 14px #8a55ffa0}.mkGo b{display:block;transform:skewX(8deg)}
/* 구조 1 */
.h1{display:grid;grid-template-columns:128px 1fr;gap:12px;padding:12px;background:radial-gradient(120% 140% at 0% 0%,#3b2470 0%,#191329 55%,#110e1a 100%);box-shadow:0 0 0 1px #8a5cf055,0 0 22px #6a3fd055}
.h1 .art{height:128px;display:flex;align-items:center;justify-content:center;background:radial-gradient(closest-side,#000b,#0000)}.h1 .art img{max-width:128px;max-height:124px;filter:drop-shadow(0 6px 8px #000)}
.h1 small{font-size:12px;font-weight:900;color:#c9a4ff;letter-spacing:1px}.h1 h3{margin:2px 0 8px;font-size:21px;font-weight:900;color:#fff;font-style:italic}.h1 h3 em{font-style:normal;color:#c9a4ff;font-size:16px;margin-left:6px}
.h1 .bot{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;margin-top:10px}
.all1{margin:0 4px}.all1 .mkGo{padding:12px 0;font-size:17px}
.chips{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.chip{position:relative;text-align:center;padding:9px 0;font-size:14px;font-weight:900;color:#9186aa;background:#171222}
.chip.on{color:#fff;background:#3a2470;box-shadow:0 0 12px #6a3fd070}.chip i{position:absolute;right:7px;top:5px;width:7px;height:7px;border-radius:50%;background:#ff4d6d}
.chip u{text-decoration:none;font-size:11px;color:#b7accb;margin-left:4px}
.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.t3{position:relative;height:158px;padding:6px 7px 7px;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;background:linear-gradient(180deg,#20182f,#120f1c)}
.t3 .a{position:absolute;inset:4px 0 34px;display:flex;align-items:center;justify-content:center}.t3 .a img{max-width:92%;max-height:100%;filter:drop-shadow(0 4px 6px #000)}
.t3 b{position:relative;font-size:12.5px;color:#f2ecfb;white-space:nowrap}
.t3 .r{position:absolute;left:6px;top:5px;font-size:12px}.t3 .r svg{width:14px;height:14px}
.t3.sel{box-shadow:0 0 0 2px #a77bff,0 0 16px #7a45e0}.t3.ready{background:linear-gradient(180deg,#4a2c92,#1a1230)}.t3.ready::after{content:"";position:absolute;right:6px;top:6px;width:8px;height:8px;border-radius:50%;background:#ff4d6d;box-shadow:0 0 8px #ff4d6d}
.t3.done>*{filter:saturate(.3) brightness(.5)}.t3.done::before{content:"완료";position:absolute;left:0;right:0;top:52px;text-align:center;font-size:17px;font-weight:900;color:#d9d0e8;z-index:2;transform:rotate(-8deg);letter-spacing:2px;text-shadow:0 2px 6px #000}
/* 구조 2 */
.lane{padding:8px 8px 9px;background:linear-gradient(90deg,#1c1530,#120f1c 70%,#120f1c00)}
.lane.hot{background:linear-gradient(90deg,#3a2470,#171128 70%,#120f1c00)}
.lh{display:flex;align-items:baseline;gap:8px;margin-bottom:7px}.lh b{font-size:19px;font-weight:900;font-style:italic;color:#fff}.lh span{font-size:13px;font-weight:900;color:#c9a4ff}.lh small{margin-left:auto;font-size:11px;color:#8f84a8;font-weight:700}
.le{display:grid;gap:6px;align-items:end}
.em{position:relative;text-align:center}.em .a{height:50px;display:flex;align-items:center;justify-content:center;background:radial-gradient(closest-side,#000c,#0000)}.em .a img{max-height:48px;max-width:100%;filter:drop-shadow(0 3px 4px #000)}
.em.ready .a{background:radial-gradient(closest-side,#8a55ffb0,#0000)}.em.ready::after{content:"";position:absolute;right:4px;top:0;width:8px;height:8px;border-radius:50%;background:#ff4d6d;box-shadow:0 0 8px #ff4d6d}
.em.done .a img{filter:saturate(.2) brightness(.45)}.em.done .mkMini i{background:#5d5670}
.em.sel .a{box-shadow:0 0 0 2px #a77bff,0 0 14px #7a45e0}
.em.bon .a{flex-direction:column;font-size:12px;font-weight:900;color:#e9d9ff}.em.bon svg{width:26px;height:26px;filter:drop-shadow(0 0 6px #b07cff)}
.sheet{position:fixed;left:10px;right:10px;bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:39;display:grid;grid-template-columns:64px 1fr auto;gap:10px;align-items:center;padding:10px;background:radial-gradient(120% 160% at 0% 0%,#3b2470,#171128 60%);box-shadow:0 0 0 1px #8a5cf055,0 -6px 24px #000c}
.sheet .a img{max-width:64px;max-height:58px}.sheet h4{margin:0 0 6px;font-size:16px;font-weight:900;color:#fff}.sheet h4 em{font-style:normal;color:#c9a4ff;margin-left:6px}
.sheet .s{display:flex;flex-direction:column;gap:6px;align-items:flex-end;min-width:76px}.sheet .mkGo{padding:7px 18px;font-size:14px}
`;document.head.append(st);
const ic=k=>resourceIcon(k);
const bar=(p,txt)=>'<div class="mkBar"><i style="width:'+(p*.948)+'%"></i><em>'+txt+'</em></div>';
const mini=p=>'<div class="mkMini"><i style="width:'+p+'%"></i></div>';
const wal='<div class="mkWal"><span>'+ic('credits')+'6,023</span><span>'+ic('cores')+'2</span><span>'+ic('alloy')+'195</span><span>'+ic('prisms')+'58</span></div>';
// [그림, 이름, 진행%, 글자, 보상종류, 보상, 상태, 중첩]
const DATA={daily:[['kills','이상 개체 제거',100,'300 / 300','credits',300,'done'],['time','작전 시간',100,'15분 / 15분','credits',300,'done'],['boss','근원체 격리',100,'2 / 2','cores',2,'ready'],['clear','격리 성공',0,'0 / 1','credits',500,'go']],
weekly:[['kills','이상 개체 제거',71,'2,130 / 3,000','credits',2000,'go'],['time','작전 시간',44,'1시간 6분 / 2시간 30분','credits',2000,'go'],['boss','근원체 격리',35,'7 / 20','cores',10,'go'],['clear','격리 성공',30,'3 / 10','alloy',5,'go']],
monthly:[['kills','이상 개체 제거',52,'7,800 / 15,000','credits',10000,'go'],['time','작전 시간',31,'3시간 / 10시간','cores',30,'go'],['boss','근원체 격리',26,'21 / 80','alloy',15,'go'],['clear','격리 성공',22,'9 / 40','credits',10000,'go']],
repeat:[['kills','이상 개체 제거',62,'3,120 / 5,000','credits',500,'go'],['boss','근원체 격리',40,'4 / 10','cores',2,'go'],['time','작전 시간',66,'40분 / 1시간','credits',500,'go'],['clear','격리 성공',40,'2 / 5','alloy',4,'ready',4],['elite','정예 개체 제거',17,'5 / 30','cores',6,'ready',3],['fusion','스킬 융합',30,'3 / 10','alloy',1,'go']]};
const NAME={daily:'일일',weekly:'주간',monthly:'월간',repeat:'반복'},BON={daily:[2,1],weekly:[0,5],monthly:[0,15]},RST={daily:'1시간 23분 남음',weekly:'5일 남음',monthly:'16일 남음',repeat:''};
let h='<div class="mk">'+wal;
if(variant==='S1'){const rows=DATA[tab],sel=rows.find(r=>r[6]==='ready')||rows.find(r=>r[6]==='go');
 h+='<div class="h1"><div class="art"><img src="'+A[sel[0]]+'"></div><div><small>'+NAME[tab]+' 임무</small><h3>'+sel[1]+(sel[7]?'<em>×'+sel[7]+'</em>':'')+'</h3>'+bar(sel[2],sel[3])+'<div class="bot"><span class="mkRw">'+ic(sel[4])+sel[5]+'</span>'+(sel[6]==='ready'?'<div class="mkGo"><b>받기</b></div>':'')+'</div></div></div>';
 h+='<div class="all1"><div class="mkGo"><b>모두 받기</b></div></div>';
 h+='<div class="chips">'+Object.keys(NAME).map(k=>'<div class="chip'+(k===tab?' on':'')+'">'+NAME[k]+(BON[k]?'<u>'+DATA[k].filter(r=>r[6]==='done').length+'/4</u>':'')+((k==='daily'||k==='repeat')?'<i></i>':'')+'</div>').join('')+'</div>';
 h+='<div class="g3">'+rows.map(r=>'<div class="t3 '+(r===sel?'sel ':'')+(r[6]==='ready'?'ready':r[6]==='done'?'done':'')+'"><div class="a"><img src="'+A[r[0]]+'"></div><span class="mkRw r">'+ic(r[4])+r[5]+'</span><b>'+r[1]+'</b>'+mini(r[2])+'</div>').join('')+(BON[tab]?'<div class="t3"><div class="a" style="flex-direction:column;color:#e9d9ff;font-weight:900;font-size:14px"><span style="display:block">'+ic('prisms').replace('<svg','<svg style="width:40px;height:40px"')+'</span>×'+BON[tab][1]+'</div><b>모두 완료</b>'+mini(BON[tab][0]*25)+'</div>':'')+'</div>';
}else{let selR=null;
 for(const k of Object.keys(NAME)){const rows=DATA[k],n=rows.length+(BON[k]?1:0),hot=rows.some(r=>r[6]==='ready');
  h+='<div class="lane'+(hot?' hot':'')+'"><div class="lh"><b>'+NAME[k]+'</b>'+(BON[k]?'<span>'+rows.filter(r=>r[6]==='done').length+' / 4</span>':'')+'<small>'+RST[k]+'</small></div><div class="le" style="grid-template-columns:repeat('+n+',1fr)">'+rows.map(r=>{const s=(!selR&&k==='repeat'&&r[6]==='ready');if(s)selR=r;return '<div class="em '+(r[6]==='ready'?'ready ':r[6]==='done'?'done ':'')+(s?'sel':'')+'"><div class="a"><img src="'+A[r[0]]+'"></div>'+mini(r[2])+'</div>'}).join('')+(BON[k]?'<div class="em bon"><div class="a">'+ic('prisms')+'×'+BON[k][1]+'</div>'+mini(rows.filter(r=>r[6]==='done').length*25)+'</div>':'')+'</div></div>'}
 const r=selR;h+='<div class="sheet"><div class="a"><img src="'+A[r[0]]+'"></div><div><h4>'+r[1]+'<em>×'+r[7]+'</em></h4>'+bar(r[2],r[3])+'</div><div class="s"><span class="mkRw">'+ic(r[4])+r[5]+'</span><div class="mkGo"><b>받기</b></div></div></div>';
}
h+='</div>';W.innerHTML=h;
document.querySelectorAll('.mk .resourceIcon').forEach(e=>{e.style.color=getComputedStyle(e).getPropertyValue('--resourceTone')||'#fff'});
[...document.querySelectorAll('#panel *')].forEach(e=>{if(e.children.length===0&&e.textContent.trim()==='MISSION CONTROL')e.style.display='none'});
document.querySelectorAll('.mk img').forEach(i=>{if(i.src===A.fusion){i.style.webkitMaskImage='radial-gradient(closest-side,#000 62%,#0000)'}});
const all=document.querySelector('.msAll');if(all){if(variant==='S1')all.style.display='none';else{all.disabled=false;all.style.display='';all.style.cssText='background:url('+A.fill+') center/cover!important;border:0!important;box-shadow:0 0 22px #7a45e0a0!important;clip-path:none!important;transform:skewX(-6deg);left:22px;right:22px;padding:13px'}}
W.style.paddingBottom='0';
}
