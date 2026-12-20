"""Check the evaluation experiments on Auto from ISLR 1.4 (GPL-2).
Run python qa/course-evaluation.py /path/to/ISLR/data with NumPy and rdata.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import rdata

root=Path(sys.argv[1])
js=json.loads(subprocess.check_output(['node','-e',"""
const m=require('./mini-evaluation.cjs'),c=m.calculate(m.data)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify({
 folds:['A','B','C'].map(key=>seq(4,i=>c.folds(i+1,key))),
 risk:['None','Half','All'].map(w=>seq(30,i=>c.risk(i+1,w))),
 metric:seq(81,i=>c.metric(16+i/10)),mpg:c.mpg
}))
"""],cwd=Path(__file__).resolve().parent.parent))
auto=rdata.read_rda(root/'Auto.rda')['Auto']
hp=auto.horsepower.to_numpy()
y=auto.mpg.to_numpy()
check=np.testing.assert_allclose
for seed,sequence in zip((1,7,2),js['folds']):
    practice,holdout=np.split(np.random.default_rng(seed).permutation(len(y)),2)
    folds=practice.reshape(49,4).T
    losses=[]
    for n,(fold,state) in enumerate(zip(folds,sequence),1):
        fit=np.setdiff1d(practice,fold)
        assert len(fit)==147 and len(fold)==49
        assert not np.intersect1d(fold,holdout).size
        pred=np.asarray([np.polyval(np.polyfit(hp[fit],y[fit],d),hp[fold]) for d in (1,2)])
        errors=(pred-y[fold])**2
        losses.append(errors)
        row=state['rows'][-1]
        check(row[:2],errors.mean(axis=1))
        check(row[2:5],[fold[0]+1,hp[fold[0]],y[fold[0]]])
        check(row[5:],pred[:,0],atol=1e-6)
        assert state['seen']==49*n
        check([state['line'],state['curve']],np.mean(losses,axis=(0,2)))
print('PASS 24 independent Auto fits and 12 running comparisons.')

# Compute the entire probability distribution of the sum of n draws.
# Verify the risk by averaging over the next car as well as the training draws.
mpg=y[hp==112]
check(js['mpg'],mpg)
mass=np.bincount(mpg.astype(int))/len(mpg)
prob=np.array([1.])
for n in range(1,31):
    prob=np.convolve(prob,mass)
    for w,states in zip((0,.5,1),js['risk']):
        result=states[n-1]
        guesses=(1-w)*19+w*np.arange(len(prob))/n
        center=prob@guesses
        risk=prob@np.square(guesses[:,None]-mpg).mean(axis=1)
        check([result['center'],result['bias2'],result['variance'],result['noise'],result['total']],
              [center,(center-mpg.mean())**2,prob@((guesses-center)**2),mpg.var(),risk],atol=1e-10)
for q,result in zip(np.linspace(16,24,81),js['metric']):
    check(result['residuals'],mpg-q,atol=1e-10)
    check(result['average'],mpg.mean()-q,atol=1e-10)
    check(result['errors'],np.abs(mpg-q),atol=1e-10)
    check(result['squares'],(mpg-q)**2,atol=1e-10)
    check([result['mae'],result['rmse']],
          [np.linalg.norm(mpg-q,1)/3,np.linalg.norm(mpg-q)/np.sqrt(3)])
print('PASS 90 population risks and 81 signed, absolute and squared error checks.')

# Independent maximum-likelihood fit for the same held-out cards.
cards=rdata.read_rda(root/'Default.rda')['Default']
test=np.arange(len(cards))%5==4
x=np.column_stack((np.ones(len(test)),cards.balance.to_numpy()/1000))
y=(cards.default=='Yes').to_numpy().astype(float)
beta=np.zeros(2)
for _ in range(20):
    p=1/(1+np.exp(-x[~test]@beta))
    h=x[~test].T@((p*(1-p))[:,None]*x[~test])
    beta+=np.linalg.solve(h,x[~test].T@(y[~test]-p))
p=1/(1+np.exp(-x[test]@beta))
y=y[test]
js=json.loads(subprocess.check_output(['node','-e',"""
const m=require('./mini-audit.cjs'),c=m.calculate(m.data)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify({
 counts:[1,5,10].map(cost=>seq(21,i=>c.threshold(i*5,cost))),
 groups:seq(10,i=>c.calibration(i*10)),experiment:seq(201,c.audit)
}))
"""],cwd=Path(__file__).resolve().parent.parent))
for cost,records in zip([1,5,10],js['counts']):
    for cutoff,row in enumerate(records):
        flagged=p>=cutoff/20
        tp=y[flagged].sum()
        fp=(1-y[flagged]).sum()
        tn=(1-y[~flagged]).sum()
        fn=y[~flagged].sum()
        check([row[k] for k in ['tp','fp','tn','fn','n','recall','fpr','accuracy','penalty']],
              [tp,fp,tn,fn,flagged.sum(),tp/y.sum(),fp/(len(y)-y.sum()),(tp+tn)/len(y),fp+cost*fn])
        if flagged.any():
            check(row['precision'],y[flagged].mean())
        else:
            assert row['precision'] is None
for i,group in enumerate(js['groups']):
    select=(p>=i/10)&(p<(i+1)/10)
    fit=p[select]
    truth=y[select]
    check([group[k] for k in ['hits','count','expected','p','rate','gap','score']],
          [truth.sum(),select.sum(),fit.sum(),fit.mean(),truth.mean(),(truth-fit).mean(),
           np.mean((truth-fit)**2)],atol=1e-7)
check(np.mean((p-y)**2),.0251489247)
print('PASS 63 cutoff and cost choices plus ten calibration groups with an independent fit.')
for m,row in enumerate(js['experiment']):
    old,new=np.array([88,90+m])/1100
    gain=new-old
    se=np.hypot(np.sqrt(old*(1-old)/1100),np.sqrt(new*(1-new)/1100))
    check([row[k] for k in ['rate','delta','lo','hi']],[new,gain,gain-1.96*se,gain+1.96*se])
print('PASS all 201 possible missing-click counts and approximate intervals.')
