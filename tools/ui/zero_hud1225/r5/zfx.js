/* 융합 등장과 콘텐츠 진입. 연기, 빛, 그림이 빨려드는 움직임을 WebGL로 실시간으로 그림 */
const ZFX=(()=>{
const NO=`precision highp float;uniform vec2 R;uniform float t,q;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
/* 융합: 두 속성의 연기가 양쪽에서 밀려와 가운데서 부딪힘 */
const FUSE=NO+`uniform vec3 A,B;uniform float Y,Hh;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2((u.x-.5)*as,u.y-Y);float s=sign(p.x),ax=abs(p.x);
 float in_=smoothstep(0.,.30,q),out_=smoothstep(.80,1.,q),hit=smoothstep(.27,.33,q);
 /* 가운데로 흐름 */
 float d,d2;{float sx=p.x-(F(vec2(p.y*7.,t*2.2))-.5)*.16;float mx=smoothstep(-.05,.05,sx);vec2 f=vec2(p.x*2.3-t*1.9,p.y*5.2);vec2 w=vec2(F(f*1.1+t*.35),F(f*1.1+9.1-t*.3))-.5;float a1=F(f+w*2.1),a2=F(f*2.3+w*3.2+a1);f=vec2(p.x*2.3+t*1.9+40.,p.y*5.2+7.);w=vec2(F(f*1.1+t*.35),F(f*1.1+9.1-t*.3))-.5;float b1=F(f+w*2.1),b2=F(f*2.3+w*3.2+b1);d=mix(a1,b1,mx);d2=mix(a2,b2,mx);}
 float seam=p.x-(F(vec2(p.y*7.,t*2.2))-.5)*.16*hit;
 /* 찢긴 위아래 가장자리: 가로로 쓸린 붓 자국 */
 float tear=(F(vec2(p.x*3.2,p.y*2.+t*.6))-.5)*.17+(n(vec2(p.x*7.,p.y*46.+t))-.5)*.05;
 float hh=Hh*(1.-out_*out_*.93);float band=1.-smoothstep(hh-.055,hh+.03,abs(p.y)+tear);
 float front=1.-smoothstep(-.05,.10,(1.-in_)*as*.62-ax+(d-.5)*.34);
 float al=band*front*(1.-smoothstep(.93,1.,q));
 al*=1.-smoothstep(as*.5*(1.-out_)+.02,as*.5*(1.-out_)+.22,ax)*step(.001,out_);
 vec3 c=mix(A,B,smoothstep(-.09,.09,seam));
 float body=pow(clamp(d*1.25-.12,0.,1.),2.3),hot=pow(clamp(d2*1.5-.42,0.,1.),3.);
 vec3 o=c*(.07+body*1.75)+mix(c,vec3(1),.3)*hot*1.25;
 o*=mix(.42,1.,smoothstep(hh,.0,abs(p.y)));
 /* 부딪히는 자리 */
 float k=hit*(1.-out_*.2);float fl=smoothstep(.27,.32,q)*(1.-smoothstep(.32,.55,q));float r=length(vec2(seam,p.y*.5));
 vec3 m=mix(A,B,.5)*.75+.25;o+=m*exp(-abs(seam)*mix(34.,15.,fl))*(.3+d2*.8)*k*.75;o+=m*exp(-r*r*mix(60.,17.,fl))*(fl*.62+k*.12);float rr=dot(p,p);o+=m*exp(-rr*mix(150.,34.,smoothstep(.80,.93,q)))*out_*.95;
 al=max(al,min(1.,exp(-rr*34.)*out_*1.1)*(1.-smoothstep(.94,1.,q)));
 gl_FragColor=vec4(min(o,1.)*al,al);}`;
/* 문: 닫힐 때 이는 먼지와 틈에서 새는 빛. q 부딪힌 뒤 시간, op 열린 정도, lk 잠금 풀림 */
const DUST=NO+`uniform vec3 C;uniform float op,lk;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2((u.x-.5)*as,u.y-.5);float ax=abs(p.x);vec3 o=vec3(0.);float al=0.;
 if(q>0.){float w=.05+.42*(1.-exp(-q*3.2));vec2 f=vec2(ax*4.2-q*1.5,p.y*4.6+sign(p.x)*9.);float d=F(f+F(f*1.7-q)*1.4);float e=smoothstep(w,w*.12,ax+(d-.5)*.22)*smoothstep(.36,.72,d+.12)*exp(-q*2.3)*smoothstep(0.,.03,q);o+=vec3(.30,.27,.34)*e*.95+C*e*.22;al+=e*.85;}
 float gap=op*as*.54;float in_=smoothstep(gap+.004,gap-.004,ax)*step(.0005,op);
 float ray=pow(F(vec2(p.y*3.2+p.x*1.5,t*.8)),2.)*F(vec2(p.y*7.-ax*5.,-t*1.6)+4.);float k=lk*(1.-smoothstep(.35,1.,op));
 float sx=abs(ax-gap);float wd=.35+1.3*F(vec2(p.y*4.5,t*1.3));float fl=smoothstep(.30,.62,F(vec2(p.x*7.+p.y*2.,p.y*7.-t*1.1)));float g=exp(-sx*mix(60.,15.,lk)/wd)*(.15+fl*1.0+ray*.9)*k*(1.-op*.8);o+=(C*.95+.10)*g;al+=g*.55;
 float fg=F(vec2(p.x*4.,p.y*4.-t*1.2)+F(p*7.+t)*.9);float s=in_*(1.-smoothstep(.02,.62,op))*(.18+smoothstep(.35,.8,fg)*.8);o+=mix(vec3(.05,.03,.08),C*.75+.08,smoothstep(.4,.85,fg))*s;al+=s;
 gl_FragColor=vec4(min(o,1.),clamp(al,0.,1.));}`;
/* 분대: 세 속성의 연기가 아래에서 위로 화면을 쓸고 지나감. h1 앞, h2 뒤 */
const SWEEP=NO+`uniform vec3 A,B,C;uniform float h1,h2;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2(u.x*as,u.y);vec2 dr=normalize(vec2(.34,1.));vec2 q2=vec2(dot(p,vec2(dr.y,-dr.x)),dot(p,dr));
 vec2 f=vec2(q2.x*6.5,q2.y*1.5-t*2.6);vec2 w=vec2(F(f+t*.4),F(f+8.-t*.3))-.5;float d=F(f+w*1.7),d2=F(f*2.4+w*3.+d);
 float n1=(F(vec2(q2.x*7.,q2.y*2.-t))-.5)*.42+(n(vec2(q2.x*60.,q2.y*4.-t*3.))-.5)*.10;float s=q2.y+n1;
 float al=smoothstep(h1+.03,h1-.05,s)*smoothstep(h2-.05,h2+.03,s);
 float x=u.x+(F(vec2(q2.y*3.-t,2.))-.5)*.5;vec3 c=mix(mix(A,C,smoothstep(.25,.45,x)),B,smoothstep(.55,.75,x));
 vec3 o=c*(.035+pow(clamp(d*1.25-.1,0.,1.),2.6)*1.05)+mix(c,vec3(1.),.25)*pow(clamp(d2*1.5-.45,0.,1.),3.)*.8;
 float ed=exp(-abs(s-h1)*16.)+exp(-abs(s-h2)*16.);o+=c*ed*.7;
 gl_FragColor=vec4(min(o,1.)*al,al);}`;
let cv,gl,PR={},TX={},IM={},raf=0,ok=null;
function init(){if(ok!=null)return ok;try{cv=document.createElement('canvas');cv.className='zfxC';gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return ok=false;const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 for(const [k,f] of[['fuse',FUSE],['dust',DUST],['sweep',SWEEP]]){const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));PR[k]={P,u:{}}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=null;PR={};TX={}});return ok=true}catch(e){console.warn('zfx',e);return ok=false}}
const U=(k,n)=>PR[k].u[n]??=gl.getUniformLocation(PR[k].P,n),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function use(k,w,h){cv.width=Math.round(w);cv.height=Math.round(h);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PR[k].P);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniform2f(U(k,'R'),cv.width,cv.height)}
function load(src){return IM[src]??=new Promise((r,j)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IM[src];j(Error('image'))};i.src=src})}
function tex(src,i){if(TX[src]){gl.bindTexture(gl.TEXTURE_2D,TX[src]);return}const x=TX[src]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
/* f(지난 초)가 false면 끝 */
function run(f){cancelAnimationFrame(raf);const t0=performance.now();const go=()=>{let r=false;try{r=f((performance.now()-t0)/1000)}catch(e){console.warn(e)}if(r!==false)raf=requestAnimationFrame(go)};go()}
const draw=()=>gl.drawArrays(gl.TRIANGLES,0,3);
return{init,U,rgb,use,load,tex,run,draw,get cv(){return cv},get gl(){return gl}}})();

/* ── 융합 등장 ── a, b: {img, c}. at초에 부딪히고 dur초에 끝. go는 연출이 스킬로 넘어가는 순간 */
function zFuse(a,b,name,host,go,{dur=1.55,hold=1.2}={}){
 const d=document.createElement('div');d.className='zfuse';const n=[...name].length;d.style.cssText=`--a:${a.c};--b:${b.c};--d:${dur}s;--fs:${n>9?10.4:n>7?12.2:14}`;
 d.innerHTML=`<div class="st"><div class="p b"><i style="background-image:url(${b.img})"></i></div><div class="p a"><i style="background-image:url(${a.img})"></i></div><div class="nm" data-t="${name}">${name}</div></div>`;host.append(d);
 if(ZFX.init()){const c=ZFX.cv,k=Math.min(1,900/Math.max(innerWidth,innerHeight));d.prepend(c);const H=host.clientHeight||innerHeight,W=host.clientWidth||innerWidth;ZFX.use('fuse',W*k,H*k);const g=ZFX.gl;g.uniform3fv(ZFX.U('fuse','A'),ZFX.rgb(a.c));g.uniform3fv(ZFX.U('fuse','B'),ZFX.rgb(b.c));g.uniform1f(ZFX.U('fuse','Y'),.56);g.uniform1f(ZFX.U('fuse','Hh'),.205);
  ZFX.run(t=>{if(t>dur||!d.isConnected){return false}g.uniform1f(ZFX.U('fuse','t'),t+3);g.uniform1f(ZFX.U('fuse','q'),t/dur);ZFX.draw()})}else d.classList.add('nogl');
 setTimeout(go,hold*1000);setTimeout(()=>d.remove(),dur*1000);return d}

/* ── 콘텐츠 진입 ── 그림을 키우지 않음. kind 0 하강 1 봉쇄 2 격전 3 추격, -1 제로 섹터. f: 새 화면으로 바꾸는 함수 */
const ZC=['#9a4dff','#a98bff','#ff2a3a','#ff7a2a'],zcol=k=>ZC[k]||ZC[0],zw=s=>new Promise(r=>setTimeout(r,s*1000));
const box=h=>[h.clientWidth||innerWidth,h.clientHeight||innerHeight];
/* 1 격리문: 양쪽 문이 닫히고, 잠금이 돌아 풀리면 새 화면으로 열림 */
async function zGate(kind,r,f,host,P){const[W,H]=box(host),gh=Math.max(H,W*1.5),gw=gh*2/3,D=gw*.672,cy=H/2+(757/1536-.5)*gh,d=document.createElement('div');d.className='zgate';
 d.style.cssText=`--c:${zcol(kind)};--gh:${gh}px;--gw:${gw}px;--D:${D}px;--cy:${cy}px`;const lock=`<div class="lk"><i class="in"></i><i class="ot"></i>${P.icon?`<img alt="" src="${P.icon}">`:''}</div>`;
 d.innerHTML=`<div class="lf l"><b></b>${lock}</div><div class="lf r"><b></b>${lock}</div>`;host.append(d);const L=[...d.querySelectorAll('.lf')],A=(e,k,o)=>e.animate(k,{fill:'both',...o});
 const gl=ZFX.init();let ti=0,op=0,lk=0,t9=0;if(gl){const c=ZFX.cv,k=Math.min(1,900/Math.max(W,H));d.append(c);ZFX.use('dust',W*k,H*k);const g=ZFX.gl;g.uniform3fv(ZFX.U('dust','C'),ZFX.rgb(zcol(kind)));ZFX.run(t=>{if(!d.isConnected)return false;const n=performance.now()/1000;g.uniform1f(ZFX.U('dust','t'),t+3);g.uniform1f(ZFX.U('dust','q'),ti?n-ti:0);g.uniform1f(ZFX.U('dust','op'),t9?op=Math.min(1,(e=>e*e*(3-2*e))(Math.min(1,(n-t9)/.5))):0);g.uniform1f(ZFX.U('dust','lk'),lk?Math.min(1,(n-lk)/.3):0);ZFX.draw()})}
 L.forEach((e,i)=>A(e,[{transform:`translateX(${i?104:-104}%)`},{transform:'none'}],{duration:250,easing:'cubic-bezier(.6,0,.95,.55)'}));await zw(.25);P.snd?.(0);ti=performance.now()/1000;
 A(d,[{transform:'none'},{transform:'translate(-2px,1px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:170});
 const ot=d.querySelectorAll('.ot'),inn=d.querySelectorAll('.in');ot.forEach(e=>A(e,[{transform:'rotate(-46deg) scale(1.32)',opacity:0},{transform:'rotate(-4deg) scale(1)',opacity:1,offset:.75},{transform:'rotate(0) scale(1)',opacity:1}],{duration:270,easing:'cubic-bezier(.2,.8,.3,1)'}));inn.forEach(e=>A(e,[{transform:'rotate(60deg)',opacity:0},{transform:'none',opacity:1}],{duration:270,easing:'ease-out'}));
 let ok=false;const job=(async()=>{await zw(.06);await f()})().finally(()=>ok=true);await zw(.33);
 /* 불러오는 중이면 안쪽 고리가 계속 돎 */if(!ok){const sp=[...inn].map(e=>e.animate([{transform:'none'},{transform:'rotate(360deg)'}],{duration:2600,iterations:Infinity}));await job.catch(()=>{});sp.forEach(a=>a.cancel())}
 lk=performance.now()/1000;P.snd?.(1);ot.forEach(e=>A(e,[{transform:'none'},{transform:'rotate(67.5deg)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));inn.forEach(e=>A(e,[{transform:'none',filter:'none'},{transform:'rotate(-90deg)',filter:'brightness(1.5)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));await zw(.31);
 t9=performance.now()/1000;L.forEach((e,i)=>A(e,[{transform:'none'},{transform:`translateX(${i?3:-3}%)`,offset:.16},{transform:`translateX(${i?108:-108}%)`}],{duration:500,easing:'cubic-bezier(.5,0,.35,1)'}));await zw(.52);d.remove();await job}
/* 2 화면 붕괴: 현재 보이는 화면 자체가 조각남 */
async function zBreak(kind,r,f,host,P){const[W,H]=box(host),src=P.src,hb=host.getBoundingClientRect(),tx=r?r.left-hb.left+r.width/2:W/2,ty=r?r.top-hb.top+r.height/2:H*.5,d=document.createElement('div');d.className='zbreak';d.style.setProperty('--c',zcol(kind));
 const S=[];if(kind===3){const a=.30*H,b=.70*H,j=[...Array(41)].map((_,i)=>{const q=Math.sin(i*91.7)*43758.5,v=q-Math.floor(q)-.5,u=Math.sin(i*.9)*9;return[Math.min(W,Math.max(0,i/40*W+(i%40?v*W/70:0))),a+(b-a)*i/40+v*17+u]});S.push([[0,0],[W,0],...j.slice().reverse()],[[0,H],...j,[W,H]].map(x=>x))}
 else{const nx=W>H?6:3,ny=W>H?4:6,R=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5,q=Math.sin(i*269.5+j*183.3)*43758.5;return[s-Math.floor(s)-.5,q-Math.floor(q)-.5]},pt=(i,j)=>{const[a,b]=R(i,j);return[(i+(i>0&&i<nx?a*.75:0))*W/nx,(j+(j>0&&j<ny?b*.75:0))*H/ny]};for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];if((i+j)%2)S.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);else S.push(q)}}
 const E=S.map((q,n)=>{const w=document.createElement('div'),x=q.reduce((a,b)=>a+b[0],0)/q.length,y=q.reduce((a,b)=>a+b[1],0)/q.length;w.className='sd';const c=document.createElement('div');c.className='cl';c.style.clipPath=`polygon(${q.map(([a,b])=>a.toFixed(1)+'px '+b.toFixed(1)+'px').join()})`;c.append(src.cloneNode(true));w.append(c);w.style.transformOrigin=`${x}px ${y}px`;d.append(w);return{w,x,y,n,h:(Math.sin(n*78.2)*43758.5%1+1)%1}});
 host.append(d);await new Promise(q=>requestAnimationFrame(q));P.snd?.(0);let ok=false;const job=(async()=>f())().finally(()=>ok=true);
 /* 금이 가며 벌어짐 */
 const Z=(kind===3?1:.5+0);E.forEach(({w,x,y,h,n})=>{const k=kind===3?(n?1:-1):0,g=kind===3?`translate(${k*-7}px,${k*5}px)`:`translate(${(x-tx)/W*9}px,${(y-ty)/H*12}px) rotate(${(h-.5)*1.6}deg)`;w.animate([{transform:'none'},{transform:g}],{duration:90,fill:'both',easing:'cubic-bezier(.1,.9,.3,1)'});w._g=g});await zw(.15);await job;P.snd?.(1);let mx=0;
 E.forEach(({w,x,y,h,n})=>{let t,del,dur,ez,fl='brightness(.45)';const dx=x-tx,dy=y-ty,L=Math.hypot(dx,dy)||1,far=L/Math.hypot(W,H);
  if(kind===0||kind===-1){t=`translate(${(h-.5)*W*.16}px,${H*1.25-y*.25}px) rotate3d(${1},${h-.5},${(h-.5)*.7},${70+h*90}deg)`;del=(1-y/H)*230+h*70;dur=470;ez='cubic-bezier(.55,.02,.95,.62)'}
  else if(kind===1){t=`translate(${-dx}px,${-dy}px) rotate(${(h>.5?1:-1)*(120+h*160)}deg) scale(.02)`;del=far*330+h*40;dur=360;ez='cubic-bezier(.6,-.12,.9,.5)';fl='brightness(.25) saturate(2)'}
  else if(kind===2){t=`translate3d(${dx/L*W*1.1+dx}px,${dy/L*H*.85+dy}px,${240+h*420}px) rotate3d(${dy/L},${-dx/L},${h-.5},${80+h*140}deg)`;del=far*260;dur=620;ez='cubic-bezier(.42,.02,.5,1)';fl='brightness(.6)'}
  else{const s=n?1:-1;t=`translate(${s*-W*1.06}px,${s*H*.16}px) rotate(${s*-5}deg)`;del=70;dur=460;ez='cubic-bezier(.6,0,.75,.4)';fl='brightness(.8) drop-shadow(0 0 2px #ffb074) drop-shadow(0 5px 10px rgba(0,0,0,.9))'}
  mx=Math.max(mx,del+dur);w.animate([{transform:w._g,filter:kind===3?'brightness(1) drop-shadow(0 0 2px #ffb074) drop-shadow(0 5px 10px rgba(0,0,0,.9))':'brightness(1)'},{transform:t,filter:fl}],{duration:dur,delay:del,fill:'both',easing:ez})});
 if(kind===2){const q=document.createElement('i');q.className='fl';q.style.left=tx+'px';q.style.top=ty+'px';d.prepend(q)}
 await zw(mx/1000+.02);d.remove()}
/* 3 분대 돌입: 편성한 요원 셋이 치고 올라가고, 뒤따르는 연기가 화면을 쓸고 지나감 */
async function zSquad(kind,r,f,host,P){const[W,H]=box(host),T=P.team,d=document.createElement('div');d.className='zsquad';d.innerHTML=T.map((a,i)=>`<div class="p p${i}" style="--a:${a.c}"><i style="background-image:url(${a.img})"></i></div>`).join('');host.append(d);P.snd?.(0);
 const ez=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;let hold=0,t0=0;if(ZFX.init()){const c=ZFX.cv,k=Math.min(1,900/Math.max(W,H));d.prepend(c);ZFX.use('sweep',W*k,H*k);const g=ZFX.gl;['A','B','C'].forEach((n,i)=>g.uniform3fv(ZFX.U('sweep',n),ZFX.rgb((T[i]||T[0]).c)));ZFX.run(t=>{if(!d.isConnected)return false;t0=t;const o=hold?Math.max(0,t-hold):0;g.uniform1f(ZFX.U('sweep','t'),t+3);g.uniform1f(ZFX.U('sweep','h1'),-.35+2.2*ez(Math.min(1,t/.5)));g.uniform1f(ZFX.U('sweep','h2'),hold?-.4+2.2*ez(Math.min(1,o/.52)):-.6);ZFX.draw()})}else d.style.background='#07040c';
 const Q=[...d.querySelectorAll('.p')],X=[[-70,70],[70,60],[0,95]];Q.forEach((e,i)=>e.animate([{transform:`translate(${X[i][0]}%,${X[i][1]}%) scale(1.3)`,filter:'blur(9px) brightness(.4)',opacity:0},{transform:'none',filter:'none',opacity:1}],{duration:300,delay:110+i*95,fill:'both',easing:'cubic-bezier(.12,.85,.3,1)'}));
 await zw(.56);let ok=false;await f();await zw(.24);P.snd?.(1);hold=t0||1;Q.forEach((e,i)=>e.animate([{transform:'none',filter:'none',opacity:1},{transform:`translate(${28+i*8}%,-135%) scale(1.12)`,filter:'blur(8px) brightness(1.7)',opacity:.0}],{duration:360,delay:[60,120,0][i],fill:'both',easing:'cubic-bezier(.55,0,.9,.6)'}));await zw(.56);d.remove()}
const zEnter=(style,...a)=>[zGate,zBreak,zSquad][style](...a);
Object.assign(window,{ZFX,zFuse,zEnter,zGate,zBreak,zSquad});
