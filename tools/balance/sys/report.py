"""분석 결과를 휴대폰에서 보기 쉬운 표 페이지로: python3 report.py <이름> [고친뒤이름] → /home/claude/work/bal/<이름>_report.html"""
import json,sys,os,statistics as S
HERE=os.path.dirname(os.path.abspath(__file__))
def main():
    a=sys.argv[1];b=sys.argv[2] if len(sys.argv)>2 else None
    A=json.load(open(f'/home/claude/work/bal/{a}_report.json'))
    B=json.load(open(f'/home/claude/work/bal/{b}_report.json')) if b else None
    bm={(o['kind'],o['id'],o['sub']):o for o in B['rows']} if B else {}
    rows=[]
    for o in A['rows']:
        k=(o['kind'],o['id'],o['sub']);n=bm.get(k)
        rows.append(dict(kind=o['kind'],name=o['name'],sub=o.get('mats') or o['sub'],v=o['v'],s=round(o['score']),t=round(o['target']),r=round(o['ratio']*100),ok=o['ok'],why=o['why'],mul=o['mul'],nm=o['newmul'],
                         s2=round(n['score']) if n else None,r2=round(n['ratio']*100) if n else None,ok2=n['ok'] if n else None))
    def summ(R,key):
        out=[]
        for k in ['기본','Lv8','진화','융합5','각성만']:
            xs=[o['score'] for o in R['rows'] if o['kind']==k and o['score']>1]
            out.append([k,round(min(xs)),round(S.median(xs)),round(max(xs)),round(max(xs)/min(xs),2),sum(1 for o in R['rows'] if o['kind']==k and not o['ok'])])
        return out
    D=dict(rows=rows,sa=summ(A,'a'),sb=summ(B,'b') if B else None,a=a,b=b)
    html=open(HERE+'/report_tpl.html',encoding='utf8').read().replace('__D__',json.dumps(D,ensure_ascii=False))
    p=f'/home/claude/work/bal/{a}_report.html';open(p,'w').write(html);print(p)
if __name__=='__main__':main()
