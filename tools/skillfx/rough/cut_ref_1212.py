"""사용자가 보낸 참고 그림을 그대로 게임 그림으로 오림(2026-12-12, 실버 코멧 시안2: 유성이 떨어져 터질 때 이런 효과 → 그 뒤 이런 폭발 빛기둥).
cry_w.png(흰 수정 불꽃), cry_g.png(금빛 수정 불꽃) → refcry_w, refcry_g: 바닥 위 기둥만(물에 비친 아래쪽은 뺌), 밝기만 남겨 더하기로 그릴 그림(무지갯빛 그대로).
            → refcfl: 수정 불꽃 아래 반짝이는 바닥(납작한 띠).
pillar.png(검은 결 + 흰 빛기둥) → refpil_l(빛: 더하기), refpil_d(검은 결: 덮어 그리기). 구름·산·바위는 뺌."""
import sys,numpy as np
from PIL import Image
src,out=sys.argv[1],sys.argv[2]
def addcut(img,box,lo,hi,fade,size,name):
    b=np.asarray(Image.open(src+'/'+img).convert('RGB').crop(box)).astype(np.float32);L=b.max(axis=2)
    k=np.clip((L-lo)/(hi-lo),0,1)**.9;a=b*k[...,None]
    H,W=L.shape;yy,xx=np.mgrid[0:H,0:W];m=fade(xx/W,yy/H);a=a*m[...,None]
    Image.fromarray(np.dstack([np.clip(a,0,255),np.full((H,W),255)]).astype(np.uint8),'RGBA').resize(size,Image.LANCZOS).save(out+'/'+name+'.png')
sm=lambda e0,e1,t:np.clip((t-e0)/(e1-e0),0,1)
# 수정 불꽃 기둥: 옆은 둥글게, 위는 길게 흐려지고, 아래는 바닥선에서 끊김 없이 흐려짐
colf=lambda u,v:sm(.5,.36,np.abs(u-.5))**1.3*sm(0,.12,v)*sm(1,.93,v)
addcut('cry_w.png',(190,80,850,1110),28,170,colf,(330,515),'refcry_w')
addcut('cry_g.png',(130,40,610,830),28,170,colf,(300,494),'refcry_g')
# 반짝이는 바닥(금빛 그림의 바닥 띠)
flf=lambda u,v:sm(1,.55,np.hypot((u-.5)/.5,(v-.45)/.55))**1.5
addcut('cry_g.png',(0,770,736,900),60,190,flf,(512,90),'refcfl')
# 빛기둥: 기둥 모양 틀(아래로 갈수록 넓게 퍼짐) 안쪽만
P=np.asarray(Image.open(src+'/pillar.png').convert('RGB').crop((0,0,736,900))).astype(np.float32);L=P.max(axis=2);H,W=L.shape
yy,xx=np.mgrid[0:H,0:W];u=np.abs(xx-W*.505)/W;v=yy/H
wid=np.minimum(.3+.04*v+np.where(v>.62,(v-.62)*1.0,0),.42)         # 위는 기둥 폭, 아래 38%에서 부채꼴로 퍼짐
frame=sm(wid,wid-.12,u)*sm(1,.86,v)*sm(0,.32,v)**1.4
kl=np.clip((L-150)/90,0,1)**.9;lit=P*kl[...,None]*(frame*sm(1,.72,v)**1.5)[...,None]
Image.fromarray(np.dstack([np.clip(lit,0,255),np.full((H,W),255)]).astype(np.uint8),'RGBA').resize((368,450),Image.LANCZOS).save(out+'/refpil_l.png')
dk=np.clip((72-L)/50,0,1)**.8*frame*sm(1,.8,v)   # 검은 결(산·구름 빼고 기둥 둘레만)
dc=np.clip(P*1.0,0,255)
Image.fromarray(np.dstack([dc,dk*255]).astype(np.uint8),'RGBA').resize((368,450),Image.LANCZOS).save(out+'/refpil_d.png')
print('ok')
