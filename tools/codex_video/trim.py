import cv2,numpy as np,glob,os,shutil,subprocess,sys
def trim(name,fps=30,out='/home/claude/work/clips'):
    fs=sorted(glob.glob(f'{out}/{name}_f/*.jpg'))
    st=np.stack([cv2.imread(f,0) for f in fs]);bg=np.median(st,0)
    a=np.array([np.mean(np.abs(s.astype(np.int16)-bg)>40) for s in st])
    on=a>0.003
    segs=[];i=0;n=len(a)
    while i<n:
        if on[i]:
            j=i
            while j<n and on[j]:j+=1
            segs.append([i,j]);i=j
        else:i+=1
    m=[]
    for s in segs:
        if m and s[0]-m[-1][1]<15:m[-1][1]=s[1]
        else:m.append(s)
    if not m:m=[[0,n]]
    s0=max(0,m[0][0]-3);e=m[0][1]+10
    e=min(n,max(e,s0+int(1.4*fps)),s0+int(3.6*fps))
    d=f'{out}/{name}_s';shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    for k,i in enumerate(range(s0,e)):shutil.copy(fs[i],f'{d}/{k:04d}.jpg')
    o=f'{out}/{name}.mp4'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i',f'{d}/%04d.jpg','-c:v','libx264','-preset','veryfast','-crf','30','-pix_fmt','yuv420p','-movflags','+faststart','-an',o],check=True)
    pk=s0+int(np.argmax(a[s0:e]));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',fs[pk],'-vf','scale=480:-1','-q:v','4',f'{out}/{name}.jpg'])
    return s0,e,os.path.getsize(o)
if __name__=='__main__':
    for nm in sys.argv[1:]:print(nm,trim(nm))
