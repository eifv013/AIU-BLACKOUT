"""부위 파괴용: 근원체 4종의 부서진 모습 3장씩과 떨어져 나가는 조각 그림(d_챕터_0/1)
 1=공격 부위(뿔, 뼈 칼날, 등 위의 폐허, 팔), 2=보상 부위(꼬리, 고리, 꼬리, 고리)"""
import rig,numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as E
def cut(sh,box,n):
    p=rig.Part(sh,box,(box[0],box[1])).im;a=p[...,3:4];q=np.where(a>0,p[...,:3]*255/np.maximum(a,1),0);r=np.dstack([q[...,::-1],a]).clip(0,255).astype(np.uint8);i=Image.fromarray(r);i.crop(i.getbbox()).save(f'out/d_{n}.webp',quality=90)
def go(a):rig.bake(*a)
if __name__=='__main__':
    with E(2) as e:list(e.map(go,[(n,b) for n in(8,9,10,11) for b in(1,2,3)]))
    k=rig.key
    cut(rig.snap(k(8),*rig.SNAP[8])[1],(785,30,995,262),'0_0');cut(k(8),(510,308,685,463),'0_1')
    cut(k(9),(713,458,992,606),'1_0');cut(k(9),(787,10,970,196),'1_1')
    cut(rig.snap(k(10),*rig.SNAP[10])[1],(540,20,805,300),'2_0');cut(k(10),(550,500,962,660),'2_1')
    cut(k(11),(667,325,750,624),'3_0');cut(k(11),(773,328,1010,594),'3_1');cut(k(11),(600,55,794,264),'disk')
