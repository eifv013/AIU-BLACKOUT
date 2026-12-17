"""레벨업 특수 전술 12종 + 아이콘, 유물 아이콘 20종, 정화 폭탄 줍는 보급품, 정예 보급품 15%, 드랍 간격 5초 (2026-12-17 TEST, 멱등).
소스: tools/ui/lv1217/{lv.js,lv.css}, 아이콘 tools/ui/ref/lv1217/{t_*.webp,r_*.webp,bomb.webp}. 그림은 index.html 안에 넣음(앱은 index.html 한 장만 읽음)."""
import sys,base64,os,re,json,glob
H=os.path.dirname(os.path.abspath(__file__));D=os.path.join(H,'lv1217');R=os.path.join(H,'ref','lv1217')
P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
s=open(P,encoding='utf-8').read()
uri=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
TI={os.path.basename(f)[2:-5]:uri(f) for f in sorted(glob.glob(os.path.join(R,'t_*.webp')))}
RI={os.path.basename(f)[2:-5]:uri(f) for f in sorted(glob.glob(os.path.join(R,'r_*.webp')))}
KI={os.path.basename(f)[2:-5]:uri(f) for f in sorted(glob.glob(os.path.join(R,'k_*.webp')))}
assert len(TI)==12 and len(RI)==20 and len(KI)==3,(len(TI),len(RI),len(KI))
js=open(os.path.join(D,'lv.js'),encoding='utf-8').read().replace('__TI__',json.dumps(TI)).replace('__RI__',json.dumps(RI)).replace('__KI__',json.dumps(KI)).replace('__BOMB__',json.dumps(uri(os.path.join(R,'bomb.webp'))))
for pat in [r'<script id="lv1217">.*?</script>',r'<style id="lv1217css">.*?</style>']:s=re.sub(pat,'',s,flags=re.S)
REP=[("add('healthy',hp>=.9,.10)","add('healthy',hp>=.9,.20/*LV1217*/)"),
 ("add('combo',p.combo>=20,.10)","add('combo',p.combo>=20,.20/*LV1217*/)"),
 ("add('close',d<=90,.12)","add('close',d<=90,.25/*LV1217*/)"),
 ("add('far',d>=180,.12)","add('far',d>=180,.25/*LV1217*/)"),
 ("add('crowd',p.protocolNearby>=5,.10)","add('crowd',p.protocolNearby>=5,.20/*LV1217*/)"),
 ("add('weak',weak,.12)","add('weak',weak,.30/*LV1217*/)"),
 ("return 1+Math.min(.25,b)}","return 1+Math.min(.45/*LV1217*/,b)}"),
 ("protocolReady('guard',20))grantBarrier(8,2)","protocolReady('guard',20))protoBarrier1217()"),
 ("protocolReady('heal',15))skillHeal(2)","protocolReady('heal',15))protoHeal1217(.10)"),
 ("protocolReady('killheal',12))skillHeal(2)","protocolReady('killheal',12))protoHeal1217(.03)"),
 ("(hasProtocol('resist')&&p.hp<=p.maxHp*.35?.08:0)","(hasProtocol('resist')&&p.hp<=p.maxHp*.35?.25/*LV1217*/:0)"),
 ("(hasProtocol('evade')&&p.hp<=p.maxHp*.35?1.08:1)","(hasProtocol('evade')&&p.hp<=p.maxHp*.35?1.25/*LV1217*/:1)"),
 ("(hasProtocol('collector')&&p.combo>=20?.08:0)","(hasProtocol('collector')&&p.combo>=20?.20/*LV1217*/:0)"),
 ("FIELD_DROP_GAP=5/*LV1217*/,","FIELD_DROP_GAP=9,"),
 ("uiButton(cards,'작전 패스','출시 준비 중',","uiButton(cards,'작전 패스',''/*LV1217 준비 중 글 뺌*/,")]  # 간격은 lv.js에서 장비 20초 / 보급품 45초로 따로 관리(원래 값으로 되돌림)
for o,n in REP:
    if n in s and o not in s:continue
    assert s.count(o)==1,('pattern',o[:50],s.count(o))
    s=s.replace(o,n)
s=s.rstrip('\n')+'\n<style id="lv1217css">'+open(os.path.join(D,'lv.css'),encoding='utf-8').read()+'</style>\n<script id="lv1217">'+js+'</script>\n'
open(P,'w',encoding='utf-8').write(s);print('ok lv1217',len(js))
