(()=>{
/* 제로 섹터 격리문 진입(원본 zero_hud1225/r5/zfx.js). 연기, 빛, 그림이 빨려드는 움직임을 WebGL로 실시간으로 그림 */
const ZFX=(()=>{
const NO=`precision highp float;uniform vec2 R;uniform float t,q;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float F(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
/* 문: 닫힐 때 이는 먼지와 틈에서 새는 빛. q 부딪힌 뒤 시간, op 열린 정도, lk 잠금 풀림 */
const DUST=NO+`uniform vec3 C;uniform float op,lk;
void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y;vec2 p=vec2((u.x-.5)*as,u.y-.5);float ax=abs(p.x);vec3 o=vec3(0.);float al=0.;
 if(q>0.){float w=.05+.42*(1.-exp(-q*3.2));vec2 f=vec2(ax*4.2-q*1.5,p.y*4.6+sign(p.x)*9.);float d=F(f+F(f*1.7-q)*1.4);float e=smoothstep(w,w*.12,ax+(d-.5)*.22)*smoothstep(.36,.72,d+.12)*exp(-q*2.3)*smoothstep(0.,.03,q);o+=vec3(.30,.27,.34)*e*.95+C*e*.22;al+=e*.85;}
 float gap=op*as*.54;float in_=smoothstep(gap+.004,gap-.004,ax)*step(.0005,op);
 float ray=pow(F(vec2(p.y*3.2+p.x*1.5,t*.8)),2.)*F(vec2(p.y*7.-ax*5.,-t*1.6)+4.);float k=lk*(1.-smoothstep(.35,1.,op));
 float sx=abs(ax-gap);float wd=.35+1.3*F(vec2(p.y*4.5,t*1.3));float fl=smoothstep(.30,.62,F(vec2(p.x*7.+p.y*2.,p.y*7.-t*1.1)));float g=exp(-sx*mix(60.,15.,lk)/wd)*(.15+fl*1.0+ray*.9)*k*(1.-op*.8);o+=(C*.95+.10)*g;al+=g*.55;
 float fg=F(vec2(p.x*4.,p.y*4.-t*1.2)+F(p*7.+t)*.9);float s=in_*(1.-smoothstep(.02,.62,op))*(.18+smoothstep(.35,.8,fg)*.8);o+=mix(vec3(.05,.03,.08),C*.75+.08,smoothstep(.4,.85,fg))*s;al+=s;
 gl_FragColor=vec4(min(o,1.),clamp(al,0.,1.));}`;
let cv,gl,PR={},TX={},IM={},raf=0,ok=null;
function init(){if(ok!=null)return ok;try{cv=document.createElement('canvas');cv.className='zfxC';gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return ok=false;const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 for(const [k,f] of[['dust',DUST]]){const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));PR[k]={P,u:{}}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=null;PR={};TX={}});return ok=true}catch(e){console.warn('zfx',e);return ok=false}}
const U=(k,n)=>PR[k].u[n]??=gl.getUniformLocation(PR[k].P,n),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
function use(k,w,h){cv.width=Math.round(w);cv.height=Math.round(h);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(PR[k].P);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.uniform2f(U(k,'R'),cv.width,cv.height)}
function load(src){return IM[src]??=new Promise((r,j)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>{delete IM[src];j(Error('image'))};i.src=src})}
function tex(src,i){if(TX[src]){gl.bindTexture(gl.TEXTURE_2D,TX[src]);return}const x=TX[src]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
/* f(지난 초)가 false면 끝 */
function run(f){cancelAnimationFrame(raf);const t0=performance.now();const go=()=>{let r=false;try{r=f((performance.now()-t0)/1000)}catch(e){console.warn(e)}if(r!==false)raf=requestAnimationFrame(go)};go()}
const draw=()=>gl.drawArrays(gl.TRIANGLES,0,3);
return{init,U,rgb,use,load,tex,run,draw,get cv(){return cv},get gl(){return gl}}})();

/* ── 콘텐츠 진입 ── 그림을 키우지 않음. kind 0 하강 1 봉쇄 2 격전 3 추격, -1 제로 섹터. f: 새 화면으로 바꾸는 함수 */
const ZC=['#9a4dff','#a98bff','#ff2a3a','#ff7a2a'],zcol=k=>ZC[k]||ZC[0],zw=s=>new Promise(r=>setTimeout(r,s*1000));
const box=h=>[h.clientWidth||innerWidth,h.clientHeight||innerHeight];
/* 1 격리문: 양쪽 문이 닫히고, 잠금이 돌아 풀리면 새 화면으로 열림 */
async function zGate(kind,r,f,host,P){const[W,H]=box(host),gh=Math.max(H,W*1.5),gw=gh*2/3,D=gw*.672,cy=H/2+(757/1536-.5)*gh,d=document.createElement('div');d.className='zgate';
 d.style.cssText=`--c:${zcol(kind)};--gh:${gh}px;--gw:${gw}px;--D:${D}px;--cy:${cy}px`;const lock=`<div class="lk"><i class="in"></i><i class="ot"></i>${P.icon?`<img alt="" src="${P.icon}">`:''}</div>`;
 d.innerHTML=`<div class="lf l"><b></b>${lock}</div><div class="lf r"><b></b>${lock}</div>`;host.append(d);const L=[...d.querySelectorAll('.lf')],A=(e,k,o)=>e.animate(k,{fill:'both',...o});
 const gl=ZFX.init();let ti=0,op=0,lk=0,t9=0;if(gl){const c=ZFX.cv,k=Math.min(1,560/Math.max(W,H));d.append(c);c.style.display='';ZFX.use('dust',W*k,H*k);const g=ZFX.gl;g.uniform3fv(ZFX.U('dust','C'),ZFX.rgb(zcol(kind)));ZFX.run(t=>{if(!d.isConnected)return false;const n=performance.now()/1000;/* 먼지가 가라앉은 뒤 불러오기를 기다리는 동안은 그리지 않음 */if(ti&&!lk&&n-ti>2.2){if(c.style.display!=='none')c.style.display='none';return}if(lk&&c.style.display)c.style.display='';g.uniform1f(ZFX.U('dust','t'),t+3);g.uniform1f(ZFX.U('dust','q'),ti?n-ti:0);g.uniform1f(ZFX.U('dust','op'),t9?op=Math.min(1,(e=>e*e*(3-2*e))(Math.min(1,(n-t9)/.5))):0);g.uniform1f(ZFX.U('dust','lk'),lk?Math.min(1,(n-lk)/.3):0);ZFX.draw()})}
 L.forEach((e,i)=>A(e,[{transform:`translateX(${i?104:-104}%)`},{transform:'none'}],{duration:250,easing:'cubic-bezier(.6,0,.95,.55)'}));await zw(.25);P.snd?.(0);ti=performance.now()/1000;
 A(d,[{transform:'none'},{transform:'translate(-2px,1px)'},{transform:'translate(2px,-1px)'},{transform:'none'}],{duration:170});
 const ot=d.querySelectorAll('.ot'),inn=d.querySelectorAll('.in');ot.forEach(e=>A(e,[{transform:'rotate(-46deg) scale(1.32)',opacity:0},{transform:'rotate(-4deg) scale(1)',opacity:1,offset:.75},{transform:'rotate(0) scale(1)',opacity:1}],{duration:270,easing:'cubic-bezier(.2,.8,.3,1)'}));inn.forEach(e=>A(e,[{transform:'rotate(60deg)',opacity:0},{transform:'none',opacity:1}],{duration:270,easing:'ease-out'}));
 let ok=false;const job=(async()=>{await zw(.06);await f()})().finally(()=>ok=true);await zw(.33);
 /* 불러오는 중이면 안쪽 고리가 계속 돎 */if(!ok){const sp=[...inn].map(e=>e.animate([{transform:'none'},{transform:'rotate(360deg)'}],{duration:2600,iterations:Infinity}));await job.catch(()=>{});sp.forEach(a=>a.cancel())}
 lk=performance.now()/1000;P.snd?.(1);ot.forEach(e=>A(e,[{transform:'none'},{transform:'rotate(67.5deg)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));inn.forEach(e=>A(e,[{transform:'none',filter:'none'},{transform:'rotate(-90deg)',filter:'brightness(1.5)'}],{duration:300,easing:'cubic-bezier(.6,0,.2,1)'}));await zw(.31);
 t9=performance.now()/1000;L.forEach((e,i)=>A(e,[{transform:'none'},{transform:`translateX(${i?3:-3}%)`,offset:.16},{transform:`translateX(${i?108:-108}%)`}],{duration:500,easing:'cubic-bezier(.5,0,.35,1)'}));await zw(.52);d.remove();await job}
window.aiuZeroGate=zGate})();
