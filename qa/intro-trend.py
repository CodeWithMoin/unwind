"""Recompute the direction changes and daily lead from the ISLR file."""
import numpy as np
import sys, json, subprocess, rdata
from pathlib import Path
d=rdata.read_rda(Path(sys.argv[1])/'Smarket.rda')['Smarket']
x=np.array(d[['Lag1','Lag2']])
up=np.array(d.Direction=='Up')
train=np.array(d.Year<2005)
test=~train
def likelihood(positive):
    group=x[train&(up==positive)]
    cov=np.cov(group,rowvar=False)
    delta=x[test]-group.mean(axis=0)
    q=(np.linalg.solve(cov,delta.T).T*delta).sum(axis=1)
    return np.log(len(group))-.5*(np.linalg.slogdet(cov)[1]+q)
rules=[x[test,0]<=0,likelihood(True)>likelihood(False)]
out=json.loads(subprocess.check_output(['node','-e',"""
const run=require('./isl-1.cjs').lessons[4].run
console.log(JSON.stringify([1,2].map(rule=>run(rule,252))))
"""]))
for model,pred in zip(out,rules):
    assert model['actualUp']==up[test].tolist()
    assert model['hits']==(pred==up[test]).tolist()
    score=np.cumsum((pred==up[test]).astype(int)-up[test])
    print('PASS 252 days · net extra correct at 210, 231, 252',score[[209,230,251]])
