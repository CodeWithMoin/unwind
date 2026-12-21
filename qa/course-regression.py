"""Run python qa/course-regression.py Advertising.csv path/to/ISLR/data [--write].
Reuses the Auto split from resampling-data.py and Hitters split from selection-data.py.
"""
from pathlib import Path
import json
import subprocess
import sys

import numpy as np
import rdata

repo = Path(__file__).resolve().parent.parent
data = Path(sys.argv[2])
auto = rdata.read_rda(data / 'Auto.rda')['Auto']
hp, mpg = auto.horsepower.to_numpy(), auto.mpg.to_numpy()
train, val = np.split(np.random.default_rng(2).permutation(len(auto)), 2)
assert max(hp[train]) == 220
assert max(hp[val]) == 230
assert min(hp[train]) == 48
extreme = np.argmax(hp)
facts = dict(hp=int(hp[extreme]), mpg=float(mpg[extreme]), models=[])
for degree in range(1,9):
    x = (hp-100)/50
    matrix = np.vander(x, degree+1, increasing=True)
    beta = np.linalg.lstsq(matrix[train],mpg[train],rcond=None)[0]
    train_error, val_error = [np.mean((matrix[g]@beta-mpg[g])**2)**.5 for g in [train,val]]
    facts['models'].append(dict(beta=beta.tolist(), train=train_error, validation=val_error))
    print(degree, 'train / validation / 230hp', *np.round([train_error, val_error, matrix[extreme]@beta],4))
if '--write' in sys.argv:
    (repo / 'auto-curves.json').write_text(json.dumps(facts,indent=2)+'\n')
    print('Wrote derived fits for Auto, split C. 230 hp observed mpg',facts['mpg'])
    sys.exit(0)

js = json.loads(subprocess.check_output(['node', '-e', """
const {data,calculate}=require('./mini-regression.cjs'), calc=calculate(data)
const values=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
console.log(JSON.stringify({
 lines:values(201,i=>calc.line(i/2)),
 descent:[.25,.5,.75,1,1.05].map(r=>calc.descent(6,r).path),
 cars:values(8,i=>calc.curves(i+1)),
 fits:values(51,i=>calc.penalty(i/100))
}))
"""],cwd=repo))

ads = np.loadtxt(sys.argv[1],delimiter=',',skiprows=1)
tv,sales=ads[:,1],ads[:,4]
best = np.polyfit(tv,sales,1)[0]*1000
assert len(js['lines'])==201
for i,row in enumerate(js['lines']):
    pred = sales.mean() + i/2000*(tv-tv.mean())
    np.testing.assert_allclose([row['mse'],row['best'],row['residual'],row['predicted']],
                               [np.mean((pred-sales)**2),best,sales[0]-pred[0],pred[0]])
z = (tv-tv.mean())/tv.std()
for rate,path in zip([.25,.5,.75,1,1.05],js['descent']):
    w = 0
    for row in path:
        errors = sales.mean() + w*z - sales
        grad = 2*np.mean(errors*z)
        np.testing.assert_allclose([row['gain'],row['grad'],row['mse']],
                                   [1000*w/tv.std(),grad, np.mean(errors**2)],atol=1e-9)
        w -= rate*grad

for i,case in enumerate(js['cars']):
    # Independent Chebyshev basis on raw horsepower.
    fit = np.polynomial.Chebyshev.fit(hp[train],mpg[train],i+1)
    np.testing.assert_allclose(case['points'],fit(np.arange(46,231)),rtol=1e-8)
    np.testing.assert_allclose([case['predicted'],case['actual']],[fit(230),mpg[extreme]])
    np.testing.assert_allclose([case['train'],case['validation']],
                               [np.mean((fit(hp[g])-mpg[g])**2)**.5 for g in [train,val]])

    # Score the same fitted curve over the other 195 cases without refitting.
    trimmed = val[val != extreme]
    assert len(trimmed) == 195
    errors = fit(hp[trimmed]) - mpg[trimmed]
    missed = (case['predicted'] - case['actual'])**2
    np.testing.assert_allclose(np.sum(errors**2),196*case['validation']**2 - missed)
    np.testing.assert_allclose(missed/(missed+np.sum(errors**2)),missed/(196*case['validation']**2))
print('PASS 8 validation scores excluding the 230 hp example without changing the fitted lines')

h = rdata.read_rda(data / 'Hitters.rda')['Hitters'].dropna(subset=['Salary'])
raw = h[['Hits','AtBat','Salary']].to_numpy(dtype=float)
t,v = np.split(np.random.default_rng(1).permutation(len(h)),[197])
std = raw[t].std(axis=0)
norm = (raw - raw[t].mean(axis=0))/std
x, y = norm[:,:2],norm[:,2]
for i,case in enumerate(js['fits']):
    lam = i/100
    ridge = np.linalg.solve(x[t].T@x[t]+lam*len(t)*np.eye(2),x[t].T@y[t])
    np.testing.assert_allclose(case['ridge'],ridge,atol=1e-8)
    # Verify the lasso optimality conditions independently on individual rows.
    lasso = np.array(case['lasso'])
    grad = x[t].T @ (x[t] @ lasso - y[t]) / len(t)
    for b,g in zip(lasso,grad):
        if b==0:
            assert abs(g)<=lam+1e-8
        else:
            assert abs(g+lam*np.sign(b))<=1e-8
    errors = [std[2]*np.mean((x[v]@b-y[v])**2)**.5 for b in (ridge,lasso)]
    np.testing.assert_allclose(case['errors'],errors)
print('PASS 201 lines, 35 gradient states, 8 Auto curves in an independent basis and 51 Hitters ridge + lasso objectives')
