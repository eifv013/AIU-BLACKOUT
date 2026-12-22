"""레벨별 피해표: 기본 Lv1~8(갈래 하나씩), 진화, 융합 Lv1~5, 각성 Lv1~5. 기본 Lv1 = 100으로 맞춘 표.
사용: python3 levels.py <레벨측정이름> <전체측정이름>  (레벨측정이 없으면 먼저 잼)"""
import json,glob,math,os,sys,subprocess,statistics as S
HERE=os.path.dirname(os.path.abspath(__file__));B='/home/claude/work/bal'
G=lambda v:math.exp(sum(math.log(max(1,x)) for x in v)/3)
def rows(n):
    d={}
    for f in sorted(glob.glob(f'{B}/{n}_[0-9]*.json')):
        for r in json.load(open(f)):d[(r[0],r[1],r[3])]=r
    return list(d.values())
def main():
    ln,fn=sys.argv[1],sys.argv[2]
    if not glob.glob(f'{B}/{ln}_[0-9]*.json') or '--measure' in sys.argv:
        subprocess.run(['python3','measure.py',ln],cwd=HERE,env={**os.environ,'SPECS_JS':HERE+'/levels_specs.js'},check=True)
    L=rows(ln);F=rows(fn)
    sc={}
    for r in L+F:sc[(r[0],r[1],r[3])]=G(r[4])
    base={r[1]:G(r[4]) for r in F if r[0]=='기본'}
    # 스킬별: 기본 Lv1 = 100
    per={}
    for r in L+F:
        k=r[0];id=r[1]
        if k in('기본',) :per.setdefault(id,{})['Lv1']=100
        elif k.startswith('Lv') and k!='Lv8':per.setdefault(id,{})[k]=G(r[4])/base[id]*100
    lvbr={r[1]:r[3] for r in L if r[0]=='Lv5'}
    for r in F:
        if r[0]=='Lv8' and lvbr.get(r[1])==r[3]:per.setdefault(r[1],{})['Lv8']=G(r[4])/base[r[1]]*100
        if r[0]=='진화' and lvbr.get(r[1])==r[3]:per.setdefault(r[1],{})['진화']=G(r[4])/base[r[1]]*100
    bm=S.median(base.values())
    cols=['Lv1','Lv2','Lv3','Lv4','Lv5','Lv6','Lv7','Lv8','진화']
    med={c:S.median([per[i][c] for i in per if c in per[i]]) for c in cols}
    # 융합, 각성: 단계 중앙값 / 기본 Lv1 중앙값 × 100, 레벨 비율은 표본에서
    f5={r[1]:G(r[4]) for r in F if r[0]=='융합5'};a1={r[1]:G(r[4]) for r in F if r[0]=='각성만'}
    f5m=S.median(f5.values());a1m=S.median(a1.values())
    for lv in [1,2,3,4]:
        rs=[sc[(r[0],r[1],r[3])]/f5[r[1]] for r in L if r[0]==f'융합{lv}' and r[1] in f5]
        med[f'융합 Lv{lv}']=S.median(rs)*f5m/bm*100 if rs else None
    med['융합 Lv5']=f5m/bm*100
    med['각성 Lv1']=a1m/bm*100
    for lv in [2,3,4,5]:
        rs=[sc[(r[0],r[1],r[3])]/a1[r[1]] for r in L if r[0]==f'각성{lv}' and r[1] in a1]
        med[f'각성 Lv{lv}']=S.median(rs)*a1m/bm*100 if rs else None
    out=dict(med=med,per={i:per[i] for i in per},names={r[1]:r[2] for r in F if r[0]=='기본'},br=lvbr,bm=bm)
    json.dump(out,open(f'{B}/{ln}_levels.json','w'),ensure_ascii=False)
    for k,v in med.items():print(k,round(v) if v else '-')
if __name__=='__main__':main()
