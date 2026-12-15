"""요원 영입 연출 (멱등, TEST). 사용자 확정 시안: 화면 어두워짐 → 가운데 가로 빛줄 → 줄이 위아래로 벌어지며 프로필 → 이름, 소속, 패시브.
기존 joined127(작은 알림 상자)을 통째로 바꿈. 화면을 누르면 닫힘(5초 뒤 자동 닫힘)."""
import sys,re
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
NEW=r"""function joined127(a){/*REVEAL1215*/
 if(!a||!owned(a))return;
 document.getElementById('joined127')?.remove();
 const el=(c,css)=>{const e=document.createElement('div');if(c)e.className=c;if(css)e.style.cssText=css;return e};
 const C=a.color||'#b68cff',box=el('','position:fixed;inset:0;z-index:2147483646;overflow:hidden;touch-action:none');box.id='joined127';box.setAttribute('role','status');
 const dim=el('','position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 46%,#0a0714 0%,#030207 100%);opacity:0');
 const cw=Math.min(286,innerWidth*.74),ch=cw*4/3,half=ch/2;
 const card=el('','position:absolute;left:50%;top:46%;width:'+cw+'px;height:'+ch+'px;margin:-'+half+'px 0 0 -'+(cw/2)+'px;clip-path:inset(50% 0 50% 0);background:#000');
 const face=new Image();face.alt='';face.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
 face.src=(typeof agentArtPack!=='undefined'&&agentArtPack?.profiles?.[a.id])||HQ_PORTRAITS[a.id]||'';
 try{if(typeof agentArtPack==='undefined'||!agentArtPack)void loadAgentArtPack().then(k=>{const n=k?.profiles?.[a.id];if(n&&face.isConnected)face.src=n})}catch(_){}
 const sh=el('','position:absolute;inset:0;background:linear-gradient(180deg,#0000 55%,#05040ae6 100%)'),fl=el('','position:absolute;inset:0;background:#fff;opacity:0');card.append(face,sh,fl);
 const flare=el('','position:absolute;left:50%;top:46%;width:260px;height:260px;margin:-130px;background:radial-gradient(closest-side,#fff 0%,'+C+' 18%,#0000 70%);opacity:0;mix-blend-mode:screen');
 const ln=()=>el('','position:absolute;left:50%;top:46%;height:2px;width:120%;margin-left:-60%;background:linear-gradient(90deg,#0000,'+C+' 18%,#fff 50%,'+C+' 82%,#0000);box-shadow:0 0 14px 2px '+C+',0 0 40px 6px '+C+';transform:scaleX(0);opacity:0');
 const l1=ln(),l2=ln();
 const txt=el('','position:absolute;left:0;right:0;top:calc(46% + '+(half-40)+'px);text-align:center;color:#fff');
 const lab=el('','font-size:12px;font-weight:900;letter-spacing:7px;opacity:0;color:'+C),nm=el('','font-size:44px;font-weight:900;font-style:italic;letter-spacing:-1px;line-height:1.15;opacity:0;text-shadow:0 0 22px '+C+',0 3px 0 #000'),sub=el('','font-size:14px;font-weight:800;color:#cfc6de;opacity:0;margin-top:2px'),pas=el('','font-size:15px;font-weight:900;opacity:0;margin-top:10px');
 lab.textContent='영입 완료';nm.textContent=a.name;let team='';try{team=(PERSONNEL_GROUPS.find(g=>g[0]===a.team)||[])[1]||''}catch(_){}
 let trait='';try{trait=traitText(a)}catch(_){}sub.textContent=[team,trait].filter(Boolean).join(' / ');pas.textContent=a.passive||'';txt.append(lab,nm,sub,pas);
 box.append(dim,card,flare,l1,l2,txt);document.body.append(box);
 let closed=false;const close=()=>{if(closed)return;closed=true;try{box.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}).onfinish=()=>box.remove()}catch(_){box.remove()}};
 setTimeout(()=>box.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();close()}),700);setTimeout(close,5000);
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches,A=(e,kf,o)=>{try{const x=e.animate(kf,Object.assign({fill:'forwards'},o));if(still)x.finish()}catch(_){}};
 const T0=260,T2=T0+260;
 A(dim,[{opacity:0},{opacity:.93}],{duration:T0,easing:'ease-out'});
 if(!still)A(flare,[{opacity:0,transform:'scale(.1)'},{opacity:1,transform:'scale(.55)',offset:.35},{opacity:0,transform:'scale(1.25)'}],{delay:T0-40,duration:420,easing:'ease-out'});
 for(const [l,dy] of [[l1,-half],[l2,half]]){
  A(l,[{opacity:1,transform:'scaleX(0)'},{opacity:1,transform:'scaleX(1)'}],{delay:T0,duration:170,easing:'cubic-bezier(.1,.9,.2,1)'});
  A(l,[{transform:'translateY(0) scaleX(1)',opacity:1},{transform:'translateY('+dy+'px) scaleX(.62)',opacity:.9,offset:.8},{transform:'translateY('+dy+'px) scaleX(.62)',opacity:.35}],{delay:T2,duration:520,easing:'cubic-bezier(.2,.9,.2,1)'})}
 A(card,[{clipPath:'inset(50% 0 50% 0)'},{clipPath:'inset(0% 0 0% 0)'}],{delay:T2,duration:416,easing:'cubic-bezier(.2,.9,.2,1)'});
 A(face,[{transform:'scale(1.12)'},{transform:'scale(1)'}],{delay:T2,duration:900,easing:'cubic-bezier(.2,.8,.2,1)'});
 if(!still)A(fl,[{opacity:.95},{opacity:0}],{delay:T2,duration:480,easing:'ease-out'});
 A(lab,[{opacity:0,letterSpacing:'16px'},{opacity:1,letterSpacing:'7px'}],{delay:T2+380,duration:320,easing:'ease-out'});
 A(nm,[{opacity:0,transform:'translateX(-26px) skewX(-14deg)'},{opacity:1,transform:'translateX(0) skewX(0)'}],{delay:T2+430,duration:260,easing:'cubic-bezier(.1,.9,.2,1)'});
 A(sub,[{opacity:0},{opacity:1}],{delay:T2+640,duration:260});
 A(pas,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{delay:T2+760,duration:260})
}"""
m=re.search(r"function joined127\(a\)\{.*?setTimeout\(\(\)=>box\.remove\(\),2500\)\s*\}",s,re.S) or re.search(r"function joined127\(a\)\{/\*REVEAL1215\*/.*?A\(pas,\[\{opacity:0,transform:'translateY\(6px\)'\}.*?\)\s*\}",s,re.S)
if not m: sys.exit('joined127을 못 찾음')
s=s[:m.start()]+NEW+s[m.end():]
open(P,'w',encoding='utf-8').write(s);print('ok')
