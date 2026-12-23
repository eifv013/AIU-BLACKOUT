"""부위 파괴용: 심판자의 부서진 모습 3종과 떨어져 나가는 조각 그림"""
import rig,cv2,numpy as np
from PIL import Image
for b in(1,2,3):rig.bake(9,b)
sh=rig.key(9)
def cut(box,n):
    p=rig.Part(sh,box,(box[0],box[1])).im;a=p[...,3:4];q=np.where(a>0,p[...,:3]*255/np.maximum(a,1),0);r=np.dstack([q[...,::-1],a]).clip(0,255).astype(np.uint8);i=Image.fromarray(r);i.crop(i.getbbox()).save(f'out/d_{n}.webp',quality=90);print(i.size)
cut((713,458,992,606),'blade');cut((787,10,970,196),'halo');cut((600,55,794,264),'x')
sh=rig.key(11);cut((600,55,794,264),'disk')
