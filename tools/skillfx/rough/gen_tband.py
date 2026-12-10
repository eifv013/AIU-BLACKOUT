"""회오리 몸통 띠 질감(가로·세로 이어 붙일 수 있음) — 참고: 사용자가 보낸 회오리(흰빛과 밝은 파랑 덩어리, 짙은 남색 결이 사선으로 감겨 오름, 붓으로 칠한 듯 또렷한 가장자리).
tband_n(짙은 바탕) tband_b(파랑) tband_l(밝은 파랑) tband_w(흰빛)"""
import numpy as np,sys
from PIL import Image
N=256;OUT=sys.argv[1];Y,X=np.mgrid[0:N,0:N].astype(np.float32)
U=(X+Y*1.0)%N   # 45도 사선, 가로세로 모두 이어짐
def pnoise(fx,fy,seed):
    r=np.random.default_rng(seed);g=r.random((fy,fx)).astype(np.float32)
    u=U/N*fx;v=Y/N*fy;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
    i0=i%fx;i1=(i+1)%fx;j0=j%fy;j1=(j+1)%fy;a=g[j0,i0];b=g[j0,i1];c=g[j1,i0];d=g[j1,i1];return a+(b-a)*fu+(c-a)*fv+(a-b-c+d)*fu*fv
def fbm(fx,fy,seed,o=4):
    t=0;amp=1;tot=0
    for k in range(o):t=t+amp*pnoise(fx*2**k,fy*2**k,seed+k);tot+=amp;amp*=.5
    return t/tot
def ss(a,b,x):return np.clip((x-a)/(b-a),0,1)**1*0+np.clip((x-a)/(b-a),0,1)*np.clip((x-a)/(b-a),0,1)*(3-2*np.clip((x-a)/(b-a),0,1))
n=fbm(2,14,31,5)*.7+fbm(8,26,57,3)*.3
def save(name,A):
    A=np.clip(A,0,1);rgba=Image.new('RGBA',(N,N),(255,255,255,0));rgba.putalpha(Image.fromarray((A*255).astype(np.uint8),'L'));rgba.save(OUT+'/'+name+'.png')
save('tband_n',ss(.2,.24,n)*.95);save('tband_b',ss(.38,.41,n));save('tband_l',ss(.5,.52,n));save('tband_w',ss(.585,.6,n))
print('ok')
