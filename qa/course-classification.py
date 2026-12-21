"""Check the two Default fits and seven-point votes with NumPy and rdata.
Run python qa/course-classification.py /path/to/ISLR/data and qa/svm-reference.py.
"""
from pathlib import Path
import json
import sys
import subprocess
import numpy as np
import rdata

js=json.loads(subprocess.check_output(['node','-e',"""
const {calculate,data}=require('./mini-classification.cjs')
const c=calculate(data)
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify({
 balanceBands:require('./isl-4.cjs').lessons[1].run(0,0).strata,
 logistic:[1,4,9].map(cost=>range(101,i=>c.logistic(i*25,cost))),
 bayes:[15,30,60].map(inc=>range(61,i=>c.bayes(1000+i*25,inc))),
 votes:[1,3,5].map(k=>range(31,i=>c.neighbors(1+i/10,k)))
}))
"""],cwd=Path(__file__).resolve().parent.parent))
frame=rdata.read_rda(Path(sys.argv[1])/'Default.rda')['Default']
X=frame[['balance','income']].to_numpy()/1000
y=(frame.default=='Yes').to_numpy()
band=np.clip((2*X[:,0]).astype(int),0,4)
student=(frame.student=='Yes').to_numpy()
for i,row in enumerate(js['balanceBands']):
    members=(band==i)
    groups_by_status=[members & ~student, members & student]
    counts=[n for g in groups_by_status for n in (g.sum(), (y & g).sum())]
    np.testing.assert_array_equal(row, counts)
rates=[]
for g in (student,~student):
    w=np.bincount(band)[band[g]]/np.bincount(band[g])[band[g]]
    rates.append(np.average(y[g], weights=w))
np.testing.assert_allclose(rates,[.02678464029,.03828489345],atol=1e-9)
assert y[student].mean()>y[~student].mean() and rates[0]<rates[1]
print('Matched 10,000 Default cards, five balance bands and the weighted reversal.')
design=np.column_stack((np.ones(len(X)),X[:,0]))
beta=np.zeros(2)
for _ in range(16):
    z=design@beta
    p=1/(1+np.exp(-z))
    scale=np.sqrt(p*(1-p))
    beta+=np.linalg.lstsq(design*scale[:,None],(y-p)/scale,rcond=None)[0]
for cost,cases in zip([1,4,9],js['logistic']):
    for i,result in enumerate(cases):
        z=beta@[1,i/40]
        p=1/(1+np.exp(-z))
        np.testing.assert_allclose([result[k] for k in ('z','p','cutoff','alert','skip')],
                                   [z,p,1/(1+cost),1-p,p*cost],atol=1e-9)

groups=[X[~y],X[y]]
means=np.array([g.mean(axis=0) for g in groups])
var=np.array([g.var(axis=0) for g in groups])
prior=np.array([len(g)/len(y) for g in groups])
for income,cases in zip([15,30,60],js['bayes']):
    for i,result in enumerate(cases):
        x=np.array([1+i/40,income])
        log_density=-.5*(np.log(2*np.pi*var)+(x-means)**2/var)
        score=np.log(prior)+log_density.sum(axis=1)
        post=np.exp(score-np.logaddexp.reduce(score))
        np.testing.assert_allclose(result['p'],post[1])
        np.testing.assert_allclose(result['parts'],np.column_stack((prior,np.exp(log_density))))
points=np.array([[3,4],[2,2],[4,4],[1,4],[2,1],[4,3],[4,1]])
for k,cases in zip([1,3,5],js['votes']):
    for i,result in enumerate(cases):
        # Exact squared distances in tenths prevent numerical tie breaks.
        d2=((10*points-[10+i,26])**2).sum(axis=1)
        ids=np.argsort(d2,kind='stable')
        assert [r['id'] for r in result['rows']]==list(ids+1)
        np.testing.assert_allclose([r['d'] for r in result['rows']],np.sqrt(d2[ids])/10)
        assert result['tie']==(d2[ids[k]]==d2[ids[k-1]])
        assert result['red']==(ids[:k]<4).sum()
print('PASS 303 logistic decisions, 183 Gaussian naive Bayes updates, 93 votes including distance ties')
