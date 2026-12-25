import sys
from PIL import Image
w=sys.argv[1];k=sys.argv[2];L=[Image.open(f'/tmp/{k}_{w}{v}.png').convert('RGB') for v in(1,2,3,4)];s=460/L[0].width;c=Image.new('RGB',(4*466,int(L[0].height*s)))
for i,x in enumerate(L):c.paste(x.resize((460,c.height),Image.LANCZOS),(i*466,0))
c.save('/tmp/P.png')
