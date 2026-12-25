"""제로 섹터 TEST 반영(2026-12-24, 멱등). 전투 내용은 deeplab1223/(deep.js, deep.css, 시안과 같은 파일), 본 게임 연결은 zero_test1224/(host.js, host.css), 맵은 zero1224/out/zmap.json.
deep.js, deep.css, 맵은 실행되지 않는 글(text/plain)로 넣어 두고, 입구를 누를 때만 별도 창에서 쓴다. 서버: supabase/TEST_ZERO_SECTOR_20261224.sql. build_all 맨 끝."""
import sys,os,re,json
D=os.path.dirname(os.path.abspath(__file__));P=sys.argv[1] if len(sys.argv)>1 else 'docs/test/index.html'
R=lambda f:open(os.path.join(D,f),encoding='utf-8').read()
s=open(P,encoding='utf-8').read();s=re.sub(r'<!--ZERO24 BEGIN-->.*?<!--ZERO24 END-->','',s,flags=re.S)
esc=lambda t:t.replace('</script','<\\/script').replace('</SCRIPT','<\\/SCRIPT')
js,css=R('deeplab1223/deep.js'),R('deeplab1223/deep.css');assert '<!--' not in js and '<!--' not in css
Z=json.loads(R('zero1224/out/zmap.json'));z=json.dumps({k:Z[k] for k in('props','extra','scene')},separators=(',',':'))
b='<!--ZERO24 BEGIN--><style>'+R('zero_test1224/host.css')+'</style><script type="text/plain" id="zsMap">'+z+'</script><script type="text/plain" id="zsCss">'+esc(css)+'</script><script type="text/plain" id="zsJs">'+esc(js)+'</script><script id="zsHost">'+esc(R('zero_test1224/gate.js')+R('zero_test1224/host.js'))+'</script><script type="text/plain" id="ptJs">'+esc(R('patrol_test1225/field.js'))+'</script><style id="ptCss">'+R('patrol_test1225/host.css')+'</style><script id="ptHost">'+esc(R('patrol_test1225/host.js'))+'</script><!--ZERO24 END-->'
s=s.rstrip()+b+'\n';open(P,'w',encoding='utf-8').write(s);print('ok zero24')
