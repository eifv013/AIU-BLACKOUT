"""파일 수를 줄임: 그림, 소리, json을 pk.js 하나로. CSS가 부르는 그림만 파일로 남김"""
import pathlib,base64,json,re,mimetypes,shutil
O=pathlib.Path('/home/claude/deep/art_patrol');h=(O/'index.html').read_text();K={};keep=[]
for f in sorted(O.rglob('*')):
  if not f.is_file() or f.name=='index.html':continue
  u=str(f.relative_to(O))
  if u in['deep/'+x+'.webp' for x in('credits','cores','parts','alloy','tacticalData','residualCore')] or u.startswith(('hud/z/gl','hud/z/gr','hud/z/lo','hud/z/li')):keep.append(u);continue
  if not(u.startswith(('fx/zero','audio/chapter','hud/z/')) or (u.startswith('agent-art') and 'nightfall' not in u) or (u.startswith('deep/') and 'camp' not in u) or f.stat().st_size>6e6):K[u]='data:'+(mimetypes.guess_type(u)[0] or 'image/webp')+';base64,'+base64.b64encode(f.read_bytes()).decode()
  f.unlink()
for d in sorted(O.rglob('*'),reverse=True):
  if d.is_dir() and not any(d.iterdir()):d.rmdir()
(O/'pk.js').write_text('window.__PK='+json.dumps(K)+r''';(()=>{const K=__PK,B=new URL('.',document.baseURI).pathname,k=u=>{if(typeof u!=='string'||u.length>300||/^(data|blob):/.test(u))return'';let q=u.split('?')[0].split('#')[0];if(q.startsWith(location.origin))q=q.slice(location.origin.length);if(q.startsWith(B))q=q.slice(B.length);q=q.replace(/^\.?\//,'').replace(/^.*\/AIU-BLACKOUT\/test\//,'');return K[q]?q:''},bin=s=>{const b=atob(s.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:s.slice(5,s.indexOf(';'))})};
for(const[C,f]of[[HTMLImageElement,s=>s],[HTMLMediaElement,s=>URL.createObjectURL(bin(s))]]){const d=Object.getOwnPropertyDescriptor(C.prototype,'src');Object.defineProperty(C.prototype,'src',{...d,set(v){const q=k(v);d.set.call(this,q?f(K[q]):v)}})}
const f=window.fetch;window.fetch=function(u,o){const q=k(typeof u==='string'?u:u?.url);return q?Promise.resolve(new Response(bin(K[q]))):f.apply(this,arguments)}})();''')
i=h.index('<body>')+6;(O/'index.html').write_text(h[:i]+'<script src="pk.js"></script>'+h[i:])
L=[str(f.relative_to(O)) for f in sorted(O.rglob('*')) if f.is_file()];print(len(L),L,(O/'pk.js').stat().st_size//1000)
