"""유물 발견(무작위 등장 연출, 등급 안내), 전투 보급관(등급순, 값 띠, 등급 안내) 개편 (2026-12-18 TEST, 멱등).
소스: tools/ui/fs1218/{fs.js,fs.css}. 그림: tools/ui/ref/ui1217/{vault_top,post_top}.jpg, tools/ui/ref/lv1217/{f_med,f_beacon}.webp, docs/test/ui/res/supplyPass.webp.
그림은 index.html 안에 넣음(앱은 index.html 한 장만 읽음). lv_1217.py(유물 아이콘) 뒤에 실행."""
import sys,base64,os,re,json
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'fs1218');R=os.path.join(H,'ref')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
assert '<script id="lv1217">' in s,'lv_1217.py 먼저'
uri=lambda f,m:'data:image/'+m+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
IMG={'V':uri(os.path.join(R,'ui1217','vault_top.jpg'),'jpeg'),'P':uri(os.path.join(R,'ui1217','post_top.jpg'),'jpeg'),'med':uri(os.path.join(R,'lv1217','f_med.webp'),'webp'),'beacon':uri(os.path.join(R,'lv1217','f_beacon.webp'),'webp'),'SP':uri(os.path.join(H,'..','..','docs','test','ui','res','supplyPass.webp'),'webp')}
js=open(os.path.join(D,'fs.js'),encoding='utf-8').read().replace('__IMG__',json.dumps(IMG))
for pat in [r'<script id="fs1218">.*?</script>\n?',r'<style id="fs1218css">.*?</style>\n?']:s=re.sub(pat,'',s,flags=re.S)
s=s.rstrip('\n')+'\n<style id="fs1218css">'+open(os.path.join(D,'fs.css'),encoding='utf-8').read()+'</style>\n<script id="fs1218">'+js+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok fs1218',len(js))
