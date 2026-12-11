"""검은 깃털(feather) — 참고: 핀터레스트 검은 깃털 사진(살짝 휜 깃대가 밝게 보임, 한쪽이 좁은 깃 판, 끝은 둥글게 뾰족, 깃가지가 끝을 향해 비스듬히 나고 가장자리가 군데군데 갈라짐, 뿌리 쪽 솜털, 깃대 아래 맨 깃대).
가로(오른쪽=끝). featherN_k(몸), featherN_s(깃대와 결 윤기), featherN_e(가장자리 보랏빛)"""
import numpy as np,sys
from PIL import Image,ImageFilter
N=512;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32);u=X/N;v=Y/N
def ss(a,b,x):
    d=b-a;d=np.where(np.abs(d)<1e-6,1e-6,d);t=np.clip((x-a)/d,0,1);return t*t*(3-2*t)
def save(name,A):
    A=np.clip(np.nan_to_num(A),0,1);im=Image.fromarray((A*255).astype(np.uint8),'L').resize((256,256),Image.LANCZOS)
    rgba=Image.new('RGBA',(256,256),(255,255,255,0));rgba.putalpha(im);rgba.save(OUT+'/'+name+'.png')
def feather(n,seed,bend,W,wa,wb,nsplit):
    rg=np.random.default_rng(seed)
    x0,x1=.06,.96;t=np.clip((u-x0)/(x1-x0),0,1)
    yc=.5+bend*(t-.5)**2*4-bend                      # 휜 깃대
    dv=v-yc
    # 깃 판 윤곽: 뿌리(t<.18)는 없음(맨 깃대+솜털), 가운데 넓고 끝은 둥글게 모임
    prof=np.clip(np.sin(np.clip((t-.12)/.88,0,1)*np.pi*.62),0,1)**.7*np.clip((1-t)/.12,0,1)**.5
    wA=W*wa*prof;wB=W*wb*prof                        # 위쪽(wa)이 넓고 아래(wb)가 좁음
    side=np.where(dv<0,wA,wB);q=np.abs(dv)/np.maximum(side,1e-4)
    # 깃가지 방향: 끝 쪽으로 비스듬히 → 갈라짐도 그 방향
    barb=(u*N*1.0+np.abs(dv)*N*1.6)
    splits=np.zeros_like(u)
    for k in range(nsplit):
        c=rg.uniform(.3,.85);sd=rg.choice([-1,1]);w=rg.uniform(.006,.014)
        lane=np.abs((t-c)-np.abs(dv)*1.2*(1 if sd>0 else 1))
        splits=np.maximum(splits,ss(w,w*.3,lane)*((dv*sd)>0)*ss(.35,.75,q))
    edge=.92+.08*np.sin(barb*.9+rg.uniform(0,6))
    body=ss(1.0*edge,.9*edge,q)*(t>.12)*(1-splits)
    down=ss(.045,.0,np.hypot((t-.15)*.35,dv))*ss(.45,.75,np.random.default_rng(seed+3).random((N,N)).astype(np.float32))*.6
    shaft=ss(.0045,.0012,np.abs(dv))*(t>0)*ss(.95,.9,t)*(.9-.4*t)
    k=np.clip(np.maximum(body,down),0,1);k=np.maximum(k,shaft*.9)
    sheen=(.5+.5*np.sin(barb*1.1))*body*ss(.1,.6,q)*ss(1,.6,q)*.5
    s=np.maximum(shaft*(1-.3*t),sheen)
    e=np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32)/255
    rim=np.clip(e*(1-k)*2.5,0,1)
    save('feather%d_k'%n,k);save('feather%d_s'%n,s);save('feather%d_e'%n,rim)
for n,(b,W,wa,wb,ns) in enumerate([(.03,.15,1.0,.62,4),(-.02,.13,.95,.55,3),(.045,.165,1.0,.7,5)]):feather(n,8100+n*9,b,W,wa,wb,ns)
print('ok')
