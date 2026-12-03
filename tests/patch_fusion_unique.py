# 융합 스킬 전용 소리 갱신 (반복 실행 가능)
# - tests/fusion_audio.json: 융합 id -> Pixabay 원본 파일 이름(출처 기록용)
# - 파일 docs/test/audio/fu-<id>.wav 생성(1.1초 이내, 융합 폭발 공용 소리와 같은 크기)
# - index.html의 FUSION_AUDIO, AUDIO_FILES(fu_*), COMBAT_SOUNDS(fu_*)를 목록에 맞게 다시 씀
import sys,re,json,os
import numpy as np,librosa,soundfile as sf
P='docs/test/index.html';AU='docs/test/audio/';SRC=os.environ.get('FU_SRC','/home/claude/fx/mp3/')
M=json.load(open('tests/fusion_audio.json'))
R=44100
def ld(p):y,_=librosa.load(p,sr=R,mono=True);return librosa.effects.trim(y,top_db=42)[0]
def win(y):
    # 긴 음원은 앞 1.1초가 아니라 가장 큰 소리 덩어리 바로 앞부터 자름(8차부터)
    h=512;e=np.sqrt(np.convolve(y**2,np.ones(h)/h,'same'))[::h];p=int(e.argmax());i=p
    while i>0 and e[i]>e[p]*.15 and (p-i)*h<.5*R:i-=1
    st=max(0,i*h-int(.03*R));return y[st:]
def rms(y):e=np.abs(y);z=y[e>e.max()*.05];return float(np.sqrt((z**2).mean()))
tg=20*np.log10(rms(ld(AU+'sfx-fxburst.wav')))
for k,n in M.items():
    out=AU+'fu-%s.wav'%k
    if os.path.exists(out) and os.environ.get('FU_FORCE')!='1':continue
    y=ld(SRC+n+'.mp3')
    y=win(y)
    if len(y)>1.1*R:y=y[:int(1.1*R)].copy();fd=int(.35*R);y[-fd:]*=np.linspace(1,0,fd)**1.5
    fd=int(.01*R);y[-fd:]*=np.linspace(1,0,fd);y[:32]*=np.linspace(0,1,32)
    y=y*10**(tg/20)/rms(y);lim=10**((tg+16)/20);pk=np.abs(y).max()
    if pk>lim:y*=lim/pk
    if np.abs(y).max()>.89:y*=.89/np.abs(y).max()
    sf.write(out,y.astype(np.float32),R,subtype='PCM_16');print('파일',k,round(len(y)/R,2))
s=open(P,encoding='utf-8',newline='').read()
ids=list(M)
def sub1(pat,rep):
    global s
    s2,n=re.subn(pat,rep,s,count=1,flags=re.S)
    if n!=1:sys.exit('앵커 없음: '+pat[:60])
    s=s2
sub1(r"const FUSION_AUDIO=new Set\(\[[^\]]*\]\);","const FUSION_AUDIO=new Set(["+",".join(f"'{i}'" for i in ids)+"]);")
# fxmark 줄 뒤에 요원 전용 소리(sig_...)가 붙어 있어도 그대로 두고 다음 줄의 fu_ 목록만 교체
sub1(r"(fxmark:\['sfx-fxmark'\],[^\n]*\n  )(fu_[a-z0-9]+:\['fu-[a-z0-9]+'\](, )?)+",lambda m:m.group(1)+", ".join(f"fu_{i}:['fu-{i}']" for i in ids))
sub1(r"'fxmark',('fu_[a-z0-9]+',)+","'fxmark',"+"".join(f"'fu_{i}'," for i in ids))
v=re.search(r"AUDIO_ASSET_VERSION\+'-sfx(\d+)'",s);s=s.replace(v.group(0),"AUDIO_ASSET_VERSION+'-sfx%d'"%(int(v.group(1))+1))
open(P,'w',encoding='utf-8',newline='').write(s);print('융합 전용 소리',len(ids),'개, 캐시 -sfx%d'%(int(v.group(1))+1))
