import base64,json,pathlib,mimetypes,os
R=pathlib.Path('/home/claude/aiu-blackout/docs/test');s=(R/'hud_lab.html').read_text()
D={f.name:'data:'+('image/jpeg' if f.suffix=='.jpg' else 'image/webp')+';base64,'+base64.b64encode(f.read_bytes()).decode() for f in pathlib.Path('A').iterdir()}
a="const A=n=>'deep/'+n,";assert s.count(a)==1
s=s.replace(a,'const AD='+json.dumps(D)+',A=n=>AD[n]||n,')
os.makedirs('art_hv',exist_ok=True);open('art_hv/index.html','w').write(s);print(len(s)//1024)
import subprocess,concurrent.futures as cf
U=open('urls.txt').read().split();os.makedirs('snd',exist_ok=True)
def au(u):
  o='snd/'+u.split('/')[-1]+'.mp3'
  if not os.path.exists(o):subprocess.run(['ffmpeg','-v','error','-y','-i',str(R/u),'-ac','2' if 'chapter' in u else '1','-b:a','64k','-ar','44100',o],check=True)
  return u,'data:audio/mpeg;base64,'+base64.b64encode(open(o,'rb').read()).decode()
with cf.ThreadPoolExecutor(3) as x:S=dict(x.map(au,[u for u in U if u.startswith('audio/')]))
I={u:'data:image/webp;base64,'+base64.b64encode((R/u).read_bytes()).decode() for u in U if u.startswith(('map/fx','map/mission','fx/r126'))}
I.update({'map/z/'+f.name:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in (R/'map/z').iterdir()})
open('art_hv/m.js','w').write('window.__PK='+json.dumps(I)+';\n'+r'''(()=>{const k=u=>String(u).split('?')[0].replace(/^.*?(?=(map|audio|fx)\/)/,'');
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){const u=typeof v==='string'&&v.length<200?__PK[k(v)]:0;d.set.call(this,u||v)}})})();''')
open('art_hv/s.js','w').write('window.__PS='+json.dumps(S)+';\n'+r'''(()=>{const k=u=>'audio/'+String(u).split('?')[0].split('/audio/').pop().replace(/^audio\//,'');const bin=s=>{const b=atob(s.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
const f=window.fetch;window.fetch=function(u,o){const s=typeof u==='string'&&u.includes('audio/')&&__PS[k(u)];return s?Promise.resolve(new Response(bin(s),{status:200,headers:{'Content-Type':'audio/mpeg'}})):f.apply(this,arguments)};
const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');Object.defineProperty(HTMLMediaElement.prototype,'src',{...d,set(v){const s=typeof v==='string'&&v.includes('audio/')&&__PS[k(v)];d.set.call(this,s?URL.createObjectURL(new Blob([bin(s)],{type:'audio/mpeg'})):v)}})})();''')
h=open('art_hv/index.html').read();i=h.index('<script');h=h[:i]+'<script src="m.js"></script><script src="s.js"></script>'+h[i:];h='<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>제로 섹터 전투 화면 시안</title></head><body>\n'+h;open('art_hv/index.html','w').write(h)
import shutil
for u in U:
  if u.startswith(('fx/r122/a','fx/r123')):
    os.makedirs('art_hv/'+os.path.dirname(u),exist_ok=True);shutil.copy(R/u,'art_hv/'+u)
print({f:os.path.getsize('art_hv/'+f)//1e6 for f in('index.html','m.js','s.js')},len(S),len(I))
shutil.copytree(R/'fx/zero','art_hv/fx/zero',dirs_exist_ok=True)
shutil.copytree(R/'hud','art_hv/hud',dirs_exist_ok=True)
