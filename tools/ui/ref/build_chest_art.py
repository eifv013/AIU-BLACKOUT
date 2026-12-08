import cv2,numpy as np,base64,io
from PIL import Image,ImageFilter
SRC='/home/claude/aiu-main/tools/ui/ref/gpt_chest.jpg'
src=cv2.imread(SRC)
def inp(im,box,thr,dil=7):
  g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);m=np.zeros_like(g);x0,y0,x1,y1=box
  m[y0:y1,x0:x1]=(g[y0:y1,x0:x1]>thr).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((dil,dil),np.uint8))
  return cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
def rect(im,box):
  m=np.zeros(im.shape[:2],np.uint8);x0,y0,x1,y1=box;m[y0:y1,x0:x1]=255;return cv2.inpaint(im,m,12,cv2.INPAINT_TELEA)
chest=src[262:690,60:890].copy()
card=src[950:1078,28:912].copy();card=inp(card,(225,10,880,120),95,7);card=rect(card,(800,25,840,60))
btn=src[1368:1598,50:895].copy()
cv2.imwrite('chest.png',chest);cv2.imwrite('card.png',card);cv2.imwrite('btn.png',btn)
bg=Image.open(SRC).convert('RGB').resize((360,640)).filter(ImageFilter.GaussianBlur(10));bg.save('bg.png')
def fea(im,f):
  w,h=im.size;y,x=np.mgrid[0:h,0:w];dx=np.minimum(x,w-1-x)/(w*f);dy=np.minimum(y,h-1-y)/(h*f)
  a=np.clip(np.minimum(dx,dy),0,1);a=(a*a*(3-2*a)*255).astype('uint8');im=im.convert('RGBA');im.putalpha(Image.fromarray(a));return im
def uri(n,w,q=76,f=0):
  im=Image.open(n+'.png').convert('RGB')
  if im.width>w:im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
  if f:im=fea(im,f)
  b=io.BytesIO();im.save(b,'WEBP',quality=q);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
A={'chest':uri('chest',620,78,.12),'card':uri('card',760),'btn':uri('btn',600),'bg':uri('bg',360,60)}
S='.srcChest';P='#panel.srcChestPanel'
css=f'''<style id="chestArt">
/* 2026-12-09 근원체 격리 보상 상자 화면: GPT 그림(tools/ui/ref/gpt_chest.jpg)의 격리 케이스, 보상 판, 작전 복귀 단추. 설명 줄은 숨김 */
{P}{{background:linear-gradient(180deg,rgba(8,6,14,.55),rgba(8,6,14,.8)),url({A['bg']}) center/cover no-repeat!important}}
{S} h2{{font-size:34px!important;font-weight:900;letter-spacing:.04em;text-shadow:0 3px 0 #1c1028,0 0 22px color-mix(in srgb,var(--tone) 80%,transparent)!important}}
{S} .stage{{width:min(92vw,360px)!important;height:auto!important;aspect-ratio:830/428;margin:2px auto 0!important}}
{S} svg.chest{{display:none!important}}
{S} .stage::after{{content:"";position:absolute;inset:0;background:url({A['chest']}) center/contain no-repeat;filter:brightness(.55) saturate(.6);transition:filter .45s}}
{S}.open .stage::after{{filter:none}}
{S}.shake .stage::after{{animation:srcShake .5s ease}}
{S} .rays{{opacity:.35}}
{S} .cards{{gap:6px!important}}
{S} .cards>button.levelSkillChoice{{background:url({A['card']}) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;min-height:66px;padding:6px 16px 6px 6px!important;gap:12px!important;outline:0!important}}
{S} .cards>button.levelSkillChoice::before,{S} .cards>button.levelSkillChoice::after{{display:none!important}}
{S} .cards .skillGlyph{{width:58px!important;height:52px!important;border:0!important;border-radius:2px!important;box-shadow:0 0 14px color-mix(in srgb,var(--skill,#fff) 45%,transparent)!important;background:#0d0a14!important;overflow:hidden;flex:none;margin-left:12px}}
{S} .cards .skillGlyph.art img,{S} .cards .skillGlyph .skillArt{{width:58px!important;height:52px!important;border-radius:0!important;object-fit:cover}}
{S} .cards .choiceStage,{S} .cards .choicePreview{{display:none!important}}
{S} .cards .levelChoiceText b{{font-size:17px!important;text-shadow:0 2px 0 #000}}
{S} .cards .levelChoiceText small{{border:0!important;padding-top:0!important;margin-top:2px!important;color:#ddd5ea!important;text-shadow:0 1px 0 #000}}
{S} .cards .growthCardMeter{{border:0!important}}
{S} .cards>button.evoGlow{{box-shadow:none!important;filter:drop-shadow(0 0 10px rgba(255,200,120,.55))}}
{S} .hint{{display:none!important}}
{P} .chestContinue,{P} button.chestContinue.primary{{background:url({A['btn']}) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:transparent!important;font-size:0!important;height:86px!important;min-height:86px;width:min(94vw,380px)!important;margin:8px auto 0!important;display:block}}
</style>'''
open('art.html','w').write(css);print(len(css))
