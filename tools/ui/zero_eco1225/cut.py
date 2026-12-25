import cv2,numpy as np,glob
D='/tmp/claude-tool-results/18057793-a968-55a3-9c7f-66ef872bb1f4/'
f=lambda k:cv2.imread(glob.glob(D+'*'+k+'.jpg')[0])
def land(a,b,c,d):
  o=np.zeros((1024,1536,3),np.uint8);o[256:,0:1024]=f(d);o[256:,512:]=f(c);o[:768,512:]=f(b);o[:768,:1024]=f(a);return o
def port(a,b):return np.vstack([f(a),f(b)])
S={'ic':land('a1c3fc68','ebf50fee','5b7282ab','0c2c9fc7'),'em':land('514250f1','d487d7d5','397a4ea5','18d7b384'),'ref':land('bacc9d47','7dc1b785','2f5c4975','dff0cd48'),'ice':land('5de423cb','021761a3','08e3cd23','f349dbbb'),'forge':port('1a691c4e','840c6569'),'shaft':port('24ee062c','80459fc2')}
for k,v in S.items():cv2.imwrite(f'/tmp/a/{k}.png',v)
def cut(src,x0,y0,x1,y1,name,size,th=9,pad=.03,asp=None):
  c=src[y0:y1,x0:x1];g=cv2.GaussianBlur(c.max(2),(3,3),0);m=(g>th).astype(np.uint8);h,w=m.shape
  n,l,st,_=cv2.connectedComponentsWithStats(m);
  for i in range(1,n):
    if st[i,4]<60:m[l==i]=0
  ff=m.copy();ff=np.pad(ff,1);mk=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(ff,mk,(0,0),2);a=(ff[1:-1,1:-1]!=2).astype(np.uint8)*255
  a=cv2.erode(a,np.ones((3,3),np.uint8));a=cv2.GaussianBlur(a,(3,3),0);ys,xs=np.where(a>20);c=np.dstack([c,a])[ys.min():ys.max()+1,xs.min():xs.max()+1]
  h,w=c.shape[:2]
  if size:
    s=int(max(h,w)*(1+2*pad));o=np.zeros((s,s,4),np.uint8);o[(s-h)//2:(s-h)//2+h,(s-w)//2:(s-w)//2+w]=c;c=cv2.resize(o,(size,size),interpolation=cv2.INTER_AREA)
  elif asp:
    W=max(w,int(h*asp));o=np.zeros((h,W,4),np.uint8);o[:,(W-w)//2:(W-w)//2+w]=c;c=o
  cv2.imwrite(f'/tmp/a/{name}.webp',c,[cv2.IMWRITE_WEBP_QUALITY,90]);return c
I=[cut(S['ic'],i%4*384,i//4*512,i%4*384+384,i//4*512+512,f'm{i+1}',224) for i in range(8)]+[cut(S['em'],i%4*384,i//4*512,i%4*384+384,i//4*512+512,f'e{i+1}',224) for i in range(8)]
cut(S['ice'],0,0,768,520,'ice_spear',0,asp=.5);cut(S['ice'],768,0,1536,520,'ice_cluster',0,asp=1.6);cut(S['ice'],0,520,768,1024,'ice_cluster2',0,asp=1.25);cut(S['ice'],768,520,1536,1024,'ice_cluster3',0,asp=1.25)
for k in('forge','shaft','ref'):cv2.imwrite(f'/tmp/a/{k}.webp',S[k],[cv2.IMWRITE_WEBP_QUALITY,86])
b=np.full((2*130,8*130,3),60,np.uint8)
for i,c in enumerate(I):
  t=cv2.resize(c,(120,120),interpolation=cv2.INTER_AREA).astype(float);y,x=i//8*130+5,i%8*130+5;A=t[...,3:]/255;b[y:y+120,x:x+120]=t[...,:3]*A+b[y:y+120,x:x+120]*(1-A)
cv2.imwrite('/tmp/Q.png',b)
