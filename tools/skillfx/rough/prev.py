import sys
from PIL import Image,ImageChops
D='out/'
def tint(name,col,a=1.0):
    m=Image.open(D+name+'.png').split()[3];c=Image.new('RGB',m.size,col)
    return c,m.point(lambda v:int(v*a))
def comp(bg,layers):
    out=bg.copy().convert('RGB')
    for name,col,mode,a in layers:
        c,m=tint(name,col,a)
        if mode=='over':out.paste(c,(0,0),m)
        else:
            add=Image.composite(c,Image.new('RGB',c.size,0),m);out=ImageChops.add(out,add)
    return out
bg=Image.new('RGB',(256,256),(28,24,34))
tiles=[]
for i in range(3):tiles.append(comp(bg,[('rib%d_b'%i,(34,2,8),'over',.95),('rib%d_b'%i,(150,10,30),'add',.35),('rib%d_e'%i,(230,20,45),'add',.95),('rib%d_h'%i,(255,170,170),'add',.6)]))
for i in range(2):tiles.append(comp(bg,[('splat%d'%i,(40,2,8),'over',.95),('splat%d'%i,(200,20,40),'add',.4)]))
for i in range(2):tiles.append(comp(bg,[('arm%d_b'%i,(12,4,30),'over',.9),('arm%d_b'%i,(110,60,255),'add',.3),('arm%d_e'%i,(200,170,255),'add',.9)]))
for i in range(3):tiles.append(comp(bg,[('bolt%d'%i,(255,40,60),'add',1),('bolt%d'%i,(255,255,255),'add',.5)]))
for i in range(2):tiles.append(comp(bg,[('sband%d'%i,(150,155,175),'over',.7)]))
tiles.append(comp(bg,[('rift0',(0,0,0),'over',1)]))
W=Image.new('RGB',(256*7,256*2))
for k,t in enumerate(tiles):W.paste(t,(256*(k%7),256*(k//7)))
W.save('/tmp/rough_prev.png')
