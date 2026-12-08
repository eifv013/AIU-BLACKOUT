import cv2,numpy as np,base64,io
from PIL import Image
src=cv2.imread('/home/claude/aiu-main/tools/ui/ref/gpt_levelup.jpg')
def crop(b):x0,y0,x1,y1=b;return src[y0:y1,x0:x1].copy()
def inp(im,box,thr,dil=7):
  g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);m=np.zeros_like(g);x0,y0,x1,y1=box
  m[y0:y1,x0:x1]=(g[y0:y1,x0:x1]>thr).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((dil,dil),np.uint8))
  return cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
def rect(im,box):
  m=np.zeros(im.shape[:2],np.uint8);x0,y0,x1,y1=box;m[y0:y1,x0:x1]=255;return cv2.inpaint(im,m,12,cv2.INPAINT_TELEA)
title=crop((170,285,775,505));title=inp(title,(50,5,555,165),85,9)
card=crop((22,1178,922,1398));card=inp(card,(295,15,890,205),88,7);card=rect(card,(560,75,760,135));card=rect(card,(770,35,890,105))
btns=[crop((15,1432,322,1570)),crop((328,1432,618,1570)),crop((626,1432,928,1570))]
for i,b in enumerate(btns):
  w=b.shape[1];btns[i]=inp(b,(w-95,25,w-18,115),90,7)
for n,im in [('title',title),('card',card),('b0',btns[0]),('b1',btns[1]),('b2',btns[2])]:cv2.imwrite(n+'.png',im)
def uri(n,w,q=74):
  im=Image.open(n+'.png').convert('RGB')
  if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
  b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
A={k:uri(k,w) for k,w in [('title',640),('card',800),('b0',300),('b1',290),('b2',300)]}
G='#panel.growthScreen'
css=f'''<style id="growthArt">
/* 2026-12-09 레벨업 화면 그림 교체: GPT가 그린 화면(tools/ui/ref/gpt_levelup.jpg)의 제목 판, 선택 판, 단추. 융합/각성 표시는 그대로 */
{G} .growthEyebrow{{position:relative;z-index:2;color:#cbb7f0!important}}
{G} h2{{position:relative;z-index:1;font-family:"Times New Roman",Georgia,serif!important;font-weight:900!important;letter-spacing:.02em;color:#ece6f4!important;text-shadow:0 2px 0 #2a1f3a,0 0 18px rgba(170,110,255,.65)!important;margin:0 0 34px!important;isolation:isolate}}
{G} h2::before{{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-58%);width:min(96vw,390px);aspect-ratio:605/220;background:url({A['title']}) center/100% 100% no-repeat;z-index:-1;pointer-events:none}}
{G} .levelSkillChoice{{background:url({A['card']}) center/100% 100% no-repeat!important;border-radius:0!important;min-height:94px;padding:10px 22px 10px 14px!important;gap:16px!important}}
{G} .levelSkillChoice .skillGlyph{{width:92px!important;height:74px!important;border-radius:2px!important;box-shadow:0 0 16px color-mix(in srgb,var(--skill,#fff) 40%,transparent)!important;overflow:hidden;flex:none}}
{G} .levelSkillChoice .skillGlyph.art img,{G} .levelSkillChoice .skillGlyph .skillArt{{width:92px!important;height:74px!important;border-radius:0!important;object-fit:cover}}
{G} .levelChoiceText b{{text-shadow:0 2px 0 #000}}
{G} .levelChoiceText small{{color:#d6cfe2!important;text-shadow:0 1px 0 #000}}
{G} .growthActionRow{{gap:4px!important}}
{G} .growthActionRow button{{position:relative;height:58px;border-radius:0!important;background:center/100% 100% no-repeat!important;color:transparent!important}}
{G} .growthActionRow button:nth-child(1){{background-image:url({A['b0']})!important}}
{G} .growthActionRow button:nth-child(2){{background-image:url({A['b1']})!important}}
{G} .growthActionRow button:nth-child(3){{background-image:url({A['b2']})!important}}
{G} .growthActionRow button>svg,{G} .growthActionRow button>span{{visibility:hidden}}
{G} .growthActionRow button>small{{position:absolute;right:12%;top:50%;transform:translateY(-50%);background:none!important;color:#f1e8ff!important;font-size:17px!important;font-weight:900;text-shadow:0 0 8px #a46bff,0 2px 0 #000}}
{G} .growthActionRow button:disabled{{filter:brightness(.45) grayscale(.6)}}
</style>'''
open('art.html','w').write(css);print(len(css))
