"""사용자가 보낸 참고 그림을 그대로 게임 그림으로 오림(2026-12-11, 사용자: 이미지 스타일 그대로).
fl.png(회색 바탕 소용돌이 발판 두 개) → reffl_k(왼쪽, 카르마), reffl_s(오른쪽을 혼불 색으로 바꿈, 세라프). 회색 바탕을 색→투명으로 빼고, 바닥 원근(눌린 타원)을 세로로 펴서 동그랗게(게임에서 다시 눌러 돌림).
bolt.png(어두운 바탕 낙뢰) → refbolt(밝기만 남겨 더하기로 그릴 그림)."""
import sys,numpy as np
from PIL import Image,ImageFilter
src,out=sys.argv[1],sys.argv[2]
def c2a(rgb,bg):  # 바탕색을 투명으로(밝은 쪽, 어두운 쪽 모두)
    c=rgb.astype(np.float32);b=np.array(bg,np.float32);d=c-b
    al=np.where(d>0,d/(255-b),-d/b).max(axis=2);al=np.clip(al,0,1);a=np.maximum(al,1e-4)[...,None]
    f=np.clip(b+d/a,0,255);return f,al
im=np.asarray(Image.open(src+'/fl.png').convert('RGB'))
for name,(x0,x1),hs in [('reffl_k',(10,600),False),('reffl_s',(640,1198),True)]:
    crop=im[60:510,x0:x1];f,al=c2a(crop,(50,50,50))
    if hs:  # 붉은·자홍 → 혼불(남색·보라)
        hsv=np.asarray(Image.fromarray(f.astype(np.uint8)).convert('HSV')).astype(np.float32);h=hsv[...,0]*360/255;d=((h+180)%360)-180
        h2=(225-d*.67)%360;hsv[...,0]=h2*255/360;f=np.asarray(Image.fromarray(hsv.astype(np.uint8),'HSV').convert('RGB')).astype(np.float32)
    H,W=al.shape;yy,xx=np.mgrid[0:H,0:W];r=np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2));al=al*np.clip((1.02-r)/.12,0,1)   # 가장자리 사각 자국 없앰
    rgba=np.dstack([f,al*255]).astype(np.uint8);S=W
    Image.fromarray(rgba,'RGBA').resize((512,512),Image.LANCZOS).save(out+'/'+name+'.png')
B=Image.open(src+'/bolt.png').convert('RGB').crop((300,0,720,532))   # 낙뢰 줄기·착탄·가까운 불티만(바닥 띠와 넓은 푸른 안개는 뺌)
b=np.asarray(B).astype(np.float32);L=b.max(axis=2)
k=np.clip((L-110)/120,0,1)**.9   # 바탕(회색 격자 ~60)보다 밝은 것만, 색은 그대로 밝기 비율로만
add=np.clip(b*k[...,None]*1.1,0,255)
H,W,_=add.shape;yy,xx=np.mgrid[0:H,0:W];ex=np.abs(xx-W*.52)/(W*.5);m=np.clip((1-ex)/.45,0,1)**1.4*np.clip((H-1-yy)/90,0,1)**1.2*np.clip(yy/(H*.22),0,1)**1.3   # 위쪽은 길게 흐려지며 하늘로 사라지고, 옆은 둥글게 흐려짐(네모 자국 없음)
add=add*m[...,None]
Image.fromarray(np.dstack([add,np.full((H,W),255)]).astype(np.uint8),'RGBA').resize((420,532),Image.LANCZOS).save(out+'/refbolt.png')
print('ok')
