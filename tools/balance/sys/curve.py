"""레벨 곡선 검수: 모든 스킬, 모든 갈래에서 Lv1 → Lv8 → 진화로 피해가 매 단계 늘어나는지(줄거나 같으면 실패).
사용: python3 curve.py <Lv1~4 측정이름> <갈래 Lv5~7 측정이름> <전체 측정이름>
측정이 없으면: SPECS_JS=levels_specs.js python3 measure.py <이름>, SPECS_JS=levels_full_specs.js python3 measure.py <이름>"""
import json,glob,math,sys,os
B='/home/claude/work/bal';G=lambda v:math.exp(sum(math.log(max(1,x)) for x in v)/3)
def rows(n):
    d={}
    for f in sorted(glob.glob(f'{B}/{n}_[0-9]*.json')):
        for r in json.load(open(f)):d[(r[0],r[1],r[3])]=G(r[4])
    return d
def main():
    a,b,c=sys.argv[1:4];A=rows(a);Bv=rows(b);C=rows(c)
    ids=sorted({k[1] for k in C if k[0]=='기본'});names={}
    fails=[];curves={}
    for i in ids:
        base=C[('기본',i,'Lv1')]
        lo=[base]+[A.get((f'Lv{l}',i,''),0) for l in (2,3,4)]
        brs=[k[2] for k in C if k[0]=='Lv8' and k[1]==i]
        for br in brs:
            hi=[Bv.get((f'Lv{l}',i,br),0) for l in (5,6,7)]+[C[('Lv8',i,br)],C[('진화',i,br)]]
            cur=[x/base*100 for x in lo+hi];curves[f'{i}|{br}']=[round(x) for x in cur]
            labels=['Lv1','Lv2','Lv3','Lv4','Lv5','Lv6','Lv7','Lv8','진화']
            for k in range(1,len(cur)):
                if cur[k]<=0:fails.append((i,br,labels[k],'측정 없음'));continue
                if cur[k]<cur[k-1]*1.02:fails.append((i,br,f'{labels[k-1]}→{labels[k]}',f'{cur[k-1]:.0f}→{cur[k]:.0f}'))
    json.dump(dict(curves=curves,fails=fails),open(f'{B}/{b}_curve.json','w'),ensure_ascii=False)
    print('곡선',len(curves),'개, 실패',len(fails))
    for f in fails[:40]:print(' ',*f)
if __name__=='__main__':main()
