import sys
from PIL import Image,ImageDraw,ImageFont
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',30,index=1)
f2=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',21,index=1)
import json
rows=json.loads(sys.argv[1]);out=sys.argv[2]
cw,ch=228,320;top=92
sheet=Image.new('RGB',(6*cw+20,len(rows)*(ch+top)+40),(14,11,20));d=ImageDraw.Draw(sheet)
for r,(id,tier,nm,desc) in enumerate(rows):
  y0=r*(ch+top)+10;d.text((14,y0),tier,font=f2,fill=(170,160,190));d.text((14+f2.getlength(tier)+12,y0-4),nm,font=F,fill=(255,214,160));d.text((14,y0+44),desc,font=f2,fill=(235,228,242))
  for k in range(1,7):sheet.paste(Image.open(f'/tmp/ch/{id}_{k}.png').crop((0,300,780,1396)).resize((cw-8,ch)),(10+(k-1)*cw,y0+top-10))
for k,t in enumerate([.45,.75,1.05,1.4,1.8,2.2],start=1):d.text((14+(k-1)*cw,len(rows)*(ch+top)+8),f'{t}초',font=f2,fill=(170,160,190))
sheet.save(out)
