"""측정 결과 분석: 단계별 중앙값, 기준 범위(config.json) 밖 스킬, 그 이유 힌트, 목표 점수.
사용: python3 analyze.py <이름>  → /home/claude/work/bal/<이름>_report.json"""
import json,glob,math,statistics as S,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));CFG=json.load(open(HERE+'/config.json'))
T=None
G=lambda v:math.exp(sum(math.log(max(1,x)) for x in v)/len(v))
def load(name):
    rows=[];[rows.extend(json.load(open(f))) for f in sorted(glob.glob(f'/home/claude/work/bal/{name}_[0-9]*.json'))]
    # 같은 단계가 두 번 있으면 마지막 것
    d={}
    for r in rows:d[(r[0],r[1],r[3])]=r
    return list(d.values())
def cur_mul(kind,id,bi):
    if kind=='기본':return T['b'].get(id,1)
    if kind=='Lv8':return (T['l'].get(id) or [1,1,1])[bi]
    if kind=='진화':return (T['e'].get(id) or [1,1,1])[bi]
    if kind=='융합5':return T['f'].get(id,1)
    if kind=='각성만':return T['a'].get(id,1)
def analyze(name):
    global T
    tp=f'/home/claude/work/bal/{name}_T.json'
    T=json.load(open(tp if os.path.exists(tp) else HERE+'/../skillbal_1216.json'))
    rows=load(name)
    order={}
    for r in sorted(rows,key=lambda r:0):pass
    # 갈래 번호: 게임 SKILL_TRAITS 순서(측정 SPECS가 0,1,2 순서로 만든 것)
    brn={}
    for r in rows:
        if r[0]=='Lv8':brn.setdefault(r[1],[]);(r[3] not in brn[r[1]]) and brn[r[1]].append(r[3])
    fm=json.load(open(HERE+'/../1216/fmap.json'))
    bname={r[1]:r[2] for r in rows if r[0]=='기본'}
    out=[]
    for r in rows:
        kind,id,nm,sub,v,ctx=r[0],r[1],r[2],r[3],r[4],(r[5] if len(r)>5 else {})
        bi=brn.get(id,[]).index(sub) if kind in('Lv8','진화') and sub in brn.get(id,[]) else 0
        out.append(dict(kind=kind,id=id,name=nm,sub=sub,bi=bi,v=v,score=G(v),ctx=ctx,mul=cur_mul(kind,id,bi)))
    med={k:S.median([o['score'] for o in out if o['kind']==k and o['score']>1]) for k in CFG['band']}
    # 목표: 기본, Lv8, 진화는 중앙값 범위 안으로, 진화는 같은 갈래 Lv8 목표의 1.5배 이상
    cl=lambda x,lo,hi:max(lo,min(hi,x))
    tgt={}
    for o in out:
        if o['kind'] in('기본','Lv8','진화'):
            lo,hi=CFG['band'][o['kind']];m=med[o['kind']];o['target']=m*cl(o['score']/m,lo,hi)
    lv8t={(o['id'],o['bi']):o['target'] for o in out if o['kind']=='Lv8'}
    for o in out:
        if o['kind']=='진화':o['target']=max(o['target'],CFG['evo_over_lv8_min']*lv8t.get((o['id'],o['bi']),0))
    evt={(o['id'],o['sub']):o['target'] for o in out if o['kind']=='진화'}
    ftg={}
    for o in out:
        if o['kind']=='융합5':
            a,ta,b,tb=(fm.get(o['id'])+[None]*4)[:4]
            mats=[evt.get((a,ta)),evt.get((b,tb))]
            raw=CFG['fusion_over_mats']*sum(x or med['진화'] for x in mats)
            lo,hi=CFG['band']['융합5'];m=med['융합5'];o['target']=cl(raw,lo*m,hi*m) if False else raw
            o['mats']=f"{bname.get(a,a)} {ta} + {bname.get(b,b)} {tb}";ftg[o['name']]=o['target']
    fmed=S.median(list(ftg.values()))
    for o in out:
        if o['kind']=='융합5':
            lo,hi=CFG['band']['융합5'];o['target']=cl(o['target'],lo*fmed,hi*fmed);ftg[o['name']]=o['target']
    for o in out:
        if o['kind']=='각성만':o['target']=CFG['awake_over_base']*ftg.get(o['sub'],fmed)
    # 판정과 이유 힌트
    for o in out:
        v=o['v'];s=o['score'];t=o['target'];o['ratio']=s/t if t else 0
        o['ok']=abs(o['ratio']-1)<=0.06
        why=[]
        tot=sum(o['ctx'].values()) or 0;own=o['ctx'].get(o['id'],0)
        if tot>0 and own/tot<CFG['context_min_share']:
            other=sorted(((k,x) for k,x in o['ctx'].items() if k!=o['id']),key=lambda q:-q[1])[:2]
            why.append('피해의 %d%%만 이 스킬 이름으로 들어옴(나머지 %s) → 배율이 일부에만 붙음'%(own/tot*100,', '.join(f"{k} {x/tot*100:.0f}%" for k,x in other)))
        if min(v)<=0:why.append('적 %s마리에서 피해 0'%','.join(str(n) for n,x in zip(CFG['enemy_counts'],v) if x<=0))
        if v[0]>0 and v[2]/v[0]<3:why.append('단일 대상형: 적이 많아도 피해가 거의 안 늚 (30마리/1마리 %.1f배)'%(v[2]/max(1,v[0])))
        if v[0]>0 and v[2]/v[0]>25:why.append('광역형: 적 1마리일 때 매우 약함 (30마리/1마리 %.0f배)'%(v[2]/v[0]))
        if o['mul']>=2.5:why.append('이미 배율 %.2f로 크게 올린 스킬: 원래 피해 공식이 약함'%o['mul'])
        if o['mul']<=0.55:why.append('이미 배율 %.2f로 크게 깎은 스킬: 원래 피해 공식이 강함'%o['mul'])
        if o['kind'] in med and o['kind'] in('기본','Lv8','진화'):
            rm=s/med[o['kind']]
            for e in (0.75,0.8,1.25,1.33):
                if abs(rm-e)<0.035:why.append('지난 패치(12-16)에서 중앙값의 %s배까지만 맞춰 범위 끝에 남은 값'%('0.75~1.33' if o['kind']!='기본' else '0.8~1.25'));break
        if o['kind']=='진화':
            l8=next((x for x in out if x['kind']=='Lv8' and x['id']==o['id'] and x['bi']==o['bi']),None)
            if l8 and l8['score']>1 and abs(s/l8['score']-CFG['evo_over_lv8_min'])<0.06:why.append(('진화는 같은 갈래 Lv8의 %.1f배 이상 규칙 때문에 올라간 값(Lv8이 높은 갈래)' if o['ratio']>1 else '진화가 같은 갈래 Lv8의 %.1f배 최소치에만 겨우 맞춰져 다른 진화보다 낮은 값')%CFG['evo_over_lv8_min'])
        mw=CFG.get('manual_why',{}).get(o['id']+'|'+(o['sub'] if o['kind'] not in('융합5','각성만') else ''))
        if mw:why.insert(0,mw)
        if not why and not o['ok']:why.append('같은 단계 다른 스킬보다 피해가 %s(지난 12-16 패치는 중앙값의 0.75~1.33배 넓은 범위까지만 맞춤)'%('큼' if o['ratio']>1 else '작음'))
        o['why']=why
        # 배율은 이 스킬 이름으로 들어온 피해(f)에만 붙음 → 전체를 k배 하려면 m' = m*(k-(1-f))/f
        f=(own/tot) if tot>0 else 1;k=t/s if s>1 else 1;o['share']=round(f,3);o['needcode']=False
        if s<=1:o['newmul']=o['mul'];o['needcode']=True;why.append('피해가 거의 0이라 배율로 못 고침 → 스킬 코드 확인 필요')
        elif f<0.05:o['newmul']=o['mul'];o['needcode']=abs(k-1)>0.06;o['needcode'] and why.append('이 스킬 이름으로 들어오는 피해가 없어 배율로 못 고침 → 피해 코드에 스킬 이름 붙이기 필요')
        else:
            q=(k-(1-f))/f
            if q<=0.05:q=0.05;o['needcode']=True;why.append('다른 이름으로 들어오는 피해만으로도 목표를 넘음 → 코드 수정 필요')
            o['newmul']=round(max(CFG['mul_limits'][0],min(CFG['mul_limits'][1],o['mul']*q)),3)
    rep=dict(name=name,med=med,fmed=fmed,rows=out,bad=[o for o in out if not o['ok']])
    json.dump(rep,open(f'/home/claude/work/bal/{name}_report.json','w'),ensure_ascii=False)
    return rep
if __name__=='__main__':
    rep=analyze(sys.argv[1])
    print('중앙값',{k:round(v) for k,v in rep['med'].items()},'융합 목표 중앙값',round(rep['fmed']))
    for k in CFG['band']:
        rs=[o for o in rep['rows'] if o['kind']==k];bad=[o for o in rs if not o['ok']]
        print(k,len(rs),'단계, 기준 밖',len(bad))
