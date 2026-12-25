import re
s=open('/tmp/cut.py').read();h=s[:s.index("S={'ic'")];exec(h)
S={'op1':land('40d3106e','d97d479c','8a9af8c6','44a77c7a'),'op2':land('f5f42754','4c154a9f','1727d338','cfec5761'),'cards':land('9ec22fb2','61112da2','b43421b0','45a0258e'),'shop':land('0f87c1ee','e589fca4','9a4d4a88','ae8d4894'),'altar':port('9f33dcb0','c8796fc6'),'lab':port('1c3bf4f7','b2e2a717')}
c=s[s.index('def cut('):s.index('I=[cut(')];exec(c)
R='/home/claude/aiu-blackout/tools/ui/zero_eco1225/r2/src/'
for k,v in S.items():cv2.imwrite(R+k+'.jpg',v,[1,93])
I=[cut(S[k],i%4*384,i//4*512,i%4*384+384,i//4*512+512,f'{k}_{i+1}',200) for k in('op1','op2') for i in range(8)]
I+=[cut(S['shop'],0,0,760,470,'s1',320),cut(S['shop'],790,0,1536,470,'s2',320),cut(S['shop'],0,500,760,1024,'s3',320),cut(S['shop'],770,500,1536,1024,'s4',320)]
for n,x in(('cb',98),('cf',886)):cut(S['cards'],x-8,40,x+562,980,n,0)
for n in('cb','cf'):
  m=cv2.imread(f'/tmp/a/{n}.webp',-1);print(n,m.shape);cv2.imwrite(f'/tmp/a/{n}.webp',cv2.resize(m,(360,600),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,88])
for k in('altar','lab'):cv2.imwrite(f'/tmp/a/{k}.webp',S[k],[cv2.IMWRITE_WEBP_QUALITY,88])
b=np.full((2*130,10*130,3),60,np.uint8)
for i,c in enumerate(I):
  t=cv2.resize(c,(120,120),interpolation=cv2.INTER_AREA).astype(float);y,x=i//10*130+5,i%10*130+5;A=t[...,3:]/255;b[y:y+120,x:x+120]=t[...,:3]*A+b[y:y+120,x:x+120]*(1-A)
cv2.imwrite('/tmp/Q.png',b)
