"""스킬 밸런스 검수 한 번에: python3 balance.py <이름>
1) 측정(306단계, 이어 재기)  2) 분석  3) 배율 고침 + TEST 반영
4) 고친 뒤 예상값(피해는 배율에 정비례) + 표본 6스킬 실제 재측정으로 예상이 맞는지 확인(5% 넘게 어긋나면 고친 스킬 전부 다시 잼)
5) 고친 뒤 분석  6) 표 페이지(고치기 전/뒤)"""
import subprocess,sys,os,json,glob,math,shutil
HERE=os.path.dirname(os.path.abspath(__file__));B='/home/claude/work/bal'
G=lambda v:math.exp(sum(math.log(max(1,x)) for x in v)/3)
def run(*a):print('$',' '.join(a),flush=True);subprocess.run(['python3',*a],check=True,cwd=HERE)
def rows_of(n):
    d={}
    for f in sorted(glob.glob(f'{B}/{n}_[0-9]*.json')):
        for r in json.load(open(f)):d[(r[0],r[1],r[3])]=r
    return d
def main():
    n=sys.argv[1];run('measure.py',n);run('analyze.py',n)
    rep=json.load(open(f'{B}/{n}_report.json'))
    if not rep['bad']:run('report.py',n);print('기준 밖 없음');return
    run('fix.py',n);pre={(o['kind'],o['id'],o['sub']):o for o in rep['rows']}
    # 예상값 만들기
    out=[]
    for k,r in rows_of(n).items():
        o=pre[k];m=(o['newmul']/o['mul']) if not o['ok'] else 1
        out.append(r[:4]+[[x*m for x in r[4]],{kk:v*m for kk,v in (r[5] if len(r)>5 else {}).items()}])
    json.dump(out,open(f'{B}/{n}p_0.json','w'),ensure_ascii=False);shutil.copy(HERE+'/../skillbal_1216.json',f'{B}/{n}p_T.json')
    # 표본 재측정: 가장 많이 어긋났던 스킬 6개
    bad=sorted(rep['bad'],key=lambda o:-abs(o['ratio']-1));ids=[]
    for o in bad:
        if o['id'] not in ids:ids.append(o['id'])
        if len(ids)>=6:break
    for f in glob.glob(f'{B}/{n}s_*'):os.remove(f)
    run('measure.py',n+'s',','.join(ids))
    worst=0
    for k,r in rows_of(n+'s').items():
        o=pre[k];pred=o['score']*((o['newmul']/o['mul']) if not o['ok'] else 1);worst=max(worst,abs(G(r[4])/pred-1))
    print('표본 예상과 실제 차이 최대 %.1f%%'%(worst*100))
    if worst>0.05:
        ids=sorted({o['id'] for o in rep['bad']})
        rows=[r for r in rows_of(n).values() if r[1] not in ids];json.dump(rows,open(f'{B}/{n}p_0.json','w'),ensure_ascii=False)
        run('measure.py',n+'p',','.join(ids))
    run('analyze.py',n+'p');run('report.py',n,n+'p')
if __name__=='__main__':main()
