import sys
from PIL import Image
o,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);L=sys.argv[4:]
c=Image.new('RGB',(len(L)*(w+4),h))
for i,n in enumerate(L):c.paste(Image.open(f'/tmp/hv_{n}.png').convert('RGB').resize((w,h),Image.LANCZOS),(i*(w+4),0))
c.save(o)
