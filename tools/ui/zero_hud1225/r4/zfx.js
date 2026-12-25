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
/* 진입: 그림 속 일식으로 들어감. mode 0 하강 1 봉쇄 2 격전 3 추격 */
const ENTER=NO+`uniform sampler2D T;uniform vec2 E,I;uniform float M,z,o_,V,Cy;uniform vec3 C;
vec3 tx(vec2 p){vec2 u=E+p/I;return texture2D(T,clamp(u,.002,.998)).rgb;}
void main(){vec2 S=vec2(R.x/R.y,1.);float g=z*z*(3.-2.*z);float sc=mix(1.,.10,pow(g,1.25));vec2 c0=vec2(.5*S.x,mix(Cy,.52,1.-sc));vec2 p=gl_FragCoord.xy/R.y-c0;float r=length(p),a=atan(p.y,p.x);
 vec2 v=p;float vr=V*I.y;/* 그림에서 일식 반지름 */
 if(M<.5){float sw=g*2.6*exp(-r*1.6)+g*.7;a+=sw;v=vec2(cos(a),sin(a))*r;}
 if(M>.5&&M<1.5){v+=(vec2(F(p*4.+t),F(p*4.+9.-t))-.5)*.10*g;}
 if(M>1.5&&M<2.5){float b=sin(clamp(z*2.6,0.,1.)*6.283)*.045;sc*=1.-b;float wv=smoothstep(.06,.0,abs(r-z*1.5+.12));v+=p/max(r,.001)*wv*.05;}
 float cut=0.;if(M>2.5){vec2 nn=normalize(vec2(.62,1.));float s=dot(p,nn)+(n(vec2(dot(p,vec2(1.,-.62))*9.,2.))-.5)*.025;float op=smoothstep(.30,1.,z);op=op*op*.95;float sd=sign(s);cut=smoothstep(op,op-.012,abs(s))*step(.001,op);v=p-nn*sd*op-vec2(1.,-.62)*sd*op*.22;
  float fr=smoothstep(.16,.30,z);float gl=exp(-abs(abs(s)-op)*mix(120.,46.,op))*fr*step(length(p),fr*3.);cut=max(cut,0.);sc=mix(1.,.86,g);v*=sc;vec3 c=tx(v);
  c=mix(c,vec3(.004,.0,.01),cut);c+=C*gl*(1.2-op*.6)+vec3(1.)*pow(gl,4.)*.5;c*=1.;float bl=smoothstep(.80,1.,z);c=mix(c,vec3(.005,.002,.012),bl);
  float ds=r*.95+(F(p*6.+3.)-.5)*.52+(n(p*48.)-.5)*.05;float E2=o_*1.62-.24;float al=smoothstep(E2-.008,E2+.012,ds);{float bd=max(0.,1.-(ds-E2)/.11);float fk=.25+1.3*pow(F(p*17.-t*2.),1.6);c+=(C*pow(bd,2.2)*1.5+vec3(1.,.9,.8)*pow(bd,14.)*.55)*fk*step(.001,o_);}gl_FragColor=vec4(c*al,al);return;}
 v*=sc;vec3 c=vec3(0.);
 /* 빨려드는 잔상 */
 for(int i=0;i<7;i++){float k=1.+float(i)*.022*g*(1.+r);c+=tx(v*k);}c/=7.;
 float vis=vr/sc;
 if(M>.5&&M<1.5){/* 침식이 바깥에서 안으로 타들어 옴 */float e=1.02-g*1.15;float w=r+(F(p*5.+vec2(0.,t*.5))-.5)*.5+(n(p*22.)-.5)*.06;float b=smoothstep(e-.02,e+.05,w);c=mix(c,vec3(.01,.004,.02)+C*.10*F(p*7.-t),b);{float bw=max(0.,1.-abs(w-e)/.10);c=mix(c,c*.35,smoothstep(.0,.35,bw)*.6)+C*pow(bw,2.)*(.35+F(p*16.-t))*.85*step(.02,z);}}
 if(M>1.5&&M<2.5){float wv=smoothstep(.10,.0,abs(r-z*1.5+.12));c+=C*wv*.75;c+=C*exp(-r*7.)*sin(clamp(z*1.6,0.,1.)*3.14)*.9;}
 /* 일식이 커져 화면을 삼킴 */
 float hole=max(vis*.97,mix(0.,1.35,smoothstep(.62,1.,z)));float ed=r+(F(p*6.+vec2(0.,t))-.5)*.12*g*r*2.;float in2=smoothstep(hole,hole*.9-.004,ed)*smoothstep(.0,.25,z);
 c+=C*exp(-abs(ed-hole)*mix(30.,13.,g))*g*(M>.5&&M<1.5?.45:.9);c=mix(c,vec3(.005,.002,.012),in2);
 float ds=r*.95+(F(p*6.+3.)-.5)*.52+(n(p*48.)-.5)*.05;float E2=o_*1.62-.24;float al=smoothstep(E2-.008,E2+.012,ds);{float bd=max(0.,1.-(ds-E2)/.11);float fk=.25+1.3*pow(F(p*17.-t*2.),1.6);c+=(C*pow(bd,2.2)*1.5+vec3(1.,.9,.8)*pow(bd,14.)*.55)*fk*step(.001,o_);}
 gl_FragColor=vec4(min(c,1.)*al,al);}`;
let cv,gl,PR={},TX={},IM={},raf=0,ok=null;
function init(){if(ok!=null)return ok;try{cv=document.createElement('canvas');cv.className='zfxC';gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return ok=false;const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 for(const [k,f] of[['fuse',FUSE],['enter',ENTER]]){const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));PR[k]={P,u:{}}}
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

/* ── 콘텐츠 진입 ── kind 0~3, r: 누른 카드 자리, f: 새 화면으로 바꾸는 함수(기다림) */
const ZEN=[{e:[.667,.345],v:.054,c:'#9a4dff'},{e:[.787,.677],v:.072,c:'#a98bff'},{e:[.676,.634],v:.088,c:'#ff2a3a'},{e:[.745,.735],v:.026,c:'#ff7a2a'}];
async function zEnter(kind,r,src,f,host,{slow=1,title=''}={}){const K=ZEN[kind],d=document.createElement('div');d.className='zent';const W=host.clientWidth||innerWidth,H=host.clientHeight||innerHeight,hb=host.getBoundingClientRect(),x=r?[r.top-hb.top,hb.right-r.right,hb.bottom-r.bottom,r.left-hb.left]:[0,0,0,0];
 d.style.setProperty('--r',x.map(v=>Math.max(0,v)+'px').join(' '));if(title)d.innerHTML=`<div class="ti">${title}</div>`;host.append(d);let im=null;try{im=await ZFX.load(src)}catch(_){}
 if(!im||!ZFX.init()){d.classList.add('full');await new Promise(q=>setTimeout(q,260));try{await f()}finally{d.classList.add('o');setTimeout(()=>d.remove(),320)}return}
 const c=ZFX.cv,k=Math.min(1.5,devicePixelRatio||1,1500/H);d.prepend(c);ZFX.use('enter',W*k,H*k);const g=ZFX.gl,u=n=>ZFX.U('enter',n);ZFX.tex(src,im);
 /* 그림을 화면보다 크게: 일식이 화면 가운데 위에 오도록 */const as=W/H,ia=im.width/im.height,e=K.e;let ih=Math.max(1.02,(as*.5)/(ia*Math.min(e[0],1-e[0])));
 g.uniform2f(u('E'),e[0],e[1]);g.uniform2f(u('I'),ih*ia,ih);g.uniform1f(u('M'),kind);g.uniform1f(u('V'),K.v);g.uniform1f(u('Cy'),Math.min(e[1]*ih,Math.max(1-(1-e[1])*ih,.52)));g.uniform3fv(u('C'),ZFX.rgb(K.c));
 let done=false,t1=0,t2=0;const D=.92*slow;requestAnimationFrame(()=>d.classList.add('full'));let started=false;
 await new Promise(res=>{ZFX.run(t=>{if(!d.isConnected){res();return false}const z=Math.min(1,Math.max(0,(t-.12)/D));g.uniform1f(u('t'),t+2);g.uniform1f(u('z'),z);if(z>=1&&!started){started=true;(async()=>{try{await f()}finally{await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));done=true}})()}
   if(done&&!t1){t1=t;d.classList.add('o')}const o=t1?Math.min(1,(t-t1)/.46):0;g.uniform1f(u('o_'),o);ZFX.draw();if(o>=1){d.remove();res();return false}})})}
Object.assign(window,{ZFX,zFuse,zEnter,ZEN});
