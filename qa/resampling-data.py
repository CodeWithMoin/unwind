"""Rebuild or check ISL 5 derived summaries.

python qa/resampling-data.py path/to/ISLR/data [--write]
Requires numpy, pandas and rdata. Input: ISLR 1.4 (GPL-2)
https://cran.r-project.org/src/contrib/ISLR_1.4.tar.gz
"""
import json
import subprocess
from pathlib import Path
import re
import sys

import numpy as np
import rdata


def read(name):
    return rdata.read_rda(Path(sys.argv[1])/(name+'.rda'))[name]


a = read('Auto')
hp = a.horsepower.to_numpy()
x, y = (hp-100)/50, a.mpg.to_numpy()
X = np.vander(x, 3, increasing=True)
assert len(y) == 392


def moments(ids):
    u, v = x[ids], y[ids]
    return [len(ids), u.sum(), u@u, (u**3).sum(), (u**4).sum(),
            v.sum(), v@v, u@v, (u**2)@v]


def show(ids):
    return np.column_stack((hp[ids], y[ids])).tolist()


facts = dict(allCars=moments(np.arange(392)))
# Keep the illustration stable across splits. These 20 rows were chosen
# for separated marks and balanced roles. The fit always uses the full half.
preview_ids = np.array([196,58,320,347,55,153,375,17,316,131,331,178,0,330,73,260,39,41,26,115])
splits, membership = [], []
for seed in [1, 7, 2]:
    order = np.random.default_rng(seed).permutation(392)
    train, valid = np.split(order, 2)
    splits.append(moments(train))
    membership.append(np.isin(preview_ids, train).astype(int))
    assert membership[-1].sum() == 10
    for k in [2, 3]:
        beta = np.linalg.lstsq(X[train, :k], y[train], rcond=None)[0]
        mse = [np.mean((y[g]-X[g,:k]@beta)**2) for g in [train, valid]]
        print('Split', seed, 'degree', k-1, 'train, validation', *mse)
dots = np.column_stack((hp[preview_ids], y[preview_ids], *membership))
facts.update(splits=splits, dots=dots)

# The regression guide uses the first ten on each side of split C.
# Chapter 5 has a separate display sample with mixed membership.
guide = Path(__file__).resolve().parents[1]/'auto-guide.json'
split_c = np.random.default_rng(2).permutation(392)
guide_rows = show(np.r_[split_c[:10],split_c[196:206]])
if '--write' in sys.argv:
    guide.write_text(json.dumps(guide_rows, separators=(',', ':'))+'\n')
assert json.loads(guide.read_text()) == guide_rows
plan = json.loads(subprocess.check_output(['node','-e',
    "console.log(JSON.stringify(require('./mini-regression.cjs').data.preview))"],cwd=guide.parent))
assert plan == guide_rows
print('PASS 20 regression guide cars and 10 learning plan training coordinates in split C order')
chosen_ids = [int(hp.argmax()), 320, 0, 330]
facts['chosen'] = show(chosen_ids)
loo = []
for k in [2, 3]:
    pred = []
    for i in range(392):
        keep = np.arange(392) != i
        beta = np.linalg.lstsq(X[keep, :k], y[keep], rcond=None)[0]
        pred.append(X[i, :k]@beta)
    q, _ = np.linalg.qr(X[:, :k])
    corrected = (y - q@(q.T@y))/(1-(q*q).sum(axis=1))
    np.testing.assert_allclose(corrected, y-pred, atol=1e-9)
    loo.append(np.mean((y-pred)**2))
    print('LOO', loo[-1], 'predictions', np.array(pred)[chosen_ids].round(8))
facts['loo'] = loo

rows = np.random.default_rng(4).choice(392, 12, replace=False)
w, labels = a.weight.to_numpy()[rows], y[rows]>=25
facts['cars'] = np.column_stack([w, labels]).astype(int)
for f in [2, 3, 4, 6, 12]:
    d = np.abs(w[:,None]-w)
    d[np.arange(12)[:,None]%f == np.arange(12)%f] = np.inf
    ix = np.argsort(d, kind='stable')
    print(f, 'folds, wrong', [int(np.sum(labels != (labels[ix[:,:n]].mean(1)>.5))) for n in [1,3,5]])

p = read('Portfolio')
xy = p[['X','Y']].to_numpy()
assert len(xy) == 100
# Shifting either column by a constant leaves all sample covariances unchanged.
centered = xy-xy.mean(axis=0)
facts['pairs'] = centered.round(7)
def share(data):
    vx, c, _, vy = np.cov(data.T).ravel()
    return (vy-c)/(vx+vy-2*c)


alpha = share(xy)
assert abs(alpha-.5758320745928295)<1e-12
assert abs(share(facts['pairs'])-alpha)<1e-7
print('Portfolio weight', alpha)
# Reproduce the browser's fixed draws independently. Solve the least-squares
# regression of -Y on X-Y instead of using the variance-minimizing formula.
shares_by_seed=[]
for seed in [12,45,878]:
    def ids(s):
        for _ in range(500_000):
            s=(1664525*s+1013904223) % (2**32)
            yield (100*s)//2**32

    draws = np.fromiter(ids(seed), int).reshape(5000,100)
    values = facts['pairs'][draws]
    d = values[:,:,0]-values[:,:,1]
    d -= d.mean(axis=1, keepdims=True)
    shares = -np.sum(d*values[:,:,1], axis=1)/np.sum(d*d, axis=1)
    shares_by_seed.append(shares)
    print('Reference SE seed',seed,[round(float(shares[:n].std(ddof=1)),10)
                                    for n in [50,200,1000,5000]])

source = Path(__file__).resolve().parents[1]/'isl-5.cjs'
code = source.read_text()
for k, value in facts.items():
    marker = '/*'+k+'*/'
    data = json.dumps(np.asarray(value).round(10).tolist(), separators=(',', ':'))
    if '--inspect' in sys.argv:
        print(k, data[:110])
        continue
    code, count = re.subn(re.escape(marker)+r'[\d.,\[\]e+-]+', marker+data, code)
    assert count == (2 if k=='allCars' else 1), k
if '--write' in sys.argv:
    source.write_text(code)
else:
    assert source.read_text()==code, 'Summary drift. Verify the dataset version.'

# Compare each displayed prediction with independent least squares on raw rows.
js = """
const fn = require('./isl-5.cjs').lessons[0].run
console.log(JSON.stringify([0,1,2].flatMap(split=>[1,2].map(d=>fn(split,d)))))
"""
runs = json.loads(subprocess.check_output(['node','-e',js], cwd=source.parent))
for j, run in enumerate(runs):
    split, degree = divmod(j,2)
    train = np.random.default_rng([1,7,2][split]).permutation(392)[:196]
    beta = np.linalg.lstsq(X[train,:degree+2], y[train], rcond=None)[0]
    prediction = X[preview_ids,:degree+2] @ beta
    shown = np.asarray(run['dots'])
    u = (shown[:,0]-100)/50
    np.testing.assert_allclose(run['a']+run['b']*u+run['c']*u**2,prediction,atol=1e-8)
    np.testing.assert_array_equal(shown[:,2+split],np.isin(preview_ids,train))
    assert shown[run['hidden'],2+split] == 0
print('PASS 120 Auto predictions and roles across three splits and two fits')


# Change one record at a time, then solve for both models again.
js = """
const fn = require('./isl-5.cjs').lessons[1].run
console.log(JSON.stringify([0,1,2,3].flatMap(i=>[1,2].map(d=>fn(i,d)))))
"""
cases = json.loads(subprocess.check_output(['node','-e',js], cwd=source.parent))
for j, case in enumerate(cases):
    i, degree = divmod(j, 2)
    idx = chosen_ids[i]
    mat = X[:, :degree+2]
    keep = np.arange(len(y)) != idx
    for delta in range(-5,6):
        target = y.copy()
        target[idx] += delta
        direct = mat[idx] @ np.linalg.lstsq(mat, target, rcond=None)[0]
        excluded = mat[idx] @ np.linalg.lstsq(mat[keep], target[keep], rcond=None)[0]
        np.testing.assert_allclose(direct, case['changes'][delta+5], atol=1e-9)
        np.testing.assert_allclose(excluded, case['refit']['prediction'], atol=1e-9)
print('PASS 88 hypothetical mileage changes, direct fits with and without the car')

js = """
const fn = require('./isl-5.cjs').lessons[4].run
console.log(JSON.stringify([0,1,2].flatMap(seed=>[0,1,2,3].map(size=>fn(size,seed)))))
"""
cases = json.loads(subprocess.check_output(['node','-e',js], cwd=source.parent))
for j, case in enumerate(cases):
    seed,size = divmod(j,4)
    ref = shares_by_seed[seed][:[50,200,1000,5000][size]]
    np.testing.assert_allclose(ref, case['estimates'], rtol=1e-10)
    np.testing.assert_allclose(ref.std(ddof=1), case['se'], atol=1e-10)
    n, _ = np.histogram(ref, bins=np.arange(20,111,5)/100)
    assert n.sum() == len(ref)
    np.testing.assert_equal(n, np.bincount((np.asarray(case['estimates'])*20).astype(int)-4, minlength=18))

for weight in np.linspace(0,1,101):
    original = cases[0]['original']
    v = (weight**2*original['vx']+(1-weight)**2*original['vy']+
         2*weight*(1-weight)*original['cov'])
    direct = np.var(xy[:,0]*weight+xy[:,1]*(1-weight),ddof=1)
    np.testing.assert_allclose(v, direct, atol=1e-7)
print('PASS 18,750 bootstrap estimates including shared prefixes, 216 bins and 101 mixture variances')
