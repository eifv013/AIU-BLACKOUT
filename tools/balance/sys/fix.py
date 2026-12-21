"""분석 결과로 배율 고치기: 기준 밖 단계의 배율 = 현재 배율 × 목표/점수. skillbal_1216.json을 바꾸고(이전 값은 history/에 보관) TEST index.html에 다시 넣음.
사용: python3 fix.py <이름> [--all]  (--all이면 기준 안 단계도 목표에 딱 맞춤)"""
import json,sys,os,shutil,time,subprocess
HERE=os.path.dirname(os.path.abspath(__file__));P=HERE+'/../skillbal_1216.json'
def main():
    name=sys.argv[1];allfix='--all' in sys.argv
    rep=json.load(open(f'/home/claude/work/bal/{name}_report.json'))
    tp=f'/home/claude/work/bal/{name}_T.json';T=json.load(open(tp if os.path.exists(tp) else P))  # 측정 때 배율에서 출발
    shutil.copy(P,HERE+'/history/skillbal_'+time.strftime('%Y%m%d_%H%M%S')+'.json')
    ch=[]
    for o in rep['rows']:
        if o['ok'] and not allfix:continue
        k,id,bi,m=o['kind'],o['id'],o['bi'],o['newmul']
        if k=='기본':T['b'][id]=m
        elif k=='Lv8':T['l'].setdefault(id,[1,1,1])[bi]=m
        elif k=='진화':T['e'].setdefault(id,[1,1,1])[bi]=m
        elif k=='융합5':T['f'][id]=m
        elif k=='각성만':T['a'][id]=m
        ch.append((k,id,o['name'],o['sub'],round(o['mul'],3),m))
    json.dump(T,open(P,'w'),ensure_ascii=False)
    subprocess.run(['python3',HERE+'/../skillbal_1216.py'],check=True,cwd=HERE+'/../../..')
    json.dump(ch,open(f'/home/claude/work/bal/{name}_changes.json','w'),ensure_ascii=False)
    print('배율 바꾼 단계',len(ch));ids=sorted({c[1] for c in ch});print('다시 잴 스킬:',','.join(ids))
if __name__=='__main__':main()
