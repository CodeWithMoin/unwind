"""Check the Hitters summaries and fitted models in ISL 6.
From the repository root: python qa/selection-data.py /path/to/ISLR/data [--write]
Uses numpy, rdata and node. Source: ISLR 1.4 (GPL-2), Hitters.rda.
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
from pathlib import Path
import json
import re
import subprocess
import sys

import numpy as np
import rdata

frame = rdata.read_rda(Path(sys.argv[1])/'Hitters.rda')['Hitters']
h = frame.dropna(subset=['Salary'])
assert (len(frame),len(h)) == (322,263)
# This pool was chosen after looking at multiple pools for a useful search gap.
# The results are a worked example, not a prospective performance estimate.
X = h[['Hits','AtBat','RBI','Walks','HmRun']].to_numpy(dtype=float)
y = h.Salary.to_numpy(dtype=float)
t,v = np.split(np.random.default_rng(1).permutation(263),[197])


def rmse(errors):
    return np.sqrt(np.mean(errors**2))


scores = []
for mask in range(32):
    cols = [i for i in range(5) if mask & (1<<i)]
    A = np.column_stack((np.ones(263),X[:,cols]))
    residual = y-A@np.linalg.lstsq(A[t],y[t],rcond=None)[0]
    scores.append([rmse(residual[j]) for j in (t,v)])
best = [min((i for i in range(32) if bin(i).count('1')==k),key=scores.__getitem__) for k in range(6)]
a = np.column_stack((X[:,:2],y))
mean,sd = a[t].mean(0),a[t].std(0)
z = (a-mean)/sd
r,p,q = np.corrcoef(z[t].T)[np.triu_indices(3,1)]
# Unique entries in the symmetric matrix for validation error.
moments = (z[v].T@z[v]/len(v))[np.triu_indices(3)]
values = dict(errors=scores, winningMasks=best, winners=np.array(scores)[best], training=[r,p,q,*mean,*sd],
              holdout=moments, players=a[v[:3]])
path = Path(__file__).resolve().parents[1]/'isl-6.cjs'
text = path.read_text()
for name, array in values.items():
    pattern = r'/\*'+name+r'\*/[^\n]+'
    new = '/*'+name+'*/'+json.dumps(np.round(array,11).tolist(),separators=(',',':'))
    text,count = re.subn(pattern,new,text)
    assert count == (2 if name in ('training','holdout') else 1),name
if '--write' in sys.argv:
    path.write_text(text)
else:
    assert text == path.read_text(), 'Derived inputs drifted. Check the source and run with --write.'
print('Best subsets',best, np.round(np.array(scores)[best],2), 'players',a[v[:3]])

# Cross-check JS against independent fits on individual rows.
data = json.loads(subprocess.check_output(['node','-e',"""
const [search,choose,shrink,project]=require('./isl-6.cjs').lessons
const all=(n,f)=>Array.from({length:n},(_,i)=>f(i))
console.log(JSON.stringify([
 all(5,k=>[0,1].map(m=>search.run(k+1,m).selected)),
 all(6,k=>choose.run(k,0).winner),
 all(51,i=>shrink.run(i/100,0)),
 all(3,i=>[1,2].map(d=>project.run(i,d))),
 [0,1].map(m=>shrink.run(0,m).validationPath)
]))
"""],cwd=path.parent))
paths,sizes,penalties,projections,curves = data
for i,pair in enumerate(paths):
    for selected in pair:
        assert selected['best']==best[i+1]
        assert scores[selected['mask']][0] >= scores[best[i+1]][0]
assert sizes == [4]*6
A,u = z[t,:2],z[t,2]
B,w = z[v,:2],z[v,2]
for i,out in enumerate(penalties):
    lam = i/100
    ridge = np.linalg.lstsq(np.vstack([A,np.sqrt(lam*len(t))*np.eye(2)]),np.r_[u,0.,0.],rcond=None)[0]
    lasso = np.array(out['lasso'])
    np.testing.assert_allclose(ridge,out['ridge'],atol=1e-9)
    g = A.T@(A@lasso-u)/len(t)
    for beta,grad in zip(lasso,g):
        assert abs(grad+np.sign(beta)*lam)<1e-9 if beta else abs(grad)<=lam+1e-9
    for j,(b,err) in enumerate(zip((ridge,lasso),out['errors'])):
        assert abs(curves[j][i]-rmse(w-B@b)*sd[2])<1e-6
        assert abs(rmse(w-B@b)*sd[2]-err)<1e-6
for i,pair in enumerate(projections):
    for n,out in enumerate(pair,1):
        singular = np.linalg.svd(A,compute_uv=False)
        assert abs(out['retained']-sum(singular[:n]**2)/sum(singular**2))<1e-9
        assert abs(out['baseline']-rmse(y[v]-np.mean(y[t])))<1e-6
        for j,fit in enumerate(out['comparison']):
            assert fit == pair[j]['pcr']
        for name,basis in [('pcr',np.linalg.svd(A,full_matrices=False)[2][0]),('pls',A.T@u)]:
            D = basis[:,None] if n==1 else np.eye(2)
            beta = D@np.linalg.lstsq(A@D,u,rcond=None)[0]
            assert abs(rmse(w-B@beta)*sd[2]-out[name]['error'])<1e-6
            assert abs(mean[2]+sd[2]*(B[i]@beta)-out[name]['guess'])<1e-6
print('PASS 32 subsets, 51 ridge fits and lasso optimality checks, 12 PCR/PLS predictions')
