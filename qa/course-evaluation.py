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
    check(result['errors'],np.abs(mpg-q),atol=1e-10)
    check(result['squares'],(mpg-q)**2,atol=1e-10)
    check([result['mae'],result['rmse']],
          [np.linalg.norm(mpg-q,1)/3,np.linalg.norm(mpg-q)/np.sqrt(3)])
print('PASS 90 population risks and 81 pairs of absolute and squared error scores.')
