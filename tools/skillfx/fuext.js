
/* ---------- 갈래 융합 21종 + 3중 융합 4종 시안(실험실 전용, 허락 전에는 TEST에 넣지 않음) ----------
   1차 기본 융합과 같은 방식: 두 재료의 '갈래' 진화 연출(공들여 다듬어 둔 것)을 그대로 섞음.
   첫 재료는 바로, 둘째 재료는 0.12초 뒤에 겹쳐 터짐. */
const fxNear=(x,y,R,n)=>fuNear(x,y,R,n);
// 무기 w의 갈래 b 진화 연출을 (X,Y)에 반지름 R로 띄움. C={px,py}: 요원 위치(사격, 방사, 참격 기준)
function brFx(w,b,X,Y,R,dl,C){const px=C.px,py=C.py,ang=Math.atan2(Y-py,X-px)||0,o=(k,extra)=>add({k,x:X,y:Y,r:R,t:3,delay:dl,color:WEAPONS[w]?.color||'#ffffff',...extra});
  b=b|0;
  if(w==='rifle'){const kinds=['ric','snipe','rapid'],n=b===2?3:1;for(let i=0;i<n;i++)add({k:'shot',x:px,y:py,x2:X+(i?rnd(-20,20):0),y2:Y+(i?rnd(-20,20):0),kind:kinds[b],muz:i===0,r:20,dur:b===1?.62:.34,delay:dl+i*.06,t:3,color:'#a8d6b6'});return}
  if(w==='bolt'){if(b===0)add({k:'surge',x:px,y:py,x2:X,y2:Y,r:R*.6,dur:.78,delay:dl,t:3,color:'#e9d570'});else if(b===1){const ch=fxNear(X,Y,R*1.6,4);add({k:'chainflash',x:px,y:py,pts:[[px,py],[X,Y],...ch.map(e=>[e.x,e.y])],r:300,dur:.36,delay:dl,t:3,color:'#e9d570'})}else o('thunder',{r:R*.8,dur:.72});return}
  if(w==='fire'){if(b===0){o('fireblast',{r:R*.45,big:!C.tri,dur:1.2});o('burn',{r:R*.5,dur:1.6,delay:dl+.1})}else if(b===1){fxNear(X,Y,R*1.4,4).forEach((e,i)=>add({k:'fireblast',x:e.x,y:e.y,r:R*.32,dur:.95,delay:dl+.08*i,t:3}))}else{for(let i=0;i<5;i++){const a=i/5*TAU+rnd(-.3,.3),bx=X+Math.cos(a)*R*.6,by=Y+Math.sin(a)*R*.5;add({k:'bomblet',x:X,y:Y,x2:bx,y2:by,r:R*.6,dur:.42,delay:dl+i*.04,t:3,color:'#ff914d'});add({k:'fireblast',x:bx,y:by,r:R*.25,dur:.9,delay:dl+.42+i*.04,t:3})}o('fireblast',{r:R*.35,dur:1})}return}
  if(w==='flame'){const d=Math.hypot(X-px,Y-py);add({k:'afterburn',x:px,y:py,ang,arc:.9,r:d+R*.4,dur:1.3,delay:dl,t:3});if(b===1)o('burn',{r:R*.5,dur:1.4,delay:dl+.2});return}
  if(w==='ice'){if(b===0){o('lancefield',{r:R,dur:1.6});fxNear(X,Y,R,3).forEach((e,i)=>add({k:'lance',x:e.x,y:e.y,cx:X,r:34,big:i===2,dur:i===2?1.9:1.5,delay:dl+.12*i,t:3,color:'#bfe4ff'}))}else if(b===1)o('blizzard',{r:R*.9,dur:1.4});else o('cryo',{r:R*.8,span:.9,gap:.5,dur:2.2,marks:[]});return}
  if(w==='blade'){if(b===0)add({k:'sever',x:px,y:py,ang,r:R*.75,dur:1.05,delay:dl,t:3,color:'#e6a1ff'});else if(b===1)o('raze',{ang:ang+Math.PI/2,r:R*.8,hold:.3,dur:1.1});else add({k:'iai',x:px,y:py,ang,r:R,dir:1,dur:1.3,delay:dl,t:3,color:'#e6a1ff'});return}
  if(w==='gravity'){if(b===0)o('singular',{r:R*.5,dur:1.15});else if(b===1)o('maelstrom',{r:R*.7,dur:1.3});else o('prison',{r:R*.8,marks:[],hold:.6,dur:1.45});return}
  if(w==='shield'){if(b===0){const ts=fxNear(X,Y,R,6),hold=.25;o('judge',{r:R*.8,br:R*.22,hold,pts:ts.length?ts.map((e,i)=>({t:hold+i*.08,x:e.x,y:e.y,e})):[{t:hold,x:X,y:Y}],dur:hold+6*.08+.7})}else if(b===1)o('sanct',{r:R*.7,T:.7,dur:1.2});else o('revenge',{ang,r:R*.8,hold:.3,dur:1.05});return}
  if(w==='halo'){if(b===0)o('hnova',{r:R,dur:1.1});else if(b===1)o('hwave',{r:R,dur:1.3});else{o('hpillar',{r:R*.8,H:.1,T:.5,dur:1.1});o('horb',{r:R,n:4,T1:.3,T2:.45,br:R*.4,dur:1.35})}return}
  if(w==='scan'){if(b===0)add({k:'sorbit',x:px,y:py,r:R*.85,n:3,fl:.2,T:.7,br:R*.28,er:R*.6,a0:rnd(0,TAU),tx:X,ty:Y,dur:1.6,delay:dl,t:3,color:'#7bdfd9'});else if(b===1)o('swide',{r:R*.85,tv:.5,dur:1.4});else o('sjam',{r:R*.9,T:1.4,dur:1.8});return}
  if(w==='break'){if(b===0)o('crater',{r:R*.6,dur:1.5});else if(b===1)o('plates',{r:R*.8,dur:1.6});else o('debris',{r:R,dur:.9});return}
  if(w==='echo'){if(b===0)o('eback',{r:R,dur:1});else if(b===1)o('ereson',{r:R,br:R*.5,src:fxNear(X,Y,R,5).map(e=>({e,x:e.x,y:e.y})),dur:1});else o('elinger',{r:R,dur:1.7});return}
  if(w==='anchor'){if(b===0)o('implode',{r:R*.6,dur:1.3});else if(b===1)o('tide',{r:R,n:2,gap:.22,dur:.82});else o('tsunami',{ang,half:.7,r:R,n:2,gap:.2,dur:1.05});return}}
// 융합 한 번의 effect 묶음에서 장소를 읽어 두 재료 연출을 띄움
function extFu(id,q,s){const f=EXTENDED_FUSIONS[id]||TRIPLE_FUSIONS[id];if(!f)return;const main=q.find(v=>v.kind!=='line'&&!v.sec)||q[0],K=s.awake?1.15:1,C={px:p.x,py:p.y};let X=main.x,Y=main.y,R=(f.rad||150)*K;
  if(main.kind==='beam'){const hit=fuLine(main.x,main.y,main.x2,main.y2,26,6),e=hit.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];X=e?e.x:(main.x+main.x2)/2;Y=e?e.y:(main.y+main.y2)/2;R*=.8}
  if(f.shape==='self'||f.shape==='slash'){const ne=fuNear(p.x,p.y,R,1)[0];if(f.shape==='slash'&&ne){C.px=p.x;C.py=p.y}}
  const tri=TRIPLE_FUSIONS[id];if(tri){C.tri=1;const P=FUSIONS[tri.parent]||EXTENDED_FUSIONS[tri.parent];if(P&&P.ta!==undefined){brFx(P.a,P.ta,X,Y,R,0,C);brFx(P.b,P.tb,X,Y,R*.9,.1,C)}else if(FU[tri.parent])FU[tri.parent]([{...main,r:R,color:P?.color}],s);brFx(tri.third,2,X,Y,R*1.05,.22,C);hitStopFx(44);shake=Math.max(shake,6);return}
  brFx(f.a,f.ta,X,Y,R,0,C);brFx(f.b,f.tb,X,Y,R*.92,.12,C);hitStopFx(s.awake?42:34);shake=Math.max(shake,5)}
if(typeof EXTENDED_FUSIONS!=='undefined')for(const id in EXTENDED_FUSIONS)FU[id]=(q,s)=>extFu(id,q,s);
if(typeof TRIPLE_FUSIONS!=='undefined')for(const id in TRIPLE_FUSIONS)FU[id]=(q,s)=>extFu(id,q,s);
SK.brFx=brFx;
