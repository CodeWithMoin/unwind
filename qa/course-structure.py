"""Check all three exercises, after checking the NCI60 map with unsupervised-data.py."""
from pathlib import Path
import json
import subprocess
import sys
import numpy as np
import pandas as pd
import rdata

root=Path(sys.argv[1])
js=json.loads(subprocess.check_output(['node','-e',"""
const m=require('./mini-structure.cjs'),c=m.calculate(m.data)
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify({
 x:c.x,em:[5,8,12].map(s=>range(7,i=>c.mixture(i,s))),
 axes:[1,2].map(t=>range(181,i=>c.pca(i,t))),
 audit:['Unusual','High balance'].map(r=>range(20,i=>c.review(10*(i+1),r)))
}))
"""],cwd=Path(__file__).resolve().parent.parent))
check=np.testing.assert_allclose
x=np.asarray(js['x'])
for sd,rounds in zip([5,8,12],js['em']):
    mu=np.array([20.,40.])
    weights=np.array([0.5,0.5])
    previous=-np.inf
    for state in rounds:
        logdensity=np.log(weights)-(x[:,None]-mu)**2/(2*sd**2)-np.log(np.sqrt(2*np.pi)*sd)
        ll=np.logaddexp(*logdensity.T)
        credit=np.exp(logdensity-ll[:,None])
        check(state['loglik'],ll.sum())
        assert ll.sum()>=previous-1e-10
        previous=ll.sum()
        check(state['credits'],credit[:,0])
        check([state['a'],state['b']],mu)
        check(state['p'],weights[0])
        mu=x@credit/credit.sum(axis=0)
        weights=credit.mean(axis=0)
print("Matched 21 EM states and monotone likelihood.")
states=pd.read_csv(root/'USArrests.csv',index_col=0)[['Murder','Assault']]
z=(states-states.mean())/states.std()
shown=['California','Alabama','Maine','Florida','Georgia','Hawaii','Kentucky','Delaware',
       'Colorado','Oregon','Idaho','Virginia','South Carolina','New York','Iowa','Tennessee']
for scale,angles in enumerate(js['axes'],1):
    full=z.to_numpy()*[1,scale]
    dots=z.loc[shown].to_numpy()*[1,scale]
    for angle,state in enumerate(angles):
        axis=np.array([np.cos(np.radians(angle)),np.sin(np.radians(angle))])
        fitted=np.outer(full@axis,axis)
        check(state['kept'],np.var(full@axis)/full.var(axis=0).sum())
        check(state['lost'],np.square(full-fitted).sum()/np.square(full).sum())
        rows=np.array([[v[k] for k in ('x','y','score','px','py')] for v in state['rows']])
        check(rows,np.column_stack((dots,dots@axis,np.outer(dots@axis,axis))),atol=2e-9)
print("Matched 362 projections and variance ratios over 50 states.")
cards=rdata.read_rda(root/'ISLR/data/Default.rda')['Default']
test=np.arange(len(cards))%5==4
f=cards[['balance','income']].to_numpy()
z=(f[test]-f[~test].mean(0))/f[~test].std(0)
truth=(cards.default=='Yes').to_numpy()[test]
assert len(truth)==2000 and truth.sum()==79
scores=np.stack((np.linalg.norm(z,axis=1),z[:,0]))
order=np.argsort(-scores,axis=1)
hits=truth[order].cumsum(axis=1)
for i,rule in enumerate(js['audit']):
    for n,state in zip(range(10,201,10),rule):
        found=hits[i,n-1]
        check([state[k] for k in ('found','other','alarms','missed','precision','recall')],
              [found,hits[1-i,n-1],n-found,79-found,found/n,found/79])
        check(state['score'],scores[i,order[i,n-1]],atol=0.00005)
print("Matched 40 rankings and review cutoffs on the same 2,000 held-out cards.")
