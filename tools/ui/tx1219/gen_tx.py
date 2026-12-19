s=open('/home/claude/aiu-blackout/docs/test/index.html',encoding='utf-8').read()
D='/home/claude/aiu-blackout/tools/ui/tx1219/'
tx=open(D+'tx.js',encoding='utf-8').read();dc=open(D+'dlg.css',encoding='utf-8').read();tc=open(D+'tab.css',encoding='utf-8').read()
boot='''(()=>{function go(){try{loginMenu=function(){}}catch(_){}document.getElementById('aiuBoot')?.remove();try{currentCombatServerMode=()=>'local'}catch(_){}try{menu()}catch(e){console.warn(e)}
const row=(lab,attr,keys,names)=>'<div><i>'+lab+'</i>'+keys.map((k,j)=>'<button data-'+attr+'="'+k+'">'+(names?names[j]:k)+'</button>').join('')+'</div>';
const bar=document.createElement('div');bar.id='txBar';bar.innerHTML=row('전환','k',['0','A','B','C','D','E'],['현재','A','B','C','D','E'])+row('팝업','d',['0','1','2','3','4'],['현재','1','2','3','4']).replace('</div>','<button data-t="1">보기</button></div>')+row('탭','b',['0','1','2','3','4'],['현재','1','2','3','4'])+'<div><a href="archive_sian.html">기록실, 업적 시안 →</a><button data-h="1">접기</button></div>';document.body.append(bar);
const setK=k=>{window.__tx=k==='0'?'none':k;bar.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
const setD=d=>{for(let i=1;i<5;i++)document.body.classList.remove('dlg'+i);if(d!=='0')document.body.classList.add('dlg'+d);window.__txPop=d==='0'?0:1;bar.querySelectorAll('[data-d]').forEach(b=>b.classList.toggle('on',b.dataset.d===d))};
const setB=t=>{for(let i=1;i<5;i++)document.body.classList.remove('tab'+i);if(t!=='0')document.body.classList.add('tab'+t);bar.querySelectorAll('[data-b]').forEach(b=>b.classList.toggle('on',b.dataset.b===t))};
bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.k)setK(b.dataset.k);if(b.dataset.d)setD(b.dataset.d);if(b.dataset.b)setB(b.dataset.b);if(b.dataset.t)confirm('기동 훈련 연구 비용을 사용하시겠습니까?');if(b.dataset.h){bar.classList.toggle('min');b.textContent=bar.classList.contains('min')?'펴기':'접기'}};setK('A');setD('1');setB('1');window.__txSet={setK,setD,setB}}
setTimeout(go,2500)})();'''
css='<style id="txBarCss">#txBar{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:2147483600;display:flex;flex-direction:column;gap:4px;padding:5px 6px;border-radius:12px;background:#000d}#txBar div{display:flex;gap:4px;align-items:center}#txBar i{font:800 11px system-ui;color:#cdbbe8;font-style:normal;width:28px}#txBar button{white-space:nowrap;min-width:30px;height:26px;padding:0 5px;border:0;border-radius:8px;background:#2a2140;color:#e3d9f5;font:900 12px system-ui}#txBar button.on{background:linear-gradient(180deg,#8250cc,#55299a);color:#fff}#txBar a{color:#c49cff;font:800 12px system-ui;margin-right:auto}#txBar.min>div:not(:last-child){display:none}</style><style id="dlgSian">'+dc+'</style><style id="tabSian">'+tc+'</style>'
i=s.rfind('</body>');s=s[:i]+'<script>'+tx+'</script><script>'+boot+'</script>'+s[i:]
i=s.rfind('</head>');s=s[:i]+css+s[i:]
open('tx/index.html','w',encoding='utf-8').write(s);print(len(s))
