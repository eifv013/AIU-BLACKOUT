#!/usr/bin/env python3
"""효과음 파일별 버전표(SFX_VERSIONS) 갱신.
파일 내용의 해시 8자리를 버전으로 써서, 효과음을 바꾸면 그 파일만 새로 받게 함
(예전에는 -sfxN 하나를 올려 100여 개 전부를 다시 받았음).
사용: python3 tools/sfx_versions.py  (TEST, LIVE html 둘 다 갱신)"""
import hashlib,json,os,re,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAIRS=[('docs/test/index.html','docs/test/audio'),('docs/index.html','docs/audio')]
def used_names(html):
    i=html.find('const AUDIO_FILES');blk=html[i:html.find('};',i)]
    return sorted(set(re.findall(r"'([a-z0-9-]+)'",blk)))
changed=0
for page,adir in PAIRS:
    p=os.path.join(ROOT,page);s=open(p,encoding='utf-8').read()
    ver={}
    for n in used_names(s):
        f=os.path.join(ROOT,adir,n+'.wav')
        if not os.path.exists(f):sys.exit(f'없는 파일: {adir}/{n}.wav')
        ver[n]=hashlib.sha1(open(f,'rb').read()).hexdigest()[:8]
    line='const SFX_VERSIONS='+json.dumps(ver,separators=(',',':'))+';'
    if 'const SFX_VERSIONS=' in s:
        new=re.sub(r'const SFX_VERSIONS=\{[^}]*\};',lambda m:line,s,count=1)
    else:
        a='function sampleFile(name){'
        assert s.count(a)==1,page
        new=s.replace(a,line+'\n'+a)
    if new!=s:open(p,'w',encoding='utf-8').write(new);changed+=1
    print(page,len(ver),'개')
print('갱신된 html',changed)
