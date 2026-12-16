"""측정(pre) 결과로 배율 계산 -> skillbal_1216.json. 점수 G = 적 1, 8, 30마리 초당 피해의 기하평균."""
import json,glob,math,statistics as S,sys
NAME=sys.argv[1] if len(sys.argv)>1 else 'pre'
rows=[];[rows.extend(json.load(open(f))) for f in sorted(glob.glob(f'/home/claude/work/bal/{NAME}_*.json'))]
G=lambda v:math.exp(sum(math.log(max(1,x)) for x in v)/3)
cl=lambda x,lo,hi:max(lo,min(hi,x))
basic={r[1]:G(r[4]) for r in rows if r[0]=='기본'}
order=[];[order.append(r[1]) for r in rows if r[0]=='기본' and r[1] not in order]
br={};lv8={};ev={}
for r in rows:
  if r[0] in('Lv8','진화'):
    br.setdefault(r[1],[]);
    if r[3] not in br[r[1]]:br[r[1]].append(r[3])
    i=br[r[1]].index(r[3]);(lv8 if r[0]=='Lv8' else ev)[(r[1],i)]=G(r[4]) if min(r[4])>0 or r[0]!='Lv8' else G(r[4])
mB=S.median(basic.values());mL=S.median(lv8.values());mE=S.median(ev.values())
T={'b':{},'l':{},'e':{},'f':{},'a':{}};tgt={}
for w,g in basic.items():
  t=mB*cl(g/mB,.8,1.25);T['b'][w]=round(t/g,3)
for w in br:
  T['l'][w]=[];T['e'][w]=[]
  for i in range(3):
    gl=lv8.get((w,i),1);ge=ev.get((w,i),1)
    tl=mL*cl(gl/mL,.75,1.33);te=max(mE*cl(ge/mE,.75,1.33),1.5*tl)
    T['l'][w].append(round(tl/gl,3));T['e'][w].append(round(te/ge,3));tgt[(w,i)]=te
fm=json.load(open('/home/claude/aiu-main/tools/balance/1216/fmap.json'))
fus={r[1]:G(r[4]) for r in rows if r[0]=='융합5'};ftgt={}
for fid,g in fus.items():
  a,_,b,_,*_=fm.get(fid,[None]*6)
  # 재료 갈래 번호는 게임 FUSIONS.ta/tb 를 따라야 해서 측정 쪽 이름으로 찾는다
  ta=fm[fid][1];tb=fm[fid][3]
  ia=br.get(a,[]).index(ta) if ta in br.get(a,[]) else 0;ib=br.get(b,[]).index(tb) if tb in br.get(b,[]) else 0
  t=1.1*(tgt.get((a,ia),mE)+tgt.get((b,ib),mE));ftgt[fid]=t;T['f'][fid]=round(t/g,3)
aw={r[1]:(G(r[4]),r[3]) for r in rows if r[0]=='각성만'}
fname={r[1]:r[2] for r in rows if r[0]=='융합5'};byname={v:k for k,v in fname.items()}
for aid,(g,origin) in aw.items():
  fid=byname.get(origin);t=ftgt.get(fid);T['a'][aid]=round(2*t/g,3) if t else 1  # 각성 = 바탕 융합 Lv5의 2배(융합 칸을 바꿈)
T['l']['sg_aegis'][0]=1;T['e']['sg_aegis'][0]=1.2  # 썬더 월은 피해가 늦게 들어가 스킬 이름이 안 붙음 → 배율 대신 내려찍기 피해 추가로 처리
json.dump(T,open('/home/claude/aiu-main/tools/balance/skillbal_1216.json','w'),ensure_ascii=False)
print('median B L E',round(mB),round(mL),round(mE));
for k in T:
  vals=[x for v in T[k].values() for x in (v if isinstance(v,list) else [v])];print(k,len(vals),'min',min(vals),'max',max(vals))
