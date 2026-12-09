/* 요원 전용 갈래 시안 실험실: 버튼을 누르면 그 갈래 연출을 2.4초마다 반복 */
(()=>{
const L=[['i1','아이언사이드','하이브','ironside'],['i2','아이언사이드','헥사 레인','ironside'],['i3','아이언사이드','카운터 노바','ironside'],['a1','이지스','썬더 월','aegis'],['a2','이지스','오버차지','aegis'],['a3','이지스','매그넷','aegis'],['b1','블랙박스','테서랙트','blackbox'],['b2','블랙박스','그리드락','blackbox'],['b3','블랙박스','오버플로','blackbox']];
let sel='i1',lv=4,T=null;
const el=document.createElement('div');el.id='agLab';el.innerHTML=`<style>
#agLab{position:fixed;left:0;right:0;bottom:0;z-index:9500;background:linear-gradient(transparent,rgba(8,6,14,.92) 18%);padding:18px 8px calc(8px + env(safe-area-inset-bottom,0px));color:#efe7f7;font:700 12px -apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
#agLab .hd{display:flex;align-items:center;gap:8px;margin:0 2px 6px}#agLab .hd img{width:26px;height:26px;border-radius:6px}#agLab .hd b{font-size:14px}#agLab .hd span{color:#b9a6d6;font-size:12px}
#agLab .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}#agLab .l{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-top:5px}
#agLab button{all:unset;box-sizing:border-box;text-align:center;background:#1f1830;color:#d9cfe8;border-radius:8px;padding:7px 2px;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px}
#agLab button img{width:18px;height:18px;border-radius:4px}#agLab button.on{background:#c7a0ff;color:#160f22}</style><div class="hd"></div><div class="g"></div><div class="l"></div>`;
document.body.append(el);const hd=el.querySelector('.hd'),g=el.querySelector('.g'),l=el.querySelector('.l');
const ic=id=>{try{return AGENT_ICONS[id]?'<img src="'+AGENT_ICONS[id]+'">':''}catch(_){return ''}};
function go(){try{if(mode==='play'&&p){p.weapons={};p.fusions={};p.hp=p.maxHp=Math.max(p.maxHp,1e6);p.next=1e9;window.__agBr[sel](lv)}}catch(e){console.warn(e)}}
function set(k){sel=k;if(T)clearInterval(T);go();T=setInterval(go,2600);render()}
function render(){const c=L.find(v=>v[0]===sel);hd.innerHTML=ic(c[3])+'<b>'+c[1]+'  '+c[2]+'</b><span>'+(lv===4?'진화':'단계 '+lv)+'</span>';g.innerHTML='';l.innerHTML='';
 for(const [k,n,t,id] of L){const b=document.createElement('button');b.innerHTML=ic(id)+t;if(k===sel)b.className='on';b.onclick=e=>{e.stopPropagation();set(k)};g.append(b)}
 for(let i=1;i<=4;i++){const b=document.createElement('button');b.textContent=i===4?'진화':'단계 '+i;if(i===lv)b.className='on';b.onclick=e=>{e.stopPropagation();lv=i;set(sel)};l.append(b)}}
window.__agOnce=k=>{sel=k;if(T)clearInterval(T);T=null;go();render()};
render();
let tries=0;const kick=setInterval(()=>{tries++;try{const bt=document.querySelector('#aiuBoot');if(bt)bt.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}catch(_){}
 try{if(typeof mode!=='undefined'&&mode==='play'&&p){clearInterval(kick);if(!window.__agNoLoop)set(sel);return}if(tries===3){progression.owned=AGENTS.map(a=>a.id);menu();setup();start()}}catch(_){}if(tries>25)clearInterval(kick)},800);
setInterval(()=>{try{if(mode==='play'&&p){p.weapons={};p.next=1e9;p.hp=p.maxHp;while(enemies.length<26&&addEnemy());enemies.forEach(e=>{if(e.type==='boss')return;if(!e._lab){e._lab=1;const a=Math.random()*6.283,d=110+Math.random()*230;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d*.85;e.hp=e.maxHp=Math.max(e.maxHp,3000)}e.speed=0;e.specialCd=99})}}catch(_){}},500);
})();
