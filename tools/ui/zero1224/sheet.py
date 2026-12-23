import sys
from PIL import Image
ns=[int(a) for a in sys.argv[2:]];fr=[18,26,28,29];s=int(sys.argv[1]);c=Image.new('RGB',(s*4*2,s*((len(ns)+1)//2)),(58,52,62))
for i,n in enumerate(ns):
  im=Image.open(f'out/{n}.png');q=im.width//8
  for j,f in enumerate(fr):
    x=im.crop((f%8*q,f//8*q,f%8*q+q,f//8*q+q)).resize((s,s),Image.LANCZOS);c.paste(x,((i%2*4+j)*s,i//2*s),x)
c.save('out/s.png')
